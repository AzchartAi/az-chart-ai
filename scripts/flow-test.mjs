import { chromium } from 'playwright';

const url = 'http://127.0.0.1:8080/app-next/terminal/';
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 950 } });
await page.addInitScript(() => { window.GHANNAMO_LIVE = false; });
const errors = [];
page.on('pageerror', (e) => errors.push('PAGE: ' + e.message));
page.on('console', (m) => { if (m.type() === 'error') errors.push('CONSOLE: ' + m.text()); });

await page.goto(url, { waitUntil: 'load' });
await page.waitForTimeout(3200);

const result = {};
const root = page.locator('#chart-canvas > div').first();
const attr = async (name) => Number(await root.getAttribute(name) || 0);

result.labels = await Promise.all(['خريطة القناص', 'بروفايل السيولة (POC / VAH / VAL)', 'الدلتا واللاعبون الكبار', 'سحب السيولة', 'وضع الإعادة']
  .map((label) => page.locator(`header button[aria-label="${label}"]`).count()));
result.gears = await Promise.all(['بروفايل السيولة (POC / VAH / VAL)', 'الدلتا واللاعبون الكبار', 'سحب السيولة']
  .map((label) => page.locator(`header button[aria-label="${label} ⚙️"]`).count()));
result.flowSectionVisible = await page.locator('[data-sidebar="right"] [data-flow-section="order-flow"]').count();
result.flowRows = await page.locator('[data-sidebar="right"] [data-flow-section="order-flow"] [data-flow-row]').count();
result.leftSidebarFlowRows = await page.locator('[data-sidebar="left"] [data-flow-section="order-flow"] [data-flow-row]').count();

// Master quick-combo
await page.locator('header button[aria-label="خريطة القناص"]').click();
await page.waitForTimeout(450);
result.sniperActive = await page.locator('header button[aria-label="خريطة القناص"]').getAttribute('aria-pressed');
result.sniperEnabledChildren = await Promise.all(['بروفايل السيولة (POC / VAH / VAL)', 'الدلتا واللاعبون الكبار', 'سحب السيولة', 'وضع الإعادة']
  .map((label) => page.locator(`header button[aria-label="${label}"]`).getAttribute('aria-pressed')));
await page.locator('header button[aria-label="خريطة القناص"]').click();
await page.waitForTimeout(300);

// Independent toggles
await page.locator('header button[aria-label="بروفايل السيولة (POC / VAH / VAL)"]').click();
await page.waitForTimeout(450);
result.profileLines = await attr('data-profile-lines');
result.profilePressed = await page.locator('header button[aria-label="بروفايل السيولة (POC / VAH / VAL)"]').getAttribute('aria-pressed');
const flowBadgeTexts = JSON.parse(await root.getAttribute('data-badge-texts') || '[]');
result.profileBadgesExact = ['POC', 'VAH', 'VAL'].every((label) => flowBadgeTexts.some((text) => new RegExp(`T ${label} \\$[\\d,]+\\.\\d{2}`).test(text)));

await page.locator('header button[aria-label="الدلتا واللاعبون الكبار"]').click();
await page.waitForTimeout(450);
result.deltaBar = await page.locator('[data-delta-bar="true"]').count();
result.bigTrades = await attr('data-delta-big-trades');

await page.locator('header button[aria-label="سحب السيولة"]').click();
await page.waitForTimeout(450);
result.sweepBadges = await attr('data-sweep-badges');

// Settings drawer
await page.locator('header button[aria-label="بروفايل السيولة (POC / VAH / VAL) ⚙️"]').click();
await page.waitForSelector('[role="dialog"]');
result.flowFocusProfile = await page.locator('[role="dialog"] [data-section="flow-profile"]').count() === 1;
result.settingsTabs = await Promise.all(['flow-tab-profile', 'flow-tab-delta', 'flow-tab-sweep']
  .map((key) => page.locator(`[role="dialog"] button[data-group="${key}"][aria-pressed]`).count()));
await page.locator('[role="dialog"] button[data-group="flow-tab-delta"][aria-pressed]').click();
result.spikeRange = await page.locator('[role="dialog"] [data-group="flow-delta-spike"] input[type="range"]').count();
result.summaryToggle = await page.locator('[role="dialog"] [data-group="flow-delta"] button:has-text("جدول الملخص")').count();
await page.locator('[role="dialog"] button[data-group="flow-tab-sweep"][aria-pressed]').click();
result.wickRange = await page.locator('[role="dialog"] [data-group="flow-sweep-wick"] input[type="range"]').count();
await page.locator('[role="dialog"] aside button:has-text("إغلاق ✕")').click();
await page.waitForTimeout(250);

// Replay
await page.locator('header button[aria-label="وضع الإعادة"]').click();
await page.waitForTimeout(400);
result.replayEnabled = await root.getAttribute('data-replay-enabled');
result.replayBar = await page.locator('[data-replay-bar="true"]').count();
const replayBox = await page.locator('#chart-canvas').boundingBox();
await page.mouse.click(replayBox.x + replayBox.width * 0.35, replayBox.y + replayBox.height * 0.5);
await page.waitForTimeout(300);
const replayBefore = await attr('data-replay-index');
await page.locator('[data-replay="next"]').click();
await page.waitForTimeout(300);
const replayAfter = await attr('data-replay-index');
result.replayNextWorks = replayAfter === replayBefore + 1;
await page.locator('[data-replay="speed-5"]').click();
result.replaySpeedPressed = await page.locator('[data-replay="speed-5"]').getAttribute('aria-pressed');
await page.locator('[data-replay="exit"]').click();
await page.waitForTimeout(300);
result.replayExited = (await root.getAttribute('data-replay-enabled')) === 'false';

result.errors = errors;
console.log(JSON.stringify(result, null, 2));

const ok = result.labels.every((n) => n === 1)
  && result.gears.every((n) => n === 1)
  && result.flowSectionVisible === 1 && result.flowRows === 4 && result.leftSidebarFlowRows === 4
  && result.sniperActive === 'true' && result.sniperEnabledChildren.every((v) => v === 'true')
  && result.profilePressed === 'true' && result.profileLines > 0 && result.profileBadgesExact
  && result.deltaBar === 1 && result.bigTrades > 0
  && result.sweepBadges > 0
  && result.flowFocusProfile && result.settingsTabs.every((n) => n === 1)
  && result.spikeRange === 1 && result.summaryToggle === 1 && result.wickRange === 1
  && result.replayEnabled === 'true' && result.replayBar === 1 && result.replayNextWorks
  && result.replaySpeedPressed === 'true' && result.replayExited
  && result.errors.length === 0;

await browser.close();
if (!ok) process.exit(1);
