const CACHE = 'upskilling-__CACHE_VERSION__';
const PRECACHE = __PRECACHE_ASSETS__;
// Python runs on a pinned Pyodide release. Its files never change, so they are
// cached on first use in a cache that outlives app updates. They are not
// precached: visitors who never open Python practice never download them.
const PYODIDE_PREFIX = 'https://cdn.jsdelivr.net/pyodide/v__PYODIDE_VERSION__/full/';
const PYODIDE_CACHE = 'pyodide-__PYODIDE_VERSION__';
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(PRECACHE))
      .then(() => self.skipWaiting()),
  );
});
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter(
              (key) =>
                (key.startsWith('upskilling-') && key !== CACHE) ||
                (key.startsWith('pyodide-') && key !== PYODIDE_CACHE),
            )
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  if (event.request.url.startsWith(PYODIDE_PREFIX)) {
    event.respondWith(
      caches.open(PYODIDE_CACHE).then(async (cache) => {
        const cached = await cache.match(event.request, { ignoreVary: true });
        if (cached) return cached;
        const response = await fetch(event.request);
        if (response.ok) event.waitUntil(cache.put(event.request, response.clone()));
        return response;
      }),
    );
    return;
  }
  if (new URL(event.request.url).origin !== self.location.origin) return;
  const url = new URL(event.request.url);
  if (url.pathname.startsWith('/assets/')) {
    // Build-hashed assets are immutable and can be served directly from cache.
    // Static asset bytes are identical for every same-origin request. Preview
    // servers may add Vary: Origin, while module loads send an Origin header.
    event.respondWith(
      caches
        .match(event.request, { ignoreVary: true })
        .then((cached) => cached || fetch(event.request)),
    );
    return;
  }
  event.respondWith(
    fetch(event.request)
      .then((response) => {
        if (response.ok) {
          const copy = response.clone();
          event.waitUntil(caches.open(CACHE).then((cache) => cache.put(event.request, copy)));
        }
        return response;
      })
      .catch(() =>
        caches
          .match(event.request)
          .then(
            (cached) =>
              cached || (event.request.mode === 'navigate' ? caches.match('/') : undefined),
          )
          .then((response) => response || Response.error()),
      ),
  );
});
