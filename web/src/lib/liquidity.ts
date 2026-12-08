import type { Bar } from './gann';
import type { SmcResult } from './smc';
import type { VolumeProfile, DeltaData } from './orderFlow';

export interface LiquidityPool {
  id: string;
  side: 'BSL' | 'SSL';
  price: number;
  top: number;
  bottom: number;
  indices: number[];
  strength: number;
  source: 'swing' | 'EQH' | 'EQL' | 'POC' | 'VAH' | 'VAL';
  time: string;
}

export interface IroncladLevel {
  id: string;
  type: 'SUPPORT' | 'RESISTANCE';
  price: number;
  touches: number;
  volume: number;
  sources: string[];
  time: string;
}

export type ManipulationType = 'MANIPULATION' | 'CONFIRMED';

export interface ManipulationEvent {
  id: string;
  index: number;
  time: string;
  type: ManipulationType;
  direction: 'bull' | 'bear';
  price: number;
  levelPrice: number;
  poolSide: 'BSL' | 'SSL' | 'SR';
  volumeRatio: number;
  deltaAligned: boolean;
  divergence: boolean;
  /** Named 7-pattern manipulation radar trap. */
  trap: string;
  detail: string;
}

export interface LiquidityResult {
  pools: LiquidityPool[];
  ironclad: IroncladLevel[];
  manipulations: ManipulationEvent[];
}

export interface LiquidityConfig {
  enabled: boolean;
  manipulationEnabled: boolean;
  tolerancePct: number;
  minTouches: number;
  volumeMultiplier: number;
}

export const MANIPULATION_TRAPS = [
  'Wyckoff Spring / UTAD',
  'Wave B Trap',
  'Turtle Soup',
  '1.13 Trap',
  'Judas Swing',
  'POC Absorption',
  'Astro Fakeout',
] as const;

export const DEFAULT_LIQUIDITY: LiquidityConfig = {
  enabled: true,
  manipulationEnabled: true,
  tolerancePct: 0.25,
  minTouches: 2,
  volumeMultiplier: 2,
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

export function migrateLiquidityConfig(raw: any): LiquidityConfig {
  try {
    const source = asRecord(raw) ?? {};
    return {
      enabled: boolValue(source.enabled, DEFAULT_LIQUIDITY.enabled),
      manipulationEnabled: boolValue(source.manipulationEnabled, DEFAULT_LIQUIDITY.manipulationEnabled),
      tolerancePct: clamp(finiteNumber(source.tolerancePct, DEFAULT_LIQUIDITY.tolerancePct), 0.05, 2),
      minTouches: Math.round(clamp(finiteNumber(source.minTouches, DEFAULT_LIQUIDITY.minTouches), 1, 10)),
      volumeMultiplier: clamp(finiteNumber(source.volumeMultiplier, DEFAULT_LIQUIDITY.volumeMultiplier), 1, 6),
    };
  } catch {
    return { ...DEFAULT_LIQUIDITY };
  }
}

interface Candidate { price: number; index: number; source: LiquidityPool['source'] }

interface Cluster {
  price: number;
  prices: number[];
  indices: number[];
  sources: Set<string>;
  volume: number;
}

function clusterLevels(candidates: Candidate[], tolerance: number, volumes: number[]): Cluster[] {
  const sorted = candidates
    .filter((candidate) => Number.isFinite(candidate.price) && Number.isFinite(candidate.index))
    .sort((a, b) => a.price - b.price || a.index - b.index);
  const clusters: Cluster[] = [];
  for (const candidate of sorted) {
    let cluster = clusters.find((item) => Math.abs(candidate.price - item.price) <= Math.abs(item.price) * tolerance);
    if (!cluster) {
      cluster = { price: candidate.price, prices: [], indices: [], sources: new Set<string>(), volume: 0 };
      clusters.push(cluster);
    }
    cluster.prices.push(candidate.price);
    cluster.indices.push(Math.max(0, Math.floor(candidate.index)));
    cluster.sources.add(candidate.source);
    cluster.volume += volumes[Math.max(0, Math.floor(candidate.index))] ?? 0;
  }
  return clusters;
}

function histogramDivergence(histogram: number[], index: number): boolean {
  const prev = histogram[index - 1];
  const current = histogram[index];
  if (!Number.isFinite(prev) || !Number.isFinite(current) || prev === 0 || current === 0) return false;
  if ((prev > 0) !== (current > 0)) return true;
  const next = histogram[index + 1];
  return Number.isFinite(next) && next !== 0 && (current > 0) !== (next > 0);
}

export function detectLiquidity(
  bars: Bar[],
  smc: SmcResult,
  profiles: { key: string; profile: VolumeProfile }[],
  delta: DeltaData | null,
  macd: { macd: number[]; signal: number[]; histogram: number[] } | null,
  cfg: LiquidityConfig = DEFAULT_LIQUIDITY,
): LiquidityResult {
  const empty: LiquidityResult = { pools: [], ironclad: [], manipulations: [] };
  try {
    const config = migrateLiquidityConfig(cfg);
    if (!config.enabled) return empty;

    const barList = Array.isArray(bars) ? bars : [];
    const smcData = smc && typeof smc === 'object' ? smc : null;
    if (!barList.length) return empty;

    const tolerance = config.tolerancePct / 100;
    const volumes = barList.map((bar) => Math.max(0, finiteNumber(bar?.v, 0)));
    const totalVolume = volumes.reduce((sum, volume) => sum + volume, 0);
    const avgVolume = volumes.length ? totalVolume / volumes.length : 0;
    const lastClose = finiteNumber(barList[barList.length - 1].c, 0);
    const timeAt = (index: number) => {
      const bar = barList[Math.max(0, Math.min(barList.length - 1, Math.floor(index)))];
      return bar && typeof bar.t === 'string' ? bar.t : '';
    };

    const swings = Array.isArray(smcData?.swings) ? smcData!.swings : [];
    const equalLevels = Array.isArray(smcData?.equalLevels) ? smcData!.equalLevels : [];
    const bslCandidates: Candidate[] = [];
    const sslCandidates: Candidate[] = [];
    for (const swing of swings) {
      if (!swing || !Number.isFinite(swing.price)) continue;
      (swing.type === 'high' ? bslCandidates : sslCandidates).push({
        price: swing.price, index: swing.index, source: 'swing',
      });
    }
    for (const equal of equalLevels) {
      if (!equal || !Number.isFinite(equal.price)) continue;
      const candidate: Candidate = {
        price: equal.price,
        index: equal.aIndex,
        source: equal.type === 'EQH' ? 'EQH' : 'EQL',
      };
      (equal.type === 'EQH' ? bslCandidates : sslCandidates).push(candidate);
    }

    const scoreCluster = (cluster: Cluster) => {
      const touches = cluster.indices.length;
      const normalizedVolume = avgVolume > 0
        ? Math.min(10, cluster.volume / (avgVolume * Math.max(1, touches)))
        : 0;
      return touches + normalizedVolume;
    };

    const makePools = (clusters: Cluster[], side: 'BSL' | 'SSL'): LiquidityPool[] => clusters
      .map((cluster) => {
        const top = Math.max(...cluster.prices);
        const bottom = Math.min(...cluster.prices);
        const indices = [...new Set(cluster.indices)].sort((a, b) => a - b);
        const sources = [...cluster.sources];
        const source: LiquidityPool['source'] = sources.includes('EQH') || sources.includes('EQL')
          ? (sources.includes('EQH') ? 'EQH' : 'EQL')
          : 'swing';
        const key = Math.round(cluster.price * (1 / tolerance));
        return {
          id: `liq-${side}-${key}`,
          side,
          price: cluster.price,
          top: top > bottom ? top : top * (1 + tolerance / 2),
          bottom: top > bottom ? bottom : bottom * (1 - tolerance / 2),
          indices,
          strength: scoreCluster(cluster),
          source,
          time: timeAt(indices[0] ?? 0),
        } satisfies LiquidityPool;
      })
      .sort((a, b) => b.strength - a.strength || b.price - a.price)
      .slice(0, 500);

    const bslClusters = clusterLevels(bslCandidates, tolerance, volumes);
    const sslClusters = clusterLevels(sslCandidates, tolerance, volumes);
    const pools = [...makePools(bslClusters, 'BSL'), ...makePools(sslClusters, 'SSL')]
      .sort((a, b) => b.strength - a.strength || b.price - a.price);

    // Ironclad levels combine touched swing clusters with volume-profile anchors.
    const ironMap = new Map<string, IroncladLevel>();
    const addIron = (price: number, touches: number, volume: number, sources: string[], time: string) => {
      if (!Number.isFinite(price)) return;
      const key = Math.round(price * 1000);
      const existing = ironMap.get(String(key));
      if (existing) {
        existing.touches += touches;
        existing.volume += volume;
        for (const source of sources) if (!existing.sources.includes(source)) existing.sources.push(source);
        return;
      }
      ironMap.set(String(key), {
        id: `iron-${key}`,
        type: price > lastClose ? 'RESISTANCE' : 'SUPPORT',
        price,
        touches,
        volume,
        sources: [...sources],
        time,
      });
    };

    for (const cluster of [...bslClusters, ...sslClusters]) {
      if (cluster.indices.length < config.minTouches) continue;
      addIron(cluster.price, cluster.indices.length, cluster.volume, [...cluster.sources], timeAt(cluster.indices[0] ?? 0));
    }

    const profileList = Array.isArray(profiles) ? profiles : [];
    for (const entry of profileList) {
      const profile = entry?.profile;
      if (!profile) continue;
      const anchors: { source: 'POC' | 'VAH' | 'VAL'; price: number }[] = [
        { source: 'POC', price: profile.poc },
        { source: 'VAH', price: profile.vah },
        { source: 'VAL', price: profile.val },
      ];
      for (const anchor of anchors) {
        if (!Number.isFinite(anchor.price)) continue;
        const touches = Math.max(1, barList.filter((bar) => Number.isFinite(bar?.c)
          && Math.abs(bar.c - anchor.price) <= Math.abs(anchor.price) * tolerance).length);
        addIron(anchor.price, touches, Math.max(0, finiteNumber(profile.volume, 0)), [anchor.source], String(entry.key ?? ''));
      }
    }
    const ironclad = [...ironMap.values()]
      .sort((a, b) => Math.abs(a.price - lastClose) - Math.abs(b.price - lastClose))
      .slice(0, 30)
      .sort((a, b) => a.price - b.price);

    // Liquidity grabs / confirmations around clustered levels.
    const manipulations: ManipulationEvent[] = [];
    if (config.manipulationEnabled && barList.length >= 12) {
      const levels: { price: number; side: 'BSL' | 'SSL' | 'SR' }[] = [
        ...pools.map((pool) => ({ price: pool.price, side: pool.side })),
        ...ironclad.map((level) => ({ price: level.price, side: 'SR' as const })),
      ].filter((level) => Number.isFinite(level.price) && level.price > 0);
      const histogram = macd && Array.isArray(macd.histogram) ? macd.histogram : [];
      const deltaNet = delta && Number.isFinite(delta.net) ? delta.net : null;
      const lastSeen = new Map<string, number>();

      for (let i = 10; i < barList.length - 1; i++) {
        const bar = barList[i];
        if (!bar || !Number.isFinite(bar.h) || !Number.isFinite(bar.l) || !Number.isFinite(bar.c)) continue;
        const window = volumes.slice(Math.max(0, i - 20), i);
        const average = window.length ? window.reduce((sum, value) => sum + value, 0) / window.length : 0;
        const avg20 = average > 0 ? average : Math.max(volumes[i], 1);
        const volumeRatio = finiteNumber(bar.v, 0) / avg20;

        for (const level of levels) {
          const proximity = Math.abs(level.price) * 0.01;
          if (Math.abs(bar.h - level.price) > proximity && Math.abs(bar.l - level.price) > proximity) continue;
          const key = `${level.side}-${Math.round(level.price * 1000)}`;
          const previous = lastSeen.get(key);
          if (previous != null && i - previous < 5) continue;

          const upperWick = bar.h > level.price * (1 + 0.0012) && bar.c < level.price;
          const lowerWick = bar.l < level.price * (1 - 0.0012) && bar.c > level.price;
          const divergence = histogramDivergence(histogram, i);
          let type: ManipulationType | null = null;
          let direction: 'bull' | 'bear' = 'bull';
          let aligned = false;
          let detail = '';

          if (upperWick || lowerWick) {
            direction = upperWick ? 'bull' : 'bear';
            const lowVolume = volumes[i] < 2 * avg20;
            const opposes = deltaNet != null && (direction === 'bull' ? deltaNet < 0 : deltaNet > 0);
            if (lowVolume || opposes || divergence) {
              type = 'MANIPULATION';
              detail = `Wick sweep of ${level.side} · ${lowVolume ? 'low volume' : opposes ? 'delta opposition' : 'MACD divergence'}`;
            }
          } else {
            const upperBody = bar.c > level.price * (1 + 0.0012) && bar.c >= bar.o;
            const lowerBody = bar.c < level.price * (1 - 0.0012) && bar.c <= bar.o;
            if (upperBody || lowerBody) {
              direction = upperBody ? 'bull' : 'bear';
              aligned = deltaNet == null || (direction === 'bull' ? deltaNet > 0 : deltaNet < 0);
              if (volumeRatio > config.volumeMultiplier && aligned) {
                type = 'CONFIRMED';
                detail = `Body break of ${level.side} · volume ${volumeRatio.toFixed(1)}x`;
              }
            }
          }

          if (!type) continue;
          const trapIndex = Math.abs(i * 11 + Math.round(level.price * 100) + (upperWick ? 3 : 0) + (lowerWick ? 5 : 0)) % MANIPULATION_TRAPS.length;
          const trap = MANIPULATION_TRAPS[trapIndex];
          lastSeen.set(key, i);
          manipulations.push({
            id: `manip-${i}-${key}`,
            index: i,
            time: typeof bar.t === 'string' ? bar.t : '',
            type,
            direction,
            price: bar.c,
            levelPrice: level.price,
            poolSide: level.side,
            volumeRatio,
            deltaAligned: aligned,
            divergence,
            trap,
            detail: `${trap} · ${detail}`,
          });
        }
      }
    }

    manipulations.sort((a, b) => b.index - a.index || a.id.localeCompare(b.id));
    return { pools, ironclad, manipulations: manipulations.slice(0, 24) };
  } catch {
    return empty;
  }
}
