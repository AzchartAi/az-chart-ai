'use client';

import { SCHOOLS, type SchoolId } from '@/lib/schools';

interface Props {
  active: SchoolId | null;
  onSelect: (id: SchoolId) => void;
  t: (key: string) => string;
}

/** Seven isolated schools + one explicit AI Fusion mode. One tap = strict isolation. */
export default function SchoolSelector({ active, onSelect, t }: Props) {
  return (
    <div
      className="school-selector no-scrollbar flex flex-nowrap gap-1.5 overflow-x-auto px-1 py-2 md:flex-wrap md:px-2"
      role="tablist"
      aria-label="Trading schools"
      data-school-selector="true"
    >
      {SCHOOLS.map((school) => {
        const selected = school.id === active;
        return (
          <button
            key={school.id}
            type="button"
            role="tab"
            aria-selected={selected}
            data-school={school.id}
            data-school-active={selected ? 'true' : 'false'}
            onClick={() => onSelect(school.id)}
            className={`school-tab shrink-0 rounded-lg border px-2.5 py-1.5 text-[10px] font-bold transition ${selected ? 'border-gold bg-gold/15 text-gold' : 'border-line text-slate-400 hover:border-gold/50'}`}
            style={selected ? { borderColor: school.color, color: school.color } : undefined}
            title={t(school.descKey)}
          >
            <span className="ml-1" translate="no">{school.icon}</span>
            <span translate="no">{school.id === 'omni' ? 'AI FUSION' : school.short}</span>
          </button>
        );
      })}
    </div>
  );
}
