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

function quoteDelay(asOf, now) {
  const age = Math.max(0, (now - asOf) / 3_600_000);
  return (age > 0 && age < 0.005 ? "<0.01" : hours.format(age)) + " hr delayed";
}

export function validQuote(quote) {
  return quote && typeof quote.symbol === "string" && typeof quote.label === "string" &&
    typeof quote.source === "string" && ["price", "change", "pct"].every(key => Number.isFinite(quote[key])) &&
    Number.isFinite(Date.parse(quote.asOf));
}

export function quoteDisplay(quote, now) {
  const date = new Date(quote.asOf);
  const state = quote.stale || typeof quote.marketOpen !== "boolean" ||
    (quote.marketOpen && now - date.getTime() > 30 * 60_000)
    ? "Stale" : quote.marketOpen ? "" : "Last close";
  const isYield = quote.symbol === "^TNX";
  const price = number.format(quote.price) + (isYield ? "%" : "");
  const direction = quote.change > 0 ? "up" : quote.change < 0 ? "down" : "flat";
  const arrow = { up: "▲", down: "▼", flat: "–" }[direction];
  const movement = signed.format(quote.change) + (isYield ? " pp" : "") + " (" + signed.format(quote.pct) + "%)";
  const detail = quote.source + " · as of " + dateTime.format(date) + " IST · " +
    quoteDelay(date.getTime(), now) + (state ? " · " + state : "");
  return { direction, arrow, price, movement, state, detail };
}

export function tickerStatus(quotes, now) {
  const latest = quotes.reduce((newest, quote) =>
    Date.parse(quote.asOf) > Date.parse(newest.asOf) ? quote : newest);
  const date = new Date(latest.asOf);
  const delay = quoteDelay(date.getTime(), now);
  return {
    label: delay + " · as of " + time.format(date) + " IST",
    detail: "Newest quote: " + dateTime.format(date) + " IST · " + delay + ".",
  };
}
