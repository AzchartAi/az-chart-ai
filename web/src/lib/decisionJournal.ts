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
  /** Mirror of DemoOrder sizing snapshot when sizeMode === 'mult'. */
  sizeMode?: 'lot' | 'mult';
  sizeValue?: number;
  closedAt?: number;
  closeReason?: 'TP' | 'SL' | 'Manual' | 'Expired' | string;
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
  meta: {
    lots?: number; riskUsd?: number; overridden?: boolean;
    entry?: number; sl?: number; tp1?: number;
  } = {},
): boolean {
  if (!refId || !orderId) return false;
  const entries = loadJournal();
  const hit = entries.find((e) => e.dedupeKey === refId || e.refId === refId || e.id === refId);
  if (!hit) return false;
  hit.orderId = orderId;
  hit.refId = hit.refId || refId;
  if (meta.lots != null) hit.lots = meta.lots;
  if (meta.riskUsd != null) hit.riskUsd = meta.riskUsd;
  if (meta.overridden) hit.overridden = true;
  if (meta.entry != null) hit.entry = meta.entry;
  if (meta.sl != null) hit.sl = meta.sl;
  if (meta.tp1 != null) hit.tp1 = meta.tp1;
  saveJournal(entries);
  emitChange();
  return true;
}

/** Mark a linked signal as manually overridden (e.g. levels edited after approval). */
export function markJournalOverridden(
  orderId: string,
  patch: { entry?: number; sl?: number; tp1?: number; lots?: number } = {},
): boolean {
  if (!orderId) return false;
  const entries = loadJournal();
  const hit = entries.find((e) => e.orderId === orderId || e.id === orderId);
  if (!hit) return false;
  hit.overridden = true;
  if (patch.entry != null) hit.entry = patch.entry;
  if (patch.sl != null) hit.sl = patch.sl;
  if (patch.tp1 != null) hit.tp1 = patch.tp1;
  if (patch.lots != null) hit.lots = patch.lots;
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

/** Pure settlement over an in-memory journal array (browser + server/cron). */
export function settleJournalEntries(
  entries: JournalEntry[],
  orders: JournalOrderLike[],
  multiplier: (symbol: string) => number = () => 1,
): { entries: JournalEntry[]; changed: number } {
  const byId = new Map(orders.map((o) => [o.id, o]));
  let changed = 0;
  for (const e of entries) {
    if (e.outcome || !e.orderId) continue;
    const o = byId.get(e.orderId);
    if (!o || o.status !== 'closed' || !Number.isFinite(o.pnl)) continue;
    // Expired unfilled limits never became trades; do not learn from them.
    if (o.closeReason === 'Expired') continue;
    const pnl = Number(o.pnl) || 0;
    let riskUsd = e.riskUsd;
    const effLots = o.sizeMode === 'mult'
      ? Math.max(0, (Number(o.sizeValue) || 1) * 0.01)
      : (Number(o.lot) || 0);
    if (!(riskUsd && riskUsd > 0) && o.entry && o.sl && effLots > 0) {
      riskUsd = Math.abs(o.entry - o.sl) * effLots * multiplier(o.symbol);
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
  return { entries, changed };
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
  const { changed } = settleJournalEntries(entries, orders, multiplier);
  if (changed) {
    saveJournal(entries);
    emitChange();
  }
  return changed;
}

/**
 * Reset the learned model: keep the decision log, but unlink orders and drop
 * settled outcomes so future orders can be learned afresh. Returns rows reset.
 */
export function resetJournalOutcomes(): number {
  const entries = loadJournal();
  let changed = 0;
  for (const e of entries) {
    if (e.outcome || e.orderId) {
      delete e.outcome;
      delete e.orderId;
      delete e.riskUsd;
      changed += 1;
    }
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
