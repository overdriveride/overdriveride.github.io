/* ---------- the crystal mountains and their dark side.
   The massif itself is ground (MASSIF, massifH in the main script). This dresses it: loose crags and boulders, crystals growing from
   the walls of the gorge, the dark hollow behind the peaks where the light fails, crystals glow and bats hang from the rock.
   Seven great crystals are hidden there to find (E or Use), remembered between visits: something else in the garden waits for them.
   The bats wake when you come into the hollow, pour out in a whirl and settle again. ---------- */
(() => {
const MT = window.MOUNTAINS = {};
const rnd = (() => { let q = 4242; return () => ((q = (q * 9301 + 49297) % 233280) / 233280); })(), R = (a, b) => a + rnd() * (b - a);
const [HX, HZ, HR] = MASSIF.hollow;
const dummy = new T.Object3D();
const grad = (x, z) => { const e = 0.6; return [(massifH(x + e, z) - massifH(x - e, z)) / (2 * e), (massifH(x, z + e) - massifH(x, z - e)) / (2 * e)]; };

/* ---- crags: angular boulders on the slopes and at the foot of the walls ---- */
function crags() {
  const geo = new T.DodecahedronGeometry(1, 1), p = geo.attributes.position, v = new T.Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const k = 0.75 + 0.5 * Math.abs(Math.sin(v.x * 4.1 + v.y * 2.3) * Math.cos(v.z * 3.7)); p.setXYZ(i, v.x * k, v.y * k * 0.8, v.z * k); }
  geo.computeVertexNormals();
  const mat = new T.MeshStandardMaterial({color: '#ffffff', roughness: 0.95, flatShading: true});
  const spots = [];
  for (let i = 0; i < 900 && spots.length < 150; i++) {
    const x = R(-112, -56), z = R(-104, -38), m = massifH(x, z);
    if (m < 0.6 || m > 18) continue;
    spots.push([x, z, m]);
  }
  const im = new T.InstancedMesh(geo, mat, spots.length), col = new T.Color();
  spots.forEach(([x, z, m], i) => { const s = R(0.5, 1.6) * (m > 6 ? 1.8 : 1);
    dummy.position.set(x, height(x, z) - s * 0.3, z); dummy.rotation.set(R(0, 3), R(0, 6), R(0, 3)); dummy.scale.set(s * R(0.8, 1.4), s, s * R(0.8, 1.3)); dummy.updateMatrix(); im.setMatrixAt(i, dummy.matrix);
    im.setColorAt(i, col.set(rnd() < 0.5 ? '#3a4b5e' : '#55697e').multiplyScalar(1 - smooth(12, 4, Math.hypot(x - HX, z - HZ)) * 0.4)); });
  im.castShadow = im.receiveShadow = true; edenScene.add(im);
}

/* ---- crystals ---- */
const crystalGeo = (() => { const g = new T.LatheGeometry([[0, 0], [0.5, 0.05], [0.5, 1], [0, 1.75]].map(([a, b]) => new T.Vector2(a, b)), 6); g.computeVertexNormals(); return g; })();
const TONES = ['#b48cff', '#7fe8ff', '#ff9ad5', '#d9f6ff'];
const cMats = TONES.map(c => new T.MeshStandardMaterial({color: c, emissive: c, emissiveIntensity: 0.25, roughness: 0.12, metalness: 0.1, transparent: true, opacity: 0.82, flatShading: true}));
function wallSpot(tries, test) {
  for (let i = 0; i < tries; i++) {
    const x = R(-104, -60), z = R(-100, -40), m = massifH(x, z);
    if (m < 0.5 || m > 3.5 || !test(x, z)) continue;
    const [gx, gz] = grad(x, z), gl = Math.hypot(gx, gz) || 1;
    return [x, z, -gx / gl, -gz / gl];                 // a spot at the foot of a wall, and the way out from it
  }
  return null;
}
function cluster(lists, x, z, nx, nz, size) {
  const y = height(x, z), n = 3 + Math.floor(rnd() * 5), tone = Math.floor(rnd() * TONES.length);
  const out = Math.atan2(nx, nz);
  for (let i = 0; i < n; i++) {
    const s = size * R(0.35, 1), t = (rnd() < 0.7 ? tone : Math.floor(rnd() * TONES.length));
    dummy.position.set(x + R(-0.3, 0.3) * size, y - 0.1, z + R(-0.3, 0.3) * size);
    dummy.rotation.set(0, 0, 0); dummy.rotateY(out + R(-0.8, 0.8)); dummy.rotateX(R(0.15, 0.9));   // leaning out of the rock
    dummy.scale.set(s * 0.32, s, s * 0.32); dummy.updateMatrix(); lists[t].push(dummy.matrix.clone());
  }
}
let glow = [];
function crystals() {
  const lists = TONES.map(() => []);
  const inGorge = (x, z) => segDist(x, z, MASSIF.gorge) < 6.5 || Math.hypot(x - HX, z - HZ) < HR + 4;
  for (let i = 0; i < 70; i++) { const s = wallSpot(200, inGorge); if (s) cluster(lists, s[0], s[1], s[2], s[3], Math.hypot(s[0] - HX, s[1] - HZ) < HR + 4 ? R(0.8, 1.9) : R(0.4, 1.0)); }
  for (let i = 0; i < 25; i++) { const s = wallSpot(200, (x, z) => !inGorge(x, z)); if (s) cluster(lists, s[0], s[1], s[2], s[3], R(0.3, 0.7)); }   // a few out on the open slopes, for the curious
  lists.forEach((l, t) => { if (!l.length) return; const im = new T.InstancedMesh(crystalGeo, cMats[t], l.length); l.forEach((m, i) => im.setMatrixAt(i, m)); im.castShadow = true; edenScene.add(im); });
  named.push({g: (() => { const o = new T.Object3D(); o.position.set(-74, height(-74, -58), -58); edenScene.add(o); return o; })(), name: 'Crystals growing from the rock', r: 4});
}

/* ---- the seven great crystals to find ---- */
const KEY = 'eden.crystals', SEVEN = [];
const found = new Set((() => { try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { return []; } })());
const haloTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,0.9)'); g.addColorStop(0.3, 'rgba(255,255,255,0.35)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new T.CanvasTexture(c); })();
function chime(k, base = 523) { if (typeof AC === 'undefined' || !AC) return; const t = AC.currentTime, d = out(0.3 * k);
  [1, 1.5, 2, 2.5, 3].forEach((m, i) => { const o = AC.createOscillator(), g = AC.createGain(); o.type = 'sine'; o.frequency.value = base * m; g.gain.setValueAtTime(0.0001, t + i * 0.07); g.gain.exponentialRampToValueAtTime(0.18 / (i + 1), t + 0.02 + i * 0.07); g.gain.exponentialRampToValueAtTime(0.0001, t + 2.6 + i * 0.07); o.connect(g); g.connect(d); o.start(t + i * 0.07); o.stop(t + 2.8 + i * 0.07); }); }
function take(c) {
  audio();
  if (found.has(c.id)) return;
  found.add(c.id); try { localStorage.setItem(KEY, JSON.stringify([...found])); } catch (e) {}
  c.g.visible = false; named.splice(named.indexOf(c.entry), 1); chime(1, 392 + c.id * 40);
  const n = found.size;
  say('A great crystal', n < 7 ? 'It comes away warm in your hand, humming. ' + n + ' of 7.' : 'Seven lights, humming together. Somewhere in this garden a door has been waiting for them.', n < 7 ? 3500 : 7000);
  if (window.SANCTUARY && SANCTUARY.crystal) SANCTUARY.crystal(n);
}
function seven() {
  const spots = [[-73, -57], [-79, -66], [-83, -73], [-79, -83], [-89, -79], [-85, -88], [-62, -72]];     // along the gorge, in the hollow, and one out on the far slope
  spots.forEach(([sx, sz], id) => {
    let best = null; for (let i = 0; i < 400; i++) { const x = sx + R(-4, 4), z = sz + R(-4, 4), m = massifH(x, z); if (m > 0.6 && m < 2.5 && (!best || Math.abs(m - 1.2) < Math.abs(best[2] - 1.2))) best = [x, z, m]; }
    if (!best) best = [sx, sz, 0];
    const [x, z] = best, [gx, gz] = grad(x, z), gl = Math.hypot(gx, gz) || 1, tone = TONES[id % TONES.length];
    const g = new T.Group(); g.position.set(x - gx / gl * 0.6, height(x - gx / gl * 0.6, z - gz / gl * 0.6), z - gz / gl * 0.6);
    const mat = new T.MeshStandardMaterial({color: tone, emissive: tone, emissiveIntensity: 0.9, roughness: 0.05, transparent: true, opacity: 0.9, flatShading: true});
    const big = new T.Mesh(crystalGeo, mat); big.scale.set(0.42, 1.25, 0.42); big.rotation.set(0.25, 0, 0.18); g.add(big);
    for (let k = 0; k < 3; k++) { const s = new T.Mesh(crystalGeo, mat); s.scale.set(0.2, 0.6, 0.2); s.position.set(R(-0.3, 0.3), 0, R(-0.3, 0.3)); s.rotation.set(R(-0.7, 0.7), 0, R(-0.7, 0.7)); g.add(s); }
    const halo = new T.Sprite(new T.SpriteMaterial({map: haloTex, color: tone, transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: 0.7})); halo.scale.setScalar(2.6); halo.position.y = 1; g.add(halo);
    edenScene.add(g);
    const c = {id, g, halo, mat, ph: rnd() * 6};
    c.entry = {g, name: 'A great crystal  ·  E to take it', r: 2, use: () => take(c)};
    if (found.has(id)) g.visible = false; else named.push(c.entry);
    SEVEN.push(c);
  });
}

/* ---- bats ---- */
const BATS = [];
let batBody, batWingL, batWingR, roused = 0;
function bats() {
  const wing = new T.BufferGeometry();                  // a membrane between finger bones, scalloped along its edge
  const P = [0, 0, 0.05, 0.12, 0.02, 0.09, 0.27, 0.03, 0.06, 0.38, 0, -0.04, 0.3, 0, -0.06, 0.2, 0, -0.03, 0.12, 0, -0.08, 0, 0, -0.06];
  const idx = []; for (let i = 1; i < 7; i++) idx.push(0, i, i + 1);
  wing.setAttribute('position', new T.Float32BufferAttribute(P, 3)); wing.setIndex(idx); wing.computeVertexNormals();
  const wingL = wing.clone(); wingL.scale(-1, 1, 1);
  const body = new T.SphereGeometry(0.05, 7, 5); body.scale(1, 0.9, 1.7);
  const mat = new T.MeshStandardMaterial({color: '#2a2224', roughness: 0.9, side: T.DoubleSide});
  const N = 38;
  batBody = new T.InstancedMesh(body, mat, N); batWingR = new T.InstancedMesh(wing, mat, N); batWingL = new T.InstancedMesh(wingL, mat, N);
  for (const m of [batBody, batWingR, batWingL]) { m.frustumCulled = false; edenScene.add(m); }
  for (let i = 0; i < N; i++) {
    let rx = HX, rz = HZ, ry = 0;                       // a roost: under a ledge of the back wall of the hollow
    for (let k = 0; k < 60; k++) { const a = R(Math.PI * 0.55, Math.PI * 1.65), r = HR + R(0.5, 2.5), x = HX + Math.sin(a) * r, z = HZ + Math.cos(a) * r; if (massifH(x, z) > 2.5) { rx = x; rz = z; ry = height(x, z) - R(0.6, 2.6); break; } }
    BATS.push({rx, ry: Math.max(ry, height(HX, HZ) + 2.2), rz, x: rx, y: ry, z: rz, yaw: R(0, 6), ph: R(0, 6), sp: R(0.7, 1.2), up: 0, cx: HX, cz: HZ, rad: R(3, 7), hgt: R(2.5, 6)});
  }
}
const M = new T.Matrix4(), W = new T.Matrix4(), Qb = new T.Quaternion(), E = new T.Euler(), S1 = new T.Vector3(1, 1, 1), V = new T.Vector3();
function batsThink(dt, t, dHollow) {
  if (!BATS.length) return;
  if (dHollow < HR + 5) roused = Math.max(roused, 9);  // you came in: they pour out
  if (roused <= 0 && rnd() < dt * 0.01) roused = 5;     // and now and then on their own
  roused -= dt;
  BATS.forEach((b, i) => {
    const flying = roused > 0 || b.up > 0.02;
    b.up += ((roused > 0 ? 1 : 0) - b.up) * Math.min(1, dt * (roused > 0 ? 1.5 : 0.5));
    let flap = 0;
    if (flying) {
      const a = t * b.sp * 1.3 + b.ph, wob = Math.sin(t * 2.3 + i) * 1.2;
      const tx = b.cx + Math.sin(a) * (b.rad + wob), tz = b.cz + Math.cos(a * 0.9) * (b.rad - wob), ty = height(b.cx, b.cz) + b.hgt + Math.sin(a * 2.1) * 1.5;
      const fx = b.rx + (tx - b.rx) * b.up, fy = b.ry + (ty - b.ry) * b.up, fz = b.rz + (tz - b.rz) * b.up;
      const dx = fx - b.x, dz = fz - b.z; if (Math.hypot(dx, dz) > 1e-3) b.yaw = Math.atan2(dx, dz);
      b.x = fx; b.y = fy; b.z = fz; flap = Math.sin(t * 22 + b.ph) * 1.0 * Math.min(1, b.up * 3);
      E.set(0, b.yaw, Math.sin(t * 3 + i) * 0.4 * b.up); Qb.setFromEuler(E);
    } else {                                            // hanging, wings folded round it, upside down
      b.x = b.rx; b.y = b.ry; b.z = b.rz; flap = 1.35 + Math.sin(t * 0.7 + b.ph) * 0.05;
      E.set(Math.PI, b.yaw, Math.sin(t * 0.8 + b.ph) * 0.06); Qb.setFromEuler(E);
    }
    M.compose(V.set(b.x, b.y, b.z), Qb, S1); batBody.setMatrixAt(i, M);
    W.makeRotationZ(flap); batWingR.setMatrixAt(i, M.clone().multiply(W));
    W.makeRotationZ(-flap); batWingL.setMatrixAt(i, M.clone().multiply(W));
  });
  batBody.instanceMatrix.needsUpdate = batWingR.instanceMatrix.needsUpdate = batWingL.instanceMatrix.needsUpdate = true;
  if (roused > 0 && typeof AC !== 'undefined' && AC && rnd() < dt * 5 && dHollow < 30) squeak(Math.max(0.05, 1 - dHollow / 30));
}
function squeak(k) { const t = AC.currentTime, o = AC.createOscillator(), g = AC.createGain(), f = R(5200, 8200);
  o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 0.6, t + 0.05); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.05 * k, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.06);
  o.connect(g); g.connect(out(1)); o.start(t); o.stop(t + 0.08); }

/* ---- the dark side: the light fails as you go behind the peaks ---- */
let base = null, lights = [], hum = null;
const fogDark = new T.Color('#121624'), fogBase = new T.Color();
function darkness() {
  const dh = Math.hypot(me.x - HX, me.z - HZ), dg = segDist(me.x, me.z, MASSIF.gorge);
  const along = smooth(-56, -76, me.z) * smooth(7, 2.5, dg);          // deeper into the gorge, darker
  return {k: Math.max(smooth(HR + 9, HR - 1, dh), along * 0.75), dh};
}
function applyDark(k, t) {
  const fog = edenScene.fog;                            // daynight.js has just set these for the hour; darken on top of them
  base = {hemi: hemi.intensity, sun: sun.intensity, near: fog.near, far: fog.far}; fogBase.copy(fog.color);
  MT.dark = k;
  if (k > 0) { hemi.intensity = base.hemi * (1 - 0.9 * k); sun.intensity = base.sun * (1 - 0.96 * k); }
  if (k > 0) { fog.color.copy(fogBase).lerp(fogDark, k); fog.near = base.near * (1 - 0.85 * k); fog.far = base.far * (1 - 0.6 * k); }
  const pulse = 0.25 + k * 0.9;
  cMats.forEach((m, i) => { m.emissiveIntensity = pulse * (0.8 + 0.25 * Math.sin(t * 0.9 + i * 1.7)); });
  lights.forEach((l, i) => { l.intensity = k * (0.8 + 0.2 * Math.sin(t * 1.3 + i)); });
  if (typeof AC !== 'undefined' && AC) {                // the crystals hum, low, when the light has gone
    if (!hum) { hum = AC.createGain(); hum.gain.value = 0; hum.connect(out(1)); [110, 110.7, 164.8, 220.4].forEach((f, i) => { const o = AC.createOscillator(); o.type = 'sine'; o.frequency.value = f; const g = AC.createGain(); g.gain.value = [0.5, 0.5, 0.25, 0.15][i]; o.connect(g); g.connect(hum); o.start(); }); }
    hum.gain.setTargetAtTime(HELL.in ? 0 : k * 0.035, AC.currentTime, 0.4);
  }
}

let ready = false, wasDark = 0;
function setup() {
  crags(); crystals(); seven(); bats();
  for (const [c, dx, dz] of [['#a77cff', -2, 2], ['#6fdcff', 2.5, -2]]) { const l = new T.PointLight(c, 0, 14, 1.6); l.position.set(HX + dx, height(HX, HZ) + 2.5, HZ + dz); edenScene.add(l); lights.push(l); }
  const mk = (x, z) => { const o = new T.Object3D(); o.position.set(x, height(x, z), z); edenScene.add(o); return o; };
  named.push({g: mk(-70, -45), name: 'The crystal mountains', r: 5});
  named.push({g: mk(HX, HZ), name: 'The dark hollow', r: 4.5});
  if (Q.has('hollow')) { me.x = HX + 1; me.z = HZ + 5; me.yaw = 0; }                    // test: start in the hollow
}
MT.found = () => found.size;
MT.tick = (dt, t) => {
  if (!ready) { if (!window.KIND) return; ready = true; setup(); }
  if (HELL.in || (window.SANCTUARY && SANCTUARY.in)) return;
  const {k, dh} = darkness();
  applyDark(k, t);
  if (k > 0.55 && wasDark <= 0.55) say('The dark hollow', 'Behind the peaks the sun never reaches. The crystals give their own light here.', 4500);
  wasDark = k;
  batsThink(dt, t, dh);
  for (const c of SEVEN) if (c.g.visible) { c.halo.material.opacity = 0.45 + 0.3 * Math.sin(t * 2 + c.ph) + k * 0.25; c.mat.emissiveIntensity = 0.7 + 0.5 * k + 0.2 * Math.sin(t * 1.5 + c.ph); }
};
})();
