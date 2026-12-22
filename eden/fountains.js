/* ---------- running water: jets from the Fountain of Life arcing into its lake, two small pink fountains in the meadow,
   and a waterfall down a blue rock at the back of the garden, with a pool, mist, and animals come to drink.
   Loaded after the page's main script and uses its globals. ---------- */
(() => {
const F = window.FOUNTAINS = {};
const DROP = new T.PointsMaterial({color: '#e4f6ff', size: 0.09, transparent: true, opacity: 0.85, depthWrite: false});
const ripples = [];
const RING = new T.RingGeometry(0.85, 1, 24);
function ripple(x, y, z) {
  let r = ripples.find(q => q.life <= 0);
  if (!r) { if (ripples.length > 60) return; r = {m: new T.Mesh(RING, new T.MeshBasicMaterial({color: '#f2fbff', transparent: true, opacity: 0.5, depthWrite: false})), life: 0}; r.m.rotation.x = -Math.PI / 2; edenScene.add(r.m); ripples.push(r); }
  r.m.position.set(x, y + 0.02, z); r.life = 1; r.m.visible = true;
}
/* a jet: droplets thrown from a point along a parabola */
function makeJet(from, dir, speed, n, spread, landY) {
  const pos = new Float32Array(n * 3), geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3));
  const pts = new T.Points(geo, DROP); pts.frustumCulled = false; edenScene.add(pts);
  const j = {pts, pos, d: [], from: from.clone(), dir: dir.clone().normalize(), speed, spread, landY};
  for (let i = 0; i < n; i++) {                          // start each drop somewhere along its arc, so the jet is full at once
    const q = {t: 0, v: new T.Vector3()}; launch(j, q); const tau = Math.random() * 1.2;
    q.x += q.v.x * tau; q.y += q.v.y * tau - 4.9 * tau * tau; q.z += q.v.z * tau; q.v.y -= 9.8 * tau; q.t = tau; j.d.push(q);
  }
  return j;
}
function launch(j, q) {
  q.t = 0; q.v.copy(j.dir).multiplyScalar(j.speed * (0.92 + Math.random() * 0.16));
  q.v.x += (Math.random() - 0.5) * j.spread; q.v.z += (Math.random() - 0.5) * j.spread; q.v.y += (Math.random() - 0.5) * j.spread * 0.5;
  q.x = j.from.x; q.y = j.from.y; q.z = j.from.z;
}
function jetThink(j, dt) {
  for (let i = 0; i < j.d.length; i++) {
    const q = j.d[i]; q.t += dt;
    if (q.t > 3 || q.y < j.landY) {                       // fallen: splash and start again at the spout
      if (q.y < j.landY && Math.random() < 0.08) ripple(q.x, j.landY, q.z);
      launch(j, q);
    }
    q.v.y -= 9.8 * dt; q.x += q.v.x * dt; q.y += q.v.y * dt; q.z += q.v.z * dt;
    j.pos[i * 3] = q.x; j.pos[i * 3 + 1] = q.y; j.pos[i * 3 + 2] = q.z;
  }
  j.pts.geometry.attributes.position.needsUpdate = true;
}
const jets = [];

/* ---------- the small pink fountains ---------- */
function pinkFountain(x, z, name) {
  const g = new T.Group(), y = height(x, z);
  const flesh = new T.MeshStandardMaterial({color: '#e9a7a4', roughness: 0.55}), dark = new T.MeshStandardMaterial({color: '#c9807e', roughness: 0.6});
  const water = new T.MeshStandardMaterial({color: '#9fd6e6', roughness: 0.08, metalness: 0.1, transparent: true, opacity: 0.85});
  const bowl = new T.Mesh(new T.LatheGeometry([[0, 0], [1.6, 0.05], [1.9, 0.5], [1.75, 0.62], [1.5, 0.3], [0, 0.32]].map(p => new T.Vector2(...p)), 32), flesh); g.add(bowl);
  const pool = new T.Mesh(new T.CircleGeometry(1.55, 32), water); pool.rotation.x = -Math.PI / 2; pool.position.y = 0.5; g.add(pool);
  const stem = new T.Mesh(new T.LatheGeometry([[0.35, 0], [0.22, 0.6], [0.3, 1.2], [0.55, 1.45], [0.2, 1.6], [0.16, 2.3], [0.42, 2.55], [0, 2.75]].map(p => new T.Vector2(...p)), 18), flesh); stem.position.y = 0.3; g.add(stem);
  for (let i = 0; i < 6; i++) { const sp = new T.Mesh(new T.ConeGeometry(0.06, 0.55, 5), dark); const a = i / 6 * 6.28; sp.position.set(Math.cos(a) * 0.4, 1.75, Math.sin(a) * 0.4); sp.rotation.set(Math.sin(a) * 0.9, 0, -Math.cos(a) * 0.9); g.add(sp); }
  const knob = new T.Mesh(new T.SphereGeometry(0.22, 14, 10), dark); knob.position.y = 3.1; g.add(knob);
  g.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
  g.position.set(x, y - 0.05, z); edenScene.add(g);
  named.push({g, name, r: 1.9});
  for (let i = 0; i < 5; i++) {                           // jets from the crown into the bowl
    const a = i / 5 * 6.28 + 0.3;
    jets.push(makeJet(new T.Vector3(x, y + 2.9, z), new T.Vector3(Math.cos(a) * 0.55, 1, Math.sin(a) * 0.55), 2.9, 70, 0.25, y + 0.45));
  }
}

/* ---------- the waterfall ---------- */
const fallMat = new T.ShaderMaterial({transparent: true, depthWrite: false, side: T.DoubleSide, fog: true,
  uniforms: T.UniformsUtils.merge([T.UniformsLib.fog, {t: {value: 0}}]),
  vertexShader: '#include <fog_pars_vertex>\nvarying vec2 v;void main(){v=uv;vec4 mvPosition=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mvPosition;\n#include <fog_vertex>\n}',
  fragmentShader: '#include <fog_pars_fragment>\nuniform float t;varying vec2 v;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}' +
    'float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}' +
    'void main(){vec2 q=vec2(v.x*9.,v.y*3.+t*2.6);float s=n(q)*.6+n(q*2.3+4.)*.4;float edge=smoothstep(0.,.12,v.x)*smoothstep(1.,.88,v.x);' +
    'float a=(.45+.55*s)*edge;vec3 c=mix(vec3(.55,.75,.85),vec3(.97,1.,1.),s);gl_FragColor=vec4(c,a*.92);\n#include <fog_fragment>\n}'});
let fall = null;
function makeWaterfall() {
  const K = window.KIND || {}, mt = (K.bluemountains || [])[0]; if (!mt) return null;
  const x = 37, z = -84, base = height(x, z);
  const rock = mt.clone(true); const s = 26 / 62; rock.scale.multiplyScalar(s); rock.position.set(x, height(x, z - 4) - 1, z - 4); rock.rotation.y = 0.4; edenScene.add(rock);
  rock.updateMatrixWorld(true); const bb = new T.Box3().setFromObject(rock);
  // find the rock's face by casting rays at it, and hang the falling water just in front of it
  const pts = [], v = new T.Vector3();                     // the rock's vertices in the world (its data is quantized, so rays miss it)
  rock.traverse(o => { if (!o.isMesh) return; const p = o.geometry.attributes.position;
    for (let i = 0; i < p.count; i += 2) { v.set(comp(p, i, 0), comp(p, i, 1), comp(p, i, 2)).applyMatrix4(o.matrixWorld); if (Math.abs(v.x - x) < 1.6) pts.push(v.y, v.z); } });
  const face = y => { let best = null; for (let i = 0; i < pts.length; i += 2) if (Math.abs(pts[i] - y) < 0.8 && (best === null || pts[i + 1] > best)) best = pts[i + 1]; return best; };
  let top = base + 13; while (top > base + 4 && face(top) === null) top -= 1;
  const h = top - base, N = 14, geo = new T.PlaneGeometry(2.6, h, 1, N), gp = geo.attributes.position;
  let lastZ = z;
  const rowZ = []; for (let r = 0; r <= N; r++) { const y = base + h - r / N * h, fz = face(Math.max(base + 0.5, y)); lastZ = fz === null ? lastZ : fz; rowZ.push(lastZ + 0.35); }
  for (let i = 0; i < gp.count; i++) { const r = Math.round((h / 2 - gp.getY(i)) / h * N); gp.setXYZ(i, x + gp.getX(i), base + gp.getY(i) + h / 2, rowZ[r]); }
  gp.needsUpdate = true; geo.computeVertexNormals();
  const sheet = new T.Mesh(geo, fallMat); edenScene.add(sheet);
  const front = rowZ[N];
  // the pool at its foot: a basin of stone built up on its downhill side, since the ground slopes
  const pz = front + 3.4, poolY = height(x, pz) + 0.2, R = 3.3;
  const stone = new T.MeshStandardMaterial({color: '#55667a', roughness: 0.95, flatShading: true});
  const wall = new T.Mesh(new T.CylinderGeometry(R + 0.1, R + 0.5, 8, 40, 1, true), stone); wall.position.set(x, poolY - 3.95, pz); wall.receiveShadow = true; edenScene.add(wall);
  const pool = new T.Mesh(new T.CircleGeometry(R + 0.1, 40), new T.MeshStandardMaterial({color: '#4f8fa3', roughness: 0.05, metalness: 0.2, transparent: true, opacity: 0.92}));
  pool.rotation.x = -Math.PI / 2; pool.position.set(x, poolY, pz); edenScene.add(pool);
  for (let i = 0; i < 40; i++) { const a = i / 40 * 6.28, r = new T.Mesh(new T.DodecahedronGeometry(0.14 + Math.random() * 0.16, 0), stone);
    r.position.set(x + Math.cos(a) * (R + 0.15), poolY + 0.05, pz + Math.sin(a) * (R + 0.15)); r.rotation.set(Math.random() * 3, Math.random() * 3, 0); r.scale.y = 0.7; r.castShadow = true; edenScene.add(r); }
  river(x, pz + R - 0.3, poolY);
  // foam where it lands
  jets.push(makeJet(new T.Vector3(x, poolY + 0.05, front + 0.6), new T.Vector3(0, 1, 0.8), 2.0, 180, 2.0, poolY));
  jets.push(makeJet(new T.Vector3(x, top - 0.3, rowZ[0] + 0.3), new T.Vector3(0, 0.2, 1), 1.2, 90, 0.8, poolY));   // spray from the lip
  const mist = [];
  named.push({g: sheet, name: 'The waterfall', r: 2.5});
  // animals come to the water: herons and egrets at the edge, ducks on the pool, a white deer nearby (the ibex walks there by himself: beasts.js)
  const put = (k, dx, dz, h, yaw, onWater) => {
    const src = (K[k] || [])[0]; if (!src) return;
    const c = src.clone(true); c.scale.multiplyScalar(h); const px = x + dx, pz2 = pz + dz;
    c.position.set(px, onWater ? poolY - 0.04 : height(px, pz2), pz2); c.rotation.set(0, yaw, 0); edenScene.add(c);
  };
  put('heron', -3.8, 1.5, 1, 1.2); put('egret', 4.1, 0.6, 1.1, -1.8); put('egret3', 3.4, 2.8, 1, -2.4);
  put('duck', -1, 0.5, 1, 0.8, true); put('duck', 1.4, -1, 0.9, 2.6, true);
  put('whitedeer', 6.8, 4, 1, -2.2); put('rabbit', -5, 6.5, 1, 0.3); put('frog', 2.6, 4.4, 1, 3);
  return {sheet, mist, x, front, poolY, pz, top};
}

/* ---------- the river: from the waterfall pool it winds down the meadow, past the lake of the fountain,
   to a spring at the foot of the dragon tree, the Tree of Life ---------- */
const flowTex = (() => {
  const c = document.createElement('canvas'); c.width = 64; c.height = 256; const x = c.getContext('2d');
  x.fillStyle = '#5ea6bd'; x.fillRect(0, 0, 64, 256);
  for (let i = 0; i < 70; i++) { x.strokeStyle = `rgba(235,250,255,${0.15 + Math.random() * 0.35})`; x.lineWidth = 1 + Math.random() * 1.5;
    const px = Math.random() * 64, py = Math.random() * 256, l = 8 + Math.random() * 22; x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + 3, py + l / 2, px, py + l); x.stroke(); }
  const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.encoding = T.sRGBEncoding; return t;
})();
const TREE = [-14, 5];
function river(sx, sz, sy) {
  const path = [[sx, sz], [sx - 2, sz + 8], [31, -54], [25, -45], [21, -35], [18.5, -24], [17.5, -14], [12, -5], [4, 1], [-4, 3.5], [TREE[0] + 3.2, TREE[1] + 0.6]];
  const curve = new T.CatmullRomCurve3(path.map(([x, z]) => new T.Vector3(x, 0, z)), false, 'centripetal');
  const N = 400, L = curve.getLength(), pos = [], uv = [], idx = [];
  for (let i = 0; i <= N; i++) {
    const u = i / N, p = curve.getPointAt(u), tg = curve.getTangentAt(u), nx = -tg.z, nz = tg.x;
    const half = 0.6 + 0.35 * Math.sin(u * 23) * 0.5 + u * 0.5;          // narrow at the falls, broadening as it goes, swelling and pinching
    for (const s of [-1, 1]) { const x = p.x + nx * half * s, z = p.z + nz * half * s;
      pos.push(x, i === 0 ? sy + 0.02 : Math.min(sy + 0.02, height(x, z) + 0.07), z); uv.push((s + 1) / 2, u * L / 5); }
    if (i < N) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
  }
  const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
  const mat = new T.MeshStandardMaterial({map: flowTex, roughness: 0.08, metalness: 0.15, transparent: true, opacity: 0.9, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2});
  const m = new T.Mesh(geo, mat); m.receiveShadow = true; edenScene.add(m);
  const pts = []; for (let i = 0; i <= 200; i++) { const u = i / 200, p = curve.getPointAt(u); pts.push([p.x, p.z, 0.6 + u * 0.5 + 0.2]); }
  F.riverDist = (x, z) => { let b = 1e9; for (const [px, pz, h] of pts) b = Math.min(b, Math.hypot(px - x, pz - z) - h); return Math.max(0, b); };
  F.inRiver = (x, z, m = 0.4) => pts.some(([px, pz, h]) => (px - x) ** 2 + (pz - z) ** 2 < (h + m) ** 2);   // the walkers keep out of it
  // pebbles along its banks
  const peb = new T.MeshStandardMaterial({color: '#8a8f86', roughness: 0.9, flatShading: true}), pg = new T.DodecahedronGeometry(0.12, 0);
  for (let i = 0; i < 160; i++) { const u = Math.random(), p = curve.getPointAt(u), tg = curve.getTangentAt(u), s = Math.random() < 0.5 ? -1 : 1, off = 0.75 + u * 0.5 + Math.random() * 0.3;
    const px = p.x - tg.z * off * s, pz = p.z + tg.x * off * s, r = new T.Mesh(pg, peb); r.position.set(px, height(px, pz) + 0.03, pz); r.scale.set(1 + Math.random(), 0.5, 1 + Math.random()); r.rotation.y = Math.random() * 3; edenScene.add(r); }
  // the spring at the foot of the Tree of Life, bubbling
  const ty = height(TREE[0] + 3.2, TREE[1] + 0.6);
  const spring = new T.Mesh(new T.CircleGeometry(1.7, 32), new T.MeshStandardMaterial({map: flowTex, roughness: 0.05, metalness: 0.2, transparent: true, opacity: 0.92, polygonOffset: true, polygonOffsetFactor: -3}));
  spring.rotation.x = -Math.PI / 2; spring.position.set(TREE[0] + 3.4, ty + 0.09, TREE[1] + 0.7); edenScene.add(spring);
  for (let i = 0; i < 18; i++) { const a = i / 18 * 6.28, r = new T.Mesh(pg, peb); r.scale.setScalar(1.6 + Math.random()); r.position.set(spring.position.x + Math.cos(a) * 1.8, ty + 0.05, spring.position.z + Math.sin(a) * 1.8); edenScene.add(r); }
  jets.push(makeJet(new T.Vector3(spring.position.x, ty + 0.1, spring.position.z), new T.Vector3(0, 1, 0), 1.6, 40, 0.6, ty + 0.08));
  named.push({g: spring, name: 'The spring of the Tree of Life', r: 2});
  rivers.push(mat);
}
const rivers = [];

/* ---------- jets from the Fountain of Life ---------- */
function lifeJets() {
  const cy = 3.85, cz = -23.2;                             // its pink sphere, measured from the model
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * 6.28 + 0.2, r = 2.9;
    jets.push(makeJet(new T.Vector3(Math.cos(a) * r, cy + 1.2, cz + Math.sin(a) * r), new T.Vector3(Math.cos(a), 0.55, Math.sin(a)), 4.6, 90, 0.35, WATER_Y));
  }
  for (const s of [-1, 1]) jets.push(makeJet(new T.Vector3(s * 1.4, 8.6, -23.6), new T.Vector3(s, 0.35, 0.25), 3.6, 90, 0.2, WATER_Y));   // two high arcs, as in the painting
}

/* ---------- the roar of the waterfall and the splash of the fountains ---------- */
let roar = null;
function startRoar() {
  if (roar || !audio() || !noiseBuf) return;
  const n = AC.createBufferSource(); n.buffer = noiseBuf; n.loop = true;
  const lp = AC.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900;
  const g = AC.createGain(); g.gain.value = 0; n.connect(lp); lp.connect(g); g.connect(AC.destination); n.start();
  roar = g;
}

let ready = false;
F.tick = (dt, t) => {
  if (!ready) {
    const K = window.KIND || {};
    if (!K.bluemountains || !K.heron || !K.duck) return;
    ready = true; lifeJets();
    pinkFountain(15.5, 1.5, 'A pink fountain'); pinkFountain(-24, 12, 'A pink fountain');
    fall = makeWaterfall();
    if (Q.has('falldebug')) { const row = []; for (let z = -50; z >= -100; z -= 5) row.push(z + ':' + height(37, z).toFixed(1) + (onLand(37, z) ? '' : 'w')); console.log('FALL ' + row.join(' ') + ' | ' + (fall ? [fall.front, fall.poolY, fall.top].map(v => v.toFixed(1)).join(',') : 'none')); }
  }
  if (HELL.in || (window.WATER && WATER.inGrotto)) { if (roar) roar.gain.value = 0; return; }
  for (const j of jets) jetThink(j, dt);
  for (const r of ripples) if (r.life > 0) { r.life -= dt * 1.2; r.m.scale.setScalar(0.2 + (1 - r.life) * 0.8); r.m.material.opacity = 0.5 * Math.max(0, r.life); if (r.life <= 0) r.m.visible = false; }
  if (fall) {
    fallMat.uniforms.t.value = t;
    flowTex.offset.y = -t * 0.35;                         // the river runs downhill toward the tree
    for (const m of fall.mist) { m.t += dt; if (m.t > 3) m.t = 0; const k = m.t / 3;
      m.m.position.set(fall.x + Math.sin(m.t * 3 + m.m.id) * 1.6, fall.poolY + 0.3 + k * 2.2, fall.front + 0.8 + Math.cos(m.m.id) * 0.8); m.m.scale.setScalar(0.6 + k * 1.4); m.m.material.opacity = 0.2 * (1 - k); }
    startRoar();
    if (roar) { const d = Math.hypot(me.x - fall.x, me.z - fall.pz); roar.gain.value = 0.22 * Math.max(0, 1 - d / 40) ** 2; }
  }
};
})();
