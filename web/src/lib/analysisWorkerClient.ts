'use client';

import type { Bar } from '@/lib/gann';
import type { Swing, SmcConfig, SmcResult } from '@/lib/smc';
import type { HarmonicConfig, HarmonicPattern } from '@/lib/harmonics';
import type { PatternIndexEntry, PatternIndexFilter } from '@/lib/patternIndex';

/** Result shape shared with the analysis worker and the performance window. */
export interface PlaceboStat {
  found: number; n: number; tp: number; sl: number; pending: number;
  winRate: number; avgRR: number; chance: number; expectancyNet: number;
}
export interface PlaceboResult { real: PlaceboStat; placebo: PlaceboStat; ratio: number }

/** Harmonic scan result: patterns plus the incremental pattern-index delta. */
export interface HarmonicScanResult {
  patterns: HarmonicPattern[];
  indexAdded: number;
  indexTotal: number;
}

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
          resolve(data.patterns
            ? {
              patterns: data.patterns as HarmonicPattern[],
              indexAdded: Number(data.indexAdded) || 0,
              indexTotal: Number(data.indexTotal) || 0,
            }
            : null);
        } else if (data.type === 'smc-result') {
          resolve(data.smc ?? null);
        } else if (data.type === 'pattern-query-result') {
          resolve(Array.isArray(data.entries) ? data.entries : []);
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
function postScan(
  w: Worker,
  id: number,
  type: 'placebo' | 'harmonic-scan' | 'smc-scan',
  bars: Bar[],
  swings: Swing[] | null,
  cfg: HarmonicConfig | SmcConfig,
  meta?: Record<string, unknown>,
): void {
  const n = bars.length;
  const ts = new Float64Array(n); const o = new Float64Array(n); const h = new Float64Array(n);
  const l = new Float64Array(n); const c = new Float64Array(n); const v = new Float64Array(n);
  bars.forEach((b, i) => { ts[i] = b.ts; o[i] = b.o; h[i] = b.h; l[i] = b.l; c[i] = b.c; v[i] = b.v; });
  const msg: Record<string, unknown> = { id, type, ts, o, h, l, c, v, cfg, ...(meta || {}) };
  if (swings) msg.swings = swings;
  w.postMessage(msg, [ts.buffer, o.buffer, h.buffer, l.buffer, c.buffer, v.buffer]);
}

function request<T>(
  type: 'placebo' | 'harmonic-scan' | 'smc-scan',
  bars: Bar[],
  swings: Swing[] | null,
  cfg: HarmonicConfig | SmcConfig,
  timeoutMs: number,
  meta?: Record<string, unknown>,
): Promise<T | null> {
  const w = getWorker();
  if (!w || !bars.length) return Promise.resolve(null);
  const id = ++seq;
  return new Promise((resolve) => {
    pending.set(id, resolve as (value: unknown) => void);
    try {
      postScan(w, id, type, bars, swings, cfg, meta);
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
 * a newer scan runs, so a long history never freezes the chart. When symbol
 * and frame are supplied the worker also updates the incremental pattern
 * index (Stage 2) and reports the added/total counts.
 */
export const runHarmonicScan = (bars: Bar[], swings: Swing[], cfg: HarmonicConfig, symbol?: string, frame?: string) =>
  request<HarmonicScanResult>(
    'harmonic-scan', bars, swings, cfg, 30000,
    symbol && frame ? { symbol, frame } : undefined,
  );

/**
 * Live SMC detection in the worker: the chart keeps the latest result while
 * a newer scan runs, so a long history never freezes the UI.
 */
export const runSmcScan = (bars: Bar[], cfg: SmcConfig) =>
  request<SmcResult>('smc-scan', bars, null, cfg, 60000);

/**
 * Query the UTC-normalised pattern index through the worker (fast lookup by
 * symbol/frame/name without shipping the full archive to the UI thread).
 */
export function queryPatternIndexEntries(filter: PatternIndexFilter = {}): Promise<PatternIndexEntry[]> {
  const w = getWorker();
  if (!w) return Promise.resolve([]);
  const id = ++seq;
  return new Promise((resolve) => {
    pending.set(id, resolve as (value: unknown) => void);
    try {
      w.postMessage({ id, type: 'pattern-query', filter });
    } catch {
      pending.delete(id);
      resolve([]);
      return;
    }
    window.setTimeout(() => { if (pending.has(id)) { pending.delete(id); resolve([]); } }, 15000);
  });
}
