import { cp, mkdir, readFile, writeFile } from "node:fs/promises";
import { portfolioSections } from "./portfolio-sections.mjs";
import { renderJourney } from "./journey.mjs";
import { disclaimer, financeHeader, renderFinanceHub } from "./finance-hub-render.mjs";
import { advisoryServices, advisorySignup, executiveNavigation, marketThesis, selectedWork } from "./advisory-portfolio.mjs";
import quotes from "../lib/market-quotes.js";
import { quoteDisplay, tickerStatus } from "../assets/js/market-display.mjs";

const siteUrl = "https://diwas-khanal.com.np";
const siteName = "Diwas Khanal | MBA Finance Portfolio";
const website = { "@id": siteUrl + "/#website" };
const author = { "@type": "Person", "@id": siteUrl + "/#person", name: "Diwas Khanal", url: siteUrl + "/" };
const metadataUpdated = "2026-12-08";

const output = process.env.PAGES_OUTPUT || "_site";
const portfolio = JSON.parse(await readFile("data/portfolio.json", "utf8"));
const news = JSON.parse(await readFile("data/news.json", "utf8"));
const rates = JSON.parse(await readFile("data/rates.json", "utf8"));
const calendar = JSON.parse(await readFile("data/calendar.json", "utf8"));
const snapshot = JSON.parse(await readFile("data/finance-hub.json", "utf8"));
const allMarketCloses = quotes.selectQuotes(snapshot);
const marketCloses = Object.fromEntries(
  Object.entries(allMarketCloses).filter(([id]) => id !== "NEPSE"),
);
const marketNow = Date.now();
const marketStatus = tickerStatus(Object.values(marketCloses), marketNow);
const escapeHtml = text => text.replaceAll("&", "&amp;").replaceAll("<", "&lt;")
  .replaceAll(">", "&gt;").replaceAll('"', "&quot;");
const markets = Object.entries(marketCloses).map(([id, quote]) => ({ id, quote, ...quoteDisplay(quote, marketNow) }));
const shortLabels = { BRENT: "Brent", US10Y: "US 10Y" };
const marketItems = markets.map(({ id, quote, direction, arrow, price, movement, state, detail }) =>
  '<li data-market="' + id + '" data-direction="' + direction + '"' + (state === "Stale" ? ' class="is-stale"' : '') + ' title="' + escapeHtml(detail) + '">' +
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
  { file: "index.html", url: siteUrl + "/", lastmod: metadataUpdated },
  {
    file: "case-study.html",
    url: siteUrl + "/case-study.html",
    lastmod: metadataUpdated,
    openGraphType: "article",
    structuredData: {
      "@type": "WebPage",
      name: "Headquarters relocation",
      mainEntity: {
        "@type": "Article",
        "@id": siteUrl + "/case-study.html#article",
        headline: "Headquarters relocation",
        author,
        mainEntityOfPage: { "@id": siteUrl + "/case-study.html#webpage" },
      },
    },
  },
  {
    file: "finance-hub.html",
    url: siteUrl + "/finance-hub.html",
    lastmod: [metadataUpdated, snapshot.updatedAt.slice(0, 10)].sort().at(-1),
    socialDescription: "Track markets, central bank decisions, and economic indicators for India, Nepal, and the United States.",
    structuredData: {
      "@type": "CollectionPage",
      name: "Finance Hub",
      about: ["Financial markets", "Monetary policy", "Macroeconomic indicators"].map(name => ({ "@type": "Thing", name })),
      spatialCoverage: ["India", "Nepal", "United States"].map(name => ({ "@type": "Country", name })),
    },
  },
  {
    file: "advisory.html",
    url: siteUrl + "/advisory.html",
    lastmod: metadataUpdated,
    socialDescription: "Explore financial modeling, fractional CFO advisory, India–Nepal analysis, and macro briefings. Request a 15-minute discovery call.",
    structuredData: {
      "@type": "WebPage",
      name: "Advisory & Services",
      author,
    },
  },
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
  const isAdvisory = page.file === "advisory.html";
  const isPortfolio = page.file === "index.html";
  const usesExecutiveNavigation = isPortfolio || isHub || isAdvisory;
  const blocks = usesExecutiveNavigation ? portfolio.pages.index : portfolio.pages[page.file.replace(/\.html$/, "")];
  const sectionMarkup = isPortfolio ? portfolioSections.map(({ id }) => {
    if (id === "journey") return renderJourney(blocks.journey);
    const block = blocks[id];
    if (!block?.startsWith('<section id="' + id + '"')) {
      throw new Error("Portfolio section is missing its matching id: " + id);
    }
    if (id === "research") {
      return block.replace("</h2>", "</h2>\n" + marketThesis) + "\n" + selectedWork();
    }
    return block;
  }).join("\n      ") : "";
  const source = template
    .replace("<html lang=\"en\">", process.env.VERCEL === "1" ? '<html lang="en" data-live-markets>' : '<html lang="en">')
    .replace("<!-- portfolio-sections -->", sectionMarkup)
    .replace("<!-- advisory-services -->", () => isAdvisory ? advisoryServices(portfolio.contact.email) : "")
    .replace("<!-- finance-hub -->", () => isHub ? renderFinanceHub({ snapshot: quotes.applyQuotes(snapshot, allMarketCloses), rates, calendar, news, portfolio })
      .replace(/(id="research-title"[^>]*>[^<]*<\/h2>)/, "$1" + marketThesis) : "")
    .replace("</head>", usesExecutiveNavigation ? (
      '  <link rel="stylesheet" href="assets/css/advisory-portfolio.css">\n' +
      '    <script type="module" src="assets/js/advisory-portfolio.js"></script>\n  </head>'
    ) : "</head>")
    .replace(/<!-- content:([\w-]+) -->/g, (_, key) => {
    if (typeof blocks[key] !== "string") throw new Error("Missing content block: " + page.file + "#" + key);
      if (usesExecutiveNavigation && key === "header") {
        const header = isAdvisory ? blocks.header : financeHeader(blocks.header, isHub);
        return executiveNavigation(header, page.file);
    }
      if (usesExecutiveNavigation && key === "footer") {
      return (isPortfolio ? advisorySignup : "") + blocks.footer.replace("</footer>", disclaimer + "</footer>");
    }
    return blocks[key];
  });
  const marker = "<!-- pages-metadata -->";
  if (source.split(marker).length !== 2) {
    throw new Error("Expected one metadata marker in " + page.file);
  }
  const imageUrl = siteUrl + "/assets/img/og-card.png";
  const structuredData = {
    "@context": "https://schema.org",
    "@id": page.url + "#webpage",
    url: page.url,
    isPartOf: website,
    inLanguage: "en",
    ...page.structuredData,
  };
  const metadata = [
    '<link rel="canonical" href="' + page.url + '">',
    '<meta name="robots" content="max-image-preview:large">',
    '<meta property="og:site_name" content="' + siteName + '">',
    ...(isPortfolio ? [] : ['<meta property="og:type" content="' + (page.openGraphType ?? "website") + '">']),
    '<meta property="og:url" content="' + page.url + '">',
    '<meta property="og:image" content="' + imageUrl + '">',
    '<meta property="og:image:width" content="1200">',
    '<meta property="og:image:height" content="630">',
    '<meta name="twitter:image" content="' + imageUrl + '">',
    ...(page.socialDescription ? [
      '<meta property="og:description" content="' + escapeHtml(page.socialDescription) + '">',
      '<meta name="twitter:card" content="summary_large_image">',
    ] : []),
    ...(page.structuredData ? [
      '<script type="application/ld+json">' + JSON.stringify(structuredData).replaceAll("<", "\\u003c") + '</script>',
    ] : []),
  ].join("\n    ");
  await writeFile(output + "/" + page.file, source.replace(marker, metadata));
}

const urls = pages.map(({ url, lastmod }) =>
  "  <url><loc>" + url + "</loc><lastmod>" + lastmod + "</lastmod></url>"
).join("\n");
await writeFile(
  output + "/sitemap.xml",
  '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    urls + "\n</urlset>\n",
);
await cp("robots.txt", output + "/robots.txt");
await cp("llms.txt", output + "/llms.txt");
