const version = "ebce209d6afdb314";
const files = ["assets/index-D0v2J6FS.js","assets/styles-BTMFap55.css","index.html","informacion.html","LICENSE","manifest.webmanifest","serifolio.svg","serifolio-sf.svg","icon-192.png","icon-512.png","icon-maskable-512.png","fonts/InterVariable.woff2","fonts/OFL.txt"];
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
  url.hash = '';
  const isAppPage = request.mode === 'navigate' &&
    (url.origin + url.pathname === scope || url.origin + url.pathname === indexUrl);
  const key = isAppPage ? indexUrl : url.href;
  if (!resources.has(key)) return;

  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    return (await cache.match(key)) ?? fetch(request);
  })());
});
