const day = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Kathmandu", day: "numeric", month: "short", year: "numeric",
});
const relative = new Intl.RelativeTimeFormat("en", { numeric: "auto", style: "short" });
const entities = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
const escape = value => String(value).replace(/[&<>"']/g, character => entities[character]);
const banks = {
  NRB: { name: "Nepal Rastra Bank", host: "nrb.org.np", label: "NRB policy rate" },
  RBI: { name: "Reserve Bank of India", host: "rbi.org.in", label: "RBI repo rate" },
};

function link(href, label, host) {
  const url = new URL(href);
  if (url.protocol !== "https:" || url.username || url.password ||
      (host && url.hostname !== host && url.hostname !== "www." + host)) {
    throw new Error("Invalid Market Brief source URL");
  }
  return '<a href="' + escape(url.href) + '" target="_blank" rel="noopener noreferrer">' + escape(label) + '</a>';
}

function dateLabel(date) {
  return '<time datetime="' + escape(date) + '">' + day.format(new Date(date)) + '</time>';
}

function age(value) {
  const minutes = Math.max(0, Math.floor((Date.now() - Date.parse(value)) / 60000));
  if (minutes < 60) return relative.format(-minutes, "minute");
  if (minutes < 1440) return relative.format(-Math.floor(minutes / 60), "hour");
  return relative.format(-Math.floor(minutes / 1440), "day");
}

function storyRows(stories) {
  return stories.map(story => {
    const publishedAt = escape(story.publishedAt);
    const publishedDate = day.format(new Date(story.publishedAt));
    const yahoo = story.source === "Yahoo Finance";
    const credit = yahoo ? link("https://finance.yahoo.com/", "Yahoo Finance", "finance.yahoo.com")
      : (story.region ? escape(story.region) + " · " : "") + escape(story.source) + (story.author ? " · " + escape(story.author) : "");
    const license = story.license === "https://creativecommons.org/licenses/by/3.0/"
      ? ' · <a href="https://creativecommons.org/licenses/by/3.0/" target="_blank" rel="noopener noreferrer">CC BY 3.0</a> · Excerpt'
      : "";
    return '            <li' + (yahoo ? ' data-yahoo-headline' : '') + '>' + link(story.link, story.title)
      + '<p class="market-brief-meta">' + credit + license
      + ' · <time datetime="' + publishedAt + '" title="' + publishedDate + '" data-market-brief-age>' + escape(age(story.publishedAt))
      + '</time> · ' + publishedDate + '</p>' +
      (story.snippet && !yahoo ? '<p class="market-brief-snippet">' + escape(story.snippet) + '</p>' : '') + '</li>';
  }).join("\n");
}

function renderRates(rates) {
  const entries = Object.entries(banks).map(([key, bank]) => {
    const rate = rates[key];
    if (!Number.isFinite(rate?.percent) || !rate.asOf || !rate.source) return escape(bank.label) + ' unavailable';
    return escape(bank.label) + ' <strong>' + rate.percent.toFixed(2) + '%</strong> · as of ' +
      dateLabel(rate.asOf) + ' (' + link(rate.source, bank.name, bank.host) + ')';
  });
  return '          <p class="market-brief-meta"><strong>Policy rates</strong> · ' + entries.join(' &nbsp;|&nbsp; ') + '</p>';
}

function renderCalendar(calendar) {
  const entries = [...calendar].sort((a, b) => b.date.localeCompare(a.date)).map(event => {
    const bank = banks[event.bank];
    return '              <li>' + escape(event.title) + ' · ' + dateLabel(event.date) +
      (event.endDate ? ' – ' + dateLabel(event.endDate) : '') + ' · ' + link(event.source, bank.name, bank.host) + '</li>';
  });
  return entries.length ? '          <details><summary>Policy calendar</summary>\n' +
    '            <ul class="market-brief-list">\n' + entries.join("\n") + '\n            </ul>\n          </details>' : '';
}

export function renderMarketBrief({ updatedAt, stories, centralBanks = [] }, rates, calendar) {
  const recent = stories.filter(story => story.source !== "Yahoo Finance" ||
    (Date.now() - Date.parse(story.publishedAt) <= 48 * 3600000));
  const rows = storyRows(recent.slice(0, 5));
  const centralRows = storyRows(centralBanks.slice(0, 3));
  const isOlderBrief = stories.some(story => Date.now() - Date.parse(story.publishedAt) > 48 * 3600000);
  const date = updatedAt
    ? ' · Last updated <time datetime="' + escape(updatedAt) + '">' + day.format(new Date(updatedAt)) + '</time>'
    : ' · Awaiting first update';
  return [
    '<section class="market-brief" aria-labelledby="market-brief-title">',
    '          <h3 id="market-brief-title">Market Brief</h3>',
    '          <p class="market-brief-meta">Updated daily · Links go to the original publishers' + date + '</p>',
    ...(isOlderBrief ? ['          <p class="market-brief-meta">Some markets are showing their latest available stories. See each publication date.</p>'] : []),
    rows ? '          <ol class="market-brief-list">\n' + rows + '\n          </ol>'
      : '          <p class="market-brief-empty">No recent stories available.</p>',
    '          <section class="market-brief" aria-labelledby="central-banks-title">',
    '            <h4 id="central-banks-title">Central banks</h4>',
    renderRates(rates),
    centralRows ? '            <ul class="market-brief-list">\n' + centralRows + '\n            </ul>'
      : '            <p class="market-brief-empty">No central bank releases available.</p>',
    renderCalendar(calendar),
    '          </section>',
    '        </section>',
  ].join("\n");
}
