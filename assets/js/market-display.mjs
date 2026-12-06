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

export function validQuote(quote) {
  return quote && typeof quote.symbol === "string" && typeof quote.label === "string" &&
    typeof quote.source === "string" && ["price", "change", "pct"].every(key => Number.isFinite(quote[key])) &&
    Number.isFinite(Date.parse(quote.asOf));
}

export function quoteDisplay(quote, now) {
  const age = Math.max(0, Math.floor((now - Date.parse(quote.asOf)) / 60_000));
  const state = quote.stale || typeof quote.marketOpen !== "boolean" ||
    (quote.marketOpen && now - Date.parse(quote.asOf) > 30 * 60_000)
    ? "Stale" : quote.marketOpen ? "" : "Last close";
  const isYield = quote.symbol === "^TNX";
  const price = number.format(quote.price) + (isYield ? "%" : "");
  const direction = quote.change > 0 ? "up" : quote.change < 0 ? "down" : "flat";
  const arrow = { up: "▲", down: "▼", flat: "–" }[direction];
  const movement = signed.format(quote.change) + (isYield ? " pp" : "") + " (" + signed.format(quote.pct) + "%)";
  const detail = quote.source + " · as of " + dateTime.format(new Date(quote.asOf)) + " IST · " +
    (age === 0 ? "less than 1 minute old" : age + " min old") + (state ? " · " + state : "");
  return { direction, arrow, price, movement, state, detail };
}

export function tickerStatus(quotes, now) {
  const latest = quotes.reduce((newest, quote) =>
    Date.parse(quote.asOf) > Date.parse(newest.asOf) ? quote : newest);
  const date = new Date(latest.asOf);
  const age = Math.max(0, Math.floor((now - date.getTime()) / 60_000));
  const showAge = latest.marketOpen && !latest.stale && now - date.getTime() <= 30 * 60_000;
  return {
    label: "Delayed" + (showAge ? (age ? " ~" + age + " min" : " <1 min") : "") + " · as of " + time.format(date) + " IST",
    detail: "Newest quote: " + dateTime.format(date) + " IST · " +
      (age === 0 ? "less than 1 minute old" : age + " min old") + ".",
  };
}
