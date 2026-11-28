import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';

const base = 'http://127.0.0.1:8080/app-next';
const outDir = '/root/workspace/gann-strategy-chart/screenshots';
mkdirSync(outDir, { recursive: true });

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 950 }, deviceScaleFactor: 1 });
await page.goto(`${base}/`, { waitUntil: 'load' });
await page.waitForTimeout(4000);

const paths = {};
paths.home = `${outDir}/portal-obsidian-home.png`;
await page.screenshot({ path: paths.home, fullPage: true });

await page.locator('button:has-text("تسجيل الدخول")').first().click();
await page.waitForSelector('[role="dialog"]');
paths.auth = `${outDir}/portal-auth-modal.png`;
await page.screenshot({ path: paths.auth, fullPage: true });
await page.locator('[role="dialog"] button[aria-label="common.close"]').click();

await page.setViewportSize({ width: 390, height: 844 });
await page.waitForTimeout(400);
paths.mobileHome = `${outDir}/portal-mobile-home.png`;
await page.screenshot({ path: paths.mobileHome, fullPage: true });

const scanPage = await browser.newPage({ viewport: { width: 1440, height: 950 }, deviceScaleFactor: 1 });
await scanPage.addInitScript(() => { window.GHANNAMO_LIVE = false; });
await scanPage.goto(`${base}/terminal/?scan=1`, { waitUntil: 'load' });
await scanPage.waitForFunction(() => Number(document.querySelector('#chart-canvas > div')?.getAttribute('data-autoscan-signals') || 0) > 0, null, { timeout: 15000 });
await scanPage.waitForTimeout(600);
paths.autoScan = `${outDir}/portal-autoscan-terminal.png`;
await scanPage.screenshot({ path: paths.autoScan, fullPage: true });

const stats = {
  pulse: await page.locator('[data-pulse-symbol]').count(),
  signals: await scanPage.locator('#chart-canvas > div').first().getAttribute('data-autoscan-signals'),
  rings: await scanPage.locator('#chart-canvas > div').first().getAttribute('data-autoscan-rings'),
};
console.log(JSON.stringify({ paths, stats }, null, 2));
await browser.close();
