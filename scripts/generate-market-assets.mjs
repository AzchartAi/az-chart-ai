#!/usr/bin/env node
/**
 * Generate the expanded static market fixtures used by the landing page and terminal.
 *
 * Usage:
 *   node scripts/generate-market-assets.mjs              # fetch Binance/Stooq when reachable, else indicative
 *   node scripts/generate-market-assets.mjs --offline    # force deterministic indicative fixtures for every new asset
 *   node scripts/generate-market-assets.mjs --dry-run    # report what would be written
 *   node scripts/generate-market-assets.mjs --force      # overwrite existing timeframe files too
 *   node scripts/generate-market-assets.mjs --compact    # shrink new intraday files + rebuild scan index
 *   node scripts/generate-market-assets.mjs --scan-only  # rebuild only data/scan/*.json from existing files
 *
 * Fixed as-of date keeps reruns byte-stable and keeps the new assets aligned with
 * the existing btc/eth/sol/bnb/xrp/gold fixtures.
 * Existing crypto keys and their daily history are never modified.
 * Metals/indices stay OUT of binance.json (no live socket traffic); gold remains
 * there only as a legacy local fixture and is filtered from live polling in the app.
 */

import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const DATA = path.join(ROOT, 'web', 'public', 'data');
const TF = path.join(DATA, 'tf');
const START_DATE = '2025-11-23';
const END_DATE = '2026-11-23';
const START_MS = Date.parse(`${START_DATE}T00:00:00Z`);
const END_MS = Date.parse(`${END_DATE}T23:59:59.999Z`);
const DAY_MS = 86400000;
const FRAMES = ['15m', '1h', '4h', '1D', '1W'];
const OFFLINE = process.argv.includes('--offline');
const DRY_RUN = process.argv.includes('--dry-run');
const FORCE = process.argv.includes('--force');
const COMPACT = process.argv.includes('--compact');
const SCAN_ONLY = process.argv.includes('--scan-only');
const SCAN_BARS = 180;
const COMPACT_BARS = { '15m': 366, '1h': 366, '4h': 366 };

const EXISTING_KEYS = ['btc', 'eth', 'sol', 'bnb', 'xrp', 'gold'];

const NEW_CRYPTO = [
  { key: 'ada', symbol: 'ADAUSDT', label: 'كاردانو', code: 'ADAUSDT', unit: 0.001, demoTarget: 0.15 },
  { key: 'avax', symbol: 'AVAXUSDT', label: 'أفالانش', code: 'AVAXUSDT', unit: 1, demoTarget: 6.6 },
  { key: 'link', symbol: 'LINKUSDT', label: 'تشين لينك', code: 'LINKUSDT', unit: 0.1, demoTarget: 9.3 },
  { key: 'dot', symbol: 'DOTUSDT', label: 'بولكادوت', code: 'DOTUSDT', unit: 0.01, demoTarget: 0.67 },
];

const INDICATIVE = [
  { key: 'silver', symbol: 'XAGUSD', label: 'فضة', code: 'SILVER XAGUSD', unit: 0.1, target: 34.25, vol: 0.011, drift: 0.0006, digits: 3, stooq: 'xagusd', range: [20, 60] },
  { key: 'us500', symbol: 'US500', label: 'ستاندرد آند بورز 500', code: 'US500', unit: 10, target: 6015, vol: 0.006, drift: 0.0006, digits: 2, stooq: '^spx', range: [3000, 9000] },
  { key: 'nas100', symbol: 'NAS100', label: 'ناسداك 100', code: 'NAS100', unit: 100, target: 21120, vol: 0.008, drift: 0.0007, digits: 2, stooq: '^ndq', range: [10000, 35000] },
];

const BINANCE_ENDPOINTS = [
  'https://data-api.binance.vision/api/v3/klines',
  'https://api.binance.com/api/v3/klines',
];

function log(message) {
  console.log(message);
}
function warn(message) {
  console.warn(`  ! ${message}`);
}
function round(value, digits) {
  return Number(Number(value).toFixed(digits));
}
function price(value) {
  const v = Number(value);
  if (!Number.isFinite(v)) return 0;
  if (Math.abs(v) >= 1000) return round(v, 4);
  if (Math.abs(v) >= 1) return round(v, 6);
  return round(v, 8);
}
function isoMinute(tsSeconds) {
  return new Date(tsSeconds * 1000).toISOString().slice(0, 16);
}
function isoDay(tsSeconds) {
  return new Date(tsSeconds * 1000).toISOString().slice(0, 10);
}
function write(rel, value) {
  if (DRY_RUN) return;
  const file = path.join(DATA, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(value));
}
function writeTf(key, frame, source, bars) {
  const payload = {
    source,
    frame,
    count: bars.length,
    from: bars[0].t,
    to: bars[bars.length - 1].t,
    bars,
  };
  write(`tf/${key}/${frame}.json`, payload);
  return bars.length;
}
function existingTf(key, frame) {
  return fs.existsSync(path.join(TF, key, `${frame}.json`));
}

function aggregate(bars, minutes, dayOnly = false) {
  const span = minutes * 60;
  const out = [];
  for (const bar of bars) {
    const bucket = Math.floor(bar.ts / span) * span;
    const current = out[out.length - 1];
    if (!current || current.ts !== bucket) {
      out.push({ t: dayOnly ? isoDay(bucket) : isoMinute(bucket), ts: bucket, o: bar.o, h: bar.h, l: bar.l, c: bar.c, v: bar.v });
    } else {
      current.h = Math.max(current.h, bar.h);
      current.l = Math.min(current.l, bar.l);
      current.c = bar.c;
      current.v += bar.v;
    }
  }
  return out;
}

function weeklyFromDaily(daily) {
  const out = [];
  for (const bar of daily) {
    const date = new Date(bar.ts * 1000);
    const day = date.getUTCDay();
    const monday = Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()) - ((day + 6) % 7) * DAY_MS;
    const key = Math.floor(monday / 1000);
    const current = out[out.length - 1];
    if (!current || current.ts !== key) {
      out.push({ t: isoDay(key), ts: key, o: bar.o, h: bar.h, l: bar.l, c: bar.c, v: bar.v });
    } else {
      current.h = Math.max(current.h, bar.h);
      current.l = Math.min(current.l, bar.l);
      current.c = bar.c;
      current.v += bar.v;
    }
  }
  return out;
}

/** Keep a deterministic older tail plus the most recent window, in chronological order. */
function sampleBars(bars, limit, recentShare = 0.75) {
  if (bars.length <= limit) return bars;
  const recentCount = Math.max(1, Math.floor(limit * recentShare));
  const olderCount = limit - recentCount;
  const olderPool = bars.slice(0, bars.length - recentCount);
  const older = Array.from({ length: olderCount }, (_, index) =>
    olderPool[Math.floor((index * (olderPool.length - 1)) / Math.max(1, olderCount - 1))]);
  return [...older, ...bars.slice(-recentCount)];
}

function readTf(key, frame) {
  const file = path.join(TF, key, `${frame}.json`);
  if (!fs.existsSync(file)) return null;
  try {
    const payload = JSON.parse(fs.readFileSync(file, 'utf8'));
    return Array.isArray(payload?.bars) && payload.bars.length ? payload : null;
  } catch {
    return null;
  }
}

/** One compact index per asset keeps multi-school scanning from streaming full intraday files. */
function writeScanFiles(meta) {
  const keys = Object.keys(meta);
  const sources = [];
  for (const key of keys) {
    const frames = {};
    for (const frame of FRAMES) {
      const payload = readTf(key, frame);
      if (!payload) continue;
      const bars = sampleBars(payload.bars, SCAN_BARS);
      frames[frame] = {
        source: payload.source || meta[key]?.source || 'fixture',
        frame,
        count: bars.length,
        from: bars[0]?.t,
        to: bars[bars.length - 1]?.t,
        bars,
      };
    }
    if (!Object.keys(frames).length) continue;
    write(`scan/${key}.json`, {
      key,
      code: meta[key]?.code || key,
      source: meta[key]?.source || 'fixture',
      frames,
    });
    sources.push(`${key.padEnd(7)} ${Object.keys(frames).length} frames · ${Object.values(frames).reduce((sum, f) => sum + f.bars.length, 0)} bars`);
  }
  log(`Wrote ${sources.length} compact scan indexes under ${path.relative(ROOT, DATA)}/scan (${SCAN_BARS} bars/frame max).`);
  for (const line of sources) log(`  ${line}`);
}

function compactNewIntradayFiles() {
  const counts = [];
  for (const key of [...NEW_CRYPTO.map((asset) => asset.key), ...INDICATIVE.map((asset) => asset.key)]) {
    for (const frame of ['15m', '1h', '4h']) {
      const payload = readTf(key, frame);
      if (!payload || payload.bars.length <= COMPACT_BARS[frame]) continue;
      writeTf(key, frame, payload.source || 'fixture', sampleBars(payload.bars, COMPACT_BARS[frame]));
      counts.push(`${key}/${frame}: ${payload.bars.length} → ${COMPACT_BARS[frame]}`);
    }
  }
  log(counts.length
    ? `Compacted ${counts.length} new intraday fixtures to <= ${COMPACT_BARS['1h']} bars each.`
    : 'New intraday fixtures already compact.');
}

async function fetchKlines(symbol, interval, minTs) {
  let lastError = new Error('No Binance endpoint available');
  for (const endpoint of BINANCE_ENDPOINTS) {
    try {
      const rows = [];
      let cursor = END_MS;
      for (let page = 0; page < 40 && cursor > minTs; page += 1) {
        const url = `${endpoint}?symbol=${symbol}&interval=${interval}&limit=1000&endTime=${cursor}`;
        const response = await fetch(url, { signal: AbortSignal.timeout(15000) });
        if (!response.ok) throw new Error(`${endpoint} returned ${response.status}`);
        const batch = await response.json();
        if (!Array.isArray(batch)) throw new Error(`invalid klines from ${endpoint}`);
        if (!batch.length) break;
        rows.push(...batch);
        const first = Number(batch[0][0]);
        if (first <= minTs) break;
        cursor = first - 1;
      }
      const usable = rows
        .filter((row) => Number(row[0]) >= minTs && Number(row[0]) <= END_MS)
        .sort((a, b) => Number(a[0]) - Number(b[0]));
      if (!usable.length) throw new Error(`no ${interval} bars in range`);
      return usable;
    } catch (error) {
      lastError = error;
      warn(`${symbol} ${interval}: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
  throw lastError;
}

function klineBar(row, daily = false) {
  const ts = Math.floor(Number(row[0]) / 1000);
  return {
    t: daily ? isoDay(ts) : isoMinute(ts),
    ts,
    o: price(row[1]), h: price(row[2]), l: price(row[3]), c: price(row[4]),
    v: Math.round(Number(row[5]) || 0),
  };
}

function seedFrom(text) {
  let hash = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}
function randomFrom(seed) {
  let state = seed >>> 0;
  return () => {
    state += 0x6D2B79F5;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

/** Deterministic indicative daily walk, rescaled to the configured plausible last price. */
function indicativeDaily(cfg) {
  const rand = randomFrom(seedFrom(`az-chart:${cfg.key}:daily`));
  const count = 366;
  const roundValue = (value) => round(value, cfg.digits);
  const bars = [];
  let previous = cfg.target * Math.exp(-cfg.drift * (count - 1));
  for (let i = 0; i < count; i += 1) {
    const wave = Math.sin(i / 23) * cfg.vol * 0.5 + Math.sin(i / 9) * cfg.vol * 0.2;
    const change = cfg.drift + wave + (rand() - 0.5) * cfg.vol * 1.3;
    const close = previous * Math.exp(change);
    const open = previous;
    const spread = Math.max(open, close) * cfg.vol * (0.3 + rand() * 0.7);
    const high = Math.max(open, close) + spread * rand();
    const low = Math.min(open, close) - spread * rand();
    const ts = Math.floor((START_MS + i * DAY_MS) / 1000);
    bars.push({
      t: isoDay(ts), ts,
      o: roundValue(open), h: roundValue(high), l: roundValue(low), c: roundValue(close),
      v: Math.round(800 + rand() * 6400),
    });
    previous = close;
  }
  const factor = cfg.target / bars[bars.length - 1].c;
  for (const bar of bars) {
    bar.o = roundValue(bar.o * factor);
    bar.c = roundValue(bar.c * factor);
    bar.h = roundValue(Math.max(bar.h * factor, bar.o, bar.c));
    bar.l = roundValue(Math.min(bar.l * factor, bar.o, bar.c));
  }
  const last = bars[bars.length - 1];
  last.c = cfg.target;
  last.h = roundValue(Math.max(last.h, last.o, last.c));
  last.l = roundValue(Math.min(last.l, last.o, last.c));
  return bars;
}

/** Derive small, deterministic intraday fixtures from the daily path (no live claim). */
function indicativeIntraday(daily, cfg, minutes, days) {
  const perDay = Math.floor((24 * 60) / minutes);
  const roundValue = (value) => round(value, cfg.digits);
  const out = [];
  for (const day of daily.slice(-days)) {
    const dayTs = Math.floor(Date.parse(`${day.t}T00:00:00Z`) / 1000);
    const span = Math.max(day.h, day.o, day.c) - Math.min(day.l, day.o, day.c);
    let open = day.o;
    for (let slot = 0; slot < perDay; slot += 1) {
      const progress = (slot + 1) / perDay;
      const trend = day.o + (day.c - day.o) * progress;
      const wave = Math.sin((slot / perDay) * Math.PI * 2 + day.ts / 997) * span * 0.07;
      const close = trend + wave;
      const wiggle = span * (0.02 + 0.05 * Math.abs(Math.sin(slot * 0.7 + day.ts / 13)));
      const ts = dayTs + slot * minutes * 60;
      const bar = {
        t: isoMinute(ts), ts,
        o: roundValue(open), h: roundValue(Math.max(open, close) + wiggle),
        l: roundValue(Math.min(open, close) - wiggle), c: roundValue(close),
        v: Math.max(1, Math.round(day.v / perDay)),
      };
      bar.h = roundValue(Math.max(bar.h, bar.o, bar.c));
      bar.l = roundValue(Math.min(bar.l, bar.o, bar.c));
      out.push(bar);
      open = close;
    }
  }
  const factor = daily[daily.length - 1].c / out[out.length - 1].c;
  for (const bar of out) {
    bar.o = roundValue(bar.o * factor);
    bar.c = roundValue(bar.c * factor);
    bar.h = roundValue(Math.max(bar.h * factor, bar.o, bar.c));
    bar.l = roundValue(Math.min(bar.l * factor, bar.o, bar.c));
  }
  return out;
}

async function fetchStooq(cfg) {
  const url = `https://stooq.com/q/d/l/?s=${encodeURIComponent(cfg.stooq)}&i=d`;
  const response = await fetch(url, {
    signal: AbortSignal.timeout(7000),
    headers: { 'User-Agent': 'Mozilla/5.0' },
  });
  if (!response.ok) throw new Error(`stooq ${response.status}`);
  const text = (await response.text()).trim();
  if (!/^Date,Open,High,Low,Close,Volume/i.test(text)) throw new Error('stooq did not return CSV');
  const bars = [];
  for (const line of text.split(/\r?\n/).slice(1)) {
    const [date, open, high, low, close, volume] = line.split(',');
    if (!date || date > END_DATE) continue;
    const ts = Math.floor(Date.parse(`${date}T00:00:00Z`) / 1000);
    if (!Number.isFinite(ts)) continue;
    bars.push({
      t: date, ts,
      o: round(Number(open), cfg.digits), h: round(Number(high), cfg.digits),
      l: round(Number(low), cfg.digits), c: round(Number(close), cfg.digits),
      v: Math.round(Number(volume) || 0),
    });
  }
  const daily = bars.slice(-366);
  const last = daily[daily.length - 1]?.c ?? 0;
  if (daily.length < 300) throw new Error(`stooq history too short (${daily.length})`);
  if (last < cfg.range[0] || last > cfg.range[1]) throw new Error(`stooq last price ${last} outside plausible range`);
  return daily;
}

function metaEntry(overrides) {
  return {
    symbol: overrides.symbol,
    label: overrides.label,
    code: overrides.code,
    last: overrides.last,
    unit: overrides.unit,
    count: overrides.count,
    from: overrides.from,
    to: overrides.to,
    source: overrides.source,
    assetClass: overrides.assetClass,
    tradableSpot: overrides.tradableSpot,
    live: overrides.live,
  };
}

async function main() {
  log(`AZ Chart.ai market fixtures — as of ${END_DATE}, ${START_DATE} → ${END_DATE} (366 daily bars).`);
  log(DRY_RUN ? 'DRY RUN: no files will be written.' : `Writing under ${path.relative(ROOT, DATA)}.`);

  const metaPath = path.join(DATA, 'meta.json');
  const dailyPath = path.join(DATA, 'binance.json');
  const meta = JSON.parse(fs.readFileSync(metaPath, 'utf8'));
  if (SCAN_ONLY) {
    writeScanFiles(meta);
    log(DRY_RUN ? 'Dry run complete.' : 'Rebuilt compact scan indexes.');
    return;
  }
  const daily = JSON.parse(fs.readFileSync(dailyPath, 'utf8'));
  const summary = [];

  // Existing keys: keep daily/meta values intact, add only missing 1D/1W files.
  for (const key of EXISTING_KEYS) {
    if (!meta[key] || !Array.isArray(daily[key])) throw new Error(`missing legacy fixture for ${key}`);
    const source = meta[key].source === 'Binance' ? 'Binance' : meta[key].source;
    for (const frame of ['1D', '1W']) {
      if (existingTf(key, frame) && !FORCE) continue;
      const bars = frame === '1D' ? daily[key] : weeklyFromDaily(daily[key]);
      writeTf(key, frame, source, bars);
    }
    meta[key] = {
      ...meta[key],
      code: key === 'gold' ? 'GOLD XAUUSD' : meta[key].code,
      assetClass: key === 'gold' ? 'Gold/Metals' : 'Crypto',
      tradableSpot: key !== 'gold',
      live: key !== 'gold',
    };
    summary.push(`${key.padEnd(7)} ${String(meta[key].source).padEnd(12)} legacy values kept; 1D/1W ready`);
  }

  // New Binance symbols: real klines when reachable, deterministic DEMO otherwise.
  for (const cfg of NEW_CRYPTO) {
    let source = 'Binance';
    let dailyBars;
    let hourly;
    let fourHour;
    let fifteen;
    try {
      if (OFFLINE) throw new Error('offline mode requested');
      const [dayRows, hourRows, fourRows, quarterRows] = await Promise.all([
        fetchKlines(cfg.symbol, '1d', START_MS),
        fetchKlines(cfg.symbol, '1h', START_MS),
        fetchKlines(cfg.symbol, '4h', START_MS),
        fetchKlines(cfg.symbol, '15m', END_MS - 60 * DAY_MS),
      ]);
      dailyBars = dayRows.map((row) => klineBar(row, true));
      hourly = hourRows.map((row) => klineBar(row));
      fourHour = fourRows.map((row) => klineBar(row));
      fifteen = quarterRows.map((row) => klineBar(row));
    } catch (error) {
      source = 'DEMO';
      warn(`${cfg.key}: using deterministic DEMO series (${error instanceof Error ? error.message : String(error)})`);
      // Deterministic fallback: daily walk, then aggregate to coarser intraday frames.
      const proxy = { ...cfg, target: cfg.demoTarget, vol: 0.02, drift: 0.0004, digits: 8 };
      const base = indicativeDaily({ ...proxy, key: `${cfg.key}-demo` });
      dailyBars = base;
      hourly = indicativeIntraday(base, proxy, 60, 30);
      fourHour = indicativeIntraday(base, proxy, 240, 183);
      fifteen = indicativeIntraday(base, proxy, 15, 14);
    }

    daily[cfg.key] = dailyBars;
    const counts = [
      writeTf(cfg.key, '15m', source, fifteen),
      writeTf(cfg.key, '1h', source, hourly),
      writeTf(cfg.key, '4h', source, fourHour),
      writeTf(cfg.key, '1D', source, dailyBars),
      writeTf(cfg.key, '1W', source, weeklyFromDaily(dailyBars)),
    ];
    const last = dailyBars[dailyBars.length - 1];
    meta[cfg.key] = metaEntry({
      ...cfg,
      last: last.c, unit: cfg.unit, count: dailyBars.length,
      from: dailyBars[0].t, to: last.t, source,
      assetClass: 'Crypto', tradableSpot: true, live: source === 'Binance',
    });
    summary.push(`${cfg.key.padEnd(7)} ${source.padEnd(12)} bars ${counts.join('/')} last ${last.c}`);
  }

  // Metals/indices: Stooq CSV if it really serves data, otherwise indicative fixtures.
  for (const cfg of INDICATIVE) {
    let source = 'Indicative';
    let dailyBars;
    try {
      if (OFFLINE) throw new Error('offline mode requested');
      dailyBars = await fetchStooq(cfg);
      source = 'Stooq';
    } catch (error) {
      warn(`${cfg.key}: using deterministic Indicative series (${error instanceof Error ? error.message : String(error)})`);
      dailyBars = indicativeDaily(cfg);
    }
    const from = dailyBars[0].t;
    const to = dailyBars[dailyBars.length - 1].t;
    const counts = [
      writeTf(cfg.key, '15m', source, indicativeIntraday(dailyBars, cfg, 15, 14)),
      writeTf(cfg.key, '1h', source, indicativeIntraday(dailyBars, cfg, 60, 30)),
      writeTf(cfg.key, '4h', source, indicativeIntraday(dailyBars, cfg, 240, 183)),
      writeTf(cfg.key, '1D', source, dailyBars),
      writeTf(cfg.key, '1W', source, weeklyFromDaily(dailyBars)),
    ];
    meta[cfg.key] = metaEntry({
      ...cfg,
      last: dailyBars[dailyBars.length - 1].c,
      count: dailyBars.length, from, to, source,
      assetClass: cfg.key === 'silver' ? 'Gold/Metals' : 'US Indices',
      tradableSpot: false, live: false,
    });
    summary.push(`${cfg.key.padEnd(7)} ${source.padEnd(12)} bars ${counts.join('/')} last ${dailyBars[dailyBars.length - 1].c}`);
  }

  // Preserve the canonical key order used by the landing page.
  const order = [...EXISTING_KEYS, ...NEW_CRYPTO.map((asset) => asset.key), ...INDICATIVE.map((asset) => asset.key)];
  const orderedMeta = Object.fromEntries(order.map((key) => [key, meta[key]]));
  const orderedDaily = Object.fromEntries(Object.keys(daily).map((key) => [key, daily[key]]));
  write('meta.json', orderedMeta);
  write('binance.json', orderedDaily);
  if (COMPACT) compactNewIntradayFiles();
  writeScanFiles(orderedMeta);

  log('Sources per asset (meta.source):');
  for (const line of summary) log(`  ${line}`);
  log('Live sockets/REST are restricted to real Binance symbols: BTC/ETH/SOL/BNB/XRP/ADA/AVAX/LINK/DOT.');
  log('Gold, silver and US indices are static fixtures only (no socket traffic).');
  log(DRY_RUN ? 'Dry run complete.' : 'Wrote meta.json, binance.json and tf/<key>/<frame>.json files.');
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
