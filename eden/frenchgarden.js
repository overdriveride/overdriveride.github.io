/* ---------- the French garden, and planting trees.
   A formal parterre on level ground in the left foreground (GARDEN in the main script): a clipped hedge round it, gravel walks
   crossing at a round basin with a fountain, four parterres of box hedge in scrolls and diamonds filled with flowers, yew cones,
   clipped balls on stems, urns, benches and a rose arch at the entrance facing the meadow.
   By the arch, a basket of saplings: take three (E or Use), then plant them in the open meadow (E). They grow into young trees
   in about a minute and a half, and the garden remembers them (localStorage) for the next visit. ---------- */
(() => {
const FG = window.FRENCHGARDEN = {};
const rnd = Math.random, R = (a, b) => a + rnd() * (b - a);
const CX = (GARDEN.x0 + GARDEN.x1) / 2, CZ = (GARDEN.z0 + GARDEN.z1) / 2, Y = 0;     // the garden is levelled to 0
const dummy = new T.Object3D();
function canvasTex(n, draw, rep = 1) { const c = document.createElement('canvas'); c.width = c.height = n; draw(c.getContext('2d'), n);
  const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rep, rep); return t; }
const leafTex = canvasTex(128, (x, n) => { x.fillStyle = '#2f4a22'; x.fillRect(0, 0, n, n);
  for (let i = 0; i < 700; i++) { const v = 60 + rnd() * 90; x.fillStyle = `rgb(${v * 0.45 | 0},${v * 0.75 | 0},${v * 0.35 | 0})`; x.beginPath(); x.arc(rnd() * n, rnd() * n, 1.5 + rnd() * 2.5, 0, 7); x.fill(); } });
const gravelTex = canvasTex(256, (x, n) => { x.fillStyle = '#d9cfb4'; x.fillRect(0, 0, n, n);
  for (let i = 0; i < 2600; i++) { const v = 170 + rnd() * 70; x.fillStyle = `rgb(${v | 0},${v * 0.94 | 0},${v * 0.8 | 0})`; x.fillRect(rnd() * n, rnd() * n, 1 + rnd() * 2.5, 1 + rnd() * 2); } }, 1);
const hedgeM = new T.MeshStandardMaterial({map: leafTex, color: '#ffffff', roughness: 0.9});
const stoneM = new T.MeshStandardMaterial({color: '#e8dfcc', roughness: 0.75});

/* ---- hedges: boxes laid along lines and curves ---- */
const segs = [];                                      // [x0, z0, x1, z1, width, height]
const line = (pts, w, h, closed = false) => { for (let i = 0; i < pts.length - (closed ? 0 : 1); i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; segs.push([a[0], a[1], b[0], b[1], w, h]); } };
const arc = (cx, cz, r, a0, a1, n = 10) => Array.from({length: n + 1}, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [cx + Math.cos(a) * r, cz + Math.sin(a) * r]; });
function hedges() {
  const g = new T.BoxGeometry(1, 1, 1); g.translate(0, 0.5, 0);
  const im = new T.InstancedMesh(g, hedgeM, segs.length), col = new T.Color();
  segs.forEach(([x0, z0, x1, z1, w, h], i) => { const L = Math.hypot(x1 - x0, z1 - z0) + w * 0.6;
    dummy.position.set((x0 + x1) / 2, Y, (z0 + z1) / 2); dummy.rotation.set(0, Math.atan2(x1 - x0, z1 - z0), 0); dummy.scale.set(w, h, L); dummy.updateMatrix(); im.setMatrixAt(i, dummy.matrix);
    im.setColorAt(i, col.set(h > 0.5 ? '#7d9a62' : '#8fb06a').offsetHSL(0, 0, R(-0.03, 0.03))); });
  im.castShadow = true; im.receiveShadow = true; edenScene.add(im);
}
/* ---- the plan ---- */
const PATH = 2.2, WALK = 1.4;
const qx = [[GARDEN.x0 + 0.6 + WALK, CX - PATH / 2], [CX + PATH / 2, GARDEN.x1 - 0.6 - WALK]], qz = [[GARDEN.z0 + 0.6 + WALK, CZ - PATH / 2], [CZ + PATH / 2, GARDEN.z1 - 0.6 - WALK]];
const flowers = [];                                   // [x, z, colour]
function parterre(x0, x1, z0, z1, k) {
  const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, hw = (x1 - x0) / 2 - 0.3, hd = (z1 - z0) / 2 - 0.3;
  line([[cx - hw, cz - hd], [cx + hw, cz - hd], [cx + hw, cz + hd], [cx - hw, cz + hd]], 0.32, 0.4, true);     // the frame
  const dm = [[cx, cz - hd * 0.72], [cx + hw * 0.72, cz], [cx, cz + hd * 0.72], [cx - hw * 0.72, cz]]; line(dm, 0.28, 0.36, true);   // the diamond
  for (const [sx, sz] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) {                                              // a scroll in each corner
    const ox = cx + sx * hw * 0.62, oz = cz + sz * hd * 0.62, r = Math.min(hw, hd) * 0.28, a0 = Math.atan2(-sz, -sx);
    line(arc(ox, oz, r, a0 - 1.9, a0 + 1.9, 10), 0.24, 0.32); line(arc(ox + sx * r * 0.35, oz + sz * r * 0.35, r * 0.45, a0 + 1.2, a0 + 4.6, 7), 0.22, 0.3);
  }
  const palette = [['#c8231c', '#f4f0e6', '#e86d8c'], ['#3c5bb4', '#f2d24c', '#f4f0e6'], ['#e86d8c', '#c8231c', '#f8f4ea'], ['#7b4fb0', '#f4f0e6', '#f2a03a']][k];
  for (let x = cx - hw + 0.3; x < cx + hw - 0.2; x += 0.24) for (let z = cz - hd + 0.3; z < cz + hd - 0.2; z += 0.24) {
    const u = Math.abs(x - cx) / (hw * 0.72) + Math.abs(z - cz) / (hd * 0.72);
    if (Math.abs(u - 1) < 0.08) continue;                                                                       // keep off the diamond hedge
    flowers.push([x + R(-0.06, 0.06), z + R(-0.06, 0.06), u < 1 ? palette[0] : (Math.floor((x + z) * 2) % 2 ? palette[1] : palette[2])]);
  }
}
function borders() {
  const { x0, x1, z0, z1 } = GARDEN, gap = 1.4, W = 0.55, H = 0.75;
  line([[x0, z0], [CX - gap, z0]], W, H); line([[CX + gap, z0], [x1, z0]], W, H);
  line([[x0, z1], [CX - gap, z1]], W, H); line([[CX + gap, z1], [x1, z1]], W, H);
  line([[x0, z0], [x0, CZ - gap]], W, H); line([[x0, CZ + gap], [x0, z1]], W, H);
  line([[x1, z0], [x1, CZ - gap]], W, H); line([[x1, CZ + gap], [x1, z1]], W, H);
}
function gravel() {
  const { x0, x1, z0, z1 } = GARDEN, rects = [[x0 + 0.5, x1 - 0.5, CZ - PATH / 2, CZ + PATH / 2], [CX - PATH / 2, CX + PATH / 2, z0 + 0.5, z1 - 0.5],
    [x0 + 0.5, x1 - 0.5, z0 + 0.5, z0 + 0.5 + WALK], [x0 + 0.5, x1 - 0.5, z1 - 0.5 - WALK, z1 - 0.5], [x0 + 0.5, x0 + 0.5 + WALK, z0 + 0.5, z1 - 0.5], [x1 - 0.5 - WALK, x1 - 0.5, z0 + 0.5, z1 - 0.5],
    [x1 - 0.5, x1 + 4, CZ - PATH / 2, CZ + PATH / 2]];                                                         // and out through the arch into the meadow
  const m = new T.MeshStandardMaterial({map: gravelTex, color: '#c4b48e', roughness: 1, polygonOffset: true, polygonOffsetFactor: -2});
  rects.forEach(([a, b, c, d]) => { const g = new T.PlaneGeometry(b - a, d - c); g.rotateX(-Math.PI / 2);
    const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * (b - a) / 3, uv.getY(i) * (d - c) / 3);
    const mesh = new T.Mesh(g, m); mesh.position.set((a + b) / 2, Math.max(Y, height((a + b) / 2, (c + d) / 2)) + 0.02, (c + d) / 2); mesh.receiveShadow = true; edenScene.add(mesh); });
  const disc = new T.Mesh(new T.CircleGeometry(4.4, 40), m); disc.rotation.x = -Math.PI / 2; disc.position.set(CX, Y + 0.025, CZ); disc.receiveShadow = true; edenScene.add(disc);
}
/* ---- the basin and its jet ---- */
let jet = null;
function basin() {
  const wall = new T.Mesh(new T.CylinderGeometry(2.6, 2.75, 0.5, 40, 1, true), stoneM); wall.position.set(CX, Y + 0.25, CZ); edenScene.add(wall);
  const rim = new T.Mesh(new T.TorusGeometry(2.66, 0.13, 8, 48), stoneM); rim.rotation.x = Math.PI / 2; rim.position.set(CX, Y + 0.5, CZ); rim.castShadow = true; edenScene.add(rim);
  const water = new T.Mesh(new T.CircleGeometry(2.6, 40), new T.MeshStandardMaterial({color: '#5c98b4', roughness: 0.05, metalness: 0.2, transparent: true, opacity: 0.9}));
  water.rotation.x = -Math.PI / 2; water.position.set(CX, Y + 0.38, CZ); edenScene.add(water);
  const ped = new T.Mesh(new T.LatheGeometry([[0, 0], [0.5, 0], [0.32, 0.25], [0.22, 0.8], [0.55, 1.0], [0.6, 1.1], [0.15, 1.2], [0.1, 1.6], [0, 1.65]].map(([a, b]) => new T.Vector2(a, b)), 20), stoneM);
  ped.position.set(CX, Y + 0.3, CZ); ped.castShadow = true; edenScene.add(ped);
  const N = 160, pos = new Float32Array(N * 3), P = [];
  for (let i = 0; i < N; i++) P.push({life: rnd() * 1.6, v: new T.Vector3()});
  const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3));
  const pts = new T.Points(geo, new T.PointsMaterial({color: '#e8f6ff', size: 0.09, transparent: true, opacity: 0.85, depthWrite: false}));
  edenScene.add(pts); jet = {geo, pos, P, top: Y + 1.95};
}
function jetThink(dt) {
  if (!jet) return;
  jet.P.forEach((p, i) => {
    p.life -= dt;
    if (p.life <= 0 || p.y < Y + 0.38) { p.life = 1.6; p.x = CX; p.y = jet.top; p.z = CZ; const a = rnd() * 6.283, s = R(0.3, 0.9); p.v.set(Math.cos(a) * s, R(2.6, 3.4), Math.sin(a) * s); }
    p.v.y -= 9.8 * dt; p.x += p.v.x * dt; p.y += p.v.y * dt; p.z += p.v.z * dt;
    jet.pos[i * 3] = p.x; jet.pos[i * 3 + 1] = p.y; jet.pos[i * 3 + 2] = p.z;
  });
  jet.geo.attributes.position.needsUpdate = true;
}
/* ---- topiary, urns, benches, the rose arch ---- */
function ornaments() {
  const yewM = new T.MeshStandardMaterial({map: leafTex, color: '#5f7d4a', roughness: 0.9});
  const cone = new T.ConeGeometry(0.55, 2.2, 12); cone.translate(0, 1.35, 0);
  const ball = new T.SphereGeometry(0.5, 14, 10); ball.translate(0, 1.5, 0);
  const stem = new T.CylinderGeometry(0.05, 0.06, 1.1, 6); stem.translate(0, 0.55, 0);
  const cones = [], balls = [];
  for (const [a, b] of qx) for (const [c, d] of qz) for (const [x, z] of [[a, c], [b, c], [a, d], [b, d]]) cones.push([x, z]);
  for (const d of [-7, -4, 4, 7]) { balls.push([CX + d, CZ - PATH / 2 - 0.1]); balls.push([CX + d, CZ + PATH / 2 + 0.1]); }
  const cm = new T.InstancedMesh(cone, yewM, cones.length); cones.forEach(([x, z], i) => { dummy.position.set(x, Y, z); dummy.rotation.set(0, rnd() * 6, 0); dummy.scale.setScalar(R(0.9, 1.1)); dummy.updateMatrix(); cm.setMatrixAt(i, dummy.matrix); });
  const bm = new T.InstancedMesh(ball, yewM, balls.length), sm = new T.InstancedMesh(stem, new T.MeshStandardMaterial({color: '#5a4030'}), balls.length);
  balls.forEach(([x, z], i) => { dummy.position.set(x, Y, z); dummy.rotation.set(0, 0, 0); dummy.scale.setScalar(1); dummy.updateMatrix(); bm.setMatrixAt(i, dummy.matrix); sm.setMatrixAt(i, dummy.matrix); });
  for (const m of [cm, bm, sm]) { m.castShadow = true; m.receiveShadow = true; edenScene.add(m); }
  const urn = new T.LatheGeometry([[0, 0], [0.25, 0], [0.18, 0.12], [0.12, 0.3], [0.35, 0.55], [0.42, 0.75], [0.38, 0.8], [0, 0.8]].map(([a, b]) => new T.Vector2(a, b)), 16);
  const bloom = new T.SphereGeometry(0.36, 10, 8);
  for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + Math.PI / 4, x = CX + Math.cos(a) * 3.7, z = CZ + Math.sin(a) * 3.7;
    const u = new T.Mesh(urn, stoneM); u.position.set(x, Y, z); u.castShadow = true; edenScene.add(u);
    const b = new T.Mesh(bloom, new T.MeshStandardMaterial({color: ['#d03a4a', '#f0a0b8', '#d03a4a', '#f0a0b8'][k], roughness: 0.8})); b.position.set(x, Y + 0.95, z); b.scale.y = 0.75; edenScene.add(b); }
  const woodM = new T.MeshStandardMaterial({color: '#e9e2d2', roughness: 0.8});
  for (const s of [-1, 1]) { const g = new T.Group(); const seat = new T.Mesh(new T.BoxGeometry(1.6, 0.08, 0.45), woodM); seat.position.y = 0.45; g.add(seat);
    const back = new T.Mesh(new T.BoxGeometry(1.6, 0.4, 0.06), woodM); back.position.set(0, 0.7, -0.2); g.add(back);
    for (const lx of [-0.7, 0.7]) { const l = new T.Mesh(new T.BoxGeometry(0.08, 0.45, 0.4), woodM); l.position.set(lx, 0.22, 0); g.add(l); }
    g.position.set(CX, Y, CZ + s * 4.0); g.rotation.y = s > 0 ? Math.PI : 0; g.traverse(o => { if (o.isMesh) o.castShadow = true; }); edenScene.add(g); }
  // the rose arch at the entrance from the meadow
  const ax = GARDEN.x1, ironM = new T.MeshStandardMaterial({color: '#3a3a36', roughness: 0.6, metalness: 0.4});
  for (const s of [-1, 1]) { const p = new T.Mesh(new T.CylinderGeometry(0.06, 0.06, 2.4, 6), ironM); p.position.set(ax, Y + 1.2, CZ + s * 1.2); edenScene.add(p); }
  const top = new T.Mesh(new T.TorusGeometry(1.2, 0.05, 6, 24, Math.PI), ironM); top.rotation.y = Math.PI / 2; top.position.set(ax, Y + 2.4, CZ); edenScene.add(top);
  const rose = new T.SphereGeometry(0.11, 7, 5), leaf = new T.SphereGeometry(0.16, 6, 4), roses = [], leaves = [];
  for (let i = 0; i < 70; i++) { const t = rnd(), a = t * Math.PI; let x = ax + R(-0.15, 0.15), y, z;
    if (i < 40) { y = Y + 2.4 + Math.sin(a) * 1.2; z = CZ + Math.cos(a) * 1.2; } else { const s = rnd() < 0.5 ? -1 : 1; y = Y + R(0.2, 2.4); z = CZ + s * 1.2; }
    (rnd() < 0.45 ? roses : leaves).push([x, y + R(-0.1, 0.1), z + R(-0.12, 0.12)]); }
  const rm = new T.InstancedMesh(rose, new T.MeshStandardMaterial({color: '#e2557a', roughness: 0.7}), roses.length), lm = new T.InstancedMesh(leaf, hedgeM.clone(), leaves.length);
  roses.forEach((p, i) => { dummy.position.set(...p); dummy.scale.setScalar(R(0.8, 1.3)); dummy.updateMatrix(); rm.setMatrixAt(i, dummy.matrix); });
  leaves.forEach((p, i) => { dummy.position.set(...p); dummy.scale.setScalar(R(0.8, 1.4)); dummy.updateMatrix(); lm.setMatrixAt(i, dummy.matrix); });
  edenScene.add(rm, lm);
}
function flowerBeds() {
  const head = new T.SphereGeometry(0.075, 6, 4); head.scale(1, 0.7, 1); head.translate(0, 0.2, 0);
  const im = new T.InstancedMesh(head, new T.MeshStandardMaterial({color: '#ffffff', roughness: 0.7}), flowers.length), col = new T.Color();
  flowers.forEach(([x, z, c], i) => { dummy.position.set(x, Y + R(-0.04, 0.04), z); dummy.rotation.set(0, 0, 0); dummy.scale.setScalar(R(0.8, 1.25)); dummy.updateMatrix(); im.setMatrixAt(i, dummy.matrix); im.setColorAt(i, col.set(c)); });
  edenScene.add(im);
  const leafG = new T.CylinderGeometry(0.06, 0.09, 0.18, 5); leafG.translate(0, 0.09, 0);                         // the green under the flowers
  const lm = new T.InstancedMesh(leafG, new T.MeshStandardMaterial({color: '#4f7a34', roughness: 0.9}), flowers.length);
  flowers.forEach(([x, z], i) => { dummy.position.set(x, Y, z); dummy.scale.setScalar(1); dummy.updateMatrix(); lm.setMatrixAt(i, dummy.matrix); });
  edenScene.add(lm);
}

/* ---- planting trees ---- */
const KEY = 'eden.planted', GROW = 90;                // seconds from sapling to young tree
let carrying = 0, planted = [], here = null, basketEntry = null;
const clumpG = new T.SphereGeometry(1, 9, 7), trunkG = new T.CylinderGeometry(0.06, 0.1, 1, 6); trunkG.translate(0, 0.5, 0);
const crownM = new T.MeshStandardMaterial({map: leafTex, color: '#a4c070', roughness: 0.9}), barkM = new T.MeshStandardMaterial({color: '#5a4232', roughness: 0.9});
function youngTree(x, z, born, seed) {
  const g = new T.Group(); g.position.set(x, height(x, z) - 0.03, z); g.rotation.y = seed * 6.28;
  const tr = new T.Mesh(trunkG, barkM); tr.scale.set(1, 1.6, 1); g.add(tr);
  let s = seed; const r = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  for (let i = 0; i < 7; i++) { const c = new T.Mesh(clumpG, crownM); const a = r() * 6.28, u = r(); c.position.set(Math.cos(a) * 0.45 * u, 1.75 + r() * 0.6, Math.sin(a) * 0.45 * u); c.scale.setScalar(0.35 + r() * 0.2); g.add(c); }
  if (r() < 0.6) for (let i = 0; i < 4; i++) { const f = new T.Mesh(new T.SphereGeometry(0.06, 6, 5), new T.MeshStandardMaterial({color: r() < 0.5 ? '#c8321f' : '#e0662a'})); const a = r() * 6.28; f.position.set(Math.cos(a) * 0.5, 1.6 + r() * 0.5, Math.sin(a) * 0.5); g.add(f); }
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  edenScene.add(g);
  const t = {g, x, z, born, seed}; planted.push(t); grow(t); return t;
}
function grow(t) { const k = Math.min(1, (Date.now() - t.born) / 1000 / GROW), s = 0.12 + 0.88 * (k * k * (3 - 2 * k)); t.g.scale.set(s, s, s); t.k = k; }
function save() { try { localStorage.setItem(KEY, JSON.stringify(planted.map(t => [+t.x.toFixed(2), +t.z.toFixed(2), t.born, +t.seed.toFixed(4)]))); } catch (e) {} }
function load() { try { for (const [x, z, born, seed] of JSON.parse(localStorage.getItem(KEY) || '[]').slice(-40)) youngTree(x, z, born, seed); } catch (e) {} }
const canPlant = (x, z) => onLand(x, z, 1.3) && !inGarden(x, z, 1) && Math.abs(x) < 60 && z > -62 && z < 40 && !(window.FOUNTAINS && FOUNTAINS.inRiver && FOUNTAINS.inRiver(x, z, 0.6))
  && planted.every(t => Math.hypot(t.x - x, t.z - z) > 2.2) && TREE_SPOTS.every(([tx, tz]) => Math.hypot(tx - x, tz - z) > 2) && Math.hypot(x, z - 7) > 5;
function chime(k) { if (typeof AC === 'undefined' || !AC) return; const t = AC.currentTime, d = out(0.25 * k);
  hiss(t, 0.3, 500, 0.8, 0.3, d); [523, 659, 784].forEach((f, i) => { const o = AC.createOscillator(), g = AC.createGain(); o.frequency.value = f; g.gain.setValueAtTime(0.0001, t + 0.2 + i * 0.09); g.gain.exponentialRampToValueAtTime(0.2, t + 0.22 + i * 0.09); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.2 + i * 0.09); o.connect(g); g.connect(d); o.start(t + 0.2 + i * 0.09); o.stop(t + 1.3 + i * 0.09); }); }
function takeSaplings() {
  audio();
  if (carrying >= 3) { say('The saplings', 'Your arms are full. Plant the ones you carry first, out in the meadow.', 3500); return; }
  carrying = 3; chime(0.6);
  say('The saplings', 'You take three saplings from the basket. Plant them in the open meadow: walk out and press E where you want a tree.', 5500);
}
function plantHere() {
  if (!carrying || !here) return;
  const x = here.g.position.x, z = here.g.position.z; if (!canPlant(x, z)) return;
  carrying--; youngTree(x, z, Date.now(), rnd()); save(); chime(1);
  say('A sapling', carrying ? 'You press it into the earth. It will grow while you walk. ' + carrying + ' left.' : 'The last one is planted. More wait in the basket by the rose arch.', 4000);
}
const ahead = new T.Vector3();
function plantingThink() {
  for (const t of planted) if (t.k < 1) grow(t);
  if (!carrying || (window.SANCTUARY && SANCTUARY.in)) { if (here) { named.splice(named.indexOf(here), 1); here = null; } return; }
  const x = me.x - Math.sin(me.yaw) * 1.6, z = me.z - Math.cos(me.yaw) * 1.6, ok = canPlant(x, z);
  if (ok && !here) { const g = new T.Object3D(); edenScene.add(g); here = {g, name: 'Bare earth  ·  E to plant a sapling', r: 2.2, use: plantHere}; named.push(here); }
  if (!ok && here) { named.splice(named.indexOf(here), 1); here = null; }
  if (here) here.g.position.set(x, height(x, z), z);
}
function basket() {
  const g = new T.Group(), wicker = new T.MeshStandardMaterial({color: '#b58a4f', roughness: 0.9});
  const b = new T.Mesh(new T.CylinderGeometry(0.42, 0.32, 0.4, 14, 1, true), wicker); b.position.y = 0.2; g.add(b);
  const bottom = new T.Mesh(new T.CircleGeometry(0.32, 14), wicker); bottom.rotation.x = -Math.PI / 2; bottom.position.y = 0.02; g.add(bottom);
  for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28, s = new T.Group(); s.position.set(Math.cos(a) * 0.2, 0.3, Math.sin(a) * 0.2);
    const st = new T.Mesh(new T.CylinderGeometry(0.015, 0.02, 0.6, 5), barkM); st.position.y = 0.3; s.add(st);
    for (let j = 0; j < 3; j++) { const l = new T.Mesh(clumpG, crownM); l.scale.setScalar(0.09); l.position.set(R(-0.06, 0.06), 0.55 + j * 0.07, R(-0.06, 0.06)); s.add(l); } g.add(s); }
  g.position.set(GARDEN.x1 + 1.6, height(GARDEN.x1 + 1.6, CZ + 2.2), CZ + 2.2); g.traverse(o => { if (o.isMesh) o.castShadow = true; }); edenScene.add(g);
  basketEntry = {g, name: 'A basket of saplings  ·  E to take some', r: 1.6, use: takeSaplings}; named.push(basketEntry);
}

let ready = false;
function setup() {
  borders();
  parterre(qx[0][0], qx[0][1], qz[0][0], qz[0][1], 0); parterre(qx[1][0], qx[1][1], qz[0][0], qz[0][1], 1);
  parterre(qx[0][0], qx[0][1], qz[1][0], qz[1][1], 2); parterre(qx[1][0], qx[1][1], qz[1][0], qz[1][1], 3);
  const off = (Q.get('fgoff') || '').split(',');      // test: leave parts out
  for (const [n, f] of [['hedges', hedges], ['gravel', gravel], ['basin', basin], ['ornaments', ornaments], ['flowerBeds', flowerBeds], ['basket', basket], ['load', load]]) if (!off.includes(n)) f();
  const g = new T.Object3D(); g.position.set(CX, Y, CZ); edenScene.add(g); named.push({g, name: 'The French garden', r: 5.5});
}
FG.tick = dt => {
  if (!ready) { if (!window.KIND || !window.FOUNTAINS || !FOUNTAINS.inRiver) return; ready = true; setup(); }
  if (HELL.in) return;
  jetThink(dt); plantingThink();
};
})();
