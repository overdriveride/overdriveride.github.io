/* ---------- the goat tree, as in Morocco: an old argan with a leaning trunk, and goats that walk up it and out along the limbs to eat
   its fruit. Two wait below; when one comes down another goes up, one at a time. Their steps are those of beasts.js, only the ground
   under them is the bark: every goat has a route (from its place in the grass, up the trunk, out to the end of a limb) and its feet
   land on it. Uses the page's globals. ---------- */
(() => {
const AR = window.ARGAN = {at: [0, 0], goats: [], err: null}, AT = AR.at = [-14, 33];
CLEAR.push([AT[0], AT[1], 5.5]);
AR.mine = g => Math.hypot(g.position.x - AT[0], g.position.z - AT[1]) < 9;
let seed = 11; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, R = (a, b) => a + rnd() * (b - a), v3 = (...a) => new T.Vector3(...a);
const turn = (x, z) => [AT[0] - z, AT[1] + x];           // the tree is drawn with its trunk leaning along x, and stands a quarter turned: the trunk comes down toward the start
const RAMP = [[-4.7, 0, 1], [-3.7, 0.05, 0.75], [-2.7, 0.72, 0.5], [-1.4, 1.5, 0.2], [-0.2, 2.05, 0]];           // the leaning trunk (the line the hooves follow, on top of the bark)
const LIMBS = [[[1.1, 2.6, 0.6], [2.3, 3.2, 1.3], [3.5, 3.7, 1.7], [4.3, 3.85, 1.8]], [[0.7, 2.7, -1.1], [1.5, 3.4, -2.2], [2.2, 3.95, -3.2], [2.6, 4.1, -3.9]],
  [[-0.7, 2.75, -1.2], [-1.6, 3.5, -2.1], [-2.7, 4.05, -2.7], [-3.5, 4.2, -3]], [[0, 2.8, 1.3], [-0.4, 3.5, 2.4], [-0.9, 4, 3.4], [-1.2, 4.1, 4.1]]];
const REST = [[-6.2,0.4],[-5.6,2],[-3.4,3],[-4.6,-1.5],[-7.5,-0.2],[-3.9,4.2]];
const FACT = 'Goats climb the argan tree to eat its fruit. They chew off the flesh and spit out the hard nut, and inside the nut is the seed that gives argan oil. In Morocco you can really see this.';
const GOATLINES = ['It looks down at you, chewing. From up here you are the one on the ground.', 'It drops a nut near your foot. Someone could press oil from that.', 'It climbed for one fruit. Then it saw the next one.'];
let ready = false, told = false, busy = null, pause = 3, nuts = [], bleatIn = 5, line = 0;

/* ---- wood ---- */
function barkTex() { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#85786a'; x.fillRect(0, 0, 256, 256);
  for (let r = 0; r < 17; r++) for (let q = 0; q < 12; q++) { const a = q * 22 + (r % 2) * 11 + R(-3, 3), b = r * 16 + R(-2, 2), l = R(48, 66); x.fillStyle = `hsl(${R(26, 38)},${R(10, 18)}%,${l}%)`; x.beginPath(); x.ellipse(a, b, R(8, 11), R(6, 8), R(-0.3, 0.3), 0, 7); x.fill(); x.strokeStyle = 'rgba(48,38,28,.65)'; x.lineWidth = 2; x.stroke(); }     // plates, like a snake's skin
  const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.encoding = T.sRGBEncoding; return t; }
const P = [], N = [], UV = [], IX = [];
function limb(pts, r0, r1, sides = 10, knots = 0.12) {
  const curve = new T.CatmullRomCurve3(pts), len = curve.getLength(), n = Math.max(4, Math.round(len * 5)), f = curve.computeFrenetFrames(n, false), base = P.length / 3, ph = R(0, 9);
  for (let i = 0; i <= n; i++) { const u = i / n, c = curve.getPointAt(u), r = r0 + (r1 - r0) * Math.pow(u, 0.8);
    for (let j = 0; j <= sides; j++) { const a = j / sides * 6.2832, k = 1 + knots * (Math.sin(a * 3 + u * len * 1.6 + ph) + 0.6 * Math.sin(a * 2 - u * len * 3.1 + ph * 2)), d = f.normals[i].clone().multiplyScalar(Math.cos(a)).addScaledVector(f.binormals[i], Math.sin(a)); P.push(c.x + d.x * r * k, c.y + d.y * r * k, c.z + d.z * r * k); N.push(d.x, d.y, d.z); UV.push(j / sides * Math.max(1, Math.round(r * 7)), u * len * 0.9); } }
  for (let i = 0; i < n; i++) for (let j = 0; j < sides; j++) { const a = base + i * (sides + 1) + j, b = a + sides + 1; IX.push(a, a + 1, b, b, a + 1, b + 1); }
  return curve;
}
function leafTex() { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.lineCap = 'round';
  const leaf = (px, py, a, s) => { x.save(); x.translate(px, py); x.rotate(a); x.fillStyle = `hsl(${R(70, 96)},${R(26, 42)}%,${R(20, 40)}%)`; x.beginPath(); x.ellipse(s * 0.55, 0, s * 0.6, s * 0.2, 0, 0, 7); x.fill(); x.strokeStyle = 'rgba(190,200,140,.35)'; x.lineWidth = 1; x.beginPath(); x.moveTo(0, 0); x.lineTo(s, 0); x.stroke(); x.restore(); };
  for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283 + R(-0.2, 0.2), L = R(75, 112); x.strokeStyle = '#6d5b48'; x.lineWidth = 2.5; x.beginPath(); x.moveTo(128, 128); const ex = 128 + Math.cos(a) * L, ey = 128 + Math.sin(a) * L; x.lineTo(ex, ey); x.stroke(); for (let k = 0.12; k <= 1; k += 0.075) { const px = 128 + (ex - 128) * k, py = 128 + (ey - 128) * k; leaf(px, py, a + 0.8 + R(-0.4, 0.4), R(14, 23)); leaf(px, py, a - 0.8 + R(-0.4, 0.4), R(14, 23)); } }
  const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; return t; }

function grow() {
  const g = AR.tree = new T.Group(), H = (x, z) => height(...turn(x, z)), h0 = H(0, 0); g.position.set(AT[0], h0, AT[1]); g.rotation.y = -Math.PI / 2; const low = (x, z) => H(x, z) - h0;
  const under = (p, r) => v3(p[0], p[1] - r, p[2]);
  AR.routes = LIMBS.map(L => [...RAMP, ...L]);
  limb([v3(-4, low(-4, 0.8) - 0.55, 0.85), v3(-3.3, 0.02, 0.65), under(RAMP[2], 0.36), under(RAMP[3], 0.33), under(RAMP[4], 0.3), v3(0.35, 1.95, 0)], 0.46, 0.33, 14, 0.09);          // the trunk they climb
  limb([v3(0.9, low(0.9, -0.5) - 0.4, -0.6), v3(0.45, 0.7, -0.2), v3(0.35, 1.4, -0.3), v3(-0.05, 1.95, 0)], 0.44, 0.27, 12, 0.13);                                                    // two more, twisted together under the fork
  limb([v3(0.1, low(0.1, 0.9) - 0.4, 1), v3(0.35, 0.6, 0.45), v3(0.05, 1.3, 0.35), v3(0.1, 2, 0)], 0.36, 0.22, 10, 0.13);
  for (const [x, z] of [[1.9, -1.3], [2, 0.3], [0.5, 2.2]]) limb([v3(0.4 + x * 0.12, 0.35, z * 0.32), v3(x * 0.85, low(x, z) + 0.05, z * 0.9), v3(x * 1.2, low(x * 1.2, z * 1.2) - 0.25, z * 1.2)], 0.17, 0.05, 7);             // roots
  const twigs = [];
  for (const L of LIMBS) { const c = limb([v3(-0.15, 1.75, 0), ...L.map((p, i) => under(p, [0.17, 0.13, 0.1, 0.07][i])), v3(L[3][0] * 1.24, L[3][1] + 0.1, L[3][2] * 1.24)], 0.25, 0.05, 9, 0.08);
    for (let i = 0; i < 9; i++) { const p = c.getPointAt(R(0.25, 0.95)), a = R(0, 6.28), l = R(0.8, 1.5), q = v3(p.x + Math.cos(a) * l, p.y + R(-0.1, 0.5), p.z + Math.sin(a) * l); limb([p, v3((p.x + q.x) / 2, (p.y + q.y) / 2 - 0.08, (p.z + q.z) / 2), q], 0.045, 0.015, 5, 0); twigs.push(q); } }
  for (const [x, z, y] of [[0.8, 0.1, 4.8], [-1, 0.4, 4.7], [0.1, -1, 4.9], [1.9, -0.5, 4.4], [-2.2, 0.6, 4.3]]) { const c = limb([v3(0, 1.9, 0), v3(x * 0.4, 3.1, z * 0.4), v3(x, y - 0.6, z), v3(x * 1.3, y, z * 1.3)], 0.17, 0.03, 7); twigs.push(c.getPointAt(1), c.getPointAt(0.85)); }          // the crown's own limbs
  const wood = new T.BufferGeometry(); wood.setAttribute('position', new T.Float32BufferAttribute(P, 3)); wood.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); wood.setAttribute('uv', new T.Float32BufferAttribute(UV, 2)); wood.setIndex(IX); wood.computeVertexNormals();
  const w = new T.Mesh(wood, new T.MeshStandardMaterial({map: barkTex(), roughness: 0.95, side: T.DoubleSide})); w.castShadow = w.receiveShadow = true; g.add(w);
  /* leaves: a wide round crown, left open where the goats walk and stand */
  const walk = []; for (const r of AR.routes) { const c = new T.CatmullRomCurve3(r.map(p => v3(...p))); for (let i = 0; i <= 30; i++) walk.push(c.getPointAt(i / 30)); }
  const open = p => walk.some(q => { const d = Math.hypot(p.x - q.x, p.z - q.z), y = p.y - q.y; return y > -0.25 && y < 2 && d < 1.05; }), spots = [];
  for (const q of twigs) if (!open(q)) spots.push(q);
  for (let i = 0; i < 6000 && spots.length < 300; i++) { const a = R(0, 6.283), el = Math.asin(R(-0.25, 1)), k = R(0.72, 1), p = v3(Math.cos(a) * Math.cos(el) * 3.75 * k, 2.95 + Math.sin(el) * 2 * k, Math.sin(a) * Math.cos(el) * 3.75 * k); if (p.x < -3 && p.y < 3) continue; if (!open(p)) spots.push(p); }
  const sprigs = []; for (const L of LIMBS) for (let i = 0; i < 9; i++) { const e = L[3], a = R(0, 6.28), q = R(0.03, 0.36); sprigs.push(v3(e[0] * 1.24 + Math.cos(a) * q, e[1] + R(-0.25, 0.4), e[2] * 1.24 + Math.sin(a) * q)); } const big = spots.length; spots.push(...sprigs);      // the last leaves, where the goats eat
  const Q1 = [], Qn = [], Qu = []; for (let k = 0; k < 3; k++) { const pl = new T.PlaneGeometry(1.15, 1.15); pl.rotateX(-0.9 + k * 0.35); pl.rotateY(k * 2.1); const q = pl.toNonIndexed(); Q1.push(...q.attributes.position.array); Qu.push(...q.attributes.uv.array); for (let i = 0; i < 6; i++) Qn.push(0, 1, 0); }
  const lg = new T.BufferGeometry(); lg.setAttribute('position', new T.Float32BufferAttribute(Q1, 3)); lg.setAttribute('normal', new T.Float32BufferAttribute(Qn, 3)); lg.setAttribute('uv', new T.Float32BufferAttribute(Qu, 2));
  const leaves = new T.InstancedMesh(lg, new T.MeshLambertMaterial({map: leafTex(), alphaTest: 0.4, side: T.DoubleSide}), spots.length), d = new T.Object3D(), col = new T.Color();
  spots.forEach((p, i) => { d.position.copy(p); d.rotation.set(R(-0.5, 0.5), R(0, 6.28), R(-0.5, 0.5)); d.scale.setScalar(i < big ? R(0.75, 1.15) : R(0.32, 0.5)); d.updateMatrix(); leaves.setMatrixAt(i, d.matrix); leaves.setColorAt(i, col.setHSL(R(0.2, 0.26), 0.25, 0.62 + 0.3 * (p.y - 2.5) / 3.4 + R(-0.06, 0.06))); }); leaves.castShadow = true; leaves.frustumCulled = false; g.add(leaves);
  /* the fruit: green to gold, thickest where the limbs end; and the nuts already dropped */
  const F = []; for (let i = 0; i < 150; i++) { const p = spots[Math.floor(rnd() * big)].clone(); p.x += R(-0.45, 0.45); p.y -= R(0.05, 0.4); p.z += R(-0.45, 0.45); F.push([p, 1]); } for (const q of sprigs) F.push([v3(q.x + R(-0.1, 0.1), q.y - R(0.03, 0.12), q.z + R(-0.1, 0.1)), 1]);
  for (let i = 0; i < 46; i++) { const a = R(0, 6.28), q = R(1.2, 5), x = Math.cos(a) * q, z = Math.sin(a) * q; F.push([v3(x, low(x, z) + 0.035, z), 0]); }
  const fg = new T.SphereGeometry(0.062, 9, 7); fg.scale(0.85, 1.2, 0.85); const fruit = new T.InstancedMesh(fg, new T.MeshStandardMaterial({roughness: 0.4}), F.length);
  F.forEach(([p, up], i) => { d.position.copy(p); d.rotation.set(up ? R(-0.3, 0.3) : 1.5, R(0, 6), 0); d.scale.setScalar(up ? R(0.8, 1.25) : R(0.55, 0.95)); d.updateMatrix(); fruit.setMatrixAt(i, d.matrix); fruit.setColorAt(i, up ? col.setHSL(R(0.12, 0.2), 0.8, R(0.42, 0.55)) : col.setHSL(0.075, 0.45, R(0.22, 0.34))); }); fruit.frustumCulled = false; g.add(fruit);
  const ng = new T.SphereGeometry(0.045, 8, 6); ng.scale(0.8, 1.2, 0.8); for (let i = 0; i < 4; i++) { const m = new T.Mesh(ng, new T.MeshStandardMaterial({color: '#7a4c24', roughness: 0.6})); m.visible = false; edenScene.add(m); nuts.push({m, v: 0, life: 0}); }
  edenScene.add(g); named.push({g, name: 'The argan tree  ·  E to look at it', r: 2.6, use: () => say('The argan tree', FACT, 11000)});
}

/* ---- the goats ---- */
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
function route(h) {                                         // sampled every 8 cm: x, y, z of the line under the hooves, in the world
  const r = REST[h.rest], at = (x, y, z) => { const q = turn(x, z); return v3(q[0], y, q[1]); }, pts = [at(r[0], 0, r[1]), ...AR.routes[h.limb].map(p => at(...p))], c = new T.CatmullRomCurve3(pts, false, 'centripetal'), n = Math.ceil(c.getLength() / 0.08), y0 = height(...AT);
  h.path = []; for (let i = 0; i <= n; i++) { const p = c.getPointAt(i / n), gy = height(p.x, p.z), y = y0 + p.y; h.path.push([p.x, Math.max(gy, p.y > 0.03 ? y : gy), p.z]); } h.end = n - 5;
}
function ground(h, x, z) { const L = h.path, c = Math.round(h.s); let b = 1e9, y = 0; for (let i = Math.max(0, c - 17); i <= Math.min(L.length - 1, c + 17); i++) { const d = (L[i][0] - x) ** 2 + (L[i][2] - z) ** 2; if (d < b) { b = d; y = L[i][1]; } } return y; }
function place(h) { const L = h.path, i = Math.min(L.length - 2, Math.floor(h.s)), k = h.s - i; h.it.x = L[i][0] + (L[i + 1][0] - L[i][0]) * k; h.it.z = L[i][2] + (L[i + 1][2] - L[i][2]) * k; }
const along = (h, dir) => { const L = h.path, i = Math.round(h.s), a = L[Math.max(0, i - 5)], b = L[Math.min(L.length - 1, i + 5)]; return Math.atan2((b[0] - a[0]) * dir, (b[2] - a[2]) * dir); };
function goats() {
  const list = []; edenScene.traverse(o => { if (o.isSkinnedMesh) { let g = o; while (g.parent && g.parent !== edenScene) g = g.parent; if (AR.mine(g) && (KIND.ibexwalk || []).includes(g) && !list.includes(g)) list.push(g); } });
  list.forEach((g, i) => { const it = BEASTS.make(g, BEASTS.GOATLIKE({tilt: 0.75, girth: 0.4})); if (!it) return; const h = {it, g, rest: i, limb: i < 4 ? i : -1, up: i < 4, s: 0, act: 'eat', t: R(0, 6), len: 14}; if (h.limb < 0) h.limb = 0; route(h); it.ground = (x, z) => ground(h, x, z); for (const l of it.legs) l.home.x *= 0.55;
    if (h.up) h.s = h.end; place(h); it.yaw = h.up ? along(h, 1) : R(0, 6); for (const l of it.legs) { l.plant.set(it.x + (l.home.x * Math.cos(it.yaw) + l.home.z * Math.sin(it.yaw)), 0, it.z + (-l.home.x * Math.sin(it.yaw) + l.home.z * Math.cos(it.yaw))); l.foot.copy(l.plant); }
    let n = named.find(q => q.g === g); if (!n) named.push(n = {g}); n.name = 'A goat in the argan tree'; n.r = 1.2; n.use = () => { bleat(1); say('The goat', h.up ? GOATLINES[line++ % GOATLINES.length] : 'It is waiting its turn. The branch it wants is taken.', 4500); }; AR.goats.push(h); });
}
function bleat(k) { if (!AC) return; const t = AC.currentTime, d = out(0.22 * k), f = R(300, 430); if (window.WILD && WILD.say('goat', d)) return; voice(t, 0.75, [f, [f * 1.12, 0.15], [f * 0.96, 0.7], [f * 0.8, 1]], [13, 38], 0.5, d); }
function one(h, dt) {
  const it = h.it; h.t += dt; let want = 0, face = null;
  if (h.act === 'climb' || h.act === 'down') { const dir = h.act === 'climb' ? 1 : -1, yaw = along(h, dir), off = Math.abs(wrap(yaw - it.yaw)), goal = dir > 0 ? h.end : 2, left = (goal - h.s) * dir * 0.08; face = yaw; if (left < 0.05) { h.up = dir > 0; h.act = 'eat'; h.t = 0; busy = null; pause = R(4, 9); } else want = off > 0.7 ? 0 : Math.min(dir > 0 ? 0.75 : 0.62, 0.15 + left); it.to.head = dir > 0 ? 0.05 : 0.3; it.to.look = 0; }
  else { const c = h.t % h.len, up = h.up; it.to.head = up ? (c < 6 ? -0.12 + Math.sin(h.t * 5.5) * 0.05 : c < 8.5 ? 0.12 : 0.42 + Math.sin(h.t * 5) * 0.05) : c < 9 ? 0.98 + Math.sin(h.t * 4) * 0.04 : -0.1; it.to.look = up ? Math.sin(h.t * 0.45 + h.rest) * (c < 6 ? 0.5 : 0.25) : c < 9 ? Math.sin(h.t * 0.5) * 0.2 : Math.sin(h.t * 0.3) * 0.5;       // reaches for a fruit, chews, looks down
    if (up && c < dt && Math.random() < 0.8) drop(h); }
  it.v += (want - it.v) * Math.min(1, dt * 3); if (it.v < 0.02 && !want) it.v = 0; const dir = h.act === 'down' ? -1 : 1; h.s = Math.max(0, Math.min(h.path.length - 2, h.s + dir * it.v * dt / 0.08)); place(h);
  let w = 0; if (face !== null) { const d = wrap(face - it.yaw); w = Math.max(-1.3, Math.min(1.3, d * 3)); if (Math.abs(d) < 0.02) w = 0; } it.wv += (w - it.wv) * Math.min(1, dt * 6); it.yaw = wrap(it.yaw + it.wv * dt); BEASTS.pose(it, dt);
}
function drop(h) { const n = nuts.find(q => q.life <= 0); if (!n) return; const y = h.it.yaw; n.m.position.set(h.it.x + Math.sin(y) * 0.75, ground(h, h.it.x, h.it.z) + 0.75, h.it.z + Math.cos(y) * 0.75); n.v = 0; n.life = 9; n.m.visible = true; }
AR.step = dt => {
  if (!busy) { pause -= dt; if (pause < 0) { const up = AR.goats.filter(h => h.up), down = AR.goats.filter(h => !h.up && h.t > 5); if (up.length >= 4) { busy = up[Math.floor(Math.random() * up.length)]; busy.act = 'down'; } else if (down.length) { busy = down.sort((a, b) => b.t - a.t)[0]; busy.limb = [0, 1, 2, 3].find(i => !up.some(h => h.limb === i)); route(busy); busy.s = 0; busy.act = 'climb'; } else pause = 2; if (busy) busy.t = 0; } }
  for (const h of AR.goats) one(h, dt);
  for (const n of nuts) if (n.life > 0) { n.life -= dt; const p = n.m.position, f = height(p.x, p.z) + 0.04; n.v -= 9.8 * dt; p.y += n.v * dt; if (p.y < f) { p.y = f; n.v = n.v < -1 ? -n.v * 0.3 : 0; } if (n.life <= 0) n.m.visible = false; }
};
AR.tick = dt => {
  if (AR.err || !worldReady) return;
  try { if (!ready) { if (!window.BEASTS || !BEASTS.herd || !BEASTS.herd.length || !window.KIND || !BEASTS.make) return; ready = true; grow(); goats(); }
    const d = Math.hypot(me.x - AT[0], me.z - AT[1]), on = !HELL.in && d < 110; for (const h of AR.goats) h.g.visible = on; if (!on || d > 75) return; AR.step(dt);
    if (d < 11 && !told && !HELL.in) { told = true; say('The argan tree', FACT, 11000); } if (d < 30 && (bleatIn -= dt) < 0) { bleatIn = R(7, 20); bleat(Math.max(0.15, 1 - d / 30)); }
  } catch (e) { AR.err = String(e && e.stack || e); }
};
})();
