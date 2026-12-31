/**
 * Single source of truth for chart timeframes (owner 2026-12-31).
 *
 * Before this file the frame lists were duplicated and had drifted:
 * data.ts had 13 ids, TopBar had 12, MobileToolbar had 8, WheelPicker used the
 * data list, and each countdown owned its own seconds map. This module owns:
 *   - the canonical frame ids + Binance interval mapping,
 *   - the curated subsets each surface intentionally shows,
 *   - frame duration in seconds (with case-correct m/M handling),
 *   - normalization of display aliases (`1H`, `1d`, …) to the app frame id.
 *
 * The app's frame-id convention is preserved exactly: intraday ids are
 * lowercase (`15m`, `1h`, `4h`) while day+ ids are uppercase (`1D`, `1W`,
 * `1M`). Note the case-sensitive pair `1m` = 1 minute vs `1M` = 1 month.
 */

/** Canonical ordered frame ids the data layer understands (13). */
export const ALL_TIMEFRAMES = [
  '1m', '5m', '15m', '30m', '1h', '2h', '4h', '6h', '12h', '1D', '3D', '1W', '1M',
] as const;

export type TimeframeId = (typeof ALL_TIMEFRAMES)[number];

/** App frame id -> Binance kline interval. */
export const TIMEFRAME_INTERVAL: Record<string, string> = {
  '1m': '1m', '5m': '5m', '15m': '15m', '30m': '30m', '1h': '1h', '2h': '2h', '4h': '4h',
  '6h': '6h', '12h': '12h', '1D': '1d', '3D': '3d', '1W': '1w', '1M': '1M',
};

/** Desktop TopBar quick frame row (intentionally excludes the 1-month frame). */
export const TOPBAR_FRAMES: readonly string[] = [
  '1m', '5m', '15m', '30m', '1h', '2h', '4h', '6h', '12h', '1D', '3D', '1W',
];

/** Mobile compact toolbar (the frames phone traders actually use). */
export const MOBILE_FRAMES: readonly string[] = [
  '1m', '5m', '15m', '30m', '1h', '4h', '1D', '1W',
];

/** Rotary wheel picker shows the full canonical set. */
export const WHEEL_FRAMES: readonly string[] = ALL_TIMEFRAMES;

/** Frame duration in seconds, including display aliases. */
export const FRAME_SECONDS: Record<string, number> = {
  '1m': 60,
  '5m': 300,
  '15m': 900,
  '30m': 1800,
  '1h': 3600,
  '1H': 3600,
  '2h': 7200,
  '4h': 14400,
  '4H': 14400,
  '6h': 21600,
  '12h': 43200,
  '1D': 86400,
  '1d': 86400,
  '3D': 259200,
  '3d': 259200,
  '1W': 604800,
  '1w': 604800,
  '1M': 2592000,
};

/** Duration of a frame id in seconds; falls back to 1h for unknown values. */
export function frameSeconds(frame: string | undefined | null): number {
  if (!frame) return 3600;
  return FRAME_SECONDS[frame]
    ?? FRAME_SECONDS[frame.toLowerCase()]
    ?? 3600;
}

/**
 * Normalize a display/alias frame to the canonical app id.
 * `1H`/`1h` -> `1h`, `4H` -> `4h`, `1d` -> `1D`, `1w` -> `1W`; the month
 * token `1M` is preserved (uppercase M) and never confused with `1m`.
 */
export function normalizeFrameId(raw: string | undefined | null): string {
  if (!raw) return '4h';
  const f = String(raw).trim();
  if ((ALL_TIMEFRAMES as readonly string[]).includes(f)) return f;
  const upper = f.toUpperCase();
  if (upper === '1M' && f.includes('M') && !f.includes('m')) return '1M';
  switch (upper) {
    case '1H': return '1h';
    case '2H': return '2h';
    case '4H': return '4h';
    case '6H': return '6h';
    case '12H': return '12h';
    case '1D': return '1D';
    case '3D': return '3D';
    case '1W': return '1W';
    default:
      // Lowercase intraday forms (15m, 30m, …) are already canonical.
      if ((ALL_TIMEFRAMES as readonly string[]).includes(f.toLowerCase())) return f.toLowerCase();
      return '4h';
  }
}

/** Binance interval for an app frame id, normalized first. */
export function binanceInterval(frame: string): string {
  const id = normalizeFrameId(frame);
  return TIMEFRAME_INTERVAL[id] ?? TIMEFRAME_INTERVAL[frame] ?? '4h';
}
