'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { DemoAccountApi } from '@/lib/useDemoAccount';
import { demoMultiplier, type DemoOrder } from '@/lib/useDemoAccount';
import { correlationFromCloses } from '@/lib/paperEngine';
import type { SchoolPlan } from '@/lib/schoolEngine';
import type { MarketContextResult } from '@/lib/marketContext';
import type { MetaMap } from '@/lib/data';
import { runAutoScan, type AutoScanResult } from '@/lib/autoScan';
import {
  FACTORY_LIVE_SYMBOLS,
  findLiveSeries,
  gateLiveProposal,
  loadFactoryLive,
  type LiveFactoryFeed,
} from '@/lib/factoryLive';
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
import {
  hardRiskGate,
  scoreTrade,
  type ScoringSignal,
  type ScoringResult,
} from '@/lib/hybridScoring';
import { detectRegime } from '@/lib/marketRegime';
import { recordDecision, loadJournal, linkJournalOrder, markJournalOverridden, type JournalEntry } from '@/lib/decisionJournal';
import { learnedAdjustment, loadLearningApply, schoolOf } from '@/lib/learning';
import { analyzeRiskSizing, loadRiskApply, RISK_APPLY_KEY } from '@/lib/riskLab';
import { deriveCockpitState, type CockpitLiveState } from '@/lib/botCockpit';
import { cloudSyncStatus } from '@/lib/cloudSync';
import BotAnalytics from './BotAnalytics';
import {
  DEFAULT_NOTIFY_SETTINGS,
  dispatchAlert,
  loadNotifySettings,
  saveNotifySettings,
  type NotifySettings,
} from '@/lib/notify';
import {
  FACTORY_PRESETS,
  loadFactoryPreset,
  presetAllows,
  saveFactoryPreset,
} from '@/lib/factoryPresets';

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

/** Cheap content fingerprint so storage sync never setState-loops on equal data. */
function batchSig(rounds: BatchRound[], cooldown: boolean): string {
  return `${cooldown ? 1 : 0}|${rounds.map((r) => `${r.id}:${r.orders.length}`).join(',')}`;
}

export default function FactoryPanel({
  demo, lang, schoolPlan, meta, currentSymbol, currentFrame, khulioMode,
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
  const batchSigRef = useRef<string>('');
  const placedRef = useRef<Set<string>>(new Set());
  const journalRecordedRef = useRef<Set<string>>(new Set());
  const [journal, setJournal] = useState<JournalEntry[]>([]);
  const [notifyOpen, setNotifyOpen] = useState(false);
  const [notifySettings, setNotifySettings] = useState<NotifySettings>(DEFAULT_NOTIFY_SETTINGS);
  const [notifyTest, setNotifyTest] = useState<{ busy: boolean; result: string }>({ busy: false, result: '' });
  const [presetId, setPresetId] = useState<string>(() => loadFactoryPreset());
  const [learningApply, setLearningApply] = useState<boolean>(() => loadLearningApply());
  const [riskApply, setRiskApply] = useState<boolean>(() => loadRiskApply());
  // Live Binance feed for the 9 crypto symbols (all scan frames). Static
  // fixtures are NEVER used for factory scoring/scanning — if live data fails,
  // the factory says so and refuses to score or auto-place.
  const [liveFeed, setLiveFeed] = useState<LiveFactoryFeed | null>(null);
  const [liveLoading, setLiveLoading] = useState(true);
  const liveMarket = liveFeed?.ok ? liveFeed.market : null;
  // Inline manual-edit ticket: user can correct levels/size before approving.
  const [editId, setEditId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<{ entry: string; sl: string; tp1: string; lots: string }>({ entry: '', sl: '', tp1: '', lots: '' });
  const [confirmCancelPending, setConfirmCancelPending] = useState(false);
  const [undoCancel, setUndoCancel] = useState<DemoOrder[]>([]);
  const [cloud, setCloud] = useState(() => cloudSyncStatus());
  const notifySettingsRef = useRef(notifySettings);
  notifySettingsRef.current = notifySettings;
  /** Fire-and-forget alert through every configured channel. */
  const pushAlert = useCallback((title: string, text: string, payload?: unknown) => {
    const s = notifySettingsRef.current;
    if (!s.telegramToken && !s.webhookUrl && !s.browserEnabled) return;
    void dispatchAlert(s, title, text, payload);
  }, []);

  const updateNotify = useCallback((patch: Partial<NotifySettings>) => {
    setNotifySettings((prev) => {
      const next = { ...prev, ...patch };
      saveNotifySettings(next);
      // Keep the other panel mount (and other tabs via storage) in sync.
      try { window.dispatchEvent(new CustomEvent('az:notify-settings', { detail: next })); } catch { /* noop */ }
      return JSON.stringify(prev) === JSON.stringify(next) ? prev : next;
    });
  }, []);

  const choosePreset = useCallback((id: string) => {
    setPresetId(id);
    saveFactoryPreset(id);
    try { window.dispatchEvent(new CustomEvent('az:factory-preset', { detail: id })); } catch { /* noop */ }
  }, []);

  const sendNotifyTest = useCallback(async () => {
    setNotifyTest({ busy: true, result: '' });
    const s = notifySettingsRef.current;
    const results = await dispatchAlert(
      s,
      ar ? '✅ اختبار تنبيهات AZ Chart' : '✅ AZ Chart alert test',
      ar ? 'لو وصلتك الرسالة دي، الربط شغال — تنبيهات المصنع هتوصل هنا.' : 'If you received this, the channel works — factory alerts will arrive here.',
      { kind: 'test' },
    );
    if (!results.length) {
      setNotifyTest({ busy: false, result: ar ? 'ضيف Bot Token + Chat ID أو Webhook أو فعّل المتصفح أولًا.' : 'Add Bot Token + Chat ID or a Webhook, or enable browser alerts first.' });
      return;
    }
    const ok = results.filter((r) => r.ok).map((r) => r.channel).join(', ');
    const bad = results.filter((r) => !r.ok).map((r) => `${r.channel}:${r.detail}`).join(' · ');
    setNotifyTest({
      busy: false,
      result: `${ok ? `✓ ${ok}` : ''}${bad ? ` ✗ ${bad}` : ''}`.trim(),
    });
  }, [ar]);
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
    const onStorage = (e: StorageEvent) => {
      if (e.key !== MODE_KEY) return;
      const raw = e.newValue;
      if (raw === 'off' || raw === 'manual' || raw === 'auto') setMode(raw);
    };
    window.addEventListener('az:factory-mode', onMode);
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener('az:factory-mode', onMode);
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  useEffect(() => {
    const onCloud = (e: Event) => {
      const detail = (e as CustomEvent<{ online?: boolean; configured?: boolean }>).detail;
      if (detail) setCloud({ online: Boolean(detail.online), configured: Boolean(detail.configured), deviceId: cloudSyncStatus().deviceId });
      else setCloud(cloudSyncStatus());
    };
    window.addEventListener('az:cloud-status', onCloud);
    return () => window.removeEventListener('az:cloud-status', onCloud);
  }, []);

  // All-At-Once batch state (bot-only layer, local device storage). The panel
  // mounts twice (mobile dock + AI drawer); both copies stay in sync through
  // the same storage + event the floating bot card listens to.
  useEffect(() => {
    const syncFromStorage = () => {
      const nextRounds = loadBatchRounds();
      const nextCooldown = loadBatchCooldown();
      const sig = batchSig(nextRounds, nextCooldown);
      // Idempotent: an equal storage read must NOT create a new state reference,
      // otherwise event -> setState(new array) -> broadcast -> event loops forever.
      if (sig === batchSigRef.current) return;
      batchSigRef.current = sig;
      setBatchRounds(nextRounds);
      setCooldown(nextCooldown);
    };
    syncFromStorage();
    window.addEventListener('az:batch-rounds', syncFromStorage);
    window.addEventListener('storage', syncFromStorage);
    return () => {
      window.removeEventListener('az:batch-rounds', syncFromStorage);
      window.removeEventListener('storage', syncFromStorage);
    };
  }, []);

  // Decision journal + alert channels + preset: load once, stay in sync
  // across the two panel mounts and browser tabs.
  useEffect(() => {
    const syncJournal = () => setJournal(loadJournal());
    const syncNotify = (e?: Event) => {
      const d = (e as CustomEvent | undefined)?.detail;
      if (d && typeof d === 'object') {
        setNotifySettings((prev) => (JSON.stringify(prev) === JSON.stringify(d) ? prev : d as NotifySettings));
      } else {
        setNotifySettings(loadNotifySettings());
      }
    };
    const syncPreset = (e?: Event) => {
      const d = (e as CustomEvent | undefined)?.detail;
      const next = typeof d === 'string' ? d : loadFactoryPreset();
      setPresetId((prev) => (prev === next ? prev : next));
    };
    const syncLearning = () => setLearningApply(loadLearningApply());
    const syncRisk = () => setRiskApply(loadRiskApply());
    const onStorage = (e: StorageEvent) => {
      if (e.key === null || e.key === 'az-notify-settings-v1') syncNotify();
      if (e.key === null || e.key === 'az-factory-preset-v1') syncPreset();
      if (e.key === null || e.key === 'az-learning-apply-v1') syncLearning();
      if (e.key === null || e.key === RISK_APPLY_KEY) syncRisk();
    };
    syncJournal();
    syncNotify();
    syncPreset();
    syncLearning();
    syncRisk();
    window.addEventListener('az:decision-journal', syncJournal);
    window.addEventListener('az:notify-settings', syncNotify);
    window.addEventListener('az:factory-preset', syncPreset);
    window.addEventListener('az:learning-settings', syncLearning);
    window.addEventListener('az:risk-settings', syncRisk);
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener('az:decision-journal', syncJournal);
      window.removeEventListener('az:notify-settings', syncNotify);
      window.removeEventListener('az:factory-preset', syncPreset);
      window.removeEventListener('az:learning-settings', syncLearning);
      window.removeEventListener('az:risk-settings', syncRisk);
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  // Record one journal row per visible proposal id the first time it is scored.
  useEffect(() => {
    for (const p of scopedProposals) {
      if (journalRecordedRef.current.has(p.id)) continue;
      const scored = scoreMap.get(p.id);
      if (!scored) continue; // wait until bars/scoring are available
      journalRecordedRef.current.add(p.id);
      recordDecision({
        dedupeKey: p.id,
        symbol: p.symbol, frame: p.frame, strategyId: p.strategyId, direction: p.direction,
        entry: p.entry, sl: p.sl, tp1: p.tp1,
        score: scored.score, decision: scored.decision, regime: scored.regime,
        reasons: scored.reasons, contributing: scored.contributing,
      });
    }
    // Deps use the raw inputs (both declared above this effect); the callback
    // reads the memoized scopedProposals/scoreMap bindings after render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [proposals, presetId]);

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
      LIVE_DATA_UNAVAILABLE: ['لا بيانات حية لهذا الرمز — المصنع لا يستخدم بيانات قديمة', 'No live data for this symbol — factory does not use stale fixtures'],
      STALE_DATA: ['بيانات السوق متأخرة عن الوقت الحالي — محجوب', 'Market data is stale — blocked'],
      STALE_PRICE: ['سعر الدخول بعيد عن السعر الحي — مستوى قديم محجوب', 'Entry price is far from the live price — stale level blocked'],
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

  // School preset scope: the chosen family allow-list narrows proposals for
  // the list, scoring, journal, auto-placement and the batch alike.
  const scopedProposals = useMemo(
    () => proposals.filter((p) => presetAllows(presetId, p.strategyId)),
    [proposals, presetId],
  );
  const hiddenByPreset = proposals.length - scopedProposals.length;

  // Refresh the live feed on mount and every 60s (module cache coalesces the
  // two panel mounts into one request batch).
  useEffect(() => {
    let alive = true;
    const refresh = async () => {
      try {
        const feed = await loadFactoryLive();
        if (!alive) return;
        setLiveFeed(feed);
      } catch {
        if (alive) setLiveFeed(null);
      } finally {
        if (alive) setLiveLoading(false);
      }
    };
    void refresh();
    const timer = window.setInterval(() => { void refresh(); }, 60_000);
    return () => { alive = false; window.clearInterval(timer); };
  }, []);

  // Loudness window = the chart's selected frame; fall back to the symbol's
  // own series frame when that exact frame is absent. Live data only.
  const moveOf = useCallback((symbolKey: string, frame: string) => {
    const series = findLiveSeries(liveMarket, symbolKey, frame);
    const bars = series?.bars;
    if (!bars || bars.length < 2) return null;
    const prev = Number(bars[bars.length - 2]?.c);
    const last = Number(bars[bars.length - 1]?.c);
    if (!(prev > 0) || !(last > 0) || !Number.isFinite(prev) || !Number.isFinite(last)) return null;
    return { move: last / prev - 1, frame: series.frame };
  }, [liveMarket]);

  // Kelly/vol-target sizing is advisory until the user opts in. It can only
  // SHRINK batch risk; the planner still clamps to the hard 1.25% budget.
  const riskSizing = useMemo(() => analyzeRiskSizing(journal.map((e) => ({
    r: Number.isFinite(e.outcome?.rMultiple)
      ? Number(e.outcome?.rMultiple)
      : (e.riskUsd && e.outcome ? e.outcome.pnl / e.riskUsd : NaN),
    at: e.outcome?.closedAt || e.at,
  }))), [journal]);
  const effectiveRiskFrac = riskApply && riskSizing.enough && riskSizing.edgePositive
    ? riskSizing.recommendedFrac
    : undefined;

  // --- hybrid scoring bridge (must precede batch planning) ------------------
  // Memoized so unrelated state changes (notices, toggles, analytics) do not
  // re-run the 12-dimension scoring and batch planner on every render.
  const { scoreMap, batchPlan, batchMeanScore, scoreBlockedCount } = useMemo(() => {
    const assetClassOf = (symbolKey: string): 'crypto' | 'forex' | 'stocks' => {
      const s = findLiveSeries(liveMarket, symbolKey);
      const cls = s?.assetClass;
      if (cls === 'Gold/Metals') return 'forex';
      if (cls === 'US Indices') return 'stocks';
      return 'crypto';
    };
    const barsOf = (symbolKey: string, frame: string) => {
      const s = findLiveSeries(liveMarket, symbolKey, frame);
      return s?.bars?.slice(-60) ?? [];
    };
    const scoreProposal = (p: { symbol: string; frame?: string; direction: 'long' | 'short'; entry: number; sl: number; tp1: number; strategyId?: string }): ScoringResult | null => {
      const liveGate = gateLiveProposal(liveMarket, p);
      if (!liveGate.ok) return null;
      const bars = barsOf(p.symbol, p.frame || currentFrame).map((b) => ({ c: b.c, h: b.h, l: b.l, v: b.v }));
      if (!bars.length) return null;
      const signal: ScoringSignal = {
        symbol: p.symbol, assetClass: assetClassOf(p.symbol), direction: p.direction,
        entry: p.entry, sl: p.sl, tp1: p.tp1, frame: p.frame || currentFrame,
        strategyId: p.strategyId, bars,
      };
      const gate = hardRiskGate(signal);
      if (!gate.ok) return null;
      let result = scoreTrade(signal);
      // Optional Bayesian learning nudge: bounded ±10, requires >=5 settled
      // outcomes in this school×regime cell. Hard risk gates already passed
      // above and are never touched by the adjustment.
      if (learningApply) {
        const adj = learnedAdjustment(journal, schoolOf(p.strategyId), result.regime);
        if (adj.active && adj.adjust !== 0) {
          const score = Math.round(Math.max(0, Math.min(100, result.score + adj.adjust)) * 10) / 10;
          const decision = score >= 80 ? 'auto' : score >= 60 ? 'review' : 'reject';
          result = {
            ...result,
            score,
            decision,
            reasons: [...result.reasons, 'LEARNED_ADJ'],
            contributing: [...result.contributing, `${adj.adjust > 0 ? '+' : ''}${adj.adjust} تعلم`],
          };
        }
      }
      return result;
    };
    // One score per visible (preset-scoped) proposal id; cheap indicator math.
    const scoreMap = new Map<string, ScoringResult | null>();
    for (const p of scopedProposals) scoreMap.set(p.id, scoreProposal(p));

    const batchCandidates: BatchCandidate[] = scopedProposals
      .filter((p) => p.verdict === 'PASS' || p.verdict === 'PAPER')
      // Adaptive gate: a real score is REQUIRED. null means missing bars OR a
      // failed hard risk gate — both must stay out of the batch (previously a
      // null score fell through and let a hard-gate rejection reach the UI).
      .filter((p) => {
        const s = scoreMap.get(p.id);
        return !!s && s.score >= 60;
      })
      .map((p) => ({
        id: p.id, symbol: p.symbol, frame: p.frame, strategyId: p.strategyId, label: p.label,
        direction: p.direction, entry: p.entry, sl: p.sl, tp1: p.tp1, rr: p.rr,
        verdict: (p.verdict === 'PASS' ? 'PASS' : 'PAPER') as BatchCandidate['verdict'],
      }));

    // Correlation-aware batch sizing: measure actual 1h return correlation of
    // the live universe so a same-direction high-rho cluster caps at 2 trades.
    const closesBySymbol = new Map<string, number[]>();
    for (const key of FACTORY_LIVE_SYMBOLS) {
      const series = findLiveSeries(liveMarket, key, '1h');
      if (series?.bars?.length) closesBySymbol.set(key, series.bars.map((b) => Number(b.c)));
    }
    const corrOf = (a: string, b: string): number => {
      if (a === b) return 1;
      const ca = closesBySymbol.get(a);
      const cb = closesBySymbol.get(b);
      if (!ca || !cb) return 0;
      return correlationFromCloses(ca, cb);
    };

    const batchPlan = planBatch(batchCandidates, {
      moveOf,
      balance: demo.account.balance,
      multiplier: demoMultiplier,
      activeBatchOrders: activeBatchCount,
      cooldownActive: cooldown,
      corrOf,
      riskFrac: effectiveRiskFrac,
    });
    // Mean adaptive score of the trades this batch would place.
    const batchMeanScore = batchPlan.trades.length
      ? Math.round((batchPlan.trades.reduce((a, t) => a + (scoreMap.get(t.id)?.score ?? 0), 0) / batchPlan.trades.length) * 10) / 10
      : 0;
    // Qualified proposals the adaptive gate (<60) kept out of the batch, so the
    // empty state can explain WHY instead of looking broken.
    const scoreBlockedCount = scopedProposals.filter((p) => {
      if (p.verdict !== 'PASS' && p.verdict !== 'PAPER') return false;
      const s = scoreMap.get(p.id);
      return !!s && s.score < 60;
    }).length;
    return { scoreMap, batchPlan, batchMeanScore, scoreBlockedCount };
  }, [scopedProposals, liveMarket, currentFrame, demo.account.balance, activeBatchCount, cooldown, moveOf, learningApply, journal, effectiveRiskFrac]);

  const batchSummary = useMemo(
    () => summarizeBatchRounds(batchRounds, demo.account.orders),
    [batchRounds, demo.account.orders],
  );
  const batchQual = useMemo(() => batchQualification(batchSummary.meanRPerRound), [batchSummary]);

  const liveState: CockpitLiveState = liveLoading
    ? 'loading'
    : !liveFeed?.ok
      ? 'error'
      : liveFeed.freshSymbols.length >= FACTORY_LIVE_SYMBOLS.length
        ? 'ok'
        : 'partial';
  const cockpit = useMemo(() => deriveCockpitState({
    mode,
    liveState,
    scanning,
    cooldown,
    activeBatchOrders: activeBatchCount,
    activeFactoryOrders: activeFactoryCount,
    proposalCount: scopedProposals.length,
    qualification: batchQual.verdict,
  }), [
    mode, liveState, scanning, cooldown, activeBatchCount, activeFactoryCount,
    scopedProposals.length, batchQual.verdict,
  ]);

  // Broadcast a batch-state change exactly once per user/system action. We do
  // NOT broadcast on every state change (that created an ~840 events/s storm);
  // the storage listener is signature-guarded so equal reads never loop.
  const emitBatchChange = useCallback((rounds: BatchRound[], cooldown: boolean) => {
    batchSigRef.current = batchSig(rounds, cooldown);
    try { window.dispatchEvent(new CustomEvent('az:batch-rounds')); } catch { /* noop */ }
  }, []);

  // A completed round that lost > 8% arms a one-batch cooldown.
  useEffect(() => {
    const last = batchSummary.lastDone;
    if (!last || last.lossPct >= -ROUND_LOSS_SKIP_FRAC) return;
    if (cooldownRoundRef.current === last.id) return;
    cooldownRoundRef.current = last.id;
    setCooldown(true);
    storeBatchCooldown(true);
    emitBatchChange(batchRounds, true);
  }, [batchSummary.lastDone, batchRounds, emitBatchChange]);

  /** Consume the one-batch skip armed after a >8% round loss. */
  const releaseCooldown = useCallback((auto: boolean): void => {
    setCooldown(false);
    storeBatchCooldown(false);
    emitBatchChange(batchRounds, false);
    if (!auto) {
      setNotice(ar ? '⏸ استرداد مخاطرة: آخر جولة خسرت أكثر من 8% — تم تخطي هذه الدفعة مرة واحدة.' : '⏸ Risk recovery: last round lost over 8% — this batch was skipped once.');
    }
  }, [ar, batchRounds, emitBatchChange]);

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
    // The account state does not flush between synchronous placePending calls,
    // so reserve the batch's margin locally as well as inside the account hook.
    let batchMarginReserved = 0;
    const batchMarginAvailable = api.freeMargin;
    for (const t of trades) {
      const duplicate = api.account.orders.some(
        (o) => o.strategyId === t.strategyId && o.symbol === t.symbol && o.status !== 'closed',
      );
      if (duplicate) continue;
      if (batchMarginReserved + t.margin > batchMarginAvailable) continue;
      batchMarginReserved += t.margin;
      const orderId = api.placePending(t.symbol, {
        entry: t.entry, sl: t.sl, tp1: t.tp1, direction: t.direction, lots: t.lots,
        margin: t.margin, leverage: t.leverage, trailing: true,
        source: `batch:${t.verdict.toLowerCase()}`, strategyId: t.strategyId,
      });
      if (orderId) {
        // Freeze the INITIAL structural risk in USD. Trailing/breakeven later
        // moves order.sl, and recomputing risk from that would inflate R.
        const riskUsd = Math.abs(t.entry - t.sl) * t.lots * demoMultiplier(t.symbol);
        linkJournalOrder(t.id, orderId, { lots: t.lots, riskUsd });
        placed.push({ orderId, symbol: t.symbol, strategyId: t.strategyId, direction: t.direction, verdict: t.verdict });
      }
    }
    if (!placed.length) {
      if (!auto) setNotice(ar ? 'كل صفقات الدفعة موجودة بالفعل كأوامر نشطة.' : 'All batch trades already exist as active orders.');
      return;
    }
    const round: BatchRound = {
      id: `round-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      at: Date.now(), frame: currentFrame, balanceAt, orders: placed,
    };
    const nextRounds = [round, ...batchRounds].slice(0, 50);
    saveBatchRounds(nextRounds);
    setBatchRounds(nextRounds);
    emitBatchChange(nextRounds, cooldown);
    setNotice(ar ? `تم إنشاء ${placed.length} أوامر معلقة للدفعة المجمعة — ستُملأ عند السعر ✓` : `Batch created: ${placed.length} pending paper orders — they fill at price ✓`);
    pushAlert(
      ar ? '⚡ دفعة مجمعة جديدة' : '⚡ New All-At-Once batch',
      `${placed.length} ${ar ? 'صفقة ورقية' : 'paper trades'} · ${currentFrame} · ${ar ? 'متوسط التقييم' : 'mean score'} ${batchMeanScore}/100`,
      { kind: 'batch', count: placed.length, frame: currentFrame, meanScore: batchMeanScore },
    );
  }, [ar, batchPlan, cooldown, batchRounds, currentFrame, reasonText, releaseCooldown, pushAlert, batchMeanScore, emitBatchChange]);

  // Manual-order companion: for each open manual order, the structure-based
  // stop/target the bot would suggest from the latest bars of its symbol.
  // Applying is always an explicit user tap (modifyOrder re-checks >=1.5R).
  const companionRows = demo.openOrders
    .filter((o) => !o.source)
    .slice(0, 3)
    .map((order) => {
      const series = findLiveSeries(liveMarket, order.symbol, currentFrame);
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
    setLiveLoading(true);
    const found: FactoryProposal[] = [];
    const blockedItems: BlockedItem[] = [];
    let unavailable = 0;
    try {
      // Freshness gate: the scan requires a fresh live Binance snapshot. No
      // fallback to stale static fixtures when the feed is unavailable.
      const feed = await loadFactoryLive();
      setLiveFeed(feed);
      setLiveLoading(false);
      const scanMarket = feed.ok ? feed.market : null;
      if (!scanMarket) {
        setNotice(ar
          ? 'بيانات Binance الحية غير متاحة — المسح متوقف ولن نستخدم بيانات قديمة.'
          : 'Live Binance data unavailable — scan stopped; stale fixtures are not used.');
        return;
      }
      const gatePush = (proposal: FactoryProposal) => {
        const gate = gateLiveProposal(scanMarket, proposal);
        if (!gate.ok) {
          blockedItems.push({ label: `${proposal.symbol.toUpperCase()} · ${proposal.label}`, reason: gate.reason });
          return;
        }
        found.push(proposal);
      };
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
          gatePush({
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
      if (!khulioMode && scanMarket.series.length) {
        type SeriesRow = MarketContextResult['series'][number];
        const frameRank = (frame: string) => (frame === '1h' ? 0 : frame === '4h' ? 1 : 2);
        const bestBySymbol = new Map<string, SeriesRow>();
        for (const series of scanMarket.series) {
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
          gatePush({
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

      // 3) Auto-scan signals from the live snapshot only (9 crypto symbols):
      // proposals for manual paper approval, never automatic placement.
      if (!khulioMode) {
        const liveScan = runAutoScan(scanMarket);
        for (const signal of liveScan.signals.slice(0, 6)) {
          const entry = signal.entry ? (signal.entry.low + signal.entry.high) / 2 : signal.price;
          const sl = signal.sl ?? 0;
          const tp1 = signal.tp1 ?? 0;
          if (!(entry > 0) || !(sl > 0) || !(tp1 > 0)) continue;
          const rr = rrOf(entry, sl, tp1);
          if (!(rr >= 1.5)) continue;
          const key = String(signal.symbolKey || signal.symbol || '').toLowerCase();
          if (!key) continue;
          gatePush({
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
  }, [ar, currentFrame, currentSymbol, khulioMode, meta, schoolPlan, scanning]);

  const scanRef = useRef(scanNow);
  scanRef.current = scanNow;

  // Periodic rescan while armed (page must stay open: static export, no server
  // loop — stated honestly in the UI). The panel mounts twice (persistent dock +
  // AI drawer); a Web Lock elects ONE recurring scanner per origin so the two
  // mounts (and extra tabs) do not double the funding/klines request load.
  // Every armed instance still runs one immediate scan when opened so its own
  // proposal list is populated; only the 60s interval is leader-only.
  useEffect(() => {
    if (mode === 'off') return;
    let timer: number | undefined;
    let cancelled = false;
    let abortLeader: (() => void) | undefined;

    void scanRef.current();

    const startInterval = () => {
      if (timer != null) return;
      timer = window.setInterval(() => { void scanRef.current(); }, SCAN_INTERVAL_MS);
    };

    const locks = typeof navigator !== 'undefined' ? (navigator as Navigator & { locks?: LockManager }).locks : undefined;
    if (locks && typeof locks.request === 'function') {
      const ctrl = new AbortController();
      abortLeader = () => ctrl.abort();
      locks.request('az-factory-scan-leader-v1', { signal: ctrl.signal }, async (lock) => {
        if (cancelled || !lock) return;
        startInterval();
        // Hold the exclusive lock until this effect cleans up (abort resolves).
        await new Promise<void>((resolve) => {
          ctrl.signal.addEventListener('abort', () => resolve(), { once: true });
        });
      }).catch(() => { /* lock aborted/unavailable: this instance scans once only */ });
    } else {
      startInterval();
    }

    return () => {
      cancelled = true;
      if (timer != null) window.clearInterval(timer);
      abortLeader?.();
    };
  }, [mode]);

  const placeProposal = useCallback((
    p: FactoryProposal,
    override?: { entry: number; sl: number; tp1: number; lots?: number },
  ) => {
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
    const entry = override?.entry ?? p.entry;
    const sl = override?.sl ?? p.sl;
    const tp1 = override?.tp1 ?? p.tp1;
    const orderId = api.placePending(p.symbol, {
      entry, sl, tp1, direction: p.direction, lots: override?.lots, trailing: true,
      source: `factory:${p.verdict.toLowerCase()}`, strategyId: p.strategyId,
    });
    if (orderId) {
      placedRef.current.add(p.id);
      const linkLots = override?.lots
        ?? (demo.sizeMode === 'mult' ? demo.mult * 0.01 : demo.lot);
      const riskUsd = Math.abs(entry - sl) * linkLots * demoMultiplier(p.symbol);
      linkJournalOrder(p.id, orderId, {
        lots: linkLots, riskUsd, overridden: !!override, entry, sl, tp1,
      });
      setEditId(null);
      const sc = scoreMap.get(p.id);
      pushAlert(
        ar ? '⚡ إشارة مصنع جديدة' : '⚡ New factory signal',
        `${p.direction.toUpperCase()} ${p.symbol.toUpperCase()} @ ${entry} · ${p.frame}`
          + (sc ? ` · ${ar ? 'تقييم' : 'score'} ${sc.score}/100 (${sc.regime})` : '')
          + ` · R:R ${(Math.abs(tp1 - entry) / Math.max(1e-9, Math.abs(entry - sl))).toFixed(2)}`
          + (override ? (ar ? ' · معدّلة يدويًا' : ' · manually edited') : ''),
        { kind: 'factory', symbol: p.symbol, direction: p.direction, score: sc?.score ?? null, edited: !!override },
      );
    }
  }, [ar, scoreMap, pushAlert]);

  const startEdit = useCallback((p: FactoryProposal) => {
    setEditId(p.id);
    setEditDraft({ entry: String(p.entry), sl: String(p.sl), tp1: String(p.tp1), lots: '' });
  }, []);

  const confirmEdit = useCallback((p: FactoryProposal) => {
    const entry = Number(editDraft.entry);
    const sl = Number(editDraft.sl);
    const tp1 = Number(editDraft.tp1);
    const lotsRaw = Number(editDraft.lots);
    if (!(entry > 0) || !(sl > 0) || !(tp1 > 0)) {
      setNotice(ar ? 'أدخل أرقامًا صحيحة للدخول والوقف والهدف.' : 'Enter valid entry, stop and target numbers.');
      return;
    }
    const risk = Math.abs(entry - sl);
    const reward = Math.abs(tp1 - entry);
    const validSides = p.direction === 'long' ? sl < entry && tp1 > entry : sl > entry && tp1 < entry;
    if (!validSides || risk <= 0 || reward / risk < 1.5 || risk / entry > 0.25) {
      setNotice(ar ? 'المستويات غير منطقية أو R:R أقل من 1.5 أو الوقف يتجاوز 25%.' : 'Invalid sides, R:R < 1.5, or stop wider than 25%.');
      return;
    }
    placeProposal(p, { entry, sl, tp1, lots: Number.isFinite(lotsRaw) && lotsRaw > 0 ? lotsRaw : undefined });
  }, [editDraft, ar, placeProposal]);

  // Automatic placement: PASS verdicts AND adaptive score >= 80 (auto tier).
  // Score 60-79 stays review-only (manual tap); <60 is ignored. When bars are
  // missing the score is null and the legacy PASS gate applies.
  useEffect(() => {
    if (mode !== 'auto') return;
    for (const p of scopedProposals) {
      if (p.verdict !== 'PASS') continue;
      if (placedRef.current.has(p.id)) continue;
      const sc = scoreMap.get(p.id);
      // Strict gate: a missing score OR a hard-gate rejection (both null) must
      // never auto-place — previously null fell through to placeProposal.
      if (!sc || sc.decision !== 'auto') continue;
      placeProposal(p);
    }
    // Batch layer: PASS-only + the batch system must have EARNED PASS on its
    // own rounds + mean adaptive score >= 80.
    const batchKey = `batch:${batchPlan.trades.map((t) => t.id).join('|')}`;
    const batchWouldPlace =
      batchPlan.trades.some((t) => t.verdict === 'PASS')
      && batchQual.verdict === 'PASS'
      && batchMeanScore >= 80
      && activeBatchCount === 0
      && !placedRef.current.has(batchKey);

    if (cooldown) {
      // Block exactly the next batch that WOULD fire: mark its key consumed,
      // clear the flag, and do not place it. A changed plan gets a new key.
      if (batchWouldPlace) {
        placedRef.current.add(batchKey);
        releaseCooldown(true);
      }
      return;
    }
    if (batchWouldPlace) {
      placedRef.current.add(batchKey);
      placeBatch(true);
    }
  }, [mode, scopedProposals, placeProposal, scoreMap, batchPlan, batchMeanScore, batchQual, activeBatchCount, cooldown, placeBatch, releaseCooldown]);

  const killSwitch = () => {
    setMode('off');
    setNotice(ar ? 'تم إيقاف البوت فقط — الأوامر المعلقة القائمة لم تُلغَ.' : 'Bot stopped only — existing pending orders were NOT cancelled.');
  };

  const pendingBotOrders = demo.account.orders.filter(
    (o) => o.status === 'pending' && (o.source?.startsWith('factory:') || o.source?.startsWith('batch:')),
  );

  const cancelPendingBotOrders = () => {
    const removed = demo.cancelOrders(pendingBotOrders.map((o) => o.id));
    setConfirmCancelPending(false);
    if (!removed.length) {
      setNotice(ar ? 'لا توجد أوامر معلقة للبوت لإلغائها.' : 'No pending bot orders to cancel.');
      return;
    }
    setUndoCancel(removed);
    setNotice(ar ? `تم إلغاء ${removed.length} أمر معلّق — يمكنك التراجع.` : `Cancelled ${removed.length} pending order(s) — you can undo.`);
  };

  const undoCancelPending = () => {
    const restored = demo.restoreOrders(undoCancel);
    setUndoCancel([]);
    setNotice(restored
      ? (ar ? `تمت استعادة ${restored} أمر معلّق ✓` : `Restored ${restored} pending order(s) ✓`)
      : (ar ? 'تعذّرت الاستعادة — ربما عاد أحدها موجودًا.' : 'Nothing restored — an order may already exist.'));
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

      {/* One honest cockpit state: what the bot is doing and whether it may act. */}
      <div className="mt-1 flex items-center gap-1.5" data-cockpit="true">
        <span
          data-cockpit-state={cockpit.state}
          data-cockpit-tone={cockpit.tone}
          title={ar ? cockpit.detailAr : cockpit.detailEn}
          className={`shrink-0 rounded-full border px-2 py-0.5 text-[8px] font-black ${
            cockpit.tone === 'success' ? 'border-emerald-400/50 bg-emerald-400/10 text-emerald-200'
              : cockpit.tone === 'warning' ? 'border-amber-400/50 bg-amber-400/10 text-amber-200'
                : cockpit.tone === 'error' ? 'border-rose-400/50 bg-rose-400/10 text-rose-200'
                  : cockpit.tone === 'info' ? 'border-sky-400/50 bg-sky-400/10 text-sky-200'
                    : 'border-line bg-ink/40 text-slate-300'
          }`}
        >
          <span aria-hidden="true" className="me-1">●</span>
          {ar ? cockpit.labelAr : cockpit.labelEn}
        </span>
        <span
          data-cloud-sync={cloud.configured ? (cloud.online ? 'on' : 'error') : 'local'}
          title={cloud.configured
            ? (cloud.online ? (ar ? 'مزامنة KV نشطة' : 'فشل الاتصال بـ KV') : (ar ? 'وضع محلي — KV غير مربوط' : 'Local mode — KV not connected'))
            : (ar ? 'وضع محلي — اربط Vercel KV لمزامنة 24/7' : 'Local mode — connect Vercel KV for 24/7 sync')}
          className={`shrink-0 rounded-full border px-1.5 py-0.5 text-[8px] font-black ${
            cloud.configured && cloud.online
              ? 'border-sky-400/50 bg-sky-400/10 text-sky-200'
              : cloud.configured
                ? 'border-rose-400/50 bg-rose-400/10 text-rose-200'
                : 'border-line bg-ink/40 text-slate-500'
          }`}
        >
          {cloud.configured && cloud.online ? '☁️ KV' : cloud.configured ? '☁️ ⚠' : '💻 محلي'}
        </span>
        <span className="min-w-0 flex-1 truncate text-[8px] text-slate-500" title={ar ? cockpit.detailAr : cockpit.detailEn}>
          {ar ? cockpit.detailAr : cockpit.detailEn}
        </span>
      </div>

      <p className="mt-1 text-[9px] leading-4 text-slate-400">
        {ar
          ? 'مسح مركز فقط: مؤهلة PASS · ورق بموافقة · مسح يدوي فقط. التنفيذ تجريبي، والمصنع يعمل والمتصفح مفتوح.'
          : 'Strict gate: PASS auto · PAPER manual approval · scan signals manual only. Paper execution; runs while the page is open.'}
      </p>

      {/* Live-data truth strip: all scoring/placement runs on fresh Binance
          klines for the 9 crypto symbols; stale fixtures are never used. */}
      <div
        data-live-feed={liveState}
        data-live-asof={liveFeed?.asOf || 0}
        className={`mt-1.5 flex flex-wrap items-center justify-between gap-1 rounded-lg border px-2 py-1 text-[8px] font-bold ${
          liveState === 'ok'
            ? 'border-emerald-400/40 bg-emerald-400/10 text-emerald-200'
            : liveState === 'loading'
              ? 'border-line bg-ink/40 text-slate-300'
              : liveState === 'partial'
                ? 'border-amber-400/40 bg-amber-400/10 text-amber-200'
                : 'border-rose-400/40 bg-rose-400/10 text-rose-200'
        }`}
      >
        <span>
          {liveState === 'loading'
            ? (ar ? '⏳ جلب بيانات Binance الحية…' : '⏳ Loading live Binance data…')
            : liveState === 'ok'
              ? (ar
                ? `🟢 بيانات Binance حية · ${liveFeed!.freshSymbols.length}/${FACTORY_LIVE_SYMBOLS.length} رموز`
                : `🟢 Live Binance data · ${liveFeed!.freshSymbols.length}/${FACTORY_LIVE_SYMBOLS.length} symbols`)
              : liveState === 'partial'
                ? (ar
                  ? `🟡 بيانات حية جزئية · ${liveFeed!.freshSymbols.length}/${FACTORY_LIVE_SYMBOLS.length} رموز — الناقص محجوب`
                  : `🟡 Partial live data · ${liveFeed!.freshSymbols.length}/${FACTORY_LIVE_SYMBOLS.length} symbols — missing blocked`)
                : (ar
                  ? '🔴 بيانات Binance الحية غير متاحة — المسح والتقييم التلقائي متوقفان (لا بيانات قديمة)'
                  : '🔴 Live Binance data unavailable — scan & auto scoring disabled (no stale fixtures)')}
        </span>
        {liveFeed?.asOf ? (
          <span className="tabular-nums text-slate-400" translate="no">
            {new Date(liveFeed.asOf).toLocaleString(ar ? 'ar-EG' : 'en-US', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' })}
          </span>
        ) : null}
      </div>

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
        <button
          type="button"
          data-factory-kill="true"
          disabled={mode === 'off'}
          onClick={killSwitch}
          className="min-h-9 rounded-lg border border-rose-500/50 bg-rose-500/10 px-2.5 text-[10px] font-bold text-rose-300 disabled:opacity-40"
        >
          {ar ? 'إيقاف البوت فقط' : 'Stop bot only'}
        </button>
      </div>

      <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          data-factory-cancel-pending="true"
          disabled={!pendingBotOrders.length}
          onClick={() => setConfirmCancelPending(true)}
          className="min-h-8 rounded-lg border border-amber-400/40 bg-amber-400/10 px-2 text-[9px] font-bold text-amber-200 disabled:opacity-40"
        >
          {ar ? `إلغاء المعلّقات (${pendingBotOrders.length})` : `Cancel pending (${pendingBotOrders.length})`}
        </button>
        {undoCancel.length > 0 && (
          <button
            type="button"
            data-factory-undo-cancel="true"
            onClick={undoCancelPending}
            className="min-h-8 rounded-lg border border-emerald-400/40 bg-emerald-400/10 px-2 text-[9px] font-bold text-emerald-200"
          >
            {ar ? `تراجع (${undoCancel.length})` : `Undo (${undoCancel.length})`}
          </button>
        )}
      </div>

      {confirmCancelPending && (
        <div className="mt-1.5 rounded-lg border border-amber-400/40 bg-amber-400/10 p-2 text-[9px] text-amber-100" data-cancel-confirm="true">
          <p className="font-bold">
            {ar
              ? `إلغاء ${pendingBotOrders.length} أمر معلّق للبوت (لا يمسّ أوامرك اليدوية)؟`
              : `Cancel ${pendingBotOrders.length} pending bot order(s) (manual orders untouched)?`}
          </p>
          <div className="mt-1.5 flex gap-1.5">
            <button
              type="button"
              data-cancel-confirm-yes="true"
              onClick={cancelPendingBotOrders}
              className="min-h-8 flex-1 rounded-lg border border-rose-500/50 bg-rose-500/15 px-2 text-[9px] font-bold text-rose-200"
            >
              {ar ? 'نعم، ألغِ المعلّقات' : 'Yes, cancel pending'}
            </button>
            <button
              type="button"
              data-cancel-confirm-no="true"
              onClick={() => setConfirmCancelPending(false)}
              className="min-h-8 rounded-lg border border-line px-2 text-[9px] text-slate-300"
            >
              {ar ? 'رجوع' : 'Back'}
            </button>
          </div>
        </div>
      )}

      <p className="mt-1 text-[8px] text-slate-500" translate="no">
        {ar ? 'نشطة من المصنع' : 'Active factory'} {activeFactoryCount}/{MAX_ACTIVE_FACTORY_ORDERS}
        {fundingUnavailable > 0 ? ` · ${ar ? 'فاندينج غير متاح' : 'funding unavailable'} ${fundingUnavailable}` : ''}
      </p>
      {notice && <p className="mt-1 rounded border border-amber-500/40 bg-amber-500/10 px-2 py-1 text-[9px] text-amber-200" data-factory-notice="true">{notice}</p>}

      {/* School presets: one-tap family allow-list applied to scan results,
          scoring, the list and the batch. Default = all (no behavior change). */}
      <div className="mt-1.5" data-factory-presets="true">
        <div className="flex flex-wrap gap-1">
          {FACTORY_PRESETS.map((preset) => {
            const active = presetId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                data-factory-preset={preset.id}
                aria-pressed={active}
                onClick={() => choosePreset(preset.id)}
                className={`min-h-7 rounded-full border px-2.5 text-[9px] font-bold transition-colors ${active
                  ? 'border-gold/70 bg-gold/20 text-gold'
                  : 'border-line bg-ink/40 text-slate-400 hover:text-slate-200'}`}
              >
                {ar ? preset.ar : preset.en}
              </button>
            );
          })}
        </div>
        {hiddenByPreset > 0 && (
          <p className="mt-1 text-[8px] text-slate-500" data-preset-hidden="true">
            {ar
              ? `البريست الحالي أخفى ${hiddenByPreset} مقترحًا من مدارس أخرى.`
              : `Current preset hides ${hiddenByPreset} proposal(s) from other schools.`}
          </p>
        )}
      </div>

      <div className="mt-2 space-y-1.5" data-factory-proposals="true">
        {proposals.length === 0 && (
          <p className="text-[10px] text-slate-500">
            {ar ? 'لا مقترحات بعد — اضغط «مسح المصنع الآن».' : 'No proposals yet — press “Scan factory now”.'}
          </p>
        )}
        {proposals.length > 0 && scopedProposals.length === 0 && (
          <p className="rounded border border-violet-500/30 bg-violet-500/10 px-2 py-1.5 text-[9px] text-violet-200" data-preset-empty="true">
            {ar
              ? 'لا مقترحات من المدارس المحددة في هذا البريست — جرّب «الكل» أو بريست آخر.'
              : 'No proposals from the schools in this preset — try “All schools” or another preset.'}
            <button
              type="button"
              onClick={() => choosePreset('all')}
              className="ms-2 font-bold underline"
              data-preset-reset="true"
            >
              {ar ? 'إظهار الكل' : 'Show all'}
            </button>
          </p>
        )}
        {scopedProposals.map((p) => {
          const already = demo.account.orders.some(
            (o) => o.strategyId === p.strategyId && o.symbol === p.symbol && o.status !== 'closed',
          );
          const sc = scoreMap.get(p.id) ?? null;
          const scoreTone = !sc ? 'border-slate-500/40 text-slate-400'
            : sc.decision === 'auto' ? 'border-emerald-500/50 text-emerald-300'
            : sc.decision === 'review' ? 'border-amber-500/50 text-amber-300'
            : 'border-rose-500/50 text-rose-300';
          const canAuto = mode === 'auto' && p.verdict === 'PASS' && (!sc || sc.decision === 'auto');
          return (
            <div key={p.id} data-factory-proposal={p.id} className="rounded-lg border border-line bg-ink/50 px-2 py-1.5 text-[9px]">
              <div className="flex items-center justify-between gap-2">
                <span translate="no">
                  <b className={p.direction === 'long' ? 'text-emerald-300' : 'text-rose-300'}>{p.direction.toUpperCase()}</b>{' '}
                  <b>{p.symbol.toUpperCase()}</b> · {p.frame} · {p.label}
                </span>
                <span className="flex shrink-0 items-center gap-1">
                  {sc && (
                    <span
                      data-score-badge={p.id}
                      className={`rounded border px-1.5 py-0.5 font-bold ${scoreTone}`}
                      title={sc.contributing.join(', ')}
                      translate="no"
                    >
                      {sc.score} · {sc.regime === 'trending' ? '📈' : sc.regime === 'mean-reverting' ? '↔️' : '🌊'}
                    </span>
                  )}
                  <span
                    className={`rounded border px-1.5 py-0.5 font-bold ${p.verdict === 'PASS' ? 'border-emerald-500/50 text-emerald-300' : p.verdict === 'PAPER' ? 'border-amber-500/50 text-amber-300' : 'border-sky-500/50 text-sky-300'}`}
                    translate="no"
                  >
                    {p.verdict}
                  </span>
                </span>
              </div>
              <div className="mt-0.5 flex flex-wrap gap-x-2 text-slate-400" translate="no">
                <span>@ {px(p.entry)}</span><span>SL {px(p.sl)}</span><span>TP1 {px(p.tp1)}</span><span>{p.rr.toFixed(2)}R</span>
                <span className="text-sky-300/90" title={ar ? 'ينتقل الوقف لنقطة التعادل عند +1R ثم يتحرك بمسافة الوقف' : 'Stop moves to breakeven at +1R then trails by stop distance'}>
                  ↳ {ar ? 'trail +1R' : 'trail +1R'}
                </span>
                {p.netExpectancy != null && <span>Net {p.netExpectancy}R</span>}
                {p.tStat != null && <span>t {p.tStat}</span>}
                {sc && <span className="text-slate-500">ADX {sc.regimeAdx} · ATR {(sc.regimeAtr * 100).toFixed(2)}%</span>}
              </div>
              {sc && sc.contributing.length > 0 && (
                <p className="mt-0.5 text-[8px] text-slate-500" data-score-factors={p.id} translate="no">
                  ✓ {sc.contributing.slice(0, 5).join(' · ')}
                </p>
              )}
              <p className="mt-0.5 text-slate-500">{p.reasons.map(reasonText).join(' · ')}</p>

              {editId === p.id && !already && (
                <div className="mt-1.5 rounded-lg border border-gold/30 bg-ink/60 p-1.5" data-edit-ticket={p.id}>
                  <div className="grid grid-cols-4 gap-1">
                    {([
                      ['entry', ar ? 'دخول' : 'Entry'],
                      ['sl', ar ? 'وقف' : 'SL'],
                      ['tp1', ar ? 'هدف' : 'TP'],
                      ['lots', ar ? 'لوت' : 'Lots'],
                    ] as const).map(([key, label]) => (
                      <label key={key} className="block">
                        <span className="block text-[7px] text-slate-500">{label}</span>
                        <input
                          inputMode="decimal"
                          value={editDraft[key]}
                          onChange={(e) => setEditDraft((d) => ({ ...d, [key]: e.target.value }))}
                          className="w-full rounded border border-line bg-panel px-1 py-1 text-[9px] text-slate-100 outline-none"
                        />
                      </label>
                    ))}
                  </div>
                  {(() => {
                    const e = Number(editDraft.entry), s = Number(editDraft.sl), t = Number(editDraft.tp1);
                    const rr = e > 0 && s > 0 && t > 0 ? Math.abs(t - e) / Math.max(1e-9, Math.abs(e - s)) : 0;
                    const stopPct = e > 0 && s > 0 ? (Math.abs(e - s) / e) * 100 : 0;
                    const ok = rr >= 1.5 && stopPct <= 25;
                    return (
                      <p className={`mt-1 text-[8px] font-bold ${ok ? 'text-emerald-300' : 'text-rose-300'}`} translate="no">
                        R:R {rr ? rr.toFixed(2) : '—'} · {ar ? 'وقف' : 'stop'} {stopPct ? stopPct.toFixed(1) : '—'}% {ok ? '✓' : '✗'}
                      </p>
                    );
                  })()}
                  <div className="mt-1 flex gap-1">
                    <button
                      type="button"
                      data-edit-confirm={p.id}
                      onClick={() => confirmEdit(p)}
                      className="min-h-8 flex-1 rounded-lg border border-emerald-500/50 bg-emerald-500/15 px-2 text-[10px] font-bold text-emerald-200"
                    >
                      {ar ? 'اعتماد المستويات المعدّلة' : 'Approve edited levels'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditId(null)}
                      className="min-h-8 rounded-lg border border-line px-2 text-[10px] text-slate-400"
                    >
                      {ar ? 'إلغاء' : 'Cancel'}
                    </button>
                  </div>
                </div>
              )}

              <div className="mt-1 flex items-center gap-1.5">
                {already ? (
                  <span className="text-[9px] text-emerald-300">{ar ? 'يوجد أمر نشط من هذه الإشارة ✓' : 'Active order exists for this signal ✓'}</span>
                ) : canAuto ? (
                  <span className="flex-1 text-[9px] text-gold">{ar ? 'تلقائي ورق — سيتم التعليق عند اكتمال الشروط' : 'Auto paper — will place when conditions hold'}</span>
                ) : editId === p.id ? null : (
                  <>
                    <button
                      type="button"
                      data-factory-approve={p.id}
                      onClick={() => placeProposal(p)}
                      className="min-h-8 flex-1 rounded-lg border border-gold/50 bg-gold/10 px-2 text-[10px] font-bold text-gold"
                    >
                      {ar ? 'موافقة ورقية' : 'Approve paper'}
                    </button>
                    <button
                      type="button"
                      data-factory-edit={p.id}
                      onClick={() => startEdit(p)}
                      aria-label={ar ? 'تعديل المستويات قبل الموافقة' : 'Edit levels before approval'}
                      className="grid h-8 w-9 shrink-0 place-items-center rounded-lg border border-sky-400/40 bg-sky-400/10 text-[12px] text-sky-200"
                    >
                      ✏️
                    </button>
                  </>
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
            className={`shrink-0 rounded border px-1.5 py-0.5 text-[8px] font-bold ${
              batchQual.trades === 0
                ? 'border-line text-slate-400'
                : batchQual.verdict === 'PASS'
                  ? 'border-emerald-500/50 text-emerald-300'
                  : batchQual.verdict === 'REJECT'
                    ? 'border-rose-500/50 text-rose-300'
                    : 'border-amber-500/50 text-amber-300'
            }`}
          >
            {batchQual.trades === 0
              ? `${batchSummary.doneCount}/${MIN_AUTO_ROUNDS} ${ar ? 'جمع العينات' : 'collecting'}`
              : `${batchSummary.doneCount}/${MIN_AUTO_ROUNDS} ${ar ? 'جولة' : 'rounds'} · ${batchQual.verdict}`}
          </span>
        </div>
        <p className="mt-1 text-[8px] leading-4 text-slate-400">
          {ar
            ? 'ترتيب حسب «الأصوات» |Δ|×الرافعة على فريم الشاشة · مرشحو PASS/PAPER المؤهلون فقط · 5% هامش لكل صفقة · الرافعة مشتقة من الوقف فالوقف أبدًا لا يتجاوز −25% من الهامش · أقصى 3 لكل اتجاه، وتنخفض إلى 2 للرموز شديدة الارتباط (ρ≥0.85) · أسوأ جولة نظرية −7.5% قبل تعديل الارتباط.'
            : 'Ranked by loudness |Δ|×leverage on the chart frame · gate-qualified PASS/PAPER only · 5% margin each · leverage derived from the stop so a stop never costs over 25% of margin · max 3 per direction, reduced to 2 for highly correlated names (ρ≥0.85) · worst theoretical round −7.5% before correlation adjustment.'}
        </p>
        <p className="mt-1 text-[8px] font-bold text-sky-300/90" data-batch-risk="true" translate="no">
          {ar ? 'مخاطرة الصفقة الواحدة' : 'Risk per trade'}: {(batchPlan.riskFrac * 100).toFixed(2)}%
          {riskApply && effectiveRiskFrac ? ` · Kelly/Vol ${(effectiveRiskFrac * 100).toFixed(2)}%` : ' · 1.25% cap'}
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
          <div className="mt-1.5 space-y-1">
            <p className="text-[9px] text-slate-500" data-batch-skipped="true">{reasonText(batchPlan.skipped)}</p>
            {scoreBlockedCount > 0 && (
              <p className="rounded border border-violet-500/30 bg-violet-500/10 px-2 py-1 text-[8px] text-violet-200" data-batch-score-blocked="true">
                {ar
                  ? `🔎 ${scoreBlockedCount} مرشح مؤهل من المصنع لكن تقييمه التكيفي تحت 60 — تجاهله المحرك حاليًا (السوق/الفريم لا يدعمان الدخول).`
                  : `🔎 ${scoreBlockedCount} factory-qualified candidate(s) scored under 60 — the adaptive engine is ignoring them for now (regime/timeframe does not support entry).`}
              </p>
            )}
          </div>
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
                  <span>${t.margin.toFixed(0)} {ar ? 'هامش' : 'margin'}</span>
                  <span>{t.rr.toFixed(2)}R</span>
                  <span className="text-sky-300/90">↳ trail +1R</span>
                  {t.avgCorr >= 0.85 && (
                    <span className="rounded border border-amber-400/40 bg-amber-400/10 px-1 text-amber-200" data-batch-corr={t.symbol}>
                      ρ {t.avgCorr.toFixed(2)}
                    </span>
                  )}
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
                  ? (ar ? 'التلقائي الورقي مفعّل: دفعات PASS ستُنفَّذ آليًا (ورقي فقط).' : 'Auto paper: PASS batches are placed automatically (paper only).')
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

      {/* Alert channels: Telegram / webhook / browser. Stored locally. */}
      <div className="mt-2 rounded-xl border border-emerald-400/30 bg-emerald-400/5 p-2" data-notify-section="true">
        <button
          type="button"
          data-notify-toggle="true"
          onClick={() => setNotifyOpen((v) => !v)}
          className="flex w-full items-center justify-between gap-2 text-start"
        >
          <strong className="text-[11px] text-emerald-200">
            🔔 {ar ? 'قنوات التنبيه (تيليجرام / ويب هوك / متصفح)' : 'Alert channels (Telegram / webhook / browser)'}
          </strong>
          <span className="text-[10px] text-slate-400">{notifyOpen ? '▲' : '▼'}</span>
        </button>
        {notifyOpen && (
          <div className="mt-1.5 space-y-1.5" data-notify-form="true">
            <label className="block">
              <span className="text-[8px] text-slate-400">{ar ? 'Telegram Bot Token (من @BotFather)' : 'Telegram Bot Token (from @BotFather)'}</span>
              <input
                data-notify-token="true"
                type="password"
                dir="ltr"
                value={notifySettings.telegramToken}
                onChange={(e) => updateNotify({ telegramToken: e.target.value })}
                placeholder="123456:ABC-..."
                className="mt-0.5 w-full rounded border border-line bg-ink/70 px-2 py-1.5 text-[10px] text-slate-200 outline-none"
              />
            </label>
            <label className="block">
              <span className="text-[8px] text-slate-400">{ar ? 'Telegram Chat ID (مثل 123456789 أو -100… للقنوات)' : 'Telegram Chat ID (e.g. 123456789 or -100… for channels)'}</span>
              <input
                data-notify-chat="true"
                type="text"
                dir="ltr"
                value={notifySettings.telegramChatId}
                onChange={(e) => updateNotify({ telegramChatId: e.target.value })}
                placeholder="123456789"
                className="mt-0.5 w-full rounded border border-line bg-ink/70 px-2 py-1.5 text-[10px] text-slate-200 outline-none"
              />
            </label>
            <label className="block">
              <span className="text-[8px] text-slate-400">{ar ? 'Webhook URL (اختياري — يستقبل JSON)' : 'Webhook URL (optional — receives JSON)'}</span>
              <input
                data-notify-webhook="true"
                type="url"
                dir="ltr"
                value={notifySettings.webhookUrl}
                onChange={(e) => updateNotify({ webhookUrl: e.target.value })}
                placeholder="https://example.com/hook"
                className="mt-0.5 w-full rounded border border-line bg-ink/70 px-2 py-1.5 text-[10px] text-slate-200 outline-none"
              />
            </label>
            <label className="flex items-center gap-2 text-[9px] text-slate-300">
              <input
                type="checkbox"
                data-notify-browser="true"
                checked={notifySettings.browserEnabled}
                onChange={(e) => updateNotify({ browserEnabled: e.target.checked })}
              />
              {ar ? 'إشعارات المتصفح (تطلب إذنًا عند أول إرسال)' : 'Browser notifications (asks permission on first send)'}
            </label>
            <button
              type="button"
              data-notify-test="true"
              disabled={notifyTest.busy}
              onClick={() => void sendNotifyTest()}
              className="min-h-9 w-full rounded-lg border border-emerald-500/50 bg-emerald-500/10 px-2 text-[10px] font-bold text-emerald-200 disabled:opacity-50"
            >
              {notifyTest.busy ? (ar ? 'جارٍ الإرسال…' : 'Sending…') : (ar ? 'إرسال رسالة تجريبية' : 'Send test alert')}
            </button>
            {notifyTest.result && (
              <p data-notify-result="true" className="rounded border border-line bg-ink/60 px-2 py-1 text-[8px] text-slate-300" translate="no">
                {notifyTest.result}
              </p>
            )}
            <p className="text-[8px] leading-4 text-slate-500">
              {ar
                ? 'تُحفظ المفاتيح على جهازك فقط (localStorage) وتُرسل مباشرة من متصفحك إلى تيليجرام — لا يمر خادمنا بأي بيانات.'
                : 'Keys are stored on your device only (localStorage) and sent directly from your browser to Telegram — no server of ours touches them.'}
            </p>
          </div>
        )}
      </div>

      {/* Outcome analytics + Bayesian learning from the paper trade ledger. */}
      <BotAnalytics orders={demo.account.orders} lang={lang} />

      {/* Enhanced decision journal: why each signal was accepted/rejected. */}
      {journal.length > 0 && (
        <div className="mt-2 rounded-xl border border-violet-400/30 bg-violet-400/5 p-2" data-journal-section="true">
          <div className="flex items-center justify-between gap-2">
            <strong className="text-[11px] text-violet-200">
              📓 {ar ? 'سجل القرارات المفصل' : 'Decision journal'}
            </strong>
            <span className="text-[8px] text-slate-400" translate="no">
              {journal.length} · {journal.filter((j) => j.decision === 'auto').length} auto · {journal.filter((j) => j.decision === 'review').length} review · {journal.filter((j) => j.decision === 'reject').length} no
            </span>
          </div>
          <div className="mt-1 space-y-1" data-journal-list="true">
            {journal.slice(0, 6).map((j) => (
              <div key={j.id} data-journal-row={j.id} className="rounded border border-line bg-ink/50 px-2 py-1 text-[8px]">
                <div className="flex items-center justify-between gap-2" translate="no">
                  <b className={j.direction === 'long' ? 'text-emerald-300' : 'text-rose-300'}>
                    {j.direction.toUpperCase()} {j.symbol.toUpperCase()}
                  </b>
                  <span className={`rounded border px-1 font-bold ${j.decision === 'auto' ? 'border-emerald-500/50 text-emerald-300' : j.decision === 'review' ? 'border-amber-500/50 text-amber-300' : 'border-rose-500/50 text-rose-300'}`}>
                    {j.score} · {j.decision}
                  </span>
                </div>
                <p className="mt-0.5 text-slate-500" translate="no">
                  {j.regime} · {new Date(j.at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  {j.contributing.length > 0 ? ` · ✓ ${j.contributing.slice(0, 4).join(', ')}` : ''}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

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
                      onClick={() => {
                        if (demo.modifyOrder(order.id, { sl: suggestion.sl, tp1: suggestion.tp1 })) {
                          markJournalOverridden(order.id, { sl: suggestion.sl, tp1: suggestion.tp1 });
                        }
                      }}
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
