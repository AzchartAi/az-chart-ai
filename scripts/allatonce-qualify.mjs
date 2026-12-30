// All-At-Once qualification harness (owner 2026-12-30).
//
// Replays the RAW viral "Grok Bot / All-At-Once" rule (blind momentum on the
// loudest coins, 40x, 5%-margin slots, -25% margin cap, next-window exit) on
// REAL Binance data for our 9-coin universe, graded by the same factory gates
// the live batch layer uses. Purpose: a canary against the viral claim. The
// measured answer so far is REJECT across every direction/leverage/frame —
// which is exactly why the in-app batch layer refuses blind momentum and only
// batches gate-qualified candidates (see web/src/lib/allAtOnce.ts).
//
// Run: node --experimental-strip-types scripts/allatonce-qualify.mjs [frame]
//      frame defaults to 15m. Requires network access to Binance.

import { factoryVerdict } from '../web/src/lib/costs.ts';

const SYMBOLS = [
  'BTCUSDT', 'ETHUSDT', 'SOLUSDT', 'BNBUSDT', 'XRPUSDT',
  'ADAUSDT', 'AVAXUSDT', 'LINKUSDT', 'DOTUSDT',
];
const FRAME = process.argv[2] || '15m';
const LIMIT = 1000;
const ENDPOINTS = [
  'https://api.binance.com/api/v3/klines',
  'https://data-api.binance.vision/api/v3/klines',
];
const COST_16BPS = 16 / 1e4; // our conservative model
const COST_9BPS = 0.0009;    // the writeup's own cost claim

async function fetchKlines(symbol, interval) {
  for (const base of ENDPOINTS) {
    try {
      const res = await fetch(`${base}?symbol=${symbol}&interval=${interval}&limit=${LIMIT}`);
      if (!res.ok) continue;
      return (await res.json()).map((r) => ({ t: r[0], h: +r[2], l: +r[3], c: +r[4] }));
    } catch { /* try the mirror endpoint */ }
  }
  throw new Error(`no klines for ${symbol} ${interval}`);
}

/** One replay of the raw writeup rule. `fade` trades AGAINST the move (the
 *  only other direction rule the writeup never specified), `topN` concentrates. */
function replay(barsBySymbol, { leverage, costFrac, fade = false, topN = 0 }) {
  const times = barsBySymbol[SYMBOLS[0]].map((b) => b.t);
  const idx = {};
  for (const s of SYMBOLS) idx[s] = new Map(barsBySymbol[s].map((b, i) => [b.t, i]));
  const netR = [];
  let balance = 100;
  const equity = [balance];
  let wins = 0;
  let worstRound = 0;
  for (let i = 1; i < times.length - 1; i++) {
    const t0 = times[i - 1], t1 = times[i], t2 = times[i + 1];
    const rows = [];
    for (const s of SYMBOLS) {
      const j0 = idx[s].get(t0), j1 = idx[s].get(t1), j2 = idx[s].get(t2);
      if (j0 === undefined || j1 === undefined || j2 === undefined) continue;
      const bars = barsBySymbol[s];
      const prev = bars[j0].c, entry = bars[j1].c;
      rows.push({ entry, next: bars[j2], move: entry / prev - 1 });
    }
    rows.sort((a, b) => Math.abs(b.move) - Math.abs(a.move));
    const picked = topN ? rows.slice(0, topN) : rows;
    let roundPct = 0;
    for (const row of picked) {
      let dir = row.move > 0 ? 1 : -1;
      if (fade) dir = -dir;
      const stopDist = 0.25 / leverage;
      const adverse = dir === 1 ? row.entry * (1 - stopDist) : row.entry * (1 + stopDist);
      const hit = dir === 1 ? row.next.l <= adverse : row.next.h >= adverse;
      const r = hit ? -0.25 : leverage * (dir * (row.next.c / row.entry - 1) - costFrac);
      if (r > 0) wins += 1;
      netR.push(r / 0.25);
      roundPct += 0.05 * r;
    }
    if (roundPct < worstRound) worstRound = roundPct;
    balance *= 1 + roundPct;
    equity.push(balance);
  }
  let peak = equity[0], dd = 0;
  for (const v of equity) { if (v > peak) peak = v; dd = Math.max(dd, (peak - v) / peak); }
  const verdict = factoryVerdict(netR, { trials: 1000 });
  return {
    trades: netR.length,
    winRatePct: +(100 * wins / Math.max(1, netR.length)).toFixed(1),
    meanRoundPct: +(100 * (netR.reduce((a, b) => a + b, 0) * 0.25 * 0.05) / Math.max(1, netR.length / SYMBOLS.length)).toFixed(3),
    finalBalanceFrom100: +balance.toFixed(2),
    maxDrawdownPct: +(100 * dd).toFixed(1),
    worstRoundPct: +(100 * worstRound).toFixed(2),
    tStat: verdict.tStat,
    verdict: verdict.verdict,
  };
}

console.error(`fetching ${SYMBOLS.length} coins x ${LIMIT} bars @ ${FRAME} …`);
const data = {};
for (const s of SYMBOLS) data[s] = await fetchKlines(s, FRAME);

const runs = [
  { name: `raw momentum 40x cost9 (ادعاء المنشور)`, o: { leverage: 40, costFrac: COST_9BPS } },
  { name: `raw momentum 40x cost16 (مودلنا)`, o: { leverage: 40, costFrac: COST_16BPS } },
  { name: `raw momentum 10x cost16`, o: { leverage: 10, costFrac: COST_16BPS } },
  { name: `fade the move 10x cost16`, o: { leverage: 10, costFrac: COST_16BPS, fade: true } },
  { name: `momentum top3 10x cost16`, o: { leverage: 10, costFrac: COST_16BPS, topN: 3 } },
  { name: `fade top3 10x cost16`, o: { leverage: 10, costFrac: COST_16BPS, fade: true, topN: 3 } },
];

const results = runs.map((r) => ({ run: `${FRAME} · ${r.name}`, ...replay(data, r.o) }));
console.log(JSON.stringify(results, null, 1));
console.error(results.every((r) => r.verdict === 'REJECT')
  ? 'CANARY: raw All-At-Once momentum still REJECT everywhere — the gated in-app batch layer stays justified.'
  : 'CANARY ALERT: some raw variant is not REJECT — re-read web/src/lib/allAtOnce.ts assumptions.');
