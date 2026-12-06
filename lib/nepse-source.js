const lastClose = require("../data/nepse-last-close.json");
const { officialQuote, shareSansarQuote, verifyQuote } = require("./nepse-quotes");

const officialUrl = "https://www.nepalstock.com.np/";
const canonicalOfficialUrl = "https://nepalstock.com.np/";
const unofficialUrl = "https://www.sharesansar.com/market";

async function withPage(browser, url, cellCount) {
  const page = await browser.newPage();
  try {
    const response = await page.goto(url, { waitUntil: "domcontentloaded", timeout: 10000 });
    if (!response?.ok()) throw new Error("Market page returned HTTP " + response?.status());
    await page.waitForFunction(count => [...document.querySelectorAll("tr")].some(row =>
      row.cells[0]?.textContent.trim() === "NEPSE Index" &&
      row.cells.length === count && row.cells[count - 1].textContent.trim()
    ), { timeout: 7000 }, cellCount);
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
      timeout: 8000,
    });
    const [official, unofficial] = await Promise.all([
      withPage(browser, officialUrl, 4).catch(() => withPage(browser, canonicalOfficialUrl, 4)),
      withPage(browser, unofficialUrl, 8),
    ]);
    return verifyQuote(officialQuote(official), shareSansarQuote(unofficial));
  } catch (error) {
    console.warn("NEPSE: serving last close", error.message);
    return lastClose;
  } finally {
    if (browser) await browser.close().catch(() => {});
  }
}

module.exports = loadQuote;
