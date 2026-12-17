/**
 * Classic price/oscillator divergence detection (pure, erasable types).
 * Bearish: price higher high while oscillator lower high.
 * Bullish: price lower low while oscillator higher low.
 * Swing oscillator values use the extreme within +/-2 bars of the swing.
 */

export interface DivergenceSwingLike {
  index: number;
  price: number;
  type: 'high' | 'low';
}

export interface DivergenceSignal {
  kind: 'bullish' | 'bearish';
  /** Bar indices (oscillator/analysis space) of the two swings. */
  i1: number;
  i2: number;
  /** Swing prices on the price chart. */
  p1: number;
  p2: number;
  /** Oscillator values at the swings. */
  o1: number;
  o2: number;
}

function oscAtSwing(osc: number[], idx: number, type: 'high' | 'low'): number {
  let best = NaN;
  for (let k = Math.max(0, idx - 2); k <= Math.min(osc.length - 1, idx + 2); k++) {
    const v = osc[k];
    if (!Number.isFinite(v)) continue;
    if (!Number.isFinite(best) || (type === 'high' ? v > best : v < best)) best = v;
  }
  return best;
}

export function detectDivergences(
  swings: DivergenceSwingLike[],
  osc: number[],
  opts?: { maxSignals?: number; minSeparation?: number },
): DivergenceSignal[] {
  if (!osc.length || swings.length < 4) return [];
  const minSep = opts?.minSeparation ?? 5;
  const out: DivergenceSignal[] = [];
  const highs = swings.filter((s) => s.type === 'high');
  const lows = swings.filter((s) => s.type === 'low');
  for (let k = 1; k < highs.length; k++) {
    const a = highs[k - 1]; const b = highs[k];
    if (b.index - a.index < minSep) continue;
    const o1 = oscAtSwing(osc, a.index, 'high');
    const o2 = oscAtSwing(osc, b.index, 'high');
    if (!Number.isFinite(o1) || !Number.isFinite(o2)) continue;
    if (b.price > a.price && o2 < o1) {
      out.push({ kind: 'bearish', i1: a.index, i2: b.index, p1: a.price, p2: b.price, o1, o2 });
    }
  }
  for (let k = 1; k < lows.length; k++) {
    const a = lows[k - 1]; const b = lows[k];
    if (b.index - a.index < minSep) continue;
    const o1 = oscAtSwing(osc, a.index, 'low');
    const o2 = oscAtSwing(osc, b.index, 'low');
    if (!Number.isFinite(o1) || !Number.isFinite(o2)) continue;
    if (b.price < a.price && o2 > o1) {
      out.push({ kind: 'bullish', i1: a.index, i2: b.index, p1: a.price, p2: b.price, o1, o2 });
    }
  }
  out.sort((x, y) => y.i2 - x.i2);
  return out.slice(0, opts?.maxSignals ?? 6);
}
