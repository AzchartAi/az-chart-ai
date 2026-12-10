'use client';

import { useMemo, useState } from 'react';
import { DEFAULT_AI_CONFIG, displayFrame, validInstitutionalSchool, type AiConfig, type AiSchoolHit, type AiSetup } from '@/lib/aiConfluence';
import { runAutoScan, type AutoScanResult, type AutoScanSignal } from '@/lib/autoScan';
import type { MarketContextResult } from '@/lib/marketContext';
import SettingsDrawer, { Group, Pill } from './SettingsDrawer';

type Translator = (key: string) => string;

interface Props {
  open: boolean;
  onClose: () => void;
  onBack?: () => void;
  t: Translator;
  setups: AiSetup[];
  config: AiConfig;
  onConfig: (config: AiConfig) => void;
  onRescan: () => void;
  market: MarketContextResult | null;
  status: string;
  focus?: string | { section: string; seq?: number };
  scan?: AutoScanResult | null;
  frameStats?: Array<{ frame: string; setups: number; winRate: number; dominant: string }>;
  trendDirection?: string;
  gaugeRotation?: number;
  astroEvents?: Array<{ pair: string; window: string }>;
  insight?: string;
  livePrice?: number;
  livePrices?: Record<string, number>;
  currentSymbolKey?: string;
  /** One jump callback is used for both fused cards and Stage 1 signal rows. */
  onJump?: (setup: AiSetup) => void;
}

const TIER_LABELS: Record<AiSetup['tier'], string> = {
  ULTRA: 'ai.tier.ultra',
  HIGH: 'ai.tier.high',
  VALIDATED: 'ai.tier.validated',
};

const FRAME_ORDER = ['15m', '1H', '4H', '1D', '1W'] as const;

const SCHOOL_LABEL_KEYS: Record<string, string> = {
  gann: 'tool.gann',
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

const schoolLabel = (school: string, t: Translator) => {
  const key = String(school ?? '').trim().toLowerCase().replace(/[\s_-]/g, '');
  const labelKey = validInstitutionalSchool(key)
    ? (key === 'unicorn' || key === 'unicornsetup' || key === 'breaker'
      ? 'institution.unicornShort'
      : key === 'smt' || key === 'smtdivergence' || key === 'intermarketdivergence'
        ? 'institution.smtShort' : 'institution.powerOfThreeShort')
    : SCHOOL_LABEL_KEYS[key];
  return labelKey ? t(labelKey) : school;
};

const priceText = (value: number) => (Number.isFinite(value)
  ? `$${value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
  : '—');

/** Convert a Stage 1 scan signal into a lightweight AiSetup for chart jumping. */
function setupFromSignal(signal: AutoScanSignal): AiSetup {
  const price = Number.isFinite(signal.price) && signal.price > 0 ? signal.price : 1;
  const entry = signal.entry ?? { low: price * 0.999, high: price * 1.001 };
  const timeframe = signal.timeframe ?? displayFrame(signal.frame);
  const confirming = signal.confirmingSchools?.length ? signal.confirmingSchools : [signal.school];
  return {
    id: signal.id,
    symbol: signal.symbol,
    frame: signal.frame,
    direction: signal.direction,
    probability: signal.probability,
    tier: signal.probability >= 90 ? 'ULTRA' : signal.probability >= 80 ? 'HIGH' : 'VALIDATED',
    zone: { low: entry.low * 0.999, high: entry.high * 1.001 },
    entry,
    tp1: signal.tp1 ?? price * 1.012,
    tp2: signal.tp2 ?? price * 1.024,
    sl: signal.sl ?? price * 0.992,
    schools: confirming.map((name, index) => ({
      school: validInstitutionalSchool(name)
        ?? (name === 'gann' || name === 'elliott' || name === 'harmonic' || name === 'liquidity'
          || name === 'momentum' || name === 'manipulation' ? name as AiSchoolHit['school'] : 'gann'),
      label: name,
      detail: signal.detail,
      price,
      index: signal.setupIndex + index,
    })),
    manipulation: confirming.includes('manipulation') ? 'warning' : 'none',
    note: signal.detail,
    historicalScore: 0,
    time: '',
    stage: 'independent',
    range: signal.range ?? 'live',
    timeframe,
    chartFrame: signal.chartFrame ?? signal.frame,
    symbolKey: signal.symbolKey ?? signal.symbol,
    targetIndex: signal.setupIndex,
    historicalRange: signal.historicalRange,
    confirmingSchools: confirming,
    warningText: confirming.includes('manipulation') ? signal.detail : undefined,
    timeProjection: signal.timeWindow,
  };
}

export default function AiAnalysisDrawer({
  open, onClose, onBack, t, setups, config, onConfig, onRescan, market, status, focus, scan, onJump, frameStats, trendDirection, gaugeRotation, astroEvents, insight, livePrice, livePrices, currentSymbolKey,
}: Props) {
  const effectiveScan = useMemo(() => scan ?? (market ? runAutoScan(market) : null), [scan, market]);
  const scanned = market?.scanned ?? 0;
  const analogs = market?.analogs?.length ?? 0;
  const frameOptions = Array.from(new Set([...DEFAULT_AI_CONFIG.frames, ...config.frames]));
  const classOptions = Array.from(new Set([...DEFAULT_AI_CONFIG.classes, ...config.classes]));
  const fusedSetups = setups.filter((setup) => setup?.stage === 'fusion'
    || /^(auto-)?fusion-/.test(String(setup?.id ?? '')));
  const cardSetups = fusedSetups.length ? fusedSetups : setups;
  const independentSignals = (effectiveScan?.signals ?? []).filter((signal) => signal && signal.stage !== 'fusion');
  const independentCount = effectiveScan?.stageSummary?.independent ?? independentSignals.length;
  const fusionCount = effectiveScan?.stageSummary?.fusion ?? (effectiveScan?.signals ?? []).filter((signal) => signal?.stage === 'fusion').length;
  const stageFrames = effectiveScan?.stageSummary?.frames?.length ? effectiveScan.stageSummary.frames : FRAME_ORDER;
  const [aiTab, setAiTab] = useState<'past' | 'future' | 'omni'>('omni');
  const [selectedSymbols, setSelectedSymbols] = useState<string[] | null>(null);
  const symbolKeyOf = (row: any) => String(row?.symbolKey || row?.symbol || '').toUpperCase().replace(/(USDT|USD)$/, '');
  const CANONICAL_SYMBOLS = ['BTC', 'ETH', 'SOL', 'BNB', 'XRP', 'ADA', 'AVAX', 'LINK', 'DOT', 'GOLD', 'XAU', 'SILVER', 'XAG', 'US500', 'NAS100'];
  const presentSymbols = CANONICAL_SYMBOLS.filter((sym) =>
    setups.some((st) => symbolKeyOf(st) === sym) || independentSignals.some((sg) => symbolKeyOf(sg) === sym));
  const assetClassOf = (sym: string) => (sym === 'GOLD' || sym === 'XAU' || sym === 'SILVER' || sym === 'XAG' ? 'Gold/Metals' : sym === 'US500' || sym === 'NAS100' ? 'US Indices' : 'Crypto');
  const toggleSymbolFilter = (sym: string) => {
    setSelectedSymbols((prev) => {
      const base = prev ?? presentSymbols;
      const next = base.includes(sym) ? base.filter((x) => x !== sym) : [...base, sym];
      return next.length === presentSymbols.length ? null : next;
    });
  };
  const [collapsed, setCollapsed] = useState(false);
  const livePriceOf = (setup: any): number | undefined => {
    const key = symbolKeyOf(setup);
    const byTicker = livePrices?.[`${key}USDT`] ?? livePrices?.[key];
    if (Number.isFinite(byTicker) && (byTicker as number) > 0) return byTicker as number;
    if (currentSymbolKey && key === currentSymbolKey.toUpperCase() && livePrice && livePrice > 0) return livePrice;
    return undefined;
  };
  const isStaleSetup = (setup: any): boolean => {
    const live = livePriceOf(setup);
    const mid = (Number(setup?.entry?.low) + Number(setup?.entry?.high)) / 2;
    if (!live || !Number.isFinite(mid) || mid <= 0) return false;
    return Math.abs(mid - live) / live > 0.05;
  };
  const visibleSetups = (aiTab === 'past'
    ? setups.filter((setup) => setup.range === 'historical')
    : aiTab === 'future'
      ? setups.filter((setup) => setup.range !== 'historical' && !isStaleSetup(setup))
      : cardSetups).filter((setup) => !selectedSymbols || selectedSymbols.includes(symbolKeyOf(setup)));
  const sortedSetups = visibleSetups.slice().sort((a, b) => {
    const ca = assetClassOf(symbolKeyOf(a)); const cb = assetClassOf(symbolKeyOf(b));
    const classRank = (c: string) => (c === 'Crypto' ? 0 : c === 'Gold/Metals' ? 1 : 2);
    const cr = classRank(ca) - classRank(cb);
    if (cr) return cr;
    const sr = CANONICAL_SYMBOLS.indexOf(symbolKeyOf(a)) - CANONICAL_SYMBOLS.indexOf(symbolKeyOf(b));
    if (sr) return sr;
    const st = Number(isStaleSetup(a)) - Number(isStaleSetup(b));
    if (st) return st;
    return (b.probability ?? 0) - (a.probability ?? 0);
  });
  const groupKeyOf = (setup: any) => `${assetClassOf(symbolKeyOf(setup))} · ${symbolKeyOf(setup)}`;

  const toggleList = (key: 'frames' | 'classes', value: string) => {
    const current = config[key];
    onConfig({
      ...config,
      [key]: current.includes(value) ? current.filter((entry) => entry !== value) : [...current, value],
    });
  };

  return (
    <div className="ai-drawer-slim [&_aside]:max-w-[420px]" data-ai-drawer-slim="true">
      <SettingsDrawer
        open={open}
        onClose={onClose}
        onBack={onBack}
        title={t('ai.title')}
        t={t}
        focusSection={typeof focus === 'string' ? focus : focus?.section}
        focusSeq={typeof focus === 'string' ? undefined : focus?.seq}
      >
        <div data-key="ai-drawer" className={`space-y-4 ${collapsed ? 'ai-drawer-collapsed' : ''}`} data-ai-collapsed={collapsed ? 'true' : 'false'}>
          <button
            type="button"
            className="ai-collapse-button"
            data-ai-collapse="true"
            aria-expanded={!collapsed}
            onClick={() => setCollapsed((value) => !value)}
          >
            {collapsed ? '▤ توسيع التحليل' : '▁ طي التحليل'}
          </button>
          {!collapsed && (
          <>
          <div className="flex flex-wrap items-center gap-3 text-[10px] text-slate-400" data-ai-summary>
            <span className="ai-verified-badge" data-verified-badge="true" translate="no">✓ VERIFIED</span>
            <span>{t('ai.scanned')}: <b className="text-gold" data-ai-scanned={scanned}>{scanned}</b></span>
            <span>{t('ai.analogs')}: <b className="text-gold" data-ai-analogs={analogs}>{analogs}</b></span>
          </div>
          <div className="flex flex-wrap items-center gap-2 rounded-lg border border-line bg-card/60 p-2 text-[9px] text-slate-400" data-ai-stage-summary>
            <span className="text-slate-200" translate="no">
              {t('analysis.stage1')}:
              <b className="mx-1 text-gold" data-ai-stage1-count={independentCount}>{independentCount}</b>
            </span>
            <span className="text-slate-200" translate="no">
              {t('analysis.stage2')}:
              <b className="mx-1 text-gold" data-ai-stage2-count={fusionCount}>{fusionCount}</b>
            </span>
            <span className="text-slate-200" translate="no">
              {t('institution.hits')}:
              <b className="mx-1 text-gold" data-ai-institutional-count={effectiveScan?.institutionalSummary?.total ?? 0}>{effectiveScan?.institutionalSummary?.total ?? 0}</b>
            </span>
            <span className="inline-flex flex-wrap gap-1" data-ai-stage-frames>
              {stageFrames.map((frame) => (
                <span key={frame} className="rounded-full border border-line px-1.5 py-0.5 text-[9px] text-slate-300" translate="no">{frame}</span>
              ))}
            </span>
          </div>
          {(trendDirection !== undefined || (astroEvents && astroEvents.length > 0)) && (
            <div className="flex flex-wrap items-center gap-2 rounded-lg border border-line bg-card/60 p-2" data-ai-market-strip="true">
              {trendDirection !== undefined && (
                <span className="flex items-center gap-2 text-[9px] text-slate-400">
                  <span className="relative inline-block h-4 w-8 overflow-hidden rounded-t-full border border-line bg-ink align-middle">
                    <span className="absolute bottom-0 left-1/2 h-3.5 w-0.5 origin-bottom rounded-full bg-gradient-to-t from-[#B45309] to-[#FDE68A]"
                      style={{ transform: `translateX(-50%) rotate(${gaugeRotation ?? 0}deg)` }} />
                  </span>
                  {t(trendDirection === 'down' ? 'analysis.down' : trendDirection === 'up' ? 'analysis.up' : 'analysis.flat')}
                </span>
              )}
              {insight && <span className="text-[9px] text-slate-500">{insight}</span>}
              {astroEvents && astroEvents.slice(0, 3).map((ev, i) => (
                <span key={i} className="rounded-full border border-line px-1.5 py-0.5 text-[9px] text-gold" translate="no">{ev.pair} · {ev.window}</span>
              ))}
            </div>
          )}
          {status && <p className="text-[10px] leading-4 text-slate-500">{status}</p>}

          <Group title={t('tool.ai')} dataKey="ai-setups" section="ai-setups">
            <label className="block text-[10px] text-slate-400" dir="ltr">
              {t('ai.title')}
              <input
                aria-label={t('ai.title')}
                type="range"
                min="75"
                max="99"
                step="1"
                value={config.minProbability}
                onChange={(event) => onConfig({ ...config, minProbability: Number(event.target.value) })}
                className="mt-1 w-full accent-gold"
              />
              <span className="mt-1 block text-left text-[10px] text-gold">{config.minProbability}%</span>
            </label>
            <label className="mt-3 block text-[10px] text-slate-400" dir="ltr">
              {t('settings.tolerance')}
              <input
                aria-label={t('settings.tolerance')}
                type="number"
                min="0.05"
                max="3"
                step="0.05"
                value={config.tolerancePct}
                onChange={(event) => onConfig({ ...config, tolerancePct: Math.max(0.05, Math.min(3, Number(event.target.value) || DEFAULT_AI_CONFIG.tolerancePct)) })}
                className="mt-1 w-full rounded-lg border border-line bg-card px-3 py-2 text-[11px] text-slate-100"
              />
            </label>
            <div className="mt-3 text-[10px] text-slate-500" dir="ltr">{t('ai.frames')}</div>
            <div className="mt-2 flex flex-wrap gap-2" dir="ltr">
              {frameOptions.map((frame) => (
                <Pill key={frame} active={config.frames.includes(frame)} onClick={() => toggleList('frames', frame)}>{frame}</Pill>
              ))}
            </div>
            <div className="mt-3 text-[10px] text-slate-500" dir="ltr">{t('ai.classes')}</div>
            <div className="mt-2 flex flex-wrap gap-2" dir="ltr">
              {classOptions.map((assetClass) => (
                <Pill key={assetClass} active={config.classes.includes(assetClass)} onClick={() => toggleList('classes', assetClass)}>{assetClass}</Pill>
              ))}
            </div>
            <div className="mt-3 text-[10px] text-slate-500">{t('ai.symbols')}</div>
            <div className="mt-2 flex flex-wrap gap-2" dir="ltr" data-ai-symbols-filter="true">
              <Pill active={selectedSymbols === null} onClick={() => setSelectedSymbols(null)}>ALL</Pill>
              {presentSymbols.map((sym) => (
                <Pill key={sym} active={selectedSymbols === null || selectedSymbols.includes(sym)} onClick={() => toggleSymbolFilter(sym)}>{sym}</Pill>
              ))}
            </div>
          </Group>

          <div className="ai-tab-bar" data-ai-tab-bar="true" role="tablist" aria-label="AI analysis">
            {([
              ['past', 'analysis.past', 'analysis.pastHint'],
              ['future', 'analysis.future', 'analysis.futureHint'],
              ['omni', 'analysis.omni', 'analysis.omniHint'],
            ] as const).map(([id, labelKey, hintKey]) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={aiTab === id}
                data-ai-tab={id}
                onClick={() => setAiTab(id)}
                className={`ai-tab ${aiTab === id ? 'ai-tab-on' : ''}`}
                title={t(hintKey)}
              >
                {t(labelKey)}
              </button>
            ))}
          </div>
          <p className="text-[9px] text-slate-500" data-ai-tab-hint="true">{t(aiTab === 'past' ? 'analysis.pastHint' : aiTab === 'future' ? 'analysis.futureHint' : 'analysis.omniHint')}</p>
          {frameStats && frameStats.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5" data-ai-frame-stats="true">
              <span className="text-[9px] text-slate-500">{t('ai.frameStats')}:</span>
              {frameStats.map((fs) => (
                <span key={fs.frame} className="rounded-full border border-line bg-card/70 px-1.5 py-0.5 text-[9px] text-slate-300" translate="no">{fs.frame} · {fs.winRate}% · n={fs.setups}</span>
              ))}
            </div>
          )}

          <Group title={t('tool.ai')} dataKey="ai-results" section="ai-results">
            {visibleSetups.length === 0 ? (
              <p data-ai-empty className="rounded-lg border border-line bg-card/60 p-3 text-[11px] text-slate-500">{t('ai.empty')}</p>
            ) : (
              <div className="space-y-2">
                {sortedSetups.map((setup, setupIdx) => {
                  const timeframe = setup.timeframe ?? displayFrame(setup.frame);
                  const confirming = setup.confirmingSchools?.length
                    ? setup.confirmingSchools
                    : setup.schools.map((school) => school.label);
                  const gk = groupKeyOf(setup);
                  const showGroupHeader = setupIdx === 0 || groupKeyOf(sortedSetups[setupIdx - 1]) !== gk;
                  return (
                  <>
                  {showGroupHeader && (
                    <div className="pt-1 text-[10px] font-bold tracking-wide text-gold" data-ai-group={gk} translate="no">{gk} · {sortedSetups.filter((x) => groupKeyOf(x) === gk).length}</div>
                  )}
                  <button
                    type="button"
                    key={setup.id}
                    data-jump="true"
                    onClick={() => onJump?.(setup)}
                    data-ai-setup={setup.id}
                    data-probability={setup.probability}
                    data-symbol={setup.symbol}
                    data-frame={setup.frame}
                    data-manipulation={setup.manipulation}
                    data-stage={setup.stage ?? 'fusion'}
                    data-timeframe={timeframe}
                    data-range={setup.range ?? 'live'}
                    data-symbol-key={setup.symbolKey ?? setup.symbol}
                    data-target-index={setup.targetIndex ?? 0}
                    className="block w-full rounded-lg border border-line bg-card/70 p-3 text-right hover:border-gold"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[11px] font-bold text-gold">
                        {t(TIER_LABELS[setup.tier])} · {setup.probability}%
                      </span>
                      <span className="text-[10px] text-slate-400" translate="no">{setup.symbol} · {timeframe} · {setup.range ?? 'live'}</span>
                    </div>
                    <div className="mt-1 text-[10px] text-slate-300">
                      {setup.direction === 'long' ? t('color.bull') : t('color.bear')}
                    </div>
                    <div className="mt-2 grid grid-cols-2 gap-1 text-[10px]" dir="ltr">
                      <span className="text-slate-400">{t('ai.entry')} <b className="font-semibold text-slate-100">{priceText(setup.entry.low)} – {priceText(setup.entry.high)}</b></span>
                      <span className="text-slate-400">{t('ai.tp1')} <b className="font-semibold text-green-300">{priceText(setup.tp1)}</b></span>
                      <span className="text-slate-400">{t('ai.tp2')} <b className="font-semibold text-green-300">{priceText(setup.tp2)}</b></span>
                      <span className="text-slate-400">{t('ai.sl')} <b className="font-semibold text-red-300">{priceText(setup.sl)}</b></span>
                    </div>
                    <div className="mt-2 text-[10px] text-slate-400">
                      <span>{t('ai.schools')}: </span>
                      <span className="inline-flex flex-wrap gap-1" data-ai-schools>
                        {confirming.map((school, index) => (
                          <span key={`${setup.id}-${school}-${index}`} className="rounded-full border border-line px-2 py-0.5 text-[9px] text-slate-300">
                            {schoolLabel(school, t)}
                          </span>
                        ))}
                      </span>
                    </div>
                    {isStaleSetup(setup) && (
                      <span className="mt-1 inline-block rounded border border-amber-400/60 bg-amber-400/10 px-1.5 py-0.5 text-[9px] font-bold text-amber-200" data-ai-stale="true">{t('ai.staleRef')}</span>
                    )}
                    <div className={`mt-2 text-[10px] ${setup.manipulation === 'none' ? 'text-green-300' : 'text-red-300'}`}>
                      {setup.manipulation === 'none' ? t('ai.confirmed') : t('ai.warning')}
                    </div>
                    {setup.timeProjection && <p className="mt-1 text-[9px] text-slate-500" translate="no">{setup.timeProjection}</p>}
                    {setup.warningText && <p className="mt-1 text-[9px] leading-4 text-amber-200/80" translate="no">{setup.warningText}</p>}
                    <p className="mt-1 text-[10px] leading-4 text-slate-400">{setup.note}</p>
                  </button>
                  </>
                  );
                })}
              </div>
            )}
          </Group>

          <Group title={t('analysis.stage1')} dataKey="ai-independent" section="ai-independent">
            <div data-ai-independent className="space-y-2">
              {FRAME_ORDER.map((frame) => {
                const rows = independentSignals
                  .filter((signal) => (!selectedSymbols || selectedSymbols.includes(symbolKeyOf(signal))) && (signal.timeframe ?? displayFrame(signal.frame)) === frame)
                  .slice()
                  .sort((a, b) => (b.probability ?? 0) - (a.probability ?? 0))
                  .slice(0, 3);
                return (
                  <div key={frame} className="rounded-lg border border-line bg-ink/40 p-2" data-ai-independent-frame={frame}>
                    <div className="mb-1 flex items-center justify-between text-[9px] text-slate-500" translate="no">
                      <b className="text-slate-300">{frame}</b>
                      <span>{rows.length}</span>
                    </div>
                    {rows.length === 0 && <p className="text-[9px] text-slate-600">—</p>}
                    {rows.map((signal) => (
                      <button
                        type="button"
                        key={signal.id}
                        onClick={() => onJump?.(setupFromSignal(signal))}
                        data-jump="true"
                        data-scan-signal={signal.id}
                        data-scan-timeframe={signal.timeframe ?? displayFrame(signal.frame)}
                        data-scan-school={signal.school}
                        data-scan-range={signal.range ?? 'live'}
                        data-stage="independent"
                        className="mb-1 block w-full rounded border border-line bg-card/50 px-2 py-1 text-right text-[9px] text-slate-300 hover:border-gold"
                      >
                        <span className="font-semibold text-gold" translate="no">{schoolLabel(signal.school, t)} · {signal.probability}%</span>
                        <span className="mx-1 text-slate-500" translate="no">{signal.range} · {priceText(signal.price)}</span>
                        <span className="block leading-4 text-slate-400" translate="no">{signal.detail}</span>
                      </button>
                    ))}
                  </div>
                );
              })}
            </div>
          </Group>

          <button
            type="button"
            onClick={onRescan}
            className="flex min-h-9 w-full items-center justify-center gap-2 rounded-lg border border-gold/50 bg-gold/10 px-3 text-[11px] text-gold hover:border-gold"
          >
            <span translate="no">✦</span><span>{t('ai.rescan')}</span>
          </button>
          </>
          )}
        </div>
      </SettingsDrawer>
    </div>
  );
}
