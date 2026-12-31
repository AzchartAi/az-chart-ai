// Learning + analytics aggregation tests.
// Run: node --experimental-strip-types scripts/learning-test.mjs
import {
  betaWinProbability, schoolOf, summarizeLearning, learnedAdjustment,
} from '../web/src/lib/learning.ts';

const failures = [];
function check(name, cond, detail = '') {
  if (cond) console.log(`PASS ${name}`);
  else { failures.push(name); console.log(`FAIL ${name} ${detail}`); }
}
const approx = (a, b, e = 1e-6) => Math.abs(a - b) <= e;

check('schoolOf normalizes drifting ids',
  schoolOf('school:harmonics:Gartley') === 'harmonics'
  && schoolOf('autoscan:harmonic') === 'harmonics'
  && schoolOf('autoscan:liquidity') === 'volume'
  && schoolOf('autoscan:powerOfThree') === 'smc'
  && schoolOf('funding:btc') === 'funding'
  && schoolOf('school:gann:x') === 'gann'
  && schoolOf('weird') === 'other');

check('beta posterior shrinks small samples toward 0.5',
  approx(betaWinProbability(0, 0), 0.5)
  && betaWinProbability(1, 0) < 0.75
  && betaWinProbability(7, 3) > 0.6 && betaWinProbability(7, 3) < 0.7);

const mk = (i, { school = 'gann', regime = 'trending', win = true, r = 1.5, pnl = 150 } = {}) => ({
  id: `j${i}`, at: i, symbol: 'btc', direction: 'long',
  entry: 100, sl: 98, tp1: 104, score: 80, decision: 'auto', regime,
  strategyId: `school:${school}:p`, reasons: [], contributing: [],
  outcome: { pnl: win ? pnl : -100, closedAt: i * 1000, status: win ? 'win' : 'loss', rMultiple: win ? r : -1 },
});

// 7 wins / 3 losses gann-trending, plus 2 losses smc
const entries = [];
let i = 0;
for (let k = 0; k < 7; k++) entries.push(mk(i++, { win: true }));
for (let k = 0; k < 3; k++) entries.push(mk(i++, { win: false }));
for (let k = 0; k < 2; k++) entries.push(mk(i++, { school: 'smc', regime: 'mean-reverting', win: false }));

const s = summarizeLearning(entries);
check('summary counts outcomes', s.settled === 12 && s.wins === 7 && s.losses === 5, JSON.stringify({ n: s.settled, w: s.wins, l: s.losses }));
check('win rate = 7/12', approx(s.winRate, 7 / 12), String(s.winRate));
check('grade is a letter once n>=8', ['A', 'B', 'C', 'D', 'F'].includes(s.grade), s.grade);
const gann = s.bySchool.find((b) => b.key === 'gann');
check('gann bucket 10 outcomes, posterior ~0.643', gann && gann.n === 10 && approx(gann.prob, 9 / 14, 1e-3), JSON.stringify(gann));
check('regime grouping present', s.byRegime.some((r) => r.key === 'trending') && s.byRegime.some((r) => r.key === 'mean-reverting'));
check('equity curve built in close order', s.equity.length === 12 && s.equity[11].equity !== s.equity[0].equity);
check('profit factor finite positive', s.profitFactor > 0 && Number.isFinite(s.profitFactor), String(s.profitFactor));

// Small sample -> inactive adjustment
const small = learnedAdjustment(entries.slice(0, 3), 'gann', 'trending');
check('adjustment inactive under 5 outcomes', small.active === false && small.adjust === 0, JSON.stringify(small));

// Build a large strong bucket to activate a positive adjustment
const big = [];
let j = 0;
for (let k = 0; k < 18; k++) big.push(mk(j++, { win: true }));
for (let k = 0; k < 4; k++) big.push(mk(j++, { win: false }));
// add some global losers in another school so global mean is lower
for (let k = 0; k < 12; k++) big.push(mk(j++, { school: 'smc', regime: 'mean-reverting', win: false }));
const adj = learnedAdjustment(big, 'gann', 'trending');
check('strong bucket yields active bounded positive adjustment',
  adj.active && adj.adjust > 0 && adj.adjust <= 10, JSON.stringify(adj));

// Weak bucket -> negative adjustment
const weak = [];
let q = 0;
for (let k = 0; k < 4; k++) weak.push(mk(q++, { win: true }));
for (let k = 0; k < 16; k++) weak.push(mk(q++, { win: false }));
for (let k = 0; k < 10; k++) weak.push(mk(q++, { school: 'quant', win: true }));
const adjW = learnedAdjustment(weak, 'gann', 'trending');
check('weak bucket yields active bounded negative adjustment',
  adjW.active && adjW.adjust < 0 && adjW.adjust >= -10, JSON.stringify(adjW));

check('empty ledger grade collecting', summarizeLearning([]).grade === '—');

console.log(failures.length ? `\n${failures.length} FAILURE(S): ${failures.join(', ')}` : '\nALL LEARNING TESTS PASS');
process.exit(failures.length ? 1 : 0);
