/**
 * Local alert log (browser-only): every AI/GPL toast that fires is also
 * recorded here so it can be reviewed later from the bell panel. Stored in
 * localStorage on this device only — nothing leaves the browser.
 */

export interface AlertLogEntry {
  id: string;
  /** Dedup key: kind|symbol|frame|setup identity. */
  key: string;
  time: number;
  /** Demo/market key used by the terminal (e.g. "btc"). */
  symbol: string;
  code: string;
  frame: string;
  percent: number;
  kind: 'ai' | 'astro';
  text: string;
  read: boolean;
}

export const ALERT_LOG_KEY = 'az-alerts-log-v1';
export const ALERT_LOG_LIMIT = 50;

export function loadAlertLog(): AlertLogEntry[] {
  try {
    const raw = window.localStorage.getItem(ALERT_LOG_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((e): e is AlertLogEntry => Boolean(e) && typeof e === 'object' && typeof (e as AlertLogEntry).key === 'string')
      .slice(0, ALERT_LOG_LIMIT);
  } catch {
    return [];
  }
}

export function saveAlertLog(entries: AlertLogEntry[]): void {
  try {
    window.localStorage.setItem(ALERT_LOG_KEY, JSON.stringify(entries.slice(0, ALERT_LOG_LIMIT)));
  } catch { /* storage optional */ }
}
