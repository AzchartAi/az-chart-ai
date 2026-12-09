export type PlanetName =
  | 'Sun' | 'Earth' | 'Mercury' | 'Venus' | 'Mars' | 'Jupiter'
  | 'Saturn' | 'Uranus' | 'Neptune' | 'Pluto' | 'Moon';

export type AspectName = 'Conjunction' | 'Sextile' | 'Square' | 'Trine' | 'Opposition';
export type CoordSystem = 'geo' | 'helio';
export type Direction = 'forward' | 'mirror' | 'average';
export type LineStyle = 'solid' | 'dashed' | 'dotted';
export type UnitPreset = '0.1' | '1' | '10' | '100' | '1000' | 'auto' | 'custom';

export interface Bar { t: string; ts: number; o: number; h: number; l: number; c: number; v: number }
export interface PlanetValue { name: PlanetName; longitude: number }
export interface AspectLine {
  id: string;
  name: string;
  price: number;
  color: string;
  planet: PlanetName;
  aspect: AspectName;
  angle: number;
  cycles: number;
  raw: number;
  priority: number;
  longitude: number;       // norm360(longitude before aspect offset)
  retrograde: boolean;     // UI can render an "R:" prefix when true
  coord: CoordSystem;
  direction: Direction;
  modeKey: GplModeKey;
  cycleSpan: number;
}

export const PLANETS: PlanetName[] = [
  'Sun', 'Earth', 'Mercury', 'Venus', 'Mars', 'Jupiter',
  'Saturn', 'Uranus', 'Neptune', 'Pluto', 'Moon',
];

export const COLORS: Record<PlanetName, string> = {
  Sun: '#ffd166', Earth: '#34d399', Mercury: '#cbd5e1', Venus: '#a78bfa',
  Mars: '#ef5350', Jupiter: '#f59e0b', Saturn: '#38bdf8', Uranus: '#67e8f9',
  Neptune: '#818cf8', Pluto: '#fb7185', Moon: '#e2e8f0',
};

export const ASPECTS: { name: AspectName; short: string; deg: number; color: string; glyph: string }[] = [
  { name: 'Conjunction', short: 'Conj', deg: 0, color: '#f0b930', glyph: '☌' },
  { name: 'Sextile', short: 'Sex', deg: 60, color: '#6ea8fe', glyph: '⚹' },
  { name: 'Square', short: 'Sq', deg: 90, color: '#f87171', glyph: '□' },
  { name: 'Trine', short: 'Tri', deg: 120, color: '#34d399', glyph: '△' },
  { name: 'Opposition', short: 'Opp', deg: 180, color: '#a78bfa', glyph: '☍' },
];

export type PlanetAspectKey = string;
export const pairKey = (planet: PlanetName, aspect: AspectName): PlanetAspectKey => `${planet}|${aspect}`;

export const TEMPLATES = [
  { id: 'conj-fwd', label: 'Conj Fwd', aspects: ['Conjunction'], direction: 'forward', coord: 'geo' },
  { id: 'conj-rev', label: 'Conj Rev', aspects: ['Conjunction'], direction: 'mirror', coord: 'geo' },
  { id: 'square-fwd', label: 'Square Fwd', aspects: ['Square'], direction: 'forward', coord: 'geo' },
  { id: 'square-rev', label: 'Square Rev', aspects: ['Square'], direction: 'mirror', coord: 'geo' },
  { id: 'trine-fwd', label: 'Trine Fwd', aspects: ['Trine'], direction: 'forward', coord: 'geo' },
  { id: 'trine-rev', label: 'Trine Rev', aspects: ['Trine'], direction: 'mirror', coord: 'geo' },
  { id: 'helio-f+r', label: 'Helio F+R', aspects: ['Conjunction', 'Square', 'Trine'], direction: 'forward', coord: 'helio' },
] as const;

export function effectiveAspects(cfg: GplConfig): AspectName[] {
  if (cfg.template === 'conj-only') return ['Conjunction'];
  if (cfg.template === 'clear') return [];
  if (cfg.template === 'full-map' || cfg.template === 'select-all' || cfg.template === 'custom') return cfg.aspects;
  const found = TEMPLATES.find((x) => x.id === cfg.template);
  return found ? [...found.aspects] as AspectName[] : cfg.aspects;
}

export const norm360 = (v: number) => ((v % 360) + 360) % 360;
export const norm180 = (v: number) => { let d = v; while (d > 180) d -= 360; while (d < -180) d += 360; return d; };

export const cycleSpan = (unit: number) => 360 * unit;
export const activeCycle = (price: number, unit: number) => {
  const span = cycleSpan(unit);
  return span > 0 ? Math.floor(price / span) : 0;
};
export const anchorPrice = (longitude: number, unit: number, cycle: number) =>
  norm360(longitude) * unit + cycle * cycleSpan(unit);
export function autoUnitForPrice(price: number): number {
  if (price >= 10000) return 100;
  if (price >= 1000) return 10;
  if (price >= 100) return 1;
  if (price >= 10) return 0.1;
  return 0.01;
}

export function circularAverage(a: number, b: number) {
  const rad = (Math.PI / 180);
  const x = Math.cos(a * rad) + Math.cos(b * rad);
  const y = Math.sin(a * rad) + Math.sin(b * rad);
  return norm360(Math.atan2(y, x) / rad);
}

export type Ephemeris = Record<string, { geo: Record<string, number>; helio: Record<string, number> }>;

function dateOnly(t: string) { return String(t).slice(0, 10); }
function addDays(date: string, days: number) {
  return new Date(Date.parse(date + 'T00:00:00Z') + days * 86400000).toISOString().slice(0, 10);
}

export function longitudeAt(
  ephemeris: Ephemeris,
  time: string,
  planet: PlanetName,
  coord: CoordSystem,
  direction: Direction,
): number | null {
  const day = dateOnly(time);
  const rec = ephemeris[day];
  if (!rec) return null;
  const geo = rec.geo?.[planet];
  const helio = rec.helio?.[planet];
  if (coord === 'geo' && geo == null) return null;
  if (coord === 'helio' && helio == null) return null;
  if (direction === 'average') {
    if (geo == null || helio == null) return coord === 'geo' ? geo : helio;
    return circularAverage(geo, helio);
  }
  const base = coord === 'geo' ? geo : helio;
  return direction === 'mirror' ? norm360(-base) : base;
}

export function retrogradeAt(
  ephemeris: Ephemeris,
  time: string,
  planet: PlanetName,
  coord: CoordSystem,
  direction: Direction,
): boolean {
  try {
    const day = dateOnly(time);
    const current = longitudeAt(ephemeris, day, planet, coord, direction);
    const previous = longitudeAt(ephemeris, addDays(day, -1), planet, coord, direction);
    if (current == null || previous == null) return false;
    if (!Number.isFinite(current) || !Number.isFinite(previous)) return false;
    return norm180(current - previous) < 0;
  } catch {
    return false;
  }
}

export function planetValues(
  ephemeris: Ephemeris,
  time: string,
  planets: PlanetName[],
  coord: CoordSystem,
  direction: Direction,
): PlanetValue[] {
  const out: PlanetValue[] = [];
  for (const name of planets) {
    const longitude = longitudeAt(ephemeris, time, name, coord, direction);
    if (longitude != null) out.push({ name, longitude });
  }
  return out;
}

export interface GplConfig {
  planets: PlanetName[];
  aspects: AspectName[];
  activePairs: PlanetAspectKey[];
  coord: CoordSystem;   // retained for backward compatibility; no longer drives line generation
  direction: Direction; // retained for backward compatibility; no longer drives line generation
  modes: GplModes;
  visibleCycles: number;
  lineStyle: LineStyle;
  thickness: number;
  projectionYears: number;
  template: string;
  showPlanetLines: boolean;
  allHistory: boolean;
  unitPreset: UnitPreset;
  customUnit: number;
  smartNearby: boolean;
}

export interface GplModes {
  geoForward: boolean;
  geoMirror: boolean;
  helioForward: boolean;
  helioMirror: boolean;
}

export const DEFAULT_GPL_MODES: GplModes = {
  geoForward: true,
  geoMirror: false,
  helioForward: false,
  helioMirror: false,
};

export type GplModeKey = keyof GplModes;
export const GPL_MODE_KEYS: GplModeKey[] = ['geoForward', 'geoMirror', 'helioForward', 'helioMirror'];

const GPL_MODE_MAP: Record<GplModeKey, { coord: CoordSystem; direction: Direction }> = {
  geoForward: { coord: 'geo', direction: 'forward' },
  geoMirror: { coord: 'geo', direction: 'mirror' },
  helioForward: { coord: 'helio', direction: 'forward' },
  helioMirror: { coord: 'helio', direction: 'mirror' },
};

export function activeGplModes(cfg: GplConfig): { key: GplModeKey; coord: CoordSystem; direction: Direction }[] {
  const modes = cfg.modes ?? DEFAULT_GPL_MODES;
  return GPL_MODE_KEYS
    .filter((key) => modes[key] === true)
    .map((key) => ({ key, ...GPL_MODE_MAP[key] }));
}

export const DEFAULT_GPL: GplConfig = {
  planets: ['Sun', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn'],
  aspects: ['Conjunction'],
  activePairs: ['Sun', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn'].map((p) => pairKey(p as PlanetName, 'Conjunction')),
  coord: 'geo',
  direction: 'forward',
  modes: { ...DEFAULT_GPL_MODES },
  visibleCycles: 1,
  lineStyle: 'dashed',
  thickness: 2,
  projectionYears: 1,
  template: 'conj-fwd',
  showPlanetLines: false,
  allHistory: false,
  unitPreset: 'auto',
  customUnit: 100,
  smartNearby: false,
};

export function migrateGplConfig(raw: Partial<GplConfig>): GplConfig {
  const merged = { ...DEFAULT_GPL, ...raw } as GplConfig;
  const storedPairs = (raw as Partial<GplConfig> & { activePairs?: unknown }).activePairs;
  const activePairs = Array.isArray(storedPairs)
    ? storedPairs as PlanetAspectKey[]
    : merged.planets.flatMap((planet) => merged.aspects.map((aspect) => pairKey(planet, aspect)));
  const storedModes = (raw as Partial<GplConfig> & { modes?: unknown }).modes;
  const modesRecord = storedModes && typeof storedModes === 'object' && !Array.isArray(storedModes)
    ? storedModes as Partial<GplModes>
    : null;
  const modes = { ...DEFAULT_GPL_MODES };
  for (const key of GPL_MODE_KEYS) {
    const value = modesRecord?.[key];
    if (typeof value === 'boolean') modes[key] = value;
  }
  return {
    ...merged,
    // Planet horizontal lines are opt-in: default off for new installs, but a
    // user's explicit toggle (stored boolean) persists across reloads.
    showPlanetLines: typeof raw.showPlanetLines === 'boolean' ? raw.showPlanetLines : DEFAULT_GPL.showPlanetLines,
    modes,
    activePairs,
    smartNearby: typeof raw.smartNearby === 'boolean' ? raw.smartNearby : DEFAULT_GPL.smartNearby,
  };
}

export function effectiveUnit(cfg: GplConfig, metaUnit: number, livePrice?: number) {
  if (cfg.unitPreset === 'auto') return livePrice != null ? autoUnitForPrice(livePrice) : metaUnit || 10;
  if (cfg.unitPreset === 'custom') return cfg.customUnit > 0 ? cfg.customUnit : metaUnit || 10;
  const value = Number(cfg.unitPreset);
  return Number.isFinite(value) && value > 0 ? value : metaUnit || 10;
}

export function buildAspectLines(opts: {
  ephemeris: Ephemeris;
  time: string;
  unit: number;
  cfg: GplConfig;
  price: number;
}): AspectLine[] {
  const { ephemeris, time, unit, cfg, price } = opts;
  const modes = activeGplModes(cfg);
  if (!modes.length) return [];
  const selectedPairs = new Set(cfg.activePairs ?? []);
  const span = cycleSpan(unit);
  const active = activeCycle(price, unit);
  const k = Math.max(0, Math.floor(cfg.visibleCycles));
  const out: AspectLine[] = [];
  const seen = new Set<string>();
  for (const mode of modes) {
    const values = planetValues(ephemeris, time, cfg.planets, mode.coord, mode.direction);
    for (const v of values) {
      const retro = retrogradeAt(ephemeris, time, v.name, mode.coord, mode.direction);
      for (const aspect of ASPECTS) {
        if (!selectedPairs.has(pairKey(v.name, aspect.name))) continue;
        const raw = v.longitude + aspect.deg;
        const point = norm360(raw);
        for (let cycle = active - k; cycle <= active + k; cycle++) {
          if (cycle === 0 && !(k >= 2 && cfg.allHistory)) continue;
          if (cycle < 0) continue;
          const linePrice = anchorPrice(point, unit, cycle);
          if (linePrice <= 0 || Math.abs(linePrice - price) > span * (k + 0.5)) continue;
          if (cfg.smartNearby === true && Math.abs(linePrice - price) > Math.abs(price) * 0.1) continue;
          const id = `${v.name}-${aspect.name}-${mode.key}-${cycle}`;
          if (seen.has(id)) continue;
          seen.add(id);
          out.push({
            id,
            name: k > 0 ? `${v.name} ${aspect.short} C${cycle}` : `${v.name} ${aspect.short}`,
            price: linePrice,
            color: aspect.color,
            planet: v.name,
            aspect: aspect.name,
            angle: aspect.deg,
            cycles: cycle,
            raw,
            priority: aspect.name === 'Conjunction' ? 6 : aspect.name === 'Square' ? 5 : 4,
            longitude: norm360(v.longitude),
            retrograde: retro,
            coord: mode.coord,
            direction: mode.direction,
            modeKey: mode.key,
            cycleSpan: span,
          });
        }
      }
    }
  }
  return out.sort((a, b) => b.priority - a.priority || a.price - b.price);
}

export function planetLinePrice(ephemeris: Ephemeris, time: string, planet: PlanetName, cfg: GplConfig, unit: number) {
  const lon = longitudeAt(ephemeris, time, planet, cfg.coord, cfg.direction);
  return lon == null ? null : lon * unit;
}
