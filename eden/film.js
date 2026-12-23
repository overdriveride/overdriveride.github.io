/* ---------- the camera. The garden is drawn into a deep picture that keeps light brighter than white, and then developed: contact shade in the corners,
   glow, rays and warm haze towards the sun, a film curve, a little colour. Also the sky with its clouds, and thick grass round the traveller.
   Computers only (phones and the light picture get the sky alone). When frames stay slow it steps down by itself: 2 all, 1 without shade and rays and
   with half the grass, 0 nothing. ?film=0..2 pins it. ---------- */
(() => {
const FM = window.FILM = {level: 0, err: null, tiles: 0}, KEY = 'eden-film', gl = renderer.getContext(), V2 = T.Vector2, V3 = T.Vector3;
const can = renderer.capabilities.isWebGL2 && !QUALITY.low && !QUALITY.touch && !!(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float')); let kept = null; try { kept = localStorage.getItem(KEY); } catch (e) {}
FM.level = !can ? 0 : Q.has('film') ? +Q.get('film') : kept !== null ? +kept : 2;
T.ShaderChunk.encodings_fragment = 'gl_FragColor.rgb=max(gl_FragColor.rgb,vec3(0.));\n' + T.ShaderChunk.encodings_fragment;      // colours can fall below nothing at the edge of a triangle; the deep picture would keep that
const NS = 'float hs(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*37.);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+1.),f.x),f.y);}';

/* ---- the sky: the same two colours as before (daynight.js), with the glow of the sun and slow clouds lit from its side ---- */
const sunDir = new V3(0, 1, 0), SK = {sd: {value: sunDir}, sc: {value: new T.Color(0, 0, 0)}, t: {value: 0}, cl: {value: 1}};
edenScene.traverse(o => { const m = o.material; if (!m || !m.uniforms || !m.uniforms.hi || !m.uniforms.lo || FM.sky) return; FM.sky = m; Object.assign(m.uniforms, SK); m.needsUpdate = true;
  m.fragmentShader = `uniform vec3 lo,hi,sd,sc;uniform float t,cl;varying vec3 p;${NS}
float fb(vec2 q){float a=.5,s=0.;for(int i=0;i<${QUALITY.low ? 3 : QUALITY.touch ? 4 : 6};i++){s+=a*ns(q);q=mat2(1.6,1.2,-1.2,1.6)*q+3.7;a*=.5;}return s;}
void main(){vec3 d=normalize(p),c=mix(lo,hi,smoothstep(-.02,.45,d.y));float s=max(dot(d,sd),0.);c+=sc*(pow(s,6.)*.16+pow(s,40.)*.22);
 if(d.y>.005){vec2 q=d.xz/(d.y+.2)*1.15+vec2(t*.005,t*.002);float w=fb(q*.7+9.);vec2 r=q+w*.7;float f=fb(r),g=smoothstep(.47,.74,f)*smoothstep(.01,.17,d.y);
  float l=fb(r+normalize(sd.xz+1e-4)*.16),lit=clamp(.55+(f-l)*3.2+s*.2,0.,1.);vec3 dark=mix(hi,lo,.55)*.84,day=lo*1.07+sc*(.13+.3*pow(s,5.));c=mix(c,mix(dark,day,lit),g*.88*cl);
  float ci=ns(vec2(q.x*1.1+q.y*.5,q.y*5.+ns(q*2.)*1.6))*ns(q*.8+20.);c=mix(c,lo*1.05,smoothstep(.34,.7,ci)*.3*cl*(1.-g)*smoothstep(.12,.4,d.y));}
 gl_FragColor=vec4(c,1.);}`; });

/* ---- developing ---- */
const quadCam = new T.Camera(), quadScene = new T.Scene(), quad = new T.Mesh(new T.PlaneGeometry(2, 2)); quad.frustumCulled = false; quadScene.add(quad);
const pass = (frag, uniforms) => new T.ShaderMaterial({uniforms, depthTest: false, depthWrite: false, toneMapped: false, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'varying vec2 v;' + frag});
const u = (o = {}) => { const r = {}; for (const k in o) r[k] = {value: o[k]}; return r; }, OK = 'vec3 okc(vec3 c){return vec3(c.r>0.?min(c.r,8.):0.,c.g>0.?min(c.g,8.):0.,c.b>0.?min(c.b,8.):0.);}', IGN = 'float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}';
let R = null, P = null, W = 0, H = 0; const size = new V2(), ip = new T.Matrix4(), clip = new T.Vector4();
const half = (w, h, o = {}) => new T.WebGLRenderTarget(Math.max(1, w | 0), Math.max(1, h | 0), Object.assign({type: T.HalfFloatType, format: T.RGBAFormat, minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: false, stencilBuffer: false}, o));
function build(w, h) {
  if (!P) { P = {
    ao: pass(`uniform sampler2D tD;uniform vec2 px;uniform mat4 ip;uniform float pj;${IGN}
vec3 vp(vec2 q){vec4 e=ip*vec4(vec3(q,texture2D(tD,q).x)*2.-1.,1.);return e.xyz/e.w;}
void main(){vec3 c=vp(v);float z=-c.z;if(z>95.){gl_FragColor=vec4(1.);return;}
 vec3 a=vp(v+vec2(px.x,0.))-c,b=c-vp(v-vec2(px.x,0.)),d=vp(v+vec2(0.,px.y))-c,e=c-vp(v-vec2(0.,px.y));vec3 n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(d.z)<abs(e.z)?d:e));
 float r=mix(.75,2.2,smoothstep(4.,40.,z)),rr=min(r*pj/z,.16),o=0.,j=ign(gl_FragCoord.xy)*6.2832;
 for(int i=0;i<14;i++){float f=(float(i)+.5)/14.,q=float(i)*2.4+j;vec3 s=vp(v+vec2(cos(q)*px.x/px.y,sin(q))*f*rr)-c;float l=dot(s,s);o+=max(0.,dot(s,n)-.015-z*.0022)/(l+.012*r)*max(0.,1.-l/(r*r))*r;}
 gl_FragColor=vec4(mix(clamp(1.-o*.155,0.,1.),1.,smoothstep(50.,95.,z)),z/100.,0.,1.);}`, u({tD: null, px: new V2(), ip, pj: 1})),
    soft: pass(`uniform sampler2D tA;uniform vec2 px;void main(){vec2 c=texture2D(tA,v).xy;float s=0.,w=0.;for(int i=0;i<4;i++)for(int j=0;j<4;j++){vec2 q=texture2D(tA,v+(vec2(float(i),float(j))-1.5)*px).xy;float k=max(.001,1.-abs(q.y-c.y)*140./(1.+c.y*30.));s+=q.x*k;w+=k;}gl_FragColor=vec4(s/w,c.y,0.,1.);}`, u({tA: null, px: new V2()})),
    bright: pass(`uniform sampler2D tC;uniform vec2 px;uniform float th;${OK}vec3 g(vec2 o){vec3 c=pow(okc(texture2D(tC,v+o*px).rgb),vec3(2.2));float l=dot(c,vec3(.3,.6,.1));return c*smoothstep(th,th*2.4,l)/(1.+l*.25);}void main(){gl_FragColor=vec4((g(vec2(-1.,-1.))+g(vec2(1.,-1.))+g(vec2(-1.,1.))+g(vec2(1.,1.)))*.25,1.);}`, u({tC: null, px: new V2(), th: 1})),
    down: pass(`uniform sampler2D tC;uniform vec2 px;void main(){gl_FragColor=(texture2D(tC,v+px*vec2(-1.,-1.))+texture2D(tC,v+px*vec2(1.,-1.))+texture2D(tC,v+px*vec2(-1.,1.))+texture2D(tC,v+px))*.25;}`, u({tC: null, px: new V2()})),
    up: pass(`uniform sampler2D tC,tB;uniform vec2 px;uniform float k;void main(){vec4 s=texture2D(tC,v)*4.;s+=(texture2D(tC,v+vec2(px.x,0.))+texture2D(tC,v-vec2(px.x,0.))+texture2D(tC,v+vec2(0.,px.y))+texture2D(tC,v-vec2(0.,px.y)))*2.;s+=texture2D(tC,v+px)+texture2D(tC,v-px)+texture2D(tC,v+px*vec2(1.,-1.))+texture2D(tC,v+px*vec2(-1.,1.));gl_FragColor=texture2D(tB,v)+s/16.*k;}`, u({tC: null, tB: null, px: new V2(), k: 1})),
    rays: pass(`uniform sampler2D tD;uniform vec2 su;uniform float as;${IGN}void main(){vec2 d=(su-v)*.9/30.;float s=0.,j=ign(gl_FragCoord.xy),w=1.;vec2 q=v+d*j;for(int i=0;i<30;i++){vec2 e=(q-su)*vec2(as,1.);s+=step(.99998,texture2D(tD,clamp(q,.001,.999)).x)*exp(-dot(e,e)*3.2)*w;w*=.965;q+=d;}gl_FragColor=vec4(vec3(s/19.),1.);}`, u({tD: null, su: new V2(), as: 1})),
    dev: pass(`uniform sampler2D tC,tD,tA,tB,tR;uniform mat4 ip,cw;uniform vec3 sd,sc;uniform float k,ex,full,out_,night,rk,t;${IGN}${OK}
vec3 film(vec3 x){return clamp(x*(2.51*x+.03)/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec3 c=okc(texture2D(tC,v).rgb),src=c;float z=texture2D(tD,v).x;vec4 e=ip*vec4(vec3(v,z)*2.-1.,1.);vec3 p=e.xyz/e.w,d=normalize((cw*vec4(p,0.)).xyz);float far=length(p);bool sky=z>.99998;
 c=pow(c,vec3(2.2));
 if(full>.5&&!sky){float a=texture2D(tA,v).x;c*=mix(vec3(1.),vec3(a)+(1.-a)*a*vec3(.34,.22,.16),.92);}
 float s=max(dot(d,sd),0.);if(out_>.5&&!sky)c=mix(c,sc*.95,(1.-exp(-max(far-6.,0.)*.0075))*(pow(s,5.)*.34+.015));
 c+=texture2D(tB,v).rgb*mix(.10,.2,night);if(full>.5)c+=sc*texture2D(tR,v).rgb*rk;
 c=pow(film(c*ex),vec3(1./2.2));float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.2);c+=mix(vec3(-.006,.004,.016),vec3(.016,.006,-.014),smoothstep(.15,.8,l))*(1.-night*.6);
 vec2 q=v-.5;c*=1.-dot(q,q)*.34;c+=(ign(gl_FragCoord.xy+fract(t)*61.)-.5)/200.;gl_FragColor=vec4(mix(src,c,k),1.);}`, u({tC: null, tD: null, tA: null, tB: null, tR: null, ip, cw: null, sd: sunDir, sc: SK.sc.value, k: 1, ex: 0.8, full: 1, out_: 1, night: 0, rk: 0, t: 0}))}; }
  if (R) for (const k in R) Array.isArray(R[k]) ? R[k].forEach(q => q.dispose()) : R[k].dispose(); W = w; H = h;
  const main = new T.WebGLMultisampleRenderTarget(w, h, {type: T.HalfFloatType, format: T.RGBAFormat, minFilter: T.LinearFilter, magFilter: T.LinearFilter, stencilBuffer: false}); main.samples = 4; main.texture.encoding = renderer.outputEncoding; main.depthTexture = new T.DepthTexture(w, h, T.UnsignedIntType);
  R = {main, ao: half(w / 2, h / 2), ao2: half(w / 2, h / 2), rays: half(w / 4, h / 4), d: [4, 8, 16, 32, 64].map(q => half(w / q, h / q)), b: [4, 8, 16, 32].map(q => half(w / q, h / q))};
}
const inner = renderer.render.bind(renderer), go = (m, to, set) => { for (const k in set) m.uniforms[k].value = set[k]; quad.material = m; renderer.setRenderTarget(to); inner(quadScene, quadCam); }, px = (t, s = 1) => new V2(s / t.width, s / t.height);
let busy = false;
/* the ground takes the colour of the grass that stands on it; the old tufts are lit like the ground, not like boards */
const turfs = []; let looked = false; const plainGround = new T.Color(1, 1, 1), green = new T.Color(0.8, 0.95, 0.66);
function look() { looked = true; for (const o of orchards) for (const b of o.batches) if (!leaves.includes(b.material)) leaves.push(b.material); edenScene.traverse(o => { const m = o.material; if (!m || Array.isArray(m)) return; const g = o.geometry; if (g && g.parameters && g.parameters.width === 320 && !turfs.includes(m)) turfs.push(m);
  if (m.map && m.map === SHARED.blade && m.type === 'MeshLambertMaterial' && !Object.prototype.hasOwnProperty.call(m, 'onBeforeCompile')) { m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <beginnormal_vertex>', 'vec3 objectNormal=vec3(0.,1.,0.);'); s.fragmentShader = s.fragmentShader.split('( gl_FrontFacing ) ? vLightFront : vLightBack').join('vLightFront').split('( gl_FrontFacing ) ? vIndirectFront : vIndirectBack').join('vIndirectFront'); }; m.needsUpdate = true; } }); }
const leaves = [], sunlit = new T.Color(1.9, 2.05, 1.5); const tint = k => { for (const m of leaves) m.color.copy(plainGround).lerp(sunlit, k); for (const m of turfs) m.color.copy(plainGround).lerp(green, k); };
renderer.render = (s, c) => {
  if (busy || c !== camera || renderer.getRenderTarget()) return inner(s, c); before();
  const trip = window.LUCID ? LUCID.k || 0 : 0, k = Math.max(0, 1 - trip * 12); if (!FM.level || QUALITY.low || FM.err || HELL.in || k <= 0) return inner(s, c);
  busy = true; const hemiK = hemi.intensity, sunK = sun.intensity;
  try {
    renderer.getDrawingBufferSize(size); if (W !== size.x || H !== size.y) build(size.x, size.y);
    const outside = s === edenScene, full = FM.level > 1, night = window.DAYNIGHT ? DAYNIGHT.night : 0, dark = window.DAYNIGHT ? DAYNIGHT.dark : 0; if (outside) { hemi.intensity = hemiK * (1 + 0.12 * k); sun.intensity = sunK * (1 + 0.4 * k); tint(k); }
    renderer.setRenderTarget(R.main); inner(s, c); hemi.intensity = hemiK; sun.intensity = sunK; tint(0); const tC = R.main.texture, tD = R.main.depthTexture; ip.copy(camera.projectionMatrixInverse);
    let rk = 0; if (full) {
      go(P.ao, R.ao, {tD, px: px(R.main), pj: camera.projectionMatrix.elements[5] * 0.5}); go(P.soft, R.ao2, {tA: R.ao.texture, px: px(R.ao)});
      if (outside) { clip.set(sunDir.x, sunDir.y, sunDir.z, 0).applyMatrix4(camera.matrixWorldInverse); const f = -clip.z; if (f > 0.05) { clip.applyMatrix4(camera.projectionMatrix); const x = clip.x / clip.w * 0.5 + 0.5, y = clip.y / clip.w * 0.5 + 0.5, off = Math.max(Math.abs(x - 0.5), Math.abs(y - 0.5)); rk = smooth(1.7, 0.7, off) * smooth(0.05, 0.3, f) * (1 - night * 0.7) * 0.5; if (rk > 0.01) go(P.rays, R.rays, {tD, su: new V2(x, y), as: W / H}); } } }
    go(P.bright, R.d[0], {tC, px: px(R.main), th: 0.95 - 0.7 * dark}); for (let i = 1; i < 5; i++) go(P.down, R.d[i], {tC: R.d[i - 1].texture, px: px(R.d[i - 1])}); let from = R.d[4]; for (let i = 3; i >= 0; i--) { go(P.up, R.b[i], {tC: from.texture, tB: R.d[i].texture, px: px(from), k: 1}); from = R.b[i]; }
    go(P.dev, null, {tC, tD, tA: R.ao2.texture, tB: R.b[0].texture, tR: R.rays.texture, cw: camera.matrixWorld, k, full: full ? 1 : 0, out_: outside && !(window.WATER && WATER.under) ? 1 : 0, night, rk, ex: 0.7 + 0.32 * night, t: performance.now() / 1000});
  } catch (e) { FM.err = e.stack || String(e); hemi.intensity = hemiK; sun.intensity = sunK; console.warn('film', e); renderer.setRenderTarget(null); inner(s, c); }
  renderer.setRenderTarget(null); busy = false;
};

/* ---- grass: six-metre tiles of real blades, laid where the traveller goes and taken up behind ---- */
const TILE = 6, REACH = 5, N = 2 * REACH, slots = [], GU = {t: {value: 0}, me: {value: new V3()}, far: {value: 27}, cam: {value: camera.position}}; let blades = null, GM = null, order = [];
function clump() { const p = [], h = [], ix = [], ww = [], few = []; let sd = 7; const r = () => (sd = sd * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 7; i++) { const a = i * 2.4 + r(), d = 0.03 + 0.17 * Math.sqrt(r()), ox = Math.cos(a) * d, oz = Math.sin(a) * d, f = r() * 6.28, l = 0.55 + r() * 0.5, b = l * (0.25 + r() * 0.5), w = 0.011 + r() * 0.007, q = p.length / 3, cx = Math.cos(f), cz = Math.sin(f); for (const [y, s] of [[0, 1], [0, -1], [0.55, 0.8], [0.55, -0.8], [1, 0]]) { const o = b * y * y; p.push(ox + cx * o - cz * w * s, l * y * (1 - 0.15 * y), oz + cz * o + cx * w * s); h.push(y); ww.push(-cz * w * s, cx * w * s); } if (i % 2 === 0) few.push(q, q + 1, q + 4); ix.push(q, q + 1, q + 2, q + 1, q + 3, q + 2, q + 2, q + 3, q + 4); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('hh', new T.Float32BufferAttribute(h, 1)); g.setAttribute('ww', new T.Float32BufferAttribute(ww, 2)); g.setIndex(ix.concat(few)); g.userData = {all: ix.length, few: few.length}; return g; }
function sow() {
  blades = clump(); GM = new T.MeshLambertMaterial({side: T.DoubleSide}); GM.onBeforeCompile = s => { s.uniforms.gt = GU.t; s.uniforms.gm = GU.me; s.uniforms.gf = GU.far; s.uniforms.gc = GU.cam;
    s.vertexShader = 'attribute float hh;attribute vec2 ww;attribute vec4 iP,iC;uniform float gt,gf;uniform vec3 gm,gc;varying vec3 vG;\n' + s.vertexShader.replace('#include <beginnormal_vertex>', 'vec3 objectNormal=normalize(vec3(position.x*.5,1.,position.z*.5));').replace('#include <begin_vertex>', `float cs=cos(iP.w),sn=sin(iP.w),dd=distance(iP.xz,gc.xz),k=iC.w*(1.-smoothstep(gf*.62,gf,dd));vec2 pw=position.xz+ww*smoothstep(8.,24.,dd)*2.2;vec3 transformed=vec3(pw.x*cs-pw.y*sn,position.y,pw.x*sn+pw.y*cs)*vec3(1.,k,1.)*vec3(1.,.42,1.);
float gu=sin(iP.x*.23+iP.z*.17-gt*1.5)*.5+.5,wv=(sin(gt*2.3+iP.x*1.7+iP.z*1.1)*.018+gu*gu*.085)*hh*hh*k;transformed.xz+=vec2(.86,.5)*wv;vec2 aw=iP.xz-gm.xz;float nr=(1.-smoothstep(.1,.75,length(aw)))*step(abs(iP.y-gm.y),1.);transformed.xz+=normalize(aw+1e-3)*nr*hh*.2;transformed.y*=1.-nr*.65;transformed+=iP.xyz;vG=iC.rgb*vec3(.66,.86,.46)*mix(.42,1.12,hh)*(1.+gu*gu*hh*.16);`);
    s.fragmentShader = 'varying vec3 vG;\n' + s.fragmentShader.replace('#include <color_fragment>', 'diffuseColor.rgb*=vG;').split('( gl_FrontFacing ) ? vLightFront : vLightBack').join('vLightFront').split('( gl_FrontFacing ) ? vIndirectFront : vIndirectBack').join('vIndirectFront'); };
  for (let i = 0; i < N * N; i++) slots.push(null); for (let j = -REACH; j < REACH; j++) for (let i = -REACH; i < REACH; i++) order.push([i, j, Math.hypot(i + 0.5, j + 0.5)]); order.sort((a, b) => a[2] - b[2]); order = order.filter(o => o[2] < REACH + 0.2);
}
const cA = new T.Color(), LT = new T.Color('#a2ad48'), MD = new T.Color('#82993b'), DP = new T.Color('#557229'), streams = () => window.STREAMS || [];
const grows = (x, z) => x > -57 && x < 60 && z > -58 && z < 57 && onLand(x, z, 1.13) && !inGarden(x, z, -0.4) && massifH(x, z) < 0.5 && DESERT.u(x, z) > 1.12 && height(x, z) > WATER_Y + 0.22 && !(FM.bare && FM.bare(x, z)), roof = (x, z) => { const m = window.WALLS && WALLS.ready && WALLS.map; if (!m) return false; const c = Math.floor((x - m.X0) / m.C) + Math.floor((z - m.Z0) / m.C) * m.NX; return m.bits[c] > 0; };
function lay(tx, tz) {
  const M = FM.level > 1 ? 620 : 300, P4 = new Float32Array(M * 4), C4 = new Float32Array(M * 4), x0 = tx * TILE, z0 = tz * TILE, hs = []; let n = 0, lo = 1e9, hi = -1e9, sd = Math.abs(tx * 73856093 ^ tz * 19349663) % 2147483646 + 1; const r = () => (sd = sd * 16807 % 2147483647) / 2147483647; for (let j = 0; j <= TILE; j++) for (let i = 0; i <= TILE; i++) hs.push(height(x0 + i, z0 + j));
  for (let i = 0; i < M; i++) { const a = r() * TILE, b = r() * TILE, x = x0 + a, z = z0 + b, th = fbm(x * 0.21 + 3, z * 0.21 + 1), bare = noise(x * 0.33 + 50, z * 0.33), s = r(), t = r(); if (s > 0.35 + th * 1.1 - smooth(0.3, 0.12, bare) * 0.6 || !grows(x, z) || roof(x, z)) continue;
    const u0 = Math.min(TILE - 1, Math.floor(a)), v0 = Math.min(TILE - 1, Math.floor(b)), f = a - u0, g = b - v0, q = u0 + v0 * (TILE + 1), h00 = hs[q], h10 = hs[q + 1], h01 = hs[q + TILE + 1], h11 = hs[q + TILE + 2], y = f + g < 1 ? h00 + (h10 - h00) * f + (h01 - h00) * g : h11 + (h01 - h11) * (1 - f) + (h10 - h11) * (1 - g); lo = Math.min(lo, y); hi = Math.max(hi, y);
    const m = fbm(x * 0.05, z * 0.05); cA.copy(LT).lerp(MD, smooth(0.35, 0.6, m)).lerp(DP, smooth(0.55, 0.8, m) * 0.8).lerp(DP, smooth(10, 35, z) * 0.35).multiplyScalar((0.92 + 0.16 * th) * (0.74 + t * 0.26)); if (t > 0.93) cA.lerp(cA.clone().setRGB(0.62, 0.52, 0.25), 0.5);
    P4.set([x, y - 0.01, z, r() * 6.28], n * 4); C4.set([cA.r, cA.g, cA.b, 0.45 + th * 0.85 + r() * 0.35], n * 4); n++; }
  const G = new T.InstancedBufferGeometry(); G.index = blades.index; G.setAttribute('position', blades.attributes.position); G.setAttribute('hh', blades.attributes.hh); G.setAttribute('ww', blades.attributes.ww); G.setAttribute('iP', new T.InstancedBufferAttribute(P4, 4)); G.setAttribute('iC', new T.InstancedBufferAttribute(C4, 4)); G.instanceCount = n; G.boundingSphere = new T.Sphere(new V3(x0 + TILE / 2, n ? (lo + hi) / 2 : 0, z0 + TILE / 2), TILE * 0.75 + (n ? (hi - lo) / 2 : 0)); return n ? G : null;
}
const mod = (a, n) => ((a % n) + n) % n;
function mow() {
  const cx = Math.round(camera.position.x / TILE), cz = Math.round(camera.position.z / TILE), t0 = performance.now(); let made = 0;
  for (const [i, j] of order) { const tx = cx + i, tz = cz + j, k = mod(tx, N) + mod(tz, N) * N, q = slots[k]; if (q && q.x === tx && q.z === tz) continue; if (made && performance.now() - t0 > 3) break; made++; if (q && q.o) { edenScene.remove(q.o); q.o.geometry.dispose(); }
    const g = lay(tx, tz); let o = null; if (g) { o = new T.Mesh(g, GM); o.receiveShadow = true; o.userData.ghost = true; o.userData.keep = true; o.matrixAutoUpdate = false; edenScene.add(o); } slots[k] = {x: tx, z: tz, o}; FM.tiles = slots.filter(s => s && s.o).length; }
  for (const q of slots) if (q && q.o) { const d = Math.hypot((q.x + 0.5) * TILE - camera.position.x, (q.z + 0.5) * TILE - camera.position.z), b = blades.userData; if (d < (FM.level > 1 ? 11 : 7)) q.o.geometry.setDrawRange(0, b.all); else q.o.geometry.setDrawRange(b.all, b.few); }
}
FM.relay = () => { slots.forEach((q, k) => { if (q && q.o) { edenScene.remove(q.o); q.o.geometry.dispose(); } slots[k] = null; }); };

/* ---- before each picture ---- */
let walls = false, last = 0;
function before() {
  const now = performance.now() / 1000; GU.t.value = SK.t.value = now; sunDir.copy(sun.position).sub(sun.target.position).normalize(); SK.sc.value.copy(sun.color).multiplyScalar(sun.intensity * 0.95); SK.cl.value = 1 - 0.45 * (window.DAYNIGHT ? DAYNIGHT.night : 0);
  if (!looked && worldReady && SHARED.blade) look();
  if (FM.level && !QUALITY.low && worldReady && !cover && scene === edenScene && !HELL.in) { if (!blades) sow(); if (!walls && window.WALLS && WALLS.done) { walls = true; FM.relay(); } GU.me.value.set(me.x, height(me.x, me.z), me.z); GU.far.value = FM.level > 1 ? 28 : 22; mow(); } else if (blades && (QUALITY.low || !FM.level) && FM.tiles) { FM.relay(); FM.tiles = 0; }
}

/* ---- too slow for this computer? one step less of it, before anything else is given up ---- */
FM.set = l => { FM.level = l; try { localStorage.setItem(KEY, l); } catch (e) {} if (blades) FM.relay(); if (window.PERF && PERF.fresh) PERF.fresh(); };
let slow = 0; FM.wrap = () => { const was = QUALITY.watch; if (!was || was.film) return; let calm = 0, since = 0; QUALITY.watch = (ms, frames, lowest) => { if (!calm) { if (window.WALLS && (WALLS.done || WALLS.err) && window.DESERTS && (DESERTS.ready || DESERTS.err)) { calm = performance.now() + 5000; if (window.PERF && PERF.again) PERF.again(); } else if (performance.now() - (since ||= performance.now()) > 60000) calm = 1; else return; }      /* while the garden is still being laid out every computer is slow: that says nothing about it */
  if (performance.now() < calm) { slow = 0; return; } if (FM.level && !Q.has('film') && !document.hidden && worldReady && !cover) { slow = FM.level > 1 && lowest && ms > 46 ? slow + 1 : 0; if (slow >= 2) { slow = 0; FM.set(1); return; } if (FM.level > 1 || ms < 50 || !lowest) return; } was(ms, frames, lowest); }; QUALITY.watch.film = true; };
FM.wrap();
/* what is far away gets the plainer shapes and what is matt the plainer materials that phones already use: the time they save pays for all of this */
{ const was = QUALITY.set, mid = () => { QUALITY.mid = FM.level > 0 && !QUALITY.low && !QUALITY.touch; if (QUALITY.mid) Object.assign(QUALITY, {detail: 1.8, small: 0.005, far: 0.75}); }; QUALITY.set = low => { was(low); mid(); }; mid(); }
})();
