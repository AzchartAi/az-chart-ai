// Realistic paper engine + correlation batch cap tests (pure, no network).
// Run: node --experimental-strip-types scripts/paper-test.mjs
import {
  PAPER_FEE_BPS_PER_SIDE,
  applyMarketImpact,
  canReserveMargin,
  closePaperOrder,
  correlationFromCloses,
  demoOrderPnl,
  orderMargin,
  stepPaperOrder,
  usedMargin,
} from '../web/src/lib/paperEngine.ts';
import { planBatch, CORR_HIGH, MAX_HIGH_CORR_SAME_DIRECTION } from '../web/src/lib/allAtOnce.ts';

const failures = [];
function check(name, cond, detail = '') {
  if (cond) console.log(`PASS ${name}`);
  else { failures.push(name); console.log(`FAIL ${name} ${detail}`); }
}
const approx = (a, b, eps = 1e-6) => Math.abs(a - b) <= eps;

const baseOrder = (patch = {}) => ({
  id: 'o1', symbol: 'btc', side: 'buy', lot: 1, entry: 100, sl: 95, tp1: 110,
  status: 'open', openedAt: 1, ...patch,
});

// --- costs / P&L -----------------------------------------------------------
check('fee constant is 5bps per side', PAPER_FEE_BPS_PER_SIDE === 5);
const netWin = demoOrderPnl(baseOrder(), 110, 'limit');
check('limit TP P&L subtracts both-side fees (10 gross -> 9.895)', approx(netWin, 9.895), String(netWin));
const marketWin = demoOrderPnl(baseOrder(), 110, 'market');
check('market exit adds adverse impact on top of fees', marketWin < netWin, `${marketWin} vs ${netWin}`);
const impacted = applyMarketImpact(100, 'buy', 'entry');
check('buy entry impact is adverse upward', impacted > 100 && approx(impacted, 100.03), String(impacted));
const sellExitImpacted = applyMarketImpact(100, 'sell', 'exit');
check('sell exit (buy-to-cover) impact is adverse upward', sellExitImpacted > 100, String(sellExitImpacted));
const sellEntryImpacted = applyMarketImpact(100, 'sell', 'entry');
check('sell entry impact is adverse downward', sellEntryImpacted < 100, String(sellEntryImpacted));

// --- exits -----------------------------------------------------------------
const tpStep = stepPaperOrder(baseOrder(), { mark: 110, high: 110, low: 100, now: 10 });
check('TP candle closes at limit with fees', tpStep.changed && tpStep.event === 'TP'
  && tpStep.order.status === 'closed' && approx(tpStep.order.closePrice, 110)
  && approx(tpStep.order.pnl, 9.9) && tpStep.order.fees > 0, JSON.stringify(tpStep.order));

const slStep = stepPaperOrder(baseOrder(), { mark: 95, high: 100, low: 95, now: 10 });
check('SL candle closes as market stop with slippage+fees', slStep.event === 'SL'
  && slStep.order.closePrice < 95 && slStep.order.pnl < -5 && slStep.order.fees > 0,
JSON.stringify({ pnl: slStep.order.pnl, exit: slStep.order.closePrice, fees: slStep.order.fees }));

const bothStep = stepPaperOrder(baseOrder(), { mark: 100, high: 110, low: 95, now: 10 });
check('same candle touching TP and SL conservatively assumes SL first', bothStep.event === 'SL', bothStep.event);

const gapStep = stepPaperOrder(baseOrder(), { mark: 90, open: 90, high: 92, low: 89.5, now: 10 });
check('gap through stop fills at worse open', gapStep.event === 'SL' && gapStep.order.closePrice < 90,
  String(gapStep.order.closePrice));

const manual = closePaperOrder(baseOrder(), 105, 123);
check('manual close applies market costs and records reason', manual.closeReason === 'Manual'
  && manual.closedAt === 123 && manual.pnl < 5 && manual.fees > 0, JSON.stringify(manual));

// --- pending fills / expiry ------------------------------------------------
const pending = baseOrder({ status: 'pending', expiresAt: 1000, entry: 100, sl: 95, tp1: 110 });
const noFill = stepPaperOrder(pending, { mark: 101, high: 101.2, low: 100.4, now: 500 });
check('buy limit does not fill while low stays above entry', !noFill.changed && noFill.order.status === 'pending');
const fill = stepPaperOrder(pending, { mark: 100, high: 100.2, low: 99.8, now: 500 });
check('buy limit fills at limit when low touches it', fill.event === 'FILLED'
  && fill.order.status === 'open' && approx(fill.order.entry, 100) && fill.order.filledAt === 500);
const gapFill = stepPaperOrder(pending, { mark: 98, open: 98, high: 99, low: 97.5, now: 500 });
check('gapped limit fills at better open', gapFill.event === 'FILLED' && approx(gapFill.order.entry, 98),
  String(gapFill.order.entry));
const sellPending = baseOrder({ side: 'sell', status: 'pending', entry: 100, sl: 105, tp1: 90, expiresAt: 1000 });
const sellFill = stepPaperOrder(sellPending, { mark: 100, high: 100.1, low: 99, now: 500 });
check('sell limit fills when high touches entry', sellFill.event === 'FILLED' && sellFill.order.side === 'sell');
const expired = stepPaperOrder(pending, { mark: 101, now: 1001 });
check('expired pending becomes Expired with zero pnl and no realized', expired.event === 'EXPIRED'
  && expired.order.closeReason === 'Expired' && expired.order.pnl === 0 && expired.realized === 0);

// --- trailing state machine ------------------------------------------------
let trail = baseOrder({ trailing: true, trailDist: 1 });
const arm = stepPaperOrder(trail, { mark: 101, high: 101, low: 100.5, now: 1 });
check('trailing arms at +1R and moves stop to breakeven', arm.event === 'TRAIL'
  && arm.order.trailArmed === true && approx(arm.order.sl, 100), JSON.stringify(arm.order.sl));
trail = arm.order;
const run = stepPaperOrder(trail, { mark: 102, high: 102, low: 101.5, now: 2 });
check('armed trailing follows price by trail distance', run.order.sl > 100 && approx(run.order.sl, 101),
  String(run.order.sl));

// --- margin ----------------------------------------------------------------
const marginOrder = baseOrder({ lot: 0.01, entry: 50000, symbol: 'btc', leverage: 10, margin: undefined });
check('margin = notional / leverage', approx(orderMargin(marginOrder), 50), String(orderMargin(marginOrder)));
check('explicit batch margin wins', approx(orderMargin({ ...marginOrder, margin: 500 }), 500));
check('usedMargin sums open+pending but not closed',
  approx(usedMargin([marginOrder, { ...marginOrder, id: 'p', status: 'pending' }, { ...marginOrder, id: 'c', status: 'closed' }]), 100));
check('margin reservation refuses over-free size',
  canReserveMargin(100, [marginOrder], 60) === false && canReserveMargin(100, [marginOrder], 40) === true);

// --- correlation -----------------------------------------------------------
const xs = [100, 101, 100.5, 102, 103, 102.5, 104, 105, 104.2, 106];
const ys = xs.map((v) => v * 2 + 1);
check('perfectly linked closes correlate ~1', correlationFromCloses(xs, ys) > 0.99,
  String(correlationFromCloses(xs, ys)));
check('short/constant series correlation is 0', correlationFromCloses([1, 2], [1, 2]) === 0
  && correlationFromCloses([1, 1, 1, 1, 1], [1, 2, 3, 4, 5]) === 0);

// --- batch correlation cap -------------------------------------------------
const mk = (symbol, direction = 'long') => ({
  id: `${symbol}-${direction}`, symbol, frame: '1h', strategyId: `s:${symbol}`, label: symbol,
  direction, entry: 100, sl: 98, tp1: 104, rr: 2, verdict: 'PASS',
});
const highCorr = () => 0.95;
const corrPlan = planBatch([mk('a'), mk('b'), mk('c')], {
  moveOf: () => ({ move: 0.02, frame: '1h' }),
  balance: 10000, multiplier: () => 10, corrOf: highCorr,
});
check(`high-correlation same-direction cluster caps at ${MAX_HIGH_CORR_SAME_DIRECTION}`,
  corrPlan.trades.length === MAX_HIGH_CORR_SAME_DIRECTION
  && corrPlan.trades[0].avgCorr === 0
  && corrPlan.trades[1].avgCorr >= CORR_HIGH - 1e-9,
  JSON.stringify(corrPlan.trades.map((t) => [t.symbol, t.avgCorr])));
const lowCorrPlan = planBatch([mk('a'), mk('b'), mk('c')], {
  moveOf: () => ({ move: 0.02, frame: '1h' }),
  balance: 10000, multiplier: () => 10, corrOf: () => 0.1,
});
check('low-correlation names keep the normal 3-per-direction cap', lowCorrPlan.trades.length === 3,
  String(lowCorrPlan.trades.length));

console.log(failures.length ? `\n${failures.length} FAILURE(S): ${failures.join(', ')}` : '\nALL PAPER-ENGINE TESTS PASS');
process.exit(failures.length ? 1 : 0);
