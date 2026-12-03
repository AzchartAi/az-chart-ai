'use client';

import { useEffect, useState } from 'react';
import { journalStats, useAnalytics } from '@/lib/analytics';

interface ResearchRow {
  school: string;
  label: string;
  setups: number;
  winRate: number;
  avgR: number;
  tp5Observed?: number;
  tp5Rate?: number;
  best?: { symbol: string; frame: string } | null;
}

interface Report {
  generatedAt: string;
  notice: string;
  method: string;
  summary: ResearchRow[];
  rare: { symbol: string; frame: string; school: string; observed: number; tag: string }[];
}

const BASE = process.env.NEXT_PUBLIC_BASE_PATH || '/app-next';

/** Historical research summary. Always labelled fixture + not advice. */
export default function ResearchCard() {
  const [report, setReport] = useState<Report | null>(null);
  const analytics = useAnalytics();
  const mine = journalStats(analytics.journal);
  useEffect(() => {
    let live = true;
    fetch(`${BASE}/data/research.json`, { cache: 'no-store' })
      .then((response) => response.ok ? response.json() : null)
      .then((data: Report | null) => { if (live) setReport(data); })
      .catch(() => {});
    return () => { live = false; };
  }, []);

  if (!report) return null;
  const top = report.summary.slice().sort((a, b) => b.winRate - a.winRate)[0];
  return (
    <section className="research-card four-d-card rounded-xl border border-line bg-panel/80 p-2.5" data-research-card="true">
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <strong className="text-[11px] text-gold">Research · historical fixture</strong>
        <span className="text-[8px] text-slate-500" translate="no">{report.rare.length} RARE</span>
      </div>
      {top && (
        <div className="flex flex-wrap items-center gap-2 text-[9px] text-slate-300" translate="no">
          <span className="rounded border border-gold/40 bg-gold/10 px-1.5 py-0.5 text-gold">{top.label}</span>
          <b>{top.winRate}%</b>
          <span>avg {top.avgR}R</span>
          {typeof top.tp5Rate === 'number' && (
            <span className="text-gold" data-tp5-rate="true" translate="no">TP5 {top.tp5Rate}% · {top.tp5Observed}</span>
          )}
          <span className="text-slate-500">{top.best ? `${top.best.symbol} ${top.best.frame}` : ''}</span>
        </div>
      )}
      <div className="mt-1.5 flex flex-wrap gap-2 border-t border-line/60 pt-1.5 text-[8px] text-slate-400" data-personal-journal="true" translate="no">
        <span className="text-gold">Your journal</span>
        <span>{mine.total} trades</span>
        <span>{mine.winRate}% manual wins</span>
        <span>{mine.open} open</span>
      </div>
      <p className="mt-1 text-[8px] leading-3 text-slate-500" translate="no">no livetrade claims · not investment advice</p>
    </section>
  );
}
