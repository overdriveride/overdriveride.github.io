/* ---------- the pasture behind the place where you wake: cows, sheep and pigs (they walk in beasts.js), and what the cows leave behind.
   A few seconds after a pat has fallen, a violet mushroom with eyes pushes up out of it (lucid.js). It grows nowhere else. ---------- */
(() => {
const PA = window.PASTURE = {pats: [], fell: 0, err: null}, MAX = 5, WAIT = 4;
let mat = null, geo = null, blob = null, last = 30, clock = 0; const drops = [];
const bump = (x, y, z) => Math.sin(x * 31 + z * 17) * 0.5 + Math.sin(z * 43 - y * 60 + x * 11) * 0.3 + Math.sin(x * 71 + y * 90) * 0.2;
function kit() {                                            // three soft folds, one on the other, and a last curl
  const parts = [[0.3, 0.055, 0.03, 0, 0], [0.225, 0.05, 0.075, 0.025, 0.01], [0.145, 0.045, 0.12, -0.015, 0.02], [0.065, 0.035, 0.158, 0.01, -0.005]].map(([r, h, y, dx, dz], i) => {
    const g = new T.SphereGeometry(1, 26, 10), p = g.attributes.position; for (let k = 0; k < p.count; k++) { const x = p.getX(k), Y = p.getY(k), z = p.getZ(k), a = Math.atan2(z, x), w = 1 + 0.09 * Math.sin(a * 3 + i * 2) + 0.05 * Math.sin(a * 7 + i) + 0.04 * bump(x, Y, z); p.setXYZ(k, x * r * w + dx, Y * h * (1 + 0.12 * Math.sin(a * 5 + i)) + y, z * r * w * 0.92 + dz); } g.computeVertexNormals(); return [g, ['#1c0f05', '#231407', '#2a190a', '#231407'][i]]; });
  geo = MUSHROOMS.kit.merge(parts); mat = new T.MeshStandardMaterial({vertexColors: true, roughness: 0.42}); blob = new T.SphereGeometry(0.055, 8, 6);
}
function meadow() {                                         // tall grass, daisies, buttercups and clover
  const K = MUSHROOMS.kit, tone = (g, c) => [g, c], D = new T.Object3D(), blade = i => { const g = new T.ConeGeometry(0.018, 0.34 + (i % 3) * 0.09, 3, 1); g.translate(0, 0.16, 0); g.rotateX(0.22 + (i % 2) * 0.16); g.rotateY(i * 1.26); return tone(g, ['#6f8f3a', '#7f9f45', '#5f8034'][i % 3]); };
  const flower = (petal, eye, n, r) => { const P = [tone(new T.CylinderGeometry(0.007, 0.009, 0.3, 4).translate(0, 0.15, 0), '#5f8034')]; for (let i = 0; i < n; i++) { const g = new T.SphereGeometry(1, 6, 4); g.scale(r, 0.008, r * 0.42); g.translate(r * 1.15, 0.305, 0); g.rotateY(i / n * 6.283); P.push(tone(g, petal)); } const e = new T.SphereGeometry(r * 0.52, 7, 5); e.scale(1, 0.6, 1); e.translate(0, 0.312, 0); P.push(tone(e, eye)); return K.merge(P); };
  const M = new T.MeshStandardMaterial({vertexColors: true, roughness: 0.9, side: T.DoubleSide}), sets = [[K.merge([0, 1, 2, 3, 4, 5, 6].map(blade)), 620], [flower('#fdfbf2', '#f2c230', 9, 0.05), 420], [flower('#f7cf2e', '#e0a818', 5, 0.04), 260], [flower('#d98ac0', '#b05a98', 7, 0.035), 220]];
  let seed = 11; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647; PA.meadow = new T.Group();
  for (const [g, n] of sets) { const im = new T.InstancedMesh(g, M, n); let c = 0; for (let i = 0; i < n * 6 && c < n; i++) { const x = -48 + rnd() * 92, z = 36 + rnd() * 30, q = Math.sin(x * 0.31 + n) + Math.sin(z * 0.43 + x * 0.12 + n * 2); if (q < rnd() * 1.6 - 0.5 || (x > 6 && x < 24 && z > 36 && z < 54) || inGarden(x, z, 1)) continue;      // in drifts, not evenly
      D.position.set(x, height(x, z) - 0.02, z); D.rotation.set(0, rnd() * 6.28, 0); D.scale.setScalar(0.7 + rnd() * 0.7); D.updateMatrix(); im.setMatrixAt(c++, D.matrix); } im.count = c; im.frustumCulled = false; im.receiveShadow = true; PA.meadow.add(im); }
  edenScene.add(PA.meadow);
}
const loud = (x, z, far) => { const d = Math.hypot(x - me.x, z - me.z); return HELL.in || d > far || !audio() ? null : out(0.6 * (1 - d / far) ** 1.5); };
PA.drop = (x, y, z) => { if (!geo) kit(); const m = new T.Mesh(blob, mat.clone()); m.material.vertexColors = false; m.material.color.set('#4b3218'); m.position.set(x + (Math.random() - 0.5) * 0.07, y, z + (Math.random() - 0.5) * 0.07); m.scale.set(1, 1.7, 1).multiplyScalar(0.8 + Math.random() * 0.7); edenScene.add(m); drops.push({m, v: 0}); };
PA.pat = (x, z) => {                                        // a new one where the first drop lands
  if (!geo) kit(); const g = new T.Mesh(geo, mat); g.castShadow = g.receiveShadow = true; g.position.set(x, height(x, z) - 0.012, z); g.rotation.y = Math.random() * 6.28; g.scale.setScalar(0.02); edenScene.add(g);
  const p = {g, x, z, t: 0, k: 0.02, to: 0.35, gone: false, sh: null}; PA.pats.push(p); PA.fell++; last = 0;
  while (PA.pats.filter(q => !q.gone).length > MAX) { const q = PA.pats.find(q => !q.gone && !(q.sh && q.sh.grown > 0.5 && Math.hypot(q.x - me.x, q.z - me.z) < 6)) || PA.pats.find(q => !q.gone); q.gone = true; if (q.sh) LUCID.wither(q.sh); }
  return p;
};
PA.eaten = sh => { const p = PA.pats.find(q => q.sh === sh); if (p) { p.sh = null; p.spent = true; } };        // one pat, one mushroom
PA.tick = dt => {
  if (!worldReady || !window.BEASTS || !window.LUCID || !MUSHROOMS.kit) return; clock += dt; last += dt; if (!PA.meadow) { try { meadow(); } catch (e) { PA.err = e.stack; PA.meadow = new T.Group(); } } PA.meadow.visible = !HELL.in && me.z > -25 && Math.abs(me.x) < 95;
  for (let i = drops.length - 1; i >= 0; i--) { const d = drops[i]; d.v += 9.8 * dt; d.m.position.y -= d.v * dt; const x = d.m.position.x, z = d.m.position.z; if (d.m.position.y > height(x, z) + 0.05) continue;
    edenScene.remove(d.m); d.m.material.dispose(); drops.splice(i, 1); const near = PA.pats.find(p => !p.gone && p.t < 6 && Math.hypot(p.x - x, p.z - z) < 0.6) || PA.pat(x, z); near.to = Math.min(1.12, near.to + 0.16); near.sq = 1;
    const o = loud(x, z, 26); if (o) { const t = AC.currentTime; voice(t, 0.13, [150 + Math.random() * 60, [62, 1]], [4, 9], 0.6, o); hiss(t, 0.16, 420, 0.8, 0.7, o); } }
  for (let i = PA.pats.length - 1; i >= 0; i--) { const p = PA.pats[i]; p.t += dt; p.sq = Math.max(0, (p.sq || 0) - dt * 3.5); if (p.gone) p.to = 0; p.k += (p.to - p.k) * Math.min(1, dt * (p.gone ? 0.8 : 7));
    p.g.scale.set(p.k * (1 + p.sq * 0.16), p.k * (1 - p.sq * 0.3), p.k * (1 + p.sq * 0.16)); if (p.gone && p.k < 0.03) { edenScene.remove(p.g); PA.pats.splice(i, 1); continue; }
    if (!p.sh && !p.spent && !p.gone && p.t > WAIT) p.sh = LUCID.sprout(p.x, p.z, height(p.x, p.z) + 0.14 * p.to); if (p.spent && p.t > 90) p.gone = true; }
  // someone is watching: it will not be long
  if (last > 25 && !HELL.in && !BEASTS.hold) { const cows = BEASTS.herd.filter(h => h.kind === 'cow' && !h.ridden && Math.hypot(h.it.x - me.x, h.it.z - me.z) < 24 && h.it.p.lie < 0.05); if (cows.length && !PA.pats.some(p => p.sh && Math.hypot(p.x - me.x, p.z - me.z) < 30)) { last = 0; BEASTS.act(cows[Math.random() * cows.length | 0], 'dung'); } }
};
})();
