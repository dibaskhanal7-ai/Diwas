const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function number(value) {
  const text = value?.trim().replaceAll(",", "").replace("−", "-").replace(/%$/, "");
  if (!/^[+-]?\d+(?:\.\d+)?$/.test(text || "")) throw new Error("Missing market number");
  const parsed = Number(text);
  if (!Number.isFinite(parsed)) throw new Error("Invalid market number");
  return parsed;
}

function officialQuote({ cells, text }) {
  const timestamp = text.match(/As of\s+([A-Za-z]{3}) (\d{1,2}), (\d{4}),?\s+(\d{1,2}):(\d{2})(?::(\d{2}))?\s*([AP]M)/i);
  const headline = text.match(/(?:^|\n)NEPSE Index\s*\n([^\n]*MARKET\s+(?:OPEN|CLOSED)[^\n]*)/i);
  const turnover = text.match(/Total Turnover Rs\s*:\s*\|?\s*([\d,.]+)/i);
  if (!timestamp || !headline || !turnover) throw new Error("Official quote details unavailable");
  const [, month, day, year, hour, min, sec = "00", period] = timestamp;
  const monthIndex = months.indexOf(month);
  if (monthIndex < 0 || +hour < 1 || +hour > 12) throw new Error("Invalid exchange timestamp");
  const pad = value => String(value).padStart(2, "0");
  const date = year + "-" + pad(monthIndex + 1) + "-" + pad(day);
  const asOf = date + "T" + pad(+hour % 12 + (period.toUpperCase() === "PM" ? 12 : 0)) + ":" + min + ":" + sec + "+05:45";
  return {
    date, asOf, marketOpen: /MARKET\s+OPEN/i.test(headline[1]),
    index: number(cells[1]), change: number(cells[2]), percent: number(cells[3]), turnover: number(turnover[1]),
  };
}

function shareSansarQuote({ cells, context }) {
  const date = context.match(/As of\s+(\d{4}-\d{2}-\d{2})/i)?.[1];
  if (!date) throw new Error("ShareSansar trading date unavailable");
  return { date, index: number(cells[4]), change: number(cells[5]), percent: number(cells[6]), turnover: number(cells[7]) };
}

function verifyQuote(official, unofficial, now = Date.now()) {
  const age = now - Date.parse(official.asOf);
  if (!Number.isFinite(age) || age < -60000 || (official.marketOpen && age > 600000)) {
    throw new Error("Official market timestamp is invalid or stale");
  }
  if (official.date !== unofficial.date || ["index", "change", "percent", "turnover"].some(
    key => !Number.isFinite(official[key]) || !Number.isFinite(unofficial[key]) ||
      Math.round(official[key] * 100) !== Math.round(unofficial[key] * 100)
  )) throw new Error("ShareSansar disagrees with NEPSE");
  const { date, ...quote } = official;
  return { ...quote, fallback: false };
}

module.exports = { officialQuote, shareSansarQuote, verifyQuote };
