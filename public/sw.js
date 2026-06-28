const CACHE_NAME = "pokopia-cache-v1";
const ASSETS_TO_CACHE = [
  "/",
  "/data/pokemon.json",
  "/manifest.json",
  "/favicon.ico"
];

// Service Worker Install Event - Pre-cache core shell resources and DB
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log("[Service Worker] Caching core app shell and dataset");
      return cache.addAll(ASSETS_TO_CACHE);
    })
  );
  self.skipWaiting();
});

// Service Worker Activate Event - Clean old caches
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cache) => {
          if (cache !== CACHE_NAME) {
            console.log("[Service Worker] Removing old cache:", cache);
            return caches.delete(cache);
          }
        })
      );
    })
  );
  self.clients.claim();
});

// Service Worker Fetch Event - Cache First with Network Fallback
self.addEventListener("fetch", (event) => {
  // Only handle GET requests and exclude next-dev hot reloads (webpack, HMR)
  if (event.request.method !== "GET" || event.request.url.includes("_next/webpack") || event.request.url.includes("hmr")) {
    return;
  }

  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      if (cachedResponse) {
        // Return from cache, fetch in background to update cache (stale-while-revalidate)
        fetch(event.request)
          .then((networkResponse) => {
            if (networkResponse.status === 200) {
              caches.open(CACHE_NAME).then((cache) => {
                cache.put(event.request, networkResponse);
              });
            }
          })
          .catch(() => {
            // Ignore background fetch failure (offline)
          });
        return cachedResponse;
      }

      // Fallback to network
      return fetch(event.request)
        .then((networkResponse) => {
          // Cache successful GET responses for next time
          if (networkResponse.status === 200 && event.request.method === "GET") {
            const responseClone = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => {
              cache.put(event.request, responseClone);
            });
          }
          return networkResponse;
        })
        .catch(() => {
          // If offline and request is for a pokemon card or metadata, we can return cached fallback
          console.log("[Service Worker] Network request failed and no cache hit.");
        });
    })
  );
});
