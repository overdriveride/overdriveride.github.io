/* ---------- auras, the serpent's scales, and the fever (the dark plan, steps 6 and 7).
   In the dark a fine light rings Adam and Eve, as if they were made of starlight. The serpent's scales shift colour, and when you come
   near it breathes coloured smoke. From five fruit on the fever comes (DAYNIGHT.psy): creatures that are not there and fade as you
   walk up to them, fruit on the grass that rots when you bite it, voices in the dark, and a world that sways when you are not looking. ---------- */
(() => {
const FV = window.FEVER = {};
const rnd = Math.random, R = (a, b) => a + rnd() * (b - a);
function tex(stops) { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); stops.forEach(([o, s]) => g.addColorStop(o, s)); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new T.CanvasTexture(c); }
const soft = tex([[0, 'rgba(255,255,255,0.9)'], [0.35, 'rgba(255,255,255,0.35)'], [1, 'rgba(255,255,255,0)']]);
let ready = false, auras = [], serp = null, smoke = null, ghosts = [], fakes = [], voiceT = 12, swayK = 0;

function setup() {
  for (const nm of ['Adam', 'Eve']) { const n = named.find(q => q.name === nm); if (!n) continue;
    const s = new T.Sprite(new T.SpriteMaterial({map: soft, color: nm === 'Adam' ? '#bfe0ff' : '#ffd6f0', transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending}));
    s.scale.set(1.6, 2.6, 1); s.position.y = 0.95; n.g.add(s);
    const N = 40, pos = new Float32Array(N * 3); for (let i = 0; i < N; i++) { const a = R(0, 6.28), r = R(0.25, 0.55); pos[i * 3] = Math.cos(a) * r; pos[i * 3 + 1] = R(0.1, 1.8); pos[i * 3 + 2] = Math.sin(a) * r; }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3));
    const sparks = new T.Points(g, new T.PointsMaterial({map: soft, color: '#fffbe8', size: 0.07, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending})); n.g.add(sparks);
    auras.push({s, sparks, pos});
  }
  const sn = named.find(q => q.name === 'The serpent');
  if (sn) { const mats = []; sn.g.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); o.material.emissive = new T.Color('#000'); mats.push(o.material); } }); serp = {g: sn.g, mats};
    const N = 120, pos = new Float32Array(N * 3), col = new Float32Array(N * 3), geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setAttribute('color', new T.BufferAttribute(col, 3));
    smoke = {pts: new T.Points(geo, new T.PointsMaterial({map: soft, size: 0.55, vertexColors: true, transparent: true, opacity: 0.55, depthWrite: false})), pos, col, geo, P: Array.from({length: N}, () => ({life: 0, v: new T.Vector3()}))};
    smoke.pts.frustumCulled = false; edenScene.add(smoke.pts); }
  // hallucinations: pale shapes of creatures that are not there
  const ghostM = new T.MeshStandardMaterial({color: '#c9f0ff', emissive: '#7fdcff', emissiveIntensity: 0.6, transparent: true, opacity: 0, depthWrite: false});
  for (let i = 0; i < 6; i++) {
    const g = new T.Group(), body = new T.Mesh(new T.SphereGeometry(0.5, 12, 9), ghostM); body.scale.set(1, 0.8, 1.6); body.position.y = 1.1; g.add(body);
    const neck = new T.Mesh(new T.CylinderGeometry(0.08, 0.14, 1.2, 7), ghostM); neck.position.set(0, 1.8, 0.55); neck.rotation.x = 0.5; g.add(neck);
    const head = new T.Mesh(new T.ConeGeometry(0.18, 0.6, 8), ghostM); head.position.set(0, 2.35, 0.9); head.rotation.x = 1.6; g.add(head);
    for (let k = 0; k < (i % 2 ? 6 : 4); k++) { const l = new T.Mesh(new T.CylinderGeometry(0.04, 0.03, 1, 5), ghostM); l.position.set(k % 2 ? 0.28 : -0.28, 0.5, -0.5 + Math.floor(k / 2) * (i % 2 ? 0.5 : 1)); g.add(l); }
    if (i % 3 === 0) for (const s of [-1, 1]) { const w = new T.Mesh(new T.PlaneGeometry(1.4, 0.6), ghostM); w.position.set(s * 0.9, 1.5, 0); w.rotation.z = s * 0.4; g.add(w); }
    g.visible = false; edenScene.add(g); ghosts.push({g, m: ghostM, life: 0, fade: 1});
  }
}
function whisper(k) { if (typeof AC === 'undefined' || !AC) return; const t = AC.currentTime, d = out(0.4 * k); for (let i = 0; i < 5; i++) hiss(t + i * 0.12 + R(0, 0.05), 0.1, R(2500, 4500), 4, 0.25, d); }
const VOICES = [['Eve', 'Over here. Come and look.'], ['Adam', 'Did you hear that?'], ['A voice', 'Just one more.'], ['A voice', 'He is not watching now.'], ['A voice', 'Behind you.'], ['The serpent', 'Sweeter, isn\'t it, now that you know.']];
function fakeFruit() {                                    // a perfect fruit on the grass ahead of you
  const a = me.yaw + R(-0.6, 0.6), d = R(4, 8), x = me.x - Math.sin(a) * d, z = me.z - Math.cos(a) * d;
  if (!onLand(x, z, 1.1)) return;
  const m = new T.Mesh(new T.SphereGeometry(0.16, 14, 10), new T.MeshStandardMaterial({color: ['#ff3a6a', '#ffb02a', '#7a3aff'][(rnd() * 3) | 0], emissive: '#ff6aa0', emissiveIntensity: 0.6, roughness: 0.2}));
  m.position.set(x, height(x, z) + 0.17, z); edenScene.add(m);
  const f = {m, rot: 0, life: 40};
  f.entry = {g: m, name: 'A perfect fruit  ·  E to eat', r: 1.3, use: () => { if (f.rot) return; f.rot = 0.001; audio(); hiss(AC ? AC.currentTime : 0, 0.4, 600, 1, 0.3, out(0.4));
    say('A perfect fruit', 'You bite, and it is black and soft and crawling inside. It was never there to eat.', 4500); }};
  named.push(f.entry); fakes.push(f);
}
let ghostT = 6, fakeT = 15;
FV.tick = (dt, t) => {
  if (!ready) { if (!window.DAYNIGHT || !named.some(n => n.name === 'Eve') || !named.some(n => n.name === 'The serpent')) return; ready = true; setup(); }
  if (HELL.in || (window.SANCTUARY && SANCTUARY.in)) return;
  const k = Math.min(1, DAYNIGHT.night + DAYNIGHT.dark * 0.7), psy = DAYNIGHT.psy;
  for (const a of auras) { a.s.material.opacity = k * (0.32 + 0.08 * Math.sin(t * 1.5)); a.sparks.material.opacity = k * 0.9;
    for (let i = 0; i < a.pos.length; i += 3) { a.pos[i + 1] += dt * 0.25; if (a.pos[i + 1] > 2) a.pos[i + 1] = 0.1; } a.sparks.geometry.attributes.position.needsUpdate = true; }
  if (serp) {
    const hue = (t * 0.06) % 1, c = new T.Color().setHSL(hue, 0.9, 0.5), d = Math.hypot(me.x - serp.g.position.x, me.z - serp.g.position.z);
    for (const m of serp.mats) { m.emissive.copy(c); m.emissiveIntensity = 0.12 + k * 0.35; }
    const breathe = d < 9; const head = serp.g.position.clone().add(new T.Vector3(0, 1.3, 0));
    smoke.P.forEach((p, i) => {
      if (p.life <= 0 && breathe && rnd() < dt * 6) { p.life = R(2, 4); p.x = head.x; p.y = head.y; p.z = head.z; p.v.set(R(-0.3, 0.3), R(0.25, 0.6), R(-0.3, 0.3)); const cc = new T.Color().setHSL((hue + R(0, 0.3)) % 1, 0.85, 0.6); p.c = cc; }
      if (p.life > 0) { p.life -= dt; p.x += p.v.x * dt; p.y += p.v.y * dt; p.z += p.v.z * dt; smoke.pos.set([p.x, p.y, p.z], i * 3); smoke.col.set([p.c.r * Math.min(1, p.life), p.c.g * Math.min(1, p.life), p.c.b * Math.min(1, p.life)], i * 3); }
      else smoke.pos[i * 3 + 1] = -99;
    });
    smoke.geo.attributes.position.needsUpdate = smoke.geo.attributes.color.needsUpdate = true;
  }
  // the fever
  if (psy > 0.05) {
    ghostT -= dt;
    if (ghostT <= 0) { ghostT = R(6, 14) / psy; const g = ghosts.find(q => !q.g.visible);
      if (g) { const a = me.yaw + R(-0.9, 0.9), d = R(10, 18), x = me.x - Math.sin(a) * d, z = me.z - Math.cos(a) * d; if (onLand(x, z, 1.05)) { g.g.position.set(x, height(x, z), z); g.g.rotation.y = R(0, 6.28); g.g.visible = true; g.life = 0; g.fade = 0; } } }
    fakeT -= dt; if (fakeT <= 0) { fakeT = R(18, 35) / psy; if (fakes.length < 3) fakeFruit(); }
    voiceT -= dt; if (voiceT <= 0) { voiceT = R(20, 40) / psy; const [who, line] = VOICES[(rnd() * VOICES.length) | 0]; whisper(psy); say(who + '?', '<i>' + line + '</i>', 3000); }
  }
  for (const g of ghosts) if (g.g.visible) {                // they shimmer, and fade when you walk up to them
    g.life += dt; const d = Math.hypot(me.x - g.g.position.x, me.z - g.g.position.z);
    const want = d < 7 || psy < 0.05 ? 0 : 0.35 + 0.15 * Math.sin(t * 4); g.fade += (want - g.fade) * Math.min(1, dt * (want ? 0.8 : 2.5));
    g.m.opacity = g.fade; g.g.position.y += Math.sin(t * 1.3) * dt * 0.1; g.g.rotation.y += dt * 0.1;
    if ((d < 7 || g.life > 25) && g.fade < 0.02 && g.life > 1) g.g.visible = false;
  }
  for (let i = fakes.length - 1; i >= 0; i--) { const f = fakes[i]; f.life -= dt;
    if (f.rot) { f.rot += dt; f.m.material.color.lerp(new T.Color('#1a1008'), dt * 2); f.m.material.emissiveIntensity = 0; f.m.scale.setScalar(Math.max(0.01, 1 - f.rot * 0.4)); }
    if (f.rot > 2.5 || f.life <= 0 || psy < 0.05) { edenScene.remove(f.m); const j = named.indexOf(f.entry); if (j >= 0) named.splice(j, 1); fakes.splice(i, 1); } }
  // and the world sways a little, as if the paths shifted while you blinked
  swayK += (psy - swayK) * Math.min(1, dt * 0.5);
  if (swayK > 0.02) { camera.rotateZ(Math.sin(t * 0.37) * 0.035 * swayK); camera.rotateY(Math.sin(t * 0.23) * 0.02 * swayK); }
};
})();
