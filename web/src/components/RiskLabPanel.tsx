'use client';

import { useEffect, useMemo, useState } from 'react';
import type { JournalEntry } from '@/lib/decisionJournal';
import {
  HARD_MAX_RISK_FRAC,
  analyzeRiskSizing,
  loadRiskApply,
  monteCarloR,
  saveRiskApply,
  walkForwardR,
} from '@/lib/riskLab';

interface Props {
  entries: JournalEntry[];
  lang: 'ar' | 'en';
}

function pct(value: number, digits = 1): string {
  if (!Number.isFinite(value)) return '—';
  return `${(value * 100).toFixed(digits)}%`;
}

function retPct(multiplier: number): string {
  if (!Number.isFinite(multiplier)) return '—';
  const v = (multiplier - 1) * 100;
  return `${v >= 0 ? '+' : ''}${v.toFixed(1)}%`;
}

export default function RiskLabPanel({ entries, lang }: Props) {
  const ar = lang === 'ar';
  const [apply, setApply] = useState(false);

  useEffect(() => {
    setApply(loadRiskApply());
    const sync = () => setApply(loadRiskApply());
    window.addEventListener('az:risk-settings', sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener('az:risk-settings', sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const outcomes = useMemo(() => entries
    .filter((e) => e.outcome)
    .map((e) => {
      const o = e.outcome!;
      const r = Number.isFinite(o.rMultiple)
        ? Number(o.rMultiple)
        : (e.riskUsd && e.riskUsd > 0 ? o.pnl / e.riskUsd : NaN);
      return { r, at: o.closedAt || e.at };
    })
    .filter((o) => Number.isFinite(o.r)), [entries]);

  const sizing = useMemo(() => analyzeRiskSizing(outcomes, HARD_MAX_RISK_FRAC), [outcomes]);
  const mc = useMemo(
    () => monteCarloR(outcomes.map((o) => o.r), { riskFrac: HARD_MAX_RISK_FRAC, paths: 1000, trades: 100 }),
    [outcomes],
  );
  const wf = useMemo(() => walkForwardR(outcomes), [outcomes]);

  const toggleApply = () => {
    const next = !apply;
    setApply(next);
    saveRiskApply(next);
    try { window.dispatchEvent(new CustomEvent('az:risk-settings')); } catch { /* noop */ }
  };

  const applyDisabled = !sizing.enough || !sizing.edgePositive || sizing.recommendedFrac <= 0;

  return (
    <div className="rounded-lg border border-violet-400/30 bg-violet-400/5 p-2" data-risk-lab="true">
      <div className="flex items-center justify-between gap-2">
        <p className="text-[9px] font-bold text-violet-200">
          🧪 {ar ? 'مختبر المخاطرة: Kelly + استهداف التقلب + Monte Carlo' : 'Risk lab: Kelly + vol target + Monte Carlo'}
        </p>
        <button
          type="button"
          data-risk-apply="true"
          aria-pressed={apply}
          disabled={applyDisabled}
          onClick={toggleApply}
          title={applyDisabled
            ? (ar ? 'يحتاج 20 نتيجة على الأقل مع حافة موجبة' : 'Needs ≥20 outcomes and positive edge')
            : undefined}
          className={`shrink-0 rounded border px-1.5 py-0.5 text-[8px] font-bold disabled:cursor-not-allowed disabled:opacity-40 ${
            apply ? 'border-emerald-400/60 bg-emerald-500/15 text-emerald-200' : 'border-line text-slate-400'
          }`}
        >
          {apply ? (ar ? 'الحجم المقترح مطبّق ✓' : 'Suggested size ON ✓') : (ar ? 'تطبيق الحجم المقترح' : 'Apply suggested size')}
        </button>
      </div>

      <p className="mt-0.5 text-[8px] leading-4 text-slate-500">
        {ar
          ? 'كل الأرقام تعليمية من سجل R الخاص بك. سقف المخاطرة الصلب 1.25% من الرصيد لكل صفقة؛ الاقتراح يصغّر الحجم فقط ولا يلمس وقف 1.5R أو بوابات الدفعة.'
          : 'All figures are educational from your own R ledger. Hard risk cap is 1.25% of balance per trade; the suggestion only shrinks size and never touches the 1.5R stop or batch gates.'}
      </p>

      <div className="mt-1.5 grid grid-cols-2 gap-1.5" data-kelly="true">
        <div className="rounded border border-line bg-ink/50 p-1.5">
          <p className="text-[8px] font-bold text-slate-400">{ar ? 'Kelly / العائد' : 'Kelly / edge'}</p>
          <div className="mt-1 space-y-0.5 text-[8px] text-slate-300" translate="no">
            <div className="flex justify-between"><span className="text-slate-500">n</span><b>{sizing.n}</b></div>
            <div className="flex justify-between"><span className="text-slate-500">{ar ? 'نجاح' : 'Win'}</span><b>{pct(sizing.winRate, 0)}</b></div>
            <div className="flex justify-between"><span className="text-slate-500">b</span><b>{sizing.payoff.toFixed(2)}R</b></div>
            <div className="flex justify-between"><span className="text-slate-500">Kelly</span><b>{pct(sizing.kellyRawFrac, 1)}</b></div>
            <div className="flex justify-between"><span className="text-slate-500">¼ Kelly</span><b>{pct(sizing.kellyQuarterFrac, 2)}</b></div>
          </div>
        </div>
        <div className="rounded border border-line bg-ink/50 p-1.5">
          <p className="text-[8px] font-bold text-slate-400">{ar ? 'استهداف التقلب' : 'Vol target'}</p>
          <div className="mt-1 space-y-0.5 text-[8px] text-slate-300" translate="no">
            <div className="flex justify-between"><span className="text-slate-500">{ar ? 'صفقات/سنة' : 'Trades/yr'}</span><b>{Math.round(sizing.tradesPerYear)}</b></div>
            <div className="flex justify-between"><span className="text-slate-500">{ar ? 'تقلب حالي' : 'Vol now'}</span><b>{pct(sizing.volAnnualAtCurrent, 0)}</b></div>
            <div className="flex justify-between"><span className="text-slate-500">{ar ? 'هدف سنوي' : 'Target'}</span><b>15%</b></div>
            <div className="flex justify-between"><span className="text-slate-500">{ar ? 'مقترح' : 'Suggested'}</span><b className={sizing.recommendedFrac > 0 ? 'text-emerald-300' : 'text-rose-300'}>{pct(sizing.recommendedFrac, 2)}</b></div>
            <div className="flex justify-between"><span className="text-slate-500">{ar ? 'السقف' : 'Hard cap'}</span><b>{pct(HARD_MAX_RISK_FRAC, 2)}</b></div>
          </div>
        </div>
      </div>

      {!sizing.enough && (
        <p className="mt-1 rounded border border-amber-400/30 bg-amber-400/10 px-1.5 py-1 text-[8px] leading-4 text-amber-200" data-risk-insufficient="true">
          {sizing.reasons[0]}
        </p>
      )}
      {sizing.enough && !sizing.edgePositive && (
        <p className="mt-1 rounded border border-rose-400/30 bg-rose-400/10 px-1.5 py-1 text-[8px] text-rose-200">
          {sizing.reasons[0]}
        </p>
      )}
      {apply && sizing.enough && sizing.edgePositive && (
        <p className="mt-1 rounded border border-emerald-400/30 bg-emerald-400/10 px-1.5 py-1 text-[8px] text-emerald-200" data-risk-applied-note="true">
          {ar
            ? `الدفعات الجديدة ستخاطر بـ ${pct(sizing.recommendedFrac, 2)} بدل 1.25% — الصفقات القديمة لا تتغير.`
            : `New batches risk ${pct(sizing.recommendedFrac, 2)} instead of 1.25% — existing orders are unchanged.`}
        </p>
      )}

      <div className="mt-1.5 rounded border border-line bg-ink/50 p-1.5" data-mc="true">
        <div className="flex items-center justify-between gap-2">
          <p className="text-[8px] font-bold text-slate-400">
            🎲 {ar ? 'محاكاة Monte Carlo (1000 مسار × 100 صفقة)' : 'Monte Carlo (1000 paths × 100 trades)'}
          </p>
          <span className="text-[7px] text-slate-600" translate="no">1.25% R</span>
        </div>
        <div className="mt-1 grid grid-cols-3 gap-1 text-center">
          {[
            [ar ? 'النهاية (وسيط)' : 'Median final', retPct(mc.medianFinal)],
            [ar ? 'P5–P95' : 'P5–P95', `${retPct(mc.p05Final)} / ${retPct(mc.p95Final)}`],
            [ar ? 'نجاح المسار' : 'Profit prob', pct(mc.profitProbability, 0)],
            [ar ? 'متوسط DD' : 'Median DD', pct(mc.medianMaxDrawdown, 0)],
            [ar ? 'أسوأ DD 95%' : 'P95 DD', pct(mc.p95MaxDrawdown, 0)],
            [ar ? 'خطر الانهيار' : 'Ruin prob', pct(mc.ruinProbability, 1)],
          ].map(([label, value]) => (
            <div key={label} className="rounded bg-panel/60 px-1 py-1">
              <div className={`text-[9px] font-black tabular-nums ${label.includes('انهيار') || label.includes('Ruin') ? 'text-rose-300' : 'text-slate-100'}`} translate="no">{value}</div>
              <div className="mt-0.5 text-[7px] text-slate-500">{label}</div>
            </div>
          ))}
        </div>
        <p className="mt-1 text-[7px] leading-3 text-slate-600">
          {ar
            ? 'إعادة أخذ عينات من نفس نتائج R مع الاستبدال؛ ليست تنبؤًا سعريًا ولا تأخذ تغير النظام أو الارتباط الكامل في الحساب.'
            : 'Resamples your observed R values with replacement; not a price forecast and does not model regime change or full correlation.'}
        </p>
      </div>

      <div className="mt-1.5 rounded border border-line bg-ink/50 p-1.5" data-wf="true">
        <div className="flex items-center justify-between gap-2">
          <p className="text-[8px] font-bold text-slate-400">
            🧭 {ar ? 'Walk-forward (تدريب 60% / اختبار 20% متحرك)' : 'Walk-forward (60% train / rolling 20% test)'}
          </p>
          <span className={`rounded border px-1 text-[7px] font-bold ${wf.consistency >= 0.6 ? 'border-emerald-400/40 text-emerald-300' : 'border-amber-400/40 text-amber-300'}`} translate="no">
            {wf.folds.length ? `${Math.round(wf.consistency * 100)}%` : '—'}
          </span>
        </div>
        {!wf.enough ? (
          <p className="mt-1 text-[8px] text-slate-600">
            {ar ? 'تحتاج 12 نتيجة زمنية على الأقل لفحص استقرار خارج العينة.' : 'Needs ≥12 time-ordered outcomes for an out-of-sample check.'}
          </p>
        ) : (
          <div className="mt-1 space-y-0.5">
            {wf.folds.slice(0, 4).map((f, i) => (
              <div key={f.start} data-wf-fold={i} className="flex items-center justify-between gap-2 text-[7px] text-slate-400" translate="no">
                <span>#{i + 1} · {f.trainN}→{f.testN}</span>
                <span>Train {f.trainAvgR.toFixed(2)}R</span>
                <span className={f.testAvgR > 0 ? 'text-emerald-300' : 'text-rose-300'}>Test {f.testAvgR.toFixed(2)}R</span>
                <span className={f.holds ? 'text-emerald-300' : 'text-amber-300'}>{f.holds ? '✓' : '⚠'}</span>
              </div>
            ))}
            <p className="text-[7px] text-slate-600">
              {ar ? 'متوسط R خارج العينة' : 'Mean out-of-sample R'}: <b className={wf.avgTestR > 0 ? 'text-emerald-300' : 'text-rose-300'}>{wf.avgTestR.toFixed(2)}R</b>
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
