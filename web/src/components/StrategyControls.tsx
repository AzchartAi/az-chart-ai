'use client';

import { CONTROL_GLYPHS, CONTROL_LABELS, type ControlId } from '@/lib/controls';

interface Props {
  active: Record<ControlId, boolean>;
  onToggle: (id: ControlId) => void;
  onSettings: (id: ControlId) => void;
  onCustomize: () => void;
  onAutoDraw: () => void;
  /** Per-school future-target visibility (small ◎ toggles next to representative rows). */
  schoolTargetVis?: Partial<Record<string, boolean>>;
  onToggleSchoolTarget?: (school: string) => void;
  t: (key: string) => string;
  compact?: boolean;
  settingsBadges?: Partial<Record<ControlId, string>>;
}

const QUICK: ControlId[] = ['sniper'];
const GANN: ControlId[] = ['gplLines', 'gann'];
const SMC: ControlId[] = ['structure', 'orderBlocks', 'fvg', 'equal', 'strength'];
const FLOW: ControlId[] = ['profile', 'delta', 'sweep', 'replay'];
const ADVANCED: ControlId[] = ['elliott', 'harmonic', 'liquidity', 'manipulation', 'aiComplete', 'ai'];
const INSTITUTIONAL: ControlId[] = ['smt', 'powerOfThree', 'unicorn'];

const GEAR_CLASS = 'flex h-11 min-h-11 w-11 min-w-11 shrink-0 items-center justify-center rounded-lg border border-line bg-card text-[10px] text-slate-400 hover:border-gold hover:text-gold';

/** Professional identity glyphs for the settings gear badges. */
const SETTING_GLYPHS: Partial<Record<ControlId, string>> = {
  gplLines: '◎', gann: '✧', solarTiming: '☉', sniper: '⌖',
  profile: '◉', delta: 'Δ', sweep: '≋', replay: '↺',
  elliott: '∿', harmonic: '◇', liquidity: '◈', manipulation: '⚠',
  aiComplete: '✦', ai: '✧', smt: '⇄', powerOfThree: '◭', unicorn: '✵',
};

const TARGET_FOR_ROW: Partial<Record<ControlId, string>> = {
  gann: 'gann', orderBlocks: 'smc', structure: 'priceAction',
  elliott: 'elliott', harmonic: 'harmonics', profile: 'volume', ai: 'quant',
};

export default function StrategyControls({
  active, onToggle, onSettings, onCustomize, onAutoDraw, t, compact = false, settingsBadges = {},
  schoolTargetVis, onToggleSchoolTarget,
}: Props) {
  const renderRow = (id: ControlId) => {
    const label = t(CONTROL_LABELS[id]);
    const isActive = active[id];
    const institutional = INSTITUTIONAL.includes(id);
    const badge = settingsBadges[id];
    return (
      <div key={id} data-control-row={id} data-flow-row={FLOW.includes(id) ? id : undefined} className="flex items-center gap-1">
        <button
          data-control={id}
          aria-label={label}
          aria-pressed={isActive}
          onClick={() => onToggle(id)}
          className={`flex flex-1 items-center gap-1 rounded-lg border px-2 text-[10px] transition ${compact ? 'min-h-11 px-1.5 text-[9px]' : 'min-h-11 px-2 text-[11px]'} ${isActive ? 'border-gold/60 bg-gold/10 text-gold shadow-[0_0_10px_rgba(240,185,48,.25)]' : 'border-line bg-card text-slate-500 hover:border-gold/60 hover:text-slate-300'}`}
        >
          <span translate="no">{CONTROL_GLYPHS[id]}</span>
          <span>{label}</span>
          {!institutional && isActive && <span className="text-[8px] text-gold" translate="no">●</span>}
        </button>
        {TARGET_FOR_ROW[id] && onToggleSchoolTarget && (
          <button
            type="button"
            data-school-target={TARGET_FOR_ROW[id]}
            aria-pressed={Boolean(schoolTargetVis?.[TARGET_FOR_ROW[id] as string])}
            aria-label={`${label} ◎`}
            title={t('tool.settings') + ' ◎'}
            onClick={(e) => { e.stopPropagation(); onToggleSchoolTarget(TARGET_FOR_ROW[id] as string); }}
            className={`flex h-11 min-h-11 w-8 min-w-8 shrink-0 items-center justify-center rounded-lg border text-[11px] ${schoolTargetVis?.[TARGET_FOR_ROW[id] as string] ? 'border-gold bg-gold/20 text-gold' : 'border-line bg-card text-slate-500 hover:border-gold/60'}`}
          >
            ◎
          </button>
        )}
        <button
          data-settings={id}
          aria-label={`${label} ⚙️${badge ? ` ${badge}` : ''}`}
          title={`${t('flow.settings')}${badge ? ` · ${badge}` : ''}`}
          onClick={(e) => { e.stopPropagation(); onSettings(id); }}
          className={GEAR_CLASS}
        >
          <span className="setting-glyph" translate="no" data-setting-glyph={SETTING_GLYPHS[id] || '⚙'}>{SETTING_GLYPHS[id] || '⚙'}</span>
          {badge && <em data-settings-badge="true">{badge}</em>}
        </button>
      </div>
    );
  };

  return (
    <div className="space-y-3" data-strategy-hub={compact ? 'compact' : 'full'}>
      <section data-section="hub-quick">
        <h3 className="mb-1 text-[10px] font-bold tracking-wide text-gold">{t('hub.quick')}</h3>
        <div className="space-y-1">{QUICK.map(renderRow)}</div>
      </section>
      <section data-section="hub-gann">
        <h3 className="mb-1 text-[10px] font-bold tracking-wide text-gold">{t('hub.gann')}</h3>
        <div className="space-y-1">{GANN.map(renderRow)}</div>
      </section>
      <section data-section="hub-smc">
        <h3 className="mb-1 text-[10px] font-bold tracking-wide text-gold">{t('hub.smc')}</h3>
        <div className="space-y-1">{SMC.map(renderRow)}</div>
      </section>
      <section data-section="hub-flow" data-flow-section="order-flow">
        <h3 className="mb-1 text-[10px] font-bold tracking-wide text-gold">{t('hub.orderFlow')}</h3>
        <div className="space-y-1">{FLOW.map(renderRow)}</div>
      </section>
      <section data-section="hub-advanced">
        <h3 className="mb-1 text-[10px] font-bold tracking-wide text-gold">{t('hub.advanced')}</h3>
        <div className="space-y-1">{ADVANCED.map(renderRow)}</div>
      </section>
      <section data-section="hub-institutional" data-institutional-section="true">
        <h3 className="mb-1 text-[10px] font-bold tracking-wide text-gold">{t('institution.title')}</h3>
        <div className="space-y-1">{INSTITUTIONAL.map(renderRow)}</div>
      </section>
      <footer data-section="hub-footer" className="grid grid-cols-2 gap-1">
        <button
          onClick={onCustomize}
          className="flex min-h-9 items-center gap-1 rounded-lg border border-line bg-card px-2 text-[10px] text-slate-300 hover:border-gold hover:text-gold"
        >
          <span translate="no">...</span><span>{t('customize.title')}</span>
        </button>
        <button
          onClick={onAutoDraw}
          className="flex min-h-9 items-center gap-1 rounded-lg border border-gold/50 bg-gold/10 px-2 text-[10px] text-gold hover:border-gold"
        >
          <span translate="no">✦</span><span>{t('ai.draw')}</span>
        </button>
      </footer>
    </div>
  );
}
