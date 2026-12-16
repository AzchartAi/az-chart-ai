import type { Bar } from './gann';
import {
  calculateAutoFanScale,
  calculateGannFan,
  calculateSquareOf9,
  GANN_FAN_ANGLES,
  GANN_PALETTE,
  SQ9_ANGLES,
  SQ9_STEPS,
} from '@/utils/gannGeometry';

export type PivotMode = 'auto-high' | 'auto-low' | 'manual';
export type Sq9Direction = 'both' | 'support' | 'resistance';
export type FanDirection = 'auto' | 'up' | 'down';
export type FanScaleMode = 'auto' | 'custom';

export interface ManualPivot { index: number; time: string; ts: number; price: number }

export type Sq9Mark = 'HIGH' | 'LOW';

export interface Sq9Pivot extends ManualPivot {
  id: string;
  mark: Sq9Mark;
  color: string;
  visible: boolean;
}

export interface FanConfig {
  id: string;
  time: string;
  ts: number;
  index?: number;
  mark: Sq9Mark;
  planet: string;
  coord: 'geo' | 'helio';
  angles: string[];
  color: string;
  visible: boolean;
  /** Explicit pivot price + ray direction for manual taps (BOTH = up & down). */
  price?: number;
  direction?: 'UP' | 'DOWN' | 'BOTH';
}

export interface GannFanRayView {
  id: string;
  ratio: string;
  color: string;
  isMain: boolean;
  direction: 'UP' | 'DOWN';
  data: { time: number; value: number }[];
}

export interface GannConfig {
  pivotMode: PivotMode;
  manualPivot: ManualPivot | null;
  angles: string[];
  sq9Cycles: number;
  sq9Step: number;
  sq9Direction: Sq9Direction;
  fanDirection: FanDirection;
  fanScaleMode: FanScaleMode;
  fanCustomScale: number;
  showSq9: boolean;
  sq9Pivots: Sq9Pivot[];
  fanPivots: FanConfig[];
  sq9Angles: number[];
  sq9PriceUnit: number;
  sq9SolarEnabled: boolean;
  sq9SolarDate: string;
  selectedSq9Id: string | null;
  selectedFanId: string | null;
  fanColorIndex: number;
  showFan: boolean;
  showMacd: boolean;
  macdFast: number;
  macdSlow: number;
  macdSignal: number;
  showRsi: boolean;
  rsiPeriod: number;
  rsiOverbought: number;
  rsiOversold: number;
}

export const DEFAULT_GANN: GannConfig = {
  pivotMode: 'auto-high',
  manualPivot: null,
  angles: GANN_FAN_ANGLES.map((a) => a.ratio),
  sq9Cycles: 3,
  sq9Step: 45,
  sq9Direction: 'both',
  fanDirection: 'auto',
  fanScaleMode: 'auto',
  fanCustomScale: 1,
  showSq9: false,
  sq9Pivots: [],
  fanPivots: [],
  sq9Angles: [...SQ9_ANGLES],
  sq9PriceUnit: 1,
  sq9SolarEnabled: false,
  sq9SolarDate: '',
  selectedSq9Id: null,
  selectedFanId: null,
  fanColorIndex: 0,
  showFan: false,
  showMacd: false,
  macdFast: 12,
  macdSlow: 26,
  macdSignal: 9,
  showRsi: false,
  rsiPeriod: 14,
  rsiOverbought: 70,
  rsiOversold: 30,
};

function freshDefaultGann(): GannConfig {
  return {
    ...DEFAULT_GANN,
    angles: [...DEFAULT_GANN.angles],
    sq9Pivots: [],
    fanPivots: [],
    sq9Angles: [...DEFAULT_GANN.sq9Angles],
  };
}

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

function sanitizeStringArray(value: unknown, fallback: readonly string[]): string[] {
  if (!Array.isArray(value)) return [...fallback];
  const out: string[] = [];
  for (const entry of value) {
    if (typeof entry === 'string' && !out.includes(entry)) out.push(entry);
  }
  return out;
}

function sanitizeNumberArray(value: unknown, fallback: readonly number[]): number[] {
  if (!Array.isArray(value)) return [...fallback];
  const out: number[] = [];
  for (const entry of value) {
    const num = typeof entry === 'number' ? entry : Number(entry);
    if (Number.isFinite(num) && !out.includes(num)) out.push(num);
  }
  return out;
}

function sanitizeManualPivot(value: unknown): ManualPivot | null {
  const rec = asRecord(value);
  if (!rec) return null;
  const price = Number(rec.price);
  if (!Number.isFinite(price)) return null;
  const time = typeof rec.time === 'string' ? rec.time : '';
  const rawTs = Number(rec.ts);
  const ts = Number.isFinite(rawTs) && rawTs !== 0
    ? Math.floor(rawTs)
    : (time ? Math.floor(Date.parse(time) / 1000) || 0 : 0);
  const rawIndex = Number(rec.index);
  const index = Number.isFinite(rawIndex) ? Math.floor(rawIndex) : 0;
  return { index, time, ts, price };
}

function sanitizeSq9Pivot(value: unknown, colorIndex: number): Sq9Pivot | null {
  const base = sanitizeManualPivot(value);
  if (!base) return null;
  const rec = asRecord(value) ?? {};
  const id = typeof rec.id === 'string' && rec.id ? rec.id : uniqueId('sq9');
  const mark: Sq9Mark = rec.mark === 'LOW' ? 'LOW' : 'HIGH';
  const color = typeof rec.color === 'string' && rec.color
    ? rec.color
    : GANN_PALETTE[colorIndex % GANN_PALETTE.length];
  return { ...base, id, mark, color, visible: rec.visible !== false };
}

function sanitizeFanPivot(value: unknown, colorIndex: number): FanConfig | null {
  const base = sanitizeManualPivot(value);
  if (!base) return null;
  const rec = asRecord(value) ?? {};
  const id = typeof rec.id === 'string' && rec.id ? rec.id : uniqueId('fan');
  const mark: Sq9Mark = rec.mark === 'LOW' ? 'LOW' : 'HIGH';
  const coord = rec.coord === 'helio' ? 'helio' : 'geo';
  const color = typeof rec.color === 'string' && rec.color
    ? rec.color
    : GANN_PALETTE[colorIndex % GANN_PALETTE.length];
  return {
    id,
    time: base.time,
    ts: base.ts,
    index: base.index,
    mark,
    planet: typeof rec.planet === 'string' && rec.planet ? rec.planet : 'Sun',
    coord,
    angles: sanitizeStringArray(rec.angles, DEFAULT_GANN.angles),
    color,
    visible: rec.visible !== false,
    ...(Number.isFinite(Number(rec.price)) ? { price: Number(rec.price) } : {}),
    ...(rec.direction === 'UP' || rec.direction === 'DOWN' || rec.direction === 'BOTH'
      ? { direction: rec.direction as 'UP' | 'DOWN' | 'BOTH' }
      : {}),
  };
}

export function uniqueId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export function migrateGannConfig(raw: unknown): GannConfig {
  try {
    const source = asRecord(raw) ?? {};
    const merged = { ...freshDefaultGann(), ...source } as GannConfig;

    merged.pivotMode = (['auto-high', 'auto-low', 'manual'] as const).includes(source.pivotMode as PivotMode)
      ? source.pivotMode as PivotMode
      : DEFAULT_GANN.pivotMode;
    merged.sq9Direction = (['both', 'support', 'resistance'] as const).includes(source.sq9Direction as Sq9Direction)
      ? source.sq9Direction as Sq9Direction
      : DEFAULT_GANN.sq9Direction;
    merged.fanDirection = (['auto', 'up', 'down'] as const).includes(source.fanDirection as FanDirection)
      ? source.fanDirection as FanDirection
      : DEFAULT_GANN.fanDirection;
    merged.fanScaleMode = (['auto', 'custom'] as const).includes(source.fanScaleMode as FanScaleMode)
      ? source.fanScaleMode as FanScaleMode
      : DEFAULT_GANN.fanScaleMode;

    merged.sq9Cycles = finiteNumber(source.sq9Cycles, DEFAULT_GANN.sq9Cycles);
    merged.sq9Step = finiteNumber(source.sq9Step, DEFAULT_GANN.sq9Step);
    merged.fanCustomScale = finiteNumber(source.fanCustomScale, DEFAULT_GANN.fanCustomScale);
    merged.sq9PriceUnit = finiteNumber(source.sq9PriceUnit, DEFAULT_GANN.sq9PriceUnit);
    merged.fanColorIndex = finiteNumber(source.fanColorIndex, DEFAULT_GANN.fanColorIndex);
    merged.showSq9 = typeof source.showSq9 === 'boolean' ? source.showSq9 : DEFAULT_GANN.showSq9;
    merged.showFan = typeof source.showFan === 'boolean' ? source.showFan : DEFAULT_GANN.showFan;
    merged.showMacd = typeof source.showMacd === 'boolean' ? source.showMacd : DEFAULT_GANN.showMacd;
    merged.macdFast = Math.round(clamp(finiteNumber(source.macdFast, DEFAULT_GANN.macdFast), 1, 100));
    merged.macdSlow = Math.round(clamp(finiteNumber(source.macdSlow, DEFAULT_GANN.macdSlow), 2, 300));
    if (merged.macdSlow <= merged.macdFast) merged.macdSlow = merged.macdFast + 1;
    merged.macdSignal = Math.round(clamp(finiteNumber(source.macdSignal, DEFAULT_GANN.macdSignal), 1, 100));
    merged.showRsi = typeof source.showRsi === 'boolean' ? source.showRsi : DEFAULT_GANN.showRsi;
    merged.rsiPeriod = Math.round(clamp(finiteNumber(source.rsiPeriod, DEFAULT_GANN.rsiPeriod), 2, 100));
    merged.rsiOverbought = Math.round(clamp(finiteNumber(source.rsiOverbought, DEFAULT_GANN.rsiOverbought), 51, 99));
    merged.rsiOversold = Math.round(clamp(finiteNumber(source.rsiOversold, DEFAULT_GANN.rsiOversold), 1, 49));
    if (merged.rsiOversold >= merged.rsiOverbought) {
      merged.rsiOverbought = DEFAULT_GANN.rsiOverbought;
      merged.rsiOversold = DEFAULT_GANN.rsiOversold;
    }
    merged.sq9SolarEnabled = typeof source.sq9SolarEnabled === 'boolean'
      ? source.sq9SolarEnabled
      : DEFAULT_GANN.sq9SolarEnabled;
    merged.sq9SolarDate = typeof source.sq9SolarDate === 'string' ? source.sq9SolarDate : '';
    merged.selectedSq9Id = typeof source.selectedSq9Id === 'string' ? source.selectedSq9Id : null;
    merged.selectedFanId = typeof source.selectedFanId === 'string' ? source.selectedFanId : null;

    merged.angles = sanitizeStringArray(source.angles, DEFAULT_GANN.angles);
    merged.sq9Angles = sanitizeNumberArray(source.sq9Angles, SQ9_ANGLES);
    const rawSq9Pivots = Array.isArray(source.sq9Pivots) ? source.sq9Pivots : [];
    const rawFanPivots = Array.isArray(source.fanPivots) ? source.fanPivots : [];
    merged.sq9Pivots = rawSq9Pivots
      .map((pivot, index) => sanitizeSq9Pivot(pivot, index))
      .filter((pivot): pivot is Sq9Pivot => pivot !== null);
    merged.fanPivots = rawFanPivots
      .map((pivot, index) => sanitizeFanPivot(pivot, index))
      .filter((pivot): pivot is FanConfig => pivot !== null);

    merged.manualPivot = sanitizeManualPivot(source.manualPivot);
    if (!merged.sq9Pivots.length && merged.manualPivot) {
      merged.sq9Pivots = [{
        ...merged.manualPivot,
        id: 'legacy-sq9',
        mark: 'HIGH',
        color: GANN_PALETTE[0],
        visible: true,
      }];
    }

    return merged;
  } catch {
    return freshDefaultGann();
  }
}

export const GANN_ANGLES = GANN_FAN_ANGLES.map((a) => a.ratio);
export { GANN_FAN_ANGLES, SQ9_STEPS };
export const SQ9_LEVELS = SQ9_STEPS;

export interface ResolvedPivot extends ManualPivot {}

export function resolvePivot(
  bars: Bar[],
  cfg: GannConfig,
  range?: { from: number; to: number } | null
): ResolvedPivot | null {
  if (!bars.length) return null;
  if (cfg.pivotMode === 'manual' && cfg.manualPivot) return cfg.manualPivot;

  const from = Math.max(0, Math.min(bars.length - 1, Math.floor(range?.from ?? 0)));
  const to = Math.max(from, Math.min(bars.length - 1, Math.ceil(range?.to ?? bars.length - 1)));
  let best = from;
  for (let i = from + 1; i <= to; i++) {
    const better = cfg.pivotMode === 'auto-low'
      ? bars[i].l < bars[best].l
      : bars[i].h > bars[best].h;
    if (better) best = i;
  }
  const bar = bars[best];
  return {
    index: best,
    time: bar.t,
    ts: bar.ts,
    price: cfg.pivotMode === 'auto-low' ? bar.l : bar.h,
  };
}

export function angleRatio(angle: string) {
  const [a, b] = angle.split('x').map(Number);
  if (!a || !b) return 1;
  return a / b;
}

export function computeMacd(
  bars: { c: number }[],
  fast = 12,
  slow = 26,
  signal = 9,
): { macd: number[]; signal: number[]; histogram: number[] } {
  const macd: number[] = [];
  const signalLine: number[] = [];
  const histogram: number[] = [];
  if (!Array.isArray(bars) || !bars.length) return { macd, signal: signalLine, histogram };

  const round6 = (value: number) => {
    const rounded = Math.round(value * 1e6) / 1e6;
    return rounded === 0 ? 0 : rounded;
  };
  const periodFast = Math.max(1, Math.floor(finiteNumber(fast, 12)));
  const periodSlow = Math.max(1, Math.floor(finiteNumber(slow, 26)));
  const periodSignal = Math.max(1, Math.floor(finiteNumber(signal, 9)));
  const alphaFast = 2 / (periodFast + 1);
  const alphaSlow = 2 / (periodSlow + 1);
  const alphaSignal = 2 / (periodSignal + 1);

  const zeros = () => {
    macd.push(0);
    signalLine.push(0);
    histogram.push(0);
  };
  let emaFast: number | null = null;
  let emaSlow: number | null = null;
  let emaSignal: number | null = null;
  let seen = 0;
  for (const bar of bars) {
    const close = bar && Number.isFinite(bar.c) ? bar.c : NaN;
    if (!Number.isFinite(close)) {
      zeros();
      continue;
    }
    seen++;
    if (emaFast == null || emaSlow == null) {
      emaFast = close;
      emaSlow = close;
    } else {
      emaFast = close * alphaFast + emaFast * (1 - alphaFast);
      emaSlow = close * alphaSlow + emaSlow * (1 - alphaSlow);
    }
    if (seen < periodSlow) {
      zeros();
      continue;
    }
    const macdValue = emaFast - emaSlow;
    emaSignal = emaSignal == null
      ? macdValue
      : macdValue * alphaSignal + emaSignal * (1 - alphaSignal);
    macd.push(round6(macdValue));
    signalLine.push(round6(emaSignal));
    histogram.push(round6(macdValue - emaSignal));
  }
  return { macd, signal: signalLine, histogram };
}

export interface Sq9Level {
  degree: number;
  price: number;
  label: string;
  type: 'RESISTANCE' | 'SUPPORT' | 'PIVOT';
  isCardinal: boolean;
}

export function sq9Levels(pivotPrice: number, cfg: GannConfig): Sq9Level[] {
  const levels = calculateSquareOf9(
    pivotPrice,
    cfg.sq9Cycles,
    cfg.sq9Step,
    cfg.sq9PriceUnit || 1
  );
  const allowedAngles = Array.isArray(cfg.sq9Angles)
    ? new Set(cfg.sq9Angles.map((angle) => Math.abs(angle)))
    : null;
  return levels
    .filter((level) => {
      if (allowedAngles && level.angle !== 0 && !allowedAngles.has(Math.abs(level.angle))) return false;
      if (cfg.sq9Direction === 'support') return level.type !== 'RESISTANCE';
      if (cfg.sq9Direction === 'resistance') return level.type !== 'SUPPORT';
      return true;
    })
    .map((level) => ({
      degree: level.angle,
      price: level.price,
      label: level.label,
      type: level.type,
      isCardinal: level.isCardinal,
    }));
}

export const FRAME_SECONDS: Record<string, number> = {
  '1m': 60,
  '5m': 300,
  '15m': 900,
  '30m': 1800,
  '1h': 3600,
  '1H': 3600,
  '4h': 14400,
  '4H': 14400,
  '1D': 86400,
  '1W': 604800,
};

export function resolveFanDirection(cfg: GannConfig, pivot: ResolvedPivot, bars: Bar[]): 'UP' | 'DOWN' {
  if (cfg.fanDirection === 'up') return 'UP';
  if (cfg.fanDirection === 'down') return 'DOWN';
  if (cfg.pivotMode === 'auto-low') return 'UP';
  if (cfg.pivotMode === 'auto-high') return 'DOWN';
  const sample = bars.slice(-20);
  if (!sample.length) return 'UP';
  const mean = sample.reduce((sum, b) => sum + b.c, 0) / sample.length;
  return pivot.price <= mean ? 'UP' : 'DOWN';
}

export interface FanSeriesData {
  ratio: string;
  color: string;
  isMain: boolean;
  data: { time: number; value: number }[];
  direction: 'UP' | 'DOWN';
  pricePerBar: number;
}

type FanConfigInternal = FanConfig & { price?: number; direction?: 'UP' | 'DOWN' | 'BOTH' };

export function planetSpeedFactor(
  ephemeris: Record<string, any>,
  date: string,
  planet: string,
  coord: 'geo' | 'helio'
): { factor: number; retrograde: boolean } {
  try {
    const day = String(date).slice(0, 10);
    const base = new Date(`${day}T00:00:00Z`);
    if (Number.isNaN(base.getTime())) return { factor: 1, retrograde: false };
    const dayKey = (offset: number) =>
      new Date(base.getTime() + offset * 86400000).toISOString().slice(0, 10);
    const longitudeAt = (key: string): number | null => {
      try {
        const raw = ephemeris?.[key]?.[coord]?.[planet];
        const value = typeof raw === 'number' ? raw : Number(raw);
        return Number.isFinite(value) ? value : null;
      } catch {
        return null;
      }
    };

    const previous = longitudeAt(dayKey(-1));
    const current = longitudeAt(day);
    const next = longitudeAt(dayKey(1));
    const deltas: number[] = [];
    const addDelta = (from: number | null, to: number | null) => {
      if (from == null || to == null) return;
      let delta = to - from;
      while (delta > 180) delta -= 360;
      while (delta < -180) delta += 360;
      deltas.push(delta);
    };
    addDelta(previous, current);
    addDelta(current, next);
    if (!deltas.length) addDelta(previous, next);
    if (!deltas.length) return { factor: 1, retrograde: false };

    const delta = deltas.reduce((sum, value) => sum + value, 0) / deltas.length;
    const retrograde = delta < 0;
    const factor = clamp(0.45 + Math.abs(delta) / 2.5, 0.45, 2.2) * (retrograde ? -1 : 1);
    return { factor, retrograde };
  } catch {
    return { factor: 1, retrograde: false };
  }
}

export function buildFanRays(params: {
  bars: { t: string; ts: number }[];
  fan: FanConfig;
  cfg: GannConfig;
  frame: string;
  ephemeris: Record<string, any>;
  timestamps?: number[];
}): GannFanRayView[] {
  const { bars, fan, cfg, frame, ephemeris } = params;
  if (!bars.length) return [];

  let nearest = bars[0];
  for (const bar of bars) {
    if (Math.abs(bar.ts - fan.ts) < Math.abs(nearest.ts - fan.ts)) nearest = bar;
  }
  const anchor = nearest as { t: string; ts: number; h?: number; l?: number; c?: number; price?: number };
  const internal = fan as FanConfigInternal;
  const pivotPrice = Number.isFinite(internal.price)
    ? Number(internal.price)
    : Number.isFinite(anchor.price)
      ? Number(anchor.price)
      : fan.mark === 'LOW'
        ? Number(anchor.l ?? anchor.c ?? NaN)
        : Number(anchor.h ?? anchor.c ?? NaN);
  if (!Number.isFinite(pivotPrice) || pivotPrice <= 0) return [];

  let direction: 'UP' | 'DOWN' = fan.mark === 'LOW' ? 'UP' : 'DOWN';
  if (internal.direction === 'UP' || internal.direction === 'DOWN') {
    direction = internal.direction;
  } else if (internal.direction !== 'BOTH') {
    if (cfg.fanDirection === 'up') direction = 'UP';
    if (cfg.fanDirection === 'down') direction = 'DOWN';
  }
  const directions: ('UP' | 'DOWN')[] = internal.direction === 'BOTH' ? ['UP', 'DOWN'] : [direction];

  const autoScale = calculateAutoFanScale(
    bars.map((bar) => {
      const candle = bar as { h?: number; l?: number; c?: number };
      return {
        high: Number.isFinite(candle.h) ? Number(candle.h) : 0,
        low: Number.isFinite(candle.l) ? Number(candle.l) : 0,
        close: Number.isFinite(candle.c) ? Number(candle.c) : 0,
      };
    })
  );
  const baseScale = cfg.fanScaleMode === 'custom'
    ? Math.max(0.0001, finiteNumber(cfg.fanCustomScale, 1))
    : Math.max(0.0001, autoScale);
  const speedDate = fan.time || anchor.t || new Date(fan.ts * 1000).toISOString().slice(0, 10);
  const speed = planetSpeedFactor(ephemeris, speedDate, fan.planet, fan.coord).factor;
  const pricePerBar = baseScale * Math.max(0.2, Math.abs(speed));

  const step = FRAME_SECONDS[frame] || 86400;
  const timestamps = Array.isArray(params.timestamps)
    ? params.timestamps
    : [fan.ts];
  if (!Array.isArray(params.timestamps)) {
    for (let i = 1; i <= 180; i++) timestamps.push(fan.ts + i * step);
  }

  const rays = directions.flatMap((dir) => calculateGannFan({
    pivotTime: fan.ts,
    pivotPrice,
    direction: dir,
    pricePerBar,
    timestamps,
  }).map((ray) => ({ ray, dir })));
  const allowed = Array.isArray(fan.angles)
    ? fan.angles
    : (Array.isArray(cfg.angles) ? cfg.angles : DEFAULT_GANN.angles);

  return rays
    .filter(({ ray }) => allowed.includes(ray.ratio))
    .map(({ ray, dir }) => ({
      id: `${fan.id}-${dir}-${ray.ratio}`,
      ratio: ray.ratio,
      color: fan.color || ray.color,
      isMain: ray.isMain,
      direction: dir,
      data: ray.points.map((point) => ({ time: point.time, value: point.value })),
    }));
}

export function buildFanSeries(
  bars: Bar[],
  pivot: ResolvedPivot,
  cfg: GannConfig,
  frame: string
): FanSeriesData[] {
  if (!bars.length) return [];
  const fan: FanConfigInternal = {
    id: 'legacy-fan',
    time: pivot.time,
    ts: pivot.ts,
    index: pivot.index,
    mark: cfg.pivotMode === 'auto-low' ? 'LOW' : 'HIGH',
    planet: '',
    coord: 'geo',
    angles: Array.isArray(cfg.angles) ? cfg.angles : DEFAULT_GANN.angles,
    color: '',
    visible: true,
    price: pivot.price,
    direction: resolveFanDirection(cfg, pivot, bars),
  };
  const pricePerBar = cfg.fanScaleMode === 'custom'
    ? Math.max(0.0001, cfg.fanCustomScale)
    : Math.max(0.0001, calculateAutoFanScale(bars.map((b) => ({ high: b.h, low: b.l, close: b.c }))));
  const timestamps = bars.map((bar) => bar.ts);
  const last = timestamps[timestamps.length - 1];
  const step = FRAME_SECONDS[frame] || 86400;
  for (let i = 1; i <= 180; i++) timestamps.push(last + i * step);

  return buildFanRays({ bars, fan, cfg, frame, ephemeris: {}, timestamps }).map((ray) => ({
    ratio: ray.ratio,
    color: ray.color,
    isMain: ray.isMain,
    direction: ray.direction,
    pricePerBar,
    data: ray.data,
  }));
}

export function autoAnchorPivots(
  bars: { t: string; ts: number; h: number; l: number }[],
  from = 0,
  to = bars.length - 1
): { high: ManualPivot; low: ManualPivot } | null {
  if (!bars.length) return null;
  const start = Number.isFinite(from)
    ? Math.max(0, Math.min(bars.length - 1, Math.floor(from)))
    : 0;
  const end = Number.isFinite(to)
    ? Math.max(start, Math.min(bars.length - 1, Math.floor(to)))
    : start;
  let highIndex = start;
  let lowIndex = start;
  for (let i = start + 1; i <= end; i++) {
    if (bars[i].h > bars[highIndex].h) highIndex = i;
    if (bars[i].l < bars[lowIndex].l) lowIndex = i;
  }
  return {
    high: { index: highIndex, time: bars[highIndex].t, ts: bars[highIndex].ts, price: bars[highIndex].h },
    low: { index: lowIndex, time: bars[lowIndex].t, ts: bars[lowIndex].ts, price: bars[lowIndex].l },
  };
}

export function normalizeManualPivot(pivot: ManualPivot | null): ManualPivot | null {
  if (!pivot) return null;
  if (Number.isFinite(pivot.ts)) return pivot;
  return { ...pivot, ts: Math.floor(Date.parse(pivot.time) / 1000) || 0 };
}
