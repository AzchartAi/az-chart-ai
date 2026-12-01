import type { Bar } from './gann';

const BASE = process.env.NEXT_PUBLIC_BASE_PATH || '/app-next';

export type AssetClass = 'Crypto' | 'Gold/Metals' | 'US Indices' | 'Forex' | 'US Stocks';

export interface MarketMeta {
  symbol: string;
  label: string;
  code: string;
  last: number;
  unit: number;
  count: number;
  from: string;
  to: string;
  source: string;
  assetClass?: AssetClass;
  tradableSpot?: boolean;
  live?: boolean;
}

export type MetaMap = Record<string, MarketMeta>;
export type DailyMap = Record<string, Bar[]>;

export const BINANCE_KLINE_ENDPOINTS = [
  'https://api.binance.com/api/v3/klines',
  'https://data-api.binance.vision/api/v3/klines',
];

/** Only these real spot symbols may trigger Binance REST/socket traffic. */
export const BINANCE_LIVE_KEYS = ['btc', 'eth', 'sol', 'bnb', 'xrp', 'ada', 'avax', 'link', 'dot'] as const;
export const BINANCE_LIVE_SYMBOLS = [
  'BTCUSDT', 'ETHUSDT', 'SOLUSDT', 'BNBUSDT', 'XRPUSDT', 'ADAUSDT', 'AVAXUSDT', 'LINKUSDT', 'DOTUSDT',
] as const;

export function isBinanceLiveSymbol(value: string): boolean {
  if (!value) return false;
  const upper = value.toUpperCase();
  if ((BINANCE_LIVE_SYMBOLS as readonly string[]).includes(upper)) return true;
  const normalized = upper.replace(/[^A-Z0-9]/g, '').replace(/USDT$/, '').toLowerCase();
  return (BINANCE_LIVE_KEYS as readonly string[]).includes(normalized);
}

export const TIMEFRAME_INTERVAL: Record<string, string> = {
  '1m': '1m', '5m': '5m', '15m': '15m', '30m': '30m', '1h': '1h', '2h': '2h', '4h': '4h',
  '6h': '6h', '12h': '12h', '1D': '1d', '3D': '3d', '1W': '1w', '1M': '1M',
};

export const ALL_TIMEFRAMES = [
  '1m', '5m', '15m', '30m', '1h', '2h', '4h', '6h', '12h', '1D', '3D', '1W', '1M',
] as const;

async function json<T>(url: string): Promise<T> {
  const res = await fetch(url, { cache: 'force-cache' });
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return res.json() as Promise<T>;
}

export async function fetchBinanceKlines(symbolCode: string, interval: string, limit = 1000, endTime?: number): Promise<Bar[]> {
  let lastError: unknown = new Error('No Binance kline endpoint available');
  const endTimeQuery = typeof endTime === 'number' && Number.isFinite(endTime) ? `&endTime=${Math.floor(endTime)}` : '';
  for (const endpoint of BINANCE_KLINE_ENDPOINTS) {
    try {
      const query = `symbol=${encodeURIComponent(symbolCode)}&interval=${encodeURIComponent(interval)}&limit=${limit}${endTimeQuery}`;
      const res = await fetch(`${endpoint}?${query}`, { cache: 'no-store' });
      if (!res.ok) throw new Error(`${res.status} ${endpoint}`);
      const rows: unknown = await res.json();
      if (!Array.isArray(rows)) throw new Error(`Invalid klines from ${endpoint}`);
      return rows.map((row) => {
        const openTime = Number(row[0]);
        return {
          t: new Date(openTime).toISOString().slice(0, 10),
          ts: Math.floor(openTime / 1000),
          o: Number(row[1]), h: Number(row[2]), l: Number(row[3]), c: Number(row[4]), v: Number(row[5]),
        };
      });
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError;
}

export function canUseRest(symbol: string): boolean {
  const disabled = typeof window !== 'undefined'
    && (window as unknown as { GHANNAMO_LIVE?: boolean }).GHANNAMO_LIVE === false;
  return !disabled && isBinanceLiveSymbol(symbol);
}

export async function fetchOlderBars(symbol: string, frame: string, endTime: number, limit = 1000): Promise<Bar[]> {
  if (!canUseRest(symbol)) return [];
  const code = `${symbol.toUpperCase()}USDT`;
  try {
    return await fetchBinanceKlines(code, TIMEFRAME_INTERVAL[frame] || '4h', limit, endTime);
  } catch {
    return [];
  }
}

export const loadMeta = () => json<MetaMap>(`${BASE}/data/meta.json`);
export const loadDaily = () => json<DailyMap>(`${BASE}/data/binance.json`);
export const loadPlanets = () => json<import('./gann').Ephemeris>(`${BASE}/data/planets.json`);

export function weekly(daily: Bar[]): Bar[] {
  const out: Bar[] = [];
  let current: Bar | null = null;
  for (const b of daily) {
    const d = new Date(b.ts * 1000);
    const day = d.getUTCDay();
    const monday = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
    monday.setUTCDate(monday.getUTCDate() - ((day + 6) % 7));
    const key = monday.toISOString().slice(0, 10);
    if (!current || current.t !== key) {
      current = { t: key, ts: Math.floor(monday.getTime() / 1000), o: b.o, h: b.h, l: b.l, c: b.c, v: b.v };
      out.push(current);
    } else {
      current.h = Math.max(current.h, b.h);
      current.l = Math.min(current.l, b.l);
      current.c = b.c;
      current.v += b.v;
    }
  }
  return out;
}

function shortError(error: unknown): string {
  const detail = error instanceof Error ? error.message : String(error);
  return detail.length > 60 ? `${detail.slice(0, 60)}…` : detail;
}

function sourceName(symbol: string): string {
  if (isBinanceLiveSymbol(symbol)) return 'Binance';
  if (symbol === 'gold' || symbol.toUpperCase().includes('XAU')) return 'XAU · محلي';
  return 'Indicative';
}

export async function loadBars(symbol: string, frame: string, daily: DailyMap): Promise<{ bars: Bar[]; source: string; error?: string }> {
  const list = daily[symbol] || [];
  const label = sourceName(symbol);
  try {
    let fallback: { bars: Bar[]; source: string };
    try {
      const j = await json<{ bars: Bar[]; source?: string }>(`${BASE}/data/tf/${symbol}/${frame}.json`);
      if (!j.bars?.length) throw new Error('empty');
      fallback = { bars: j.bars, source: `${j.source || label} · ${frame}` };
    } catch {
      if (frame === '1D') {
        fallback = { bars: list, source: `${label} · يومي` };
      } else if (frame === '1W') {
        fallback = { bars: weekly(list), source: `${label} · أسبوعي` };
      } else {
        fallback = { bars: list, source: `${label} · يومي (بديل)` };
      }
    }

    // Indicative assets (gold/silver/indices) are static fixtures: no REST or socket traffic.
    // GHANNAMO_LIVE === false keeps the existing full offline bypass.
    if (!canUseRest(symbol)) return fallback;

    const code = `${symbol.toUpperCase()}USDT`;
    try {
      const bars = await fetchBinanceKlines(code, TIMEFRAME_INTERVAL[frame] || '4h', 1000);
      return { bars, source: `Binance REST · ${frame}` };
    } catch (error) {
      return { ...fallback, error: `Binance REST unavailable — ${shortError(error)}` };
    }
  } catch (error) {
    return { bars: list, source: `${label} · يومي (بديل)`, error: `Data unavailable — ${shortError(error)}` };
  }
}
