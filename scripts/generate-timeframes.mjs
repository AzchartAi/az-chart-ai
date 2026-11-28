import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import * as Astro from 'astronomy-engine';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DATA = path.join(ROOT, 'data');
const TF_DIR = path.join(DATA, 'tf');
fs.mkdirSync(TF_DIR, { recursive: true });

const SYMBOLS = [
  ['gold', 'GC=F', 'GC=F'], ['silver', 'SI=F', 'SI=F'], ['oil', 'CL=F', 'CL=F'],
  ['sp500', '^GSPC', '^GSPC'], ['nasdaq', '^NDX', '^NDX'], ['dow', '^DJI', '^DJI'],
  ['eurusd', 'EURUSD=X', 'EURUSD=X'], ['gbpusd', 'GBPUSD=X', 'GBPUSD=X'], ['usdjpy', 'USDJPY=X', 'USDJPY=X'],
  ['btc', 'BTC-USD', 'BTCUSDT'], ['eth', 'ETH-USD', 'ETHUSDT'], ['sol', 'SOL-USD', 'SOLUSDT'],
  ['tsla', 'TSLA', 'TSLA'],
];
const BINANCE = new Set(['btc', 'eth', 'sol']);

// timeframe -> { yahooInterval, yahooRange, binanceInterval, days }
const TFS = {
  '1m': { yahoo: '1m', range: '3d', binance: '1m', days: 3 },
  '5m': { yahoo: '5m', range: '30d', binance: '5m', days: 30 },
  '15m': { yahoo: '15m', range: '60d', binance: '15m', days: 60 },
  '30m': { yahoo: '30m', range: '60d', binance: '30m', days: 60 },
  '1h': { yahoo: '60m', range: '730d', binance: '1h', days: 365 },
  '4h': { yahoo: '60m', range: '730d', binance: '1h', days: 365, from: '1h' },
};

const iso = (ts) => new Date(ts * 1000).toISOString().slice(0, 16);
const clean = (v) => (v == null || !isFinite(v) ? null : +Number(v).toFixed(6));

async function fetchYahoo(symbol, interval, range) {
  const url = `https://query2.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?interval=${interval}&range=${range}`;
  const res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' } });
  if (!res.ok) throw new Error(`yahoo ${res.status}`);
  const j = await res.json();
  const r = j?.chart?.result?.[0];
  if (!r || !r.timestamp?.length) throw new Error('yahoo empty');
  const q = r.indicators.quote[0];
  const out = [];
  for (let i = 0; i < r.timestamp.length; i++) {
    const ts = r.timestamp[i];
    const o = clean(q.open?.[i]), h = clean(q.high?.[i]), l = clean(q.low?.[i]), c = clean(q.close?.[i]);
    if ([o, h, l, c].some((v) => v == null)) continue;
    out.push({ t: iso(ts), ts, o, h, l, c, v: Math.round(q.volume?.[i] || 0) });
  }
  return out;
}

async function fetchBinance(symbol, interval, days) {
  const end = Date.now();
  const start = end - days * 86400000;
  const out = [];
  let cursor = start;
  for (let page = 0; page < 30 && cursor < end; page++) {
    const url = `https://api.binance.com/api/v3/klines?symbol=${symbol}&interval=${interval}&startTime=${cursor}&limit=1000`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`binance ${res.status}`);
    const rows = await res.json();
    if (!rows.length) break;
    for (const k of rows) {
      const ts = Math.floor(k[0] / 1000);
      out.push({ t: iso(ts), ts, o: clean(k[1]), h: clean(k[2]), l: clean(k[3]), c: clean(k[4]), v: Math.round(k[5]) });
    }
    cursor = rows[rows.length - 1][0] + 1;
  }
  return out;
}

function aggregate(bars, minutes) {
  const span = minutes * 60;
  const out = [];
  let cur = null;
  for (const b of bars) {
    const bucket = Math.floor(b.ts / span) * span;
    if (!cur || cur.ts !== bucket) {
      cur = { t: iso(bucket), ts: bucket, o: b.o, h: b.h, l: b.l, c: b.c, v: b.v };
      out.push(cur);
    } else {
      cur.h = Math.max(cur.h, b.h); cur.l = Math.min(cur.l, b.l);
      cur.c = b.c; cur.v += b.v;
    }
  }
  return out;
}

async function mapLimit(items, limit, worker) {
  const out = new Array(items.length);
  let i = 0;
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (i < items.length) {
      const idx = i++;
      try { out[idx] = await worker(items[idx], idx); }
      catch (e) { out[idx] = { error: e.message }; }
    }
  }));
  return out;
}

const BODIES = {
  Mercury: Astro.Body.Mercury, Venus: Astro.Body.Venus, Mars: Astro.Body.Mars,
  Jupiter: Astro.Body.Jupiter, Saturn: Astro.Body.Saturn, Sun: Astro.Body.Sun,
};
function snapshot(date) {
  const d = date.length === 16 ? date + ':00' : date;
  const t = Astro.MakeTime(new Date(d + 'Z'));
  const out = { geo: {}, helio: {} };
  for (const [name, body] of Object.entries(BODIES)) {
    try { out.geo[name] = +Astro.Ecliptic(Astro.GeoVector(body, t, true)).elon.toFixed(3); }
    catch (e) { out.geo[name] = null; }
    if (name !== 'Sun') {
      try { out.helio[name] = +Astro.EclipticLongitude(body, t).toFixed(3); }
      catch (e) { out.helio[name] = null; }
    }
  }
  try { out.geo.Moon = +Astro.Ecliptic(Astro.GeoMoon(t)).elon.toFixed(3); }
  catch (e) { out.geo.Moon = null; }
  return out;
}

async function main() {
  // Intraday planet longitudes are interpolated from the daily ephemeris in the browser.
  console.log('Using daily ephemeris interpolation for intraday frames.');

  const jobs = [];
  for (const [key, yahooSymbol, binanceSymbol] of SYMBOLS) {
    for (const [frame, cfg] of Object.entries(TFS)) {
      jobs.push({ key, frame, yahooSymbol, binanceSymbol, cfg });
    }
  }
  console.log(`Fetching ${jobs.length} timeframe files...`);
  const results = await mapLimit(jobs, 6, async (job) => {
    const { key, frame, yahooSymbol, binanceSymbol, cfg } = job;
    let bars;
    let source;
    if (BINANCE.has(key)) {
      bars = await fetchBinance(binanceSymbol, cfg.binance, cfg.days);
      source = 'Binance';
    } else {
      bars = await fetchYahoo(yahooSymbol, cfg.yahoo, cfg.range);
      source = 'Yahoo';
    }
    if (!bars.length) throw new Error('empty');
    if (frame === '4h') bars = aggregate(bars, 240);
    const dir = path.join(TF_DIR, key);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, `${frame}.json`), JSON.stringify({
      source, frame, count: bars.length, from: bars[0].t, to: bars[bars.length - 1].t, bars,
    }));
    return `${key}/${frame}:${bars.length}`;
  });
  const failed = results.filter((r) => r && r.error);
  console.log(`Done. ${results.length - failed.length}/${results.length} files.`);
  if (failed.length) console.log('Failed:', failed.slice(0, 12));
}

main().catch((e) => { console.error(e); process.exit(1); });
