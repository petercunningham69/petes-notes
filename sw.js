/* Archimedia Notes service worker: keeps the app itself available offline. Notes live in IndexedDB and Supabase. */
const VERSION = 'petes-notes-v32';
const SHELL = ['./', 'index.html', 'styles.css?v=25', 'app.js?v=31', 'manifest.webmanifest', 'vendor/supabase.js', 'vendor/purify.min.js', 'vendor/jszip.min.js', 'vendor/pdfjs/pdf.min.mjs', 'vendor/pdfjs/pdf.worker.min.mjs', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png', 'icons/logo.png', 'icons/logo-dark.png', 'favicon.ico'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('petes-notes-') && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  // network first so updates arrive quickly, cache as the offline fallback
  const fresh = e.request.mode === 'navigate' || /\/(index\.html)?$/.test(url.pathname) ? fetch(e.request, { cache: 'no-cache' }) : fetch(e.request);
  e.respondWith(fresh.then(r => { const copy = r.clone(); caches.open(VERSION).then(c => c.put(e.request, copy)); return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: false }).then(r => r || caches.match('index.html'))));
});
