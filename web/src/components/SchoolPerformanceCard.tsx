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
  const pills: { label: string; value: number; className: string }[] = [
    { label: 'Entry', value: setup.entry, className: 'school-pill-entry' },
    { label: 'SL', value: setup.sl, className: 'school-pill-sl' },
    { label: 'R / S', value: setup.rLevels[0] || setup.entry, className: 'school-pill-rs' },
    { label: 'TP1', value: setup.tp1, className: 'school-pill-tp' },
    { label: 'TP2', value: setup.tp2, className: 'school-pill-tp' },
    { label: 'TP3', value: setup.tp3, className: 'school-pill-tp' },
  ];
  return (
    <div className="flex flex-wrap gap-1.5" data-future-pills="true">
      {pills.map((pill) => (
        <span key={pill.label} className={`school-pill ${pill.className}`} translate="no">
          <b>{pill.label}</b> {price(pill.value)}
        </span>
      ))}
    </div>
  );
}

/** Dedicated per-school performance card: full-history stats + both visual trade plots. */
export default function SchoolPerformanceCard({ plan, onJump }: Props) {
  return (
    <section
      className="school-performance four-d-card rounded-xl border border-line bg-panel/80 p-2.5"
      data-school-performance={plan.school}
      data-school-setups={plan.totalSetups}
      data-school-winrate={plan.winRate}
      data-school-profit-factor={plan.profitFactor}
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
        <Stat label="WIN RATE" value={`${plan.winRate}%`} accent="text-emerald-400" />
        <Stat label="PROFIT FACTOR" value={plan.profitFactor.toFixed(2)} accent="text-emerald-400" />
        <Stat label="DOMINANT" value={plan.dominantPattern} />
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-2 text-[9px] text-slate-500">
        <span translate="no">SCANNED {plan.scannedBars} BARS</span>
        <span translate="no">FRAMES {plan.framesScanned.join(' / ')}</span>
        <span translate="no">COMPLETED {plan.completed}</span>
        <span className="text-emerald-400" translate="no">✅ HIT TP3 × {plan.pastSetups.filter((setup) => setup.hitTp3).length}</span>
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
            <span className="text-gold" translate="no">{plan.futureSetup.confidence}% · {plan.futureSetup.direction.toUpperCase()}</span>
          </div>
          <SetupPills setup={plan.futureSetup} />
        </div>
      )}
    </section>
  );
}
