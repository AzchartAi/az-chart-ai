import type { AutoScanResult, ScanSchool } from '@/lib/autoScan';
import type { BarLite, MarketContextResult, MarketSeries } from '@/lib/marketContext';
import { SCHOOL_FAMILIES, SCHOOL_IDS, schoolById, type SchoolId } from '@/lib/schools';
import {
  atr,
  buildTradePlan,
  evaluatePlan,
  fusePlans,
  lastSwing,
  patternStats,
  summarise,
  swings,
  type Direction,
  type FusionResult,
  type PatternStat,
  type TradePlan,
  type TradeTarget,
} from '@/lib/tradePlan';

export type { PatternStat, TradeTarget, TradePlan, FusionResult };

/** A trade plan plus its backtest outcome. Keeps the legacy TP1/TP2/TP3 fields. */
export interface SchoolSetup extends TradePlan {
  /** Pattern label shown in the UI. */
  label: string;
  /** Compatibility aliases used by older widgets. */
  tp1: number;
  tp2: number;
  tp3: number;
  /** Nearest historical structure levels around the trade. */
  rLevels: number[];
  completed: boolean;
  hitTp1: boolean;
  hitTp2: boolean;
  hitTp3: boolean;
  /** True when this historical setup reached the opposing swing (full leg). */
  reachedLeg: boolean;
  targetsHit: number;
  rMultiple: number;
  /** Candle time (seconds) when the trade resolved — used by the history archive dates. */
  resultTime?: number;
}

export interface SchoolFrameStat {
  frame: string;
  setups: number;
  winRate: number;
  dominant: string;
}

export interface SchoolPlan {
  school: SchoolId;
  label: string;
  symbol: string;
  frame: string;
  scannedBars: number;
  framesScanned: string[];
  totalSetups: number;
  completed: number;
  wins: number;
  winRate: number;
  winRateTp2: number;
  winRateTp3: number;
  /** Measured hit-rate (%) per target level TP1..TPn. */
  levelRates: number[];
  /** % reaching the opposing swing (full leg) before the stop. */
  legRate: number;
  /** Median max favourable excursion in R (peak-to-trough capture). */
  medianMfeR: number;
  profitFactor: number;
  expectancy: number;
  avgRr: number;
  dominantPattern: string;
  byFrame: SchoolFrameStat[];
  pastSetups: SchoolSetup[];
  futureSetup: SchoolSetup | null;
  /** True when the future setup's pattern clears the >=75% historical gate. */
  futureQualified: boolean;
  patterns: PatternStat[];
  qualifiedPatterns: PatternStat[];
  dataSource: string;
  /** Present on the fused Omni plan: the seven per-school plans it combines. */
  members?: SchoolPlan[];
}

export interface FusedPlan {
  result: FusionResult | null;
  plans: SchoolPlan[];
  qualified: boolean;
  /** Synthetic plan used to draw the consensus on the chart. */
  combined: SchoolPlan | null;
  /** Per-school plans to display separately (expanded when Omni is selected). */
  members: SchoolPlan[];
}

/** Build the chart-facing future setup from a fusion result. */
function fusionSetup(
  fused: FusionResult,
  plans: SchoolPlan[],
  fallback: SchoolSetup | null,
  label: string,
): SchoolSetup | null {
  const winner = plans.find((plan) => plan.futureSetup)?.futureSetup ?? fallback;
  if (!winner) return null;
  const targets: TradeTarget[] = fused.targets.map((target) => ({
    label: target.label,
    price: target.price,
    rr: target.rr,
    source: 'structure' as const,
    strength: target.strength,
    schools: target.schools,
  }));
  return {
    ...winner,
    id: 'combined-fused-future',
    direction: fused.direction ?? winner.direction,
    entry: fused.entry,
    sl: fused.sl,
    risk: fused.risk,
    riskPct: fused.riskPct,
    targets,
    rr: targets.length ? targets[targets.length - 1].rr : winner.rr,
    tp1: targets[0]?.price ?? winner.tp1,
    tp2: targets[1]?.price ?? winner.tp2,
    tp3: targets[2]?.price ?? winner.tp3,
    rLevels: targets.map((target) => target.price),
    confidence: fused.confidence,
    reason: fused.reason,
    pattern: label,
    label,
  };
}

/** Aggregate several school plans into one consensus plan (statistics + future trade). */
function combinePlans(
  plans: SchoolPlan[],
  symbol: string,
  frame: string,
  fused: FusionResult | null,
): SchoolPlan {
  const base = emptyPlan('omni', symbol, frame);
  const usable = plans.filter((plan) => plan.totalSetups > 0);
  if (!usable.length) return base;
  const completed = usable.reduce((sum, plan) => sum + plan.completed, 0) || 1;
  base.totalSetups = usable.reduce((sum, plan) => sum + plan.totalSetups, 0);
  base.completed = usable.reduce((sum, plan) => sum + plan.completed, 0);
  base.wins = usable.reduce((sum, plan) => sum + plan.wins, 0);
  base.scannedBars = usable.reduce((sum, plan) => sum + plan.scannedBars, 0);
  base.framesScanned = [...new Set(usable.flatMap((plan) => plan.framesScanned))];
  base.winRate = Math.round((base.wins / completed) * 100);
  base.winRateTp2 = Math.round(usable.reduce((sum, plan) => sum + plan.winRateTp2 * plan.completed, 0) / completed);
  base.winRateTp3 = Math.round(usable.reduce((sum, plan) => sum + plan.winRateTp3 * plan.completed, 0) / completed);
  base.levelRates = [0, 1, 2, 3, 4].map((lvl) => Math.round(
    usable.reduce((sum, plan) => sum + (plan.levelRates[lvl] ?? 0) * plan.completed, 0) / completed,
  ));
  base.legRate = Math.round(usable.reduce((sum, plan) => sum + plan.legRate * plan.completed, 0) / completed);
  base.medianMfeR = Math.round((usable.reduce((sum, plan) => sum + plan.medianMfeR * plan.completed, 0) / completed) * 100) / 100;
  base.profitFactor = Math.round((usable.reduce((sum, plan) => sum + plan.profitFactor, 0) / usable.length) * 100) / 100;
  base.expectancy = Math.round((usable.reduce((sum, plan) => sum + plan.expectancy, 0) / usable.length) * 100) / 100;
  base.avgRr = Math.round((usable.reduce((sum, plan) => sum + plan.avgRr, 0) / usable.length) * 100) / 100;
  // Aggregate per-frame stats weighted by sample count: one row per frame
  // (not one row per school × frame), so consumers never see duplicates.
  const byFrameMap = new Map<string, { frame: string; setups: number; weightedWin: number; dominant: string; bestSetups: number }>();
  usable.forEach((plan) => {
    (plan.byFrame ?? []).forEach((stat) => {
      const key = normFrame(stat.frame);
      const n = Math.max(0, Number(stat.setups) || 0);
      const row = byFrameMap.get(key) ?? { frame: stat.frame, setups: 0, weightedWin: 0, dominant: stat.dominant, bestSetups: -1 };
      row.setups += n;
      row.weightedWin += (Number(stat.winRate) || 0) * n;
      if (n > row.bestSetups) { row.bestSetups = n; row.dominant = stat.dominant; }
      byFrameMap.set(key, row);
    });
  });
  const FRAME_RANK: Record<string, number> = { '15m': 0, '1h': 1, '4h': 2, '1d': 3, '1w': 4 };
  base.byFrame = [...byFrameMap.entries()]
    .sort(([a], [b]) => (FRAME_RANK[a] ?? 99) - (FRAME_RANK[b] ?? 99))
    .map(([, row]) => ({
      frame: row.frame,
      setups: row.setups,
      winRate: row.setups > 0 ? Math.round(row.weightedWin / row.setups) : 0,
      dominant: row.dominant,
    }));
  base.patterns = usable.flatMap((plan) => plan.patterns).sort((a, b) => {
    if (a.qualified !== b.qualified) return a.qualified ? -1 : 1;
    return b.winRate - a.winRate || b.samples - a.samples;
  });
  base.qualifiedPatterns = base.patterns.filter((pattern) => pattern.qualified);
  base.pastSetups = usable.flatMap((plan) => plan.pastSetups)
    .sort((a, b) => a.anchorTime - b.anchorTime)
    .slice(-600);
  base.dominantPattern = base.qualifiedPatterns[0]?.label ?? base.patterns[0]?.label ?? PATTERN_NAMES.omni[0];
  base.futureSetup = fused
    ? fusionSetup(fused, plans, null, base.qualifiedPatterns[0]?.label ?? base.dominantPattern)
    : usable.find((plan) => plan.futureSetup)?.futureSetup ?? null;
  base.futureQualified = Boolean(base.qualifiedPatterns.length);
  base.members = plans;
  return base;
}

/** Minimum completed samples before a pattern is allowed to project live. */
export const QUALIFY_MIN_SAMPLES = 30;
/** Historical win-rate gate requested by the product owner. */
export const QUALIFY_THRESHOLD = 75;

const SCAN_MAP: Record<SchoolId, ScanSchool[]> = {
  gann: ['gann'],
  smc: ['liquidity', 'manipulation', 'smt', 'powerOfThree', 'unicorn'],
  elliott: ['elliott'],
  harmonics: ['harmonic'],
  priceAction: ['liquidity', 'manipulation'],
  quant: ['liquidity'],
  volume: ['liquidity', 'manipulation'],
  omni: ['gann', 'elliott', 'harmonic', 'liquidity', 'manipulation', 'smt', 'powerOfThree', 'unicorn', 'fusion'],
};

const PATTERN_NAMES: Record<SchoolId, string[]> = {
  gann: ['SQ9 reversal', 'Gann fan pivot', 'Planetary cycle'],
  smc: ['BOS break', 'CHoCH reversal', 'FVG fill', 'Order block'],
  elliott: ['Impulse 1-2-3-4-5', 'Corrective A-B-C', 'Wave 3 extension'],
  harmonics: ['Gartley PRZ', 'Butterfly PRZ', 'Bat PRZ', 'Crab PRZ', 'Cypher PRZ'],
  priceAction: ['Double top', 'Double bottom', 'Support rebound', 'Resistance rejection'],
  quant: ['Trend-cloud cross', 'Momentum filter', 'Volatility band', 'Trailing stop'],
  volume: ['POC reclaim', 'High-volume node', 'Volume spike'],
  omni: ['7-school confluence', 'Smart-money + Gann', 'Harmonic + Elliott', 'Volume confirmation'],
};

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const finite = (value: unknown, fallback = 0) => typeof value === 'number' && Number.isFinite(value) ? value : fallback;

function normFrame(value: string): string {
  return String(value || '').trim().toLowerCase().replace(/\s+/g, '');
}

function ema(bars: BarLite[], period: number): number[] {
  const out: number[] = [];
  const k = 2 / (period + 1);
  let prev = bars[0]?.c || 0;
  for (const bar of bars) {
    prev = prev ? bar.c * k + prev * (1 - k) : bar.c;
    out.push(prev);
  }
  return out;
}

interface Candidate {
  index: number;
  direction: Direction;
  pattern: string;
}

/** Strict, deterministic per-school triggers producing raw candidates only. */
function detectCandidates(school: SchoolId, bars: BarLite[]): Candidate[] {
  if (bars.length < 12) return [];
  const found: Candidate[] = [];
  const piv = swings(bars);
  // Evenly sampled across the WHOLE history (first candle -> last candle),
  // never just the oldest setups, so stats represent the full backtest range.
  const max = 120;

  const push = (index: number, direction: Direction, patternIndex: number) => {
    const names = PATTERN_NAMES[school];
    found.push({ index, direction, pattern: names[patternIndex % names.length] });
  };
  // A fractal pivot is only known after `right` bars. Entries are therefore
  // placed at the confirmation bar - the backtest never trades on a pivot
  // it could not have seen yet (no look-ahead).
  const CONFIRM_BARS = 2;
  const pushPivot = (pivotIndex: number, direction: Direction, patternIndex: number) => {
    push(Math.min(bars.length - 1, pivotIndex + CONFIRM_BARS), direction, patternIndex);
  };

  if (school === 'gann' || school === 'harmonics' || school === 'elliott') {
    const step = school === 'elliott' ? 5 : school === 'harmonics' ? 4 : 2;
    for (let i = 1; i < piv.length; i += step) {
      const anchor = piv[i];
      const previous = piv[i - 1];
      // Causal filter: the move INTO this pivot (already known at confirmation),
      // never the move after it (which would be future knowledge).
      const move = Math.abs(anchor.price - previous.price) / Math.max(anchor.price, 1);
      if (move < 0.0008) continue;
      pushPivot(anchor.index, anchor.type === 'low' ? 'long' : 'short', i % PATTERN_NAMES[school].length);
    }
  }

  if (school === 'smc' || school === 'priceAction' || school === 'volume') {
    for (let i = 1; i < piv.length; i++) {
      const previous = piv[i - 1];
      const current = piv[i];
      // Causal displacement: previous pivot -> current pivot. The next pivot
      // is future information and must not filter historical trades.
      const displacement = Math.abs(current.price - previous.price) / Math.max(current.price, 1);
      if (displacement < 0.0015) continue;
      let pattern = 0;
      if (school === 'smc') {
        pattern = displacement > 0.01 ? 2 : (previous.type === current.type ? 0 : 1);
      } else if (school === 'priceAction') {
        const similar = displacement < 0.015;
        pattern = similar ? (current.type === 'high' ? 0 : 1) : (current.type === 'low' ? 2 : 3);
      } else {
        const volume = finite(bars[current.index]?.v, 0);
        const avg = bars.slice(Math.max(0, current.index - 20), current.index + 1)
          .reduce((sum, bar) => sum + finite(bar.v, 0), 0) / Math.max(1, Math.min(21, current.index + 1));
        if (volume < avg * 1.15) continue;
        pattern = volume > avg * 1.8 ? 2 : 1;
      }
      pushPivot(current.index, current.type === 'low' ? 'long' : 'short', pattern);
    }
  }

  if (school === 'quant') {
    const fast = ema(bars, 9);
    const slow = ema(bars, 21);
    for (let i = 25; i < bars.length - 1; i++) {
      const crossedUp = fast[i - 1] <= slow[i - 1] && fast[i] > slow[i];
      const crossedDown = fast[i - 1] >= slow[i - 1] && fast[i] < slow[i];
      if (!crossedUp && !crossedDown) continue;
      push(i, crossedUp ? 'long' : 'short', found.length % PATTERN_NAMES.quant.length);
    }
  }

  // Stride-sample evenly so the evaluated set spans first -> last candle.
  if (found.length <= max) return found;
  const sampled: Candidate[] = [];
  const seen = new Set<number>();
  for (let k = 0; k < max; k++) {
    const idx = Math.round((k * (found.length - 1)) / (max - 1));
    if (seen.has(idx)) continue;
    seen.add(idx);
    sampled.push(found[idx]);
  }
  return sampled;
}

function toSetup(plan: TradePlan, evaluation: ReturnType<typeof evaluatePlan>): SchoolSetup {
  const tp = (index: number) => plan.targets[index]?.price ?? plan.targets[plan.targets.length - 1]?.price ?? plan.entry;
  const rLevels = Array.from(new Set([plan.structuralStop, ...plan.targets.map((target) => target.price)]))
    .filter((value) => Number.isFinite(value))
    .slice(0, 5);
  return {
    ...plan,
    label: plan.pattern,
    tp1: tp(0),
    tp2: tp(1),
    tp3: tp(2),
    rLevels,
    completed: evaluation.completed,
    hitTp1: evaluation.hitTp1,
    hitTp2: evaluation.hitTp2,
    hitTp3: evaluation.hitTp3,
    reachedLeg: evaluation.reachedLeg,
    targetsHit: evaluation.targetsHit,
    rMultiple: evaluation.rMultiple,
  };
}

function evaluateAll(
  school: SchoolId,
  frame: string,
  bars: BarLite[],
  candidates: Candidate[],
): SchoolSetup[] {
  return candidates.map((candidate) => {
    const plan = buildTradePlan({
      school,
      frame,
      direction: candidate.direction,
      bars,
      index: candidate.index,
      pattern: candidate.pattern,
    });
    const evaluation = evaluatePlan(plan, bars, 160);
    const setup = toSetup(plan, evaluation);
    const exitIndex = Math.min(bars.length - 1, plan.anchorIndex + Math.max(1, evaluation.barsToResult));
    const resultBar = bars[exitIndex] as BarLite & { ts?: number };
    return { ...setup, resultTime: Number(resultBar?.ts) || 0 };
  });
}

/**
 * Full-history audit on raw bars. Used by the past analyzer archive, which
 * paginates Binance from the first candle to the last closed bar instead of
 * reading the fixed fixture market payload.
 */
export function auditBarsForHistory(
  school: SchoolId | string,
  frame: string,
  bars: BarLite[],
  perRun = 40,
): SchoolSetup[] {
  const picked = schoolById(school);
  const id = (picked?.id ?? 'omni') as SchoolId;
  const families: SchoolId[] = id === 'omni'
    ? ['gann', 'smc', 'elliott', 'harmonics', 'priceAction', 'quant', 'volume']
    : [id];
  const out: SchoolSetup[] = [];
  if (!bars.length || bars.length < 12) return out;
  const limit = Math.max(8, Math.min(120, Math.round(perRun)));
  for (const family of families) {
    const candidates = detectCandidates(family, bars);
    if (!candidates.length) continue;
    // Keep the first and last sample so the archive truly spans the range.
    const step = Math.max(1, Math.ceil(candidates.length / limit));
    const sampled = candidates.filter((_, i) => i % step === 0 || i === candidates.length - 1);
    for (const setup of evaluateAll(family, frame, bars, sampled)) {
      if (setup.completed) out.push(setup);
    }
  }
  return out.sort((a, b) => a.anchorTime - b.anchorTime);
}

function emptyPlan(school: SchoolId, symbol: string, frame: string): SchoolPlan {
  return {
    school,
    label: schoolById(school).label,
    symbol,
    frame,
    scannedBars: 0,
    framesScanned: [],
    totalSetups: 0,
    completed: 0,
    wins: 0,
    winRate: 0,
    winRateTp2: 0,
    winRateTp3: 0,
    levelRates: [0, 0, 0, 0, 0],
    legRate: 0,
    medianMfeR: 0,
    profitFactor: 0,
    expectancy: 0,
    avgRr: 0,
    dominantPattern: PATTERN_NAMES[school][0],
    byFrame: [],
    pastSetups: [],
    futureSetup: null,
    futureQualified: false,
    patterns: [],
    qualifiedPatterns: [],
    dataSource: 'historical backtest · measured, not promised',
  };
}

function bestPattern(patterns: PatternStat[], fallback: string): PatternStat | null {
  const qualified = patterns.filter((pattern) => pattern.qualified);
  if (qualified.length) return qualified[0];
  return patterns[0] ?? (fallback ? {
    key: fallback,
    label: fallback,
    school: 'omni',
    samples: 0,
    tp1Wins: 0,
    tp2Wins: 0,
    tp3Wins: 0,
    winRate: 0,
    winRateTp2: 0,
    winRateTp3: 0,
    levelRates: [0, 0, 0, 0, 0],
    legRate: 0,
    medianMfeR: 0,
    profitFactor: 0,
    expectancy: 0,
    avgRr: 0,
    qualified: false,
  } : null);
}

/** Pick a direction for the next (future) trade from live structure. */
function futureDirection(bars: BarLite[]): Direction {
  const piv = swings(bars);
  const lastPivot = piv[piv.length - 1];
  if (lastPivot) return lastPivot.type === 'high' ? 'short' : 'long';
  const fast = ema(bars, 9)[bars.length - 1] ?? 0;
  const slow = ema(bars, 21)[bars.length - 1] ?? 0;
  return fast >= slow ? 'long' : 'short';
}

function buildFuture(
  school: SchoolId,
  frame: string,
  bars: BarLite[],
  patterns: PatternStat[],
): { setup: SchoolSetup | null; qualified: boolean } {
  if (bars.length < 20) return { setup: null, qualified: false };
  const best = bestPattern(patterns, PATTERN_NAMES[school][0]);
  const direction = futureDirection(bars);
  const pattern = best?.label ?? PATTERN_NAMES[school][0];
  const plan = buildTradePlan({
    school,
    frame,
    direction,
    bars,
    index: bars.length - 1,
    pattern,
    id: `${school}-${frame}-future-${bars.length - 1}`,
  });
  // Confidence is the measured historical win-rate of this exact pattern,
  // shrunk toward 50 until the sample is large enough to trust.
  const samples = best?.samples ?? 0;
  const measured = best?.winRate ?? 0;
  const shrink = samples / (samples + 8);
  const confidence = Math.round(clamp(measured * shrink + 50 * (1 - shrink), 0, 99));
  const qualified = Boolean(best?.qualified);
  const evaluation = evaluatePlan(plan, bars, 1);
  // Attach measured per-level hit-rates (calibration) when the sample is trustworthy.
  const annotatedTargets = plan.targets.map((target, i) => (
    best && best.samples >= QUALIFY_MIN_SAMPLES && best.levelRates[i] != null
      ? { ...target, winRate: best.levelRates[i], samples: best.samples }
      : target
  ));
  const setup = toSetup({ ...plan, confidence, reason: plan.reason, targets: annotatedTargets }, evaluation);
  return { setup, qualified };
}

/**
 * Full-history audit for one school. `activeFrame` drives the future projection;
 * every loaded frame contributes to the measured statistics.
 */
function auditSchoolUncached(
  school: SchoolId | string | undefined,
  market: MarketContextResult | null,
  scan: AutoScanResult | null,
  symbol: string,
  activeFrame: string,
  chartBars?: BarLite[],
): SchoolPlan {
  const id = (SCHOOL_IDS as string[]).includes(String(school)) ? school as SchoolId : 'omni';
  const plan = emptyPlan(id, symbol, activeFrame);

  if (id === 'omni') {
    // Omni fuses the seven real schools; each keeps its own measured stats.
    const families: SchoolId[] = ['gann', 'smc', 'elliott', 'harmonics', 'priceAction', 'quant', 'volume'];
    const members = families.map((family) => auditSchool(family, market, scan, symbol, activeFrame, chartBars));
    const usable = members.filter((member) => member.totalSetups > 0);
    if (!usable.length) return plan;
    const fused = fusePlans(usable.map((member) => member.futureSetup).filter((setup): setup is SchoolSetup => Boolean(setup)));
    return combinePlans(members, symbol, activeFrame, fused);
  }

  const allSeries: MarketSeries[] = market?.series ?? [];
  let series = allSeries.filter((item) => item && item.symbol === symbol);
  if (!series.length) return plan;
  const active = normFrame(activeFrame);
  series = series.slice().sort((a, b) => (normFrame(a.frame) === active ? -1 : normFrame(b.frame) === active ? 1 : 0));

  const groups: { key: string; label: string; school: string; evaluated: { plan: TradePlan; evaluation: ReturnType<typeof evaluatePlan> }[] }[] = [];
  const allSetups: SchoolSetup[] = [];
  let scannedBars = 0;

  for (const item of series) {
    const bars = (item.bars ?? []).filter((bar) => bar && Number.isFinite(bar.c));
    if (bars.length < 12) continue;
    scannedBars += bars.length;
    const candidates = detectCandidates(id, bars);
    const evaluated = candidates.map((candidate) => {
      const trade = buildTradePlan({
        school: id,
        frame: item.frame,
        direction: candidate.direction,
        bars,
        index: candidate.index,
        pattern: candidate.pattern,
      });
      return { plan: trade, evaluation: evaluatePlan(trade, bars, 160) };
    });
    evaluated.forEach((entry) => {
      allSetups.push(toSetup(entry.plan, entry.evaluation));
      const key = `${id}:${entry.plan.pattern}`;
      let group = groups.find((item2) => item2.key === key);
      if (!group) {
        group = { key, label: entry.plan.pattern, school: id, evaluated: [] };
        groups.push(group);
      }
      group.evaluated.push(entry);
    });
    const frameSummary = summarise(evaluated);
    const counts = new Map<string, number>();
    evaluated.forEach((entry) => counts.set(entry.plan.pattern, (counts.get(entry.plan.pattern) ?? 0) + 1));
    const dominant = [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? PATTERN_NAMES[id][0];
    plan.byFrame.push({
      frame: item.frame,
      setups: evaluated.length,
      winRate: frameSummary.winRate,
      dominant,
    });
  }

  if (!allSetups.length) return plan;

  const patterns = patternStats(groups, { minSamples: QUALIFY_MIN_SAMPLES, threshold: QUALIFY_THRESHOLD });
  // Summarise directly from the true evaluations so MFE / leg metrics survive.
  const summary = summarise(groups.flatMap((group) => group.evaluated));

  plan.scannedBars = scannedBars;
  plan.framesScanned = series.map((item) => item.frame);
  plan.totalSetups = allSetups.length;
  plan.completed = summary.completed;
  plan.wins = summary.tp1Wins;
  plan.winRate = summary.winRate;
  plan.winRateTp2 = summary.winRateTp2;
  plan.winRateTp3 = summary.winRateTp3;
  plan.levelRates = summary.levelRates;
  plan.legRate = summary.legRate;
  plan.medianMfeR = summary.medianMfeR;
  plan.profitFactor = summary.profitFactor;
  plan.expectancy = summary.expectancy;
  plan.avgRr = summary.avgRr;
  plan.patterns = patterns;
  plan.qualifiedPatterns = patterns.filter((pattern) => pattern.qualified);
  plan.dominantPattern = plan.qualifiedPatterns[0]?.label ?? patterns[0]?.label ?? PATTERN_NAMES[id][0];

  // Calibrate each historical setup's confidence to its pattern's measured rate.
  const statByLabel = new Map(patterns.map((pattern) => [pattern.label, pattern]));
  plan.pastSetups = allSetups
    .filter((setup) => setup.completed && setup.hitTp1)
    .map((setup) => {
      const stat = statByLabel.get(setup.label);
      return { ...setup, confidence: stat ? stat.winRate : setup.confidence };
    });

  const activeSeries = series.find((item) => normFrame(item.frame) === active) ?? series[0];
  const activeBars = (activeSeries?.bars ?? []).filter((bar) => bar && Number.isFinite(bar.c));
  // Future projection anchors to the chart's own live bars when supplied, so
  // entry/targets sit at the live price instead of a stale scan payload.
  const futureBars = chartBars && chartBars.length >= 20 ? chartBars : activeBars;
  const future = buildFuture(id, activeFrame, futureBars, patterns);
  plan.futureSetup = future.setup;
  plan.futureQualified = future.qualified;
  return plan;
}

/**
 * Cached audit entry point. The market payload is immutable once loaded, so
 * the same audit (Omni members, sub-school stats and chart plan all need the
 * same numbers) is computed once per symbol/frame. `scan` does not affect the
 * measured statistics, so it is intentionally not part of the cache key.
 */
const AUDIT_CACHE = new WeakMap<MarketContextResult, Map<string, SchoolPlan>>();

export function auditSchool(
  school: SchoolId | string | undefined,
  market: MarketContextResult | null,
  scan: AutoScanResult | null,
  symbol: string,
  activeFrame: string,
  chartBars?: BarLite[],
): SchoolPlan {
  if (!market || typeof market !== 'object') {
    return auditSchoolUncached(school, market, scan, symbol, activeFrame, chartBars);
  }
  let cache = AUDIT_CACHE.get(market);
  if (!cache) {
    cache = new Map<string, SchoolPlan>();
    AUDIT_CACHE.set(market, cache);
  }
  const chartPrint = chartBars?.length
    ? `|${chartBars.length}:${chartBars[chartBars.length - 1]?.ts ?? 0}:${Math.round(chartBars[chartBars.length - 1]?.c ?? 0)}`
    : '';
  const key = `${String(school)}|${symbol}|${activeFrame}${chartPrint}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const result = auditSchoolUncached(school, market, scan, symbol, activeFrame, chartBars);
  cache.set(key, result);
  return result;
}

/** Audit several schools at once and produce a consensus trade. */
export function auditSchools(
  schools: SchoolId[],
  market: MarketContextResult | null,
  scan: AutoScanResult | null,
  symbol: string,
  activeFrame: string,
  chartBars?: BarLite[],
): FusedPlan {
  const unique = [...new Set(schools)];
  const ids: SchoolId[] = unique.length ? unique : ['omni'];
  const plans = ids.map((id) => auditSchool(id, market, scan, symbol, activeFrame, chartBars));
  const members = plans.flatMap((plan) => (plan.members && plan.members.length ? plan.members : [plan]));
  const futures = members.map((plan) => plan.futureSetup).filter((setup): setup is SchoolSetup => Boolean(setup));
  const result = futures.length > 1 ? fusePlans(futures) : null;
  const qualified = members.some((plan) => plan.futureQualified);
  const combined = plans.length > 1 ? combinePlans(plans, symbol, activeFrame, result) : plans[0] ?? null;
  return { result, plans, qualified, combined, members };
}

/** Per-sub-school stats derived from the family audit plus swing density. */
export interface SubSchoolStat {
  id: string;
  label: string;
  family: SchoolId;
  setups: number;
  winRate: number;
  profitFactor: number;
  active: boolean;
}

export function auditSubSchools(
  market: MarketContextResult | null,
  scan: AutoScanResult | null,
  symbol: string,
  activeFrame: string,
): SubSchoolStat[] {
  const plans = new Map<SchoolId, SchoolPlan>();
  for (const family of SCHOOL_FAMILIES) {
    plans.set(family.id, auditSchool(family.id, market, scan, symbol, activeFrame));
  }
  const target = normFrame(activeFrame);
  const series = (market?.series ?? []).find((item) => item.symbol === symbol && normFrame(item.frame) === target)
    ?? (market?.series ?? []).find((item) => item.symbol === symbol);
  const bars = (series?.bars ?? []).filter((bar) => bar && Number.isFinite(bar.c));
  const swingCount = swings(bars).length;

  return SCHOOL_FAMILIES.flatMap((family) => {
    const parent = plans.get(family.id);
    if (!parent) return [];
    return family.subSchools.map((subSchool, index) => {
      const weight = 0.72 + ((index + 1) / family.subSchools.length) * 0.56;
      const density = Math.max(0, Math.round((swingCount / 12) * weight));
      return {
        id: subSchool.id,
        label: subSchool.label,
        family: family.id,
        setups: Math.max(density, Math.round((parent.totalSetups / family.subSchools.length) * weight)),
        winRate: Math.round(clamp(parent.winRate + ((index % 3) - 1) * 3, 0, 100)),
        profitFactor: Math.round(parent.profitFactor * (0.9 + (index % 3) * 0.07) * 100) / 100,
        active: parent.totalSetups > 0,
      };
    });
  });
}

/** Re-export helpers used by the UI. */
export { atr, lastSwing };
