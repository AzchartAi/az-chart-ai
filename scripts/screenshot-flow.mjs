import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';

const url = 'http://127.0.0.1:8080/app-next/terminal/';
const outDir = '/root/workspace/gann-strategy-chart/screenshots';
mkdirSync(outDir, { recursive: true });

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 950 }, deviceScaleFactor: 1 });
await page.addInitScript(() => { window.GHANNAMO_LIVE = false; });
await page.goto(url, { waitUntil: 'load' });
await page.waitForTimeout(3000);
const root = page.locator('#chart-canvas > div').first();

await page.locator('header button[aria-label="خريطة القناص"]').click();
await page.waitForFunction(() => Number(document.querySelector('#chart-canvas > div')?.getAttribute('data-profile-lines') || 0) > 0);
await page.waitForTimeout(500);
const overviewPath = `${outDir}/flow-orderflow-overview.png`;
await page.screenshot({ path: overviewPath, fullPage: true });

await page.locator('header button[aria-label="بروفايل السيولة (POC / VAH / VAL) ⚙️"]').click();
await page.waitForSelector('[role="dialog"]');
await page.locator('[role="dialog"] button[data-group="flow-tab-delta"][aria-pressed]').click();
await page.waitForTimeout(300);
const settingsPath = `${outDir}/flow-settings-delta.png`;
await page.screenshot({ path: settingsPath, fullPage: true });
await page.locator('[role="dialog"] aside button:has-text("إغلاق ✕")').click();

if ((await root.getAttribute('data-replay-enabled')) !== 'true') {
  await page.locator('header button[aria-label="وضع الإعادة"]').click();
}
await page.waitForFunction(() => document.querySelector('#chart-canvas > div')?.getAttribute('data-replay-enabled') === 'true');
await page.waitForTimeout(300);
const replayPath = `${outDir}/flow-replay-bar.png`;
await page.screenshot({ path: replayPath, fullPage: true });

await page.setViewportSize({ width: 390, height: 844 });
await page.waitForTimeout(700);
const mobilePath = `${outDir}/flow-mobile.png`;
await page.screenshot({ path: mobilePath, fullPage: true });

console.log(JSON.stringify({
  overviewPath, settingsPath, replayPath, mobilePath,
  data: {
    profileLines: await root.getAttribute('data-profile-lines'),
    bigTrades: await root.getAttribute('data-delta-big-trades'),
    sweepBadges: await root.getAttribute('data-sweep-badges'),
    replayEnabled: await root.getAttribute('data-replay-enabled'),
    replayIndex: await root.getAttribute('data-replay-index'),
  },
}, null, 2));
await browser.close();
