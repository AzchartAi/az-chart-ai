'use client';

import { createPortal } from 'react-dom';
import type { ReactNode } from 'react';

export type DrawingToolId =
  | 'trendline' | 'ray' | 'hline' | 'vline' | 'measure'
  | 'fib-retrace' | 'fib-extension'
  | 'gann-fan' | 'gann-sq9'
  | 'harmonic' | 'elliott'
  | 'brush' | 'long' | 'short';

export interface DrawingToolDef { id: DrawingToolId; icon: ReactNode; labelAr: string; labelEn: string }

/* Owner-described line-tool icons (icons only; the drawings keep their style):
   segment = slanted line with a circle at each touch end; ray = the two
   circles with an extended horizontal line underneath; vertical/horizontal =
   double-headed arrows. */
const anchorDot = (cx: number, cy: number) => (
  <>
    <circle cx={cx} cy={cy} r="3.4" fill="rgba(11,15,26,.92)" stroke="currentColor" strokeWidth="1.7" />
    <circle cx={cx} cy={cy} r="1" fill="currentColor" stroke="none" />
  </>
);
const TrendlineIcon = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
    <line x1="6" y1="18" x2="18" y2="6" />
    {anchorDot(6, 18)}{anchorDot(18, 6)}
  </svg>
);
const RayIcon = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
    <line x1="6" y1="12" x2="18" y2="5" />
    {anchorDot(6, 12)}{anchorDot(18, 5)}
    <line x1="2.5" y1="19.5" x2="21.5" y2="19.5" />
  </svg>
);
const VlineIcon = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
    <line x1="12" y1="5" x2="12" y2="19" />
    <polyline points="8,9 12,4.5 16,9" />
    <polyline points="8,15 12,19.5 16,15" />
  </svg>
);
const HlineIcon = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
    <line x1="5" y1="12" x2="19" y2="12" />
    <polyline points="9,8 4.5,12 9,16" />
    <polyline points="15,8 19.5,12 15,16" />
  </svg>
);

export const DRAWING_TOOLS: DrawingToolDef[] = [
  { id: 'trendline', icon: <TrendlineIcon />, labelAr: 'قطعة بين نقطتين', labelEn: 'Segment' },
  { id: 'ray', icon: <RayIcon />, labelAr: 'خط ممتد الاتجاهين', labelEn: 'Infinite Line' },
  { id: 'vline', icon: <VlineIcon />, labelAr: 'خط رأسي (زمن)', labelEn: 'Vertical (Time)' },
  { id: 'hline', icon: <HlineIcon />, labelAr: 'خط أفقي (سعر)', labelEn: 'Horizontal (Price)' },
  { id: 'measure', icon: '↔', labelAr: 'قياس المسافة', labelEn: 'Measure' },
  { id: 'fib-retrace', icon: '▤', labelAr: 'تصحيح فيبوناتشي', labelEn: 'Fib Retracement' },
  { id: 'fib-extension', icon: '▥', labelAr: 'امتداد فيبوناتشي', labelEn: 'Fib Extension' },
  { id: 'gann-fan', icon: '◢', labelAr: 'مروحة جان', labelEn: 'Gann Fan' },
  { id: 'gann-sq9', icon: '▦', labelAr: 'مربع التسعة', labelEn: 'Square of 9' },
  { id: 'harmonic', icon: '🌀', labelAr: 'هارمونك يدوي XABCD', labelEn: 'Manual Harmonic' },
  { id: 'elliott', icon: '🌊', labelAr: 'موجي يدوي إليوت', labelEn: 'Manual Elliott Wave' },
  { id: 'brush', icon: <span aria-hidden="true" className="text-[16px] leading-none text-cyan-300">∿</span>, labelAr: 'فرشاة حرة', labelEn: 'Free Brush' },
  { id: 'long', icon: <span aria-hidden="true" className="text-[15px] leading-none text-emerald-400">▲</span>, labelAr: 'صفقة شراء', labelEn: 'Long Position' },
  { id: 'short', icon: <span aria-hidden="true" className="text-[15px] leading-none text-rose-400">▼</span>, labelAr: 'صفقة بيع', labelEn: 'Short Position' },
];

interface Props {
  open: boolean;
  onClose: () => void;
  active: DrawingToolId | null;
  onPick: (tool: DrawingToolId) => void;
  magnet: boolean;
  onToggleMagnet: () => void;
  onHideAll: () => void;
  onClearAll: () => void;
  lang: 'ar' | 'en';
}

/** Professional drawing drawer (TradingView-style, owner request): bottom sheet
 *  with basic lines, Fibonacci, Gann, and pattern layers; magnet/hide/clear. */
export default function DrawingToolsPanel(p: Props) {
  if (!p.open) return null;
  const ar = p.lang === 'ar';
  const group = (title: string, ids: DrawingToolId[]) => (
    <div>
      <div className="mb-1.5 mt-2 text-[10px] font-black tracking-wide text-gold">{title}</div>
      <div className="grid grid-cols-3 gap-1.5">
        {DRAWING_TOOLS.filter((tool) => ids.includes(tool.id)).map((tool) => {
          const on = p.active === tool.id;
          return (
            <button
              key={tool.id}
              type="button"
              data-drawing-tool={tool.id}
              aria-pressed={on}
              onClick={(event) => { event.stopPropagation(); p.onPick(tool.id); }}
              className={`flex min-h-14 flex-col items-center justify-center gap-1 rounded-xl border px-1 py-2 text-[9px] font-bold leading-tight ${on ? 'border-gold bg-gold/15 text-gold' : 'border-line bg-[rgba(11,15,26,.5)] text-slate-200 hover:border-gold/60'}`}
            >
              <span translate="no" className="text-[15px] leading-none">{tool.icon}</span>
              <span>{ar ? tool.labelAr : tool.labelEn}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
  return createPortal(
    <>
      <div aria-hidden="true" onPointerDown={p.onClose} className="fixed inset-0 z-[82] bg-black/40" />
      <div
        role="dialog"
        aria-label={ar ? 'رسومات الشارت' : 'Chart drawings'}
        data-drawing-panel="true"
        dir={ar ? 'rtl' : 'ltr'}
        className="fixed inset-x-2 bottom-[calc(var(--bottom-dock-height,148px)+8px)] z-[83] max-h-[52dvh] overflow-y-auto rounded-2xl border border-gold/40 bg-[rgba(11,15,26,.5)] p-3 shadow-2xl md:left-auto md:right-4 md:w-[420px]"
      >
        <div className="mb-1 flex items-center justify-between">
          <strong className="text-[12px] font-black text-gold">{ar ? '✏️ رسومات الشارت' : '✏️ Chart Drawings'}</strong>
          <button type="button" aria-label={ar ? 'إغلاق' : 'Close'} onClick={p.onClose} className="grid h-8 w-8 place-items-center rounded-full border border-gold/50 bg-panel/80 text-gold">✕</button>
        </div>
        <p className="text-[9px] leading-4 text-slate-400">
          {ar ? 'اختر أداة ثم انقر على الشارت لوضع النقاط. خط أفقي/رأسي بنقرة واحدة، خط الاتجاه وفيبوناتشي بنقرتين.' : 'Pick a tool, then click the chart to place points. Horizontal/vertical take one click; trendline/Fibonacci take two.'}
        </p>
        {group(ar ? 'خطوط أساسية' : 'Basic Lines', ['trendline', 'ray', 'hline', 'vline', 'measure'])}
        {group(ar ? 'فيبوناتشي' : 'Fibonacci', ['fib-retrace', 'fib-extension'])}
        {group(ar ? 'جان' : 'Gann', ['gann-fan', 'gann-sq9'])}
        {group(ar ? 'نماذج' : 'Patterns', ['harmonic', 'elliott'])}
        {group(ar ? 'حر وصفقة' : 'Free & Position', ['brush', 'long', 'short'])}
        <div className="mt-3 grid grid-cols-3 gap-1.5">
          <button type="button" data-drawing-magnet="true" aria-pressed={p.magnet} onClick={p.onToggleMagnet} className={`min-h-9 rounded-lg border px-1 text-[10px] font-bold ${p.magnet ? 'border-gold bg-gold/15 text-gold' : 'border-line text-slate-300'}`}>
            🧲 {ar ? 'المغناطيس' : 'Magnet'}
          </button>
          <button type="button" data-drawing-hide-all="true" onClick={p.onHideAll} className="min-h-9 rounded-lg border border-line px-1 text-[10px] font-bold text-slate-300 hover:border-gold/60">
            👁 {ar ? 'إخفاء الكل' : 'Hide All'}
          </button>
          <button type="button" data-drawing-clear-all="true" onClick={p.onClearAll} className="min-h-9 rounded-lg border border-line px-1 text-[10px] font-bold text-rose-300 hover:border-rose-400">
            🗑 {ar ? 'مسح الكل' : 'Clear All'}
          </button>
        </div>
      </div>
    </>,
    document.body,
  );
}
