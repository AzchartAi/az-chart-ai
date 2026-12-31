// Live factory data gate tests (pure, no network).
// Run: node --experimental-strip-types scripts/factory-live-test.mjs
import { parseKlines, gateLiveProposal, findLiveSeries, FACTORY_LIVE_SYMBOLS, FACTORY_LIVE_FRAMES } from '../web/src/lib/factoryLive.ts';

const failures = [];
function check(name, cond, detail = '') {
  if (cond) console.log(`PASS ${name}`);
  else { failures.push(name); console.log(`FAIL ${name} ${detail}`); }
}

check('9 live crypto symbols configured', FACTORY_LIVE_SYMBOLS.length === 9 && FACTORY_LIVE_SYMBOLS.includes('btc') && FACTORY_LIVE_SYMBOLS.includes('dot'));
check('5 scan frames configured', FACTORY_LIVE_FRAMES.map((f) => f.key).join(',') === '15m,1h,4h,1D,1W');

// Binance kline row: [openTime,o,h,l,c,v,closeTime,...]
const now = Date.now();
const payload = [
  [now - 3600_000, '100', '105', '99', '104', '12.5', now - 1],
  [now - 1800_000, '104', '106', '103', '105', '9.1', now - 1],
  ['bad', '1', '1', '1', '1', '1'],
  [now, '0', '1', '1', '1', '1', '1'],
];
const bars = parseKlines(payload);
check('parseKlines keeps valid candles and drops broken rows', bars.length === 2 && bars[1].c === 105 && bars[0].v === 12.5, JSON.stringify(bars));
check('parseKlines converts ms to seconds', bars[0].ts === Math.floor((now - 3600_000) / 1000) && bars[0].t === bars[0].ts);

const freshSeries = [{ symbol: 'btc', assetClass: 'Crypto', frame: '1h', bars, source: 'binance-live' }];
const market = { series: freshSeries, trends: [], analogs: [], scanned: 1 };
check('findLiveSeries prefers exact frame', findLiveSeries(market, 'BTC', '1h')?.frame === '1h');
check('findLiveSeries falls back to same symbol', findLiveSeries(market, 'btc', '4h')?.frame === '1h');
check('findLiveSeries returns null for missing symbol', findLiveSeries(market, 'gold') === null);

const ok = gateLiveProposal(market, { symbol: 'btc', frame: '1h', entry: 104, sl: 101, tp1: 112 }, now);
check('fresh + near-price proposal passes gate', ok.ok === true && ok.lastPrice === 105, JSON.stringify(ok));

const away = gateLiveProposal(market, { symbol: 'btc', frame: '1h', entry: 130, sl: 120, tp1: 150 }, now);
check('entry >8% away from live price blocked STALE_PRICE', away.ok === false && away.reason === 'STALE_PRICE', JSON.stringify(away));

const missing = gateLiveProposal(market, { symbol: 'eth', frame: '1h', entry: 3000, sl: 2900, tp1: 3200 }, now);
check('missing symbol blocked LIVE_DATA_UNAVAILABLE', missing.ok === false && missing.reason === 'LIVE_DATA_UNAVAILABLE', JSON.stringify(missing));

// Bars are 30-60 min old: 1h frame allows 2h+10m, so still fresh; 15m frame allows 40m so stale.
const stale15 = gateLiveProposal(market, { symbol: 'btc', frame: '15m', entry: 104, sl: 101, tp1: 112 }, now);
check('1h bars rejected for 15m frame when older than freshness window', stale15.ok === false && stale15.reason === 'LIVE_DATA_UNAVAILABLE', JSON.stringify(stale15));

const oldSeries = [{ symbol: 'eth', assetClass: 'Crypto', frame: '15m', bars: [{ t: Math.floor((now - 2 * 3600_000) / 1000), c: 3000, h: 3010, l: 2990 }], source: 'binance-live' }];
const stale = gateLiveProposal({ series: oldSeries, trends: [], analogs: [], scanned: 1 }, { symbol: 'eth', frame: '15m', entry: 3000, sl: 2900, tp1: 3200 }, now);
check('old same-frame bar blocked STALE_DATA', stale.ok === false && stale.reason === 'STALE_DATA', JSON.stringify(stale));

// 1D/1W freshness windows are wider.
const dailyBars = [{ t: Math.floor((now - 12 * 3600_000) / 1000), c: 50000, h: 51000, l: 49000 }];
const dailyMarket = { series: [{ symbol: 'btc', assetClass: 'Crypto', frame: '1D', bars: dailyBars }], trends: [], analogs: [], scanned: 1 };
check('12h-old daily bar still fresh for 1D', gateLiveProposal(dailyMarket, { symbol: 'btc', frame: '1D', entry: 50000, sl: 48000, tp1: 55000 }, now).ok === true);

console.log(failures.length ? `\n${failures.length} FAILURE(S): ${failures.join(', ')}` : '\nALL FACTORY-LIVE TESTS PASS');
process.exit(failures.length ? 1 : 0);
