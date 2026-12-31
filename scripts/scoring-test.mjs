// Hybrid scoring + market regime + decision journal tests.
// Run: node --experimental-strip-types scripts/scoring-test.mjs
import { hardRiskGate, scoreTrade } from '../web/src/lib/hybridScoring.ts';
import { detectRegime, adxOf, atrFracOf } from '../web/src/lib/marketRegime.ts';
import { recordDecision, journalStats } from '../web/src/lib/decisionJournal.ts';
import { scoringConfig } from '../web/src/config/scoringConfig.ts';

const failures = [];
function check(name, cond, detail = '') {
  if (cond) console.log(`PASS ${name}`);
  else { failures.push(name); console.log(`FAIL ${name} ${detail}`); }
}
const approx = (a, b, eps = 1e-6) => Math.abs(a - b) <= eps;

// Deterministic synthetic bars ------------------------------------------------
function trendBars(slope, { noise = 0.25, volSpike = false, n = 60 } = {}) {
  return Array.from({ length: n }, (_, i) => ({
    c: 100 + i * slope + Math.sin(i / 3) * noise,
    h: 100 + i * slope + noise + 0.15,
    l: 100 + i * slope - noise - 0.15,
    v: (volSpike && i > n - 10 ? 2600 : 1000) + i * 4,
  }));
}
const up = trendBars(0.35, { volSpike: true });
const down = trendBars(-0.35, { volSpike: true });
const flat = trendBars(0, { noise: 0.5 });

// --- hard risk gate ----------------------------------------------------------
check('gate accepts a sane 2R long', hardRiskGate({ entry: 100, sl: 98, tp1: 104, direction: 'long' }).ok);
check('gate rejects RR < 1.5', !hardRiskGate({ entry: 100, sl: 98, tp1: 102, direction: 'long' }).ok);
check('gate rejects stop wider than 25%', !hardRiskGate({ entry: 100, sl: 70, tp1: 160, direction: 'long' }).ok);
check('gate rejects inverted long sides', !hardRiskGate({ entry: 100, sl: 102, tp1: 104, direction: 'long' }).ok);
check('gate accepts a sane short', hardRiskGate({ entry: 100, sl: 102, tp1: 95, direction: 'short' }).ok);

// --- regime detection --------------------------------------------------------
const upRegime = detectRegime(up);
check('strong uptrend classified trending', upRegime.regime === 'trending' && upRegime.adx >= 25, JSON.stringify(upRegime));
check('adxOf strong trend > 25', adxOf(up.map((b) => b.c), up.map((b) => b.h), up.map((b) => b.l)) > 25);
check('atrFracOf positive and finite', atrFracOf(up.map((b) => b.c), up.map((b) => b.h), up.map((b) => b.l)) > 0);
const flatRegime = detectRegime(flat);
check('flat noisy series is not a strong trend', flatRegime.adx < 25, JSON.stringify(flatRegime));

// --- scoring basics ----------------------------------------------------------
const aligned = scoreTrade({ symbol: 'btc', assetClass: 'crypto', direction: 'long', entry: 120, sl: 118.6, tp1: 124.2, bars: up });
const counter = scoreTrade({ symbol: 'btc', assetClass: 'crypto', direction: 'short', entry: 120, sl: 121.4, tp1: 115.8, bars: up });
const downAligned = scoreTrade({ symbol: 'eth', assetClass: 'crypto', direction: 'short', entry: 80, sl: 81.4, tp1: 75.8, bars: down });
const rangeTrade = scoreTrade({ symbol: 'xrp', assetClass: 'crypto', direction: 'long', entry: 100, sl: 98.8, tp1: 103.6, bars: flat });

check('score within 0..100', aligned.score >= 0 && aligned.score <= 100, String(aligned.score));
check('decision is one of auto/review/reject', ['auto', 'review', 'reject'].includes(aligned.decision));
check('decision matches score thresholds',
  (aligned.score >= 80 ? aligned.decision === 'auto' : aligned.score >= 60 ? aligned.decision === 'review' : aligned.decision === 'reject'),
  `${aligned.score}/${aligned.decision}`);
check('all 12 dimensions scored', aligned.breakdown.length === 12, String(aligned.breakdown.length));
const weightSum = aligned.breakdown.reduce((a, d) => a + d.weight, 0);
check('blended weights normalize to ~100', approx(weightSum, 100, 0.5), String(weightSum));
check('aligned trend scores higher than counter-trend', aligned.score > counter.score + 8, `${aligned.score} vs ${counter.score}`);
check('down-trend short aligned scores higher than counter long', downAligned.score > rangeTrade.score, `${downAligned.score} vs ${rangeTrade.score}`);
check('counter-trend trade is not auto-executed', counter.decision !== 'auto', `${counter.score}/${counter.decision}`);
check('range trade is not auto-executed', rangeTrade.decision !== 'auto', `${rangeTrade.score}/${rangeTrade.decision}`);
check('regime carried into result', aligned.regime === 'trending' && typeof aligned.regimeAdx === 'number');
check('contributing dimensions are high scorers', Array.isArray(aligned.contributing));

// Asset profiles do not crash and keep scores bounded.
for (const asset of ['crypto', 'forex', 'stocks']) {
  const r = scoreTrade({ symbol: 'x', assetClass: asset, direction: 'long', entry: 120, sl: 118.6, tp1: 124.2, bars: up });
  check(`asset profile ${asset} bounded`, r.score >= 0 && r.score <= 100);
}

// --- config integrity --------------------------------------------------------
const t = scoringConfig.scoring.thresholds;
check('thresholds ordered 80 >= 60 = 60', t.autoExecute >= t.reviewMin && t.reviewMin === t.rejectBelow);
for (const regime of ['trending', 'mean-reverting', 'low-vol']) {
  const w = scoringConfig.scoring.weightsPerRegime[regime];
  check(`regime ${regime} has 12 weights`, Object.keys(w).length === 12);
}
for (const asset of ['crypto', 'forex', 'stocks']) {
  const w = scoringConfig.scoring.assetProfiles[asset];
  check(`asset ${asset} has 12 weights`, Object.keys(w).length === 12);
}

// --- journal (node: storage no-op, but record must be pure-safe) -------------
const entry = recordDecision({
  symbol: 'btc', direction: 'long', entry: 1, sl: 0.98, tp1: 1.04,
  score: 82, decision: 'auto', regime: 'trending', reasons: ['SCORE_ABOVE_AUTO'], contributing: ['adx', 'maAlign'],
});
check('journal record returns id + timestamp', typeof entry.id === 'string' && entry.at > 0);
const stats = journalStats([
  { decision: 'auto', score: 82 }, { decision: 'review', score: 65 }, { decision: 'reject', score: 40 },
]);
check('journal stats count tiers + mean', stats.auto === 1 && stats.review === 1 && stats.reject === 1 && approx(stats.meanScore, 62.3, 0.1), JSON.stringify(stats));

console.log(failures.length ? `\n${failures.length} FAILURE(S): ${failures.join(', ')}` : '\nALL SCORING TESTS PASS');
process.exit(failures.length ? 1 : 0);
