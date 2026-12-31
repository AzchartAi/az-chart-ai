/* AZ Chart.ai service worker — offline shell for the app under /app-next/ */
const CACHE = 'AZ-CHART-AI-v2';
const scope = self.registration.scope;
const TERMINAL_URL = `${scope}terminal/`;

const PRECACHE = [
  scope,
  `${scope}manifest.webmanifest`,
  `${scope}icons/icon-192.png`,
  `${scope}icons/icon-512.png`,
  `${scope}icons/icon-512-maskable.png`,
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => cache.addAll(PRECACHE))
      .then(() => self.skipWaiting())
      .catch(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

async function networkFirst(request) {
  const cache = await caches.open(CACHE);
  try {
    const response = await fetch(request);
    if (response && response.ok) cache.put(request, response.clone());
    return response;
  } catch (error) {
    const cached = await cache.match(request);
    if (cached) return cached;
    const shell = await cache.match(scope);
    return shell || Response.error();
  }
}

async function cacheFirst(request) {
  const cache = await caches.open(CACHE);
  const cached = await cache.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (response && response.ok && response.type === 'basic') cache.put(request, response.clone());
  return response;
}

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  // Market data is always live: never cache Binance API responses.
  if (/binance/i.test(url.hostname) || /binance/i.test(url.pathname) || /binance/i.test(url.search)) return;
  if (url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith(networkFirst(request));
    return;
  }
  event.respondWith(cacheFirst(request));
});

self.addEventListener('message', (event) => {
  const data = event.data || {};
  if (data.type === 'SKIP_WAITING') { self.skipWaiting(); return; }
  // The open page can ask the SW to raise a notification (uses the same
  // permission the page already requested; works even if the tab is backgrounded).
  if (data.type === 'SHOW_NOTIFICATION' && data.title) {
    event.waitUntil(
      self.registration.showNotification(data.title, {
        body: data.body || '',
        tag: data.tag || 'az-factory',
        icon: `${scope}icons/icon-192.png`,
        badge: `${scope}icons/icon-192.png`,
        data: { url: data.url || TERMINAL_URL },
      }).catch(() => { /* notifications optional */ }),
    );
  }
});

// Periodic background refresh (Chromium + installed PWA only). This keeps the
// app shell and bundled data fresh; it does NOT run the React factory scan or
// send Telegram — those need the open page and its localStorage config.
self.addEventListener('periodicsync', (event) => {
  if (event.tag !== 'az-refresh') return;
  event.waitUntil((async () => {
    try {
      const cache = await caches.open(CACHE);
      const refresh = [scope, TERMINAL_URL, `${scope}manifest.webmanifest`];
      await Promise.all(refresh.map(async (url) => {
        try {
          const res = await fetch(url, { cache: 'no-store' });
          if (res && res.ok) await cache.put(url, res.clone());
        } catch { /* offline: keep existing cache */ }
      }));
    } catch { /* periodic sync is best-effort */ }
  })());
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const target = (event.notification.data && event.notification.data.url) || TERMINAL_URL;
  event.waitUntil((async () => {
    const all = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const client of all) {
      if ('focus' in client) {
        try { client.navigate(target); } catch { /* navigate optional */ }
        return client.focus();
      }
    }
    if (self.clients.openWindow) return self.clients.openWindow(target);
  })());
});
