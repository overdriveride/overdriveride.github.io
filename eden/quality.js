/* ---------- the light picture, for old tablets, phones and slow computers.
   window.QUALITY is made at the top of the page (index.html): .touch, .low, and how far things are drawn. Here: what is too small to see
   is not drawn, and in the light picture the costly materials are traded for plain ones that share the same colours and skins.
   It turns itself on when frames stay slow, is remembered, and has a button. ?gfx=light, ?gfx=full pin it for a test. ---------- */
(() => {
const G = window.QUALITY; if (!G) return; const KEY = 'eden-gfx';
const plain = new WeakMap(), SHARE = ['opacity', 'emissiveIntensity', 'transparent', 'visible', 'map', 'alphaTest', 'depthWrite', 'side'];
function lighter(m) {                                       // the same look without the shine: a quarter of the work for every pixel
  if (plain.has(m)) return plain.get(m); let L = null;
  if (m.type === 'MeshStandardMaterial' && !m.flatShading && !m.envMap && m.metalness < 0.4 && !Object.prototype.hasOwnProperty.call(m, 'onBeforeCompile') && !m.alphaMap && !m.emissiveMap) {
    L = new T.MeshLambertMaterial({vertexColors: m.vertexColors, skinning: m.skinning, morphTargets: m.morphTargets, fog: m.fog, side: m.side, blending: m.blending, depthTest: m.depthTest, polygonOffset: m.polygonOffset, polygonOffsetFactor: m.polygonOffsetFactor, polygonOffsetUnits: m.polygonOffsetUnits}); L.name = m.name; L.color = m.color; L.emissive = m.emissive;
    for (const k of SHARE) Object.defineProperty(L, k, {get: () => m[k], set: v => { m[k] = v; }, enumerable: true, configurable: true}); L.userData.full = m;      // whoever still holds the old one goes on steering this one
  }
  plain.set(m, L); return L;
}
/* a plainer shape for far away: the same points, joined by fewer triangles. One is made at a time, a few a second. */
const far = new WeakMap(); let jobs = [], wait = 0; G.made = 0; G.log = [];
function plainer(geo, map, tint) {
  const P = geo.attributes.position, n = P.count, uv = map && geo.attributes.uv, C = tint && geo.attributes.color, ix = geo.index, m = ix ? ix.count : n, first = new Map(), at = new Uint32Array(n), xyz = new Float32Array(n * 3);
  if (!geo.boundingSphere) geo.computeBoundingSphere(); const q = 2e3 / Math.max(1e-6, geo.boundingSphere.radius), f = v => Math.round(v);
  for (let i = 0; i < n; i++) { const x = comp(P, i, 0), y = comp(P, i, 1), z = comp(P, i, 2); xyz[i * 3] = x; xyz[i * 3 + 1] = y; xyz[i * 3 + 2] = z;      // corners that stand in one place become one
    const k = f(x * q) + ',' + f(y * q) + ',' + f(z * q) + (uv ? ',' + f(comp(uv, i, 0) * 300) + ',' + f(comp(uv, i, 1) * 300) : '') + (C ? ',' + f(comp(C, i, 0) * 8) + f(comp(C, i, 1) * 8) + f(comp(C, i, 2) * 8) : ''); const w = first.get(k); if (w === undefined) { first.set(k, i); at[i] = i; } else at[i] = w; }
  const I = new Uint32Array(m); for (let i = 0; i < m; i++) I[i] = at[ix ? ix.getX(i) : i];
  const [out] = simplifier.simplify(I, xyz, 3, Math.floor(m * (G.low ? 0.12 : G.mid ? 0.4 : 0.25) / 3) * 3, G.mid ? 0.006 : 0.03); return out.length > 2 && out.length < m * 0.8 ? new T.BufferAttribute(n > 65535 ? Uint32Array.from(out) : Uint16Array.from(out), 1) : null;
}
function make() {
  const j = jobs.shift(); if (!j || far.has(j.geo)) return; let v = null; try { v = plainer(j.geo, j.m.map, j.m.vertexColors); } catch (e) { G.err = String(e); }
  if (v) { G.made++; const g = new T.BufferGeometry(); for (const k in j.geo.attributes) g.setAttribute(k, j.geo.attributes[k]); g.setIndex(v); g.boundingSphere = j.geo.boundingSphere; g.boundingBox = j.geo.boundingBox; v = g; } G.log.push([Math.round(j.big), v ? Math.round(v.index.count / 3) : 0]); far.set(j.geo, v); if (v) far.set(v, null);
}
const near = new WeakMap();                                 // plain copy -> the full one
function shape(o, d, r) {                                   // d: from its edge
  const full = near.get(o) || o.geometry, v = far.get(full); if (!v) return; if (!near.has(o)) near.set(o, full); if (o.geometry !== full && o.geometry !== v) { near.delete(o); return; }      // someone gave it another shape
  const lim = Math.max(G.low ? 9 : 16, r * (G.low ? 0.8 : 1.5)); o.geometry = d > lim * (o.geometry === v ? 0.9 : 1) ? v : full;
}
let list = [], cells = [], at = 0, cellAt = 0, age = 9, frame = 0; const wp = new T.Vector3();
function scan() {
  list = []; jobs = []; cells = []; const lod = new Set(gardenDetail.map(d => d.mesh)), roots = new Map(); for (const k in window.KIND || {}) for (const g of KIND[k]) roots.set(g, g.userData.h || 1);
  (function go(o, root) {
    if (roots.has(o)) root = o;
    if (o.isMesh && !Array.isArray(o.material)) {
      if (G.low || (G.mid && (o.material.userData.full || (!o.material.normalMap && o.material.roughness > 0.4)))) { const L = o.material.userData.full ? null : lighter(o.material); if (L) o.material = L; } else if (o.material.userData.full) o.material = o.material.userData.full;
      if (o.userData.chunk) { const src = o.parent.geometry, t = (src.index ? src.index.count : src.attributes.position.count) / 3; if (t > 200) { cells.push(o); if (!far.has(src)) jobs.push({geo: src, m: o.material, big: t * 20}); } }
      else if (!o.isInstancedMesh && !o.isSkinnedMesh && !lod.has(o) && !o.material.isShaderMaterial && !o.geometry.morphAttributes.position && !near.has(o)) { const g = o.geometry, t = (g.index ? g.index.count : g.attributes.position.count) / 3; if (t > 4000 && !g.groups.length && !far.has(g) && (g.boundingSphere || (g.computeBoundingSphere(), g.boundingSphere)).radius < 150) jobs.push({geo: g, m: o.material, big: t}); }
      if (!o.isInstancedMesh && !o.userData.keep) { const g = o.geometry; let r = 0; if (root) r = roots.get(root) * 0.6; else { if (!g.boundingSphere) g.computeBoundingSphere(); r = g.boundingSphere && g.boundingSphere.radius; } if (r > 0 && isFinite(r)) list.push([o, root, r]); }
    }
    for (const c of o.children) go(c, root);
  })(edenScene, null); jobs.sort((a, b) => b.big - a.big);
}
function sift() {                                           // a twelfth of the garden each frame: is it big enough on the screen?
  const n = Math.ceil(list.length / 12), c = camera.position, edge = edenScene.fog ? edenScene.fog.far : 1e9;
  for (let i = 0; i < n && list.length; i++) { const [o, root, r] = list[at = (at + 1) % list.length]; let R = r, d;
    if (root) d = root.getWorldPosition(wp).distanceTo(c); else { R = r * o.matrixWorld.getMaxScaleOnAxis(); d = wp.copy(o.geometry.boundingSphere ? o.geometry.boundingSphere.center : wp.set(0, 0, 0)).applyMatrix4(o.matrixWorld).distanceTo(c); }
    const out = !!o.layers.test(camera.layers) , lim = G.small * (out ? 1 : 1.15), hide = R < d * lim || (d - R > edge && o.material.fog !== false && !o.material.isShaderMaterial); if (hide) o.layers.disable(0); else { o.layers.enable(0); if (!root || near.has(o) || far.has(o.geometry)) shape(o, d - R, R); } }
  for (let i = 0; i < 8 && cells.length; i++) { const o = cells[cellAt = (cellAt + 1) % cells.length], src = o.parent.geometry, v = far.get(src); if (!v || !o.visible) continue; const s = o.geometry.boundingSphere, d = Math.hypot(s.center.x - c.x, s.center.z - c.z) - s.radius; o.geometry.index = d > (G.low ? 8 : 20) ? v.index : src.index; }
}
G.go = (low, by) => {
  G.set(low); if (by !== 'test') try { localStorage.setItem(KEY, low ? 'light' : 'full'); } catch {} age = 9; if (window.PERF && PERF.fresh) PERF.fresh(); label();
  if (by === 'slow') { const pt = window.LANG && LANG.get() === 'pt'; say(pt ? 'O jardim' : 'The garden', pt ? 'Este aparelho estava sofrendo: a imagem ficou mais leve.' : 'This device was struggling, so the picture is lighter now.', 5000); }
};
/* ---- the button, under the clock ---- */
const st = document.createElement('style'); st.textContent = `#gfx{position:fixed;left:24px;top:132px;z-index:55;padding:4px 12px;border:1px solid #f4ead688;border-radius:16px;background:#2b1216a6;color:#f4ead6;font:400 14px Grenze,Georgia,serif;cursor:pointer}#gfx b{font-weight:600}#gfx:hover{background:#4a1f26d0}#gfx:focus-visible{outline:2px solid #f4ead6;outline-offset:2px}
html.touch #gfx{left:calc(14px + env(safe-area-inset-left));top:calc(max(10px,env(safe-area-inset-top)) + 76px);min-height:32px}`; document.head.append(st);
const b = document.createElement('button'); b.id = 'gfx'; b.type = 'button'; document.body.append(b); let shown = '';
b.addEventListener('click', e => { e.stopPropagation(); b.blur(); G.go(!G.low, 'you'); }); for (const k of ['pointerdown', 'touchstart']) b.addEventListener(k, e => e.stopPropagation());
function label() { const pt = window.LANG && LANG.get() === 'pt', k = G.low + '' + pt; if (k === shown) return; shown = k; b.innerHTML = (pt ? 'Imagem: ' : 'Picture: ') + '<b>' + (pt ? (G.low ? 'leve' : 'completa') : G.low ? 'light' : 'full') + '</b>'; b.title = pt ? (G.low ? 'Mais detalhes, mais pesado' : 'Menos detalhes, mais rápido') : G.low ? 'More detail, slower' : 'Less detail, faster'; }
let slow = 0;
G.watch = (ms, frames, lowest) => { if (G.low || G.pinned || G.chosen || !worldReady || cover || document.hidden) { slow = 0; return; } const bad = ms > 60; if (frames < 2 && ms < 400) return; slow = bad || (ms > 34 && lowest) ? slow + 1 : 0; if (slow >= (bad ? 2 : 3)) G.go(true, 'slow'); };      // softer pixels were tried first
G.tick = dt => { b.style.display = HELL.in ? 'none' : ''; if (HELL.in) return; frame++; if (frame % 30 === 1) label(); if (!G.touch && !G.low && !G.mid) { if (age === 9 && frame > 1) { age = 0; scan(); for (const [o] of list) o.layers.enable(0); } return; }
  age += dt; if (age > 4) { age = 0; scan(); } sift(); wait += dt; if (jobs.length && simplifier && !cover && wait > 0.35) { wait = 0; make(); } };
})();
