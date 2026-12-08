import type { Bar } from './gann';
import type { HarmonicPattern } from './harmonics';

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
}

export const HARMONIC_ARCHIVE_KEY = 'az-harmonic-archive-v1';
const MAX_DEVICE_PATTERNS = 6000;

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
  try {
    const raw = window.localStorage.getItem(HARMONIC_ARCHIVE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as ArchivedHarmonic[];
    if (!Array.isArray(parsed)) return [];
    const wanted = archiveKey(symbol, frame);
    return parsed.filter((row) => isArchived(row) && archiveKey(row.symbol, row.frame) === wanted);
  } catch {
    return [];
  }
}

/** Persist every newly detected pattern on this device. Returns patterns added. */
export function persistDeviceArchive(
  patterns: HarmonicPattern[],
  bars: Bar[],
  symbol: string,
  frame: string,
): number {
  try {
    const raw = window.localStorage.getItem(HARMONIC_ARCHIVE_KEY);
    const existing: ArchivedHarmonic[] = raw ? (JSON.parse(raw) as ArchivedHarmonic[]) : [];
    const rows = Array.isArray(existing) ? existing.filter(isArchived) : [];
    const seen = new Set(rows.map((row) => row.key));
    let added = 0;
    for (const pattern of patterns) {
      const archived = toArchived(pattern, bars, symbol, frame, 'device');
      if (!archived || seen.has(archived.key)) continue;
      seen.add(archived.key);
      rows.push(archived);
      added += 1;
    }
    if (!added) return 0;
    const trimmed = rows.length > MAX_DEVICE_PATTERNS ? rows.slice(rows.length - MAX_DEVICE_PATTERNS) : rows;
    window.localStorage.setItem(HARMONIC_ARCHIVE_KEY, JSON.stringify(trimmed));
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
