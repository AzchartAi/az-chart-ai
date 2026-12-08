#!/usr/bin/env node
/**
 * Builds the permanent harmonic archive seed from the shipped tf fixtures.
 * Scans every symbol/frame from its first candle, detects harmonics over the
 * full history, and writes timestamp-anchored patterns to
 * web/public/data/harmonics/<symbol>/<frame>.json (+ coverage summary).
 *
 * Run: node scripts/build-harmonic-archive.mjs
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

fs.mkdirSync(outRoot, { recursive: true });
const summary = { generatedAt: new Date().toISOString(), files: {}, patternTotals: {} };
let totalPatterns = 0;

for (const symbol of fs.readdirSync(tfRoot).sort()) {
  const symbolDir = path.join(tfRoot, symbol);
  if (!fs.statSync(symbolDir).isDirectory()) continue;
  const outDir = path.join(outRoot, symbol);
  fs.mkdirSync(outDir, { recursive: true });
  summary.files[symbol] = {};
  for (const file of fs.readdirSync(symbolDir).sort()) {
    if (!file.endsWith('.json')) continue;
    const frame = file.replace(/\.json$/, '');
    const payload = JSON.parse(fs.readFileSync(path.join(symbolDir, file), 'utf8'));
    const bars = (payload.bars || []).filter((b) => Number.isFinite(b.ts) && Number.isFinite(b.c));
    if (bars.length < 20) { summary.files[symbol][frame] = { bars: bars.length, patterns: 0 }; continue; }
    const swings = findSwings(bars, 5);
    const result = detectHarmonics(bars, swings, cfg);
    const seen = new Set();
    const rows = [];
    for (const pattern of result.patterns) {
      const times = {}; const prices = {}; let ok = true;
      for (const key of POINT_KEYS) {
        const bar = bars[pattern.points[key].index];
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
        score: pattern.score, passCount: pattern.passCount, checkCount: pattern.checkCount, avgErrorPct: pattern.avgErrorPct, tier: pattern.tier, completed: pattern.completed, source: 'seed',
      });
      summary.patternTotals[pattern.name] = (summary.patternTotals[pattern.name] || 0) + 1;
    }
    rows.sort((a, b) => a.times.D - b.times.D);
    fs.writeFileSync(path.join(outDir, file), JSON.stringify({
      symbol, frame, generatedAt: summary.generatedAt, count: rows.length, patterns: rows,
    }));
    summary.files[symbol][frame] = { bars: bars.length, patterns: rows.length };
    totalPatterns += rows.length;
    console.log(`${symbol}/${frame}: bars=${bars.length} patterns=${rows.length}`);
  }
}

fs.writeFileSync(path.join(outRoot, 'summary.json'), JSON.stringify({ ...summary, totalPatterns }, null, 2));
console.log(`TOTAL patterns=${totalPatterns}`);
console.log('Pattern totals:', summary.patternTotals);
