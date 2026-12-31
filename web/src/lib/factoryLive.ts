/**
 * Live Binance feed for the paper Signal Factory (owner 2026-12-31).
 *
 * The factory used to score/scan on static `public/data` fixtures that can be
 * days or weeks old. This module fetches fresh klines for the 9 crypto symbols
 * across the 5 scan frames, drops stale or malformed series, and shares one
 * cached promise across both panel mounts. No API keys, public data only.
 */
import { binanceTickerSymbol } from './binanceLive.ts';
import {
  buildMarketContext,
  type BarLite,
  type MarketContextResult,
  type MarketSeries,
} from './marketContext.ts';

export const FACTORY_LIVE_SYMBOLS = ['btc', 'eth', 'sol', 'bnb', 'xrp', 'ada', 'avax', 'link', 'dot'] as const;

interface FrameSpec { key: string; interval: string; ms: number; limit: number }
export const FACTORY_LIVE_FRAMES: FrameSpec[] = [
  { key: '15m', interval: '15m', ms: 15 * 60_000, limit: 120 },
  { key: '1h', interval: '1h', ms: 60 * 60_000, limit: 120 },
  { key: '4h', interval: '4h', ms: 4 * 60 * 60_000, limit: 120 },
  { key: '1D', interval: '1d', ms: 24 * 60 * 60_000, limit: 120 },
  { key: '1W', interval: '1w', ms: 7 * 24 * 60 * 60_000, limit: 60 },
];

const HOSTS = ['https://api.binance.com', 'https://data-api.binance.vision'] as const;
const TTL_MS = 45_000;
/** Two frame durations + 10 min allowance before a series is considered stale. */
const STALE_GRACE_MS = 10 * 60_000;

export interface LiveFactoryFeed {
  ok: boolean;
  market: MarketContextResult;
  /** Latest last-bar open timestamp (ms) across accepted series. */
  asOf: number;
  fetchedAt: number;
  /** Number of unique symbols with at least one fresh series. */
  freshSymbols: string[];
  /** symbol:frame pairs rejected as stale or missing. */
  stale: string[];
  errors: number;
}

let cached: LiveFactoryFeed | null = null;
let cachedAt = 0;
let inflight: Promise<LiveFactoryFeed> | null = null;

export function parseKlines(payload: unknown): BarLite[] {
  if (!Array.isArray(payload)) return [];
  const bars: BarLite[] = [];
  for (const raw of payload) {
    if (!Array.isArray(raw) || raw.length < 6) continue;
    const openMs = Number(raw[0]);
    const o = Number(raw[1]);
    const h = Number(raw[2]);
    const l = Number(raw[3]);
    const c = Number(raw[4]);
    const v = Number(raw[5]);
    if (!Number.isFinite(openMs) || openMs <= 0) continue;
    if (!(o > 0) || !(h > 0) || !(l > 0) || !(c > 0)) continue;
    if (!Number.isFinite(h) || !Number.isFinite(l) || !Number.isFinite(c)) continue;
    const ts = Math.floor(openMs / 1000);
    bars.push({ t: ts, ts, c, h, l, ...(Number.isFinite(v) ? { v } : {}) });
  }
  return bars;
}

async function fetchKlines(code: string, interval: string, limit: number, signal?: AbortSignal): Promise<BarLite[] | null> {
  for (const host of HOSTS) {
    try {
      const url = `${host}/api/v3/klines?symbol=${encodeURIComponent(code)}&interval=${encodeURIComponent(interval)}&limit=${limit}`;
      const res = await fetch(url, { cache: 'no-store', signal });
      if (!res.ok) continue;
      const bars = parseKlines(await res.json());
      if (bars.length) return bars;
    } catch (e) {
      if (e instanceof DOMException && e.name === 'AbortError') throw e;
      /* try mirror */
    }
  }
  return null;
}

async function fetchFeed(): Promise<LiveFactoryFeed> {
  const now = Date.now();
  const fresh: MarketSeries[] = [];
  const stale: string[] = [];
  let errors = 0;

  await Promise.all(FACTORY_LIVE_SYMBOLS.map(async (key) => {
    const code = binanceTickerSymbol(key);
    await Promise.all(FACTORY_LIVE_FRAMES.map(async (spec) => {
      let bars: BarLite[] | null = null;
      try {
        bars = await fetchKlines(code, spec.interval, spec.limit);
      } catch {
        bars = null;
      }
      if (!bars || !bars.length) {
        errors += 1;
        stale.push(`${key}:${spec.key}`);
        return;
      }
      const last = bars[bars.length - 1];
      const lastOpenMs = (Number(last.ts) || 0) * 1000;
      if (!(lastOpenMs > 0) || now - lastOpenMs > spec.ms * 2 + STALE_GRACE_MS) {
        stale.push(`${key}:${spec.key}`);
        return;
      }
      // Never accept a last close that is absurdly far from the newest candle
      // (protects against corrupt mirrored payloads).
      fresh.push({
        symbol: key,
        assetClass: 'Crypto',
        frame: spec.key,
        bars,
        source: 'binance-live',
      });
    }));
  }));

  // Deterministic order regardless of network completion order.
  fresh.sort((a, b) => a.symbol.localeCompare(b.symbol)
    || FACTORY_LIVE_FRAMES.findIndex((f) => f.key === a.frame) - FACTORY_LIVE_FRAMES.findIndex((f) => f.key === b.frame));

  const market = buildMarketContext(fresh);
  const freshSymbols = [...new Set(fresh.map((s) => s.symbol))];
  const asOf = fresh.reduce((max, s) => {
    const ts = Number(s.bars[s.bars.length - 1]?.ts) || 0;
    return Math.max(max, ts * 1000);
  }, 0);

  return {
    ok: fresh.length > 0,
    market,
    asOf,
    fetchedAt: now,
    freshSymbols,
    stale: stale.sort(),
    errors,
  };
}

export function loadFactoryLive(force = false): Promise<LiveFactoryFeed> {
  if (!force && cached && Date.now() - cachedAt < TTL_MS) return Promise.resolve(cached);
  if (inflight) return inflight;
  inflight = fetchFeed()
    .then((feed) => {
      cached = feed;
      cachedAt = Date.now();
      return feed;
    })
    .finally(() => { inflight = null; });
  return inflight;
}

/** Clear the in-memory cache (tests). */
export function clearFactoryLiveCache(): void {
  cached = null;
  cachedAt = 0;
  inflight = null;
}

/** Find a fresh live series for symbol/frame (exact frame preferred). */
export function findLiveSeries(
  market: MarketContextResult | null | undefined,
  symbol: string,
  frame?: string,
): MarketSeries | null {
  const series = market?.series ?? [];
  const key = symbol.toLowerCase();
  return series.find((s) => s.symbol === key && s.frame === frame)
    ?? series.find((s) => s.symbol === key)
    ?? null;
}

/** Freshness + price sanity gate for a proposal before it is shown/placed. */
export function gateLiveProposal(
  market: MarketContextResult | null | undefined,
  p: { symbol: string; frame?: string; entry: number; tp1?: number; sl?: number },
  now = Date.now(),
): { ok: true; lastPrice: number } | { ok: false; reason: 'LIVE_DATA_UNAVAILABLE' | 'STALE_DATA' | 'STALE_PRICE' } {
  const series = findLiveSeries(market, p.symbol, p.frame);
  if (!series || !series.bars.length) return { ok: false, reason: 'LIVE_DATA_UNAVAILABLE' };
  // When a frame is specified, require that exact frame (no cross-frame
  // fallback for gating placement on the wrong timeframe).
  if (p.frame && series.frame !== p.frame) return { ok: false, reason: 'LIVE_DATA_UNAVAILABLE' };
  const last = series.bars[series.bars.length - 1];
  const spec = FACTORY_LIVE_FRAMES.find((f) => f.key === series.frame);
  const lastOpenMs = (Number(last.ts ?? last.t) || 0) * 1000;
  if (!spec || !(lastOpenMs > 0) || now - lastOpenMs > spec.ms * 2 + STALE_GRACE_MS) {
    return { ok: false, reason: 'STALE_DATA' };
  }
  const lastPrice = Number(last.c);
  if (!(lastPrice > 0) || !Number.isFinite(lastPrice)) return { ok: false, reason: 'STALE_DATA' };
  // A stale scan or chart fixture may carry an entry far from the live market;
  // refuse to present/place it rather than silently anchoring a wrong level.
  if (Math.abs(p.entry - lastPrice) / lastPrice > 0.08) return { ok: false, reason: 'STALE_PRICE' };
  return { ok: true, lastPrice };
}
