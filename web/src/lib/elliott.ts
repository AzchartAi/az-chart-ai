import type { Bar } from './gann';
import type { Swing } from './smc';

export type ElliottLabel = '1' | '2' | '3' | '4' | '5' | 'A' | 'B' | 'C' | 'D' | 'E' | 'W' | 'X' | 'Y' | 'Z';

export interface ElliottWave {
  id: string;
  label: ElliottLabel;
  kind: 'impulse' | 'corrective';
  direction: 'bull' | 'bear';
  startIndex: number;
  endIndex: number;
  startPrice: number;
  endPrice: number;
  valid: boolean;
  fibRatio?: number;
  target?: number;
}

export interface ElliottTarget {
  label: ElliottLabel;
  price: number;
  type: string;
  index: number;
}

export interface ElliottLink {
  waveLabel: '5' | 'C';
  index: number;
  price: number;
  target: 'harmonic-D' | 'gann-sq9' | 'gpl';
  targetPrice: number;
}

export type ElliottStructure =
  | 'impulse'
  | 'diagonal-leading'
  | 'diagonal-ending'
  | 'triangle-contracting'
  | 'triangle-expanding'
  | 'flat-regular'
  | 'flat-expanded'
  | 'flat-running'
  | 'complex-double'
  | 'complex-triple';

export interface ElliottProjection {
  id: string;
  label: string;
  price: number;
  index: number;
  type: 'fib' | 'thrust' | 'prz' | 'gpl' | 'invalid';
}

export interface ElliottAiPath {
  active: boolean;
  scenario: string;
  path: ElliottProjection[];
  invalidation: number;
  completionPrice: number;
  completionIndex: number;
  schoolBoost: boolean;
}

export interface ElliottSignals {
  macd?: { macd: number[]; signal: number[]; histogram: number[] } | null;
  rsi?: number[] | null;
  sweeps?: { index: number; type: 'bull' | 'bear' }[] | null;
  gannPrices?: { label: string; price: number }[] | null;
  harmonicPrz?: { name: string; low: number; high: number }[] | null;
}

export interface ElliottSequence {
  id: string;
  kind: 'impulse' | 'corrective';
  direction: 'bull' | 'bear';
  waves: ElliottWave[];
  startIndex: number;
  endIndex: number;
  activeLabel: ElliottLabel | null;
  targets: ElliottTarget[];
  invalidated: boolean;
  structure: ElliottStructure;
  trap?: 'bull-trap' | 'bear-trap' | null;
  divergence?: boolean;
  sweepWarning?: boolean;
  thrust?: number;
}

export interface ElliottScenario {
  id: string;
  label: string;
  structure: ElliottStructure;
  direction: 'bull' | 'bear';
  color: string;
  invalidation: number;
  completion: number;
  rare: boolean;
  role: 'primary' | 'alternate';
}

export interface ElliottResult {
  sequences: ElliottSequence[];
  active: ElliottSequence | null;
  links: ElliottLink[];
  projections: ElliottProjection[];
  aiPath: ElliottAiPath | null;
  /** Primary + alternate wave counts with their own colour and cancellation price. */
  scenarios: ElliottScenario[];
  /** Strict counting warnings (e.g. a lone W/Y label outside a W-X-Y complex). */
  labelIssues: string[];
}

/** One stable colour family per structure; alternate scenarios reuse the hue with a lighter tone. */
export const ELLIOTT_STRUCTURE_COLORS: Record<ElliottStructure, string> = {
  impulse: '#4a9eff',
  'diagonal-leading': '#a78bfa',
  'diagonal-ending': '#c084fc',
  'triangle-contracting': '#f0b930',
  'triangle-expanding': '#fbbf24',
  'flat-regular': '#94a3b8',
  'flat-expanded': '#cbd5e1',
  'flat-running': '#e2e8f0',
  'complex-double': '#64748b',
  'complex-triple': '#475569',
};

export const RARE_ELLIOTT_STRUCTURES: ElliottStructure[] = [
  'diagonal-ending', 'triangle-expanding', 'flat-running', 'complex-triple',
];

export function isRareElliott(structure: ElliottStructure): boolean {
  return RARE_ELLIOTT_STRUCTURES.includes(structure);
}

/** Reject common counting traps: W/X/Y belong to complex corrections only. */
export function validateElliottLabels(result: ElliottResult): string[] {
  const issues: string[] = [];
  for (const sequence of result.sequences) {
    const labels = sequence.waves.map((wave) => wave.label);
    const complex = sequence.structure.startsWith('complex');
    const hasWxy = labels.some((label) => label === 'W' || label === 'X' || label === 'Y' || label === 'Z');
    if (hasWxy && !complex) {
      issues.push(`${sequence.id}: W/X/Y outside W-X-Y complex`);
    }
    if (complex) {
      const order = labels.filter((label) => ['W', 'X', 'Y', 'Z'].includes(label)).join('');
      if (!order.startsWith('WX') || (order.includes('Y') && order.indexOf('Y') < order.indexOf('X'))) {
        issues.push(`${sequence.id}: invalid W-X-Y sequence`);
      }
    }
    if (labels.includes('W') && labels.filter((label) => label === 'W').length > 1) {
      issues.push(`${sequence.id}: duplicated W degree`);
    }
  }
  return issues;
}

export interface ElliottConfig {
  enabled: boolean;
  swingLength: number;
  maxSequences: number;
  showTargets: boolean;
  fibMin: number;
  fibMax: number;
  showImpulses: boolean;
  showDiagonals: boolean;
  showTriangles: boolean;
  showFlats: boolean;
  showComplex: boolean;
  showAiPath: boolean;
  aiAutoComplete: boolean;
}

export const DEFAULT_ELLIOTT: ElliottConfig = {
  enabled: true,
  swingLength: 5,
  maxSequences: 4,
  showTargets: true,
  fibMin: 1.618,
  fibMax: 2.618,
  showImpulses: true,
  showDiagonals: true,
  showTriangles: true,
  showFlats: true,
  showComplex: true,
  showAiPath: false,
  aiAutoComplete: false,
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

export function migrateElliottConfig(raw: any): ElliottConfig {
  try {
    const source = asRecord(raw) ?? {};
    const fibMin = clamp(finiteNumber(source.fibMin, DEFAULT_ELLIOTT.fibMin), 1, 3);
    const fibMax = Math.max(fibMin, clamp(finiteNumber(source.fibMax, DEFAULT_ELLIOTT.fibMax), fibMin, 5));
    return {
      enabled: boolValue(source.enabled, DEFAULT_ELLIOTT.enabled),
      swingLength: Math.round(clamp(finiteNumber(source.swingLength, DEFAULT_ELLIOTT.swingLength), 2, 20)),
      maxSequences: Math.round(clamp(finiteNumber(source.maxSequences, DEFAULT_ELLIOTT.maxSequences), 1, 200)),
      showTargets: boolValue(source.showTargets, DEFAULT_ELLIOTT.showTargets),
      fibMin,
      fibMax,
      showImpulses: boolValue(source.showImpulses, DEFAULT_ELLIOTT.showImpulses),
      showDiagonals: boolValue(source.showDiagonals, DEFAULT_ELLIOTT.showDiagonals),
      showTriangles: boolValue(source.showTriangles, DEFAULT_ELLIOTT.showTriangles),
      showFlats: boolValue(source.showFlats, DEFAULT_ELLIOTT.showFlats),
      showComplex: boolValue(source.showComplex, DEFAULT_ELLIOTT.showComplex),
      showAiPath: boolValue(source.showAiPath, DEFAULT_ELLIOTT.showAiPath),
      aiAutoComplete: boolValue(source.aiAutoComplete, DEFAULT_ELLIOTT.aiAutoComplete),
    };
  } catch {
    return { ...DEFAULT_ELLIOTT };
  }
}

interface Pivot { index: number; price: number }

function pivot(swing: Swing): Pivot {
  return { index: swing.index, price: swing.price };
}

function pivotDirection(start: Pivot, end: Pivot): 'bull' | 'bear' {
  return end.price >= start.price ? 'bull' : 'bear';
}

function interpolate(a: Pivot, b: Pivot, index: number): number {
  const span = b.index - a.index;
  if (!span) return Number.isFinite(a.price) && Number.isFinite(b.price) ? (a.price + b.price) / 2 : NaN;
  return a.price + ((b.price - a.price) * (index - a.index)) / span;
}

function lastBarPrice(bars: Bar[], fallback: number): number {
  const bar = bars.length ? bars[bars.length - 1] : null;
  return bar && Number.isFinite(bar.c) ? bar.c : fallback;
}

function macdConflicts(signals: ElliottSignals | null | undefined, direction: 'bull' | 'bear'): boolean {
  const histogram = signals?.macd?.histogram;
  if (!Array.isArray(histogram)) return false;
  for (let i = histogram.length - 1; i >= 0; i--) {
    const value = histogram[i];
    if (!Number.isFinite(value) || value === 0) continue;
    return direction === 'bull' ? value < 0 : value > 0;
  }
  return false;
}

function rsiDiverges(
  signals: ElliottSignals | null | undefined,
  points: Pivot[],
  direction: 'bull' | 'bear',
): boolean {
  const rsi = signals?.rsi;
  if (!Array.isArray(rsi) || rsi.length < 2 || points.length < 4) return false;
  const at = (index: number): number => {
    const value = rsi[clamp(Math.round(index), 0, rsi.length - 1)];
    return Number.isFinite(value) ? value : NaN;
  };
  const first = at(points[1].index);
  const second = at(points[3].index);
  if (Number.isFinite(first) && Number.isFinite(second)) {
    return direction === 'bull'
      ? points[3].price > points[1].price && second < first
      : points[3].price < points[1].price && second > first;
  }
  const recent = rsi.slice(-3).filter((value) => Number.isFinite(value));
  if (recent.length < 2) return false;
  return direction === 'bull'
    ? recent[recent.length - 1] < recent[0]
    : recent[recent.length - 1] > recent[0];
}

function sweepWarnings(
  signals: ElliottSignals | null | undefined,
  direction: 'bull' | 'bear',
  referenceIndex: number,
): boolean {
  const sweeps = signals?.sweeps;
  if (!Array.isArray(sweeps)) return false;
  return sweeps.some((sweep) => sweep
    && Number.isFinite(sweep.index)
    && sweep.index >= referenceIndex - 8
    && sweep.type !== direction);
}

function waveFromPivots(
  prefix: string,
  label: ElliottLabel,
  kind: 'impulse' | 'corrective',
  direction: 'bull' | 'bear',
  start: Pivot,
  end: Pivot,
  valid: boolean,
  fibRatio?: number,
  target?: number,
): ElliottWave {
  const wave: ElliottWave = {
    id: `${prefix}-${label}`,
    label,
    kind,
    direction,
    startIndex: start.index,
    endIndex: end.index,
    startPrice: start.price,
    endPrice: end.price,
    valid,
  };
  if (fibRatio != null && Number.isFinite(fibRatio)) wave.fibRatio = fibRatio;
  if (target != null && Number.isFinite(target)) wave.target = target;
  return wave;
}

function impulseActiveLabel(points: Pivot[], lastSwingIndex: number): ElliottLabel | null {
  if (lastSwingIndex < points[0].index || lastSwingIndex > points[4].index + 2) return null;
  if (lastSwingIndex === points[2].index) return '3';
  if (lastSwingIndex === points[4].index) return '5';
  if (lastSwingIndex >= points[4].index - 1) return '5';
  if (lastSwingIndex >= points[3].index - 1) return '4';
  if (lastSwingIndex >= points[2].index - 1) return '3';
  if (lastSwingIndex >= points[1].index - 1) return '2';
  return '1';
}

function correctiveActiveLabel(points: Pivot[], lastSwingIndex: number): ElliottLabel | null {
  if (lastSwingIndex < points[0].index || lastSwingIndex > points[2].index + 2) return null;
  if (lastSwingIndex === points[2].index) return 'C';
  if (lastSwingIndex === points[1].index) return 'B';
  if (lastSwingIndex >= points[2].index - 1) return 'C';
  if (lastSwingIndex >= points[1].index - 1) return 'B';
  return 'A';
}

function extendedActiveLabel(points: Pivot[], labels: ElliottLabel[], lastSwingIndex: number): ElliottLabel | null {
  if (!points.length || lastSwingIndex < points[0].index || lastSwingIndex > points[points.length - 1].index + 2) return null;
  for (let i = points.length - 1; i >= 0; i--) {
    if (lastSwingIndex >= points[i].index - 1) return labels[Math.min(i, labels.length - 1)];
  }
  return labels[0];
}

function invalidationLevel(sequence: ElliottSequence): { price: number; index: number } {
  const wave = sequence.waves.find((item) => item.label === '2' || item.label === 'B' || item.label === 'X')
    ?? sequence.waves[0];
  if (!wave) return { price: NaN, index: sequence.startIndex };
  const price = sequence.direction === 'bull'
    ? Math.min(wave.startPrice, wave.endPrice)
    : Math.max(wave.startPrice, wave.endPrice);
  return { price, index: wave.endIndex };
}

function fivePivotPattern(window: Swing[]): 'bull' | 'bear' | null {
  if (window.length < 5) return null;
  const bull = window[0].type === 'low'
    && window[1].type === 'high'
    && window[2].type === 'low'
    && window[3].type === 'high'
    && window[4].type === 'low';
  const bear = window[0].type === 'high'
    && window[1].type === 'low'
    && window[2].type === 'high'
    && window[3].type === 'low'
    && window[4].type === 'high';
  return bull ? 'bull' : bear ? 'bear' : null;
}

export function detectElliottWaves(
  bars: Bar[],
  swings: Swing[],
  cfg: ElliottConfig = DEFAULT_ELLIOTT,
  signals: ElliottSignals | null = null,
): ElliottResult {
  const emptyResult = (): ElliottResult => ({
    sequences: [], active: null, links: [], projections: [], aiPath: null, scenarios: [], labelIssues: [],
  });
  try {
    const config = migrateElliottConfig(cfg);
    if (!config.enabled) return emptyResult();

    const barList = Array.isArray(bars) ? bars : [];
    const swingList = Array.isArray(swings) ? swings : [];
    if (!swingList.length) return emptyResult();

    // Keep strictly alternating pivot types so 5-point / 3-point windows are meaningful.
    const alt: Swing[] = [];
    for (const swing of swingList) {
      if (!swing || !Number.isFinite(swing.index) || !Number.isFinite(swing.price)) continue;
      if (!alt.length || alt[alt.length - 1].type !== swing.type) alt.push(swing);
    }
    if (alt.length < 3) return emptyResult();

    const lastSwingIndex = alt[alt.length - 1].index;
    const referenceIndex = barList.length ? barList.length - 1 : lastSwingIndex;
    const lastPrice = Math.abs(lastBarPrice(barList, alt[alt.length - 1].price));
    const sequences: ElliottSequence[] = [];

    // Impulse sequences: five alternating pivots (including leading diagonals).
    if (config.showImpulses) {
      for (let i = 0; i + 4 < alt.length; i++) {
        const window = alt.slice(i, i + 5);
        const pattern = fivePivotPattern(window);
        if (!pattern) continue;

        const points = window.map(pivot);
        const [p0, p1, p2, p3, p4] = points.map((point) => point.price);
        if (!points.every((point) => Number.isFinite(point.price) && Number.isFinite(point.index))) continue;

        const w1 = Math.abs(p1 - p0);
        const w2 = Math.abs(p2 - p1);
        const w3 = Math.abs(p3 - p2);
        const w4 = Math.abs(p4 - p3);
        const next = alt[i + 5];
        const w5 = next ? Math.abs(next.price - p4) : 0;
        if (w1 <= 0 || w2 <= 0 || w3 <= 0 || w4 <= 0) continue;
        if (w2 > w1) continue;

        const standard = w4 < w1
          && (pattern === 'bull' ? p4 > p1 : p4 < p1)
          && w3 >= Math.min(w1, w5 || w3)
          && w3 >= 0.8 * w1;
        const leadingDiagonal = config.showDiagonals
          && w4 < w1
          && w3 < w1
          && (pattern === 'bull' ? p4 > p0 : p4 < p0);
        if (!standard && !leadingDiagonal) continue;

        const structure: ElliottStructure = !standard && leadingDiagonal ? 'diagonal-leading' : 'impulse';
        const direction: 'bull' | 'bear' = pattern;
        const target3 = direction === 'bull' ? p1 + w1 * 1.618 : p1 - w1 * 1.618;
        const target5 = direction === 'bull' ? p1 + w1 * 2.618 : p1 - w1 * 2.618;
        const terminating: Pivot = next
          ? pivot(next)
          : { index: window[4].index + config.swingLength, price: target5 };

        const prefix = `elliott-imp-${i}`;
        const waves: ElliottWave[] = [
          waveFromPivots(prefix, '1', 'impulse', direction, points[0], points[1], true),
          waveFromPivots(prefix, '2', 'impulse', direction, points[1], points[2], true),
          waveFromPivots(prefix, '3', 'impulse', direction, points[2], points[3], true,
            Math.min(w3 / w1, config.fibMax), target3),
          waveFromPivots(prefix, '4', 'impulse', direction, points[3], points[4], true),
          waveFromPivots(prefix, '5', 'impulse', direction, points[4], terminating, w5 > 0,
            w5 > 0 ? Math.min(w5 / w3, config.fibMax) : undefined, target5),
        ];

        const targets: ElliottTarget[] = config.showTargets
          ? [
            { label: '3', price: target3, type: 'fib-1.618', index: points[3].index },
            { label: '5', price: target5, type: 'fib-2.618', index: terminating.index },
          ]
          : [];
        sequences.push({
          id: prefix,
          kind: 'impulse',
          direction,
          waves,
          startIndex: points[0].index,
          endIndex: terminating.index,
          activeLabel: impulseActiveLabel(points, lastSwingIndex),
          targets,
          invalidated: false,
          structure,
          divergence: structure === 'diagonal-leading'
            ? macdConflicts(signals, direction) || rsiDiverges(signals, points, direction)
            : undefined,
          sweepWarning: structure === 'diagonal-leading'
            ? sweepWarnings(signals, direction, referenceIndex)
            : undefined,
        });
      }
    }

    // Terminal (ending) diagonal: shrinking overlapping wedge near the last pivots.
    if (config.showDiagonals && alt.length >= 5) {
      for (let i = Math.max(0, alt.length - 5); i + 4 < alt.length; i++) {
        const window = alt.slice(i, i + 5);
        const pattern = fivePivotPattern(window);
        if (!pattern) continue;
        const points = window.map(pivot);
        const [p0, p1, p2, p3, p4] = points.map((point) => point.price);
        if (!points.every((point) => Number.isFinite(point.price) && Number.isFinite(point.index))) continue;

        const w1 = Math.abs(p1 - p0);
        const w2 = Math.abs(p2 - p1);
        const w3 = Math.abs(p3 - p2);
        const w4 = Math.abs(p4 - p3);
        const next = alt[i + 5];
        const w5 = next ? Math.abs(next.price - p4) : 0;
        if (w1 <= 0 || w2 <= 0 || w3 <= 0 || w4 <= 0) continue;
        if (!(w3 < w1 && w4 < w2)) continue;
        if (w5 > 0 && !(w5 < w3)) continue;
        const converging = pattern === 'bull' ? (p3 < p1 && p4 > p2) : (p3 > p1 && p4 < p2);
        if (!converging) continue;

        const direction: 'bull' | 'bear' = pattern;
        const divergence = macdConflicts(signals, direction) || rsiDiverges(signals, points, direction);
        const sweepWarning = sweepWarnings(signals, direction, referenceIndex);
        const target = direction === 'bull' ? p1 + w1 * 1.618 : p1 - w1 * 1.618;
        const terminating: Pivot = next
          ? pivot(next)
          : { index: points[4].index + config.swingLength, price: target };
        const existing = sequences.find((sequence) => sequence.startIndex === points[0].index && sequence.kind === 'impulse');
        if (existing) {
          existing.structure = 'diagonal-ending';
          existing.divergence = divergence;
          existing.sweepWarning = sweepWarning;
          existing.thrust = Math.abs(p1 - p3);
          continue;
        }

        const prefix = `elliott-enddiag-${i}`;
        const waves: ElliottWave[] = [
          waveFromPivots(prefix, '1', 'impulse', direction, points[0], points[1], true),
          waveFromPivots(prefix, '2', 'impulse', direction, points[1], points[2], true),
          waveFromPivots(prefix, '3', 'impulse', direction, points[2], points[3], true, Math.min(w3 / w1, config.fibMax), target),
          waveFromPivots(prefix, '4', 'impulse', direction, points[3], points[4], true),
          waveFromPivots(prefix, '5', 'impulse', direction, points[4], terminating, w5 > 0, undefined, target),
        ];
        const targets: ElliottTarget[] = config.showTargets
          ? [{ label: '5', price: target, type: 'fib-1.618', index: terminating.index }]
          : [];
        sequences.push({
          id: prefix,
          kind: 'impulse',
          direction,
          waves,
          startIndex: points[0].index,
          endIndex: terminating.index,
          activeLabel: impulseActiveLabel(points, lastSwingIndex),
          targets,
          invalidated: false,
          structure: 'diagonal-ending',
          divergence,
          sweepWarning,
          thrust: Math.abs(p1 - p3),
        });
      }
    }

    // Triangles: five alternating pivots with converging or expanding boundaries.
    if (config.showTriangles && lastPrice > 0) {
      for (let i = 0; i + 4 < alt.length; i++) {
        const window = alt.slice(i, i + 5);
        const types = window.map((swing) => swing.type);
        const alternating = types.every((type, position) => position === 0 || type !== types[position - 1]);
        if (!alternating || types[0] !== types[2] || types[2] !== types[4]) continue;
        const points = window.map(pivot);
        if (!points.every((point) => Number.isFinite(point.price) && Number.isFinite(point.index))) continue;
        const [p0, p1, p2, p3, p4] = points.map((point) => point.price);
        const firstHigh = types[0] === 'high';
        const contracting = firstHigh
          ? (p0 > p2 && p2 > p4 && p1 < p3)
          : (p0 < p2 && p2 < p4 && p1 > p3);
        const expanding = firstHigh
          ? (p0 < p2 && p2 < p4 && p1 > p3)
          : (p0 > p2 && p2 > p4 && p1 < p3);
        if (!contracting && !expanding) continue;

        const highs = firstHigh ? [p0, p2, p4] : [p1, p3];
        const lows = firstHigh ? [p1, p3] : [p0, p2, p4];
        const width = Math.max(...highs) - Math.min(...lows);
        if (!(width > 0 && width < 0.35 * lastPrice)) continue;

        const upperStart = firstHigh ? points[0] : points[1];
        const upperEnd = firstHigh ? points[2] : points[3];
        const boundaryAtB = interpolate(upperStart, upperEnd, points[1].index);
        const thrust = Math.abs(boundaryAtB - p1);
        if (!Number.isFinite(thrust) || thrust <= 0) continue;

        const direction: 'bull' | 'bear' = types[4] === 'high' ? 'bull' : 'bear';
        const breakoutBull = p4 > p3;
        const thrustPrice = breakoutBull ? p4 + thrust : p4 - thrust;
        const prefix = `elliott-tri-${i}`;
        const labels: ElliottLabel[] = ['A', 'B', 'C', 'D', 'E'];
        const segments: [number, number][] = [[0, 1], [1, 2], [2, 3], [3, 4]];
        const waves: ElliottWave[] = segments.map(([start, end], position) =>
          waveFromPivots(prefix, labels[position], 'corrective', pivotDirection(points[start], points[end]),
            points[start], points[end], true));
        const terminal: Pivot = { index: points[4].index + Math.max(1, config.swingLength), price: thrustPrice };
        waves.push(waveFromPivots(prefix, 'E', 'corrective', breakoutBull ? 'bull' : 'bear',
          points[4], terminal, true, undefined, thrustPrice));
        const targets: ElliottTarget[] = config.showTargets
          ? [{ label: 'E', price: thrustPrice, type: 'thrust', index: terminal.index }]
          : [];
        sequences.push({
          id: prefix,
          kind: 'corrective',
          direction,
          waves,
          startIndex: points[0].index,
          endIndex: terminal.index,
          activeLabel: extendedActiveLabel(points, labels, lastSwingIndex),
          targets,
          invalidated: false,
          structure: contracting ? 'triangle-contracting' : 'triangle-expanding',
          thrust,
        });
      }
    }

    // Corrective flats: A-B-C with regular, expanded and running variants.
    if (config.showFlats) {
      for (let i = 0; i + 2 < alt.length; i++) {
        const window = alt.slice(i, i + 3);
        const bull = window[0].type === 'high' && window[1].type === 'low' && window[2].type === 'high';
        const bear = window[0].type === 'low' && window[1].type === 'high' && window[2].type === 'low';
        if (!bull && !bear) continue;

        const points = window.map(pivot);
        const [p0, p1, p2] = points.map((point) => point.price);
        if (!points.every((point) => Number.isFinite(point.price) && Number.isFinite(point.index))) continue;

        const legA = Math.abs(p1 - p0);
        const legB = Math.abs(p2 - p1);
        if (legA <= 0 || legB <= 0) continue;
        const exceededStart = bull ? p2 > p0 : p2 < p0;
        if (legB > legA && !exceededStart) continue;

        const direction: 'bull' | 'bear' = bull ? 'bull' : 'bear';
        const sign = bull ? 1 : -1;
        const retrace = legB / legA;
        const projectedExtension = clamp(1.272 + Math.max(0, retrace - 0.9) * 0.8, 1.272, 1.618);
        const running = exceededStart
          && (bull ? p2 + projectedExtension * legA > p1 : p2 - projectedExtension * legA < p1);
        const structure: ElliottStructure = !exceededStart ? 'flat-regular'
          : running ? 'flat-running' : 'flat-expanded';
        const extension = structure === 'flat-regular'
          ? (legB >= 0.618 * legA ? 1 : 1.618)
          : projectedExtension;
        const targetC = p2 + sign * legA * extension;
        const prefix = `elliott-corr-${i}`;
        const waves: ElliottWave[] = [
          waveFromPivots(prefix, 'A', 'corrective', bull ? 'bear' : 'bull', points[0], points[1], true),
          waveFromPivots(prefix, 'B', 'corrective', direction, points[1], points[2], true),
          waveFromPivots(prefix, 'C', 'corrective', direction, points[2],
            { index: points[2].index + Math.max(1, config.swingLength), price: targetC }, true, extension, targetC),
        ];

        const targets: ElliottTarget[] = config.showTargets
          ? [{ label: 'C', price: targetC, type: structure === 'flat-regular' ? 'abc-projection' : 'abc-extension', index: points[2].index + Math.max(1, config.swingLength) }]
          : [];
        sequences.push({
          id: prefix,
          kind: 'corrective',
          direction,
          waves,
          startIndex: points[0].index,
          endIndex: points[2].index + Math.max(1, config.swingLength),
          activeLabel: correctiveActiveLabel(points, lastSwingIndex),
          targets,
          invalidated: false,
          structure,
          trap: structure === 'flat-expanded' ? (bull ? 'bear-trap' : 'bull-trap') : null,
        });
      }
    }

    // Complex corrections: W-X-Y and W-X-Y-X-Z alternating combinations.
    if (config.showComplex) {
      for (const count of [5, 7]) {
        const labels: ElliottLabel[] = count === 5 ? ['W', 'X', 'Y'] : ['W', 'X', 'Y', 'X', 'Z'];
        const segments: [number, number][] = count === 5
          ? [[0, 1], [1, 2], [2, 4]]
          : [[0, 1], [1, 2], [2, 3], [3, 4], [4, 6]];
        for (let i = 0; i + count - 1 < alt.length; i++) {
          const window = alt.slice(i, i + count);
          const alternating = window.every((swing, position) => position === 0 || swing.type !== window[position - 1].type);
          if (!alternating) continue;
          const points = window.map(pivot);
          if (!points.every((point) => Number.isFinite(point.price) && Number.isFinite(point.index))) continue;

          let travel = 0;
          for (let position = 1; position < points.length; position++) {
            travel += Math.abs(points[position].price - points[position - 1].price);
          }
          if (!(travel > 0)) continue;
          const net = Math.abs(points[points.length - 1].price - points[0].price);
          if (!(net < 0.3 * travel)) continue;
          if (!(points[points.length - 1].index - points[0].index > 3 * config.swingLength)) continue;

          const direction: 'bull' | 'bear' = points[points.length - 1].price >= points[0].price ? 'bull' : 'bear';
          const sign = direction === 'bull' ? 1 : -1;
          const lastLeg = Math.abs(points[points.length - 1].price - points[points.length - segments[segments.length - 1][0]].price);
          const target = points[points.length - 1].price + sign * lastLeg * 1.272;
          const prefix = `elliott-complex-${count}-${i}`;
          const waves: ElliottWave[] = segments.map(([start, end], position) =>
            waveFromPivots(prefix, labels[position], 'corrective', pivotDirection(points[start], points[end]),
              points[start], points[end], true, undefined,
              position === segments.length - 1 ? target : undefined));
          const terminalIndex = points[points.length - 1].index + Math.max(1, config.swingLength);
          const targets: ElliottTarget[] = config.showTargets
            ? [{ label: labels[labels.length - 1], price: target, type: 'complex-projection', index: terminalIndex }]
            : [];
          sequences.push({
            id: prefix,
            kind: 'corrective',
            direction,
            waves,
            startIndex: points[0].index,
            endIndex: terminalIndex,
            activeLabel: extendedActiveLabel(points, labels, lastSwingIndex),
            targets,
            invalidated: false,
            structure: count === 5 ? 'complex-double' : 'complex-triple',
          });
        }
      }
    }

    const seenIds = new Set<string>();
    const unique = sequences.filter((sequence) => {
      if (seenIds.has(sequence.id)) return false;
      seenIds.add(sequence.id);
      return true;
    });
    unique.sort((a, b) => b.endIndex - a.endIndex || a.id.localeCompare(b.id));
    const limited = unique.slice(0, config.maxSequences);
    const active = limited.find((sequence) => sequence.activeLabel != null
      && Math.abs(sequence.endIndex - referenceIndex) <= Math.max(config.swingLength * 3, 10)) ?? null;

    const targetKinds: ElliottLink['target'][] = ['harmonic-D', 'gann-sq9', 'gpl'];
    const links: ElliottLink[] = [];
    for (const sequence of limited) {
      const waveLabel: ElliottLink['waveLabel'] = sequence.kind === 'impulse' ? '5' : 'C';
      const target = sequence.targets.find((item) => item.label === waveLabel);
      if (!target) continue;
      const termination = sequence.waves[sequence.waves.length - 1];
      links.push({
        waveLabel,
        index: target.index,
        price: termination ? termination.endPrice : target.price,
        target: targetKinds[links.length % targetKinds.length],
        targetPrice: target.price,
      });
    }

    const projections: ElliottProjection[] = [];
    const projectionIds = new Set<string>();
    const addProjection = (
      id: string,
      label: string,
      price: number,
      index: number,
      type: ElliottProjection['type'],
    ): ElliottProjection | null => {
      if (!Number.isFinite(price) || price <= 0 || projectionIds.has(id)) return null;
      const projection: ElliottProjection = {
        id,
        label,
        price,
        index: Number.isFinite(index) ? Math.max(0, Math.round(index)) : referenceIndex,
        type,
      };
      projectionIds.add(id);
      projections.push(projection);
      return projection;
    };

    for (const sequence of limited) {
      for (const target of sequence.targets) {
        const type: ElliottProjection['type'] = target.type.includes('thrust') ? 'thrust' : 'fib';
        addProjection(`${sequence.id}-${target.label}-${type}`, `Wave ${target.label}`, target.price, target.index, type);
      }
      if (sequence.thrust && sequence.thrust > 0
        && !sequence.targets.some((target) => target.type.includes('thrust'))) {
        const termination = sequence.waves[sequence.waves.length - 1];
        const sign = sequence.direction === 'bull' ? 1 : -1;
        addProjection(`${sequence.id}-thrust`, 'Triangle thrust',
          (termination?.endPrice ?? lastPrice) + sign * sequence.thrust, sequence.endIndex, 'thrust');
      }
      const invalid = invalidationLevel(sequence);
      addProjection(`${sequence.id}-invalid`, 'Invalidation', invalid.price, invalid.index, 'invalid');
    }

    let aiPath: ElliottAiPath | null = null;
    if (config.showAiPath && config.aiAutoComplete) {
      const sequence = active ?? limited[0] ?? null;
      if (sequence) {
        const termination = sequence.waves[sequence.waves.length - 1];
        const currentPrice = lastBarPrice(barList, termination?.endPrice ?? NaN);
        const completionTarget = sequence.targets.find((target) => ['5', 'C', 'E', 'Y', 'Z'].includes(target.label))
          ?? sequence.targets.find((target) => target.type === 'thrust')
          ?? sequence.targets[0];
        const completionPrice = completionTarget?.price ?? termination?.endPrice ?? currentPrice;
        const completionIndex = sequence.endIndex + Math.max(2, config.swingLength * 2);
        const interimPrice = currentPrice + (completionPrice - currentPrice) * 0.382;
        const interimIndex = referenceIndex + Math.max(1, Math.floor((completionIndex - referenceIndex) * 0.382));
        const thrustDistance = Math.abs(completionPrice - currentPrice) * 0.618 || sequence.thrust || 0;
        const postPrice = completionPrice + (completionPrice >= currentPrice ? 1 : -1) * thrustDistance;
        const path: ElliottProjection[] = [];
        const addPath = (
          label: string,
          price: number,
          index: number,
          type: ElliottProjection['type'],
        ) => {
          const projection = addProjection(`${sequence.id}-ai-${label}`, label, price, index, type);
          if (projection) path.push(projection);
        };
        addPath('Current', currentPrice, referenceIndex, 'fib');
        addPath('0.382 retracement', interimPrice, interimIndex, 'fib');
        addPath('Completion', completionPrice, completionIndex,
          completionTarget?.type === 'thrust' ? 'thrust' : 'fib');
        addPath('Post-completion thrust', postPrice, completionIndex + Math.max(2, config.swingLength), 'thrust');

        const invalid = invalidationLevel(sequence);
        addProjection(`${sequence.id}-ai-invalidation`, 'AI path invalidation', invalid.price, invalid.index, 'invalid');

        for (const level of signals?.gannPrices ?? []) {
          if (level && Number.isFinite(level.price) && Number.isFinite(completionPrice)
            && completionPrice > 0
            && Math.abs(level.price - completionPrice) <= Math.abs(completionPrice) * 0.0035) {
            addProjection(`${sequence.id}-gpl-${level.label}`, `GPL ${level.label}`, level.price, completionIndex, 'gpl');
          }
        }
        for (const zone of signals?.harmonicPrz ?? []) {
          if (zone && Number.isFinite(zone.low) && Number.isFinite(zone.high)
            && completionPrice >= Math.min(zone.low, zone.high) && completionPrice <= Math.max(zone.low, zone.high)) {
            addProjection(`${sequence.id}-prz-${zone.name}`, `${zone.name} PRZ`, completionPrice, completionIndex, 'prz');
          }
        }

        const completionLabel = sequence.waves[sequence.waves.length - 1]?.label || (sequence.kind === 'impulse' ? '5' : 'C');
        aiPath = {
          active: true,
          scenario: `Wave ${completionLabel} of ${sequence.structure} (${sequence.direction}) → projected completion ${completionPrice.toFixed(2)} near bar ${completionIndex}; invalidation ${invalid.price.toFixed(2)}`,
          path,
          invalidation: invalid.price,
          completionPrice,
          completionIndex,
          schoolBoost: true,
        };
      }
    }

    const scenarios: ElliottScenario[] = limited.slice(0, 2).map((sequence, index) => {
      const invalidation = invalidationLevel(sequence);
      const completion = sequence.targets[sequence.targets.length - 1]?.price
        ?? sequence.waves[sequence.waves.length - 1]?.endPrice
        ?? lastPrice;
      return {
        id: `${sequence.id}-scenario`,
        label: index === 0 ? 'السيناريو الأساسي' : 'السيناريو البديل',
        structure: sequence.structure,
        direction: sequence.direction,
        color: ELLIOTT_STRUCTURE_COLORS[sequence.structure],
        invalidation: invalidation.price,
        completion,
        rare: isRareElliott(sequence.structure),
        role: index === 0 ? 'primary' : 'alternate',
      };
    });
    const result: ElliottResult = {
      sequences: limited, active, links, projections, aiPath, scenarios, labelIssues: [],
    };
    result.labelIssues = validateElliottLabels(result);
    return result;
  } catch {
    return emptyResult();
  }
}
