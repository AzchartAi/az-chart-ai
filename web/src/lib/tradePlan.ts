/**
 * AZ Chart.ai — Dynamic structural trade-plan engine.
 *
 * Every displayed level is derived from real price structure, not a fixed
 * percentage:
 *   1. Stop-loss sits behind the last confirmed swing (pivot) with an ATR buffer.
 *   2. Risk = |entry - stop|.
 *   3. Each school proposes its own reward ladder (Gann / SMC / Elliott /
 *      Harmonics / Price-Action / Quant / Volume), snapped to the nearest real
 *      swing level when one is close enough.
 *   4. Targets are then backtested bar-by-bar on the loaded history so the
 *      win-rate shown to the user is measured, not invented.
 *
 * The engine is deterministic and pure so it can run in the browser and in tests.
 */
import type { BarLite } from './marketContext';
import {
  costInR,
  DEFAULT_COST_MODEL,
  factoryVerdict,
  maxDrawdownR,
  tStat,
  type FactoryVerdictKind,
} from './costs';

export type Direction = 'long' | 'short';

export interface TradeTarget {
  /** TP1, TP2, ... */
  label: string;
  price: number;
  /** Reward / risk multiple at this target. */
  rr: number;
  /** Where the price came from. */
  source: 'structure' | 'fib' | 'atr' | 'liquidity' | 'sq9' | 'wave' | 'measured' | 'poc';
  /** Optional cluster strength when several schools agree (fusion only). */
  strength?: number;
  schools?: string[];
  hit?: boolean;
  /** Measured historical hit-rate (%) for this exact level position, when known. */
  winRate?: number;
  /** Sample size behind winRate. */
  samples?: number;
}

export interface TradePlan {
  id: string;
  direction: Direction;
  entry: number;
  sl: number;
  /** Entry-to-stop distance in price units. */
  risk: number;
  /** Risk as a percentage of entry. */
  riskPct: number;
  targets: TradeTarget[];
  /** Reward / risk of the final target. */
  rr: number;
  /** Calibrated 0-100 confidence; set by the scanner from historical stats. */
  confidence: number;
  anchorIndex: number;
  anchorTime: number;
  pattern: string;
  school: string;
  frame: string;
  /** One-line human explanation of how the levels were built. */
  reason: string;
  /** The structural (pre-buffer) swing price used for the stop. */
  structuralStop: number;
  /** Nearest opposing swing beyond entry - the full-leg (peak-to-trough) extent. */
  legTarget: number;
  /** Price step used by the "+TP" button to extend beyond the last level,
   *  derived from this school's own geometry spacing. */
  extensionStep: number;
}

export interface PlanEvaluation {
  completed: boolean;
  hitSl: boolean;
  /** Per-target hit flags, in order. */
  targetHits: boolean[];
  hitTp1: boolean;
  hitTp2: boolean;
  hitTp3: boolean;
  /** How many targets were hit before the stop. */
  targetsHit: number;
  /** Realised R multiple using the "exit all at last hit target" rule. */
  rMultiple: number;
  /** Round-trip cost of this plan in R (fees+spread+slippage), always >= 0. */
  costR?: number;
  /** rMultiple minus costR (0 while incomplete). */
  netRMultiple?: number;
  /** Maximum favourable excursion in R. */
  mfeR: number;
  /** Maximum adverse excursion in R (positive number). */
  maeR: number;
  barsToResult: number;
  /** True when price reached the opposing swing (full leg) before the stop. */
  reachedLeg: boolean;
}

export interface PatternStat {
  key: string;
  label: string;
  school: string;
  samples: number;
  tp1Wins: number;
  tp2Wins: number;
  tp3Wins: number;
  winRate: number;
  winRateTp2: number;
  winRateTp3: number;
  /** Measured hit-rate (%) per target level index (TP1..TPn). */
  levelRates: number[];
  /** % of trades reaching the opposing swing (full leg) before the stop. */
  legRate: number;
  /** Median maximum favourable excursion in R. */
  medianMfeR: number;
  profitFactor: number;
  expectancy: number;
  avgRr: number;
  qualified: boolean;
  /** Net expectancy (R) after the default round-trip cost model. */
  netExpectancy: number;
  /** Mean round-trip cost across this pattern's decided trades, in R. */
  avgCostR: number;
  /** t-stat of the net R series. */
  tStat: number;
  /** Largest peak-to-trough fall of cumulative net R. */
  maxDrawdownR: number;
  /** Factory grading of the NET series (PASS/PAPER/REJECT). */
  verdict: FactoryVerdictKind;
  /** True only on PASS — the sole gate the paper autopilot may auto-place. */
  factoryQualified: boolean;
}

export interface BacktestSummary {
  samples: number;
  completed: number;
  tp1Wins: number;
  tp2Wins: number;
  tp3Wins: number;
  winRate: number;
  winRateTp2: number;
  winRateTp3: number;
  /** Measured hit-rate (%) per target level index (TP1..TPn). */
  levelRates: number[];
  /** % of decided trades reaching the opposing swing (full leg). */
  legRate: number;
  /** Median maximum favourable excursion in R across decided trades. */
  medianMfeR: number;
  profitFactor: number;
  expectancy: number;
  avgRr: number;
  /** Net expectancy (R) after costs — the headline number for the factory. */
  netExpectancy: number;
  /** Mean round-trip cost in R across decided trades. */
  avgCostR: number;
  /** t-stat of the net R series (decided trades, chronological). */
  tStat: number;
  /** Largest peak-to-trough fall of cumulative net R. */
  maxDrawdownR: number;
}

/** Per-school reward profile. `ladder` values are R multiples tried in order. */
export interface RewardProfile {
  ladder: number[];
  /** Max distance (in R) a structural level may be from the ideal multiple to snap. */
  snapTolerance: number;
  /** Stop buffer as a fraction of ATR behind the swing. */
  stopBufferAtr: number;
  /** Preferred target source order. */
  prefer: 'structure' | 'fib' | 'atr' | 'liquidity';
}

const PROFILES: Record<string, RewardProfile> = {
  // Gann: square-of-nine / angle levels → fib-flavoured multiples.
  gann: { ladder: [1, 1.618, 2.618, 4.236], snapTolerance: 0.35, stopBufferAtr: 0.35, prefer: 'fib' },
  // SMC/ICT: opposing liquidity first, then measured moves.
  smc: { ladder: [1, 2, 3.5, 5], snapTolerance: 0.5, stopBufferAtr: 0.25, prefer: 'liquidity' },
  // Elliott: wave projections.
  elliott: { ladder: [1, 1.618, 2.618, 3.618], snapTolerance: 0.3, stopBufferAtr: 0.4, prefer: 'fib' },
  // Harmonics: PRZ / measured move.
  harmonics: { ladder: [1, 1.272, 1.618, 2.24], snapTolerance: 0.3, stopBufferAtr: 0.3, prefer: 'fib' },
  // Price action: next high/low then equal-measured move.
  priceAction: { ladder: [1, 1.5, 2.5, 4], snapTolerance: 0.55, stopBufferAtr: 0.3, prefer: 'structure' },
  // Quant: ATR/statistical bands.
  quant: { ladder: [1.5, 2.5, 4, 6], snapTolerance: 0.4, stopBufferAtr: 0.5, prefer: 'atr' },
  // Volume: POC / value-area edges then extension.
  volume: { ladder: [1, 2, 3, 4.5], snapTolerance: 0.5, stopBufferAtr: 0.35, prefer: 'liquidity' },
  omni: { ladder: [1, 1.618, 2.618, 4], snapTolerance: 0.5, stopBufferAtr: 0.3, prefer: 'structure' },
};

export function rewardProfile(school: string): RewardProfile {
  return PROFILES[school] ?? PROFILES.omni;
}

const finite = (value: unknown, fallback = 0): number =>
  typeof value === 'number' && Number.isFinite(value) ? value : fallback;

const round = (value: number, ref = 1): number => {
  const digits = ref < 1 ? 5 : ref < 10 ? 4 : ref < 1000 ? 2 : 2;
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
};

/** Wilder-style average true range over `length` bars ending at `end`. */
export function atr(bars: BarLite[], end: number, length = 14): number {
  const last = Math.min(Math.max(0, end), bars.length - 1);
  const start = Math.max(1, last - length + 1);
  let sum = 0;
  let count = 0;
  for (let i = start; i <= last; i++) {
    const bar = bars[i];
    const prev = bars[i - 1];
    if (!bar || !prev) continue;
    sum += Math.max(bar.h - bar.l, Math.abs(bar.h - prev.c), Math.abs(bar.l - prev.c));
    count += 1;
  }
  if (!count) return Math.max(1e-6, finite(bars[last]?.c, 1) * 0.004);
  return sum / count;
}

export interface Swing {
  index: number;
  type: 'high' | 'low';
  price: number;
}

/** Confirmed fractal pivots (left/right bars on each side). Cached per bars array. */
const SWING_CACHE = new WeakMap<BarLite[], Swing[]>();

export function swings(bars: BarLite[], left = 2, right = 2): Swing[] {
  if (left === 2 && right === 2) {
    const cached = SWING_CACHE.get(bars);
    if (cached) return cached;
  }
  const out: Swing[] = [];
  for (let i = left; i < bars.length - right; i++) {
    const bar = bars[i];
    if (!bar) continue;
    let isHigh = true;
    let isLow = true;
    for (let j = i - left; j <= i + right; j++) {
      if (j === i) continue;
      const other = bars[j];
      if (!other) continue;
      if (other.h >= bar.h) isHigh = false;
      if (other.l <= bar.l) isLow = false;
    }
    if (isHigh) out.push({ index: i, type: 'high', price: bar.h });
    else if (isLow) out.push({ index: i, type: 'low', price: bar.l });
  }
  if (left === 2 && right === 2) SWING_CACHE.set(bars, out);
  return out;
}

/** Most recent confirmed swing of a type strictly before `before` and within `lookback` bars. */
export function lastSwing(
  bars: BarLite[],
  type: 'high' | 'low',
  before: number,
  lookback = 160,
  pivots?: Swing[],
): Swing | null {
  const from = Math.max(0, before - lookback);
  const list = pivots ?? swings(bars);
  for (let i = list.length - 1; i >= 0; i--) {
    const swing = list[i];
    if (swing.type === type && swing.index >= from && swing.index < before) return swing;
  }
  return null;
}

/** Structural levels beyond the entry that a target can snap to. */
function structureLevels(
  bars: BarLite[],
  entry: number,
  direction: Direction,
  before: number,
  lookback = 160,
  pivots?: Swing[],
): number[] {
  const list = pivots ?? swings(bars);
  const from = Math.max(0, before - lookback);
  const levels: number[] = [];
  for (const swing of list) {
    if (swing.index < from || swing.index >= before) continue;
    if (direction === 'long' && swing.type === 'high' && swing.price > entry) levels.push(swing.price);
    if (direction === 'short' && swing.type === 'low' && swing.price < entry) levels.push(swing.price);
  }
  return levels.sort((a, b) => (direction === 'long' ? a - b : b - a));
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/** Volume-weighted typical price over the last `length` bars up to `index` (POC proxy). */
function pocPrice(bars: BarLite[], index: number, length = 50): number {
  const start = Math.max(0, index - length + 1);
  let weighted = 0;
  let volume = 0;
  for (let i = start; i <= index; i++) {
    const bar = bars[i];
    if (!bar) continue;
    const v = finite(bar.v, 0);
    const typical = (finite(bar.h, bar.c) + finite(bar.l, bar.c) + finite(bar.c, 0)) / 3;
    weighted += typical * v;
    volume += v;
  }
  if (volume <= 0) return finite(bars[index]?.c, 1);
  return weighted / volume;
}

interface GeometryLevel { price: number; source: TradeTarget['source'] }

/**
 * School-native geometry levels beyond entry, nearest first.
 * These are merged smartly with the calibrated R-ladder targets:
 * Gann = square-of-nine roots, SMC = opposing liquidity swings,
 * Elliott/Harmonics/PriceAction = measured-move & fib projections of the
 * incoming leg, Quant = ATR bands, Volume = POC / value-area edges.
 */
function geometryLevels(
  school: string,
  direction: Direction,
  entry: number,
  vol: number,
  legLen: number,
  structural: number[],
  bars: BarLite[],
  index: number,
): GeometryLevel[] {
  const sign = direction === 'long' ? 1 : -1;
  const beyond = (price: number) => Number.isFinite(price) && (direction === 'long' ? price > entry : price < entry);
  const byDistance = (a: GeometryLevel, b: GeometryLevel) => Math.abs(a.price - entry) - Math.abs(b.price - entry);
  let levels: GeometryLevel[] = [];

  switch (school) {
    case 'gann': {
      const root = Math.sqrt(Math.max(entry, 1e-9));
      for (let k = 1; k <= 5; k++) {
        const price = (root + sign * k) ** 2;
        if (beyond(price)) levels.push({ price, source: 'sq9' });
      }
      break;
    }
    case 'smc':
      levels = structural.slice(0, 4).map((price) => ({ price, source: 'liquidity' as const }));
      break;
    case 'elliott':
      levels = [0.618, 1, 1.618, 2.618].map((f) => ({ price: entry + sign * legLen * f, source: 'wave' as const }));
      break;
    case 'harmonics':
      levels = [0.618, 1, 1.272, 1.618].map((f) => ({ price: entry + sign * legLen * f, source: 'measured' as const }));
      break;
    case 'priceAction': {
      levels = [1, 1.5, 2].map((f) => ({ price: entry + sign * legLen * f, source: 'measured' as const }));
      if (structural[0] != null) levels.unshift({ price: structural[0], source: 'structure' });
      break;
    }
    case 'quant':
      levels = [1, 1.5, 2, 2.5].map((f) => ({ price: entry + sign * vol * f, source: 'atr' as const }));
      break;
    case 'volume': {
      const poc = pocPrice(bars, index);
      levels = [
        { price: poc, source: 'poc' as const },
        { price: poc + vol * 0.7, source: 'poc' as const },
        { price: poc - vol * 0.7, source: 'poc' as const },
        { price: poc + sign * vol * 1.4, source: 'poc' as const },
      ];
      break;
    }
    default:
      levels = structural.slice(0, 4).map((price) => ({ price, source: 'structure' as const }));
  }

  return levels.filter((level) => beyond(level.price)).sort(byDistance);
}

export interface BuildPlanInput {
  school: string;
  frame: string;
  direction: Direction;
  bars: BarLite[];
  index: number;
  pattern: string;
  /** Optional candidate stop override (e.g. an order-block edge). */
  stopHint?: number;
  id?: string;
}

/** Build one dynamic trade plan anchored at `index`. */
export function buildTradePlan(input: BuildPlanInput): TradePlan {
  const { school, frame, direction, bars, pattern } = input;
  const index = clamp(Math.floor(input.index), 0, Math.max(0, bars.length - 1));
  const bar = bars[index] ?? { c: 1, h: 1, l: 1 };
  const entry = finite(bar.c, 1);
  const profile = rewardProfile(school);
  const vol = Math.max(atr(bars, index), entry * 0.0015);
  const buffer = vol * profile.stopBufferAtr;
  const pivots = swings(bars);

  const swingType: 'high' | 'low' = direction === 'long' ? 'low' : 'high';
  const structuralSwing = lastSwing(bars, swingType, index, 200, pivots);
  let structuralStop = structuralSwing?.price ?? (direction === 'long' ? entry - vol * 1.5 : entry + vol * 1.5);
  let anchored = Boolean(structuralSwing);
  if (typeof input.stopHint === 'number' && Number.isFinite(input.stopHint)) {
    const hint = input.stopHint;
    const valid = direction === 'long' ? hint < entry : hint > entry;
    if (valid) {
      structuralStop = hint;
      anchored = true;
    }
  }
  // Safety buffer behind the real swing so normal wicks do not stop us out.
  if (anchored) {
    structuralStop = direction === 'long' ? structuralStop - buffer : structuralStop + buffer;
  }

  // Guard rails: stop far enough from noise, but not absurdly wide.
  const rawRisk = Math.abs(entry - structuralStop);
  const minRisk = vol * 0.6;
  const maxRisk = vol * 4;
  const risk = clamp(rawRisk, minRisk, maxRisk);
  const sl = direction === 'long' ? entry - risk : entry + risk;

  // Incoming leg length (previous pivot -> stop pivot): the measuring rod
  // for the measured-move / wave-projection geometry generators.
  const stopPivotPos = structuralSwing
    ? pivots.findIndex((p) => p.index === structuralSwing.index && p.type === structuralSwing.type)
    : -1;
  const prevPivot = stopPivotPos > 0 ? pivots[stopPivotPos - 1] : undefined;
  const legLen = structuralSwing && prevPivot
    ? Math.abs(structuralSwing.price - prevPivot.price)
    : vol * 2;

  const structural = structureLevels(bars, entry, direction, index, 240, pivots);
  const ladder = profile.ladder.length ? profile.ladder : [1, 2, 3];
  const ladderTargets: TradeTarget[] = [];
  let lastPrice = entry;

  ladder.forEach((rr, i) => {
    const ideal = direction === 'long' ? entry + risk * rr : entry - risk * rr;
    // Snap to the closest real structural level within tolerance.
    let price = ideal;
    let source: TradeTarget['source'] = profile.prefer === 'atr' ? 'atr' : 'fib';
    let bestDist = Math.abs(ideal - entry) * profile.snapTolerance + risk * 0.05;
    for (const level of structural) {
      const dist = Math.abs(level - ideal);
      const beyond = direction === 'long' ? level > entry + risk * 0.4 : level < entry - risk * 0.4;
      if (!beyond) continue;
      if (dist <= bestDist) {
        bestDist = dist;
        price = level;
        source = 'structure';
      }
    }
    // Keep targets strictly ordered; if a structural snap overshoots, fall back
    // to the R-multiple ideal but never step behind the previous target.
    const minGap = risk * 0.1;
    if (direction === 'long') {
      const floor = lastPrice + minGap;
      if (!(price >= floor)) price = Math.max(ideal, floor);
    } else {
      const ceil = lastPrice - minGap;
      if (!(price <= ceil)) price = Math.min(ideal, ceil);
    }
    lastPrice = price;
    const realisedRr = Math.abs(price - entry) / risk;
    ladderTargets.push({
      label: `TP${i + 1}`,
      price: round(price, entry),
      rr: Math.round(realisedRr * 100) / 100,
      source,
    });
  });

  // Smart merge: school geometry levels + calibrated R-ladder levels,
  // deduplicated by proximity and ordered by distance from entry.
  const geometry = geometryLevels(school, direction, entry, vol, legLen, structural, bars, index);
  const mergedPool: { price: number; source: TradeTarget['source'] }[] = [
    ...geometry.map((level) => ({ price: level.price, source: level.source })),
    ...ladderTargets.map((target) => ({ price: target.price, source: target.source })),
  ].sort((a, b) => Math.abs(a.price - entry) - Math.abs(b.price - entry));
  const dedupeTol = Math.max(risk * 0.25, entry * 0.0012);
  const kept: { price: number; source: TradeTarget['source'] }[] = [];
  for (const item of mergedPool) {
    if (kept.length >= 5) break;
    // Skip levels implausibly close to entry to count as a real take-profit.
    if (!kept.length && Math.abs(item.price - entry) < risk * 0.3) continue;
    const lastKept = kept[kept.length - 1];
    if (lastKept && Math.abs(item.price - lastKept.price) <= dedupeTol) continue;
    kept.push(item);
  }
  const targets: TradeTarget[] = kept.map((item, i) => ({
    label: `TP${i + 1}`,
    price: round(item.price, entry),
    rr: Math.round((Math.abs(item.price - entry) / risk) * 100) / 100,
    source: item.source,
  }));

  const legTarget = structural[0] ?? geometry[0]?.price ?? targets[targets.length - 1]?.price ?? entry;
  const geoGaps: number[] = [];
  for (let i = 1; i < geometry.length; i++) geoGaps.push(Math.abs(geometry[i].price - geometry[i - 1].price));
  const extensionStep = clamp(
    geoGaps.length ? geoGaps[0] : legLen * 0.618,
    risk * 0.25,
    Math.max(risk * 0.5, legLen * 2),
  );

  const finalRr = targets.length ? targets[targets.length - 1].rr : 0;
  const stopSource = structuralSwing ? 'آخر قاع/قمة مؤكدة' : 'ATR';
  const reason = direction === 'long'
    ? `الوقف خلف ${stopSource} (${round(structuralStop, entry)}) + وسادة ${profile.stopBufferAtr}×ATR؛ الأهداف مدمجة: مستويات هندسية للمدرسة + سلم مُعايَر ${ladder.join(' / ')}R مع محاذاة أقرب قمة حقيقية.`
    : `الوقف خلف ${stopSource} (${round(structuralStop, entry)}) + وسادة ${profile.stopBufferAtr}×ATR؛ الأهداف مدمجة: مستويات هندسية للمدرسة + سلم مُعايَر ${ladder.join(' / ')}R مع محاذاة أقرب قاع حقيقي.`;

  return {
    id: input.id ?? `${school}-${frame}-${index}-${pattern}`,
    direction,
    entry: round(entry, entry),
    sl: round(sl, entry),
    risk: round(risk, entry),
    riskPct: Math.round((risk / entry) * 10000) / 100,
    targets,
    rr: finalRr,
    confidence: 0,
    anchorIndex: index,
    anchorTime: barTime(bar),
    pattern,
    school,
    frame,
    reason,
    structuralStop: round(structuralStop, entry),
    legTarget: round(legTarget, entry),
    extensionStep: round(extensionStep, entry),
  };
}

function barTime(bar: BarLite | undefined): number {
  if (!bar) return 0;
  if (typeof bar.ts === 'number' && Number.isFinite(bar.ts)) return bar.ts > 1e12 ? Math.floor(bar.ts / 1000) : Math.floor(bar.ts);
  if (typeof bar.t === 'number' && Number.isFinite(bar.t)) return bar.t > 1e12 ? Math.floor(bar.t / 1000) : Math.floor(bar.t);
  const parsed = Date.parse(String(bar.t ?? ''));
  return Number.isFinite(parsed) ? Math.floor(parsed / 1000) : 0;
}

/**
 * Walk forward from the anchor and score the plan.
 * Conservative rule: if a single bar touches both stop and a target, the stop wins.
 */
export function evaluatePlan(plan: TradePlan, bars: BarLite[], maxBars = 160): PlanEvaluation {
  const targetHits = plan.targets.map(() => false);
  let targetsHit = 0;
  let reachedLeg = false;
  const risk = Math.max(plan.risk, 1e-9);
  const costR = costInR(plan.entry, risk, DEFAULT_COST_MODEL);
  let mfeR = 0;
  let maeR = 0;
  const legTarget = finite(plan.legTarget, 0);
  const legValid = legTarget > 0 && (plan.direction === 'long' ? legTarget > plan.entry : legTarget < plan.entry);
  const end = Math.min(bars.length, plan.anchorIndex + maxBars);

  for (let i = plan.anchorIndex + 1; i < end; i++) {
    const bar = bars[i];
    if (!bar) continue;
    const favourable = plan.direction === 'long' ? bar.h - plan.entry : plan.entry - bar.l;
    const adverse = plan.direction === 'long' ? plan.entry - bar.l : bar.h - plan.entry;
    mfeR = Math.max(mfeR, favourable / risk);
    maeR = Math.max(maeR, adverse / risk);

    const stopHit = plan.direction === 'long' ? bar.l <= plan.sl : bar.h >= plan.sl;
    if (stopHit) {
      return {
        completed: true,
        hitSl: targetsHit === 0,
        targetHits,
        hitTp1: targetHits[0] ?? false,
        hitTp2: targetHits[1] ?? false,
        hitTp3: targetHits[2] ?? false,
        targetsHit,
        rMultiple: targetsHit > 0 ? plan.targets[targetsHit - 1].rr : -1,
        costR: Math.round(costR * 10000) / 10000,
        netRMultiple: Math.round(((targetsHit > 0 ? plan.targets[targetsHit - 1].rr : -1) - costR) * 10000) / 10000,
        mfeR: Math.round(mfeR * 100) / 100,
        maeR: Math.round(maeR * 100) / 100,
        barsToResult: i - plan.anchorIndex,
        reachedLeg,
      };
    }

    if (legValid && !reachedLeg) {
      reachedLeg = plan.direction === 'long' ? bar.h >= legTarget : bar.l <= legTarget;
    }

    for (let t = targetsHit; t < plan.targets.length; t++) {
      const target = plan.targets[t];
      const reached = plan.direction === 'long' ? bar.h >= target.price : bar.l <= target.price;
      if (!reached) break;
      targetHits[t] = true;
      targetsHit = t + 1;
    }
    if (targetsHit >= plan.targets.length) {
      return {
        completed: true,
        hitSl: false,
        targetHits,
        hitTp1: targetHits[0] ?? false,
        hitTp2: targetHits[1] ?? false,
        hitTp3: targetHits[2] ?? false,
        targetsHit,
        rMultiple: plan.targets[targetsHit - 1].rr,
        costR: Math.round(costR * 10000) / 10000,
        netRMultiple: Math.round((plan.targets[targetsHit - 1].rr - costR) * 10000) / 10000,
        mfeR: Math.round(mfeR * 100) / 100,
        maeR: Math.round(maeR * 100) / 100,
        barsToResult: i - plan.anchorIndex,
        reachedLeg,
      };
    }
  }

  return {
    completed: false,
    hitSl: false,
    targetHits,
    hitTp1: targetHits[0] ?? false,
    hitTp2: targetHits[1] ?? false,
    hitTp3: targetHits[2] ?? false,
    targetsHit,
    rMultiple: targetsHit > 0 ? plan.targets[targetsHit - 1].rr : 0,
    costR: Math.round(costR * 10000) / 10000,
    netRMultiple: 0,
    mfeR: Math.round(mfeR * 100) / 100,
    maeR: Math.round(maeR * 100) / 100,
    barsToResult: end - plan.anchorIndex,
    reachedLeg,
  };
}

export interface EvaluatedPlan {
  plan: TradePlan;
  evaluation: PlanEvaluation;
}

/** Aggregate stats from evaluated plans. Headline win-rate uses TP1 (first target). */
export function summarise(evaluated: EvaluatedPlan[]): BacktestSummary {
  const completed = evaluated.filter((item) => item.evaluation.completed);
  const decided = completed.length ? completed : evaluated;
  const count = decided.length;
  const tp1Wins = decided.filter((item) => item.evaluation.hitTp1).length;
  const tp2Wins = decided.filter((item) => item.evaluation.hitTp2).length;
  const tp3Wins = decided.filter((item) => item.evaluation.hitTp3).length;
  let grossWin = 0;
  let grossLoss = 0;
  let rSum = 0;
  let rrSum = 0;
  for (const item of decided) {
    const r = item.evaluation.rMultiple;
    rSum += r;
    rrSum += item.plan.rr;
    if (r > 0) grossWin += r;
    else if (r < 0) grossLoss += Math.abs(r);
  }
  const pf = grossLoss > 0 ? grossWin / grossLoss : grossWin > 0 ? 99 : 0;
  const levelRates: number[] = [];
  for (let lvl = 0; lvl < 5; lvl++) {
    const wins = decided.filter((item) => item.evaluation.targetHits[lvl]).length;
    levelRates.push(count ? Math.round((wins / count) * 100) : 0);
  }
  const legWins = decided.filter((item) => item.evaluation.reachedLeg).length;
  const mfeValues = decided.map((item) => item.evaluation.mfeR).sort((a, b) => a - b);
  const medianMfeR = mfeValues.length
    ? Math.round(mfeValues[Math.floor(mfeValues.length / 2)] * 100) / 100
    : 0;
  const netItems = completed.length ? completed : [];
  const netSeries = netItems.map((item) => (
    item.evaluation.netRMultiple ?? (item.evaluation.rMultiple - costInR(item.plan.entry, item.plan.risk, DEFAULT_COST_MODEL))
  ));
  const avgCostR = netItems.length
    ? netItems.reduce((sum, item) => sum + (item.evaluation.costR ?? costInR(item.plan.entry, item.plan.risk, DEFAULT_COST_MODEL)), 0) / netItems.length
    : 0;
  return {
    samples: evaluated.length,
    completed: completed.length,
    tp1Wins,
    tp2Wins,
    tp3Wins,
    winRate: count ? Math.round((tp1Wins / count) * 100) : 0,
    winRateTp2: count ? Math.round((tp2Wins / count) * 100) : 0,
    winRateTp3: count ? Math.round((tp3Wins / count) * 100) : 0,
    levelRates,
    legRate: count ? Math.round((legWins / count) * 100) : 0,
    medianMfeR,
    profitFactor: Math.round(pf * 100) / 100,
    expectancy: count ? Math.round((rSum / count) * 100) / 100 : 0,
    avgRr: count ? Math.round((rrSum / count) * 100) / 100 : 0,
    netExpectancy: netSeries.length ? Math.round((netSeries.reduce((a, b) => a + b, 0) / netSeries.length) * 10000) / 10000 : 0,
    avgCostR: Math.round(avgCostR * 10000) / 10000,
    tStat: Math.round(tStat(netSeries) * 100) / 100,
    maxDrawdownR: maxDrawdownR(netSeries),
  };
}

export interface PatternGroup {
  key: string;
  label: string;
  school: string;
  evaluated: EvaluatedPlan[];
}

/** Group evaluated plans by pattern and produce per-pattern statistics. */
export function patternStats(
  groups: PatternGroup[],
  options: { minSamples?: number; threshold?: number; trials?: number } = {},
): PatternStat[] {
  const minSamples = options.minSamples ?? 6;
  const threshold = options.threshold ?? 75;
  return groups
    .map((group) => {
      const summary = summarise(group.evaluated);
      const label = group.evaluated[0]?.plan.pattern ?? group.label;
      const netSeries = group.evaluated
        .filter((item) => item.evaluation.completed)
        .map((item) => item.evaluation.netRMultiple ?? (item.evaluation.rMultiple - (item.evaluation.costR ?? 0)));
      const verdict = factoryVerdict(netSeries, { trials: options.trials, avgCostR: summary.avgCostR });
      return {
        key: group.key,
        label,
        school: group.school,
        samples: summary.samples,
        tp1Wins: summary.tp1Wins,
        tp2Wins: summary.tp2Wins,
        tp3Wins: summary.tp3Wins,
        winRate: summary.winRate,
        winRateTp2: summary.winRateTp2,
        winRateTp3: summary.winRateTp3,
        levelRates: summary.levelRates,
        legRate: summary.legRate,
        medianMfeR: summary.medianMfeR,
        profitFactor: summary.profitFactor,
        expectancy: summary.expectancy,
        avgRr: summary.avgRr,
        qualified: summary.samples >= minSamples && summary.winRate >= threshold && summary.expectancy > 0,
        netExpectancy: summary.netExpectancy,
        avgCostR: summary.avgCostR,
        tStat: summary.tStat,
        maxDrawdownR: summary.maxDrawdownR,
        verdict: verdict.verdict,
        factoryQualified: verdict.verdict === 'PASS',
      };
    })
    .sort((a, b) => {
      if (a.factoryQualified !== b.factoryQualified) return a.factoryQualified ? -1 : 1;
      if (a.verdict !== b.verdict) return a.verdict === 'PASS' ? -1 : a.verdict === 'PAPER' && b.verdict === 'REJECT' ? -1 : 1;
      if (a.qualified !== b.qualified) return a.qualified ? -1 : 1;
      return b.winRate - a.winRate || b.netExpectancy - a.netExpectancy || b.samples - a.samples;
    });
}

export interface FusedTarget {
  price: number;
  rr: number;
  schools: string[];
  strength: number;
  label: string;
}

export interface FusionResult {
  direction: Direction | null;
  entry: number;
  sl: number;
  risk: number;
  riskPct: number;
  confidence: number;
  targets: FusedTarget[];
  agreeingSchools: string[];
  votes: { school: string; direction: Direction; weight: number }[];
  reason: string;
}

/**
 * Fuse several school plans into one consensus trade.
 * Targets within `tolerance` of each other are clustered; a cluster backed by
 * more schools ranks higher. Direction follows the weighted vote.
 */
export function fusePlans(plans: TradePlan[]): FusionResult | null {
  const usable = plans.filter((plan) => plan && Number.isFinite(plan.entry) && plan.risk > 0 && plan.targets.length > 0);
  if (!usable.length) return null;

  const voteLong = usable.filter((plan) => plan.direction === 'long').length;
  const voteShort = usable.length - voteLong;
  // Tie = no consensus: abstain instead of defaulting to long.
  if (voteLong === voteShort) return null;
  const direction: Direction = voteLong > voteShort ? 'long' : 'short';
  const aligned = usable.filter((plan) => plan.direction === direction);
  if (!aligned.length) return null;

  const entries = aligned.map((plan) => plan.entry).sort((a, b) => a - b);
  const entry = entries[Math.floor(entries.length / 2)];
  // Deepest stop among aligned plans (safest common invalidation).
  const sl = direction === 'long'
    ? Math.min(...aligned.map((plan) => plan.sl))
    : Math.max(...aligned.map((plan) => plan.sl));
  const risk = Math.max(Math.abs(entry - sl), entry * 0.0005);

  const tolerance = Math.max(entry * 0.0025, risk * 0.25);
  const raw: { price: number; schools: string[]; rr: number }[] = [];
  aligned.forEach((plan) => {
    plan.targets.forEach((target) => {
      raw.push({ price: target.price, schools: [plan.school], rr: Math.abs(target.price - entry) / risk });
    });
  });
  raw.sort((a, b) => (direction === 'long' ? a.price - b.price : b.price - a.price));

  const clusters: { price: number; schools: Set<string>; values: number[]; rrSum: number; rrCount: number }[] = [];
  for (const item of raw) {
    const last = clusters[clusters.length - 1];
    if (last && Math.abs(item.price - (last.values.reduce((s, v) => s + v, 0) / last.values.length)) <= tolerance) {
      last.values.push(item.price);
      item.schools.forEach((school) => last.schools.add(school));
      last.rrSum += item.rr;
      last.rrCount += 1;
    } else {
      clusters.push({ price: item.price, schools: new Set(item.schools), values: [item.price], rrSum: item.rr, rrCount: 1 });
    }
  }

  const targets: FusedTarget[] = clusters
    .map((cluster) => {
      const price = cluster.values.reduce((s, v) => s + v, 0) / cluster.values.length;
      const rr = cluster.rrCount ? cluster.rrSum / cluster.rrCount : Math.abs(price - entry) / risk;
      return {
        price: round(price, entry),
        rr: Math.round(rr * 100) / 100,
        schools: [...cluster.schools],
        strength: cluster.schools.size,
        label: '',
      };
    })
    .filter((target) => (direction === 'long' ? target.price > entry + risk * 0.3 : target.price < entry - risk * 0.3) && target.rr >= 1.5)
    .sort((a, b) => (direction === 'long' ? a.price - b.price : b.price - a.price))
    .slice(0, 5)
    .map((target, index) => ({ ...target, label: `TP${index + 1}` }));

  if (!targets.length) return null;

  const strongest = Math.max(...targets.map((target) => target.strength));
  const baseConfidence = aligned.reduce((sum, plan) => sum + (plan.confidence || 70), 0) / aligned.length;
  // Opposing schools downgrade confidence (6 pts each) — never ignored.
  const opposingCount = usable.length - aligned.length;
  const confidence = Math.round(clamp(baseConfidence + (strongest - 1) * 4 + (aligned.length - 1) * 1.5 - opposingCount * 6, 0, 99));
  const agreeingSchools = [...new Set(aligned.map((plan) => plan.school))];

  return {
    direction,
    entry: round(entry, entry),
    sl: round(sl, entry),
    risk: round(risk, entry),
    riskPct: Math.round((risk / entry) * 10000) / 100,
    confidence,
    targets,
    agreeingSchools,
    votes: usable.map((plan) => ({ school: plan.school, direction: plan.direction, weight: 1 })),
    reason: `إجماع ${agreeingSchools.length} مدارس على اتجاه ${direction === 'long' ? 'شراء' : 'بيع'}؛ الوقف الأبعد ${round(sl, entry)} والأهداف المجمّعة ${targets.length} بمستويات متقاربة.`,
  };
}
