'use client';

import { useEffect, useMemo, useState } from 'react';
import type { Bar } from '@/lib/gann';
import { DEFAULT_SMC, computeSmc } from '@/lib/smc';
import { DEFAULT_HARMONIC, detectHarmonics } from '@/lib/harmonics';
import { DEFAULT_LIQUIDITY, detectLiquidity } from '@/lib/liquidity';

/**
 * Khulio mode info dock: four buttons (target · SMC summary · liquidity ·
 * harmonic) that open floating glass windows over the terminal chart.
 * Same panels as the former standalone Khulio page, now inside the terminal
 * (owner: Khulio IS the terminal, restricted to HRM + SMC).
 */

interface Target {
  school: string;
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

type PanelId = 'target' | 'smc' | 'liquidity' | 'harmonic';

interface Props {
  /** Chart bars as the terminal holds them (no open: previous close is used). */
  bars: Array<{ ts?: number; c: number; h: number; l: number; v?: number }>;
  price: number;
  focus: string | null;
  onFocus: (key: string | null) => void;
}

export default function KhulioInfoDock({ bars: barsLite, price, focus, onFocus }: Props) {
  const [panel, setPanel] = useState<PanelId | null>(null);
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

  // Chart-published patterns: the list must reference exactly the patterns the
  // chart draws (tapping a row renders that pattern on the chart).
  type ChartPattern = { name: string; direction: string; score: number; passCount: number; checkCount: number; tier: string; przLow: number; przHigh: number; przMid: number; tp1: number; tp2: number; sl: number; completed: boolean; dPrice: number };
  const [chartPatterns, setChartPatterns] = useState<ChartPattern[]>([]);
  useEffect(() => {
    let last = '';
    const read = () => {
      const raw = document.querySelector('#chart-canvas [data-scan-stage]')?.getAttribute('data-visible-patterns');
      if (raw && raw !== last) {
        last = raw;
        try { const parsed = JSON.parse(raw); if (Array.isArray(parsed)) setChartPatterns(parsed); } catch { /* keep previous list */ }
      }
    };
    read();
    const id = window.setInterval(read, 1200);
    return () => window.clearInterval(id);
  }, []);
  const chartHarmonicKey = (p: ChartPattern) => `${p.name}|${p.direction}|${Math.round(p.dPrice * 100) / 100}`;
  // Future targets only (owner): a pattern stays listed while price has not
  // reached its PRZ yet. No size / range filtering: even a wide zone that
  // reaches back to an older top or bottom is a valid forward projection.
  const futurePatterns = useMemo(() => chartPatterns.filter((p) => {
    if (!(price > 0)) return true;
    const przLow = Math.min(p.przLow, p.przHigh);
    const przHigh = Math.max(p.przLow, p.przHigh);
    return p.direction === 'bull' ? przHigh < price : przLow > price;
  }), [chartPatterns, price]);
  const focusPattern = (key: string) => {
    onFocus(focus === key ? null : key);
    document.querySelector('#chart-canvas')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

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
      zonePct,
      zone: zonePct < 35 ? 'خصم Discount' : zonePct > 65 ? 'علاوة Premium' : 'منتصف النطاق',
    };
  }, [smc, price, bars]);

  const target = useMemo<Target | null>(() => {
    if (!price) return null;
    const candidates: Target[] = [];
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

  const tabs: Array<[PanelId, string, string]> = [
    ['target', 'الهدف', target ? `${Math.round(target.distancePct)}%` : ''],
    ['smc', 'خلاصة', ''],
    ['liquidity', 'سيولة', liquidity ? String(Math.min(liquidity.pools.length, 99)) : ''],
    ['harmonic', 'هارمونيك', futurePatterns.length ? String(Math.min(futurePatterns.length, 99)) : ''],
  ];

  const floatBox = 'fixed inset-x-2 top-2 z-[70] max-h-[58dvh] overflow-y-auto rounded-2xl border border-gold/50 bg-[rgba(11,15,26,.8)] p-3 shadow-2xl backdrop-blur-md';
  const header = (title: string, id: PanelId) => (
    <div className="mb-1 flex items-center justify-between">
      <strong className="text-[11px] text-gold">{title}</strong>
      <button type="button" data-khulio-float-close={id} onClick={() => setPanel(null)} aria-label="إغلاق" className="flex h-7 w-7 items-center justify-center rounded-lg border border-line text-slate-300">✕</button>
    </div>
  );

  return (
    <div className="px-1 pt-1" data-khulio-info-dock="true">
      <div className="grid grid-cols-4 gap-1.5" role="tablist" aria-label="لوحات خوليو">
        {tabs.map(([id, label, badge]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={panel === id}
            data-khulio-panel-btn={id}
            onClick={() => setPanel((prev) => (prev === id ? null : id))}
            className={`min-h-10 rounded-xl border px-1 text-[11px] font-black ${panel === id ? 'border-gold bg-gold/15 text-gold shadow-[inset_0_0_0_1px_rgba(255,179,0,.5)]' : 'border-line bg-panel text-slate-300'}`}
          >
            {label}{badge ? <span className="mr-1 text-[8px] text-slate-500" translate="no"> {badge}</span> : null}
          </button>
        ))}
      </div>

      {panel === 'target' && (
        <div className={floatBox} data-khulio-mobile-panel="target">
          {header('الهدف', 'target')}
          {target ? (
            <>
              <p className="text-[11px] leading-6 text-slate-200">
                <span translate="no">{target.school}</span> · <b translate="no">{target.label}</b> · <span translate="no">{target.direction.toUpperCase()}</span>
              </p>
              <p className="text-[9px] text-slate-500">{target.detail}</p>
              <dl className="mt-1 grid grid-cols-4 gap-1 text-center text-[9px]">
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
        <div className={floatBox} data-khulio-mobile-panel="smc">
          {header('خلاصة SMC', 'smc')}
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
        <div className={floatBox} data-khulio-mobile-panel="liquidity">
          {header('السيولة', 'liquidity')}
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
        <div className={floatBox} data-khulio-mobile-panel="harmonic">
          {header('أنماط الهارمونيك', 'harmonic')}
          {futurePatterns.length ? (
            <ul className="space-y-1 text-[10px] text-slate-300">
              {futurePatterns.slice(0, 6).map((p) => {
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
                      aria-pressed={focus === pKey}
                      onClick={() => focusPattern(pKey)}
                      className={`flex w-full flex-col gap-0.5 rounded-lg border px-2 py-1.5 text-right ${focus === pKey ? 'border-gold bg-gold/15 text-gold' : 'border-line bg-ink/50'}`}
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
          ) : <p className="text-[10px] text-slate-500">لا أنماط مستقبلية حاليًا — كل النماذج وصلها السعر أو لم تتكون بعد.</p>}
          {futurePatterns.length > 0 && (
            <p className="mt-1 text-[8px] leading-4 text-slate-500">أهداف مستقبلية فقط: الأنماط التي لم يصلها السعر بعد · النسبة = توافق النسب الهندسية وليست احتمال ربح · عائد/مخاطرة = الهدف ÷ المخاطرة · اضغط أي نمط لعرضه على الشارت</p>
          )}
        </div>
      )}
    </div>
  );
}
