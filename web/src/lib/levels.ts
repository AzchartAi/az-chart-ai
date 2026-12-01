import type { Bar } from './gann';

export type LevelCondition = 'bull' | 'bear' | 'neutral' | 'touch';
export type LevelKind = 'high' | 'low' | 'close' | 'open';

export interface LadderLevel {
  key: string;
  frame: string;
  label: string;
  price: number;
  kind: LevelKind;
  condition: LevelCondition;
  color: string;
  distancePct: number;
  time: string;
  /** Strategy anchors derived from this level and the next one in the ladder. */
  sl: number;
  tp: number;
  rare: boolean;
}

export interface LevelLadder {
  symbol: string;
  price: number;
  from: string;
  to: string;
  levels: LadderLevel[];
  condition: LevelCondition;
  bias: 'long' | 'short' | 'range';
  scannedBars: number;
}

const CONDITION_COLORS: Record<LevelCondition, string> = {
  bull: '#34d399',
  bear: '#fb7185',
  neutral: '#e8c87e',
  touch: '#38bdf8',
};

function finite(value: unknown): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : NaN;
}

function bucketKey(ts: number, seconds: number): number {
  return Math.floor(ts / seconds) * seconds;
}

function monthKey(t: string): string {
  return String(t || '').slice(0, 7);
}

/** Group bars by a real calendar month or by a fixed seconds bucket. */
function groupBars(bars: Bar[], seconds: number | 'month'): Bar[] {
  const out: Bar[] = [];
  for (const bar of bars) {
    if (!bar || !Number.isFinite(bar.ts) || !Number.isFinite(bar.c)) continue;
    const key = seconds === 'month' ? monthKey(bar.t) : String(bucketKey(bar.ts, seconds));
    const last = out[out.length - 1] as (Bar & { _key?: string }) | undefined;
    if (!last || last._key !== key) {
      out.push({ ...bar, _key: key } as Bar);
      continue;
    }
    last.h = Math.max(last.h, finite(bar.h) || bar.c);
    last.l = Math.min(last.l, finite(bar.l) || bar.c);
    last.c = bar.c;
    last.v += finite(bar.v) || 0;
  }
  return out;
}

function conditionAt(price: number, low: number, high: number): LevelCondition {
  if (!(price > 0) || !(high > 0) || !(low > 0)) return 'neutral';
  const span = Math.max(high - low, price * 0.0001);
  if (price > high * 1.0002) return 'bull';
  if (price < low * 0.9998) return 'bear';
  if (price >= low - span * 0.08 && price <= low + span * 0.08) return 'touch';
  if (price >= high - span * 0.08 && price <= high + span * 0.08) return 'touch';
  return 'neutral';
}

function makeLevel(
  frame: string,
  label: string,
  bar: Bar,
  kind: LevelKind,
  price: number,
  currentPrice: number,
  nextAnchor: number,
  rare: boolean,
): LadderLevel | null {
  const value = finite(price);
  if (!(value > 0)) return null;
  const distancePct = currentPrice > 0 ? ((value - currentPrice) / currentPrice) * 100 : 0;
  const lo = finite(bar.l) || value;
  const hi = finite(bar.h) || value;
  const condition = conditionAt(currentPrice, Math.min(lo, hi), Math.max(lo, hi));
  const bullish = condition === 'bull' || (condition === 'touch' && currentPrice >= value);
  const sl = bullish ? Math.min(lo, hi) : Math.max(lo, hi);
  const tp = finite(nextAnchor) > 0 ? nextAnchor : value * (bullish ? 1.02 : 0.98);
  return {
    key: `${frame}-${label}-${kind}`,
    frame,
    label,
    price: value,
    kind,
    condition,
    color: CONDITION_COLORS[condition],
    distancePct,
    time: String(bar.t || ''),
    sl,
    tp,
    rare,
  };
}

/**
 * Full-history multi-frame level ladder.
 *
 * The aggregation always starts from the first loaded bar — never from the
 * visible chart window — so a small frame (1m/15m) still carries the complete
 * trading history of that asset. Every call with a new live price recomputes
 * the conditions from scratch.
 */
export function buildLevelLadder(
  symbol: string,
  frame: string,
  daily: Bar[],
  bars: Bar[],
  price: number,
): LevelLadder {
  const allDaily = Array.isArray(daily) ? daily : [];
  const allBars = Array.isArray(bars) ? bars : [];
  const livePrice = finite(price) > 0 ? price : (allBars[allBars.length - 1]?.c || allDaily[allDaily.length - 1]?.c || 0);
  const levels: LadderLevel[] = [];

  const monthly = groupBars(allDaily, 'month');
  const biweekly = groupBars(allDaily, 14 * 86400);
  const weekly = groupBars(allDaily, 7 * 86400);
  const dailyGroups = groupBars(allDaily, 86400);

  const pushPeriod = (source: Bar[], group: string, labelPrefix: string, rare: boolean) => {
    if (!source.length) return;
    const current = source[source.length - 1];
    const previous = source.length > 1 ? source[source.length - 2] : current;
    const nextHigh = Math.max(finite(current.h) || 0, finite(previous.h) || 0) * 1.01;
    const nextLow = Math.min(finite(current.l) || Infinity, finite(previous.l) || Infinity) * 0.99;
    const rows: [string, Bar, LevelKind, number][] = [
      [`${labelPrefix} High`, current, 'high', finite(current.h) || current.c],
      [`${labelPrefix} Low`, current, 'low', finite(current.l) || current.c],
      [`${labelPrefix} Close`, previous, 'close', previous.c],
      [`${labelPrefix} Open`, current, 'open', finite(current.o) || current.c],
    ];
    for (const [label, bar, kind, value] of rows) {
      const level = makeLevel(group, label, bar, kind, value, livePrice,
        value >= livePrice ? nextHigh : nextLow, rare);
      if (level) levels.push(level);
    }
  };

  pushPeriod(monthly, '1M', 'شهري', true);
  pushPeriod(biweekly, '2W', 'أسبوعين', true);
  pushPeriod(weekly, '1W', 'أسبوعي', false);
  pushPeriod(dailyGroups, '1D', 'يومي', false);

  const intradayFrames: { id: string; seconds: number }[] = [
    { id: '4H', seconds: 4 * 3600 },
    { id: '1H', seconds: 3600 },
    { id: '30m', seconds: 1800 },
    { id: '15m', seconds: 900 },
    { id: '5m', seconds: 300 },
    { id: '1m', seconds: 60 },
  ];
  for (const item of intradayFrames) {
    if (frame.toLowerCase() === item.id.toLowerCase() || allBars.length > 0) {
      const grouped = groupBars(allBars, item.seconds);
      if (grouped.length) pushPeriod(grouped.slice(-8), item.id, item.id, item.id === '1m' || item.id === '5m');
    }
  }

  const unique = new Map<string, LadderLevel>();
  for (const level of levels) if (!unique.has(level.key)) unique.set(level.key, level);
  const ordered = Array.from(unique.values()).sort((a, b) => b.price - a.price);
  const bullCount = ordered.filter((level) => level.condition === 'bull').length;
  const bearCount = ordered.filter((level) => level.condition === 'bear').length;
  const bias: LevelLadder['bias'] = bullCount > bearCount ? 'long' : bearCount > bullCount ? 'short' : 'range';
  const condition: LevelCondition = bias === 'long' ? 'bull' : bias === 'short' ? 'bear' : 'neutral';

  return {
    symbol,
    price: livePrice,
    from: allBars[0]?.t || allDaily[0]?.t || '',
    to: allBars[allBars.length - 1]?.t || allDaily[allDaily.length - 1]?.t || '',
    levels: ordered,
    condition,
    bias,
    scannedBars: allBars.length || allDaily.length,
  };
}

/** The closest level above/below price supplies the strategy TP and SL anchors. */
export function nearestAnchors(ladder: LevelLadder): { sl: number; tp: number; long: boolean } {
  const above = ladder.levels.filter((level) => level.price > ladder.price).sort((a, b) => a.price - b.price)[0];
  const below = ladder.levels.filter((level) => level.price < ladder.price).sort((a, b) => b.price - a.price)[0];
  if (ladder.bias === 'short') {
    return { sl: above?.price ?? ladder.price * 1.01, tp: below?.price ?? ladder.price * 0.99, long: false };
  }
  return { sl: below?.price ?? ladder.price * 0.99, tp: above?.price ?? ladder.price * 1.01, long: true };
}
