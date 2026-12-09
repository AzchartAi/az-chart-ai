'use client';

import { useEffect, useState } from 'react';
import type { FanConfig, GannConfig, ManualPivot, Sq9Pivot } from '@/lib/gannTools';
import { sq9Levels } from '@/lib/gannTools';
import { FAN_ANGLE_KEYS, GANN_PALETTE, SQ9_ANGLES, type FanAngleKey } from '@/utils/gannGeometry';
import SettingsDrawer, { Group, Pill } from './SettingsDrawer';

type Translator = (key: string) => string;
export type GannSection = 'pivot' | 'sq9' | 'fan';

interface Props {
  open: boolean;
  onClose: () => void;
  onBack?: () => void;
  cfg: GannConfig;
  pivot: ManualPivot | null;
  section?: GannSection;
  onChange: (cfg: GannConfig) => void;
  onAddPivot: (kind: 'sq9' | 'fan') => void;
  onAutoAnchor: (kind: 'sq9' | 'fan') => void;
  t: Translator;
  focus?: { section: string; seq: number };
}

const SQ9_ANGLE_OPTIONS: number[] = [...SQ9_ANGLES];
const FAN_ANGLE_OPTIONS: FanAngleKey[] = Array.from(
  new Set<FanAngleKey>(['4x1', '3x1', '2x1', '1x1', ...FAN_ANGLE_KEYS])
);
const UNIT_PRESETS = [0.001, 0.01, 0.1, 1, 10, 100];

const SQ9_DIRECTIONS: { value: GannConfig['sq9Direction']; label: string }[] = [
  { value: 'both', label: 'settings.both' },
  { value: 'support', label: 'settings.supportOnly' },
  { value: 'resistance', label: 'settings.resistanceOnly' },
];

const FAN_DIRECTIONS: { value: GannConfig['fanDirection']; label: string }[] = [
  { value: 'auto', label: 'common.auto' },
  { value: 'up', label: 'settings.upFromLow' },
  { value: 'down', label: 'settings.downFromHigh' },
];

const PLANET_OPTIONS: { value: string; glyph: string; label: string }[] = [
  { value: 'Earth', glyph: '⊕', label: 'planet.Earth' },
  { value: 'Mercury', glyph: '☿', label: 'planet.Mercury' },
  { value: 'Venus', glyph: '♀', label: 'planet.Venus' },
  { value: 'Mars', glyph: '♂', label: 'planet.Mars' },
  { value: 'Jupiter', glyph: '♃', label: 'planet.Jupiter' },
  { value: 'Saturn', glyph: '♄', label: 'planet.Saturn' },
];

const COMPACT_BUTTON = 'min-h-9 min-w-9 rounded-lg border border-line bg-card px-2 py-1.5 text-[10px] text-slate-300 transition hover:border-gold';
const ACTIVE_COMPACT_BUTTON = 'min-h-9 min-w-9 rounded-lg border border-purple-400 bg-purple-500/20 px-2 py-1.5 text-[10px] font-bold text-purple-100';

function formatPrice(value: number): string {
  return value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export default function GannSettingsDrawer({
  open,
  onClose,
  onBack,
  cfg,
  pivot,
  section = 'pivot',
  onChange,
  onAddPivot,
  onAutoAnchor,
  t,
  focus,
}: Props) {
  const [tab, setTab] = useState<'sq9' | 'fan'>(section === 'sq9' ? 'sq9' : 'fan');
  const [tableOpen, setTableOpen] = useState(false);
  const [unitDraft, setUnitDraft] = useState(String(cfg.sq9PriceUnit));
  const [fanUnitDraft, setFanUnitDraft] = useState(String(cfg.fanCustomScale));
  const [draftPlanet, setDraftPlanet] = useState('Earth');
  const [draftCoord, setDraftCoord] = useState<FanConfig['coord']>('geo');

  useEffect(() => {
    setTab(section === 'sq9' ? 'sq9' : 'fan');
  }, [open, section]);

  useEffect(() => {
    setUnitDraft(String(cfg.sq9PriceUnit));
  }, [cfg.sq9PriceUnit]);

  useEffect(() => {
    setFanUnitDraft(String(cfg.fanCustomScale));
  }, [cfg.fanCustomScale]);

  const patch = (next: Partial<GannConfig>) => onChange({ ...cfg, ...next });
  const patchSq9 = (id: string, next: Partial<Sq9Pivot>) => patch({
    sq9Pivots: cfg.sq9Pivots.map((item) => item.id === id ? { ...item, ...next } : item),
  });
  const patchFan = (id: string, next: Partial<FanConfig>) => patch({
    fanPivots: cfg.fanPivots.map((item) => item.id === id ? { ...item, ...next } : item),
  });

  const selectedSq9 = cfg.sq9Pivots.find((item) => item.id === cfg.selectedSq9Id);
  const selectedFan = cfg.fanPivots.find((item) => item.id === cfg.selectedFanId);
  const activePlanet = selectedFan?.planet ?? draftPlanet;
  const activeCoord = selectedFan?.coord ?? draftCoord;
  const activeColor = selectedFan?.color ?? GANN_PALETTE[cfg.fanColorIndex % GANN_PALETTE.length];
  const fanAngles = selectedFan?.angles ?? cfg.angles;

  const basePrice = selectedSq9?.price
    ?? cfg.sq9Pivots.find((item) => item.visible)?.price
    ?? pivot?.price
    ?? 0;
  const levels = tableOpen && basePrice > 0 ? sq9Levels(basePrice, cfg).slice(0, 24) : [];

  const toggleSq9Angle = (angle: number) => patch({
    sq9Angles: cfg.sq9Angles.includes(angle)
      ? cfg.sq9Angles.filter((value) => value !== angle)
      : [...cfg.sq9Angles, angle],
  });

  const setFanAngles = (angles: string[]) => {
    if (selectedFan) patchFan(selectedFan.id, { angles });
    else patch({ angles });
  };

  const toggleFanAngle = (ratio: string) => setFanAngles(
    fanAngles.includes(ratio)
      ? fanAngles.filter((value) => value !== ratio)
      : [...fanAngles, ratio]
  );

  return (
    <SettingsDrawer open={open} onClose={onClose} onBack={onBack} title={t('tool.gann')} subtitle={t('gann.unifiedHint')} t={t} focusSection={focus?.section} focusSeq={focus?.seq}>
      <div className="grid grid-cols-2 gap-2" data-group="gann-tabs">
        <button
          type="button"
          data-group="sq9-tab"
          aria-pressed={tab === 'sq9'}
          onClick={() => setTab('sq9')}
          className={`min-h-9 min-w-9 rounded-xl border px-3 py-2 text-xs font-bold transition ${tab === 'sq9'
            ? 'border-purple-400 bg-purple-500/20 text-purple-100'
            : 'border-line bg-card text-slate-400 hover:border-purple-400/60'}`}
        >
          {t('gann.tabSq9')}
        </button>
        <button
          type="button"
          data-group="fan-tab"
          aria-pressed={tab === 'fan'}
          onClick={() => setTab('fan')}
          className={`min-h-9 min-w-9 rounded-xl border px-3 py-2 text-xs font-bold transition ${tab === 'fan'
            ? 'border-purple-400 bg-purple-500/20 text-purple-100'
            : 'border-line bg-card text-slate-400 hover:border-purple-400/60'}`}
        >
          {t('gann.tabFan')}
        </button>
      </div>

      {tab === 'sq9' ? (
        <div className="space-y-4">
          <Group title={t('settings.sq9')} dataKey="sq9-actions" section="gann-sq9">
            <p className="mb-2 text-[10px] leading-4 text-slate-500">{t('hint.sq9')}</p>
            <div className="grid grid-cols-2 gap-2">
              <button type="button" className={COMPACT_BUTTON} onClick={() => onAddPivot?.('sq9')}>
                {t('gann.addSq9')}
              </button>
              <button type="button" className={COMPACT_BUTTON} onClick={() => onAutoAnchor?.('sq9')}>
                {t('gann.autoAnchor')}
              </button>
            </div>
          </Group>

          <Group title={t('settings.pivot')} dataKey="sq9-pivots">
            {cfg.sq9Pivots.length === 0 && (
              <div className="rounded-lg border border-line bg-card px-3 py-2 text-[10px] text-slate-500">
                {t('gann.noPivots')}
              </div>
            )}
            {cfg.sq9Pivots.map((item) => {
              const isSelected = cfg.selectedSq9Id === item.id;
              return (
                <div
                  key={item.id}
                  className={`mb-2 flex items-center gap-2 rounded-lg border px-2 py-2 ${isSelected ? 'border-purple-400 bg-purple-500/10' : 'border-line bg-card'}`}
                >
                  <button
                    type="button"
                    aria-pressed={isSelected}
                    dir="ltr"
                    onClick={() => onChange({ ...cfg, selectedSq9Id: item.id })}
                    className={`min-h-9 min-w-9 flex-1 rounded-lg text-left text-[10px] ${isSelected ? 'font-bold text-purple-100' : 'text-slate-200'}`}
                  >
                    <span className="mr-2 text-gold">{item.mark === 'HIGH' ? '▲' : '▼'}</span>
                    <span>{formatPrice(item.price)}</span>
                    <span className="ml-2 text-slate-500">{String(item.time).slice(0, 10)}</span>
                  </button>
                  <input
                    type="color"
                    aria-label={`${t('settings.colors')} ${item.id}`}
                    value={item.color}
                    onChange={(event) => patchSq9(item.id, { color: event.target.value })}
                    className="min-h-9 min-w-9 h-9 w-9 cursor-pointer rounded border border-line bg-transparent"
                  />
                  <button
                    type="button"
                    aria-label={t('gann.eye')}
                    title={t('gann.eye')}
                    onClick={() => patchSq9(item.id, { visible: !item.visible })}
                    className={item.visible ? ACTIVE_COMPACT_BUTTON : COMPACT_BUTTON}
                  >
                    {item.visible ? '◉' : '○'}
                  </button>
                  <button
                    type="button"
                    aria-label={t('gann.delete')}
                    title={t('gann.delete')}
                    onClick={() => patch({
                      sq9Pivots: cfg.sq9Pivots.filter((value) => value.id !== item.id),
                      selectedSq9Id: cfg.selectedSq9Id === item.id ? null : cfg.selectedSq9Id,
                    })}
                    className={COMPACT_BUTTON}
                  >
                    ×
                  </button>
                </div>
              );
            })}
            <div className="mt-2 grid grid-cols-2 gap-2">
              <button
                type="button"
                className={COMPACT_BUTTON}
                onClick={() => patch({ sq9Pivots: cfg.sq9Pivots.map((item) => ({ ...item, visible: true })) })}
              >
                {t('gann.showAll')}
              </button>
              <button
                type="button"
                className={COMPACT_BUTTON}
                onClick={() => patch({ sq9Pivots: [], selectedSq9Id: null })}
              >
                {t('gann.clearAll')}
              </button>
            </div>
          </Group>

          <Group title={t('gann.degree')} dataKey="sq9-angles">
            <div className="mb-2 grid grid-cols-4 gap-2" dir="ltr">
              {SQ9_ANGLE_OPTIONS.map((angle) => (
                <Pill key={angle} active={cfg.sq9Angles.includes(angle)} onClick={() => toggleSq9Angle(angle)}>
                  {angle}°
                </Pill>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                className={COMPACT_BUTTON}
                onClick={() => patch({ sq9Angles: [90, 180, 270, 360] })}
              >
                {t('gann.cardinals')}
              </button>
              <button
                type="button"
                className={COMPACT_BUTTON}
                onClick={() => patch({ sq9Angles: [...SQ9_ANGLE_OPTIONS] })}
              >
                {t('gann.all45')}
              </button>
            </div>
          </Group>

          <Group title={t('settings.cycles')} dataKey="sq9-rotations">
            <div className="grid grid-cols-5 gap-2" dir="ltr">
              {[1, 2, 3, 4, 5].map((cycle) => (
                <Pill key={cycle} active={cfg.sq9Cycles === cycle} onClick={() => patch({ sq9Cycles: cycle })}>
                  {cycle}
                </Pill>
              ))}
            </div>
          </Group>

          <Group title={t('settings.unit')} dataKey="sq9-unit">
            <div className="mb-2 grid grid-cols-6 gap-2" dir="ltr">
              {UNIT_PRESETS.map((value) => (
                <Pill key={value} active={cfg.sq9PriceUnit === value} onClick={() => patch({ sq9PriceUnit: value })}>
                  {value}
                </Pill>
              ))}
            </div>
            <div className="flex items-center gap-2 rounded-lg border border-line bg-card px-3 py-2">
              <label htmlFor="sq9-custom-unit" className="shrink-0 text-[10px] text-slate-400">
                {t('settings.customUnit')}
              </label>
              <input
                id="sq9-custom-unit"
                aria-label={t('settings.customUnit')}
                type="number"
                min="0.0001"
                step="any"
                value={unitDraft}
                onChange={(event) => {
                  const raw = event.target.value;
                  setUnitDraft(raw);
                  const value = Number(raw);
                  if (raw !== '' && Number.isFinite(value) && value > 0) patch({ sq9PriceUnit: value });
                }}
                onBlur={() => setUnitDraft(String(cfg.sq9PriceUnit))}
                className="w-full rounded border border-line bg-ink px-2 py-1 text-[11px] text-slate-100"
              />
            </div>
          </Group>

          <Group title={t('gann.solarTiming')} dataKey="sq9-solar">
            <div className="mb-2 grid grid-cols-2 gap-2">
              <Pill active={!cfg.sq9SolarEnabled} onClick={() => patch({ sq9SolarEnabled: false })}>
                {t('common.off')}
              </Pill>
              <Pill active={cfg.sq9SolarEnabled} onClick={() => patch({ sq9SolarEnabled: true })}>
                {t('common.on')}
              </Pill>
            </div>
            {cfg.sq9SolarEnabled && (
              <div className="flex items-center gap-2 rounded-lg border border-line bg-card px-3 py-2">
                <span className="shrink-0 text-[10px] text-slate-400">{t('gann.selectDate')}</span>
                <input
                  type="date"
                  aria-label={t('gann.solarTiming')}
                  value={cfg.sq9SolarDate}
                  onChange={(event) => patch({ sq9SolarDate: event.target.value })}
                  className="w-full rounded border border-line bg-ink px-2 py-1 text-[11px] text-slate-100"
                />
              </div>
            )}
          </Group>

          <Group title={t('settings.indicators')} dataKey="macd">
            <button
              type="button"
              aria-pressed={cfg.showMacd}
              onClick={() => patch({ showMacd: !cfg.showMacd })}
              className={`${cfg.showMacd ? ACTIVE_COMPACT_BUTTON : COMPACT_BUTTON} flex w-full items-center justify-between`}
            >
              <span>{t('settings.showMacd')}</span>
              <span translate="no">{cfg.showMacd ? t('common.on') : t('common.off')}</span>
            </button>
            {cfg.showMacd && (
              <div className="mt-2 space-y-1.5">
                {([
                  ['settings.macdFast', cfg.macdFast, 1, 100, (v: number) => patch({ macdFast: Math.min(Math.max(1, v), Math.max(1, cfg.macdSlow - 1)) })],
                  ['settings.macdSlow', cfg.macdSlow, 2, 300, (v: number) => patch({ macdSlow: Math.min(Math.max(cfg.macdFast + 1, v), 300) })],
                  ['settings.macdSignal', cfg.macdSignal, 1, 100, (v: number) => patch({ macdSignal: Math.min(Math.max(1, v), 100) })],
                ] as const).map(([labelKey, value, min, max, apply]) => (
                  <div key={labelKey} className="flex items-center gap-1.5">
                    <span className="w-24 shrink-0 text-[10px] text-slate-400">{t(labelKey)}</span>
                    <button type="button" aria-label={`${t(labelKey)} −`} onClick={() => apply(value - 1)} className="flex min-h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-line bg-card text-slate-200">−</button>
                    <input type="number" min={min} max={max} value={value} onChange={(e) => { const v = Number(e.target.value); if (Number.isFinite(v)) apply(Math.round(v)); }} className="min-h-11 min-w-0 flex-1 rounded-lg border border-line bg-ink/60 px-2 text-center text-[12px] text-slate-100" translate="no" />
                    <button type="button" aria-label={`${t(labelKey)} +`} onClick={() => apply(value + 1)} className="flex min-h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-line bg-card text-slate-200">+</button>
                  </div>
                ))}
              </div>
            )}
          </Group>

          <Group title={t('settings.showRsi')} dataKey="rsi">
            <button
              type="button"
              aria-pressed={cfg.showRsi}
              onClick={() => patch({ showRsi: !cfg.showRsi })}
              className={`${cfg.showRsi ? ACTIVE_COMPACT_BUTTON : COMPACT_BUTTON} mt-2 flex w-full items-center justify-between`}
            >
              <span>{t('settings.showRsi')}</span>
              <span translate="no">{cfg.showRsi ? t('common.on') : t('common.off')}</span>
            </button>
            {cfg.showRsi && (
              <div className="mt-2 space-y-1.5">
                {([
                  ['settings.rsiPeriod', cfg.rsiPeriod, 2, 100, (v: number) => patch({ rsiPeriod: Math.min(Math.max(2, v), 100) })],
                  ['settings.rsiOverbought', cfg.rsiOverbought, 51, 99, (v: number) => patch({ rsiOverbought: Math.min(Math.max(cfg.rsiOversold + 1, v), 99) })],
                  ['settings.rsiOversold', cfg.rsiOversold, 1, 49, (v: number) => patch({ rsiOversold: Math.min(Math.max(1, v), cfg.rsiOverbought - 1) })],
                ] as const).map(([labelKey, value, min, max, apply]) => (
                  <div key={labelKey} className="flex items-center gap-1.5">
                    <span className="w-24 shrink-0 text-[10px] text-slate-400">{t(labelKey)}</span>
                    <button type="button" aria-label={`${t(labelKey)} −`} onClick={() => apply(value - 1)} className="flex min-h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-line bg-card text-slate-200">−</button>
                    <input type="number" min={min} max={max} value={value} onChange={(e) => { const v = Number(e.target.value); if (Number.isFinite(v)) apply(Math.round(v)); }} className="min-h-11 min-w-0 flex-1 rounded-lg border border-line bg-ink/60 px-2 text-center text-[12px] text-slate-100" translate="no" />
                    <button type="button" aria-label={`${t(labelKey)} +`} onClick={() => apply(value + 1)} className="flex min-h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-line bg-card text-slate-200">+</button>
                  </div>
                ))}
              </div>
            )}
          </Group>

          <Group title={t('settings.direction')} dataKey="sq9-direction">
            <div className="grid grid-cols-3 gap-2">
              {SQ9_DIRECTIONS.map((direction) => (
                <Pill
                  key={direction.value}
                  active={cfg.sq9Direction === direction.value}
                  onClick={() => patch({ sq9Direction: direction.value })}
                >
                  {t(direction.label)}
                </Pill>
              ))}
            </div>
          </Group>

          <Group title={t('gann.levelsTable')} dataKey="sq9-table" section="gann-table">
            <button
              type="button"
              aria-expanded={tableOpen}
              className={`${tableOpen ? ACTIVE_COMPACT_BUTTON : COMPACT_BUTTON} w-full`}
              onClick={() => setTableOpen((value) => !value)}
            >
              {t('gann.levelsTable')} {tableOpen ? '▴' : '▾'}
            </button>
            {tableOpen && (levels.length ? (
              <table className="mt-2 w-full border-collapse text-left text-[10px]">
                <thead>
                  <tr className="border-b border-line text-slate-400">
                    <th className="py-1">{t('gann.price')}</th>
                    <th className="py-1">{t('gann.degree')}</th>
                    <th className="py-1">{t('gann.distance')}</th>
                  </tr>
                </thead>
                <tbody>
                  {levels.map((level, index) => {
                    const distance = ((level.price - basePrice) / basePrice) * 100;
                    return (
                      <tr key={`${level.degree}-${index}`} className="border-b border-line/50 text-slate-200">
                        <td className="py-1">{formatPrice(level.price)}</td>
                        <td className="py-1">{level.degree}°</td>
                        <td className="py-1">{`${distance >= 0 ? '+' : ''}${distance.toFixed(2)}%`}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            ) : (
              <div className="mt-2 text-[10px] text-slate-500">{t('chart.noData')}</div>
            ))}
          </Group>
        </div>
      ) : (
        <div className="space-y-4">
          <Group title={t('tool.fan')} dataKey="fan-actions" section="gann-fan">
            <p className="mb-2 text-[10px] leading-4 text-slate-500">{t('hint.fan')}</p>
            <div className="grid grid-cols-2 gap-2">
              <button type="button" className={COMPACT_BUTTON} onClick={() => onAddPivot?.('fan')}>
                {t('gann.addFan')}
              </button>
              <button type="button" className={COMPACT_BUTTON} onClick={() => onAutoAnchor?.('fan')}>
                {t('gann.autoAnchor')}
              </button>
            </div>
            <button
              type="button"
              aria-pressed={cfg.showFan}
              onClick={() => patch({ showFan: !cfg.showFan })}
              className={`${cfg.showFan ? ACTIVE_COMPACT_BUTTON : COMPACT_BUTTON} mt-2 flex w-full items-center justify-between`}
            >
              <span>{t('settings.showFan')}</span>
              <span translate="no">{cfg.showFan ? t('common.on') : t('common.off')}</span>
            </button>
          </Group>

          <Group title={t('settings.pivot')} dataKey="fan-list">
            {cfg.fanPivots.length === 0 && (
              <div className="rounded-lg border border-line bg-card px-3 py-2 text-[10px] text-slate-500">
                {t('gann.noPivots')}
              </div>
            )}
            {cfg.fanPivots.map((raw) => {
              const item = raw as FanConfig & { price?: number };
              const isSelected = cfg.selectedFanId === item.id;
              const glyph = PLANET_OPTIONS.find((planet) => planet.value === item.planet)?.glyph ?? '⊕';
              return (
                <div
                  key={item.id}
                  className={`mb-2 flex items-center gap-2 rounded-lg border px-2 py-2 ${isSelected ? 'border-purple-400 bg-purple-500/10' : 'border-line bg-card'}`}
                >
                  <button
                    type="button"
                    aria-pressed={isSelected}
                    dir="ltr"
                    onClick={() => onChange({ ...cfg, selectedFanId: item.id })}
                    className={`min-h-9 min-w-9 flex-1 rounded-lg text-left text-[10px] ${isSelected ? 'font-bold text-purple-100' : 'text-slate-200'}`}
                  >
                    <span className="mr-2 text-gold">{item.mark === 'HIGH' ? '▲' : '▼'}</span>
                    <span>{formatPrice(item.price ?? pivot?.price ?? 0)}</span>
                    <span className="ml-2 text-slate-500">{String(item.time).slice(0, 10)}</span>
                    <span className="ml-2 text-purple-300">{glyph}</span>
                  </button>
                  <input
                    type="color"
                    aria-label={`${t('settings.colors')} ${item.id}`}
                    value={item.color}
                    onChange={(event) => patchFan(item.id, { color: event.target.value })}
                    className="min-h-9 min-w-9 h-9 w-9 cursor-pointer rounded border border-line bg-transparent"
                  />
                  <button
                    type="button"
                    aria-label={t('gann.eye')}
                    title={t('gann.eye')}
                    onClick={() => patchFan(item.id, { visible: !item.visible })}
                    className={item.visible ? ACTIVE_COMPACT_BUTTON : COMPACT_BUTTON}
                  >
                    {item.visible ? '◉' : '○'}
                  </button>
                  <button
                    type="button"
                    aria-label={t('gann.delete')}
                    title={t('gann.delete')}
                    onClick={() => patch({
                      fanPivots: cfg.fanPivots.filter((value) => value.id !== item.id),
                      selectedFanId: cfg.selectedFanId === item.id ? null : cfg.selectedFanId,
                    })}
                    className={COMPACT_BUTTON}
                  >
                    ×
                  </button>
                </div>
              );
            })}
            <div className="mt-2 grid grid-cols-3 gap-2">
              <button
                type="button"
                className={COMPACT_BUTTON}
                onClick={() => patch({ fanPivots: cfg.fanPivots.map((item) => ({ ...item, visible: true })) })}
              >
                {t('gann.showAll')}
              </button>
              <button
                type="button"
                className={COMPACT_BUTTON}
                onClick={() => patch({ fanPivots: cfg.fanPivots.map((item) => ({ ...item, visible: false })) })}
              >
                {t('gann.hideAll')}
              </button>
              <button
                type="button"
                className={COMPACT_BUTTON}
                onClick={() => patch({ fanPivots: [], selectedFanId: null })}
              >
                {t('gann.clearAll')}
              </button>
            </div>
          </Group>

          <Group title={t('settings.planets')} dataKey="fan-planet">
            <div className="grid grid-cols-3 gap-2" dir="ltr">
              {PLANET_OPTIONS.map((planet) => (
                <button
                  key={planet.value}
                  type="button"
                  aria-pressed={activePlanet === planet.value}
                  title={t(planet.label)}
                  className={activePlanet === planet.value ? ACTIVE_COMPACT_BUTTON : COMPACT_BUTTON}
                  onClick={() => {
                    setDraftPlanet(planet.value);
                    if (selectedFan) patchFan(selectedFan.id, { planet: planet.value });
                  }}
                >
                  <span className="mr-1">{planet.glyph}</span>
                  <span>{t(planet.label)}</span>
                </button>
              ))}
            </div>
          </Group>

          <Group title={t('settings.coordinate')} dataKey="fan-coord">
            <div className="grid grid-cols-2 gap-2">
              <Pill
                active={activeCoord === 'geo'}
                onClick={() => {
                  setDraftCoord('geo');
                  if (selectedFan) patchFan(selectedFan.id, { coord: 'geo' });
                }}
              >
                {t('gann.geo')}
              </Pill>
              <Pill
                active={activeCoord === 'helio'}
                onClick={() => {
                  setDraftCoord('helio');
                  if (selectedFan) patchFan(selectedFan.id, { coord: 'helio' });
                }}
              >
                {t('gann.helio')}
              </Pill>
            </div>
          </Group>

          <div data-group="fan">
            <Group title={t('settings.angles')} dataKey="fan-angles" section="gann-fan-angles">
              <div className="mb-2 grid grid-cols-2 gap-2">
                <button type="button" className={COMPACT_BUTTON} onClick={() => setFanAngles(['1x1'])}>
                  {t('gann.only1x1')}
                </button>
                <button type="button" className={COMPACT_BUTTON} onClick={() => setFanAngles([...FAN_ANGLE_OPTIONS])}>
                  {t('gann.allAngles')}
                </button>
              </div>
              <div className="grid grid-cols-3 gap-2" dir="ltr">
                {FAN_ANGLE_OPTIONS.map((ratio) => (
                  <label
                    key={ratio}
                    className="flex min-h-9 items-center gap-2 rounded-lg border border-line bg-card px-2 py-1.5 text-[10px] text-slate-300"
                  >
                    <input
                      type="checkbox"
                      aria-label={ratio}
                      checked={fanAngles.includes(ratio)}
                      onChange={() => toggleFanAngle(ratio)}
                      className="accent-gold"
                    />
                    <span translate="no">{ratio}</span>
                  </label>
                ))}
              </div>
            </Group>
          </div>

          <Group title={t('settings.colors')} dataKey="fan-palette">
            <div className="grid grid-cols-10 gap-2" dir="ltr">
              {GANN_PALETTE.map((color, index) => (
                <button
                  key={color}
                  type="button"
                  aria-label={`color-${color}`}
                  title={color}
                  aria-pressed={activeColor === color}
                  className={`min-h-9 min-w-9 rounded-lg border ${activeColor === color ? 'border-purple-400 ring-2 ring-purple-400/50' : 'border-line'}`}
                  style={{ backgroundColor: color }}
                  onClick={() => patch({
                    fanColorIndex: index,
                    fanPivots: selectedFan
                      ? cfg.fanPivots.map((item) => item.id === selectedFan.id ? { ...item, color } : item)
                      : cfg.fanPivots,
                  })}
                />
              ))}
            </div>
          </Group>

          <Group title={t('settings.unit')} dataKey="fan-unit">
            <div className="mb-2 grid grid-cols-2 gap-2">
              <Pill active={cfg.fanScaleMode === 'auto'} onClick={() => patch({ fanScaleMode: 'auto' })}>
                {t('common.auto')}
              </Pill>
              {UNIT_PRESETS.map((value) => (
                <Pill
                  key={value}
                  active={cfg.fanScaleMode === 'custom' && cfg.fanCustomScale === value}
                  onClick={() => patch({ fanScaleMode: 'custom', fanCustomScale: value })}
                >
                  {value}
                </Pill>
              ))}
            </div>
            <div className="flex items-center gap-2 rounded-lg border border-line bg-card px-3 py-2">
              <label htmlFor="fan-custom-unit" className="shrink-0 text-[10px] text-slate-400">
                {t('settings.customScale')}
              </label>
              <input
                id="fan-custom-unit"
                aria-label={t('settings.customScale')}
                type="number"
                min="0.0001"
                step="any"
                value={fanUnitDraft}
                onChange={(event) => {
                  const raw = event.target.value;
                  setFanUnitDraft(raw);
                  const value = Number(raw);
                  if (raw !== '' && Number.isFinite(value) && value > 0) {
                    patch({ fanScaleMode: 'custom', fanCustomScale: value });
                  }
                }}
                onBlur={() => setFanUnitDraft(String(cfg.fanCustomScale))}
                className="w-full rounded border border-line bg-ink px-2 py-1 text-[11px] text-slate-100"
              />
            </div>
          </Group>

          <Group title={t('settings.direction')} dataKey="fan-direction">
            <div className="grid grid-cols-3 gap-2">
              {FAN_DIRECTIONS.map((direction) => (
                <Pill
                  key={direction.value}
                  active={cfg.fanDirection === direction.value}
                  onClick={() => patch({ fanDirection: direction.value })}
                >
                  {t(direction.label)}
                </Pill>
              ))}
            </div>
          </Group>
        </div>
      )}
    </SettingsDrawer>
  );
}
