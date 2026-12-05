'use client';

import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { runAutoScan } from '@/lib/autoScan';
import { loadMarketContext } from '@/lib/marketContext';
import { useAuth } from '@/lib/auth';
import { askProviders, loadByokKeys, localDeterministicAnswer, saveByokKeys, type ProviderId } from '@/lib/aiProviders';
import { generateImage } from '@/lib/imageGen';
import { getTrades, journalStats, saveTrades as saveJournalTrades, type TradeRecord } from '@/lib/analytics';

type ToolId = 'chat' | 'web' | 'scan' | 'risk' | 'info' | 'explain' | 'studio' | 'providers' | 'journal' | 'social' | 'share' | 'admin';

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
  { id: 'journal', icon: '📓', label: 'سجل الصفقات' },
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
export default function CopilotOrb() {
  const orbRef = useRef<HTMLButtonElement>(null);
  const movedRef = useRef(false);
  const [open, setOpen] = useState(false);
  const [tool, setTool] = useState<ToolId>('chat');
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

  const runWebSearch = useCallback(async () => {
    const query = webQuery.trim();
    if (!query) return;
    setBusy(true);
    const clean = (text: string) => String(text || '').replace(/<[^>]+>/g, '').slice(0, 220);
    try {
      const wikiUrl = `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(query)}&format=json&origin=*&srlimit=4`;
      const ddgUrl = `https://api.duckduckgo.com/?q=${encodeURIComponent(query)}&format=json&no_html=1&skip_disambig=1`;
      const [wiki, ddg] = await Promise.allSettled([
        fetch(wikiUrl).then((res) => res.json()),
        fetch(ddgUrl).then((res) => res.json()),
      ]);
      const rows: { title: string; url: string; snippet: string; source: string }[] = [];
      if (wiki.status === 'fulfilled' && Array.isArray(wiki.value?.query?.search)) {
        for (const item of wiki.value.query.search) {
          rows.push({
            title: String(item.title || ''),
            url: `https://en.wikipedia.org/wiki/${encodeURIComponent(String(item.title || '').replace(/ /g, '_'))}`,
            snippet: clean(item.snippet),
            source: 'Wikipedia',
          });
        }
      }
      if (ddg.status === 'fulfilled') {
        const data = ddg.value || {};
        if (data.AbstractText && data.AbstractURL) {
          rows.unshift({ title: String(data.Heading || query), url: String(data.AbstractURL), snippet: clean(data.AbstractText), source: 'DuckDuckGo' });
        }
        for (const topic of (Array.isArray(data.RelatedTopics) ? data.RelatedTopics : []).slice(0, 3)) {
          if (topic?.FirstURL && topic?.Text) {
            rows.push({ title: clean(topic.Text).split(' - ')[0], url: String(topic.FirstURL), snippet: clean(topic.Text), source: 'DuckDuckGo' });
          }
        }
      }
      setWebResults(rows.slice(0, 8));
    } catch {
      setWebResults([{ title: 'بحث غير متاح', url: '', snippet: 'ما قدرتش أوصل لمصدر البحث.', source: 'error' }]);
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
          school: match.label || match.school,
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
          school: 'Gann / Price Action',
          confluence: 78,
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

  const [chatInput, setChatInput] = useState('');
  const [chatImage, setChatImage] = useState('');
  const [chatMessages, setChatMessages] = useState<{ role: 'user' | 'az'; text: string }[]>([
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
      `liquidity=${pick('data-liquidity-pools')}`,
      `winRate=${pick('data-school-winrate')}`,
      `journal=${JSON.stringify(journalStats(trades))}`,
      `risk=${card ? `entry ${fmt(card.entry)} sl ${fmt(card.sl)} tp1 ${fmt(card.tp1)} tp3 ${fmt(card.tp3)}` : ''}`,
    ].filter(Boolean).join(' · ');
  }, [symbol, frame, card, trades]);

  const askAZ = useCallback(async (preset?: string) => {
    const question = (preset ?? chatInput).trim();
    if (!question) return;
    setChatMessages((messages) => [...messages, { role: 'user', text: question }]);
    setChatInput('');
    setBusy(true);
    if (/ولّد|ولد|اصنع|صورة|image|generate/i.test(question)) {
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
      return;
    }
    const result = await runScan();
    let answer: string;
    let providerLabel = 'local';
    try {
      const context = chartContext();
      const reply = await askProviders({
        messages: [{
          role: 'user',
          content: `${question}${context ? `\n\n[Chart context: ${context}]` : ''}${chatImage ? '\n\n[User attached a chart image]' : ''}`,
        }],
        proxyEndpoint,
        byokKeys: byok,
        cfAccountId,
      });
      answer = reply.text;
      providerLabel = `${reply.provider}:${reply.model}`;
    } catch {
      answer = localDeterministicAnswer(question, result, symbol, frame);
      providerLabel = 'local:deterministic';
    }
    setProviderStatus(providerLabel);
    setChatMessages((messages) => [...messages, { role: 'az', text: answer }]);
    setChatImage('');
    setBusy(false);
  }, [chatInput, chatImage, imagePrompt, chartContext, runScan, symbol, frame, byok, cfAccountId, proxyEndpoint, isAdmin]);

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
        <svg className="copilot-fingerprint" viewBox="0 0 64 64" aria-hidden="true">
          <circle cx="32" cy="32" r="25" fill="none" stroke="rgba(253,230,138,.75)" strokeWidth="1" strokeDasharray="2 4" />
          <circle cx="32" cy="32" r="19" fill="none" stroke="rgba(245,192,66,.85)" strokeWidth="1.4" strokeDasharray="16 5" />
          <circle cx="32" cy="32" r="13" fill="none" stroke="rgba(56,189,248,.8)" strokeWidth="1.2" strokeDasharray="8 4" />
          <circle cx="32" cy="32" r="7" fill="none" stroke="rgba(253,230,138,.9)" strokeWidth="1.5" />
          <circle cx="32" cy="32" r="2.5" fill="#FDE68A" />
          <circle cx="51" cy="20" r="1.8" fill="#38BDF8" />
          <circle cx="15" cy="41" r="1.8" fill="#F5C542" />
        </svg>
        {hasInfo && !open && <span className="copilot-orb-badge" aria-hidden="true" />}
      </button>

      {open && (
        <section className="copilot-hub glass-3d" data-copilot-hub="true" style={{ right: Math.min(pos.right, 24), bottom: Math.min(pos.bottom + 56, 420) }}>
          <div className="copilot-hub-head">
            <strong translate="no">AZ AI Chat · محرك الذكاء</strong>
            <span className="az-provider-status" data-provider-live="true" translate="no">{providerStatus}</span>
            <button type="button" onClick={() => setOpen(false)} aria-label="close">✕</button>
          </div>
          <div className="copilot-tool-grid">
            {TOOLS.map((item) => (
              <button
                key={item.id}
                type="button"
                data-copilot-tool={item.id}
                className={tool === item.id ? 'copilot-tool copilot-tool-on' : 'copilot-tool'}
                onClick={() => setTool(item.id)}
              >
                <span aria-hidden="true">{item.icon}</span>
                <small>{item.label}</small>
              </button>
            ))}
            {isAdmin && (
              <button
                type="button"
                data-copilot-tool="admin"
                className={tool === 'admin' ? 'copilot-tool copilot-tool-on' : 'copilot-tool'}
                onClick={() => setTool('admin')}
              >
                <span aria-hidden="true">🔐</span>
                <small>Vault</small>
              </button>
            )}
          </div>

          <div className="copilot-body" data-copilot-panel={tool}>
            {tool === 'chat' && (
              <>
                <div className="az-chat-log" data-az-chat-log="true">
                  {chatMessages.map((message, index) => (
                    <div key={index} className={message.role === 'user' ? 'az-chat-user' : 'az-chat-az'}>
                      {message.text}
                    </div>
                  ))}
                </div>
                <div className="az-quick-prompts" data-az-quick-prompts="true">
                  {['حلل الشارت', 'قارن المدارس', 'النماذج النادرة', 'إحصائيات BTC', 'ما معنى R؟', 'إزاي بنحسب TP؟', 'ما معنى R/S؟', 'ولّد صورة بصمة ذهبية'].map((prompt) => (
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
                  <input
                    aria-label="اسأل AZ"
                    value={chatInput}
                    onChange={(event) => setChatInput(event.target.value)}
                    onKeyDown={(event) => { if (event.key === 'Enter') void askAZ(); }}
                    placeholder="اسأل عن BTC أو غان أو الأهداف..."
                  />
                  <button type="button" onClick={() => void askAZ()} disabled={busy}>{busy ? '…' : 'ابحث'}</button>
                </div>
                <label className="az-chat-upload" data-chat-upload="true">
                  <span>📎 أرفق صورة شارت</span>
                  <input
                    type="file"
                    accept="image/png,image/webp,image/jpeg"
                    onChange={(event) => {
                      const file = event.target.files?.[0];
                      if (!file) return;
                      const reader = new FileReader();
                      reader.onload = () => {
                        setChatImage(String(reader.result || ''));
                        setChatMessages((messages) => [...messages, { role: 'user', text: `📎 ${file.name}` }]);
                      };
                      reader.readAsDataURL(file);
                    }}
                  />
                </label>
                {chatImage && <img className="az-generated-image" src={chatImage} alt="Attached chart" data-chat-image="true" />}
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
                  {webResults.length === 0 && <small>اكتب كلمة وابحث. النتائج للتعليم فقط، مش توصية تداول.</small>}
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
                    {(['requesty', 'gemini'] as ProviderId[]).map((id) => (
                      <label className="az-provider-field" key={id}>
                        <span>{id} <em>{id === 'requesty' ? '200/يوم' : '200/يوم'}</em></span>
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
            {tool === 'journal' && (
              <>
                <div className="az-journal-head">
                  <b>سجل الصفقات</b>
                  <span>تسجيل يدوي فقط · المنصة لا ترسل أوامر · not advice</span>
                </div>
                <div className="az-journal-stats">
                  <span>الكل: {trades.length}</span>
                  <span>رابحة: {trades.filter((t) => t.result === 'win').length}</span>
                  <span>خاسرة: {trades.filter((t) => t.result === 'loss').length}</span>
                  <span>مفتوحة: {trades.filter((t) => t.result === 'open').length}</span>
                </div>
                <div className="az-journal-form">
                  <input aria-label="journal symbol" value={journalDraft.symbol} onChange={(e) => setJournalDraft({ ...journalDraft, symbol: e.target.value })} placeholder="BTC" translate="no" />
                  <select aria-label="journal direction" value={journalDraft.direction} onChange={(e) => setJournalDraft({ ...journalDraft, direction: e.target.value as 'long' | 'short' })}>
                    <option value="long">long</option>
                    <option value="short">short</option>
                  </select>
                  <input aria-label="journal entry" type="number" value={journalDraft.entry} onChange={(e) => setJournalDraft({ ...journalDraft, entry: e.target.value })} placeholder="Entry" translate="no" />
                  <input aria-label="journal sl" type="number" value={journalDraft.sl} onChange={(e) => setJournalDraft({ ...journalDraft, sl: e.target.value })} placeholder="SL" translate="no" />
                  <input aria-label="journal tp" type="number" value={journalDraft.tp} onChange={(e) => setJournalDraft({ ...journalDraft, tp: e.target.value })} placeholder="TP" translate="no" />
                  <input aria-label="journal notes" value={journalDraft.notes} onChange={(e) => setJournalDraft({ ...journalDraft, notes: e.target.value })} placeholder="ملاحظة" />
                </div>
                <div className="az-journal-actions">
                  <button type="button" className="copilot-action" onClick={() => {
                    const entry = Number(journalDraft.entry) || 0;
                    const sl = Number(journalDraft.sl) || 0;
                    const tp = Number(journalDraft.tp) || 0;
                    if (!entry) return;
                    const next: TradeRecord = {
                      id: `${Date.now()}`,
                      symbol: journalDraft.symbol.toUpperCase(),
                      direction: journalDraft.direction,
                      entry, sl, tp,
                      result: 'open',
                      notes: journalDraft.notes,
                      date: new Date().toISOString(),
                    };
                    saveTrades([next, ...trades]);
                    setJournalDraft({ symbol: journalDraft.symbol, direction: journalDraft.direction, entry: '', sl: '', tp: '', notes: '' });
                  }}>＋ أضف صفقة</button>
                  {card && <button type="button" className="copilot-action" onClick={() => setJournalDraft({
                    symbol, direction: card.direction === 'long' ? 'long' : 'short',
                    entry: String(card.entry), sl: String(card.sl), tp: String(card.tp1), notes: 'من بطاقة المسح',
                  })}>من بطاقة المسح</button>}
                </div>
                <div className="az-journal-list" data-journal-list="true">
                  {trades.length === 0 && <small>مفيش صفقات مسجلة لسه.</small>}
                  {trades.map((trade) => (
                    <div className="az-journal-item" key={trade.id}>
                      <span className={`az-journal-tag az-journal-${trade.result}`}>{trade.result === 'win' ? 'R' : trade.result === 'loss' ? 'L' : 'O'}</span>
                      <div>
                        <b>{trade.symbol} · {trade.direction}</b>
                        <small>د {fmt(trade.entry)} ·STOP {fmt(trade.sl)} · هدف {fmt(trade.tp)}</small>
                        {trade.notes && <small>{trade.notes}</small>}
                      </div>
                      <div className="az-journal-result">
                        <button type="button" onClick={() => saveTrades(trades.map((t) => t.id === trade.id ? { ...t, result: 'win' } : t))}>W</button>
                        <button type="button" onClick={() => saveTrades(trades.map((t) => t.id === trade.id ? { ...t, result: 'loss' } : t))}>L</button>
                        <button type="button" onClick={() => saveTrades(trades.filter((t) => t.id !== trade.id))}>✕</button>
                      </div>
                    </div>
                  ))}
                </div>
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
