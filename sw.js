const version = "422e873d28b88e88";
const files = ["assets/index-C7wSpvpo.css","assets/index-noj1UOxK.js","index.html","manifest.webmanifest","icon-192.png","icon-512.png"];
const scope = self.registration.scope;
const cachePrefix = `series-tracker:${scope}:`;
const cacheName = `${cachePrefix}${version}`;
const resources = new Set(files.map((file) => new URL(file, scope).href));
const indexUrl = new URL('index.html', scope).href;

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    await cache.addAll([...resources].map((url) => new Request(url, { cache: 'reload' })));
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names
      .filter((name) => name.startsWith(cachePrefix) && name !== cacheName)
      .map((name) => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  const isAppPage = request.mode === 'navigate' &&
    (url.origin + url.pathname === scope || url.origin + url.pathname === indexUrl);
  const key = isAppPage ? indexUrl : request.url;
  if (!resources.has(key)) return;

  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    return (await cache.match(key)) ?? fetch(request);
  })());
});
