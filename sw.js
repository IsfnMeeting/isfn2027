/* Offline support. VERSION is re-stamped by scripts/build_data.py on every build. */
const VERSION = "isfn27-202612291527";
const FILES = [
  "./", "index.html", "app/style.css", "app/app.js", "app/manifest.webmanifest",
  "app/icon-192.png", "app/icon-512.png", "app/icon-maskable-512.png", "app/apple-touch-icon.png", "app/isfn-logo.png", "app/brain.png",
  "data/info.js", "data/program.js", "data/posters.js"
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: "reload" })))).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

/* Network first (so program changes arrive), falling back to the saved copy
   when offline or when the network takes longer than 4 seconds. */
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(VERSION);
    const cached = () => cache.match(req, { ignoreSearch: true });
    try {
      const net = fetch(req, { cache: "no-cache" }).then((res) => { if (res.ok) cache.put(req, res.clone()); return res; });
      const timeout = new Promise((resolve) => setTimeout(async () => resolve((await cached()) || net), 4000));
      return await Promise.race([net, timeout]);
    } catch (err) {
      return (await cached()) || (await cache.match("index.html")) || Response.error();
    }
  })());
});
