const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function number(value) {
  const text = value?.trim().replaceAll(",", "").replace("−", "-").replace(/%$/, "");
  if (!/^[+-]?\d+(?:\.\d+)?$/.test(text || "")) throw new Error("Missing market number");
  const parsed = Number(text);
  if (!Number.isFinite(parsed)) throw new Error("Invalid market number");
  return parsed;
}

function officialQuote(text) {
  const timestamp = text.match(/As of\s+([A-Za-z]{3}) (\d{1,2}), (\d{4}),?\s+(\d{1,2}):(\d{2})(?::(\d{2}))?\s*([AP]M)/i);
  const headline = text.match(/NEPSE Index\s+MARKET\s+(OPEN|CLOSED)\s+([A-Za-z]{3})\s+(\d{1,2})\s*\|\s*(\d{1,2}):(\d{2})\s*([AP]M)\s+([\d,.]+)[^\d+−-]*([+−-]?[\d,.]+)\s+([+−-]?[\d,.]+%)/i);
  const turnover = text.match(/Total Turnover Rs\s*:\s*\|?\s*([\d,.]+)/i);
  if (!timestamp || !headline || !turnover) throw new Error("Official quote details unavailable");
  const [, month, day, year, hour, min, sec = "00", period] = timestamp;
  const monthIndex = months.indexOf(month);
  if (monthIndex < 0 || +hour < 1 || +hour > 12 || headline[2] !== month ||
      +headline[3] !== +day || +headline[4] !== +hour || headline[5] !== min ||
      headline[6].toUpperCase() !== period.toUpperCase()) throw new Error("Inconsistent exchange timestamp");
  const pad = value => String(value).padStart(2, "0");
  const date = year + "-" + pad(monthIndex + 1) + "-" + pad(day);
  const asOf = date + "T" + pad(+hour % 12 + (period.toUpperCase() === "PM" ? 12 : 0)) + ":" + min + ":" + sec + "+05:45";
  return {
    asOf, marketOpen: headline[1].toUpperCase() === "OPEN",
    index: number(headline[7]), change: number(headline[8]), percent: number(headline[9]), turnover: number(turnover[1]),
  };
}

function verifyOfficialQuote(quote, earliest, now = Date.now()) {
  const time = Date.parse(quote.asOf);
  if (!Number.isFinite(time) || time > now + 60000 || time < Date.parse(earliest) ||
      (quote.marketOpen && now - time > 30 * 60000) || quote.index <= 0 || quote.turnover < 0 ||
      (quote.change !== 0 && quote.percent !== 0 && Math.sign(quote.change) !== Math.sign(quote.percent))) {
    throw new Error("Invalid or stale official market quote");
  }
  return { ...quote, fallback: false };
}

module.exports = { officialQuote, verifyOfficialQuote };
