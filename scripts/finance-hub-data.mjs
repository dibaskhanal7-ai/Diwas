export const regions = { IN: 'India', NP: 'Nepal', US: 'USA' };
const fred = (id, unit = '%', options = {}) => ({
  provider: 'fred', id, unit, source: 'FRED', url: 'https://fred.stlouisfed.org/series/' + id, ...options,
});
const market = (id, unit = 'points') => ({
  provider: 'market', id, unit, source: 'Twelve Data', url: 'https://twelvedata.com/docs#time-series',
});
const worldBank = (id, country, label, unit = '%', scale = 1) => ({
  provider: 'worldbank', id, country, label, unit, scale, source: 'World Bank',
  url: 'https://data.worldbank.org/indicator/' + id + '?locations=' + country,
});
const nrb = (id, unit = 'NPR') => ({
  provider: 'nrb', id, unit, source: 'NRB', url: 'https://www.nrb.org.np/forex/',
});
export const metrics = {
  nifty: { label: 'NIFTY 50', countries: 'IN', ...market(null), reference: ['NSE', 'https://www.nseindia.com/products-services/indices-nifty50-index'] },
  sensex: { label: 'SENSEX', countries: 'IN', ...market(null), reference: ['BSE', 'https://www.bseindia.com/sensex/code/16/'] },
  nepse: { label: 'NEPSE', countries: 'NP', unit: 'points', source: 'NEPSE', url: 'https://www.nepalstock.com.np/' },
  sp500: { label: 'S&P 500', countries: 'US', ...market(null) },
  nasdaq: { label: 'NASDAQ 100', countries: 'US', ...market(null) },
  gold: { label: 'Gold', countries: 'IN NP US', ...market('XAU/USD', 'USD/oz') },
  brent: { label: 'Brent crude', countries: 'IN NP US', ...fred('DCOILBRENTEU', 'USD/bbl') },
  usdinr: { label: 'USD/INR', countries: 'IN', ...fred('DEXINUS', 'INR') },
  usdnpr: { label: 'USD/NPR (NRB buy)', countries: 'NP', ...nrb('USD') },
  inrnpr: { label: 'INR/NPR (official peg)', countries: 'IN NP', ...nrb('INR') },
  dxy: { label: 'US Dollar Index (DXY)', countries: 'US', ...market(null) },
  in10: { label: 'India 10Y G-Sec', countries: 'IN', ...market(null, '%') },
  us10: { label: 'US 10Y Treasury', countries: 'US', ...fred('DGS10') },
  np91: { label: 'Nepal 91-day T-bill', countries: 'NP', ...market(null, '%'), source: 'NRB', url: 'https://www.nrb.org.np/category/current-macroeconomic-situation/' },
  fedLower: fred('DFEDTARL'), fedUpper: fred('DFEDTARU'), fedEffective: fred('DFF'),
  usCpi: { label: 'CPI inflation', ...fred('CPIAUCNS', '%', { transform: 'pc1', period: 'monthly, year over year' }) },
  usGdp: { label: 'Real GDP growth', ...fred('GDPC1', '%', { transform: 'pc1', period: 'quarterly, year over year' }) },
  usReserves: { label: 'FX reserves excluding gold', ...fred('TRESEGUSM052N', 'USD bn', { scale: 0.001, period: 'monthly', source: 'IMF via FRED' }) },
  usUnemployment: { label: 'Unemployment', ...fred('UNRATE', '%', { period: 'monthly' }) },
};
export const macroGroups = {};
for (const country of ['IN', 'NP']) {
  const rows = {
    Cpi: ['FP.CPI.TOTL.ZG', 'CPI inflation', '%'],
    Gdp: ['NY.GDP.MKTP.KD.ZG', 'Real GDP growth', '%'],
    Reserves: ['FI.RES.XGLD.CD', 'FX reserves excluding gold', 'USD bn', 1e-9],
    Unemployment: ['SL.UEM.TOTL.ZS', 'Unemployment (ILO estimate)', '%'],
  };
  if (country === 'NP') rows.Remittances = ['BX.TRF.PWKR.DT.GD.ZS', 'Remittances as % of GDP', '%'];
  macroGroups[country] = [];
  for (const [name, args] of Object.entries(rows)) {
    const key = country.toLowerCase() + name;
    const [id, label, unit, scale] = args;
    metrics[key] = { ...worldBank(id, country, label, unit, scale), period: 'annual' };
    macroGroups[country].push(key);
  }
}
macroGroups.US = ['usCpi', 'usGdp', 'usReserves', 'usUnemployment'];
export const panelMetrics = {
  markets: ['nifty', 'sensex', 'nepse', 'sp500', 'nasdaq', 'gold', 'brent'],
  fx: ['usdinr', 'usdnpr', 'inrnpr', 'dxy', 'in10', 'us10', 'np91'],
  macro: Object.values(macroGroups).flat(),
  central: ['fedLower', 'fedUpper', 'fedEffective'],
};
