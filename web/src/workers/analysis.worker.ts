/**
 * Heavy-analysis worker (Stage 0): runs full-history harmonic and SMC scans
 * off the UI thread. Bars arrive as transferable typed arrays, are rebuilt
 * here, and only plain results travel back.
 */
import { detectHarmonics, type HarmonicConfig } from '@/lib/harmonics';
import { computeSmc, type SmcConfig, type Swing } from '@/lib/smc';
import { indexPatterns, queryPatternIndex, type PatternIndexFilter } from '@/lib/patternIndex';
import type { Bar } from '@/lib/gann';

interface ScanMsg {
  id: number;
  type: 'placebo' | 'harmonic-scan' | 'smc-scan' | 'pattern-query';
  ts?: Float64Array; o?: Float64Array; h?: Float64Array; l?: Float64Array; c?: Float64Array; v?: Float64Array;
  swings?: Swing[];
  cfg?: HarmonicConfig | SmcConfig;
  /** Harmonic scans pass these so the pattern index is updated in the worker. */
  symbol?: string;
  frame?: string;
  filter?: PatternIndexFilter;
}

function rebuildBars(msg: ScanMsg): Bar[] {
  const bars: Bar[] = [];
  const ts = msg.ts as Float64Array; const o = msg.o as Float64Array; const h = msg.h as Float64Array;
  const l = msg.l as Float64Array; const c = msg.c as Float64Array; const v = msg.v as Float64Array;
  for (let i = 0; i < ts.length; i += 1) {
    bars.push({
      t: new Date(ts[i] * 1000).toISOString(),
      ts: ts[i], o: o[i], h: h[i], l: l[i], c: c[i], v: v[i],
    });
  }
  return bars;
}

function measure(bars: Bar[], swings: Swing[], cfg: HarmonicConfig, ratioScale: number) {
  const res = detectHarmonics(bars, swings, { ...cfg, ratioScale });
  let n = 0; let tp = 0; let sl = 0; let pending = 0;
  let rrSum = 0; let chanceSum = 0; let costSum = 0;
  for (const pat of res.patterns) {
    const dIdx = pat.points.D?.index;
    const dPrice = pat.points.D?.price;
    if (!Number.isFinite(dIdx) || !Number.isFinite(dPrice)) continue;
    const risk = Math.abs(dPrice - pat.sl);
    const reward = Math.abs(pat.tp1 - dPrice);
    if (!(risk > 0) || !(reward > 0)) continue;
    n += 1;
    rrSum += reward / risk;
    chanceSum += risk / (risk + reward);
    costSum += (dPrice * 0.0002) / risk;
    const bull = pat.direction === 'bull';
    let out: 'tp' | 'sl' | 'pending' = 'pending';
    for (let j = Math.floor(dIdx) + 1; j < bars.length; j += 1) {
      const b = bars[j];
      const hitSl = bull ? b.l <= pat.sl : b.h >= pat.sl;
      const hitTp = bull ? b.h >= pat.tp1 : b.l <= pat.tp1;
      if (hitSl) { out = 'sl'; break; }
      if (hitTp) { out = 'tp'; break; }
    }
    if (out === 'tp') tp += 1; else if (out === 'sl') sl += 1; else pending += 1;
  }
  const decided = tp + sl;
  const winRate = decided ? tp / decided : 0;
  const avgRR = n ? rrSum / n : 0;
  const chance = n ? chanceSum / n : 0;
  const costR = n ? costSum / n : 0;
  return { found: res.patterns.length, n, tp, sl, pending, winRate, avgRR, chance, expectancyNet: winRate * Math.max(0, avgRR - costR) - (1 - winRate) * (1 + costR) };
}

const ctx = self as unknown as { onmessage: ((event: MessageEvent) => void) | null; postMessage: (msg: unknown) => void };
ctx.onmessage = async (event: MessageEvent) => {
  const msg = event.data as ScanMsg;
  if (!msg) return;
  try {
    if (msg.type === 'pattern-query') {
      const entries = await queryPatternIndex(msg.filter || {});
      ctx.postMessage({ id: msg.id, type: 'pattern-query-result', entries });
      return;
    }
    const bars = rebuildBars(msg);
    if (msg.type === 'placebo') {
      const swings = msg.swings ?? [];
      const real = measure(bars, swings, msg.cfg as HarmonicConfig, 1);
      const placebo = measure(bars, swings, msg.cfg as HarmonicConfig, 0.9);
      ctx.postMessage({ id: msg.id, type: 'placebo-result', real, placebo, ratio: 0.9 });
    } else if (msg.type === 'harmonic-scan') {
      // Live harmonic detection is also moved off the UI thread: the main
      // thread only keeps the latest result. The pattern index (Stage 2)
      // updates incrementally here: only new UTC fingerprints are written.
      const swings = msg.swings ?? [];
      const res = detectHarmonics(bars, swings, msg.cfg as HarmonicConfig);
      let indexAdded = 0;
      let indexTotal = 0;
      if (msg.symbol && msg.frame) {
        // Indexing is best-effort: a storage failure must never drop the
        // harmonic result (e.g. private mode / blocked IndexedDB).
        try {
          const indexed = await indexPatterns(msg.symbol, msg.frame, res.patterns, bars);
          indexAdded = indexed.added;
          indexTotal = indexed.total;
        } catch {
          indexAdded = 0;
          indexTotal = 0;
        }
      }
      ctx.postMessage({ id: msg.id, type: 'harmonic-result', patterns: res.patterns, indexAdded, indexTotal });
    } else if (msg.type === 'smc-scan') {
      // Live SMC detection moves off the UI thread the same way.
      const smc = computeSmc(bars, msg.cfg as SmcConfig);
      ctx.postMessage({ id: msg.id, type: 'smc-result', smc });
    }
  } catch {
    if (msg.type === 'placebo') ctx.postMessage({ id: msg.id, type: 'placebo-result', real: null });
    else if (msg.type === 'harmonic-scan') ctx.postMessage({ id: msg.id, type: 'harmonic-result', patterns: null });
    else if (msg.type === 'pattern-query') ctx.postMessage({ id: msg.id, type: 'pattern-query-result', entries: [] });
    else ctx.postMessage({ id: msg.id, type: 'smc-result', smc: null });
  }
};
