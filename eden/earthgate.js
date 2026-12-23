/* ---------- the way to Earth: a worn path from the meadow runs east (the middle panel hangs to the right of Eden)
   to an orb at the edge of the garden. Look into it to watch Earth live; join it to go to the Garden of Earthly Delights.
   Loaded after the page's main script and uses its globals. ---------- */
(() => {
const EG = window.EARTHGATE = {};
const GATE = [55, -2], PATH = [[7.5, 7.2], [12, 6.4], [20, 5.2], [28, 3], [36, 1.2], [44, 0], [50, -1.2], [GATE[0] - 1.8, GATE[1]]];
let leaving = 0;

function dirtTexture() {
  const c = document.createElement('canvas'); c.width = 64; c.height = 256; const x = c.getContext('2d');
  x.fillStyle = '#b49a6a'; x.fillRect(0, 0, 64, 256);
  for (let i = 0; i < 900; i++) { const v = Math.random(); x.fillStyle = v < 0.5 ? `rgba(90,70,40,${Math.random() * 0.25})` : `rgba(230,215,170,${Math.random() * 0.25})`; x.fillRect(Math.random() * 64, Math.random() * 256, 1 + Math.random() * 3, 1 + Math.random() * 3); }
  const grd = x.createLinearGradient(0, 0, 64, 0); grd.addColorStop(0, '#6f8a3a'); grd.addColorStop(0.18, '#b49a6a00'); grd.addColorStop(0.82, '#b49a6a00'); grd.addColorStop(1, '#6f8a3a');
  x.fillStyle = grd; x.fillRect(0, 0, 64, 256);           // grass creeping in at the edges
  const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.encoding = T.sRGBEncoding; return t;
}
function makePath() {
  const curve = new T.CatmullRomCurve3(PATH.map(([x, z]) => new T.Vector3(x, 0, z)), false, 'centripetal');
  const N = 260, L = curve.getLength(), pos = [], uv = [], idx = [];
  for (let i = 0; i <= N; i++) {
    const u = i / N, p = curve.getPointAt(u), tg = curve.getTangentAt(u), half = 0.95 + Math.sin(u * 17) * 0.12;
    for (const s of [-1, 1]) { const x = p.x - tg.z * half * s, z = p.z + tg.x * half * s; pos.push(x, height(x, z) + 0.04, z); uv.push((s + 1) / 2, u * L / 4); }
    if (i < N) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
  }
  const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
  const m = new T.Mesh(geo, new T.MeshStandardMaterial({map: dirtTexture(), roughness: 1, polygonOffset: true, polygonOffsetFactor: -1}));
  m.receiveShadow = true; edenScene.add(m);
  // little pink stones marking the way, and flowers along it
  const pink = new T.MeshStandardMaterial({color: '#e2a3a0', roughness: 0.6}), sg = new T.SphereGeometry(0.16, 8, 6);
  const petal = [new T.MeshStandardMaterial({color: '#f4f0e0'}), new T.MeshStandardMaterial({color: '#d8464a'}), new T.MeshStandardMaterial({color: '#e8c548'})], pg = new T.SphereGeometry(0.06, 6, 4);
  for (let i = 1; i < 22; i++) { const u = i / 22, p = curve.getPointAt(u), tg = curve.getTangentAt(u);
    for (const s of [-1, 1]) { const x = p.x - tg.z * 1.25 * s, z = p.z + tg.x * 1.25 * s, st = new T.Mesh(sg, pink); st.scale.y = 0.6; st.position.set(x, height(x, z) + 0.05, z); edenScene.add(st); } }
  for (let i = 0; i < 120; i++) { const u = Math.random(), p = curve.getPointAt(u), tg = curve.getTangentAt(u), s = Math.random() < 0.5 ? -1 : 1, off = 1.5 + Math.random() * 1.2;
    const x = p.x - tg.z * off * s, z = p.z + tg.x * off * s, f = new T.Mesh(pg, petal[i % 3]); f.position.set(x, height(x, z) + 0.12, z); edenScene.add(f); }
}
/* the orb: a crystal globe on a pink stand with the world below turning inside it. Gaze into it to watch Earth live; join it to go there. */
const globe = new T.ShaderMaterial({transparent: true, uniforms: {t: {value: 0}, k: {value: 0}},
  vertexShader: 'varying vec3 n,vw;varying vec3 lp;void main(){lp=position;n=normalize(normalMatrix*normal);vec4 m=modelViewMatrix*vec4(position,1.);vw=normalize(-m.xyz);gl_Position=projectionMatrix*m;}',
  fragmentShader: 'uniform float t,k;varying vec3 n,vw,lp;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}' +
    'float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}' +
    'void main(){vec3 d=normalize(lp);float lon=atan(d.z,d.x)+t*.12,lat=d.y;' +
    'vec2 q=vec2(lon*2.,lat*3.);float land=ns(q*2.)*.6+ns(q*5.)*.4;' +
    'vec3 sky=mix(vec3(.75,.85,.95),vec3(.45,.62,.85),lat*.5+.5);' +
    'vec3 hills=mix(vec3(.38,.55,.25),vec3(.62,.72,.36),land);' +
    'float hor=smoothstep(.05,-.05,lat-(land-.5)*.35);vec3 c=mix(sky,hills,hor);' +
    'float pool=smoothstep(.62,.66,ns(q*3.+7.))*hor;c=mix(c,vec3(.35,.6,.75),pool);' +                  // pools of the garden
    'float tw=step(.94,ns(vec2(lon*9.,1.)))*smoothstep(.35,.05,lat)*hor;c=mix(c,vec3(.93,.62,.6),tw);' +   // pink towers on the horizon
    'float dots=step(.985,h(floor(vec2(lon*60.,lat*40.)+floor(t*2.))))*hor;c=mix(c,vec3(.98,.9,.85),dots*.8);' + // the crowds, moving
    'float fr=pow(1.-max(0.,dot(n,vw)),2.5);c=mix(c,vec3(.95,.98,1.),fr*.75);' +
    'float sp=pow(max(0.,dot(reflect(-vw,n),normalize(vec3(.4,.8,.5)))),40.);c+=sp*.8;' +
    'c=mix(c,vec3(1.),k);gl_FragColor=vec4(c,.92);}'});
let orb = null, lens = null;
function makeOrb() {
  const y = height(...GATE), g = new T.Group();
  const flesh = new T.MeshStandardMaterial({color: '#e7a9a5', roughness: 0.5}), dark = new T.MeshStandardMaterial({color: '#b86f6c', roughness: 0.6});
  const stand = new T.Mesh(new T.LatheGeometry([[0.9, 0], [0.75, 0.2], [0.3, 0.5], [0.22, 1.0], [0.35, 1.2], [0.18, 1.5], [0.6, 1.75], [0.75, 1.9], [0.5, 1.95]].map(p => new T.Vector2(...p)), 24), flesh);
  stand.castShadow = true; g.add(stand);
  for (let i = 0; i < 6; i++) {                             // petals cupping the globe, as Bosch's fountain cups its sphere
    const a = i / 6 * 6.28, p = new T.Mesh(new T.SphereGeometry(0.45, 12, 8, 0, 6.28, 0, 1.2), dark);
    p.scale.set(0.6, 1, 0.25); p.position.set(Math.cos(a) * 0.55, 1.95, Math.sin(a) * 0.55); p.rotation.set(0, -a, 0); p.rotateZ(-0.7); g.add(p);
  }
  const ball = new T.Mesh(new T.SphereGeometry(1.0, 48, 32), globe); ball.position.y = 2.9; g.add(ball);
  const lamp = new T.PointLight('#e8f4ff', 0.7, 8); lamp.position.y = 2.9; g.add(lamp);
  g.position.set(GATE[0], y - 0.05, GATE[1]); edenScene.add(g);
  orb = {g, ball};
  named.push({g, name: 'The orb of the world below  ·  E to look into it', r: 2.4, use: gaze});
}
/* the demo (the public copy, or ?demo): the Earth panel is not out yet, so the orb shows a painted glimpse of it, moving, and says so */
const DEMO = Q.has('demo') || window.CLOSED || /github\.io$/.test(location.hostname);
function earthGlimpse(cv) {
  const x = cv.getContext('2d'), W = cv.width, H = cv.height, t0 = performance.now();
  const bathers = Array.from({length: 26}, (_, i) => ({a: i / 26 * 6.28, r: 0.55 + Math.random() * 0.4, c: ['#f3d9c4', '#e8c2a8', '#3a2a24', '#f6e4d4'][i % 4]}));
  const riders = Array.from({length: 22}, (_, i) => ({a: i / 22 * 6.28, c: ['#f2efe6', '#5a3a2a', '#c98a4a', '#2b2b2b', '#d9b48a'][i % 5]}));
  const towers = [[0.2, '#e9a1a6', 0.9], [0.5, '#5a84c6', 1.25], [0.8, '#e9a1a6', 0.85], [0.35, '#d07f86', 0.6], [0.66, '#7aa0d4', 0.65]];
  (function frame() {
    if (!cv.isConnected) return;
    const t = (performance.now() - t0) / 1000;
    const sky = x.createLinearGradient(0, 0, 0, H * 0.35); sky.addColorStop(0, '#b9d3e2'); sky.addColorStop(1, '#e6ecd6');
    x.fillStyle = sky; x.fillRect(0, 0, W, H);
    x.fillStyle = '#9fb36a'; x.fillRect(0, H * 0.3, W, H);                               // the meadow, tilted up as Bosch paints it
    for (const [px, col, sc] of towers) {                                                 // the fantastic towers of the four rivers on the horizon
      const bx = px * W, by = H * 0.34, h = H * 0.17 * sc;
      x.fillStyle = col; x.beginPath(); x.moveTo(bx - h * 0.18, by); x.quadraticCurveTo(bx - h * 0.3, by - h * 0.5, bx - h * 0.05, by - h * 0.8);
      x.lineTo(bx, by - h); x.lineTo(bx + h * 0.05, by - h * 0.8); x.quadraticCurveTo(bx + h * 0.3, by - h * 0.5, bx + h * 0.18, by); x.fill();
      x.fillStyle = '#ffffff55'; x.fillRect(bx - h * 0.04, by - h * 0.7, h * 0.03, h * 0.5);
    }
    x.fillStyle = '#6f9fc4'; x.fillRect(0, H * 0.335, W, H * 0.02);                         // the far lake
    // the round pool of the bathing women, and the cavalcade riding round it
    const cx = W / 2, cy = H * 0.6, rx = W * 0.26, ry = H * 0.09;
    x.fillStyle = '#5f93bb'; x.beginPath(); x.ellipse(cx, cy, rx, ry, 0, 0, 7); x.fill();
    x.strokeStyle = '#ffffff55'; x.lineWidth = 2; x.beginPath(); x.ellipse(cx, cy, rx * 0.8, ry * 0.75, 0, t * 0.3, t * 0.3 + 2); x.stroke();
    for (const b of bathers) { const bx = cx + Math.cos(b.a + t * 0.05) * rx * b.r * 0.85, by = cy + Math.sin(b.a + t * 0.05) * ry * b.r * 0.85 - Math.abs(Math.sin(t * 2 + b.a * 3)) * 2;
      x.fillStyle = b.c; x.beginPath(); x.arc(bx, by - 4, 3.2, 0, 7); x.fill(); x.fillRect(bx - 2.2, by - 2, 4.4, 5); }
    const ring = riders.map(r => { const a = r.a + t * 0.35; return {r, a, x: cx + Math.cos(a) * rx * 1.45, y: cy + Math.sin(a) * ry * 2.1}; }).sort((p, q) => p.y - q.y);
    for (const p of ring) { const s = 0.7 + (p.y - cy + ry * 2.1) / (ry * 4.2) * 0.6, hop = Math.abs(Math.sin(t * 6 + p.r.a * 5)) * 2 * s;
      x.fillStyle = p.r.c; x.beginPath(); x.ellipse(p.x, p.y - 5 * s - hop, 7 * s, 3.5 * s, 0, 0, 7); x.fill();        // the beast
      x.fillRect(p.x + Math.cos(p.a + 1.57) * 6 * s - s, p.y - 9 * s - hop, 2 * s, 5 * s);
      x.fillStyle = '#f1dcc8'; x.beginPath(); x.arc(p.x, p.y - 12 * s - hop, 2.4 * s, 0, 7); x.fill(); }                 // its naked rider
    for (let i = 0; i < 7; i++) { const a = t * 0.6 + i, bx = W * 0.3 + Math.cos(a) * W * 0.18 + i * 18, by = H * 0.2 + Math.sin(a * 1.3) * H * 0.05, w = Math.sin(t * 9 + i) * 3;
      x.strokeStyle = '#2a2a2a'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(bx - 5, by - w); x.lineTo(bx, by); x.lineTo(bx + 5, by - w); x.stroke(); }
    for (let i = 0; i < 6; i++) { const fx = W * (0.12 + i * 0.16), fy = H * 0.82 + Math.sin(i * 2) * H * 0.05, k = 1 + Math.sin(t * 1.5 + i) * 0.04;   // giant fruits in the foreground
      x.fillStyle = ['#c8231c', '#2a0b3a', '#d8241a', '#9e0b17', '#e08a2a', '#c8231c'][i]; x.beginPath(); x.arc(fx, fy, 15 * k, 0, 7); x.fill();
      x.fillStyle = '#ffffff44'; x.beginPath(); x.arc(fx - 5, fy - 5, 4, 0, 7); x.fill(); }
    requestAnimationFrame(frame);
  })();
}
function gaze() {
  if (leaving) return;
  if (lens) { if (DEMO) { unGaze(); say('The orb', 'The glass is as far as you can go. Earth is closed for now.', 4000); } else join(); return; }
  lens = document.createElement('div');
  lens.style.cssText = 'position:fixed;left:50%;top:46%;width:min(74vmin,640px);aspect-ratio:1;transform:translate(-50%,-50%) scale(.2);opacity:0;transition:transform .9s cubic-bezier(.2,.8,.2,1),opacity .6s;z-index:60;pointer-events:none;';
  lens.innerHTML = '<div style="position:absolute;inset:0;border-radius:50%;overflow:hidden;box-shadow:0 0 0 6px #e7a9a5,0 0 0 12px #b86f6c,0 20px 70px #0008;background:#cfe0ea">' +
    (DEMO ? '<canvas width="480" height="480" style="position:absolute;inset:0;width:100%;height:100%"></canvas>'
          : '<iframe src="earth/index.html" title="Earth" style="position:absolute;left:-30%;top:-30%;width:160%;height:160%;border:0;pointer-events:none"></iframe>') +
    '<div style="position:absolute;inset:0;border-radius:50%;background:radial-gradient(circle at 35% 28%,#fff8 0,#fff0 22%),radial-gradient(circle,#0000 55%,#0005 100%)"></div></div>' +
    '<div style="position:absolute;left:50%;transform:translateX(-50%);top:' + (DEMO ? '-8px' : '-62px') + ';white-space:nowrap;text-align:center;font:15px Georgia,serif;color:#fff6dc;background:#1d1712e6;padding:6px 14px;border-radius:16px">' +
    (DEMO ? '<b>Earth</b> · a glimpse of the garden of earthly delights<br><small>Earth is closed for now: you can only look.</small><br>' : '<b>Earth</b> · the garden of earthly delights, as it is now<br>') + (DEMO ? (window.MOBILE ? '<b>Back</b> step back</div>' : '<kbd style="border:1px solid #fff8;padding:1px 6px;border-radius:4px">Esc</kbd> step back</div>') : window.MOBILE ? '<b>Use</b> join it &nbsp; <b>Back</b> step back</div>' : '<kbd style="border:1px solid #fff8;padding:1px 6px;border-radius:4px">E</kbd> join it &nbsp; <kbd style="border:1px solid #fff8;padding:1px 6px;border-radius:4px">Esc</kbd> step back</div>');
  lens.id = 'earthlens'; document.body.appendChild(lens);
  if (DEMO) earthGlimpse(lens.querySelector('canvas'));
  requestAnimationFrame(() => { if (!lens) return; lens.style.transform = 'translate(-50%,-50%) scale(1)'; lens.style.opacity = 1; });
  if (audio() && window.SOUNDSCAPE && SOUNDSCAPE.musical) { const t = AC.currentTime, d = out(0.3); voice(t, 1.6, [520, [660, 0.5], [780, 1]], [3, 5], 0.15, d); }
}
function unGaze() { if (!lens) return; const l = lens; lens = null; l.style.opacity = 0; l.style.transform = 'translate(-50%,-50%) scale(.2)'; setTimeout(() => l.remove(), 700); }
addEventListener('keydown', e => { if (e.code === 'Escape') unGaze(); });
function join() {
  if (leaving) return;
  if (DEMO) { say('The orb', 'The glass mists over. <i>This is just a demo:</i> the Garden of Earthly Delights opens in the full game.', 5000); if (audio() && window.SOUNDSCAPE && SOUNDSCAPE.musical) { const t = AC.currentTime; voice(t, 1.2, [440, [330, 1]], [3, 5], 0.15, out(0.3)); } return; }
  leaving = 0.001;
  say('The orb', 'The glass grows bright, and the world below pulls you in...', 3000);
  if (lens) lens.style.transform = 'translate(-50%,-50%) scale(3)';
  if (audio() && window.SOUNDSCAPE && SOUNDSCAPE.musical) { const t = AC.currentTime, d = out(0.4); voice(t, 2.2, [330, [440, 0.5], [660, 1]], [3, 6], 0.25, d); }
}
let ready = false;
EG.tick = (dt, t) => {
  if (!ready) { if (!window.KIND) return; ready = true; makePath(); makeOrb(); if (Q.has('gaze')) gaze(); }   // ?gaze: test the lens
  if (HELL.in || !orb) { unGaze(); return; }
  globe.uniforms.t.value = t; orb.ball.rotation.y = t * 0.1; orb.ball.position.y = 2.9 + Math.sin(t * 1.2) * 0.05;
  if (lens && Math.hypot(me.x - GATE[0], me.z - GATE[1]) > 5) unGaze();          // walking off breaks the gaze
  if (leaving) {
    leaving += dt; globe.uniforms.k.value = Math.min(1, leaving / 1.2);
    let w = document.getElementById('earthfade');
    if (!w) { w = document.createElement('div'); w.id = 'earthfade'; w.style.cssText = 'position:fixed;inset:0;background:#fffaf0;opacity:0;pointer-events:none;transition:opacity 1.4s;z-index:99'; document.body.appendChild(w); requestAnimationFrame(() => w.style.opacity = 1); }
    if (leaving > 1.9 && !EG.gone) { EG.gone = true; location.href = 'earth/index.html' + (window.GAME && GAME.sin ? '?sin=' + GAME.sin : ''); }
  }
};
})();
