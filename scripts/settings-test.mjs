import { chromium } from 'playwright';

const url = 'http://127.0.0.1:8080/index.html';
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 950 } });
const errors = [];
page.on('pageerror', (e) => errors.push('PAGE: ' + e.message));
page.on('console', (m) => { if (m.type() === 'error') errors.push('CONSOLE: ' + m.text()); });
await page.addInitScript(() => { window.GHANNAMO_LIVE = false; });
await page.goto(url, { waitUntil: 'load' });
await page.evaluate(() => localStorage.clear());
await page.reload({ waitUntil: 'load' });
await page.waitForTimeout(900);

// gear opens settings and activates its tool
await page.locator('.tool-gear[data-gear="sq9"]').click();
await page.waitForTimeout(400);
const gearPressed = await page.locator('.tool-toggle[data-tool="sq9"]').getAttribute('aria-pressed');
const settingsVisible = await page.locator('#tool-settings input[type="range"]').count();

// change SQ9 step away from the new default and confirm saved config
await page.locator('#tool-settings select[data-cfg-key="step"]').selectOption('45');
await page.waitForTimeout(400);
const stored = await page.evaluate(() => localStorage.getItem('ghannamo-cfg-v1'));
const cfg = JSON.parse(stored || '{}');

// 1-minute timeframe from local generated data
await page.locator('[data-frame="1m"]').click();
await page.waitForTimeout(1500);
const minuteStatus = await page.locator('#status').textContent();
const source = await page.locator('#source-pill').textContent();

// reload to verify persistence
await page.reload({ waitUntil: 'load' });
await page.waitForTimeout(800);
const persistedStep = await page.evaluate(() => JSON.parse(localStorage.getItem('ghannamo-cfg-v1') || '{}').sq9?.step);

// restore defaults
await page.locator('#reset-settings').click();
await page.waitForTimeout(300);
const restored = await page.evaluate(() => JSON.parse(localStorage.getItem('ghannamo-cfg-v1') || '{}').sq9?.step);

console.log(JSON.stringify({ gearPressed, settingsVisible, savedStep: cfg.sq9?.step, minuteStatus, source, persistedStep, restored, errors }, null, 2));
await browser.close();
if (errors.length || gearPressed !== 'true' || cfg.sq9?.step !== 45 || persistedStep !== 45 || restored !== 90) process.exit(1);
