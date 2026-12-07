const lastClose = require("../data/nepse-last-close.json");
const { officialQuote, verifyOfficialQuote } = require("./nepse-quotes");

const officialUrl = "https://www.nepalstock.com.np/";
const canonicalOfficialUrl = "https://nepalstock.com.np/";

async function withPage(browser, url) {
  const page = await browser.newPage();
  try {
    const response = await page.goto(url, { waitUntil: "domcontentloaded", timeout: 10000 });
    if (!response?.ok()) throw new Error("Market page returned HTTP " + response?.status());
    await page.waitForFunction(() => /NEPSE Index\s+MARKET\s+(?:OPEN|CLOSED)[^\n]*\d/i.test(
      document.body.innerText.replace(/\s+/g, " ")
    ) && /Total Turnover Rs\s*:/i.test(document.body.innerText), { timeout: 7000 });
    return officialQuote(await page.evaluate(() => document.body.innerText));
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
      args: chromium.args,
      executablePath: await chromium.executablePath(),
      headless: "shell",
      timeout: 8000,
    });
    const official = await withPage(browser, officialUrl).catch(error => {
      console.warn("NEPSE: primary exchange URL unavailable", error.message);
      return withPage(browser, canonicalOfficialUrl);
    });
    return verifyOfficialQuote(official, lastClose.asOf);
  } catch (error) {
    console.warn("NEPSE: serving last close", error.message);
    return lastClose;
  } finally {
    if (browser) await browser.close().catch(() => {});
  }
}

module.exports = loadQuote;
