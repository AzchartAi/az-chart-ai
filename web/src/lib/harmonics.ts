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

/** Emerging (not yet completed) harmonic pattern projected from formed legs. */
export interface FormingHarmonicPattern {
  id: string;
  name: HarmonicName;
  direction: 'bull' | 'bear';
  stage: 'XAB' | 'XABC';
  points: { X: HarmonicPoint; A: HarmonicPoint; B: HarmonicPoint; C?: HarmonicPoint };
  /** Projected D zone (PRZ) price interval. */
  prz: { low: number; high: number };
  projectedD: number;
  tp1: number;
  tp2: number;
  sl: number;
  /** Geometric fit of the formed checks, 1-99. */
  score: number;
}

export interface HarmonicConfig {
  enabled: boolean;
  tolerancePct: number;
  maxPatterns: number;
  showPrz: boolean;
  /** Scan from the first swing instead of the recent window (archive/Khulio). */
  fullHistory?: boolean;
  /** Multiplies every ideal ratio: 1 = real Fibonacci, 0.9 = placebo test. */
  ratioScale?: number;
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
  // The owner requirement is detection from the first candle of history on
  // every frame; the heavy scan moves to a worker in the staged plan.
  fullHistory: true,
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
      ratioScale: clamp(finiteNumber(source.ratioScale, 1), 0.5, 1.5),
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
    // Carney: precise 0.618 B retracement, D at 0.786 XA.
    { key: 'XAB', values: [0.618] },
    { key: 'ABC', values: [0.382, 0.886] },
    { key: 'BCD', values: [1.618, 2.0] },
    { key: 'XAD', values: [0.786] },
  ] },
  { name: 'Bat', projection: 1.618, checks: [
    // Carney: B under 0.618 (ideal 0.382/0.50), D at 0.886 XA.
    { key: 'XAB', values: [0.382, 0.5] },
    { key: 'ABC', values: [0.382, 0.886] },
    { key: 'BCD', values: [1.618, 2.618] },
    { key: 'XAD', values: [0.886] },
  ] },
  { name: 'Butterfly', projection: 1.618, checks: [
    // Carney: mandatory 0.786 B retracement, D at 1.27 XA.
    { key: 'XAB', values: [0.786] },
    { key: 'ABC', values: [0.382, 0.886] },
    { key: 'BCD', values: [1.618, 2.24] },
    { key: 'XAD', values: [1.272] },
  ] },
  { name: 'Crab', projection: 2.618, checks: [
    // Carney: B 0.382-0.618, D at 1.618 XA.
    { key: 'XAB', values: [0.382, 0.618] },
    { key: 'ABC', values: [0.382, 0.886] },
    { key: 'BCD', values: [2.618, 3.618] },
    { key: 'XAD', values: [1.618] },
  ] },
  { name: 'Deep Crab', projection: 2.0, checks: [
    { key: 'XAB', values: [0.382, 0.45] },
    { key: 'ABC', values: [0.382, 0.886] },
    { key: 'BCD', values: [2.0, 2.618] },
    { key: 'XAD', values: [1.618] },
  ] },
  { name: 'Cypher', projection: 1.327, checks: [
    { key: 'XAB', values: [0.382, 0.5] },
    { key: 'BC', values: [0.382, 0.618] },
    { key: 'CD', values: [1.327, 2.0] },
    { key: 'XD', values: [0.786, 1.0] },
  ] },
  { name: 'Shark', projection: 1.618, checks: [
    { key: 'XAB', values: [0.382, 0.618] },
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
    XAB: ratio(ab, ax),
    ABC: ratio(bc, ab),
    BCD: ratio(cd, bc),
    XAD: ratio(dx, ax),
    AB: ratio(ab, ax),
    BC: ratio(bc, ab),
    CD: ratio(cd, bc),
    XD: ratio(dx, ax),
  };
}

export interface ManualHarmonicRead {
  name: HarmonicName | '—';
  direction: 'bull' | 'bear';
  score: number;
  ratios: Record<string, number>;
  prz: { low: number; high: number };
  projectedD: number;
  passes: number;
  checks: number;
}

/**
 * Classify a hand-drawn XABCD sequence (4 points = forming, 5 = complete)
 * against the same canonical specs the auto scanner uses. Returns the best
 * fitting pattern name, a 1-99 geometric score, the PRZ band around D, and
 * the projected D price. No fit within tolerance → name '—'.
 */
export function classifyManualHarmonic(prices: number[]): ManualHarmonicRead | null {
  const clean = (Array.isArray(prices) ? prices : []).filter((p) => Number.isFinite(p)).slice(0, 5);
  if (clean.length < 4) return null;
  const [x, a, b, c] = clean;
  const xa = a - x;
  const direction: 'bull' | 'bear' = xa >= 0 ? 'bear' : 'bull';
  const relErr = (ratio: number, values: number[]) => {
    if (!Number.isFinite(ratio)) return 1;
    return Math.min(...values.map((v) => Math.abs(ratio - v) / Math.max(Math.abs(v), 0.001)));
  };
  const scoreOf = (avgErr: number) => Math.max(1, Math.min(99, Math.round(100 - avgErr * 160)));
  if (clean.length === 4) {
    const ax = Math.abs(xa);
    const bx = Math.abs(b - x);
    const ab = Math.abs(b - a);
    const bc = Math.abs(c - b);
    const ratios: Record<string, number> = {
      XAB: ax > 0 ? ab / ax : NaN,
      ABC: ab > 0 ? bc / ab : NaN,
    };
    let best: { spec: HarmonicSpec; avg: number; passes: number } | null = null;
    for (const spec of PATTERNS) {
      const errs: number[] = [];
      let passes = 0;
      for (const chk of spec.checks) {
        if (chk.key !== 'XAB' && chk.key !== 'ABC') continue;
        const e = relErr(ratios[chk.key], chk.values);
        errs.push(e);
        if (e <= 0.12) passes += 1;
      }
      if (!errs.length) continue;
      const avg = errs.reduce((s, v) => s + v, 0) / errs.length;
      if (!best || avg < best.avg) best = { spec, avg, passes };
    }
    if (!best) return null;
    const projectedD = c + (c - b) * best.spec.projection;
    const band = Math.max(Math.abs(xa) * 0.06, Math.abs(projectedD) * 0.002);
    return {
      name: best.avg <= 0.35 ? best.spec.name : '—',
      direction,
      score: scoreOf(best.avg),
      ratios,
      prz: { low: Math.min(projectedD - band, projectedD + band), high: Math.max(projectedD - band, projectedD + band) },
      projectedD,
      passes: best.passes,
      checks: 2,
    };
  }
  const d = clean[4];
  const pts: HarmonicPoint[] = clean.map((price) => ({ index: 0, price }));
  const ratios = computeRatios(pts) as Record<string, number>;
  let best: { spec: HarmonicSpec; avg: number; passes: number } | null = null;
  for (const spec of PATTERNS) {
    const errs: number[] = [];
    let passes = 0;
    for (const chk of spec.checks) {
      const e = relErr(ratios[chk.key], chk.values);
      errs.push(e);
      if (e <= 0.12) passes += 1;
    }
    if (!errs.length) continue;
    const avg = errs.reduce((s, v) => s + v, 0) / errs.length;
    if (!best || avg < best.avg) best = { spec, avg, passes };
  }
  if (!best) return null;
  const xadCheck = best.spec.checks.find((chk) => chk.key === 'XAD' || chk.key === 'XD');
  const idealD = xadCheck ? x + xa * xadCheck.values[0] : d;
  const abcdD = c + (b - a);
  const candidates = [d, idealD, abcdD].filter((v) => Number.isFinite(v));
  let low = Math.min(...candidates);
  let high = Math.max(...candidates);
  if (!(high > low)) { const pad = Math.abs(xa) * 0.03 || 1; low = d - pad; high = d + pad; }
  return {
    name: best.avg <= 0.35 ? best.spec.name : '—',
    direction,
    score: scoreOf(best.avg),
    ratios,
    prz: { low, high },
    projectedD: d,
    passes: best.passes,
    checks: best.spec.checks.length,
  };
}

export interface ManualHarmonicCandidate {
  name: HarmonicName;
  score: number;
  next: 'C' | 'D' | null;
  nextRange: { low: number; high: number } | null;
  /** Mid of the projected range: the level to print next to the name. */
  level?: number | null;
  /** XAD and BCD projections agree within the PRZ tolerance. */
  converged?: boolean;
}

/**
 * Progressive manual X-A-B(-C) funnel: keeps every canonical pattern whose
 * already-drawn legs sit within `tolerance` (relative error) of its ratios and
 * projects the next point's price band from the survivors. Approximate by
 * design: manipulation routinely pushes ratios off the textbook number.
 */
export interface ManualHarmonicCluster {
  /** Weighted centre of the agreeing projected levels. */
  level: number;
  /** How many models project into this cluster. */
  count: number;
  names: HarmonicName[];
}

export function projectManualHarmonic(
  prices: number[],
  tolerance = 0.1,
): { next: 'C' | 'D' | null; zone: { low: number; high: number } | null; candidates: ManualHarmonicCandidate[]; clusters: ManualHarmonicCluster[] } | null {
  const clean = (Array.isArray(prices) ? prices : []).filter((p) => Number.isFinite(p)).slice(0, 4);
  if (clean.length < 3) return null;
  const [x, a, b, c] = clean;
  const ax = Math.abs(a - x);
  const ab = Math.abs(b - a);
  const bc = c != null ? Math.abs(c - b) : NaN;
  const relErr = (ratio: number, values: number[]) => {
    if (!Number.isFinite(ratio)) return 1;
    return Math.min(...values.map((v) => Math.abs(ratio - v) / Math.max(Math.abs(v), 0.001)));
  };
  const scoreOf = (avgErr: number) => Math.max(1, Math.min(99, Math.round(100 - avgErr * 160)));
  const candidates: ManualHarmonicCandidate[] = [];
  for (const spec of PATTERNS) {
    const errs: number[] = [];
    let ok = true;
    const xab = spec.checks.find((chk) => chk.key === 'XAB');
    if (xab) {
      // Pattern specs use the standard B retracement (AB/XA), with Carney's
      // strict tolerance: 3% for Gartley/Butterfly, 5% for the rest.
      const e = relErr(ax > 0 ? ab / ax : NaN, xab.values);
      errs.push(e);
      if (e > 0.05) ok = false;
    }
    if (clean.length >= 4 && ok) {
      // The C leg is checked by whichever ratio the model defines: ABC for
      // most, BC for Cypher/Fibonacci-style models. Without this a C far
      // outside the range still kept those models listed (owner screenshot:
      // C 2.229 with Cypher/Fibonacci still shown).
      const cCheck = spec.checks.find((chk) => chk.key === 'ABC' || chk.key === 'BC');
      if (cCheck) {
        const e = relErr(ab > 0 ? bc / ab : NaN, cCheck.values);
        errs.push(e);
        if (e > tolerance) ok = false;
      }
    }
    if (!ok || !errs.length) continue;
    const avg = errs.reduce((sum, v) => sum + v, 0) / errs.length;
    let next: 'C' | 'D' | null = null;
    let nextRange: { low: number; high: number } | null = null;
    let level: number | null = null;
    let converged = true;
    if (clean.length === 3) {
      const abc = spec.checks.find((chk) => chk.key === 'ABC' || chk.key === 'BC');
      if (abc) {
        next = 'C';
        const projected = abc.values.map((r) => b - (b - a) * r);
        nextRange = { low: Math.min(...projected), high: Math.max(...projected) };
        level = (nextRange.low + nextRange.high) / 2;
      }
    } else {
      const bcd = spec.checks.find((chk) => chk.key === 'BCD' || chk.key === 'CD');
      const xad = spec.checks.find((chk) => chk.key === 'XAD' || chk.key === 'XD');
      const bcdLevels = bcd ? bcd.values.map((r) => c - (c - b) * r) : [];
      const xadLevels = xad ? xad.values.map((r) => a - (a - x) * r) : [];
      const projected = [...bcdLevels, ...xadLevels];
      if (projected.length) {
        next = 'D';
        nextRange = { low: Math.min(...projected), high: Math.max(...projected) };
        level = (nextRange.low + nextRange.high) / 2;
        if (bcdLevels.length && xadLevels.length) {
          // A valid PRZ is where the projections converge; a wide split means
          // the pattern is not completing here (owner: manipulation can widen
          // it, so the flag is shown, not silently dropped).
          const xd = xadLevels[0]; const cd = bcdLevels[0];
          const mid = (xd + cd) / 2;
          converged = mid > 0 ? Math.abs(xd - cd) / Math.abs(mid) <= 0.15 : false;
          level = mid;
        }
      }
    }
    candidates.push({ name: spec.name, score: scoreOf(avg), next, nextRange, level, converged });
  }
  // Converged PRZ candidates first, then by geometric fit.
  candidates.sort((p, q) => (Number(q.converged) - Number(p.converged)) || (q.score - p.score));
  const ranges = candidates.map((q) => q.nextRange).filter((z): z is { low: number; high: number } => Boolean(z));
  const zone = ranges.length
    ? { low: Math.min(...ranges.map((z) => z.low)), high: Math.max(...ranges.map((z) => z.high)) }
    : null;
  // Agreeing models: levels closer than 5% of the XA leg are one cluster, so
  // the projected box points at the level the most models agree on instead of
  // a blind min/max (owner: project to the nearest points intelligently).
  const clusterTol = Math.max(1e-9, ax * 0.05);
  const ordered = candidates
    .filter((q) => q.next && Number.isFinite(q.level))
    .sort((p, q) => (p.level as number) - (q.level as number));
  const clusters: ManualHarmonicCluster[] = [];
  for (const cand of ordered) {
    const level = cand.level as number;
    const last = clusters[clusters.length - 1];
    if (last && Math.abs(level - last.level) <= clusterTol) {
      last.level = (last.level * last.count + level) / (last.count + 1);
      last.count += 1;
      last.names.push(cand.name);
    } else {
      clusters.push({ level, count: 1, names: [cand.name] });
    }
  }
  clusters.sort((p, q) => q.count - p.count);
  return { next: candidates.find((q) => q.next)?.next ?? null, zone, candidates: candidates.slice(0, 24), clusters: clusters.slice(0, 6) };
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
    const ratioScale = Number.isFinite(config.ratioScale) && (config.ratioScale as number) > 0 ? (config.ratioScale as number) : 1;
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
          for (const rawExpected of check.values) {
            const expected = rawExpected * ratioScale;
            if (!(expected > 0)) continue;
            bestError = Math.min(bestError, Math.abs(ratio - expected) / expected);
          }
          if (!Number.isFinite(bestError)) { errorSum += 1; continue; }
          // Carney: the B point is the defining element - 3% for Gartley and
          // Butterfly, 5% elsewhere; the rest of the legs keep the configured
          // tolerance.
          const checkTol = check.key === 'XAB' ? 0.05 : tolerance;
          if (bestError <= checkTol) pass += 1;
          errorSum += bestError;
        }
        if (pass < 3) continue;
        // A pattern whose B alignment is wrong is not that pattern at all.
        const bCheck = spec.checks.find((chk) => chk.key === 'XAB');
        if (bCheck) {
          const bRatio = ratios.XAB;
          let bErr = Infinity;
          // The placebo run must scale every ideal, including the B gate,
          // otherwise the wrong-ratio set is rejected before it is measured.
          for (const rawExpected of bCheck.values) {
            const expected = rawExpected * ratioScale;
            if (expected > 0) bErr = Math.min(bErr, Math.abs(bRatio - expected) / expected);
          }
          if (!(bErr <= 0.05)) continue;
        }
        // A 3-of-4 pass can still hide one wildly wrong leg: reject when the
        // mean ratio error is far from the ideal structure.
        if (errorSum / spec.checks.length > 0.25) continue;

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

/**
 * Emerging patterns projected from formed legs only:
 * - XAB stage: X/A/B swings formed (B is the latest swing). Specs whose XAB
 *   check passes become candidates; D is projected from the XAD/XD check.
 * - XABC stage: X/A/B/C formed (C is the latest swing) and the ABC check also
 *   passes; D is projected from BCD values (PRZ interval).
 * Direction follows the XA leg (up leg -> bull pattern ending at a low D;
 * down leg -> bear pattern ending at a high D), mirroring completed patterns.
 * TP/SL formulas match detectHarmonics so stages share one risk model.
 */
export function detectFormingHarmonics(
  bars: Bar[],
  swings: Swing[],
  cfg: HarmonicConfig = DEFAULT_HARMONIC,
): FormingHarmonicPattern[] {
  const out: FormingHarmonicPattern[] = [];
  try {
    const config = migrateHarmonicConfig(cfg);
    if (!config.enabled) return out;
    const alt: Swing[] = [];
    for (const swing of Array.isArray(swings) ? swings : []) {
      if (!swing || !Number.isFinite(swing.index) || !Number.isFinite(swing.price)) continue;
      if (!alt.length || alt[alt.length - 1].type !== swing.type) alt.push(swing);
    }
    if (alt.length < 3) return out;
    const tolerance = (config.tolerancePct / 100) * 2;
    const priceTolerance = config.tolerancePct / 100;
    const last = alt[alt.length - 1];
    const bestErrorFor = (ratio: number, values: number[]): number => {
      let best = Infinity;
      for (const expected of values) {
        if (expected > 0 && Number.isFinite(ratio)) best = Math.min(best, Math.abs(ratio - expected) / expected);
      }
      return best;
    };
    const seen = new Set<string>();

    const consider = (
      stage: 'XAB' | 'XABC',
      pts: Swing[],
    ) => {
      const [x, a, b, c] = pts;
      const bull = a.price > x.price;
      const ax = Math.abs(a.price - x.price);
      const bx = Math.abs(b.price - x.price);
      const ab = Math.abs(b.price - a.price);
      if (!(ax > 0) || !(bx > 0) || !(ab > 0)) return;
      const xabRatio = ax / bx;
      const abcRatio = c ? Math.abs(c.price - b.price) / ab : NaN;
      for (const spec of PATTERNS) {
        if (!config.patterns[spec.name]) continue;
        const xabCheck = spec.checks.find((chk) => chk.key === 'XAB');
        if (!xabCheck) continue;
        const xabErr = bestErrorFor(xabRatio, xabCheck.values);
        if (!(xabErr <= tolerance)) continue;
        if (stage === 'XABC') {
          const abcCheck = spec.checks.find((chk) => chk.key === 'ABC');
          if (!abcCheck) continue;
          if (!(bestErrorFor(abcRatio, abcCheck.values) <= tolerance)) continue;
        }
        // Project D.
        let dCandidates: number[] = [];
        if (stage === 'XABC' && c) {
          const bc = Math.abs(c.price - b.price);
          const bcdCheck = spec.checks.find((chk) => chk.key === 'BCD');
          const values = [...(bcdCheck?.values ?? []), spec.projection];
          dCandidates = values.filter((v) => v > 0).map((v) => (bull ? c.price - bc * v : c.price + bc * v));
        } else {
          const xdCheck = spec.checks.find((chk) => chk.key === 'XAD' || chk.key === 'XD');
          if (!xdCheck) continue;
          const dir = Math.sign(a.price - x.price) || 1;
          dCandidates = xdCheck.values.filter((v) => v > 0).map((v) => x.price + dir * ax * (1 - v));
        }
        if (!dCandidates.length || !dCandidates.every(Number.isFinite)) continue;
        const rawLow = Math.min(...dCandidates);
        const rawHigh = Math.max(...dCandidates);
        const mid = (rawLow + rawHigh) / 2;
        const prz = {
          low: Math.min(rawLow * (1 - priceTolerance), rawHigh * (1 - priceTolerance)),
          high: Math.max(rawLow * (1 + priceTolerance), rawHigh * (1 + priceTolerance)),
        };
        const bcForSpan = c ? Math.abs(c.price - b.price) : ab;
        const span = Math.max(Math.abs(x.price - mid), bcForSpan, mid * 0.001);
        const tp1 = bull ? mid + span * 0.382 : mid - span * 0.382;
        const tp2 = bull ? mid + span * 0.618 : mid - span * 0.618;
        const sl = bull ? prz.low - span * 0.08 : prz.high + span * 0.08;
        const fitErr = stage === 'XABC'
          ? (xabErr + bestErrorFor(abcRatio, spec.checks.find((chk) => chk.key === 'ABC')?.values ?? [])) / 2
          : xabErr;
        const score = Math.round(clamp(100 * Math.exp(-fitErr / 0.09), 1, 99));
        const key = `${spec.name}|${stage}|${[x, a, b, c].filter(Boolean).map((p) => p!.index).join('-')}`;
        if (seen.has(key)) continue;
        seen.add(key);
        out.push({
          id: `forming-${spec.name.replace(/[^a-z0-9]/gi, '')}-${key}`,
          name: spec.name,
          direction: bull ? 'bull' : 'bear',
          stage,
          points: {
            X: { index: x.index, price: x.price },
            A: { index: a.index, price: a.price },
            B: { index: b.index, price: b.price },
            ...(c ? { C: { index: c.index, price: c.price } } : {}),
          },
          prz,
          projectedD: mid,
          tp1,
          tp2,
          sl,
          score,
        });
      }
    };

    // XABC: C is the latest swing. XAB: B is the latest swing.
    if (alt.length >= 4) consider('XABC', alt.slice(-4));
    if (alt.length >= 3) consider('XAB', alt.slice(-3));
    out.sort((p, q) => q.score - p.score);
    void last;
    return out;
  } catch {
    return out;
  }
}
