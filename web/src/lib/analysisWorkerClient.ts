'use client';

import type { Bar } from '@/lib/gann';
import type { Swing, SmcConfig, SmcResult } from '@/lib/smc';
import type { HarmonicConfig, HarmonicPattern } from '@/lib/harmonics';

/** Result shape shared with the analysis worker and the performance window. */
export interface PlaceboStat {
  found: number; n: number; tp: number; sl: number; pending: number;
  winRate: number; avgRR: number; chance: number; expectancyNet: number;
}
export interface PlaceboResult { real: PlaceboStat; placebo: PlaceboStat; ratio: number }

let worker: Worker | null = null;
let seq = 0;
const pending = new Map<number, (value: unknown) => void>();

function getWorker(): Worker | null {
  if (typeof window === 'undefined') return null;
  if (!worker) {
    try {
      worker = new Worker(new URL('../workers/analysis.worker.ts', import.meta.url));
      worker.onmessage = (event: MessageEvent) => {
        const data = event.data || {};
        const resolve = pending.get(data.id);
        if (!resolve) return;
        pending.delete(data.id);
        if (data.type === 'harmonic-result') {
          resolve(Array.isArray(data.patterns) ? data.patterns : null);
        } else if (data.type === 'smc-result') {
          resolve(data.smc ?? null);
        } else {
          resolve(data.real ? { real: data.real, placebo: data.placebo, ratio: data.ratio } : null);
        }
      };
      worker.onerror = () => { worker = null; };
    } catch {
      worker = null;
    }
  }
  return worker;
}

/** Pack bars into transferable columns so nothing is copied between threads. */
function postScan(w: Worker, id: number, type: 'placebo' | 'harmonic-scan' | 'smc-scan', bars: Bar[], swings: Swing[] | null, cfg: HarmonicConfig | SmcConfig): void {
  const n = bars.length;
  const ts = new Float64Array(n); const o = new Float64Array(n); const h = new Float64Array(n);
  const l = new Float64Array(n); const c = new Float64Array(n); const v = new Float64Array(n);
  bars.forEach((b, i) => { ts[i] = b.ts; o[i] = b.o; h[i] = b.h; l[i] = b.l; c[i] = b.c; v[i] = b.v; });
  const msg: Record<string, unknown> = { id, type, ts, o, h, l, c, v, cfg };
  if (swings) msg.swings = swings;
  w.postMessage(msg, [ts.buffer, o.buffer, h.buffer, l.buffer, c.buffer, v.buffer]);
}

function request<T>(type: 'placebo' | 'harmonic-scan' | 'smc-scan', bars: Bar[], swings: Swing[] | null, cfg: HarmonicConfig | SmcConfig, timeoutMs: number): Promise<T | null> {
  const w = getWorker();
  if (!w || !bars.length) return Promise.resolve(null);
  const id = ++seq;
  return new Promise((resolve) => {
    pending.set(id, resolve as (value: unknown) => void);
    try {
      postScan(w, id, type, bars, swings, cfg);
    } catch {
      pending.delete(id);
      resolve(null);
      return;
    }
    window.setTimeout(() => { if (pending.has(id)) { pending.delete(id); resolve(null); } }, timeoutMs);
  });
}

/**
 * Run the placebo experiment in the background worker: the heavy full-history
 * scans never touch the UI thread, and only the small summary comes back.
 */
export const runPlaceboScan = (bars: Bar[], swings: Swing[], cfg: HarmonicConfig) =>
  request<PlaceboResult>('placebo', bars, swings, cfg, 60000);

/**
 * Live harmonic detection in the worker: the UI keeps the latest result while
 * a newer scan runs, so a long history never freezes the chart.
 */
export const runHarmonicScan = (bars: Bar[], swings: Swing[], cfg: HarmonicConfig) =>
  request<HarmonicPattern[]>('harmonic-scan', bars, swings, cfg, 30000);

/**
 * Live SMC detection in the worker: the chart keeps the latest result while
 * a newer scan runs, so a long history never freezes the UI.
 */
export const runSmcScan = (bars: Bar[], cfg: SmcConfig) =>
  request<SmcResult>('smc-scan', bars, null, cfg, 60000);
