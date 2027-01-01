// Bot cockpit state-machine tests (pure).
// Run: node --experimental-strip-types scripts/cockpit-test.mjs
import { deriveCockpitState, canTransition } from '../web/src/lib/botCockpit.ts';

const failures = [];
function check(name, cond, detail = '') {
  if (cond) console.log(`PASS ${name}`);
  else { failures.push(name); console.log(`FAIL ${name} ${detail}`); }
}

const base = {
  mode: 'manual', liveState: 'ok', scanning: false, cooldown: false,
  activeBatchOrders: 0, activeFactoryOrders: 0, proposalCount: 0, qualification: null,
};

check('off mode derives off with no auto arm', deriveCockpitState({ ...base, mode: 'off' }).state === 'off');
check('off mode still surfaces manual proposals for one-off approval',
  deriveCockpitState({ ...base, mode: 'off', proposalCount: 2 }).state === 'manual_review');
check('dead feed outranks scanning/mode', deriveCockpitState({ ...base, mode: 'auto', scanning: true, liveState: 'error' }).state === 'data_error');
check('scanning outranks normal manual state', deriveCockpitState({ ...base, scanning: true }).state === 'scanning');
check('cooldown outranks batch/auto', deriveCockpitState({ ...base, mode: 'auto', cooldown: true, activeBatchOrders: 2, qualification: 'PASS' }).state === 'cooldown');
check('open batch outranks auto running', deriveCockpitState({ ...base, mode: 'auto', activeBatchOrders: 3, qualification: 'PASS' }).state === 'batch_open');
check('auto + PASS + live => auto_running and armed', (() => {
  const s = deriveCockpitState({ ...base, mode: 'auto', qualification: 'PASS' });
  return s.state === 'auto_running' && s.autoArmed === true;
})());
check('auto without PASS => warming and not armed', (() => {
  const s = deriveCockpitState({ ...base, mode: 'auto', qualification: 'PAPER' });
  return s.state === 'auto_warming' && s.autoArmed === false;
})());
check('manual with proposals => review + needsApproval', (() => {
  const s = deriveCockpitState({ ...base, proposalCount: 4 });
  return s.state === 'manual_review' && s.needsApproval === true;
})());
check('manual with active orders => running', deriveCockpitState({ ...base, activeFactoryOrders: 2 }).state === 'manual_running');
check('manual idle => ready', deriveCockpitState(base).state === 'idle_manual');
check('partial live still does not claim data_error', deriveCockpitState({ ...base, liveState: 'partial' }).state === 'idle_manual');

check('transition: scan can finish', canTransition('scanning', 'FINISH_SCAN') === true);
check('transition: off cannot turn off again', canTransition('off', 'TURN_OFF') === false);
check('transition: batch settles only from batch_open', canTransition('batch_open', 'BATCH_SETTLED') === true
  && canTransition('auto_running', 'BATCH_SETTLED') === false);
check('transition: cooldown can clear', canTransition('cooldown', 'COOLDOWN_OFF') === true);
check('transition: data error can recover', canTransition('data_error', 'DATA_OK') === true);

console.log(failures.length ? `\n${failures.length} FAILURE(S): ${failures.join(', ')}` : '\nALL COCKPIT TESTS PASS');
process.exit(failures.length ? 1 : 0);
