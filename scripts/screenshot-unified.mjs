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

const chart = page.locator('#chart-canvas');
const root = page.locator('#chart-canvas > div').first();
const box = await chart.boundingBox();
await page.mouse.move(box.x + box.width * 0.55, box.y + box.height * 0.5);
for (let i = 0; i < 6; i += 1) {
  await page.mouse.wheel(0, 700);
  await page.waitForTimeout(180);
}
await page.waitForTimeout(700);

await page.locator('header button[aria-label="مربع التسعة ومروحة جان"]').first().click();
await page.waitForSelector('[role="dialog"]');
await page.locator('[role="dialog"] [data-group="sq9-actions"] button:has-text("تحديد القمم والقيعان تلقائياً")').click();
await page.waitForFunction(() => Number(document.querySelector('#chart-canvas > div')?.getAttribute('data-sq9-pivots') || 0) >= 2);
await page.locator('[role="dialog"] [data-group="sq9-table"] button[aria-expanded]').click();
await page.locator('[role="dialog"] [data-group="macd"] button[aria-pressed]').click();
await page.waitForFunction(() => Number(document.querySelector('#chart-canvas > div')?.getAttribute('data-macd-bars') || 0) > 0);
await page.waitForTimeout(500);
const sq9Path = `${outDir}/final-unified-sq9.png`;
await page.screenshot({ path: sq9Path, fullPage: true });

await page.locator('[role="dialog"] [data-group="macd"] button[aria-pressed]').click();
await page.locator('[role="dialog"] button:has-text("إغلاق ✕")').click();
await page.waitForTimeout(300);
const inspectorY = Number(await root.getAttribute('data-inspector-target-y') || 0);
const inspectorBox = await chart.boundingBox();
await page.mouse.click(inspectorBox.x + inspectorBox.width * 0.5, inspectorBox.y + inspectorY);
await page.waitForTimeout(400);
const inspectorPath = `${outDir}/final-line-inspector.png`;
await page.screenshot({ path: inspectorPath, fullPage: true });
await page.locator('#chart-canvas div.absolute[data-inspector="true"] button[aria-label="إغلاق"]').click();

await page.locator('header button[aria-label="مربع التسعة ومروحة جان"]').first().click();
await page.waitForSelector('[role="dialog"]');
await page.locator('[role="dialog"] [data-group="fan-tab"]').click();
await page.locator('[role="dialog"] [data-group="fan-actions"] button:has-text("تحديد القمم والقيعان تلقائياً")').click();
await page.waitForFunction(() => document.querySelectorAll('[role="dialog"] [data-group="fan-list"] button[aria-label="إظهار / إخفاء"]').length >= 2);
await page.waitForTimeout(500);
const fanPath = `${outDir}/final-unified-fan.png`;
await page.screenshot({ path: fanPath, fullPage: true });
await page.locator('[role="dialog"] button:has-text("إغلاق ✕")').click();

await page.setViewportSize({ width: 390, height: 844 });
await page.waitForTimeout(900);
const mobilePath = `${outDir}/final-mobile.png`;
await page.screenshot({ path: mobilePath, fullPage: true });

console.log(JSON.stringify({
  sq9Path,
  inspectorPath,
  fanPath,
  mobilePath,
  data: {
    topPrice: await page.locator('header [data-top-price]').getAttribute('data-top-price'),
    topChange: await page.locator('header [data-top-change]').getAttribute('data-top-change'),
    bars: await root.getAttribute('data-bar-count'),
    visibleFrom: await root.getAttribute('data-visible-from'),
    sq9Pivots: await root.getAttribute('data-sq9-pivots'),
    sq9Levels: await root.getAttribute('data-sq9-levels'),
    fanRays: await root.getAttribute('data-gann-fan-rays'),
    confluence: await root.getAttribute('data-confluence'),
    countdown: await root.getAttribute('data-countdown'),
  },
}, null, 2));
await browser.close();
