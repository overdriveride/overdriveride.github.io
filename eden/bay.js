/* ---------- the life of the bay below the Socotra cliffs: a humpback whale that breathes, dives and now and then throws herself out of
   the water, a pod of dolphins that race and leap, crabs on the white sand. Bent by their own shaders as they
   swim. Stand at the cliff's edge and call her (E). Tests: ?bay puts you there. ---------- */
(() => {
const BY = window.BAY = {};
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), R = (a, b) => a + Math.random() * (b - a), TAU = Math.PI * 2, clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const LOOK = [116.5, 14]; let SEA = -7.4, ready = false, whale = null, pod = [], crabs = null, drops = null, D = [], rings = [];

/* ---------- the bodies: sculpted models (m/whale.js, m/dolphin.js), fetched when you first head for the sea; a wave runs down them as they swim ---------- */
async function sculpt(k, len, mid) {                       // the model with its nose at +z, len metres long; mid: how far down its box the spine lies
  await new Promise(q => { const t = document.createElement('script'); t.src = 'm/' + k + '.js'; t.onload = t.onerror = q; document.body.append(t); });
  const d = atob(GLB[k]), b = new Uint8Array(d.length); delete GLB[k]; for (let i = 0; i < d.length; i++) b[i] = d.charCodeAt(i);
  const gltf = await new Promise((q, e) => loader.parse(b.buffer, '', q, e)); let m = null; gltf.scene.updateMatrixWorld(true); gltf.scene.traverse(o => { if (o.isMesh && !m) m = o; });
  const g = m.geometry, P = g.attributes.position, N = g.attributes.normal, n = P.count, p = new Float32Array(n * 3), q = new Float32Array(n * 3), v = V(), nm = new T.Matrix3().getNormalMatrix(m.matrixWorld), bx = new T.Box3();
  for (let i = 0; i < n; i++) { v.set(comp(P, i, 0), comp(P, i, 1), comp(P, i, 2)).applyMatrix4(m.matrixWorld); bx.expandByPoint(v); v.toArray(p, i * 3); v.set(comp(N, i, 0), comp(N, i, 1), comp(N, i, 2)).applyMatrix3(nm).normalize().toArray(q, i * 3); }
  const f = len / (bx.max.z - bx.min.z), x0 = (bx.min.x + bx.max.x) / 2, z0 = (bx.min.z + bx.max.z) / 2, y0 = bx.max.y - (bx.max.y - bx.min.y) * mid; for (let i = 0; i < n; i++) { p[i * 3] = (p[i * 3] - x0) * f; p[i * 3 + 1] = (p[i * 3 + 1] - y0) * f; p[i * 3 + 2] = (p[i * 3 + 2] - z0) * f; }
  g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('normal', new T.BufferAttribute(q, 3)); g.computeBoundingSphere(); g.boundingSphere.radius *= 1.3; return {g, m: m.material, len};
}
function swimmer(B, rough) {
  const {len} = B, m = B.m.clone(), U = {beat: {value: 0}, amp: {value: 1}, arch: {value: 0}}; m.roughness = rough; m.metalness = 0; m.side = T.FrontSide; if (m.map) m.map.anisotropy = 4;
  m.onBeforeCompile = s => { Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float beat,amp,arch;').replace('#include <begin_vertex>', `vec3 transformed=position;float bk=clamp((${(len * 0.18).toFixed(2)}-position.z)/${(len * 0.68).toFixed(2)},0.,1.);transformed.y+=sin(beat-bk*2.2)*bk*bk*amp*${(len * 0.085).toFixed(3)}-arch*position.z*position.z*${(0.9 / len).toFixed(4)};float fo=smoothstep(${(len * 0.09).toFixed(2)},${(len * 0.26).toFixed(2)},abs(position.x));transformed.y+=sin(beat*.5)*fo*${(len * 0.03).toFixed(3)};`); };
  m.customProgramCacheKey = () => 'bay' + len; const o = new T.Mesh(B.g, m); o.castShadow = true; const top = new T.Group(); top.add(o); top.visible = false; edenScene.add(top); return {g: top, U, mesh: o};
}
async function makeWhale() {
  whale = swimmer(await sculpt('whale', 14, 0.4), 0.42);
  Object.assign(whale, {a: 1.2, t: 0, act: 'swim', len: 10, y: -1, pitch: 0, roll: 0, n: 0, c: [183, 8], r: 13});
}
async function makeDolphins() {
  const B = await sculpt('dolphin', 2.5, 0.57);
  for (let i = 0; i < (window.MOBILE ? 4 : 6); i++) { const d = swimmer(B, 0.3); d.g.scale.setScalar(R(1.05, 1.35)); Object.assign(d, {off: i * 0.13 + R(-0.03, 0.03), side: R(-2.2, 2.2), ph: R(0, 6), per: R(3.4, 4.6), high: R(1.3, 2.5), was: -1, spin: 0}); pod.push(d); }
}

/* ---------- splashes, rings of foam, breath ---------- */
function makeSpray() {
  const n = window.MOBILE ? 260 : 620, g = new T.BufferGeometry(), c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d'), q = x.createRadialGradient(16, 16, 0, 16, 16, 16); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(0.4, 'rgba(255,255,255,.6)'); q.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = q; x.fillRect(0, 0, 32, 32); const map = new T.CanvasTexture(c);
  g.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 3).fill(-999), 3)); drops = new T.Points(g, new T.PointsMaterial({map, size: 0.5, color: '#f4fbff', transparent: true, opacity: 0.85, depthWrite: false})); drops.frustumCulled = false; edenScene.add(drops); D = Array.from({length: n}, () => ({l: 0, v: V(), p: V(), g: 9}));
  const k = document.createElement('canvas'); k.width = k.height = 128; const y = k.getContext('2d');   // broken foam, thickest at the rim
  for (let i = 0; i < 1500; i++) { const a = R(0, TAU), e = clamp(0.74 + (Math.random() + Math.random() - 1) * 0.3 + Math.sin(a * 7) * 0.03, 0, 0.97) * 62; y.fillStyle = `rgba(255,255,255,${R(0.08, 0.4)})`; y.beginPath(); y.arc(64 + Math.cos(a) * e, 64 + Math.sin(a) * e, R(0.6, 2.8), 0, 7); y.fill(); }
  const foam = new T.CanvasTexture(k);
  for (let i = 0; i < 12; i++) { const m = new T.Mesh(new T.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({map: foam, color: '#f2fbff', transparent: true, opacity: 0, depthWrite: false})); m.visible = false; edenScene.add(m); rings.push({m, l: 0, s: 1}); }
}
let di = 0, ri = 0;
function splash(x, z, k, n) { for (let i = 0; i < n; i++) { const p = D[di = (di + 1) % D.length], a = R(0, TAU), v = R(0.3, 1) * k; p.l = R(0.9, 2); p.g = 9; p.p.set(x + Math.cos(a) * k * 0.25, SEA + 0.1, z + Math.sin(a) * k * 0.25); p.v.set(Math.cos(a) * v * 0.75, R(0.5, 1.35) * k, Math.sin(a) * v * 0.75); } const r = rings[ri = (ri + 1) % rings.length]; r.l = 1; r.s = k * 0.9; r.m.position.set(x, SEA + 0.3, z); r.m.rotation.y = R(0, TAU); sound(x, z, k); }
function blow(x, y, z) { for (let i = 0; i < 46; i++) { const p = D[di = (di + 1) % D.length]; p.l = R(1.2, 2.6); p.g = 2.4; p.p.set(x + R(-0.15, 0.15), y, z + R(-0.15, 0.15)); p.v.set(R(-0.5, 0.5), R(2.6, 5.4), R(-0.5, 0.5)); } const d = ear(x, z, 0.5); if (d) hiss(AC.currentTime, 1.3, 900, 0.7, 0.6, d); }
const ear = (x, z, v) => { const d = Math.hypot(me.x - x, me.z - z); if (HELL.in || d > 130 || !audio()) return null; return out(v * (1 - d / 130) ** 1.3); };
function sound(x, z, k) { const d = ear(x, z, Math.min(0.9, 0.12 * k)); if (!d) return; const t = AC.currentTime; hiss(t, 0.3 + k * 0.16, 700 - k * 40, 0.6, 0.7, d); if (k > 4) hiss(t + 0.05, 2.2, 160, 0.6, 0.9, d); }
function song() { const d = ear(whale.g.position.x, whale.g.position.z, 0.4); if (!d) return; const t = AC.currentTime; for (const [s, a, b, c, l] of [[0, 180, 320, 210, 2.2], [2.5, 420, 260, 300, 1.6], [4.4, 120, 150, 90, 2.6]]) { const o = AC.createOscillator(), g = AC.createGain(), T0 = t + s; o.type = 'sine'; o.frequency.setValueAtTime(a, T0); o.frequency.exponentialRampToValueAtTime(b, T0 + l * 0.45); o.frequency.exponentialRampToValueAtTime(c, T0 + l); g.gain.setValueAtTime(0.0001, T0); g.gain.exponentialRampToValueAtTime(0.4, T0 + l * 0.3); g.gain.exponentialRampToValueAtTime(0.0001, T0 + l); o.connect(g); g.connect(d); o.start(T0); o.stop(T0 + l + 0.1); } }
function chatter(x, z) { const d = ear(x, z, 0.22); if (!d) return; const t = AC.currentTime; for (let i = 0; i < 9; i++) hiss(t + i * 0.035, 0.012, 5200, 5, 0.7, d); voice(t + 0.4, 0.35, [2300, [3600, 0.5], [2700, 1]], [12, 80], 0.12, d); }

/* ---------- what they do ---------- */
function whaleTick(dt) {
  const w = whale; w.t += dt; const t = w.t, next = (a, l) => { w.act = a; w.t = 0; w.len = l; w.n = 0; }; let y = -2.6, pitch = 0, roll = 0, amp = 0.55, sp = 0.09, arch = 0;
  if (w.act === 'swim') {                                   // at the surface: her back rises, she breathes, it sinks again
    const q = (t % 7) / 7; y = -1.55 + Math.sin(q * TAU) * 0.75; pitch = Math.cos(q * TAU) * -0.1; arch = Math.max(0, Math.sin(q * TAU)) * 0.35; if (q > 0.2 && w.n <= Math.floor(t / 7)) { w.n = Math.floor(t / 7) + 1; const p = V(0, 1.2, 3.6).applyMatrix4(w.g.matrixWorld); blow(p.x, Math.max(SEA + 0.2, p.y), p.z); } if (t > w.len) next(BY.call || Math.random() < 0.45 ? 'rise' : 'dive', 7);
  } else if (w.act === 'dive') {                            // she rounds her back, and the great tail comes up and goes down
    const k = clamp(t / 6, 0, 1); pitch = Math.sin(k * Math.PI * 0.62) * 1.15; y = -1.6 - k * k * 7 + Math.sin(k * Math.PI) * 1.4; arch = Math.sin(k * Math.PI) * 0.9; amp = 0.25; if (t > 3.6 && !w.n) { w.n = 1; const p = V(0, 0, -6).applyMatrix4(w.g.matrixWorld); splash(p.x, p.z, 3, 60); } if (t > 6) next('deep', R(5, 9)); }
  else if (w.act === 'deep') { y = -9; amp = 0.8; if (!w.n) { w.n = 1; song(); } if (t > w.len || (BY.call && t > 1.5)) next(BY.call || Math.random() < 0.6 ? 'rise' : 'swim', R(14, 22)); }
  else if (w.act === 'rise') { y = -10; pitch = -0.5 * Math.min(1, t); amp = 1.2; sp = 0.06; if (t > 1.6) { next('breach', 9); BY.call = false; } }
  else {                                                    // out of the water, almost all of her, and over on to her side
    const v0 = 13.2, g = 6.4; y = -10 + v0 * t - g * t * t / 2; const vy = v0 - g * t; pitch = -clamp(0.42 + vy * 0.075, -0.25, 1.25); roll = smooth(1.1, 3.2, t) * 1.9; amp = 0.3; arch = -0.25 * smooth(0.4, 1.6, t); sp = 0.05; const p = w.g.position; if (y > -5 && vy > -5) for (let i = 0; i < 7; i++) { const q = D[di = (di + 1) % D.length], s = V(R(-1.2, 1.2), R(-1.2, 0.6), R(-6, 5)).applyMatrix4(w.g.matrixWorld); if (s.y < SEA) continue; q.l = R(0.7, 1.6); q.g = 9; q.p.copy(s); q.v.set(R(-1, 1), vy * 0.35, R(-1, 1)); }   // the sea pouring off her
    if (w.n === 0 && y > -5) { w.n = 1; splash(p.x, p.z, 5, 110); } if (w.n === 1 && vy < 0 && y < -0.4) { w.n = 2; for (const q of [-4, 0, 4]) { const s = V(0, 0, q).applyMatrix4(w.g.matrixWorld); splash(s.x, s.z, 7.5, 110); } } if (w.n === 2 && y < -7) { next('deep', R(4, 7)); w.n = 1; w.snap = true; } }
  const leap = w.act === 'breach'; w.a += sp * dt; w.y = leap ? y : damp(w.y, y, w.act === 'rise' ? 2.6 : 1.6, dt); w.pitch = damp(w.pitch, pitch, leap ? 6 : 2, dt); w.roll = damp(w.roll, roll, leap ? 5 : 0.7, dt); w.arch = damp(w.arch || 0, arch, 2, dt); w.amp = damp(w.amp || 0.5, amp, 2, dt);
  const x = w.c[0] + Math.cos(w.a) * w.r, z = w.c[1] + Math.sin(w.a) * w.r; w.g.position.set(x, SEA + w.y, z); w.g.rotation.set(w.pitch, -w.a, w.roll, 'YXZ'); w.U.beat.value += dt * (0.9 + w.amp * 1.5); w.U.amp.value = w.amp; w.U.arch.value = w.arch + 0.3; w.g.updateMatrixWorld();
}
const track = u => { const a = u * TAU; return [166 + Math.cos(a) * 8 + Math.sin(a * 2) * 2, 8 + Math.sin(a) * 16]; };
let lap = 0;
function podTick(dt, t) {
  lap += dt * 0.047; let up = 0;
  for (const d of pod) { d.ph += dt; const u = lap + d.off * 0.3, [x, z] = track(u), [x2, z2] = track(u + 0.004), yaw = Math.atan2(x2 - x, z2 - z), q = (d.ph % d.per) / d.per, air = q < 0.3, k = q / 0.3; let y, pitch;
    if (air) { y = d.high * 4 * k * (1 - k) - 0.25; pitch = -(1 - 2 * k) * 1.0; if (d.was !== 1) { d.was = 1; splash(d.g.position.x, d.g.position.z, 1.6, 14); d.spin = Math.random() < 0.18 ? TAU : 0; d.high = R(1.2, 2.7); if (Math.random() < 0.12) chatter(x, z); } }
    else { const m = (q - 0.3) / 0.7; y = -0.25 - Math.sin(m * Math.PI) * 1.1; pitch = Math.cos(m * Math.PI) * 0.75; if (d.was === 1) { d.was = 0; splash(x, z, 2.3, 22); } }
    d.g.position.set(x + Math.cos(yaw) * d.side, SEA + y, z - Math.sin(yaw) * d.side); d.g.rotation.set(pitch, yaw, air ? d.spin * smooth(0.1, 0.9, k) : 0, 'YXZ'); d.U.beat.value += dt * (air ? 5 : 11); d.U.amp.value = air ? 0.6 : 1.1; d.U.arch.value = air ? 0.5 : 0; }
}
function sprayTick(dt) { const a = drops.geometry.attributes.position; let live = false; D.forEach((p, i) => { if (p.l > 0) { p.l -= dt; p.v.y -= p.g * dt; p.p.addScaledVector(p.v, dt); if (p.p.y < SEA - 0.1) p.l = 0; live = true; } a.setXYZ(i, p.p.x, p.l > 0 ? p.p.y : -999, p.p.z); }); a.needsUpdate = live || drops.visible; drops.visible = live;
  for (const r of rings) if (r.l > 0) { r.l -= dt * 0.35; r.m.visible = r.l > 0; r.m.material.opacity = Math.max(0, r.l) ** 1.5 * 0.6; r.m.scale.setScalar(r.s * (0.5 + (1 - r.l) * 2.2)); } }

/* ---------- crabs: sideways, in a hurry, for no reason ---------- */
function makeCrabs() {
  const G = {pos: [], col: [], idx: []}, add = (g, m, c) => { const o = G.pos.length / 3, p = g.attributes.position, v = V(), k = new T.Color(c); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m); G.pos.push(v.x, v.y, v.z); G.col.push(k.r, k.g, k.b); } for (let i = 0; i < g.index.count; i++) G.idx.push(g.index.getX(i) + o); };
  const s = new T.SphereGeometry(1, 12, 8), leg = new T.CylinderGeometry(0.012, 0.006, 0.17, 5), M = (x, y, z, sx, sy, sz, rz = 0, ry = 0) => new T.Matrix4().compose(V(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(0, ry, rz)), V(sx, sy, sz));
  add(s, M(0, 0.08, 0, 0.12, 0.05, 0.085), '#d8502e'); for (const q of [-1, 1]) { for (let i = 0; i < 4; i++) add(leg, M(q * 0.15, 0.055, -0.07 + i * 0.045, 1, 1, 1, q * 0.95, 0), '#c84a2c'); add(s, M(q * 0.13, 0.08, 0.1, 0.05, 0.03, 0.04), '#ef7a4a'); add(s, M(q * 0.03, 0.14, 0.07, 0.012, 0.012, 0.012), '#111111'); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(G.pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(G.col, 3)); g.setIndex(G.idx); g.computeVertexNormals(); const n = window.MOBILE ? 14 : 30, L = [];
  for (let i = 0; i < n; i++) { const z = R(-50, -13); L.push({x: coastShore(z) - R(0.5, 7), z, dir: R(0, TAU), v: 0, w: R(0, 3), s: R(0.8, 1.7)}); } crabs = {m: new T.InstancedMesh(g, new T.MeshStandardMaterial({vertexColors: true, roughness: 0.5}), n), L}; crabs.m.frustumCulled = false; edenScene.add(crabs.m);
}
const cm = new T.Matrix4(), cq = new T.Quaternion(), UP = V(0, 1, 0);
function crabTick(dt, t) { crabs.L.forEach((c, i) => { c.w -= dt; if (c.w < 0) { c.go = !c.go && Math.random() < 0.8; c.w = c.go ? R(0.4, 1.6) : R(0.5, 4); if (c.go) c.dir = R(0, TAU); } const near = Math.hypot(me.x - c.x, me.z - c.z) < 4, v = c.go || near ? (near ? 1.8 : 0.8) : 0, nx = c.x + Math.cos(c.dir) * v * dt, nz = c.z + Math.sin(c.dir) * v * dt, e = coastShore(nz); if (nx > e - 9 && nx < e - 0.2 && nz > -52 && nz < -11) { c.x = nx; c.z = nz; } else c.dir += 2.4;
  crabs.m.setMatrixAt(i, cm.compose(V(c.x, Math.max(SEA, height(c.x, c.z)) + 0.04 + (v ? Math.abs(Math.sin(t * 26 + i)) * 0.015 : 0), c.z), cq.setFromAxisAngle(UP, -c.dir), V(c.s, c.s, c.s))); }); crabs.m.instanceMatrix.needsUpdate = true; }

const LINES = ['Something as long as a house turns over in the blue, and looks up at you with an eye the size of an apple.', 'She sings, and you feel it in your ribs before you hear it. The song is older than the garden.', 'You call, and the whole sea seems to take a breath.'];
let said = 0, sent = false;
const fail = (f, e) => { console.warn('bay', f.name, e); (BY.err ||= []).push(f.name + ' ' + e.message); };
BY.dbg = () => ({whale, pod, crabs, LOOK});
BY.tick = (dt, t) => {
  if (!ready) { if (!worldReady || !window.SOCOTRA || SOCOTRA.SEA_Y === undefined) return; ready = true; SEA = SOCOTRA.SEA_Y; { const far = z => Math.min(9, ...SOCOTRA.cliff.map(([a, b]) => Math.hypot(a - LOOK[0], b - z))); let best = 14; for (let z = 4; z <= 24; z += 0.5) if (far(z) - Math.abs(z - 14) * 0.08 > far(best) - Math.abs(best - 14) * 0.08) best = z; LOOK[1] = best; }   /* a gap between the trees */ for (const f of [makeSpray, makeCrabs]) try { f(); } catch (e) { fail(f, e); }
    const o = new T.Object3D(); o.position.set(LOOK[0], height(...LOOK), LOOK[1]); edenScene.add(o); named.push({g: o, name: 'Call the whale', r: 7, use: () => { if (!whale) return; BY.call = true; if (whale.act === 'swim') whale.t = 99; say('The whale', LINES[said++ % LINES.length], 6000); song(); }}); if (Q.has('bay')) { me.x = LOOK[0]; me.z = LOOK[1]; me.yaw = -Math.PI / 2; } }
  if (BY.err || HELL.in || (window.SANCTUARY && SANCTUARY.in)) return; dt = Math.min(dt, 0.05); if (!sent && me.x > 25) { sent = true; makeWhale().catch(e => fail(makeWhale, e)); makeDolphins().catch(e => fail(makeDolphins, e)); }   // on the way there
  const near = me.x > 40; if (whale) whale.g.visible = near; for (const d of pod) d.g.visible = near; crabs.m.visible = me.x > 85; if (!near) return;
  if (whale) whaleTick(dt); podTick(dt, t); sprayTick(dt); if (crabs.m.visible) crabTick(dt, t);
};
})();
