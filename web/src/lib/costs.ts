/**
 * Net-cost measurement + factory qualification (pure, erasable-types module).
 *
 * Every historical R multiple produced by tradePlan.evaluatePlan is GROSS.
 * This module is the single place that converts gross R into NET R after a
 * conservative round-trip cost (fees + spread + slippage) and grades a
 * strategy series with the same luck-bar logic used by Bailey & Lopez de
 * Prado: the more ideas were tried, the higher the t-stat bar before PASS.
 * No runtime imports, so it also runs under plain node type stripping.
 */

export interface CostModel {
  /** Exchange fee charged per side, in bps (5 bps = 0.05% taker perp). */
  feeBpsPerSide: number;
  /** Full bid/ask spread paid once per round trip, in bps (demo uses 2 bps total). */
  spreadBpsTotal: number;
  /** Slippage allowance for the round trip, in bps. */
  slippageBpsTotal: number;
}

/** Conservative default: 2×5 fee + 2 spread + 4 slippage = 16 bps round trip. */
export const DEFAULT_COST_MODEL: CostModel = {
  feeBpsPerSide: 5,
  spreadBpsTotal: 2,
  slippageBpsTotal: 4,
};

/** Conservative trial count until a persistent trial log replaces it. */
export const DEFAULT_FACTORY_TRIALS = 1000;

export function roundTripCostBps(model: CostModel = DEFAULT_COST_MODEL): number {
  const fee = Math.max(0, Number(model.feeBpsPerSide) || 0);
  const spread = Math.max(0, Number(model.spreadBpsTotal) || 0);
  const slip = Math.max(0, Number(model.slippageBpsTotal) || 0);
  return 2 * fee + spread + slip;
}

export function costFrac(model: CostModel = DEFAULT_COST_MODEL): number {
  return roundTripCostBps(model) / 1e4;
}

/** Round-trip cost expressed in R multiples for a plan with this entry/risk. */
export function costInR(entry: number, risk: number, model: CostModel = DEFAULT_COST_MODEL): number {
  const e = Number(entry);
  const r = Number(risk);
  if (!(e > 0) || !(r > 0) || !Number.isFinite(e) || !Number.isFinite(r)) return 0;
  return (e * costFrac(model)) / r;
}

/** Gross R -> net R after the round-trip cost of this specific plan. */
export function netR(grossR: number, entry: number, risk: number, model: CostModel = DEFAULT_COST_MODEL): number {
  const g = Number(grossR);
  if (!Number.isFinite(g)) return 0;
  return g - costInR(entry, risk, model);
}

function finiteSeries(values: number[]): number[] {
  return (values || []).filter((v) => Number.isFinite(v));
}

export function mean(values: number[]): number {
  const s = finiteSeries(values);
  return s.length ? s.reduce((a, b) => a + b, 0) / s.length : 0;
}

/** t-stat of the mean: mean / (sampleStd / sqrt(n)). 0 when undefined. */
export function tStat(values: number[]): number {
  const s = finiteSeries(values);
  const n = s.length;
  if (n < 2) return 0;
  const m = s.reduce((a, b) => a + b, 0) / n;
  const variance = s.reduce((acc, v) => acc + (v - m) * (v - m), 0) / (n - 1);
  const sd = Math.sqrt(variance);
  if (!(sd > 0)) return 0;
  return (m / sd) * Math.sqrt(n);
}

/** Largest peak-to-trough fall of the cumulative R curve, in R units. */
export function maxDrawdownR(values: number[]): number {
  const s = finiteSeries(values);
  let peak = 0;
  let equity = 0;
  let worst = 0;
  for (const v of s) {
    equity += v;
    if (equity > peak) peak = equity;
    const dd = peak - equity;
    if (dd > worst) worst = dd;
  }
  return Math.round(worst * 100) / 100;
}

/** Acklam's approximation of the inverse normal CDF (erasable, no deps). */
export function inverseNormalCdf(p: number): number {
  if (!(p > 0)) return -Infinity;
  if (!(p < 1)) return Infinity;
  const a = [-3.969683028665376e1, 2.209460984245205e2, -2.759285984469534e2, 1.383577518672690e2, -3.066479806614716e1, 2.506628277459239e0];
  const b = [-5.447609879822406e1, 1.615858368580409e2, -1.556989798598866e2, 6.680131188771972e1, -1.328068155288572e1];
  const c = [-7.784894002430293e-3, -3.223964580411365e-1, -2.400758277161838e0, -2.549732539343734e0, 4.374664141464968e0, 2.938163982698783e0];
  const d = [7.784695709041462e-3, 3.224671290700398e-1, 2.445134137142996e0, 3.754408661907416e0];
  const plow = 0.02425;
  const phigh = 1 - plow;
  let q: number;
  let r: number;
  if (p < plow) {
    q = Math.sqrt(-2 * Math.log(p));
    return (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5])
      / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
  }
  if (p <= phigh) {
    q = p - 0.5;
    r = q * q;
    return (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q
      / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1);
  }
  q = Math.sqrt(-2 * Math.log(1 - p));
  return -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5])
    / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
}

/**
 * Expected best t-stat from `trials` worthless ideas
 * (Bailey & Lopez de Prado deflated-confidence threshold, simplified).
 */
export function luckBar(trials: number): number {
  const t = Math.floor(Number(trials) || 0);
  if (t < 2) return 0;
  const g = 0.5772156649; // Euler-Mascheroni constant
  const raw = (1 - g) * inverseNormalCdf(1 - 1 / t) + g * inverseNormalCdf(1 - 1 / (t * Math.E));
  return Math.round(raw * 100) / 100;
}

export type FactoryVerdictKind = 'PASS' | 'PAPER' | 'REJECT';

export interface FactoryVerdict {
  verdict: FactoryVerdictKind;
  /** Machine-readable reason codes (UI translates them). */
  reasons: string[];
  trades: number;
  netExpectancy: number;
  avgCostR: number;
  tStat: number;
  luckBar: number;
  maxDrawdownR: number;
  trials: number;
}

export interface FactoryOptions {
  trials?: number;
  avgCostR?: number;
  minTrades?: number;
}

/**
 * Grade a NET R series.
 * PASS  — enough trades, net expectancy > 0, t-stat clears the luck bar,
 *         and no catastrophic (>100R) drawdown.
 * PAPER — net positive but not yet proven (small sample or weak t-stat):
 *         eligible only for manual-approval paper orders, never automatic.
 * REJECT— net-negative or no completed trades: blocked everywhere.
 */
export function factoryVerdict(netSeries: number[], opts: FactoryOptions = {}): FactoryVerdict {
  const s = finiteSeries(netSeries);
  const trials = Math.max(2, Math.floor(Number(opts.trials) || DEFAULT_FACTORY_TRIALS));
  const minTrades = Math.max(2, Math.floor(Number(opts.minTrades) || 100));
  const avgCostR = Math.round((Number(opts.avgCostR) || 0) * 10000) / 10000;
  const reasons: string[] = [];
  if (!s.length) {
    return {
      verdict: 'REJECT', reasons: ['NO_TRADES'], trades: 0, netExpectancy: 0,
      avgCostR, tStat: 0, luckBar: luckBar(trials), maxDrawdownR: 0, trials,
    };
  }
  const netExpectancy = Math.round(mean(s) * 10000) / 10000;
  const t = Math.round(tStat(s) * 100) / 100;
  const bar = luckBar(trials);
  const dd = maxDrawdownR(s);
  if (!(netExpectancy > 0)) reasons.push('NET_NEGATIVE');
  else reasons.push('NET_POSITIVE');
  if (s.length < minTrades) reasons.push('SAMPLES_LT_MIN');
  if (t > bar) reasons.push('T_CLEARS_LUCK_BAR');
  else reasons.push('T_BELOW_LUCK_BAR');
  if (dd > 100) reasons.push('MAX_DD_GATE');

  let verdict: FactoryVerdictKind;
  if (!(netExpectancy > 0) || dd > 100) verdict = 'REJECT';
  else if (s.length >= minTrades && t > bar) verdict = 'PASS';
  else verdict = 'PAPER';

  return {
    verdict, reasons, trades: s.length, netExpectancy, avgCostR,
    tStat: t, luckBar: bar, maxDrawdownR: dd, trials,
  };
}
