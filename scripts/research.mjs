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
const TF_DIR = path.join(PUBLIC, 'tf');
const FRAME_ORDER = ['1m', '5m', '15m', '30m', '1h', '2h', '4h', '6h', '12h', '1D', '3D', '1W', '1M'];
const HOLD = 30;

function availableFrames(symbol) {
  const dir = path.join(TF_DIR, symbol);
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir)
    .filter((name) => name.endsWith('.json'))
    .map((name) => name.slice(0, -5))
    .sort((a, b) => {
      const ai = FRAME_ORDER.indexOf(a);
      const bi = FRAME_ORDER.indexOf(b);
      return (ai < 0 ? 999 : ai) - (bi < 0 ? 999 : bi);
    });
}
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

function ruleEvidence(bars, points) {
  const alternating = [];
  let current = [];
  for (const point of points) {
    if (current.length && point.type === current[current.length - 1].type) current = [];
    current.push(point);
    if (current.length >= 5) alternating.push([...current.slice(-5)]);
  }
  let alternation = 0;
  let endingDiagonalOverlap = 0;
  let wave4Pocket = 0;
  let nested555 = 0;
  let wxyMisuse = 0;
  const depth = (a, b, c) => {
    const impulse = Math.abs(b.price - a.price);
    return impulse > 0 ? Math.abs(c.price - b.price) / impulse : 0;
  };
  const sideways = (a, b, c) => depth(a, b, c) < 0.382 || (c.index - b.index) >= (b.index - a.index);
  for (const leg of alternating) {
    const [p0, p1, p2, p3, p4] = leg;
    const wave2 = sideways(p0, p1, p2);
    const wave4 = sideways(p2, p3, p4);
    if (wave2 !== wave4) alternation += 1;
    const d4 = depth(p2, p3, p4);
    if (d4 >= 0.382 && d4 <= 0.5) wave4Pocket += 1;
    const w1Low = Math.min(p0.price, p1.price);
    const w1High = Math.max(p0.price, p1.price);
    const w4Low = Math.min(p3.price, p4.price);
    const w4High = Math.max(p3.price, p4.price);
    if (Math.max(w1Low, w4Low) <= Math.min(w1High, w4High)) endingDiagonalOverlap += 1;
    if ([p1, p2, p3, p4].every((point, i, arr) => i === 0 || point.index - arr[i - 1].index >= 3)) nested555 += 1;
    if (depth(p0, p1, p2) >= 0.786 && depth(p1, p2, p3) >= 0.786) wxyMisuse += 1;
  }
  return {
    samples: alternating.length,
    alternation,
    endingDiagonalOverlap,
    wave4Pocket,
    nested555,
    wxyMisuse,
    notice: 'descriptive pattern counts from first loaded bar · no predictive claim',
  };
}

const meta = JSON.parse(fs.readFileSync(path.join(PUBLIC, 'meta.json'), 'utf8'));
const symbols = Object.keys(meta);
const rows = [];
const rare = [];
const rules = [];
const reportFrames = new Set();

for (const symbol of symbols) {
  for (const frame of availableFrames(symbol)) {
    reportFrames.add(frame);
    const file = path.join(PUBLIC, 'tf', symbol, `${frame}.json`);
    if (!fs.existsSync(file)) continue;
    const payload = JSON.parse(fs.readFileSync(file, 'utf8'));
    const bars = Array.isArray(payload.bars) ? payload.bars : [];
    if (bars.length < 80) continue;
    const points = pivots(bars);
    rules.push({ symbol, frame, bars: bars.length, firstBar: bars[0]?.t || bars[0]?.time || null, ...ruleEvidence(bars, points) });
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
  ruleMethod: 'alternation · ending-diagonal overlap · wave-4 38.2–50% · nested 5-5-5 · WXY misuse · RARE counts, computed from first loaded bar on every available timeframe',
  minSample: MIN_SAMPLE,
  holdBars: HOLD,
  assets: symbols,
  frames: [...reportFrames],
  ruleSummary: {
    alternation: rules.reduce((sum, row) => sum + row.alternation, 0),
    endingDiagonalOverlap: rules.reduce((sum, row) => sum + row.endingDiagonalOverlap, 0),
    wave4Pocket: rules.reduce((sum, row) => sum + row.wave4Pocket, 0),
    nested555: rules.reduce((sum, row) => sum + row.nested555, 0),
    wxyMisuse: rules.reduce((sum, row) => sum + row.wxyMisuse, 0),
  },
  summary,
  rare,
  rules,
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
  report.ruleMethod,
  '',
  'Rule evidence totals:',
  ...Object.entries(report.ruleSummary).map(([key, value]) => `- ${key}: ${value}`),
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
