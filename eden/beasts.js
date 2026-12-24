/* ---------- beasts that move by themselves: the lion and his deer, who play together, the lizard who walks on four legs and stands on two,
   the elephant and her calf, the bear and her cub, and the boar.
   No clips. Every foot is planted on the ground and stays there while the body passes over it, then swings to where the body will need it
   next, so the same animal can stroll, gallop, turn, leap, lie down, bow, roll on its back or rear up, and go from one to the other.
   Part one is the body (make, pose). Part two is what they do all day (the pride, the lizard). ---------- */
(() => {
const BS = window.BEASTS = {list: []};
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), Qn = () => new T.Quaternion(), UP = V(0, 1, 0), TAU = Math.PI * 2;
const qp = Qn(), q2 = Qn(), q1 = Qn(), m1 = new T.Matrix4(), m2 = new T.Matrix4(), t1 = V(), t2 = V(), t3 = V();
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), clamp = (x, a, b) => Math.max(a, Math.min(b, x)), mix = (a, b, k) => a + (b - a) * k;
const rnd = (a, b) => a + Math.random() * (b - a), ease = k => k * k * k * (k * (k * 6 - 15) + 10), frac = x => x - Math.floor(x);

function turnWorld(b, q) { b.parent.getWorldQuaternion(qp); q2.copy(qp).invert(); b.quaternion.premultiply(qp).premultiply(q).premultiply(q2); b.updateMatrixWorld(true); }

/* ---------- repairs to a rig: new bones, and the skin handed over to them ---------- */
function openSkin(sk) {                                     // plain, writable copies of the skin weights, and where every vertex stands
  const g = sk.geometry, P = g.attributes.position, I = g.attributes.skinIndex, W = g.attributes.skinWeight, n = P.count;
  const idx = new Uint16Array(n * 4), wt = new Float32Array(n * 4), pos = new Float32Array(n * 3), get = ['getX', 'getY', 'getZ', 'getW'];
  const M = m1.multiplyMatrices(sk.skeleton.bones[0].matrixWorld, sk.skeleton.boneInverses[0]).multiply(sk.bindMatrix).clone();
  for (let i = 0; i < n; i++) {
    t1.set(comp(P, i, 0), comp(P, i, 1), comp(P, i, 2)).applyMatrix4(M).toArray(pos, i * 3);
    let s = 0; for (let c = 0; c < 4; c++) { idx[i * 4 + c] = I[get[c]](i); s += wt[i * 4 + c] = comp(W, i, c); }
    for (let c = 0; c < 4; c++) wt[i * 4 + c] /= s || 1;
  }
  return {sk, n, idx, wt, pos, bones: sk.skeleton.bones.slice(), inv: sk.skeleton.boneInverses.map(m => m.clone()), M: M.multiply(m2.copy(sk.bindMatrix).invert())};
}
function addBone(S, name, parent, at) {
  const b = new T.Bone(); b.name = name; parent.add(b);
  const w = new T.Matrix4().compose(at, Qn(), parent.getWorldScale(V()));
  b.matrix.copy(parent.matrixWorld).invert().multiply(w); b.matrix.decompose(b.position, b.quaternion, b.scale); b.updateMatrixWorld(true);
  S.bones.push(b); S.inv.push(w.clone().invert().multiply(S.M)); return b;
}
function closeSkin(S) {
  const I = new T.BufferAttribute(S.idx, 4), W = new T.BufferAttribute(S.wt, 4);
  const item = gardenDetail.find(d => d.mesh === S.sk), geos = new Set([S.sk.geometry, ...(item ? item.levels : [])]);
  for (const g of geos) { g.setAttribute('skinIndex', I); g.setAttribute('skinWeight', W); }
  const G = S.sk.geometry.userData; if (G.skins) G.skins.push(I, W);        // to be sent to the picture again once mended
  S.sk.bind(new T.Skeleton(S.bones, S.inv), S.sk.bindMatrix);
}
// a leg the rig forgot: copy the joints and the skin of the other side's leg, mirrored
function mirrorLeg(S, src, names, parent, bad, H) {
  const by = n => S.bones.find(b => b.name === n), from = src.map(by), at = from.map(b => b.getWorldPosition(V()));
  const fl = by(S.mid[0]).getWorldPosition(V()), fr = by(S.mid[1]).getWorldPosition(V()), mx = (fl.x + fr.x) / 2, side = Math.sign(mx - at[0].x);
  let p = by(parent); const map = new Map();
  from.forEach((b, i) => { p = addBone(S, names[i], p, V(2 * mx - at[i].x, at[i].y, at[i].z)); map.set(S.bones.indexOf(b), S.bones.indexOf(p)); });
  const badSet = new Set(bad.map(n => S.bones.indexOf(by(n)))), cell = H * 0.05, grid = new Map(), key = (x, y, z) => Math.floor(x / cell) + ',' + Math.floor(y / cell) + ',' + Math.floor(z / cell);
  const near = i => S.pos[i * 3 + 2] < at[0].z + H * 0.3 && S.pos[i * 3 + 1] < at[0].y + H * 0.15;
  for (let i = 0; i < S.n; i++) if (near(i) && (S.pos[i * 3] - mx) * side < 0) { const k = key(S.pos[i * 3], S.pos[i * 3 + 1], S.pos[i * 3 + 2]); (grid.get(k) || grid.set(k, []).get(k)).push(i); }
  const sum = (i, set) => { let s = 0; for (let c = 0; c < 4; c++) if (set.has(S.idx[i * 4 + c])) s += S.wt[i * 4 + c]; return s; };
  const idx = S.idx.slice(), wt = S.wt.slice(); let done = 0;
  for (let i = 0; i < S.n; i++) {
    if (!near(i) || (S.pos[i * 3] - mx) * side <= 0) continue;
    const x = 2 * mx - S.pos[i * 3], y = S.pos[i * 3 + 1], z = S.pos[i * 3 + 2]; let best = -1, bd = cell * cell;
    for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (let c = -1; c < 2; c++) for (const j of grid.get(key(x + a * cell, y + b * cell, z + c * cell)) || []) {
      const d = (S.pos[j * 3] - x) ** 2 + (S.pos[j * 3 + 1] - y) ** 2 + (S.pos[j * 3 + 2] - z) ** 2; if (d < bd) { bd = d; best = j; } }
    if (best < 0 || !(sum(best, map) > 0.05 || (sum(i, badSet) > 0.2 && sum(best, badSet) < 0.1))) continue;
    for (let c = 0; c < 4; c++) { const b = S.idx[best * 4 + c]; idx[i * 4 + c] = map.has(b) ? map.get(b) : b; wt[i * 4 + c] = S.wt[best * 4 + c]; }
    done++;
  }
  S.idx = idx; S.wt = wt; return done;
}
// a leg whose last joint is missing: split the last bone's skin at the fetlock
function addTip(S, last, name, at, soft) {
  const b = S.bones.find(x => x.name === last), i0 = S.bones.indexOf(b), nb = addBone(S, name, b, at), i1 = S.bones.indexOf(nb);
  for (let i = 0; i < S.n; i++) for (let c = 0; c < 4; c++) if (S.idx[i * 4 + c] === i0 && S.wt[i * 4 + c] > 0) {
    const k = smooth(at.y + soft, at.y - soft, S.pos[i * 3 + 1]); if (k <= 0) continue;
    if (k >= 1) { S.idx[i * 4 + c] = i1; continue; }
    let f = 0; for (let e = 1; e < 4; e++) if (S.wt[i * 4 + e] < S.wt[i * 4 + f]) f = e;                  // the weakest slot carries the share
    if (f === c) continue; const w = S.wt[i * 4 + c], lost = S.wt[i * 4 + f]; S.idx[i * 4 + f] = i1; S.wt[i * 4 + f] = w * k + lost; S.wt[i * 4 + c] = w * (1 - k);
  }
}

// skin that was tied to the wrong joint: paws held by the root on the ground, and rump that swings with the thigh
function tidy(S, root, hips, trunk, feet) {
  const id = n => S.bones.findIndex(b => b.name === n), R = id(root), Tk = id(trunk), hp = hips.map(n => [id(n), S.bones[id(n)].getWorldPosition(V()).y]), ft = feet.map(n => [id(n), S.bones[id(n)].getWorldPosition(V())]);
  const low = hp[0][1] * 0.5, give = (i, c, k, to) => { const w = S.wt[i * 4 + c] * k; let t = -1; for (let e = 0; e < 4; e++) if (S.idx[i * 4 + e] === to && S.wt[i * 4 + e] > 0) t = e; if (t < 0) for (let e = 0; e < 4; e++) if (e !== c && (t < 0 || S.wt[i * 4 + e] < S.wt[i * 4 + t])) t = e;
    if (S.idx[i * 4 + t] !== to && S.wt[i * 4 + t] > 0.08) return; S.idx[i * 4 + t] = to; S.wt[i * 4 + t] += w; S.wt[i * 4 + c] -= w; };
  for (let i = 0; i < S.n; i++) { const x = S.pos[i * 3], y = S.pos[i * 3 + 1], z = S.pos[i * 3 + 2];
    if (y < low) { let best = ft[0][0], bd = 1e9; for (const [b, p] of ft) { const d = Math.hypot(p.x - x, p.z - z); if (d < bd) { bd = d; best = b; } }
      let s = 0; for (let c = 0; c < 4; c++) { if (S.idx[i * 4 + c] === R) S.wt[i * 4 + c] = 0; s += S.wt[i * 4 + c]; } if (s < 0.02) { S.idx[i * 4] = best; S.wt[i * 4] = 1; S.wt[i * 4 + 1] = S.wt[i * 4 + 2] = S.wt[i * 4 + 3] = 0; } else for (let c = 0; c < 4; c++) S.wt[i * 4 + c] /= s; }
    else for (const [b, hy] of hp) if (y > hy - 0.06) for (let c = 0; c < 4; c++) if (S.idx[i * 4 + c] === b && S.wt[i * 4 + c] > 0) give(i, c, smooth(hy - 0.06, hy + 0.1, y), Tk); }
}
// where neighbouring skin hangs on very different joints it tears into spikes: blend the weights there, and only there
function mend(S, ix, passes = 10, rings = 3) {              // stands alone: it also runs on a thread of its own
  const weld = new Map(), id = new Int32Array(S.n), first = [], {idx, wt} = S;
  for (let i = 0; i < S.n; i++) { const k = (Math.round(S.pos[i * 3] * 2e3) + 65536) * 17179869184 + (Math.round(S.pos[i * 3 + 1] * 2e3) + 65536) * 131072 + Math.round(S.pos[i * 3 + 2] * 2e3) + 65536; let w = weld.get(k); if (w === undefined) { w = first.length; weld.set(k, w); first.push(i); } id[i] = w; }
  // the neighbours of every point, in one flat list
  const N = first.length, from = new Uint32Array(N + 1); for (let k = 0; k < ix.length; k++) from[id[ix[k]] + 1] += 2; for (let i = 0; i < N; i++) from[i + 1] += from[i];
  const to = new Uint32Array(from[N]), end = from.slice(0, N); for (let k = 0; k < ix.length; k += 3) { const a = id[ix[k]], b = id[ix[k + 1]], c = id[ix[k + 2]]; to[end[a]++] = b; to[end[a]++] = c; to[end[b]++] = a; to[end[b]++] = c; to[end[c]++] = a; to[end[c]++] = b; }
  const near = a => new Set(to.subarray(from[a], from[a + 1])), of = (i, j) => { let s = 0; for (let c = 0; c < 4; c++) if (idx[i * 4 + c] === j) s += wt[i * 4 + c]; return s; };
  const diff = (p, q) => { let d = 0; for (let c = 0; c < 4; c++) { const j = idx[p * 4 + c]; let seen = false; for (let e = 0; e < c; e++) if (idx[p * 4 + e] === j) seen = true; if (!seen) d += Math.abs(of(p, j) - of(q, j)); } for (let c = 0; c < 4; c++) { const j = idx[q * 4 + c]; let seen = false; for (let e = 0; e < c; e++) if (idx[q * 4 + e] === j) seen = true; if (!seen && !of(p, j)) d += of(q, j); } return d; };
  let set = new Set(); for (let a = 0; a < N; a++) for (let k = from[a]; k < from[a + 1]; k++) { const b = to[k]; if (b > a && diff(first[a], first[b]) > 0.55) { set.add(a); set.add(b); } }
  for (let i = 0; i < rings; i++) { const more = new Set(set); for (const a of set) for (let k = from[a]; k < from[a + 1]; k++) more.add(to[k]); set = more; }
  // the weights as one flat table, a row for each point near a seam (those outside it are only read), a column for each bone
  const row = new Map(), rows = [], put = w => { if (!row.has(w)) { row.set(w, rows.length); rows.push(w); } }; for (const a of set) put(a); const M = rows.length, nb = []; for (let i = 0; i < M; i++) { const q = near(rows[i]); for (const j of q) put(j); nb.push(Uint32Array.from(q, j => row.get(j))); }
  const B = S.B; let W = new Float64Array(rows.length * B); rows.forEach((w, r) => { const i = first[w] * 4; for (let c = 0; c < 4; c++) W[r * B + idx[i + c]] += wt[i + c]; }); let X = W.slice();
  for (let p = 0; p < passes; p++) { for (let r = 0; r < M; r++) { const q = nb[r], k = 0.6 / (q.length || 1), o = r * B; for (let c = 0; c < B; c++) X[o + c] = W[o + c] * 0.4; for (let e = 0; e < q.length; e++) { const f = q[e] * B; for (let c = 0; c < B; c++) X[o + c] += W[f + c] * k; } } const t = W; W = X; X = t; }
  const best = new Map(); for (let r = 0; r < M; r++) { const top = []; for (let c = 0; c < B; c++) if (W[r * B + c] > 0) top.push([c, W[r * B + c]]); top.sort((x, y) => y[1] - x[1]); top.length = Math.min(4, top.length); best.set(rows[r], [top, top.reduce((q, e) => q + e[1], 0) || 1]); }
  for (let i = 0; i < S.n; i++) { const e = best.get(id[i]); if (e) for (let c = 0; c < 4; c++) { idx[i * 4 + c] = e[0][c] ? e[0][c][0] : 0; wt[i * 4 + c] = e[0][c] ? e[0][c][1] / e[1] : 0; } }
  return set.size;
}
let menders = null; const waiting = new Map(); let ticket = 0;
function blend(S, G) {                                      // the animal walks about at once; its smoother joints arrive a moment later
  const item = gardenDetail.find(d => d.mesh === S.sk), ix = (item ? item.levels[0] : S.sk.geometry).index.array, job = {n: S.n, B: S.bones.length, idx: S.idx, wt: S.wt, pos: S.pos};
  const here = () => { const k = mend(job, ix); for (const a of G.skins || []) a.needsUpdate = true; return k; };
  if (menders === null) try { menders = []; const url = URL.createObjectURL(new Blob([mend.toString() + ';onmessage = e => { const {id, job, ix} = e.data; mend(job, ix); postMessage({id, idx: job.idx, wt: job.wt}, [job.idx.buffer, job.wt.buffer]); };'], {type: 'text/javascript'}));
    for (let i = 0; i < Math.min(2, Math.max(1, (navigator.hardwareConcurrency || 2) - 1)); i++) { const w = new Worker(url); w.onmessage = e => { const f = waiting.get(e.data.id); waiting.delete(e.data.id); if (f) f.done(e.data); }; w.onerror = () => { menders = []; for (const f of waiting.values()) f.here(); waiting.clear(); }; menders.push(w); }
  } catch { menders = []; }
  if (!menders.length) return here();
  const id = ++ticket; waiting.set(id, {here, done: r => { S.idx.set(r.idx); S.wt.set(r.wt); for (const a of G.skins || []) a.needsUpdate = true; BS.mended = (BS.mended || 0) + 1; }});
  menders[id % menders.length].postMessage({id, ix, job: {...job, idx: S.idx.slice(), wt: S.wt.slice()}}); return -1;
}
/* ---------- the body ---------- */
function make(g, o) {
  let sk = null; g.traverse(x => { if (x.isSkinnedMesh && !sk) sk = x; }); if (!sk) return null;
  const mi = mixers.findIndex(m => { let hit = false; m.getRoot().traverse(x => { if (x === sk) hit = true; }); return hit; });
  if (mi >= 0) { mixers[mi].stopAllAction(); mixers.splice(mi, 1); }
  const yaw = g.rotation.y, at = g.position.clone(); g.position.set(0, 0, 0); g.rotation.set(0, 0, 0); g.updateMatrixWorld(true);
  if (o.repair) { const S = openSkin(sk); const t0 = performance.now(), G = sk.geometry.userData; if (G.skinned) S.n = 0; const n = o.repair(S); let k = 0; /* a copy only needs the bones: its skin is already mended */ if (G.skinned) { S.idx = G.skinned[0]; S.wt = G.skinned[1]; } else { G.skinned = [S.idx, S.wt]; G.skins = []; k = blend(S, G); } (BS.fixed ||= []).push([n, k, Math.round(performance.now() - t0) + 'ms']); closeSkin(S); g.updateMatrixWorld(true); }
  const bones = sk.skeleton.bones, B = n => bones.find(b => b.name === n), W = b => b.getWorldPosition(V());
  const it = {g, o, sk, bones, x: at.x, z: at.z, yaw, v: 0, want: 0, wv: 0, beat: Math.random(), ph: Math.random() * 9, y: 0, vy: 0, tx: null, tz: null, face: null,
    p: {lie: 0, bow: 0, rear: 0, roll: 0, head: 0, look: 0, loose: 0, wag: 0}, to: {lie: 0, bow: 0, rear: 0, roll: 0, head: 0, look: 0}, gal: 0, lean: 0, slope: 0};
  it.root = B(o.root); it.spine = o.spine.map(B); it.neck = o.neck.map(B); it.tail = (o.tail || []).map(B);
  (o.straight || []).forEach(([n, a, ax]) => turnWorld(B(n), q1.setFromAxisAngle(ax === 'x' ? V(1, 0, 0) : UP, a)));   // sculpted looking aside: set it straight
  it.legs = o.legs.map(([names, side, front]) => {
    const c = names.map(n => n && B(n)), l = {scap: c.length > 4 ? c[0] : null, front, side}; [l.a, l.b, l.c, l.e] = c.slice(-4);
    const e = W(l.e), k = W(l.c); l.hi = e.y; l.home = V(e.x, 0, front ? mix(W(l.a).z, e.z, 0.6) : e.z); l.M = k.clone().sub(e); l.a0 = W(l.a);
    l.eq = l.e.getWorldQuaternion(Qn()); l.cq = null; l.off = 0; l.plant = V(); l.foot = V(); l.from = V(); l.air = 0; l.fa = 0; l.k = 1; l.now = V(); return l;
  });
  if (o.base) {                                             // sculpted standing up: on all fours it leans forward from the hips, on to its hands
    const hip = it.legs.filter(l => !l.front).reduce((q, l) => q.add(l.a0), V()).multiplyScalar(0.5);
    for (const l of it.legs) { l.e0 = W(l.e); if (!l.front) continue; l.a0.sub(hip).applyAxisAngle(V(1, 0, 0), o.base).add(hip); l.home.set(l.a0.x * o.spread, 0, l.a0.z + o.handZ); l.hi = o.handHi; }
  }
  it.rest = bones.map(b => [b, b.quaternion.clone(), b.position.clone()]); it.rootM = it.root.matrixWorld.clone();
  it.hip = it.legs.filter(l => !l.front).reduce((s, l) => s.add(l.a0), V()).multiplyScalar(0.5); it.sho = it.legs.filter(l => l.front).reduce((s, l) => s.add(l.a0), V()).multiplyScalar(0.5);
  it.L = it.hip.y; g.position.copy(at); g.rotation.y = yaw; g.updateMatrixWorld(true);
  for (const l of it.legs) { homeOf(it, l, 0, l.plant); l.foot.copy(l.plant); }
  BS.list.push(it); return it;
}
function homeOf(it, l, ahead, out) {                         // where this foot belongs under the body, now or a moment from now
  const y = it.yaw + it.wv * ahead, p = it.p, up = l.front ? p.lie * it.o.lieFront + p.bow * it.o.bowFront : p.lie * it.o.lieHind;
  out.set(l.home.x * (1 + p.lie * 0.25), 0, l.home.z + up).applyAxisAngle(UP, y); const m = it.yaw + it.wv * ahead / 2;
  out.x += it.x + Math.sin(m) * it.v * ahead; out.z += it.z + Math.cos(m) * it.v * ahead; return out;
}
// one leg: a, b, c are bent so that the foot e comes to G. fwd says which way is forward for the body
const A = V(), Bp = V(), C = V(), D = V(), K = V(), P0 = V(), G2 = V();
function solve(it, l, G, qBody, fold, flat) {
  const fwd = t3.set(0, 0, 1).applyQuaternion(qBody).clone(), side = V(1, 0, 0).applyQuaternion(qBody);
  if (l.scap) {                                             // the shoulder blade swings with the leg
    l.a.getWorldPosition(A); D.copy(G).sub(A); const reach = clamp(D.dot(fwd) / it.L, -0.7, 0.7); turnWorld(l.scap, q1.setFromAxisAngle(side, -reach * 0.38)); }
  l.a.getWorldPosition(A);
  // the lowest segment keeps its own slant; folded in the swing, laid flat when the animal lies down
  D.copy(G).sub(A); const along0 = D.dot(fwd) / it.L; let tilt = l.front ? fold * 1.15 + along0 * -0.25 : fold * 0.7 - along0 * 0.35;
  G2.copy(l.M).applyQuaternion(qBody).applyAxisAngle(side, tilt - flat * (l.front ? 1.2 : 0.75)); G2.add(G);
  l.b.getWorldPosition(Bp); l.c.getWorldPosition(C);
  const l1 = A.distanceTo(Bp), l2 = Bp.distanceTo(C); D.copy(G2).sub(A); let d = D.length(); const far = (l1 + l2) * 0.9995, soft = far * 0.03, near = far - soft;
  if (d > near) d = near + soft * (1 - Math.exp(-(d - near) / soft)); d = Math.max(d, Math.abs(l1 - l2) * 1.05); D.normalize();
  const al = (l1 * l1 - l2 * l2 + d * d) / (2 * d), out = Math.sqrt(Math.max(0, l1 * l1 - al * al)), bend = (l.front ? -1 : 1) * (it.o.flip || 1);      // elbows point back, knees forward (a horse's rig starts lower: knee forward, hock back)
  K.copy(fwd).multiplyScalar(bend); if (it.o.sprawl) K.addScaledVector(side, Math.sign(l.home.x) * it.o.sprawl); K.addScaledVector(D, -D.dot(K)).normalize();
  P0.copy(A).addScaledVector(D, al).addScaledVector(K, out);
  turnWorld(l.a, q1.setFromUnitVectors(t1.copy(Bp).sub(A).normalize(), t2.copy(P0).sub(A).normalize()));
  l.b.getWorldPosition(Bp); l.c.getWorldPosition(C); P0.copy(A).addScaledVector(D, d);
  turnWorld(l.b, q1.setFromUnitVectors(t1.copy(C).sub(Bp).normalize(), t2.copy(P0).sub(Bp).normalize()));
  l.c.getWorldPosition(C); l.e.getWorldPosition(P0); turnWorld(l.c, q1.setFromUnitVectors(t1.copy(P0).sub(C).normalize(), t2.copy(G).sub(C).normalize()));
  if (it.o.base && l.loose > 0.5) return;                   // a free hand simply follows its arm
  q1.setFromAxisAngle(side, fold * (it.o.toe ?? 0.9)).multiply(qBody).multiply(l.eq); l.e.parent.getWorldQuaternion(qp).invert(); l.e.quaternion.copy(qp).multiply(q1); l.e.updateMatrixWorld(true);
}
const qYaw = Qn(), qB = Qn(), qL = Qn(), Dm = new T.Matrix4(), pv = V();
BS.pose = (it, dt) => {
  const {o, p, g} = it, fast = smooth(o.trot, o.run, it.v); it.ph += dt; it.gal += (fast - it.gal) * Math.min(1, dt * 5);
  for (const k of ['lie', 'bow', 'rear', 'head', 'look']) p[k] = damp(p[k], it.to[k], k === 'lie' ? 2.2 : k === 'rear' ? 3 : k === 'look' ? 3.5 : 4, dt);
  p.roll = damp(p.roll, it.to.roll, 3.2, dt);
  const S = o.stride + it.v * o.strideV, duty = mix(o.duty, o.dutyRun, smooth(o.trot * 0.7, o.run, it.v)), gait = it.v > o.run * 0.8 ? o.gallop : it.v > o.trot ? o.trotOff : o.walkOff;
  const moving = it.v > 0.12, ve = Math.max(it.v, 0.6), Tm = S / ve; if (moving) it.beat += dt / Tm;       // setting off slowly still means whole steps
  if (it.y > 0 || it.vy > 0) { it.y += it.vy * dt; it.vy -= 9.8 * dt; if (it.y <= 0) { it.y = 0; it.vy = 0; } }
  const jump = it.y > 0.02;
  /* the feet */
  let stepping = it.legs.filter(l => l.step).length;
  it.legs.forEach((l, i) => {
    l.off += wrap((gait[i] - l.off) * TAU) / TAU * Math.min(1, dt * 4);
    if (jump) { l.air = 2; l.step = 0; return; }
    if (l.air === 2) { homeOf(it, l, 0.02, l.plant); l.foot.copy(l.plant); l.fa = 0; l.air = 0; }        // landed
    const f = frac(it.beat + l.off), ground = !(l.front && p.rear > 0.25);
    if (moving && ground) {
      l.step = 0;
      if (f < duty) { if (l.air) { l.plant.copy(l.foot); l.air = 0; } l.foot.copy(l.plant); l.fa = 0; l.k = 1; homeOf(it, l, 0, t1); const q = t1.distanceTo(l.plant), far = it.L * mix(0.4, 0.56, clamp(it.v / 3, 0, 1)); if (q > far) { l.plant.lerp(t1, 1 - far / q); l.foot.copy(l.plant); } }
      else {
        const k = (f - duty) / (1 - duty); if (!l.air) { l.air = 1; l.from.copy(l.foot); l.f0 = l.fa; l.k0 = k; }
        const kk = clamp((k - l.k0) / Math.max(0.05, 1 - l.k0), 0, 1), e = ease(kk); homeOf(it, l, ((1 - k) * (1 - duty) + duty / 2) * Tm, t1);
        l.foot.lerpVectors(l.from, t1, e); l.fa = l.f0 * (1 - e) + Math.sin(Math.PI * kk) ** 1.5 * mix(o.lift, o.liftRun, it.gal); l.k = kk;
      }
    } else if (ground) {                                    // standing: a foot that is out of place takes one quiet step, one foot at a time
      homeOf(it, l, 0, t1); const far = t1.distanceTo(l.foot);
      if (!l.step && (l.air || (far > it.L * 0.09 && !stepping) || (far > it.L * 0.22 && stepping < 2))) { l.step = 0.001; l.from.copy(l.foot); l.f0 = l.fa; stepping++; l.air = 0; }
      if (l.step) { l.step = Math.min(1, l.step + dt / mix(0.34, 0.2, clamp(Math.abs(it.wv), 0, 1))); const e = ease(l.step); l.foot.lerpVectors(l.from, t1, e); l.fa = l.f0 * (1 - e) + Math.sin(Math.PI * l.step) * o.lift * 0.7; l.k = l.step; if (l.step >= 1) { l.step = 0; l.plant.copy(l.foot); l.fa = 0; } }
      else l.plant.copy(l.foot);
    } else { homeOf(it, l, 0, l.foot); l.plant.copy(l.foot); l.fa = 0; l.air = 1; }
  });
  /* the trunk */
  const H = it.ground || height, gy = H(it.x, it.z), sx = Math.sin(it.yaw), cz = Math.cos(it.yaw), ln = it.sho.z - it.hip.z;
  it.slope = damp(it.slope, clamp(Math.atan2(H(it.x + sx * it.sho.z, it.z + cz * it.sho.z) - H(it.x + sx * it.hip.z, it.z + cz * it.hip.z), ln), -(o.tilt || 0.5), o.tilt || 0.5), 6, dt);
  it.lean = damp(it.lean, clamp(-it.wv * it.v * 0.035, -0.2, 0.2), 5, dt);
  const b = it.beat * TAU, w = moving ? 1 - it.gal : 0, r = it.gal, breath = Math.sin(it.ph * 1.9) * 0.004 * it.L, still = 1 - Math.min(1, it.v * 3);
  const lift = -it.L * (o.crouch ?? 0.035) * (1 - p.lie) - p.lie * o.belly + p.roll / Math.PI * 0.06 + Math.cos(b * 2) * 0.012 * it.L * w + Math.sin(b + 0.6) * 0.05 * it.L * r - 0.04 * it.L * r + breath * still + it.y;
  const bp = o.base || 0, pitch = bp - it.slope + p.bow * o.bow - p.rear * o.rear + Math.sin(b + o.rock) * 0.07 * r + Math.sin(b * 2 + 0.7) * 0.008 * w + (jump ? clamp(-it.vy * 0.09, -0.3, 0.3) : 0) + Math.max(0, p.head) * o.dip;
  const roll = p.roll + it.lean + Math.sin(b) * 0.014 * w, waddle = o.waddle ? Math.sin(b) * o.waddle * w : 0;
  const hipK = bp ? 1 : clamp(p.bow + p.rear, 0, 1);
  Dm.makeTranslation(0, lift, 0);
  pv.set((it.hip.x + it.sho.x) / 2, it.hip.y, mix((it.hip.z + it.sho.z) / 2, it.hip.z, hipK));
  Dm.multiply(m1.makeTranslation(pv.x, pv.y, pv.z)).multiply(m1.makeRotationX(pitch)).multiply(m1.makeRotationY(waddle)).multiply(m1.makeTranslation(-pv.x, -pv.y, -pv.z));
  const ry = o.mid; Dm.multiply(m1.makeTranslation(pv.x, ry, 0)).multiply(m1.makeRotationZ(roll)).multiply(m1.makeTranslation(-pv.x, -ry, 0));
  g.position.set(it.x, gy, it.z); g.rotation.set(0, it.yaw, 0); g.updateMatrixWorld(true);
  for (const [bn, q, ps] of it.rest) { bn.quaternion.copy(q); bn.position.copy(ps); }
  m2.compose(g.position, qYaw.setFromAxisAngle(UP, it.yaw), t1.set(1, 1, 1)); it.now = (it.now || new T.Matrix4()).multiplyMatrices(m2, Dm);
  m1.multiplyMatrices(it.now, it.rootM); m2.copy(it.root.parent.matrixWorld).invert().multiply(m1); m2.decompose(it.root.position, it.root.quaternion, t1); g.updateMatrixWorld(true);
  qB.setFromRotationMatrix(it.now);
  const side = V(1, 0, 0).applyQuaternion(qB), up = bp ? UP : V(0, 1, 0).applyQuaternion(qB);
  it.spine.forEach((bn, i) => {
    turnWorld(bn, q1.setFromAxisAngle(side, Math.sin(b + o.rock + 1.4) * o.flex * r - p.bow * 0.06 + p.lie * 0.02));
    turnWorld(bn, q1.setFromAxisAngle(up, clamp(it.wv * 0.05, -0.09, 0.09) + (o.waddle ? Math.sin(b - (i + 1) * 0.6) * o.waddle * 1.1 * (w + r) : 0))); });
  /* neck and head: p.head lowers (+) or lifts (-), p.look turns */
  const nod = Math.sin(b * 2 + 0.9) * 0.02 * w - Math.sin(b + o.rock) * 0.05 * r, idle = Math.sin(it.ph * 0.4) * 0.05 * still, n = it.neck.length;
  const level = (p.rear * o.rear - bp - p.bow * o.bow) * 0.8 / n;
  it.neck.forEach((bn, i) => { turnWorld(bn, q1.setFromAxisAngle(side, p.head * o.neckDown / n * (o.neckW ? o.neckW[i] : 1) + nod + level + r * o.stretch / n)); turnWorld(bn, q1.setFromAxisAngle(up, (p.look + idle) / n)); });
  it.tail.forEach((bn, i) => {
    turnWorld(bn, q1.setFromAxisAngle(up, Math.sin(it.ph * (1.3 + it.gal * 5 + p.wag * 7) - i * 0.55) * (o.tailSway || 0.09) * (1 + p.wag) + (o.waddle ? -Math.sin(b - i * 0.5) * o.waddle * 1.2 * (w + r) : 0)));
    turnWorld(bn, q1.setFromAxisAngle(side, (r * (o.tailUp || 0) - p.rear * (o.tailRear || 0)) * (i < 3 ? 1 : 0.2))); });
  if (bp && it.tail.length) turnWorld(it.tail[0], q1.setFromAxisAngle(side, -(bp - p.rear * o.rear) * 1.05));
  if (o.extra) o.extra(it, dt, side, up);
  /* the legs */
  const free = clamp(Math.abs(p.roll) / 1.1, 0, 1);
  for (const l of it.legs) {
    const loose = Math.max(free, l.front ? smooth(0.2, 0.7, p.rear) : 0, jump ? 1 : 0, it.afloat || 0); l.loose = damp(l.loose || 0, loose, 12, dt); let G = l.now;
    G.set(l.foot.x, H(l.foot.x, l.foot.z) + l.hi + l.fa, l.foot.z);
    let fold = Math.sin(Math.PI * clamp(l.k, 0, 1)) * (l.fa > 0.005 ? 1 : 0) * mix(0.75, 1.1, it.gal);
    if (l.loose > 0.01) {                                   // off the ground: carried under the body, pawing
      const s = l.side, f = l.front, wv = it.ph * (free > 0.4 ? 5 : 2.4) + s * 1.6 + (f ? 0 : 2), jmp = jump ? 1 : 0;
      t1.set(l.home.x, l.hi + it.L * (f ? o.tuck + jmp * 0.05 : o.tuck * 0.8), l.home.z + it.L * (jmp ? (f ? 0.3 : -0.38) : f ? 0.12 : 0.1));
      if (bp) t1.copy(l.e0);
      if (!jmp) { t1.y += Math.sin(wv) * it.L * 0.07; t1.z += Math.cos(wv * 0.8) * it.L * 0.08; }
      if (f && it.waveArm === s) { t1.y += it.L * 0.95; t1.z += it.L * 0.1; t1.x += s * it.L * (0.1 + 0.3 * Math.sin(it.ph * 9)); }
      if (it.afloat > 0.01) { const w = it.o.swim, ph = it.ph * (1.6 + it.v * w.beat) + (f ? 0 : 1.6) + (s > 0 ? 0 : Math.PI); t1.lerp(t2.set(l.home.x * w.wide, l.hi + it.L * (w.up + Math.sin(ph) * w.kick * (0.3 + Math.min(1, it.v))), l.home.z + it.L * ((f ? w.fore : w.hind) + Math.cos(ph) * w.kick * (0.3 + Math.min(1, it.v)))), it.afloat); }      // swimming
      t1.applyMatrix4(it.now); G.lerp(t1, l.loose); fold = mix(fold, f ? 0.8 : 0.4, l.loose); }
    qL.copy(qYaw).slerp(qB, Math.max(l.loose, 0.35 * (1 - p.lie))); solve(it, l, G, qL, fold, p.lie * (1 - l.loose) * (o.flat ?? 1));
    if (BS.log) BS.log(it, l, l.air || l.step ? 1 : 0, l.e.getWorldPosition(V()), G);
  }
};

/* ---------- going somewhere: steer round what stands in the way ---------- */
function move(it, dt) {
  const {o} = it; let want = it.want, turn = 0;
  if (it.tx !== null) {
    let dx = it.tx - it.x, dz = it.tz - it.z; const d = Math.hypot(dx, dz); it.left = d; dx /= d || 1; dz /= d || 1;
    for (const [x, z, r] of it.avoid || []) { const ax = it.x - x, az = it.z - z, q = Math.hypot(ax, az), k = r + 0.9 + it.v * 0.35; if (q < k && q > 0.01) { const f = (k - q) / k * 2.6; dx += ax / q * f + az / q * f * 0.6; dz += az / q * f - ax / q * f * 0.6; } }
    turn = wrap(Math.atan2(dx, dz) - it.yaw); if (d < Math.max(0.35, it.v * 0.3) && !it.chase) { it.tx = null; want = 0; }
    if (!it.chase) want = Math.min(want, 0.25 + d * 1.1); want *= Math.max(0.3, Math.cos(clamp(turn, -1.4, 1.4)));
  } else { want = 0; if (it.face !== null) turn = wrap(it.face - it.yaw); if (Math.abs(turn) < 0.06) turn = 0; }
  if (it.p.lie > 0.25 || it.p.bow > 0.35 || Math.abs(it.p.roll) > 0.2) { want = 0; turn = 0; }
  if (it.y > 0) want = it.v;                                // nothing to push against in the air
  it.v = damp(it.v, want, want > it.v ? o.push : 3.2, dt); if (it.v < 0.02 && want < 0.05) it.v = 0;
  const rate = clamp(turn * 3, -1, 1) * mix(o.turn, o.turnRun, smooth(1, o.run, it.v)) * mix(0.6, 1, clamp(it.v * 1.5, 0, 1)) * (it.y > 0 ? 0.3 : 1); it.wv = damp(it.wv, rate, 7, dt);
  it.yaw = wrap(it.yaw + it.wv * dt); it.x += Math.sin(it.yaw) * it.v * dt; it.z += Math.cos(it.yaw) * it.v * dt;
}
const go = (it, x, z, v) => { it.tx = x; it.tz = z; it.want = v; it.face = null; it.chase = false; it.left = 99; };
const stop = it => { it.tx = null; it.want = 0; it.chase = false; };
const toward = (it, x, z) => Math.atan2(x - it.x, z - it.z), leap = (it, v) => { if (it.y <= 0 && it.p.lie < 0.1 && near(it, 60)) { it.vy = v; it.y = 0.021; } };
const lookAt = (it, x, z, max = 1.1) => { const a = wrap(toward(it, x, z) - it.yaw); it.to.look = Math.abs(a) < 2.2 ? clamp(a, -max, max) : 0; };
const plain = it => { Object.assign(it.to, {lie: 0, bow: 0, rear: 0, roll: 0, head: 0, look: 0}); it.p.wag = 0; };
const apart = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), mine = it => Math.hypot(me.x - it.x, me.z - it.z);

/* ---------- voices ---------- */
const dest = (it, vol, far) => { const d = mine(it); if (HELL.in || d > far || !audio()) return null; const o = out(vol * (1 - d / far) ** 1.5); o.far = d / far; return o; };
function roar(it) { const d = dest(it, 0.75, 60); if (!d || (window.WILD && WILD.say('lion', d))) return; const t = AC.currentTime; voice(t, 2.1, [88, [128, 0.25], [104, 0.6], [58, 1]], [23, 16], 0.8, d); voice(t + 0.02, 1.9, [61, [84, 0.3], [47, 1]], [17, 12], 0.7, d); hiss(t, 1.8, 420, 0.8, 0.35, d); for (let i = 0; i < 3; i++) voice(t + 2.4 + i * 0.62, 0.36, [74, [52, 1]], [20, 9], 0.45 - i * 0.1, d); }
function purr(it) { const d = dest(it, 0.5, 9); if (!d || (window.WILD && WILD.say('purr', d))) return; const t = AC.currentTime; for (let i = 0; i < 26; i++) hiss(t + i * 0.085, 0.07, 130 + (i % 13) * 3, 1.6, 0.5, d); }
function huff(it, hi) { const d = dest(it, 0.35, 22); if (!d) return; hiss(AC.currentTime, 0.18, hi ? 900 : 380, 0.8, 0.5, d); }
function bleat(it) { const d = dest(it, 0.22, 26); if (!d || (window.WILD && WILD.say('deer', d))) return; voice(AC.currentTime, 0.34, [420, [560, 0.3], [390, 1]], [16, 26], 0.5, d); }

/* ---------- the lion and his deer: the peace before the fall. They stroll, graze, rest side by side, chase each other in turn, and make up ---------- */
const PR = BS.pride = {act: '', t: 0, c: [42.5, -43], r: 8};
const spot = (r = PR.r) => { for (let i = 0; i < 20; i++) { const a = Math.random() * TAU, q = Math.sqrt(Math.random()) * r, x = PR.c[0] + Math.cos(a) * q, z = PR.c[1] + Math.sin(a) * q; if (onLand(x, z, 1) && !(PR.av || []).some(p => Math.hypot(p[0] - x, p[1] - z) < p[2] + 1)) return [x, z]; } return PR.c.slice(); };
const beside = (a, b, d) => { const y = Math.atan2(b.x - a.x, b.z - a.z); return [a.x + Math.sin(y) * d, a.z + Math.cos(y) * d]; };
const ORDER = ['stroll', 'invite', 'chase', 'swap', 'flop', 'nuzzle', 'rest', 'stretch', 'roar', 'stroll', 'drink', 'graze'];
let L = null, D2 = null;
function begin(act) {
  PR.act = act; PR.t = 0; PR.n = 0; PR.go = false; plain(L); plain(D2); if (act !== 'chase' && act !== 'swap') { stop(L); stop(D2); }
  PR.len = {stroll: rnd(12, 18), invite: 5, chase: rnd(11, 15), swap: rnd(9, 13), flop: 9, nuzzle: 11, rest: rnd(16, 24), stretch: 5, roar: 11, drink: 20, graze: rnd(9, 14), pet: 12}[act];
}
function flee(run, hunt, dt, vr, vh) {                      // one runs along a wavering ring and darts aside, the other comes after
  const a = Math.atan2(run.z - PR.c[1], run.x - PR.c[0]), R = PR.r * (0.72 + 0.24 * Math.sin(PR.t * 1.1)); PR.turnIn = (PR.turnIn ?? 3) - dt;
  const gap = apart(run, hunt); if (PR.turnIn < 0) { PR.turnIn = rnd(2.5, 5); if (gap > 3) PR.dir = -(PR.dir || 1); }
  const b = a + (PR.dir ||= 1) * 0.75; run.tx = PR.c[0] + Math.cos(b) * R; run.tz = PR.c[1] + Math.sin(b) * R; run.chase = hunt.chase = true;
  run.want = vr * (gap < 2.6 ? 1.18 : gap > 6 ? 0.72 : 1); hunt.want = vh * (gap < 2 ? 0.7 : 1);
  hunt.tx = run.x + Math.sin(run.yaw) * run.v * 0.35; hunt.tz = run.z + Math.cos(run.yaw) * run.v * 0.35; lookAt(hunt, run.x, run.z, 0.5); hunt.face = null; run.face = null;
  return gap;
}
function pride(dt) {
  PR.t += dt; const t = PR.t, near = Math.min(mine(L), mine(D2)); L.p.wag = 0;
  for (const k of [L, D2]) { const other = k === L ? D2 : L; k.avoid = PR.act === 'nuzzle' || PR.act === 'flop' ? PR.av : [...PR.av, [other.x, other.z, 0.5], [me.x, me.z, 0.6]]; if (PR.act === 'pet') k.avoid = PR.av; }
  const wander = (k, v, pause) => { if (k.tx === null) { k.wait = (k.wait ?? rnd(0, 1.5)) - dt; if (k.wait <= 0) { k.wait = rnd(...pause); go(k, ...spot(), v); } } };
  const eat = (k, on) => { k.to.head = on && k.tx === null && k.v < 0.1 ? ((k.ph % 7) < 5.2 ? 1 + Math.sin(k.ph * 5) * 0.03 : 0.1) : 0; };
  switch (PR.act) {
    case 'stroll': wander(L, 0.95, [1.5, 4]); wander(D2, 0.85, [2.5, 5]); eat(D2, true); if (L.tx === null) lookAt(L, D2.x, D2.z); else L.to.look = 0; break;
    case 'graze': wander(D2, 0.7, [4, 7]); eat(D2, true); if (t < 1) go(L, ...spot(4), 0.9); else if (L.tx === null) { L.to.lie = t < PR.len - 2.5 ? 1 : 0; lookAt(L, D2.x, D2.z); } break;
    case 'invite': {                                        // the lion comes close and bows: will you play?
      if (apart(L, D2) > 3.6 && !PR.go) { go(L, ...beside(D2, L, 3), 2.2); D2.face = toward(D2, L.x, L.z); lookAt(D2, L.x, L.z); PR.t = Math.min(t, 0.5); PR.late = (PR.late || 0) + dt; if (PR.late > 9) PR.go = true; break; }
      if (!PR.go) { PR.go = true; PR.late = 0; stop(L); PR.t = 0.5; huff(L); } L.face = toward(L, D2.x, D2.z); D2.face = toward(D2, L.x, L.z); lookAt(D2, L.x, L.z);
      L.to.bow = t > 1 && t < 3.6 ? 1 : 0; L.p.wag = 1; if (t > 2.3 && PR.n < 1 || t > 3.4 && PR.n < 2) { PR.n++; leap(D2, 2.1); bleat(D2); } break; }
    case 'chase': { const gap = flee(D2, L, dt, 5.3, 5.5); PR.hop = (PR.hop ?? 1.5) - dt; if (PR.hop < 0 && D2.v > 3) { PR.hop = rnd(1.2, 2.8); leap(D2, rnd(2.6, 3.5)); } if (gap < 1.7 && t > 5 && !PR.n) { PR.n = 1; huff(L); PR.len = t + 0.4; } break; }
    case 'swap': { const gap = flee(L, D2, dt, 4.6, 4.7); PR.hop = (PR.hop ?? 1.5) - dt; if (PR.hop < 0 && D2.v > 3) { PR.hop = rnd(2, 3.5); leap(D2, rnd(2, 2.8)); } if (gap < 1.9 && t > 5) PR.len = Math.min(PR.len, t + 0.5); break; }
    case 'flop': {                                          // out of breath: he throws himself on his back, paws in the air, and the deer hops round him
      stop(L); L.to.lie = t > 0.6 && t < 7.6 ? 1 : 0; L.to.roll = t > 2 && t < 6.4 ? 2.75 + Math.sin(t * 2.2) * 0.25 : 0; L.to.head = 0; if (PR.n < 1 && t > 2.4) { PR.n = 1; huff(L); }
      const a = Math.atan2(D2.x - L.x, D2.z - L.z) + 0.8; if (t < 6) { go(D2, L.x + Math.sin(a) * 3.1, L.z + Math.cos(a) * 3.1, 1.9); if (PR.n < 3 && t > 1.6 + PR.n * 1.5) { PR.n++; leap(D2, 2.2); } } else { stop(D2); D2.face = toward(D2, L.x, L.z); } break; }
    case 'nuzzle': {                                        // head to head
      const d = apart(L, D2); if (d > PR.touch + 0.15 && !PR.go) { L.face = toward(L, D2.x, D2.z); if (d > PR.touch + 0.5) go(D2, ...beside(L, D2, PR.touch), 1); else { D2.want = 0.4; D2.tx = L.x; D2.tz = L.z; D2.chase = true; } if (t > 7) begin('stretch'); PR.len = t + 5; break; }
      if (!PR.go) { PR.go = true; PR.at = t; stop(D2); purr(L); } L.face = toward(L, D2.x, D2.z); D2.face = toward(D2, L.x, L.z);
      const s = Math.sin((t - PR.at) * 1.7); L.to.look = 0.22 * s; L.to.head = 0.12 + 0.1 * Math.sin((t - PR.at) * 1.1); D2.to.look = 0.26 * s; D2.to.head = 0.42 + 0.08 * s; break; }
    case 'rest':                                            // the lion lies down, and the deer lies down beside him
      if (t > 0.8) L.to.lie = t < PR.len - 2 ? 1 : 0; lookAt(L, near < 12 ? me.x : D2.x, near < 12 ? me.z : D2.z, 0.8);
      if (!PR.go && t > 1) { PR.go = true; const y = L.yaw + Math.PI / 2; go(D2, L.x + Math.sin(y) * 1.5 - Math.sin(L.yaw) * 0.2, L.z + Math.cos(y) * 1.5 - Math.cos(L.yaw) * 0.2, 1); }
      if (PR.go && D2.tx === null && t > 2) { D2.face = L.yaw; if (Math.abs(wrap(L.yaw - D2.yaw)) < 0.25 || t > 9) D2.to.lie = t < PR.len - 3 ? 1 : 0; D2.to.look = Math.sin(t * 0.5) * 0.5; } break;
    case 'stretch': L.to.bow = t > 0.6 && t < 3.6 ? 0.9 : 0; L.to.head = t > 1 && t < 3.4 ? -0.4 : 0; wander(D2, 0.8, [2, 4]); eat(D2, true); break;
    case 'roar': L.to.head = t > 0.8 && t < 9.6 ? -0.6 - Math.max(0, Math.sin((t - 1.1) * 3.3)) * 0.18 : t < 0.8 ? 0.2 : 0; if (t > 1 && !PR.n) { PR.n = 1; roar(L); } lookAt(D2, L.x, L.z); if (t > 1.2 && PR.n < 2) { PR.n = 2; leap(D2, 1.3); } break;
    case 'drink': {                                         // down to the stream together
      if (!PR.go) { PR.go = true; go(L, PR.bank[0], PR.bank[1] - 1.1, 2.1); go(D2, PR.bank[0], PR.bank[1] + 1.1, 2); }
      for (const k of [L, D2]) if (k.tx === null && t > 1) { k.face = -Math.PI / 2; k.to.head = Math.abs(wrap(k.face - k.yaw)) < 0.3 && t < PR.len - 1.5 ? 1 + Math.sin(k.ph * 6) * 0.03 : 0; } else if (t < PR.len - 6) PR.len = Math.max(PR.len, Math.min(40, t + 8)); break; }
    case 'pet': L.face = toward(L, me.x, me.z); stop(L); lookAt(L, me.x, me.z); if (t < 2.2) L.to.head = 0.3; else { L.to.lie = t < 10.5 ? 1 : 0; L.to.roll = t > 4.5 && t < 9 ? 2.6 + Math.sin(t * 2) * 0.25 : 0; }
      if (PR.n < 4 && t > PR.n * 2.3) { PR.n++; purr(L); } D2.face = toward(D2, L.x, L.z); lookAt(D2, L.x, L.z); break;
  }
  if (t > PR.len) { const i = PR.i = ((PR.i ?? -1) + 1) % ORDER.length; begin(ORDER[i]); }
  for (const k of [L, D2]) { const d = Math.hypot(k.x - PR.c[0], k.z - PR.c[1]); if (d > PR.r + (PR.act === 'drink' ? 40 : 12)) go(k, ...PR.c, 1.2); }
}

/* ---------- the lizard: low on four legs, and now and then up on two to look about, wave, and walk a little like a man ---------- */
const LZ = BS.lizard = {t: 0, act: 'walk', len: 6}; let Z = null;
function lizard(dt) {
  LZ.t += dt; const t = LZ.t, next = (a, l) => { LZ.act = a; LZ.t = 0; LZ.len = l; plain(Z); stop(Z); Z.waveArm = 0; Z.up = 0; };
  const roam = (v, r) => { for (let i = 0; i < 12; i++) { const a = Math.random() * TAU, x = LZ.home[0] + Math.cos(a) * r, z = LZ.home[1] + Math.sin(a) * r; if (onLand(x, z, 1) && !(FOUNTAINS.inRiver && FOUNTAINS.inRiver(x, z))) return go(Z, x, z, v); } };
  if (LZ.act === 'walk') { if (Z.tx === null) { if (t < 0.2 || Math.random() < dt * 0.8) roam(Math.random() < 0.25 ? 1.7 : 0.6, rnd(1.5, 4.5)); } Z.to.head = Math.sin(t * 0.7) * 0.15; if (Z.tx === null) Z.to.look = Math.sin(t * 0.9) * 0.6; else Z.to.look = 0; if (t > LZ.len && Z.v < 0.05) { next(LZ.force || Math.random() < 0.7 ? 'stand' : 'bask', rnd(7, 11)); LZ.force = false; } }
  else if (LZ.act === 'bask') { Z.to.lie = t < LZ.len - 1.5 ? 1 : 0; Z.to.head = -0.35; Z.to.look = Math.sin(t * 0.6) * 0.5; if (t > LZ.len) next('walk', rnd(8, 14)); }
  else {                                                    // up on two legs
    Z.to.rear = t < LZ.len - 1.3 ? 1 : 0; const close = mine(Z) < 9; if (close) lookAt(Z, me.x, me.z, 0.8); else Z.to.look = Math.sin(t * 1.1) * 0.7;
    if (close && t < 3) Z.face = toward(Z, me.x, me.z); Z.waveArm = t > 1.6 && t < 4 ? 1 : 0; if (t > 4.2 && !Z.up && Z.p.rear > 0.8) { Z.up = 1; roam(0.45, 2.5); } if (t > LZ.len - 1.6) stop(Z);
    if (t > LZ.len) next('walk', rnd(8, 14)); }
}

/* ---------- the elephant and her calf, the bear and her cub, the boar with his piglets ---------- */
const HERD = BS.herd = []; let piglets = [];
const scaled = (o, k) => { const q = Object.assign({}, o); for (const n of ['stride', 'lift', 'liftRun', 'belly', 'lieFront', 'lieHind', 'bowFront', 'mid', 'girth']) q[n] = o[n] * k; for (const n of ['strideV', 'trot', 'run', 'push']) q[n] = o[n] * Math.sqrt(k); q.turn = o.turn / Math.sqrt(k); q.k = k; return q; };
function moo(it, hi = 1) { const d = dest(it, 0.6, 55); if (!d || (window.WILD && WILD.say('cow', d, hi))) return; const t = AC.currentTime; voice(t, 1.7, [118 * hi, [150 * hi, 0.18], [172 * hi, 0.55], [128 * hi, 1]], [9, 14], 0.8, d); hiss(t, 1.5, 420 * hi, 0.8, 0.12, d); }
function baa(it, hi = 1) { const d = dest(it, 0.4, 34); if (!d || (window.WILD && WILD.say('sheep', d, hi))) return; voice(AC.currentTime, 0.75, [300 * hi, [345 * hi, 0.2], [285 * hi, 1]], [10, 42], 0.6, d); }
function trumpet(it, hi = 1) { const d = dest(it, 0.6, 60); if (!d || (window.WILD && WILD.say('elephant', d, hi))) return; const t = AC.currentTime; voice(t, 1.3, [330 * hi, [560 * hi, 0.25], [610 * hi, 0.6], [380 * hi, 1]], [34, 60], 0.7, d); hiss(t, 1.2, 1500 * hi, 1.2, 0.3, d); }
function growl(it, hi = 1) { const d = dest(it, 0.55, 28); if (!d || (window.WILD && WILD.say('bear', d, Math.min(hi, 1.6)))) return; const t = AC.currentTime; voice(t, 1.1, [95 * hi, [120 * hi, 0.3], [70 * hi, 1]], [24, 22], 0.8, d); hiss(t, 1, 300 * hi, 0.8, 0.3, d); }
function grunt(it) { const d = dest(it, 0.5, 20); if (!d || (window.WILD && WILD.say('boar', d))) return; const t = AC.currentTime; for (let i = 0; i < 3; i++) voice(t + i * 0.22, 0.14, [105, [80, 1]], [40, 30], 0.7, d); }
// the trunk: eight joints hanging down. T.a lifts it forward, T.c curls the tip in towards the mouth, T.r lets the tip down to the grass
const spray = {p: null, P: [], on: 0};
function trunkPose(it, dt, side, up) {
  const T0 = it.trunk ||= {b: [20, 21, 22, 23, 24, 25, 26, 27].map(i => it.bones.find(b => b.name === 'bone_' + i)), e: ['tripoHead_2', 'bone_17'].map(n => it.bones.find(b => b.name === n)), a: 0, c: 0, r: 0, ta: 0, tc: 0, tr: 0, ear: 0};
  for (const k of ['a', 'c', 'r']) T0[k] = damp(T0[k], T0['t' + k], 2.6, dt); const ph = it.ph, w = Math.min(1, it.v);
  T0.b.forEach((b, i) => { const q = i / 7, sw = Math.sin(ph * 0.9 - i * 0.45) * 0.035 + Math.sin(it.beat * TAU - i * 0.4) * 0.03 * w;
    turnWorld(b, q1.setFromAxisAngle(side, -T0.a * (i < 1 ? 0.75 : i < 5 ? 0.5 : 0.2) + T0.c * (0.1 + q * 0.42) - T0.r * (i > 4 ? 0.62 : -0.03) + Math.sin(ph * 0.7 - i * 0.6) * 0.03)); turnWorld(b, q1.setFromAxisAngle(t1.set(0, 0, 1).applyQuaternion(qB), sw)); });
  T0.ear = damp(T0.ear, (ph % 9) < 2.4 ? 1 : 0.15, 3, dt); const f = (0.5 + 0.5 * Math.sin(ph * 5.2)) * 0.34 * T0.ear; turnWorld(T0.e[0], q1.setFromAxisAngle(up, -f)); turnWorld(T0.e[1], q1.setFromAxisAngle(up, f));
}
function sprayTick(dt) {                                    // a shower from the lifted trunk, with a rainbow in it
  if (!spray.p) { const n = 150, g = new T.BufferGeometry(), c = new Float32Array(n * 3), q = new T.Color(); for (let i = 0; i < n; i++) q.setHSL(i / n, 0.55, 0.8).toArray(c, i * 3); g.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 3).fill(-99), 3)); g.setAttribute('color', new T.BufferAttribute(c, 3));
    const cv = document.createElement('canvas'); cv.width = cv.height = 32; const x = cv.getContext('2d'), rg = x.createRadialGradient(16, 16, 0, 16, 16, 16); rg.addColorStop(0, 'rgba(255,255,255,1)'); rg.addColorStop(0.5, 'rgba(255,255,255,.7)'); rg.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = rg; x.fillRect(0, 0, 32, 32);
    spray.p = new T.Points(g, new T.PointsMaterial({map: new T.CanvasTexture(cv), size: 0.12, vertexColors: true, transparent: true, opacity: 0.8, depthWrite: false})); spray.p.frustumCulled = false; spray.p.visible = false; edenScene.add(spray.p); spray.P = Array.from({length: n}, () => ({l: 0, v: V()})); }
  if (spray.on <= 0 && !spray.p.visible) return; spray.on -= dt; let live = 0; const a = spray.p.geometry.attributes.position, tip = spray.on > 0 && spray.it ? spray.it.trunk.b[7].getWorldPosition(V()) : null;
  spray.P.forEach((p, i) => { if (p.l <= 0 && tip && Math.random() < dt * 3) { p.l = 1.8; const y = spray.it.yaw + rnd(-0.35, 0.35), q = rnd(1.5, 3.4); p.x = tip.x; p.y = tip.y; p.z = tip.z; p.v.set(Math.sin(y) * q, rnd(3, 5), Math.cos(y) * q); }
    if (p.l > 0) { p.l -= dt; p.v.y -= 9 * dt; p.x += p.v.x * dt; p.y += p.v.y * dt; p.z += p.v.z * dt; if (p.y < height(p.x, p.z)) p.l = 0; live++; } a.setXYZ(i, p.x || 0, p.l > 0 ? p.y : -99, p.z || 0); }); a.needsUpdate = true; spray.p.visible = live > 0 || spray.on > 0;
}
// [what, how likely, seconds]. A young one keeps to its mother and is never still for long
const DAYS = {elephant: [['roam', 5, 14], ['eat', 5, 13], ['look', 2, 6], ['trumpet', 1, 5.5]], calf: [['roam', 5, 6], ['eat', 2, 8], ['romp', 3, 6], ['trumpet', 1, 4.5]],
  bear: [['roam', 5, 12], ['eat', 4, 9], ['stand', 2, 8], ['lie', 2, 16], ['scratch', 2, 8]], cub: [['roam', 4, 5], ['romp', 4, 6], ['stand', 3, 5], ['scratch', 3, 7], ['eat', 1, 5]],
  deer: [['roam', 5, 11], ['eat', 7, 13], ['look', 2, 5], ['lie', 1, 18], ['romp', 1, 5]], tame: [['roam', 4, 10], ['eat', 7, 14], ['look', 2, 6], ['lie', 1, 16]], steed: [['drink', 8, 12], ['look', 3, 6], ['roam', 3, 8], ['eat', 2, 10], ['shake', 2, 3.5]],
  wild: [['roam', 5, 12], ['eat', 5, 12], ['look', 2, 5], ['romp', 4, 9], ['shake', 1, 3.5]], goat: [['roam', 5, 10], ['eat', 5, 10], ['look', 3, 6], ['romp', 2, 5], ['lie', 2, 15]], stag: [['roam', 5, 12], ['eat', 4, 11], ['look', 3, 6], ['lie', 1, 16]], liz: [['roam', 5, 9], ['stand', 3, 8], ['lie', 3, 12]],
  cow: [['roam', 4, 11], ['eat', 7, 15], ['look', 2, 6], ['lie', 2, 20], ['call', 1, 4.5], ['dung', 1.3, 8]], calfling: [['roam', 4, 6], ['eat', 3, 8], ['romp', 3, 6], ['call', 1, 4]],
  sheep: [['roam', 4, 9], ['eat', 8, 13], ['look', 2, 5], ['lie', 1.5, 16], ['call', 1, 3.5]], lamb: [['roam', 4, 5], ['eat', 2, 7], ['romp', 5, 6], ['call', 1, 3]],
  pig: [['roam', 5, 9], ['eat', 6, 12], ['scratch', 2, 8], ['lie', 2, 15], ['romp', 1, 5]], pigling: [['roam', 5, 5], ['eat', 4, 7], ['romp', 4, 5], ['scratch', 1, 6]],
  boar: [['roam', 5, 10], ['eat', 6, 12], ['romp', 1, 6], ['scratch', 1, 7], ['lie', 1, 14]]};
function choose(h, act) {
  const it = h.it; plain(it); stop(it); it.lift = 0; if (it.trunk) it.trunk.ta = it.trunk.tc = it.trunk.tr = 0; h.t = 0; h.n = 0; h.wait = 0;
  if (!act && h.next) { act = h.next; h.next = null; } if (!act) { const L = DAYS[h.kind].filter(d => d[0] !== h.act || d[0] === 'roam'); let k = Math.random() * L.reduce((q, d) => q + d[1], 0); act = (L.find(d => (k -= d[1]) <= 0) || L[0])[0]; }
  h.act = act; h.len = (DAYS[h.kind].find(d => d[0] === act) || [0, 0, 6])[2] * rnd(0.8, 1.25);
}
function walkOff(h, v, r) { const c = h.ma ? [h.ma.it.x, h.ma.it.z] : h.home; for (let i = 0; i < (h.dry ? 50 : 16); i++) { const a = Math.random() * TAU, q = h.ma ? h.near + Math.random() * r : Math.sqrt(Math.random()) * r, x = c[0] + Math.cos(a) * q, z = c[1] + Math.sin(a) * q; if ((h.dry ? [0.25, 0.5, 0.75, 1].every(k => onLand(h.it.x + (x - h.it.x) * k, h.it.z + (z - h.it.z) * k, h.dry)) : onLand(x, z, 1.05)) && massifH(x, z) < 0.5 && !(FOUNTAINS.inRiver && FOUNTAINS.inRiver(x, z)) && !h.av.some(p => Math.hypot(p[0] - x, p[1] - z) < p[2] + 0.7)) return go(h.it, x, z, v); } }
function bolt(h) {                                           // away from you, but never out of its own country
  const it = h.it; let best = -1e9, bx = it.x, bz = it.z; for (let i = 0; i < 26; i++) { const a = toward(it, me.x, me.z) + Math.PI + rnd(-1.5, 1.5), q = rnd(9, 16), x = it.x + Math.sin(a) * q, z = it.z + Math.cos(a) * q, home = Math.hypot(x - h.home[0], z - h.home[1]);
    if (home > h.r + 16 || !onLand(x, z, 1.05) || massifH(x, z) > 0.5 || h.av.some(p => Math.hypot(p[0] - x, p[1] - z) < p[2] + 0.6)) continue; const c = Math.hypot(x - me.x, z - me.z) - home * 0.35; if (c > best) { best = c; bx = x; bz = z; } }
  if (best > -1e9) go(it, bx, bz, 5.6);
}
const rooter = h => h.kind === 'boar' || h.kind === 'pig' || h.kind === 'pigling';
function herdOne(h, dt) {
  if (h.wood) { const L = h.wood(); if (L && L.length) { h.wood = null; const g = h.it.o.girth; let best = 1e9, c = h.home;
    for (let x = -7; x <= 7; x += 0.5) for (let z = -7; z <= 7; z += 0.5) { const X = h.home[0] + x, Z = h.home[1] + z, q = Math.hypot(x, z); if (q < best && onLand(X, Z, 1.1) && !L.some(p => Math.hypot(p[0] - X, p[1] - Z) < p[2] + g + 0.8)) { best = q; c = [X, Z]; } }
    h.home = c; [h.it.x, h.it.z] = c; for (const l of h.it.legs) { homeOf(h.it, l, 0, l.plant); l.foot.copy(l.plant); }                       // no one lives inside a trunk
    h.av = L.filter(p => Math.hypot(p[0] - c[0], p[1] - c[1]) < h.r + 7).map(p => [p[0], p[1], p[2] + g * 0.6]); } }
  const it = h.it, o = it.o, t = h.t += dt, big = h.kind === 'elephant' || h.kind === 'calf', d = mine(it), still = it.tx === null && it.v < 0.1; it.p.wag = 0;
  it.avoid = h.av; h.live.length = h.av.length; for (const q of HERD) if (q !== h) h.live.push([q.it.x, q.it.z, q.it.o.girth * 0.7 + o.girth * 0.6]); h.live.push([me.x, me.z, o.girth * 0.8]); it.avoid = h.live;
  if (window.PASTURE && h.farm) for (const p of PASTURE.pats) h.live.push([p.x, p.z, 0.3 + o.girth * 0.5]);      // no one treads in it
  const lag = h.ma && h.act !== 'come' && Math.hypot(h.ma.it.x - it.x, h.ma.it.z - it.z) > h.near + 5; if (lag && it.p.lie < 0.1 && it.p.rear < 0.1) choose(h, 'come');
  if (it.tx !== null) { h.stuck = (h.stuck || 0) + dt; if (h.stuck > 16) { stop(it); h.stuck = 0; } } else h.stuck = 0;
  if (h.kind === 'deer' && h.act !== 'flee' && d < 12) { choose(h, 'flee'); h.stuck = 0; if (Math.random() < 0.4) bleat(it); }
  switch (h.act) {
    case 'flee': if (it.p.lie > 0.2) break; if (it.tx === null || h.stuck > 5) { h.stuck = 0; if (d < 26) bolt(h); else choose(h, 'look'); } if (it.v > 3.4 && Math.random() < dt * 0.6) leap(it, rnd(2.2, 3.2)); if (t > 20 && d > 14) choose(h, 'look'); break;
    case 'drink': { const q = Math.hypot(h.home[0] - it.x, h.home[1] - it.z); if (q > 0.7 && it.tx === null) go(it, ...h.home, h.v); if (it.tx === null) { it.face = h.face; const down = Math.abs(wrap(h.face - it.yaw)) < 0.25 && (it.ph % 11) < 8.4 && t < h.len - 1.2; it.to.head = down ? 1.06 + Math.sin(it.ph * 5) * 0.02 : 0; it.to.look = down ? 0 : Math.sin(it.ph * 1.1) * 0.4; } break; }
    case 'call': it.to.head = t > 0.3 && t < h.len - 1 ? -0.3 : 0; if (t > 0.8 && !h.n) { h.n = 1; ({cow: moo, calfling: moo, sheep: baa, lamb: baa}[h.kind] || h.voice || grunt)(it, h.ma ? 1.7 : 1); } break;
    case 'dung': { it.lift = t > 0.3 && t < h.len - 2 ? 1 : 0; it.to.look = Math.sin(t * 0.6) * 0.25; if (window.PASTURE && t > 2 + h.n * 0.45 && h.n < 6) { h.n++; const q = it.hip.z - it.L * 0.3; PASTURE.drop(it.x + Math.sin(it.yaw) * q, height(it.x, it.z) + it.hip.y * 0.95, it.z + Math.cos(it.yaw) * q); } break; }   // and a few seconds later … (pasture.js)
    case 'shake': it.to.head = 0.2 + Math.sin(t * 9) * 0.12; it.to.look = t < h.len - 0.8 ? Math.sin(t * 13) * 0.35 : 0; if (!h.n) { h.n = 1; huff(it, true); } break;
    case 'roam': if (still && (h.wait -= dt) <= 0) { h.wait = rnd(0.8, 3); walkOff(h, h.v * rnd(0.8, 1.15), h.r); } it.to.look = it.tx === null ? Math.sin(t * 0.8) * 0.4 : 0; it.to.head = h.ma ? 0 : 0.12; break;
    case 'come': { if (!h.ma) { choose(h, 'roam'); break; } const m = h.ma.it, q = Math.hypot(m.x - it.x, m.z - it.z); it.tx = m.x; it.tz = m.z; it.face = null; it.chase = true; it.want = h.v * (q > h.near + 3 ? 2 : 1.2); if (q < h.near + 1 || t > 25) choose(h, 'roam'); break; }
    case 'eat': if (big) { const T0 = it.trunk; it.to.head = 0.15; if (T0) { const k = t % 5; T0.tr = k < 2.4 ? 1 : 0; T0.tc = k > 2.6 && k < 4.6 ? 1.35 : 0; T0.ta = k > 2.6 && k < 4.6 ? -0.12 : 0; } }
      else { it.to.head = t < h.len - 1 ? 1 + Math.sin(it.ph * (rooter(h) ? 9 : 4)) * 0.05 : 0; it.to.bow = t < h.len - 1 && !h.long ? 0.33 : 0; it.to.look = Math.sin(t * 0.9) * 0.22; if (still && t > 3 && Math.random() < dt * 0.35) walkOff(h, h.v * 0.5, h.ma ? 1 : 2); if (rooter(h) && t > h.n * 4 + 1) { h.n++; grunt(it); } } break;
    case 'look': if (d < 16) { lookAt(it, me.x, me.z, 0.6); if (d < 9) it.face = toward(it, me.x, me.z); } else it.to.look = Math.sin(t * 0.7) * 0.5; if (it.trunk) it.trunk.ta = 0.35 + Math.sin(t * 1.3) * 0.12; break;
    case 'trumpet': if (it.trunk) { it.trunk.ta = t > 0.5 && t < h.len - 1.2 ? 1 : 0; } it.to.head = t < h.len - 1.2 ? -0.5 : 0; if (t > 1.3 && !h.n) { h.n = 1; trumpet(it, h.kind === 'calf' ? 1.6 : 1); if (h.wet) { spray.on = 2.2; spray.it = it; } } if (h.wet && d < 14) it.face = toward(it, me.x, me.z); break;
    case 'stand': it.to.rear = t > 0.4 && t < h.len - 1.2 ? 1 : 0; if (d < 14) { lookAt(it, me.x, me.z, 0.7); if (t < 1.6) it.face = toward(it, me.x, me.z); } else it.to.look = Math.sin(t * 1.1) * 0.5; if (it.p.rear > 0.8 && !h.n) { h.n = 1; growl(it, h.ma ? 2 : 1); } break;
    case 'lie': it.to.lie = t < h.len - 2 ? 1 : 0; it.to.head = 0.25; if (d < 9) lookAt(it, me.x, me.z, 0.7); else it.to.look = Math.sin(t * 0.3) * 0.4; break;
    case 'scratch': it.to.lie = t > 0.3 && t < h.len - 1.5 ? 1 : 0; it.to.roll = t > 1.6 && t < h.len - 2.6 ? 2.75 + Math.sin(t * 5) * 0.3 : 0; if (t > 2 && !h.n) { h.n = 1; rooter(h) ? grunt(it) : growl(it, h.ma ? 2.2 : 1.2); } break;       // on its back in the grass, wriggling
    case 'romp': if (still || h.stuck > 2.5) { h.stuck = 0; walkOff(h, h.v * 2.7, h.ma ? 2.5 : h.r); } it.p.wag = 1; if (!big && it.v > 1.6 && Math.random() < dt * 0.5) leap(it, 1.5); if (it.trunk) it.trunk.ta = 0.5; break;
  }
  if (t > h.len && h.act !== 'come' && it.p.lie < 0.2) choose(h);
}
const ELE = {root: 'tripoRoot', spine: ['tripoSpine_1', 'tripoSpine_3'], neck: ['tripoHead_0', 'tripoHead_1'], tail: ['bone_1', 'bone_2', 'tripoTail_0', 'tripoTail_1', 'tripoTail_2'],
  legs: [[[0, 1, 2, 3].map(i => 'tripo1_Left_Limb_' + i), 1, false], [['tripoSpine_6', 'tripo0_Left_Limb_0', 'tripo0_Left_Limb_1', 'tripo0_Left_Limb_2'], 1, true], [[0, 1, 2, 3].map(i => 'tripo1_Right_Limb_' + i), -1, false], [[0, 1, 2, 3].map(i => 'tripo0_Right_Limb_' + i), -1, true]],
  repair: S => { let y = 0; for (let i = 0; i < S.n; i++) if (Math.abs(S.pos[i * 3]) < 0.2 && S.pos[i * 3 + 2] > -0.3 && S.pos[i * 3 + 2] < 0.2) y = Math.max(y, S.pos[i * 3 + 1]); BS.seat = Math.max(BS.seat || 0, y); return 0; }, extra: trunkPose,
  stride: 1.25, strideV: 0.5, duty: 0.7, dutyRun: 0.6, trot: 4, run: 7, lift: 0.17, liftRun: 0.2, push: 1.1, turn: 0.6, turnRun: 0.6, girth: 1.7, walkOff: [0, -0.25, 0.5, 0.25], trotOff: [0, -0.25, 0.5, 0.25], gallop: [0, -0.25, 0.5, 0.25], rock: 0, flex: 0, bow: 0, bowFront: 0,
  belly: 0.9, lieFront: 0.4, lieHind: 0.4, rear: 0.3, mid: 1.9, dip: 0.02, neckDown: 0.3, stretch: 0, tuck: 0.3, tailSway: 0.12, toe: 0.5};
const BEAR = {root: 'tripoRoot', spine: ['tripo0_Left_Limb_1', 'tripo0_Left_Limb_2'], neck: ['bone_6', 'tripoHead_0', 'tripoHead_1'], straight: [['tripoHead_1', -0.38]],
  legs: [[['bone_32', 'bone_33', 'bone_34', 'bone_35'], 1, false], [[4, 5, 6, 7, 8].map(i => 'tripo0_Left_Limb_' + i), 1, true], [['bone_37', 'bone_38', 'bone_39', 'bone_40'], -1, false], [['bone_26', 'bone_27', 'bone_28', 'bone_29', 'bone_30'], -1, true]],
  repair: () => 0, stride: 0.62, strideV: 0.34, duty: 0.66, dutyRun: 0.4, trot: 1.6, run: 3.4, lift: 0.09, liftRun: 0.16, push: 2, turn: 1.3, turnRun: 1.8, girth: 0.8, walkOff: [0, -0.25, 0.5, 0.25], trotOff: [0, 0.5, 0.5, 0], gallop: [0, 0.5, 0.9, 0.4], rock: 0.4, flex: 0.07, waddle: 0.045,
  bow: 0.5, bowFront: 0.2, belly: 0.36, lieFront: 0.2, lieHind: 0.22, rear: 1.12, mid: 0.62, dip: 0.12, neckDown: 1.0, stretch: 0.1, tuck: 0.34};
const BOAR = {root: 'tripoRoot', spine: ['tripoSpine_1', 'tripoSpine_2'], neck: ['tripoHead_0', 'tripoHead_1'], tail: ['bone_38', 'bone_39', 'bone_40', 'tripoTail_0'],
  legs: [[['bone_26', 'tripo1_Left_Limb_1', 'tripo1_Left_Limb_2', 'tripo1_Left_Limb_3'], 1, false], [['tripoSpine_4', 'tripo0_Left_Limb_0', 'tripo0_Left_Limb_1', 'tripo0_Left_Limb_2'], 1, true], [['bone_32', 'tripo1_Right_Limb_1', 'tripo1_Right_Limb_2', 'tripo1_Right_Limb_3'], -1, false], [[0, 1, 2, 3].map(i => 'tripo0_Right_Limb_' + i), -1, true]],
  repair: () => 0, stride: 0.42, strideV: 0.28, duty: 0.63, dutyRun: 0.38, trot: 1.1, run: 2.8, lift: 0.07, liftRun: 0.13, push: 2.6, turn: 1.6, turnRun: 2.2, girth: 0.6, walkOff: [0, -0.25, 0.5, 0.25], trotOff: [0, 0.5, 0.5, 0], gallop: [0, 0.5, 0.9, 0.4], rock: 0.4, flex: 0.05,
  bow: 0.75, bowFront: 0.12, belly: 0.3, lieFront: 0.14, lieHind: 0.18, rear: 0.7, mid: 0.52, dip: 0.2, neckDown: 0.42, stretch: 0.05, tuck: 0.3, tailSway: 0.3};
/* the pasture: cows, sheep and pigs */
const FARM = {walkOff: [0, -0.25, 0.5, 0.25], trotOff: [0, 0.5, 0.5, 0], gallop: [0, 0.5, 0.92, 0.42], rock: 0.4, rear: 0.5, straight: []};
const COW = Object.assign({}, FARM, {root: 'tripoRoot', spine: ['tripoSpine_1', 'tripoSpine_2'], neck: ['tripoSpine_3', 'tripoSpine_4', 'tripoHead_0', 'tripoHead_1', 'tripoHead_2'], neckW: [1.9, 1.7, 1.5, 0.5, -0.8], tail: ['bone_37', 'tripoTail_0', 'tripoTail_1', 'tripoTail_2', 'tripoTail_3', 'tripoTail_4'],
  legs: [[['bone_32', 'tripo1_Left_Limb_0', 'tripo1_Left_Limb_1', 'tripo1_Left_Limb_2'], 1, false], [[0, 1, 2, 3, 4].map(i => 'tripo0_Left_Limb_' + i), 1, true], [[0, 1, 2, 3].map(i => 'tripo1_Right_Limb_' + i), -1, false], [[0, 1, 2, 3, 4].map(i => 'tripo0_Right_Limb_' + i), -1, true]],
  repair: S => { tidy(S, 'tripoRoot', ['bone_32', 'tripo1_Right_Limb_0'], 'tripoSpine_0', ['tripo1_Left_Limb_2', 'tripo1_Right_Limb_3', 'tripo0_Left_Limb_4', 'tripo0_Right_Limb_4']); return 1; },
  extra: (it, dt, side) => { it.tl = damp(it.tl || 0, it.lift || 0, 2.6, dt); if (it.tl > 0.01) it.tail.forEach((b, i) => turnWorld(b, q1.setFromAxisAngle(side, it.tl * (i < 2 ? 0.62 : i < 4 ? -0.16 : -0.3)))); },
  stride: 0.95, strideV: 0.42, duty: 0.67, dutyRun: 0.4, trot: 2, run: 4.2, lift: 0.1, liftRun: 0.2, push: 1.3, turn: 0.75, turnRun: 1.2, girth: 0.95, flex: 0.03, waddle: 0.018, bow: 0.24, bowFront: 0.22, belly: 0.5, lieFront: 0.3, lieHind: 0.2, mid: 0.95, dip: 0.1, neckDown: 1.35, crouch: 0.012, stretch: 0.15, tuck: 0.32, tailSway: 0.13, toe: 0.7});
const SHEEP = Object.assign({}, FARM, {root: 'tripoRoot', spine: ['tripoSpine_1', 'tripoSpine_2'], neck: ['tripoHead_0', 'tripoHead_1'], neckW: [1.6, -0.15], tail: ['bone_29', 'bone_30'],
  legs: [[['bone_1', 'tripo1_Left_Limb_0', 'tripo1_Left_Limb_1', 'tripo1_Left_Limb_2'], 1, false], [['tripoSpine_4', 'tripoSpine_5', 'tripo0_Left_Limb_0', 'tripo0_Left_Limb_1', 'tripo0_Left_Limb_2'], 1, true], [[0, 1, 2, 3].map(i => 'tripo1_Right_Limb_' + i), -1, false], [['bone_23', 'bone_24', 'tripo0_Right_Limb_0', 'tripo0_Right_Limb_1', 'tripo0_Right_Limb_2'], -1, true]],
  repair: S => { tidy(S, 'tripoRoot', ['bone_1', 'tripo1_Right_Limb_0'], 'tripoSpine_0', ['tripo1_Left_Limb_2', 'tripo1_Right_Limb_3', 'tripo0_Left_Limb_2', 'tripo0_Right_Limb_2']); return 1; },
  stride: 0.36, strideV: 0.25, duty: 0.64, dutyRun: 0.36, trot: 1.2, run: 2.8, lift: 0.07, liftRun: 0.16, push: 2.4, turn: 1.5, turnRun: 2.2, girth: 0.5, flex: 0.05, bow: 0.3, bowFront: 0.1, belly: 0.3, lieFront: 0.16, lieHind: 0.2, mid: 0.6, dip: 0.16, neckDown: 1.7, crouch: 0.015, stretch: 0.2, tuck: 0.34, tailSway: 0.2});
// the rig gave the pig both hind legs twice: one of each is enough
const PIG = Object.assign({}, FARM, {root: 'tripoRoot', spine: ['tripoSpine_1', 'tripoSpine_2'], neck: ['tripoHead_0', 'tripoHead_1', 'tripoHead_2'], neckW: [0, 1.6, 1.4], tail: ['bone_28', 'bone_29', 'bone_30'],
  legs: [[[0, 1, 2, 3].map(i => 'tripo1_Left_Limb_' + i), 1, false], [['bone_7', 'tripo0_Left_Limb_0', 'tripo0_Left_Limb_1', 'tripo0_Left_Limb_2', 'tripo0_Left_Limb_3'], 1, true], [['bone_23', 'bone_24', 'bone_25', 'bone_26'], -1, false], [['bone_12', 'tripo0_Right_Limb_0', 'tripo0_Right_Limb_1', 'tripo0_Right_Limb_2', 'tripo0_Right_Limb_3'], -1, true]],
  repair: S => { const id = n => S.bones.findIndex(q => q.name === n), to = new Map(); [37, 38, 39, 40, 41].forEach((n, i) => to.set(id('bone_' + n), id('tripo1_Left_Limb_' + i))); [0, 1, 2, 3, 4].forEach(i => { const a = id('tripo1_Right_Limb_' + i); if (a >= 0) to.set(a, id('bone_' + (23 + i))); }); for (let i = 0; i < S.n * 4; i++) if (to.has(S.idx[i])) S.idx[i] = to.get(S.idx[i]);
    tidy(S, 'tripoRoot', ['tripo1_Left_Limb_0', 'bone_23'], 'tripoSpine_0', ['tripo1_Left_Limb_3', 'bone_26', 'tripo0_Left_Limb_3', 'tripo0_Right_Limb_3']); return to.size; },
  stride: 0.4, strideV: 0.28, duty: 0.63, dutyRun: 0.38, trot: 1.1, run: 2.8, lift: 0.06, liftRun: 0.12, push: 2.4, turn: 1.5, turnRun: 2.2, girth: 0.55, flex: 0.04, waddle: 0.03, bow: 0.6, bowFront: 0.1, belly: 0.27, lieFront: 0.13, lieHind: 0.17, mid: 0.5, dip: 0.18, neckDown: 0.5, stretch: 0.05, tuck: 0.3, tailSway: 0.35});
// a horse's leg in this rig is only hip, knee and fetlock: give it a hoof, so that the foot can stay flat
const hoof = (S, pairs) => { for (const [b, n] of pairs) { const p = S.bones.find(q => q.name === b).getWorldPosition(V()), y = p.y; addTip(S, b, n, V(p.x, y * 0.42, p.z + y * 0.35), y * 0.25); } };
// a neck whose first joint sits halfway up: a new joint at its root, so the whole neck can go down
const neckRoot = (S, spine, first, name) => {
  const b = S.bones.find(q => q.name === spine), f = S.bones.find(q => q.name === first), i0 = S.bones.indexOf(b), p = b.getWorldPosition(V()), q = f.getWorldPosition(V()), k = (q.y - p.y) / 0.27, at = p.clone().lerp(q, 0.35), nb = addBone(S, name, b, at), i1 = S.bones.indexOf(nb); nb.attach(f);
  for (let i = 0; i < S.n; i++) for (let c = 0; c < 4; c++) if (S.idx[i * 4 + c] === i0 && S.wt[i * 4 + c] > 0) {
    const y = (S.pos[i * 3 + 1] - at.y) / k, z = (S.pos[i * 3 + 2] - at.z) / k, g = smooth(-0.2, 0.8, (z * 0.9 + y * 0.3) / 0.25) * smooth(-0.22, 0.02, y); if (g <= 0.01) continue;
    let e = 0; for (let j = 1; j < 4; j++) if (S.wt[i * 4 + j] < S.wt[i * 4 + e]) e = j; if (e === c) { S.idx[i * 4 + c] = g > 0.5 ? i1 : i0; break; }
    const w = S.wt[i * 4 + c], lost = S.wt[i * 4 + e]; S.idx[i * 4 + e] = i1; S.wt[i * 4 + e] = w * g + lost; S.wt[i * 4 + c] = w * (1 - g); break; } };
const STEED = {stride: 0.85, strideV: 0.36, duty: 0.64, dutyRun: 0.34, trot: 1.9, run: 4.4, lift: 0.13, liftRun: 0.26, push: 2, turn: 1.1, turnRun: 1.6, girth: 0.8, walkOff: [0, -0.25, 0.5, 0.25], trotOff: [0, 0.5, 0.5, 0], gallop: [0, 0.5, 0.92, 0.42], rock: 0.4, flex: 0.03, flip: -1,
  bow: 0.3, bowFront: 0.2, belly: 0.6, lieFront: 0.2, lieHind: 0.3, rear: 0.75, mid: 0.95, dip: 0.13, tilt: 0.14, neckW: [2.9, 0.65, -1.9], neckDown: 1.65, crouch: 0.008, stretch: 0.25, tuck: 0.4, tailSway: 0.13, toe: 0.7};
const HORSE = Object.assign({}, STEED, {root: 'tripoRoot', spine: ['tripoSpine_1'], neckW: [1.9, 1.0, 0.1, -1.5], neck: ['NR', 'tripoHead_0', 'tripoHead_1', 'tripoHead_2'], tail: ['bone_13', 'bone_14', 'tripoTail_0', 'tripoTail_1', 'tripoTail_2'],
  legs: [[['tripo1_Left_Limb_0', 'tripo1_Left_Limb_1', 'tripo1_Left_Limb_2', 'HR3'], 1, false], [['tripo0_Left_Limb_0', 'tripo0_Left_Limb_1', 'tripo0_Left_Limb_2', 'FL3'], 1, true], [['HL0', 'HL1', 'HL2', 'HL3'], -1, false], [['tripo0_Right_Limb_0', 'tripo0_Right_Limb_1', 'tripo0_Right_Limb_2', 'FR3'], -1, true]],
  repair: S => { S.mid = ['tripo0_Left_Limb_0', 'tripo0_Right_Limb_0']; const n = mirrorLeg(S, ['tripo1_Left_Limb_0', 'tripo1_Left_Limb_1', 'tripo1_Left_Limb_2'], ['HL0', 'HL1', 'HL2'], 'tripoRoot', ['bone_22'], 1.7); hoof(S, [['tripo0_Right_Limb_2', 'FR3'], ['tripo0_Left_Limb_2', 'FL3'], ['tripo1_Left_Limb_2', 'HR3'], ['HL2', 'HL3']]); neckRoot(S, 'tripoSpine_1', 'tripoHead_0', 'NR'); return n; }});
const UNI = Object.assign({}, STEED, {root: 'tripoRoot', spine: ['tripoSpine_1'], neck: ['tripoHead_0', 'tripoHead_1', 'tripoHead_2'],
  legs: [[['bone_15', 'bone_16', 'bone_17', 'HL3'], 1, false], [[1, 2, 3].map(i => 'tripo0_Right_Limb_' + i).concat('FL3'), 1, true], [['bone_19', 'bone_20', 'bone_21', 'HR3'], -1, false], [[1, 2, 3].map(i => 'tripo0_Left_Limb_' + i).concat('FR3'), -1, true]],
  repair: S => { hoof(S, [['bone_17', 'HL3'], ['bone_21', 'HR3'], ['tripo0_Right_Limb_3', 'FL3'], ['tripo0_Left_Limb_3', 'FR3']]); return 0; }});
// the rig gave this stag no front legs at all: shoulder, elbow, knee and fetlock, and the skin of the legs handed over to them
const foreLegs = (S, spine, root, hip) => {
  const w = n => S.bones.find(q => q.name === n).getWorldPosition(V()), r0 = w(root), K = (w(hip).y - r0.y) / 0.363, at = (x, y, z) => V(r0.x + x * K, r0.y + (y - 0.071) * K, r0.z + z * K), P = S.bones.find(q => q.name === spine), J = [[0.42, 0.11], [0.32, 0.066], [0.193, 0.086], [0.06, 0.092]];
  const id = [1, -1].map(s => { let p = P; return J.map(([y, z], i) => { p = addBone(S, (s > 0 ? 'FL' : 'FR') + i, p, at(s * (i ? 0.056 : 0.05), y, z)); return S.bones.indexOf(p); }); });
  let done = 0; for (let i = 0; i < S.n; i++) {
    const x = (S.pos[i * 3] - r0.x) / K, y = (S.pos[i * 3 + 1] - r0.y) / K + 0.071, z = (S.pos[i * 3 + 2] - r0.z) / K, k = smooth(0.41, 0.3, y) * smooth(0.075, 0.05, Math.abs(z - 0.088)) * (y < 0.29 ? 1 : smooth(0.01, 0.035, Math.abs(x))); if (k < 0.02) continue; done++;
    const L = id[x > 0 ? 0 : 1], ks = smooth(0.35, 0.29, y), kk = smooth(0.215, 0.17, y), kf = smooth(0.075, 0.045, y), leg = [[L[0], (1 - ks)], [L[1], ks * (1 - kk)], [L[2], kk * (1 - kf)], [L[3], kf]].filter(e => e[1] > 0.001).map(e => [e[0], e[1] * k]);
    const old = [0, 1, 2, 3].map(c => [S.idx[i * 4 + c], S.wt[i * 4 + c] * (1 - k)]).filter(e => e[1] > 0.001), all = [...leg, ...old].sort((a, c) => c[1] - a[1]).slice(0, 4), t = all.reduce((q, e) => q + e[1], 0) || 1; for (let c = 0; c < 4; c++) { S.idx[i * 4 + c] = all[c] ? all[c][0] : 0; S.wt[i * 4 + c] = all[c] ? all[c][1] / t : 0; } }
  return done; };
const HLINES = {cow: ['She chews, and looks at you kindly. Wait a little: she has something for you.', 'She knows what grows where she has been. She has never needed to eat it.'], calfling: ['The calf licks your hand from wrist to fingertips, and is astonished by the taste.'], sheep: ['It looks at you as if you had asked it a question about sheep.', 'The wool is warm from the sun, and goes on longer than your fingers.'], lamb: ['The lamb jumps straight up, for no reason at all, and seems as surprised as you.'],
  pig: ['The pig leans its whole weight against your leg. This is a great honour.'], pigling: ['It squeaks, runs off, and comes back to see if you are still there.'],
  goat: ['It has climbed everything there is to climb here, and is wondering about you.'], stag: ['The roots in his antlers are still looking for earth. When he sleeps, they find it.'],wild: ['Nobody has ever ridden this one. It looks at you as if you might be the wind.'], liz: ['It has stood under these trees since before they bled.'], deer: ['It lets you come this close, and no closer.'], tame: ['It goes on grazing. You are part of the garden, like the grass.'],elephant: ['She lifts her trunk, considers you, and gives you a rainbow.', 'She smells you slowly from head to foot, and will know you again in sixty years.'], calf: ['He tries to trumpet like his mother. It comes out as a squeak, and he looks round to see who did it.'],
  bear: ['She stands up to see you better. Then she sees you, and sits down again: only a person.'], cub: ['The cub falls over on purpose, and waits for you to laugh.'], boar: ['The boar has dug up half of paradise looking for one mushroom. He is perfectly happy.']};
let hs = 0;
function setupHerd(K, all) { BS.all = all;
  const join = (g, o, kind, r, v, sc = 1, trees = null) => { const it = make(g, sc === 1 ? o : scaled(o, sc)); if (!it) return; it.o.girth ??= 0.6 * sc; const h = {it, kind, r, v, near: 0, live: [], home: [it.x, it.z], face: it.yaw, long: true}; h.av = (trees || all).filter(p => Math.hypot(p[0] - it.x, p[1] - it.z) < r + 17).map(p => [p[0], p[1], p[2] + it.o.girth * 0.5]); h.live = h.av.slice(); if (kind === 'steed') { const hit = (x, z) => h.av.some(p => Math.hypot(p[0] - x, p[1] - z) < p[2] + 0.3); if (hit(it.x, it.z)) { let best = 1e9, c = null;   // a bush grew where it drank: the nearest free bank
      for (let x = -7; x <= 7; x += 0.25) for (let z = -7; z <= 7; z += 0.25) { const X = it.x + x, Z = it.z + z, q = Math.hypot(x, z), P = PONDS.find(p => Math.hypot(p.x - X, p.z - Z) < p.r * 1.12); if (q < best && P && onLand(X, Z, 1.03) && !hit(X, Z) && !HERD.some(k => k !== h && Math.hypot(k.it.x - X, k.it.z - Z) < 1.8)) { best = q; c = [X, Z, P]; } }
      if (c) { [it.x, it.z] = c; h.home = [it.x, it.z]; h.face = it.yaw = toward(it, c[2].x, c[2].z); for (const l of it.legs) { homeOf(it, l, 0, l.plant); l.foot.copy(l.plant); } h.moved = +best.toFixed(1); } }
      h.dry = 1.05; while (h.dry > 0.85 && !onLand(it.x, it.z, h.dry)) h.dry -= 0.01; h.dry -= 0.01; }   /* those who live on the bank may walk along it */
    HERD.push(h); choose(h, kind === 'steed' ? 'drink' : 'eat'); h.t = rnd(0, 5);
    const n = named.find(q => q.g === g); if (n && !n.use && HLINES[kind]) { n.use = () => { say(n.name, HLINES[kind][0], 4500); choose(h, 'look'); }; } return h; };
  BS.join = join; BS.DAYS = DAYS;                            // camels.js
  BS.late = (g, r, av, h) => join(g, DEER2, 'tame', r, 0.85, 0.72 * h, av);      // for those who come after the others (desert.js)
  for (const g of K.playdeer || []) if (g !== D2?.g && !(g.position.x > 62 || (g.position.x < -57 && g.position.z > -34))) { const n = named.find(q => q.g === g), tame = g.position.z > -40; join(g, DEER2, tame ? 'tame' : 'deer', tame ? 4 : 8, 0.85, 0.9); }
  for (const [k, o] of [['horse', HORSE], ['unicorn', UNI]]) for (const g of K[k] || []) { const n = named.find(q => q.g === g); if (n && / drinking$/.test(n.name)) join(g, o, 'steed', 8, 0.9); }
  const list = [['elephantwalk', ELE, 'elephant', 'calf', 3.4, 7, 0.8, 3.7], ['bearwalk', BEAR, 'bear', 'cub', 1.25, 6, 0.65, 1.4], ['boarwalk', BOAR, 'boar', null, 0.9, 5, 0.6, 1]];
  for (const [k, o, kind, young, hgt, r, v, nearby] of list) { let ma = null;
    for (const g of K[k] || []) { const small = !!ma, sc = small ? 0.5 : 1, it = make(g, small ? scaled(o, sc) : o); if (!it) continue; const h = {it, kind: small ? young : kind, ma, r: small ? 1.8 : r, v: small ? v * 0.9 : v, near: nearby, live: []};
      if (!small) { let best = 1e9; h.home = [it.x, it.z]; for (let x = it.x - 7; x <= it.x + 7; x++) for (let z = it.z - 6; z <= it.z + 6; z++) { let c = Math.hypot(x - it.x, z - it.z) * 0.2; for (const p of all) if (Math.hypot(p[0] - x, p[1] - z) < r + o.girth * 0.5) c++; for (let i = 0; i < 12; i++) if (!onLand(x + Math.cos(i) * r, z + Math.sin(i) * r, 1.05)) c += 3; if (c < best) { best = c; h.home = [x, z]; } } h.crowd = best; [it.x, it.z] = h.home; } else { it.x = ma.it.x + nearby; it.z = ma.it.z + nearby * 0.5; }
      const c = ma ? ma.home : h.home; h.av = all.filter(p => Math.hypot(p[0] - c[0], p[1] - c[1]) < r + 6).map(p => [p[0], p[1], p[2] + it.o.girth * 0.55]); h.live = h.av.slice(); for (const l of it.legs) { homeOf(it, l, 0, l.plant); l.foot.copy(l.plant); }
      HERD.push(h); choose(h, 'roam'); const n = named.find(q => q.g === g); if (n) { n.r = 1.6 + it.o.girth; n.use = () => { const L = HLINES[h.kind]; say(n.name, L[hs++ % L.length], 5500); h.wet = h.kind === 'elephant'; choose(h, {elephant: 'trumpet', calf: 'trumpet', bear: 'stand', cub: 'scratch', boar: 'eat'}[h.kind]); setTimeout(() => { h.wet = false; }, 5000); }; }
      ma = ma || h; } }
  // the pasture (pasture.js), and the piglets that go with the boar
  const flock = [['cowwalk', COW, 'cow', 'calfling', 1.55, 7, 0.65, 1.9], ['sheepwalk', SHEEP, 'sheep', 'lamb', 0.95, 7, 0.6, 1.1], ['pigwalk', PIG, 'pig', 'pigling', 0.85, 5, 0.6, 1]], south = flock.some(f => K[f[0]]) ? solids(-50, 46, 31, 72) : [];
  for (const [k, o, kind, young, hgt, r, v, nearby] of flock) { const G = (K[k] || []).map(g => [g, g.userData.h / hgt]); for (const [g, sc] of G.sort((a, b) => b[1] - a[1])) { const kid = sc < 0.7; let ma = null;
      if (kid) for (const h of HERD) if ((h.kind === kind || (kind === 'pig' && h.kind === 'boar')) && (!ma || Math.hypot(h.it.x - g.position.x, h.it.z - g.position.z) < Math.hypot(ma.it.x - g.position.x, ma.it.z - g.position.z))) ma = h;
      const h = join(g, o, kid ? young : kind, kid ? 1.8 : r, v, sc, g.position.z > 0 ? south : all); if (!h) continue; h.long = false; h.farm = true; if (kid) { h.ma = ma; h.near = nearby + ma.it.o.girth * 0.5; }
      const n = named.find(q => q.g === g); if (n) { n.r = 1.2 + h.it.o.girth; let at = 0; n.use = () => { const L = HLINES[h.kind]; say(n.name, L[at++ % L.length], 5000); choose(h, kind === 'pig' ? 'scratch' : 'call'); if (h.kind === 'cow') h.next = 'dung'; }; } } }
  const woods = (g, o, kind, r, v, name) => { const h = join(g, o, kind, r, v, 1, []); if (h) h.wood = g.position.x > 60 ? () => window.SOCOTRA && SOCOTRA.trunks : () => window.ARAUCARIA && ARAUCARIA.TREES.map(t => [t.x, t.z, 0.4]); };   // the trees may be planted later than the animals arrive
  const far = g => g.position.x > 62 || (g.position.x < -57 && g.position.z > -34);
  for (const g of K.playdeer || []) if (g !== D2?.g && far(g)) woods(g, DEER2, 'tame', 6, 0.85);
  for (const g of K.horse || []) if (far(g)) woods(g, HORSE, 'wild', 11, 1.1);
  for (const g of (K.lizardwalk || []).slice(1)) woods(g, LIZ, 'liz', 5, 0.6);
  for (const g of K.stagwalk || []) { const h = join(g, STAG, 'stag', 8, 0.8), d = h && gardenDetail.find(q => q.mesh === h.it.sk); if (d) d.levels = d.levels.map(() => d.levels[0]); }   // simplified, his antlers take every triangle and his shins vanish
  for (const g of K.ibexwalk || []) if (!(window.ARGAN && ARGAN.mine(g))) far(g) ? woods(g, GOAT, 'goat', 8, 0.75) : join(g, GOAT, 'goat', 5, 0.7);
  const mk = (K.monkey || [])[0]; if (mk && BS.seat) Object.assign(mk.userData, {seat: BS.seat - 0.1, face: 0});
}
const unseen = it => !BS.hold && !near(it, 9) && (it.x - me.x) * -Math.sin(me.yaw) + (it.z - me.z) * -Math.cos(me.yaw) < 0;   // behind you: a few poses a second are enough
BS.act = choose; BS.around = (x, z, r) => (x > 62 ? (window.SOCOTRA && SOCOTRA.trunks || []) : x < -57 && z > -34 ? (window.ARAUCARIA && ARAUCARIA.TREES || []).map(t => [t.x, t.z, 0.4]) : [...(BS.all || []), ...(typeof TREE_SPOTS !== 'undefined' && TREE_SPOTS || []).map(t => [t[0], t[1], 0.9])]).filter(p => Math.hypot(p[0] - x, p[1] - z) < r).map(p => [p[0], p[1], p[2] || 0.4]);
function herdTick(dt) {
  for (const h of HERD) { if (h.ridden && window.MOUNTS) { MOUNTS.drive(h, dt); BS.pose(h.it, dt); h.owed = 0; h.it.g.visible = true; continue; }   /* under you: mount.js */
    herdOne(h, dt); move(h.it, dt); if (h.dry) for (const p of PONDS) { const x = h.it.x - p.x, z = h.it.z - p.z, q = Math.hypot(x, z), m = p.r * (h.dry - 0.03); if (q < m && q > 0.1) { h.it.x = p.x + x / q * m; h.it.z = p.z + z / q * m; } }   /* along the bank, not through the pond */
    h.owed = (h.owed || 0) + dt; const G = QUALITY, far = G.low ? 0.5 : G.touch ? 0.7 : 1; if (near(h.it, (h.it.o.girth > 1 ? 120 : 75) * far)) { if (h.owed > (unseen(h.it) ? 0.09 / far : near(h.it, G.low ? 9 : G.touch ? 18 : 32) ? 0 : G.low ? (near(h.it, 22) ? 0.05 : 0.1) : 0.03 / far)) { BS.pose(h.it, h.owed); h.owed = 0; } } else { h.it.y = 0; h.it.vy = 0; h.it.g.position.set(h.it.x, height(h.it.x, h.it.z), h.it.z); }   /* too far off to pose: it is on the ground */ h.it.g.visible = near(h.it, 130); }
  const b = HERD.find(h => h.kind === 'boar'); if (b && window.WANDER) for (const w of WANDER) if (w.k === 'piglet') { const d = Math.hypot(w.g.position.x - b.it.x, w.g.position.z - b.it.z); w.home[0] = b.it.x; w.home[1] = b.it.z; w.roam = 2.6; w.speed = d > 4 ? 1.5 : 0.55; if (d > 5 && w.target && Math.hypot(w.target[0] - b.it.x, w.target[1] - b.it.z) > 4) w.target = null, w.wait = 0; }
  sprayTick(dt);
}

/* ---------- setting out ---------- */
const LION = {root: 'tripoRoot', spine: ['tripoSpine_0', 'tripoSpine_1', 'tripoSpine_2'], neck: ['tripoHead_0', 'tripoHead_1', 'tripoHead_2'],
  tail: ['bone_1', 'bone_2', ...[0, 1, 2, 3, 4, 5].map(i => 'tripo1_Right_Limb_' + i)],
  legs: [[['tripo1_Left_Limb_0', 'tripo1_Left_Limb_1', 'tripo1_Left_Limb_2', 'tripo1_Left_Limb_3'], 1, false], [['bone_27', 'bone_28', 'tripo0_Left_Limb_0', 'tripo0_Left_Limb_1', 'tripo0_Left_Limb_2'], 1, true],
    [['RH0', 'RH1', 'RH2', 'RH3'], -1, false], [['bone_32', 'tripo0_Right_Limb_0', 'tripo0_Right_Limb_1', 'tripo0_Right_Limb_2', 'tripo0_Right_Limb_3'], -1, true]],
  repair: S => { S.mid = ['tripo0_Left_Limb_0', 'tripo0_Right_Limb_1']; const n = mirrorLeg(S, [0, 1, 2, 3].map(i => 'tripo1_Left_Limb_' + i), ['RH0', 'RH1', 'RH2', 'RH3'], 'tripoRoot', ['bone_1', 'bone_2', 'tripo1_Right_Limb_0', 'tripo1_Right_Limb_1', 'tripo1_Right_Limb_2'], 1.4);
    tidy(S, 'tripoRoot', ['tripo1_Left_Limb_0', 'RH0'], 'tripoSpine_0', ['tripo1_Left_Limb_3', 'RH3', 'tripo0_Left_Limb_2', 'tripo0_Right_Limb_3']); return n; },
  stride: 0.72, strideV: 0.3, duty: 0.62, dutyRun: 0.34, trot: 1.6, run: 3.6, lift: 0.09, liftRun: 0.2, push: 2.8, turn: 1.9, turnRun: 2.3,
  walkOff: [0, -0.25, 0.5, 0.25], trotOff: [0, 0.5, 0.5, 0], gallop: [0, 0.52, 0.9, 0.4], rock: 0.4, flex: 0.1, bow: 0.4, bowFront: 0.3, belly: 0.36, lieFront: 0.26, lieHind: 0.3,
  rear: 0.9, mid: 0.62, dip: 0.1, neckDown: 0.95, stretch: 0.15, tuck: 0.34, tailUp: -0.16, tailSway: 0.09};
const DEER2 = {root: 'tripoRoot', spine: ['tripoSpine_0', 'tripoSpine_1', 'tripoSpine_2', 'tripoSpine_3'], neck: ['tripoHead_0', 'tripoHead_1', 'tripoHead_2'],
  legs: [[[0, 1, 2, 3].map(i => 'tripo1_Left_Limb_' + i), 1, false], [['bone_17', ...[0, 1, 2, 3].map(i => 'tripo0_Left_Limb_' + i)], 1, true],
    [[0, 1, 2, 3].map(i => 'tripo1_Right_Limb_' + i), -1, false], [[...[0, 1, 2, 3].map(i => 'tripo0_Right_Limb_' + i), 'RF4'], -1, true]],
  repair: S => { const w = n => S.bones.find(b => b.name === n).getWorldPosition(V()), d = w('tripo0_Left_Limb_3').sub(w('tripo0_Left_Limb_2')); d.x *= -1; addTip(S, 'tripo0_Right_Limb_3', 'RF4', w('tripo0_Right_Limb_3').add(d), 0.03);
    tidy(S, 'tripoRoot', ['tripo1_Left_Limb_0', 'tripo1_Right_Limb_0'], 'tripoSpine_0', ['tripo1_Left_Limb_3', 'tripo1_Right_Limb_3', 'tripo0_Left_Limb_3', 'RF4']); return 1; },
  straight: [['tripoHead_0', -0.15], ['tripoHead_1', -0.3], ['tripoHead_2', -0.55]],
  stride: 0.7, strideV: 0.34, duty: 0.62, dutyRun: 0.3, trot: 1.5, run: 3.4, lift: 0.12, liftRun: 0.26, push: 3, turn: 1.8, turnRun: 2.6,
  walkOff: [0, -0.25, 0.5, 0.25], trotOff: [0, 0.5, 0.5, 0], gallop: [0, 0.5, 0.92, 0.42], rock: 0.4, flex: 0.06, bow: 0.4, bowFront: 0.3, belly: 0.5, lieFront: 0.16, lieHind: 0.34,
  rear: 0.9, mid: 0.8, dip: 0.24, neckDown: 1.75, stretch: 0.3, tuck: 0.42};
const STAG = Object.assign({}, DEER2, {root: 'tripoRoot', spine: ['tripoSpine_0', 'tripoSpine_1'], neck: ['tripoHead_0', 'tripoHead_1'], tail: ['bone_26', 'bone_27'], tailUp: 0,
  legs: [[['bone_18', 'bone_19', 'bone_20', 'bone_21'], 1, false], [['FL0', 'FL1', 'FL2', 'FL3'], 1, true], [['bone_22', 'bone_23', 'bone_24', 'bone_25'], -1, false], [['FR0', 'FR1', 'FR2', 'FR3'], -1, true]], repair: S => { const n = foreLegs(S, 'tripoSpine_0', 'tripoRoot', 'bone_18'); const by = n => S.bones.find(q => q.name === n), at = n => by(n).getWorldPosition(V()), ix = n => S.bones.indexOf(by(n)), H = at('bone_18').y;      // the shins hung partly on joints in the back
    const legs = [[18, 19, 20, 21], [22, 23, 24, 25]].map(l => ({x: at('bone_' + l[3]).x, z: at('bone_' + l[3]).z, i: l.map(q => ix('bone_' + q)), y: l.map(q => at('bone_' + q).y)}));
    for (let i = 0; i < S.n; i++) { const y = S.pos[i * 3 + 1], z = S.pos[i * 3 + 2], x = S.pos[i * 3], L = Math.abs(x - legs[0].x) < Math.abs(x - legs[1].x) ? legs[0] : legs[1]; if (z > L.z * 0.55 || y > H * 0.68) continue;
      const m = H * 0.07, h = smooth(L.y[2] + m, L.y[2] - m, y), f = smooth(L.y[3] + m, L.y[3] - m * 0.4, y), k = smooth(H * 0.68, H * 0.58, y), W = [[L.i[1], k * (1 - h)], [L.i[2], k * h * (1 - f)], [L.i[3], k * f]];
      for (let c = 0; c < 4; c++) W.push([S.idx[i * 4 + c], S.wt[i * 4 + c] * (1 - k)]); const m2 = new Map(); for (const [q, w] of W) m2.set(q, (m2.get(q) || 0) + w); const T4 = [...m2].sort((p, q) => q[1] - p[1]).slice(0, 4), t = T4.reduce((q, e) => q + e[1], 0) || 1; for (let c = 0; c < 4; c++) { S.idx[i * 4 + c] = T4[c] ? T4[c][0] : 0; S.wt[i * 4 + c] = T4[c] ? T4[c][1] / t : 0; } }
    tidy(S, 'tripoRoot', ['bone_18', 'bone_22'], 'tripoSpine_0', ['bone_21', 'bone_25', 'FL3', 'FR3']); return n; },
  stride: 0.85, strideV: 0.36, girth: 0.8, push: 1.8, turn: 1.0, turnRun: 1.6, mid: 0.8, neckDown: 1.3, straight: []});
// the rig gave the goat a second left hind leg on top of the first, and no joint between neck and head
const GOAT = Object.assign({}, DEER2, {root: 'tripoRoot', spine: ['tripoSpine_0', 'tripoSpine_1'], neck: ['tripoHead_0', 'HD'], neckW: [1.75, -0.4], neckDown: 1.45, dip: 0.16, tail: ['bone_31', 'bone_32'], tailUp: 0, straight: [],
  legs: [[[1, 2, 3, 4].map(i => 'tripo1_Left_Limb_' + i), 1, false], [[0, 1, 2, 3].map(i => 'tripo0_Left_Limb_' + i), 1, true], [['bone_15', 'bone_16', 'bone_17', 'bone_18'], -1, false], [[0, 1, 2, 3].map(i => 'tripo0_Right_Limb_' + i), -1, true]],
  repair: S => { const id = n => S.bones.findIndex(q => q.name === n), to = new Map([25, 26, 27, 28].map((n, i) => [id('bone_' + n), id('tripo1_Left_Limb_' + (i + 1))])); for (let i = 0; i < S.n * 4; i++) if (to.has(S.idx[i])) S.idx[i] = to.get(S.idx[i]);
    const nb = S.bones[id('tripoHead_0')], p = nb.getWorldPosition(V()), K = (p.y - S.bones[id('tripoRoot')].getWorldPosition(V()).y) / 0.472, d = V(0, 0.183, 0.186).multiplyScalar(K), i0 = id('tripoHead_0'); addBone(S, 'HD', nb, p.clone().add(d)); const i1 = id('HD'), LL = d.lengthSq();
    for (let i = 0; i < S.n; i++) for (let c = 0; c < 4; c++) if (S.idx[i * 4 + c] === i0 && S.wt[i * 4 + c] > 0) { const k = smooth(0.78, 1.12, ((S.pos[i * 3 + 1] - p.y) * d.y + (S.pos[i * 3 + 2] - p.z) * d.z) / LL); if (k <= 0) continue; if (k >= 1) { S.idx[i * 4 + c] = i1; continue; } let e = 0; for (let j = 1; j < 4; j++) if (S.wt[i * 4 + j] < S.wt[i * 4 + e]) e = j; if (e === c) continue; const w = S.wt[i * 4 + c], lost = S.wt[i * 4 + e]; S.idx[i * 4 + e] = i1; S.wt[i * 4 + e] = w * k + lost; S.wt[i * 4 + c] = w * (1 - k); }
    tidy(S, 'tripoRoot', ['tripo1_Left_Limb_1', 'bone_15'], 'tripoSpine_0', ['tripo1_Left_Limb_4', 'bone_18', 'tripo0_Left_Limb_3', 'tripo0_Right_Limb_3']); return 1; },
  stride: 0.5, strideV: 0.3, girth: 0.55, run: 3, trot: 1.3, lift: 0.1, liftRun: 0.22, push: 2.4});
const LIZ = {root: 'tripoRoot', spine: ['tripoSpine_1', 'tripoSpine_2'], neck: ['bone_67', 'tripoHead_0', 'tripoHead_1', 'tripoHead_2'], tail: [0, 1, 2, 3, 4, 5].map(i => 'tripoTail_' + i),
  legs: [[['bone_11', 'bone_12', 'bone_13', 'bone_17'], 1, false], [[0, 1, 2].map(i => 'tripo0_Left_Limb_' + i).concat('bone_49'), 1, true],
    [[1, 2, 3, 4].map(i => 'tripo1_Left_Limb_' + i), -1, false], [[0, 1, 2].map(i => 'tripo0_Right_Limb_' + i).concat('bone_60'), -1, true]],
  repair: () => 0, base: 0.84, spread: 1.9, handZ: 0.05, handHi: 0.03, sprawl: 1.3, waddle: 0.13, stride: 0.22, strideV: 0.3, duty: 0.62, dutyRun: 0.5, trot: 0.8, run: 1.5, lift: 0.05, liftRun: 0.07, push: 3, turn: 1.6, turnRun: 2.4,
  walkOff: [0, -0.3, 0.5, 0.2], trotOff: [0, 0.5, 0.5, 0], gallop: [0, 0.5, 0.5, 0], rock: 0, flex: 0, bow: 0, bowFront: 0, flat: 0, belly: 0.15, lieFront: 0.06, lieHind: 0.05,
  rear: 0.84, mid: 0.3, dip: 0, neckDown: 0.8, stretch: 0, tuck: 0.3, tailSway: 0.05, toe: 0.6};
const LINES = ['The lion bends his great head into your hand. Nobody has told him yet what teeth are for.',
  'He rolls over like a kitten. The deer waits, stamping: it knows whose turn it is to be chased.', 'In this garden the lion hunts only so that he may be caught.'];
const ZLINES = ['It gets up on two legs, looks you over, and decides that walking like you is not worth the trouble.', 'Low on four legs it is a lizard. On two, for a moment, it might be anybody.'];
let ready = false, said = 0, zs = 0;
const LAND = new Map(), PLAIN = new WeakMap(), SPOTS = [0.33, 0.33, 0.5, 0, 0, 0.5, 0.5, 0.5, 0, 0];
function solids(x0, x1, z0, z1) {                         // what stands in the meadow at knee to shoulder height, read from the surfaces themselves
  const cell = 0.7, hit = new Map(), p = V(), a = V(), b = V(), m = new T.Matrix4(), S = new T.Sphere();
  const mark = (x, z, w) => { if (x > x0 && x < x1 && z > z0 && z < z1) { const k = (Math.floor(x / cell) + 500) * 1000 + Math.floor(z / cell) + 500; hit.set(k, (hit.get(k) || 0) + w); } };
  const tall = (x, z) => { const k = (Math.round(x * 3) + 600) * 1200 + Math.round(z * 3) + 600; let h = LAND.get(k); if (h === undefined) LAND.set(k, h = height(Math.round(x * 3) / 3, Math.round(z * 3) / 3)); return h; };
  const plainPos = P => { let q = PLAIN.get(P); if (!q) { q = new Float32Array(P.count * 3); for (let i = 0; i < P.count; i++) for (let c = 0; c < 3; c++) q[i * 3 + c] = comp(P, i, c); PLAIN.set(P, q); } return q; };
  const scan = (o, M) => {
    const P = o.geometry.attributes.position, I = o.geometry.index; if (!P) return; if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere();
    S.copy(o.geometry.boundingSphere).applyMatrix4(M); if (!(S.radius > 0.3) || S.center.x + S.radius < x0 || S.center.x - S.radius > x1 || S.center.z + S.radius < z0 || S.center.z - S.radius > z1) return;
    const n = I ? I.count : P.count, q = plainPos(P), e = M.elements, ix = I && I.array, step = 3 * Math.max(1, Math.floor(n / 3 / 9000));      // a finely carved rock is known well enough from nine thousand of its faces, each counting for those skipped
    const at = (i, v) => { const k = (ix ? ix[i] : i) * 3, x = q[k], y = q[k + 1], z = q[k + 2]; v.x = e[0] * x + e[4] * y + e[8] * z + e[12]; v.y = e[1] * x + e[5] * y + e[9] * z + e[13]; v.z = e[2] * x + e[6] * y + e[10] * z + e[14]; };
    for (let i = 0; i + 2 < n; i += step) { at(i, p); if (p.x < x0 - 3 || p.x > x1 + 3 || p.z < z0 - 3 || p.z > z1 + 3) continue; at(i + 1, a); at(i + 2, b); if (p.distanceToSquared(a) > 36) continue;      // the ground itself
      for (let j = 0; j < 5; j++) { const u = SPOTS[j * 2], v = SPOTS[j * 2 + 1], x = p.x + (a.x - p.x) * u + (b.x - p.x) * v, z = p.z + (a.z - p.z) * u + (b.z - p.z) * v; if (x < x0 || x > x1 || z < z0 || z > z1) continue; const h = p.y + (a.y - p.y) * u + (b.y - p.y) * v - tall(x, z); if (h > 0.45 && h < 1.5) mark(x, z, step / 3); } }
  };
  edenScene.traverse(o => { if (!o.isMesh || o.isSkinnedMesh || !o.visible || o.material.transparent) return; for (let q = o; q; q = q.parent) if (q === Z?.g || walkerSet.has(q)) return;
    if (o.isInstancedMesh) for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, m); scan(o, m.premultiply(o.matrixWorld).clone()); } else scan(o, o.matrixWorld); });
  return [...hit].filter(([, n]) => n > 1).map(([k]) => { const i = Math.floor(k / 1000) - 500, j = k % 1000 - 500; return [(i + 0.5) * cell, (j + 0.5) * cell, 0.45]; });
}
let walkerSet = new Set();
function setup() {
  const K = window.KIND || {}, moves = ['piglet', 'porcupine', 'hound', 'horse', 'unicorn', 'crane', 'lizardwalk', 'bearwalk', 'boarwalk', 'elephantwalk', 'monkey', 'lionwalk', 'playdeer']; walkerSet = new Set(moves.flatMap(k => K[k] || []));
  const all = solids(-68, 62, -90, -14), lion = (K.lionwalk || [])[0], deer = (named.find(n => n.name === "The lion's deer") || {}).g, liz = (K.lizardwalk || [])[0];
  if (lion && deer) {
    L = make(lion, LION); D2 = make(deer, DEER2);
    if (L && D2) {
      
      let best = 1e9;                      // the clearest round of meadow is their playground
      for (let x = 34; x <= 52; x += 1) for (let z = -48; z <= -38; z += 1) { let c = Math.hypot(x - 42, z + 43) * 0.25; for (const p of all) if (Math.hypot(p[0] - x, p[1] - z) < PR.r + 0.5) c++; for (let i = 0; i < 12; i++) if (!onLand(x + Math.cos(i) * 9, z + Math.sin(i) * 9, 1)) c += 5; if (c < best) { best = c; PR.c = [x, z]; } }
      PR.crowd = best; PR.av = all.filter(p => Math.hypot(p[0] - PR.c[0], p[1] - PR.c[1]) < PR.r + 9); [L.x, L.z] = spot(5); [D2.x, D2.z] = spot(5); for (const k of [L, D2]) for (const l of k.legs) { homeOf(k, l, 0, l.plant); l.foot.copy(l.plant); }
      PR.touch = L.sho.z + D2.sho.z + 0.95; begin('stroll');
      PR.bank = [PR.c[0] - PR.r, PR.c[1]]; for (let x = PR.c[0]; x > 10; x -= 0.25) if (FOUNTAINS.inRiver && FOUNTAINS.inRiver(x, PR.c[1])) { PR.bank[0] = x + L.sho.z + 0.9; break; }
      const n = named.find(k => k.g === lion); if (n) { n.r = 2.6; n.use = () => { say(n.name, LINES[said++ % LINES.length], 5500); begin('pet'); }; }
    } else { L = D2 = null; }
  }
  try { setupHerd(K, all); } catch (e) { console.warn('herd', e); BS.err = e.stack; }
  if (liz) { Z = make(liz, LIZ); if (Z) { LZ.home = [Z.x, Z.z]; Z.avoid = solids(Z.x - 7, Z.x + 7, Z.z - 7, Z.z + 7); const n = named.find(k => k.g === liz); if (n) n.use = () => { say(n.name, ZLINES[zs++ % ZLINES.length], 5000); LZ.t = 99; LZ.act = 'walk'; LZ.len = 0; Z.v = 0; stop(Z); LZ.force = true; }; } }
}
const near = (it, r) => Math.hypot(it.x - me.x, it.z - me.z) < r;
BS.tick = dt => {
  if (!worldReady) return; if (!ready) { ready = true; setup(); } if (HELL.in || BS.hold) return; dt = Math.min(dt, 0.05);
  if (L) { if (PR.act === 'pet' && mine(L) > 7) begin('stroll'); pride(dt); move(L, dt); move(D2, dt); for (const k of [L, D2]) if (near(k, 110)) BS.pose(k, dt); else k.g.position.set(k.x, height(k.x, k.z), k.z); }
  if (Z) { lizard(dt); move(Z, dt); if (near(Z, 70)) BS.pose(Z, dt); }
  herdTick(dt);
};
BS.step = dt => { if (L) { pride(dt); move(L, dt); move(D2, dt); BS.pose(L, dt); BS.pose(D2, dt); } if (Z) { lizard(dt); move(Z, dt); BS.pose(Z, dt); } };   // for tests
BS.scaled = scaled; BS.mirrorLeg = mirrorLeg; BS.addBone = addBone; BS.addTip = addTip; BS.tidy = tidy; BS.turnWorld = turnWorld; BS.solids = solids; BS.make = make; BS.GOATLIKE = x => Object.assign({}, GOAT, x); BS.stepHerd = herdTick; BS.choose = choose;
BS.huff = huff; BS.dest = dest; BS.begin = begin; BS.make = make; BS.plain = plain; BS.go = go; BS.stop = stop; BS.leap = leap; BS.move = move;
Object.defineProperty(BS, 'lion', {get: () => L}); Object.defineProperty(BS, 'deer', {get: () => D2}); Object.defineProperty(BS, 'liz', {get: () => Z});
})();
