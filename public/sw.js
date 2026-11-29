const CACHE_NAME = "umnozhayka-v2";
const STATIC_ASSETS = [
  "/",
  "/manifest.json",
  "/icon-192.svg",
  "/icon-512.svg",
  "/icon-192.png",
  "/icon-512.png",
];

// Установка — кэшируем статические файлы.
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(STATIC_ASSETS)),
  );
  self.skipWaiting();
});

// Активация — удаляем старые кэши.
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) =>
      Promise.all(
        cacheNames
          .filter((name) => name !== CACHE_NAME)
          .map((name) => caches.delete(name)),
      ),
    ),
  );
  self.clients.claim();
});

// Запросы: API и страницы — Network First, статика — Cache First.
self.addEventListener("fetch", (event) => {
  const { request } = event;

  // Кэшируем только GET-запросы своего origin.
  if (request.method !== "GET") {
    return;
  }

  const url = new URL(request.url);

  if (url.origin !== self.location.origin) {
    return;
  }

  if (url.pathname.startsWith("/api/")) {
    event.respondWith(networkFirst(request));
    return;
  }

  if (request.mode === "navigate") {
    event.respondWith(networkFirst(request, "/"));
    return;
  }

  const isStaticAsset =
    url.pathname.startsWith("/_next/static/") ||
    url.pathname.startsWith("/_next/image") ||
    /\.(?:css|js|png|svg|jpg|jpeg|webp|avif|ico|woff2?)$/i.test(
      url.pathname,
    );

  if (isStaticAsset) {
    event.respondWith(cacheFirst(request));
    return;
  }

  // Остальное (RSC-данные навигации и т.п.) — всегда сначала сеть,
  // чтобы после обновления приложения не показывать устаревший контент.
  event.respondWith(networkFirst(request));
});

async function cacheFirst(request) {
  const cached = await caches.match(request);

  if (cached) {
    return cached;
  }

  const response = await fetch(request);

  if (response.ok) {
    const cache = await caches.open(CACHE_NAME);
    cache.put(request, response.clone()).catch(() => {});
  }

  return response;
}

async function networkFirst(request, fallbackUrl) {
  const cache = await caches.open(CACHE_NAME);

  try {
    const response = await fetch(request);

    if (response.ok) {
      cache.put(request, response.clone()).catch(() => {});
      return response;
    }

    // Для навигации 5xx (например, от прокси) считаем сбоем
    // и пробуем отдать сохранённую страницу.
    if (fallbackUrl && response.status >= 500) {
      const cached = await cache.match(request);

      if (cached) {
        return cached;
      }

      const fallback = await cache.match(fallbackUrl);

      if (fallback) {
        return fallback;
      }
    }

    return response;
  } catch (error) {
    const cached = await cache.match(request);

    if (cached) {
      return cached;
    }

    if (fallbackUrl) {
      const fallback = await cache.match(fallbackUrl);

      if (fallback) {
        return fallback;
      }
    }

    throw error;
  }
}
