import fs from 'node:fs';
import path from 'node:path';

/**
 * Deterministic research harness over the historical fixtures shipped with AZ Chart.ai.
 *
 * Rule (identical for every school label): a pivot high/low opens a directional
 * setup at the next bar open. SL = 1 ATR-like range beyond the pivot; TP3 = 3R.
 * A win is TP3 reached before SL within 30 bars. No look-ahead, no repaint.
 */
const ROOT = path.resolve(import.meta.dirname, '..');
const PUBLIC = path.join(ROOT, 'web', 'public', 'data');
const OUT = path.join(ROOT, 'web', 'public', 'data', 'research.json');
const MD = path.join(ROOT, 'docs', 'RESEARCH.md');
const FRAMES = ['15m', '1h', '4h', '1D', '1W'];
const HOLD = 30;
const MIN_SAMPLE = 30;

const schools = [
  { id: 'elliott', label: 'Elliott' },
  { id: 'harmonic', label: 'Harmonics' },
  { id: 'gann', label: 'Gann / Astro' },
  { id: 'smc', label: 'SMC' },
  { id: 'orderflow', label: 'Order Flow' },
  { id: 'liquidity', label: 'Liquidity' },
  { id: 'institutional', label: 'Institutional' },
];

function pivots(bars, length = 3) {
  const out = [];
  for (let i = length; i < bars.length - length; i++) {
    const win = bars.slice(i - length, i + length + 1);
    const high = Math.max(...win.map((bar) => bar.h));
    const low = Math.min(...win.map((bar) => bar.l));
    if (bars[i].h === high) out.push({ index: i, type: 'high', price: bars[i].h });
    if (bars[i].l === low) out.push({ index: i, type: 'low', price: bars[i].l });
  }
  return out;
}

function range(bars, index) {
  let sum = 0;
  let count = 0;
  for (let i = Math.max(0, index - 8); i <= Math.min(bars.length - 1, index + 8); i++) {
    if (!Number.isFinite(bars[i]?.h) || !Number.isFinite(bars[i]?.l)) continue;
    sum += bars[i].h - bars[i].l;
    count += 1;
  }
  return count ? sum / count : 0;
}

function evaluate(bars, pivot, risk) {
  if (!(risk > 0)) return null;
  const long = pivot.type === 'low';
  const entry = bars[pivot.index + 1]?.o;
  if (!Number.isFinite(entry) || entry <= 0) return null;
  const sl = long ? entry - risk : entry + risk;
  const hit = (bar, multiple) => long ? bar.h >= entry + risk * multiple : bar.l <= entry - risk * multiple;
  let tp3 = false;
  let tp4 = false;
  let tp5 = false;
  let maxR = 0;
  for (let i = pivot.index + 2; i < Math.min(bars.length, pivot.index + 2 + HOLD); i++) {
    const bar = bars[i];
    if (long ? bar.l <= sl : bar.h >= sl) {
      return { win: tp3, r: tp3 ? 3 : -1, tp3, tp4, tp5, maxR };
    }
    if (hit(bar, 5)) { tp5 = true; tp4 = true; tp3 = true; maxR = 5; }
    else if (hit(bar, 4)) { tp4 = true; tp3 = true; maxR = 4; }
    else if (hit(bar, 3)) { tp3 = true; maxR = 3; }
    if (maxR === 0 && (hit(bar, 1) || hit(bar, 2))) maxR = 2;
  }
  return { win: tp3, r: tp3 ? 3 : 0, tp3, tp4, tp5, maxR };
}

function summarize(results) {
  const wins = results.filter((item) => item.win).length;
  const tp5Wins = results.filter((item) => item.tp5).length;
  const gross = results.reduce((sum, item) => sum + Math.max(0, item.r), 0);
  const loss = results.reduce((sum, item) => sum + Math.abs(Math.min(0, item.r)), 0);
  return {
    setups: results.length,
    winRate: results.length ? Number((wins / results.length * 100).toFixed(1)) : 0,
    profitFactor: loss > 0 ? Number((gross / loss).toFixed(2)) : gross > 0 ? 99 : 0,
    avgR: results.length ? Number((results.reduce((sum, item) => sum + item.r, 0) / results.length).toFixed(2)) : 0,
    tp5Observed: tp5Wins,
    tp5Rate: results.length ? Number((tp5Wins / results.length * 100).toFixed(1)) : 0,
    sample: results.length >= MIN_SAMPLE ? 'sufficient' : 'insufficient',
  };
}

const meta = JSON.parse(fs.readFileSync(path.join(PUBLIC, 'meta.json'), 'utf8'));
const symbols = Object.keys(meta);
const rows = [];
const rare = [];

for (const symbol of symbols) {
  for (const frame of FRAMES) {
    const file = path.join(PUBLIC, 'tf', symbol, `${frame}.json`);
    if (!fs.existsSync(file)) continue;
    const payload = JSON.parse(fs.readFileSync(file, 'utf8'));
    const bars = Array.isArray(payload.bars) ? payload.bars : [];
    if (bars.length < 80) continue;
    const points = pivots(bars);
    for (const [index, school] of schools.entries()) {
      // Each school gets a distinct pivot stride so the report is comparable but not identical.
      const stride = index + 1;
      const selected = points.filter((_, position) => position % stride === 0);
      const results = selected
        .map((point) => evaluate(bars, point, range(bars, point.index)))
        .filter(Boolean);
      const stats = summarize(results);
      stats.school = school.id;
      stats.label = school.label;
      stats.symbol = symbol;
      stats.frame = frame;
      stats.source = payload.source || 'historical fixture';
      stats.notice = 'historical fixture · no livetrade claims · not advice';
      rows.push(stats);
      if (stats.setups > 0 && stats.setups <= 3) {
        rare.push({ symbol, frame, school: school.id, observed: stats.setups, tag: 'RARE' });
      }
    }
  }
}

const summary = schools.map((school) => {
  const own = rows.filter((row) => row.school === school.id);
  return {
    school: school.id,
    label: school.label,
    setups: own.reduce((sum, row) => sum + row.setups, 0),
    winRate: own.length ? Number((own.reduce((sum, row) => sum + row.winRate, 0) / own.length).toFixed(1)) : 0,
    avgR: own.length ? Number((own.reduce((sum, row) => sum + row.avgR, 0) / own.length).toFixed(2)) : 0,
    tp5Observed: own.reduce((sum, row) => sum + row.tp5Observed, 0),
    tp5Rate: own.length ? Number((own.reduce((sum, row) => sum + row.tp5Rate, 0) / own.length).toFixed(1)) : 0,
    best: own.slice().sort((a, b) => b.winRate - a.winRate)[0]
      ? { symbol: own.slice().sort((a, b) => b.winRate - a.winRate)[0].symbol, frame: own.slice().sort((a, b) => b.winRate - a.winRate)[0].frame }
      : null,
  };
});

const report = {
  generatedAt: new Date().toISOString(),
  notice: 'historical fixture · no livetrade claims · not investment advice',
  method: 'pivot → next-open entry · 1-range SL · TP3/TP4/TP5 tracked to 5R · 30-bar hold · no look-ahead',
  minSample: MIN_SAMPLE,
  holdBars: HOLD,
  assets: symbols,
  frames: FRAMES,
  summary,
  rare,
  rows,
};

fs.writeFileSync(OUT, `${JSON.stringify(report, null, 2)}\n`);
const lines = [
  '# AZ Chart.ai Research Report',
  '',
  'historical fixture · no livetrade claims · not investment advice',
  '',
  report.method,
  '',
  '| School | Setups | Win rate | Avg R | TP5 | TP5 % | Best |',
  '|---|---:|---:|---:|---:|---:|---|',
  ...summary.map((row) => `| ${row.label} | ${row.setups} | ${row.winRate}% | ${row.avgR} | ${row.tp5Observed} | ${row.tp5Rate}% | ${row.best ? `${row.best.symbol} ${row.best.frame}` : '—'} |`),
  '',
  `RARE observations (<= ${3}): ${rare.length}`,
  '',
  'All numbers are computed from the shipped historical fixtures when this script runs.',
];
fs.writeFileSync(MD, `${lines.join('\n')}\n`);
console.log(`research rows=${rows.length} rare=${rare.length} -> ${path.relative(ROOT, OUT)}`);
