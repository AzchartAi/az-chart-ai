'use client';

import type { SmcConfig } from '@/lib/smc';
import SettingsDrawer, { Group, Pill } from './SettingsDrawer';

type Translator = (key: string) => string;

interface Props {
  open: boolean;
  onClose: () => void;
  onBack?: () => void;
  cfg: SmcConfig;
  onChange: (next: SmcConfig) => void;
  t: Translator;
  focus?: { section: string; seq: number };
  /** When set (e.g. opened from Price Action), only these sections render. */
  onlySections?: string[] | null;
  onlyTitle?: string;
}

const COLORS: { key: keyof SmcConfig['colors']; label: string }[] = [
  { key: 'bull', label: 'color.bull' },
  { key: 'bear', label: 'color.bear' },
  { key: 'supply', label: 'color.supply' },
  { key: 'demand', label: 'color.demand' },
  { key: 'fvg', label: 'color.fvg' },
  { key: 'equal', label: 'color.equal' },
];

export default function SmcSettingsDrawer({ open, onClose, onBack, cfg, onChange, t, focus, onlySections, onlyTitle }: Props) {
  const showSection = (section: string) => !onlySections || onlySections.includes(section);
  const patch = (p: Partial<SmcConfig>) => onChange({ ...cfg, ...p });
  const patchColor = (key: keyof SmcConfig['colors'], value: string) => onChange({ ...cfg, colors: { ...cfg.colors, [key]: value } });

  return (
    <SettingsDrawer open={open} onClose={onClose} onBack={onBack} title={onlyTitle || t('settings.smc')} subtitle={t('settings.title')} t={t} focusSection={focus?.section} focusSeq={focus?.seq}>
      {showSection('smc-structure') && (
      <Group title={t('pill.structure')} dataKey="smc-structure" section="smc-structure">
        <Toggle label={t('pill.structure')} value={cfg.showStructure} onChange={(v) => patch({ showStructure: v })} t={t} />
      </Group>
      )}

      {showSection('smc-swing') && (
      <Group title={t('settings.swing')} dataKey="smc-swing" section="smc-swing">
        <div className="flex items-center gap-3" dir="ltr">
          <input
            aria-label={t('settings.swing')}
            type="range"
            min="3"
            max="20"
            value={cfg.swingLength}
            onChange={(e) => patch({ swingLength: Number(e.target.value) })}
            className="w-full accent-gold"
          />
          <input
            aria-label={t('settings.swing')}
            type="number"
            min="3"
            max="20"
            value={cfg.swingLength}
            onChange={(e) => patch({ swingLength: Math.max(3, Math.min(20, Number(e.target.value) || 5)) })}
            className="w-14 rounded-lg border border-line bg-card px-2 py-1 text-center text-[11px] text-slate-100"
          />
        </div>
      </Group>
      )}

      {showSection('smc-order-blocks') && (
      <Group title={t('pill.orderBlocks')} dataKey="smc-order-blocks" section="smc-order-blocks">
        <Toggle label={t('settings.showMitigated')} value={cfg.showMitigatedObs} onChange={(v) => patch({ showMitigatedObs: v })} t={t} />
        <div className="mt-3 text-[10px] text-slate-400">{t('settings.maxObs')}</div>
        <div className="mt-2 flex flex-wrap gap-2" dir="ltr">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
            <Pill key={n} active={cfg.maxActiveObs === n} onClick={() => patch({ maxActiveObs: n })}>{n}</Pill>
          ))}
        </div>
        <div className="mt-3 text-[10px] text-slate-400">{t('settings.mitigation')}</div>
        <div className="mt-2 flex gap-2">
          <Pill active={cfg.obMitigation === 'wick'} onClick={() => patch({ obMitigation: 'wick' })}>{t('dir.wick')}</Pill>
          <Pill active={cfg.obMitigation === 'close'} onClick={() => patch({ obMitigation: 'close' })}>{t('dir.close')}</Pill>
        </div>
      </Group>
      )}

      {showSection('smc-fvg') && (
      <Group title={t('pill.fvg')} dataKey="smc-fvg" section="smc-fvg">
        <Toggle label={t('settings.hideFilled')} value={cfg.hideFilledFvg} onChange={(v) => patch({ hideFilledFvg: v })} t={t} />
        <label className="mt-3 block text-[10px] text-slate-400">
          {t('settings.minGap')}
          <input
            aria-label={t('settings.minGap')}
            type="number"
            min="0"
            max="10"
            step="0.01"
            value={cfg.minGapPct}
            onChange={(e) => patch({ minGapPct: Math.max(0, Number(e.target.value) || 0) })}
            className="mt-1 w-full rounded-lg border border-line bg-card px-3 py-2 text-[11px] text-slate-100"
            dir="ltr"
          />
        </label>
      </Group>
      )}

      {showSection('smc-equal') && (
      <Group title={t('pill.equal')} dataKey="smc-equal" section="smc-equal">
        <label className="block text-[10px] text-slate-400">
          {t('settings.tolerance')}
          <input
            aria-label={t('settings.tolerance')}
            type="range"
            min="0.05"
            max="0.5"
            step="0.05"
            value={cfg.eqTolerancePct}
            onChange={(e) => patch({ eqTolerancePct: Number(e.target.value) })}
            className="mt-1 w-full accent-gold"
          />
          <span className="mt-1 block text-left text-[10px] text-gold" dir="ltr">{cfg.eqTolerancePct.toFixed(2)}%</span>
        </label>
      </Group>
      )}

      {showSection('smc-swings') && (
      <Group title={t('settings.colors')} dataKey="smc-swings" section="smc-swings">
        <div className="grid grid-cols-2 gap-2">
          {COLORS.map((c) => (
            <label key={c.key} className="flex items-center gap-2 rounded-lg border border-line bg-card px-2 py-1.5 text-[10px] text-slate-300">
              <input
                aria-label={t(c.label)}
                type="color"
                value={cfg.colors[c.key]}
                onChange={(e) => patchColor(c.key, e.target.value)}
                className="h-6 w-6 cursor-pointer border-0 bg-transparent p-0"
              />
              {t(c.label)}
            </label>
          ))}
        </div>
      </Group>
      )}
    </SettingsDrawer>
  );
}

function Toggle({ label, value, onChange, t }: { label: string; value: boolean; onChange: (v: boolean) => void; t: Translator }) {
  return (
    <button
      onClick={() => onChange(!value)}
      aria-pressed={value}
      className={`flex w-full items-center justify-between rounded-lg border px-3 py-2 text-[11px] ${value ? 'border-blue bg-blue/10 text-blue' : 'border-line text-slate-400'}`}
    >
      <span>{label}</span>
      <span className={`rounded px-2 py-0.5 text-[9px] ${value ? 'bg-blue text-ink' : 'bg-slate-700 text-slate-300'}`}>
        {value ? t('common.on') : t('common.off')}
      </span>
    </button>
  );
}
