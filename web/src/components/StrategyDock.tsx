'use client';

import StrategyPills, { type StrategyKind, type StrategyLayers } from '@/components/StrategyPills';

interface Props {
  layers: StrategyLayers;
  onToggle: (layer: keyof StrategyLayers) => void;
  onOpenSettings: (kind: StrategyKind, section?: string) => void;
  onOpenAnalysis: () => void;
  onToggleWatchlist: () => void;
  onCustomize: () => void;
  onAutoScan: () => void;
  onOpenAi: () => void;
  t: (key: string) => string;
  lang: 'ar' | 'en';
}

export default function StrategyDock({ layers, onToggle, onOpenSettings, onOpenAnalysis, onToggleWatchlist, onCustomize, onAutoScan, onOpenAi, t, lang }: Props) {
  const actions = [
    { id: 'analysis', icon: '📊', label: 'التحليل / Analysis', onClick: onOpenAnalysis },
    { id: 'watchlist', icon: '★', label: 'القوائم / Watchlist', onClick: onToggleWatchlist },
    { id: 'customize', icon: '⚙', label: 'تخصيص / Customize', onClick: onCustomize },
    { id: 'scan', icon: '🔍', label: 'مسح / Auto-Scan', onClick: onAutoScan },
    { id: 'ai', icon: '🧠', label: 'AI', onClick: onOpenAi },
  ] as const;

  return (
    <div className="four-d-dock four-d-card four-d-shimmer shrink-0" data-strategy-dock="true" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
      <StrategyPills layers={layers} onToggle={onToggle} onOpenSettings={onOpenSettings} t={t} />
      <span className="h-8 w-px shrink-0 bg-line" aria-hidden />
      {actions.map((action) => (
        <button
          key={action.id}
          data-dock-action={action.id}
          {...{ [`data-dock-${action.id}`]: true }}
          onClick={action.onClick}
          title={action.label}
          aria-label={action.label}
          className="four-d-button four-d-tilt flex min-h-9 shrink-0 items-center gap-1 rounded-lg px-2 text-[9px] font-bold text-slate-200"
        >
          <span aria-hidden className="text-[11px] leading-none">{action.icon}</span>
          <span translate="no">{action.label}</span>
        </button>
      ))}
    </div>
  );
}
