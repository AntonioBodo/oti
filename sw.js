// Keeps the app and what was read on the device, so it opens at once and without a connection.
const SHELL = "oti-shell-5e0bac4431", DATA = "oti-data", V = "b4c7da3fe7", FILES = ["./","logo.svg","manifest.webmanifest","assets/source-serif-4-latin-wght-normal-DMe4EKeb.woff2","assets/source-serif-4-latin-wght-italic-B-rCj6ir.woff2","assets/gentium-plus-greek-ext-400-normal-DOc93t8p.woff2","assets/gentium-plus-greek-400-normal-FlMNHri1.woff2","assets/cardo-hebrew-400-normal-XzdPOIGN.woff2","assets/index-PGjAPoJV.css","assets/index-D7h55qoE.js","assets/library-ClRk3aWg.js","assets/bible-DxauJlmD.js","assets/ms-CNV3Cotj.js","assets/words-CviLwhuJ.js"];
self.addEventListener("install", (e) => e.waitUntil(caches.open(SHELL).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: "reload" })))).then(() => self.skipWaiting())));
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
    if (data && r.ok && u.searchParams.get("v") === V) { const copy = r.clone(); e.waitUntil(caches.open(DATA).then((c) => c.put(e.request, copy)).catch(() => {})); }
    return r;
  })());
});
