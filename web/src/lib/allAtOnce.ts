/**
 * All-At-Once batch layer for the AI bot (owner 2026-12-30).
 *
 * Rebuild of the viral "Grok Bot / All-At-Once" writeup on top of the factory
 * gates. What we KEPT from the writeup: loudness ranking L = |Δ| × leverage,
 * one 5%-of-balance margin slot per symbol, a hard −25%-of-margin loss cap,
 * batches placed together, round-level accounting. What we REFUSED (measured
 * REJECT on real Binance data — see scripts/allatonce-qualify.mjs): blind
 * momentum direction, flat 40x everywhere, 20 correlated trades per round.
 * Here: only gate-qualified (PASS/PAPER) candidates enter a batch, leverage
 * is DERIVED from the structural stop (lev = 0.25 / stopDistance) so a stop
 * can never cost more than 25% of margin, at most MAX_SAME_DIRECTION per
 * direction per batch (worst theoretical round −7.5% of balance, not
 * −11.25%), and one batch is skipped after a round loses more than 8%.
 *
 * Pure module like costs.ts: no runtime imports, runs under plain node type
 * stripping, browser storage guarded with try/catch.
 */

// Extension-ful import so the same file also runs under plain node type
// stripping (scripts/factory-test.mjs); tsc allows it via
// allowImportingTsExtensions (noEmit).
import { factoryVerdict } from './costs.ts';
import type { FactoryVerdict } from './costs.ts';

/** Margin per batch trade: 5% of the paper balance (writeup rule, kept). */
export const BATCH_MARGIN_FRAC = 0.05;
/** Hard per-trade loss cap in margin terms (writeup rule, kept). */
export const MARGIN_LOSS_CAP = 0.25;
/** Hard balance risk per trade: 5% margin × 25% stop cap = 1.25%. */
export const BATCH_RISK_FRAC = BATCH_MARGIN_FRAC * MARGIN_LOSS_CAP;
export const MIN_LEVERAGE = 1;
/** Exchange-realistic ceiling (writeup said "up to 40x"). */
export const MAX_LEVERAGE = 40;
/** Writeup funnel: 100 markets -> 30 loudest -> 20 trades. We keep the
 *  funnel shape; with our 9-coin universe it degenerates to "all". */
export const SELECT_FROM = 30;
export const MAX_BATCH_TRADES = 20;
/** Correlation cap: the measured worst round of 20 same-window trades was
 *  −11.25% of balance. 3 per direction bounds it at −7.5%. */
export const MAX_SAME_DIRECTION = 3;
/** Above this average return correlation, same-direction exposure is capped at 2. */
export const CORR_HIGH = 0.85;
export const MAX_HIGH_CORR_SAME_DIRECTION = 2;
/** After a completed round loses > 8% of balance, the NEXT batch is skipped once. */
export const ROUND_LOSS_SKIP_FRAC = 0.08;
/** Batch auto mode needs this many completed rounds graded PASS first. */
export const MIN_AUTO_ROUNDS = 10;
export const BATCH_ROUNDS_KEY = 'az-batch-rounds-v1';
export const BATCH_COOLDOWN_KEY = 'az-batch-cooldown-v1';
export const BATCH_ROUNDS_LIMIT = 50;

export type BatchVerdict = 'PASS' | 'PAPER';

/** A gate-qualified factory proposal offered to the batch layer. */
export interface BatchCandidate {
  id: string;
  symbol: string;
  frame: string;
  strategyId: string;
  label: string;
  direction: 'long' | 'short';
  entry: number;
  sl: number;
  tp1: number;
  rr: number;
  verdict: BatchVerdict;
}

export interface BatchTrade extends BatchCandidate {
  /** Derived so the structural stop costs at most MARGIN_LOSS_CAP of margin. */
  leverage: number;
  /** 5% of balance at plan time. */
  margin: number;
  /** Demo lots for the margin × leverage notional. */
  lots: number;
  loudness: number;
  movePct: number;
  /** Average absolute return correlation with same-direction trades already picked. */
  avgCorr: number;
}

export interface BatchRankRow {
  symbol: string;
  frame: string;
  movePct: number;
  loudness: number;
  direction: 'long' | 'short';
}

export type BatchSkipReason = 'NO_CANDIDATES' | 'WAIT_BATCH_SETTLE' | 'ROUND_LOSS_COOLDOWN';

export interface BatchPlan {
  trades: BatchTrade[];
  ranked: BatchRankRow[];
  skipped: BatchSkipReason | null;
  /** Effective balance risk fraction after Kelly/vol sizing and hard clamp. */
  riskFrac: number;
}

export interface BatchOptions {
  /** Last-window move for a symbol/frame (|Δ| as a fraction), or null. */
  moveOf: (symbol: string, frame: string) => { move: number; frame: string } | null;
  balance: number;
  multiplier: (symbol: string) => number;
  activeBatchOrders?: number;
  cooldownActive?: boolean;
  /** Pairwise return correlation (0..1). When provided, highly correlated
   *  same-direction clusters are capped at MAX_HIGH_CORR_SAME_DIRECTION. */
  corrOf?: (symbolA: string, symbolB: string) => number;
  /** Optional Kelly/vol-target risk fraction per trade. Always clamped to the
   *  hard BATCH_RISK_FRAC; smaller values shrink margin/lots, never enlarge. */
  riskFrac?: number;
}

/** L = |Δ| × leverage (the writeup "loudness" formula, kept as ranking only). */
export function loudnessOf(move: number, leverage: number): number {
  if (!Number.isFinite(move) || !Number.isFinite(leverage) || !(leverage > 0)) return 0;
  return Math.abs(move) * leverage;
}

/**
 * Leverage derived from the stop so the stop is exactly −25% of margin —
 * clamped to [1, 40]. A tight stop clamps to 40x and then costs LESS than
 * 25% of margin; a wide stop de-levers automatically. 0 when levels are
 * unusable.
 */
export function batchLeverage(entry: number, sl: number): number {
  if (!(entry > 0) || !(sl > 0) || !Number.isFinite(entry) || !Number.isFinite(sl)) return 0;
  const dist = Math.abs(entry - sl) / entry;
  if (!(dist > 0)) return 0;
  const lev = MARGIN_LOSS_CAP / dist;
  return Math.min(MAX_LEVERAGE, Math.max(MIN_LEVERAGE, lev));
}

/** Demo lots for a margin × leverage notional on this entry/multiplier. */
export function batchLots(
  balance: number,
  entry: number,
  leverage: number,
  multiplier: number,
  marginFrac: number = BATCH_MARGIN_FRAC,
): number {
  if (!(balance > 0) || !(entry > 0) || !(leverage > 0) || !(multiplier > 0) || !(marginFrac > 0)) return 0;
  const notional = balance * marginFrac * leverage;
  const lots = notional / (entry * multiplier);
  return Math.max(0.01, Math.min(100, Math.round(lots * 1e4) / 1e4));
}

function eligible(c: BatchCandidate): boolean {
  const validSides = c.direction === 'long'
    ? (c.sl < c.entry && c.tp1 > c.entry)
    : (c.sl > c.entry && c.tp1 < c.entry);
  const stopDist = c.entry > 0 ? Math.abs(c.entry - c.sl) / c.entry : Infinity;
  // Reject stops so wide that leverage clamps to 1x yet the stop still costs
  // more than MARGIN_LOSS_CAP of margin (dist > 25% price). The derived-leverage
  // invariant stopDist*leverage <= 0.25 must hold for every batch trade.
  const stopAffordable = Number.isFinite(stopDist) && stopDist > 0 && stopDist <= MARGIN_LOSS_CAP;
  return (c.verdict === 'PASS' || c.verdict === 'PAPER')
    && validSides
    && stopAffordable
    && c.entry > 0 && c.sl > 0 && c.tp1 > 0
    && Number.isFinite(c.entry) && Number.isFinite(c.sl) && Number.isFinite(c.tp1)
    && c.rr >= 1.5;
}

/** Rank the qualified candidates by loudness and apply every batch rule. */
export function planBatch(candidates: BatchCandidate[], opts: BatchOptions): BatchPlan {
  const ranked: BatchRankRow[] = [];
  const scored = candidates
    .filter(eligible)
    .map((c) => {
      const lev = batchLeverage(c.entry, c.sl);
      const m = opts.moveOf(c.symbol, c.frame);
      const move = m && Number.isFinite(m.move) ? m.move : 0;
      const loudness = lev > 0 ? loudnessOf(move, lev) : 0;
      if (m) ranked.push({ symbol: c.symbol, frame: m.frame, movePct: move * 100, loudness, direction: c.direction });
      return { c, lev, move, loudness };
    })
    .filter((s) => s.lev > 0);
  ranked.sort((a, b) => b.loudness - a.loudness);
  scored.sort((a, b) => b.loudness - a.loudness);

  const requestedRisk = Number(opts.riskFrac);
  const riskFrac = Number.isFinite(requestedRisk) && requestedRisk > 0
    ? Math.min(BATCH_RISK_FRAC, requestedRisk)
    : BATCH_RISK_FRAC;
  const marginFrac = riskFrac / MARGIN_LOSS_CAP;

  if (opts.cooldownActive) return { trades: [], ranked: ranked.slice(0, 9), skipped: 'ROUND_LOSS_COOLDOWN', riskFrac };
  if ((opts.activeBatchOrders ?? 0) > 0) return { trades: [], ranked: ranked.slice(0, 9), skipped: 'WAIT_BATCH_SETTLE', riskFrac };

  const pool = scored.slice(0, SELECT_FROM);
  const seenSymbol = new Set<string>();
  let longs = 0;
  let shorts = 0;
  const trades: BatchTrade[] = [];
  for (const s of pool) {
    if (trades.length >= MAX_BATCH_TRADES) break;
    if (seenSymbol.has(s.c.symbol)) continue;
    if (s.c.direction === 'long' ? longs >= MAX_SAME_DIRECTION : shorts >= MAX_SAME_DIRECTION) continue;
    const sameDir = trades.filter((t) => t.direction === s.c.direction);
    let avgCorr = 0;
    if (opts.corrOf && sameDir.length) {
      const vals = sameDir
        .map((t) => Math.abs(Number(opts.corrOf!(s.c.symbol, t.symbol)) || 0))
        .filter((v) => Number.isFinite(v));
      avgCorr = vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : 0;
      // Crypto majors move together: three same-direction trades at rho>=0.85
      // are effectively one oversized position. Cap that cluster at 2.
      if (sameDir.length >= MAX_HIGH_CORR_SAME_DIRECTION && avgCorr >= CORR_HIGH) continue;
    }
    seenSymbol.add(s.c.symbol);
    if (s.c.direction === 'long') longs += 1; else shorts += 1;
    trades.push({
      ...s.c,
      leverage: s.lev,
      margin: opts.balance * marginFrac,
      lots: batchLots(opts.balance, s.c.entry, s.lev, opts.multiplier(s.c.symbol), marginFrac),
      loudness: s.loudness,
      movePct: s.move * 100,
      avgCorr: Math.round(avgCorr * 1000) / 1000,
    });
  }
  return {
    trades,
    ranked: ranked.slice(0, 9),
    skipped: trades.length ? null : 'NO_CANDIDATES',
    riskFrac,
  };
}

// --- round bookkeeping -----------------------------------------------------

export interface BatchOrderLike {
  id: string;
  status: 'open' | 'pending' | 'closed';
  pnl?: number;
}

export interface BatchRoundOrder {
  orderId: string;
  symbol: string;
  strategyId: string;
  direction: 'long' | 'short';
  verdict: BatchVerdict;
}

export interface BatchRound {
  id: string;
  at: number;
  frame: string;
  balanceAt: number;
  orders: BatchRoundOrder[];
}

export interface BatchRoundView extends BatchRound {
  done: boolean;
  openCount: number;
  /** Round orders no longer present in the account (cancelled/deleted/reset). */
  missingCount: number;
  realized: number;
  /** Fraction of the balance-at-placement (+ win / − loss). */
  lossPct: number;
  /** Mean net R over the round's closed trades (1R = 25% of one margin slot). */
  meanR: number;
  /** True when every order vanished (account reset) — kept for UI cleanup. */
  orphaned: boolean;
}

export interface BatchSummary {
  /** Newest first. */
  rounds: BatchRoundView[];
  doneCount: number;
  meanRPerRound: number[];
  lastDone: BatchRoundView | null;
  worstLossPct: number;
}

/** Realized stats of one recorded round, joined against live demo orders. */
export function viewRound(round: BatchRound, orders: BatchOrderLike[]): BatchRoundView {
  const byId = new Map(orders.map((o) => [o.id, o]));
  let openCount = 0;
  let missingCount = 0;
  let realized = 0;
  let rSum = 0;
  let counted = 0;
  for (const ro of round.orders) {
    const o = byId.get(ro.orderId);
    if (!o) {
      // Cancelled/deleted/account-reset order: not an open position. Count it
      // separately so a round can settle instead of staying "open" forever.
      missingCount += 1;
      continue;
    }
    if (o.status === 'pending' || o.status === 'open') { openCount += 1; continue; }
    const pnl = Number(o.pnl) || 0;
    realized += pnl;
    const riskUnit = Math.max(1e-9, round.balanceAt * BATCH_MARGIN_FRAC * MARGIN_LOSS_CAP);
    rSum += pnl / riskUnit;
    counted += 1;
  }
  const resolvedCount = counted + missingCount;
  return {
    ...round,
    done: round.orders.length > 0 && openCount === 0,
    openCount,
    missingCount,
    orphaned: round.orders.length > 0 && resolvedCount === round.orders.length && counted === 0,
    realized,
    lossPct: round.balanceAt > 0 ? realized / round.balanceAt : 0,
    meanR: counted ? Math.round((rSum / counted) * 1e4) / 1e4 : 0,
  };
}

export function summarizeBatchRounds(rounds: BatchRound[], orders: BatchOrderLike[]): BatchSummary {
  const views = [...rounds]
    .sort((a, b) => b.at - a.at)
    .map((r) => viewRound(r, orders));
  const doneViews = views.filter((v) => v.done);
  return {
    rounds: views,
    doneCount: doneViews.length,
    meanRPerRound: doneViews.map((v) => v.meanR),
    lastDone: doneViews[0] ?? null,
    worstLossPct: doneViews.reduce((w, v) => Math.min(w, v.lossPct), 0),
  };
}

/**
 * Qualification of the batch system itself on its OWN recorded rounds —
 * the same luck-bar gates as everything else. Auto batch placement is
 * unlocked only at PASS; until then the layer is PAPER/manual-only.
 */
export function batchQualification(meanRPerRound: number[]): FactoryVerdict {
  return factoryVerdict(meanRPerRound, { minTrades: MIN_AUTO_ROUNDS, trials: 1000 });
}

// --- browser storage (guarded; local device only) --------------------------

export function loadBatchRounds(): BatchRound[] {
  try {
    const raw = window.localStorage.getItem(BATCH_ROUNDS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((r): r is BatchRound =>
      Boolean(r) && typeof r === 'object' && typeof (r as BatchRound).id === 'string' && Array.isArray((r as BatchRound).orders));
  } catch {
    return [];
  }
}

export function saveBatchRounds(rounds: BatchRound[]): void {
  try {
    window.localStorage.setItem(BATCH_ROUNDS_KEY, JSON.stringify(rounds.slice(0, BATCH_ROUNDS_LIMIT)));
  } catch { /* storage optional */ }
}

export function loadBatchCooldown(): boolean {
  try {
    return window.localStorage.getItem(BATCH_COOLDOWN_KEY) === '1';
  } catch {
    return false;
  }
}

export function storeBatchCooldown(active: boolean): void {
  try {
    window.localStorage.setItem(BATCH_COOLDOWN_KEY, active ? '1' : '0');
  } catch { /* storage optional */ }
}
