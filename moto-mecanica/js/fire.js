// What happens inside the cylinder: air and fuel come in, get squeezed, the spark lights them, the burnt gas leaves.
// Everything is a pure function of the crank position, so it looks right at any speed.
import * as T from 'three';
import { merge } from './shapes.js';
const { PI, sin, cos, exp, min, max, sqrt } = Math, S = (a, b, x) => { const t = min(1, max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export const VERT = 'varying vec3 vP; varying vec3 vO; void main(){ vP = position; vO = (inverse(modelMatrix) * vec4(cameraPosition, 1.)).xyz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }';
// The gas is drawn by walking through the cylinder in small steps.
export const FRAG = n => `#define STEPS ${n}
varying vec3 vP; varying vec3 vO; uniform float uB, uH, uR, uHeat, uMix, uBurnt, uT, uA; uniform vec3 uS;
float ns(vec3 p){ return .5 + .25 * (sin(p.x * 9. + uT * 5. + sin(p.y * 7. - uT * 3.) * 1.3) * cos(p.z * 8. - uT * 4. + sin(p.x * 6.)) + sin(p.y * 17. + uT * 7. + p.z * 13.) * cos(p.x * 19. - uT * 6.)); }
void main(){ vec3 k = vec3(1., uH, 1.), a = vP * k, d = normalize(a - vO * k); float A = dot(d.xz, d.xz) + 1e-6, b = dot(a.xz, d.xz), c = dot(a.xz, a.xz) - uB * uB, far = (-b + sqrt(max(0., b * b - A * c))) / A;
  if (abs(d.y) > 1e-4) far = min(far, ((d.y > 0. ? .5 : -.5) * uH - a.y) / d.y); far = max(far, 0.); float st = far / float(STEPS), j = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5); vec3 col = vec3(0.); float al = 0.;
  for (int i = 0; i < STEPS; i++) { vec3 q = a + d * st * (float(i) + j); float n = ns(q), r = length(q - uS) + (n - .5) * .16, burn = 1. - smoothstep(uR - .07, uR + .01, r), edge = exp(-abs(r - uR) * 26.) * step(.01, uR) * step(uR, uB * 2.6);
    float hot = burn * uHeat, dh = hot * (.6 + 2.2 * n) * 2.6, db = edge * uHeat * 3., dm = uMix * (1. - burn) * (.45 + n) * 1.5, ds = burn * uBurnt * (.3 + n) * 1.6 * (1. - uHeat), de = dh + db + dm + ds + 1e-5, w = 1. - exp(-de * st * 2.2);
    vec3 fire = mix(vec3(.85, .07, 0.), vec3(1.25, .62, .06), clamp(uHeat * (n * 1.7 - .1) + .25 * uHeat, 0., 1.));
    col += (1. - al) * w * (fire * dh + vec3(.35, .6, 1.2) * db + vec3(.62, .38, .12) * dm + vec3(.17, .145, .135) * ds) / de; al += (1. - al) * w; }
  al = clamp(al, 0., .96); gl_FragColor = vec4(col / max(al, .02), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  gl_FragColor = vec4(gl_FragColor.rgb * al * uA, al * uA); }`;
// Round soft dots, and clear glass that only shows at its edges. Also used by the two-stroke view.
export const dots = () => new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uK: { value: 500 } }, vertexShader: 'attribute vec4 rgba; attribute float size; uniform float uK; varying vec4 c; void main(){ c = rgba; vec4 p = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * p; gl_PointSize = rgba.a > 0. ? max(1.5, size * uK / -p.z) : 0.; }', fragmentShader: 'varying vec4 c; void main(){ float d = length(gl_PointCoord - .5) * 2.; if (d > 1. || c.a < .01) discard; float k = 1. - d * d; gl_FragColor = vec4(c.rgb * (.75 + .5 * k), 1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\ngl_FragColor.a = c.a * k; }' });
export const glassMat = () => new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, vertexShader: 'varying vec3 n; varying vec3 e; void main(){ vec4 p = modelViewMatrix * vec4(position, 1.); n = normalMatrix * normal; e = -p.xyz; gl_Position = projectionMatrix * p; }', fragmentShader: 'varying vec3 n; varying vec3 e; void main(){ float k = pow(1. - abs(dot(normalize(n), normalize(e))), 2.6); gl_FragColor = vec4(.82, .9, 1., .04 + k * .5); }' });
export function makeFire(dyn, parts, cyls, lite, spec = {}) {
  const many = cyls > 2 || spec.many, PH = spec.ph || [0, .5], DY = spec.topY || 0, carb = spec.carb, di = spec.di, dsl = spec.diesel; // short engines carry the head lower; a carburettor mixes the fuel before the port
  const two = !dyn['valve' + (cyls * 4 - 1)], VR = two ? .11 : .15; // two valves in the cylinder (CG 160), three (CB 450: valve 3 is the same as valve 2) or four
  const root = dyn.piston.parent.parent, geo = parts.piston.meshes[0].geometry; geo.computeBoundingBox(); const B = geo.boundingBox.max.x * .985, crown = geo.boundingBox.max.y, NI = lite ? (many ? 64 : 150) : many ? 170 : 260, NX = lite ? (many ? 40 : 90) : many ? 100 : 150, N = NI + NX + 6;
  let seed = 3; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const light = new T.PointLight('#ff8a2a', 0, 4); root.add(light);
  const pm = dots();
  const cy = Array.from({ length: cyls }, (_, i) => {
    const v = (two ? [0, 0, 1, 1] : [0, 1, 2, 3]).map(k => dyn['valve' + (i * 4 + k)].position.clone().add(new T.Vector3(0, DY, 0))), zc = spec.zc ? spec.zc[i] : (v[0].z + v[1].z) / 2, roof = max(...v.map(p => p.y)) + .03;
    const vol = new T.Mesh(new T.CylinderGeometry(B, B, 1, 48), new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, vertexShader: VERT, fragmentShader: FRAG(lite ? (many ? 6 : 9) : many ? 18 : 26), uniforms: Object.fromEntries(['uB', 'uH', 'uR', 'uHeat', 'uMix', 'uBurnt', 'uT', 'uA'].map(k => [k, { value: 1 }]).concat([['uS', { value: new T.Vector3() }]])) })); vol.material.uniforms.uB.value = B;
    const g = new T.BufferGeometry(), at = (n, s) => { const a = new T.BufferAttribute(new Float32Array(N * s), s); a.setUsage(T.DynamicDrawUsage); g.setAttribute(n, a); return a.array; }, pos = at('position', 3), rgba = at('rgba', 4), size = at('size', 1), pts = new T.Points(g, pm);
    // Each grain has its own start time, valve, side of the valve and resting place.
    const gr = Array.from({ length: NI + NX }, (_, k) => { const inn = k < NI, a = rnd() * 2 * PI, r = sqrt(rnd()) * B * .9, w = (rnd() - .5) * 2.4; return { inn, fuel: rnd() < .6, s: inn ? .98 + rnd() * .44 : .47 + rnd() * .47, d: .16 + rnd() * .1, v: rnd() < .5 ? 0 : 1, a, r, h: .06 + rnd() * .88, w: PI / 2 + w, j: [rnd() - .5, rnd() - .5, rnd() - .5], z: .7 + rnd() * .7 }; }); if (dsl) for (const q of gr) if (q.inn && q.fuel) { q.s = 1.88 + rnd() * .07; q.d = .05; }
    // Glass walls: cylinder, two channels to the intake valves, two from the exhaust valves. And the injector.
    const tubes = v.flatMap((p, k) => { if (two && k % 2 || k === 3 && p.equals(v[2])) return []; const s = k < 2 ? -1 : 1, P = s < 0 ? [[-1.5, 2.64, p.z * .6 + zc * .4], [-.85, 2.36, p.z], [-.42, 2.12, p.z], [p.x, p.y + .02, p.z]] : [[1.4, 2.02, p.z * .8 + zc * .2], [.8, 2.18, p.z], [.42, 2.12, p.z], [p.x, p.y + .02, p.z]]; return new T.TubeGeometry(new T.CatmullRomCurve3(P.map((q, i) => new T.Vector3(q[0], q[1] + (i < 3 ? DY : 0), q[2]))), 30, .165, 20, false); });
    const glass = new T.Group(), gm = glassMat();
    const clear = [new T.CylinderGeometry(B * 1.03, B * 1.03, roof - .95, 64, 1, true).translate(0, (roof + .95) / 2, zc), ...tubes]; for (const x of many ? [merge(clear)] : clear) glass.add(new T.Mesh(x, gm)); // four cylinders: one drawing for all the glass of a cylinder
    const im = new T.MeshStandardMaterial({ color: '#c9a24a', metalness: .8, roughness: .35 }), ib = new T.MeshStandardMaterial({ color: '#1f5fd0', roughness: .5 }), dir = new T.Vector3(-.62, .78, 0), inj = (r1, r2, h, d, m) => { const q = new T.Mesh(new T.CylinderGeometry(r1, r2, h, 20), m); q.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), dir); q.position.set(-1.06, 2.66 + DY, zc).addScaledVector(dir, d); glass.add(q); }; if (dsl) { const k = (r1, r2, h, y, m) => { const q = new T.Mesh(new T.CylinderGeometry(r1, r2, h, 20), m); q.position.set(0, roof + y, zc); glass.add(q); }; k(.05, .03, .34, .14, im); k(.085, .085, .5, .56, ib); k(.05, .05, .14, .88, im); } else if (di) { const d = new T.Vector3(-.5, .13, 0).normalize(), k = (r1, r2, h, s, m) => { const q = new T.Mesh(new T.CylinderGeometry(r1, r2, h, 20), m); q.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d); q.position.set(-.42, 2.16 + DY, zc).addScaledVector(d, s); glass.add(q); }; k(.05, .03, .3, .15, im); k(.085, .085, .28, .46, ib); k(.05, .05, .12, .66, im); } else if (!carb) { inj(.055, .035, .16, .06, im); inj(.09, .09, .3, .28, ib); inj(.06, .06, .16, .5, im); } else { const j = (r, h, y, m) => { const c = new T.Mesh(new T.CylinderGeometry(r, r, h, 24), m); c.position.set(-1.44, y + DY, zc); glass.add(c); }; j(.03, .3, 2.5, im); j(.17, .3, 2.24, ib); j(.05, .1, 2.05, im); } // injector, or the jet and float bowl of a carburettor
    glass.traverse(m => { m.frustumCulled = false; m.raycast = () => { }; if (m.material === gm) m.renderOrder = 8; }); glass.visible = false; root.add(glass);
    for (const m of [vol, pts]) { m.frustumCulled = false; m.visible = false; m.raycast = () => { }; m.renderOrder = 7; root.add(m); } vol.renderOrder = 6; return { v, zc, roof, vol, pts, glass, pos, rgba, size, gr, g };
  });
  // Points along a way, without making new lists in every frame (that makes phones stutter).
  const way = new Float32Array(15), rest = new Float32Array(3), rim = new Float32Array(3), p = new Float32Array(3), WHITE = [3, 4, 6], FUEL = [1, .55, .08], AIR = [.45, .75, 1], BLUE = [.2, .32, .62], grey = [0, .13, .13], NONE = [0, 0, 0], warm = [0, 0, 0];
  const path = t => { const u = min(4 - 1e-4, max(0, t) * 4), i = u | 0, k = u - i; for (let c = 0; c < 3; c++) p[c] = way[i * 3 + c] + (way[i * 3 + 3 + c] - way[i * 3 + c]) * k; }, set3 = (o, a, b, c) => { o[0] = a; o[1] = b; o[2] = c; };
  let shown = false;
  return {
    // f = 0-2 (0 power, .5 exhaust, 1 intake, 1.5 compression) of the first cylinder. o = { on: burning, fuel, thr, smoke, k: pixels per unit, fade }
    update(f1, o) {
      shown = true; let best = 0; pm.uniforms.uK.value = o.k; cy.forEach((q, i) => {
        const f = (f1 + PH[i]) % 2, y0 = dyn[i ? 'piston' + (i + 1) : 'piston'].position.y + crown, H = max(.02, q.roof - y0), F = o.fuel ? .5 + .5 * max(.25, o.thr) : 0, t = (f + .035) % 2, lit = o.on && F > 0 && t < 1.05, R = lit ? min(t / .15, 1.4) * B * 2 : 0, heat = lit ? exp(-max(0, t - .16) * 4.2) * S(0, .02, t) : 0;
        const u = q.vol.material.uniforms; q.vol.visible = q.pts.visible = true; q.glass.visible = !!o.glass; q.vol.position.set(0, (y0 + q.roof) / 2, q.zc); q.vol.scale.y = H; u.uH.value = H; u.uS.value.set(0, H / 2 - .03, 0); u.uR.value = R; u.uHeat.value = heat * (.65 + .35 * F); u.uT.value = f * 9; u.uA.value = o.fade;
        u.uMix.value = F * (dsl ? (f > 1.88 ? S(1.88, 2, f) * .9 : t < .16 ? 1 : 0) : f > .98 ? S(1.02, 1.5, f) * .55 + S(1.5, 1.95, f) * 1.5 : t < .16 ? 2 : 0); u.uBurnt.value = lit ? S(.16, .45, t) * (1 - S(.6, 1.02, t)) * .8 : 0; best = max(best, heat); if (heat === best && heat) light.position.set(0, q.roof - .1, q.zc);
        let k = 0; const put = (p, c, a, s) => { const i3 = k * 3, i4 = k * 4; q.pos[i3] = p[0]; q.pos[i3 + 1] = p[1]; q.pos[i3 + 2] = p[2]; q.rgba[i4] = c[0]; q.rgba[i4 + 1] = c[1]; q.rgba[i4 + 2] = c[2]; q.rgba[i4 + 3] = a * o.fade; q.size[k++] = s; };
        for (const g of q.gr) {
          const y = y0 + g.h * H, V = q.v[(g.inn ? 0 : 2) + g.v], swirl = g.a + f * 2.2; set3(rim, V.x + VR * cos(g.a), V.y, V.z + VR * sin(g.a)); set3(rest, g.r * cos(swirl), y, q.zc + g.r * sin(swirl));
          if (g.inn) { // mixture: along the intake port, past the open valve, into the cylinder; gone once the flame reaches it
            const a = f < .2 && f >= 0 ? 1 : f > .9 ? (f - g.s) / g.d : -1; if (a < 0 || g.fuel && !F) { put(rest, NONE, 0, 0); continue; }
            if (a < 1) { const [j0, j1, j2] = g.j; if (g.fuel) set3(way, carb ? -1.44 : -1.08, (carb ? 2.62 : 2.68) + DY, q.zc); else set3(way, -1.5 + j0 * .1, 2.64 + DY + j1 * .24, V.z * .6 + q.zc * .4 + j2 * .24); way[3] = -.8; way[4] = 2.34 + DY + j1 * .2; way[5] = V.z + j2 * .2; way[6] = -.42; way[7] = 2.13 + DY + j1 * .12; way[8] = V.z + j2 * .16; way.set(rim, 9); if (di && g.fuel) for (let n = 0; n < 4; n++) { const e = n / 3; way[n * 3] = -.4 + e * .3; way[n * 3 + 1] = max(y0 + .03, 2.14 + DY - e * .12 + j1 * .16 * e); way[n * 3 + 2] = q.zc + j2 * .5 * e; } if (dsl && g.fuel) for (let n = 0; n < 4; n++) { const e = n / 4; way[n * 3] = rest[0] * e; way[n * 3 + 1] = q.roof - .02 + (rest[1] - q.roof + .02) * e; way[n * 3 + 2] = q.zc + (rest[2] - q.zc) * e; } way.set(rest, 12); path(a); } else p.set(rest); if (dsl && !g.fuel) { const e = f < .2 ? 1 : S(1.45, 1.95, f); set3(warm, .45 + .55 * e, .75 - .33 * e, 1 - .9 * e); }
            const gone = lit && sqrt(p[0] ** 2 + (q.roof - p[1]) ** 2 + (p[2] - q.zc) ** 2) < R; put(p, g.fuel ? FUEL : dsl ? warm : AIR, gone ? 0 : (a < 1 ? .95 : g.fuel ? .8 : .5) * min(1, a * 8), (g.fuel ? .042 : .032) * g.z * (a < 1 ? 1 : .85));
          } else { // burnt gas: past the exhaust valve and out through the port
            const a = o.on && F && f > .2 && f < 1.4 ? max(0, (f - g.s) / (g.d * 1.35)) : 2; if (a >= 1) { put(rest, NONE, 0, 0); continue; }
            if (a > 0) { const [, j1, j2] = g.j; way.set(rest); way.set(rim, 3); way[6] = .42; way[7] = 2.1 + DY + j1 * .1; way[8] = V.z + j2 * .16; way[9] = .8; way[10] = 2.18 + DY + j1 * .2; way[11] = V.z + j2 * .2; way[12] = 1.35; way[13] = 2.02 + DY + j1 * .3; way[14] = V.z + j2 * .3; path(a); } else p.set(rest); const hot = max(0, 1 - f * 1.1); set3(grey, .15 + hot * .5, .135 + hot * .1, .13); const c = o.smoke ? BLUE : grey; put(p, c, S(.2, .42, f) * .62 * (a > .75 ? (1 - a) * 4 : 1), .085 * g.z);
          }
        }
        // the spark: a bright point with a few short rays
        const sp = o.on && !dsl ? max(0, 1 - Math.abs(t - .012) / .03) : 0; for (let n = 0; n < 6; n++) { const a = n * 2.4 + f * 300; set3(p, n ? cos(a) * .05 : 0, q.roof - .06 - (n ? .03 * (n % 3) : 0), q.zc + (n ? sin(a) * .05 : 0)); put(p, WHITE, sp, n ? .05 : .2); }
        for (const n of ['position', 'rgba', 'size']) q.g.attributes[n].needsUpdate = true;
      }); light.intensity = best * 13 * o.fade;
    },
    hide() { if (!shown) return; shown = false; light.intensity = 0; for (const q of cy) q.vol.visible = q.pts.visible = q.glass.visible = false; },
  };
}
