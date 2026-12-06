import { cp, mkdir, readFile, writeFile } from "node:fs/promises";
import { portfolioSections } from "./portfolio-sections.mjs";
import { renderMarketBrief } from "./market-brief-render.mjs";
import { disclaimer, financeHeader, renderFinanceHub } from "./finance-hub-render.mjs";
import { advisoryCredentials, advisoryDrawer, advisoryServices, advisorySignup, marketThesis, selectedWork } from "./advisory-portfolio.mjs";
import quotes from "../lib/market-quotes.js";
import { quoteDisplay, tickerStatus } from "../assets/js/market-display.mjs";

// Pages reports HTTP until the custom domain certificate is ready.
const siteUrl = process.env.SITE_URL?.replace(/^http:\/\//, "https://").replace(/\/+$/, "");
if (!siteUrl || !/^https:\/\/[a-zA-Z0-9.-]+(?:\/[a-zA-Z0-9._~/-]+)?$/.test(siteUrl)) {
  throw new Error("Expected an HTTPS GitHub Pages base URL.");
}

const output = process.env.PAGES_OUTPUT || "_site";
const portfolio = JSON.parse(await readFile("data/portfolio.json", "utf8"));
const news = JSON.parse(await readFile("data/news.json", "utf8"));
const rates = JSON.parse(await readFile("data/rates.json", "utf8"));
const calendar = JSON.parse(await readFile("data/calendar.json", "utf8"));
const snapshot = JSON.parse(await readFile("data/finance-hub.json", "utf8"));
const { marketCloses } = quotes;
const marketNow = Date.now();
const marketStatus = tickerStatus(Object.values(marketCloses), marketNow);
const escapeHtml = text => text.replaceAll("&", "&amp;").replaceAll("<", "&lt;")
  .replaceAll(">", "&gt;").replaceAll('"', "&quot;");
const markets = Object.entries(marketCloses).map(([id, quote]) => ({ id, quote, ...quoteDisplay(quote, marketNow) }));
const shortLabels = { BRENT: "Brent", US10Y: "US 10Y" };
const marketItems = markets.map(({ id, quote, direction, arrow, price, movement, state, detail }) =>
  '<li data-market="' + id + '" data-direction="' + direction + '" class="is-stale" title="' + escapeHtml(detail) + '">' +
  '<span class="markets-label">' + escapeHtml(quote.label) + '</span>' +
  (shortLabels[id] ? '<span class="markets-label-short">' + shortLabels[id] + '</span>' : '') +
  '<span class="markets-separator">·</span>' +
  '<span class="markets-value">' + price + '</span><span class="markets-separator">·</span>' +
  '<span class="markets-change"><span class="markets-arrow">' + arrow + ' </span>' +
  '<span class="markets-movement">' + movement + '</span></span>' +
  '<small class="markets-quote-state">' + state + '</small></li>'
).join("");
const marketSummary = markets.map(({ quote, price, movement, detail }) =>
  '<li>' + escapeHtml(quote.label + ' ' + price + ', ' + movement + '. ' + detail) + '</li>'
).join("");
const contactParts = Object.fromEntries(
  Object.entries(portfolio.contact).map(([key, value]) => [key, value.match(/.{1,4}/g) ?? []]),
);
const pages = [
  { file: "index.html", url: siteUrl + "/" },
  { file: "case-study.html", url: siteUrl + "/case-study.html" },
  { file: "finance-hub.html", url: siteUrl + "/finance-hub.html" },
];

await mkdir(output);
await cp("assets", output + "/assets", { recursive: true });
await mkdir(output + "/data");
await cp("data/nepse-last-close.json", output + "/data/nepse-last-close.json");
for (const file of ["news.json", "rates.json", "calendar.json", "finance-hub.json"]) {
  await cp("data/" + file, output + "/data/" + file);
}
await cp(".nojekyll", output + "/.nojekyll");
await writeFile(output + "/assets/js/contact-details.js", "const contactDetails = " + JSON.stringify(contactParts) + ";\n");

for (const page of pages) {
  const template = (await readFile(page.file, "utf8"))
    .replaceAll("<!-- market-close-items -->", marketItems)
    .replace("<!-- market-close-summary -->", marketSummary)
    .replace("<!-- market-status -->", escapeHtml(marketStatus.label))
    .replace("<!-- market-timing -->", escapeHtml(marketStatus.detail))
    .replace("<!-- market-close-data -->", JSON.stringify(marketCloses).replaceAll("<", "\u003c"));
  const isHub = page.file === "finance-hub.html";
  const blocks = isHub ? portfolio.pages.index : portfolio.pages[page.file.replace(/\.html$/, "")];
  const isPortfolio = page.file === "index.html";
  const sectionMarkup = isPortfolio ? portfolioSections.map(({ id }) => {
    const block = blocks[id];
    if (!block?.startsWith('<section id="' + id + '"')) {
      throw new Error("Portfolio section is missing its matching id: " + id);
    }
    if (id === "research") {
      return block.replace("</h2>", "</h2>\n" + marketThesis)
        .replace(/<\/section>\s*$/, ends => "  " + renderMarketBrief(news, rates, calendar) + "\n      " + ends) +
        "\n" + selectedWork() + "\n" + advisoryServices(portfolio.contact.email);
    }
    if (id === "about") return block + "\n" + advisoryCredentials;
    return block;
  }).join("\n      ") : "";
  const source = template.replace("<!-- portfolio-sections -->", sectionMarkup)
    .replace("<!-- finance-hub -->", () => isHub ? renderFinanceHub({ snapshot, rates, calendar, news, portfolio })
      .replace(/(id="research-title"[^>]*>[^<]*<\/h2>)/, "$1" + marketThesis) : "")
    .replace("</head>", isPortfolio || isHub ? (
      '  <link rel="stylesheet" href="assets/css/advisory-portfolio.css">\n' +
      '    <script type="module" src="assets/js/advisory-portfolio.js"></script>\n  </head>'
    ) : "</head>")
    .replace(/<!-- content:([\w-]+) -->/g, (_, key) => {
    if (typeof blocks[key] !== "string") throw new Error("Missing content block: " + page.file + "#" + key);
    if ((isPortfolio || isHub) && key === "header") {
      return financeHeader(blocks.header, isHub).replace("</nav>", advisoryDrawer(isHub) + "</nav>");
    }
    if ((isPortfolio || isHub) && key === "footer") {
      return (isPortfolio ? advisorySignup : "") + blocks.footer.replace("</footer>", disclaimer + "</footer>");
    }
    return blocks[key];
  });
  const marker = "<!-- pages-metadata -->";
  if (source.split(marker).length !== 2) {
    throw new Error("Expected one metadata marker in " + page.file);
  }
  const imageUrl = siteUrl + "/assets/img/og-card.png";
  const metadata = [
    '<link rel="canonical" href="' + page.url + '">',
    '<meta property="og:url" content="' + page.url + '">',
    '<meta property="og:image" content="' + imageUrl + '">',
    '<meta property="og:image:width" content="1200">',
    '<meta property="og:image:height" content="630">',
    '<meta name="twitter:image" content="' + imageUrl + '">',
  ].join("\n    ");
  await writeFile(output + "/" + page.file, source.replace(marker, metadata));
}

const urls = pages.map(({ url }) => "<url><loc>" + url + "</loc></url>").join("\n");
await writeFile(
  output + "/sitemap.xml",
  '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    urls + "\n</urlset>\n",
);
const robots = await readFile("robots.txt", "utf8");
await writeFile(output + "/robots.txt", robots.trimEnd() + "\nSitemap: " + siteUrl + "/sitemap.xml\n");
