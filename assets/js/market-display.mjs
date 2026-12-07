import { marketSession } from "./market-sessions.mjs";

const number = new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const signed = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 2, maximumFractionDigits: 2, signDisplay: "exceptZero",
});
const time = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
});
const dateTime = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short",
});
const hours = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 });

function quoteAge(asOf, now) {
  const age = Math.max(0, (now - asOf) / 3_600_000);
  return (age > 0 && age < 0.005 ? "<0.01" : hours.format(age)) + " hr";
}

function quoteState(quote, now) {
  const session = marketSession(quote, now);
  return session.stale ? "Stale" : session.open ? "" : "Last close";
}

function quoteTiming(state, asOf, now) {
  const age = quoteAge(asOf, now);
  if (state === "Last close") return age + " since the last close";
  return age + (state === "Stale" ? " old" : " delayed");
}

export function validQuote(quote) {
  return quote && typeof quote.symbol === "string" && typeof quote.label === "string" &&
    typeof quote.source === "string" && Number.isFinite(quote.price) && ["change", "pct"].every(key => quote[key] === null || Number.isFinite(quote[key])) &&
    Number.isFinite(Date.parse(quote.asOf));
}

export function quoteDisplay(quote, now) {
  const date = new Date(quote.asOf);
  const state = quoteState(quote, now);
  const isYield = quote.symbol === "^TNX";
  const price = number.format(quote.price) + (isYield ? "%" : "");
  const direction = quote.change > 0 ? "up" : quote.change < 0 ? "down" : "flat";
  const arrow = { up: "▲", down: "▼", flat: "–" }[direction];
  const movement = Number.isFinite(quote.change) && Number.isFinite(quote.pct)
    ? signed.format(quote.change) + (isYield ? " pp" : "") + " (" + signed.format(quote.pct) + "%)"
    : "–";
  const detail = quote.source + " · as of " + dateTime.format(date) + " IST · " +
    quoteTiming(state, date.getTime(), now) + (state === "Stale" ? " · Stale" : "");
  return { direction, arrow, price, movement, state, detail };
}

export function tickerStatus(quotes, now) {
  const latest = quotes.reduce((newest, quote) =>
    Date.parse(quote.asOf) > Date.parse(newest.asOf) ? quote : newest);
  const date = new Date(latest.asOf);
  const state = quoteState(latest, now);
  const timing = quoteTiming(state, date.getTime(), now);
  return {
    label: (state || timing) + " · as of " + time.format(date) + " IST",
    detail: "Newest quote: " + dateTime.format(date) + " IST · " + timing + ".",
  };
}
