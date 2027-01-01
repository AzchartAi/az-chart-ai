'use client';

import { useCallback, useEffect, useMemo, useRef, useState, type Dispatch, type PointerEvent as ReactPointerEvent, type SetStateAction } from 'react';
import { createPortal } from 'react-dom';
import ar from '@/i18n/ar.json';
import en from '@/i18n/en.json';
import AdvancedSettingsDrawer, { DEFAULT_ADVANCED, type AdvancedConfig } from '@/components/AdvancedSettingsDrawer';
import AiAnalysisDrawer from '@/components/AiAnalysisDrawer';
import AuthModal from '@/components/AuthModal';
import OrderFlowSettingsDrawer from '@/components/OrderFlowSettingsDrawer';
import SchoolSelector from '@/components/SchoolSelector';
import KhulioInfoDock from '@/components/KhulioInfoDock';
import HarmonicPerformancePanel from '@/components/HarmonicPerformancePanel';
import BubbleConditionsCard from '@/components/BubbleConditionsCard';
import Sq9Wheel from '@/components/Sq9Wheel';
import WheelPicker from '@/components/WheelPicker';
import TradePlanPanel from '@/components/TradePlanPanel';
import FactoryPanel from '@/components/FactoryPanel';
import BotFloatingCard from '@/components/BotFloatingCard';
import AlertsPanel from '@/components/AlertsPanel';
import { ALERT_LOG_KEY, loadAlertLog, saveAlertLog, type AlertLogEntry } from '@/lib/alertLog';
import { markJournalOverridden } from '@/lib/decisionJournal';
import DemoManagePanel from '@/components/DemoManagePanel';
import { demoOrderPnl, demoPriceForOrder, useDemoAccount } from '@/lib/useDemoAccount';
import { startCloudSync } from '@/lib/cloudSync';
import YAxisCountdown from '@/components/YAxisCountdown';
import GannamoChart, { type AiChartUpdate } from '@/components/GannamoChart';
import GannSettingsDrawer, { type GannSection } from '@/components/GannSettingsDrawer';
import IndicatorsDrawer from '@/components/IndicatorsDrawer';
import SchoolAtomPanel, { type AtomRow } from '@/components/SchoolAtomPanel';
import { DRAWING_GROUPS, DRAWING_TOOLS, DRAWING_TOOL_COLORS, type DrawingToolId } from '@/components/DrawingToolsPanel';
import FingerprintLogo from '@/components/FingerprintLogo';
import GplDrawer from '@/components/GplDrawer';
import InstitutionalSettingsDrawer, { DEFAULT_INSTITUTIONAL, migrateInstitutionalConfig, type InstitutionalConfig } from '@/components/InstitutionalSettingsDrawer';
import SmcSettingsDrawer from '@/components/SmcSettingsDrawer';
import SplitScreen from '@/components/SplitScreen';
import StrategyControls from '@/components/StrategyControls';
import StrategyDock from '@/components/StrategyDock';
import TopBar, { type AdvancedToggleId, type ToolId } from '@/components/TopBar';
import { DEFAULT_VISIBILITY, type ToolbarVisibility } from '@/components/ToolbarCustomizer';
import type { StrategyKind, StrategyLayers } from '@/components/StrategyPills';
import { buildFusionSetups, buildLiveAnalyzerSetups, chartFrameFor, DEFAULT_AI_CONFIG, mergeAiSetups, migrateAiConfig, type AiSetup } from '@/lib/aiConfluence';
import { runAutoScan, scanInstitutional, type AutoScanResult } from '@/lib/autoScan';
import { signInDemo, signOut, useAuth, type AuthMode, type AuthUser } from '@/lib/auth';
import { CONTROL_GLYPHS, CONTROL_LABELS, CONTROL_SETTINGS, type ControlId, type SettingsModal } from '@/lib/controls';
import type { DailyMap, MarketMeta, MetaMap } from '@/lib/data';
import { futureSchoolSetupToAiSetup, loadHistoryArchive, type HistoryArchive } from '@/lib/historyArchive';
import { canUseRest, isBinanceLiveSymbol, loadDaily, loadMeta, loadPlanets } from '@/lib/data';
import { fetch24hTicker } from '@/lib/binanceLive';
import { DEFAULT_ELLIOTT, migrateElliottConfig } from '@/lib/elliott';
import { DEFAULT_GPL, effectiveUnit, migrateGplConfig, pairKey, PLANETS, TEMPLATES, type Ephemeris, type GplConfig, type PlanetName } from '@/lib/gann';
import { DEFAULT_GANN, migrateGannConfig, type GannConfig, type ManualPivot, type Sq9Mark } from '@/lib/gannTools';
import { DEFAULT_HARMONIC, migrateHarmonicConfig } from '@/lib/harmonics';
import { DEFAULT_LIQUIDITY, migrateLiquidityConfig } from '@/lib/liquidity';
import { loadMarketContext, type BarLite, type MarketContextResult } from '@/lib/marketContext';
import { DEFAULT_ORDER_FLOW, migrateOrderFlowConfig, type FlowSettingsSection, type FlowToolId, type OrderFlowConfig } from '@/lib/orderFlow';
import { DEFAULT_SMC, type SmcConfig } from '@/lib/smc';
import { recordInspection, recordReplaySession, recordSchoolActivation, type SchoolKey } from '@/lib/analytics';
import { auditSchool, auditSchools, auditSubSchools, type SchoolPlan, type SchoolSetup, type SubSchoolStat } from '@/lib/schoolEngine';
import { isolationFlow, isolationInstitutional, isolationLayers, unionFlow, unionInstitutional, unionLayers, toAnalyticsKey, type SchoolId } from '@/lib/schools';
import { INDICATOR_DEFS, DEFAULT_IND_PREFS, type IndicatorPrefs } from '@/lib/indicators';

type Tab = 'chart' | 'strategies' | 'watchlists' | 'analysis';
type Lang = 'ar' | 'en';

const ALL_LAYERS: StrategyLayers = {
  gpl: false, structure: false, orderBlocks: false, fvg: false, equal: false, strength: false,
  elliott: false, harmonic: false, liquidity: false, manipulation: false,
  smt: true, powerOfThree: true, unicorn: true,
};

const ALL_LAYERS_ON: StrategyLayers = {
  gpl: true, structure: true, orderBlocks: true, fvg: true, equal: true, strength: true,
  elliott: true, harmonic: true, liquidity: true, manipulation: true,
  smt: true, powerOfThree: true, unicorn: true,
};

/** Beginner view: candles + structure only; advanced engines are hidden but never deleted. */
/** Khulio VIP: كل المدارس والاستراتيجيات ما عدا القسم الفلكي ورسمه. */
const JULIUS_VIP_LAYERS: StrategyLayers = {
  ...ALL_LAYERS_ON,
  gpl: false,
};

const SIMPLE_LAYERS: StrategyLayers = {
  gpl: false, structure: true, orderBlocks: false, fvg: false, equal: false, strength: false,
  elliott: false, harmonic: false, liquidity: false, manipulation: false,
  smt: false, powerOfThree: false, unicorn: false,
};

/** The seven independently toggleable schools (Omni is the master/fusion switch). */
const ALL_SCHOOL_IDS: SchoolId[] = ['gann', 'smc', 'elliott', 'harmonics', 'priceAction', 'quant', 'volume'];

/** One honest line per school from the external research review (short by design). */
const EVIDENCE_NOTE: Record<SchoolId, string> = {
  gann: 'الدليل: غير مثبتة — اختبارات كبيرة (Gann fans · مربع ٩ · الفلك) لا تجد ميزة فوق الحظ. إطار توقيت بصري فقط.',
  smc: 'الدليل: عناصر مفهومة لكن لا ميزة صافية بعد التكاليف. كسر السيولة قد يميل للاستمرار لا الانعكاس.',
  elliott: 'الدليل: القواعد الثلاث معيارية؛ ربحية النموذج غير مثبتة إحصائيًا.',
  harmonics: 'الدليل: مقاسة عندنا وعالميًا — 896 ألف نمط لم تتجاوز الحظ. الشكل وحده لا يحمل معلومة.',
  priceAction: 'الدليل: مختلط — النتائج تعتمد على استراتيجية الخروج والتكاليف أكثر من الشمعة نفسها.',
  quant: 'الدليل: بعض المؤشرات مدعومة بحثيًا (تدفق الأوامر قصير المدى) وبعضها لا.',
  volume: 'الدليل: تدفق الأوامر يتنبأ بالاتجاه قصير المدى جدًا؛ البروفايل والسيولة وصفية أكثر.',
  omni: 'الدليل: الدمج لا يحسّن النسب الحسابية بحد ذاته — القيمة في تنظيم الاحتمالات وإدارة المخاطرة.',
};

const SMC_LAYERS: (keyof StrategyLayers)[] = ['structure', 'orderBlocks', 'fvg', 'equal', 'strength'];

const LAYER_SCHOOL: Record<keyof StrategyLayers, SchoolKey> = {
  gpl: 'Gann/Astro',
  structure: 'SMC', orderBlocks: 'SMC', fvg: 'SMC', equal: 'SMC', strength: 'SMC',
  elliott: 'Elliott', harmonic: 'Harmonics', liquidity: 'SMC', manipulation: 'SMC',
  smt: 'SMC', powerOfThree: 'SMC', unicorn: 'SMC',
};

/** Reverse of LAYER_SCHOOL values: manually enabling a layer activates its owning school. */
const SCHOOL_KEY_TO_ID: Partial<Record<SchoolKey, SchoolId>> = {
  'Gann/Astro': 'gann',
  SMC: 'smc',
  Elliott: 'elliott',
  Harmonics: 'harmonics',
  'Price Action': 'priceAction',
  'Quant / Algo': 'quant',
  'Volume Profile': 'volume',
};

const CONTROL_SCHOOL: Partial<Record<ControlId, SchoolKey>> = {
  gplLines: 'Gann/Astro', gann: 'Gann/Astro', solarTiming: 'Gann/Astro',
  smc: 'SMC', liquidity: 'SMC', manipulation: 'SMC',
  elliott: 'Elliott', harmonic: 'Harmonics',
  smt: 'SMC', powerOfThree: 'SMC', unicorn: 'SMC',
};

const FAMILY_SETTINGS: Record<SchoolId, ControlId> = {
  gann: 'gann', smc: 'smc', elliott: 'elliott', harmonics: 'harmonic',
  priceAction: 'structure', volume: 'profile', quant: 'strength', omni: 'aiComplete',
};

function setupSchool(school: string | undefined): SchoolKey {
  if (school === 'gann') return 'Gann/Astro';
  if (school === 'elliott') return 'Elliott';
  if (school === 'harmonic') return 'Harmonics';
  return 'SMC';
}

function controlIsOn(id: ControlId, layers: StrategyLayers, gannCfg: GannConfig, advanced: AdvancedConfig, orderFlow: OrderFlowConfig, institutional?: InstitutionalConfig, divergenceOn = false): boolean {
  if (id === 'gplLines') return layers.gpl;
  if (id === 'smc') return SMC_LAYERS.some((key) => layers[key]);
  if (id === 'gann') return gannCfg.showSq9 || gannCfg.sq9Pivots.length > 0 || gannCfg.fanPivots.length > 0 || gannCfg.showFan;
  if (id === 'fan') return gannCfg.showFan || gannCfg.fanPivots.length > 0;
  if (id === 'divergence') return divergenceOn;
  if (id === 'indicators') return gannCfg.showMacd || gannCfg.showRsi;
  if (id === 'solarTiming') return gannCfg.sq9SolarEnabled;
  if (id === 'sniper') return orderFlow.sniper;
  if (id === 'profile') return orderFlow.profile.enabled;
  if (id === 'delta') return orderFlow.delta.enabled;
  if (id === 'sweep') return orderFlow.sweep.enabled;
  if (id === 'replay') return orderFlow.replay.enabled;
  if (id === 'aiComplete') return Boolean(advanced.elliott.aiAutoComplete);
  if (id === 'ai') return false;
  if (id === 'smt' || id === 'powerOfThree' || id === 'unicorn') {
    return Boolean(layers[id] && institutional?.modules[id]);
  }
  return Boolean(layers[id]);
}

function fmtBriefPrice(value: number): string {
  return Number.isFinite(value) && value > 0
    ? `$${value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
    : '—';
}

function readStored<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? { ...fallback, ...JSON.parse(raw) } as T : fallback;
  } catch {
    return fallback;
  }
}

function readInitialView(): { symbol: string; frame: string } {
  if (typeof window === 'undefined') return { symbol: 'btc', frame: '4h' };
  try {
    const stored = JSON.parse(window.localStorage.getItem('az-view-v1') || '{}') as { symbol?: string; frame?: string };
    const params = new URLSearchParams(window.location.search);
    const symbol = params.get('symbol') || stored.symbol || 'btc';
    const frame = params.get('frame') || stored.frame || '4h';
    return { symbol, frame };
  } catch {
    return { symbol: 'btc', frame: '4h' };
  }
}

export default function Page() {
  const [meta, setMeta] = useState<MetaMap>({});
  const [daily, setDaily] = useState<DailyMap>({});
  const [ephemeris, setEphemeris] = useState<Ephemeris>({});
  // SSR/hydration renders the defaults; the stored view is applied after mount
  // so a refresh keeps its symbol/frame without a hydration mismatch.
  const [symbol, setSymbol] = useState('btc');
  const [frame, setFrame] = useState('4h');
  const [mode] = useState('ghannamo');
  const [lang, setLang] = useState<Lang>('ar');
  const [cfg, setCfg] = useState<GplConfig>(DEFAULT_GPL);
  const [smcCfg, setSmcCfg] = useState<SmcConfig>(DEFAULT_SMC);
  const [gannCfg, setGannCfg] = useState<GannConfig>(DEFAULT_GANN);
  const [advanced, setAdvanced] = useState<AdvancedConfig>(DEFAULT_ADVANCED);
  const [institutional, setInstitutional] = useState<InstitutionalConfig>(DEFAULT_INSTITUTIONAL);
  const [orderFlow, setOrderFlow] = useState<OrderFlowConfig>(DEFAULT_ORDER_FLOW);
  const [flowSection, setFlowSection] = useState<FlowSettingsSection>('profile');
  const [layers, setLayers] = useState<StrategyLayers>(ALL_LAYERS);
  const [selectedSchools, setSelectedSchools] = useState<SchoolId[]>(['omni']);
  const [showDivergence, setShowDivergence] = useState(false);
  const [showCvd, setShowCvd] = useState(false);
  const [showFootprint, setShowFootprint] = useState(false);
  // Indicators library prefs + favorites (persisted; owner library window).
  const [indPrefs, setIndPrefs] = useState<IndicatorPrefs>(() => {
    try {
      if (typeof window === 'undefined') return DEFAULT_IND_PREFS;
      const parsed = JSON.parse(window.localStorage.getItem('az-indicators-v1') || '{}');
      return { ...DEFAULT_IND_PREFS, ...(parsed && typeof parsed === 'object' ? parsed : {}) };
    } catch { return DEFAULT_IND_PREFS; }
  });
  useEffect(() => { try { window.localStorage.setItem('az-indicators-v1', JSON.stringify(indPrefs)); } catch { /* optional */ } }, [indPrefs]);
  const [indFavs, setIndFavs] = useState<string[]>(() => {
    try {
      if (typeof window === 'undefined') return [];
      const parsed = JSON.parse(window.localStorage.getItem('az-ind-favs-v1') || '[]');
      return Array.isArray(parsed) ? parsed : [];
    } catch { return []; }
  });
  useEffect(() => { try { window.localStorage.setItem('az-ind-favs-v1', JSON.stringify(indFavs)); } catch { /* optional */ } }, [indFavs]);
  const [indLibOpen, setIndLibOpen] = useState(false);
  const [indQuery, setIndQuery] = useState('');
  const indLayers = useMemo(() => ({ ...indPrefs }), [indPrefs]);
  const schoolActive = selectedSchools.length > 0;
  const activeSchool: SchoolId = selectedSchools[0] ?? 'omni';
  const [manualPivot, setManualPivot] = useState<ManualPivot | null>(null);
  const [pivotPicker, setPivotPicker] = useState(false);
  const [gannPicker, setGannPicker] = useState<'sq9' | 'fan' | null>(null);
  const [autoAnchorKind, setAutoAnchorKind] = useState<'sq9' | 'fan' | null>(null);
  const [autoAnchorSeq, setAutoAnchorSeq] = useState(0);
  const [gannSection, setGannSection] = useState<GannSection>('sq9');
  const [status, setStatus] = useState('');
  const [lastPrice, setLastPrice] = useState(0);
  const [modal, setModal] = useState<SettingsModal | null>(null);
  const [solarOpen, setSolarOpen] = useState(false);
  const [toolbar, setToolbar] = useState<ToolbarVisibility>(DEFAULT_VISIBILITY);
  // Toolbar customizer removed by owner decision; buttons always visible.
  const [watchlistOpen, setWatchlistOpen] = useState(false);
  const [aiOpen, setAiOpen] = useState(false);
  // Mirror the bot's real running state so the quick button never claims the
  // bot is active/off incorrectly; reflects Auto paper vs manual vs off.
  const [factoryMode, setFactoryMode] = useState<'off' | 'manual' | 'auto'>(() => {
    if (typeof window === 'undefined') return 'off';
    try {
      const raw = window.localStorage.getItem('az-factory-autopilot-v1');
      return raw === 'manual' || raw === 'auto' ? raw : 'off';
    } catch { return 'off'; }
  });
  useEffect(() => {
    const onMode = (e: Event) => {
      const d = (e as CustomEvent).detail;
      if (d === 'off' || d === 'manual' || d === 'auto') setFactoryMode(d);
    };
    window.addEventListener('az:factory-mode', onMode);
    return () => window.removeEventListener('az:factory-mode', onMode);
  }, []);
  const [aiData, setAiData] = useState<AiChartUpdate>({ setups: [] as AiSetup[], status: '', generatedAt: 0 });
  const [market, setMarket] = useState<MarketContextResult | null>(null);
  const [chartBars, setChartBars] = useState<BarLite[]>([]);
  const [tickers, setTickers] = useState<Record<string, number>>({});
  const handleChartBars = useCallback((next: BarLite[]) => {
    setChartBars((prev) => {
      if (prev === next) return prev;
      const a = prev[prev.length - 1];
      const b = next[next.length - 1];
      if (prev.length === next.length && a?.ts === b?.ts && a?.c === b?.c) return prev;
      return next;
    });
  }, []);
  const [activeTab, setActiveTab] = useState<Tab>('chart');
  const [dockTab, setDockTab] = useState<'strategies' | 'merged' | 'analysis' | 'lists' | 'none'>('none');
  const dockRef = useRef<HTMLDivElement | null>(null);
  const [focus, setFocus] = useState<{ modal: SettingsModal; section: string; seq: number } | null>(null);
  const [, setInsight] = useState('—');
  const [networkError, setNetworkError] = useState('');
  const [retryKey, setRetryKey] = useState(0);
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<AuthMode>('signin');
  const [autoScan, setAutoScan] = useState<AutoScanResult | null>(null);
  const [chartTarget, setChartTarget] = useState<{ id: string; symbol: string; frame: string; price: number; index?: number; token: number } | null>(null);
  const [fitRequest, setFitRequest] = useState(0);
  const [laserToken, setLaserToken] = useState(0);
  const [proMode, setProMode] = useState(true);
  const [juliusVip, setJuliusVip] = useState(false);
  // Khulio mode: the full terminal restricted to HRM + SMC with astro off.
  // /khulio/ redirects here with ?mode=khulio (owner: Khulio IS the terminal).
  const [khulioMode, setKhulioMode] = useState(false);
  const [khulioFocus, setKhulioFocus] = useState<string | null>(null);
  const [harmonicPerfOpen, setHarmonicPerfOpen] = useState(false);
  const [bubbleOpen, setBubbleOpen] = useState(false);
  const [sq9WheelOpen, setSq9WheelOpen] = useState(false);
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      if (params.get('mode') !== 'khulio') return;
      setKhulioMode(true);
      setJuliusVip(true);
    } catch { /* noop */ }
  }, []);
  const [settingsFromHub, setSettingsFromHub] = useState(false);
  const [alertsEnabled, setAlertsEnabled] = useState(false);
  const [islamicMode, setIslamicMode] = useState(false);
  const [morningBrief, setMorningBrief] = useState<{ generatedAt: number; lines: string[]; symbol: string; frame: string } | null>(null);
  const [alertToast, setAlertToast] = useState('');
  const [alertsPanelOpen, setAlertsPanelOpen] = useState(false);
  const [alertsLog, setAlertsLog] = useState<AlertLogEntry[]>([]);
  const alertLastKeyRef = useRef('');
  const targetSeqRef = useRef(0);
  const modeSnapshotRef = useRef<{
    layers: StrategyLayers;
    orderFlow: OrderFlowConfig;
    institutional: InstitutionalConfig;
    advanced: AdvancedConfig;
    schools: SchoolId[];
  } | null>(null);
  const alertThrottleRef = useRef(0);
  const replayStartPrice = useRef<number | null>(null);
  const { user, refresh: refreshAuth } = useAuth();

  const dict = useMemo(() => (lang === 'ar' ? ar : en) as Record<string, string>, [lang]);
  const t = useCallback((key: string) => dict[key] ?? key, [dict]);
  const onAiUpdate = useCallback((update: AiChartUpdate) => setAiData(update), []);

  useEffect(() => {
    const view = readInitialView();
    setSymbol((current) => (view.symbol && view.symbol !== current ? view.symbol : current));
    setFrame((current) => (view.frame && view.frame !== current ? view.frame : current));
  }, []);

  useEffect(() => {
    Promise.all([loadMeta(), loadDaily(), loadPlanets()])
      .then(([m, d, p]) => { setMeta(m); setDaily(d); setEphemeris(p); })
      .catch((e) => setStatus(String(e.message || e)));
  }, []);

  // Deep links (e.g. back from Khulio) may carry ?symbol=&frame=.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const s = params.get('symbol');
    const f = params.get('frame');
    if (s && meta[s]) setSymbol(s);
    if (f) setFrame(f);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [meta]);

  useEffect(() => {
    void loadMarketContext()
      .then((result) => { setMarket(result); document.documentElement.setAttribute('data-market-scanned', String(result.scanned)); })
      .catch((error) => { setMarket(null); document.documentElement.setAttribute('data-market-scanned', `error:${String(error)}`); });
  }, []);

  // Optional Vercel KV bridge: no-op unless /api/sync + KV are configured.
  useEffect(() => startCloudSync(), []);

  useEffect(() => {
    const storedCfg = migrateGplConfig(readStored<GplConfig>('ghannamo-cfg-v1', DEFAULT_GPL));
    setCfg(storedCfg);
    // Planet lines persist via cfg; layers reset each load, so restore the
    // GPL layer when the user had planet lines on.
    if (storedCfg.showPlanetLines) setLayers((c) => ({ ...c, gpl: true }));
    setSmcCfg(readStored<SmcConfig>('ghannamo-smc-v1', DEFAULT_SMC));
    // Session-only activations: settings/pivots/params persist, but drawings
    // start OFF each load until the user enables them in this session.
    setGannCfg((prev) => {
      const migrated = migrateGannConfig(readStored<Partial<GannConfig>>('ghannamo-gann-v2', {}));
      return { ...migrated, showFan: false, showSq9: false, showMacd: false, showRsi: false };
    });
    const storedAdvanced = readStored<Partial<AdvancedConfig>>('ghannamo-advanced-v1', {});
    setAdvanced({
      elliott: {
        ...DEFAULT_ADVANCED.elliott,
        ...migrateElliottConfig(storedAdvanced.elliott ?? DEFAULT_ELLIOTT),
        aiAutoComplete: storedAdvanced.elliott?.aiAutoComplete === true,
        showAiPath: true,
      },
      harmonic: migrateHarmonicConfig(storedAdvanced.harmonic ?? DEFAULT_HARMONIC),
      liquidity: migrateLiquidityConfig(storedAdvanced.liquidity ?? DEFAULT_LIQUIDITY),
      ai: migrateAiConfig(storedAdvanced.ai ?? DEFAULT_AI_CONFIG),
    });
    setOrderFlow((prev) => {
      const migrated = migrateOrderFlowConfig(readStored<OrderFlowConfig>('ghannamo-orderflow-v1', DEFAULT_ORDER_FLOW));
      return {
        ...migrated,
        sniper: false,
        profile: { ...migrated.profile, enabled: false },
        delta: { ...migrated.delta, enabled: false },
        sweep: { ...migrated.sweep, enabled: false },
        replay: { enabled: false },
      };
    });
    setInstitutional(migrateInstitutionalConfig(readStored<InstitutionalConfig>('az-institutional-v1', DEFAULT_INSTITUTIONAL)));
    setLang((window.localStorage.getItem('ghannamo-lang-v1') as Lang) || 'ar');
    setToolbar(readStored<ToolbarVisibility>('ghannamo-toolbar-v1', DEFAULT_VISIBILITY)); // legacy read kept; UI removed
    setAlertsEnabled(window.localStorage.getItem('az-alerts-v1') === '1');
    setAlertsLog(loadAlertLog());
    setIslamicMode(window.localStorage.getItem('az-islamic-v1') === '1');
  }, []);

  // Cross-tab sync for the lightweight terminal state that previously only
  // updated in the tab that changed it. `storage` fires in OTHER tabs only, so
  // there is no same-tab loop; JSON guards avoid needless re-renders.
  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key === ALERT_LOG_KEY) {
        const next = loadAlertLog();
        setAlertsLog((prev) => (JSON.stringify(prev) === JSON.stringify(next) ? prev : next));
      } else if (event.key === 'az-alerts-v1') {
        setAlertsEnabled(event.newValue === '1');
      } else if (event.key === 'az-islamic-v1') {
        setIslamicMode(event.newValue === '1');
      } else if (event.key === 'az-factory-autopilot-v1') {
        const raw = event.newValue;
        if (raw === 'off' || raw === 'manual' || raw === 'auto') setFactoryMode(raw);
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  // Cross-tab sync for the main chart/indicator settings. Storage events fire
  // only in other tabs; functional JSON guards prevent echo re-render loops.
  useEffect(() => {
    const onSettingsStorage = (event: StorageEvent) => {
      if (!event.key) return;
      const replaceIfChanged = <T,>(setter: Dispatch<SetStateAction<T>>, next: T) => {
        setter((prev) => (JSON.stringify(prev) === JSON.stringify(next) ? prev : next));
      };
      try {
        if (event.key === 'ghannamo-cfg-v1') {
          replaceIfChanged(setCfg, readStored<GplConfig>('ghannamo-cfg-v1', DEFAULT_GPL));
        } else if (event.key === 'ghannamo-smc-v1') {
          replaceIfChanged(setSmcCfg, readStored<SmcConfig>('ghannamo-smc-v1', DEFAULT_SMC));
        } else if (event.key === 'ghannamo-gann-v2') {
          replaceIfChanged(setGannCfg, readStored<GannConfig>('ghannamo-gann-v2', DEFAULT_GANN));
        } else if (event.key === 'ghannamo-advanced-v1') {
          replaceIfChanged(setAdvanced, readStored<AdvancedConfig>('ghannamo-advanced-v1', DEFAULT_ADVANCED));
        } else if (event.key === 'az-institutional-v1') {
          replaceIfChanged(
            setInstitutional,
            migrateInstitutionalConfig(readStored<InstitutionalConfig>('az-institutional-v1', DEFAULT_INSTITUTIONAL)),
          );
        } else if (event.key === 'ghannamo-toolbar-v1') {
          replaceIfChanged(setToolbar, readStored<ToolbarVisibility>('ghannamo-toolbar-v1', DEFAULT_VISIBILITY));
        } else if (event.key === 'ghannamo-lang-v1') {
          const next = event.newValue === 'en' ? 'en' : 'ar';
          setLang((prev) => (prev === next ? prev : next));
        } else if (event.key === 'az-indicators-v1') {
          const parsed = JSON.parse(event.newValue || '{}') as Partial<IndicatorPrefs>;
          replaceIfChanged(setIndPrefs, { ...DEFAULT_IND_PREFS, ...parsed });
        } else if (event.key === 'az-ind-favs-v1') {
          const parsed = JSON.parse(event.newValue || '[]') as unknown;
          replaceIfChanged(setIndFavs, Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : []);
        }
      } catch {
        /* A malformed cross-tab payload must never crash the terminal. */
      }
    };
    window.addEventListener('storage', onSettingsStorage);
    return () => window.removeEventListener('storage', onSettingsStorage);
  }, []);

  useEffect(() => {
    window.localStorage.setItem('ghannamo-cfg-v1', JSON.stringify(cfg));
    window.localStorage.setItem('ghannamo-smc-v1', JSON.stringify(smcCfg));
    window.localStorage.setItem('ghannamo-gann-v2', JSON.stringify(gannCfg));
    window.localStorage.setItem('ghannamo-advanced-v1', JSON.stringify(advanced));
    window.localStorage.setItem('ghannamo-orderflow-v1', JSON.stringify(orderFlow));
    window.localStorage.setItem('az-institutional-v1', JSON.stringify(institutional));
    window.localStorage.setItem('ghannamo-lang-v1', lang);
    window.localStorage.setItem('ghannamo-toolbar-v1', JSON.stringify(toolbar));
  }, [cfg, smcCfg, gannCfg, advanced, institutional, orderFlow, lang, toolbar]);

  useEffect(() => { setManualPivot(null); setPivotPicker(false); setGannPicker(null); }, [symbol, frame]);

  // Persist the exact symbol/frame (owner: refresh used to snap back to 4h)
  // and mirror it into the URL so reloads/deep links restore the same view.
  useEffect(() => {
    try { window.localStorage.setItem('az-view-v1', JSON.stringify({ symbol, frame })); } catch { /* quota */ }
    try {
      const url = new URL(window.location.href);
      url.searchParams.set('symbol', symbol);
      url.searchParams.set('frame', frame);
      window.history.replaceState(null, '', url);
    } catch { /* ignore */ }
  }, [symbol, frame]);

  const currentMeta: MarketMeta | undefined = meta[symbol];
  const livePrice = lastPrice > 0 ? lastPrice : currentMeta?.last || 0;

  useEffect(() => {
    const active = orderFlow.replay.enabled;
    if (active) {
      if (replayStartPrice.current !== null) return;
      const price = lastPrice || livePrice;
      if (Number.isFinite(price) && price > 0) replayStartPrice.current = price;
      return;
    }
    const start = replayStartPrice.current;
    replayStartPrice.current = null;
    if (start === null) return;
    const price = lastPrice || livePrice;
    if (Number.isFinite(price) && price > 0) recordReplaySession(price >= start);
  }, [orderFlow.replay.enabled, lastPrice, livePrice]);

  const dailyBars = daily[symbol] || [];
  // 24h change from Binance ticker (same source family as live bars);
  // fixture-prev-close math produced misleading values like -22%.
  const [tickerChange, setTickerChange] = useState<number | null>(null);
  useEffect(() => {
    setTickerChange(null);
    if (!(isBinanceLiveSymbol(symbol) || symbol === 'gold')) return;
    let cancelled = false;
    const code = symbol === 'gold' ? 'PAXGUSDT' : `${symbol.toUpperCase()}USDT`;
    // Unified ticker source with the public-data mirror fallback.
    void fetch24hTicker(code).then((ticker) => {
      if (cancelled || !ticker) return;
      setTickerChange(ticker.change);
    });
    return () => { cancelled = true; };
  }, [symbol]);
  const change24h = tickerChange ?? 0;
  const unit = effectiveUnit(cfg, currentMeta?.unit || 10, currentMeta?.last);

  // Demo account (Exness-style): top pill + deck Buy/Sell + chart position tags.
  // priceReady=false until the chart itself reports a price (lastPrice>0);
  // before that `livePrice` falls back to static meta/fixture prices, which
  // must never open/close trades (they closed fresh trades on refresh).
  // Non-chart demo symbols (paper autopilot) get their own live prices here,
  // keyed by demo symbol key, from the same Binance ticker feed as watchlists.
  const demoPricesByKey = useMemo(() => {
    const out: Record<string, number> = {};
    for (const [key, m] of Object.entries(meta)) {
      const p = tickers[m.code] ?? (key === 'gold' ? tickers.PAXGUSDT : undefined);
      if (p != null && Number.isFinite(p) && p > 0) out[key] = p;
    }
    return out;
  }, [meta, tickers]);
  // Candle high/low context for the current chart symbol so pending fills and
  // TP/SL can respect the intrabar range instead of only the last print.
  const demoMarketBySymbol = useMemo(() => {
    const out: Record<string, { mark: number; high?: number; low?: number }> = {};
    for (const [key, m] of Object.entries(meta)) {
      const p = demoPricesByKey[key] ?? (key === symbol && lastPrice > 0 ? lastPrice : undefined);
      if (p != null && Number.isFinite(p) && p > 0) out[key] = { mark: p };
    }
    if (symbol && lastPrice > 0) {
      const last = chartBars[chartBars.length - 1];
      out[symbol] = {
        mark: lastPrice,
        ...(last ? { high: last.h, low: last.l } : {}),
      };
    }
    return out;
  }, [meta, demoPricesByKey, symbol, lastPrice, chartBars]);
  const demo = useDemoAccount(livePrice, lastPrice > 0, symbol, demoPricesByKey, demoMarketBySymbol);
  const [demoManageOpen, setDemoManageOpen] = useState(false);
  const [drawingPanelOpen, setDrawingPanelOpen] = useState(false);
  const [drawingTool, setDrawingTool] = useState<DrawingToolId | null>(null);
  const [drawingMagnet, setDrawingMagnet] = useState(true);
  const [drawingsHiddenToken, setDrawingsHiddenToken] = useState(0);
  const [drawingsClearToken, setDrawingsClearToken] = useState(0);
  const [drawingUndoToken, setDrawingUndoToken] = useState(0);
  // Drawing state: ONE uniform width (2), a persisted COLOR PER TOOL chosen
  // by long-pressing the tool button (owner), erase-one mode, hide-all
  // toggle (this session), selected-drawing actions.
  const [drawingStyle, setDrawingStyle] = useState<{ color: string; width: number; dash?: boolean }>({ color: '#F5C042', width: 2, dash: false });
  const [toolColors, setToolColors] = useState<Partial<Record<DrawingToolId, string>>>({});
  const [colorTool, setColorTool] = useState<DrawingToolId | null>(null);
  const longPressTimerRef = useRef<number | null>(null);
  const longPressFiredRef = useRef(false);
  const [drawingErase, setDrawingErase] = useState(false);
  // Grouped side toolbar: one button per family, its tools open beside it.
  const [openDrawingGroup, setOpenDrawingGroup] = useState<string | null>(null);
  const [groupLastTool, setGroupLastTool] = useState<Record<string, DrawingToolId>>({});
  const [drawingsHiddenAll, setDrawingsHiddenAll] = useState(false);
  const [drawingCancelToken, setDrawingCancelToken] = useState(0);
  const [drawingRestyleToken, setDrawingRestyleToken] = useState(0);
  const [drawingDeleteSelectedToken, setDrawingDeleteSelectedToken] = useState(0);
  const [drawingHideSelectedToken, setDrawingHideSelectedToken] = useState(0);
  const [drawingLockToken, setDrawingLockToken] = useState(0);
  const [drawingDuplicateToken, setDrawingDuplicateToken] = useState(0);
  const [selectedDrawingLocked, setSelectedDrawingLocked] = useState(false);
  const [selectedDrawingId, setSelectedDrawingId] = useState<string | null>(null);
  const [selectedDrawingTool, setSelectedDrawingTool] = useState<string | null>(null);
  const [confirmClearDrawings, setConfirmClearDrawings] = useState(false);
  // Floating selected-drawing actions row: draggable by its ✥ handle, with
  // its position persisted, so it can be moved off the chart (owner).
  const [actionsPos, setActionsPos] = useState<{ left: number; top: number }>({ left: 8, top: 48 });
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem('az-drawing-actions-pos');
      const parsed = raw ? JSON.parse(raw) : null;
      if (parsed && Number.isFinite(parsed.left) && Number.isFinite(parsed.top)) setActionsPos({ left: parsed.left, top: parsed.top });
    } catch { /* default */ }
  }, []);
  const actionsDragRef = useRef<{ dx: number; dy: number } | null>(null);
  const onActionsDragStart = (e: ReactPointerEvent<HTMLButtonElement>) => {
    const row = e.currentTarget.closest('[data-drawing-selected-actions="true"]') as HTMLElement | null;
    if (!row) return;
    const r = row.getBoundingClientRect();
    actionsDragRef.current = { dx: e.clientX - r.left, dy: e.clientY - r.top };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };
  const onActionsDragMove = (e: ReactPointerEvent<HTMLButtonElement>) => {
    const drag = actionsDragRef.current;
    if (!drag) return;
    const row = e.currentTarget.closest('[data-drawing-selected-actions="true"]') as HTMLElement | null;
    const rw = row?.offsetWidth || 220;
    const rh = row?.offsetHeight || 36;
    setActionsPos({
      left: Math.max(4, Math.min(window.innerWidth - rw - 4, e.clientX - drag.dx)),
      top: Math.max(4, Math.min(window.innerHeight - rh - 84, e.clientY - drag.dy)),
    });
  };
  const onActionsDragEnd = () => {
    if (!actionsDragRef.current) return;
    actionsDragRef.current = null;
    setActionsPos((pos) => {
      try { window.localStorage.setItem('az-drawing-actions-pos', JSON.stringify(pos)); } catch { /* quota */ }
      return pos;
    });
  };
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem('az-drawing-tool-colors-v1');
      const parsed = raw ? JSON.parse(raw) : null;
      if (parsed && typeof parsed === 'object') setToolColors(parsed as Partial<Record<DrawingToolId, string>>);
    } catch { /* defaults */ }
  }, []);
  useEffect(() => {
    try { window.localStorage.setItem('az-drawing-tool-colors-v1', JSON.stringify(toolColors)); } catch { /* quota */ }
  }, [toolColors]);
  useEffect(() => {
    if (!confirmClearDrawings) return;
    const timer = window.setTimeout(() => setConfirmClearDrawings(false), 3000);
    return () => window.clearTimeout(timer);
  }, [confirmClearDrawings]);
  const applyToolColor = useCallback((tool: DrawingToolId, color: string) => {
    setToolColors((prev) => ({ ...prev, [tool]: color }));
    setDrawingStyle((prev) => ({ color, width: 2, dash: prev.dash }));
    if (selectedDrawingId && selectedDrawingTool === tool) setDrawingRestyleToken((v) => v + 1);
    setColorTool(null);
  }, [selectedDrawingId, selectedDrawingTool]);
  const cancelDrawingTool = useCallback(() => {
    setDrawingTool(null);
    setDrawingErase(false);
    setDrawingCancelToken((v) => v + 1);
    setDrawingPanelOpen(false);
    setColorTool(null);
  }, []);
  const [replayPlaying, setReplayPlaying] = useState(false);
  useEffect(() => {
    const onToggleDrawings = () => setDrawingPanelOpen((v) => !v);
    window.addEventListener('az:toggle-drawings', onToggleDrawings);
    return () => window.removeEventListener('az:toggle-drawings', onToggleDrawings);
  }, []);
  useEffect(() => {
    const onPick = (event: Event) => {
      const kind = String((event as CustomEvent<{ kind?: string }>).detail?.kind || '');
      if (kind === 'fan' || kind === 'sq9') beginGannPicker(kind);
    };
    window.addEventListener('az:start-gann-pick', onPick);
    return () => window.removeEventListener('az:start-gann-pick', onPick);
  }, []);
  useEffect(() => {
    const onState = (event: Event) => {
      const d = (event as CustomEvent<{ playing?: boolean; enabled?: boolean }>).detail;
      setReplayPlaying(Boolean(d?.playing));
    };
    window.addEventListener('az:replay-state', onState);
    return () => window.removeEventListener('az:replay-state', onState);
  }, []);
  // Demo spread as a realistic fraction of price (0.01% each side) instead of
  // a wide unit multiple (owner: 64$ on BTC looked fake).
  const demoSpreadHalf = livePrice > 0 ? livePrice * 0.0001 : unit * 0.05;
  const demoSellPrice = Math.max(0, livePrice - demoSpreadHalf);
  const demoBuyPrice = livePrice + demoSpreadHalf;
  const demoPositions = useMemo(
    () => demo.openOrders.filter((o) => o.symbol === symbol).map((o) => ({
      id: o.id, side: o.side, lot: o.lot, entry: o.entry, sl: o.sl, tp1: o.tp1,
      pnl: demo.priceReady && livePrice > 0 ? demoOrderPnl(o, livePrice) : 0,
      pnlAtSl: demoOrderPnl(o, o.sl),
      pnlAtTp: demoOrderPnl(o, o.tp1, 'limit'),
      entryTs: Math.floor(o.openedAt / 1000),
    })),
    [demo.openOrders, demo.priceReady, symbol, livePrice],
  );
  const [selectedDemoId, setSelectedDemoId] = useState<string | null>(null);
  const [demoEditOpen, setDemoEditOpen] = useState(false);
  const [editSl, setEditSl] = useState(0);
  const [editTp, setEditTp] = useState(0);
  const [editTrailing, setEditTrailing] = useState(false);
  const selectedDemo = demo.openOrders.find((o) => o.id === selectedDemoId) || null;
  const placeDemo = useCallback((side: 'buy' | 'sell') => {
    demo.placeMarket(side, symbol);
    setAlertToast(side === 'buy' ? 'تم فتح شراء تجريبي ✓' : 'تم فتح بيع تجريبي ✓');
  }, [demo, symbol]);
  const pivot = manualPivot || gannCfg.manualPivot;
  const fusionSetups = useMemo(
    () => buildFusionSetups({ market, scan: autoScan, config: advanced.ai }),
    [market, autoScan, advanced.ai],
  );
  // Independent live analyzer: Future cards from live Binance klines only.
  const [liveAnalyzerSetups, setLiveAnalyzerSetups] = useState<AiSetup[]>([]);
  useEffect(() => {
    let cancelled = false;
    const run = async () => {
      const rows = await buildLiveAnalyzerSetups({
        symbolKey: symbol,
        frames: advanced.ai.frames?.length ? advanced.ai.frames : ['15m', '1H', '4H', '1D', '1W'],
        minProbability: Math.max(55, advanced.ai.minProbability - 15),
      }).catch(() => []);
      if (!cancelled) setLiveAnalyzerSetups(rows);
    };
    void run();
    const id = window.setInterval(run, 5 * 60 * 1000);
    return () => { cancelled = true; window.clearInterval(id); };
  }, [symbol, advanced.ai.frames, advanced.ai.minProbability]);
  // Past tab: point-in-time archive from the symbol's first candle to the last
  // closed bar (Binance pagination), built only while the analyzer is open.
  const [historyArchive, setHistoryArchive] = useState<HistoryArchive | null>(null);
  const [historyLoading, setHistoryLoading] = useState(false);
  const archiveSchool = selectedSchools.includes('omni') || !selectedSchools.length ? 'omni' : selectedSchools[0];
  useEffect(() => {
    if (!aiOpen) return;
    if (!canUseRest(symbol)) { setHistoryArchive(null); return; }
    let cancelled = false;
    setHistoryLoading(true);
    setHistoryArchive(null);
    void loadHistoryArchive(symbol, frame, archiveSchool)
      .then((data) => { if (!cancelled) setHistoryArchive(data); })
      .catch(() => { if (!cancelled) setHistoryArchive(null); })
      .finally(() => { if (!cancelled) setHistoryLoading(false); });
    return () => { cancelled = true; };
  }, [aiOpen, symbol, frame, archiveSchool]);

  const mergedSetups = useMemo(
    () => mergeAiSetups(
      [...liveAnalyzerSetups, ...(historyArchive?.setups ?? []), ...aiData.setups.filter((s2) => s2.range === 'historical')],
      fusionSetups.filter((s2) => s2.range === 'historical'),
      500,
    ),
    [aiData.setups, fusionSetups, liveAnalyzerSetups, historyArchive],
  );
  const institutionalHits = useMemo(
    () => scanInstitutional(market, institutional),
    [market, institutional],
  );
  /** Anchor the scan's current-symbol/frame series to the live chart bars so
   *  "live" setups carry today's prices, not fixture history. */
  const anchoredMarket = useCallback((m: typeof market) => {
    if (!m || chartBars.length <= 100) return m;
    const code = meta[symbol]?.symbol;
    if (!code) return m;
    const nf = (f: string) => f.toLowerCase();
    return {
      ...m,
      series: m.series.map((sr) => (sr.symbol === code && nf(sr.frame) === nf(frame)
        ? { ...sr, bars: chartBars, source: 'live-chart' }
        : sr)),
    };
  }, [chartBars, symbol, frame, meta]);

  /** Drawers still show a complete scan before the user presses Auto-Scan Pro. */
  const effectiveAutoScan = useMemo(
    () => autoScan ?? runAutoScan(anchoredMarket(market), undefined, undefined, institutional),
    [autoScan, market, institutional, anchoredMarket],
  );

  /** Full-history audit for every selected school; multi-select fuses into one consensus.
   * Debounced + cached: chartBars streams during backfill; recomputing the
   * whole audit per batch made frame/symbol switches feel frozen (owner). */
  const [deferredChartBars, setDeferredChartBars] = useState(chartBars);
  useEffect(() => {
    const id = window.setTimeout(() => setDeferredChartBars(chartBars), 800);
    return () => window.clearTimeout(id);
  }, [chartBars]);
  const schoolAuditCacheRef = useRef(new Map<string, ReturnType<typeof auditSchools>>());
  const schoolAudit = useMemo(
    () => {
      if (!selectedSchools.length) {
        return {
          result: null,
          plans: [] as SchoolPlan[],
          qualified: false,
          combined: null,
          members: [] as SchoolPlan[],
        };
      }
      const cacheKey = `${symbol}:${frame}:${selectedSchools.join(',')}:${Math.floor(deferredChartBars.length / 500)}`;
      const cached = schoolAuditCacheRef.current.get(cacheKey);
      if (cached) return cached;
      const audited = auditSchools(selectedSchools, market, effectiveAutoScan, symbol, frame, deferredChartBars);
      schoolAuditCacheRef.current.set(cacheKey, audited);
      if (schoolAuditCacheRef.current.size > 24) {
        const first = schoolAuditCacheRef.current.keys().next().value;
        if (first) schoolAuditCacheRef.current.delete(first);
      }
      return audited;
    },
    [selectedSchools, market, effectiveAutoScan, symbol, frame, deferredChartBars],
  );
  const chartPlan: SchoolPlan | null = schoolAudit.combined ?? schoolAudit.members[0] ?? null;
  const schoolPlan: SchoolPlan | null = chartPlan;
  // The setup drawn on the chart, as an analyzer card (pinned in Future tab).
  const chartSetupAi = useMemo<AiSetup | null>(() => {
    const plan = schoolPlan && schoolPlan.symbol === symbol ? schoolPlan : null;
    if (!plan?.futureSetup) return null;
    return futureSchoolSetupToAiSetup(plan.futureSetup, plan.school, symbol, frame);
  }, [schoolPlan, symbol, frame]);
  const [schoolTargetVis, setSchoolTargetVis] = useState<Partial<Record<string, boolean>>>({});
  const [atomSchool, setAtomSchool] = useState<SchoolId | null>(null);
  const [atomAnchor, setAtomAnchor] = useState<{ left: number; right: number; top: number } | null>(null);
  const [advOnlySection, setAdvOnlySection] = useState<string | null>(null);
  const [smcOnlySections, setSmcOnlySections] = useState<string[] | null>(null);
  const [smcOnlyTitle, setSmcOnlyTitle] = useState<string>('');
  const toggleSchoolTarget = useCallback((school: string) => {
    setSchoolTargetVis((prev) => {
      const nextOn = !prev[school];
      if (nextOn) {
        // Showing a school's targets also selects that school so its audited
        // future setup exists to draw.
        setSelectedSchools((sel) => (sel.includes(school as SchoolId) ? sel : [...sel.filter((x) => x !== 'omni'), school as SchoolId]));
      }
      return { ...prev, [school]: nextOn };
    });
  }, []);
  const schoolTargetExtras = useMemo(
    () => (schoolAudit.members || [])
      .filter((m) => m.futureSetup && schoolTargetVis[m.school])
      .map((m) => ({ school: m.school as string, setup: m.futureSetup as NonNullable<SchoolPlan['futureSetup']> })),
    [schoolAudit, schoolTargetVis],
  );
  const analysisPlan: SchoolPlan | null = schoolPlan?.futureSetup
    ? schoolPlan
    : (schoolAudit.members.find((m) => m.futureSetup) ?? schoolPlan);

  // Publish the live chart-anchored signal for the AI copilot (chat answers).
  useEffect(() => {
    const f = schoolPlan?.futureSetup;
    if (!f || typeof window === 'undefined') return;
    window.dispatchEvent(new CustomEvent('az:live-signal', {
      detail: {
        symbol, frame, direction: f.direction, entry: f.entry, sl: f.sl,
        tp1: f.tp1, tp2: f.tp2, tp3: f.tp3,
        winRate: schoolPlan?.winRate ?? 0, school: schoolPlan?.school ?? f.pattern, pattern: f.pattern,
      },
    }));
  }, [schoolPlan, symbol, frame]);

  // Live watchlist prices (Binance tickers; gold via PAXG) when the lists tab opens.
  useEffect(() => {
    if (dockTab !== 'lists') return;
    let cancelled = false;
    fetch('https://api.binance.com/api/v3/ticker/price', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : []))
      .then((rows: { symbol: string; price: string }[]) => {
        if (cancelled || !Array.isArray(rows)) return;
        setTickers(Object.fromEntries(rows.map((r) => [r.symbol, Number(r.price)]).filter(([, v]) => Number.isFinite(v))));
      })
      .catch(() => { /* keep indicative meta prices */ });
    return () => { cancelled = true; };
  }, [dockTab]);

  // Multi-symbol paper orders need their OWN live prices (never the chart
  // price of another symbol). Refresh tickers while any non-chart order is
  // open/pending; stops as soon as none remain.
  const needsOtherSymbolPrices = demo.account.orders.some((o) => o.symbol !== symbol && o.status !== 'closed');
  useEffect(() => {
    if (!needsOtherSymbolPrices) return;
    let cancelled = false;
    const load = () => {
      fetch('https://api.binance.com/api/v3/ticker/price', { cache: 'no-store' })
        .then((res) => (res.ok ? res.json() : []))
        .then((rows: { symbol: string; price: string }[]) => {
          if (cancelled || !Array.isArray(rows)) return;
          setTickers(Object.fromEntries(rows.map((r) => [r.symbol, Number(r.price)]).filter(([, v]) => Number.isFinite(v))));
        })
        .catch(() => { /* keep last known prices; orders stay untouched without a price */ });
    };
    load();
    const timer = window.setInterval(load, 8000);
    return () => { cancelled = true; window.clearInterval(timer); };
  }, [needsOtherSymbolPrices]);

  /** Sixteen sub-schools get their own full-history counts from their master family. */
  const subSchoolStats = useMemo<SubSchoolStat[]>(
    () => auditSubSchools(market, effectiveAutoScan, symbol, frame),
    [market, effectiveAutoScan, symbol, frame],
  );

  const toolsActive: Record<ToolId, boolean> & Partial<Record<AdvancedToggleId | 'ai' | 'smt' | 'powerOfThree' | 'unicorn', boolean>> = {
    gplLines: layers.gpl,
    smc: SMC_LAYERS.some((key) => layers[key]),
    gann: layers.gpl && (gannCfg.showSq9 || gannCfg.sq9Pivots.length > 0 || gannCfg.fanPivots.length > 0),
    solarTiming: layers.gpl && gannCfg.sq9SolarEnabled,
    sniper: orderFlow.sniper,
    profile: orderFlow.profile.enabled,
    delta: orderFlow.delta.enabled,
    sweep: orderFlow.sweep.enabled,
    replay: orderFlow.replay.enabled,
    elliott: layers.elliott,
    harmonic: layers.harmonic,
    liquidity: layers.liquidity,
    manipulation: layers.manipulation,
    aiComplete: Boolean(advanced.elliott.aiAutoComplete),
    ai: aiOpen,
    smt: layers.smt && institutional.modules.smt,
    powerOfThree: layers.powerOfThree && institutional.modules.powerOfThree,
    unicorn: layers.unicorn && institutional.modules.unicorn,
  };
  const activeControls: Record<ControlId, boolean> = {
    gplLines: layers.gpl,
    smc: SMC_LAYERS.some((key) => layers[key]),
    gann: gannCfg.showSq9 || gannCfg.sq9Pivots.length > 0 || gannCfg.fanPivots.length > 0 || gannCfg.showFan,
    solarTiming: gannCfg.sq9SolarEnabled,
    fan: gannCfg.showFan || gannCfg.fanPivots.length > 0,
    indicators: gannCfg.showMacd || gannCfg.showRsi,
    sniper: orderFlow.sniper,
    profile: orderFlow.profile.enabled,
    delta: orderFlow.delta.enabled,
    sweep: orderFlow.sweep.enabled,
    replay: orderFlow.replay.enabled,
    divergence: showDivergence,
    structure: layers.structure,
    orderBlocks: layers.orderBlocks,
    fvg: layers.fvg,
    equal: layers.equal,
    strength: layers.strength,
    elliott: layers.elliott,
    harmonic: layers.harmonic,
    liquidity: layers.liquidity,
    manipulation: layers.manipulation,
    aiComplete: Boolean(advanced.elliott.aiAutoComplete),
    ai: aiOpen,
    smt: layers.smt && institutional.modules.smt,
    powerOfThree: layers.powerOfThree && institutional.modules.powerOfThree,
    unicorn: layers.unicorn && institutional.modules.unicorn,
  };

  /** Small badges on the gear buttons: current state + a useful count where available. */
  const settingsBadges = useMemo<Partial<Record<ControlId, string>>>(() => {
    const base = Object.fromEntries(
      Object.entries(activeControls).map(([id, on]) => [id, on ? 'ON' : 'OFF']),
    ) as Partial<Record<ControlId, string>>;
    base.gplLines = `${cfg.activePairs.length}`;
    base.gann = `${gannCfg.sq9Pivots.length + gannCfg.fanPivots.length}`;
    base.profile = orderFlow.profile.enabled ? 'POC' : 'OFF';
    base.delta = orderFlow.delta.enabled ? 'Δ' : 'OFF';
    base.ai = `${mergedSetups.length}`;
    return base;
  }, [activeControls, cfg.activePairs.length, gannCfg.sq9Pivots.length, gannCfg.fanPivots.length, orderFlow.profile.enabled, orderFlow.delta.enabled, mergedSetups.length]);

  const activeTool = solarOpen ? 'solarTiming'
    : modal === 'flow' ? flowSection
      : modal === 'gpl' ? 'gplLines'
        : modal === 'smc' ? 'smc'
          : modal === 'gann' ? 'gann'
            : orderFlow.replay.enabled ? 'replay'
              : orderFlow.sniper ? 'sniper'
                : orderFlow.profile.enabled ? 'profile'
                  : orderFlow.delta.enabled ? 'delta'
                    : orderFlow.sweep.enabled ? 'sweep'
                      : null;

  const applyTemplate = useCallback((id: string) => {
    const template = TEMPLATES.find((x) => x.id === id);
    if (!template) return;
    setCfg((c) => {
      const aspects = [...template.aspects] as GplConfig['aspects'];
      const activePairs = c.planets.flatMap((planet) => aspects.map((aspect) => pairKey(planet, aspect)));
      return { ...c, template: id, aspects, activePairs, direction: template.direction, coord: (template as { coord?: GplConfig['coord'] }).coord || c.coord };
    });
  }, []);

  const toggleLang = useCallback(() => setLang((l) => l === 'ar' ? 'en' : 'ar'), []);

  // School selection is the source of truth for layers: enabling a layer
  // activates its owning school (union applied) and reports it handled.
  const activateOwnerForLayer = useCallback((layer: keyof StrategyLayers): boolean => {
    const ownerId = SCHOOL_KEY_TO_ID[LAYER_SCHOOL[layer]];
    if (!ownerId || selectedSchools.includes('omni') || selectedSchools.includes(ownerId)) return false;
    const next = [...selectedSchools.filter((s) => s !== 'omni'), ownerId];
    setSelectedSchools(next);
    recordSchoolActivation(toAnalyticsKey(ownerId));
    setLayers(unionLayers(next));
    const flow = unionFlow(next);
    setOrderFlow((c) => ({
      ...c,
      sniper: flow.sniper,
      profile: { ...c.profile, enabled: flow.profile },
      delta: { ...c.delta, enabled: flow.delta },
      replay: { ...c.replay, enabled: flow.replay },
    }));
    // Institutional layer toggled by hand: switch its module on together with
    // the drawn layer, so one tap really activates it (owner sync fix).
    const isInstitutionalLayer = layer === 'smt' || layer === 'powerOfThree' || layer === 'unicorn';
    setInstitutional((c) => ({
      ...c,
      enabled: true,
      modules: isInstitutionalLayer ? { ...c.modules, [layer]: true } : c.modules,
    }));
    if (isInstitutionalLayer) setLayers((c) => ({ ...c, [layer]: true }));
    return true;
  }, [selectedSchools]);

  const toggleLayer = useCallback((layer: keyof StrategyLayers) => {
    const turningOn = !layers[layer];
    if (turningOn) {
      recordSchoolActivation(LAYER_SCHOOL[layer]);
      if (activateOwnerForLayer(layer)) return;
    }
    setLayers((current) => ({ ...current, [layer]: !current[layer] }));
    if (layer === 'smt' || layer === 'powerOfThree' || layer === 'unicorn') {
      setInstitutional((c) => ({ ...c, enabled: turningOn || c.enabled, modules: { ...c.modules, [layer]: turningOn } }));
    }
  }, [layers, activateOwnerForLayer]);

  const beginGannPicker = useCallback((kind: 'sq9' | 'fan') => {
    setGannPicker(kind);
    setModal(null);
    setSolarOpen(false);
  }, []);

  const addSq9Pivot = useCallback((pivot: ManualPivot, keepOpen = false) => {
    const id = `sq9-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setGannCfg((c) => {
      const mark: Sq9Mark = (pivot as ManualPivot & { mark?: Sq9Mark }).mark || 'HIGH';
      return {
        ...c,
        showSq9: true,
        // A tapped pivot draws its angles above AND below together.
        sq9Direction: 'both',
        sq9Pivots: [...c.sq9Pivots, { ...pivot, id, mark, color: '#FACC15', visible: true }],
        selectedSq9Id: id,
      };
    });
    setGannPicker(null);
    if (!keepOpen) { setGannSection('sq9'); setModal('gann'); }
  }, []);

  const addFanPivot = useCallback((pivot: ManualPivot, keepOpen = false, dual = true) => {
    const id = `fan-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setGannCfg((c) => {
      const mark: Sq9Mark = (pivot as ManualPivot & { mark?: Sq9Mark }).mark || 'HIGH';
      return {
        ...c,
        fanPivots: [...c.fanPivots, {
          ...pivot, id, mark, planet: 'Earth', coord: 'geo',
          angles: c.angles.length ? [...c.angles] : ['1x1'],
          color: '#FACC15', visible: true,
          // Manual tap: fan rays above AND below from the same price.
          price: pivot.price,
          direction: dual ? 'BOTH' : undefined,
        }],
        showFan: true,
        selectedFanId: id,
      };
    });
    setGannPicker(null);
    if (!keepOpen) { setGannSection('fan'); setModal('gann'); }
  }, []);

  const autoAnchor = useCallback((kind: 'sq9' | 'fan') => {
    setAutoAnchorKind(kind);
    setAutoAnchorSeq((n) => n + 1);
  }, []);

  const handleManualPivot = useCallback((next: ManualPivot) => {
    setManualPivot(next);
    setGannCfg((c) => ({ ...c, manualPivot: next, pivotMode: 'manual' }));
    setPivotPicker(false);
    addSq9Pivot(next, true);
  }, [addSq9Pivot]);

  const openGann = useCallback((section: GannSection) => {
    setSolarOpen(false);
    setGannSection(section);
    setModal('gann');
  }, []);

  const closeModal = useCallback(() => {
    setModal(null);
    setSolarOpen(false);
  }, []);

  const toggleFlow = useCallback((id: FlowToolId) => {
    setOrderFlow((prev) => {
      if (id === 'sniper') {
        const on = !prev.sniper;
        return {
          ...prev,
          sniper: on,
          profile: { ...prev.profile, enabled: on },
          delta: { ...prev.delta, enabled: on },
          sweep: { ...prev.sweep, enabled: on },
          // Replay is a training tool, not part of the sniper map bundle.
        };
      }
      if (id === 'profile') return { ...prev, profile: { ...prev.profile, enabled: !prev.profile.enabled } };
      if (id === 'delta') return { ...prev, delta: { ...prev.delta, enabled: !prev.delta.enabled } };
      if (id === 'sweep') return { ...prev, sweep: { ...prev.sweep, enabled: !prev.sweep.enabled } };
      return { ...prev, replay: { enabled: !prev.replay.enabled } };
    });
    setModal(null);
    setSolarOpen(false);
  }, []);

  const toggleControl = useCallback((id: ControlId) => {
    const turningOn = !controlIsOn(id, layers, gannCfg, advanced, orderFlow, institutional, showDivergence);
    if (turningOn) {
      const school = CONTROL_SCHOOL[id];
      if (school) recordSchoolActivation(school);
      const layerForControl = id === 'gplLines' ? 'gpl'
        : id === 'smc' ? 'structure'
        : (id === 'elliott' || id === 'harmonic' || id === 'liquidity' || id === 'manipulation') ? id
        : (id in LAYER_SCHOOL ? id : null);
      if (layerForControl && activateOwnerForLayer(layerForControl as keyof StrategyLayers)) return;
    }
    if (id === 'sniper' || id === 'profile' || id === 'delta' || id === 'sweep' || id === 'replay') {
      if (id === 'replay') setActiveTab('chart');
      toggleFlow(id);
      return;
    }
    if (id === 'gplLines') {
      const next = !layers.gpl;
      setLayers((c) => ({ ...c, gpl: next }));
      // Toggling planets flips the drawn planet lines too (persisted via cfg).
      setCfg((c) => ({ ...c, showPlanetLines: next }));
      return;
    }
    if (id === 'smc') {
      setLayers((c) => SMC_LAYERS.some((k) => c[k])
        ? { ...c, ...Object.fromEntries(SMC_LAYERS.map((k) => [k, false])) } as StrategyLayers
        : { ...c, ...Object.fromEntries(SMC_LAYERS.map((k) => [k, true])) } as StrategyLayers);
      return;
    }
    if (id === 'divergence') {
      setShowDivergence((v) => !v);
      return;
    }
    if (id === 'indicators') {
      setModal('indicators');
      return;
    }
    if (id === 'fan') {
      setGannCfg((c) => ({ ...c, showFan: !c.showFan }));
      return;
    }
    if (id === 'gann') {
      setGannCfg((c) => ({ ...c, showSq9: !c.showSq9 }));
      return;
    }
    if (id === 'solarTiming') {
      setGannCfg((c) => ({ ...c, sq9SolarEnabled: !c.sq9SolarEnabled }));
      return;
    }
    if (id === 'elliott' || id === 'harmonic' || id === 'liquidity' || id === 'manipulation') {
      setLayers((c) => ({ ...c, [id]: !c[id] }));
      return;
    }
    if (id === 'aiComplete') {
      setAdvanced((c) => ({
        ...c,
        elliott: { ...c.elliott, aiAutoComplete: !c.elliott.aiAutoComplete, showAiPath: !c.elliott.aiAutoComplete },
      }));
      return;
    }
    if (id === 'ai') {
      setAiOpen((value) => !value);
      if (!aiOpen) {
        setLaserToken((value) => value + 1);
      }
      return;
    }
    // Institutional rows flip the drawn layer AND the engine module together
    // (previously only the layer flipped, so the chip looked on while the
    // module stayed off). `turningOn` is the combined on/off state.
    if (id === 'smt' || id === 'powerOfThree' || id === 'unicorn') {
      setLayers((c) => ({ ...c, [id]: turningOn }));
      setInstitutional((c) => ({
        ...c,
        enabled: turningOn || c.enabled,
        modules: { ...c.modules, [id]: turningOn },
      }));
      return;
    }
    const layer = id as keyof StrategyLayers;
    setLayers((c) => ({ ...c, [layer]: !c[layer] }));
  }, [toggleFlow, layers, gannCfg, advanced, institutional, orderFlow, aiOpen, activateOwnerForLayer]);

  const doOpenSettings = useCallback((id: ControlId, fromHub = false) => {
    const target = CONTROL_SETTINGS[id];
    setSmcOnlySections(null);
    setSmcOnlyTitle('');
    setAdvOnlySection(target.modal === 'advanced' && !fromHub ? target.section : null);
    setFocus({ modal: target.modal, section: target.section, seq: Date.now() });
    setModal(target.modal);
    setSolarOpen(false);
    setSettingsFromHub(fromHub);
    setActiveTab('chart');
  }, []);

  const openSettingsFor = useCallback((id: ControlId) => doOpenSettings(id, false), [doOpenSettings]);

  /** Price Action gears open the SMC drawer filtered to PA-relevant sections only. */
  const openPaSettings = useCallback((kind: 'structure' | 'strength' | 'equal') => {
    const map = {
      structure: { section: 'smc-structure', only: ['smc-structure', 'smc-swing'] },
      strength: { section: 'smc-swings', only: ['smc-swings'] },
      equal: { section: 'smc-equal', only: ['smc-equal'] },
    } as const;
    const m = map[kind];
    setSmcOnlySections([...m.only]);
    setSmcOnlyTitle(lang === 'en' ? 'Price Action' : 'برايس أكشن');
    setAdvOnlySection(null);
    setFocus({ modal: 'smc', section: m.section, seq: Date.now() });
    setModal('smc');
    setSolarOpen(false);
    setSettingsFromHub(false);
    setActiveTab('chart');
  }, [lang]);

  const atomRowsFor = (school: SchoolId | null): AtomRow[] => {
    if (!school) return [];
    const gear = (id: ControlId) => () => { setAtomSchool(null); openSettingsFor(id); };
    const row = (key: string, label: string, icon: string, on: boolean, onToggle: () => void, onGear?: () => void, onAction?: () => void, actionLabel?: string, hideSwitch?: boolean): AtomRow =>
      ({ key, label, icon, on, onToggle, onGear, onAction, actionLabel, hideSwitch });
    if (school === 'gann') return [
      row('gpl', t('tool.gpl'), '🪐', layers.gpl && cfg.showPlanetLines, () => toggleControl('gplLines'), gear('gplLines')),
      row('fan', t('tool.fan'), '◢', gannCfg.showFan, () => toggleControl('fan'), gear('fan'), () => { setAtomSchool(null); beginGannPicker('fan'); }, lang === 'en' ? 'Draw' : 'رسم'),
      row('sq9', t('settings.sq9'), '📐', gannCfg.showSq9, () => toggleControl('gann'), gear('gann'), () => { setAtomSchool(null); beginGannPicker('sq9'); }, lang === 'en' ? 'Draw' : 'رسم'),
      row('sq9Wheel', lang === 'en' ? 'Square 9 wheel' : 'عجلة مربع ٩', '🧭', false, () => { setAtomSchool(null); setSq9WheelOpen(true); }, undefined, () => { setAtomSchool(null); setSq9WheelOpen(true); }, lang === 'en' ? 'Open' : 'فتح', true),
      row('solar', t('tool.solar'), '☉', gannCfg.sq9SolarEnabled, () => toggleControl('solarTiming'), gear('solarTiming')),
    ];
    if (school === 'smc') return (['structure', 'orderBlocks', 'fvg', 'equal', 'strength'] as const).map((id) =>
      row(id, t(CONTROL_LABELS[id]), CONTROL_GLYPHS[id], layers[id], () => toggleControl(id), gear(id)));
    if (school === 'elliott') return [
      row('elliott', t('tool.elliott'), '🌊', layers.elliott, () => toggleControl('elliott'), gear('elliott')),
      row('aiComplete', t('tool.aiComplete'), '🤖', Boolean(advanced.elliott.aiAutoComplete), () => toggleControl('aiComplete'), gear('aiComplete')),
    ];
    if (school === 'harmonics') return [
      row('harmonic', t('tool.harmonic'), '🌀', layers.harmonic, () => toggleControl('harmonic'), gear('harmonic')),
      row('harmonicPerf', lang === 'en' ? 'Pattern performance' : 'أداء الأنماط', '📈', false, () => { setAtomSchool(null); setHarmonicPerfOpen(true); }, undefined, () => { setAtomSchool(null); setHarmonicPerfOpen(true); }, lang === 'en' ? 'Open' : 'فتح', true),
    ];
    if (school === 'volume') return [
      row('profile', t('tool.profile'), '📊', orderFlow.profile.enabled, () => toggleControl('profile'), gear('profile')),
      row('delta', t('tool.delta'), '⚖️', orderFlow.delta.enabled, () => toggleControl('delta'), gear('delta')),
      row('cvd', lang === 'en' ? 'Cumulative Delta' : 'الدلتا التراكمية', 'Σ', showCvd, () => setShowCvd((v) => !v)),
      row('footprint', lang === 'en' ? 'Footprint clusters' : 'بصمة التداول (Footprint)', '▤', showFootprint, () => setShowFootprint((v) => !v)),
      row('sweep', t('tool.sweep'), '⚡', orderFlow.sweep.enabled, () => toggleControl('sweep'), gear('sweep')),
      // Replay is NOT here: sole entry is the top-bar button beside the timeframe.
      row('liquidity', t('tool.liquidity'), '💧', layers.liquidity, () => toggleControl('liquidity'), gear('liquidity')),
      row('manipulation', t('tool.manipulation'), '🚨', layers.manipulation, () => toggleControl('manipulation'), gear('manipulation')),
    ];
    if (school === 'priceAction') return [
      row('structure', t('pill.structure'), '⌁', layers.structure, () => toggleControl('structure'), () => { setAtomSchool(null); openPaSettings('structure'); }),
      row('strength', t('pill.strength'), '⇅', layers.strength, () => toggleControl('strength'), () => { setAtomSchool(null); openPaSettings('strength'); }),
      row('equal', t('pill.equal'), '═', layers.equal, () => toggleControl('equal'), () => { setAtomSchool(null); openPaSettings('equal'); }),
    ];
    if (school === 'quant') return [
      row('bubble', lang === 'en' ? 'Bubble conditions' : 'شروط الفقاعة', '🫧', false, () => { setAtomSchool(null); setBubbleOpen(true); }, undefined, () => { setAtomSchool(null); setBubbleOpen(true); }, lang === 'en' ? 'Open' : 'فتح', true),
      row('ai', t('tool.ai'), '🧠', aiOpen, () => { setAtomSchool(null); openAi(); }, gear('ai'), () => { setAtomSchool(null); openAi(); }, lang === 'en' ? 'Open' : 'فتح', true),
      row('autoscan', lang === 'en' ? 'Auto-Scan' : 'الماسح الذكي', '🔍', Boolean(autoScan), () => runAutoScanPro(), undefined, () => runAutoScanPro(), lang === 'en' ? 'Scan now' : 'مسح الآن', true),
    ];
    return [];
  };
  const atomTitle = (school: SchoolId | null): string => {
    const names: Record<string, [string, string]> = {
      gann: ['Gann & Astro', 'جان والفلك'],
      smc: ['Smart Money Concepts', 'مفاهيم السيولة الذكية'],
      elliott: ['Elliott Waves', 'موجات إليوت'],
      harmonics: ['Harmonic Patterns', 'الأنماط التوافقية'],
      priceAction: ['Classical Price Action', 'البرايس أكشن الكلاسيكي'],
      quant: ['Quant & Algorithmic', 'كوانت والخوارزميات'],
      volume: ['Volume & Order Flow', 'الحجم وتدفق الأوامر'],
    };
    if (!school) return '';
    const pair = names[school];
    return pair ? (lang === 'en' ? pair[0] : pair[1]) : school;
  };
  const openSettingsFromHub = useCallback((id: ControlId) => doOpenSettings(id, true), [doOpenSettings]);
  const settingsBack = useCallback(() => {
    setModal(null);
    setAiOpen(false);
    setSettingsFromHub(false);
    setDockTab('strategies');
    setActiveTab('chart');
  }, []);

  /** Simple = beginner view (no advanced power overlays). Pro = full workspace. */
  const applyProMode = useCallback((pro: boolean) => {
    if (pro) {
      const snapshot = modeSnapshotRef.current;
      if (snapshot) {
        setLayers(snapshot.layers);
        setOrderFlow(snapshot.orderFlow);
        setInstitutional(snapshot.institutional);
        setAdvanced(snapshot.advanced);
        setSelectedSchools(snapshot.schools);
      } else {
        setLayers(ALL_LAYERS);
      }
      setInsight('تم تفعيل الوضع المتقدم · كل الأدوات متاحة');
    } else {
      modeSnapshotRef.current = { layers, orderFlow, institutional, advanced, schools: selectedSchools };
      setLayers({ ...SIMPLE_LAYERS });
      setOrderFlow((current) => ({
        ...current,
        sniper: false,
        profile: { ...current.profile, enabled: false },
        delta: { ...current.delta, enabled: false },
        sweep: { ...current.sweep, enabled: false },
        replay: { ...current.replay, enabled: false },
      }));
      setInstitutional((current) => ({ ...current, enabled: false }));
      setAdvanced((current) => ({ ...current, elliott: { ...current.elliott, aiAutoComplete: false, showAiPath: false } }));
      setSelectedSchools(['gann']);
      setInsight('الوضع المبسط · شموع + دخول/أهداف فقط');
    }
    setProMode(pro);
    setJuliusVip(false);
    setActiveTab('chart');
  }, [layers, orderFlow, institutional, advanced, selectedSchools]);

  /** Khulio VIP is a standalone page (harmonics + liquidity + SMC summary). */
  const goKhulio = useCallback(() => {
    window.location.assign(`/app-next/khulio/?symbol=${symbol}&frame=${frame}`);
  }, [symbol, frame]);

  const openFamilySettings = useCallback((id: SchoolId) => {
    openSettingsFor(FAMILY_SETTINGS[id] ?? 'aiComplete');
  }, [openSettingsFor]);

  const openChartSettings = useCallback((kind: StrategyKind, section?: string) => {
    if (kind === 'institutional') {
      const id: ControlId = section === 'amd-sessions' ? 'powerOfThree'
        : section === 'unicorn-zones' ? 'unicorn'
          : 'smt';
      openSettingsFor(id);
      return;
    }
    if (kind === 'advanced') {
      const id: ControlId = section === 'harmonic-patterns' ? 'harmonic'
        : section === 'liquidity-pools' ? 'liquidity'
          : section === 'liquidity-manipulation' ? 'manipulation'
            : 'elliott';
      setFocus({ modal: 'advanced', section: section || CONTROL_SETTINGS[id].section, seq: Date.now() });
      setModal('advanced');
      setSolarOpen(false);
      setActiveTab('chart');
      return;
    }
    const id: ControlId = kind === 'gpl' ? 'gplLines'
      : kind === 'gann' ? 'gann'
        : section === 'smc-order-blocks' ? 'orderBlocks'
          : section === 'smc-fvg' ? 'fvg'
            : section === 'smc-equal' ? 'equal'
              : section === 'smc-swings' ? 'strength'
                : 'structure';
    openSettingsFor(id);
  }, [openSettingsFor]);

  const toggleAdvanced = useCallback((id: AdvancedToggleId) => toggleControl(id), [toggleControl]);
  const openAdvancedSettings = useCallback((id: AdvancedToggleId) => openSettingsFor(id), [openSettingsFor]);
  const openAi = useCallback(() => {
    const setups = mergedSetups.slice(0, 3);
    setups.forEach((item) => recordInspection(item.probability, setupSchool(item.schools[0]?.school)));
    if (setups[0]) recordSchoolActivation(setupSchool(setups[0].schools[0]?.school));
    setModal(null);
    setSolarOpen(false);
    setLaserToken((value) => value + 1);
    window.setTimeout(() => setAiOpen(true), 400);
    setActiveTab('chart');
  }, [mergedSetups]);

  /** Analysis dashboard timeframe buttons jump the live chart without closing the drawer. */
  const onAnalysisFrame = useCallback((nextFrame: string) => {
    setFrame(chartFrameFor(nextFrame));
  }, []);

  const openFlowSettings = useCallback((section: FlowSettingsSection) => {
    setFlowSection(section);
    setSolarOpen(false);
    setModal('flow');
    setActiveTab('chart');
  }, []);

  const openTool = useCallback((tool: ToolId) => {
    setActiveTab('chart');
    setSolarOpen(false);
    if (tool === 'gplLines') {
      setLayers((c) => ({ ...c, gpl: true }));
      setModal('gpl');
    } else if (tool === 'smc') {
      setLayers((c) => ({ ...c, structure: true }));
      setModal('smc');
    } else if (tool === 'gann') {
      setLayers((c) => ({ ...c, gpl: true }));
      setGannCfg((c) => ({ ...c, showSq9: true }));
      setGannSection('sq9');
      setModal('gann');
    } else if (tool === 'solarTiming') {
      setLayers((c) => ({ ...c, gpl: true }));
      setGannCfg((c) => ({ ...c, showSq9: true, sq9SolarEnabled: true }));
      setGannSection('sq9');
      setSolarOpen(true);
      setModal('gann');
    } else if (tool === 'replay' || tool === 'sniper') {
      toggleFlow(tool);
    } else if (tool === 'profile' || tool === 'delta' || tool === 'sweep') {
      openFlowSettings(tool);
    }
  }, [toggleFlow, openFlowSettings]);

  const scrollDockIntoView = useCallback(() => {
    window.requestAnimationFrame(() => {
      dockRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }, []);

  const navigate = useCallback((tab: Tab) => {
    // Mobile: every section lives in the one fixed bottom frame (dock tabs),
    // never as a separate full-screen overlay over the chart.
    if (tab === 'strategies') {
      setDockTab('strategies');
      setActiveTab('chart');
      /* floating sheet: no page scroll (chart stays fixed) */
      return;
    }
    if (tab === 'watchlists') {
      setDockTab('lists');
      setActiveTab('chart');
      setWatchlistOpen(false);
      /* floating sheet: no page scroll (chart stays fixed) */
      return;
    }
    if (tab === 'analysis') {
      if (typeof window !== 'undefined' && window.innerWidth >= 768) {
        return;
      }
      setDockTab('analysis');
      setActiveTab('chart');
      /* floating sheet: no page scroll (chart stays fixed) */
      return;
    }
    setDockTab('none');
    setActiveTab('chart');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [openTool, scrollDockIntoView]);

  const selectSymbol = useCallback((key: string) => {
    setSymbol(key);
    setActiveTab('chart');
    setWatchlistOpen(false);
  }, []);

  const retry = useCallback(() => {
    setNetworkError('');
    setRetryKey((k) => k + 1);
  }, []);

  const fullScreen = useCallback(() => {
    if (document.fullscreenElement) { void document.exitFullscreen(); return; }
    void document.documentElement.requestFullscreen?.();
  }, []);

  const runAutoScanPro = useCallback(() => {
    const result = runAutoScan(anchoredMarket(market), undefined, undefined, institutional);
    setAutoScan(result);
    setInsight(`${result.scanned} · ${result.topProbability}% · ${result.signals.length}`);
    setActiveTab('chart');
  }, [market, institutional, anchoredMarket]);

  useEffect(() => {
    if (!market || autoScan) return;
    if (new URLSearchParams(window.location.search).get('scan') === '1') runAutoScanPro();
  }, [market, autoScan, runAutoScanPro]);

  // Scanner merged into school selection (owner: no standalone scan button):
  // effectiveAutoScan (above) already runs the scan automatically for the
  // selected schools and feeds the analyzer/audit; no separate button needed.

  const openAuth = useCallback((mode: AuthMode = 'signin') => {
    if ((mode as string) === 'demo') {
      signInDemo();
      refreshAuth();
      window.location.reload();
      return;
    }
    setAuthMode(mode);
    setAuthOpen(true);
  }, [refreshAuth]);

  const handleSignOut = useCallback(() => {
    signOut();
    refreshAuth();
    window.location.reload();
  }, [refreshAuth]);

  const onAuthComplete = useCallback((_next: AuthUser) => {
    setAuthOpen(false);
    refreshAuth();
  }, [refreshAuth]);

  /** Jump from an AI card into the chart: resolve key, frame, price and publish a target token. */
  const onJumpSetup = useCallback((setup: AiSetup) => {
    const requested = setup.symbolKey || setup.symbol || '';
    const key = meta[requested] ? requested : Object.keys(meta).find((entry) =>
      entry === requested.toLowerCase() || meta[entry]?.code === setup.symbol || meta[entry]?.code === requested);
    if (key) setSymbol(key);
    setFrame(chartFrameFor(setup.chartFrame || setup.frame || '1D'));
    setAiOpen(false);
    setModal(null);
    setSolarOpen(false);
    setActiveTab('chart');
    const zonePrice = Number.isFinite(setup.entry?.low) && Number.isFinite(setup.entry?.high)
      ? (setup.entry.low + setup.entry.high) / 2
      : setup.tp1;
    const price = Number.isFinite(zonePrice) && (zonePrice || 0) > 0 ? zonePrice : (livePrice || currentMeta?.last || 1);
    targetSeqRef.current += 1;
    setFitRequest((value) => value + 1);
    setChartTarget({
      id: `${setup.id || 'setup'}-${targetSeqRef.current}`,
      symbol: setup.symbol || currentMeta?.code || key || '—',
      frame: setup.chartFrame || setup.frame || '1D',
      price,
      index: setup.targetIndex,
      token: targetSeqRef.current,
    });
    window.requestAnimationFrame(() => {
      document.getElementById('chart-canvas')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  }, [meta, livePrice, currentMeta]);

  /** Apply the union of overlays for the selected schools. */
  const applySchoolUnion = useCallback((ids: SchoolId[]) => {
    setLayers(unionLayers(ids));
    const flow = unionFlow(ids);
    setOrderFlow((current) => ({
      ...current,
      sniper: flow.sniper,
      profile: { ...current.profile, enabled: flow.profile },
      delta: { ...current.delta, enabled: flow.delta },
      replay: { ...current.replay, enabled: flow.replay },
    }));
    setInstitutional((current) => ({ ...current, enabled: unionInstitutional(ids) }));
    if (ids.includes('omni')) {
      setAdvanced((current) => ({
        ...current,
        elliott: { ...current.elliott, aiAutoComplete: true, showAiPath: true },
      }));
    }
  }, []);

  /** One school button = its own on/off switch. Never resets the other schools. */
  const applySchool = useCallback((id: SchoolId) => {
    setJuliusVip(false);
    const prev = selectedSchools;
    let next: SchoolId[];
    if (prev.includes('omni') || prev.length >= ALL_SCHOOL_IDS.length) {
      // All shown: first tap isolates the tapped school.
      next = [id];
    } else if (prev.includes(id)) {
      next = prev.filter((school) => school !== id);
    } else {
      next = [...prev, id];
    }
    setSelectedSchools(next);
    applySchoolUnion(next);
    recordSchoolActivation(toAnalyticsKey(id));
    setInsight(next.length
      ? (lang === 'en' ? `Schools on: ${next.join(' · ')}` : `المدارس المفعّلة: ${next.join(' · ')}`)
      : (lang === 'en' ? 'All school filters cleared' : 'تم مسح كل فلاتر المدارس'));
    setActiveTab('chart');
  }, [selectedSchools, applySchoolUnion, lang]);

  /** Master switch: from any partial/empty mix show every school; from all-shown clear all. */
  const applyAllSchools = useCallback(() => {
    setJuliusVip(false);
    const allShownNow = selectedSchools.includes('omni') || selectedSchools.length >= ALL_SCHOOL_IDS.length;
    const next: SchoolId[] = allShownNow ? [] : ['omni'];
    setSelectedSchools(next);
    applySchoolUnion(next);
    setInsight(allShownNow
      ? (lang === 'en' ? 'All school filters cleared' : 'تم مسح كل فلاتر المدارس')
      : (lang === 'en' ? 'All schools shown' : 'تم إظهار كل المدارس'));
    setActiveTab('chart');
  }, [selectedSchools, applySchoolUnion, lang]);

  useEffect(() => {
    if (!khulioMode) return;
    const allowed = new Set(['harmonics', 'smc']);
    const next = selectedSchools.filter((id) => allowed.has(id));
    const target = next.length ? next : (['harmonics', 'smc'] as typeof selectedSchools);
    if (target.join(',') === selectedSchools.join(',')) return;
    setSelectedSchools(target);
    applySchoolUnion(target);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [khulioMode, selectedSchools]);

  const onJumpSchoolSetup = useCallback((setup: SchoolSetup) => {
    const price = setup.entry > 0 ? setup.entry : (livePrice || currentMeta?.last || 1);
    targetSeqRef.current += 1;
    setFitRequest((value) => value + 1);
    setChartTarget({
      id: `${setup.id}-${targetSeqRef.current}`,
      symbol: currentMeta?.code || symbol,
      frame,
      price,
      token: targetSeqRef.current,
    });
    window.requestAnimationFrame(() => {
      document.getElementById('chart-canvas')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  }, [livePrice, currentMeta, symbol, frame]);

  const onTrackPivot = useCallback(() => {
    beginGannPicker('sq9');
    setModal('gann');
    setGannSection('sq9');
    setAiOpen(false);
    setSolarOpen(false);
  }, [beginGannPicker]);

  const onMorningBrief = useCallback(() => {
    const hour = new Date().getUTCHours();
    const killzone = hour < 8
      ? (lang === 'en' ? 'Asia session' : 'جلسة آسيا')
      : hour < 13
        ? (lang === 'en' ? 'London session' : 'جلسة لندن')
        : hour < 17
          ? (lang === 'en' ? 'New York session' : 'جلسة نيويورك')
          : (lang === 'en' ? 'Asia session' : 'جلسة آسيا');
    const planetValues = ephemeris[symbol]?.geo || Object.values(ephemeris)[0]?.geo || {};
    const moon = Number(planetValues.Moon);
    const lunarLine = Number.isFinite(moon)
      ? (lang === 'en' ? `Moon ${moon.toFixed(1)}°` : `القمر ${moon.toFixed(1)}°`)
      : (lang === 'en' ? 'Moon ephemeris available' : 'حسابات القمر النشطة');
    const trend = market?.trends.find((entry) => entry.symbol === symbol)?.direction || (change24h >= 0 ? 'bull' : 'bear');
    const trendLabel = trend === 'bull' || trend === 'up' ? (lang === 'en' ? 'bullish' : 'صاعد') : trend === 'bear' || trend === 'down' ? (lang === 'en' ? 'bearish' : 'هابط') : (lang === 'en' ? 'flat' : 'عرضي');
    const topSetup = aiData.setups.find((s) => s.symbol.toLowerCase() === symbol.toLowerCase() && s.frame.toLowerCase() === frame.toLowerCase())
      ?? aiData.setups[0]
      ?? mergedSetups.find((s) => s.symbol.toLowerCase() === symbol.toLowerCase())
      ?? mergedSetups[0];
    const top = topSetup?.probability ?? 92;
    const entryPrice = topSetup?.entry?.low ?? livePrice;
    const lines = lang === 'en'
      ? [
        `AZ Chart.ai morning brief · ${new Date().toISOString().slice(0, 10)} UTC`,
        `${killzone} · ${currentMeta?.code || symbol.toUpperCase()} ${frame} · trend ${trendLabel}`,
        `${lunarLine} · ${market?.scanned || 250} scanned bars · ${market?.analogs.length || 12} analogs`,
        `Top AI probability ${top}% · entry ${fmtBriefPrice(entryPrice)}`,
      ]
      : [
        `الملخص الصباحي AZ Chart.ai · ${new Date().toISOString().slice(0, 10)} UTC`,
        `${killzone} · ${currentMeta?.code || symbol.toUpperCase()} ${frame} · الاتجاه ${trendLabel}`,
        `${lunarLine} · ${market?.scanned || 250} شمعة مفحوصة · ${market?.analogs.length || 12} نظير تاريخي`,
        `أعلى احتمال AI ${top}% · الدخول ${fmtBriefPrice(entryPrice)}`,
      ];
    const brief = { generatedAt: Date.now(), lines, symbol, frame };
    try { window.localStorage.setItem('az-morning-brief-v1', JSON.stringify(brief)); } catch { /* storage optional */ }
    setMorningBrief(brief);
    setModal(null);
    setAiOpen(false);
    setSolarOpen(false);
  }, [lang, ephemeris, symbol, frame, market, aiData.setups, mergedSetups, currentMeta, change24h, livePrice]);

  const onAlerts = useCallback(() => {
    const next = !alertsEnabled;
    setAlertsEnabled(next);
    try { window.localStorage.setItem('az-alerts-v1', next ? '1' : '0'); } catch { /* storage optional */ }
    if (!next) setAlertToast('');
    else { alertThrottleRef.current = 0; alertLastKeyRef.current = ''; }
  }, [alertsEnabled]);

  const recordAlert = useCallback((entry: Omit<AlertLogEntry, 'id' | 'read'>) => {
    setAlertsLog((prev) => {
      if (prev[0]?.key === entry.key) return prev;
      const next: AlertLogEntry[] = [{ ...entry, id: `${entry.time}-${entry.key}`, read: false }, ...prev].slice(0, 50);
      saveAlertLog(next);
      return next;
    });
  }, []);

  const openAlertsPanel = useCallback(() => {
    // Opening the bell no longer marks everything read — unread stays unread
    // until the user actually opens that specific alert.
    setAlertsPanelOpen(true);
  }, []);

  const clearAlertsLog = useCallback(() => {
    setAlertsLog([]);
    saveAlertLog([]);
    alertLastKeyRef.current = '';
  }, []);

  const openAlertEntry = useCallback((entry: AlertLogEntry) => {
    setAlertsPanelOpen(false);
    setAlertsLog((prev) => {
      if (!prev.some((e) => e.id === entry.id && !e.read)) return prev;
      const next = prev.map((e) => (e.id === entry.id ? { ...e, read: true } : e));
      saveAlertLog(next);
      return next;
    });
    setSymbol(entry.symbol);
    setFrame(entry.frame);
    openAi();
  }, [openAi]);

  const alertsUnread = alertsLog.filter((e) => !e.read).length;

  const onIslamic = useCallback(() => {
    const next = !islamicMode;
    setIslamicMode(next);
    try { window.localStorage.setItem('az-islamic-v1', next ? '1' : '0'); } catch { /* storage optional */ }
    if (next && meta[symbol]?.tradableSpot === false) setSymbol('btc');
  }, [islamicMode, meta, symbol]);

  const onExport = useCallback(() => {
    const host = document.getElementById('chart-canvas');
    if (!host) return;
    const rect = host.getBoundingClientRect();
    const scale = 2;
    const header = 64;
    const footer = 44;
    const out = document.createElement('canvas');
    out.width = Math.max(1, Math.round(rect.width * scale));
    out.height = Math.max(1, Math.round((rect.height + header + footer) * scale));
    const ctx = out.getContext('2d');
    if (!ctx) return;
    ctx.scale(scale, scale);
    ctx.fillStyle = '#070a16';
    ctx.fillRect(0, 0, rect.width, rect.height + header + footer);
    ctx.fillStyle = '#FACC15';
    ctx.font = 'bold 20px Tahoma, Arial';
    ctx.fillText('AZ Chart.ai', 18, 28);
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '12px Tahoma, Arial';
    ctx.fillText(`${currentMeta?.code || symbol} · ${frame} · $${livePrice.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, 18, 48);
    for (const canvas of Array.from(host.querySelectorAll('canvas'))) {
      const box = canvas.getBoundingClientRect();
      if (!box.width || !box.height) continue;
      try { ctx.drawImage(canvas, box.left - rect.left, box.top - rect.top + header, box.width, box.height); } catch { /* skip tainted canvas */ }
    }
    ctx.strokeStyle = '#FACC15';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(18, rect.height + header + 8);
    ctx.lineTo(Math.max(18, rect.width - 18), rect.height + header + 8);
    ctx.stroke();
    ctx.fillStyle = '#8b95b8';
    ctx.font = '10px Tahoma, Arial';
    ctx.fillText('AZ Chart.ai · Gann + AI confluence', 18, rect.height + header + 28);
    const link = document.createElement('a');
    link.download = `AZ-Chart-ai-${symbol}-${frame}-${new Date().toISOString().slice(0, 10)}.png`;
    link.href = out.toDataURL('image/png');
    link.click();
    const status = document.createElement('div');
    status.setAttribute('data-chart-export', 'true');
    status.textContent = lang === 'en' ? 'HD chart exported ✓' : 'تم تصدير الشارت بدقة عالية ✓';
    status.className = 'fixed bottom-20 left-1/2 z-[70] -translate-x-1/2 rounded-lg border border-gold/60 bg-panel px-3 py-2 text-[11px] text-gold shadow-2xl';
    document.body.appendChild(status);
    window.setTimeout(() => status.remove(), 4000);
  }, [symbol, frame, livePrice, currentMeta, lang]);

  const onBackup = useCallback(() => {
    window.location.assign('/app-next/account/');
  }, []);

  const trend = market?.trends.find((entry) => entry.symbol === symbol) || market?.trends[0];
  void trend;
  const astroWindowClose = useMemo(() => {
    const values = ephemeris[symbol]?.geo || Object.values(ephemeris)[0]?.geo || {};
    const moon = Number(values.Moon);
    if (!Number.isFinite(moon) || !(cfg.activePairs || []).length) return false;
    return cfg.activePairs.some((pair) => {
      const planet = String(pair).split('|')[0];
      const longitude = Number(values[planet]);
      if (!Number.isFinite(longitude)) return false;
      const separation = Math.abs(((longitude - moon + 540) % 360) - 180);
      const orb = Math.min(separation, 180 - separation);
      return orb <= 2;
    });
  }, [ephemeris, symbol, cfg.activePairs]);

  useEffect(() => {
    if (!alertsEnabled) return;
    const topSetup = mergedSetups[0];
    const top = topSetup?.probability ?? autoScan?.topProbability ?? 0;
    const probabilityHit = top >= 85;
    if (!probabilityHit && !astroWindowClose) return;
    const kind: AlertLogEntry['kind'] = probabilityHit ? 'ai' : 'astro';
    const setupPart = topSetup?.id || `${symbol}|${frame}`;
    const key = `${kind}:${symbol}|${frame}|${setupPart}`;
    // Never repeat the same alert; a genuinely new setup id re-arms it.
    if (alertLastKeyRef.current === key) return;
    const now = Date.now();
    if (now - alertThrottleRef.current < 10_000) return;
    alertLastKeyRef.current = key;
    alertThrottleRef.current = now;
    const text = lang === 'en'
      ? `AI/GPL alert · ${currentMeta?.code || symbol} ${frame} · ${top}%${astroWindowClose ? ' · aspect window' : ''}`
      : `تنبيه AI/GPL · ${currentMeta?.code || symbol} ${frame} · ${top}%${astroWindowClose ? ' · نافذة أسبكت' : ''}`;
    setAlertToast(text);
    recordAlert({
      key, time: now, symbol, code: currentMeta?.code || symbol.toUpperCase(), frame,
      percent: probabilityHit ? top : 0, kind, text,
    });
  }, [alertsEnabled, mergedSetups, autoScan?.topProbability, astroWindowClose, lang, currentMeta, symbol, frame, recordAlert]);

  useEffect(() => {
    if (!alertToast) return;
    const id = window.setTimeout(() => setAlertToast(''), 9000);
    return () => window.clearTimeout(id);
  }, [alertToast]);

  const runAi = () => {
    const allOn = Object.values(layers).every(Boolean);
    setCfg((c) => ({
      ...c,
      planets: [...PLANETS] as PlanetName[],
      aspects: ['Conjunction', 'Sextile', 'Square', 'Trine', 'Opposition'],
      activePairs: PLANETS.flatMap((planet) => (['Conjunction', 'Sextile', 'Square', 'Trine', 'Opposition'] as const).map((aspect) => pairKey(planet, aspect))),
      visibleCycles: 1,
      template: 'full-map',
    }));
    setSmcCfg({ ...DEFAULT_SMC });
    setGannCfg({ ...DEFAULT_GANN, manualPivot: gannCfg.manualPivot });
    setLayers(allOn ? { ...ALL_LAYERS } : { ...ALL_LAYERS_ON });
    if (!allOn) {
      setAdvanced((c) => ({
        ...c,
        elliott: { ...c.elliott, aiAutoComplete: true, showAiPath: true },
      }));
    }
    setInsight(allOn ? '—' : `${currentMeta?.code || '—'} · ${frame.toUpperCase()} · ${t('chart.live')}`);
  };

  const pickDrawingTool = (tool: DrawingToolId) => {
    if (drawingTool === tool) {
      // Re-tapping the armed tool cancels it (and drops any half-drawn point).
      cancelDrawingTool();
      return;
    }
    setDrawingErase(false);
    setColorTool(null);
    // Uniform width 2 for every tool; color comes from this tool's long-press
    // choice (persisted), defaulting to the house gold.
    setDrawingStyle({ color: toolColors[tool] || '#F5C042', width: 2, dash: false });
    setDrawingTool(tool);
    // Keep the panel open while drawing (owner: it vanished before finishing);
    // it closes only by its toggle/✕ or after the drawing is saved.
    if (tool === 'gann-fan' || tool === 'gann-sq9') {
      // Pivot picker only; placing the pivot must not open the Gann cards.
      setDrawingTool(null);
      beginGannPicker(tool === 'gann-fan' ? 'fan' : 'sq9');
    }
  };

  // Paper-signal factory: rendered in the mobile analysis dock AND inside
  // the AI drawer (the desktop analysis path — the dock section is hidden
  // on desktop by design). Same element description, two mounts.
  const openFactory = useCallback(() => {
    openAi();
    window.setTimeout(() => {
      const panel = [...document.querySelectorAll('[data-factory-panel]')]
        .find((el) => (el as HTMLElement).offsetParent !== null);
      panel?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 350);
  }, [openAi]);
  const factoryPanel = (
    <FactoryPanel
      demo={demo}
      lang={lang === 'en' ? 'en' : 'ar'}
      schoolPlan={schoolPlan}
      market={market}
      meta={meta}
      autoScan={effectiveAutoScan}
      currentSymbol={symbol}
      currentFrame={frame}
      khulioMode={khulioMode}
    />
  );

  return (
    <div className={`obsidian-terminal terminal-locked four-d-shell min-h-screen bg-ink pb-24 md:pb-20${dockTab === 'none' ? ' sheet-closed' : ''}`} data-islamic-mode={islamicMode ? 'true' : 'false'} data-pro-mode={proMode ? 'true' : 'false'} data-chart-mode={juliusVip ? 'juliusVip' : proMode ? 'pro' : 'simple'} data-ai-setups-all={liveAnalyzerSetups.length}>
      <SplitScreen
        className="four-d-terminal-split"
        top={(
          <>
            <TopBar
              symbol={symbol} price={livePrice} change24h={change24h} frame={frame} template={cfg.template} meta={meta}
              layers={layers} toolsActive={toolsActive} activeTool={activeTool}
              visibility={toolbar} orderFlow={orderFlow}
              onToggleFlow={toggleFlow} onOpenFlowSettings={openFlowSettings}
              replayPlaying={replayPlaying}
              onToggleReplayPlay={() => window.dispatchEvent(new CustomEvent('az:replay-toggle'))}
              lang={lang}
              onSymbol={setSymbol} onFrame={setFrame} onTemplate={applyTemplate}
              onOpenTool={openTool}
              onToggleCore={(id) => toggleControl(id as ControlId)}
              onOpenCoreSettings={(id) => openSettingsFor(id as ControlId)}
              onToggleAdvanced={toggleAdvanced}
              onOpenAdvancedSettings={openAdvancedSettings}
              onOpenAi={openAi}
              onOpenDemo={() => setDemoManageOpen(true)}
              onOpenKhulio={goKhulio}
              
              onToggleLang={toggleLang} onFullScreen={fullScreen}
              user={user} onOpenAuth={openAuth} onSignOut={handleSignOut}
              onAutoScan={runAutoScanPro} autoScanActive={Boolean(autoScan)}
              onTrackPivot={onTrackPivot} onMorningBrief={onMorningBrief} onAlerts={onAlerts}
              onIslamic={onIslamic} onExport={onExport} onBackup={onBackup}
              alertsEnabled={alertsEnabled} islamicMode={islamicMode}
              modeToggle={(
                <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  data-demo-pill="true"
                  onClick={() => setDemoManageOpen(true)}
                  className="flex shrink-0 items-center gap-1 rounded-full border border-emerald-400/50 bg-emerald-500/10 py-1 ps-2 pe-1.5 text-[9px] font-black text-emerald-200"
                  aria-label={lang === 'en' ? 'Open demo account' : 'فتح الحساب التجريبي'}
                >
                  <span translate="no">{demo.equity.toLocaleString('en-US', { maximumFractionDigits: 0 })} USD</span>
                  <span aria-hidden="true" className="text-slate-300">⋮</span>
                </button>
                <div className="flex items-center gap-0.5 rounded-full border border-gold/30 bg-panel/80 p-0.5" role="tablist" aria-label="Chart mode" data-mode-compact="true">
                  <button
                    type="button"
                    data-mode="pro"
                    aria-pressed={proMode && !juliusVip}
                    aria-label={lang === 'en' ? 'Advanced Pro' : 'الوضع المتقدم Pro'}
                    onClick={() => applyProMode(true)}
                    className={`min-h-8 rounded-full px-2.5 text-[10px] font-bold ${proMode && !juliusVip ? 'bg-gold/15 text-gold shadow-[inset_0_0_0_1px_rgba(255,179,0,.55)]' : 'text-slate-400'}`}
                  >
                    ⚙ Pro
                  </button>
                  <button
                    type="button"
                    data-mode="vip"
                    aria-pressed={false}
                    aria-label="Khulio VIP"
                    onClick={goKhulio}
                    className={`min-h-8 rounded-full px-2.5 text-[10px] font-bold ${juliusVip ? 'bg-gold/15 text-gold shadow-[inset_0_0_0_1px_rgba(255,179,0,.55)]' : 'text-slate-400'}`}
                  >
                    ✦ Khulio
                  </button>
                </div>
                </div>
              )}
              t={t}
           />

            <main className="four-d-chart-stage flex min-h-0 flex-col gap-0 p-0 md:p-3">
              <div className="mobile-top-frame">
              <SchoolSelector
                active={selectedSchools}
                only={khulioMode ? ['harmonics', 'smc'] : undefined}
                lang={lang === 'en' ? 'en' : 'ar'}
                onToggle={(id, rect) => { applySchool(id); if (rect) { const quick = document.querySelector('[data-quick-tools="true"]')?.getBoundingClientRect(); setAtomAnchor({ left: rect.left, right: rect.right, top: Math.max(rect.bottom + 8, (quick?.bottom || 0) + 6) }); } setAtomSchool((prev) => (prev === id ? null : id)); }}
                onToggleAll={applyAllSchools}
                onLongPress={openFamilySettings}
                futureVis={schoolTargetVis}
                onToggleFuture={(school) => toggleSchoolTarget(school)}
                t={t}
             />
              {khulioMode && (
                <KhulioInfoDock bars={deferredChartBars} price={livePrice} focus={khulioFocus} onFocus={setKhulioFocus} />
              )}
              {/* Second row: only small indicators + fullscreen side by side.
                  The AI analyzer button moved to the chart's LEFT side, away from
                  the schools row (owner layout request). */}
              <div className="no-scrollbar flex items-center justify-start gap-1 overflow-x-auto px-1 pb-1.5" data-quick-tools="true" dir="rtl">
                {([
                  ['factory', '🏭', lang === 'en' ? 'AI Bot' : 'بوت AI', Boolean(aiOpen || modal === 'ai'), () => openFactory()],
                  ['ai', '🧠', lang === 'en' ? 'AI Analyzer' : 'محلل AI', Boolean(toolsActive.ai), () => openAi()],
                  // The misleading quick-row "Sniper" was removed: it toggled an
                  // unused orderFlow flag (the chart's own 🎯 controls targets).
                  ['alerts', '🔔', lang === 'en' ? 'Alerts' : 'التنبيهات', Boolean(alertsEnabled), () => openAlertsPanel()],
                  ['indicators', '∿', lang === 'en' ? 'Indicators' : 'مؤشرات', Boolean(gannCfg.showMacd || gannCfg.showRsi || Object.values(indPrefs).some(Boolean)), () => setIndLibOpen(true)],
                  ['undo', '↩', lang === 'en' ? 'Undo' : 'تراجع', false, () => setDrawingUndoToken((v) => v + 1)],
                  ['fullscreen', '⛶', lang === 'en' ? 'Full' : 'ملء', false, () => fullScreen()],
                ] as const).map(([id, glyph, label, pressed, onClick]) => (
                  <button
                    key={id}
                    type="button"
                    data-quick-tool={id}
                    aria-pressed={pressed}
                    onClick={onClick}
                    className={`relative flex h-8 shrink-0 items-center justify-center gap-1 rounded-lg border px-1.5 sm:px-2 text-[9px] sm:text-[10px] font-bold leading-none ${pressed ? 'border-gold bg-gold/15 text-gold' : id === 'factory' ? 'border-emerald-400/60 bg-emerald-500/10 text-emerald-200' : 'border-line bg-panel text-slate-300'}`}
                  >
                    <span translate="no" className="text-[12px] leading-none">{glyph}</span>
                    <span className="whitespace-nowrap">{label}</span>
                    {id === 'factory' && factoryMode !== 'off' && (
                      <span
                        data-factory-mode-badge={factoryMode}
                        title={factoryMode === 'auto'
                          ? (lang === 'en' ? 'Auto paper (PASS) is running' : 'تلقائي ورق (PASS) يعمل')
                          : (lang === 'en' ? 'Manual approval mode' : 'وضع الموافقة اليدوية')}
                        className={`absolute -top-1 -end-1 h-2 w-2 rounded-full ${factoryMode === 'auto' ? 'animate-pulse bg-emerald-400' : 'bg-amber-400'}`}
                      />
                    )}
                    {id === 'alerts' && alertsUnread > 0 && (
                      <span data-alerts-unread="true" translate="no" className="absolute -top-1.5 -end-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-rose-500 px-0.5 text-[8px] font-black text-white">
                        {alertsUnread > 9 ? '9+' : alertsUnread}
                      </span>
                    )}
                  </button>
                ))}
              </div>
              </div>
              <section className="flex min-h-0 flex-1 flex-col overflow-hidden bg-panel shadow-2xl md:rounded-xl md:border md:border-line">
                <div className="hidden items-center justify-between border-b border-line px-4 py-2 md:flex" dir="rtl">
                  <div className="flex items-center gap-2 text-xs">
                    <strong className="text-slate-100">{currentMeta?.label || '—'}</strong>
                    <span className="rounded border border-line px-1.5 py-0.5 text-[9px] text-gold" translate="no">{frame}</span>
                    <span className="rounded border border-green-500/40 px-1.5 py-0.5 text-[9px] text-green-400">{t('chart.live')}</span>
                  </div>
                  <span className="text-[10px] text-slate-500" translate="no">{status}</span>
                </div>

                <div id="chart-canvas" className="relative h-full min-h-[420px] w-full bg-ink" onContextMenu={(e) => e.preventDefault()}>
                  <GannamoChart
                    symbol={symbol} frame={frame} mode={mode}
                    cfg={cfg} smcCfg={smcCfg} gannCfg={gannCfg}
                    layers={layers} manualPivot={manualPivot} pivotPicker={pivotPicker}
                    gannPicker={gannPicker} onAddSq9Pivot={addSq9Pivot} onAddFanPivot={addFanPivot}
                    orderFlow={orderFlow} onReplayExit={() => toggleFlow('replay')}
                    autoAnchorKind={autoAnchorKind} autoAnchorSeq={autoAnchorSeq}
                    meta={meta} daily={daily} ephemeris={ephemeris}
                    onToggleLayer={toggleLayer} onOpenSettings={openChartSettings} onToggleFlowTool={(id) => toggleFlow(id as FlowToolId)} onToggleFan={() => toggleControl('fan')}
                    advanced={advanced} market={market} onAiUpdate={onAiUpdate} autoScan={autoScan}
                    schoolPlan={schoolPlan}
                    schoolTargetExtras={schoolTargetExtras}
                    demoPositions={demoPositions}
                    onCloseDemoPosition={demo.closeOrder}
                    onSelectDemoPosition={setSelectedDemoId}
                    onModifyDemoPosition={(id, patch) => {
                      const ok = demo.modifyOrder(id, patch);
                      if (ok) markJournalOverridden(id, patch);
                      return ok;
                    }}
                    institutional={institutionalHits}
                    target={chartTarget}
                    focusHarmonic={khulioMode ? khulioFocus : undefined}
                    fitRequest={fitRequest}
                    laserToken={laserToken}
                    simpleMode={!proMode} declutter={!selectedSchools.includes('volume') && !selectedSchools.includes('smc')} showDivergence={showDivergence} showCvd={showCvd} showFootprint={showFootprint} indLayers={indLayers}
                    onPaneAction={(id, action) => {
                      if (action === 'settings') { setIndLibOpen(false); openSettingsFor('indicators'); return; }
                      if (id === 'rsi') setGannCfg((c) => ({ ...c, showRsi: false }));
                      else if (id === 'macd') setGannCfg((c) => ({ ...c, showMacd: false }));
                      else if (id === 'stoch') setIndPrefs((p) => ({ ...p, stochRsi: false }));
                      else if (id === 'adx') setIndPrefs((p) => ({ ...p, adx: false }));
                      else if (id === 'cvd') setShowCvd(false);
                      else if (id === 'divergence') setShowDivergence(false);
                    }}
                    disableAstro={juliusVip} astroActive={selectedSchools.includes('gann') || selectedSchools.includes('omni')}
                    onManualPivot={handleManualPivot} onStatus={setStatus} onPrice={setLastPrice} onChartBars={handleChartBars}
                    drawingTool={drawingTool} drawingMagnet={drawingMagnet} onCancelDrawing={() => cancelDrawingTool()}
                    drawingsHiddenToken={drawingsHiddenToken} drawingsClearToken={drawingsClearToken} drawingUndoToken={drawingUndoToken}
                    drawingStyle={drawingStyle} drawingErase={drawingErase} drawingsHidden={drawingsHiddenAll}
                    drawingCancelToken={drawingCancelToken} drawingRestyleToken={drawingRestyleToken}
                    drawingDeleteSelectedToken={drawingDeleteSelectedToken} drawingHideSelectedToken={drawingHideSelectedToken}
                    drawingLockToken={drawingLockToken} drawingDuplicateToken={drawingDuplicateToken}
                    onDrawingSelect={(id, tool) => { setSelectedDrawingId(id); setSelectedDrawingTool(tool || null); setSelectedDrawingLocked(false); }}
                    onDrawingPlaced={() => setDrawingTool(null)}
                    onNetworkError={setNetworkError} retryKey={retryKey} t={t}
                 />
                  <YAxisCountdown frame={frame} />
                  <BotFloatingCard
                    demo={demo}
                    lang={lang === 'en' ? 'en' : 'ar'}
                    schoolPlan={schoolPlan}
                    currentSymbol={symbol}
                    livePrice={livePrice}
                    pricesBySymbol={demoPricesByKey}
                    onOpenFactory={openFactory}
                  />
                  {/* AI analyzer chip now lives beside VOL (left of it in RTL),
                      inside the schools row — owner layout request. */}
                  {/* Drawing: small ✏️ button top-right, in the SAME vertical column
                      as the bottom-right «الكل»/🎯 stack (right-[76px]); raised a
                      touch above the chart edge; tapping opens the tool column. */}
                  <button
                    type="button"
                    data-drawing-toggle="true"
                    aria-pressed={drawingPanelOpen || Boolean(drawingTool) || drawingErase}
                    aria-label={lang === 'en' ? 'Drawing tools' : 'أدوات الرسم'}
                    title={lang === 'en' ? 'Drawing tools' : 'أدوات الرسم'}
                    onClick={() => setDrawingPanelOpen((v) => !v)}
                    className={`absolute right-[84px] -top-1.5 z-30 flex h-8 w-8 items-center justify-center rounded-lg border text-[14px] shadow-lg backdrop-blur ${drawingPanelOpen || drawingTool ? 'border-gold bg-gold/20 text-gold' : 'border-line bg-[rgba(11,15,26,.65)] text-slate-200 hover:border-gold'}`}
                  >
                    <span aria-hidden="true">✏️</span>
                  </button>
                  {drawingPanelOpen && (
                    <div
                      data-drawing-panel="true"
                      data-drawing-column="true"
                      role="dialog"
                      aria-label={lang === 'en' ? 'Chart drawings' : 'رسومات الشارت'}
                      className="absolute right-[84px] top-11 z-30 flex max-h-[calc(100%-56px)] w-[52px] flex-col items-center gap-1 overflow-y-auto rounded-xl border border-gold/40 bg-[rgba(11,15,26,.78)] p-1.5 shadow-2xl backdrop-blur"
                    >
                      {DRAWING_GROUPS.map((g) => {
                        const last = groupLastTool[g.id] || g.tools[0];
                        const def = DRAWING_TOOLS.find((tool) => tool.id === last);
                        const on = drawingTool != null && g.tools.includes(drawingTool);
                        const label = lang === 'en' ? g.labelEn : g.labelAr;
                        return (
                          <button
                            key={g.id}
                            type="button"
                            data-drawing-group={g.id}
                            aria-pressed={on}
                            aria-label={label}
                            title={label}
                            onClick={() => {
                              setColorTool(null);
                              // A family with one tool is a direct switch, no menu.
                              if (g.tools.length === 1) {
                                setGroupLastTool((prev) => ({ ...prev, [g.id]: g.tools[0] }));
                                pickDrawingTool(g.tools[0]);
                                return;
                              }
                              setOpenDrawingGroup((prev) => (prev === g.id ? null : g.id));
                            }}
                            className={`relative flex h-10 w-10 shrink-0 flex-col items-center justify-center rounded-lg border drawing-tool-3d text-[9px] font-bold leading-none ${on ? 'border-gold bg-gold/20 text-gold' : 'border-line bg-transparent text-slate-200 hover:border-gold/60'}`}
                          >
                            <span translate="no" style={{ color: DRAWING_TOOL_COLORS[last] }} className="flex items-center justify-center leading-none">{def?.icon}</span>
                            <span className="absolute -left-0.5 -top-0.5 h-1.5 w-1.5 rounded-full bg-gold/80" aria-hidden="true" />
                          </button>
                        );
                      })}
                      <div className="my-0.5 h-px w-9 bg-line" aria-hidden="true" />
                      <button
                        type="button"
                        data-drawing-magnet="true"
                        aria-pressed={drawingMagnet}
                        aria-label={lang === 'en' ? 'Magnet' : 'المغناطيس'}
                        title={lang === 'en' ? 'Magnet' : 'المغناطيس'}
                        onClick={() => setDrawingMagnet((v) => !v)}
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border drawing-tool-3d text-[15px] ${drawingMagnet ? 'border-gold bg-gold/20 text-gold' : 'border-line bg-transparent text-slate-200 hover:border-gold/60'}`}
                      >
                        <span aria-hidden="true">🧲</span>
                      </button>
                      <button
                        type="button"
                        data-drawing-hide-all="true"
                        aria-pressed={drawingsHiddenAll}
                        aria-label={lang === 'en' ? 'Hide or show all drawings' : 'إخفاء أو إظهار كل الرسومات'}
                        title={lang === 'en' ? 'Hide/show all' : 'إخفاء/إظهار الكل'}
                        onClick={() => setDrawingsHiddenAll((v) => !v)}
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border drawing-tool-3d text-[15px] ${drawingsHiddenAll ? 'border-gold bg-gold/20 text-gold' : 'border-line bg-transparent text-slate-200 hover:border-gold/60'}`}
                      >
                        <span aria-hidden="true">{drawingsHiddenAll ? '🙈' : '👁'}</span>
                      </button>
                                            <button
                        type="button"
                        data-drawing-clear-all="true"
                        aria-pressed={confirmClearDrawings}
                        aria-label={lang === 'en' ? 'Clear all drawings' : 'مسح كل الرسومات'}
                        title={confirmClearDrawings ? (lang === 'en' ? 'Sure? Tap again' : 'متأكد؟ اضغط تاني') : (lang === 'en' ? 'Clear all' : 'مسح الكل')}
                        onClick={() => {
                          if (!confirmClearDrawings) {
                            setConfirmClearDrawings(true);
                            setStatus(lang === 'en' ? 'Clear ALL drawings? Tap again' : 'متأكد يمسح الكل؟ اضغط تاني');
                            return;
                          }
                          setDrawingsClearToken((v) => v + 1);
                          setConfirmClearDrawings(false);
                          setSelectedDrawingId(null);
                          setSelectedDrawingTool(null);
                          setStatus(lang === 'en' ? 'All drawings cleared' : 'تم مسح كل الرسومات');
                        }}
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border drawing-tool-3d text-[15px] font-bold ${confirmClearDrawings ? 'border-rose-400 bg-rose-500/30 text-rose-200' : 'border-line bg-transparent text-rose-300 hover:border-rose-400/60'}`}
                      >
                        <span aria-hidden="true">{confirmClearDrawings ? '؟' : '✕'}</span>
                      </button>
                    </div>
                  )}
                  {drawingPanelOpen && openDrawingGroup && !colorTool && (() => {
                    const g = DRAWING_GROUPS.find((x) => x.id === openDrawingGroup);
                    if (!g) return null;
                    return (
                      <div data-drawing-group-menu={g.id} className="absolute right-[148px] top-11 z-30 flex max-h-[calc(100%-56px)] w-[136px] flex-col gap-1 overflow-y-auto rounded-xl border border-gold/40 bg-[rgba(11,15,26,.94)] p-1.5 shadow-2xl backdrop-blur">
                        <div className="px-1 text-[9px] font-black text-gold">{lang === 'en' ? g.labelEn : g.labelAr}</div>
                        {g.tools.map((tid) => {
                          const tool = DRAWING_TOOLS.find((x) => x.id === tid);
                          if (!tool) return null;
                          const on = drawingTool === tid;
                          const label = lang === 'en' ? tool.labelEn : tool.labelAr;
                          return (
                            <button
                              key={tid}
                              type="button"
                              data-drawing-tool={tid}
                              aria-pressed={on}
                              aria-label={label}
                              title={label}
                              onPointerDown={() => {
                                longPressFiredRef.current = false;
                                if (longPressTimerRef.current) window.clearTimeout(longPressTimerRef.current);
                                longPressTimerRef.current = window.setTimeout(() => { longPressFiredRef.current = true; setColorTool(tid); }, 450);
                              }}
                              onPointerUp={() => { if (longPressTimerRef.current) window.clearTimeout(longPressTimerRef.current); }}
                              onPointerLeave={() => { if (longPressTimerRef.current) window.clearTimeout(longPressTimerRef.current); }}
                              onPointerCancel={() => { if (longPressTimerRef.current) window.clearTimeout(longPressTimerRef.current); }}
                              onContextMenu={(e) => e.preventDefault()}
                              onClick={() => {
                                if (longPressFiredRef.current) { longPressFiredRef.current = false; return; }
                                setGroupLastTool((prev) => ({ ...prev, [g.id]: tid }));
                                // The column stays; the flyout closes so it never
                                // covers the chart while drawing.
                                setOpenDrawingGroup(null);
                                pickDrawingTool(tid);
                              }}
                              className={`flex min-h-9 w-full items-center gap-1.5 rounded-lg border px-1.5 drawing-tool-3d text-[9px] font-bold ${on ? 'border-gold bg-gold/20 text-gold' : 'border-line bg-transparent text-slate-200 hover:border-gold/60'}`}
                            >
                              <span translate="no" style={{ color: DRAWING_TOOL_COLORS[tid] }} className="flex shrink-0 items-center justify-center leading-none">{tool.icon}</span>
                              <span className="min-w-0 truncate text-right">{label}</span>
                            </button>
                          );
                        })}
                      </div>
                    );
                  })()}
                  {drawingPanelOpen && colorTool && (
                    <div
                      data-drawing-color-panel="true"
                      data-drawing-color-tool={colorTool}
                      role="dialog"
                      aria-label={lang === 'en' ? 'Tool color' : 'لون الأداة'}
                      className="absolute right-[144px] top-11 z-30 w-44 rounded-xl border border-gold/40 bg-[rgba(11,15,26,.92)] p-2 shadow-2xl backdrop-blur"
                    >
                      <div className="mb-1 flex items-center justify-between">
                        <span className="text-[10px] font-bold text-gold">{lang === 'en' ? 'Line color' : 'لون الخط'}</span>
                        <button
                          type="button"
                          data-drawing-color-close="true"
                          aria-label={lang === 'en' ? 'Close colors' : 'إغلاق الألوان'}
                          onClick={() => setColorTool(null)}
                          className="flex h-6 w-6 items-center justify-center rounded border border-line text-[11px] text-slate-300"
                        >
                          <span aria-hidden="true">✕</span>
                        </button>
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {['#F5C042', '#FACC15', '#22d3ee', '#34d399', '#f472b6', '#e2e8f0'].map((c) => (
                          <button
                            key={c}
                            type="button"
                            data-drawing-color={c}
                            data-drawing-color-for={colorTool}
                            aria-pressed={(toolColors[colorTool] || '#F5C042') === c}
                            aria-label={c}
                            onClick={() => applyToolColor(colorTool, c)}
                            className={`h-9 w-9 rounded-lg border ${ (toolColors[colorTool] || '#F5C042') === c ? 'border-white' : 'border-line'}`}
                            style={{ backgroundColor: c }}
                          />
                        ))}
                      </div>
                    </div>
                  )}
                  {(drawingTool || drawingErase) && (
                    <div
                      data-drawing-hint="true"
                      className="absolute left-1/2 top-2 z-30 flex -translate-x-1/2 items-center gap-1.5 rounded-full border border-gold/50 bg-[rgba(11,15,26,.85)] px-3 py-1 text-[10px] font-bold text-gold shadow-lg"
                    >
                      {drawingErase
                        ? (lang === 'en' ? 'Erase: tap a drawing' : 'مسح: المس رسمة لحذفها')
                        : drawingTool === 'harmonic'
                          ? (lang === 'en' ? 'Tap point X' : 'المس نقطة X')
                          : drawingTool === 'elliott'
                            ? (lang === 'en' ? 'Tap wave origin 0' : 'المس أصل الموجة 0')
                            : drawingTool === 'position'
                              ? (lang === 'en' ? 'Tap entry, then stop (down=buy · up=sell)' : 'المس الدخول ثم الوقف (لتحت=شراء · لفوق=بيع)')
                              : (drawingTool === 'hline' || drawingTool === 'vline'
                                ? (lang === 'en' ? 'Tap the chart to place' : 'المس الشارت للرسم')
                                : (lang === 'en' ? 'Tap the first point' : 'المس النقطة الأولى'))}
                      <button
                        type="button"
                        data-drawing-hint-cancel="true"
                        aria-label={lang === 'en' ? 'Cancel drawing' : 'إلغاء الرسم'}
                        onClick={() => cancelDrawingTool()}
                        className="grid h-5 w-5 place-items-center rounded-full border border-rose-400/70 text-[9px] leading-none text-rose-300"
                      >
                        ✕
                      </button>
                    </div>
                  )}
                  {(selectedDrawingId || drawingPanelOpen) && (
                    <div data-drawing-selected-actions="true" style={{ left: actionsPos.left, top: actionsPos.top }} className="fixed z-[60] flex max-w-[calc(100vw-16px)] flex-wrap gap-1">
                      <button
                        type="button"
                        data-drawing-move-selected="true"
                        aria-label={lang === 'en' ? 'Move drawing point: tap a point' : 'تحريك الرسمة: المس أي نقطة'}
                        title={lang === 'en' ? 'Drag to move this bar · tap a drawing point to move it' : 'اسحب لنقل الشريط · والمس نقطة الرسمة لنقلها'}
                        onPointerDown={onActionsDragStart}
                        onPointerMove={onActionsDragMove}
                        onPointerUp={onActionsDragEnd}
                        onPointerCancel={onActionsDragEnd}
                        onClick={() => setInsight(selectedDrawingLocked ? (lang === 'en' ? '🔒 Locked — unlock first' : '🔒 مقفلة — فك القفل أولًا') : (lang === 'en' ? '✥ Drag me to move the bar · tap any point of the drawing to move it' : '✥ اسحبني لنقل الشريط · والمس أي نقطة من الرسمة لنقلها'))}
                        className="flex h-9 w-9 touch-none items-center justify-center rounded-lg border border-gold/60 bg-[rgba(11,15,26,.85)] text-[15px] text-gold"
                      >
                        <span aria-hidden="true">✥</span>
                      </button>
                      <button
                        type="button"
                        data-drawing-undo-selected="true"
                        aria-label={lang === 'en' ? 'Undo last drawing change' : 'تراجع عن آخر تعديل للرسمة'}
                        title={lang === 'en' ? 'Undo' : 'تراجع'}
                        onClick={() => setDrawingUndoToken((v) => v + 1)}
                        className="flex h-9 w-9 items-center justify-center rounded-lg border border-gold/60 bg-[rgba(11,15,26,.85)] text-[15px] text-gold"
                      >
                        <span aria-hidden="true">↩</span>
                      </button>
                      {!selectedDrawingId && (
                        <span className="flex h-9 items-center rounded-lg border border-line bg-[rgba(11,15,26,.85)] px-2 text-[9px] font-bold text-slate-400">
                          {lang === 'en' ? 'Tap a drawing to edit' : 'المس رسمة لتعديلها'}
                        </span>
                      )}
                      {selectedDrawingId && (<>
                      <button
                        type="button"
                        data-drawing-lock-selected="true"
                        aria-pressed={selectedDrawingLocked}
                        aria-label={lang === 'en' ? 'Lock/unlock selected drawing' : 'قفل/فك قفل الرسمة المحددة'}
                        title={lang === 'en' ? 'Lock' : 'قفل'}
                        onClick={() => { setDrawingLockToken((v) => v + 1); setSelectedDrawingLocked((v) => !v); }}
                        className={`flex h-9 w-9 items-center justify-center rounded-lg border bg-[rgba(11,15,26,.85)] text-[15px] ${selectedDrawingLocked ? 'border-gold bg-gold/25 text-gold' : 'border-gold/60 text-gold'}`}
                      >
                        <span aria-hidden="true">{selectedDrawingLocked ? '🔒' : '🔓'}</span>
                      </button>
                      <button
                        type="button"
                        data-drawing-color-selected="true"
                        aria-label={lang === 'en' ? 'Cycle drawing color' : 'تغيير لون الرسمة'}
                        title={lang === 'en' ? 'Color' : 'اللون'}
                        onClick={() => {
                          const palette = ['#F5C042', '#22D3EE', '#34D399', '#FB7185', '#A78BFA', '#E2E8F0'];
                          const idx = Math.max(0, palette.indexOf(drawingStyle.color));
                          setDrawingStyle((prev) => ({ ...prev, color: palette[(idx + 1) % palette.length] }));
                          setDrawingRestyleToken((v) => v + 1);
                        }}
                        className="flex h-9 w-9 items-center justify-center rounded-lg border border-gold/60 bg-[rgba(11,15,26,.85)] text-[15px] text-gold"
                      >
                        <span aria-hidden="true">🎨</span>
                      </button>
                      <button
                        type="button"
                        data-drawing-width-selected="true"
                        aria-label={lang === 'en' ? 'Cycle line width' : 'تغيير سُمك الخط'}
                        title={lang === 'en' ? 'Width' : 'السُمك'}
                        onClick={() => {
                          setDrawingStyle((prev) => ({ ...prev, width: prev.width >= 3 ? 1 : prev.width + 1 }));
                          setDrawingRestyleToken((v) => v + 1);
                        }}
                        className="flex h-9 min-w-9 items-center justify-center rounded-lg border border-gold/60 bg-[rgba(11,15,26,.85)] px-1 text-[10px] font-bold text-gold"
                      >
                        <span translate="no">{drawingStyle.width}px</span>
                      </button>
                      <button
                        type="button"
                        data-drawing-dash-selected="true"
                        aria-pressed={Boolean(drawingStyle.dash)}
                        aria-label={lang === 'en' ? 'Toggle dashed line style' : 'نمط الخط المتقطع'}
                        title={lang === 'en' ? 'Dashed' : 'متقطع'}
                        onClick={() => {
                          setDrawingStyle((prev) => ({ ...prev, dash: !prev.dash }));
                          setDrawingRestyleToken((v) => v + 1);
                        }}
                        className={`flex h-9 w-9 items-center justify-center rounded-lg border bg-[rgba(11,15,26,.85)] text-[15px] ${drawingStyle.dash ? 'border-gold bg-gold/25 text-gold' : 'border-gold/60 text-gold'}`}
                      >
                        <span aria-hidden="true">┅</span>
                      </button>
                      <button
                        type="button"
                        data-drawing-duplicate-selected="true"
                        aria-label={lang === 'en' ? 'Duplicate selected drawing' : 'نسخ الرسمة المحددة'}
                        title={lang === 'en' ? 'Duplicate' : 'نسخ'}
                        onClick={() => setDrawingDuplicateToken((v) => v + 1)}
                        className="flex h-9 w-9 items-center justify-center rounded-lg border border-gold/60 bg-[rgba(11,15,26,.85)] text-[15px] text-gold"
                      >
                        <span aria-hidden="true">⧉</span>
                      </button>
                      <button
                        type="button"
                        data-drawing-delete-selected="true"
                        aria-label={lang === 'en' ? 'Delete selected drawing' : 'حذف الرسمة المحددة'}
                        title={lang === 'en' ? 'Delete' : 'حذف'}
                        onClick={() => { setDrawingDeleteSelectedToken((v) => v + 1); setSelectedDrawingId(null); }}
                        className="flex h-9 w-9 items-center justify-center rounded-lg border border-rose-400/70 bg-[rgba(11,15,26,.85)] text-[15px] text-rose-300"
                      >
                        <span aria-hidden="true">🗑</span>
                      </button>
                      <button
                        type="button"
                        data-drawing-hide-selected="true"
                        aria-label={lang === 'en' ? 'Hide selected drawing' : 'إخفاء الرسمة المحددة'}
                        title={lang === 'en' ? 'Hide' : 'إخفاء'}
                        onClick={() => { setDrawingHideSelectedToken((v) => v + 1); setSelectedDrawingId(null); }}
                        className="flex h-9 w-9 items-center justify-center rounded-lg border border-gold/60 bg-[rgba(11,15,26,.85)] text-[15px] text-gold"
                      >
                        <span aria-hidden="true">👁</span>
                      </button>
                      </>)}
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between border-t border-line px-4 py-2 text-[10px] text-slate-500" dir="ltr">
                  <span translate="no">{networkError ? status : ''}</span>
                  <span className="flex items-center gap-2">
                    {networkError && (
                      <button onClick={retry} className="min-h-9 rounded-lg border border-gold/60 bg-gold/10 px-3 text-gold">
                        ⟳ {t('chart.retry')}
                      </button>
                    )}
                    <span data-chart-source-word="true" className="hidden" aria-hidden="true">Binance</span>
                  </span>
                </div>
              </section>
            </main>
          </>
        )}
        bottom={(
          <>
            <div className="px-1 pb-1 md:px-3" data-school-performance-dock="true">
              <div ref={dockRef} className="mobile-home-frame" data-mobile-frame="true">
                {dockTab !== 'none' && (
                  <div className="sheet-close-bar">
                    <button
                      type="button"
                      data-sheet-close="true"
                      aria-label={lang === 'en' ? 'Close panel' : 'إغلاق اللوحة'}
                      onClick={() => setDockTab('none')}
                      className="sheet-close-btn"
                    >
                      ✕
                    </button>
                  </div>
                )}
                <div className={dockTab === 'strategies' ? 'block' : 'hidden md:block'}>
                  <StrategyControls
                    active={activeControls}
                    onToggle={toggleControl}
                    onSettings={openSettingsFromHub}
                   onAutoDraw={runAi}
                    t={t}
                 />
                </div>

                {/* Merged trades live ONLY behind the deck merged button (owner:
                    strategies sheet = school buttons only, no combined card). */}
                <div className={dockTab === 'merged' ? 'block' : 'hidden md:block'}>
<div data-combined-trades="true" className="mt-2">
                    <TradePlanPanel
                      plans={schoolAudit.members.length ? schoolAudit.members : schoolAudit.plans}
                      fused={schoolAudit.result}
                      symbol={symbol}
                      frame={frame}
                      lang={lang === 'en' ? 'en' : 'ar'}
                      livePrice={livePrice}
                      onJump={onJumpSchoolSetup}
                   />
                  </div>
                </div>

                <div className={dockTab === 'analysis' ? 'block' : 'hidden md:block'}>
                  <div className="rounded-xl border border-line bg-card/60 p-2.5 pe-11 text-[10px] leading-5 text-slate-300" data-frame-analysis="true">
                    <div className="mb-1 flex items-center justify-between">
                      <strong className="text-[11px] text-gold">{t('nav.analysis')}</strong>
                      <span translate="no">TOP {analysisPlan?.futureSetup ? `${analysisPlan.winRate}%` : '—'}</span>
                    </div>
                    {analysisPlan?.futureSetup ? (
                      <p>
                        <span translate="no">{symbol.toUpperCase()} · {frame} · {analysisPlan.futureSetup.direction.toUpperCase()}</span>
                        {' '}· TP1 <b className="text-emerald-300" translate="no">{fmtBriefPrice(analysisPlan.futureSetup.tp1)}</b>
                        {' '}· {lang === 'en' ? 'from' : 'من'} {analysisPlan.futureSetup.pattern}
                      </p>
                    ) : (
                      <p className="text-slate-500">{lang === 'en' ? 'No live setup on this chart right now — run a scan to anchor one to the live price.' : 'لا إعداد حي على الشارت الآن — شغّل تحليل AI لتثبيت إعداد على السعر الحي.'}</p>
                    )}
                    <div className="mt-2 flex gap-1.5">
                      <button type="button" onClick={openAi} className="min-h-9 flex-1 rounded-lg border border-gold/50 bg-gold/10 px-2 py-1.5 text-[10px] font-bold text-gold">
                        {lang === 'en' ? 'Full AI analysis' : 'تحليل AI الكامل'}
                      </button>
                    </div>
                  </div>
                  {factoryPanel}
                </div>

                <div className={dockTab === 'lists' ? 'block' : 'hidden md:block'}>
                  <div className="grid grid-cols-3 gap-2" dir="ltr" data-frame-watchlist="true">
                    {Object.entries(meta)
                      .filter(([key, m]) => ['btc', 'eth', 'sol', 'bnb', 'xrp', 'ada', 'avax', 'link', 'dot', 'gold', 'silver', 'us500', 'nas100'].includes(key) && (!islamicMode || m?.tradableSpot !== false))
                      .map(([key, m]) => (
                        <button
                          key={key}
                          type="button"
                          data-frame-watchlist-symbol={key}
                          onClick={() => { selectSymbol(key); setDockTab('none'); }}
                          className={`min-h-9 rounded-lg border px-2 py-2 text-left ${key === symbol ? 'border-gold bg-gold/10' : 'border-line bg-card'}`}
                        >
                          <div className="text-[11px] font-bold text-slate-100">{m.code}</div>
                          <div className="text-[9px] text-slate-500">{(tickers[m.code] ?? (key === 'gold' ? tickers.PAXGUSDT : undefined) ?? m.last).toLocaleString('en-US', { maximumFractionDigits: m.last < 10 ? 4 : 2 })}</div>
                        </button>
                      ))}
                  </div>
                </div>
              </div>
            </div>
            <div className="hidden md:block">
            <StrategyDock
              layers={layers}
              onToggle={toggleLayer}
              onOpenSettings={openChartSettings}
              onOpenAnalysis={openAi}
              onToggleWatchlist={() => setWatchlistOpen((v) => !v)}
              
              onAutoScan={runAutoScanPro}
              onOpenAi={openAi}
              t={t}
              lang={lang}
           />
            </div>
          </>
        )}
     />

      {indLibOpen && (
        <div
          className="fixed right-2 top-[92px] z-[66] w-[min(340px,calc(100%-16px))]"
          data-indicators-library="true"
        >
          <div className="rounded-xl border border-gold/40 bg-[rgba(11,15,26,.58)] p-2.5 shadow-2xl backdrop-blur-xl">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-[12px] font-black text-gold">{lang === 'en' ? 'Indicators' : 'المؤشرات'}</span>
              <button type="button" data-ind-lib-close="true" aria-label={lang === 'en' ? 'Close' : 'إغلاق'} onClick={() => setIndLibOpen(false)} className="flex h-7 w-7 items-center justify-center rounded-lg border border-line text-slate-300">✕</button>
            </div>
            <input
              type="text"
              value={indQuery}
              onChange={(e) => setIndQuery(e.target.value)}
              placeholder={lang === 'en' ? 'Search indicators…' : 'ابحث عن مؤشر…'}
              data-ind-search="true"
              className="mb-2 min-h-9 w-full rounded-lg border border-line bg-ink/60 px-2 text-[11px] text-slate-100"
            />
            <div className="max-h-[28dvh] overflow-y-auto">
              {(() => {
                const q = indQuery.trim().toLowerCase();
                const matchDef = (d: (typeof INDICATOR_DEFS)[number]) => !q || d.nameAr.toLowerCase().includes(q) || d.nameEn.toLowerCase().includes(q) || d.id.toLowerCase().includes(q);
                const favs = INDICATOR_DEFS.filter((d) => indFavs.includes(d.id) && matchDef(d));
                const rest = INDICATOR_DEFS.filter((d) => !indFavs.includes(d.id) && matchDef(d));
                const renderRow = (d: (typeof INDICATOR_DEFS)[number]) => {
                  const on = d.id === 'macd' ? gannCfg.showMacd
                    : d.id === 'rsi' ? gannCfg.showRsi
                    : d.supported ? !!(indPrefs as unknown as Record<string, boolean>)[d.id]
                    : false;
                  const toggleInd = () => {
                    if (!d.supported) return;
                    if (d.id === 'macd') setGannCfg((c) => ({ ...c, showMacd: !c.showMacd }));
                    else if (d.id === 'rsi') setGannCfg((c) => ({ ...c, showRsi: !c.showRsi }));
                    else setIndPrefs((p) => ({ ...p, [d.id]: !(p as unknown as Record<string, boolean>)[d.id] } as IndicatorPrefs));
                  };
                  return (
                    <div key={d.id} data-ind-row={d.id} className="flex items-center gap-1.5 rounded-lg px-1.5 py-1 hover:bg-white/5">
                      <button
                        type="button"
                        data-ind-fav={d.id}
                        aria-pressed={indFavs.includes(d.id)}
                        aria-label={lang === 'en' ? 'Favorite' : 'مفضلة'}
                        onClick={() => setIndFavs((prev) => (prev.includes(d.id) ? prev.filter((x) => x !== d.id) : [d.id, ...prev]))}
                        className={`flex h-7 w-7 shrink-0 items-center justify-center text-[13px] ${indFavs.includes(d.id) ? 'text-amber-300' : 'text-slate-600'}`}
                      >
                        ★
                      </button>
                      <span className={`min-w-0 flex-1 truncate text-[11px] font-bold ${d.supported ? 'text-slate-100' : 'text-slate-500'}`}>
                        {d.nameAr}
                        <span className="mx-1 text-slate-500">·</span>
                        <span dir="ltr" className="text-[9px] font-semibold text-slate-400">{d.nameEn}</span>
                        {!d.supported && <span className="ml-1 text-[8px] text-slate-500">{lang === 'en' ? 'Soon' : 'قريبًا'}</span>}
                      </span>
                      {d.hasSettings && (
                        <button
                          type="button"
                          data-ind-gear={d.id}
                          aria-label={`${lang === 'en' ? d.nameEn : d.nameAr} ⚙`}
                          onClick={() => { setIndLibOpen(false); openSettingsFor('indicators'); }}
                          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-line text-[11px] text-slate-300"
                        >
                          ⚙
                        </button>
                      )}
                      <button
                        type="button"
                        role="switch"
                        aria-checked={on}
                        data-ind-toggle={d.id}
                        disabled={!d.supported}
                        aria-label={lang === 'en' ? d.nameEn : d.nameAr}
                        onClick={toggleInd}
                        className={`relative h-6 w-11 shrink-0 rounded-full border transition ${on ? 'border-emerald-300 bg-emerald-500/70' : 'border-line bg-slate-700/70'} ${d.supported ? '' : 'opacity-40'}`}
                      >
                        <span className={`absolute top-1/2 h-4 w-4 -translate-y-1/2 rounded-full bg-white transition-all ${on ? 'end-1' : 'start-1'}`} />
                      </button>
                    </div>
                  );
                };
                return (
                  <>
                    {favs.length > 0 && <div className="mb-1 mt-1 text-[9px] font-bold text-amber-300">★ {lang === 'en' ? 'Favorites' : 'المفضلة'}</div>}
                    {favs.map(renderRow)}
                    {rest.length > 0 && favs.length > 0 && <div className="mb-1 mt-2 text-[9px] font-bold text-slate-400">{lang === 'en' ? 'All indicators' : 'كل المؤشرات'}</div>}
                    {rest.map(renderRow)}
                    {!favs.length && !rest.length && <p className="py-2 text-[10px] text-slate-500">{lang === 'en' ? 'No matches.' : 'لا نتائج مطابقة.'}</p>}
                  </>
                );
              })()}
            </div>
          </div>
        </div>
      )}
      {selectedDemo && (
        <div
          className="fixed inset-x-2 bottom-[calc(var(--bottom-dock-height,148px)+8px)] z-[65] md:left-auto md:right-4 md:w-[380px]"
          data-demo-order-sheet="true"
        >
          <div className="relative rounded-2xl border border-gold/40 bg-[rgba(11,15,26,.5)] p-3 shadow-2xl">
            <button
              type="button"
              aria-label={lang === 'en' ? 'Close order details' : 'إغلاق تفاصيل الصفقة'}
              onClick={() => setSelectedDemoId(null)}
              className="absolute end-2 top-2 grid h-8 w-8 place-items-center rounded-full border border-gold/50 bg-panel text-gold"
            >
              ✕
            </button>
            <div className="text-center text-[10px] tracking-widest text-slate-500" translate="no">#{selectedDemo.id.slice(-6).toUpperCase()}</div>
            <div className="mt-1 flex items-center justify-between gap-2">
              <span className="text-[12px] font-black text-slate-100" translate="no">
                {selectedDemo.symbol.toUpperCase()} <span className="rounded bg-slate-700/60 px-1 text-[8px]">TP</span> <span className="rounded bg-slate-700/60 px-1 text-[8px]">SL</span>
              </span>
              {(() => {
                // Floating P/L is only honest at the live price of the order's OWN symbol.
                const ownPrice = demoPriceForOrder(selectedDemo, symbol, livePrice, demoPricesByKey);
                const known = ownPrice > 0;
                const pnl = known ? demoOrderPnl(selectedDemo, ownPrice) : 0;
                return (
                  <b className={!known ? 'text-slate-400' : pnl >= 0 ? 'text-emerald-300' : 'text-rose-300'} translate="no">
                    {known ? `${pnl >= 0 ? '+' : ''}${pnl.toFixed(2)} USD` : '— (رمز آخر)'}
                  </b>
                );
              })()}
            </div>
            <p className="mt-0.5 text-[10px]" translate="no">
              <span className={selectedDemo.side === 'buy' ? 'text-emerald-300' : 'text-rose-300'}>{selectedDemo.side === 'buy' ? 'Buy' : 'Sell'} {selectedDemo.sizeMode === 'mult' ? `×${selectedDemo.sizeValue}` : `${selectedDemo.lot} lot`}</span>
              <span className="text-slate-400"> at {fmtBriefPrice(selectedDemo.entry)}</span>
              <span className="float-end text-slate-400">{fmtBriefPrice(demoPriceForOrder(selectedDemo, symbol, livePrice, demoPricesByKey) || livePrice)}</span>
            </p>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <button
                type="button"
                data-demo-order-edit="true"
                onClick={() => { setEditSl(selectedDemo.sl); setEditTp(selectedDemo.tp1); setEditTrailing(Boolean(selectedDemo.trailing)); setDemoEditOpen(true); }}
                className="min-h-11 rounded-xl border border-line bg-panel px-3 text-[11px] font-bold text-slate-200"
              >
                {lang === 'en' ? 'Edit' : 'تعديل'}
              </button>
              <button
                type="button"
                data-demo-order-close="true"
                onClick={() => { demo.closeOrder(selectedDemo.id); setSelectedDemoId(null); }}
                className="min-h-11 rounded-xl border border-rose-400/50 bg-rose-500/15 px-3 text-[11px] font-bold text-rose-200"
              >
                {lang === 'en' ? 'Close order' : 'إغلاق الصفقة'}
              </button>
            </div>
          </div>
        </div>
      )}

      {selectedDemo && demoEditOpen && (
        <div
          className="fixed inset-x-2 bottom-[calc(var(--bottom-dock-height,148px)+8px)] z-[80] max-h-[62dvh] overflow-y-auto md:left-auto md:right-4 md:w-[380px]"
          data-demo-modify-sheet="true"
        >
          <div className="relative rounded-2xl border border-gold/40 bg-[rgba(11,15,26,.5)] p-3 shadow-2xl">
            <button
              type="button"
              aria-label={lang === 'en' ? 'Close modify' : 'إغلاق التعديل'}
              onClick={() => setDemoEditOpen(false)}
              className="absolute end-2 top-2 grid h-8 w-8 place-items-center rounded-full border border-gold/50 bg-panel text-gold"
            >
              ✕
            </button>
            <h3 className="mb-2 text-[12px] font-black text-gold">{lang === 'en' ? 'Modify order' : 'تعديل الصفقة'}</h3>
            <div className="mb-2">
              <div className="mb-1 flex items-center justify-between">
                <span className="text-[11px] font-bold text-slate-200">{lang === 'en' ? 'Stop Loss' : 'وقف الخسارة'}</span>
                <label className="flex items-center gap-1.5 text-[9px] text-slate-400">
                  <input type="checkbox" checked={editTrailing} onChange={(e) => setEditTrailing(e.target.checked)} className="h-4 w-4 accent-amber-400" />
                  Trailing
                </label>
              </div>
              <div className="flex items-stretch gap-1" dir="ltr">
                <button type="button" aria-label="SL minus" onClick={() => setEditSl((v) => Math.max(unit, v - unit))} className="min-h-11 w-11 rounded-lg border border-line bg-panel text-slate-200">−</button>
                <input type="number" step={unit} value={editSl || ''} onChange={(e) => setEditSl(Number(e.target.value))} className="min-h-11 min-w-0 flex-1 rounded-lg border border-line bg-ink/60 px-2 text-center text-[12px] text-orange-200" translate="no" data-demo-edit-sl="true" />
                <button type="button" aria-label="SL plus" onClick={() => setEditSl((v) => v + unit)} className="min-h-11 w-11 rounded-lg border border-line bg-panel text-slate-200">+</button>
              </div>
              <p className="mt-0.5 text-[9px] text-orange-300/80" translate="no">{demoOrderPnl(selectedDemo, editSl).toFixed(2)} USD · {demo.equity > 0 ? (demoOrderPnl(selectedDemo, editSl) / demo.equity * 100).toFixed(2) : '0'}%</p>
            </div>
            <div className="mb-3">
              <div className="mb-1 text-[11px] font-bold text-slate-200">{lang === 'en' ? 'Take Profit' : 'جني الربح'}</div>
              <div className="flex items-stretch gap-1" dir="ltr">
                <button type="button" aria-label="TP minus" onClick={() => setEditTp((v) => Math.max(unit, v - unit))} className="min-h-11 w-11 rounded-lg border border-line bg-panel text-slate-200">−</button>
                <input type="number" step={unit} value={editTp || ''} onChange={(e) => setEditTp(Number(e.target.value))} className="min-h-11 min-w-0 flex-1 rounded-lg border border-line bg-ink/60 px-2 text-center text-[12px] text-emerald-200" translate="no" data-demo-edit-tp="true" />
                <button type="button" aria-label="TP plus" onClick={() => setEditTp((v) => v + unit)} className="min-h-11 w-11 rounded-lg border border-line bg-panel text-slate-200">+</button>
              </div>
              <p className="mt-0.5 text-[9px] text-emerald-300/80" translate="no">{demoOrderPnl(selectedDemo, editTp).toFixed(2)} USD · {demo.equity > 0 ? (demoOrderPnl(selectedDemo, editTp) / demo.equity * 100).toFixed(2) : '0'}%</p>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button type="button" onClick={() => setDemoEditOpen(false)} className="min-h-11 rounded-xl border border-line bg-panel px-3 text-[11px] font-bold text-slate-300">
                {lang === 'en' ? 'Cancel' : 'إلغاء'}
              </button>
              <button
                type="button"
                data-demo-edit-confirm="true"
                onClick={() => {
                  if (demo.modifyOrder(selectedDemo.id, { sl: editSl, tp1: editTp, trailing: editTrailing })) {
                    markJournalOverridden(selectedDemo.id, { sl: editSl, tp1: editTp });
                    setDemoEditOpen(false);
                  }
                }}
                className="min-h-11 rounded-xl bg-amber-400 px-3 text-[11px] font-black text-ink"
              >
                ✓ {lang === 'en' ? 'Confirm' : 'تأكيد'}
              </button>
            </div>
          </div>
        </div>
      )}

      {demoManageOpen && (
        <div
          className="fixed inset-x-2 bottom-[calc(var(--bottom-dock-height,148px)+8px)] z-[70] max-h-[54dvh] overflow-y-auto md:left-auto md:right-4 md:w-[380px]"
          data-demo-manage-window="true"
        >
          <div className="relative rounded-2xl border border-gold/40 bg-[rgba(11,15,26,.5)] p-2 shadow-2xl">
            <button
              type="button"
              data-demo-manage-close="true"
              aria-label={lang === 'en' ? 'Close demo account' : 'إغلاق الحساب التجريبي'}
              onClick={() => setDemoManageOpen(false)}
              className="absolute end-2 top-2 z-10 grid h-8 w-8 place-items-center rounded-full border border-gold/50 bg-panel text-gold"
            >
              ✕
            </button>
            <DemoManagePanel
              demo={demo}
              symbol={symbol}
              livePrice={livePrice}
              pricesBySymbol={demoPricesByKey}
              lang={lang === 'en' ? 'en' : 'ar'}
              signal={schoolPlan?.futureSetup ? {
                entry: schoolPlan.futureSetup.entry,
                sl: schoolPlan.futureSetup.sl,
                tp1: schoolPlan.futureSetup.tp1,
                direction: schoolPlan.futureSetup.direction,
              } : null}
           />
          </div>
        </div>
      )}


      {activeTab === 'chart' && (() => {
        const deck = (
          <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40" data-mobile-deck="true" data-wheel-dock="true" dir="ltr">
            <div className="mobile-deck-square pointer-events-auto mx-2 mb-1 rounded-2xl border border-gold/35 bg-panel/95 p-2 shadow-2xl backdrop-blur">
              <div className="flex items-center gap-2">
                <WheelPicker symbol={symbol} frame={frame} meta={meta} onSymbol={setSymbol} onFrame={setFrame} />
                <div className="flex flex-1 flex-col items-center justify-center gap-1" data-deck-orb-slot="true">
                  <div className="h-[54px] w-[62px]" />
                  <div className="flex w-full max-w-[150px] gap-1.5" data-deck-demo-actions="true">
                    <button
                      type="button"
                      data-deck-sell="true"
                      onClick={() => placeDemo('sell')}
                      className="flex min-h-[52px] flex-1 flex-col items-center justify-center rounded-xl border border-rose-400/60 bg-rose-500/15 px-1 text-rose-200"
                    >
                      <span className="text-[10px] font-black leading-none">{lang === 'en' ? 'Sell' : 'بيع'}</span>
                      <span className="text-[9px] font-bold leading-tight" translate="no">{fmtBriefPrice(demoSellPrice)}</span>
                    </button>
                    <button
                      type="button"
                      data-deck-buy="true"
                      onClick={() => placeDemo('buy')}
                      className="flex min-h-[52px] flex-1 flex-col items-center justify-center rounded-xl border border-emerald-400/60 bg-emerald-500/15 px-1 text-emerald-200"
                    >
                      <span className="text-[10px] font-black leading-none">{lang === 'en' ? 'Buy' : 'شراء'}</span>
                      <span className="text-[9px] font-bold leading-tight" translate="no">{fmtBriefPrice(demoBuyPrice)}</span>
                    </button>
                  </div>
                </div>
                <div className="relative h-[120px] w-[120px] shrink-0" data-deck-circle="buttons" data-deck-buttons="true">
                  <div className="absolute inset-0 rounded-full border border-gold/30" aria-hidden="true" />
                  {([
                    ['merged', '⧉', lang === 'en' ? 'Merged trades' : 'المجمعة', -90],
                    ['trade', '▥', t('nav.chart'), -18],
                    ['strategies', '⚙', t('nav.strategies'), 54],
                    ['analysis', '✦', t('nav.analysis'), 126],
                    ['lists', '★', t('nav.watchlists'), 198],
                  ] as const).map(([id, icon, label, angle]) => {
                    const rad = (angle * Math.PI) / 180;
                    const active = id === 'trade' ? dockTab === 'none' : id === 'merged' ? dockTab === 'merged' : id === dockTab;
                    return (
                      <button
                        key={id}
                        type="button"
                        data-deck-btn={id}
                        aria-pressed={active}
                        aria-label={label}
                        title={label}
                        onClick={() => {
                          if (id === 'merged') {
                            if (dockTab === 'merged') setDockTab('none');
                            else setDockTab('merged');
                            window.setTimeout(() => {
                              document.querySelector('[data-combined-trades="true"]')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                            }, 80);
                          }
                          else if (id === 'trade') {
                            setDockTab('none');
                            setActiveTab('chart');
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          } else if (id === 'strategies') {
                            if (dockTab === 'strategies') setDockTab('none');
                            else navigate('strategies');
                          }
                          else if (id === 'analysis') navigate('analysis');
                          else navigate('watchlists');
                        }}
                        className={`absolute flex h-10 w-10 items-center justify-center rounded-full border text-[13px] font-bold backdrop-blur ${active ? 'border-gold bg-gold/20 text-gold shadow-[0_0_12px_rgba(255,179,0,.35)]' : 'border-line bg-panel/90 text-slate-300'}`}
                        style={{
                          left: `calc(50% + ${Math.cos(rad) * 46}px)`,
                          top: `calc(50% + ${Math.sin(rad) * 46}px)`,
                          transform: 'translate(-50%, -50%)',
                        }}
                      >
                        <span aria-hidden="true">{icon}</span>
                      </button>
                    );
                  })}
                  {/* Center: the animated homepage FingerprintLogo = Home. */}
                  <button
                    type="button"
                    data-deck-center="true"
                    data-home-link="true"
                    data-deck-btn="home"
                    aria-label={lang === 'en' ? 'Home' : 'الرئيسية'}
                    title={lang === 'en' ? 'Home' : 'الرئيسية'}
                    onClick={() => {
                      setAiOpen(false);
                      setModal(null);
                      setDockTab('none');
                      window.scrollTo(0, 0);
                      window.location.assign('/app-next/?from=chart');
                    }}
                    className="absolute left-1/2 top-1/2 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-gold/50 bg-panel/95 text-gold shadow-[0_0_14px_rgba(255,179,0,.25)]"
                  >
                    <FingerprintLogo size={38} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
        return typeof document === 'undefined' ? deck : createPortal(deck, document.body);
      })()}

      <GplDrawer open={modal === 'gpl'} onClose={closeModal} onBack={settingsFromHub ? settingsBack : undefined} cfg={cfg} unit={unit} onChange={setCfg} t={t}
        focus={focus?.modal === 'gpl' ? { section: focus.section, seq: focus.seq } : undefined} />
      <SmcSettingsDrawer open={modal === 'smc'} onClose={closeModal} onBack={settingsFromHub ? settingsBack : undefined} cfg={smcCfg} onChange={setSmcCfg} t={t} onlySections={smcOnlySections} onlyTitle={smcOnlyTitle || undefined}
        focus={focus?.modal === 'smc' ? { section: focus.section, seq: focus.seq } : undefined} />
      <IndicatorsDrawer open={modal === 'indicators'} onClose={closeModal} cfg={gannCfg} onChange={setGannCfg} t={t} />
      <GannSettingsDrawer open={modal === 'gann'} onClose={closeModal} onBack={settingsFromHub ? settingsBack : undefined} cfg={gannCfg} pivot={pivot} section={gannSection} onChange={setGannCfg} onAddPivot={beginGannPicker} onAutoAnchor={autoAnchor} t={t}
        focus={focus?.modal === 'gann' ? { section: focus.section, seq: focus.seq } : undefined}
        gplOn={layers.gpl && cfg.showPlanetLines} onToggleGpl={() => toggleControl('gplLines')} onOpenGpl={() => openSettingsFor('gplLines')} />
      <OrderFlowSettingsDrawer
        open={modal === 'flow'} onClose={closeModal} onBack={settingsFromHub ? settingsBack : undefined}
        section={flowSection} onSection={setFlowSection}
        cfg={orderFlow} onChange={setOrderFlow} t={t}
        focus={focus?.modal === 'flow' ? { section: focus.section, seq: focus.seq } : undefined}
     />
      <AdvancedSettingsDrawer
        open={modal === 'advanced'}
        onClose={closeModal}
        onBack={settingsFromHub ? settingsBack : undefined}
        cfg={advanced}
        onChange={setAdvanced}
        onRescan={() => { retry(); openAi(); }}
        onlySection={advOnlySection}
        focus={focus?.modal === 'advanced' ? { section: focus.section, seq: focus.seq } : undefined}
        t={t}
     />
      <InstitutionalSettingsDrawer
        open={modal === 'institutional'}
        onClose={closeModal}
        onBack={settingsFromHub ? settingsBack : undefined}
        cfg={institutional}
        onChange={setInstitutional}
        onRescan={runAutoScanPro}
        signals={institutionalHits}
        focus={focus?.modal === 'institutional' ? { section: focus.section, seq: focus.seq } : undefined}
        t={t}
     />
      <AiAnalysisDrawer
        open={aiOpen || modal === 'ai'}
        onClose={() => { setAiOpen(false); setModal(null); setSettingsFromHub(false); }}
        onBack={settingsFromHub ? settingsBack : undefined}
        setups={mergedSetups}
        historyMeta={historyLoading
          ? { loading: true, count: 0, firstTs: 0, lastTs: 0, bars: 0, sampled: false }
          : historyArchive
            ? { loading: false, count: historyArchive.setups.length, firstTs: historyArchive.firstTs, lastTs: historyArchive.lastTs, bars: historyArchive.bars, sampled: historyArchive.sampled }
            : null}
        frameStats={schoolPlan && schoolPlan.symbol === symbol ? (schoolAudit.members?.length ? schoolAudit.members : [schoolPlan]).flatMap((m) => (m.byFrame ?? []).map((fs) => ({ ...fs, school: m.school, schoolLabel: m.label }))) : []}
        chartSetup={chartSetupAi}
        livePrice={livePrice}
        livePrices={tickers}
        currentSymbolKey={symbol}
        config={advanced.ai}
        onConfig={(config) => setAdvanced((c) => ({ ...c, ai: config }))}
        onRescan={retry}
        market={market}
        scan={effectiveAutoScan}
        onJump={onJumpSetup}
        factorySlot={factoryPanel}
        status={aiData.status}
        focus={focus?.modal === 'ai' ? { section: focus.section, seq: focus.seq } : undefined}
        t={t}
     />
      {harmonicPerfOpen && (
        <HarmonicPerformancePanel
          onClose={() => setHarmonicPerfOpen(false)}
          lang={lang === 'en' ? 'en' : 'ar'}
          schools={(schoolAudit.members?.length ? schoolAudit.members : (schoolPlan ? [schoolPlan] : [])).map((m) => ({
            school: m.school, label: m.label, totalSetups: m.totalSetups, winRate: m.winRate,
            avgRr: m.avgRr, expectancy: m.expectancy, profitFactor: m.profitFactor, medianMfeR: m.medianMfeR,
          }))}
        />
      )}
      {bubbleOpen && (
        <BubbleConditionsCard bars={deferredChartBars} price={livePrice} onClose={() => setBubbleOpen(false)} lang={lang === 'en' ? 'en' : 'ar'} />
      )}
      {sq9WheelOpen && (
        <Sq9Wheel
          pivotPrice={gannCfg.sq9Pivots[gannCfg.sq9Pivots.length - 1]?.price || livePrice}
          cfg={gannCfg}
          unit={unit}
          onClose={() => setSq9WheelOpen(false)}
          lang={lang === 'en' ? 'en' : 'ar'}
        />
      )}
      {atomSchool && (
        <SchoolAtomPanel
          anchor={atomAnchor}
          title={atomTitle(atomSchool)}
          rows={atomRowsFor(atomSchool)}
          evidence={atomSchool ? EVIDENCE_NOTE[atomSchool] : undefined}
          onClose={() => setAtomSchool(null)}
          closeLabel={lang === 'en' ? 'Close' : 'إغلاق'}
       />
      )}
      {alertToast && (
        <div
          dir="ltr"
          translate="no"
          role="status"
          data-ai-alert="true"
          onClick={() => openAi()}
          className="fixed bottom-[calc(var(--bottom-dock-height,148px)+12px)] right-3 z-[70] flex max-w-[calc(100vw-24px)] cursor-pointer items-center gap-2 rounded-xl border border-gold/70 bg-panel/95 py-2 ps-3 pe-1.5 text-[11px] font-bold text-gold shadow-2xl"
        >
          <span>{lang === 'en' ? 'Alert only — executes nothing · ' : 'تنبيه فقط • لا ينفذ شيئًا — '}{alertToast}</span>
          <button
            type="button"
            data-ai-alert-close="true"
            aria-label={lang === 'en' ? 'Dismiss alert' : 'إغلاق التنبيه'}
            onClick={(e) => { e.stopPropagation(); setAlertToast(''); }}
            className="grid h-6 w-6 shrink-0 place-items-center rounded-md border border-gold/40 text-gold"
          >
            ✕
          </button>
        </div>
      )}
      <AlertsPanel
        open={alertsPanelOpen}
        onClose={() => setAlertsPanelOpen(false)}
        lang={lang === 'en' ? 'en' : 'ar'}
        enabled={alertsEnabled}
        onToggleEnabled={onAlerts}
        entries={alertsLog}
        onClear={clearAlertsLog}
        onOpenEntry={openAlertEntry}
      />
      {morningBrief && (
        <div className="fixed inset-0 z-[80] grid place-items-center bg-black/70 p-4 backdrop-blur-sm" role="dialog" aria-label={lang === 'en' ? 'AI Morning Briefing' : 'الملخص الصباحي الذكي'}>
          <div
            dir={lang === 'ar' ? 'rtl' : 'ltr'}
            data-morning-brief="true"
            className="four-d-card four-d-shimmer w-full max-w-md rounded-2xl p-5"
          >
            <div className="mb-3 flex items-center justify-between gap-3 border-b border-gold/30 pb-3">
              <strong className="text-sm text-gold" translate="no">AZ Chart.ai · {lang === 'en' ? 'Morning Brief' : 'الملخص الصباحي'}</strong>
              <button
                type="button"
                aria-label={t('common.close')}
                onClick={() => setMorningBrief(null)}
                className="four-d-menu-trigger flex h-8 min-h-8 w-8 min-w-8 items-center justify-center rounded-md text-xs text-gold"
              >
                ✕
              </button>
            </div>
            <div className="space-y-2 text-[11px] leading-5 text-slate-200" translate="no">
              {morningBrief.lines.map((line, index) => <p key={index}>{line}</p>)}
            </div>
            <button
              type="button"
              onClick={() => setMorningBrief(null)}
              className="min-h-9 w-full rounded-lg border border-gold/60 bg-gold/10 px-3 text-[11px] text-gold hover:border-gold"
            >
              {t('common.close')}
            </button>
          </div>
        </div>
      )}
      <AuthModal
        open={authOpen}
        onClose={() => setAuthOpen(false)}
        mode={authMode}
        onAuth={onAuthComplete}
        t={t}
     />
    </div>
  );
}
