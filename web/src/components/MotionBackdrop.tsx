'use client';

import { useEffect, useRef } from 'react';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  gold: boolean;
  phase: number;
}

const TAU = Math.PI * 2;

function mixColor(a: string, b: string, amount: number): string {
  const parse = (hex: string) => [1, 3, 5].map((index) => parseInt(hex.slice(index, index + 2), 16));
  const [ar, ag, ab] = parse(a);
  const [br, bg, bb] = parse(b);
  const m = (x: number, y: number) => Math.round(x + (y - x) * amount);
  return `rgb(${m(ar, br)},${m(ag, bg)},${m(ab, bb)})`;
}

/**
 * Lightweight 2D canvas that reads like a 3D particle field with a glowing
 * candlestick wave. It follows scroll/pointer/touch with parallax, caps DPR and
 * particle count on mobile, throttles frames, and stops when the tab is hidden.
 */
export default function MotionBackdrop() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let frame = 0;
    let raf = 0;
    let running = false;
    let particles: Particle[] = [];
    let scrollY = window.scrollY || 0;
    let lastScrollY = scrollY;
    let direction = 1;
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };

    const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const compact = () => window.innerWidth < 768;

    const buildParticles = () => {
      const count = reduced() ? 0 : (compact() ? 16 : 38);
      particles = Array.from({ length: count }, (_, index) => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (0.035 + (index % 5) * 0.012) * (index % 2 ? 1 : -1),
        vy: -0.02 - (index % 4) * 0.008,
        size: 0.7 + (index % 6) * 0.28,
        gold: index % 3 === 0,
        phase: index * 0.7,
      }));
      canvas.dataset.particles = String(count);
    };

    const draw = (time: number, once = false) => {
      frame += 1;
      if (!once && compact() && frame % 2 === 0) {
        raf = requestAnimationFrame(draw);
        return;
      }
      pointer.x += (pointer.tx - pointer.x) * 0.06;
      pointer.y += (pointer.ty - pointer.y) * 0.06;
      ctx.clearRect(0, 0, width, height);

      const drift = (scrollY * 0.025) % height;
      for (const particle of particles) {
        if (!once) {
          particle.x += particle.vx;
          particle.y += particle.vy + Math.sin(time * 0.0006 + particle.phase) * 0.06;
          if (particle.x < -10) particle.x = width + 10;
          if (particle.x > width + 10) particle.x = -10;
          if (particle.y < -10) particle.y = height + 10;
          if (particle.y > height + 10) particle.y = -10;
        }
        const x = particle.x + pointer.x * (particle.gold ? 12 : 24);
        const y = particle.y + pointer.y * (particle.gold ? 8 : 16) - drift;
        ctx.globalAlpha = particle.gold ? 0.55 : 0.36;
        ctx.fillStyle = particle.gold ? '#F5C542' : '#38BDF8';
        ctx.beginPath();
        ctx.arc(x, y, particle.size, 0, TAU);
        ctx.fill();
      }

      const count = compact() ? 14 : 24;
      const gap = width / (count - 1);
      const base = height * 0.82 - ((scrollY * 0.018) % 48) + pointer.y * 8;
      for (let index = 0; index < count; index += 1) {
        const wave = Math.sin(index * 0.55 + time * 0.00065 + scrollY * 0.0012);
        const y = base + wave * height * 0.075;
        const body = 10 + Math.abs(Math.sin(index * 0.83 + time * 0.0009)) * (compact() ? 16 : 26);
        const up = Math.sin(index * 0.92 + time * 0.0007) >= 0;
        const color = mixColor(up ? '#FDE68A' : '#38BDF8', direction > 0 ? '#fb3b53' : '#34d399', 0.75);
        const x = index * gap + pointer.x * (index % 2 ? 10 : -10);

        ctx.globalAlpha = 0.5;
        ctx.strokeStyle = color;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x, y - body * 0.55);
        ctx.lineTo(x, y + body * 0.55);
        ctx.stroke();

        ctx.globalAlpha = 0.85;
        ctx.fillStyle = color;
        const candleWidth = Math.max(2, Math.min(7, gap * 0.18));
        if (!compact()) {
          ctx.shadowBlur = 12;
          ctx.shadowColor = color;
        }
        ctx.fillRect(x - candleWidth / 2, y - body * 0.3, candleWidth, body * 0.6);
        ctx.shadowBlur = 0;
      }
      ctx.globalAlpha = 1;
      canvas.dataset.frame = String(frame);
      if (!once) raf = requestAnimationFrame(draw);
    };

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, compact() ? 1.5 : 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildParticles();
      if (reduced()) draw(0, true);
    };

    const onScroll = () => {
      const next = window.scrollY || 0;
      if (next > lastScrollY) direction = 1;
      else if (next < lastScrollY) direction = -1;
      lastScrollY = next;
      scrollY = next;
      canvas.dataset.warpDirection = direction > 0 ? 'down-crimson' : 'up-emerald';
    };
    const onPointerMove = (event: PointerEvent) => {
      pointer.tx = (event.clientX / Math.max(1, width) - 0.5) * 2;
      pointer.ty = (event.clientY / Math.max(1, height) - 0.5) * 2;
    };
    const onTouchMove = (event: TouchEvent) => {
      const touch = event.touches[0];
      if (!touch) return;
      pointer.tx = (touch.clientX / Math.max(1, width) - 0.5) * 2;
      pointer.ty = (touch.clientY / Math.max(1, height) - 0.5) * 2;
    };
    const onVisibility = () => {
      if (document.hidden) {
        cancelAnimationFrame(raf);
        running = false;
      } else if (!running) {
        running = true;
        raf = requestAnimationFrame(draw);
      }
    };

    resize();
    if (!reduced()) {
      running = true;
      raf = requestAnimationFrame(draw);
    }
    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('touchmove', onTouchMove);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="motion-backdrop"
      data-motion-backdrop="true"
      aria-hidden="true"
    />
  );
}
