/* ---------- heaven's stranger places, after Bosch's Ascent of the Blessed and the Eden panel: paradise less as clouds than as a
   luminous, impossible funnel, and a stillness that watches you.
   - The Ascent (right foreground): a shaft of pale gold light on an alabaster floor. Step into it and it lifts you; or climb the
     floating steps that wind round it with the silent escorts. At the top, a tunnel of light goes on further than you can follow.
     Walk off the edge and you glide down: nothing here can hurt you.
   - The Edenic Rim (right, nearer): a mirror pool, membrane flowers, coral arches, hollow berries; pale watchers that turn their
     heads to follow you and do nothing else. A cracked orb. Two great ears holding a lily, where in hell there is a knife.
   - The Feast (front): tables that never empty, fruit too large, a pomegranate pavilion. Eat, and it counts.
   - The Reliquary Horizon: gates and spires receding up into the sky beyond the mountains, tier above tier, never reachable.
   - Small riddles: a bird with a golden key, a choir facing the wrong way, things that grow when you stare at them too long. ---------- */
(() => {
const HV = window.HEAVEN = {y: null};
const rnd = (() => { let q = 31337; return () => ((q = (q * 9301 + 49297) % 233280) / 233280); })(), R = (a, b) => a + rnd() * (b - a);
const AC0 = [38, 4], RC = [31, 27], FC = [-6, 30];
const alab = new T.MeshStandardMaterial({color: '#b3ab9c', roughness: 0.75});
const alabGlow = new T.MeshStandardMaterial({color: '#e2dccf', roughness: 0.5, emissive: '#fff3d6', emissiveIntensity: 0.12});
const at = (o, x, y, z) => { o.position.set(x, y, z); return o; };
const mark = (x, z, name, r, use) => { const o = at(new T.Object3D(), x, height(x, z), z); edenScene.add(o); const e = {g: o, name, r, use}; named.push(e); return e; };
function glowTex(stops) { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  stops.forEach(([o, col]) => g.addColorStop(o, col)); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new T.CanvasTexture(c); }
const halo = glowTex([[0, 'rgba(255,255,255,1)'], [0.25, 'rgba(255,246,220,0.6)'], [1, 'rgba(255,240,200,0)']]);
function tone(f, len, vol, type = 'sine', when = 0) { if (typeof AC === 'undefined' || !AC || !(window.SOUNDSCAPE && SOUNDSCAPE.musical)) return; const t = AC.currentTime + when, o = AC.createOscillator(), g = AC.createGain();
  o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.04); g.gain.exponentialRampToValueAtTime(0.0001, t + len); o.connect(g); g.connect(out(1)); o.start(t); o.stop(t + len + 0.1); }

/* ---- the escorts: tall pale figures, faceless, with folded wings ---- */
const robeG = new T.LatheGeometry([[0, 0], [0.42, 0], [0.36, 0.5], [0.26, 1.2], [0.2, 1.55], [0.14, 1.65], [0, 1.66]].map(([a, b]) => new T.Vector2(a, b)), 14);
const headG = new T.SphereGeometry(0.15, 12, 9);
const wingG = (() => { const s = new T.Shape(); s.moveTo(0, 0); s.bezierCurveTo(0.25, 0.3, 0.45, 0.9, 0.2, 1.3); s.bezierCurveTo(0.12, 0.8, 0.05, 0.4, 0, 0); return new T.ShapeGeometry(s, 10); })();
const escortM = new T.MeshStandardMaterial({color: '#f6f2ea', roughness: 0.6, emissive: '#fff8e8', emissiveIntensity: 0.22});
const wingM = new T.MeshStandardMaterial({color: '#ffffff', roughness: 0.5, emissive: '#fffaf0', emissiveIntensity: 0.3, side: T.DoubleSide, transparent: true, opacity: 0.85});
function escort(scale = 1, mat = escortM, wm = wingM) {
  const g = new T.Group(); g.add(new T.Mesh(robeG, mat)); g.add(at(new T.Mesh(headG, mat), 0, 1.78, 0));
  for (const s of [-1, 1]) { const w = new T.Mesh(wingG, wm); w.position.set(s * 0.12, 0.85, -0.12); w.rotation.set(0.15, s > 0 ? -0.5 : Math.PI + 0.5, 0); if (s < 0) w.scale.x = -1; g.add(w); }
  g.scale.setScalar(scale); g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g;
}

/* the blessed and their angels: real bodies (Adam's and Eve's), the angels in long robes with feathered wings */
const featherG = (() => { const p = [], c = [], A = new T.Color('#fffaf0'), B = new T.Color('#a9bfdc'), D = new T.Color('#e7a9a4'), q = new T.Color();
  const rows = [[11, 1.15, 0.13, B], [10, 0.72, 0.12, D], [9, 0.4, 0.11, A]];                         // long blue feathers, rose ones over them, white ones on top
  rows.forEach(([n, len, w, tip], r) => { for (let i = 0; i < n; i++) { const u = i / (n - 1), x0 = 0.03 + u * 0.42, y0 = 0.02 + Math.sin(u * 2.3) * 0.44, z0 = -r * 0.018 - 0.004 * i, a = 0.1 - u * 0.2, L = len * (0.42 + 0.75 * Math.pow(u, 0.8)), dx = Math.sin(a), dy = -Math.cos(a);
    const at = (t, s) => { const b = w * 0.5 * Math.pow(Math.sin(Math.min(1, t * 0.93 + 0.07) * 3.1416), 0.45) * s; return [x0 + dx * L * t - dy * b, y0 + dy * L * t + dx * b, z0 - Math.sin(t * 3.1) * 0.05 - Math.abs(s) * 0.012]; };
    for (let k = 0; k < 5; k++) for (const s of [-1, 1]) { const t0 = k / 5, t1 = (k + 1) / 5; for (const [t, e] of [[t0, 0], [t0, s], [t1, s], [t0, 0], [t1, s], [t1, 0]]) { p.push(...at(t, e)); q.copy(A).lerp(tip, Math.min(1, t * 1.15)).multiplyScalar(e ? 0.9 : 1); c.push(q.r, q.g, q.b); } } } });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); g.computeVertexNormals(); return g; })();
const featherM = new T.MeshStandardMaterial({vertexColors: true, roughness: 0.6, side: T.DoubleSide, emissive: '#e8dfd2', emissiveIntensity: 0.38}), robeM = {};
const crowd = [];
// a robe that falls from the neck to the ground in folds, over arms and all
const robeFold = (() => { const N = 96, K = 34, pr = [[0, 0.075, 0.075], [0.05, 0.14, 0.125], [0.11, 0.24, 0.175], [0.22, 0.3, 0.21], [0.45, 0.33, 0.215], [0.75, 0.36, 0.28], [1, 0.45, 0.4]], p = [], c = [], idx = [];
  for (let k = 0; k <= K; k++) { const v = Math.pow(k / K, 1.35); let q = 1; while (q < pr.length - 1 && pr[q][0] < v) q++; const A = pr[q - 1], B = pr[q], f = (v - A[0]) / (B[0] - A[0]), e = f * f * (3 - 2 * f), rx = A[1] + (B[1] - A[1]) * e, rz = A[2] + (B[2] - A[2]) * e;
    for (let i = 0; i <= N; i++) { const a = i / N * 6.2832, d = Math.min(1, v * 1.5) * (0.5 * Math.sin(a * 11 + Math.sin(v * 3 + a) * 1.2) + 0.3 * Math.sin(a * 17 + v * 2) + 0.2 * Math.sin(a * 5 - v * 4)), w = 1 + d * (0.05 + 0.1 * v); p.push(Math.sin(a) * rx * w, -v, Math.cos(a) * rz * w + 0.02 * v); const s = 0.72 + 0.28 * d + 0.14; c.push(s, s, s); if (k < K && i < N) { const t = k * (N + 1) + i; idx.push(t, t + N + 1, t + 1, t + 1, t + N + 1, t + N + 2); } } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; })();
function blessed(kind, {scale = 1, robe = null, walk = false, wings = true} = {}) {
  const src = ((window.KIND || {})[kind] || [])[0]; if (!src || !src.userData.clips) return escort(scale);
  const m = cloneModel({scene: src.children[0]}).scene, g = new T.Group(); g.add(m); g.scale.setScalar(scale); let head = null; const tuck = [];
  m.traverse(o => { if (o.name === 'Head') head = o; if (robe && /^[LR]_(Clavicle|Thigh)$/.test(o.name)) tuck.push(o); if (!o.isMesh) return; o.frustumCulled = false; o.castShadow = !robe; o.receiveShadow = true; trackDetail(o, g, 1.9 * scale, gardenDetail); });
  const mix = new T.AnimationMixer(m), clip = src.userData.clips.find(c => c.name === (walk ? 'walk' : 'idle')) || src.userData.clips[0], act = mix.clipAction(clip); act.play(); act.time = Math.random() * clip.duration; if (walk) act.timeScale = 0.62; mix.update(0);
  let cloth = null; if (robe) { g.updateMatrixWorld(true); const n = head ? g.worldToLocal(head.getWorldPosition(new T.Vector3())) : new T.Vector3(0, 1.5, 0); robeM[robe] ||= new T.MeshStandardMaterial({vertexColors: true, color: new T.Color(robe).convertSRGBToLinear(), roughness: 0.75, side: T.DoubleSide}); cloth = new T.Mesh(robeFold, robeM[robe]); cloth.position.set(n.x, n.y - 0.03, n.z + 0.01); cloth.scale.y = n.y - 0.05; cloth.castShadow = cloth.receiveShadow = true; g.add(cloth); }
  const w = []; if (wings) for (const s of [-1, 1]) { const f = new T.Mesh(featherG, featherM); f.position.set(s * 0.05, 1.3, -0.19); f.scale.set(s * 1.1, 1.05, 1.1); f.castShadow = true; g.add(f); w.push([f, s]); }
  for (const b of tuck) b.scale.setScalar(0.02);              // under the robe there is nobody
  crowd.push({g, mix, w, cloth, tuck, walk, ph: Math.random() * 6, due: 0}); return g;
}
function crowdThink(dt, t) { for (const c of crowd) { const p = c.g.parent === edenScene ? c.g.position : c.g.getWorldPosition(new T.Vector3()), d = Math.hypot(me.x - p.x, me.z - p.z); c.due += dt; if (d > 90 || (d > 35 && c.due < 0.09)) continue; c.mix.update(c.due); c.due = 0; for (const b of c.tuck) b.scale.setScalar(0.02); if (c.cloth) c.cloth.rotation.set(Math.sin(t * (c.walk ? 3.4 : 0.8) + c.ph) * (c.walk ? 0.035 : 0.008), Math.sin(t * (c.walk ? 1.7 : 0.6) + c.ph) * (c.walk ? 0.12 : 0.02), 0);
  for (const [f, s] of c.w) f.rotation.set(0.1, s * (0.42 + Math.sin(t * 0.9 + c.ph) * 0.09), s * (0.1 + Math.sin(t * 0.9 + c.ph + 0.5) * 0.04)); } }

/* ---- the Ascent ---- */
const STEPS = 70, SR = 4.2, RISE = 0.5;
let A = null;
function ascent() {
  const [cx, cz] = AC0, base = Math.max(height(cx, cz), height(cx + 6, cz), height(cx - 6, cz), height(cx, cz + 6), height(cx, cz - 6)) + 0.12;
  const floor = new T.Mesh(new T.CylinderGeometry(7.5, 7.8, 0.6, 48), alab); floor.position.set(cx, base - 0.3, cz); floor.receiveShadow = true; edenScene.add(floor);
  const inlay = new T.Mesh(new T.RingGeometry(1.7, 2.0, 48), new T.MeshBasicMaterial({color: '#e9c46a'})); inlay.rotation.x = -Math.PI / 2; inlay.position.set(cx, base + 0.01, cz); edenScene.add(inlay);
  // the shaft: brighter as it rises, seen from all over the garden
  const beamM = new T.ShaderMaterial({transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: {t: {value: 0}},
    vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'uniform float t;varying vec2 v;void main(){float a=(.22+.45*v.y)*(.85+.15*sin(v.y*60.-t*3.))*(.8+.2*sin(v.x*6.283*3.+t));gl_FragColor=vec4(mix(vec3(1.,.84,.5),vec3(1.,.97,.86),v.y),a);}'});
  const beam = new T.Mesh(new T.CylinderGeometry(1.5, 1.5, 130, 24, 1, true), beamM); beam.position.set(cx, base + 65, cz); edenScene.add(beam);
  // the floating steps
  const stepG = new T.BoxGeometry(1.5, 0.2, 0.85), steps = new T.InstancedMesh(stepG, alabGlow, STEPS), d = new T.Object3D(), P = [];
  for (let i = 0; i < STEPS; i++) { const a = i * 0.32, x = cx + Math.sin(a) * SR, z = cz + Math.cos(a) * SR, y = base + 0.35 + i * RISE;
    d.position.set(x, y - 0.1, z); d.rotation.set(0, a + Math.PI / 2, 0); d.updateMatrix(); steps.setMatrixAt(i, d.matrix); P.push({x, y, z, a}); }
  steps.castShadow = true; edenScene.add(steps);
  const TOP = base + 0.35 + STEPS * RISE;
  const plat = new T.Mesh(new T.CylinderGeometry(5.6, 4.2, 0.5, 40), alabGlow); plat.position.set(cx, TOP - 0.25, cz); edenScene.add(plat);
  const rail = new T.Mesh(new T.TorusGeometry(5.5, 0.07, 6, 64), new T.MeshStandardMaterial({color: '#e9c46a', metalness: 0.7, roughness: 0.3})); rail.rotation.x = Math.PI / 2; rail.position.set(cx, TOP + 0.9, cz); edenScene.add(rail);
  for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; edenScene.add(at(new T.Mesh(new T.CylinderGeometry(0.05, 0.05, 0.9, 5), rail.material), cx + Math.sin(a) * 5.5, TOP + 0.45, cz + Math.cos(a) * 5.5)); }
  // the tunnel of light above: rings narrowing to a blinding end, as in the Ascent of the Blessed
  const tunM = new T.ShaderMaterial({transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, fog: false, uniforms: {t: {value: 0}},
    vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'uniform float t;varying vec2 v;void main(){float r=pow(abs(sin((v.y*14.-t*.6)*3.1416)),6.);float a=.05+.35*r+.25*v.y;gl_FragColor=vec4(mix(vec3(.55,.6,.85),vec3(1.,.96,.85),v.y)*a,a);}'});
  const tun = new T.Mesh(new T.CylinderGeometry(2.2, 16, 70, 40, 1, true), tunM); tun.position.set(cx, TOP + 44, cz); edenScene.add(tun);
  const end = new T.Sprite(new T.SpriteMaterial({map: halo, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false})); end.scale.setScalar(18); end.position.set(cx, TOP + 82, cz); edenScene.add(end);
  // escorts: three climb the steps, four wait at the top, a choir at the foot faces the wrong way
  const ROBES = ['#f4efe2', '#8fb0d8', '#eab0aa', '#f0d9a0'], climbers = [];
  for (let k = 0; k < 3; k++) for (let j = 0; j < 2; j++) { const e = j ? blessed(k % 2 ? 'eve' : 'adam', {robe: ROBES[k], walk: true, scale: 1.05}) : blessed(k % 2 ? 'adam' : 'eve', {walk: true, wings: false}); edenScene.add(e); climbers.push({e, s: k * 23 + 2.2 - j * 2.2}); }      // each soul with an angel a step behind
  for (let i = 0; i < 4; i++) { const a = i / 4 * 6.283 + 0.4, e = blessed(i % 2 ? 'eve' : 'adam', {scale: 1.05, robe: ROBES[i]}); e.position.set(cx + Math.sin(a) * 4.6, TOP, cz + Math.cos(a) * 4.6); e.rotation.y = a + Math.PI; edenScene.add(e); }
  const choir = new T.Group();
  for (let r = 0; r < 2; r++) for (let i = 0; i < 4 - r; i++) { const e = blessed((i + r) % 2 ? 'adam' : 'eve', {scale: 1 - r * 0.08, robe: ROBES[(i + r * 2) % 4]}); e.position.set((i - 1.5 + r * 0.5) * 1.15, 0, r * 1.25); choir.add(e); }
  const ca = Math.atan2(-14, -4);                        // they stand between the shaft and the garden, facing the garden, backs to the light
  choir.position.set(cx - 5.4, base, cz + 3.2); choir.rotation.y = Math.atan2(-1, 0.3); edenScene.add(choir);
  // two colossal figures far off, faint, so you cannot tell how far
  for (const [x, z, s] of [[150, -70, 26], [-160, -30, 30]]) { const m = escortM.clone(), w = wingM.clone(); m.transparent = true; m.opacity = 0.13; m.fog = false; m.depthWrite = false; w.opacity = 0.1; w.fog = false; w.depthWrite = false;
    const e = escort(s, m, w); e.position.set(x, height(Math.max(-100, Math.min(118, x)), z) - 4, z); e.lookAt(0, e.position.y, 0); edenScene.add(e); }
  mark(cx + 7.5, cz + 2, 'The Ascent', 5, () => say('The Ascent', 'A shaft of pale gold light stands on the alabaster. Step into it, or climb the floating steps with the ones who climb them. Nothing here can hurt you.', 6000));
  const choirE = mark(cx - 5.4, cz + 5, 'A choir', 2.6, () => say('A choir', 'They stand in rows, wings folded, singing without a sound. All of them face the garden, with their backs to the light.', 5500));
  A = {cx, cz, base, TOP, P, beamM, tunM, climbers, steps};
}
function ascentThink(dt, t) {
  if (!A) return;
  crowdThink(dt, t); A.beamM.uniforms.t.value = t; A.tunM.uniforms.t.value = t;
  for (const c of A.climbers) {                          // slowly up the steps, and back from the start
    c.s = (c.s + dt * 0.5) % (STEPS - 1); const i = Math.floor(c.s), f = c.s - i, p = A.P[i], q = A.P[Math.min(STEPS - 1, i + 1)];
    const a = p.a + f * 0.32, up = Math.max(0, Math.min(1, (f - 0.3) / 0.4)); c.e.position.set(A.cx + Math.sin(a) * SR, p.y + (q.y - p.y) * up * up * (3 - 2 * up), A.cz + Math.cos(a) * SR); c.e.rotation.y = a + Math.PI / 2;
  }
  if (U && U.riding) { HV.y = null; return; }
  const dx = me.x - A.cx, dz = me.z - A.cz, dist = Math.hypot(dx, dz), ground = height(me.x, me.z);
  let y = HV.y ?? ground;
  const inBeam = dist < 1.45;
  let support = null;
  if (dist < 5.6 && y > A.TOP - 0.7) support = A.TOP;    // the platform
  else { for (const p of A.P) if (Math.hypot(me.x - p.x, me.z - p.z) < 0.95 && p.y <= y + 0.6 && p.y >= y - 0.8) support = Math.max(support ?? -1e9, p.y); }
  if (inBeam && y < A.TOP) { y = Math.min(A.TOP, y + dt * 3.2); if (!HV.toldLift) { HV.toldLift = true; say('The Ascent', 'The light takes your weight. You rise without wanting to, and without any fear.', 4500); } }
  else if (support != null) y = support > y ? Math.min(support, y + dt * 6) : support;
  else y -= dt * 2.1;                                     // walk off anything and you glide down, softly
  if (y <= ground) { HV.y = null; HV.aloft = false; return; }
  HV.y = y; HV.aloft = true;
  camera.position.y = y + 1.65;
  if (y >= A.TOP - 0.01 && !HV.toldTop) { HV.toldTop = true; say('The top of the Ascent', 'The whole garden lies below you like a painting. Above, the tunnel of light goes on, further than anyone can follow. Far off, past the mountains, gates rise into the sky.', 8000); }
}

/* ---- the Edenic Rim ---- */
let mirror = null, cubeCam = null, cubeT = 5, side = 0, watchers = [], orb = null;
function rim() {
  const [cx, cz] = RC, y0 = Math.max(height(cx, cz), height(cx + 5, cz), height(cx - 5, cz), height(cx, cz + 5), height(cx, cz - 5)) + 0.25;
  const basin = new T.Mesh(new T.CylinderGeometry(5.1, 5.4, 0.55, 48), alab); basin.position.set(cx, y0 - 0.2, cz); edenScene.add(basin);
  const lip = new T.Mesh(new T.TorusGeometry(4.6, 0.16, 8, 64), alab); lip.rotation.x = Math.PI / 2; lip.position.set(cx, y0 + 0.1, cz); edenScene.add(lip);
  const rt = new T.WebGLCubeRenderTarget(window.MOBILE ? 128 : 256, {format: T.RGBFormat, encoding: renderer.outputEncoding, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter});
  cubeCam = new T.CubeCamera(0.3, 400, rt); cubeCam.position.set(cx, y0 + 0.4, cz); edenScene.add(cubeCam);
  mirror = new T.Mesh(new T.CircleGeometry(4.5, 64), new T.MeshStandardMaterial({color: '#e8eef2', metalness: 1, roughness: 0.02, envMap: rt.texture}));
  mirror.rotation.x = -Math.PI / 2; mirror.position.set(cx, y0 + 0.08, cz); edenScene.add(mirror);
  // membrane flowers: glass-thin cups on long stems
  const cupG = new T.LatheGeometry([[0, 0], [0.08, 0.02], [0.3, 0.25], [0.48, 0.6], [0.52, 0.75]].map(([a, b]) => new T.Vector2(a, b)), 18);
  const stemM = new T.MeshStandardMaterial({color: '#7c9a6a'});
  for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283 + R(-0.1, 0.1), r = R(5.8, 7.6), x = cx + Math.sin(a) * r, z = cz + Math.cos(a) * r, h = R(1.2, 3.2), gy = height(x, z);
    const st = new T.Mesh(new T.CylinderGeometry(0.025, 0.04, h, 5), stemM); st.position.set(x, gy + h / 2, z); st.rotation.z = R(-0.12, 0.12); edenScene.add(st);
    const col = ['#ffc6d9', '#c8f5e2', '#cfe0ff', '#fff2b8'][i % 4];
    const cup = new T.Mesh(cupG, new T.MeshStandardMaterial({color: col, transparent: true, opacity: 0.42, roughness: 0.1, side: T.DoubleSide, emissive: col, emissiveIntensity: 0.25, depthWrite: false}));
    cup.position.set(x, gy + h, z); cup.scale.setScalar(R(0.7, 1.4)); edenScene.add(cup); STARE.push({o: cup, k: 1, base: cup.scale.x}); }
  // coral arches over the ways in
  const coralM = new T.MeshStandardMaterial({color: '#f19a8a', roughness: 0.7});
  for (const a of [0.6, 2.4, 4.1]) { const x0 = cx + Math.sin(a - 0.28) * 8.4, z0 = cz + Math.cos(a - 0.28) * 8.4, x1 = cx + Math.sin(a + 0.28) * 8.4, z1 = cz + Math.cos(a + 0.28) * 8.4;
    const g0 = height(x0, z0), g1 = height(x1, z1), mid = new T.Vector3((x0 + x1) / 2, Math.max(g0, g1) + 3.6, (z0 + z1) / 2);
    const curve = new T.CatmullRomCurve3([new T.Vector3(x0, g0 - 0.2, z0), new T.Vector3(x0 + (mid.x - x0) * 0.3, mid.y - 1, z0 + (mid.z - z0) * 0.3), mid, new T.Vector3(x1 + (mid.x - x1) * 0.3, mid.y - 1, z1 + (mid.z - z1) * 0.3), new T.Vector3(x1, g1 - 0.2, z1)]);
    const tube = new T.TubeGeometry(curve, 60, 0.32, 8), p = tube.attributes.position, v = new T.Vector3();
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const k = 1 + 0.12 * Math.sin(v.x * 5 + v.y * 7) * Math.cos(v.z * 6); p.setXYZ(i, v.x * 1 + (k - 1) * 0.5, v.y, v.z + (k - 1) * 0.5); }
    tube.computeVertexNormals(); const m = new T.Mesh(tube, coralM); m.castShadow = true; edenScene.add(m);
    for (let k = 0; k < 9; k++) { const q = curve.getPoint(R(0.1, 0.9)); edenScene.add(at(new T.Mesh(new T.SphereGeometry(R(0.12, 0.25), 7, 5), coralM), q.x + R(-0.3, 0.3), q.y + R(-0.2, 0.3), q.z + R(-0.3, 0.3))); } }
  // hollow berries: giant fruit shells, open on one side, to shelter in
  for (const [a, col, r] of [[1.5, '#b8263a', 1.6], [3.3, '#3b4f9e', 1.35], [5.2, '#c33d2f', 1.2]]) {
    const x = cx + Math.sin(a) * 9.6, z = cz + Math.cos(a) * 9.6, sh = new T.Mesh(new T.SphereGeometry(r, 24, 16, 0, Math.PI * 1.45), new T.MeshStandardMaterial({color: col, roughness: 0.35, side: T.DoubleSide}));
    sh.position.set(x, height(x, z) + r * 0.85, z); sh.rotation.y = a + Math.PI * 0.8; sh.castShadow = true; edenScene.add(sh);
    for (let k = 0; k < 30; k++) { const u = R(0, Math.PI * 1.45), w = R(0.3, 2.8); edenScene.add(at(new T.Mesh(new T.SphereGeometry(0.035, 5, 4), new T.MeshStandardMaterial({color: '#f4e2a0'})), x + Math.cos(u + a + Math.PI * 0.8) * Math.sin(w) * r * 1.01, sh.position.y + Math.cos(w) * r * 1.01, z - Math.sin(u + a + Math.PI * 0.8) * Math.sin(w) * r * 1.01)); }
  }
  // the watchers: pale long-necked things with great dark eyes, round the pool. They only turn to look.
  const bodyM = new T.MeshStandardMaterial({color: '#e9e1d4', roughness: 0.7}), eyeM = new T.MeshStandardMaterial({color: '#0b0a10', roughness: 0.05, metalness: 0.3});
  for (let i = 0; i < 6; i++) {
    const a = i / 6 * 6.283 + 0.3, x = cx + Math.sin(a) * 5.4, z = cz + Math.cos(a) * 5.4, g = new T.Group(); g.position.set(x, height(x, z), z);
    const body = new T.Mesh(new T.SphereGeometry(0.32, 12, 9), bodyM); body.scale.set(1, 0.8, 1.35); body.position.y = 0.55; g.add(body);
    for (const [lx, lz] of [[-0.14, 0.2], [0.14, 0.2], [-0.14, -0.2], [0.14, -0.2]]) g.add(at(new T.Mesh(new T.CylinderGeometry(0.025, 0.02, 0.45, 5), bodyM), lx, 0.22, lz));
    const neck = new T.Mesh(new T.CylinderGeometry(0.05, 0.08, 0.7, 7), bodyM); neck.position.set(0, 0.98, 0.25); neck.rotation.x = 0.25; g.add(neck);
    const head = new T.Group(); head.position.set(0, 1.35, 0.33); g.add(head);
    const skull = new T.Mesh(new T.SphereGeometry(0.13, 12, 9), bodyM); skull.scale.set(1, 0.9, 1.2); head.add(skull);
    for (const s of [-1, 1]) head.add(at(new T.Mesh(new T.SphereGeometry(0.055, 10, 8), eyeM), s * 0.075, 0.03, 0.11));
    g.rotation.y = Math.atan2(cx - x, cz - z); edenScene.add(g); watchers.push({g, head, yaw: 0, pitch: 0});
  }
  mark(cx, cz + 5.6, 'The watchers', 3, () => say('The watchers', 'They do not move, or eat, or sing. They only turn their heads to keep you in sight. They seem to mean no harm.', 5500));
  mark(cx, cz, 'The mirror pool', 5.2, () => say('The mirror pool', 'Perfectly still, perfectly clear. In it the sky is a little brighter than the sky above, and you are not quite where you stand.', 6000));
  // the cracked orb
  { const x = cx - 7.2, z = cz - 4.2, y = height(x, z) + 0.85;
    const ped = new T.Mesh(new T.CylinderGeometry(0.22, 0.3, 0.55, 10), alab); ped.position.set(x, y - 0.55, z); edenScene.add(ped);
    const glass = new T.Mesh(new T.SphereGeometry(0.42, 24, 18), new T.MeshStandardMaterial({color: '#dfe9ff', transparent: true, opacity: 0.35, roughness: 0.05, metalness: 0.2})); glass.position.set(x, y, z); edenScene.add(glass);
    const pts = []; let p = new T.Vector3(0, 0.42, 0); for (let i = 0; i < 26; i++) { const n = p.clone().add(new T.Vector3(R(-0.14, 0.14), R(-0.12, 0.02), R(-0.14, 0.14))).setLength(0.425); pts.push(p.clone(), n); if (rnd() < 0.3) { const b = n.clone().add(new T.Vector3(R(-0.1, 0.1), R(-0.1, 0.1), R(-0.1, 0.1))).setLength(0.425); pts.push(n.clone(), b); } p = n; }
    const crack = new T.LineSegments(new T.BufferGeometry().setFromPoints(pts), new T.LineBasicMaterial({color: '#fff1c0'})); crack.position.set(x, y, z); edenScene.add(crack);
    const core = new T.Sprite(new T.SpriteMaterial({map: halo, color: '#ffe8a8', transparent: true, depthWrite: false, blending: T.AdditiveBlending})); core.scale.setScalar(1.1); core.position.set(x, y, z); edenScene.add(core);
    orb = {core, light: at(new T.PointLight('#ffe2a0', 0.6, 4, 2), x, y, z)}; edenScene.add(orb.light);
    mark(x, z, 'A cracked orb', 2, () => say('A cracked orb', 'A glass orb, cracked from the top, light leaking from the crack. Something got out of it. Or something is getting in.', 5500)); }
  // two great ears and a lily: in hell the same ears hold a knife
  { const x = cx + 8.2, z = cz - 5.5, gy = height(x, z), g = new T.Group(); g.position.set(x, gy, z);
    const earM = new T.MeshStandardMaterial({color: '#f0c9b8', roughness: 0.6});
    const earG = new T.LatheGeometry([[0, 0], [0.5, 0.1], [0.78, 0.6], [0.82, 1.2], [0.6, 1.8], [0.25, 2.1], [0, 2.15]].map(([a, b]) => new T.Vector2(a, b)), 20, 0, Math.PI);
    for (const s of [-1, 1]) { const e = new T.Mesh(earG, earM); e.position.set(s * 0.95, 0.1, 0); e.rotation.set(0, s > 0 ? -Math.PI / 2 : Math.PI / 2, s * 0.12); e.scale.set(1, 1, 0.45); e.castShadow = true; g.add(e);
      const fold = new T.Mesh(new T.TorusGeometry(0.5, 0.11, 8, 20, Math.PI * 1.3), earM); fold.position.set(s * 0.9, 1.2, 0.05); fold.rotation.set(0, s > 0 ? -Math.PI / 2 : Math.PI / 2, 1.8); g.add(fold); }
    const stalk = new T.Mesh(new T.CylinderGeometry(0.03, 0.04, 2.6, 6), new T.MeshStandardMaterial({color: '#5f8c4a'})); stalk.position.set(0, 1.3, 0); g.add(stalk);
    const lily = new T.Mesh(new T.LatheGeometry([[0, 0], [0.06, 0.05], [0.18, 0.3], [0.3, 0.55], [0.34, 0.62]].map(([a, b]) => new T.Vector2(a, b)), 6), new T.MeshStandardMaterial({color: '#ffffff', emissive: '#fffbe8', emissiveIntensity: 0.3, side: T.DoubleSide, flatShading: true}));
    lily.position.set(0, 2.55, 0); lily.scale.setScalar(1.3); g.add(lily); g.rotation.y = Math.atan2(cx - x, cz - z); edenScene.add(g);
    STARE.push({o: g, k: 1, base: 1});
    mark(x, z, 'Two great ears', 2.4, () => say('Two great ears', 'Two ears as tall as you, and between them a white lily. You have seen these ears before, somewhere darker, and there they held a knife.', 6000)); }
}
function rimThink(dt, t) {
  if (!mirror) return;
  const d = Math.hypot(me.x - RC[0], me.z - RC[1]);
  cubeT -= dt;
  if (cubeT <= 0 && !cover && d < (side || !(window.QUALITY && (QUALITY.touch || QUALITY.low)) ? 45 : 16) && !HV.aloft) {
    const rt = cubeCam.renderTarget, was = renderer.getRenderTarget(); cubeT = 0.12; mirror.visible = false; rt.texture.generateMipmaps = side === 5; renderer.setRenderTarget(rt, side); renderer.render(edenScene, cubeCam.children[side]); renderer.setRenderTarget(was); mirror.visible = true;
    if (++side > 5) { side = 0; cubeT = window.MOBILE || QUALITY.low ? 1e9 : 20; }
  }
  for (const w of watchers) {                             // turn, slowly, to keep you in sight
    const wp = new T.Vector3(); w.head.getWorldPosition(wp);
    const dx = me.x - wp.x, dz = me.z - wp.z, dy = camera.position.y - wp.y, dd = Math.hypot(dx, dz);
    let want = 0, wantP = 0;
    if (dd < 18) { want = Math.atan2(dx, dz) - w.g.rotation.y; want = Math.atan2(Math.sin(want), Math.cos(want)); want = Math.max(-2.2, Math.min(2.2, want)); wantP = -Math.atan2(dy, dd) * 0.8; }
    w.yaw += (want - w.yaw) * Math.min(1, dt * 1.2); w.pitch += (wantP - w.pitch) * Math.min(1, dt * 1.2);
    w.head.rotation.set(w.pitch, w.yaw, 0);
  }
  if (orb) { orb.core.material.opacity = 0.6 + 0.3 * Math.sin(t * 5.3) * Math.sin(t * 1.7); orb.light.intensity = 0.4 + 0.3 * Math.abs(Math.sin(t * 2.1)); }
}

/* ---- the Feast ---- */
let feast = null;
function feastBuild() {
  const [cx, cz] = FC, gy = height(cx, cz), g = new T.Group(); g.position.set(cx, gy, cz); edenScene.add(g);
  const cloth = new T.MeshStandardMaterial({color: '#f7f1e2', roughness: 0.8}), woodM = new T.MeshStandardMaterial({color: '#6b4a32'});
  const tables = [[0, -2.6, 0, 7], [-3.6, -0.35, Math.PI / 2, 3.4], [3.6, -0.35, Math.PI / 2, 3.4]];
  const fruitParts = [];
  for (const [x, z, r, L] of tables) {
    const tg = new T.Group(); tg.position.set(x, 0, z); tg.rotation.y = r; g.add(tg);
    tg.add(at(new T.Mesh(new T.BoxGeometry(L, 0.08, 1.2), cloth), 0, 0.85, 0));
    tg.add(at(new T.Mesh(new T.BoxGeometry(L + 0.1, 0.4, 1.25), cloth), 0, 0.65, 0));
    for (const lx of [-L / 2 + 0.2, L / 2 - 0.2]) for (const lz of [-0.5, 0.5]) tg.add(at(new T.Mesh(new T.BoxGeometry(0.08, 0.85, 0.08), woodM), lx, 0.42, lz));
    for (let k = 0; k < L * 2.2; k++) {                  // heaped fruit, vessels between
      const fx = R(-L / 2 + 0.3, L / 2 - 0.3), fz = R(-0.4, 0.4), kind = rnd();
      if (kind < 0.25) { const v = new T.Mesh(new T.LatheGeometry([[0, 0], [0.12, 0], [0.14, 0.1], [0.06, 0.28], [0.05, 0.4], [0.09, 0.46]].map(([a, b]) => new T.Vector2(a, b)), 14), new T.MeshStandardMaterial({color: '#e3f0ff', transparent: true, opacity: 0.35, roughness: 0.05}));
        v.position.set(fx, 0.89, fz); tg.add(v); tg.add(at(new T.Mesh(new T.CylinderGeometry(0.11, 0.12, 0.16, 12), new T.MeshStandardMaterial({color: rnd() < 0.5 ? '#7a1430' : '#4a1b5e', roughness: 0.2})), fx, 0.98, fz)); }
      else if (kind < 0.35) { tg.add(at(new T.Mesh(new T.SphereGeometry(0.22, 16, 8, 0, 6.283, Math.PI / 2, Math.PI / 2), new T.MeshStandardMaterial({color: '#e9c46a', metalness: 0.8, roughness: 0.25, side: T.DoubleSide})), fx, 1.11, fz)); }
      else { const col = ['#c8231c', '#e04a2a', '#7a2a7a', '#f2b33a', '#3a6a2a', '#d62a4a'][Math.floor(rnd() * 6)], s = R(0.12, 0.3);
        const f = new T.Mesh(new T.SphereGeometry(s, 12, 9), new T.MeshStandardMaterial({color: col, roughness: 0.35})); f.position.set(fx, 0.89 + s * 0.9, fz); tg.add(f); fruitParts.push(f); }
    }
  }
  // oversized fruits on the grass: a strawberry the size of a man, cherries, a split pomegranate to stand under
  const berryG = new T.LatheGeometry([[0, 0], [0.45, 0.25], [0.8, 0.9], [0.85, 1.4], [0.6, 1.85], [0, 2.0]].map(([a, b]) => new T.Vector2(a, b)), 24);
  const berry = new T.Mesh(berryG, new T.MeshStandardMaterial({color: '#d4202a', roughness: 0.3})); berry.position.set(-5.4, 0, -4.2); berry.rotation.z = 0.25; berry.castShadow = true; g.add(berry);
  for (let k = 0; k < 70; k++) { const yy = R(0.2, 1.8), a = rnd() * 6.283, rr = 0.86 * Math.sin(Math.min(Math.PI, yy / 2 * Math.PI) * 0.9 + 0.3); berry.add(at(new T.Mesh(new T.SphereGeometry(0.03, 4, 3), new T.MeshStandardMaterial({color: '#f4d36a'})), Math.cos(a) * rr, yy, Math.sin(a) * rr)); }
  berry.add(at(new T.Mesh(new T.ConeGeometry(0.6, 0.35, 7), new T.MeshStandardMaterial({color: '#3f7a2a', flatShading: true})), 0, 2.05, 0));
  STARE.push({o: berry, k: 1, base: 1});
  if (window.PERF && PERF.merge) { PERF.merge(berry); g.children.forEach(c => { if (c.isGroup) PERF.merge(c, new Set(fruitParts)); }); }   // fewer draw calls: the fruit that grows stays apart
  for (const [x, z] of [[5.6, -3.6], [6.3, -2.7]]) { const c = new T.Mesh(new T.SphereGeometry(0.75, 20, 14), new T.MeshStandardMaterial({color: '#8e0f1c', roughness: 0.15})); c.position.set(x, 0.72, z); c.castShadow = true; g.add(c); }
  const cs = new T.CatmullRomCurve3([new T.Vector3(5.6, 1.4, -3.6), new T.Vector3(5.9, 3.2, -3.5), new T.Vector3(6.3, 1.4, -2.7)]); g.add(new T.Mesh(new T.TubeGeometry(cs, 20, 0.06, 6), new T.MeshStandardMaterial({color: '#4f6b2a'})));
  const P0 = -0.175 * Math.PI, PL = 1.35 * Math.PI;      // a shell, its open side towards the tables
  const pom = new T.Mesh(new T.SphereGeometry(3.1, 32, 20, P0, PL, 0, Math.PI * 0.72), new T.MeshStandardMaterial({color: '#b5302e', roughness: 0.5, side: T.DoubleSide}));
  pom.position.set(0, 0.7, 4.6); g.add(pom); pom.castShadow = true;
  const arils = new T.InstancedMesh(new T.SphereGeometry(0.09, 6, 5), new T.MeshStandardMaterial({color: '#e01f4a', roughness: 0.1, emissive: '#3a0010'}), 220), dm = new T.Object3D();
  for (let i = 0; i < 220; i++) { const u = R(P0, P0 + PL), w = R(0.08, Math.PI * 0.68); dm.position.set(-Math.cos(u) * Math.sin(w) * 2.95, 0.7 + Math.cos(w) * 2.95, 4.6 + Math.sin(u) * Math.sin(w) * 2.95); dm.updateMatrix(); arils.setMatrixAt(i, dm.matrix); }
  g.add(arils);
  const e = mark(cx, cz - 2.6, 'The feast  ·  E to eat', 2.6, eatFeast); mark(cx, cz + 4.6, 'A pomegranate pavilion', 3, () => say('A pomegranate pavilion', 'A pomegranate split open and big enough to stand in. The seeds glisten overhead like a red ceiling.', 4500));
  feast = {g, fruit: fruitParts, grow: 1, entry: e};
}
function eatFeast() {
  audio();
  const G = window.GAME; if (!G || !G.setSin) return;
  if (G.sin >= G.max) { say('The feast', 'You cannot fit another bite, and still the table is full.', 3500); return; }
  G.eaten = (G.eaten || 0) + 1; G.setSin(G.sin + 1); G.shake = 0.4;
  feast.grow = Math.min(1.8, feast.grow + 0.12); for (const f of feast.fruit) f.scale.setScalar(feast.grow);   // the more you take, the more there is
  tone(330, 0.3, 0.08, 'triangle'); tone(495, 0.4, 0.06, 'triangle', 0.08);
  const lines = ['You eat. Where you took, the dish is full again, and fuller.', 'Sweet, and sweeter. The fruit on the table is bigger than it was.', 'No one is watching. No one needs to.', 'The table never empties. That should frighten you more than it does.'];
  say('The feast', lines[Math.min(lines.length - 1, Math.floor(feast.grow * 5 - 5))] + (G.off ? '' : `<br><small>Gluttony ${G.sin}</small>`), 4500);
}

/* ---- the Reliquary Horizon: gates beyond the mountains, rising tier on tier ---- */
function horizon() {
  const tierM = c => new T.MeshBasicMaterial({color: c, fog: false, transparent: true, opacity: 0.85});
  const g = new T.Group();
  for (let k = 0; k < 10; k++) {
    const s = 26 * Math.pow(0.74, k), z = -290 - k * 34, y = 40 + k * 22 + (1 - Math.pow(0.74, k)) * 40, x = 12 + k * 3;
    const col = new T.Color('#f3d9d6').lerp(new T.Color('#cfdcf2'), k / 10).getStyle();
    const m = tierM(col);
    for (const sx of [-1, 1]) { g.add(at(new T.Mesh(new T.CylinderGeometry(0.16 * s, 0.2 * s, 1.6 * s, 10), m), x + sx * 0.75 * s, y + 0.8 * s, z));
      g.add(at(new T.Mesh(new T.ConeGeometry(0.22 * s, 0.9 * s, 10), m), x + sx * 0.75 * s, y + 2.05 * s, z)); }
    const arch = new T.Mesh(new T.TorusGeometry(0.75 * s, 0.1 * s, 6, 24, Math.PI), m); arch.position.set(x, y + 1.6 * s, z); g.add(arch);
    g.add(at(new T.Mesh(new T.ConeGeometry(0.12 * s, 1.2 * s, 8), m), x, y + 2.75 * s, z));
    g.add(at(new T.Mesh(new T.BoxGeometry(2.2 * s, 0.12 * s, 0.6 * s), m), x, y, z));
  }
  const glow = new T.Sprite(new T.SpriteMaterial({map: halo, color: '#fff4d8', transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false})); glow.scale.setScalar(60); glow.position.set(42, 300, -640); g.add(glow);
  edenScene.add(g);
}

/* ---- the bird with the golden key ---- */
let keyBird = null;
function keyBirdBuild() {
  const g = new T.Group(), white = new T.MeshStandardMaterial({color: '#fbf8f2', roughness: 0.6});
  const body = new T.Mesh(new T.SphereGeometry(0.16, 10, 8), white); body.scale.set(0.8, 0.8, 1.6); g.add(body);
  g.add(at(new T.Mesh(new T.SphereGeometry(0.09, 8, 6), white), 0, 0.08, 0.25));
  const wings = [-1, 1].map(s => { const w = new T.Mesh(new T.PlaneGeometry(0.55, 0.22), new T.MeshStandardMaterial({color: '#ffffff', side: T.DoubleSide})); w.geometry.translate(s * 0.28, 0, 0); g.add(w); return w; });
  const gold = new T.MeshStandardMaterial({color: '#e9c46a', metalness: 0.85, roughness: 0.25, emissive: '#3a2a08'});
  const key = new T.Group(); key.add(at(new T.Mesh(new T.TorusGeometry(0.06, 0.016, 6, 14), gold), 0, 0, 0)); key.add(at(new T.Mesh(new T.CylinderGeometry(0.013, 0.013, 0.26, 5), gold), 0, -0.19, 0));
  key.add(at(new T.Mesh(new T.BoxGeometry(0.05, 0.03, 0.012), gold), 0.03, -0.28, 0)); key.add(at(new T.Mesh(new T.BoxGeometry(0.035, 0.02, 0.012), gold), 0.025, -0.24, 0));
  key.position.set(0, -0.08, 0.32); key.rotation.x = 0.3; g.add(key);
  edenScene.add(g); keyBird = {g, wings, state: 'fly', t: 0, perch: null, entry: null};
}
function keyBirdThink(dt, t) {
  if (!keyBird) return;
  const b = keyBird; b.t += dt;
  if (b.state === 'fly') {
    const a = t * 0.22, r = 10 + 3 * Math.sin(t * 0.13), x = Math.sin(a) * r, z = -24 + Math.cos(a) * r, y = 13 + 2 * Math.sin(t * 0.5);
    const nx = Math.sin(a + 0.05) * r, nz = -24 + Math.cos(a + 0.05) * r;
    b.g.position.set(x, y, z); b.g.rotation.set(0, Math.atan2(nx - x, nz - z), -0.3);
    const f = Math.sin(t * 9) * 0.7; b.wings[0].rotation.z = f; b.wings[1].rotation.z = -f;
    if (b.t > 50 && A) { b.state = 'toPerch'; b.t = 0; b.from = b.g.position.clone(); b.perch = new T.Vector3(A.cx + 5.5, A.TOP + 0.95, A.cz); }
  } else if (b.state === 'toPerch' || b.state === 'back') {
    const k = Math.min(1, b.t / 9), s = k * k * (3 - 2 * k), to = b.state === 'toPerch' ? b.perch : new T.Vector3(0, 13, -14);
    b.g.position.lerpVectors(b.from, to, s); b.g.position.y += Math.sin(k * Math.PI) * 6;
    b.g.rotation.set(0, Math.atan2(to.x - b.from.x, to.z - b.from.z), 0); const f = Math.sin(t * 9) * 0.7; b.wings[0].rotation.z = f; b.wings[1].rotation.z = -f;
    if (k >= 1) { if (b.state === 'toPerch') { b.state = 'perch'; b.t = 0; b.entry = {g: b.g, name: 'A bird with a golden key', r: 2.6, use: () => {
      say('A bird with a golden key', 'It holds a small golden key in its beak and lets you come quite close. Then it looks past you, towards the mountains, and does not give it up.', 6000); b.t = Math.max(b.t, 16); }}; named.push(b.entry); }
      else { b.state = 'fly'; b.t = 0; } }
  } else if (b.state === 'perch') {
    b.wings[0].rotation.z = 1.2; b.wings[1].rotation.z = -1.2; b.g.rotation.y += Math.sin(t * 0.7) * dt * 0.5;
    if (b.t > 22) { b.state = 'back'; b.t = 0; b.from = b.g.position.clone(); if (b.entry) { named.splice(named.indexOf(b.entry), 1); b.entry = null; } }
  }
}

/* ---- staring: some things grow if you look at them too long ---- */
const STARE = [];
const fwd = new T.Vector3(), to = new T.Vector3(), wp = new T.Vector3();
let toldStare = false;
function stareThink(dt) {
  camera.getWorldDirection(fwd);
  for (const s of STARE) {
    s.o.getWorldPosition(wp); to.subVectors(wp, camera.position); const d = to.length(); to.normalize();
    const looking = d < 22 && fwd.dot(to) > 0.996;
    s.held = looking ? (s.held || 0) + dt : 0;
    const want = s.held > 2.2 ? 2.4 : 1;
    s.k += (want - s.k) * Math.min(1, dt * (want > s.k ? 0.18 : 0.6));
    s.o.scale.setScalar(s.base * s.k);
    if (s.k > 1.5 && !toldStare) { toldStare = true; say('…', 'Did it just grow? Look away, and it is only what it was.', 4000); }
  }
}

let ready = false;
HV.tick = (dt, t) => {
  if (!ready) { if (!window.KIND || !window.GAME) return; ready = true; ascent(); rim(); feastBuild(); horizon(); keyBirdBuild();
    if (Q.has('ascent')) { me.x = AC0[0] + 1; me.z = AC0[1] + 9; me.yaw = 0; }
    if (Q.has('top')) { HV.y = A.TOP; me.x = AC0[0] + 3.5; me.z = AC0[1] + 1; me.yaw = Math.PI * 0.75; } }   // tests
  if (HELL.in || (window.SANCTUARY && SANCTUARY.in) || (window.WATER && WATER.inGrotto)) return;
  ascentThink(dt, t); rimThink(dt, t); keyBirdThink(dt, t); stareThink(dt);
};
})();
