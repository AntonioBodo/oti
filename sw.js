// Keeps the app and what was read on the device, so it opens at once and without a connection.
const SHELL = "oti-shell-18c0f0aba6", DATA = "oti-data", V = "t6cb5fe963", FILES = ["./","logo.svg","manifest.webmanifest","assets/gentium-plus-greek-400-normal-FlMNHri1.woff2","assets/gentium-plus-greek-ext-400-normal-DOc93t8p.woff2","assets/cardo-hebrew-400-normal-XzdPOIGN.woff2","assets/source-serif-4-latin-wght-normal-DMe4EKeb.woff2","assets/source-serif-4-latin-wght-italic-B-rCj6ir.woff2","assets/index-DNLCZI45.css","assets/atlas-D01Vh1IL.css","assets/trail-CzkswKKB.css","assets/index-CsChn_bN.js","assets/family-Ba8sJM7I.js","assets/atlas-s42-jXYr.js","assets/trail-Dm2q0APV.js","assets/library-ZQ-0WGIh.js","assets/bible-BgfdACoR.js","assets/ms-CvBIdgPo.js","assets/words-BNpVE5cB.js","assets/todaypages-Dt3En2_N.js","assets/Check-7ZnAz-El.js"];
// Without these two the app can't start. The page has just loaded them, before there was a keeper.
const START = ["core", "records"].map((f) => `d/${f}.json?v=${V}`);
self.addEventListener("install", (e) => e.waitUntil((async () => {
  await (await caches.open(SHELL)).addAll(FILES.map((f) => new Request(f, { cache: "reload" })));
  const c = await caches.open(DATA);
  for (const f of START) if (!(await c.match(f))) await c.add(f);
  await self.skipWaiting();
})()));
self.addEventListener("activate", (e) => e.waitUntil((async () => {
  // Other sites share this address, so only OTI's own stores are touched.
  for (const k of await caches.keys()) if (k.startsWith("oti-shell-") && k !== SHELL) await caches.delete(k);
  const c = await caches.open(DATA);
  for (const r of await c.keys()) if (new URL(r.url).searchParams.get("v") !== V) await c.delete(r);
  await self.clients.claim();
})()));
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url), home = new URL("./", self.registration.scope);
  if (e.request.method !== "GET" || u.origin !== home.origin || !u.pathname.startsWith(home.pathname)) return;
  if (e.request.mode === "navigate") { e.respondWith(caches.match(home.href, { cacheName: SHELL }).then((r) => r || fetch(e.request))); return; }
  const data = u.pathname.startsWith(home.pathname + "d/");
  e.respondWith((async () => {
    const had = await caches.match(e.request, { cacheName: data ? DATA : SHELL });
    if (had) return had;
    const r = await fetch(e.request);
    if (r.ok && (data ? u.searchParams.get("v") === V : u.pathname.startsWith(home.pathname + "assets/"))) { const copy = r.clone(); e.waitUntil(caches.open(data ? DATA : SHELL).then((c) => c.put(e.request, copy)).catch(() => {})); }
    return r;
  })());
});
