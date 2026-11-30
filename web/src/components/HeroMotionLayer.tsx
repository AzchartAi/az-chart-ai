'use client';

import { useEffect, useRef } from 'react';

const BUBBLES = [
  { x: 14, y: 24, size: 46, kind: 'glass' },
  { x: 78, y: 18, size: 32, kind: 'atomic' },
  { x: 88, y: 62, size: 38, kind: 'burning' },
  { x: 22, y: 72, size: 28, kind: 'atomic' },
  { x: 62, y: 84, size: 34, kind: 'glass' },
] as const;

/** Lightweight CSS/SVG motion layer inspired by circuit fingerprint + astrolabe references. */
export default function HeroMotionLayer() {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    let scroll = window.scrollY || 0;
    let px = 0;
    let py = 0;
    let tx = 0;
    let ty = 0;
    const onScroll = () => { scroll = window.scrollY || 0; };
    const onPointer = (event: PointerEvent) => {
      tx = (event.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      ty = (event.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
    };
    const tick = () => {
      px += (tx - px) * 0.05;
      py += (ty - py) * 0.05;
      root.style.setProperty('--hero-shift-x', `${(px * 18).toFixed(1)}px`);
      root.style.setProperty('--hero-shift-y', `${(py * 14).toFixed(1)}px`);
      root.style.setProperty('--hero-warp-y', `${(-((scroll % 600) / 600) * 40).toFixed(1)}px`);
      requestAnimationFrame(tick);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pointermove', onPointer, { passive: true });
    const raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pointermove', onPointer);
    };
  }, []);

  return (
    <div className="hero-motion-layer" ref={rootRef} data-hero-motion="true" data-atomic-bubbles="5" aria-hidden="true">
      <svg className="hero-fingerprint" viewBox="0 0 500 500" preserveAspectRatio="xMidYMid meet">
        <defs>
          <radialGradient id="hero-fp-glow">
            <stop offset="0" stopColor="#FDE68A" stopOpacity=".22" />
            <stop offset="1" stopColor="#F59E0B" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="250" cy="250" r="210" fill="url(#hero-fp-glow)" />
        {[190, 160, 132, 104, 76, 50].map((r, index) => (
          <circle
            key={r}
            className="hero-fp-ring"
            cx="250"
            cy="250"
            r={r}
            fill="none"
            stroke={index % 2 ? 'rgba(56,189,248,.35)' : 'rgba(245,192,66,.45)'}
            strokeWidth={index === 1 ? 1.6 : 1}
            strokeDasharray={index % 2 ? '4 9' : '18 6'}
            style={{ animationDelay: `${index * -1.4}s` }}
          />
        ))}
        {[0, 1, 2, 3, 4, 5, 6, 7].map((index) => {
          const angle = (index / 8) * Math.PI * 2;
          return <circle key={index} cx={250 + Math.cos(angle) * 190} cy={250 + Math.sin(angle) * 190} r={index % 2 ? 2.5 : 3.5} fill={index % 2 ? '#38BDF8' : '#F5C542'} />;
        })}
      </svg>

      <svg className="hero-astrolabe" viewBox="0 0 400 400" preserveAspectRatio="xMidYMid meet">
        <circle cx="200" cy="200" r="150" fill="none" stroke="rgba(56,189,248,.3)" strokeWidth="1" strokeDasharray="3 7" />
        <circle cx="200" cy="200" r="105" fill="none" stroke="rgba(245,192,66,.35)" strokeWidth="1.2" strokeDasharray="24 8" />
        <path d="M50 200 Q200 40 350 200 Q200 360 50 200" fill="none" stroke="rgba(253,230,138,.22)" strokeWidth="1" />
        <path d="M200 50 Q360 200 200 350 Q40 200 200 50" fill="none" stroke="rgba(56,189,248,.2)" strokeWidth="1" />
      </svg>

      {BUBBLES.map((bubble, index) => (
        <span
          key={index}
          className={`hero-bubble hero-bubble-${bubble.kind}`}
          style={{ left: `${bubble.x}%`, top: `${bubble.y}%`, width: bubble.size, height: bubble.size, animationDelay: `${index * -0.7}s` }}
        >
          <i />
        </span>
      ))}

      <span className="hero-gesture hero-gesture-1" />
      <span className="hero-gesture hero-gesture-2" />
    </div>
  );
}
