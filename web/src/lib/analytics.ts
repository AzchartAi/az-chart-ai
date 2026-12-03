'use client';

import { useEffect, useState } from 'react';

export type SchoolKey =
  | 'Gann/Astro'
  | 'SMC'
  | 'Elliott'
  | 'Harmonics'
  | 'Price Action'
  | 'Quant / Algo'
  | 'Volume Profile'
  | 'Omni Fusion';

export interface InspectionRecord {
  probability: number;
  school: SchoolKey;
  at: number;
}

export interface TradeRecord {
  id: string;
  symbol: string;
  direction: 'long' | 'short';
  entry: number;
  sl: number;
  tp: number;
  result: 'open' | 'win' | 'loss';
  notes: string;
  date: string;
}

export interface ReplayStat {
  sessions: number;
  wins: number;
}

export interface AlertPrefs {
  confluence85: boolean;
  fakeout: boolean;
  gplProximity: boolean;
}

export interface AnalyticsState {
  inspections: InspectionRecord[];
  replay: ReplayStat;
  schools: Record<SchoolKey, number>;
  timezone: string;
  alerts: AlertPrefs;
  journal: TradeRecord[];
}

export const SCHOOL_KEYS: SchoolKey[] = [
  'Gann/Astro', 'SMC', 'Elliott', 'Harmonics', 'Price Action', 'Quant / Algo', 'Volume Profile', 'Omni Fusion',
];

const APP_LABEL = 'AZ Chart.ai';
const LEGACY_APP_LABELS = new Set(['AZ Strategy', 'AZ استراتيجي', 'AZ STRATEGY', 'GHANNAMO PRO', 'غانامو برو']);
const STORAGE_KEY = 'ghannamo-analytics-v1';
const JOURNAL_KEY = 'az-trade-journal-v1';
const WATCHLIST_POS_KEY = 'az-watchlist-pos-v1';
const CHANGED = 'ghannamo-analytics-changed';
const AUTH_CHANGED = 'ghannamo-auth-changed';
const EXCLUDED_STORAGE_KEYS = new Set([
  'ghannamo-auth-users-v1', 'ghannamo-auth-session-v1',
  'az-ai-byok-v1', 'az-cf-account-v1', 'az-ai-proxy-v1',
]);
const INCLUDED_SHARED_KEYS = new Set([JOURNAL_KEY, WATCHLIST_POS_KEY]);

function emptySchools(): Record<SchoolKey, number> {
  return {
    'Gann/Astro': 0, SMC: 0, Elliott: 0, Harmonics: 0,
    'Price Action': 0, 'Quant / Algo': 0, 'Volume Profile': 0, 'Omni Fusion': 0,
  };
}

function freshState(): AnalyticsState {
  return {
    inspections: [],
    replay: { sessions: 0, wins: 0 },
    schools: emptySchools(),
    timezone: 'Auto',
    alerts: { confluence85: true, fakeout: true, gplProximity: true },
    journal: [],
  };
}

export const DEFAULT_ANALYTICS: AnalyticsState = freshState();

function storage(): Storage | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage || null;
  } catch {
    return null;
  }
}

function isObject(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function emitChanged(): void {
  if (typeof window === 'undefined') return;
  try {
    window.dispatchEvent(new Event(CHANGED));
  } catch {
    /* non-browser environments */
  }
}

function emitAuthChanged(): void {
  if (typeof window === 'undefined') return;
  try {
    window.dispatchEvent(new Event(AUTH_CHANGED));
  } catch {
    /* non-browser environments */
  }
}

function sanitize(value: unknown): AnalyticsState {
  const next = freshState();
  if (!isObject(value)) return next;

  if (Array.isArray(value.inspections)) {
    next.inspections = value.inspections
      .filter(isObject)
      .map((row) => {
        const probability = Number(row.probability);
        const at = Number(row.at);
        const school = row.school as SchoolKey;
        if (!Number.isFinite(probability) || !Number.isFinite(at) || !SCHOOL_KEYS.includes(school)) return null;
        return {
          probability: Math.min(99, Math.max(70, probability)),
          school,
          at,
        } satisfies InspectionRecord;
      })
      .filter((row): row is InspectionRecord => row !== null)
      .slice(-50);
  }

  if (isObject(value.replay)) {
    const sessions = Number(value.replay.sessions);
    const wins = Number(value.replay.wins);
    next.replay = {
      sessions: Number.isFinite(sessions) ? Math.max(0, Math.floor(sessions)) : 0,
      wins: Number.isFinite(wins) ? Math.max(0, Math.floor(wins)) : 0,
    };
    next.replay.wins = Math.min(next.replay.wins, next.replay.sessions);
  }

  const schoolsInput = value.schools;
  if (isObject(schoolsInput)) {
    SCHOOL_KEYS.forEach((key) => {
      const count = Number(schoolsInput[key]);
      next.schools[key] = Number.isFinite(count) ? Math.max(0, Math.floor(count)) : 0;
    });
  }

  if (typeof value.timezone === 'string' && value.timezone.trim()) {
    next.timezone = value.timezone;
  }

  if (isObject(value.alerts)) {
    next.alerts = {
      confluence85: typeof value.alerts.confluence85 === 'boolean' ? value.alerts.confluence85 : true,
      fakeout: typeof value.alerts.fakeout === 'boolean' ? value.alerts.fakeout : true,
      gplProximity: typeof value.alerts.gplProximity === 'boolean' ? value.alerts.gplProximity : true,
    };
  }

  if (Array.isArray(value.journal)) {
    next.journal = value.journal.filter(isObject).map((row): TradeRecord => ({
      id: String(row.id || ''),
      symbol: String(row.symbol || '').toUpperCase(),
      direction: row.direction === 'short' ? 'short' : 'long',
      entry: Number(row.entry) || 0,
      sl: Number(row.sl) || 0,
      tp: Number(row.tp) || 0,
      result: row.result === 'win' || row.result === 'loss' ? row.result : 'open',
      notes: String(row.notes || ''),
      date: String(row.date || ''),
    })).filter((row) => row.id && row.symbol && row.entry > 0).slice(-200);
  }

  return next;
}

function commit(state: AnalyticsState): void {
  const store = storage();
  if (store) {
    try {
      store.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* storage may be full or blocked; still notify listeners */
    }
  }
  emitChanged();
}

/** Read analytics from storage. Safe during SSR and when storage is blocked. */
export function getAnalytics(): AnalyticsState {
  const store = storage();
  if (!store) return freshState();
  try {
    const raw = store.getItem(STORAGE_KEY);
    if (!raw) return freshState();
    return sanitize(JSON.parse(raw) as unknown);
  } catch {
    return freshState();
  }
}

/** React hook: re-reads analytics on local mutations and cross-tab storage events. */
export function useAnalytics(): AnalyticsState {
  const [state, setState] = useState<AnalyticsState>(() => freshState());

  useEffect(() => {
    const sync = () => setState(getAnalytics());
    sync();
    const onStorage = (event: StorageEvent) => {
      if (!event.key || event.key === STORAGE_KEY || event.key.startsWith('ghannamo-')) sync();
    };
    window.addEventListener(CHANGED, sync);
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener(CHANGED, sync);
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  return state;
}

export function recordInspection(probability: number, school: SchoolKey = 'SMC'): void {
  const state = getAnalytics();
  const numeric = Number(probability);
  const safeProbability = Number.isFinite(numeric) ? Math.min(99, Math.max(70, numeric)) : 70;
  const safeSchool = SCHOOL_KEYS.includes(school) ? school : 'SMC';
  state.inspections = [...state.inspections, { probability: safeProbability, school: safeSchool, at: Date.now() }].slice(-50);
  commit(state);
}

export function recordSchoolActivation(school: SchoolKey): void {
  const state = getAnalytics();
  const safeSchool = SCHOOL_KEYS.includes(school) ? school : 'SMC';
  state.schools[safeSchool] = (state.schools[safeSchool] || 0) + 1;
  commit(state);
}

export function recordReplaySession(win: boolean): void {
  const state = getAnalytics();
  state.replay = {
    sessions: state.replay.sessions + 1,
    wins: state.replay.wins + (win ? 1 : 0),
  };
  commit(state);
}

export function setTimezone(timezone: string): void {
  const state = getAnalytics();
  state.timezone = String(timezone || 'Auto');
  commit(state);
}

export function setAlertPref(id: keyof AlertPrefs, enabled: boolean): void {
  const state = getAnalytics();
  state.alerts[id] = Boolean(enabled);
  commit(state);
}

/** Export every workspace key except the credential and session records. */
export function exportWorkspace(): string {
  const data: Record<string, string> = {};
  const store = storage();
  if (store) {
    try {
      for (let index = 0; index < store.length; index += 1) {
        const key = store.key(index);
        if (!key || !(key.startsWith('ghannamo-') || INCLUDED_SHARED_KEYS.has(key)) || EXCLUDED_STORAGE_KEYS.has(key)) continue;
        const value = store.getItem(key);
        if (value !== null) data[key] = value;
      }
    } catch {
      /* ignore unreadable storage entries */
    }
  }
  return JSON.stringify({
    app: APP_LABEL,
    version: 1,
    exportedAt: new Date().toISOString(),
    data,
  }, null, 2);
}

/** Validate and restore an exported workspace. Never restores credentials/session. */
export function importWorkspace(json: string): boolean {
  let parsed: unknown;
  try {
    parsed = JSON.parse(json);
  } catch {
    return false;
  }
  if (!isObject(parsed)) return false;
  const app = typeof parsed.app === 'string' ? parsed.app : '';
  if ((app !== APP_LABEL && !LEGACY_APP_LABELS.has(app)) || parsed.version !== 1 || !isObject(parsed.data)) return false;

  const entries = Object.entries(parsed.data).filter(
    ([key, value]) => (key.startsWith('ghannamo-') || INCLUDED_SHARED_KEYS.has(key)) && !EXCLUDED_STORAGE_KEYS.has(key) && typeof value === 'string',
  );
  const store = storage();
  if (store) {
    try {
      entries.forEach(([key, value]) => store.setItem(key, value as string));
    } catch {
      return false;
    }
  }
  emitChanged();
  emitAuthChanged();
  return true;
}

/** Manual trade journal — never sends orders, stores only the user's own records. */
export function getTrades(): TradeRecord[] {
  return getAnalytics().journal;
}

export function saveTrades(trades: TradeRecord[]): void {
  const state = getAnalytics();
  state.journal = trades.slice(-200);
  commit(state);
  try {
    storage()?.setItem(JOURNAL_KEY, JSON.stringify(state.journal));
  } catch {
    /* storage optional */
  }
}

export function journalStats(trades: TradeRecord[]): { total: number; wins: number; losses: number; open: number; winRate: number } {
  const closed = trades.filter((row) => row.result === 'win' || row.result === 'loss');
  const wins = trades.filter((row) => row.result === 'win').length;
  return {
    total: trades.length,
    wins,
    losses: trades.filter((row) => row.result === 'loss').length,
    open: trades.filter((row) => row.result === 'open').length,
    winRate: closed.length ? Number((wins / closed.length * 100).toFixed(1)) : 0,
  };
}

/** Average inspected confluence, or null when nothing has been inspected. */
export function disciplineScore(state: AnalyticsState): number | null {
  const rows = Array.isArray(state?.inspections) ? state.inspections : [];
  if (!rows.length) return null;
  const values = rows
    .map((row) => Number(row?.probability))
    .filter((value) => Number.isFinite(value));
  if (!values.length) return null;
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

/** Most activated school, falling back to the most inspected school. */
export function topSchool(state: AnalyticsState): SchoolKey | null {
  const counts = { ...emptySchools() };
  SCHOOL_KEYS.forEach((key) => {
    const value = Number(state?.schools?.[key]);
    counts[key] = Number.isFinite(value) && value > 0 ? Math.floor(value) : 0;
  });

  let best: SchoolKey | null = null;
  let bestCount = 0;
  SCHOOL_KEYS.forEach((key) => {
    if (counts[key] > bestCount) {
      best = key;
      bestCount = counts[key];
    }
  });
  if (best) return best;

  const inspected: Record<SchoolKey, number> = emptySchools();
  (Array.isArray(state?.inspections) ? state.inspections : []).forEach((row) => {
    if (row && SCHOOL_KEYS.includes(row.school)) inspected[row.school] += 1;
  });
  SCHOOL_KEYS.forEach((key) => {
    if (inspected[key] > bestCount) {
      best = key;
      bestCount = inspected[key];
    }
  });
  return best;
}

/** Map a timezone to the current killzone. Always returns a valid session. */
export function marketSession(timezone: string): 'asia' | 'london' | 'newyork' {
  try {
    const tz = timezone === 'Auto' ? undefined : timezone;
    const formatter = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', hour12: false, timeZone: tz });
    const hourPart = formatter.formatToParts(new Date()).find((part) => part.type === 'hour')?.value ?? '';
    let hour = Number.parseInt(hourPart, 10);
    if (!Number.isFinite(hour)) {
      const match = formatter.format(new Date()).match(/^(\d{1,2})/);
      hour = match ? Number.parseInt(match[1], 10) : Number.NaN;
    }
    if (!Number.isFinite(hour)) return 'asia';
    if (hour === 24) hour = 0;
    if (hour >= 0 && hour <= 6) return 'asia';
    if (hour >= 7 && hour <= 12) return 'london';
    if (hour >= 13 && hour <= 23) return 'newyork';
    return 'asia';
  } catch {
    return 'asia';
  }
}
