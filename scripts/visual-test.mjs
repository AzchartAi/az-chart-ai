import { chromium } from 'playwright';
import path from 'path';
import { fileURLToPath } from 'url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const url = 'http://127.0.0.1:8080/index.html';

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 950 } });
const errors = [];
page.on('pageerror', (e) => errors.push('PAGE: ' + e.message));
page.on('console', (m) => { if (m.type() === 'error') errors.push('CONSOLE: ' + m.text()); });
await page.addInitScript(() => { window.GHANNAMO_LIVE = false; });

await page.goto(url, { waitUntil: 'load' });
await page.waitForTimeout(1200);

const before = await page.locator('#debug-info').textContent();
for (const tool of ['gpl', 'sq9', 'squaring', 'smc', 'fan', 'harmonic']) {
  await page.locator(`.tool-toggle[data-tool="${tool}"]`).click();
}
await page.waitForTimeout(800);
const after = await page.locator('#debug-info').textContent();
const pressed = await page.locator('.tool-toggle[aria-pressed="true"]').count();
await page.screenshot({ path: path.join(root, 'screenshot-all-tools.png'), fullPage: true });

// hourly timeframe from local generated data
await page.locator('[data-frame="1h"]').click();
await page.waitForTimeout(1500);
const hourlyStatus = await page.locator('#status').textContent();
const hourlyDebug = await page.locator('#debug-info').textContent();
const source = await page.locator('#source-pill').textContent();
await page.screenshot({ path: path.join(root, 'screenshot-hourly.png'), fullPage: true });

// toggle off and back on
for (const tool of ['gpl', 'sq9', 'squaring', 'smc', 'fan', 'harmonic']) {
  await page.locator(`.tool-toggle[data-tool="${tool}"]`).click();
}
await page.waitForTimeout(400);
const offText = await page.locator('#debug-info').textContent();
for (const tool of ['gpl', 'sq9', 'squaring', 'smc', 'fan', 'harmonic']) {
  await page.locator(`.tool-toggle[data-tool="${tool}"]`).click();
}
await page.waitForTimeout(400);
const onText = await page.locator('#debug-info').textContent();

console.log(JSON.stringify({ before, after, pressed, hourlyStatus, hourlyDebug, source, offText, onText, errors }, null, 2));
await browser.close();
if (errors.length || pressed !== 6) process.exit(1);
