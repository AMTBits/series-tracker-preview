// Conserva la URL del worker anterior para que el navegador pueda actualizarlo.
self.addEventListener('install', event => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const prefix = `series-tracker:${self.registration.scope}:`;
    const names = await caches.keys();
    await Promise.all(names.filter(name => name.startsWith(prefix)).map(name => caches.delete(name)));
    await self.registration.unregister();
  })());
});
