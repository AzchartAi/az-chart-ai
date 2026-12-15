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

export async function fetchBinanceKlines(symbolCode: string, interval: string, limit = 1000, endTime?: number, startTime?: number): Promise<Bar[]> {
  let lastError: unknown = new Error('No Binance kline endpoint available');
  const endTimeQuery = typeof endTime === 'number' && Number.isFinite(endTime) ? `&endTime=${Math.floor(endTime)}` : '';
  const startTimeQuery = typeof startTime === 'number' && Number.isFinite(startTime) && startTime >= 0 ? `&startTime=${Math.floor(startTime)}` : '';
  for (const endpoint of BINANCE_KLINE_ENDPOINTS) {
    try {
      const query = `symbol=${encodeURIComponent(symbolCode)}&interval=${encodeURIComponent(interval)}&limit=${limit}${startTimeQuery}${endTimeQuery}`;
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

const MARKET_PROXY = (process.env.NEXT_PUBLIC_MARKET_PROXY_URL || '').replace(/\/$/, '');

/** Spot/futures global assets routed to Yahoo Finance (free, via proxy when configured). */
export const GLOBAL_YAHOO_SYMBOLS: Record<string, { symbol: string; label: string }> = {
  gold: { symbol: 'GC=F', label: 'عقود الذهب الآجلة' },
  silver: { symbol: 'SI=F', label: 'عقود الفضة الآجلة' },
  us500: { symbol: '^GSPC', label: 'مؤشر S&P 500' },
  nas100: { symbol: '^NDX', label: 'مؤشر Nasdaq 100' },
  eurusd: { symbol: 'EURUSD=X', label: 'يورو/دولار' },
  gbpusd: { symbol: 'GBPUSD=X', label: 'جنيه/دولار' },
  usdjpy: { symbol: 'JPY=X', label: 'دولار/ين' },
};

const YAHOO_FRAME: Record<string, { interval: string; range: string; bucket?: number }> = {
  '1m': { interval: '1m', range: '5d' },
  '5m': { interval: '5m', range: '5d' },
  '15m': { interval: '15m', range: '1mo' },
  '30m': { interval: '30m', range: '1mo' },
  '1h': { interval: '60m', range: '6mo' },
  '2h': { interval: '60m', range: '6mo', bucket: 7200 },
  '4h': { interval: '60m', range: '6mo', bucket: 14400 },
  '6h': { interval: '60m', range: '6mo', bucket: 21600 },
  '12h': { interval: '60m', range: '1y', bucket: 43200 },
  '1D': { interval: '1d', range: '5y' },
  '3D': { interval: '1d', range: '5y', bucket: 259200 },
  '1W': { interval: '1wk', range: '10y' },
  '1M': { interval: '1mo', range: 'max' },
};

function liveDisabled(): boolean {
  return typeof window !== 'undefined'
    && (window as unknown as { GHANNAMO_LIVE?: boolean }).GHANNAMO_LIVE === false;
}

function aggregateBars(bars: Bar[], bucketSec: number): Bar[] {
  const out: Bar[] = [];
  for (const bar of bars) {
    const bucket = Math.floor(bar.ts / bucketSec) * bucketSec;
    const last = out[out.length - 1];
    if (!last || last.ts !== bucket) {
      out.push({ t: new Date(bucket * 1000).toISOString().slice(0, 10), ts: bucket, o: bar.o, h: bar.h, l: bar.l, c: bar.c, v: bar.v });
    } else {
      last.h = Math.max(last.h, bar.h);
      last.l = Math.min(last.l, bar.l);
      last.c = bar.c;
      last.v += bar.v;
    }
  }
  return out;
}

async function fetchYahooBars(symbol: string, frame: string): Promise<Bar[]> {
  const cfg = GLOBAL_YAHOO_SYMBOLS[symbol];
  const spec = YAHOO_FRAME[frame] || YAHOO_FRAME['1h'];
  if (!cfg || !spec) return [];
  const urls = [
    MARKET_PROXY ? `${MARKET_PROXY}/market/yahoo?symbol=${encodeURIComponent(cfg.symbol)}&interval=${spec.interval}&range=${spec.range}` : null,
    `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(cfg.symbol)}?range=${spec.range}&interval=${spec.interval}`,
  ].filter((u): u is string => Boolean(u));
  for (const url of urls) {
    try {
      const res = await fetch(url, { cache: 'no-store' });
      if (!res.ok) throw new Error(`${res.status}`);
      const data = await res.json();
      let rows: { ts: number; o: number; h: number; l: number; c: number; v: number }[] = [];
      if (Array.isArray(data?.bars)) {
        rows = data.bars;
      } else {
        const result = data?.chart?.result?.[0];
        const quote = result?.indicators?.quote?.[0] || {};
        const stamps: number[] = Array.isArray(result?.timestamp) ? result.timestamp : [];
        rows = stamps.map((ts: number, i: number) => ({
          ts: Math.floor(Number(ts)),
          o: Number(quote.open?.[i]), h: Number(quote.high?.[i]), l: Number(quote.l?.[i] ?? quote.low?.[i]), c: Number(quote.close?.[i]), v: Number(quote.volume?.[i] ?? 0),
        }));
      }
      const clean = rows
        .filter((b) => Number.isFinite(b.ts) && Number.isFinite(b.o) && Number.isFinite(b.h) && Number.isFinite(b.l) && Number.isFinite(b.c))
        .sort((a, b) => a.ts - b.ts)
        .filter((b, i, arr) => i === 0 || b.ts !== arr[i - 1].ts)
        .map((b) => ({ t: new Date(b.ts * 1000).toISOString().slice(0, 10), ts: b.ts, o: b.o, h: b.h, l: b.l, c: b.c, v: b.v || 0 }));
      if (clean.length >= 20) return spec.bucket ? aggregateBars(clean, spec.bucket) : clean;
    } catch {
      // Try next URL / caller falls back to local bars.
    }
  }
  return [];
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

// --- Performance caches (owner: switching coins/frames must feel instant) ---
// Static TF fixtures are ~800KB each; never download one when live REST works,
// and never download the same one twice in a session.
const tfJsonCache = new Map<string, Promise<{ bars: Bar[]; source?: string }>>();
const loadBarsResultCache = new Map<string, { bars: Bar[]; source: string; ts: number }>();
const LOADBARS_FRESH_MS = 45000;

function fetchTfFixture(symbol: string, frame: string): Promise<{ bars: Bar[]; source?: string }> {
  const url = `${BASE}/data/tf/${symbol}/${frame}.json`;
  let pending = tfJsonCache.get(url);
  if (!pending) {
    pending = json<{ bars: Bar[]; source?: string }>(url);
    tfJsonCache.set(url, pending);
    pending.catch(() => tfJsonCache.delete(url));
  }
  return pending;
}

export async function loadBars(symbol: string, frame: string, daily: DailyMap): Promise<{ bars: Bar[]; source: string; error?: string }> {
  const cacheKey = `${symbol}:${frame}`;
  const hit = loadBarsResultCache.get(cacheKey);
  if (hit && Date.now() - hit.ts < LOADBARS_FRESH_MS) return { bars: [...hit.bars], source: hit.source };

  const list = daily[symbol] || [];
  const label = sourceName(symbol);
  const remember = (result: { bars: Bar[]; source: string }) => {
    loadBarsResultCache.set(cacheKey, { bars: result.bars, source: result.source, ts: Date.now() });
    return { bars: [...result.bars], source: result.source };
  };
  const fixtureFallback = async (errorNote?: string, cacheIt = false) => {
    try {
      const j = await fetchTfFixture(symbol, frame);
      if (!j.bars?.length) throw new Error('empty');
      const fb = { bars: j.bars, source: `${j.source || label} · ${frame}` };
      const out = cacheIt ? remember(fb) : fb;
      return errorNote ? { ...out, error: errorNote } : out;
    } catch {
      if (frame === '1D') {
        const fb = { bars: list, source: `${label} · يومي` };
        return errorNote ? { ...fb, error: errorNote } : fb;
      }
      if (frame === '1W') {
        const fb = { bars: weekly(list), source: `${label} · أسبوعي` };
        return errorNote ? { ...fb, error: errorNote } : fb;
      }
      const fb = { bars: list, source: `${label} · يومي (بديل)` };
      return errorNote ? { ...fb, error: errorNote } : fb;
    }
  };

  try {
    // Global spot/futures assets (gold, silver, indices, major FX): Yahoo
    // Finance live bars when live mode is on; honest local fallback otherwise.
    // Not result-cached: Yahoo quotes should stay fresh on every visit.
    if (GLOBAL_YAHOO_SYMBOLS[symbol] && !liveDisabled()) {
      try {
        const yahooBars = await fetchYahooBars(symbol, frame);
        if (yahooBars.length >= 20) {
          return { bars: yahooBars, source: `Yahoo Finance · ${GLOBAL_YAHOO_SYMBOLS[symbol].label} · ${frame}` };
        }
      } catch { /* fall through to the labelled local fallback */ }
      if (symbol === 'gold') {
        try {
          const paxg = await fetchBinanceKlines('PAXGUSDT', TIMEFRAME_INTERVAL[frame] || '4h', 1000);
          if (paxg.length >= 20) return { bars: paxg, source: `Binance · PAXG مربوط بالذهب · ${frame}` };
        } catch { /* fall through to local fallback */ }
      }
      const fb = await fixtureFallback();
      return { ...fb, source: `${label} · بيانات محلية بديلة · ${frame}` };
    }

    // Live crypto: REST first (1000 bars ≈ 60KB). The 800KB static fixture is
    // downloaded only when REST fails — switching coins must not pay for both.
    if (canUseRest(symbol)) {
      const code = `${symbol.toUpperCase()}USDT`;
      try {
        const bars = await fetchBinanceKlines(code, TIMEFRAME_INTERVAL[frame] || '4h', 1000);
        if (bars.length) return remember({ bars, source: `Binance REST · ${frame}` });
      } catch (error) {
        return fixtureFallback(`Binance REST unavailable — ${shortError(error)}`);
      }
    }

    // Indicative assets (gold/silver/indices) are static fixtures: no REST or socket traffic.
    // GHANNAMO_LIVE === false keeps the existing full offline bypass.
    return fixtureFallback(undefined, true);
  } catch (error) {
    return { bars: list, source: `${label} · يومي (بديل)`, error: `Data unavailable — ${shortError(error)}` };
  }
}
