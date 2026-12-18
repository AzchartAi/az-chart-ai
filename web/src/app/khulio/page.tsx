'use client';

import { useEffect } from 'react';

/**
 * Khulio is the terminal in Khulio mode (HRM + SMC only, astro off): one
 * shared UI instead of a second, drifting copy of it (owner decision).
 */
export default function KhulioPage() {
  useEffect(() => {
    try {
      window.location.replace(new URL('../terminal/?mode=khulio', window.location.href).toString());
    } catch {
      window.location.replace('/app-next/terminal/?mode=khulio');
    }
  }, []);
  return (
    <main className="grid min-h-screen place-items-center bg-ink text-sm text-slate-300" dir="rtl">
      <p>جارٍ فتح وضع خوليو…</p>
    </main>
  );
}
