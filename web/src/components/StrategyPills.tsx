'use client';

export interface StrategyLayers {
  gpl: boolean;
  structure: boolean;
  orderBlocks: boolean;
  fvg: boolean;
  equal: boolean;
  strength: boolean;
  elliott: boolean;
  harmonic: boolean;
  liquidity: boolean;
  manipulation: boolean;
  /** Institutional engine modules (SMT / AMD / Unicorn). */
  smt: boolean;
  powerOfThree: boolean;
  unicorn: boolean;
}

export type StrategyKind = 'gpl' | 'smc' | 'gann' | 'advanced' | 'institutional';

interface Props {
  layers: StrategyLayers;
  onToggle: (layer: keyof StrategyLayers) => void;
  onOpenSettings: (kind: StrategyKind, section?: string) => void;
  t: (key: string) => string;
}

const PILLS: { layer: keyof StrategyLayers; label: string; kind: StrategyKind; section: string }[] = [
  { layer: 'gpl', label: 'pill.gpl', kind: 'gpl', section: 'gpl-modes' },
  { layer: 'structure', label: 'pill.structure', kind: 'smc', section: 'smc-structure' },
  { layer: 'orderBlocks', label: 'pill.orderBlocks', kind: 'smc', section: 'smc-order-blocks' },
  { layer: 'fvg', label: 'pill.fvg', kind: 'smc', section: 'smc-fvg' },
  { layer: 'equal', label: 'pill.equal', kind: 'smc', section: 'smc-equal' },
  { layer: 'strength', label: 'pill.strength', kind: 'smc', section: 'smc-swings' },
  { layer: 'elliott', label: 'tool.elliott', kind: 'advanced', section: 'elliott-core' },
  { layer: 'harmonic', label: 'tool.harmonic', kind: 'advanced', section: 'harmonic-patterns' },
  { layer: 'liquidity', label: 'tool.liquidity', kind: 'advanced', section: 'liquidity-pools' },
  { layer: 'manipulation', label: 'tool.manipulation', kind: 'advanced', section: 'liquidity-manipulation' },
  { layer: 'smt', label: 'institution.smt', kind: 'institutional', section: 'smt-core' },
  { layer: 'powerOfThree', label: 'institution.powerOfThree', kind: 'institutional', section: 'amd-sessions' },
  { layer: 'unicorn', label: 'institution.unicorn', kind: 'institutional', section: 'unicorn-zones' },
];

export default function StrategyPills({ layers, onToggle, onOpenSettings, t }: Props) {
  return (
    <div className="no-scrollbar flex max-w-full items-center gap-1 overflow-x-auto whitespace-nowrap" dir="rtl">
      {PILLS.map((pill) => {
        const active = layers[pill.layer];
        return (
          <div key={pill.layer} data-institutional-pill={pill.kind === 'institutional' ? pill.layer : undefined} className={`four-d-pill four-d-shimmer flex shrink-0 items-center rounded-md border text-[9px] ${active ? 'border-gold/60 bg-panel/90 text-gold shadow-[0_0_8px_rgba(240,185,48,.18)]' : 'dimmed-pill border-line bg-panel/70 text-slate-500'}`}>
            <button
              data-control={pill.layer}
              onClick={() => onToggle(pill.layer)}
              aria-pressed={active}
              className="flex min-h-9 items-center gap-1 px-1.5 py-1"
            >
              {active && <span className="text-[7px] text-gold" translate="no">●</span>}
              {t(pill.label)}
            </button>
            <button
              data-settings={pill.layer}
              onClick={(e) => { e.stopPropagation(); onOpenSettings(pill.kind, pill.section); }}
              aria-label={`${t('flow.settings')} · ${t(pill.label)}`}
              title={`${t('flow.settings')} · ${t(pill.label)}`}
              className="flex h-7 min-h-7 w-7 min-w-7 shrink-0 items-center justify-center border-l border-line text-[10px] text-slate-400 hover:border-gold hover:text-gold"
            >⚙️</button>
          </div>
        );
      })}
    </div>
  );
}
