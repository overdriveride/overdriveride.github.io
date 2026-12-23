/* ---------- the mangrove, past the French garden on the left: brown water winding between mud banks, red mangroves standing on their arched
   roots, breathing roots like nails in the mud, small red crabs, and a plank walk into the middle of it. Alligators live here: they bask,
   walk down on straight legs, and float with only their eyes and backs showing. The ground is MANGUE in the main script; the steps are those
   of beasts.js. Uses the page's globals. Test: ?mangue stands you at the start of the planks ---------- */
(() => {
const MG = window.MANGROVE = {err: null, gators: []}, M = MANGUE, V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), TAU = Math.PI * 2;
let sd = 97; const rnd = () => (sd = sd * 16807 % 2147483647) / 2147483647, R = (a, b) => a + rnd() * (b - a), clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const depth = (x, z) => WATER_Y - height(x, z), away = (x, z) => Math.hypot(x - M.x, z - M.z), dummy = new T.Object3D();
if (Q.has('mangue')) { const [a, b] = M.WALK; me.x = a[0] + 2; me.z = a[1]; me.yaw = Math.atan2(a[0] - b[0], a[1] - b[1]); }

/* ---- one mangrove: a trunk held up by arched roots, crooked limbs, leaves in thick bunches ---- */
function tube(P, r0, r1, N, K, out) { const cv = new T.CatmullRomCurve3(P), f = cv.computeFrenetFrames(N), p = V(); const at = out.p.length / 3;
  for (let i = 0; i <= N; i++) { cv.getPoint(i / N, p); const r = r0 + (r1 - r0) * i / N; for (let k = 0; k <= K; k++) { const a = k / K * TAU, c = Math.cos(a), s = Math.sin(a), n = f.normals[i], b = f.binormals[i], x = n.x * c + b.x * s, y = n.y * c + b.y * s, z = n.z * c + b.z * s; out.p.push(p.x + x * r, p.y + y * r, p.z + z * r); out.n.push(x, y, z); const g = 0.75 + 0.25 * Math.sin(i * 2.3 + k * 4.1), w = clamp((p.y - 0.15) / 0.9, 0, 1); out.c.push((0.3 + 0.2 * w) * g, (0.25 + 0.15 * w) * g, (0.2 + 0.12 * w) * g);
      if (i < N && k < K) { const q = at + i * (K + 1) + k; out.i.push(q, q + K + 1, q + 1, q + 1, q + K + 1, q + K + 2); } } } }
const geo = o => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(o.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(o.n, 3)); if (o.c) g.setAttribute('color', new T.Float32BufferAttribute(o.c, 3)); if (o.u) g.setAttribute('uv', new T.Float32BufferAttribute(o.u, 2)); g.setIndex(o.i); return g; };
function tree(H, roots) {
  const w = {p: [], n: [], c: [], i: []}, l = {p: [], n: [], u: [], c: [], i: []}, y0 = R(1.1, 1.5), lean = V(R(-0.5, 0.5), 0, R(-0.5, 0.5)), top = V(lean.x, H * 0.62, lean.z), tips = [];
  tube([V(0, y0 - 0.35, 0), V(lean.x * 0.2, H * 0.4, lean.z * 0.1), top], 0.17, 0.1, 5, 6, w);
  for (let i = 0; i < roots; i++) { const a = i / roots * TAU + R(-0.25, 0.25), d = R(1, 2.1), h = y0 + R(-0.4, 0.5), c = Math.cos(a), s = Math.sin(a), k = lean.x * 0.12; tube([V(k, h, 0), V(c * d * 0.45, h * 0.95, s * d * 0.45), V(c * d * 0.85, h * 0.45, s * d * 0.85), V(c * d, -0.9, s * d)], 0.07, 0.045, 6, 5, w);
    if (rnd() < 0.55) { const b = a + R(0.25, 0.5), e = d * R(0.95, 1.25); tube([V(c * d * 0.6, h * 0.8, s * d * 0.6), V(Math.cos(b) * e * 0.85, h * 0.45, Math.sin(b) * e * 0.85), V(Math.cos(b) * e, -0.9, Math.sin(b) * e)], 0.045, 0.03, 4, 4, w); } }
  for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + R(-0.4, 0.4), d = R(0.9, 2), t = R(0.35, 1), from = V(lean.x * t, H * (0.3 + 0.32 * t), lean.z * t), to = V(lean.x + Math.cos(a) * d, H * R(0.62, 0.95), lean.z + Math.sin(a) * d); tube([from, from.clone().lerp(to, 0.5).add(V(0, R(-0.15, 0.2), 0)), to], 0.06, 0.025, 4, 4, w); tips.push(to); }
  tips.push(top.clone().add(V(0, H * 0.28, 0)));
  for (const q of tips) for (let k = 0; k < 9; k++) { const c = V(q.x + R(-0.75, 0.75), q.y + R(-0.35, 0.45), q.z + R(-0.75, 0.75)), s = R(0.55, 0.85), u = V(R(-1, 1), R(-0.35, 0.35), R(-1, 1)).normalize(), v = V(R(-1, 1), R(0.2, 1), R(-1, 1)).cross(u).normalize(), at = l.p.length / 3, n = c.clone().sub(V(lean.x, H * 0.6, lean.z)).normalize(), lit = clamp(0.62 + (c.y - H * 0.6) * 0.22, 0.45, 1.1);
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { l.p.push(c.x + (u.x * a + v.x * b) * s, c.y + (u.y * a + v.y * b) * s, c.z + (u.z * a + v.z * b) * s); l.n.push(n.x, n.y + 0.4, n.z); l.u.push((a + 1) / 2, (b + 1) / 2); l.c.push(lit, lit, lit); } l.i.push(at, at + 1, at + 2, at, at + 2, at + 3); }
  return [geo(w), geo(l)];
}
function leafTexture() { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');       // thick, glossy, oval leaves set in rosettes
  for (let i = 0; i < 62; i++) { const px = 128 + (rnd() - 0.5) * 190, py = 128 + (rnd() - 0.5) * 190; if (Math.hypot(px - 128, py - 128) > 108) continue; const L = 17 + rnd() * 11, a = rnd() * TAU, h = 88 + rnd() * 26, g = 24 + rnd() * 20; x.save(); x.translate(px, py); x.rotate(a); const gr = x.createLinearGradient(0, -8, 0, 8); gr.addColorStop(0, `hsl(${h},46%,${g + 13}%)`); gr.addColorStop(1, `hsl(${h},50%,${g}%)`); x.fillStyle = gr; x.beginPath(); x.ellipse(0, 0, L, L * 0.42, 0, 0, TAU); x.fill(); x.strokeStyle = `hsla(${h - 20},45%,62%,.65)`; x.lineWidth = 1.3; x.beginPath(); x.moveTo(-L, 0); x.lineTo(L, 0); x.stroke(); x.restore(); }
  const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; return t; }
const scatter = (g, m, list, set, shade = true) => { if (!list.length) return null; const o = new T.InstancedMesh(g, m, list.length); list.forEach((e, i) => { dummy.position.set(0, 0, 0); dummy.rotation.set(0, 0, 0); dummy.scale.setScalar(1); set(e, i, o); dummy.updateMatrix(); o.setMatrixAt(i, dummy.matrix); }); o.castShadow = shade; o.receiveShadow = true; o.frustumCulled = false; edenScene.add(o); return o; };

let mats = [], crabs = null, CR = [], pools = [], parts = [];
function plant() {
  const thin = QUALITY.thin ?? 1, spots = MG.trees = [], wood = new T.MeshStandardMaterial({vertexColors: true, roughness: 0.92}), leaf = new T.MeshStandardMaterial({map: leafTexture(), vertexColors: true, alphaTest: 0.45, side: T.DoubleSide, roughness: 0.55});
  leaf.onBeforeCompile = s => { s.uniforms.t = leaf.userData.t = {value: 0}; s.vertexShader = 'uniform float t;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nfloat ph=instanceMatrix[3].x+instanceMatrix[3].z;transformed.x+=sin(t*1.1+ph+position.y*1.7)*.035;transformed.z+=cos(t*.9+ph+position.x*2.1)*.03;'); }; mats.push(leaf);
  for (let i = 0; i < 2600 && spots.length < 44; i++) { const a = rnd() * TAU, d = M.r * Math.sqrt(R(0.04, 1.32)), x = M.x + Math.cos(a) * d, z = M.z + Math.sin(a) * d, q = depth(x, z); if (q > 0.62 || q < -0.5 || segDist(x, z, M.WALK) < 2 || M.BASK.some(b => Math.hypot(b[0] - x, b[1] - z) < 3) || spots.some(s => Math.hypot(s[0] - x, s[1] - z) < 2.5)) continue; spots.push([x, z, R(0.85, 1.25), rnd() * TAU, i % 3]); }
  [[4.6, 9], [5.6, 11], [3.6, 8]].forEach(([h, n], v) => { const [w, l] = tree(h, n), list = spots.filter(s => s[4] === v), put = ([x, z, s, r]) => { dummy.position.set(x, Math.max(height(x, z), WATER_Y - 0.55), z); dummy.rotation.y = r; dummy.scale.setScalar(s); }; scatter(w, wood, list, put); scatter(l, leaf, list, put); });
  // breathing roots, straight up out of the mud near the trees
  const nails = []; for (let i = 0; i < 5200 && nails.length < 900 * thin; i++) { const s = spots[rnd() * spots.length | 0], a = rnd() * TAU, d = R(0.4, 3.2), x = s[0] + Math.cos(a) * d, z = s[1] + Math.sin(a) * d, q = depth(x, z); if (q < 0.16 && q > -0.45 && segDist(x, z, M.WALK) > 0.95) nails.push([x, z, R(0.12, 0.34)]); }
  scatter(new T.ConeGeometry(0.022, 1, 5).translate(0, 0.45, 0), new T.MeshStandardMaterial({color: '#5d4c3c', roughness: 1}), nails, ([x, z, h]) => { dummy.position.set(x, height(x, z), z); dummy.rotation.set(R(-0.12, 0.12), 0, R(-0.12, 0.12)); dummy.scale.set(1, h, 1); }, false);
  // the plank walk: old boards, no two alike, on short posts
  const boards = [], posts = []; for (let i = 0; i < M.WALK.length - 1; i++) { const [ax, az] = M.WALK[i], [bx, bz] = M.WALK[i + 1], L = Math.hypot(bx - ax, bz - az), yaw = Math.atan2(bx - ax, bz - az); for (let s = 0; s < L; s += 0.3) { const x = ax + (bx - ax) * s / L, z = az + (bz - az) * s / L; boards.push([x, z, yaw]); if ((s / 0.3 | 0) % 7 === 0) for (const k of [-1, 1]) posts.push([x + Math.cos(yaw) * 0.72 * k, z - Math.sin(yaw) * 0.72 * k]); } }
  const bm = new T.MeshStandardMaterial({color: '#ffffff', roughness: 0.95}), col = new T.Color(); scatter(new T.BoxGeometry(1.5, 0.05, 0.26), bm, boards, ([x, z, y], i, o) => { dummy.position.set(x + R(-0.05, 0.05), height(x, z) + 0.015, z); dummy.rotation.set(0, y + R(-0.04, 0.04), R(-0.015, 0.015)); dummy.scale.set(R(0.92, 1.05), 1, 1); o.setColorAt(i, col.setHSL(0.08 + rnd() * 0.02, 0.2 + rnd() * 0.1, 0.27 + rnd() * 0.12)); });
  scatter(new T.CylinderGeometry(0.055, 0.065, 1.3, 7), new T.MeshStandardMaterial({color: '#574636', roughness: 1}), posts, ([x, z]) => { dummy.position.set(x, M.top - 0.4 + R(0, 0.12), z); dummy.rotation.set(R(-0.05, 0.05), 0, R(-0.05, 0.05)); });
  // sedge at the edges
  const sedge = []; for (let i = 0; i < 2600 && sedge.length < 420 * thin; i++) { const a = rnd() * TAU, d = M.r * R(0.86, 1.22), x = M.x + Math.cos(a) * d, z = M.z + Math.sin(a) * d; if (depth(x, z) < 0.1 && segDist(x, z, M.WALK) > 1.2 && noise(x * 0.5, z * 0.5) > 0.42) sedge.push([x, z]); }
  scatter(SHARED.tuft, new T.MeshLambertMaterial({map: SHARED.blade, alphaTest: 0.45, side: T.DoubleSide, color: '#8f9c52'}), sedge, ([x, z]) => { dummy.position.set(x, height(x, z) - 0.03, z); dummy.rotation.y = rnd() * TAU; const s = R(0.3, 0.75); dummy.scale.set(s * 0.8, s, s * 0.8); }, false);
  // crabs
  const cp = [], add = (g, x, y, z, rx = 0, rz = 0) => { g = g.index ? g.toNonIndexed() : g; g.rotateX(rx); g.rotateZ(rz); g.translate(x, y, z); cp.push(g); }; const ball = new T.SphereGeometry(0.05, 8, 6); ball.scale(1.25, 0.6, 1); add(ball, 0, 0.045, 0); for (const s of [-1, 1]) { for (let i = 0; i < 3; i++) add(new T.BoxGeometry(0.075, 0.009, 0.011), s * 0.082, 0.03, (i - 1) * 0.027 - 0.006, 0, -s * 0.6); const cl = new T.SphereGeometry(0.021, 6, 5); cl.scale(1, 0.8, 1.5); add(cl, s * 0.062, 0.042, 0.062); add(new T.SphereGeometry(0.008, 5, 4), s * 0.018, 0.083, 0.035); }
  const total = cp.reduce((n, g) => n + g.attributes.position.count, 0), cg = new T.BufferGeometry(); for (const k of ['position', 'normal']) { const a = new Float32Array(total * 3); let at = 0; for (const g of cp) { a.set(g.attributes[k].array, at); at += g.attributes[k].array.length; } cg.setAttribute(k, new T.BufferAttribute(a, 3)); }
   for (let i = 0; i < 1500 && CR.length < 26 * thin; i++) { const s = spots[rnd() * spots.length | 0], x = s[0] + R(-2.5, 2.5), z = s[1] + R(-2.5, 2.5), q = depth(x, z); if (q < 0 && q > -0.5) CR.push({x, z, hx: x, hz: z, yaw: rnd() * TAU, go: 0, wait: R(0, 6), v: 0, s: R(0.8, 1.5)}); }
  crabs = scatter(cg, new T.MeshStandardMaterial({color: '#b8371f', roughness: 0.5}), CR, c => { dummy.position.set(c.x, height(c.x, c.z), c.z); dummy.scale.setScalar(c.s); }, false);
  // rings on the water where something moves
  const rm = () => new T.MeshBasicMaterial({color: '#dfe8d2', transparent: true, opacity: 0, depthWrite: false}); for (let i = 0; i < 10; i++) { const r = new T.Mesh(new T.RingGeometry(0.93, 1, 40).rotateX(-Math.PI / 2), rm()); r.visible = false; r.position.y = WATER_Y + 0.02; edenScene.add(r); pools.push({m: r, t: 9}); }
  const o = new T.Object3D(); o.position.set(M.WALK[0][0], height(...M.WALK[0]), M.WALK[0][1]); edenScene.add(o); named.push({g: o, name: 'The mangrove', r: 4});
}
const ring = (x, z, s = 1) => { const p = pools.find(p => p.t >= 2.4) || pools[0]; p.t = 0; p.s = s; p.m.position.x = x; p.m.position.z = z; };
const ear = (it, vol, far) => { const d = Math.hypot(me.x - it.x, me.z - it.z); if (HELL.in || d > far || !audio()) return null; const o = out(vol * (1 - d / far) ** 1.5); o.far = d / far; return o; };
const hissing = it => { const d = ear(it, 0.35, 18); if (!d) return; const t = AC.currentTime; hiss(t, 1.5, 1500, 0.5, 0.5, d); hiss(t + 0.1, 1.2, 420, 0.8, 0.35, d); };
// the bull's bellow is lower than you can hear; you feel it, and the water dances on his back
const bellow = it => { const d = ear(it, 0.8, 45); if (!d) return; if (!(window.WILD && WILD.say('gator', d))) hissing(it); };

/* ---------- the alligators ---------- */
const LINES = ['It has not moved for so long that a dragonfly has settled between its eyes.', 'It opens its jaws to cool itself, and leaves them open. In this garden nobody has told it what else they are for.', 'It was here before the garden, and is waiting politely for the garden to be over.', 'Only the eyes stand out of the water. They have been watching you since the first plank.'];
const SMALL = ['As long as your arm, and already perfectly sure of itself.'];
let said = 0;
/* the rig stops the left hind leg at the knee, and has no jaw: the first is copied from the right, the second is cut along the line of the lips */
const LIP = [[0.31, 0.236], [0.33, 0.243], [0.355, 0.246], [0.372, 0.242], [0.385, 0.236], [0.4, 0.231], [0.42, 0.2285], [0.44, 0.2245], [0.478, 0.2235], [0.486, 0.236], [0.6, 0.238]];
const lip = z => { for (let i = 1; i < LIP.length; i++) if (z < LIP[i][0]) { const [a, b] = LIP[i - 1], [c, d] = LIP[i]; return b + (d - b) * clamp((z - a) / (c - a), 0, 1); } return 0.238; };
const RL = i => 'tripo1_Right_Limb_' + i, LL = i => 'LH' + i;
MG.RIG = {root: 'tripoRoot', spine: ['tripoSpine_1', 'tripoSpine_2'], neck: ['tripoHead_0', 'tripoHead_1', 'tripoHead_2'], tail: ['bone_21', 'bone_22', 'tripoTail_0', 'tripoTail_1', 'tripoTail_2'],
  legs: [[[0, 1, 2, 3].map(LL), 1, false], [[0, 1, 2, 3].map(i => 'tripo0_Left_Limb_' + i), 1, true], [[0, 1, 2, 3].map(RL), -1, false], [[0, 1, 2, 3].map(i => 'tripo0_Right_Limb_' + i), -1, true]],
  repair: S => { const B = BEASTS, at = n => S.bones.find(b => b.name === n).getWorldPosition(V()), r = at('tripoRoot'), K = (at('tripoHead_2').y - r.y) / 0.215;
    const ix = n => S.bones.findIndex(b => b.name === n), one = ix('bone_30'), foot = ix(RL(3)); for (let i = 0; i < S.n * 4; i++) if (S.idx[i] === one) S.idx[i] = foot;
    S.mid = ['tripo0_Left_Limb_0', 'tripo0_Right_Limb_0']; const n = B.mirrorLeg(S, [0, 1, 2, 3].map(RL), [0, 1, 2, 3].map(LL), 'tripoRoot', ['tripo1_Left_Limb_0', 'tripo1_Left_Limb_1'], 0.62);
    B.addBone(S, 'JAW', S.bones.find(b => b.name === 'tripoHead_1'), V(r.x, r.y + (0.236 - 0.016) * K, r.z + 0.33 * K)); const j = S.bones.findIndex(b => b.name === 'JAW');
    for (let i = 0; i < S.n; i++) { const y = (S.pos[i * 3 + 1] - r.y) / K + 0.016, z = (S.pos[i * 3 + 2] - r.z) / K; if (z < 0.325 || y > 0.26) continue; const soft = z > 0.39 ? 0.0006 : 0.004, w = smooth(lip(z) + soft, lip(z) - soft, y) * smooth(0.326, 0.372, z) * (z > 0.42 ? 1 : smooth(0.155, 0.196, y)); if (w < 0.01) continue;
      if (w > 0.98) { S.idx[i * 4] = j; S.wt[i * 4] = 1; S.wt[i * 4 + 1] = S.wt[i * 4 + 2] = S.wt[i * 4 + 3] = 0; continue; } let e = 0; for (let c = 1; c < 4; c++) if (S.wt[i * 4 + c] < S.wt[i * 4 + e]) e = c; const left = 1 - S.wt[i * 4 + e]; for (let c = 0; c < 4; c++) S.wt[i * 4 + c] *= (1 - w) / (left || 1); S.idx[i * 4 + e] = j; S.wt[i * 4 + e] = w; }
    return n; },
  extra: (it, dt, side) => { const j = it.jb ||= it.bones.find(b => b.name === 'JAW'); if (it.jaw > 0.005) { BEASTS.turnWorld(j, new T.Quaternion().setFromAxisAngle(side, it.jaw * 0.5)); BEASTS.turnWorld(it.neck[1], new T.Quaternion().setFromAxisAngle(side, -it.jaw * 0.22)); } },
  sprawl: 1.1, waddle: 0.1, stride: 0.42, strideV: 0.35, duty: 0.68, dutyRun: 0.5, trot: 1.6, run: 2.6, lift: 0.07, liftRun: 0.09, push: 1.4, turn: 0.8, turnRun: 1.2, girth: 0.7, walkOff: [0, -0.3, 0.5, 0.2], trotOff: [0, 0.5, 0.5, 0], gallop: [0, 0.5, 0.5, 0], rock: 0, flex: 0.02,
  bow: 0, bowFront: 0, flat: 0, belly: 0.165, lieFront: 0.07, lieHind: -0.05, rear: 0.2, mid: 0.36, dip: 0, neckDown: 0.55, crouch: 0.03, stretch: 0, tuck: 0.3, tailSway: 0.07, toe: 0.35, swim: {beat: 1.2, wide: 0.85, up: 0.42, kick: 0.1, fore: -0.55, hind: -0.75}};
function hatch() {
  if (!BEASTS.make || !MG.RIG) return; for (const g of KIND.alligator || []) { const h = g.userData.h, k = h / 0.62, it = BEASTS.make(g, k === 1 ? MG.RIG : BEASTS.scaled(MG.RIG, k)); if (!it) continue;
    const q = {it, k, act: 'bask', t: R(0, 8), len: R(14, 30), wet: 0, jaw: 0, toJaw: 0, home: M.BASK[MG.gators.length % M.BASK.length], n: 0, big: k > 0.6}; it.ground = (x, z) => { const y = height(x, z), f = WATER_Y - h * 0.7; return y > f ? y : f; }; it.jaw = 0; it.avoid = (MG.trees || []).map(s => [s[0], s[1], 0.25]); MG.gators.push(q);
    const n = named.find(e => e.g === g); if (n) { n.r = 1.7 + 1.2 * k; n.use = () => { say(n.name, q.big ? LINES[said++ % LINES.length] : SMALL[0], 5200); q.toJaw = 1; q.shut = 3.5; if (q.big) hissing(it); }; } }
}
const deepSpot = () => { for (let i = 0; i < 60; i++) { const a = Math.random() * TAU, d = M.r * 0.85 * Math.sqrt(Math.random()), x = M.x + Math.cos(a) * d, z = M.z + Math.sin(a) * d; if (depth(x, z) > 0.6) return [x, z]; } return [M.x, M.z]; };
function live(q, dt) {
  const {it} = q, B = BEASTS, dm = Math.hypot(me.x - it.x, me.z - it.z), wet = depth(it.x, it.z) > it.g.userData.h * 0.62; q.t += dt; q.wet += ((wet ? 1 : 0) - q.wet) * Math.min(1, dt * 2.5); it.afloat = q.wet; q.shut = (q.shut || 0) - dt; if (q.shut < 0) q.toJaw = q.act === 'bask' && q.big && (q.t % 17) > 9 ? 0.75 : 0;
  q.jaw += (q.toJaw - q.jaw) * Math.min(1, dt * 2); it.jaw = q.jaw; it.p.wag = q.wet * Math.min(1, it.v * 1.2) * 0.5; const next = (act, len) => { q.act = act; q.t = 0; q.len = len; q.n = 0; };
  it.to.look = dm < 9 && q.act !== 'walk' ? clamp(Math.atan2(Math.sin(Math.atan2(me.x - it.x, me.z - it.z) - it.yaw), Math.cos(Math.atan2(me.x - it.x, me.z - it.z) - it.yaw)), -0.5, 0.5) : 0;
  switch (q.act) {
    case 'bask': it.to.lie = 1; B.stop(it); if (q.t > q.len || (dm < 2.2 && q.big && q.t > 2 && Math.random() < dt * 0.25)) next('down', 40); break;
    case 'down': it.to.lie = 0; if (!q.n && it.p.lie < 0.2) { q.n = 1; const s = deepSpot(); B.go(it, s[0], s[1], 0.55 * Math.sqrt(q.k)); } if (q.n && it.tx === null || q.t > q.len) next('float', R(8, 20)); break;
    case 'float': it.to.lie = 0; if (it.tx === null) B.stop(it); if (q.t > q.len) { if (Math.random() < 0.3 && q.big && wet) next('bellow', 6); else if (Math.random() < 0.6) { next('swim', 40); const s = deepSpot(); B.go(it, s[0], s[1], (dm < 14 ? 0.5 : 0.8) * Math.sqrt(q.k)); } else { next('up', 60); B.go(it, q.home[0], q.home[1], 0.6 * Math.sqrt(q.k)); } } break;
    case 'swim': if (it.tx === null || q.t > q.len) next('float', R(6, 16)); break;
    case 'bellow': it.to.head = q.t < q.len - 1.5 ? -0.55 : 0; if (q.t > 1 && !q.n) { q.n = 1; bellow(it); } if (q.t > 1 && q.t < 4.5 && Math.random() < dt * 5) ring(it.x + R(-0.4, 0.4), it.z + R(-0.4, 0.4), 0.8); if (q.t > q.len) next('float', R(8, 16)); break;
    case 'up': if (it.tx === null || q.t > q.len) next('bask', R(25, 60)); break; }
  B.move(it, dt); if (it.v > 0.2 && q.wet > 0.6 && Math.random() < dt * 1.6) ring(it.x + Math.sin(it.yaw) * it.sho.z, it.z + Math.cos(it.yaw) * it.sho.z, 0.6 + q.k * 0.5);
}
/* these animals are not needed to open the garden: they are fetched a little later, or at once if you head this way */
window.LATECOMERS = async (k, defs) => { if (!(window.KIND || {})[k]) { const m = await fetchModel(k); if (!m) return false; const all = defs.map((d, i) => i ? cloneModel(m) : m); all.forEach((j, i) => place(j, Object.assign({k}, defs[i]))); } return true; };
const FOLK = [{h: 1.02, name: 'The old alligator', r: 200}, {h: 0.8, name: 'An alligator', r: 80}, {h: 0.7, name: 'An alligator', r: 300}, {h: 0.27, name: 'A young alligator', r: 20}, {h: 0.21, name: 'A young alligator', r: 140}];
let ready = false, asked = false, clock0 = 0, owed = 0;
MG.tick = (dt, t) => {
  if (!ready) { if (!worldReady || !window.KIND || !SHARED.tuft) return; ready = true; try { plant(); } catch (e) { MG.err = e.stack; console.warn('mangrove', e); } return; }
  if (!asked && !cover && BEASTS.scaled && ((clock0 += dt) > 9 || away(me.x, me.z) < 60)) { asked = true; LATECOMERS('alligator', FOLK.map((d, i) => { const [x, z] = M.BASK[i % M.BASK.length]; return Object.assign(d, {at: [x + (i > 2 ? 1.1 : 0), z]}); })).then(ok => { if (ok) hatch(); }).catch(e => { MG.err = e.stack; }); }
  const far = away(me.x, me.z); if (HELL.in || far > 95) return; dt = Math.min(dt, 0.05); for (const m of mats) if (m.userData.t) m.userData.t.value = t;
  try { owed += dt; const step = far > 45 ? 0.1 : QUALITY.low ? 0.05 : 0; const show = owed > step; for (const q of MG.gators) { live(q, dt); if (show) BEASTS.pose(q.it, Math.min(owed, 0.1)); } if (show) owed = 0; } catch (e) { MG.err = e.stack; MG.gators = []; }
  for (const p of pools) { p.t += dt; const k = p.t / 2.4; p.m.visible = k < 1; if (k < 1) { p.m.scale.setScalar((0.25 + k * 1.7) * (p.s || 1)); p.m.material.opacity = 0.4 * (1 - k) ** 1.5; } }
  if (crabs && far < 40) { let moved = false; CR.forEach((c, i) => { c.wait -= dt; const d = Math.hypot(me.x - c.x, me.z - c.z); if (d < 2.4 && c.go <= 0) { c.go = 0.7; c.v = 1.5; c.yaw = Math.atan2(c.x - me.x, c.z - me.z) + Math.PI / 2; } else if (c.wait < 0) { c.wait = R(2, 8); c.go = R(0.3, 1); c.v = R(0.2, 0.5); c.yaw = Math.hypot(c.x - c.hx, c.z - c.hz) > 1.2 ? Math.atan2(c.hx - c.x, c.hz - c.z) - Math.PI / 2 : rnd() * TAU; }
    if (c.go > 0) { c.go -= dt; const x = c.x + Math.cos(c.yaw) * c.v * dt, z = c.z - Math.sin(c.yaw) * c.v * dt; if (depth(x, z) < 0.03) { c.x = x; c.z = z; } moved = true; dummy.position.set(c.x, height(c.x, c.z) + Math.abs(Math.sin(t * 22 + i)) * 0.006, c.z); dummy.rotation.set(0, c.yaw, Math.sin(t * 22 + i) * 0.05); dummy.scale.setScalar(c.s); dummy.updateMatrix(); crabs.setMatrixAt(i, dummy.matrix); } }); if (moved) crabs.instanceMatrix.needsUpdate = true; }
};
MG.ring = ring; MG.live = live;
})();
