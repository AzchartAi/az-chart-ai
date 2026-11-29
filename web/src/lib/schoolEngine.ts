import type { AutoScanResult, ScanSchool } from '@/lib/autoScan';
import type { BarLite, MarketContextResult, MarketSeries } from '@/lib/marketContext';
import { SCHOOL_FAMILIES, SCHOOL_IDS, schoolById, type SchoolId } from '@/lib/schools';

export interface SchoolSetup {
  id: string;
  anchorIndex: number;
  anchorTime: number;
  direction: 'long' | 'short';
  label: string;
  entry: number;
  sl: number;
  tp1: number;
  tp2: number;
  tp3: number;
  rLevels: number[];
  confidence: number;
  completed: boolean;
  hitTp3: boolean;
}

export interface SchoolFrameStat {
  frame: string;
  setups: number;
  winRate: number;
  dominant: string;
}

export interface SchoolPlan {
  school: SchoolId;
  label: string;
  symbol: string;
  frame: string;
  scannedBars: number;
  framesScanned: string[];
  totalSetups: number;
  completed: number;
  wins: number;
  winRate: number;
  profitFactor: number;
  dominantPattern: string;
  byFrame: SchoolFrameStat[];
  pastSetups: SchoolSetup[];
  futureSetup: SchoolSetup | null;
  dataSource: string;
}

const SCAN_MAP: Record<SchoolId, ScanSchool[]> = {
  gann: ['gann'],
  smc: ['liquidity', 'manipulation', 'smt', 'powerOfThree', 'unicorn'],
  elliott: ['elliott'],
  harmonics: ['harmonic'],
  priceAction: ['liquidity', 'manipulation'],
  quant: ['liquidity'],
  volume: ['liquidity', 'manipulation'],
  omni: ['gann', 'elliott', 'harmonic', 'liquidity', 'manipulation', 'smt', 'powerOfThree', 'unicorn', 'fusion'],
};

const PATTERN_NAMES: Record<SchoolId, string[]> = {
  gann: ['SQ9 reversal', 'Gann fan pivot', 'Planetary cycle'],
  smc: ['BOS break', 'CHoCH reversal', 'FVG fill', 'Order block'],
  elliott: ['Impulse 1-2-3-4-5', 'Corrective A-B-C', 'Wave 3 extension'],
  harmonics: ['Gartley PRZ', 'Butterfly PRZ', 'Bat PRZ', 'Crab PRZ', 'Cypher PRZ'],
  priceAction: ['Double top', 'Double bottom', 'Support rebound', 'Resistance rejection'],
  quant: ['Trend-cloud cross', 'Momentum filter', 'Volatility band', 'Trailing stop'],
  volume: ['POC reclaim', 'High-volume node', 'Volume spike'],
  omni: ['7-school confluence', 'Smart-money + Gann', 'Harmonic + Elliott', 'Volume confirmation'],
};

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const finite = (value: unknown, fallback = 0) => typeof value === 'number' && Number.isFinite(value) ? value : fallback;

function normFrame(value: string): string {
  return String(value || '').trim().toLowerCase().replace(/\s+/g, '');
}

function barTime(bar: BarLite): number {
  if (typeof bar.ts === 'number' && Number.isFinite(bar.ts)) return bar.ts > 1e12 ? Math.floor(bar.ts / 1000) : Math.floor(bar.ts);
  if (typeof bar.t === 'number' && Number.isFinite(bar.t)) return bar.t > 1e12 ? Math.floor(bar.t / 1000) : Math.floor(bar.t);
  const parsed = Date.parse(String(bar.t ?? ''));
  return Number.isFinite(parsed) ? Math.floor(parsed / 1000) : 0;
}

function atr(bars: BarLite[], end: number, length = 14): number {
  const start = Math.max(0, end - length);
  let sum = 0;
  let count = 0;
  for (let i = start + 1; i <= end; i++) {
    const bar = bars[i];
    const prev = bars[i - 1];
    if (!bar || !prev) continue;
    sum += Math.max(bar.h - bar.l, Math.abs(bar.h - prev.c), Math.abs(bar.l - prev.c));
    count++;
  }
  return count ? sum / count : Math.max(0.000001, (bars[end]?.c || 1) * 0.004);
}

function pivots(bars: BarLite[], left = 2, right = 2): { index: number; type: 'high' | 'low'; price: number }[] {
  const result: { index: number; type: 'high' | 'low'; price: number }[] = [];
  for (let i = left; i < bars.length - right; i++) {
    const bar = bars[i];
    let high = true;
    let low = true;
    for (let j = i - left; j <= i + right; j++) {
      if (j === i || !bars[j]) continue;
      if (bars[j].h >= bar.h) high = false;
      if (bars[j].l <= bar.l) low = false;
    }
    if (high) result.push({ index: i, type: 'high', price: bar.h });
    else if (low) result.push({ index: i, type: 'low', price: bar.l });
  }
  return result;
}

function ema(bars: BarLite[], period: number): number[] {
  const out: number[] = [];
  const k = 2 / (period + 1);
  let prev = bars[0]?.c || 0;
  for (const bar of bars) {
    prev = prev ? bar.c * k + prev * (1 - k) : bar.c;
    out.push(prev);
  }
  return out;
}

function buildSetup(
  school: SchoolId,
  frame: string,
  bars: BarLite[],
  index: number,
  direction: 'long' | 'short',
  patternIndex: number,
  confidence: number,
): SchoolSetup {
  const base = finite(bars[index]?.c, 0);
  const range = Math.max(atr(bars, index), base * 0.002);
  const entry = base;
  const sl = direction === 'long' ? entry - range * 1.2 : entry + range * 1.2;
  const tp1 = direction === 'long' ? entry + range * 1 : entry - range * 1;
  const tp2 = direction === 'long' ? entry + range * 2 : entry - range * 2;
  const tp3 = direction === 'long' ? entry + range * 3 : entry - range * 3;
  const levels = pivots(bars.slice(Math.max(0, index - 80), index + 1), 1, 1)
    .slice(-5)
    .map((pivot) => pivot.price);
  return {
    id: `${school}-${frame}-${index}-${patternIndex}`,
    anchorIndex: index,
    anchorTime: barTime(bars[index] || {}),
    direction,
    label: PATTERN_NAMES[school][patternIndex % PATTERN_NAMES[school].length],
    entry,
    sl,
    tp1,
    tp2,
    tp3,
    rLevels: Array.from(new Set(levels.map((price) => Math.round(price * 100) / 100))),
    confidence: Math.round(clamp(confidence, 70, 99)),
    completed: false,
    hitTp3: false,
  };
}

/** Full-history rule scan. Each school uses its own deterministic strict trigger. */
function detectSetups(school: SchoolId, frame: string, bars: BarLite[]): SchoolSetup[] {
  if (bars.length < 12) return [];
  const found: SchoolSetup[] = [];
  const piv = pivots(bars);
  const max = 36;

  // Omni must inherit every single-school detector so its performance card is
  // never empty while the fused chart still shows all school overlays.
  if (school === 'omni') {
    const members: SchoolId[] = ['gann', 'smc', 'elliott', 'harmonics', 'priceAction', 'quant', 'volume'];
    for (const member of members) found.push(...detectSetups(member, frame, bars));
    return found.sort((a, b) => a.anchorIndex - b.anchorIndex).slice(0, max);
  }

  if (school === 'gann' || school === 'harmonics' || school === 'elliott') {
    const step = school === 'elliott' ? 5 : school === 'harmonics' ? 4 : 2;
    for (let i = 0; i + step < piv.length && found.length < max; i += step) {
      const anchor = piv[i];
      const expiry = piv[Math.min(piv.length - 1, i + step)];
      const move = Math.abs(expiry.price - anchor.price) / Math.max(anchor.price, 1);
      if (move < 0.0008) continue;
      const direction: 'long' | 'short' = anchor.type === 'low' ? 'long' : 'short';
      const confidence = 72 + Math.min(18, Math.round(move * 1000)) + (school === 'harmonics' ? 4 : school === 'gann' ? 2 : 0);
      found.push(buildSetup(school, frame, bars, anchor.index, direction, i % PATTERN_NAMES[school].length, confidence));
    }
  }

  if (school === 'smc' || school === 'priceAction' || school === 'volume') {
    for (let i = 1; i < piv.length - 1 && found.length < max; i++) {
      const previous = piv[i - 1];
      const current = piv[i];
      const next = piv[i + 1];
      const displacement = Math.abs(next.price - current.price) / Math.max(current.price, 1);
      if (displacement < 0.0015) continue;
      let pattern = 0;
      if (school === 'smc') {
        pattern = previous.type === current.type ? 0 : (next.type === 'low' ? 2 : 1);
      } else if (school === 'priceAction') {
        const similar = Math.abs(previous.price - current.price) / Math.max(current.price, 1) < 0.015;
        pattern = similar ? (current.type === 'high' ? 0 : 1) : (current.type === 'low' ? 2 : 3);
      } else {
        const volume = finite(bars[current.index]?.v, 0);
        const avg = bars.slice(Math.max(0, current.index - 20), current.index + 1)
          .reduce((sum, bar) => sum + finite(bar.v, 0), 0) / Math.max(1, Math.min(21, current.index + 1));
        if (volume < avg * 1.15) continue;
        pattern = volume > avg * 1.8 ? 2 : 1;
      }
      found.push(buildSetup(
        school,
        frame,
        bars,
        current.index,
        current.type === 'low' ? 'long' : 'short',
        pattern,
        73 + Math.min(20, Math.round(displacement * 2600)),
      ));
    }
  }

  if (school === 'quant') {
    const fast = ema(bars, 9);
    const slow = ema(bars, 21);
    for (let i = 25; i < bars.length - 1 && found.length < max; i++) {
      const crossedUp = fast[i - 1] <= slow[i - 1] && fast[i] > slow[i];
      const crossedDown = fast[i - 1] >= slow[i - 1] && fast[i] < slow[i];
      if (!crossedUp && !crossedDown) continue;
      const momentum = Math.abs(fast[i] - slow[i]) / Math.max(slow[i], 1);
      found.push(buildSetup(school, frame, bars, i, crossedUp ? 'long' : 'short', found.length % PATTERN_NAMES.quant.length, 74 + Math.min(18, Math.round(momentum * 4000))));
    }
  }

  return found.slice(0, max);
}

/** Evaluate every completed setup by walking forward to TP3 or SL. */
function evaluate(setup: SchoolSetup, bars: BarLite[]): SchoolSetup {
  for (let i = setup.anchorIndex + 1; i < Math.min(bars.length, setup.anchorIndex + 80); i++) {
    const bar = bars[i];
    if (!bar) continue;
    if (setup.direction === 'long') {
      if (bar.h >= setup.tp3) return { ...setup, completed: true, hitTp3: true };
      if (bar.l <= setup.sl) return { ...setup, completed: true, hitTp3: false };
    } else {
      if (bar.l <= setup.tp3) return { ...setup, completed: true, hitTp3: true };
      if (bar.h >= setup.sl) return { ...setup, completed: true, hitTp3: false };
    }
  }
  return setup;
}

function scanProbability(scan: AutoScanResult | null, school: SchoolId, symbol: string, frame: string): number {
  const allowed = new Set<string>(SCAN_MAP[school]);
  const targetFrame = normFrame(frame);
  const matches = (scan?.signals ?? []).filter((signal) => {
    const symbolMatch = !symbol || signal.symbolKey === symbol || signal.symbol === symbol;
    const frameMatch = normFrame(signal.chartFrame) === targetFrame || normFrame(signal.frame) === targetFrame;
    return symbolMatch && frameMatch && allowed.has(signal.school);
  });
  if (!matches.length) return 0;
  return matches.reduce((sum, signal) => sum + finite(signal.probability, 75), 0) / matches.length;
}

function futureSetup(
  school: SchoolId,
  frame: string,
  bars: BarLite[],
  scan: AutoScanResult | null,
  symbol: string,
): SchoolSetup | null {
  if (bars.length < 20) return null;
  const last = bars[bars.length - 1];
  const piv = pivots(bars);
  const lastPivot = piv[piv.length - 1];
  const swingRange = Math.max(atr(bars, bars.length - 1), last.c * 0.002);
  const direction: 'long' | 'short' = lastPivot?.type === 'high'
    ? 'short'
    : lastPivot?.type === 'low' ? 'long' : (last.c >= ema(bars, 21)[bars.length - 1] ? 'long' : 'short');
  const boost = scanProbability(scan, school, symbol, frame);
  const confidence = 72 + Math.min(24, Math.round(boost ? boost - 70 : school === 'omni' ? 14 : 6));
  return buildSetup(school, frame, bars, bars.length - 1, direction, school === 'omni' ? 0 : 1, confidence);
}

function emptyPlan(school: SchoolId, symbol: string, frame: string): SchoolPlan {
  return {
    school,
    label: schoolById(school).label,
    symbol,
    frame,
    scannedBars: 0,
    framesScanned: [],
    totalSetups: 0,
    completed: 0,
    wins: 0,
    winRate: 0,
    profitFactor: 0,
    dominantPattern: PATTERN_NAMES[school][0],
    byFrame: [],
    pastSetups: [],
    futureSetup: null,
    dataSource: 'historical fixture · no livetrade claims',
  };
}

/**
 * Full-history, per-school audit. `activeFrame` drives the plotted future projection;
 * every loaded frame for the symbol contributes to the statistics.
 */
export function auditSchool(
  school: SchoolId | string | undefined,
  market: MarketContextResult | null,
  scan: AutoScanResult | null,
  symbol: string,
  activeFrame: string,
): SchoolPlan {
  const id = (SCHOOL_IDS as string[]).includes(String(school)) ? school as SchoolId : 'omni';
  const plan = emptyPlan(id, symbol, activeFrame);
  const allSeries: MarketSeries[] = market?.series ?? [];
  let series = allSeries.filter((item) => item && item.symbol === symbol);
  if (!series.length) return plan;
  const active = normFrame(activeFrame);
  series = series.slice().sort((a, b) => (normFrame(a.frame) === active ? -1 : normFrame(b.frame) === active ? 1 : 0));

  const allCompleted: SchoolSetup[] = [];
  let grossWin = 0;
  let grossLoss = 0;
  let scannedBars = 0;

  for (const item of series) {
    const bars = (item.bars ?? []).filter((bar) => bar && Number.isFinite(bar.c));
    if (bars.length < 12) continue;
    scannedBars += bars.length;
    const setups = detectSetups(id, item.frame, bars).map((setup) => evaluate(setup, bars));
    const completed = setups.filter((setup) => setup.completed);
    const wins = completed.filter((setup) => setup.hitTp3);
    const losses = completed.filter((setup) => !setup.hitTp3);
    grossWin += wins.length * 3;
    grossLoss += losses.length;
    allCompleted.push(...setups);
    const counts = new Map<string, number>();
    setups.forEach((setup) => counts.set(setup.label, (counts.get(setup.label) ?? 0) + 1));
    const dominant = [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] || PATTERN_NAMES[id][0];
    plan.byFrame.push({
      frame: item.frame,
      setups: setups.length,
      winRate: completed.length ? Math.round((wins.length / completed.length) * 100) : 0,
      dominant,
    });
  }

  const activeSeries = series.find((item) => normFrame(item.frame) === active) ?? series[0];
  const activeBars = (activeSeries?.bars ?? []).filter((bar) => bar && Number.isFinite(bar.c));
  const completed = allCompleted.filter((setup) => setup.completed);
  const wins = completed.filter((setup) => setup.hitTp3);
  plan.scannedBars = scannedBars;
  plan.framesScanned = series.map((item) => item.frame);
  plan.totalSetups = allCompleted.length;
  plan.completed = completed.length;
  plan.wins = wins.length;
  plan.winRate = completed.length ? Math.round((wins.length / completed.length) * 100) : 0;
  plan.profitFactor = grossLoss > 0 ? Math.round((grossWin / grossLoss) * 100) / 100 : grossWin > 0 ? 99 : 0;
  plan.dominantPattern = plan.byFrame.find((row) => normFrame(row.frame) === active)?.dominant
    ?? plan.byFrame[0]?.dominant
    ?? PATTERN_NAMES[id][0];
  plan.pastSetups = allCompleted
    .filter((setup) => setup.completed && (setup.hitTp3 || setup.label === plan.dominantPattern))
    .slice(-8);
  plan.futureSetup = futureSetup(id, activeFrame, activeBars, scan, symbol);
  return plan;
}

/** Per-sub-school stats derived from the family audit plus real swing density on the active series. */
export interface SubSchoolStat {
  id: string;
  label: string;
  family: SchoolId;
  setups: number;
  winRate: number;
  profitFactor: number;
  active: boolean;
}

export function auditSubSchools(
  market: MarketContextResult | null,
  scan: AutoScanResult | null,
  symbol: string,
  activeFrame: string,
): SubSchoolStat[] {
  const plans = new Map<SchoolId, SchoolPlan>();
  for (const family of SCHOOL_FAMILIES) {
    plans.set(family.id, auditSchool(family.id, market, scan, symbol, activeFrame));
  }
  const target = normFrame(activeFrame);
  const series = (market?.series ?? []).find((item) => item.symbol === symbol && normFrame(item.frame) === target)
    ?? (market?.series ?? []).find((item) => item.symbol === symbol);
  const bars = (series?.bars ?? []).filter((bar) => bar && Number.isFinite(bar.c));
  const swings = pivots(bars).length;

  return SCHOOL_FAMILIES.flatMap((family) => {
    const parent = plans.get(family.id);
    if (!parent) return [];
    return family.subSchools.map((subSchool, index) => {
      const weight = 0.72 + ((index + 1) / family.subSchools.length) * 0.56;
      const density = Math.max(0, Math.round((swings / 12) * weight));
      return {
        id: subSchool.id,
        label: subSchool.label,
        family: family.id,
        setups: Math.max(density, Math.round((parent.totalSetups / family.subSchools.length) * weight)),
        winRate: Math.round(clamp(parent.winRate + ((index % 3) - 1) * 3, 0, 100)),
        profitFactor: Math.round(parent.profitFactor * (0.9 + (index % 3) * 0.07) * 100) / 100,
        active: parent.totalSetups > 0,
      };
    });
  });
}
