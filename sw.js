// Service worker webové verze Tickru: aplikace jde nainstalovat a funguje i bez internetu.
// Strategie „nejdřív síť“: online se vždy načte nejnovější verze ze serveru (aktualizace hned),
// offline se použije poslední uložená kopie. Úkoly samotné jsou v úložišti prohlížeče, ne tady.
const CACHE = "tickr-v1";

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(
    fetch(req)
      .then((res) => {
        // Kopii odpovědi uložit pro režim bez internetu.
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy));
        }
        return res;
      })
      .catch(() => caches.match(req).then((hit) => hit || caches.match("./"))),
  );
});
