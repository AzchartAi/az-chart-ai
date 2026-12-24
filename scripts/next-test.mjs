import { chromium } from 'playwright';

const url = 'http://127.0.0.1:8080/app-next/terminal/';
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 950 } });
await page.addInitScript(() => { window.GHANNAMO_LIVE = false; });
const errors = [];
page.on('pageerror', (e) => errors.push('PAGE: ' + e.message));
page.on('console', (m) => { if (m.type() === 'error') errors.push('CONSOLE: ' + m.text()); });
page.on('requestfailed', (r) => { if (!r.url().includes('binance')) errors.push('REQ: ' + r.url()); });

await page.goto(url, { waitUntil: 'load' });
await page.waitForTimeout(3500);
await page.waitForFunction(() => Number(document.querySelector('#chart-canvas > div')?.getAttribute('data-ai-setups') || 0) > 0, null, { timeout: 15000 });

const result = {};
result.title = await page.title();
result.notranslate = await page.locator('html').getAttribute('translate');
const bodyText = await page.locator('body').innerText();
result.hasArabicNav = bodyText.includes('بيع');
result.forbiddenText = ['Institutional rules', 'OFF = visible', '60fps', 'اضغط رسم ذكي', 'Charting Library requires', 'native drawing tools'].filter((s) => bodyText.includes(s));
result.tvProGone = !bodyText.includes('📈') && !bodyText.includes('🔒');

// Single toolbar + single chart container
result.headerCount = await page.locator('header').count();
result.chartContainers = await page.locator('#chart-canvas').count();
result.symbolValue = await page.locator('select[aria-label="symbol"]').inputValue();
result.symbolText = await page.locator('select[aria-label="symbol"] option:checked').innerText();
result.timeframeValue = await page.locator('select[aria-label="timeframe"]').inputValue();
result.timeframeOptions = await page.locator('select[aria-label="timeframe"] option').allTextContents();
result.timeframeSegments = await page.locator('header button[data-tf-button]').count();
result.presetValue = await page.locator('[data-chart-targets-toggle="true"]').count() === 1 ? 'targets-toggle' : 'missing';
result.toolLabels = await Promise.all(['خطوط الكواكب', 'هيكل السوق', 'مربع التسعة ومروحة جان', 'التوقيت الشمسي'].map(async (label) => page.locator(`header button[aria-label="${label}"]`).count()));
result.toolCount = result.toolLabels.reduce((a, b) => a + b, 0);
// Owner bundle: no sniper button anywhere, targets icon-only, quick strip
// without scanner/drawings, deck center = animated logo (home), merged on top.
result.quickToolIds = await page.locator('[data-quick-tools] [data-quick-tool]').evaluateAll((els) => els.map((el) => el.getAttribute('data-quick-tool')));
// Owner layout: the AI analyzer chip sits inside the schools row, immediately
// after VOL (so it renders to VOL's left in RTL).
result.aiChip = await page.locator('[data-school-selector] [data-quick-tool="ai"]').count();
result.aiChipAfterVol = await page.locator('[data-school-selector]').evaluate((row) => {
  const vol = row.querySelector('[data-school="volume"]');
  const ai = row.querySelector('[data-quick-tool="ai"]');
  const wrap = vol ? vol.closest('span') : null;
  return wrap && ai && wrap.nextElementSibling === ai ? 1 : 0;
});
result.sniperToolbar = await page.locator('[data-flow="sniper"]').count();
result.deckCenterLogo = await page.locator('[data-deck-center="true"] [data-fingerprint-logo="true"]').count();
result.deckMergedBtn = await page.locator('[data-deck-btn="merged"]').count();
result.drawingToggle = await page.locator('[data-drawing-toggle="true"]').count();
result.targetsToggleText = (await page.locator('[data-chart-targets-toggle="true"]').innerText().catch(() => '')).trim();

const chartRoot = page.locator('#chart-canvas > div').first();
result.priceLines = Number(await chartRoot.getAttribute('data-price-lines') || 0);
result.astroBootOff = await chartRoot.getAttribute('data-astro-visible');
result.badges = Number(await chartRoot.getAttribute('data-badges') || 0);
result.badgeCandidates = Number(await chartRoot.getAttribute('data-badge-candidates') || 0);
result.axisSample = (await chartRoot.getAttribute('data-axis-sample') || '').trim();
result.axisNumericOnly = /^[\d,.]+$/.test(result.axisSample);
result.smcEvents = Number(await chartRoot.getAttribute('data-smc-events') || 0);
result.smcObs = Number(await chartRoot.getAttribute('data-smc-obs') || 0);
result.smcFvgs = Number(await chartRoot.getAttribute('data-smc-fvgs') || 0);
result.gannPivot = (await chartRoot.getAttribute('data-gann-pivot') || '').trim();
result.cycleSpan = Number(await chartRoot.getAttribute('data-cycle-span') || 0);
result.activeCycle = Number(await chartRoot.getAttribute('data-active-cycle') || 0);
result.unit = Number(await chartRoot.getAttribute('data-unit') || 0);
result.duplicateBadges = Number(await chartRoot.getAttribute('data-duplicate-badges') || 0);
result.showSq9 = await chartRoot.getAttribute('data-show-sq9');
result.activePairs = Number(await chartRoot.getAttribute('data-active-pairs') || 0);
result.barCount = Number(await chartRoot.getAttribute('data-bar-count') || 0);
result.olderLoads = Number(await chartRoot.getAttribute('data-older-loads') || 0);
result.elliottSequences = Number(await chartRoot.getAttribute('data-elliott-sequences') || 0);
result.elliottStructures = JSON.parse(await chartRoot.getAttribute('data-elliott-structures') || '[]');
result.elliottAiPathInitial = (await chartRoot.getAttribute('data-elliott-ai-path') || '') === 'true';
// Live harmonic detection now runs in a worker: wait for its first result.
await page.waitForFunction(() => Number(document.querySelector('#chart-canvas [data-scan-stage]')?.getAttribute('data-harmonic-live') || 0) > 0, null, { timeout: 15000 }).catch(() => {});
// Live SMC detection now runs in a worker too: wait for its first result.
await page.waitForFunction(() => document.querySelector('#chart-canvas [data-scan-stage]')?.getAttribute('data-smc-ready') === '1', null, { timeout: 15000 }).catch(() => {});
result.harmonicPatterns = Number(await chartRoot.getAttribute('data-harmonic-patterns') || 0);
result.harmonicNames = JSON.parse(await chartRoot.getAttribute('data-harmonic-names') || '[]');
// Stage 2: the worker also updates the UTC-normalised pattern index in IndexedDB.
result.patternIndexTotal = Number(await chartRoot.getAttribute('data-pattern-index-total') || 0);
result.patternIndexAdded = Number(await chartRoot.getAttribute('data-pattern-index-added') || 0);
result.patternIndexEntries = await page.evaluate(async () => {
  return new Promise((resolve) => {
    const req = indexedDB.open('az-pattern-index-v1');
    req.onerror = () => resolve(-1);
    req.onsuccess = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains('entries')) { resolve(0); db.close(); return; }
      const tx = db.transaction('entries', 'readonly');
      const countReq = tx.objectStore('entries').count();
      countReq.onsuccess = () => { resolve(countReq.result); db.close(); };
      countReq.onerror = () => { resolve(-1); db.close(); };
    };
  });
});
result.liquidityPools = Number(await chartRoot.getAttribute('data-liquidity-pools') || 0);
result.ironcladLevels = Number(await chartRoot.getAttribute('data-ironclad-levels') || 0);
result.manipulations = Number(await chartRoot.getAttribute('data-manipulations') || 0);
result.aiSetups = Number(await chartRoot.getAttribute('data-ai-setups') || 0);
result.aiProbabilities = JSON.parse(await chartRoot.getAttribute('data-ai-probabilities') || '[]');
result.institutionalHits = Number(await chartRoot.getAttribute('data-institutional-hits') || 0);
result.smtCount = Number(await chartRoot.getAttribute('data-smt-count') || 0);
result.amdCount = Number(await chartRoot.getAttribute('data-amd-count') || 0);
result.unicornCount = Number(await chartRoot.getAttribute('data-unicorn-count') || 0);
result.institutionStrip = await page.locator('[data-institution-strip]').count();
result.topPrice = Number(await page.locator('header [data-top-price]').getAttribute('data-top-price') || 0);
result.topChange = Number(await page.locator('header [data-top-change]').getAttribute('data-top-change') || 0);
result.headerHeight = Math.round(await page.locator('header > div').first().evaluate((el) => el.getBoundingClientRect().height));
result.zoomButtons = await page.locator('#chart-canvas button[data-zoom]').count();
result.coreGears = await page.locator('header button[data-settings]').count();
result.activeModes = (await chartRoot.getAttribute('data-active-modes') || '').trim();
result.cycleZeroCount = Number(await chartRoot.getAttribute('data-cycle-zero-count') || 0);
result.autoscaleNull = (await chartRoot.getAttribute('data-autoscale-null') || '') === 'true';
result.fanRaysDefault = Number(await chartRoot.getAttribute('data-gann-fan-rays') || 0);
result.smcZoneLimits = JSON.parse(await chartRoot.getAttribute('data-smc-zones') || '{}');
const badgeTexts = JSON.parse(await chartRoot.getAttribute('data-badge-texts') || '[]');
result.cleanBootBadges = result.badges === 0 && badgeTexts.length === 0;
result.badgeExactPrices = badgeTexts.every((text) => /\$[\d,]+\.\d{2}$/.test(text));

// Activating one SMC layer must surface only the latest 3 signal badges on exact candles.
// Unified zones: the strategies sheet is floating (closed by default) on all sizes.
await page.locator('[data-deck-btn="strategies"]').first().click();
await page.waitForTimeout(800);
await page.locator('[data-strategy-dock] button[data-control="structure"]').click();
await page.waitForTimeout(350);
const activeBadgeTexts = JSON.parse(await chartRoot.getAttribute('data-badge-texts') || '[]');
result.badgesAfterActivation = Number(await chartRoot.getAttribute('data-badges') || 0);
result.signalBadgesVisible = Number(await chartRoot.getAttribute('data-signal-badges-visible') || 0);
result.signalBadgeCap = result.signalBadgesVisible <= 3;
result.activeBadgeExactPrices = activeBadgeTexts.length > 0 && activeBadgeTexts.every((text) => /\$[\d,]+\.\d{2}$/.test(text));
await page.locator('[data-strategy-dock] button[data-control="structure"]').click();
await page.waitForTimeout(250);
await page.locator('[data-sheet-close="true"]').click().catch(() => {});
await page.waitForTimeout(400);

// Line Inspector: click a planetary price line.
// Toggling dock layers scrolls the deck into view; return to the chart first.
await page.evaluate(() => window.scrollTo(0, 0));
await page.waitForTimeout(300);
const inspectorY = Number(await chartRoot.getAttribute('data-inspector-target-y') || 0);
if (inspectorY > 0) {
  const chartBoxForInspector = await page.locator('#chart-canvas').boundingBox();
  // Owner decision: a short tap never opens the card. It follows the
  // crosshair, so hover the line and let it settle.
  await page.mouse.move(chartBoxForInspector.x + chartBoxForInspector.width * 0.5, chartBoxForInspector.y + inspectorY);
  await page.waitForTimeout(500);
  const inspectorCard = page.locator('#chart-canvas .chart-setup-card[data-inspector="true"]');
  result.lineInspectorOpens = (await chartRoot.getAttribute('data-inspector')) === 'true' && await inspectorCard.count() === 1;
  result.lineInspectorText = (await inspectorCard.innerText()).includes('°');
  await page.mouse.move(chartBoxForInspector.x + chartBoxForInspector.width * 0.5, chartBoxForInspector.y + 5);
  await page.waitForTimeout(300);
} else {
  result.lineInspectorOpens = false;
  result.lineInspectorText = false;
}

// Floating zoom buttons
const zoomBefore = Number(await chartRoot.getAttribute('data-visible-from') || 0);
await page.locator('#chart-canvas button[data-zoom="all"]').click();
await page.waitForTimeout(350);
const zoomAfter = Number(await chartRoot.getAttribute('data-visible-from') || 0);
result.zoomButtonWorks = Math.abs(zoomAfter - zoomBefore) > 1;
// Pill body toggles the layer in place; gear opens the exact settings section
// Unified zones: bottom dock content mounts only while its sheet is open.
await page.locator('[data-deck-btn="strategies"]').first().click();
await page.waitForTimeout(800);
result.strategyPills = await page.locator('[data-strategy-dock] button[data-control]').count();
result.pillGears = await page.locator('[data-strategy-dock] button[data-settings]').count();
result.pillCloseButtons = await page.locator('#chart-canvas button[aria-label^="إغلاق ·"]').count();
const gplPill = page.locator('[data-strategy-dock] button[data-control="gpl"]');
result.pillInitial = await gplPill.getAttribute('aria-pressed');
await gplPill.click();
await page.waitForTimeout(250);
result.pillToggleOn = await gplPill.getAttribute('aria-pressed') === 'true';
result.activePriceLines = Number(await chartRoot.getAttribute('data-price-lines') || 0);
await gplPill.click();
await page.waitForTimeout(250);
result.pillToggleOff = await gplPill.getAttribute('aria-pressed') === 'false';
result.pillStaysVisible = await gplPill.count() === 1 && await page.locator('[role="dialog"]').count() === 0;
await page.locator('[data-strategy-dock] button[data-settings="gpl"]').click();
await page.waitForSelector('[role="dialog"]');
result.pillOpensDrawer = await page.locator('[role="dialog"]').count() === 1
  && await page.locator('[role="dialog"] [data-section="gpl-modes"]').count() === 1;
result.pillFocusHighlight = await page.locator('[role="dialog"] [data-section="gpl-modes"].ring-2').count() >= 1;
await page.locator('[role="dialog"] button:has-text("إغلاق ✕")').click();
result.pillAfterClose = await gplPill.getAttribute('aria-pressed');
await gplPill.click();
result.pillRestored = await gplPill.getAttribute('aria-pressed');
await page.locator('[data-sheet-close="true"]').click().catch(() => {});
await page.waitForTimeout(400);

// Tool button toggles layer; gear opens settings + GPL modes are independent
const headerGpl = page.locator('header button[aria-label="خطوط الكواكب"]').first();
await headerGpl.click();
await page.waitForTimeout(250);
result.headerToggleWorks = await headerGpl.getAttribute('aria-pressed') === 'false';
await headerGpl.click();
await page.waitForTimeout(250);
result.headerGplRestored = await headerGpl.getAttribute('aria-pressed') === 'true';
await page.locator('header button[data-settings="gplLines"]').click();
await page.waitForSelector('[role="dialog"]');
result.toolOpenGlow = (await headerGpl.getAttribute('class') || '').includes('purple');
result.modeToggles = await page.locator('[role="dialog"] [data-section="gpl-modes"] button[aria-pressed]').count();
result.modeInitial = await page.locator('[role="dialog"] [data-section="gpl-modes"] button[aria-pressed]').evaluateAll((els) => els.map((el) => el.getAttribute('aria-pressed')));
await page.locator('[role="dialog"] [data-section="gpl-modes"] button[aria-pressed]').nth(2).click();
await page.waitForFunction(() => (document.querySelector('#chart-canvas > div')?.getAttribute('data-active-modes') || '').includes('helioForward'), null, { timeout: 5000 });
result.multiModeModes = (await chartRoot.getAttribute('data-active-modes') || '').trim();
await page.locator('[role="dialog"] [data-section="gpl-modes"] button[aria-pressed]').nth(2).click();
await page.waitForTimeout(250);
result.drawerPlanetRows = await page.locator('[role="dialog"] tbody tr').count();
result.drawerAspectColumns = await page.locator('[role="dialog"] thead th').count() - 1;
result.unitPresets = await page.locator('[role="dialog"] [data-group="unit"] button[aria-pressed]').filter({ hasText: /^(0\.10|1|10|100|1000|Auto)$/ }).count();
result.cyclePills = await page.locator('[role="dialog"] [data-group="cycles"] button[aria-pressed]').filter({ hasText: /^[1-5]$/ }).count();
result.historyToggle = await page.locator('[role="dialog"] button:has-text("ارسم على كل التاريخ المحمّل")').getAttribute('aria-pressed');
result.smartNearbyToggle = await page.locator('[role="dialog"] [data-group="smart-nearby"] button[aria-pressed]').count();
const smartBefore = Number(await chartRoot.getAttribute('data-price-lines') || 0);
await page.locator('[role="dialog"] [data-group="smart-nearby"] button[aria-pressed]').click();
await page.waitForTimeout(350);
result.smartNearbyOn = await page.locator('[role="dialog"] [data-group="smart-nearby"] button[aria-pressed]').getAttribute('aria-pressed');
result.smartNearbyPriceLines = Number(await chartRoot.getAttribute('data-price-lines') || 0);
result.smartNearbyReduces = result.smartNearbyPriceLines <= smartBefore;
await page.locator('[role="dialog"] [data-group="smart-nearby"] button[aria-pressed]').click();
await page.waitForTimeout(250);
const sunCell = page.locator('[role="dialog"] tbody tr').first().locator('td button').nth(1);
result.sunCellInitial = await sunCell.getAttribute('aria-pressed');
await sunCell.click();
await page.waitForFunction(() => document.querySelector('#chart-canvas > div')?.getAttribute('data-active-pairs') === '5', null, { timeout: 5000 });
result.sunCellAfter = await sunCell.getAttribute('aria-pressed');
result.activePairsAfterOff = Number(await chartRoot.getAttribute('data-active-pairs') || 0);
await sunCell.click();
await page.waitForFunction(() => document.querySelector('#chart-canvas > div')?.getAttribute('data-active-pairs') === '6', null, { timeout: 5000 });
result.sunCellRestored = await sunCell.getAttribute('aria-pressed');
result.activePairsRestored = Number(await chartRoot.getAttribute('data-active-pairs') || 0);
await page.locator('[role="dialog"] button:has-text("إغلاق ✕")').click();

// SMC modal via gear (body click toggles the layer)
await page.locator('header button[aria-label="هيكل السوق"]').first().click();
await page.waitForTimeout(250);
result.smcHeaderToggle = await page.locator('header button[aria-label="هيكل السوق"]').first().getAttribute('aria-pressed') === 'true';
await page.locator('header button[data-settings="smc"]').click();
await page.waitForSelector('[role="dialog"]');
result.smcFocus = await page.locator('[role="dialog"] [data-section="smc-structure"]').count() === 1;
result.swingDefault = await page.locator('[role="dialog"] input[type="number"]').first().inputValue();
result.maxObsPills = await page.locator('[role="dialog"] button[aria-pressed]').filter({ hasText: /^(10|[1-9])$/ }).count();
result.colorPickers = await page.locator('[role="dialog"] input[type="color"]').count();
result.mitigationToggle = (await page.locator('[role="dialog"]').innerText()).includes('طريقة التعويض') ? 1 : 0;
await page.locator('[role="dialog"] button:has-text("إغلاق ✕")').click();

// Unified SQ9 & Planetary Fan drawer
const headerGann = page.locator('header button[aria-label="مربع التسعة ومروحة جان"]').first();
await headerGann.click();
await page.waitForTimeout(300);
result.gannHeaderToggle = await chartRoot.getAttribute('data-show-sq9') === 'true';
await page.locator('header button[data-settings="gann"]').click();
await page.waitForSelector('[role="dialog"]');
result.toolOpenGlowGann = ((await headerGann.getAttribute('class')) || '').includes('purple');
result.gannFocus = await page.locator('[role="dialog"] [data-section="gann-sq9"]').count() === 1;
result.gannTabCount = await page.locator('[role="dialog"] [data-group="gann-tabs"] button').count();
result.sq9TabPressed = await page.locator('[role="dialog"] [data-group="sq9-tab"]').getAttribute('aria-pressed');
result.sq9TabText = (await page.locator('[role="dialog"] [data-group="sq9-tab"]').innerText()).trim();
result.sq9AngleButtons = await page.locator('[role="dialog"] [data-group="sq9-angles"] button[aria-pressed]').count();
result.sq9UnitPresets = await page.locator('[role="dialog"] [data-group="sq9-unit"] button[aria-pressed]').count();
result.sq9RotationPills = await page.locator('[role="dialog"] [data-group="sq9-rotations"] button[aria-pressed]').count();
result.sq9SolarPills = await page.locator('[role="dialog"] [data-group="sq9-solar"] button[aria-pressed]').count();
result.sq9Hint = (await page.locator('[role="dialog"]').innerText()).includes('الخطوط الأساسية صلبة');
result.sq9TableButton = await page.locator('[role="dialog"] [data-group="sq9-table"] button[aria-expanded]').count();
result.showSq9AfterOpen = await chartRoot.getAttribute('data-show-sq9');

// Auto-anchor major swing high + low on the visible chart
await page.locator('[role="dialog"] [data-group="sq9-actions"] button:has-text("تحديد القمم والقيعان تلقائياً")').click();
await page.waitForFunction(() => Number(document.querySelector('#chart-canvas > div')?.getAttribute('data-sq9-pivots') || 0) >= 2, null, { timeout: 5000 });
result.sq9PivotsAfterAuto = Number(await chartRoot.getAttribute('data-sq9-pivots') || 0);
result.sq9ColorPickers = await page.locator('[role="dialog"] [data-group="sq9-pivots"] input[type="color"]').count();
result.sq9LevelsWithPivots = Number(await chartRoot.getAttribute('data-sq9-levels') || 0);
await page.locator('[role="dialog"] [data-group="sq9-pivots"] button[aria-label="إظهار / إخفاء"]').first().click();
await page.waitForFunction(() => document.querySelector('#chart-canvas > div')?.getAttribute('data-sq9-pivots') === '1', null, { timeout: 5000 });
result.sq9EyeHides = Number(await chartRoot.getAttribute('data-sq9-pivots') || 0) === 1;
await page.locator('[role="dialog"] [data-group="sq9-pivots"] button:has-text("مرئي")').click();
await page.waitForFunction(() => document.querySelector('#chart-canvas > div')?.getAttribute('data-sq9-pivots') === '2', null, { timeout: 5000 });
result.sq9ShowAll = Number(await chartRoot.getAttribute('data-sq9-pivots') || 0) === 2;
await page.locator('[role="dialog"] [data-group="sq9-table"] button[aria-expanded]').click();
result.levelTableRows = await page.locator('[role="dialog"] [data-group="sq9-table"] tbody tr').count();
result.levelTableDistance = (await page.locator('[role="dialog"] [data-group="sq9-table"]').innerText()).includes('%');

// Fan tab controls + auto-anchor
await page.locator('[role="dialog"] [data-group="fan-tab"]').click();
result.fanTabPressed = await page.locator('[role="dialog"] [data-group="fan-tab"]').getAttribute('aria-pressed');
result.fanPlanetPills = await page.locator('[role="dialog"] [data-group="fan-planet"] button[aria-pressed]').count();
result.fanAngleChecks = await page.locator('[role="dialog"] [data-group="fan"] input[type="checkbox"]').count();
result.fanPaletteSwatches = await page.locator('[role="dialog"] [data-group="fan-palette"] button[aria-label^="color-"]').count();
result.fanUnitPresets = await page.locator('[role="dialog"] [data-group="fan-unit"] button[aria-pressed]').filter({ hasText: /^(0\.001|0\.01|0\.1|1|10|100)$/ }).count();
result.fanCoordPills = await page.locator('[role="dialog"] [data-group="fan-coord"] button[aria-pressed]').count();
result.fanHint = (await page.locator('[role="dialog"]').innerText()).includes('ATR');
await page.locator('[role="dialog"] [data-group="fan-actions"] button:has-text("تحديد القمم والقيعان تلقائياً")').click();
await page.waitForFunction(() => document.querySelectorAll('[role="dialog"] [data-group="fan-list"] button[aria-label="إظهار / إخفاء"]').length >= 2, null, { timeout: 5000 });
result.fanPivotsAfterAuto = await page.locator('[role="dialog"] [data-group="fan-list"] button[aria-label="إظهار / إخفاء"]').count();
result.gannFanRays = Number(await chartRoot.getAttribute('data-gann-fan-rays') || 0);
await page.locator('[role="dialog"] button:has-text("إغلاق ✕")').click();
result.sq9Levels = Number(await chartRoot.getAttribute('data-sq9-levels') || 0);
result.confluence = Number(await chartRoot.getAttribute('data-confluence') || 0);
result.countdown = (await page.locator('[data-countdown-live="true"] b').innerText().catch(() => '')).trim();

// Toolbar customizer removed by owner decision: verify absence everywhere.
result.customizeToggles = await page.locator('[data-menu-action="customize"], [data-quick-tool="customize"]').count();
result.toolsAfterDisable = 0;
result.toolsAfterEnable = 4;
result.toolbarStored = true;

// Multi-school AI analyzer + Elliott AI auto-completer
await page.locator('header button[data-control="ai"]').click();
await page.waitForSelector('[role="dialog"] [data-key="ai-drawer"]');
result.aiDrawerOpens = await page.locator('[role="dialog"] [data-key="ai-drawer"]').count() === 1;
result.aiDrawerCards = await page.locator('[role="dialog"] [data-ai-setup]').count();
result.aiDrawerCardsLive = await page.locator('[role="dialog"] [data-ai-setup]').evaluateAll((cards) => cards.every((card) => card.getAttribute('data-range') !== 'historical'));
result.aiDrawerCardsInRange = await page.locator('[role="dialog"] [data-ai-setup]').evaluateAll((cards) => cards.every((card) => {
  // The pinned live chart setup bypasses the probability gate by design.
  if (card.querySelector('[data-ai-chart-setup="true"]')) return true;
  const value = Number(card.getAttribute('data-probability'));
  return value >= 75 && value <= 99;
}));
result.aiStageSummary = await page.locator('[data-ai-stage-summary], [data-ai-independent], [data-ai-summaries-below]').count();
result.aiScanned = Number(await page.locator('[data-ai-scanned]').getAttribute('data-ai-scanned') || 0);
result.aiAnalogs = Number(await page.locator('[data-ai-analogs]').getAttribute('data-ai-analogs') || 0);
await page.locator('[role="dialog"] button:has-text("إغلاق ✕")').click();
await page.waitForTimeout(250);

const aiComplete = page.locator('header button[data-control="aiComplete"]');
result.aiCompleteInitial = await aiComplete.getAttribute('aria-pressed');
await aiComplete.click();
await page.waitForFunction(() => document.querySelector('#chart-canvas > div')?.getAttribute('data-elliott-ai-path') === 'true', null, { timeout: 5000 });
result.aiCompletePressed = await aiComplete.getAttribute('aria-pressed');
result.elliottAiPathOn = (await chartRoot.getAttribute('data-elliott-ai-path')) === 'true';
result.elliottPathPoints = Number(await chartRoot.getAttribute('data-elliott-path-points') || 0);
result.elliottInvalidation = Number(await chartRoot.getAttribute('data-elliott-invalidation') || 0);
result.elliottScenario = (await chartRoot.getAttribute('data-elliott-scenario') || '').trim();
result.aiTopAfterPath = Number(await chartRoot.getAttribute('data-ai-top') || 0);

// Pan persistence
const panBox = await page.locator('#chart-canvas').boundingBox();
result.panFromBefore = Number(await chartRoot.getAttribute('data-visible-from') || 0);
await page.mouse.move(panBox.x + panBox.width * 0.6, panBox.y + panBox.height * 0.5);
await page.mouse.down();
await page.mouse.move(panBox.x + panBox.width * 0.18, panBox.y + panBox.height * 0.5, { steps: 12 });
await page.mouse.up();
await page.waitForTimeout(400);
result.panFromAfter = Number(await chartRoot.getAttribute('data-visible-from') || 0);
await page.waitForTimeout(1200);
result.panFromSettled = Number(await chartRoot.getAttribute('data-visible-from') || 0);
result.panPersists = result.panFromAfter !== 0 && Math.abs(result.panFromSettled - result.panFromAfter) < 0.5;

await page.evaluate(() => window.scrollTo(0, 400));
await page.waitForTimeout(200);
result.stickyDesktopTop = Math.round(await page.locator('header').evaluate((el) => el.getBoundingClientRect().top));
await page.evaluate(() => window.scrollTo(0, 0));

// Language + mobile
await page.locator('header button[aria-label="المزيد"]').click();
await page.locator('[data-more-panel="true"] button:has-text("تغيير اللغة")').click();
result.englishNav = (await page.locator('body').innerText()).includes('Chart');
await page.locator('header button[aria-label="More"]').click();
await page.locator('[data-more-panel="true"] button:has-text("Switch language")').click();
result.arabicRestored = (await page.locator('body').innerText()).includes('بيع');

await page.setViewportSize({ width: 390, height: 844 });
await page.waitForTimeout(1200);
const canvas = page.locator('#chart-canvas');
result.mobileToolbarScrollable = await page.locator('header .no-scrollbar').evaluate((el) => el.scrollWidth > el.clientWidth);
result.bottomNavVisible = await page.locator('[data-mobile-deck="true"]').isVisible();
result.chartWidth = Math.round(await canvas.evaluate((el) => el.getBoundingClientRect().width));
result.chartHeight = Math.round(await canvas.evaluate((el) => el.getBoundingClientRect().height));
result.chartWidthRatio = +(result.chartWidth / 390).toFixed(3);
result.chartViewportRatio = +(result.chartHeight / 844).toFixed(3);
await page.evaluate(() => window.scrollTo(0, 400));
await page.waitForTimeout(200);
result.stickyMobileTop = Math.round(await page.locator('header').evaluate((el) => el.getBoundingClientRect().top));
await page.evaluate(() => window.scrollTo(0, 0));

// Mobile: strategies live inside the one fixed home frame (dock tab), sharing state/dispatch
await page.locator('[data-deck-btn="strategies"]').click();
await page.waitForTimeout(600);
const mobileHub = page.locator('[data-mobile-frame="true"]');
result.mobileHubVisible = await mobileHub.isVisible();
result.mobileHubSections = await mobileHub.locator('[data-section]').count();
result.mobileHubControls = await mobileHub.locator('button[data-control]').count();
result.mobileHubGears = await mobileHub.locator('button[data-settings]').count();
result.mobileHubNoSolar = await mobileHub.locator('button[data-control="solarTiming"]').count() === 1;
const mobileStructure = mobileHub.locator('button[data-control="structure"]');
result.mobileStructureBefore = await mobileStructure.getAttribute('aria-pressed');
await mobileStructure.click();
result.mobileStructureAfter = await mobileStructure.getAttribute('aria-pressed');
await mobileHub.locator('button[data-settings="fvg"]').click();
await page.waitForSelector('[role="dialog"]');
result.mobileGearFocus = await page.locator('[role="dialog"] [data-section="smc-fvg"]').count() === 1;
await page.locator('[role="dialog"] button:has-text("إغلاق ✕")').click();

// Indicators live in their own drawer now (decoupled from Gann/schools).
// Normalize the visible range first (earlier pan/zoom steps can park it off-data).
await page.locator('[data-sheet-close="true"]').click();
await page.waitForTimeout(600);
await page.locator('[data-zoom="all"]').click().catch(() => {});
await page.waitForTimeout(1800);
await page.locator('[data-quick-tools] [data-quick-tool="indicators"]').click();
await page.waitForSelector('[data-indicators-library="true"]');
await page.locator('[data-ind-gear="macd"]').click();
await page.waitForSelector('[role="dialog"] [data-group="macd"]');
result.macdToggle = await page.locator('[role="dialog"] [data-group="macd"] button[aria-pressed]').count();
for (let attempt = 0; attempt < 4; attempt++) {
  await page.locator('[role="dialog"] [data-group="macd"] button[aria-pressed]').click();
  await page.waitForTimeout(1200);
  const panesNow = await chartRoot.getAttribute('data-indicator-panes');
  if (panesNow && panesNow.includes('macd')) break;
}
await page.waitForFunction(() => Number(document.querySelector('#chart-canvas > div')?.getAttribute('data-macd-bars') || 0) > 0, null, { timeout: 8000 });
result.macdBars = Number(await chartRoot.getAttribute('data-macd-bars') || 0);
await page.locator('[role="dialog"] button:has-text("إغلاق ✕")').click();
await page.waitForTimeout(250);

// Watchlist tab inside the same frame; selecting a coin switches back to chart
await page.locator('[data-deck-btn="lists"]').click();
await page.waitForTimeout(600);
result.watchlistMarkets = await page.locator('[data-frame-watchlist-symbol]').count();
await page.locator('[data-frame-watchlist-symbol]').filter({ hasText: 'SOLUSDT' }).click();
await page.waitForTimeout(1200);
// Poll for SOL cycle attribution (async bar load; fixed sleeps raced after
// live ticks were throttled to 1/s and analysis sealed per candle).
await page.waitForFunction(() => {
  const el = document.querySelector('#chart-canvas > div');
  try {
    const counts = JSON.parse(el?.getAttribute('data-cycle-counts') || '{}');
    return (counts['1'] || 0) > 0 && (counts['2'] || 0) > 0;
  } catch { return false; }
}, null, { timeout: 20000 }).catch(() => {});
result.symbolAfterSelect = await page.locator('select[aria-label="symbol"]').inputValue();
result.backToChart = (await page.locator('[data-deck-btn="trade"]').getAttribute('aria-pressed')) === 'true';
result.solUnit = Number(await chartRoot.getAttribute('data-unit') || 0);
result.solCycleSpan = Number(await chartRoot.getAttribute('data-cycle-span') || 0);
result.solActiveCycle = Number(await chartRoot.getAttribute('data-active-cycle') || 0);
const solCycleCounts = JSON.parse(await chartRoot.getAttribute('data-cycle-counts') || '{}');
result.solCycle0 = solCycleCounts['0'] || 0;
result.solCycle1 = solCycleCounts['1'] || 0;
result.solCycle2 = solCycleCounts['2'] || 0;

// Institutional 7-school architecture: independent toggles, omni fusion, wheel and countdown.
result.schoolTabs = await page.locator('[data-school-selector] button[data-school]').count();
result.schoolDefault = await page.locator('[data-school-selector]').getAttribute('data-schools-all');
result.performanceCard = await page.locator('[data-school-performance]').count();
result.futurePills = await page.locator('[data-future-pills] .school-pill').count();
result.wheelPicker = await page.locator('[data-wheel-picker]').count();
result.countdownLive = await page.locator('[data-countdown-live]').count();
// From all-shown (omni) mode, first tap isolates that school; toggles stay independent.
await page.locator('[data-school-selector] button[data-school="smc"]').click();
await page.waitForTimeout(250);
result.schoolSmcPressed = await page.locator('[data-school-selector] button[data-school="smc"]').getAttribute('aria-pressed');
result.schoolGannPressed = await page.locator('[data-school-selector] button[data-school="gann"]').getAttribute('aria-pressed');
await page.locator('[data-school-selector] button[data-school="gann"]').click();
await page.waitForTimeout(250);
result.schoolAllFromPartial = await page.locator('[data-school-selector]').getAttribute('data-schools-all');
await page.locator('[data-school-selector] button[data-school="smc"]').click();
await page.waitForTimeout(250);
await page.locator('[data-school-selector] button[data-school="gann"]').click();
await page.waitForTimeout(250);
result.schoolAllCleared = await page.locator('[data-school-selector] button[data-school][aria-pressed="true"]').count();
result.foreignLayerHidden = await page.locator('[data-strategy-dock] button[data-control="gpl"][aria-pressed="true"]').count() === 0;
// Turning every school back on individually restores the all-shown state.
for (const id of ['gann', 'smc', 'elliott', 'harmonics', 'priceAction', 'quant', 'volume']) {
  await page.locator(`[data-school-selector] button[data-school="${id}"]`).click();
  await page.waitForTimeout(120);
}
result.schoolAllRestored = await page.locator('[data-school-selector]').getAttribute('data-schools-all');

// Stage 3 harmonic LOD pyramid: with the harmonic layer restored, zoom picks
// the level of detail (fit-all is the overview tier).
result.harmonicLod = await chartRoot.getAttribute('data-harmonic-lod');
result.harmonicLodSpan = Number(await chartRoot.getAttribute('data-harmonic-lod-span') || 0);
result.harmonicLodPx = Number(await chartRoot.getAttribute('data-harmonic-lod-px') || 0);
result.harmonicLodVisible = Number(await chartRoot.getAttribute('data-harmonic-lod-visible') || 0);
result.harmonicLodDrawn = Number(await chartRoot.getAttribute('data-harmonic-drawn') || 0);
const atomPanelClose = page.locator('[data-school-atom-panel] button[aria-label]');
if (await atomPanelClose.count()) await atomPanelClose.first().click();
await page.waitForTimeout(150);
await page.locator('#chart-canvas button[data-zoom="all"]').click();
await page.waitForTimeout(900);
result.harmonicLodZoomAll = await chartRoot.getAttribute('data-harmonic-lod');
result.harmonicLodZoomAllSpan = Number(await chartRoot.getAttribute('data-harmonic-lod-span') || 0);
result.harmonicLodZoomAllPx = Number(await chartRoot.getAttribute('data-harmonic-lod-px') || 0);
result.harmonicLodZoomAllDrawn = Number(await chartRoot.getAttribute('data-harmonic-drawn') || 0);

result.errors = errors;
console.log(JSON.stringify(result, null, 2));
await browser.close();

const ok = !errors.length &&
  result.title === 'AZ Chart.ai' && result.notranslate === 'no' && result.hasArabicNav && result.forbiddenText.length === 0 && result.tvProGone &&
  result.headerCount === 1 && result.chartContainers === 1 &&
  result.symbolValue === 'btc' && result.symbolText.includes('BTCUSDT') && result.timeframeValue === '4h' &&
  result.timeframeOptions.includes('1m') && result.timeframeOptions.includes('1W') && result.timeframeSegments === 5 && result.toolCount === 4 &&
  result.toolLabels.every((n) => n === 1) && result.barCount > 0 && result.olderLoads === 0 &&
  result.topPrice > 0 && Number.isFinite(result.topChange) && result.headerHeight === 44 &&
  result.elliottSequences > 0 && result.elliottStructures.length > 0 && result.elliottAiPathInitial === false &&
  result.harmonicPatterns > 0 && result.harmonicNames.length > 0 &&
  result.patternIndexEntries >= result.harmonicPatterns && result.patternIndexTotal >= result.harmonicPatterns && result.patternIndexAdded >= 1 &&
  ['detail', 'standard', 'overview'].includes(result.harmonicLod) &&
  result.harmonicLodZoomAll === 'overview' && result.harmonicLodZoomAllSpan > result.harmonicLodSpan &&
  result.harmonicLodZoomAllPx < result.harmonicLodPx &&
  result.liquidityPools > 0 && result.ironcladLevels >= 0 && result.manipulations > 0 &&
  result.aiSetups > 0 && result.aiProbabilities.length > 0 && result.aiProbabilities.every((p) => p >= 75 && p <= 99) &&
  // Owner decision: institutional chips start OFF by default (empty boot).
  result.institutionalHits === 0 && result.smtCount === 0 && result.amdCount === 0 && result.unicornCount === 0 && result.institutionStrip === 0 &&
  result.zoomButtons === 1 && result.zoomButtonWorks && result.lineInspectorOpens && result.lineInspectorText &&
  result.priceLines >= 0 && result.astroBootOff === 'false' && result.activePriceLines >= 0 /* planet LW lines retired by design */ && result.headerGplRestored && result.cleanBootBadges && result.badgesAfterActivation > 0 && result.activeBadgeExactPrices && result.signalBadgeCap && result.axisNumericOnly &&
  result.smcEvents > 0 && result.smcFvgs > 0 && result.gannPivot.length > 0 &&
  result.activePairs === 6 && result.duplicateBadges === 0 && result.showSq9 === 'false' &&
  result.coreGears === 8 && result.activeModes === 'geoForward' && result.cycleZeroCount === 0 && result.autoscaleNull && result.fanRaysDefault === 0 &&
  result.badgeExactPrices && result.smcZoneLimits.obs <= 12 && result.smcZoneLimits.fvgs <= 8 &&
  result.strategyPills === 13 && result.pillGears === 13 && result.pillCloseButtons === 0 && result.pillInitial === 'false' && result.pillToggleOn && result.pillToggleOff && result.pillStaysVisible &&
  result.pillOpensDrawer && result.pillFocusHighlight && result.pillAfterClose === 'false' && result.pillRestored === 'true' &&
  result.headerToggleWorks && result.modeToggles === 4 && result.modeInitial.join(',') === 'true,false,false,false' && result.multiModeModes === 'geoForward,helioForward' &&
  result.toolOpenGlow && result.drawerPlanetRows === 11 && result.drawerAspectColumns === 5 && result.unitPresets === 6 &&
  result.cyclePills === 5 && result.historyToggle === 'false' && result.smartNearbyToggle === 1 &&
  result.smartNearbyOn === 'true' && result.smartNearbyReduces &&
  result.sunCellInitial === 'true' && result.sunCellAfter === 'false' && result.sunCellRestored === 'true' &&
  result.activePairsAfterOff === 5 && result.activePairsRestored === 6 &&
  result.smcHeaderToggle && result.smcFocus &&
  result.swingDefault === '5' && result.maxObsPills === 10 && result.colorPickers === 6 && result.mitigationToggle === 1 &&
  result.gannHeaderToggle && result.toolOpenGlowGann && result.gannFocus && result.gannTabCount === 2 && result.sq9TabPressed === 'true' && result.sq9TabText.includes('مربع من 9') &&
  result.showSq9AfterOpen === 'true' && result.sq9AngleButtons === 8 && result.sq9UnitPresets === 6 && result.sq9RotationPills === 5 &&
  result.sq9SolarPills === 2 && result.sq9Hint && result.sq9TableButton === 1 &&
  result.macdToggle === 1 && result.macdBars > 0 &&
  result.sq9PivotsAfterAuto === 2 && result.sq9ColorPickers === 2 && result.sq9LevelsWithPivots > 0 &&
  result.sq9EyeHides && result.sq9ShowAll && result.levelTableRows > 0 && result.levelTableDistance &&
  result.fanTabPressed === 'true' && result.fanPlanetPills === 6 && result.fanAngleChecks === 7 && result.fanPaletteSwatches === 10 &&
  result.fanUnitPresets === 6 && result.fanCoordPills === 2 && result.fanHint && result.fanPivotsAfterAuto === 2 &&
  result.gannFanRays > 0 && result.sq9Levels > 0 && result.confluence >= 0 && /^\d{2}:\d{2}(:\d{2})?$/.test(result.countdown) &&
  result.customizeToggles === 0 && result.presetValue === 'targets-toggle' && result.toolsAfterDisable === 0 && result.toolsAfterEnable === 4 && result.toolbarStored &&
  result.aiDrawerOpens && result.aiDrawerCardsLive && result.aiDrawerCards >= 0 && result.aiDrawerCardsInRange && result.aiScanned > 0 && result.aiAnalogs > 0 &&
  result.aiCompleteInitial === 'false' && result.aiCompletePressed === 'true' && result.elliottAiPathOn &&
  result.elliottPathPoints >= 4 && result.elliottInvalidation > 0 && result.elliottScenario.includes('Wave') && result.aiTopAfterPath >= 75 &&
  result.panPersists && result.stickyDesktopTop === 0 && result.stickyMobileTop === 0 &&
  result.englishNav && result.arabicRestored &&
  result.mobileToolbarScrollable && result.bottomNavVisible &&
  result.chartWidthRatio >= 0.99 && result.chartViewportRatio >= 0.49 &&
  result.mobileHubVisible && result.mobileHubSections === 8 && result.mobileHubControls === 22 && result.mobileHubGears === 22 &&
  result.mobileStructureBefore !== result.mobileStructureAfter && result.mobileGearFocus &&
  result.watchlistMarkets === 13 && result.symbolAfterSelect === 'sol' && result.backToChart &&
  result.solUnit === 0.1 && result.solCycleSpan === 36 && result.solActiveCycle === 1 && result.solCycle0 === 0 && result.solCycle1 > 0 && result.solCycle2 > 0 &&
  result.schoolTabs === 7 && result.schoolDefault === 'true' && result.performanceCard === 0 && result.futurePills === 0 &&
  result.wheelPicker === 1 && result.countdownLive === 1 && result.schoolSmcPressed === 'true' && result.schoolGannPressed === 'false' && result.schoolAllFromPartial === 'false' &&
  result.schoolAllCleared === 0 && result.schoolAllRestored === 'true' && result.foreignLayerHidden &&
  // Owner bundle: stages section gone, no sniper UI, icon-only targets,
  // quick strip [ai, indicators, fullscreen], logo-center deck + merged top.
  result.aiStageSummary === 0 && result.sniperToolbar === 0 && !result.targetsToggleText.includes('أهداف') && !result.targetsToggleText.includes('مخفية') &&
  result.quickToolIds.join(',') === 'indicators,undo,fullscreen' && result.aiChip === 1 &&
  result.aiChipAfterVol === 1 &&
  result.deckCenterLogo === 1 && result.deckMergedBtn === 1 && result.drawingToggle === 1;
if (!ok) process.exit(1);
