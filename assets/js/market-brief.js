(() => {
  const times = [...document.querySelectorAll("[data-market-brief-age]")];
  if (!times.length) return;
  const relative = new Intl.RelativeTimeFormat("en", { numeric: "auto", style: "short" });

  function refreshAges() {
    for (const time of times) {
      const headline = time.closest("[data-yahoo-headline]");
      if (headline && Date.now() - Date.parse(time.dateTime) > 48 * 3600000) {
        headline.hidden = true;
        continue;
      }
      const minutes = Math.max(0, Math.floor((Date.now() - Date.parse(time.dateTime)) / 60000));
      const label = minutes < 60 ? relative.format(-minutes, "minute")
        : minutes < 1440 ? relative.format(-Math.floor(minutes / 60), "hour")
        : relative.format(-Math.floor(minutes / 1440), "day");
      if (time.textContent !== label) time.textContent = label;
    }
  }

  refreshAges();
  setInterval(refreshAges, 60000);
})();
