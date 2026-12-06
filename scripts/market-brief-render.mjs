import { banks, eventStatus } from "./update-fed-calendar.mjs";

const day = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Kathmandu", day: "numeric", month: "short", year: "numeric",
});
const relative = new Intl.RelativeTimeFormat("en", { numeric: "auto", style: "short" });
const entities = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
const escape = value => String(value).replace(/[&<>"']/g, character => entities[character]);
// National flag artwork from Wikimedia Commons. The bank name supplies the accessible label.
const rateFlags = { NRB: "nepal", RBI: "india", FED: "usa" };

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
    const pct = value => value.toFixed(2) + '%';
    let amount = "Unavailable";
    if (rate?.asOf && rate.source) {
      if (Number.isFinite(rate.percent)) amount = pct(rate.percent);
      if (Number.isFinite(rate.lowerPercent) && Number.isFinite(rate.upperPercent)
          && rate.lowerPercent <= rate.upperPercent) {
        amount = rate.lowerPercent.toFixed(2) + '–' + pct(rate.upperPercent);
      }
    }
    return '              <li class="policy-rate" data-policy-rate="' + key + '">' +
      '<span class="policy-bank"><img src="assets/img/flag-' + rateFlags[key] +
      '.svg" alt="" width="18" height="14" style="object-fit:contain;vertical-align:middle"> ' + key +
      '</span> <span class="policy-bank-name">' + escape(bank.name) + '</span>' +
      '<div class="policy-rate-label">' + escape(bank.rate) + '</div>' +
      '<strong class="policy-rate-value">' + escape(amount) + '</strong>' +
      (amount === "Unavailable" ? '' : '<p class="market-brief-meta">As of ' + dateLabel(rate.asOf) +
        ' · ' + link(rate.source, 'Source', bank.host) + '</p>') + '</li>';
  });
  return '            <h5 class="policy-heading">Policy rates</h5>\n' +
    '            <ul class="policy-rates">\n' + entries.join("\n") + '\n            </ul>';
}

function renderCalendar(calendar) {
  const now = new Date();
  const entries = [...calendar].sort((a, b) => a.sortDate.localeCompare(b.sortDate) || a.id.localeCompare(b.id))
    .map(event => {
      const bank = banks[event.bank];
      const end = event.endDate ?? event.sortDate;
      const status = eventStatus(event.bank, end, now);
      return '                  <li id="' + escape(event.id) + '" class="policy-event" data-policy-bank="' + escape(event.bank) +
        '" data-policy-end="' + escape(end) + '" data-policy-zone="' + escape(bank.timeZone) + '">' +
        '<div class="policy-event-meta"><span class="policy-bank">' + escape(event.bank) + '</span>' +
        '<span>' + escape(event.country) + '</span><span class="policy-event-status" data-policy-status="' + status + '">' +
        status + '</span></div><div class="policy-event-title">' + escape(event.title) + '</div>' +
        '<p class="market-brief-meta"><time datetime="' + escape(event.sortDate) + '">' + escape(event.dateLabel) + '</time>' +
        ' · ' + link(event.sourceUrl, event.bankFullName, bank.host) + '</p></li>';
    });
  const filters = ["All", ...Object.keys(banks)].map(bank =>
    '<button type="button" aria-controls="policy-calendar-events" aria-pressed="' + (bank === "All") +
    '" data-policy-filter="' + bank + '">' + bank + '</button>');
  return [
    '            <section class="policy-calendar" aria-labelledby="policy-calendar-title">',
    '              <h5 class="policy-heading" id="policy-calendar-title" tabindex="-1">Policy calendar</h5>',
    '              <div class="policy-filters" role="group" aria-label="Filter policy calendar by bank" hidden>' +
       filters.join('') + '</div>',
    '              <p class="market-brief-meta" data-policy-count aria-live="polite">' + entries.length + ' events</p>',
    '              <div class="policy-events-scroll" role="region" aria-label="Policy calendar events" tabindex="0">',
    '                <ol id="policy-calendar-events" class="policy-events">',
    entries.join("\n"),
    '                </ol>',
    '              </div>',
    '              <a class="policy-top" href="#policy-calendar-title">Top <span aria-hidden="true">↑</span></a>',
    '            </section>',
  ].join("\n");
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
