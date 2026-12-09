#!/usr/bin/env node
/**
 * Point-in-time backtest of staged harmonic forecasting.
 * For archived patterns (BTC/ETH/SOL, 4h+1D), at each stage anchor
 * (A=XA done, B=XAB, C=XABC, D=complete) we check whether price reaches the
 * projected TP1 before SL within 300 bars. Forming projections come from the
 * app's own detectFormingHarmonics run on truncated bars (no future leak for
 * geometry). Outputs forecast-stats.json consumed by the chart.
 *
 * Run: node scripts/measure-harmonic-forecast.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const webRoot = path.join(root, 'web');
const require = createRequire(path.join(webRoot, 'package.json'));
const ts = require('typescript');

function loadTsModule(file) {
  const source = fs.readFileSync(file, 'utf8');
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
    fileName: file,
  });
  const mod = { exports: {} };
  new Function('module', 'exports', 'require', outputText)(mod, mod.exports, () => ({}));
  return mod.exports;
}

const { detectFormingHarmonics, HARMONIC_PATTERN_NAMES } = loadTsModule(path.join(webRoot, 'src', 'lib', 'harmonics.ts'));
const { findSwings } = loadTsModule(path.join(webRoot, 'src', 'lib', 'smc.ts'));

const cfg = {
  enabled: true, tolerancePct: 5, maxPatterns: 12, showPrz: true, fullHistory: true,
  patterns: Object.fromEntries(HARMONIC_PATTERN_NAMES.map((n) => [n, true])),
};
const FRAMES = { '4h': { interval: '4h', stepSec: 14400, cap: 40000 }, '1D': { interval: '1d', stepSec: 86400, cap: 12000 } };
const SYMBOLS = ['btc', 'eth', 'sol'];
const MAX_SAMPLE = 250;
const HORIZON = 300;

async function fetchKlines(code, interval, endTime) {
  const url = `https://data-api.binance.vision/api/v3/klines?symbol=${code}&interval=${interval}&limit=1000&endTime=${endTime}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`vision ${res.status}`);
  const rows = await res.json();
  return (Array.isArray(rows) ? rows : []).map((r) => ({
    t: new Date(Number(r[0])).toISOString().slice(0, 10),
    ts: Math.floor(Number(r[0]) / 1000),
    o: Number(r[1]), h: Number(r[2]), l: Number(r[3]), c: Number(r[4]), v: Number(r[5]),
  }));
}

async function fetchHistory(symbol, frame) {
  const spec = FRAMES[frame];
  const code = `${symbol.toUpperCase()}USDT`;
  const byTs = new Map();
  let cursor = null;
  while (byTs.size < spec.cap) {
    const ends = Array.from({ length: 12 }, (_, i) => {
      const base = cursor == null ? Date.now() : cursor * 1000 - 1;
      return base - i * 1000 * spec.stepSec * 1000;
    });
    const chunks = await Promise.all(ends.map((e) => fetchKlines(code, spec.interval, e).catch(() => [])));
    let added = 0; let minTs = Infinity; let inception = false;
    for (const chunk of chunks) {
      if (chunk.length > 0 && chunk.length < 1000) inception = true;
      for (const bar of chunk) {
        if (!byTs.has(bar.ts)) { byTs.set(bar.ts, bar); added++; }
        if (bar.ts < minTs) minTs = bar.ts;
      }
    }
    if (!added) break;
    cursor = minTs;
    if (inception) break;
  }
  return [...byTs.values()].sort((a, b) => a.ts - b.ts);
}

function outcome(bars, anchorIdx, direction, tp1, sl) {
  const bull = direction === 'bull';
  const end = Math.min(bars.length - 1, anchorIdx + HORIZON);
  for (let i = anchorIdx + 1; i <= end; i++) {
    const bar = bars[i];
    if (bull) {
      if (bar.h >= tp1) return 'tp';
      if (bar.l <= sl) return 'sl';
    } else {
      if (bar.l <= tp1) return 'tp';
      if (bar.h >= sl) return 'sl';
    }
  }
  return 'none';
}

const stats = new Map();
const bump = (key, hit, detected = true) => {
  const cur = stats.get(key) || { n: 0, hits: 0, detected: 0, total: 0 };
  cur.total += 1;
  if (detected) cur.detected += 1;
  if (hit != null) { cur.n += 1; if (hit) cur.hits += 1; }
  stats.set(key, cur);
};

for (const symbol of SYMBOLS) {
  for (const frame of Object.keys(FRAMES)) {
    const archPath = path.join(webRoot, 'public', 'data', 'harmonics', symbol, `${frame}.json`);
    if (!fs.existsSync(archPath)) continue;
    const archive = JSON.parse(fs.readFileSync(archPath, 'utf8'));
    let rows = archive.patterns || [];
    if (rows.length > MAX_SAMPLE) {
      const stride = Math.ceil(rows.length / MAX_SAMPLE);
      rows = rows.filter((_, i) => i % stride === 0);
    }
    const bars = await fetchHistory(symbol, frame);
    if (bars.length < 100) { console.log(`${symbol}/${frame}: no bars`); continue; }
    const idxByTs = new Map(bars.map((b, i) => [b.ts, i]));
    const swingCache = new Map();
    const swingsUpTo = (idx) => {
      const key = Math.floor(idx / 50);
      if (!swingCache.has(key)) {
        const slice = bars.slice(0, Math.min(bars.length, idx + 16));
        swingCache.set(key, { slice, swings: findSwings(slice, 5) });
      }
      return swingCache.get(key);
    };
    let checked = { XA: 0, XAB: 0, XABC: 0, D: 0 };
    for (const row of rows) {
      const t = row.times || {};
      const p = row.prices || {};
      const bull = row.direction === 'bull';
      const dir = bull ? 'bull' : 'bear';
      const sign = bull ? 1 : -1;
      // XA stage: continuation after A.
      const aIdx = idxByTs.get(t.A);
      if (aIdx != null && Number.isFinite(p.X) && Number.isFinite(p.A)) {
        const xa = Math.abs(p.A - p.X);
        if (xa > 0) {
          const entry = p.A;
          const hit = outcome(bars, aIdx, dir, entry + sign * xa * 0.618, entry - sign * xa * 0.5) === 'tp';
          bump('overall|XA', hit); bump(`${row.name}|XA`, hit); checked.XA++;
        }
      }
      // XAB / XABC stages via point-in-time forming detection.
      for (const [stage, tKey] of [['XAB', t.B], ['XABC', t.C]]) {
        const anchorIdx = idxByTs.get(tKey);
        if (anchorIdx == null) continue;
        const { slice, swings } = swingsUpTo(anchorIdx);
        const forming = detectFormingHarmonics(slice, swings, cfg);
        const cand = forming.find((f) => f.name === row.name && f.stage === stage && f.direction === dir);
        if (!cand) { bump('overall|' + stage, null, false); bump(`${row.name}|${stage}`, null, false); continue; }
        const hit = outcome(bars, anchorIdx, dir, cand.tp1, cand.sl) === 'tp';
        bump('overall|' + stage, hit); bump(`${row.name}|${stage}`, hit); checked[stage]++;
      }
      // D stage: completed pattern levels.
      const dIdx = idxByTs.get(t.D);
      if (dIdx != null && Number.isFinite(row.tp1) && Number.isFinite(row.sl)) {
        const hit = outcome(bars, dIdx, dir, row.tp1, row.sl) === 'tp';
        bump('overall|D', hit); bump(`${row.name}|D`, hit); checked.D++;
      }
    }
    console.log(`${symbol}/${frame}: bars=${bars.length} sampled=${rows.length} detected XA=${checked.XA} XAB=${checked.XAB} XABC=${checked.XABC} D=${checked.D}`);
  }
}

const byPattern = {};
const overall = {};
for (const [key, v] of [...stats.entries()].sort()) {
  const rec = {
    n: v.n,
    hitRate: v.n ? Math.round((v.hits / v.n) * 1000) / 10 : 0,
    coverage: v.total ? Math.round((v.detected / v.total) * 1000) / 10 : 0,
  };
  if (key.startsWith('overall|')) overall[key.slice(8)] = rec;
  else byPattern[key] = rec;
}
const out = {
  generatedAt: new Date().toISOString(),
  method: 'Point-in-time: forming projection from truncated bars at B/C anchors; outcome = TP1 before SL within 300 bars. XA: continuation tp=0.618*XA, sl=0.5*XA from A. In-sample archive (BTC/ETH/SOL 4h+1D, stride-sampled).',
  horizonBars: HORIZON,
  overall,
  byPattern,
};
fs.writeFileSync(path.join(webRoot, 'public', 'data', 'harmonics', 'forecast-stats.json'), JSON.stringify(out, null, 2));
console.log('OVERALL', JSON.stringify(overall, null, 2));
