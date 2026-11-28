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
const paths = {};

// Default chart: exact-price inline badges, active-cycle anchoring, no fan rays.
paths.exactBadges = `${outDir}/upgrade-exact-badges.png`;
await page.screenshot({ path: paths.exactBadges, fullPage: true });
const initial = {
  badgeTexts: JSON.parse(await root.getAttribute('data-badge-texts') || '[]'),
  smcZones: await root.getAttribute('data-smc-zones'),
  activeModes: await root.getAttribute('data-active-modes'),
  cycleZeroCount: await root.getAttribute('data-cycle-zero-count'),
  fanRays: await root.getAttribute('data-gann-fan-rays'),
};

// GPL gear opens directly on the four independent coordinate/direction modes.
await page.locator('header button[data-settings="gplLines"]').click();
await page.waitForSelector('[role="dialog"]');
await page.locator('[role="dialog"] [data-section="gpl-modes"] button[aria-pressed]').nth(2).click();
await page.waitForTimeout(450);
paths.gplModes = `${outDir}/upgrade-gpl-modes.png`;
await page.screenshot({ path: paths.gplModes, fullPage: true });
const modes = await root.getAttribute('data-active-modes');
await page.locator('[role="dialog"] button:has-text("إغلاق ✕")').click();

// Order-flow badges with exact prices + focused settings.
await page.locator('header button[aria-label="خريطة القناص"]').click();
await page.waitForFunction(() => Number(document.querySelector('#chart-canvas > div')?.getAttribute('data-profile-lines') || 0) > 0);
await page.waitForTimeout(400);
paths.orderFlow = `${outDir}/upgrade-orderflow-badges.png`;
await page.screenshot({ path: paths.orderFlow, fullPage: true });
await page.locator('header button[data-settings="profile"]').click();
await page.waitForSelector('[role="dialog"]');
paths.flowFocus = `${outDir}/upgrade-flow-focus.png`;
await page.screenshot({ path: paths.flowFocus, fullPage: true });
await page.locator('[role="dialog"] button:has-text("إغلاق ✕")').click();

// Mobile Strategies Hub: one source of truth for every tool.
await page.setViewportSize({ width: 390, height: 844 });
await page.waitForTimeout(600);
await page.locator('nav.fixed button').filter({ hasText: 'الاستراتيجيات' }).click();
await page.waitForTimeout(300);
paths.mobileHub = `${outDir}/upgrade-mobile-strategies.png`;
await page.screenshot({ path: paths.mobileHub, fullPage: true });

console.log(JSON.stringify({ paths, initial, modes }, null, 2));
await browser.close();
