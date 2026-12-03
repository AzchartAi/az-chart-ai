'use client';

import { useEffect, useState } from 'react';
import { journalStats, useAnalytics } from '@/lib/analytics';

interface ResearchRow {
  symbol?: string;
  frame?: string;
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
  rows?: ResearchRow[];
}

const BASE = process.env.NEXT_PUBLIC_BASE_PATH || '/app-next';

/** Historical research summary. Always labelled fixture + not advice. */
export default function ResearchCard({ symbol }: { symbol?: string } = {}) {
  const [report, setReport] = useState<Report | null>(null);
  const [showAllFrames, setShowAllFrames] = useState(false);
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
  const IMPORTANT = ['15m', '1h', '4h', '1D', '1W'];
  const scoped = (report.rows || []).filter((row) => !symbol || row.symbol === symbol);
  const similar = scoped
    .filter((row) => showAllFrames || IMPORTANT.includes(row.frame || ''))
    .slice()
    .sort((a, b) => b.winRate - a.winRate)
    .slice(0, 6);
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
      {similar.length > 0 && (
        <div className="mt-1.5 border-t border-line/60 pt-1.5" data-similar-setups="true">
          <div className="mb-1 flex items-center justify-between gap-2">
            <span className="text-[9px] font-bold text-gold" translate="no">شبه الصفقات · {symbol?.toUpperCase() || 'كل الأصول'}</span>
            <button type="button" className="text-[8px] text-slate-400 underline" onClick={() => setShowAllFrames((v) => !v)} translate="no">
              {showAllFrames ? 'فريمات مهمة' : 'كل الفريمات'}
            </button>
          </div>
          <div className="grid grid-cols-[32px_1fr_38px_38px] gap-1 text-[8px] text-slate-400" translate="no">
            <span className="text-slate-500">F</span><span className="text-slate-500">School</span><span className="text-slate-500">Win</span><span className="text-slate-500">R</span>
            {similar.map((row, index) => (
              <div key={`${row.symbol}-${row.frame}-${row.school}-${index}`} className="col-span-4 grid grid-cols-[32px_1fr_38px_38px] gap-1 border-t border-line/40 py-0.5">
                <span className="text-gold">{row.frame}</span>
                <span className="truncate">{row.label || row.school}</span>
                <span className={row.winRate >= 50 ? 'text-emerald-400' : 'text-rose-300'}>{row.winRate}%</span>
                <span>{row.avgR}R</span>
              </div>
            ))}
          </div>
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
