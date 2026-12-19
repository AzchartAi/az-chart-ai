'use client';

import { useMemo } from 'react';
import { archiveStats } from '@/lib/harmonicArchive';

interface Props {
  onClose: () => void;
  lang: 'ar' | 'en';
}

/**
 * Pattern performance from the device archive: every detected harmonic is
 * stored by timestamp, later bars resolve it (target / invalidation), and
 * this window shows the measured result. Numbers, not promises.
 */
export default function HarmonicPerformancePanel({ onClose, lang }: Props) {
  const ar = lang === 'ar';
  const stats = useMemo(() => archiveStats(), []);
  const totals = stats.reduce(
    (acc, s) => ({ total: acc.total + s.total, tp: acc.tp + s.tp, sl: acc.sl + s.sl, pending: acc.pending + s.pending, rr: acc.rr + s.avgRR * s.total }),
    { total: 0, tp: 0, sl: 0, pending: 0, rr: 0 },
  );
  const decided = totals.tp + totals.sl;
  const winRate = decided ? totals.tp / decided : 0;
  const avgRR = totals.total ? totals.rr / totals.total : 0;
  const expectancy = winRate * avgRR - (1 - winRate);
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
          [ar ? 'متوسط العائد' : 'Avg RR', avgRR ? avgRR.toFixed(2) : '—'],
          [ar ? 'التوقع' : 'Expectancy', decided ? r(expectancy) : '—'],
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
              <th className="p-1 font-bold">{ar ? 'معلق' : 'Open'}</th>
              <th className="p-1 font-bold">{ar ? 'نجاح' : 'Win'}</th>
              <th className="p-1 font-bold">{ar ? 'توقع' : 'Exp'}</th>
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
                <td className="p-1 text-center text-slate-500" translate="no">{s.pending}</td>
                <td className="p-1 text-center text-slate-200" translate="no">{s.tp + s.sl ? pct(s.winRate) : '—'}</td>
                <td className={`p-1 text-center ${s.expectancy >= 0 ? 'text-emerald-300' : 'text-rose-300'}`} translate="no">{s.tp + s.sl ? r(s.expectancy) : '—'}</td>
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

      <p className="mt-2 text-[8px] leading-4 text-slate-500">
        {ar
          ? 'القياس من أرشيف جهازك: كل نمط محفوظ بزمنه، والنتيجة تُحسب من الشموع التي جاءت بعده (الهدف أولًا، وفي نفس الشمعة الإبطال يُحسب أولًا احتياطًا). المتوسطات إحصاء واقعي وليست وعدًا بأرباح.'
          : 'Measured from your device archive: each pattern is stored by time and resolved against the bars that followed (stop wins a tie inside one bar). Averages are statistics, not a profit promise.'}
      </p>
    </div>
  );
}
