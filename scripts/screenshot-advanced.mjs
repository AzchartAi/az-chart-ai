import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';

const url = 'http://127.0.0.1:8080/app-next/terminal/';
const outDir = '/root/workspace/gann-strategy-chart/screenshots';
mkdirSync(outDir, { recursive: true });

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 950 }, deviceScaleFactor: 1 });
await page.addInitScript(() => { window.GHANNAMO_LIVE = false; });
await page.goto(url, { waitUntil: 'load' });
await page.waitForFunction(() => Number(document.querySelector('#chart-canvas > div')?.getAttribute('data-ai-setups') || 0) > 0, null, { timeout: 15000 });
await page.waitForTimeout(500);
const root = page.locator('#chart-canvas > div').first();
const paths = {};

// Multi-school chart with Elliott, harmonic PRZ, liquidity pools and manipulation badges.
paths.elliottHarmonics = `${outDir}/advanced-elliott-harmonics.png`;
await page.screenshot({ path: paths.elliottHarmonics, fullPage: true });
const overlays = {
  elliott: await root.getAttribute('data-elliott-sequences'),
  harmonics: await root.getAttribute('data-harmonic-patterns'),
  liquidity: await root.getAttribute('data-liquidity-pools'),
  manipulation: await root.getAttribute('data-manipulations'),
};

// AI auto-complete: dashed future path + invalidation + confluence boost.
await page.locator('header button[data-control="aiComplete"]').click();
await page.waitForFunction(() => document.querySelector('#chart-canvas > div')?.getAttribute('data-elliott-ai-path') === 'true', null, { timeout: 5000 });
await page.waitForTimeout(500);
paths.aiPath = `${outDir}/advanced-ai-path.png`;
await page.screenshot({ path: paths.aiPath, fullPage: true });
const aiPath = {
  active: await root.getAttribute('data-elliott-ai-path'),
  points: await root.getAttribute('data-elliott-path-points'),
  invalidation: await root.getAttribute('data-elliott-invalidation'),
  top: await root.getAttribute('data-ai-top'),
};

// AI analyzer drawer with ranked 75%-99% setups and exact prices.
await page.locator('header button[data-control="ai"]').click();
await page.waitForSelector('[role="dialog"] [data-key="ai-drawer"]');
paths.aiAnalyzer = `${outDir}/advanced-ai-analyzer.png`;
await page.screenshot({ path: paths.aiAnalyzer, fullPage: true });
await page.locator('[role="dialog"] button:has-text("إغلاق ✕")').click();

// Mobile Analysis tab opens the same analyzer.
await page.setViewportSize({ width: 390, height: 844 });
await page.waitForTimeout(500);
await page.locator('nav.fixed button').filter({ hasText: 'التحليل' }).click();
await page.waitForSelector('[role="dialog"] [data-key="ai-drawer"]');
paths.mobileAnalysis = `${outDir}/advanced-mobile-analysis.png`;
await page.screenshot({ path: paths.mobileAnalysis, fullPage: true });

console.log(JSON.stringify({ paths, overlays, aiPath }, null, 2));
await browser.close();
