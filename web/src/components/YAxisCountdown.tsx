'use client';

import { useEffect, useState } from 'react';

const FRAME_SECONDS: Record<string, number> = {
  '1m': 60, '5m': 300, '15m': 900, '30m': 1800,
  '1h': 3600, '4h': 14400, '1D': 86400, '1W': 604800,
};

function remaining(frame: string, now: number): number {
  const duration = FRAME_SECONDS[String(frame).toLowerCase()] ?? FRAME_SECONDS[frame] ?? 3600;
  const current = Math.floor(now / 1000);
  return duration - (current % duration);
}

function format(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  return h > 0
    ? `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
    : `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

/** Live candle-close countdown pinned to the Y-axis (does not intercept chart input). */
export default function YAxisCountdown({ frame }: { frame: string }) {
  const [left, setLeft] = useState<number | null>(null);
  useEffect(() => {
    setLeft(remaining(frame, Date.now()));
    const timer = window.setInterval(() => setLeft(remaining(frame, Date.now())), 1000);
    return () => window.clearInterval(timer);
  }, [frame]);
  return (
    <div className="y-axis-countdown" data-countdown-live="true" data-countdown-frame={frame} translate="no">
      <span className="y-axis-countdown-label">CLOSE</span>
      <b>{left === null ? '--:--' : format(left)}</b>
    </div>
  );
}
