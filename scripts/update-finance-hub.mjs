import { readFile, rename, writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { metrics, panelMetrics } from './finance-hub-data.mjs';
import loadNepse from '../lib/nepse-source.js';
import marketUpstream from '../lib/market-upstream.js';

const agent = 'DiwasFinanceHub/1.0 (+https://diwas-khanal.com.np/finance-hub.html)';
const path = new URL('../data/finance-hub.json', import.meta.url);
const baselinePath = new URL('../data/nepse-last-close.json', import.meta.url);
const datePattern = /^(?:\d{4}|\d{4}-\d{2}-\d{2})$/;
const dateOnly = date => date.toISOString().slice(0, 10);
const shiftDays = (date, days) => dateOnly(new Date(date.getTime() + days * 86400000));
const validPoints = (rows, scale = 1) => [...new Map(rows
  .filter(row => datePattern.test(row?.date) && row.value != null && String(row.value).trim() !== '' && Number.isFinite(Number(row.value)))
  .map(row => [row.date, { date: row.date, value: Number(row.value) * scale }])).values()]
  .sort((a, b) => a.date.localeCompare(b.date));

function record(points, metric, now, previous) {
  points = points.filter(row => row.date <= dateOnly(now));
  const latest = points.at(-1);
  if (!latest) throw new Error('No usable observations');
  const checkedAt = now.toISOString();
  if (previous?.asOf > latest.date) return previous;
  return {
    value: latest.value, asOf: latest.date, checkedAt, source: metric.source, url: metric.url,
    history: validPoints([...(previous?.source === metric.source ? previous.history ?? [] : []), ...points]).slice(-30),
  };
}

export async function syncFinanceHub({ snapshot, baseline, fetcher = fetch, nepse, marketsOnly = false, env = process.env, now = new Date(), log = console } = {}) {
  const next = { values: { ...snapshot.values }, providers: { ...snapshot.providers } };
  const config = Object.fromEntries(Object.entries(metrics).filter(([, entry]) => entry.provider === 'market')
    .map(([key]) => [key, env['MARKET_SYMBOL_' + key.toUpperCase()]]));
  const fredKey = env.FRED_API_KEY?.trim();
  const marketKey = env.TWELVE_DATA_API_KEY?.trim();
  const today = dateOnly(now);

  async function request(url, json = true) {
    const response = await fetcher(url, { headers: { 'user-agent': agent }, signal: AbortSignal.timeout(12000) });
    if (!response.ok) throw new Error('HTTP ' + response.status);
    return json ? response.json() : response.text();
  }

  async function fred(metric) {
    if (fredKey) {
      const params = new URLSearchParams({
        series_id: metric.id, api_key: fredKey, file_type: 'json', limit: '45', sort_order: 'desc',
        units: metric.transform ?? 'lin',
      });
      return (await request('https://api.stlouisfed.org/fred/series/observations?' + params)).observations;
    }
    const params = new URLSearchParams({ id: metric.id, cosd: shiftDays(now, metric.period ? -1500 : -45), coed: today });
    const csv = await request('https://fred.stlouisfed.org/graph/fredgraph.csv?' + params, false);
    const lines = csv.trim().split(/\r?\n/);
    if (!lines[0]?.includes(metric.id)) throw new Error('Unexpected FRED CSV');
    const points = lines.slice(1).map(line => {
      const [date, value] = line.split(',');
      return { date, value };
    });
    if (metric.transform !== 'pc1') return points;
    const byDate = new Map(validPoints(points).map(p => [p.date, p.value]));
    return validPoints(points).map(({ date, value }) => {
      const prior = byDate.get(String(Number(date.slice(0, 4)) - 1) + date.slice(4));
      return { date, value: prior ? (value / prior - 1) * 100 : null };
    });
  }

  const getForex = async () => {
    const params = new URLSearchParams({ page: '1', per_page: '10', from: shiftDays(now, -7), to: today });
    return (await request('https://www.nrb.org.np/api/forex/v1/rates?' + params)).data.payload;
  };
  let forex;

  async function load(key, metric) {
    switch (metric.provider) {
      case 'fred': return fred(metric);
      case 'nrb':
        forex ??= getForex();
        return (await forex).map(day => {
          const rate = day.rates.find(row => row.currency.iso3 === metric.id);
          return { date: day.date, value: rate?.buy && Number(rate.currency.unit) > 0 ? Number(rate.buy) / Number(rate.currency.unit) : null };
        });
      case 'worldbank': {
        const url = 'https://api.worldbank.org/v2/country/' + metric.country + '/indicator/' + metric.id + '?format=json&per_page=12&mrv=12';
        return (await request(url))[1];
      }
      case 'market': {
        const params = new URLSearchParams({ apikey: marketKey, symbol: config[key] || metric.id, interval: '1day', outputsize: '30' });
        const response = await request('https://api.twelvedata.com/time_series?' + params);
        if (Number(response.code) === 429) throw new Error('HTTP 429');
        if (!Array.isArray(response.values)) throw new Error('No entitled time series');
        return response.values.map(row => ({ date: row.datetime, value: row.close }));
      }
      default:
        return [];
    }
  }

  const marketKeys = [...panelMetrics.markets, ...panelMetrics.fx];
  const jobs = Object.entries(metrics).filter(([key, metric]) => metric.provider &&
    (!marketsOnly || marketKeys.includes(key)) &&
    (metric.provider !== 'market' || (marketKey && (config[key] || metric.id))));
  for (let offset = 0; offset < jobs.length; offset += 8) {
    await Promise.all(jobs.slice(offset, offset + 8).map(async ([key, metric]) => {
      try {
        const rows = await load(key, metric);
        const source = metric.provider === 'market' ? { ...metric, source: 'Twelve Data', url: 'https://twelvedata.com/docs#time-series' } : metric;
        next.values[key] = record(validPoints(rows, metric.scale), source, now, next.values[key]);
        next.providers[key] = { status: 'ok', attemptedAt: now.toISOString() };
      } catch (error) {
        const message = /^(?:HTTP \d{3}|No usable observations|No entitled time series|Unexpected FRED CSV)$/.test(error.message) ? error.message :
          (error.name === 'TimeoutError' || error.name === 'AbortError' ? 'Request timed out' : 'Request or upstream response failed');
        next.providers[key] = { status: 'failed', attemptedAt: now.toISOString(), message };
        log.warn(key + ': ' + message + ' — keeping the last saved observation');
      }
    }));
  }
  if (baseline?.index > 0 && baseline?.asOf) {
    const prior = next.values.nepse;
    const date = baseline.asOf.slice(0, 10);
    if (!prior || prior.asOf < date) {
      next.values.nepse = { ...record([{ date, value: baseline.index }], metrics.nepse, now, prior) };
      delete next.values.nepse.checkedAt;  // This is the dated, cross-checked repo baseline.
    }
  }
  if (nepse) {
    try {
      const quote = await nepse();
      const observed = Date.parse(quote.asOf);
      const previous = next.values.nepse;
      if (quote.fallback || !(quote.index > 0) || !Number.isFinite(quote.change) ||
          !Number.isFinite(observed) || observed > now.getTime() + 60000 ||
          typeof quote.marketOpen !== 'boolean' || quote.asOf < (previous?.quote?.asOf ?? previous?.asOf ?? '')) {
        throw new Error('No current exchange quote');
      }
      const date = quote.asOf.slice(0, 10);
      // The exchange can publish several quotes per trading day. Only a close belongs in daily history.
      const close = quote.marketOpen ? previous : record([{ date, value: quote.index }], metrics.nepse, now, previous);
      next.values.nepse = { ...close, checkedAt: now.toISOString(), quote: {
        value: quote.index, change: quote.change, asOf: quote.asOf, marketOpen: quote.marketOpen,
      } };
      next.providers.nepse = { status: 'ok', attemptedAt: now.toISOString() };
    } catch {
      next.providers.nepse = { status: 'failed', attemptedAt: now.toISOString(), message: 'Official quote unavailable' };
      log.warn('nepse: keeping the last verified exchange observation');
    }
  }
  next.updatedAt = now.toISOString();
  return next;
}

async function main() {
  const parse = async file => JSON.parse((await readFile(file, 'utf8')).replace(/^\uFEFF/, ''));
  const snapshot = await parse(path);
  const next = await syncFinanceHub({
    snapshot, baseline: await parse(baselinePath),
    nepse: process.argv.includes('--verify-nepse') ? loadNepse : undefined,
    marketsOnly: process.argv.includes('--markets-only'),
  });
  next.quotes = await marketUpstream.refreshQuotes(snapshot.quotes);
  const temporary = new URL(path.href + '.tmp');
  await writeFile(temporary, JSON.stringify(next, null, 2) + '\n');
  await rename(temporary, path);
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  await main();
}
