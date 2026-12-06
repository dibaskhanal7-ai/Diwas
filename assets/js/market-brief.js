(() => {
  const times = [...document.querySelectorAll("[data-market-brief-age]")];
  const calendar = document.querySelector(".policy-calendar");
  if (!times.length && !calendar) return;
  const relative = new Intl.RelativeTimeFormat("en", { numeric: "auto", style: "short" });
  const events = calendar ? [...calendar.querySelectorAll("[data-policy-bank]")] : [];
  const zoneDates = new Map(events.map(({ dataset }) => [
    dataset.policyZone,
    new Intl.DateTimeFormat("en-CA", {
      timeZone: dataset.policyZone, year: "numeric", month: "2-digit", day: "2-digit",
    }),
  ]));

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

  function refreshStatuses() {
    const now = new Date();
    const today = new Map([...zoneDates].map(([zone, format]) => [zone, format.format(now)]));
    for (const event of events) {
      const { policyEnd, policyZone } = event.dataset;
      const status = event.querySelector("[data-policy-status]");
      const label = policyEnd < today.get(policyZone) ? "Completed" : "Upcoming";
      if (status.dataset.policyStatus !== label) {
        status.dataset.policyStatus = label;
        status.textContent = label;
      }
    }
  }

  if (calendar) {
    const filters = calendar.querySelector(".policy-filters");
    const buttons = [...filters.querySelectorAll("button")];
    const rates = [...document.querySelectorAll("[data-policy-rate]")];
    const count = calendar.querySelector("[data-policy-count]");
    const list = calendar.querySelector(".policy-events-scroll");
    filters.hidden = false;
    for (const button of buttons) {
      button.addEventListener("click", () => {
        const bank = button.dataset.policyFilter;
        buttons.forEach(filter => filter.setAttribute("aria-pressed", String(filter === button)));
        rates.forEach(rate => rate.toggleAttribute("data-policy-selected", rate.dataset.policyRate === bank));
        events.forEach(event => { event.hidden = bank !== "All" && event.dataset.policyBank !== bank; });
        const total = events.filter(event => !event.hidden).length;
        count.textContent = total === 1 ? "1 event" : total ? total + " events" : "No events for " + bank;
        list.scrollTop = 0;
      });
    }
    calendar.querySelector(".policy-top").addEventListener("click", () => { list.scrollTop = 0; });
  }

  function refreshBriefDisplay() {
    refreshAges();
    refreshStatuses();
  }

  refreshBriefDisplay();
  setInterval(refreshBriefDisplay, 60000);
})();
