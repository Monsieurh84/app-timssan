/* Timssan — service worker : app hors ligne + notifications */
const V = 'tm-v1';
const SHELL = ['/', '/manifest.webmanifest'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(V).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x !== V).map((x) => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  // Page de l'app : réseau d'abord (toujours à jour), cache si hors ligne
  if (u.origin === location.origin) {
    e.respondWith(fetch(e.request).then((r) => { const c = r.clone(); caches.open(V).then((x) => x.put(e.request, c)); return r; }).catch(() => caches.match(e.request).then((r) => r || caches.match('/'))));
    return;
  }
  // Images produits : cache d'abord
  if (u.hostname === 'cdn.shopify.com' || u.hostname.endsWith('timssan.com') && u.pathname.includes('/cdn/')) {
    e.respondWith(caches.open(V + '-img').then(async (c) => (await c.match(e.request)) || fetch(e.request).then((r) => { if (r.ok) c.put(e.request, r.clone()); return r; })));
  }
});
self.addEventListener('push', (e) => {
  let d = {}; try { d = e.data.json(); } catch { d = { title: 'Timssan', body: e.data && e.data.text() }; }
  e.waitUntil(self.registration.showNotification(d.title || 'Timssan', { body: d.body || '', icon: 'https://club.timssan.com/icon-180.png', badge: 'https://club.timssan.com/icon-180.png', image: d.image, data: { url: d.url || '/' } }));
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const path = (e.notification.data && e.notification.data.url) || '/';
  const target = '/#' + (path.startsWith('/') ? path : '/' + path);
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
    for (const c of list) { if ('focus' in c) { c.navigate(target); return c.focus(); } }
    return self.clients.openWindow(target);
  }));
});
