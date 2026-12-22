/* ---------- day and night, and the garden darkening as you sin (the dark plan, step 1).
   About twelve minutes from dawn to dusk, then six of night; a visit starts in Bosch's bright morning. Gluttony darkens the garden
   on top of the hour: a sinner's noon looks like dusk, a sinner's night turns fever-bright and strange. Over the blue mountains an
   eclipse keeps count: the more you have eaten, the more of the sun is covered, until only its ring of light is left.
   It owns the sky, the sun, the hemisphere light and the fog each frame; mountains.js darkens its hollow on top of what this sets.
   Tests: ?tod=0..1 (0 dawn, 0.33 noon, 0.67 dusk, 0.83 midnight), ?daylen=seconds for the whole cycle. ---------- */
(() => {
const DN = window.DAYNIGHT = {night: 0, dark: 0, psy: 0, tod: 0};
const LEN = +(Q.get('daylen') || 1080);                     // seconds for dawn → dusk → night → dawn
let tod = Q.has('tod') ? +Q.get('tod') : 0.12;            // mid-morning
const fog = edenScene.fog;
let sky = null;
edenScene.traverse(o => { if (!sky && o.material && o.material.uniforms && o.material.uniforms.hi) sky = o.material; });
const C = (h) => new T.Color(h);
const P = {                                                // [horizon, zenith, hemi sky, hemi ground, hemi k, sun colour, sun k]
  day:   [C('#e6ecd8'), C('#7fa6c4'), C('#f6f1de'), C('#5d6a32'), 0.7, C('#fff3d8'), 0.9],
  dusk:  [C('#e9a66a'), C('#3b3a7a'), C('#f2c9a0'), C('#4a3a2a'), 0.42, C('#ffae6a'), 0.55],
  night: [C('#1a2540'), C('#04050d'), C('#7f9cff'), C('#101818'), 0.17, C('#a9c0ff'), 0.2],
  fever: [C('#0f5a5a'), C('#3a0d55'), C('#d07cff'), C('#0d3a3a'), 0.3, C('#ff7ae0'), 0.35],
};
const tmp = [C('#000'), C('#000'), C('#000'), C('#000'), 0, C('#000'), 0];
function mix(a, b, k) { for (let i = 0; i < 7; i++) tmp[i] = typeof a[i] === 'number' ? a[i] + (b[i] - a[i]) * k : tmp[i].copy(a[i]).lerp(b[i], k); return tmp; }
const cur = [C('#000'), C('#000'), C('#000'), C('#000'), 0, C('#000'), 0];
function set(src) { for (let i = 0; i < 7; i++) cur[i] = typeof src[i] === 'number' ? src[i] : cur[i].copy(src[i]); }

/* stars, a moon, and the eclipse over the blue mountains */
const N = 900, sp = new Float32Array(N * 3);
for (let i = 0; i < N; i++) { const u = Math.random() * 2 - 1, a = Math.random() * 6.283, y = Math.abs(u) * 0.95 + 0.05, r = Math.sqrt(1 - y * y); sp[i * 3] = Math.cos(a) * r * 470; sp[i * 3 + 1] = y * 470; sp[i * 3 + 2] = Math.sin(a) * r * 470; }
const sg = new T.BufferGeometry(); sg.setAttribute('position', new T.BufferAttribute(sp, 3));
const stars = new T.Points(sg, new T.PointsMaterial({color: '#fff8e8', size: 1.6, sizeAttenuation: false, transparent: true, opacity: 0, depthWrite: false, fog: false}));
stars.renderOrder = -1; edenScene.add(stars);
function disc(r0, r1, stops) { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), g = x.createRadialGradient(128, 128, r0, 128, 128, r1); stops.forEach(([o, s]) => g.addColorStop(o, s)); x.fillStyle = g; x.fillRect(0, 0, 256, 256); return new T.CanvasTexture(c); }
const moon = new T.Sprite(new T.SpriteMaterial({map: disc(0, 128, [[0, '#f4f2ff'], [0.32, '#e2e4f6'], [0.36, 'rgba(190,200,255,0.35)'], [1, 'rgba(160,180,255,0)']]), transparent: true, depthWrite: false, fog: false, opacity: 0}));
moon.scale.setScalar(60); edenScene.add(moon);
const ecl = new T.Group(); edenScene.add(ecl);           // over the highest blue mountain, low in the sky
const eSun = new T.Sprite(new T.SpriteMaterial({map: disc(0, 128, [[0, '#fffbe8'], [0.3, '#fff2c4'], [0.42, 'rgba(255,220,150,0.5)'], [1, 'rgba(255,200,120,0)']]), transparent: true, depthWrite: false, fog: false, blending: T.AdditiveBlending}));
eSun.scale.setScalar(46); ecl.add(eSun);
const eMoon = new T.Sprite(new T.SpriteMaterial({map: disc(0, 128, [[0, '#120c18'], [0.29, '#120c18'], [0.31, 'rgba(18,12,24,0)'], [1, 'rgba(0,0,0,0)']]), transparent: true, depthWrite: false, fog: false}));
eMoon.scale.setScalar(46); ecl.add(eMoon);
const ring = new T.Sprite(new T.SpriteMaterial({map: disc(0, 128, [[0, 'rgba(0,0,0,0)'], [0.27, 'rgba(0,0,0,0)'], [0.3, 'rgba(255,245,220,1)'], [0.36, 'rgba(255,200,150,0.45)'], [1, 'rgba(255,160,120,0)']]), transparent: true, depthWrite: false, fog: false, blending: T.AdditiveBlending, opacity: 0}));
ring.scale.setScalar(70); ecl.add(ring);
let eclK = 0;

/* the screen: colour grading and a breathing edge when the fever comes */
const veil = document.createElement('div');
veil.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:4;opacity:0;background:radial-gradient(ellipse at center,transparent 45%,#2a0838 85%,#0a0212 100%);mix-blend-mode:multiply';
document.body.append(veil);
const smooth01 = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const dir = new T.Vector3();
let lastFilter = '';
DN.tick = (dt, t) => {
  if (HELL.in || (window.SANCTUARY && SANCTUARY.in) || (window.WATER && WATER.inGrotto)) { veil.style.opacity = 0; if (lastFilter) { renderer.domElement.style.filter = lastFilter = ''; } return; }
  tod = (tod + dt / LEN) % 1; DN.tod = tod;
  // the hour: 0..0.67 is day (sun up), 0.67..1 night; dawn and dusk blend
  const day = tod < 0.667 ? Math.sin(tod / 0.667 * Math.PI) : 0;          // sun height, 0..1
  const nightK = tod < 0.04 ? 1 - tod / 0.04 : tod < 0.627 ? 0 : tod < 0.7 ? (tod - 0.627) / 0.073 : tod > 0.96 ? 1 : 1;
  const duskK = Math.max(0, 1 - day * 3.2) * (1 - nightK);                 // low sun, morning or evening
  // sin: a sinner's noon looks like dusk; from five fruit on, the fever
  const sin = window.GAME ? GAME.sin : 0, sinDark = smooth01(0, 6, sin) * 0.75, psy = smooth01(4.5, 8, sin) * (0.6 + 0.4 * nightK);
  DN.night = nightK; DN.dark = Math.max(nightK, sinDark, duskK * 0.5); DN.psy = psy; DN.sin = sin;
  set(P.day);
  set(mix(cur, P.dusk, Math.min(1, duskK + sinDark * 0.9)));
  set(mix(cur, P.night, Math.max(nightK, smooth01(0.55, 1, sinDark) * 0.5)));
  if (psy > 0) { const hue = (Math.sin(t * 0.21) * 0.5 + 0.5); set(mix(cur, P.fever, psy * (0.75 + 0.25 * Math.sin(t * 0.9)))); cur[1].offsetHSL(hue * 0.08 * psy, 0, 0); }
  if (sky) { sky.uniforms.lo.value.copy(cur[0]); sky.uniforms.hi.value.copy(cur[1]); }   // (lo is the same colour object as the fog's)
  fog.color.copy(cur[0]); fog.near = (60 - 35 * DN.dark) * QUALITY.fog; fog.far = (230 - 110 * DN.dark) * QUALITY.fog;
  hemi.color.copy(cur[2]); hemi.groundColor.copy(cur[3]); hemi.intensity = cur[4];
  sun.color.copy(cur[5]); sun.intensity = cur[6];
  // the sun crosses from east (right) to west; at night the moon takes its place and casts the shadows
  const a = tod < 0.667 ? tod / 0.667 * Math.PI : (tod - 0.667) / 0.333 * Math.PI;
  dir.set(Math.cos(a) * 0.8, Math.max(0.18, Math.sin(a)), -0.35).normalize();
  sun.position.copy(sun.target.position).addScaledVector(dir, 90);
  moon.material.opacity = nightK; moon.position.copy(camera.position).addScaledVector(dir, 420);
  stars.material.opacity = Math.max(nightK * 0.95, sinDark * 0.3); stars.position.copy(camera.position);
  // the eclipse: its cover follows how much you have eaten
  eclK += (smooth01(0, 8, sin) - eclK) * Math.min(1, dt * 0.8);
  ecl.position.set(camera.position.x + 30 * 2.6, 150, camera.position.z - 300);
  eMoon.position.set((1 - eclK) * 30, (1 - eclK) * 12, 0.1); ring.material.opacity = smooth01(0.85, 1, eclK); eSun.material.opacity = (1 - nightK * 0.8) * (1 - smooth01(0.9, 1, eclK) * 0.7);
  eMoon.material.opacity = sin > 0 ? 1 - nightK * 0.6 : 0; ecl.visible = sin > 0 || nightK < 1;
  // the screen: grading, and at the fever a slow breath at the edges
  const breath = psy > 0 ? 0.35 + 0.65 * (Math.sin(t * 1.4) * 0.5 + 0.5) : 0;
  veil.style.opacity = (psy * 0.85 * breath + sinDark * 0.25).toFixed(3);
  const f = psy > 0.02 ? `${window.OMEN && OMEN.fringe ? 'url(#omen-fringe) ' : ''}saturate(${(1 + psy * 0.9).toFixed(2)}) hue-rotate(${(Math.sin(t * 0.17) * 40 * psy).toFixed(1)}deg) contrast(${(1 + psy * 0.15).toFixed(2)})` : '';
  if (f !== lastFilter) { renderer.domElement.style.filter = lastFilter = f; }
};
DN.set = v => { tod = ((v % 1) + 1) % 1; };
})();
