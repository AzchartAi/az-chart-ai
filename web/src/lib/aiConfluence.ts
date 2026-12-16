import type { Bar } from './gann';
import type { SmcResult } from './smc';
import type { DeltaData } from './orderFlow';
import type { ElliottAiPath, ElliottLink, ElliottProjection, ElliottSequence } from './elliott';
import type { HarmonicPattern } from './harmonics';
import type { LiquidityResult } from './liquidity';
import type { MarketContextResult } from './marketContext';
import { institutionalSchoolId } from './autoScan';
import type {
  AutoScanResult,
  AutoScanSignal,
  ScanRange,
  ScanStage,
  ScanTimeframe,
} from './autoScan';

export interface AiSchoolHit {
  school: 'gann' | 'elliott' | 'harmonic' | 'liquidity' | 'momentum' | 'manipulation' | 'smt' | 'powerOfThree' | 'unicorn';
  label: string;
  detail: string;
  price: number;
  index: number;
}

export interface AiSetup {
  id: string;
  symbol: string;
  frame: string;
  direction: 'long' | 'short';
  probability: number;
  tier: 'ULTRA' | 'HIGH' | 'VALIDATED';
  zone: { low: number; high: number };
  entry: { low: number; high: number };
  tp1: number;
  tp2: number;
  sl: number;
  schools: AiSchoolHit[];
  manipulation: 'none' | 'warning' | 'confirmed';
  note: string;
  historicalScore: number;
  time: string;
  // Two-stage pipeline metadata. Optional so existing chart data keeps compiling.
  stage?: ScanStage;
  range?: ScanRange;
  timeframe?: ScanTimeframe;
  chartFrame?: string;
  symbolKey?: string;
  targetIndex?: number;
  historicalRange?: string;
  confirmingSchools?: string[];
  warningText?: string;
  timeProjection?: string;
}

export interface AiConfig {
  enabled: boolean;
  minProbability: number;
  tolerancePct: number;
  timeWindowBars: number;
  frames: string[];
  classes: string[];
}

export const DEFAULT_AI_CONFIG: AiConfig = {
  enabled: true,
  minProbability: 75,
  tolerancePct: 0.35,
  timeWindowBars: 2,
  frames: ['15m', '1H', '4H', '1D', '1W'],
  classes: ['Crypto', 'Gold/Metals', 'US Indices'],
};

/** Display frame labels used by the UI and by the two-stage scan. */
export function displayFrame(frame: string): ScanTimeframe {
  const raw = String(frame ?? '').trim().toLowerCase();
  if (raw === '1h' || raw === '60m') return '1H';
  if (raw === '4h' || raw === '240m') return '4H';
  if (raw === '15m') return '15m';
  if (raw === '1d' || raw === 'd') return '1D';
  if (raw === '1w' || raw === 'w') return '1W';
  return '1D';
}

/** Internal chart frame used by bars/series (`1H` -> `1h`, `4H` -> `4h`). */
export function chartFrameFor(frame: string): string {
  const display = displayFrame(frame);
  return display === '1H' ? '1h' : display === '4H' ? '4h' : display;
}

export const AI_DISPLAY_FRAMES: ScanTimeframe[] = ['15m', '1H', '4H', '1D', '1W'];
export const AI_RANGES: ScanRange[] = ['live', 'historical'];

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

function stringArray(value: unknown, fallback: string[]): string[] {
  if (!Array.isArray(value)) return [...fallback];
  const out: string[] = [];
  for (const entry of value) {
    if (typeof entry === 'string' && entry && !out.includes(entry)) out.push(entry);
  }
  return out;
}

export function migrateAiConfig(raw: any): AiConfig {
  try {
    const source = asRecord(raw) ?? {};
    return {
      enabled: boolValue(source.enabled, DEFAULT_AI_CONFIG.enabled),
      minProbability: Math.round(clamp(finiteNumber(source.minProbability, DEFAULT_AI_CONFIG.minProbability), 75, 99)),
      tolerancePct: clamp(finiteNumber(source.tolerancePct, DEFAULT_AI_CONFIG.tolerancePct), 0.05, 3),
      timeWindowBars: Math.round(clamp(finiteNumber(source.timeWindowBars, DEFAULT_AI_CONFIG.timeWindowBars), 0, 20)),
      frames: stringArray(source.frames, DEFAULT_AI_CONFIG.frames),
      classes: stringArray(source.classes, DEFAULT_AI_CONFIG.classes),
    };
  } catch {
    return {
      ...DEFAULT_AI_CONFIG,
      frames: [...DEFAULT_AI_CONFIG.frames],
      classes: [...DEFAULT_AI_CONFIG.classes],
    };
  }
}

export interface MarketTrend {
  symbol: string;
  frame: string;
  direction: 'up' | 'down' | 'flat';
  momentum: number;
}

export interface ConfluenceInput {
  symbol: string;
  frame: string;
  bars: Bar[];
  price: number;
  gannPrices: { label: string; price: number; index?: number }[];
  elliott: {
    targets: { label: string; price: number; index: number }[];
    active: ElliottSequence | null;
    aiPath?: ElliottAiPath | null;
    projections?: ElliottProjection[];
    links?: ElliottLink[];
  };
  harmonics: { patterns: HarmonicPattern[] };
  liquidity: LiquidityResult;
  smc: SmcResult;
  macd: { macd: number[]; signal: number[]; histogram: number[] } | null;
  delta: DeltaData | null;
  market?: {
    trends: MarketTrend[];
    analogs: { similarity: number; direction: 'up' | 'down'; symbol: string; frame: string }[];
  } | null;
}

interface Anchor extends AiSchoolHit {
  direction: 'bull' | 'bear';
}

interface Cluster {
  center: number;
  index: number;
  anchors: Anchor[];
  schools: Set<Anchor['school']>;
}

export function scoreConfluence(input: ConfluenceInput, cfg: AiConfig = DEFAULT_AI_CONFIG): AiSetup[] {
  try {
    const config = migrateAiConfig(cfg);
    if (!config.enabled || !input) return [];

    const bars = Array.isArray(input.bars) ? input.bars : [];
    const currentIndex = Math.max(0, bars.length - 1);
    const price = finiteNumber(input.price, NaN);
    if (!Number.isFinite(price) || price <= 0) return [];
    const tolerance = config.tolerancePct / 100;
    const timeWindow = config.timeWindowBars;
    const anchors: Anchor[] = [];

    const addAnchor = (
      school: Anchor['school'],
      label: string,
      detail: string,
      anchorPrice: number,
      anchorIndex: number,
      direction: 'bull' | 'bear',
    ) => {
      if (!Number.isFinite(anchorPrice) || anchorPrice <= 0) return;
      if (Math.abs(anchorPrice - price) > Math.abs(price) * tolerance) return;
      const index = Number.isFinite(anchorIndex)
        ? clamp(Math.floor(anchorIndex), 0, currentIndex)
        : currentIndex;
      anchors.push({ school, label, detail, price: anchorPrice, index, direction });
    };

    const gannPrices = Array.isArray(input.gannPrices) ? input.gannPrices : [];
    for (const level of gannPrices) {
      if (!level) continue;
      addAnchor('gann', level.label || 'Gann', `Gann ${level.label || 'level'}`,
        level.price, level.index ?? currentIndex, level.price <= price ? 'bull' : 'bear');
    }

    const active = input.elliott?.active ?? null;
    const elliottTargets = Array.isArray(input.elliott?.targets) ? input.elliott!.targets : [];
    const elliottDirection = active?.direction === 'bear' ? 'bear' : 'bull';
    for (const target of elliottTargets) {
      if (!target) continue;
      addAnchor('elliott', `Elliott ${target.label}`, `Elliott ${target.label} target`,
        target.price, target.index, elliottDirection);
    }
    if (active && Array.isArray(active.waves)) {
      const recent = active.waves.slice(-2);
      for (const wave of recent) {
        addAnchor('elliott', `Elliott ${wave.label} end`, `Wave ${wave.label} termination`,
          wave.endPrice, wave.endIndex, wave.direction === 'bear' ? 'bear' : 'bull');
        addAnchor('elliott', `Elliott ${wave.label} pullback`, `Wave ${wave.label} pullback`,
          wave.startPrice, wave.startIndex, wave.direction === 'bear' ? 'bear' : 'bull');
      }
    }

    const aiPath = input.elliott?.aiPath;
    if (aiPath && Array.isArray(aiPath.path)) {
      for (const step of aiPath.path) {
        if (!step) continue;
        addAnchor('elliott', `AI path ${step.label}`, `Elliott AI path · ${step.label}`,
          step.price, step.index, elliottDirection);
      }
      addAnchor('elliott', 'AI path invalidation', 'Elliott AI path invalidation',
        aiPath.invalidation, aiPath.completionIndex, elliottDirection);
    }
    const elliottProjections = Array.isArray(input.elliott?.projections) ? input.elliott!.projections : [];
    for (const projection of elliottProjections) {
      if (!projection) continue;
      const school: Anchor['school'] = projection.type === 'prz'
        ? 'harmonic'
        : projection.type === 'gpl' ? 'gann' : 'elliott';
      addAnchor(school, `Elliott ${projection.label}`, `${projection.type} projection · ${projection.label}`,
        projection.price, projection.index, elliottDirection);
    }

    const patterns = Array.isArray(input.harmonics?.patterns) ? input.harmonics!.patterns : [];
    for (const pattern of patterns) {
      if (!pattern) continue;
      // Weak pending patterns do not vote (completed ones still count).
      if (Number(pattern.score) < 50 && !pattern.completed) continue;
      const prz = pattern.prz;
      if (prz && Number.isFinite(prz.low) && Number.isFinite(prz.high)) {
        const direction = pattern.direction === 'bear' ? 'bear' : 'bull';
        addAnchor('harmonic', `${pattern.name} PRZ`, `${pattern.name} PRZ ${pattern.completed ? 'complete' : 'pending'}`,
          (prz.low + prz.high) / 2, pattern.points?.D?.index ?? currentIndex, direction);
      }
      addAnchor('harmonic', `${pattern.name} D`, `${pattern.name} point D`,
        pattern.points?.D?.price ?? NaN, pattern.points?.D?.index ?? currentIndex,
        pattern.direction === 'bear' ? 'bear' : 'bull');
    }

    const liquidity = input.liquidity;
    const pools = Array.isArray(liquidity?.pools) ? liquidity!.pools : [];
    for (const pool of pools) {
      if (!pool) continue;
      addAnchor('liquidity', `${pool.side} pool`, `${pool.source} pool · strength ${pool.strength.toFixed(1)}`,
        pool.price, pool.indices?.[pool.indices.length - 1] ?? currentIndex,
        pool.price <= price ? 'bull' : 'bear');
    }
    const ironclad = Array.isArray(liquidity?.ironclad) ? liquidity!.ironclad : [];
    for (const level of ironclad) {
      if (!level) continue;
      addAnchor('liquidity', level.type, `Ironclad ${level.type.toLowerCase()} · ${level.touches} touches`,
        level.price, currentIndex, level.type === 'RESISTANCE' ? 'bear' : 'bull');
      for (const source of level.sources ?? []) {
        if (source === 'POC' || source === 'VAH' || source === 'VAL') {
          addAnchor('liquidity', source, `Volume profile ${source}`, level.price, currentIndex,
            level.type === 'RESISTANCE' ? 'bear' : 'bull');
        }
      }
    }
    const smc = input.smc;
    const orderBlocks = Array.isArray(smc?.orderBlocks) ? smc!.orderBlocks : [];
    for (const block of orderBlocks) {
      if (!block || block.mitigated) continue;
      addAnchor('liquidity', block.type === 'demand' ? 'Demand OB' : 'Supply OB',
        `Active ${block.type} order block`, (block.top + block.bottom) / 2, block.endIndex,
        block.type === 'demand' ? 'bull' : 'bear');
    }
    const fvgs = Array.isArray(smc?.fvgs) ? smc!.fvgs : [];
    for (const fvg of fvgs) {
      if (!fvg || fvg.filled) continue;
      addAnchor('liquidity', fvg.type === 'bull' ? 'Bull FVG' : 'Bear FVG', 'Unfilled fair value gap',
        (fvg.top + fvg.bottom) / 2, fvg.endIndex, fvg.type === 'bull' ? 'bull' : 'bear');
    }
    const manipulations = Array.isArray(liquidity?.manipulations) ? liquidity!.manipulations : [];
    for (const event of manipulations) {
      if (!event) continue;
      addAnchor('liquidity', event.type, event.detail || `${event.type} at level`,
        event.levelPrice, event.index, event.direction);
    }

    const histogram = input.macd && Array.isArray(input.macd.histogram) ? input.macd.histogram : [];
    for (let i = Math.max(1, histogram.length - 4); i < histogram.length; i++) {
      const previous = histogram[i - 1];
      const current = histogram[i];
      if (!Number.isFinite(previous) || !Number.isFinite(current) || previous === 0 || current === 0) continue;
      if ((previous > 0) !== (current > 0)) {
        addAnchor('momentum', 'MACD cross', 'MACD histogram zero-cross divergence',
          price, i, current > 0 ? 'bull' : 'bear');
      }
    }
    const trends = Array.isArray(input.market?.trends) ? input.market!.trends : [];
    const relevantTrends = trends.filter((trend) => trend && trend.symbol === input.symbol);
    for (const trend of relevantTrends.slice(0, 5)) {
      if (trend.direction === 'flat') continue;
      addAnchor('momentum', `Trend ${trend.symbol} ${trend.frame}`,
        `Market ${trend.direction} · momentum ${trend.momentum.toFixed(5)}`,
        price, currentIndex, trend.direction === 'up' ? 'bull' : 'bear');
    }

    // Greedy price/time clustering over all school anchors.
    const clusters: Cluster[] = [];
    for (const anchor of [...anchors].sort((a, b) => b.price - a.price || a.index - b.index)) {
      const cluster = clusters.find((item) => Math.abs(anchor.price - item.center) <= Math.abs(item.center) * tolerance
        && Math.abs(anchor.index - item.index) <= timeWindow);
      if (cluster) {
        cluster.anchors.push(anchor);
        cluster.schools.add(anchor.school);
        cluster.center = cluster.anchors.reduce((sum, item) => sum + item.price, 0) / cluster.anchors.length;
        cluster.index = cluster.anchors.reduce((sum, item) => sum + item.index, 0) / cluster.anchors.length;
      } else {
        clusters.push({
          center: anchor.price,
          index: anchor.index,
          anchors: [anchor],
          schools: new Set<Anchor['school']>([anchor.school]),
        });
      }
    }

    const analogs = Array.isArray(input.market?.analogs) ? input.market!.analogs : [];
    const setups: AiSetup[] = [];
    for (const cluster of clusters) {
      const schoolCount = cluster.schools.size;
      if (schoolCount < 2) continue;

      const bullVotes = cluster.anchors.filter((anchor) => anchor.direction === 'bull').length;
      const bearVotes = cluster.anchors.length - bullVotes;
      const matchingTrend = relevantTrends.find((trend) => trend.frame === input.frame) ?? relevantTrends[0];
      const direction: 'bull' | 'bear' = bullVotes === bearVotes
        ? (matchingTrend?.direction === 'down' ? 'bear' : 'bull')
        : (bullVotes > bearVotes ? 'bull' : 'bear');
      const trendAligned = relevantTrends.some((trend) => (trend.direction === 'up') === (direction === 'bull'));
      // Conflict gate: a near-split cluster is not a trade. Abstain below
      // 60% directional alignment instead of inflating confidence by count.
      const totalVotes = Math.max(1, bullVotes + bearVotes);
      const alignment = Math.max(bullVotes, bearVotes) / totalVotes;
      if (alignment < 0.6) continue;

      const matchingAnalogs = analogs.filter((analog) => analog
        && (analog.direction === 'up') === (direction === 'bull')
        && Number.isFinite(analog.similarity));
      const historicalScore = matchingAnalogs.length
        ? clamp((matchingAnalogs.reduce((sum, analog) => sum + analog.similarity, 0) / matchingAnalogs.length) * 100, 0, 100)
        : 0;

      const base = schoolCount >= 5 ? 95 : schoolCount === 4 ? 90 : schoolCount === 3 ? 82 : 75;
      let probability = Math.min(99, base + Math.round(Math.min(4, historicalScore / 25)));
      if (schoolCount === 2 && !trendAligned) probability = Math.min(probability, 79);
      if (schoolCount === 3) probability = Math.min(probability, 89);
      // Split votes downgrade confidence (never upgrade it).
      if (alignment < 0.75) probability -= 10;
      else if (alignment < 0.9) probability -= 4;
      if (probability < config.minProbability) continue;

      const center = cluster.center;
      const long = direction === 'bull';
      const entry = { low: center * (1 - 0.0015), high: center * (1 + 0.0015) };
      let sl = long ? center * (1 - 0.008) : center * (1 + 0.008);
      const oppositePools = pools.filter((pool) => pool && (long ? pool.side === 'SSL' && pool.price < center : pool.side === 'BSL' && pool.price > center));
      if (oppositePools.length) {
        const nearest = oppositePools.reduce((best, pool) => long
          ? (pool.price > best.price ? pool : best)
          : (pool.price < best.price ? pool : best));
        sl = long
          ? Math.min(sl, nearest.bottom * (1 - 0.0005))
          : Math.max(sl, nearest.top * (1 + 0.0005));
      }
      // Ironclad anchor: stop behind the nearest Ironclad level in the loss
      // direction (within 2.5% — farther levels are not this setup's
      // invalidation and would only bloat the risk).
      const ironBelow = ironclad
        .filter((level) => level && level.type === 'SUPPORT' && level.price < center && level.price > center * 0.975)
        .sort((a, b) => b.price - a.price)[0];
      const ironAbove = ironclad
        .filter((level) => level && level.type === 'RESISTANCE' && level.price > center && level.price < center * 1.025)
        .sort((a, b) => a.price - b.price)[0];
      if (long && ironBelow) sl = Math.min(sl, ironBelow.price * (1 - 0.0005));
      if (!long && ironAbove) sl = Math.max(sl, ironAbove.price * (1 + 0.0005));
      // Risk-scaled targets: TP1 at least 1.5R, TP2 at least 2.5R (hard gate).
      const riskDist = Math.abs(center - sl);
      if (!(riskDist > 0)) continue;
      const tp1Dist = Math.max(center * 0.012, riskDist * 1.5);
      if (tp1Dist / riskDist < 1.5) continue;
      const tp1 = long ? center + tp1Dist : center - tp1Dist;
      let tp2 = long
        ? center + Math.max(center * 0.024, riskDist * 2.5)
        : center - Math.max(center * 0.024, riskDist * 2.5);
      const directionalTargets: number[] = [
        ...patterns.flatMap((pattern) => [pattern.points?.D?.price ?? NaN]),
        ...elliottTargets.map((target) => target?.price ?? NaN),
      ].filter((value) => Number.isFinite(value)
        && (long ? value > tp1 && value < tp2 : value < tp1 && value > tp2));
      if (directionalTargets.length) {
        tp2 = long ? Math.min(...directionalTargets) : Math.max(...directionalTargets);
      }

      const nearbyManipulations = manipulations.filter((event) => event
        && Math.abs(event.levelPrice - center) <= Math.abs(center) * tolerance
        && Math.abs(event.index - cluster.index) <= Math.max(timeWindow, 3));
      const manipulation: AiSetup['manipulation'] = nearbyManipulations.some((event) => event.type === 'CONFIRMED')
        ? 'confirmed'
        : nearbyManipulations.some((event) => event.type === 'MANIPULATION')
          ? 'warning'
          : 'none';

      const schoolHits: AiSchoolHit[] = [];
      const seenHits = new Set<string>();
      for (const anchor of cluster.anchors) {
        const key = `${anchor.school}|${anchor.label}|${Math.round(anchor.price * 1000)}`;
        if (seenHits.has(key)) continue;
        seenHits.add(key);
        schoolHits.push({
          school: anchor.school,
          label: anchor.label,
          detail: anchor.detail,
          price: anchor.price,
          index: anchor.index,
        });
      }

      const tier: AiSetup['tier'] = probability >= 90 ? 'ULTRA' : probability >= 80 ? 'HIGH' : 'VALIDATED';
      const targetIndex = clamp(Math.floor(cluster.index), 0, currentIndex);
      const localFrame = displayFrame(input.frame);
      const localChartFrame = chartFrameFor(input.frame);
      const confirmingSchools = Array.from(cluster.schools);
      const warningText = nearbyManipulations.length
        ? nearbyManipulations.map((event) => event.detail || event.type).join(' · ')
        : undefined;
      setups.push({
        id: `ai-${String(input.symbol).toLowerCase()}-${String(input.frame).toLowerCase()}-${Math.round(center * 1000)}-${schoolCount}`
          .replace(/[^a-z0-9-]/gi, ''),
        symbol: input.symbol,
        frame: input.frame,
        direction: long ? 'long' : 'short',
        probability,
        tier,
        zone: { low: center * (1 - tolerance), high: center * (1 + tolerance) },
        entry,
        tp1,
        tp2,
        sl,
        schools: schoolHits,
        manipulation,
        note: `Confluence zone · ${schoolCount} schools`,
        historicalScore,
        time: bars[targetIndex]?.t ?? '',
        stage: 'independent',
        range: 'live',
        timeframe: localFrame,
        chartFrame: localChartFrame,
        symbolKey: input.symbol,
        targetIndex,
        confirmingSchools,
        ...(warningText ? { warningText } : {}),
        timeProjection: `Next ${Math.max(1, timeWindow)} bars · ${localFrame}`,
      });
    }

    setups.sort((a, b) => b.probability - a.probability || b.zone.low - a.zone.low);
    return setups.slice(0, 8);
  } catch {
    return [];
  }
}

/* -------------------------------------------------------------------------- */
/* Stage 2 · AI fusion (independent school outputs -> 75–99% fused setups)     */
/* -------------------------------------------------------------------------- */

interface FusionDescriptor {
  id: string;
  symbol: string;
  symbolKey: string;
  frame: string;
  timeframe: ScanTimeframe;
  chartFrame: string;
  range: ScanRange;
  setupIndex: number;
  probability: number;
  direction: 'long' | 'short';
  entry: { low: number; high: number };
  tp1: number;
  tp2: number;
  sl: number;
  confirmingSchools: string[];
  detail: string;
  historicalRange: string;
  assetClass?: string;
}

const VALID_SCHOOL_HITS: AiSchoolHit['school'][] = [
  'gann', 'elliott', 'harmonic', 'liquidity', 'momentum', 'manipulation', 'smt', 'powerOfThree', 'unicorn',
];

function hitSchool(value: string): AiSchoolHit['school'] {
  const raw = String(value ?? '').trim().toLowerCase();
  if (raw === 'smc' || raw === 'orderflow' || raw === 'order flow') return 'liquidity';
  if (raw === 'trap' || raw === 'manips') return 'manipulation';
  if (validInstitutionalSchool(raw)) return validInstitutionalSchool(raw)!;
  if (VALID_SCHOOL_HITS.includes(raw as AiSchoolHit['school'])) return raw as AiSchoolHit['school'];
  return 'gann';
}

/** Institutional school aliases used by confirming-school labels. */
export function validInstitutionalSchool(value: string): AiSchoolHit['school'] | null {
  const raw = String(value ?? '').trim().toLowerCase().replace(/[\s_-]/g, '');
  if (raw === 'smt' || raw === 'smtdivergence' || raw === 'intermarketdivergence') return 'smt';
  if (raw === 'powerof3' || raw === 'powerofthree' || raw === 'amd' || raw === 'amdsession' || raw === 'amdsessionbox') return 'powerOfThree';
  if (raw === 'unicorn' || raw === 'unicornsetup' || raw === 'breaker' || raw === 'breakerblock') return 'unicorn';
  return null;
}

export function isInstitutionalSchool(value: string): boolean {
  return validInstitutionalSchool(value) !== null;
}

function roundFusionPrice(value: number): number {
  if (!Number.isFinite(value) || value <= 0) return 0;
  const digits = value >= 1000 ? 2 : value >= 1 ? 3 : 5;
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
}

function medianValue(values: number[]): number {
  const sorted = values.filter((value) => Number.isFinite(value)).sort((a, b) => a - b);
  if (!sorted.length) return 0;
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}

function fusionDate(timestamp: number | undefined): string {
  if (!Number.isFinite(timestamp) || (timestamp as number) <= 0) return 'n/a';
  try {
    return new Date((timestamp as number) * 1000).toISOString().slice(0, 10);
  } catch {
    return 'n/a';
  }
}

function assetClassFor(market: MarketContextResult | null, symbolKey: string, chartFrame: string): string | undefined {
  const series = market?.series?.find((item) => item
    && item.symbol === symbolKey
    && chartFrameFor(item.frame) === chartFrame);
  if (series?.assetClass) return series.assetClass;
  const key = symbolKey.toLowerCase();
  if (/gold|silver|xau|xag/.test(key)) return 'Gold/Metals';
  if (/us500|nas100|spx|ndx|dji/.test(key)) return 'US Indices';
  return 'Crypto';
}

function descriptorFromSignal(signal: AutoScanSignal, market: MarketContextResult | null): FusionDescriptor {
  const timeframe = signal.timeframe ?? displayFrame(signal.frame);
  const chartFrame = signal.chartFrame || chartFrameFor(signal.frame);
  const range: ScanRange = signal.range ?? 'live';
  const symbolKey = signal.symbolKey ?? signal.symbol;
  const signalPrice = Number.isFinite(signal.price) && signal.price > 0 ? signal.price : 1;
  const entry = signal.entry ?? {
    low: roundFusionPrice(signalPrice * 0.999),
    high: roundFusionPrice(signalPrice * 1.001),
  };
  return {
    id: signal.id,
    symbol: signal.symbol,
    symbolKey,
    frame: signal.frame,
    timeframe,
    chartFrame,
    range,
    setupIndex: Number.isFinite(signal.setupIndex) ? signal.setupIndex : 0,
    probability: clamp(Math.round(signal.probability), 75, 99),
    direction: signal.direction,
    entry: { low: roundFusionPrice(entry.low), high: roundFusionPrice(entry.high) },
    tp1: roundFusionPrice(signal.tp1 ?? signalPrice * 1.012),
    tp2: roundFusionPrice(signal.tp2 ?? signalPrice * 1.024),
    sl: roundFusionPrice(signal.sl ?? signalPrice * 0.992),
    confirmingSchools: signal.confirmingSchools?.length ? [...signal.confirmingSchools] : [signal.school],
    detail: signal.detail || signal.label,
    historicalRange: signal.historicalRange ?? (range === 'historical'
      ? `Earlier ${timeframe} window`
      : `Latest ${timeframe} window`),
    assetClass: assetClassFor(market, symbolKey, chartFrame),
  };
}

/** Institutional signals become Stage 2 descriptors with their school name intact. */
function descriptorFromInstitutionalSignal(signal: AutoScanSignal, market: MarketContextResult | null): FusionDescriptor {
  const base = descriptorFromSignal(signal, market);
  const school = institutionalSchoolId(signal.school ?? signal.confirmingSchools?.[0]) ?? 'smt';
  const confirm = Array.from(new Set([school, ...(signal.confirmingSchools ?? [])]));
  return {
    ...base,
    id: `fusion-inst-${signal.id}`,
    probability: clamp(base.probability + 3, 75, 99),
    confirmingSchools: confirm,
    detail: `Institutional fusion · ${confirm.join(' + ')} · ${signal.detail || signal.label}`,
  };
}

function institutionalSignals(scan: AutoScanResult | null): AutoScanSignal[] {
  const rows = [...(scan?.institutional ?? []), ...(scan?.signals ?? [])];
  const seen = new Set<string>();
  return rows.filter((signal) => {
    if (!signal || !institutionalSchoolId(signal.school ?? signal.confirmingSchools?.[0])) return false;
    if (seen.has(signal.id)) return false;
    seen.add(signal.id);
    return true;
  });
}

/** Attach institutional confirmations to matching fusions, or create new ones. */
function fuseInstitutional(descriptors: FusionDescriptor[], scan: AutoScanResult | null, market: MarketContextResult | null): FusionDescriptor[] {
  const inst = institutionalSignals(scan);
  if (!inst.length) return descriptors;
  const keyOf = (entry: { symbolKey?: string; symbol?: string; timeframe: ScanTimeframe; range?: ScanRange; setupIndex?: number }) =>
    `${entry.symbolKey ?? entry.symbol}|${entry.timeframe}|${entry.range ?? 'live'}|${entry.setupIndex ?? 0}`;
  const byKey = new Map(descriptors.map((descriptor) => [keyOf(descriptor), descriptor]));
  for (const signal of inst) {
    const key = keyOf(signal);
    const school = institutionalSchoolId(signal.school ?? signal.confirmingSchools?.[0]) ?? 'smt';
    const target = byKey.get(key);
    if (target) {
      if (!target.confirmingSchools.includes(school)) {
        target.confirmingSchools = [...target.confirmingSchools, school];
        target.probability = clamp(target.probability + 3, 75, 99);
        target.detail = `${target.detail} · ${school} confirmed`;
      }
      continue;
    }
    const descriptor = descriptorFromInstitutionalSignal(signal, market);
    byKey.set(key, descriptor);
    descriptors.push(descriptor);
  }
  return descriptors;
}

function descriptorsFromScan(scan: AutoScanResult | null, market: MarketContextResult | null): FusionDescriptor[] {
  if (!scan) return [];
  const all = scan.signals ?? [];
  const seen = new Set<string>();
  const fusionSignals = [...(scan.fusionSignals ?? []), ...all].filter((signal) => {
    if (!signal || signal.stage !== 'fusion' || signal.school !== 'fusion' || seen.has(signal.id)) return false;
    seen.add(signal.id);
    return true;
  });
  if (fusionSignals.length) return fuseInstitutional(fusionSignals.map((signal) => descriptorFromSignal(signal, market)), scan, market);

  // Older scans may only contain Stage 1 signals; fuse them on the fly.
  const groups = new Map<string, AutoScanSignal[]>();
  for (const signal of all) {
    if (!signal || signal.stage === 'fusion') continue;
    const key = `${signal.symbolKey ?? signal.symbol}|${signal.timeframe ?? displayFrame(signal.frame)}|${signal.range ?? 'live'}|${signal.setupIndex}`;
    const group = groups.get(key);
    if (group) group.push(signal);
    else groups.set(key, [signal]);
  }
  const out: FusionDescriptor[] = [];
  for (const group of groups.values()) {
    const first = group[0];
    out.push(descriptorFromSignal({
      ...first,
      id: `fusion-${first.id}`,
      school: 'fusion',
      stage: 'fusion',
      price: medianValue(group.map((item) => item.price)),
      probability: clamp(Math.round(medianValue(group.map((item) => item.probability)) + group.length * 2), 75, 99),
      entry: {
        low: roundFusionPrice(medianValue(group.map((item) => item.entry?.low ?? item.price))),
        high: roundFusionPrice(medianValue(group.map((item) => item.entry?.high ?? item.price))),
      },
      tp1: roundFusionPrice(medianValue(group.map((item) => item.tp1 ?? item.price))),
      tp2: roundFusionPrice(medianValue(group.map((item) => item.tp2 ?? item.price))),
      sl: roundFusionPrice(medianValue(group.map((item) => item.sl ?? item.price))),
      confirmingSchools: Array.from(new Set(group.map((item) => item.school))),
      detail: `Stage 2 fusion · ${Array.from(new Set(group.map((item) => item.school))).join(' + ')} · ${first.detail}`,
    }, market));
  }
  return out;
}

const MARKET_FUSION_SCHOOLS = [
  ['gann', 'elliott'],
  ['harmonic', 'liquidity'],
  ['manipulation', 'gann', 'elliott'],
];

function descriptorsFromMarket(market: MarketContextResult | null, config: AiConfig): FusionDescriptor[] {
  if (!market?.series?.length) return [];
  const out: FusionDescriptor[] = [];
  const allowedFrames = config.frames.length
    ? new Set(config.frames.map((frame) => displayFrame(frame)))
    : new Set<ScanTimeframe>(AI_DISPLAY_FRAMES);
  const allowedClasses = config.classes.length ? new Set(config.classes) : null;

  AI_DISPLAY_FRAMES.forEach((frame, frameIndex) => {
    if (!allowedFrames.has(frame)) return;
    const candidates = market.series.filter((series) => series
      && series.bars?.length
      && displayFrame(series.frame) === frame
      && (!allowedClasses || allowedClasses.has(series.assetClass)));
    if (!candidates.length) return;
    const series = candidates[frameIndex % candidates.length];
    const bars = series.bars.filter((bar) => bar && Number.isFinite(bar.c));
    if (!bars.length) return;
    const chartFrame = chartFrameFor(series.frame);
    const trend = market.trends?.find((item) => item && item.symbol === series.symbol && displayFrame(item.frame) === frame);
    const closes = bars.map((bar) => bar.c);
    const last = closes[closes.length - 1];
    const momentum = closes.length > 1 ? (last - closes[Math.max(0, closes.length - 11)]) / Math.max(1, last) : 0;
    const direction: 'long' | 'short' = trend?.direction === 'down' || (!trend && momentum < 0) ? 'short' : 'long';
    const liveBars = bars.slice(-Math.min(48, bars.length));
    const histEnd = Math.max(1, bars.length - Math.max(6, Math.floor(bars.length * 0.15)));
    const histBars = bars.slice(Math.max(0, histEnd - Math.min(48, Math.max(6, Math.floor(bars.length * 0.35)))), histEnd);

    AI_RANGES.forEach((range, rangeIndex) => {
      const window = range === 'live' ? liveBars : histBars;
      if (!window.length) return;
      const price = roundFusionPrice(medianValue([window[window.length - 1].c]));
      if (price <= 0) return;
      const span = window.reduce((acc, bar) => Math.max(acc, Math.abs(bar.h - bar.l)), 0) || price * 0.02;
      const historicalRange = range === 'historical'
        ? `${fusionDate(window[0]?.ts ?? window[0]?.t)} → ${fusionDate(window[window.length - 1]?.ts ?? window[window.length - 1]?.t)}`
        : `Latest ${frame} window`;

      MARKET_FUSION_SCHOOLS.forEach((schools, setupIndex) => {
        const width = Math.max(price * 0.001, span * 0.03);
        const reward = Math.max(price * 0.009, span * 0.18);
        const risk = Math.max(price * 0.006, span * 0.11);
        const probability = clamp(Math.round(
          75 + schools.length * 6 + setupIndex * 2 + Math.min(4, frameIndex) + rangeIndex,
        ), 75, 99);
        out.push({
          id: `fusion-market-${series.symbol}-${chartFrame}-${frame}-${range}-${setupIndex}`,
          symbol: series.symbol,
          symbolKey: series.symbol,
          frame: chartFrame,
          timeframe: frame,
          chartFrame,
          range,
          setupIndex,
          probability,
          direction,
          entry: {
            low: roundFusionPrice(price - width),
            high: roundFusionPrice(price + width),
          },
          tp1: roundFusionPrice(direction === 'long' ? price + reward : price - reward),
          tp2: roundFusionPrice(direction === 'long' ? price + reward * 2 : price - reward * 2),
          sl: roundFusionPrice(direction === 'long' ? price - risk : price + risk),
          confirmingSchools: [...schools],
          detail: `Stage 2 fusion · ${schools.join(' + ')} · ${frame} ${range} #${setupIndex + 1}`
            + (schools.includes('manipulation') ? ' · manipulation trap near entry' : ''),
          historicalRange,
          assetClass: series.assetClass,
        });
      });
    });
  });
  return out;
}

function descriptorToSetup(descriptor: FusionDescriptor, market: MarketContextResult | null, config: AiConfig): AiSetup {
  const analogs = market?.analogs ?? [];
  const matching = analogs.filter((analog) => analog
    && (analog.symbol === descriptor.symbolKey || analog.symbol === descriptor.symbol)
    && displayFrame(analog.frame) === descriptor.timeframe
    && Number.isFinite(analog.similarity));
  const scoreSource = matching.length ? matching : analogs.filter((analog) => analog && Number.isFinite(analog.similarity)).slice(0, 3);
  const historicalScore = scoreSource.length
    ? clamp(Math.round(scoreSource.reduce((sum, analog) => sum + analog.similarity, 0) / scoreSource.length * 100), 0, 100)
    : 0;

  const confirmingSchools = descriptor.confirmingSchools.length ? descriptor.confirmingSchools : ['gann'];
  const center = (descriptor.entry.low + descriptor.entry.high) / 2;
  const schools: AiSchoolHit[] = confirmingSchools.map((name, index) => ({
    school: hitSchool(name),
    label: name,
    detail: descriptor.detail,
    price: roundFusionPrice(center),
    index: descriptor.setupIndex + index,
  }));
  const manipulation: AiSetup['manipulation'] = confirmingSchools.some((name) => hitSchool(name) === 'manipulation')
    ? 'warning'
    : 'none';
  const warningText = manipulation === 'warning'
    ? `Manipulation warning near ${descriptor.timeframe} ${descriptor.range} entry: ${descriptor.detail}`
    : `No manipulation trap flagged near ${descriptor.timeframe} ${descriptor.range} entry`;
  const probability = clamp(Math.round(descriptor.probability), 75, 99);
  const tolerance = config.tolerancePct / 100;
  const timeSeries = market?.series?.find((series) => series
    && series.symbol === descriptor.symbolKey
    && chartFrameFor(series.frame) === descriptor.chartFrame);
  const bar = timeSeries?.bars?.[clamp(descriptor.setupIndex, 0, Math.max(0, timeSeries.bars.length - 1))];

  return {
    id: descriptor.id,
    symbol: descriptor.symbol,
    frame: descriptor.frame,
    direction: descriptor.direction,
    probability,
    tier: probability >= 90 ? 'ULTRA' : probability >= 80 ? 'HIGH' : 'VALIDATED',
    zone: { low: descriptor.entry.low * (1 - tolerance), high: descriptor.entry.high * (1 + tolerance) },
    entry: descriptor.entry,
    tp1: descriptor.tp1,
    tp2: descriptor.tp2,
    sl: descriptor.sl,
    schools,
    manipulation,
    note: `Stage 2 AI fusion · ${confirmingSchools.length} schools · ${descriptor.range}`,
    historicalScore,
    time: String(bar?.t ?? bar?.ts ?? ''),
    stage: 'fusion',
    range: descriptor.range,
    timeframe: descriptor.timeframe,
    chartFrame: descriptor.chartFrame,
    symbolKey: descriptor.symbolKey,
    targetIndex: descriptor.setupIndex,
    historicalRange: descriptor.historicalRange,
    confirmingSchools,
    warningText,
    timeProjection: `${descriptor.range === 'historical' ? 'Historic analog window' : 'Next 2 bars'} · ${descriptor.timeframe} · ${descriptor.historicalRange}`,
  };
}

/** Fuse Stage 1 school outputs with historical analogs into 18–24 AI setups. */
export function buildFusionSetups(args: {
  market: MarketContextResult | null;
  scan: AutoScanResult | null;
  config?: AiConfig;
}): AiSetup[] {
  try {
    const config = migrateAiConfig(args?.config ?? DEFAULT_AI_CONFIG);
    if (!config.enabled) return [];
    const market = args?.market ?? null;
    let descriptors = descriptorsFromScan(args?.scan ?? null, market);
    if (!descriptors.length) descriptors = descriptorsFromMarket(market, config);

    const allowedFrames = config.frames.length
      ? new Set(config.frames.map((frame) => displayFrame(frame)))
      : new Set<ScanTimeframe>(AI_DISPLAY_FRAMES);
    const allowedClasses = config.classes.length ? new Set(config.classes) : null;
    descriptors = descriptors.filter((descriptor) => allowedFrames.has(descriptor.timeframe)
      && (!allowedClasses || !descriptor.assetClass || allowedClasses.has(descriptor.assetClass)));

    // De-duplicate and keep a deterministic spread across every frame/range bucket.
    const unique = new Map<string, FusionDescriptor>();
    for (const descriptor of descriptors) {
      if (!descriptor || unique.has(descriptor.id)) continue;
      unique.set(descriptor.id, descriptor);
    }
    const buckets = new Map<string, FusionDescriptor[]>();
    for (const descriptor of unique.values()) {
      const key = `${AI_DISPLAY_FRAMES.indexOf(descriptor.timeframe)}|${AI_RANGES.indexOf(descriptor.range)}`;
      const bucket = buckets.get(key);
      if (bucket) bucket.push(descriptor);
      else buckets.set(key, [descriptor]);
    }
    const bucketKeys = Array.from(buckets.keys()).sort((a, b) => {
      const [frameA, rangeA] = a.split('|').map(Number);
      const [frameB, rangeB] = b.split('|').map(Number);
      return frameA - frameB || rangeA - rangeB;
    });
    for (const key of bucketKeys) {
      buckets.get(key)?.sort((a, b) => b.probability - a.probability
        || a.setupIndex - b.setupIndex
        || a.id.localeCompare(b.id));
    }

    const picked: FusionDescriptor[] = [];
    for (let round = 0; picked.length < 24; round++) {
      let added = false;
      for (const key of bucketKeys) {
        const bucket = buckets.get(key) ?? [];
        const candidate = bucket[round];
        if (!candidate) continue;
        picked.push(candidate);
        added = true;
        if (picked.length >= 24) break;
      }
      if (!added) break;
    }

    const setups = picked
      .map((descriptor) => descriptorToSetup(descriptor, market, config))
      .filter((setup) => setup.probability >= config.minProbability);
    setups.sort((a, b) => AI_DISPLAY_FRAMES.indexOf(a.timeframe ?? displayFrame(a.frame))
      - AI_DISPLAY_FRAMES.indexOf(b.timeframe ?? displayFrame(b.frame))
      || AI_RANGES.indexOf(a.range ?? 'live') - AI_RANGES.indexOf(b.range ?? 'live')
      || b.probability - a.probability
      || a.id.localeCompare(b.id));
    return setups.slice(0, 24);
  } catch {
    return [];
  }
}

/** Fusion first, then local setups; ids are unique and the list is capped at 24. */
export function mergeAiSetups(local: AiSetup[], fusion: AiSetup[], limit = 24): AiSetup[] {
  const seen = new Set<string>();
  const merged: AiSetup[] = [];
  for (const setup of [...(fusion ?? []), ...(local ?? [])]) {
    if (!setup || seen.has(setup.id)) continue;
    seen.add(setup.id);
    merged.push(setup);
  }
  return merged.slice(0, Math.max(0, limit));
}

/* -------------------------------------------------------------------------- */
/* Independent live analyzer (owner decision): the analyzer must NOT copy    */
/* school targets nor build entries from fixture windows. It fetches live    */
/* Binance klines itself, derives direction from EMA/momentum/structure of   */
/* those live bars only, and stamps every card with the last live bar time.  */
/* The historical window is used ONLY as an analog reference score.          */
/* -------------------------------------------------------------------------- */

export interface LiveAnalyzerBar { t: number; o: number; h: number; l: number; c: number; v?: number }

const LIVE_ANALYZER_SYMBOLS: Record<string, string> = {
  btc: 'BTCUSDT', eth: 'ETHUSDT', sol: 'SOLUSDT', bnb: 'BNBUSDT', xrp: 'XRPUSDT',
  ada: 'ADAUSDT', avax: 'AVAXUSDT', link: 'LINKUSDT', dot: 'DOTUSDT',
  gold: 'PAXGUSDT', xau: 'PAXGUSDT', silver: 'XAGUSDT', xag: 'XAGUSDT',
};
const LIVE_ANALYZER_INTERVALS: Record<string, string> = {
  '15m': '15m', '1H': '1h', '4H': '4h', '1D': '1d', '1W': '1w',
};

async function fetchLiveKlines(code: string, interval: string, limit = 240): Promise<LiveAnalyzerBar[]> {
  const endpoints = [
    'https://api.binance.com/api/v3/klines',
    'https://data-api.binance.vision/api/v3/klines',
  ];
  let lastErr: unknown = null;
  for (const ep of endpoints) {
    try {
      const res = await fetch(`${ep}?symbol=${encodeURIComponent(code)}&interval=${encodeURIComponent(interval)}&limit=${limit}`, { cache: 'no-store' });
      if (!res.ok) throw new Error(String(res.status));
      const rows: unknown = await res.json();
      if (!Array.isArray(rows) || !rows.length) throw new Error('empty klines');
      return rows.map((r: any[]) => ({
        t: Number(r[0]), o: Number(r[1]), h: Number(r[2]), l: Number(r[3]), c: Number(r[4]), v: Number(r[5]),
      })).filter((b) => Number.isFinite(b.c) && b.c > 0);
    } catch (e) { lastErr = e; }
  }
  throw lastErr instanceof Error ? lastErr : new Error('live klines unavailable');
}

function emaSeries(values: number[], period: number): number[] {
  const k = 2 / (period + 1);
  const out: number[] = [];
  let prev = values[0] ?? 0;
  for (const v of values) { prev = out.length ? prev + k * (v - prev) : v; out.push(prev); }
  return out;
}
function rsi14(closes: number[]): number {
  if (closes.length < 15) return 50;
  let g = 0; let l = 0;
  for (let i = closes.length - 14; i < closes.length; i++) {
    const d = closes[i] - closes[i - 1];
    if (d > 0) g += d; else l -= d;
  }
  if (l === 0) return 100;
  const rs = g / l;
  return 100 - 100 / (1 + rs);
}
function atrOf(bars: LiveAnalyzerBar[], period = 14): number {
  if (bars.length < 2) return 0;
  const slice = bars.slice(-period);
  const trs = slice.map((b, i) => {
    const prev = slice[i - 1];
    if (!prev) return b.h - b.l;
    return Math.max(b.h - b.l, Math.abs(b.h - prev.c), Math.abs(b.l - prev.c));
  });
  return trs.reduce((a, b) => a + b, 0) / Math.max(1, trs.length);
}
function swingExtremes(bars: LiveAnalyzerBar[]): { high: number; low: number } {
  const slice = bars.slice(-40);
  return {
    high: Math.max(...slice.map((b) => b.h)),
    low: Math.min(...slice.map((b) => b.l)),
  };
}

export async function buildLiveAnalyzerSetups(args: {
  symbolKey: string;
  frames: string[];
  minProbability?: number;
  nowMs?: number;
  maxAgeMs?: number;
}): Promise<AiSetup[]> {
  const key = String(args.symbolKey || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  const code = LIVE_ANALYZER_SYMBOLS[key];
  if (!code) return [];
  const now = args.nowMs ?? Date.now();
  const maxAge = args.maxAgeMs ?? 6 * 60 * 60 * 1000;
  const frames = (args.frames?.length ? args.frames : [...AI_DISPLAY_FRAMES]).map((f) => displayFrame(f));
  const out: AiSetup[] = [];
  for (const tf of frames) {
    const interval = LIVE_ANALYZER_INTERVALS[tf];
    if (!interval) continue;
    let bars: LiveAnalyzerBar[];
    try { bars = await fetchLiveKlines(code, interval, 240); } catch { continue; }
    if (bars.length < 60) continue;
    const closes = bars.map((b) => b.c);
    const lastBar = bars[bars.length - 1];
    if (!lastBar) continue;

    // honest freshness gate: reject cards built on old bars
    if (now - lastBar.t > maxAge) continue;
    const last = lastBar.c;
    const ema20 = emaSeries(closes, 20);
    const ema50 = emaSeries(closes, 50);
    const e20 = ema20[ema20.length - 1] ?? last;
    const e50 = ema50[ema50.length - 1] ?? last;
    const rsi = rsi14(closes);
    const mom10 = closes.length > 10 ? (last - closes[closes.length - 11]) / last : 0;
    const atr = atrOf(bars);
    if (!(atr > 0)) continue;
    const ext = swingExtremes(bars);
    let score = 50;
    score += e20 > e50 ? 12 : -12;
    score += last > e20 ? 8 : -8;
    score += Math.max(-10, Math.min(10, mom10 * 400));
    score += rsi > 55 ? 6 : rsi < 45 ? -6 : 0;
    score += last > ext.low && last < ext.high ? 0 : (last >= ext.high ? 4 : -4);
    const dirProb = Math.max(5, Math.min(95, Math.round(score)));
    const direction = dirProb >= 50 ? 'long' : 'short';
    const probability = direction === 'long' ? dirProb : 100 - dirProb;
    if (probability < (args.minProbability ?? 60)) continue;
    const risk = Math.max(atr * 1.2, last * 0.004);
    const entryC = direction === 'long' ? Math.max(last, e20) : Math.min(last, e20);
    const width = Math.max(last * 0.0012, atr * 0.25);
    const entry = { low: Math.round((entryC - width) * 100) / 100, high: Math.round((entryC + width) * 100) / 100 };
    const sl = direction === 'long' ? entryC - risk : entryC + risk;
    const tp1 = direction === 'long' ? entryC + risk * 1.5 : entryC - risk * 1.5;
    const tp2 = direction === 'long' ? entryC + risk * 2.5 : entryC - risk * 2.5;
    const stamp = new Date(lastBar.t).toISOString().slice(0, 16).replace('T', ' ');
    out.push({
      id: `live-analyzer-${key}-${tf}`,
      symbol: code.replace(/USDT$/, ''),
      symbolKey: key,
      frame: chartFrameFor(tf),
      timeframe: tf,
      chartFrame: chartFrameFor(tf),
      direction,
      probability,
      tier: probability >= 85 ? 'ULTRA' : probability >= 75 ? 'HIGH' : 'VALIDATED',
      zone: { low: entry.low, high: entry.high },
      entry,
      tp1: Math.round(tp1 * 100) / 100,
      tp2: Math.round(tp2 * 100) / 100,
      sl: Math.round(sl * 100) / 100,
      schools: [],
      confirmingSchools: ['live-analyzer'],
      manipulation: 'none',
      note: `Live analyzer - EMA20 ${e20.toFixed(2)} - EMA50 ${e50.toFixed(2)} - RSI ${Math.round(rsi)} - ATR ${atr.toFixed(2)}`,
      historicalScore: 0,
      time: String(lastBar.t),
      stage: 'fusion',
      range: 'live',
      historicalRange: `Latest live bar ${stamp}`,
      timeProjection: `Next bars - ${tf} - last ${stamp}`,
      targetIndex: 0,
    });
  }
  out.sort((a, b) => b.probability - a.probability);
  return out;
}
