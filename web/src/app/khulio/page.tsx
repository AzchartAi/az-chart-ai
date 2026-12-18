'use client';

import { useEffect, useMemo, useState } from 'react';
import ar from '@/i18n/ar.json';
import GannamoChart from '@/components/GannamoChart';
import DrawingToolsPanel, { DRAWING_TOOL_COLORS, type DrawingToolId } from '@/components/DrawingToolsPanel';
import DemoTrading from '@/components/DemoTrading';
import { DEFAULT_ADVANCED } from '@/components/AdvancedSettingsDrawer';
import type { StrategyLayers } from '@/components/StrategyPills';
import { DEFAULT_GPL, type Bar, type Ephemeris } from '@/lib/gann';
import { DEFAULT_GANN } from '@/lib/gannTools';
import { loadDaily, loadMeta, loadPlanets, type DailyMap, type MetaMap } from '@/lib/data';
import { DEFAULT_ORDER_FLOW } from '@/lib/orderFlow';
import { DEFAULT_SMC, computeSmc } from '@/lib/smc';
import { DEFAULT_HARMONIC, detectHarmonics } from '@/lib/harmonics';
import { DEFAULT_LIQUIDITY, detectLiquidity } from '@/lib/liquidity';

const FRAMES = ['15m', '30m', '1h', '4h', '1D', '1W'];

const KHULIO_LAYERS: StrategyLayers = {
  gpl: false, structure: false, orderBlocks: false, fvg: false, equal: false, strength: false,
  elliott: false, harmonic: true, liquidity: true, manipulation: false,
  smt: false, powerOfThree: false, unicorn: false,
};

const KHULIO_ORDER_FLOW = {
  ...DEFAULT_ORDER_FLOW,
  sniper: true,
  profile: { ...DEFAULT_ORDER_FLOW.profile, enabled: false },
  delta: { ...DEFAULT_ORDER_FLOW.delta, enabled: false },
  sweep: { ...DEFAULT_ORDER_FLOW.sweep, enabled: false },
  replay: { ...DEFAULT_ORDER_FLOW.replay, enabled: false },
};

interface KhulioTarget {
  school: 'Harmonics' | 'Liquidity';
  label: string;
  direction: 'long' | 'short';
  entry: number;
  sl: number;
  tp1: number;
  tp2: number;
  tp3: number;
  distancePct: number;
  detail: string;
}

const fmt = (value: number) => Number.isFinite(value) && value > 0
  ? value.toLocaleString('en-US', { maximumFractionDigits: value < 10 ? 4 : 2 })
  : '—';

const pct = (from: number, to: number) => (from > 0 ? Math.abs((to - from) / from) * 100 : Infinity);

/** Khulio VIP: standalone page restricted to harmonics + liquidity (+ SMC summary). */
export default function KhulioPage() {
  const [meta, setMeta] = useState<MetaMap>({});
  const [daily, setDaily] = useState<DailyMap>({});
  const [ephemeris, setEphemeris] = useState<Ephemeris>({} as Ephemeris);
  const [symbol, setSymbol] = useState('btc');
  const [frame, setFrame] = useState('4h');
  const [livePrice, setLivePrice] = useState(0);
  const [barsLite, setBarsLite] = useState<{ ts?: number; c: number; h: number; l: number; v?: number }[]>([]);
  const [fitToken, setFitToken] = useState(0);
  const [panel, setPanel] = useState<'target' | 'smc' | 'liquidity' | 'harmonic' | null>('target');
  const [focusHarmonic, setFocusHarmonic] = useState<string | null>(null);
  // Drawing dock (same tools as the terminal): panel, magnet, style, undo and
  // the per-drawing actions tokens.
  const [drawOpen, setDrawOpen] = useState(false);
  const [drawingTool, setDrawingTool] = useState<DrawingToolId | null>(null);
  const [drawingMagnet, setDrawingMagnet] = useState(true);
  const [drawingStyle, setDrawingStyle] = useState<{ color: string; width: number; dash?: boolean }>({ color: '#F5C042', width: 2, dash: false });
  const [drawingUndoToken, setDrawingUndoToken] = useState(0);
  const [drawingsClearToken, setDrawingsClearToken] = useState(0);
  const [drawingsHiddenToken, setDrawingsHiddenToken] = useState(0);
  const [drawingCancelToken, setDrawingCancelToken] = useState(0);
  const [drawingRestyleToken, setDrawingRestyleToken] = useState(0);
  const [drawingDeleteSelectedToken, setDrawingDeleteSelectedToken] = useState(0);
  const [drawingHideSelectedToken, setDrawingHideSelectedToken] = useState(0);
  const [drawingLockToken, setDrawingLockToken] = useState(0);
  const [selectedDrawingId, setSelectedDrawingId] = useState<string | null>(null);
  const harmonicKey = (p: { name: string; direction: string; points: { D: { price: number } } }) =>
    `${p.name}|${p.direction}|${Math.round(p.points.D.price * 100) / 100}`;
  const focusPattern = (key: string) => {
    setFocusHarmonic((prev) => (prev === key ? null : key));
    document.querySelector('[data-khulio-chart="true"]')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const s = params.get('symbol'); const f = params.get('frame');
    if (s) setSymbol(s);
    if (f && FRAMES.includes(f)) setFrame(f);
    Promise.all([loadMeta(), loadDaily(), loadPlanets()])
      .then(([m, d, p]) => { setMeta(m); setDaily(d); setEphemeris(p); })
      .catch(() => { /* chart shows its own loading state */ });
  }, []);

  const bars: Bar[] = useMemo(() => {
    const rows = barsLite.filter((b) => b.ts != null);
    return rows.map((b, i) => ({
      t: new Date((b.ts as number) * 1000).toISOString(),
      // Chart reports no open; previous close is the standard open proxy for body-based SMC.
      ts: b.ts as number, o: i > 0 ? rows[i - 1].c : b.c, h: b.h, l: b.l, c: b.c, v: b.v || 0,
    }));
  }, [barsLite]);

  const smc = useMemo(() => (bars.length >= 20 ? computeSmc(bars, { ...DEFAULT_SMC, showMitigatedObs: true }) : null), [bars]);
  const harmonics = useMemo(() => (bars.length >= 20 && smc
    ? detectHarmonics(bars, smc.swings, { ...DEFAULT_HARMONIC, enabled: true, fullHistory: true, maxPatterns: 50 })
    : null), [bars, smc]);
  const liquidity = useMemo(() => (bars.length >= 20 && smc
    ? detectLiquidity(bars, smc, [], null, null, DEFAULT_LIQUIDITY)
    : null), [bars, smc]);
  // Chart-published patterns: the list taps/focus must reference the exact
  // patterns the chart draws (single source of truth — owner: tapping a row
  // must render that pattern on the chart).
  type ChartPattern = { name: string; direction: string; score: number; passCount: number; checkCount: number; tier: string; przLow: number; przHigh: number; przMid: number; tp1: number; tp2: number; sl: number; completed: boolean; dPrice: number };
  const [chartPatterns, setChartPatterns] = useState<ChartPattern[]>([]);
  useEffect(() => {
    let last = '';
    const read = () => {
      const raw = document.querySelector('[data-khulio-chart="true"] [data-scan-stage]')?.getAttribute('data-visible-patterns');
      if (raw && raw !== last) {
        last = raw;
        try { const parsed = JSON.parse(raw); if (Array.isArray(parsed)) setChartPatterns(parsed); } catch { /* keep previous list */ }
      }
    };
    read();
    const id = window.setInterval(read, 1200);
    return () => window.clearInterval(id);
  }, [symbol, frame]);
  const chartHarmonicKey = (p: ChartPattern) => `${p.name}|${p.direction}|${Math.round(p.dPrice * 100) / 100}`;

  const price = livePrice > 0 ? livePrice : (bars[bars.length - 1]?.c || meta[symbol]?.last || 0);

  const smcSummary = useMemo(() => {
    if (!smc || !price) return null;
    const highs = smc.swings.filter((s) => s.type === 'high');
    const lows = smc.swings.filter((s) => s.type === 'low');
    const lastEvent = smc.events[smc.events.length - 1];
    const allObs = smc.orderBlocks;
    const nearestDemand = [...allObs.filter((o) => o.type === 'demand')]
      .sort((a, b) => ((a.top <= price ? 0 : 1) - (b.top <= price ? 0 : 1)) || Math.abs(a.top - price) - Math.abs(b.top - price))[0];
    const nearestSupply = [...allObs.filter((o) => o.type === 'supply')]
      .sort((a, b) => ((a.bottom >= price ? 0 : 1) - (b.bottom >= price ? 0 : 1)) || Math.abs(a.bottom - price) - Math.abs(b.bottom - price))[0];
    const obsState = (ob?: { type: string; mitigated: boolean; top: number; bottom: number }) => (!ob ? 'لا يوجد' : `${ob.mitigated ? 'مخفف' : 'نشط'} · ${ob.type === 'demand' ? (ob.top <= price ? 'أسفل السعر' : 'أعلى السعر') : (ob.bottom >= price ? 'أعلى السعر' : 'أسفل السعر')}`);
    const activeFvgs = smc.fvgs.filter((z) => !z.filled);
    const nearestBullFvg = activeFvgs.filter((z) => z.type === 'bull' && z.top <= price)
      .sort((a, b) => b.top - a.top)[0];
    const nearestBearFvg = activeFvgs.filter((z) => z.type === 'bear' && z.bottom >= price)
      .sort((a, b) => a.bottom - b.bottom)[0];
    const slice = bars.slice(-200);
    const hi = Math.max(...slice.map((b) => b.h));
    const lo = Math.min(...slice.map((b) => b.l));
    const zonePct = hi > lo ? ((price - lo) / (hi - lo)) * 100 : 50;
    return {
      trend: smc.trend,
      lastEvent,
      lastHigh: highs[highs.length - 1],
      lastLow: lows[lows.length - 1],
      nearestDemand,
      nearestSupply,
      demandState: obsState(nearestDemand),
      supplyState: obsState(nearestSupply),
      nearestBullFvg,
      nearestBearFvg,
      zonePct,
      zone: zonePct < 35 ? 'خصم Discount' : zonePct > 65 ? 'علاوة Premium' : 'منتصف النطاق',
    };
  }, [smc, price, bars]);

  const target = useMemo<KhulioTarget | null>(() => {
    if (!price) return null;
    const candidates: KhulioTarget[] = [];
    if (harmonics) {
      for (const pattern of harmonics.patterns) {
        const mid = (pattern.prz.low + pattern.prz.high) / 2;
        if (!Number.isFinite(pattern.tp1) || !Number.isFinite(mid)) continue;
        const direction = pattern.direction === 'bull' ? 'long' : 'short';
        const extension = pattern.tp1 - mid;
        candidates.push({
          school: 'Harmonics',
          label: `${pattern.name} · ${direction === 'long' ? 'شراء' : 'بيع'}`,
          direction,
          entry: mid,
          sl: pattern.sl,
          tp1: pattern.tp1,
          tp2: pattern.tp2,
          tp3: mid + extension * 2,
          distancePct: pct(price, pattern.tp1),
          detail: `PRZ ${fmt(pattern.prz.low)} – ${fmt(pattern.prz.high)} · مطابقة ${pattern.score}%`,
        });
      }
    }
    if (liquidity && smc) {
      const up = smc.trend === 'up';
      const pool = liquidity.pools
        .filter((p) => (up ? p.side === 'BSL' && p.price > price : p.side === 'SSL' && p.price < price))
        .sort((a, b) => Math.abs(a.price - price) - Math.abs(b.price - price))[0]
        ?? [...liquidity.pools].sort((a, b) => Math.abs(a.price - price) - Math.abs(b.price - price))[0];
      if (pool) {
        const direction = pool.price >= price ? 'long' : 'short';
        const leg = pool.price - price;
        candidates.push({
          school: 'Liquidity',
          label: `${pool.side} · ${direction === 'long' ? 'شراء' : 'بيع'}`,
          direction,
          entry: price,
          sl: price - leg * 0.5,
          tp1: pool.price,
          tp2: price + leg * 1.618,
          tp3: price + leg * 2.618,
          distancePct: pct(price, pool.price),
          detail: `${pool.source} · قوة ${pool.strength.toFixed(1)}`,
        });
      }
    }
    candidates.sort((a, b) => a.distancePct - b.distancePct);
    return candidates[0] ?? null;
  }, [harmonics, liquidity, smc, price]);

  const sniper = useMemo(() => {
    if (!price || !harmonics) return { status: 'waiting' as const, text: 'بانتظار منطقة قنص…' };
    const inPrz = harmonics.patterns.some((p) => price >= p.prz.low * 0.995 && price <= p.prz.high * 1.005);
    const nearPool = (liquidity?.pools ?? []).some((p) => pct(price, p.price) < 0.35);
    const last = bars[bars.length - 1];
    const prev = bars[bars.length - 2];
    const aligned = target && last && prev
      ? (target.direction === 'long' ? last.c >= prev.c : last.c <= prev.c)
      : false;
    if ((inPrz || nearPool) && aligned && target) {
      return { status: 'triggered' as const, text: `تم إطلاق القنص — ${target.label} عند ${fmt(target.entry)}` };
    }
    if (inPrz || nearPool) {
      return { status: 'armed' as const, text: 'داخل منطقة القنص — بانتظار شمعة تأكيد…' };
    }
    return { status: 'waiting' as const, text: 'لا منطقة قنص الآن — الخريطة صامتة.' };
  }, [price, harmonics, liquidity, bars, target]);

  const advanced = useMemo(() => ({
    ...DEFAULT_ADVANCED,
    elliott: { ...DEFAULT_ADVANCED.elliott, enabled: false, aiAutoComplete: false, showAiPath: false },
    harmonic: { ...DEFAULT_HARMONIC, enabled: true, fullHistory: true, maxPatterns: 50 },
    liquidity: { ...DEFAULT_LIQUIDITY, enabled: true },
  }), []);

  const symbolOptions = Object.keys(meta).filter((key) => meta[key]?.code);
  const terminalHref = `/app-next/terminal/?symbol=${symbol}&frame=${frame}`;

  return (
    <div className="obsidian-terminal four-d-shell min-h-[100dvh] bg-ink pb-28" data-khulio-page="true" data-khulio-layers="harmonic,liquidity">
      <header className="sticky top-0 z-40 border-b border-line bg-[rgba(8,10,16,.92)] backdrop-blur-md" data-khulio-header="true">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-2 px-3 py-2" dir="ltr">
          <a href={terminalHref} className="flex min-h-9 items-center rounded-lg border border-line bg-panel/80 px-2.5 text-[11px] font-bold text-slate-200" data-khulio-back="true">
            ← <span translate="no">Terminal</span>
          </a>
          <strong className="text-[13px] text-gold" translate="no">Khulio VIP</strong>
          <select
            aria-label="العملة"
            value={symbol}
            onChange={(e) => setSymbol(e.target.value)}
            className="min-h-9 rounded-lg border border-line bg-panel px-2 text-[11px] text-slate-100"
            translate="no"
            data-khulio-symbol="true"
          >
            {(symbolOptions.length ? symbolOptions : ['btc', 'eth', 'sol', 'gold']).map((key) => (
              <option key={key} value={key} translate="no">{meta[key]?.code || key.toUpperCase()}</option>
            ))}
          </select>
          <select
            aria-label="الفريم"
            value={frame}
            onChange={(e) => setFrame(e.target.value)}
            className="min-h-9 rounded-lg border border-line bg-panel px-2 text-[11px] text-slate-100"
            translate="no"
            data-khulio-frame="true"
          >
            {FRAMES.map((f) => <option key={f} value={f} translate="no">{f}</option>)}
          </select>
          <span className="text-[13px] font-black text-slate-100" translate="no" data-khulio-price="true">{fmt(price)}</span>
          <span className="rounded border border-gold/40 bg-gold/10 px-2 py-1 text-[9px] font-bold text-gold">هارمونيك + سيولة + خلاصة SMC</span>
        </div>
      </header>

      {/* Mobile: info panels as top buttons above the chart; demo stays below. */}
      <section className="mx-auto max-w-6xl px-3 pt-3 lg:hidden" data-khulio-mobile-panels="true">
        <div className="mb-2 flex items-center justify-between gap-2">
          <strong className="text-[11px] text-gold">لوحات المعلومات</strong>
          <span
            className="inline-flex items-center gap-1.5 rounded-full border px-2 py-1 text-[9px] font-bold"
            data-khulio-sniper-mini={sniper.status}
            style={{ borderColor: sniper.status === 'triggered' ? 'rgba(245,192,66,.8)' : 'var(--line)', color: sniper.status === 'triggered' ? '#FDE68A' : '#94A3B8' }}
          >
            <i className="h-1.5 w-1.5 rounded-full" style={{ background: sniper.status === 'triggered' ? '#F5C542' : sniper.status === 'armed' ? '#38BDF8' : '#64748B' }} />
            قنص: {sniper.status === 'triggered' ? 'تم الإطلاق' : sniper.status === 'armed' ? 'داخل المنطقة' : 'انتظار'}
          </span>
        </div>
        <div className="grid grid-cols-4 gap-1.5" role="tablist" aria-label="لوحات خوليو">
          {([
            ['target', 'الهدف', target ? Math.round(target.distancePct) + '%' : ''],
            ['smc', 'خلاصة', ''],
            ['liquidity', 'سيولة', liquidity ? String(Math.min(liquidity.pools.length, 99)) : ''],
            ['harmonic', 'هارمونيك', harmonics ? String(Math.min(harmonics.patterns.length, 99)) : ''],
          ] as const).map(([id, label, badge]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={panel === id}
              data-khulio-panel-btn={id}
              onClick={() => setPanel((prev) => (prev === id ? null : id))}
              className={`min-h-11 rounded-xl border px-1 text-[11px] font-black ${panel === id ? 'border-gold bg-gold/15 text-gold shadow-[inset_0_0_0_1px_rgba(255,179,0,.5)]' : 'border-line bg-panel text-slate-300'}`}
            >
              {label}{badge ? <span className="mr-1 text-[8px] text-slate-500" translate="no"> {badge}</span> : null}
            </button>
          ))}
        </div>

        {panel === 'target' && (
          <div className="fixed inset-x-2 top-2 z-[70] max-h-[58dvh] overflow-y-auto rounded-2xl border border-gold/50 bg-[rgba(11,15,26,.8)] p-3 shadow-2xl backdrop-blur-md" data-khulio-mobile-panel="target">
            <div className="mb-1 flex items-center justify-between"><strong className="text-[11px] text-gold">الهدف</strong><button type="button" data-khulio-float-close="true" onClick={() => setPanel(null)} aria-label="إغلاق" className="flex h-7 w-7 items-center justify-center rounded-lg border border-line text-slate-300">✕</button></div>
            {target ? (
              <>
                <p className="text-[11px] leading-6 text-slate-200">
                  <span translate="no">{target.school}</span> · <b translate="no">{target.label}</b> · <span translate="no">{target.direction.toUpperCase()}</span>
                </p>
                <p className="text-[9px] text-slate-500">{target.detail}</p>
                <svg viewBox="0 0 320 70" className="mt-1 w-full" role="img" aria-label="مسار التوقع">
                  <polygon points={`10,35 310,${target.direction === 'long' ? 6 : 64} 310,${target.direction === 'long' ? 18 : 52}`} fill={target.direction === 'long' ? 'rgba(245,192,66,.10)' : 'rgba(56,189,248,.10)'} />
                  <line x1="10" y1="35" x2="310" y2={target.direction === 'long' ? 12 : 58} stroke={target.direction === 'long' ? '#F5C542' : '#38BDF8'} strokeWidth="2" strokeDasharray="6 4" />
                  <circle cx="10" cy="35" r="4" fill="#FDE68A" />
                  <circle cx="310" cy={target.direction === 'long' ? 12 : 58} r="4" fill={target.direction === 'long' ? '#F5C542' : '#38BDF8'} />
                </svg>
                <dl className="grid grid-cols-4 gap-1 text-center text-[9px]">
                  {([['الدخول', target.entry], ['الوقف', target.sl], ['TP1', target.tp1], ['TP2', target.tp2]] as const).map(([label, value]) => (
                    <div key={label} className="rounded-lg border border-line bg-ink/50 px-1 py-1.5">
                      <dt className="text-slate-500">{label}</dt>
                      <dd className="font-black text-slate-100" translate="no">{fmt(value)}</dd>
                    </div>
                  ))}
                </dl>
                <p className="mt-1 text-[9px] text-slate-500">بعد الهدف <span translate="no">{target.distancePct.toFixed(2)}%</span> · TP3 <span translate="no">{fmt(target.tp3)}</span> · {sniper.text}</p>
              </>
            ) : <p className="text-[10px] text-slate-500">بانتظار نمط هارمونيك أو تجمع سيولة…</p>}
          </div>
        )}

        {panel === 'smc' && (
          <div className="fixed inset-x-2 top-2 z-[70] max-h-[58dvh] overflow-y-auto rounded-2xl border border-gold/50 bg-[rgba(11,15,26,.8)] p-3 shadow-2xl backdrop-blur-md" data-khulio-mobile-panel="smc">
            <div className="mb-1 flex items-center justify-between"><strong className="text-[11px] text-gold">خلاصة SMC</strong><button type="button" data-khulio-float-close="true" onClick={() => setPanel(null)} aria-label="إغلاق" className="flex h-7 w-7 items-center justify-center rounded-lg border border-line text-slate-300">✕</button></div>
            {smcSummary ? (
              <dl className="grid grid-cols-2 gap-1.5 text-[10px] leading-5 text-slate-300">
                <div className="rounded-lg border border-line bg-ink/50 px-2 py-1.5"><dt className="text-slate-500">انحياز البنية</dt><dd className="font-bold text-slate-100">{smcSummary.trend === 'up' ? 'صاعد' : 'هابط'} · {smcSummary.zone}</dd></div>
                <div className="rounded-lg border border-line bg-ink/50 px-2 py-1.5"><dt className="text-slate-500">آخر كسر / تحوّل</dt><dd className="font-bold text-slate-100" translate="no">{smcSummary.lastEvent ? `${smcSummary.lastEvent.type} ${fmt(smcSummary.lastEvent.price)}` : '—'}</dd></div>
                <div className="rounded-lg border border-line bg-ink/50 px-2 py-1.5"><dt className="text-slate-500">أقرب طلب</dt><dd className="font-bold text-emerald-300" translate="no">{smcSummary.nearestDemand ? fmt(smcSummary.nearestDemand.top) : '—'} <span className="text-[8px] text-slate-500">{smcSummary.demandState}</span></dd></div>
                <div className="rounded-lg border border-line bg-ink/50 px-2 py-1.5"><dt className="text-slate-500">أقرب عرض</dt><dd className="font-bold text-rose-300" translate="no">{smcSummary.nearestSupply ? fmt(smcSummary.nearestSupply.bottom) : '—'} <span className="text-[8px] text-slate-500">{smcSummary.supplyState}</span></dd></div>
                <div className="rounded-lg border border-line bg-ink/50 px-2 py-1.5"><dt className="text-slate-500">موقع السعر في النطاق</dt><dd className="font-bold text-slate-100" translate="no">{smcSummary.zonePct.toFixed(0)}% · {smcSummary.zone}</dd></div>
                <div className="rounded-lg border border-line bg-ink/50 px-2 py-1.5"><dt className="text-slate-500">آخر قمة / قاع</dt><dd className="font-bold text-slate-100" translate="no">{fmt(smcSummary.lastHigh?.price || 0)} / {fmt(smcSummary.lastLow?.price || 0)}</dd></div>
              </dl>
            ) : <p className="text-[10px] text-slate-500">جارٍ تحميل الشارت…</p>}
          </div>
        )}

        {panel === 'liquidity' && (
          <div className="fixed inset-x-2 top-2 z-[70] max-h-[58dvh] overflow-y-auto rounded-2xl border border-gold/50 bg-[rgba(11,15,26,.8)] p-3 shadow-2xl backdrop-blur-md" data-khulio-mobile-panel="liquidity">
            <div className="mb-1 flex items-center justify-between"><strong className="text-[11px] text-gold">السيولة</strong><button type="button" data-khulio-float-close="true" onClick={() => setPanel(null)} aria-label="إغلاق" className="flex h-7 w-7 items-center justify-center rounded-lg border border-line text-slate-300">✕</button></div>
            {liquidity?.pools.length ? (
              <ul className="space-y-1 text-[10px] text-slate-300">
                {[...liquidity.pools].sort((a, b) => Math.abs(a.price - price) - Math.abs(b.price - price)).slice(0, 6).map((p) => (
                  <li key={p.id} className="flex items-center justify-between gap-2 rounded-lg border border-line bg-ink/50 px-2 py-1.5">
                    <span>{p.side === 'BSL' ? 'سيولة شرائية BSL' : 'سيولة بيعية SSL'} <span className="text-slate-500" translate="no">· {p.source}</span></span>
                    <span translate="no">{fmt(p.price)}</span>
                  </li>
                ))}
              </ul>
            ) : <p className="text-[10px] text-slate-500">لا تجمعات سيولة بعد.</p>}
          </div>
        )}

        {panel === 'harmonic' && (
          <div className="fixed inset-x-2 top-2 z-[70] max-h-[58dvh] overflow-y-auto rounded-2xl border border-gold/50 bg-[rgba(11,15,26,.8)] p-3 shadow-2xl backdrop-blur-md" data-khulio-mobile-panel="harmonic">
            <div className="mb-1 flex items-center justify-between"><strong className="text-[11px] text-gold">أنماط الهارمونيك</strong><button type="button" data-khulio-float-close="true" onClick={() => setPanel(null)} aria-label="إغلاق" className="flex h-7 w-7 items-center justify-center rounded-lg border border-line text-slate-300">✕</button></div>
            {chartPatterns.length ? (
              <ul className="space-y-1 text-[10px] text-slate-300">
                {chartPatterns.slice(0, 6).map((p) => {
                  const entryMid = (p.przLow + p.przHigh) / 2;
                  const risk = Math.abs(entryMid - p.sl);
                  const rr = risk > 0 ? Math.abs(p.tp1 - entryMid) / risk : 0;
                  const tpPct = entryMid > 0 ? ((p.tp1 - entryMid) / entryMid) * 100 : 0;
                  const slPct = entryMid > 0 ? ((p.sl - entryMid) / entryMid) * 100 : 0;
                  const distPct = price > 0 ? ((entryMid - price) / price) * 100 : 0;
                  const scoreLabel = p.score >= 75 ? 'قوية' : p.score >= 60 ? 'متوسطة' : 'ضعيفة';
                  const pKey = chartHarmonicKey(p);
                  return (
                  <li key={pKey}>
                    <button
                      type="button"
                      data-khulio-harmonic-focus={pKey}
                      aria-pressed={focusHarmonic === pKey}
                      onClick={() => focusPattern(pKey)}
                      className={`flex w-full flex-col gap-0.5 rounded-lg border px-2 py-1.5 text-right ${focusHarmonic === pKey ? 'border-gold bg-gold/15 text-gold' : 'border-line bg-ink/50'}`}
                    >
                      <span className="flex w-full items-center justify-between gap-2">
                        <span className="font-bold" translate="no">{p.direction === 'bull' ? '▲ شراء' : '▼ بيع'} · {p.name}</span>
                        <span className="flex items-center gap-1">
                          <span translate="no" className={`rounded px-1 text-[8px] font-bold ${p.score >= 75 ? 'bg-emerald-500/15 text-emerald-300' : p.score >= 60 ? 'bg-amber-500/15 text-amber-300' : 'bg-rose-500/15 text-rose-300'}`}>{Math.round(p.score)}% {scoreLabel}</span>
                          <span translate="no" className={rr >= 1.5 ? 'text-emerald-300' : 'text-amber-300'}>عائد/مخاطرة {rr.toFixed(1)}</span>
                        </span>
                      </span>
                      <span className="text-[9px] text-slate-400">
                        {p.direction === 'bull' ? 'شراء عند الارتداد من منطقة الانعكاس' : 'بيع عند الارتداد من منطقة الانعكاس'}
                      </span>
                      <span className="grid grid-cols-3 gap-1 pt-0.5 text-center text-[8px]">
                        <span className="rounded border border-line px-1 py-0.5"><span className="block text-slate-500">دخول</span><b className="text-slate-100" translate="no">{fmt(p.przLow)}–{fmt(p.przHigh)}</b></span>
                        <span className="rounded border border-emerald-400/30 px-1 py-0.5"><span className="block text-slate-500">هدف</span><b className="text-emerald-300" translate="no">{fmt(p.tp1)} {tpPct >= 0 ? '+' : ''}{tpPct.toFixed(1)}%</b></span>
                        <span className="rounded border border-rose-400/30 px-1 py-0.5"><span className="block text-slate-500">وقف</span><b className="text-rose-300" translate="no">{fmt(p.sl)} {slPct >= 0 ? '+' : ''}{slPct.toFixed(1)}%</b></span>
                      </span>
                      <span className="text-[9px] text-slate-500">
                        {p.completed
                          ? '✓ اكتمل عند D — راقب الارتداد من المنطقة'
                          : `⏳ السعر ${distPct >= 0 ? 'أسفل' : 'فوق'} المنطقة بـ ${Math.abs(distPct).toFixed(1)}%`}
                        {' '}· {p.passCount}/{p.checkCount} شروط · {p.tier}
                      </span>
                    </button>
                  </li>
                  );
                })}
              </ul>
            ) : <p className="text-[10px] text-slate-500">لا أنماط مطابقة حاليًا.</p>}
            {chartPatterns.length > 0 && (
              <p className="mt-1 text-[8px] leading-4 text-slate-500">النسبة = توافق النسب الهندسية للنموذج وليست احتمال ربح · عائد/مخاطرة = الهدف ÷ المخاطرة · اضغط أي نمط لعرضه على الشارت</p>
            )}
          </div>
        )}
      </section>

      <main className="mx-auto grid max-w-6xl gap-3 p-3 lg:grid-cols-[1.7fr_1fr]">
        <section className="overflow-hidden rounded-2xl border border-line bg-panel" data-khulio-chart-wrap="true">
          <div className="flex items-center justify-between border-b border-line px-3 py-2">
            <strong className="text-[11px] text-slate-200" translate="no">{meta[symbol]?.code || symbol.toUpperCase()} · {frame}</strong>
            <div className="flex items-center gap-1">
              <button type="button" data-khulio-drawing-toggle="true" onClick={() => setDrawOpen(true)} aria-label="أدوات الرسم" className={`min-h-8 rounded-lg border px-2 text-[10px] font-bold ${drawingTool ? 'border-gold bg-gold/15 text-gold' : 'border-line text-slate-300'}`}>✏️</button>
              <button type="button" data-khulio-drawing-undo="true" onClick={() => setDrawingUndoToken((v) => v + 1)} aria-label="تراجع" className="min-h-8 rounded-lg border border-line px-2 text-[10px] font-bold text-slate-300">↩</button>
              {selectedDrawingId && (
                <>
                  <button type="button" data-khulio-drawing-color="true" aria-label="لون" onClick={() => { const palette = ['#F5C042', '#22D3EE', '#34D399', '#FB7185', '#A78BFA', '#E2E8F0']; const idx = Math.max(0, palette.indexOf(drawingStyle.color)); setDrawingStyle((p) => ({ ...p, color: palette[(idx + 1) % palette.length] })); setDrawingRestyleToken((v) => v + 1); }} className="min-h-8 rounded-lg border border-line px-2 text-[10px]">🎨</button>
                  <button type="button" data-khulio-drawing-lock="true" aria-label="قفل" onClick={() => setDrawingLockToken((v) => v + 1)} className="min-h-8 rounded-lg border border-line px-2 text-[10px]">🔒</button>
                  <button type="button" data-khulio-drawing-hide="true" aria-label="إخفاء" onClick={() => setDrawingHideSelectedToken((v) => v + 1)} className="min-h-8 rounded-lg border border-line px-2 text-[10px]">👁</button>
                  <button type="button" data-khulio-drawing-delete="true" aria-label="حذف" onClick={() => setDrawingDeleteSelectedToken((v) => v + 1)} className="min-h-8 rounded-lg border border-rose-400/40 px-2 text-[10px] text-rose-300">🗑</button>
                </>
              )}
              <button
                type="button"
                onClick={() => setFitToken((n) => n + 1)}
                className="min-h-8 rounded-lg border border-line px-2.5 text-[10px] font-bold text-slate-300"
                data-khulio-fit="true"
              >
                ملاءمة الكل
              </button>
            </div>
          </div>
          <div className="relative h-[54dvh] min-h-[340px] lg:h-[62dvh]" data-khulio-chart="true">
            <GannamoChart
              symbol={symbol} frame={frame} mode="ghannamo"
              cfg={DEFAULT_GPL} smcCfg={DEFAULT_SMC} gannCfg={{ ...DEFAULT_GANN, showSq9: false, showFan: false, sq9SolarEnabled: false, sq9Pivots: [], fanPivots: [] }}
              layers={KHULIO_LAYERS} manualPivot={null} pivotPicker={false}
              gannPicker={null} onAddSq9Pivot={() => {}} onAddFanPivot={() => {}}
              autoAnchorKind={null} autoAnchorSeq={0}
              meta={meta} daily={daily} ephemeris={ephemeris}
              onToggleLayer={() => {}} onOpenSettings={() => {}} onManualPivot={() => {}}
              orderFlow={KHULIO_ORDER_FLOW}
              advanced={advanced} market={null}
              fitRequest={fitToken} disableAstro declutter focusHarmonic={focusHarmonic}
              drawingTool={drawingTool} drawingMagnet={drawingMagnet} drawingStyle={drawingStyle}
              drawingUndoToken={drawingUndoToken} drawingsClearToken={drawingsClearToken}
              drawingsHiddenToken={drawingsHiddenToken} drawingCancelToken={drawingCancelToken}
              drawingRestyleToken={drawingRestyleToken} drawingDeleteSelectedToken={drawingDeleteSelectedToken}
              drawingHideSelectedToken={drawingHideSelectedToken} drawingLockToken={drawingLockToken}
              onCancelDrawing={() => setDrawingTool(null)}
              onDrawingSelect={(id) => setSelectedDrawingId(id)}
              onDrawingPlaced={() => setDrawingTool(null)}
              drawingsPanelOpen={drawOpen}
              onPrice={setLivePrice}
              onChartBars={(next) => setBarsLite((prev) => {
                const a = prev[prev.length - 1]; const b = next[next.length - 1];
                if (prev.length === next.length && a?.ts === b?.ts && a?.c === b?.c) return prev;
                return next;
              })}
              t={(key) => (ar as Record<string, string>)[key] ?? key}
            />
          </div>
        </section>

        <DrawingToolsPanel
          open={drawOpen}
          onClose={() => setDrawOpen(false)}
          active={drawingTool}
          onPick={(tool) => { setDrawingTool(tool); setDrawingStyle({ color: DRAWING_TOOL_COLORS[tool] || '#F5C042', width: 2, dash: false }); }}
          magnet={drawingMagnet}
          onToggleMagnet={() => setDrawingMagnet((v) => !v)}
          onHideAll={() => setDrawingsHiddenToken((v) => v + 1)}
          onClearAll={() => setDrawingsClearToken((v) => v + 1)}
          lang="ar"
        />

        <aside className="space-y-3">
          <div className="hidden space-y-3 lg:block" data-khulio-desktop-cards="true">
          <section className="rounded-2xl border border-line bg-card/60 p-3" data-smc-summary="true">
            <h2 className="mb-2 text-[12px] font-black text-gold">خلاصة SMC</h2>
            {smcSummary ? (
              <dl className="grid grid-cols-2 gap-1.5 text-[10px] leading-5 text-slate-300">
                <div className="rounded-lg border border-line bg-ink/50 px-2 py-1.5">
                  <dt className="text-slate-500">انحياز البنية</dt>
                  <dd className="font-bold text-slate-100">{smcSummary.trend === 'up' ? 'صاعد' : 'هابط'} · {smcSummary.zone}</dd>
                </div>
                <div className="rounded-lg border border-line bg-ink/50 px-2 py-1.5">
                  <dt className="text-slate-500">آخر كسر / تحوّل</dt>
                  <dd className="font-bold text-slate-100" translate="no">{smcSummary.lastEvent ? `${smcSummary.lastEvent.type} ${fmt(smcSummary.lastEvent.price)}` : '—'}</dd>
                </div>
                <div className="rounded-lg border border-line bg-ink/50 px-2 py-1.5">
                  <dt className="text-slate-500">أقرب طلب أسفل</dt>
                  <dd className="font-bold text-emerald-300" translate="no">{smcSummary.nearestDemand ? fmt(smcSummary.nearestDemand.top) : '—'} <span className="text-[8px] text-slate-500">{smcSummary.demandState}</span></dd>
                </div>
                <div className="rounded-lg border border-line bg-ink/50 px-2 py-1.5">
                  <dt className="text-slate-500">أقرب عرض أعلى</dt>
                  <dd className="font-bold text-rose-300" translate="no">{smcSummary.nearestSupply ? fmt(smcSummary.nearestSupply.bottom) : '—'} <span className="text-[8px] text-slate-500">{smcSummary.supplyState}</span></dd>
                </div>
                <div className="rounded-lg border border-line bg-ink/50 px-2 py-1.5">
                  <dt className="text-slate-500">موقع السعر في النطاق</dt>
                  <dd className="font-bold text-slate-100" translate="no">{smcSummary.zonePct.toFixed(0)}% · {smcSummary.zone}</dd>
                </div>
                <div className="rounded-lg border border-line bg-ink/50 px-2 py-1.5">
                  <dt className="text-slate-500">آخر قمة / قاع</dt>
                  <dd className="font-bold text-slate-100" translate="no">{fmt(smcSummary.lastHigh?.price || 0)} / {fmt(smcSummary.lastLow?.price || 0)}</dd>
                </div>
              </dl>
            ) : <p className="text-[10px] text-slate-500">جارٍ تحميل الشارت…</p>}
          </section>

          <section className="rounded-2xl border border-gold/40 bg-card/60 p-3" data-khulio-target="true">
            <h2 className="mb-1 text-[12px] font-black text-gold">الهدف المستقبلي — أقرب مدرسة</h2>
            {target ? (
              <>
                <p className="text-[11px] leading-6 text-slate-200">
                  <span translate="no">{target.school}</span> · <b translate="no">{target.label}</b>
                  {' '}· <span translate="no">{target.direction.toUpperCase()}</span>
                </p>
                <p className="text-[9px] text-slate-500">{target.detail}</p>
                <svg viewBox="0 0 320 90" className="mt-2 w-full" role="img" aria-label="مسار التوقع" data-khulio-projection="true">
                  <polygon
                    points={`10,45 310,${target.direction === 'long' ? 8 : 82} 310,${target.direction === 'long' ? 22 : 68}`}
                    fill={target.direction === 'long' ? 'rgba(245,192,66,.10)' : 'rgba(56,189,248,.10)'}
                  />
                  <line x1="10" y1="45" x2="310" y2={target.direction === 'long' ? 15 : 75} stroke={target.direction === 'long' ? '#F5C542' : '#38BDF8'} strokeWidth="2" strokeDasharray="6 4" />
                  <circle cx="10" cy="45" r="4" fill="#FDE68A" />
                  <circle cx="310" cy={target.direction === 'long' ? 15 : 75} r="4" fill={target.direction === 'long' ? '#F5C542' : '#38BDF8'} />
                </svg>
                <dl className="mt-1 grid grid-cols-4 gap-1 text-center text-[9px]">
                  {([['الدخول', target.entry], ['الوقف', target.sl], ['TP1', target.tp1], ['TP2', target.tp2]] as const).map(([label, value]) => (
                    <div key={label} className="rounded-lg border border-line bg-ink/50 px-1 py-1.5">
                      <dt className="text-slate-500">{label}</dt>
                      <dd className="font-black text-slate-100" translate="no">{fmt(value)}</dd>
                    </div>
                  ))}
                </dl>
                <p className="mt-1 text-[9px] text-slate-500">
                  بعد الهدف <span translate="no">{target.distancePct.toFixed(2)}%</span> من السعر الحي · TP3 <span translate="no">{fmt(target.tp3)}</span>
                </p>
              </>
            ) : <p className="text-[10px] text-slate-500">بانتظار نمط هارمونيك أو تجمع سيولة…</p>}
          </section>

          <section
            className="rounded-2xl border p-3"
            data-khulio-sniper={sniper.status}
            style={{ borderColor: sniper.status === 'triggered' ? 'rgba(245,192,66,.7)' : 'var(--line)', background: sniper.status === 'triggered' ? 'rgba(245,192,66,.08)' : undefined }}
          >
            <h2 className="mb-1 text-[12px] font-black text-gold">قناص خوليو</h2>
            <p className="text-[10px] leading-5 text-slate-300">{sniper.text}</p>
          </section>

          <section className="rounded-2xl border border-line bg-card/60 p-3" data-khulio-harmonics="true">
            <h2 className="mb-1.5 text-[11px] font-black text-gold">أنماط هارمونيك نشطة</h2>
            {chartPatterns.length ? (
              <ul className="space-y-1 text-[10px] text-slate-300">
                {chartPatterns.slice(0, 5).map((p) => {
                  const entryMid = (p.przLow + p.przHigh) / 2;
                  const risk = Math.abs(entryMid - p.sl);
                  const rr = risk > 0 ? Math.abs(p.tp1 - entryMid) / risk : 0;
                  const tpPct = entryMid > 0 ? ((p.tp1 - entryMid) / entryMid) * 100 : 0;
                  const slPct = entryMid > 0 ? ((p.sl - entryMid) / entryMid) * 100 : 0;
                  const distPct = price > 0 ? ((entryMid - price) / price) * 100 : 0;
                  const scoreLabel = p.score >= 75 ? 'قوية' : p.score >= 60 ? 'متوسطة' : 'ضعيفة';
                  const pKey = chartHarmonicKey(p);
                  return (
                  <li key={pKey}>
                    <button
                      type="button"
                      data-khulio-harmonic-focus={pKey}
                      aria-pressed={focusHarmonic === pKey}
                      onClick={() => focusPattern(pKey)}
                      className={`flex w-full flex-col gap-0.5 rounded-lg border px-2 py-1.5 text-right ${focusHarmonic === pKey ? 'border-gold bg-gold/15 text-gold' : 'border-line bg-ink/50'}`}
                    >
                      <span className="flex w-full items-center justify-between gap-2">
                        <span className="font-bold" translate="no">{p.direction === 'bull' ? '▲ شراء' : '▼ بيع'} · {p.name}</span>
                        <span className="flex items-center gap-1">
                          <span translate="no" className={`rounded px-1 text-[8px] font-bold ${p.score >= 75 ? 'bg-emerald-500/15 text-emerald-300' : p.score >= 60 ? 'bg-amber-500/15 text-amber-300' : 'bg-rose-500/15 text-rose-300'}`}>{Math.round(p.score)}% {scoreLabel}</span>
                          <span translate="no" className={rr >= 1.5 ? 'text-emerald-300' : 'text-amber-300'}>عائد/مخاطرة {rr.toFixed(1)}</span>
                        </span>
                      </span>
                      <span className="text-[9px] text-slate-400">
                        {p.direction === 'bull' ? 'شراء عند الارتداد من منطقة الانعكاس' : 'بيع عند الارتداد من منطقة الانعكاس'}
                      </span>
                      <span className="grid grid-cols-3 gap-1 pt-0.5 text-center text-[8px]">
                        <span className="rounded border border-line px-1 py-0.5"><span className="block text-slate-500">دخول</span><b className="text-slate-100" translate="no">{fmt(p.przLow)}–{fmt(p.przHigh)}</b></span>
                        <span className="rounded border border-emerald-400/30 px-1 py-0.5"><span className="block text-slate-500">هدف</span><b className="text-emerald-300" translate="no">{fmt(p.tp1)} {tpPct >= 0 ? '+' : ''}{tpPct.toFixed(1)}%</b></span>
                        <span className="rounded border border-rose-400/30 px-1 py-0.5"><span className="block text-slate-500">وقف</span><b className="text-rose-300" translate="no">{fmt(p.sl)} {slPct >= 0 ? '+' : ''}{slPct.toFixed(1)}%</b></span>
                      </span>
                      <span className="text-[9px] text-slate-500">
                        {p.completed
                          ? '✓ اكتمل عند D — راقب الارتداد من المنطقة'
                          : `⏳ السعر ${distPct >= 0 ? 'أسفل' : 'فوق'} المنطقة بـ ${Math.abs(distPct).toFixed(1)}%`}
                        {' '}· {p.passCount}/{p.checkCount} شروط · {p.tier}
                      </span>
                    </button>
                  </li>
                  );
                })}
              </ul>
            ) : <p className="text-[10px] text-slate-500">لا أنماط مطابقة حاليًا.</p>}
            {chartPatterns.length > 0 && (
              <p className="mt-1 text-[8px] leading-4 text-slate-500">النسبة = توافق النسب الهندسية للنموذج وليست احتمال ربح · عائد/مخاطرة = الهدف ÷ المخاطرة · اضغط أي نمط لعرضه على الشارت</p>
            )}
          </section>

          <section className="rounded-2xl border border-line bg-card/60 p-3" data-khulio-liquidity="true">
            <h2 className="mb-1.5 text-[11px] font-black text-gold">تجمعات السيولة الأقرب</h2>
            {liquidity?.pools.length ? (
              <ul className="space-y-1 text-[10px] text-slate-300">
                {[...liquidity.pools].sort((a, b) => Math.abs(a.price - price) - Math.abs(b.price - price)).slice(0, 5).map((p) => (
                  <li key={p.id} className="flex items-center justify-between gap-2 rounded-lg border border-line bg-ink/50 px-2 py-1.5">
                    <span translate="no">{p.side} · {p.source}</span>
                    <span translate="no">{fmt(p.price)}</span>
                  </li>
                ))}
              </ul>
            ) : <p className="text-[10px] text-slate-500">لا تجمعات بعد.</p>}
          </section>
          </div>

          <DemoTrading
            symbol={symbol}
            livePrice={price}
            lang="ar"
            signal={target ? { entry: target.entry, sl: target.sl, tp1: target.tp1, direction: target.direction } : null}
          />
          <p className="text-[9px] leading-4 text-slate-500">
            صفحة تعليمية تجريبية — الأهداف سيناريوهات مقاسة تاريخيًا وليست توصية تداول أو وعدًا بالربح.
          </p>
        </aside>
      </main>
    </div>
  );
}
