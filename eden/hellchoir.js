/* The people with the books. They used to be one lump of half-bodies; now each is a whole person standing on his own feet, with his own hood, book, voice
   and pace. Placed by the 'reader' lines of CAST in the main script, which also calls pose(). The bending of arms comes from hellharp.js. ---------- */
(() => {
const HC = window.HELLCHOIR = {err: null, list: []}, V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const LINES = ['The same page. Every day, the same page.', 'We sing what was written on him. We never asked who wrote it.', 'Hold your own book. Nobody here can hold it for you.', 'I lost the place long ago. I move my lips.', 'If we stop, they will put us on the strings.'];
const CLOTH = [0x3a2a22, 0x2c3436, 0x4a2420, 0x37301c, 0x2a2233];
const a = V(), b = V(), q1 = new T.Quaternion(), q2 = new T.Quaternion(), UP = V(0, 1, 0), SIDE = V(0, 0, 1);
let was = 0, mats = null;
function scored() {                                                        // a page of square notes on red staves
  const c = document.createElement('canvas'); c.width = 128; c.height = 160; const x = c.getContext('2d'); x.fillStyle = '#d9c69a'; x.fillRect(0, 0, 128, 160);
  for (let i = 0; i < 6; i++) { x.strokeStyle = '#8e2c1c'; x.lineWidth = 1; for (let k = 0; k < 4; k++) { x.beginPath(); x.moveTo(12, 16 + i * 24 + k * 4); x.lineTo(116, 16 + i * 24 + k * 4); x.stroke(); } x.fillStyle = '#1d120a'; for (let k = 0; k < 9; k++) x.fillRect(16 + k * 11 + Math.random() * 3, 13 + i * 24 + (Math.random() * 4 | 0) * 4, 5, 5); }
  const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; return t;
}
function book(k) {
  const g = new T.Group(), leaf = [];
  for (const s of [-1, 1]) { const half = new T.Group(); half.rotation.x = s * 0.2; g.add(half);
    const put = (w, h, d, m, y) => { const p = new T.Mesh(new T.BoxGeometry(w, h, d), m); p.position.set(0, y, s * d / 2); p.castShadow = true; half.add(p); return p; };
    put(0.31, 0.014, 0.225, new T.MeshStandardMaterial({color: new T.Color(CLOTH[(k + 2) % 5]).convertSRGBToLinear(), roughness: 0.7}), 0); put(0.285, 0.03, 0.205, mats.page, 0.02);
    const f = new T.Mesh(new T.PlaneGeometry(0.2, 0.28), mats.score); f.rotation.set(-Math.PI / 2, 0, Math.PI / 2, 'YXZ'); f.position.set(0, 0.037, s * 0.104); half.add(f); }
  const turn = new T.Group(), p = new T.Mesh(new T.PlaneGeometry(0.2, 0.28), mats.score); p.rotation.set(-Math.PI / 2, 0, Math.PI / 2, 'YXZ'); p.position.z = 0.104; turn.position.y = 0.04; turn.add(p); turn.visible = false; g.add(turn); g.turn = turn; return g;
}
/* a hood with a cape over the shoulders, open in front */
function hood(k, u) {
  const m = new T.MeshStandardMaterial({color: new T.Color(CLOTH[k]).convertSRGBToLinear(), roughness: 0.95, side: T.DoubleSide}), cowl = new T.Mesh(undefined, m);
  const shell = (prof, open, fold) => { const P = [], I = [], R = 30, n = prof.length; prof.forEach(([r, y, back = 0], i) => { for (let j = 0; j <= R; j++) { const o = typeof open === 'function' ? open(i / (n - 1)) : open, t = o + j / R * (Math.PI * 2 - 2 * o), w = r * (1 + fold * i / n * Math.sin(t * 9 + k)); P.push(Math.cos(t) * w * u - back * u, y * u, Math.sin(t) * w * u); if (i < n - 1 && j < R) { const q = i * (R + 1) + j; I.push(q, q + 1, q + R + 1, q + 1, q + R + 2, q + R + 1); } } }); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g; };
  cowl.geometry = shell([[0.004, 0.185, 0.02], [0.05, 0.176, 0.015], [0.082, 0.145, 0.01], [0.094, 0.1, 0.01], [0.093, 0.05, 0.012], [0.086, 0.0, 0.015], [0.088, -0.035, 0.015]], t => 0.25 + 0.6 * Math.min(1, t * 1.6), 0.02);
  const cape = new T.Mesh(shell([[0.075, 0.075, 0.01], [0.12, 0.045, 0.01], [0.165, 0.005, 0.01], [0.178, -0.07, 0.015], [0.172, -0.2, 0.03], [0.178, -0.36, 0.04], [0.19, -0.5, 0.05]], t => 0.55 + 0.75 * Math.min(1, t * 2), 0.12), m);
  cowl.castShadow = cape.castShadow = true; return {cowl, cape};
}
function join(q) {
  const {g, bones: B} = q, k = HC.list.length, u = q.h; mats ||= {page: new T.MeshStandardMaterial({color: 0x9c8450, roughness: 0.9}), score: new T.MeshStandardMaterial({map: scored(), roughness: 0.9, side: T.DoubleSide})};
  if (q.idle) q.idle.setEffectiveWeight(0); if (q.walk) q.walk.setEffectiveWeight(0);
  for (const n in q.rest) B[n].quaternion.copy(q.rest[n]); g.updateMatrixWorld(true);
  const r = q.reader = {k, ...hood(k % 5, u), book: book(k % 5), yaw: g.rotation.y, look: 0, flip: 3 + k * 1.7, pace: 0.75 + k * 0.11};
  g.getWorldQuaternion(q1).invert(); r.head0 = q1.clone().multiply(B.Head.getWorldQuaternion(q2)).invert(); r.chest0 = q1.clone().multiply(B.Spine02.getWorldQuaternion(q2)).invert();
  g.add(r.cowl, r.cape, r.book); const s = HELL.shade.clone(); s.position.set(0, 0.018, 0); s.scale.set(1.3, 1.1, 1); g.add(s); HC.list.push(q);
  const n = named.find(e => e.g === g); if (n) { n.r = 1; n.use = () => { r.flip = 0; say(n.name, LINES[k % 5], 4600); }; }
}
/* the three robed singers beside them stood shoulder in shoulder: give each his own ground */
let spread = false;
function part() { hellScene.traverse(o => { if (spread || o.children.length !== 3 || !o.children.every((c, i) => c.isGroup && Math.abs(c.rotation.y + 0.79 + 0.17 * i) < 0.002)) return; spread = true; o.children.forEach((c, i) => c.position.set(0.75 + i * 1.15, 0, 0.75 - i * 0.45)); }); }
let tries = 0;
HC.pose = (q, t) => { try {
  if (!q.reader) { if (!HELL.shade || !q.bones.Spine02) return; join(q); }
  const {g, bones: B, reader: r, h: u} = q, first = q === HC.list[0], dt = Math.min(0.1, Math.max(0, t - (r.t ?? t))); r.t = t; if (first && !spread && tries < 40 && t - was > 1) { was = t; tries++; part(); }
  const d = Math.hypot(me.x - g.position.x, me.z - g.position.z); if (d > 45 && r.done) return; r.done = true;
  const p = t * r.pace + r.k * 2.1, sing = Math.max(0, Math.sin(p * 0.9)), br = Math.sin(p * 1.6);
  for (const n in q.rest) B[n].quaternion.copy(q.rest[n]); g.rotation.y = r.yaw + 0.05 * Math.sin(p * 0.37); g.updateMatrixWorld(true);
  const S = a.copy(SIDE).transformDirection(g.matrixWorld).clone(), F = V(1, 0, 0).transformDirection(g.matrixWorld);
  bendBone(B.Spine01, S, -0.05 + 0.02 * br); bendBone(B.Spine02, S, -0.04 + 0.05 * sing); bendBone(B.Spine01, F, 0.03 * Math.sin(p * 0.5));
  /* he reads, lifts his face to sing, and now and then looks at whoever stands close */
  r.look += ((d < 4.5 && Math.sin(p * 0.33) > -0.2 ? 1 : 0) - r.look) * (1 - Math.exp(-2 * dt)); b.set(me.x, 0, me.z); g.worldToLocal(b); const side = Math.max(-0.95, Math.min(0.95, Math.atan2(-b.z, b.x)));
  bendBone(B.Head, UP, side * r.look + 0.07 * Math.sin(p * 0.8) * (1 - r.look)); bendBone(B.Head, S, (-0.36 + 0.42 * sing) * (1 - r.look));
  const W = (x, y, z) => g.localToWorld(V(x * u, y * u, z * u)), by = 0.7 + 0.006 * br, aim = HELLHARP.aim;
  for (const [s, L] of [[-1, 'L_'], [1, 'R_']]) { aim(B[L + 'Upperarm'], B[L + 'Forearm'], W(0.06, 0.6, s * 0.155)); aim(B[L + 'Forearm'], B[L + 'Hand'], W(0.215, by - 0.005, s * 0.085)); }
  r.book.position.set(0.215 * u, (by + 0.025) * u, 0); r.book.rotation.set(0, 0, 0.62 + 0.03 * br); r.book.scale.setScalar(u / 1.7);
  if ((r.flip -= dt) < 0) { const f = -r.flip / 1.1; r.book.turn.visible = f < 1; r.book.turn.rotation.x = -Math.PI * smooth(0, 1, f); if (f >= 1) r.flip = 6 + Math.random() * 9; }
  g.getWorldQuaternion(q1).invert(); for (const [m, n, z] of [[r.cowl, 'Head', r.head0], [r.cape, 'Spine02', r.chest0]]) { m.quaternion.copy(q1).multiply(B[n].getWorldQuaternion(q2)).multiply(z); g.worldToLocal(B[n].getWorldPosition(m.position)); } r.cowl.visible = r.k !== 1; r.cape.position.y += 0.09 * u;
} catch (e) { HC.err = e.stack; HC.pose = () => {}; console.warn('choir', e); } };
})();
