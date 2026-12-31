/**
 * Enhanced decision journal (owner rule 2026-12-31).
 *
 * Records every factory/batch proposal decision with the scoring breakdown:
 * final score, regime, named reasons, contributing dimensions, levels, and
 * later the realized outcome of the order it produced. localStorage-guarded,
 * emitted on 'az:decision-journal' so panels + floating card stay in sync.
 */
export interface JournalEntry {
  id: string;
  at: number;
  /** Stable signal id used to dedupe across the two panel mounts + rescans. */
  dedupeKey?: string;
  symbol: string;
  frame?: string;
  strategyId?: string;
  direction: 'long' | 'short';
  entry: number;
  sl: number;
  tp1: number;
  score: number;
  decision: 'auto' | 'review' | 'reject';
  regime: string;
  reasons: string[];
  contributing: string[];
  outcome?: { pnl: number; closedAt: number } | null;
}

const KEY = 'az-decision-journal-v1';
const LIMIT = 200;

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
  if (typeof window !== 'undefined') {
    try { window.dispatchEvent(new CustomEvent('az:decision-journal')); } catch { /* optional */ }
  }
  return full;
}

/** Attach realized pnl to an entry once its order closes. */
export function settleJournal(orderId: string, pnl: number): boolean {
  const entries = loadJournal();
  const hit = entries.find((e) => e.id === orderId);
  if (!hit || hit.outcome) return false;
  hit.outcome = { pnl, closedAt: Date.now() };
  saveJournal(entries);
  if (typeof window !== 'undefined') {
    try { window.dispatchEvent(new CustomEvent('az:decision-journal')); } catch { /* optional */ }
  }
  return true;
}

export function journalStats(entries: JournalEntry[]): { auto: number; review: number; reject: number; meanScore: number } {
  const auto = entries.filter((e) => e.decision === 'auto').length;
  const review = entries.filter((e) => e.decision === 'review').length;
  const reject = entries.filter((e) => e.decision === 'reject').length;
  const scores = entries.map((e) => e.score).filter((s) => Number.isFinite(s));
  const meanScore = scores.length ? Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 10) / 10 : 0;
  return { auto, review, reject, meanScore };
}
