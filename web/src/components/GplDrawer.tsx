'use client';

import type { AspectName, GplConfig, LineStyle, PlanetName, UnitPreset } from '@/lib/gann';
import { ASPECTS, GPL_MODE_KEYS, PLANETS, pairKey, type PlanetAspectKey } from '@/lib/gann';
import SettingsDrawer, { Group, Pill } from './SettingsDrawer';

type Translator = (key: string) => string;

interface Props {
  open: boolean;
  onClose: () => void;
  onBack?: () => void;
  cfg: GplConfig;
  unit: number;
  onChange: (next: GplConfig) => void;
  t: Translator;
  focus?: { section: string; seq: number };
}

const STYLES: LineStyle[] = ['solid', 'dashed', 'dotted'];
const UNITS: { value: UnitPreset; label: string }[] = [
  { value: '0.1', label: '0.10' },
  { value: '1', label: '1' },
  { value: '10', label: '10' },
  { value: '100', label: '100' },
  { value: '1000', label: '1000' },
  { value: 'auto', label: 'Auto' },
];
const ACTIVE_BUTTON_STYLE = 'flex min-h-9 min-w-9 w-full items-center justify-between rounded-lg border border-blue bg-blue/10 px-3 py-2 text-[11px] text-blue';
const INACTIVE_BUTTON_STYLE = 'flex min-h-9 min-w-9 w-full items-center justify-between rounded-lg border border-line px-3 py-2 text-[11px] text-slate-400';

export default function GplDrawer({ open, onClose, onBack, cfg, unit, onChange, t, focus }: Props) {
  const patch = (p: Partial<GplConfig>) => onChange({ ...cfg, ...p });
  const commitPairs = (pairs: PlanetAspectKey[], template = 'custom') => {
    const unique = [...new Set(pairs)];
    const planets = PLANETS.filter((planet) => unique.some((key) => key.startsWith(`${planet}|`)));
    const aspects = ASPECTS.map((a) => a.name).filter((aspect) => unique.some((key) => key.endsWith(`|${aspect}`)));
    patch({ activePairs: unique, planets, aspects, template });
  };
  const togglePair = (planet: PlanetName, aspect: AspectName) => {
    const key = pairKey(planet, aspect);
    commitPairs(cfg.activePairs.includes(key) ? cfg.activePairs.filter((x) => x !== key) : [...cfg.activePairs, key]);
  };
  const togglePlanet = (planet: PlanetName) => {
    const keys = ASPECTS.map((a) => pairKey(planet, a.name));
    const allOn = keys.every((key) => cfg.activePairs.includes(key));
    commitPairs(allOn ? cfg.activePairs.filter((key) => !keys.includes(key)) : [...cfg.activePairs, ...keys]);
  };
  const toggleAspect = (aspect: AspectName) => {
    const keys = PLANETS.map((planet) => pairKey(planet, aspect));
    const allOn = keys.every((key) => cfg.activePairs.includes(key));
    commitPairs(allOn ? cfg.activePairs.filter((key) => !keys.includes(key)) : [...cfg.activePairs, ...keys]);
  };

  return (
    <SettingsDrawer open={open} onClose={onClose} onBack={onBack} title={t('settings.title')} subtitle={`${t('settings.gpl')} · ${t('gann')}`} t={t} focusSection={focus?.section} focusSeq={focus?.seq}>
      <button
        type="button"
        data-gpl-pro-preset="true"
        onClick={() => patch({
          visibleCycles: 1,
          thickness: 2,
          lineStyle: 'dashed',
          allHistory: false,
          showPlanetLines: true,
          template: 'conj-fwd',
          modes: { geoForward: true, geoMirror: false, helioForward: false, helioMirror: false },
        })}
        className="mb-3 min-h-11 w-full rounded-xl border border-gold/60 bg-gold/10 px-3 text-[11px] font-bold text-gold"
      >
        ✦ {t('gpl.proPreset')}
      </button>
      <div data-section="gpl-matrix">
        <h3 className="mb-2 text-[11px] font-bold text-slate-300">{t('settings.planets')} × {t('settings.aspects')}</h3>
        <div className="overflow-x-auto rounded-xl border border-line" dir="ltr">
          <table className="w-full min-w-[430px] border-collapse text-[11px]">
            <thead>
              <tr className="bg-card text-slate-400">
                <th className="sticky right-0 z-10 bg-card px-2 py-2 text-right">{t('settings.planets')}</th>
                {ASPECTS.map((a) => (
                  <th key={a.name} className="px-1 py-2 text-center" title={`${t(`aspect.${a.name}`)} ${a.deg}°`} translate="no">
                    <button
                      onClick={() => toggleAspect(a.name)}
                      aria-label={`All ${t(`aspect.${a.name}`)}`}
                      aria-pressed={PLANETS.every((planet) => cfg.activePairs.includes(pairKey(planet, a.name)))}
                      className={`rounded px-1 py-0.5 ${PLANETS.every((planet) => cfg.activePairs.includes(pairKey(planet, a.name))) ? 'bg-gold/20 text-gold' : 'text-slate-400 hover:text-gold'}`}
                    >
                      <span style={{ color: a.color }} className="text-sm">{a.glyph}</span>
                      <span className="mr-1 text-[8px] text-slate-500">{a.deg}°</span>
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {PLANETS.map((planet) => (
                <tr key={planet} className="border-t border-line/70 hover:bg-white/[.02]">
                  <td className="sticky right-0 z-10 bg-panel px-2 py-1.5 text-right" translate="no">
                    <button onClick={() => togglePlanet(planet)} aria-label={`All ${planet}`} aria-pressed={ASPECTS.every((a) => cfg.activePairs.includes(pairKey(planet, a.name)))} className={`rounded px-2 py-1 ${ASPECTS.every((a) => cfg.activePairs.includes(pairKey(planet, a.name))) ? 'bg-gold/20 text-gold' : 'text-slate-500'}`}>
                      {planet}
                      <span className="mr-1 text-[9px] text-slate-500">{t(`planet.${planet}`)}</span>
                    </button>
                  </td>
                  {ASPECTS.map((a) => {
                    const on = cfg.activePairs.includes(pairKey(planet, a.name));
                    return (
                      <td key={a.name} className="px-1 py-1.5 text-center">
                        <button
                          aria-label={`${planet} ${t(`aspect.${a.name}`)}`}
                          aria-pressed={on}
                          onClick={() => togglePair(planet, a.name)}
                          className={`h-7 w-7 rounded-md border text-xs transition ${on ? 'border-transparent text-ink' : 'border-line text-slate-600 hover:border-slate-500'}`}
                          style={on ? { backgroundColor: a.color } : undefined}
                          translate="no"
                        >{a.glyph}</button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-2 grid grid-cols-3 gap-2">
          <button className="rounded-lg border border-line py-1.5 text-[10px] hover:border-gold" onClick={() => commitPairs(PLANETS.map((planet) => pairKey(planet, 'Conjunction')), 'conj-only')}>{t('settings.conjOnly')}</button>
          <button className="rounded-lg border border-line py-1.5 text-[10px] hover:border-gold" onClick={() => commitPairs(PLANETS.flatMap((planet) => ASPECTS.map((a) => pairKey(planet, a.name))), 'select-all')}>{t('settings.selectAll')}</button>
          <button className="rounded-lg border border-line py-1.5 text-[10px] hover:border-gold" onClick={() => commitPairs([], 'clear')}>{t('settings.clear')}</button>
        </div>
      </div>

      <Group title={t('settings.modes')} dataKey="gpl-modes" section="gpl-modes">
        <div className="grid grid-cols-2 gap-2">
          {GPL_MODE_KEYS.map((key) => (
            <button
              key={key}
              type="button"
              aria-pressed={cfg.modes[key]}
              onClick={() => onChange({ ...cfg, modes: { ...cfg.modes, [key]: !cfg.modes[key] }, template: 'custom' })}
              className={cfg.modes[key] ? ACTIVE_BUTTON_STYLE : INACTIVE_BUTTON_STYLE}
            >
              {t(`mode.${key}`)} <span>{cfg.modes[key] ? t('common.on') : t('common.off')}</span>
            </button>
          ))}
        </div>
      </Group>

      <Group title={t('settings.unit')} dataKey="unit" section="gpl-unit">
        <div className="flex flex-wrap gap-2" dir="ltr">
          {UNITS.map((u) => (
            <Pill key={u.value} active={cfg.unitPreset === u.value} onClick={() => patch({ unitPreset: u.value })}>{u.label}</Pill>
          ))}
          <Pill active={cfg.unitPreset === 'custom'} onClick={() => patch({ unitPreset: 'custom' })}>{t('settings.customUnit')}</Pill>
        </div>
        {cfg.unitPreset === 'custom' && (
          <input
            aria-label={t('settings.customUnit')}
            type="number"
            min="0.01"
            step="0.01"
            value={cfg.customUnit}
            onChange={(e) => patch({ customUnit: Number(e.target.value) || 1 })}
            className="mt-2 w-full rounded-lg border border-line bg-card px-3 py-2 text-[11px] text-slate-100"
            dir="ltr"
          />
        )}
        <p className="mt-2 text-[10px] text-slate-500" dir="ltr">{unit.toLocaleString('en-US')} $/°</p>
      </Group>

      <Group title={`${t('settings.cycles')} (1 = ±${(360 * unit).toLocaleString('en-US')}$)`} dataKey="cycles" section="gpl-cycles">
        <div className="flex gap-2" dir="ltr">
          {[1, 2, 3, 4, 5].map((n) => (
            <Pill key={n} active={cfg.visibleCycles === n} onClick={() => patch({ visibleCycles: n })}>{n}</Pill>
          ))}
        </div>
      </Group>

      <Group title={t('settings.lineStyle')} section="gpl-style">
        <p className="mb-2 text-[10px] leading-4 text-slate-500">{t('hint.style')}</p>
        <div className="flex flex-wrap gap-2">
          {STYLES.map((s) => (
            <Pill key={s} active={cfg.lineStyle === s} onClick={() => patch({ lineStyle: s })}>{t(`line.${s}`)}</Pill>
          ))}
        </div>
        <div className="mt-2 flex items-center gap-2" dir="ltr">
          {[1, 2, 3, 4].map((n) => (
            <Pill key={n} active={cfg.thickness === n} onClick={() => patch({ thickness: n })}>{n}px</Pill>
          ))}
        </div>
      </Group>

      <Group title={t('settings.history')} section="gpl-history">
        <button
          onClick={() => patch({ allHistory: !cfg.allHistory })}
          aria-pressed={cfg.allHistory}
          className={`flex w-full items-center justify-between rounded-lg border px-3 py-2 text-[11px] ${cfg.allHistory ? 'border-blue bg-blue/10 text-blue' : 'border-line text-slate-400'}`}
        >
          <span>{t('settings.historyHint')}</span>
          <span className={`rounded px-2 py-0.5 text-[9px] ${cfg.allHistory ? 'bg-blue text-ink' : 'bg-slate-700 text-slate-300'}`}>
            {cfg.allHistory ? t('common.on') : t('common.off')}
          </span>
        </button>
      </Group>

      <Group title={t('settings.smartNearby')} dataKey="smart-nearby" section="gpl-nearby">
        <button
          type="button"
          aria-pressed={cfg.smartNearby}
          onClick={() => patch({ smartNearby: !cfg.smartNearby })}
          className={cfg.smartNearby ? ACTIVE_BUTTON_STYLE : INACTIVE_BUTTON_STYLE}
        >
          <span>{t('settings.smartNearbyHint')}</span>
          <span translate="no">{cfg.smartNearby ? t('common.on') : t('common.off')}</span>
        </button>
      </Group>
    </SettingsDrawer>
  );
}
