import type { Bar } from './gann';
import type { HarmonicPattern } from './harmonics';
import { loadArchiveRows, saveArchiveRows } from './archiveWorkerClient';

/**
 * Permanent harmonic archive.
 *
 * Patterns are stored by bar timestamp (never by volatile array index), so a
 * drawing detected once keeps its exact time/price anchor after updates, after
 * the live window slides forward, and after the live price moves. Sources:
 *  1. shipped seed files at `/app-next/data/harmonics/<symbol>/<frame>.json`
 *  2. this device's localStorage archive (versioned key, never auto-cleared)
 */

export interface ArchivedHarmonic {
  key: string;
  symbol: string;
  frame: string;
  name: HarmonicPattern['name'];
  direction: 'bull' | 'bear';
  times: { X: number; A: number; B: number; C: number; D: number };
  prices: { X: number; A: number; B: number; C: number; D: number };
  prz: { low: number; high: number };
  tp1: number;
  tp2: number;
  sl: number;
  score: number;
  passCount?: number;
  checkCount?: number;
  avgErrorPct?: number;
  tier?: 'A' | 'B' | 'C';
  completed: boolean;
  source: 'seed' | 'device';
  /** How the pattern resolved afterwards, measured from later bars. */
  outcome?: 'tp' | 'sl' | 'pending';
  /** Bars between D and the deciding bar (or bars measured so far). */
  outcomeBars?: number;
  /** Timestamp of the bar that decided the outcome. */
  outcomeAt?: number;
  /** Last bar time when the pattern was first stored (detection moment). */
  detectedTs?: number;
}

export const HARMONIC_ARCHIVE_KEY = 'az-harmonic-archive-v1';

/** Device-aware cap: weak phones keep less history instead of freezing. */
export function archiveCap(): number {
  try {
    const nav = navigator as Navigator & { deviceMemory?: number };
    const memory = nav.deviceMemory || 4;
    const cores = navigator.hardwareConcurrency || 4;
    return memory <= 2 || cores <= 4 ? 2500 : 6000;
  } catch { return 6000; }
}

// Parsed archive cached by raw string: loadDeviceArchive runs on every live
// detection, and re-parsing megabytes each time froze weaker devices.
let rowsCache: ArchivedHarmonic[] | null = null;
let rowsRaw = '';
function readRows(): ArchivedHarmonic[] {
  try {
    if (typeof window === 'undefined') return [];
    const raw = window.localStorage.getItem(HARMONIC_ARCHIVE_KEY) || '';
    if (rowsCache && raw === rowsRaw) return rowsCache;
    const parsed = raw ? (JSON.parse(raw) as ArchivedHarmonic[]) : [];
    rowsCache = Array.isArray(parsed) ? parsed.filter(isArchived) : [];
    rowsRaw = raw;
    return rowsCache;
  } catch { return []; }
}
function writeRows(rows: ArchivedHarmonic[]): void {
  try {
    const raw = JSON.stringify(rows);
    window.localStorage.setItem(HARMONIC_ARCHIVE_KEY, raw);
    rowsCache = rows;
    rowsRaw = raw;
  } catch { /* storage full or unavailable */ }
  // Durable copy in IndexedDB through the worker: the archive can outgrow
  // localStorage without blocking the UI.
  void saveArchiveRows(rows);
}

/**
 * Load the durable archive from IndexedDB (via the worker) into the sync
 * cache. IndexedDB wins when it holds at least as much as localStorage;
 * otherwise the local rows are migrated into it.
 */
export async function hydrateArchiveFromIdb(): Promise<number> {
  try {
    const reply = await loadArchiveRows();
    const idbRows = Array.isArray(reply?.rows) ? (reply.rows as ArchivedHarmonic[]).filter(isArchived) : [];
    const localRows = readRows();
    if (idbRows.length && idbRows.length >= localRows.length) {
      const raw = JSON.stringify(idbRows);
      try { window.localStorage.setItem(HARMONIC_ARCHIVE_KEY, raw); } catch { /* quota */ }
      rowsCache = idbRows;
      rowsRaw = raw;
      return idbRows.length;
    }
    if (localRows.length) void saveArchiveRows(localRows);
    return 0;
  } catch {
    return 0;
  }
}

const POINT_KEYS = ['X', 'A', 'B', 'C', 'D'] as const;
type PointKey = (typeof POINT_KEYS)[number];

export function archiveKey(symbol: string, frame: string): string {
  return `${symbol.toLowerCase()}|${frame}`;
}

export function patternFingerprint(
  name: string,
  direction: string,
  times: Record<PointKey, number>,
): string {
  return `${name}|${direction}|${POINT_KEYS.map((k) => times[k]).join('-')}`;
}

function finite(value: unknown): number {
  const n = Number(value);
  return Number.isFinite(n) ? n : NaN;
}

export function toArchived(
  pattern: HarmonicPattern,
  bars: Bar[],
  symbol: string,
  frame: string,
  source: 'seed' | 'device' = 'device',
): ArchivedHarmonic | null {
  const times = {} as Record<PointKey, number>;
  const prices = {} as Record<PointKey, number>;
  for (const key of POINT_KEYS) {
    const point = pattern.points[key];
    const bar = bars[point.index];
    if (!bar || !Number.isFinite(point.price)) return null;
    times[key] = bar.ts;
    prices[key] = point.price;
  }
  return {
    key: patternFingerprint(pattern.name, pattern.direction, times),
    symbol: symbol.toLowerCase(),
    frame,
    name: pattern.name,
    direction: pattern.direction,
    times,
    prices,
    prz: pattern.prz,
    tp1: pattern.tp1,
    tp2: pattern.tp2,
    sl: pattern.sl,
    score: pattern.score,
    passCount: pattern.passCount,
    checkCount: pattern.checkCount,
    avgErrorPct: pattern.avgErrorPct,
    tier: pattern.tier,
    completed: pattern.completed,
    source,
  };
}

export function isArchived(value: unknown): value is ArchivedHarmonic {
  if (!value || typeof value !== 'object') return false;
  const row = value as ArchivedHarmonic;
  return Boolean(row.key && row.symbol && row.frame && row.times && row.prices
    && POINT_KEYS.every((k) => Number.isFinite(finite(row.times[k])) && Number.isFinite(finite(row.prices[k]))));
}

export function loadDeviceArchive(symbol: string, frame: string): ArchivedHarmonic[] {
  const wanted = archiveKey(symbol, frame);
  return readRows().filter((row) => archiveKey(row.symbol, row.frame) === wanted);
}

/** Every archived pattern (all symbols/frames) for the performance screen. */
export function loadAllArchive(): ArchivedHarmonic[] {
  return readRows();
}

/** Persist every newly detected pattern on this device. Returns patterns added. */
export function persistDeviceArchive(
  patterns: HarmonicPattern[],
  bars: Bar[],
  symbol: string,
  frame: string,
): number {
  try {
    const rows = [...readRows()];
    const seen = new Set(rows.map((row) => row.key));
    let added = 0;
    const lastBarTs = bars.length ? Number(bars[bars.length - 1].ts) || 0 : 0;
    for (const pattern of patterns) {
      const archived = toArchived(pattern, bars, symbol, frame, 'device');
      if (!archived || seen.has(archived.key)) continue;
      // Outcomes start after the detection bar, never before: at D time we did
      // not know the pattern yet (no look-ahead).
      if (lastBarTs > 0) archived.detectedTs = lastBarTs;
      seen.add(archived.key);
      rows.push(archived);
      added += 1;
    }
    if (!added) return 0;
    const cap = archiveCap();
    const trimmed = rows.length > cap ? rows.slice(rows.length - cap) : rows;
    writeRows(trimmed);
    return added;
  } catch {
    return 0;
  }
}

/**
 * Re-anchor archived patterns onto the currently loaded bars by timestamp.
 * Patterns fully outside the loaded window are skipped; partially visible
 * ones keep their in-window points (the drawing code tolerates >=3 points).
 */
export function reanchorArchived(
  archived: ArchivedHarmonic[],
  bars: Bar[],
): HarmonicPattern[] {
  if (!bars.length) return [];
  const indexByTs = new Map<number, number>();
  bars.forEach((bar, index) => indexByTs.set(bar.ts, index));
  const out: HarmonicPattern[] = [];
  for (const row of archived) {
    if (!isArchived(row)) continue;
    const points = {} as HarmonicPattern['points'];
    let valid = true;
    for (const key of POINT_KEYS) {
      const index = indexByTs.get(row.times[key]);
      if (index == null) { valid = false; break; }
      points[key] = { index, price: row.prices[key] };
    }
    if (!valid) continue;
    out.push({
      id: `archived-${row.key.replace(/[^a-z0-9]/gi, '')}`,
      name: row.name,
      direction: row.direction,
      points,
      prz: row.prz,
      tp1: row.tp1,
      tp2: row.tp2,
      sl: row.sl,
      scale: 1,
      ratios: {},
      score: row.score,
      passCount: row.passCount ?? 3,
      checkCount: row.checkCount ?? 4,
      avgErrorPct: row.avgErrorPct ?? 0,
      tier: row.tier ?? (row.score >= 85 ? 'A' : row.score >= 65 ? 'B' : 'C'),
      completed: true,
    });
  }
  return out;
}

/** Merge archived patterns under live detections, deduped by time fingerprint. */
export function mergeWithArchive(
  live: HarmonicPattern[],
  archived: ArchivedHarmonic[],
  bars: Bar[],
): HarmonicPattern[] {
  const reanchored = reanchorArchived(archived, bars);
  const byFingerprint = new Map<string, HarmonicPattern>();
  for (const pattern of reanchored) {
    const times = {} as Record<PointKey, number>;
    for (const key of POINT_KEYS) times[key] = bars[pattern.points[key].index]?.ts ?? pattern.points[key].index;
    byFingerprint.set(patternFingerprint(pattern.name, pattern.direction, times), pattern);
  }
  for (const pattern of live) {
    const times = {} as Record<PointKey, number>;
    for (const key of POINT_KEYS) times[key] = bars[pattern.points[key].index]?.ts ?? pattern.points[key].index;
    byFingerprint.set(patternFingerprint(pattern.name, pattern.direction, times), pattern);
  }
  return [...byFingerprint.values()].sort((a, b) => b.score - a.score);
}

/**
 * Resolve archived patterns against the bars that came after their D point.
 * Conservative on purpose: inside one bar the stop wins a tie. Pending rows
 * keep their measured progress and are re-checked as more bars arrive.
 */
export function updateArchiveOutcomes(bars: Bar[], symbol: string, frame: string): number {
  if (!bars.length) return 0;
  const rows = readRows();
  const wanted = archiveKey(symbol, frame);
  const tsList = bars.map((b) => Number(b.ts));
  let changed = 0;
  for (const row of rows) {
    if (archiveKey(row.symbol, row.frame) !== wanted) continue;
    if (row.outcome === 'tp' || row.outcome === 'sl') continue;
    const dTs = Number(row.times?.D);
    if (!Number.isFinite(dTs) || dTs <= 0) continue;
    const fromTs = Math.max(dTs, Number(row.detectedTs) || 0);
    let start = 0;
    while (start < tsList.length && tsList[start] <= fromTs) start += 1;
    if (start >= bars.length) continue;
    const isBull = row.direction === 'bull';
    let outcome: 'tp' | 'sl' | 'pending' = 'pending';
    let atTs = 0;
    let count = bars.length - start;
    for (let j = start; j < bars.length; j += 1) {
      const b = bars[j];
      const hitSl = isBull ? b.l <= row.sl : b.h >= row.sl;
      const hitTp = isBull ? b.h >= row.tp1 : b.l <= row.tp1;
      if (hitSl) { outcome = 'sl'; atTs = Number(b.ts); count = j - start + 1; break; }
      if (hitTp) { outcome = 'tp'; atTs = Number(b.ts); count = j - start + 1; break; }
    }
    if (row.outcome !== outcome || row.outcomeBars !== count) {
      row.outcome = outcome;
      row.outcomeBars = count;
      if (atTs) row.outcomeAt = atTs;
      changed += 1;
    }
  }
  if (changed) writeRows(rows);
  return changed;
}

export interface ArchiveStat {
  name: string;
  total: number;
  tp: number;
  sl: number;
  pending: number;
  /** tp / (tp + sl), 0 when nothing resolved yet. */
  winRate: number;
  /** Mean reward/risk of the patterns (from the stored stops and targets). */
  avgRR: number;
  /** Expected R per trade: winRate*avgRR - (1-winRate). */
  expectancy: number;
  /** Break-even hit rate implied by the average target/stop distances. */
  chance: number;
  /** Round-trip cost (0.02% of price) expressed in R. */
  avgCostR: number;
  /** Expectancy after that cost: what a trader would actually keep. */
  expectancyNet: number;
  avgBars: number;
}

/** Grouped performance of every archived pattern (all symbols/frames). */
export function archiveStats(): ArchiveStat[] {
  const byName = new Map<string, ArchivedHarmonic[]>();
  for (const row of readRows()) {
    const list = byName.get(row.name) || [];
    list.push(row);
    byName.set(row.name, list);
  }
  const out: ArchiveStat[] = [];
  for (const [name, list] of byName) {
    const tp = list.filter((r) => r.outcome === 'tp').length;
    const sl = list.filter((r) => r.outcome === 'sl').length;
    const pending = list.length - tp - sl;
    const decided = tp + sl;
    const winRate = decided ? tp / decided : 0;
    const rrs = list
      .map((r) => {
        const d = Number(r.prices?.D);
        const risk = Math.abs(d - Number(r.sl));
        const reward = Math.abs(Number(r.tp1) - d);
        return risk > 0 && Number.isFinite(reward) ? reward / risk : NaN;
      })
      .filter((v) => Number.isFinite(v) && v > 0);
    const avgRR = rrs.length ? rrs.reduce((a, b) => a + b, 0) / rrs.length : 0;
    const bars = list.map((r) => Number(r.outcomeBars)).filter((v) => Number.isFinite(v) && v > 0);
    const dists = list.map((r) => {
      const d = Number(r.prices?.D);
      return { tp: Math.abs(Number(r.tp1) - d), sl: Math.abs(d - Number(r.sl)), price: d };
    }).filter((v) => Number.isFinite(v.tp) && Number.isFinite(v.sl) && v.sl > 0);
    const avgTp = dists.length ? dists.reduce((a, b) => a + b.tp, 0) / dists.length : 0;
    const avgSl = dists.length ? dists.reduce((a, b) => a + b.sl, 0) / dists.length : 0;
    // A driftless path reaches the target first with probability SL/(TP+SL):
    // the benchmark any win rate must beat.
    const chance = avgTp + avgSl > 0 ? avgSl / (avgTp + avgSl) : 0;
    // Round-trip cost (spread + fees ≈ 0.02% of price) converted to R.
    const avgCostR = avgSl > 0
      ? dists.reduce((a, b) => a + (b.price * 0.0002) / b.sl, 0) / Math.max(1, dists.length)
      : 0;
    const expectancy = winRate * avgRR - (1 - winRate);
    out.push({
      name,
      total: list.length,
      tp, sl, pending,
      winRate,
      avgRR,
      expectancy,
      chance,
      avgCostR,
      expectancyNet: winRate * Math.max(0, avgRR - avgCostR) - (1 - winRate) * (1 + avgCostR),
      avgBars: bars.length ? Math.round(bars.reduce((a, b) => a + b, 0) / bars.length) : 0,
    });
  }
  return out.sort((a, b) => b.total - a.total);
}
