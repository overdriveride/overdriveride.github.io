// What lives around the bridge: gulls that keep the rider company at sunset, and a whale that leaps beside the road.
import * as T from 'three';
import { U, lit } from './gfx.js';
import { place, heading, ROUTES, route } from './track.js';
const N = 16, P = new T.Vector3(), M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), S = new T.Vector3();
const HAWKS = [[500, 1500, 1], [8050, 9000, -1], [10300, 11300, 1]], FLOCKS = [[350, 1250, 1], [1900, 2700, -1], [3350, 4250, 1], [4500, 5000, -1]], LEAPS = [[2620, 1], [4860, -1], [7350, 1], [9050, -1]], R = Math.random;
export class Life {
  constructor(scene, actors) {
    this.scene = scene; this.a = actors; this.birds(); this.whales(); this.reset(0);
  }
  reset(s) { this.next = LEAPS.findIndex(w => w[0] > s + 60); if (this.next < 0) this.next = 99; this.w = null; this.whale.visible = false; }
  birds() {
    const pos = [], col = [], idx = [], add = (x, y, z, c) => { pos.push(x, y, z); col.push(c, c, c * 1.02); return pos.length / 3 - 1; }, quad = (a, b, c, d) => idx.push(a, b, c, a, c, d);
    // the body: rings along z, front at -z
    const rings = [[-.27, .004], [-.235, .018], [-.19, .036], [-.14, .037], [-.05, .06], [.06, .058], [.16, .032], [.22, .014]], n = 8; const at = rings.map(([z, r], j) => Array.from({ length: n }, (_, i) => add(Math.cos(i / n * 6.2832) * r, Math.sin(i / n * 6.2832) * r * .92 + (j < 4 ? .012 : 0), z, j < 2 ? .42 : .86)));
    for (let j = 0; j + 1 < rings.length; j++) for (let i = 0; i < n; i++) quad(at[j][i], at[j][(i + 1) % n], at[j + 1][(i + 1) % n], at[j + 1][i]);
    { const a = add(-.012, .004, .18, .88), b = add(.012, .004, .18, .88), c = add(.06, .004, .33, .92), d = add(-.06, .004, .33, .92); quad(a, b, c, d); }
    for (const k of [1, -1]) { const w = [[.03, -.09, .08, .62], [.17, -.125, .055, .5], [.33, -.13, .025, .48], [.5, -.085, .02, .42], [.63, -.02, .03, .1], [.7, .035, .045, .05]].map(([x, f, b, c]) => [add(x * k, .012, f, c), add(x * k, .012, b, c * 1.25)]); for (let i = 0; i + 1 < w.length; i++) quad(w[i][0], w[i + 1][0], w[i + 1][1], w[i][1]); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); g.setAttribute('ph', new T.InstancedBufferAttribute(new Float32Array(N).map(() => R() * 6.28), 1));
    const m = lit(new T.MeshStandardMaterial({ vertexColors: true, roughness: .8, side: T.DoubleSide }), { vel: { value: .12 }, key: 'gull', extra: s => { s.uniforms.time = U.time; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float ph;uniform float time;').replace('#include <begin_vertex>', 'vec3 transformed=position;{float x=abs(position.x),beat=smoothstep(-.35,.25,sin(time*.8+ph*3.)),a=sin(time*17.+ph)*beat,b=sin(time*17.+ph-.9)*beat;transformed.y+=max(x-.03,0.)*(.18+a*.75)+max(x-.33,0.)*(-.45+b*.8);transformed.x*=1.-.12*abs(a);transformed.y-=a*.03;}'); } });
    this.gulls = new T.InstancedMesh(g, m, N); this.gulls.frustumCulled = false; this.gulls.visible = false; this.scene.add(this.gulls); this.b = Array.from({ length: N }, (_, i) => ({ s: 5 + (i * 37 % N) / N * 30, l: 1.5 + R() * 7, y: 1.6 + R() * 4.6, f: .25 + R() * .3, p: R() * 6.28 }));
  }
  whales() {
    const w = this.a.models.whale; w.lods[0].translate(0, -.38, 0); const t = this.t = { value: 0 }, m = lit(new T.MeshPhysicalMaterial({ map: w.mat.map, normalMap: w.mat.normalMap, roughnessMap: w.mat.roughnessMap, roughness: .55, metalness: 0, clearcoat: .7, clearcoatRoughness: .18 }), { vel: { value: .3 }, key: 'whale', extra: s => { s.uniforms.sway = t; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float sway;').replace('#include <begin_vertex>', 'vec3 transformed=position;{float k=max(position.z,0.);transformed.y+=k*k*sin(sway*3.2)*.55;float n=max(-position.z-.1,0.);transformed.y+=n*n*.25*sin(sway*1.7+1.);}'); } });
    this.whale = new T.Mesh(w.lods[0], m); this.whale.scale.setScalar(15); this.whale.rotation.order = 'YXZ'; this.whale.frustumCulled = false; this.whale.visible = false; this.scene.add(this.whale); this.wm = m;
  }
  // returns 'leap' at the moment the whale comes out of the water
  step(sim, dt, sea) {
    const p = sim.p, env = this.scene.environmentIntensity; let said = null;
    let k = 0, side = 1; for (const [a, b, d] of ROUTES[route].sea ? FLOCKS : route === 'serra' ? HAWKS : []) { const x = Math.min((p.s - a) / 260, (b - p.s) / 200); if (x > k) { k = Math.min(1, x); side = d; } } k = k * k * (3 - 2 * k); this.gulls.visible = k > .01;
    if (k > .01) { const t = U.time.value; this.b.forEach((b, i) => { const s = p.s + b.s + Math.sin(t * b.f + b.p) * 5 + (1 - k) * 50, l = side * (15.2 + b.l + Math.sin(t * b.f * 1.7 + b.p * 2) * 1.6 + (1 - k) * 55), y = b.y + Math.sin(t * b.f * 2.1 + b.p) * .8 + (1 - k) * 16; place(s, l, y, P); E.set(Math.cos(t * b.f * 2.1 + b.p) * .12, -heading(s) - side * Math.cos(t * b.f * 1.7 + b.p * 2) * .12, -side * Math.sin(t * b.f * 1.7 + b.p * 2) * -.3, 'YXZ'); M.compose(P, Q.setFromEuler(E), S.setScalar(1.35)); this.gulls.setMatrixAt(i, M); }); this.gulls.instanceMatrix.needsUpdate = true; }
    const n = ROUTES[route].sea && LEAPS[this.next]; if (n && p.s > n[0] && sim.state === 'ride') { this.next++; this.w = { s: p.s + p.v * 2.2 + 30, l: n[1] * 27, side: n[1], t: 0, out: false, fell: false, shown: false }; }
    const w = this.w; this.look = 0; if (w) {
      w.t += dt; this.t.value = w.t; const t = w.t, y = sea - 9.5 + 21.6 * t - 4.9 * t * t, roll = Math.min(1, Math.max(0, (t - .9) / 3.1)); this.whale.visible = t > .15 && t < 5.3; place(w.s + t * 2.5, w.l + w.side * t * .8, y, this.whale.position); this.whale.rotation.set(1.3 - 1.4 * Math.max(0, (t - .8) / 3.3), -heading(w.s) - w.side * -.55, w.side * -1.9 * roll * roll);
      const a = this.a, c = { r: .5 + env * .5, g: .55 + env * .5, b: .6 + env * .5 }, big = (n, up, out, size, spread) => { for (let i = 0; i < n; i++) { const an = R() * 6.28, d = R() ** .5 * spread; a.spray(w.s + t * 2.5 + Math.cos(an) * d, w.l + Math.sin(an) * d, sea + .3 + R() * 1.5, 1, up, Math.sin(an) * out, Math.cos(an) * out, { ...c, size: size * (.4 + R()), grow: 1.3, a: .16 + R() * .22, life: 1 + R() * 1.4, w: 9, drag: .5 }); } }, rate = r => { const x = dt * r; return R() < x % 1 ? Math.ceil(x) : x | 0; };
      if (!w.out && y > sea - 5) { w.out = true; said = 'leap'; } if (!w.shown && t > .75) { w.shown = true; said = 'show'; } if (w.out && t < 1.5) big(rate(420), 9, 4.5, .75, 3);
      if (t > .6 && t < 4) for (let i = rate(170); i > 0; i--) { const z = (R() - .5) * .8; P.set((R() - .5) * .2, .1, z).applyMatrix4(this.whale.matrixWorld); if (P.y > sea) a.add(P, (R() - .5) * 1.5, R() * 1.5 + 1, (R() - .5) * 1.5, { ...c, life: .7 + R() * .8, size: .1 + R() * .28, grow: .9, a: .2 + R() * .2, w: 9.8, drag: .3 }); }
      if (t > 3.7 && t < 4.5) big(rate(1100), 13, 9, 1.15, 5.5); if (t > 3.75 && !w.fell) { w.fell = true; said = 'fell'; }
      this.look = Math.max(0, Math.min(1, (t - .6) / .7)) * Math.max(0, Math.min(1, (4 - t) / .8)) * (w.s > p.s + 4 ? 1 : 0); if (t > 7) { this.w = null; this.whale.visible = false; }
    }
    this.wm.envMap = this.gulls.material.envMap = this.scene.environment; this.wm.envMapIntensity = env * 1.5; this.gulls.material.envMapIntensity = env * 1.2; return said;
  }
}
