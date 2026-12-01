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
        {/* Inner-gold micro circuitry + fingerprint whorls inspired by the supplied magic-fingerprint image. */}
        <g fill="none" stroke="#FFF3C4" strokeWidth=".6" opacity=".85">
          <path d="M50 64 C41 60 39 51 43 44 C47 37 57 36 61 42 C65 48 61 56 55 57 C50 58 47 54 49 50" />
          <path d="M50 70 C36 65 33 52 39 41 C45 30 61 29 69 39 C77 49 72 65 60 71" />
          <path d="M50 76 C31 70 27 52 35 37 C43 22 65 22 75 36 C85 50 79 72 64 79" />
        </g>
        <g fill="none" stroke="#F5C542" strokeWidth=".55" opacity=".75">
          <path d="M12 50 H26 L30 46 H38" />
          <path d="M12 58 H24 L28 62 H36" />
          <path d="M88 50 H74 L70 46 H62" />
          <path d="M88 58 H76 L72 62 H64" />
          <path d="M50 12 V26 L46 30 V38" />
          <path d="M50 88 V74 L54 70 V62" />
        </g>
        <g fill="#FFE9A8">
          {[ [26,50], [24,58], [74,50], [76,58], [50,26], [50,74], [46,38], [54,62] ].map(([cx, cy], i) => (
            <circle key={`node-${i}`} cx={cx} cy={cy} r={i % 2 ? 1.1 : 1.6} />
          ))}
        </g>
        <circle cx="50" cy="50" r="4" fill="#FDE68A" />
        {[0, 1, 2, 3, 4, 5, 6, 7].map((index) => {
          const angle = (index / 8) * Math.PI * 2;
          return <circle key={index} cx={50 + Math.cos(angle) * 38} cy={50 + Math.sin(angle) * 38} r={index % 2 ? 1.8 : 2.5} fill={index % 2 ? '#38BDF8' : '#FDE68A'} />;
        })}
      </svg>
    </span>
  );
}
