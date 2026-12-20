// Ouvre le studio même hors connexion et active le calcul sur plusieurs cœurs (isolation de la page).
const CACHE = 'studio-v2';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil((async () => { for (const k of await caches.keys()) if (k.startsWith('studio-v') && k !== CACHE) await caches.delete(k); await self.clients.claim(); })()));
const isoler = (r) => { if (!r || r.status === 0 || r.status === 304) return r; const h = new Headers(r.headers); h.set('Cross-Origin-Opener-Policy', 'same-origin'); h.set('Cross-Origin-Embedder-Policy', 'require-corp'); h.set('Cross-Origin-Resource-Policy', 'cross-origin'); return new Response(r.body, { status: r.status, statusText: r.statusText, headers: h }); };
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url), ici = u.origin === location.origin && u.pathname.startsWith(new URL(self.registration.scope).pathname);
  if (e.request.method !== 'GET' || !(ici || u.hostname === 'cdn.jsdelivr.net')) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE), cle = ici ? u.origin + u.pathname : e.request.url;
    // Bibliothèques figées : copie locale d'abord. Le studio : réseau d'abord, pour avoir la dernière version.
    if (!ici) { const v = await c.match(cle); if (v) return v; }
    try { const r = await fetch(e.request); if (r.ok && r.status === 200) c.put(cle, r.clone()).catch(() => {}); return ici ? isoler(r) : r; }
    catch (err) { const v = await c.match(cle); if (v) return ici ? isoler(v) : v; throw err; }
  })());
});
