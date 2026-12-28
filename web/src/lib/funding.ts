/**
 * Funding-rate extreme detector (pure signal logic + free public fetch).
 *
 * Structural idea: perpetual futures funding is a forced cash transfer
 * between longs and shorts every 8h. When the latest settled funding sits
 * at an extreme rolling percentile AND price is stretched (distance from
 * its EMA in ATR units), the crowded side is paying heavily to hold a
 * stretched position — the
 * factory candidate is the mean-reversion side (short into extreme positive
 * funding on stretched-up price, long into extreme negative funding on
 * stretched-down price). This module only PROPOSES candidates; the factory
 * verdict in costs.ts decides whether any of them may trade, on paper only.
 *
 * No look-ahead: a bar may only use funding points settled at or before
 * that bar's timestamp, and entries are anchored at that bar's close
 * (evaluatePlan starts scoring from the NEXT bar).
 */
import type { BarLite } from './marketContext';

export interface FundingPoint {
  /** Settlement time, unix seconds. */
  time: number;
  rate: number;
  markPrice?: number;
}

export interface FundingCandidate {
  index: number;
  direction: 'long' | 'short';
  /** Human label carried into trade plans, e.g. "Funding extreme 97% · z 2.3". */
  pattern: string;
  fundingRate: number;
  fundingPercentile: number;
  priceZ: number;
}

export interface FundingOptions {
  /** Rolling percentile window in funding points (~90 days at 3/day). */
  lookbackPoints?: number;
  /** Minimum settled points before the first signal is allowed. */
  minPoints?: number;
  hiPercentile?: number;
  loPercentile?: number;
  zEntry?: number;
  emaPeriod?: number;
  zWindow?: number;
  cooldownBars?: number;
  /** Minimum absolute funding rate (per settlement) to call a percentile extreme. */
  minAbsRate?: number;
}

function barTime(bar: BarLite): number {
  const raw = Number(bar.ts ?? bar.t ?? 0);
  if (Number.isFinite(raw) && raw > 0) return raw > 1e12 ? Math.floor(raw / 1000) : Math.floor(raw);
  const parsed = Date.parse(String(bar.t ?? ''));
  return Number.isFinite(parsed) ? Math.floor(parsed / 1000) : 0;
}

/** Fraction (0..100) of history values <= value. */
export function percentileOf(value: number, history: number[]): number {
  if (!history.length) return 50;
  let below = 0;
  for (const v of history) if (v <= value) below += 1;
  return (below / history.length) * 100;
}

function emaSeries(closes: number[], period: number): number[] {
  const out: number[] = new Array(closes.length).fill(0);
  const k = 2 / (period + 1);
  let prev = 0;
  for (let i = 0; i < closes.length; i += 1) {
    const c = closes[i] ?? 0;
    prev = i === 0 ? c : c * k + prev * (1 - k);
    out[i] = prev;
  }
  return out;
}

export function detectFundingCandidates(
  bars: BarLite[],
  funding: FundingPoint[],
  opts: FundingOptions = {},
): FundingCandidate[] {
  const lookback = Math.max(10, Math.floor(opts.lookbackPoints ?? 270));
  const minPoints = Math.max(10, Math.floor(opts.minPoints ?? 60));
  const hiPct = opts.hiPercentile ?? 95;
  const loPct = opts.loPercentile ?? 5;
  const zEntry = Math.max(0.5, opts.zEntry ?? 2);
  const emaPeriod = Math.max(2, Math.floor(opts.emaPeriod ?? 20));
  const zWindow = Math.max(5, Math.floor(opts.zWindow ?? 20));
  const cooldown = Math.max(0, Math.floor(opts.cooldownBars ?? 12));
  const minAbsRate = Math.max(0, opts.minAbsRate ?? 0.00025);

  const clean = (bars || []).filter((b) => b && Number.isFinite(b.c) && b.c > 0);
  const points = (funding || [])
    .filter((p) => p && Number.isFinite(p.time) && Number.isFinite(p.rate))
    .slice()
    .sort((a, b) => a.time - b.time);
  if (clean.length < Math.max(emaPeriod, zWindow) + 2 || points.length < minPoints) return [];

  const closes = clean.map((b) => b.c);
  const ema = emaSeries(closes, emaPeriod);
  const out: FundingCandidate[] = [];
  let lastIdx = -Infinity;
  let fpIdx = -1; // last funding point at or before current bar

  for (let i = 0; i < clean.length; i += 1) {
    const ts = barTime(clean[i] as BarLite);
    if (!ts) continue;
    while (fpIdx + 1 < points.length && (points[fpIdx + 1] as FundingPoint).time <= ts) fpIdx += 1;
    if (fpIdx < minPoints - 1) continue;
    if (i - lastIdx <= cooldown) continue;

    const current = points[fpIdx] as FundingPoint;
    const window = points.slice(Math.max(0, fpIdx - lookback + 1), fpIdx + 1).map((p) => p.rate);
    if (window.length < minPoints) continue;
    const pct = percentileOf(current.rate, window);

    // Stretch = distance from EMA in ATR units (mean true range over the
    // window). A close-vs-mean z-score can never reach 2 inside a smooth
    // trend (the trend inflates its own denominator), so ATR is the honest
    // ruler for "how far has price run from its average".
    const from = Math.max(1, i - zWindow + 1);
    let trSum = 0;
    let trCount = 0;
    for (let j = from; j <= i; j += 1) {
      const bar = clean[j] as BarLite;
      const prevClose = closes[j - 1] ?? bar.c;
      const tr = Math.max(
        Number(bar.h ?? bar.c) - Number(bar.l ?? bar.c),
        Math.abs(Number(bar.h ?? bar.c) - prevClose),
        Math.abs(Number(bar.l ?? bar.c) - prevClose),
      );
      if (Number.isFinite(tr) && tr > 0) { trSum += tr; trCount += 1; }
    }
    const atr = trCount ? trSum / trCount : 0;
    if (!(atr > 0)) continue;
    const z = ((closes[i] ?? 0) - (ema[i] ?? 0)) / atr;

    let direction: FundingCandidate['direction'] | null = null;
    if (pct >= hiPct && z >= zEntry && current.rate >= minAbsRate) direction = 'short';
    else if (pct <= loPct && z <= -zEntry && current.rate <= -minAbsRate) direction = 'long';
    if (!direction) continue;

    out.push({
      index: i,
      direction,
      pattern: `Funding extreme ${pct.toFixed(0)}% · z ${z.toFixed(1)}`,
      fundingRate: current.rate,
      fundingPercentile: Math.round(pct * 10) / 10,
      priceZ: Math.round(z * 100) / 100,
    });
    lastIdx = i;
  }
  return out;
}

/**
 * Live signal: the most recent candidate if it fired on the last bar or
 * within the two bars before it (a trigger bar stays actionable briefly;
 * the plan itself is always rebuilt at the latest close by callers).
 */
export function currentFundingSignal(
  bars: BarLite[],
  funding: FundingPoint[],
  opts: FundingOptions = {},
): FundingCandidate | null {
  const clean = (bars || []).filter((b) => b && Number.isFinite(b.c) && b.c > 0);
  if (!clean.length) return null;
  const all = detectFundingCandidates(clean, funding, opts);
  const last = all[all.length - 1];
  return last && last.index >= clean.length - 3 ? last : null;
}

/**
 * Free public Binance USD-M funding history (no API key).
 * Returns [] on any network/geo failure — callers must treat that as
 * "unavailable", never fabricate funding data.
 */
export async function fetchFundingRates(perpSymbol: string, limit = 1000): Promise<FundingPoint[]> {
  const symbol = String(perpSymbol || '').toUpperCase();
  if (!/^[A-Z0-9]+USDT$/.test(symbol)) return [];
  const capped = Math.max(10, Math.min(1500, Math.floor(Number(limit) || 1000)));
  try {
    const res = await fetch(
      `https://fapi.binance.com/fapi/v1/fundingRate?symbol=${encodeURIComponent(symbol)}&limit=${capped}`,
      { cache: 'no-store' },
    );
    if (!res.ok) return [];
    const rows = (await res.json()) as Array<Record<string, unknown>>;
    if (!Array.isArray(rows)) return [];
    return rows
      .map((r) => {
        const time = Math.floor(Number(r.fundingTime) / 1000);
        const rate = Number(r.fundingRate);
        const mark = Number(r.markPrice);
        return {
          time,
          rate,
          ...(Number.isFinite(mark) && mark > 0 ? { markPrice: mark } : {}),
        } as FundingPoint;
      })
      .filter((p) => Number.isFinite(p.time) && p.time > 0 && Number.isFinite(p.rate))
      .sort((a, b) => a.time - b.time);
  } catch {
    return [];
  }
}
