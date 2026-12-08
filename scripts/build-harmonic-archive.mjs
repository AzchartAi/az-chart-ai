#!/usr/bin/env node
/**
 * Builds the permanent harmonic archive.
 * Default: scan shipped tf fixtures (offline seed).
 * --live: paginate Binance Vision full history per symbol/frame (>=30m
 * frames to real inception; smaller frames keep fixture seed) and scan that.
 *
 * Run: node scripts/build-harmonic-archive.mjs [--live]
 */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const webRoot = path.join(root, 'web');
const tfRoot = path.join(webRoot, 'public', 'data', 'tf');
const outRoot = path.join(webRoot, 'public', 'data', 'harmonics');
const require = createRequire(path.join(webRoot, 'package.json'));
const ts = require('typescript');
const LIVE = process.argv.includes('--live');

function loadTsModule(file) {
  const source = fs.readFileSync(file, 'utf8');
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
    fileName: file,
  });
  const mod = { exports: {} };
  const fn = new Function('module', 'exports', 'require', outputText);
  fn(mod, mod.exports, () => ({}));
  return mod.exports;
}

const harmonics = loadTsModule(path.join(webRoot, 'src', 'lib', 'harmonics.ts'));
const smc = loadTsModule(path.join(webRoot, 'src', 'lib', 'smc.ts'));
const { detectHarmonics, HARMONIC_PATTERN_NAMES } = harmonics;
const { findSwings } = smc;

const POINT_KEYS = ['X', 'A', 'B', 'C', 'D'];
const cfg = {
  enabled: true,
  tolerancePct: 5,
  maxPatterns: 10000,
  showPrz: true,
  fullHistory: true,
  patterns: Object.fromEntries(HARMONIC_PATTERN_NAMES.map((name) => [name, true])),
};

const LIVE_SYMBOLS = ['btc', 'eth', 'sol', 'bnb', 'xrp', 'ada', 'avax', 'link', 'dot'];
const LIVE_FRAMES = {
  '30m': { interval: '30m', stepSec: 1800, cap: 120000 },
  '1h': { interval: '1h', stepSec: 3600, cap: 90000 },
  '2h': { interval: '2h', stepSec: 7200, cap: 60000 },
  '12h': { interval: '12h', stepSec: 43200, cap: 24000 },
  '1D': { interval: '1d', stepSec: 86400, cap: 24000 },
  '3D': { interval: '3d', stepSec: 259200, cap: 24000 },
  '1W': { interval: '1w', stepSec: 604800, cap: 24000 },
};

async function fetchKlines(symbolCode, interval, endTime) {
  const url = `https://data-api.binance.vision/api/v3/klines?symbol=${symbolCode}&interval=${interval}&limit=1000&endTime=${endTime}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`vision ${res.status}`);
  const rows = await res.json();
  return (Array.isArray(rows) ? rows : []).map((row) => ({
    t: new Date(Number(row[0])).toISOString().slice(0, 10),
    ts: Math.floor(Number(row[0]) / 1000),
    o: Number(row[1]), h: Number(row[2]), l: Number(row[3]), c: Number(row[4]), v: Number(row[5]),
  }));
}

async function fetchFullHistory(symbol, frame) {
  const spec = LIVE_FRAMES[frame];
  if (!spec) return [];
  const code = `${symbol.toUpperCase()}USDT`;
  const byTs = new Map();
  // latest chunk first via endTime=now-ish (use far-future end to get latest 1000)
  let cursor = null;
  let total = 0;
  while (total < spec.cap) {
    const ends = Array.from({ length: 12 }, (_, i) => {
      const base = cursor == null ? Date.now() : cursor * 1000 - 1;
      return base - i * 1000 * spec.stepSec * 1000;
    });
    const chunks = await Promise.all(ends.map((e) => fetchKlines(code, spec.interval, e).catch(() => [])));
    let added = 0;
    let minTs = Infinity;
    let hitInception = false;
    for (const chunk of chunks) {
      if (chunk.length > 0 && chunk.length < 1000) hitInception = true;
      for (const bar of chunk) {
        if (!byTs.has(bar.ts)) { byTs.set(bar.ts, bar); added += 1; }
        if (bar.ts < minTs) minTs = bar.ts;
      }
    }
    if (!added) break;
    total += added;
    cursor = minTs;
    if (hitInception) break;
  }
  return [...byTs.values()].sort((a, b) => a.ts - b.ts);
}

fs.mkdirSync(outRoot, { recursive: true });
const summary = { generatedAt: new Date().toISOString(), mode: LIVE ? 'live' : 'fixture', files: {}, patternTotals: {} };
let totalPatterns = 0;

function processBars(symbol, frame, bars, outDir) {
  const clean = (bars || []).filter((b) => Number.isFinite(b.ts) && Number.isFinite(b.c));
  if (clean.length < 20) { summary.files[symbol][frame] = { bars: clean.length, patterns: 0 }; return; }
  const swings = findSwings(clean, 5);
  const result = detectHarmonics(clean, swings, cfg);
  const seen = new Set();
  const rows = [];
  for (const pattern of result.patterns) {
    const times = {}; const prices = {}; let ok = true;
    for (const key of POINT_KEYS) {
      const bar = clean[pattern.points[key].index];
      if (!bar || !Number.isFinite(pattern.points[key].price)) { ok = false; break; }
      times[key] = bar.ts; prices[key] = pattern.points[key].price;
    }
    if (!ok) continue;
    const fp = `${pattern.name}|${pattern.direction}|${POINT_KEYS.map((k) => times[k]).join('-')}`;
    if (seen.has(fp)) continue;
    seen.add(fp);
    rows.push({
      key: fp, symbol, frame, name: pattern.name, direction: pattern.direction,
      times, prices, prz: pattern.prz, tp1: pattern.tp1, tp2: pattern.tp2, sl: pattern.sl,
      score: pattern.score, passCount: pattern.passCount, checkCount: pattern.checkCount,
      avgErrorPct: pattern.avgErrorPct, tier: pattern.tier, completed: pattern.completed, source: 'seed',
    });
    summary.patternTotals[pattern.name] = (summary.patternTotals[pattern.name] || 0) + 1;
  }
  rows.sort((a, b) => a.times.D - b.times.D);
  fs.writeFileSync(path.join(outDir, `${frame}.json`), JSON.stringify({
    symbol, frame, generatedAt: summary.generatedAt, count: rows.length, patterns: rows,
  }));
  summary.files[symbol][frame] = { bars: clean.length, patterns: rows.length };
  totalPatterns += rows.length;
  console.log(`${symbol}/${frame}: bars=${clean.length} patterns=${rows.length}`);
}

for (const symbol of fs.readdirSync(tfRoot).sort()) {
  const symbolDir = path.join(tfRoot, symbol);
  if (!fs.statSync(symbolDir).isDirectory()) continue;
  const outDir = path.join(outRoot, symbol);
  fs.mkdirSync(outDir, { recursive: true });
  summary.files[symbol] = {};
  for (const file of fs.readdirSync(symbolDir).sort()) {
    if (!file.endsWith('.json')) continue;
    const frame = file.replace(/\.json$/, '');
    if (LIVE) {
      if (!LIVE_SYMBOLS.includes(symbol) || !LIVE_FRAMES[frame]) continue; // keep fixture seed for others
      const bars = await fetchFullHistory(symbol, frame);
      processBars(symbol, frame, bars, outDir);
    } else {
      const payload = JSON.parse(fs.readFileSync(path.join(symbolDir, file), 'utf8'));
      processBars(symbol, frame, payload.bars || [], outDir);
    }
  }
}

if (!LIVE) fs.writeFileSync(path.join(outRoot, 'summary.json'), JSON.stringify({ ...summary, totalPatterns }, null, 2));
else console.log('live mode: summary.json preserved from fixture run (pattern totals in log)');
console.log(`TOTAL patterns=${totalPatterns}`);
console.log('Pattern totals:', summary.patternTotals);
