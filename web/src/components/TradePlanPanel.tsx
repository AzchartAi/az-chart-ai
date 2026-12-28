'use client';

import { useMemo, useState } from 'react';
import type { SchoolPlan, SchoolSetup } from '@/lib/schoolEngine';
import { QUALIFY_THRESHOLD } from '@/lib/schoolEngine';
import type { FusionResult, TradeTarget } from '@/lib/tradePlan';

interface Props {
  plans: SchoolPlan[];
  fused: FusionResult | null;
  symbol: string;
  frame: string;
  lang: 'ar' | 'en';
  /** Live chart price, used only to flag scan-vs-chart source mismatch. */
  livePrice?: number;
  /** Kept for compatibility; the modern signal card has no jump button. */
  onJump?: (setup: SchoolSetup) => void;
}

function price(value: number): string {
  if (!Number.isFinite(value) || value <= 0) return '—';
  return value.toLocaleString('en-US', { maximumFractionDigits: value < 10 ? 4 : 2 });
}

function DirBadge({ direction }: { direction: 'long' | 'short' }) {
  const long = direction === 'long';
  return (
    <span
      className={`rounded-md border px-1.5 py-0.5 text-[10px] font-bold ${long ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-300' : 'border-rose-500/50 bg-rose-500/15 text-rose-300'}`}
      translate="no"
    >
      {long ? 'LONG ▲' : 'SHORT ▼'}
    </span>
  );
}

function TargetsRow({ setup, lang }: { setup: SchoolSetup; lang: 'ar' | 'en' }) {
  const targets: TradeTarget[] = setup.targets ?? [];
  return (
    <div className="flex flex-wrap items-center gap-1.5" data-trade-targets="true">
      <span className="school-pill rounded border border-sky-500/40 bg-sky-500/10 px-1.5 py-1 text-[9px] text-sky-200" translate="no">
        <b>{lang === 'ar' ? 'دخول' : 'Entry'}</b> {price(setup.entry)}
      </span>
      <span className="school-pill rounded border border-rose-500/40 bg-rose-500/10 px-1.5 py-1 text-[9px] text-rose-200" translate="no">
        <b>SL</b> {price(setup.sl)}
      </span>
      {targets.map((target, index) => (
        <span
          key={`${target.label}-${target.price}-${index}`}
          className="school-pill rounded border border-emerald-500/40 bg-emerald-500/10 px-1.5 py-1 text-[9px] text-emerald-200"
          translate="no"
          title={lang === 'ar' ? `هدف ${target.label} · ${target.rr}R · ${target.source}` : `${target.label} · ${target.rr}R · ${target.source}`}
        >
          <b>{target.label}</b> {price(target.price)}
          <span className="text-[8px] text-slate-400"> · {target.rr}R</span>
          {target.winRate != null && (
            <span className="text-[8px] text-gold" title={lang === 'ar' ? `تحقق تاريخي ${target.winRate}% من ${target.samples ?? 0} صفقة` : `Historical hit ${target.winRate}% of ${target.samples ?? 0}`}>
              {' '}· {target.winRate}%
            </span>
          )}
        </span>
      ))}
    </div>
  );
}

/**
 * Modern signal card: one consensus signal on top, then one compact row per
 * school (direction + measured TP1 + samples) that expands to its levels.
 */
export default function TradePlanPanel({ plans, fused, symbol, frame, lang, livePrice }: Props) {
  const [expanded, setExpanded] = useState<string | null>(null);

  const active = useMemo(() => plans.filter((plan) => plan && (plan.totalSetups > 0 || plan.futureSetup)), [plans]);
  const combined = plans.length > 1 ? active[0] : null;
  const compact = active.length > 3;

  if (!active.length) {
    return (
      <section className="rounded-xl border border-line bg-panel/80 p-3 text-[11px] text-slate-400" data-trade-plan="empty">
        {lang === 'ar'
          ? 'لا توجد إشارة بعد. اختر مدرسة واحدة أو الزر المجمع (AI FUSION) لعرض الدخول والأهداف.'
          : 'No signal yet. Pick a school or AI FUSION to see entry and targets.'}
      </section>
    );
  }

  const refEntry = fused?.entry ?? active.find((plan) => plan.futureSetup)?.futureSetup?.entry ?? 0;
  const mismatch = livePrice != null && livePrice > 0 && refEntry > 0 && Math.abs(livePrice - refEntry) / refEntry > 0.02;

  return (
    <section className="trade-plan-panel space-y-2" data-trade-plan="true" data-plan-symbol={symbol} data-plan-frame={frame}>
      {mismatch && (
        <p className="rounded border border-amber-500/40 bg-amber-500/10 px-2 py-1.5 text-[9px] leading-4 text-amber-200" data-plan-price-mismatch="true">
          {lang === 'ar'
            ? `تنبيه مصدر بيانات: السعر الحالي ${price(livePrice ?? 0)} يختلف عن دخول الفحص ${price(refEntry)} — حدّث بيانات الفحص لتطابق الشارت.`
            : `Data-source notice: live price ${price(livePrice ?? 0)} differs from scan entry ${price(refEntry)} — refresh scan data to match the chart.`}
        </p>
      )}

      {fused && combined && (
        <div className="rounded-xl border border-gold/40 bg-gold/5 p-2.5" data-fused-plan="true">
          <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <strong className="text-[11px] text-gold" translate="no">
                {lang === 'ar' ? 'الصفقة المجمعة' : 'Consensus trade'}
              </strong>
              <DirBadge direction={fused.direction ?? 'long'} />
              <span className="rounded border border-line px-1.5 py-0.5 text-[9px] text-slate-300" translate="no">
                {fused.agreeingSchools.length} {lang === 'ar' ? 'مدارس' : 'schools'}
              </span>
            </div>
            <span className="text-[9px] text-slate-400" translate="no">
              {lang === 'ar' ? 'إجماع' : 'Consensus'} <b className="text-gold">{fused.confidence}%</b> · {lang === 'ar' ? 'مخاطرة' : 'Risk'} {fused.riskPct}%
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="rounded border border-sky-500/40 bg-sky-500/10 px-1.5 py-1 text-[9px] text-sky-200" translate="no">
              <b>{lang === 'ar' ? 'دخول' : 'Entry'}</b> {price(fused.entry)}
            </span>
            <span className="rounded border border-rose-500/40 bg-rose-500/10 px-1.5 py-1 text-[9px] text-rose-200" translate="no">
              <b>SL</b> {price(fused.sl)}
            </span>
            {fused.targets.map((target) => (
              <span
                key={`fused-${target.label}`}
                className="rounded border border-emerald-500/40 bg-emerald-500/10 px-1.5 py-1 text-[9px] text-emerald-200"
                translate="no"
                title={target.schools.join(' + ')}
              >
                <b>{target.label}</b> {price(target.price)}
                <span className="text-[8px] text-slate-400"> · {target.rr}R</span>
                {target.strength > 1 && <span className="ml-1 text-gold">×{target.strength}</span>}
              </span>
            ))}
          </div>
          <p className="mt-1.5 text-[9px] leading-4 text-slate-400">{fused.reason}</p>
        </div>
      )}

      <div className={compact ? 'max-h-[340px] space-y-1.5 overflow-y-auto pr-1' : 'space-y-2'}>
        {active.map((plan) => {
          const setup = plan.futureSetup;
          const open = expanded === plan.school;
          return (
            <div
              key={plan.school}
              className="rounded-xl border border-line bg-card/60 p-2.5"
              data-trade-plan-school={plan.school}
              data-plan-qualified={plan.futureQualified ? 'true' : 'false'}
              data-school-expanded={open ? 'true' : 'false'}
            >
              <button
                type="button"
                onClick={() => setExpanded(open ? null : plan.school)}
                aria-expanded={open}
                className="flex w-full items-center justify-between gap-2 text-left"
                data-school-row={plan.school}
              >
                <span className="flex items-center gap-2">
                  <strong className="text-[11px] text-slate-100" translate="no">{plan.label}</strong>
                  {setup && <DirBadge direction={setup.direction} />}
                  <span className={`rounded border px-1.5 py-0.5 text-[9px] ${plan.futureQualified ? 'border-emerald-500/50 text-emerald-300' : 'border-amber-500/50 text-amber-300'}`} translate="no">
                    {plan.futureQualified ? `≥ ${QUALIFY_THRESHOLD}% ✓` : lang === 'ar' ? `أقل من ${QUALIFY_THRESHOLD}%` : `< ${QUALIFY_THRESHOLD}%`}
                  </span>
                  {(() => {
                    const best = plan.patterns.some((p) => p.factoryQualified)
                      ? 'PASS'
                      : plan.patterns.some((p) => p.verdict === 'PAPER')
                        ? 'PAPER'
                        : 'REJECT';
                    return (
                      <span data-factory-verdict={plan.school} className={`rounded border px-1.5 py-0.5 text-[9px] font-bold ${best === 'PASS' ? 'border-emerald-500/60 bg-emerald-500/10 text-emerald-300' : best === 'PAPER' ? 'border-amber-500/60 bg-amber-500/10 text-amber-300' : 'border-rose-500/40 text-rose-300'}`} translate="no">
                        {lang === 'ar' ? 'مصنع' : 'Factory'} {best}
                      </span>
                    );
                  })()}
                </span>
                <span className="flex items-center gap-1.5 text-[9px] text-slate-400" translate="no">
                  <span>TP1 <b className="text-emerald-300">{plan.winRate}%</b></span>
                  <span>· {plan.totalSetups}</span>
                  <span aria-hidden="true">{open ? '▴' : '▾'}</span>
                </span>
              </button>

              {setup ? (
                <div className="mt-1.5">
                  <TargetsRow setup={setup} lang={lang} />
                </div>
              ) : (
                <p className="mt-1.5 text-[10px] text-slate-500">
                  {lang === 'ar' ? 'لا توجد بنية كافية لبناء خطة حية على هذا الفريم.' : 'Not enough structure for a live plan on this frame.'}
                </p>
              )}

              <div className="mt-1 flex flex-wrap items-center gap-x-2 text-[9px] text-slate-500" translate="no">
                <span>TP2 {plan.winRateTp2}%</span><span>TP3 {plan.winRateTp3}%</span>
                {(plan.levelRates[3] ?? 0) > 0 && <span>TP4 {plan.levelRates[3]}%</span>}
                <span>{lang === 'ar' ? 'ساق' : 'Leg'} {plan.legRate}% · {plan.medianMfeR}R</span>
                <span>PF {plan.profitFactor.toFixed(2)}</span><span>Exp {plan.expectancy}R</span>
                <span data-school-net-exp={plan.school} className={(plan.netExpectancy ?? 0) > 0 ? 'text-emerald-300' : 'text-rose-300'}>Net {(plan.netExpectancy ?? 0).toFixed(2)}R</span>
                <span>t {(plan.tStat ?? 0).toFixed(1)} · DD {(plan.maxDrawdownR ?? 0).toFixed(0)}R</span>
              </div>

              {open && (
                <div className="mt-1.5 space-y-1 rounded-lg border border-line bg-ink/60 p-2 text-[9px] leading-4 text-slate-400">
                  <p>{setup?.reason || (lang === 'ar' ? 'لا يوجد شرح بعد.' : 'No explanation yet.')}</p>
                  <p>
                    {lang === 'ar'
                      ? `مقاسة تاريخيًا على ${plan.completed} صفقة مكتملة: TP1 ${plan.winRate}% · TP2 ${plan.winRateTp2}% · TP3 ${plan.winRateTp3}%${plan.levelRates[3] ? ` · TP4 ${plan.levelRates[3]}%` : ''}${plan.levelRates[4] ? ` · TP5 ${plan.levelRates[4]}%` : ''}. من قمة لقاع: اكتملت الساق في ${plan.legRate}% والتقاط وسيط ${plan.medianMfeR}R. العتبة ≥ ${QUALIFY_THRESHOLD}% ونماذج ≥ 30 عينة.`
                      : `Measured on ${plan.completed} closed setups: TP1 ${plan.winRate}% · TP2 ${plan.winRateTp2}% · TP3 ${plan.winRateTp3}%${plan.levelRates[3] ? ` · TP4 ${plan.levelRates[3]}%` : ''}${plan.levelRates[4] ? ` · TP5 ${plan.levelRates[4]}%` : ''}. Peak-to-trough: full leg ${plan.legRate}%, median capture ${plan.medianMfeR}R. Gate ≥ ${QUALIFY_THRESHOLD}% with ≥ 30 samples.`}
                  </p>
                  {plan.qualifiedPatterns.slice(0, 3).map((pattern) => (
                    <span
                      key={pattern.key}
                      className="inline-block rounded border border-emerald-500/40 bg-emerald-500/10 px-1.5 py-0.5 text-[9px] text-emerald-200"
                      translate="no"
                      title={`${pattern.samples} samples · TP1 ${pattern.winRate}% · PF ${pattern.profitFactor}`}
                    >
                      ✓ {pattern.label} · {pattern.winRate}%
                    </span>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
