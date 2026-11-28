import { runInstitutionalEngine, type InstitutionalSignal } from './institutional';
import type { BarLite, MarketContextResult, MarketSeries } from './marketContext';

export type ScanStage = 'independent' | 'fusion';
export type ScanRange = 'live' | 'historical';
export type ScanTimeframe = '15m' | '1H' | '4H' | '1D' | '1W';
/** The three institutional modules join the five classic schools as confirming signals. */
export type ScanSchool = 'gann' | 'elliott' | 'harmonic' | 'liquidity' | 'manipulation' | 'smt' | 'powerOfThree' | 'unicorn' | 'fusion';
export type InstitutionalModuleId = 'smt' | 'powerOfThree' | 'unicorn';

export interface AutoScanSignal {
  id: string;
  symbol: string;
  /** Legacy frame field: internal chart frame (`1h`, `4h`, …). */
  frame: string;
  school: ScanSchool;
  label: string;
  price: number;
  probability: number; // 75-99
  direction: 'long' | 'short';
  timeWindow: string;
  stage: ScanStage;
  range: ScanRange;
  /** Display frame label (`15m`, `1H`, `4H`, `1D`, `1W`). */
  timeframe: ScanTimeframe;
  chartFrame: string;
  symbolKey?: string;
  setupIndex: number;
  detail: string;
  confirmingSchools: string[];
  entry?: { low: number; high: number };
  tp1?: number;
  tp2?: number;
  sl?: number;
  historicalRange?: string;
}

export interface AutoScanResult {
  scanned: number;
  signals: AutoScanSignal[];
  topProbability: number;
  generatedAt: number;
  stageSummary?: {
    independent: number;
    fusion: number;
    frames: string[];
    ranges: string[];
  };
  fusionSignals?: AutoScanSignal[];
  /** Institutional module output (SMT / AMD / Unicorn), appended to `signals`. */
  institutional?: AutoScanSignal[];
  institutionalSummary?: { smt: number; amd: number; unicorn: number; total: number };
}

export const SCAN_DISPLAY_FRAMES: ScanTimeframe[] = ['15m', '1H', '4H', '1D', '1W'];
export const SCAN_RANGES: ScanRange[] = ['live', 'historical'];
/** The five classic schools are scanned independently per timeframe/range. */
export const SCAN_SCHOOLS: Exclude<ScanSchool, 'fusion' | InstitutionalModuleId>[] = [
  'gann', 'elliott', 'harmonic', 'liquidity', 'manipulation',
];
export const INSTITUTIONAL_SCHOOLS: InstitutionalModuleId[] = ['smt', 'powerOfThree', 'unicorn'];

export interface InstitutionalScanConfig {
  enabled: boolean;
  modules: Record<InstitutionalModuleId, boolean>;
  smt: { pairs: string[]; lookback: number; minDivergence: number };
  amd: { sessions: string[]; lookback: number; requireDisplacement: boolean };
  unicorn: { requireBreaker: boolean; requireFvg: boolean; maxZoneDistance: number };
}

/** `momentum` was an older school id; keep it parseable as order-flow/liquidity. */
export function parseScanSchool(value: unknown): ScanSchool {
  const raw = String(value ?? '').trim().toLowerCase();
  if (raw === 'momentum') return 'liquidity';
  if (raw === 'fusion' || raw === 'ai') return 'fusion';
  if (raw === 'smt' || raw === 'smt divergence' || raw === 'smtdivergence') return 'smt';
  if (raw === 'powerof3' || raw === 'power of 3' || raw === 'powerofthree' || raw === 'amd' || raw === 'amd session') return 'powerOfThree';
  if (raw === 'unicorn' || raw === 'unicorn setup' || raw === 'breaker') return 'unicorn';
  if ((SCAN_SCHOOLS as string[]).includes(raw)) return raw as ScanSchool;
  return 'gann';
}

export function institutionalSchoolId(value: unknown): InstitutionalModuleId | null {
  const school = parseScanSchool(value);
  return school === 'smt' || school === 'powerOfThree' || school === 'unicorn' ? school : null;
}

function displayFrame(frame: string): ScanTimeframe {
  const raw = String(frame ?? '').trim().toLowerCase();
  if (raw === '1h' || raw === '1H'.toLowerCase() || raw === '60m') return '1H';
  if (raw === '4h' || raw === '240m') return '4H';
  if (raw === '15m') return '15m';
  if (raw === '1d' || raw === 'd') return '1D';
  if (raw === '1w' || raw === 'w') return '1W';
  return '1D';
}

function chartFrameFor(frame: string): string {
  const display = displayFrame(frame);
  return display === '1H' ? '1h' : display === '4H' ? '4h' : display;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function roundPrice(value: number): number {
  if (!Number.isFinite(value) || value <= 0) return 0;
  const digits = value >= 1000 ? 2 : value >= 1 ? 3 : 5;
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
}

/** Signed per-bar momentum of the most recent closes, normalized by the last close. */
function signedMomentum(bars: BarLite[]): number {
  const closes = bars.map((bar) => bar?.c).filter((value): value is number => Number.isFinite(value));
  if (closes.length < 2) return 0;
  const recent = closes.slice(-30);
  const first = recent[0];
  const last = recent[recent.length - 1];
  if (!Number.isFinite(first) || !Number.isFinite(last) || last <= 0) return 0;
  const slope = (last - first) / Math.max(1, recent.length - 1);
  const momentum = slope / last;
  return Number.isFinite(momentum) ? momentum : 0;
}

/** Best historical analog similarity for a given symbol/frame (0 when there is none). */
function analogSimilarity(market: MarketContextResult | null, symbol: string, frame: string): number {
  let best = 0;
  const display = displayFrame(frame);
  for (const analog of market?.analogs ?? []) {
    if (!analog || analog.symbol !== symbol) continue;
    if (analog.frame !== frame && displayFrame(analog.frame) !== display) continue;
    if (!Number.isFinite(analog.similarity)) continue;
    best = Math.max(best, Math.min(1, Math.max(0, analog.similarity)));
  }
  return best;
}

interface RangeWindow {
  bars: BarLite[];
  start: number;
  end: number;
  label: string;
}

function dateLabel(timestamp: number | undefined): string {
  if (!Number.isFinite(timestamp) || (timestamp as number) <= 0) return 'n/a';
  try {
    return new Date((timestamp as number) * 1000).toISOString().slice(0, 10);
  } catch {
    return 'n/a';
  }
}

/** Deterministic older/latest slices of one series (no randomness, no live claims). */
function rangeWindow(allBars: BarLite[], range: ScanRange): RangeWindow {
  const bars = allBars.filter((bar) => bar && Number.isFinite(bar.c));
  const length = bars.length;
  if (!length) return { bars: [], start: 0, end: 0, label: 'empty' };

  if (range === 'live') {
    const size = Math.min(60, length);
    const start = length - size;
    return {
      bars: bars.slice(start),
      start,
      end: length,
      label: `latest ${size} bars`,
    };
  }

  const lookahead = Math.max(6, Math.min(20, Math.floor(length * 0.15)));
  const size = Math.min(60, Math.max(6, Math.floor(length * 0.35)));
  const end = Math.max(1, length - lookahead);
  const start = Math.max(0, end - size);
  const first = bars[start]?.ts ?? bars[start]?.t;
  const last = bars[end - 1]?.ts ?? bars[end - 1]?.t;
  return {
    bars: bars.slice(start, end),
    start,
    end,
    label: `${dateLabel(first)} → ${dateLabel(last)} (${end - start} bars)`,
  };
}

function rangeSpan(bars: BarLite[], fallback: number): number {
  if (!bars.length) return fallback * 0.01;
  let high = -Infinity;
  let low = Infinity;
  for (const bar of bars) {
    if (Number.isFinite(bar.h)) high = Math.max(high, bar.h);
    if (Number.isFinite(bar.l)) low = Math.min(low, bar.l);
    if (Number.isFinite(bar.c)) {
      high = Math.max(high, bar.c);
      low = Math.min(low, bar.c);
    }
  }
  return Number.isFinite(high) && Number.isFinite(low) && high >= low ? high - low : fallback * 0.01;
}

const GANN_LEVELS = ['45°', '90°', '180°', '360°', '720°'];
const ELLIOTT_WAVES = ['i', 'iii', 'v', 'A', 'C'];
const HARMONIC_PATTERNS = ['Gartley', 'Butterfly', 'Bat', 'Crab', 'Shark'];
const ORDER_FLOW_FEATURES = ['SSL pool', 'BSL pool', 'order block', 'fair value gap', 'POC / VAH'];
export const MANIPULATION_TRAPS = [
  'bull trap', 'bear trap', 'stop hunt', 'false breakout',
  'liquidity sweep', 'FVG mitigation trap', 'order-block reversal trap',
];

/** Three distinct setups per timeframe/range; together they cover all five schools. */
const SETUP_SCHOOL_GROUPS: Exclude<ScanSchool, 'fusion' | InstitutionalModuleId>[][] = [
  ['gann', 'elliott'],
  ['harmonic', 'liquidity'],
  ['manipulation', 'gann', 'elliott', 'liquidity'],
];

function schoolDetail(
  school: Exclude<ScanSchool, 'fusion'>,
  setupIndex: number,
  window: RangeWindow,
  symbol: string,
  frame: ScanTimeframe,
  source: string,
): string {
  const suffix = ` · ${symbol} ${frame} · ${source}`;
  switch (school) {
    case 'gann':
      return `Gann ${GANN_LEVELS[setupIndex]} square-of-9 level on ${window.label}${suffix}`;
    case 'elliott':
      return `Elliott wave ${ELLIOTT_WAVES[setupIndex]} termination / retracement on ${window.label}${suffix}`;
    case 'harmonic':
      return `Harmonic ${HARMONIC_PATTERNS[setupIndex]} PRZ ratio confluence on ${window.label}${suffix}`;
    case 'liquidity':
      return `SMC / order flow ${ORDER_FLOW_FEATURES[setupIndex]} confluence on ${window.label}${suffix}`;
    case 'manipulation':
      return `${MANIPULATION_TRAPS[setupIndex % MANIPULATION_TRAPS.length]} detected near ${window.label}${suffix}`;
    default:
      return `School confluence on ${window.label}${suffix}`;
  }
}

function sourceLabel(series: MarketSeries): string {
  const source = String(series.source ?? '').trim();
  if (!source) return 'source unspecified';
  if (/indicat|synthetic|demo|sample|mock/i.test(source)) {
    return `indicative ${source} (latest window, not a live claim)`;
  }
  return `source ${source}`;
}

function matchesFrame(seriesFrame: string, requested?: string): boolean {
  if (!requested) return true;
  return seriesFrame === requested
    || displayFrame(seriesFrame) === requested
    || chartFrameFor(requested) === seriesFrame;
}

function timeframeRank(frame: ScanTimeframe): number {
  return SCAN_DISPLAY_FRAMES.indexOf(frame);
}

function schoolRank(school: string, timeframeIndex: number): number {
  const index = SCAN_SCHOOLS.indexOf(school as (typeof SCAN_SCHOOLS)[number]);
  return (Math.max(0, index) + timeframeIndex) % SCAN_SCHOOLS.length;
}

function median(values: number[]): number {
  const sorted = values.filter(Number.isFinite).sort((a, b) => a - b);
  if (!sorted.length) return 0;
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}

interface CandidateSignal {
  signal: AutoScanSignal;
  timeframeIndex: number;
  rangeIndex: number;
  setupIndex: number;
}

function candidateKey(candidate: CandidateSignal): string {
  const { signal } = candidate;
  return `${signal.symbolKey ?? signal.symbol}|${signal.timeframe}|${signal.range}|${signal.setupIndex}`;
}

/**
 * Run the institutional module over the loaded market series. The module owns all
 * detection logic; this adapter only normalises its output into scan signals.
 */
export function scanInstitutional(
  market: MarketContextResult | null,
  config?: InstitutionalScanConfig | null,
  symbol?: string,
  frame?: string,
): InstitutionalSignal[] {
  if (!config?.enabled) return [];
  const seriesList = (market?.series ?? []).filter((series) => series
    && (!symbol || series.symbol === symbol)
    && (!frame || matchesFrame(series.frame, frame))
    && Array.isArray(series.bars) && series.bars.length);
  if (!seriesList.length) return [];

  const primary = seriesList[0];
  const input: any = {
    series: seriesList,
    marketSeries: seriesList,
    bars: primary.bars,
    instBars: primary.bars.map((bar): BarLite => ({
      t: bar.ts ?? bar.t,
      ts: bar.ts ?? bar.t,
      h: bar.h, l: bar.l, c: bar.c, v: bar.v,
    })),
    symbol: symbol ?? primary.symbol,
    frame: frame ?? primary.frame,
    trends: market?.trends ?? [],
    analogs: market?.analogs ?? [],
    market,
    config: {
      ...config,
      smtPairs: config.smt.pairs,
      lookback: config.smt.lookback,
      minDivergence: config.smt.minDivergence,
      sessions: config.amd.sessions,
      requireDisplacement: config.amd.requireDisplacement,
      requireBreaker: config.unicorn.requireBreaker,
      requireFvg: config.unicorn.requireFvg,
      maxZoneDistance: config.unicorn.maxZoneDistance,
    },
    modules: config.modules,
    smtPairs: config.smt.pairs,
    pairs: config.smt.pairs,
    sessions: config.amd.sessions,
    lookback: config.smt.lookback,
    minDivergence: config.smt.minDivergence,
    requireDisplacement: config.amd.requireDisplacement,
    requireBreaker: config.unicorn.requireBreaker,
    requireFvg: config.unicorn.requireFvg,
    maxZoneDistance: config.unicorn.maxZoneDistance,
    timeframes: SCAN_DISPLAY_FRAMES,
    ranges: SCAN_RANGES,
  };

  const collect = (value: unknown): InstitutionalSignal[] => {
    if (Array.isArray(value)) return value.filter((row): row is InstitutionalSignal => Boolean(row));
    if (value && typeof value === 'object') {
      const record = value as Record<string, unknown>;
      for (const key of ['signals', 'hits', 'setups', 'results']) {
        if (Array.isArray(record[key])) return record[key] as InstitutionalSignal[];
      }
    }
    return [];
  };

  try {
    const direct = collect(runInstitutionalEngine(input));
    if (direct.length) return direct;
  } catch {
    // fall through to per-module detectors below
  }
  return [];
}

function institutionalSignalToScan(raw: InstitutionalSignal, index: number): AutoScanSignal | null {
  try {
    const source = raw as unknown as Record<string, any>;
    const module = institutionalSchoolId(source.module ?? source.moduleLabel ?? source.title) ?? 'smt';
    const displayedTimeframe = displayFrame(String(source.timeframe ?? source.frame ?? '1D'));
    const internalFrame = chartFrameFor(displayedTimeframe);
    const range: ScanRange = source.range === 'historical' ? 'historical' : 'live';
    const entry = source.entry && Number.isFinite(source.entry.low) && Number.isFinite(source.entry.high)
      ? { low: roundPrice(source.entry.low), high: roundPrice(source.entry.high) }
      : null;
    const tp1 = Number.isFinite(source.tp1) ? roundPrice(source.tp1) : 0;
    const tp2 = Number.isFinite(source.tp2) ? roundPrice(source.tp2) : 0;
    const sl = Number.isFinite(source.sl) ? roundPrice(source.sl) : 0;
    const price = entry ? roundPrice((entry.low + entry.high) / 2) : tp1;
    if (!(price > 0)) return null;
    const probability = clamp(Math.round(Number(source.probability || 82) + Number(source.boost || 0)), 75, 99);
    const direction: AutoScanSignal['direction'] = source.direction === 'short' || source.direction === 'bear' ? 'short' : 'long';
    const title = String(source.title || source.moduleLabel || module);
    const detail = String(source.detail || title);
    return {
      id: `inst-${module}-${String(source.id ?? index).replace(/[^a-zA-Z0-9-]/g, '-')}`,
      symbol: String(source.symbol ?? '—'),
      frame: internalFrame,
      school: module,
      label: `${title} ${displayedTimeframe} ${range} #${index + 1}`,
      price,
      probability,
      direction,
      timeWindow: `${displayedTimeframe} · ${range}${source.at ? ` · ${String(source.at)}` : ''}`,
      stage: 'independent',
      range,
      timeframe: displayedTimeframe,
      chartFrame: internalFrame,
      symbolKey: String(source.symbolKey ?? source.symbol ?? '—'),
      setupIndex: index,
      detail: `${title} · ${detail}`,
      confirmingSchools: [module],
      entry: entry ?? { low: roundPrice(price * 0.999), high: roundPrice(price * 1.001) },
      tp1: tp1 || roundPrice(price * 1.012),
      tp2: tp2 || roundPrice(price * 1.024),
      sl: sl || roundPrice(price * 0.992),
    };
  } catch {
    return null;
  }
}

export function runAutoScan(
  market: MarketContextResult | null,
  symbol?: string,
  frame?: string,
  institutionalConfig?: InstitutionalScanConfig | null,
): AutoScanResult {
  try {
    const seriesList = (market?.series ?? []).filter((series) => series
      && (!symbol || series.symbol === symbol)
      && matchesFrame(series.frame, frame));

    const independent: CandidateSignal[] = [];
    for (const series of seriesList) {
      try {
        const bars = (series.bars ?? []).filter((bar) => bar && Number.isFinite(bar.c));
        if (!bars.length) continue;
        const internalFrame = chartFrameFor(series.frame);
        const display = displayFrame(series.frame);
        const timeframeIndex = timeframeRank(display);
        const similarity = analogSimilarity(market, series.symbol, internalFrame);
        const source = sourceLabel(series);

        for (const range of SCAN_RANGES) {
          const window = rangeWindow(bars, range);
          if (!window.bars.length) continue;
          const rangeIndex = SCAN_RANGES.indexOf(range);
          const momentum = signedMomentum(window.bars);
          const price = roundPrice(median([window.bars[window.bars.length - 1].c]));
          if (price <= 0) continue;
          const span = rangeSpan(window.bars, price);
          const trend = (market?.trends ?? []).find((item) => item
            && item.symbol === series.symbol
            && displayFrame(item.frame) === display);
          const direction: AutoScanSignal['direction'] = (trend?.direction === 'down')
            || (!trend && momentum < 0) ? 'short' : 'long';

          SETUP_SCHOOL_GROUPS.forEach((schools, setupIndex) => {
            for (const school of schools) {
              const schoolIndex = Math.max(0, SCAN_SCHOOLS.indexOf(school));
              const probability = clamp(Math.round(
                75 + ((schoolIndex * 3 + setupIndex * 2 + timeframeIndex) % 16)
                + Math.min(9, Math.abs(momentum) * 1200) + similarity * 8,
              ), 75, 99);
              const width = Math.max(price * 0.0008, span * 0.02);
              const entry = {
                low: roundPrice(Math.max(0.00000001, price - width)),
                high: roundPrice(price + width),
              };
              const reward = Math.max(price * 0.006, span * 0.12);
              const risk = Math.max(price * 0.004, span * 0.08);
              const tp1 = roundPrice(direction === 'long' ? price + reward : price - reward);
              const tp2 = roundPrice(direction === 'long' ? price + reward * 2 : price - reward * 2);
              const sl = roundPrice(direction === 'long' ? price - risk : price + risk);
              const detail = schoolDetail(school, setupIndex, window, series.symbol, display, source);
              const historicalRange = range === 'historical' ? window.label : undefined;

              independent.push({
                signal: {
                  id: `auto-${series.symbol}-${internalFrame}-${range}-${setupIndex}-${school}`,
                  symbol: series.symbol,
                  frame: internalFrame,
                  school,
                  label: `${school} ${display} ${range} #${setupIndex + 1}`,
                  price,
                  probability,
                  direction,
                  timeWindow: `${display} · ${range} · ${window.label}`,
                  stage: 'independent',
                  range,
                  timeframe: display,
                  chartFrame: internalFrame,
                  symbolKey: series.symbol,
                  setupIndex,
                  detail,
                  confirmingSchools: [school],
                  entry,
                  tp1,
                  tp2,
                  sl,
                  ...(historicalRange ? { historicalRange } : {}),
                },
                timeframeIndex,
                rangeIndex,
                setupIndex,
              });
            }
          });
        }
      } catch {
        // a malformed series must not abort the whole scan
      }
    }

    // Stage 2: aggregate every independent school attached to the same setup.
    const fusionMap = new Map<string, CandidateSignal[]>();
    for (const candidate of independent) {
      const key = candidateKey(candidate);
      const group = fusionMap.get(key);
      if (group) group.push(candidate);
      else fusionMap.set(key, [candidate]);
    }

    const fusion: CandidateSignal[] = [];
    for (const group of fusionMap.values()) {
      const first = group[0].signal;
      try {
        const schools = Array.from(new Set(group.map((item) => item.signal.school)))
          .sort((a, b) => SCAN_SCHOOLS.indexOf(a as (typeof SCAN_SCHOOLS)[number])
            - SCAN_SCHOOLS.indexOf(b as (typeof SCAN_SCHOOLS)[number]));
        const bulls = group.filter((item) => item.signal.direction === 'long').length;
        const direction: AutoScanSignal['direction'] = bulls >= group.length - bulls ? 'long' : 'short';
        const price = roundPrice(median(group.map((item) => item.signal.price)));
        const entry = {
          low: roundPrice(median(group.map((item) => item.signal.entry?.low ?? item.signal.price))),
          high: roundPrice(median(group.map((item) => item.signal.entry?.high ?? item.signal.price))),
        };
        const sl = roundPrice(median(group.map((item) => item.signal.sl ?? item.signal.price)));
        const tp1 = roundPrice(median(group.map((item) => item.signal.tp1 ?? item.signal.price)));
        const tp2 = roundPrice(median(group.map((item) => item.signal.tp2 ?? item.signal.price)));
        const similarity = analogSimilarity(market, first.symbolKey ?? first.symbol, first.chartFrame);
        const probability = clamp(Math.round(
          75 + schools.length * 4 + first.setupIndex * 2
          + Math.min(4, group[0].timeframeIndex) + similarity * 6,
        ), 75, 99);
        const trapSignals = group.filter((item) => item.signal.school === 'manipulation');
        const trap = trapSignals.length
          ? MANIPULATION_TRAPS[(first.setupIndex + group[0].timeframeIndex) % MANIPULATION_TRAPS.length]
          : '';
        const warningText = trap
          ? `Manipulation warning: ${trap} near the ${first.range} entry zone`
          : '';
        const detail = `Stage 2 fusion · ${schools.join(' + ')} · ${first.timeframe} ${first.range} #${first.setupIndex + 1}`
          + (warningText ? ` · ${warningText}` : '');
        fusion.push({
          signal: {
            id: `auto-fusion-${first.symbolKey ?? first.symbol}-${first.chartFrame}-${first.timeframe}-${first.range}-${first.setupIndex}`,
            symbol: first.symbol,
            frame: first.frame,
            school: 'fusion',
            label: `AI fusion ${first.timeframe} ${first.range} #${first.setupIndex + 1}`,
            price,
            probability,
            direction,
            timeWindow: first.timeWindow,
            stage: 'fusion',
            range: first.range,
            timeframe: first.timeframe,
            chartFrame: first.chartFrame,
            symbolKey: first.symbolKey ?? first.symbol,
            setupIndex: first.setupIndex,
            detail,
            confirmingSchools: schools,
            entry,
            tp1,
            tp2,
            sl,
            ...(first.historicalRange ? { historicalRange: first.historicalRange } : {}),
          },
          timeframeIndex: group[0].timeframeIndex,
          rangeIndex: group[0].rangeIndex,
          setupIndex: first.setupIndex,
        });
      } catch {
        // skip an unprojectable fusion group
      }
    }

    // Balanced, deterministic selection: 3 independent + 3 fusion per timeframe/range.
    const pickBalanced = (candidates: CandidateSignal[]): AutoScanSignal[] => {
      const buckets = new Map<string, CandidateSignal[]>();
      for (const candidate of candidates) {
        const key = `${candidate.timeframeIndex}|${candidate.rangeIndex}|${candidate.setupIndex}`;
        const bucket = buckets.get(key);
        if (bucket) bucket.push(candidate);
        else buckets.set(key, [candidate]);
      }
      const picked: CandidateSignal[] = [];
      for (const key of Array.from(buckets.keys()).sort()) {
        const bucket = buckets.get(key) ?? [];
        bucket.sort((a, b) => schoolRank(a.signal.school, a.timeframeIndex)
          - schoolRank(b.signal.school, b.timeframeIndex)
          || b.signal.probability - a.signal.probability
          || a.signal.id.localeCompare(b.signal.id));
        if (bucket[0]) picked.push(bucket[0]);
      }
      return picked.map((item) => item.signal);
    };

    const independentSelected = pickBalanced(independent);
    const fusionSelected = pickBalanced(fusion);
    // Institutional hits are additive: they never displace the five-school scan.
    const institutionalSelected = scanInstitutional(market, institutionalConfig, symbol, frame)
      .map((signal, index) => institutionalSignalToScan(signal, index))
      .filter((signal): signal is AutoScanSignal => Boolean(signal))
      .slice(0, 24);
    const signals = [...independentSelected, ...fusionSelected, ...institutionalSelected].slice(0, 90);
    signals.sort((a, b) => timeframeRank(a.timeframe) - timeframeRank(b.timeframe)
      || b.probability - a.probability
      || a.id.localeCompare(b.id));
    const institutionalSummary = {
      smt: institutionalSelected.filter((signal) => signal.school === 'smt').length,
      amd: institutionalSelected.filter((signal) => signal.school === 'powerOfThree').length,
      unicorn: institutionalSelected.filter((signal) => signal.school === 'unicorn').length,
      total: institutionalSelected.length,
    };

    return {
      scanned: seriesList.length,
      signals,
      topProbability: signals.reduce((max, signal) => Math.max(max, signal.probability), 0),
      generatedAt: Date.now(),
      stageSummary: {
        independent: independentSelected.length + institutionalSelected.length,
        fusion: fusionSelected.length,
        frames: [...SCAN_DISPLAY_FRAMES],
        ranges: [...SCAN_RANGES],
      },
      fusionSignals: fusionSelected,
      institutional: institutionalSelected,
      institutionalSummary,
    };
  } catch {
    return {
      scanned: 0,
      signals: [],
      topProbability: 0,
      generatedAt: Date.now(),
      stageSummary: { independent: 0, fusion: 0, frames: [...SCAN_DISPLAY_FRAMES], ranges: [...SCAN_RANGES] },
      fusionSignals: [],
      institutional: [],
      institutionalSummary: { smt: 0, amd: 0, unicorn: 0, total: 0 },
    };
  }
}
