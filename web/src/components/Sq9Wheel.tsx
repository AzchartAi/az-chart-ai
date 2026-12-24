'use client';

import { useMemo } from 'react';
import { sq9Levels, type GannConfig } from '@/lib/gannTools';

interface Props {
  pivotPrice: number;
  cfg: GannConfig;
  unit: number;
  onClose: () => void;
  lang: 'ar' | 'en';
}

const fmt = (value: number, unit: number) => value.toLocaleString('en-US', {
  minimumFractionDigits: unit >= 1 ? 2 : 4,
  maximumFractionDigits: unit >= 1 ? 2 : 4,
});

/**
 * Square-of-9 wheel: the pivot in the centre, one spoke per degree with its
 * price, supports and resistances coloured. The same levels the chart draws,
 * arranged the way Gann's circle reads them (owner request after GannChart).
 */
export default function Sq9Wheel({ pivotPrice, cfg, unit, onClose, lang }: Props) {
  const ar = lang === 'ar';
  const levels = useMemo(() => {
    if (!(pivotPrice > 0)) return [];
    const all = sq9Levels(pivotPrice, cfg).filter((l) => l.price > 0 && l.type !== 'PIVOT');
    // One spoke per degree (the nearest level wins) so labels never collide.
    const byDegree = new Map<number, (typeof all)[number]>();
    for (const level of all) {
      const deg = ((Math.round(level.degree) % 360) + 360) % 360;
      const prev = byDegree.get(deg);
      if (!prev || Math.abs(level.price - pivotPrice) < Math.abs(prev.price - pivotPrice)) byDegree.set(deg, level);
    }
    return [...byDegree.entries()].sort((a, b) => a[0] - b[0]).map(([deg, level]) => ({ ...level, deg }));
  }, [pivotPrice, cfg]);

  const cx = 160; const cy = 160; const r = 132;
  const point = (deg: number, radius: number) => {
    const rad = ((deg - 90) * Math.PI) / 180;
    return { x: cx + Math.cos(rad) * radius, y: cy + Math.sin(rad) * radius };
  };
  return (
    <div
      data-sq9-wheel="true"
      dir={ar ? 'rtl' : 'ltr'}
      className="fixed inset-x-2 top-2 z-[86] max-h-[76dvh] overflow-y-auto rounded-2xl border border-gold/50 bg-[rgba(11,15,26,.9)] p-3 shadow-2xl backdrop-blur-md"
    >
      <div className="mb-2 flex items-center justify-between">
        <strong className="text-[12px] font-black text-gold">{ar ? '🧭 عجلة مربع ٩' : '🧭 Square of 9 Wheel'}</strong>
        <button type="button" data-sq9-wheel-close="true" aria-label={ar ? 'إغلاق' : 'Close'} onClick={onClose} className="grid h-8 w-8 place-items-center rounded-full border border-gold/50 bg-panel/80 text-gold">✕</button>
      </div>

      <svg viewBox="0 0 320 320" className="mx-auto w-full max-w-[420px]" role="img" aria-label={ar ? 'عجلة مربع ٩' : 'Square of 9 wheel'}>
        <circle cx={cx} cy={cy} r={r} fill="rgba(11,15,26,.6)" stroke="#F5C542" strokeOpacity="0.5" strokeWidth="1" />
        <circle cx={cx} cy={cy} r={r - 34} fill="none" stroke="#334155" strokeWidth="0.6" strokeDasharray="2 4" />
        {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
          const a = point(deg, r);
          return (
            <g key={`axis-${deg}`}>
              <line x1={cx} y1={cy} x2={a.x} y2={a.y} stroke="#475569" strokeWidth={deg % 90 === 0 ? 0.8 : 0.4} strokeDasharray="3 5" />
              <text {...point(deg, r + 10)} fill="#64748B" fontSize="8" textAnchor="middle" dominantBaseline="middle">{deg}°</text>
            </g>
          );
        })}
        {levels.map((level) => {
          const end = point(level.deg, r - 6);
          const priceAt = point(level.deg, r - 46);
          const color = level.type === 'SUPPORT' ? '#34D399' : level.type === 'RESISTANCE' ? '#FB7185' : '#F5C542';
          return (
            <g key={`${level.deg}-${level.price}`} data-sq9-spoke={level.deg} data-sq9-type={level.type}>
              <line x1={cx} y1={cy} x2={end.x} y2={end.y} stroke={color} strokeOpacity="0.75" strokeWidth={level.isCardinal ? 1.6 : 0.9} />
              <circle cx={end.x} cy={end.y} r={level.isCardinal ? 3 : 2} fill={color} />
              <text x={priceAt.x} y={priceAt.y} fill={color} fontSize="7.5" textAnchor="middle" dominantBaseline="middle">{fmt(level.price, unit)}</text>
            </g>
          );
        })}
        <circle cx={cx} cy={cy} r={26} fill="rgba(245,192,66,.12)" stroke="#F5C542" strokeWidth="1.4" />
        <text x={cx} y={cy - 5} fill="#F5C542" fontSize="8" textAnchor="middle">{fmt(pivotPrice, unit)}</text>
        <text x={cx} y={cy + 7} fill="#94A3B8" fontSize="6.5" textAnchor="middle">{ar ? 'المحور' : 'pivot'}</text>
      </svg>

      <div className="mt-1 flex items-center justify-center gap-3 text-[8px]">
        <span className="flex items-center gap-1 text-emerald-300"><i className="h-1.5 w-1.5 rounded-full bg-emerald-300" /> {ar ? 'دعم' : 'Support'} ({levels.filter((l) => l.type === 'SUPPORT').length})</span>
        <span className="flex items-center gap-1 text-rose-300"><i className="h-1.5 w-1.5 rounded-full bg-rose-300" /> {ar ? 'مقاومة' : 'Resistance'} ({levels.filter((l) => l.type === 'RESISTANCE').length})</span>
        <span className="text-slate-500">{ar ? 'الزوايا الأساسية أسمك' : 'cardinal angles thicker'}</span>
      </div>
      <p className="mt-2 text-[8px] leading-4 text-slate-500">
        {ar
          ? 'المستويات محسوبة من المحور نفسه الذي على الشارت (قمة/قاع محدد أو السعر الحالي). العجلة تنظم القراءة فقط؛ لا تدّعي أن الدرجات تتنبأ بالسعر.'
          : 'Same pivot levels as the chart, arranged on the circle. The wheel is a reading aid, not a prediction.'}
      </p>
    </div>
  );
}
