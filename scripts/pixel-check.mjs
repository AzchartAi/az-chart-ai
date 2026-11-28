import { chromium } from 'playwright';
import { PNG } from 'pngjs';

const url = 'http://127.0.0.1:8080/index.html';
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 950 } });
await page.addInitScript(() => { window.GHANNAMO_LIVE = false; });
await page.goto(url, { waitUntil: 'load' });
await page.waitForTimeout(1000);
const before = PNG.sync.read(await page.screenshot());
for (const tool of ['gpl', 'sq9', 'squaring', 'smc', 'fan', 'harmonic']) {
  await page.locator(`.tool-toggle[data-tool="${tool}"]`).click();
}
await page.waitForTimeout(800);
const after = PNG.sync.read(await page.screenshot());
await browser.close();

let changed = 0, chartChanged = 0;
for (let y = 0; y < Math.min(before.height, after.height); y++) {
  for (let x = 0; x < Math.min(before.width, after.width); x++) {
    const i = (y * before.width + x) * 4;
    const d = Math.abs(before.data[i] - after.data[i]) + Math.abs(before.data[i + 1] - after.data[i + 1]) + Math.abs(before.data[i + 2] - after.data[i + 2]);
    if (d > 30) { changed++; if (x > 320 && x < 1140 && y > 230 && y < 880) chartChanged++; }
  }
}
console.log(JSON.stringify({ changed, chartChanged }));
if (chartChanged < 500) process.exit(1);
