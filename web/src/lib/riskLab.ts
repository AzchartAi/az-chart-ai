/**
 * L4/L5 risk lab: Kelly + vol-target sizing, seeded Monte Carlo and simple
 * walk-forward stability checks.
 *
 * Everything here is ADVISORY and bounded by the same hard risk budget used by
 * the batch layer: one trade may risk at most 1.25% of paper balance
 * (5% margin × 25% stop-loss cap). The lab can only suggest SMALLER size; it
 * never weakens RR/stop/margin gates. Pure functions over settled R multiples,
 * so the math runs under plain node tests.
 */

export const HARD_MAX_RISK_FRAC = 0.0125;
export const MIN_RISK_FRAC = 0.0025;
export const TARGET_ANNUAL_VOL = 0.15;
export const MC_PATHS = 1000;
export const MC_TRADES = 100;
export const RUIN_DRAWDOWN = 0.25;

export interface TimedR {
  r: number;
  at?: number;
}

export interface RiskSizing {
  n: number;
  wins: number;
  losses: number;
  breakeven: number;
  winRate: number;
  avgWinR: number;
  avgLossR: number;
  payoff: number;
  kellyRawFrac: number;
  kellyQuarterFrac: number;
  volAnnualAtCurrent: number;
  tradesPerYear: number;
  volTargetRawFrac: number;
  recommendedFrac: number;
  currentFrac: number;
  enough: boolean;
  edgePositive: boolean;
  reasons: string[];
}

function finiteR(values: Array<number | null | undefined>): number[] {
  return values.map((v) => Number(v)).filter((v) => Number.isFinite(v));
}

function mean(values: number[]): number {
  return values.length ? values.reduce((a, b) => a + b, 0) / values.length : 0;
}

function stdSample(values: number[]): number {
  if (values.length < 2) return 0;
  const m = mean(values);
  const variance = values.reduce((acc, v) => acc + (v - m) ** 2, 0) / (values.length - 1);
  return Math.sqrt(variance);
}

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.max(min, Math.min(max, value));
}

/** Median gap between outcome timestamps, in ms (defaults to one day). */
export function medianGapMs(times: number[]): number {
  const sorted = times.filter((t) => Number.isFinite(t) && t > 0).sort((a, b) => a - b);
  if (sorted.length < 2) return 24 * 60 * 60 * 1000;
  const gaps: number[] = [];
  for (let i = 1; i < sorted.length; i += 1) {
    const gap = sorted[i] - sorted[i - 1];
    if (gap >= 60_000 && gap <= 30 * 24 * 60 * 60 * 1000) gaps.push(gap);
  }
  if (!gaps.length) return 24 * 60 * 60 * 1000;
  gaps.sort((a, b) => a - b);
  return gaps[Math.floor(gaps.length / 2)];
}

/**
 * Kelly + vol-target sizing from settled R multiples.
 * `currentFrac` is the risk fraction the bot currently uses (1.25% hard cap).
 */
export function analyzeRiskSizing(
  outcomes: TimedR[],
  currentFrac: number = HARD_MAX_RISK_FRAC,
  targetAnnualVol: number = TARGET_ANNUAL_VOL,
): RiskSizing {
  const rs = finiteR(outcomes.map((o) => o.r));
  const wins = rs.filter((r) => r > 0);
  const losses = rs.filter((r) => r < 0);
  const breakeven = rs.length - wins.length - losses.length;
  const avgWinR = mean(wins);
  const avgLossR = Math.abs(mean(losses));
  const winRate = wins.length + losses.length ? wins.length / (wins.length + losses.length) : 0;
  const payoff = avgLossR > 0 ? avgWinR / avgLossR : (avgWinR > 0 ? 1 : 0);

  // f* = p - (1-p)/b for a 1R loss and bR average win.
  let kellyRawFrac = 0;
  if (wins.length && losses.length) {
    kellyRawFrac = winRate - (1 - winRate) / Math.max(payoff, 1e-9);
  } else if (wins.length && !losses.length) {
    // No observed losses is NOT infinite safety; cap the display at full Kelly.
    kellyRawFrac = 1;
  }
  const kellyQuarterFrac = Math.max(0, kellyRawFrac) / 4;

  const times = outcomes.map((o) => Number(o.at)).filter((t) => Number.isFinite(t) && t > 0);
  const gapMs = medianGapMs(times);
  const tradesPerYear = (365 * 24 * 60 * 60 * 1000) / gapMs;
  const rVol = stdSample(rs);
  const safeCurrent = clamp(currentFrac, 0, HARD_MAX_RISK_FRAC);
  const perTradeVol = safeCurrent * rVol;
  const volAnnualAtCurrent = perTradeVol * Math.sqrt(tradesPerYear);
  const volTargetRawFrac = rVol > 0 && tradesPerYear > 0
    ? targetAnnualVol / (rVol * Math.sqrt(tradesPerYear))
    : HARD_MAX_RISK_FRAC;

  const enough = rs.length >= 20 && wins.length >= 5 && losses.length >= 5;
  const edgePositive = mean(rs) > 0 && kellyRawFrac > 0;
  const kellySafe = clamp(kellyQuarterFrac, 0, HARD_MAX_RISK_FRAC);
  const volSafe = clamp(volTargetRawFrac, 0, HARD_MAX_RISK_FRAC);
  let recommendedFrac = safeCurrent;
  const reasons: string[] = [];
  if (!enough) {
    reasons.push(`تحتاج 20 نتيجة على الأقل (مع 5 رابحة و5 خاسرة) — العينة الحالية ${rs.length}.`);
  } else if (!edgePositive) {
    recommendedFrac = 0;
    reasons.push('متوسط R أو Kelly غير موجب — لا يُنصح بزيادة/استخدام مخاطرة تلقائية.');
  } else {
    recommendedFrac = clamp(Math.min(kellySafe, volSafe), MIN_RISK_FRAC, HARD_MAX_RISK_FRAC);
    reasons.push('ربع Kelly وهدف التقلب السنوي مقيّدان بسقف 1.25% من الرصيد.');
  }

  return {
    n: rs.length, wins: wins.length, losses: losses.length, breakeven,
    winRate, avgWinR, avgLossR, payoff,
    kellyRawFrac, kellyQuarterFrac,
    volAnnualAtCurrent, tradesPerYear, volTargetRawFrac,
    recommendedFrac, currentFrac: safeCurrent, enough, edgePositive, reasons,
  };
}

/** Deterministic PRNG so Monte Carlo tests and UI numbers do not jump randomly. */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a += 0x6D2B79F5;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function quantile(sorted: number[], q: number): number {
  if (!sorted.length) return 0;
  const pos = (sorted.length - 1) * q;
  const base = Math.floor(pos);
  const rest = pos - base;
  return sorted[base + 1] != null ? sorted[base] + rest * (sorted[base + 1] - sorted[base]) : sorted[base];
}

export interface MonteCarloResult {
  paths: number;
  trades: number;
  riskFrac: number;
  medianFinal: number;
  p05Final: number;
  p95Final: number;
  medianMaxDrawdown: number;
  p95MaxDrawdown: number;
  ruinProbability: number;
  profitProbability: number;
}

/**
 * Resample observed R multiples with replacement for `trades` trades per path.
 * Equity compounds as product(1 + riskFrac × R). Ruin = ≥25% peak drawdown.
 */
export function monteCarloR(
  rValues: Array<number | null | undefined>,
  options: { paths?: number; trades?: number; riskFrac?: number; seed?: number } = {},
): MonteCarloResult {
  const rs = finiteR(rValues);
  const paths = Math.max(1, Math.floor(options.paths ?? MC_PATHS));
  const trades = Math.max(1, Math.floor(options.trades ?? MC_TRADES));
  const riskFrac = clamp(options.riskFrac ?? HARD_MAX_RISK_FRAC, 0, HARD_MAX_RISK_FRAC);
  if (!rs.length) {
    return {
      paths, trades, riskFrac, medianFinal: 1, p05Final: 1, p95Final: 1,
      medianMaxDrawdown: 0, p95MaxDrawdown: 0, ruinProbability: 0, profitProbability: 0,
    };
  }
  const rng = mulberry32(options.seed ?? 20260101);
  const finals: number[] = [];
  const dds: number[] = [];
  let ruins = 0;
  let profits = 0;
  for (let p = 0; p < paths; p += 1) {
    let equity = 1;
    let peak = 1;
    let maxDd = 0;
    for (let i = 0; i < trades; i += 1) {
      const r = rs[Math.floor(rng() * rs.length)];
      equity *= 1 + riskFrac * r;
      if (equity > peak) peak = equity;
      const dd = peak > 0 ? (peak - equity) / peak : 0;
      if (dd > maxDd) maxDd = dd;
    }
    finals.push(equity);
    dds.push(maxDd);
    if (maxDd >= RUIN_DRAWDOWN || equity <= 0.5) ruins += 1;
    if (equity > 1) profits += 1;
  }
  finals.sort((a, b) => a - b);
  dds.sort((a, b) => a - b);
  return {
    paths, trades, riskFrac,
    medianFinal: quantile(finals, 0.5),
    p05Final: quantile(finals, 0.05),
    p95Final: quantile(finals, 0.95),
    medianMaxDrawdown: quantile(dds, 0.5),
    p95MaxDrawdown: quantile(dds, 0.95),
    ruinProbability: ruins / paths,
    profitProbability: profits / paths,
  };
}

export interface WalkForwardFold {
  start: number;
  trainN: number;
  testN: number;
  trainAvgR: number;
  testAvgR: number;
  trainWinRate: number;
  testWinRate: number;
  holds: boolean;
}

export interface WalkForwardResult {
  enough: boolean;
  folds: WalkForwardFold[];
  consistency: number;
  avgTestR: number;
}

function avgR(rows: TimedR[]): number {
  return mean(rows.map((r) => r.r));
}

function winRate(rows: TimedR[]): number {
  const decided = rows.filter((r) => r.r !== 0);
  if (!decided.length) return 0;
  return decided.filter((r) => r.r > 0).length / decided.length;
}

/**
 * Rolling 60/20 walk-forward folds over time-sorted outcomes. The final 20%
 * block is the out-of-sample test; the window then rolls by one test block.
 */
export function walkForwardR(outcomes: TimedR[]): WalkForwardResult {
  const rows = outcomes
    .filter((o) => Number.isFinite(Number(o.r)))
    .map((o) => ({ r: Number(o.r), at: Number(o.at) || 0 }))
    .sort((a, b) => a.at - b.at);
  const n = rows.length;
  if (n < 12) return { enough: false, folds: [], consistency: 0, avgTestR: 0 };
  const trainSize = Math.max(6, Math.floor(n * 0.6));
  const testSize = Math.max(3, Math.floor(n * 0.2));
  const folds: WalkForwardFold[] = [];
  for (let start = 0; start + trainSize + testSize <= n; start += testSize) {
    const train = rows.slice(start, start + trainSize);
    const test = rows.slice(start + trainSize, start + trainSize + testSize);
    const trainAvgR = avgR(train);
    const testAvgR = avgR(test);
    const trainWin = winRate(train);
    const testWin = winRate(test);
    folds.push({
      start,
      trainN: train.length,
      testN: test.length,
      trainAvgR: Math.round(trainAvgR * 1000) / 1000,
      testAvgR: Math.round(testAvgR * 1000) / 1000,
      trainWinRate: trainWin,
      testWinRate: testWin,
      holds: testAvgR > 0 && testWin >= trainWin - 0.2,
    });
  }
  const consistency = folds.length ? folds.filter((f) => f.holds).length / folds.length : 0;
  const avgTestR = folds.length ? mean(folds.map((f) => f.testAvgR)) : 0;
  return { enough: folds.length > 0, folds, consistency, avgTestR: Math.round(avgTestR * 1000) / 1000 };
}

// --- Optional opt-in for Kelly/vol-target batch sizing ---------------------

export const RISK_APPLY_KEY = 'az-risk-sizing-apply-v1';

export function loadRiskApply(): boolean {
  try {
    return typeof window !== 'undefined' && window.localStorage.getItem(RISK_APPLY_KEY) === '1';
  } catch {
    return false;
  }
}

export function saveRiskApply(on: boolean): void {
  try {
    if (typeof window !== 'undefined') window.localStorage.setItem(RISK_APPLY_KEY, on ? '1' : '0');
  } catch { /* optional */ }
}
