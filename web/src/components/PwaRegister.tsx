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
      navigator.serviceWorker.register(`${base}/sw.js`, { scope: `${base}/` }).catch(() => {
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
