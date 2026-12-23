import { marketSession } from '../assets/js/market-sessions.mjs';
import { regions, metrics, macroGroups, panelMetrics } from './finance-hub-data.mjs';
import { banks, eventStatus } from './update-fed-calendar.mjs';

const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
function safeUrl(value) {
  try { const url = new URL(value); if (url.protocol === 'https:') return escape(url.href); } catch {}
  return '#';
}
const source = (name, url) => '<a class="hub-source" href="' + safeUrl(url) + '">' + escape(name) + '</a>';
const t = (key, text) => '<span data-hub-text="' + key + '">' + escape(text) + '</span>';
const sections = [
  ['dashboard', 'Dashboard'], ['global-markets', 'Global Markets'], ['central-banks', 'Central Banks'],
  ['economic-indicators', 'Economic Indicators'], ['market-news', 'Market News'], ['financial-tools', 'Financial Tools'], ['research', 'Research'],
];
const jumps = [
  ['global-markets', 'Markets'], ['central-banks', 'Central Banks'], ['economic-indicators', 'Macro'],
  ['market-news', 'News'], ['financial-tools', 'Tools'], ['research', 'Research'],
];

export function financeHeader(header, hub = false) {
  const prefix = hub ? '' : 'finance-hub.html';
  const home = hub ? '/' : '';
  const links = sections.map(([id, title]) => '<a href="' + prefix + '#' + id + '">' + t(id, title) + '</a>').join('');
  return header.replace('href="#home"', 'href="' + home + '#home"').replace(/(<nav id="site-links"[^>]*>)[\s\S]*?(<\/nav>)/,
    (_, open, close) => open + '<details class="hub-nav"><summary>' + t('finance', 'Finance Hub') + '</summary><div class="hub-nav-links">' + links +
      '</div></details><a href="' + home + '#about">' + t('about', 'About') +
      '</a><a href="' + home + '#contact">' + t('contact', 'Contact') + '</a>' + close +
      '<label class="hub-language"><span class="hub-visually-hidden">Language</span><select aria-label="Site interface language" id="hub-language">' +
      '<option value="en">EN</option><option value="ne">NE</option><option value="hi">HI</option></select></label>');
}

export const disclaimer = '<p class="hub-disclaimer" data-hub-text="disclaimer">Informational purposes only — not investment, tax, or legal advice.</p>';
const dateFormat = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
const numberFormat = new Intl.NumberFormat('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const showDate = iso => /^\d{4}-\d{2}-\d{2}$/.test(iso) ? dateFormat.format(new Date(iso)) : iso;
const number = value => numberFormat.format(value);
const nepalQuoteTime = new Intl.DateTimeFormat('en-GB', {
  dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Kathmandu',
});

function stamp(values) {
  const checked = values.map(value => value?.checkedAt).filter(Boolean).sort().at(-1);
  return '<p class="hub-stamp">' + t('updated', 'Last updated') + (checked ? ' · <time datetime="' + escape(checked) + '" data-local-sync>' +
    escape(checked.replace('T', ' ').slice(0, 16)) + ' UTC</time>' : ' · ' + t('source-dates', 'See source dates')) + '</p>';
}

function sparkline(history) {
  if (!Array.isArray(history) || history.length < 2) return '<span class="hub-spark-empty">' + t('no-history', 'History unavailable') + '</span>';
  const values = history.map(row => row.value);
  const low = Math.min(...values);
  const range = Math.max(...values) - low;
  const points = values.map((value, i) => (3 + i * 154 / (values.length - 1)).toFixed(1) + ',' +
    (range === 0 ? 21 : (38 - (value - low) * 34 / range)).toFixed(1)).join(' ');
  const direction = values.at(-1) === values.at(-2) ? '' : values.at(-1) > values.at(-2) ? '↑ ' : '↓ ';
  return '<svg class="hub-spark" viewBox="0 0 160 42" role="img" aria-label="' + escape(history.length + ' observations, ' +
    (direction === '↑ ' ? 'latest up' : direction === '↓ ' ? 'latest down' : 'latest unchanged')) +
    '"><polyline fill="none" vector-effect="non-scaling-stroke" points="' + points + '"/></svg>';
}

function metricCard(key, snapshot, chart = false, marketPanel = false) {
  const metric = metrics[key];
  const item = snapshot.values[key];
  const quote = key === 'nepse' ? item?.quote : undefined;
  const online = snapshot.providers[key]?.status;
  const value = quote?.value ?? item?.value;
  const has = Number.isFinite(value);
  const period = quote ? (quote.marketOpen ? 'Intraday quote' : 'Last close') :
    metric.period ?? (key === 'np91' ? 'published observation' : 'daily observation');
  const failed = item?.quote?.symbol ? marketSession(item.quote, Date.now()).stale : online === 'failed';
  const marketSeed = metric.provider === 'market' && item?.source !== 'Twelve Data' && !item?.quote?.fetchedAt;
  const displayedValue = has ? number(value) + (metric.unit === '%' ? '%' : ' <small>' + escape(metric.unit) + '</small>') :
    t('awaiting', 'Awaiting source');
  const last = item?.history?.at(-1)?.value;
  const prior = item?.history?.at(-2)?.value;
  const change = item?.quote?.symbol ? item.quote.change : quote?.change ?? (last - prior);
  const arrow = chart && Number.isFinite(change) && change !== 0 ? '<span aria-label="' +
    (change > 0 ? 'up' : 'down') + '" class="hub-direction" data-direction="' + (change > 0 ? 'up">↑' : 'down">↓') + '</span>' : '';
  const dateLabel = quote ? nepalQuoteTime.format(new Date(quote.asOf)) + ' NPT' : item?.asOfLabel ?? showDate(item?.asOf);
  const reference = metric.reference ? source(...metric.reference) : '';
  const status = (isFailed, isSaved) => has && (isFailed || isSaved)
    ? marketPanel && isFailed ? t('stale', 'Stale') : t('saved', 'Saved observation') : '';
  const sourceRow = '<div class="hub-source-row">' + source(item?.source ?? metric.source, item?.url ?? metric.url) +
    reference + status(failed, marketSeed) + '</div>';
  // Keep the original row's wrapping geometry while source and status text change.
  const layoutRow = item?.layoutSource
    ? '<div class="hub-source-row hub-source-measure" aria-hidden="true" inert><span class="hub-source">' +
      escape(item.layoutSource) + '</span>' + reference +
      status(online === 'failed', metric.provider === 'market' && item.layoutSource !== 'Twelve Data') + '</div>'
    : '';
  return '<article class="hub-card hub-metric"' + (metric.countries ? ' data-hub-country="' + metric.countries + '"' : '') + '>' +
    '<h3>' + escape(metric.label) + '</h3><p class="hub-value">' + arrow + displayedValue + '</p>' +
    (chart ? sparkline(item?.history) : '') + '<p class="hub-detail">' +
    (has ? escape(dateLabel) + ' · ' : '') + escape(period) + '</p>' +
    (layoutRow ? '<div class="hub-source-slot">' + sourceRow + layoutRow + '</div>' : sourceRow) + '</article>';
}

const bankRegions = { RBI: 'IN', NRB: 'NP', FED: 'US' };
const bankFlags = { RBI: 'india', NRB: 'nepal', FED: 'usa' };
const decisions = {
  NRB: { date: '2026-11-30', bps: '0 bps', stance: 'Cautiously accommodative' },
  RBI: { date: '2026-12-04', bps: '+50 bps', stance: 'Calibrated tightening' },
  FED: { date: '2026-10-28', bps: '0 bps', stance: 'Target range maintained' },
};
const bankTag = bank => '<span class="hub-bank-tag"><img src="assets/img/flag-' + bankFlags[bank] +
  '.svg" alt="" width="17" height="12"> ' + bank + '</span>';

function fedRate(rates, snapshot) {
  const lower = snapshot.values.fedLower;
  const upper = snapshot.values.fedUpper;
  const current = rates.FED;
  if (!lower || !upper || lower.asOf !== upper.asOf || lower.asOf < current.asOf || lower.value > upper.value) return current;
  const history = new Map(upper.history?.map(row => [row.date, row.value]));
  const dates = (lower.history ?? []).filter(row => history.has(row.date));
  const previous = dates.findLast(({ date, value }) => value !== lower.value || history.get(date) !== upper.value);
  if (!previous && lower.value === current.lowerPercent && upper.value === current.upperPercent) return current;
  if (lower.value === current.lowerPercent && upper.value === current.upperPercent && previous?.date < current.asOf) return current;
  const lowerChange = Math.round((lower.value - (previous?.value ?? current.lowerPercent)) * 100);
  const upperChange = Math.round((upper.value - (history.get(previous?.date) ?? current.upperPercent)) * 100);
  const bps = lowerChange === upperChange ? (lowerChange > 0 ? '+' : '') + lowerChange + ' bps' : '';
  return { lowerPercent: lower.value, upperPercent: upper.value, asOf: lower.asOf,
    source: lower.url, bps, series: true, saved: ['fedLower', 'fedUpper'].some(key => snapshot.providers[key]?.status === 'failed') };
}

function bankCard(bank, rates, calendar, snapshot) {
  const official = bank === 'FED' ? fedRate(rates, snapshot) : rates[bank];
  const decision = official.asOf === decisions[bank].date ? decisions[bank] : {};
  const next = calendar.find(event => event.bank === bank && eventStatus(bank, event.endDate ?? event.sortDate) === 'Upcoming');
  const range = bank === 'FED' ? number(official.lowerPercent) + '–' + number(official.upperPercent) : number(official.percent);
  return '<article class="hub-card" data-hub-country="' + bankRegions[bank] + '"><h3>' + bankTag(bank) +
    ' ' + banks[bank].name + '</h3><p class="hub-detail">' + banks[bank].rate + '</p><p class="hub-value">' + range + '%</p>' +
    '<dl class="hub-rate-detail"><div><dt>' + t('last-change', 'Last change') + '</dt><dd>' + escape(official.bps || decision.bps || '—') +
    '</dd></div><div><dt>' + t('stance', 'Policy stance') + '</dt><dd>' + escape(decision.stance || 'See latest statement') + '</dd></div></dl>' +
    '<p class="hub-detail">' + (official.series ? t('observation', 'Observation') : t('decision-date', 'Decision date')) + ' · ' + escape(showDate(official.asOf)) +
    ' · ' + source(official.series ? 'FRED' : bank, official.source) +
    (official.saved ? ' · ' + t('saved', 'Saved observation') : '') + '</p>' +
    (bank === 'FED' && snapshot.values.fedEffective ? '<p class="hub-detail">Effective rate · ' + number(snapshot.values.fedEffective.value) + '% · ' +
      escape(showDate(snapshot.values.fedEffective.asOf)) + ' · ' + source('FRED', snapshot.values.fedEffective.url) + '</p>' : '') +
    (next ? '<p><a class="hub-next" href="' + safeUrl(next.sourceUrl) + '" data-meeting="' + escape(next.sortDate) +
      '" data-meeting-end="' + escape(next.endDate ?? next.sortDate) + '" data-zone="' + banks[bank].timeZone + '">' +
      escape('Next meeting · ' + next.dateLabel) + '</a></p>' : '<p class="hub-next">' + t('no-meeting', 'Next date not announced') + '</p>') +
    '</article>';
}

function policyCalendar(calendar) {
  const now = new Date();
  const current = calendar.map(entry => ({ ...entry, status: eventStatus(entry.bank, entry.endDate ?? entry.sortDate, now) }));
  const upcoming = current.filter(entry => entry.status === 'Upcoming');
  // Default to the next four dates. If a bank has no dates ahead, show its four latest decisions.
  const defaults = Object.fromEntries(['All', 'NRB', 'RBI', 'FED'].map(bank => {
    const relevant = entries => bank === 'All' ? entries : entries.filter(entry => entry.bank === bank);
    const remaining = relevant(upcoming);
    const history = relevant(current.filter(entry => entry.status === 'Completed')).slice().reverse();
    return [bank, new Set([...remaining, ...history].slice(0, 4).map(entry => entry.id))];
  }));
  const rows = current.map(event => '<li data-bank="' + event.bank + '" data-default="' +
    Object.entries(defaults).filter(([, ids]) => ids.has(event.id)).map(([bank]) => bank).join(' ') + '"' +
    (defaults.All.has(event.id) ? '' : ' hidden') + '>' + bankTag(event.bank) +
    '<div><h4><a href="' + safeUrl(event.sourceUrl) + '">' + escape(event.title) + '</a></h4><p>' +
    escape(event.dateLabel) + ' · ' + escape(event.bankFullName) + '</p></div><span class="hub-event-state">' +
    t(event.status.toLowerCase(), event.status) + '</span></li>').join('');
  return '<section class="hub-calendar" aria-labelledby="policy-calendar"><h3 id="policy-calendar" tabindex="-1">' +
    t('calendar', 'Policy calendar') + '</h3><div class="hub-pills" role="group" aria-label="Filter by central bank">' +
    ['All', 'NRB', 'RBI', 'FED'].map(bank => '<button type="button" aria-controls="hub-events" data-bank-filter="' + bank +
      '" aria-pressed="' + (bank === 'All') + '">' + (bank === 'All' ? t('all', bank) : bank) + '</button>').join('') +
    '</div><ol class="hub-events" id="hub-events">' + rows + '</ol><p id="hub-calendar-empty" role="status" hidden>' +
    t('no-events', 'No scheduled or recorded events.') + '</p><div class="hub-calendar-actions">' +
    '<button id="hub-events-more" type="button" aria-controls="hub-events" aria-expanded="false">' + t('show-more', 'Show more') +
    '</button><a href="#policy-calendar" class="hub-top">' + t('top', 'Top') + ' <span aria-hidden="true">↑</span></a></div></section>';
}

function newsList(items) {
  return '<ul class="hub-news-list">' + items.map(item => '<li><a href="' + safeUrl(item.link) + '">' + escape(item.title) +
    '</a><p>' + escape(item.source) + ' · <time datetime="' + escape(item.publishedAt) + '">' +
    escape(showDate(String(item.publishedAt).slice(0, 10))) + '</time></p></li>').join('') + '</ul>';
}

function panel(id, title, content) {
  return '<section class="hub-panel" id="' + id + '" aria-labelledby="' + id + '-title"><h2 id="' + id + '-title" data-hub-text="' +
    id + '">' + title + '</h2>' + content + '</section>';
}
const articles = [
  { id: 'nepse-research', date: '2026-12-04', minutes: 1, title: 'Relationship Between the NEPSE Index and Macroeconomic Variables',
    intro: 'Diwas Khanal’s research paper examines the relationship between Nepal’s stock market index and macroeconomic variables.',
    takeaways: ['The study focuses on the NEPSE index and the broader economy.', 'The linked paper contains the full study and its analysis.'],
    file: 'nepse-index-macroeconomic-variables.pdf' },
  { id: 'india-upi', date: '2026-12-04', minutes: 1, title: 'From Domestic Dominance to Global Frictions: An Analytical Study of India’s UPI',
    intro: 'This study examines UPI’s domestic growth and the challenges of extending the system internationally.',
    takeaways: ['The paper examines the growth of India’s domestic payment system.', 'It also considers the practical barriers to expanding UPI internationally.'],
    file: 'india-upi-research.pdf' },
  { id: 'beverage-pricing', date: '2026-12-05', minutes: 2, title: 'Why Is Coca-Cola More Expensive in Nepal Than in India?',
    intro: 'This independent study compares May 2026 retail prices and considers import duties, excise and VAT, production scale, and distribution costs.',
    takeaways: ['The 250 mL sample cost NPR 50 in Nepal versus NPR 32 in India after conversion.', 'The 2.25 L sample cost NPR 270 in Nepal versus NPR 160 in India.',
      'The paper considers reviewing duties on beverage inputs and access to preferential tariffs for domestic bottlers.'],
    file: 'coca-cola-nepal-india-pricing-white-paper.pdf' },
];

function research() {
  return '<div class="hub-grid hub-three">' + articles.map(item => '<article class="hub-card"><h3>' + escape(item.title) +
    '</h3><p>' + escape(item.intro) + '</p><a href="#' + item.id + '" data-reader="' + item.id + '">' + t('read-summary', 'Read summary') +
    '</a></article><dialog id="' + item.id + '" class="hub-reader" aria-labelledby="' + item.id + '-title"><form method="dialog"><button>' +
    t('close', 'Close') + '</button></form><p class="hub-detail">' + t('published', 'Published on portfolio') + ' · <time datetime="' + item.date + '">' +
    showDate(item.date) + '</time> · ' + item.minutes + ' ' + t('reading-time', 'min read') + '</p><h2 id="' + item.id + '-title">' +
    escape(item.title) + '</h2><p>' + escape(item.intro) + '</p><aside><h3>' + t('takeaways', 'Key takeaways') + '</h3><ul>' +
    item.takeaways.map(line => '<li>' + escape(line) + '</li>').join('') + '</ul></aside><p><a href="assets/downloads/' + item.file + '">' +
    t('open-paper', 'Open full paper (PDF)') + '</a></p><button type="button" data-copy-link>' + t('copy-link', 'Copy link') +
    '</button><p role="status" class="hub-feedback"></p></dialog>').join('') + '</div>';
}

export function renderGlobalMarkets(snapshot) {
  return '<div data-hub-market-cards="' + escape(snapshot.updatedAt) + '"><h3>' + t('pulse', 'Equity & commodity pulse') + '</h3>' +
    stamp(panelMetrics.markets.map(key => snapshot.values[key])) + '<div class="hub-grid hub-four">' +
    panelMetrics.markets.map(key => metricCard(key, snapshot, true, true)).join('') + '</div><h3 class="hub-subhead">' +
    t('fx', 'FX & sovereign yields') + '</h3>' + stamp(panelMetrics.fx.map(key => snapshot.values[key])) +
    '<div class="hub-grid hub-four">' + panelMetrics.fx.map(key => metricCard(key, snapshot, false, true)).join('') + '</div></div>';
}

export function renderFinanceHub({ snapshot, rates, calendar, news, portfolio }) {
  const sorted = calendar.slice().sort((a, b) => a.sortDate.localeCompare(b.sortDate) || a.id.localeCompare(b.id));
  const cards = (keys, sparklines) => keys.map(key => metricCard(key, snapshot, sparklines)).join('');
  const panelStamp = key => stamp(panelMetrics[key].map(id => snapshot.values[id]));
  const primaryNews = (news.stories ?? []).slice(0, 5);
  const bankNews = (news.centralBanks ?? []).slice(0, 3);
  const fedNews = (news.centralBanks ?? []).find(item => item.source === 'Federal Reserve');
  if (fedNews && !bankNews.includes(fedNews)) bankNews.splice(2, 1, fedNews);
  return '<main class="wrap hub-main" id="dashboard"><section class="hub-intro"><h1>' + t('finance', 'Finance Hub') + '</h1><p>' +
    t('intro', 'Markets, monetary policy, and economic indicators across India, Nepal, and the United States.') + '</p></section>' +
    '<div class="hub-controls"><nav class="hub-jumps" aria-label="Finance Hub quick links">' +
    jumps.map(([id, label]) => '<a href="#' + id + '">' + t('jump-' + id, label) + '</a>').join('') +
    '</nav><div class="hub-pills" role="group" aria-label="Market region">' +
    [['All', 'All'], ...Object.entries(regions)].map(([id, label]) => '<button type="button" data-region="' + id + '" aria-pressed="' +
    (id === 'All') + '">' + t('region-' + id, label) + '</button>').join('') + '</div></div>' +
    panel('central-banks', 'Central Banks', '<h3>' + t('policy-rates', 'Policy rates') + '</h3>' + panelStamp('central') +
      '<div class="hub-grid hub-three">' + ['RBI', 'NRB', 'FED'].map(bank => bankCard(bank, rates, sorted, snapshot)).join('') +
      '</div>' + policyCalendar(sorted)) +
    panel('global-markets', 'Global Markets', renderGlobalMarkets(snapshot)) +
    panel('economic-indicators', 'Economic Indicators', '<h3>' + t('macro', 'Macro health comparison') + '</h3>' + panelStamp('macro') +
      '<p class="hub-detail">' + t('cadence', 'Compare observation dates and measurement periods. India and Nepal World Bank series are annual.') +
      '</p><div class="hub-grid hub-three">' + Object.entries(regions).map(([code, label]) => '<section class="hub-macro-country" data-hub-country="' +
      code + '" aria-label="' + label + '"><h3>' + t('region-' + code, label) + '</h3><div>' + cards(macroGroups[code]) +
      '</div></section>').join('') + '</div>') +
    panel('market-news', 'Market News', '<div data-hub-news-version="' + escape(news.updatedAt) + '">' +
      stamp([{ checkedAt: news.updatedAt }]) + '<div class="hub-grid hub-two"><section><h3>' +
      t('top-stories', 'Top stories') + '</h3>' + newsList(primaryNews) + '</section><section><h3>' +
      t('central-banks', 'Central Banks') + '</h3>' + newsList(bankNews) + '</section></div></div>') +
    panel('financial-tools', 'Financial Tools', '<div class="hub-tool hub-card"><h3>' + t('compound', 'Compound growth calculator') +
      '</h3><p>' + t('illustrative', 'Illustrative purposes only. Amounts exclude taxes and fees.') +
      '</p><form id="hub-calculator"><div class="hub-grid hub-four">' +
      [['initial', 'Starting amount', 10000, 0, 1e9, 0.01], ['monthly', 'Monthly addition', 100, 0, 1e8, 0.01],
        ['annual', 'Annual return (%)', 6, -99, 100, 0.01], ['years', 'Years', 10, 1, 100, 1]].map(([id, label, def, min, max, step]) =>
        '<label>' + t(id, label) + '<input required type="number" name="' + id + '" value="' + def + '" min="' + min + '" max="' + max +
        '" step="' + step + '" inputmode="decimal"></label>').join('') + '</div><p><button type="submit">' +
      t('calculate', 'Calculate') + '</button> <button type="button" id="hub-copy-summary">' + t('copy-summary', 'Copy summary') +
      '</button></p></form><output id="hub-calculation" aria-live="polite"></output><p id="hub-copy-status" role="status"></p></div>') +
    panel('research', 'Research', research()) +
    panel('weekly-brief', 'Subscribe to Weekly Macro Brief', '<form id="hub-subscribe" class="hub-subscribe" action="api/subscribe" method="post"><input type="text" name="website" tabindex="-1" autocomplete="off" hidden>' +
      '<label for="hub-email">' + t('email-address', 'Email address') + '</label><div><input id="hub-email" name="email" type="email" ' +
      'autocomplete="email" required maxlength="254"><button type="submit">' + t('subscribe', 'Subscribe') +
      '</button></div><p id="hub-subscription-status" role="status"></p></form>') +
    '<section id="hub-about" class="hub-panel"><h2>' + t('about', 'About') + ' Diwas Khanal</h2><p>' +
    escape('MBA Finance at SCMHRD, Pune, with a BBA in Finance from Kathmandu University.') +
    '</p><div class="hub-profile"><a href="assets/downloads/diwas-khanal-cv.pdf" download>' + t('resume', 'Download resume / profile') + '</a> ' +
    '<a href="/#contact">' + t('get-in-touch', 'Get in touch') + '</a> ' +
    '<a href="' + safeUrl(portfolio.pages.index.contact.match(/https:\/\/www\.linkedin\.com\/[^"\s]+/)?.[0]) + '">LinkedIn</a> ' +
    '<a href="mailto:' + escape(portfolio.contact.email) + '">Email</a></div></section></main>';
}
