// Oil that runs out of the drain hole into the pan: stream, last drops, ripples and the rising surface.
import * as T from 'three';
const G = 98, SEG = 30, RAD = 12; // 1 unit = 100 mm
export function makeOil(scene, pan) {
  const mat = new T.MeshPhysicalMaterial({ roughness: .07, clearcoat: 1, clearcoatRoughness: .04, side: T.DoubleSide }), pool = new T.MeshPhysicalMaterial({ roughness: .05, clearcoat: 1, clearcoatRoughness: .03 }), grp = new T.Group(); scene.add(grp);
  const stream = new T.Mesh(new T.CylinderGeometry(1, 1, 1, RAD, SEG, true), mat), base = stream.geometry.attributes.position.array.slice(); stream.frustumCulled = false; stream.castShadow = true;
  const drops = Array.from({ length: 5 }, () => { const m = new T.Mesh(new T.SphereGeometry(.05, 14, 10), mat); m.userData = { v: 0 }; return m; }), hang = new T.Mesh(new T.SphereGeometry(.06, 14, 10), mat);
  const s = new T.Shape(); { const w = pan.w / 2, d = pan.d / 2, r = .12; s.moveTo(-w + r, -d); s.lineTo(w - r, -d); s.quadraticCurveTo(w, -d, w, -d + r); s.lineTo(w, d - r); s.quadraticCurveTo(w, d, w - r, d); s.lineTo(-w + r, d); s.quadraticCurveTo(-w, d, -w, d - r); s.lineTo(-w, -d + r); s.quadraticCurveTo(-w, -d, -w + r, -d); }
  const top = new T.Mesh(new T.ShapeGeometry(s, 6).rotateX(-Math.PI / 2), pool); top.receiveShadow = true; const rings = [0, 1, 2].map(() => new T.Mesh(new T.TorusGeometry(1, .035, 8, 40).rotateX(Math.PI / 2), pool)), splash = new T.Mesh(new T.SphereGeometry(.16, 20, 12).scale(1, .35, 1), pool);
  for (const m of [stream, hang, top, splash, ...drops, ...rings]) { m.visible = false; m.raycast = () => { }; grp.add(m); }
  let o = null, ml = 0; const y = () => pan.y + .03 + Math.min(.27, ml / 3000 * .24), level = () => { const k = Math.min(1, .28 + ml / 500); top.visible = ml > 0; top.scale.set(k, 1, k); top.position.set(pan.x + (o ? (o.p.x - pan.x) * (1 - k) : 0), y(), pan.z + (o ? (o.p.z - pan.z) * (1 - k) : 0)); };
  const stop = () => { o = null; for (const m of [stream, hang, splash, ...drops, ...rings]) m.visible = false; };
  return {
    get ml() { return ml; }, get on() { return !!o; }, stop, reset() { stop(); ml = 0; level(); },
    // p = drain hole (world), amount in ml, q = 0 black … 100 fresh
    start(p, amount, q) { if (ml > 300) ml = 0; const c = new T.Color('#0b0705').lerp(new T.Color('#6a3405'), (q / 100) ** 1.4); mat.color.copy(c); pool.color.copy(c).multiplyScalar(.8); o = { p: p.clone(), amount, t: 0, T: Math.min(9, Math.max(4, amount / 1500 * 6.5)), n: 0, next: 0, snd: 0 }; },
    // Returns 0 = nothing moves, 1 = moving, 2 = moving and time for a pouring sound.
    tick(dt) {
      if (!o) return 0; o.t += dt; const { p, t } = o, k = t / o.T, f = k < 1 ? Math.min(1, (1 - k) * 2.2) ** .6 : 0, ys = y(), H = p.y - ys, head = Math.min(H, .5 * G * t * t);
      if (f > 0) { const a = stream.geometry.attributes.position, v0 = 7, r0 = .085 * (.35 + .65 * f); stream.visible = true; for (let i = 0; i < a.count; i++) { const u = .5 - base[i * 3 + 1], d = u * head, r = r0 * Math.sqrt(v0 / Math.sqrt(v0 * v0 + 2 * G * d)) * 1.25 * (1 + .16 * Math.sin(d * 7 - t * 30) * u + .1 * Math.sin(d * 17 - t * 47) * u) * (u < .04 ? 1.25 : 1), w = u * u * .05 * Math.sin(t * 5 - d * 1.3); a.setXYZ(i, p.x + base[i * 3] * r + w, p.y - d, p.z + base[i * 3 + 2] * r + w * .6); } a.needsUpdate = true; stream.geometry.computeVertexNormals(); if (head >= H) ml += o.amount * dt / o.T * 1.12; ml = Math.min(ml, 3000); } else stream.visible = false;
      const hit = f > 0 && head >= H; splash.visible = hit; splash.position.set(p.x, ys + .01, p.z); splash.scale.setScalar(.75 + .25 * Math.sin(t * 40)); rings.forEach((m, i) => { const u = (t * 1.5 + i / 3) % 1; m.visible = hit || k >= 1 && drops.some(d => d.userData.hit > t - .8); m.position.set(p.x, ys + .004, p.z); m.scale.set(.12 + u * .4, .5 * (1 - u) + .02, .12 + u * .4); });
      // Last drops
      if (k >= 1) { hang.visible = true; const w = Math.min(1, (t - o.next + .5) * 2); hang.position.set(p.x, p.y - .03 - .04 * w, p.z); hang.scale.set(.7 + .25 * w, .7 + .7 * w, .7 + .25 * w); if (t > o.next && o.n < 9) { const d = drops[o.n % 5]; d.visible = true; d.position.set(p.x, p.y - .08, p.z); d.userData.v = 0; o.next = t + .22 + o.n * .11; o.n++; } if (o.n >= 9 && !drops.some(d => d.visible)) { stop(); level(); return 1; } }
      for (const d of drops) if (d.visible) { d.userData.v += G * dt; d.position.y -= d.userData.v * dt; d.scale.set(1, 1.3, 1); if (d.position.y < ys) { d.visible = false; d.userData.hit = t; } }
      level(); if (hit && t > o.snd) { o.snd = t + .42; return 2; } return 1;
    },
  };
}
