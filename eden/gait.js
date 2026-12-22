/* ---------- the giraffe's walk, worked out hoof by hoof instead of played from a clip.
   Every hoof has a footprint on the ground: it lands there, stays exactly there while the body passes over it, then swings in an arc to
   the next print. The legs are bent to reach (two-bone inverse kinematics). A giraffe nearly paces: the hind and fore leg of one side
   move almost together, then the other side. The body rises and falls with the steps and the long neck counter-swings. ---------- */
(() => {
const GT = window.GAIT = {list: []};
const v = () => new T.Vector3(), A = v(), B = v(), C = v(), G = v(), K = v(), D = v(), H = v(), P0 = v(), P1 = v(), up = new T.Vector3(0, 1, 0);
const q1 = new T.Quaternion(), q2 = new T.Quaternion(), qp = new T.Quaternion(), qy = new T.Quaternion(), ax = v();

function turnWorld(bone, q) {                               // turn a bone by a rotation given in world axes
  bone.parent.getWorldQuaternion(qp); q2.copy(qp).invert();
  bone.quaternion.premultiply(qp).premultiply(q).premultiply(q2);
}
function setup(g, o) {
  let sk = null; g.traverse(x => { if (x.isSkinnedMesh && !sk) sk = x; });
  const w = walkers.find(x => x.g === g); if (!sk || !w) return;
  const mi = mixers.findIndex(m => { let hit = false; m.getRoot().traverse(x => { if (x === sk) hit = true; }); return hit; });
  if (mi >= 0) { mixers[mi].stopAllAction(); mixers.splice(mi, 1); }
  const keep = g.rotation.clone(); g.rotation.set(0, 0, 0); g.updateMatrixWorld(true);
  const bones = []; g.traverse(b => { if (b.isBone) bones.push(b); });
  const find = re => bones.filter(b => re.test(b.name)).sort((a, b) => a.name.localeCompare(b.name));
  const local = b => b.getWorldPosition(v()).sub(g.position);
  const legs = [];
  for (const end of ['0', '1']) for (const side of ['Left', 'Right']) {
    const c = find(new RegExp(end + '_' + side + '_Limb_\\d')); if (c.length < 3) continue;
    legs.push({c, side, z: local(c[0]).z});
  }
  if (legs.length !== 4) return;
  const mid = legs.reduce((s, l) => s + l.z, 0) / 4;
  for (const l of legs) {
    // the rig is not the same on every leg, so the joints are told by where they are: the wrist or hock is the one near a quarter of the height
    l.front = l.z > mid; const c = l.c, k = c.map((b, i) => [Math.abs(local(b).y - o.fold), i]).sort((a, b) => a[0] - b[0])[0][1];
    l.b = c[k]; l.a = l.front ? c[k - 1] : c[0]; l.e = c[k + 1] || null;
    l.pa = local(l.a); l.pe = l.e ? local(l.e) : null;
  }
  for (const l of legs) {
    const twin = legs.find(m => m !== l && m.front === l.front);
    if (!l.pe) l.pe = v().set(0, twin.pe.y, local(l.b).z + twin.pe.z - local(twin.b).z);
    if (!l.e) { l.pe.x = -twin.pe.x; l.tip = l.b.worldToLocal(l.pe.clone().add(g.position)); }   // no bone at this fetlock: mirror the other side
    l.at = out => l.e ? l.e.getWorldPosition(out) : l.b.localToWorld(out.copy(l.tip));
    l.foot = v().set(l.pe.x, 0, l.pa.z * 0.45 + l.pe.z * 0.55);           // where this hoof stands at rest, under its hip
    l.hi = l.pe.y; l.off = (l.side === 'Left' ? 0 : 0.5) + (l.front ? -0.18 : 0);
    l.eq = l.e && l.e.getWorldQuaternion(new T.Quaternion());
    l.bend = l.front ? 1 : -1;                                          // the wrist folds forward, the hock backward
  }
  const root = legs[0].a.parent; let top = root; while (top.parent && top.parent.isBone) top = top.parent;
  const it = {g, w, legs, top, bones, rest: bones.map(b => [b, b.quaternion.clone(), b.position.clone()]), ty: top.position.clone(),
    neck: find(/Head_[0-3]$/), spine: find(/Spine_[12]$/), ph: Math.random() * 9, S: o.stride, duty: o.duty, lift: o.lift, drop: o.drop};
  const hind = Math.min(...legs.map(l => l.pa.z));                       // the bones that hang behind the hips are the tail
  it.tail = bones.filter(b => !/Limb|Head|Spine/.test(b.name) && local(b).z < hind - 0.15);
  it.pu = top.parent.getWorldScale(v()).y;
  g.rotation.copy(keep); GT.list.push(it);
}
// where the body is, and which way it looks, after walking a distance along its round
function pathAt(w, dist, out) { const t = dist / w.r; out.set(w.c[0] + Math.cos(t) * w.r, 0, w.c[1] + Math.sin(t) * w.r); return Math.atan2(-Math.sin(t), Math.cos(t)); }
function print(it, l, n, out) { const y = pathAt(it.w, (n + it.duty / 2 - l.off) * it.S, out); out.add(H.copy(l.foot).applyAxisAngle(up, y)); out.y = height(out.x, out.z); return out; }

GT.pose = (it, dt) => {
  const {g, w, legs} = it, dist = w.t * w.r, beat = dist / it.S; it.ph += dt;
  for (const [b, q, p] of it.rest) { b.quaternion.copy(q); b.position.copy(p); }
  const yaw = g.rotation.y, tau = Math.PI * 2;
  it.top.position.y = it.ty.y + (-it.drop + Math.cos(beat * tau * 2) * 0.022) / it.pu;      // two gentle rises in every stride
  g.updateMatrixWorld(true);
  const side = ax.set(1, 0, 0).applyAxisAngle(up, yaw).clone(), fwd = v().set(0, 0, 1).applyAxisAngle(up, yaw);
  for (const b of it.spine) turnWorld(b, q1.setFromAxisAngle(fwd, Math.sin(beat * tau) * 0.012));
  const nod = Math.sin(beat * tau * 2 + 0.9) * 0.022, look = Math.sin(it.ph * 0.23) * 0.09 + Math.sin(it.ph * 0.11 + 2) * 0.06;
  it.neck.forEach((b, i) => { turnWorld(b, q1.setFromAxisAngle(side, nod * (i < 2 ? 1 : -0.7))); turnWorld(b, q1.setFromAxisAngle(up, look * (0.3 + i * 0.25))); });
  it.tail.forEach((b, i) => turnWorld(b, q1.setFromAxisAngle(fwd, Math.sin(it.ph * 1.7 - i * 0.7) * 0.1)));
  g.updateMatrixWorld(true);
  for (const l of legs) {
    const c = beat + l.off, n = Math.floor(c), f = c - n; let air = 0;
    print(it, l, n, G);
    if (f > it.duty) {                                      // swinging to the next print
      const k = (f - it.duty) / (1 - it.duty), e = k * k * k * (k * (k * 6 - 15) + 10);
      print(it, l, n + 1, P1); G.lerp(P1, e); air = Math.sin(Math.PI * k) ** 2; G.y += air * it.lift;
    }
    G.y += l.hi;
    l.a.getWorldPosition(A); l.b.getWorldPosition(B); l.at(C);
    const l1 = A.distanceTo(B), l2 = B.distanceTo(C); D.copy(G).sub(A); let d = D.length();
    const far = (l1 + l2) * 0.9995, soft = far * 0.02, near = far - soft;
    if (d > near) d = near + soft * (1 - Math.exp(-(d - near) / soft));                      // never snaps dead straight
    D.normalize();
    const along = (l1 * l1 - l2 * l2 + d * d) / (2 * d), out = Math.sqrt(Math.max(0, l1 * l1 - along * along));
    K.copy(fwd).multiplyScalar(l.bend).addScaledVector(D, -D.dot(fwd) * l.bend).normalize();
    P0.copy(A).addScaledVector(D, along).addScaledVector(K, out);                             // where the joint must be
    turnWorld(l.a, q1.setFromUnitVectors(H.copy(B).sub(A).normalize(), P1.copy(P0).sub(A).normalize())); l.a.updateMatrixWorld(true);
    l.b.getWorldPosition(B); l.at(C); P1.copy(A).addScaledVector(D, d);
    turnWorld(l.b, q1.setFromUnitVectors(H.copy(C).sub(B).normalize(), P1.sub(B).normalize())); l.b.updateMatrixWorld(true);
    // the hoof lies flat on the ground, and hangs back while it is in the air
    if (l.e) {
      qy.setFromAxisAngle(up, yaw); q1.setFromAxisAngle(side, air * 0.75).multiply(qy).multiply(l.eq);
      l.e.parent.getWorldQuaternion(qp).invert(); l.e.quaternion.copy(qp).multiply(q1); l.e.updateMatrixWorld(true);
    }
    if (GT.log) GT.log(it, l, f, l.at(v()), G);
  }
};
let ready = false;
GT.tick = dt => {
  if (!worldReady) return;
  if (!ready) { ready = true; for (const g of (window.KIND || {}).giraffe || []) setup(g, {fold: 1.25, stride: 1.5, duty: 0.6, lift: 0.24, drop: 0.15}); }
  if (HELL.in) return;
  for (const it of GT.list) if (Math.hypot(it.g.position.x - me.x, it.g.position.z - me.z) < 140) GT.pose(it, dt);
};
})();
