'use client';

import { useMemo, useState } from 'react';

interface BarLite { ts?: number; c: number; h: number; l: number; v?: number }

interface Props {
  bars: BarLite[];
  price: number;
  onClose: () => void;
  lang: 'ar' | 'en';
}

const MANUAL_KEY = 'az-bubble-manual-v1';

/**
 * Bubble conditions (owner request, after GannChart's five signs):
 * the measurable signs are computed from the bars, the contextual ones are
 * the user's own judgement. Deliberately no verdict: a bubble is not a timing
 * signal, and this card never pretends otherwise.
 */
export default function BubbleConditionsCard({ bars, price, onClose, lang }: Props) {
  const ar = lang === 'ar';
  const [manual, setManual] = useState<Record<string, boolean>>(() => {
    try { return JSON.parse(window.localStorage.getItem(MANUAL_KEY) || '{}') as Record<string, boolean>; } catch { return {}; }
  });
  const toggleManual = (id: string) => setManual((prev) => {
    const next = { ...prev, [id]: !prev[id] };
    try { window.localStorage.setItem(MANUAL_KEY, JSON.stringify(next)); } catch { /* optional */ }
    return next;
  });

  const computed = useMemo(() => {
    const closes = bars.map((b) => b.c).filter((v) => Number.isFinite(v));
    const highs = bars.map((b) => b.h).filter((v) => Number.isFinite(v));
    const lows = bars.map((b) => b.l).filter((v) => Number.isFinite(v));
    const last = price > 0 ? price : (closes[closes.length - 1] || 0);
    // ATR(14) on the tail.
    let atr = 0;
    const from = Math.max(1, bars.length - 14);
    for (let i = from; i < bars.length; i += 1) {
      atr += Math.max(bars[i].h - bars[i].l, Math.abs(bars[i].h - bars[i - 1].c), Math.abs(bars[i].l - bars[i - 1].c));
    }
    atr = bars.length > from ? atr / (bars.length - from) : 0;
    // Near-vertical: strong linear fit plus a move far larger than noise.
    let r2 = 0;
    let moveVsNoise = 0;
    const n = Math.min(20, closes.length);
    if (n >= 6 && atr > 0) {
      const ys = closes.slice(-n);
      const mx = (n - 1) / 2;
      const my = ys.reduce((a, b) => a + b, 0) / n;
      let sxy = 0; let sxx = 0; let syy = 0;
      ys.forEach((y, i) => { sxy += (i - mx) * (y - my); sxx += (i - mx) ** 2; syy += (y - my) ** 2; });
      const slope = sxx > 0 ? sxy / sxx : 0;
      r2 = syy > 0 ? (sxy * sxy) / (sxx * syy) : 0;
      moveVsNoise = atr > 0 ? Math.abs(slope * (n - 1)) / atr : 0;
    }
    const vertical = r2 >= 0.75 && moveVsNoise >= 2.2;
    // Extension: distance from the long average.
    const maLen = Math.min(200, closes.length);
    const ma = maLen ? closes.slice(-maLen).reduce((a, b) => a + b, 0) / maLen : 0;
    const extensionPct = ma > 0 ? ((last - ma) / ma) * 100 : 0;
    const lastHigh = highs.length ? Math.max(...highs.slice(-Math.min(120, highs.length))) : 0;
    const lastLow = lows.length ? Math.min(...lows.slice(-Math.min(120, lows.length))) : 0;
    return { atr, r2, moveVsNoise, vertical, extensionPct, lastHigh, lastLow };
  }, [bars, price]);

  const rows: Array<{ id: string; label: string; state: boolean | null; detail: string; manual?: boolean }> = [
    { id: 'story', label: ar ? 'قصة جديدة «ستغيّر العالم»' : 'New "world-changing" story', state: Boolean(manual.story), detail: ar ? 'حكمك أنت' : 'your call', manual: true },
    { id: 'debt', label: ar ? 'ديون ومال سهل' : 'Debt and easy money', state: Boolean(manual.debt), detail: ar ? 'حكمك أنت' : 'your call', manual: true },
    { id: 'newBuyers', label: ar ? 'مشترون جدد لم يستثمروا قبل' : 'First-time buyers', state: Boolean(manual.newBuyers), detail: ar ? 'حكمك أنت' : 'your call', manual: true },
    { id: 'vertical', label: ar ? 'الشارت شبه عمودي' : 'Near-vertical chart', state: computed.vertical, detail: ar ? `خطية ${Math.round(computed.r2 * 100)}% · الحركة ${computed.moveVsNoise.toFixed(1)}× ATR` : `R² ${Math.round(computed.r2 * 100)}% · move ${computed.moveVsNoise.toFixed(1)}× ATR` },
    { id: 'extension', label: ar ? 'ممتد بعيدًا عن متوسطه الطويل' : 'Extended vs long average', state: computed.extensionPct >= 25, detail: `${computed.extensionPct >= 0 ? '+' : ''}${computed.extensionPct.toFixed(1)}% ${ar ? 'من متوسط 200' : 'vs MA200'}` },
    { id: 'greaterFool', label: ar ? 'تشتري لتبيعها لغيرك' : 'Buying to sell to someone else', state: Boolean(manual.greaterFool), detail: ar ? 'حكمك أنت' : 'your call', manual: true },
  ];
  const onCount = rows.filter((r) => r.state).length;

  return (
    <div
      data-bubble-card="true"
      dir={ar ? 'rtl' : 'ltr'}
      className="fixed inset-x-2 top-2 z-[86] max-h-[72dvh] overflow-y-auto rounded-2xl border border-gold/50 bg-[rgba(11,15,26,.9)] p-3 shadow-2xl backdrop-blur-md"
    >
      <div className="mb-2 flex items-center justify-between">
        <strong className="text-[12px] font-black text-gold">{ar ? '🫧 شروط الفقاعة' : '🫧 Bubble conditions'}</strong>
        <button type="button" data-bubble-close="true" aria-label={ar ? 'إغلاق' : 'Close'} onClick={onClose} className="grid h-8 w-8 place-items-center rounded-full border border-gold/50 bg-panel/80 text-gold">✕</button>
      </div>

      <div className="mb-2 rounded-lg border border-line bg-ink/50 px-2 py-1.5 text-[9px] text-slate-300" data-bubble-count={onCount}>
        {ar
          ? `${onCount} من ${rows.length} علامات حاضرة. الفقاعة ليست موعدًا: العلامات تصف سخونة السوق، لا وقت الانفجار.`
          : `${onCount} of ${rows.length} signs present. A bubble is not a timing signal.`}
      </div>

      <ul className="space-y-1 text-[10px]">
        {rows.map((r) => (
          <li key={r.id} data-bubble-row={r.id} data-bubble-on={r.state ? 'true' : 'false'} className="flex items-center gap-2 rounded-lg border border-line bg-ink/40 px-2 py-1.5">
            <span className={`h-2 w-2 shrink-0 rounded-full ${r.state ? 'bg-amber-300' : 'bg-slate-600'}`} aria-hidden="true" />
            <span className="min-w-0 flex-1 truncate text-slate-200">{r.label}</span>
            <span className="shrink-0 text-[8px] text-slate-500" translate="no">{r.detail}</span>
            {r.manual ? (
              <button
                type="button"
                data-bubble-toggle={r.id}
                aria-pressed={Boolean(r.state)}
                onClick={() => toggleManual(r.id)}
                className={`flex h-6 w-11 shrink-0 items-center rounded-full border transition ${r.state ? 'border-amber-300 bg-amber-500/70' : 'border-line bg-slate-700/70'}`}
              >
                <span className={`absolute h-4 w-4 rounded-full bg-white transition-all ${r.state ? 'translate-x-6' : 'translate-x-1'}`} style={{ position: 'relative' }} />
              </button>
            ) : (
              <span className={`shrink-0 rounded px-1 text-[8px] font-bold ${r.state ? 'bg-amber-500/15 text-amber-300' : 'bg-slate-700/40 text-slate-400'}`}>{r.state ? (ar ? 'نعم' : 'yes') : (ar ? 'لا' : 'no')}</span>
            )}
          </li>
        ))}
      </ul>

      <p className="mt-2 text-[8px] leading-4 text-slate-500">
        {ar
          ? 'العلامات المميزة «حكمك أنت» تُحفظ على جهازك. العلامات المحسوبة من شموعك الحالية فقط: ميل الشارت مقابل تقلبه، وبعده عن متوسطه الطويل. نطاق 120 شمعة: أعلى/أدنى مرصود للمراجعة.'
          : 'Manual signs are stored on your device; computed signs use your current bars only.'}
      </p>
    </div>
  );
}
