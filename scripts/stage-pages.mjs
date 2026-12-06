import { cp, mkdir, readFile, writeFile } from "node:fs/promises";
import { portfolioSections } from "./portfolio-sections.mjs";
import { renderMarketBrief } from "./market-brief-render.mjs";

// Pages reports HTTP until the custom domain certificate is ready.
const siteUrl = process.env.SITE_URL?.replace(/^http:\/\//, "https://").replace(/\/+$/, "");
if (!siteUrl || !/^https:\/\/[a-zA-Z0-9.-]+(?:\/[a-zA-Z0-9._~/-]+)?$/.test(siteUrl)) {
  throw new Error("Expected an HTTPS GitHub Pages base URL.");
}

const output = process.env.PAGES_OUTPUT || "_site";
const portfolio = JSON.parse(await readFile("data/portfolio.json", "utf8"));
const news = JSON.parse(await readFile("data/news.json", "utf8"));
const yahooCloses = JSON.parse(await readFile("data/yahoo-last-close.json", "utf8"));
const nepseClose = JSON.parse(await readFile("data/nepse-last-close.json", "utf8"));
const marketCloses = { NEPSE: { ...nepseClose, label: "NEPSE", value: nepseClose.index }, ...yahooCloses };
const marketNumber = new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const marketChange = new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2, signDisplay: "exceptZero" });
const marketTime = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kathmandu", dateStyle: "medium", timeStyle: "short" });
const marketItems = Object.entries(marketCloses).map(([id, quote]) => {
  const direction = quote.change > 0 ? "up" : quote.change < 0 ? "down" : "flat";
  const arrow = direction === "up" ? "▲ " : direction === "down" ? "▼ " : "";
  const value = marketNumber.format(quote.value) + (id === "US10Y" ? "%" : "");
  const movement = marketChange.format(quote.change) + (id === "US10Y" ? " pp" : "") + " (" + marketChange.format(quote.percent) + "%)";
  const asOf = (id === "NEPSE" ? "Closed · Unofficial · as of " : "Yahoo Finance · as of ")
    + marketTime.format(new Date(quote.asOf)) + " NPT";
  const label = quote.label.replaceAll("&", "&amp;");
  return '<li data-market="' + id + '" data-direction="' + direction + '" title="' + asOf + ' · Delayed" aria-label="' + label + ' ' + value + ' ' + movement + '. ' + asOf + ' · Delayed">'
    + '<span class="markets-label">' + label + '</span> <span class="markets-separator">·</span> '
    + '<span class="markets-value">' + value + '</span> <span class="markets-separator">·</span> '
    + '<span class="markets-change"><span class="markets-arrow" aria-hidden="true">' + arrow + '</span><span class="markets-movement">' + movement + '</span></span>'
    + ' <small class="markets-delayed">delayed</small></li>';
}).join("");
const contactParts = Object.fromEntries(
  Object.entries(portfolio.contact).map(([key, value]) => [key, value.match(/.{1,4}/g) ?? []]),
);
const pages = [
  { file: "index.html", url: siteUrl + "/" },
  { file: "case-study.html", url: siteUrl + "/case-study.html" },
];

await mkdir(output);
await cp("assets", output + "/assets", { recursive: true });
await mkdir(output + "/data");
await cp("data/nepse-last-close.json", output + "/data/nepse-last-close.json");
await cp("data/news.json", output + "/data/news.json");
await cp(".nojekyll", output + "/.nojekyll");
await writeFile(output + "/assets/js/contact-details.js", "const contactDetails = " + JSON.stringify(contactParts) + ";\n");

for (const page of pages) {
  const template = (await readFile(page.file, "utf8")).replaceAll("<!-- market-close-items -->", marketItems);
  const blocks = portfolio.pages[page.file.replace(/\.html$/, "")];
  const isPortfolio = page.file === "index.html";
  const sectionMarkup = isPortfolio ? portfolioSections.map(({ id }) => {
    const block = blocks[id];
    if (!block?.startsWith('<section id="' + id + '"')) {
      throw new Error("Portfolio section is missing its matching id: " + id);
    }
    if (id === "research") return block.replace(/<\/section>\s*$/, ends => "  " + renderMarketBrief(news) + "\n      " + ends);
    return block;
  }).join("\n      ") : "";
  const navLinks = isPortfolio ? portfolioSections.filter(({ label }) => label).map(({ id, label }) =>
    '<a href="#' + id + '">' + label + '</a>'
  ).join("\n          ") : "";
  const source = template.replace("<!-- portfolio-sections -->", sectionMarkup).replace(/<!-- content:([\w-]+) -->/g, (_, key) => {
    if (typeof blocks[key] !== "string") throw new Error("Missing content block: " + page.file + "#" + key);
    if (isPortfolio && key === "header") {
      return blocks.header.replace(/(<nav id="site-links"[^>]*>)[\s\S]*?(<\/nav>)/, (_, open, close) =>
        open + "\n          " + navLinks + "\n        " + close
      );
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
