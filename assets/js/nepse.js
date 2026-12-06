(() => {
  const strip = document.querySelector(".nepse-strip");
  if (!strip) return;

  const values = Object.fromEntries([...strip.querySelectorAll("[data-nepse]")].map(
    element => [element.dataset.nepse, element]
  ));
  const number = new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const signed = new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2, signDisplay: "exceptZero" });
  const time = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kathmandu", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
  const date = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kathmandu", day: "numeric", month: "short", year: "numeric" });
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
  let hasQuote = false;

  async function read(url) {
    const response = await fetch(url, { signal: AbortSignal.timeout(45000) });
    if (!response.ok) throw new Error("Market data unavailable");
    const quote = await response.json();
    if (!["index", "change", "percent", "turnover"].every(key => Number.isFinite(quote[key])) ||
        !Number.isFinite(Date.parse(quote.asOf)) || typeof quote.marketOpen !== "boolean" ||
        typeof quote.fallback !== "boolean") throw new Error("Invalid market data");
    return quote;
  }

  function render(quote) {
    const asOf = new Date(quote.asOf);
    const labels = {
      index: number.format(quote.index),
      change: signed.format(quote.change) + " (" + signed.format(quote.percent) + "%)",
      turnover: "Rs " + number.format(quote.turnover),
      status: quote.marketOpen ? "Open" : "Closed",
      asOf: "Unofficial · as of " + time.format(asOf) + " NPT",
      fallback: quote.fallback ? "Last close · " + date.format(asOf) : "",
    };
    for (const [key, label] of Object.entries(labels)) {
      const element = values[key];
      if (element.textContent === label) continue;
      element.textContent = label;
      if (hasQuote && !reduceMotion.matches && ["index", "change", "turnover"].includes(key)) {
        element.animate([{ opacity: .35 }, { opacity: 1 }], { duration: 300, easing: "ease-out" });
      }
    }
    strip.dataset.state = quote.fallback ? "fallback" : quote.marketOpen ? "open" : "closed";
    strip.dataset.direction = quote.change > 0 ? "up" : quote.change < 0 ? "down" : "flat";
    hasQuote = true;
  }

  async function refresh() {
    try {
      const quote = await read("/api/nepse");
      render(quote);
      if (quote.marketOpen && !quote.fallback) setTimeout(refresh, 60000);
    } catch {
      try {
        render(await read(new URL("data/nepse-last-close.json", document.baseURI)));
      } catch {
        values.asOf.textContent = "Market data unavailable";
        values.status.textContent = "Unavailable";
        strip.dataset.state = "fallback";
      }
    }
  }

  refresh();
})();
