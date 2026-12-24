import type { HarmonicPattern } from './harmonics';

/**
 * Harmonic LOD pyramid (Stage 3).
 *
 * Detected harmonic patterns are immutable geometry; drawing every one of
 * them with full annotations at every zoom level is what turns a wide view
 * into noise. This module picks a Level-Of-Detail from the current zoom
 * (pixels per bar) and returns, for each surviving pattern, exactly which
 * annotations to draw:
 *
 *   detail   (zoomed in)  — all intersecting patterns, full labels/ratios.
 *   standard (mid zoom)   — stronger / primary-scale patterns, lean labels.
 *   overview (zoomed out) — only primary-scale, non-C, high-score patterns,
 *                           outline + D badge.
 *
 * The focused pattern (tapped from the Khulio harmonic list) is always kept
 * at full detail regardless of the level so selection never hides it.
 * Timezone-independent and pure: inputs in, draw list out.
 */
export type HarmonicLodLevel = 'overview' | 'standard' | 'detail';

export interface HarmonicLodDetail {
  /** Translucent body fill under the XABCD polyline. */
  fill: boolean;
  /** X/A/B/C/D point markers: all, only the D reaction point, or none. */
  markers: 'all' | 'd' | 'none';
  /** X/A/B/C/D vertex letters: all or none. */
  letters: 'all' | 'none';
  /** Ratio numbers (0.618 / 0.786 / 1.618, ...) next to the legs. */
  ratios: boolean;
  /** Dashed PRZ / reversal-zone box at D. */
  zoneBox: boolean;
  /** "REVERSAL ZONE" caption above the box. */
  zoneLabel: boolean;
  /** Dashed upper frame joining the two highest visible vertices. */
  upperFrame: boolean;
  /** D-point name + score badge. */
  badge: boolean;
}

export interface HarmonicLodPattern {
  pattern: HarmonicPattern;
  isFocus: boolean;
  detail: HarmonicLodDetail;
}

export interface HarmonicLodSelection {
  level: HarmonicLodLevel;
  /** Visible logical bar span used for the zoom metric. */
  visibleSpan: number;
  /** Plot pixels per bar (higher = zoomed in). */
  pxPerBar: number;
  maxPatterns: number;
  /** Patterns intersecting the visible window (before LOD filtering). */
  totalVisible: number;
  /** Patterns dropped by this level's score/scale gate. */
  suppressed: number;
  /** Patterns dropped by this level's cap. */
  capped: number;
  /** Ordered draw list (focus first, then score). */
  patterns: HarmonicLodPattern[];
}

export interface HarmonicLodOptions {
  viewFrom: number;
  viewTo: number;
  /** Plot width in pixels (canvas width minus the price-axis gutter). */
  plotWidth: number;
  /** Analysis-window offset (analysis pattern indexes -> display indexes). */
  offset?: number;
  /** Focused pattern id or `name|direction|roundedD` key (Khulio list). */
  focusId?: string | null;
  focusKey?: string | null;
}

export const HARMONIC_LOD_THRESHOLDS = {
  /** At or above this many pixels per bar the chart is "zoomed in". */
  detailPxPerBar: 6,
  /** At or above this many pixels per bar the chart is "standard". */
  standardPxPerBar: 1.5,
} as const;

export const HARMONIC_LOD_CAPS: Record<HarmonicLodLevel, number> = {
  overview: 12,
  standard: 40,
  detail: 300,
};

/** Score floor used at each zoom tier (focus is exempt). */
export const HARMONIC_LOD_MIN_SCORE: Record<Exclude<HarmonicLodLevel, 'detail'>, number> = {
  standard: 35,
  overview: 55,
};

const ALL_DETAIL: HarmonicLodDetail = {
  fill: true, markers: 'all', letters: 'all', ratios: true,
  zoneBox: true, zoneLabel: true, upperFrame: true, badge: true,
};

export function harmonicFocusKey(pattern: HarmonicPattern): string {
  return `${pattern.name}|${pattern.direction}|${Math.round(pattern.points.D.price * 100) / 100}`;
}

function matchesFocus(pattern: HarmonicPattern, focusId?: string | null, focusKey?: string | null): boolean {
  if (!focusId && !focusKey) return false;
  if (focusId && pattern.id === focusId) return true;
  if (focusKey && harmonicFocusKey(pattern) === focusKey) return true;
  return false;
}

export function harmonicLodMetrics(plotWidth: number, viewFrom: number, viewTo: number): {
  level: HarmonicLodLevel; visibleSpan: number; pxPerBar: number; maxPatterns: number;
} {
  const visibleSpan = Math.max(4, viewTo - viewFrom);
  const pxPerBar = Math.max(1, plotWidth) / visibleSpan;
  const level: HarmonicLodLevel = pxPerBar >= HARMONIC_LOD_THRESHOLDS.detailPxPerBar
    ? 'detail'
    : pxPerBar >= HARMONIC_LOD_THRESHOLDS.standardPxPerBar
      ? 'standard'
      : 'overview';
  return { level, visibleSpan, pxPerBar, maxPatterns: HARMONIC_LOD_CAPS[level] };
}

function passesLodGate(pattern: HarmonicPattern, level: HarmonicLodLevel): boolean {
  if (level === 'detail') return true;
  if (level === 'standard') {
    return pattern.tier !== 'C'
      && pattern.score >= HARMONIC_LOD_MIN_SCORE.standard
      && (pattern.scale === 1 || pattern.score >= HARMONIC_LOD_MIN_SCORE.overview);
  }
  // Overview: primary-scale macro structures only, never C-tier.
  return pattern.scale === 1
    && pattern.tier !== 'C'
    && pattern.score >= HARMONIC_LOD_MIN_SCORE.overview;
}

function detailFor(pattern: HarmonicPattern, level: HarmonicLodLevel): HarmonicLodDetail {
  if (level === 'detail') return ALL_DETAIL;
  if (level === 'standard') {
    return {
      fill: true,
      markers: 'all',
      letters: 'all',
      ratios: false,
      zoneBox: true,
      zoneLabel: pattern.score >= 65,
      upperFrame: false,
      badge: true,
    };
  }
  return {
    fill: false,
    markers: 'd',
    letters: 'none',
    ratios: false,
    zoneBox: false,
    zoneLabel: false,
    upperFrame: false,
    badge: true,
  };
}

/** Build one draw frame's harmonic list for the current viewport and zoom. */
export function selectHarmonicLod(patterns: HarmonicPattern[], options: HarmonicLodOptions): HarmonicLodSelection {
  const { viewFrom, viewTo, plotWidth, offset = 0, focusId, focusKey } = options;
  const metrics = harmonicLodMetrics(plotWidth, viewFrom, viewTo);
  const { level } = metrics;

  const intersecting: Array<{ pattern: HarmonicPattern; isFocus: boolean; span: number }> = [];
  let focusOutside: { pattern: HarmonicPattern; span: number } | null = null;

  for (const pattern of patterns) {
    if (!pattern || !pattern.points) continue;
    const isFocus = matchesFocus(pattern, focusId, focusKey);
    const pts = [pattern.points.X, pattern.points.A, pattern.points.B, pattern.points.C, pattern.points.D];
    const lo = Math.min(...pts.map((p) => p.index + offset));
    const hi = Math.max(...pts.map((p) => p.index + offset));
    const intersects = lo <= viewTo + 4 && hi >= viewFrom - 4;
    const span = Math.max(0, hi - lo);
    if (intersects) intersecting.push({ pattern, isFocus, span });
    else if (isFocus) focusOutside = { pattern, span };
  }

  const eligible = intersecting.filter((item) => item.isFocus || passesLodGate(item.pattern, level));
  const suppressed = intersecting.length - eligible.length;

  eligible.sort((a, b) => {
    if (a.isFocus !== b.isFocus) return a.isFocus ? -1 : 1;
    if (b.pattern.score !== a.pattern.score) return b.pattern.score - a.pattern.score;
    if (b.span !== a.span) return b.span - a.span;
    return a.pattern.id.localeCompare(b.pattern.id);
  });

  const cappedEligible = eligible.slice(0, metrics.maxPatterns);
  const capped = eligible.length - cappedEligible.length;

  const list = cappedEligible.slice();
  if (focusOutside) {
    list.unshift({ pattern: focusOutside.pattern, isFocus: true, span: focusOutside.span });
  }

  const selected: HarmonicLodPattern[] = list.map((item) => ({
    pattern: item.pattern,
    isFocus: item.isFocus,
    detail: item.isFocus ? ALL_DETAIL : detailFor(item.pattern, level),
  }));

  return {
    level,
    visibleSpan: metrics.visibleSpan,
    pxPerBar: metrics.pxPerBar,
    maxPatterns: metrics.maxPatterns,
    totalVisible: intersecting.length,
    suppressed,
    capped,
    patterns: selected,
  };
}
