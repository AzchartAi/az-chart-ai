'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  loadJournal, settleJournalFromOrders, type JournalEntry, type JournalOrderLike,
} from '@/lib/decisionJournal';
import { SCHOOL_LABEL_AR, schoolOf, summarizeLearning, type BucketStat } from '@/lib/learning';
import { demoMultiplier } from '@/lib/useDemoAccount';

interface Props {
  orders: JournalOrderLike[];
  lang: 'ar' | 'en';
}

function pct(x: number): string { return `${Math.round(x * 100)}%`; }

function Sparkline({ points }: { points: number[] }) {
  if (points.length < 2) return null;
  const w = 220, h = 36, pad = 2;
  const min = Math.min(...points), max = Math.max(...points);
  const span = max - min || 1;
  const path = points.map((v, i) => {
    const x = pad + (i / (points.length - 1)) * (w - pad * 2);
    const y = h - pad - ((v - min) / span) * (h - pad * 2);
    return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(' ');
  const up = points[points.length - 1] >= points[0];
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="h-9 w-full" preserveAspectRatio="none" aria-hidden="true">
      <path d={path} fill="none" stroke={up ? '#34d399' : '#fb7185'} strokeWidth="1.6" />
    </svg>
  );
}

function BucketRows({ rows, ar }: { rows: BucketStat[]; ar: boolean }) {
  if (!rows.length) return <p className="text-[9px] text-slate-500">{ar ? 'لا نتائج بعد.' : 'No outcomes yet.'}</p>;
  return (
    <div className="space-y-1">
      {rows.slice(0, 6).map((r) => (
        <div key={r.key} className="flex items-center gap-2 text-[9px]">
          <span className="w-20 shrink-0 truncate font-bold text-slate-300" translate="no">
            {SCHOOL_LABEL_AR[r.key as keyof typeof SCHOOL_LABEL_AR] ?? r.key}
          </span>
          <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-700/60">
            <span
              className={`block h-full rounded-full ${r.prob >= 0.55 ? 'bg-emerald-400' : r.prob <= 0.45 ? 'bg-rose-400' : 'bg-amber-400'}`}
              style={{ width: `${Math.round(r.prob * 100)}%` }}
            />
          </span>
          <span className="w-16 shrink-0 text-end tabular-nums text-slate-400" translate="no">
            {r.n} · {pct(r.prob)}
          </span>
        </div>
      ))}
    </div>
  );
}

export default function BotAnalytics({ orders, lang }: Props) {
  const ar = lang === 'ar';
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    // Settle any orders that just closed, then read the journal.
    settleJournalFromOrders(orders, demoMultiplier);
    setEntries(loadJournal());
    const sync = () => setEntries(loadJournal());
    window.addEventListener('az:decision-journal', sync);
    return () => window.removeEventListener('az:decision-journal', sync);
  }, [orders]);

  const s = useMemo(() => summarizeLearning(entries), [entries]);

  return (
    <div className="mt-2 rounded-xl border border-emerald-400/30 bg-emerald-400/5 p-2" data-analytics-section="true">
      <button
        type="button"
        data-analytics-toggle="true"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between gap-2 text-start"
      >
        <strong className="text-[11px] text-emerald-200">
          📈 {ar ? 'أداء البوت والتعلم الذاتي' : 'Bot performance & learning'}
        </strong>
        <span className="flex items-center gap-1.5">
          <span className="rounded border border-line bg-ink/50 px-1.5 py-0.5 text-[9px] font-bold text-slate-200" translate="no">
            {s.settled} {ar ? 'صفقة' : 'trades'}
          </span>
          <span className={`grid h-5 w-5 place-items-center rounded-md border text-[10px] font-black ${s.grade === 'A' || s.grade === 'B' ? 'border-emerald-400/60 text-emerald-300' : s.grade === 'C' ? 'border-amber-400/60 text-amber-300' : 'border-rose-400/60 text-rose-300'}`} data-analytics-grade="true">
            {s.grade}
          </span>
          <span className="text-[10px] text-slate-400">{open ? '▲' : '▼'}</span>
        </span>
      </button>

      {open && (
        <div className="mt-2 space-y-2" data-analytics-body="true">
          {/* KPI row */}
          <div className="grid grid-cols-4 gap-1 text-center">
            {[
              { k: ar ? 'نجاح' : 'Win', v: s.settled ? pct(s.winRate) : '—', tone: s.winRate >= 0.5 ? 'text-emerald-300' : 'text-rose-300' },
              { k: ar ? 'صفقات' : 'Trades', v: String(s.settled), tone: 'text-slate-100' },
              { k: ar ? 'متوسط R' : 'Avg R', v: s.avgR ? s.avgR.toFixed(2) : '—', tone: s.avgR >= 0 ? 'text-emerald-300' : 'text-rose-300' },
              { k: ar ? 'Profit F.' : 'PF', v: s.profitFactor ? s.profitFactor.toFixed(2) : '—', tone: s.profitFactor >= 1 ? 'text-emerald-300' : 'text-rose-300' },
            ].map((c) => (
              <div key={c.k} className="rounded-lg border border-line bg-ink/50 px-1 py-1.5">
                <div className={`text-[12px] font-black tabular-nums ${c.tone}`} translate="no">{c.v}</div>
                <div className="text-[8px] text-slate-500">{c.k}</div>
              </div>
            ))}
          </div>

          {/* Equity curve */}
          {s.equity.length >= 2 && (
            <div className="rounded-lg border border-line bg-ink/40 p-1.5">
              <div className="mb-0.5 flex items-center justify-between text-[8px] text-slate-500">
                <span>{ar ? 'منحنى العدالة (P&L تراكمي)' : 'Equity curve (cumulative P&L)'}</span>
                <span className={s.netPnl >= 0 ? 'text-emerald-300' : 'text-rose-300'} translate="no">{s.netPnl >= 0 ? '+' : ''}{s.netPnl}</span>
              </div>
              <Sparkline points={s.equity.map((p) => p.equity)} />
            </div>
          )}

          <p className="rounded border border-line bg-ink/40 px-2 py-1 text-[8px] leading-4 text-slate-400">
            {s.gradeNoteAr}
          </p>

          {/* By school */}
          <div className="rounded-lg border border-line bg-ink/40 p-2">
            <p className="mb-1 text-[9px] font-bold text-slate-300">{ar ? 'نسبة النجاح المتوقعة حسب المدرسة (Bayesian)' : 'Expected win rate by school (Bayesian)'}</p>
            <BucketRows rows={s.bySchool} ar={ar} />
          </div>

          {/* By regime + direction */}
          <div className="grid grid-cols-2 gap-1.5">
            <div className="rounded-lg border border-line bg-ink/40 p-2">
              <p className="mb-1 text-[8px] font-bold text-slate-400">{ar ? 'حسب حالة السوق' : 'By regime'}</p>
              {s.byRegime.length ? s.byRegime.slice(0, 4).map((r) => (
                <div key={r.key} className="flex justify-between text-[8px] text-slate-400" translate="no">
                  <span className="truncate">{r.key}</span><span>{r.n} · {pct(r.prob)}</span>
                </div>
              )) : <p className="text-[8px] text-slate-600">—</p>}
            </div>
            <div className="rounded-lg border border-line bg-ink/40 p-2">
              <p className="mb-1 text-[8px] font-bold text-slate-400">{ar ? 'حسب الاتجاه' : 'By side'}</p>
              {s.byDirection.length ? s.byDirection.map((r) => (
                <div key={r.key} className="flex justify-between text-[8px] text-slate-400" translate="no">
                  <span>{r.key === 'long' ? (ar ? 'شراء' : 'Long') : (ar ? 'بيع' : 'Short')}</span>
                  <span>{r.n} · {pct(r.prob)}</span>
                </div>
              )) : <p className="text-[8px] text-slate-600">—</p>}
            </div>
          </div>

          {/* Recent outcomes */}
          {entries.filter((e) => e.outcome).slice(0, 5).map((e) => (
            <div key={e.id} className="flex items-center justify-between gap-2 rounded border border-line bg-ink/50 px-2 py-1 text-[8px]">
              <span className="truncate text-slate-400" translate="no">
                {e.direction.toUpperCase()} {e.symbol.toUpperCase()} · {SCHOOL_LABEL_AR[schoolOf(e.strategyId)]} · {e.regime}
              </span>
              <span className={`shrink-0 font-bold tabular-nums ${e.outcome!.pnl >= 0 ? 'text-emerald-300' : 'text-rose-300'}`} translate="no">
                {e.outcome!.pnl >= 0 ? '+' : ''}{e.outcome!.pnl}
                {e.outcome!.rMultiple != null ? ` · ${e.outcome!.rMultiple}R` : ''}
              </span>
            </div>
          ))}

          <p className="text-[8px] leading-4 text-slate-600">
            {ar
              ? 'النسب تقدير إحصائي تعليمي من صفقاتك الورقية فقط — ليست نصيحة استثمارية. العينات الصغيرة تُعامل بحذر عبر انكماش Bayesian نحو المتوسط.'
              : 'Rates are educational statistical estimates from your paper trades only — not financial advice. Small samples are Bayesian-shrunk toward the mean.'}
          </p>
        </div>
      )}
    </div>
  );
}
