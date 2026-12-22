/* ---------- the water: wade into the ponds and swim, hold Space to dive. On the bed of the fountain's lake a giant shell
   glows: swim through it into a small drowned grotto, where a pearl lies in a clam. In hell the pearl saves you once.
   Also seats the owl in the hollow of the fountain's pink sphere, as in the painting.
   Loaded after the page's main script, game.js and life.js, and uses their globals. ---------- */
(() => {
const W = window.WATER = {speedK: 1, dive: 0, under: false, swim: false, inGrotto: false, pearl: Q.has('pearl')};
$('#help').innerHTML += ' In the ponds you can swim: hold <kbd>Space</kbd> to dive.';
const tint = document.createElement('div');
tint.style.cssText = 'position:fixed;inset:0;pointer-events:none;opacity:0;transition:opacity .3s;background:radial-gradient(#2a7f9a55 30%,#063a52dd)';
document.body.append(tint);
addEventListener('keydown', e => { if (e.code === 'Space') e.preventDefault(); });

/* ---------- the owl in the hollow of the fountain's sphere ---------- */
function seatOwl() {
  const owl = named.find(n => n.name === 'The owl'), fz = -21.12, fy = 3.75;
  const hole = new T.Mesh(new T.CircleGeometry(0.95, 32), new T.MeshBasicMaterial({color: '#140c0a'}));
  hole.position.set(0, fy, fz + 0.06); edenScene.add(hole);
  const rim = new T.Mesh(new T.TorusGeometry(0.98, 0.14, 10, 36), new T.MeshStandardMaterial({color: '#e8a8a4', roughness: 0.6}));
  rim.position.set(0, fy, fz + 0.08); W.owlRim = rim; W.owlAt = [0, fy, fz]; edenScene.add(rim);
  if (owl) { owl.g.position.set(0, fy - 0.78, fz + 0.2); owl.g.scale.setScalar(2.3); owl.g.rotation.y = 0; }
  const lamp = new T.PointLight('#ffe9c8', 0.9, 3.5); lamp.position.set(0, fy, fz + 1.4); edenScene.add(lamp);   // so you can see it peering out
}

/* ---------- under water: blue haze closes in ---------- */
const haze = new T.Mesh(new T.SphereGeometry(24, 24, 12), new T.MeshBasicMaterial({color: '#0d4a5e', side: T.BackSide, fog: false, depthWrite: false}));
haze.visible = false; haze.renderOrder = -1;
let fogSave = null;
function underwater(on) {
  if (on === W.under) return; W.under = on;
  if (on) { fogSave = {c: edenScene.fog.color.clone(), n: edenScene.fog.near, f: edenScene.fog.far}; edenScene.fog.color.set('#0d4a5e'); edenScene.fog.near = 0.5; edenScene.fog.far = 18; edenScene.add(haze); haze.visible = true; }
  else if (fogSave) { edenScene.fog.color.copy(fogSave.c); edenScene.fog.near = fogSave.n; edenScene.fog.far = fogSave.f; haze.visible = false; edenScene.remove(haze); }
  tint.style.opacity = on ? 1 : 0;
  if (on) bloop();
}
function bloop() { if (!audio()) return; const t = AC.currentTime, o = AC.createOscillator(), g = AC.createGain();
  o.frequency.setValueAtTime(180, t); o.frequency.exponentialRampToValueAtTime(520, t + 0.18); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.2, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.25);
  o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + 0.3); }
function stroke() { if (audio()) hiss(AC.currentTime, 0.35, 900 + Math.random() * 500, 0.8, 0.12, out(1)); }

/* ---------- the shell on the lake bed ---------- */
const SHELL = [7.2, -29.5];
let shell = null;
function makeShell(scn, x, y, z, glow) {
  const g = new T.Group(), mat = new T.MeshStandardMaterial({color: '#d9c7b8', roughness: 0.45, side: T.DoubleSide, emissive: glow, emissiveIntensity: 0.35});
  for (const s of [-1, 1]) {
    const half = new T.Mesh(new T.SphereGeometry(0.9, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), mat);
    half.scale.set(1.3, 0.35, 1); half.rotation.x = s > 0 ? -0.9 : Math.PI; half.position.y = s > 0 ? 0.12 : 0.1; g.add(half);
  }
  const pearl = new T.Mesh(new T.SphereGeometry(0.2, 20, 14), new T.MeshStandardMaterial({color: '#fff8ee', roughness: 0.1, metalness: 0.3, emissive: '#b8c8d8', emissiveIntensity: 0.5}));
  pearl.position.set(0, 0.28, 0.1); g.add(pearl);
  const light = new T.PointLight(glow, 1.2, 6); light.position.set(0, 0.8, 0.3); g.add(light);
  g.position.set(x, y, z); scn.add(g); return {g, pearl, light};
}

/* ---------- the drowned grotto ---------- */
const grottoScene = new T.Scene();
grottoScene.fog = new T.Fog('#0b3f52', 2, 26); grottoScene.background = new T.Color('#0b3f52');
const GC = [45, 28];                                      // where the grotto lies, in the garden's coordinates (nothing else is there)
let grotto = null;
function buildGrotto() {
  const S = grottoScene, [cx, cz] = GC;
  S.add(new T.HemisphereLight('#7fd6e8', '#1a3a2a', 0.7));
  const sunbeam = new T.SpotLight('#cfefff', 2.2, 30, 0.5, 0.6); sunbeam.position.set(cx, 14, cz); sunbeam.target.position.set(cx, 0, cz); S.add(sunbeam, sunbeam.target);
  const rock = new T.MeshStandardMaterial({color: '#2e4a4a', roughness: 1, side: T.BackSide, flatShading: true});
  const dg = new T.IcosahedronGeometry(13, 3), dp = dg.attributes.position;
  for (let i = 0; i < dp.count; i++) { const k = 1 + 0.12 * Math.sin(dp.getX(i) * 0.9) * Math.cos(dp.getZ(i) * 0.8) + 0.07 * Math.sin(dp.getY(i) * 1.7); dp.setXYZ(i, dp.getX(i) * k, dp.getY(i) * k, dp.getZ(i) * k); }
  dg.computeVertexNormals(); const dome = new T.Mesh(dg, rock); dome.scale.y = 0.6; dome.position.set(cx, 0, cz); S.add(dome);
  const sand = new T.Mesh(new T.CircleGeometry(13, 40), new T.MeshStandardMaterial({color: '#b9a77e', roughness: 1})); sand.rotation.x = -Math.PI / 2; sand.position.set(cx, 0, cz); S.add(sand);
  // pink spires like the fountain's, growing from the sand
  const pink = new T.MeshStandardMaterial({color: '#e7a3a6', roughness: 0.55}), green = new T.MeshStandardMaterial({color: '#3d7d5a', roughness: 0.7, side: T.DoubleSide});
  for (let i = 0; i < 9; i++) {
    const a = i / 9 * 6.28 + 0.3, r = 6 + (i % 3) * 1.6, x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r, h = 2.5 + (i % 4) * 1.3;
    const sp = new T.Mesh(new T.ConeGeometry(0.35 + (i % 2) * 0.2, h, 8), pink); sp.position.set(x, h / 2, z); S.add(sp);
    for (let k = 0; k < 4; k++) { const th = new T.Mesh(new T.ConeGeometry(0.1, 0.7, 5), pink); th.position.set(x, 0.6 + k * h * 0.2, z); th.rotation.set(0, k * 1.7, 1.1); th.translateY(0.3); S.add(th); }
    const weed = new T.Mesh(new T.PlaneGeometry(0.4, 1.8), green); weed.position.set(x + 0.8, 0.9, z + 0.4); weed.rotation.y = a; S.add(weed);
  }
  // fish from the garden's dark pool, swimming round
  const fish = [];
  const fk = (window.KIND || {}).wingfish || [];
  for (let i = 0; i < 5 && fk.length; i++) { const f = fk[0].clone(true); f.scale.multiplyScalar(1.3 + Math.random()); S.add(f); fish.push({g: f, a: Math.random() * 6.28, r: 3 + Math.random() * 5, y: 1.2 + Math.random() * 3, w: (0.2 + Math.random() * 0.25) * (Math.random() < 0.5 ? 1 : -1)}); }
  // bubbles
  const bub = [], bm = new T.MeshBasicMaterial({color: '#d8f6ff', transparent: true, opacity: 0.55});
  for (let i = 0; i < 40; i++) { const b = new T.Mesh(new T.SphereGeometry(0.05 + Math.random() * 0.06, 6, 5), bm); b.position.set(cx + (Math.random() - 0.5) * 18, Math.random() * 7, cz + (Math.random() - 0.5) * 18); S.add(b); bub.push(b); }
  // the clam with the pearl, and the way back up
  const clam = makeShell(S, cx, 0, cz - 3, '#9fd8ff'); clam.g.scale.setScalar(1.6);
  const clamEntry = {g: clam.g, name: 'A great clam with a pearl  ·  E to take it', r: 1.2, use: takePearl};
  const ring = new T.Mesh(new T.TorusGeometry(1.2, 0.12, 10, 32), new T.MeshBasicMaterial({color: '#e8fbff'})); ring.position.set(cx, 1.6, cz + 9.5); S.add(ring);
  const ringLight = new T.PointLight('#bff2ff', 1.5, 6); ringLight.position.copy(ring.position); S.add(ringLight);
  const exitEntry = {g: ring, name: 'The way back up  ·  E', r: 1, use: leaveGrotto};
  return {fish, bub, clam, clamEntry, exitEntry, ring};
}
function takePearl() {
  if (W.pearl) { say('The clam', 'It is empty now. It closes slowly, as if sulking.', 3000); return; }
  W.pearl = true; grotto.clam.pearl.visible = false; bloop();
  say('The pearl of Eden', 'You take the pearl from the clam. It is cool and heavy in your hand.<br><small>Secret found. If the Prince of Hell swallows you, the pearl will save you once.</small>', 7000);
}
let back = null;
function enterGrotto() {
  if (!W.under) { say('The shell', 'It glimmers far below, on the bed of the lake. Hold Space to dive down to it.', 3500); return; }
  grotto ||= buildGrotto();
  $('#fade').style.opacity = 1; bloop();
  setTimeout(() => {
    back = {x: me.x, z: me.z};
    W.inGrotto = true; underwater(false); scene = grottoScene;
    named.push(grotto.clamEntry, grotto.exitEntry);
    me.x = GC[0]; me.z = GC[1] + 7; me.yaw = 0; me.pitch = -0.1;
    $('#title').textContent = 'The drowned grotto'; tint.style.opacity = 0.55;
    if (W.pearl) grotto.clam.pearl.visible = false;
    $('#fade').style.opacity = 0;
    say('The drowned grotto', 'You swim through the shell and come up in a hidden grotto under the lake. Light falls from somewhere far above.', 6000);
  }, 650);
}
function leaveGrotto() {
  $('#fade').style.opacity = 1; bloop();
  setTimeout(() => {
    W.inGrotto = false; scene = edenScene;
    for (const e of [grotto.clamEntry, grotto.exitEntry]) { const i = named.indexOf(e); if (i >= 0) named.splice(i, 1); }
    me.x = back.x + 1.2; me.z = back.z + 1.2; W.dive = 0;
    $('#title').textContent = 'Eden'; tint.style.opacity = 0; $('#fade').style.opacity = 0;
  }, 650);
}

/* ---------- every frame, after the page has placed the camera ---------- */
let strokeT = 0, ready = false;
W.tick = (dt, t) => {
  if (!ready) {
    if (!named.some(n => n.name === 'The owl') || !(window.KIND || {}).wingfish) return;
    ready = true; seatOwl();
    const fy = height(SHELL[0], SHELL[1]);
    shell = makeShell(edenScene, SHELL[0], fy + 0.05, SHELL[1], '#7fd0ff');
    W.shellEntry = {g: shell.g, name: 'A glowing shell on the lake bed  ·  E', r: 1.2, use: enterGrotto}; named.push(W.shellEntry);
    if (Q.has('grotto')) { W.under = true; enterGrotto(); }
  }
  if (shell) { shell.light.intensity = 1 + Math.sin(t * 2) * 0.4;
    W.shellEntry.r = W.under && Math.hypot(me.x - SHELL[0], me.z - SHELL[1]) < 3.5 ? 60 : 1.2; }   // down by the shell, it wins over the fountain
  const moving = keys.KeyW || keys.KeyS || keys.KeyA || keys.KeyD || keys.ArrowUp || keys.ArrowDown;
  if (W.inGrotto) {                                       // swimming about the grotto
    const dx = me.x - GC[0], dz = me.z - GC[1], r = Math.hypot(dx, dz);
    if (r > 10.5) { me.x = GC[0] + dx / r * 10.5; me.z = GC[1] + dz / r * 10.5; }
    W.speedK = 0.6;
    camera.position.y = 1.7 + Math.sin(t * 1.2) * 0.12 + (keys.Space ? 1.5 : 0);
    camera.rotateZ(Math.sin(t * 0.8) * 0.03);
    for (const f of grotto.fish) { f.a += f.w * dt; f.g.position.set(GC[0] + Math.cos(f.a) * f.r, f.y + Math.sin(t + f.r) * 0.3, GC[1] + Math.sin(f.a) * f.r); f.g.rotation.y = -f.a + (f.w > 0 ? 0 : Math.PI); }
    for (const b of grotto.bub) { b.position.y += dt * 0.6; b.position.x += Math.sin(t * 2 + b.position.z) * dt * 0.1; if (b.position.y > 7.5) b.position.y = 0; }
    grotto.ring.rotation.z += dt;
    if (moving) { strokeT -= dt; if (strokeT <= 0) { strokeT = 1.1; stroke(); } }
    return;
  }
  if (HELL.in || (U && U.riding)) { W.speedK = 1; underwater(false); return; }
  const floor = height(me.x, me.z), WL = COVE.on(me.x, me.z) ? COVE.sea : WATER_Y, deep = WL - floor;
  W.swim = deep > 0.7;
  if (!W.swim) { W.dive = 0; W.speedK = deep > 0.2 ? 0.75 : 1; underwater(false); if (deep > 0.2) camera.position.y = Math.max(camera.position.y - deep * 0.5, WL + 1.2); return; }   // wading
  const down = keys.Space || Q.has('dive');               // ?dive: test, stay down
  W.dive = Q.has('dive') ? 1 : damp(W.dive, down ? 1 : 0, down ? 1.6 : 1.1, dt);
  const surface = WATER_Y + 0.22 + Math.sin(t * 1.6) * 0.04, bottom = floor + 0.42;
  camera.position.y = surface + (bottom - surface) * W.dive;
  W.speedK = W.dive > 0.3 ? 0.6 : 0.5;
  underwater(camera.position.y < WATER_Y - 0.05);
  if (W.under) haze.position.copy(camera.position);
  camera.rotateZ(Math.sin(t * 1.3) * 0.025);
  if (moving) { strokeT -= dt; if (strokeT <= 0) { strokeT = W.under ? 1.2 : 0.8; stroke(); } }
};
})();
