/* ---------- the lakes, deeper and alive: water that darkens toward the deep middle, with ripples, sun glints and shimmer in
   the shallows; water lilies and pink lotus at the edges; schools of fish (now and then one leaps); turtles that paddle and
   come up to breathe; dragonflies darting over the water; waterweed swaying on the bed; rings where something rises.
   Loaded after the page's main script and uses its globals (PONDS, WATER_Y, height, edenScene, me, named...). ---------- */
(() => {
const LK = window.LAKES = {};
const rnd = Math.random, R = (a, b) => a + rnd() * (b - a);
const deepK = (p, d) => smooth(p.r * 0.8, p.r * 0.3, d) * (p === PONDS[0] ? smooth(3.5, 6.5, d) : 1);
const depthAt = (x, z) => WATER_Y - height(x, z);
let ready = false, waterMats = [], fish = [], fishMesh = null, flies = [], flyMesh = null, rings = [], turtles = [], weedU = {t: {value: 0}}, jumpT = 3, plipT = 1;
const dummy = new T.Object3D();

/* ---- the water ---- */
function waterMat(p, dark) {
  const u = T.UniformsUtils.merge([T.UniformsLib.fog, {t: {value: 0}, c: {value: new T.Vector2(p.x, p.z)}, r: {value: p.r}, keep: {value: p === PONDS[0] ? 1 : 0},
    shallow: {value: new T.Color(dark ? '#2f4b47' : '#7fc4c0')}, mid: {value: new T.Color(dark ? '#152829' : '#2c6f8f')}, deep: {value: new T.Color(dark ? '#050c0d' : '#0b2a44')},
    sky: {value: new T.Color('#d6eaf2')}, sun: {value: new T.Vector3(0.45, 0.8, 0.35).normalize()}}]);
  if (p.swamp) { u.shallow.value.set('#77764a'); u.mid.value.set('#434a2c'); u.deep.value.set('#20281a'); u.sky.value.set('#c9d3b4'); }      // tea-brown water among the mangroves
  const m = new T.ShaderMaterial({uniforms: u, transparent: true, fog: true, depthWrite: false,
    vertexShader: `#include <fog_pars_vertex>
      varying vec3 wp;
      void main() { vec4 w = modelMatrix * vec4(position, 1.); wp = w.xyz; vec4 mvPosition = viewMatrix * w; gl_Position = projectionMatrix * mvPosition;
      #include <fog_vertex>
      }`,
    fragmentShader: `#include <fog_pars_fragment>
      uniform float t, r, keep; uniform vec2 c; uniform vec3 shallow, mid, deep, sky, sun; varying vec3 wp;
      void main() {
        float d = length(wp.xz - c);
        float k = smoothstep(r * 0.98, r * 0.5, d) * mix(1., smoothstep(3.5, 7., d), keep);
        vec3 col = mix(shallow, mid, smoothstep(0., .3, k)); col = mix(col, deep, smoothstep(.3, .9, k));
        vec2 q = wp.xz;
        vec3 nor = normalize(vec3(cos(q.x * 1.7 + t * 1.1) * .05 + cos((q.x + q.y) * 3.1 + t * 1.7) * .04 + cos(q.x * 7.3 - t * 2.9) * .015,
                                  1., cos(q.y * 2.3 - t * .9) * .05 + cos((q.x - q.y) * 5.3 - t * 2.3) * .03 + cos(q.y * 8.1 + t * 3.1) * .015));
        vec3 v = normalize(cameraPosition - wp);
        float fres = pow(1. - max(dot(v, nor), 0.), 3.);
        col = mix(col, sky, fres * .55);
        float sp = pow(max(dot(nor, normalize(v + sun)), 0.), 220.); col += sp * .9;
        float cs = pow(abs(sin(q.x * 3. + t * .8 + sin(q.y * 2.5 + t)) * sin(q.y * 3.3 - t * .7 + sin(q.x * 2.1))), 6.);
        col += cs * .12 * (1. - k);                                                     // light dancing in the shallows
        float edge = smoothstep(r * 1.0, r * 1.12, d);
        gl_FragColor = vec4(col, mix(.55, .96, smoothstep(0., .6, k)) * (1. - edge * .75));
        #include <fog_fragment>
      }`});
  waterMats.push(m); return m;
}
/* ---- small helpers ---- */
function merge(parts) {                               // [geometry, colour] pairs into one vertex-coloured geometry
  const P = [], N = [], C = [];
  for (const [g, col] of parts) { const q = g.index ? g.toNonIndexed() : g, c = new T.Color(col);
    P.push(...q.attributes.position.array); N.push(...q.attributes.normal.array); for (let i = 0; i < q.attributes.position.count; i++) C.push(c.r, c.g, c.b); }
  const m = new T.BufferGeometry(); m.setAttribute('position', new T.Float32BufferAttribute(P, 3)); m.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); m.setAttribute('color', new T.Float32BufferAttribute(C, 3));
  return m;
}
const spotIn = (p, lo, hi) => { for (let i = 0; i < 30; i++) { const a = rnd() * 6.283, d = p.r * R(lo, hi), x = p.x + Math.cos(a) * d, z = p.z + Math.sin(a) * d;
  if (p !== PONDS[0] || Math.hypot(x - p.x, z - p.z) > 6.5) return [x, z, a, d]; } return null; };

/* ---- water lilies and lotus ---- */
function lilies() {
  const pad = new T.CircleGeometry(0.34, 16, 0.35, 5.9); pad.rotateX(-Math.PI / 2);
  const padM = new T.MeshStandardMaterial({color: '#ffffff', roughness: 0.55, side: T.DoubleSide});
  const petal = new T.SphereGeometry(1, 8, 5, 0, 6.283, 0, 1.6); petal.scale(0.05, 0.11, 0.025); petal.translate(0, 0.08, 0.035);
  const parts = [];
  for (let i = 0; i < 9; i++) { const g = petal.clone(); g.rotateX(-0.55); g.rotateY(i / 9 * 6.283); parts.push([g, i % 2 ? '#f2a9bf' : '#f7c9d6']); }
  for (let i = 0; i < 6; i++) { const g = petal.clone(); g.scale(0.7, 0.8, 0.7); g.rotateX(-0.25); g.rotateY(i / 6 * 6.283 + 0.3); parts.push([g, '#fbe2ea']); }
  const heart = new T.SphereGeometry(0.035, 8, 6); heart.translate(0, 0.06, 0); parts.push([heart, '#f2d25a']);
  const flower = merge(parts), flowerM = new T.MeshStandardMaterial({vertexColors: true, roughness: 0.5});
  const pads = [], flowers = [];
  for (const p of PONDS) { if (p.swamp) continue;
    const patches = p.r > 10 ? 9 : p.r > 7 ? 5 : 2;
    for (let k = 0; k < patches; k++) {
      const s = spotIn(p, 0.6, 0.95); if (!s) continue;
      const n = 4 + (rnd() * 8 | 0);
      for (let i = 0; i < n; i++) { const x = s[0] + R(-1.3, 1.3), z = s[1] + R(-1.3, 1.3);
        if (Math.hypot(x - p.x, z - p.z) > p.r * 0.98 || depthAt(x, z) < 0.25) continue;
        pads.push([x, z, R(0.6, 1.25), rnd() * 6.283, p === PONDS[2]]); if (rnd() < 0.28 && p !== PONDS[2]) flowers.push([x + R(-0.1, 0.1), z + R(-0.1, 0.1), R(0.8, 1.3)]); }
    }
  }
  const pm = new T.InstancedMesh(pad, padM, pads.length), col = new T.Color();
  pads.forEach(([x, z, s, a, dark], i) => { dummy.position.set(x, WATER_Y + 0.012 + i * 0.00002, z); dummy.rotation.set(0, a, 0); dummy.scale.setScalar(s); dummy.updateMatrix(); pm.setMatrixAt(i, dummy.matrix);
    pm.setColorAt(i, col.set(dark ? '#2b4630' : ['#4f8a3a', '#5f9a3f', '#3f7a35', '#6aa04a'][i % 4]).offsetHSL(0, 0, R(-0.04, 0.04))); });
  pm.receiveShadow = true; edenScene.add(pm);
  const fm = new T.InstancedMesh(flower, flowerM, flowers.length);
  flowers.forEach(([x, z, s], i) => { dummy.position.set(x, WATER_Y + 0.02, z); dummy.rotation.set(0, rnd() * 6.283, 0); dummy.scale.setScalar(s); dummy.updateMatrix(); fm.setMatrixAt(i, dummy.matrix); });
  edenScene.add(fm);
  if (flowers.length) { const [x, z] = flowers[0], g = new T.Object3D(); g.position.set(x, WATER_Y, z); edenScene.add(g); named.push({g, name: 'Water lilies and lotus', r: 2.5}); }
}
/* ---- waterweed on the bed, swaying ---- */
function weeds() {
  const g = new T.PlaneGeometry(0.06, 1, 1, 5); g.translate(0, 0.5, 0);
  const p0 = g.attributes.position; for (let i = 0; i < p0.count; i++) p0.setX(i, p0.getX(i) * (1 - p0.getY(i) * 0.85));   // tapering to a point
  const m = new T.MeshStandardMaterial({color: '#ffffff', roughness: 0.8, side: T.DoubleSide});
  m.onBeforeCompile = sh => { sh.uniforms.uT = weedU.t;
    sh.vertexShader = 'uniform float uT;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      float ph = instanceMatrix[3].x * 1.3 + instanceMatrix[3].z * 0.7;
      transformed.x += sin(uT * 1.3 + ph + position.y * 2.) * 0.22 * position.y * position.y;
      transformed.z += cos(uT * 1.1 + ph) * 0.12 * position.y * position.y;`); };
  const list = [];
  for (const p of PONDS) for (let i = 0; i < (p.r > 10 ? 170 : p.r > 7 ? 70 : 30); i++) {
    const s = spotIn(p, 0.15, 0.85); if (!s) continue; const dp = depthAt(s[0], s[1]); if (dp < 1.3) continue;
    const clump = 4 + (rnd() * 6 | 0);
    for (let j = 0; j < clump; j++) list.push([s[0] + R(-0.35, 0.35), s[1] + R(-0.35, 0.35), Math.min(dp - 0.4, R(0.6, 2.2)), p === PONDS[2]]);
  }
  const im = new T.InstancedMesh(g, m, list.length), col = new T.Color();
  list.forEach(([x, z, h, dark], i) => { dummy.position.set(x, height(x, z) - 0.05, z); dummy.rotation.set(R(-0.15, 0.15), rnd() * 3.14, R(-0.15, 0.15)); dummy.scale.set(R(0.7, 1.4), h, 1); dummy.updateMatrix(); im.setMatrixAt(i, dummy.matrix);
    im.setColorAt(i, col.set(dark ? '#1d3326' : ['#3d6b2e', '#4f7d31', '#2f5a2c', '#5b8a3a'][i % 4])); });
  edenScene.add(im);
}
/* ---- fish ---- */
const SPECIES = [['#e8732a', 1], ['#f2b13a', 0.9], ['#d9d4c8', 1.1], ['#c23b2a', 0.8], ['#e9e2cf', 1.2], ['#3a3a3a', 1]];   // carp, gold, silver, red, white, dark
function makeFish() {
  const body = new T.SphereGeometry(1, 10, 7); body.scale(0.055, 0.07, 0.17);
  const tail = new T.ConeGeometry(0.06, 0.12, 4); tail.rotateX(-Math.PI / 2); tail.scale(0.25, 1, 1); tail.translate(0, 0, -0.2);
  const fin = new T.ConeGeometry(0.03, 0.08, 3); fin.translate(0, 0.07, 0.01);
  const g = merge([[body, '#ffffff'], [tail, '#dddddd'], [fin, '#e8e8e8']]);
  const m = new T.MeshStandardMaterial({vertexColors: true, roughness: 0.35, metalness: 0.25});
  const plan = [];
  PONDS.forEach((p, pi) => { const schools = p.r > 10 ? 6 : p.r > 7 ? 3 : 2;
    for (let s = 0; s < schools; s++) { const sp = pi === 2 ? SPECIES[4] : SPECIES[rnd() * 4 | 0], base = rnd() * 6.283, w = R(0.12, 0.3) * (rnd() < 0.5 ? 1 : -1),
      rad = R(0.4, 0.8), dep = R(0.35, 1.4), n = pi === 2 ? 3 : 4 + (rnd() * 4 | 0);
      for (let i = 0; i < n; i++) plan.push({p, sp, a: base + R(-0.25, 0.25), w, rad: rad + R(-0.06, 0.06), rad0: rad, dep: dep + R(-0.2, 0.2), ph: rnd() * 9, s: sp[1] * R(0.75, 1.3), jump: -1}); } });
  fishMesh = new T.InstancedMesh(g, m, plan.length); fishMesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
  const col = new T.Color(); plan.forEach((f, i) => fishMesh.setColorAt(i, col.set(f.sp[0]).offsetHSL(0, 0, R(-0.05, 0.05))));
  edenScene.add(fishMesh); fish = plan;
}
function fishThink(dt, t) {
  for (let i = 0; i < fish.length; i++) {
    const f = fish[i], p = f.p; f.ph += dt;
    let x, z, y, yaw, pitch = 0;
    if (f.jump >= 0) {                                        // a leap: out, an arc, back in with a ring
      f.jump += dt; const k = f.jump / 0.9;
      x = f.jx + Math.sin(f.jyaw) * k * 1.3; z = f.jz + Math.cos(f.jyaw) * k * 1.3; y = WATER_Y - 0.2 + Math.sin(k * Math.PI) * 0.85; yaw = f.jyaw; pitch = -Math.cos(k * Math.PI) * 0.9;
      if (k >= 1) { f.jump = -1; ring(x, z, 1.2); splash(x, z, 0.6); }
    } else {
      f.a += f.w * dt * (1 + Math.sin(f.ph * 0.7) * 0.3);
      const rr = p.r * (f.rad + Math.sin(f.ph * 0.23 + f.a) * 0.08), minR = p === PONDS[0] ? 5.2 : 0;
      const rad = Math.max(minR, rr);
      x = p.x + Math.cos(f.a) * rad; z = p.z + Math.sin(f.a) * rad;
      const room = depthAt(x, z) - 0.15;
      y = WATER_Y - Math.max(0.12, Math.min(f.dep + Math.sin(f.ph * 0.5) * 0.15, room));
      yaw = Math.atan2(-Math.sin(f.a) * Math.sign(f.w), Math.cos(f.a) * Math.sign(f.w)) + Math.sin(f.ph * 9) * 0.12;   // along the circle, the tail beating
    }
    dummy.position.set(x, y, z); dummy.rotation.set(pitch, yaw, 0, 'YXZ'); dummy.scale.setScalar(f.s); dummy.updateMatrix(); fishMesh.setMatrixAt(i, dummy.matrix);
    f.x = x; f.z = z;
  }
  fishMesh.instanceMatrix.needsUpdate = true;
  if ((jumpT -= dt) <= 0) {                                    // now and then, near you, one leaps
    jumpT = R(3, 8);
    const near = fish.filter(f => f.jump < 0 && f.p !== PONDS[2] && Math.hypot(f.x - me.x, f.z - me.z) < 28);
    if (near.length) { const f = near[rnd() * near.length | 0]; f.jump = 0; f.jx = f.x; f.jz = f.z; f.jyaw = rnd() * 6.283; ring(f.x, f.z, 0.9); splash(f.x, f.z, 0.4); }
  }
  if ((plipT -= dt) <= 0) {                                    // a fish rising to the surface: a ring, a tiny plip
    plipT = R(0.6, 1.8);
    const f = fish[rnd() * fish.length | 0]; if (f && f.jump < 0 && Math.hypot(f.x - me.x, f.z - me.z) < 30) { ring(f.x, f.z, 0.6); plip(f.x, f.z); }
  }
}
/* ---- rings on the water ---- */
function makeRings() {
  const g = new T.RingGeometry(0.85, 1, 32); g.rotateX(-Math.PI / 2);
  for (let i = 0; i < 16; i++) { const m = new T.Mesh(g, new T.MeshBasicMaterial({color: '#ffffff', transparent: true, opacity: 0, depthWrite: false})); m.visible = false; edenScene.add(m); rings.push({m, life: 0, s: 1}); }
}
let ri = 0;
function ring(x, z, s) { const r = rings[ri++ % rings.length]; r.m.position.set(x, WATER_Y + 0.025, z); r.life = 1; r.s = s; r.m.visible = true; }
function ringsThink(dt) { for (const r of rings) if (r.life > 0) { r.life -= dt * 0.6; const k = 1 - r.life; r.m.scale.setScalar(0.1 + k * r.s * 1.4); r.m.material.opacity = 0.45 * Math.max(0, r.life); if (r.life <= 0) r.m.visible = false; } }
/* ---- sounds of the water's life ---- */
function heard(x, z, far) { const d = Math.hypot(x - me.x, z - me.z); return d < far ? Math.pow(1 - d / far, 1.5) : 0; }
function splash(x, z, v) { const k = heard(x, z, 30) * v; if (!k || typeof AC === 'undefined' || !AC) return; const t = AC.currentTime, d = out(k);
  hiss(t, 0.25, 1800, 0.8, 0.5, d); hiss(t + 0.05, 0.35, 700, 1, 0.3, d); }
function plip(x, z) { const k = heard(x, z, 18) * 0.25; if (!k || typeof AC === 'undefined' || !AC) return; const t = AC.currentTime, o = AC.createOscillator(), g = AC.createGain(), d = out(k);
  o.frequency.setValueAtTime(900, t); o.frequency.exponentialRampToValueAtTime(1800, t + 0.06); g.gain.setValueAtTime(0.5, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.1); o.connect(g); g.connect(d); o.start(t); o.stop(t + 0.12); }
/* ---- turtles ---- */
function makeTurtle(p) {
  const g = new T.Group(), shellM = new T.MeshStandardMaterial({color: '#4f5a2e', roughness: 0.7}), skinM = new T.MeshStandardMaterial({color: '#7a7a4a', roughness: 0.8});
  const shell = new T.Mesh(new T.SphereGeometry(1, 14, 8, 0, 6.283, 0, 1.7), shellM); shell.scale.set(0.3, 0.13, 0.38); g.add(shell);
  const rim = new T.Mesh(new T.CylinderGeometry(0.31, 0.31, 0.03, 18), new T.MeshStandardMaterial({color: '#c9b86a', roughness: 0.8})); rim.scale.z = 1.25; rim.position.y = -0.01; g.add(rim);
  for (let i = 0; i < 9; i++) { const s = new T.Mesh(new T.CircleGeometry(0.07, 6), new T.MeshStandardMaterial({color: '#6b7238', roughness: 0.7})); const a = i / 9 * 6.283;   // plates on the shell
    s.position.set(Math.cos(a) * 0.17, 0.1, Math.sin(a) * 0.21); s.lookAt(s.position.x * 3, 0.6, s.position.z * 3); g.add(s); }
  const head = new T.Mesh(new T.SphereGeometry(0.075, 10, 8), skinM); head.scale.set(1, 0.85, 1.3); head.position.set(0, 0.02, 0.45); g.add(head);
  const flip = []; for (const [sx, sz] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { const f = new T.Mesh(new T.BoxGeometry(0.2, 0.025, 0.09), skinM); const piv = new T.Group(); piv.position.set(sx * 0.24, -0.01, sz * 0.22); f.position.x = sx * 0.09; piv.add(f); g.add(piv); flip.push({piv, sx, sz}); }
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  edenScene.add(g);
  const tu = {g, p, a: rnd() * 6.283, w: R(0.05, 0.09) * (rnd() < 0.5 ? 1 : -1), rad: R(0.45, 0.75), dep: R(0.5, 1.1), ph: rnd() * 9, flip, up: 0, breathe: R(10, 25), head};
  turtles.push(tu);
  return tu;
}
function turtleThink(dt) {
  for (const tu of turtles) {
    const p = tu.p; tu.ph += dt; tu.a += tu.w * dt;
    tu.breathe -= dt; if (tu.breathe <= 0) { tu.up = tu.up ? 0 : 1; tu.breathe = tu.up ? R(5, 9) : R(14, 30); }    // up for a breath, then back down
    tu.lift = damp(tu.lift || 0, tu.up, 0.6, dt);
    const rad = Math.max(p === PONDS[0] ? 5.5 : 0, p.r * (tu.rad + Math.sin(tu.ph * 0.13) * 0.1)), x = p.x + Math.cos(tu.a) * rad, z = p.z + Math.sin(tu.a) * rad;
    const room = depthAt(x, z) - 0.2, y = WATER_Y - (0.08 + (Math.min(tu.dep, room) - 0.08) * (1 - tu.lift));
    tu.g.position.set(x, y, z);
    tu.g.rotation.set(Math.sin(tu.ph * 0.8) * 0.05, Math.atan2(-Math.sin(tu.a) * Math.sign(tu.w), Math.cos(tu.a) * Math.sign(tu.w)), Math.sin(tu.ph * 0.6) * 0.06, 'YXZ');
    for (const f of tu.flip) f.piv.rotation.set(0, Math.sin(tu.ph * 2.2 + (f.sz > 0 ? 0 : 1.6)) * 0.5 * f.sx, Math.sin(tu.ph * 2.2 + (f.sz > 0 ? 0 : 1.6)) * 0.35 * f.sx);   // slow paddling strokes
    tu.head.position.z = 0.42 + tu.lift * 0.06 + Math.sin(tu.ph * 0.9) * 0.015;
  }
}
/* ---- dragonflies ---- */
function makeFlies() {
  const body = new T.CylinderGeometry(0.012, 0.008, 0.16, 5); body.rotateX(Math.PI / 2);
  const head = new T.SphereGeometry(0.02, 6, 5); head.translate(0, 0, 0.09);
  const wing = new T.PlaneGeometry(0.13, 0.035); wing.rotateX(-Math.PI / 2);
  const wings = [];
  for (const [x, z] of [[0.075, 0.03], [-0.075, 0.03], [0.07, -0.005], [-0.07, -0.005]]) { const w = wing.clone(); w.translate(x, 0.008, z); wings.push([w, '#dfeff5']); }
  const g = merge([[body, '#2fa6b8'], [head, '#1f5f8a'], ...wings]);
  const m = new T.MeshStandardMaterial({vertexColors: true, roughness: 0.3, metalness: 0.4, side: T.DoubleSide, transparent: true, opacity: 0.9});
  for (const p of PONDS) for (let i = 0; i < (p.r > 10 ? 6 : p.r > 7 ? 3 : 2); i++) { const s = spotIn(p, 0.7, 1.0); if (s) flies.push({p, x: s[0], z: s[1], y: Math.max(WATER_Y, height(s[0], s[1])) + R(0.4, 1.1), from: null, to: null, t: 0, wait: R(0.5, 2), yaw: rnd() * 6.283, ph: rnd() * 9}); }
  flyMesh = new T.InstancedMesh(g, m, flies.length); flyMesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
  const col = new T.Color(); flies.forEach((f, i) => flyMesh.setColorAt(i, col.set(['#ffffff', '#ffd9a0', '#b8ffcf'][i % 3])));
  edenScene.add(flyMesh);
}
function fliesThink(dt) {
  flies.forEach((f, i) => {
    f.ph += dt;
    if (f.to) { f.t += dt / 0.45; const k = smooth(0, 1, f.t); f.x = f.from[0] + (f.to[0] - f.from[0]) * k; f.z = f.from[1] + (f.to[1] - f.from[1]) * k; f.y = f.from[2] + (f.to[2] - f.from[2]) * k;
      if (f.t >= 1) { f.to = null; f.wait = R(0.4, 2.2); } }
    else if ((f.wait -= dt) <= 0) {                           // a dart to somewhere new over the water
      const s = spotIn(f.p, 0.55, 1.02); if (s) { f.from = [f.x, f.z, f.y]; f.to = [s[0], s[1], Math.max(WATER_Y, height(s[0], s[1])) + R(0.3, 1.2)]; f.t = 0; f.yaw = Math.atan2(s[0] - f.x, s[1] - f.z); }
      else f.wait = 1;
    }
    dummy.position.set(f.x, f.y + Math.sin(f.ph * 7) * 0.02, f.z); dummy.rotation.set(Math.sin(f.ph * 60) * 0.06, f.yaw + Math.sin(f.ph * 1.7) * 0.1, Math.sin(f.ph * 53) * 0.08, 'YXZ');
    dummy.scale.setScalar(1.3); dummy.updateMatrix(); flyMesh.setMatrixAt(i, dummy.matrix);
  });
  flyMesh.instanceMatrix.needsUpdate = true;
}

LK.tick = (dt, t) => {
  if (!ready) {
    if (!window.KIND || !PONDS[0].mesh) return;
    ready = true;
    PONDS.forEach((p, i) => { if (p.mesh) p.mesh.material = waterMat(p, i === 2); });
    lilies(); weeds(); makeFish(); makeRings();
    makeTurtle(PONDS[0]); makeTurtle(PONDS[0]); makeTurtle(PONDS[1]);
    named.push({g: turtles[0].g, name: 'A turtle', r: 2});
    makeFlies();
  }
  if (HELL.in) return;
  for (const m of waterMats) m.uniforms.t.value = t;
  weedU.t.value = t;
  fishThink(dt, t); ringsThink(dt); turtleThink(dt); fliesThink(dt);
};
})();
