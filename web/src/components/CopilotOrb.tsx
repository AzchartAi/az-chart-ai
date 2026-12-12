'use client';

import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { runAutoScan } from '@/lib/autoScan';
import { loadMarketContext } from '@/lib/marketContext';
import { useAuth } from '@/lib/auth';
import { askProviders, loadByokKeys, localDeterministicAnswer, saveByokKeys, type ChatVisiblePattern, type ProviderId } from '@/lib/aiProviders';
import { loadBars, loadDaily } from '@/lib/data';
import type { Bar } from '@/lib/gann';
import { computeSmc, DEFAULT_SMC } from '@/lib/smc';
import { detectHarmonics, DEFAULT_HARMONIC } from '@/lib/harmonics';
import { generateImage } from '@/lib/imageGen';
import { getTrades, journalStats, saveTrades as saveJournalTrades, type TradeRecord } from '@/lib/analytics';

type ToolId = 'chat' | 'web' | 'scan' | 'risk' | 'info' | 'explain' | 'studio' | 'providers' | 'social' | 'share' | 'admin';

interface InfoContext {
  title: string;
  price?: number;
  time?: string;
  detail?: string;
  source?: string;
}

type ThemeId = 'gold' | 'neon' | 'pro';

interface ScanCard {
  direction: string;
  school: string;
  pattern?: string;
  confluence: number;
  entry: number;
  sl: number;
  tp1: number;
  tp2: number;
  tp3: number;
}

const TOOLS: { id: ToolId; icon: string; label: string }[] = [
  { id: 'chat', icon: '✦', label: 'بحث AZ' },
  { id: 'web', icon: '🌐', label: 'بحث ويب' },
  { id: 'scan', icon: '🎯', label: 'القناص الفوري' },
  { id: 'risk', icon: '🛡️', label: 'حاسبة المخاطر' },
  { id: 'info', icon: 'ⓘ', label: 'شرح العنصر' },
  { id: 'explain', icon: '🧠', label: 'مُفسِّر المدارس' },
  { id: 'studio', icon: '🎨', label: 'استوديو المظهر' },
  { id: 'providers', icon: '🔌', label: 'مصادر الذكاء' },
  { id: 'social', icon: '📣', label: 'صانع المحتوى' },
  { id: 'share', icon: '🔗', label: 'المشاركة الذكية' },
];

const THEMES: { id: ThemeId; label: string; color: string }[] = [
  { id: 'gold', label: 'Royal Gann Gold', color: '#F5C542' },
  { id: 'neon', label: 'Cyber Liquidity Neon', color: '#38BDF8' },
  { id: 'pro', label: 'Clean Pro', color: '#E2E8F0' },
];

const fmt = (value: number) => Number.isFinite(value) && value > 0
  ? value.toLocaleString('en-US', { maximumFractionDigits: value < 10 ? 4 : 2 })
  : '—';

function explainInfo(context: InfoContext | null): { role: string; meaning: string; calc: string; result: string } {
  const title = String(context?.title || '').toLowerCase();
  const value = typeof context?.price === 'number' ? fmt(context.price) : '—';
  if (/tp|هدف|target/.test(title)) return {
    role: 'هدف ربح',
    meaning: 'مستوى تتوقع المدرسة أن السعر يصله لو سار السيناريو في الاتجاه المتوقع.',
    calc: 'TP1 = 1R · TP2 = 2R · TP3 = 3R · TP4 = 4R · TP5 = 5R. وR هو مسافة الوقف نفسها.',
    result: `الهدف المعروض: ${value}`,
  };
  if (/r\s*\/\s*s|r\/s|ree?ward|risk/.test(title)) return {
    role: 'مضاعف المخاطرة / مستوى R',
    meaning: 'بيقولك كل وحدة R قد إيه مقارنة بالمخاطرة اللي اتاخدت عند الدخول.',
    calc: 'لو الوقف بعيد 100 نقطة، فـ 1R = 100، 2R = 200، 5R = 500.',
    result: `المستوى المعروض: ${value}`,
  };
  if (/invalid|إلغاء/.test(title)) return {
    role: 'سعر الإلغاء',
    meaning: 'لو السعر كسره، السيناريو الحالي يعتبر ملغي وتستبعده من التحليل.',
    calc: 'بيتحسب من أقرب موجة/قاع أو قمة حسب مدرسة إليوت.',
    result: `الإلغاء: ${value}`,
  };
  if (/prz/.test(title)) return {
    role: 'منطقة الانعكاس المحتملة',
    meaning: 'النطاق اللي النموذج التوافقي بيتوقع منه انعكاس محتمل.',
    calc: 'بيتحسب من نسب فيبوناتشي بين X-A-B-C-D.',
    result: `المنطقة: ${value}`,
  };
  if (/rare|نادرة/.test(title)) return {
    role: 'وسم ندرة',
    meaning: 'النمط أو المستوى ظهر مرات قليلة جدًا في البيانات التاريخية.',
    calc: 'ظهور 1–3 مرات = observed. مش نسبة فوز موثوقة.',
    result: `القيمة: ${value}`,
  };
  if (/sun|moon|mercury|venus|mars|jupiter|saturn|planet|كوكب|conj|اقتران/.test(title)) return {
    role: 'خط كوكب / زاوية فلكية',
    meaning: 'خط سعر ناتج من تحويل درجة الكوكب أو الزاوية الفلكية لمستوى على الشارت.',
    calc: 'درجة الكوكب + دورات 360° مضروبة في وحدة السعر = سعر الخط.',
    result: `الخط: ${value}`,
  };
  return {
    role: 'عنصر على الشارت',
    meaning: 'بيانات حسابية من مدرسة/استراتيجية؛ مش أمر تداول.',
    calc: 'محسوب من الشمعات المحمّلة والإعدادات الحالية.',
    result: `القيمة: ${value}${context?.detail ? ` · ${context.detail}` : ''}`,
  };
}

/** Floating AZ AI Copilot with six institutional power tools. */
const CHAT_FRAMES = ['1m', '5m', '15m', '30m', '1h', '2h', '4h', '6h', '12h', '1D', '3D', '1W', '1M', '1Y'];

function parseRequestedFrame(question: string, current: string): string {
  const q = String(question || '').toLowerCase();
  if (/سنوي|سنة|year|annual|\b1y\b/.test(q)) return '1Y';
  if (/شهري|شهر|monthly|\bmonth/.test(q)) return '1M';
  if (/أسبوعي|اسبوعي|أسبوع|weekly|\b1w\b/.test(q)) return '1W';
  if (/يومي|يوم|daily|\b1d\b/.test(q)) return '1D';
  const m = q.match(/(\d+)\s*(دقيقة|دقائق|دقيقه|ساعة|ساعات|ساعه|min|mins?|minutes?|h\b|hours?)/);
  if (m) {
    const n = Number(m[1]);
    const isHour = /ساع|ساعه|h\b|hour/.test(m[2]);
    const candidate = isHour ? `${n}h` : `${n}m`;
    if (CHAT_FRAMES.includes(candidate)) return candidate;
  }
  const direct = q.match(/\b(1m|5m|15m|30m|1h|2h|4h|6h|12h|1d|3d|1w|1y)\b/);
  if (direct) { const f = direct[1]; return f === '1d' ? '1D' : f === '1w' ? '1W' : f === '1y' ? '1Y' : f.toLowerCase() === '1h' ? '1h' : f; }
  return q.includes('1M') ? '1M' : current;
}

function aggregateBars(bars: Bar[], unit: 'month' | 'year'): Bar[] {
  const groups = new Map<string, Bar[]>();
  for (const bar of bars) {
    const d = new Date(bar.ts * 1000);
    const key = unit === 'month' ? `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}` : `${d.getUTCFullYear()}`;
    const arr = groups.get(key) || [];
    arr.push(bar);
    groups.set(key, arr);
  }
  return [...groups.values()].map((rows) => ({
    t: rows[0].t, ts: rows[0].ts, o: rows[0].o,
    h: Math.max(...rows.map((r) => r.h)), l: Math.min(...rows.map((r) => r.l)),
    c: rows[rows.length - 1].c, v: rows.reduce((sum, r) => sum + (r.v || 0), 0),
  })).sort((a, b) => a.ts - b.ts);
}

const chatPatternCache = new Map<string, ChatVisiblePattern[]>();
let chatStatsCache: Record<string, { samples: number; targetRate: number }> | null = null;

async function computePatternsFor(symbol: string, frame: string): Promise<ChatVisiblePattern[]> {
  const cacheKey = `${symbol}|${frame}`;
  const cached = chatPatternCache.get(cacheKey);
  if (cached) return cached;
  let bars: Bar[] = [];
  if (frame === '1M' || frame === '1Y') {
    const daily = await loadDaily();
    bars = aggregateBars(daily[symbol] || [], frame === '1M' ? 'month' : 'year');
  } else {
    const daily = await loadDaily();
    const loaded = await loadBars(symbol, frame, daily);
    bars = loaded.bars;
  }
  if (bars.length < 20) { chatPatternCache.set(cacheKey, []); return []; }
  const smc = computeSmc(bars, DEFAULT_SMC);
  const result = detectHarmonics(bars, smc.swings, { ...DEFAULT_HARMONIC, enabled: true, maxPatterns: 14 });
  const patterns = result.patterns.map((pt) => ({
    name: pt.name, direction: pt.direction, score: pt.score,
    passCount: pt.passCount, checkCount: pt.checkCount, tier: pt.tier,
    przMid: Math.round(((pt.prz.low + pt.prz.high) / 2) * 100) / 100,
    tp1: Math.round(pt.tp1 * 100) / 100, sl: Math.round(pt.sl * 100) / 100,
    completed: pt.completed,
  }));
  chatPatternCache.set(cacheKey, patterns);
  return patterns;
}

async function loadPatternStats(): Promise<Record<string, { samples: number; targetRate: number }>> {
  if (chatStatsCache) return chatStatsCache;
  try {
    const res = await fetch('/app-next/data/harmonics/stats.json');
    if (!res.ok) throw new Error('no stats');
    const data = await res.json();
    chatStatsCache = (data?.byName || {}) as Record<string, { samples: number; targetRate: number }>;
  } catch { chatStatsCache = {}; }
  return chatStatsCache;
}

export default function CopilotOrb() {
  const orbRef = useRef<HTMLButtonElement>(null);
  const movedRef = useRef(false);
  const [open, setOpen] = useState(false);
  const [tool, setTool] = useState<ToolId>('chat');
  const [clockDeg, setClockDeg] = useState(() => {
    const now = new Date();
    return ((now.getSeconds() + now.getMilliseconds() / 1000) / 60) * 360;
  });
  useEffect(() => {
    const id = window.setInterval(() => {
      const now = new Date();
      setClockDeg(((now.getSeconds() + now.getMilliseconds() / 1000) / 60) * 360);
    }, 250);
    return () => window.clearInterval(id);
  }, []);
  const [pos, setPos] = useState({ right: 16, bottom: 84 });
  const [symbol, setSymbol] = useState('btc');
  const [frame, setFrame] = useState('4h');
  const [busy, setBusy] = useState(false);
  const [card, setCard] = useState<ScanCard | null>(null);
  const [balance, setBalance] = useState(10000);
  const [riskPct, setRiskPct] = useState(1);
  const [theme, setTheme] = useState<ThemeId>('gold');
  const [copied, setCopied] = useState(false);
  const [info, setInfo] = useState<InfoContext | null>(null);
  const [hasInfo, setHasInfo] = useState(false);
  const [liveSignal, setLiveSignal] = useState<{
    symbol: string; frame: string; direction: 'long' | 'short';
    entry: number; sl: number; tp1: number; tp2: number; tp3: number;
    winRate: number; school: string; pattern?: string;
  } | null>(null);
  const [webSearched, setWebSearched] = useState(false);

  useEffect(() => {
    const onLive = (event: Event) => {
      const detail = (event as CustomEvent<typeof liveSignal>).detail;
      if (detail && detail.entry > 0) setLiveSignal(detail);
    };
    window.addEventListener('az:live-signal', onLive);
    return () => window.removeEventListener('az:live-signal', onLive);
  }, []);

  useEffect(() => {
    const onOpenTool = (event: Event) => {
      const detail = String((event as CustomEvent<string>).detail || '');
      const valid: ToolId[] = ['chat', 'web', 'scan', 'risk', 'info', 'explain', 'studio', 'providers', 'social', 'share', 'admin'];
      if (!valid.includes(detail as ToolId)) return;
      setTool(detail as ToolId);
      setHasInfo(false);
      setOpen(true);
    };
    window.addEventListener('az:open-tool', onOpenTool);
    const onAskAi = (event: Event) => {
      const detail = (event as CustomEvent<{ question?: string; level?: { source: string; price: number; equation?: string; detail?: string } }>).detail;
      const question = String(detail?.question || '');
      if (detail?.level) setPendingLevel(detail.level);
      setMinimized(false);
      setTool('chat');
      setOpen(true);
      if (question) setChatInput(question);
    };
    window.addEventListener('az:ask-ai', onAskAi);
    return () => { window.removeEventListener('az:open-tool', onOpenTool); window.removeEventListener('az:ask-ai', onAskAi); };
  }, []);
  const [byok, setByok] = useState<Partial<Record<ProviderId, string>>>({});
  const [cfAccountId, setCfAccountId] = useState('');
  const [proxyEndpoint, setProxyEndpoint] = useState('');
  const [providerStatus, setProviderStatus] = useState('local');
  const [imagePrompt, setImagePrompt] = useState('Golden circuit fingerprint, dark navy fintech card, Arabic RTL, glassmorphism');
  const [generatedImage, setGeneratedImage] = useState('');
  const [trades, setTrades] = useState<TradeRecord[]>([]);
  const [journalDraft, setJournalDraft] = useState({
    symbol: 'btc', direction: 'long' as 'long' | 'short', entry: '', sl: '', tp: '', notes: '',
  });
  const [webQuery, setWebQuery] = useState('');
  const [webResults, setWebResults] = useState<{ title: string; url: string; snippet: string; source: string }[]>([]);
  const { user } = useAuth();
  const isAdmin = String(user?.role || '').toUpperCase().includes('ADMIN');

  useEffect(() => {
    document.documentElement.setAttribute('data-chart-theme', theme);
  }, [theme]);

  useEffect(() => {
    setByok(loadByokKeys());
    setCfAccountId(String(window.localStorage.getItem('az-cf-account-v1') || ''));
    setProxyEndpoint(String(process.env.NEXT_PUBLIC_AI_PROXY_ENDPOINT || window.localStorage.getItem('az-ai-proxy-v1') || ''));
    try {
      setTrades(getTrades());
    } catch { /* optional */ }
  }, []);

  const saveTrades = useCallback((next: TradeRecord[]) => {
    setTrades(next);
    saveJournalTrades(next);
  }, []);

  const clearApiKeys = useCallback(() => {
    setByok({});
    saveByokKeys({});
    setCfAccountId('');
    setProxyEndpoint('');
    try {
      window.localStorage.removeItem('az-cf-account-v1');
      window.localStorage.removeItem('az-ai-proxy-v1');
    } catch { /* optional */ }
    setProviderStatus('local:cleared');
  }, []);

  const runWebSearch = useCallback(async (queryOverride?: string) => {
    const query = (queryOverride ?? webQuery).trim();
    if (!query) return;
    setBusy(true);
    setWebResults([]);
    setWebSearched(false);
    const clean = (text: string) => String(text || '').replace(/<[^>]+>/g, '').slice(0, 220);
    try {
      const host = /[\u0600-\u06FF]/.test(query) ? 'ar.wikipedia.org' : 'en.wikipedia.org';
      const wikiUrl = `https://${host}/w/api.php?action=opensearch&search=${encodeURIComponent(query)}&limit=8&namespace=0&format=json&origin=*`;
      const ddgUrl = `https://api.duckduckgo.com/?q=${encodeURIComponent(query)}&format=json&no_html=1&skip_disambig=1`;
      const [wiki, ddg] = await Promise.allSettled([
        fetch(wikiUrl).then((res) => res.json()),
        fetch(ddgUrl).then((res) => res.json()),
      ]);
      const rows: { title: string; url: string; snippet: string; source: string }[] = [];
      if (wiki.status === 'fulfilled' && Array.isArray(wiki.value?.[1])) {
        const titles: string[] = wiki.value[1];
        const descriptions: string[] = Array.isArray(wiki.value?.[2]) ? wiki.value[2] : [];
        const urls: string[] = Array.isArray(wiki.value?.[3]) ? wiki.value[3] : [];
        titles.forEach((title, i) => {
          rows.push({
            title: String(title || ''),
            url: String(urls[i] || `https://${host}/wiki/${encodeURIComponent(String(title || '').replace(/ /g, '_'))}`),
            snippet: clean(descriptions[i] || ''),
            source: 'Wikipedia',
          });
        });
      } else if (wiki.status === 'fulfilled' && Array.isArray(wiki.value?.query?.search)) {
        for (const item of wiki.value.query.search) {
          rows.push({
            title: String(item.title || ''),
            url: `https://${host}/wiki/${encodeURIComponent(String(item.title || '').replace(/ /g, '_'))}`,
            snippet: clean(item.snippet),
            source: 'Wikipedia',
          });
        }
      }
      if (ddg.status === 'fulfilled') {
        const data = ddg.value || {};
        if (data.AbstractText && data.AbstractURL && !rows.some((r) => r.url === data.AbstractURL)) {
          rows.unshift({ title: String(data.Heading || query), url: String(data.AbstractURL), snippet: clean(data.AbstractText), source: 'DuckDuckGo' });
        }
        for (const topic of (Array.isArray(data.RelatedTopics) ? data.RelatedTopics : []).slice(0, 3)) {
          if (topic?.FirstURL && topic?.Text) {
            rows.push({ title: clean(topic.Text).split(' - ')[0], url: String(topic.FirstURL), snippet: clean(topic.Text), source: 'DuckDuckGo' });
          }
        }
      }
      setWebResults(rows.slice(0, 8));
      setWebSearched(true);
      return rows.slice(0, 8);
    } catch {
      setWebResults([{ title: 'بحث غير متاح', url: '', snippet: 'ما قدرتش أوصل لمصدر البحث. تحقق من الاتصال ثم أعد المحاولة.', source: 'خطأ' }]);
      setWebSearched(true);
    } finally {
      setBusy(false);
    }
  }, [webQuery]);

  useEffect(() => {
    const onInfo = (event: Event) => {
      const detail = (event as CustomEvent<InfoContext>).detail;
      if (!detail) return;
      // Never force-open the hub (it felt like a freeze/ambush on chart taps);
      // flag the orb with a badge and let the user open it with one tap.
      setInfo(detail);
      setTool('info');
      setHasInfo(true);
    };
    window.addEventListener('az:info', onInfo);
    return () => window.removeEventListener('az:info', onInfo);
  }, []);

  const runScan = useCallback(async (): Promise<ScanCard | null> => {
    setBusy(true);
    try {
      const market = await loadMarketContext();
      const scan = runAutoScan(market);
      const match = scan.signals.find((signal) =>
        (signal.symbolKey === symbol || signal.symbol === symbol)
        && (signal.chartFrame === frame || signal.frame === frame || signal.timeframe === frame))
        ?? scan.signals[0];
      let result: ScanCard;
      if (match) {
        const entry = match.entry ? (match.entry.low + match.entry.high) / 2 : match.price;
        const sl = match.sl ?? entry * (match.direction === 'long' ? 0.988 : 1.012);
        const reward = Math.abs(entry - sl);
        result = {
          direction: match.direction === 'long' ? 'صعود' : 'هبوط',
          school: match.school,
          pattern: match.label,
          confluence: match.probability,
          entry, sl,
          tp1: match.tp1 ?? entry + reward,
          tp2: match.tp2 ?? entry + reward * 2,
          tp3: entry + reward * 3 * (match.direction === 'long' ? 1 : -1),
        };
      } else {
        const series = market.series.find((item) => item.symbol === symbol || item.symbol.toLowerCase() === symbol);
        const bars = series?.bars ?? [];
        const last = bars[bars.length - 1];
        const prev = bars[bars.length - 2];
        const price = last?.c ?? 1;
        const up = !prev || last.c >= prev.c;
        const reward = price * 0.012;
        result = {
          direction: up ? 'صعود' : 'هبوط',
          school: '',
          confluence: 50,
          entry: price,
          sl: price * (up ? 0.988 : 1.012),
          tp1: price + reward * (up ? 1 : -1),
          tp2: price + reward * 2 * (up ? 1 : -1),
          tp3: price + reward * 3 * (up ? 1 : -1),
        };
      }
      setCard(result);
      return result;
    } catch {
      setCard(null);
      return null;
    } finally {
      setBusy(false);
    }
  }, [symbol, frame]);

  const [minimized, setMinimized] = useState(false);
  const [pendingLevel, setPendingLevel] = useState<{ source: string; price: number; equation?: string; detail?: string } | null>(null);
  const [chatInput, setChatInput] = useState('');
  const [chatImage, setChatImage] = useState('');
  const [chatMessages, setChatMessages] = useState<{ role: 'user' | 'az'; text: string; image?: string }[]>([
    { role: 'az', text: 'أهلاً بك في AZ AI Chat. اسأل عن أي أصل، مدرسة، إعداد، أو صورة شارت وسأحللها لك.' },
  ]);

  const chartContext = useCallback(() => {
    if (typeof document === 'undefined') return '';
    const chart = document.querySelector<HTMLElement>('#chart-canvas > div[data-scan-stage]');
    if (!chart) return '';
    const pick = (name: string) => String(chart.getAttribute(name) || '');
    return [
      `symbol=${symbol}`, `frame=${frame}`,
      `school=${pick('data-school')}`,
      `setups=${pick('data-ai-setups')}`,
      `elliott=${pick('data-elliott-sequences')}`,
      `harmonics=${pick('data-harmonic-patterns')}`,
      `schools=${String(document.querySelector('[data-school-selector]')?.getAttribute('data-schools-active') || '')}`,
      `price=${String(document.querySelector('[data-top-price]')?.getAttribute('data-top-price') || '')}`,
      `patterns=${String(pick('data-visible-patterns') || '').slice(0, 1400)}`,
      `liquidity=${pick('data-liquidity-pools')}`,
      `winRate=${pick('data-school-winrate')}`,
      `journal=${JSON.stringify(journalStats(trades))}`,
      (liveSignal && liveSignal.symbol.toLowerCase() === symbol.toLowerCase() && liveSignal.frame === frame) ? `liveDir=${liveSignal.direction} liveEntry=${fmt(liveSignal.entry)} liveSl=${fmt(liveSignal.sl)} liveTp1=${fmt(liveSignal.tp1)} liveTp2=${fmt(liveSignal.tp2)} liveTp3=${fmt(liveSignal.tp3)} liveWin=${liveSignal.winRate}% liveSchool=${liveSignal.school}` : '',
      `risk=${card ? `entry ${fmt(card.entry)} sl ${fmt(card.sl)} tp1 ${fmt(card.tp1)} tp3 ${fmt(card.tp3)}` : ''}`,
    ].filter(Boolean).join(' · ');
  }, [symbol, frame, card, trades, liveSignal]);

  const askAZ = useCallback(async (preset?: string) => {
    const attachedImage = chatImage || undefined;
    const question = (preset ?? chatInput).trim() || (attachedImage ? 'حلل صورة الشارت المرفقة' : '');
    if (!question || busy) return;
    setChatMessages((messages) => [...messages, { role: 'user', text: question, image: attachedImage }]);
    setChatInput('');
    setChatImage('');
    setBusy(true);
    const reqFrame = parseRequestedFrame(question, frame);
    let answerPatterns: ChatVisiblePattern[] | undefined;
    let answerFrame = frame;
    let extraContext = '';
    const wantsPatterns = /نموذج|نمط|pattern|هارمونيك|harmonic/i.test(question);
    const readDomPatterns = (): ChatVisiblePattern[] => {
      try {
        const raw = document.querySelector('#chart-canvas > div[data-visible-patterns]')?.getAttribute('data-visible-patterns') || '';
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed : [];
      } catch { return []; }
    };
    if (reqFrame !== frame || wantsPatterns || /الأقرب|اقرب|أقرب|nearest/.test(question)) {
      try {
        if (reqFrame === frame) {
          answerPatterns = readDomPatterns();
          if (!answerPatterns.length) answerPatterns = await computePatternsFor(symbol, reqFrame);
        } else {
          answerPatterns = await computePatternsFor(symbol, reqFrame);
          answerFrame = reqFrame;
        }
        if (answerPatterns.length) extraContext = `requestedFrame=${answerFrame} patterns=${JSON.stringify(answerPatterns.slice(0, 10))}`;
      } catch { /* fall back to DOM context */ }
    }
    if (!attachedImage && /ولّد|ولد|اصنع|صورة|image|generate/i.test(question)) {
      try {
        const url = await generateImage({
          prompt: question.replace(/^(ولّد|ولد|اصنع|ارسم)\s*(صورة|image)?\s*/i, '') || imagePrompt,
          proxyEndpoint,
          cfAccountId,
          cfToken: String(byok.cloudflare || ''),
        });
        setGeneratedImage(url);
        setProviderStatus(isAdmin ? 'cloudflare:flux-1-schnell' : 'private · محلي');
        setChatMessages((messages) => [...messages, { role: 'az', text: 'تم توليد الصورة. صورة فقط، بدون فيديو أو علامة مائية.' }]);
      } catch {
        setChatMessages((messages) => [...messages, { role: 'az', text: 'التوليد غير مهيأ الآن. استخدم تبويب المزودين في Vault أو Proxy Endpoint.' }]);
      }
      setBusy(false);
      setPendingLevel(null);
      return;
    }
    const result = await runScan();
    const matchedSignal = liveSignal && liveSignal.symbol.toLowerCase() === symbol.toLowerCase() && liveSignal.frame === frame ? liveSignal : null;
    const effectiveResult = matchedSignal ? {
      direction: matchedSignal.direction === 'long' ? 'صعود' : 'هبوط',
      school: matchedSignal.school,
      pattern: matchedSignal.pattern,
      confluence: matchedSignal.winRate || 70,
      entry: matchedSignal.entry,
      sl: matchedSignal.sl,
      tp1: matchedSignal.tp1,
      tp2: matchedSignal.tp2,
      tp3: matchedSignal.tp3,
    } : result;
    const chartPriceNow = Number(document.querySelector('[data-top-price]')?.getAttribute('data-top-price') || 0);
    const staleScan = !matchedSignal && chartPriceNow > 0 && effectiveResult && Math.abs(effectiveResult.entry - chartPriceNow) / chartPriceNow > 0.05;
    const safeResult = staleScan ? null : effectiveResult;
    // Free-chat intents: capabilities are spoken, not boxed (no tool grid).
    const webMatch = question.match(/(?:ابحث عن|دور على|ابحث في الويب عن|search(?: for)?)\s+(.+)/i);
    if (webMatch) {
      try {
        const rows = await runWebSearch(webMatch[1].trim());
        const lines = (rows || []).slice(0, 5).map((r) => `• ${r.title} — ${r.url}`);
        setChatMessages((messages) => [...messages, { role: 'az', text: lines.length ? `نتائج البحث عن «${webMatch[1].trim()}»:\n${lines.join('\n')}` : 'لم أجد نتائج مطابقة.' }]);
      } catch {
        setChatMessages((messages) => [...messages, { role: 'az', text: 'البحث غير متاح الآن. تحقق من الاتصال.' }]);
      }
      setBusy(false);
      setPendingLevel(null);
      return;
    }
    if (/شارك|مشاركة|رابط الشارت|share/i.test(question)) {
      const url = `${window.location.origin}/app-next/terminal/?symbol=${encodeURIComponent(symbol)}&tf=${encodeURIComponent(frame)}&school=omni`;
      setChatMessages((messages) => [...messages, { role: 'az', text: `رابط الشارت الحالي (${symbol} ${frame}):\n${url}` }]);
      setBusy(false);
      setPendingLevel(null);
      return;
    }
    if (/بوست|محتوى|انشر|صانع محتوى|social/i.test(question)) {
      const txt = safeResult
        ? `${symbol.toUpperCase()} · ${frame.toUpperCase()} — ${safeResult.direction} بثقة ${safeResult.confluence}%\nالمدرسة المهيمنة: ${safeResult.school}\nEntry ${fmt(safeResult.entry)} | SL ${fmt(safeResult.sl)}\nTP1 ${fmt(safeResult.tp1)} · TP2 ${fmt(safeResult.tp2)} · TP3 ${fmt(safeResult.tp3)}\n⚠️ تحليل تعليمي وليس نصيحة مالية. #AZChartAI`
        : 'شغّل القناص أولاً بكتابة «قنص» لتوليد التحليل ثم اطلب البوست.';
      setChatMessages((messages) => [...messages, { role: 'az', text: txt }]);
      setBusy(false);
      setPendingLevel(null);
      return;
    }
    if (/قنص|قناص|أعلى احتمال|اعلى احتمال|snipe|scan/i.test(question) && safeResult) {
      const r = safeResult;
      const snipeSchoolAr: Record<string, string> = { gann: 'جان والفلك', smc: 'السيولة الذكية', elliott: 'موجات إليوت', harmonics: 'التوافقية', harmonic: 'التوافقية', priceaction: 'البرايس أكشن', quant: 'الكوانت', volume: 'الحجم وتدفق الأوامر', omni: 'الفيوجن الشامل' };
      const snipeKey = String(r.school || '').trim().toLowerCase().replace(/[\s_-]/g, '');
      const snipeSchool = snipeSchoolAr[snipeKey] || r.school || '—';
      if (r.confluence < 75) {
        setChatMessages((messages) => [...messages, { role: 'az', text: `لا قنص مؤهل الآن — أعلى ثقة ${r.confluence}% فقط (عتبة القنص 75%). مرجعياً: ${r.direction} عبر ${snipeSchool}${r.pattern ? ` بنمط ${r.pattern}` : ''} · Entry ${fmt(r.entry)} | SL ${fmt(r.sl)} · TP1 ${fmt(r.tp1)}` }]);
      } else {
        setChatMessages((messages) => [...messages, { role: 'az', text: `🎯 القناص الفوري: ${r.direction} بثقة ${r.confluence}% · المدرسة: ${snipeSchool}${r.pattern ? ` · نمط ${r.pattern}` : ''}\nEntry ${fmt(r.entry)} | SL ${fmt(r.sl)}\nTP1 ${fmt(r.tp1)} · TP2 ${fmt(r.tp2)} · TP3 ${fmt(r.tp3)}` }]);
      }
      setBusy(false);
      setPendingLevel(null);
      return;
    }
    let answer: string;
    let providerLabel = 'local';
    try {
      const context = chartContext();
      const reply = await askProviders({
        messages: [{
          role: 'user',
          content: `${question}${context ? `\n\n[Chart context: ${context}]` : ''}${extraContext ? `\n\n[Requested frame context: ${extraContext}]` : ''}${pendingLevel ? `\n\n[Explained level: ${JSON.stringify(pendingLevel)}]` : ''}${attachedImage ? '\n\n[User attached a chart image]' : ''}`,
        }],
        proxyEndpoint,
        byokKeys: byok,
        cfAccountId,
      });
      answer = reply.text;
      providerLabel = `${reply.provider}:${reply.model}`;
    } catch {
      answer = localDeterministicAnswer(question, safeResult, matchedSignal?.symbol || symbol, answerFrame, {
        patterns: answerPatterns ?? readDomPatterns(),
        livePrice: chartPriceNow > 0 ? chartPriceNow : undefined,
        activeSchools: String(document.querySelector('[data-school-selector]')?.getAttribute('data-schools-active') || ''),
        statsByName: await loadPatternStats(),
        level: pendingLevel,
      });
      providerLabel = 'local:deterministic';
    }
    setProviderStatus(providerLabel);
    setChatMessages((messages) => [...messages, { role: 'az', text: answer }]);
    setPendingLevel(null);
    setBusy(false);
  }, [busy, chatInput, chatImage, imagePrompt, chartContext, runScan, runWebSearch, symbol, frame, byok, cfAccountId, proxyEndpoint, isAdmin, liveSignal, pendingLevel]);

  const riskAmount = balance * Math.max(0, riskPct) / 100;
  const slDistancePct = card ? Math.abs(card.entry - card.sl) / Math.max(card.entry, 1) * 100 : 1.2;
  const qty = slDistancePct > 0 ? riskAmount / (card?.entry ?? 1) / (slDistancePct / 100) : 0;
  const rr = card && card.sl !== card.entry
    ? Math.abs(card.tp3 - card.entry) / Math.abs(card.entry - card.sl)
    : 3;

  const shareUrl = typeof window === 'undefined'
    ? '/app-next/terminal/'
    : `${window.location.origin}/app-next/terminal/?symbol=${encodeURIComponent(symbol)}&tf=${encodeURIComponent(frame)}&school=omni`;

  const socialText = card
    ? `${symbol.toUpperCase()} · ${frame.toUpperCase()} — ${card.direction} بثقة ${card.confluence}%\nالمدرسة المهيمنة: ${card.school}\nEntry ${fmt(card.entry)} | SL ${fmt(card.sl)}\nTP1 ${fmt(card.tp1)} · TP2 ${fmt(card.tp2)} · TP3 ${fmt(card.tp3)}\n⚠️ تحليل تعليمي وليس نصيحة مالية. #AZChartAI`
    : 'شغّل القناص الفوري أولاً لتوليد التحليل.';

  const snapshot = useCallback(() => {
    try {
      const source = document.querySelector<HTMLCanvasElement>('#chart-canvas canvas');
      if (!source) { window.print(); return; }
      const out = document.createElement('canvas');
      out.width = source.width;
      out.height = source.height;
      const ctx = out.getContext('2d');
      if (!ctx) return;
      ctx.drawImage(source, 0, 0);
      ctx.font = `bold ${Math.max(14, Math.round(out.width / 42))}px Arial`;
      ctx.fillStyle = 'rgba(245,192,66,.95)';
      ctx.fillText('AZ Chart.ai', out.width - ctx.measureText('AZ Chart.ai').width - 20, out.height - 24);
      const link = document.createElement('a');
      link.download = 'az-chart-ai-snapshot.png';
      link.href = out.toDataURL('image/png');
      link.click();
    } catch { /* snapshot unavailable in jsdom */ }
  }, []);

  const pointerStartRef = useRef<{ x: number; y: number } | null>(null);
  const dragThreshold = 8;

  const onPointerDown = (event: ReactPointerEvent<HTMLButtonElement>) => {
    movedRef.current = false;
    pointerStartRef.current = { x: event.clientX, y: event.clientY };
    try { event.currentTarget.setPointerCapture(event.pointerId); } catch { /* jsdom */ }
  };
  const onPointerMove = (event: ReactPointerEvent<HTMLButtonElement>) => {
    const size = orbRef.current?.getBoundingClientRect();
    const start = pointerStartRef.current;
    if (!size || !start || !event.currentTarget.hasPointerCapture?.(event.pointerId)) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    // Mobile fingers jitter. Only count as drag after a real movement threshold.
    if (!movedRef.current && Math.hypot(dx, dy) < dragThreshold) return;
    movedRef.current = true;
    const nextRight = Math.max(4, Math.min(window.innerWidth - size.width - 4, window.innerWidth - event.clientX - size.width / 2));
    const nextBottom = Math.max(4, Math.min(window.innerHeight - size.height - 4, window.innerHeight - event.clientY - size.height / 2));
    // Move via DOM directly during drag - React state (and a full re-render
    // of this large component) only updates once, on release.
    const orb = event.currentTarget;
    orb.style.right = `${nextRight}px`;
    orb.style.bottom = `${nextBottom}px`;
  };
  const onPointerUp = (event: ReactPointerEvent<HTMLButtonElement>) => {
    pointerStartRef.current = null;
    try {
      if (event.currentTarget.hasPointerCapture?.(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
    } catch { /* jsdom */ }
    if (movedRef.current) {
      const size = orbRef.current?.getBoundingClientRect();
      if (size) {
        setPos({
          right: Math.max(4, Math.min(window.innerWidth - size.width - 4, window.innerWidth - event.clientX - size.width / 2)),
          bottom: Math.max(4, Math.min(window.innerHeight - size.height - 4, window.innerHeight - event.clientY - size.height / 2)),
        });
      }
    }
  };
  const onPointerCancel = (event: ReactPointerEvent<HTMLButtonElement>) => {
    pointerStartRef.current = null;
    try {
      if (event.currentTarget.hasPointerCapture?.(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
    } catch { /* jsdom */ }
    // Cancellation must never toggle the hub on mobile.
  };
  const onOrbClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    event.stopPropagation();
    if (movedRef.current) { movedRef.current = false; return; }
    setHasInfo(false);
    setOpen((value) => !value);
  };

  return (
    <div className={`copilot-root${open ? ' copilot-open' : ' copilot-closed'}`} data-copilot-orch="true">
      <button
        ref={orbRef}
        type="button"
        className="copilot-orb copilot-fingerprint-orb"
        data-copilot-orb="true"
        data-hex-shield="removed"
        aria-label="AZ AI Chat"
        style={{ right: pos.right, bottom: pos.bottom }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerCancel}
        onClick={onOrbClick}
      >
        <span className="copilot-orb-glass" aria-hidden="true" />
        <span className="copilot-orb-flame" aria-hidden="true" />
        <span className="copilot-orb-halo copilot-orb-halo-a" aria-hidden="true" />
        <span className="copilot-orb-halo copilot-orb-halo-b" aria-hidden="true" />
        <svg className="copilot-fingerprint" viewBox="0 0 100 100" aria-hidden="true" data-orb-fingerprint="true">
          <circle cx="50" cy="50" r="46" fill="none" stroke="rgba(253,230,138,.45)" strokeWidth="1" strokeDasharray="2 5" />
          <g fill="none" stroke="#FDE68A" strokeWidth="2.1" strokeLinecap="round" style={{ transform: `rotate(${clockDeg}deg)`, transformOrigin: '50px 50px', transition: 'transform .25s linear' }}>
            <path d="M50 64 C41 60 39 51 43 44 C47 37 57 36 61 42 C65 48 61 56 55 57 C50 58 47 54 49 50" />
            <path d="M50 70 C36 65 33 52 39 41 C45 30 61 29 69 39 C77 49 72 65 60 71" opacity=".85" />
            <path d="M50 76 C31 70 27 52 35 37 C43 22 65 22 75 36 C85 50 79 72 64 79" opacity=".7" />
            <path d="M50 82 C26 74 21 50 31 33 C41 16 65 16 79 32 C92 47 87 76 66 85" opacity=".45" stroke="#7DD3FC" />
          </g>
          <circle cx="50" cy="50" r="3.2" fill="#FDE68A" stroke="#FFFBEB" strokeWidth="1" />
          <circle cx="84" cy="26" r="2.4" fill="#38BDF8" />
          <circle cx="18" cy="70" r="2.2" fill="#F5C542" />
        </svg>
        {hasInfo && !open && <span className="copilot-orb-badge" aria-hidden="true" />}
      </button>

      {open && (
        <section className={`copilot-hub glass-3d${minimized ? ' copilot-minimized' : ''}`} data-copilot-hub="true" style={{ right: Math.min(pos.right, 24), bottom: Math.min(pos.bottom + 56, 420) }}>
          <div className="copilot-hub-head">
            <strong translate="no">AZ AI Chat · محرك الذكاء</strong>
            <span className="az-provider-status" data-provider-live="true">{providerStatus.startsWith('local') ? 'وضع محلي' : providerStatus}</span>
            <button type="button" data-copilot-minimize="true" aria-label={minimized ? 'توسيع الشات' : 'تصغير الشات'} onClick={() => setMinimized((v) => !v)}>{minimized ? '⤢' : '−'}</button>
            <button type="button" data-copilot-providers-gear="true" aria-label="مصادر الذكاء" title="مصادر الذكاء" onClick={() => setTool('providers')}>🔌</button>
            <button type="button" onClick={() => setOpen(false)} aria-label="close">✕</button>
          </div>
          <div className="copilot-body" data-copilot-panel={tool}>
            {tool === 'chat' && (
              <>
                <div className="az-chat-log" data-az-chat-log="true">
                  {chatMessages.map((message, index) => (
                    <div key={index} className={message.role === 'user' ? 'az-chat-user' : 'az-chat-az'}>
                      {message.image && <img className="az-chat-thumb" src={message.image} alt="صورة شارت مرفقة" data-chat-thumb="true" />}
                      {message.text}
                    </div>
                  ))}
                </div>
                <div className="az-quick-prompts" data-az-quick-prompts="true">
                  {['حلل الشارت', 'قارن المدارس', 'ما معنى R/S؟', 'إحصائيات BTC'].map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      data-quick-prompt={prompt}
                      onClick={() => { setChatInput(prompt); void askAZ(prompt); }}
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
                <div className="copilot-row">
                  <label className="az-chat-upload az-chat-attach" data-chat-upload="true" aria-label="إرفاق صورة شارت">
                    <span aria-hidden="true">📎</span>
                    <input
                      type="file"
                      accept="image/png,image/webp,image/jpeg"
                      aria-label="إرفاق صورة شارت"
                      onChange={(event) => {
                        const file = event.target.files?.[0];
                        if (!file) return;
                        const reader = new FileReader();
                        reader.onload = () => setChatImage(String(reader.result || ''));
                        reader.readAsDataURL(file);
                      }}
                    />
                  </label>
                  <input
                    aria-label="اسأل AZ"
                    value={chatInput}
                    onChange={(event) => setChatInput(event.target.value)}
                    onKeyDown={(event) => { if (event.key === 'Enter') void askAZ(); }}
                    placeholder="اسأل عن BTC أو غان أو الأهداف..."
                  />
                  <button type="button" onClick={() => void askAZ()} disabled={busy}>{busy ? '…' : 'إرسال'}</button>
                </div>
                {chatImage && (
                  <div className="az-chat-preview" data-chat-image-preview="true">
                    <img src={chatImage} alt="معاينة الصورة المرفقة" data-chat-image="true" />
                    <span>صورة مرفقة — ستُرسل مع رسالتك</span>
                    <button type="button" aria-label="إزالة الصورة المرفقة" onClick={() => setChatImage('')}>✕</button>
                  </div>
                )}
                {generatedImage && <img className="az-generated-image" src={generatedImage} alt="AZ generated preview" data-generated-image="true" />}
              </>
            )}
            {tool === 'web' && (
              <>
                <div className="az-settings-head">
                  <b>بحث ويب</b>
                  <span>مصادر عامة: Wikipedia + DuckDuckGo · مستقل عن «بحث AZ» اللي بيقرأ الشارت</span>
                </div>
                <div className="copilot-row">
                  <input aria-label="بحث ويب" value={webQuery} onChange={(e) => setWebQuery(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') void runWebSearch(); }} placeholder="دور على موضوع أو مصطلح..." translate="no" />
                  <button type="button" onClick={() => void runWebSearch()} disabled={busy}>{busy ? '…' : 'ابحث'}</button>
                </div>
                <div className="az-web-results" data-web-results="true">
                  {busy && (<>
                    <div className="az-skeleton" aria-hidden="true" />
                    <div className="az-skeleton" aria-hidden="true" />
                    <div className="az-skeleton" aria-hidden="true" />
                  </>)}
                  {!busy && webSearched && webResults.length === 0 && <small>لا توجد نتائج مطابقة. جرّب كلمات مختلفة.</small>}
                  {!busy && !webSearched && webResults.length === 0 && <small>اكتب كلمة وابحث. النتائج للتعليم فقط، مش توصية تداول.</small>}
                  {webResults.map((row, index) => (
                    <div className="az-web-item" key={`${row.url}-${index}`}>
                      <span>{row.source}</span>
                      {row.url ? <a href={row.url} target="_blank" rel="noreferrer">{row.title}</a> : <b>{row.title}</b>}
                      <small>{row.snippet}</small>
                    </div>
                  ))}
                </div>
              </>
            )}
            {tool === 'scan' && (
              <>
                <div className="copilot-row">
                  <input aria-label="symbol" value={symbol} onChange={(event) => setSymbol(event.target.value)} translate="no" />
                  <input aria-label="timeframe" value={frame} onChange={(event) => setFrame(event.target.value)} translate="no" />
                  <button type="button" onClick={() => void runScan()} disabled={busy}>{busy ? '…' : 'امسح'}</button>
                </div>
                {card ? (
                  <div className="copilot-decision" data-decision-card="true">
                    <b>{card.direction} · {card.confluence}%</b>
                    <span translate="no">{card.school}</span>
                    <div translate="no">Entry {fmt(card.entry)} · SL {fmt(card.sl)}</div>
                    <div translate="no">TP1 {fmt(card.tp1)} · TP2 {fmt(card.tp2)} · TP3 {fmt(card.tp3)}</div>
                  </div>
                ) : <p className="copilot-empty">اضغط «امسح» لتوليد بطاقة القرار.</p>}
              </>
            )}
            {tool === 'risk' && (
              <>
                <div className="copilot-row">
                  <label>الرصيد $<input aria-label="balance" type="number" value={balance} onChange={(event) => setBalance(Number(event.target.value))} /></label>
                  <label>الخطر %<input aria-label="risk" type="number" value={riskPct} onChange={(event) => setRiskPct(Number(event.target.value))} /></label>
                </div>
                <div className="copilot-decision" data-risk-result="true">
                  <div translate="no">المخاطرة: ${fmt(riskAmount)}</div>
                  <div translate="no">الكمية التقريبية: {fmt(qty)}</div>
                  <div translate="no">R:R = 1 : {rr.toFixed(1)}</div>
                </div>
              </>
            )}
            {(tool === 'info' || tool === 'explain') && (() => {
              const e = explainInfo(tool === 'info' ? info : {
                title: card?.school ?? 'Gann / Price Action',
                price: card?.sl,
                detail: `Invalidation ${fmt(card?.sl ?? 0)}`,
              });
              return (
                <div className="az-info-panel" data-info-panel="true" data-info-role={e.role}>
                  <div className="az-info-head">
                    <strong>{info?.title || e.role}</strong>
                    <button type="button" onClick={() => { setInfo(null); setTool('chat'); }} aria-label="إغلاق الشرح">✕</button>
                  </div>
                  <div className="az-info-row"><span>الوظيفة</span><b>{e.role}</b></div>
                  <div className="az-info-row"><span>اللي ياخده منه المستخدم</span><p>{e.meaning}</p></div>
                  <div className="az-info-row"><span>كيف بيحصل</span><p>{e.calc}</p></div>
                  <div className="az-info-row"><span>النتيجة</span><b translate="no">{e.result}</b></div>
                  {tool === 'explain' && card && (
                    <div className="az-info-row"><span>المدرسة</span><b>{card.school}</b></div>
                  )}
                  <p className="az-info-note">historical fixture · no livetrade claims · not advice</p>
                </div>
              );
            })()}
            {tool === 'studio' && (
              <>
                <div className="copilot-themes">
                  {THEMES.map((item) => (
                    <button key={item.id} type="button" data-theme-choice={item.id} className={theme === item.id ? 'theme-on' : ''} onClick={() => setTheme(item.id)}>
                      <i style={{ background: item.color }} />{item.label}
                    </button>
                  ))}
                </div>
                <button type="button" className="copilot-action" onClick={snapshot}>📸 تصدير لقطة HD</button>
                <label className="az-provider-field">
                  <span>Image prompt · صورة فقط</span>
                  <textarea
                    value={imagePrompt}
                    onChange={(event) => setImagePrompt(event.target.value)}
                    rows={2}
                    data-image-prompt="true"
                  />
                </label>
                <button
                  type="button"
                  className="copilot-action"
                  disabled={busy}
                  onClick={async () => {
                    setBusy(true);
                    try {
                      const url = await generateImage({
                        prompt: imagePrompt,
                        proxyEndpoint,
                        cfAccountId,
                        cfToken: String(byok.cloudflare || ''),
                      });
                      setGeneratedImage(url);
                      setProviderStatus('cloudflare:flux-1-schnell');
                    } catch (error) {
                      setProviderStatus(`image fallback: ${String(error).slice(0, 60)}`);
                    } finally { setBusy(false); }
                  }}
                >
                  🖼️ ولّد صورة PNG
                </button>
                {generatedImage && <img className="az-generated-image" src={generatedImage} alt="AZ generated preview" data-generated-image="true" />}
              </>
            )}
            {tool === 'providers' && (
              <>
                <div className="az-settings-head">
                  <b>مصادر الذكاء</b>
                  <span>مرتّبة من الأكبر مجانًا أولًا، والباقي احتياطي.</span>
                </div>
                <div className="az-provider-layout">
                  <section className="az-provider-card az-provider-primary">
                    <div className="az-provider-card-head"><span>١</span><b>المزودات المجانية الأساسية</b></div>
                    <label className="az-provider-field">
                      <span>Cloudflare · 10,000 Neurons/يوم <em>@cf/openai/gpt-oss-20b</em></span>
                      <input type="password" value={byok.cloudflare || ''} onChange={(e) => { const next = { ...byok, cloudflare: e.target.value }; setByok(next); saveByokKeys(next); }} placeholder="CF API Token" translate="no" data-provider-key="cloudflare" />
                    </label>
                    <label className="az-provider-field">
                      <span>Cloudflare Account ID <em>غير سري</em></span>
                      <input value={cfAccountId} onChange={(e) => { const value = e.target.value; setCfAccountId(value); try { window.localStorage.setItem('az-cf-account-v1', value); } catch { /* optional */ } }} placeholder="account id" translate="no" data-provider-cf-account="true" />
                    </label>
                    <label className="az-provider-field">
                      <span>Groq · 1,000 طلب/يوم <em>openai/gpt-oss-20b</em></span>
                      <input type="password" value={byok.groq || ''} onChange={(e) => { const next = { ...byok, groq: e.target.value }; setByok(next); saveByokKeys(next); }} placeholder="Groq API key" translate="no" data-provider-key="groq" />
                    </label>
                    <label className="az-provider-field">
                      <span>OpenRouter · 50/يوم <em>openrouter/free</em></span>
                      <input type="password" value={byok.openrouter || ''} onChange={(e) => { const next = { ...byok, openrouter: e.target.value }; setByok(next); saveByokKeys(next); }} placeholder="sk-or-..." translate="no" data-provider-key="openrouter" />
                    </label>
                  </section>
                  <section className="az-provider-card">
                    <div className="az-provider-card-head"><span>٢</span><b>احتياطي إضافي</b></div>
                    {(['requesty', 'gemini', 'deepseek'] as ProviderId[]).map((id) => (
                      <label className="az-provider-field" key={id}>
                        <span>{id === 'gemini' ? 'Google Gemini' : id === 'deepseek' ? 'DeepSeek' : id} <em>{id === 'requesty' ? '200/يوم' : id === 'gemini' ? 'مجاني AI Studio' : 'حسب الرصيد'}</em></span>
                        <input type="password" value={byok[id] || ''} onChange={(e) => { const next = { ...byok, [id]: e.target.value }; setByok(next); saveByokKeys(next); }} placeholder="API key" translate="no" data-provider-key={id} />
                      </label>
                    ))}
                  </section>
                  <section className="az-provider-card">
                    <div className="az-provider-card-head"><span>٣</span><b>Proxy اختياري</b></div>
                    <label className="az-provider-field">
                      <span>رابط الـ Worker <em>يخفي المفاتيح عن الجهاز</em></span>
                      <input value={proxyEndpoint} onChange={(e) => { const value = e.target.value; setProxyEndpoint(value); try { window.localStorage.setItem('az-ai-proxy-v1', value); } catch { /* optional */ } }} placeholder="https://az-ai-proxy.workers.dev" translate="no" data-provider-proxy="true" />
                    </label>
                  </section>
                </div>
                <div className="az-provider-actions">
                  <button type="button" className="copilot-action az-danger-action" data-clear-api-keys="true" onClick={clearApiKeys}>🗑️ مسح كل المفاتيح من الجهاز</button>
                </div>
                <p className="az-provider-note">مفيش مفتاح؟ الشات هيشتغل بالوضع المحلي. المفاتيح بتتخزن على جهازك فقط. لمسحها نهائيًا من حساب المزود، اعمل Revoke من موقع المزود كمان.</p>
                <div className="az-provider-status" data-provider-status="true" translate="no">{providerStatus}</div>
              </>
            )}
            {tool === 'social' && (
              <>
                <textarea readOnly value={socialText} aria-label="social script" translate="no" />
                <button type="button" className="copilot-action" onClick={() => void navigator.clipboard?.writeText(socialText)}>نسخ النص</button>
              </>
            )}
            {tool === 'share' && (
              <>
                <input readOnly value={shareUrl} aria-label="share url" translate="no" />
                <button
                  type="button"
                  className="copilot-action"
                  onClick={() => { void navigator.clipboard?.writeText(shareUrl); setCopied(true); window.setTimeout(() => setCopied(false), 1600); }}
                >
                  {copied ? 'تم النسخ ✓' : '🔗 نسخ الرابط'}
                </button>
              </>
            )}
            {tool === 'admin' && isAdmin && (
              <div className="copilot-decision" data-admin-vault="true">
                <b translate="no">PRIVATE ADMIN VAULT</b>
                <p>مساحة معزولة لحساب المسؤول فقط. هنا تتجمع مصادر البحث والتوليد بعيدًا عن واجهة المستخدم.</p>
                <button type="button" className="copilot-action" onClick={() => setTool('providers')}>
                  🔌 إعدادات المزودين · Groq / Cloudflare / OpenRouter
                </button>
                <span translate="no">SCOPE: ADMIN · ISOLATED</span>
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
