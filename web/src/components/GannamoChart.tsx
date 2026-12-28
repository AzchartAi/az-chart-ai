'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { UTCTimestamp } from 'lightweight-charts';
import type { Bar, Ephemeris, GplConfig } from '@/lib/gann';
import { activeCycle, activeGplModes, anchorPrice, buildAspectLines, COLORS, cycleSpan, effectiveUnit, longitudeAt, norm360, planetValues } from '@/lib/gann';
import type { DailyMap, MetaMap } from '@/lib/data';
import { canUseRest, fetchOlderBars, loadBars } from '@/lib/data';
import { arabicDisplayLabel, placeBadges, type BadgeItem } from '@/lib/badges';
import { EMPTY as EMPTY_SMC, type SmcConfig, type SmcResult } from '@/lib/smc';
import { computeDelta, computeVolumeProfile, detectSweeps, type OrderFlowConfig } from '@/lib/orderFlow';
import { autoAnchorPivots, buildFanRays, buildFanSeries, computeMacd, normalizeManualPivot, resolvePivot, sq9Levels, type GannConfig, type ManualPivot, type Sq9Pivot } from '@/lib/gannTools';
import { detectConfluenceAlerts } from '@/lib/confluence';
import { detectDivergences } from '@/lib/divergence';
import { fetchAggTradesWindow, aggregateFootprint, footprintPoc, type FootprintCandles, type AggTradeLike } from '@/lib/footprint';
import { SQ9_ANGLES, solarDegreeMarks } from '@/utils/gannGeometry';
import { mergeLiveBar, useBinanceLive } from '@/lib/useBinanceLive';
import { detectElliottWaves, ELLIOTT_STRUCTURE_COLORS } from '@/lib/elliott';
import { buildLevelLadder, nearestAnchors, type LadderLevel } from '@/lib/levels';
import { SCHOOLS, isolationLayers } from '@/lib/schools';
import { classifyManualHarmonic, detectFormingHarmonics, detectHarmonics, projectManualHarmonic, type FormingHarmonicPattern } from '@/lib/harmonics';
import { selectHarmonicLod } from '@/lib/harmonicLod';
import { runHarmonicScan, runPlaceboScan, runSmcScan } from '@/lib/analysisWorkerClient';
import { candleStore } from '@/lib/candle-store';
import { hydrateArchiveFromIdb, loadDeviceArchive, mergeWithArchive, persistDeviceArchive, updateArchiveOutcomes, type ArchivedHarmonic } from '@/lib/harmonicArchive';
import { detectLiquidity } from '@/lib/liquidity';
import { buildFusionSetups, mergeAiSetups, scoreConfluence, type AiSetup } from '@/lib/aiConfluence';
import type { MarketContextResult } from '@/lib/marketContext';
import type { InstitutionalSignal } from '@/lib/institutional';
import type { AutoScanResult } from '@/lib/autoScan';
import type { SchoolPlan } from '@/lib/schoolEngine';
import type { AdvancedConfig } from '@/components/AdvancedSettingsDrawer';
import type { StrategyKind, StrategyLayers } from './StrategyPills';

const ZODIAC = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'];

const PLANET_GLYPHS: Record<string, string> = {
  Sun: '☉', Moon: '☽', Mercury: '☿', Venus: '♀', Mars: '♂', Jupiter: '♃',
  Saturn: '♄', Uranus: '♅', Neptune: '♆', Pluto: '♇', Earth: '⊕',
};

const intraday = (f: string) => !['1D', '1W'].includes(f);
const chartTime = (b: Bar, _f: string) => b.ts as UTCTimestamp;
const decimals = (u: number) => (u >= 1 ? 2 : u >= 0.1 ? 3 : u >= 0.01 ? 4 : 5);
const fmt = (n: number | null | undefined, u = 1) => n == null || !Number.isFinite(n) ? '\u2014' : Number(n).toLocaleString('en-US', { minimumFractionDigits: decimals(u), maximumFractionDigits: decimals(u) });
// Price-axis only: round ticks drop the trailing zeros (54,000 not 54,000.00)
// while real prices keep their unit precision (61,093.44).
const fmtAxis = (n: number, u = 1) => {
  if (!Number.isFinite(n)) return '\u2014';
  const d = decimals(u);
  return Number(n).toLocaleString('en-US', { minimumFractionDigits: Number.isInteger(n) ? 0 : d, maximumFractionDigits: d });
};

type PaneId = 'rsi' | 'macd' | 'divergence' | 'cvd' | 'stoch' | 'adx';
const PANE_ORDER: PaneId[] = ['rsi', 'divergence', 'stoch', 'adx', 'cvd', 'macd'];
const PANE_LABEL: Record<PaneId, string> = { rsi: 'RSI', divergence: 'Div', stoch: 'Stoch', adx: 'ADX', cvd: 'CVD', macd: 'MACD' };
// At most this many indicator panes stay visible; the rest switch via tabs
// so four indicators can never squeeze the candles into a sliver (owner).
const MAX_PANES = 2;

const frameSeconds: Record<string, number> = {
  '1m': 60, '5m': 300, '15m': 900, '30m': 1800,
  '1h': 3600, '1H': 3600, '2h': 7200, '4h': 14400, '4H': 14400,
  '6h': 21600, '12h': 43200, '1D': 86400, '3D': 259200,
  '1W': 604800, '1M': 2592000,
};

// Chart-side history only (the past analyzer paginates Binance independently
// to inception). 90k-120k-bar backfills made every detector cascade take
// seconds on mobile; 20-24k bars is plenty for the visible chart + archive.
const historyCapForFrame = (frame: string): number => {
  switch (frame) {
    case '1m': return 20000;
    case '5m': return 20000;
    case '15m': return 24000;
    case '30m': return 24000;
    case '1h': return 24000;
    default: return 24000;
  }
};

// Detectors run on at most this many trailing bars regardless of how much
// history the chart holds (scroll-loading can grow cleanBars unboundedly).
const ANALYSIS_CAP = 5000;

// Completed backfilled history per symbol:frame (2-min TTL), so revisiting a
// frame never re-paginates Binance from scratch.
const historyCache = new Map<string, { bars: Bar[]; ts: number }>();
const HISTORY_CACHE_MAX = 6;
const HISTORY_CACHE_TTL_MS = 120000;

const countdownText = (frame: string): string => {
  const step = frameSeconds[frame] || 86400;
  const left = step - (Math.floor(Date.now() / 1000) % step);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(Math.floor(left / 3600))}:${pad(Math.floor((left % 3600) / 60))}:${pad(left % 60)}`;
};

const emaSeriesOf = (vals: number[], period: number): number[] => {
  const k = 2 / (period + 1);
  const out = new Array<number>(vals.length).fill(NaN);
  let cur = NaN;
  vals.forEach((v, i) => {
    cur = Number.isFinite(cur) ? v * k + cur * (1 - k) : v;
    out[i] = cur;
  });
  return out;
};

const stochRsiOf = (rsi: number[], rsiLen = 14, smooth = 3): number[] => {
  const raw = new Array<number>(rsi.length).fill(NaN);
  for (let i = rsiLen - 1; i < rsi.length; i++) {
    let mn = Infinity; let mx = -Infinity;
    for (let k = i - rsiLen + 1; k <= i; k++) {
      const v = rsi[k];
      if (Number.isFinite(v)) { mn = Math.min(mn, v); mx = Math.max(mx, v); }
    }
    raw[i] = mx > mn && Number.isFinite(rsi[i]) ? ((rsi[i] - mn) / (mx - mn)) * 100 : 50;
  }
  return emaSeriesOf(raw, smooth);
};

const adxSeriesOf = (bars: Bar[]): { plusDI: number[]; minusDI: number[]; adx: number[] } => {
  const n = bars.length;
  const plusDI = new Array<number>(n).fill(NaN);
  const minusDI = new Array<number>(n).fill(NaN);
  const adx = new Array<number>(n).fill(NaN);
  if (n < 30) return { plusDI, minusDI, adx };
  let trS = 0; let pdmS = 0; let mdmS = 0;
  const dx: number[] = new Array(n).fill(NaN);
  for (let i = 1; i < n; i++) {
    const h = bars[i].h; const l = bars[i].l; const pc = bars[i - 1].c;
    const ph = bars[i - 1].h; const pl = bars[i - 1].l;
    const tr = Math.max(h - l, Math.abs(h - pc), Math.abs(l - pc));
    const up = h - ph; const dn = pl - l;
    const pdm = up > dn && up > 0 ? up : 0;
    const mdm = dn > up && dn > 0 ? dn : 0;
    if (i <= 14) { trS += tr; pdmS += pdm; mdmS += mdm; }
    else {
      trS += (tr - trS) / 14; pdmS += (pdm - pdmS) / 14; mdmS += (mdm - mdmS) / 14;
    }
    if (i >= 14 && trS > 0) {
      plusDI[i] = (pdmS / trS) * 100;
      minusDI[i] = (mdmS / trS) * 100;
      const sum = plusDI[i] + minusDI[i];
      dx[i] = sum > 0 ? (Math.abs(plusDI[i] - minusDI[i]) / sum) * 100 : 0;
    }
  }
  let adxCur = NaN;
  for (let i = 14; i < n; i++) {
    if (!Number.isFinite(dx[i])) continue;
    adxCur = Number.isFinite(adxCur) ? (dx[i] + adxCur * 13) / 14 : dx[i];
    adx[i] = adxCur;
  }
  return { plusDI, minusDI, adx };
};

const seBandsOf = (closes: number[], period = 20): { upper: number[]; lower: number[]; mid: number[] } => {
  const n = closes.length;
  const upper = new Array<number>(n).fill(NaN);
  const lower = new Array<number>(n).fill(NaN);
  const mid = new Array<number>(n).fill(NaN);
  for (let i = period - 1; i < n; i++) {
    const xs = Array.from({ length: period }, (_, k) => k);
    const ys = closes.slice(i - period + 1, i + 1);
    const mx = (period - 1) / 2;
    const my = ys.reduce((a, b) => a + b, 0) / period;
    let num = 0; let den = 0;
    xs.forEach((x, k) => { num += (x - mx) * (ys[k] - my); den += (x - mx) ** 2; });
    const slope = den > 0 ? num / den : 0;
    const intercept = my - slope * mx;
    let se = 0;
    xs.forEach((x, k) => { se += (ys[k] - (intercept + slope * x)) ** 2; });
    se = Math.sqrt(se / period);
    const fit = intercept + slope * (period - 1);
    mid[i] = fit;
    upper[i] = fit + 2 * se;
    lower[i] = fit - 2 * se;
  }
  return { upper, lower, mid };
};

const computeRsi = (bars: Bar[], period = 14): number[] => {
  const out = new Array<number>(bars.length).fill(NaN);
  if (bars.length <= period) return out;
  let gain = 0;
  let loss = 0;
  for (let i = 1; i <= period; i++) {
    const diff = bars[i].c - bars[i - 1].c;
    if (diff >= 0) gain += diff;
    else loss -= diff;
  }
  let avgGain = gain / period;
  let avgLoss = loss / period;
  const value = () => avgLoss === 0 ? 100 : 100 - 100 / (1 + avgGain / avgLoss);
  out[period] = value();
  for (let i = period + 1; i < bars.length; i++) {
    const diff = bars[i].c - bars[i - 1].c;
    avgGain = (avgGain * (period - 1) + (diff > 0 ? diff : 0)) / period;
    avgLoss = (avgLoss * (period - 1) + (diff < 0 ? -diff : 0)) / period;
    out[i] = value();
  }
  return out;
};

type FanRayView = {
  id: string;
  ratio: string;
  color: string;
  isMain: boolean;
  direction: 'UP' | 'DOWN';
  data: { time: number; value: number }[];
};

const formatChartTime = (time: unknown): string => {
  let seconds = NaN;
  if (typeof time === 'number') seconds = time;
  else if (typeof time === 'string') seconds = Date.parse(time) / 1000;
  else if (time && typeof time === 'object') {
    const day = time as { year?: number; month?: number; day?: number };
    if (typeof day.year === 'number' && typeof day.month === 'number' && typeof day.day === 'number') {
      seconds = Date.UTC(day.year, day.month - 1, day.day) / 1000;
    }
  }
  if (!Number.isFinite(seconds)) return '';
  const date = new Date(Math.floor(seconds) * 1000);
  if (Number.isNaN(date.getTime())) return '';
  const iso = date.toISOString();
  return `${iso.slice(0, 10)} ${iso.slice(11, 16)}`;
};

/** Time-axis tick labels by tick type (owner: dates overlapped when zoomed
 *  out). Intraday ticks show time only; day/month/year boundaries show the
 *  date — the library picks the type by spacing, so labels never crowd. */
const AR_MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
// Last tick type the library asked us to format (Year/Month/Day/Time). The
// future ruler mirrors it so both halves of the axis read the same (owner).
let lastAxisTickType = 2;
const formatTickMark = (time: unknown, tickType: number): string | null => {
  let seconds = NaN;
  if (typeof time === 'number') seconds = time;
  else if (typeof time === 'string') seconds = Date.parse(time) / 1000;
  else if (time && typeof time === 'object') {
    const day = time as { year?: number; month?: number; day?: number };
    if (typeof day.year === 'number' && typeof day.month === 'number' && typeof day.day === 'number') {
      seconds = Date.UTC(day.year, day.month - 1, day.day) / 1000;
    }
  }
  if (!Number.isFinite(seconds)) return null;
  const date = new Date(Math.floor(seconds) * 1000);
  if (Number.isNaN(date.getTime())) return null;
  lastAxisTickType = tickType;
  const iso = date.toISOString();
  if (tickType === 0) return iso.slice(0, 4); // Year
  if (tickType === 1) return AR_MONTHS[date.getUTCMonth()] ?? iso.slice(5, 7); // Month name (Arabic); the Year tick separates years
  if (tickType === 2) return iso.slice(5, 10); // Day of month: MM-DD
  if (tickType === 4) return iso.slice(11, 19); // Time with seconds
  return iso.slice(11, 16); // Time: HH:MM
};

export interface AiChartUpdate { setups: AiSetup[]; status: string; generatedAt: number }

interface Props {
  symbol: string;
  frame: string;
  mode: string;
  cfg: GplConfig;
  smcCfg: SmcConfig;
  gannCfg: GannConfig;
  layers: StrategyLayers;
  manualPivot: ManualPivot | null;
  pivotPicker: boolean;
  gannPicker: 'sq9' | 'fan' | null;
  onAddSq9Pivot: (pivot: ManualPivot, keepOpen?: boolean) => void;
  onAddFanPivot: (pivot: ManualPivot, keepOpen?: boolean, dual?: boolean) => void;
  autoAnchorKind: 'sq9' | 'fan' | null;
  autoAnchorSeq: number;
  meta: MetaMap;
  daily: DailyMap;
  ephemeris: Ephemeris;
  onToggleLayer: (layer: keyof StrategyLayers) => void;
  onToggleFlowTool?: (id: string) => void;
  onToggleFan?: () => void;
  /** Professional drawing tool (owner request): active tool id, magnet, hide/clear bumps. */
  drawingTool?: import('./DrawingToolsPanel').DrawingToolId | null;
  drawingMagnet?: boolean;
  drawingsHiddenToken?: number;
  drawingsClearToken?: number;
  /** Bump to remove the last manual drawing (owner undo). */
  drawingUndoToken?: number;
  /** Exness-style drawing: style for new drawings, erase-one mode, hide-all toggle. */
  drawingStyle?: { color: string; width: number; dash?: boolean };
  drawingErase?: boolean;
  drawingsHidden?: boolean;
  drawingCancelToken?: number;
  drawingRestyleToken?: number;
  drawingDeleteSelectedToken?: number;
  drawingHideSelectedToken?: number;
  drawingLockToken?: number;
  drawingDuplicateToken?: number;
  /** Auto-detected harmonic pattern id to emphasize (khulio list selection). */
  focusHarmonic?: string | null;
  onDrawingSelect?: (id: string | null, tool?: string) => void;
  onDrawingPlaced?: () => void;
  drawingsPanelOpen?: boolean;
  /** Indicator pane controls (eye/settings/delete) from the pane tab strip. */
  onPaneAction?: (id: PaneId, action: 'settings' | 'delete') => void;
  onOpenSettings: (kind: StrategyKind, section?: string) => void;
  onManualPivot: (pivot: ManualPivot) => void;
  onStatus?: (status: string) => void;
  onNetworkError?: (error: string) => void;
  onPrice?: (price: number) => void;
  /** Reports the chart's own bars so the terminal anchors future setups to live chart data. */
  onChartBars?: (bars: { ts?: number; c: number; h: number; l: number; v?: number }[]) => void;
  retryKey?: number;
  orderFlow: OrderFlowConfig;
  onReplayExit?: () => void;
  advanced: AdvancedConfig;
  market: MarketContextResult | null;
  onAiUpdate?: (update: AiChartUpdate) => void;
  autoScan?: AutoScanResult | null;
  /** Per-school full-history audit used for past TP3 markers + future setup pills. */
  schoolPlan?: SchoolPlan | null;
  /** Extra per-school future setups whose targets were explicitly toggled on (◎). */
  schoolTargetExtras?: Array<{ school: string; setup: any }>;
  /** Institutional engine hits (SMT / AMD / Unicorn) supplied by the terminal page. */
  institutional?: InstitutionalSignal[];
  /** Jump target published by AI drawers: scroll + gold projection marker. */
  target?: { id: string; symbol: string; frame: string; price: number; index?: number; token: number } | null;
  /** Increment when a setup is tapped: fits the full pattern range into view. */
  fitRequest?: number;
  /** Increment when AI analysis starts: gold quote-simulation laser sweep. */
  laserToken?: number;
  /** Simple mode keeps only the cleanest 3 supply/demand levels. */
  simpleMode?: boolean;
  /** Disable all astrological price-line drawing (used by خوليو في اي بي). */
  disableAstro?: boolean;
  /** Astro/Gann dashed lines only when GAN (or Omni) school is selected (owner). */
  astroActive?: boolean;
  /** Khulio: draw only nearest liquidity/Ironclad levels to declutter. */
  declutter?: boolean;
  /** Divergence layer (owner): RSI pane + price/oscillator connector lines. */
  showDivergence?: boolean;
  /** Cumulative delta (CVD) pane — VOL school sub-layer. */
  showCvd?: boolean;
  /** Footprint clusters from aggTrades for the visible window. */
  showFootprint?: boolean;
  /** Cancel the in-progress drawing (status-line ✕ button). */
  onCancelDrawing?: () => void;
  /** Optional indicator overlays/panes toggled from the indicators library. */
  indLayers?: { emaCross?: boolean; vwma?: boolean; vwap?: boolean; seb?: boolean; fractal?: boolean; stochRsi?: boolean; adx?: boolean; vrProfile?: boolean };
  /** Open demo positions drawn as entry lines with live PnL tags (Exness-style). */
  demoPositions?: Array<{ id: string; side: 'buy' | 'sell'; lot: number; entry: number; sl: number; tp1: number; pnl: number; pnlAtSl: number; pnlAtTp: number; entryTs: number }>;
  onCloseDemoPosition?: (id: string) => void;
  onSelectDemoPosition?: (id: string) => void;
  onModifyDemoPosition?: (id: string, patch: { sl?: number; tp1?: number }) => boolean;
  t: (key: string) => string;
}

export default function GannamoChart({
  symbol, frame, mode, cfg, smcCfg, gannCfg, layers, manualPivot, pivotPicker,
  gannPicker, orderFlow, onReplayExit, onAddSq9Pivot, onAddFanPivot, autoAnchorKind, autoAnchorSeq,
  meta, daily, ephemeris, onToggleLayer, onToggleFlowTool, onToggleFan, onOpenSettings, onManualPivot, onStatus, onNetworkError, onPrice, onChartBars, retryKey = 0, drawingTool = null, drawingMagnet = true, drawingsHiddenToken = 0, drawingsClearToken = 0, drawingUndoToken = 0, drawingStyle, drawingErase = false, drawingsHidden = false, drawingCancelToken = 0, drawingRestyleToken = 0, drawingDeleteSelectedToken = 0, drawingHideSelectedToken = 0, onDrawingSelect, onDrawingPlaced, drawingsPanelOpen = false,
  advanced, market, onAiUpdate, autoScan, schoolPlan = null, schoolTargetExtras = [], institutional = [], target, fitRequest = 0, laserToken = 0, simpleMode = false, disableAstro = false, astroActive = true, declutter = false, showDivergence = false, showCvd = false, showFootprint = false, onCancelDrawing, indLayers, onPaneAction, demoPositions = [], onCloseDemoPosition, onSelectDemoPosition, onModifyDemoPosition, drawingLockToken = 0, drawingDuplicateToken = 0, focusHarmonic = null, t,
}: Props) {
  const boxRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const chartRef = useRef<any>(null);
  const candleRef = useRef<any>(null);
  const volumeRef = useRef<any>(null);
  const lwcRef = useRef<any>(null);
  const priceLinesRef = useRef<any[]>([]);
  const marginKeyRef = useRef('');
  const fanSeriesRef = useRef<Record<string, any>>({});
  const drawRef = useRef<() => void>(() => {});
  const visibleRef = useRef<{ from: number; to: number } | null>(null);
  const viewKeyRef = useRef('');
  const barsRef = useRef<Bar[]>([]);
  const olderLoadingRef = useRef(false);
  const pendingTimeViewRef = useRef<{ from: any; to: any } | null>(null);
  const fitAllRef = useRef(false);
  const historyDoneRef = useRef('');
  const fitPendingRef = useRef(false);
  const olderLoadCheckRef = useRef<((range: { from: number; to: number }) => void) | null>(null);
  const countdownRef = useRef<HTMLDivElement>(null);
  const autoAnchorMountedRef = useRef(false);
  const autoAnchorRef = useRef({ kind: autoAnchorKind, onAddSq9Pivot, onAddFanPivot });
  const focusFitKeyRef = useRef('');
  const clickInspectorRef = useRef<((x: number, y: number, longPress?: boolean, hover?: boolean) => void) | null>(null);
  const drawingClickRef = useRef<((param: any) => boolean) | null>(null);
  const drawingsHydratingRef = useRef(false);
  const pickersRef = useRef({ gannPicker, pivotPicker, manual: gannCfg.pivotMode === 'manual' });
  const replayRef = useRef<{ enabled: boolean; index: number | null }>({ enabled: orderFlow.replay.enabled, index: null });
  const sweepAlertRef = useRef<number | null>(null);
  const placedBadgesRef = useRef<{ x: number; y: number; text: string; info?: BadgeItem['info'] }[]>([]);
  const targetTokenRef = useRef<number | null>(null);

  const [bars, setBars] = useState<Bar[]>([]);
  // Throttled snapshot feeding the heavy detectors (see snapshot effect below).
  const [analysisBars, setAnalysisBars] = useState<Bar[]>([]);
  const [status, setStatus] = useState(t('chart.loading'));
  // Status is a transient diagnostic: shown while loading/backfilling, hidden
  // once the chart is ready, kept forever on errors (owner: it hung over the
  // time axis). Drawing mode forces it back because it hosts the cancel "✕".
  const [statusVisible, setStatusVisible] = useState(true);
  const statusStickyRef = useRef(false);
  const [ready, setReady] = useState(false);
  const [visibleRange, setVisibleRange] = useState<{ from: number; to: number } | null>(null);
  // olderLoads as a ref (not state): backfill batches bump it constantly and a
  // state there re-ran the whole draw cascade per batch. Draw reads the ref.
  const olderLoadsRef = useRef(0);
  // Performance throttles: parent price/chart-bars updates and tick redraws
  // were firing on every websocket tick and re-rendering the whole terminal.
  const lastPriceSentRef = useRef(0);
  const tickDrawRef = useRef(0);
  const chartBarsSentRef = useRef<{ ts: number; key: string }>({ ts: 0, key: '' });
  const chartBarsTimerRef = useRef<number | null>(null);
  const analysisKeyRef = useRef('');
  const analysisLastRef = useRef(0);
  const analysisTimerRef = useRef<number | null>(null);
  const prevCompleteRef = useRef(false);
  const [tick, setTick] = useState(0);
  const [countdown, setCountdown] = useState('--:--:--');
  const [inspector, setInspector] = useState<any>(null);
  const inspectorRef = useRef<any>(null);
  inspectorRef.current = inspector;
  const [inspectorExpanded, setInspectorExpanded] = useState(false);
  useEffect(() => { setInspectorExpanded(false); }, [inspector]);
  const [replayIndex, setReplayIndex] = useState<number | null>(null);
  const [replayPlaying, setReplayPlaying] = useState(false);
  const [replaySpeed, setReplaySpeed] = useState(1);
  const [flowAlert, setFlowAlert] = useState('');
  const [levelFocus, setLevelFocus] = useState<string | null>(null);
  interface UserDrawing { id: string; tool: string; points: Array<{ index: number; price: number; time: number }>; hidden?: boolean; color?: string; width?: number; dash?: boolean; locked?: boolean }
  const [userDrawings, setUserDrawings] = useState<UserDrawing[]>([]);
  const pendingRef = useRef<{ tool: string; points: UserDrawing['points'] } | null>(null);
  // Exness-style drawing interaction: rubber-band preview follows the finger,
  // tap-to-select, tap-near-anchor moves that anchor, erase-one mode.
  const previewRef = useRef<{ x: number; y: number } | null>(null);
  // Live crosshair point + whether our future-time label was drawn last frame
  // (so it is erased when the finger leaves).
  const crosshairRef = useRef<{ x: number; y: number } | null>(null);
  const crosshairLabelRef = useRef(false);
  // Big-press handle + drag-to-draw state (owner touch mechanics): a long
  // press shows a large gold ring offset above the finger at the exact
  // price/time intersection and opens the inspector; armed tools complete
  // by drag-and-release as well as tap-tap.
  const [pressHandle, setPressHandle] = useState<{ x: number; y: number } | null>(null);
  const longPressTimerRef = useRef<number | null>(null);
  const suppressInspectorClickUntilRef = useRef(0);
  const pressStartRef = useRef<{ x: number; y: number } | null>(null);
  // Crosshair hover card: shown only when the intersection rests on data.
  const hoverTimerRef = useRef<number | null>(null);
  const hoverCardRef = useRef(false);
  const hoverPointRef = useRef<{ x: number; y: number } | null>(null);
  const moveDragRef = useRef<{ id: string; index: number } | null>(null);
  // Anchor drag preview: the moved point is drawn from this ref on the canvas,
  // without a React state update per pointer move (owner: the chart shook).
  const movePreviewRef = useRef<{ id: string; index: number; point: { index: number; price: number; time: number } } | null>(null);
  const drawRafRef = useRef(0);
  const scheduleDraw = () => {
    if (drawRafRef.current) return;
    drawRafRef.current = window.requestAnimationFrame(() => { drawRafRef.current = 0; drawRef.current(); });
  };
  // Redraw/state throttle for pointer moves: a full chart repaint at 60Hz
  // shakes on mobile (owner). 50ms keeps the preview smooth without jank.
  const lastMoveDrawRef = useRef(0);
  const dragStateRef = useRef<{
    tool: string; startX: number; startY: number; startPt: { index: number; price: number; time: number } | null;
    moved: boolean; temp: boolean; basePoints: Array<{ index: number; price: number; time: number }>;
    brush: Array<{ index: number; price: number; time: number }>; lastX: number; lastY: number;
  } | null>(null);
  const [selectedDrawingId, setSelectedDrawingId] = useState<string | null>(null);
  // While the user draws or edits, the chart must not re-apply a stored view
  // or re-fit on its own (owner: it shook without their touches).
  const drawingBusyRef = useRef(false);
  drawingBusyRef.current = Boolean(drawingTool || selectedDrawingId || drawingsPanelOpen);
  // While a drawing tool is armed or a drawing is being edited, the chart's
  // own gestures are switched off at the library level: touch belongs to the
  // tool, not to pan/zoom (owner: the chart still moved while drawing).
  useEffect(() => {
    const chart = chartRef.current;
    if (!chart || !ready) return;
    const busy = Boolean(drawingTool || drawingErase || selectedDrawingId);
    try {
      chart.applyOptions(busy
        ? {
          handleScroll: { mouseWheel: false, pressedMouseMove: false, horzTouchDrag: false, vertTouchDrag: false },
          handleScale: { axisPressedMouseMove: false, mouseWheel: false, pinch: false },
        }
        : {
          handleScroll: { mouseWheel: true, pressedMouseMove: true, horzTouchDrag: true, vertTouchDrag: true },
          handleScale: { axisPressedMouseMove: true, mouseWheel: true, pinch: true },
        });
    } catch { /* keep current */ }
  }, [ready, drawingTool, drawingErase, selectedDrawingId]);
  const drawingToolRef = useRef<string | null>(null);
  drawingToolRef.current = drawingTool;
  const selectedDrawingRef = useRef<string | null>(null);
  const drawingStyleRef = useRef<{ color: string; width: number; dash?: boolean } | undefined>(drawingStyle);
  drawingStyleRef.current = drawingStyle;
  const userDrawingsRef = useRef<UserDrawing[]>([]);
  userDrawingsRef.current = userDrawings;
  const selectDrawing = (id: string | null) => {
    selectedDrawingRef.current = id;
    setSelectedDrawingId(id);
    const tool = id ? userDrawingsRef.current.find((d) => d.id === id)?.tool : undefined;
    onDrawingSelect?.(id, tool);
  };
  const drawingArmedAtRef = useRef(0);
  // Per-symbol (not per-frame): points anchor by timestamp+price, so manual
  // drawings stay put across timeframe switches (owner request).
  const drawingStoreKey = `az-drawings-v1:${symbol}`;
  const legacyDrawingStoreKey = `az-drawings-v1:${symbol}:${frame}`;
  const persistDrawings = (next: UserDrawing[]) => {
    try { window.localStorage.setItem(drawingStoreKey, JSON.stringify(next)); } catch { /* quota */ }
  };
  // Snapshot history for the undo button: it restores the state before the
  // last change (a moved point, restyle, delete...) instead of only dropping
  // the newest drawing (owner: move it, then put it back).
  const drawingHistoryRef = useRef<UserDrawing[][]>([]);
  const pushDrawingHistory = () => {
    const hist = drawingHistoryRef.current;
    hist.push(userDrawingsRef.current.map((d) => ({ ...d, points: d.points.map((pt) => ({ ...pt })) })));
    if (hist.length > 24) hist.shift();
  };
  const [showPastHits, setShowPastHits] = useState(true);
  const showPastHitsRef = useRef(showPastHits);
  showPastHitsRef.current = showPastHits;
  // Right margin: ~3/4 candles + 1/4 future space (TradingView-like), derived
  // from the plot width and bar spacing. A fixed bar count pushed the candles
  // off the left edge on a phone (owner).
  const rightOffsetKeyRef = useRef('');
  const applyRightOffset = (force = false) => {
    const chart = chartRef.current;
    const box = boxRef.current;
    if (!chart || !box) return;
    try {
      const ts = chart.timeScale();
      const barSpacing = ts.options().barSpacing || 7;
      const axisW = candleRef.current?.priceScale().width() || 68;
      const plotW = Math.max(120, box.clientWidth - axisW);
      // Fixed future margin: toggling the sniper only hides/shows targets, it
      // never shifts the chart under the user's eyes (owner).
      const frac = 0.28;
      const offset = Math.max(6, Math.min(60, Math.round((plotW * frac) / Math.max(1, barSpacing))));
      const key = `${symbol}:${frame}:${Math.round(box.clientWidth)}`;
      if (!force && rightOffsetKeyRef.current === key) return;
      rightOffsetKeyRef.current = key;
      ts.applyOptions({ rightOffset: offset });
      // Observable for regressions: the future margin must not jump on
      // unrelated toggles (owner: the chart shook when pressing قنص).
      canvasRef.current?.parentElement?.setAttribute('data-right-offset', String(offset));
    } catch { /* noop */ }
  };
  // Single targets switch: past achieved + future targets together (owner).
  const showFutureTargets = showPastHits;
  useEffect(() => { requestAnimationFrame(() => drawRef.current()); }, [showPastHits]);
  useEffect(() => { drawingArmedAtRef.current = Date.now(); }, [drawingTool]);
  // Restore this symbol's manual drawings on load (owner: refresh AND
  // timeframe switches must keep them; points re-anchor by time+price).
  useEffect(() => {
    drawingsHydratingRef.current = true;
    let restored: UserDrawing[] = [];
    const parseDrawings = (raw: string | null): UserDrawing[] => {
      const parsed = raw ? JSON.parse(raw) : null;
      if (!Array.isArray(parsed)) return [];
      return parsed.filter((d: any) => d && typeof d.id === 'string' && Array.isArray(d.points) && d.points.length)
        .map((d: any) => ({
          id: String(d.id),
          tool: String(d.tool || 'trendline'),
          points: d.points.filter((pt: any) => pt && Number.isFinite(Number(pt.price)))
            .map((pt: any) => ({ index: Number(pt.index) || 0, price: Number(pt.price), time: Number(pt.time) || 0 })),
          hidden: false,
          color: typeof d.color === 'string' && d.color ? String(d.color) : undefined,
          width: Number.isFinite(Number(d.width)) && Number(d.width) > 0 ? Number(d.width) : undefined,
          dash: d.dash === true,
          locked: d.locked === true,
        }))
        .filter((d: UserDrawing) => d.points.length);
    };
    try {
      const current = parseDrawings(window.localStorage.getItem(drawingStoreKey));
      const legacy = parseDrawings(window.localStorage.getItem(legacyDrawingStoreKey));
      const byId = new Map(current.map((d) => [d.id, d]));
      let migrated = false;
      for (const d of legacy) if (!byId.has(d.id)) { byId.set(d.id, d); migrated = true; }
      restored = [...byId.values()];
      if (migrated) window.localStorage.setItem(drawingStoreKey, JSON.stringify(restored));
    } catch { restored = []; }
    pendingRef.current = null;
    setUserDrawings(restored);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [drawingStoreKey]);
  useEffect(() => { drawingsHydratingRef.current = false; }, [userDrawings]);
  useEffect(() => { if (drawingsClearToken) { setUserDrawings([]); pendingRef.current = null; previewRef.current = null; selectDrawing(null); persistDrawings([]); } }, [drawingsClearToken]);
  useEffect(() => {
    if (!drawingUndoToken) return;
    // A drawing in progress takes the undo first: each press takes back one
    // recorded point, press after press (owner), and an armed tool never
    // reaches into saved drawings.
    const pend = pendingRef.current;
    if (pend?.points.length) {
      const points = pend.points.slice(0, -1);
      pendingRef.current = points.length ? { ...pend, points } : null;
      if (!points.length) previewRef.current = null;
      onStatus?.(`↩ تم التراجع عن آخر نقطة (بقي ${points.length})`);
      requestAnimationFrame(() => drawRef.current());
      return;
    }
    if (drawingToolRef.current) { onStatus?.('لا نقاط للتراجع عنها'); return; }
    if (!userDrawingsRef.current.length && !drawingHistoryRef.current.length) { onStatus?.('لا توجد رسومات للتراجع عنها'); return; }
    // One touch at a time (owner): a selected drawing is never erased whole by
    // one press. A snapshot holding the drawing restores it (moved point,
    // style change); a snapshot without it trims one point instead of
    // deleting the shape. Only a one-point drawing can be removed.
    const selId = selectedDrawingRef.current;
    const cur = selId ? userDrawingsRef.current.find((d) => d.id === selId) : null;
    const snapshot = drawingHistoryRef.current[drawingHistoryRef.current.length - 1];
    const snapHas = snapshot && selId ? snapshot.find((d) => d.id === selId) : null;
    const trim = Boolean(cur && cur.points.length > 1 && (!snapshot || !snapHas || snapHas.points.length >= cur.points.length));
    if (!trim) drawingHistoryRef.current.pop();
    setUserDrawings((prev) => {
      const next = trim && selId
        ? prev.map((d) => (d.id === selId ? { ...d, points: d.points.slice(0, -1) } : d))
        : (snapshot ?? prev.slice(0, -1));
      persistDrawings(next);
      return next;
    });
    if (!(trim || snapHas)) selectDrawing(null);
    onStatus?.(trim ? '↩ رجعت نقطة واحدة من الرسمة' : '↩ تم التراجع');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [drawingUndoToken]);
  // Switching/cancelling: line tools drop their half point; a manual
  // harmonic/Elliott sequence already started is saved instead of lost.
  const flushPendingDrawing = () => {
    const pend = pendingRef.current;
    if (!pend) return;
    pendingRef.current = null;
    previewRef.current = null;
    const minSave = pend.tool === 'harmonic' ? 3 : (pend.tool === 'elliott' || pend.tool === 'wave3' || pend.tool === 'wave5') ? 2 : 0;
    if (minSave > 0 && pend.points.length >= minSave) {
      const style = drawingStyleRef.current;
      pushDrawingHistory();
      setUserDrawings((prev) => {
        const next = [...prev, { id: `u${Date.now()}-${prev.length}`, tool: pend.tool, points: pend.points, color: style?.color, width: style?.width, dash: style?.dash === true }];
        persistDrawings(next);
        return next;
      });
      onStatus?.(pend.tool === 'harmonic' ? '✧ تم حفظ الهارمونك اليدوي' : '🌊 تم حفظ الموجي اليدوي');
    }
  };
  useEffect(() => { flushPendingDrawing(); }, [drawingTool]);
  useEffect(() => {
    if (!drawingCancelToken) return;
    flushPendingDrawing();
    requestAnimationFrame(() => drawRef.current());
  }, [drawingCancelToken]);
  useEffect(() => {
    if (!drawingRestyleToken) return;
    const id = selectedDrawingRef.current;
    const st = drawingStyleRef.current;
    if (!id || !st) return;
    pushDrawingHistory();
    setUserDrawings((prev) => {
      const next = prev.map((d) => (d.id === id ? { ...d, color: st.color, width: st.width, dash: st.dash === true } : d));
      persistDrawings(next);
      return next;
    });
  }, [drawingRestyleToken]);
  useEffect(() => {
    if (!drawingLockToken) return;
    const id = selectedDrawingRef.current;
    if (!id) return;
    pushDrawingHistory();
    setUserDrawings((prev) => {
      const next = prev.map((d) => (d.id === id ? { ...d, locked: !d.locked } : d));
      persistDrawings(next);
      return next;
    });
  }, [drawingLockToken]);
  useEffect(() => {
    if (!drawingDuplicateToken) return;
    const id = selectedDrawingRef.current;
    if (!id) return;
    const src = userDrawingsRef.current.find((d) => d.id === id);
    if (!src) return;
    const stepSec = barStepSeconds();
    const copy: UserDrawing = {
      ...src,
      id: `u${Date.now()}-${Math.floor(Math.random() * 1e6)}`,
      points: src.points.map((p) => ({ index: p.index + 8, price: p.price, time: p.time > 0 ? p.time + stepSec * 8 : p.time })),
    };
    pushDrawingHistory();
    setUserDrawings((prev) => {
      const next = [...prev, copy];
      persistDrawings(next);
      return next;
    });
    selectDrawing(copy.id);
    onStatus?.('⧉ تم نسخ الرسمة');
  }, [drawingDuplicateToken]);
  useEffect(() => {
    if (!drawingDeleteSelectedToken) return;
    const id = selectedDrawingRef.current;
    if (!id) return;
    pushDrawingHistory();
    setUserDrawings((prev) => {
      const next = prev.filter((d) => d.id !== id);
      persistDrawings(next);
      return next;
    });
    selectDrawing(null);
  }, [drawingDeleteSelectedToken]);
  useEffect(() => {
    if (!drawingHideSelectedToken) return;
    const id = selectedDrawingRef.current;
    if (!id) return;
    pushDrawingHistory();
    setUserDrawings((prev) => {
      const next = prev.map((d) => (d.id === id ? { ...d, hidden: true } : d));
      persistDrawings(next);
      return next;
    });
    selectDrawing(null);
  }, [drawingHideSelectedToken]);
  useEffect(() => {
    if (drawingsHiddenToken) {
      pushDrawingHistory();
      setUserDrawings((prev) => {
        const next = prev.map((d) => ({ ...d, hidden: true }));
        persistDrawings(next);
        return next;
      });
    }
  }, [drawingsHiddenToken]);
  useEffect(() => { requestAnimationFrame(() => drawRef.current()); }, [userDrawings]);
  const [demoDrafts, setDemoDrafts] = useState<Record<string, { sl?: number; tp1?: number }>>({});
  const [expandedDemoTag, setExpandedDemoTag] = useState<string | null>(null);
  const demoDraftsRef = useRef(demoDrafts);
  demoDraftsRef.current = demoDrafts;
  const demoDragRef = useRef<{ id: string; kind: 'sl' | 'tp'; startY: number; moved: boolean } | null>(null);
  // Hover-intent: expanded demo pill opens offset from the pin, so the cursor
  // briefly leaves the mini circle — delay the collapse 350ms (owner flicker fix).
  const demoLeaveTimerRef = useRef<number | null>(null);
  const enterDemoTag = (key: string) => {
    if (demoLeaveTimerRef.current) { window.clearTimeout(demoLeaveTimerRef.current); demoLeaveTimerRef.current = null; }
    setExpandedDemoTag(key);
  };
  const leaveDemoTag = () => {
    if (demoLeaveTimerRef.current) window.clearTimeout(demoLeaveTimerRef.current);
    demoLeaveTimerRef.current = window.setTimeout(() => setExpandedDemoTag(null), 350);
  };
  const [seedArchive, setSeedArchive] = useState<ArchivedHarmonic[]>([]);
  const [forecastStats, setForecastStats] = useState<any>(null);
  const [historyComplete, setHistoryComplete] = useState(false);
  const [archiveTick, setArchiveTick] = useState(0);
  // One-time hydration of the durable archive (IndexedDB through the worker).
  useEffect(() => {
    let cancelled = false;
    hydrateArchiveFromIdb()
      .then((rows) => { if (!cancelled && rows > 0) setArchiveTick((n) => n + 1); })
      .catch(() => { /* optional storage */ });
    return () => { cancelled = true; };
  }, []);

  barsRef.current = bars;
  autoAnchorRef.current = { kind: autoAnchorKind, onAddSq9Pivot, onAddFanPivot };
  pickersRef.current = { gannPicker, pivotPicker, manual: gannCfg.pivotMode === 'manual' };
  replayRef.current = { enabled: orderFlow.replay.enabled, index: replayIndex };

  // TopBar replay button (beside timeframe) toggles play/pause via event.
  useEffect(() => {
    const onToggle = () => {
      if (!orderFlow.replay.enabled) return;
      setReplayPlaying((v) => !v);
    };
    window.addEventListener('az:replay-toggle', onToggle);
    return () => window.removeEventListener('az:replay-toggle', onToggle);
  }, [orderFlow.replay.enabled]);

  useEffect(() => {
    window.dispatchEvent(new CustomEvent('az:replay-state', { detail: { playing: replayPlaying, enabled: orderFlow.replay.enabled } }));
  }, [replayPlaying, orderFlow.replay.enabled]);

  useEffect(() => {
    const id = window.setInterval(() => setTick((n) => n + 1), 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    setCountdown(countdownText(frame));
  }, [frame, tick]);

  useEffect(() => {
    setStatusVisible(true);
    if (statusStickyRef.current) return;
    const id = window.setTimeout(() => setStatusVisible(false), 2600);
    return () => window.clearTimeout(id);
  }, [status]);

  // Permanent harmonic seed archive for this symbol/frame (survives updates).
  useEffect(() => {
    let cancelled = false;
    if (!layers.harmonic && !advanced.harmonic.enabled) { setSeedArchive([]); return; }
    fetch(`/app-next/data/harmonics/${symbol}/${frame}.json`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled) return;
        const rows: ArchivedHarmonic[] = Array.isArray(data?.patterns) ? data.patterns : [];
        setSeedArchive(rows.map((row) => ({ ...row, source: 'seed' as const })));
      })
      .catch(() => { if (!cancelled) setSeedArchive([]); });
    return () => { cancelled = true; };
  }, [symbol, frame, layers.harmonic]);
  useEffect(() => {
    let cancelled = false;
    fetch('/app-next/data/harmonics/forecast-stats.json')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => { if (!cancelled && data) setForecastStats(data); })
      .catch(() => { /* staged probabilities simply unavailable */ });
    return () => { cancelled = true; };
  }, []);

  const last = bars[bars.length - 1];
  const unit = effectiveUnit(cfg, meta[symbol]?.unit || 10, last?.c);
  // Analysis (SMC/harmonics/Elliott/liquidity/audits) runs on candle closes,
  // not on every live tick. Keying cleanBars by candle structure only (count +
  // first/last timestamps) keeps its identity stable while the forming bar
  // ticks, so the heavy detectors recompute once per candle instead of ~10x/s.
  // The forming bar still updates visually via a dedicated update() effect.
  // Key must include symbol/frame + a sealed-price fingerprint (first/middle
  // bar closes): fixture files for different symbols share identical
  // timestamps/lengths, and an initial load can replace bars with identical
  // structure but different prices. First/mid closes never tick intra-candle,
  // so the freeze still holds while the forming bar updates.
  const midBar = bars[Math.floor(bars.length / 2)];
  const barKey = `${symbol}:${frame}:${bars.length}:${bars[0]?.ts ?? 0}:${bars[bars.length - 1]?.ts ?? 0}:${bars[0]?.c ?? 0}:${midBar?.c ?? 0}`;
  const cleanBars = useMemo<Bar[]>(() => {
    const out: Bar[] = [];
    for (const bar of bars) {
      if (!Number.isFinite(bar.ts)) continue;
      if (out.length && bar.ts <= out[out.length - 1].ts) continue;
      out.push(bar);
    }
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [barKey]);
  // Throttled analysis snapshot: heavy detectors (SMC/MACD/harmonics/Elliott/
  // liquidity/profiles) recompute at most every 2s from this instead of on
  // every backfill flush / new candle over tens of thousands of bars (that
  // cascade locked the main thread for seconds on switch). Symbol/frame
  // switches and replay flush immediately.
  useEffect(() => {
    const key = `${symbol}:${frame}`;
    const flush = () => {
      analysisKeyRef.current = key;
      analysisLastRef.current = performance.now();
      const visSpan = visibleRef.current ? Math.max(0, visibleRef.current.to - visibleRef.current.from) : 0;
      const capNow = Math.min(8000, Math.max(ANALYSIS_CAP, Math.round(visSpan * 1.2)));
      setAnalysisBars(cleanBars.length > capNow ? cleanBars.slice(-capNow) : cleanBars);
    };
    const becameComplete = historyComplete && !prevCompleteRef.current;
    prevCompleteRef.current = historyComplete;
    if (analysisKeyRef.current !== key || orderFlow.replay.enabled) {
      if (analysisTimerRef.current) { window.clearTimeout(analysisTimerRef.current); analysisTimerRef.current = null; }
      flush();
      return;
    }
    if (becameComplete) {
      // Briefly defer the big completion cascade so it never lands on the
      // tap that follows a frame switch; the user settles first.
      if (analysisTimerRef.current) window.clearTimeout(analysisTimerRef.current);
      analysisTimerRef.current = window.setTimeout(() => { analysisTimerRef.current = null; flush(); }, 600);
      return;
    }
    // While older history is still paging in, keep detectors on the snapshot
    // they have: a mid-backfill flush blocks the main thread for ~seconds on
    // mobile and swallows taps. The completion flush above refreshes once.
    const backfilling = !historyComplete && cleanBars.length > 1000;
    if (backfilling) return;
    if (performance.now() - analysisLastRef.current >= 2000) { flush(); return; }
    if (analysisTimerRef.current) window.clearTimeout(analysisTimerRef.current);
    analysisTimerRef.current = window.setTimeout(flush, 2000);
  }, [cleanBars, symbol, frame, orderFlow.replay.enabled, historyComplete]);
  const sealedLast = cleanBars[cleanBars.length - 1];
  const aspectLines = useMemo(() => (sealedLast && astroActive)
    ? buildAspectLines({ ephemeris, time: sealedLast.t, unit, cfg, price: sealedLast.c })
    : [], [ephemeris, sealedLast?.t, sealedLast?.c, unit, cfg, astroActive]);
  const smcWorkCfg = useMemo(() => ({ ...smcCfg, maxActiveObs: 6000, showMitigatedObs: true }), [smcCfg]);
  // SMC detection runs in the analysis worker (Stage 0): the chart keeps
  // the latest result keyed by bar count and config, so a long history
  // never blocks the UI thread. Until the first worker result lands, SMC
  // is empty (downstream detectors recompute once it arrives).
  const [workerSmcState, setWorkerSmcState] = useState<{ key: string; smc: SmcResult } | null>(null);
  const smcScanBusyRef = useRef(false);
  useEffect(() => {
    if (!analysisBars.length) return;
    const key = `${symbol}:${frame}:${analysisBars.length}:${smcWorkCfg.swingLength}:${smcWorkCfg.maxActiveObs}:${smcWorkCfg.showMitigatedObs}`;
    if (workerSmcState?.key === key || smcScanBusyRef.current) return;
    smcScanBusyRef.current = true;
    const timer = window.setTimeout(() => {
      runSmcScan(analysisBars, smcWorkCfg)
        .then((smc) => {
          smcScanBusyRef.current = false;
          if (smc) { setWorkerSmcState({ key, smc }); requestAnimationFrame(() => drawRef.current()); }
        })
        .catch(() => { smcScanBusyRef.current = false; });
    }, 150);
    // No cleanup: clearing the debounce timer here could drop the request
    // when the bar snapshot changes within the 150ms window, and the busy
    // ref plus the result key gate duplicate scans instead.
  }, [analysisBars, smcWorkCfg, workerSmcState?.key, symbol, frame]);
  const smc: SmcResult = workerSmcState?.smc ?? EMPTY_SMC;
  const pivot = useMemo(() => {
    if (mode !== 'ghannamo') return null;
    if (gannCfg.pivotMode === 'manual') return normalizeManualPivot(manualPivot || gannCfg.manualPivot || null);
    return resolvePivot(cleanBars, gannCfg, visibleRange);
  }, [cleanBars, gannCfg, manualPivot, mode, visibleRange]);

  const sq9Pivots = useMemo(() => gannCfg.sq9Pivots.filter((p) => p.visible), [gannCfg.sq9Pivots]);
  const renderSq9Pivots = useMemo<Sq9Pivot[]>(() => {
    if (sq9Pivots.length) return sq9Pivots;
    if (gannCfg.showSq9 && pivot) {
      return [{ id: 'auto', ...pivot, mark: 'HIGH', color: '#a78bfa', visible: true }];
    }
    return [];
  }, [sq9Pivots, gannCfg.showSq9, pivot]);

  useEffect(() => {
    if (cleanBars.length < 20) return;
    const key = `${symbol}:${frame}`;
    const send = () => {
      chartBarsSentRef.current = { ts: performance.now(), key };
      onChartBars?.(cleanBars.slice(-24000).map((b) => ({ ts: b.ts, c: b.c, h: b.h, l: b.l, v: b.v })));
    };
    const lastSent = chartBarsSentRef.current;
    if (lastSent.key !== key || performance.now() - lastSent.ts >= 2500) {
      send();
      return;
    }
    if (chartBarsTimerRef.current) window.clearTimeout(chartBarsTimerRef.current);
    chartBarsTimerRef.current = window.setTimeout(() => { chartBarsTimerRef.current = null; send(); }, 2500);
  }, [cleanBars, onChartBars, symbol, frame]);
  const macd = useMemo(
    () => computeMacd(analysisBars, gannCfg.macdFast, gannCfg.macdSlow, gannCfg.macdSignal),
    [analysisBars, gannCfg.macdFast, gannCfg.macdSlow, gannCfg.macdSignal],
  );

  const dayKeys = useMemo(() => {
    // Derive profile days from the chart bars themselves (last bar = today,
    // last earlier bar = yesterday) so POC/VA levels work on every timeframe
    // from the first loaded chunk, instead of fixed fixture daily dates that
    // intraday live bars may not contain yet.
    const lastBar = analysisBars[analysisBars.length - 1];
    const today = lastBar?.t ? String(lastBar.t).slice(0, 10) : '';
    let prev = '';
    for (let i = analysisBars.length - 2; i >= 0; i--) {
      const d = String(analysisBars[i]?.t || '').slice(0, 10);
      if (d && d !== today) { prev = d; break; }
    }
    if (!today && daily[symbol]?.length) {
      const src = daily[symbol];
      return { prev: src.length > 1 ? src[src.length - 2].t.slice(0, 10) : '', today: src[src.length - 1].t.slice(0, 10) };
    }
    return { prev, today };
  }, [analysisBars, daily, symbol]);
  const profiles = useMemo(() => ({
    prev: computeVolumeProfile(analysisBars, dayKeys.prev),
    today: computeVolumeProfile(analysisBars, dayKeys.today),
  }), [analysisBars, dayKeys]);
  const deltaData = useMemo(() => computeDelta(analysisBars, orderFlow.delta.spikeMultiplier), [analysisBars, orderFlow.delta.spikeMultiplier]);
  const sweeps = useMemo(() => detectSweeps(analysisBars, orderFlow.sweep.wickRatio), [analysisBars, orderFlow.sweep.wickRatio]);
  const displayBars = useMemo(
    () => (orderFlow.replay.enabled && replayIndex != null ? cleanBars.slice(0, replayIndex + 1) : cleanBars),
    [cleanBars, orderFlow.replay.enabled, replayIndex],
  );
  // Detector-facing bars: replay slices the live set (snapshot flushes
  // immediately in replay), otherwise the throttled analysis snapshot.
  const analysisDisplayBars = useMemo(
    () => (orderFlow.replay.enabled && replayIndex != null ? cleanBars.slice(0, replayIndex + 1) : analysisBars),
    [cleanBars, analysisBars, orderFlow.replay.enabled, replayIndex],
  );
  const rsiSeries = useMemo(
    () => computeRsi(analysisDisplayBars, gannCfg.rsiPeriod),
    [analysisDisplayBars, gannCfg.rsiPeriod],
  );
  const divergences = useMemo(
    () => (showDivergence ? detectDivergences(smc.swings, rsiSeries) : []),
    [showDivergence, smc.swings, rsiSeries],
  );
  // Footprint: aggTrades for the VISIBLE window ("all" on screen). Cache is
  // kept per symbol:frame; only missing time-gaps are fetched (sequential
  // pagination — parallel slices trip the REST rate limit in practice).
  const footprintCacheRef = useRef<FootprintCandles>(new Map());
  const footprintRowSizeRef = useRef(1);
  const footprintOwnerRef = useRef('');
  const footprintFetchedRef = useRef<Set<number>>(new Set());
  const footprintRangesRef = useRef<Array<[number, number]>>([]);
  const [footprintVersion, setFootprintVersion] = useState(0);
  useEffect(() => {
    if (!showFootprint || !ready || !bars.length) return;
    const stepMs = (frameSeconds[frame] || 86400) * 1000;
    const vis = visibleRef.current;
    const toIdx = Math.min(bars.length - 1, Math.ceil(vis?.to ?? bars.length - 1));
    const rawFrom = Math.floor(vis?.from ?? bars.length - 200);
    const fromIdx = Math.max(0, Math.min(rawFrom, Math.max(0, toIdx - 149)));
    if (toIdx < fromIdx) return;
    const startMs = bars[fromIdx].ts * 1000;
    const endMs = bars[toIdx].ts * 1000 + stepMs - 1;
    const owner = `${symbol}:${frame}`;
    if (footprintOwnerRef.current !== owner) {
      footprintOwnerRef.current = owner;
      footprintCacheRef.current = new Map();
      footprintFetchedRef.current = new Set();
      footprintRangesRef.current = [];
      const winRanges = bars.slice(fromIdx, toIdx + 1).map((b) => b.h - b.l).filter((v) => Number.isFinite(v) && v > 0).sort((a, b) => a - b);
      const medRange = winRanges.length ? winRanges[Math.floor(winRanges.length / 2)] : 0;
      footprintRowSizeRef.current = Math.max(unit, medRange / 30, 1e-7);
    }
    const rowSize = footprintRowSizeRef.current;
    const binSym = meta[symbol]?.symbol || `${symbol.toUpperCase()}USDT`;
    canvasRef.current?.parentElement?.setAttribute('data-footprint-window', `${fromIdx}-${toIdx}/${bars.length} vis:${vis?.from ?? '?'}-${vis?.to ?? '?'}`);
    // Missing gaps inside the visible window (newest first for instant feedback).
    const gaps: Array<[number, number]> = [];
    let cursor = startMs;
    const sortedRanges = [...footprintRangesRef.current].sort((a, b) => a[0] - b[0]);
    for (const [gs, ge] of sortedRanges) {
      if (ge < cursor) continue;
      if (gs > cursor) gaps.push([cursor, Math.min(gs - 1, endMs)]);
      cursor = Math.max(cursor, ge + 1);
      if (cursor > endMs) break;
    }
    if (cursor <= endMs) gaps.push([cursor, endMs]);
    if (!gaps.length) return;
    gaps.sort((a, b) => b[1] - a[1]);
    let cancelled = false;
    const runGaps = async () => {
      for (const [gs, ge] of gaps) {
        if (cancelled) return;
        const tmp: FootprintCandles = new Map();
        await fetchAggTradesWindow(binSym, gs, ge, {
          maxTrades: 900_000,
          slices: 8,
          onChunk: (chunk: AggTradeLike[]) => {
            if (cancelled) return;
            aggregateFootprint(chunk, stepMs, rowSize, tmp);
            for (const [cts, rows] of tmp) footprintCacheRef.current.set(cts, rows);
            setFootprintVersion((v) => v + 1);
          },
        }).catch(() => undefined);
        if (cancelled) return;
        footprintRangesRef.current = [...footprintRangesRef.current, [gs, ge] as [number, number]].sort((a, b) => a[0] - b[0]);
      }
    };
    void runGaps();
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showFootprint, ready, symbol, frame, bars.length, visibleRange, unit]);

  const cvdSeries = useMemo(() => {
    if (!showCvd) return [];
    let acc = 0;
    return analysisDisplayBars.map((b) => {
      const v = Number.isFinite(b.v) ? b.v : 0;
      acc += b.c >= b.o ? v : -v;
      return acc;
    });
  }, [showCvd, analysisDisplayBars]);
  const indEmaFast = useMemo(() => (indLayers?.emaCross ? emaSeriesOf(analysisDisplayBars.map((b) => b.c), 20) : []), [indLayers?.emaCross, analysisDisplayBars]);
  const indEmaSlow = useMemo(() => (indLayers?.emaCross ? emaSeriesOf(analysisDisplayBars.map((b) => b.c), 50) : []), [indLayers?.emaCross, analysisDisplayBars]);
  const indVwma = useMemo(() => {
    if (!indLayers?.vwma) return [];
    const out = new Array<number>(analysisDisplayBars.length).fill(NaN);
    let sv = 0; let sp = 0;
    analysisDisplayBars.forEach((b, i) => {
      const v = Number.isFinite(b.v) ? b.v : 0;
      const k = 2 / 21;
      sv += (v - sv) * k;
      sp += (b.c * v - sp) * k;
      out[i] = sv > 0 ? sp / sv : b.c;
    });
    return out;
  }, [indLayers?.vwma, analysisDisplayBars]);
  const indVwap = useMemo(() => {
    if (!indLayers?.vwap) return [];
    const out = new Array<number>(analysisDisplayBars.length).fill(NaN);
    let sv = 0; let sp = 0; let day = '';
    analysisDisplayBars.forEach((b, i) => {
      const d = String(b.t || '').slice(0, 10);
      if (d !== day) { day = d; sv = 0; sp = 0; }
      const v = Number.isFinite(b.v) ? b.v : 0;
      const tp = (b.h + b.l + b.c) / 3;
      sv += v; sp += tp * v;
      out[i] = sv > 0 ? sp / sv : tp;
    });
    return out;
  }, [indLayers?.vwap, analysisDisplayBars]);
  const indSeb = useMemo(
    () => (indLayers?.seb ? seBandsOf(analysisDisplayBars.map((b) => b.c)) : { upper: [] as number[], lower: [] as number[], mid: [] as number[] }),
    [indLayers?.seb, analysisDisplayBars],
  );
  const indStochRsi = useMemo(() => (indLayers?.stochRsi ? stochRsiOf(rsiSeries) : []), [indLayers?.stochRsi, rsiSeries]);
  const indAdx = useMemo(
    () => (indLayers?.adx ? adxSeriesOf(analysisDisplayBars) : { plusDI: [] as number[], minusDI: [] as number[], adx: [] as number[] }),
    [indLayers?.adx, analysisDisplayBars],
  );
  const enabledPaneIds: PaneId[] = [
    ...(gannCfg.showRsi && !showDivergence && rsiSeries.length ? ['rsi' as const] : []),
    ...(showDivergence && rsiSeries.length ? ['divergence' as const] : []),
    ...(indLayers?.stochRsi && indStochRsi.length ? ['stoch' as const] : []),
    ...(indLayers?.adx && indAdx.adx.length ? ['adx' as const] : []),
    ...(showCvd && cvdSeries.length ? ['cvd' as const] : []),
    ...(gannCfg.showMacd && macd.histogram.length ? ['macd' as const] : []),
  ];
  const enabledPaneKey = enabledPaneIds.join(',');
  const [paneFocus, setPaneFocus] = useState<PaneId[]>([]);
  // Pane controls: hidden panes keep their indicator on but give the space
  // back; the tab strip stays so they can be shown again.
  const [hiddenPanes, setHiddenPanes] = useState<PaneId[]>([]);
  const [paneMenu, setPaneMenu] = useState<PaneId | null>(null);
  useEffect(() => {
    // Keep the most recently used panes first; newly enabled ones take focus.
    setPaneFocus((prev) => {
      const kept = prev.filter((id) => enabledPaneIds.includes(id));
      const added = enabledPaneIds.filter((id) => !kept.includes(id));
      const next = [...added, ...kept];
      return next.join(',') === prev.join(',') ? prev : next;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabledPaneKey]);
  const visiblePaneIds = useMemo(() => {
    const vis = new Set(paneFocus.filter((id) => !hiddenPanes.includes(id)).slice(0, MAX_PANES));
    return PANE_ORDER.filter((id) => vis.has(id) && enabledPaneIds.includes(id));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paneFocus, enabledPaneKey, hiddenPanes]);
  const indPaneCount = Math.min(MAX_PANES, visiblePaneIds.length);

  const profileRows = useMemo(
    () => [{ key: 'Y', profile: profiles.prev }, { key: 'T', profile: profiles.today }]
      .filter((x) => x.profile) as { key: string; profile: NonNullable<typeof profiles.prev> }[],
    [profiles],
  );
  const harmonicScanCfg = useMemo(
    () => ({ ...advanced.harmonic, enabled: advanced.harmonic.enabled || layers.harmonic, fullHistory: historyComplete || !!advanced.harmonic.fullHistory, maxPatterns: historyComplete ? 2000 : Math.max(advanced.harmonic.maxPatterns || 0, 200) }),
    [advanced.harmonic, layers.harmonic, historyComplete],
  );
  // Live harmonic detection runs in the analysis worker (Stage 0): the chart
  // keeps the latest result while a newer scan runs, keyed by the closed-bar
  // count and the scan config, so a long history never freezes the UI.
  const [workerHarmonics, setWorkerHarmonics] = useState<{ key: string; patterns: ReturnType<typeof detectHarmonics>['patterns'] } | null>(null);
  const [patternIndexStats, setPatternIndexStats] = useState<{ added: number; total: number }>({ added: 0, total: 0 });
  const harmonicScanBusyRef = useRef(false);
  useEffect(() => {
    if (!harmonicScanCfg.enabled || !analysisDisplayBars.length) return;
    // The swings signature is part of the key: SMC now arrives from the
    // worker, so the first harmonic scan can run without swings and must be
    // repeated once the swing-bearing result lands.
    const swingSig = smc.swings.length ? smc.swings[smc.swings.length - 1].index : -1;
    const key = `${symbol}:${frame}:${analysisDisplayBars.length}:${harmonicScanCfg.maxPatterns}:${harmonicScanCfg.tolerancePct}:${harmonicScanCfg.fullHistory ? 1 : 0}:${swingSig}`;
    if (workerHarmonics?.key === key || harmonicScanBusyRef.current) return;
    harmonicScanBusyRef.current = true;
    const timer = window.setTimeout(() => {
      runHarmonicScan(analysisDisplayBars, smc.swings, harmonicScanCfg, symbol, frame)
        .then((result) => {
          harmonicScanBusyRef.current = false;
          if (!result) return;
          setWorkerHarmonics({ key, patterns: result.patterns });
          // Pattern index (Stage 2) updates incrementally in the worker.
          setPatternIndexStats({ added: result.indexAdded, total: result.indexTotal });
          if (result.indexAdded > 0) {
            window.dispatchEvent(new CustomEvent('az:pattern-index-updated', { detail: result }));
          }
          requestAnimationFrame(() => drawRef.current());
        })
        .catch(() => { harmonicScanBusyRef.current = false; });
    }, 150);
    // No cleanup: see the SMC scan effect note.
  }, [analysisDisplayBars, smc.swings, harmonicScanCfg, workerHarmonics?.key, symbol, frame]);
  const liveHarmonics = useMemo(() => ({ patterns: workerHarmonics?.patterns ?? [] }), [workerHarmonics]);
  // Archived drawings (seed + this device) merge under live detections by
  // timestamp fingerprint, so old patterns never vanish when the window moves.
  const harmonics = useMemo(() => {
    // In replay, archive merge is disabled: archived patterns reanchored by
    // exact timestamps could appear a few bars before swing confirmation
    // actually existed (mini-repaint). Live detection on the sliced bars
    // remains point-in-time correct.
    if (!layers.harmonic || orderFlow.replay.enabled) return liveHarmonics;
    const archived = [...seedArchive, ...loadDeviceArchive(symbol, frame)];
    return { patterns: mergeWithArchive(liveHarmonics.patterns, archived, analysisDisplayBars) };
  }, [liveHarmonics, seedArchive, symbol, frame, analysisDisplayBars, layers.harmonic, archiveTick, orderFlow.replay.enabled]);
  useEffect(() => {
    canvasRef.current?.parentElement?.setAttribute('data-harmonic-live', String(liveHarmonics.patterns.length));
    if (!layers.harmonic || !liveHarmonics.patterns.length) return;
    const added = persistDeviceArchive(liveHarmonics.patterns, analysisDisplayBars, symbol, frame);
    canvasRef.current?.parentElement?.setAttribute('data-archive-added', String(added));
    if (added > 0) setArchiveTick((n) => n + 1);
  }, [liveHarmonics, analysisDisplayBars, symbol, frame, layers.harmonic]);
  // Placebo experiment (Stage 0): the heavy full-history scans run in the
  // analysis worker with transferable typed arrays; the UI thread only relays
  // the summary event the performance window listens to.
  useEffect(() => {
    const onRequest = () => {
      if (!analysisDisplayBars.length) return;
      const cfg = { ...advanced.harmonic, enabled: true, fullHistory: true, maxPatterns: 2000 };
      runPlaceboScan(analysisDisplayBars, smc.swings, cfg)
        .then((detail) => window.dispatchEvent(new CustomEvent('az:harmonic-placebo-result', { detail })))
        .catch(() => window.dispatchEvent(new CustomEvent('az:harmonic-placebo-result', { detail: null })));
    };
    window.addEventListener('az:harmonic-placebo', onRequest);
    return () => window.removeEventListener('az:harmonic-placebo', onRequest);
  }, [analysisDisplayBars, smc.swings, advanced.harmonic]);
  // Resolve archived patterns against later bars (throttled: displayBars ticks
  // with every live price, the outcome pass is heavier).
  const outcomeRunRef = useRef(0);
  const outcomeKeyRef = useRef('');
  useEffect(() => {
    if (!layers.harmonic || !displayBars.length) return;
    const key = `${symbol}:${frame}`;
    const now = Date.now();
    if (outcomeKeyRef.current === key && now - outcomeRunRef.current < 4000) return;
    outcomeKeyRef.current = key;
    outcomeRunRef.current = now;
    const changed = updateArchiveOutcomes(displayBars, symbol, frame);
    canvasRef.current?.parentElement?.setAttribute('data-archive-outcomes', String(changed));
    if (changed > 0) setArchiveTick((n) => n + 1);
  }, [displayBars, symbol, frame, layers.harmonic]);
  // Khulio list tap: fit the viewport around the focused pattern (owner:
  // tapping a pattern must SHOW it on the chart, not just highlight a row).
  useEffect(() => {
    if (!focusHarmonic) { focusFitKeyRef.current = ''; return; }
    // Include historyComplete: the backfill-end fit-to-latest would otherwise
    // override the pattern fit; refit once when full history lands.
    const key = `${symbol}:${frame}:${focusHarmonic}:${historyComplete ? 'done' : 'live'}`;
    if (focusFitKeyRef.current === key) return;
    const chart = chartRef.current;
    const pat = harmonics.patterns.find((p) => p.id === focusHarmonic
      || `${p.name}|${p.direction}|${Math.round(p.points.D.price * 100) / 100}` === focusHarmonic);
    if (!chart || !pat || bars.length < 20) return; // retry when chart/data ready
    const offset = Math.max(0, bars.length - analysisDisplayBars.length);
    const idxs = [pat.points.X.index, pat.points.A.index, pat.points.B.index, pat.points.C.index, pat.points.D.index]
      .map((i) => i + offset);
    const min = Math.min(...idxs); const max = Math.max(...idxs);
    const span = Math.max(24, max - min);
    const from = Math.max(0, Math.floor(min - span * 0.15));
    const to = Math.min(bars.length - 1, Math.ceil(max + span * 0.35));
    if (to - from < 10) return;
    try {
      chart.timeScale().setVisibleLogicalRange({ from, to });
      focusFitKeyRef.current = key;
    } catch { /* retry on next data change */ }
  }, [focusHarmonic, harmonics, bars.length, analysisDisplayBars.length, symbol, frame, historyComplete]);
  // Future space tied to the Sniper layer (owner): ON expands the right
  // margin so projected D zones + future targets have room to draw.
  useEffect(() => {
    const chart = chartRef.current; if (!chart) return;
    applyRightOffset();
  }, [showPastHits, ready]);
  const liveForming = useMemo<Array<FormingHarmonicPattern & { prob: number | null }>>(() => {
    if (!layers.harmonic) return [];
    const forming = detectFormingHarmonics(analysisDisplayBars, smc.swings, { ...advanced.harmonic, enabled: true });
    const probFor = (name: string, stage: string): number | null => {
      const by = forecastStats?.byPattern?.[`${name}|${stage}`];
      if (by && by.n >= 15) return by.hitRate;
      const ov = forecastStats?.overall?.[stage];
      if (ov && ov.n >= 30) return ov.hitRate;
      return forecastStats?.overall?.D?.hitRate ?? null;
    };
    return forming.slice(0, 6).map((f) => ({ ...f, prob: probFor(f.name, f.stage) }));
  }, [analysisDisplayBars, smc.swings, advanced.harmonic, layers.harmonic, forecastStats]);
  const elliott = useMemo(() => detectElliottWaves(analysisDisplayBars, smc.swings, { ...advanced.elliott, enabled: advanced.elliott.enabled || layers.elliott, maxSequences: 200 }, {
    macd,
    rsi: rsiSeries,
    sweeps,
    gannPrices: aspectLines.map((l) => ({ label: l.name, price: l.price })),
    harmonicPrz: harmonics.patterns.map((p) => ({ name: p.name, low: p.prz.low, high: p.prz.high })),
  }), [analysisDisplayBars, smc.swings, advanced.elliott, layers.elliott, macd, rsiSeries, sweeps, aspectLines, harmonics]);
  const liquidityData = useMemo(
    () => detectLiquidity(analysisDisplayBars, smc, profileRows, deltaData, macd, { ...advanced.liquidity, enabled: advanced.liquidity.enabled || layers.liquidity || layers.manipulation }),
    [analysisDisplayBars, smc, profileRows, deltaData, macd, advanced.liquidity, layers.liquidity, layers.manipulation],
  );
  const drawLiquidity = useMemo(() => {
    if (!declutter) return liquidityData;
    const ref = sealedLast?.c || 0;
    const pools = [
      ...liquidityData.pools.filter((p) => p.side === 'BSL' && p.price > ref).sort((a, b) => a.price - b.price).slice(0, 2),
      ...liquidityData.pools.filter((p) => p.side === 'SSL' && p.price < ref).sort((a, b) => b.price - a.price).slice(0, 2),
    ];
    const ironclad = [
      ...liquidityData.ironclad.filter((l) => l.type === 'RESISTANCE' && l.price > ref).sort((a, b) => a.price - b.price).slice(0, 2),
      ...liquidityData.ironclad.filter((l) => l.type === 'SUPPORT' && l.price < ref).sort((a, b) => b.price - a.price).slice(0, 2),
    ];
    return { ...liquidityData, pools, ironclad, manipulations: [] as typeof liquidityData.manipulations };
  }, [declutter, liquidityData, sealedLast?.c]);
  const ladder = useMemo(
    () => buildLevelLadder(symbol, frame, daily[symbol] || [], analysisBars, sealedLast?.c || 0),
    [symbol, frame, daily, analysisBars, sealedLast?.c],
  );
  const ladderAnchors = useMemo(() => nearestAnchors(ladder), [ladder]);
  const gannAnchorPrices = useMemo(() => [
    ...aspectLines.map((l) => ({ label: l.name, price: l.price })),
    ...ladder.levels.filter((l) => l.kind === 'close' && Math.abs(l.distancePct) < 1.5)
      .map((l) => ({ label: `LADDER ${l.frame}`, price: l.price })),
    ...renderSq9Pivots.flatMap((p) => sq9Levels(p.price, gannCfg)
      .map((l) => ({ label: `SQ9 ${l.degree}°`, price: l.price }))),
  ], [aspectLines, renderSq9Pivots, gannCfg]);
  const aiSetups = useMemo(() => scoreConfluence({
    symbol,
    frame,
    bars: analysisDisplayBars,
    price: sealedLast?.c || 0,
    gannPrices: gannAnchorPrices,
    elliott: { ...elliott, targets: elliott.sequences.flatMap((s) => s.targets) },
    harmonics,
    liquidity: liquidityData,
    smc,
    macd,
    delta: deltaData,
    market,
  }, advanced.ai), [symbol, frame, analysisDisplayBars, sealedLast?.c, gannAnchorPrices, elliott, harmonics, liquidityData, smc, macd, deltaData, market, advanced.ai]);
  const fusionSetups = useMemo(
    () => buildFusionSetups({ market, scan: autoScan ?? null, config: advanced.ai }),
    [market, autoScan, advanced.ai],
  );
  const mergedSetups = useMemo(() => mergeAiSetups(aiSetups, fusionSetups), [aiSetups, fusionSetups]);

  /** Institutional hits are additive annotations; they never replace school badges. */
  const institutionalHits = useMemo(() => {
    const rows = Array.isArray(institutional) ? institutional : [];
    return rows.filter((signal) => signal
      && (!signal.symbol || String(signal.symbol) === symbol || String(signal.symbol) === meta[symbol]?.code));
  }, [institutional, symbol, meta]);
  const institutionalCounts = useMemo(() => ({
    total: institutionalHits.length,
    smt: institutionalHits.filter((signal) => String((signal as any).module ?? '').toLowerCase().includes('smt')).length,
    amd: institutionalHits.filter((signal) => {
      const value = String((signal as any).module ?? '').toLowerCase();
      return value.includes('power') || value.includes('amd');
    }).length,
    unicorn: institutionalHits.filter((signal) => String((signal as any).module ?? '').toLowerCase().includes('unicorn')).length,
  }), [institutionalHits]);

  useEffect(() => {
    onAiUpdate?.({ setups: mergedSetups, status: `${mergedSetups.length}`, generatedAt: Date.now() });
  }, [mergedSetups, onAiUpdate]);

  useEffect(() => {
    if (!orderFlow.replay.enabled) {
      setReplayIndex(null);
      setReplayPlaying(false);
      return;
    }
    if (replayIndex == null && bars.length) setReplayIndex(bars.length - 1);
  }, [orderFlow.replay.enabled, replayIndex, bars.length]);

  useEffect(() => {
    if (!orderFlow.replay.enabled || !replayPlaying) return;
    const id = window.setInterval(() => {
      setReplayIndex((prev) => (prev == null ? null : Math.min(prev + 1, Math.max(0, barsRef.current.length - 1))));
    }, 1000 / replaySpeed);
    return () => window.clearInterval(id);
  }, [orderFlow.replay.enabled, replayPlaying, replaySpeed]);

  useEffect(() => {
    if (orderFlow.replay.enabled && replayPlaying && replayIndex != null && replayIndex >= barsRef.current.length - 1) {
      setReplayPlaying(false);
    }
  }, [orderFlow.replay.enabled, replayPlaying, replayIndex, bars.length]);

  useEffect(() => {
    if (!orderFlow.sweep.enabled || !orderFlow.sweep.alerts) {
      sweepAlertRef.current = null;
      return;
    }
    const newest = sweeps.length ? sweeps[sweeps.length - 1] : null;
    if (sweepAlertRef.current === null) {
      sweepAlertRef.current = newest && newest.index >= 5 ? newest.index : null;
      return;
    }
    if (!newest || newest.index < 5 || newest.index === sweepAlertRef.current) return;
    sweepAlertRef.current = newest.index;
    if (newest.index < cleanBars.length - 3) return;
    setFlowAlert(newest.type === 'bull' ? '▲ Sweep Buy' : '▼ Sweep Sell');
    try {
      const AudioCtor = window.AudioContext || (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AudioCtor) {
        const audio = new AudioCtor();
        const osc = audio.createOscillator();
        const gain = audio.createGain();
        osc.type = 'sine';
        osc.frequency.value = newest.type === 'bull' ? 880 : 520;
        gain.gain.setValueAtTime(0.04, audio.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.12);
        osc.connect(gain);
        gain.connect(audio.destination);
        osc.onended = () => {
          try { void audio.close().catch(() => {}); } catch { /* noop */ }
        };
        osc.start();
        osc.stop(audio.currentTime + 0.12);
      }
    } catch { /* audio is optional */ }
  }, [orderFlow.sweep.enabled, orderFlow.sweep.alerts, sweeps, cleanBars.length]);

  useEffect(() => {
    if (!flowAlert) return;
    const id = window.setTimeout(() => setFlowAlert(''), 2500);
    return () => window.clearTimeout(id);
  }, [flowAlert]);

  const arUI = t('inspector.close') === 'إغلاق';
  const zoneKindOf = (source: string): string => {
    const s = String(source || '').toLowerCase();
    if (/demand|طلب/.test(s)) return 'demand';
    if (/supply|عرض/.test(s)) return 'supply';
    if (/fvg|fair value|فجوة/.test(s)) return 'fvg';
    if (/bsl|ssl|pool|سيولة/.test(s)) return 'liquidity';
    if (/support|دعم/.test(s)) return 'support';
    if (/resistance|مقاومة/.test(s)) return 'resistance';
    if (/entry|دخول|\bsl\b|وقف|\btp\d?\b|هدف|target/.test(s)) return 'target';
    if (/sq9|square/.test(s)) return 'sq9';
    if (/fan/.test(s)) return 'fan';
    if (/ironclad/.test(s)) return 'ironclad';
    if (/conj|opp|trine|square|sextile|اقتران|مقابلة|تثليث|تربيع|سداسي/.test(s)) return 'line';
    return 'level';
  };
  /** 2-3 plain-language lines explaining what a zone/level is (no jargon dump). */
  const zoneWhy = (source: string, distText: string): string[] => {
    const kind = zoneKindOf(source);
    const ar = arUI;
    const gloss: Record<string, [string, string]> = {
      demand: ['منطقة طلب (Order Block شرائي): نطاق اشترى منه المشترون بقوة سابقًا.', 'منطقة طلب (Demand Order Block): a zone where buyers stepped in strongly before.'],
      supply: ['منطقة عرض (Order Block بيعي): نطاق باع منه البائعون بقوة سابقًا.', 'Supply Order Block: a zone where sellers stepped in strongly before.'],
      fvg: ['فجوة قيمة عادلة (FVG): فراغ سعري بين شمعتين، السعر غالبًا يعود لملئه.', 'Fair Value Gap: a price gap between candles that price often revisits.'],
      liquidity: ['تجمع سيولة: أوامر معلقة فوق قمة أو تحت قاع، السعر يمر عليها غالبًا لجمع السيولة.', 'Liquidity pool: resting orders above a high or below a low that price often sweeps.'],
      support: ['مستوى دعم: منطقة ارتد منها السعر لأعلى أكثر من مرة.', 'Support: an area where price bounced up more than once.'],
      resistance: ['مستوى مقاومة: منطقة ارتد منها السعر لأسفل أكثر من مرة.', 'Resistance: an area where price bounced down more than once.'],
      target: ['مستوى من خطة إعداد مدرسة (دخول/وقف/هدف): لو كسره السعر بإغلاق تتغير قراءة الإعداد.', 'Setup plan level (entry/stop/target): a close beyond it changes the setup reading.'],
      sq9: ['مستوى من مربع التسعة (Square of 9): زاوية × وحدة السعر = مستوى دعم/مقاومة رقمي.', 'Square of 9 level: angle × price unit = a numeric support/resistance level.'],
      fan: ['خط من مروحة جان: زاوية زمن/سعر من قمة أو قاع مختار.', 'Gann fan ray: a time/price angle drawn from the chosen pivot.'],
      ironclad: ['مستوى قوي (Ironclad): اجتمعت عليه عدة إشارات دعم/مقاومة.', 'Ironclad level: multiple support/resistance signals converge here.'],
      level: ['منطقة/مستوى محسوب من بيانات الشارت المحمّلة؛ راقب رد السعر عنده.', 'A zone/level computed from the loaded chart data; watch how price reacts there.'],
      line: ['خط فلكي: درجة الكوكب أو الزاوية محوّلة إلى سعر على الشارت.', 'Astro line: a planet degree or aspect converted into a chart price.'],
    };
    const pair = gloss[kind] || gloss.level;
    const lines = [ar ? pair[0] : pair[1]];
    lines.push(ar ? 'القيمة على الشارت محددة بالخط الذي لمسته.' : 'The level sits at the selected price on the chart.');
    if (distText) lines.push((ar ? 'بالنسبة للسعر الحالي: ' : 'Versus live price: ') + distText);
    return lines;
  };
  const inspectAt = useCallback((x: number, y: number, longPress = false, hover = false) => {
    const candle = candleRef.current;
    if (!candle) return;
    const mode = longPress ? 'long' : 'quick';
    // Re-tap at the open card's anchor closes it (owner toggle): the card is
    // tied to the crosshair intersection point the user controls by touch.
    const curAnchor = inspectorRef.current?.anchor as { x: number; y: number } | undefined;
    if (curAnchor && Math.abs(x - curAnchor.x) <= 46 && Math.abs(y - curAnchor.y) <= 20) {
      // Hover keeps the card it already shows; a tap toggles it closed.
      if (!hover) setInspector(null);
      return;
    }
    // Hit-tests (badges / price lines / levels) run at the exact crosshair
    // intersection point under the finger (owner): only elements actually
    // visible there open the card — empty-space taps just close it.
    let badgeHit: { x: number; y: number; text: string; info?: BadgeItem['info'] } | null = null;
    let badgeDistance = Infinity;
    for (const b of placedBadgesRef.current) {
      const dx = Math.abs(x - b.x);
      const dy = Math.abs(y - b.y);
      if (dx <= Math.max(60, b.text.length * 5) && dy <= 14 && dy < badgeDistance) {
        badgeDistance = dy;
        badgeHit = b;
      }
    }
    if (badgeHit) {
      const rawInfo = badgeHit.info || { source: badgeHit.text, price: last?.c || 0, time: last?.t || '', detail: '' };
      const badgeDistancePct = last?.c ? ((rawInfo.price - last.c) / last.c * 100) : 0;
      const info = rawInfo.why?.length
        ? rawInfo
        : {
          ...rawInfo,
          zone: rawInfo.zone || zoneKindOf(`${rawInfo.source} ${rawInfo.detail || ''}`),
          why: zoneWhy(`${rawInfo.source} ${rawInfo.detail || ''}`, last?.c ? `${badgeDistancePct >= 0 ? '+' : ''}${badgeDistancePct.toFixed(2)}%` : ''),
        };
      // Anchor on the pill itself (drawnY): pills are slot-quantized and can
      // sit far from the true price row, so the gold line must follow the pill.
      setInspector({ mode, badge: info, distance: badgeDistancePct, anchor: { x, y: badgeHit.y } });
      if (!hover) try {
        window.dispatchEvent(new CustomEvent('az:info', {
          detail: {
            title: info.source || badgeHit.text,
            price: info.price,
            time: info.time,
            // Sanitized: one concise line only, never a full trade list.
            detail: String(info.detail || '').slice(0, 200),
          },
        }));
      } catch { /* event optional */ }
      return;
    }
    const price = candle.coordinateToPrice(y);
    if (price == null || !Number.isFinite(price)) return;
    let nearest: (typeof aspectLines)[number] | null = null;
    let best = Infinity;
    for (const line of aspectLines) {
      const ly = candle.priceToCoordinate(line.price);
      if (ly == null) continue;
      const distance = Math.abs(ly - y);
      if (distance <= 14 && distance < best) {
        best = distance;
        nearest = line;
      }
    }
    if (!nearest) {
      // Expanded hit-tests: setup levels, SQ9 levels, SMC zones, liquidity
      // pools — nearest wins over the candle fallback below.
      const touchInfo = (price: number) => {
        const tol = Math.max(price * 0.002, unit * 0.5);
        let count = 0; let lastT = '';
        for (const b of cleanBars) {
          if (b.h >= price - tol && b.l <= price + tol) { count++; lastT = String(b.t || '').slice(0, 10); }
        }
        return count ? ` · Touches ×${count} (last ${lastT})` : '';
      };
      const levelHit = (() => {
        type Cand = { price: number; source: string; detail: string; dist: number };
        let best: Cand | null = null;
        const consider = (price: number, source: string, detail: string) => {
          if (!Number.isFinite(price) || price <= 0) return;
          const ly = candle.priceToCoordinate(price);
          if (ly == null) return;
          const dist = Math.abs(ly - y);
          if (dist <= 18 && (!best || dist < best.dist)) best = { price, source, detail, dist };
        };
        const fut = schoolPlan?.futureSetup;
        if (fut) {
          consider(fut.entry, `${schoolPlan?.label || ''} Entry`, `${fut.direction} · Entry $${fmt(fut.entry, unit)} · SL $${fmt(fut.sl, unit)}${touchInfo(fut.entry)}`);
          consider(fut.sl, `${schoolPlan?.label || ''} SL`, `${fut.direction} · SL $${fmt(fut.sl, unit)} · Entry $${fmt(fut.entry, unit)}${touchInfo(fut.sl)}`);
          for (const t of (fut.targets?.length ? fut.targets : [{ label: 'TP1', price: fut.tp1 }, { label: 'TP2', price: fut.tp2 }, { label: 'TP3', price: fut.tp3 }])) {
            consider(t.price, `${schoolPlan?.label || ''} ${t.label}`, `${fut.direction} · ${t.label} $${fmt(t.price, unit)}${touchInfo(t.price)}`);
          }
        }
        for (const piv of renderSq9Pivots) {
          for (const lv of sq9Levels(piv.price, gannCfg)) {
            consider(lv.price, `SQ9 ${lv.degree}°`, `Square of 9 · $${fmt(lv.price, unit)}${touchInfo(lv.price)}`);
          }
        }
        for (const pool of liquidityData.pools || []) {
          consider(pool.price, pool.side === 'BSL' ? 'BSL Pool' : 'SSL Pool', `Liquidity pool $${fmt(pool.price, unit)}${touchInfo(pool.price)}`);
        }
        for (const lvl of liquidityData.ironclad || []) {
          consider(lvl.price, lvl.type === 'SUPPORT' ? 'Support' : 'Resistance', `${lvl.type} $${fmt(lvl.price, unit)}${touchInfo(lvl.price)}`);
        }
        // SMC zones: point inside the rect wins outright.
        const zoneHit = (top: number, bottom: number, x1: number | null, x2: number | null) => {
          if (x1 == null || x2 == null || y < Math.min(top, bottom) || y > Math.max(top, bottom) || x < Math.min(x1, x2) || x > Math.max(x1, x2)) return false;
          return true;
        };
        for (const ob of smc.orderBlocks || []) {
          const zy1 = candle.priceToCoordinate(ob.top); const zy2 = candle.priceToCoordinate(ob.bottom);
          const zx1 = (() => { try { return chartRef.current?.timeScale().timeToCoordinate(chartTime(bars[ob.startIndex], frame) as any); } catch { return null; } })();
          const zx2 = (() => { try { return chartRef.current?.timeScale().timeToCoordinate(chartTime(bars[ob.endIndex], frame) as any); } catch { return null; } })();
          if (zy1 != null && zy2 != null && zoneHit(zy1, zy2, zx1, zx2)) {
            const mid = (ob.top + ob.bottom) / 2;
            return { price: mid, source: ob.type === 'demand' ? 'Demand Order Block' : 'Supply Order Block', detail: `SMC zone $${fmt(ob.top, unit)} – $${fmt(ob.bottom, unit)} · ${ob.mitigated ? 'mitigated' : 'fresh'}${touchInfo(mid)}`, dist: 0 } as Cand;
          }
        }
        for (const g of smc.fvgs || []) {
          const zy1 = candle.priceToCoordinate(g.top); const zy2 = candle.priceToCoordinate(g.bottom);
          const zx1 = (() => { try { return chartRef.current?.timeScale().timeToCoordinate(chartTime(bars[g.startIndex], frame) as any); } catch { return null; } })();
          const zx2 = (() => { try { return chartRef.current?.timeScale().timeToCoordinate(chartTime(bars[g.endIndex], frame) as any); } catch { return null; } })();
          if (zy1 != null && zy2 != null && zoneHit(zy1, zy2, zx1, zx2)) {
            const mid = (g.top + g.bottom) / 2;
            return { price: mid, source: 'FVG', detail: `Fair Value Gap $${fmt(g.top, unit)} – $${fmt(g.bottom, unit)}${g.filled ? ' · filled' : ''}${touchInfo(mid)}`, dist: 0 } as Cand;
          }
        }
        return best;
      })();
      if (levelHit) {
        const lvlDist = last?.c ? ((levelHit.price - last.c) / last.c * 100) : 0;
        const distText = last?.c
          ? `${lvlDist >= 0 ? '+' : ''}${lvlDist.toFixed(2)}% (${lvlDist >= 0 ? (arUI ? 'فوق السعر' : 'above price') : (arUI ? 'تحت السعر' : 'below price')})`
          : '';
        setInspector({
          mode,
          badge: {
            source: levelHit.source,
            price: levelHit.price,
            time: last?.t || '',
            detail: levelHit.detail,
            zone: zoneKindOf(`${levelHit.source} ${levelHit.detail}`),
            why: zoneWhy(`${levelHit.source} ${levelHit.detail}`, distText),
          },
          distance: lvlDist,
          anchor: { x, y },
        });
        return;
      }
      // No visible element at the intersection point: tap closes the card.
      setInspector(null);
      return;
    }
    const line = nearest;
    const lon = norm360(line.longitude);
    const sign = ZODIAC[Math.floor(lon / 30)];
    const degInSign = lon % 30;
    const span = line.cycleSpan || cycleSpan(unit);
    const priceText = line.price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    const cyclesUsed = Math.max(0, Math.round((line.price / unit - lon) / 360));
    const equation = `${lon.toFixed(2)}° ${sign} (${lon.toFixed(2)}°) + ${cyclesUsed}×360° = ${(lon + cyclesUsed * 360).toFixed(2)}° × $${unit} = $${priceText}`;
    const distance = last?.c ? ((line.price - last.c) / last.c * 100) : 0;
    const lineWhy = arUI
      ? [
        `${line.retrograde ? 'R:' : ''}${line.name} ${line.aspect} — خط فلكي عند ${fmt(line.price, unit)}.`,
        `محسوب من الدرجة ${lon.toFixed(2)}° ${sign} + دورات × 360° × وحدة السعر.`,
        last?.c ? `يبعد عن السعر الحالي ${distance >= 0 ? '+' : ''}${distance.toFixed(2)}% (${distance >= 0 ? 'فوق السعر' : 'تحت السعر'}).` : '',
      ].filter(Boolean)
      : [
        `${line.retrograde ? 'R:' : ''}${line.name} ${line.aspect} — astro line at ${fmt(line.price, unit)}.`,
        `Degree ${lon.toFixed(2)}° ${sign} + cycles × 360° × price unit.`,
        last?.c ? `Distance from live price ${distance >= 0 ? '+' : ''}${distance.toFixed(2)}%.` : '',
      ].filter(Boolean);
    setInspector({ mode, line, sign, degInSign, lon, span, equation, distance, why: lineWhy, anchor: { x, y } });
  }, [aspectLines, unit, last?.c, last?.t, bars, cleanBars, frame, symbol, schoolPlan, smc, liquidityData, renderSq9Pivots, gannCfg, arUI]);
  clickInspectorRef.current = inspectAt;

  useEffect(() => {
    if (!last || !Number.isFinite(last.c)) return;
    // Parent re-renders the whole terminal page per price update; cap at ~400ms.
    const now = performance.now();
    if (now - lastPriceSentRef.current < 400) return;
    lastPriceSentRef.current = now;
    onPrice?.(last.c);
  }, [last?.c, onPrice]);

  const fanPivots = useMemo(() => gannCfg.fanPivots.filter((p) => p.visible), [gannCfg.fanPivots]);
  const fanRays = useMemo<FanRayView[]>(() => {
    if (!gannCfg.showFan) return [];
    if (mode !== 'ghannamo') return [];
    if (fanPivots.length) {
      return fanPivots.flatMap((fan) => buildFanRays({ bars: analysisBars, fan, cfg: gannCfg, frame, ephemeris }));
    }
    if (!gannCfg.showFan || !pivot) return [];
    return buildFanSeries(analysisBars, pivot, gannCfg, frame).map((ray, i) => ({ id: `legacy-${i}`, ...ray }));
  }, [analysisBars, fanPivots, gannCfg, frame, ephemeris, mode, pivot]);

  const applyLive = useCallback((bar: Bar & { ts: number }) => {
    setBars((prev) => mergeLiveBar(prev, bar, frame));
    void candleStore.add({ ts: bar.ts, o: bar.o, h: bar.h, l: bar.l, c: bar.c, v: bar.v }).catch(() => {});
  }, [frame]);
  useBinanceLive(meta[symbol]?.symbol || `${symbol.toUpperCase()}USDT`, frame, applyLive);

  useEffect(() => {
    let cancelled = false;
    setHistoryComplete(false);
    pendingTimeViewRef.current = null;
    if (!Object.keys(daily).length) return;
    statusStickyRef.current = false;
    setStatusVisible(true);
    loadBars(symbol, frame, daily).then(({ bars: next, source, error }) => {
      if (cancelled) return;
      // Reuse a recently completed backfill for this symbol:frame instead of
      // re-paginating Binance from scratch on every revisit (fresh REST bars
      // win on overlap, so the tail stays current).
      const cacheKey = `${symbol}:${frame}`;
      const cachedHist = historyCache.get(cacheKey);
      const freshHist = cachedHist && Date.now() - cachedHist.ts < HISTORY_CACHE_TTL_MS ? cachedHist.bars : null;
      let initialBars = next;
      if (freshHist?.length) {
        const byTs = new Map<number, Bar>();
        for (const b of [...freshHist, ...next]) byTs.set(b.ts, b);
        initialBars = [...byTs.values()].sort((a, b) => a.ts - b.ts);
      }
      setBars(initialBars);
      // Stage 1: persist loaded bars to the IndexedDB candle store and slide
      // the in-memory window.
      void candleStore.addBatch(initialBars.map((b) => ({ ts: b.ts, o: b.o, h: b.h, l: b.l, c: b.c, v: b.v }))).catch(() => {});
      const text = error ? `${source} · ${error}` : `${initialBars.length} · ${source}`;
      statusStickyRef.current = Boolean(error);
      setStatus(text);
      onStatus?.(text);
      onNetworkError?.(error || '');
      if (!canUseRest(symbol) || freshHist) setHistoryComplete(true);
      if (freshHist) historyDoneRef.current = cacheKey;
      // Progressive full history: page older chunks in the background until
      // inception (or the per-frame cap), preserving the current view.
      if (canUseRest(symbol) && next.length && !freshHist) {
        void (async () => {
          // Let the fresh view paint first; page older history quietly in
          // batches of 3 (one setBars + redraw per 3 batches) instead of
          // thrashing setData + the whole detector cascade every batch.
          await new Promise((resolve) => setTimeout(resolve, 600));
          if (cancelled) return;
          let cursor = next[0].ts;
          let total = next.length;
          const cap = historyCapForFrame(frame);
          const stepMs = (frameSeconds[frame] || 14400) * 1000;
          let pendingOlder: Bar[] = [];
          let sinceFlush = 0;
          // Mirror of the merged set, stored to historyCache at completion.
          let accumulated = [...initialBars];
          const accumTs = new Set(accumulated.map((b) => b.ts));
          const flushOlder = () => {
            if (!pendingOlder.length) return;
            const incoming = pendingOlder;
            pendingOlder = [];
            sinceFlush = 0;
            const freshIncoming = incoming.filter((b) => !accumTs.has(b.ts));
            for (const b of freshIncoming) accumTs.add(b.ts);
            accumulated = [...freshIncoming, ...accumulated];
            // Anchor on time, not logical indexes: prepending older bars shifts
            // every index, and racing batches used to leave the chart in the past.
            const savedTime = chartRef.current?.timeScale().getVisibleRange();
            // Do not overwrite a view captured before an earlier prepend: after
            // setData the chart may already be shifted, and re-capturing would
            // preserve that stale (past) window.
            if (savedTime && !pendingTimeViewRef.current) {
              pendingTimeViewRef.current = { from: savedTime.from, to: savedTime.to };
            }
            setBars((prev) => {
              const knownNow = new Set(prev.map((b) => b.ts));
              return [...incoming.filter((b) => !knownNow.has(b.ts)), ...prev];
            });
            const progressText = `${total} · ${source}`;
            setStatus(progressText);
            onStatus?.(progressText);
          };
          while (!cancelled && total < cap) {
            const ends = Array.from({ length: 12 }, (_, i) => cursor * 1000 - 1 - i * 1000 * stepMs);
            const chunks = await Promise.all(ends.map((e) => fetchOlderBars(symbol, frame, e, 1000).catch(() => [] as Bar[])));
            if (cancelled) break;
            const byTs = new Map<number, Bar>();
            for (const chunk of chunks) for (const bar of chunk) if (bar.ts < cursor) byTs.set(bar.ts, bar);
            const fresh = [...byTs.values()].sort((a, b) => a.ts - b.ts);
            if (!fresh.length) break;
            cursor = fresh[0].ts;
            const known = new Set(barsRef.current.map((b) => b.ts));
            const pendingTs = new Set(pendingOlder.map((b) => b.ts));
            const newBars = fresh.filter((b) => !known.has(b.ts) && !pendingTs.has(b.ts));
            total += newBars.length;
            pendingOlder = [...newBars, ...pendingOlder];
            olderLoadsRef.current += 1;
            sinceFlush += 1;
            if (sinceFlush >= 3) flushOlder();
            if (chunks.some((c) => c.length > 0 && c.length < 1000)) break;
          }
          flushOlder();
          if (!cancelled) {
            historyDoneRef.current = `${symbol}:${frame}`;
            setHistoryComplete(true);
            historyCache.set(`${symbol}:${frame}`, { bars: accumulated, ts: Date.now() });
            if (historyCache.size > HISTORY_CACHE_MAX) {
              const oldestKey = historyCache.keys().next().value;
              if (oldestKey) historyCache.delete(oldestKey);
            }
            if (fitPendingRef.current) {
              fitPendingRef.current = false;
              try {
                const ts = chartRef.current?.timeScale();
                const finalCount = Math.max(1, total);
                if (ts) {
                  ts.applyOptions({ minBarSpacing: 0.01, rightOffset: 0 });
                  ts.fitContent();
                  const fitted = ts.getVisibleLogicalRange();
                  if (fitted) {
                    visibleRef.current = { from: fitted.from, to: fitted.to };
                    setVisibleRange({ from: fitted.from, to: fitted.to });
                  }
                }
              } catch { /* keep current view */ }
              fitAllRef.current = false;
            }
          }
        })();
      }
    }).catch(() => {
      if (cancelled) return;
      statusStickyRef.current = true;
      setStatus(t('chart.noData'));
      onNetworkError?.(t('chart.noData'));
    });
    return () => { cancelled = true; };
  }, [symbol, frame, daily, onStatus, onNetworkError, retryKey, t]);

  useEffect(() => {
    let disposed = false;
    let observer: ResizeObserver | null = null;
    (async () => {
      const LWC = await import('lightweight-charts');
      if (disposed || !boxRef.current || !canvasRef.current) return;
      lwcRef.current = LWC;
      const chart = LWC.createChart(boxRef.current, {
        autoSize: true,
        layout: { background: { type: LWC.ColorType.Solid, color: '#070a16' }, textColor: '#8b95b8', fontFamily: 'Tahoma, Arial', fontSize: 11 },
        grid: { vertLines: { color: '#131b33' }, horzLines: { color: '#131b33' } },
        rightPriceScale: { borderColor: '#202a4a', minimumWidth: 70, scaleMargins: { top: 0.12, bottom: 0.2 } },
        timeScale: { borderColor: '#202a4a', timeVisible: intraday(frame), rightOffset: 25, barSpacing: 7, tickMarkFormatter: ((time: unknown, tickType: number) => formatTickMark(time, tickType)) as never },
        // Normal (not Magnet): crosshair + price/time labels sit exactly under
        // the finger everywhere — near candles and in empty space alike (owner).
        crosshair: { mode: (LWC as any).CrosshairMode?.Normal ?? 0, vertLine: { color: '#4a5a8a', labelBackgroundColor: '#202a4a' }, horzLine: { color: '#4a5a8a', labelBackgroundColor: '#202a4a' } },
        localization: { locale: 'ar-EG', priceFormatter: (p: number) => fmtAxis(p, unit), timeFormatter: (time: unknown) => formatChartTime(time) },
      });
      const candle = chart.addSeries(LWC.CandlestickSeries, {
        upColor: '#26a69a', downColor: '#ef5350', borderVisible: false,
        wickUpColor: '#26a69a', wickDownColor: '#ef5350', priceLineVisible: false,
      });
      const volume = chart.addSeries(LWC.HistogramSeries, {
        priceScaleId: '', priceFormat: { type: 'volume' }, lastValueVisible: false, priceLineVisible: false,
      });
      volume.priceScale().applyOptions({ scaleMargins: { top: 0.84, bottom: 0 } });
      chartRef.current = chart;
      candleRef.current = candle;
      volumeRef.current = volume;
      // Pan/zoom fires these many times per second; coalesce redraw + state to
      // ~10fps (visibleRef still tracks the latest range immediately).
      let lastPanMs = 0;
      let panTimer: number | null = null;
      const panFlush = (r: any) => {
        drawRef.current();
        if (!disposed && r) {
          setVisibleRange({ from: r.from, to: r.to });
          // Observable for regressions: gestures must move it, drawing must not.
          canvasRef.current?.parentElement?.setAttribute('data-visible-range', `${Number(r.from).toFixed(1)}:${Number(r.to).toFixed(1)}`);
          olderLoadCheckRef.current?.(r);
        }
      };
      chart.timeScale().subscribeVisibleLogicalRangeChange((r: any) => {
        if (disposed || !r) return;
        visibleRef.current = { from: r.from, to: r.to };
        const now = performance.now();
        if (now - lastPanMs >= 100) {
          lastPanMs = now;
          panFlush(r);
        } else if (!panTimer) {
          panTimer = window.setTimeout(() => { panTimer = null; lastPanMs = performance.now(); panFlush(visibleRef.current); }, 100);
        }
      });
      chart.timeScale().subscribeVisibleTimeRangeChange(() => {
        const now = performance.now();
        if (now - lastPanMs < 100) return;
        lastPanMs = now;
        drawRef.current();
      });
      let lastCrosshairDraw = 0;
      chart.subscribeCrosshairMove((param: any) => {
        if (disposed) return;
        const now = performance.now();
        // Throttle drawing to every 100ms to prevent performance issues
        if (now - lastCrosshairDraw < 100) return;
        lastCrosshairDraw = now;
        
        const pt = param?.point;
        const hasPt = pt && Number.isFinite(pt.x) && Number.isFinite(pt.y);
        crosshairRef.current = hasPt ? { x: pt.x, y: pt.y } : null;
        // The data card follows the crosshair and only appears where the
        // intersection rests on something with data; a moving pan never
        // opens it (140ms settle), and empty space closes it.
        if (hasPt) {
          const hx = pt.x; const hy = pt.y;
          const pending = hoverPointRef.current;
          // The library can emit the same position repeatedly: only a real
          // move restarts the settle timer, otherwise it would never fire.
          const moved = !pending || Math.hypot(hx - pending.x, hy - pending.y) > 3;
          hoverPointRef.current = { x: hx, y: hy };
          if (moved) {
            if (hoverTimerRef.current) window.clearTimeout(hoverTimerRef.current);
            hoverTimerRef.current = window.setTimeout(() => {
              hoverTimerRef.current = null;
              if (drawingToolRef.current || selectedDrawingRef.current) return;
              clickInspectorRef.current?.(hx, hy, false, true);
              hoverCardRef.current = Boolean(inspectorRef.current);
            }, 140);
          }
        } else {
          hoverPointRef.current = null;
          if (hoverTimerRef.current) window.clearTimeout(hoverTimerRef.current);
          hoverTimerRef.current = window.setTimeout(() => {
            hoverTimerRef.current = null;
            if (hoverCardRef.current) { setInspector(null); hoverCardRef.current = false; }
          }, 80);
        }
        // Redraw only when it matters: a pending drawing follows the finger,
        // and the future half of the axis gets our own time label (the library
        // stops labelling past the last candle).
        let showFutureLabel = false;
        try {
          const lastBar = barsRef.current[barsRef.current.length - 1];
          const lastX = lastBar && hasPt ? chart.timeScale().timeToCoordinate(lastBar.ts as never) : null;
          // Any position past the last candle may need our label; the draw
          // decides the exact placement to avoid stacking on the library's.
          showFutureLabel = hasPt && lastX != null && pt.x > (lastX as number) + 2;
        } catch { showFutureLabel = false; }
        const wasShown = crosshairLabelRef.current;
        crosshairLabelRef.current = showFutureLabel;
        if (hasPt && (pendingRef.current?.points.length || 0) >= 1) previewRef.current = { x: pt.x, y: pt.y };
        else previewRef.current = null;
        if (showFutureLabel || wasShown || pendingRef.current?.points.length) drawRef.current();
      });
      chart.subscribeClick((param: any) => {
        if (replayRef.current.enabled && Number.isFinite(param?.logical)) {
          const idx = Math.max(0, Math.min(barsRef.current.length - 1, Math.floor(param.logical)));
          setReplayIndex(idx);
          setReplayPlaying(false);
          return;
        }
        if (!disposed && drawingClickRef.current?.(param)) return;
        // Swallow the synthetic click that follows a long-press release so the
        // quick-tap card never overwrites the long-press gold-line inspector.
        if (Date.now() <= suppressInspectorClickUntilRef.current) return;
      });
      observer = new ResizeObserver(() => {
        const now = performance.now();
        if (now - lastPanMs < 80) return;
        lastPanMs = now;
        drawRef.current();
      });
      observer.observe(boxRef.current);
      setReady(true);
    })();
    return () => {
      disposed = true;
      observer?.disconnect();
      fanSeriesRef.current = {};
      try { chartRef.current?.remove(); } catch { return; }
      chartRef.current = null;
    };
  }, []);

  const loadOlder = useCallback(async (range: { from: number; to: number }) => {
    if (olderLoadingRef.current || !barsRef.current.length || !canUseRest(symbol) || range.from >= 20) return;
    const oldest = barsRef.current[0].ts;
    const savedTime = chartRef.current?.timeScale().getVisibleRange();
    olderLoadingRef.current = true;
    try {
      const older = await fetchOlderBars(symbol, frame, oldest * 1000 - 1, 1000);
      const known = new Set(barsRef.current.map((b) => b.ts));
      const fresh = older.filter((b) => {
        if (known.has(b.ts)) return false;
        known.add(b.ts);
        return true;
      });
      if (fresh.length) {
        if (savedTime && !pendingTimeViewRef.current) {
          pendingTimeViewRef.current = { from: savedTime.from, to: savedTime.to };
        }
        setBars((prev) => [...fresh.filter((b) => !new Set(prev.map((x) => x.ts)).has(b.ts)), ...prev]);
        olderLoadsRef.current += 1;
      }
    } finally {
      olderLoadingRef.current = false;
    }
  }, [symbol, frame]);
  olderLoadCheckRef.current = loadOlder;

  useEffect(() => {
    const chart = chartRef.current, candle = candleRef.current, volume = volumeRef.current;
    if (!ready || !chart || !candle || !bars.length) return;
    const viewKey = `${symbol}:${frame}`;
    const freshView = viewKeyRef.current !== viewKey || !visibleRef.current;
    if (!cleanBars.length) return;
    try {
      chart.timeScale().applyOptions({ timeVisible: intraday(frame) });
      candle.setData(displayBars.map((b) => ({ time: chartTime(b, frame), open: b.o, high: b.h, low: b.l, close: b.c })));
      volume.setData(displayBars.map((b) => ({ time: chartTime(b, frame), value: b.v, color: b.c >= b.o ? 'rgba(38,166,154,.35)' : 'rgba(239,83,80,.35)' })));
      const savedTime = pendingTimeViewRef.current;
      if (savedTime) {
        pendingTimeViewRef.current = null;
        // Never yank the view back from under the user: if the visible time
        // range moved since the view was captured (a pan/pinch happened), the
        // user's position wins over the backfill restore.
        let drifted = false;
        try {
          const current = chart.timeScale().getVisibleRange();
          if (current) {
            drifted = Math.abs(Number(current.from) - Number(savedTime.from)) > 60
              || Math.abs(Number(current.to) - Number(savedTime.to)) > 60;
          }
        } catch { /* keep */ }
        if (!drifted && !drawingBusyRef.current) {
          try {
            chart.timeScale().setVisibleRange(savedTime);
            // Restoring a time range clamps its right edge to the last bar;
            // re-apply the future offset so the empty area after the last
            // candle (where drawings can be placed) survives the backfill.
            applyRightOffset(true);
            const visible = chart.timeScale().getVisibleLogicalRange();
            if (visible) {
              visibleRef.current = { from: visible.from, to: visible.to };
              setVisibleRange({ from: visible.from, to: visible.to });
            }
          } catch { /* keep the current view */ }
        }
      } else if (freshView) {
        const lastIdx = Math.max(0, displayBars.length - 1);
        chart.timeScale().setVisibleLogicalRange({ from: Math.max(0, lastIdx - 139), to: lastIdx });
        // Keep a quarter of the plot as empty future space right of the last
        // candle (modern-platform look) so drawings can be placed/extended
        // there; applied AFTER the range is set, otherwise the range snaps the
        // last candle flush to the right edge and no future area exists.
        applyRightOffset(true);
        const visible = chart.timeScale().getVisibleLogicalRange();
        if (visible) {
          visibleRef.current = { from: visible.from, to: visible.to };
          setVisibleRange({ from: visible.from, to: visible.to });
        }
      } else if (visibleRef.current && !drawingBusyRef.current) {
        chart.timeScale().setVisibleLogicalRange({ ...visibleRef.current });
        applyRightOffset(true);
      }
    } catch { /* keep the current view */ }
    viewKeyRef.current = viewKey;
    requestAnimationFrame(() => drawRef.current());
  }, [ready, cleanBars, displayBars, frame, symbol, cfg.projectionYears]);

  // Live-only fast path: update the forming candle/volume point in place
  // (cheap) instead of full setData + detector recompute on every tick.
  useEffect(() => {
    if (!ready || !bars.length || orderFlow.replay.enabled) return;
    const bar = bars[bars.length - 1];
    if (!bar || !Number.isFinite(bar.c)) return;
    // Skip if this bar is already the sealed snapshot (no intra-candle change).
    if (cleanBars[cleanBars.length - 1] === bar) return;
    try {
      const time = chartTime(bar, frame);
      candleRef.current?.update({ time, open: bar.o, high: bar.h, low: bar.l, close: bar.c });
      volumeRef.current?.update({ time, value: bar.v, color: bar.c >= bar.o ? 'rgba(38,166,154,.35)' : 'rgba(239,83,80,.35)' });
    } catch { /* series not ready yet; full setData effect covers it */ }
    // Candle .update() above stays per-tick (cheap); the full overlay redraw
    // is capped to ~120ms so live ticks don't thrash the canvas draw.
    const now = performance.now();
    if (now - tickDrawRef.current >= 120) {
      tickDrawRef.current = now;
      requestAnimationFrame(() => drawRef.current());
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bars, ready, frame]);

  useEffect(() => {
    const chart = chartRef.current, LWC = lwcRef.current;
    if (!ready || !chart || !LWC || !layers.gpl || !fanRays.length) {
      for (const series of Object.values(fanSeriesRef.current)) {
        try { chart?.removeSeries(series); } catch { /* noop */ }
      }
      fanSeriesRef.current = {};
      return;
    }
    const keyOf = (ray: FanRayView) => `${ray.id}-${ray.ratio}`;
    const active = new Set(fanRays.map(keyOf));
    for (const [key, series] of Object.entries(fanSeriesRef.current)) {
      if (active.has(key)) continue;
      try { chart.removeSeries(series); } catch { /* noop */ }
      delete fanSeriesRef.current[key];
    }
    for (const ray of fanRays) {
      const key = keyOf(ray);
      let series = fanSeriesRef.current[key];
      if (!series) {
        series = chart.addSeries(LWC.LineSeries, {
          lineColor: ray.color,
          lineWidth: ray.isMain ? 3 : 1,
          lineStyle: LWC.LineStyle.Solid,
          priceLineVisible: false,
          lastValueVisible: false,
          crosshairMarkerVisible: false,
          autoscaleInfoProvider: () => null,
        });
        fanSeriesRef.current[key] = series;
      }
      series.applyOptions({ lineColor: ray.color, lineWidth: ray.isMain ? 3 : 1, autoscaleInfoProvider: () => null });
      series.setData(ray.data.map((p) => ({ time: p.time as UTCTimestamp, value: p.value })));
    }
  }, [ready, fanRays, layers.gpl]);

  useEffect(() => {
    const candle = candleRef.current, LWC = lwcRef.current;
    for (const line of priceLinesRef.current) {
      try { candle?.removePriceLine(line); } catch { /* noop */ }
    }
    priceLinesRef.current = [];
    if (!ready || !candle || !LWC || disableAstro || !layers.gpl || !cfg.showPlanetLines) {
      const root = canvasRef.current?.parentElement;
      root?.setAttribute('data-price-lines', '0');
      root?.setAttribute('data-astro-visible', 'false');
      const cycleCounts: Record<string, number> = {};
      for (const line of aspectLines) cycleCounts[line.cycles] = (cycleCounts[line.cycles] || 0) + 1;
      root?.setAttribute('data-cycle-counts', JSON.stringify(cycleCounts));
      root?.setAttribute('data-aspect-min', aspectLines.length ? String(Math.min(...aspectLines.map((l) => l.price))) : '');
      root?.setAttribute('data-aspect-max', aspectLines.length ? String(Math.max(...aspectLines.map((l) => l.price))) : '');
      requestAnimationFrame(() => drawRef.current());
      return;
    }
    const cycleCounts: Record<string, number> = {};
    for (const line of aspectLines) cycleCounts[line.cycles] = (cycleCounts[line.cycles] || 0) + 1;
    const root = canvasRef.current?.parentElement;
    root?.setAttribute('data-price-lines', String(aspectLines.length));
    root?.setAttribute('data-astro-visible', layers.gpl && cfg.showPlanetLines && !disableAstro ? 'true' : 'false');
    root?.setAttribute('data-cycle-counts', JSON.stringify(cycleCounts));
    root?.setAttribute('data-aspect-min', aspectLines.length ? String(Math.min(...aspectLines.map((l) => l.price))) : '');
    root?.setAttribute('data-aspect-max', aspectLines.length ? String(Math.max(...aspectLines.map((l) => l.price))) : '');
    requestAnimationFrame(() => drawRef.current());
  }, [ready, aspectLines, cfg.lineStyle, cfg.thickness, unit, disableAstro, layers.gpl, cfg.showPlanetLines]);


  const draw = useCallback(() => {
    let ringsDrawn = 0;
    const chart = chartRef.current, canvas = canvasRef.current;
    if (!chart || !canvas || !bars.length || mode !== 'ghannamo') return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const rect = canvas.parentElement!.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    const w = rect.width, h = rect.height;
    canvas.width = Math.max(1, Math.round(w * dpr));
    canvas.height = Math.max(1, Math.round(h * dpr));
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.save();
    ctx.beginPath(); ctx.rect(0, 0, w, h); ctx.clip();

    const ts = chart.timeScale();
    const xOf = (i: number) => ts.timeToCoordinate(chartTime(bars[i], frame));
    // Detectors (harmonics/forming) run on the trailing analysis snapshot,
    // whose indices are offset from the full display series. Without this
    // shift their points land far left of the visible window (owner: the
    // khulio harmonic list was populated but nothing drew on the chart).
    const analysisOffset = Math.max(0, bars.length - analysisDisplayBars.length);
    const xOfA = (i: number) => {
      const j = i + analysisOffset;
      return j >= 0 && j < bars.length ? xOf(j) : null;
    };
    const yOf = (p: number) => candleRef.current.priceToCoordinate(p);
    const axisWidth = (() => { try { return candleRef.current.priceScale().width() || 68; } catch { return 68; } })();
    const timeAxisH = (() => { try { return ts.height() || 26; } catch { return 26; } })();
    // Only the focused panes are drawn (max MAX_PANES), ordered like
    // PANE_ORDER; the rest are reachable from the pane tabs.
    const indPanes: PaneId[] = visiblePaneIds;
    const indPaneH = Math.max(64, Math.round(h * 0.17));
    const panesH = indPaneH * indPanes.length;
    // Main price area ends where the indicator panes begin: the price scale
    // (axis labels, targets, astro tracks) never maps into the panes (owner).
    const priceBottom = Math.max(140, h - timeAxisH - panesH);
    // Fold the pane height into the right price scale's bottom margin so the
    // candles live entirely above the panes instead of squeezed under them.
    const paneFrac = indPanes.length ? Math.min(0.82, panesH / Math.max(1, h - timeAxisH)) : 0;
    applyRightOffset();
    const marginKey = `${indPanes.length}:${Math.round(paneFrac * 1000)}`;
    if (marginKeyRef.current !== marginKey) {
      marginKeyRef.current = marginKey;
      try {
        candleRef.current?.priceScale().applyOptions({ scaleMargins: { top: 0.12 * (1 - paneFrac), bottom: paneFrac + 0.2 * (1 - paneFrac) } });
        volumeRef.current?.priceScale().applyOptions({ scaleMargins: { top: (1 - paneFrac) * 0.84, bottom: paneFrac } });
      } catch { /* noop */ }
    }

    // Quote simulation laser: gold sweep for 400ms, then a short VERIFIED stamp.
    const laser = laserRef.current;
    if (laser.token && laser.start) {
      const elapsed = performance.now() - laser.start;
      if (elapsed < 400) {
        const progress = elapsed / 400;
        const sweepX = 10 + progress * Math.max(1, w - axisWidth - 20);
        const gradient = ctx.createLinearGradient(sweepX - 20, 0, sweepX + 20, 0);
        gradient.addColorStop(0, 'rgba(245,197,66,0)');
        gradient.addColorStop(0.5, 'rgba(253,230,138,.28)');
        gradient.addColorStop(1, 'rgba(245,197,66,0)');
        ctx.fillStyle = gradient;
        ctx.fillRect(sweepX - 20, 0, 40, h);
        ctx.strokeStyle = 'rgba(253,230,138,.95)';
        ctx.lineWidth = 2;
        ctx.shadowBlur = 18;
        ctx.shadowColor = '#F5C542';
        ctx.beginPath();
        ctx.moveTo(sweepX, 0);
        ctx.lineTo(sweepX, h);
        ctx.stroke();
        ctx.shadowBlur = 0;
      } else if (elapsed < 1400) {
        ctx.font = 'bold 11px Tahoma, Arial';
        ctx.fillStyle = '#34d399';
        ctx.fillText('✓ VERIFIED', 12, 20);
      }
    }

    // Liquidation / order-flow heatmap: volume clusters as quiet bands behind price.
    if (orderFlow.profile.enabled) {
      const source = bars.slice(-240);
      if (source.length > 20) {
        const lows = source.map((bar) => bar.l);
        const highs = source.map((bar) => bar.h);
        const minPrice = Math.min(...lows);
        const maxPrice = Math.max(...highs);
        const span = maxPrice - minPrice || 1;
        const bucketCount = 12;
        const buckets = Array.from({ length: bucketCount }, () => ({ up: 0, down: 0 }));
        for (const bar of source) {
          const mid = (bar.h + bar.l) / 2;
          const index = Math.max(0, Math.min(bucketCount - 1, Math.floor(((mid - minPrice) / span) * bucketCount)));
          if (bar.c >= bar.o) buckets[index].up += Number(bar.v || 1);
          else buckets[index].down += Number(bar.v || 1);
        }
        const peak = Math.max(1, ...buckets.map((bucket) => bucket.up + bucket.down));
        for (let index = 0; index < bucketCount; index++) {
          const bucket = buckets[index];
          const total = bucket.up + bucket.down;
          if (total < peak * 0.22) continue;
          const price = minPrice + ((index + 0.5) / bucketCount) * span;
          const y = yOf(price);
          if (y == null || y < 0 || y > h) continue;
          const alpha = 0.035 + (total / peak) * 0.09;
          const bullish = bucket.up >= bucket.down;
          ctx.fillStyle = bullish
            ? `rgba(34,211,238,${alpha.toFixed(3)})`
            : `rgba(245,158,11,${alpha.toFixed(3)})`;
          ctx.fillRect(0, y - 7, w - axisWidth, 14);
        }
      }
    }
    const inView = (x: number | null) => x != null && x > -60 && x < w + 60;

    let from = 0, to = bars.length - 1;
    if (!cfg.allHistory) {
      try {
        const vr = ts.getVisibleLogicalRange();
        if (vr) { from = Math.max(0, Math.floor(vr.from) - 8); to = Math.min(bars.length - 1, Math.ceil(vr.to) + 8); }
        else from = Math.max(0, bars.length - 500);
      } catch { from = Math.max(0, bars.length - 500); }
    }

    const badges: BadgeItem[] = [];
    const aiPathBadges: BadgeItem[] = [];
    const pillPool: BadgeItem[] = [];
    const aiHitPlaced: Array<{ x: number; y: number; text: string; info?: BadgeItem['info'] }> = [];
    const cycleOffset = last ? activeCycle(last.c, unit) : 0;
    const levelBudget = simpleMode ? 1 : 2;
    const sampleVisible = <T,>(rows: T[], max: number): T[] => {
      if (rows.length <= max) return rows;
      const stride = Math.ceil(rows.length / max);
      return rows.filter((_, i) => i % stride === 0).slice(0, max);
    };
    const activeObs = sampleVisible(
      smc.orderBlocks.filter((b) => !b.mitigated && b.endIndex >= from && b.startIndex <= to),
      simpleMode ? 2 : 12,
    );
    const activeFvgs = sampleVisible(
      smc.fvgs.filter((g) => !g.filled && g.endIndex >= from && g.startIndex <= to),
      simpleMode ? 1 : 8,
    );
    const activeModes = activeGplModes(cfg);

    let profileLineCount = 0;
    let drawnBigTrades = 0;
    let drawnSweeps = 0;

    if (orderFlow.profile.enabled) {
      const showPrev = orderFlow.profile.mode === 'yesterday' || (orderFlow.profile.mode === 'both' && orderFlow.profile.prevDay);
      const showToday = orderFlow.profile.mode === 'today' || (orderFlow.profile.mode === 'both' && orderFlow.profile.today);
      const activeProfiles: { key: string; profile: NonNullable<typeof profiles.prev>; prev: boolean }[] = [];
      if (showPrev && profiles.prev) activeProfiles.push({ key: 'Y', profile: profiles.prev, prev: true });
      if (showToday && profiles.today) activeProfiles.push({ key: 'T', profile: profiles.today, prev: false });
      const src = daily[symbol] || [];

      for (const entry of activeProfiles) {
        const { key, profile, prev } = entry;
        const vahY = yOf(profile.vah), valY = yOf(profile.val);
        if (orderFlow.profile.valueAreaShading && vahY != null && valY != null) {
          ctx.fillStyle = prev ? 'rgba(56,189,248,.05)' : 'rgba(250,204,21,.06)';
          ctx.fillRect(0, Math.min(vahY, valY), Math.max(0, w - axisWidth), Math.abs(vahY - valY));
        }
        const levels = [
          { label: 'POC', price: profile.poc, color: orderFlow.profile.pocColor, width: orderFlow.profile.pocWidth },
          { label: 'VAH', price: profile.vah, color: prev ? '#7dd3fc' : '#fde68a', width: 1 },
          { label: 'VAL', price: profile.val, color: prev ? '#7dd3fc' : '#fde68a', width: 1 },
          { label: 'VWAP', price: profile.vwap, color: prev ? '#93c5fd' : '#fbbf24', width: 1 },
        ];
        for (const level of levels) {
          if (!Number.isFinite(level.price)) continue;
          const y = yOf(level.price);
          if (y == null || y < 0 || y > h) continue;
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(w - axisWidth, y);
          ctx.strokeStyle = level.label === 'POC'
            ? level.color
            : prev ? 'rgba(125,211,252,.55)' : 'rgba(253,230,138,.5)';
          ctx.lineWidth = level.label === 'POC' ? level.width : 1;
          ctx.setLineDash(level.label === 'POC' ? [7, 3] : [3, 4]);
          ctx.stroke();
          ctx.setLineDash([]);
          // Only POC carries a text label; VAH/VAL/VWAP stay as quiet lines.
          if (level.label === 'POC') {
            badges.push({
              id: `flow-${key}-${level.label}`,
              text: `${key} ${level.label} $${fmt(level.price, unit)}`,
              color: level.color,
              y,
              priority: 7,
              info: {
                source: `${key} ${level.label}`,
                price: level.price,
                time: src[src.length - 1]?.t || '',
                detail: 'Volume Profile',
              },
            });
          }
          profileLineCount++;
        }
      }
    }

    if (orderFlow.delta.enabled && orderFlow.delta.bigTrades) {
      ctx.save();
      ctx.font = 'bold 11px Tahoma, Arial';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (const trade of deltaData.bigTrades) {
        if (trade.index < from || trade.index > to) continue;
        const x = xOf(trade.index), y = yOf(trade.price);
        if (x == null || y == null || !inView(x)) continue;
        ctx.fillStyle = trade.side === 'BUY' ? '#34d399' : '#fb7185';
        ctx.fillText('◆', x, y - 10);
        drawnBigTrades++;
      }
      ctx.restore();
    }

    if (orderFlow.sweep.enabled) {
      ctx.save();
      ctx.font = 'bold 12px Tahoma, Arial';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (const signal of sweeps) {
        if (signal.index < from || signal.index > to || signal.index >= bars.length) continue;
        if (signal.type === 'bull' ? !orderFlow.sweep.bullish : !orderFlow.sweep.bearish) continue;
        const bar = bars[signal.index];
        const x = xOf(signal.index);
        const y = yOf(signal.type === 'bull' ? bar.l : bar.h);
        if (x == null || y == null || !inView(x)) continue;
        const sweepCol = signal.type === 'bull' ? '#FACC15' : '#fb7185';
        ctx.fillStyle = sweepCol;
        ctx.fillText(signal.type === 'bull' ? '▲' : '▼', x, signal.type === 'bull' ? y + 12 : y - 12);
        // Wick line + price label so sweeps read clearly (owner VOL clarity).
        ctx.strokeStyle = sweepCol;
        ctx.lineWidth = 1.4;
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x, signal.type === 'bull' ? y + 26 : y - 26);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.font = '9px Tahoma, Arial';
        ctx.textAlign = 'left';
        ctx.fillText(`Sweep $${fmt(signal.type === 'bull' ? bar.l : bar.h, unit)}`, x + 6, signal.type === 'bull' ? y + 24 : y - 16);
        ctx.font = 'bold 12px Tahoma, Arial';
        ctx.textAlign = 'center';
        drawnSweeps++;
      }
      if (drawnSweeps === 0) {
        ctx.font = '10px Tahoma, Arial';
        ctx.textAlign = 'left';
        ctx.fillStyle = 'rgba(148,163,184,.9)';
        ctx.fillText(arUI ? 'سحب السيولة: لا أحداث في النطاق الحالي — حرّك الشارت' : 'Sweep: no events in current view — pan the chart', 8, 20);
      }
      ctx.restore();
    }

    if (layers.gpl && cfg.showPlanetLines && astroActive) {
      // Astro tracks are anchored to ephemeris prices, not to the market, so
      // they are clipped to the price area and never run over the panes.
      ctx.save();
      ctx.beginPath(); ctx.rect(0, 0, w, priceBottom); ctx.clip();
      for (let modeIndex = 0; modeIndex < activeModes.length; modeIndex++) {
        const mode = activeModes[modeIndex];
        for (const planet of cfg.planets) {
          ctx.beginPath();
          let started = false;
          for (let i = from; i <= to; i++) {
            const lon = longitudeAt(ephemeris, bars[i].t, planet, mode.coord, mode.direction);
            if (lon == null) { started = false; continue; }
            const x = xOf(i), y = yOf(anchorPrice(lon, unit, cycleOffset));
            if (x == null || y == null || x < -20 || x > w + 20) { started = false; continue; }
            if (!started) { ctx.moveTo(x, y); started = true; } else ctx.lineTo(x, y);
          }
          ctx.strokeStyle = COLORS[planet];
          ctx.lineWidth = cfg.thickness;
          ctx.setLineDash(cfg.lineStyle === 'solid' ? [] : cfg.lineStyle === 'dotted' ? [2, 3 + modeIndex] : [7 + modeIndex, 4]);
          ctx.stroke();
          ctx.setLineDash([]);
        }
      }
      ctx.restore();
      // Aspect horizontals drawn on the overlay (not as library price lines):
      // price lines fed the candle autoscale and stretched the price axis.
      if (!disableAstro && aspectLines.length) {
        ctx.save();
        ctx.beginPath(); ctx.rect(0, 0, w - axisWidth, priceBottom); ctx.clip();
        for (const line of aspectLines) {
          const ay = yOf(line.price);
          if (ay == null || ay < -4 || ay > priceBottom) continue;
          ctx.strokeStyle = line.color;
          ctx.globalAlpha = 0.5;
          ctx.lineWidth = Math.max(1, cfg.thickness - 1);
          ctx.setLineDash(cfg.lineStyle === 'dotted' ? [2, 4] : cfg.lineStyle === 'dashed' ? [7, 5] : []);
          ctx.beginPath(); ctx.moveTo(0, ay); ctx.lineTo(w - axisWidth, ay); ctx.stroke();
        }
        ctx.globalAlpha = 1;
        ctx.setLineDash([]);
        ctx.restore();
      }
      const aspectBadges = new Map<string, BadgeItem>();
      for (const line of aspectLines) {
        const key = `${line.modeKey}-${line.planet}-${Math.round(line.price * 100)}`;
        if (aspectBadges.has(key)) continue;
        const glyph = line.name.replace('Conj', '☌').replace('Sex', '⚹').replace('Sq', '□').replace('Tri', '△').replace('Opp', '☍')
          .split(/\s+/).find((part) => /[☌⚹□△☍]/.test(part)) || '';
        const aspectY = yOf(line.price);
        if (aspectY == null || aspectY < 0 || aspectY > priceBottom) continue;
        aspectBadges.set(key, {
          id: line.id,
          text: `${line.retrograde ? 'R:' : ''}${PLANET_GLYPHS[line.planet] || ''} ${line.planet} ${glyph} $${fmt(line.price, unit)}`,
          color: line.color,
          y: aspectY,
          priority: 6,
          info: {
            source: `${line.planet} ${line.aspect}`,
            price: line.price,
            time: last?.t || '',
            detail: `${line.coord}/${line.direction}`,
          },
        });
      }
      badges.push(...aspectBadges.values());
      if (last) {
        const planetSeen = new Set<string>();
        for (const mode of activeModes) {
          for (const p of planetValues(ephemeris, last.t, cfg.planets, mode.coord, mode.direction)) {
            const dedupeKey = `${p.name}-${mode.key}`;
            if (planetSeen.has(dedupeKey)) continue;
            planetSeen.add(dedupeKey);
            const price = anchorPrice(p.longitude, unit, cycleOffset);
            const planetY = yOf(price);
            if (planetY == null || planetY < 0 || planetY > priceBottom) continue;
            badges.push({
              id: `planet-${mode.key}-${p.name}`,
              text: `${PLANET_GLYPHS[p.name] || ''} ${p.name} $${fmt(price, unit)}`,
              color: COLORS[p.name],
              y: planetY,
              priority: 3,
              info: {
                source: `${p.name} ${mode.key}`,
                price,
                time: last.t,
                detail: `${mode.coord}/${mode.direction}`,
              },
            });
          }
        }
      }
    }

    if (layers.gpl && gannCfg.showSq9) {
      const sq9Badges = new Map<string, BadgeItem>();
      const solarSeen = new Set<string>();
      const anchorTs = gannCfg.sq9SolarEnabled && gannCfg.sq9SolarDate
        ? Date.parse(gannCfg.sq9SolarDate) / 1000
        : NaN;
      let drawnSq9Lines = 0;
      for (const pivotItem of renderSq9Pivots) {
        const px = xOf(pivotItem.index);
        if (px == null || !inView(px)) continue;
        for (const level of sq9Levels(pivotItem.price, gannCfg)) {
          if (drawnSq9Lines >= 8) break;
          drawnSq9Lines += 1;
          const y = yOf(level.price);
          if (y == null || y < 0 || y > h) continue;
          ctx.beginPath();
          ctx.moveTo(Math.max(0, px), y);
          ctx.lineTo(w - axisWidth - 4, y);
          ctx.strokeStyle = pivotItem.color || (level.type === 'SUPPORT'
            ? 'rgba(74,222,128,.42)'
            : 'rgba(167,139,250,.45)');
          ctx.lineWidth = level.isCardinal ? 1.4 : 1;
          ctx.setLineDash(level.isCardinal ? [] : [2, 4]);
          ctx.stroke();
          ctx.setLineDash([]);
          const badgeId = `sq9-${pivotItem.id}-${level.degree}`;
          if (!sq9Badges.has(badgeId)) {
            sq9Badges.set(badgeId, {
              id: badgeId,
              text: `${level.label} $${fmt(level.price, unit)}`,
              color: pivotItem.color || (level.type === 'SUPPORT' ? '#4ade80' : '#a78bfa'),
              y,
              priority: 4,
              info: { source: level.label, price: level.price, time: last?.t || '', detail: 'Square of 9' },
            });
          }
        }

        if (Number.isFinite(anchorTs)) {
          const sec = frameSeconds[frame] || 86400;
          for (const mark of solarDegreeMarks(anchorTs, sec, [...SQ9_ANGLES])) {
            const x = ts.timeToCoordinate(mark.ts as UTCTimestamp);
            if (x == null || !inView(x)) continue;
            const solarId = `solar-${pivotItem.id}-${mark.degree}`;
            if (solarSeen.has(solarId)) continue;
            solarSeen.add(solarId);
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, h);
            ctx.strokeStyle = 'rgba(250,204,21,.45)';
            ctx.lineWidth = 1;
            ctx.setLineDash([3, 5]);
            ctx.stroke();
            ctx.setLineDash([]);
            badges.push({
              id: solarId,
              text: `${mark.degree}° $${fmt(pivotItem.price, unit)}`,
              color: '#FACC15',
              y: yOf(pivotItem.price) ?? 24,
              priority: 6,
              info: { source: `Solar ${mark.degree}°`, price: pivotItem.price, time: last?.t || '', detail: 'Solar degree mark' },
            });
          }
        }
      }
      badges.push(...sq9Badges.values());

      const fanBadges = new Map<string, BadgeItem>();
      for (const ray of fanRays) {
        const point = ray.data[ray.data.length - 1];
        if (!point) continue;
        const y = yOf(point.value);
        if (y == null || y < 0 || y > h) continue;
        const badgeId = `fan-${ray.id}-${ray.ratio}`;
        if (fanBadges.has(badgeId)) continue;
        fanBadges.set(badgeId, {
          id: badgeId,
          text: `${ray.ratio} $${fmt(point.value, unit)}`,
          color: ray.color,
          y,
          priority: ray.isMain ? 7 : 5,
          info: { source: `Gann Fan ${ray.ratio}`, price: point.value, time: last?.t || '', detail: ray.direction },
        });
      }
      badges.push(...fanBadges.values());
    }

    if (layers.structure) {
      for (const event of smc.events) {
        const x1 = xOf(event.fromIndex), x2 = xOf(event.toIndex), y = yOf(event.price);
        if (!inView(x1) && !inView(x2)) continue;
        if (y == null) continue;
        ctx.beginPath();
        ctx.moveTo(x1, y); ctx.lineTo(x2, y);
        ctx.strokeStyle = event.direction === 'bull' ? smcCfg.colors.bull : smcCfg.colors.bear;
        ctx.lineWidth = event.type === 'BOS' ? 2 : 1;
        ctx.setLineDash(event.type === 'CHoCH' ? [6, 4] : []);
        ctx.stroke();
        ctx.setLineDash([]);
        badges.push({
          id: event.id,
          text: `${event.type} $${fmt(event.price, unit)}`,
          color: event.direction === 'bull' ? smcCfg.colors.bull : smcCfg.colors.bear,
          y,
          x: xOf(event.toIndex) ?? undefined,
          anchor: 'left',
          priority: 10,
          info: {
            source: event.type,
            price: event.price,
            time: bars[event.toIndex]?.t || '',
            detail: event.direction === 'bull' ? 'Bullish break' : 'Bearish break',
          },
        });
      }
    }

    if (layers.orderBlocks) {
      for (const ob of activeObs) {
        const x1 = xOf(ob.startIndex), x2 = xOf(ob.endIndex);
        const top = yOf(ob.top), bottom = yOf(ob.bottom);
        if (!inView(x1) && !inView(x2)) continue;
        if (top == null || bottom == null) continue;
        const price = (ob.top + ob.bottom) / 2;
        const source = ob.type === 'supply' ? 'Supply OB' : 'Demand OB';
        const color = ob.type === 'demand' ? smcCfg.colors.demand : smcCfg.colors.supply;
        ctx.fillStyle = ob.type === 'demand' ? 'rgba(16,185,129,.15)' : 'rgba(239,68,68,.15)';
        ctx.strokeStyle = color;
        ctx.lineWidth = 1;
        ctx.fillRect(x1, top, Math.max(3, x2 - x1), bottom - top);
        ctx.strokeRect(x1, top, Math.max(3, x2 - x1), bottom - top);
        badges.push({
          id: ob.id,
          text: `${source} $${fmt(price, unit)}`,
          color,
          y: ob.type === 'demand' ? bottom : top,
          x: x1 ?? x2 ?? undefined,
          anchor: 'left',
          priority: 8,
          info: { source, price, time: bars[ob.startIndex]?.t || '', detail: ob.label },
        });
      }
    }

    if (layers.fvg) {
      for (const gap of activeFvgs) {
        const x1 = xOf(gap.startIndex), x2 = xOf(gap.endIndex);
        const top = yOf(gap.top), bottom = yOf(gap.bottom);
        if (!inView(x1) && !inView(x2)) continue;
        if (top == null || bottom == null) continue;
        const mid = (gap.top + gap.bottom) / 2;
        ctx.fillStyle = 'rgba(56,189,248,.10)';
        ctx.strokeStyle = smcCfg.colors.fvg;
        ctx.lineWidth = 1;
        ctx.fillRect(x1, top, Math.max(3, x2 - x1), bottom - top);
        ctx.strokeRect(x1, top, Math.max(3, x2 - x1), bottom - top);
        badges.push({
          id: gap.id,
          text: `FVG $${fmt(mid, unit)}`,
          color: smcCfg.colors.fvg,
          y: (top + bottom) / 2,
          x: xOf(gap.startIndex) ?? undefined,
          anchor: 'left',
          priority: 7,
          info: {
            source: 'FVG',
            price: mid,
            time: bars[gap.startIndex]?.t || '',
            detail: gap.type === 'bull' ? 'Bullish FVG' : 'Bearish FVG',
          },
        });
      }
    }

    if (layers.equal) {
      for (const level of smc.equalLevels.slice(-2)) {
        const x1 = xOf(level.aIndex), x2 = xOf(level.bIndex), y = yOf(level.price);
        if (!inView(x1) && !inView(x2)) continue;
        if (y == null) continue;
        ctx.beginPath(); ctx.moveTo(x1, y); ctx.lineTo(x2, y);
        ctx.strokeStyle = smcCfg.colors.equal;
        ctx.lineWidth = 1;
        ctx.setLineDash([1, 3]);
        ctx.stroke();
        ctx.setLineDash([]);
        badges.push({
          id: level.id,
          text: `${level.type} $${fmt(level.price, unit)}`,
          color: smcCfg.colors.equal,
          y,
          priority: 6,
          info: { source: level.type, price: level.price, time: bars[level.aIndex]?.t || '', detail: 'Equal levels' },
        });
      }
    }

    if (layers.strength) {
      for (const level of smc.strengthLevels.slice(-2)) {
        const y = yOf(level.price);
        if (y == null) continue;
        badges.push({
          id: level.id,
          text: `${level.label} $${fmt(level.price, unit)}`,
          color: level.label.startsWith('Strong') ? smcCfg.colors.bull : smcCfg.colors.bear,
          y,
          priority: 5,
          info: { source: level.label, price: level.price, time: bars[level.index]?.t || '', detail: 'Strength level' },
        });
      }
    }

    const xAt = (index: number): number | null => {
      if (!Number.isFinite(index) || index < 0 || !bars.length) return null;
      const capped = Math.min(index, bars.length - 1);
      const base = xOf(capped);
      if (base == null) return null;
      if (index === capped) return base;
      let spacing = 7;
      try { spacing = ts.options().barSpacing || 7; } catch { spacing = 7; }
      return base + (index - capped) * spacing;
    };

    // Full-history level ladder: all conditions recompute from the loaded series + live price.
    const ladderRows = ladder.levels
      .filter((level) => Math.abs(level.distancePct) < 60)
      .sort((a, b) => Math.abs(a.distancePct) - Math.abs(b.distancePct))
      .slice(0, 8);
    ctx.save();
    ctx.font = '9px Tahoma, Arial';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    let lastLabelY = -999;
    for (const level of ladderRows) {
      const y = yOf(level.price);
      if (y == null || y < 0 || y > h) continue;
      const focused = levelFocus === level.key;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w - axisWidth, y);
      ctx.strokeStyle = level.color;
      ctx.globalAlpha = focused ? 0.9 : 0.22;
      ctx.lineWidth = focused ? 1.6 : 0.8;
      ctx.setLineDash(level.kind === 'close' ? [2, 5] : [6, 4]);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.globalAlpha = focused ? 1 : 0.65;
      ctx.fillStyle = level.color;
      // De-overlap: skip labels that would collide with the previous one.
      if (Math.abs(y - lastLabelY) >= 12) {
        ctx.fillText(`${level.frame} ${level.label}`, 4, y - 6);
        lastLabelY = y;
      }
      ctx.globalAlpha = 1;
    }
    ctx.restore();

    if (layers.elliott) {
      const colorOf = (structure: string) => ELLIOTT_STRUCTURE_COLORS[structure as keyof typeof ELLIOTT_STRUCTURE_COLORS]
        ?? (structure.startsWith('diagonal') ? '#a78bfa' : structure.startsWith('triangle') ? '#f0b930' : '#4a9eff');
      const dashedFor = (structure: string) => /^(diagonal|triangle|complex|flat-running)/.test(structure);
      ctx.save();
      // Wave labels repeat across overlapping sequences (e.g. two "(Z)" waves
      // from a W-X-Y and a W-X-Y-X-Z complex landing on the same bars).
      // Keep the first occurrence of each wave label and skip the repeats so
      // the text never stacks on the chart.
      const seenWaveLabels = new Set<string>();
      for (const sequence of elliott.sequences) {
        const color = colorOf(sequence.structure);
        ctx.beginPath();
        let started = false;
        for (const wave of sequence.waves) {
          const points = [
            { index: wave.startIndex, price: wave.startPrice },
            { index: wave.endIndex, price: wave.endPrice },
          ];
          for (const point of points) {
            const x = xAt(point.index);
            const y = yOf(point.price);
            if (x == null || y == null || !inView(x)) { started = false; continue; }
            if (!started) { ctx.moveTo(x, y); started = true; } else ctx.lineTo(x, y);
          }
        }
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.6;
        ctx.setLineDash(dashedFor(sequence.structure) ? [6, 4] : []);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.font = 'bold 11px Tahoma, Arial';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = color;
        for (const wave of sequence.waves) {
          const x = xAt(wave.endIndex);
          const y = yOf(wave.endPrice);
          if (x == null || y == null || !inView(x)) continue;
          if (seenWaveLabels.has(wave.label)) continue;
          seenWaveLabels.add(wave.label);
          ctx.fillText(`(${wave.label})`, x + 4, y - 8);
          badges.push({
            id: `elliott-wave-${wave.id}`,
            text: `${wave.label === '5' || wave.label === 'C' ? 'Wave' : ''} ${wave.label} $${fmt(wave.endPrice, unit)}`,
            color,
            y,
            x: wave.endIndex < bars.length ? xOf(wave.endIndex) ?? undefined : undefined,
            anchor: 'left',
            priority: 9,
            info: {
              source: `Elliott ${wave.label}`,
              price: wave.endPrice,
              time: bars[wave.endIndex]?.t || '',
              detail: `${sequence.structure} · ${wave.direction}`,
            },
          });
        }
        for (const target of sequence.targets) {
          const y = yOf(target.price);
          if (y == null || y < 0 || y > h) continue;
          const x = xAt(target.index) ?? 0;
          ctx.beginPath();
          ctx.moveTo(Math.max(0, x), y);
          ctx.lineTo(w - axisWidth, y);
          ctx.strokeStyle = color;
          ctx.lineWidth = 1;
          ctx.setLineDash([4, 4]);
          ctx.stroke();
          ctx.setLineDash([]);
          badges.push({
            id: `elliott-target-${sequence.id}-${target.label}`,
            text: `Wave ${target.label} $${fmt(target.price, unit)}`,
            color,
            y,
            x: target.index < bars.length ? xOf(target.index) ?? undefined : undefined,
            anchor: 'left',
            priority: 8,
            info: {
              source: `Elliott ${target.label} target`,
              price: target.price,
              time: bars[target.index]?.t || '',
              detail: target.type,
            },
          });
        }
      }

      const invalidSeen = new Set<number>();
      // Simple mode keeps at most one cancellation line; Pro keeps three.
      const invalidLimit = simpleMode ? 1 : 3;
      let invalidCount = 0;
      for (const projection of elliott.projections) {
        if (projection.type !== 'invalid' || !Number.isFinite(projection.price)) continue;
        if (invalidCount >= invalidLimit) break;
        const key = Math.round(projection.price * 1000);
        if (invalidSeen.has(key)) continue;
        invalidSeen.add(key);
        invalidCount += 1;
        const y = yOf(projection.price);
        if (y == null || y < 0 || y > h) continue;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w - axisWidth, y);
        ctx.strokeStyle = 'rgba(239,68,68,.55)';
        ctx.lineWidth = 1;
        ctx.setLineDash([3, 5]);
        ctx.stroke();
        ctx.setLineDash([]);
        badges.push({
          id: `elliott-invalid-${projection.id}`,
          text: `Invalidation $${fmt(projection.price, unit)}`,
          color: '#fb7185',
          y,
          x: projection.index < bars.length ? xOf(projection.index) ?? undefined : undefined,
          anchor: 'left',
          priority: 7,
          info: {
            source: 'Elliott Invalidation',
            price: projection.price,
            time: bars[projection.index]?.t || '',
            detail: projection.label,
          },
        });
      }

      const aiPath = elliott.aiPath;
      if (aiPath?.active && advanced.elliott.aiAutoComplete) {
        const lastX = xOf(displayBars.length - 1) ?? w - axisWidth - 120;
        const futureX = (stepIndex: number) => lastX + (w - axisWidth - lastX) * 0.18 * stepIndex;
        const lastClose = displayBars[displayBars.length - 1]?.c ?? last?.c ?? 0;
        let px = xOf(displayBars.length - 1);
        let py = yOf(lastClose);
        ctx.font = '10px Tahoma, Arial';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        for (let stepIndex = 0; stepIndex < aiPath.path.length; stepIndex++) {
          const step = aiPath.path[stepIndex];
          const x = futureX(stepIndex + 1);
          const y = yOf(step.price);
          const color = stepIndex % 2 ? '#38bdf8' : '#FACC15';
          if (px != null && py != null && y != null) {
            ctx.beginPath();
            ctx.moveTo(px, py);
            ctx.lineTo(x, y);
            ctx.strokeStyle = color;
            ctx.lineWidth = 1.3;
            ctx.setLineDash([5, 4]);
            ctx.stroke();
            ctx.setLineDash([]);
          }
          if (y != null && inView(x)) {
            ctx.fillStyle = color;
            ctx.fillText(`$${fmt(step.price, unit)}`, x + 3, y - 7);
          }
          aiPathBadges.push({
            id: `elliott-ai-path-${step.id}`,
            text: `${step.label} $${fmt(step.price, unit)}`,
            color,
            y: y ?? -999,
            priority: 9,
            info: {
              source: `Elliott AI ${step.label}`,
              price: step.price,
              time: bars[step.index]?.t || last?.t || '',
              detail: aiPath.scenario,
            },
          });
          px = x;
          py = y;
        }
        const invalidationY = yOf(aiPath.invalidation);
        if (invalidationY != null && invalidationY >= 0 && invalidationY <= h) {
          ctx.beginPath();
          ctx.moveTo(lastX, invalidationY);
          ctx.lineTo(w - axisWidth, invalidationY);
          ctx.strokeStyle = 'rgba(239,68,68,.75)';
          ctx.lineWidth = 1.4;
          ctx.setLineDash([4, 4]);
          ctx.stroke();
          ctx.setLineDash([]);
          aiPathBadges.push({
            id: 'elliott-ai-invalidation',
            text: `Invalidation $${fmt(aiPath.invalidation, unit)}`,
            color: '#fb7185',
            y: invalidationY,
            priority: 8,
            info: {
              source: 'Elliott AI Invalidation',
              price: aiPath.invalidation,
              time: last?.t || '',
              detail: aiPath.scenario,
            },
          });
        }
        aiPathBadges.forEach((b) => pillPool.push(b));
      }
      ctx.restore();
    }

    if (layers.harmonic) {
      ctx.save();
      ctx.setLineDash([]);
      const ratios = ['0.618', '0.786', '1.618'];
      // Stage 3 harmonic LOD pyramid: zoom decides how many patterns survive
      // and how detailed each one draws (detail / standard / overview). The
      // polyline still runs through ALL points and canvas clips offscreen
      // segments, so large patterns never vanish when partially in view.
      // The focused pattern (khulio list tap) always draws at full detail.
      const viewFrom = visibleRef.current?.from ?? 0;
      const viewTo = visibleRef.current?.to ?? bars.length - 1;
      const lod = selectHarmonicLod(harmonics.patterns, {
        viewFrom,
        viewTo,
        plotWidth: Math.max(1, w - axisWidth),
        offset: analysisOffset,
        focusId: focusHarmonic,
        focusKey: focusHarmonic,
      });
      let drawnHarmonics = 0;
      let focusDrawn = false;
      for (const item of lod.patterns) {
        const { pattern, isFocus, detail } = item;
        const points = [pattern.points.X, pattern.points.A, pattern.points.B, pattern.points.C, pattern.points.D];
        const coords = points.map((point) => ({ x: xOfA(point.index), y: yOf(point.price) }));
        const visible = coords.filter((point) => point.x != null && point.y != null && inView(point.x as number));
        const pathPts = coords.filter((point) => point.x != null && point.y != null);
        let drewThis = false;
        if (isFocus || visible.length >= 2) {
          drawnHarmonics += 1;
          drewThis = true;
          if (isFocus) focusDrawn = true;
          ctx.save();
          ctx.globalAlpha = isFocus ? 1 : 0.45 + 0.55 * Math.min(1, Math.max(0, pattern.score / 100));
          ctx.beginPath();
          pathPts.forEach((point, index) => {
            if (index === 0) ctx.moveTo(point.x as number, point.y as number);
            else ctx.lineTo(point.x as number, point.y as number);
          });
          if (pathPts.length >= 3) ctx.closePath();
          const dirRgb = pattern.direction === 'bear' ? '251,113,133' : '52,211,153';
          if (detail.fill) {
            const scoreNorm = Math.min(1, Math.max(0, pattern.score / 100));
            ctx.fillStyle = isFocus ? 'rgba(245,192,66,.13)' : `rgba(${dirRgb},${(0.05 + 0.11 * scoreNorm).toFixed(3)})`;
            ctx.fill();
          }
          // Legs: formed legs solid; final C->D dashed while D is pending.
          for (let li = 0; li < pathPts.length - 1; li++) {
            ctx.beginPath();
            ctx.moveTo(pathPts[li].x as number, pathPts[li].y as number);
            ctx.lineTo(pathPts[li + 1].x as number, pathPts[li + 1].y as number);
            ctx.strokeStyle = isFocus ? '#F5C042' : `rgba(${dirRgb},.92)`;
            ctx.lineWidth = isFocus ? 2.2 : 1.4;
            ctx.setLineDash(li === 3 && !pattern.completed ? [5, 4] : []);
            ctx.stroke();
          }
          ctx.setLineDash([]);
          // Point markers + reversal-zone box at D (competitor-style labels).
          {
            const VL = ['X', 'A', 'B', 'C', 'D'];
            const dC = coords[4];
            for (let pi = 0; pi < coords.length; pi++) {
              if (detail.markers === 'none') break;
              if (detail.markers === 'd' && pi !== 4) continue;
              const c = coords[pi];
              if (c.x == null || c.y == null || !inView(c.x)) continue;
              ctx.beginPath();
              ctx.arc(c.x as number, c.y as number, detail.markers === 'd' ? 3.2 : 2.6, 0, Math.PI * 2);
              ctx.fillStyle = isFocus ? '#F5C042' : `rgba(${dirRgb},.95)`;
              ctx.fill();
              if (detail.letters === 'all') {
                ctx.fillStyle = isFocus ? '#FDE68A' : `rgba(${dirRgb},1)`;
                ctx.font = 'bold 8px Tahoma';
                ctx.fillText(VL[pi], (c.x as number) + 4, (c.y as number) - 5);
              }
            }
            const zTop = yOf(pattern.prz.high); const zBot = yOf(pattern.prz.low);
            if (detail.zoneBox && dC.x != null && zTop != null && zBot != null && inView(dC.x)) {
              ctx.save();
              ctx.setLineDash([4, 3]);
              ctx.strokeStyle = `rgba(${dirRgb},.85)`; ctx.lineWidth = 1;
              ctx.strokeRect((dC.x as number) - 30, Math.min(zTop, zBot), 60, Math.max(3, Math.abs(zBot - zTop)));
              ctx.setLineDash([]);
              if (detail.zoneLabel) {
                ctx.fillStyle = `rgba(${dirRgb},1)`; ctx.font = 'bold 7px Tahoma'; ctx.textAlign = 'center';
                ctx.fillText('REVERSAL ZONE', dC.x as number, Math.min(zTop, zBot) - 3);
                ctx.textAlign = 'left';
              }
              ctx.restore();
            }
          }
          if (isFocus) {
            // Focused pattern (khulio list tap): PRZ band at D + vertex labels
            // + dashed TP1/TP2/SL rays so the full plan reads off the chart.
            const dCoord = coords[4];
            const przTop = yOf(pattern.prz.high); const przBot = yOf(pattern.prz.low);
            if (dCoord.x != null && przTop != null && przBot != null) {
              ctx.save();
              ctx.fillStyle = 'rgba(245,197,66,.16)';
              ctx.fillRect((dCoord.x as number) - 34, Math.min(przTop, przBot), 68, Math.max(2, Math.abs(przBot - przTop)));
              ctx.strokeStyle = 'rgba(245,192,66,.8)'; ctx.lineWidth = 1;
              ctx.strokeRect((dCoord.x as number) - 34, Math.min(przTop, przBot), 68, Math.max(2, Math.abs(przBot - przTop)));
              ctx.restore();
            }
            const VL = ['X', 'A', 'B', 'C', 'D'];
            ctx.save();
            ctx.fillStyle = '#FDE68A'; ctx.font = 'bold 9px Tahoma';
            coords.forEach((c, i) => {
              if (c.x == null || c.y == null || !inView(c.x)) return;
              ctx.fillText(`${VL[i]} $${fmt(points[i].price, unit)}`, (c.x as number) + 5, (c.y as number) - 13);
            });
            ctx.restore();
            const rays: Array<{ price: number; label: string; color: string; dy: number }> = [
              { price: pattern.tp1, label: `TP1 $${fmt(pattern.tp1, unit)}`, color: 'rgba(52,211,153,.9)', dy: -4 },
              { price: pattern.tp2, label: `TP2 $${fmt(pattern.tp2, unit)}`, color: 'rgba(52,211,153,.6)', dy: -4 },
              { price: pattern.sl, label: `SL $${fmt(pattern.sl, unit)}`, color: 'rgba(251,113,133,.9)', dy: 12 },
            ];
            if (dCoord.x != null) {
              for (const ray of rays) {
                const ry = yOf(ray.price);
                if (ry == null || ry < 0 || ry > h) continue;
                ctx.save();
                ctx.setLineDash([6, 4]); ctx.strokeStyle = ray.color; ctx.lineWidth = 1.4;
                ctx.beginPath(); ctx.moveTo(dCoord.x as number, ry); ctx.lineTo(w - axisWidth, ry); ctx.stroke();
                ctx.setLineDash([]);
                ctx.fillStyle = ray.color; ctx.font = 'bold 9px Tahoma';
                ctx.fillText(ray.label, (dCoord.x as number) + 4, ry + ray.dy);
                ctx.restore();
              }
            }
          }
          // Upper frame stays crisp and dashed; lower body remains a thin border.
          if (detail.upperFrame) {
            ctx.beginPath();
            const upper = [...visible].sort((a, b) => (a.y as number) - (b.y as number)).slice(0, 2);
            if (upper.length > 1) {
              ctx.moveTo(upper[0].x as number, upper[0].y as number);
              ctx.lineTo(upper[1].x as number, upper[1].y as number);
              ctx.strokeStyle = 'rgba(125,211,252,.9)';
              ctx.lineWidth = 1;
              ctx.setLineDash([4, 4]);
              ctx.stroke();
              ctx.setLineDash([]);
            }
          }
          ctx.restore();
        }
        if (detail.ratios) {
          ctx.font = '9px Tahoma, Arial';
          ctx.fillStyle = 'rgba(125,211,252,.95)';
          coords.slice(0, 4).forEach((point, index) => {
            if (!drewThis || point.x == null || point.y == null || !inView(point.x)) return;
            ctx.fillText(ratios[index % ratios.length], point.x + 5, point.y - 5);
          });
        }
        const dX = xOfA(pattern.points.D.index);
        const mid = (pattern.prz.low + pattern.prz.high) / 2;
        const dY = yOf(mid);
        if (detail.badge && dX != null && dY != null && inView(dX) && (drewThis || isFocus)) {
          const histWin = forecastStats?.byPattern?.[`${pattern.name}|D`];
          const winPct = histWin && histWin.n >= 15 ? histWin.hitRate : forecastStats?.overall?.D?.hitRate;
          const weakPattern = pattern.tier === 'C' || pattern.score < 50;
          badges.push({
            id: `harmonic-${pattern.id}`,
            text: isFocus
              ? `${pattern.direction === 'bull' ? '▲' : '▼'} ${pattern.name} مطابقة ${Math.round(pattern.score)}% (${pattern.passCount}/${pattern.checkCount} · ${pattern.tier})${winPct != null ? ` · نجاح ${Math.round(winPct)}%` : ''}${weakPattern ? ' · ضعيف' : ''} · PRZ $${fmt(mid, unit)}`
              : `${pattern.direction === 'bull' ? '▲' : '▼'} ${pattern.name} ${Math.round(pattern.score)}%`,
            color: weakPattern ? '#94a3b8' : pattern.direction === 'bull' ? '#34d399' : '#fb7185',
            y: dY,
            x: dX,
            anchor: 'center',
            priority: isFocus ? 20 : weakPattern ? 8 : 14,
            info: {
              source: `${pattern.name} PRZ`,
              price: mid,
              time: bars[pattern.points.D.index + analysisOffset]?.t || '',
              detail: `${pattern.direction} · score ${pattern.score} · ${pattern.completed ? 'complete' : 'pending'}`,
            },
          });
        }
      }
      const host = canvas.parentElement;
      host?.setAttribute('data-harmonic-drawn', String(drawnHarmonics));
      host?.setAttribute('data-focus-harmonic-drawn', focusDrawn ? 'true' : 'false');
      host?.setAttribute('data-harmonic-lod', lod.level);
      host?.setAttribute('data-harmonic-lod-span', String(Math.round(lod.visibleSpan)));
      host?.setAttribute('data-harmonic-lod-px', lod.pxPerBar.toFixed(2));
      host?.setAttribute('data-harmonic-lod-visible', String(lod.totalVisible));
      host?.setAttribute('data-harmonic-lod-suppressed', String(lod.suppressed));
      host?.setAttribute('data-harmonic-lod-capped', String(lod.capped));
      ctx.restore();
    } else {
      const host = canvas.parentElement;
      host?.setAttribute('data-harmonic-lod', 'off');
      host?.setAttribute('data-harmonic-lod-visible', '0');
      host?.setAttribute('data-harmonic-lod-suppressed', '0');
      host?.setAttribute('data-harmonic-lod-capped', '0');
      host?.setAttribute('data-harmonic-drawn', '0');
      host?.setAttribute('data-focus-harmonic-drawn', 'false');
    }

    // Divergence connector lines on price (owner layer, toggle-gated).
    if (showDivergence && divergences.length) {
      for (const d of divergences) {
        const x1 = xOfA(d.i1); const x2 = xOfA(d.i2);
        const y1 = yOf(d.p1); const y2 = yOf(d.p2);
        if (x1 == null || x2 == null || y1 == null || y2 == null) continue;
        const col = d.kind === 'bearish' ? 'rgba(251,113,133,.95)' : 'rgba(52,211,153,.95)';
        ctx.save();
        ctx.setLineDash([5, 4]); ctx.strokeStyle = col; ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.lineTo(x2 + (x2 - x1) * 0.35, y2 + (y2 - y1) * 0.35);
        ctx.stroke();
        ctx.setLineDash([]);
        for (const [px, py] of [[x1, y1], [x2, y2]] as Array<[number, number]>) {
          ctx.beginPath(); ctx.arc(px, py, 3, 0, Math.PI * 2); ctx.fillStyle = col; ctx.fill();
        }
        ctx.restore();
        badges.push({
          id: `divergence-${d.i1}-${d.i2}`,
          text: d.kind === 'bearish' ? '▼ دايفرجنس هابط' : '▲ دايفرجنس صاعد',
          color: d.kind === 'bearish' ? '#fb7185' : '#34d399',
          y: (y1 + y2) / 2,
          x: x2,
          anchor: 'left',
          priority: 11,
          info: {
            source: d.kind === 'bearish' ? 'Bearish divergence' : 'Bullish divergence',
            price: d.p2,
            time: bars[d.i2 + analysisOffset]?.t || '',
            detail: `سعر ${fmt(d.p1, unit)} → ${fmt(d.p2, unit)} · RSI ${d.o1.toFixed(0)} → ${d.o2.toFixed(0)}`,
            why: [d.kind === 'bearish'
              ? 'السعر عمل قمة أعلى لكن مؤشر RSI عمل قمة أقل — الزخم بيضعف، احتمال انعكاس هابط.'
              : 'السعر عمل قاع أقل لكن RSI عمل قاع أعلى — الزخم البيعي بيضعف، احتمال انعكاس صاعد.'],
          },
        });
      }
    }

    // Footprint clusters: bid x ask rows per visible candle (aggTrades).
    if (showFootprint && footprintCacheRef.current.size) {
      canvas.parentElement?.setAttribute('data-footprint-candles', String(footprintCacheRef.current.size));
      const fpStep = (frameSeconds[frame] || 86400) * 1000;
      void fpStep;
      const fpRowSize = footprintRowSizeRef.current || Math.max(unit, 1e-7);
      const visFrom = visibleRef.current?.from ?? 0;
      const visTo = visibleRef.current?.to ?? bars.length - 1;
      const fxA = xOf(Math.max(0, Math.floor(visFrom)));
      const fxB = xOf(Math.min(bars.length - 1, Math.floor(visFrom) + 1));
      const barPx = fxA != null && fxB != null && fxB > fxA ? fxB - fxA : 7;
      ctx.save();
      for (let i = Math.max(0, Math.floor(visFrom)); i <= Math.min(bars.length - 1, Math.ceil(visTo)) && barPx >= 1.2; i++) {
        const rows = footprintCacheRef.current.get(bars[i].ts * 1000);
        if (!rows || !rows.size) continue;
        const x = xOf(i);
        if (x == null || !inView(x)) continue;
        const wHalf = Math.max(2, barPx * 0.42);
        let maxVol = 0;
        for (const r of rows.values()) maxVol = Math.max(maxVol, r.bid + r.ask);
        if (maxVol <= 0) continue;
        const poc = footprintPoc(rows);
        for (const [level, r] of rows) {
          const yTop = yOf(level + fpRowSize);
          const yBot = yOf(level);
          if (yTop == null || yBot == null) continue;
          const rh = Math.max(1, yBot - yTop);
          const bw = (r.bid / maxVol) * wHalf;
          const aw = (r.ask / maxVol) * wHalf;
          ctx.fillStyle = 'rgba(251,113,133,.75)';
          ctx.fillRect(x - wHalf, yTop, bw, rh);
          ctx.fillStyle = 'rgba(52,211,153,.75)';
          ctx.fillRect(x, yTop, aw, rh);
          const imb = r.ask > 0 && r.ask >= r.bid * 3 ? 1 : r.bid > 0 && r.bid >= r.ask * 3 ? -1 : 0;
          if (imb !== 0) {
            ctx.strokeStyle = imb > 0 ? 'rgba(52,211,153,.95)' : 'rgba(251,113,133,.95)';
            ctx.lineWidth = 1;
            ctx.strokeRect(x - wHalf, yTop, wHalf * 2, rh);
          }
          if (poc === level) {
            ctx.strokeStyle = 'rgba(245,192,66,.95)';
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.moveTo(x - wHalf - 1, yTop);
            ctx.lineTo(x + wHalf + 1, yTop);
            ctx.stroke();
          }
        }
      }
      ctx.restore();
    } else if (showFootprint) {
      canvas.parentElement?.setAttribute('data-footprint-candles', '0');
    }

    // Staged harmonic forecasts (XAB/XABC): formed legs solid-violet, projected
    // D zone + dashed path to TP1/SL with measured stage probability.
    if (layers.harmonic && liveForming.length) {
      ctx.save();
      for (const f of liveForming) {
        const pts = [f.points.X, f.points.A, f.points.B, ...(f.points.C ? [f.points.C] : [])];
        const coords = pts.map((point) => ({ x: xOfA(point.index), y: yOf(point.price) }));
        const lastPt = coords[coords.length - 1];
        if (lastPt.x == null || lastPt.y == null) continue;
        const color = f.direction === 'bull' ? '#34d399' : '#fb7185';
        ctx.beginPath();
        coords.forEach((point, index) => {
          if (point.x == null || point.y == null) return;
          if (index === 0) ctx.moveTo(point.x, point.y);
          else ctx.lineTo(point.x, point.y);
        });
        ctx.strokeStyle = 'rgba(167,139,250,.95)';
        ctx.lineWidth = 1.6;
        ctx.setLineDash([6, 4]);
        ctx.stroke();
        ctx.setLineDash([]);
        const showFuture = showPastHits;
        const lastIdxA = pts[pts.length - 1].index;
        const prevIdxA = pts.length > 1 ? pts[pts.length - 2].index : lastIdxA - 10;
        const projIdxA = lastIdxA + Math.max(10, lastIdxA - prevIdxA);
        let futureX = Math.min(w - axisWidth - 6, (lastPt.x as number) + 56);
        try {
          const lx = (ts as any).logicalToCoordinate?.(projIdxA + analysisOffset) ?? null;
          if (lx != null && Number.isFinite(lx)) futureX = Math.min(w - axisWidth - 6, lx as number);
        } catch { /* keep pixel fallback */ }
        const dY = yOf(f.projectedD);
        const zoneTop = yOf(f.prz.high);
        const zoneBot = yOf(f.prz.low);
        const tpY = yOf(f.tp1);
        const slY = yOf(f.sl);
        if (showFuture && zoneTop != null && zoneBot != null) {
          const zoneH = Math.max(3, Math.abs(zoneBot - zoneTop));
          ctx.fillStyle = f.direction === 'bull' ? 'rgba(52,211,153,.12)' : 'rgba(251,113,133,.12)';
          ctx.fillRect(futureX - 30, Math.min(zoneTop, zoneBot), 60, zoneH);
          ctx.save();
          ctx.setLineDash([4, 3]);
          ctx.strokeStyle = f.direction === 'bull' ? 'rgba(52,211,153,.9)' : 'rgba(251,113,133,.9)';
          ctx.lineWidth = 1;
          ctx.strokeRect(futureX - 30, Math.min(zoneTop, zoneBot), 60, zoneH);
          ctx.setLineDash([]);
          ctx.fillStyle = f.direction === 'bull' ? '#34d399' : '#fb7185';
          ctx.font = 'bold 7px Tahoma'; ctx.textAlign = 'center';
          ctx.fillText('REVERSAL ZONE', futureX, Math.min(zoneTop, zoneBot) - 3);
          ctx.textAlign = 'left';
          ctx.restore();
        }
        ctx.beginPath();
        if (showFuture && dY != null) {
          ctx.moveTo(lastPt.x as number, lastPt.y as number);
          ctx.lineTo(futureX, dY);
          if (tpY != null) ctx.lineTo(w - axisWidth - 4, tpY);
        }
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.3;
        ctx.setLineDash([5, 4]);
        ctx.stroke();
        ctx.setLineDash([]);
        if (showFuture && slY != null && slY >= 0 && slY <= h) {
          ctx.beginPath();
          ctx.moveTo(futureX - 30, slY);
          ctx.lineTo(w - axisWidth, slY);
          ctx.strokeStyle = 'rgba(251,113,133,.75)';
          ctx.lineWidth = 1;
          ctx.setLineDash([4, 4]);
          ctx.stroke();
          ctx.setLineDash([]);
        }
        if (showFuture && dY != null) {
          badges.push({
            id: `forming-${f.id}`,
            text: `${f.direction === 'bull' ? '▲' : '▼'} ${f.name} ${f.stage} توقع${f.prob != null ? ` ${Math.round(f.prob)}%` : ''} · هدف $${fmt(f.tp1, unit)}`,
            color,
            y: dY,
            x: futureX,
            anchor: 'left',
            priority: 13,
            info: {
              source: `${f.name} ${f.stage} forecast`,
              price: f.projectedD,
              time: bars[f.points.B.index]?.t || '',
              detail: `${f.direction} · fit ${f.score}% · TP1 $${fmt(f.tp1, unit)} · SL $${fmt(f.sl, unit)}`,
            },
          });
        }
      }
      ctx.restore();
    }

    // Premium/Discount zones from the last dealing range (SMC standard).
    if (layers.structure && smc.swings.length >= 2) {
      const lastH = [...smc.swings].reverse().find((s) => s.type === 'high');
      const lastL = [...smc.swings].reverse().find((s) => s.type === 'low');
      if (lastH && lastL && lastH.price > lastL.price) {
        const eq = (lastH.price + lastL.price) / 2;
        const yH = yOf(lastH.price); const yL = yOf(lastL.price); const yE = yOf(eq);
        if (yH != null && yL != null && yE != null) {
          ctx.save();
          ctx.fillStyle = 'rgba(251,113,133,.05)';
          ctx.fillRect(0, Math.min(yH, yE), w - axisWidth, Math.max(1, Math.abs(yE - yH)));
          ctx.fillStyle = 'rgba(52,211,153,.05)';
          ctx.fillRect(0, Math.min(yE, yL), w - axisWidth, Math.max(1, Math.abs(yL - yE)));
          ctx.setLineDash([2, 4]);
          ctx.strokeStyle = 'rgba(226,232,240,.45)';
          ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(0, yE); ctx.lineTo(w - axisWidth, yE); ctx.stroke();
          ctx.setLineDash([]);
          ctx.font = '9px Tahoma, Arial'; ctx.textAlign = 'left';
          ctx.fillStyle = 'rgba(251,113,133,.85)'; ctx.fillText('Premium', 8, Math.min(yH, yE) + 11);
          ctx.fillStyle = 'rgba(52,211,153,.85)'; ctx.fillText('Discount', 8, Math.max(yE, yL) - 4);
          ctx.fillStyle = 'rgba(226,232,240,.75)'; ctx.fillText('EQ 50%', 8, yE - 4);
          ctx.restore();
        }
      }
    }

    // Auto trendlines from the last two confirmed swings (Price Action layer).
    if (layers.strength && smc.swings.length >= 4) {
      const trendFrom = (pair: Array<{ index: number; price: number }>) => {
        if (pair.length < 2) return;
        const [a, b] = pair;
        const x1 = xOfA(a.index); const x2 = xOfA(b.index);
        if (x1 == null || x2 == null || x2 <= x1) return;
        const slope = (b.price - a.price) / Math.max(1, b.index - a.index);
        const idxRightA = b.index + Math.max(20, (to - (b.index + analysisOffset)) * 0.6);
        const y2 = yOf(b.price + slope * (idxRightA - b.index));
        const y1 = yOf(a.price);
        if (y1 == null || y2 == null) return;
        ctx.save();
        ctx.setLineDash([6, 4]);
        ctx.strokeStyle = 'rgba(245,192,66,.75)';
        ctx.lineWidth = 1.3;
        ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(w - axisWidth, y2); ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      };
      const hs = smc.swings.filter((s) => s.type === 'high').slice(-2);
      const ls = smc.swings.filter((s) => s.type === 'low').slice(-2);
      if (hs.length === 2) trendFrom(hs);
      if (ls.length === 2) trendFrom(ls);
    }

    if (layers.liquidity) {
      ctx.save();
      for (const pool of drawLiquidity.pools) {
        const top = yOf(pool.top);
        const bottom = yOf(pool.bottom);
        const priceY = yOf(pool.price);
        if (top == null || bottom == null || priceY == null) continue;
        const color = pool.side === 'BSL' ? '#3b82f6' : '#ef4444';
        ctx.fillStyle = pool.side === 'BSL' ? 'rgba(59,130,246,.10)' : 'rgba(239,68,68,.10)';
        ctx.fillRect(0, Math.min(top, bottom), w - axisWidth, Math.max(1, Math.abs(bottom - top)));
        ctx.beginPath();
        ctx.moveTo(0, priceY);
        ctx.lineTo(w - axisWidth, priceY);
        ctx.strokeStyle = color;
        ctx.lineWidth = 1;
        ctx.setLineDash([4, 4]);
        ctx.stroke();
        ctx.setLineDash([]);
        const lastIndex = pool.indices[pool.indices.length - 1];
        badges.push({
          id: `liquidity-${pool.id}`,
          text: `${pool.side === 'BSL' ? 'BSL سيولة شرائية' : 'SSL سيولة بيعية'} $${fmt(pool.price, unit)}`,
          color,
          y: priceY,
          x: lastIndex != null && lastIndex < bars.length ? xOf(lastIndex) ?? undefined : undefined,
          anchor: 'left',
          priority: 7,
          info: {
            source: `${pool.side} pool`,
            price: pool.price,
            time: lastIndex != null ? bars[lastIndex]?.t || pool.time : pool.time || last?.t || '',
            detail: `${pool.source} · strength ${pool.strength.toFixed(1)}`,
          },
        });
      }
      for (const level of drawLiquidity.ironclad) {
        const y = yOf(level.price);
        if (y == null || y < 0 || y > h) continue;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w - axisWidth, y);
        ctx.strokeStyle = level.type === 'SUPPORT' ? 'rgba(250,204,21,.85)' : 'rgba(250,204,21,.65)';
        ctx.lineWidth = 2.4;
        ctx.setLineDash([9, 5]);
        ctx.stroke();
        ctx.setLineDash([]);
        badges.push({
          id: `ironclad-${level.id}`,
          text: `${level.type === 'SUPPORT' ? 'دعم قوي' : 'مقاومة قوية'} $${fmt(level.price, unit)} · Ironclad`,
          color: '#FACC15',
          y,
          anchor: 'left',
          priority: 8,
          info: {
            source: `Ironclad ${level.type}`,
            price: level.price,
            time: level.time || last?.t || '',
            detail: `${level.touches} touches · ${level.sources.join(', ')}`,
          },
        });
      }
      ctx.restore();
    }

    if (demoPositions.length) {
      ctx.save();
      for (const pos of demoPositions) {
        const draft = demoDraftsRef.current[pos.id] || {};
        const slPrice = draft.sl ?? pos.sl;
        const tpPrice = draft.tp1 ?? pos.tp1;
        const entryY = yOf(pos.entry);
        const slY = yOf(slPrice);
        const tpY = yOf(tpPrice);
        const line = (y: number | null, color: string) => {
          if (y == null || y < 0 || y > h) return;
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(w - axisWidth, y);
          ctx.strokeStyle = color;
          ctx.lineWidth = 1.6;
          ctx.setLineDash([8, 5]);
          ctx.stroke();
          ctx.setLineDash([]);
        };
        line(tpY, 'rgba(52,211,153,.9)');
        line(slY, 'rgba(251,146,60,.9)');
        line(entryY, pos.side === 'buy' ? 'rgba(52,211,153,.95)' : 'rgba(251,113,133,.95)');
        const entryIdx = pos.entryTs > 0 ? cleanBars.findIndex((b) => b.ts >= pos.entryTs) : -1;
        const vx = entryIdx >= 0 ? xOf(entryIdx) : null;
        if (vx != null && entryY != null && slY != null && tpY != null) {
          ctx.beginPath();
          ctx.moveTo(vx, Math.min(entryY, slY, tpY));
          ctx.lineTo(vx, Math.max(entryY, slY, tpY));
          ctx.strokeStyle = 'rgba(148,163,184,.7)';
          ctx.lineWidth = 1;
          ctx.setLineDash([]);
          ctx.stroke();
          for (const py of [entryY, slY, tpY]) {
            ctx.beginPath();
            ctx.arc(vx, py, 3, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(226,232,240,.9)';
            ctx.fill();
          }
        }
      }
      ctx.restore();
    }

    if (layers.manipulation) {
      ctx.save();
      ctx.font = 'bold 13px Tahoma, Arial';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      let drawnManipulations = 0;
      for (const event of liquidityData.manipulations) {
        if (event.index < from || event.index > to || event.index >= bars.length) continue;
        const x = xOf(event.index);
        const y = yOf(event.price);
        if (x == null || y == null || !inView(x)) continue;
        drawnManipulations++;
        const fake = event.type === 'MANIPULATION';
        const color = fake ? '#fb7185' : '#34d399';
        ctx.fillStyle = color;
        ctx.fillText(event.direction === 'bull' ? '▲' : '▼', x, y);
        badges.push({
          id: `manipulation-${event.id}`,
          text: `${fake ? '⚠️ FAKEOUT' : '✅ BREAKOUT'} $${fmt(event.price, unit)}`,
          color,
          y,
          x,
          anchor: 'left',
          priority: 11,
          info: {
            source: `${event.trap} · ${event.type}`,
            price: event.price,
            time: bars[event.index]?.t || event.time || '',
            detail: event.detail,
          },
        });
      }
      if (drawnManipulations === 0) {
        ctx.save();
        ctx.font = '10px Tahoma, Arial'; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
        ctx.fillStyle = 'rgba(148,163,184,.9)';
        ctx.fillText(arUI ? 'التلاعب: لا أحداث في النطاق الحالي — حرّك الشارت' : 'Manipulation: no events in current view — pan the chart', 8, 36);
        ctx.restore();
      }
      ctx.restore();
    }

    if (autoScan?.signals?.length) {
      const lastPrice = displayBars[displayBars.length - 1]?.c ?? last?.c ?? 0;
      const sameSymbol = autoScan.signals.filter((signal) => signal.symbol === symbol);
      // Hide stale scan signals far from the live chart price (old AI LINK pills).
      const relevant = (sameSymbol.length ? sameSymbol : autoScan.signals)
        .filter((signal) => lastPrice > 0 && Math.abs(signal.price - lastPrice) / lastPrice <= 0.05)
        .sort((a, b) => b.probability - a.probability)
        .slice(0, 3);
      const signals = relevant;
      const lastX = xOf(displayBars.length - 1) ?? w - axisWidth - 120;
      const gap = Math.max(40, (w - axisWidth - lastX) * 0.8);
      const lastPriceY = yOf(lastPrice);
      const goldGradient = ctx.createLinearGradient(Math.max(0, lastX), 0, Math.max(0, w - axisWidth), 0);
      goldGradient.addColorStop(0, 'rgba(250,204,21,.95)');
      goldGradient.addColorStop(1, 'rgba(56,189,248,.9)');
      ctx.save();
      for (let idx = 0; idx < signals.length; idx++) {
        const signal = signals[idx];
        const x = lastX + gap * (0.12 + idx * 0.11);
        const y = yOf(signal.price);
        if (!Number.isFinite(x) || y == null || !Number.isFinite(y) || y < 18 || y > h - 18) continue;

        if (lastPriceY != null && Number.isFinite(lastPriceY)) {
          ctx.beginPath();
          ctx.moveTo(lastX, lastPriceY);
          ctx.lineTo(x, y);
          ctx.strokeStyle = 'rgba(250,204,21,.42)';
          ctx.lineWidth = 1;
          ctx.setLineDash([3, 5]);
          ctx.stroke();
          ctx.setLineDash([]);
        }

        ctx.save();
        ctx.shadowColor = 'rgba(34,211,238,.9)';
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(x, y, 11, 0, Math.PI * 2);
        ctx.strokeStyle = goldGradient;
        ctx.lineWidth = 1.6;
        ctx.setLineDash([5, 4]);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.shadowColor = 'rgba(56,189,248,.95)';
        ctx.shadowBlur = 7;
        ctx.beginPath();
        ctx.arc(x, y, 6, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(56,189,248,.95)';
        ctx.lineWidth = 1.2;
        ctx.setLineDash([3, 3]);
        ctx.stroke();
        ctx.restore();
        ctx.setLineDash([]);
        ringsDrawn++;

        badges.push({
          id: `auto-scan-${signal.id}`,
          text: `AI LINK ${signal.probability}% $${fmt(signal.price, unit)}`,
          color: '#FACC15',
          y,
          x,
          anchor: 'left',
          priority: 13,
          info: {
            source: `Auto-Scan ${signal.school}`,
            price: signal.price,
            time: signal.timeWindow,
            detail: signal.label,
          },
        });
      }
      ctx.restore();
    }

    if (cfg.projectionYears > 0) {
      const lastX = xOf(bars.length - 1);
      if (lastX != null) {
        let spacing = 7;
        try { spacing = ts.options().barSpacing || 7; } catch { spacing = 7; }
        const startX = lastX + spacing;
        const endX = Math.min(w + 40, startX + spacing * cfg.projectionYears * 252);
        ctx.fillStyle = 'rgba(240,185,48,.035)';
        ctx.fillRect(startX, 0, endX - startX, h);
        ctx.strokeStyle = 'rgba(240,185,48,.18)';
        ctx.strokeRect(startX, 0, endX - startX, h);
      }
    }

    if (target && Number.isFinite(target.price) && target.price > 0) {
      const targetY = yOf(target.price);
      if (targetY != null && targetY > 4 && targetY < h - 4) {
        const label = `🎯 ${target.symbol} ${target.frame}`;
        ctx.save();
        ctx.fillStyle = 'rgba(250,204,21,.08)';
        ctx.fillRect(0, targetY - 10, Math.max(0, w - axisWidth), 20);
        ctx.beginPath();
        ctx.moveTo(6, targetY);
        ctx.lineTo(w - axisWidth - 6, targetY);
        ctx.strokeStyle = '#FACC15';
        ctx.lineWidth = 2;
        ctx.shadowColor = 'rgba(250,204,21,.9)';
        ctx.shadowBlur = 12;
        ctx.stroke();
        ctx.setLineDash([5, 4]);
        ctx.beginPath();
        ctx.moveTo(6, targetY - 7);
        ctx.lineTo(w - axisWidth - 6, targetY - 7);
        ctx.moveTo(6, targetY + 7);
        ctx.lineTo(w - axisWidth - 6, targetY + 7);
        ctx.strokeStyle = 'rgba(254,240,138,.55)';
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.font = 'bold 11px Tahoma, Arial';
        ctx.textAlign = 'left';
        const labelW = ctx.measureText(label).width + 14;
        const labelX = Math.max(6, w - axisWidth - labelW - 8);
        ctx.fillStyle = 'rgba(7,10,22,.94)';
        ctx.fillRect(labelX, Math.max(2, targetY - 22), labelW, 17);
        ctx.fillStyle = '#FDE68A';
        ctx.fillText(label, labelX + 7, Math.max(2, targetY - 22) + 12);
        ctx.restore();
      }
    }

    let confluenceCount = 0;
    if (layers.gpl && layers.orderBlocks) {
      const smcPrices: number[] = [];
      for (const ob of activeObs) smcPrices.push((ob.top + ob.bottom) / 2);
      if (layers.fvg) for (const gap of activeFvgs) smcPrices.push((gap.top + gap.bottom) / 2);
      const gplPrices = aspectLines.map((line) => line.price);
      const sq9Prices = renderSq9Pivots.flatMap((p) => sq9Levels(p.price, gannCfg).map((level) => level.price));
      const confluenceSeen = new Set<string>();
      for (let i = 0; i < smcPrices.length; i++) {
        const price = smcPrices[i];
        if (!Number.isFinite(price) || price <= 0) continue;
        const key = price.toFixed(4);
        if (confluenceSeen.has(key)) continue;
        confluenceSeen.add(key);
        const tolerance = Math.abs(price) * 0.003;
        const hasGpl = gplPrices.some((v) => Math.abs(v - price) <= tolerance);
        const hasSq9 = sq9Prices.some((v) => Math.abs(v - price) <= tolerance);
        if (!hasGpl || !hasSq9) continue;
        badges.push({
          id: `confluence-${i}`,
          text: `★ Gann Confluence $${fmt(price, unit)}`,
          color: '#FACC15',
          y: yOf(price) ?? -999,
          priority: 12,
          info: { source: '★ Gann Confluence', price, time: last?.t || '', detail: 'Gann + SMC confluence' },
        });
        confluenceCount++;
      }
    }

    const lastY = yOf(bars[bars.length - 1].c);
    if (countdownRef.current) {
      countdownRef.current.style.top = `${Math.max(4, Math.min(h - 28, (lastY ?? 8) + 6))}px`;
    }

    const root = canvas.parentElement;

    // Optional indicator overlays (library toggles): EMA cross, VWMA, VWAP,
    // SE bands, Williams fractals, visible-range volume profile.
    const drawIndLine = (vals: number[], color: string, width = 1.4, dash: number[] = []) => {
      if (!vals.length) return;
      ctx.save();
      ctx.strokeStyle = color; ctx.lineWidth = width; ctx.setLineDash(dash);
      ctx.beginPath();
      let started = false;
      for (let i = 0; i < vals.length; i++) {
        const v = vals[i];
        if (!Number.isFinite(v)) { started = false; continue; }
        const x = xOfA(i); const y = yOf(v);
        if (x == null || y == null) { started = false; continue; }
        if (!started) { ctx.moveTo(x, y); started = true; } else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    };
    if (indLayers?.emaCross) {
      drawIndLine(indEmaFast, 'rgba(56,189,248,.9)');
      drawIndLine(indEmaSlow, 'rgba(251,191,36,.9)');
      ctx.save();
      ctx.fillStyle = '#FDE68A';
      for (let i = 1; i < indEmaFast.length; i++) {
        if (!Number.isFinite(indEmaFast[i]) || !Number.isFinite(indEmaSlow[i])) continue;
        const crossed = (indEmaFast[i - 1] <= indEmaSlow[i - 1] && indEmaFast[i] > indEmaSlow[i])
          || (indEmaFast[i - 1] >= indEmaSlow[i - 1] && indEmaFast[i] < indEmaSlow[i]);
        if (!crossed) continue;
        const x = xOfA(i); const y = yOf(analysisDisplayBars[i]?.c ?? NaN);
        if (x == null || y == null) continue;
        ctx.beginPath(); ctx.arc(x, y, 2.5, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }
    if (indLayers?.vwma) drawIndLine(indVwma, 'rgba(45,212,191,.9)', 1.3, [6, 4]);
    if (indLayers?.vwap) drawIndLine(indVwap, 'rgba(250,204,21,.95)', 1.6);
    if (indLayers?.seb && indSeb.upper.length) {
      ctx.save();
      ctx.beginPath();
      let started = false;
      for (let i = 0; i < indSeb.upper.length; i++) {
        const x = xOfA(i); const y = yOf(indSeb.upper[i]);
        if (x == null || y == null || !Number.isFinite(indSeb.upper[i])) { started = false; continue; }
        if (!started) { ctx.moveTo(x, y); started = true; } else ctx.lineTo(x, y);
      }
      for (let i = indSeb.lower.length - 1; i >= 0; i--) {
        const x = xOfA(i); const y = yOf(indSeb.lower[i]);
        if (x == null || y == null || !Number.isFinite(indSeb.lower[i])) continue;
        ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fillStyle = 'rgba(167,139,250,.07)';
      ctx.fill();
      ctx.restore();
      drawIndLine(indSeb.upper, 'rgba(167,139,250,.8)', 1.2, [5, 4]);
      drawIndLine(indSeb.lower, 'rgba(167,139,250,.8)', 1.2, [5, 4]);
      drawIndLine(indSeb.mid, 'rgba(226,232,240,.5)', 1.2, [2, 3]);
    }
    if (indLayers?.fractal) {
      ctx.save();
      for (const sw of smc.swings) {
        const x = xOfA(sw.index); const y = yOf(sw.price);
        if (x == null || y == null || !inView(x)) continue;
        ctx.fillStyle = sw.type === 'high' ? '#FDE68A' : '#93C5FD';
        ctx.beginPath();
        if (sw.type === 'high') { ctx.moveTo(x, y - 6); ctx.lineTo(x - 4, y + 2); ctx.lineTo(x + 4, y + 2); }
        else { ctx.moveTo(x, y + 6); ctx.lineTo(x - 4, y - 2); ctx.lineTo(x + 4, y - 2); }
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }
    if (indLayers?.vrProfile) {
      const vf = Math.max(0, Math.floor(visibleRef.current?.from ?? 0));
      const vt = Math.min(bars.length - 1, Math.ceil(visibleRef.current?.to ?? bars.length - 1));
      if (vt > vf + 5) {
        let mn = Infinity; let mx = -Infinity;
        for (let i = vf; i <= vt; i++) { mn = Math.min(mn, bars[i].l); mx = Math.max(mx, bars[i].h); }
        if (Number.isFinite(mn) && Number.isFinite(mx) && mx > mn) {
          const rowsN = 24;
          const rowH = (mx - mn) / rowsN;
          const vols = new Array<number>(rowsN).fill(0);
          for (let i = vf; i <= vt; i++) {
            const v = Number.isFinite(bars[i].v) ? bars[i].v : 0;
            const midP = (bars[i].h + bars[i].l) / 2;
            const r = Math.min(rowsN - 1, Math.max(0, Math.floor((midP - mn) / rowH)));
            vols[r] += v;
          }
          const maxV = Math.max(...vols, 1);
          const pocR = vols.indexOf(maxV);
          ctx.save();
          for (let r = 0; r < rowsN; r++) {
            const p0 = mn + r * rowH; const p1 = p0 + rowH;
            const yT = yOf(p1); const yB = yOf(p0);
            if (yT == null || yB == null) continue;
            const bw = (vols[r] / maxV) * Math.max(30, (w - axisWidth) * 0.22);
            ctx.fillStyle = r === pocR ? 'rgba(245,192,66,.35)' : 'rgba(96,165,250,.20)';
            ctx.fillRect(6, yT, bw, Math.max(1, yB - yT - 1));
          }
          const pocY = yOf(mn + (pocR + 0.5) * rowH);
          if (pocY != null) {
            ctx.fillStyle = '#FDE68A'; ctx.font = '9px Tahoma, Arial'; ctx.textAlign = 'left';
            ctx.fillText(`VR POC $${fmt(mn + (pocR + 0.5) * rowH, unit)}`, 8, pocY - 4);
          }
          ctx.restore();
        }
      }
    }

    // Indicator panes stacked at the canvas bottom: RSI (if on) above MACD
    // (if on). Each pane: max(64, 17% h). Series are indexed in the analysis
    // snapshot's space (which lags the display bars), so every index goes
    // through xOfA and each pane owns its scale inside the axis column.
    root?.setAttribute('data-divergences', String(showDivergence ? divergences.length : 0));
    let indTop = h - timeAxisH - indPaneH * indPanes.length;
    root?.setAttribute('data-indicator-panes', indPanes.join(','));
    for (const pane of indPanes) {
      const top = indTop;
      indTop += indPaneH;
      const aStart = Math.max(0, from - analysisOffset);
      ctx.fillStyle = 'rgba(7,10,22,.82)';
      ctx.fillRect(0, top, w, indPaneH);
      ctx.strokeStyle = 'rgba(250,204,21,.25)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, top + 0.5);
      ctx.lineTo(w, top + 0.5);
      ctx.stroke();
      // The main price scale ends where the panes begin: mask its labels in the
      // axis column and print this pane's own small scale instead (owner).
      const maskH = Math.max(0, Math.min(indPaneH, h - timeAxisH - top));
      if (maskH > 0) {
        ctx.fillStyle = '#070a16';
        ctx.fillRect(w - axisWidth, top, axisWidth, maskH);
        ctx.strokeStyle = 'rgba(32,42,74,.9)';
        ctx.beginPath();
        ctx.moveTo(w - axisWidth + 0.5, top);
        ctx.lineTo(w - axisWidth + 0.5, top + maskH);
        ctx.stroke();
      }
      const axisTick = (y: number, text: string, color = 'rgba(148,163,184,.75)') => {
        if (!Number.isFinite(y) || y < top + 6 || y > top + maskH - 3) return;
        ctx.fillStyle = color;
        ctx.font = '9px Tahoma, Arial';
        ctx.textAlign = 'right';
        ctx.textBaseline = 'middle';
        ctx.fillText(text, w - 4, y);
      };
      if (pane === 'cvd') {
        let start = aStart;
        let end = Math.min(to - analysisOffset, cvdSeries.length - 1);
        if (end < start) { end = cvdSeries.length - 1; start = Math.max(0, end - 499); }
        const stride = Math.max(1, Math.ceil(Math.max(1, end - start + 1) / 500));
        let mn = Infinity; let mx = -Infinity;
        for (let i = start; i <= end; i += stride) { const v = cvdSeries[i]; if (Number.isFinite(v)) { mn = Math.min(mn, v); mx = Math.max(mx, v); } }
        if (!Number.isFinite(mn) || !Number.isFinite(mx) || mx <= mn) { mn = -1; mx = 1; }
        const yForCvd = (v: number) => top + indPaneH - 6 - ((Math.max(mn, Math.min(mx, v)) - mn) / (mx - mn)) * (indPaneH - 12);
        ctx.beginPath();
        let started = false;
        for (let i = start; i <= end; i += stride) {
          const x = xOfA(i);
          const value = cvdSeries[i];
          if (x == null || !inView(x) || !Number.isFinite(value)) { started = false; continue; }
          const y = yForCvd(value);
          if (!started) { ctx.moveTo(x, y); started = true; } else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = 'rgba(245,197,66,.95)';
        ctx.lineWidth = 1.6;
        ctx.stroke();
        ctx.fillStyle = 'rgba(253,230,138,.85)';
        ctx.font = '10px sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(arUI ? 'الدلتا التراكمية CVD' : 'Cumulative Delta (CVD)', 8, top + 12);
        axisTick(yForCvd(mx), fmt(mx, unit), 'rgba(253,230,138,.7)');
        axisTick(yForCvd(mn), fmt(mn, unit), 'rgba(253,230,138,.45)');
      } else if (pane === 'rsi' || pane === 'divergence') {
        let start = aStart;
        let end = Math.min(to - analysisOffset, rsiSeries.length - 1);
        if (end < start) { end = rsiSeries.length - 1; start = Math.max(0, end - 499); }
        const stride = Math.max(1, Math.ceil(Math.max(1, end - start + 1) / 500));
        const yForRsi = (v: number) => top + indPaneH - 6 - (Math.max(0, Math.min(100, v)) / 100) * (indPaneH - 12);
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = 'rgba(239,83,80,.5)';
        ctx.beginPath(); ctx.moveTo(0, yForRsi(gannCfg.rsiOverbought)); ctx.lineTo(w - axisWidth, yForRsi(gannCfg.rsiOverbought)); ctx.stroke();
        ctx.strokeStyle = 'rgba(52,211,153,.5)';
        ctx.beginPath(); ctx.moveTo(0, yForRsi(gannCfg.rsiOversold)); ctx.lineTo(w - axisWidth, yForRsi(gannCfg.rsiOversold)); ctx.stroke();
        ctx.setLineDash([]);
        ctx.beginPath();
        let started = false;
        for (let i = start; i <= end; i += stride) {
          const x = xOfA(i);
          const value = rsiSeries[i];
          if (x == null || !inView(x) || !Number.isFinite(value)) { started = false; continue; }
          const y = yForRsi(value);
          if (!started) { ctx.moveTo(x, y); started = true; } else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = 'rgba(192,132,252,.9)';
        ctx.lineWidth = 1.4;
        ctx.stroke();
        ctx.fillStyle = 'rgba(216,180,254,.75)';
        ctx.font = '10px sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(pane === 'divergence' ? `Divergence · RSI ${gannCfg.rsiPeriod}` : `RSI ${gannCfg.rsiPeriod}`, 8, top + 12);
        axisTick(yForRsi(gannCfg.rsiOverbought), String(gannCfg.rsiOverbought), 'rgba(239,83,80,.7)');
        axisTick(yForRsi(50), '50');
        axisTick(yForRsi(gannCfg.rsiOversold), String(gannCfg.rsiOversold), 'rgba(52,211,153,.7)');
        if (pane === 'divergence') {
          for (const d of divergences) {
            const dx1 = xOfA(d.i1); const dx2 = xOfA(d.i2);
            if (dx1 == null || dx2 == null) continue;
            ctx.setLineDash([4, 3]);
            ctx.strokeStyle = d.kind === 'bearish' ? 'rgba(251,113,133,.95)' : 'rgba(52,211,153,.95)';
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.moveTo(dx1, yForRsi(d.o1));
            ctx.lineTo(dx2, yForRsi(d.o2));
            ctx.stroke();
            ctx.setLineDash([]);
            for (const [px, py] of [[dx1, yForRsi(d.o1)], [dx2, yForRsi(d.o2)]] as Array<[number, number]>) {
              ctx.beginPath(); ctx.arc(px, py, 2.5, 0, Math.PI * 2);
              ctx.fillStyle = d.kind === 'bearish' ? '#fb7185' : '#34d399'; ctx.fill();
            }
          }
        }
      } else if (pane === 'stoch' || pane === 'adx') {
        const vals = pane === 'stoch' ? indStochRsi : indAdx.adx;
        let start = aStart;
        let end = Math.min(to - analysisOffset, vals.length - 1);
        if (end < start) { end = vals.length - 1; start = Math.max(0, end - 499); }
        const stride = Math.max(1, Math.ceil(Math.max(1, end - start + 1) / 500));
        const yFor = (v: number) => top + indPaneH - 6 - (Math.max(0, Math.min(100, v)) / 100) * (indPaneH - 12);
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = 'rgba(226,232,240,.35)';
        ctx.beginPath(); ctx.moveTo(0, yFor(80)); ctx.lineTo(w - axisWidth, yFor(80)); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, yFor(20)); ctx.lineTo(w - axisWidth, yFor(20)); ctx.stroke();
        ctx.setLineDash([]);
        const drawLine = (arr: number[], color: string) => {
          ctx.beginPath();
          let started = false;
          for (let i = start; i <= end; i += stride) {
            const x = xOfA(i);
            const value = arr[i];
            if (x == null || !inView(x) || !Number.isFinite(value)) { started = false; continue; }
            const y = yFor(value);
            if (!started) { ctx.moveTo(x, y); started = true; } else ctx.lineTo(x, y);
          }
          ctx.strokeStyle = color;
          ctx.lineWidth = 1.4;
          ctx.stroke();
        };
        if (pane === 'stoch') {
          drawLine(indStochRsi, 'rgba(56,189,248,.95)');
          ctx.fillStyle = 'rgba(125,211,252,.8)';
          ctx.font = '10px sans-serif'; ctx.textAlign = 'left';
          ctx.fillText('Stochastic RSI', 8, top + 12);
          axisTick(yFor(80), '80'); axisTick(yFor(50), '50'); axisTick(yFor(20), '20');
        } else {
          drawLine(indAdx.plusDI, 'rgba(52,211,153,.95)');
          drawLine(indAdx.minusDI, 'rgba(251,113,133,.95)');
          drawLine(indAdx.adx, 'rgba(226,232,240,.95)');
          ctx.fillStyle = 'rgba(226,232,240,.85)';
          ctx.font = '10px sans-serif'; ctx.textAlign = 'left';
          ctx.fillText('ADX · +DI/-DI', 8, top + 12);
          axisTick(yFor(100), '100'); axisTick(yFor(50), '50'); axisTick(yFor(0), '0');
        }
      } else {
        let start = aStart;
        let end = Math.min(to - analysisOffset, macd.histogram.length - 1);
        if (end < start) { end = macd.histogram.length - 1; start = Math.max(0, end - 499); }
        const stride = Math.max(1, Math.ceil(Math.max(1, end - start + 1) / 500));
        let maxAbs = 0;
        for (let i = start; i <= end; i += stride) {
          for (const value of [macd.histogram[i], macd.macd[i], macd.signal[i]]) {
            if (Number.isFinite(value)) maxAbs = Math.max(maxAbs, Math.abs(value));
          }
        }
        if (!maxAbs) maxAbs = 1;
        const center = top + indPaneH / 2;
        const scale = (indPaneH / 2 - 8) / maxAbs;
        let barSpacing = 7;
        try { barSpacing = ts.options().barSpacing || 7; } catch { barSpacing = 7; }
        const barW = Math.max(2, barSpacing * 0.6);
        let count = 0;
        for (let i = start; i <= end; i += stride) {
          const x = xOfA(i);
          const value = macd.histogram[i];
          if (x == null || !inView(x) || !Number.isFinite(value)) continue;
          const y = center - value * scale;
          ctx.fillStyle = value >= 0 ? 'rgba(38,166,154,.7)' : 'rgba(239,83,80,.7)';
          ctx.fillRect(x - barW / 2, Math.min(center, y), barW, Math.abs(y - center));
          count++;
        }
        ctx.beginPath();
        let started = false;
        for (let i = start; i <= end; i += stride) {
          const x = xOfA(i);
          const value = macd.signal[i];
          if (x == null || !inView(x) || !Number.isFinite(value)) { started = false; continue; }
          const y = center - value * scale;
          if (!started) { ctx.moveTo(x, y); started = true; } else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = 'rgba(250,204,21,.8)';
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.fillStyle = 'rgba(250,204,21,.6)';
        ctx.font = '10px sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(`MACD ${gannCfg.macdFast} ${gannCfg.macdSlow} ${gannCfg.macdSignal}`, 8, top + 12);
        axisTick(center - maxAbs * scale, `+${fmt(maxAbs, unit)}`, 'rgba(148,163,184,.6)');
        axisTick(center, '0', 'rgba(148,163,184,.85)');
        axisTick(center + maxAbs * scale, `-${fmt(maxAbs, unit)}`, 'rgba(148,163,184,.6)');
        root?.setAttribute('data-macd-bars', String(count));
      }
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
    }
    if (!indPanes.includes('macd')) root?.setAttribute('data-macd-bars', '0');

    // Per-school dual trade plotting: historical ✅ HIT TP3 markers + future projection.
    let schoolPastHits = 0;
    const pastHitPlaced: Array<{ x: number; y: number; text: string; info?: BadgeItem['info'] }> = [];
    const extraHitPlaced: Array<{ x: number; y: number; text: string; info?: BadgeItem['info'] }> = [];
    let schoolFuturePills = 0;
    let schoolDecisionFlow = 0;
    if (schoolPlan) {
      const chartRight = Math.max(40, w - axisWidth - (drawingsPanelOpen ? 68 : 0));
      const lastIndex = bars.length - 1;
      const lastX = xOf(lastIndex);
      const prevX = xOf(Math.max(0, lastIndex - 1));
      const barWidth = lastX != null && prevX != null && lastX > prevX ? Math.max(6, lastX - prevX) : 8;
      const originX = lastX ?? chartRight - 40;

      const pastBadges: BadgeItem[] = [];
      if (showPastHits) {
        // Map each achieved setup to the chart by its anchor TIME (scan-series
        // indices belong to other frames), then cluster nearby hits into one
        // counter badge (✓ ×N) so zoomed-out views stay readable.
        const indexAtTime = (ts: number): number => {
          let lo = 0;
          let hi = cleanBars.length - 1;
          let best = -1;
          while (lo <= hi) {
            const mid = Math.floor((lo + hi) / 2);
            const barTs = cleanBars[mid]?.ts ?? 0;
            if (barTs === ts) return mid;
            if (barTs < ts) { best = mid; lo = mid + 1; } else { hi = mid - 1; }
          }
          return best;
        };
        const buckets = new Map<number, { count: number; x: number; y: number; latest: (typeof schoolPlan.pastSetups)[number]; latestIdx: number; setups: Array<{ idx: number; setup: (typeof schoolPlan.pastSetups)[number] }> }>();
        for (const setup of schoolPlan.pastSetups || []) {
          if (setup.targetsHit <= 0) continue;
          const idx = setup.anchorTime > 0
            ? indexAtTime(setup.anchorTime)
            : setup.frame === frame ? setup.anchorIndex : -1;
          if (idx < 0) continue;
          const x = xOf(idx);
          const y = yOf(setup.entry);
          if (x == null || y == null || !inView(x) || y < 0 || y > priceBottom) continue;
          const reachedPrice = setup.targets?.[setup.targetsHit - 1]?.price ?? setup.tp3;
          ctx.save();
          ctx.setLineDash([3, 3]);
          ctx.strokeStyle = 'rgba(52,211,153,.45)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x + barWidth * 2, yOf(reachedPrice) ?? y);
          ctx.stroke();
          ctx.restore();
          const key = Math.floor(x / 56);
          const bucket = buckets.get(key);
          if (bucket) { bucket.count += 1; bucket.latest = setup; bucket.latestIdx = idx; bucket.setups.push({ idx, setup }); }
          else buckets.set(key, { count: 1, x, y, latest: setup, latestIdx: idx, setups: [{ idx, setup }] });
          schoolPastHits++;
        }
        buckets.forEach((bucket, key) => {
          const lt = bucket.latest;
          const ltTargets = (lt.targets?.length ? lt.targets : [
            { label: 'TP1', price: lt.tp1 }, { label: 'TP2', price: lt.tp2 }, { label: 'TP3', price: lt.tp3 },
          ]).filter((t) => Number.isFinite(t.price) && t.price > 0).slice(0, 3);
          pastBadges.push({
            id: `school-hit-bucket-${key}`,
            text: bucket.count > 1 ? `✓ ×${bucket.count}` : '✓ TP',
            color: '#34d399',
            y: bucket.y,
            x: bucket.x,
            anchor: 'center',
            priority: 6,
            info: {
              source: lt.label,
              price: lt.entry,
              time: cleanBars[bucket.latestIdx]?.t || '',
              zone: 'target',
              // Concise one-line detail for cards; the long trade-by-trade list
              // lives in fullDetail behind «عرض التفاصيل» and is never sent to AI.
              detail: `${bucket.count} صفقة محققة · دخل ${fmt(lt.entry, unit)} · وقف ${fmt(lt.sl, unit)} · وصل TP${Math.max(1, lt.targetsHit)} · ${lt.rMultiple.toFixed(2)}R`,
              plan: {
                kind: 'achieved',
                school: lt.label,
                direction: lt.direction,
                entry: lt.entry,
                sl: lt.sl,
                targets: ltTargets.map((t) => ({ label: t.label, price: t.price })),
                count: bucket.count,
                hitTp: Math.max(1, lt.targetsHit),
                rMultiple: lt.rMultiple,
              },
              why: [
                `منطقة تحقق فيها ${bucket.count} صفقة سابقة لمدرسة ${lt.label}.`,
                `الدخول كان ${fmt(lt.entry, unit)} والوقف ${fmt(lt.sl, unit)}، ووصل السعر إلى TP${Math.max(1, lt.targetsHit)} (${lt.rMultiple.toFixed(2)}R).`,
                `أهداف الخطة: ${ltTargets.map((t) => `${t.label} ${fmt(t.price, unit)}`).join(' / ') || '—'}.`,
              ],
              fullDetail: `${bucket.count} achieved trade(s) here · ${lt.direction} · Entry $${fmt(lt.entry, unit)} · SL $${fmt(lt.sl, unit)} · Targets ${ltTargets.map((t) => `$${fmt(t.price, unit)}`).join(' / ') || '—'} · Hit TP${Math.max(1, lt.targetsHit)} · R ${lt.rMultiple.toFixed(2)} · Trades (${bucket.setups.length}): ${bucket.setups.map((e) => `${String(cleanBars[e.idx]?.t || '').slice(0, 10)} $${fmt(e.setup.entry, unit)} TP${Math.max(1, e.setup.targetsHit)} R${e.setup.rMultiple.toFixed(2)}`).join(' · ')}`,
            },
          });
        });
        pastBadges.forEach((b) => pillPool.push({ ...b, priority: 10 }));
      }

      const future = schoolPlan.futureSetup;
      if (future && showFutureTargets) {
        const futureLong = future.direction === 'long' || (future.direction !== 'short' && future.entry > future.sl);
        const validTargetPrice = (v: number) => Number.isFinite(v) && v > 0 && (futureLong ? v > future.entry : v < future.entry);
        const targetRows = (future.targets && future.targets.length
          ? future.targets.map((target) => ({ label: target.label, value: target.price, color: '#34d399', text: target.label }))
          : [
            { label: 'TP1', value: future.tp1, color: '#34d399', text: 'TP1' },
            { label: 'TP2', value: future.tp2, color: '#34d399', text: 'TP2' },
            { label: 'TP3', value: future.tp3, color: '#34d399', text: 'TP3' },
          ]).filter((row) => validTargetPrice(row.value)).slice(0, 3);
        const rows: { label: string; value: number; color: string; text: string }[] = [
          { label: 'Entry', value: future.entry, color: '#3b82f6', text: 'Entry' },
          { label: 'SL', value: future.sl, color: '#fb7185', text: 'SL' },
          ...targetRows,
        ];
        const futureBadges: BadgeItem[] = [];
        rows.forEach((row, index) => {
          const y = yOf(row.value);
          if (y == null || y < 0 || y > priceBottom) return;
          const x = originX < chartRight * 0.55
            ? originX + (chartRight - originX) * 0.16 * (index + 1)
            : Math.min(chartRight - 8, originX + barWidth * (2 + index * 3));
          ctx.save();
          ctx.setLineDash([6, 4]);
          ctx.strokeStyle = row.color;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(originX, y);
          ctx.lineTo(x, y);
          ctx.stroke();
          ctx.restore();
          futureBadges.push({
            id: `school-future-${row.label}`,
            text: `${row.text} ${fmt(row.value, unit)}`,
            color: row.color,
            y,
            x,
            anchor: 'center',
            priority: 12 - index,
            info: {
              source: `${schoolPlan.label} · ${future.label}`,
              price: row.value,
              time: bars[bars.length - 1]?.t || '',
              zone: 'target',
              detail: `${future.direction} · دخل ${fmt(future.entry, unit)} · وقف ${fmt(future.sl, unit)} · ${row.label} ${fmt(row.value, unit)}${future.confidence ? ` · ثقة ${Math.round(future.confidence)}%` : ''}`,
              plan: {
                kind: 'future',
                school: schoolPlan.label,
                direction: future.direction,
                entry: future.entry,
                sl: future.sl,
                targets: targetRows.map((t) => ({ label: t.label, price: t.value })),
                confidence: future.confidence,
              },
              why: [
                `هدف مستقبلي لمدرسة ${schoolPlan.label} حسب آخر إعداد.`,
                `الدخول ${fmt(future.entry, unit)} · الوقف ${fmt(future.sl, unit)} · الأهداف ${targetRows.map((t) => `${t.label} ${fmt(t.value, unit)}`).join(' / ') || '—'}.`,
                future.confidence ? `ثقة الإعداد ${Math.round(future.confidence)}%.` : '',
              ].filter(Boolean),
            },
          });
        });
        futureBadges.forEach((b) => pillPool.push(b));
        schoolFuturePills = futureBadges.length;
      }
    }

    // Confluence alerts (owner): Ironclad + sweep + strong harmonic PRZ at
    // the same price/direction. Shown only while the Sniper layer is ON.
    {
      const alerts = showPastHits && layers.harmonic
        ? detectConfluenceAlerts(harmonics.patterns, drawLiquidity.ironclad, liquidityData.manipulations)
        : [];
      canvas.parentElement?.setAttribute('data-confluence-alerts', String(alerts.length));
      for (const a of alerts) {
        const y = yOf(a.entry);
        if (y == null) continue;
        pillPool.push({
          id: `confluence-${a.patternName}-${a.direction}`,
          text: `🔥 التقاء ${a.score}% ${a.direction === 'long' ? 'شراء ▲' : 'بيع ▼'} · دخول $${fmt(a.entry, unit)} · 1:${a.rr.toFixed(1)}`,
          color: '#F5C542',
          y,
          anchor: 'center',
          priority: 18,
          info: {
            source: `Confluence · ${a.patternName}`,
            price: a.entry,
            time: bars[bars.length - 1]?.t || '',
            zone: 'target',
            detail: `${a.direction} · Ironclad $${fmt(a.ironPrice, unit)} + sweep + ${a.patternName} PRZ ${a.score}%`,
            plan: {
              kind: 'future',
              school: 'Confluence',
              direction: a.direction,
              entry: a.entry,
              sl: a.sl,
              targets: [{ label: 'TP1', price: a.tp1 }, { label: 'TP2', price: a.tp2 }],
              confidence: a.score,
            },
            why: [
              `التقاء ثلاث إشارات عند $${fmt(a.entry, unit)}: مستوى Ironclad قوي $${fmt(a.ironPrice, unit)} + سحب سيولة + منطقة انعكاس ${a.patternName} (مطابقة ${a.score}%).`,
              `الدخول $${fmt(a.entry, unit)} · الوقف $${fmt(a.sl, unit)} خلف المنطقة · الهدف الأول $${fmt(a.tp1, unit)} (عائد/مخاطرة 1:${a.rr.toFixed(1)}).`,
            ],
          },
        });
      }
    }

    // Per-school extra targets (◎ toggles): each enabled school draws its own
    // future setup (filtered TP1-TP3) so all-on never stacks unfiltered pills.
    root?.setAttribute('data-school-target-extras', String(schoolTargetExtras.length));
    if (schoolTargetExtras.length) {
      const chartRight = Math.max(40, w - axisWidth - (drawingsPanelOpen ? 68 : 0));
      const lastIndex = bars.length - 1;
      const lastX = xOf(lastIndex);
      const prevX = xOf(Math.max(0, lastIndex - 1));
      const barWidth = lastX != null && prevX != null && lastX > prevX ? Math.max(6, lastX - prevX) : 8;
      const originX = lastX ?? chartRight - 40;
      const extraBadges: BadgeItem[] = [];
      for (const { school, setup: future } of schoolTargetExtras) {
        if (!future) continue;
        const futureLong = future.direction === 'long' || (future.direction !== 'short' && future.entry > future.sl);
        const validPrice = (v: number) => Number.isFinite(v) && v > 0 && (futureLong ? v > future.entry : v < future.entry);
        const entries: Array<{ label: string; value: number; color: string }> = [
          { label: 'Entry', value: future.entry, color: '#3b82f6' },
          { label: 'SL', value: future.sl, color: '#fb7185' },
        ];
        const rawTargets = future.targets?.length
          ? future.targets.map((t: any) => ({ label: t.label, value: t.price, color: '#34d399' }))
          : [
            { label: 'TP1', value: future.tp1, color: '#34d399' },
            { label: 'TP2', value: future.tp2, color: '#34d399' },
            { label: 'TP3', value: future.tp3, color: '#34d399' },
          ];
        for (const row of rawTargets.filter((r: any) => validPrice(r.value)).slice(0, 3)) entries.push(row);
        const pathPts: Array<{ x: number; y: number }> = [];
        entries.forEach((row, index) => {
          const y = yOf(row.value);
          if (y == null || y < 0 || y > priceBottom) return;
          const x = originX < chartRight * 0.55 ? originX + (chartRight - originX) * 0.16 * (index + 1) : Math.min(chartRight - 8, originX + barWidth * (2 + index * 3));
          pathPts.push({ x, y });
          ctx.save();
          ctx.setLineDash([6, 4]);
          ctx.strokeStyle = row.color;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(originX, y);
          ctx.lineTo(x, y);
          ctx.stroke();
          ctx.restore();
          extraBadges.push({
            id: `school-extra-${school}-${row.label}`,
            text: row.label === 'TP1' ? `${row.label} ${fmt(row.value, unit)} · ${Math.round(future.confidence)}%` : `${row.label} ${fmt(row.value, unit)}`,
            color: row.color,
            y,
            x,
            anchor: 'center',
            priority: 11 - index,
            info: {
              source: `${school} · ${future.label}`,
              price: row.value,
              time: bars[bars.length - 1]?.t || '',
              zone: 'target',
              detail: `${future.direction} · دخل ${fmt(future.entry, unit)} · وقف ${fmt(future.sl, unit)} · ${row.label} ${fmt(row.value, unit)}${future.confidence ? ` · ثقة ${Math.round(future.confidence)}%` : ''}`,
              plan: {
                kind: 'extra',
                school,
                direction: future.direction,
                entry: future.entry,
                sl: future.sl,
                targets: entries.filter((r2) => r2.label !== 'Entry' && r2.label !== 'SL').slice(0, 3).map((r2) => ({ label: r2.label, price: r2.value })),
                confidence: future.confidence,
              },
              why: [
                `هدف مستقبلي لمدرسة ${school} حسب آخر إعداد.`,
                `الدخول ${fmt(future.entry, unit)} · الوقف ${fmt(future.sl, unit)} · ${row.label} ${fmt(row.value, unit)}.`,
              ],
            },
          });
        });
        // Future path: dashed polyline entry -> TP1 -> TP2 (probability in TP1 badge).
        if (pathPts.length > 1) {
          ctx.save();
          ctx.beginPath();
          ctx.moveTo(originX, pathPts[0].y);
          for (const pt of pathPts) ctx.lineTo(pt.x, pt.y);
          ctx.strokeStyle = 'rgba(250,204,21,.85)';
          ctx.lineWidth = 1.4;
          ctx.setLineDash([6, 4]);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.restore();
        }
      }
      extraBadges.forEach((b) => pillPool.push(b));
      root?.setAttribute('data-school-target-extras', String(schoolTargetExtras.length));
    }

    const signalSources = new Set<string | undefined>([
      'BOS', 'CHoCH', 'Supply OB', 'Demand OB', 'FVG', 'EQH', 'EQL', 'Strong High', 'Strong Low',
    ]);
    const signalBadges = badges.filter((badge) => signalSources.has(badge.info?.source) || String(badge.id).startsWith('manipulation-'));
    const signalSet = new Set(signalBadges);
    signalBadges.sort((a, b) => {
      if (a.x == null && b.x != null) return 1;
      if (a.x != null && b.x == null) return -1;
      return (b.x ?? 0) - (a.x ?? 0);
    });
    const keptIds = new Set(signalBadges.slice(0, 3).map((badge) => badge.id));
    const visibleBadges = badges.filter((b) => !signalSet.has(b) || keptIds.has(b.id));

    // Label budget: keep highest-priority badges, drop any within 14px vertically
    // of an already kept one so the right/left edges never stack into a column.
    const culledBadges: BadgeItem[] = [];
    for (const badge of [...visibleBadges].sort((a, b) => (b.priority ?? 0) - (a.priority ?? 0))) {
      if (culledBadges.length >= 12) break;
      if (culledBadges.some((kept) => Math.abs(kept.y - badge.y) < 14)) continue;
      culledBadges.push(badge);
    }
    culledBadges.forEach((b) => pillPool.push(b));
    // Unified badge pass: every system (main, past hits, future, extras, AI
    // path) shares ONE placement budget so pills never overlap across systems.
    const placed = placeBadges(ctx, pillPool, { width: w, height: priceBottom, axisWidth, minGapPx: 14, maxVisible: 18, display: arabicDisplayLabel, font: '10px Tahoma, Arial', pillH: 14 });
    for (const pill of placed) {
      if (!pill.id.startsWith('school-future-') || !/TP1|TP2/.test(pill.text)) continue;
      const targetX = pill.x ?? w - axisWidth - 40;
      const targetY = pill.drawnY;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(12, 16);
      ctx.bezierCurveTo(82, 26, targetX - 60, targetY - 30, targetX, targetY);
      ctx.strokeStyle = 'rgba(56,189,248,.55)';
      ctx.lineWidth = 1.4;
      ctx.shadowBlur = 12;
      ctx.shadowColor = '#38BDF8';
      ctx.stroke();
      ctx.restore();
      schoolDecisionFlow += 1;
    }
    ctx.font = '10px Tahoma, Arial';
    placedBadgesRef.current = placed.map((item, i) => {
      const pillW = Math.ceil(ctx.measureText(item.text).width) + 18;
      const baseX = typeof item.x === 'number' && Number.isFinite(item.x)
        ? item.anchor === 'center' ? item.x - pillW / 2 : item.anchor === 'right' ? item.x - pillW : item.x + 6
        : w - axisWidth - 10 - pillW;
      const drawX = Math.max(4, Math.min(w - axisWidth - 10 - pillW, baseX));
      return { x: drawX, y: placed[i].drawnY, text: placed[i].text, info: placed[i].info };
    });
    if (pastHitPlaced.length) placedBadgesRef.current = [...placedBadgesRef.current, ...pastHitPlaced];
    if (extraHitPlaced.length) placedBadgesRef.current = [...placedBadgesRef.current, ...extraHitPlaced];
    if (aiHitPlaced.length) placedBadgesRef.current = [...placedBadgesRef.current, ...aiHitPlaced];
    // Offline test hook only (never set in live production): lets touch probes
    // target real placed pills precisely.
    if (typeof window !== 'undefined' && (window as unknown as { GHANNAMO_LIVE?: boolean }).GHANNAMO_LIVE === false) {
      root?.setAttribute('data-placed-badges', JSON.stringify(placedBadgesRef.current.map((b) => ({
        x: Math.round(b.x), y: Math.round(b.y), text: b.text, hasPlan: Boolean(b.info?.plan), source: b.info?.source || '',
      }))));
    }
    root?.setAttribute('data-badges', String(placed.filter((b) => !b.id.startsWith('school-future-') && !b.id.startsWith('school-extra-') && !b.id.startsWith('school-hit-') && !b.id.startsWith('elliott-ai-')).length));
    root?.setAttribute('data-badge-candidates', String(visibleBadges.length));
    root?.setAttribute('data-badge-texts', JSON.stringify(visibleBadges.map((b) => b.text)));
    root?.setAttribute('data-arabic-badges', 'true');
    root?.setAttribute('data-signal-badges', String(signalBadges.length));
    root?.setAttribute('data-signal-badges-visible', String(keptIds.size));
    root?.setAttribute('data-badge-capped', String(signalBadges.length - keptIds.size));
    root?.setAttribute('data-active-modes', activeModes.map((mode) => mode.key).join(','));
    root?.setAttribute('data-cycle-zero-count', String(aspectLines.filter((l) => l.cycles === 0).length));
    root?.setAttribute('data-autoscale-null', 'true');
    root?.setAttribute('data-axis-sample', aspectLines[0] ? String(aspectLines[0].price) : '');
    root?.setAttribute('data-smc-events', String(smc.events.length));
    root?.setAttribute('data-smc-ready', workerSmcState ? '1' : '0');
    root?.setAttribute('data-smc-obs', String(smc.orderBlocks.length));
    root?.setAttribute('data-smc-fvgs', String(smc.fvgs.length));
    root?.setAttribute('data-smc-zones', JSON.stringify({ obs: activeObs.length, fvgs: activeFvgs.length }));
    root?.setAttribute('data-smc-badges', String(smc.events.length + activeObs.length + activeFvgs.length + smc.equalLevels.length + smc.strengthLevels.length));
    root?.setAttribute('data-profile-lines', String(profileLineCount));
    root?.setAttribute('data-delta-big-trades', String(drawnBigTrades));
    root?.setAttribute('data-sweep-badges', String(drawnSweeps));
    root?.setAttribute('data-replay-enabled', orderFlow.replay.enabled ? 'true' : 'false');
    root?.setAttribute('data-replay-index', String(replayIndex ?? bars.length - 1));
    root?.setAttribute('data-flow-alert', flowAlert);
    const aspectKeys = aspectLines.map((line) => `${line.modeKey}-${line.planet}-${Math.round(line.price * 100)}`);
    root?.setAttribute('data-active-pairs', String(cfg.activePairs.length));
    root?.setAttribute('data-visible-from', visibleRef.current ? String(visibleRef.current.from) : '');
    root?.setAttribute('data-cycle-span', String(cycleSpan(unit)));
    root?.setAttribute('data-active-cycle', String(cycleOffset));
    root?.setAttribute('data-unit', String(unit));
    root?.setAttribute('data-duplicate-badges', String(aspectKeys.length - new Set(aspectKeys).size));
    root?.setAttribute('data-show-sq9', String(gannCfg.showSq9));
    root?.setAttribute('data-gann-pivot', pivot ? fmt(pivot.price, unit) : '');
    root?.setAttribute('data-gann-fan-rays', String(fanRays.length));
    root?.setAttribute('data-sq9-levels', String(renderSq9Pivots.reduce((sum, p) => sum + sq9Levels(p.price, gannCfg).length, 0)));
    root?.setAttribute('data-gann-direction', fanRays[0]?.direction || '');
    root?.setAttribute('data-older-loads', String(olderLoadsRef.current));
    root?.setAttribute('data-bars-count', String(bars.length));
    root?.setAttribute('data-first-ts', bars.length ? String(bars[0].ts) : '');
    root?.setAttribute('data-bar-count', String(bars.length));
    root?.setAttribute('data-sq9-pivots', String(renderSq9Pivots.length));
    root?.setAttribute('data-confluence', String(confluenceCount));
    root?.setAttribute('data-inspector', inspector ? 'true' : 'false');
    root?.setAttribute('data-inspector-source', inspector?.badge?.source || inspector?.line?.planet || '');
    root?.setAttribute('data-inspector-mode', inspector?.mode || '');
    root?.setAttribute('data-inspector-gold-line', inspector?.mode === 'long' ? '1' : '0');
    const visibleLineY = aspectLines
      .map((line) => yOf(line.price))
      .find((y): y is number => y != null && y > 24 && y < (canvasRef.current?.clientHeight || 600) - 24);
    root?.setAttribute('data-inspector-target-y', String(visibleLineY ?? 0));
    root?.setAttribute('data-level-ladder-rows', String(ladder.levels.length));
    root?.setAttribute('data-level-condition', ladder.condition);
    root?.setAttribute('data-level-bias', ladder.bias);
    root?.setAttribute('data-level-from', ladder.from);
    root?.setAttribute('data-level-scanned', String(ladder.scannedBars));
    root?.setAttribute('data-level-sl', String(ladderAnchors.sl));
    root?.setAttribute('data-level-tp', String(ladderAnchors.tp));
    root?.setAttribute('data-elliott-sequences', String(elliott.sequences.length));
    root?.setAttribute('data-elliott-structures', JSON.stringify(elliott.sequences.map((s) => s.structure)));
    root?.setAttribute('data-elliott-scenarios', JSON.stringify(elliott.scenarios.map((s) => ({
      label: s.label, role: s.role, color: s.color, invalidation: s.invalidation, rare: s.rare,
    }))));
    root?.setAttribute('data-elliott-label-issues', JSON.stringify(elliott.labelIssues));
    root?.setAttribute('data-elliott-ai-path', String(Boolean(elliott.aiPath?.active)));
    root?.setAttribute('data-elliott-path-points', String(elliott.aiPath?.path.length || 0));
    root?.setAttribute('data-elliott-invalidation', String(elliott.aiPath?.invalidation || 0));
    root?.setAttribute('data-elliott-scenario', elliott.aiPath?.scenario || '');
    root?.setAttribute('data-harmonic-patterns', String(harmonics.patterns.length));
    root?.setAttribute('data-harmonic-names', JSON.stringify(harmonics.patterns.map((p) => p.name)));
    root?.setAttribute('data-pattern-index-total', String(patternIndexStats.total));
    root?.setAttribute('data-pattern-index-added', String(patternIndexStats.added));
    root?.setAttribute('data-visible-patterns', JSON.stringify(harmonics.patterns.slice(0, 14).map((p) => ({
      name: p.name, direction: p.direction, score: p.score, passCount: p.passCount, checkCount: p.checkCount,
      tier: p.tier, przMid: Math.round(((p.prz.low + p.prz.high) / 2) * 100) / 100,
      przLow: Math.round(p.prz.low * 100) / 100, przHigh: Math.round(p.prz.high * 100) / 100,
      tp1: Math.round(p.tp1 * 100) / 100, tp2: Math.round(p.tp2 * 100) / 100, sl: Math.round(p.sl * 100) / 100,
      completed: p.completed, dPrice: Math.round(p.points.D.price * 100) / 100,
    }))));
    root?.setAttribute('data-harmonic-types', JSON.stringify([...new Set(harmonics.patterns.map((p) => p.name))]));
    root?.setAttribute('data-liquidity-pools', String(liquidityData.pools.length));
    root?.setAttribute('data-ironclad-levels', String(drawLiquidity.ironclad.length));
    root?.setAttribute('data-manipulations', String(liquidityData.manipulations.length));
    root?.setAttribute('data-manipulation-traps', JSON.stringify([...new Set(liquidityData.manipulations.map((event) => event.trap))]));
    root?.setAttribute('data-ai-setups', String(mergedSetups.length));
    root?.setAttribute('data-ai-probabilities', JSON.stringify(mergedSetups.map((s) => s.probability)));
    root?.setAttribute('data-ai-top', String(mergedSetups[0]?.probability || 0));
    root?.setAttribute('data-school', schoolPlan?.school || '');
    // Professional user drawings (owner request): lines anchored to
    // (index, price) so they survive pan/zoom; magnet snaps to bar extremes.
    {
      const xOf2 = (i: number) => {
        try { return ts.timeToCoordinate(chartTime(bars[i], frame)); } catch { return null; }
      };
      const xOfTime = (t: number) => {
        if (!Number.isFinite(t) || t <= 0) return null;
        try { return ts.timeToCoordinate(t as UTCTimestamp); } catch { return null; }
      };
      const yOf2 = (p2: number) => { try { return candleRef.current.priceToCoordinate(p2); } catch { return null; } };
      // Series actually fed to the chart (replay may slice it). Future drawing
      // points extrapolate logically from the last bar so they stay drawn —
      // and their invented dates stay aligned to the candles' own step.
      const seriesForDraw = displayBars;
      const drawStepSec = (() => {
        const b = seriesForDraw;
        if (b.length >= 2) {
          const dstep = Number(b[b.length - 1].ts) - Number(b[b.length - 2].ts);
          if (Number.isFinite(dstep) && dstep > 0) return dstep;
        }
        return frameSeconds[frame] || 14400;
      })();
      const lastSeriesTs = seriesForDraw.length ? Number(seriesForDraw[seriesForDraw.length - 1].ts) || 0 : 0;
      const xOfDrawingPoint = (pt: { index: number; time: number }): number | null => {
        const b = seriesForDraw;
        if (!b.length) return xOf2(pt.index);
        const firstTs = Number(b[0].ts) || 0;
        if (pt.time > 0 && pt.time >= firstTs && pt.time <= lastSeriesTs) {
          const xIn = xOfTime(pt.time);
          if (xIn != null) return xIn;
        }
        if (pt.time > 0 && lastSeriesTs > 0) {
          const logical = pt.time > lastSeriesTs
            ? (b.length - 1) + (pt.time - lastSeriesTs) / drawStepSec
            : (pt.time - firstTs) / drawStepSec;
          try { return ts.logicalToCoordinate(logical) ?? null; } catch { return null; }
        }
        return xOf2(pt.index);
      };
      const drawUser = (d: UserDrawing) => {
        if (d.hidden || drawingsHidden || !d.points.length) return;
        const mvPreview = movePreviewRef.current;
        const pts = d.points.map((pt, i) => {
          const shown = mvPreview && mvPreview.id === d.id && mvPreview.index === i ? mvPreview.point : pt;
          return { pt: shown, x: xOfDrawingPoint(shown), y: yOf2(shown.price) };
        }).filter((q) => q.x != null && q.y != null) as Array<{ pt: (typeof d.points)[number]; x: number; y: number }>;
        if (!pts.length) return;
        const selected = d.id === selectedDrawingId;
        const baseColor = d.color || drawingStyleRef.current?.color || '#F5C042';
        ctx.save();
        ctx.lineWidth = d.width || drawingStyleRef.current?.width || 2;
        ctx.strokeStyle = baseColor;
        ctx.fillStyle = baseColor;
        if (d.dash) ctx.setLineDash([7, 5]);
        const dot = (q: { x: number; y: number }) => {
          if (selected) {
            // Big gold hollow touch handle (owner): easy to grab with a finger
            // without covering the exact anchor point.
            ctx.beginPath(); ctx.arc(q.x, q.y, 11, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(11,15,26,.55)'; ctx.fill();
            ctx.strokeStyle = '#F5C042'; ctx.lineWidth = 2.4; ctx.stroke();
            ctx.beginPath(); ctx.arc(q.x, q.y, 3, 0, Math.PI * 2);
            ctx.fillStyle = '#FDE68A'; ctx.fill();
            ctx.strokeStyle = baseColor; ctx.fillStyle = baseColor;
          } else {
            ctx.beginPath(); ctx.arc(q.x, q.y, 4.5, 0, Math.PI * 2); ctx.fill();
          }
        };
        if (d.tool === 'hline' && pts[0]) {
          // Uniform line style for all four line tools: solid, same width.
          ctx.beginPath(); ctx.moveTo(0, pts[0].y); ctx.lineTo(w - axisWidth, pts[0].y); ctx.stroke();
          ctx.fillStyle = '#FDE68A'; ctx.font = 'bold 9px Tahoma'; ctx.fillText(`$${fmt(d.points[0].price, unit)}`, 6, pts[0].y - 4);
          dot(pts[0]);
        } else if (d.tool === 'vline' && pts[0]) {
          ctx.beginPath(); ctx.moveTo(pts[0].x, 0); ctx.lineTo(pts[0].x, h); ctx.stroke(); dot(pts[0]);
        } else if (d.tool === 'ray' && pts.length >= 2) {
          // Infinite line through both touches, extended to both chart edges.
          const [a, b2] = [pts[0], pts[1]];
          const dx = b2.x - a.x;
          if (Math.abs(dx) < 0.001) {
            ctx.beginPath(); ctx.moveTo(a.x, 0); ctx.lineTo(a.x, h); ctx.stroke();
          } else {
            const slope = (b2.y - a.y) / dx;
            const yAt = (x: number) => a.y + slope * (x - a.x);
            ctx.beginPath(); ctx.moveTo(0, yAt(0)); ctx.lineTo(w - axisWidth, yAt(w - axisWidth)); ctx.stroke();
          }
          dot(a); dot(b2);
        } else if (d.tool === 'harmonic' && pts.length >= 2) {
          // Manual XABCD: legs, letter labels, leg ratios, PRZ + classification.
          const letters = ['X', 'A', 'B', 'C', 'D'];
          ctx.beginPath();
          pts.forEach((q, qi) => { if (qi === 0) ctx.moveTo(q.x, q.y); else ctx.lineTo(q.x, q.y); });
          ctx.stroke();
          drawHarmonicAids(pts, d.points.map((p) => p.price));
          pts.forEach((q, qi) => {
            dot(q);
            ctx.fillStyle = baseColor; ctx.font = 'bold 11px Tahoma';
            ctx.fillText(letters[qi] || '', q.x + 7, q.y - 7);
          });
        } else if ((d.tool === 'elliott' || d.tool === 'wave3' || d.tool === 'wave5') && pts.length >= 2) {
          // Manual Elliott: numbered wave labels, trend channel, wave-3 target,
          // rule violations ringed red.
          const seq = d.tool === 'wave3' ? ['A', 'B', 'C'] : d.tool === 'wave5' ? ['0', '1', '2', '3', '4', '5'] : ['0', '1', '2', '3', '4', '5', 'A', 'B', 'C'];
          const prices = d.points.map((p) => p.price);
          ctx.beginPath();
          pts.forEach((q, qi) => { if (qi === 0) ctx.moveTo(q.x, q.y); else ctx.lineTo(q.x, q.y); });
          ctx.stroke();
          const dir = prices[1] >= prices[0] ? 1 : -1;
          const viol = new Set<number>();
          if (prices.length >= 3 && (dir > 0 ? prices[2] < prices[0] : prices[2] > prices[0])) viol.add(2);
          if (prices.length >= 6) {
            const w1 = Math.abs(prices[1] - prices[0]); const w3 = Math.abs(prices[3] - prices[2]); const w5 = Math.abs(prices[5] - prices[4]);
            const minOf = Math.min(w1, w3, w5);
            if (w3 === minOf && (w1 > w3 || w5 > w3)) viol.add(3);
          }
          if (prices.length >= 5 && (dir > 0 ? prices[4] < prices[1] : prices[4] > prices[1])) viol.add(4);
          if (d.tool === 'wave3') viol.clear();
          if (pts.length >= 3 && d.tool !== 'wave3') {
            // Trend channel: line 0->2 extended, parallel through 1.
            ctx.save();
            ctx.setLineDash([6, 4]);
            ctx.strokeStyle = 'rgba(148,163,184,.65)'; ctx.lineWidth = 1.2;
            const chan = (pA: { x: number; y: number }, pB: { x: number; y: number }) => {
              const dx = pB.x - pA.x;
              if (Math.abs(dx) < 0.001) return;
              const slope = (pB.y - pA.y) / dx;
              ctx.beginPath();
              ctx.moveTo(pA.x, pA.y);
              ctx.lineTo(w - axisWidth, pA.y + slope * (w - axisWidth - pA.x));
              ctx.stroke();
            };
            chan(pts[0], pts[2]);
            if (pts[1]) chan(pts[1], { x: pts[1].x + (pts[2].x - pts[0].x), y: pts[1].y + (pts[2].y - pts[0].y) });
            ctx.restore();
            ctx.strokeStyle = baseColor; ctx.lineWidth = d.width || 2;
            // Wave-3 fib target (1.618 x wave 1) dashed from wave-2 point.
            const target3 = prices[1] + dir * 1.618 * Math.abs(prices[1] - prices[0]);
            const ty = yOf2(target3);
            if (ty != null && pts[2]) {
              ctx.save();
              ctx.setLineDash([5, 4]); ctx.strokeStyle = 'rgba(253,230,138,.8)'; ctx.lineWidth = 1.4;
              ctx.beginPath(); ctx.moveTo(pts[2].x, ty); ctx.lineTo(w - axisWidth, ty); ctx.stroke();
              ctx.setLineDash([]);
              ctx.fillStyle = '#FDE68A'; ctx.font = 'bold 9px Tahoma';
              ctx.fillText(`W3 $${fmt(target3, unit)}`, pts[2].x + 4, ty - 4);
              ctx.restore();
              ctx.strokeStyle = baseColor; ctx.lineWidth = d.width || 2;
            }
          }
          pts.forEach((q, qi) => {
            dot(q);
            const bad = viol.has(qi);
            if (bad) {
              ctx.save();
              ctx.strokeStyle = '#f87171'; ctx.lineWidth = 2;
              ctx.beginPath(); ctx.arc(q.x, q.y, 10, 0, Math.PI * 2); ctx.stroke();
              ctx.restore();
            }
            const nextPt = pts[qi + 1];
            const above = nextPt ? nextPt.y >= q.y : qi % 2 === 0;
            const ly = above ? q.y - 16 : q.y + 16;
            ctx.save();
            ctx.beginPath(); ctx.arc(q.x, ly, 8, 0, Math.PI * 2);
            ctx.fillStyle = bad ? '#7f1d1d' : baseColor; ctx.fill();
            ctx.fillStyle = '#111827'; ctx.font = 'bold 9px Tahoma'; ctx.textAlign = 'center';
            ctx.fillText(seq[qi] || '', q.x, ly + 3);
            ctx.textAlign = 'left';
            ctx.restore();
          });
        } else if (d.tool === 'brush' && pts.length >= 1) {
          // Freehand brush: smooth polyline following the finger path.
          ctx.save();
          ctx.lineJoin = 'round'; ctx.lineCap = 'round';
          ctx.beginPath();
          pts.forEach((q, qi) => { if (qi === 0) ctx.moveTo(q.x, q.y); else ctx.lineTo(q.x, q.y); });
          ctx.stroke();
          ctx.restore();
          if (pts.length === 1) dot(pts[0]);
        } else if ((d.tool === 'long' || d.tool === 'short') && pts.length >= 2) {
          // Long/Short position: entry line, stop zone (red), target zone
          // (green, 2R), RR label in the middle. Drag the handles to resize.
          const entry = d.points[0].price;
          const stop = d.points[1].price;
          const risk = d.tool === 'long' ? entry - stop : stop - entry;
          const x1 = Math.min(pts[0].x, pts[1].x);
          const x2 = Math.max(pts[0].x, pts[1].x) + 90;
          const entryY = pts[0].y; const stopY = pts[1].y;
          if (risk > 0) {
            const targetPrice = d.tool === 'long' ? entry + risk * 2 : entry - risk * 2;
            const targetY = yOf2(targetPrice);
            if (targetY != null) {
              ctx.save();
              ctx.fillStyle = 'rgba(52,211,153,.16)';
              ctx.fillRect(x1, Math.min(entryY, targetY), x2 - x1, Math.max(2, Math.abs(targetY - entryY)));
              ctx.fillStyle = 'rgba(251,113,133,.16)';
              ctx.fillRect(x1, Math.min(entryY, stopY), x2 - x1, Math.max(2, Math.abs(stopY - entryY)));
              ctx.strokeStyle = '#34d399'; ctx.lineWidth = 1.2;
              ctx.strokeRect(x1, Math.min(entryY, targetY), x2 - x1, Math.max(2, Math.abs(targetY - entryY)));
              ctx.strokeStyle = '#fb7185';
              ctx.strokeRect(x1, Math.min(entryY, stopY), x2 - x1, Math.max(2, Math.abs(stopY - entryY)));
              ctx.font = 'bold 9px Tahoma';
              ctx.fillStyle = '#6ee7b7';
              ctx.fillText(`Target $${fmt(targetPrice, unit)} · +2R`, x1 + 4, Math.min(entryY, targetY) + 11);
              ctx.fillStyle = '#fda4af';
              ctx.fillText(`Stop $${fmt(stop, unit)} · −1R`, x1 + 4, Math.max(entryY, stopY) - 4);
              ctx.fillStyle = '#FDE68A';
              ctx.fillText(`RR 1:2 · ${d.tool === 'long' ? 'شراء ▲' : 'بيع ▼'}`, x1 + 4, (entryY + stopY) / 2 + 3);
              ctx.restore();
              ctx.strokeStyle = baseColor; ctx.lineWidth = d.width || 2;
            }
          }
          ctx.beginPath(); ctx.moveTo(x1, entryY); ctx.lineTo(x2, entryY); ctx.stroke();
          dot(pts[0]); dot(pts[1]);
        } else if (d.tool === 'fib-retrace' || d.tool === 'fib-extension') {
          const [a, b2] = [pts[0], pts[1]];
          if (a && b2) {
            const levels = d.tool === 'fib-retrace' ? [0, 0.236, 0.382, 0.5, 0.618, 0.786, 1] : [0, 0.5, 0.618, 1, 1.272, 1.618, 2.061];
            ctx.lineWidth = 1.2;
            ctx.font = 'bold 9px Tahoma';
            levels.forEach((lv, li) => {
              const y = a.y + (b2.y - a.y) * lv;
              const levelPrice = d.points[0].price + (d.points[1].price - d.points[0].price) * lv;
              ctx.strokeStyle = li === 0 || li === levels.length - 1 ? baseColor : 'rgba(148,163,184,.75)';
              ctx.setLineDash(li === 0 || li === levels.length - 1 ? [] : [5, 4]);
              ctx.beginPath(); ctx.moveTo(a.x, y); ctx.lineTo(b2.x, y); ctx.stroke(); ctx.setLineDash([]);
              ctx.fillStyle = '#FDE68A';
              ctx.fillText(`${lv} ($${fmt(levelPrice, unit)})`, Math.min(a.x, b2.x) + 4, y - 3);
            });
            ctx.strokeStyle = baseColor; ctx.lineWidth = d.width || 2;
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b2.x, b2.y); ctx.stroke();
            dot(a); dot(b2);
          }
        } else if (d.tool === 'fib-channel' && pts.length >= 3) {
          // Fib channel: base line a->b, width from c; parallel levels fan out.
          const [a, b2, c] = pts;
          const dx = b2.x - a.x; const dy = b2.y - a.y;
          const len2 = dx * dx + dy * dy || 1;
          const tOn = ((c.x - a.x) * dx + (c.y - a.y) * dy) / len2;
          const offX = c.x - (a.x + dx * tOn);
          const offY = c.y - (a.y + dy * tOn);
          const levels = [0, 0.236, 0.382, 0.5, 0.618, 0.786, 1, 1.618, 2.618];
          const xR = w - axisWidth - 2;
          ctx.lineWidth = 1.1;
          ctx.font = 'bold 9px Tahoma';
          levels.forEach((lv, li) => {
            const oy = offY * lv; const ox = offX * lv;
            const y1 = a.y + oy; const y2 = b2.y + oy;
            const slope = Math.abs(dx) > 0.001 ? (y2 - y1) / dx : 0;
            const x0 = a.x + ox;
            const yEnd = y1 + slope * (xR - x0);
            ctx.strokeStyle = li === 0 || li === 1 ? baseColor : 'rgba(139,92,246,.8)';
            ctx.setLineDash(li === 0 || li === 1 ? [] : [5, 4]);
            ctx.beginPath(); ctx.moveTo(x0, y1); ctx.lineTo(xR, yEnd); ctx.stroke();
            ctx.setLineDash([]);
            ctx.fillStyle = '#c4b5fd';
            ctx.fillText(String(lv), Math.max(x0, 4) + 2, yEnd - 3);
          });
          dot(a); dot(b2); dot(c);
        } else if (d.tool === 'fib-time' && pts.length >= 2) {
          // Fib time zones: vertical lines at Fibonacci multiples of a->b.
          const [a, b2] = pts;
          const span = b2.x - a.x;
          const ratios = [0, 0.236, 0.382, 0.5, 0.618, 1, 1.618, 2.618, 4.236];
          ctx.font = 'bold 9px Tahoma';
          ratios.forEach((lv, li) => {
            const x = a.x + span * lv;
            if (x < 2 || x > w - axisWidth - 2) return;
            ctx.strokeStyle = li === 0 || li === 1 ? baseColor : 'rgba(139,92,246,.7)';
            ctx.setLineDash(li === 0 || li === 1 ? [] : [4, 4]);
            ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h - timeAxisH); ctx.stroke();
            ctx.setLineDash([]);
            ctx.fillStyle = '#c4b5fd';
            ctx.fillText(String(lv), x + 2, 10);
          });
          dot(a); dot(b2);
        } else if (d.tool === 'gann-box' && pts.length >= 2) {
          // Gann box: price x time rectangle with eighths, thirds and diagonals.
          const [a, b2] = pts;
          const x1 = Math.min(a.x, b2.x); const x2 = Math.max(a.x, b2.x);
          const y1 = Math.min(a.y, b2.y); const y2 = Math.max(a.y, b2.y);
          ctx.lineWidth = 1.4;
          ctx.strokeRect(x1, y1, x2 - x1, y2 - y1);
          ctx.lineWidth = 0.8;
          ctx.setLineDash([3, 3]);
          [1 / 8, 1 / 4, 1 / 3, 3 / 8, 1 / 2, 5 / 8, 2 / 3, 3 / 4, 7 / 8].forEach((r) => {
            const y = y1 + (y2 - y1) * r;
            const x = x1 + (x2 - x1) * r;
            ctx.beginPath(); ctx.moveTo(x1, y); ctx.lineTo(x2, y); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(x, y1); ctx.lineTo(x, y2); ctx.stroke();
          });
          ctx.setLineDash([]);
          ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(x1, y2); ctx.lineTo(x2, y1); ctx.stroke();
          dot(a); dot(b2);
        } else if (d.tool === 'measure' && pts.length >= 2) {
          ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.moveTo(pts[0].x, pts[0].y); ctx.lineTo(pts[1].x, pts[1].y); ctx.stroke(); ctx.setLineDash([]);
          const dp = d.points[1].price - d.points[0].price;
          ctx.fillStyle = '#FDE68A'; ctx.font = 'bold 9px Tahoma';
          ctx.fillText(`${dp >= 0 ? '+' : ''}$${fmt(Math.abs(dp), unit)}`, (pts[0].x + pts[1].x) / 2, Math.min(pts[0].y, pts[1].y) - 6);
          dot(pts[0]); dot(pts[1]);
        } else if (d.tool === 'harmonic' && pts.length >= 2) {
          ctx.beginPath();
          pts.forEach((q, qi) => { if (qi === 0) ctx.moveTo(q.x, q.y); else ctx.lineTo(q.x, q.y); });
          ctx.stroke();
          drawHarmonicAids(pts, d.points.map((p) => p.price));
          pts.forEach(dot);
        } else {
          ctx.beginPath();
          pts.forEach((q, qi) => { if (qi === 0) ctx.moveTo(q.x, q.y); else ctx.lineTo(q.x, q.y); });
          ctx.stroke();
          pts.forEach(dot);
        }
        // Future points (right of the last candle): their invented date is
        // written under the point on the time axis, spaced by the candle step.
        if (lastSeriesTs > 0) {
          ctx.save();
          ctx.font = 'bold 9px Tahoma';
          ctx.textAlign = 'center';
          pts.forEach((q) => {
            if (q.pt.time > lastSeriesTs) {
              const iso = new Date(q.pt.time * 1000).toISOString();
              const label = (frame === '1D' || frame === '1W' || frame === '1M') ? iso.slice(0, 10) : `${iso.slice(0, 10)} ${iso.slice(11, 16)}`;
              const tw = ctx.measureText(label).width + 10;
              const lx = Math.max(tw / 2 + 2, Math.min(q.x, w - axisWidth - tw / 2 - 2));
              ctx.fillStyle = 'rgba(5,8,14,.88)';
              ctx.fillRect(lx - tw / 2, h - 19, tw, 15);
              ctx.strokeStyle = baseColor; ctx.lineWidth = 1;
              ctx.strokeRect(lx - tw / 2, h - 19, tw, 15);
              ctx.fillStyle = '#FDE68A';
              ctx.fillText(label, lx, h - 8);
            }
          });
          ctx.restore();
        }
        ctx.restore();
      };
      // Manual harmonic aids shared by saved drawings and the live preview:
      // Fibonacci leg ratios (B/C/D), PRZ classification once D exists, and a
      // progressive X→A→B→C→D funnel projecting the next zone to the right.
      const drawHarmonicAids = (hPts: Array<{ x: number; y: number }>, hPrices: number[]) => {
        const leg = (i: number) => Math.abs(hPrices[i] - hPrices[i - 1]);
        ctx.font = 'bold 9px Tahoma';
        for (let i = 2; i < Math.min(hPrices.length, 5); i++) {
          const den = leg(i - 1);
          const ratio = den > 0 ? leg(i) / den : NaN;
          if (!Number.isFinite(ratio)) continue;
          const letter = i === 2 ? 'B' : i === 3 ? 'C' : 'D';
          const p1 = hPts[i - 1]; const p2 = hPts[i];
          if (!p1 || !p2) continue;
          ctx.fillStyle = '#FDE68A';
          ctx.fillText(`${letter} ${Number(ratio.toFixed(3))}`, (p1.x + p2.x) / 2 + 3, Math.min(p1.y, p2.y) - 5);
        }
        if (hPrices.length >= 4) {
          const read = classifyManualHarmonic(hPrices);
          const cPt = hPts[2]; const dPt = hPts[4] || hPts[3];
          if (read && cPt && dPt) {
            const yHi = yOf2(read.prz.high); const yLo = yOf2(read.prz.low);
            if (yHi != null && yLo != null) {
              const x1 = Math.min(cPt.x, dPt.x); const x2 = Math.max(cPt.x, dPt.x) + 36;
              ctx.save();
              ctx.fillStyle = 'rgba(52,211,153,.14)';
              ctx.fillRect(x1, Math.min(yHi, yLo), x2 - x1, Math.max(2, Math.abs(yLo - yHi)));
              ctx.strokeStyle = 'rgba(52,211,153,.7)'; ctx.lineWidth = 1;
              ctx.strokeRect(x1, Math.min(yHi, yLo), x2 - x1, Math.max(2, Math.abs(yLo - yHi)));
              ctx.restore();
              ctx.fillStyle = '#6ee7b7'; ctx.font = 'bold 9px Tahoma';
              const przText = hPrices.length >= 5
                ? `PRZ · ${read.name} ${read.score}%`
                : `D ≈ $${fmt(read.projectedD, unit)}`;
              ctx.fillText(przText, x1, Math.min(yHi, yLo) - 5);
            }
          }
        }
        // Progressive funnel: with X-A-B (or X-A-B-C) placed, keep the models
        // whose ratios still match within tolerance and draw the projected
        // next zone across the future space, labelled with the top 3.
        if (hPrices.length >= 3 && hPrices.length <= 4) {
          const proj = projectManualHarmonic(hPrices);
          root?.setAttribute('data-harmonic-funnel', JSON.stringify(proj ? proj.candidates.filter((cand) => cand.next).slice(0, 3).map((cand) => ({ n: cand.name, l: cand.level, cv: cand.converged })) : []));
          const lastPt = hPts[hPrices.length - 1];
          const yHi = proj?.zone ? yOf2(proj.zone.high) : null;
          const yLo = proj?.zone ? yOf2(proj.zone.low) : null;
          const x1 = (lastPt?.x ?? 0) + 24;
          const x2 = w - axisWidth - 8;
          if (proj?.zone && yHi != null && yLo != null && lastPt && x2 > x1 + 40) {
            ctx.save();
            ctx.fillStyle = 'rgba(96,165,250,.10)';
            ctx.fillRect(x1, Math.min(yHi, yLo), x2 - x1, Math.max(2, Math.abs(yLo - yHi)));
            ctx.strokeStyle = 'rgba(96,165,250,.45)'; ctx.setLineDash([4, 4]); ctx.lineWidth = 1;
            ctx.strokeRect(x1, Math.min(yHi, yLo), x2 - x1, Math.max(2, Math.abs(yLo - yHi)));
            ctx.setLineDash([]);
            ctx.fillStyle = '#93c5fd'; ctx.font = 'bold 9px Tahoma';
            const topCandidates = proj.candidates.filter((cand) => cand.next).slice(0, 3);
            // Every surviving model prints its own projected level; ؟ marks a
            // candidate whose XAD and BCD projections do not converge.
            const names = topCandidates
              .map((cand) => `${cand.name}${cand.converged === false ? '؟' : ''}${cand.level ? ` ${fmt(cand.level, unit)}` : ''}`)
              .join(' · ');
            ctx.fillText(`${proj.next} ≈ ${fmt(proj.zone.low, unit)}–${fmt(proj.zone.high, unit)}${names ? ` · ${names}` : ''}`, x1, Math.min(yHi, yLo) - 5);
            // Strongest agreement levels inside the zone: the more models
            // agree, the thicker the line.
            root?.setAttribute('data-harmonic-clusters', JSON.stringify(proj.clusters.slice(0, 3)));
            proj.clusters.slice(0, 3).forEach((cl) => {
              const y = yOf2(cl.level);
              if (y == null || y < 0 || y > h - timeAxisH) return;
              ctx.save();
              ctx.strokeStyle = '#F5C542';
              ctx.lineWidth = Math.min(3, 1 + cl.count * 0.4);
              ctx.setLineDash([2, 3]);
              ctx.beginPath(); ctx.moveTo(x1, y); ctx.lineTo(x2, y); ctx.stroke();
              ctx.setLineDash([]);
              ctx.fillStyle = '#FDE68A'; ctx.font = 'bold 9px Tahoma';
              ctx.fillText(`×${cl.count} ${cl.names.slice(0, 3).join(' · ')}`, x1 + 2, y - 3);
              ctx.restore();
            });
            ctx.restore();
          }
        }
      };
      userDrawings.forEach(drawUser);
      const pend = pendingRef.current;
      if (pend && pend.points.length) {
        const pendTool = pend.tool === 'position'
          ? (pend.points[1] && pend.points[1].price < pend.points[0].price ? 'long' : 'short')
          : pend.tool;
        drawUser({ id: 'pending', tool: pendTool, points: pend.points });
      }
      // Rubber-band preview: live segment from the first point to the finger.
      const pv = previewRef.current;
      if (pend && pend.points.length >= 1 && pv && !drawingsHidden) {
        const aPt = pend.points[pend.points.length - 1];
        const ax = xOfDrawingPoint(aPt);
        const ay = yOf2(aPt.price);
        if (ax != null && ay != null) {
          ctx.save();
          ctx.setLineDash([6, 4]);
          ctx.strokeStyle = drawingStyleRef.current?.color || '#F5C042';
          ctx.lineWidth = drawingStyleRef.current?.width || 2;
          ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(pv.x, pv.y); ctx.stroke();
          if (pend.tool === 'ray' && pend.points.length === 1) {
            // Infinite-line preview: extend past the first point the other way.
            const dx = pv.x - ax;
            if (Math.abs(dx) > 0.001) {
              const slope = (pv.y - ay) / dx;
              ctx.beginPath(); ctx.moveTo(0, ay + slope * (0 - ax)); ctx.lineTo(w - axisWidth, ay + slope * (w - axisWidth - ax)); ctx.stroke();
            }
          }
          ctx.setLineDash([]);
          // Live finger handle: big hollow gold ring so the finger never
          // covers the exact anchor being placed.
          ctx.beginPath(); ctx.arc(pv.x, pv.y, 10, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(11,15,26,.55)'; ctx.fill();
          ctx.strokeStyle = '#F5C042'; ctx.lineWidth = 2.2; ctx.stroke();
          ctx.beginPath(); ctx.arc(pv.x, pv.y, 2.6, 0, Math.PI * 2);
          ctx.fillStyle = '#FDE68A'; ctx.fill();
          ctx.restore();
        }
      }
      root?.setAttribute('data-user-drawings', String(drawingsHidden ? 0 : userDrawings.filter((d) => !d.hidden).length));
      root?.setAttribute('data-future-drawing-points', String(drawingsHidden ? 0 : userDrawings.filter((d) => !d.hidden).reduce((n, d) => n + d.points.filter((p) => lastSeriesTs > 0 && p.time > lastSeriesTs).length, 0)));
      root?.setAttribute('data-selected-drawing', selectedDrawingId || '');
      root?.setAttribute('data-drawing-pending', pend ? '1' : '0');
    }
    root?.setAttribute('data-school-past-hits', String(schoolPastHits));
    root?.setAttribute('data-school-future-pills', String(schoolFuturePills));
    root?.setAttribute('data-school-total-setups', String(schoolPlan?.totalSetups || 0));
    root?.setAttribute('data-laser-active', String(laserToken > 0 ? 'armed' : 'idle'));
    root?.setAttribute('data-decision-flow', String(schoolDecisionFlow));
    root?.setAttribute('data-school-winrate', String(schoolPlan?.winRate || 0));
    root?.setAttribute('data-autoscan-signals', String(autoScan?.signals.length || 0));
    root?.setAttribute('data-autoscan-top', String(autoScan?.topProbability || 0));
    root?.setAttribute('data-autoscan-rings', String(ringsDrawn));
    root?.setAttribute('data-institutional-hits', String(institutionalCounts.total));
    root?.setAttribute('data-smt-count', String(institutionalCounts.smt));
    root?.setAttribute('data-amd-count', String(institutionalCounts.amd));
    const inspectedPrice = inspector?.badge?.price ?? inspector?.line?.price;
    // Gold guide is drawn ONLY on long press (quick tap = short card only, owner).
    if (inspector?.mode === 'long' && Number.isFinite(inspectedPrice)) {
      // Gold guide follows the anchor (the touched pill/level row), NOT the
      // raw price row — pills are slot-quantized away from their price (owner).
      const anchorY = (inspector as { anchor?: { x: number; y: number } })?.anchor?.y;
      const anchorX = (inspector as { anchor?: { x: number; y: number } })?.anchor?.x;
      const iy = Number.isFinite(anchorY) ? (anchorY as number) : yOf(inspectedPrice as number);
      if (iy != null && iy >= 0 && iy <= h) {
        ctx.beginPath(); ctx.moveTo(0, iy); ctx.lineTo(w - axisWidth, iy);
        ctx.strokeStyle = 'rgba(245,192,66,.16)'; ctx.lineWidth = 3; ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, iy); ctx.lineTo(w - axisWidth, iy);
        ctx.strokeStyle = 'rgba(253,230,138,.9)'; ctx.lineWidth = 1.4; ctx.stroke();
        if (Number.isFinite(anchorX)) {
          ctx.beginPath(); ctx.moveTo(anchorX as number, iy - 8); ctx.lineTo(anchorX as number, iy + 8);
          ctx.strokeStyle = '#FDE68A'; ctx.lineWidth = 3; ctx.stroke();
        }
      }
    }
    root?.setAttribute('data-unicorn-count', String(institutionalCounts.unicorn));

    // Continue the time axis into the future (right of the last candle):
    // Arabic month names with the year tick separating years, as far as the
    // right edge (owner: the axis must keep going into future space).
    if (last) {
      const lastX = xOf(bars.length - 1);
      if (lastX != null && lastX < w - axisWidth - 8) {
        let barSpacing = 7;
        try { barSpacing = ts.options().barSpacing || 7; } catch { barSpacing = 7; }
        const stepSec = Math.max(1, frameSeconds[frame] || 14400);
        const pxPerSec = barSpacing / stepSec;
        const lastTs = Number(last.ts);
        const endX = w - axisWidth - 6;
        const startDate = new Date(lastTs * 1000);
        ctx.save();
        ctx.font = '11px Tahoma, Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const drawTick = (t: number, label: string, gold: boolean) => {
          const x = lastX + (t - lastTs) * pxPerSec;
          if (x < lastX + 8 || x > endX) return;
          ctx.fillStyle = gold ? '#F5C542' : 'rgba(139,149,184,.95)';
          ctx.fillText(label, x, h - 9);
        };
        // Mirror the tick type the library is drawing right now, so the
        // historical and future halves of the axis read identically (owner).
        const stepDays = Math.max(1, Math.ceil(40 / Math.max(0.01, pxPerSec * 86400)));
        const stepMonths = Math.max(1, Math.ceil(40 / Math.max(0.01, pxPerSec * 86400 * 30.4)));
        if (lastAxisTickType === 0) {
          let cy = startDate.getUTCFullYear() + 1;
          for (let guard = 0; guard < 40; guard++) {
            const t = Date.UTC(cy, 0, 1) / 1000;
            if (lastX + (t - lastTs) * pxPerSec > endX) break;
            drawTick(t, String(cy), true);
            cy += 1;
          }
        } else if (lastAxisTickType === 1) {
          let cy = startDate.getUTCFullYear();
          let cm = startDate.getUTCMonth() + 1;
          if (cm > 11) { cm = 0; cy += 1; }
          for (let guard = 0; guard < 80; guard++) {
            const t = Date.UTC(cy, cm, 1) / 1000;
            if (lastX + (t - lastTs) * pxPerSec > endX) break;
            drawTick(t, cm === 0 ? String(cy) : AR_MONTHS[cm], cm === 0);
            cm += stepMonths;
            while (cm > 11) { cm -= 12; cy += 1; }
          }
        } else if (lastAxisTickType === 2) {
          const cursor = new Date(Date.UTC(startDate.getUTCFullYear(), startDate.getUTCMonth(), startDate.getUTCDate()) + 86400000);
          for (let guard = 0; guard < 200; guard++) {
            const t = Math.floor(cursor.getTime() / 1000);
            if (lastX + (t - lastTs) * pxPerSec > endX) break;
            const jan1 = cursor.getUTCMonth() === 0 && cursor.getUTCDate() === 1;
            const label = jan1 ? String(cursor.getUTCFullYear()) : `${String(cursor.getUTCMonth() + 1).padStart(2, '0')}-${String(cursor.getUTCDate()).padStart(2, '0')}`;
            drawTick(t, label, jan1);
            cursor.setUTCDate(cursor.getUTCDate() + stepDays);
          }
        } else {
          const stepMin = [1, 2, 5, 10, 15, 30, 60, 120, 240, 480].find((m) => m * 60 * pxPerSec >= 44) || 480;
          const first = Math.floor(lastTs / (stepMin * 60) + 1) * stepMin * 60;
          for (let guard = 0; guard < 200; guard++) {
            const t = first + guard * stepMin * 60;
            if (lastX + (t - lastTs) * pxPerSec > endX) break;
            const dt = new Date(t * 1000);
            const midnight = dt.getUTCHours() === 0 && dt.getUTCMinutes() === 0;
            drawTick(t, midnight
              ? `${String(dt.getUTCMonth() + 1).padStart(2, '0')}-${String(dt.getUTCDate()).padStart(2, '0')}`
              : `${String(dt.getUTCHours()).padStart(2, '0')}:${String(dt.getUTCMinutes()).padStart(2, '0')}`, midnight);
          }
        }
        ctx.restore();
      }
    }

    // Future-half crosshair time label: the library only labels positions
    // that map to a candle, so past the last bar nothing shows. Draw the same
    // boxed label ourselves, with date + time, across the whole future space.
    const cross = crosshairRef.current;
    const lastBar = displayBars[displayBars.length - 1];
    if (cross && lastBar) {
      try {
        const lastIdx = displayBars.length - 1;
        const lastX = xOf(lastIdx);
        if (lastX != null && cross.x > lastX + 2) {
          const logical = ts.coordinateToLogical(cross.x);
          if (logical != null && logical > lastIdx) {
            const stepSec = Math.max(1, frameSeconds[frame] || 14400);
            const tSec = Number(lastBar.ts) + (logical - lastIdx) * stepSec;
            const dt = new Date(tSec * 1000);
            if (!Number.isNaN(dt.getTime())) {
              const pad = (v: number) => String(v).padStart(2, '0');
              const lastDt = new Date(Number(lastBar.ts) * 1000);
              const sameDay = dt.getUTCFullYear() === lastDt.getUTCFullYear()
                && dt.getUTCMonth() === lastDt.getUTCMonth()
                && dt.getUTCDate() === lastDt.getUTCDate();
              const hm = `${pad(dt.getUTCHours())}:${pad(dt.getUTCMinutes())}`;
              const md = `${pad(dt.getUTCMonth() + 1)}-${pad(dt.getUTCDate())}`;
              // Richest label first; it degrades only when the future gap is
              // too narrow to fit it after the library's own last label.
              const candidates = intraday(frame)
                ? [`${md} ${hm}`, sameDay ? hm : md, hm]
                : [`${dt.getUTCFullYear()}-${pad(dt.getUTCMonth() + 1)}`, md];
              ctx.save();
              ctx.font = 'bold 11px Tahoma, Arial';
              const th = 18;
              // Never stack on the library's own last label: start after it.
              const minBx = lastX + 50;
              const by = h - th;
              for (const label of candidates) {
                const tw = ctx.measureText(label).width + 12;
                if (w - tw - 2 < minBx) continue;
                const bx = Math.max(minBx, Math.min(w - tw - 2, cross.x - tw / 2));
                ctx.fillStyle = '#202a4a';
                ctx.fillRect(bx, by, tw, th);
                ctx.fillStyle = '#e8ecff';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText(label, bx + tw / 2, by + th / 2 + 0.5);
                break;
              }
              ctx.restore();
            }
          }
        }
      } catch { /* noop */ }
    }

    ctx.restore();
  }, [bars, frame, mode, cfg, smcCfg, gannCfg, layers, ephemeris, aspectLines, smc, pivot, fanRays, renderSq9Pivots, unit, visibleRange, macd, gannCfg.showMacd, inspector, orderFlow, profiles, deltaData, sweeps, replayIndex, flowAlert, displayBars, analysisDisplayBars, elliott, harmonics, liquidityData, mergedSetups, advanced, market, autoScan, schoolPlan, schoolTargetExtras, institutionalCounts, target, laserToken, simpleMode, ladder, ladderAnchors, levelFocus, showPastHits, demoPositions, drawLiquidity, rsiSeries, liveForming, userDrawings, drawingsHidden, selectedDrawingId, focusHarmonic, drawingsPanelOpen, showDivergence, divergences, showCvd, showFootprint, indLayers, visiblePaneIds]);

  drawRef.current = draw;
  useEffect(() => { if (ready) requestAnimationFrame(draw); }, [ready]);
  // Drawer/settings prop changes (gannCfg pivots, layers, smcCfg, ...) must
  // repaint even when bars are static — no cleanBars change and no live tick
  // would otherwise trigger a redraw (SQ9 auto-anchor pivots never stamped).
  useEffect(() => { if (ready) requestAnimationFrame(() => drawRef.current()); }, [ready, gannCfg, layers, smcCfg, advanced, orderFlow, cfg, inspector, analysisBars, showDivergence, showPastHits, showCvd, showFootprint, footprintVersion, indLayers, drawingsPanelOpen, visiblePaneIds]);

  // --- Exness-style drawing hit-tests (tap on the drawing itself) ---
  // Candle step in seconds, derived from the actual bars so invented future
  // timestamps stay on the candles' own rhythm (owner: modern-platform style).
  const barStepSeconds = (): number => {
    const b = bars;
    if (b.length >= 2) {
      const d = Number(b[b.length - 1].ts) - Number(b[b.length - 2].ts);
      if (Number.isFinite(d) && d > 0) return d;
    }
    return frameSeconds[frame] || 14400;
  };
  // X of a stored drawing point. Points right of the last candle (or left of
  // the first) carry invented timestamps outside the series, where
  // timeToCoordinate returns null — extrapolate by logical index instead.
  const chartXYOfDrawingPoint = (pt: { index: number; price: number; time: number }): { x: number; y: number } | null => {
    try {
      const y = candleRef.current?.priceToCoordinate(pt.price);
      let x: number | null = null;
      const b = bars;
      if (pt.time > 0 && b.length) {
        const firstTs = Number(b[0].ts) || 0;
        const lastTs = Number(b[b.length - 1].ts) || 0;
        if (pt.time >= firstTs && pt.time <= lastTs) {
          try { x = chartRef.current?.timeScale().timeToCoordinate(pt.time as any) ?? null; } catch { x = null; }
        }
        if (x == null && lastTs > 0) {
          const step = barStepSeconds();
          const logical = pt.time > lastTs
            ? (b.length - 1) + (pt.time - lastTs) / step
            : (pt.time - firstTs) / step;
          try { x = (chartRef.current?.timeScale() as any)?.logicalToCoordinate?.(logical) ?? null; } catch { x = null; }
        }
      }
      if (x == null) { try { x = (chartRef.current?.timeScale() as any)?.logicalToCoordinate?.(pt.index) ?? null; } catch { x = null; } }
      return x != null && y != null && Number.isFinite(x) && Number.isFinite(y) ? { x, y } : null;
    } catch { return null; }
  };
  const distToSegment = (px: number, py: number, ax: number, ay: number, bx: number, by: number): number => {
    const dx = bx - ax; const dy = by - ay;
    const len2 = dx * dx + dy * dy;
    const t = len2 > 0 ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / len2)) : 0;
    const cx = ax + t * dx; const cy = ay + t * dy;
    return Math.hypot(px - cx, py - cy);
  };
  const findDrawingAt = (x: number, y: number): { drawing: UserDrawing; pointIndex: number | null } | null => {
    const list = userDrawingsRef.current;
    for (let di = list.length - 1; di >= 0; di -= 1) {
      const d = list[di];
      if (d.hidden || drawingsHidden) continue;
      const mapped = d.points.map((pt, i) => ({ i, xy: chartXYOfDrawingPoint(pt) })).filter((m) => m.xy);
      if (!mapped.length) continue;
      let nearestDot: { i: number; dist: number } | null = null;
      for (const m of mapped) {
        const dist = Math.hypot(x - m.xy!.x, y - m.xy!.y);
        if (!nearestDot || dist < nearestDot.dist) nearestDot = { i: m.i, dist };
      }
      if (nearestDot && nearestDot.dist <= 20) return { drawing: d, pointIndex: nearestDot.i };
      const a = mapped[0].xy!;
      if (d.tool === 'hline') { if (Math.abs(y - a.y) <= 16) return { drawing: d, pointIndex: null }; continue; }
      if (d.tool === 'vline') { if (Math.abs(x - a.x) <= 16) return { drawing: d, pointIndex: null }; continue; }
      if (d.tool === 'ray' && mapped.length >= 2) {
        const bPt = mapped[1].xy!;
        const dxl = bPt.x - a.x; const dyl = bPt.y - a.y;
        const lenL = Math.hypot(dxl, dyl);
        if (lenL > 0 && Math.abs((x - a.x) * dyl - (y - a.y) * dxl) / lenL <= 16) return { drawing: d, pointIndex: null };
        continue;
      }
      if (d.tool === 'fib-retrace' || d.tool === 'fib-extension') {
        const b = mapped[1]?.xy;
        if (!b) continue;
        if (distToSegment(x, y, a.x, a.y, b.x, b.y) <= 16) return { drawing: d, pointIndex: null };
        const levels = d.tool === 'fib-retrace' ? [0, 0.236, 0.382, 0.5, 0.618, 0.786, 1] : [0, 0.5, 0.618, 1, 1.272, 1.618, 2.061];
        const inX = x >= Math.min(a.x, b.x) - 6 && x <= Math.max(a.x, b.x) + 6;
        if (inX && levels.some((lv) => Math.abs(y - (a.y + (b.y - a.y) * lv)) <= 16)) return { drawing: d, pointIndex: null };
        continue;
      }
      if (mapped.length >= 2) {
        let best = Infinity;
        for (let si = 1; si < mapped.length; si += 1) {
          best = Math.min(best, distToSegment(x, y, mapped[si - 1].xy!.x, mapped[si - 1].xy!.y, mapped[si].xy!.x, mapped[si].xy!.y));
        }
        if (best <= 12) return { drawing: d, pointIndex: null };
      }
    }
    return null;
  };
  const pointFromChartParam = (param: any): { index: number; price: number; time: number } | null => {
    if (!chartRef.current || !candleRef.current || !bars.length) return null;
    const pt = param?.point;
    if (!pt || !Number.isFinite(pt.x) || !Number.isFinite(pt.y)) return null;
    const logical = Number.isFinite(param?.logical) ? param.logical : chartRef.current.timeScale().coordinateToLogical(pt.x);
    if (logical == null || !Number.isFinite(logical)) return null;
    // NO upper clamp (owner: drawing right of the last candle must complete):
    // a tap in the empty future area invents a timestamp after the last bar —
    // last bar time + steps past it x the candle step — exactly like modern
    // platforms, with the date shown under the point on the time axis.
    let index = Math.round(logical);
    // The touch belongs to the candle under the finger: logical rounding alone
    // can land on the previous candle at a slot edge, which also sent the
    // magnet to its wick (owner: the X stopped on the candle before). Pick the
    // bar whose center is horizontally nearest the touch instead.
    {
      const ts = chartRef.current?.timeScale?.();
      const xAt = (i: number) => {
        const cand = displayBars[i];
        return cand && ts ? ts.timeToCoordinate(chartTime(cand, frame)) : null;
      };
      const x0 = xAt(index);
      if (x0 != null) {
        for (const cand of [index - 1, index + 1]) {
          if (cand < 0 || cand > displayBars.length - 1) continue;
          const xc = xAt(cand);
          if (xc != null && Math.abs(pt.x - xc) < Math.abs(pt.x - x0) - 0.5) index = cand;
        }
      }
    }
    const price = candleRef.current.coordinateToPrice(pt.y);
    if (price == null) return null;
    const bar = bars[index];
    const barTime = (b: Bar) => Number(b.ts) || (typeof b.t === 'number' ? b.t : Date.parse(String(b.t)) / 1000) || 0;
    let time: number;
    if (bar) {
      time = barTime(bar);
    } else if (index > bars.length - 1) {
      time = barTime(bars[bars.length - 1]) + (index - (bars.length - 1)) * barStepSeconds();
    } else {
      time = barTime(bars[0]) + index * barStepSeconds();
    }
    let snapped = price;
    if (drawingMagnet) {
      // Snap to the nearest OHLC tick (wick tip included) of the candles
      // actually displayed around the touch. Euclidean distance, so the wick
      // under the finger wins over a far candle (owner: magnet missed the near
      // wick). The raw state array can be offset from the drawn series.
      const ts = chartRef.current?.timeScale?.();
      let bestDist = 22;
      let bestPrice = price;
      for (let bi = Math.max(0, index - 1); bi <= Math.min(displayBars.length - 1, index + 1); bi++) {
        const candBar = displayBars[bi];
        if (!candBar) continue;
        const bx = ts ? ts.timeToCoordinate(chartTime(candBar, frame)) : null;
        for (const cand of [candBar.h, candBar.l, candBar.o, candBar.c]) {
          if (cand == null || !Number.isFinite(cand)) continue;
          const cy = candleRef.current.priceToCoordinate(cand);
          if (cy == null) continue;
          const dx = bx == null ? 0 : Math.abs(pt.x - bx);
          const dist = Math.hypot(dx, pt.y - cy);
          if (dist < bestDist) { bestDist = dist; bestPrice = cand; }
        }
      }
      snapped = bestPrice;
    }
    return { index, price: snapped, time };
  };

  // Manual drawing placement through the chart's own click event. Using
  // subscribeClick (not an overlay) means panning never drops a point.
  const suppressClickUntilRef = useRef(0);
  const placeDrawingFromChart = (param: any, internal = false): boolean => {
    // A completed pointer-drag already placed its points; swallow the click
    // the browser synthesizes right after pointer-up so nothing doubles.
    if (!internal && Date.now() <= suppressClickUntilRef.current) {
      suppressClickUntilRef.current = 0;
      return true;
    }
    const tapPt = param?.point;
    const hasTap = tapPt && Number.isFinite(tapPt.x) && Number.isFinite(tapPt.y);
    // Erase-one mode: tap a drawing to delete only that drawing.
    if (drawingErase) {
      if (!hasTap) return true;
      const hit = findDrawingAt(tapPt.x, tapPt.y);
      if (hit) {
        setUserDrawings((prev) => {
          const next = prev.filter((d) => d.id !== hit.drawing.id);
          persistDrawings(next);
          return next;
        });
        if (selectedDrawingRef.current === hit.drawing.id) selectDrawing(null);
        onStatus?.('🗑 تم حذف الرسمة');
      } else {
        onStatus?.('المس رسمة لحذفها 🗑');
      }
      return true;
    }
    if (!drawingTool) {
      if (!hasTap) return false;
      // Tap near an anchor of the selected drawing moves that anchor there.
      const selId = selectedDrawingRef.current;
      if (selId) {
        const sel = userDrawingsRef.current.find((d) => d.id === selId);
        if (sel?.locked) {
          onStatus?.('🔒 الرسمة مقفلة — فك القفل من الشريط العائم لتحريكها');
          return true;
        }
        if (sel) {
          let anchorIdx = -1;
          sel.points.forEach((p, i) => {
            const xy = chartXYOfDrawingPoint(p);
            if (xy && Math.hypot(tapPt.x - xy.x, tapPt.y - xy.y) <= 22) anchorIdx = i;
          });
          if (anchorIdx >= 0) {
            const moved = pointFromChartParam(param);
            if (moved) {
              pushDrawingHistory();
              setUserDrawings((prev) => {
                const next = prev.map((d) => d.id === selId
                  ? { ...d, points: d.points.map((p, i) => (i === anchorIdx ? moved : p)) }
                  : d);
                persistDrawings(next);
                return next;
              });
              onStatus?.('✓ تم نقل نقطة الرسمة');
              return true;
            }
          }
        }
      }
      const hit = findDrawingAt(tapPt.x, tapPt.y);
      if (hit) { selectDrawing(hit.drawing.id); return true; }
      if (selectedDrawingRef.current) selectDrawing(null);
      return false;
    }
    const kind = drawingTool;
    if (kind === 'gann-fan' || kind === 'gann-sq9') return true;
    if (kind === 'brush') return true; // freehand is collected by pointer drag
    const point = pointFromChartParam(param);
    if (!point) return true;
    const style = drawingStyleRef.current;
    const isHarmonic = kind === 'harmonic';
    const isElliott = kind === 'elliott' || kind === 'wave3' || kind === 'wave5';
    const twoClick = kind === 'trendline' || kind === 'ray' || kind === 'fib-retrace' || kind === 'fib-extension' || kind === 'fib-channel' || kind === 'fib-time' || kind === 'gann-box' || kind === 'long' || kind === 'short' || kind === 'position';
    if (!twoClick && !isHarmonic && !isElliott) {
      pushDrawingHistory();
      setUserDrawings((prev) => {
        const next = [...prev, { id: `u${Date.now()}-${prev.length}`, tool: kind, points: [point], color: style?.color, width: style?.width, dash: style?.dash === true }];
        persistDrawings(next);
        return next;
      });
      onStatus?.('✓ تم رسم الخط');
      onDrawingPlaced?.();
      return true;
    }
    const maxPoints = isHarmonic ? 5 : kind === 'wave5' ? 6 : kind === 'wave3' ? 3 : kind === 'fib-channel' ? 3 : isElliott ? 9 : 2;
    const pend = pendingRef.current;
    const points = (!pend || pend.tool !== kind) ? [point] : [...pend.points, point];
    if (points.length < maxPoints) {
      pendingRef.current = { tool: kind, points };
      if (isHarmonic) {
        onStatus?.(`المس النقطة ${['X', 'A', 'B', 'C', 'D'][points.length]} ✧`);
      } else if (isElliott) {
        const pr = points.map((q) => q.price);
        const bad2 = kind !== 'wave3' && pr.length >= 3 && (pr[1] >= pr[0] ? pr[2] < pr[0] : pr[2] > pr[0]);
        const waveLabels = kind === 'wave3' ? ['A', 'B', 'C'] : kind === 'wave5' ? ['0', '1', '2', '3', '4', '5'] : ['0', '1', '2', '3', '4', '5', 'A', 'B', 'C'];
        onStatus?.(`المس الموجة ${waveLabels[points.length]} 🌊${bad2 ? ' ⚠ الموجة 2 تجاوزت 100% من 1' : ''}`);
      } else if (kind === 'position') {
        onStatus?.('المس نقطة الوقف — لتحت = شراء ▲ · لفوق = بيع ▼');
      } else if (kind === 'fib-channel') {
        onStatus?.(points.length === 2 ? 'المس نقطة عرض القناة' : 'المس النقطة الثانية');
      } else {
        onStatus?.('المس النقطة الثانية');
      }
      requestAnimationFrame(() => drawRef.current());
      return true;
    }
    // Merged position tool (owner): direction from the gesture — second point
    // below entry = stop below = LONG; above entry = stop above = SHORT.
    // Saved as legacy long/short so rendering/handles stay identical.
    const saveTool = kind === 'position'
      ? (points[1] && points[0] && points[1].price < points[0].price ? 'long' : 'short')
      : kind;
    pushDrawingHistory();
    setUserDrawings((prev) => {
      const next = [...prev, { id: `u${Date.now()}-${prev.length}-${Math.floor(Math.random() * 1e6)}`, tool: saveTool, points, color: style?.color, width: style?.width, dash: style?.dash === true }];
      persistDrawings(next);
      return next;
    });
    pendingRef.current = null;
    previewRef.current = null;
    if (isHarmonic) {
      const read = classifyManualHarmonic(points.map((q) => q.price));
      onStatus?.(!read || read.name === '—'
        ? '✧ هارمونك يدوي — النسب مش على نموذج معروف'
        : `✧ ${read.name} · جودة ${read.score}% · ${read.passes}/${read.checks}`);
    } else if (isElliott) {
      const pr = points.map((q) => q.price);
      const dirUp = pr[1] >= pr[0];
      const issues: string[] = [];
      if (kind !== 'wave3' && (dirUp ? pr[2] < pr[0] : pr[2] > pr[0])) issues.push('الموجة 2 تجاوزت 100% من 1');
      const w1 = Math.abs(pr[1] - pr[0]); const w3 = Math.abs(pr[3] - pr[2]); const w5 = Math.abs(pr[5] - pr[4]);
      if (kind !== 'wave3' && w3 < w1 && w3 < w5) issues.push('الموجة 3 هي الأقصر');
      if (kind !== 'wave3' && (dirUp ? pr[4] < pr[1] : pr[4] > pr[1])) issues.push('الموجة 4 دخلت على 1');
      onStatus?.(kind === 'wave3'
        ? '🌊 تم رسم التصحيح A-B-C'
        : issues.length ? `⚠ ${issues.join(' · ')}` : '🌊 موجي سليم ✓');
    } else {
      onStatus?.(kind.startsWith('fib')
        ? '📐 تم رسم فيبوناتشي'
        : kind === 'long' || kind === 'short' || kind === 'position'
          ? `📊 صفقة ${saveTool === 'long' ? 'شراء ▲' : 'بيع ▼'} — اسحب مقابض الدخول والوقف للتعديل`
          : '📏 تم رسم الخط');
    }
    onDrawingPlaced?.();
    return true;
  };
  drawingClickRef.current = placeDrawingFromChart;

  const panePointFromClient = (clientX: number, clientY: number): { x: number; y: number } | null => {
    const rect = boxRef.current?.getBoundingClientRect();
    if (!rect) return null;
    return { x: clientX - rect.left, y: clientY - rect.top };
  };
  const pointFromClient = (clientX: number, clientY: number) => {
    const pp = panePointFromClient(clientX, clientY);
    return pp ? pointFromChartParam({ point: pp }) : null;
  };
  const DRAG_DRAW_TOOLS = ['trendline', 'ray', 'fib-retrace', 'fib-extension', 'long', 'short', 'position', 'harmonic', 'elliott', 'wave3', 'wave5', 'brush'];
  const onChartPointerDownCapture = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!(e.target instanceof HTMLCanvasElement)) return;
    const pp = panePointFromClient(e.clientX, e.clientY);
    if (!pp) return;
    setPressHandle(pp);
    pressStartRef.current = { x: e.clientX, y: e.clientY };
    const tool = drawingTool;
    if (!tool && !drawingErase) {
      // Press an anchor of the selected drawing and drag it: the point follows
      // the finger (owner), and ↩ in the drawing actions restores it.
      const selId = selectedDrawingRef.current;
      const sel = selId ? userDrawingsRef.current.find((dr) => dr.id === selId) : null;
      if (sel && !sel.locked) {
        let anchorIdx = -1;
        sel.points.forEach((p, i) => {
          const xy = chartXYOfDrawingPoint(p);
          if (xy && Math.hypot(pp.x - xy.x, pp.y - xy.y) <= 30) anchorIdx = i;
        });
        if (anchorIdx >= 0) {
          moveDragRef.current = { id: sel.id, index: anchorIdx };
          // Keep every following move on this element: without the capture
          // the browser can hand the gesture to the chart and pan it instead
          // of moving the anchor (owner: the screen moved with the finger).
          try { (e.target as Element).setPointerCapture?.(e.pointerId); } catch { /* noop */ }
          e.stopPropagation();
          e.preventDefault();
          return;
        }
      }
      // Editing a selected drawing: the touch belongs to the tool, not the chart.
      if (selectedDrawingRef.current) return;
      if (longPressTimerRef.current) window.clearTimeout(longPressTimerRef.current);
      const locked = pp;
      longPressTimerRef.current = window.setTimeout(() => {
        longPressTimerRef.current = null;
        // LONG PRESS ONLY: gold line + concise «why this line» card.
        suppressInspectorClickUntilRef.current = Date.now() + 800;
        clickInspectorRef.current?.(locked.x, locked.y, true);
      }, 600);
      return;
    }
    if (tool && DRAG_DRAW_TOOLS.includes(tool)) {
      e.stopPropagation();
      const pt = pointFromClient(e.clientX, e.clientY);
      const pend = pendingRef.current;
      dragStateRef.current = {
        tool, startX: e.clientX, startY: e.clientY, startPt: pt, moved: false, temp: false,
        basePoints: pend && pend.tool === tool ? [...pend.points] : [],
        brush: tool === 'brush' && pt ? [pt] : [], lastX: e.clientX, lastY: e.clientY,
      };
      if (tool === 'brush' && pt) pendingRef.current = { tool: 'brush', points: [pt] };
      previewRef.current = pp;
    }
  };
  const onChartPointerMoveCapture = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragStateRef.current;
    const pp = panePointFromClient(e.clientX, e.clientY);
    if (!pp) return;
    const mv = moveDragRef.current;
    if (mv) {
      // Preview on the canvas only; React state is committed once on release.
      e.stopPropagation();
      e.preventDefault();
      const pt = pointFromClient(e.clientX, e.clientY);
      if (pt) {
        movePreviewRef.current = { id: mv.id, index: mv.index, point: pt };
        scheduleDraw();
      }
      return;
    }
    if (drag) {
      if (Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY) > 6) drag.moved = true;
      // The chart must never pan while a drawing is in progress, even for the
      // first few pixels (owner: the screen shifted under the finger).
      e.stopPropagation();
      if (!drag.moved) return;
      const nowMs = performance.now();
      if (nowMs - lastMoveDrawRef.current < 50) return;
      lastMoveDrawRef.current = nowMs;
      setPressHandle(pp);
      previewRef.current = pp;
      const pt = pointFromClient(e.clientX, e.clientY);
      if (!pt) return;
      if (drag.tool === 'brush') {
        if (Math.hypot(e.clientX - drag.lastX, e.clientY - drag.lastY) > 4) {
          drag.brush.push(pt);
          drag.lastX = e.clientX; drag.lastY = e.clientY;
          pendingRef.current = { tool: 'brush', points: [...drag.brush] };
          drawRef.current();
        }
      } else if (drag.tool === 'harmonic' || (drag.tool === 'elliott' || drag.tool === 'wave3' || drag.tool === 'wave5')) {
        const pts = drag.temp && drag.basePoints.length
          ? [...drag.basePoints.slice(0, -1), pt]
          : drag.temp
            ? [pt]
            : [...drag.basePoints, pt];
        drag.basePoints = pts;
        drag.temp = true;
        pendingRef.current = { tool: drag.tool, points: pts };
        drawRef.current();
      } else {
        const pts = drag.basePoints.length ? [...drag.basePoints, pt] : (drag.startPt ? [drag.startPt, pt] : [pt]);
        pendingRef.current = { tool: drag.tool, points: pts };
        drawRef.current();
      }
      return;
    }
    // No armed tool: a real pan cancels the long-press inspector.
    const st = pressStartRef.current;
    if (st && Math.hypot(e.clientX - st.x, e.clientY - st.y) > 14) {
      if (longPressTimerRef.current) { window.clearTimeout(longPressTimerRef.current); longPressTimerRef.current = null; }
      if (Math.hypot(e.clientX - st.x, e.clientY - st.y) > 40) setPressHandle(null);
    }
  };
  const finishChartPointer = (e: React.PointerEvent<HTMLDivElement>, commit: boolean) => {
    if (longPressTimerRef.current) { window.clearTimeout(longPressTimerRef.current); longPressTimerRef.current = null; }
    if (hoverTimerRef.current) { window.clearTimeout(hoverTimerRef.current); hoverTimerRef.current = null; }
    if (hoverCardRef.current) { hoverCardRef.current = false; setInspector(null); }
    const drag = dragStateRef.current;
    dragStateRef.current = null;
    pressStartRef.current = null;
    setPressHandle(null);
    const mv = moveDragRef.current;
    moveDragRef.current = null;
    if (mv) {
      const preview = movePreviewRef.current;
      movePreviewRef.current = null;
      if (commit && preview && preview.id === mv.id) {
        pushDrawingHistory();
        setUserDrawings((prev) => {
          const next = prev.map((dr) => dr.id === mv.id
            ? { ...dr, points: dr.points.map((p, i) => (i === mv.index ? preview.point : p)) }
            : dr);
          persistDrawings(next);
          return next;
        });
        onStatus?.('✓ تم نقل نقطة الرسمة');
      } else {
        scheduleDraw();
      }
      suppressClickUntilRef.current = Date.now() + 300;
      suppressInspectorClickUntilRef.current = Date.now() + 300;
      return;
    }
    if (!drag) return;
    if (!commit || !drag.moved) {
      if (drag.tool === 'brush') pendingRef.current = null;
      else if ((drag.tool === 'harmonic' || (drag.tool === 'elliott' || drag.tool === 'wave3' || drag.tool === 'wave5')) && drag.temp) {
        pendingRef.current = drag.basePoints.length > 1 ? { tool: drag.tool, points: drag.basePoints.slice(0, -1) } : null;
      } else pendingRef.current = drag.basePoints.length ? { tool: drag.tool, points: drag.basePoints } : null;
      previewRef.current = null;
      return;
    }
    e.stopPropagation();
    suppressClickUntilRef.current = Date.now() + 600;
    const pp = panePointFromClient(e.clientX, e.clientY);
    if (drag.tool === 'brush') {
      const pts = drag.brush;
      pendingRef.current = null;
      previewRef.current = null;
      if (pts.length) {
        const style = drawingStyleRef.current;
        setUserDrawings((prev) => {
          const next = [...prev, { id: `u${Date.now()}-${prev.length}`, tool: 'brush', points: pts, color: style?.color, width: style?.width, dash: style?.dash === true }];
          persistDrawings(next);
          return next;
        });
        onStatus?.('🖌 تم رسم الفرشاة الحرة');
        onDrawingPlaced?.();
      }
      drawRef.current();
      return;
    }
    if (drag.tool === 'harmonic' || (drag.tool === 'elliott' || drag.tool === 'wave3' || drag.tool === 'wave5')) {
      pendingRef.current = drag.basePoints.length > 1 ? { tool: drag.tool, points: drag.basePoints.slice(0, -1) } : null;
      previewRef.current = null;
      if (pp) placeDrawingFromChart({ point: pp }, true);
      return;
    }
    // Two-point tools: drag defines both ends (or completes the tapped first point).
    pendingRef.current = drag.basePoints.length ? { tool: drag.tool, points: drag.basePoints } : null;
    previewRef.current = null;
    if (!drag.basePoints.length && drag.startPt) {
      const sxy = chartXYOfDrawingPoint(drag.startPt);
      if (sxy) placeDrawingFromChart({ point: sxy }, true);
    }
    if (pp) placeDrawingFromChart({ point: pp }, true);
  };

  const handleCanvasClick = (event: React.MouseEvent<HTMLCanvasElement>) => {
    // Drawing placement is routed through the chart click event so panning
    // never drops a point; the overlay must not add a pivot on the same tap.
    if (drawingTool) return;
    if (Date.now() <= suppressInspectorClickUntilRef.current) return;
    const picking = gannPicker === 'sq9' || gannPicker === 'fan';
    if (!picking && !pivotPicker && gannCfg.pivotMode !== 'manual') {
      const r0 = event.currentTarget.getBoundingClientRect();
      clickInspectorRef.current?.(event.clientX - r0.left, event.clientY - r0.top, false);
      return;
    }
    if (!picking && !pivotPicker && gannCfg.pivotMode !== 'manual') return;
    if (!chartRef.current || !candleRef.current || !bars.length) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const logical = chartRef.current.timeScale().coordinateToLogical(x);
    const price = candleRef.current.coordinateToPrice(y);
    if (logical == null || price == null) return;
    const index = Math.max(0, Math.min(bars.length - 1, Math.round(logical)));
    const bar = bars[index];
    if (picking) {
      const highY = candleRef.current.priceToCoordinate(bar.h);
      const lowY = candleRef.current.priceToCoordinate(bar.l);
      const highDist = highY == null ? Infinity : Math.abs(y - highY);
      const lowDist = lowY == null ? Infinity : Math.abs(y - lowY);
      // A click nearer the high snaps to a low pivot; nearer the low snaps to a high pivot.
      const snappedPrice = highDist <= lowDist ? bar.h : bar.l;
      const pivotData: ManualPivot = { index, time: bar.t, ts: bar.ts, price: snappedPrice };
      if (gannPicker === 'sq9') onAddSq9Pivot(pivotData, true);
      else onAddFanPivot(pivotData, true);
      return;
    }
    onManualPivot({ index, time: bar.t, ts: bar.ts, price });
  };

  const zoom = useCallback((dir: 'in' | 'out') => {
    const ts = chartRef.current?.timeScale();
    if (!ts) return;
    let zoomed = false;
    try {
      if (dir === 'in') { ts.zoomIn(); zoomed = true; }
      else { ts.zoomOut(); zoomed = true; }
    } catch { /* fall back to a logical range adjustment */ }
    if (!zoomed) {
      try {
        const range = ts.getVisibleLogicalRange();
        if (range) {
          const mid = (range.from + range.to) / 2;
          const factor = dir === 'in' ? 0.8 : 1.25;
          const half = ((range.to - range.from) / 2) * factor;
          ts.setVisibleLogicalRange({ from: mid - half, to: mid + half });
        }
      } catch { /* keep the current view */ }
    }
    requestAnimationFrame(() => drawRef.current());
  }, []);

  useEffect(() => {
    if (!target || !Number.isFinite(target.token)) return;
    if (targetTokenRef.current === target.token) return;
    const chart = chartRef.current;
    if (!ready || !chart || !bars.length) return;
    targetTokenRef.current = target.token;
    const index = Math.max(0, Math.min(bars.length - 1, target.index ?? bars.length - 1));
    try {
      const ts = chart.timeScale();
      let barSpacing = 7;
      try { barSpacing = Number(ts.options()?.barSpacing) || 7; } catch { barSpacing = 7; }
      const width = Math.max(320, boxRef.current?.clientWidth || 800);
      const span = Math.max(8, Math.min(140, Math.round(width / Math.max(3, barSpacing))));
      const range = { from: index - Math.round(span * 0.4), to: index + Math.round(span * 0.7) };
      ts.setVisibleLogicalRange(range);
      visibleRef.current = range;
      setVisibleRange(range);
    } catch { /* keep the current view */ }
    requestAnimationFrame(() => drawRef.current());
  }, [target?.token, target?.index, ready, bars.length]);

  // Auto-fit the whole pattern after a setup jump (runs after the target range is applied).
  const fitTokenRef = useRef(0);
  useEffect(() => {
    if (!fitRequest || fitRequest === fitTokenRef.current) return;
    fitTokenRef.current = fitRequest;
    const timer = window.setTimeout(() => {
      try { chartRef.current?.timeScale().fitContent(); } catch { /* keep the current view */ }
      drawRef.current();
    }, 220);
    return () => window.clearTimeout(timer);
  }, [fitRequest]);

  // 0.4s gold quote-simulation laser, driven by rAF so it stays smooth on mobile.
  const laserRef = useRef({ token: 0, start: 0 });
  const laserRafRef = useRef(0);
  useEffect(() => {
    if (!laserToken || laserRef.current.token === laserToken) return;
    laserRef.current = { token: laserToken, start: performance.now() };
    const tick = () => {
      const elapsed = performance.now() - laserRef.current.start;
      drawRef.current();
      if (elapsed < 400) laserRafRef.current = requestAnimationFrame(tick);
      else canvasRef.current?.parentElement?.setAttribute('data-laser-verified', 'true');
    };
    cancelAnimationFrame(laserRafRef.current);
    laserRafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(laserRafRef.current);
  }, [laserToken]);

  useEffect(() => {
    const firstRun = !autoAnchorMountedRef.current;
    autoAnchorMountedRef.current = true;
    if (firstRun || !autoAnchorSeq) return;
    const current = barsRef.current;
    if (!current.length) return;
    const from = Math.max(0, Math.min(current.length - 1, Math.floor(visibleRef.current?.from ?? 0)));
    const to = Math.max(from, Math.min(current.length - 1, Math.ceil(visibleRef.current?.to ?? current.length - 1)));
    const anchors = autoAnchorPivots(current, from, to);
    if (!anchors) return;
    const { kind, onAddSq9Pivot: addSq9, onAddFanPivot: addFan } = autoAnchorRef.current;
    if (kind === 'sq9') {
      addSq9({ ...anchors.high, mark: 'HIGH' } as ManualPivot, true);
      addSq9({ ...anchors.low, mark: 'LOW' } as ManualPivot, true);
    } else if (kind === 'fan') {
      // Swing-anchored fans stay one-directional (the pair already frames both
      // sides); only a manual tap draws up + down from the same price.
      addFan({ ...anchors.high, mark: 'HIGH' } as ManualPivot, true, false);
      addFan({ ...anchors.low, mark: 'LOW' } as ManualPivot, true, false);
    }
  }, [autoAnchorSeq]);

  const badgeInspectorTime = inspector?.badge ? (() => {
    const parsed = Date.parse(inspector.badge.time) / 1000;
    return formatChartTime(parsed) || inspector.badge.time;
  })() : '';


  return (
    <div
      className={`relative h-full w-full overflow-hidden bg-ink ${drawingTool || drawingErase || selectedDrawingId || pivotPicker || gannPicker || gannCfg.pivotMode === 'manual' ? 'touch-none' : ''}`}
      onPointerDownCapture={onChartPointerDownCapture}
      onPointerMoveCapture={onChartPointerMoveCapture}
      onPointerUpCapture={(e) => finishChartPointer(e, true)}
      onPointerCancelCapture={(e) => finishChartPointer(e, false)}
      dir="ltr"
      data-chart-target={target ? target.id : ''}
      data-scan-stage="2"
      data-history-page-size="1000"
      data-ai-fusion-count={fusionSetups.length}
      data-institutional-hits={institutionalCounts.total}
      data-smt-count={institutionalCounts.smt}
      data-amd-count={institutionalCounts.amd}
      data-unicorn-count={institutionalCounts.unicorn}
      data-drawing-erase={drawingErase ? 'true' : 'false'}
      data-drawings-hidden={drawingsHidden ? 'true' : 'false'}
      data-selected-drawing={selectedDrawingId || ''}
    >
      <div ref={boxRef} className="absolute inset-0" />
      <canvas
        ref={canvasRef}
        onClick={handleCanvasClick}
        className={`absolute inset-0 z-10 ${!drawingTool && (pivotPicker || gannPicker || gannCfg.pivotMode === 'manual') ? 'cursor-crosshair pointer-events-auto' : 'pointer-events-none'}`}
      />
      {demoPositions.map((pos) => {
        if (!ready || !candleRef.current) return null;
        const draft = demoDrafts[pos.id] || {};
        const slPrice = draft.sl ?? pos.sl;
        const tpPrice = draft.tp1 ?? pos.tp1;
        const yFor = (price: number) => { try { return candleRef.current?.priceToCoordinate(price) ?? null; } catch { return null; } };
        const entryY = yFor(pos.entry);
        const slY = yFor(slPrice);
        const tpY = yFor(tpPrice);
        const boxH = boxRef.current?.clientHeight ?? 0;
        const chartW = boxRef.current?.clientWidth ?? 0;
        // Pin the tags to the ENTRY CANDLE (owner): they travel only with
        // pan/zoom — never floating at the left margin or drifting with PnL.
        const entryBarTime = (() => {
          const all = barsRef.current;
          if (!all.length || !pos.entryTs) return 0;
          let idx = -1;
          for (let i = 0; i < all.length; i++) {
            const bt = Number(all[i].ts) || Date.parse(String(all[i].t)) / 1000 || 0;
            if (bt <= pos.entryTs) idx = i; else break;
          }
          return idx >= 0 ? (Number(all[idx].ts) || Date.parse(String(all[idx].t)) / 1000 || 0) : 0;
        })();
        let entryX: number | null = null;
        if (entryBarTime > 0) {
          try { entryX = chartRef.current?.timeScale().timeToCoordinate(entryBarTime as never) ?? null; } catch { entryX = null; }
        }
        // Entry candle off-chart (panned away / not loaded / replay before open): hide.
        if (entryX == null || entryX < 0 || entryX > chartW - 76) return null;
        const pinnedLeft = Math.max(10, Math.min(entryX, Math.max(10, chartW - 86)));
        const expandLeft = entryX > chartW * 0.55;
        const tagTransform = (expanded: boolean) => expanded
          ? (expandLeft ? 'translate(calc(-100% - 10px),-50%)' : 'translate(10px,-50%)')
          : 'translate(-50%,-50%)';
        const zoneHot = !!expandedDemoTag?.startsWith(pos.id);
        const startDrag = (e: React.PointerEvent, kind: 'sl' | 'tp') => {
          e.preventDefault();
          e.stopPropagation();
          try { (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); } catch { /* optional */ }
          demoDragRef.current = { id: pos.id, kind, startY: e.clientY, moved: false };
        };
        const moveDrag = (e: React.PointerEvent, kind: 'sl' | 'tp') => {
          const drag = demoDragRef.current;
          if (!drag || drag.id !== pos.id || drag.kind !== kind) return;
          if (Math.abs(e.clientY - drag.startY) > 4) drag.moved = true;
          const rect = boxRef.current?.getBoundingClientRect();
          if (!rect) return;
          const price = candleRef.current?.coordinateToPrice(e.clientY - rect.top);
          if (price == null || !Number.isFinite(price)) return;
          const snapped = Math.round(price / unit) * unit;
          setDemoDrafts((prev) => ({ ...prev, [pos.id]: { ...prev[pos.id], [kind === 'sl' ? 'sl' : 'tp1']: snapped } }));
        };
        const endDrag = (kind: 'sl' | 'tp') => {
          const drag = demoDragRef.current;
          demoDragRef.current = null;
          if (!drag || drag.id !== pos.id) return;
          if (!drag.moved) { onSelectDemoPosition?.(pos.id); return; }
          const current = demoDraftsRef.current[pos.id];
          const value = kind === 'sl' ? current?.sl : current?.tp1;
          if (value != null) onModifyDemoPosition?.(pos.id, kind === 'sl' ? { sl: value } : { tp1: value });
          setDemoDrafts((prev) => { const next = { ...prev }; delete next[pos.id]; return next; });
        };
        const dragTag = (kind: 'sl' | 'tp', price: number, amount: number, color: string, bg: string) => (
          <div
            key={`${pos.id}-${kind}`}
            data-demo-tag={kind}
            data-demo-drag={kind}
            className={`demo-position-tag demo-drag-tag${expandedDemoTag === `${pos.id}-${kind}` ? '' : ' demo-tag-mini'}`}
            style={{ top: yFor(price) ?? -100, left: pinnedLeft, transform: tagTransform(expandedDemoTag === `${pos.id}-${kind}`), borderColor: color, color, background: bg, display: expandedDemoTag && expandedDemoTag.startsWith(pos.id) && expandedDemoTag !== `${pos.id}-${kind}` ? 'none' : undefined }}
            onPointerEnter={() => enterDemoTag(`${pos.id}-${kind}`)}
            onPointerLeave={() => { if (!demoDragRef.current) leaveDemoTag(); }}
            onPointerDown={(e) => { enterDemoTag(`${pos.id}-${kind}`); startDrag(e, kind); }}
            onPointerMove={(e) => moveDrag(e, kind)}
            onPointerUp={() => endDrag(kind)}
            onPointerCancel={() => { demoDragRef.current = null; }}
            role="button"
            aria-label={kind === 'sl' ? 'سحب لتعديل وقف الخسارة' : 'سحب لتعديل جني الربح'}
          >
            <span translate="no" className="demo-tag-text">{draft[kind === 'sl' ? 'sl' : 'tp1'] != null ? `$${fmt(price, unit)}` : `${pos.lot} · ${amount >= 0 ? '+' : ''}${amount.toFixed(2)} USD`}</span>
            <span aria-hidden="true" className="opacity-70">⠿</span>
          </div>
        );
        return (
          <div key={pos.id} className="contents">
            {entryY != null && tpY != null && entryY >= 0 && entryY <= boxH && tpY >= 0 && tpY <= boxH && (
              <div className="pointer-events-none absolute" style={{ left: pinnedLeft, right: 76, top: Math.min(entryY, tpY), height: Math.max(1, Math.abs(tpY - entryY)), background: zoneHot ? 'rgba(52,211,153,.24)' : 'rgba(52,211,153,.15)', boxShadow: `inset 0 0 0 1px rgba(52,211,153,${zoneHot ? .55 : .3})` }} />
            )}
            {entryY != null && slY != null && entryY >= 0 && entryY <= boxH && slY >= 0 && slY <= boxH && (
              <div className="pointer-events-none absolute" style={{ left: pinnedLeft, right: 76, top: Math.min(entryY, slY), height: Math.max(1, Math.abs(slY - entryY)), background: zoneHot ? 'rgba(251,113,133,.24)' : 'rgba(251,113,133,.15)', boxShadow: `inset 0 0 0 1px rgba(251,113,133,${zoneHot ? .55 : .3})` }} />
            )}
            {entryY != null && entryY >= 0 && entryY <= boxH && (
              <div className="pointer-events-none absolute" style={{ left: pinnedLeft, right: 76, top: entryY }}><div className="border-t-2 border-dashed border-[#F5C542]/80" /></div>
            )}
            {entryY != null && slY != null && tpY != null && entryY >= 0 && entryY <= boxH && slY >= 0 && slY <= boxH && tpY >= 0 && tpY <= boxH && (
              <div className="pointer-events-none absolute w-px bg-[#F5C542]/70" style={{ left: pinnedLeft, top: Math.min(entryY, slY, tpY), height: Math.max(1, Math.abs(Math.max(entryY, slY, tpY) - Math.min(entryY, slY, tpY))) }} />
            )}
            {slY != null && slY >= 0 && slY <= boxH && dragTag('sl', slPrice, pos.pnlAtSl, '#FB923C', 'rgba(67,32,4,.92)')}
            {tpY != null && tpY >= 0 && tpY <= boxH && dragTag('tp', tpPrice, pos.pnlAtTp, '#34D399', 'rgba(4,47,46,.92)')}
            {entryY != null && entryY >= 0 && entryY <= boxH && (
              <div
                data-demo-position-tag={pos.id}
                data-demo-entry-x={Math.round(entryX)}
                className={`demo-position-tag${expandedDemoTag === `${pos.id}-entry` ? '' : ' demo-tag-mini'}`}
                style={{
                  top: entryY,
                  left: pinnedLeft,
                  display: expandedDemoTag && expandedDemoTag.startsWith(pos.id) && expandedDemoTag !== `${pos.id}-entry` ? 'none' : undefined,
                  transform: tagTransform(expandedDemoTag === `${pos.id}-entry`),
                  borderColor: pos.pnl >= 0 ? 'rgba(52,211,153,.8)' : 'rgba(251,113,133,.8)',
                  color: pos.pnl >= 0 ? '#6EE7B7' : '#FDA4AF',
                }}
                onPointerEnter={() => enterDemoTag(`${pos.id}-entry`)}
                onPointerLeave={leaveDemoTag}
                onClick={() => { enterDemoTag(`${pos.id}-entry`); onSelectDemoPosition?.(pos.id); }}
                role="button"
                aria-label="اختيار الصفقة التجريبية"
              >
                <span translate="no" className={`demo-tag-text ${pos.side === 'buy' ? 'text-emerald-300' : 'text-rose-300'}`}>{pos.side === 'buy' ? '+' : '−'}{pos.lot} · {pos.pnl >= 0 ? '+' : ''}{pos.pnl.toFixed(2)} USD</span>
                <span aria-hidden="true" className="demo-tag-mini-glyph">{pos.side === 'buy' ? '▲' : '▼'}</span>
                <button
                  type="button"
                  aria-label={pos.side === 'buy' ? 'إغلاق صفقة الشراء التجريبية' : 'إغلاق صفقة البيع التجريبية'}
                  data-demo-tag-close={pos.id}
                  onClick={(e) => { e.stopPropagation(); onCloseDemoPosition?.(pos.id); }}
                >
                  ✕
                </button>
              </div>
            )}
          </div>
        );
      })}
      {elliott.scenarios.length > 0 && (
        <div className="elliott-scenario-legend" data-elliott-scenario-legend="true" dir="rtl">
          {elliott.scenarios.map((scenario) => (
            <span key={scenario.id} data-scenario-role={scenario.role} title={`Invalidation ${fmt(scenario.invalidation, unit)}`}>
              <i style={{ background: scenario.color }} />
              <b>{scenario.role === 'primary' ? 'الأساسي' : 'البديل'}</b>
              {scenario.rare && <em>RARE</em>}
            </span>
          ))}
        </div>
      )}
      {institutionalHits.length > 0 && (
        <div
          data-institution-strip="true"
          dir="ltr"
          translate="no"
          className="pointer-events-none absolute left-2 top-1 z-20 flex max-w-[70%] flex-wrap gap-1"
        >
          {institutionalHits.slice(0, 3).map((signal, index) => (
            <span
              key={`${signal.id}-${index}`}
              data-institutional-chip={String(signal.module ?? '')}
              className="rounded border border-gold/50 bg-[rgba(11,15,26,.55)] px-1.5 py-0.5 text-[9px] font-bold text-gold shadow-[0_0_8px_rgba(240,185,48,.2)]"
            >
              {String(signal.moduleLabel ?? signal.title ?? signal.module ?? '')} · {signal.probability}%
            </span>
          ))}
        </div>
      )}
      {(() => {
        const chips: Array<{ key: string; label: string; action: () => void }> = [];
        if (layers.gpl) chips.push({ key: 'gpl', label: 'GPL 🪐', action: () => onToggleLayer('gpl') });
        if (gannCfg.showFan) chips.push({ key: 'fan', label: 'Fan ◢', action: () => onToggleFan?.() });
        const smcKeys = ['structure', 'orderBlocks', 'fvg', 'equal', 'strength'] as const;
        if (smcKeys.some((k) => layers[k])) chips.push({ key: 'smc', label: 'SMC', action: () => smcKeys.forEach((k) => { if (layers[k]) onToggleLayer(k); }) });
        if (layers.elliott) chips.push({ key: 'elliott', label: 'Elliott', action: () => onToggleLayer('elliott') });
        if (layers.harmonic) chips.push({ key: 'harmonic', label: 'Harmonics', action: () => onToggleLayer('harmonic') });
        if (layers.liquidity) chips.push({ key: 'liquidity', label: 'Liquidity', action: () => onToggleLayer('liquidity') });
        if (layers.manipulation) chips.push({ key: 'manipulation', label: 'Manipulation', action: () => onToggleLayer('manipulation') });
        if (orderFlow.profile.enabled) chips.push({ key: 'profile', label: 'Profile', action: () => onToggleFlowTool?.('profile') });
        if (orderFlow.delta.enabled) chips.push({ key: 'delta', label: 'Delta', action: () => onToggleFlowTool?.('delta') });
        if (orderFlow.sweep.enabled) chips.push({ key: 'sweep', label: 'Sweep', action: () => onToggleFlowTool?.('sweep') });
        if (orderFlow.replay.enabled) chips.push({ key: 'replay', label: 'Replay', action: () => onToggleFlowTool?.('replay') });
        if (!chips.length) return null;
        return (
          <div
            data-active-chips="true"
            dir="ltr"
            className={`pointer-events-none absolute left-2 z-20 flex max-w-[75%] flex-wrap gap-1 ${institutionalHits.length ? 'top-9' : 'top-1'}`}
          >
            {chips.map((chip) => (
              <button
                key={chip.key}
                type="button"
                data-active-chip={chip.key}
                onClick={chip.action}
                className="pointer-events-auto flex items-center gap-1 rounded-full border border-gold/50 bg-[rgba(11,15,26,.55)] px-2 py-0.5 text-[9px] font-bold text-slate-200"
              >
                <span translate="no">{chip.label}</span>
                <span aria-hidden="true" className="text-slate-400">✕</span>
              </button>
            ))}
          </div>
        );
      })()}
      {orderFlow.delta.enabled && orderFlow.delta.netDeltaBar && (
        <div data-delta-bar="true" className="pointer-events-none absolute bottom-6 left-2 z-20 w-44 rounded-md border border-line bg-[rgba(11,15,26,.55)] p-1.5 text-[9px]" translate="no">
          <div className="mb-1 flex justify-between text-slate-400"><span>BUY {deltaData.buyPct.toFixed(0)}%</span><span>NET {deltaData.net >= 0 ? '+' : ''}{fmt(deltaData.net, unit)}</span><span>SELL {deltaData.sellPct.toFixed(0)}%</span></div>
          <div className="flex h-1.5 overflow-hidden rounded">
            <div className="bg-emerald-500" style={{ width: `${deltaData.buyPct}%` }} />
            <div className="bg-rose-500" style={{ width: `${deltaData.sellPct}%` }} />
          </div>
        </div>
      )}
      {flowAlert && (
        <div
          dir="ltr"
          data-flow-alert-toast="true"
          translate="no"
          className="pointer-events-none absolute right-10 top-14 z-30 rounded-md border border-gold/60 bg-[rgba(11,15,26,.55)] px-2 py-1 text-[11px] font-bold text-gold shadow-lg"
        >
          {flowAlert}
        </div>
      )}
      {orderFlow.replay.enabled && (
        <div
          dir="ltr"
          data-replay-bar="true"
          className="absolute bottom-16 left-1/2 z-30 flex -translate-x-1/2 items-center gap-1 rounded-lg border border-line bg-[rgba(11,15,26,.55)] px-2 py-1.5 text-[10px] text-slate-200 shadow-xl"
        >
          <button
            type="button"
            data-replay="play"
            aria-label={replayPlaying ? t('flow.pause') : t('flow.play')}
            title={replayPlaying ? t('flow.pause') : t('flow.play')}
            onClick={() => setReplayPlaying((v) => !v)}
            className="flex h-6 min-w-6 items-center justify-center rounded border border-line px-1 text-slate-100 hover:border-gold hover:text-gold"
          >
            {replayPlaying ? '⏸' : '▶'}
          </button>
          <button
            type="button"
            data-replay="next"
            aria-label={t('flow.next')}
            title={t('flow.next')}
            onClick={() => setReplayIndex((v) => Math.max(0, Math.min(bars.length - 1, (v ?? bars.length - 1) + 1)))}
            className="flex h-6 min-w-6 items-center justify-center rounded border border-line px-1 text-slate-100 hover:border-gold hover:text-gold"
            translate="no"
          >
            +1
          </button>
          {[1, 2, 5, 10].map((n) => (
            <button
              key={n}
              type="button"
              data-replay={`speed-${n}`}
              aria-pressed={replaySpeed === n}
              onClick={() => setReplaySpeed(n)}
              className={`flex h-6 min-w-7 items-center justify-center rounded border px-1 hover:border-gold hover:text-gold ${replaySpeed === n ? 'border-gold text-gold' : 'border-line text-slate-400'}`}
              translate="no"
            >
              {n}x
            </button>
          ))}
          <button
            type="button"
            data-replay="exit"
            aria-label={t('flow.exit')}
            title={t('flow.exit')}
            onClick={() => onReplayExit?.()}
            className="flex h-6 min-w-6 items-center justify-center rounded border border-line px-1 text-slate-400 hover:border-gold hover:text-gold"
          >
            ✕
          </button>
          <span className="hidden text-slate-500 sm:inline" translate="no">{t('flow.replayHint')}</span>
        </div>
      )}
      {pressHandle && (
        <div data-press-handle="true" className="pointer-events-none absolute z-40" style={{ left: pressHandle.x, top: pressHandle.y }}>
          <div className="absolute h-[68px] w-[68px] -translate-x-1/2 rounded-full border-2 border-gold shadow-[0_0_18px_rgba(245,192,66,.45)]" style={{ top: -86 }} />
          <div className="absolute left-1/2 top-[-18px] h-[18px] w-px -translate-x-1/2 bg-gold/80" />
          <div className="absolute h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-gold bg-[rgba(11,15,26,.65)]" />
        </div>
      )}
      {inspector && (() => {
        const ar = arUI;
        const isLong = inspector.mode === 'long';
        const info = inspector.badge;
        const plan = info?.plan;
        const why: string[] = Array.isArray(info?.why) ? info.why : (Array.isArray(inspector.why) ? inspector.why : []);
        const dirOfPlan = String(plan?.direction || '');
        const planDirLabel = /long|صعود/i.test(dirOfPlan)
          ? (ar ? 'صعودي ▲' : 'Long ▲')
          : /short|هبوط/i.test(dirOfPlan)
            ? (ar ? 'هبوطي ▼' : 'Short ▼')
            : dirOfPlan;
        const planDirClass = /short|هبوط/i.test(dirOfPlan) ? 'text-rose-400' : 'text-emerald-400';
        const zoneKind = info?.zone ? info.zone : '';
        const title = isLong
          ? (ar ? 'لماذا هذا الخط؟' : 'Why this line?')
          : plan
            ? (ar ? 'بطاقة الأهداف' : 'Targets card')
            : (zoneKind && zoneKind !== 'target' && zoneKind !== 'line')
              ? (ar ? 'بطاقة المنطقة' : 'Zone card')
              : (ar ? 'بطاقة سريعة' : 'Quick card');
        const fullDetail = info ? String(info.fullDetail || info.detail || '') : '';
        const quickDetail = info && !plan && !why.length ? String(info.detail || '').slice(0, 200) : '';
        // Always docked at the bottom of the chart, just above the main
        // square (owner): no more flipping to the top.
        return (
        <div
          dir={ar ? 'rtl' : 'ltr'}
          data-inspector="true"
          data-inspector-mode={isLong ? 'long' : 'quick'}
          data-inspector-kind={info ? (plan ? 'targets' : (zoneKind || 'candle')) : 'line'}
          className={`chart-setup-card absolute inset-x-2 z-30 max-h-[44%] overflow-y-auto rounded-xl border border-gold/50 bg-[rgba(11,15,26,.9)] p-3 text-[10px] shadow-2xl backdrop-blur-md bottom-2 ${isLong ? 'pointer-events-auto' : 'pointer-events-none'}`}
        >
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <span className="font-bold text-gold">{title}</span>
            <button
              type="button"
              aria-label={t('inspector.close')}
              onClick={() => setInspector(null)}
              className="flex min-h-7 min-w-7 items-center justify-center rounded text-slate-400 hover:text-gold"
            >
              ✕
            </button>
          </div>
          {/* Every active school, with the one owning this data highlighted. */}
          <div className="mb-1.5 flex flex-wrap gap-1" data-inspector-schools="true">
            {SCHOOLS.filter((sc) => sc.id !== 'omni').map((sc) => {
              const on = (Object.keys(isolationLayers(sc.id)) as Array<keyof typeof layers>).some((k) => layers[k]);
              if (!on) return null;
              const source = String(info?.source || '').toLowerCase();
              const owner = !source ? null
                : /sq9|gann|astro|planet|degree|fan/.test(source) ? 'gann'
                  : /fvg|order block|bos|choch|liquidity|bsl|ssl|support|resistance|demand|supply/.test(source) ? 'smc'
                    : /elliott|wave/.test(source) ? 'elliott'
                      : /harmonic|gartley|bat|butterfly|crab|cypher|shark/.test(source) ? 'harmonics'
                        : null;
              return (
                <span
                  key={sc.id}
                  data-inspector-school={sc.id}
                  data-inspector-school-owner={owner === sc.id ? 'true' : 'false'}
                  className={`flex items-center gap-0.5 rounded border px-1 text-[8px] font-bold ${owner === sc.id ? 'bg-gold/20' : ''}`}
                  style={{ borderColor: sc.color, color: sc.color }}
                >
                  <span aria-hidden="true">{sc.icon}</span>
                  <span translate="no">{sc.short}</span>
                </span>
              );
            })}
          </div>
          {info ? (
            <>
              <div className="mb-1.5 flex flex-wrap items-baseline gap-x-2 border-b border-line pb-1.5 text-gold">
                <span translate="no" className="font-bold">{info.source}</span>
                <span translate="no">${fmt(info.price, unit)}</span>
                {Number.isFinite(inspector.distance) && inspector.distance !== 0 && (
                  <span translate="no" className={inspector.distance >= 0 ? 'text-emerald-400' : 'text-rose-400'}>
                    {`${inspector.distance >= 0 ? '+' : ''}${inspector.distance.toFixed(2)}%`}
                  </span>
                )}
              </div>
              {/* Quick tap on a target badge → concise targets card. On long
                  press the card becomes «لماذا هذا الخط؟»: only the 2-3 why
                  lines + optional «عرض التفاصيل» (owner spec). */}
              {plan && !isLong && (
                <div className="space-y-1" data-inspector-targets="true">
                  {(planDirLabel || plan.school) && (
                    <div className="text-slate-200">
                      {planDirLabel && <span translate="no" className={`font-bold ${planDirClass}`}>{planDirLabel}</span>}
                      {plan.school && <span className="text-slate-400"> · {plan.school}</span>}
                    </div>
                  )}
                  <div className="grid grid-cols-2 gap-1" data-inspector-targets-grid="true">
                    <div className="rounded border border-sky-400/30 bg-sky-500/10 px-1.5 py-1">
                      <span className="text-slate-400">{ar ? 'الدخول' : 'Entry'}: </span>
                      <span translate="no" className="font-bold text-sky-300">{fmt(plan.entry, unit)}</span>
                    </div>
                    <div className="rounded border border-rose-400/30 bg-rose-500/10 px-1.5 py-1">
                      <span className="text-slate-400">{ar ? 'الوقف' : 'SL'}: </span>
                      <span translate="no" className="font-bold text-rose-300">{fmt(plan.sl, unit)}</span>
                    </div>
                    {(plan.targets || []).slice(0, 4).map((tg: { label: string; price: number }) => (
                      <div key={tg.label} className="rounded border border-emerald-400/30 bg-emerald-500/10 px-1.5 py-1">
                        <span className="text-slate-400" translate="no">{tg.label}: </span>
                        <span translate="no" className="font-bold text-emerald-300">{fmt(tg.price, unit)}</span>
                      </div>
                    ))}
                  </div>
                  <div className="flex flex-wrap gap-x-3 gap-y-0.5 pt-0.5 text-slate-300" data-inspector-targets-meta="true">
                    {typeof plan.count === 'number' && plan.count > 0 && (
                      <span>{ar ? 'عدد الصفقات: ' : 'Trades: '}<b translate="no" className="text-gold">{plan.count}</b></span>
                    )}
                    {typeof plan.confidence === 'number' && plan.confidence > 0 && (
                      <span>{ar ? 'الثقة: ' : 'Confidence: '}<b translate="no" className="text-gold">{Math.round(plan.confidence)}%</b></span>
                    )}
                    {typeof plan.hitTp === 'number' && plan.hitTp > 0 && (
                      <span>{ar ? 'وصل إلى: ' : 'Reached: '}<b translate="no" className="text-emerald-300">TP{plan.hitTp}</b></span>
                    )}
                    {typeof plan.rMultiple === 'number' && plan.rMultiple > 0 && (
                      <span translate="no"><b className="text-gold">{plan.rMultiple.toFixed(2)}R</b></span>
                    )}
                  </div>
                </div>
              )}
              {why.length > 0 && (
                <div className={plan && !isLong ? 'mt-2 space-y-0.5 border-t border-line pt-1.5 text-slate-200' : 'space-y-0.5 text-slate-200'} data-inspector-why="true">
                  {why.slice(0, 3).map((line, i) => (
                    <div key={i} className="text-[10px] leading-4">• {line}</div>
                  ))}
                </div>
              )}
              {quickDetail && (
                <div className="mt-1 break-words text-slate-300" data-inspector-detail="true" translate="no">{quickDetail}</div>
              )}
              {!isLong && info.time && !plan && (
                <div className="mt-1 text-[9px] text-slate-500">
                  {ar ? 'الوقت: ' : 'Time: '}<span translate="no">{badgeInspectorTime}</span>
                </div>
              )}
              {isLong && fullDetail && (
                <div className="mt-2">
                  <button
                    type="button"
                    data-inspector-expand="true"
                    aria-expanded={inspectorExpanded}
                    onClick={() => setInspectorExpanded((v) => !v)}
                    className="min-h-8 w-full rounded-lg border border-line bg-panel/60 px-2 text-[10px] font-bold text-slate-200 hover:border-gold/60"
                  >
                    {inspectorExpanded ? (ar ? 'إخفاء التفاصيل' : 'Hide details') : (ar ? 'عرض التفاصيل' : 'Show details')}
                  </button>
                  {inspectorExpanded && (
                    <div
                      data-inspector-details="true"
                      dir="ltr"
                      translate="no"
                      className="mt-1.5 max-h-32 overflow-y-auto rounded-lg border border-line/70 bg-black/30 p-2 text-[9px] leading-4 text-slate-300"
                    >
                      {fullDetail}
                    </div>
                  )}
                </div>
              )}
            </>
          ) : (
            <>
              <div className="mb-2 border-b border-line pb-2" style={{ color: inspector.line.color }}>
                <span translate="no">{`${inspector.line.retrograde ? 'R:' : ''}${inspector.line.name}`}</span>
                <span className="text-slate-400"> · {inspector.line.aspect}</span>
                <span translate="no"> · ${inspector.line.price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
              </div>
              {isLong && why.length > 0 && (
                <div className="space-y-0.5 text-slate-200" data-inspector-why="true">
                  {why.slice(0, 3).map((line, i) => (
                    <div key={i} className="text-[10px] leading-4">• {line}</div>
                  ))}
                </div>
              )}
              {isLong && (
                <button
                  type="button"
                  data-inspector-expand="true"
                  aria-expanded={inspectorExpanded}
                  onClick={() => setInspectorExpanded((v) => !v)}
                  className="mt-2 min-h-8 w-full rounded-lg border border-line bg-panel/60 px-2 text-[10px] font-bold text-slate-200 hover:border-gold/60"
                >
                  {inspectorExpanded ? (ar ? 'إخفاء التفاصيل' : 'Hide details') : (ar ? 'عرض التفاصيل' : 'Show details')}
                </button>
              )}
              {(!isLong || inspectorExpanded) && (
                <div className="mt-2 space-y-1 text-slate-300" data-inspector-details={isLong ? 'true' : undefined}>
                  <div>
                    <span className="text-slate-500">{t('inspector.degree')}: </span>
                    <span translate="no">{`${inspector.degInSign.toFixed(2)}° ${inspector.sign} (${inspector.lon.toFixed(2)}°)`}</span>
                  </div>
                  <div>
                    <span className="text-slate-500">{t('inspector.cycle')}: </span>
                    <span translate="no">{`${inspector.line.cycles} · ${inspector.span}`}</span>
                  </div>
                  <div>
                    <span className="text-slate-500">{t('inspector.math')}: </span>
                    <span translate="no" className="break-words">{inspector.equation}</span>
                  </div>
                  <div>
                    <span className="text-slate-500">Δ%: </span>
                    <span translate="no" className={inspector.distance >= 0 ? 'text-emerald-400' : 'text-rose-400'}>{`${inspector.distance >= 0 ? '+' : ''}${inspector.distance.toFixed(2)}%`}</span>
                  </div>
                </div>
              )}
            </>
          )}
          <button
            type="button"
            data-inspector-ask-ai="true"
            onClick={() => {
              const badgeDetail = info ? String(info.fullDetail || info.detail || '').slice(0, 200) : '';
              const src = info
                ? `${info.source} عند $${fmt(info.price, unit)}${info.plan ? (() => { const p = info.plan; return ` — دخول ${fmt(p.entry, unit)} · وقف ${fmt(p.sl, unit)} · أهداف ${(p.targets || []).map((tg: { label: string; price: number }) => `${tg.label} ${fmt(tg.price, unit)}`).join(' / ')}`; })() : (badgeDetail ? ` — ${badgeDetail}` : '')}`
                : `${inspector.line.name} ${inspector.line.aspect} عند $${fmt(inspector.line.price, unit)} — ${inspector.equation}`;
              const level = info
                ? {
                  source: info.source,
                  price: info.price,
                  detail: badgeDetail,
                  equation: badgeDetail,
                  why: Array.isArray(info.why) ? info.why.slice(0, 3) : undefined,
                  plan: info.plan,
                }
                : { source: `${inspector.line.name} ${inspector.line.aspect}`, price: inspector.line.price, equation: inspector.equation, why: Array.isArray(inspector.why) ? inspector.why.slice(0, 3) : undefined };
              setInspector(null);
              window.dispatchEvent(new CustomEvent('az:ask-ai', { detail: { question: `اشرح لي هذا المستوى ولماذا هو هنا: ${src}`, level } }));
            }}
            className="mt-2 min-h-9 w-full rounded-lg border border-gold/60 bg-gold/15 px-2 text-[10px] font-black text-gold"
          >
            {ar ? 'اسأل AI عن هذا المستوى' : 'Ask AI about this level'}
          </button>
        </div>
        );
      })()}
      {(statusVisible || drawingTool) && <div data-chart-status-line="true" className="pointer-events-none absolute bottom-7 left-2 z-20 max-w-[calc(100%-130px)] truncate rounded-md border border-line bg-[rgba(11,15,26,.55)] px-2 py-0.5 text-[9px] text-slate-400" translate="no" dir="ltr">
        {status}
        {drawingTool && (
          <button
            type="button"
            data-drawing-cancel-x="true"
            aria-label="إلغاء الرسم"
            onClick={() => { pendingRef.current = null; previewRef.current = null; try { onCancelDrawing?.(); } catch { /* optional */ } requestAnimationFrame(() => drawRef.current()); }}
            className="pointer-events-auto ml-1 inline-flex h-4 w-4 items-center justify-center rounded-full border border-rose-400/70 text-[9px] leading-none text-rose-300"
          >
            ✕
          </button>
        )}
      </div>}
      {paneMenu && (
        <div
          data-pane-menu={paneMenu}
          className="absolute left-1.5 z-30 flex gap-1"
          style={{ bottom: `calc(max(${indPaneCount * 64}px, ${indPaneCount * 17}%) + 50px)` }}
        >
          <button type="button" data-pane-action="eye" aria-label="إخفاء/إظهار المؤشر" onClick={() => setHiddenPanes((prev) => prev.includes(paneMenu) ? prev.filter((x) => x !== paneMenu) : [...prev, paneMenu])} className="pointer-events-auto flex h-8 w-8 items-center justify-center rounded-lg border border-gold/60 bg-[rgba(11,15,26,.92)] text-[13px] text-gold shadow-lg">👁</button>
          <button type="button" data-pane-action="settings" aria-label="إعدادات المؤشر" onClick={() => { onPaneAction?.(paneMenu, 'settings'); setPaneMenu(null); }} className="pointer-events-auto flex h-8 w-8 items-center justify-center rounded-lg border border-gold/60 bg-[rgba(11,15,26,.92)] text-[13px] text-gold shadow-lg">⚙</button>
          <button type="button" data-pane-action="delete" aria-label="حذف المؤشر" onClick={() => { onPaneAction?.(paneMenu, 'delete'); setPaneMenu(null); }} className="pointer-events-auto flex h-8 w-8 items-center justify-center rounded-lg border border-rose-400/70 bg-[rgba(11,15,26,.92)] text-[13px] text-rose-300 shadow-lg">🗑</button>
        </div>
      )}
      {enabledPaneIds.length > 0 && (
        <div
          data-pane-tabs="true"
          className="absolute left-1.5 z-20 flex gap-1"
          style={{ bottom: `calc(max(${indPaneCount * 64}px, ${indPaneCount * 17}%) + 28px)` }}
        >
          {PANE_ORDER.filter((id) => enabledPaneIds.includes(id)).map((id) => {
            const active = visiblePaneIds.includes(id);
            return (
              <button
                key={id}
                type="button"
                data-pane-tab={id}
                aria-pressed={active}
                onClick={() => { setPaneFocus((prev) => [id, ...prev.filter((x) => x !== id)]); setPaneMenu((prev) => (prev === id ? null : id)); }}
                className={`pointer-events-auto h-4 rounded-full border px-1.5 text-[8px] font-bold leading-none ${active ? 'border-gold bg-gold/20 text-gold' : 'border-line bg-[rgba(11,15,26,.72)] text-slate-400'}`}
              >
                {PANE_LABEL[id]}
              </button>
            );
          })}
        </div>
      )}
      {(() => {
        // Continue the chart's date row through the price-scale corner so the
        // axis reaches the right edge (owner request, image 2).
        if (!displayBars.length) return null;
        const idx = Math.max(0, Math.min(displayBars.length - 1, Math.round(visibleRange?.to ?? displayBars.length - 1)));
        const ts = Number(displayBars[idx]?.ts) * 1000;
        if (!Number.isFinite(ts) || ts <= 0) return null;
        const date = new Date(ts).toISOString().slice(0, 10);
        return (
          <div
            data-chart-date-corner="true"
            className="pointer-events-none absolute bottom-0 right-0 z-20 flex h-7 w-[70px] items-center justify-center border-l border-t border-[#202a4a] bg-[#070a16] text-[9px] font-bold text-slate-400"
            translate="no"
            dir="ltr"
          >
            {date}
          </div>
        );
      })()}
      <div
        className="pointer-events-auto absolute right-[76px] z-30 flex flex-col gap-1"
        style={{
          bottom: indPaneCount > 0 ? `calc(max(${indPaneCount * 64}px, ${indPaneCount * 17}%) + 36px)` : '36px',
        }}
        data-chart-toolbar="true"
      >
        <button
          type="button"
          data-zoom="all"
          aria-label="Fit all loaded candles"
          title="الكل — من أول شمعة"
          onClick={async () => {
            try {
              const ts = chartRef.current?.timeScale();
              if (!ts) return;
              fitAllRef.current = true;
              fitPendingRef.current = true;
              const widthPx = boxRef.current?.clientWidth ?? 390;
              const count = Math.max(1, barsRef.current.length);
              let spacing = Math.max(0.01, (widthPx - 70) / count);
              const range = { from: -5, to: Math.max(0, count - 1) };
              for (let attempt = 0; attempt < 8; attempt++) {
                ts.applyOptions({ minBarSpacing: 0.01, rightOffset: 0 });
                ts.applyOptions({ barSpacing: spacing });
                ts.setVisibleLogicalRange(range);
                await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
                const vis = ts.getVisibleLogicalRange();
                if (!vis || vis.from <= 0) break;
                const scale = (vis.to - vis.from) / (range.to - range.from);
                spacing = Math.max(0.005, spacing * scale * 0.92);
              }
              visibleRef.current = range;
              setVisibleRange(range);
              fitAllRef.current = false;
              requestAnimationFrame(() => drawRef.current());
            } catch { fitAllRef.current = false; /* keep current view */ }
          }}
          className="flex h-8 min-w-8 items-center justify-center rounded-lg border border-line bg-[rgba(11,15,26,.55)] px-1 text-[8px] font-bold text-slate-200 hover:border-gold"
          translate="no"
        >
          الكل
        </button>
        <button
          type="button"
          data-chart-past-toggle="true"
          data-chart-targets-toggle="true"
          data-sniper-toggle="true"
          aria-pressed={showPastHits}
          aria-label="القنص — الأهداف وتنبيه الالتقاء"
          title="القنص: الأهداف + تنبيه الالتقاء"
          onClick={() => { const next = !showPastHits; setShowPastHits(next); try { onStatus?.(next ? 'القنص شغّال: الأهداف والالتقاء ظاهرة' : 'القنص مقفول: الأهداف والالتقاء مخفية'); } catch { /* status optional */ } }}
          className={`flex h-8 min-h-8 min-w-16 items-center justify-center gap-1 rounded-lg border px-1.5 text-[10px] font-black leading-none ${showPastHits ? 'border-gold bg-gold/20 text-gold shadow-[0_0_10px_rgba(245,192,66,.35)]' : 'border-line bg-[rgba(11,15,26,.55)] text-slate-300 hover:border-gold'}`}
        >
          <span className={`leading-none ${showPastHits ? '' : 'opacity-40 grayscale'}`} translate="no">🎯</span>
          <span>قنص</span>
        </button>
      </div>
      {!bars.length && <div className="absolute inset-0 z-30 grid place-items-center text-xs text-slate-500">{t('chart.loading')}</div>}
    </div>
  );
}
