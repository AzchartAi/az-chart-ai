// Timeframe single-source + Binance symbol mapping tests.
// Run: node --experimental-strip-types scripts/timeframes-test.mjs
import {
  ALL_TIMEFRAMES, TOPBAR_FRAMES, MOBILE_FRAMES, WHEEL_FRAMES,
  TIMEFRAME_INTERVAL, frameSeconds, normalizeFrameId, binanceInterval,
} from '../web/src/lib/timeframes.ts';
import { binanceTickerSymbol } from '../web/src/lib/binanceLive.ts';

const failures = [];
function check(name, cond, detail = '') {
  if (cond) console.log(`PASS ${name}`);
  else { failures.push(name); console.log(`FAIL ${name} ${detail}`); }
}

check('canonical list has 13 frames', ALL_TIMEFRAMES.length === 13, String(ALL_TIMEFRAMES.length));
check('wheel shows all frames', WHEEL_FRAMES.length === ALL_TIMEFRAMES.length);
check('topbar subset is 12 and excludes 1M', TOPBAR_FRAMES.length === 12 && !TOPBAR_FRAMES.includes('1M'));
check('mobile subset is 8', MOBILE_FRAMES.length === 8, String(MOBILE_FRAMES.length));
check('every subset id exists in canonical list',
  [...TOPBAR_FRAMES, ...MOBILE_FRAMES].every((f) => ALL_TIMEFRAMES.includes(f)));
check('every frame maps to a Binance interval',
  ALL_TIMEFRAMES.every((f) => typeof TIMEFRAME_INTERVAL[f] === 'string'));
check('daily maps app 1D -> binance 1d', TIMEFRAME_INTERVAL['1D'] === '1d');
check('month maps app 1M -> binance 1M (case-sensitive)', TIMEFRAME_INTERVAL['1M'] === '1M');

check('frameSeconds 15m = 900', frameSeconds('15m') === 900);
check('frameSeconds 4H alias = 14400', frameSeconds('4H') === 14400);
check('frameSeconds 1D = 86400', frameSeconds('1D') === 86400);
check('frameSeconds 1W = 604800', frameSeconds('1W') === 604800);
check('frameSeconds unknown falls back to 3600', frameSeconds('nope') === 3600);

check('normalize 1H -> 1h', normalizeFrameId('1H') === '1h');
check('normalize 4H -> 4h', normalizeFrameId('4H') === '4h');
check('normalize 1d -> 1D', normalizeFrameId('1d') === '1D');
check('normalize 1w -> 1W', normalizeFrameId('1w') === '1W');
check('normalize keeps 1m minute distinct from 1M month',
  normalizeFrameId('1m') === '1m' && normalizeFrameId('1M') === '1M');
check('normalize garbage -> 4h default', normalizeFrameId('???') === '4h');
check('binanceInterval 1D -> 1d', binanceInterval('1D') === '1d');

check('ticker symbol btc -> BTCUSDT', binanceTickerSymbol('btc') === 'BTCUSDT');
check('ticker symbol gold -> PAXGUSDT', binanceTickerSymbol('gold') === 'PAXGUSDT');
check('ticker symbol ethusdt passthrough', binanceTickerSymbol('ethusdt') === 'ETHUSDT');

console.log(failures.length ? `\n${failures.length} FAILURE(S): ${failures.join(', ')}` : '\nALL TIMEFRAME TESTS PASS');
process.exit(failures.length ? 1 : 0);
