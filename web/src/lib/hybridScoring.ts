/**
 * Hybrid scoring engine (owner rule 2026-12-31).
 *
 * Two layers: HardRiskGate refuses broken signals outright; AdaptiveSoft
 * scores a surviving signal 0..100 across weighted indicator dimensions.
 * Thresholds (80 auto / 60-79 review / <60 reject) and all weights live in
 * config/scoringConfig.json — one file, hot-editable, never hardcoded.
 * Pure module: no runtime imports, node type-stripping friendly.
 */
import { scoringConfig as CFG } from '../config/scoringConfig.ts';
import { detectRegime, adxOf, atrFracOf, directionOf, type MarketRegime } from './marketRegime.ts';

export type ScoringDecision = 'auto' | 'review' | 'reject';
export type AssetProfile = 'crypto' | 'forex' | 'stocks';

export interface ScoringSignal {
  symbol: string;
  assetClass: AssetProfile;
  direction: 'long' | 'short';
  entry: number;
  sl: number;
  tp1: number;
  frame?: string;
  strategyId?: string;
  /** Price bars for indicator calc: OHLC (+v). */
  bars?: { c: number; h: number; l: number; v?: number }[];
  /** Precomputed RSI when available (0..100). */
  rsi?: number;
}

export interface DimensionScore {
  dimension: string;
  weight: number;
  score: number;
  contribution: number;
}

export interface ScoringResult {
  score: number;
  decision: ScoringDecision;
  regime: MarketRegime;
  regimeAdx: number;
  regimeAtr: number;
  breakdown: DimensionScore[];
  reasons: string[];
  /** Named factors that pushed the score (journal feed). */
  contributing: string[];
}

const PROFILES: AssetProfile[] = ['crypto', 'forex', 'stocks'];

function profileOf(asset: AssetProfile): Record<string, number> {
  return CFG.scoring.assetProfiles[asset] ?? CFG.scoring.assetProfiles.crypto;
}

function regimeWeights(regime: MarketRegime): Record<string, number> {
  return CFG.scoring.weightsPerRegime[regime] ?? CFG.scoring.weightsPerRegime.trending;
}

function thresholds(): { autoExecute: number; reviewMin: number; rejectBelow: number } {
  const t = CFG.scoring.thresholds;
  return {
    autoExecute: Number(t.autoExecute) || 80,
    reviewMin: Number(t.reviewMin) || 60,
    rejectBelow: Number(t.rejectBelow) || 60,
  };
}

function clamp01(v: number): number { return Math.max(0, Math.min(1, v)); }

// --- indicator helpers (bars-based) ----------------------------------------

function rsiOf(closes: number[], window = 14): number {
  if (closes.length < window + 1) return 50;
  let gains = 0; let losses = 0;
  for (let i = closes.length - window; i < closes.length - 1; i++) {
    const d = closes[i + 1] - closes[i];
    if (d > 0) gains += d; else losses += -d;
  }
  if (gains + losses === 0) return 50;
  const rs = gains / losses;
  return Math.round(100 - 100 / (1 + rs));
}

function stochOf(closes: number[], highs: number[], lows: number[], window = 14): number {
  const n = closes.length;
  if (n < window) return 50;
  const last = closes[n - 1];
  const lo = Math.min(...lows.slice(-window));
  const hi = Math.max(...highs.slice(-window));
  if (hi === lo) return 50;
  return Math.round(((last - lo) / (hi - lo)) * 100);
}

function bbPosition(closes: number[], window = 20): number {
  const n = closes.length;
  if (n < window) return 50;
  const slice = closes.slice(-window);
  const last = closes[n - 1];
  const mean = slice.reduce((a, b) => a + b, 0) / slice.length;
  const sd = Math.sqrt(slice.reduce((acc, v) => acc + (v - mean) * (v - mean), 0) / slice.length) || 1;
  const z = (last - mean) / sd;
  return Math.round(Math.max(0, Math.min(100, 50 + z * 25)));
}

/** MACD histogram sign/strength as a -1..1 number (positive = bullish).
 *  Scaled by ATR so the reading is comparable across symbols/timeframes. */
function macdHist(closes: number[], atrAbs: number): number {
  if (closes.length < 26) return 0;
  const emaSeries = (period: number): number[] => {
    const k = 2 / (period + 1);
    const out: number[] = [closes[0]];
    for (let i = 1; i < closes.length; i++) out.push(closes[i] * k + out[i - 1] * (1 - k));
    return out;
  };
  const e12 = emaSeries(12);
  const e26 = emaSeries(26);
  const difSeries = closes.map((_, i) => e12[i] - e26[i]);
  const k9 = 2 / 10;
  let signal = difSeries[0];
  for (let i = 1; i < difSeries.length; i++) signal = difSeries[i] * k9 + signal * (1 - k9);
  const hist = difSeries[difSeries.length - 1] - signal;
  const scale = Math.max(1e-9, atrAbs * 0.6);
  return Math.max(-1, Math.min(1, hist / scale));
}

function volumeTrend(volumes: number[], lookback = 10): number {
  if (!volumes.length) return 50;
  const last = volumes.slice(-lookback);
  const mean = last.reduce((a, b) => a + b, 0) / last.length;
  const prev = volumes.slice(-lookback * 2, -lookback).reduce((a, b) => a + b, 0) / Math.max(1, volumes.slice(-lookback * 2, -lookback).length);
  if (!(prev > 0)) return 50;
  const ratio = mean / prev;
  return Math.round(Math.max(0, Math.min(100, 50 + (ratio - 1) * 50)));
}

/** Graded volume confirmation: expansion in the bar's direction supports it;
 *  steady volume is neutral, only clear divergence is penalized. */
function volConfirm(volumes: number[], closes: number[]): number {
  if (!volumes.length || closes.length < 3) return 55;
  const up = closes[closes.length - 1] >= closes[closes.length - 2];
  const vLast = volumes[volumes.length - 1] || 0;
  const vAvg = volumes.slice(-10, -1).reduce((a, b) => a + b, 0) / Math.max(1, Math.min(9, volumes.length - 1));
  if (!(vAvg > 0)) return 55;
  const ratio = vLast / vAvg;
  if (up) return ratio >= 1.5 ? 88 : ratio >= 1.1 ? 74 : ratio >= 0.8 ? 58 : 44;
  return ratio >= 1.5 ? 40 : ratio >= 1.1 ? 50 : 60;
}

// --- dimension scorers ------------------------------------------------------

interface DimCtx {
  closes: number[]; highs: number[]; lows: number[]; vols: number[];
  rsi: number; stoch: number; bb: number; macdH: number; volT: number; volC: number;
  rr: number; adx: number; atr: number; stopDist: number;
  direction: 'up' | 'down' | 'flat'; regime: MarketRegime;
  signal: ScoringSignal; asset: AssetProfile;
}

const isLong = (ctx: DimCtx): boolean => ctx.signal.direction === 'long';
/** 1 when the trade side agrees with the short-window direction, 0.45 flat, 0.2 against. */
function sideAlignment(ctx: DimCtx): number {
  if (ctx.direction === 'flat') return 0.45;
  const up = ctx.direction === 'up';
  const long = isLong(ctx);
  return long === up ? 1 : 0.2;
}

/** RSI as momentum support: healthy trend zone (50-72) supports the side. */
function dimRsi(ctx: DimCtx): number {
  const r = ctx.rsi;
  const long = isLong(ctx);
  if (ctx.regime === 'mean-reverting') {
    // Fade extremes.
    if (long) return r <= 30 ? 88 : r >= 72 ? 28 : 55;
    return r >= 70 ? 88 : r <= 28 ? 28 : 55;
  }
  // Trending / low-vol: momentum alignment — strong trends can hold hot RSI.
  if (long) return r >= 50 && r <= 82 ? 86 : r > 82 ? 72 : r >= 40 ? 52 : 34;
  return r <= 50 && r >= 18 ? 86 : r < 18 ? 72 : r <= 60 ? 52 : 34;
}
function dimAdx(ctx: DimCtx): number {
  const a = ctx.adx;
  const strength = a >= 30 ? 92 : a >= 25 ? 82 : a >= 20 ? 62 : a >= 15 ? 42 : 25;
  // Strong ADX confirms a trend — but only for a trade on the trend's side.
  return Math.round(strength * (0.35 + 0.65 * sideAlignment(ctx)));
}
/**
 * Stop-distance vs ATR fit (timeframe-invariant): a structural stop should sit
 * ~1-2.5× ATR away — beyond noise but not so far that R:R suffers.
 */
function dimAtr(ctx: DimCtx): number {
  const atrAbs = ctx.atr * ctx.signal.entry;
  if (!(atrAbs > 0)) return 55;
  const ratio = ctx.stopDist / atrAbs;
  if (ratio >= 1 && ratio <= 2.5) return 88;
  if (ratio > 2.5 && ratio <= 4) return 66;
  if (ratio >= 0.6 && ratio < 1) return 62;
  if (ratio < 0.6) return 34; // stop inside noise → likely hunted
  return 48; // very wide stop
}
function dimVolume(ctx: DimCtx): number { return ctx.volT; }
function dimRr(ctx: DimCtx): number {
  const r = ctx.rr;
  if (r >= 3) return 95; if (r >= 2.2) return 85; if (r >= 1.5) return 66; return 12;
}
function dimMaAlign(ctx: DimCtx): number {
  const d = ctx.direction;
  const long = isLong(ctx);
  if (long && d === 'up') return 88;
  if (!long && d === 'down') return 88;
  if (d === 'flat') return 52;
  return 26;
}
function dimMacd(ctx: DimCtx): number {
  const h = ctx.macdH; // -1..1 bullish
  const aligned = isLong(ctx) ? h : -h;
  return Math.round(50 + aligned * 45);
}
function dimStoch(ctx: DimCtx): number {
  const s = ctx.stoch;
  const long = isLong(ctx);
  if (ctx.regime === 'mean-reverting') {
    if (long) return s <= 20 ? 88 : s >= 82 ? 26 : 55;
    return s >= 80 ? 88 : s <= 18 ? 26 : 55;
  }
  // Trend: crossing out of the mid zone in the trade direction is healthy;
  // strong trends can stay pinned at the extreme without being "over".
  if (long) return s >= 50 && s <= 95 ? 82 : s > 95 ? 70 : 42;
  return s <= 50 && s >= 5 ? 82 : s < 5 ? 70 : 42;
}
/** Bollinger position: 0 lower band .. 100 upper band; room-to-run scoring. */
function dimBb(ctx: DimCtx): number {
  const b = ctx.bb;
  const long = isLong(ctx);
  if (ctx.regime === 'mean-reverting') {
    if (long) return b <= 25 ? 85 : b >= 85 ? 30 : 55;
    return b >= 75 ? 85 : b <= 15 ? 30 : 55;
  }
  // Trend continuation: riding the band is strength, not exhaustion.
  if (long) return b >= 45 && b <= 95 ? 84 : b > 95 ? 70 : 46;
  return b <= 55 && b >= 5 ? 84 : b < 5 ? 70 : 46;
}
function dimVolConfirm(ctx: DimCtx): number {
  // Trade-aware: an expanding-volume bar in the trade's direction confirms;
  // expansion against the trade warns. Steady volume stays neutral.
  const n = ctx.closes.length;
  if (n < 3 || !ctx.vols.length) return 55;
  const barUp = ctx.closes[n - 1] >= ctx.closes[n - 2];
  const agrees = isLong(ctx) ? barUp : !barUp;
  const vLast = ctx.vols[ctx.vols.length - 1] || 0;
  const vAvg = ctx.vols.slice(-10, -1).reduce((a, b) => a + b, 0) / Math.max(1, Math.min(9, ctx.vols.length - 1));
  const ratio = vAvg > 0 ? vLast / vAvg : 1;
  const expansion = ratio >= 1.5 ? 1 : ratio >= 1.1 ? 0.6 : ratio >= 0.8 ? 0.2 : -0.4;
  return Math.round(Math.max(20, Math.min(92, 55 + (agrees ? 1 : -1) * expansion * 35)));
}
function dimLiquidity(ctx: DimCtx): number {
  // Crypto perps / indices are liquid; metals/forex majors too. Keep a mild
  // asset-based baseline; the hard gate already blocks unusable levels.
  return ctx.asset === 'crypto' ? 72 : ctx.asset === 'forex' ? 78 : 68;
}
function dimRegimeFit(ctx: DimCtx): number {
  const long = isLong(ctx);
  const up = ctx.direction === 'up';
  const aligned = long === up;
  if (ctx.regime === 'trending') return aligned ? 95 : 22;
  if (ctx.regime === 'mean-reverting') return aligned ? 55 : 72;
  return 52;
}

const DIMENSIONS: { key: string; fn: (ctx: DimCtx) => number }[] = [
  { key: 'rsi', fn: dimRsi },
  { key: 'adx', fn: dimAdx },
  { key: 'atr', fn: dimAtr },
  { key: 'volume', fn: dimVolume },
  { key: 'rrRatio', fn: dimRr },
  { key: 'maAlign', fn: dimMaAlign },
  { key: 'macd', fn: dimMacd },
  { key: 'stoch', fn: dimStoch },
  { key: 'bbPos', fn: dimBb },
  { key: 'volConfirm', fn: dimVolConfirm },
  { key: 'liquidity', fn: dimLiquidity },
  { key: 'regimeFit', fn: dimRegimeFit },
];

// --- entry point ------------------------------------------------------------

export function scoreTrade(signal: ScoringSignal): ScoringResult {
  const asset = PROFILES.includes(signal.assetClass) ? signal.assetClass : 'crypto';
  const bars = signal.bars || [];
  const closes = bars.map((b) => b.c);
  const highs = bars.map((b) => b.h);
  const lows = bars.map((b) => b.l);
  const vols = bars.map((b) => (typeof b.v === 'number' ? b.v : 0));
  const adx = adxOf(closes, highs, lows);
  const atr = atrFracOf(closes, highs, lows);
  const direction = directionOf(closes);
  const regimeRead = detectRegime(bars);
  const regime: MarketRegime = regimeRead.regime;
  const rsiRaw = typeof signal.rsi === 'number' ? signal.rsi : rsiOf(closes);
  const rr = Math.abs(signal.tp1 - signal.entry) / Math.abs(signal.entry - signal.sl);
  const ctx: DimCtx = {
    closes, highs, lows, vols,
    rsi: rsiRaw, stoch: stochOf(closes, highs, lows),
    bb: bbPosition(closes), macdH: macdHist(closes, atr * signal.entry),
    volT: volumeTrend(vols), volC: volConfirm(vols, closes),
    rr, adx, atr, stopDist: Math.abs(signal.entry - signal.sl), direction, regime, signal, asset,
  };
  // weights: regime vector (60%) blended with the asset profile (40%), then
  // normalized to a 100 total across all 12 dimensions.
  const base = regimeWeights(regime);
  const prof = profileOf(asset);
  const raw: Record<string, number> = {};
  for (const d of DIMENSIONS) {
    const w = Number(base[d.key]) || 0;
    const pw = Number(prof[d.key]) || 0;
    raw[d.key] = w * 0.6 + pw * 0.4;
  }
  const total = Object.values(raw).reduce((a, b) => a + b, 0) || 1;
  const weights: Record<string, number> = {};
  for (const k of Object.keys(raw)) weights[k] = raw[k] / total * 100;
  const breakdown: DimensionScore[] = [];
  let score = 0;
  const contributing: string[] = [];
  for (const d of DIMENSIONS) {
    const w = weights[d.key] || 0;
    if (w <= 0) continue;
    const s = Math.max(0, Math.min(100, d.fn(ctx)));
    const contribution = Math.round((w / 100) * s * 100) / 100;
    breakdown.push({ dimension: d.key, weight: Math.round(w * 100) / 100, score: s, contribution });
    score += (w / 100) * s;
    if (s >= 75) contributing.push(d.key);
  }
  const finalScore = Math.round(Math.max(0, Math.min(100, score)) * 10) / 10;
  const th = thresholds();
  let decision: ScoringDecision = finalScore >= th.autoExecute ? 'auto'
    : finalScore >= th.reviewMin ? 'review' : 'reject';
  const reasons: string[] = [];
  if (finalScore >= th.autoExecute) reasons.push('SCORE_ABOVE_AUTO');
  else if (finalScore >= th.reviewMin) reasons.push('SCORE_REVIEW');
  else reasons.push('SCORE_REJECT');
  if (rr < 1.5) reasons.push('RR_LT_1_5');
  if (Math.abs(signal.entry - signal.sl) / signal.entry > 0.25) reasons.push('STOP_TOO_WIDE');
  return {
    score: finalScore,
    decision,
    regime,
    regimeAdx: regimeRead.adx,
    regimeAtr: regimeRead.atrFrac,
    breakdown,
    reasons,
    contributing,
  };
}

/** Hard gate complement: the structural rules every signal must pass. */
export function hardRiskGate(signal: ScoringSignal): { ok: boolean; reason: string } {
  const risk = Math.abs(signal.entry - signal.sl);
  const reward = Math.abs(signal.tp1 - signal.entry);
  const valid = signal.direction === 'long'
    ? (signal.sl < signal.entry && signal.tp1 > signal.entry)
    : (signal.sl > signal.entry && signal.tp1 < signal.entry);
  if (!(signal.entry > 0) || !valid || !(risk > 0) || !(reward > 0)) return { ok: false, reason: 'BAD_LEVELS' };
  if (reward / risk < (CFG?.hardRisk?.minRR ?? 1.5)) return { ok: false, reason: 'RR_LT_1_5' };
  if (risk / signal.entry > (CFG?.hardRisk?.maxStopDistFracOfNotional ?? 0.25)) return { ok: false, reason: 'STOP_TOO_WIDE' };
  return { ok: true, reason: 'OK' };
}

export function decisionLabel(d: ScoringDecision): string {
  return d === 'auto' ? 'auto' : d === 'review' ? 'review' : 'reject';
}
