import type { Bar } from './gann';

export type SmcLayer = 'structure' | 'orderBlocks' | 'fvg' | 'equal' | 'strength';
export type ObMitigation = 'wick' | 'close';

export interface SmcConfig {
  swingLength: number;
  showStructure: boolean;
  showOrderBlocks: boolean;
  showFvg: boolean;
  showEqual: boolean;
  showStrength: boolean;
  showMitigatedObs: boolean;
  maxActiveObs: number;
  obMitigation: ObMitigation;
  hideFilledFvg: boolean;
  minGapPct: number;
  eqTolerancePct: number;
  colors: {
    bull: string;
    bear: string;
    supply: string;
    demand: string;
    fvg: string;
    equal: string;
  };
}

export const DEFAULT_SMC: SmcConfig = {
  swingLength: 5,
  showStructure: true,
  showOrderBlocks: true,
  showFvg: true,
  showEqual: true,
  showStrength: true,
  showMitigatedObs: false,
  maxActiveObs: 3,
  obMitigation: 'close',
  hideFilledFvg: true,
  minGapPct: 0.05,
  eqTolerancePct: 0.1,
  colors: {
    bull: '#22c55e',
    bear: '#ef4444',
    supply: '#ef4444',
    demand: '#10b981',
    fvg: '#38bdf8',
    equal: '#a78bfa',
  },
};

export interface Swing { index: number; time: string; price: number; type: 'high' | 'low' }
export interface StructureEvent {
  id: string;
  type: 'BOS' | 'CHoCH';
  direction: 'bull' | 'bear';
  fromIndex: number;
  toIndex: number;
  price: number;
}
export interface OrderBlock {
  id: string;
  type: 'supply' | 'demand';
  top: number;
  bottom: number;
  startIndex: number;
  endIndex: number;
  mitigated: boolean;
  label: string;
  eventId: string;
}
export interface FvgZone {
  id: string;
  type: 'bull' | 'bear';
  top: number;
  bottom: number;
  startIndex: number;
  endIndex: number;
  filled: boolean;
  label: string;
}
export interface EqualLevel {
  id: string;
  type: 'EQH' | 'EQL';
  aIndex: number;
  bIndex: number;
  price: number;
}
export interface StrengthLevel {
  id: string;
  label: 'Strong High' | 'Weak Low' | 'Strong Low' | 'Weak High';
  index: number;
  price: number;
}
export interface SmcResult {
  swings: Swing[];
  events: StructureEvent[];
  orderBlocks: OrderBlock[];
  fvgs: FvgZone[];
  equalLevels: EqualLevel[];
  strengthLevels: StrengthLevel[];
  trend: 'up' | 'down';
}

export const EMPTY: SmcResult = {
  swings: [], events: [], orderBlocks: [], fvgs: [], equalLevels: [], strengthLevels: [], trend: 'up',
};

export function findSwings(bars: Bar[], length: number): Swing[] {
  const n = bars.length;
  const len = Math.max(2, Math.floor(length));
  if (n < len * 2 + 1) return [];
  const out: Swing[] = [];
  for (let i = len; i < n - len; i++) {
    let high = true;
    let low = true;
    let strictHigh = false;
    let strictLow = false;
    for (let j = i - len; j <= i + len; j++) {
      if (j === i) continue;
      if (bars[j].h > bars[i].h) high = false;
      if (bars[j].l < bars[i].l) low = false;
      if (bars[j].h < bars[i].h || bars[j].l > bars[i].l) strictHigh = true;
      if (bars[j].l > bars[i].l || bars[j].h < bars[i].h) strictLow = true;
    }
    if (high && strictHigh) out.push({ index: i, time: bars[i].t, price: bars[i].h, type: 'high' });
    if (low && strictLow) out.push({ index: i, time: bars[i].t, price: bars[i].l, type: 'low' });
  }
  return out.sort((a, b) => a.index - b.index);
}

function crossed(bar: Bar, level: number, direction: 'bull' | 'bear', method: 'wick' | 'close') {
  if (method === 'close') return direction === 'bull' ? bar.c > level : bar.c < level;
  return direction === 'bull' ? bar.h > level : bar.l < level;
}

export function computeSmc(bars: Bar[], cfg: SmcConfig): SmcResult {
  const len = Math.max(3, Math.min(20, Math.floor(cfg.swingLength)));
  if (bars.length < len * 2 + 3) return EMPTY;
  const swings = findSwings(bars, len);
  if (!swings.length) return { ...EMPTY, swings };

  const mid = Math.floor(bars.length / 2);
  let trend: 'up' | 'down' = bars[mid].c >= bars[Math.max(0, mid - len)].c ? 'up' : 'down';
  let lastSH: Swing | null = null;
  let lastSL: Swing | null = null;
  let swingCursor = 0;
  let lastEventIndex = -len;
  const events: StructureEvent[] = [];

  for (let i = len; i < bars.length; i++) {
    while (swingCursor < swings.length && swings[swingCursor].index < i) {
      const s = swings[swingCursor++];
      if (s.type === 'high') lastSH = s;
      else lastSL = s;
    }
    if (i - lastEventIndex < len) continue;
    const bar = bars[i];
    let event: Omit<StructureEvent, 'id'> | null = null;
    if (trend === 'up') {
      if (lastSL && crossed(bar, lastSL.price, 'bear', 'close')) {
        event = { type: 'CHoCH', direction: 'bear', fromIndex: lastSL.index, toIndex: i, price: lastSL.price };
        trend = 'down';
        lastSL = null;
      } else if (lastSH && crossed(bar, lastSH.price, 'bull', 'close')) {
        event = { type: 'BOS', direction: 'bull', fromIndex: lastSH.index, toIndex: i, price: lastSH.price };
        lastSH = null;
      }
    } else {
      if (lastSH && crossed(bar, lastSH.price, 'bull', 'close')) {
        event = { type: 'CHoCH', direction: 'bull', fromIndex: lastSH.index, toIndex: i, price: lastSH.price };
        trend = 'up';
        lastSH = null;
      } else if (lastSL && crossed(bar, lastSL.price, 'bear', 'close')) {
        event = { type: 'BOS', direction: 'bear', fromIndex: lastSL.index, toIndex: i, price: lastSL.price };
        lastSL = null;
      }
    }
    if (event) {
      events.push({ ...event, id: `${event.type}-${i}` });
      lastEventIndex = i;
    }
  }

  const orderBlocks: OrderBlock[] = [];
  events.forEach((event, idx) => {
    const wantBull = event.direction === 'bull';
    let candidate = -1;
    const searchStart = Math.max(0, event.toIndex - 40);
    for (let j = event.toIndex - 1; j >= searchStart; j--) {
      const barIsBull = bars[j].c >= bars[j].o;
      if (barIsBull !== wantBull) { candidate = j; break; }
    }
    if (candidate < 0) return;
    const top = Math.max(bars[candidate].o, bars[candidate].c);
    const bottom = Math.min(bars[candidate].o, bars[candidate].c);
    if (!(top > bottom)) return;
    const type = wantBull ? 'demand' : 'supply';
    let endIndex = bars.length - 1;
    let mitigated = false;
    for (let k = candidate + 1; k < bars.length; k++) {
      const hit = cfg.obMitigation === 'close'
        ? (type === 'demand' ? bars[k].c <= bottom : bars[k].c >= top)
        : (type === 'demand' ? bars[k].l <= bottom : bars[k].h >= top);
      if (hit) { endIndex = k; mitigated = true; break; }
    }
    if (!cfg.showMitigatedObs && mitigated) return;
    orderBlocks.push({
      id: `ob-${event.id}-${candidate}`,
      type,
      top,
      bottom,
      startIndex: candidate,
      endIndex,
      mitigated,
      label: `${type === 'demand' ? 'Demand OB' : 'Supply OB'} (${idx + 1})`,
      eventId: event.id,
    });
  });
  const activeBlocks = orderBlocks.filter((o) => !o.mitigated).sort((a, b) => b.startIndex - a.startIndex).slice(0, cfg.maxActiveObs);
  const mitigatedBlocks = orderBlocks.filter((o) => o.mitigated).sort((a, b) => b.startIndex - a.startIndex).slice(0, cfg.maxActiveObs);

  const fvgs: FvgZone[] = [];
  for (let i = 2; i < bars.length; i++) {
    const prev = bars[i - 2];
    const curr = bars[i];
    let type: 'bull' | 'bear' | null = null;
    let top = 0, bottom = 0;
    if (prev.h < curr.l) { type = 'bull'; top = curr.l; bottom = prev.h; }
    else if (prev.l > curr.h) { type = 'bear'; top = prev.l; bottom = curr.h; }
    if (!type || !(top > bottom)) continue;
    const gapPct = ((top - bottom) / ((top + bottom) / 2)) * 100;
    if (gapPct < cfg.minGapPct) continue;
    let endIndex = bars.length - 1;
    let filled = false;
    for (let k = i + 1; k < bars.length; k++) {
      const closed = type === 'bull' ? bars[k].c <= bottom : bars[k].c >= top;
      if (closed) { endIndex = k; filled = true; break; }
    }
    if (cfg.hideFilledFvg && filled) continue;
    fvgs.push({
      id: `fvg-${i}`,
      type,
      top,
      bottom,
      startIndex: i - 1,
      endIndex,
      filled,
      label: `FVG ${type === 'bull' ? '▲' : '▼'}`,
    });
  }

  const equalLevels: EqualLevel[] = [];
  for (let i = 1; i < swings.length; i++) {
    const a = swings[i - 1];
    const b = swings[i];
    if (a.type !== b.type) continue;
    const diffPct = (Math.abs(a.price - b.price) / a.price) * 100;
    if (diffPct > cfg.eqTolerancePct) continue;
    equalLevels.push({
      id: `eq-${a.index}-${b.index}`,
      type: a.type === 'high' ? 'EQH' : 'EQL',
      aIndex: a.index,
      bIndex: b.index,
      price: (a.price + b.price) / 2,
    });
  }

  const touched = (s: Swing) => {
    for (let k = s.index + 1; k < bars.length; k++) {
      if (s.type === 'high' ? bars[k].h > s.price : bars[k].l < s.price) return false;
    }
    return true;
  };
  const unmitigated = swings.filter((s) => !touched(s));
  const highs = unmitigated.filter((s) => s.type === 'high').sort((a, b) => b.price - a.price);
  const lows = unmitigated.filter((s) => s.type === 'low').sort((a, b) => a.price - b.price);
  const strengthLevels: StrengthLevel[] = [];
  if (highs[0]) strengthLevels.push({
    id: `strength-high-${highs[0].index}`,
    label: trend === 'up' ? 'Strong High' : 'Weak High',
    index: highs[0].index,
    price: highs[0].price,
  });
  if (lows[0]) strengthLevels.push({
    id: `strength-low-${lows[0].index}`,
    label: trend === 'down' ? 'Strong Low' : 'Weak Low',
    index: lows[0].index,
    price: lows[0].price,
  });

  return {
    swings,
    events,
    orderBlocks: [...activeBlocks, ...mitigatedBlocks],
    fvgs: fvgs.slice(-40),
    equalLevels,
    strengthLevels,
    trend,
  };
}
