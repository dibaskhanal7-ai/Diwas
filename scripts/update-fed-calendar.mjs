import { readFile, rename, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const banks = {
  NRB: { name: "Nepal Rastra Bank", country: "Nepal", host: "nrb.org.np", rate: "Policy rate", timeZone: "Asia/Kathmandu" },
  RBI: { name: "Reserve Bank of India", country: "India", host: "rbi.org.in", rate: "Repo rate", timeZone: "Asia/Kolkata" },
  FED: { name: "US Federal Reserve", country: "United States", host: "federalreserve.gov", rate: "Federal funds target range", timeZone: "America/New_York" },
};

const fedUrl = "https://www.federalreserve.gov/monetarypolicy/fomccalendars.htm";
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

async function updateFedCalendar(args) {
  const now = new Date();
  const currentYear = now.getUTCFullYear();
  const requested = [...new Set(args.map(Number))];
  if (requested.some(year => !Number.isInteger(year) || year < 2000 || year > 2100)) {
    throw new Error("Usage: node scripts/update-fed-calendar.mjs [year ...]");
  }
  const response = await fetch(fedUrl, {
    headers: { "User-Agent": "DiwasKhanalPortfolio/1.0 (+https://diwaskhanal.vercel.app/)" },
    signal: AbortSignal.timeout(15_000),
  });
  if (!response.ok) throw new Error("Federal Reserve calendar returned HTTP " + response.status);
  const html = await response.text();
  const nextYear = currentYear + 1;
  const years = requested.length ? requested : [currentYear];
  if (!requested.length && html.includes(nextYear + " FOMC Meetings")) years.push(nextYear);
  const entries = parseFedCalendar(html, years, now);
  const previous = await readFile(output, "utf8");
  const existing = JSON.parse(previous);
  const preserved = existing.filter(event =>
    event.bank !== "FED" || !years.includes(Number(event.sortDate.slice(0, 4))));
  const merged = [...preserved, ...entries].map(event => ({
    ...event, status: eventStatus(event.bank, event.endDate ?? event.sortDate, now),
  })).sort((a, b) => a.sortDate.localeCompare(b.sortDate) || a.id.localeCompare(b.id));
  const snapshot = JSON.stringify(merged, null, 2) + "\n";
  if (snapshot === previous) {
    console.log("The official FOMC calendar and event statuses are unchanged.");
    return;
  }
  const temp = new URL(output.href + ".tmp");
  await writeFile(temp, snapshot);
  await rename(temp, output);
  console.log("Updated " + entries.length + " Federal Reserve calendar entries for " + years.join(", ") + ".");
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await updateFedCalendar(process.argv.slice(2));
}
