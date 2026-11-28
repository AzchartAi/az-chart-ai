import { chromium } from 'playwright';

const url = 'http://127.0.0.1:8080/app-next/';
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 950 } });
const errors = [];
page.on('pageerror', (e) => errors.push('PAGE: ' + e.message));
page.on('console', (m) => { if (m.type() === 'error') errors.push('CONSOLE: ' + m.text()); });
page.on('requestfailed', (r) => { if (!r.url().includes('binance')) errors.push('REQ: ' + r.url()); });

await page.goto(url, { waitUntil: 'load' });
await page.waitForTimeout(4500);

const result = {};
result.title = await page.title();
result.obsidianRoot = await page.locator('.obsidian-root').count();
result.gold3d = await page.locator('.gold-3d').count();
result.tiltCards = await page.locator('.tilt-card').count();
result.navLinks = await page.locator('.obsidian-links a').evaluateAll((els) => els.map((el) => [el.textContent.trim(), el.getAttribute('href')]));
result.terminalLink = result.navLinks.some(([label, href]) => label.includes('الشارت المباشر') && href === '/app-next/terminal/');
result.scanLink = result.navLinks.some(([label, href]) => label.includes('الماسح الذكي') && href === '/app-next/terminal/?scan=1');
result.installButtons = await page.locator('button:has-text("تثبيت التطبيق")').count();
result.manifest = (await page.locator('link[rel="manifest"]').getAttribute('href')) || '';
result.swScope = await page.evaluate(async () => (await navigator.serviceWorker.getRegistration())?.scope || '');

result.pulseCards = await page.locator('[data-pulse-symbol]').count();
result.pulseData = await page.locator('[data-pulse-symbol]').evaluateAll((els) => els.map((el) => ({
  symbol: el.getAttribute('data-pulse-symbol'),
  price: el.getAttribute('data-pulse-price'),
  score: Number(el.getAttribute('data-pulse-score')),
})));
result.pulseExactPrices = result.pulseData.every((entry) => /^[\d,]+\.\d{2}$/.test(entry.price || ''));
result.pulseScores = result.pulseData.every((entry) => entry.score === 95);
result.pulseSymbols = result.pulseData.map((entry) => entry.symbol);
result.marketLinks = await page.locator('[data-market-link]').evaluateAll((els) => els.map((el) => el.getAttribute('data-market-link')));
result.bullionSphere = await page.locator('[data-portal-sphere]').count();
result.bullionCandles = await page.locator('.bullion-candle').count();
result.bullionRings = await page.locator('.bullion-ring').count();
result.heroLines = await page.locator('.hero-copy-line, .hero-float').count();
result.schoolCards = await page.locator('[data-school]').count();
result.schoolTiltCards = await page.locator('[data-school-card]').count();
result.schoolRowColumns = await page.locator('[data-school-card]').first().evaluate((el) => getComputedStyle(el.parentElement).gridTemplateColumns.split(' ').length).catch(() => 0);
result.sparklines = await page.locator('[data-pulse-symbol] svg').count();
result.heroCta = await page.locator('a[href="/app-next/terminal/"]:has-text("Launch")').count()
  + await page.locator('a[href="/app-next/terminal/"]:has-text("افتح منصة التداول")').count();
result.demoCta = await page.locator('button:has-text("جرب الحساب التجريبي الآن")').count();

// Auth modal from nav, both tabs, one-click demo entry.
await page.locator('button:has-text("تسجيل الدخول")').first().click();
await page.waitForSelector('[role="dialog"]');
result.authDrawer = await page.locator('[role="dialog"]').count();
result.signInTab = await page.locator('[role="dialog"] button:has-text("تسجيل الدخول")').count();
result.signUpTab = await page.locator('[role="dialog"] button:has-text("إنشاء حساب")').count();
result.demoButton = await page.locator('[role="dialog"] button:has-text("الحساب التجريبي الفوري")').count();
result.passwordEye = await page.locator('[role="dialog"] button[aria-label="إظهار/إخفاء كلمة المرور"]').count();
result.rememberMe = await page.locator('[role="dialog"] input[type="checkbox"]').count();
await page.locator('[role="dialog"] button:has-text("إنشاء حساب")').first().click();
result.signUpFields = await page.locator('[role="dialog"] input').count();
result.strengthMeter = await page.locator('[role="dialog"] [data-strength]').count();
await page.locator('[role="dialog"] button[aria-label="common.close"]').click();

// One-click demo signs in and lands in the terminal with VIP badge.
await page.locator('button:has-text("حساب تجريبي")').first().click();
await page.waitForURL('**/app-next/terminal/**', { timeout: 10000 });
await page.waitForTimeout(1500);
result.demoNavigated = page.url().includes('/app-next/terminal/');
result.demoUserAttr = (await page.locator('header [data-auth-user]').getAttribute('data-auth-user')) || '';
result.demoRoleAttr = (await page.locator('header [data-auth-role]').getAttribute('data-auth-role')) || '';
result.terminalChart = await page.locator('#chart-canvas').count();
result.demoSession = await page.evaluate(() => Boolean(localStorage.getItem('ghannamo-auth-session-v1')));

// Auto-Scan Pro from deep link: all schools across frames, rings on chart, analysis dashboard.
const scanPage = await browser.newPage({ viewport: { width: 1440, height: 950 } });
scanPage.on('pageerror', (e) => errors.push('SCAN PAGE: ' + e.message));
scanPage.on('console', (m) => { if (m.type() === 'error') errors.push('SCAN CONSOLE: ' + m.text()); });
await scanPage.addInitScript(() => { window.GHANNAMO_LIVE = false; });
await scanPage.goto('http://127.0.0.1:8080/app-next/terminal/?scan=1', { waitUntil: 'load' });
await scanPage.waitForFunction(() => Number(document.querySelector('#chart-canvas > div')?.getAttribute('data-autoscan-signals') || 0) > 0, null, { timeout: 15000 });
await scanPage.waitForTimeout(300);
const scanRoot = scanPage.locator('#chart-canvas > div').first();
result.autoScanSignals = Number(await scanRoot.getAttribute('data-autoscan-signals'));
result.autoScanTop = Number(await scanRoot.getAttribute('data-autoscan-top'));
result.autoScanRings = Number(await scanRoot.getAttribute('data-autoscan-rings'));
result.scanStage = (await scanRoot.getAttribute('data-scan-stage') || '').trim();
result.aiFusionCount = Number(await scanRoot.getAttribute('data-ai-fusion-count') || 0);
result.manipulationTraps = JSON.parse(await scanRoot.getAttribute('data-manipulation-traps') || '[]');
result.autoScanButton = await scanPage.locator('header button[data-control="autoScan"]').count();
result.portalBackLink = await scanPage.locator('header a[data-portal-link]').getAttribute('href');
await scanPage.locator('[data-dock-analysis]').click();
await scanPage.waitForSelector('[data-analysis-dashboard]');
result.analysisSections = await scanPage.locator('[data-analysis-section]').evaluateAll((els) => els.map((el) => el.getAttribute('data-analysis-section')));
result.analysisCards = await scanPage.locator('[data-analysis-ai-card]').count();
result.timeframeCoverage = await scanPage.locator('[data-analysis-frames]').innerText().catch(() => '');
result.strategySettings = await scanPage.locator('[data-detail-setting]').count();
await scanPage.locator('[role="dialog"] button:has-text("إغلاق ✕")').first().click();
await scanPage.locator('header button[data-settings="aiComplete"]').click();
await scanPage.waitForSelector('[data-group="harmonic-patterns"]');
result.harmonicPatternToggles = await scanPage.locator('[data-group="harmonic-patterns"] button').count();
result.manipulationTrapGroup = await scanPage.locator('[data-group="liquidity-manipulation"]').count();
await scanPage.close();

result.errors = errors;
console.log(JSON.stringify(result, null, 2));
await browser.close();

const ok = errors.length === 0
  && result.title === 'AZ Chart.ai'
  && result.obsidianRoot === 1 && result.gold3d >= 1 && result.tiltCards >= 5
  && result.terminalLink && result.scanLink && result.installButtons >= 1
  && result.manifest === '/app-next/manifest.webmanifest' && result.swScope.includes('/app-next/')
  && result.pulseCards === 13 && result.pulseExactPrices && result.pulseScores && result.sparklines >= 13
  && ['BTCUSDT','ETHUSDT','SOLUSDT','BNBUSDT','XRPUSDT','ADAUSDT','AVAXUSDT','LINKUSDT','DOTUSDT','GOLD XAUUSD','SILVER XAGUSD','US500','NAS100']
    .every((symbol) => result.pulseSymbols.includes(symbol))
  && ['btc','eth','sol','bnb','xrp','ada','avax','link','dot','gold','silver','us500','nas100']
    .every((key) => result.marketLinks.includes(key))
  && result.bullionSphere === 1 && result.bullionCandles >= 6 && result.bullionRings >= 3 && result.heroLines >= 3
  && result.schoolCards === 5 && result.schoolTiltCards === 5 && result.schoolRowColumns === 5
  && result.heroCta >= 1 && result.demoCta === 1
  && result.authDrawer === 1 && result.signInTab >= 1 && result.signUpTab >= 1 && result.demoButton >= 1
  && result.passwordEye >= 1 && result.rememberMe >= 1 && result.signUpFields >= 5
  && result.demoNavigated && result.demoUserAttr.toLowerCase().includes('demo') && result.demoRoleAttr.includes('VIP')
  && result.terminalChart === 1 && result.demoSession
  && result.autoScanSignals >= 12 && result.autoScanTop >= 70 && result.autoScanTop <= 99 && result.autoScanRings > 0
  && result.scanStage === '2' && result.aiFusionCount >= 12 && result.timeframeCoverage.includes('15m') && result.timeframeCoverage.includes('1W')
  && result.autoScanButton === 1 && result.portalBackLink === '/app-next/'
  && ['trend-gauge', 'ai-cards', 'astro-events'].every((section) => result.analysisSections.includes(section))
  && !result.analysisSections.includes('strategy-settings') && result.strategySettings === 0
  && result.analysisCards >= 1
  && result.harmonicPatternToggles === 16 && result.manipulationTrapGroup === 1
  && result.manipulationTraps.length > 0;
if (!ok) process.exit(1);
