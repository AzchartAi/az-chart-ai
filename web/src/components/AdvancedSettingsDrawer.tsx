'use client';

import { useEffect, useState } from 'react';
import type { AiConfig } from '@/lib/aiConfluence';
import { DEFAULT_AI_CONFIG } from '@/lib/aiConfluence';
import type { ElliottConfig } from '@/lib/elliott';
import { DEFAULT_ELLIOTT } from '@/lib/elliott';
import { DEFAULT_HARMONIC, HARMONIC_PATTERN_NAMES, type HarmonicConfig } from '@/lib/harmonics';
import { DEFAULT_LIQUIDITY, type LiquidityConfig } from '@/lib/liquidity';
import SettingsDrawer, { Pill } from './SettingsDrawer';

type Translator = (key: string) => string;

export type AdvancedElliottConfig = ElliottConfig & {
  showImpulses?: boolean;
  showDiagonals?: boolean;
  showTriangles?: boolean;
  showFlats?: boolean;
  showComplex?: boolean;
  showAiPath?: boolean;
  aiAutoComplete?: boolean;
};

export interface AdvancedConfig {
  elliott: AdvancedElliottConfig;
  harmonic: HarmonicConfig;
  liquidity: LiquidityConfig;
  ai: AiConfig;
}

export const DEFAULT_ADVANCED: AdvancedConfig = {
  elliott: {
    ...DEFAULT_ELLIOTT,
    enabled: true,
    showImpulses: true,
    showDiagonals: true,
    showTriangles: true,
    showFlats: true,
    showComplex: true,
    showAiPath: true,
    aiAutoComplete: false,
  },
  harmonic: { ...DEFAULT_HARMONIC, enabled: true, patterns: { ...DEFAULT_HARMONIC.patterns } },
  liquidity: { ...DEFAULT_LIQUIDITY, enabled: true },
  ai: { ...DEFAULT_AI_CONFIG, frames: [...DEFAULT_AI_CONFIG.frames], classes: [...DEFAULT_AI_CONFIG.classes] },
};

interface Props {
  open: boolean;
  onClose: () => void;
  onBack?: () => void;
  t: Translator;
  focus?: string | { section: string; seq?: number };
  cfg: AdvancedConfig;
  onChange: (cfg: AdvancedConfig) => void;
  onRescan: () => void;
  /** When set (opened from one school's gear), only that card renders. */
  onlySection?: string | null;
  onlyTitle?: string;
}

const NUMBER_CLASS = 'mt-1 w-full rounded-lg border border-line bg-card px-3 py-2 text-[11px] text-slate-100';
const ACTION_CLASS = 'flex min-h-9 w-full items-center justify-center gap-2 rounded-lg border border-gold/50 bg-gold/10 px-3 text-[11px] text-gold hover:border-gold';

const CARD_IDS = [
  'elliott-core', 'elliott-ai', 'harmonic-patterns', 'liquidity-pools', 'liquidity-manipulation', 'ai-fusion',
] as const;
type CardId = typeof CARD_IDS[number];

export default function AdvancedSettingsDrawer({ open, onClose, onBack, t, focus, cfg, onChange, onRescan, onlySection, onlyTitle }: Props) {
  const [openCards, setOpenCards] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(CARD_IDS.map((id) => [id, true])));
  const focusSection = typeof focus === 'string' ? focus : focus?.section;
  const focusSeq = typeof focus === 'string' ? undefined : focus?.seq;

  useEffect(() => {
    if (!focusSection) return;
    setOpenCards((prev) => (prev[focusSection] ? prev : { ...prev, [focusSection]: true }));
  }, [focusSection, focusSeq]);

  const showCard = (id: string) => !onlySection || onlySection === id;
  const patchElliott = (next: Partial<AdvancedConfig['elliott']>) =>
    onChange({ ...cfg, elliott: { ...cfg.elliott, ...next } });
  const patchHarmonic = (next: Partial<HarmonicConfig>) =>
    onChange({ ...cfg, harmonic: { ...cfg.harmonic, ...next } });
  const patchLiquidity = (next: Partial<LiquidityConfig>) =>
    onChange({ ...cfg, liquidity: { ...cfg.liquidity, ...next } });
  const patchAi = (next: Partial<AiConfig>) =>
    onChange({ ...cfg, ai: { ...cfg.ai, ...next } });

  const enabled = (value: boolean | undefined, fallback = true) => value ?? fallback;

  const card = (id: CardId, title: string, children: React.ReactNode) => (
    <details
      className={`four-d-setting-card four-d-card${focusSection === id ? ' ring-2 ring-gold/60' : ''}`}
      data-setting-card="true"
      data-setting-card-id={id}
      data-group={id}
      data-section={id}
      open={Boolean(openCards[id])}
      onToggle={(event) => {
        const nextOpen = event.currentTarget.open;
        setOpenCards((prev) => ({ ...prev, [id]: nextOpen }));
      }}
    >
      <summary className="four-d-setting-summary" aria-expanded={Boolean(openCards[id])}>
        <span className="text-[11px] font-bold text-slate-200">{title}</span>
        <span className="four-d-setting-chevron" translate="no">▾</span>
      </summary>
      <div className="four-d-setting-body">{children}</div>
    </details>
  );

  return (
    <SettingsDrawer
      open={open}
      onClose={onClose}
      onBack={onBack}
      title={onlyTitle || (onlySection ? ({
        'elliott-core': t('tool.elliott'),
        'elliott-ai': t('tool.aiComplete'),
        'harmonic-patterns': t('tool.harmonic'),
        'liquidity-pools': t('tool.liquidity'),
        'liquidity-manipulation': t('tool.manipulation'),
        'ai-fusion': t('ai.title'),
      } as Record<string, string>)[onlySection] || t('hub.advanced') : t('hub.advanced'))}
      t={t}
      focusSection={focusSection}
      focusSeq={focusSeq}
    >
      {showCard('elliott-core') && card('elliott-core', t('tool.elliott'), (
        <>
          <div className="space-y-2">
            <Toggle label={t('elliott.impulses')} value={enabled(cfg.elliott.showImpulses)} onChange={(value) => patchElliott({ showImpulses: value })} t={t} />
            <Toggle label={t('elliott.diagonals')} value={enabled(cfg.elliott.showDiagonals)} onChange={(value) => patchElliott({ showDiagonals: value })} t={t} />
            <Toggle label={t('elliott.triangles')} value={enabled(cfg.elliott.showTriangles)} onChange={(value) => patchElliott({ showTriangles: value })} t={t} />
            <Toggle label={t('elliott.flats')} value={enabled(cfg.elliott.showFlats)} onChange={(value) => patchElliott({ showFlats: value })} t={t} />
            <Toggle label={t('elliott.complex')} value={enabled(cfg.elliott.showComplex)} onChange={(value) => patchElliott({ showComplex: value })} t={t} />
          </div>
          <label className="mt-3 block text-[10px] text-slate-400" dir="ltr">
            {t('elliott.swing')}
            <input
              aria-label={t('elliott.swing')}
              type="number"
              min="2"
              max="20"
              value={cfg.elliott.swingLength}
              onChange={(event) => patchElliott({ swingLength: Math.max(2, Math.min(20, Number(event.target.value) || DEFAULT_ELLIOTT.swingLength)) })}
              className={NUMBER_CLASS}
            />
          </label>
          <div className="mt-3 grid grid-cols-2 gap-2" dir="ltr">
            <label className="block text-[10px] text-slate-400">
              {t('elliott.fibMin')}
              <input
                aria-label={t('elliott.fibMin')}
                type="number"
                min="1"
                max="5"
                step="0.001"
                value={cfg.elliott.fibMin}
                onChange={(event) => patchElliott({ fibMin: Math.max(1, Math.min(5, Number(event.target.value) || DEFAULT_ELLIOTT.fibMin)) })}
                className={NUMBER_CLASS}
              />
            </label>
            <label className="block text-[10px] text-slate-400">
              {t('elliott.fibMax')}
              <input
                aria-label={t('elliott.fibMax')}
                type="number"
                min="1"
                max="5"
                step="0.001"
                value={cfg.elliott.fibMax}
                onChange={(event) => patchElliott({ fibMax: Math.max(1, Math.min(5, Number(event.target.value) || DEFAULT_ELLIOTT.fibMax)) })}
                className={NUMBER_CLASS}
              />
            </label>
          </div>
        </>
      ))}

      {showCard('elliott-ai') && card('elliott-ai', t('tool.aiComplete'), (
        <>
          <div className="space-y-2">
            <Toggle label={t('elliott.showPath')} value={enabled(cfg.elliott.showAiPath)} onChange={(value) => patchElliott({ showAiPath: value })} t={t} />
            <Toggle label={t('elliott.autoComplete')} value={enabled(cfg.elliott.aiAutoComplete)} onChange={(value) => patchElliott({ aiAutoComplete: value })} t={t} />
          </div>
          <button type="button" onClick={onRescan} className={`${ACTION_CLASS} mt-3`}>
            <span translate="no">✦</span><span>{t('ai.completeNow')}</span>
          </button>
        </>
      ))}

      {showCard('harmonic-patterns') && card('harmonic-patterns', t('tool.harmonic'), (
        <>
          <div className="flex flex-wrap gap-2" dir="ltr">
            {HARMONIC_PATTERN_NAMES.map((name) => (
              <Pill
                key={name}
                active={cfg.harmonic.patterns[name]}
                onClick={() => patchHarmonic({ patterns: { ...cfg.harmonic.patterns, [name]: !cfg.harmonic.patterns[name] } })}
              >
                {name}
              </Pill>
            ))}
          </div>
          <label className="mt-3 block text-[10px] text-slate-400" dir="ltr">
            {t('harmonic.tolerance')}
            <input
              aria-label={t('harmonic.tolerance')}
              type="range"
              min="0.05"
              max="5"
              step="0.05"
              value={cfg.harmonic.tolerancePct}
              onChange={(event) => patchHarmonic({ tolerancePct: Number(event.target.value) })}
              className="mt-1 w-full accent-gold"
            />
            <span className="mt-1 block text-left text-[10px] text-gold">{cfg.harmonic.tolerancePct.toFixed(2)}%</span>
          </label>
          <label className="mt-3 block text-[10px] text-slate-400" dir="ltr">
            {t('harmonic.max')}
            <input
              aria-label={t('harmonic.max')}
              type="number"
              min="1"
              max="50"
              value={cfg.harmonic.maxPatterns}
              onChange={(event) => patchHarmonic({ maxPatterns: Math.max(1, Math.min(50, Number(event.target.value) || DEFAULT_HARMONIC.maxPatterns)) })}
              className={NUMBER_CLASS}
            />
          </label>
        </>
      ))}

      {showCard('liquidity-pools') && card('liquidity-pools', t('tool.liquidity'), (
        <>
          <label className="block text-[10px] text-slate-400" dir="ltr">
            {t('liquidity.tolerance')}
            <input
              aria-label={t('liquidity.tolerance')}
              type="range"
              min="0.05"
              max="2"
              step="0.05"
              value={cfg.liquidity.tolerancePct}
              onChange={(event) => patchLiquidity({ tolerancePct: Number(event.target.value) })}
              className="mt-1 w-full accent-gold"
            />
            <span className="mt-1 block text-left text-[10px] text-gold">{cfg.liquidity.tolerancePct.toFixed(2)}%</span>
          </label>
          <label className="mt-3 block text-[10px] text-slate-400" dir="ltr">
            {t('liquidity.touches')}
            <input
              aria-label={t('liquidity.touches')}
              type="number"
              min="1"
              max="10"
              value={cfg.liquidity.minTouches}
              onChange={(event) => patchLiquidity({ minTouches: Math.max(1, Math.min(10, Number(event.target.value) || DEFAULT_LIQUIDITY.minTouches)) })}
              className={NUMBER_CLASS}
            />
          </label>
          <label className="mt-3 block text-[10px] text-slate-400" dir="ltr">
            {t('liquidity.volumeMul')}
            <input
              aria-label={t('liquidity.volumeMul')}
              type="number"
              min="1"
              max="6"
              step="0.1"
              value={cfg.liquidity.volumeMultiplier}
              onChange={(event) => patchLiquidity({ volumeMultiplier: Math.max(1, Math.min(6, Number(event.target.value) || DEFAULT_LIQUIDITY.volumeMultiplier)) })}
              className={NUMBER_CLASS}
            />
          </label>
        </>
      ))}

      {showCard('liquidity-manipulation') && card('liquidity-manipulation', t('tool.manipulation'), (
        <Toggle label={t('liquidity.manipulation')} value={cfg.liquidity.manipulationEnabled} onChange={(value) => patchLiquidity({ manipulationEnabled: value })} t={t} />
      ))}

      {showCard('ai-fusion') && card('ai-fusion', t('ai.title'), (
        <>
          <Toggle label={t('ai.title')} value={enabled(cfg.ai.enabled)} onChange={(value) => patchAi({ enabled: value })} t={t} />
          <label className="mt-3 block text-[10px] text-slate-400" dir="ltr">
            Min probability / الحد الأدنى
            <input
              aria-label="Min probability"
              type="number"
              min="50"
              max="99"
              value={cfg.ai.minProbability}
              onChange={(event) => patchAi({ minProbability: Math.max(50, Math.min(99, Number(event.target.value) || DEFAULT_AI_CONFIG.minProbability)) })}
              className={NUMBER_CLASS}
            />
          </label>
          <div className="mt-3 grid grid-cols-2 gap-2" dir="ltr">
            <label className="block text-[10px] text-slate-400">
              Tolerance % / التسامح
              <input
                aria-label="Tolerance %"
                type="number"
                min="0.05"
                max="3"
                step="0.05"
                value={cfg.ai.tolerancePct}
                onChange={(event) => patchAi({ tolerancePct: Math.max(0.05, Math.min(3, Number(event.target.value) || DEFAULT_AI_CONFIG.tolerancePct)) })}
                className={NUMBER_CLASS}
              />
            </label>
            <label className="block text-[10px] text-slate-400">
              Time window / نافذة الزمن
              <input
                aria-label="Time window"
                type="number"
                min="0"
                max="20"
                value={cfg.ai.timeWindowBars}
                onChange={(event) => patchAi({ timeWindowBars: Math.max(0, Math.min(20, Number(event.target.value) || 0)) })}
                className={NUMBER_CLASS}
              />
            </label>
          </div>
          <p className="mt-3 text-[9px] leading-4 text-slate-500" translate="no">
            {cfg.ai.frames.join(' · ')} · {cfg.ai.classes.join(' · ')}
          </p>
          <button type="button" onClick={onRescan} className={`${ACTION_CLASS} mt-3`}>
            <span translate="no">✦</span><span>{t('ai.completeNow')}</span>
          </button>
        </>
      ))}
    </SettingsDrawer>
  );
}

function Toggle({ label, value, onChange, t }: { label: string; value: boolean; onChange: (value: boolean) => void; t: Translator }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!value)}
      aria-pressed={value}
      className={`flex min-h-9 min-w-9 w-full items-center justify-between rounded-lg border px-3 py-2 text-[11px] transition ${value
        ? 'border-purple-400 bg-purple-500/15 text-purple-100'
        : 'border-line bg-card text-slate-400'}`}
    >
      <span>{label}</span>
      <span className={`rounded px-2 py-0.5 text-[9px] ${value ? 'bg-purple-500/30 text-purple-100' : 'bg-slate-700 text-slate-300'}`}>
        {value ? t('common.on') : t('common.off')}
      </span>
    </button>
  );
}
