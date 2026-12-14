'use client';

import { useState } from 'react';
import { CONTROL_GLYPHS, CONTROL_LABELS, type ControlId } from '@/lib/controls';

interface Props {
  active: Record<ControlId, boolean>;
  onToggle: (id: ControlId) => void;
  onSettings: (id: ControlId) => void;
  onAutoDraw: () => void;
  t: (key: string) => string;
  compact?: boolean;
  settingsBadges?: Partial<Record<ControlId, string>>;
}

const QUICK: ControlId[] = ['indicators'];
const GANN: ControlId[] = ['gplLines', 'fan', 'gann', 'solarTiming'];
const SMC: ControlId[] = ['structure', 'orderBlocks', 'fvg', 'equal', 'strength'];
const FLOW: ControlId[] = ['profile', 'delta', 'sweep', 'replay', 'liquidity', 'manipulation'];
const ELLIOTT: ControlId[] = ['elliott', 'aiComplete'];
const HARMONICS: ControlId[] = ['harmonic'];
const QUANT: ControlId[] = ['ai'];
const INSTITUTIONAL: ControlId[] = ['smt', 'powerOfThree', 'unicorn'];

const GEAR_CLASS = 'flex h-11 min-h-11 w-11 min-w-11 shrink-0 items-center justify-center rounded-lg border border-[rgba(255,255,255,.10)] bg-transparent text-[10px] text-slate-400 hover:border-gold hover:text-gold';

/** Professional identity glyphs for the settings gear badges. */
const SETTING_GLYPHS: Partial<Record<ControlId, string>> = {
  gplLines: '◎', fan: '◢', gann: '✧', solarTiming: '☉', sniper: '⌖', indicators: '∿',
  profile: '◉', delta: 'Δ', sweep: '≋', replay: '↺',
  elliott: '∿', harmonic: '◇', liquidity: '◈', manipulation: '⚠',
  aiComplete: '✦', ai: '✧', smt: '⇄', powerOfThree: '◭', unicorn: '✵',
};

export default function StrategyControls({
  active, onToggle, onSettings, onAutoDraw, t, compact = false, settingsBadges = {},
}: Props) {
  // Institutional unit starts collapsed (owner: nothing opens by itself);
  // any module switched on auto-expands so its state stays visible.
  const [institutionalOpen, setInstitutionalOpen] = useState(false);
  const anyInstitutionalOn = INSTITUTIONAL.some((id) => active[id]);
  const institutionalExpanded = institutionalOpen || anyInstitutionalOn;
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
          className={`flex flex-1 items-center gap-1 rounded-lg border px-2 text-[10px] transition ${compact ? 'min-h-11 px-1.5 text-[9px]' : 'min-h-11 px-2 text-[11px]'} ${isActive ? 'border-gold/60 bg-gold/10 text-gold shadow-[0_0_10px_rgba(240,185,48,.25)]' : 'border-[rgba(255,255,255,.10)] bg-transparent text-slate-500 hover:border-gold/60 hover:text-slate-300'}`}
        >
          <span translate="no">{CONTROL_GLYPHS[id]}</span>
          <span>{label}</span>
          {!institutional && isActive && <span className="text-[8px] text-gold" translate="no">●</span>}
        </button>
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
      <section data-section="hub-elliott">
        <h3 className="mb-1 text-[10px] font-bold tracking-wide text-gold">{t('hub.elliott')}</h3>
        <div className="space-y-1">{ELLIOTT.map(renderRow)}</div>
      </section>
      <section data-section="hub-harmonics">
        <h3 className="mb-1 text-[10px] font-bold tracking-wide text-gold">{t('hub.harmonics')}</h3>
        <div className="space-y-1">{HARMONICS.map(renderRow)}</div>
      </section>
      <section data-section="hub-quant">
        <h3 className="mb-1 text-[10px] font-bold tracking-wide text-gold">{t('hub.quant')}</h3>
        <div className="space-y-1">{QUANT.map(renderRow)}</div>
      </section>
      <section data-section="hub-institutional" data-institutional-section="true">
        <button
          type="button"
          data-institutional-toggle="true"
          aria-expanded={institutionalExpanded}
          onClick={() => setInstitutionalOpen((v) => !v)}
          className="mb-1 flex min-h-9 w-full items-center justify-between rounded-lg px-1 text-[10px] font-bold tracking-wide text-gold hover:border-gold/60"
        >
          <span>{t('institution.title')}</span>
          <span translate="no" aria-hidden="true">{institutionalExpanded ? '▾' : '◂'}</span>
        </button>
        <div className={`space-y-1 ${institutionalExpanded ? '' : 'hidden'}`} data-institutional-body={institutionalExpanded ? 'open' : 'closed'}>
          {INSTITUTIONAL.map(renderRow)}
        </div>
      </section>
      <footer data-section="hub-footer" className="grid grid-cols-1 gap-1">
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
