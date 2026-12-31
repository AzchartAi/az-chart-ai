/**
 * Decision + outcome journal (owner rule 2026-12-31, extended same day).
 *
 * Every factory/batch proposal decision is recorded with its score breakdown.
 * When the proposal becomes a paper order we link that order; when the order
 * closes we settle the outcome (win/loss, realized R). The learning module
 * (`learning.ts`) aggregates these outcomes into per-school/regime reliability.
 *
 * localStorage-guarded, emitted on 'az:decision-journal' so panels + the
 * floating card stay in sync. Pure storage + math: no React, no network.
 */

export type JournalOutcomeStatus = 'win' | 'loss' | 'breakeven';

export interface JournalOutcome {
  pnl: number;
  closedAt: number;
  status: JournalOutcomeStatus;
  /** Realized P&L divided by the planned risk in account currency. */
  rMultiple?: number;
  closeReason?: string;
}

export interface JournalEntry {
  id: string;
  at: number;
  /** Stable signal id used to dedupe across the two panel mounts + rescans. */
  dedupeKey?: string;
  /** Original proposal id (before an order exists). */
  refId?: string;
  /** Demo order id once the signal is approved/placed. */
  orderId?: string;
  symbol: string;
  frame?: string;
  strategyId?: string;
  direction: 'long' | 'short';
  entry: number;
  sl: number;
  tp1: number;
  rr?: number;
  lots?: number;
  /** Planned risk in account currency (|entry-sl| * lots * contract mult). */
  riskUsd?: number;
  /** True when the user changed levels/lots before approving. */
  overridden?: boolean;
  score: number;
  decision: 'auto' | 'review' | 'reject';
  regime: string;
  reasons: string[];
  contributing: string[];
  outcome?: JournalOutcome | null;
}

/** Minimal closed-order shape the settlement needs (structurally compatible). */
export interface JournalOrderLike {
  id: string;
  symbol: string;
  strategyId?: string;
  side?: 'buy' | 'sell';
  status: 'open' | 'pending' | 'closed';
  pnl?: number;
  entry?: number;
  sl?: number;
  lot?: number;
  closedAt?: number;
  closeReason?: 'TP' | 'SL' | 'Manual';
}

const KEY = 'az-decision-journal-v1';
const LIMIT = 300;

function storage(): Storage | null {
  try { return typeof window !== 'undefined' ? window.localStorage : null; } catch { return null; }
}

export function loadJournal(): JournalEntry[] {
  const s = storage();
  if (!s) return [];
  try {
    const raw = s.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((e): e is JournalEntry => Boolean(e) && typeof e === 'object' && typeof (e as JournalEntry).id === 'string');
  } catch { return []; }
}

export function saveJournal(entries: JournalEntry[]): void {
  const s = storage();
  if (!s) return;
  try { s.setItem(KEY, JSON.stringify(entries.slice(0, LIMIT))); } catch { /* optional */ }
}

function emitChange(): void {
  if (typeof window !== 'undefined') {
    try { window.dispatchEvent(new CustomEvent('az:decision-journal')); } catch { /* optional */ }
  }
}

export function recordDecision(entry: Omit<JournalEntry, 'id' | 'at'>): JournalEntry {
  const existing = loadJournal();
  // Dedupe: the panel mounts twice (mobile dock + AI drawer) and rescans every
  // 60s; the same stable signal must produce exactly one journal row.
  if (entry.dedupeKey) {
    const dup = existing.find((e) => e.dedupeKey === entry.dedupeKey);
    if (dup) return dup;
  }
  const full: JournalEntry = { ...entry, id: `jd-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, at: Date.now() };
  const next = [full, ...existing].slice(0, LIMIT);
  saveJournal(next);
  emitChange();
  return full;
}

/** Attach the created demo order + sizing to the journal row of a proposal. */
export function linkJournalOrder(
  refId: string | undefined,
  orderId: string,
  meta: { lots?: number; riskUsd?: number; overridden?: boolean } = {},
): boolean {
  if (!refId || !orderId) return false;
  const entries = loadJournal();
  const hit = entries.find((e) => e.dedupeKey === refId || e.refId === refId || e.id === refId);
  if (!hit) return false;
  hit.orderId = orderId;
  if (meta.lots != null) hit.lots = meta.lots;
  if (meta.riskUsd != null) hit.riskUsd = meta.riskUsd;
  if (meta.overridden) hit.overridden = true;
  saveJournal(entries);
  emitChange();
  return true;
}

/** Attach realized pnl to an entry once its order closes (legacy helper). */
export function settleJournal(orderId: string, pnl: number): boolean {
  const entries = loadJournal();
  const hit = entries.find((e) => e.orderId === orderId || e.id === orderId);
  if (!hit || hit.outcome) return false;
  hit.outcome = {
    pnl, closedAt: Date.now(),
    status: pnl > 0 ? 'win' : pnl < 0 ? 'loss' : 'breakeven',
  };
  saveJournal(entries);
  emitChange();
  return true;
}

/**
 * Settle every linked journal row whose demo order is now closed.
 * `multiplier` maps a symbol to its contract multiplier (demoMultiplier).
 * Returns the number of newly settled rows. Safe to call on every orders change.
 */
export function settleJournalFromOrders(
  orders: JournalOrderLike[],
  multiplier: (symbol: string) => number = () => 1,
): number {
  const entries = loadJournal();
  const byId = new Map(orders.map((o) => [o.id, o]));
  let changed = 0;
  for (const e of entries) {
    if (e.outcome || !e.orderId) continue;
    const o = byId.get(e.orderId);
    if (!o || o.status !== 'closed' || !Number.isFinite(o.pnl)) continue;
    const pnl = Number(o.pnl) || 0;
    let riskUsd = e.riskUsd;
    if (!(riskUsd && riskUsd > 0) && o.entry && o.sl && o.lot) {
      riskUsd = Math.abs(o.entry - o.sl) * o.lot * multiplier(o.symbol);
    }
    const rMultiple = riskUsd && riskUsd > 0 ? Math.round((pnl / riskUsd) * 100) / 100 : undefined;
    e.riskUsd = riskUsd;
    e.outcome = {
      pnl: Math.round(pnl * 100) / 100,
      closedAt: o.closedAt || Date.now(),
      status: pnl > 0 ? 'win' : pnl < 0 ? 'loss' : 'breakeven',
      rMultiple,
      closeReason: o.closeReason,
    };
    changed += 1;
  }
  if (changed) {
    saveJournal(entries);
    emitChange();
  }
  return changed;
}

export function journalStats(entries: JournalEntry[]): { auto: number; review: number; reject: number; meanScore: number } {
  const auto = entries.filter((e) => e.decision === 'auto').length;
  const review = entries.filter((e) => e.decision === 'review').length;
  const reject = entries.filter((e) => e.decision === 'reject').length;
  const scores = entries.map((e) => e.score).filter((s) => Number.isFinite(s));
  const meanScore = scores.length ? Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 10) / 10 : 0;
  return { auto, review, reject, meanScore };
}
