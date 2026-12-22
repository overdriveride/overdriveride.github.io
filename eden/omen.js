/* ---------- omens: what the dark does to the garden (the dark plan, the parts that were missing).
   Sky: clouds curl into spirals like incense, the birds of the rock climb a spiral into the dark, and behind the mountains a storm grows
   with every fruit you eat. Fountain: luminous water runs down it into a lake gone black as a mirror. Plants: thorny vines pulse like neon,
   ferns curl into spirals, flowers open an eye and follow you. The cat has as many eyes as you have time to count. At the height of the
   fever the edges of things split into colours. No models: all of it is drawn here. Follows DAYNIGHT (night, dark, psy) and GAME.sin.
   Tests: ?tod=0.83 for midnight, ?sin=0..8. ---------- */
(() => {
const OM = window.OMEN = {fringe: false};
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), R = (a, b) => a + Math.random() * (b - a), TAU = Math.PI * 2, phone = () => !!window.MOBILE;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const NOISE = `float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+vec2(1.,1.)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+vec2(17.,9.);a*=.5;}return s;}`;
const FLAT = 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
let ready = false, spirals = [], storm = null, helix = [], helixTick = null, streams = null, mirror = null, lake = [], vines = null, ferns = null, flowers = null, cat = null, fringe = null;

/* ---------- the sky ---------- */
function makeSky() {
  for (const [x, y, z, w, dir] of [[-150, 175, -270, 190, 1], [120, 215, -250, 230, -1], [260, 130, -130, 170, 1], [-270, 150, -60, 200, -1], [30, 260, 210, 240, 1]]) {
    const m = new T.ShaderMaterial({transparent: true, depthWrite: false, fog: false, side: T.DoubleSide, uniforms: {t: {value: 0}, k: {value: 0}, dir: {value: dir}, seed: {value: R(0, 50)}, a: {value: new T.Color('#c9b8e8')}, b: {value: new T.Color('#e8a86a')}},
      vertexShader: FLAT, fragmentShader: NOISE + `uniform float t,k,dir,seed;uniform vec3 a,b;varying vec2 u;void main(){vec2 p=(u-.5)*2.;float n=fbm(p*2.4+seed+t*.012);p+=(n-.5)*.22;float r=length(p),q=atan(p.y,p.x)*dir;
        float s=.5+.5*sin(q*2.+log(r+.03)*6.5+t*.10+n*2.2);float thin=.5+.5*sin(q*4.+log(r+.03)*13.+t*.10+n*5.);
        float d=(smoothstep(.25,.95,s)*.8+smoothstep(.6,1.,thin)*.3)*smoothstep(1.,.35,r)*smoothstep(.0,.1,r)*(.35+n*1.1);
        vec3 c=mix(a,b,smoothstep(.7,.1,r));gl_FragColor=vec4(c,clamp(d,0.,1.)*k);}`});
    const o = new T.Mesh(new T.PlaneGeometry(w, w * 0.72), m); o.renderOrder = -1; o.frustumCulled = false; o.visible = false; edenScene.add(o); spirals.push({o, m, at: V(x, y, z)});
  }
  storm = {flash: 0, next: 6, grow: 0, at: V(-70, 150, -330), m: new T.ShaderMaterial({transparent: true, depthWrite: false, fog: false, uniforms: {t: {value: 0}, g: {value: 0}, f: {value: 0}, fx: {value: 0.5}, lit: {value: new T.Color('#8a90a8')}},
    vertexShader: FLAT, fragmentShader: NOISE + `uniform float t,g,f,fx;uniform vec3 lit;varying vec2 u;void main(){vec2 p=u*vec2(5.,3.2);float n=fbm(p+vec2(t*.02,0.)+fbm(p*1.7-t*.015)*.9);vec2 q=(u-vec2(.5,.38))*vec2(2.1,2.5);
      float e=1.-length(q)/(.3+.95*g);float a=smoothstep(0.,.42,e+(n-.5)*.95)*smoothstep(0.,.08,g)*smoothstep(0.,.12,u.y);float top=smoothstep(.35,.9,n+(u.y-.4)*.7);
      vec3 c=mix(vec3(.045,.04,.085),lit*.62,top*.75);float bolt=exp(-pow((u.x-fx)*6.,2.)-pow((u.y-.35)*4.,2.));c+=vec3(.75,.7,1.)*f*bolt*(.4+n*1.3);gl_FragColor=vec4(c,a*.95);}`})};
  storm.o = new T.Mesh(new T.PlaneGeometry(560, 300), storm.m); storm.o.renderOrder = -1; storm.o.frustumCulled = false; storm.o.visible = false; edenScene.add(storm.o);
  // the birds of the rock: up a widening spiral into the dark, and down again through its heart
  const c = V(-32, height(-32, -78) + 26, -78), pts = []; for (let i = 0; i <= 44; i++) { const k = i / 44, a = k * TAU * 5, r = 6 + k * k * 34; pts.push(V(c.x + Math.cos(a) * r, c.y + k * 78, c.z + Math.sin(a) * r)); }
  for (const [r, y] of [[26, 84], [10, 78], [3, 50], [2, 20], [4, 4]]) pts.push(V(c.x + r * 0.6, c.y + y, c.z - r * 0.5));
  const before = edenScene.children.length; helixTick = makeFlock({N: phone() ? 110 : 260, color: '#0d0b14', speed: 0.0065, size: 1.5, spread: 2.6, flapRate: 7, points: pts}); helix = edenScene.children.slice(before); helix.forEach(o => { o.visible = false; });
}
function skyTick(dt, t, dark, sin) {
  if (!helixTick) return;
  const k = smooth(0.22, 0.75, dark), cam = camera.position;
  for (const s of spirals) { s.o.visible = k > 0.01; if (!s.o.visible) continue; s.o.position.copy(cam).add(s.at); s.o.lookAt(cam); s.m.uniforms.t.value = t; s.m.uniforms.k.value = k * 0.55;
    s.m.uniforms.a.value.set('#7d86b8').lerp(TMP.set('#ff7ae0'), DAYNIGHT.psy * 0.8); s.m.uniforms.b.value.set('#d9a066').lerp(TMP.set('#6affd8'), DAYNIGHT.psy * 0.8); }
  storm.grow += (sin / 8 - storm.grow) * Math.min(1, dt * 0.5); storm.o.visible = storm.grow > 0.01;
  if (storm.o.visible) {
    const u = storm.m.uniforms; storm.o.position.copy(cam).add(storm.at); storm.o.lookAt(cam); u.t.value = t; u.g.value = storm.grow; u.lit.value.copy(edenScene.fog.color);
    storm.next -= dt; storm.flash = Math.max(0, storm.flash - dt * 2.6);
    if (storm.next < 0 && storm.grow > 0.3) { storm.next = R(5, 16) / (0.5 + storm.grow); storm.flash = 1; storm.again = 0.16; u.fx.value = R(0.25, 0.75); if (audio()) { const a = AC.currentTime + R(1.2, 2.6), d = out(0.5 * storm.grow); hiss(a, 2.8, 85, 0.6, 0.8, d); hiss(a + 0.3, 3.4, 48, 0.7, 0.7, d); } }
    if (storm.again > 0 && (storm.again -= dt) <= 0) storm.flash = 0.8; u.f.value = storm.flash;
  }
  const h = smooth(0.4, 0.7, dark); for (const o of helix) o.visible = h > 0.02; if (h > 0.02) helixTick(t);
}
const TMP = new T.Color();

/* ---------- the fountain: luminous water, and the lake that mirrors it ---------- */
const MIR_V = 'uniform float t,wy;varying vec3 wp;varying vec2 vu;', MIR_P = 'uniform vec2 lc;uniform float lr,wy;uniform mat4 pv;varying vec3 wp;varying vec2 vu;';
const FLIP = 'w.y=2.*wy-w.y;float dp=wy-w.y;w.x+=sin(w.y*2.6+t*1.5)*.035*min(dp,4.);w.z+=cos(w.y*2.1-t*1.2)*.03*min(dp,4.);';
const ONWATER = `float s=(wy-cameraPosition.y)/(wp.y-cameraPosition.y);if(s<=0.||s>=1.)discard;vec3 Q=mix(cameraPosition,wp,s);float ld=length(Q.xz-lc);if(ld>lr)discard;
  vec4 qc=pv*vec4(Q,1.);gl_FragDepthEXT=qc.z/qc.w*.5+.5-.00002;float edge=smoothstep(lr,lr*.82,ld);`;
function makeFountain() {
  const g = ((window.KIND || {}).fountain || [])[0]; if (!g) return; g.updateMatrixWorld(true);
  const P = PONDS[0], cx = 0, cz = -23.4, dy = 0.16, bins = 40, prof = Array.from({length: bins}, () => new Map()), p = V(); let mesh = null, top = 0;
  g.traverse(o => { if (!o.isMesh) return; mesh = mesh || o; const a = o.geometry.attributes.position; for (let i = 0; i < a.count; i++) { p.set(comp(a, i, 0), comp(a, i, 1), comp(a, i, 2)).applyMatrix4(o.matrixWorld); if (p.y < WATER_Y) continue; top = Math.max(top, p.y);
    const b = Math.floor((Math.atan2(p.x - cx, p.z - cz) / TAU + 1) % 1 * bins), y = Math.round(p.y / dy), r = Math.hypot(p.x - cx, p.z - cz); if (r > (prof[b].get(y) || 0)) prof[b].set(y, r); } });
  const pos = [], uv = [], idx = [], ends = [];
  for (let b = 0; b < bins; b++) {
    const a = (b + 0.5) / bins * TAU, front = Math.min(a, TAU - a); if (front < 0.42 || Math.random() < 0.3) continue;    // the owl's window stays dry
    let r = 0, len = R(0, 9), first = true; const from = WATER_Y + (top - WATER_Y) * R(0.3, 0.97), w = R(0.05, 0.13), ph = Math.random();
    for (let y = Math.round(from / dy); y * dy > WATER_Y - dy; y--) { const q = Math.max(prof[b].get(y) || 0, r); if (!q) continue; if (first) { r = q; first = false; } r += (q - r) * 0.75; const Y = Math.max(y * dy, WATER_Y), rr = r + 0.05, n = pos.length / 3, wob = Math.sin(y * 0.35 + ph * 9) * 0.02;
      const sx = Math.sin(a + wob), sz = Math.cos(a + wob), tx = sz * w, tz = -sx * w; pos.push(cx + sx * rr - tx, Y, cz + sz * rr - tz, cx + sx * rr + tx, Y, cz + sz * rr + tz); uv.push(0, len, 1, len); len += dy;
      if (Y > WATER_Y) idx.push(n, n + 1, n + 2, n + 1, n + 3, n + 2); else break; }
    if (!first) ends.push([cx + Math.sin(a) * (r + 0.05), cz + Math.cos(a) * (r + 0.05), ph]);
  }
  const max = pos.length / 3; const I = idx.filter((_, i) => Math.max(...idx.slice(i - i % 3, i - i % 3 + 3)) < max);
  const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); geo.setIndex(I);
  const U = {t: {value: 0}, k: {value: 0}, wy: {value: WATER_Y}, lc: {value: new T.Vector2(P.x, P.z)}, lr: {value: P.r * 1.04}, pv: {value: new T.Matrix4()}, mk: {value: 0}, map: {value: null}};
  const body = `float f=vn(vec2(vu.x*3.,vu.y*2.2+t*3.4))*.6+vn(vec2(vu.x*7.+4.,vu.y*6.+t*6.))*.5;float e=smoothstep(0.,.35,vu.x)*smoothstep(1.,.65,vu.x);vec3 c=mix(vec3(.25,.85,1.),vec3(1.,.5,.9),.5+.5*sin(vu.y*.5-t*.7));c=mix(c,vec3(1.),smoothstep(.75,1.,f)*.6);`;
  const mat = m => new T.ShaderMaterial(Object.assign({uniforms: U, transparent: true, depthWrite: false, fog: false, side: T.DoubleSide, blending: T.AdditiveBlending}, m));
  const run = new T.Mesh(geo, mat({vertexShader: MIR_V + 'void main(){vu=uv;vec4 w=modelMatrix*vec4(position,1.);wp=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}', fragmentShader: NOISE + 'uniform float t,k;varying vec3 wp;varying vec2 vu;void main(){' + body + 'gl_FragColor=vec4(c*e*f*k,1.);}'}));
  const ref = new T.Mesh(geo, mat({extensions: {fragDepth: true}, vertexShader: MIR_V + 'void main(){vu=uv;vec4 w=modelMatrix*vec4(position,1.);' + FLIP + 'wp=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}', fragmentShader: NOISE + 'uniform float t,k,mk;' + MIR_P + 'void main(){' + ONWATER + body + 'gl_FragColor=vec4(c*e*f*mk*edge*.8,1.);}'}));
  const img = new T.Mesh(mesh.geometry, new T.ShaderMaterial({uniforms: U, transparent: true, depthWrite: false, side: T.DoubleSide, extensions: {fragDepth: true}, vertexShader: MIR_V + 'void main(){vu=uv;vec4 w=modelMatrix*vec4(position,1.);' + FLIP + 'wp=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader: 'uniform float mk;uniform sampler2D map;' + MIR_P + 'void main(){' + ONWATER + 'vec3 c=texture2D(map,vu).rgb;c=mix(c*vec3(.34,.3,.46),vec3(.02,.02,.05),smoothstep(3.,20.,wy-wp.y));gl_FragColor=vec4(c,mk*edge*.72);}'}));
  mesh.updateWorldMatrix(true, false); img.matrixAutoUpdate = false; img.matrix.copy(mesh.matrixWorld);
  img.renderOrder = 2; ref.renderOrder = 3; run.renderOrder = 4; for (const o of [run, ref, img]) { o.frustumCulled = false; o.visible = false; edenScene.add(o); }
  // rings of light where the water lands
  const rg = new T.InstancedMesh(new T.RingGeometry(0.8, 1, 24), new T.MeshBasicMaterial({color: '#8fe8ff', transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending, fog: false}), ends.length); rg.geometry.rotateX(-Math.PI / 2); rg.frustumCulled = false; rg.visible = false; edenScene.add(rg);
  streams = {run, rg, ends, U}; mirror = {ref, img, mesh};
}
const dm = new T.Matrix4(), dq = new T.Quaternion(), ds = V(), dp = V();
function fountainTick(t, dark) {
  if (!streams) return; const {U, run, rg, ends} = streams, d = Math.hypot(camera.position.x, camera.position.z + 24), under = camera.position.y < WATER_Y; U.t.value = t; U.k.value = 0.1 + dark * 0.8; run.visible = d < 120;
  const mk = under ? 0 : smooth(0.3, 0.8, dark); U.mk.value = mk; const show = mk > 0.01 && d < 60; mirror.ref.visible = show; mirror.img.visible = show && !(phone() && window.PERF && PERF.slow);
  if (show) { camera.updateMatrixWorld(); U.pv.value.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); mirror.img.geometry = mirror.mesh.geometry; U.map.value = mirror.mesh.material.map; }
  rg.visible = d < 70 && !under; if (rg.visible) { rg.material.opacity = 0.08 + dark * 0.4; ends.forEach(([x, z, ph], i) => { const k = (t * 0.7 + ph * 5) % 1; rg.setMatrixAt(i, dm.compose(dp.set(x, WATER_Y + 0.02, z), dq.identity(), ds.setScalar(0.1 + k * 0.75))); }); rg.instanceMatrix.needsUpdate = true; }
  // every lake turns to black glass as the light goes
  for (const l of lake) { const u = l.u; u.shallow.value.copy(l.s).lerp(TMP.set('#0b1622'), dark * 0.88); u.mid.value.copy(l.m).lerp(TMP.set('#050a14'), dark * 0.94); u.deep.value.copy(l.d).lerp(TMP.set('#020308'), dark * 0.94); u.sky.value.copy(l.k).lerp(edenScene.fog.color, dark); }
}

/* ---------- plants ---------- */
function mergeGeo(list) {                                    // [geometry, phase] ... : one geometry; uv.x along the stem, ph per plant
  let n = 0, m = 0; for (const [g] of list) { n += g.attributes.position.count; m += g.index.count; }
  const P = new Float32Array(n * 3), N = new Float32Array(n * 3), U = new Float32Array(n * 2), H = new Float32Array(n), I = new Uint32Array(m); let a = 0, b = 0;
  for (const [g, h] of list) { const c = g.attributes.position.count; P.set(g.attributes.position.array, a * 3); N.set(g.attributes.normal.array, a * 3); U.set(g.attributes.uv.array, a * 2); H.fill(h, a, a + c); for (let i = 0; i < g.index.count; i++) I[b + i] = g.index.array[i] + a; a += c; b += g.index.count; g.dispose(); }
  const G = new T.BufferGeometry(); G.setAttribute('position', new T.BufferAttribute(P, 3)); G.setAttribute('normal', new T.BufferAttribute(N, 3)); G.setAttribute('uv', new T.BufferAttribute(U, 2)); G.setAttribute('ph', new T.BufferAttribute(H, 1)); G.setIndex(new T.BufferAttribute(I, 1)); return G;
}
function makeVines() {
  const spots = TREE_SPOTS.filter(([x, z]) => Math.hypot(x, z + 8) < 48 && onLand(x, z, 1.1)).sort((a, b) => Math.hypot(a[0], a[1] - 5) - Math.hypot(b[0], b[1] - 5)).filter((_, i) => i % 3 === 0).slice(0, phone() ? 10 : 18), L = [];
  for (const [x, z, s] of spots) for (let v = 0; v < 2; v++) {
    const pts = [], a0 = R(0, TAU), dir = v ? 1 : -1, out = R(2, 3.6), ph = R(0, 9);
    for (let i = 0; i <= 7; i++) { const k = i / 7, r = 0.42 + out * (1 - k), a = a0 - (1 - k) * 0.5 * dir + Math.sin(k * 7 + ph) * 0.12, px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r; pts.push(V(px, height(px, pz) + 0.05 + Math.abs(Math.sin(k * 9 + ph)) * 0.16, pz)); }
    const y0 = height(x, z), up = R(1.6, 2.6) * s; for (let i = 1; i <= 14; i++) { const k = i / 14, a = a0 + k * TAU * 1.7 * dir, r = 0.4 - k * 0.16; pts.push(V(x + Math.cos(a) * r, y0 + 0.15 + k * up, z + Math.sin(a) * r)); }
    const c = new T.CatmullRomCurve3(pts); L.push([new T.TubeGeometry(c, 70, 0.028, 5), ph]);
    for (let i = 0; i < 26; i++) { const k = (i + 0.5) / 26, p = c.getPoint(k), th = new T.ConeGeometry(0.016, 0.11, 4), d = V(R(-1, 1), R(-0.1, 1), R(-1, 1)).normalize(); th.translate(0, 0.055, 0); th.applyMatrix4(new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(V(0, 1, 0), d))); th.translate(p.x, p.y, p.z); const u = th.attributes.uv; for (let j = 0; j < u.count; j++) u.setXY(j, k, 0.5); L.push([th, ph]); }
  }
  if (!L.length) return;
  const m = new T.ShaderMaterial({fog: true, uniforms: T.UniformsUtils.merge([T.UniformsLib.fog, {t: {value: 0}, k: {value: 0}, lit: {value: 1}}]),
    vertexShader: '#include <fog_pars_vertex>\nattribute float ph;varying vec3 n;varying vec2 vu;varying float h;void main(){vu=uv;h=ph;n=normal;vec4 mvPosition=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mvPosition;\n#include <fog_vertex>\n}',
    fragmentShader: '#include <fog_pars_fragment>\nuniform float t,k,lit;varying vec3 n;varying vec2 vu;varying float h;void main(){float d=.55+.45*dot(normalize(n),normalize(vec3(.4,.8,.3)));vec3 c=vec3(.27,.22,.13)*d*lit;float p=pow(.5+.5*sin(vu.x*26.-t*2.4+h),5.);vec3 g=mix(vec3(.1,1.,.75),vec3(1.,.12,.85),.5+.5*sin(h*2.+vu.x*3.+t*.2));gl_FragColor=vec4(c+g*k*(.28+p*1.1),1.);\n#include <fog_fragment>\n}'});
  vines = new T.Mesh(mergeGeo(L), m); vines.frustumCulled = false; edenScene.add(vines);
}
const place = (n, near, far, clear = 1.5) => { const L = []; for (let i = 0; i < 4000 && L.length < n; i++) { const a = R(0, TAU), r = R(near, far), x = Math.cos(a) * r, z = -6 + Math.sin(a) * r; if (onLand(x, z, 1.08) && clearOf(x, z) && !TREE_SPOTS.some(q => Math.hypot(q[0] - x, q[1] - z) < clear) && !L.some(q => Math.hypot(q[0] - x, q[1] - z) < 2.5) && !(window.FOUNTAINS && FOUNTAINS.inRiver && FOUNTAINS.inRiver(x, z))) L.push([x, z]); } return L; };
function makeFerns() {
  const L = []; for (let s = 0; s < 6; s++) { const a = s / 6 * TAU + R(-0.3, 0.3), h = R(0.45, 1), lean = R(0.12, 0.3), pts = [], ex = Math.cos(a), ez = Math.sin(a);
    for (let i = 0; i <= 6; i++) { const k = i / 6; pts.push([k * k * lean, k * h]); } const R0 = h * 0.2, qx = lean + R0, qy = h; for (let i = 1; i <= 26; i++) { const k = i / 26, w = Math.PI - k * TAU * 2.1, r = R0 * Math.exp(-k * 2.2); pts.push([qx + Math.cos(w) * r, qy + Math.sin(w) * r]); }
    const c = new T.CatmullRomCurve3(pts.map(([q, y]) => V(ex * q, y, ez * q))); L.push([new T.TubeGeometry(c, 60, 0.0095, 5), 0]);
    for (let i = 0; i < 24; i++) { const k = 0.1 + i / 24 * 0.42, p = c.getPoint(k), q = new T.ConeGeometry(0.011, 0.2 * (1 - k), 3); q.translate(0, 0.1 * (1 - k), 0); q.rotateZ((i % 2 ? 1 : -1) * 1.25); q.rotateY(-a + Math.PI / 2); q.translate(p.x, p.y, p.z); L.push([q, 0]); } }
  const at = place(phone() ? 36 : 70, 8, 46), m = new T.MeshStandardMaterial({color: '#58752f', roughness: 0.85, emissive: '#10c890', emissiveIntensity: 0});
  ferns = new T.InstancedMesh(mergeGeo(L), m, at.length); at.forEach(([x, z], i) => ferns.setMatrixAt(i, dm.compose(dp.set(x, height(x, z) - 0.03, z), dq.setFromAxisAngle(V(0, 1, 0), R(0, TAU)), ds.setScalar(R(0.7, 1.35))))); ferns.castShadow = true; ferns.frustumCulled = false; edenScene.add(ferns);
}
const LINES = ['The petals part, and there is an eye. It does not blink until you do.', 'It was a bud all day. It was only waiting until it could see you without being seen.', 'You lean closer. In its pupil there is a small garden, and someone leaning closer.'];
let said = 0;
function eyeTex() { const c = document.createElement('canvas'); c.width = 512; c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#f3e9dc'; x.fillRect(0, 0, 512, 256); x.translate(128, 128); x.strokeStyle = '#c4504a55'; for (let i = 0; i < 26; i++) { const a = R(0, TAU); x.beginPath(); x.moveTo(Math.cos(a) * 95, Math.sin(a) * 95); x.lineTo(Math.cos(a + R(-0.2, 0.2)) * 52, Math.sin(a) * 52); x.stroke(); }
  const g = x.createRadialGradient(0, 0, 10, 0, 0, 46); g.addColorStop(0, '#ffd76a'); g.addColorStop(0.55, '#c0562a'); g.addColorStop(1, '#3a1420'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, 46, 0, TAU); x.fill(); x.fillStyle = '#080308'; x.beginPath(); x.ellipse(0, 0, 13, 22, 0, 0, TAU); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(-13, -16, 6, 0, TAU); x.fill(); return new T.CanvasTexture(c); }
function makeFlowers() {
  const at = place(phone() ? 14 : 26, 7, 38, 1.2); if (!at.length) return;
  const st = new T.TubeGeometry(new T.CatmullRomCurve3([V(0, 0, 0), V(0.05, 0.25, 0.02), V(-0.02, 0.5, 0), V(0, 0.66, 0)]), 12, 0.022, 5), P = [];
  for (let i = 0; i < 8; i++) { const q = new T.SphereGeometry(0.16, 8, 5); q.scale(0.5, 1, 0.12); q.translate(0, 0.15, 0); q.rotateX(0.95); q.translate(0, 0, 0.07); q.rotateY(i / 8 * TAU); P.push([q, 0]); }
  const stem = new T.InstancedMesh(st, new T.MeshStandardMaterial({color: '#5d7a35', roughness: 0.9}), at.length), pet = new T.InstancedMesh(mergeGeo(P), new T.MeshStandardMaterial({color: '#d9688a', roughness: 0.6, emissive: '#ff2a8a', emissiveIntensity: 0, side: T.DoubleSide}), at.length);
  const map = eyeTex(), eye = new T.InstancedMesh(new T.SphereGeometry(0.105, 18, 12), new T.MeshStandardMaterial({map, roughness: 0.15, emissive: '#ffffff', emissiveMap: map, emissiveIntensity: 0}), at.length);
  for (const o of [stem, pet, eye]) { o.frustumCulled = false; edenScene.add(o); }
  const list = at.map(([x, z]) => ({x, z, y: height(x, z), s: R(0.8, 1.3), yaw: R(0, TAU), tilt: 0, open: 0, blink: R(1, 5), b: 0, n: null}));
  list.forEach((f, i) => stem.setMatrixAt(i, dm.compose(dp.set(f.x, f.y - 0.02, f.z), dq.setFromAxisAngle(V(0, 1, 0), f.yaw), ds.setScalar(f.s)))); flowers = {stem, pet, eye, list, first: true};
}
const UP = V(0, 1, 0), qa = new T.Quaternion(), qb = new T.Quaternion(), X = V(1, 0, 0);
function flowersTick(dt, t, dark) {
  if (!flowers) return; const {pet, eye, list} = flowers, want = dark > 0.42 ? 1 : 0; pet.material.emissiveIntensity = dark * 0.35; eye.material.emissiveIntensity = dark * 0.55;
  list.forEach((f, i) => {
    const d = Math.hypot(me.x - f.x, me.z - f.z); if (d > 45 && !flowers.first) return;
    f.open += (want * (d < 1.1 ? 0.6 : 1) - f.open) * Math.min(1, dt * 0.9); f.blink -= dt; if (f.blink < 0) { f.blink = R(2, 7); f.b = 0.22; } f.b = Math.max(0, f.b - dt);
    const yaw = Math.atan2(me.x - f.x, me.z - f.z), tilt = 0.95 * f.open * (d < 30 ? 1 : 0.5); f.yaw += Math.atan2(Math.sin(yaw - f.yaw), Math.cos(yaw - f.yaw)) * Math.min(1, dt * 1.6); f.tilt += (tilt - f.tilt) * Math.min(1, dt * 2);
    qa.setFromAxisAngle(UP, f.yaw).multiply(qb.setFromAxisAngle(X, f.tilt)); const o = f.open; dp.set(f.x, f.y + 0.64 * f.s, f.z); pet.setMatrixAt(i, dm.compose(dp, qa, ds.set(f.s * (0.42 + 0.58 * o), f.s * (1.35 - 0.35 * o), f.s * (0.42 + 0.58 * o))));
    dp.add(V(0, 0.11 * f.s, 0).applyQuaternion(qa)); qa.multiply(qb.setFromAxisAngle(X, -Math.PI / 2 + clamp((1.55 - f.y - 0.7) / Math.max(1.5, d), 0, 0.4) * 0)); eye.setMatrixAt(i, dm.compose(dp, qa, ds.set(f.s, f.s * (f.b > 0 ? 0.12 : 1), f.s).multiplyScalar(Math.max(0.001, smooth(0.35, 0.8, o)))));
    const near = d < 6 && o > 0.6; if (near && !f.n) { f.n = {g: {position: V(f.x, f.y, f.z), visible: true}, name: 'A flower with an eye', r: 1.5, use: () => { say('A flower with an eye', LINES[said++ % LINES.length], 5000); f.b = 0.3; }}; named.push(f.n); } else if (!near && f.n) { const k = named.indexOf(f.n); if (k >= 0) named.splice(k, 1); f.n = null; }
  });
  flowers.first = false; pet.instanceMatrix.needsUpdate = eye.instanceMatrix.needsUpdate = true;
}

/* ---------- the cat with many eyes ---------- */
function makeCat() {
  const g = ((window.KIND || {}).eyecat || [])[0]; if (!g) return; const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); let q = x.createRadialGradient(32, 32, 4, 32, 32, 31); q.addColorStop(0, '#fff6a0'); q.addColorStop(0.45, '#ffc81e'); q.addColorStop(0.6, 'rgba(255,150,0,.35)'); q.addColorStop(1, 'rgba(255,120,0,0)'); x.fillStyle = q; x.fillRect(0, 0, 64, 64); x.fillStyle = '#150a00'; x.beginPath(); x.ellipse(32, 32, 3, 13, 0, 0, TAU); x.fill();
  const map = new T.CanvasTexture(c), s = 0.8 / 325, E = [];
  // [across, height, forward] in the pixels of the model's side views, from its middle
  for (const [a, y, f, k] of [[-7, 288, 126, 1], [-27, 272, 124, 0.7], [14, 274, 124, 0.75], [-47, 236, 108, 0.8], [40, 238, 108, 0.85], [-8, 214, 134, 0.5], [-30, 190, 116, 0.9], [14, 184, 118, 1], [-9, 158, 120, 0.8], [30, 150, 108, 0.7], [-42, 150, 106, 0.75], [4, 124, 112, 0.6], [-75, 90, 40, 1], [66, 84, 42, 0.9], [-58, 118, 30, 0.7], [54, 120, 28, 0.8]]) {
    const o = new T.Sprite(new T.SpriteMaterial({map, transparent: true, opacity: 0, depthWrite: false})); o.position.set(f * s + 0.012, y * s, -a * s); o.userData.k = k * 0.085; g.add(o); E.push({o, on: 0, b: R(0, 6)}); }
  cat = {g, E, count: 0, look: 0};
}
function catTick(dt, dark) {
  if (!cat || !cat.g.visible) return; const p = cat.g.position, dx = p.x - me.x, dz = p.z - me.z, d = Math.hypot(dx, dz); if (d > 40) return;
  const facing = (-Math.sin(me.yaw) * dx - Math.cos(me.yaw) * dz) / (d || 1) > 0.9; if (facing && d < 12) cat.look += dt; else if (!facing) cat.look = Math.max(0, cat.look - dt * 0.2);
  const n = Math.min(cat.E.length, 2 + Math.floor(cat.look * 0.9));                           // look longer, and there are more
  cat.E.forEach((e, i) => { e.on += ((i < n && dark > 0.3 ? 1 : 0) - e.on) * Math.min(1, dt * 2); e.b -= dt; if (e.b < 0) e.b = R(2, 8); const bl = e.b < 0.14 ? 0.08 : 1; e.o.material.opacity = e.on; e.o.visible = e.on > 0.02; e.o.scale.set(e.o.userData.k, e.o.userData.k * bl * (0.3 + 0.7 * e.on), 1); });
}

/* ---------- the edges of things split into colours ---------- */
function makeFringe() {
  const d = document.createElement('div'); d.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden'; d.innerHTML = `<svg width="0" height="0"><filter id="omen-fringe" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
    <feColorMatrix in="SourceGraphic" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="r"/><feOffset in="r" dx="0" dy="0" result="r1"/>
    <feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" result="g"/>
    <feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" result="b"/><feOffset in="b" dx="0" dy="0" result="b1"/>
    <feBlend in="r1" in2="g" mode="screen" result="rg"/><feBlend in="rg" in2="b1" mode="screen"/></filter></svg>`; document.body.append(d); const o = d.querySelectorAll('feOffset'); fringe = {r: o[0], b: o[1], last: 0};
}
function fringeTick(t) {
  if (!fringe) return;
  const psy = DAYNIGHT.psy, can = !phone() && !(window.PERF && PERF.slow && !Q.has('fringe')), v = can && psy > 0.12 ? Math.round((psy * 4 * (0.7 + 0.3 * Math.sin(t * 1.4))) * 2) / 2 : 0; OM.fringe = v > 0;
  if (v !== fringe.last) { fringe.last = v; fringe.r.setAttribute('dx', v); fringe.b.setAttribute('dx', -v); fringe.b.setAttribute('dy', v * 0.4); }
}

OM.dbg = () => ({flowers, cat, storm});
OM.tick = (dt, t) => {
  if (!ready) { if (!worldReady || !window.DAYNIGHT || !PONDS[0].mesh.material.uniforms) return; ready = true; for (const f of [makeFringe, makeSky, makeFountain, makeVines, makeFerns, makeFlowers, makeCat]) try { f(); } catch (e) { console.warn('omen', f.name, e); (OM.err ||= []).push(f.name + ' ' + e.message); }
    for (const p of PONDS) { const u = p.mesh.material.uniforms; if (u && u.shallow) lake.push({u, s: u.shallow.value.clone(), m: u.mid.value.clone(), d: u.deep.value.clone(), k: u.sky.value.clone()}); } }
  fringeTick(t); if (HELL.in || (window.SANCTUARY && SANCTUARY.in)) return;
  const dark = clamp(Math.max(DAYNIGHT.night, DAYNIGHT.dark), 0, 1), sin = window.GAME ? GAME.sin : 0;
  skyTick(dt, t, dark, sin); fountainTick(t, dark); flowersTick(dt, t, dark); catTick(dt, dark);
  if (vines) { const u = vines.material.uniforms; u.t.value = t; u.k.value = smooth(0.2, 0.8, dark); u.lit.value = 1 - 0.85 * dark; } if (ferns) ferns.material.emissiveIntensity = dark * (0.09 + 0.03 * Math.sin(t));
};
})();
