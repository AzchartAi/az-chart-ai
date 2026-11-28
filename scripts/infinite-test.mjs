import { chromium } from 'playwright';

const url = 'http://127.0.0.1:8080/app-next/terminal/';
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 950 } });
const errors = [];
page.on('pageerror', (e) => errors.push('PAGE: ' + e.message + '\n' + (e.stack || '')));
page.on('console', (m) => { if (m.type() === 'error') errors.push('CONSOLE: ' + m.text()); });

await page.addInitScript(() => {
  window.GHANNAMO_LIVE = true;
  class DummyWebSocket {
    constructor() {
      this.readyState = 0;
      setTimeout(() => { this.readyState = 1; this.onopen?.(); }, 0);
    }
    addEventListener() {}
    removeEventListener() {}
    send() {}
    close() { this.readyState = 3; }
  }
  window.WebSocket = DummyWebSocket;
});

const step = 4 * 60 * 60 * 1000;
const requests = [];
await page.route('**/api/v3/klines*', async (route) => {
  const u = new URL(route.request().url());
  const limit = Math.min(Number(u.searchParams.get('limit') || 1000), 1000);
  const endTimeParam = u.searchParams.get('endTime');
  const now = Date.now();
  const end = endTimeParam ? Number(endTimeParam) * 1000 : now - (now % step);
  requests.push({ endTime: endTimeParam ? Number(endTimeParam) : null, limit });
  const rows = [];
  const base = 60000 + Math.floor(end / step) * 137;
  for (let i = limit - 1; i >= 0; i -= 1) {
    const t = end - i * step;
    const o = base + Math.sin(t / 1e7) * 2000 + i * 3;
    const h = o + 800;
    const l = o - 500;
    const c = o + 200;
    rows.push([t, String(o), String(h), String(l), String(c), String(100), t + step - 1, '0', 0, '0', '0', '0']);
  }
  await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(rows) });
});

await page.goto(url, { waitUntil: 'load' });
await page.waitForFunction(() => Number(document.querySelector('#chart-canvas > div')?.getAttribute('data-bar-count') || 0) > 0, null, { timeout: 15000 });
await page.waitForTimeout(3500);

const root = page.locator('#chart-canvas > div').first();
const result = {};
result.initialBars = Number(await root.getAttribute('data-bar-count') || 0);
result.initialOlderLoads = Number(await root.getAttribute('data-older-loads') || 0);
result.initialRequests = requests.length;
result.initialVisibleFrom = Number(await root.getAttribute('data-visible-from') || 0);

const box = await page.locator('#chart-canvas').boundingBox();
await page.mouse.move(box.x + box.width * 0.62, box.y + box.height * 0.5);
for (let i = 0; i < 4; i += 1) {
  await page.mouse.move(box.x + box.width * 0.18, box.y + box.height * 0.5);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.82, box.y + box.height * 0.5, { steps: 12 });
  await page.mouse.up();
  await page.waitForTimeout(600);
}
await page.waitForTimeout(1800);

result.finalVisibleFrom = Number(await root.getAttribute('data-visible-from') || 0);
result.finalBars = Number(await root.getAttribute('data-bar-count') || 0);
result.finalOlderLoads = Number(await root.getAttribute('data-older-loads') || 0);
result.requests = requests;
result.errors = errors;

console.log(JSON.stringify(result, null, 2));
await browser.close();

const ok = !errors.length &&
  result.initialBars >= 1000 &&
  result.initialOlderLoads >= 1 &&
  result.finalOlderLoads > result.initialOlderLoads &&
  result.finalBars > result.initialBars &&
  requests.some((r) => r.endTime !== null) &&
  requests.every((r) => r.limit === 1000);
if (!ok) process.exit(1);
