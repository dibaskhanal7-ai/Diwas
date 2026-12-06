import { readFile, rename, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseFeed } from "./market-brief-feeds.mjs";

export const banks = {
  NRB: { name: "Nepal Rastra Bank", country: "Nepal", host: "nrb.org.np", rate: "Policy rate", timeZone: "Asia/Kathmandu" },
  RBI: { name: "Reserve Bank of India", country: "India", host: "rbi.org.in", rate: "Repo rate", timeZone: "Asia/Kolkata" },
  FED: { name: "US Federal Reserve", country: "United States", host: "federalreserve.gov", rate: "Federal funds target range", timeZone: "America/New_York" },
};

const fedUrl = "https://www.federalreserve.gov/monetarypolicy/fomccalendars.htm";
const rbiSchedule = "https://www.rbi.org.in/scripts/FS_PressRelease.aspx?prid=62422";
const output = new URL("../data/calendar.json", import.meta.url);
const dates = new Intl.DateTimeFormat("en-GB", {
  timeZone: "UTC", day: "numeric", month: "short", year: "numeric",
});
const monthNames = new Intl.DateTimeFormat("en", { month: "long", timeZone: "UTC" });
const months = Array.from({ length: 12 }, (_, index) => monthNames.format(new Date(Date.UTC(2026, index))));

export function eventStatus(bank, endDate, now = new Date()) {
  const today = new Intl.DateTimeFormat("en-CA", {
    timeZone: banks[bank].timeZone, year: "numeric", month: "2-digit", day: "2-digit",
  }).format(now);
  return endDate < today ? "Completed" : "Upcoming";
}

function realDate(value) {
  const date = new Date(value);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) ||
      !Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== value) {
    throw new Error("Invalid policy-calendar date: " + value);
  }
  return date;
}

export function calendarEntry(bank, title, sortDate, endDate, sourceUrl, now = new Date()) {
  const start = realDate(sortDate);
  const end = realDate(endDate);
  if (end < start) throw new Error("Policy-calendar range ends before it starts: " + sortDate);
  const { name: bankFullName, country } = banks[bank];
  return {
    id: bank.toLowerCase() + "-" + sortDate,
    bank, bankFullName, country, title,
    dateLabel: sortDate === endDate ? dates.format(start) : dates.formatRange(start, end),
    sortDate, endDate,
    status: eventStatus(bank, endDate, now),
    sourceUrl,
  };
}

function monthNumber(label) {
  const key = label.trim().slice(0, 3).toLowerCase();
  const index = months.findIndex(month => month.slice(0, 3).toLowerCase() === key);
  if (index < 0) throw new Error("Unrecognized FOMC month: " + label);
  return index + 1;
}

function iso(year, month, day) {
  return year + "-" + String(month).padStart(2, "0") + "-" + day.padStart(2, "0");
}

export function parseFedCalendar(html, years, now = new Date()) {
  const headings = [...html.matchAll(/<a\s+id="([\w-]+)"[^>]*>\s*(\d{4})\s+FOMC Meetings\s*<\/a>/gi)];
  return years.flatMap(year => {
    const index = headings.findIndex(heading => Number(heading[2]) === year);
    if (index < 0) throw new Error("FOMC calendar has no " + year + " section");
    const heading = headings[index];
    const section = html.slice(heading.index, headings[index + 1]?.index);
    const rows = [...section.matchAll(/<div\s+class="[^"]*\bfomc-meeting__month\b[^"]*"[^>]*>\s*<strong>([^<]+)<\/strong>\s*<\/div>\s*<div\s+class="[^"]*\bfomc-meeting__date\b[^"]*"[^>]*>([\s\S]*?)<\/div>([\s\S]*?)(?=<div\s+class="[^"]*\bfomc-meeting__month\b|$)/gi)];
    const events = rows.flatMap(([, monthLabel, dateText, row]) => {
      const value = dateText.replace(/<[^>]+>/g, "").trim();
      if (/notation vote/i.test(value)) return [];
      const match = value.match(/^(\d{1,2})(?:\s*[-–—]\s*(\d{1,2}))?\s*\*?$/);
      if (!match) throw new Error("Unrecognized " + year + " FOMC date: " + value);
      const [, first, last = first] = match;
      const [firstMonth, lastMonth = firstMonth] = monthLabel.split("/").map(monthNumber);
      const start = iso(year, firstMonth, first);
      const end = iso(year + Number(lastMonth < firstMonth), lastMonth, last);
      const title = /<p>\s*Monetary Policy Strategy Meeting\s*<\/p>/i.test(row)
        ? "FOMC Monetary Policy Strategy Meeting" : "FOMC meeting";
      return [calendarEntry("FED", title, start, end, fedUrl + "#" + heading[1], now)];
    });
    if (events.length < 8 || new Set(events.map(event => event.id)).size !== events.length) {
      throw new Error("FOMC calendar appears incomplete for " + year);
    }
    return events;
  });
}

export function parseRbiSchedule(html, url, now = new Date()) {
  const text = html.replace(/<[^>]+>/g, " ").replace(/&nbsp;|&#160;/gi, " ").replace(/\s+/g, " ");
  const table = text.match(/Dates of meetings of Monetary Policy Committee for\s+20\d{2}\s*[-–]\s*(?:20)?\d{2}(.{0,950}?)Press Release:/i)?.[1];
  const rows = [...(table ?? "").matchAll(/\b([A-Z][a-z]+)\s+(\d{1,2}),\s*(\d{1,2})\s+and\s+(\d{1,2}),\s*(\d{4})\b/g)];
  if (rows.length !== 6 || new Set(rows.map(row => row[1])).size !== 6) {
    throw new Error("RBI schedule did not contain six unambiguous meeting ranges");
  }
  return rows.map(([, month, first, middle, last, year]) => {
    if (Number(middle) !== Number(first) + 1 || Number(last) !== Number(middle) + 1) {
      throw new Error("Unrecognized RBI meeting range");
    }
    return calendarEntry("RBI", "RBI MPC meeting", iso(year, monthNumber(month), first), iso(year, monthNumber(month), last), url, now);
  });
}

const reading = { headers: { "User-Agent": "DiwasKhanalPortfolio/1.0 (+https://diwaskhanal.vercel.app/)" } };
async function getCalendarPage(url) {
  const response = await fetch(url, { ...reading, signal: AbortSignal.timeout(15000) });
  if (!response.ok) throw new Error("Official source HTTP " + response.status);
  return response.text();
}

async function regionalCalendar(existing, now) {
  const checked = await Promise.allSettled([
    (async () => {
      const feed = await getCalendarPage("https://www.rbi.org.in/pressreleases_rss.xml");
      const notices = parseFeed(feed, { host: "rbi.org.in", headlineOnly: true, defaultOffset: " +0530" });
      const linked = notices.find(item => /meeting schedule of the monetary policy committee for/i.test(item.title));
      const url = linked?.link ?? existing.filter(event => event.bank === "RBI").at(-1)?.sourceUrl ?? rbiSchedule;
      return parseRbiSchedule(await getCalendarPage(url), url, now);
    })(),
    (async () => {
      const feed = await getCalendarPage("https://www.nrb.org.np/category/monetary-policy/feed/");
      const notices = parseFeed(feed, { host: "nrb.org.np", headlineOnly: true });
      const date = new Intl.DateTimeFormat("en-CA", { timeZone: banks.NRB.timeZone, year: "numeric", month: "2-digit", day: "2-digit" });
      return notices.filter(item => /^Monetary Policy\s+\d{4}[-–]\d{2}\s+(?:.+\s+)?Review$/i.test(item.title) &&
        Date.parse(item.publishedAt) <= now.getTime()).map(item => {
        const day = date.format(new Date(item.publishedAt));
        return calendarEntry("NRB", item.title + " published", day, day, item.link, now);
      });
    })(),
  ]);
  const merged = new Map(existing.map(entry => [entry.id, entry]));
  checked.forEach((result, index) => {
    if (result.status === "rejected") {
      console.warn((index === 0 ? "RBI" : "NRB") + " calendar check failed. Keeping saved dates.");
      return;
    }
    if (index === 0 && result.value.length) {
      const first = result.value[0].sortDate;
      const last = result.value.at(-1).endDate;
      for (const entry of merged.values()) {
        if (entry.bank === "RBI" && entry.sortDate >= first && entry.sortDate <= last) merged.delete(entry.id);
      }
    }
    for (const entry of result.value) {
      if (index === 0 || !merged.has(entry.id)) merged.set(entry.id, entry);
    }
  });
  return [...merged.values()];
}

async function updateFedCalendar(args) {
  const now = new Date();
  const currentYear = now.getUTCFullYear();
  const requested = [...new Set(args.map(Number))];
  if (requested.some(year => !Number.isInteger(year) || year < 2000 || year > 2100)) {
    throw new Error("Usage: node scripts/update-fed-calendar.mjs [year ...]");
  }
  const previous = await readFile(output, "utf8");
  const existing = JSON.parse(previous);
  let entries = existing;
  const regional = requested.length ? existing : regionalCalendar(existing, now);
  try {
    const html = await getCalendarPage(fedUrl);
    const nextYear = currentYear + 1;
    const years = requested.length ? requested : [currentYear];
    if (!requested.length && html.includes(nextYear + " FOMC Meetings")) years.push(nextYear);
    const fresh = parseFedCalendar(html, years, now);
    entries = [...existing.filter(event => event.bank !== "FED" || !years.includes(Number(event.sortDate.slice(0, 4)))), ...fresh];
  } catch (error) {
    if (requested.length) throw error;
    console.warn("Federal Reserve calendar check failed. Keeping saved dates.");
  }
  const regions = await regional;
  const combined = [...entries.filter(entry => entry.bank === "FED"), ...regions.filter(entry => entry.bank !== "FED")];
  const merged = combined.map(event => ({
    ...event, status: eventStatus(event.bank, event.endDate ?? event.sortDate, now),
  })).sort((a, b) => a.sortDate.localeCompare(b.sortDate) || a.id.localeCompare(b.id));
  const snapshot = JSON.stringify(merged, null, 2) + "\n";
  if (snapshot === previous) {
    console.log("Official policy calendar and event statuses are unchanged.");
    return;
  }
  const temp = new URL(output.href + ".tmp");
  await writeFile(temp, snapshot);
  await rename(temp, output);
  console.log("Saved " + merged.length + " official policy calendar entries.");
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await updateFedCalendar(process.argv.slice(2));
}
