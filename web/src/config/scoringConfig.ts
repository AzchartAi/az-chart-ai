/**
 * Single source of truth for the hybrid scoring engine (owner 2026-12-31).
 *
 * Every threshold, indicator weight, per-regime weight and per-asset profile
 * lives here — edit this one file to retune the bot. The 12 dimensions are
 * always present; the engine blends the regime vector (60%) with the asset
 * profile vector (40%) and normalizes the active weights to a 100 total, so
 * partial edits stay safe. This is a .ts config (not .json) so the same file
 * runs under Next and plain node tests.
 */

export type RegimeKey = 'trending' | 'mean-reverting' | 'low-vol';
export type AssetKey = 'crypto' | 'forex' | 'stocks';

/** The 12 scored dimensions — keep keys in sync with hybridScoring DIMENSIONS. */
export const SCORE_DIMENSIONS = [
  'rsi', 'adx', 'atr', 'volume', 'rrRatio', 'maAlign',
  'macd', 'stoch', 'bbPos', 'volConfirm', 'liquidity', 'regimeFit',
] as const;
export type ScoreDimension = (typeof SCORE_DIMENSIONS)[number];

export type WeightVector = Record<ScoreDimension, number>;

export interface ScoringConfig {
  version: string;
  hardRisk: {
    minRR: number;
    maxStopDistFracOfNotional: number;
    requireStopLoss: boolean;
  };
  scoring: {
    thresholds: { autoExecute: number; reviewMin: number; rejectBelow: number };
    indicatorParams: {
      rsi: { overbought: number; oversold: number; window: number };
      adx: { trendingThreshold: number; window: number };
      atr: { highVolFrac: number; lowVolFrac: number; window: number };
      volume: { trendLookback: number };
      rrRatio: { minRR: number };
    };
    weightsPerRegime: Record<RegimeKey, WeightVector>;
    assetProfiles: Record<AssetKey, WeightVector>;
  };
}

const V = (v: WeightVector): WeightVector => v;

export const scoringConfig: ScoringConfig = {
  version: '1.1.0',
  hardRisk: {
    minRR: 1.5,
    maxStopDistFracOfNotional: 0.25,
    requireStopLoss: true,
  },
  scoring: {
    thresholds: { autoExecute: 80, reviewMin: 60, rejectBelow: 60 },
    indicatorParams: {
      rsi: { overbought: 70, oversold: 30, window: 14 },
      adx: { trendingThreshold: 25, window: 14 },
      atr: { highVolFrac: 0.03, lowVolFrac: 0.01, window: 14 },
      volume: { trendLookback: 10 },
      rrRatio: { minRR: 1.5 },
    },
    // Trending: trust trend strength, alignment and regime fit.
    weightsPerRegime: {
      trending: V({
        rsi: 8, adx: 18, atr: 8, volume: 8, rrRatio: 12, maAlign: 14,
        macd: 10, stoch: 4, bbPos: 3, volConfirm: 7, liquidity: 3, regimeFit: 5,
      }),
      // Range / mean-reversion: trust oscillators and stretched price.
      'mean-reverting': V({
        rsi: 16, adx: 4, atr: 10, volume: 8, rrRatio: 12, maAlign: 5,
        macd: 5, stoch: 14, bbPos: 12, volConfirm: 6, liquidity: 3, regimeFit: 5,
      }),
      // Quiet markets: trust volatility/volume structure, keep risk central.
      'low-vol': V({
        rsi: 8, adx: 4, atr: 16, volume: 14, rrRatio: 14, maAlign: 8,
        macd: 6, stoch: 6, bbPos: 6, volConfirm: 8, liquidity: 5, regimeFit: 5,
      }),
    },
    // Asset profiles: crypto momentum/volume heavy; forex trend/risk heavy;
    // stocks volume/liquidity heavy.
    assetProfiles: {
      crypto: V({
        rsi: 10, adx: 14, atr: 12, volume: 12, rrRatio: 12, maAlign: 10,
        macd: 8, stoch: 6, bbPos: 5, volConfirm: 8, liquidity: 3, regimeFit: 0,
      }),
      forex: V({
        rsi: 8, adx: 16, atr: 8, volume: 6, rrRatio: 16, maAlign: 14,
        macd: 10, stoch: 6, bbPos: 4, volConfirm: 5, liquidity: 7, regimeFit: 0,
      }),
      stocks: V({
        rsi: 8, adx: 12, atr: 8, volume: 16, rrRatio: 12, maAlign: 10,
        macd: 8, stoch: 6, bbPos: 5, volConfirm: 10, liquidity: 5, regimeFit: 0,
      }),
    },
  },
};

export default scoringConfig;
