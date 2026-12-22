/* Keeps the models, skins and recordings on the device. Their address carries a fingerprint (?v=, s/list.js), so a kept copy is right until the file
   itself changes: a new version of the garden only fetches what is new in it. Everything else goes to the network as usual. */
const BOX = 'eden-models', mine = u => u.origin === location.origin && /^\?v=[0-9a-f]{8}$/.test(u.search);
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || !mine(u)) return;
  e.respondWith((async () => {
    let box = null; try { box = await caches.open(BOX); const kept = await box.match(u.href); if (kept) return kept; } catch { box = null; }
    const r = await fetch(e.request); if (box && r.ok && r.status === 200) e.waitUntil(box.put(u.href, r.clone()).catch(() => {})); return r;
  })());
});
// the page says, once the garden is open, what it has used (kept now if it came before this helper was there) and what still exists
self.addEventListener('message', e => { const {used, valid} = e.data || {}; if (!used || !valid) return; e.waitUntil((async () => {
  const box = await caches.open(BOX), good = new Set(valid); for (const q of await box.keys()) if (!good.has(q.url)) await box.delete(q);
  for (const u of used) if (good.has(u) && !await box.match(u)) try { await box.add(u); } catch { return; }      // no room: leave it
})()); });
