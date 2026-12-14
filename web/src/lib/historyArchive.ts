import type { Bar } from './gann';
import { canUseRest, fetchBinanceKlines, TIMEFRAME_INTERVAL } from './data';
import { auditBarsForHistory, type SchoolSetup } from './schoolEngine';
import { displayFrame, type AiSetup } from './aiConfluence';

/**
 * Past-analyzer archive: paginates the exchange from the symbol's first
 * candle to the last closed bar, then runs the same school engine used by
 * the live scanner over those real bars (point-in-time, no look-ahead).
 *
 * Per-frame budgets keep small timeframes practical: windows are spread
 * across the entire lifespan, so the card list starts at the earliest candle
 * and ends at the most recent one. `sampled` reports when the range was
 * covered by spread windows instead of every single candle.
 */
export interface HistoryArchive {
  symbol: string;
  frame: string;
  school: string;
  firstTs: number;
  lastTs: number;
  bars: number;
  requests: number;
  sampled: boolean;
  setups: AiSetup[];
  schools: number;
}

interface CacheEntry { at: number; data: HistoryArchive }
const CACHE = new Map<string, CacheEntry>();
const INFLIGHT = new Map<string, Promise<HistoryArchive>>();
const TTL = 20 * 60 * 1000;
const MAX_CARDS = 240;

/** Request budget per frame (each request returns 1000 klines). */
const MAX_WINDOWS: Record<string, number> = {
  '1m': 28, '5m': 28, '15m': 28, '30m': 28,
  '1h': 28, '2h': 24, '4h': 24, '6h': 20, '12h': 16,
  '1D': 10, '3D': 8, '1W': 6, '1M': 6,
};

const INTERVAL_MS: Record<string, number> = { m: 60_000, h: 3_600_000, d: 86_400_000, w: 604_800_000, M: 2_592_000_000 };

function pairFor(symbolCode: string): string {
  const upper = symbolCode.trim().toUpperCase();
  if (!upper) return '';
  if (upper.endsWith('USDT')) return upper;
  return `${upper}USDT`;
}

function intervalMsFor(interval: string): number {
  const match = /^(\d+)([mhdwM])$/.exec(interval);
  if (!match) return 3_600_000;
  return Math.max(60_000, Number(match[1]) * (INTERVAL_MS[match[2]] || 3_600_000));
}

function stamp(ts: number): string {
  if (!Number.isFinite(ts) || ts <= 0) return '';
  return new Date(ts * 1000).toISOString().slice(0, 10);
}

function mapSetup(setup: SchoolSetup, school: string, symbol: string, frame: string, probabilityOverride?: number): AiSetup {
  const long = setup.direction === 'long';
  const entry = setup.entry;
  const pad = Math.max(setup.risk * 0.08, entry * 0.0005);
  const measured = Number.isFinite(probabilityOverride) ? Number(probabilityOverride) : NaN;
  // Never turn a legitimate 0% measured rate into a fabricated 50%.
  const base = Number.isFinite(measured) ? measured : (Number.isFinite(setup.confidence) ? setup.confidence : 50);
  const probability = Math.max(1, Math.min(99, Math.round(base)));
  const tier: AiSetup['tier'] = probability >= 90 ? 'ULTRA' : probability >= 80 ? 'HIGH' : 'VALIDATED';
  const schoolId = school === 'harmonics' ? 'harmonic' : school;
  const entryDate = stamp(setup.anchorTime);
  const exitDate = stamp(Number(setup.resultTime) || setup.anchorTime);
  const targets = setup.targetsHit || 0;
  return {
    id: `history-${school}-${setup.id}`,
    symbol,
    frame,
    direction: long ? 'long' : 'short',
    probability,
    tier,
    zone: { low: entry - pad, high: entry + pad },
    entry: { low: entry - pad, high: entry + pad },
    tp1: setup.tp1 || setup.targets[0]?.price || entry,
    tp2: setup.tp2 || setup.targets[1]?.price || setup.tp1 || entry,
    sl: setup.sl,
    schools: [{
      school: schoolId as unknown as AiSetup['schools'][number]['school'],
      label: setup.label,
      detail: setup.pattern,
      price: entry,
      index: setup.anchorIndex,
    }],
    manipulation: 'none',
    note: `${setup.pattern} · ${targets} هدف · ${setup.rMultiple}R`,
    historicalScore: probability,
    time: entryDate,
    range: 'historical',
    timeframe: displayFrame(frame),
    chartFrame: frame,
    symbolKey: symbol,
    targetIndex: setup.anchorIndex,
    historicalRange: exitDate && exitDate !== entryDate ? `${entryDate} → ${exitDate}` : entryDate,
    confirmingSchools: [setup.school || school],
  };
}

/** Convert the live chart futureSetup into an AiSetup card (same levels). */
export function futureSchoolSetupToAiSetup(setup: SchoolSetup, school: string, symbol: string, frame: string): AiSetup {
  const ai = mapSetup(setup, school, symbol, frame);
  return {
    ...ai,
    id: `chart-live-${setup.id}`,
    range: 'live',
    stage: 'fusion',
    historicalRange: undefined,
    time: stamp(setup.anchorTime),
    confirmingSchools: [setup.school || school],
  };
}

/** Evenly thin the merged list while always keeping the first and last trade. */
function downsample<T>(rows: T[], max: number): T[] {
  if (rows.length <= max) return rows;
  const out: T[] = [];
  for (let i = 0; i < max; i++) {
    out.push(rows[Math.round((i * (rows.length - 1)) / (max - 1))]);
  }
  return out;
}

async function buildArchive(symbolKey: string, frame: string, school: string): Promise<HistoryArchive> {
  const empty: HistoryArchive = {
    symbol: symbolKey, frame, school, firstTs: 0, lastTs: 0, bars: 0, requests: 0, sampled: false, setups: [], schools: 0,
  };
  if (typeof window === 'undefined' || !canUseRest(symbolKey)) return empty;
  const pair = pairFor(symbolKey);
  const interval = TIMEFRAME_INTERVAL[frame] || TIMEFRAME_INTERVAL[frame.toLowerCase()] || '4h';
  const intervalMs = intervalMsFor(interval);

  const firstBatch = await fetchBinanceKlines(pair, interval, 1000, undefined, 0).catch(() => [] as Bar[]);
  if (!firstBatch.length) return empty;
  const firstTs = Number(firstBatch[0]?.ts) || 0;
  const lastBatch = await fetchBinanceKlines(pair, interval, 1000).catch(() => [] as Bar[]);
  const lastTs = Number(lastBatch[lastBatch.length - 1]?.ts) || Math.floor(Date.now() / 1000);

  const span = Math.max(0, lastTs - firstTs) * 1000;
  const windowMs = intervalMs * 1000 * 0.92; // window covers slightly under 1000 bars; overlap closes gaps
  const needed = Math.max(1, Math.ceil(span / Math.max(windowMs, 1)));
  const budget = MAX_WINDOWS[frame] ?? 20;
  const windows = Math.max(1, Math.min(budget, needed));
  const sampled = needed > windows;

  const starts = new Set<number>([0]);
  for (let i = 1; i < windows; i++) {
    starts.add(Math.round(firstTs * 1000 + (span * i) / windows));
  }
  const batches = await Promise.all([...starts].map((start) =>
    fetchBinanceKlines(pair, interval, 1000, undefined, start).catch(() => [] as Bar[]),
  ));
  batches.push(firstBatch);
  if (lastBatch.length) batches.push(lastBatch);

  const byTs = new Map<number, Bar>();
  for (const batch of batches) {
    for (const bar of batch) {
      if (bar && Number.isFinite(bar.ts) && Number.isFinite(bar.c)) byTs.set(bar.ts, bar);
    }
  }
  const bars = [...byTs.values()].sort((a, b) => a.ts - b.ts);
  if (!bars.length) return { ...empty, requests: batches.length, firstTs, lastTs };

  // Split into contiguous runs so trade evaluation never jumps a gap.
  const runs: Bar[][] = [];
  let run: Bar[] = [];
  for (const bar of bars) {
    const prev = run[run.length - 1];
    if (prev && (bar.ts - prev.ts) * 1000 > intervalMs * 2.5) {
      if (run.length >= 12) runs.push(run);
      run = [];
    }
    run.push(bar);
  }
  if (run.length >= 12) runs.push(run);

  const families = school === 'omni' ? 7 : 1;
  const perRun = Math.max(4, Math.min(40, Math.floor(MAX_CARDS / Math.max(1, runs.length * families))));
  const raw: SchoolSetup[] = [];
  for (const chunk of runs) {
    // BarLite wants numeric `t`; keep the exchange timestamp for anchoring.
    const lite = chunk.map((bar) => ({ ts: bar.ts, t: bar.ts, c: bar.c, h: bar.h, l: bar.l, v: bar.v }));
    raw.push(...auditBarsForHistory(school, frame, lite, perRun));
  }
  // One measured win-rate per school family across the whole archive, so a
  // historical card's probability is a real aggregate, never a fabricated 50.
  const rates = new Map<string, number>();
  const counts = new Map<string, { wins: number; total: number }>();
  for (const setup of raw) {
    const key = setup.school || school;
    const row = counts.get(key) ?? { wins: 0, total: 0 };
    row.total += 1;
    if (setup.rMultiple > 0) row.wins += 1;
    counts.set(key, row);
  }
  counts.forEach((row, key) => { if (row.total > 0) rates.set(key, Math.round((row.wins / row.total) * 100)); });
  const globalWins = raw.filter((setup) => setup.rMultiple > 0).length;
  const globalRate = raw.length ? Math.round((globalWins / raw.length) * 100) : 50;
  const merged = raw.map((setup) => {
    const key = setup.school || school;
    return mapSetup(setup, key, symbolKey, frame, rates.get(key) ?? globalRate);
  });
  merged.sort((a, b) => String(a.time).localeCompare(String(b.time)));
  const setups = downsample(merged, MAX_CARDS);

  return {
    symbol: symbolKey,
    frame,
    school,
    firstTs,
    lastTs: Number(bars[bars.length - 1]?.ts) || lastTs,
    bars: bars.length,
    requests: batches.length,
    sampled,
    setups,
    schools: new Set(setups.flatMap((s) => s.confirmingSchools || [])).size,
  };
}

export async function loadHistoryArchive(
  symbolKey: string,
  frame: string,
  school: string,
  force = false,
): Promise<HistoryArchive> {
  const key = `${symbolKey}:${frame}:${school}`;
  const cached = CACHE.get(key);
  if (!force && cached && Date.now() - cached.at < TTL) return cached.data;
  const running = INFLIGHT.get(key);
  if (running) return running;
  const task = buildArchive(symbolKey, frame, school)
    .then((data) => {
      CACHE.set(key, { at: Date.now(), data });
      return data;
    })
    .finally(() => { INFLIGHT.delete(key); });
  INFLIGHT.set(key, task);
  return task;
}
