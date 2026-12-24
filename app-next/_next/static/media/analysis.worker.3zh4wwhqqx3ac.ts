/**
 * Heavy-analysis worker (Stage 0): runs full-history harmonic and SMC scans
 * off the UI thread. Bars arrive as transferable typed arrays, are rebuilt
 * here, and only plain results travel back.
 */
import { detectHarmonics, type HarmonicConfig } from '@/lib/harmonics';
import { computeSmc, type SmcConfig, type Swing } from '@/lib/smc';
import type { Bar } from '@/lib/gann';

interface ScanMsg {
  id: number;
  type: 'placebo' | 'harmonic-scan' | 'smc-scan';
  ts: Float64Array; o: Float64Array; h: Float64Array; l: Float64Array; c: Float64Array; v: Float64Array;
  swings?: Swing[];
  cfg: HarmonicConfig | SmcConfig;
}

function rebuildBars(msg: Pick<ScanMsg, 'ts' | 'o' | 'h' | 'l' | 'c' | 'v'>): Bar[] {
  const bars: Bar[] = [];
  for (let i = 0; i < msg.ts.length; i += 1) {
    bars.push({
      t: new Date(msg.ts[i] * 1000).toISOString(),
      ts: msg.ts[i], o: msg.o[i], h: msg.h[i], l: msg.l[i], c: msg.c[i], v: msg.v[i],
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
ctx.onmessage = (event: MessageEvent) => {
  const msg = event.data as ScanMsg;
  if (!msg) return;
  try {
    const bars = rebuildBars(msg);
    if (msg.type === 'placebo') {
      const swings = msg.swings ?? [];
      const real = measure(bars, swings, msg.cfg as HarmonicConfig, 1);
      const placebo = measure(bars, swings, msg.cfg as HarmonicConfig, 0.9);
      ctx.postMessage({ id: msg.id, type: 'placebo-result', real, placebo, ratio: 0.9 });
    } else if (msg.type === 'harmonic-scan') {
      // Live harmonic detection is also moved off the UI thread: the main
      // thread only keeps the latest result.
      const swings = msg.swings ?? [];
      const res = detectHarmonics(bars, swings, msg.cfg as HarmonicConfig);
      ctx.postMessage({ id: msg.id, type: 'harmonic-result', patterns: res.patterns });
    } else if (msg.type === 'smc-scan') {
      // Live SMC detection moves off the UI thread the same way.
      const smc = computeSmc(bars, msg.cfg as SmcConfig);
      ctx.postMessage({ id: msg.id, type: 'smc-result', smc });
    }
  } catch {
    if (msg.type === 'placebo') ctx.postMessage({ id: msg.id, type: 'placebo-result', real: null });
    else if (msg.type === 'harmonic-scan') ctx.postMessage({ id: msg.id, type: 'harmonic-result', patterns: null });
    else ctx.postMessage({ id: msg.id, type: 'smc-result', smc: null });
  }
};
