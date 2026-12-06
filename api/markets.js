const yahooCloses = require("../data/yahoo-last-close.json");
const nepseClose = require("../data/nepse-last-close.json");
const loadNepse = require("../lib/nepse-source");

const hour = 3600000;
let cached;
let pending;

function nepseItem(quote) {
  return {
    label: "NEPSE", symbol: "NEPSE", value: quote.index, change: quote.change,
    percent: quote.percent, asOf: quote.asOf, marketOpen: quote.marketOpen,
    delayed: quote.fallback,
  };
}

function chartQuote(chart, instrument) {
  const { meta, timestamp, indicators } = chart;
  const value = meta?.regularMarketPrice;
  const quoteTime = meta?.regularMarketTime;
  if (!Number.isFinite(value) || !Number.isFinite(quoteTime)) throw new Error("Quote missing");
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
  const change = value - previous;
  return {
    label: instrument.label, symbol: instrument.symbol, value,
    change: Math.round(change * 10000) / 10000,
    percent: Math.round(change / previous * 10000) / 100,
    asOf: new Date(quoteTime * 1000).toISOString(), delayed: false,
  };
}

async function yahooQuote(instrument) {
  for (const host of ["query1.finance.yahoo.com", "query2.finance.yahoo.com"]) {
    try {
      const url = "https://" + host + "/v8/finance/chart/" + encodeURIComponent(instrument.symbol) + "?range=5d&interval=1d";
      const response = await fetch(url, { headers: { Accept: "application/json" }, signal: AbortSignal.timeout(4500) });
      if (!response.ok) continue;
      const data = await response.json();
      return chartQuote(data.chart.result[0], instrument);
    } catch {
      // Try Yahoo Finance’s other chart host.
    }
  }
  return null;
}

async function refresh() {
  const old = cached?.payload.instruments ?? { NEPSE: nepseItem(nepseClose), ...yahooCloses };
  const entries = Object.entries(yahooCloses);
  const [nepse, ...yahoo] = await Promise.all([
    loadNepse(), ...entries.map(([, instrument]) => yahooQuote(instrument)),
  ]);
  const keepNewest = (quote, previous) => quote && !quote.delayed && Date.parse(quote.asOf) >= Date.parse(previous.asOf)
    ? quote : { ...previous, delayed: true };
  const instruments = Object.fromEntries([
    ["NEPSE", keepNewest(nepseItem(nepse), old.NEPSE)],
    ...entries.map(([id], index) => [id, keepNewest(yahoo[index], old[id])]),
  ]);
  const expires = Date.now() + hour;
  return { payload: { instruments }, expires };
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
