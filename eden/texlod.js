/* ---------- fine skins only where you can see them.
   Every model file carries a 2048 px skin, but sixty of those at once would fill the video memory of a small computer. So each model
   is loaded with a light copy, and the few that look biggest on screen get their full skin: decoded off the main thread, one at a
   time, and handed back when you walk away. The number of full skins is capped, and the cap falls if frames come slowly. ---------- */
(() => {
const TL = window.TEXLOD = {items: new Map(), full: 0};
const weak = (navigator.deviceMemory || 8) <= 4;
let SIZE = 2048; TL.cap = weak ? 5 : 10;
let sized = false;                                           // mobile.js loads after this file, so phones are recognised on the first tick

// called by fetchModel: the texture, its light image, and the encoded full image
TL.add = (k, map, blob, low) => { TL.items.set(map, {k, map, blob, low, hi: null, uses: [], score: 0}); };

for (const q of window.SKINQ || []) TL.add(...q);            // models that arrived before this script
// a starter model's full skin is a file of its own, fetched the first time you come near
async function fetchSkin(it) {
  const k = it.blob.skin, tag = document.createElement('script'); tag.src = FILED('skin/' + k + '.js');
  await new Promise(r => { tag.onload = tag.onerror = r; document.body.append(tag); }); tag.remove();
  const [type, b64] = SKIN[k]; delete SKIN[k]; const d = atob(b64), u = new Uint8Array(d.length); for (let i = 0; i < d.length; i++) u[i] = d.charCodeAt(i);
  for (const o of TL.items.values()) if (o !== it && o.blob.skin === k) o.blob = new Blob([u], {type}); it.blob = new Blob([u], {type});
}

const wp = new T.Vector3(), sc = new T.Vector3(), m4 = new T.Matrix4();
function scan() {                                            // who wears which skin (clones share the texture itself)
  for (const it of TL.items.values()) it.uses.length = 0;
  for (const root of [edenScene, hellScene]) root.traverse(o => {
    if (!o.isMesh || !o.material || !o.material.map) return;
    const it = TL.items.get(o.material.map); if (!it) return;
    const g = o.geometry; if (!g.boundingSphere) g.computeBoundingSphere();
    it.uses.push({o, root});
  });
}
const shown = (o, root) => { for (let p = o; p; p = p.parent) { if (!p.visible) return false; if (p === root) return true; } return false; };
function rate(it) {                                          // apparent size: radius over distance, the largest wearer counts
  let best = 0; const here = HELL.in ? hellScene : edenScene, c = camera.position;
  for (const {o, root} of it.uses) {
    if (root !== here || !shown(o, root)) continue;
    const s = o.geometry.boundingSphere; if (!s || !(s.radius > 0)) continue;
    if (o.isInstancedMesh) {
      if (!o.count) continue;
      const step = Math.max(1, Math.floor(o.count / 60));
      for (let i = 0; i < o.count; i += step) {
        o.getMatrixAt(i, m4); m4.premultiply(o.matrixWorld);
        best = Math.max(best, s.radius * m4.getMaxScaleOnAxis() / Math.max(0.5, wp.setFromMatrixPosition(m4).distanceTo(c)));
      }
    } else {
      const r = s.radius * o.matrixWorld.getMaxScaleOnAxis();
      wp.copy(s.center).applyMatrix4(o.matrixWorld);
      best = Math.max(best, r / Math.max(0.5, wp.distanceTo(c)));
    }
  }
  return best;
}
let busy = false;
async function raise(it) {
  busy = true;
  try {
    if (it.blob.skin) await fetchSkin(it);
    const img = await createImageBitmap(it.blob, Object.assign({colorSpaceConversion: 'none'}, SIZE < 2048 ? {resizeWidth: SIZE, resizeHeight: SIZE, resizeQuality: 'high'} : {}));
    it.hi = img; it.map.image = img; it.map.needsUpdate = true; TL.full++;
  } catch { it.bad = true; }
  busy = false;
}
function lower(it) {
  const img = it.hi; it.hi = null; TL.full--;
  it.map.image = it.low; it.map.needsUpdate = true;
  if (img.close) img.close();
}
let t = 0, n = 0;
TL.tick = dt => {
  if (!worldReady || cover || !TL.items.size) return;        // the fine skins wait until the garden is open: before that they would only hold up the models
  if (!sized) { sized = true; if (window.MOBILE && MOBILE.on) { SIZE = 1024; TL.cap = 4; } if (QUALITY.low) { SIZE = 512; TL.cap = 2; } }
  t += dt; if (t < 0.4 || busy) return; t = 0;
  if (n++ % 15 === 0) scan();
  const cap = window.PERF && PERF.slow ? Math.ceil(TL.cap / 2) : TL.cap;
  const list = [...TL.items.values()].filter(it => !it.bad);
  for (const it of list) it.score = rate(it) * 512 / it.low.width * (it.hi ? 1.3 : 1);   // how blurry its light copy would look; what is already fine stays a little longer
  list.sort((a, b) => b.score - a.score);
  const want = list.slice(0, cap).filter(it => it.score > 0.055);
  const drop = list.find(it => it.hi && !want.includes(it) && (TL.full >= cap || it.score < 0.04));
  if (drop) { lower(drop); return; }                                         // one change at a time: no hitch
  const next = want.find(it => !it.hi && it.low.width < SIZE);
  if (next && TL.full < cap) raise(next);
};
})();
