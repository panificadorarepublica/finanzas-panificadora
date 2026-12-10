// Finanzas · Panificadora República — funciona sin señal
const CACHE = 'finanzas-v19';
const SHELL = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => Promise.all(SHELL.map((u) => c.add(u).catch(() => {})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return; // la base de datos va directo por internet
  if (req.mode === 'navigate') {
    // Página: intenta la versión nueva; si la señal tarda más de 4 s o no hay, abre la guardada
    e.respondWith(new Promise((resolve) => {
      let listo = false;
      const usarCache = () => caches.match('./index.html').then((r) => { if (r && !listo) { listo = true; resolve(r); } });
      const t = setTimeout(usarCache, 4000);
      fetch(req).then((r) => {
        clearTimeout(t);
        if (r.ok) caches.open(CACHE).then((c) => c.put('./index.html', r.clone()));
        if (!listo) { listo = true; resolve(r); }
      }).catch(() => { clearTimeout(t); usarCache().then(() => { if (!listo) { listo = true; resolve(new Response('Sin conexión', { status: 503 })); } }); });
    }));
    return;
  }
  e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((r) => {
    if (r.ok) { const copia = r.clone(); caches.open(CACHE).then((c) => c.put(req, copia)); }
    return r;
  })));
});
