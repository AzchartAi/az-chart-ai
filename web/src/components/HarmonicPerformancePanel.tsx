'use client';

import { useEffect, useMemo, useState } from 'react';
import { archiveStats } from '@/lib/harmonicArchive';

export interface SchoolStatRow {
  school: string;
  label: string;
  totalSetups: number;
  winRate: number;
  avgRr: number;
  expectancy: number;
  profitFactor: number;
  medianMfeR: number;
}

interface Props {
  onClose: () => void;
  lang: 'ar' | 'en';
  /** Measured stats of the schools on the chart (same engine as the pills). */
  schools?: SchoolStatRow[];
}

interface PlaceboStat {
  found: number;
  n: number; tp: number; sl: number; pending: number;
  winRate: number; avgRR: number; chance: number; expectancyNet: number;
}
interface PlaceboResult { real: PlaceboStat; placebo: PlaceboStat; ratio: number }

/**
 * Pattern performance from the device archive: every detected harmonic is
 * stored by timestamp, later bars resolve it (target / invalidation), and
 * this window shows the measured result. Numbers, not promises.
 */
export default function HarmonicPerformancePanel({ onClose, lang, schools = [] }: Props) {
  const ar = lang === 'ar';
  const stats = useMemo(() => archiveStats(), []);
  // Placebo run: the chart owns the bars, so the request goes there and the
  // answer comes back as an event.
  const [placebo, setPlacebo] = useState<PlaceboResult | null>(null);
  const [placeboBusy, setPlaceboBusy] = useState(false);
  useEffect(() => {
    const onResult = (event: Event) => {
      setPlacebo((event as CustomEvent<PlaceboResult | null>).detail || null);
      setPlaceboBusy(false);
    };
    window.addEventListener('az:harmonic-placebo-result', onResult as EventListener);
    return () => window.removeEventListener('az:harmonic-placebo-result', onResult as EventListener);
  }, []);
  const totals = stats.reduce(
    (acc, s) => ({
      total: acc.total + s.total, tp: acc.tp + s.tp, sl: acc.sl + s.sl, pending: acc.pending + s.pending,
      rr: acc.rr + s.avgRR * s.total, chance: acc.chance + s.chance * s.total,
      net: acc.net + s.expectancyNet * s.total,
    }),
    { total: 0, tp: 0, sl: 0, pending: 0, rr: 0, chance: 0, net: 0 },
  );
  const decided = totals.tp + totals.sl;
  const winRate = decided ? totals.tp / decided : 0;
  const avgRR = totals.total ? totals.rr / totals.total : 0;
  const chance = totals.total ? totals.chance / totals.total : 0;
  const expectancyNet = totals.total ? totals.net / totals.total : 0;
  const pct = (v: number) => `${Math.round(v * 100)}%`;
  const r = (v: number) => `${v >= 0 ? '+' : ''}${v.toFixed(2)}R`;
  return (
    <div
      data-harmonic-perf="true"
      dir={ar ? 'rtl' : 'ltr'}
      className="fixed inset-x-2 top-2 z-[86] max-h-[72dvh] overflow-y-auto rounded-2xl border border-gold/50 bg-[rgba(11,15,26,.9)] p-3 shadow-2xl backdrop-blur-md"
    >
      <div className="mb-2 flex items-center justify-between">
        <strong className="text-[12px] font-black text-gold">{ar ? '📈 أداء الأنماط' : '📈 Pattern performance'}</strong>
        <button type="button" data-harmonic-perf-close="true" aria-label={ar ? 'إغلاق' : 'Close'} onClick={onClose} className="grid h-8 w-8 place-items-center rounded-full border border-gold/50 bg-panel/80 text-gold">✕</button>
      </div>

      <div className="mb-2 grid grid-cols-4 gap-1.5 text-center text-[9px]">
        {([
          [ar ? 'أنماط' : 'Patterns', String(totals.total)],
          [ar ? 'نسبة النجاح' : 'Win rate', decided ? pct(winRate) : '—'],
          [ar ? 'الحظ' : 'Chance', decided ? pct(chance) : '—'],
          [ar ? 'صافي التوقع' : 'Net expectancy', decided ? r(expectancyNet) : '—'],
        ] as const).map(([label, value]) => (
          <div key={label} className="rounded-lg border border-line bg-ink/50 px-1 py-1.5">
            <div className="text-slate-500">{label}</div>
            <b className="text-[11px] text-slate-100" translate="no">{value}</b>
          </div>
        ))}
      </div>

      {stats.length ? (
        <table className="w-full text-[9px]">
          <thead className="text-slate-500">
            <tr>
              <th className="p-1 text-right font-bold">{ar ? 'النمط' : 'Pattern'}</th>
              <th className="p-1 font-bold">{ar ? 'عدد' : 'N'}</th>
              <th className="p-1 font-bold">{ar ? 'هدف' : 'TP'}</th>
              <th className="p-1 font-bold">{ar ? 'إبطال' : 'SL'}</th>
              <th className="p-1 font-bold">{ar ? 'نجاح' : 'Win'}</th>
              <th className="p-1 font-bold">{ar ? 'حظ' : 'Chance'}</th>
              <th className="p-1 font-bold">{ar ? 'صافي' : 'Net'}</th>
              <th className="p-1 font-bold">{ar ? 'شموع' : 'Bars'}</th>
            </tr>
          </thead>
          <tbody>
            {stats.map((s) => (
              <tr key={s.name} data-perf-row={s.name} className="border-t border-line/40">
                <td className="p-1 font-bold text-slate-200" translate="no">{s.name}</td>
                <td className="p-1 text-center text-slate-300" translate="no">{s.total}</td>
                <td className="p-1 text-center text-emerald-300" translate="no">{s.tp}</td>
                <td className="p-1 text-center text-rose-300" translate="no">{s.sl}</td>
                <td className="p-1 text-center text-slate-200" translate="no">{s.tp + s.sl ? pct(s.winRate) : '—'}</td>
                <td className="p-1 text-center text-slate-400" translate="no">{s.tp + s.sl ? pct(s.chance) : '—'}</td>
                <td className={`p-1 text-center ${s.expectancyNet >= 0 ? 'text-emerald-300' : 'text-rose-300'}`} translate="no">{s.tp + s.sl ? r(s.expectancyNet) : '—'}</td>
                <td className="p-1 text-center text-slate-400" translate="no">{s.avgBars || '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p className="rounded-lg border border-line bg-ink/50 p-3 text-center text-[10px] text-slate-500">
          {ar ? 'لا نتائج بعد — شغّل الهارمونيك على الشارت ليُسجَّل كل نمط ظهر ويُحسب نتاجه لاحقًا.' : 'No results yet — enable harmonics on the chart so patterns are archived and resolved.'}
        </p>
      )}

      {schools.length > 0 && (
        <div className="mt-2" data-school-stats="true">
          <div className="mb-1 text-[9px] font-black text-gold">{ar ? 'المدارس (من محرك التحليل)' : 'Schools (analysis engine)'}</div>
          <table className="w-full text-[9px]">
            <thead className="text-slate-500">
              <tr>
                <th className="p-1 text-right font-bold">{ar ? 'المدرسة' : 'School'}</th>
                <th className="p-1 font-bold">{ar ? 'عدد' : 'N'}</th>
                <th className="p-1 font-bold">{ar ? 'نجاح' : 'Win'}</th>
                <th className="p-1 font-bold">{ar ? 'حظ' : 'Chance'}</th>
                <th className="p-1 font-bold">{ar ? 'توقع' : 'Exp'}</th>
                <th className="p-1 font-bold">{ar ? 'صافي' : 'Net'}</th>
                <th className="p-1 font-bold">PF</th>
              </tr>
            </thead>
            <tbody>
              {schools.map((s) => {
                const chance = s.avgRr > 0 ? 1 / (1 + s.avgRr) : 0;
                const net = s.expectancy - 0.02;
                return (
                  <tr key={s.school} data-school-stat-row={s.school} className="border-t border-line/40">
                    <td className="p-1 font-bold text-slate-200">{s.label}</td>
                    <td className="p-1 text-center text-slate-300" translate="no">{s.totalSetups}</td>
                    <td className="p-1 text-center text-slate-200" translate="no">{pct(s.winRate / 100)}</td>
                    <td className="p-1 text-center text-slate-400" translate="no">{pct(chance)}</td>
                    <td className="p-1 text-center text-slate-300" translate="no">{r(s.expectancy)}</td>
                    <td className={`p-1 text-center ${net >= 0 ? 'text-emerald-300' : 'text-rose-300'}`} translate="no">{r(net)}</td>
                    <td className="p-1 text-center text-slate-300" translate="no">{s.profitFactor.toFixed(2)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <p className="mt-1 text-[8px] leading-4 text-slate-500">
            {ar
              ? 'من نفس المحرك الذي يرسم أهداف المدارس على التاريخ المحمّل: النجاح = نسبة الصفقات التي بلغت هدفها الأول قبل الوقف. الحظ = نسبة متوقعة من مسافات الهدف والوقف وحدها. صافي = التوقع بعد 0.02R تكلفة.'
              : 'Same engine as the school targets, measured on loaded history; chance from target/stop geometry; net after 0.02R cost.'}
          </p>
        </div>
      )}

      <div className="mt-2 rounded-lg border border-line bg-ink/40 p-2" data-placebo-box="true">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[9px] font-bold text-slate-300">{ar ? 'هل النسب هي المهمة؟' : 'Do the ratios matter?'}</span>
          <button
            type="button"
            data-placebo-run="true"
            disabled={placeboBusy}
            onClick={() => { setPlaceboBusy(true); window.dispatchEvent(new CustomEvent('az:harmonic-placebo')); }}
            className="min-h-7 rounded-lg border border-gold/50 px-2 text-[9px] font-bold text-gold disabled:opacity-50"
          >
            {placeboBusy ? (ar ? 'جارٍ الحساب…' : 'Running…') : (ar ? 'اختبار النسب العشوائية ×0.9' : 'Placebo ratios ×0.9')}
          </button>
        </div>
        {placebo && (
          <div className="mt-1 grid grid-cols-2 gap-1 text-[8px]" translate="no">
            <div data-placebo-real="true" className="rounded border border-line px-1.5 py-1 text-slate-300">
              {ar ? 'الحقيقي' : 'Real'} ({placebo.real.found}) · {placebo.real.n ? pct(placebo.real.winRate) : '—'} · {ar ? 'حظ' : 'chance'} {placebo.real.n ? pct(placebo.real.chance) : '—'} · {placebo.real.n ? r(placebo.real.expectancyNet) : '—'}
            </div>
            <div data-placebo-value="true" className="rounded border border-line px-1.5 py-1 text-slate-400">
              ×{placebo.ratio} ({placebo.placebo.found}) · {placebo.placebo.n ? pct(placebo.placebo.winRate) : '—'} · {ar ? 'حظ' : 'chance'} {placebo.placebo.n ? pct(placebo.placebo.chance) : '—'} · {placebo.placebo.n ? r(placebo.placebo.expectancyNet) : '—'}
            </div>
          </div>
        )}
      </div>

      <p className="mt-2 text-[8px] leading-4 text-slate-500">
        {ar
          ? 'القياس من أرشيف جهازك: كل نمط محفوظ بزمنه، والنتيجة تُحسب من شمعة الكشف (لا من D) حتى لا نستخدم معلومة لم تكن متاحة، وفي نفس الشمعة الإبطال يُحسب أولًا احتياطًا. «الحظ» = نسبة الفوز المتوقعة من مسافات الهدف والوقف وحدها (وقف ÷ (هدف + وقف)) — أي رقم نجاح يجب أن يتجاوزها ليعني شيئًا. «صافي» = التوقع بعد خصم تكلفة التداول (0.02%). إحصاء وليس وعدًا بأرباح.'
          : 'Measured from your device archive: each pattern is stored by time and resolved against the bars that followed (stop wins a tie inside one bar). Averages are statistics, not a profit promise.'}
      </p>
    </div>
  );
}
