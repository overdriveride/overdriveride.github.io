/* ---------- the hand that holds a tree: a great cracked hand of stone reaching out of the ground, a blossoming tree rooted in its palm.
   It stands in the clearing behind the place where you arrive, so you find it when you turn round. Bare thorn trees keep a ring about
   it, its petals never stop falling, and after dark something in the hole of the wrist opens its eyes. Placed by CAST in index.html. ---------- */
(() => {
const HD = window.HAND = {};
const NAME = 'The hand that holds a tree';
const LINES = ['The hand that shaped Adam from the earth, perhaps. Or one that is still trying to climb out of it.',
  'The tree has never dropped a leaf, only petals. The hand has never closed.',
  'Put your ear to the stone. Something inside is counting, very slowly, on five fingers.'];
let ready = false, n = null, petals = null, eyes = null, H = 13, said = 0, burst = 0;
const rnd = Math.random, R = (a, b) => a + rnd() * (b - a);

function thornTree(h) {                                     // a bare forked trunk, merged into one mesh with the others
  const g = new T.Group(), mat = HD.bark ||= new T.MeshStandardMaterial({color: '#4a4038', roughness: 1});
  const grow = (from, dir, len, r, d) => {
    const to = from.clone().addScaledVector(dir, len), m = new T.Mesh(new T.CylinderGeometry(r * 0.6, r, len, 5), mat);
    m.position.copy(from).lerp(to, 0.5); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), dir); g.add(m);
    if (d > 0) for (let i = 0; i < 2 + (rnd() < 0.4); i++) grow(to, dir.clone().add(new T.Vector3(R(-0.7, 0.7), R(0, 0.5), R(-0.7, 0.7))).normalize(), len * R(0.55, 0.8), r * 0.58, d - 1);
  };
  grow(new T.Vector3(), new T.Vector3(R(-0.15, 0.15), 1, R(-0.15, 0.15)).normalize(), h * 0.4, h * 0.035, 3);
  return g;
}
function setup() {
  const p = n.g.position, wood = new T.Group(); wood.position.copy(p);
  for (let i = 0; i < 11; i++) {
    const a = i / 11 * Math.PI * 2 + R(-0.2, 0.2), r = R(8.5, 12); const x = Math.cos(a) * r, z = Math.sin(a) * r;
    if (z < -7 && Math.abs(x) < 6) continue;                // the way in stays open, toward Adam and Eve
    if (!onLand(p.x + x, p.z + z)) continue;
    const t = thornTree(R(1.8, 3.6)); t.position.set(x, height(p.x + x, p.z + z) - p.y - 0.05, z); wood.add(t);
  }
  edenScene.add(wood); if (window.PERF && PERF.merge) PERF.merge(wood);
  wood.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
  const N = window.MOBILE ? 60 : 130, pos = new Float32Array(N * 3); HD.fall = [];
  for (let i = 0; i < N; i++) { const f = {a: R(0, 6.28), r: Math.sqrt(rnd()) * H * 0.42, y: rnd() * H * 0.85, v: R(0.35, 0.8), w: R(0.5, 1.6), ph: R(0, 6)}; HD.fall.push(f); }
  const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.beginPath(); x.ellipse(16, 16, 13, 7, 0.6, 0, 7); x.fill();
  const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.boundingSphere = new T.Sphere(new T.Vector3(0, H / 2, 0), H);
  petals = new T.Points(geo, new T.PointsMaterial({map: new T.CanvasTexture(c), color: '#e79ab0', size: 0.16, transparent: true, alphaTest: 0.4, depthWrite: false}));
  petals.position.copy(p); edenScene.add(petals);
  if (HD.hole) {                                            // two eyes in the owl hole of the wrist
    eyes = new T.Group(); const m = new T.MeshBasicMaterial({color: '#ffd35a', transparent: true, opacity: 0});
    for (const s of [-1, 1]) { const e = new T.Mesh(new T.SphereGeometry(0.06, 10, 8), m); e.position.x = s * 0.09; eyes.add(e); }
    eyes.userData.m = m; eyes.position.set(...HD.hole); n.g.add(eyes);
  }
  n.r = 5.5;
  n.use = () => { say(NAME, LINES[said++ % LINES.length], 5500); burst = 3; };
}
HD.tick = (dt, t) => {
  if (!ready) { if (!worldReady) return; ready = true; n = named.find(k => k.name === NAME); if (n) setup(); }
  if (!n || HELL.in) return;
  const p = n.g.position, dx = me.x - p.x, dz = me.z - p.z, d = Math.hypot(dx, dz);
  if (d > 90) { petals.visible = false; return; }
  petals.visible = true;
  if (d < HD.wall && d > 0.01) { me.x = p.x + dx / d * HD.wall; me.z = p.z + dz / d * HD.wall; }     // the stone is solid
  burst = Math.max(0, burst - dt); const a = petals.geometry.attributes.position, q = burst > 0 ? 2.2 : 1;
  HD.fall.forEach((f, i) => {
    f.y -= f.v * dt * q; if (f.y < 0.03) { f.y = H * R(0.6, 0.85); f.r = Math.sqrt(rnd()) * H * 0.34; f.a = R(0, 6.28); }
    f.a += dt * 0.08 * q; const s = Math.sin(t * f.w + f.ph) * 0.35;
    a.setXYZ(i, Math.cos(f.a) * f.r + s, f.y, Math.sin(f.a) * f.r + s * 0.6);
  });
  a.needsUpdate = true;
  if (eyes) { const dark = window.DAYNIGHT ? Math.max(DAYNIGHT.night, DAYNIGHT.dark * 0.9) : 0, k = smooth(0.35, 0.7, dark);
    eyes.userData.m.opacity = k; eyes.visible = k > 0.01; const b = (t * 0.23) % 1; eyes.scale.y = b > 0.97 ? 0.1 : 1; }
};
HD.wall = 3.2;
HD.hole = [-0.4, 3.62, 1.5];                                // the owl hole, measured on the model
})();
