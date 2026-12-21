'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';

export interface AtomRow {
  key: string;
  label: string;
  icon: string;
  on: boolean;
  onToggle: () => void;
  /** Optional one-shot action (e.g. Draw enters picker mode on the chart). */
  onAction?: () => void;
  actionLabel?: string;
  onGear?: () => void;
  /** Action rows (open/scan) render a button instead of a fake switch. */
  hideSwitch?: boolean;
}

export interface AtomAnchor {
  left: number;
  right: number;
  /** Panel top (already includes the gap below the tapped chip). */
  top: number;
}

interface Props {
  title: string;
  /** One-line evidence status from the research review. */
  evidence?: string;
  rows: AtomRow[];
  onClose: () => void;
  closeLabel: string;
  /** Tapped chip rect: the panel docks directly under that chip. */
  anchor?: AtomAnchor | null;
}

/**
 * Per-school atom panel (Karim-style): one floating glass panel per school,
 * each strategy row with its own enable switch (+ optional Draw action) and
 * its own settings gear opening that tool's separate window.
 */
export default function SchoolAtomPanel({ title, rows, onClose, closeLabel, anchor, evidence }: Props) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const vw = typeof window !== 'undefined' ? window.innerWidth : 390;
  // Leave the price scale (right ~70px) untouched: the panel never covers the
  // axis labels (owner: price scale disappeared under the panel).
  const axisW = 70;
  const width = Math.min(300, Math.max(220, vw - 130));
  const side: 'right' | 'left' = anchor && anchor.right > vw / 2 ? 'right' : 'left';
  let left = 8;
  if (anchor) {
    left = side === 'right' ? anchor.right - width : anchor.left;
    left = Math.max(8, Math.min(left, vw - width - axisW - 8));
  }
  const top = anchor ? anchor.top : 196;
  if (!mounted) return null;
  return createPortal(
    <div
      data-school-atom-panel="true"
      data-atom-anchor-side={side}
      style={{ top, left, width }}
      className="fixed z-[85] max-h-[52dvh] overflow-y-auto rounded-2xl border border-gold/35 bg-[rgba(11,15,26,.82)] p-3 shadow-2xl backdrop-blur-md"
    >
      <div className="mb-2 flex items-center justify-between">
        <strong className="text-[12px] font-black text-gold">{title}</strong>
        <button
          type="button"
          aria-label={closeLabel}
          onClick={onClose}
          className="grid h-8 w-8 place-items-center rounded-full border border-gold/50 bg-panel/80 text-gold"
        >
          ✕
        </button>
      </div>
      {evidence && (
        <p data-atom-evidence="true" className="mb-2 rounded-lg border border-line bg-ink/50 px-2 py-1 text-[8px] leading-4 text-slate-400">{evidence}</p>
      )}
      <div className="space-y-1.5">
        {rows.map((row) => (
          <div key={row.key} className="flex items-center gap-2" data-atom-row={row.key}>
            <span aria-hidden="true" className={`h-2 w-2 shrink-0 rounded-full ${row.on ? 'bg-emerald-400' : 'bg-slate-600'}`} />
            <span aria-hidden="true" className="w-5 shrink-0 text-center text-[12px]" translate="no">{row.icon}</span>
            <span className="min-w-0 flex-1 truncate text-[11px] font-bold text-slate-200">{row.label}</span>
            {row.onAction && (
              <button
                type="button"
                data-atom-draw={row.key}
                onClick={row.onAction}
                className="min-h-9 shrink-0 rounded-lg border border-line bg-transparent px-2.5 text-[10px] font-bold text-slate-200"
              >
                {row.actionLabel || 'Draw'}
              </button>
            )}
            {!row.hideSwitch && (
            <button
              type="button"
              role="switch"
              aria-checked={row.on}
              data-atom-toggle={row.key}
              aria-label={row.label}
              onClick={row.onToggle}
              className={`relative h-6 w-11 shrink-0 rounded-full border transition ${row.on ? 'border-emerald-300 bg-emerald-500/70' : 'border-line bg-slate-700/70'}`}
            >
              <span className={`absolute top-1/2 h-4 w-4 -translate-y-1/2 rounded-full bg-white transition-all ${row.on ? 'end-1' : 'start-1'}`} />
            </button>
            )}
            {row.onGear && (
              <button
                type="button"
                data-atom-gear={row.key}
                aria-label={`${row.label} ⚙️`}
                onClick={row.onGear}
                className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-line bg-transparent text-slate-200"
              >
                ⚙️
              </button>
            )}
          </div>
        ))}
      </div>
    </div>,
    document.body,
  );
}
