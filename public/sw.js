// Ular Tangga Rimba: offline cache. Raise VERSION whenever a file other than index.html changes.
const VERSION = 'ut-v2';
// '/' and not '/index.html': Cloudflare Pages redirects /index.html to /, and a browser refuses to open a page from a redirected answer.
const HOME = '/';
const SHELL = [HOME, '/manifest.webmanifest', '/favicon.svg', '/favicon.ico', '/icons/icon-192.png', '/icons/icon-512.png', '/fonts/gaegu-latin-400.woff2', '/fonts/gaegu-latin-700.woff2', '/vendor/three@0.160.0/three.module.min.js'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then(r => {
      // keep only the game itself, never a 404 page
      if (r.ok && !r.redirected && url.pathname === HOME) { const copy = r.clone(); e.waitUntil(caches.open(VERSION).then(c => c.put(HOME, copy))); }
      return r;
    }).catch(() => caches.match(HOME)));
    return;
  }
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => {
    if (r.ok) { const copy = r.clone(); e.waitUntil(caches.open(VERSION).then(c => c.put(req, copy))); }
    return r;
  })));
});
