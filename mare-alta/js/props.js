// Things that lie on the road: pearls, ramps, the mines of the Moreia-Mãe and the lanes she marks.
import * as T from 'three';
import { U, lit } from './gfx.js';
import { place, heading, slope, RAMPS, RAMP, LANES } from './track.js';
const P = new T.Vector3(), M = new T.Matrix4(), E = new T.Euler(), Q = new T.Quaternion(), S = new T.Vector3(1, 1, 1);
const merge = list => { const p = [], n = []; for (let g of list) { if (g.index) g = g.toNonIndexed(); p.push(...g.attributes.position.array); n.push(...g.attributes.normal.array); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); return g; };
const many = (geo, mat, n, scene) => { const m = new T.InstancedMesh(geo, mat, n); m.frustumCulled = false; m.count = 0; scene.add(m); return m; };
export class Props {
  constructor(scene) {
    this.scene = scene;
    this.pearlM = lit(new T.MeshPhysicalMaterial({ color: '#fff1e2', roughness: .16, metalness: .05, clearcoat: 1, clearcoatRoughness: .04, iridescence: .9, iridescenceIOR: 1.7, emissive: '#ffcf9e', emissiveIntensity: .55 }), { vel: { value: .12 }, key: 'pearl' });
    this.pearls = many(new T.SphereGeometry(.27, 20, 14), this.pearlM, 130, scene);
    const iron = lit(new T.MeshStandardMaterial({ color: '#2a2f31', roughness: .42, metalness: .85 }), { vel: { value: .3 }, key: 'mine', extra: s => { s.uniforms.time = U.time; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vO;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvO=position;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vO;uniform float time;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n{float r=length(vO);float band=1.-smoothstep(.03,.05,abs(vO.x));totalEmissiveRadiance+=vec3(9.,.7,.12)*(band*step(r,.64)+smoothstep(.9,.96,r))*(.6+.4*sin(time*22.));diffuseColor.rgb*=.7+.3*step(.5,fract(vO.y*5.));}'); } });
    const parts = [new T.IcosahedronGeometry(.6, 3)], up = new T.Vector3(0, 1, 0); const ico = new T.IcosahedronGeometry(1, 0).attributes.position, had = new Set(); for (let i = 0; i < ico.count; i++) { P.fromBufferAttribute(ico, i).normalize(); const k = P.toArray().map(v => v.toFixed(2)).join(); if (had.has(k)) continue; had.add(k); Q.setFromUnitVectors(up, P); parts.push(new T.CylinderGeometry(.05, .1, .42, 7).translate(0, .75, 0).applyQuaternion(Q)); } this.mines = many(merge(parts), iron, 12, scene); this.mines.castShadow = true;
    // a marked lane: red bars that run towards the rider
    this.k = { value: 0 }; const mark = new T.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor, uniforms: { time: U.time, k: this.k }, vertexShader: 'varying vec2 q;varying float d;void main(){q=uv;vec4 p=viewMatrix*instanceMatrix*vec4(position,1.);d=-p.z;gl_Position=projectionMatrix*p;}', fragmentShader: 'varying vec2 q;varying float d;uniform float time,k;void main(){float x=abs(q.x-.5)*2.,edge=smoothstep(.86,.92,x)*(1.-smoothstep(.96,1.,x));float bar=smoothstep(.42,.5,abs(fract(q.y*2.-x*.35+time*2.6)-.5))*(1.-smoothstep(.8,.86,x));float a=(edge*.9+bar*.55+.13)*smoothstep(2.,7.,d)*k*(.75+.25*sin(time*20.));gl_FragColor=vec4(vec3(3.4,.22,.06)*a,a*.6);}' });
    this.marks = many(new T.PlaneGeometry(3.3, 6).rotateX(-Math.PI / 2), mark, 36, scene); this.marks.layers.set(1); this.marks.renderOrder = 2;
  }
  // the ramps of one place, built with it
  static ramps(root) {
    const c = document.createElement('canvas'); c.width = 256; c.height = 1024; const x = c.getContext('2d'); x.fillStyle = '#34383b'; x.fillRect(0, 0, 256, 1024); for (let i = 0; i < 9000; i++) { x.fillStyle = `rgba(${Math.random() < .5 ? '0,0,0' : '190,190,180'},${Math.random() * .16})`; x.fillRect(Math.random() * 256, Math.random() * 1024, 1 + Math.random() * 3, 2 + Math.random() * 26); } x.strokeStyle = '#1d2022'; x.lineWidth = 3; for (let y = 0; y < 1024; y += 128) { x.beginPath(); x.moveTo(0, y); x.lineTo(256, y); x.stroke(); } x.strokeStyle = '#f0b429'; x.lineWidth = 26; for (const y of [250, 470, 690, 910]) { x.beginPath(); x.moveTo(52, y); x.lineTo(128, y - 96); x.lineTo(204, y); x.stroke(); } for (let y = -32; y < 1024; y += 64) for (const X of [0, 236]) { x.fillStyle = (y / 64 | 0) % 2 ? '#f0b429' : '#17191a'; x.fillRect(X, y, 20, 64); } x.fillStyle = '#f4ead6'; x.fillRect(0, 0, 256, 34);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; const top = lit(new T.MeshStandardMaterial({ map: t, roughness: .5, metalness: .25, side: T.DoubleSide, emissive: '#fff', emissiveMap: t, emissiveIntensity: .1 }), { key: 'std' }); const N = 14, W = RAMP.W + .05;
    for (const r of RAMPS) {
      const p = [], u = [], ix = []; const h = i => .015 + RAMP.H * (i / N) ** 1.25, put = (s, l, y, a, b) => { place(s, l, y, P); p.push(P.x, P.y, P.z); u.push(a, b); return p.length / 3 - 1; };
      for (let i = 0; i <= N; i++) { const s = r.s + i / N * RAMP.L; put(s, r.l - W, h(i), 0, i / N); put(s, r.l + W, h(i), 1, i / N); if (i) { const o = i * 2; ix.push(o - 2, o - 1, o, o, o - 1, o + 1); } }
      for (const d of [-1, 1]) { const o = p.length / 3; for (let i = 0; i <= N; i++) { const s = r.s + i / N * RAMP.L; put(s, r.l + d * W, h(i), .02, i / N * 1.4); put(s, r.l + d * W, -.05, .075, i / N * 1.4); if (i) { const a = o + i * 2; ix.push(a - 2, a - 1, a, a, a - 1, a + 1); } } }
      { const s = r.s + RAMP.L, a = put(s, r.l - W, h(N), 0, .97), b = put(s, r.l + W, h(N), 1, .97), d = put(s, r.l - W, -.05, 0, .7), e = put(s, r.l + W, -.05, 1, .7); ix.push(a, d, b, b, d, e); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(u, 2)); g.setIndex(ix); g.computeVertexNormals(); const m = new T.Mesh(g, top); m.castShadow = m.receiveShadow = true; root.add(m);
    }
  }
  // one of each, for the picture that is drawn once before the ride
  warm(s) { for (const m of [this.pearls, this.mines, this.marks]) { place(s + 20, 0, 1, P); M.identity().setPosition(P); m.setMatrixAt(0, M); m.instanceMatrix.needsUpdate = true; m.count = 1; m.visible = true; } }
  step(sim, lamp, night) {
    const t = U.time.value, p = sim.p, near = 1 - night; let n = 0; this.pearlM.emissiveIntensity = .35 + night * .9;
    for (const q of sim.pearls) { if (n >= 130 || q.s > p.s + 330) continue; const y = q.y + Math.sin(t * 3 + q.s * .13) * .09; place(q.s, q.l, y, P); M.makeRotationY(t * 1.5); M.setPosition(P); this.pearls.setMatrixAt(n++, M); if (q.s < p.s + 160) lamp(q.s, q.l, y, .42, .95 - near * .35, .72 - near * .3, .5 - near * .2, .4); } this.pearls.count = n; this.pearls.instanceMatrix.needsUpdate = true;
    for (const r of RAMPS) if (r.s > p.s - 20 && r.s < p.s + 420) for (let i = 0; i < 6; i++) { const on = (t * 9 - i | 0) % 6 === 0 ? 1.8 : .55; for (const d of [-1, 1]) lamp(r.s + i / 5 * RAMP.L, r.l + d * 1.85, .12 + RAMP.H * (i / 5) ** 1.25, .3, .5 * on, 3.4 * on, 2.9 * on, .25); }
    const b = sim.boss; n = 0; let k = 0; if (b) {
      for (const m of b.mines) if (n < 12) { place(m.s, m.l, .78, P); Q.setFromEuler(E.set(m.spin, -heading(m.s), 0, 'YXZ')); M.compose(P, Q, S); this.mines.setMatrixAt(n++, M); lamp(m.s, m.l, .85, 1.1, 5, .5, .1, .6); }
      if (b.state === 'mark') for (const i of b.marks) for (let s = Math.ceil((p.s + 1) / 6) * 6; s < b.s - 5 && k < 36; s += 6) { place(s + 3, LANES[i], .03, P); Q.setFromEuler(E.set(Math.atan(slope(s + 3)), -heading(s + 3), 0, 'YXZ')); M.compose(P, Q, S); this.marks.setMatrixAt(k++, M); }
      this.k.value = .35 + .65 * b.warn;
    } this.mines.count = n; this.mines.instanceMatrix.needsUpdate = true; this.marks.count = k; this.marks.instanceMatrix.needsUpdate = true; this.marks.visible = k > 0;
  }
}
