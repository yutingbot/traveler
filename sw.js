// 讓網站在沒有網路時也能打開（雲端模式下由 Firestore 離線快取提供資料）
const CACHE = "traveler-v9";
const CORE = [
  "./",
  "./index.html",
  "./app.js",
  "./seed-trips.js",
  "./styles.css",
  "./firebase-config.js",
  "./manifest.json",
  "./icon.svg",
  "./apple-touch-icon.png",
  "./icon-512.png"
];
const CDN = ["www.gstatic.com", "fonts.googleapis.com", "fonts.gstatic.com"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const req = e.request, u = new URL(req.url);
  if (req.method !== "GET") return;
  const same = u.origin === self.location.origin;
  if (!same && !CDN.includes(u.hostname)) return;
  if (u.hostname === "www.gstatic.com" && !u.pathname.startsWith("/firebasejs/")) return;
  e.respondWith(caches.open(CACHE).then(async c => {
    const hit = await c.match(req, { ignoreSearch: same });
    const fresh = fetch(req).then(r => { if (r.ok || r.type === "opaque") c.put(req, r.clone()); return r; }).catch(() => hit);
    return hit || fresh;
  }));
});
