'use client';

import { useRef } from 'react';
import { SCHOOLS, type SchoolId } from '@/lib/schools';

interface Props {
  active: SchoolId[];
  onToggle: (id: SchoolId) => void;
  onToggleAll: () => void;
  onLongPress?: (id: SchoolId) => void;
  /** Per-school future button (path + targets in that school's style). */
  futureVis?: Partial<Record<string, boolean>>;
  fusionActive?: boolean;
  onToggleFusion?: () => void;
  onToggleFuture?: (school: SchoolId) => void;
  t: (key: string) => string;
}

/**
 * Independent school switches + one master switch.
 * Tap a school once to show it, again to hide it. The AI FUSION button shows
 * every school at once, or clears them all when something is already shown.
 */
export default function SchoolSelector({ active, onToggle, onToggleAll, onLongPress, futureVis, onToggleFuture, fusionActive = false, onToggleFusion, t }: Props) {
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
      {SCHOOLS.filter((school) => school.id !== 'omni').map((school, schoolIndex) => {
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
            onClick={() => {
              if (longFiredRef.current) { longFiredRef.current = false; return; }
              onToggle(school.id);
            }}
            className={`school-tab shrink-0 rounded-lg border px-2.5 py-1.5 text-[10px] font-bold transition ${selected ? 'border-gold bg-gold/15 text-gold' : 'border-line text-slate-400 hover:border-gold/50'}`}
            style={selected ? { borderColor: school.color, color: school.color } : undefined}
            title={`${t(school.descKey)} — ${onLongPress ? (t('tool.settings') || 'Settings') : ''}`} data-long-press-settings="true"
          >
            <span className="ml-1" translate="no">{school.icon}</span>
            <span translate="no">{school.short}</span>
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
      {onToggleFusion && (
        <button
          type="button"
          data-fusion-chip="true"
          aria-pressed={fusionActive}
          onClick={onToggleFusion}
          className={`school-tab shrink-0 rounded-lg border px-2.5 py-1.5 text-[10px] font-bold transition ${fusionActive ? 'border-gold bg-gold/20 text-gold' : 'border-gold/50 text-slate-200'}`}
          title={t('fusion.chip')}
        >
          <span className="ml-1" translate="no">✦</span>
          <span>{t('fusion.chip')}</span>
          {fusionActive && <span className="ml-1 text-[8px] text-gold" aria-hidden="true">●</span>}
        </button>
      )}
    </div>
  );
}
