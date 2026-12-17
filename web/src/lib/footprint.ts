/**
 * Footprint/cluster data (owner): trade-by-trade aggTrades aggregated into
 * per-candle bid x ask rows. Klines carry no bid/ask split, so clusters are
 * built from Binance aggTrades (price, quantity, buyer-is-maker flag).
 * Fetches cover the VISIBLE window ("all" the user sees), paginated by time
 * with a safety cap so mobile never floods on month-wide zooms.
 */

export interface AggTradeLike {
  p: number;
  q: number;
  /** Buyer is the maker => sell-initiated (bid volume). */
  m: boolean;
  T: number;
}

export interface FootprintRow {
  bid: number;
  ask: number;
}

export type FootprintCandles = Map<number, Map<number, FootprintRow>>;

const AGG_BASES = [
  'https://data-api.binance.vision/api/v3',
  'https://api.binance.com/api/v3',
];

export async function fetchAggTrades(
  binanceSymbol: string,
  startMs: number,
  endMs: number,
  opts?: { maxTrades?: number; onChunk?: (trades: AggTradeLike[]) => void },
): Promise<AggTradeLike[]> {
  const maxTrades = opts?.maxTrades ?? 900_000;
  const out: AggTradeLike[] = [];
  let t = startMs;
  const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
  while (t <= endMs && out.length < maxTrades) {
    let rows: Array<{ p: string; q: string; m: boolean; T: number }> | null = null;
    // One page with 429 backoff (shared-IP rate limits are common in practice).
    for (let attempt = 0; attempt < 6 && !rows; attempt++) {
      for (const candidate of AGG_BASES) {
        try {
          const res = await fetch(`${candidate}/aggTrades?symbol=${encodeURIComponent(binanceSymbol)}&startTime=${t}&endTime=${endMs}&limit=1000`);
          if (res.status === 429 || res.status === 418) {
            const ra = Number(res.headers.get('Retry-After') || '');
            await sleep(Number.isFinite(ra) && ra > 0 ? Math.min(10_000, ra * 1000) : Math.min(10_000, 400 * 2 ** attempt));
            continue;
          }
          if (!res.ok) continue;
          rows = await res.json();
          break;
        } catch { /* try next host / retry */ }
      }
      if (!rows && attempt < 5) await sleep(Math.min(10_000, 300 * 2 ** attempt));
    }
    if (!rows || !rows.length) break;
    const mapped: AggTradeLike[] = rows.map((r) => ({ p: Number(r.p), q: Number(r.q), m: !!r.m, T: Number(r.T) }));
    out.push(...mapped);
    try { opts?.onChunk?.(mapped); } catch { /* progress callback optional */ }
    const lastT = mapped[mapped.length - 1].T;
    if (!Number.isFinite(lastT) || lastT <= t) break;
    t = lastT + 1;
    if (rows.length < 1000) break;
  }
  return out;
}

/** Aggregate trades into per-candle price rows (level = floor(price/rowSize)*rowSize). */
export function aggregateFootprint(
  trades: AggTradeLike[],
  stepMs: number,
  rowSize: number,
  into?: FootprintCandles,
): FootprintCandles {
  const out = into ?? new Map<number, Map<number, FootprintRow>>();
  const size = rowSize > 0 ? rowSize : 1;
  for (const trade of trades) {
    if (!Number.isFinite(trade.p) || !Number.isFinite(trade.q) || trade.q <= 0) continue;
    const candleTs = Math.floor(trade.T / stepMs) * stepMs;
    let rows = out.get(candleTs);
    if (!rows) { rows = new Map(); out.set(candleTs, rows); }
    const level = Math.floor(trade.p / size) * size;
    let row = rows.get(level);
    if (!row) { row = { bid: 0, ask: 0 }; rows.set(level, row); }
    if (trade.m) row.bid += trade.q;
    else row.ask += trade.q;
  }
  return out;
}

export function footprintPoc(rows: Map<number, FootprintRow>): number | null {
  let best: number | null = null;
  let bestVol = -1;
  for (const [level, row] of rows) {
    const total = row.bid + row.ask;
    if (total > bestVol) { bestVol = total; best = level; }
  }
  return best;
}

/** Fetch a time window with parallel slice workers (each paginates its slice). */
export async function fetchAggTradesWindow(
  binanceSymbol: string,
  startMs: number,
  endMs: number,
  opts?: { maxTrades?: number; slices?: number; onChunk?: (trades: AggTradeLike[]) => void },
): Promise<number> {
  const slices = Math.max(1, Math.min(8, opts?.slices ?? 4));
  const totalCap = opts?.maxTrades ?? 900_000;
  const perSlice = Math.max(1000, Math.floor(totalCap / slices));
  const sliceMs = Math.max(1, Math.ceil((endMs - startMs + 1) / slices));
  let fetched = 0;
  const workers: Promise<unknown>[] = [];
  for (let i = 0; i < slices; i++) {
    const s = startMs + i * sliceMs;
    if (s > endMs) break;
    const e = Math.min(endMs, s + sliceMs - 1);
    workers.push(fetchAggTrades(binanceSymbol, s, e, {
      maxTrades: perSlice,
      onChunk: (chunk) => {
        fetched += chunk.length;
        try { opts?.onChunk?.(chunk); } catch { /* optional */ }
      },
    }).catch(() => []));
  }
  await Promise.all(workers);
  return fetched;
}
