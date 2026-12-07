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
    pct: quote.percent, asOf: quote.asOf, source: yahooSource, marketOpen: null, stale: true,
  }])),
};

module.exports = { marketCloses, nepseItem, yahooSource };
