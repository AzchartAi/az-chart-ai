#!/usr/bin/env node
/**
 * Calibrates harmonic fidelity against realized outcomes.
 * For every archived pattern (from the first candle), scans forward bars:
 * did price reach point C (full leg) before SL? Aggregates hit rates by name, tier and
 * fidelity bucket into web/public/data/harmonics/stats.json for the AI chat.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dataRoot = path.join(root, 'web', 'public', 'data');
const archiveRoot = path.join(dataRoot, 'harmonics');
const tfRoot = path.join(dataRoot, 'tf');
const HORIZON = 120;

const barsCache = new Map();
function loadBars(symbol, frame) {
  const key = `${symbol}|${frame}`;
  if (barsCache.has(key)) return barsCache.get(key);
  try {
    const payload = JSON.parse(fs.readFileSync(path.join(tfRoot, symbol, `${frame}.json`), 'utf8'));
    const bars = (payload.bars || []).filter((b) => Number.isFinite(b.ts));
    const indexByTs = new Map(bars.map((b, i) => [b.ts, i]));
    const out = { bars, indexByTs };
    barsCache.set(key, out);
    return out;
  } catch {
    return { bars: [], indexByTs: new Map() };
  }
}

const bump = (map, key, hit) => {
  const row = map[key] || { samples: 0, tp1Hits: 0 };
  row.samples += 1;
  if (hit === 1) row.tp1Hits += 1;
  map[key] = row;
};
const bucketOf = (score) => (score < 40 ? '<40' : score < 60 ? '40-60' : score < 75 ? '60-75' : score < 90 ? '75-90' : '90+');

const byName = {}; const byTier = {}; const byBucket = {};
let total = 0; let resolved = 0; let unresolved = 0;

for (const symbol of fs.readdirSync(archiveRoot).sort()) {
  const dir = path.join(archiveRoot, symbol);
  if (!fs.statSync(dir).isDirectory()) continue;
  for (const file of fs.readdirSync(dir).sort()) {
    if (!file.endsWith('.json')) continue;
    const frame = file.replace(/\.json$/, '');
    const payload = JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8'));
    const { bars, indexByTs } = loadBars(symbol, frame);
    if (!bars.length) continue;
    for (const pattern of payload.patterns || []) {
      total += 1;
      const dIdx = indexByTs.get(pattern.times?.D);
      if (dIdx == null) continue;
      let outcome = 0; // 0 unresolved, 1 TP1, -1 SL
      const end = Math.min(bars.length, dIdx + 1 + HORIZON);
      for (let i = dIdx + 1; i < end; i++) {
        const bar = bars[i];
        const target = pattern.prices.C;
        if (pattern.direction === 'bull') {
          if (bar.l <= pattern.sl) { outcome = -1; break; }
          if (bar.h >= target) { outcome = 1; break; }
        } else {
          if (bar.h >= pattern.sl) { outcome = -1; break; }
          if (bar.l <= target) { outcome = 1; break; }
        }
      }
      if (!outcome) { unresolved += 1; continue; }
      resolved += 1;
      const hit = outcome === 1 ? 1 : 0;
      bump(byName, pattern.name, hit);
      bump(byTier, pattern.tier || (pattern.score >= 85 ? 'A' : pattern.score >= 65 ? 'B' : 'C'), hit);
      bump(byBucket, bucketOf(pattern.score || 0), hit);
    }
  }
}

const finalize = (map) => Object.fromEntries(Object.entries(map).map(([k, v]) => [k, {
  samples: v.samples, targetHits: v.tp1Hits, targetRate: v.samples ? Math.round((v.tp1Hits / v.samples) * 100) : 0,
}]));

const stats = {
  generatedAt: new Date().toISOString(),
  horizonBars: HORIZON,
  total,
  resolved,
  unresolved,
  byName: finalize(byName),
  byTier: finalize(byTier),
  byBucket: finalize(byBucket),
};
fs.writeFileSync(path.join(archiveRoot, 'stats.json'), JSON.stringify(stats, null, 2));
console.log(JSON.stringify(stats, null, 2));
