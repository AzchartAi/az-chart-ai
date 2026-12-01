'use client';

import { useEffect, useRef } from 'react';

interface Props {
  size?: number;
  hero?: boolean;
}

/** Gold circuit-fingerprint emblem with counter-rotating astrolabe rings. */
export default function FingerprintLogo({ size = 44, hero = false }: Props) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const onPointer = (event: PointerEvent) => {
      const rect = node.getBoundingClientRect();
      if (!rect.width) return;
      const x = (event.clientX - rect.left - rect.width / 2) / rect.width;
      const y = (event.clientY - rect.top - rect.height / 2) / rect.height;
      node.style.setProperty('--fp-x', `${(x * 14).toFixed(1)}deg`);
      node.style.setProperty('--fp-y', `${(-y * 14).toFixed(1)}deg`);
    };
    window.addEventListener('pointermove', onPointer, { passive: true });
    return () => window.removeEventListener('pointermove', onPointer);
  }, []);

  return (
    <span
      ref={ref}
      className={`fingerprint-logo ${hero ? 'fingerprint-logo-hero' : ''}`}
      data-fingerprint-logo="true"
      style={{ width: hero ? 'min(420px, 78vw)' : size, height: hero ? 'min(420px, 78vw)' : size }}
      aria-hidden="true"
    >
      <span className="fp-ring fp-ring-a" />
      <span className="fp-ring fp-ring-b" />
      <span className="fp-ring fp-ring-c" />
      <svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet">
        <defs>
          <radialGradient id={hero ? 'fp-core-hero' : 'fp-core'} cx="34%" cy="28%" r="72%">
            <stop offset="0" stopColor="#FFFBEB" />
            <stop offset="45%" stopColor="#F5C542" />
            <stop offset="100%" stopColor="#78350F" />
          </radialGradient>
        </defs>
        <circle cx="50" cy="50" r="38" fill="none" stroke="rgba(245,192,66,.65)" strokeWidth="1" strokeDasharray="2 5" />
        <circle cx="50" cy="50" r="30" fill="none" stroke="rgba(253,230,138,.8)" strokeWidth="1.4" strokeDasharray="16 5" />
        <circle cx="50" cy="50" r="22" fill="none" stroke="rgba(56,189,248,.7)" strokeWidth="1.2" strokeDasharray="7 4" />
        <circle cx="50" cy="50" r="14" fill={`url(#${hero ? 'fp-core-hero' : 'fp-core'})`} opacity=".9" />
        <circle cx="50" cy="50" r="4" fill="#FDE68A" />
        {[0, 1, 2, 3, 4, 5, 6, 7].map((index) => {
          const angle = (index / 8) * Math.PI * 2;
          return <circle key={index} cx={50 + Math.cos(angle) * 38} cy={50 + Math.sin(angle) * 38} r={index % 2 ? 1.8 : 2.5} fill={index % 2 ? '#38BDF8' : '#FDE68A'} />;
        })}
      </svg>
    </span>
  );
}
