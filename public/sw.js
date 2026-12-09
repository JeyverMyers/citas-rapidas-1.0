const CACHE_NAME = "citasrapidas-v4";
const STATIC_CACHE = `${CACHE_NAME}-static`;
const OFFLINE_URL = "/offline";
// D-136: páginas con datos del negocio. No van a STATIC_CACHE (no se borra al cerrar sesión); su copia
// sin conexión la arma lib/panel-offline.ts en "citasrapidas-panel". Mismos prefijos que middleware.ts.
const PANEL_PREFIXES = ["/dashboard", "/agenda", "/profesionales", "/servicios", "/clientes", "/finanzas", "/configuracion", "/super-admin"];
const esPanel = (pathname) => PANEL_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`));

const PRECACHE_URLS = [
  "/",
  "/login",
  OFFLINE_URL,
  "/icons/icon-192.png",
  "/icons/icon-512.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(STATIC_CACHE).then((cache) =>
      Promise.allSettled(
        PRECACHE_URLS.map((url) =>
          cache.add(url).catch((err) =>
            console.warn("[SW] Precache failed:", url, err)
          )
        )
      )
    )
  );
  self.skipWaiting();
});
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          // D-135: antes solo filtraba "barberflow-" y las cachés "citasrapidas-v*" viejas nunca se borraban.
          .filter((k) => (k.startsWith("citasrapidas-") || k.startsWith("barberflow-")) && k !== STATIC_CACHE)
          .map((k) => caches.delete(k))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);

  if (request.method !== "GET") return;

  if (
    url.pathname.startsWith("/api/") ||
    url.pathname.startsWith("/uploads/") ||
    url.pathname.startsWith("/_next/webpack-hmr") ||
    url.origin !== self.location.origin
  ) return;

  if (
    url.pathname.startsWith("/_next/static/") ||
    url.pathname.startsWith("/icons/")
  ) {
    event.respondWith(
      caches.match(request).then((cached) => {
        if (cached) return cached;
        return fetch(request).then((response) => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(STATIC_CACHE).then((c) => c.put(request, copy));
          }
          return response;
        });
      })
    );
    return;
  }

  if (request.mode === "navigate" || request.destination === "document") {
    event.respondWith(
      fetch(request)
        .then((response) => {
          // Solo respuestas buenas: un 500 o un 404 guardado reemplazaría la última copia útil.
          if (response.ok && !esPanel(url.pathname)) {
            const copy = response.clone();
            caches.open(STATIC_CACHE).then((c) => c.put(request, copy));
          }
          return response;
        })
        .catch(() =>
          caches.match(request).then((cached) => cached || caches.match(OFFLINE_URL))
        )
    );
    return;
  }
});
