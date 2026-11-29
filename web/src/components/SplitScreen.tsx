'use client';

import { useCallback, useRef, useState, type ReactNode } from 'react';

interface Props {
  top: ReactNode;
  bottom: ReactNode;
  className?: string;
}

const MIN_RATIO = 0.25;
const MAX_RATIO = 0.8;

/** Draggable horizontal divider that keeps the chart and analysis deck resizable. */
export default function SplitScreen({ top, bottom, className = '' }: Props) {
  const [ratio, setRatio] = useState(0.72);
  const rootRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);

  const applyClientY = useCallback((clientY: number) => {
    const root = rootRef.current;
    if (!root) return;
    const rect = root.getBoundingClientRect();
    if (!(rect.height > 0)) return;
    const next = (clientY - rect.top) / rect.height;
    setRatio(Math.min(MAX_RATIO, Math.max(MIN_RATIO, next)));
  }, []);

  const stopDragging = useCallback(() => {
    draggingRef.current = false;
  }, []);

  return (
    <div
      ref={rootRef}
      className={`relative flex min-h-screen w-full flex-col ${className}`}
      data-split-screen="true"
      data-split-ratio={ratio.toFixed(3)}
    >
      <div className="relative min-h-0" style={{ height: `calc(${ratio * 100}vh - 5px)` }} data-split-pane="top">
        {top}
      </div>

      <div
        role="separator"
        aria-orientation="horizontal"
        aria-label="Resize chart and analysis deck"
        aria-valuemin={Math.round(MIN_RATIO * 100)}
        aria-valuemax={Math.round(MAX_RATIO * 100)}
        aria-valuenow={Math.round(ratio * 100)}
        tabIndex={0}
        data-split-divider="true"
        data-split-handle="true"
        className="group relative z-20 flex h-[28px] shrink-0 cursor-row-resize touch-none items-center justify-center outline-none"
        onPointerDown={(event) => {
          draggingRef.current = true;
          try { event.currentTarget.setPointerCapture(event.pointerId); } catch { /* jsdom */ }
          applyClientY(event.clientY);
        }}
        onPointerMove={(event) => {
          if (draggingRef.current) applyClientY(event.clientY);
        }}
        onPointerUp={(event) => {
          stopDragging();
          try { event.currentTarget.releasePointerCapture(event.pointerId); } catch { /* jsdom */ }
        }}
        onPointerCancel={stopDragging}
        onLostPointerCapture={stopDragging}
        onKeyDown={(event) => {
          if (event.key === 'ArrowUp') setRatio((current) => Math.max(MIN_RATIO, current - 0.03));
          if (event.key === 'ArrowDown') setRatio((current) => Math.min(MAX_RATIO, current + 0.03));
          if (event.key === 'Home') setRatio(MIN_RATIO);
          if (event.key === 'End') setRatio(MAX_RATIO);
        }}
      >
        <span className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-gradient-to-r from-transparent via-amber-400/45 to-transparent" />
        <span
          translate="no"
          className="relative flex h-[20px] w-16 items-center justify-center rounded-full border border-amber-400/40 bg-[#0b0d12] text-[10px] leading-none text-amber-300/80 shadow-[0_0_14px_rgba(245,158,11,.28)] transition group-hover:border-amber-300/80 group-hover:text-amber-200"
        >
          ⋮
        </span>
      </div>

      <div className="relative flex-1" style={{ minHeight: `calc(${(1 - ratio) * 100}vh)` }} data-split-pane="bottom">
        {bottom}
      </div>
    </div>
  );
}
