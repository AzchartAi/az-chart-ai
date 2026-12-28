'use client';

import { useMemo, useState, type ReactNode } from 'react';
import { DEFAULT_AI_CONFIG, displayFrame, validInstitutionalSchool, type AiConfig, type AiSetup } from '@/lib/aiConfluence';
import type { AutoScanResult } from '@/lib/autoScan';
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
  frameStats?: Array<{ frame: string; setups: number; winRate: number; dominant: string; school?: string; schoolLabel?: string }>;
  livePrice?: number;
  livePrices?: Record<string, number>;
  currentSymbolKey?: string;
  /** Past-analyzer archive coverage (first candle -> last closed bar). */
  historyMeta?: { loading: boolean; count: number; firstTs: number; lastTs: number; bars: number; sampled: boolean } | null;
  /** The live setup currently drawn on the chart (school futureSetup), pinned
   *  first in the Future tab regardless of probability/stale filters. */
  chartSetup?: AiSetup | null;
  /** One jump callback is used for both fused cards and Stage 1 signal rows. */
  onJump?: (setup: AiSetup) => void;
  /** Paper-signal factory panel (desktop analysis path). */
  factorySlot?: ReactNode;
}

const TIER_LABELS: Record<AiSetup['tier'], string> = {
  ULTRA: 'ai.tier.ultra',
  HIGH: 'ai.tier.high',
  VALIDATED: 'ai.tier.validated',
};

const FRAME_ORDER = ['15m', '1H', '4H', '1D', '1W'] as const;

const SCHOOL_LABEL_KEYS: Record<string, string> = {
  gann: 'tool.gann',
  smc: 'tool.smc',
  harmonics: 'tool.harmonic',
  harmonic: 'tool.harmonic',
  elliott: 'tool.elliott',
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

export default function AiAnalysisDrawer({
  open, onClose, onBack, t, setups, config, onConfig, onRescan, market, status, focus, onJump, frameStats, livePrice, livePrices, currentSymbolKey, historyMeta, chartSetup, factorySlot,
}: Props) {
  const scanned = market?.scanned ?? 0;
  const analogs = market?.analogs?.length ?? 0;
  const normDisp = (value: unknown) => String(value ?? '').trim().toUpperCase().replace(/\s+/g, '');
  const fusedSetups = setups.filter((setup) => setup?.stage === 'fusion'
    || /^(auto-)?fusion-/.test(String(setup?.id ?? '')));
  const cardSetups = fusedSetups.length ? fusedSetups : setups;
  void cardSetups;
  const [aiTab, setAiTab] = useState<'past' | 'future'>('future');
  // Frame filter only (owner decision: type/symbol steps removed — the
  // chart's symbol/frame already scope the scan; results re-filter instantly).
  const [chainFrame, setChainFrame] = useState<string>('ALL');
  const symbolKeyOf = (row: any) => String(row?.symbolKey || row?.symbol || '').toUpperCase().replace(/(USDT|USD)$/, '');
  const CANONICAL_SYMBOLS = ['BTC', 'ETH', 'SOL', 'BNB', 'XRP', 'ADA', 'AVAX', 'LINK', 'DOT', 'GOLD', 'XAU', 'SILVER', 'XAG', 'US500', 'NAS100'];
  const assetClassOf = (sym: string) => (sym === 'GOLD' || sym === 'XAU' || sym === 'SILVER' || sym === 'XAG' ? 'Gold/Metals' : sym === 'US500' || sym === 'NAS100' ? 'US Indices' : 'Crypto');
  const pickChainFrame = (frame: string) => {
    setChainFrame(frame);
    onConfig({ ...config, frames: frame === 'ALL' ? [...FRAME_ORDER] : [frame] });
  };
  const frameOfSetup = (setup: any) => normDisp(setup?.timeframe ?? displayFrame(setup?.frame));
  const matchesChain = (row: any): boolean => {
    if (chainFrame !== 'ALL' && frameOfSetup(row) !== normDisp(chainFrame)) return false;
    return true;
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
  const currentKey = String(currentSymbolKey ?? '').toUpperCase().replace(/(USDT|USD)$/, '');
  const isCurrentFusion = (setup: any): boolean => {
    const fused = setup?.stage === 'fusion' || /^(auto-)?fusion-/.test(String(setup?.id ?? ''));
    return Boolean(fused && currentKey && symbolKeyOf(setup) === currentKey);
  };
  const baseVisible = (aiTab === 'past'
    ? setups.filter((setup) => setup.range === 'historical' || isCurrentFusion(setup))
    : setups.filter((setup) => setup.range !== 'historical' && !isStaleSetup(setup))).filter((setup) => matchesChain(setup));
  // Same geometry as the pinned chart setup (entry/sl/tp1 within 0.5%) —
  // the merged list can carry the identical trade under a different id, and
  // showing it twice reads as two different trades (owner report).
  const entryMidOf = (s: any): number => {
    const lo = Number(s?.entry?.low); const hi = Number(s?.entry?.high);
    if (Number.isFinite(lo) && Number.isFinite(hi) && hi > 0) return (lo + hi) / 2;
    return Number(s?.entry) || 0;
  };
  const closePrice = (a: any, b: any): boolean => {
    const x = Number(a); const y = Number(b);
    return x > 0 && y > 0 && Math.abs(x - y) / Math.max(x, y) <= 0.005;
  };
  const isSameAsChartSetup = (s: any): boolean => Boolean(
    chartSetup
    && symbolKeyOf(s) === symbolKeyOf(chartSetup)
    && normDisp(s?.timeframe ?? s?.frame) === normDisp(chartSetup?.timeframe ?? chartSetup?.frame)
    && s?.direction === chartSetup?.direction
    && closePrice(entryMidOf(s), entryMidOf(chartSetup))
    && closePrice(s?.sl, chartSetup?.sl)
    && closePrice(s?.tp1, chartSetup?.tp1),
  );
  // Future tab: the setup actually drawn on the chart is pinned first,
  // bypassing probability/stale exclusion (owner: chart targets must appear).
  const visibleSetups = (aiTab === 'future' && chartSetup && matchesChain(chartSetup)
    ? [chartSetup, ...baseVisible.filter((setup) => setup.id !== chartSetup.id && !isSameAsChartSetup(setup))]
    : baseVisible);
  const dateKeyOf = (row: any): string => {
    // Some legacy cards stamp `time` as epoch seconds, others as ISO strings.
    const rangeDate = String(row?.historicalRange ?? '').match(/\d{4}-\d{2}-\d{2}/)?.[0];
    if (rangeDate) return rangeDate;
    const raw = row?.time;
    if (typeof raw === 'number' || /^\d{9,}$/.test(String(raw ?? ''))) {
      const n = Number(raw);
      if (Number.isFinite(n) && n > 0) return new Date(n * 1000).toISOString().slice(0, 10);
    }
    const parsed = Date.parse(String(raw ?? ''));
    return Number.isFinite(parsed) ? new Date(parsed).toISOString().slice(0, 10) : String(raw ?? '');
  };
  const sortedSetups = visibleSetups.slice().sort((a, b) => {
    // Future: the live chart setup stays pinned first.
    if (aiTab === 'future' && chartSetup) {
      const rank = (row: any) => (row.id === chartSetup.id ? 0 : 1);
      const byPin = rank(a) - rank(b);
      if (byPin) return byPin;
    }
    // Past: current-symbol merged (fusion) trades first, then newest ->
    // oldest so the 2017 first-candle era ends up at the tail.
    if (aiTab === 'past') {
      const byMerged = Number(isCurrentFusion(b)) - Number(isCurrentFusion(a));
      if (byMerged) return byMerged;
      const byDate = dateKeyOf(b).localeCompare(dateKeyOf(a));
      if (byDate) return byDate;
    }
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

  // --- Trade date: prominent, honest source per setup ---------------------
  const extractDates = (value: unknown): string[] => String(value ?? '').match(/\d{4}-\d{2}-\d{2}/g) ?? [];
  const formatStamp = (raw: unknown): string | null => {
    const n = Number(raw);
    if (!Number.isFinite(n) || n <= 0) return null;
    const ms = n > 1e11 ? n : n * 1000;
    const d = new Date(ms);
    return Number.isNaN(d.getTime()) ? null : d.toISOString().slice(0, 16).replace('T', ' ');
  };
  const lastBarStampFor = (setup: any): string | null => {
    const key = symbolKeyOf(setup);
    const tf = frameOfSetup(setup);
    const series = (market?.series ?? []).find((item: any) => symbolKeyOf(item) === key
      && (normDisp(displayFrame(item.frame)) === tf || normDisp(item.frame) === tf || normDisp(item.frame) === normDisp(setup?.frame)));
    const bars: any[] = series?.bars ?? [];
    const bar = bars[bars.length - 1];
    return bar ? formatStamp(bar.ts ?? bar.t) : null;
  };
  const tradeDateOf = (setup: any): { labelKey: string; value: string } | null => {
    const range = setup?.range ?? 'live';
    const hd = extractDates(setup?.historicalRange);
    if (range === 'historical' && hd.length >= 2) return { labelKey: 'ai.tradeWindow', value: `${hd[0]} → ${hd[hd.length - 1]}` };
    if (range === 'historical' && hd.length === 1) return { labelKey: 'ai.entryDate', value: hd[0] };
    if (range !== 'historical') {
      // Live-analyzer cards carry their own live bar stamp in `time` — trust
      // it first; fixture market series must never override a live card.
      const ownStamp = formatStamp(setup?.time);
      const fromHist = extractDates(setup?.historicalRange);
      if (ownStamp && String(setup?.id ?? '').startsWith('live-analyzer-')) return { labelKey: 'ai.latestBar', value: ownStamp };
      if (fromHist.length && String(setup?.id ?? '').startsWith('live-analyzer-')) return { labelKey: 'ai.latestBar', value: fromHist[fromHist.length - 1] };
      const latest = lastBarStampFor(setup);
      if (latest) return { labelKey: 'ai.latestBar', value: latest };
    }
    const fromTime = formatStamp(setup?.time);
    if (fromTime) return { labelKey: 'ai.entryDate', value: fromTime };
    const pd = extractDates(setup?.timeProjection);
    if (pd.length) return { labelKey: range === 'historical' ? 'ai.tradeWindow' : 'ai.entryDate', value: pd.length >= 2 ? `${pd[0]} → ${pd[pd.length - 1]}` : pd[0] };
    const latest2 = lastBarStampFor(setup);
    if (latest2) return { labelKey: 'ai.latestBar', value: latest2 };
    return null;
  };

  // --- Per-frame success: weighted aggregate, one chip per frame ----------
  const frameStatsRows = (() => {
    const rows = frameStats ?? [];
    const byFrame = new Map<string, { frame: string; setups: number; weightedWin: number; dominant: string; best: number }>();
    rows.forEach((fs) => {
      const key = normDisp(fs.frame);
      const n = Math.max(0, Number(fs.setups) || 0);
      const row = byFrame.get(key) ?? { frame: fs.frame, setups: 0, weightedWin: 0, dominant: fs.dominant, best: -1 };
      row.setups += n;
      row.weightedWin += (Number(fs.winRate) || 0) * n;
      if (n > row.best) { row.best = n; row.dominant = fs.dominant; }
      byFrame.set(key, row);
    });
    const rank = (f: string) => { const i = FRAME_ORDER.findIndex((x) => normDisp(x) === normDisp(f)); return i < 0 ? 99 : i; };
    return [...byFrame.values()].sort((a, b) => rank(a.frame) - rank(b.frame))
      .map((row) => ({ frame: row.frame, setups: row.setups, winRate: row.setups > 0 ? Math.round(row.weightedWin / row.setups) : 0, dominant: row.dominant }));
  })();
  const frameStatsSchools = Array.from(new Set((frameStats ?? []).map((fs) => String(fs.school ?? '').trim()).filter(Boolean)));
  const frameStatsTitle = frameStatsSchools.length > 1
    ? `${t('ai.frameStats')} · ${t('ai.frameStatsAll')}`
    : frameStatsSchools.length === 1
      ? `${t('ai.frameStats')} · ${SCHOOL_LABEL_KEYS[frameStatsSchools[0].toLowerCase().replace(/[\s_-]/g, '')] ? t(SCHOOL_LABEL_KEYS[frameStatsSchools[0].toLowerCase().replace(/[\s_-]/g, '')]) : (frameStats?.find((fs) => fs.school === frameStatsSchools[0])?.schoolLabel || frameStatsSchools[0])}`
      : t('ai.frameStats');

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
          {factorySlot}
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
                className="mt-1 w-full rounded-lg border border-line bg-transparent px-3 py-2 text-[11px] text-slate-100"
              />
            </label>
            <div className="mt-4" data-ai-filter-chain="true">
              <div data-filter-step="frame">
                <div className="text-[10px] font-bold text-slate-300">{t('ai.frames')}</div>
                <div className="mt-1.5 flex flex-wrap gap-2" dir="ltr" data-ai-frames-filter="true">
                  <Pill active={chainFrame === 'ALL'} onClick={() => pickChainFrame('ALL')}>{t('ai.classAll')}</Pill>
                  {FRAME_ORDER.map((frame) => (
                    <Pill key={frame} active={chainFrame === frame} onClick={() => pickChainFrame(frame)}>{frame}</Pill>
                  ))}
                </div>
              </div>
            </div>
          </Group>

          <div className="ai-tab-bar" data-ai-tab-bar="true" role="tablist" aria-label="AI analysis">
            {([
              ['past', 'analysis.pastShort', 'analysis.pastHint'],
              ['future', 'analysis.futureShort', 'analysis.futureHint'],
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
          <p className="text-[9px] text-slate-500" data-ai-tab-hint="true">{t(aiTab === 'past' ? 'analysis.pastHint' : 'analysis.futureHint')}</p>
          {aiTab === 'past' && historyMeta && (
            <p className="text-[9px] text-gold/80" data-history-archive="true">
              {historyMeta.loading
                ? '⏳ يقرأ التاريخ من أول شمعة حتى آخر شمعة مغلقة…'
                : historyMeta.count && historyMeta.firstTs > 0
                  ? `📚 ${historyMeta.count} صفقة من ${new Date(historyMeta.firstTs * 1000).toISOString().slice(0, 10)} إلى ${new Date(historyMeta.lastTs * 1000).toISOString().slice(0, 10)} · ${historyMeta.bars.toLocaleString('en-US')} شمعة${historyMeta.sampled ? ' (عينة موزعة على كامل التاريخ)' : ' (كامل التاريخ)'}`
                  : 'لا يوجد تاريخ متاح لهذا الرمز على Binance.'}
            </p>
          )}
          {frameStatsRows.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5" data-ai-frame-stats="true" data-ai-frame-stats-scope={frameStatsSchools.length > 1 ? 'fusion' : (frameStatsSchools[0] ?? 'single')}>
              <span className="text-[9px] font-bold text-slate-400">{frameStatsTitle}:</span>
              {frameStatsRows.map((fs) => (
                <span key={fs.frame} data-frame-stat={fs.frame} className="rounded-full border border-line bg-transparent px-1.5 py-0.5 text-[9px] text-slate-300" translate="no">{fs.frame} · {fs.winRate}% · n={fs.setups}</span>
              ))}
            </div>
          )}

          <Group title={t('tool.ai')} dataKey="ai-results" section="ai-results">
            {visibleSetups.length === 0 ? (
              <p data-ai-empty className="rounded-lg border border-line bg-transparent p-3 text-[11px] text-slate-500">{t('ai.empty')}</p>
            ) : (
              <div className="space-y-2">
                {sortedSetups.map((setup, setupIdx) => {
                  const timeframe = setup.timeframe ?? displayFrame(setup.frame);
                  const confirming = setup.confirmingSchools?.length
                    ? setup.confirmingSchools
                    : setup.schools.map((school) => school.label);
                  const gk = groupKeyOf(setup);
                  const tradeDate = tradeDateOf(setup);
                  const showGroupHeader = setupIdx === 0 || groupKeyOf(sortedSetups[setupIdx - 1]) !== gk;
                  return (
                  <>
                  {aiTab === 'past' && setupIdx === 0 && isCurrentFusion(setup) && (
                    <div className="rounded-lg border border-gold/40 bg-gold/10 px-2 py-1.5 text-[10px] font-bold text-gold" data-ai-past-merged="true">
                      {`صفقات مجمعة — ${currentKey}`}
                    </div>
                  )}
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
                    data-trade-date={tradeDate?.value ?? ''}
                    className="block w-full rounded-lg border border-line bg-transparent p-3 text-right hover:border-gold"
                  >
                    {chartSetup && setup.id === chartSetup.id && (
                      <>
                        <span className="mb-1.5 inline-block rounded border border-gold/60 bg-gold/15 px-1.5 py-0.5 text-[9px] font-bold text-gold" data-ai-chart-setup="true">الصفقة الحية على الشارت</span>
                        <span className="mb-1.5 ms-1 inline-block text-[8px] text-slate-400" data-ai-chart-setup-status="true">لسه شغالة حتى الهدف أو الوقف — التاريخ وقت التسجيل</span>
                      </>
                    )}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[11px] font-bold text-gold">
                        {t(TIER_LABELS[setup.tier])} · {setup.probability}%
                      </span>
                      <span className="text-[10px] text-slate-400" translate="no">{setup.symbol} · {timeframe} · {setup.range ?? 'live'}</span>
                    </div>
                    {tradeDate && (
                      <div className="mt-1.5 flex flex-wrap items-center gap-1 text-[11px] font-bold text-gold" data-ai-trade-date={tradeDate.value}>
                        <span aria-hidden="true">📅</span>
                        <span>{t(tradeDate.labelKey)}:</span>
                        <span dir="ltr" translate="no">{tradeDate.value}</span>
                      </div>
                    )}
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
