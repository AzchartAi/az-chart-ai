'use client';

import type { GannConfig } from '@/lib/gannTools';
import SettingsDrawer, { Group } from './SettingsDrawer';

type Translator = (key: string) => string;

interface Props {
  open: boolean;
  onClose: () => void;
  cfg: GannConfig;
  onChange: (cfg: GannConfig) => void;
  t: Translator;
}

const COMPACT_BUTTON = 'min-h-9 min-w-9 rounded-lg border border-line bg-card px-2 py-1.5 text-[10px] text-slate-300 transition hover:border-gold';
const ACTIVE_COMPACT_BUTTON = 'min-h-9 min-w-9 rounded-lg border border-purple-400 bg-purple-500/20 px-2 py-1.5 text-[10px] font-bold text-purple-100';

/** Standalone indicators section (like other platforms) — not tied to any school. */
export default function IndicatorsDrawer({ open, onClose, cfg, onChange, t }: Props) {
  const patch = (next: Partial<GannConfig>) => onChange({ ...cfg, ...next });
  return (
    <SettingsDrawer open={open} onClose={onClose} title={t('settings.indicators')} t={t} focusSection="indicators">
      <div data-section="indicators" className="space-y-4">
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
      </div>
    </SettingsDrawer>
  );
}
