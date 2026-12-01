import fs from 'node:fs';
import path from 'node:path';

/**
 * Generates clearly-labelled historical fixtures for forex / US stocks.
 * These are NOT live prices and are never routed to Binance sockets.
 */
const ROOT = path.resolve(import.meta.dirname, '..');
const PUBLIC = path.join(ROOT, 'web', 'public', 'data');
const FRAMES = ['1m', '5m', '15m', '30m', '1h', '4h', '1D', '1W'];

const ASSETS = [
  { key: 'eurusd', symbol: 'EURUSD', label: 'يورو / دولار', code: 'EURUSD', last: 1.0842, unit: 0.0001, assetClass: 'Forex' },
  { key: 'gbpusd', symbol: 'GBPUSD', label: 'جنيه / دولار', code: 'GBPUSD', last: 1.2941, unit: 0.0001, assetClass: 'Forex' },
  { key: 'usdjpy', symbol: 'USDJPY', label: 'دولار / ين', code: 'USDJPY', last: 152.36, unit: 0.01, assetClass: 'Forex' },
  { key: 'aapl', symbol: 'AAPL', label: 'أبل', code: 'AAPL', last: 228.4, unit: 1, assetClass: 'US Stocks' },
  { key: 'nvda', symbol: 'NVDA', label: 'إنفيديا', code: 'NVDA', last: 132.8, unit: 1, assetClass: 'US Stocks' },
  { key: 'tsla', symbol: 'TSLA', label: 'تسلا', code: 'TSLA', last: 248.6, unit: 1, assetClass: 'US Stocks' },
];

const FRAME_SECONDS = { '1m': 60, '5m': 300, '15m': 900, '30m': 1800, '1h': 3600, '4h': 14400, '1D': 86400, '1W': 604800 };
const DAYS = 366;

function rng(seed) {
  let x = seed >>> 0;
  return () => {
    x = (x * 1664525 + 1013904223) >>> 0;
    return x / 4294967296;
  };
}

function makeBars(asset, frame, index) {
  const random = rng(9000 + index * 7919 + FRAME_SECONDS[frame]);
  const step = FRAME_SECONDS[frame];
  const count = Math.min(1200, Math.max(220, Math.floor(DAYS * 86400 / step / 2)));
  const end = Math.floor(Date.now() / 1000 / step) * step;
  let price = asset.last;
  const bars = [];
  for (let i = count - 1; i >= 0; i--) {
    const ts = end - i * step;
    const drift = Math.sin((count - i) / (frame === '1D' ? 26 : 60)) * 0.0016;
    const noise = (random() - 0.5) * (frame === '1D' ? 0.012 : 0.004);
    const open = price;
    price = Math.max(0.0001, price * (1 + drift + noise));
    const high = Math.max(open, price) * (1 + random() * 0.0025);
    const low = Math.min(open, price) * (1 - random() * 0.0025);
    bars.push({
      t: new Date(ts * 1000).toISOString().slice(0, 16),
      ts,
      o: Number(open.toFixed(6)),
      h: Number(high.toFixed(6)),
      l: Number(low.toFixed(6)),
      c: Number(price.toFixed(6)),
      v: Math.floor(100 + random() * 900),
    });
  }
  return bars;
}

const meta = JSON.parse(fs.readFileSync(path.join(PUBLIC, 'meta.json'), 'utf8'));
const binance = JSON.parse(fs.readFileSync(path.join(PUBLIC, 'binance.json'), 'utf8'));

for (const [index, asset] of ASSETS.entries()) {
  meta[asset.key] = {
    symbol: asset.symbol,
    label: asset.label,
    code: asset.code,
    last: asset.last,
    unit: asset.unit,
    count: DAYS,
    from: new Date(Date.now() - DAYS * 86400000).toISOString().slice(0, 10),
    to: new Date().toISOString().slice(0, 10),
    source: 'Indicative · historical fixture',
    assetClass: asset.assetClass,
    tradableSpot: false,
    live: false,
  };
  const dir = path.join(PUBLIC, 'tf', asset.key);
  fs.mkdirSync(dir, { recursive: true });
  const dailyBars = makeBars(asset, '1D', index);
  binance[asset.key] = dailyBars.map((bar) => ({ ...bar, t: bar.t.slice(0, 10) }));
  for (const frame of FRAMES) {
    const bars = frame === '1D' ? dailyBars : makeBars(asset, frame, index);
    fs.writeFileSync(path.join(dir, `${frame}.json`), JSON.stringify({
      source: 'Indicative · historical fixture · not live',
      frame,
      count: bars.length,
      from: bars[0]?.t,
      to: bars[bars.length - 1]?.t,
      bars,
    }));
  }
}

fs.writeFileSync(path.join(PUBLIC, 'meta.json'), `${JSON.stringify(meta)}\n`);
fs.writeFileSync(path.join(PUBLIC, 'binance.json'), `${JSON.stringify(binance)}\n`);
console.log(`Generated ${ASSETS.length} indicative fixtures across ${FRAMES.length} frames.`);
