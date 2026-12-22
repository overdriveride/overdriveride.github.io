/* ---------- mushrooms: red fly agarics with white spots, brown porcini, tall pale parasols and little fairy rings, at the feet
   of the trees and here and there in the meadow. One instanced mesh per kind. Uses the page's globals (height, onLand, TREE_SPOTS...). ---------- */
(() => {
const MU = window.MUSHROOMS = {};
const rnd = Math.random, R = (a, b) => a + rnd() * (b - a);
function merge(parts) {
  const P = [], N = [], C = [];
  for (const [g, col] of parts) { const q = g.index ? g.toNonIndexed() : g, c = new T.Color(col);
    P.push(...q.attributes.position.array); N.push(...q.attributes.normal.array); for (let i = 0; i < q.attributes.position.count; i++) C.push(c.r, c.g, c.b); }
  const m = new T.BufferGeometry(); m.setAttribute('position', new T.Float32BufferAttribute(P, 3)); m.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); m.setAttribute('color', new T.Float32BufferAttribute(C, 3));
  return m;
}
const stem = (r0, r1, h) => { const g = new T.CylinderGeometry(r1, r0, h, 10, 3); g.translate(0, h / 2, 0); const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i) / h; p.setX(i, p.getX(i) * (1 + Math.sin(y * 3.1) * 0.12)); p.setZ(i, p.getZ(i) * (1 + Math.sin(y * 3.1) * 0.12)); } g.computeVertexNormals(); return g; };
const cap = (r, h, y, open = 1.25) => { const g = new T.SphereGeometry(r, 16, 8, 0, 6.283, 0, open); g.scale(1, h / r, 1); g.translate(0, y - Math.cos(open) * h, 0); return g; };
const under = (r, y) => { const g = new T.CircleGeometry(r, 16); g.rotateX(Math.PI / 2); g.translate(0, y, 0); return g; };
function flyAgaric() {
  const parts = [[stem(0.05, 0.04, 0.26), '#f3efe2'], [cap(0.15, 0.09, 0.27), '#c8241b'], [under(0.142, 0.255), '#efe6cf']];
  const ring = new T.TorusGeometry(0.045, 0.012, 5, 12); ring.rotateX(Math.PI / 2); ring.translate(0, 0.19, 0); parts.push([ring, '#f6f1e4']);
  for (let i = 0; i < 16; i++) { const a = i * 2.4, k = 0.25 + (i % 5) * 0.16, d = new T.SphereGeometry(0.014 + (i % 3) * 0.004, 5, 4);   // the white warts
    const rr = 0.15 * Math.sin(k * 1.25), yy = 0.27 + 0.09 * Math.cos(k * 1.25) - Math.cos(1.25) * 0.09; d.scale(1, 0.5, 1); d.translate(Math.cos(a) * rr, yy, Math.sin(a) * rr); parts.push([d, '#fbf8ee']); }
  const top = new T.SphereGeometry(0.016, 5, 4); top.translate(0, 0.27 + 0.09 - Math.cos(1.25) * 0.09, 0); parts.push([top, '#fbf8ee']);
  return merge(parts);
}
const porcini = () => merge([[stem(0.075, 0.055, 0.16), '#e4d6b0'], [cap(0.14, 0.08, 0.17, 1.35), '#7a4a26'], [under(0.135, 0.155), '#d7c27a']]);
const parasol = () => { const g = cap(0.24, 0.07, 0.52, 1.45), parts = [[stem(0.03, 0.022, 0.52), '#eee6d2'], [g, '#e9dcc0'], [under(0.235, 0.505), '#f3ead8']];
  const knob = new T.SphereGeometry(0.05, 8, 5); knob.scale(1, 0.6, 1); knob.translate(0, 0.585, 0); parts.push([knob, '#8c6a46']);
  const ring = new T.TorusGeometry(0.035, 0.012, 5, 12); ring.rotateX(Math.PI / 2); ring.translate(0, 0.36, 0); parts.push([ring, '#f4efe2']);
  for (let i = 0; i < 18; i++) { const a = i * 2.1, rr = 0.07 + (i % 6) * 0.028, s = new T.SphereGeometry(0.012, 4, 3); s.scale(1.6, 0.4, 1); s.translate(Math.cos(a) * rr, 0.585 - rr * 0.3, Math.sin(a) * rr); parts.push([s, '#9a7650']); }   // brown scales
  return merge(parts); };
const little = () => merge([[stem(0.015, 0.012, 0.09), '#efe4cc'], [cap(0.04, 0.035, 0.09, 1.1), '#ffffff']]);

MU.kit = {merge, stem, cap, under};                      // for the one mushroom in lucid.js

let ready = false;
function place(geo, list, tint) {
  const im = new T.InstancedMesh(geo, new T.MeshStandardMaterial({vertexColors: true, roughness: 0.65}), list.length), d = new T.Object3D(), c = new T.Color();
  list.forEach(([x, z, s, col], i) => { d.position.set(x, height(x, z) - 0.01, z); d.rotation.set(R(-0.12, 0.12), rnd() * 6.283, R(-0.12, 0.12)); d.scale.setScalar(s); d.updateMatrix(); im.setMatrixAt(i, d.matrix);
    im.setColorAt(i, c.set(col || '#ffffff').offsetHSL(0, 0, R(-0.06, 0.04))); });
  im.castShadow = true; im.receiveShadow = true; edenScene.add(im);
  (MU.glow ||= []).push({m: im.material, c: tint, at: list.map(([x, z]) => [x, z])});   // nightglow.js lights them after dark
}
const free = (x, z) => onLand(x, z, 1.35) && !inGarden(x, z, 1.5) && clearOf(x, z) && Math.abs(x) < 58 && z > -62 && z < 36 && !(window.FOUNTAINS && FOUNTAINS.inRiver && FOUNTAINS.inRiver(x, z, 0.8)) && Math.hypot(x, z - 15) > 3 && Math.hypot(x, z - 7) > 6;   // not on the start, nor among Adam, Eve and God
function setup() {
  const fly = [], por = [], par = [], lit = [];
  const spots = (TREE_SPOTS || []).map(([x, z, s]) => [x, z, 1.2 + (s || 1) * 1.4]);
  for (let i = 0; i < 26; i++) spots.push([R(-50, 50), R(-55, 32), 0]);        // here and there in the open meadow
  for (const [cx, cz, rr] of spots) {
    const kind = rnd(), n = 1 + (rnd() * (kind < 0.45 ? 5 : 4) | 0), a0 = rnd() * 6.283;
    for (let i = 0; i < n; i++) {
      const a = a0 + R(-0.9, 0.9), d = rr + R(-0.4, 1.2), x = cx + Math.cos(a) * d, z = cz + Math.sin(a) * d;
      if (!free(x, z)) continue;
      if (kind < 0.45) fly.push([x, z, R(1.2, 2.6)]); else if (kind < 0.8) por.push([x, z, R(1.1, 2.2)]); else par.push([x, z, R(1.3, 2.6)]);   // larger than life, as Bosch would
    }
  }
  const rings = [];
  for (let k = 0; k < 4; k++) {                                                   // fairy rings: little caps in a circle
    let cx, cz, tries = 0; do { cx = R(-40, 40); cz = R(-45, 30); } while (!free(cx, cz) && ++tries < 40);
    const r = R(1.1, 2), n = 16 + (rnd() * 10 | 0), col = ['#efe0c4', '#c9a7d8', '#e8b36a', '#f2f0ea'][k % 4];
    for (let i = 0; i < n; i++) { const a = i / n * 6.283 + R(-0.08, 0.08), x = cx + Math.cos(a) * (r + R(-0.15, 0.15)), z = cz + Math.sin(a) * (r + R(-0.15, 0.15)); if (free(x, z)) lit.push([x, z, R(1.3, 2.4), col]); }
    rings.push([cx, cz]);
  }
  place(flyAgaric(), fly, '#ff5a3a'); place(porcini(), por, '#ffb060'); place(parasol(), par, '#9fffe0'); place(little(), lit, '#a6f2ff');
  for (const [x, z] of rings.slice(0, 2)) { const g = new T.Object3D(); g.position.set(x, height(x, z), z); edenScene.add(g); named.push({g, name: 'A fairy ring of mushrooms', r: 2.4}); }
  if (fly.length) { const [x, z] = fly[0], g = new T.Object3D(); g.position.set(x, height(x, z), z); edenScene.add(g); named.push({g, name: 'Fly agarics', r: 1.2}); }
  MU.count = fly.length + por.length + par.length + lit.length;
  if (Q.has('mushdebug')) console.log('MUSH ' + MU.count + ' fly ' + fly.slice(0, 3).map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ') + ' ring ' + rings.map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' '));
}
MU.tick = () => { if (ready || !window.KIND || !window.FOUNTAINS || !FOUNTAINS.inRiver) return; ready = true; setup(); };
})();
