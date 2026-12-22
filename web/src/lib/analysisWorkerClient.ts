'use client';

import type { Bar } from '@/lib/gann';
import type { Swing } from '@/lib/smc';
import type { HarmonicConfig } from '@/lib/harmonics';

/** Result shape shared with the analysis worker and the performance window. */
export interface PlaceboStat {
  found: number; n: number; tp: number; sl: number; pending: number;
  winRate: number; avgRR: number; chance: number; expectancyNet: number;
}
export interface PlaceboResult { real: PlaceboStat; placebo: PlaceboStat; ratio: number }

let worker: Worker | null = null;
let seq = 0;
const pending = new Map<number, (value: PlaceboResult | null) => void>();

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
        resolve(data.real ? { real: data.real, placebo: data.placebo, ratio: data.ratio } : null);
      };
      worker.onerror = () => { worker = null; };
    } catch {
      worker = null;
    }
  }
  return worker;
}

/**
 * Run the placebo experiment in the background worker: bars travel as
 * transferable typed arrays, the heavy full-history scans never touch the UI
 * thread, and only the small summary comes back.
 */
export function runPlaceboScan(bars: Bar[], swings: Swing[], cfg: HarmonicConfig): Promise<PlaceboResult | null> {
  const w = getWorker();
  if (!w || !bars.length) return Promise.resolve(null);
  const n = bars.length;
  const ts = new Float64Array(n); const o = new Float64Array(n); const h = new Float64Array(n);
  const l = new Float64Array(n); const c = new Float64Array(n); const v = new Float64Array(n);
  bars.forEach((b, i) => { ts[i] = b.ts; o[i] = b.o; h[i] = b.h; l[i] = b.l; c[i] = b.c; v[i] = b.v; });
  const id = ++seq;
  return new Promise((resolve) => {
    pending.set(id, resolve);
    try {
      w.postMessage({ id, type: 'placebo', ts, o, h, l, c, v, swings, cfg },
        [ts.buffer, o.buffer, h.buffer, l.buffer, c.buffer, v.buffer]);
    } catch {
      pending.delete(id);
      resolve(null);
      return;
    }
    window.setTimeout(() => { if (pending.has(id)) { pending.delete(id); resolve(null); } }, 60000);
  });
}
