const CACHE_NAME = "sultan-maji-app-v1";

self.addEventListener("install", event => {
  self.skipWaiting();
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys.filter(key => key !== CACHE_NAME)
            .map(key => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", event => {
  // ওয়েবসাইটের অনলাইন ফিচারগুলো স্বাভাবিকভাবে চলবে।
});
