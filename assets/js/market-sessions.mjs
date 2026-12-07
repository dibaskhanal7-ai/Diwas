// Regular session clocks. Exchange-local dates avoid UTC and daylight-saving drift.
const weekdays = [1, 2, 3, 4, 5];
const nyseClosures = new Set([
  '2026-01-01', '2026-01-19', '2026-02-16', '2026-04-03', '2026-05-25',
  '2026-06-19', '2026-07-03', '2026-09-07', '2026-11-26', '2026-12-25',
  '2027-01-01', '2027-01-18', '2027-02-15', '2027-03-26', '2027-05-31',
  '2027-06-18', '2027-07-05', '2027-09-06', '2027-11-25', '2027-12-24',
]);
const indiaClosures = new Set([
  '2026-01-26', '2026-03-03', '2026-03-26', '2026-03-31', '2026-04-03',
  '2026-04-14', '2026-05-01', '2026-05-28', '2026-06-26', '2026-09-14',
  '2026-10-02', '2026-10-20', '2026-11-10', '2026-11-24', '2026-12-25',
]);
const nyseEarly = new Set(['2026-11-27', '2026-12-24', '2027-11-26']);
const clocks = {
  NEPSE: ['Asia/Kathmandu', [0, 1, 2, 3, 4], 660, 900],
  '^NSEI': ['Asia/Kolkata', weekdays, 555, 930, indiaClosures],
  '^GSPC': ['America/New_York', weekdays, 570, 960, nyseClosures, nyseEarly],
  '^TNX': ['America/New_York', weekdays, 570, 900, nyseClosures],
  'BZ=F': ['America/New_York', weekdays, 0, 1020],
  'GC=F': ['America/New_York', weekdays, 0, 1020],
};
const formats = new Map();

export function sessionClock(symbol, instant) {
  const [zone = 'UTC'] = clocks[symbol] ?? [];
  if (!formats.has(zone)) formats.set(zone, new Intl.DateTimeFormat('en-CA', {
    timeZone: zone, year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }));
  const parts = Object.fromEntries(formats.get(zone).formatToParts(instant).map(({ type, value }) => [type, value]));
  return { date: parts.year + '-' + parts.month + '-' + parts.day, minute: Number(parts.hour) * 60 + Number(parts.minute) };
}

export function marketSession(quote, now) {
  const configuration = clocks[quote.symbol];
  if (!configuration) return { open: false, stale: Boolean(quote.stale) };
  const [, days, start, close, closures, early] = configuration;
  const current = sessionClock(quote.symbol, now);
  const today = Date.parse(current.date);
  const openDay = day => days.includes(new Date(day).getUTCDay()) && !closures?.has(new Date(day).toISOString().slice(0, 10));
  const provided = quote.regularSession;
  const providerDate = provided && sessionClock(quote.symbol, provided.end).date;
  const providerToday = providerDate === current.date;
  const closeToday = early?.has(current.date) ? 780 : close;
  const open = providerToday ? now >= provided.start && now < provided.end :
    openDay(today) && current.minute >= start && current.minute < closeToday;
  const closedToday = providerToday ? now >= provided.end + 15 * 60_000 :
    openDay(today) && current.minute >= closeToday + 15;
  let expected = closedToday ? today : today - 86_400_000;
  while (!openDay(expected) && !(providerToday && expected === today)) expected -= 86_400_000;
  const published = quote.sessionDate ?? sessionClock(quote.symbol, Date.parse(quote.asOf)).date;
  return { open, stale: Boolean(quote.stale) || published < new Date(expected).toISOString().slice(0, 10) };
}
