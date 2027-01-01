'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  loadJournal, resetJournalOutcomes, settleJournalFromOrders,
  type JournalEntry, type JournalOrderLike,
} from '@/lib/decisionJournal';
import {
  SCHOOL_LABEL_AR, learnedAdjustment, loadLearningApply, saveLearningApply,
  schoolOf, summarizeLearning, type BucketStat, type SchoolKey,
} from '@/lib/learning';
import { demoMultiplier } from '@/lib/useDemoAccount';
import RiskLabPanel from './RiskLabPanel';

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
            {SCHOOL_LABEL_AR[r.key as SchoolKey] ?? r.key}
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

function csvCell(v: unknown): string {
  const s = v == null ? '' : String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

function exportCsv(entries: JournalEntry[]) {
  const header = [
    'id', 'at', 'symbol', 'frame', 'strategyId', 'school', 'direction', 'entry', 'sl', 'tp1',
    'score', 'decision', 'regime', 'overridden', 'outcomeStatus', 'pnl', 'rMultiple', 'closedAt', 'closeReason',
  ];
  const rows = entries.map((e) => [
    e.id, new Date(e.at).toISOString(), e.symbol, e.frame || '', e.strategyId || '',
    schoolOf(e.strategyId), e.direction, e.entry, e.sl, e.tp1, e.score, e.decision, e.regime,
    e.overridden ? 'yes' : 'no', e.outcome?.status || '', e.outcome?.pnl ?? '',
    e.outcome?.rMultiple ?? '', e.outcome?.closedAt ? new Date(e.outcome.closedAt).toISOString() : '',
    e.outcome?.closeReason || '',
  ]);
  const csv = [header, ...rows].map((r) => r.map(csvCell).join(',')).join('\n');
  try {
    const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `az-bot-journal-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  } catch { /* download optional */ }
}

export default function BotAnalytics({ orders, lang }: Props) {
  const ar = lang === 'ar';
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [open, setOpen] = useState(false);
  const [apply, setApply] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [resetMsg, setResetMsg] = useState('');

  useEffect(() => {
    // Settle any orders that just closed, then read the journal.
    settleJournalFromOrders(orders, demoMultiplier);
    setEntries(loadJournal());
    setApply(loadLearningApply());
    const sync = () => setEntries(loadJournal());
    const syncLearning = () => setApply(loadLearningApply());
    window.addEventListener('az:decision-journal', sync);
    window.addEventListener('az:learning-settings', syncLearning);
    window.addEventListener('storage', syncLearning);
    return () => {
      window.removeEventListener('az:decision-journal', sync);
      window.removeEventListener('az:learning-settings', syncLearning);
      window.removeEventListener('storage', syncLearning);
    };
  }, [orders]);

  const s = useMemo(() => summarizeLearning(entries), [entries]);

  // Reliability cells = school × regime with at least one settled outcome.
  const cells = useMemo(() => {
    const keys = new Map<string, { school: SchoolKey; regime: string }>();
    for (const e of entries) {
      if (!e.outcome) continue;
      const school = schoolOf(e.strategyId);
      const regime = e.regime || 'unknown';
      keys.set(`${school}|${regime}`, { school, regime });
    }
    return [...keys.values()]
      .map(({ school, regime }) => ({ school, regime, adj: learnedAdjustment(entries, school, regime) }))
      .sort((a, b) => Number(b.adj.active) - Number(a.adj.active) || b.adj.n - a.adj.n);
  }, [entries]);

  // Auto (untouched / decision=auto) vs manual (review-approved or user-edited).
  const autoVsManual = useMemo(() => {
    const stat = (rows: JournalEntry[]) => {
      const settled = rows.filter((e) => e.outcome);
      const wins = settled.filter((e) => e.outcome!.status === 'win').length;
      const pnl = settled.reduce((a, e) => a + (e.outcome!.pnl || 0), 0);
      return { n: settled.length, wins, winRate: settled.length ? wins / settled.length : 0, pnl: Math.round(pnl * 100) / 100 };
    };
    const autoRows = entries.filter((e) => e.decision === 'auto' && !e.overridden);
    const manualRows = entries.filter((e) => e.decision !== 'auto' || e.overridden);
    return { auto: stat(autoRows), manual: stat(manualRows) };
  }, [entries]);

  const toggleApply = () => {
    const next = !apply;
    setApply(next);
    saveLearningApply(next);
    try { window.dispatchEvent(new CustomEvent('az:learning-settings')); } catch { /* noop */ }
  };

  const resetLearning = () => {
    const n = resetJournalOutcomes();
    setConfirmReset(false);
    setResetMsg(ar ? `تم مسح نتائج التعلم (${n} سجل) — البداية من جديد.` : `Learning outcomes reset (${n} rows).`);
    setEntries(loadJournal());
  };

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
            {s.settled > 0 && (
              <span className="ms-1 text-slate-500" translate="no">
                · best {s.bestR}R / worst {s.worstR}R
              </span>
            )}
          </p>

          {/* Auto vs manual */}
          <div className="grid grid-cols-2 gap-1.5" data-auto-vs-manual="true">
            {([
              ['auto', ar ? 'تلقائي (بدون تعديل)' : 'Auto (no edit)', autoVsManual.auto],
              ['manual', ar ? 'يدوي / معدّل' : 'Manual / edited', autoVsManual.manual],
            ] as const).map(([key, label, st]) => (
              <div key={key} className="rounded-lg border border-line bg-ink/40 px-2 py-1.5" data-avm={key}>
                <div className="text-[8px] font-bold text-slate-400">{label}</div>
                <div className="mt-0.5 flex items-baseline justify-between gap-1 text-[9px]">
                  <span className="font-black text-slate-100" translate="no">{st.n ? pct(st.winRate) : '—'}</span>
                  <span className={`tabular-nums ${st.pnl >= 0 ? 'text-emerald-300' : 'text-rose-300'}`} translate="no">
                    {st.n ? `${st.pnl >= 0 ? '+' : ''}${st.pnl}` : '—'}
                  </span>
                </div>
                <div className="text-[7px] text-slate-500" translate="no">{st.n} {ar ? 'صفقة' : 'trades'}</div>
              </div>
            ))}
          </div>

          {/* By school */}
          <div className="rounded-lg border border-line bg-ink/40 p-2">
            <p className="mb-1 text-[9px] font-bold text-slate-300">{ar ? 'نسبة النجاح المتوقعة حسب المدرسة (Bayesian)' : 'Expected win rate by school (Bayesian)'}</p>
            <BucketRows rows={s.bySchool} ar={ar} />
          </div>

          {/* By regime + frame + direction */}
          <div className="grid grid-cols-2 gap-1.5">
            <div className="rounded-lg border border-line bg-ink/40 p-2">
              <p className="mb-1 text-[8px] font-bold text-slate-400">{ar ? 'حسب حالة السوق' : 'By regime'}</p>
              {s.byRegime.length ? s.byRegime.slice(0, 4).map((r) => (
                <div key={r.key} className="flex justify-between text-[8px] text-slate-400" translate="no">
                  <span className="truncate">{r.key}</span><span>{r.n} · {pct(r.prob)}</span>
                </div>
              )) : <p className="text-[8px] text-slate-600">—</p>}
              <p className="mb-1 mt-2 text-[8px] font-bold text-slate-400">{ar ? 'حسب الفريم' : 'By frame'}</p>
              <div data-analytics-frame="true">
                {s.byFrame.length ? s.byFrame.slice(0, 4).map((r) => (
                  <div key={r.key} className="flex justify-between text-[8px] text-slate-400" translate="no">
                    <span>{r.key}</span><span>{r.n} · {pct(r.prob)}</span>
                  </div>
                )) : <p className="text-[8px] text-slate-600">—</p>}
              </div>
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

          {/* Bayesian reliability cells + bounded adjustment */}
          <div className="rounded-lg border border-sky-400/30 bg-sky-400/5 p-2" data-learning-section="true">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[9px] font-bold text-sky-200">
                🧠 {ar ? 'الموثوقية والتعديل المقترح (حد ±10)' : 'Reliability & suggested adjustment (max ±10)'}
              </p>
              <button
                type="button"
                data-analytics-apply="true"
                aria-pressed={apply}
                onClick={toggleApply}
                className={`shrink-0 rounded border px-1.5 py-0.5 text-[8px] font-bold ${apply ? 'border-emerald-400/60 bg-emerald-500/15 text-emerald-200' : 'border-line text-slate-400'}`}
              >
                {apply ? (ar ? 'التعديل مطبّق ✓' : 'Adjustment ON ✓') : (ar ? 'تطبيق التعديلات' : 'Apply adjustments')}
              </button>
            </div>
            <p className="mt-0.5 text-[8px] leading-4 text-slate-500">
              {ar
                ? 'كل خلية (مدرسة × حالة سوق) تحتاج 5 نتائج على الأقل قبل أي اقتراح. التعديل محدود بـ ±10 نقطة ولا يلمس بوابات المخاطرة الصلبة أبدًا.'
                : 'Each school×regime cell needs ≥5 outcomes before any suggestion. Adjustment is capped at ±10 points and never touches hard risk gates.'}
            </p>
            {cells.length === 0 ? (
              <p className="mt-1 text-[8px] text-slate-600">{ar ? 'لا خلايا بعد — نفّذ صفقات ورقية لتتكوّن العينات.' : 'No cells yet — close paper trades to build samples.'}</p>
            ) : (
              <div className="mt-1.5 space-y-1" data-learning-cells="true">
                {cells.slice(0, 6).map(({ school, regime, adj }) => (
                  <div key={`${school}|${regime}`} data-learning-cell={`${school}|${regime}`} className="rounded border border-line bg-ink/50 px-1.5 py-1 text-[8px]">
                    <div className="flex items-center justify-between gap-2" translate="no">
                      <b className="text-slate-200">{SCHOOL_LABEL_AR[school]} · {regime}</b>
                      <span className={`font-black tabular-nums ${!adj.active ? 'text-slate-500' : adj.adjust > 0 ? 'text-emerald-300' : 'text-rose-300'}`}>
                        {adj.active ? `${adj.adjust > 0 ? '+' : ''}${adj.adjust}` : '0'}
                      </span>
                    </div>
                    <div className="mt-0.5 flex items-center justify-between gap-2 text-slate-500" translate="no">
                      <span>{adj.wins}W / {adj.losses}L · n {adj.n} · p {pct(adj.prob)}</span>
                      <span>{apply && adj.active ? (ar ? 'مطبّق' : 'applied') : (ar ? 'غير مطبّق' : 'off')}</span>
                    </div>
                    <p className="mt-0.5 text-[7px] text-slate-500">{adj.reasonAr}</p>
                  </div>
                ))}
              </div>
            )}
            <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                data-analytics-csv="true"
                disabled={!entries.length}
                onClick={() => exportCsv(entries)}
                className="min-h-7 rounded-lg border border-sky-400/40 bg-sky-400/10 px-2 text-[8px] font-bold text-sky-200 disabled:opacity-40"
              >
                ⬇️ {ar ? 'تصدير CSV' : 'Export CSV'}
              </button>
              {!confirmReset ? (
                <button
                  type="button"
                  data-learning-reset="true"
                  disabled={!entries.some((e) => e.outcome)}
                  onClick={() => setConfirmReset(true)}
                  className="min-h-7 rounded-lg border border-rose-400/40 bg-rose-500/10 px-2 text-[8px] font-bold text-rose-300 disabled:opacity-40"
                >
                  ♻️ {ar ? 'إعادة ضبط التعلم' : 'Reset learning'}
                </button>
              ) : (
                <span className="flex items-center gap-1" data-learning-reset-confirm="true">
                  <button
                    type="button"
                    data-learning-reset-yes="true"
                    onClick={resetLearning}
                    className="min-h-7 rounded-lg border border-rose-500/60 bg-rose-500/20 px-2 text-[8px] font-bold text-rose-200"
                  >
                    {ar ? 'تأكيد المسح' : 'Confirm reset'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="min-h-7 rounded-lg border border-line px-2 text-[8px] text-slate-300"
                  >
                    {ar ? 'رجوع' : 'Back'}
                  </button>
                </span>
              )}
              {resetMsg && <span className="text-[8px] text-emerald-300" data-learning-reset-msg="true">{resetMsg}</span>}
            </div>
          </div>

          {/* Kelly / vol-target / Monte Carlo / walk-forward risk lab. */}
          <RiskLabPanel entries={entries} lang={lang} />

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
