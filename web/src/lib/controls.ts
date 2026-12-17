export const CONTROL_IDS = ['gplLines','smc','fan','gann','solarTiming','indicators','sniper','profile','delta','sweep','replay','structure','orderBlocks','fvg','equal','strength','elliott','harmonic','liquidity','manipulation','aiComplete','ai','smt','powerOfThree','unicorn','divergence'] as const;
export type ControlId = typeof CONTROL_IDS[number];
export type SettingsModal = 'gpl' | 'smc' | 'gann' | 'flow' | 'advanced' | 'ai' | 'institutional' | 'indicators';
export interface SettingsTarget { modal: SettingsModal; section: string }
export const CONTROL_SETTINGS: Record<ControlId, SettingsTarget> = {
  gplLines: { modal: 'gpl', section: 'gpl-modes' },
  smc: { modal: 'smc', section: 'smc-structure' },
  gann: { modal: 'gann', section: 'gann-sq9' },
  fan: { modal: 'gann', section: 'gann-fan' },
  indicators: { modal: 'indicators', section: 'indicators' },
  solarTiming: { modal: 'gann', section: 'gann-sq9' },
  sniper: { modal: 'flow', section: 'flow-profile' },
  profile: { modal: 'flow', section: 'flow-profile' },
  delta: { modal: 'flow', section: 'flow-delta' },
  sweep: { modal: 'flow', section: 'flow-sweep' },
  replay: { modal: 'flow', section: 'flow-profile' },
  structure: { modal: 'smc', section: 'smc-structure' },
  orderBlocks: { modal: 'smc', section: 'smc-order-blocks' },
  fvg: { modal: 'smc', section: 'smc-fvg' },
  equal: { modal: 'smc', section: 'smc-equal' },
  strength: { modal: 'smc', section: 'smc-swings' },
  elliott: { modal: 'advanced', section: 'elliott-core' },
  harmonic: { modal: 'advanced', section: 'harmonic-patterns' },
  liquidity: { modal: 'advanced', section: 'liquidity-pools' },
  manipulation: { modal: 'advanced', section: 'liquidity-manipulation' },
  aiComplete: { modal: 'advanced', section: 'elliott-ai' },
  ai: { modal: 'ai', section: 'ai-setups' },
  smt: { modal: 'institutional', section: 'smt-core' },
  powerOfThree: { modal: 'institutional', section: 'amd-sessions' },
  unicorn: { modal: 'institutional', section: 'unicorn-zones' },
  divergence: { modal: 'indicators', section: 'indicators' },
};
export const CONTROL_LABELS: Record<ControlId, string> = {
  gplLines:'tool.gpl', smc:'tool.smc', gann:'settings.sq9', fan:'tool.fan', solarTiming:'tool.solar', indicators:'settings.indicators',
  sniper:'tool.sniper', profile:'tool.profile', delta:'tool.delta', sweep:'tool.sweep', replay:'tool.replay',
  structure:'pill.structure', orderBlocks:'pill.orderBlocks', fvg:'pill.fvg', equal:'pill.equal', strength:'pill.strength',
  elliott:'tool.elliott', harmonic:'tool.harmonic', liquidity:'tool.liquidity', manipulation:'tool.manipulation',
  aiComplete:'tool.aiComplete', ai:'tool.ai',
  smt:'institution.smtShort', powerOfThree:'institution.powerOfThreeShort', unicorn:'institution.unicornShort', divergence:'tool.divergence',
};
export const CONTROL_GLYPHS: Record<ControlId, string> = {
  gplLines:'🪐', smc:'📊', gann:'📐', fan:'✧', solarTiming:'☉', indicators:'∿', sniper:'🎯', profile:'📊', delta:'⚖️', sweep:'⚡', replay:'⏪',
  structure:'⌁', orderBlocks:'▣', fvg:'◇', equal:'═', strength:'⇅',
  elliott:'🌊', harmonic:'🌀', liquidity:'💧', manipulation:'🚨', aiComplete:'🤖', ai:'🧠',
  smt:'🔀', powerOfThree:'🕒', unicorn:'🦄', divergence:'⇌',
};

/** Institutional control identifiers, kept in one place for pills, hubs and the engine. */
export const INSTITUTIONAL_CONTROL_IDS: ControlId[] = ['smt', 'powerOfThree', 'unicorn'];
