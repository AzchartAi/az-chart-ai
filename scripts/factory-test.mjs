// Factory pure-logic tests (costs + funding detector).
// Run: node --experimental-strip-types scripts/factory-test.mjs
import {
  costInR,
  DEFAULT_COST_MODEL,
  factoryVerdict,
  luckBar,
  maxDrawdownR,
  netR,
  roundTripCostBps,
  tStat,
} from '../web/src/lib/costs.ts';
import { currentFundingSignal, detectFundingCandidates } from '../web/src/lib/funding.ts';

const failures = [];
function check(name, cond, detail = '') {
  if (cond) console.log(`PASS ${name}`);
  else { failures.push(name); console.log(`FAIL ${name} ${detail}`); }
}
const approx = (a, b, eps = 1e-9) => Math.abs(a - b) <= eps;

// --- costs -------------------------------------------------------------
check('round-trip is 16bps (2*5 fee + 2 spread + 4 slippage)',
  roundTripCostBps(DEFAULT_COST_MODEL) === 16, String(roundTripCostBps(DEFAULT_COST_MODEL)));
check('costInR: 16bps on $100 entry with $2 risk = 0.08R',
  approx(costInR(100, 2), 0.08), String(costInR(100, 2)));
check('netR win: 2R gross -> 1.92R', approx(netR(2, 100, 2), 1.92), String(netR(2, 100, 2)));
check('netR loss: -1R gross -> -1.08R', approx(netR(-1, 100, 2), -1.08), String(netR(-1, 100, 2)));
check('costInR guards bad inputs', costInR(0, 2) === 0 && costInR(100, 0) === 0);

// --- stats ---------------------------------------------------------------
check('tStat of zero-mean series is 0', tStat([1, -1, 1, -1]) === 0, String(tStat([1, -1, 1, -1])));
check('tStat of strong positive series > 3', tStat(Array.from({ length: 100 }, (_, i) => (i % 2 === 0 ? 3 : -1))) > 3);
check('tStat of constant series is 0 (undefined spread)', tStat(Array(100).fill(1)) === 0);
check('luckBar grows with trials', luckBar(10000) > luckBar(1000) && luckBar(1000) > luckBar(10),
  `${luckBar(10)} ${luckBar(1000)} ${luckBar(10000)}`);
check('luckBar(1000) ~ 3.26', Math.abs(luckBar(1000) - 3.26) < 0.05, String(luckBar(1000)));
check('maxDrawdownR peak-to-trough', maxDrawdownR([2, -1, -3, 5]) === 4, String(maxDrawdownR([2, -1, -3, 5])));

// --- factory verdicts ----------------------------------------------------
const reject = factoryVerdict([-1, -1, -1, -1]);
check('all-losses series REJECT', reject.verdict === 'REJECT' && reject.reasons.includes('NET_NEGATIVE'));
const tiny = factoryVerdict([2, -1, 2, -1, 2, -1]);
check('small positive sample PAPER', tiny.verdict === 'PAPER' && tiny.reasons.includes('NET_POSITIVE'), JSON.stringify(tiny));
const strong = factoryVerdict(Array.from({ length: 200 }, (_, i) => (i % 2 === 0 ? 3 : -1)));
check('200 trades mean +1R strong t PASS', strong.verdict === 'PASS', JSON.stringify(strong));
const disaster = factoryVerdict([-150, ...Array(30).fill(10)]);
check('catastrophic drawdown REJECT', disaster.verdict === 'REJECT' && disaster.reasons.includes('MAX_DD_GATE'), JSON.stringify(disaster));
check('empty series REJECT NO_TRADES', factoryVerdict([]).verdict === 'REJECT');

// --- funding detector ------------------------------------------------------
const T0 = 1700000000;
const bars = [];
for (let i = 0; i < 120; i += 1) {
  let c = 100;
  if (i === 119) c = 140; // single stretched final bar (no earlier trigger)
  bars.push({ ts: T0 + i * 3600, t: T0 + i * 3600, c, h: c + 0.5, l: c - 0.5, v: 1000 });
}
function fundingSeries(lastRates) {
  const pts = [];
  for (let k = 0; k <= 14; k += 1) {
    const rate = k >= 13 ? lastRates[k - 13] : 0.0001;
    pts.push({ time: T0 + k * 8 * 3600, rate });
  }
  return pts;
}
const opts = { lookbackPoints: 50, minPoints: 10 };
const extreme = detectFundingCandidates(bars, fundingSeries([0.003, 0.004]), opts);
check('extreme positive funding + stretched price -> short at last bar',
  extreme.length >= 1 && extreme[extreme.length - 1].direction === 'short' && extreme[extreme.length - 1].index === 119,
  JSON.stringify(extreme));
check('currentFundingSignal returns the live candidate',
  currentFundingSignal(bars, fundingSeries([0.003, 0.004]), opts)?.direction === 'short');
const flatRates = detectFundingCandidates(bars, fundingSeries([0.0001, 0.0001]), opts);
check('flat tiny funding never triggers (percentile ties guarded)', flatRates.length === 0, JSON.stringify(flatRates));
const futureOnly = detectFundingCandidates(
  bars,
  [...fundingSeries([0.0001, 0.0001]), { time: T0 + 130 * 3600, rate: 0.009 }],
  opts,
);
check('funding settled after the bars is never used (no look-ahead)', futureOnly.length === 0);
check('short history below minPoints yields no candidates',
  detectFundingCandidates(bars.slice(0, 40), fundingSeries([0.003, 0.004])).length === 0);

console.log(failures.length ? `\n${failures.length} FAILURE(S): ${failures.join(', ')}` : '\nALL FACTORY TESTS PASS');
process.exit(failures.length ? 1 : 0);
