/* ---------- what glows after dark (the dark plan, steps 2 and 3).
   The mushrooms light up and breathe out spores that rise like stars; the fruits glow from inside like lanterns, magenta, cyan and
   amber, tempting in the dark; the fountain becomes an eye: an iris of light rings the owl's hollow, the owl's eyes shine, and veins of
   light run over the pink sphere. Fireflies over the meadow. All of it follows DAYNIGHT.dark, so a sinner sees it by day too.
   Loaded after daynight.js, mushrooms.js, game.js and water.js. ---------- */
(() => {
const NG = window.NIGHTGLOW = {};
const rnd = Math.random, R = (a, b) => a + rnd() * (b - a);
let ready = false, spores = null, flies = null, veins = null, eyes = null, fruitM = null, fruitBase = null, mush = [];
function glowTex() { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.3, 'rgba(255,255,255,0.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new T.CanvasTexture(c); }
const dot = glowTex();
function points(n, color, size) {
  const pos = new Float32Array(n * 3), geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3));
  const m = new T.PointsMaterial({map: dot, color, size, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending});
  const p = new T.Points(geo, m); p.frustumCulled = false; edenScene.add(p); return {p, pos, geo, m, n};
}
function setup() {
  // mushrooms: their glow colour, and spores rising from where they stand
  mush = (window.MUSHROOMS && MUSHROOMS.glow) || [];
  for (const g of mush) { g.m.emissive = new T.Color(g.c || '#ffffff'); g.m.emissiveIntensity = 0; }
  const sources = []; for (const g of mush) for (const a of g.at) sources.push(a);
  spores = points(260, '#bff6ff', 0.12); spores.src = sources; spores.life = new Float32Array(260);
  for (let i = 0; i < spores.n; i++) spores.life[i] = -1;
  // the fruit: lanterns
  if (window.GAME && GAME.FRUIT_M) { fruitM = GAME.FRUIT_M(); fruitBase = {};
    const glowC = {apple: '#ff9a2a', cherry: '#ff2a9a', straw: '#ff4a6a', black: '#4ad8ff', melon: '#7aff9a'};
    for (const k in fruitM) { const m = fruitM[k]; fruitBase[k] = {c: m.emissive.clone(), k: m.emissiveIntensity, g: new T.Color(glowC[k] || '#ffcc66')}; } }
  // fireflies
  flies = points(160, '#e8ff9a', 0.16); flies.st = [];
  for (let i = 0; i < flies.n; i++) { let x, z; do { x = R(-55, 55); z = R(-55, 36); } while (!onLand(x, z, 1.1)); flies.st.push({x, z, y: R(0.4, 2.2), ph: R(0, 6), sp: R(0.3, 0.9)}); }
  // the fountain's eye
  if (window.WATER && WATER.owlAt) {
    const [ox, oy, oz] = WATER.owlAt;
    WATER.owlRim.material = WATER.owlRim.material.clone(); WATER.owlRim.material.emissive = new T.Color('#ffd27a'); WATER.owlRim.material.emissiveIntensity = 0;
    const iris = new T.Mesh(new T.RingGeometry(1.1, 1.75, 48), new T.MeshBasicMaterial({map: (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
      for (let i = 0; i < 160; i++) { const a = i / 160 * 6.283; x.strokeStyle = `hsla(${180 + Math.sin(i) * 40},90%,${55 + Math.random() * 25}%,0.9)`; x.lineWidth = 2 + Math.random() * 2; x.beginPath(); x.moveTo(128 + Math.cos(a) * 70, 128 + Math.sin(a) * 70); x.lineTo(128 + Math.cos(a) * 126, 128 + Math.sin(a) * 126); x.stroke(); }
      return new T.CanvasTexture(c); })(), transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide}));
    const uv = iris.geometry.attributes.uv, p = iris.geometry.attributes.position; for (let i = 0; i < p.count; i++) uv.setXY(i, 0.5 + p.getX(i) / 3.5, 0.5 + p.getY(i) / 3.5);
    iris.position.set(ox, oy, oz + 0.12); edenScene.add(iris);
    const eyeM = new T.SpriteMaterial({map: dot, color: '#ffcf3a', transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending});
    const e1 = new T.Sprite(eyeM), e2 = new T.Sprite(eyeM); e1.scale.setScalar(0.32); e2.scale.setScalar(0.32);
    e1.position.set(ox - 0.17, oy + 0.18, oz + 0.75); e2.position.set(ox + 0.17, oy + 0.18, oz + 0.75); edenScene.add(e1, e2);
    // veins of light over the sphere round the hollow
    const Rs = 2.05, c = new T.Vector3(ox, oy, oz - Rs + 0.15), pts = [];
    for (let v = 0; v < 16; v++) { let d = new T.Vector3(R(-1, 1), R(-1, 1), R(0.2, 1)).normalize();
      for (let s = 0; s < 18; s++) { const n = d.clone().add(new T.Vector3(R(-0.13, 0.13), R(-0.13, 0.13), R(-0.13, 0.13))).normalize(); if (n.z < 0.1) n.z = 0.1;
        const a = c.clone().addScaledVector(d, Rs + 0.03), b = c.clone().addScaledVector(n.normalize(), Rs + 0.03);
        if (Math.hypot(a.x - ox, a.y - oy) > 1.2 && Math.hypot(b.x - ox, b.y - oy) > 1.2) pts.push(a, b);
        d = n; } }
    veins = new T.LineSegments(new T.BufferGeometry().setFromPoints(pts), new T.LineBasicMaterial({color: '#ff7ad8', transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false})); edenScene.add(veins);
    eyes = {iris, eyeM};
  }
}
NG.tick = (dt, t) => {
  if (!ready) { if (!window.DAYNIGHT || !window.MUSHROOMS || !MUSHROOMS.glow || !window.WATER || !WATER.owlAt || !window.GAME || !GAME.ready) return; ready = true; setup(); }
  if (HELL.in) return;
  const k = Math.min(1, DAYNIGHT.night + DAYNIGHT.dark * 0.6), psy = DAYNIGHT.psy;
  for (const g of mush) g.m.emissiveIntensity = k * (0.55 + 0.15 * Math.sin(t * 1.3)) + psy * 0.4;
  if (fruitM) for (const kk in fruitM) { const m = fruitM[kk], b = fruitBase[kk]; m.emissive.copy(b.c).lerp(b.g, k); m.emissiveIntensity = b.k + k * (0.9 + 0.25 * Math.sin(t * 2 + kk.length)); }
  // spores: rise from the mushrooms near you
  if (spores.src.length) {
    spores.m.opacity = k * 0.9;
    for (let i = 0; i < spores.n; i++) {
      if (spores.life[i] <= 0) { if (k < 0.05) { spores.pos[i * 3 + 1] = -99; continue; }
        let s = null; for (let tries = 0; tries < 6; tries++) { const c = spores.src[(Math.random() * spores.src.length) | 0]; if (Math.hypot(c[0] - me.x, c[1] - me.z) < 30) { s = c; break; } }
        if (!s) { spores.pos[i * 3 + 1] = -99; continue; }
        spores.life[i] = R(4, 9); spores.pos[i * 3] = s[0] + R(-0.3, 0.3); spores.pos[i * 3 + 1] = height(s[0], s[1]) + 0.3; spores.pos[i * 3 + 2] = s[1] + R(-0.3, 0.3); }
      spores.life[i] -= dt; spores.pos[i * 3] += Math.sin(t + i) * dt * 0.15; spores.pos[i * 3 + 1] += dt * R(0.25, 0.45); spores.pos[i * 3 + 2] += Math.cos(t * 0.7 + i) * dt * 0.15;
    }
    spores.geo.attributes.position.needsUpdate = true;
  }
  // fireflies: blink and drift
  flies.m.opacity = k;
  if (k > 0.02) { flies.st.forEach((f, i) => { const blink = Math.max(0, Math.sin(t * f.sp * 3 + f.ph)); flies.pos[i * 3] = f.x + Math.sin(t * f.sp + f.ph) * 1.5; flies.pos[i * 3 + 2] = f.z + Math.cos(t * f.sp * 0.8 + f.ph) * 1.5;
    flies.pos[i * 3 + 1] = height(f.x, f.z) + f.y + Math.sin(t * 1.3 + f.ph) * 0.3 - (blink < 0.2 ? 99 : 0); }); flies.geo.attributes.position.needsUpdate = true; }
  // the eye
  if (eyes) { eyes.iris.material.opacity = k * 0.6; eyes.iris.rotation.z = t * 0.05; eyes.eyeM.opacity = Math.min(1, k * 1.2) * (0.8 + 0.2 * Math.sin(t * 3));
    WATER.owlRim.material.emissiveIntensity = k * 1.1; veins.material.opacity = k * (0.5 + 0.3 * Math.sin(t * 0.8)); }
};
})();
