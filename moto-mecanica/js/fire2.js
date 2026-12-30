// The combustion view of a two-stroke engine: no valves. The piston itself opens and closes windows in the cylinder wall,
// and the closed crankcase below it works as a pump. Everything is a pure function of the crank position.
import * as T from 'three';
import { VERT, FRAG, dots, glassMat } from './fire.js';
const { PI, sin, cos, exp, min, max, sqrt } = Math, S = (a, b, x) => { const t = min(1, max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, V = (x, y, z) => new T.Vector3(x, y, z);
export function makeFire2(dyn, parts, lite) {
  const root = dyn.piston.parent.parent, geo = parts.piston.meshes[0].geometry; geo.computeBoundingBox(); const B = geo.boundingBox.max.x * .985, crown = geo.boundingBox.max.y, roof = 1.63, NI = lite ? 80 : 150, NX = lite ? 70 : 120, N = NI * 3 + NX + 6;
  let seed = 3; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const light = new T.PointLight('#ff8a2a', 0, 4); root.add(light);
  const pm = dots(), vol = new T.Mesh(new T.CylinderGeometry(B, B, 1, 48), new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, vertexShader: VERT, fragmentShader: FRAG(lite ? 9 : 26), uniforms: Object.fromEntries(['uB', 'uH', 'uR', 'uHeat', 'uMix', 'uBurnt', 'uT', 'uA'].map(k => [k, { value: 1 }]).concat([['uS', { value: V(0, 0, 0) }]])) })), u = vol.material.uniforms; u.uB.value = B;
  const g = new T.BufferGeometry(), at = (n, s) => { const a = new T.BufferAttribute(new Float32Array(N * s), s); a.setUsage(T.DynamicDrawUsage); g.setAttribute(n, a); return a.array; }, pos = at('position', 3), rgba = at('rgba', 4), size = at('size', 1), pts = new T.Points(g, pm);
  // Fresh grains live a little over two turns: sucked into the crankcase, pushed up through a side channel, squeezed, burnt.
  const fresh = Array.from({ length: NI }, () => { const w = rnd() * 2 * PI, side = rnd(); return { s: .56 + rnd() * .34, d: .12 + rnd() * .06, t: 1.33 + rnd() * .22, e: .13 + rnd() * .06, ca: w, cr: .18 + rnd() * .36, cz: (rnd() < .5 ? -1 : 1) * (.31 + rnd() * .04), side: side < .42 ? 1 : side < .84 ? -1 : 0, a: rnd() * 2 * PI, r: sqrt(rnd()) * B * .88, h: .06 + rnd() * .88, fuel: rnd() < .62, j: [rnd() - .5, rnd() - .5, rnd() - .5], z: .7 + rnd() * .7 }; });
  const burnt = Array.from({ length: NX }, () => ({ s: .235 + rnd() ** 1.6 * .34, d: .13 + rnd() * .08, a: rnd() * 2 * PI, r: sqrt(rnd()) * B * .9, h: .06 + rnd() * .88, j: [rnd() - .5, rnd() - .5, rnd() - .5], z: .7 + rnd() * .7 }));
  const glass = new T.Group(), gm = glassMat(), pipe = (P, r) => new T.TubeGeometry(new T.CatmullRomCurve3(P.map(q => V(...q))), 30, r, 20, false);
  const side = s => [[-.02, .5, .36 * s], [-.02, .72, .5 * s], [0, .95, .47 * s], [0, 1.06, .27 * s]], back = [[-.34, .5, 0], [-.46, .74, 0], [-.44, .97, 0], [-.27, 1.08, 0]], IN = [[-2.0, 1.02, 0], [-1.36, .78, 0], [-.92, .64, 0], [-.42, .46, 0]], OUT = [[.27, 1.13, 0], [.62, 1.12, 0], [1.05, 1.0, .02], [1.45, .7, .1]];
  for (const x of [new T.CylinderGeometry(B * 1.03, B * 1.03, roof - .62, 64, 1, true).translate(0, (roof + .62) / 2, 0), new T.CylinderGeometry(.6, .6, .74, 64, 1, true).rotateX(PI / 2), pipe(side(1), .1), pipe(side(-1), .1), pipe(back, .1), pipe(IN, .23), pipe(OUT, .2)]) glass.add(new T.Mesh(x, gm));
  // The bowl of the carburettor and its small jet.
  const im = new T.MeshStandardMaterial({ color: '#c9a24a', metalness: .8, roughness: .35 }), ib = new T.MeshStandardMaterial({ color: '#1f5fd0', roughness: .5 }); for (const [r, h, y, m] of [[.025, .26, .66, im], [.17, .26, .4, ib], [.05, .08, .24, im]]) { const c = new T.Mesh(new T.CylinderGeometry(r, r, h, 24), m); c.position.set(-1.4, y, 0); glass.add(c); }
  glass.traverse(m => { m.frustumCulled = false; m.raycast = () => { }; if (m.material === gm) m.renderOrder = 8; }); glass.visible = false; root.add(glass);
  for (const m of [vol, pts]) { m.frustumCulled = false; m.visible = false; m.raycast = () => { }; m.renderOrder = 7; root.add(m); } vol.renderOrder = 6;
  const way = new Float32Array(18), p = new Float32Array(3), q3 = new Float32Array(3), WHITE = [3, 4, 6], FUEL = [1, .55, .08], AIR = [.45, .75, 1], BLUE = [.2, .32, .62], grey = [0, .13, .13], NONE = [0, 0, 0], ways = { 1: side(1), '-1': side(-1), 0: back };
  const path = (t, n) => { const u = min(n - 1e-4, max(0, t) * n), i = u | 0, k = u - i; for (let c = 0; c < 3; c++) p[c] = way[i * 3 + c] + (way[i * 3 + 3 + c] - way[i * 3 + c]) * k; }, put3 = (i, x, y, z) => { way[i * 3] = x; way[i * 3 + 1] = y; way[i * 3 + 2] = z; };
  let shown = false, k = 0, fade = 1; const put = (p, c, a, s) => { const i3 = k * 3, i4 = k * 4; pos[i3] = p[0]; pos[i3 + 1] = p[1]; pos[i3 + 2] = p[2]; rgba[i4] = c[0]; rgba[i4 + 1] = c[1]; rgba[i4 + 2] = c[2]; rgba[i4 + 3] = a * fade; size[k++] = s; };
  return {
    // f = one turn: 0 burning, .23 exhaust window opens, .32 to .68 side windows open, then compression
    update(f, o) {
      shown = true; k = 0; fade = o.fade; pm.uniforms.uK.value = o.k; const y0 = dyn.piston.position.y + crown, H = max(.02, roof - y0), F = o.fuel ? .5 + .5 * max(.25, o.thr) : 0, t = (f + .035) % 1, lit = o.on && F > 0 && t < .62, R = lit ? min(t / .13, 1.4) * B * 2 : 0, heat = lit ? exp(-max(0, t - .12) * 5) * S(0, .02, t) * (1 - S(.25, .42, t)) : 0;
      vol.visible = pts.visible = true; glass.visible = !!o.glass; vol.position.set(0, (y0 + roof) / 2, 0); vol.scale.y = H; u.uH.value = H; u.uS.value.set(0, H / 2 - .02, 0); u.uR.value = R; u.uHeat.value = heat * (.65 + .35 * F); u.uT.value = f * 9; u.uA.value = o.fade;
      u.uMix.value = F * (t < .14 ? 2 : f > .34 ? S(.36, .66, f) * .55 + S(.68, .96, f) * 1.5 : 0); u.uBurnt.value = lit ? S(.13, .24, t) * (1 - S(.3, .6, t)) * .9 : 0; light.intensity = heat * 11 * o.fade; light.position.set(0, roof - .1, 0);
      for (const q of fresh) for (let n = 0; n < 3; n++) { // the same grain in three successive turns
        const age = f + n; let a = 0, s = 1; const col = q.fuel ? FUEL : AIR; if (age < q.s || age > 2.2 || q.fuel && !F) { put(p, NONE, 0, 0); continue; }
        const w = q.ca - age * 2.4, cx = q.cr * cos(w), cy = q.cr * sin(w), [j0, j1, j2] = q.j;
        if (age < q.s + q.d) { const v = (age - q.s) / q.d; if (q.fuel) put3(0, -1.4, .78, 0); else put3(0, -1.95 + j0 * .1, 1.0 + j1 * .3, j2 * .3); put3(1, -1.15, .71 + j1 * .22, j2 * .3); put3(2, -.8, .6 + j1 * .3, j2 * .4); put3(3, -.42, .46 + j1 * .16, j2 * .5); put3(4, cx, cy, q.cz); path(v, 4); a = min(1, v * 8) * .95; }
        else if (age < q.t) { p[0] = cx; p[1] = cy; p[2] = q.cz; a = .8; s = .9; }
        else { const y = y0 + q.h * H, x1 = q.r * cos(q.a + age * 2), z1 = q.r * sin(q.a + age * 2), v = (age - q.t) / q.e; if (v < 1) { const W = ways[q.side]; put3(0, cx, cy, q.cz); for (let i = 0; i < 4; i++) put3(i + 1, W[i][0] + j0 * .1, W[i][1] + j1 * .08, W[i][2] + j2 * .08); put3(5, x1, y, z1); path(v, 5); a = .95; } else { p[0] = x1; p[1] = y; p[2] = z1; a = q.fuel ? .8 : .5; s = .85; }
          if (age >= 1.96 && lit && sqrt(p[0] ** 2 + (roof - p[1]) ** 2 + p[2] ** 2) < R) a = 0; if (age > 2.15) a = 0; }
        put(p, col, a, (q.fuel ? .034 : .026) * q.z * s);
      }
      for (const q of burnt) { // burnt gas: out through the big window at the front
        const a = o.on && F && f > .15 && f < .95 ? max(0, (f - q.s) / (q.d * 1.5)) : 2; if (a >= 1) { put(p, NONE, 0, 0); continue; } const y = y0 + q.h * H; q3[0] = q.r * cos(q.a); q3[1] = y; q3[2] = q.r * sin(q.a);
        if (a > 0) { const [, j1, j2] = q.j; put3(0, q3[0], y, q3[2]); for (let i = 0; i < 4; i++) put3(i + 1, OUT[i][0], OUT[i][1] + j1 * .2, OUT[i][2] + j2 * .26); path(a, 4); } else { p[0] = q3[0]; p[1] = y; p[2] = q3[2]; } const hot = max(0, 1 - (f - .2) * 2.6); grey[0] = .16 + hot * .9; grey[1] = .14 + hot * .26; put(p, o.smoke ? BLUE : grey, S(.15, .24, f) * .75 * (a > .75 ? (1 - a) * 4 : 1), .08 * q.z);
      }
      const sp = o.on ? max(0, 1 - Math.abs(t - .012) / .03) : 0; for (let n = 0; n < 6; n++) { const a = n * 2.4 + f * 300; p[0] = n ? cos(a) * .035 : 0; p[1] = roof - .04 - (n ? .02 * (n % 3) : 0); p[2] = n ? sin(a) * .035 : 0; put(p, WHITE, sp, n ? .04 : .15); }
      for (const n of ['position', 'rgba', 'size']) g.attributes[n].needsUpdate = true;
    },
    hide() { if (!shown) return; shown = false; light.intensity = 0; vol.visible = pts.visible = glass.visible = false; },
  };
}
