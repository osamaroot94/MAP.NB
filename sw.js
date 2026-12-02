const CACHE = "mapnb-install-v1";
const home = new URL("./", self.registration.scope).href;
self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll([home, ...["manifest.webmanifest", "icons/tbc-icon-192.png", "icons/tbc-icon-512.png", "icons/tbc-apple-touch-icon.png"].map(path => new URL(path, home).href)]);
    await self.skipWaiting();
  })());
});
self.addEventListener("activate", event => {
  event.waitUntil(self.clients.claim());
});
self.addEventListener("fetch", event => {
  if (event.request.method !== "GET" || !event.request.url.startsWith(home)) return;
  if (event.request.mode === "navigate") {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE);
      try {
        const response = await fetch(event.request);
        if (response.ok) await cache.put(home, response.clone());
        return response;
      } catch (error) {
        return (await cache.match(home)) || Response.error();
      }
    })());
  }
});
