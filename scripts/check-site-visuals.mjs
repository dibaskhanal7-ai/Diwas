import { mkdir, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright';
import { PNG } from 'pngjs';
import pixelmatch from 'pixelmatch';

const [before, after, output] = process.argv.slice(2);
const pages = ['index.html', 'case-study.html', 'finance-hub.html'];
const widths = [1440, 390];
const changing = [
  '.markets-strip', '#global-markets .hub-stamp', '#global-markets .hub-value',
  '#global-markets .hub-detail', '#global-markets .hub-source-slot', '#global-markets .hub-source-row', '#global-markets .hub-spark',
  '#advisory-newsletter-status', '#hub-subscription-status',
].join(', ');
const browser = await chromium.launch({ args: ['--no-sandbox'] });
const differences = [];
await mkdir(output, { recursive: true });

async function capture(origin, path, width, label) {
  const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: 'reduce', colorScheme: 'light' });
  const consoleErrors = [];
  page.on('pageerror', error => consoleErrors.push(error.message));
  await page.route('**/api/markets', route => route.fulfill({ json: { instruments: {} } }));
  await page.goto(origin + '/' + path, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  const screenshot = { fullPage: true, animations: 'disabled', caret: 'hide', style: '.page-backdrop canvas { visibility: hidden !important; }' };
  await page.screenshot({ ...screenshot, path: output + '/' + label + '.png' });
  const masked = await page.screenshot({ ...screenshot, mask: [page.locator(changing)] });
  const layout = await page.evaluate(selector => {
    const root = document.body.cloneNode(true);
    root.querySelectorAll(selector + ', script, style').forEach(element => element.remove());
    return {
      text: root.textContent.replace(/\s+/g, ' ').trim(),
      overflowing: document.documentElement.scrollWidth > document.documentElement.clientWidth,
      missingAnchors: [...document.querySelectorAll('a[href^="#"]')].map(link => link.hash)
        .filter(hash => hash.length > 1 && !document.getElementById(hash.slice(1))),
    };
  }, changing);
  await page.close();
  return { png: PNG.sync.read(masked), ...layout, consoleErrors };
}

try {
  for (const path of pages) for (const width of widths) {
    const key = path.replace('.html', '') + '-' + width;
    const original = await capture(before, path, width, key + '-before');
    const updated = await capture(after, path, width, key + '-after');
    const result = { path, width, unchangedText: original.text === updated.text,
      overflow: updated.overflowing, missingAnchors: updated.missingAnchors, consoleErrors: updated.consoleErrors };
    if (original.png.width === updated.png.width && original.png.height === updated.png.height) {
      const diff = new PNG({ width: original.png.width, height: original.png.height });
      result.differentPixels = pixelmatch(original.png.data, updated.png.data, diff.data, diff.width, diff.height);
      await writeFile(output + '/' + key + '-diff.png', PNG.sync.write(diff));
    } else result.dimensionMismatch = true;
    differences.push(result);
  }
} finally {
  await browser.close();
}
await writeFile(output + '/visual-report.json', JSON.stringify(differences, null, 2));
if (differences.some(row => !row.unchangedText || row.overflow || row.missingAnchors.length || row.consoleErrors.length ||
    row.dimensionMismatch || row.differentPixels)) process.exitCode = 1;
