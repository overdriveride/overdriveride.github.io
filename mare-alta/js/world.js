// The sea, the wet road and the bridge that carries it.
import * as T from 'three';
import { U, SKY, skyUniforms, lit } from './gfx.js';
import { place, heading, isOpen, TOTAL, TUNNELS, ROUTES, route, slope, inside } from './track.js';
import { Serra, Cidade } from './places.js';
import { Props } from './props.js';
import { Sim } from './sim.js';
const v3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), P = v3(), Q = v3(), M = new T.Matrix4(), M2 = new T.Matrix4(), E1 = new T.Euler(), UP = v3(0, 1, 0), QT = new T.Quaternion(), ONE = v3(1, 1, 1);
export const SEA = [-8.5, -7, -5];
export function at(s, l, y, yaw = 0, m = M) { place(s, l, y, P); m.makeRotationY(-heading(s) + yaw); m.setPosition(P); return m; }

const WATER = `
uniform sampler2D waves;uniform float time;uniform vec3 sunDir,sunCol,deep,litc;uniform vec4 flashAt;uniform float rain,lampK;
${SKY}
vec4 water(vec3 w,vec3 gn,float crest,float foamIn,float fresh){vec3 V=cameraPosition-w;float D=length(V);V/=D;vec2 p=w.xz;
 vec2 n=(texture2D(waves,p*.021+vec2(.011,.017)*time).rg-.5)*1.5+(texture2D(waves,p.yx*.077+vec2(-.031,.022)*time).rg-.5)*1.25/(1.+D*.004)+(texture2D(waves,p*.31+vec2(.05,-.07)*time).rg-.5)*.8/(1.+D*.03);
 n*=1.15/(1.+D*.0011);vec3 N=normalize(gn+vec3(-n.x,0.,-n.y)*.62);float nv=max(dot(N,V),.02);float F=.02+.98*pow(1.-nv,5.);F=mix(F,F*.72,smoothstep(200.,2500.,D));
 vec3 R=reflect(-V,N);R.y=abs(R.y)*.96+.015;vec3 c=deep+litc*(.16+.5*clamp(crest,0.,1.5)*pow(max(dot(-V,normalize(sunDir+N*.35)),0.),2.)*2.2+.3*fresh);
 c=mix(c,sky(normalize(R),2.6+min(2.,D*.0012)),F);float k=max(dot(R,sunDir),0.);c+=sunCol*(pow(k,420.)*26.+pow(k,60.)*.9)*smoothstep(-.02,.05,sunDir.y);
 float ft=texture2D(waves,p*.055-vec2(.013,.007)*time).b*.6+texture2D(waves,p*.19+vec2(.02,.03)*time).b*.4;float foam=smoothstep(.735-foamIn*.52,.9-foamIn*.42,ft+crest*.05)*(1.-smoothstep(500.,1900.,D)*.8);
 vec3 fl=skyTexAmb()*(.62+.3*ft)+sunCol*.22*max(dot(N,sunDir)+.35,0.);vec3 L=flashAt.xyz-w;fl+=vec3(1.,.93,.72)*flashAt.w*260./(dot(L,L)+20.)+vec3(1.,.72,.42)*lampK*.0019*foamIn;c=mix(c,fl,clamp(foam,0.,1.)*.92);return vec4(c,.5);}`.replace('vec4 water', 'vec3 skyTexAmb(){return sky(vec3(0.,.8,-.6),7.);}\nvec4 water');
const waterU = () => ({ ...skyUniforms(), waves: U.waves, time: U.time, sunDir: U.sunDir, sunCol: U.sunCol, deep: U.seaDeep, litc: U.seaLit, flashAt: U.flash, rain: U.rain, lampK: U.lampK });

export class World {
  constructor(gfx) { this.g = gfx; this.scene = gfx.scene; this.windows = []; this.seaY = { value: SEA[0] }; this.swellK = { value: 1 }; }
  // each place is fetched, then built once, the first time it is visited
  async fetch(id) { const C = { serra: Serra, cidade: Cidade }[id]; if (C) (this.got ||= {})[id] ||= await C.load(new T.TextureLoader()); }
  use(id) {
    this.set = null; const S = this.sets ||= {}; if (!S[id]) { if (id === 'ponte') { this.root = new T.Group(); this.bridge(); S.ponte = { root: this.root, step() {}, reset() {} }; } else { S[id] = new { serra: Serra, cidade: Cidade }[id](this); S[id].build(this.got[id]); } this.signs(S[id].root); Props.ramps(S[id].root); this.scene.add(S[id].root); }
    for (const k in S) S[k].root.visible = k === id; this.set = S[id]; this.set.reset(); this.ocean.visible = ROUTES[id].sea; for (const w of this.windows) { w.last = null; w.m.visible = !w.only || w.only === id; } for (const c of this.pool) c.s0 = null; this.ready = false; for (let i = 0; i < 4; i++) { const t = TUNNELS[i]; this.tun.value[i].set(t ? t[0] : -1e6, t ? t[1] : -1e6); }
  }
  async load() {
    const tl = new T.TextureLoader(), L = async (n, srgb) => { const t = await tl.loadAsync(`assets/tex/${n}.webp`); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 16; if (srgb) t.colorSpace = T.SRGBColorSpace; return t; };
    const [ad, an, ar, cd, cn, cr] = await Promise.all([L('asphalt_d', 1), L('asphalt_n'), L('asphalt_r'), L('concrete_d', 1), L('concrete_n'), L('concrete_r')]);
    this.mats(ad, an, ar, cd, cn, cr); this.sea(); this.chunks(); this.furniture(); this.mirror(); this.breakers();
  }
  mats(ad, an, ar, cd, cn, cr) {
    this.tun = { value: Array.from({ length: 4 }, () => new T.Vector2(-1e6, -1e6)) }; this.reflT = { value: null }; this.reflM = { value: new T.Matrix4() }; this.wv = { value: Array.from({ length: 3 }, () => new T.Vector4(-1e5, 1, 99, 99)) };
    const road = new T.MeshStandardMaterial({ color: '#fff', roughness: 1, metalness: 0 }); road.defines = { NO_LAMPS: 1, STANDARD: '' };
    this.road = lit(road, { key: 'road', extra: s => {
      Object.assign(s.uniforms, { aD: { value: ad }, aN: { value: an }, aR: { value: ar }, wavesT: U.waves, wet: U.wet, rain: U.rain, time: U.time, reflT: this.reflT, reflM: this.reflM, wv: this.wv, tun: this.tun });
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 ls;attribute vec2 fwd;varying vec2 vLS,vFw;varying vec4 vRf;varying vec3 vW;uniform mat4 reflM;').replace('#include <project_vertex>', '#include <project_vertex>\nvLS=ls;vFw=fwd;vW=(modelMatrix*vec4(transformed,1.)).xyz;vRf=reflM*vec4(vW,1.);');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
uniform sampler2D aD,aN,aR,wavesT,reflT;uniform float wet,rain,time;uniform vec2 tun[4];uniform vec4 wv[3];varying vec2 vLS,vFw;varying vec4 vRf;varying vec3 vW;
float ln(float x,float at,float w){float f=fwidth(x)+.004;return (1.-smoothstep(w,w+f,abs(x-at)))*min(1.,w/f*1.6+.25);}`)
        .replace('#include <map_fragment>', `
float l=vLS.x,s=vLS.y,al=abs(l);float inT=0.;for(int i=0;i<4;i++)inT=max(inT,smoothstep(tun[i].x-3.,tun[i].x+5.,s)*(1.-smoothstep(tun[i].y-5.,tun[i].y+3.,s)));vec2 q=vLS/3.4,q2=mat2(.8,.6,-.6,.8)*vLS/9.1;
float n1=texture2D(wavesT,vLS*vec2(.043,.0071)).b,n2=texture2D(wavesT,vLS*vec2(.11,.031)+.3).b,n3=texture2D(wavesT,vLS*vec2(.019,.0013)+.7).b;
vec3 alb=mix(texture2D(aD,q).rgb,texture2D(aD,q2).rgb,.45);float grit=alb.g;alb*=.62+.5*n3;
float lane=mod(al-1.3,3.6)-1.8;float trk=exp(-pow((abs(lane)-.82)*3.,2.))*step(al,12.1);alb*=1.-.24*trk;alb*=1.-.35*exp(-lane*lane*5.)*n2;
float seam=1.-smoothstep(.02,.02+fwidth(s),abs(mod(s,60.)-30.)-.12);alb=mix(alb,vec3(.035),seam);
float patchy=step(.66,texture2D(wavesT,floor(vLS*vec2(.28,.05))*.137).b)*step(1.4,al)*step(al,12.);alb*=1.-.3*patchy;
float mk=ln(al,1.3,.075)+ln(al,12.1,.09)+(ln(al,4.9,.07)+ln(al,8.5,.07))*step(fract(s/12.),.36);
float hat=step(al,1.05)*step(fract((s+al*1.6)/3.),.22);mk=clamp(mk+hat,0.,1.);float worn=smoothstep(.34,.62,n2*.65+grit*.9);mk*=.35+.65*worn;alb=mix(alb,vec3(.7,.68,.62),mk*.88);
float sheet=0.,foamy=0.;for(int i=0;i<3;i++){float c=wv[i].z,x=wv[i].y*l-c;float k=(1.-smoothstep(0.,8.,abs(s-wv[i].x)-13.6))*step(0.,x)*clamp(1.-(wv[i].w-4.)/7.,0.,1.);sheet=max(sheet,k);foamy=max(foamy,k*(exp(-x*.11)*.9+.25*clamp(1.-(wv[i].w-3.)/5.,0.,1.)));}
float pud=smoothstep(.71-wet*.3,.8-wet*.27,n1*.62+n2*.38+.09*smoothstep(9.5,13.,al)-.07*trk+grit*.05);pud=max(pud,smoothstep(.1,.55,sheet));
float damp=max(wet,sheet);alb*=mix(1.,.5,damp);
vec2 fu=vLS*vec2(.09,.075);float ff=texture2D(wavesT,fu+time*vec2(.02,.03)).b*.55+texture2D(wavesT,fu*3.1-time*.03).b*.45;float foam=smoothstep(.72-foamy*.42,.86-foamy*.4,ff)*step(.01,foamy);
alb=mix(alb,vec3(.8),foam);diffuseColor.rgb=alb;`)
        .replace('#include <roughnessmap_fragment>', `float rr=mix(texture2D(aR,q).g,texture2D(aR,q2).g,.45);float roughnessFactor=mix(rr,rr*.52,damp)-.1*trk*damp;roughnessFactor=mix(roughnessFactor,.55,mk*.6);roughnessFactor=mix(roughnessFactor,.03,pud);roughnessFactor=clamp(mix(roughnessFactor,.8,foam),.03,1.);`)
        .replace('#include <normal_fragment_maps>', `{vec2 a=(mix(texture2D(aN,q).xy,texture2D(aN,q2).xy,.4)-.5)*2.*(1.-pud)*(1.-.5*damp);
vec2 rp=(texture2D(wavesT,vLS*.11+vec2(.03,.05)*time).rg-.5)*.09+(texture2D(wavesT,vLS*.9+vec2(-.3,.23)*time).rg-.5)*(.04+rain*.13)/(1.+length(vW-cameraPosition)*.05)+(texture2D(wavesT,vLS*.23-vec2(.0,.12)*time).rg-.5)*sheet*.5;a+=rp*pud;vec3 F=vec3(vFw.x,0.,vFw.y),R=vec3(-vFw.y,0.,vFw.x);
vec3 wn=normalize(R*a.x+F*a.y+vec3(0.,1.,0.));normal=normalize((viewMatrix*vec4(wn,0.)).xyz);}`)
        .replace('#include <lights_fragment_begin>', '#include <lights_fragment_begin>\nreflectedLight.directDiffuse*=1.-inT;reflectedLight.directSpecular*=1.-inT;')
        .replace('#include <lights_fragment_maps>', `#include <lights_fragment_maps>
iblIrradiance*=1.-.93*inT;
{vec2 u=vRf.xy/vRf.w;vec3 wn=inverseTransformDirection(normal,viewMatrix);vec2 off=vec2(dot(wn.xz,vec2(-vFw.y,vFw.x)),dot(wn.xz,vFw))*vec2(.09,.16);u+=off*(.35+.65*pud);float rg=roughnessFactor,lod=clamp(rg*6.,0.,3.6),sp=rg*rg*.42+.002;vec3 rc=vec3(0.);float tw=0.;
float jt=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))+fract(time*3.)))-.5;for(int i=-4;i<5;i++){float f=float(i)+jt;float w=exp(-f*f*.12);rc+=min(textureLod(reflT,clamp(u+vec2(sin(f*2.4)*sp*.07,f*sp*.25),.002,.998),lod).rgb,vec3(9.))*w;tw+=w;}radiance=rc/tw;}`)
        .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
reflectedLight.directSpecular=min(reflectedLight.directSpecular,vec3(5.));
float lk=max(lampK,inT*75.);if(lk>.01){vec3 F=vec3(vFw.x,0.,vFw.y),R=vec3(-vFw.y,0.,vFw.x);float i0=floor(s/40.);for(int i=-1;i<3;i++)for(int j=0;j<2;j++){float sd=float(j)*2.-1.;float ls=(i0+float(i))*40.;vec3 to=vW+F*(ls-s)+R*(sd*11.6-l);to.y=vW.y+9.1;addLight(to,vec3(1.,.77,.5)*lk*1.5,geometryPosition,geometryNormal,geometryViewDir,material,reflectedLight);}}`);
    } });
    const std = o => new T.MeshStandardMaterial(o);
    this.concrete = lit(std({ map: cd, normalMap: cn, roughnessMap: cr, roughness: 1, color: '#8f8b84' }), { key: 'conc', extra: s => { s.uniforms.wet = U.wet; s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\nfloat grime=texture2D(map,vMapUv*vec2(.13,.37)).g;float jx=abs(fract(vMapUv.x*.75)-.5);float joint=1.-smoothstep(.006,.012+fwidth(vMapUv.x),.5-jx);float drip=texture2D(map,vec2(vMapUv.x*2.3,vMapUv.y*.06)).r;diffuseColor.rgb*=(.35+1.05*grime)*(.5+.8*drip)*(1.-.38*wet)*(1.-.75*joint);diffuseColor.rgb*=mix(.55,1.,smoothstep(.0,.12,vMapUv.y));').replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor*=1.-.5*wet;').replace('uniform vec3 diffuse;', 'uniform vec3 diffuse;uniform float wet;'); } });
    this.steel = lit(std({ color: '#8d979a', metalness: .9, roughness: .38 }), { key: 'steel' }); this.paint = lit(std({ color: '#d8d2c4', metalness: .1, roughness: .45 }), { key: 'paint' });
  }
  sea() {
    const pos = [], idx = [], R = 150, A = 220; for (let i = 0; i <= R; i++) { const r = i === 0 ? 0 : 1.6 * Math.pow(1.0585, i) + i * .55; for (let j = 0; j < A; j++) { const a = j / A * 2 * Math.PI; pos.push(Math.cos(a) * r, 0, Math.sin(a) * r); } } for (let i = 0; i < R; i++) for (let j = 0; j < A; j++) { const a = i * A + j, b = i * A + (j + 1) % A; idx.push(a, b, a + A, b, b + A, a + A); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
    const m = this.ocean = new T.Mesh(g, new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { ...waterU(), y0: this.seaY, amp: this.swellK }, vertexShader: `uniform float time,y0,amp;varying vec3 w,n;varying float cr;
void g(vec2 p,vec2 d,float L,float a,float f,inout vec3 o,inout vec3 nn){float k=6.28318/L;d=normalize(d);float q=k*dot(d,p)-sqrt(9.8*k)*time;a*=f;o+=vec3(d.x*a*.8*cos(q),a*sin(q),d.y*a*.8*cos(q));float wa=k*a;nn-=vec3(d.x*wa*cos(q),wa*.75*sin(q),d.y*wa*cos(q));}
void main(){vec2 p=position.xz+cameraPosition.xz;float D=length(position.xz);vec3 o=vec3(0.);n=vec3(0.,1.,0.);float f=1.-smoothstep(400.,1500.,D);g(p,vec2(.9,.5),61.,.62*amp,1.,o,n);g(p,vec2(.4,.9),37.,.36*amp,f,o,n);g(p,vec2(1.,-.3),23.,.23*amp,f,o,n);g(p,vec2(-.3,.8),13.7,.12*amp,1.-smoothstep(80.,400.,D),o,n);g(p,vec2(.8,.9),8.1,.07*amp,1.-smoothstep(40.,220.,D),o,n);
w=vec3(p.x+o.x,y0+o.y,p.y+o.z);cr=o.y/(amp+.2);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`, fragmentShader: `varying vec3 w,n;varying float cr;${WATER}void main(){gl_FragColor=water(w,normalize(n),max(cr,0.),clamp(cr*.28-.02,0.,.5),max(cr,0.)*.4);}` })); m.frustumCulled = false; m.layers.set(1); this.scene.add(m);
  }
  chunks() {
    const LEN = this.LEN = 120, ST = 4, n = LEN / ST, count = 13; this.pool = [];
    // cross-sections: l, y. The parapet and the deck are one skin; the rails are steel; the middle barrier comes and goes
    const side = [[13.75, -.02], [13.8, .22], [13.98, .74], [14.36, .74], [14.5, .1], [14.62, -1.1], [14.2, -1.5], [9.2, -2.5], [0, -2.7]], par = [side, side.map(p => [-p[0], p[1]]).reverse()];
    const tube = (l, y, r) => Array.from({ length: 7 }, (_, i) => [l + Math.cos(i / 6 * 6.2832) * r, y + Math.sin(i / 6 * 6.2832) * r]);
    const rails = [1, -1].flatMap(d => [tube(d * 14.17, 1.22, .055), tube(d * 14.17, .97, .035)]).map(t => t.reverse()), mid = [[[-.33, 0], [-.28, .16], [-.13, .36], [-.1, .82], [.1, .82], [.13, .36], [.28, .16], [.33, 0]]].map(p => p.slice().reverse());
    const cols = [-13.8, -12.1, -9, -5, -1.3, 1.3, 5, 9, 12.1, 13.8];
    const mk = (sets, mat, cast) => { const nv = sets.reduce((a, s) => a + s.length * 2 - 2, 0) * (n + 1), g = new T.BufferGeometry(), idx = []; let o = 0; for (const s of sets) for (let e = 0; e < s.length - 1; e++) { for (let i = 0; i < n; i++) { const a = o + i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } o += (n + 1) * 2; } g.setIndex(idx); g.setAttribute('position', new T.BufferAttribute(new Float32Array(nv * 3), 3)); g.setAttribute('normal', new T.BufferAttribute(new Float32Array(nv * 3), 3)); g.setAttribute('uv', new T.BufferAttribute(new Float32Array(nv * 2), 2)); const m = new T.Mesh(g, mat); m.castShadow = cast; m.receiveShadow = true; m.frustumCulled = true; this.scene.add(m); return m; };
    this.fillSweep = (mesh, sets, s0, keep) => {
      const g = mesh.geometry, p = g.attributes.position.array, nn = g.attributes.normal.array, uv = g.attributes.uv.array; let o = 0;
      for (const set of sets) { let arc = 0; for (let e = 0; e < set.length - 1; e++) { const [l0, y0] = set[e], [l1, y1] = set[e + 1], d = Math.hypot(l1 - l0, y1 - y0), nl = -(y1 - y0) / d, ny = (l1 - l0) / d; for (let i = 0; i <= n; i++) { const s = s0 + i * ST, h = heading(s), on = !keep || keep(s); for (let k = 0; k < 2; k++) { place(s, on ? (k ? l1 : l0) : 0, on ? (k ? y1 : y0) : -1, P); p[o * 3] = P.x; p[o * 3 + 1] = P.y; p[o * 3 + 2] = P.z; nn[o * 3] = Math.cos(h) * nl; nn[o * 3 + 1] = ny; nn[o * 3 + 2] = Math.sin(h) * nl; uv[o * 2] = s / 3; uv[o * 2 + 1] = (arc + k * d) / 3; o++; } } arc += d; } }
      for (const a of ['position', 'normal', 'uv']) g.attributes[a].needsUpdate = true; g.computeBoundingSphere();
    };
    for (let c = 0; c < count; c++) {
      const g = new T.BufferGeometry(), nv = cols.length * (n + 1), idx = []; for (let i = 0; i < n; i++) for (let j = 0; j < cols.length - 1; j++) { const a = i * cols.length + j; idx.push(a, a + 1, a + cols.length, a + 1, a + cols.length + 1, a + cols.length); } g.setIndex(idx); for (const [k, z] of [['position', 3], ['normal', 3], ['ls', 2], ['fwd', 2]]) g.setAttribute(k, new T.BufferAttribute(new Float32Array(nv * z), z)); const road = new T.Mesh(g, this.road); road.receiveShadow = true; road.layers.set(1); this.scene.add(road);
      this.pool.push({ s0: null, road, conc: mk(par, this.concrete, true), rail: mk(rails, this.steel, false), mid: mk(mid, this.concrete, true) });
    }
    this.fill = (c, s0) => {
      c.s0 = s0; const a = c.road.geometry.attributes; let o = 0; for (let i = 0; i <= n; i++) { const s = s0 + i * ST, h = heading(s); for (const l of cols) { place(s, l, 0, P); a.position.setXYZ(o, P.x, P.y, P.z); a.normal.setXYZ(o, 0, 1, 0); a.ls.setXY(o, l, s); a.fwd.setXY(o, Math.sin(h), -Math.cos(h)); o++; } } for (const k in a) a[k].needsUpdate = true; c.road.geometry.computeBoundingSphere(); this.fillSweep(c.conc, par, s0); this.fillSweep(c.rail, rails, s0); this.fillSweep(c.mid, mid, s0, s => !isOpen(s));
    };
  }
  // copies of one thing, every so many metres, only around the rider
  every(geo, mat, gap, back, ahead, put, per = 1, o = {}) { const max = (Math.ceil((back + ahead) / gap) + 1) * per, m = new T.InstancedMesh(geo, mat, max); m.frustumCulled = false; m.castShadow = !!o.cast; m.receiveShadow = true; this.scene.add(m); this.windows.push({ m, only: o.only, gap, back, ahead, put, per, last: null }); return m; }
  furniture() {
    const cyl = (r0, r1, h, x, y, z, seg = 8) => new T.CylinderGeometry(r0, r1, h, seg).translate(x, y, z), join = list => { const p = [], n = [], u = [], ix = []; let o = 0; for (const g of list) { p.push(...g.attributes.position.array); n.push(...g.attributes.normal.array); u.push(...g.attributes.uv.array); for (const i of g.index.array) ix.push(i + o); o += g.attributes.position.count; } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(u, 2)); g.setIndex(ix); return g; };
    const two = (y, l) => (s, k, m) => at(s, k ? -l : l, y, k ? Math.PI : 0, m);
    this.every(cyl(.035, .045, .56, 0, .28, 0, 6), this.steel, 4, 20, 260, two(.72, 14.17), 2);
    // lamp: a tapered pole that bends over the road (towards -x of its own)
    const arm = new T.TubeGeometry(new T.CatmullRomCurve3([v3(0, 0, 0), v3(0, 5, 0), v3(-.05, 7.6, 0), v3(-.6, 9, 0), v3(-2.3, 9.5, 0)]), 22, .075, 8), head = new T.BoxGeometry(1.0, .1, .3).translate(-2.6, 9.48, 0), foot = cyl(.13, .17, .7, 0, .35, 0, 10);
    this.every(join([arm, head, foot]), this.steel, 40, 60, 1300, two(.74, 14.2), 2, { cast: true }); this.glass = new T.MeshBasicMaterial({ color: '#000' }); this.every(new T.BoxGeometry(.8, .03, .22).translate(-2.6, 9.42, 0), this.glass, 40, 60, 1300, two(.74, 14.2), 2);
    this.every(join([new T.BoxGeometry(3.2, 26, 2.6).translate(7.6, -15.5, 0), new T.BoxGeometry(3.2, 26, 2.6).translate(-7.6, -15.5, 0), new T.BoxGeometry(24, 1.6, 3.2).translate(0, -3.4, 0)]), this.concrete, 60, 60, 900, (s, k, m) => at(s, 0, 0, 0, m), 1, { only: 'ponte' }); this.every(join([new T.BoxGeometry(3, 11, 2.6).translate(7.6, -8.2, 0), new T.BoxGeometry(3, 11, 2.6).translate(-7.6, -8.2, 0), new T.BoxGeometry(24, 1.6, 3.2).translate(0, -3.4, 0)]), this.concrete, 60, 60, 700, (s, k, m) => at(s, 0, 0, 0, m), 1, { only: 'cidade' });
    // reflectors on the parapet
    this.studs = new T.MeshBasicMaterial({ color: '#331' }); this.every(new T.BoxGeometry(.03, .09, .13).translate(-.02, .5, 0), this.studs, 20, 10, 420, two(0, 13.86), 2);
    this.join = join; this.cyl = cyl;
  }
  // towers with stays
  bridge() {
    const join = this.join, beam = (a, b, w0, w1, d0, d1) => { const g = new T.BoxGeometry(1, 1, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const t = p.getY(i) + .5, w = w0 + (w1 - w0) * t, d = d0 + (d1 - d0) * t; p.setXYZ(i, a.x + (b.x - a.x) * t + p.getX(i) * w, a.y + (b.y - a.y) * t, a.z + p.getZ(i) * d); } g.computeVertexNormals(); const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * 2, u.getY(i) * 26); return g; };
    const tower = join([beam(v3(17.2, -14), v3(15.8, 34), 3.4, 2.7, 5, 4.2), beam(v3(-17.2, -14), v3(-15.8, 34), 3.4, 2.7, 5, 4.2), beam(v3(15.8, 33.5), v3(1.7, 98), 2.7, 2.2, 4.2, 3), beam(v3(-15.8, 33.5), v3(-1.7, 98), 2.7, 2.2, 4.2, 3), beam(v3(0, 97), v3(0, 109), 5.2, 1.6, 3, 1.6), new T.BoxGeometry(31, 2.4, 3.4).translate(0, 32.4, 0)]), rope = new T.CylinderGeometry(.085, .085, 1, 6);
    this.towers = []; for (let s = 620; s < TOTAL - 300; s += 1240) { const m = new T.Mesh(tower, this.concrete); m.applyMatrix4(at(s, 0, 0)); m.castShadow = true; this.root.add(m); const N = 13, c = new T.InstancedMesh(rope, this.paint, N * 4); let i = 0; for (const d of [1, -1]) for (const f of [1, -1]) for (let k = 0; k < N; k++) { place(s + f * (16 + k * 14.5), d * 14.35, .7, Q); const y = 52 + k * 3.7, x = 15.8 + (1.7 - 15.8) * (y - 33.5) / 64.5; place(s, d * x, y, P); const D = P.clone().sub(Q), L = D.length(); QT.setFromUnitVectors(UP, D.divideScalar(L)); M.compose(P.add(Q).multiplyScalar(.5), QT, v3(1, L, 1)); c.setMatrixAt(i++, M); } c.computeBoundingSphere(); this.root.add(c); this.towers.push(s); }
  }
  // road signs over our side
  signs(root) {
    const join = this.join, cyl = this.cyl, [to, note] = ROUTES[route].sign;
    const frame = join([cyl(.16, .2, 7.4, 14.2, 4, 0, 10), new T.BoxGeometry(15.4, .18, .18).translate(6.6, 7.5, 0), new T.BoxGeometry(15.4, .18, .18).translate(6.6, 6.3, 0), cyl(.16, .2, 7.4, -1.0 + .0, 4, 0, 10)]);
    for (let s = 260; s < TOTAL - 600; s += 1240) { if (inside(s, 30) > 0) continue; const m = new T.Mesh(frame, this.steel); m.applyMatrix4(at(s, 0, 0)); m.castShadow = true; root.add(m); const c = document.createElement('canvas'); c.width = 1024; c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#0f4a52'; x.fillRect(0, 0, 1024, 256); x.strokeStyle = '#efe6d2'; x.lineWidth = 8; x.strokeRect(14, 14, 996, 228); x.fillStyle = '#efe6d2'; x.font = '600 104px "Barlow Condensed",Arial Narrow,Arial'; x.textBaseline = 'middle'; x.fillText(to, 60, 92); x.textAlign = 'right'; x.fillText(((TOTAL - s) / 1000).toFixed(1).replace('.', ',') + ' km', 960, 92); x.textAlign = 'left'; x.font = '500 58px "Barlow Condensed",Arial Narrow,Arial'; x.fillText(note, 60, 188); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; const sm = lit(new T.MeshStandardMaterial({ map: t, roughness: .4, emissive: '#fff', emissiveMap: t, emissiveIntensity: .06 }), { key: 'sign' }), b = new T.Mesh(new T.BoxGeometry(8.4, 2.1, .1).translate(6.8, 6.9, .14), sm); b.applyMatrix4(at(s, 0, 0)); root.add(b); }
  }
  mirror() { this.rt = new T.WebGLRenderTarget(8, 8, { type: T.HalfFloatType, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, samples: 0 }); this.reflT.value = this.rt.texture; this.mc = new T.PerspectiveCamera(); this.mc.layers.set(0); this.g.cam.layers.enable(1); this.g.before = (r, cam) => this.reflect(r, cam); }
  reflect(r, cam) {
    const m = this.mc, W = Math.round(this.g.W * [.35, .5, .62][this.g.quality]), H = Math.round(this.g.H * [.35, .5, .62][this.g.quality]); if (this.rt.width !== W || this.rt.height !== H) this.rt.setSize(W, H);
    // the same eye under the road, looking up the same way
    P.setFromMatrixPosition(cam.matrixWorld); const f = v3(0, 0, -1).transformDirection(cam.matrixWorld), u = v3(0, 1, 0).transformDirection(cam.matrixWorld);
    // the road under the rider, as a plane that may lean uphill
    const S0 = (this.s || 0) + 5, hd = heading(S0), g = slope(S0), nl = 1 / Math.hypot(1, g), nn = nrm.set(-Math.sin(hd) * g * nl, nl, Math.cos(hd) * g * nl), o0 = place(S0, 0, 0, v3()), flip = q => q.addScaledVector(nn, -2 * q.dot(nn)); m.position.copy(flip(P.sub(o0)).add(o0)); m.up.copy(flip(u)).negate(); Q.copy(m.position).add(flip(f)); m.lookAt(Q); m.projectionMatrix.copy(cam.projectionMatrix); m.updateMatrixWorld(); m.matrixWorldInverse.copy(m.matrixWorld).invert();
    this.reflM.value.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(m.projectionMatrix).multiply(m.matrixWorldInverse);
    // cut everything under the road (oblique near plane)
    const pl = clip.set(nn, -nn.dot(o0)).applyMatrix4(m.matrixWorldInverse), c = clipV.set(pl.normal.x, pl.normal.y, pl.normal.z, pl.constant), e = m.projectionMatrix.elements; qv.set((Math.sign(c.x) + e[8]) / e[0], (Math.sign(c.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]); c.multiplyScalar(2 / c.dot(qv)); e[2] = c.x; e[6] = c.y; e[10] = c.z + 1; e[14] = c.w; m.projectionMatrixInverse.copy(m.projectionMatrix).invert();
    r.setRenderTarget(this.rt); r.autoClear = true; r.render(this.scene, m);
  }
  breakers() {
    const A = 44, B = 56, mat = new T.ShaderMaterial({ side: T.DoubleSide, uniforms: waterU(), vertexShader: 'attribute float foam;varying vec3 w,n;varying float fo;void main(){w=position;n=normal;fo=foam;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}', fragmentShader: `varying vec3 w,n;varying float fo;${WATER}void main(){vec3 N=normalize(n);if(N.y<0.)N=-N;gl_FragColor=water(w,N,fo*1.2,fo,.9);}` });
    this.br = Array.from({ length: 3 }, () => { const g = new T.BufferGeometry(), ix = []; for (const [k, z] of [['position', 3], ['normal', 3], ['foam', 1]]) g.setAttribute(k, new T.BufferAttribute(new Float32Array((A + 1) * (B + 1) * z), z)); for (let i = 0; i < A; i++) for (let j = 0; j < B; j++) { const a = i * (B + 1) + j; ix.push(a, a + 1, a + B + 1, a + 1, a + B + 2, a + B + 1); } g.setIndex(ix); const m = new T.Mesh(g, mat); m.frustumCulled = false; m.visible = false; m.layers.set(0); this.scene.add(m); return m; });
    this.wave = (m, w, time) => { const g = m.geometry, p = g.attributes.position, fo = g.attributes.foam; let o = 0; for (let i = 0; i <= A; i++) { const ds = (i / A - .5) * 46, win = Math.min(1, Math.max(0, (21 - Math.abs(ds)) / 6)), wob = Math.sin(ds * .7 + w.id) * .8 + Math.sin(ds * .31 + time * 2) * .7; for (let j = 0; j <= B; j++) { const lo = 32 - j / B * 48, l = lo * w.side, h = Sim.swell(w, (lo + wob) * w.side) * win * (1 + .12 * Math.sin(ds * 1.7 + lo + time * 6)), off = Math.max(0, lo - 15); place(w.s + ds, l - w.side * h * h * .16, h - .1 - off * .55 * (1 - win * .5) - (h < .05 ? .3 : 0), P); p.setXYZ(o, P.x, P.y, P.z); fo.setX(o, Math.min(1, h * .42 + (win < 1 ? .15 : 0))); o++; } } p.needsUpdate = fo.needsUpdate = true; g.computeVertexNormals(); };
  }
  step(s, waves, time, dt = 0, v = 40) {
    this.s = s; this.v = v; this.set.step(s, dt, time, !this.ready);
    const first = Math.floor((s - 90) / this.LEN) * this.LEN, have = new Set(this.pool.map(c => c.s0)); let budget = this.ready ? 1 : 99; for (let i = 0; i < this.pool.length && budget; i++) { const s0 = first + i * this.LEN; if (have.has(s0)) continue; const c = this.pool.find(c => c.s0 === null || c.s0 < first || c.s0 >= first + this.pool.length * this.LEN); if (c) { this.fill(c, s0); budget--; } } this.ready = true;
    for (const w of this.windows) { const i0 = Math.floor((s - w.back) / w.gap); if (i0 === w.last) continue; w.last = i0; let k = 0; const n = w.m.count / w.per; for (let i = 0; i < n; i++) for (let j = 0; j < w.per; j++) w.m.setMatrixAt(k++, w.put((i0 + i) * w.gap, j, M2)); w.m.instanceMatrix.needsUpdate = true; }
    const on = U.lampK.value / 110; this.glass.color.setRGB(9 * on + .02, 6 * on + .02, 3.2 * on + .02); this.studs.color.setRGB(.5 + on * 1.4, .22 + on * .5, .05);
    const i0 = Math.floor((s - 12) / 40); for (let i = 0; i < 8; i++) { const v = U.lampPos.value[i]; place((i0 + (i >> 1)) * 40, i & 1 ? -11.6 : 11.6, 9.1, P); v.set(P.x, P.y, P.z, 1); }
    for (let i = 0; i < 3; i++) { const w = waves[i], u = this.wv.value[i], m = this.br[i]; m.visible = !!w && w.t < 5.4; if (w) { u.set(w.s, w.side, 23 - 11.5 * (w.t - 1), w.t); if (m.visible) this.wave(m, w, time); } else u.set(-1e5, 1, 99, 99); }
  }
}
const nrm = new T.Vector3(), clip = new T.Plane(), clipV = new T.Vector4(), qv = new T.Vector4();
