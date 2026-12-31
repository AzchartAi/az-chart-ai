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
import {
  MARGIN_LOSS_CAP,
  MAX_SAME_DIRECTION,
  MIN_AUTO_ROUNDS,
  ROUND_LOSS_SKIP_FRAC,
  batchLots,
  batchQualification,
  batchLeverage,
  loudnessOf,
  planBatch,
  summarizeBatchRounds,
} from '../web/src/lib/allAtOnce.ts';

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

// --- All-At-Once batch layer -------------------------------------------------
check('loudnessOf: 10% move at 4x = 0.4', approx(loudnessOf(0.1, 4), 0.4), String(loudnessOf(0.1, 4)));
check('loudnessOf guards bad leverage', loudnessOf(0.1, 0) === 0 && loudnessOf(NaN, 4) === 0);
check('batchLeverage: 10% stop -> 2.5x (stop = exactly -25% of margin)',
  approx(batchLeverage(100, 90), 2.5), String(batchLeverage(100, 90)));
check('batchLeverage: 0.1% stop clamps to 40x (then costs only 4% of margin)',
  batchLeverage(100, 99.9) === 40, String(batchLeverage(100, 99.9)));
check('batchLeverage: identical levels -> 0 (unusable)', batchLeverage(100, 100) === 0);
check('batchLots: $10k balance, entry 100, 2.5x, mult 10 -> 1.25 lots',
  approx(batchLots(10000, 100, 2.5, 10), 1.25), String(batchLots(10000, 100, 2.5, 10)));
check('batchLots guards bad inputs', batchLots(0, 100, 2, 1) === 0 && batchLots(10000, 0, 2, 1) === 0);

const mk = (symbol, direction, entry, sl, tp1, move, verdict = 'PASS', strategyId = `s:${symbol}`) => ({
  id: `${strategyId}:${Math.round(entry)}`, symbol, frame: '15m', strategyId, label: 'test',
  direction, entry, sl, tp1, rr: Math.abs(tp1 - entry) / Math.abs(entry - sl), verdict,
});
const moveMap = (map) => (symbol) => (map[symbol] != null ? { move: map[symbol], frame: '15m' } : null);
const lotOpts = (map, extra = {}) => ({
  moveOf: moveMap(map),
  balance: 10000,
  multiplier: () => 10,
  ...extra,
});

const batchDedup = planBatch([
  mk('btc', 'long', 100, 98, 104, 0.02),
  mk('btc', 'long', 101, 98, 106, 0.02, 'PASS', 's2:btc'),
], lotOpts({ btc: 0.02 }));
check('planBatch dedups one trade per symbol', batchDedup.trades.length === 1, JSON.stringify(batchDedup.trades.length));

const capMap = { a: 0.05, b: 0.04, c: 0.03, d: 0.02, e: 0.01 };
const batchCap = planBatch([
  mk('a', 'long', 100, 98, 104, 0.05),
  mk('b', 'long', 100, 98, 104, 0.04),
  mk('c', 'long', 100, 98, 104, 0.03),
  mk('d', 'long', 100, 98, 104, 0.02),
  mk('e', 'long', 100, 98, 104, 0.01),
], lotOpts(capMap));
check(`planBatch caps at ${MAX_SAME_DIRECTION} per direction and keeps the loudest`,
  batchCap.trades.length === MAX_SAME_DIRECTION
  && ['a', 'b', 'c'].every((s) => batchCap.trades.some((t) => t.symbol === s)),
  JSON.stringify(batchCap.trades.map((t) => t.symbol)));

const batchMixed = planBatch([
  mk('a', 'long', 100, 98, 104, 0.05),
  mk('b', 'long', 100, 98, 104, 0.04),
  mk('c', 'long', 100, 98, 104, 0.03),
  mk('d', 'long', 100, 98, 104, 0.02),
  mk('e', 'short', 100, 102, 95, 0.05),
  mk('f', 'short', 100, 102, 95, 0.04),
  mk('g', 'short', 100, 102, 95, 0.03),
  mk('h', 'short', 100, 102, 95, 0.02),
  mk('i', 'short', 100, 102, 95, 0.01),
], lotOpts({ ...capMap, e: 0.05, f: 0.04, g: 0.03, h: 0.02, i: 0.01 }));
check('planBatch mixed directions: 3 longs + 3 shorts max',
  batchMixed.trades.length === 6
  && batchMixed.trades.filter((t) => t.direction === 'long').length === 3
  && batchMixed.trades.filter((t) => t.direction === 'short').length === 3,
  JSON.stringify(batchMixed.trades.map((t) => `${t.symbol}:${t.direction}`)));

check('planBatch excludes MANUAL/REJECT verdicts and broken sides',
  planBatch([mk('x', 'long', 100, 98, 104, 0.02, 'MANUAL')], lotOpts({ x: 0.02 })).skipped === 'NO_CANDIDATES'
  && planBatch([mk('x', 'short', 100, 98, 104, 0.02)], lotOpts({ x: 0.02 })).skipped === 'NO_CANDIDATES'
  && planBatch([mk('x', 'long', 100, 99, 100.1, 0.02)], lotOpts({ x: 0.02 })).skipped === 'NO_CANDIDATES');

check('planBatch skips while a previous batch is still active (never stacks)',
  planBatch([mk('btc', 'long', 100, 98, 104, 0.02)], lotOpts({ btc: 0.02 }, { activeBatchOrders: 2 })).skipped === 'WAIT_BATCH_SETTLE');
check('planBatch reports the risk-recovery cooldown',
  planBatch([mk('btc', 'long', 100, 98, 104, 0.02)], lotOpts({ btc: 0.02 }, { cooldownActive: true })).skipped === 'ROUND_LOSS_COOLDOWN');

// Property: with leverage derived from the stop, a stop can never cost more
// than MARGIN_LOSS_CAP of margin — the exact rule the viral writeup broke
// with flat 40x (0.625% stops = noise) and 20 correlated trades.
const propertyCandidates = [
  mk('btc', 'long', 100, 99.9, 105, 0.02), mk('eth', 'long', 50, 49, 53, 0.01),
  mk('sol', 'long', 200, 180, 240, 0.03), mk('xrp', 'short', 100, 102, 95, 0.02),
  mk('ada', 'short', 100, 101, 94, 0.04),
];
const propertyPlan = planBatch(propertyCandidates, lotOpts({ btc: 0.02, eth: 0.01, sol: 0.03, xrp: 0.02, ada: 0.04 }));
check('derived leverage keeps every stop at <= 25% of margin',
  propertyPlan.trades.length === 5
  && propertyPlan.trades.every((t) => (Math.abs(t.entry - t.sl) / t.entry) * t.leverage <= MARGIN_LOSS_CAP + 1e-9),
  JSON.stringify(propertyPlan.trades.map((t) => `${t.symbol}:${t.leverage.toFixed(2)}x`)));

// Round bookkeeping: 1R = 25% of one 5%-margin slot of balanceAt.
const round = {
  id: 'round-1', at: 1, frame: '15m', balanceAt: 10000,
  orders: [
    { orderId: 'o1', symbol: 'btc', strategyId: 's:btc', direction: 'long', verdict: 'PASS' },
    { orderId: 'o2', symbol: 'eth', strategyId: 's:eth', direction: 'short', verdict: 'PASS' },
  ],
};
const summaryDone = summarizeBatchRounds([round], [
  { id: 'o1', status: 'closed', pnl: 50 },
  { id: 'o2', status: 'closed', pnl: -25 },
]);
check('round stats: +50/-25 on $10k -> meanR 0.10, +0.25% of balance',
  summaryDone.doneCount === 1
  && approx(summaryDone.rounds[0].meanR, 0.1)
  && approx(summaryDone.rounds[0].lossPct, 0.0025),
  JSON.stringify(summaryDone.rounds[0]));
const summaryOpen = summarizeBatchRounds([round], [
  { id: 'o1', status: 'closed', pnl: 50 },
  { id: 'o2', status: 'open', pnl: 0 },
]);
check('round with an open order is not done yet',
  summaryOpen.doneCount === 0 && summaryOpen.rounds[0].openCount === 1 && summaryOpen.rounds[0].done === false);
const badRound = {
  id: 'round-2', at: 2, frame: '15m', balanceAt: 10000,
  orders: [{ orderId: 'o3', symbol: 'btc', strategyId: 's:btc', direction: 'long', verdict: 'PASS' }],
};
const summaryBad = summarizeBatchRounds([round, badRound], [
  { id: 'o1', status: 'closed', pnl: 50 },
  { id: 'o2', status: 'closed', pnl: -25 },
  { id: 'o3', status: 'closed', pnl: -900 },
]);
check(`a round that loses > ${ROUND_LOSS_SKIP_FRAC * 100}% is visible to the cooldown`,
  summaryBad.lastDone.id === 'round-2' && summaryBad.lastDone.lossPct < -ROUND_LOSS_SKIP_FRAC,
  JSON.stringify(summaryBad.lastDone && { id: summaryBad.lastDone.id, lossPct: summaryBad.lastDone.lossPct }));

check('batch qualification: empty round log REJECT/NO_TRADES',
  batchQualification([]).verdict === 'REJECT' && batchQualification([]).reasons.includes('NO_TRADES'));
check(`batch qualification: ${MIN_AUTO_ROUNDS - 1} weak positive rounds stay PAPER (no auto)`,
  batchQualification(Array.from({ length: MIN_AUTO_ROUNDS - 1 }, () => 0.2)).verdict === 'PAPER');
check('batch qualification: 15 strong rounds reach PASS (auto unlocked)',
  batchQualification(Array.from({ length: 15 }, (_, i) => (i % 2 ? 1 : 2))).verdict === 'PASS',
  JSON.stringify(batchQualification(Array.from({ length: 15 }, (_, i) => (i % 2 ? 1 : 2)))));

// --- Phase-1 hardening: wide-stop rejection + orphaned rounds --------------
const wideStopPlan = planBatch([
  mk('wide', 'long', 100, 60, 170, 0.05), // 40% stop -> would clamp lev=1 and lose >25% margin
], lotOpts({ wide: 0.05 }));
check('planBatch rejects a stop wider than 25% (derived-lev invariant)',
  wideStopPlan.trades.length === 0 && wideStopPlan.skipped === 'NO_CANDIDATES',
  JSON.stringify(wideStopPlan.trades.length));

const ghostRound = {
  id: 'round-ghost', at: 3, frame: '15m', balanceAt: 10000,
  orders: [{ orderId: 'missing-1', symbol: 'btc', strategyId: 's:btc', direction: 'long', verdict: 'PAPER' }],
};
const ghostSummary = summarizeBatchRounds([ghostRound], []);
check('a round whose orders vanished is orphaned and done (not open forever)',
  ghostSummary.doneCount === 1
  && ghostSummary.rounds[0].orphaned === true
  && ghostSummary.rounds[0].openCount === 0
  && ghostSummary.rounds[0].missingCount === 1,
  JSON.stringify({ done: ghostSummary.doneCount, v: ghostSummary.rounds[0] }));

console.log(failures.length ? `\n${failures.length} FAILURE(S): ${failures.join(', ')}` : '\nALL FACTORY TESTS PASS');
process.exit(failures.length ? 1 : 0);
