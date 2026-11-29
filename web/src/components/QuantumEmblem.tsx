'use client';

import { useEffect, useRef } from 'react';

const SCHOOLS = ['GANN', 'SMC', 'ELT', 'HRM', 'QNT', 'VOL', 'PA'] as const;

/** 9D quantum crystal singularity with counter-rotating astrolabe rings and 7 liquidity streams. */
export default function QuantumEmblem() {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const update = (clientX: number, clientY: number) => {
      const rect = root.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const x = (clientX - rect.left - rect.width / 2) / rect.width;
      const y = (clientY - rect.top - rect.height / 2) / rect.height;
      root.style.setProperty('--qx', (x * 18).toFixed(2) + 'deg');
      root.style.setProperty('--qy', (-y * 18).toFixed(2) + 'deg');
      root.style.setProperty('--qx-shift', (x * 14).toFixed(1) + 'px');
      root.style.setProperty('--qy-shift', (y * 14).toFixed(1) + 'px');
    };
    const onPointer = (event: PointerEvent) => update(event.clientX, event.clientY);
    const onTouch = (event: TouchEvent) => {
      const touch = event.touches[0];
      if (touch) update(touch.clientX, touch.clientY);
    };
    const onOrientation = (event: DeviceOrientationEvent) => {
      if (typeof event.gamma === 'number' && typeof event.beta === 'number') {
        root.style.setProperty('--qx', (Math.max(-18, Math.min(18, event.gamma))).toFixed(2) + 'deg');
        root.style.setProperty('--qy', (Math.max(-18, Math.min(18, event.beta - 45))).toFixed(2) + 'deg');
      }
    };
    window.addEventListener('pointermove', onPointer, { passive: true });
    window.addEventListener('touchmove', onTouch, { passive: true });
    window.addEventListener('deviceorientation', onOrientation, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onPointer);
      window.removeEventListener('touchmove', onTouch);
      window.removeEventListener('deviceorientation', onOrientation);
    };
  }, []);

  return (
    <div
      ref={rootRef}
      className="quantum-emblem"
      data-quantum-emblem="true"
      data-liquidity-streams="7"
      aria-hidden="true"
    >
      <svg className="quantum-streams" viewBox="0 0 600 600" preserveAspectRatio="none">
        <defs>
          <linearGradient id="stream-gold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#38BDF8" stopOpacity="0" />
            <stop offset="0.6" stopColor="#F5C542" stopOpacity=".75" />
            <stop offset="1" stopColor="#FDE68A" stopOpacity="1" />
          </linearGradient>
        </defs>
        {SCHOOLS.map((school, index) => {
          const angle = (index / SCHOOLS.length) * Math.PI * 2;
          const sx = 300 + Math.cos(angle) * 330;
          const sy = 300 + Math.sin(angle) * 330;
          return (
            <path
              key={school}
              className="quantum-stream"
              data-school-stream={school}
              d={`M ${sx} ${sy} Q ${300 + Math.cos(angle) * 170} ${300 + Math.sin(angle) * 170}, 300 300`}
              fill="none"
              stroke="url(#stream-gold)"
              strokeWidth="1.6"
            />
          );
        })}
      </svg>

      <div className="quantum-core-wrap">
        <span className="quantum-ring quantum-ring-a" />
        <span className="quantum-ring quantum-ring-b" />
        <span className="quantum-ring quantum-ring-c" />
        <span className="quantum-shell quantum-shell-1" />
        <span className="quantum-shell quantum-shell-2" />
        <span className="quantum-shell quantum-shell-3" />
        <span className="quantum-singularity" />
        <span className="quantum-laser" />
      </div>
    </div>
  );
}
