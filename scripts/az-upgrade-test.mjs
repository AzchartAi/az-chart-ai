import { chromium } from 'playwright';

const url = 'http://127.0.0.1:8080/app-next/terminal/';
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 950 } });
await page.addInitScript(() => { window.GHANNAMO_LIVE = false; });
const errors = [];
page.on('pageerror', (e) => errors.push('PAGE: ' + e.message));
page.on('console', (m) => { if (m.type() === 'error') errors.push('CONSOLE: ' + m.text()); });
await page.goto(url, { waitUntil: 'load' });
await page.waitForSelector('#chart-canvas > div[data-ai-setups]');
await page.waitForFunction(() => document.querySelector('#chart-canvas > div')?.getAttribute('data-autoscale-null') === 'true', null, { timeout: 10000 });

const result = {};
const root = page.locator('#chart-canvas > div').first();

// Clean boot invariants.
result.cleanBootBadges = (await root.getAttribute('data-badge-texts') || '[]') === '[]';
result.autoscaleNull = (await root.getAttribute('data-autoscale-null')) === 'true';
result.historyPageSize = Number(await root.getAttribute('data-history-page-size') || 0);
result.olderLoads = Number(await root.getAttribute('data-older-loads') || 0);

// Three-dots menu: 3D trigger, layered panel, member header and all required actions.
const more = page.locator('header button[data-control="more"]');
result.moreTrigger3d = ((await more.getAttribute('class')) || '').includes('four-d-menu-trigger');
await more.click();
await page.waitForSelector('.four-d-menu-panel');
result.morePanel3d = await page.locator('.four-d-menu-panel').count();
result.memberHeader = (await page.locator('.four-d-menu-panel').innerText()).includes('AZ Chart.ai');
result.backupLink = await page.locator('.four-d-menu-panel a[data-account-link="menu-backup"]').count();
const menuText = await page.locator('.four-d-menu-panel').innerText();
result.menuActions = [
  '🎯 تتبع نقطة محور', '☀️ الملخص الصباحي الذكي', '🔔 تنبيهات الكواكب والذكاء الاصطناعي',
  '☪️ الوضع الإسلامي', '📸 تصدير صورة الشارت', '⚙️ تخصيص الأزرار',
].map((label) => menuText.includes(label));

// Track pivot opens the Gann pivot picker.
await page.locator('.four-d-menu-panel button:has-text("تتبع نقطة محور")').click();
await page.waitForSelector('[role="dialog"] [data-group="sq9-tab"]');
result.trackPivotDrawer = await page.locator('[role="dialog"] [data-group="sq9-tab"]').count() > 0;
await page.locator('[role="dialog"] button:has-text("إغلاق ✕")').click();

// Morning briefing is deterministic and persisted.
await more.click();
await page.locator('.four-d-menu-panel button:has-text("الملخص الصباحي")').click();
await page.waitForSelector('[data-morning-brief]');
result.morningBrief = (await page.locator('[data-morning-brief]').innerText()).includes('AZ Chart.ai');
result.morningBriefStored = await page.evaluate(() => Boolean(localStorage.getItem('az-morning-brief-v1')));
await page.locator('[data-morning-brief] button').first().click();

// Alerts and Islamic mode toggles persist.
await more.click();
await page.locator('.four-d-menu-panel button:has-text("تنبيهات الكواكب")').click();
result.alertsStored = await page.evaluate(() => localStorage.getItem('az-alerts-v1'));
await more.click();
await page.locator('.four-d-menu-panel button:has-text("الوضع الإسلامي")').click();
result.islamicStored = await page.evaluate(() => localStorage.getItem('az-islamic-v1'));
result.islamicAttr = await page.locator('[data-islamic-mode]').getAttribute('data-islamic-mode');
await more.click();
await page.locator('.four-d-menu-panel button:has-text("الوضع الإسلامي")').click();

// HD chart export downloads a branded PNG.
await more.click();
const downloadPromise = page.waitForEvent('download', { timeout: 10000 });
await page.locator('.four-d-menu-panel button:has-text("تصدير صورة الشارت")').click();
const download = await downloadPromise;
result.exportName = download.suggestedFilename();
result.exportStatus = await page.locator('[data-chart-export]').count();

// Customize Buttons exposes enable/disable/reset controls.
await more.click();
await page.locator('.four-d-menu-panel button:has-text("تخصيص الأزرار")').click();
await page.waitForSelector('[role="dialog"]');
result.customizeEnableAll = await page.locator('[role="dialog"] button:has-text("تفعيل الكل")').count();
result.customizeDisableAll = await page.locator('[role="dialog"] button:has-text("إيقاف الكل")').count();
result.customizeReset = await page.locator('[role="dialog"] button:has-text("إعادة الضبط الافتراضي")').count();
await page.locator('[role="dialog"] button:has-text("إغلاق ✕")').click();

// Six vertically stacked expandable strategy setting cards.
await page.locator('[data-strategy-dock] button[data-settings="elliott"]').click();
await page.waitForSelector('[data-setting-card]');
result.settingCards = await page.locator('[data-setting-card]').count();
result.settingCardIds = await page.locator('[data-setting-card]').evaluateAll((cards) => cards.map((card) => card.getAttribute('data-setting-card-id')));
result.focusedCardOpen = await page.locator('[data-setting-card-id="elliott-core"][open]').count();
await page.locator('[role="dialog"] button:has-text("إغلاق ✕")').click();

// Institutional drawer keeps the same stacked-card layout with focused gear routing.
await page.locator('[data-strategy-dock] button[data-settings="smt"]').click();
await page.waitForSelector('[data-institution-drawer]');
result.institutionCards = await page.locator('[data-setting-card]').count();
result.institutionCardIds = await page.locator('[data-setting-card]').evaluateAll((cards) => cards.map((card) => card.getAttribute('data-setting-card-id')));
result.institutionSmtOpen = await page.locator('[data-setting-card-id="smt-core"][open]').count();
result.institutionPills = await page.locator('[data-strategy-dock] [data-institutional-pill] button[data-control]').count();
await page.locator('[role="dialog"] button:has-text("إغلاق ✕")').click();

// Floating watchlist drag + exact close hit area.
await page.locator('nav.fixed button').nth(2).click();
await page.waitForSelector('[data-watchlist-card]');
const card = page.locator('[data-watchlist-card]');
const before = await card.getAttribute('data-watchlist-position');
const box = await card.boundingBox();
await page.mouse.move(box.x + 20, box.y + 4);
await page.mouse.down();
await page.mouse.move(box.x + 220, box.y + 190, { steps: 8 });
await page.mouse.up();
const after = await card.getAttribute('data-watchlist-position');
result.watchlistDragged = before !== after;
result.watchlistStored = await page.evaluate(() => localStorage.getItem('az-watchlist-pos-v1'));
await page.waitForTimeout(250);
result.closeBox = await page.locator('[data-watchlist-close]').evaluate((el) => [el.offsetWidth, el.offsetHeight]);
await page.locator('[data-watchlist-close]').click();
result.watchlistClosedFirstTap = await page.locator('[data-watchlist-card]').count() === 0;

result.errors = errors;
console.log(JSON.stringify(result, null, 2));
await browser.close();

const expectedCards = ['elliott-core', 'elliott-ai', 'harmonic-patterns', 'liquidity-pools', 'liquidity-manipulation', 'ai-fusion'];
const expectedInstitutionCards = ['smt-core', 'amd-sessions', 'unicorn-zones', 'institution-signals'];
const ok = errors.length === 0
  && result.cleanBootBadges && result.autoscaleNull && result.historyPageSize === 1000 && result.olderLoads === 0
  && result.moreTrigger3d && result.morePanel3d === 1 && result.memberHeader && result.backupLink === 1
  && result.menuActions.every(Boolean) && result.trackPivotDrawer
  && result.morningBrief && result.morningBriefStored && Boolean(result.alertsStored)
  && Boolean(result.islamicStored) && result.islamicAttr === 'true'
  && /^AZ-Chart-ai-.*\.png$/.test(result.exportName) && result.exportStatus >= 1
  && result.customizeEnableAll === 1 && result.customizeDisableAll === 1 && result.customizeReset === 1
  && result.settingCards === 6 && expectedCards.every((id) => result.settingCardIds.includes(id))
  && result.focusedCardOpen === 1
  && result.institutionCards === 4 && expectedInstitutionCards.every((id) => result.institutionCardIds.includes(id))
  && result.institutionSmtOpen === 1 && result.institutionPills === 3
  && result.watchlistDragged && Boolean(result.watchlistStored)
  && result.closeBox[0] === 32 && result.closeBox[1] === 32 && result.watchlistClosedFirstTap;
if (!ok) process.exit(1);
