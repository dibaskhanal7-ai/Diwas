const { marketCloses, nepseItem, yahooSource } = require("./market-quotes");
const loadNepse = require("./nepse-source");

function marketOpen(meta, now) {
  if (meta.marketState === "REGULAR") return true;
  if (["PRE", "PREPRE", "POST", "POSTPOST", "CLOSED"].includes(meta.marketState)) return false;

  // The chart endpoint can supply the exchange's regular session instead of a state.
  const { start, end } = meta.currentTradingPeriod?.regular ?? {};
  if (Number.isFinite(start) && Number.isFinite(end) && start < end &&
      Math.abs(now / 1000 - start) < 4 * 86400) {
    return now >= start * 1000 && now < end * 1000;
  }
  return null;
}

function chartQuote(chart, instrument, fetchedAt) {
  const { meta, timestamp, indicators } = chart;
  const price = meta?.regularMarketPrice;
  const quoteTime = meta?.regularMarketTime;
  if (!Number.isFinite(price) || !Number.isFinite(quoteTime) ||
      quoteTime <= 0 || quoteTime * 1000 > fetchedAt + 60_000) throw new Error("Quote missing");
  const session = new Intl.DateTimeFormat("en-CA", {
    timeZone: meta.exchangeTimezoneName, year: "numeric", month: "2-digit", day: "2-digit",
  });
  const quoteDate = session.format(quoteTime * 1000);
  const closes = indicators?.quote?.[0]?.close;
  let previous;
  for (let i = (timestamp?.length ?? 0) - 1; i >= 0; i--) {
    if (session.format(timestamp[i] * 1000) < quoteDate && Number.isFinite(closes?.[i])) {
      previous = closes[i];
      break;
    }
  }
  if (!Number.isFinite(previous) || previous === 0) throw new Error("Previous close missing");
  const change = price - previous;
  return {
    label: instrument.label, symbol: instrument.symbol, price,
    change: Math.round(change * 10000) / 10000,
    pct: Math.round(change / previous * 10000) / 100,
    asOf: new Date(quoteTime * 1000).toISOString(), source: yahooSource,
    regularSession: Number.isFinite(meta.currentTradingPeriod?.regular?.start) &&
      Number.isFinite(meta.currentTradingPeriod?.regular?.end)
      ? { start: meta.currentTradingPeriod.regular.start * 1000, end: meta.currentTradingPeriod.regular.end * 1000 } : undefined,
    sessionDate: quoteDate, marketOpen: marketOpen(meta, fetchedAt), fetchedAt: new Date(fetchedAt).toISOString(),
  };
}

async function yahooQuote(instrument) {
  for (const host of ["query1.finance.yahoo.com", "query2.finance.yahoo.com"]) {
    try {
      const url = "https://" + host + "/v8/finance/chart/" + encodeURIComponent(instrument.symbol) + "?range=5d&interval=1d";
      const response = await fetch(url, { headers: { Accept: "application/json" }, signal: AbortSignal.timeout(4500) });
      if (response.status === 429) throw new Error("HTTP 429");
      if (!response.ok) continue;
      const data = await response.json();
      return chartQuote(data.chart.result[0], instrument, Date.now());
    } catch (error) {
      if (error.message === "HTTP 429") throw error;
      // Try the alternate chart host for transport or response errors.
    }
  }
  return null;
}

async function nepseQuote() {
  const quote = await loadNepse();
  return quote.fallback ? null : { ...nepseItem(quote), fetchedAt: new Date().toISOString() };
}

async function refreshQuotes(previous = {}, log = console) {
  const entries = Object.entries(marketCloses);
  const responses = await Promise.allSettled(entries.map(([id, instrument]) =>
    id === "NEPSE" ? nepseQuote() : yahooQuote(instrument)));
  return Object.fromEntries(entries.map(([id, baseline], index) => {
    const saved = previous[id] ?? baseline;
    const response = responses[index];
    const quote = response.value;
    if (quote && Date.parse(quote.asOf) >= Date.parse(saved.asOf)) return [id, quote];
    const reason = response.reason?.message === "HTTP 429" ? "HTTP 429" : "No newer usable quote";
    log.warn(id + ": " + reason + " — retaining last verified quote");
    return [id, { ...saved, stale: true }];
  }));
}

module.exports = { refreshQuotes };
