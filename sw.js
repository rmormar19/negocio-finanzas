/* Mi negocio · service worker: la app abre sin internet. Los datos viven en el celular (localStorage), no acá. */
const V = 'minegocio-202612311927';
const BASE = ['./', './index.html', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png'];
/* al instalar una versión nueva se piden los archivos al servidor, nunca a la copia del navegador */
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(BASE.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('minegocio-') && k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;          /* el servidor (POST) y las fuentes de Google van siempre directo */
  /* primero lo guardado (abre al instante y sin señal); si hay internet, se refresca por detrás para la próxima vez */
  e.respondWith(caches.open(V).then(c => c.match(r.mode === 'navigate' ? './index.html' : r, { ignoreSearch: true }).then(hit => {
    const red = fetch(r.mode === 'navigate' ? new Request('./index.html', { cache: 'no-cache' }) : new Request(r, { cache: 'no-cache' })).then(res => { if (res && res.ok) c.put(r.mode === 'navigate' ? './index.html' : r, res.clone()); return res; }).catch(() => hit);
    return hit || red;
  })));
});
