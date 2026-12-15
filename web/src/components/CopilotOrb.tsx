'use client';

import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { runAutoScan } from '@/lib/autoScan';
import { loadMarketContext } from '@/lib/marketContext';
import { useAuth } from '@/lib/auth';
import { askProviders, buildShortContextNote, loadByokKeys, localDeterministicAnswer, platformHelpAnswer, sanitizeLevel, saveByokKeys, type ChatLevelContext, type ChatVisiblePattern, type ProviderId, type ShortChartContext } from '@/lib/aiProviders';
import { loadBars, loadDaily } from '@/lib/data';
import type { Bar } from '@/lib/gann';
import { computeSmc, DEFAULT_SMC } from '@/lib/smc';
import { detectHarmonics, DEFAULT_HARMONIC } from '@/lib/harmonics';
import { generateImage } from '@/lib/imageGen';
import { getTrades, saveTrades as saveJournalTrades, type TradeRecord } from '@/lib/analytics';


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
    const onAskAi = (event: Event) => {
      const detail = (event as CustomEvent<{ question?: string; level?: ChatLevelContext }>).detail;
      const question = String(detail?.question || '');
      const lvl = detail?.level ? sanitizeLevel(detail.level) : null;
      if (lvl) setPendingLevel(lvl);
      setMinimized(false);
      setOpen(true);
      if (question) {
        setChatInput(question);
        // Auto-send with the tapped level so the answer uses it on the first try.
        window.setTimeout(() => { void askRef.current(question, lvl); }, 30);
      }
    };
    window.addEventListener('az:ask-ai', onAskAi);
    return () => { window.removeEventListener('az:ask-ai', onAskAi); };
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
  const [pendingLevel, setPendingLevel] = useState<ChatLevelContext | null>(null);
  const [chatInput, setChatInput] = useState('');
  const [chatImage, setChatImage] = useState('');
  const [chatMessages, setChatMessages] = useState<{ role: 'user' | 'az'; text: string; image?: string }[]>([
    { role: 'az', text: 'أهلاً بك في AZ AI Chat. اسأل عن أي أصل، مدرسة، إعداد، أو صورة شارت وسأحللها لك.' },
  ]);

  /** Compact, sanitized chart context: counts + numbers only — never raw trade
   *  dumps, full pattern arrays, journal data, or long detail strings. */
  const readShortContext = useCallback((levelOverride?: ChatLevelContext | null): ShortChartContext => {
    if (typeof document === 'undefined') return { symbol, frame };
    const chart = document.querySelector<HTMLElement>('#chart-canvas > div[data-scan-stage], [data-scan-stage]');
    const pick = (name: string) => String(chart?.getAttribute(name) || '').trim();
    const num = (value: string) => {
      const n = Number(value);
      return Number.isFinite(n) ? n : 0;
    };
    const topPrice = num(String(document.querySelector('[data-top-price]')?.getAttribute('data-top-price') || ''));
    const liveMatch = liveSignal && liveSignal.symbol.toLowerCase() === symbol.toLowerCase() && liveSignal.frame === frame ? liveSignal : null;
    const domPatterns = (() => {
      try {
        const raw = pick('data-visible-patterns');
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed : [];
      } catch { return []; }
    })();
    const ref = topPrice || liveMatch?.entry || 0;
    const nearest = [...domPatterns].sort((a: any, b: any) => (ref > 0
      ? Math.abs((Number(a?.przMid) || 0) - ref) - Math.abs((Number(b?.przMid) || 0) - ref)
      : (Number(b?.score) || 0) - (Number(a?.score) || 0)))[0];
    const schoolsRaw = String(document.querySelector('[data-school-selector]')?.getAttribute('data-schools-active') || '');
    const setups = num(pick('data-ai-setups'));
    const harmonicsCount = num(pick('data-harmonic-patterns'));
    const elliott = num(pick('data-elliott-sequences'));
    return {
      symbol,
      frame,
      price: topPrice || liveMatch?.entry || undefined,
      schools: schoolsRaw.split(',').map((s) => s.trim()).filter(Boolean).slice(0, 5),
      setups: setups || undefined,
      harmonics: harmonicsCount || undefined,
      elliott: elliott || undefined,
      live: liveMatch ? {
        direction: liveMatch.direction, entry: liveMatch.entry, sl: liveMatch.sl,
        tp1: liveMatch.tp1, tp2: liveMatch.tp2, tp3: liveMatch.tp3,
        winRate: liveMatch.winRate, school: liveMatch.school, pattern: liveMatch.pattern,
      } : null,
      nearestPattern: nearest ? {
        name: String(nearest.name || ''), direction: String(nearest.direction || ''),
        score: Number(nearest.score) || 0, prz: Number(nearest.przMid) || 0,
        tp1: Number(nearest.tp1) || 0, sl: Number(nearest.sl) || 0,
      } : null,
      level: levelOverride !== undefined ? levelOverride : pendingLevel,
    };
  }, [symbol, frame, liveSignal, pendingLevel]);

  const askAZ = useCallback(async (preset?: string, levelOverride?: ChatLevelContext | null) => {
    const activeLevel = levelOverride !== undefined ? levelOverride : pendingLevel;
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
    const wantsPatterns = /نموذج|نمط|pattern|هارمونيك|harmonic/i.test(question);
    const readDomPatterns = (): ChatVisiblePattern[] => {
      try {
        const raw = document.querySelector('[data-visible-patterns]')?.getAttribute('data-visible-patterns') || '';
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
    // Built-in platform help FAQ: instant deterministic answer, no network, no scan needed.
    if (!attachedImage) {
      const helpAnswer = platformHelpAnswer(question, symbol, reqFrame);
      if (helpAnswer) {
        setProviderStatus('local:platform-help');
        setChatMessages((messages) => [...messages, { role: 'az', text: helpAnswer }]);
        setPendingLevel(null);
        setBusy(false);
        return;
      }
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
        : 'فعّل مدرسة من الشرائح العلوية وانتظر اكتمال الفحص ثم اطلب البوست.';
      setChatMessages((messages) => [...messages, { role: 'az', text: txt }]);
      setBusy(false);
      setPendingLevel(null);
      return;
    }
    // (Snipe intent removed by owner decision: chat answers analyses, hunting lives in VOL.)
    let answer: string;
    let providerLabel = 'local';
    const shortCtx = readShortContext(activeLevel);
    const patternsForAnswer = answerPatterns ?? readDomPatterns();
    if (reqFrame !== frame && answerPatterns?.length) {
      // Other-frame question: attach only the nearest pattern summary for that frame.
      const ref = shortCtx.price || 0;
      const near = [...answerPatterns].sort((a, b) => (ref > 0
        ? Math.abs(a.przMid - ref) - Math.abs(b.przMid - ref)
        : (b.score ?? 0) - (a.score ?? 0)))[0];
      shortCtx.nearestPattern = { name: near.name, direction: near.direction, score: near.score, prz: near.przMid, tp1: near.tp1, sl: near.sl };
    }
    // Sanitized short note: numbers + counts only (no raw trade lists, no full JSON arrays).
    const contextNote = buildShortContextNote({ ...shortCtx, frame: answerFrame, level: activeLevel });
    try {
      const reply = await askProviders({
        messages: [{
          role: 'user',
          content: `${question}${contextNote ? `\n\n[سياق مختصر — استخدمه فقط لو السؤال عن الشارت أو المستوى]\n${contextNote}` : ''}${attachedImage ? '\n\n[المستخدم أرفق صورة شارت]' : ''}`,
        }],
        proxyEndpoint,
        byokKeys: byok,
        cfAccountId,
      });
      answer = reply.text;
      providerLabel = `${reply.provider}:${reply.model}`;
    } catch {
      const helpFallback = platformHelpAnswer(question, symbol, answerFrame);
      answer = helpFallback || localDeterministicAnswer(question, safeResult, matchedSignal?.symbol || symbol, answerFrame, {
        patterns: patternsForAnswer,
        livePrice: chartPriceNow > 0 ? chartPriceNow : undefined,
        activeSchools: String(document.querySelector('[data-school-selector]')?.getAttribute('data-schools-active') || ''),
        statsByName: await loadPatternStats(),
        level: activeLevel,
      });
      providerLabel = helpFallback ? 'local:platform-help' : 'local:deterministic';
    }
    setProviderStatus(providerLabel);
    setChatMessages((messages) => [...messages, { role: 'az', text: answer }]);
    setPendingLevel(null);
    setBusy(false);
  }, [busy, chatInput, chatImage, imagePrompt, readShortContext, runScan, runWebSearch, symbol, frame, byok, cfAccountId, proxyEndpoint, isAdmin, liveSignal, pendingLevel]);
  // Always call the latest askAZ from the az:ask-ai event listener (stable ref).
  const askRef = useRef(askAZ);
  askRef.current = askAZ;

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
            <span className="az-provider-status" data-provider-live="true" data-provider-status={providerStatus}>
              {providerStatus.startsWith('local')
                ? 'وضع محلي'
                : /^(pollinations|kilo|ovh):/.test(providerStatus)
                  ? `مجاني · ${providerStatus.split(':')[0]}`
                  : providerStatus}
            </span>
            <button type="button" data-copilot-minimize="true" aria-label={minimized ? 'توسيع الشات' : 'تصغير الشات'} onClick={() => setMinimized((v) => !v)}>{minimized ? '⤢' : '−'}</button>
            <button type="button" onClick={() => setOpen(false)} aria-label="close">✕</button>
          </div>
          <div className="copilot-body">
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
                  {['حلل الشارت', 'كيف أستخدم المنصة؟', 'الأهداف الظاهرة', 'ما معنى R/S؟'].map((prompt) => (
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

          </div>
        </section>
      )}
    </div>
  );
}
