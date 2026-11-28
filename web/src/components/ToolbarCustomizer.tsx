'use client';

import SettingsDrawer from './SettingsDrawer';

export type ToolbarTool =
  | 'gann'
  | 'gplLines'
  | 'smc'
  | 'solarTiming'
  | 'sniper'
  | 'profile'
  | 'delta'
  | 'sweep'
  | 'replay'
  | 'presets'
  | 'fullScreen'
  | 'elliott'
  | 'harmonic'
  | 'liquidity'
  | 'manipulation'
  | 'aiComplete'
  | 'ai';

export type ToolbarVisibility = Record<ToolbarTool, boolean>;

export const DEFAULT_VISIBILITY: ToolbarVisibility = {
  gann: true,
  gplLines: true,
  smc: true,
  solarTiming: true,
  sniper: true,
  profile: true,
  delta: true,
  sweep: true,
  replay: true,
  presets: true,
  fullScreen: true,
  elliott: true,
  harmonic: true,
  liquidity: true,
  manipulation: true,
  aiComplete: false,
  ai: true,
};

const TOOLS: { id: ToolbarTool; glyph: string; labelKey: string }[] = [
  { id: 'gann', glyph: '📐', labelKey: 'tool.gann' },
  { id: 'gplLines', glyph: '🪐', labelKey: 'tool.gpl' },
  { id: 'smc', glyph: '📊', labelKey: 'tool.smc' },
  { id: 'solarTiming', glyph: '☉', labelKey: 'tool.solar' },
  { id: 'sniper', glyph: '🎯', labelKey: 'tool.sniper' },
  { id: 'profile', glyph: '📊', labelKey: 'tool.profile' },
  { id: 'delta', glyph: '⚖️', labelKey: 'tool.delta' },
  { id: 'sweep', glyph: '⚡', labelKey: 'tool.sweep' },
  { id: 'replay', glyph: '⏪', labelKey: 'tool.replay' },
  { id: 'presets', glyph: '▤', labelKey: 'tool.presets' },
  { id: 'fullScreen', glyph: '⛶', labelKey: 'tool.fullscreen' },
  { id: 'elliott', glyph: '🌊', labelKey: 'tool.elliott' },
  { id: 'harmonic', glyph: '🌀', labelKey: 'tool.harmonic' },
  { id: 'liquidity', glyph: '💧', labelKey: 'tool.liquidity' },
  { id: 'manipulation', glyph: '🚨', labelKey: 'tool.manipulation' },
  { id: 'aiComplete', glyph: '🤖', labelKey: 'tool.aiComplete' },
  { id: 'ai', glyph: '🧠', labelKey: 'tool.ai' },
];

interface Props {
  open: boolean;
  onClose: () => void;
  value: ToolbarVisibility;
  onChange: (next: ToolbarVisibility) => void;
  t: (key: string) => string;
}

export default function ToolbarCustomizer({ open, onClose, value, onChange, t }: Props) {
  const setAll = (flag: boolean) => onChange(Object.fromEntries(TOOLS.map((tool) => [tool.id, flag])) as ToolbarVisibility);

  return (
    <SettingsDrawer open={open} onClose={onClose} title={t('customize.title')} subtitle={t('customize.hint')} t={t}>
      <div className="grid gap-2">
        {TOOLS.map((tool) => {
          const active = value[tool.id];
          return (
            <button
              key={tool.id}
              onClick={() => onChange({ ...value, [tool.id]: !active })}
              aria-pressed={active}
              aria-label={`${t('customize.showHide')} ${t(tool.labelKey)}`}
              className={`flex min-h-9 items-center justify-between rounded-lg border px-3 text-[11px] transition ${active ? 'border-gold/60 bg-gold/10 text-gold shadow-[0_0_10px_rgba(240,185,48,.25)]' : 'border-line bg-card text-slate-500'}`}
            >
              <span className="flex items-center gap-2" translate="no"><span>{tool.glyph}</span>{t(tool.labelKey)}</span>
              <span className={`text-[9px] ${active ? 'text-gold' : 'text-slate-500'}`}>{active ? t('common.on') : t('common.off')}</span>
            </button>
          );
        })}
      </div>
      <div className="mt-4 grid grid-cols-3 gap-2">
        <button onClick={() => setAll(true)} className="min-h-9 rounded-lg border border-green-500/50 bg-green-500/10 px-2 text-[10px] text-green-300">{t('customize.enableAll')}</button>
        <button onClick={() => setAll(false)} className="min-h-9 rounded-lg border border-slate-600 px-2 text-[10px] text-slate-400">{t('customize.disableAll')}</button>
        <button onClick={() => onChange({ ...DEFAULT_VISIBILITY })} className="min-h-9 rounded-lg border border-purple-400/50 bg-purple-500/10 px-2 text-[10px] text-purple-300">{t('customize.reset')}</button>
      </div>
      <p className="mt-3 text-[10px] leading-4 text-slate-500">{t('customize.safe')}</p>
    </SettingsDrawer>
  );
}
