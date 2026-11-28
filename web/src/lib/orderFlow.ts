import type { Bar } from './gann';

export type FlowToolId = 'sniper' | 'profile' | 'delta' | 'sweep' | 'replay';
export type FlowSettingsSection = 'profile' | 'delta' | 'sweep';
export type ProfileMode = 'yesterday' | 'today' | 'both';

export interface OrderFlowConfig {
  sniper: boolean;
  profile: { enabled: boolean; prevDay: boolean; today: boolean; mode: ProfileMode; pocColor: string; pocWidth: number; valueAreaShading: boolean };
  delta: { enabled: boolean; netDeltaBar: boolean; bigTrades: boolean; spikeMultiplier: number; summaryTable: boolean };
  sweep: { enabled: boolean; bullish: boolean; bearish: boolean; wickRatio: number; alerts: boolean };
  replay: { enabled: boolean };
}

export const DEFAULT_ORDER_FLOW: OrderFlowConfig = {
  sniper: false,
  profile: { enabled: false, prevDay: true, today: true, mode: 'both', pocColor: '#FACC15', pocWidth: 2, valueAreaShading: true },
  delta: { enabled: false, netDeltaBar: true, bigTrades: true, spikeMultiplier: 2.5, summaryTable: false },
  sweep: { enabled: false, bullish: true, bearish: true, wickRatio: 50, alerts: false },
  replay: { enabled: false },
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

function stringValue(value: unknown, fallback: string): string {
  return typeof value === 'string' && value.trim() ? value : fallback;
}

function freshDefault(): OrderFlowConfig {
  return {
    sniper: DEFAULT_ORDER_FLOW.sniper,
    profile: { ...DEFAULT_ORDER_FLOW.profile },
    delta: { ...DEFAULT_ORDER_FLOW.delta },
    sweep: { ...DEFAULT_ORDER_FLOW.sweep },
    replay: { ...DEFAULT_ORDER_FLOW.replay },
  };
}

const PROFILE_MODES: ProfileMode[] = ['yesterday', 'today', 'both'];

export function migrateOrderFlowConfig(raw: unknown): OrderFlowConfig {
  try {
    const source = asRecord(raw) ?? {};
    const profileRaw = asRecord(source.profile);
    const deltaRaw = asRecord(source.delta);
    const sweepRaw = asRecord(source.sweep);
    const replayRaw = asRecord(source.replay);
    const fallback = freshDefault();

    const mode = profileRaw?.mode;
    return {
      sniper: boolValue(source.sniper, fallback.sniper),
      profile: {
        enabled: boolValue(profileRaw?.enabled, fallback.profile.enabled),
        prevDay: boolValue(profileRaw?.prevDay, fallback.profile.prevDay),
        today: boolValue(profileRaw?.today, fallback.profile.today),
        mode: PROFILE_MODES.includes(mode as ProfileMode) ? mode as ProfileMode : fallback.profile.mode,
        pocColor: stringValue(profileRaw?.pocColor, fallback.profile.pocColor),
        pocWidth: Math.round(clamp(finiteNumber(profileRaw?.pocWidth, fallback.profile.pocWidth), 1, 4)),
        valueAreaShading: boolValue(profileRaw?.valueAreaShading, fallback.profile.valueAreaShading),
      },
      delta: {
        enabled: boolValue(deltaRaw?.enabled, fallback.delta.enabled),
        netDeltaBar: boolValue(deltaRaw?.netDeltaBar, fallback.delta.netDeltaBar),
        bigTrades: boolValue(deltaRaw?.bigTrades, fallback.delta.bigTrades),
        spikeMultiplier: clamp(finiteNumber(deltaRaw?.spikeMultiplier, fallback.delta.spikeMultiplier), 1.5, 4),
        summaryTable: boolValue(deltaRaw?.summaryTable, fallback.delta.summaryTable),
      },
      sweep: {
        enabled: boolValue(sweepRaw?.enabled, fallback.sweep.enabled),
        bullish: boolValue(sweepRaw?.bullish, fallback.sweep.bullish),
        bearish: boolValue(sweepRaw?.bearish, fallback.sweep.bearish),
        wickRatio: Math.round(clamp(finiteNumber(sweepRaw?.wickRatio, fallback.sweep.wickRatio), 40, 75)),
        alerts: boolValue(sweepRaw?.alerts, fallback.sweep.alerts),
      },
      replay: { enabled: boolValue(replayRaw?.enabled, fallback.replay.enabled) },
    };
  } catch {
    return freshDefault();
  }
}

export interface VolumeProfile { poc: number; vah: number; val: number; vwap: number; volume: number }

interface PriceBucket { price: number; volume: number }

export function computeVolumeProfile(
  bars: { t: string; c: number; h: number; l: number; v: number }[],
  date: string,
): VolumeProfile | null {
  const list = Array.isArray(bars) ? bars : [];
  const buckets = new Map<number, PriceBucket>();
  let weightedSum = 0;
  let totalVolume = 0;

  for (const bar of list) {
    if (!bar || typeof bar.t !== 'string' || bar.t.slice(0, 10) !== date) continue;
    const high = finiteNumber(bar.h, NaN);
    const low = finiteNumber(bar.l, NaN);
    const close = finiteNumber(bar.c, NaN);
    const volume = finiteNumber(bar.v, NaN);
    if (!Number.isFinite(high) || !Number.isFinite(low) || !Number.isFinite(close) || !Number.isFinite(volume) || volume <= 0) continue;
    const typical = (high + low + close) / 3;
    if (!Number.isFinite(typical)) continue;

    const tick = Math.max(0.01, Math.abs(typical) * 0.0005);
    const center = Math.round(Math.round(typical / tick) * tick * 1e6) / 1e6;
    const bucket = buckets.get(center) ?? { price: center, volume: 0 };
    bucket.volume += volume;
    buckets.set(center, bucket);
    weightedSum += typical * volume;
    totalVolume += volume;
  }

  if (buckets.size === 0 || !Number.isFinite(totalVolume) || totalVolume <= 0) return null;

  const ordered = [...buckets.values()].sort((a, b) => a.price - b.price);
  let poc = ordered[0];
  for (const bucket of ordered) {
    if (bucket.volume > poc.volume) poc = bucket;
  }

  const target = totalVolume * 0.7;
  let used = poc.volume;
  let vah = poc.price;
  let val = poc.price;
  const pocIndex = ordered.indexOf(poc);
  let up = pocIndex + 1;
  let down = pocIndex - 1;
  while (used < target && (up < ordered.length || down >= 0)) {
    const higher = up < ordered.length ? ordered[up] : null;
    const lower = down >= 0 ? ordered[down] : null;
    if (higher && (!lower || higher.volume >= lower.volume)) {
      used += higher.volume;
      vah = higher.price;
      up += 1;
    } else if (lower) {
      used += lower.volume;
      val = lower.price;
      down -= 1;
    }
  }

  return { poc: poc.price, vah, val, vwap: weightedSum / totalVolume, volume: totalVolume };
}

export interface DeltaData {
  buyVol: number; sellVol: number; net: number; buyPct: number; sellPct: number;
  bigTrades: { index: number; side: 'BUY' | 'SELL'; price: number }[];
  summary: { t: string; delta: number }[];
}

export function computeDelta(bars: Bar[], spikeMultiplier: number): DeltaData {
  const list = Array.isArray(bars) ? bars : [];
  const multiplier = clamp(finiteNumber(spikeMultiplier, DEFAULT_ORDER_FLOW.delta.spikeMultiplier), 1.5, 4);
  const valid: Bar[] = [];
  let buyVol = 0;
  let sellVol = 0;

  for (const bar of list) {
    if (!bar || !Number.isFinite(bar.o) || !Number.isFinite(bar.c) || !Number.isFinite(bar.v)) continue;
    valid.push(bar);
    if (bar.c >= bar.o) buyVol += bar.v;
    else sellVol += bar.v;
  }

  const total = buyVol + sellVol;
  const recent = valid.slice(-20);
  const recentVolume = recent.reduce((sum, bar) => sum + bar.v, 0);
  const avgVol = recent.length ? recentVolume / recent.length : 0;
  const baseVol = avgVol > 0 ? avgVol : (valid.length && Number.isFinite(total) ? total / valid.length : 0);

  const bigTrades: DeltaData['bigTrades'] = [];
  if (baseVol > 0 && Number.isFinite(baseVol)) {
    valid.forEach((bar, index) => {
      if (bar.v >= baseVol * multiplier) {
        bigTrades.push({ index, side: bar.c >= bar.o ? 'BUY' : 'SELL', price: bar.c });
      }
    });
  }

  const summary = recent.map((bar) => ({
    t: typeof bar.t === 'string' ? bar.t : '',
    delta: bar.v * (bar.c >= bar.o ? 1 : -1),
  }));

  return {
    buyVol,
    sellVol,
    net: buyVol - sellVol,
    buyPct: total > 0 ? (buyVol / total) * 100 : 0,
    sellPct: total > 0 ? (sellVol / total) * 100 : 0,
    bigTrades,
    summary,
  };
}

export interface SweepSignal { index: number; type: 'bull' | 'bear'; price: number }

export function detectSweeps(bars: Bar[], wickRatio: number): SweepSignal[] {
  const list = Array.isArray(bars) ? bars : [];
  const threshold = clamp(finiteNumber(wickRatio, DEFAULT_ORDER_FLOW.sweep.wickRatio), 40, 75) / 100;
  const signals: SweepSignal[] = [];
  const seen = new Set<number>();

  for (let i = 5; i < list.length; i += 1) {
    const bar = list[i];
    if (!bar || !Number.isFinite(bar.o) || !Number.isFinite(bar.h) || !Number.isFinite(bar.l) || !Number.isFinite(bar.c)) continue;
    const previous = list.slice(i - 5, i);
    if (previous.length < 5 || previous.some((item) => !item || !Number.isFinite(item.h) || !Number.isFinite(item.l))) continue;

    const range = bar.h - bar.l;
    if (range <= 0) continue;
    const maxPrev = Math.max(...previous.map((item) => item.h));
    const minPrev = Math.min(...previous.map((item) => item.l));

    let signal: SweepSignal | null = null;
    const upperWick = bar.h - Math.max(bar.o, bar.c);
    if (bar.h > maxPrev && bar.c < maxPrev && upperWick / range >= threshold) {
      signal = { index: i, type: 'bear', price: bar.c };
    } else {
      const lowerWick = Math.min(bar.o, bar.c) - bar.l;
      if (bar.l < minPrev && bar.c > minPrev && lowerWick / range >= threshold) {
        signal = { index: i, type: 'bull', price: bar.c };
      }
    }

    if (signal && !seen.has(i)) {
      seen.add(i);
      signals.push(signal);
    }
  }

  return signals.sort((a, b) => a.index - b.index);
}
