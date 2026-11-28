import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { JSDOM } from 'jsdom';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const dom = new JSDOM(html, { runScripts: 'outside-only', pretendToBeVisual: true, url: 'http://localhost/' });
const { window } = dom;
window.GHANNAMO_LIVE = false;
const errors = [];
window.addEventListener('error', (e) => errors.push(String(e.error || e.message)));

for (const f of ['data/prices.js', 'data/binance.js', 'data/planets.js']) window.eval(fs.readFileSync(path.join(root, f), 'utf8'));

const ctx = new Proxy({}, {
  get(t, k) {
    if (k === 'canvas') return {};
    if (!(k in t)) t[k] = () => {};
    return t[k];
  },
  set(t, k, v) { t[k] = v; return true; },
});
window.HTMLCanvasElement.prototype.getContext = () => ctx;

const series = () => ({
  setData() {}, priceToCoordinate: () => 200, coordinateToPrice: () => 3500,
  priceScale: () => ({ applyOptions() {} }), applyOptions() {},
  createPriceLine: (o) => o, removePriceLine() {},
});
const chart = {
  addSeries: series,
  timeScale: () => ({
    timeToCoordinate: () => 300, coordinateToTime: () => '2026-11-20',
    subscribeVisibleLogicalRangeChange() {}, subscribeVisibleTimeRangeChange() {},
    fitContent() {}, applyOptions() {},
  }),
  applyOptions() {},
};
window.LightweightCharts = {
  ColorType: { Solid: 0 }, CrosshairMode: { Normal: 0 }, LineStyle: { Solid: 0, Dashed: 2 },
  CandlestickSeries: {}, HistogramSeries: {},
  createChart: () => chart,
};
window.ResizeObserver = class { observe() {} };

try {
  window.eval(fs.readFileSync(path.join(root, 'app.js'), 'utf8'));
} catch (e) { errors.push('BOOT: ' + e.message); }

const tools = [...window.document.querySelectorAll('.tool-toggle')];
const btnCount = tools.length;
for (const b of tools) b.click();
const allOn = tools.every((b) => b.getAttribute('aria-pressed') === 'true');
for (const b of tools) b.click();
const allOff = tools.every((b) => b.getAttribute('aria-pressed') === 'false');

// one more round with drawing active, plus timeframe and settings changes
for (const b of tools) b.click();
const wf = window.document.querySelector('[data-frame="1W"]');
if (wf) wf.click();
const mode = window.document.getElementById('frame-mode');
if (mode) { mode.value = 'helio'; mode.dispatchEvent(new window.Event('change')); }
const range = window.document.querySelector('#tool-settings input[type="range"]');
if (range) { range.value = String(Number(range.max)); range.dispatchEvent(new window.Event('input', { bubbles: true })); }

console.log(JSON.stringify({ btnCount, allOn, allOff, errors }, null, 2));
if (errors.length || !allOn || !allOff || btnCount !== 6) process.exit(1);
