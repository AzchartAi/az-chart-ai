'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { DemoAccountApi } from '@/lib/useDemoAccount';
import { demoMultiplier } from '@/lib/useDemoAccount';
import type { SchoolPlan } from '@/lib/schoolEngine';
import type { MarketContextResult } from '@/lib/marketContext';
import type { MetaMap } from '@/lib/data';
import type { AutoScanResult } from '@/lib/autoScan';
import { fetchFundingRates } from '@/lib/funding';
import { auditFunding } from '@/lib/fundingEngine';
import { buildTradePlan } from '@/lib/tradePlan';
import {
  MIN_AUTO_ROUNDS,
  ROUND_LOSS_SKIP_FRAC,
  batchQualification,
  loadBatchCooldown,
  loadBatchRounds,
  planBatch,
  saveBatchRounds,
  storeBatchCooldown,
  summarizeBatchRounds,
  type BatchCandidate,
  type BatchRound,
} from '@/lib/allAtOnce';

interface Props {
  demo: DemoAccountApi;
  lang: 'ar' | 'en';
  schoolPlan: SchoolPlan | null;
  market: MarketContextResult | null;
  meta: MetaMap;
  autoScan: AutoScanResult | null;
  currentSymbol: string;
  currentFrame: string;
  khulioMode?: boolean;
}

type FactoryMode = 'off' | 'manual' | 'auto';
type ProposalVerdict = 'PASS' | 'PAPER' | 'MANUAL';

interface FactoryProposal {
  id: string;
  symbol: string;
  frame: string;
  strategyId: string;
  label: string;
  direction: 'long' | 'short';
  entry: number;
  sl: number;
  tp1: number;
  rr: number;
  verdict: ProposalVerdict;
  reasons: string[];
  netExpectancy?: number;
  tStat?: number;
}

interface BlockedItem {
  label: string;
  reason: string;
}

const MODE_KEY = 'az-factory-autopilot-v1';
const MAX_ACTIVE_FACTORY_ORDERS = 3;
const SCAN_INTERVAL_MS = 60_000;

function rrOf(entry: number, sl: number, tp1: number): number {
  const risk = Math.abs(entry - sl);
  return risk > 0 ? Math.abs(tp1 - entry) / risk : 0;
}

export default function FactoryPanel({
  demo, lang, schoolPlan, market, meta, autoScan, currentSymbol, currentFrame, khulioMode,
}: Props) {
  const ar = lang === 'ar';
  const [mode, setMode] = useState<FactoryMode>(() => {
    try {
      const raw = window.localStorage.getItem(MODE_KEY);
      return raw === 'manual' || raw === 'auto' ? raw : 'off';
    } catch { return 'off'; }
  });
  const [proposals, setProposals] = useState<FactoryProposal[]>([]);
  const [blocked, setBlocked] = useState<BlockedItem[]>([]);
  const [scanning, setScanning] = useState(false);
  const [lastScan, setLastScan] = useState(0);
  const [notice, setNotice] = useState('');
  const [fundingUnavailable, setFundingUnavailable] = useState(0);
  const [batchRounds, setBatchRounds] = useState<BatchRound[]>([]);
  const [cooldown, setCooldown] = useState(false);
  const cooldownRoundRef = useRef('');
  const placedRef = useRef<Set<string>>(new Set());
  const demoRef = useRef(demo);
  demoRef.current = demo;

  useEffect(() => {
    try { window.localStorage.setItem(MODE_KEY, mode); } catch { /* optional */ }
    window.dispatchEvent(new CustomEvent('az:factory-mode', { detail: mode }));
  }, [mode]);

  // The floating bot card can toggle the same mode from the chart.
  useEffect(() => {
    const onMode = (e: Event) => {
      const d = (e as CustomEvent).detail;
      if (d === 'off' || d === 'manual' || d === 'auto') setMode(d);
    };
    window.addEventListener('az:factory-mode', onMode);
    return () => window.removeEventListener('az:factory-mode', onMode);
  }, []);

  // All-At-Once batch state (bot-only layer, local device storage). The panel
  // mounts twice (mobile dock + AI drawer); both copies stay in sync through
  // the same storage + event the floating bot card listens to.
  useEffect(() => {
    const syncFromStorage = () => {
      setBatchRounds(loadBatchRounds());
      setCooldown(loadBatchCooldown());
    };
    syncFromStorage();
    window.addEventListener('az:batch-rounds', syncFromStorage);
    return () => window.removeEventListener('az:batch-rounds', syncFromStorage);
  }, []);

  const reasonText = useCallback((code: string): string => {
    const map: Record<string, [string, string]> = {
      NET_POSITIVE: ['صافي موجب بعد التكاليف', 'Net positive after costs'],
      NET_NEGATIVE: ['صافي سالب بعد التكاليف — مرفوض', 'Net negative after costs — rejected'],
      SAMPLES_LT_MIN: ['عينة أقل من 100 صفقة مكتملة', 'Sample under 100 completed trades'],
      T_CLEARS_LUCK_BAR: ['إحصائيًا فوق شريط الحظ', 'Statistically above the luck bar'],
      T_BELOW_LUCK_BAR: ['إحصائيًا تحت شريط الحظ', 'Statistically below the luck bar'],
      MAX_DD_GATE: ['تراجع كارثي — مرفوض', 'Catastrophic drawdown — rejected'],
      NO_TRADES: ['لا صفقات مكتملة', 'No completed trades'],
      MANUAL_ONLY: ['مقترح مسح — موافقة يدوية ورقية فقط', 'Scan proposal — manual paper approval only'],
      NO_LIVE_SIGNAL: ['لا إشارة حية الآن', 'No live signal right now'],
      FUNDING_UNAVAILABLE: ['بيانات الفاندينج غير متاحة لهذا الرمز', 'Funding data unavailable for this symbol'],
      RR_LT_1_5: ['العائد/المخاطرة أقل من 1:1.5', 'Reward/risk under 1:1.5'],
      NO_CANDIDATES: ['لا مرشحين مؤهلين (PASS/PAPER) للدفعة الآن', 'No qualified (PASS/PAPER) batch candidates right now'],
      WAIT_BATCH_SETTLE: ['دفعة سابقة لسه نشطة — الدفعات لا تتكدس فوق بعض', 'A previous batch is still active — batches never stack'],
      ROUND_LOSS_COOLDOWN: ['استرداد مخاطرة: آخر جولة خسرت أكثر من 8% — الدفعة الجاية تتخطى مرة واحدة', 'Risk recovery: last round lost over 8% — the next batch is skipped once'],
    };
    const hit = map[code];
    return hit ? (ar ? hit[0] : hit[1]) : code;
  }, [ar]);

  const activeFactoryCount = demo.account.orders.filter(
    (o) => o.source?.startsWith('factory:') && o.status !== 'closed',
  ).length;

  // --- All-At-Once batch layer (bot-only; separate caps from the singles) ---
  const activeBatchCount = demo.account.orders.filter(
    (o) => o.source?.startsWith('batch:') && o.status !== 'closed',
  ).length;

  // Loudness window = the chart's selected frame; fall back to the symbol's
  // own series frame when that exact frame is absent.
  const moveOf = useCallback((symbolKey: string, frame: string) => {
    const series = market?.series?.find((s) => s.symbol === symbolKey && s.frame === frame)
      ?? market?.series?.find((s) => s.symbol === symbolKey);
    const bars = series?.bars;
    if (!bars || bars.length < 2) return null;
    const prev = Number(bars[bars.length - 2]?.c);
    const last = Number(bars[bars.length - 1]?.c);
    if (!(prev > 0) || !(last > 0) || !Number.isFinite(prev) || !Number.isFinite(last)) return null;
    return { move: last / prev - 1, frame: series.frame };
  }, [market]);

  const batchCandidates: BatchCandidate[] = proposals
    .filter((p) => p.verdict === 'PASS' || p.verdict === 'PAPER')
    .map((p) => ({
      id: p.id, symbol: p.symbol, frame: p.frame, strategyId: p.strategyId, label: p.label,
      direction: p.direction, entry: p.entry, sl: p.sl, tp1: p.tp1, rr: p.rr,
      verdict: (p.verdict === 'PASS' ? 'PASS' : 'PAPER') as BatchCandidate['verdict'],
    }));

  const batchPlan = planBatch(batchCandidates, {
    moveOf,
    balance: demo.account.balance,
    multiplier: demoMultiplier,
    activeBatchOrders: activeBatchCount,
    cooldownActive: cooldown,
  });

  const batchSummary = summarizeBatchRounds(batchRounds, demo.account.orders);
  const batchQual = batchQualification(batchSummary.meanRPerRound);

  // A completed round that lost > 8% arms a one-batch cooldown.
  useEffect(() => {
    const last = batchSummary.lastDone;
    if (!last || last.lossPct >= -ROUND_LOSS_SKIP_FRAC) return;
    if (cooldownRoundRef.current === last.id) return;
    cooldownRoundRef.current = last.id;
    setCooldown(true);
    storeBatchCooldown(true);
  }, [batchSummary.lastDone]);

  // Announce batch-state changes (round placed / cooldown armed) so the
  // second panel mount and the floating bot card re-read the shared storage.
  useEffect(() => {
    window.dispatchEvent(new CustomEvent('az:batch-rounds'));
  }, [batchRounds, cooldown]);

  /** Consume the one-batch skip armed after a >8% round loss. */
  const releaseCooldown = useCallback((auto: boolean): void => {
    setCooldown(false);
    storeBatchCooldown(false);
    if (!auto) {
      setNotice(ar ? '⏸ استرداد مخاطرة: آخر جولة خسرت أكثر من 8% — تم تخطي هذه الدفعة مرة واحدة.' : '⏸ Risk recovery: last round lost over 8% — this batch was skipped once.');
    }
  }, [ar]);

  const placeBatch = useCallback((auto: boolean): void => {
    const api = demoRef.current;
    if (cooldown) {
      releaseCooldown(auto);
      return;
    }
    if (batchPlan.skipped) {
      if (!auto) setNotice(reasonText(batchPlan.skipped));
      return;
    }
    const trades = auto ? batchPlan.trades.filter((t) => t.verdict === 'PASS') : batchPlan.trades;
    if (!trades.length) {
      if (!auto) setNotice(ar ? 'لا صفقات مؤهلة للدفعة الآن.' : 'No qualified batch trades right now.');
      return;
    }
    const balanceAt = api.account.balance;
    const placed: BatchRound['orders'] = [];
    for (const t of trades) {
      const duplicate = api.account.orders.some(
        (o) => o.strategyId === t.strategyId && o.symbol === t.symbol && o.status !== 'closed',
      );
      if (duplicate) continue;
      const orderId = api.placePending(t.symbol, {
        entry: t.entry, sl: t.sl, tp1: t.tp1, direction: t.direction, lots: t.lots,
        source: `batch:${t.verdict.toLowerCase()}`, strategyId: t.strategyId,
      });
      if (orderId) {
        placed.push({ orderId, symbol: t.symbol, strategyId: t.strategyId, direction: t.direction, verdict: t.verdict });
      }
    }
    if (!placed.length) {
      if (!auto) setNotice(ar ? 'كل صفقات الدفعة موجودة بالفعل كأوامر نشطة.' : 'All batch trades already exist as active orders.');
      return;
    }
    const round: BatchRound = { id: `round-${Date.now()}`, at: Date.now(), frame: currentFrame, balanceAt, orders: placed };
    setBatchRounds((prev) => {
      const next = [round, ...prev].slice(0, 50);
      saveBatchRounds(next);
      return next;
    });
    setNotice(ar ? `تم تنفيذ دفعة مجمعة: ${placed.length} صفقة ورقية ✓` : `Batch placed: ${placed.length} paper trades ✓`);
  }, [ar, batchPlan, cooldown, currentFrame, reasonText, releaseCooldown]);

  // Manual-order companion: for each open manual order, the structure-based
  // stop/target the bot would suggest from the latest bars of its symbol.
  // Applying is always an explicit user tap (modifyOrder re-checks >=1.5R).
  const companionRows = demo.openOrders
    .filter((o) => !o.source)
    .slice(0, 3)
    .map((order) => {
      const series = market?.series?.find((s) => s.symbol === order.symbol && s.frame === currentFrame)
        ?? market?.series?.find((s) => s.symbol === order.symbol);
      if (!series || !series.bars?.length || series.bars.length < 20) return { order, suggestion: null as null | { sl: number; tp1: number; canApply: boolean } };
      try {
        const plan = buildTradePlan({
          school: 'quant',
          frame: series.frame,
          direction: order.side === 'buy' ? 'long' : 'short',
          bars: series.bars,
          index: series.bars.length - 1,
          pattern: 'manual-companion',
        });
        // Scan fixtures can lag the live feed badly; a plan anchored far
        // from the user's actual entry is not a usable suggestion.
        if (Math.abs(plan.entry - order.entry) / Math.max(order.entry, 1) > 0.02) {
          return { order, suggestion: null };
        }
        const tp1 = plan.targets.find((t) => t.rr >= 1.5)?.price ?? plan.targets[0]?.price ?? plan.entry;
        const risk = Math.abs(order.entry - plan.sl);
        const reward = Math.abs(tp1 - order.entry);
        const validSides = order.side === 'buy' ? (plan.sl < order.entry && tp1 > order.entry) : (plan.sl > order.entry && tp1 < order.entry);
        const canApply = validSides && risk > 0 && reward / risk >= 1.5;
        return { order, suggestion: { sl: plan.sl, tp1, canApply } };
      } catch {
        return { order, suggestion: null };
      }
    });

  const scanNow = useCallback(async () => {
    if (scanning) return;
    setScanning(true);
    const found: FactoryProposal[] = [];
    const blockedItems: BlockedItem[] = [];
    let unavailable = 0;
    try {
      // 1) Current chart school future setup — graded by its pattern verdict.
      const future = schoolPlan?.futureSetup;
      if (future && schoolPlan) {
        const pattern = schoolPlan.patterns.find((p) => p.label === future.label || p.label === future.pattern);
        // First target that pays >= 1.5R (the platform demo gate); TP1 in
        // merged geometry ladders can sit closer than that.
        const tp1 = future.targets.find((t) => t.rr >= 1.5)?.price ?? future.tp1;
        const rr = rrOf(future.entry, future.sl, tp1);
        const strategyId = `school:${schoolPlan.school}:${pattern?.label ?? future.pattern}`;
        if (!(rr >= 1.5)) {
          blockedItems.push({ label: `${currentSymbol.toUpperCase()} · ${future.pattern}`, reason: 'RR_LT_1_5' });
        } else if (!pattern || pattern.verdict === 'REJECT') {
          blockedItems.push({
            label: `${currentSymbol.toUpperCase()} · ${future.pattern}`,
            reason: (pattern?.verdict === 'REJECT' ? (pattern.netExpectancy <= 0 ? 'NET_NEGATIVE' : 'T_BELOW_LUCK_BAR') : 'NO_TRADES'),
          });
        } else {
          found.push({
            id: `${strategyId}:${Math.round(future.entry * 1000)}`,
            symbol: currentSymbol,
            frame: currentFrame,
            strategyId,
            label: future.pattern,
            direction: future.direction,
            entry: future.entry,
            sl: future.sl,
            tp1,
            rr,
            verdict: pattern.verdict === 'PASS' ? 'PASS' : 'PAPER',
            reasons: pattern.verdict === 'PASS' ? ['NET_POSITIVE', 'T_CLEARS_LUCK_BAR'] : ['NET_POSITIVE'],
            netExpectancy: pattern.netExpectancy,
            tStat: pattern.tStat,
          });
        }
      }

      // 2) Funding extremes across the crypto universe (skipped in Khulio mode).
      if (!khulioMode && market?.series?.length) {
        type SeriesRow = MarketContextResult['series'][number];
        const frameRank = (frame: string) => (frame === '1h' ? 0 : frame === '4h' ? 1 : 2);
        const bestBySymbol = new Map<string, SeriesRow>();
        for (const series of market.series) {
          if (series.assetClass !== 'Crypto') continue;
          const code = meta[series.symbol]?.code?.toUpperCase() || '';
          if (!/^[A-Z0-9]+USDT$/.test(code)) continue;
          const existing = bestBySymbol.get(series.symbol);
          if (!existing || frameRank(series.frame) < frameRank(existing.frame)) {
            bestBySymbol.set(series.symbol, series);
          }
        }
        const bySymbol = new Map<string, { key: string; code: string; frame: string; bars: SeriesRow['bars'] }>();
        for (const series of bestBySymbol.values()) {
          bySymbol.set(series.symbol, {
            key: series.symbol,
            code: meta[series.symbol]?.code?.toUpperCase() || '',
            frame: series.frame,
            bars: series.bars,
          });
        }
        const universe = [...bySymbol.values()].slice(0, 12);
        const results = await Promise.allSettled(universe.map(async (item) => {
          const funding = await fetchFundingRates(item.code, 1000);
          return { item, funding };
        }));
        for (const result of results) {
          if (result.status !== 'fulfilled') { unavailable += 1; continue; }
          const { item, funding } = result.value;
          if (!funding.length) {
            unavailable += 1;
            blockedItems.push({ label: `${item.code} · Funding`, reason: 'FUNDING_UNAVAILABLE' });
            continue;
          }
          const audit = auditFunding(item.bars, funding, item.frame, item.key);
          if (!audit.futurePlan || !audit.futureCandidate) {
            blockedItems.push({ label: `${item.code} · Funding`, reason: 'NO_LIVE_SIGNAL' });
            continue;
          }
          const plan = audit.futurePlan;
          const tp1 = plan.targets.find((t) => t.rr >= 1.5)?.price ?? plan.targets[0]?.price ?? plan.entry;
          const rr = rrOf(plan.entry, plan.sl, tp1);
          if (!(rr >= 1.5)) {
            blockedItems.push({ label: `${item.code} · Funding`, reason: 'RR_LT_1_5' });
            continue;
          }
          if (audit.verdict.verdict === 'REJECT') {
            blockedItems.push({ label: `${item.code} · Funding`, reason: audit.verdict.netExpectancy <= 0 ? 'NET_NEGATIVE' : 'T_BELOW_LUCK_BAR' });
            continue;
          }
          found.push({
            id: `funding:${item.key}:${Math.round(plan.entry * 1000)}`,
            symbol: item.key,
            frame: item.frame,
            strategyId: `funding:${item.key}`,
            label: audit.futureCandidate.pattern,
            direction: plan.direction,
            entry: plan.entry,
            sl: plan.sl,
            tp1,
            rr,
            verdict: audit.verdict.verdict === 'PASS' ? 'PASS' : 'PAPER',
            reasons: audit.verdict.reasons,
            netExpectancy: audit.summary.netExpectancy,
            tStat: audit.summary.tStat,
          });
        }
      }

      // 3) Auto-scan signals are proposals only: manual paper approval, never automatic.
      if (!khulioMode && autoScan?.signals?.length) {
        for (const signal of autoScan.signals.slice(0, 6)) {
          const entry = signal.entry ? (signal.entry.low + signal.entry.high) / 2 : signal.price;
          const sl = signal.sl ?? 0;
          const tp1 = signal.tp1 ?? 0;
          if (!(entry > 0) || !(sl > 0) || !(tp1 > 0)) continue;
          const rr = rrOf(entry, sl, tp1);
          if (!(rr >= 1.5)) continue;
          const key = String(signal.symbolKey || signal.symbol || '').toLowerCase();
          if (!key) continue;
          found.push({
            id: `autoscan:${key}:${signal.school}:${Math.round(entry * 1000)}`,
            symbol: key,
            frame: signal.frame,
            strategyId: `autoscan:${signal.school}`,
            label: signal.label,
            direction: signal.direction,
            entry,
            sl,
            tp1,
            rr,
            verdict: 'MANUAL',
            reasons: ['MANUAL_ONLY'],
          });
        }
      }

      const seen = new Set<string>();
      setProposals(found.filter((p) => {
        const k = `${p.symbol}:${p.strategyId}:${p.direction}:${Math.round(p.entry * 1000)}`;
        if (seen.has(k)) return false;
        seen.add(k);
        return true;
      }));
      setBlocked(blockedItems.slice(0, 8));
      setFundingUnavailable(unavailable);
      setLastScan(Date.now());
    } catch {
      setNotice(ar ? 'فشل المسح — لن يتم تنفيذ أي أمر. حاول من جديد.' : 'Scan failed — nothing was placed. Retry.');
    } finally {
      setScanning(false);
    }
  }, [ar, autoScan, currentFrame, currentSymbol, khulioMode, market, meta, schoolPlan, scanning]);

  const scanRef = useRef(scanNow);
  scanRef.current = scanNow;

  // Periodic rescan while the autopilot is armed (page must stay open: this is
  // a static-export terminal with no server loop — stated honestly in the UI).
  useEffect(() => {
    if (mode === 'off') return;
    void scanRef.current();
    const timer = window.setInterval(() => { void scanRef.current(); }, SCAN_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [mode]);

  const placeProposal = useCallback((p: FactoryProposal) => {
    const api = demoRef.current;
    const active = api.account.orders.filter((o) => o.source?.startsWith('factory:') && o.status !== 'closed').length;
    if (active >= MAX_ACTIVE_FACTORY_ORDERS) {
      setNotice(ar ? `وصلت لحد ${MAX_ACTIVE_FACTORY_ORDERS} صفقات مصنع نشطة — أغلق واحدة أولًا.` : `Factory cap of ${MAX_ACTIVE_FACTORY_ORDERS} active paper orders reached.`);
      return;
    }
    const duplicate = api.account.orders.some(
      (o) => o.strategyId === p.strategyId && o.symbol === p.symbol && o.status !== 'closed',
    );
    if (duplicate) {
      setNotice(ar ? 'يوجد أمر نشط من نفس الاستراتيجية لهذا الرمز.' : 'An active order from this strategy/symbol already exists.');
      return;
    }
    api.placePending(p.symbol, {
      entry: p.entry, sl: p.sl, tp1: p.tp1, direction: p.direction,
      source: `factory:${p.verdict.toLowerCase()}`, strategyId: p.strategyId,
    });
    placedRef.current.add(p.id);
  }, [ar]);

  // Automatic placement: PASS verdicts ONLY, and only in auto mode.
  useEffect(() => {
    if (mode !== 'auto') return;
    for (const p of proposals) {
      if (p.verdict !== 'PASS') continue;
      if (placedRef.current.has(p.id)) continue;
      placeProposal(p);
    }
    // Batch layer: same PASS-only rule, plus the batch system itself must
    // have EARNED PASS on its own recorded rounds — PAPER-only until then.
    // A cooldown consumes exactly one skipped batch in auto mode too, so the
    // batch layer can never freeze permanently after a losing round.
    if (cooldown && batchCandidates.length > 0) {
      releaseCooldown(true);
    }
    const batchKey = `batch:${batchPlan.trades.map((t) => t.id).join('|')}`;
    if (
      batchPlan.trades.some((t) => t.verdict === 'PASS')
      && batchQual.verdict === 'PASS'
      && activeBatchCount === 0
      && !cooldown
      && !placedRef.current.has(batchKey)
    ) {
      placedRef.current.add(batchKey);
      placeBatch(true);
    }
  }, [mode, proposals, placeProposal, batchPlan, batchCandidates.length, batchQual, activeBatchCount, cooldown, placeBatch, releaseCooldown]);

  const killSwitch = () => {
    setMode('off');
    setNotice(ar ? 'تم إيقاف المصنع — لم يتم إلغاء أي أوامر معلقة قائمة.' : 'Factory stopped — existing pending orders were NOT cancelled.');
  };

  const modeButton = (id: FactoryMode, label: string) => (
    <button
      type="button"
      key={id}
      data-factory-mode={id}
      aria-pressed={mode === id}
      onClick={() => setMode(id)}
      className={`min-h-9 flex-1 rounded-lg border px-2 text-[10px] font-bold ${mode === id ? 'border-gold bg-gold/15 text-gold' : 'border-line text-slate-400'}`}
    >
      {label}
    </button>
  );

  const px = (v: number) => v.toLocaleString('en-US', { maximumFractionDigits: 2 });

  return (
    <section className="mt-2 rounded-xl border border-gold/30 bg-card/60 p-2.5" data-factory-panel="true">
      <div className="flex items-center justify-between gap-2">
        <strong className="text-[11px] text-gold">
          {ar ? '🏭 مصنع الإشارات الورقي' : '🏭 Paper Signal Factory'}
        </strong>
        <span className="text-[8px] text-slate-500" translate="no">
          {lastScan ? new Date(lastScan).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '—'}
        </span>
      </div>
      <p className="mt-1 text-[9px] leading-4 text-slate-400">
        {ar
          ? 'مسح مركز فقط: مؤهلة PASS · ورق بموافقة · مسح يدوي فقط. التنفيذ تجريبي، والمصنع يعمل والمتصفح مفتوح.'
          : 'Strict gate: PASS auto · PAPER manual approval · scan signals manual only. Paper execution; runs while the page is open.'}
      </p>

      <div className="mt-2 flex gap-1.5" role="group" aria-label={ar ? 'وضع المصنع' : 'Factory mode'}>
        {modeButton('off', ar ? 'مغلق' : 'Off')}
        {modeButton('manual', ar ? 'موافقة يدوية' : 'Manual approve')}
        {modeButton('auto', ar ? 'تلقائي ورق (PASS)' : 'Auto paper (PASS)')}
      </div>

      <div className="mt-1.5 flex gap-1.5">
        <button
          type="button"
          data-factory-scan="true"
          disabled={scanning}
          onClick={() => { void scanNow(); }}
          className="min-h-9 flex-1 rounded-lg border border-gold/50 bg-gold/10 px-2 text-[10px] font-bold text-gold disabled:opacity-50"
        >
          {scanning ? (ar ? 'جارٍ المسح…' : 'Scanning…') : (ar ? 'مسح المصنع الآن' : 'Scan factory now')}
        </button>
        {mode !== 'off' && (
          <button
            type="button"
            data-factory-kill="true"
            onClick={killSwitch}
            className="min-h-9 rounded-lg border border-rose-500/50 bg-rose-500/10 px-2.5 text-[10px] font-bold text-rose-300"
          >
            {ar ? 'إيقاف طارئ' : 'Kill switch'}
          </button>
        )}
      </div>

      <p className="mt-1 text-[8px] text-slate-500" translate="no">
        {ar ? 'نشطة من المصنع' : 'Active factory'} {activeFactoryCount}/{MAX_ACTIVE_FACTORY_ORDERS}
        {fundingUnavailable > 0 ? ` · ${ar ? 'فاندينج غير متاح' : 'funding unavailable'} ${fundingUnavailable}` : ''}
      </p>
      {notice && <p className="mt-1 rounded border border-amber-500/40 bg-amber-500/10 px-2 py-1 text-[9px] text-amber-200" data-factory-notice="true">{notice}</p>}

      <div className="mt-2 space-y-1.5" data-factory-proposals="true">
        {proposals.length === 0 && (
          <p className="text-[10px] text-slate-500">
            {ar ? 'لا مقترحات بعد — اضغط «مسح المصنع الآن».' : 'No proposals yet — press “Scan factory now”.'}
          </p>
        )}
        {proposals.map((p) => {
          const already = demo.account.orders.some(
            (o) => o.strategyId === p.strategyId && o.symbol === p.symbol && o.status !== 'closed',
          );
          const canAuto = mode === 'auto' && p.verdict === 'PASS';
          return (
            <div key={p.id} data-factory-proposal={p.id} className="rounded-lg border border-line bg-ink/50 px-2 py-1.5 text-[9px]">
              <div className="flex items-center justify-between gap-2">
                <span translate="no">
                  <b className={p.direction === 'long' ? 'text-emerald-300' : 'text-rose-300'}>{p.direction.toUpperCase()}</b>{' '}
                  <b>{p.symbol.toUpperCase()}</b> · {p.frame} · {p.label}
                </span>
                <span
                  className={`rounded border px-1.5 py-0.5 font-bold ${p.verdict === 'PASS' ? 'border-emerald-500/50 text-emerald-300' : p.verdict === 'PAPER' ? 'border-amber-500/50 text-amber-300' : 'border-sky-500/50 text-sky-300'}`}
                  translate="no"
                >
                  {p.verdict}
                </span>
              </div>
              <div className="mt-0.5 flex flex-wrap gap-x-2 text-slate-400" translate="no">
                <span>@ {px(p.entry)}</span><span>SL {px(p.sl)}</span><span>TP1 {px(p.tp1)}</span><span>{p.rr.toFixed(2)}R</span>
                {p.netExpectancy != null && <span>Net {p.netExpectancy}R</span>}
                {p.tStat != null && <span>t {p.tStat}</span>}
              </div>
              <p className="mt-0.5 text-slate-500">{p.reasons.map(reasonText).join(' · ')}</p>
              <div className="mt-1 flex gap-1.5">
                {already ? (
                  <span className="text-[9px] text-emerald-300">{ar ? 'يوجد أمر نشط من هذه الإشارة ✓' : 'Active order exists for this signal ✓'}</span>
                ) : canAuto ? (
                  <span className="text-[9px] text-gold">{ar ? 'تلقائي ورق — سيتم التعليق عند اكتمال الشروط' : 'Auto paper — will place when conditions hold'}</span>
                ) : (
                  <button
                    type="button"
                    data-factory-approve={p.id}
                    onClick={() => placeProposal(p)}
                    className="min-h-8 flex-1 rounded-lg border border-gold/50 bg-gold/10 px-2 text-[10px] font-bold text-gold"
                  >
                    {ar ? 'موافقة ورقية — علّق أمرًا' : 'Approve paper — place pending'}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* All-At-Once batch layer: the loudness-batched bot mode. A separate
          system from the singles above — its own caps, round log and
          qualification — so the two never share the 3-order factory cap. */}
      <div className="mt-2 rounded-xl border border-sky-400/30 bg-sky-400/5 p-2" data-batch-section="true">
        <div className="flex items-center justify-between gap-2">
          <strong className="text-[11px] text-sky-200">
            ⚡ {ar ? 'دفعة مجمعة (كلها مرة واحدة)' : 'All-At-Once batch'}
          </strong>
          <span
            data-batch-qual="true"
            translate="no"
            className={`shrink-0 rounded border px-1.5 py-0.5 text-[8px] font-bold ${batchQual.verdict === 'PASS' ? 'border-emerald-500/50 text-emerald-300' : batchQual.verdict === 'REJECT' ? 'border-rose-500/50 text-rose-300' : 'border-amber-500/50 text-amber-300'}`}
          >
            {batchSummary.doneCount}/{MIN_AUTO_ROUNDS} {ar ? 'جولة' : 'rounds'} · {batchQual.verdict}
          </span>
        </div>
        <p className="mt-1 text-[8px] leading-4 text-slate-400">
          {ar
            ? 'ترتيب حسب «الأصوات» |Δ|×الرافعة على فريم الشاشة · مرشحو PASS/PAPER المؤهلون فقط · 5% هامش لكل صفقة · الرافعة مشتقة من الوقف فالوقف أبدًا لا يتجاوز −25% من الهامش · أقصى 3 لكل اتجاه · أسوأ جولة نظرية −7.5%.'
            : 'Ranked by loudness |Δ|×leverage on the chart frame · gate-qualified PASS/PAPER only · 5% margin each · leverage derived from the stop so a stop never costs over 25% of margin · max 3 per direction · worst theoretical round −7.5%.'}
        </p>
        {batchPlan.ranked.length > 0 && (
          <div className="mt-1.5 flex flex-wrap gap-1" data-batch-ranked="true">
            {batchPlan.ranked.slice(0, 6).map((r) => (
              <span key={`${r.symbol}-${r.frame}`} className="rounded border border-line bg-ink/50 px-1.5 py-0.5 text-[8px]" translate="no">
                {r.symbol.toUpperCase()} {r.movePct >= 0 ? '▲' : '▼'}{Math.abs(r.movePct).toFixed(2)}% · L{r.loudness.toFixed(1)}
              </span>
            ))}
          </div>
        )}
        {cooldown && (
          <p className="mt-1.5 rounded border border-amber-500/40 bg-amber-500/10 px-2 py-1 text-[9px] text-amber-200" data-batch-cooldown="true">
            {ar ? '⏸ استرداد مخاطرة: آخر جولة خسرت أكثر من 8% — الدفعة القادمة ستُتخطى مرة واحدة.' : '⏸ Risk recovery: last round lost over 8% — the next batch is skipped once.'}
          </p>
        )}
        {batchPlan.skipped ? (
          <p className="mt-1.5 text-[9px] text-slate-500" data-batch-skipped="true">{reasonText(batchPlan.skipped)}</p>
        ) : batchPlan.trades.length > 0 ? (
          <div className="mt-1.5 space-y-1" data-batch-trades="true">
            {batchPlan.trades.map((t) => (
              <div key={t.id} data-batch-trade={t.symbol} className="rounded border border-line bg-ink/50 px-2 py-1 text-[9px]">
                <div className="flex items-center justify-between gap-2" translate="no">
                  <b className={t.direction === 'long' ? 'text-emerald-300' : 'text-rose-300'}>
                    {t.direction.toUpperCase()} {t.symbol.toUpperCase()}
                  </b>
                  <span className="text-slate-400">{t.label} · {t.verdict}</span>
                </div>
                <div className="mt-0.5 flex flex-wrap gap-x-2 text-slate-400" translate="no">
                  <span>@ {px(t.entry)}</span>
                  <span>SL {px(t.sl)}</span>
                  <span>TP1 {px(t.tp1)}</span>
                  <span>{t.leverage.toFixed(1)}x</span>
                  <span>{t.lots} lots</span>
                  <span>{t.rr.toFixed(2)}R</span>
                </div>
              </div>
            ))}
            <button
              type="button"
              data-batch-execute="true"
              onClick={() => placeBatch(false)}
              className="min-h-9 w-full rounded-lg border border-sky-400/50 bg-sky-400/10 px-2 text-[10px] font-bold text-sky-200"
            >
              {ar ? `نفّذ الدفعة الورقية (${batchPlan.trades.length} صفقة)` : `Place paper batch (${batchPlan.trades.length})`}
            </button>
            {mode === 'auto' && (
              <p className="text-[8px] text-slate-500" data-batch-auto-state="true">
                {batchQual.verdict === 'PASS'
                  ? (ar ? 'التلقائي مفعّل: دفعات PASS ستُنفَّذ آليًا.' : 'Auto live: PASS batches are placed automatically.')
                  : (ar ? `التلقائي مقفول حتى PASS — سجل الجولات ${batchSummary.doneCount}/${MIN_AUTO_ROUNDS}.` : `Auto locked until PASS — round log ${batchSummary.doneCount}/${MIN_AUTO_ROUNDS}.`)}
              </p>
            )}
          </div>
        ) : (
          <p className="mt-1.5 text-[9px] text-slate-500" data-batch-empty="true">
            {ar ? 'لا مرشحين مؤهلين للدفعة — شغّل «مسح المصنع الآن» أولًا.' : 'No qualified batch candidates — run “Scan factory now” first.'}
          </p>
        )}
        {batchSummary.rounds.length > 0 && (
          <div className="mt-1.5" data-batch-rounds="true">
            <p className="text-[8px] font-bold text-slate-400">{ar ? 'سجل الجولات' : 'Round log'}</p>
            {batchSummary.rounds.slice(0, 3).map((r) => (
              <p key={r.id} data-batch-round={r.id} className="text-[8px] text-slate-500">
                <span translate="no">
                  {new Date(r.at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} · {r.orders.length} {ar ? 'صفقة' : 'trades'} · {r.frame} ·{' '}
                </span>
                {r.done ? (
                  <span translate="no" className={r.realized >= 0 ? 'text-emerald-300' : 'text-rose-300'}>
                    {(r.lossPct * 100).toFixed(2)}% · {r.meanR.toFixed(2)}R
                  </span>
                ) : (
                  <span translate="no">{ar ? `${r.openCount} لسه مفتوحة` : `${r.openCount} still open`}</span>
                )}
              </p>
            ))}
          </div>
        )}
      </div>

      {companionRows.length > 0 && (
        <div className="mt-2 rounded-lg border border-sky-400/30 bg-sky-400/5 px-2 py-1.5" data-manual-companion="true">
          <p className="text-[9px] font-bold text-sky-200">
            {ar ? 'مرافقة صفقاتك اليدوية' : 'Manual-trade companion'}
          </p>
          <p className="text-[8px] text-slate-500">
            {ar ? 'اقتراح وقف/هدف من آخر بنية — التطبيق بضغطة منك فقط.' : 'Suggested stop/target from latest structure — apply is your tap only.'}
          </p>
          {companionRows.map(({ order, suggestion }) => (
            <div key={order.id} data-companion-order={order.id} className="mt-1 rounded border border-line bg-ink/50 px-2 py-1 text-[9px]">
              <span translate="no">
                <b className={order.side === 'buy' ? 'text-emerald-300' : 'text-rose-300'}>{order.side.toUpperCase()}</b>{' '}
                {order.symbol.toUpperCase()} · @{order.entry.toLocaleString('en-US', { maximumFractionDigits: 2 })}
              </span>
              {suggestion ? (
                <div className="mt-0.5 flex flex-wrap items-center gap-x-2 text-slate-400">
                  <span translate="no">SL {suggestion.sl.toLocaleString('en-US', { maximumFractionDigits: 2 })}</span>
                  <span translate="no">TP1 {suggestion.tp1.toLocaleString('en-US', { maximumFractionDigits: 2 })}</span>
                  {suggestion.canApply ? (
                    <button
                      type="button"
                      data-companion-apply={order.id}
                      onClick={() => demo.modifyOrder(order.id, { sl: suggestion.sl, tp1: suggestion.tp1 })}
                      className="rounded border border-sky-400/50 bg-sky-400/10 px-1.5 py-0.5 text-[8px] font-bold text-sky-200"
                    >
                      {ar ? 'تطبيق المقترح' : 'Apply suggestion'}
                    </button>
                  ) : (
                    <span className="text-slate-500">{ar ? 'لا ينطبق على دخولك الحالي' : 'Does not fit your entry'}</span>
                  )}
                </div>
              ) : (
                <span className="text-slate-500"> — {ar ? 'لا بيانات كافية بعد' : 'not enough data yet'}</span>
              )}
            </div>
          ))}
        </div>
      )}

      {blocked.length > 0 && (
        <div className="mt-2 rounded-lg border border-line bg-ink/40 px-2 py-1.5" data-factory-blocked="true">
          <p className="text-[9px] font-bold text-slate-400">{ar ? 'مرفوضة/غير حية الآن' : 'Rejected / not live now'}</p>
          {blocked.map((b, i) => (
            <p key={`${b.label}-${i}`} className="text-[8px] leading-4 text-slate-500">
              <span translate="no">{b.label}</span> — {reasonText(b.reason)}
            </p>
          ))}
        </div>
      )}
    </section>
  );
}
