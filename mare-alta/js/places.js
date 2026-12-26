// The land around the road: the mountains (serra) and the city (cidade). Built the first time each is visited.
import * as T from 'three';
import { U, SKY, skyUniforms, lit } from './gfx.js';
import { place, shear, heading, elev, inside, TUNNELS, TOTAL } from './track.js';
const v3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), P = v3(), Q = v3(), M = new T.Matrix4(), M2 = new T.Matrix4(), clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const sm = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, mix = (a, b, k) => a + (b - a) * k;
const hash = (x, y) => { let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y); let f = x - i, g = y - j; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g); return mix(mix(hash(i, j), hash(i + 1, j), f), mix(hash(i, j + 1), hash(i + 1, j + 1), f), g); };
const fbm = (x, y, n = 4) => { let a = .5, s = 0; for (let i = 0; i < n; i++) { s += a * noise(x, y); x = x * 2.03 + 17.3; y = y * 2.03 + 9.1; a *= .5; } return s; };
const ridge = (x, y, n = 4) => { let a = .55, s = 0, w = 1; for (let i = 0; i < n; i++) { const r = 1 - Math.abs(2 * noise(x, y) - 1), k = r * r * w; s += a * k; w = clamp(k * 1.7, 0, 1); x = x * 2.1 + 31.7; y = y * 2.1 + 5.3; a *= .48; } return s; };
const rnd = seed => { let t = seed >>> 0; return () => { t += 0x6D2B79F5; let r = Math.imul(t ^ t >>> 15, t | 1); r ^= r + Math.imul(r ^ r >>> 7, r | 61); return ((r ^ r >>> 14) >>> 0) / 4294967296; }; };
const ST = { STANDARD: '' };
// copies of one thing along the road, each with its own numbers, refreshed as the rider goes
class Strip {
  constructor(parent, geo, mat, o) { this.o = o; const n = this.n = (Math.ceil((o.back + o.ahead) / o.gap) + 1) * (o.per || 1), g = new T.InstancedBufferGeometry(); g.index = geo.index; for (const k in geo.attributes) g.setAttribute(k, geo.attributes[k]); this.a = {}; for (const k in o.attrs || {}) g.setAttribute(k, this.a[k] = new T.InstancedBufferAttribute(new Float32Array(n * o.attrs[k]), o.attrs[k])); const m = this.m = new T.InstancedMesh(g, mat, n); m.frustumCulled = false; m.castShadow = !!o.cast; m.receiveShadow = !o.noshade; if (o.layer) m.layers.set(o.layer); parent.add(m); this.last = null; }
  step(s) { const o = this.o, i0 = Math.floor((s - o.back) / o.gap); if (i0 === this.last) return; this.last = i0; const per = o.per || 1; for (let k = 0; k < this.n; k++) { const i = i0 + (k / per | 0); M.identity(); if (o.put(i * o.gap, k % per, M, this.a, k, i) === false || i * o.gap > TOTAL + 1500) M.makeScale(0, 0, 0); this.m.setMatrixAt(k, M); } this.m.instanceMatrix.needsUpdate = true; for (const k in this.a) this.a[k].needsUpdate = true; }
}
const stand = (s, l, y, yaw, m) => { place(s, l, y, P); m.makeRotationY(-heading(s) + yaw); m.setPosition(P); return m; };

// ───────────────────────── the mountains
const side = s => Math.sin(s / 410 + .8) + .6 * Math.sin(s / 173 + 2);
const deep = s => { let k = 0; for (const [a, b] of TUNNELS) k = Math.max(k, sm(a - 170, a - 12, s) * (1 - sm(b + 12, b + 170, s))); return k; };
const core = s => TUNNELS.some(([a, b]) => s > a + .5 && s < b - .5);
// how high the land is against the road, d metres to its right, at the point x, z of the map
export function land(s, d, x, z) {
  const u = Math.abs(d) - 14.6, o = Math.sign(d), K = deep(s), m = mix(mix(clamp(side(s) * o * 2 + .1, -1, 1), -.9, sm(9750, 10250, s)), 1, K), up = Math.max(0, m), dn = Math.max(0, -m), n = fbm(x / 64 + 9, z / 64, 3), far = sm(380, 1500, u), top = sm(7700, 9000, s);
  let h = -.55 - .9 * (1 - sm(0, .8, u));
  h += up * (sm(2.2, 9 + 9 * n, u) * (9 + 34 * n) + (330 - 190 * top) * (1 - Math.exp(-Math.max(0, u - 9) / 480)));
  h -= dn * (sm(.6, 26, u) * 30 + 175 * (1 - Math.exp(-Math.max(0, u - 8) / 150))) * (1 - far * .55 * (1 - top));
  h += far * dn * (1 - .8 * top) * (180 + 420 * ridge(x / 1400 + 3, z / 1400)) + sm(40, 900, u) * (mix(ridge(x / 760, z / 760), ridge(x / 760, z / 760, 2) * 1.12, sm(130, 460, u)) - .28) * mix(170 * (1 - .9 * top), 400 * (1 - .55 * top), up) + sm(1500, 3400, u) * 260 * ridge(x / 2100, z / 2100 + 7);
  h += (fbm(x / 41, z / 41, 3) - .44) * Math.min(Math.max(0, u - 1.4) * .5, 13) * (1 - sm(60, 210, u)) + (noise(x / 9, z / 9) - .5) * Math.min(Math.max(0, u - 1.6) * .35, 2.2) * (1 - sm(18, 62, u));
  if (u < 26) h = mix(h, Math.max(h, -.6 - u * 2.2), 1); if (core(s)) h = Math.max(h, 15.5 + Math.min(u, 60) * .35 + n * 5); return h;
}
const COLS = [14.55, 15.6, 17, 18.6, 20.4, 22.4, 24.8, 27.6, 31, 35.4, 41, 48, 57, 68, 82, 99, 120, 146, 180, 224, 282, 360, 465, 610, 810, 1080, 1450, 1950, 2700, 3900];
export class Serra {
  constructor(w) { this.w = w; this.root = new T.Group(); this.strips = []; }
  static async load(tl) { const L = async (n, srgb, clampIt) => { const t = await tl.loadAsync(`assets/tex/${n}.webp`); if (!clampIt) t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; if (srgb) t.colorSpace = T.SRGBColorSpace; return t; }; const n = ['rock', 'moss', 'floor'], a = await Promise.all([...n.map(k => L(k + '_d', 1)), ...n.map(k => L(k + '_n')), L('trees_d', 1, 1), L('trees_n', 0, 1)]); return { rd: a[0], md: a[1], fd: a[2], rn: a[3], mn: a[4], fn: a[5], td: a[6], tn: a[7] }; }
  build(tex) {
    this.tex = tex; this.root.name = 'serra';
    this.ground = lit(new T.MeshStandardMaterial({ roughness: 1, metalness: 0 }), { key: 'land', extra: s => {
      Object.assign(s.uniforms, { rd: { value: tex.rd }, md: { value: tex.md }, fd: { value: tex.fd }, rn: { value: tex.rn }, mn: { value: tex.mn }, fn: { value: tex.fn }, waves: U.waves, wet: U.wet });
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW,vG;').replace('#include <project_vertex>', '#include <project_vertex>\nvW=(modelMatrix*vec4(transformed,1.)).xyz;vG=normal;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
uniform sampler2D rd,md,fd,rn,mn,fn,waves;uniform float wet;varying vec3 vW,vG;vec3 gN;float gR;
vec3 tri(sampler2D t,vec3 p,vec3 b){return texture2D(t,p.zy).rgb*b.x+texture2D(t,p.xy).rgb*b.z+texture2D(t,p.xz).rgb*b.y;}
vec3 triN(sampler2D t,vec3 p,vec3 b,vec3 n){vec2 x=texture2D(t,p.zy).xy*2.-1.,z=texture2D(t,p.xy).xy*2.-1.,y=texture2D(t,p.xz).xy*2.-1.;return vec3(0.,x.y,x.x)*b.x+vec3(z.x,z.y,0.)*b.z+vec3(y.x,0.,y.y)*b.y;}`)
        .replace('#include <map_fragment>', `
vec3 g=normalize(vG),bl=pow(abs(g),vec3(4.));bl/=bl.x+bl.y+bl.z;float D=length(vW-cameraPosition),near=1.-smoothstep(60.,240.,D);
float n1=texture2D(waves,vW.xz*.0041).b,n2=texture2D(waves,vW.xz*.021+.4).b,n3=texture2D(waves,(vW.xz+vW.y*.7)*.083).b;
float steep=1.-g.y,rock=smoothstep(.20,.34,steep+(n2-.5)*.22+(n3-.5)*.14),bare=smoothstep(.42,.62,steep+(n1-.5)*.2);
vec3 q=vW/5.2,q2=vW/27.;vec3 R=vec3(.1),Mo=vec3(.1);float farR=smoothstep(90.,330.,D);if(rock>.004&&farR<.995){R=mix(tri(rd,q,bl),tri(rd,q2,bl),.5)*vec3(.62,.66,.7);Mo=mix(tri(md,vW/6.5,bl),tri(md,vW/31.,bl),.5)*vec3(.78,.9,.72);}
if(rock>.004&&farR>.01){vec3 q3=vW/97.;q3.xz=mat2(.82,.57,-.57,.82)*q3.xz;float cr=texture2D(waves,vec2(dot(vW.xz,vec2(.71,.7))*.0061,vW.y*.0137)).b,cr2=texture2D(waves,vec2(dot(vW.xz,vec2(.6,-.8))*.017+.3,vW.y*.029)).b,lay=.5+.5*sin(vW.y*.21+n1*9.+cr*5.);float k=smoothstep(.25,.75,cr*.55+cr2*.45);vec3 fr=tri(rd,q3,bl)*mix(vec3(.30,.31,.33),vec3(.92,.88,.82),k)*(.78+.3*lay);fr=mix(fr,vec3(.035,.055,.02),smoothstep(.5,.72,cr2+(.5-steep)*.5+(n2-.5)*.5)*.85);R=mix(R,fr,farR);}
vec3 F=mix(texture2D(fd,vW.xz/3.6).rgb,texture2D(fd,vW.xz/23.).rgb,.5)*vec3(.62,.86,.46);
vec3 c=mix(F,mix(Mo,R,max(bare,farR)),rock);float streak=texture2D(waves,vec2(dot(vW.xz,vec2(.7,.7))*.05,vW.y*.004)).b;c*=mix(1.,.55+.8*streak,rock*bare*(.15+.85*near));
// from afar the woods are a rough dark skin, lit on the crowns
float wood=(1.-smoothstep(.30,.55,steep+(n2-.5)*.2))*smoothstep(110.,330.,D);vec2 w1=mat2(.8,.6,-.6,.8)*vW.xz*.0173,w2=mat2(.28,.96,-.96,.28)*vW.xz*.0391;float crown=texture2D(waves,w1).b*.5+texture2D(waves,w2).b*.5;c=mix(c,mix(vec3(.012,.026,.010),vec3(.075,.115,.032),smoothstep(.3,.72,crown))*(.8+.5*n1),wood*.92);
diffuseColor.rgb=c*(1.-.35*wet);gR=mix(.95,.62,rock*wet);
vec3 dn=vec3(0.);if(near>.004)dn=(triN(rn,q,bl,g)*rock*1.15+triN(fn,vW/3.6,bl,g)*(1.-rock)*.8)*near;if(rock>.004&&D<900.)dn+=triN(rn,q2,bl,g)*rock*.8*(1.-smoothstep(500.,900.,D));
float e=1.8;vec2 cg=vec2(texture2D(waves,w1+vec2(.012,0.)).b-texture2D(waves,w1-vec2(.012,0.)).b,texture2D(waves,w1+vec2(0.,.012)).b-texture2D(waves,w1-vec2(0.,.012)).b)*mat2(.8,.6,-.6,.8);
gN=normalize(g+dn-vec3(cg.x,0.,cg.y)*wood*e);`)
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=gR;').replace('#include <normal_fragment_maps>', 'normal=normalize((viewMatrix*vec4(gN,0.)).xyz);');
    } });
    // near land in fine pieces, far land in coarse ones a little lower
    const mk = (rows, far) => { const nc = COLS.length, nv = nc * 2 * (rows + 1), g = new T.BufferGeometry(), ix = []; for (let o = 0; o < 2; o++) for (let i = 0; i < rows; i++) for (let j = 0; j < nc - 1; j++) { const a = (o * (rows + 1) + i) * nc + j, b = a + nc; o ? ix.push(a, a + 1, b, a + 1, b + 1, b) : ix.push(a, b, a + 1, a + 1, b, b + 1); } g.setIndex(ix); for (const k of ['position', 'normal']) g.setAttribute(k, new T.BufferAttribute(new Float32Array(nv * 3), 3)); const m = new T.Mesh(g, this.ground); m.castShadow = m.receiveShadow = !far; this.root.add(m); return { m, s0: null, rows }; };
    this.near = Array.from({ length: 13 }, () => ({ ...mk(30), trees: this.wood() })); this.far = Array.from({ length: 8 }, () => mk(20, 1)); this.tunnels(); this.falls(); this.marks();
  }
  fill(c, s0, len, drop) {
    const g = c.m.geometry, p = g.attributes.position.array, n = g.attributes.normal.array, nc = COLS.length, R = c.rows; c.s0 = s0; let o = 0; const W = nc, idx = (sd, i, j) => ((sd * (R + 1) + i) * W + j) * 3;
    for (let sd = 0; sd < 2; sd++) for (let i = 0; i <= R; i++) { const s = s0 + i / R * len; for (let j = 0; j < nc; j++) { const d = (sd ? 1 : -1) * COLS[j]; shear(s, d, P); const y = P.y + land(s, d, P.x, P.z) - (drop ? Math.min(6, Math.max(0, COLS[j] - 15) * .4 + 2.5) : 0); p[o++] = P.x; p[o++] = y; p[o++] = P.z; } }
    // the slope of each corner; at the ends the land is asked once more, so that no seam shows
    const e = v3(), f = v3(); for (let sd = 0; sd < 2; sd++) for (let i = 0; i <= R; i++) for (let j = 0; j < nc; j++) {
      const k = idx(sd, i, j), a = idx(sd, i, Math.max(0, j - 1)), b = idx(sd, i, Math.min(nc - 1, j + 1)); e.set(p[b] - p[a], p[b + 1] - p[a + 1], p[b + 2] - p[a + 2]); const d = (sd ? 1 : -1) * COLS[j], ds = len / R, s = s0 + i * ds;
      if (i > 0 && i < R) { const u = idx(sd, i - 1, j), w = idx(sd, i + 1, j); f.set(p[w] - p[u], p[w + 1] - p[u + 1], p[w + 2] - p[u + 2]); } else { const q = i ? 1 : -1; shear(s + q * ds, d, Q); const y = Q.y + land(s + q * ds, d, Q.x, Q.z) - (p[k + 1] - (shear(s, d, P), P.y + land(s, d, P.x, P.z))) * -1; f.set((Q.x - p[k]) * q, (y - p[k + 1]) * q, (Q.z - p[k + 2]) * q); }
      e.cross(f); if (e.y < 0) e.negate(); e.normalize(); n[k] = e.x; n[k + 1] = e.y; n[k + 2] = e.z; }
    g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true; g.computeBoundingSphere(); if (c.trees) this.plant(c, s0, len);
  }
  // trees are pictures taken from four sides, with the way their leaves face, lit here
  wood() {
    if (!this.treeM) {
      const t = this.tex, tree = `attribute vec4 at,kind;uniform vec3 toLight;uniform float shd;varying vec2 vT;varying vec3 vP,vR,vE;varying float vB,vL;void main(){vec3 e=shd>.5?toLight:cameraPosition-at.xyz;e.y=0.;e=normalize(e);vec3 r=vec3(e.z,0.,-e.x);float a=atan(e.x,e.z)+kind.z,c=mod(floor(a/1.5707963+.5),4.);vec2 u=vec2(position.x+.5,position.y);vT=vec2((c+u.x)*.25,1.-(kind.x+1.-u.y)*.125);
vec3 w=at.xyz+r*position.x*at.w*kind.y+vec3(0.,position.y*at.w,0.);vP=w;vR=r;vE=e;vB=kind.w;vL=position.y;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);`;
      this.toLight = { value: v3(0, 0, 1) }; const un = { ...skyUniforms(), td: { value: t.td }, tn: { value: t.tn }, sunDir: U.sunDir, sunCol: U.sunCol, headPos: U.headPos, headDir: U.headDir, headK: U.headK, flashAt: U.flash, lampK: U.lampK, amb: this.amb = { value: 1 }, toLight: this.toLight };
      this.treeM = new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { ...un, shd: { value: 0 } }, vertexShader: tree + '}', fragmentShader: `uniform sampler2D td,tn;uniform vec3 sunDir,sunCol,headPos,headDir;uniform float headK,lampK,amb;uniform vec4 flashAt;varying vec2 vT;varying vec3 vP,vR,vE;varying float vB,vL;${SKY}
void main(){vec4 c=texture2D(td,vT);if(c.a<.42)discard;vec3 q=texture2D(tn,vT).xyz*2.-1.;vec3 N=normalize(vR*q.x+vec3(0.,1.,0.)*q.y+vE*max(q.z,.15));vec3 al=c.rgb;float leaf=smoothstep(.0,.06,al.g-al.r*.86);
if(vB>1.5)al=mix(al,vec3(.42,.13,.52)*(.35+al.g*4.),leaf*.85);else if(vB>.8)al=mix(al,vec3(.86,.55,.03)*(.35+al.g*4.),leaf*.9);else al*=vec3(.62+vB*.6,.78+vB*.22,.52);
float s=dot(N,sunDir),thru=pow(max(dot(-vE,sunDir)*.5+.5,0.),3.)*leaf;vec3 L=sky(normalize(N+vec3(0.,.5,0.)),7.)*amb*(.35+.65*vL)+sunCol*(max(s,0.)*.85+thru*.55)*(.55+.45*vL);
vec3 h=vP-headPos;float d=length(h);L+=vec3(1.,.9,.74)*headK*smoothstep(.8,.995,dot(h/d,headDir))*.32/(d*d*.35+130.)*8.;vec3 f=flashAt.xyz-vP;L+=vec3(1.,.93,.72)*flashAt.w*200./(dot(f,f)+20.);gl_FragColor=vec4(al*L,.5);}` });
      this.shadeM = new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { ...un, shd: { value: 1 } }, vertexShader: tree + '}', fragmentShader: '#include <packing>\nuniform sampler2D td;varying vec2 vT;void main(){if(texture2D(td,vT).a<.4)discard;gl_FragColor=packDepthToRGBA(gl_FragCoord.z);}' });
    }
    const CAP = 420, g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-.5, 0, 0, .5, 0, 0, .5, 1, 0, -.5, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); const at = new T.InstancedBufferAttribute(new Float32Array(CAP * 4), 4), kind = new T.InstancedBufferAttribute(new Float32Array(CAP * 4), 4); g.setAttribute('at', at); g.setAttribute('kind', kind); g.boundingSphere = new T.Sphere(); const m = new T.Mesh(g, this.treeM); m.customDepthMaterial = this.shadeM; m.castShadow = true; this.root.add(m); return { m, at, kind, CAP };
  }
  plant(c, s0, len) {
    const t = c.trees, R = rnd(s0 * 7919 + 13), W = [.659, .603, .796, 1.387, 1.003, 1.495, 2.805, 2.679]; let n = 0; const y0 = elev(s0 + len / 2);
    for (let tries = 0; tries < 1500 && n < t.CAP; tries++) {
      const near = tries < 330, s = s0 + R() * len, o = R() < .5 ? -1 : 1, u = near ? .9 + R() ** 1.3 * 15 : 5 + R() ** 1.7 * 420, d = o * (14.6 + u); if (core(s) && u < 6) continue; shear(s, d, P); const x = P.x, z = P.z, y = P.y, h = land(s, d, x, z); shear(s, d + o * 2.5, Q); const h2 = land(s, d + o * 2.5, Q.x, Q.z), st = Math.abs(h2 - h) / 2.5; const clump = fbm(x / 55 + 3, z / 55, 3);
      let row, H; const k = R(), high = sm(8200, 10500, s); if (near) { if (st > 2.4 || clump < .3) continue; row = k < .6 ? 6 : 7; H = row === 6 ? .9 + R() * 1.3 : .8 + R() * 1.3; if (u > 6 && k > .9 && st < 1) { row = 4; H = 4 + R() * 4; } } else { if (st > 1.15 || clump < .30 + R() * .16) continue; if (u > 60 && n > t.CAP * .97) break; const conif = clump > .47 - high * .2; row = conif ? k * 3 | 0 : k < .5 ? 3 : k < .8 ? 4 : 5; H = row < 3 ? 10 + R() * 13 : row === 3 ? 9 + R() * 7 : 7 + R() * 6; if (u < 9) H *= .7; H *= 1 - high * .25; }
      const b = row === 3 ? (R() < .13 ? 1 : R() < .12 ? 2 : R() * .7) : R() * .7; t.at.setXYZW(n, x, y + h - .25 - H * .012, z, H); t.kind.setXYZW(n, row, W[row], R() * 6.28, b); n++;
    }
    t.m.geometry.instanceCount = n; t.at.needsUpdate = t.kind.needsUpdate = true; place(s0 + len / 2, 0, 60, P); t.m.geometry.boundingSphere.set(P.clone(), 480); void y0;
  }
  tunnels() {
    const w = this.w; const vault = lit(new T.MeshStandardMaterial({ map: w.concrete.map, normalMap: w.concrete.normalMap, roughness: .8, color: '#8a867f', side: T.DoubleSide }), { key: 'vault', extra: s => { s.uniforms.wavesT = U.waves; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D wavesT;').replace('#include <map_fragment>', '#include <map_fragment>\n{float dirt=texture2D(wavesT,vMapUv*vec2(.05,.4)).b;diffuseColor.rgb*=.35+.9*dirt;float tile=step(vMapUv.y,1.15)*step(.18,vMapUv.y);vec2 tq=abs(fract(vMapUv*vec2(3.,6.))-.5);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.55,.56,.5)*(.45+.6*dirt)*(1.-.5*smoothstep(.46,.49,max(tq.x,tq.y))),tile);diffuseColor.rgb*=1.-.55*smoothstep(.485,.5,abs(fract(vMapUv.x*.25)-.5));}').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n{float a=abs(fract(vMapUv.x*.3)-.5)*2.,hh=vMapUv.y*3.;totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.66,.36)*(.55+1.5*exp(-a*a*3.)*exp(-pow((hh-11.)/6.,2.)));}').replace('#include <lights_fragment_begin>', '#include <lights_fragment_begin>\nreflectedLight.directDiffuse*=0.;reflectedLight.directSpecular*=0.;').replace('#include <lights_fragment_maps>', '#include <lights_fragment_maps>\nradiance*=.12;iblIrradiance*=.07;')
        .replace('#include <lights_fragment_end>', 'float lampOld=0.;\n#include <lights_fragment_end>'); } });
    const prof = [[14.3, .3], [14.9, 1.2], [15.1, 3], [15, 5]]; for (let i = 1; i <= 12; i++) { const a = i / 12 * Math.PI / 2; prof.push([15 * Math.cos(a), 5 + 7.6 * Math.sin(a)]); } const full = [...prof, ...prof.slice(0, -1).reverse().map(([l, y]) => [-l, y])];
    const face = lit(new T.MeshStandardMaterial({ map: w.concrete.map, normalMap: w.concrete.normalMap, roughness: .9, color: '#a29c92' }), { key: 'std' });
    for (const [a, b] of TUNNELS) {
      const n = Math.ceil((b - a) / 5), pos = [], uv = [], nor = [], ix = [], m = full.length; let arc = [0]; for (let j = 1; j < m; j++) arc[j] = arc[j - 1] + Math.hypot(full[j][0] - full[j - 1][0], full[j][1] - full[j - 1][1]);
      for (let i = 0; i <= n; i++) { const s = a + (b - a) * i / n, h = heading(s); full.forEach(([l, y], j) => { place(s, l, y, P); pos.push(P.x, P.y, P.z); uv.push(s / 3, (j < m / 2 ? arc[j] : arc[m - 1] - arc[j]) / 3); const p0 = full[Math.max(0, j - 1)], p1 = full[Math.min(m - 1, j + 1)], tl = p1[0] - p0[0], ty = p1[1] - p0[1], L = Math.hypot(tl, ty); nor.push(-ty / L * Math.cos(h) * 1, tl / L, -ty / L * Math.sin(h)); }); }
      for (let i = 0; i < n; i++) for (let j = 0; j < m - 1; j++) { const p = i * m + j, q = p + m; ix.push(p, q, p + 1, p + 1, q, q + 1); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix); const t = new T.Mesh(g, vault); t.castShadow = true; this.root.add(t);
      // the land over it
      const cp = [], cx = [], cc = 14, R = Math.ceil((b - a) / 6); for (let i = 0; i <= R; i++) { const s = a + .6 + (b - a - 1.2) * i / R; for (let j = 0; j <= cc; j++) { const d = -14.6 + 29.2 * j / cc; shear(s, d, P); cp.push(P.x, P.y + 15.4 + Math.cos(d / 14.6 * 1.57) * 3.5 + noise(P.x / 7, P.z / 7) * 2.4, P.z); } } for (let i = 0; i < R; i++) for (let j = 0; j < cc; j++) { const p = i * (cc + 1) + j, q = p + cc + 1; cx.push(p, p + 1, q, p + 1, q + 1, q); } const cg = new T.BufferGeometry(); cg.setAttribute('position', new T.Float32BufferAttribute(cp, 3)); cg.setIndex(cx); cg.computeVertexNormals(); const cap = new T.Mesh(cg, this.ground); cap.castShadow = true; this.root.add(cap);
      // the mouths
      for (const [s, dir] of [[a, 1], [b, -1]]) { const sh = new T.Shape(); sh.moveTo(-34, -6); sh.lineTo(-30, 11); sh.lineTo(-19, 20.5); sh.lineTo(19, 20.5); sh.lineTo(30, 11); sh.lineTo(34, -6); sh.lineTo(14.4, -6); full.forEach(([l, y]) => sh.lineTo(l * .985, y)); sh.lineTo(-14.4, -6); const fg = new T.ExtrudeGeometry(sh, { depth: 1.5, bevelEnabled: false }), u = fg.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) / 5, (u.getY(i) + 6) / 5); const f = new T.Mesh(fg, face); stand(s - dir * 1, 0, 0, dir > 0 ? 0 : Math.PI, M); f.applyMatrix4(M2.copy(M)); f.castShadow = f.receiveShadow = true; this.root.add(f); const ring = new T.Shape(); full.forEach(([l, y], i) => i ? ring.lineTo(l * 1.05, y * 1.045) : ring.moveTo(l * 1.05, y)); full.slice().reverse().forEach(([l, y]) => ring.lineTo(l * .97, y * .975)); const rg = new T.ExtrudeGeometry(ring, { depth: .8, bevelEnabled: false }), ru = rg.attributes.uv; for (let i = 0; i < ru.count; i++) ru.setXY(i, ru.getX(i) / 4, ru.getY(i) / 4 + .3); const r = new T.Mesh(rg, face); stand(s - dir * 2.1, 0, 0, dir > 0 ? 0 : Math.PI, M); r.applyMatrix4(M2.copy(M)); this.root.add(r); }
    }
    this.lights = new T.MeshBasicMaterial({ color: new T.Color(9, 5.4, 2.2) }); this.strips.push(new Strip(this.root, new T.BoxGeometry(.34, .1, 1.5), this.lights, { gap: 10, back: 40, ahead: 620, per: 2, noshade: 1, put: (s, k, m) => { if (!core(s)) return false; stand(s, k ? 5.2 : -5.2, 11.85, 0, m); } }));
  }
  falls() {
    const mat = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.CustomBlending, blendSrc: T.SrcAlphaFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor, uniforms: { ...skyUniforms(), waves: U.waves, time: U.time, sunCol: U.sunCol }, vertexShader: 'varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}', fragmentShader: `varying vec2 q;uniform sampler2D waves;uniform float time;uniform vec3 sunCol;${SKY}void main(){float x=q.x*2.-1.;float a=texture2D(waves,vec2(q.x*.35,q.y*.012-time*.16)).b,b=texture2D(waves,vec2(q.x*.9+.3,q.y*.03-time*.31)).b;float f=smoothstep(.28,.62,a*.6+b*.5)*(1.-pow(abs(x),2.5));vec3 c=(sky(vec3(0.,.9,.3),7.)*1.1+sunCol*.35)*(.75+.5*b);gl_FragColor=vec4(c,clamp(f*1.25,0.,.93));}` });
    const pos = [], uv = [], ix = []; let o = 0; for (let s = 500; s < TOTAL; s += 90) for (const sd of [1, -1]) { if (side(s) * sd < .75 || deep(s) > .05 || hash(s, sd) > .34) continue; const w = 1.6 + hash(s, 3) * 2.6; let len = 0, py = null; for (let i = 0; i <= 34; i++) { const u = 1.5 + (i / 34) ** 1.35 * 62, d = sd * (14.6 + u); shear(s, d, P); const y = P.y + land(s, d, P.x, P.z) + .55; if (py !== null) len += Math.hypot(y - py, u * .06); py = y; for (const k of [-1, 1]) { shear(s + k * w * (.7 + .5 * noise(i * .4, s)), d - sd * .5, Q); pos.push(Q.x, y, Q.z); uv.push(k * .5 + .5, len); } if (i) ix.push(o - 2, o - 1, o, o, o - 1, o + 1); o += 2; } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix); const m = new T.Mesh(g, mat); m.frustumCulled = false; m.renderOrder = 3; this.root.add(m);
  }
  // chevrons in the bends and long legs under the bridges
  marks() {
    const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#e9b21c'; x.fillRect(0, 0, 128, 128); x.strokeStyle = '#15130e'; x.lineWidth = 26; x.beginPath(); x.moveTo(42, 14); x.lineTo(88, 64); x.lineTo(42, 114); x.stroke(); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; const mat = lit(new T.MeshStandardMaterial({ map: t, roughness: .5, emissive: '#fff', emissiveMap: t, emissiveIntensity: .05, side: T.DoubleSide }), { key: 'std' }); const cv = s => (heading(s + 8) - heading(s - 8)) / 16;
    this.strips.push(new Strip(this.root, new T.PlaneGeometry(.95, .95), mat, { gap: 16, back: 20, ahead: 420, per: 1, put: (s, k, m) => { const q = cv(s); if (Math.abs(q) < .0021 || inside(s) > 0) return false; stand(s, q > 0 ? -14.55 : 14.55, 1.75, 0, m); if (q < 0) m.multiply(M2.makeScale(-1, 1, 1)); } }));
    this.strips.push(new Strip(this.root, new T.BoxGeometry(3.4, 130, 3), this.w.concrete, { gap: 60, back: 60, ahead: 900, per: 2, put: (s, k, m) => { if (inside(s) > 0) return false; stand(s, k ? 7.8 : -7.8, -67.6, 0, m); } }));
  }
  step(s, dt, time, first) {
    const go = (pool, len, back, drop) => { const f = Math.floor((s - back) / len) * len, have = new Set(pool.map(c => c.s0)); let b = first ? 99 : 1; for (let i = 0; i < pool.length && b; i++) { const s0 = f + i * len; if (have.has(s0)) continue; const c = pool.find(c => c.s0 === null || c.s0 < f || c.s0 >= f + pool.length * len); if (c) { this.fill(c, s0, len, drop); b--; } } }; go(this.near, 120, 130); if (first || this.tick++ % 3 === 0) go(this.far, 960, 960, 1); this.tick ||= 0;
    for (const t of this.strips) t.step(s); this.toLight.value.copy(U.sunDir.value); this.amb.value = this.w.g.envK / Math.max(.02, U.skyInfo.value.y) * 1.05;
  }
  reset() { for (const c of [...this.near, ...this.far]) c.s0 = null; for (const t of this.strips) t.last = null; this.tick = 0; }
}

// ───────────────────────── the city
const TINT = ['#b9b2a4', '#a8a7a3', '#c2a98d', '#8f9aa0', '#b58f7a', '#cfc7b4', '#7d8587', '#a6b0a4'];
const NEON = [['HOTEL MARESIA', '#ff5a3c'], ['CINE AURORA', '#ffb02e'], ['BAR DO CAIS', '#3cf0d0'], ['RÁDIO SAL', '#ff3c8e'], ['PENSÃO LUA', '#8ab4ff'], ['OFICINA 24H', '#ffd23c'], ['BAILE AZUL', '#4c7dff'], ['SOPA & CIA', '#ff6a2e']], ADS = [['VOLTE PARA O MAR', 'Balsas a cada hora', '#0b5d66', '#ffe9c4'], ['LIMA-DA-MARÉ', 'Gelada. Só.', '#e8c51d', '#1a2a12'], ['ÓTICA ÍRIS', 'Enxergue o caminho', '#e4572e', '#fff3df'], ['DURMA CEDO', 'Secretaria do Sono', '#1c1f4a', '#c9d4ff'], ['CAFÉ TÚNEL', 'Forte dos dois lados', '#5a2a1a', '#ffd9a8'], ['PRESERVE O FAROL', 'Ele preserva você', '#101418', '#ffc861']];
const CITYBOX = `attribute vec3 dim;attribute vec4 sty;varying vec3 vF,vN2,vRay,vDim;varying vec4 vS;`;
export class Cidade {
  constructor(w) { this.w = w; this.root = new T.Group(); this.strips = []; }
  static async load() { try { await document.fonts.load('600 100px "Barlow Condensed"'); } catch { /* the plain font will do */ } return {}; }
  build() {
    this.night = { value: 0 }; const w = this.w, cc = w.concrete.map;
    this.front = lit(new T.MeshStandardMaterial({ roughness: .9, metalness: 0 }), { key: 'front', extra: s => {
      Object.assign(s.uniforms, { cd: { value: cc }, wavesT: U.waves, night: this.night, time: U.time, tints: { value: TINT.map(c => new T.Color(c)) }, wet: U.wet });
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + CITYBOX).replace('#include <project_vertex>', `#include <project_vertex>
vF=position*dim;vN2=normal;vDim=dim;vS=sty;{vec3 d=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz-cameraPosition;vec3 a=normalize(instanceMatrix[0].xyz),b=normalize(instanceMatrix[2].xyz);vRay=vec3(dot(d,a),d.y,dot(d,b));}`);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
uniform sampler2D cd,wavesT;uniform float night,time,wet;uniform vec3 tints[8];varying vec3 vF,vN2,vRay,vDim;varying vec4 vS;vec3 gE;float gR,gM;vec2 gT;
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}`)
        .replace('#include <map_fragment>', `
gE=vec3(0.);gT=vec2(0.);gM=0.;float ty=vS.x,sd=vS.y;vec3 tn=tints[int(mod(vS.w,8.))];bool sx=abs(vN2.x)>.5;float u=sx?vF.z:vF.x,wd=sx?vDim.z:vDim.x,y=vF.y;vec2 cq=vec2(u,y)/3.3;float con=texture2D(cd,cq).g,big=texture2D(wavesT,vec2(u*.013+sd,y*.004)).b;
vec3 wall=tn*tn*(.45+1.1*con)*(.6+.7*big);
if(abs(vN2.y)>.5){diffuseColor.rgb=vec3(.10,.10,.105)*(.5+con);gR=.95;}else{
 vec2 cell=ty<.5?vec2(3.3,3.05):ty<1.5?vec2(1.55,3.7):ty<2.5?vec2(5.2,3.5):vec2(2.7,3.4);vec2 hw=ty<.5?vec2(.27,.25):ty<1.5?vec2(.46,.44):ty<2.5?vec2(.475,.27):vec2(.2,.3);
 float n=max(1.,floor(wd/cell.x));cell.x=wd/n;float face=(sx?2.:0.)+(vN2.x+vN2.z>0.?1.:0.);vec2 g=vec2(u/cell.x+n*.5,y/cell.y),id=floor(g),f=fract(g)-.5;vec2 aa=fwidth(g)*.75+.0015;float blur=smoothstep(.22,.75,max(aa.x,aa.y));
 vec2 ed=smoothstep(hw+aa,hw-aa,abs(f));float win=ed.x*ed.y;win=mix(win,4.*hw.x*hw.y,blur);if(ty>.5&&ty<2.5){float mu=abs(fract((f.x+.5)*cell.x/1.3)-.5);float mw=fwidth(u)/1.3;win*=mix(1.-smoothstep(.46-mw,.47,mu)*.85,.93,smoothstep(.1,.4,mw));}float bare=step(vDim.y-1.6,y)+step(y,1.);win*=1.-min(1.,bare);
 float hh=h2(id+sd*17.+face*5.3),h3=h2(id*1.7+sd*3.+face),h4=h2(vec2(id.y,sd+face));
 // walls: slabs, joints, water stains, a shade under each sill
 float slab=smoothstep(.5-.055,.5-.05,abs(f.y));float fine=1.-smoothstep(.18,.6,aa.y),fineX=1.-smoothstep(.18,.6,aa.x);slab=mix(.105,slab,fine);wall*=1.-.35*slab*(ty<1.5?1.:.4);wall*=1.-.4*smoothstep(-hw.y-.1,-hw.y,f.y)*step(f.y,-hw.y)*ed.x*fine*fineX;float drip=texture2D(cd,vec2(u*.7,y*.03)).r;wall*=.6+.65*drip;
 if(ty<.5){float bal=step(abs(f.x),.42)*step(f.y,-.12)*step(.35,h2(vec2(id.x,sd)));bal=mix(.2,bal,fine*fineX);wall=mix(wall,tn*.42*(.5+con),bal*.75);win*=1.-bal*.8*fine*fineX;}
 // rooms behind the glass: a box for each, found by the line of sight
 vec3 r=normalize(vec3(sx?vRay.z:vRay.x,vRay.y,-dot(vRay,vN2)*-1.));r.z=abs(dot(vRay,vN2))/length(vRay)+.02;vec3 room=vec3(cell,4.5+2.*h3);vec3 p=vec3((f.x+.5)*cell.x,(f.y+.5)*cell.y,0.);vec3 t3=vec3((r.x>0.?room.x-p.x:-p.x)/(abs(r.x)<1e-4?1e-4:r.x),(r.y>0.?room.y-p.y:-p.y)/(abs(r.y)<1e-4?1e-4:r.y),room.z/r.z);float t=min(t3.x,min(t3.y,t3.z));vec3 q=p+r*t;
 vec3 ic=t==t3.z?vec3(.75)*(.6+.5*step(.5,fract(q.x*.8+h3*3.))*step(q.y,cell.y*.6)):t==t3.y?(r.y>0.?vec3(1.)+3.5*smoothstep(.5,.2,length(q.xz-room.xz*.5)):vec3(.32)):vec3(.6);ic*=mix(1.3,.55,q.z/room.z);vec3 warm=mix(vec3(1.,.62,.28),h4<.35&&ty>.5?vec3(.75,.9,1.):vec3(1.,.8,.55),h3);
 if(h3>.55){float cur=.55+.45*sin(p.x*18.+h3*40.);ic=mix(ic,vec3(.8)*cur*(h3>.8?vec3(1.,.5,.4):vec3(1.)),.75*step(.0,abs(f.x)-.16*step(h3,.8)));}
 float tv=step(.93,h3)*(.6+.4*sin(time*7.+hh*50.)*sin(time*3.1+hh*9.));vec3 rc=mix(warm*ic,vec3(.35,.55,1.)*ic*tv,step(.93,h3));float on=step(hh,mix(.05,vS.z,night));vec3 mean=warm*.75*mix(.05,vS.z,night);
 gE=mix(rc*on,mean,blur)*win*mix(.12,1.15,night);
 gT=(vec2(h3,h4)-.5)*.045*win*(1.-blur);vec3 glass=ty<1.5&&ty>.5?mix(vec3(.035,.05,.06),tn*.12,.5):vec3(.03,.035,.04);diffuseColor.rgb=mix(wall,glass,win);gR=mix(.88-.25*wet,.07+.1*h3,win);gM=win*(ty>.5&&ty<1.5?.6:.16);
}
diffuseColor.rgb*=mix(1.,.6,smoothstep(14.,-12.,vF.y-0.)*.6);`)
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=gR;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=gM;if(gM>0.)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.34,.42,.47),gM*.8);')
        .replace('#include <normal_fragment_maps>', '{vec3 e1=normalize(dFdx(vViewPosition)),e2=vec3(0.,1.,0.);vec3 up=(viewMatrix*vec4(0.,1.,0.,0.)).xyz,rt=normalize(cross(up,normal));normal=normalize(normal+rt*gT.x+up*gT.y);}').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=gE;');
    } });
    const box = new T.BoxGeometry(1, 1, 1).translate(0, .5, 0), attrs = { dim: 3, sty: 4 };
    const tower = (s, l, y, yaw, W, H, D, sty, m, a, k) => { stand(s, l, y, yaw, m); m.multiply(M2.makeScale(W, H, D)); a.dim.setXYZ(k, W, H, D); a.sty.setXYZW(k, ...sty); };
    const cross = s => { const m = ((s % 210) + 210) % 210; return m > 176; };
    // the first row looks onto the road; the taller ones stand behind; then the skyline
    this.strips.push(new Strip(this.root, box, this.front, { gap: 24, back: 90, ahead: 1300, per: 2, attrs, cast: 1, put: (s, k, m, a, i, n) => { const h = q => hash(n * 2 + k, q); if (cross(s)) return false; const W = 23.6, D = 17 + h(1) * 9, H = (h(2) < .2 ? 13 : 20) + h(3) ** 1.6 * 46, l = 23.5 + (k ? 0 : 5) + h(4) * 3.5 + D / 2; tower(s, k ? l : -l, -11, k ? Math.PI / 2 : -Math.PI / 2, W, H, D, [h(5) < .42 ? 0 : h(5) < .55 ? 1 : h(5) < .75 ? 2 : 3, h(6), .3 + h(7) * .35, h(8) * 8 | 0], m, a, i); } }));
    this.strips.push(new Strip(this.root, box, this.front, { gap: 34, back: 100, ahead: 1500, per: 2, attrs, put: (s, k, m, a, i, n) => { const h = q => hash(n * 2 + k + 5000, q), W = 24 + h(1) * 9, D = 22 + h(9) * 10, H = 42 + h(2) ** 2 * 96, l = 62 + h(3) * 26; tower(s, k ? l : -l, -11, (h(4) - .5) * .3, W, H, D, [h(5) < .3 ? 0 : h(5) < .7 ? 1 : 2, h(6), .25 + h(7) * .4, h(8) * 8 | 0], m, a, i); } }));
    this.strips.push(new Strip(this.root, box, this.front, { gap: 46, back: 60, ahead: 3000, per: 4, attrs, put: (s, k, m, a, i, n) => { const h = q => hash(n * 4 + k + 9000, q), H = 50 + h(2) ** 2.4 * 210, W = 26 + h(1) * 18, l = 130 + h(3) * 460; tower(s, k & 1 ? l : -l, -11, h(4) * 1.5, W, H, W * (.8 + h(9) * .5), [h(5) < .25 ? 0 : h(5) < .75 ? 1 : 2, h(6), .2 + h(7) * .4, h(8) * 8 | 0], m, a, i); } }));
    // a tower that stands astride the road
    const gate = [1980, 5560, 8700, 11050]; for (const s of gate) { const mk = (l, y, W, H, D, t) => { const m = new T.InstancedMesh(box.clone(), this.front, 1); m.geometry.setAttribute('dim', new T.InstancedBufferAttribute(new Float32Array(3), 3)); m.geometry.setAttribute('sty', new T.InstancedBufferAttribute(new Float32Array(4), 4)); tower(s, l, y, 0, W, H, D, [t, hash(s, 1), .55, 3], M, m.geometry.attributes, 0); m.setMatrixAt(0, M); m.frustumCulled = false; m.castShadow = m.receiveShadow = true; this.root.add(m); }; mk(0, 13.5, 66, 74, 26, 1); mk(25.5, -11, 15, 25, 26, 2); mk(-25.5, -11, 15, 25, 26, 2); }
    // roofs: tanks and masts with a red light
    const tank = new T.CylinderGeometry(1.6, 1.6, 3.2, 14).translate(0, 1.6, 0); this.strips.push(new Strip(this.root, tank, w.concrete, { gap: 24, back: 40, ahead: 700, per: 2, put: (s, k, m, a, i, n) => { const h = q => hash(n * 2 + k, q); if (cross(s) || h(11) < .35) return false; const D = 17 + h(1) * 9, H = (h(2) < .2 ? 13 : 20) + h(3) ** 1.6 * 46, l = 23.5 + (k ? 0 : 5) + h(4) * 3.5 + D / 2; stand(s + (h(12) - .5) * 14, k ? l : -l, H - 11, 0, m); } }));
    this.signs(); this.overs(); this.train(); this.street();
  }
  signs() {
    // tall neon signs, one column of the sheet each
    const c = document.createElement('canvas'); c.width = 1024; c.height = 1024; let x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, 1024, 1024); x.textAlign = 'center'; x.textBaseline = 'middle'; NEON.forEach(([t, col], i) => { const X = i * 128 + 64; x.fillStyle = '#0a0c10'; x.fillRect(i * 128 + 4, 4, 120, 1016); x.strokeStyle = col; x.lineWidth = 5; x.strokeRect(i * 128 + 14, 14, 100, 996); x.fillStyle = col; x.shadowColor = col; x.shadowBlur = 14; const L = [...t], st = Math.min(92, 960 / L.length); x.font = `600 ${Math.min(96, st * 1.12)}px "Barlow Condensed",Arial Narrow,Arial`; L.forEach((k, j) => x.fillText(k, X, 512 + (j - (L.length - 1) / 2) * st)); x.shadowBlur = 0; });
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; const glow = (map, cols, rows, flick) => lit(new T.MeshStandardMaterial({ map, roughness: .4, emissive: '#fff', emissiveMap: map, side: T.DoubleSide }), { key: 'glow' + cols, extra: s => { Object.assign(s.uniforms, { night: this.night, time: U.time }); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float pic;varying float vPic;').replace('#include <uv_vertex>', `#include <uv_vertex>\nvPic=pic;{vec2 q=vec2((mod(pic,${cols}.)+uv.x)/${cols}.,(floor(pic/${cols}.)+uv.y)/${rows}.);vMapUv=q;vEmissiveMapUv=q;}`); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float night,time;varying float vPic;').replace('#include <emissivemap_fragment>', `vec3 em=texture2D(emissiveMap,vEmissiveMapUv).rgb;${flick ? 'float fl=step(.96,fract(sin(floor(time*11.)+vPic*7.)*43758.5));em*=1.-.75*fl*step(5.5,vPic);' : 'em*=.86+.14*step(.25,fract(gl_FragCoord.y*.5));'}totalEmissiveRadiance=em*mix(${flick ? '.5,4.2' : '.5,1.5'},night);`); } });
    this.strips.push(new Strip(this.root, new T.BoxGeometry(1, 1, .3), glow(t, 8, 1, 1), { gap: 48, back: 30, ahead: 900, per: 2, attrs: { pic: 1 }, put: (s, k, m, a, i, n) => { const h = q => hash(n * 2 + k + 300, q); if (h(1) < .3 || (((s + 12) % 210) + 210) % 210 > 170) return false; const H = 11 + h(2) * 5; stand(s + 12, k ? 21.6 : -26.4, 2.5 + h(3) * 5 + H / 2, 0, m); m.multiply(M2.makeScale(H * .17, H, 1)); a.pic.setX(i, h(4) * 8 | 0); } }));
    // screens
    const d = document.createElement('canvas'); d.width = 2048; d.height = 1536; x = d.getContext('2d'); ADS.forEach(([a, b, bg, fg], i) => { const X = (i % 2) * 1024, Y = 1024 - (i >> 1) * 512; const gr = x.createLinearGradient(X, Y, X + 1024, Y + 512); gr.addColorStop(0, bg); gr.addColorStop(1, '#0009'); x.fillStyle = bg; x.fillRect(X, Y, 1024, 512); x.fillStyle = gr; x.fillRect(X, Y, 1024, 512); x.save(); x.beginPath(); x.rect(X, Y, 1024, 512); x.clip(); x.globalAlpha = .28; x.fillStyle = x.strokeStyle = fg; x.lineWidth = 16; if (i === 0) for (let j = 0; j < 6; j++) { x.beginPath(); for (let q = 0; q <= 1024; q += 16) x.lineTo(X + q, Y + 330 + j * 34 + Math.sin(q / 90 + j) * 16); x.stroke(); } else if (i === 1) { x.beginPath(); x.arc(X + 850, Y + 300, 190, 0, 7); x.fill(); } else if (i === 2) for (const r of [60, 120, 180, 240]) { x.beginPath(); x.arc(X + 850, Y + 280, r, 0, 7); x.stroke(); } else if (i === 3) { x.beginPath(); x.arc(X + 860, Y + 170, 110, 0, 7); x.fill(); x.globalAlpha = 1; x.fillStyle = bg; x.beginPath(); x.arc(X + 815, Y + 145, 100, 0, 7); x.fill(); } else if (i === 4) { x.beginPath(); x.arc(X + 850, Y + 512, 250, 0, 7); x.stroke(); x.beginPath(); x.arc(X + 850, Y + 512, 170, 0, 7); x.fill(); } else { x.beginPath(); x.moveTo(X + 840, Y + 180); x.lineTo(X, Y + 20); x.lineTo(X, Y + 230); x.fill(); x.fillRect(X + 815, Y + 180, 60, 400); } x.restore(); x.globalAlpha = 1; x.fillStyle = fg; x.textAlign = 'left'; x.textBaseline = 'alphabetic'; let z = 150; do { x.font = `600 ${z}px "Barlow Condensed",Arial Narrow,Arial`; z -= 6; } while (x.measureText(a).width > 900); x.fillText(a, X + 60, Y + 270); x.font = '500 72px "Barlow Condensed",Arial Narrow,Arial'; x.fillText(b, X + 62, Y + 380); });
    const t2 = new T.CanvasTexture(d); t2.colorSpace = T.SRGBColorSpace; t2.anisotropy = 8; const at = (s, k) => [s + 130, k];
    this.strips.push(new Strip(this.root, new T.BoxGeometry(12, 6, .3), glow(t2, 2, 3), { gap: 310, back: 180, ahead: 1300, per: 2, attrs: { pic: 1 }, put: (s, k, m, a, i, n) => { if (hash(n, k) < .25) return false; const [q] = at(s + k * 150, k); stand(q, k ? 21.5 : -22.5, 8.6, k ? -.22 : .22, m); a.pic.setX(i, hash(n * 2 + k, 5) * 6 | 0); } }));
    this.strips.push(new Strip(this.root, new T.BoxGeometry(.7, 18, .7), w0(this).steel, { gap: 310, back: 180, ahead: 1300, per: 2, put: (s, k, m, a, i, n) => { if (hash(n, k) < .25) return false; const [q] = at(s + k * 150, k); stand(q - .8, k ? 21.5 : -22.5, -3.4, 0, m); } }));
  }
  // streets and glass walks that cross over ours
  overs() {
    const w = this.w, slab = new T.BoxGeometry(120, 1.5, 15).translate(0, 8.4, 0), wall = z => new T.BoxGeometry(120, 1.1, .3).translate(0, 9.6, z), legs = l => new T.BoxGeometry(2.2, 20, 3).translate(l, -2, 0), u = g => { const q = g.attributes.uv, p = g.attributes.position; for (let i = 0; i < q.count; i++) q.setXY(i, p.getX(i) / 3, (p.getY(i) + p.getZ(i)) / 3); return g; };
    const strip = new T.MeshBasicMaterial({ color: '#000' }); this.under = strip; const cars = new T.MeshBasicMaterial({ color: new T.Color(3, 2.6, 2) }); this.cross = [];
    for (let s = 640; s < TOTAL - 300; s += 1180) { const g = new T.Group(); for (const q of [slab, wall(7.4), wall(-7.4), legs(17.4), legs(-17.4)]) { const m = new T.Mesh(u(q.clone()), w.concrete); m.castShadow = m.receiveShadow = true; g.add(m); } for (const l of [-9, 0, 9]) g.add(new T.Mesh(new T.BoxGeometry(3, .1, .5).translate(l, 7.6, 0), strip)); stand(s, 0, 0, .12 * Math.sin(s), M); g.applyMatrix4(M); this.root.add(g); const c = new T.Group(); for (let i = 0; i < 5; i++) for (const z of [-.7, .7]) { const m = new T.Mesh(new T.SphereGeometry(.16, 8, 6).translate(i * 24, 10.1, 2.6 + z), cars); c.add(m); } g.add(c); this.cross.push(c); }
    const glass = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1).translate(0, .5, 0), this.front, 12), dim = new Float32Array(36), sty = new Float32Array(48); let n = 0; for (let s = 1180; s < TOTAL - 300 && n < 12; s += 1180) { stand(s, 0, 7.2, 0, M); M.multiply(M2.makeScale(58, 3.7, 4)); glass.setMatrixAt(n, M); dim.set([58, 3.7, 4], n * 3); sty.set([1, hash(s, 2), .97, 3], n * 4); n++; } glass.count = n; glass.geometry.setAttribute('dim', new T.InstancedBufferAttribute(dim, 3)); glass.geometry.setAttribute('sty', new T.InstancedBufferAttribute(sty, 4)); glass.frustumCulled = false; glass.castShadow = true; this.root.add(glass);
  }
  train() {
    const w = this.w; this.strips.push(new Strip(this.root, new T.BoxGeometry(1.5, 1.5, 20.2), w.concrete, { gap: 20, back: 40, ahead: 900, put: (s, k, m) => { stand(s + 10, -19, 2.1, 0, m); } })); this.strips.push(new Strip(this.root, new T.BoxGeometry(1.7, 14, 1.7), w.concrete, { gap: 40, back: 40, ahead: 700, put: (s, k, m) => { stand(s, -19, -5.6, 0, m); } }));
    const mat = lit(new T.MeshPhysicalMaterial({ color: '#c9ccc8', roughness: .3, metalness: .6, clearcoat: .6 }), { vel: { value: .4 }, key: 'train', extra: s => { s.uniforms.night = this.night; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vO;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvO=position;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vO;uniform float night;').replace('#include <emissivemap_fragment>', 'float z=vO.z,wn=step(2.0,vO.y)*step(vO.y,2.95)*step(abs(fract(z/2.4)-.5),.42)*step(abs(z),8.3)*step(1.3,abs(vO.x));float door=step(abs(abs(z)-4.8),.7);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.03),wn);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.9,.25,.08),step(1.35,vO.y)*step(vO.y,1.6)*(1.-door));totalEmissiveRadiance+=vec3(1.,.86,.62)*wn*mix(.5,2.4,night)*(.7+.3*sin(z*3.));if(abs(z)>9.05&&vO.y>1.&&vO.y<1.35&&abs(abs(vO.x)-.9)<.2)totalEmissiveRadiance+=vec3(8.,7.,5.);'); } });
    const g = new T.BoxGeometry(2.8, 3.1, 18.2, 6, 6, 30).translate(0, 2.1, 0), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), x = p.getX(i), z = p.getZ(i); p.setX(i, x * (1 - .16 * sm(2.7, 3.65, y) - .1 * sm(1.2, .55, y))); p.setZ(i, z * (1 - .03 * sm(2, 3.6, y))); } g.computeVertexNormals(); this.cars = Array.from({ length: 6 }, () => { const m = new T.Mesh(g, mat); m.frustumCulled = false; this.root.add(m); return m; }); this.ts = -1e4; this.tv = 40; this.wait = 4;
  }
  street() {
    const m = this.floor = new T.Mesh(new T.PlaneGeometry(3400, 5200).rotateX(-Math.PI / 2), new T.ShaderMaterial({ uniforms: { ...skyUniforms(), waves: U.waves, night: this.night, time: U.time }, vertexShader: 'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}', fragmentShader: `varying vec3 w;uniform sampler2D waves;uniform float night,time;${SKY}void main(){vec2 g=abs(fract(w.xz/vec2(62.,74.))-.5);float st=1.-smoothstep(.1,.12,min(g.x,g.y));vec3 c=sky(vec3(0.,.9,.2),7.)*mix(.05,.09,st);float l=texture2D(waves,w.xz*.02).b;c+=night*vec3(1.,.6,.28)*st*(.05+.5*smoothstep(.6,.8,l));gl_FragColor=vec4(c,.5);}` })); m.frustumCulled = false; this.root.add(m);
  }
  step(s, dt, time) {
    for (const t of this.strips) t.step(s); const n = this.night.value = clamp(U.lampK.value / 95, 0, 1); this.under.color.setRGB(.3 + 6 * n, .25 + 4.6 * n, .2 + 3 * n); place(s + 900, 0, 0, P); this.floor.position.set(P.x, -12, P.z);
    this.cross.forEach((c, i) => { c.position.x = -110 + ((time * 13 + i * 37) % 110); });
    // now and then the train comes by, a little faster or slower than the rider
    if (this.ts < s - 260 || this.ts > s + 1500) { if ((this.wait -= dt) < 0) { this.wait = 9 + Math.random() * 9; if (Math.random() < .55) { this.ts = s - 150; this.tv = this.w.v + 9; } else { this.ts = s + 900; this.tv = -28; } } } this.ts += this.tv * dt; this.cars.forEach((m, i) => { const q = this.ts - i * 18.9; m.visible = q > s - 300 && q < s + 1400; if (m.visible) { stand(q, -19, 2.3, 0, M); m.matrixAutoUpdate = false; m.matrix.copy(M); } });
  }
  reset() { for (const t of this.strips) t.last = null; this.ts = -1e4; this.wait = 3; }
}
const w0 = c => c.w;
