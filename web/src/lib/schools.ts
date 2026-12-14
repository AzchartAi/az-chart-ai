import type { StrategyLayers } from '@/components/StrategyPills';
import type { SchoolKey } from '@/lib/analytics';

/**
 * The seven independent global trading schools plus the dedicated Omni-Fusion engine.
 * This is the single source of truth for isolation, labels and palette across the app.
 */
export type SchoolId =
  | 'gann'
  | 'smc'
  | 'elliott'
  | 'harmonics'
  | 'priceAction'
  | 'quant'
  | 'volume'
  | 'omni';

export interface SchoolDef {
  id: SchoolId;
  label: string;
  short: string;
  icon: string;
  color: string;
  key: SchoolKey;
  i18nKey: string;
  descKey: string;
}

export const SCHOOLS: SchoolDef[] = [
  { id: 'gann', label: 'Gann & Astro', short: 'GAN', icon: '✦', color: '#F5C542', key: 'Gann/Astro', i18nKey: 'school.gann.title', descKey: 'school.gann.desc' },
  { id: 'smc', label: 'Smart Money Concepts', short: 'SMC', icon: '⌁', color: '#60A5FA', key: 'SMC', i18nKey: 'school.smc.title', descKey: 'school.smc.desc' },
  { id: 'elliott', label: 'Elliott Waves', short: 'ELT', icon: '≈', color: '#A78BFA', key: 'Elliott', i18nKey: 'school.elliott.title', descKey: 'school.elliott.desc' },
  { id: 'harmonics', label: 'Harmonic Patterns', short: 'HRM', icon: '◇', color: '#F472B6', key: 'Harmonics', i18nKey: 'school.harmonic.title', descKey: 'school.harmonic.desc' },
  { id: 'priceAction', label: 'Classical & Price Action', short: 'PA', icon: '⌇', color: '#34D399', key: 'Price Action', i18nKey: 'school.priceAction.title', descKey: 'school.priceAction.desc' },
  { id: 'quant', label: 'Quantitative & Algorithmic', short: 'QNT', icon: '∑', color: '#22D3EE', key: 'Quant / Algo', i18nKey: 'school.quant.title', descKey: 'school.quant.desc' },
  { id: 'volume', label: 'Volume & Order Flow', short: 'VOL', icon: '▥', color: '#FB923C', key: 'Volume Profile', i18nKey: 'school.volume.title', descKey: 'school.volume.desc' },
  { id: 'omni', label: 'AI Fusion · All 7 Schools', short: 'OMNI', icon: '✧', color: '#F5D061', key: 'Omni Fusion', i18nKey: 'school.omni.title', descKey: 'school.omni.desc' },
];

export const SCHOOL_IDS = SCHOOLS.map((school) => school.id);

/** Sixteen sub-schools grouped into seven master families (the harmonic forms are chips inside one family). */
export interface SubSchoolDef {
  id: string;
  label: string;
  family: SchoolId;
}

export interface SchoolFamilyDef {
  id: SchoolId;
  label: string;
  subSchools: SubSchoolDef[];
  patterns?: string[];
}

const sub = (id: string, label: string, family: SchoolId): SubSchoolDef => ({ id, label, family });

export const SCHOOL_FAMILIES: SchoolFamilyDef[] = [
  {
    id: 'gann', label: 'Gann, Astrology & Cycles',
    subSchools: [
      sub('gann-angles', 'Gann Angles & Square of 9', 'gann'),
      sub('astrology', 'Financial Astrology & Moon Cycles', 'gann'),
      sub('hurst', 'Hurst Time Cycles', 'gann'),
    ],
  },
  {
    id: 'smc', label: 'Smart Money, Wyckoff & Supply/Demand',
    subSchools: [
      sub('ict', 'ICT / SMC · OB · FVG · BOS / CHoCH', 'smc'),
      sub('wyckoff', 'Wyckoff · Spring / UTAD', 'smc'),
      sub('seiden', 'Sam Seiden Supply & Demand', 'smc'),
    ],
  },
  {
    id: 'elliott', label: 'Elliott & NEoWave',
    subSchools: [
      sub('elliott-classic', 'Classical Elliott 1-2-3-4-5 / A-B-C', 'elliott'),
      sub('neowave', 'Glenn Neely NEoWave Rules', 'elliott'),
    ],
  },
  {
    id: 'harmonics', label: 'Harmonic Patterns',
    patterns: ['Gartley', 'Butterfly', 'Bat', 'Crab', 'Cypher', 'Shark', 'AB=CD'],
    subSchools: [sub('harmonics-all', 'Harmonic PRZ Patterns', 'harmonics')],
  },
  {
    id: 'volume', label: 'Volume, Market Profile & Order Flow',
    subSchools: [
      sub('market-profile', 'Market Profile · POC / VAH / VAL', 'volume'),
      sub('heatmap', 'Order Flow & Liquidation Heatmap', 'volume'),
    ],
  },
  {
    id: 'priceAction', label: 'Price Action, Classical & Dow',
    subSchools: [
      sub('candlesticks', 'Japanese Candlestick Price Action', 'priceAction'),
      sub('classical', 'H&S · Triangles · Channels', 'priceAction'),
      sub('dow', 'Dow Theory Market Phases', 'priceAction'),
    ],
  },
  {
    id: 'quant', label: 'Quant, Algo & Intermarket',
    subSchools: [
      sub('mean-reversion', 'Mean Reversion & Standard Deviation', 'quant'),
      sub('intermarket', 'DXY · Gold · Yields · Crypto Correlation', 'quant'),
    ],
  },
];

export const SUB_SCHOOL_COUNT = SCHOOL_FAMILIES.reduce((sum, family) => sum + family.subSchools.length, 0);

export function schoolById(id: SchoolId | string | undefined): SchoolDef {
  return SCHOOLS.find((school) => school.id === id) ?? SCHOOLS[SCHOOLS.length - 1];
}

const NONE: StrategyLayers = {
  gpl: false, structure: false, orderBlocks: false, fvg: false, equal: false, strength: false,
  elliott: false, harmonic: false, liquidity: false, manipulation: false,
  smt: false, powerOfThree: false, unicorn: false,
};

const ALL: StrategyLayers = { ...NONE, ...Object.fromEntries(Object.keys(NONE).map((key) => [key, true])) } as StrategyLayers;

/**
 * Strict isolation: every overlay belonging to another school is switched off.
 * Omni is the only mode that enables every layer at once.
 */
export function isolationLayers(id: SchoolId): StrategyLayers {
  switch (id) {
    case 'gann':
      return { ...NONE, gpl: true };
    case 'smc':
      // SMC atom only: structure + zones. Liquidity/manipulation/institutional
      // are separate toggles (Volume atom / Institutional group) — selecting
      // SMC must not flood the chart with pool lines.
      return { ...NONE, structure: true, orderBlocks: true, fvg: true, equal: true, strength: true };
    case 'elliott':
      return { ...NONE, elliott: true };
    case 'harmonics':
      return { ...NONE, harmonic: true };
    case 'priceAction':
      return { ...NONE, structure: true, equal: true, strength: true };
    case 'quant':
      return { ...NONE, strength: true };
    case 'volume':
      return { ...NONE, liquidity: true };
    case 'omni':
    default:
      return { ...ALL };
  }
}

/** Order-flow / quant overlays are only visible in their own school or in Omni. */
export function isolationFlow(id: SchoolId): {
  profile: boolean;
  delta: boolean;
  sniper: boolean;
  replay: boolean;
} {
  // Sniper button removed by owner decision: school presets never enable it.
  if (id === 'volume' || id === 'omni') return { profile: true, delta: true, sniper: false, replay: false };
  return { profile: false, delta: false, sniper: false, replay: false };
}

export function isolationInstitutional(id: SchoolId): boolean {
  return id === 'smc' || id === 'omni';
}

/** Union of every overlay owned by the selected schools (empty = nothing drawn). */
export function unionLayers(ids: SchoolId[]): StrategyLayers {
  const out: StrategyLayers = { ...NONE };
  for (const id of ids) {
    const layers = isolationLayers(id);
    (Object.keys(out) as (keyof StrategyLayers)[]).forEach((key) => {
      out[key] = out[key] || layers[key];
    });
  }
  return out;
}

export function unionFlow(ids: SchoolId[]): {
  profile: boolean;
  delta: boolean;
  sniper: boolean;
  replay: boolean;
} {
  const out = { profile: false, delta: false, sniper: false, replay: false };
  for (const id of ids) {
    const flow = isolationFlow(id);
    out.profile = out.profile || flow.profile;
    out.delta = out.delta || flow.delta;
    out.sniper = out.sniper || flow.sniper;
    out.replay = out.replay || flow.replay;
  }
  return out;
}

export function unionInstitutional(ids: SchoolId[]): boolean {
  return ids.some((id) => isolationInstitutional(id));
}

export function toAnalyticsKey(id: SchoolId): SchoolKey {
  return schoolById(id).key;
}
