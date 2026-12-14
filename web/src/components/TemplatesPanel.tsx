'use client';

import { useState } from 'react';
import { createPortal } from 'react-dom';

export interface PresetDef { id: string; labelAr: string; labelEn: string }

export const PRESET_DEFS: PresetDef[] = [
  { id: 'conj-fwd', labelAr: 'اقتران أمامي', labelEn: 'Conjunction Forward' },
  { id: 'conj-rev', labelAr: 'اقتران عكسي', labelEn: 'Conjunction Reverse' },
  { id: 'square-fwd', labelAr: 'تربيع أمامي', labelEn: 'Square Forward' },
  { id: 'square-rev', labelAr: 'تربيع عكسي', labelEn: 'Square Reverse' },
  { id: 'trine-fwd', labelAr: 'تثليث أمامي', labelEn: 'Trine Forward' },
  { id: 'trine-rev', labelAr: 'تثليث عكسي', labelEn: 'Trine Reverse' },
  { id: 'helio-f+r', labelAr: 'شمسي: اقتران + تربيع + تثليث', labelEn: 'Helio: Conj + Square + Trine' },
];

interface Props {
  open: boolean;
  onClose: () => void;
  value: string;
  onChange: (id: string) => void;
  lang: 'ar' | 'en';
  t: (key: string) => string;
}

/** GPL template picker: full names (owner request), one tap applies + closes. */
export default function TemplatesPanel({ open, onClose, value, onChange, lang, t }: Props) {
  const [anchor, setAnchor] = useState<{ x: number; y: number } | null>(null);
  if (!open) return null;
  const ar = lang === 'ar';
  const vw = typeof window !== 'undefined' ? window.innerWidth : 390;
  const width = Math.min(320, Math.max(240, vw - 16));
  const left = anchor ? Math.max(8, Math.min(anchor.x, vw - width - 8)) : 8;
  const top = anchor ? anchor.y : 120;
  return createPortal(
    <>
      <div aria-hidden="true" onPointerDown={onClose} className="fixed inset-0 z-[84]" />
      <div
        role="dialog"
        aria-label={ar ? 'قوالب خطوط الكواكب' : 'GPL templates'}
        data-templates-panel="true"
        style={{ top, left, width }}
        className="fixed z-[85] max-h-[60dvh] overflow-y-auto rounded-2xl border border-gold/40 bg-[rgba(11,15,26,.5)] p-2.5 shadow-2xl"
        dir={ar ? 'rtl' : 'ltr'}
      >
        <div className="mb-2 flex items-center justify-between">
          <strong className="text-[12px] font-black text-gold">{ar ? '▤ قوالب خطوط الكواكب' : '▤ GPL Templates'}</strong>
          <button type="button" aria-label={ar ? 'إغلاق' : 'Close'} onClick={onClose} className="grid h-8 w-8 place-items-center rounded-full border border-gold/50 bg-panel/80 text-gold">✕</button>
        </div>
        <p className="mb-2 text-[9px] leading-4 text-slate-400">{ar ? 'اختر قالبًا جاهزًا لزوايا الكواكب (نوع الزاوية + الاتجاه + النظام).' : 'Pick a ready-made planet-angle template (aspect + direction + system).'}</p>
        <div className="space-y-1.5">
          {PRESET_DEFS.map((p2) => {
            const active = value === p2.id;
            return (
              <button
                key={p2.id}
                type="button"
                data-preset-option={p2.id}
                aria-pressed={active}
                onClick={() => { onChange(p2.id); onClose(); }}
                className={`flex min-h-10 w-full items-center justify-between gap-2 rounded-lg border px-2.5 text-[11px] font-bold ${active ? 'border-gold bg-gold/15 text-gold' : 'border-line text-slate-200 hover:border-gold/60'}`}
              >
                <span>{ar ? p2.labelAr : p2.labelEn}</span>
                <span translate="no" className="text-[9px] text-slate-500">{p2.id}</span>
                {active && <span translate="no">✓</span>}
              </button>
            );
          })}
        </div>
      </div>
    </>,
    document.body,
  );
}
