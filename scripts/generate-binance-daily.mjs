import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const SYMBOLS = [
  { key: 'btc', symbol: 'BTCUSDT', label: 'بيتكوين', code: 'BTCUSDT', unit: 100 },
  { key: 'eth', symbol: 'ETHUSDT', label: 'إيثيريوم', code: 'ETHUSDT', unit: 10 },
  { key: 'sol', symbol: 'SOLUSDT', label: 'سولانا', code: 'SOLUSDT', unit: 0.1 },
];

const prices = {};
const meta = {};

for (const s of SYMBOLS) {
  const file = path.join(ROOT, 'data', 'tf', s.key, '1h.json');
  const json = JSON.parse(fs.readFileSync(file, 'utf8'));
  const byDay = new Map();
  for (const b of json.bars) {
    const day = String(b.t).slice(0, 10);
    const row = byDay.get(day) || { t: day, ts: b.ts, o: b.o, h: b.h, l: b.l, c: b.c, v: b.v };
    row.h = Math.max(row.h, b.h);
    row.l = Math.min(row.l, b.l);
    row.c = b.c;
    row.v += b.v;
    byDay.set(day, row);
  }
  const bars = [...byDay.values()].sort((a, b) => a.t.localeCompare(b.t));
  const last = bars[bars.length - 1];
  prices[s.key] = bars;
  meta[s.key] = {
    symbol: s.symbol,
    label: s.label,
    code: s.code,
    last: last.c,
    unit: s.unit,
    count: bars.length,
    from: bars[0].t,
    to: last.t,
    source: 'Binance',
  };
  console.log(`${s.key}: ${bars.length} daily bars (${bars[0].t} → ${last.t})`);
}

const out = `// Generated from Binance 1h klines — crypto-only daily series.\nwindow.GC_BINANCE_DAILY = ${JSON.stringify(prices)};\nwindow.GC_BINANCE_META = ${JSON.stringify(meta)};\n`;
fs.writeFileSync(path.join(ROOT, 'data', 'binance.js'), out);
console.log('Wrote data/binance.js');
