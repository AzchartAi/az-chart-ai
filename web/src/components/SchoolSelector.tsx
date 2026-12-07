'use client';

import { useRef } from 'react';
import { SCHOOLS, type SchoolId } from '@/lib/schools';

interface Props {
  active: SchoolId[];
  onToggle: (id: SchoolId) => void;
  onToggleAll: () => void;
  onLongPress?: (id: SchoolId) => void;
  t: (key: string) => string;
}

/**
 * Independent school switches + one master switch.
 * Tap a school once to show it, again to hide it. The AI FUSION button shows
 * every school at once, or clears them all when something is already shown.
 */
export default function SchoolSelector({ active, onToggle, onToggleAll, onLongPress, t }: Props) {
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
      <button
        type="button"
        data-school="all"
        data-school-master="true"
        data-school-active={allShown ? 'true' : 'false'}
        data-school-partial={partial ? 'true' : 'false'}
        onClick={onToggleAll}
        className={`school-tab shrink-0 rounded-lg border px-2.5 py-1.5 text-[10px] font-bold transition ${allShown ? 'border-gold bg-gold/15 text-gold' : partial ? 'border-dashed border-gold/60 text-gold/80' : 'border-line text-slate-400 hover:border-gold/50'}`}
        title={allShown ? 'Hide all schools' : 'Show all schools'}
      >
        <span className="ml-1" translate="no">✧</span>
        <span translate="no">ALL</span>
      </button>
      {SCHOOLS.filter((school) => school.id !== 'omni').map((school) => {
        const selected = active.includes(school.id);
        return (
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
        );
      })}
    </div>
  );
}
