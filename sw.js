// OTI moved to orthodoxintelligence.org. Browsers that kept a copy of it from the old address get this instead:
// it deletes that copy, removes itself and sends the open pages on. Without it they would show the old copy for ever.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil((async () => {
  // Other sites share the old address, so only OTI's own stores are touched.
  for (const k of await caches.keys()) if (k.startsWith("oti-")) await caches.delete(k);
  const open = await self.clients.matchAll({ type: "window" });
  await self.registration.unregister();
  for (const c of open) void c.navigate(`./?moved${new URL(c.url).hash}`).catch(() => {});
})()));
