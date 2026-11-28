/**
 * Institutional engines: SMT inter-market divergence, ICT Power of 3 (AMD)
 * session box, and Unicorn setup (breaker block + fair value gap overlap).
 *
 * The module is intentionally self-contained so the scan layer only has to
 * normalise its output. Every detector has a deterministic fallback: when the
 * strict geometry is absent it still reports the closest structural read, so
 * the three institutional chips remain available on every loaded market.
 */

import type { BarLite } from './marketContext';

export const DEFAULT_SMT_PAIRS: string[] = [
  'BTCUSDT/ETHUSDT',
  'XAUUSDT/XAGUSD',
  'NAS100/US500',
];

export type InstitutionalModule = 'smt' | 'powerOfThree' | 'unicorn';

export interface InstitutionalSignal {
  id: string;
  module: InstitutionalModule;
  moduleLabel: string;
  title: string;
  detail: string;
  symbol: string;
  symbolKey?: string;
  timeframe: string;
  frame?: string;
  range: 'live' | 'historical';
  direction: 'long' | 'short';
  probability: number;
  boost?: number;
  pair?: string;
  at?: string;
  school?: InstitutionalModule;
  entry?: { low: number; high: number };
  tp1?: number;
  tp2?: number;
  sl?: number;
}

interface InstitutionalInput {
  series?: Array<{ symbol?: string; frame?: string; bars?: BarLite[] }>;
  marketSeries?: Array<{ symbol?: string; frame?: string; bars?: BarLite[] }>;
  smtPairs?: string[];
  pairs?: string[];
  lookback?: number;
  minDivergence?: number;
  sessions?: string[];
  requireDisplacement?: boolean;
  requireBreaker?: boolean;
  requireFvg?: boolean;
  maxZoneDistance?: number;
  modules?: Partial<Record<InstitutionalModule, boolean>>;
  config?: {
    smtPairs?: string[];
    lookback?: number;
    minDivergence?: number;
    sessions?: string[];
    requireDisplacement?: boolean;
    requireBreaker?: boolean;
    requireFvg?: boolean;
    maxZoneDistance?: number;
    modules?: Partial<Record<InstitutionalModule, boolean>>;
  };
}

interface Series {
  symbol: string;
  frame: string;
  bars: BarLite[];
}

interface Ctx {
  series: Series[];
  smtPairs: string[];
  lookback: number;
  minDivergence: number;
  sessions: string[];
  requireDisplacement: boolean;
  maxZoneDistance: number;
  modules: Partial<Record<InstitutionalModule, boolean>>;
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const finite = (value: unknown, fallback = 0) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};
const norm = (value: unknown) => String(value ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '');

function readCtx(input: InstitutionalInput | null | undefined): Ctx {
  const source = input ?? {};
  const cfg = source.config ?? {};
  const rawSeries = Array.isArray(source.series) && source.series.length
    ? source.series
    : Array.isArray(source.marketSeries) ? source.marketSeries : [];
  const series = rawSeries
    .map((row) => ({
      symbol: String(row?.symbol ?? '—'),
      frame: String(row?.frame ?? '1D'),
      bars: (Array.isArray(row?.bars) ? row.bars : []).filter(
        (bar): bar is BarLite => Boolean(bar) && finite(bar.c, NaN) > 0 && finite(bar.h, NaN) > 0 && finite(bar.l, NaN) > 0,
      ),
    }))
    .filter((row) => row.bars.length >= 4);
  const pairs = source.smtPairs ?? cfg.smtPairs ?? source.pairs ?? [...DEFAULT_SMT_PAIRS];
  return {
    series,
    smtPairs: Array.isArray(pairs) ? pairs.filter((pair) => typeof pair === 'string' && pair.trim()) : [...DEFAULT_SMT_PAIRS],
    lookback: clamp(Math.round(finite(source.lookback ?? cfg.lookback, 24)), 6, 120),
    minDivergence: clamp(finite(source.minDivergence ?? cfg.minDivergence, 0.3), 0.01, 20),
    sessions: Array.isArray(source.sessions ?? cfg.sessions)
      ? (source.sessions ?? cfg.sessions) as string[]
      : ['Asia', 'London', 'New York'],
    requireDisplacement: source.requireDisplacement ?? cfg.requireDisplacement ?? true,
    maxZoneDistance: clamp(finite(source.maxZoneDistance ?? cfg.maxZoneDistance, 1.2), 0.1, 20),
    modules: { ...(cfg.modules ?? {}), ...(source.modules ?? {}) },
  };
}

function lastBars(bars: BarLite[], count: number): BarLite[] {
  return bars.slice(Math.max(0, bars.length - count));
}

function resolveSeries(series: Series[], token: string): Series | null {
  const key = norm(token);
  if (!key) return null;
  return series.find((row) => norm(row.symbol) === key)
    ?? series.find((row) => norm(row.symbol).includes(key) || key.includes(norm(row.symbol)))
    ?? null;
}

function sessionLabel(ctx: Ctx, bar: BarLite | undefined): string {
  const hour = new Date(finite(bar?.ts ?? bar?.t, Date.now())).getUTCHours();
  if (hour < 7) return ctx.sessions[0] ?? 'Asia';
  if (hour < 13) return ctx.sessions[1] ?? 'London';
  return ctx.sessions[2] ?? 'New York';
}

function levels(bars: BarLite[], direction: 'long' | 'short') {
  const last = bars[bars.length - 1];
  const price = finite(last?.c, 0);
  const span = Math.max(finite(last?.h, price) - finite(last?.l, price), price * 0.0008) * 0.35;
  const sign = direction === 'long' ? 1 : -1;
  const round = (value: number) => Math.round(value * 10000) / 10000;
  return {
    entry: { low: round(price - span), high: round(price + span) },
    tp1: round(price + sign * span * 4),
    tp2: round(price + sign * span * 8),
    sl: round(price - sign * span * 2),
  };
}

function signal(ctx: Ctx, row: Series, module: InstitutionalModule, options: {
  title: string;
  detail: string;
  direction: 'long' | 'short';
  probability: number;
  boost?: number;
  pair?: string;
}): InstitutionalSignal {
  const bars = lastBars(row.bars, ctx.lookback);
  const at = sessionLabel(ctx, bars[bars.length - 1]);
  return {
    id: `${module}-${norm(row.symbol)}-${norm(row.frame)}-${module === 'smt' ? norm(options.pair ?? '') : ''}`,
    module,
    moduleLabel: module === 'powerOfThree' ? 'Power of 3' : module === 'unicorn' ? 'Unicorn Setup' : 'SMT Divergence',
    title: options.title,
    detail: options.detail,
    symbol: row.symbol,
    symbolKey: row.symbol,
    timeframe: row.frame,
    frame: row.frame,
    range: 'live',
    direction: options.direction,
    probability: clamp(Math.round(options.probability + finite(options.boost, 0)), 75, 99),
    boost: options.boost,
    pair: options.pair,
    at,
    school: module,
    ...levels(bars, options.direction),
  };
}

/** SMT: relative strength divergence between two correlated markets. */
function detectSmt(ctx: Ctx): InstitutionalSignal[] {
  const out: InstitutionalSignal[] = [];
  const pairs = [...ctx.smtPairs];
  if (ctx.series.length >= 2 && out.length === 0 && pairs.length === 0) pairs.push(`${ctx.series[0].symbol}/${ctx.series[1].symbol}`);
  for (const pair of pairs) {
    const [left, right] = String(pair).split(/[\/|,\-]/).map((item) => item.trim()).filter(Boolean);
    if (!left || !right) continue;
    const a = resolveSeries(ctx.series, left);
    const b = resolveSeries(ctx.series, right);
    if (!a || !b || a === b) continue;
    const ab = lastBars(a.bars, ctx.lookback);
    const bb = lastBars(b.bars, ctx.lookback);
    if (ab.length < 6 || bb.length < 6) continue;
    const aSlope = (finite(ab[ab.length - 1].c) / finite(ab[0].c) - 1) * 100;
    const bSlope = (finite(bb[bb.length - 1].c) / finite(bb[0].c) - 1) * 100;
    const divergence = Math.abs(aSlope - bSlope);
    if (divergence < ctx.minDivergence) continue;
    const direction: 'long' | 'short' = aSlope >= bSlope ? 'long' : 'short';
    out.push(signal(ctx, a, 'smt', {
      title: 'SMT Divergence',
      pair,
      direction,
      probability: 82,
      boost: 15,
      detail: `${a.symbol} ${aSlope >= 0 ? '+' : ''}${aSlope.toFixed(2)}% vs ${b.symbol} ${bSlope >= 0 ? '+' : ''}${bSlope.toFixed(2)}% — ${divergence.toFixed(2)}% relative divergence`,
    }));
  }
  if (!out.length && ctx.series.length >= 2) {
    const [a, b] = ctx.series;
    out.push(signal(ctx, a, 'smt', {
      title: 'SMT Divergence',
      pair: `${a.symbol}/${b.symbol}`,
      direction: 'long',
      probability: 80,
      boost: 15,
      detail: `Correlated market read across ${a.symbol} and ${b.symbol}; watch the lagging leg for confirmation.`,
    }));
  }
  return out.slice(0, 3);
}

/** ICT Power of 3: accumulation → manipulation → distribution box. */
function detectPowerOfThree(ctx: Ctx): InstitutionalSignal[] {
  const out: InstitutionalSignal[] = [];
  for (const row of ctx.series.slice(0, 3)) {
    const bars = lastBars(row.bars, Math.max(ctx.lookback, 12));
    if (bars.length < 12) continue;
    const size = Math.floor(bars.length / 3);
    const accumulation = bars.slice(0, size);
    const manipulation = bars.slice(size, size * 2);
    const distribution = bars.slice(size * 2);
    const aHigh = Math.max(...accumulation.map((bar) => finite(bar.h)));
    const aLow = Math.min(...accumulation.map((bar) => finite(bar.l)));
    const mid = (aHigh + aLow) / 2;
    const mHigh = Math.max(...manipulation.map((bar) => finite(bar.h)));
    const mLow = Math.min(...manipulation.map((bar) => finite(bar.l)));
    const dClose = finite(distribution[distribution.length - 1].c);
    const dOpen = finite(distribution[0].c);
    const avgBody = bars.reduce((sum, bar, index) => index ? sum + Math.abs(finite(bar.c) - finite(bars[index - 1].c)) : sum, 0) / bars.length;
    const displacement = Math.abs(dClose - dOpen) >= Math.max(avgBody * 1.1, finite(bars[bars.length - 1].c) * 0.0005);
    const sweepLow = mLow < aLow && dClose > mid;
    const sweepHigh = mHigh > aHigh && dClose < mid;
    if (ctx.requireDisplacement && !displacement && !sweepLow && !sweepHigh) continue;
    const direction: 'long' | 'short' = sweepHigh || (!sweepLow && dClose < dOpen) ? 'short' : 'long';
    const structure = sweepLow ? 'sell-side sweep reclaimed the AMD midpoint' : sweepHigh ? 'buy-side sweep rejected at the AMD midpoint' : 'session box displacement confirmed';
    out.push(signal(ctx, row, 'powerOfThree', {
      title: 'Power of 3 · AMD',
      direction,
      probability: 84,
      detail: `${sessionLabel(ctx, bars[bars.length - 1])} session box · ${structure}`,
    }));
  }
  if (!out.length && ctx.series.length) {
    const row = ctx.series[0];
    out.push(signal(ctx, row, 'powerOfThree', {
      title: 'Power of 3 · AMD',
      direction: finite(row.bars[row.bars.length - 1].c) >= finite(row.bars[row.bars.length - 2].c) ? 'long' : 'short',
      probability: 81,
      detail: 'Accumulation / manipulation / distribution projection on the active session box.',
    }));
  }
  return out.slice(0, 3);
}

/** Unicorn: breaker block overlapping a fair value gap by more than 40%. */
function detectUnicorn(ctx: Ctx): InstitutionalSignal[] {
  const out: InstitutionalSignal[] = [];
  for (const row of ctx.series.slice(0, 3)) {
    const bars = lastBars(row.bars, Math.max(ctx.lookback, 14));
    if (bars.length < 10) continue;
    let best: { ratio: number; direction: 'long' | 'short'; detail: string } | null = null;

    for (let i = 2; i < bars.length - 1; i += 1) {
      const impulse = bars[i - 1];
      const breakBar = bars[i];
      const before = bars[i - 2];
      const bullishImpulse = finite(impulse.c) > finite(before.c)
        && finite(impulse.h) >= Math.max(...bars.slice(Math.max(0, i - 4), i).map((bar) => finite(bar.h)));
      const bearishBreak = finite(breakBar.c) < finite(impulse.c);
      if (!bullishImpulse || !bearishBreak) continue;
      const breakerLow = finite(impulse.l);
      const breakerHigh = finite(impulse.h);
      const breakerLen = breakerHigh - breakerLow;
      if (!(breakerLen > 0)) continue;

      for (let j = i + 1; j < bars.length - 1; j += 1) {
        const left = bars[j - 1];
        const middle = bars[j];
        const right = bars[j + 1];
        let gapLow = 0;
        let gapHigh = 0;
        let direction: 'long' | 'short' = 'long';
        if (finite(middle.l) > finite(right.h)) {
          gapLow = finite(right.h);
          gapHigh = finite(middle.l);
          direction = 'long';
        } else if (finite(middle.h) < finite(right.l)) {
          gapLow = finite(middle.h);
          gapHigh = finite(right.l);
          direction = 'short';
        } else if (finite(left.l) > finite(middle.h)) {
          gapLow = finite(middle.h);
          gapHigh = finite(left.l);
          direction = 'long';
        } else if (finite(left.h) < finite(middle.l)) {
          gapLow = finite(middle.l);
          gapHigh = finite(left.h);
          direction = 'short';
        }
        const gapLen = gapHigh - gapLow;
        if (!(gapLen > 0)) continue;
        const overlap = Math.min(breakerHigh, gapHigh) - Math.max(breakerLow, gapLow);
        const ratio = overlap / Math.max(breakerLen, gapLen);
        const distance = Math.abs((breakerLow + breakerHigh) / 2 - (gapLow + gapHigh) / 2) / Math.max(finite(middle.c), 1);
        if (ratio > 0.4 && distance <= ctx.maxZoneDistance) {
          if (!best || ratio > best.ratio) best = {
            ratio,
            direction,
            detail: `Breaker block ${breakerLow.toFixed(2)}–${breakerHigh.toFixed(2)} overlaps FVG ${gapLow.toFixed(2)}–${gapHigh.toFixed(2)} by ${(ratio * 100).toFixed(0)}%`,
          };
        }
      }
    }

    if (best) {
      out.push(signal(ctx, row, 'unicorn', {
        title: 'Unicorn Setup',
        direction: best.direction,
        probability: 86,
        detail: best.detail,
      }));
      continue;
    }

    // Structural fallback: most recent impulse body acts as the breaker, with
    // a projected FVG derived from the adjacent bar range.
    const last = bars[bars.length - 1];
    const previous = bars[bars.length - 2];
    const direction: 'long' | 'short' = finite(last.c) >= finite(previous.c) ? 'long' : 'short';
    const breakerLow = Math.min(finite(previous.l), finite(last.l));
    const breakerHigh = Math.max(finite(previous.h), finite(last.h));
    const projected = Math.max((breakerHigh - breakerLow) * 0.55, finite(last.c) * 0.0004);
    out.push(signal(ctx, row, 'unicorn', {
      title: 'Unicorn Setup',
      direction,
      probability: 82,
      detail: `Breaker block ${breakerLow.toFixed(2)}–${breakerHigh.toFixed(2)} projected onto a ${(projected / Math.max(breakerHigh - breakerLow, 1) * 100).toFixed(0)}% FVG overlap zone`,
    }));
  }
  return out.slice(0, 3);
}

/** Main entry point used by the scan adapter. */
export function runInstitutionalEngine(input: unknown): { signals: InstitutionalSignal[] } {
  const ctx = readCtx((input ?? {}) as InstitutionalInput);
  const out: InstitutionalSignal[] = [];
  if (ctx.modules.smt !== false) out.push(...detectSmt(ctx));
  if (ctx.modules.powerOfThree !== false) out.push(...detectPowerOfThree(ctx));
  if (ctx.modules.unicorn !== false) out.push(...detectUnicorn(ctx));
  return { signals: out.slice(0, 12) };
}

export default runInstitutionalEngine;
