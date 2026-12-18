'use client';

import { useRef } from 'react';
import type { ReactNode } from 'react';
import { SCHOOLS, type SchoolId } from '@/lib/schools';

interface Props {
  active: SchoolId[];
  onToggle: (id: SchoolId, rect?: { left: number; right: number; bottom: number }) => void;
  onToggleAll: () => void;
  onLongPress?: (id: SchoolId) => void;
  /** Per-school future button (path + targets in that school's style). */
  futureVis?: Partial<Record<string, boolean>>;
  onToggleFuture?: (school: SchoolId) => void;
  /** Optional chip rendered after the last school (left of VOL in RTL). */
  aiButton?: ReactNode;
  /** Khulio mode: render only these schools (no master/all). */
  only?: SchoolId[];
  lang?: 'ar' | 'en';
  t: (key: string) => string;
}

/**
 * Independent school switches + one master switch.
 * Tap a school once to show it, again to hide it. The AI FUSION button shows
 * every school at once, or clears them all when something is already shown.
 */
const AR_SHORT: Record<string, string> = { gann: 'جان', smc: 'سيولة', elliott: 'إليوت', harmonics: 'هارمونيك', priceAction: 'برايس', quant: 'كوانت', volume: 'حجم', omni: 'الكل' };

export default function SchoolSelector({ active, onToggle, onToggleAll, onLongPress, futureVis, onToggleFuture, aiButton, only, lang = 'ar', t }: Props) {
  const longTimerRef = useRef<number | null>(null);
  const longFiredRef = useRef(false);
  const startLongPress = (id: SchoolId) => {
    longFiredRef.current = false;
    if (longTimerRef.current) window.clearTimeout(longTimerRef.current);
    longTimerRef.current = window.setTimeout(() => {
      longFiredRef.current = true;
      onLongPress?.(id);
      try { navigator.vibrate?.(12); } catch { /* optional */ }
    }, 480);
  };
  const cancelLongPress = () => {
    if (longTimerRef.current) { window.clearTimeout(longTimerRef.current); longTimerRef.current = null; }
  };
  const allShown = active.includes('omni') || active.length >= SCHOOLS.length - 1;
  const partial = !allShown && active.length > 0;
  return (
    <div
      className="school-selector no-scrollbar flex flex-nowrap gap-1.5 overflow-x-auto px-1 py-2 md:flex-wrap md:px-2"
      role="group"
      aria-label="Trading schools"
      data-school-selector="true"
      data-schools-active={active.join(',')}
      data-schools-all={allShown ? 'true' : 'false'}
      data-schools-partial={partial ? 'true' : 'false'}
    >
      {SCHOOLS.filter((school) => school.id !== 'omni' && (!only || only.includes(school.id))).map((school, schoolIndex) => {
        const selected = active.includes(school.id);
        return (
          <span key={school.id} className="relative inline-flex shrink-0">
          <button
            key={school.id}
            type="button"
            aria-pressed={selected}
            data-school={school.id}
            data-school-active={selected ? 'true' : 'false'}
            onPointerDown={() => startLongPress(school.id)}
            onPointerUp={cancelLongPress}
            onPointerLeave={cancelLongPress}
            onPointerCancel={cancelLongPress}
            onContextMenu={(event) => event.preventDefault()}
            onClick={(event) => {
              if (longFiredRef.current) { longFiredRef.current = false; return; }
              const rect = event.currentTarget.getBoundingClientRect();
              onToggle(school.id, { left: rect.left, right: rect.right, bottom: rect.bottom });
            }}
            className={`school-tab shrink-0 rounded-lg border px-2.5 py-1.5 text-[10px] font-bold transition ${selected ? 'border-gold bg-gold/15 text-gold' : 'border-line text-slate-400 hover:border-gold/50'}`}
            style={selected ? { borderColor: school.color, color: school.color } : undefined}
            title={`${t(school.descKey)} — ${onLongPress ? (t('tool.settings') || 'Settings') : ''}`} data-long-press-settings="true"
          >
            <span className="ml-1" translate="no">{school.icon}</span>
            <span translate="no" className="whitespace-nowrap">{lang === 'ar' ? (AR_SHORT[school.id] || school.short) : school.short}</span>
          </button>
          {onToggleFuture && (
            <button
              type="button"
              data-school-future={school.id}
              aria-pressed={Boolean(futureVis?.[school.id])}
              aria-label={`${school.short} future`}
              title={`${school.short} future + targets`}
              onClick={(e) => { e.stopPropagation(); onToggleFuture(school.id); }}
              onPointerDown={(e) => e.stopPropagation()}
              className={`absolute -top-1.5 -end-1.5 z-10 grid h-4 w-4 place-items-center rounded-full border text-[8px] leading-none ${futureVis?.[school.id] ? 'border-gold bg-gold text-ink' : 'border-line bg-panel text-slate-400'}`}
            >
              ◈
            </button>
          )}
          </span>
        );
      })}
      {aiButton}
    </div>
  );
}
