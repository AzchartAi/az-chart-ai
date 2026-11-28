import { chromium } from 'playwright';

const url = 'http://127.0.0.1:8080/app-next/terminal/';
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 950 } });
await page.addInitScript(() => { window.GHANNAMO_LIVE = false; });
const errors = [];
page.on('pageerror', (e) => errors.push('PAGE: ' + e.message));
page.on('console', (m) => { if (m.type() === 'error') errors.push('CONSOLE: ' + m.text()); });

await page.goto(url, { waitUntil: 'load' });
await page.waitForFunction(() => Number(document.querySelector('#chart-canvas > div')?.getAttribute('data-ai-setups') || 0) > 0, null, { timeout: 15000 });

const root = page.locator('#chart-canvas > div').first();
const attr = async (name) => (await root.getAttribute(name)) || '';
const result = {};

const advancedIds = ['elliott', 'harmonic', 'liquidity', 'manipulation'];
result.advancedPills = await Promise.all(advancedIds
  .map((id) => page.locator(`[data-strategy-dock] button[data-control="${id}"]`).count()));
result.advancedGears = await Promise.all(advancedIds
  .map((id) => page.locator(`[data-strategy-dock] button[data-settings="${id}"]`).count()));
result.headerAi = await page.locator('header button[data-control="ai"]').count();
result.headerAiComplete = await page.locator('header button[data-control="aiComplete"]').count();
result.headerAiCompleteGear = await page.locator('header button[data-settings="aiComplete"]').count();

result.elliottSequences = Number(await attr('data-elliott-sequences'));
result.elliottStructures = JSON.parse(await attr('data-elliott-structures') || '[]');
result.harmonicPatterns = Number(await attr('data-harmonic-patterns'));
result.harmonicNames = JSON.parse(await attr('data-harmonic-names') || '[]');
result.liquidityPools = Number(await attr('data-liquidity-pools'));
result.ironcladLevels = Number(await attr('data-ironclad-levels'));
result.manipulations = Number(await attr('data-manipulations'));
result.aiSetups = Number(await attr('data-ai-setups'));
result.aiProbabilities = JSON.parse(await attr('data-ai-probabilities') || '[]');
result.scanStage = (await attr('data-scan-stage') || '').trim();
result.aiFusionCount = Number(await attr('data-ai-fusion-count') || 0);
result.institutionalHits = Number(await attr('data-institutional-hits') || 0);
result.smtCount = Number(await attr('data-smt-count') || 0);
result.amdCount = Number(await attr('data-amd-count') || 0);
result.unicornCount = Number(await attr('data-unicorn-count') || 0);
result.institutionStrip = await page.locator('[data-institution-strip]').count();
result.institutionChips = await page.locator('[data-institutional-chip]').count();

// Clean boot starts with no overlays; activate the advanced layers before checking badge rendering.
for (const id of advancedIds) {
  await page.locator(`[data-strategy-dock] button[data-control="${id}"]`).click();
}
await page.waitForTimeout(400);
const badgeTexts = JSON.parse(await attr('data-badge-texts') || '[]');
result.manipBadges = badgeTexts.filter((text) => /^(⚠️|✅)/.test(text)).length;
result.elliottBadges = badgeTexts.filter((text) => /^(?:\([1-5A-EWX-Z]\)|Wave [1-5CE]|Invalidation)/.test(text)).length;
result.harmonicBadges = badgeTexts.filter((text) => /PRZ \$/.test(text)).length;
result.liquidityBadges = badgeTexts.filter((text) => /^(BSL|SSL|Ironclad) \$/.test(text)).length;

// Advanced Elliott settings: body toggle + direct gear scroll
await page.locator('[data-strategy-dock] button[data-settings="elliott"]').click();
await page.waitForSelector('[role="dialog"] [data-section="elliott-core"]');
result.elliottDrawerFocus = await page.locator('[role="dialog"] [data-section="elliott-core"].ring-2').count() >= 1;
result.elliottStructureToggles = await page.locator('[role="dialog"] [data-section="elliott-core"] button[aria-pressed]').count();
const triangles = page.locator('[role="dialog"] [data-section="elliott-core"] button:has-text("المثلثات")').first();
if (await triangles.count()) {
  const before = await triangles.getAttribute('aria-pressed');
  await triangles.click();
  await page.waitForTimeout(250);
  result.triangleToggle = before !== await triangles.getAttribute('aria-pressed');
  await triangles.click();
} else result.triangleToggle = false;
await page.locator('[role="dialog"] button:has-text("إغلاق ✕")').click();

// AI complete gear lands on the dedicated AI path section
await page.locator('header button[data-settings="aiComplete"]').click();
await page.waitForSelector('[role="dialog"] [data-section="elliott-ai"]');
result.aiCompleteFocus = await page.locator('[role="dialog"] [data-section="elliott-ai"].ring-2').count() >= 1;
result.aiPathToggles = await page.locator('[role="dialog"] [data-section="elliott-ai"] button[aria-pressed]').count();
result.completeNowButton = await page.locator('[role="dialog"] button:has-text("إكمال AI الآن")').count()
  || await page.locator('[role="dialog"] button:has-text("إكمال الآن")').count();
await page.locator('[role="dialog"] button:has-text("إغلاق ✕")').click();

// Header AI auto-completer draws the projected path and raises confluence
const aiComplete = page.locator('header button[data-control="aiComplete"]');
await aiComplete.click();
await page.waitForFunction(() => document.querySelector('#chart-canvas > div')?.getAttribute('data-elliott-ai-path') === 'true', null, { timeout: 5000 });
result.aiPathActive = (await attr('data-elliott-ai-path')) === 'true';
result.aiPathPoints = Number(await attr('data-elliott-path-points'));
result.aiInvalidation = Number(await attr('data-elliott-invalidation'));
result.aiScenario = (await attr('data-elliott-scenario')).trim();
result.aiTop = Number(await attr('data-ai-top'));

// Analyzer cards and exact prices
await page.locator('header button[data-control="ai"]').click();
await page.waitForSelector('[role="dialog"] [data-key="ai-drawer"]');
result.drawerOpen = await page.locator('[role="dialog"] [data-key="ai-drawer"]').count() === 1;
result.cards = await page.locator('[role="dialog"] [data-ai-setup]').count();
result.cardTexts = await page.locator('[role="dialog"] [data-ai-setup]').allInnerTexts();
result.cardsHavePrices = result.cardTexts.every((text) => /\$[\d,]+\.\d{2}/.test(text));
result.cardsInRange = await page.locator('[role="dialog"] [data-ai-setup]').evaluateAll((cards) => cards.every((card) => {
  const value = Number(card.getAttribute('data-probability'));
  return value >= 75 && value <= 99;
}));
result.fusionTimeframes = await page.locator('[role="dialog"] [data-ai-setup]').evaluateAll((cards) =>
  [...new Set(cards.map((card) => card.getAttribute('data-timeframe')))].sort());
result.independentSignals = await page.locator('[role="dialog"] [data-scan-signal]').count();
result.independentTimeframes = await page.locator('[role="dialog"] [data-scan-timeframe]').evaluateAll((cards) =>
  [...new Set(cards.map((card) => card.getAttribute('data-scan-timeframe')))].sort());
result.jumpCardTarget = await page.locator('[role="dialog"] [data-ai-setup][data-jump="true"]').first().getAttribute('data-target-index');
result.scanned = Number(await page.locator('[data-ai-scanned]').getAttribute('data-ai-scanned') || 0);
result.analogs = Number(await page.locator('[data-ai-analogs]').getAttribute('data-ai-analogs') || 0);
result.drawerInstitutionalCount = Number(await page.locator('[data-ai-institutional-count]').getAttribute('data-ai-institutional-count') || 0);
await page.locator('[role="dialog"] button:has-text("إغلاق ✕")').click();

// Tapping a fusion setup jumps directly to its timeframe and projection zone.
const jumpTargetBefore = await attr('data-chart-target');
await page.locator('header button[data-control="ai"]').click();
await page.waitForSelector('[data-key="ai-drawer"]');
await page.locator('[role="dialog"] [data-ai-setup][data-jump="true"]').first().click();
await page.waitForTimeout(500);
result.jumpApplied = (await attr('data-chart-target') || '').length > 0 && (await attr('data-chart-target')) !== jumpTargetBefore;

// Analysis tab opens the dashboard drawer, which links to the same analyzer on mobile
await page.setViewportSize({ width: 390, height: 844 });
await page.locator('nav.fixed button').filter({ hasText: 'التحليل' }).click();
await page.waitForSelector('[data-analysis-dashboard]');
result.mobileAnalysisDashboard = await page.locator('[data-analysis-dashboard]').count() === 1;
result.analysisFrames = await page.locator('[data-analysis-frame]').allTextContents();
await page.locator('[data-analysis-frame="15m"]').click();
await page.waitForTimeout(300);
result.analysisFrameApplied = await page.locator('select[aria-label="timeframe"]').inputValue() === '15m';
await page.locator('[data-dashboard-ai]').click();
await page.waitForSelector('[data-key="ai-drawer"]');
result.mobileAnalysisOpensAi = await page.locator('[role="dialog"] [data-key="ai-drawer"]').count() === 1;

result.errors = errors;
console.log(JSON.stringify(result, null, 2));
await browser.close();

const canonical = ['Gartley', 'Bat', 'Butterfly', 'Crab', 'Deep Crab', 'Cypher', 'Shark', 'AB=CD'];
const ok = errors.length === 0
  && result.advancedPills.every((n) => n === 1) && result.advancedGears.every((n) => n === 1)
  && result.headerAi === 1 && result.headerAiComplete === 1 && result.headerAiCompleteGear === 1
  && result.elliottSequences > 0 && result.elliottStructures.length > 0
  && result.harmonicPatterns > 0 && canonical.some((name) => result.harmonicNames.includes(name))
  && result.liquidityPools > 0 && result.ironcladLevels > 0 && result.manipulations > 0
  && result.aiSetups >= 12 && result.aiProbabilities.length > 0 && result.aiProbabilities.every((p) => p >= 75 && p <= 99)
  && result.scanStage === '2' && result.aiFusionCount >= 12
  && result.institutionalHits > 0 && result.smtCount > 0 && result.amdCount > 0 && result.unicornCount > 0
  && result.institutionStrip === 1 && result.institutionChips > 0
  && result.manipBadges > 0 && result.elliottBadges > 0 && result.harmonicBadges > 0 && result.liquidityBadges > 0
  && result.elliottDrawerFocus && result.elliottStructureToggles >= 5 && result.triangleToggle
  && result.aiCompleteFocus && result.aiPathToggles >= 2 && result.completeNowButton >= 1
  && result.aiPathActive && result.aiPathPoints >= 4 && result.aiInvalidation > 0 && result.aiScenario.includes('Wave')
  && result.drawerOpen && result.cards === result.aiSetups && result.cards >= 12 && result.cardsHavePrices && result.cardsInRange
  && result.drawerInstitutionalCount > 0
  && result.fusionTimeframes.length === 5 && result.independentSignals >= 12 && result.independentTimeframes.length === 5
  && result.jumpApplied
  && result.scanned > 0 && result.analogs > 0 && result.mobileAnalysisDashboard && result.mobileAnalysisOpensAi
  && result.analysisFrames.includes('15m') && result.analysisFrames.includes('1W') && result.analysisFrameApplied;
if (!ok) process.exit(1);
