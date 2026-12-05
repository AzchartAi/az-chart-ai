'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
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
  onJump?: (setup: SchoolSetup) => void;
}

type ExtraMap = Record<string, number[]>;

const EXTRA_KEY = 'az-extra-targets-v1';
const ADD_STEP = 0.618;

function price(value: number): string {
  if (!Number.isFinite(value) || value <= 0) return '—';
  return value.toLocaleString('en-US', { maximumFractionDigits: value < 10 ? 4 : 2 });
}

function readExtras(): ExtraMap {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(EXTRA_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed as ExtraMap : {};
  } catch {
    return {};
  }
}

function withExtras(setup: SchoolSetup, extraRr: number[]): TradeTarget[] {
  const base = setup.targets ?? [];
  const lastRr = base.length ? base[base.length - 1].rr : setup.rr || 1;
  const extras: TradeTarget[] = extraRr.map((rr, index) => {
    const value = setup.direction === 'long'
      ? setup.entry + setup.risk * rr
      : setup.entry - setup.risk * rr;
    return {
      label: `TP${base.length + index + 1}`,
      price: Math.round(value * 10000) / 10000,
      rr: Math.round(rr * 100) / 100,
      source: 'atr',
    };
  });
  return [...base, ...extras].sort((a, b) => a.rr - b.rr);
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

function TargetsRow({
  setup,
  targets,
  onAdd,
  onRemove,
  onJump,
  lang,
}: {
  setup: SchoolSetup;
  targets: TradeTarget[];
  onAdd?: () => void;
  onRemove?: (index: number) => void;
  onJump?: () => void;
  lang: 'ar' | 'en';
}) {
  return (
    <div className="flex flex-wrap items-center gap-1.5" data-trade-targets="true">
      <span className="school-pill rounded border border-sky-500/40 bg-sky-500/10 px-1.5 py-1 text-[9px] text-sky-200" translate="no">
        <b>{lang === 'ar' ? 'دخول' : 'Entry'}</b> {price(setup.entry)}
      </span>
      <span className="school-pill rounded border border-rose-500/40 bg-rose-500/10 px-1.5 py-1 text-[9px] text-rose-200" translate="no">
        <b>SL</b> {price(setup.sl)}
      </span>
      {targets.map((target, index) => {
        const extra = index >= (setup.targets?.length ?? 0);
        return (
          <span
            key={`${target.label}-${target.price}-${index}`}
            className={`school-pill rounded border px-1.5 py-1 text-[9px] ${extra ? 'border-amber-400/50 bg-amber-400/10 text-amber-200' : 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'}`}
            translate="no"
            title={lang === 'ar' ? `هدف ${target.label} · ${target.rr}R` : `${target.label} · ${target.rr}R`}
          >
            <b>{target.label}</b> {price(target.price)}
            <span className="text-[8px] text-slate-400"> · {target.rr}R</span>
            {target.winRate != null && (
              <span className="text-[8px] text-gold" title={lang === 'ar' ? `تحقق تاريخي ${target.winRate}% من ${target.samples ?? 0} صفقة` : `Historical hit ${target.winRate}% of ${target.samples ?? 0}`}>
                {' '}· {target.winRate}%
              </span>
            )}
            {extra && onRemove && (
              <button
                type="button"
                onClick={() => onRemove(index - (setup.targets?.length ?? 0))}
                className="ml-1 text-rose-300/80 hover:text-rose-200"
                aria-label={lang === 'ar' ? 'حذف الهدف' : 'Remove target'}
              >
                ×
              </button>
            )}
          </span>
        );
      })}
      <button
        type="button"
        onClick={onJump}
        className="rounded border border-line px-1.5 py-1 text-[9px] text-slate-300 hover:border-gold/60 hover:text-gold"
        translate="no"
      >
        ⌖ {lang === 'ar' ? 'عرض' : 'Jump'}
      </button>
      {onAdd && (
        <button
          type="button"
          onClick={onAdd}
          className="rounded border border-gold/50 bg-gold/10 px-1.5 py-1 text-[9px] font-bold text-gold"
          translate="no"
        >
          + {lang === 'ar' ? 'هدف' : 'TP'}
        </button>
      )}
    </div>
  );
}

/** Simple, explainable 1-click trade panel: entry → stop → dynamic targets + measured stats. */
export default function TradePlanPanel({ plans, fused, symbol, frame, lang, livePrice, onJump }: Props) {
  const [store, setStore] = useState<ExtraMap>({});
  const [expanded, setExpanded] = useState<string | null>(null);

  useEffect(() => { setStore(readExtras()); }, []);
  useEffect(() => {
    try { window.localStorage.setItem(EXTRA_KEY, JSON.stringify(store)); } catch { /* storage optional */ }
  }, [store]);

  const active = useMemo(() => plans.filter((plan) => plan && (plan.totalSetups > 0 || plan.futureSetup)), [plans]);
  const combined = plans.length > 1 ? active[0] : null;
  // Omni (7 schools) renders compact rows in a bounded scroll area so the
  // bottom deck never pushes the chart/dock off-screen.
  const compact = active.length > 3;

  const keyFor = useCallback((school: string) => `${symbol}:${frame}:${school}`, [symbol, frame]);

  const addTarget = useCallback((school: string, setup: SchoolSetup) => {
    const key = keyFor(school);
    setStore((current) => {
      const existing = current[key] ?? [];
      const targets = withExtras(setup, existing);
      // Extension uses this school's own geometry spacing, not a generic step.
      const step = setup.extensionStep > 0 ? setup.extensionStep : setup.risk * ADD_STEP;
      const lastPrice = targets.length ? targets[targets.length - 1].price : setup.entry;
      const nextPrice = setup.direction === 'long' ? lastPrice + step : lastPrice - step;
      const nextRr = Math.round((Math.abs(nextPrice - setup.entry) / Math.max(setup.risk, 1e-9)) * 1000) / 1000;
      return { ...current, [key]: [...existing, nextRr] };
    });
  }, [keyFor]);

  const removeTarget = useCallback((school: string, index: number) => {
    const key = keyFor(school);
    setStore((current) => {
      const existing = current[key] ?? [];
      return { ...current, [key]: existing.filter((_, i) => i !== index) };
    });
  }, [keyFor]);

  if (!active.length) {
    return (
      <section className="rounded-xl border border-line bg-panel/80 p-3 text-[11px] text-slate-400" data-trade-plan="empty">
        {lang === 'ar'
          ? 'لا توجد خطة صفقة بعد. اختر مدرسة واحدة أو الزر المجمع (AI FUSION) لعرض الدخول والأهداف.'
          : 'No trade plan yet. Pick a school or AI FUSION to see entry and targets.'}
      </section>
    );
  }

  return (
    <section className="trade-plan-panel space-y-2" data-trade-plan="true" data-plan-symbol={symbol} data-plan-frame={frame}>
      {(() => {
        const refEntry = fused?.entry ?? active.find((plan) => plan.futureSetup)?.futureSetup?.entry ?? 0;
        const mismatch = livePrice != null && livePrice > 0 && refEntry > 0 && Math.abs(livePrice - refEntry) / refEntry > 0.02;
        return mismatch ? (
          <p className="rounded border border-amber-500/40 bg-amber-500/10 px-2 py-1.5 text-[9px] leading-4 text-amber-200" data-plan-price-mismatch="true">
            {lang === 'ar'
              ? `تنبيه مصدر بيانات: السعر الحالي ${price(livePrice)} يختلف عن دخول الفحص ${price(refEntry)} — حدّث بيانات الفحص لتطابق الشارت.`
              : `Data-source notice: live price ${price(livePrice)} differs from scan entry ${price(refEntry)} — refresh scan data to match the chart.`}
          </p>
        ) : null;
      })()}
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
              {lang === 'ar' ? 'ثقة' : 'Conf'} <b className="text-gold">{fused.confidence}%</b> · {lang === 'ar' ? 'مخاطرة' : 'Risk'} {fused.riskPct}%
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
        const key = keyFor(plan.school);
        const extras = store[key] ?? [];
        const targets = setup ? withExtras(setup, extras) : [];
        const statSource = plan.qualifiedPatterns.length ? plan.qualifiedPatterns : plan.patterns;
        const best = statSource[0];
        const open = expanded === plan.school;
        return (
          <div
            key={plan.school}
            className="rounded-xl border border-line bg-card/60 p-2.5"
            data-trade-plan-school={plan.school}
            data-plan-qualified={plan.futureQualified ? 'true' : 'false'}
          >
            <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <strong className="text-[11px] text-slate-100" translate="no">{plan.label}</strong>
                {setup && <DirBadge direction={setup.direction} />}
                <span className={`rounded border px-1.5 py-0.5 text-[9px] ${plan.futureQualified ? 'border-emerald-500/50 text-emerald-300' : 'border-amber-500/50 text-amber-300'}`} translate="no">
                  {plan.futureQualified ? `≥ ${QUALIFY_THRESHOLD}% ✓` : lang === 'ar' ? `أقل من ${QUALIFY_THRESHOLD}%` : `< ${QUALIFY_THRESHOLD}%`}
                </span>
              </div>
              <span className="text-[9px] text-slate-400" translate="no">
                {lang === 'ar' ? 'صفقات' : 'Setups'} {plan.totalSetups} · {lang === 'ar' ? 'فوز' : 'Win'} <b className="text-emerald-300">{plan.winRate}%</b>
              </span>
            </div>

            {setup ? (
              <>
                <TargetsRow
                  setup={setup}
                  targets={targets}
                  onAdd={() => addTarget(plan.school, setup)}
                  onRemove={(index) => removeTarget(plan.school, index)}
                  onJump={onJump ? () => onJump(setup) : undefined}
                  lang={lang}
                />
              </>
            ) : (
              <p className="text-[10px] text-slate-500">
                {lang === 'ar' ? 'لا توجد بنية كافية لبناء خطة حية على هذا الفريم.' : 'Not enough structure for a live plan on this frame.'}
              </p>
            )}

            {!compact && (
            <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[9px] text-slate-400">
              <span translate="no">TP1 <b className="text-emerald-300">{plan.winRate}%</b></span>
              <span translate="no">TP2 <b className="text-emerald-300">{plan.winRateTp2}%</b></span>
              <span translate="no">TP3 <b className="text-emerald-300">{plan.winRateTp3}%</b></span>
              {(plan.levelRates[3] ?? 0) > 0 && <span translate="no">TP4 <b className="text-emerald-300">{plan.levelRates[3]}%</b></span>}
              {(plan.levelRates[4] ?? 0) > 0 && <span translate="no">TP5 <b className="text-emerald-300">{plan.levelRates[4]}%</b></span>}
              <span translate="no">{lang === 'ar' ? 'ساق كاملة' : 'Full leg'} <b className="text-gold">{plan.legRate}%</b> · {plan.medianMfeR}R</span>
              <span translate="no">PF <b className="text-slate-200">{plan.profitFactor.toFixed(2)}</b></span>
              <span translate="no">Exp <b className={plan.expectancy >= 0 ? 'text-emerald-300' : 'text-rose-300'}>{plan.expectancy}R</b></span>
              <span translate="no">{plan.scannedBars} {lang === 'ar' ? 'شمعة' : 'bars'}</span>
            </div>
            )}

            {compact && (
              <div className="mt-1 flex flex-wrap items-center gap-x-2 text-[9px] text-slate-500" translate="no">
                <span>TP2 {plan.winRateTp2}%</span><span>TP3 {plan.winRateTp3}%</span>
                {(plan.levelRates[3] ?? 0) > 0 && <span>TP4 {plan.levelRates[3]}%</span>}
                <span>Leg {plan.legRate}% · {plan.medianMfeR}R</span><span>PF {plan.profitFactor.toFixed(2)}</span><span>Exp {plan.expectancy}R</span>
              </div>
            )}

            {!compact && (
            <div className="mt-1.5 flex flex-wrap items-center gap-1">
              <button
                type="button"
                onClick={() => setExpanded(open ? null : plan.school)}
                className="rounded border border-line px-1.5 py-1 text-[9px] text-slate-300 hover:border-gold/50 hover:text-gold"
              >
                {lang === 'ar' ? (open ? 'إخفاء الشرح' : 'كيف تُحسب الأهداف؟') : (open ? 'Hide logic' : 'How are targets built?')}
              </button>
              {plan.qualifiedPatterns.slice(0, 3).map((pattern) => (
                <span
                  key={pattern.key}
                  className="rounded border border-emerald-500/40 bg-emerald-500/10 px-1.5 py-1 text-[9px] text-emerald-200"
                  translate="no"
                  title={`${pattern.samples} samples · TP1 ${pattern.winRate}% · PF ${pattern.profitFactor}`}
                >
                  ✓ {pattern.label} · {pattern.winRate}%
                </span>
              ))}
            </div>
            )}

            {open && (
              <div className="mt-1.5 space-y-1 rounded-lg border border-line bg-ink/60 p-2 text-[9px] leading-4 text-slate-400">
                <p>{setup?.reason || (lang === 'ar' ? 'لا يوجد شرح بعد.' : 'No explanation yet.')}</p>
                <p>
                  {lang === 'ar'
                    ? `القاعدة: الدخول = إغلاق الشمعة (${price(setup?.entry ?? 0)})، الوقف خلف آخر قاع/قمة حقيقية، المخاطرة R = |دخول − وقف| = ${price(setup?.risk ?? 0)} (${setup?.riskPct ?? 0}%). كل هدف = مضاعف R الخاص بالمدرسة، ويُصدَّق على أقرب قمة/قاع حقيقي إن كان قريباً.`
                    : `Rule: entry = bar close (${price(setup?.entry ?? 0)}), stop behind the last real swing, risk R = |entry − stop| = ${price(setup?.risk ?? 0)} (${setup?.riskPct ?? 0}%). Each target is the school's R multiple, snapped to the nearest real swing when close.`}
                </p>
                <p>
                  {lang === 'ar'
                    ? `الأرقام المقاسة من التاريخ: فوز TP1 ${plan.winRate}% · TP2 ${plan.winRateTp2}% · TP3 ${plan.winRateTp3}%${plan.levelRates[3] ? ` · TP4 ${plan.levelRates[3]}%` : ''} على ${plan.totalSetups} صفقة تاريخية (${plan.completed} مكتملة). من قمة لقاع: اكتملت الساق في ${plan.legRate}% والتقاط وسيط ${plan.medianMfeR}R. العتبة ≥ ${QUALIFY_THRESHOLD}% ونماذج ≥ ${best?.samples ?? 0} عينة.`
                    : `Measured history: TP1 ${plan.winRate}% · TP2 ${plan.winRateTp2}% · TP3 ${plan.winRateTp3}%${plan.levelRates[3] ? ` · TP4 ${plan.levelRates[3]}%` : ''} over ${plan.totalSetups} historical setups (${plan.completed} closed). Peak-to-trough: full leg reached in ${plan.legRate}%, median capture ${plan.medianMfeR}R. Gate ≥ ${QUALIFY_THRESHOLD}% with ≥ ${best?.samples ?? 0} samples.`}
                </p>
              </div>
            )}
          </div>
        );
      })}
      </div>
    </section>
  );
}
