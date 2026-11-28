import { chromium } from 'playwright';

const url = 'http://127.0.0.1:8080/index.html';
const browser = await chromium.launch({ headless: true });

const fakeTv = `window.TradingView={widget:function(cfg){
  var el=document.getElementById(cfg.container_id);
  el.innerHTML='<div id="tv-fake">TV '+cfg.symbol+' | '+cfg.interval+'</div>';
}};`;

async function newPage(extra = {}) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 950 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push('PAGE: ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push('CONSOLE: ' + m.text()); });
  await page.addInitScript(() => { window.GHANNAMO_LIVE = false; });
  if (extra.adapter) {
    await page.addInitScript(() => {
      window.GHANNAMO_TV_PRO_ADAPTER = {
        create: (o) => {
          document.getElementById(o.container).innerHTML = '<div id="tv-pro-fake">PRO ' + o.symbol + '</div>';
        },
      };
    });
  }
  await page.route('**/tv.js', (route) => route.fulfill({ contentType: 'application/javascript', body: fakeTv }));
  await page.goto(url, { waitUntil: 'load' });
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: 'load' });
  await page.waitForTimeout(900);
  return { page, errors };
}

const { page, errors } = await newPage();
const result = {};

result.modeButtons = await page.locator('#mode-switch button').count();
result.defaultMode = await page.locator('#mode-switch button.active').getAttribute('data-mode');

// TradingView widget mode
await page.locator('#mode-switch button[data-mode="tv-widget"]').click();
await page.waitForSelector('#tv-fake', { timeout: 8000 });
result.widgetText = (await page.locator('#tv-fake').innerText()).trim();
result.widgetHash = await page.evaluate(() => location.hash.includes('mode=tv-widget'));
result.chartHiddenInWidget = await page.locator('#chart').evaluate((e) => e.hidden);

// Pro mode fallback when no license
await page.locator('#mode-switch button[data-mode="tv-pro"]').click();
await page.waitForSelector('.pro-lock');
result.proLocked = (await page.locator('.pro-lock').innerText()).includes('Charting Library');
await page.locator('#pro-fallback').click();
await page.waitForSelector('#tv-fake', { timeout: 8000 });
result.proFallbackWorks = await page.locator('#mode-switch button.active').getAttribute('data-mode') === 'tv-widget';

// Back to Ghannamo and draw a real trendline
await page.locator('#mode-switch button[data-mode="ghannamo"]').click();
await page.waitForTimeout(300);
result.chartVisibleAgain = !(await page.locator('#chart').evaluate((e) => e.hidden));
const box = await page.locator('#chart-wrap').boundingBox();
const offsets = { trendline: [180, 180, 420, 300], horizontal: [200, 220, 380, 225], vertical: [260, 160, 266, 320], fib: [220, 260, 460, 340] };
for (const [tool, [x1, y1, x2, y2]] of Object.entries(offsets)) {
  await page.locator(`#drawing-tools button[data-draw="${tool}"]`).click();
  await page.mouse.move(box.x + x1, box.y + y1);
  await page.mouse.down();
  await page.mouse.move(box.x + x2, box.y + y2, { steps: 5 });
  await page.mouse.up();
  await page.waitForTimeout(120);
}
result.manualDrawings = await page.locator('#drawings-list .drawing-item').count();
result.drawingLabels = (await page.locator('#drawings-list .drawing-item span').allInnerTexts()).map((s) => s.trim());

// Smart auto mode: manual drawings + no layers -> TradingView
await page.locator('#auto-mode').click();
await page.waitForTimeout(200);
result.autoPicked = await page.locator('#mode-switch button.active').getAttribute('data-mode');

// Smart link: widget mode keeps a Ghannamo context bridge and live header.
result.bridgeVisible = !(await page.locator('#widget-bridge').evaluate((e) => e.hidden));
result.bridgeContext = (await page.locator('#bridge-context').innerText()).trim();
result.bridgeOpenUrl = await page.locator('#bridge-open-tv').getAttribute('data-url');
result.busSnapshot = await page.evaluate(() => {
  const s = window.GHANNAMO_BUS.snapshot();
  return { mode: s.mode, symbol: s.symbol, frame: s.frame, drawings: s.drawings.length };
});
await page.locator('#bridge-apply').click();
await page.waitForTimeout(300);
result.applyBackMode = await page.locator('#mode-switch button.active').getAttribute('data-mode');
result.aiAfterBridge = await page.locator('#ai-draw').getAttribute('aria-pressed');

// Named Gann templates + absolute per-planet aspect engine.
result.templateCount = await page.locator('#template-pills button').count();
await page.locator('#template-pills button[data-template="square-rev"]').click();
await page.waitForTimeout(250);
result.templateCfg = await page.evaluate(() => {
  const g = JSON.parse(localStorage.getItem('ghannamo-cfg-v1') || '{}').gpl || {};
  return { template: g.template, direction: g.direction, aspects: g.aspects };
});
result.aspectCount = await page.evaluate(() => window.GHANNAMO_BUS.snapshot().aspects.length);
result.firstAspectLabel = await page.evaluate(() => (window.GHANNAMO_BUS.snapshot().aspects[0] || {}).label || '');
await page.evaluate(() => window.GHANNAMO_BUS.showAspect(0));
result.aspectPopup = await page.locator('#angle-info').isVisible();
result.aspectPopupText = (await page.locator('#angle-info').innerText()).includes('الزاوية');

result.errors = errors;
await page.close();

// Pro adapter path when a licensed adapter is injected
const pro = await newPage({ adapter: true });
await pro.page.locator('#mode-switch button[data-mode="tv-pro"]').click();
await pro.page.waitForSelector('#tv-pro-fake', { timeout: 5000 });
result.proAdapterWorks = (await pro.page.locator('#tv-pro-fake').innerText()).includes('PRO');
result.proErrors = pro.errors;
await pro.page.close();

console.log(JSON.stringify(result, null, 2));
await browser.close();
if (errors.length || pro.errors.length || result.templateCount < 5 || !result.bridgeVisible ||
    result.applyBackMode !== 'ghannamo' || !result.aspectPopup || result.aspectCount < 1) process.exit(1);
