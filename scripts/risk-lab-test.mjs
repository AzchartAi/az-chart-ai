// Kelly / vol-target / Monte Carlo / walk-forward tests (pure).
// Run: node --experimental-strip-types scripts/risk-lab-test.mjs
import {
  HARD_MAX_RISK_FRAC,
  analyzeRiskSizing,
  medianGapMs,
  monteCarloR,
  walkForwardR,
} from '../web/src/lib/riskLab.ts';
import { planBatch, BATCH_RISK_FRAC, BATCH_MARGIN_FRAC, MARGIN_LOSS_CAP } from '../web/src/lib/allAtOnce.ts';

const failures = [];
function check(name, cond, detail = '') {
  if (cond) console.log(`PASS ${name}`);
  else { failures.push(name); console.log(`FAIL ${name} ${detail}`); }
}
const approx = (a, b, eps = 1e-6) => Math.abs(a - b) <= eps;

check('hard risk budget is 1.25% (5% margin × 25% cap)', approx(HARD_MAX_RISK_FRAC, 0.0125));
check('batch constants agree', approx(BATCH_RISK_FRAC, BATCH_MARGIN_FRAC * MARGIN_LOSS_CAP));

// Kelly: 60% wins, avg win 2R, avg loss 1R -> b=2, f=.6-.4/2=.4.
const kelly = analyzeRiskSizing([
  ...Array(12).fill(2), ...Array(8).fill(-1),
].map((r) => ({ r })));
check('Kelly raw formula for p=.6 b=2 is .4', approx(kelly.kellyRawFrac, 0.4, 1e-9), String(kelly.kellyRawFrac));
check('quarter Kelly is .1 before cap', approx(kelly.kellyQuarterFrac, 0.1, 1e-9));
check('recommendation never exceeds the 1.25% hard cap and stays positive',
  kelly.recommendedFrac > 0 && kelly.recommendedFrac <= HARD_MAX_RISK_FRAC + 1e-12,
  String(kelly.recommendedFrac));
check('quarter Kelly alone would be capped at 1.25%',
  Math.min(kelly.kellyQuarterFrac, HARD_MAX_RISK_FRAC) === HARD_MAX_RISK_FRAC);
check('sample with 20 outcomes and 5+ each is sufficient', kelly.enough === true);

const small = analyzeRiskSizing([{ r: 2 }, { r: -1 }]);
check('small sample is not sufficient and keeps current risk', small.enough === false
  && approx(small.recommendedFrac, HARD_MAX_RISK_FRAC));

const negative = analyzeRiskSizing([
  ...Array(12).fill(-1), ...Array(8).fill(0.4),
].map((r) => ({ r })));
check('negative edge recommends zero risk', negative.edgePositive === false && negative.recommendedFrac === 0,
  JSON.stringify({ edge: negative.edgePositive, rec: negative.recommendedFrac }));

// Median gap: hourly outcomes -> 24 trades/day -> 8760/year.
const hour = 3600_000;
const times = Array.from({ length: 10 }, (_, i) => ({ r: i % 2 ? 1 : -1, at: 1_000_000 + i * hour }));
check('median gap detects hourly spacing', medianGapMs(times.map((t) => t.at)) === hour);
const vol = analyzeRiskSizing(times);
check('trades/year annualized from hourly gaps', Math.abs(vol.tradesPerYear - 8760) < 1, String(vol.tradesPerYear));
check('annual vol is finite and positive for mixed R', vol.volAnnualAtCurrent > 0, String(vol.volAnnualAtCurrent));

// Monte Carlo determinism + extremes.
const rs = [2, 1, 0.5, -1, -1, -1, 1.5, -0.8];
const mc1 = monteCarloR(rs, { paths: 300, trades: 80, seed: 42 });
const mc2 = monteCarloR(rs, { paths: 300, trades: 80, seed: 42 });
check('Monte Carlo is deterministic with a seed', JSON.stringify(mc1) === JSON.stringify(mc2));
check('MC returns ordered quantiles and probabilities', mc1.p05Final <= mc1.medianFinal
  && mc1.medianFinal <= mc1.p95Final && mc1.ruinProbability >= 0 && mc1.ruinProbability <= 1);
const allLoss = monteCarloR([-1], { paths: 100, trades: 50, riskFrac: 0.0125, seed: 7 });
check('all-loss resampling yields certain ruin/drawdown', allLoss.ruinProbability === 1
  && allLoss.profitProbability === 0 && allLoss.p95MaxDrawdown >= 0.25, JSON.stringify(allLoss));
const allWin = monteCarloR([1], { paths: 100, trades: 50, riskFrac: 0.0125, seed: 7 });
check('all-win resampling yields profit and no ruin', allWin.ruinProbability === 0
  && allWin.profitProbability === 1 && allWin.medianFinal > 1, JSON.stringify(allWin));
const emptyMc = monteCarloR([], { paths: 10, trades: 10 });
check('empty MC safe identity curve', emptyMc.medianFinal === 1 && emptyMc.ruinProbability === 0);

// Walk-forward folds.
const wfRows = [];
for (let i = 0; i < 30; i += 1) {
  // Early edge positive, later edge fades but remains slightly positive.
  const r = i < 18 ? (i % 3 === 0 ? -1 : 1.4) : (i % 2 === 0 ? -1 : 0.4);
  wfRows.push({ r, at: 1_000_000 + i * hour });
}
const wf = walkForwardR(wfRows);
check('walk-forward creates rolling folds for 30 outcomes', wf.enough && wf.folds.length >= 2,
  JSON.stringify(wf.folds.length));
check('each fold has train/test counts and R stats', wf.folds.every((f) => f.trainN > 0 && f.testN > 0
  && Number.isFinite(f.trainAvgR) && Number.isFinite(f.testAvgR)));
check('walk-forward consistency is a 0..1 share', wf.consistency >= 0 && wf.consistency <= 1);
check('walk-forward rejects tiny samples', walkForwardR([{ r: 1 }, { r: -1 }]).enough === false);

// Batch riskFrac scales margin/lots but never above hard cap.
const cand = {
  id: 'x', symbol: 'btc', frame: '1h', strategyId: 's', label: 'x',
  direction: 'long', entry: 100, sl: 98, tp1: 104, rr: 2, verdict: 'PASS',
};
const defaultPlan = planBatch([cand], { moveOf: () => ({ move: 0.02, frame: '1h' }), balance: 10000, multiplier: () => 10 });
const halfPlan = planBatch([cand], {
  moveOf: () => ({ move: 0.02, frame: '1h' }), balance: 10000, multiplier: () => 10, riskFrac: 0.00625,
});
check('default batch risk is 1.25% and margin $500', approx(defaultPlan.riskFrac, 0.0125)
  && approx(defaultPlan.trades[0].margin, 500), JSON.stringify(defaultPlan.trades[0]?.margin));
check('half risk target halves margin and lots', halfPlan.trades[0]
  && approx(halfPlan.trades[0].margin, 250)
  && approx(halfPlan.trades[0].lots, defaultPlan.trades[0].lots / 2, 1e-6),
  `${halfPlan.trades[0]?.margin} ${halfPlan.trades[0]?.lots} vs ${defaultPlan.trades[0]?.lots}`);
const oversized = planBatch([cand], {
  moveOf: () => ({ move: 0.02, frame: '1h' }), balance: 10000, multiplier: () => 10, riskFrac: 0.05,
});
check('riskFrac above hard cap is clamped, never enlarged', approx(oversized.riskFrac, 0.0125)
  && approx(oversized.trades[0].margin, 500));

console.log(failures.length ? `\n${failures.length} FAILURE(S): ${failures.join(', ')}` : '\nALL RISK-LAB TESTS PASS');
process.exit(failures.length ? 1 : 0);
