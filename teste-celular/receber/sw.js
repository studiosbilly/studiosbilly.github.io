/* Aplicativo instalado: rede primeiro, cópia guardada quando não houver rede. O leitor de IMEI fica guardado depois do primeiro uso. */
const N = 'tfr-1', ARQ = ['./', 'dados.bin', 'modelos.json', 'manifest.webmanifest', 'icone-192.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(N).then(c => c.addAll(ARQ)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('tfr-') && x !== N).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || !e.request.url.startsWith(self.registration.scope)) return;
  const rede = () => fetch(e.request).then(r => { if (r.ok) { const c = r.clone(); e.waitUntil(caches.open(N).then(x => x.put(u.origin + u.pathname, c))); } return r; });
  const copia = () => caches.open(N).then(c => c.match(u.origin + u.pathname));
  e.respondWith(u.pathname.includes('/ocr/') ? copia().then(r => r || rede()) : rede().catch(() => copia().then(r => r || Response.error())));
});
