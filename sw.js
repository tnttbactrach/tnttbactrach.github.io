/* Service Worker – PWA offline cache cho Xứ Đoàn TNTT Bác Trạch (Mục 96) */
const CACHE = "tntt-bactrach-v2";
const CORE = [
  "./",
  "./index.html",
  "./lich-cong-giao.html",
  "./ky-nang.html",
  "./gioi-thieu.html",
  "./lien-he.html",
  "./assets/css/tokens.css",
  "./assets/css/artistry.css",
  "./assets/css/style.css",
  "./assets/css/lich.css",
  "./assets/css/ky-nang.css",
  "./assets/js/data.js",
  "./assets/js/lich.js",
  "./assets/js/lich-page.js",
  "./assets/js/ky-nang.js",
  "./assets/js/app.js",
  "./assets/img/logo-64.png",
  "./assets/img/logo-256.png"
];

self.addEventListener("install", (e) => {
  e.waitUntil(
    caches.open(CACHE).then((c) => c.addAll(CORE).catch(() => {})).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  if (req.mode === "navigate" || /\.html($|\?)/.test(url.pathname)) {
    e.respondWith(
      fetch(req).then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy));
        }
        return res;
      }).catch(() => caches.match(req).then((r) => r || caches.match("./index.html")))
    );
    return;
  }
  e.respondWith(
    caches.match(req).then((cached) => {
      const net = fetch(req).then((res) => {
        if (res && res.ok && res.type === "basic") {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy));
        }
        return res;
      }).catch(() => cached);
      return cached || net;
    })
  );
});
