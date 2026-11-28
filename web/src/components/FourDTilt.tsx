'use client';

import { useEffect } from 'react';

const MAX_TILT = 2.2;

/**
 * Global, pointer-driven 4D tilt. Writes transform inputs to CSS custom
 * properties on <html>; consumes them with `.four-d-tilt` / `.four-d-shimmer`.
 * Renders no UI.
 */
export default function FourDTilt() {
  useEffect(() => {
    const root = document.documentElement;

    // Viewport size is cached here and refreshed only on resize, so the
    // animation frame never performs a layout read.
    let viewWidth = Math.max(window.innerWidth, 1);
    let viewHeight = Math.max(window.innerHeight, 1);
    let pointerX = viewWidth / 2;
    let pointerY = viewHeight / 2;
    let frame = 0;
    let tracking = false;

    const paint = () => {
      frame = 0;
      if (!tracking) return;

      const nx = Math.max(-1, Math.min(1, (pointerX / viewWidth) * 2 - 1));
      const ny = Math.max(-1, Math.min(1, (pointerY / viewHeight) * 2 - 1));

      root.style.setProperty('--tilt-x', `${(-ny * MAX_TILT).toFixed(2)}deg`);
      root.style.setProperty('--tilt-y', `${(nx * MAX_TILT).toFixed(2)}deg`);
      root.style.setProperty('--pointer-x', `${((pointerX / viewWidth) * 100).toFixed(2)}%`);
      root.style.setProperty('--pointer-y', `${((pointerY / viewHeight) * 100).toFixed(2)}%`);
    };

    const schedule = (x: number, y: number) => {
      pointerX = x;
      pointerY = y;
      tracking = true;
      if (frame === 0) frame = window.requestAnimationFrame(paint);
    };

    const onPointerMove = (event: PointerEvent) => {
      schedule(event.clientX, event.clientY);
    };

    const onTouchMove = (event: TouchEvent) => {
      const touch = event.touches[0];
      if (touch) schedule(touch.clientX, touch.clientY);
    };

    const easeBack = () => {
      tracking = false;
      if (frame !== 0) {
        window.cancelAnimationFrame(frame);
        frame = 0;
      }
      // The 150ms CSS transition on `.four-d-tilt` eases this back to rest.
      root.style.setProperty('--tilt-x', '0deg');
      root.style.setProperty('--tilt-y', '0deg');
      root.style.setProperty('--pointer-x', '50%');
      root.style.setProperty('--pointer-y', '50%');
    };

    const onResize = () => {
      viewWidth = Math.max(window.innerWidth, 1);
      viewHeight = Math.max(window.innerHeight, 1);
    };

    document.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('pointerleave', easeBack, { passive: true });
    document.addEventListener('touchmove', onTouchMove, { passive: true });
    document.addEventListener('touchend', easeBack, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });

    return () => {
      document.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerleave', easeBack);
      document.removeEventListener('touchmove', onTouchMove);
      document.removeEventListener('touchend', easeBack);
      window.removeEventListener('resize', onResize);
      if (frame !== 0) window.cancelAnimationFrame(frame);
      root.style.setProperty('--tilt-x', '0deg');
      root.style.setProperty('--tilt-y', '0deg');
    };
  }, []);

  return null;
}
