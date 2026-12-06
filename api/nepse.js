const lastClose = require("../data/nepse-last-close.json");
const { officialQuote, shareSansarQuote, verifyQuote } = require("../lib/nepse-quotes");

const officialUrl = "https://www.nepalstock.com.np/";
const canonicalOfficialUrl = "https://nepalstock.com.np/";
const unofficialUrl = "https://www.sharesansar.com/market";
let cached;
let pending;

async function withPage(browser, url, cellCount) {
  const page = await browser.newPage();
  try {
    const response = await page.goto(url, { waitUntil: "domcontentloaded", timeout: 14000 });
    if (!response?.ok()) throw new Error("Market page returned HTTP " + response?.status());
    await page.waitForFunction(count => [...document.querySelectorAll("tr")].some(row =>
      row.cells[0]?.textContent.trim() === "NEPSE Index" &&
      row.cells.length === count && row.cells[count - 1].textContent.trim()
    ), { timeout: 10000 }, cellCount);
    return await page.evaluate(count => {
      const row = [...document.querySelectorAll("tr")].find(row =>
        row.cells[0]?.textContent.trim() === "NEPSE Index" && row.cells.length === count);
      const table = row.closest("table");
      return {
        cells: [...row.cells].map(cell => cell.textContent.trim()),
        text: count === 4 ? document.body.innerText : "",
        context: table.parentElement.parentElement.innerText,
      };
    }, cellCount);
  } finally {
    await page.close();
  }
}

async function loadQuote() {
  let browser;
  try {
    const [{ default: chromium }, { default: puppeteer }] = await Promise.all([
      import("@sparticuz/chromium"), import("puppeteer-core"),
    ]);
    browser = await puppeteer.launch({
      args: [...chromium.args, "--disable-http2"],
      executablePath: await chromium.executablePath(),
      headless: "shell",
      timeout: 12000,
    });
    const [official, unofficial] = await Promise.all([
      withPage(browser, officialUrl, 4).catch(() => withPage(browser, canonicalOfficialUrl, 4)),
      withPage(browser, unofficialUrl, 8),
    ]);
    return verifyQuote(officialQuote(official), shareSansarQuote(unofficial));
  } catch (error) {
    console.warn("NEPSE: serving last close", error.message);
    return { ...(cached?.quote ?? lastClose), marketOpen: false, fallback: true };
  } finally {
    if (browser) await browser.close().catch(() => {});
  }
}

function nextCheck(now) {
  const offset = 345 * 60000;
  const local = new Date(now + offset);
  const day = local.getUTCDay();
  const minute = local.getUTCHours() * 60 + local.getUTCMinutes();
  const midnight = Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate()) - offset;
  if (day <= 4 && minute >= 660 && minute < 900) {
    return Math.min(now + 10 * 60000, midnight + 905 * 60000);
  }

  const closeCheck = midnight + (minute < 905 ? 905 : 1440 + 905) * 60000;
  let tradingDay = minute < 660 ? 0 : 1;
  while ((day + tradingDay) % 7 > 4) tradingDay++;
  const openCheck = midnight + (tradingDay * 1440 + 660) * 60000;
  return Math.min(closeCheck, openCheck);
}

module.exports = async function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).end();
  }
  if (!cached || cached.expires <= Date.now()) {
    pending ||= loadQuote().then(quote => {
      cached = { quote, expires: nextCheck(Date.now()) };
      return cached;
    }).finally(() => { pending = undefined; });
    await pending;
  }
  const remaining = Math.max(0, Math.floor((cached.expires - Date.now()) / 1000));
  res.setHeader("Cache-Control", "public, max-age=0, must-revalidate");
  res.setHeader("Vercel-CDN-Cache-Control", "public, max-age=" + remaining);
  return res.status(200).json({ ...cached.quote, refreshAt: cached.expires });
};
