/* ---------- anonymous statistics (Umami, no cookies), the same account as the rest of the site: how long the garden takes to open, how long people
   stay, and which places they find. Nothing says who is playing. Only on the public page; the game never waits for it. ---------- */
(() => {
if (location.hostname !== 'overdriveride.github.io') return;
const s = document.createElement('script'); s.async = true; s.src = 'https://cloud.umami.is/script.js';
for (const [k, v] of [['website-id', '6e92e172-e58a-4987-8443-8e7776885e1a'], ['domains', 'overdriveride.github.io'], ['performance', 'true'], ['errors', 'true']]) s.setAttribute('data-' + k, v);
document.head.append(s);
const wait = [], send = (name, data) => { try { if (window.umami) umami.track(name, data); else wait.push([name, data]); } catch { /* only stats */ } }, done = {};
s.onload = () => { for (const e of wait.splice(0)) send(...e); };
const once = (k, yes) => { if (!done[k] && yes) { done[k] = 1; send('eden: ' + k); } };
let open = 0;
setInterval(() => { try {
  if (!worldReady || cover) return;
  if (!open) { open = performance.now(); send('eden: opened', {seconds: Math.round(open / 1000), picture: QUALITY.low ? 'light' : 'full', device: QUALITY.touch ? 'touch' : 'computer', language: window.LANG && LANG.get ? LANG.get() : ''}); }
  once('rides', U && U.riding); once('the beach', COVE.on(me.x, me.z) && height(me.x, me.z) < -5); once('the mushroom', window.LUCID && LUCID.k > 0.5); once('light picture', QUALITY.low);
} catch { /* only stats */ } }, 1500);
addEventListener('pagehide', () => { if (open) send('eden: stayed', {minutes: Math.round((performance.now() - open) / 60000)}); });
})();
