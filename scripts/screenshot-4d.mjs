import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';

const base = 'http://127.0.0.1:8080/app-next';
const outDir = '/root/workspace/gann-strategy-chart/screenshots';
mkdirSync(outDir, { recursive: true });

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({ viewport: { width: 1440, height: 950 }, deviceScaleFactor: 1 });
const paths = {};
const stats = {};

async function openTerminal() {
  const page = await context.newPage();
  await page.addInitScript(() => { window.GHANNAMO_LIVE = false; });
  await page.goto(`${base}/terminal/`, { waitUntil: 'load' });
  await page.waitForFunction(() => Number(document.querySelector('#chart-canvas > div')?.getAttribute('data-bar-count') || 0) > 0, null, { timeout: 15000 });
  await page.waitForTimeout(600);
  return page;
}

// Portal: 4D bullion sphere, staggered hero, 13 assets, five-school row.
const portal = await context.newPage();
await portal.goto(`${base}/`, { waitUntil: 'load' });
await portal.waitForSelector('[data-portal-sphere]');
await portal.waitForTimeout(900);
paths.portal4d = `${outDir}/portal-4d-home.png`;
await portal.screenshot({ path: paths.portal4d, fullPage: true });
stats.portalCards = await portal.locator('[data-pulse-symbol]').count();
stats.portalCandles = await portal.locator('[data-portal-candle]').count();
stats.portalRings = await portal.locator('[data-portal-ring]').count();
stats.schoolColumns = await portal.locator('[data-school-card]').first().evaluate((el) =>
  getComputedStyle(el.parentElement).gridTemplateColumns.split(' ').length);
await portal.setViewportSize({ width: 390, height: 844 });
await portal.waitForTimeout(400);
paths.portal4dMobile = `${outDir}/portal-4d-mobile.png`;
await portal.screenshot({ path: paths.portal4dMobile, fullPage: true });
await portal.close();

// Clean terminal boot: candlesticks only, no overlay wall.
const terminal = await openTerminal();
paths.cleanDock = `${outDir}/4d-terminal-clean-dock.png`;
await terminal.screenshot({ path: paths.cleanDock, fullPage: true });
stats.cleanBadges = await terminal.locator('#chart-canvas > div').first().getAttribute('data-badges');
stats.dockButtons = await terminal.locator('[data-strategy-dock] button').count();
stats.fusionSetups = await terminal.locator('#chart-canvas > div').first().getAttribute('data-ai-fusion-count');

// Analysis dashboard with five fused cards and timeframe coverage.
await terminal.locator('[data-dock-analysis]').click();
await terminal.waitForSelector('[data-analysis-dashboard]');
await terminal.waitForTimeout(350);
paths.analysisDrawer = `${outDir}/4d-analysis-dashboard.png`;
await terminal.screenshot({ path: paths.analysisDrawer, fullPage: false });
await terminal.close();

// Layered three-dots menu with member header and all quick actions.
const menu = await openTerminal();
await menu.locator('header button[data-control="more"]').click();
await menu.waitForSelector('.four-d-menu-panel');
await menu.waitForTimeout(250);
paths.menu = `${outDir}/4d-more-menu.png`;
await menu.screenshot({ path: paths.menu, fullPage: false });
stats.menuActions = await menu.locator('.four-d-menu-panel button, .four-d-menu-panel a').count();
await menu.close();

// Two-stage AI analyzer: fusion cards first, independent school/timeframe rows below.
const ai = await openTerminal();
await ai.locator('header button[data-control="ai"]').click();
await ai.waitForSelector('[data-key="ai-drawer"]');
await ai.waitForTimeout(350);
paths.aiFusion = `${outDir}/4d-ai-fusion.png`;
await ai.screenshot({ path: paths.aiFusion, fullPage: false });
stats.aiCards = await ai.locator('[role="dialog"] [data-ai-setup]').count();
stats.scanSignals = await ai.locator('[role="dialog"] [data-scan-signal]').count();
await ai.locator('[data-ai-independent]').scrollIntoViewIfNeeded();
await ai.waitForTimeout(250);
paths.aiIndependent = `${outDir}/4d-ai-independent.png`;
await ai.screenshot({ path: paths.aiIndependent, fullPage: false });
await ai.close();

// Six vertically stacked 3D settings cards.
const settings = await openTerminal();
await settings.locator('[data-strategy-dock] button[data-settings="elliott"]').click();
await settings.waitForSelector('[data-setting-card]');
await settings.waitForTimeout(300);
paths.settings = `${outDir}/4d-stacked-settings.png`;
await settings.screenshot({ path: paths.settings, fullPage: false });
stats.settingCards = await settings.locator('[data-setting-card]').count();
await settings.close();

// Floating draggable watchlist.
const watchlist = await openTerminal();
await watchlist.locator('nav.fixed button').nth(2).click();
await watchlist.waitForSelector('[data-watchlist-card]');
const card = watchlist.locator('[data-watchlist-card]');
const box = await card.boundingBox();
await watchlist.mouse.move(box.x + 20, box.y + 4);
await watchlist.mouse.down();
await watchlist.mouse.move(box.x + 180, box.y + 220, { steps: 8 });
await watchlist.mouse.up();
await watchlist.waitForTimeout(250);
paths.watchlist = `${outDir}/4d-watchlist-drag.png`;
await watchlist.screenshot({ path: paths.watchlist, fullPage: false });
stats.watchlistPosition = await card.getAttribute('data-watchlist-position');
await watchlist.close();

// Account hub with a VIP demo identity and seeded analytics.
const account = await context.newPage();
await account.goto(`${base}/account/`, { waitUntil: 'load' });
await account.locator('header button').filter({ hasText: 'حساب تجريبي فوري' }).first().click();
await account.evaluate(() => {
  localStorage.setItem('ghannamo-analytics-v1', JSON.stringify({
    inspections: [
      { probability: 82, school: 'Elliott', at: 1 },
      { probability: 91, school: 'Harmonics', at: 2 },
      { probability: 97, school: 'Gann/Astro', at: 3 },
    ],
    replay: { sessions: 6, wins: 4 },
    schools: { 'Gann/Astro': 7, Elliott: 4, Harmonics: 3, SMC: 2 },
    timezone: 'Africa/Cairo',
    alerts: { confluence85: true, fakeout: true, gplProximity: true },
  }));
});
await account.reload({ waitUntil: 'load' });
await account.waitForSelector('[data-account-score="90"]');
await account.waitForTimeout(450);
paths.account = `${outDir}/4d-account-hub.png`;
await account.screenshot({ path: paths.account, fullPage: true });
await account.setViewportSize({ width: 390, height: 844 });
await account.waitForTimeout(400);
paths.accountMobile = `${outDir}/4d-account-mobile.png`;
await account.screenshot({ path: paths.accountMobile, fullPage: true });
await account.close();

console.log(JSON.stringify({ paths, stats }, null, 2));
await browser.close();
