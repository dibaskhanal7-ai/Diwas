const { marketCloses, nepseItem, yahooSource } = require("../lib/market-quotes");
const loadNepse = require("../lib/nepse-source");

const cacheMs = 5 * 60_000;
let cached;
let pending;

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
    marketOpen: marketOpen(meta, fetchedAt), fetchedAt: new Date(fetchedAt).toISOString(),
  };
}

async function yahooQuote(instrument) {
  for (const host of ["query1.finance.yahoo.com", "query2.finance.yahoo.com"]) {
    try {
      const url = "https://" + host + "/v8/finance/chart/" + encodeURIComponent(instrument.symbol) + "?range=5d&interval=1d";
      const response = await fetch(url, { headers: { Accept: "application/json" }, signal: AbortSignal.timeout(4500) });
      if (!response.ok) continue;
      const data = await response.json();
      return chartQuote(data.chart.result[0], instrument, Date.now());
    } catch {
      // Try Yahoo Finance's other chart host.
    }
  }
  return null;
}

async function nepseQuote() {
  const quote = await loadNepse();
  return quote.fallback ? null : { ...nepseItem(quote), fetchedAt: new Date().toISOString() };
}

async function refresh() {
  const old = cached?.payload.instruments ?? marketCloses;
  const entries = Object.entries(marketCloses);
  const quotes = await Promise.allSettled(entries.map(([id, instrument]) =>
    id === "NEPSE" ? nepseQuote() : yahooQuote(instrument)));
  const instruments = Object.fromEntries(entries.map(([id], index) => {
    const quote = quotes[index].value;
    return [id, quote && Date.parse(quote.asOf) >= Date.parse(old[id].asOf)
      ? quote : { ...old[id], stale: true }];
  }));
  return { payload: { instruments }, expires: Date.now() + cacheMs };
}

module.exports = async function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).end();
  }
  if (!cached || cached.expires <= Date.now()) {
    pending ||= refresh().then(result => { cached = result; }).finally(() => { pending = undefined; });
    await pending;
  }
  const remaining = Math.max(0, Math.floor((cached.expires - Date.now()) / 1000));
  res.setHeader("Cache-Control", "public, max-age=0, must-revalidate");
  res.setHeader("Vercel-CDN-Cache-Control", "public, max-age=" + remaining);
  return res.status(200).json(cached.payload);
};
