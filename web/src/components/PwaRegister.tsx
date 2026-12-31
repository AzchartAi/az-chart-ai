'use client';

import { useEffect } from 'react';

/**
 * Registers the service worker and exposes install prompt events to the UI.
 * Renders nothing.
 */
export default function PwaRegister() {
  useEffect(() => {
    const base = process.env.NEXT_PUBLIC_BASE_PATH || '/app-next';

    if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
      navigator.serviceWorker.register(`${base}/sw.js`, { scope: `${base}/` })
        .then((reg) => {
          // Periodic shell/data refresh is Chromium-only and requires an
          // installed PWA; failures are expected and harmless elsewhere.
          const periodic = (reg as ServiceWorkerRegistration & {
            periodicSync?: { register: (tag: string, opts: { minInterval: number }) => Promise<void> };
          }).periodicSync;
          if (periodic && typeof periodic.register === 'function') {
            periodic.register('az-refresh', { minInterval: 12 * 60 * 60 * 1000 }).catch(() => { /* optional */ });
          }
        })
        .catch(() => {
          /* offline support is optional; the app continues without it */
        });
    }

    const onInstallable = (event: Event) => {
      window.dispatchEvent(new CustomEvent('ghannamo-pwa-installable', { detail: event }));
    };

    window.addEventListener('beforeinstallprompt', onInstallable);
    return () => window.removeEventListener('beforeinstallprompt', onInstallable);
  }, []);

  return null;
}
