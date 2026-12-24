import type { Bar } from './gann';
import type { HarmonicPattern } from './harmonics';

/**
 * Pattern index (Stage 2): a queryable IndexedDB index over detected harmonic
 * patterns, keyed by a UTC-normalised fingerprint so repeated scans only add
 * genuinely new patterns instead of rewriting the whole archive.
 *
 * Time handling: bar.ts is epoch seconds (UTC). Every timestamp stored here is
 * normalised with Math.floor so the index never depends on the browser's local
 * timezone or DST.
 */
export interface PatternIndexEntry {
  key: string;
  symbol: string;
  frame: string;
  name: string;
  direction: 'bull' | 'bear';
  /** UTC epoch seconds for the XABCD anchor bars. */
  times: { X: number; A: number; B: number; C: number; D: number };
  prices: { X: number; A: number; B: number; C: number; D: number };
  przLow: number;
  przHigh: number;
  tp1: number;
  tp2: number;
  sl: number;
  score: number;
  tier: string;
  scale: number;
  completed: boolean;
  detectedTs: number;
}

export interface PatternIndexFilter {
  symbol?: string;
  frame?: string;
  name?: string;
  direction?: 'bull' | 'bear';
}

export interface PatternIndexSummary {
  total: number;
  names: Record<string, number>;
  frames: Record<string, number>;
}

const DB_NAME = 'az-pattern-index-v1';
const STORE = 'entries';
const SYMBOL_FRAME = 'by-symbol-frame';
const BY_NAME = 'by-name';
const POINT_KEYS = ['X', 'A', 'B', 'C', 'D'] as const;

let dbPromise: Promise<IDBDatabase> | null = null;

function openIndexDb(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE)) {
        const store = db.createObjectStore(STORE, { keyPath: 'key' });
        store.createIndex(SYMBOL_FRAME, ['symbol', 'frame'], { unique: false });
        store.createIndex(BY_NAME, 'name', { unique: false });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => { dbPromise = null; reject(req.error); };
  });
  return dbPromise;
}

/** UTC epoch seconds for bar index `idx`, preferring the numeric ts field. */
function barUtcSeconds(bars: Bar[], idx: number): number | null {
  const bar = bars[idx];
  if (!bar) return null;
  if (Number.isFinite(bar.ts)) return Math.floor(bar.ts);
  const parsed = Date.parse(bar.t);
  return Number.isFinite(parsed) ? Math.floor(parsed / 1000) : null;
}

export function patternIndexKey(
  symbol: string,
  frame: string,
  name: string,
  direction: string,
  times: Record<(typeof POINT_KEYS)[number], number>,
): string {
  return `${symbol.toLowerCase()}|${frame}|${name}|${direction}|${POINT_KEYS.map((k) => times[k]).join('-')}`;
}

export function toIndexEntry(
  symbol: string,
  frame: string,
  pattern: HarmonicPattern,
  bars: Bar[],
): PatternIndexEntry | null {
  const times = {} as PatternIndexEntry['times'];
  const prices = {} as PatternIndexEntry['prices'];
  for (const key of POINT_KEYS) {
    const point = pattern.points[key];
    if (!point || !Number.isFinite(point.price)) return null;
    const sec = barUtcSeconds(bars, point.index);
    if (sec == null) return null;
    times[key] = sec;
    prices[key] = point.price;
  }
  return {
    key: patternIndexKey(symbol, frame, pattern.name, pattern.direction, times),
    symbol: symbol.toLowerCase(),
    frame,
    name: pattern.name,
    direction: pattern.direction,
    times,
    prices,
    przLow: pattern.prz.low,
    przHigh: pattern.prz.high,
    tp1: pattern.tp1,
    tp2: pattern.tp2,
    sl: pattern.sl,
    score: pattern.score,
    tier: pattern.tier,
    scale: pattern.scale,
    completed: pattern.completed,
    detectedTs: Date.now(),
  };
}

/** Incremental index write: only patterns whose UTC fingerprint is new are put. */
export async function indexPatterns(
  symbol: string,
  frame: string,
  patterns: HarmonicPattern[],
  bars: Bar[],
): Promise<{ added: number; total: number }> {
  if (!patterns.length) return { added: 0, total: 0 };
  const entries: PatternIndexEntry[] = [];
  for (const pattern of patterns) {
    const entry = toIndexEntry(symbol, frame, pattern, bars);
    if (entry) entries.push(entry);
  }
  if (!entries.length) return { added: 0, total: 0 };

  const db = await openIndexDb();
  const existing = await new Promise<Set<string>>((resolve, reject) => {
    const tx = db.transaction(STORE, 'readonly');
    const index = tx.objectStore(STORE).index(SYMBOL_FRAME);
    const req = index.getAllKeys(IDBKeyRange.only([symbol.toLowerCase(), frame]));
    req.onsuccess = () => resolve(new Set(req.result.map(String)));
    req.onerror = () => reject(req.error);
  });

  const missing = entries.filter((entry) => !existing.has(entry.key));
  if (missing.length) {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE, 'readwrite');
      const store = tx.objectStore(STORE);
      for (const entry of missing) store.put(entry);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }
  return { added: missing.length, total: existing.size + missing.length };
}

export async function queryPatternIndex(filter: PatternIndexFilter = {}): Promise<PatternIndexEntry[]> {
  const db = await openIndexDb();
  const symbol = filter.symbol?.toLowerCase();
  const entries = await new Promise<PatternIndexEntry[]>((resolve, reject) => {
    const tx = db.transaction(STORE, 'readonly');
    const store = tx.objectStore(STORE);
    let req: IDBRequest<PatternIndexEntry[]>;
    if (symbol && filter.frame) {
      req = store.index(SYMBOL_FRAME).getAll(IDBKeyRange.only([symbol, filter.frame]));
    } else if (filter.name) {
      req = store.index(BY_NAME).getAll(IDBKeyRange.only(filter.name));
    } else {
      req = store.getAll();
    }
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  return entries.filter((entry) => (
    (!symbol || entry.symbol === symbol)
    && (!filter.frame || entry.frame === filter.frame)
    && (!filter.name || entry.name === filter.name)
    && (!filter.direction || entry.direction === filter.direction)
  ));
}

export async function patternIndexSummary(): Promise<PatternIndexSummary> {
  const entries = await queryPatternIndex();
  const names: Record<string, number> = {};
  const frames: Record<string, number> = {};
  for (const entry of entries) {
    names[entry.name] = (names[entry.name] || 0) + 1;
    frames[entry.frame] = (frames[entry.frame] || 0) + 1;
  }
  return { total: entries.length, names, frames };
}

/** Clear the index (used by regression probes; never called by the app). */
export async function clearPatternIndex(): Promise<void> {
  const db = await openIndexDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite');
    tx.objectStore(STORE).clear();
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}
