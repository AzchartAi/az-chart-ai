import { readFileSync, writeFileSync } from 'node:fs';
import { chromium } from 'playwright';

const BASE = 'http://127.0.0.1:8080';
const ACCOUNT = `${BASE}/app-next/account/`;
const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({ viewport: { width: 1440, height: 950 }, acceptDownloads: true });
const page = await context.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push('PAGE: ' + e.message));
page.on('console', (m) => { if (m.type() === 'error') errors.push('CONSOLE: ' + m.text()); });

const result = {};
await page.goto(ACCOUNT, { waitUntil: 'load' });
await page.waitForSelector('[data-account-view]');

result.guestView = await page.locator('[data-account-view="true"]').count() === 1;
result.guestRank = await page.locator('[data-account-identity]').innerText();
result.statCards = await page.locator('.account-stat').count();
result.guestScore = await page.locator('[data-account-score]').getAttribute('data-account-score');
result.guestReplay = await page.locator('[data-account-replay-sessions]').getAttribute('data-account-replay-sessions');
result.timezoneOptions = await page.locator('#account-timezone option').count();
result.sessionAttr = await page.locator('[data-account-session]').getAttribute('data-account-session');
result.alertToggles = await page.locator('[data-account-alert]').count();
result.exportButtons = await page.locator('[data-account-export]').count();
result.importButtons = await page.locator('[data-account-import]').count();

// Instant VIP demo from the account hub, then verify persistence across reload.
await page.locator('header button').filter({ hasText: 'حساب تجريبي فوري' }).first().click();
await page.waitForTimeout(250);
result.demoRank = (await page.locator('.account-rank').first().innerText()).trim();
result.demoEmail = (await page.locator('[data-account-identity]').innerText()).includes('vip_demo');
await page.reload({ waitUntil: 'load' });
await page.waitForSelector('[data-account-view]');
result.demoPersisted = (await page.locator('.account-rank').first().innerText()).includes('VIP DEMO');
result.demoSessionStored = await page.evaluate(() => Boolean(localStorage.getItem('ghannamo-auth-session-v1')));

// Seed analytics and confirm the derived stats.
await page.evaluate(() => {
  localStorage.setItem('ghannamo-analytics-v1', JSON.stringify({
    inspections: [
      { probability: 80, school: 'Elliott', at: 1 },
      { probability: 90, school: 'Elliott', at: 2 },
      { probability: 99, school: 'Elliott', at: 3 },
    ],
    replay: { sessions: 4, wins: 3 },
    schools: { 'Gann/Astro': 5, Elliott: 2, Harmonics: 1, SMC: 0 },
    timezone: 'Africa/Cairo',
    alerts: { confluence85: true, fakeout: true, gplProximity: true },
  }));
});
await page.reload({ waitUntil: 'load' });
await page.waitForSelector('[data-account-view]');
result.score = Number(await page.locator('[data-account-score]').getAttribute('data-account-score'));
result.replaySessions = Number(await page.locator('[data-account-replay-sessions]').getAttribute('data-account-replay-sessions'));
result.topSchool = await page.locator('[data-account-top-school]').getAttribute('data-account-top-school');
result.timezoneValue = await page.locator('#account-timezone').inputValue();
result.liveSession = await page.locator('[data-account-session]').getAttribute('data-account-session');

// Alert toggles persist.
await page.locator('[data-account-alert="fakeout"]').click();
await page.waitForTimeout(150);
await page.reload({ waitUntil: 'load' });
await page.waitForSelector('[data-account-view]');
result.alertOffAfterReload = await page.locator('[data-account-alert="fakeout"]').getAttribute('aria-pressed');

// Workspace backup excludes credentials and session.
const [download] = await Promise.all([
  page.waitForEvent('download'),
  page.locator('[data-account-export]').click(),
]);
const backup = JSON.parse(readFileSync(await download.path(), 'utf8'));
result.backupApp = backup.app;
result.backupHasAnalytics = Object.prototype.hasOwnProperty.call(backup.data || {}, 'ghannamo-analytics-v1');
result.backupNoCredentials = !Object.prototype.hasOwnProperty.call(backup.data || {}, 'ghannamo-auth-users-v1')
  && !Object.prototype.hasOwnProperty.call(backup.data || {}, 'ghannamo-auth-session-v1')
  && !Object.prototype.hasOwnProperty.call(backup.data || {}, 'az-ai-byok-v1')
  && !Object.prototype.hasOwnProperty.call(backup.data || {}, 'az-cf-account-v1')
  && !Object.prototype.hasOwnProperty.call(backup.data || {}, 'az-ai-proxy-v1');

// Restore a modified backup and confirm the imported score.
const imported = structuredClone(backup);
const analytics = JSON.parse(imported.data['ghannamo-analytics-v1']);
analytics.inspections = [{ probability: 77, school: 'Harmonics', at: Date.now() }];
analytics.schools = { 'Gann/Astro': 0, Elliott: 0, Harmonics: 4, SMC: 0 };
imported.data['ghannamo-analytics-v1'] = JSON.stringify(analytics);
const importPath = '/tmp/opencode/az-workspace-import-test.json';
writeFileSync(importPath, JSON.stringify(imported));
await Promise.all([
  page.waitForNavigation({ waitUntil: 'load' }),
  page.locator('input[type="file"]').setInputFiles(importPath),
]);
await page.waitForSelector('[data-account-score]');
result.importedScore = Number(await page.locator('[data-account-score]').getAttribute('data-account-score'));
result.importedTopSchool = await page.locator('[data-account-top-school]').getAttribute('data-account-top-school');

// Password change is live and validated.
await page.locator('input[type="password"]').nth(0).fill('newpass123');
await page.locator('input[type="password"]').nth(1).fill('newpass123');
await page.locator('form button[type="submit"]').click();
await page.waitForSelector('[role="status"]');
result.passwordUpdated = (await page.locator('[role="status"]').innerText()).includes('تم تحديث كلمة المرور');

// Account entry points from portal and the terminal More menu.
await page.goto(`${BASE}/app-next/`, { waitUntil: 'load' });
await page.waitForTimeout(800);
result.portalNavLink = await page.locator('a[data-account-link="nav"]').count();
result.portalBadgeLink = await page.locator('a[data-account-link="true"]').count();
await page.goto(`${BASE}/app-next/terminal/`, { waitUntil: 'load' });
await page.waitForTimeout(300);
await page.locator('header button').filter({ hasText: '⋯' }).first().click();
result.terminalMenuLink = await page.locator('a[data-account-link="menu"]').count();

// Sign out clears the session and returns to the portal.
await page.goto(ACCOUNT, { waitUntil: 'load' });
await page.waitForSelector('[data-account-view]');
await page.locator('section button').filter({ hasText: 'تسجيل الخروج' }).first().click();
await page.waitForURL(`${BASE}/app-next/`);
result.signedOut = await page.evaluate(() => !localStorage.getItem('ghannamo-auth-session-v1'));

result.errors = errors;
console.log(JSON.stringify(result, null, 2));
await browser.close();

const ok = errors.length === 0
  && result.guestView && result.statCards === 4 && result.guestScore === '' && result.guestReplay === '0'
  && result.timezoneOptions === 5 && ['asia', 'london', 'newyork'].includes(result.sessionAttr)
  && result.alertToggles === 3 && result.exportButtons === 1 && result.importButtons === 1
  && result.demoRank.includes('VIP DEMO') && result.demoEmail && result.demoPersisted && result.demoSessionStored
  && result.score === 90 && result.replaySessions === 4 && result.topSchool === 'Gann/Astro'
  && result.timezoneValue === 'Africa/Cairo' && ['asia', 'london', 'newyork'].includes(result.liveSession)
  && result.alertOffAfterReload === 'false'
  && result.backupApp === 'AZ Chart.ai' && result.backupHasAnalytics && result.backupNoCredentials
  && result.importedScore === 77 && result.importedTopSchool === 'Harmonics'
  && result.passwordUpdated
  && result.portalNavLink === 1 && result.portalBadgeLink === 1 && result.terminalMenuLink === 1
  && result.signedOut;
if (!ok) process.exit(1);
