'use client';

import type { SchoolPlan, SchoolSetup } from '@/lib/schoolEngine';

interface Props {
  plan: SchoolPlan;
  onJump?: (setup: SchoolSetup) => void;
}

function price(value: number): string {
  if (!Number.isFinite(value) || value <= 0) return '—';
  return value.toLocaleString('en-US', { maximumFractionDigits: value < 10 ? 4 : 2 });
}

function Stat({ label, value, accent }: { label: string; value: string; accent?: string }) {
  return (
    <div className="school-stat rounded-lg border border-line bg-card/70 px-2.5 py-1.5">
      <span className="block text-[9px] text-slate-500" translate="no">{label}</span>
      <b className={`text-[12px] ${accent || 'text-slate-100'}`} translate="no">{value}</b>
    </div>
  );
}

function SetupPills({ setup }: { setup: SchoolSetup }) {
  const isLong = setup.direction === 'long' || (setup.direction !== 'short' && setup.entry > setup.sl);
  const valid = (v: number) => Number.isFinite(v) && v > 0 && (isLong ? v > setup.entry : v < setup.entry);
  const targets = (setup.targets && setup.targets.length
    ? setup.targets
    : [
      { label: 'TP1', price: setup.tp1, rr: 1 },
      { label: 'TP2', price: setup.tp2, rr: 2 },
      { label: 'TP3', price: setup.tp3, rr: 3 },
    ]).filter((target) => valid(target.price)).slice(0, 5);
  return (
    <div className="flex flex-wrap gap-1.5" data-future-pills="true">
      <span className="school-pill school-pill-entry" translate="no">
        <b>Entry</b> {price(setup.entry)}
      </span>
      <span className="school-pill school-pill-sl" translate="no">
        <b>SL</b> {price(setup.sl)}
      </span>
      {targets.map((target) => (
        <span key={`${target.label}-${target.price}`} className="school-pill school-pill-tp" translate="no" title={`${target.rr}R`}>
          <b>{target.label}</b> {price(target.price)}
          <span className="text-[8px] text-slate-400"> · {target.rr}R</span>
        </span>
      ))}
    </div>
  );
}

/** Dedicated per-school performance card: full-history stats + both visual trade plots. */
export default function SchoolPerformanceCard({ plan, onJump }: Props) {
  const times = plan.pastSetups.map((s) => s.anchorTime).filter((t) => Number.isFinite(t) && t > 0);
  const yearOf = (t: number) => new Date(t > 1e11 ? t : t * 1000).getUTCFullYear();
  const periodText = times.length
    ? `${yearOf(Math.min(...times))} → ${yearOf(Math.max(...times))}`
    : '—';
  const frameStat = plan.byFrame?.find((f) => String(f.frame).toLowerCase() === plan.frame.toLowerCase());
  return (
    <section
      className="school-performance four-d-card rounded-xl border border-line bg-panel/80 p-2.5"
      data-school-performance={plan.school}
      data-school-setups={plan.totalSetups}
      data-school-winrate={plan.winRate}
      data-school-profit-factor={plan.profitFactor}
      data-school-net-expectancy={plan.netExpectancy ?? 0}
      data-school-tstat={plan.tStat ?? 0}
      data-school-hit-tp3={plan.pastSetups.filter((item) => item.hitTp3).length}
      data-school-scanned-bars={plan.scannedBars}
    >
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <strong className="text-[11px] text-gold" translate="no">{plan.label}</strong>
          <span className="rounded border border-line px-1.5 py-0.5 text-[9px] text-slate-400" translate="no">
            {plan.symbol} · {plan.frame}
          </span>
        </div>
        <span className="text-[9px] text-slate-500" translate="no">{plan.dataSource}</span>
      </div>

      <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
        <Stat label="HISTORICAL SETUPS" value={String(plan.totalSetups)} />
        <Stat label="WIN RATE · TP1" value={`${plan.winRate}%`} accent="text-emerald-400" />
        <Stat label="TP2 / TP3" value={`${plan.winRateTp2}% / ${plan.winRateTp3}%`} accent="text-emerald-300" />
        <Stat label="PROFIT FACTOR" value={plan.profitFactor.toFixed(2)} accent="text-emerald-400" />
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-2 text-[9px] text-slate-500">
        <span translate="no">SCANNED {plan.scannedBars} BARS</span>
        <span translate="no">FRAMES {plan.framesScanned.join(' / ')}</span>
        <span translate="no">EXPECTANCY {plan.expectancy}R</span>
        <span translate="no">NET {(plan.netExpectancy ?? 0)}R · t {(plan.tStat ?? 0)} · DD {(plan.maxDrawdownR ?? 0)}R</span>
        <span translate="no">COMPLETED {plan.completed}</span>
        <span translate="no">PERIOD {periodText}</span>
        {frameStat && <span translate="no">THIS FRAME {frameStat.frame}: {frameStat.winRate}% · n={frameStat.setups}</span>}
        <span className="text-emerald-400" translate="no">✅ HIT TP1 × {plan.pastSetups.filter((setup) => setup.hitTp1).length}</span>
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-2 text-[9px] text-slate-400" data-school-strategy="true">
        <span translate="no">LATEST STRATEGY · {plan.dominantPattern}</span>
        <span className={plan.futureQualified ? 'text-emerald-300' : 'text-gold'} translate="no">
          {plan.qualifiedPatterns.length} QUALIFIED {plan.futureQualified ? '✓' : '· none qualified now'}
        </span>
      </div>

      {plan.pastSetups.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1" data-past-setups="true">
          {plan.pastSetups.slice(-4).map((setup) => (
            <button
              key={setup.id}
              type="button"
              onClick={() => onJump?.(setup)}
              className="school-hit-badge rounded border border-emerald-500/40 bg-emerald-500/10 px-1.5 py-1 text-[9px] text-emerald-300"
              translate="no"
              title={`${setup.label} · ${setup.direction}`}
            >
              ✅ HIT TP3 · {setup.label}
            </button>
          ))}
        </div>
      )}

      {plan.futureSetup && (
        <div className="mt-2 rounded-lg border border-gold/30 bg-gold/5 p-2" data-future-setup="true">
          <div className="mb-1.5 flex items-center justify-between gap-2 text-[9px] text-slate-400">
            <span translate="no">FUTURE ACTIVE · {plan.futureSetup.label}</span>
            <span className={plan.futureQualified ? 'text-emerald-300' : 'text-gold'} translate="no">
              {plan.futureSetup.confidence}% · {plan.futureSetup.direction.toUpperCase()} {plan.futureQualified ? '✓' : '· low sample'}
            </span>
          </div>
          <SetupPills setup={plan.futureSetup} />
        </div>
      )}
    </section>
  );
}
