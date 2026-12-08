import type { Bar } from './gann';
import type { Swing } from './smc';

export type HarmonicName =
  | 'Gartley' | 'Bat' | 'Butterfly' | 'Crab' | 'Deep Crab' | 'Cypher' | 'Shark' | 'AB=CD'
  | 'Alt Bat' | 'Pig 223' | 'Deep Gartley' | 'Fibonacci' | '102%' | 'Safety' | 'White Swan' | 'Black Swan';

export const HARMONIC_PATTERN_NAMES: HarmonicName[] = [
  'Gartley', 'Bat', 'Butterfly', 'Crab', 'Deep Crab', 'Cypher', 'Shark', 'AB=CD',
  'Alt Bat', 'Pig 223', 'Deep Gartley', 'Fibonacci', '102%', 'Safety', 'White Swan', 'Black Swan',
];

export interface HarmonicPoint { index: number; price: number }

export interface HarmonicPattern {
  id: string;
  name: HarmonicName;
  direction: 'bull' | 'bear';
  points: { X: HarmonicPoint; A: HarmonicPoint; B: HarmonicPoint; C: HarmonicPoint; D: HarmonicPoint };
  prz: { low: number; high: number };
  /** Auto risk management levels derived from the projected D leg. */
  tp1: number;
  tp2: number;
  sl: number;
  /** Nested swing stride: 1 = primary scale, 2 = multi-scale/nested. */
  scale: 1 | 2;
  ratios: Record<string, number>;
  /** Geometric fidelity 1-99 from mean capped ratio error (no 50 floor). */
  score: number;
  passCount: number;
  checkCount: number;
  avgErrorPct: number;
  tier: 'A' | 'B' | 'C';
  completed: boolean;
}

export interface HarmonicResult { patterns: HarmonicPattern[] }

export interface HarmonicConfig {
  enabled: boolean;
  tolerancePct: number;
  maxPatterns: number;
  showPrz: boolean;
  /** Scan from the first swing instead of the recent window (archive/Khulio). */
  fullHistory?: boolean;
  patterns: Record<HarmonicName, boolean>;
}

function defaultPatternFlags(): Record<HarmonicName, boolean> {
  return {
    Gartley: true, Bat: true, Butterfly: true, Crab: true,
    'Deep Crab': true, Cypher: true, Shark: true, 'AB=CD': true,
    'Alt Bat': true, 'Pig 223': true, 'Deep Gartley': true, Fibonacci: true,
    '102%': true, Safety: true, 'White Swan': true, 'Black Swan': true,
  };
}

export const DEFAULT_HARMONIC: HarmonicConfig = {
  enabled: true,
  tolerancePct: 5,
  maxPatterns: 12,
  showPrz: true,
  patterns: defaultPatternFlags(),
};

function asRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  return value as Record<string, unknown>;
}

function finiteNumber(value: unknown, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function boolValue(value: unknown, fallback: boolean): boolean {
  return typeof value === 'boolean' ? value : fallback;
}

export function migrateHarmonicConfig(raw: any): HarmonicConfig {
  try {
    const source = asRecord(raw) ?? {};
    const rawPatterns = asRecord(source.patterns) ?? {};
    const patterns = defaultPatternFlags();
    for (const name of HARMONIC_PATTERN_NAMES) {
      patterns[name] = boolValue(rawPatterns[name], DEFAULT_HARMONIC.patterns[name]);
    }
    const fullHistory = boolValue(source.fullHistory, DEFAULT_HARMONIC.fullHistory ?? false);
    return {
      enabled: boolValue(source.enabled, DEFAULT_HARMONIC.enabled),
      tolerancePct: clamp(finiteNumber(source.tolerancePct, DEFAULT_HARMONIC.tolerancePct), 0.05, 5),
      maxPatterns: Math.round(clamp(finiteNumber(source.maxPatterns, DEFAULT_HARMONIC.maxPatterns), 1, fullHistory ? 10000 : 50)),
      showPrz: boolValue(source.showPrz, DEFAULT_HARMONIC.showPrz),
      fullHistory,
      patterns,
    };
  } catch {
    return { ...DEFAULT_HARMONIC, patterns: defaultPatternFlags() };
  }
}

type CheckKey = 'XAB' | 'ABC' | 'BCD' | 'XAD' | 'AB' | 'BC' | 'CD' | 'XD';

interface HarmonicSpec {
  name: HarmonicName;
  checks: { key: CheckKey; values: number[] }[];
  projection: number;
}

// Canonical harmonic ratios with the commonly accepted alternates.
const PATTERNS: HarmonicSpec[] = [
  { name: 'Gartley', projection: 1.618, checks: [
    { key: 'XAB', values: [0.618, 0.786] },
    { key: 'ABC', values: [0.382, 0.886] },
    { key: 'BCD', values: [1.618, 2.0] },
    { key: 'XAD', values: [0.786, 1.272] },
  ] },
  { name: 'Bat', projection: 1.618, checks: [
    { key: 'XAB', values: [0.382, 0.5] },
    { key: 'ABC', values: [0.382, 0.886] },
    { key: 'BCD', values: [1.618, 2.0] },
    { key: 'XAD', values: [0.886, 0.382] },
  ] },
  { name: 'Butterfly', projection: 1.618, checks: [
    { key: 'XAB', values: [0.786, 0.618] },
    { key: 'ABC', values: [0.382, 0.886] },
    { key: 'BCD', values: [1.618, 2.0] },
    { key: 'XAD', values: [1.272, 1.618] },
  ] },
  { name: 'Crab', projection: 2.618, checks: [
    { key: 'XAB', values: [0.382, 0.5] },
    { key: 'ABC', values: [0.382, 0.886] },
    { key: 'BCD', values: [2.618, 2.24] },
    { key: 'XAD', values: [1.618, 1.272] },
  ] },
  { name: 'Deep Crab', projection: 2.0, checks: [
    { key: 'XAB', values: [0.382, 0.45] },
    { key: 'ABC', values: [0.382, 0.886] },
    { key: 'BCD', values: [2.0, 2.618] },
    { key: 'XAD', values: [1.618, 1.272] },
  ] },
  { name: 'Cypher', projection: 1.327, checks: [
    { key: 'XAB', values: [0.382, 0.5] },
    { key: 'BC', values: [0.382, 0.618] },
    { key: 'CD', values: [1.327, 2.0] },
    { key: 'XD', values: [0.786, 1.0] },
  ] },
  { name: 'Shark', projection: 1.618, checks: [
    { key: 'XAB', values: [0.382, 0.5] },
    { key: 'ABC', values: [1.13, 1.272] },
    { key: 'BCD', values: [1.618, 2.0] },
    { key: 'XD', values: [1.13, 1.618] },
  ] },
  { name: 'AB=CD', projection: 1.0, checks: [
    { key: 'AB', values: [1.0, 0.786] },
    { key: 'BC', values: [0.5, 0.618] },
    { key: 'CD', values: [1.0, 1.618] },
    { key: 'XD', values: [0.786, 1.0] },
  ] },
  { name: 'Alt Bat', projection: 1.618, checks: [
    { key: 'XAB', values: [0.382, 0.5] },
    { key: 'ABC', values: [0.382, 0.886] },
    { key: 'BCD', values: [2.0, 1.618] },
    { key: 'XAD', values: [0.382, 0.5] },
  ] },
  { name: 'Pig 223', projection: 2.24, checks: [
    { key: 'XAB', values: [0.382, 0.5] },
    { key: 'ABC', values: [0.382, 0.886] },
    { key: 'BCD', values: [2.24, 2.618] },
    { key: 'XAD', values: [1.618, 2.0] },
  ] },
  { name: 'Deep Gartley', projection: 1.272, checks: [
    { key: 'XAB', values: [0.618, 0.786] },
    { key: 'ABC', values: [0.382, 0.886] },
    { key: 'BCD', values: [1.272, 1.618] },
    { key: 'XAD', values: [1.0, 1.272] },
  ] },
  { name: 'Fibonacci', projection: 1.0, checks: [
    { key: 'XAB', values: [0.382, 0.618] },
    { key: 'BC', values: [0.5, 0.618] },
    { key: 'CD', values: [1.0, 1.618] },
    { key: 'XD', values: [0.618, 1.0] },
  ] },
  { name: '102%', projection: 1.02, checks: [
    { key: 'XAB', values: [0.618, 0.786] },
    { key: 'ABC', values: [0.382, 0.618] },
    { key: 'BCD', values: [1.0, 1.27] },
    { key: 'XD', values: [1.02, 1.0] },
  ] },
  { name: 'Safety', projection: 1.13, checks: [
    { key: 'XAB', values: [0.5, 0.618] },
    { key: 'ABC', values: [0.382, 0.886] },
    { key: 'BCD', values: [1.13, 1.618] },
    { key: 'XD', values: [1.0, 1.13] },
  ] },
  { name: 'White Swan', projection: 1.618, checks: [
    { key: 'XAB', values: [0.5, 0.618] },
    { key: 'ABC', values: [1.13, 1.272] },
    { key: 'BCD', values: [1.618, 2.0] },
    { key: 'XAD', values: [1.272, 1.618] },
  ] },
  { name: 'Black Swan', projection: 2.618, checks: [
    { key: 'XAB', values: [0.382, 0.5] },
    { key: 'ABC', values: [1.272, 1.618] },
    { key: 'BCD', values: [2.618, 3.14] },
    { key: 'XAD', values: [2.0, 2.618] },
  ] },
];

function computeRatios(points: HarmonicPoint[]): Record<CheckKey, number> {
  const [x, a, b, c, d] = points;
  const ax = Math.abs(a.price - x.price);
  const ab = Math.abs(b.price - a.price);
  const bx = Math.abs(b.price - x.price);
  const bc = Math.abs(c.price - b.price);
  const cd = Math.abs(d.price - c.price);
  const dx = Math.abs(d.price - x.price);
  const ratio = (numerator: number, denominator: number) => denominator > 0 ? numerator / denominator : NaN;
  return {
    XAB: ratio(ax, bx),
    ABC: ratio(bc, ab),
    BCD: ratio(cd, bc),
    XAD: ratio(dx, ax),
    AB: ratio(ab, ax),
    BC: ratio(bc, ab),
    CD: ratio(cd, bc),
    XD: ratio(dx, ax),
  };
}

export function detectHarmonics(
  bars: Bar[],
  swings: Swing[],
  cfg: HarmonicConfig = DEFAULT_HARMONIC,
): HarmonicResult {
  const result: HarmonicResult = { patterns: [] };
  try {
    const config = migrateHarmonicConfig(cfg);
    if (!config.enabled) return result;

    const barList = Array.isArray(bars) ? bars : [];
    const swingList = Array.isArray(swings) ? swings : [];
    if (!swingList.length) return result;

    const alt: Swing[] = [];
    for (const swing of swingList) {
      if (!swing || !Number.isFinite(swing.index) || !Number.isFinite(swing.price)) continue;
      if (!alt.length || alt[alt.length - 1].type !== swing.type) alt.push(swing);
    }
    if (alt.length < 5) return result;

    const windowStart = config.fullHistory ? 0 : Math.max(0, alt.length - 220);
    const tolerance = (config.tolerancePct / 100) * 2;
    const priceTolerance = config.tolerancePct / 100;
    const lastBar = barList.length ? barList[barList.length - 1] : null;
    const seen = new Set<string>();

    for (const scale of [1, 2] as const) {
      for (let i = windowStart; i + 4 * scale < alt.length; i++) {
      const window = alt.slice(i, i + 5 * scale).filter((_, idx) => idx % scale === 0);
      if (window.length !== 5 || window[0].type === window[1].type) continue;
      const points: HarmonicPoint[] = window.map((swing) => ({ index: swing.index, price: swing.price }));
      if (!points.every((point) => Number.isFinite(point.price))) continue;
      const [, , , c, d] = points;
      const x = points[0];

      const bull = d.price < x.price && window[4].type === 'low';
      const bear = d.price > x.price && window[4].type === 'high';
      if (!bull && !bear) continue;

      const ratios = computeRatios(points);
      const bc = Math.abs(c.price - points[2].price);

      for (const spec of PATTERNS) {
        if (!config.patterns[spec.name]) continue;
        let pass = 0;
        let errorSum = 0;
        for (const check of spec.checks) {
          const ratio = ratios[check.key];
          if (!Number.isFinite(ratio)) { errorSum += 1; continue; }
          let bestError = Infinity;
          for (const expected of check.values) {
            if (!(expected > 0)) continue;
            bestError = Math.min(bestError, Math.abs(ratio - expected) / expected);
          }
          if (!Number.isFinite(bestError)) { errorSum += 1; continue; }
          if (bestError <= tolerance) pass += 1;
          errorSum += bestError;
        }
        if (pass < 3) continue;

        // Fidelity from the PASSED checks' mean error, penalised per failed
        // check — one wild ratio cannot flatten every score to a floor.
        const passedErrors: number[] = [];
        for (const check of spec.checks) {
          const ratio = ratios[check.key];
          if (!Number.isFinite(ratio)) continue;
          let best = Infinity;
          for (const expected of check.values) {
            if (expected > 0) best = Math.min(best, Math.abs(ratio - expected) / expected);
          }
          if (Number.isFinite(best) && best <= tolerance) passedErrors.push(best);
        }
        const avgError = passedErrors.length
          ? passedErrors.reduce((sum, v) => sum + v, 0) / passedErrors.length
          : 0.25;
        const failedCount = Math.max(0, spec.checks.length - pass);
        const score = Math.round(clamp(100 * Math.exp(-avgError / 0.09) * Math.pow(0.82, failedCount), 1, 99));
        const tier: HarmonicPattern['tier'] = pass === spec.checks.length && avgError < 0.035 ? 'A' : avgError < 0.06 ? 'B' : 'C';
        const key = `${scale}:${points.map((point) => point.index).join('-')}`;
        if (seen.has(`${spec.name}|${key}`)) continue;
        seen.add(`${spec.name}|${key}`);

        const dz = Math.abs(bc * spec.projection);
        const projectedD = bull ? c.price - dz : c.price + dz;
        const rawLow = projectedD * (1 - priceTolerance);
        const rawHigh = projectedD * (1 + priceTolerance);
        const prz = {
          low: Math.min(rawLow, rawHigh),
          high: Math.max(rawLow, rawHigh),
        };
        const mid = (prz.low + prz.high) / 2;
        const span = Math.max(Math.abs(x.price - mid), Math.abs(bc), mid * 0.001);
        const tp1 = bull ? mid + span * 0.382 : mid - span * 0.382;
        const tp2 = bull ? mid + span * 0.618 : mid - span * 0.618;
        const sl = bull ? prz.low - span * 0.08 : prz.high + span * 0.08;
        const completed = !!lastBar && Number.isFinite(lastBar.l) && Number.isFinite(lastBar.h)
          && lastBar.l <= prz.high && lastBar.h >= prz.low;

        result.patterns.push({
          id: `harmonic-${spec.name.replace(/[^a-z0-9]/gi, '')}-${key}`,
          name: spec.name,
          direction: bull ? 'bull' : 'bear',
          points: {
            X: points[0], A: points[1], B: points[2], C: points[3], D: points[4],
          },
          prz: config.showPrz ? prz : { low: d.price, high: d.price },
          tp1,
          tp2,
          sl,
          scale,
          ratios: Object.fromEntries(Object.entries(ratios).map(([name, value]) => [name, Number.isFinite(value) ? value : 0])) as Record<string, number>,
          score,
          passCount: pass,
          checkCount: spec.checks.length,
          avgErrorPct: Math.round(avgError * 10000) / 100,
          tier,
          completed,
        });
        if (result.patterns.length >= config.maxPatterns) break;
      }
      if (result.patterns.length >= config.maxPatterns) break;
      }
    }

    result.patterns.sort((a, b) => b.score - a.score || b.points.X.index - a.points.X.index);
    return result;
  } catch {
    return result;
  }
}
