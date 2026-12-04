import { cp, mkdir, readFile, writeFile } from "node:fs/promises";

const siteUrl = process.env.SITE_URL?.replace(/\/+$/, "");
if (!siteUrl || !/^https:\/\/[a-zA-Z0-9.-]+(?:\/[a-zA-Z0-9._~/-]+)?$/.test(siteUrl)) {
  throw new Error("Expected an HTTPS GitHub Pages base URL.");
}

const output = "_site";
const pages = [
  { file: "index.html", url: siteUrl + "/" },
  { file: "case-study.html", url: siteUrl + "/case-study.html" },
];

await mkdir(output);
await cp("assets", output + "/assets", { recursive: true });
await cp(".nojekyll", output + "/.nojekyll");

for (const page of pages) {
  const source = await readFile(page.file, "utf8");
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
