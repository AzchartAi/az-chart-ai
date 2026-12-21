'use client';

import { createPortal } from 'react-dom';
import type { ReactNode } from 'react';

export type DrawingToolId =
  | 'trendline' | 'ray' | 'hline' | 'vline'
  | 'fib-retrace' | 'fib-extension' | 'fib-channel' | 'fib-time'
  | 'gann-fan' | 'gann-sq9' | 'gann-box'
  | 'harmonic' | 'elliott'
  | 'wave3' | 'wave5'
  | 'brush' | 'long' | 'short' | 'position';

export interface DrawingToolDef { id: DrawingToolId; icon: ReactNode; labelAr: string; labelEn: string }

/* Owner-described line-tool icons (icons only; the drawings keep their style):
   segment = slanted line with an anchor ring at each touch end; ray = the same
   line extended through both touches; vertical/horizontal = ONE plain thick
   line (no circles, no arrows — owner: «خط عريض رأسي أو أفقي كما هو»).
   Every other tool gets a purpose-drawn professional SVG glyph. */
const Svg = ({ children, size = 22 }: { children: ReactNode; size?: number }) => (
  <svg
    viewBox="0 0 24 24"
    width={size}
    height={size}
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {children}
  </svg>
);

const anchorDot = (cx: number, cy: number, r = 3.1) => (
  <>
    <circle cx={cx} cy={cy} r={r} fill="rgba(11,15,26,.92)" stroke="currentColor" strokeWidth="1.7" />
    <circle cx={cx} cy={cy} r="1" fill="currentColor" stroke="none" />
  </>
);

const TrendlineIcon = () => (
  <Svg>
    <line x1="6.4" y1="17.6" x2="17.6" y2="6.4" />
    {anchorDot(6.4, 17.6)}
    {anchorDot(17.6, 6.4)}
  </Svg>
);

const RayIcon = () => (
  <Svg>
    <line x1="2.5" y1="21.5" x2="21.5" y2="2.5" />
    {anchorDot(8, 16)}
    {anchorDot(16, 8)}
  </Svg>
);

const VlineIcon = () => (
  <Svg>
    <line x1="12" y1="3" x2="12" y2="21" strokeWidth="3.2" />
  </Svg>
);

const HlineIcon = () => (
  <Svg>
    <line x1="3" y1="12" x2="21" y2="12" strokeWidth="3.2" />
  </Svg>
);

const FibRetraceIcon = () => (
  <Svg>
    <line x1="3.5" y1="20.5" x2="14" y2="4" opacity=".55" strokeWidth="1.4" />
    <line x1="3" y1="20" x2="21" y2="20" />
    <line x1="4.5" y1="16" x2="20.5" y2="16" />
    <line x1="6" y1="12" x2="19" y2="12" />
    <line x1="7.5" y1="8" x2="17.5" y2="8" />
    <line x1="9" y1="4" x2="16" y2="4" />
  </Svg>
);

const FibExtensionIcon = () => (
  <Svg>
    <line x1="3.5" y1="20" x2="13" y2="8" opacity=".55" strokeWidth="1.4" />
    <line x1="3" y1="20" x2="19" y2="20" />
    <line x1="5.5" y1="15.5" x2="19" y2="15.5" />
    <line x1="8" y1="11" x2="19" y2="11" />
    <line x1="10.5" y1="6.5" x2="19" y2="6.5" />
    <path d="M19 20 V5.5" strokeWidth="1.5" />
    <polyline points="16.4,8 19,5.5 21.6,8" />
  </Svg>
);

const GannFanIcon = () => (
  <Svg>
    <line x1="4" y1="20" x2="21.5" y2="20" />
    <line x1="4" y1="20" x2="21" y2="15.5" opacity=".9" />
    <line x1="4" y1="20" x2="19.5" y2="10" opacity=".85" />
    <line x1="4" y1="20" x2="16.5" y2="5.5" opacity=".85" />
    <line x1="4" y1="20" x2="11.5" y2="3" opacity=".85" />
    <path d="M13.5 20 A9.5 9.5 0 0 1 15.6 13.6" opacity=".6" strokeWidth="1.3" />
    <circle cx="4" cy="20" r="1.7" fill="currentColor" stroke="none" />
  </Svg>
);

const GannSq9Icon = () => (
  <Svg>
    <rect x="3.5" y="3.5" width="17" height="17" rx="1.8" />
    <line x1="9.2" y1="3.5" x2="9.2" y2="20.5" opacity=".6" strokeWidth="1.2" />
    <line x1="14.8" y1="3.5" x2="14.8" y2="20.5" opacity=".6" strokeWidth="1.2" />
    <line x1="3.5" y1="9.2" x2="20.5" y2="9.2" opacity=".6" strokeWidth="1.2" />
    <line x1="3.5" y1="14.8" x2="20.5" y2="14.8" opacity=".6" strokeWidth="1.2" />
    <line x1="3.5" y1="20.5" x2="20.5" y2="3.5" strokeWidth="1.7" />
    <circle cx="12" cy="12" r="1.9" fill="currentColor" stroke="none" />
  </Svg>
);

const HarmonicIcon = () => (
  <Svg>
    <polyline points="2.5,17 6.5,5.5 11,13.5 15,6 21,11.5" />
    <circle cx="2.5" cy="17" r="1.5" fill="currentColor" stroke="none" />
    <circle cx="6.5" cy="5.5" r="1.5" fill="currentColor" stroke="none" />
    <circle cx="11" cy="13.5" r="1.5" fill="currentColor" stroke="none" />
    <circle cx="15" cy="6" r="1.5" fill="currentColor" stroke="none" />
    <circle cx="21" cy="11.5" r="2.1" fill="rgba(11,15,26,.92)" stroke="currentColor" strokeWidth="1.7" />
    <circle cx="21" cy="11.5" r="0.8" fill="currentColor" stroke="none" />
  </Svg>
);

const ElliottIcon = () => (
  <Svg>
    <polyline points="2.5,18 6.2,9.5 9.6,14 13.2,5.5 17.2,11 21.5,2.8" />
    <polyline points="13.2,5.5 15.4,8.4 17.2,11" opacity=".45" strokeWidth="1.2" />
    <circle cx="2.5" cy="18" r="1.4" fill="currentColor" stroke="none" />
    <circle cx="6.2" cy="9.5" r="1.4" fill="currentColor" stroke="none" />
    <circle cx="9.6" cy="14" r="1.4" fill="currentColor" stroke="none" />
    <circle cx="13.2" cy="5.5" r="1.4" fill="currentColor" stroke="none" />
    <circle cx="17.2" cy="11" r="1.4" fill="currentColor" stroke="none" />
    <circle cx="21.5" cy="2.8" r="1.7" fill="currentColor" stroke="none" />
  </Svg>
);

const BrushIcon = () => (
  <Svg>
    <path d="M18.37 2.63 14 7l-1.59-1.59a2 2 0 0 0-2.82 0L8 7l9 9 1.59-1.59a2 2 0 0 0 0-2.82L17 10l4.37-4.37a2.12 2.12 0 1 0-3-3Z" />
    <path d="M9 8c-2 3-4 3.5-7 4l8 10c3-3 3-5.5 4-8" />
    <path d="M14.5 17.5 4.5 15" />
  </Svg>
);

const FibChannelIcon = () => (
  <Svg>
    <line x1="3" y1="18" x2="21" y2="6" strokeWidth="1.4" />
    <line x1="3" y1="21" x2="21" y2="9" strokeWidth="1.4" strokeDasharray="3 2" />
    <line x1="3" y1="15" x2="21" y2="3" strokeWidth="1.4" strokeDasharray="3 2" />
  </Svg>
);
const FibTimeIcon = () => (
  <Svg>
    <line x1="4" y1="3" x2="4" y2="21" strokeWidth="1.6" />
    <line x1="10" y1="3" x2="10" y2="21" strokeWidth="1.3" strokeDasharray="3 2" />
    <line x1="15" y1="3" x2="15" y2="21" strokeWidth="1.3" strokeDasharray="3 2" />
    <line x1="21" y1="3" x2="21" y2="21" strokeWidth="1.3" strokeDasharray="3 2" />
  </Svg>
);
const GannBoxIcon = () => (
  <Svg>
    <rect x="3" y="4" width="18" height="16" strokeWidth="1.4" />
    <line x1="3" y1="12" x2="21" y2="12" strokeWidth="0.9" strokeDasharray="2 2" />
    <line x1="12" y1="4" x2="12" y2="20" strokeWidth="0.9" strokeDasharray="2 2" />
    <line x1="3" y1="4" x2="21" y2="20" strokeWidth="0.9" />
  </Svg>
);

const PositionIcon = () => (
  <Svg>
    <rect x="5" y="4" width="11" height="7" fill="rgba(52,211,153,.18)" stroke="#34d399" strokeWidth="1.4" />
    <rect x="5" y="13" width="11" height="7" fill="rgba(251,113,133,.18)" stroke="#fb7185" strokeWidth="1.4" />
    <line x1="3.5" y1="12" x2="20.5" y2="12" stroke="#FDE68A" strokeWidth="1.8" strokeDasharray="3 2" />
    <polyline points="18.5,5.5 21,3 23.5,5.5" stroke="#34d399" strokeWidth="1.8" transform="translate(-3.5 1)" />
    <polyline points="18.5,18.5 21,21 23.5,18.5" stroke="#fb7185" strokeWidth="1.8" transform="translate(-3.5 -1)" />
  </Svg>
);

export const DRAWING_TOOLS: DrawingToolDef[] = [
  { id: 'trendline', icon: <TrendlineIcon />, labelAr: 'قطعة بين نقطتين', labelEn: 'Segment' },
  { id: 'ray', icon: <RayIcon />, labelAr: 'خط ممتد الاتجاهين', labelEn: 'Infinite Line' },
  { id: 'vline', icon: <VlineIcon />, labelAr: 'خط رأسي (زمن)', labelEn: 'Vertical (Time)' },
  { id: 'hline', icon: <HlineIcon />, labelAr: 'خط أفقي (سعر)', labelEn: 'Horizontal (Price)' },
  { id: 'fib-retrace', icon: <FibRetraceIcon />, labelAr: 'تصحيح فيبوناتشي', labelEn: 'Fib Retracement' },
  { id: 'fib-extension', icon: <FibExtensionIcon />, labelAr: 'امتداد فيبوناتشي', labelEn: 'Fib Extension' },
  { id: 'fib-channel', icon: <FibChannelIcon />, labelAr: 'قناة فيبوناتشي', labelEn: 'Fib Channel' },
  { id: 'fib-time', icon: <FibTimeIcon />, labelAr: 'فيبوناتشي زمني', labelEn: 'Fib Time Zone' },
  { id: 'gann-fan', icon: <GannFanIcon />, labelAr: 'مروحة جان', labelEn: 'Gann Fan' },
  { id: 'gann-sq9', icon: <GannSq9Icon />, labelAr: 'مربع التسعة', labelEn: 'Square of 9' },
  { id: 'gann-box', icon: <GannBoxIcon />, labelAr: 'صندوق جان', labelEn: 'Gann Box' },
  { id: 'harmonic', icon: <HarmonicIcon />, labelAr: 'هارمونك يدوي XABCD', labelEn: 'Manual Harmonic' },
  { id: 'wave5', icon: <ElliottIcon />, labelAr: 'موجة خماسية 1-2-3-4-5', labelEn: 'Impulse 1-2-3-4-5' },
  { id: 'wave3', icon: <ElliottIcon />, labelAr: 'موجة ثلاثية A-B-C', labelEn: 'Correction A-B-C' },
  { id: 'elliott', icon: <ElliottIcon />, labelAr: 'دورة كاملة 0-5-A-B-C', labelEn: 'Full Cycle 0-5-A-B-C' },
  { id: 'brush', icon: <BrushIcon />, labelAr: 'فرشاة حرة', labelEn: 'Free Brush' },
  { id: 'position', icon: <PositionIcon />, labelAr: 'صفقة شراء/بيع', labelEn: 'Position (Buy/Sell)' },
];

export const DRAWING_TOOL_COLORS: Partial<Record<DrawingToolId, string>> = {
  trendline: '#F5C042', ray: '#38BDF8', vline: '#E2E8F0', hline: '#E2E8F0',
  'fib-retrace': '#A78BFA', 'fib-extension': '#C084FC', 'fib-channel': '#8B5CF6', 'fib-time': '#A78BFA',
  'gann-box': '#FBBF24',
  'gann-fan': '#FBBF24', 'gann-sq9': '#60A5FA',
  harmonic: '#F472B6', elliott: '#2DD4BF', wave5: '#2DD4BF', wave3: '#22D3EE', brush: '#FB923C', position: '#FDE68A',
};

export interface DrawingGroupDef { id: string; labelAr: string; labelEn: string; tools: DrawingToolId[] }

/** Side-toolbar groups (owner): one button per family, the family's tools
 *  open inside it, so the column stays short. */
export const DRAWING_GROUPS: DrawingGroupDef[] = [
  { id: 'lines', labelAr: 'الخطوط', labelEn: 'Lines', tools: ['trendline', 'ray', 'hline', 'vline'] },
  { id: 'fib', labelAr: 'فيبوناتشي', labelEn: 'Fibonacci', tools: ['fib-retrace', 'fib-extension', 'fib-channel', 'fib-time'] },
  { id: 'harmonic', labelAr: 'الهارمونيك', labelEn: 'Harmonic', tools: ['harmonic'] },
  { id: 'waves', labelAr: 'الموجات', labelEn: 'Waves', tools: ['wave5', 'wave3', 'elliott'] },
  { id: 'gann', labelAr: 'جان', labelEn: 'Gann', tools: ['gann-fan', 'gann-sq9', 'gann-box'] },
  { id: 'free', labelAr: 'حر وصفقة', labelEn: 'Free & Trade', tools: ['brush', 'position'] },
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
              <span translate="no" style={{ color: DRAWING_TOOL_COLORS[tool.id] }} className="flex items-center justify-center leading-none">{tool.icon}</span>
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
        {group(ar ? 'خطوط أساسية' : 'Basic Lines', ['trendline', 'ray', 'hline', 'vline'])}
        {group(ar ? 'فيبوناتشي' : 'Fibonacci', ['fib-retrace', 'fib-extension'])}
        {group(ar ? 'جان' : 'Gann', ['gann-fan', 'gann-sq9'])}
        {group(ar ? 'نماذج' : 'Patterns', ['harmonic', 'elliott'])}
        {group(ar ? 'حر وصفقة' : 'Free & Position', ['brush', 'position'])}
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
