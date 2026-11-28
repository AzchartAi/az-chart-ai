'use client';

import SettingsDrawer from '@/components/SettingsDrawer';
import { isInstitutionalSchool } from '@/lib/aiConfluence';
import type { AiSetup } from '@/lib/aiConfluence';
import type { AutoScanResult } from '@/lib/autoScan';

interface Props {
  open: boolean;
  onClose: () => void;
  autoScan: AutoScanResult | null;
  setups: AiSetup[];
  insight: string;
  trendDirection: string;
  gaugeRotation: number;
  astroEvents: { pair: string; window: string }[];
  topProbability: number;
  onAutoScan: () => void;
  onRunAi: () => void;
  onOpenAi: () => void;
  /** Switch the live chart timeframe directly from the analysis dashboard. */
  onFrame?: (frame: string) => void;
  onJump?: (setup: AiSetup) => void;
  t: (key: string) => string;
}

const ANALYSIS_FRAMES = ['15m', '1H', '4H', '1D', '1W'];
const SCHOOL_LABEL_KEYS: Record<string, string> = {
  gann: 'chartLabel',
  elliott: 'tool.elliott',
  harmonic: 'tool.harmonic',
  liquidity: 'tool.liquidity',
  manipulation: 'tool.manipulation',
  momentum: 'tool.liquidity',
  fusion: 'tool.ai',
  smt: 'institution.smtShort',
  powerofthree: 'institution.powerOfThreeShort',
  amd: 'institution.powerOfThreeShort',
  unicorn: 'institution.unicornShort',
};

function schoolLabel(school: string, t: (key: string) => string): string {
  const key = String(school ?? '').trim().toLowerCase().replace(/[\s_-]/g, '');
  if (isInstitutionalSchool(key) || SCHOOL_LABEL_KEYS[key]) {
    return t(SCHOOL_LABEL_KEYS[key] ?? (key === 'amd' || key === 'powerofthree'
      ? 'institution.powerOfThreeShort'
      : key === 'unicorn' ? 'institution.unicornShort' : 'institution.smtShort'));
  }
  return school;
}

export default function AnalysisDashboardDrawer({
  open, onClose, autoScan, setups, insight, trendDirection, gaugeRotation, astroEvents, topProbability,
  onAutoScan, onRunAi, onOpenAi, onFrame, onJump, t,
}: Props) {
  const fusedSetups = setups.filter((setup) => setup?.stage === 'fusion' || /^(auto-)?fusion-/.test(String(setup?.id ?? '')));
  const topSetups = (fusedSetups.length ? fusedSetups : setups).slice(0, 5);
  const probability = autoScan?.topProbability ?? setups[0]?.probability ?? topProbability ?? 0;
  const trendLabel = trendDirection === 'flat' ? t('analysis.flat')
    : trendDirection === 'down' ? t('analysis.down') : t('analysis.up');

  return (
    <SettingsDrawer open={open} onClose={onClose} title={t('analysis.drawerTitle')} t={t}>
      <div className="glass-3d space-y-3 rounded-xl border border-line bg-panel p-4 pb-20 md:pb-4" data-analysis-dashboard>
        <div className="flex items-center justify-between">
          <h2 className="text-[11px] font-bold text-gold">{t('analysis.title')}</h2>
          <span className="rounded border border-gold/40 px-1.5 py-0.5 text-[9px] text-gold" translate="no">{probability}%</span>
        </div>
        <div className="rounded border border-line bg-card/50 px-2 py-1" data-analysis-frames>
          <span className="mb-1 block text-[9px] text-slate-500">{t('analysis.frames')}</span>
          <div className="flex flex-wrap items-center gap-1">
            {ANALYSIS_FRAMES.map((frame) => (
              <button
                key={frame}
                type="button"
                data-analysis-frame={frame}
                aria-label={`${t('analysis.frames')} ${frame}`}
                onClick={() => onFrame?.(frame)}
                className="rounded border border-line bg-ink/60 px-1.5 py-0.5 text-[9px] text-slate-300 hover:border-gold hover:text-gold"
                translate="no"
              >
                {frame}
              </button>
            ))}
          </div>
        </div>
        <div className="flex items-center justify-between gap-2 text-[9px] text-slate-400">
          <span data-analysis-stage="2" className="rounded border border-purple-400/50 px-1.5 py-0.5 text-purple-100">{t('analysis.stage2')}</span>
          <span className="text-slate-500" translate="no">{autoScan?.signals?.length ?? 0} · {autoScan?.institutionalSummary?.total ?? 0}</span>
        </div>

        <div className="rounded-lg border border-line bg-card/60 p-3" data-analysis-section="trend-gauge">
          <div className="mb-2 flex items-center justify-between text-[10px]">
            <span className="text-slate-400">{t('analysis.trendGauge')}</span>
            <span className="font-bold text-gold">{trendLabel} · {Math.abs(gaugeRotation).toFixed(0)}°</span>
          </div>
          <div className="relative mx-auto h-14 w-32 overflow-hidden rounded-t-full border border-line bg-ink">
            <div className="absolute bottom-1 left-1/2 h-12 w-1 origin-bottom -translate-x-1/2 rounded-full bg-gradient-to-t from-[#B45309] via-[#F59E0B] to-[#FDE68A] shadow-[0_0_12px_rgba(245,158,11,.6)]"
              style={{ transform: `translateX(-50%) rotate(${gaugeRotation}deg)` }} />
          </div>
          <p className="mt-2 text-[9px] leading-4 text-slate-500" translate="no">{insight}</p>
        </div>

        <div className="space-y-2" data-analysis-section="ai-cards">
          <div className="flex items-center justify-between text-[10px]">
            <span className="font-bold text-gold">{t('analysis.aiLink')}</span>
            <button onClick={onAutoScan} className="rounded border border-purple-400/60 px-2 py-1 text-[9px] text-purple-100">{t('analysis.autoScan')}</button>
          </div>
          {topSetups.length === 0 && <p className="text-[10px] text-slate-500">{t('analysis.noSetups')}</p>}
          {topSetups.map((setup) => (
            <button
              key={setup.id}
              onClick={() => (onJump ? onJump(setup) : onOpenAi())}
              data-analysis-ai-card={setup.probability}
              data-analysis-setup={setup.id}
              data-analysis-price={`${setup.entry.low} → ${setup.tp1} / ${setup.tp2} · SL ${setup.sl}`}
              data-jump={onJump ? 'true' : 'false'}
              data-stage={setup.stage ?? 'fusion'}
              data-timeframe={setup.timeframe ?? setup.frame}
              data-range={setup.range ?? 'live'}
              className="block w-full rounded-lg border border-gold/30 bg-gold/5 p-2 text-right hover:border-gold"
            >
              <span className="flex items-center justify-between text-[10px]">
                <b className="text-gold" translate="no">{setup.probability}%</b>
                <span className="text-slate-400" translate="no">{setup.symbol} · {setup.timeframe ?? setup.frame} · {setup.range ?? 'live'}</span>
              </span>
              <span className="mt-1 block text-[9px] text-slate-400" translate="no">
                ${setup.entry.low.toFixed(2)} → ${setup.tp1.toFixed(2)} / ${setup.tp2.toFixed(2)} · SL ${setup.sl.toFixed(2)}
              </span>
              <span className="mt-1 block text-[9px] text-purple-100" data-analysis-schools translate="no">
                {(setup.confirmingSchools?.length ? setup.confirmingSchools : setup.schools.map((school) => school.school))
                  .map((school) => schoolLabel(school, t)).join(' + ')}
              </span>
            </button>
          ))}
        </div>

        <div className="rounded-lg border border-line bg-card/60 p-3" data-analysis-section="astro-events">
          <div className="mb-2 text-[10px] font-bold text-gold">{t('analysis.astroEvents')}</div>
          {astroEvents.length === 0 && <p className="text-[9px] text-slate-500">{t('analysis.noEvents')}</p>}
          {astroEvents.map((event, index) => (
            <div key={`${event.pair}-${index}`} className="flex items-center justify-between border-t border-line py-1 text-[9px] text-slate-400">
              <span translate="no">{event.pair}</span>
              <span className="text-gold" translate="no">{event.window}</span>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button onClick={onRunAi} className="min-h-9 rounded-lg border border-blue/60 bg-blue/10 py-2 text-[11px] font-bold text-blue">✦ {t('ai.draw')}</button>
          <button onClick={onRunAi} className="min-h-9 rounded-lg border border-purple-400/60 bg-purple-500/10 py-2 text-[11px] font-bold text-purple-100">🤖 {t('ai.completeNow')}</button>
          <button data-dashboard-ai="true" onClick={onOpenAi} className="col-span-2 min-h-9 rounded-lg border border-gold/60 bg-gold/10 py-2 text-[11px] font-bold text-gold">🧠 {t('tool.ai')}</button>
        </div>
      </div>
    </SettingsDrawer>
  );
}
