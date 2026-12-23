/* ---------- keeping the garden smooth.
   1. Big instanced batches (grass, flowers, blossoms, stones) cover the whole map as one block, so the GPU draws all of them even
      behind you. A few seconds after load, every batch whose instances have stayed still is split into map cells, each with its
      own bounds: cells off screen are skipped, and small things far away (a tuft of grass at 100 m) are not drawn at all.
      If a module moves an instance later, the cells pick the change up.
   2. Shadows are redrawn every other frame, with the sun snapped to a grid so they do not slide while you walk.
   3. Every point light costs every pixel, near or far. The garden's point lights become "virtual": a pool of four real lights
      takes the place of the four nearest each frame, so the shaders stay the same and the cost stays fixed.
   4. Animated figures (God, Adam, Eve …) were drawn even behind you; they get generous bounds and are culled like the rest.
   5. If frames come slowly the picture gets a little softer instead of choppy (adaptive resolution), and sharper again when it can. ---------- */
(() => {
const PF = window.PERF = {};
const CELL = 26;
PF.slow = false;
let stage = 0, t0 = 0, snap = null, groups = [], frame = 0;
let maxR = Math.min(devicePixelRatio, 1.75), phoneSeen = false;
let ratio = Q.has('shot') ? Math.min(devicePixelRatio, 2) : maxR, acc = 0, n = 0, last = performance.now(), good = 0;
if (!Q.has('shot')) renderer.setPixelRatio(ratio);

const POOL = [], virt = [], wp = new T.Vector3();
function lightsSetup() {
  for (let i = 0, k = QUALITY.low ? 1 : QUALITY.touch ? 2 : 4; i < k; i++) { const l = new T.PointLight('#fff', 0, 1, 2); edenScene.add(l); POOL.push(l); }
  scanLights();
  edenScene.traverse(o => {                                  // animated figures: bounds from the bind pose, made generous
    if (!o.isSkinnedMesh || o.frustumCulled) return;
    const g = o.geometry; if (!g.boundingSphere) g.computeBoundingSphere();
    if (!g.boundingSphere || !isFinite(g.boundingSphere.radius) || g.boundingSphere.radius <= 0) return;
    g.boundingSphere = g.boundingSphere.clone(); g.boundingSphere.radius *= 2.2; o.frustumCulled = true;
  });
}
function scanLights() {
  edenScene.traverse(o => { if (o.isPointLight && !POOL.includes(o) && !o.userData.virt) { o.userData.virt = true; virt.push(o); o.visible = false; } });
}
function chainVisible(o) { for (let p = o.parent; p; p = p.parent) if (!p.visible) return false; return true; }
function lightsTick() {
  const c = camera.position, pick = [];
  for (const o of virt) {
    if (o.visible) { o.userData.want = true; o.visible = false; }     // a module switched it on: note it, keep it virtual
    if (o.intensity < 0.01 || !chainVisible(o)) continue;
    o.getWorldPosition(wp); const d = wp.distanceTo(c) - (o.distance || 40);
    if (d > 25) continue;
    pick.push([d, o, wp.clone()]);
  }
  pick.sort((a, b) => a[0] - b[0]);
  POOL.forEach((l, i) => { const p = pick[i]; if (!p) { l.intensity = 0; return; } const o = p[1]; l.color.copy(o.color); l.intensity = o.intensity; l.distance = o.distance; l.decay = o.decay; l.position.copy(p[2]); });
}

// merging: many small static meshes under one parent become one mesh per kind of material (one draw call instead of hundreds)
function sig(m) { return [m.type, m.color && m.color.getHexString(), m.emissive && m.emissive.getHexString(), m.roughness, m.metalness, m.transparent, m.opacity, m.side, m.flatShading, m.map && m.map.uuid, m.vertexColors].join('|'); }
PF.merge = (root, skip = new Set()) => {
  root.updateMatrixWorld(true);
  const inv = new T.Matrix4().copy(root.matrixWorld).invert(), bins = new Map(), gone = [];
  root.traverse(o => {
    if (o === root || !o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || o.children.length || Array.isArray(o.material)) return;
    for (let p = o; p && p !== root; p = p.parent) if (skip.has(p)) return;
    const k = sig(o.material); let b = bins.get(k); if (!b) bins.set(k, b = {mat: o.material, list: [], cast: false, recv: false});
    b.list.push(o); b.cast = b.cast || o.castShadow; b.recv = b.recv || o.receiveShadow;
  });
  for (const b of bins.values()) {
    if (b.list.length < 2) continue;
    const uv = b.list.every(o => o.geometry.attributes.uv), P = [], N = [], U = [];
    for (const o of b.list) {
      let g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
      if (!g.attributes.normal) g.computeVertexNormals();
      g.applyMatrix4(new T.Matrix4().multiplyMatrices(inv, o.matrixWorld));
      P.push(g.attributes.position.array); N.push(g.attributes.normal.array); if (uv) U.push(g.attributes.uv.array);
      gone.push(o);
    }
    const cat = arrs => { const out = new Float32Array(arrs.reduce((s, a) => s + a.length, 0)); let off = 0; for (const a of arrs) { out.set(a, off); off += a.length; } return out; };
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(cat(P), 3)); g.setAttribute('normal', new T.BufferAttribute(cat(N), 3)); if (uv) g.setAttribute('uv', new T.BufferAttribute(cat(U), 2));
    g.computeBoundingSphere();
    const m = new T.Mesh(g, b.mat); m.castShadow = b.cast; m.receiveShadow = b.recv; root.add(m);
  }
  for (const o of gone) o.parent.remove(o);
  return gone.length;
};

function candidates() {
  const list = [];
  for (const sc of [edenScene]) sc.traverse(o => {
    if (!o.isInstancedMesh || o.userData.chunk || o.userData.noChunk) return;
    if (o.instanceMatrix.usage === T.DynamicDrawUsage) return;
    if (o.count < 6) return;
    list.push(o);
  });
  return list;
}
const mtx = new T.Matrix4(), pos = new T.Vector3(), q = new T.Quaternion(), scl = new T.Vector3(), col = new T.Color();
function split(im) {
  const geo = im.geometry; if (!geo.boundingSphere) geo.computeBoundingSphere();
  const gr = geo.boundingSphere.radius, gc = geo.boundingSphere.center;
  const cells = new Map(), map = new Array(im.count);
  let minX = 1e9, maxX = -1e9, minZ = 1e9, maxZ = -1e9;
  for (let i = 0; i < im.count; i++) { im.getMatrixAt(i, mtx); pos.setFromMatrixPosition(mtx); minX = Math.min(minX, pos.x); maxX = Math.max(maxX, pos.x); minZ = Math.min(minZ, pos.z); maxZ = Math.max(maxZ, pos.z); }
  const tri = (geo.index ? geo.index.count : geo.attributes.position.count) / 3; if (maxX - minX < CELL * 1.5 && maxZ - minZ < CELL * 1.5 && !((QUALITY.touch || QUALITY.low) && im.count * tri > 5000)) return null;          // small already: leave it
  let hop = 7919; while (im.count % hop === 0) hop += 2;                              // taken in a scattered order, so that drawing only the first half of a cell thins it evenly
  for (let j = 0; j < im.count; j++) { const i = j * hop % im.count;
    im.getMatrixAt(i, mtx); pos.setFromMatrixPosition(mtx);
    const key = Math.floor(pos.x / CELL) + ',' + Math.floor(pos.z / CELL);
    let c = cells.get(key); if (!c) cells.set(key, c = []); map[i] = [c, c.length]; c.push(i);
  }
  const chunks = [];
  let maxS = 0;
  for (const idx of cells.values()) {
    const g = new T.BufferGeometry(); g.index = geo.index; for (const k in geo.attributes) g.attributes[k] = geo.attributes[k];
    g.groups = geo.groups; g.morphAttributes = geo.morphAttributes;
    const box = new T.Box3();
    for (const i of idx) { im.getMatrixAt(i, mtx); mtx.decompose(pos, q, scl); const s = Math.max(scl.x, scl.y, scl.z); maxS = Math.max(maxS, s); box.expandByPoint(pos.clone().add(gc.clone().multiplyScalar(s))); }
    const sph = box.getBoundingSphere(new T.Sphere()); let sMax = 0;
    for (const i of idx) { im.getMatrixAt(i, mtx); mtx.decompose(pos, q, scl); sMax = Math.max(sMax, scl.x, scl.y, scl.z); }
    sph.radius += gr * sMax; g.boundingSphere = sph;
    const c = new T.InstancedMesh(g, im.material, idx.length);
    idx.forEach((i, j) => { im.getMatrixAt(i, mtx); c.setMatrixAt(j, mtx); if (im.instanceColor) { im.getColorAt(i, col); c.setColorAt(j, col); } });
    c.castShadow = im.castShadow; c.receiveShadow = im.receiveShadow; c.renderOrder = im.renderOrder; c.frustumCulled = true;
    c.userData.chunk = true; c.userData.full = idx.length; c.userData.center = sph.center; im.add(c); chunks.push(c); idx.mesh = c;
  }
  const size = gr * maxS;                                   // how far a thing this size is still worth drawing
  const far = size < 0.6 ? 95 : size < 1.5 ? 170 : 1e9;
  const grp = {im, chunks, map, far, thin: im.count > 150 && (size < 0.6 || im.userData.thin), mv: im.instanceMatrix.version, cv: im.instanceColor ? im.instanceColor.version : 0, count: im.count};
  im.count = 0;                                             // the batch itself draws nothing now; its cells do (they are its children, so they follow its visibility)
  return grp;
}
function resync(g) {                                       // a module moved, hid or recoloured an instance of a split batch
  const im = g.im;
  for (let i = 0; i < g.count; i++) { const [c, j] = g.map[i]; const ch = c.mesh; im.getMatrixAt(i, mtx); ch.setMatrixAt(j, mtx); if (im.instanceColor && ch.instanceColor) { im.getColorAt(i, col); ch.setColorAt(j, col); } }
  for (const ch of g.chunks) { ch.instanceMatrix.needsUpdate = true; if (ch.instanceColor) ch.instanceColor.needsUpdate = true; }
  g.mv = im.instanceMatrix.version; g.cv = im.instanceColor ? im.instanceColor.version : 0;
}

PF.fresh = () => { acc = 0; n = 0; good = 0; };
PF.again = () => { ratio = maxR; renderer.setPixelRatio(ratio); PF.fresh(); };      // the garden is ready (film.js): what was made blurry while it was being laid out may be sharp again
PF.tick = (dt) => {
  if (Q.has("noperf")) return;
  frame++;
  if (!phoneSeen && window.MOBILE && MOBILE.on) {            // mobile.js loads after this file
    phoneSeen = true; maxR = Math.min(devicePixelRatio, 1.25);
    if (!Q.has("shot") && ratio > maxR) { ratio = maxR; renderer.setPixelRatio(ratio); }
  }
  // adaptive resolution
  const now = performance.now(); acc += now - last; last = now; n++;
  if (!worldReady || cover) { acc = 0; n = 0; }
  if (acc > 2000 && !Q.has('shot')) {
    const ms = acc / n, was = n; acc = 0; n = 0;
    PF.slow = ms > 30;                                     // texlod.js then keeps fewer full skins
    const least = QUALITY.low ? 0.55 : 0.7; if (QUALITY.watch) QUALITY.watch(ms, was, ratio <= least + 0.01);
    if (ms > 24 && ratio > least) { ratio = Math.max(least, ratio - (ms > 40 ? 0.25 : 0.12)); renderer.setPixelRatio(ratio); good = 0; }
    else if (ms < 14 && ratio < maxR) { if (++good >= 3) { ratio = Math.min(maxR, ratio + 0.1); renderer.setPixelRatio(ratio); good = 0; } }
    else good = 0;
  }
  // shadows: snap the sun, redraw every other frame
  if (!HELL.in) {
    const tg = sun.target.position, ox = sun.position.x - tg.x, oy = sun.position.y - tg.y, oz = sun.position.z - tg.z;
    tg.x = Math.round(tg.x / 6) * 6; tg.z = Math.round(tg.z / 6) * 6; sun.position.set(tg.x + ox, tg.y + oy, tg.z + oz);
    const key = tg.x + ',' + tg.z;
    renderer.shadowMap.autoUpdate = false;
    renderer.shadowMap.needsUpdate = key !== snap || frame % 2 === 0; snap = key;
  } else { renderer.shadowMap.autoUpdate = true; }
  // splitting the batches
  if (stage === 0) { stage = 1; t0 = now; lightsSetup(); }
  if (stage >= 1) { if (frame % 120 === 0) scanLights(); if (!HELL.in) lightsTick(); }
  if (stage === 1 && now - t0 > (QUALITY.touch || QUALITY.low ? 2000 : 6000)) {                     // note what has not moved since the last look …
    PF.cand = candidates().map(im => [im, im.instanceMatrix.version, im.instanceColor ? im.instanceColor.version : 0, im.count]); stage = 2; t0 = now;
  }
  if (stage === 2 && now - t0 > (QUALITY.touch || QUALITY.low ? 1500 : 3000)) {                     // … and split what is still
    for (const [im, mv, cv, cnt] of PF.cand) {
      if (im.count !== cnt || im.instanceMatrix.version !== mv || (im.instanceColor ? im.instanceColor.version : 0) !== cv) continue;
      const g = split(im); if (g) groups.push(g);
    }
    stage = 3; PF.groups = groups;
  }
  if (stage === 3) {
    const cx = camera.position.x, cz = camera.position.z;
    for (const g of groups) {
      if (g.im.count !== 0) g.im.count = 0;                // never draw the batch and its cells both
      if (g.im.instanceMatrix.version !== g.mv || (g.im.instanceColor ? g.im.instanceColor.version : 0) !== g.cv) resync(g);
      if (g.far < 1e9 && frame % 10 === 0) for (const c of g.chunks) { const d = Math.hypot(c.userData.center.x - cx, c.userData.center.z - cz) - c.geometry.boundingSphere.radius; c.visible = d < g.far * (g.im.userData.thin ? 1 : QUALITY.far); if (g.thin) c.count = Math.ceil(c.userData.full * (d < 12 ? (QUALITY.low && !g.im.userData.thin ? 0.7 : 1) : QUALITY.thin * (d > 45 && QUALITY.thin < 1 ? 0.7 : 1))); }
    }
  }
};
})();
