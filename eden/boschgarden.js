/* ---------- what stands in the French garden, after the middle panel of the painting: a pink and blue fountain, half plant and half stone, with the owl
   in its round window; spires grown from bulbs; fruit bigger than you on stems; a glass bubble with a flower in it; a cracked egg; a thistle globe; and
   birds as tall as people. frenchgarden.js calls build() and takes the fountain's spouts from it. ---------- */
(() => {
const BG = window.BOSCHGARDEN = {spouts: [], birds: [], err: null}, V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), C = c => new T.Color(c);
let sd = 77; const rnd = () => (sd = sd * 16807 % 2147483647) / 2147483647, R = (a, b) => a + rnd() * (b - a);
const n3 = (x, y, z) => (Math.sin(x * 2.1 + Math.sin(y * 1.7 + z) * 1.3) + Math.sin(y * 2.7 + Math.sin(z * 2.3 + x) * 1.1) + Math.sin(z * 2.9 + Math.sin(x * 1.9 + y) * 1.2)) / 3;
const M4 = (x, y, z, s = 1, ry = 0, rx = 0, rz = 0) => new T.Matrix4().compose(V(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz, 'YXZ')), typeof s === 'number' ? V(s, s, s) : V(...s));
/* everything of one material goes into one mesh, coloured vertex by vertex */
function bag() { const p = [], n = [], c = [], a = V(), b = V(), col = new T.Color();
  return {add(geo, m, paint) { const ix = geo.index && geo.index.array, P = geo.attributes.position, N = geo.attributes.normal, nm = new T.Matrix3().getNormalMatrix(m), v = new Float32Array(P.count * 9);
    for (let i = 0; i < P.count; i++) { a.fromBufferAttribute(P, i); b.fromBufferAttribute(N, i); paint(a, col, b); col.convertSRGBToLinear(); a.applyMatrix4(m).toArray(v, i * 9); b.applyMatrix3(nm).normalize().toArray(v, i * 9 + 3); col.toArray(v, i * 9 + 6); }
    for (let j = 0, k = ix ? ix.length : P.count; j < k; j++) { const i = (ix ? ix[j] : j) * 9; p.push(v[i], v[i + 1], v[i + 2]); n.push(v[i + 3], v[i + 4], v[i + 5]); c.push(v[i + 6], v[i + 7], v[i + 8]); } },
    mesh(mat) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); const o = new T.Mesh(g, mat); o.castShadow = o.receiveShadow = true; edenScene.add(o); return o; }}; }
const turned = (pts, seg = 28, k = 48) => new T.LatheGeometry(new T.SplineCurve(pts.map(([a, b]) => new T.Vector2(a, b))).getPoints(k).map(q => (q.x = Math.max(0, q.x), q)), seg);
function horn(pts, r0, r1, seg = 26) { const cv = new T.CatmullRomCurve3(pts.map(q => V(...q))), g = new T.TubeGeometry(cv, seg, 1, 10), P = g.attributes.position, c = V(), v = V();
  for (let i = 0; i <= seg; i++) { cv.getPointAt(i / seg, c); const r = r0 + (r1 - r0) * i / seg; for (let j = 0; j <= 10; j++) { const q = i * 11 + j; v.fromBufferAttribute(P, q).sub(c).multiplyScalar(r).add(c); P.setXYZ(q, v.x, v.y, v.z); } } g.computeVertexNormals(); return g; }
// skins: a colour, a darker one that runs in veins, and paler edges
const skin = (base, vein, pale, f = 3) => { const A = C(base), B = C(vein), D = C(pale); return (p, c) => { const q = n3(p.x * f, p.y * f, p.z * f), v = Math.pow(1 - Math.abs(n3(p.x * f * 1.7 + 4, p.y * f * 1.2, p.z * f * 1.7)), 9); c.copy(A).lerp(D, Math.max(0, q) * 0.7).lerp(B, v * 0.55 + Math.max(0, -q) * 0.25); }; };
const PINK = skin('#e08d96', '#a8404f', '#f7d3cb'), BLUE = skin('#5f86b5', '#263f73', '#b9d2e0'), BERRY = skin('#c3202a', '#7c0d1a', '#e8564a', 4), GREEN = skin('#5e8a3e', '#33521f', '#9dbb62', 5), EGG = skin('#ecdfc6', '#b99f7c', '#fff8ea', 2), DARK = (p, c) => c.set('#2a1118'), GOLDEN = (p, c) => c.set('#e2b24a'), PLUM = skin('#3d2a5c', '#1d1230', '#7a5b9c', 5);
const ball = (r, a = 22, b = 16) => new T.SphereGeometry(r, a, b);
const thorn = new T.ConeGeometry(0.045, 0.3, 6); thorn.translate(0, 0.15, 0);
const petal = (() => { const g = new T.SphereGeometry(1, 10, 8); g.scale(0.32, 0.07, 1); g.translate(0, 0, 0.85); return g; })();
const outward = (dir, at, s = 1) => new T.Matrix4().compose(at, new T.Quaternion().setFromUnitVectors(V(0, 1, 0), dir), V(s, s, s));
function calyx(b, x, y, z, s, n = 7, tilt = 0.35) { for (let i = 0; i < n; i++) b.add(petal, M4(x, y, z, s, i / n * 6.283, tilt), GREEN); }
function strawberry(b, x, y, z, s, seeds) { b.add(turned([[0, 0], [0.24, 0.1], [0.5, 0.42], [0.66, 0.85], [0.6, 1.2], [0.3, 1.38], [0, 1.4]]), M4(x, y, z, s), BERRY); const g = ball(0.035, 6, 5); g.scale(0.7, 1.4, 0.7);
  for (let i = 0; i < seeds; i++) { const h = 0.16 + (i + 0.5) / seeds * 1.05, a = i * 2.4, r = h < 0.42 ? 0.24 + (h - 0.1) * 0.81 : h < 0.85 ? 0.5 + (h - 0.42) * 0.37 : 0.66 - Math.pow((h - 0.85) / 0.35, 2) * 0.07; b.add(g, M4(x + Math.sin(a) * r * s, y + h * s, z + Math.cos(a) * r * s, s), GOLDEN); }
  calyx(b, x, y + 1.36 * s, z, 0.42 * s, 8, 0.25); }
function bramble(b, x, y, z, s, paint = PLUM) { for (let i = 0; i < 46; i++) { const u = 1 - 2 * (i + 0.5) / 46, a = i * 2.4, q = Math.sqrt(1 - u * u); b.add(ball(0.17, 9, 7), M4(x + Math.cos(a) * q * 0.45 * s, y + u * 0.55 * s, z + Math.sin(a) * q * 0.45 * s, s), paint); } calyx(b, x, y + 0.62 * s, z, 0.34 * s, 6, 0.1); }
// a round window: a rim, and dark behind it
function eye(b, dir, at, r, rim) { b.add(new T.TorusGeometry(r, r * 0.2, 9, 26), new T.Matrix4().compose(at, new T.Quaternion().setFromUnitVectors(V(0, 0, 1), dir), V(1, 1, 1)), rim); const d = ball(r, 16, 10); b.add(d, new T.Matrix4().compose(at.clone().addScaledVector(dir, r * 0.06), new T.Quaternion().setFromUnitVectors(V(0, 0, 1), dir), V(1, 1, 0.2)), DARK); }

BG.build = ({CX, CZ, Y, qx, qz, PATH, x1}) => { try {
  const b = bag(), gl = bag(), gold = bag(), W = Y + 0.3;
  /* the fountain */
  b.add(turned([[1.5, -0.1], [1.35, 0.18], [0.8, 0.42], [0.5, 0.7], [0.42, 0.95]]), M4(CX, W, CZ), BLUE);
  for (let i = 0; i < 11; i++) { const a = i / 11 * 6.283 + 0.2, r = R(1, 1.5); b.add(new T.IcosahedronGeometry(R(0.2, 0.4), 0), M4(CX + Math.sin(a) * r, W + 0.05, CZ + Math.cos(a) * r, [1, R(0.7, 1.5), 1], a, R(-0.4, 0.4)), BLUE); }
  b.add(turned([[0.42, 0.9], [0.72, 1.08], [1.08, 1.55], [1.12, 2], [0.8, 2.5], [0.36, 2.78], [0.3, 2.95]], 40, 60), M4(CX, W, CZ), PINK);
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 2, d = V(Math.sin(a), 0.03, Math.cos(a)).normalize(); eye(b, d, V(CX, W + 1.8, CZ).addScaledVector(d, 1.1), i ? 0.24 : 0.42, i ? BLUE : PINK); }
  for (let i = 0; i < 10; i++) b.add(petal, M4(CX, W + 2.86, CZ, 0.62, i / 10 * 6.283, -0.35), i % 2 ? PINK : BLUE);
  b.add(ball(0.55, 30, 20), M4(CX, W + 3.38, CZ), BLUE); gold.add(new T.TorusGeometry(0.62, 0.035, 8, 44), M4(CX, W + 3.38, CZ, 1, 0, Math.PI / 2 + 0.25), GOLDEN);
  b.add(turned([[0.2, 0], [0.3, 0.12], [0.14, 0.34], [0.24, 0.6], [0.09, 0.85], [0.13, 1.05], [0.03, 1.7], [0, 1.72]], 18), M4(CX, W + 3.86, CZ), PINK);
  gold.add(new T.TorusGeometry(0.2, 0.03, 8, 26, 4.2), M4(CX, W + 5.7, CZ, 1, Math.PI / 2, 0, 2.6), GOLDEN);
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4, s = Math.sin(a), c = Math.cos(a), at = (r, y) => [CX + s * r, W + y, CZ + c * r];       // four horns that pour
    b.add(horn([at(0.7, 2.45), at(1.25, 2.75), at(1.6, 3.15), at(1.85, 3.1), at(1.92, 2.78)], 0.17, 0.05), M4(0, 0, 0), i % 2 ? PINK : BLUE); BG.spouts.push([...at(1.92, 2.74), s, c]);
    for (let j = 0; j < 5; j++) { const t = 0.8 + j * 0.2; b.add(thorn, outward(V(s * 0.2, 1, c * 0.2).normalize(), V(...at(t, 2.6 + j * 0.13)), 0.6), PINK); } }
  /* spires grown from bulbs, where the yews were */
  let k = 0; for (const [a, c] of qx) for (const [d, e] of qz) for (const [x, z] of [[a, d], [c, d], [a, e], [c, e]]) { const i = k++, A = i % 2 ? PINK : BLUE, B = i % 2 ? BLUE : PINK, s = R(0.9, 1.12), kind = (i * 5 + (i >> 2)) % 3;
    if (kind === 0) { b.add(turned([[0.2, 0], [0.42, 0.25], [0.5, 0.6], [0.24, 1], [0.12, 1.2], [0.26, 1.45], [0.1, 1.75], [0.03, 2.7], [0, 2.72]], 22), M4(x, Y, z, s), A); for (let j = 0; j < 7; j++) b.add(petal, M4(x, Y + 1.2 * s, z, 0.32 * s, j / 7 * 6.283, -0.5), B); }
    else if (kind === 1) { b.add(turned([[0.34, 0], [0.16, 0.2], [0.1, 0.8], [0.13, 1.1]], 14), M4(x, Y, z, s), GREEN); b.add(ball(0.42), M4(x, Y + 1.5 * s, z, s), A); for (let j = 0; j < 40; j++) { const u = 1 - 2 * (j + 0.5) / 40, q = Math.sqrt(1 - u * u), dir = V(Math.cos(j * 2.4) * q, u, Math.sin(j * 2.4) * q); b.add(thorn, outward(dir, V(x, Y + 1.5 * s, z).addScaledVector(dir, 0.38 * s), s), B); } }
    else { b.add(horn([[x, Y, z], [x + 0.1, Y + 0.8 * s, z], [x - 0.12, Y + 1.6 * s, z + 0.1], [x + 0.18, Y + 2.2 * s, z], [x + 0.42, Y + 2.1 * s, z], [x + 0.36, Y + 1.82 * s, z]], 0.24, 0.05), M4(0, 0, 0), A); b.add(ball(0.13, 12, 9), M4(x + 0.36, Y + 1.7 * s, z), BERRY); } }
  /* fruit on stems along the walk, where the clipped balls were */
  k = 0; for (const d of [-7, -4, 4, 7]) for (const s of [-1, 1]) { const x = CX + d, z = CZ + s * (PATH / 2 + 0.1), i = k++; b.add(horn([[x, Y, z], [x + R(-0.1, 0.1), Y + 0.5, z], [x, Y + 1.12, z]], 0.07, 0.045, 10), M4(0, 0, 0), GREEN);
    if (i % 3 === 0) strawberry(b, x, Y + 1.05, z, 0.72, 40); else if (i % 3 === 1) bramble(b, x, Y + 1.5, z, 0.8); else { b.add(ball(0.46), M4(x, Y + 1.5, z), PINK); eye(b, V(d > 0 ? 0.6 : -0.6, 0, -s * 0.8), V(x + (d > 0 ? 0.27 : -0.27), Y + 1.5, z - s * 0.36), 0.17, BERRY); b.add(turned([[0.2, 0], [0.11, 0.1], [0.19, 0.24], [0.16, 0.22], [0, 0.1]], 10, 20), M4(x, Y + 1.92, z), PINK); } }
  /* one great thing in the middle of each bed */
  const mid = (i, j) => [(qx[i][0] + qx[i][1]) / 2, (qz[j][0] + qz[j][1]) / 2], label = (x, z, name, r, use) => { const g = new T.Object3D(); g.position.set(x, Y, z); edenScene.add(g); named.push({g, name, r, use}); };
  { const [x, z] = mid(0, 0); b.add(turned([[0.75, 0], [0.35, 0.12], [0.22, 0.4], [0.3, 0.6]], 18), M4(x, Y, z), GREEN); strawberry(b, x, Y + 0.5, z, 1.75, 90); label(x, z, 'A strawberry taller than you', 2.6); }
  { const [x, z] = mid(1, 0); b.add(horn([[x, Y, z], [x + 0.15, Y + 0.5, z], [x, Y + 0.95, z]], 0.16, 0.1, 12), M4(0, 0, 0), GREEN); for (let j = 0; j < 9; j++) b.add(petal, M4(x, Y + 0.95, z, 0.75, j / 9 * 6.283, -0.4), PINK); gl.add(ball(1.15, 40, 28), M4(x, Y + 2.15, z), (p, c) => c.set('#dff0f4'));
    b.add(horn([[x, Y + 1, z], [x + 0.08, Y + 1.5, z], [x, Y + 1.95, z]], 0.05, 0.03, 10), M4(0, 0, 0), GREEN); for (let j = 0; j < 8; j++) b.add(petal, M4(x, Y + 1.95, z, 0.3, j / 8 * 6.283, -0.6), j % 2 ? BERRY : PINK); b.add(ball(0.12, 12, 9), M4(x, Y + 2.02, z), GOLDEN);
    label(x, z, 'The glass bubble', 2.6, () => say('The glass bubble', 'A flower shut inside a bubble of glass. A proverb of the time: happiness is like glass, it soon breaks.', 5500)); }
  { const [x, z] = mid(0, 1), g = ball(1, 40, 30), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const y = P.getY(i); if (y > 0.35) { const a = Math.atan2(P.getZ(i), P.getX(i)), cut = 0.5 + 0.17 * Math.sin(a * 5) + 0.09 * Math.sin(a * 11 + 1); if (y > cut) { const r = Math.sqrt(1 - cut * cut) / Math.max(0.05, Math.hypot(P.getX(i), P.getZ(i))), q = (y - cut) / (1 - cut); P.setXYZ(i, P.getX(i) * r * (1 - q * 0.75), cut - q * 1.1, P.getZ(i) * r * (1 - q * 0.75)); } } } g.computeVertexNormals();
    b.add(g, M4(x, Y + 1.25, z, [1.05, 1.35, 1.05], 0.4, 0.12), (p, c, n) => { EGG(p, c); if (n.y > 0.1 && p.y < 0.45 && Math.hypot(p.x, p.z) < 0.8) c.set('#5a2a2c'); }); bramble(b, x + 0.12, Y + 1.75, z, 0.75); bramble(b, x - 0.35, Y + 1.6, z + 0.2, 0.5, BERRY); label(x, z, 'A cracked egg, full of fruit', 2.6); }
  { const [x, z] = mid(1, 1); b.add(turned([[0.6, 0], [0.25, 0.15], [0.16, 0.7], [0.3, 1]], 16), M4(x, Y, z), GREEN); b.add(ball(0.85, 34, 24), M4(x, Y + 1.7, z), BLUE); for (let j = 0; j < 120; j++) { const u = 1 - 2 * (j + 0.5) / 120, q = Math.sqrt(1 - u * u), dir = V(Math.cos(j * 2.4) * q, u, Math.sin(j * 2.4) * q); if (dir.x > 0.88) continue; b.add(thorn, outward(dir, V(x, Y + 1.7, z).addScaledVector(dir, 0.8), 1.25), PINK); }
    eye(b, V(1, 0, 0), V(x + 0.83, Y + 1.7, z), 0.3, PINK); label(x, z, 'A thistle with a door in it', 2.6); }
  /* the gate from the meadow: a pod that has split in two */
  for (const s of [-1, 1]) { const at = (y, o) => [x1, Y + y, CZ + s * o]; b.add(horn([at(0, 1.65), at(1, 1.95), at(2.2, 1.85), at(3.2, 1.3), at(3.9, 0.55), at(4.5, 0.42), at(4.65, 0.75), at(4.4, 0.88)], 0.36, 0.05, 40), M4(0, 0, 0), s > 0 ? PINK : BLUE);
    for (let j = 0; j < 9; j++) { const t = j / 8, y = 0.5 + t * 2.8; b.add(thorn, outward(V(0, 0.35, s).normalize(), V(x1, Y + y, CZ + s * (1.95 - Math.pow(Math.max(0, t - 0.35), 2) * 1.5 + 0.18)), 1.1), s > 0 ? BLUE : PINK); } b.add(ball(0.16, 14, 10), M4(x1, Y + 4.25, CZ + s * 0.88), BERRY); }
  b.mesh(new T.MeshStandardMaterial({vertexColors: true, roughness: 0.48})); gold.mesh(new T.MeshStandardMaterial({vertexColors: true, roughness: 0.3, metalness: 0.65}));
  const g = gl.mesh(new T.MeshStandardMaterial({vertexColors: true, transparent: true, opacity: 0.24, roughness: 0.04, metalness: 0.25, depthWrite: false})); g.material.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <dithering_fragment>', '#include <dithering_fragment>\nfloat rim=pow(1.-abs(dot(normalize(vNormal),normalize(vViewPosition))),2.5);gl_FragColor=vec4(mix(gl_FragColor.rgb,vec3(.93,.98,1.),rim*.7),clamp(gl_FragColor.a+rim*.65,0.,1.));'); }; g.castShadow = false; g.renderOrder = 2;
  /* birds as tall as people, and the owl in the fountain's window */
  const bird = (kind, x, y, z, yaw, tall, name) => { const src = ((window.KIND || {})[kind] || [])[0]; if (!src) return; const body = src.children[0], m = cloneModel({scene: body}).scene, box = posedBox(m), w = V(), h = new T.Group(); box.getSize(w); const s = tall / w.y; const c = box.getCenter(V()), inn = new T.Group(); m.position.set(m.position.x - c.x, m.position.y - box.min.y, m.position.z - c.z); inn.add(m); inn.scale.setScalar(s); h.add(inn); h.position.set(x, y, z); h.rotation.y = yaw; edenScene.add(h);
    m.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; trackDetail(o, h, tall, gardenDetail); } }); BG.birds.push({h, yaw, ph: rnd() * 9, still: kind === 'owl'}); if (name) named.push({g: h, name, r: 2}); };
  bird('owl', CX + 1.3, W + 1.46, CZ, Math.PI / 2 - 0.65, 0.66); bird('hoopoe', CX - 6, Y, CZ - 0.2, 1.2, 1.9, 'A hoopoe, as tall as you'); bird('kingfisher', CX + 0.2, Y, CZ + 7.2, 2.6, 1.7, 'A kingfisher, as tall as you'); bird('duck', CX + 0.3, Y, CZ - 7, 0.5, 1.6, 'A duck, as tall as you');
} catch (e) { BG.err = e.stack; } };
BG.tick = (dt, t) => { for (const b of BG.birds) { if (b.still) continue; const q = Math.sin(t * 0.31 + b.ph), d = Math.hypot(me.x - b.h.position.x, me.z - b.h.position.z); let want = b.yaw + Math.sign(q) * Math.pow(Math.abs(q), 0.3) * 0.35; if (d < 6) want = Math.atan2(me.x - b.h.position.x, me.z - b.h.position.z); let a = want - b.h.rotation.y; a = Math.atan2(Math.sin(a), Math.cos(a)); b.h.rotation.y += a * Math.min(1, dt * 1.6); b.h.rotation.x = Math.max(0, Math.sin(t * 0.8 + b.ph * 2) - 0.75) * 0.5; } };
})();
