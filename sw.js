/* Garde sur l'appareil les fichiers déjà chargés (tous chiffrés) : l'arbre s'ouvre plus vite, même avec un réseau faible. */
const C = 'nos-racines-1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(clients.claim()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method != 'GET' || u.origin != location.origin) return;
  const fixe = u.search.startsWith('?v=') || u.pathname.includes('/fonts/');
  e.respondWith(
    (async () => {
      const c = await caches.open(C),
        garde = async r => {
          if (r.ok) {
            await c.put(e.request, r.clone());
            /* une nouvelle version remplace l'ancienne */
            if (u.pathname.endsWith('.bin') && !u.pathname.includes('/img/'))
              for (const k of await c.keys()) if (new URL(k.url).pathname == u.pathname && k.url != e.request.url) c.delete(k);
          }
          return r;
        };
      if (fixe && e.request.cache != 'reload') {
        const r = await c.match(e.request);
        if (r) return r;
      }
      try {
        return await garde(await fetch(e.request));
      } catch (x) {
        const r = await c.match(e.request, { ignoreSearch: !fixe });
        if (r) return r;
        throw x;
      }
    })(),
  );
});
