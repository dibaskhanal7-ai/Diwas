const yahooCloses = require("../data/yahoo-last-close.json");
const nepseClose = require("../data/nepse-last-close.json");

const yahooSource = "Yahoo Finance";
const nepseSource = "Nepal Stock Exchange, cross-checked with ShareSansar";

function nepseItem(quote) {
  return {
    symbol: "NEPSE", label: "NEPSE", price: quote.index, change: quote.change,
    pct: quote.percent, asOf: quote.asOf, source: quote.source ??
      (quote.fallback ? nepseSource : "Nepal Stock Exchange"),
    marketOpen: typeof quote.marketOpen === "boolean" ? quote.marketOpen : null,
    stale: quote.fallback,
  };
}

const marketCloses = {
  NEPSE: nepseItem(nepseClose),
  ...Object.fromEntries(Object.entries(yahooCloses).map(([id, quote]) => [id, {
    symbol: quote.symbol, label: quote.label, price: quote.value, change: quote.change,
    pct: quote.percent, asOf: quote.asOf, source: yahooSource, marketOpen: null,
  }])),
};

const shared = { NIFTY: "nifty", SP500: "sp500", BRENT: "brent", GOLD: "gold", US10Y: "us10", NEPSE: "nepse" };
const yahooUrl = symbol => "https://finance.yahoo.com/quote/" + encodeURIComponent(symbol) + "/";

function selectQuotes(snapshot, received = {}) {
  return Object.fromEntries(Object.entries(shared).map(([id, key]) => {
    const published = snapshot.quotes?.[id] ?? marketCloses[id];
    const live = received[id];
    const quote = live && Date.parse(live.asOf) >= Date.parse(published.asOf) ? live : published;
    const item = snapshot.values[key];
    const asOf = item?.quote?.asOf ?? item?.asOf;
    // A same-day settlement/proxy must not replace an observation with a precise timestamp.
    const useHub = Number.isFinite(item?.quote?.value ?? item?.value) && Number.isFinite(Date.parse(asOf)) &&
      (asOf.slice(0, 10) > (quote.sessionDate ?? quote.asOf.slice(0, 10)) ||
       (asOf.length > 10 && Date.parse(asOf) > Date.parse(quote.asOf)));
    if (!useHub) return [id, { ...quote, url: quote.url ?? ( quote.symbol === "NEPSE" ? "https://www.nepalstock.com.np/" : yahooUrl(quote.symbol)) }];

    const price = item.quote?.value ?? item.value;
    const prior = item.history?.findLast(point => point.date < asOf.slice(0, 10))?.value;
    const change = item.quote?.change ?? (Number.isFinite(prior) ? price - prior : null);
    const previousPrice = Number.isFinite(change) ? price - change : null;
    return [id, {
      symbol: quote.symbol, label: quote.label, price, change,
      pct: previousPrice ? 100 * change / previousPrice : null,
      asOf, sessionDate: asOf.slice(0, 10), source: item.source, url: item.url,
      marketOpen: item.quote?.marketOpen, fetchedAt: item.checkedAt,
      stale: snapshot.providers[key]?.status === "failed",
    }];
  }));
}

function applyQuotes(snapshot, quotes) {
  const values = { ...snapshot.values };
  for (const [id, key] of Object.entries(shared)) {
    const quote = quotes[id];
    const item = values[key];
    const date = quote.sessionDate ?? quote.asOf.slice(0, 10);
    values[key] = {
      ...item, layoutSource: item?.source, quote: { ...quote, value: quote.price },
      value: quote.price, asOf: date,
      source: quote.source, url: quote.url, checkedAt: quote.fetchedAt ?? item?.checkedAt,
    };
  }
  return { ...snapshot, values };
}

module.exports = { marketCloses, nepseItem, yahooSource, selectQuotes, applyQuotes };
