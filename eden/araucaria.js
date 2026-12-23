/* ---------- the araucaria highland, on the left past the meadow, under the crystal mountains.
   Paraná pines: tall bare trunks and, high up, whorls of branches curving up at their tips into dark green brushes, the crowns
   flat like candelabras. Their cones ripen at the top and now and then one falls and bursts; the pinhões lie in the grass, and you
   may eat them (E): the tree drops them for whoever passes, so it is no sin. A pool among them, where the capybaras bathe. ---------- */
(() => {
const AR = window.ARAUCARIA = {};
const rnd = (() => { let q = 1717; return () => ((q = (q * 9301 + 49297) % 233280) / 233280); })(), R = (a, b) => a + rnd() * (b - a);
const dummy = new T.Object3D();
const FIELD = {x0: -101, x1: -58, z0: -33, z1: 19};
const inField = (x, z) => x > FIELD.x0 && x < FIELD.x1 && z > FIELD.z0 && z < FIELD.z1;

function merge(parts) {                                 // join non-indexed pieces into one geometry
  let n = 0; const ps = parts.map(g => { const q = g.index ? g.toNonIndexed() : g; n += q.attributes.position.count; return q; });
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2); let o = 0;
  for (const g of ps) { pos.set(g.attributes.position.array, o * 3); nor.set(g.attributes.normal.array, o * 3); if (g.attributes.uv) uv.set(g.attributes.uv.array, o * 2); o += g.attributes.position.count; }
  const m = new T.BufferGeometry(); m.setAttribute('position', new T.BufferAttribute(pos, 3)); m.setAttribute('normal', new T.BufferAttribute(nor, 3)); m.setAttribute('uv', new T.BufferAttribute(uv, 2)); return m;
}
function between(geo, a, b, r0, r1) {                   // a tapered limb from a to b
  const g = geo || new T.CylinderGeometry(r1, r0, 1, 6, 1, true); const L = a.distanceTo(b);
  const m = new T.Matrix4(), q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), b.clone().sub(a).normalize());
  m.compose(a.clone().add(b).multiplyScalar(0.5), q, new T.Vector3(1, L, 1)); const c = g.clone(); c.applyMatrix4(m); return c;
}
const brushGeo = (() => {                               // a bottle-brush tuft of stiff needles, pointing up
  const g = new T.CylinderGeometry(0.11, 0.21, 1, 5, 2), p = g.attributes.position, v = new T.Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const k = 1 + 0.45 * Math.sin(i * 12.9898); p.setXYZ(i, v.x * k, v.y, v.z * k); }
  g.computeVertexNormals(); return g;
})();
function variant(H) {
  const bark = [], needles = [], cones = [], Y = new T.Vector3(0, 1, 0);
  bark.push(between(null, new T.Vector3(0, 0, 0), new T.Vector3(0, H, 0), 0.3, 0.1));
  const whorls = 5;
  for (let w = 0; w < whorls; w++) {                    // the lowest whorl reaches furthest: a candelabra, flat on top
    const y0 = H * (0.7 + w * 0.065), n = 5 + Math.floor(rnd() * 3), L = (5.2 - w * 0.75) * R(0.88, 1.1), rot = rnd() * 6;
    for (let i = 0; i < n; i++) {
      const a = rot + i / n * Math.PI * 2 + R(-0.2, 0.2), d = new T.Vector3(Math.sin(a), 0, Math.cos(a));
      const lift = (H * 0.98 - y0) * 0.9, p0 = new T.Vector3(0, y0, 0), p1 = p0.clone().addScaledVector(d, L * 0.62).addScaledVector(Y, lift * 0.25), p2 = p0.clone().addScaledVector(d, L).addScaledVector(Y, lift + 0.6);
      bark.push(between(null, p0, p1, 0.09, 0.06), between(null, p1, p2, 0.06, 0.035));
      for (let k = 0; k < 4; k++) {                   // the tip: a bunch of long brushes turned up to the sky
        const off = new T.Vector3(R(-0.25, 0.25), 0, R(-0.25, 0.25));
        needles.push(between(brushGeo, p2.clone().add(off).addScaledVector(Y, -0.3), p2.clone().add(off).addScaledVector(d, R(0.1, 0.5)).addScaledVector(Y, R(1.1, 1.6)), 1, 1));
      }
      for (const t of [0.45, 0.65, 0.82]) {           // shorter brushes along the outer limb, angled up and out
        const q = t < 0.62 ? p0.clone().lerp(p1, t / 0.62) : p1.clone().lerp(p2, (t - 0.62) / 0.38);
        for (const sgn of [1, -1]) { const side = new T.Vector3().crossVectors(d, Y).multiplyScalar(sgn);
          needles.push(between(brushGeo, q, q.clone().addScaledVector(side, 0.45).addScaledVector(Y, 0.7).addScaledVector(d, 0.2), 0.8, 0.8)); }
      }
      if (rnd() < 0.55) cones.push(p2.clone().addScaledVector(d, -0.25).addScaledVector(Y, 0.2));
    }
  }
  needles.push(between(brushGeo, new T.Vector3(0, H - 0.1, 0), new T.Vector3(0, H + 1.1, 0), 1, 1));
  return {bark: merge(bark), needles: merge(needles), cones, H};
}
const barkTex = (() => { const c = document.createElement('canvas'); c.width = 64; c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#6a5446'; x.fillRect(0, 0, 64, 128);
  for (let i = 0; i < 90; i++) { const v = 70 + rnd() * 60; x.fillStyle = `rgb(${v * 1.05 | 0},${v * 0.85 | 0},${v * 0.72 | 0})`; x.fillRect(rnd() * 64, rnd() * 128, 6 + rnd() * 12, 3 + rnd() * 4); }
  const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(1, 6); return t; })();
const needleTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); x.fillStyle = '#26401f'; x.fillRect(0, 0, 64, 64);
  for (let i = 0; i < 260; i++) { const v = 40 + rnd() * 80; x.strokeStyle = `rgb(${v * 0.55 | 0},${v | 0},${v * 0.45 | 0})`; x.beginPath(); const a = rnd() * 64, b = rnd() * 64; x.moveTo(a, b); x.lineTo(a + R(-4, 4), b - R(4, 9)); x.stroke(); }
  return new T.CanvasTexture(c); })();

const TREES = AR.TREES = [], PATCHES = [];
let coneMesh = null, seedMesh = null, CONES = [];
function plant() {
  const vars = [variant(13), variant(15.5), variant(11), variant(17)];
  const spots = [];
  for (let i = 0; i < 900 && spots.length < 48; i++) {
    const x = R(FIELD.x0 + 1, FIELD.x1), z = R(FIELD.z0, FIELD.z1);
    if (!onLand(x, z, 1.25) || massifH(x, z) > 0.3) continue;
    if (spots.some(([a, b]) => Math.hypot(a - x, b - z) < 6.8)) continue;
    if (x > -64 && rnd() < 0.6) continue;               // thinner at the meadow's edge
    spots.push([x, z]);
  }
  const barkM = new T.MeshStandardMaterial({map: barkTex, roughness: 0.95}), needM = new T.MeshStandardMaterial({map: needleTex, color: '#8aa572', roughness: 0.85});
  const per = vars.map(() => []);
  spots.forEach(([x, z], i) => { const v = i % vars.length, s = R(0.8, 1.15); per[v].push([x, z, s, rnd() * 6]); TREES.push({x, z, s, v, H: vars[v].H * s}); });
  const conePos = [];
  vars.forEach((V, v) => {
    const list = per[v]; if (!list.length) return;
    const b = new T.InstancedMesh(V.bark, barkM, list.length), n = new T.InstancedMesh(V.needles, needM, list.length);
    list.forEach(([x, z, s, r], i) => { dummy.position.set(x, height(x, z) - 0.1, z); dummy.rotation.set(0, r, 0); dummy.scale.setScalar(s); dummy.updateMatrix(); b.setMatrixAt(i, dummy.matrix); n.setMatrixAt(i, dummy.matrix);
      for (const c of V.cones) conePos.push(c.clone().applyAxisAngle(new T.Vector3(0, 1, 0), r).multiplyScalar(s).add(new T.Vector3(x, height(x, z) - 0.1, z))); });
    for (const m of [b, n]) { m.castShadow = true; m.receiveShadow = true; edenScene.add(m); }
  });
  // the cones ripening up in the crowns
  const cg = new T.SphereGeometry(0.16, 8, 6); cg.scale(1, 1.08, 1);
  coneMesh = new T.InstancedMesh(cg, new T.MeshStandardMaterial({color: '#6b6a2e', roughness: 0.9, flatShading: true}), conePos.length);
  conePos.forEach((p, i) => { dummy.position.copy(p); dummy.rotation.set(0, 0, 0); dummy.scale.setScalar(R(0.85, 1.2)); dummy.updateMatrix(); coneMesh.setMatrixAt(i, dummy.matrix); CONES.push({p, i}); });
  edenScene.add(coneMesh);
  // pinhões in the grass under some of the trees
  const sg = new T.SphereGeometry(0.03, 6, 4); sg.scale(0.55, 0.5, 1.6);
  const seeds = [];
  TREES.forEach((t, k) => { if (k % 3) return; const patch = {x: t.x + R(-1.5, 1.5), z: t.z + R(-1.5, 1.5), first: seeds.length, n: 26, left: 26, back: 0};
    for (let i = 0; i < patch.n; i++) { const a = rnd() * 6.28, r = Math.sqrt(rnd()) * 1.3; seeds.push([patch.x + Math.cos(a) * r, patch.z + Math.sin(a) * r, rnd() * 6]); }
    PATCHES.push(patch); });
  seedMesh = new T.InstancedMesh(sg, new T.MeshStandardMaterial({color: '#8a4b2a', roughness: 0.6}), seeds.length);
  seeds.forEach(([x, z, r], i) => { dummy.position.set(x, height(x, z) + 0.02, z); dummy.rotation.set(R(-0.3, 0.3), r, 0); dummy.scale.setScalar(1); dummy.updateMatrix(); seedMesh.setMatrixAt(i, dummy.matrix); });
  seedMesh.receiveShadow = true; edenScene.add(seedMesh);
  for (const p of PATCHES) { const g = new T.Object3D(); g.position.set(p.x, height(p.x, p.z), p.z); edenScene.add(g); p.entry = {g, name: 'Pine nuts under the araucaria  ·  E to eat', r: 1.8, use: () => eat(p)}; named.push(p.entry); }
  // grass in the highland, which the meadow's own scatter does not reach
  const tufts = []; for (let i = 0; i < 3000 && tufts.length < 1400; i++) { const x = R(FIELD.x0, FIELD.x1 - 1), z = R(FIELD.z0 - 2, FIELD.z1); if (onLand(x, z, 1.1) && massifH(x, z) < 0.6 && x < -60.5) tufts.push([x, z]); }
  const gm = new T.InstancedMesh(SHARED.tuft, new T.MeshLambertMaterial({map: SHARED.blade, alphaTest: 0.45, side: T.DoubleSide, color: '#b9c98a'}), tufts.length);
  tufts.forEach(([x, z], i) => { dummy.position.set(x, height(x, z), z); dummy.rotation.set(0, rnd() * 6, 0); dummy.scale.setScalar(R(0.12, 0.3)); dummy.updateMatrix(); gm.setMatrixAt(i, dummy.matrix); });
  edenScene.add(gm);
  const o = new T.Object3D(); o.position.set(-72, height(-72, -4), -4); edenScene.add(o); named.push({g: o, name: 'The araucaria highland', r: 6});
}
function crunch() { if (typeof AC === 'undefined' || !AC) return; const t = AC.currentTime, d = out(0.5); for (let i = 0; i < 3; i++) hiss(t + i * 0.18, 0.06, 1800 + rnd() * 900, 2, 0.35, d); }
function eat(p) {
  audio();
  if (p.left <= 0) { say('Pine nuts', 'Only husks are left here. The tree will drop more.', 2500); return; }
  const n = Math.min(4, p.left);
  for (let i = 0; i < n; i++) { p.left--; dummy.position.set(0, -50, 0); dummy.scale.setScalar(0.001); dummy.updateMatrix(); seedMesh.setMatrixAt(p.first + p.left, dummy.matrix); }
  seedMesh.instanceMatrix.needsUpdate = true; p.back = 70; crunch();
  if (window.GAME && GAME.nourish) GAME.nourish(1);
  say('Pine nuts', p.left ? 'You peel a pine nut and eat it: mild and sweet, like a chestnut. The tree lets them fall for whoever passes; this is no sin.' : 'You eat the last of them. More will fall.', 4500);
}
function regrow(p) {                                    // a fallen cone bursts: the seeds come back
  for (let i = 0; i < p.n; i++) { const a = rnd() * 6.28, r = Math.sqrt(rnd()) * 1.3, x = p.x + Math.cos(a) * r, z = p.z + Math.sin(a) * r;
    dummy.position.set(x, height(x, z) + 0.02, z); dummy.rotation.set(R(-0.3, 0.3), rnd() * 6, 0); dummy.scale.setScalar(1); dummy.updateMatrix(); seedMesh.setMatrixAt(p.first + i, dummy.matrix); }
  p.left = p.n; seedMesh.instanceMatrix.needsUpdate = true;
}
/* a cone falling: it drops from a crown near you, thuds and bursts into pinhões */
let falling = null, nextFall = 20;
function thud(k) { if (typeof AC === 'undefined' || !AC) return; const t = AC.currentTime, d = out(0.8 * k), o = AC.createOscillator(), g = AC.createGain();
  o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(50, t + 0.18); g.gain.setValueAtTime(0.5, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.25); o.connect(g); g.connect(d); o.start(t); o.stop(t + 0.3); hiss(t, 0.15, 900, 1, 0.4, d); }
function fallThink(dt) {
  if (!coneMesh) return;
  if (!falling) {
    nextFall -= dt; if (nextFall > 0 || !inField(me.x, me.z)) return; nextFall = R(25, 60);
    const near = CONES.filter(c => c.p.x !== null && Math.hypot(c.p.x - me.x, c.p.z - me.z) < 18 && Math.hypot(c.p.x - me.x, c.p.z - me.z) > 4); if (!near.length) return;
    const c = near[Math.floor(rnd() * near.length)]; falling = {c, y: c.p.y, v: 0, x: c.p.x, z: c.p.z};
  } else {
    const f = falling; f.v += 9.8 * dt; f.y -= f.v * dt; const g = height(f.x, f.z);
    if (f.y <= g + 0.15) {
      thud(Math.max(0.1, 1 - Math.hypot(f.x - me.x, f.z - me.z) / 25));
      dummy.position.set(0, -50, 0); dummy.scale.setScalar(0.001); dummy.updateMatrix(); coneMesh.setMatrixAt(f.c.i, dummy.matrix); coneMesh.instanceMatrix.needsUpdate = true;
      f.c.p.x = null;                                   // it will not fall twice
      let best = null; for (const p of PATCHES) { const d = Math.hypot(p.x - f.x, p.z - f.z); if (!best || d < best[1]) best = [p, d]; }
      if (best && best[1] < 8) regrow(best[0]);
      if (Math.hypot(f.x - me.x, f.z - me.z) < 10) say('A cone falls', 'A ripe cone drops from the crown and bursts in the grass: pine nuts everywhere.', 3500);
      falling = null; return;
    }
    dummy.position.set(f.x, f.y, f.z); dummy.rotation.set(f.y, f.y * 0.7, 0); dummy.scale.setScalar(1); dummy.updateMatrix(); coneMesh.setMatrixAt(f.c.i, dummy.matrix); coneMesh.instanceMatrix.needsUpdate = true;
  }
}

let ready = false;
AR.inField = inField;
AR.trees = TREES;
AR.tick = (dt, t) => {
  if (!ready) { if (!window.KIND) return; ready = true; plant(); }
  if (HELL.in) return;
  fallThink(dt);
  for (const p of PATCHES) if (p.back > 0) { p.back -= dt; if (p.back <= 0 && p.left < p.n) regrow(p); }
};
})();
