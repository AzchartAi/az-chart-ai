/**
 * Factory school presets (owner 2026-12-31).
 *
 * The Signal Factory + auto-scan emit proposals from several school systems
 * whose ids drifted across modules (`harmonics` in schoolEngine vs `harmonic`
 * in autoScan; `volume` vs `liquidity`/`manipulation`; the institutional
 * SMC modules `smt`/`powerOfThree`/`unicorn`). This module normalizes every
 * `strategyId` onto a small set of school families and defines one-tap presets
 * that allow/block whole families for BOTH the proposal list and the batch.
 *
 * Default preset is `all`, so enabling this feature changes nothing until the
 * user picks a narrower preset. Selection persists on the device.
 */

export type SchoolFamily =
  | 'gann'
  | 'elliott'
  | 'harmonic'
  | 'priceAction'
  | 'smc'
  | 'volume'
  | 'quant'
  | 'fusion'
  | 'funding'
  | 'other';

export interface FactoryPreset {
  id: string;
  ar: string;
  en: string;
  /** '*' allows every family; otherwise an explicit allow-list. */
  families: SchoolFamily[] | '*';
}

export const FACTORY_PRESETS: FactoryPreset[] = [
  { id: 'all', ar: 'الكل', en: 'All schools', families: '*' },
  {
    id: 'classic',
    ar: 'كلاسيكي',
    en: 'Classic',
    families: ['gann', 'elliott', 'harmonic', 'priceAction'],
  },
  {
    id: 'smart',
    ar: 'مؤسسي SMC',
    en: 'Smart money',
    families: ['smc', 'volume'],
  },
  {
    id: 'quant',
    ar: 'كمي',
    en: 'Quant / Fusion',
    families: ['quant', 'fusion'],
  },
  {
    id: 'funding',
    ar: 'فاندينج',
    en: 'Funding carry',
    families: ['funding'],
  },
];

const STORAGE_KEY = 'az-factory-preset-v1';
export const DEFAULT_FACTORY_PRESET = 'all';

/** Extract the raw school token from a strategyId. */
export function schoolToken(strategyId: string): string {
  const id = String(strategyId || '').toLowerCase();
  if (id.startsWith('funding:')) return 'funding';
  if (id.startsWith('school:')) return id.split(':')[1] ?? '';
  if (id.startsWith('autoscan:')) return id.split(':')[1] ?? '';
  // Defensive: some callers may pass a bare school id.
  return id.split(':')[0] ?? '';
}

/** Map any school token variant onto a canonical family. */
export function familyOfStrategy(strategyId: string): SchoolFamily {
  const token = schoolToken(strategyId);
  switch (token) {
    case 'funding':
      return 'funding';
    case 'gann':
      return 'gann';
    case 'elliott':
      return 'elliott';
    case 'harmonic':
    case 'harmonics':
      return 'harmonic';
    case 'priceaction':
    case 'price_action':
    case 'pa':
    case 'classical':
      return 'priceAction';
    case 'smc':
    case 'smt':
    case 'powerofthree':
    case 'power_of_three':
    case 'unicorn':
    case 'ict':
      return 'smc';
    case 'volume':
    case 'liquidity':
    case 'manipulation':
    case 'orderflow':
      return 'volume';
    case 'quant':
    case 'algo':
      return 'quant';
    case 'omni':
    case 'fusion':
      return 'fusion';
    default:
      return 'other';
  }
}

export function getPreset(id: string | undefined | null): FactoryPreset {
  return FACTORY_PRESETS.find((p) => p.id === id) ?? FACTORY_PRESETS[0];
}

/** Does this preset allow the proposal carrying this strategyId? */
export function presetAllows(presetId: string, strategyId: string): boolean {
  const preset = getPreset(presetId);
  if (preset.families === '*') return true;
  return preset.families.includes(familyOfStrategy(strategyId));
}

export function loadFactoryPreset(): string {
  try {
    const v = window.localStorage.getItem(STORAGE_KEY);
    return v && FACTORY_PRESETS.some((p) => p.id === v) ? v : DEFAULT_FACTORY_PRESET;
  } catch {
    return DEFAULT_FACTORY_PRESET;
  }
}

export function saveFactoryPreset(id: string): void {
  try {
    if (FACTORY_PRESETS.some((p) => p.id === id)) window.localStorage.setItem(STORAGE_KEY, id);
  } catch { /* storage optional */ }
}
