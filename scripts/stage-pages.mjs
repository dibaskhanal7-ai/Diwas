import { copyFile, mkdir } from "node:fs/promises";
import { dirname, join } from "node:path";

// Keep the existing Vercel output setting working by copying the static site.
const output = process.env.PAGES_OUTPUT || "_site";
const files = [
  "index.html",
  "404.html",
  "robots.txt",
  "sitemap.xml",
  "CNAME",
  ".nojekyll",
  "data/content.json",
  "assets/css/portfolio.css",
  "assets/js/portfolio.js",
  "assets/img/favicon.svg",
  "assets/img/og-card.png",
  "assets/img/diwas-khanal.webp",
  "assets/downloads/diwas-khanal-cv.pdf",
  "assets/downloads/nepse-index-macroeconomic-variables.pdf"
];
for (const file of files) {
  const target = join(output, file);
  await mkdir(dirname(target), { recursive: true });
  await copyFile(file, target);
}
