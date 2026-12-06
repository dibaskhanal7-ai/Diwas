(() => {
  const strip = document.querySelector(".markets-strip");
  if (!strip) return;

  const cacheKey = "portfolio-market-quotes";
  const rows = [...strip.querySelectorAll("[data-market]")];
  const valueFormat = new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const changeFormat = new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2, signDisplay: "exceptZero" });
  const npt = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kathmandu", dateStyle: "medium", timeStyle: "short" });
  let last = {};
  try { last = JSON.parse(localStorage.getItem(cacheKey)) || {}; } catch {}

  function valid(quote) {
    return quote && ["value", "change", "percent"].every(key => Number.isFinite(quote[key])) &&
      Number.isFinite(Date.parse(quote.asOf));
  }

  function render(quotes, failed = false) {
    for (const row of rows) {
      const quote = quotes[row.dataset.market];
      if (!valid(quote)) continue;
      const yieldQuote = row.dataset.market === "US10Y";
      const arrow = quote.change > 0 ? "▲ " : quote.change < 0 ? "▼ " : "";
      const value = valueFormat.format(quote.value) + (yieldQuote ? "%" : "");
      const movement = changeFormat.format(quote.change) + (yieldQuote ? " pp" : "") + " (" + changeFormat.format(quote.percent) + "%)";
      const timing = row.dataset.market === "NEPSE"
        ? (quote.marketOpen ? "Open" : "Closed") + " · Unofficial · as of " + npt.format(new Date(quote.asOf)) + " NPT"
        : "Yahoo Finance · as of " + npt.format(new Date(quote.asOf)) + " NPT";
      const delayed = failed || quote.delayed;
      row.dataset.direction = quote.change > 0 ? "up" : quote.change < 0 ? "down" : "flat";
      row.querySelector(".markets-value").textContent = value;
      row.querySelector(".markets-arrow").textContent = arrow;
      row.querySelector(".markets-movement").textContent = movement;
      row.querySelector(".markets-delayed").hidden = !delayed;
      row.title = timing + (delayed ? " · Delayed" : "");
      row.setAttribute("aria-label", row.querySelector(".markets-label").textContent + " " + value + " " + movement + ". " + row.title);
    }
  }

  async function refresh() {
    try {
      const response = await fetch("/api/markets", { signal: AbortSignal.timeout(47000) });
      if (!response.ok) throw new Error("Market quote unavailable");
      const { instruments } = await response.json();
      const display = {};
      for (const [key, quote] of Object.entries(instruments)) {
        if (!valid(quote)) continue;
        if (valid(last[key]) && Date.parse(last[key].asOf) > Date.parse(quote.asOf)) {
          display[key] = { ...last[key], delayed: true };
        } else {
          display[key] = quote;
          last[key] = quote;
        }
      }
      render(display);
      try { localStorage.setItem(cacheKey, JSON.stringify(last)); } catch {}
    } catch {
      render(last, true);
    }
  }

  render(last, true);
  refresh();
  setInterval(refresh, 3600000);
})();
