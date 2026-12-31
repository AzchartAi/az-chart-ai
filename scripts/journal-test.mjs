// Outcome ledger tests (link -> settle -> override -> reset) with a tiny
// in-memory localStorage so the pure browser module runs under node.
// Run: node --experimental-strip-types scripts/journal-test.mjs
const store = new Map();
globalThis.window = {
  localStorage: {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => { store.set(k, String(v)); },
    removeItem: (k) => { store.delete(k); },
    clear: () => { store.clear(); },
  },
  dispatchEvent: () => true,
};
globalThis.CustomEvent = class CustomEvent { constructor(type, init) { this.type = type; this.detail = init?.detail; } };

const {
  recordDecision, loadJournal, linkJournalOrder, markJournalOverridden,
  settleJournalFromOrders, resetJournalOutcomes, journalStats,
} = await import('../web/src/lib/decisionJournal.ts');

const failures = [];
function check(name, cond, detail = '') {
  if (cond) console.log(`PASS ${name}`);
  else { failures.push(name); console.log(`FAIL ${name} ${detail}`); }
}
const approx = (a, b, e = 1e-6) => Math.abs(a - b) <= e;

// Reset storage for a clean run
window.localStorage.setItem('az-decision-journal-v1', '[]');

const base = {
  symbol: 'eth', frame: '1h', strategyId: 'school:gann:x', direction: 'long',
  entry: 100, sl: 95, tp1: 110, score: 78, decision: 'review', regime: 'trending',
  reasons: ['SCORE_REVIEW'], contributing: ['rsi'],
};

const a = recordDecision({ ...base, dedupeKey: 'sig-1' });
const dup = recordDecision({ ...base, dedupeKey: 'sig-1' });
check('dedupeKey prevents double rows', loadJournal().length === 1 && dup.id === a.id, String(loadJournal().length));

// link order with manual override levels
check('linkJournalOrder finds by dedupeKey and stores override',
  linkJournalOrder('sig-1', 'ord-1', { overridden: true, entry: 101, sl: 96, tp1: 110, lots: 0.05 }));

let row = loadJournal()[0];
check('linked row keeps order + overridden levels',
  row.orderId === 'ord-1' && row.overridden === true && row.entry === 101 && row.sl === 96);

// settle using order sizing: sizeMode=mult, sizeValue=5 => 0.05 lots, mult ETH=10
// risk = |101 - 96| * 0.05 * 10 = 2.5; pnl = +5 => rMultiple = 2
const orders = [{
  id: 'ord-1', symbol: 'eth', status: 'closed', pnl: 5,
  entry: 101, sl: 96, lot: 0.05, sizeMode: 'mult', sizeValue: 5,
  closedAt: 1234, closeReason: 'TP',
}];
check('settleJournalFromOrders settles closed linked order', settleJournalFromOrders(orders, () => 10) === 1);
row = loadJournal()[0];
check('settlement records status win and 2R', row.outcome?.status === 'win' && approx(row.outcome?.rMultiple ?? 0, 2), JSON.stringify(row.outcome));
check('settlement is idempotent (second call 0)', settleJournalFromOrders(orders, () => 10) === 0);

// markJournalOverridden on a later SL/TP edit
check('markJournalOverridden flags + updates levels',
  markJournalOverridden('ord-1', { sl: 97, tp1: 112 }) && loadJournal()[0].overridden === true
  && loadJournal()[0].sl === 97 && loadJournal()[0].tp1 === 112);

// another signal with closed loss, plus linked order missing from account (orphan)
recordDecision({ ...base, dedupeKey: 'sig-2', strategyId: 'school:smc:y' });
linkJournalOrder('sig-2', 'ord-2');
const orders2 = [...orders, {
  id: 'ord-2', symbol: 'eth', status: 'closed', pnl: -2.5,
  entry: 100, sl: 95, lot: 0.05, closedAt: 2000, closeReason: 'SL',
}];
check('second closed order settles as loss', settleJournalFromOrders(orders2, () => 10) === 1);
const lossRow = loadJournal().find((e) => e.orderId === 'ord-2');
check('loss computed rMultiple -1', lossRow?.outcome?.status === 'loss' && approx(lossRow?.outcome?.rMultiple ?? 0, -1), JSON.stringify(lossRow?.outcome));

// missing order must not crash or settle
recordDecision({ ...base, dedupeKey: 'sig-3' });
linkJournalOrder('sig-3', 'ord-missing');
settleJournalFromOrders(orders2, () => 10);
check('unlinked/missing order stays unsettled', !loadJournal().find((e) => e.orderId === 'ord-missing')?.outcome);

// stats
const st = journalStats(loadJournal());
check('journalStats counts decisions', st.review === 3 && st.auto === 0 && st.reject === 0, JSON.stringify(st));

// reset outcomes keeps decisions but clears links/outcomes
const cleared = resetJournalOutcomes();
check('reset clears settled + linked rows', cleared === 3, String(cleared));
const afterReset = loadJournal();
check('reset keeps decision rows but drops outcomes/links',
  afterReset.length === 3 && afterReset.every((e) => !e.outcome && !e.orderId));
check('after reset closed orders do not auto-resettle', settleJournalFromOrders(orders2, () => 10) === 0);

console.log(failures.length ? `\n${failures.length} FAILURE(S): ${failures.join(', ')}` : '\nALL JOURNAL TESTS PASS');
process.exit(failures.length ? 1 : 0);
