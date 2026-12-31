/**
 * Unified Binance live-market data source (owner 2026-12-31).
 *
 * The home pulse grid and the terminal TopBar each had their own inline
 * `fetch('https://api.binance.com/.../ticker/24hr')` with no fallback. This
 * module is the single place for 24h ticker reads, with the same public-data
 * mirror fallback the kline loader uses (`data-api.binance.vision`).
 *
 * Klines/websocket live bars still flow through `useBinanceLive`; this file
 * owns the lightweight 24h price/change snapshot used by headers and grids.
 */

export const BINANCE_TICKER_ENDPOINTS = [
  'https://api.binance.com/api/v3/ticker/24hr',
  'https://data-api.binance.vision/api/v3/ticker/24hr',
] as const;

export interface Ticker24h {
  price: number;
  /** 24h price-change percent (e.g. 2.35 means +2.35%). */
  change: number;
}

interface RawTickerRow {
  symbol?: string;
  lastPrice?: string;
  priceChangePercent?: string;
}

function toTicker(row: RawTickerRow): Ticker24h | null {
  const price = Number(row.lastPrice);
  const change = Number(row.priceChangePercent);
  if (!Number.isFinite(price) || price <= 0 || !Number.isFinite(change)) return null;
  return { price, change };
}

/**
 * Fetch the full 24h ticker map (`SYMBOL -> {price, change}`). Used by the home
 * pulse grid which renders many coins at once. Tries the primary host then the
 * public-data mirror; returns an empty map when every host fails.
 */
export async function fetchAll24hTickers(signal?: AbortSignal): Promise<Record<string, Ticker24h>> {
  for (const base of BINANCE_TICKER_ENDPOINTS) {
    try {
      const res = await fetch(base, { cache: 'no-store', signal });
      if (!res.ok) continue;
      const rows = (await res.json()) as RawTickerRow[];
      if (!Array.isArray(rows)) continue;
      const map: Record<string, Ticker24h> = {};
      for (const row of rows) {
        if (!row.symbol) continue;
        const ticker = toTicker(row);
        if (ticker) map[row.symbol] = ticker;
      }
      if (Object.keys(map).length) return map;
    } catch (e) {
      if (e instanceof DOMException && e.name === 'AbortError') throw e;
      /* try the mirror */
    }
  }
  return {};
}

/**
 * Fetch one symbol's 24h ticker. Used by the terminal header. Returns null
 * when unavailable so callers keep their honest fallback/empty state.
 */
export async function fetch24hTicker(symbol: string, signal?: AbortSignal): Promise<Ticker24h | null> {
  const code = symbol.toUpperCase();
  for (const base of BINANCE_TICKER_ENDPOINTS) {
    try {
      const res = await fetch(`${base}?symbol=${encodeURIComponent(code)}`, { cache: 'no-store', signal });
      if (!res.ok) continue;
      const row = (await res.json()) as RawTickerRow;
      const ticker = toTicker(row);
      if (ticker) return ticker;
    } catch (e) {
      if (e instanceof DOMException && e.name === 'AbortError') throw e;
      /* try the mirror */
    }
  }
  return null;
}

/** Map a platform symbol key (btc / gold / …) to the Binance ticker symbol. */
export function binanceTickerSymbol(symbolKey: string): string {
  const key = symbolKey.toLowerCase();
  if (key === 'gold' || key === 'xauusd') return 'PAXGUSDT';
  if (key.includes('usdt')) return key.toUpperCase();
  return `${key.toUpperCase()}USDT`;
}
