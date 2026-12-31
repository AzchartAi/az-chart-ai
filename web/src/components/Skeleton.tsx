/**
 * Small loading-skeleton primitives (owner 2026-12-31).
 *
 * Replaces misleading literal placeholders (`$0.00`, `--:--`, a bare loading
 * sentence) with reserved-space shimmer blocks so the layout does not shift
 * when live data arrives. Pure Tailwind, no extra dependency.
 */
import type { CSSProperties } from 'react';

interface SkeletonProps {
  className?: string;
  style?: CSSProperties;
  /** Accessible label announced while the content is loading. */
  label?: string;
}

export function Skeleton({ className = '', style, label }: SkeletonProps) {
  return (
    <span
      aria-hidden={label ? undefined : true}
      role={label ? 'status' : undefined}
      aria-label={label}
      className={`inline-block animate-pulse rounded bg-slate-500/25 ${className}`}
      style={style}
    />
  );
}

/** Two-line price block that reserves the exact price + change footprint. */
export function SkeletonPrice({ className = '' }: { className?: string }) {
  return (
    <span className={`flex shrink-0 flex-col gap-1 leading-none ${className}`} aria-label="loading price" role="status">
      <Skeleton className="h-2.5 w-14" />
      <Skeleton className="h-2 w-9" />
    </span>
  );
}

/** Countdown chip placeholder matching the `HH:MM:SS` footprint. */
export function SkeletonCountdown() {
  return <Skeleton className="h-3 w-12 rounded-sm" label="loading countdown" />;
}

/** Candlestick-chart loading state: faint skeleton candles + label. */
export function SkeletonChart({ label }: { label: string }) {
  const heights = [34, 52, 26, 64, 44, 70, 38, 56, 30, 60, 46, 66, 36, 50, 28, 58];
  return (
    <div className="absolute inset-0 z-30 flex flex-col items-center justify-center gap-4 bg-ink/40" role="status" aria-label={label}>
      <div className="flex h-28 items-end gap-1.5 opacity-60" aria-hidden="true">
        {heights.map((h, i) => (
          <span key={i} className="flex flex-col items-center justify-end" style={{ height: 112 }}>
            <Skeleton className="w-1 rounded-full" style={{ height: h }} />
          </span>
        ))}
      </div>
      <span className="text-[11px] text-slate-400">{label}</span>
    </div>
  );
}
