'use client';

import { createPortal } from 'react-dom';

export type DrawingToolId =
  | 'trendline' | 'ray' | 'hline' | 'vline' | 'measure'
  | 'fib-retrace' | 'fib-extension'
  | 'gann-fan' | 'gann-sq9'
  | 'harmonic' | 'elliott';

export interface DrawingToolDef { id: DrawingToolId; icon: string; labelAr: string; labelEn: string }

export const DRAWING_TOOLS: DrawingToolDef[] = [
  { id: 'trendline', icon: '╱', labelAr: 'قطعة بين نقطتين', labelEn: 'Segment' },
  { id: 'ray', icon: '∞', labelAr: 'خط ممتد الاتجاهين', labelEn: 'Infinite Line' },
  { id: 'vline', icon: '│', labelAr: 'خط رأسي (زمن)', labelEn: 'Vertical (Time)' },
  { id: 'hline', icon: '—', labelAr: 'خط أفقي (سعر)', labelEn: 'Horizontal (Price)' },
  { id: 'measure', icon: '↔', labelAr: 'قياس المسافة', labelEn: 'Measure' },
  { id: 'fib-retrace', icon: '▤', labelAr: 'تصحيح فيبوناتشي', labelEn: 'Fib Retracement' },
  { id: 'fib-extension', icon: '▥', labelAr: 'امتداد فيبوناتشي', labelEn: 'Fib Extension' },
  { id: 'gann-fan', icon: '◢', labelAr: 'مروحة جان', labelEn: 'Gann Fan' },
  { id: 'gann-sq9', icon: '▦', labelAr: 'مربع التسعة', labelEn: 'Square of 9' },
  { id: 'harmonic', icon: '🌀', labelAr: 'هارمونك يدوي XABCD', labelEn: 'Manual Harmonic' },
  { id: 'elliott', icon: '🌊', labelAr: 'موجي يدوي إليوت', labelEn: 'Manual Elliott Wave' },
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
