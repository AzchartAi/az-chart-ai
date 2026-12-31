// Factory school-preset classifier + allowlist tests.
// Run: node --experimental-strip-types scripts/preset-test.mjs
import {
  FACTORY_PRESETS, familyOfStrategy, presetAllows, schoolToken, getPreset,
} from '../web/src/lib/factoryPresets.ts';

const failures = [];
function check(name, cond, detail = '') {
  if (cond) console.log(`PASS ${name}`);
  else { failures.push(name); console.log(`FAIL ${name} ${detail}`); }
}

check('five presets defined, default all', FACTORY_PRESETS.length === 5 && getPreset('all').id === 'all');

// token extraction across the three strategyId shapes
check('school: token', schoolToken('school:quant:mean-reversion') === 'quant');
check('autoscan: token', schoolToken('autoscan:gann') === 'gann');
check('funding: token', schoolToken('funding:btc') === 'funding');

// family normalization across naming drift
check('harmonics engine -> harmonic family', familyOfStrategy('school:harmonics:Gartley') === 'harmonic');
check('harmonic autoscan -> harmonic family', familyOfStrategy('autoscan:harmonic') === 'harmonic');
check('liquidity module -> volume family', familyOfStrategy('autoscan:liquidity') === 'volume');
check('manipulation module -> volume family', familyOfStrategy('autoscan:manipulation') === 'volume');
check('smt institutional -> smc family', familyOfStrategy('autoscan:smt') === 'smc');
check('powerOfThree -> smc family', familyOfStrategy('autoscan:powerOfThree') === 'smc');
check('unicorn -> smc family', familyOfStrategy('autoscan:unicorn') === 'smc');
check('omni -> fusion family', familyOfStrategy('school:omni:x') === 'fusion');
check('fusion autoscan -> fusion family', familyOfStrategy('autoscan:fusion') === 'fusion');
check('funding family', familyOfStrategy('funding:eth') === 'funding');
check('unknown -> other', familyOfStrategy('weird:thing') === 'other');

// allowlists
check('all allows everything', presetAllows('all', 'school:gann:x') && presetAllows('all', 'funding:btc'));
check('classic allows gann blocks smc',
  presetAllows('classic', 'school:gann:x') && !presetAllows('classic', 'school:smc:x'));
check('classic allows harmonic + priceAction + elliott',
  presetAllows('classic', 'autoscan:harmonic')
  && presetAllows('classic', 'school:priceAction:x')
  && presetAllows('classic', 'school:elliott:x'));
check('smart allows smc + volume modules, blocks gann',
  presetAllows('smart', 'autoscan:smt')
  && presetAllows('smart', 'autoscan:liquidity')
  && !presetAllows('smart', 'school:gann:x'));
check('quant allows quant + fusion, blocks funding',
  presetAllows('quant', 'school:quant:x')
  && presetAllows('quant', 'autoscan:fusion')
  && !presetAllows('quant', 'funding:btc'));
check('funding preset only funding',
  presetAllows('funding', 'funding:sol') && !presetAllows('funding', 'school:quant:x'));
check('unknown preset falls back to all', presetAllows('nope', 'school:gann:x'));

console.log(failures.length ? `\n${failures.length} FAILURE(S): ${failures.join(', ')}` : '\nALL PRESET TESTS PASS');
process.exit(failures.length ? 1 : 0);
