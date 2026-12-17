/**
 * Confluence alerts (owner feature): ONE high-precision alert when three
 * independent evidences meet at the same price with the same direction —
 * an Ironclad level, a liquidity sweep/manipulation, and a strong harmonic
 * PRZ. The stop sits behind the cluster edge; TP1 pays at least 1.5R.
 * Pure/erasable-types module (also unit-runnable under node type stripping).
 */

export interface ConfluencePatternLike {
  name: string;
  direction: 'bull' | 'bear';
  score: number;
  completed: boolean;
  prz: { low: number; high: number };
  tp1: number;
  tp2: number;
  sl: number;
  points: { D: { index: number; price: number } };
}

export interface ConfluenceIronLike {
  type: 'SUPPORT' | 'RESISTANCE';
  price: number;
  touches: number;
}

export interface ConfluenceManipulationLike {
  type: string;
  levelPrice: number;
  index: number;
  direction: string;
}

export interface ConfluenceAlert {
  patternName: string;
  direction: 'long' | 'short';
  score: number;
  entry: number;
  sl: number;
  tp1: number;
  tp2: number;
  rr: number;
  ironPrice: number;
}

export function detectConfluenceAlerts(
  patterns: ConfluencePatternLike[],
  ironclad: ConfluenceIronLike[],
  manipulations: ConfluenceManipulationLike[],
  opts?: { minScore?: number; maxAlerts?: number },
): ConfluenceAlert[] {
  const minScore = opts?.minScore ?? 65;
  const maxAlerts = opts?.maxAlerts ?? 3;
  const out: ConfluenceAlert[] = [];
  const ranked = [...patterns].sort((a, b) => b.score - a.score);
  for (const pattern of ranked) {
    if (!Number.isFinite(pattern.score) || pattern.score < minScore) continue;
    const mid = (pattern.prz.low + pattern.prz.high) / 2;
    if (!(mid > 0) || !Number.isFinite(mid)) continue;
    const bull = pattern.direction === 'bull';
    const wantType = bull ? 'SUPPORT' : 'RESISTANCE';
    const wantDir = bull ? 'bull' : 'bear';
    const iron = ironclad
      .filter((level) => level
        && level.type === wantType
        && level.touches >= 2
        && Number.isFinite(level.price)
        && ((level.price >= pattern.prz.low * 0.995 && level.price <= pattern.prz.high * 1.005)
          || Math.abs(level.price - mid) <= mid * 0.006))
      .sort((a, b) => Math.abs(a.price - mid) - Math.abs(b.price - mid))[0];
    if (!iron) continue;
    const dIndex = pattern.points?.D?.index ?? 0;
    const swept = manipulations.some((event) => event
      && (event.type === 'CONFIRMED' || event.type === 'MANIPULATION')
      && event.direction === wantDir
      && Number.isFinite(event.levelPrice)
      && Math.abs(event.levelPrice - mid) <= mid * 0.008
      && event.index >= dIndex - 300
      && event.index <= dIndex + 60);
    if (!swept) continue;
    const edge = bull ? Math.min(iron.price, pattern.prz.low) : Math.max(iron.price, pattern.prz.high);
    const sl = bull ? edge * (1 - 0.0005) : edge * (1 + 0.0005);
    const risk = Math.abs(mid - sl);
    if (!(risk > 0)) continue;
    const sign = bull ? 1 : -1;
    const rrRaw = Math.abs(pattern.tp1 - mid) / risk;
    const tp1 = rrRaw >= 1.5 ? pattern.tp1 : mid + sign * risk * 1.5;
    const rr2Raw = Math.abs(pattern.tp2 - mid) / risk;
    const tp2 = rr2Raw >= 2.5 ? pattern.tp2 : mid + sign * risk * 2.5;
    out.push({
      patternName: pattern.name,
      direction: bull ? 'long' : 'short',
      score: Math.round(pattern.score),
      entry: mid,
      sl,
      tp1,
      tp2,
      rr: Math.round((Math.abs(tp1 - mid) / risk) * 10) / 10,
      ironPrice: iron.price,
    });
    if (out.length >= maxAlerts) break;
  }
  return out;
}
