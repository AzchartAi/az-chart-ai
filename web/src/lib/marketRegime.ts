/**
 * Market Regime Detection — Indicator-based (owner rule 2026-12-31).
 *
 * Classifies the market state from price bars only: ADX for trend strength,
 * ATR for volatility regime, plus a short-window direction read. Weights in
 * scoring adapt per regime (config/scoringConfig.json). No runtime imports.
 */

export type MarketRegime = 'trending' | 'mean-reverting' | 'low-vol';

export interface RegimeRead {
  regime: MarketRegime;
  adx: number;
  atrFrac: number;
  direction: 'up' | 'down' | 'flat';
  /** Confidence 0..1 of the classification (edge margin). */
  confidence: number;
}

export interface RegimeOptions {
  adxWindow?: number;
  adxTrendThreshold?: number;
  atrWindow?: number;
  atrHighFrac?: number;
  atrLowFrac?: number;
}

const DEFAULTS: Required<RegimeOptions> = {
  adxWindow: 14,
  adxTrendThreshold: 25,
  atrWindow: 14,
  atrHighFrac: 0.03,
  atrLowFrac: 0.01,
};

/** True range of one bar (needs h/l/c). */
function trueRange(prevClose: number, h: number, l: number, c: number): number {
  if (!(h >= l) || !(h > 0)) return 0;
  const a = h - l;
  const b = prevClose > 0 ? Math.abs(h - prevClose) : 0;
  const d = prevClose > 0 ? Math.abs(l - prevClose) : 0;
  return Math.max(a, b, d);
}

/** Wilder-smoothed ADX over close prices. Returns 0 when too few bars. */
export function adxOf(closes: number[], highs: number[], lows: number[], opts: RegimeOptions = {}): number {
  const o = { ...DEFAULTS, ...opts };
  const n = closes.length;
  if (n < o.adxWindow + 2) return 0;
  const tr: number[] = [];
  for (let i = 1; i < n; i++) tr.push(trueRange(closes[i - 1], highs[i], lows[i], closes[i]));
  const plusDm: number[] = [];
  const minusDm: number[] = [];
  for (let i = 1; i < n; i++) {
    const up = highs[i] - highs[i - 1];
    const dn = lows[i - 1] - lows[i];
    plusDm.push(up > dn && up > 0 ? up : 0);
    minusDm.push(dn > up && dn > 0 ? dn : 0);
  }
  const wilder = (src: number[], period: number): number[] => {
    const out: number[] = [];
    let sum = 0;
    src.slice(0, period).forEach((v) => { sum += v; });
    out.push(sum / period);
    for (let i = period; i < src.length; i++) out.push(out[out.length - 1] + (src[i] - out[out.length - 1]) / period);
    return out;
  };
  const trS = wilder(tr, o.adxWindow);
  const pdS = wilder(plusDm, o.adxWindow);
  const ndS = wilder(minusDm, o.adxWindow);
  const diLen = Math.min(trS.length, pdS.length, ndS.length);
  const dx: number[] = [];
  for (let i = 0; i < diLen; i++) {
    const trV = trS[i];
    if (!(trV > 0)) continue;
    const pdi = 100 * pdS[i] / trV;
    const ndi = 100 * ndS[i] / trV;
    const sum = pdi + ndi;
    if (!(sum > 0)) continue;
    dx.push(100 * Math.abs(pdi - ndi) / sum);
  }
  if (!dx.length) return 0;
  const adxS = wilder(dx, o.adxWindow);
  const last = adxS[adxS.length - 1];
  return Number.isFinite(last) ? Math.round(last * 10) / 10 : 0;
}

/** ATR fraction of the last close over the window. */
export function atrFracOf(closes: number[], highs: number[], lows: number[], opts: RegimeOptions = {}): number {
  const o = { ...DEFAULTS, ...opts };
  const n = closes.length;
  if (n < o.atrWindow + 2) return 0;
  const tr: number[] = [];
  for (let i = 1; i < n; i++) tr.push(trueRange(closes[i - 1], highs[i], lows[i], closes[i]));
  let sum = 0;
  tr.slice(-o.atrWindow).forEach((v) => { sum += v; });
  const atr = sum / Math.min(o.atrWindow, tr.length);
  const last = closes[closes.length - 1];
  if (!(last > 0)) return 0;
  const f = atr / last;
  return Number.isFinite(f) ? Math.round(f * 1e6) / 1e6 : 0;
}

/** Short-window direction from a fast MA slope. */
export function directionOf(closes: number[]): 'up' | 'down' | 'flat' {
  const n = closes.length;
  if (n < 6) return 'flat';
  const fast = closes.slice(-5).reduce((a, b) => a + b, 0) / 5;
  const slow = closes.slice(-10).reduce((a, b) => a + b, 0) / Math.min(10, n);
  if (!(slow > 0)) return 'flat';
  const slope = (fast - slow) / slow;
  if (slope > 0.005) return 'up';
  if (slope < -0.005) return 'down';
  return 'flat';
}

/** One classification call. bars: OHLC with v optional. */
export function detectRegime(
  bars: { c: number; h: number; l: number }[],
  opts: RegimeOptions = {},
): RegimeRead {
  const o = { ...DEFAULTS, ...opts };
  const closes = bars.map((b) => b.c);
  const highs = bars.map((b) => b.h);
  const lows = bars.map((b) => b.l);
  const adx = adxOf(closes, highs, lows, o);
  const atr = atrFracOf(closes, highs, lows, o);
  const direction = directionOf(closes);
  let regime: MarketRegime;
  let confidence = 0.5;
  if (adx >= o.adxTrendThreshold) {
    regime = 'trending';
    confidence = Math.min(0.95, 0.5 + (adx - o.adxTrendThreshold) / 100);
  } else if (atr >= o.atrHighFrac) {
    regime = 'mean-reverting';
    confidence = Math.min(0.9, 0.45 + atr * 5);
  } else {
    regime = 'low-vol';
    confidence = Math.min(0.85, 0.4 + (1 - atr / o.atrHighFrac) * 0.5);
  }
  return { regime, adx: Math.round(adx * 10) / 10, atrFrac: atr, direction, confidence: Math.round(confidence * 100) / 100 };
}
