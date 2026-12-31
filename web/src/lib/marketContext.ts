export interface BarLite {
  t?: number;
  ts?: number;
  c: number;
  h: number;
  l: number;
  v?: number;
}

export interface MarketSeries {
  symbol: string;
  assetClass: 'Crypto' | 'Gold/Metals' | 'US Indices';
  frame: string;
  bars: BarLite[];
  source?: string;
}

export interface MarketTrend {
  symbol: string;
  frame: string;
  direction: 'up' | 'down' | 'flat';
  momentum: number;
}

export interface MarketContextResult {
  series: MarketSeries[];
  trends: MarketTrend[];
  analogs: { similarity: number; direction: 'up' | 'down'; symbol: string; frame: string }[];
  scanned: number;
}

const EMPTY: MarketContextResult = { series: [], trends: [], analogs: [], scanned: 0 };

function asRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  return value as Record<string, unknown>;
}

function finiteNumber(value: unknown, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback;
}

function parseTime(value: unknown): number | null {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return value > 1e12 ? Math.floor(value / 1000) : Math.floor(value);
  }
  if (typeof value === 'string' && value.trim()) {
    const millis = Date.parse(value);
    return Number.isFinite(millis) ? Math.floor(millis / 1000) : null;
  }
  return null;
}

function normalizeBars(value: unknown): BarLite[] {
  const rows = Array.isArray(value)
    ? value
    : asRecord(value)?.bars;
  if (!Array.isArray(rows)) return [];
  const out: BarLite[] = [];
  for (const row of rows) {
    const record = asRecord(row);
    if (!record) continue;
    const close = finiteNumber(record.c, NaN);
    const high = finiteNumber(record.h, NaN);
    const low = finiteNumber(record.l, NaN);
    if (!Number.isFinite(close) || !Number.isFinite(high) || !Number.isFinite(low)) continue;
    const ts = parseTime(record.ts) ?? parseTime(record.t) ?? undefined;
    const volume = finiteNumber(record.v, NaN);
    const bar: BarLite = { c: close, h: high, l: low };
    if (ts != null) { bar.ts = ts; bar.t = ts; }
    if (Number.isFinite(volume)) bar.v = volume;
    out.push(bar);
  }
  return out;
}

function classify(key: string, code: string): MarketSeries['assetClass'] {
  const identity = `${key} ${code}`.toUpperCase();
  if (identity.includes('XAU') || identity.includes('GOLD')) return 'Gold/Metals';
  if (/^(SPX|NDX|DJI|US)/.test(String(code).toUpperCase()) || /^(SPX|NDX|DJI|US)/.test(String(key).toUpperCase())) {
    return 'US Indices';
  }
  return 'Crypto';
}

function mondayTimestamp(ts: number): number {
  const date = new Date(ts * 1000);
  const day = date.getUTCDay();
  const monday = Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()) - ((day + 6) % 7) * 86400000;
  return Math.floor(monday / 1000);
}

function weekly(daily: BarLite[]): BarLite[] {
  const out: BarLite[] = [];
  for (const bar of daily) {
    const ts = bar.ts ?? bar.t;
    if (ts == null || !Number.isFinite(ts)) continue;
    const key = mondayTimestamp(ts);
    const current = out[out.length - 1];
    if (!current || current.ts !== key) {
      out.push({ t: key, ts: key, h: bar.h, l: bar.l, c: bar.c, v: bar.v });
    } else {
      current.h = Math.max(current.h, bar.h);
      current.l = Math.min(current.l, bar.l);
      current.c = bar.c;
      current.v = (current.v ?? 0) + (bar.v ?? 0);
    }
  }
  return out;
}

function computeTrend(series: MarketSeries): MarketTrend | null {
  const bars = series.bars.slice(-30).filter((bar) => Number.isFinite(bar.c));
  if (bars.length < 2) return null;
  const count = bars.length;
  const meanX = (count - 1) / 2;
  const meanY = bars.reduce((sum, bar) => sum + bar.c, 0) / count;
  let numerator = 0;
  let denominator = 0;
  for (let i = 0; i < count; i++) {
    const dx = i - meanX;
    numerator += dx * (bars[i].c - meanY);
    denominator += dx * dx;
  }
  if (denominator <= 0) return null;
  const slope = numerator / denominator;
  const last = bars[count - 1].c;
  const momentum = last > 0 ? slope / last : 0;
  return {
    symbol: series.symbol,
    frame: series.frame,
    direction: momentum > 0.0015 ? 'up' : momentum < -0.0015 ? 'down' : 'flat',
    momentum,
  };
}

function computeAnalogs(seriesList: MarketSeries[]): MarketContextResult['analogs'] {
  const out: MarketContextResult['analogs'] = [];
  for (const series of seriesList) {
    const closes = series.bars.map((bar) => bar.c).filter((value) => Number.isFinite(value));
    if (closes.length < 60) continue;
    const length = closes.length;
    const current = closes.slice(length - 20);
    const meanCurrent = current.reduce((sum, value) => sum + value, 0) / current.length;
    const deviations = current.map((value) => value - meanCurrent);
    const normCurrent = Math.sqrt(deviations.reduce((sum, value) => sum + value * value, 0));
    if (normCurrent <= 0) continue;

    // Earlier windows need a 20-bar pattern plus 10 forward bars before the current window.
    const lastStart = length - 20 - 20 - 10;
    for (let start = 0; start <= lastStart; start++) {
      const window = closes.slice(start, start + 20);
      const forward = closes.slice(start + 20, start + 30);
      if (window.length < 20 || forward.length < 10) continue;
      const meanWindow = window.reduce((sum, value) => sum + value, 0) / window.length;
      let dot = 0;
      let normWindow = 0;
      for (let i = 0; i < 20; i++) {
        const deviation = window[i] - meanWindow;
        dot += deviations[i] * deviation;
        normWindow += deviation * deviation;
      }
      if (normWindow <= 0) continue;
      const correlation = dot / (normCurrent * Math.sqrt(normWindow));
      if (!Number.isFinite(correlation)) continue;
      const similarity = (correlation + 1) / 2;
      if (similarity < 0.6) continue;
      out.push({
        similarity,
        direction: forward[9] >= window[19] ? 'up' : 'down',
        symbol: series.symbol,
        frame: series.frame,
      });
    }
  }
  out.sort((a, b) => b.similarity - a.similarity || a.symbol.localeCompare(b.symbol));
  return out.slice(0, 8);
}

/** Build a market context (trends + analogs) from any series list. */
export function buildMarketContext(series: MarketSeries[]): MarketContextResult {
  const trends = series.map(computeTrend).filter((trend): trend is MarketTrend => trend !== null);
  return { series, trends, analogs: computeAnalogs(series), scanned: series.length };
}

async function fetchJson<T>(url: string): Promise<T | null> {
  try {
    const response = await fetch(url, { cache: 'force-cache' });
    if (!response.ok) return null;
    return await response.json() as T;
  } catch {
    return null;
  }
}

function defaultBase(): string {
  try {
    if (typeof process !== 'undefined' && process.env?.NEXT_PUBLIC_BASE_PATH) {
      return process.env.NEXT_PUBLIC_BASE_PATH;
    }
  } catch {
    // ignore environments without process
  }
  return '/app-next';
}

export async function loadMarketContext(base?: string): Promise<MarketContextResult> {
  try {
    const root = base ?? defaultBase();
    const [meta, daily] = await Promise.all([
      fetchJson<Record<string, unknown>>(`${root}/data/meta.json`),
      fetchJson<Record<string, unknown>>(`${root}/data/binance.json`),
    ]);
    const metaRecord = asRecord(meta) ?? {};
    const dailyRecord = asRecord(daily) ?? {};
    const allKeys = Object.keys(metaRecord).length ? Object.keys(metaRecord) : Object.keys(dailyRecord);
    // Auto-scan stays on the original 13 core markets; extended forex/stock
    // fixtures are available on demand from the chart and market dial only.
    const CORE_SCAN_KEYS = new Set([
      'btc', 'eth', 'sol', 'bnb', 'xrp', 'ada', 'avax', 'link', 'dot',
      'gold', 'silver', 'us500', 'nas100',
    ]);
    const coreKeys = allKeys.filter((key) => CORE_SCAN_KEYS.has(key));
    const keys = coreKeys.length ? coreKeys : allKeys;
    if (!keys.length) return EMPTY;

    const series: MarketSeries[] = [];
    const frames = ['15m', '1h', '4h', '1D', '1W'];
    // One compact index per asset avoids streaming full intraday fixtures for every school/frame.
    const scanPayloads = await Promise.all(keys.map((key) =>
      fetchJson<unknown>(`${root}/data/scan/${encodeURIComponent(key)}.json`)));
    for (let keyIndex = 0; keyIndex < keys.length; keyIndex += 1) {
      const key = keys[keyIndex];
      const metaEntry = asRecord(metaRecord[key]);
      const code = typeof metaEntry?.symbol === 'string' && metaEntry.symbol ? metaEntry.symbol : key;
      const declaredClass = metaEntry?.assetClass;
      const assetClass: MarketSeries['assetClass'] = declaredClass === 'Crypto'
        || declaredClass === 'Gold/Metals' || declaredClass === 'US Indices'
        ? declaredClass
        : classify(key, code);
      const metaSource = typeof metaEntry?.source === 'string' && metaEntry.source ? metaEntry.source : undefined;
      const dailyBars = normalizeBars(dailyRecord[key]);
      const scanFrames = asRecord(asRecord(scanPayloads[keyIndex])?.frames) ?? {};
      let hasDaily = false;
      let hasWeekly = false;

      for (const frame of frames) {
        try {
          let payload: unknown = scanFrames[frame] ?? null;
          let bars = normalizeBars(payload);
          let fileSource = asRecord(payload)?.source;
          if (!bars.length) {
            // Legacy fallback for deployments without the compact scan index.
            payload = await fetchJson<unknown>(`${root}/data/tf/${encodeURIComponent(key)}/${frame}.json`);
            bars = normalizeBars(payload);
            fileSource = asRecord(payload)?.source;
          }
          if (!bars.length) continue;
          const source = typeof fileSource === 'string' && fileSource ? fileSource : metaSource;
          series.push({ symbol: key, assetClass, frame, bars, ...(source ? { source } : {}) });
          if (frame === '1D') hasDaily = true;
          if (frame === '1W') hasWeekly = true;
        } catch {
          // individual timeframe failures are non-fatal
        }
      }

      // Legacy fallback when a timeframe file is missing.
      if (!hasDaily && dailyBars.length) {
        series.push({ symbol: key, assetClass, frame: '1D', bars: dailyBars, ...(metaSource ? { source: metaSource } : {}) });
      }
      if (!hasWeekly && dailyBars.length) {
        const weeklyBars = weekly(dailyBars);
        if (weeklyBars.length) {
          series.push({ symbol: key, assetClass, frame: '1W', bars: weeklyBars, ...(metaSource ? { source: metaSource } : {}) });
        }
      }
    }

    const trends = series.map(computeTrend).filter((trend): trend is MarketTrend => trend !== null);
    return { series, trends, analogs: computeAnalogs(series), scanned: series.length };
  } catch {
    return EMPTY;
  }
}
