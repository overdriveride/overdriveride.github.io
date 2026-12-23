/* ---------- Gluttony: the first sin, played through.
   Fruit in Eden gives strength but make you heavy and slow. Brambles seal the small dark door, and only
   someone strong enough can tear them away: you have to sin a little to go down. In hell the Prince smells the
   fruit on you. The more you ate, the faster he notices you, and the slower you are to get away. Pry open the
   crack of light behind his chair to escape. If he notices you first, you go through his orb like the others.
   At the shrine near God you can give fruit back: lighter, but weaker.
   Loaded after the page's main script, so it uses that script's globals (T, me, named, say, HELL, goHell …). ---------- */
(() => {
// for now the garden is played without gluttony: fruit is only fruit, no meter, no shrine, no thorns (?gula brings it all back)
const OFF = !Q.has('gula') && !Q.has('sin');
const G = window.GAME = {off: OFF, sin: +(Q.get('sin') || 0), need: 3, max: 8, speedK: 1, broken: false, hunt: false,
  dread: 0, pry: 0, eaten: 0, deaths: 0, peak: 0, cine: null, end: null, t0: 0};
const SIN_POWER = ['', 'Your arms feel strong.', 'Juice runs down your chin. You feel stronger, and heavier.',
  'Strong enough to tear through thorns now. Your belly is tight as a drum.', 'Your fingers are swelling, red and seedy.',
  'Every step is an effort. The sweetness will not leave your mouth.', 'You can smell yourself: overripe fruit.',
  'You are very strong, and very slow.', 'You are more fruit than person.'];
const TASTE = ['Sweet, and still warm from the sun.', 'It tastes the way its colour looks.', 'Juice runs down your chin. No one minds.', 'It tastes like something you once knew the name of.', 'By tomorrow it will have grown back.'];
const STAGE = ['Unspoilt', 'Peckish', 'Sated', 'Full', 'Swollen', 'Heavy', 'Overripe', 'Bloated', 'Rotting sweet'];

/* ---------- the screen: a gluttony meter, the body's state, the tint of what you have eaten ---------- */
const css = document.createElement('style');
css.textContent = `
#sin{position:fixed;right:20px;top:16px;width:250px;padding:10px 14px;background:#f4ead6e6;border-radius:6px;box-shadow:0 2px 10px #0003;pointer-events:none}
#sin h2{margin:0;font:600 22px/1 'Grenze Gotisch',serif;color:#b3152a}
#sin .cells{display:flex;gap:3px;margin:8px 0 4px;position:relative}
#sin .cells i{flex:1;height:12px;border:1px solid #8a6a5a;border-radius:2px;background:#fff8ee}
#sin .cells i.on{background:linear-gradient(#e0412f,#8c140c);border-color:#5c0d07}
#sin .cells i.gate{margin-left:9px}
#sin .cells i.gate::before{content:'';position:absolute;margin:-5px 0 0 -8px;width:2px;height:22px;background:#2b1216}
#sin small{display:block;font-size:14px;line-height:1.25;color:#5a3a30}
#sin .dread{display:none;margin-top:7px}
#sin .dread b{display:block;font:600 15px Grenze,serif;color:#5c0d07}
#sin .dread span{display:block;height:8px;background:#2b121633;border-radius:4px;overflow:hidden}
#sin .dread span i{display:block;height:100%;width:0;background:#8c140c}
#sin.hell .dread{display:block}
#tint{position:fixed;inset:0;pointer-events:none;opacity:0;transition:opacity .4s}
#endcard{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);width:min(460px,90vw);padding:22px 26px;background:#f4ead6f5;border-radius:6px;box-shadow:0 6px 30px #000a;text-align:center}
#endcard h2{margin:0 0 8px;font:600 40px/1 'Grenze Gotisch',serif;color:#b3152a}
#endcard p{margin:6px 0}
#endcard kbd{font:600 14px Grenze,serif;padding:0 5px;border:1px solid #8a6a5a;border-radius:3px;background:#fff8ee}`;
document.head.append(css);
const hud = document.createElement('div'); hud.id = 'sin';
hud.innerHTML = '<h2>Gluttony</h2><div class="cells">' + Array.from({length: G.max}, (_, i) => `<i class="${i === G.need ? 'gate' : ''}"></i>`).join('') +
  '</div><small class="st"></small><small class="pw"></small><div class="dread"><b>The Prince smells you</b><span><i></i></span></div>';
const tint = document.createElement('div'); tint.id = 'tint';
const card = document.createElement('div'); card.id = 'endcard'; card.hidden = true;
document.body.append(tint, hud, card);
$('#help').innerHTML += ' <kbd>E</kbd> by a fruit tree or plant to eat its fruit.' + (OFF ? '' : ' Thorns seal the dark door: only the strong get through.');
function drawHud() {
  hud.style.display = OFF && !G.hunt ? 'none' : ''; for (const s of ['h2', '.cells', '.st', '.pw']) hud.querySelector(s).style.display = OFF ? 'none' : '';
  hud.querySelectorAll('.cells i').forEach((c, i) => c.classList.toggle('on', i < G.sin));
  hud.querySelector('.st').textContent = STAGE[G.sin] + (G.sin < G.need ? ` · ${G.need - G.sin} more to tear the thorns` : ' · strong enough to go down');
  hud.querySelector('.pw').textContent = `Strength ${G.sin} · speed ${Math.round(G.speedK * 100)}%`;
  hud.classList.toggle('hell', G.hunt);
}
G.setSin = n => setSin(n); G.FRUIT_M = () => M; G.startHunt = () => startHunt();   // fall.js: the expulsion                                // the feast (heaven.js) feeds this too
function setSin(n) {
  if (OFF) n = 0;
  G.sin = Math.max(0, Math.min(G.max, n)); G.peak = Math.max(G.peak, G.sin);
  G.speedK = 1 - 0.065 * G.sin;                           // each fruit: stronger, and slower
  drawHud();
}

/* ---------- sounds ---------- */
function crunch() {
  if (!audio()) return; const t = AC.currentTime, d = out(0.5);
  for (let i = 0; i < 4; i++) hiss(t + i * 0.13 + Math.random() * 0.04, 0.09, 900 + Math.random() * 1400, 1.2, 0.6, d);
  hiss(t + 0.6, 0.35, 300, 1.5, 0.35, d);                   // and a wet swallow
}
function thump(k) { if (!audio()) return; const t = AC.currentTime, o = AC.createOscillator(), g = AC.createGain();
  o.frequency.setValueAtTime(70, t); o.frequency.exponentialRampToValueAtTime(40, t + 0.15);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.5 * k, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
  o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + 0.25); }
function chord(fs, vol) { if (!audio() || !(window.SOUNDSCAPE && SOUNDSCAPE.musical)) return; const t = AC.currentTime, d = out(0.0001);
  d.gain.exponentialRampToValueAtTime(vol, t + 0.5); d.gain.setValueAtTime(vol, t + 1.6); d.gain.exponentialRampToValueAtTime(0.0001, t + 3);
  for (const f of fs) { const o = AC.createOscillator(); o.type = 'triangle'; o.frequency.value = f; o.connect(d); o.start(t); o.stop(t + 3.1); } }

/* ---------- the fruit: real plants with fruit you can pick. Apple and cherry trees, strawberry patches,
   a blackberry bush and watermelons trailing on the ground. Each fruit you eat is one more measure of gluttony. ---------- */
function seedTexture(base, seed, size = 128) {
  const c = document.createElement('canvas'); c.width = c.height = size; const x = c.getContext('2d');
  x.fillStyle = base; x.fillRect(0, 0, size, size);
  if (seed) for (let r = 0; r < 10; r++) for (let k = 0; k < 12; k++) {
    const px = (k + (r % 2) * 0.5) * size / 12, py = 6 + r * size / 10; x.fillStyle = seed; x.beginPath(); x.ellipse(px, py, 1.6, 2.4, 0, 0, 7); x.fill(); }
  const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.encoding = T.sRGBEncoding; return t;
}
function melonTexture() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 64; const x = c.getContext('2d');
  x.fillStyle = '#3f7d2c'; x.fillRect(0, 0, 256, 64);
  for (let i = 0; i < 12; i++) { x.fillStyle = '#1f4a17'; x.beginPath(); for (let y = 0; y <= 64; y += 4) x.lineTo(i * 21.3 + Math.sin(y * 0.3 + i) * 3, y); for (let y = 64; y >= 0; y -= 4) x.lineTo(i * 21.3 + 8 + Math.sin(y * 0.3 + i) * 3, y); x.fill(); }
  const t = new T.CanvasTexture(c); t.wrapS = T.RepeatWrapping; t.encoding = T.sRGBEncoding; return t;
}
const LEAF = new T.MeshStandardMaterial({color: '#2f5e22', roughness: 0.85, side: T.DoubleSide});
const LEAF2 = new T.MeshStandardMaterial({color: '#3c6f28', roughness: 0.85, side: T.DoubleSide});
const BARK = new T.MeshStandardMaterial({color: '#5a4030', roughness: 1});
const STEM = new T.MeshStandardMaterial({color: '#4a6a22', roughness: 0.8});
const M = {
  apple: new T.MeshStandardMaterial({color: '#c4231b', roughness: 0.35, emissive: '#3a0703', emissiveIntensity: 0.35}),
  cherry: new T.MeshStandardMaterial({color: '#8e0a16', roughness: 0.15, metalness: 0.1, emissive: '#2a0004', emissiveIntensity: 0.4}),
  straw: new T.MeshStandardMaterial({map: seedTexture('#d8241a', '#f2d36b'), roughness: 0.35, emissive: '#3a0603', emissiveIntensity: 0.3}),
  black: new T.MeshStandardMaterial({color: '#25092f', roughness: 0.15, metalness: 0.15, emissive: '#10021a', emissiveIntensity: 0.5}),
  melon: new T.MeshStandardMaterial({map: melonTexture(), roughness: 0.4}),
};
function blob(r, mat, n = 1) {                            // a lumpy ball of leaves
  const g = new T.IcosahedronGeometry(r, 3), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const k = 1 + 0.16 * Math.sin(p.getX(i) * 5 / r + n) * Math.cos(p.getZ(i) * 4 / r + n) + 0.08 * Math.sin(p.getY(i) * 7 / r); p.setXYZ(i, p.getX(i) * k, p.getY(i) * k, p.getZ(i) * k); }
  g.computeVertexNormals(); const m = new T.Mesh(g, mat); m.castShadow = m.receiveShadow = true; return m;
}
function onCrown(o, [x, y, z, r], i) {                     // a point on the outside of a crown of leaves, in its lower half
  const a = i * 2.39 + 0.5, v = -0.55 + (i % 3) * 0.28, h = Math.sqrt(1 - v * v);
  o.position.set(x + Math.cos(a) * h * r * 1.02, y + v * r * 1.02, z + Math.sin(a) * h * r * 1.02);
}
function leafy(g, x, y, z, s) { const l = new T.Mesh(new T.CircleGeometry(s, 6), LEAF2); l.scale.y = 1.6; l.position.set(x, y, z); l.rotation.set(-1.2 + Math.random() * 0.6, Math.random() * 6.28, 0); g.add(l); }
/* each maker returns {g, fruit: [meshes]} */
const PLANT = {
  apple: {name: 'An apple tree', verb: 'pick an apple', what: 'The apple', make() {
    const g = new T.Group(), fruit = [];
    const trunk = new T.Mesh(new T.CylinderGeometry(0.16, 0.26, 2.2, 9), BARK); trunk.position.y = 1.1; trunk.castShadow = true; g.add(trunk);
    for (const [a, l] of [[0.5, 1], [2.6, 0.9], [4.4, 1.1]]) { const b = new T.Mesh(new T.CylinderGeometry(0.06, 0.1, l, 6), BARK); b.position.set(Math.cos(a) * 0.3, 2.2, Math.sin(a) * 0.3); b.rotation.set(Math.sin(a) * 0.7, 0, -Math.cos(a) * 0.7); g.add(b); }
    const crowns = [[0, 3.0, 0, 1.35], [0.8, 2.7, 0.3, 0.95], [-0.7, 2.75, -0.4, 1.0], [0.1, 2.6, -0.9, 0.85], [-0.3, 3.5, 0.5, 0.8]];
    crowns.forEach(([x, y, z, r], i) => { const b = blob(r, i % 2 ? LEAF : LEAF2, i); b.position.set(x, y, z); g.add(b); });
    for (let i = 0; i < 6; i++) { const f = new T.Mesh(new T.SphereGeometry(0.11, 12, 9), M.apple); onCrown(f, crowns[i % 4], i); f.scale.y = 0.9; f.castShadow = true; g.add(f); fruit.push(f); }
    return {g, fruit, r: 1.8};
  }},
  cherry: {name: 'A cherry tree', verb: 'pick cherries', what: 'The cherries', make() {
    const g = new T.Group(), fruit = [];
    const trunk = new T.Mesh(new T.CylinderGeometry(0.12, 0.22, 2.4, 9), new T.MeshStandardMaterial({color: '#6e4a3a', roughness: 0.9})); trunk.position.y = 1.2; trunk.castShadow = true; g.add(trunk);
    const cr = [[0, 3.1, 0, 1.15], [0.7, 2.8, 0.2, 0.8], [-0.6, 2.9, -0.3, 0.85], [0.2, 3.6, -0.2, 0.7]];
    cr.forEach(([x, y, z, r], i) => { const b = blob(r, i % 2 ? LEAF2 : LEAF, i + 3); b.position.set(x, y, z); g.add(b); });
    for (let i = 0; i < 6; i++) {                        // pairs of cherries on their stalks
      const pair = new T.Group(); onCrown(pair, cr[i % 3], i + 2);
      for (const s of [-1, 1]) { const c = new T.Mesh(new T.SphereGeometry(0.06, 10, 8), M.cherry); c.position.set(s * 0.05, -0.12, 0); pair.add(c);
        const st = new T.Mesh(new T.CylinderGeometry(0.006, 0.006, 0.14, 4), STEM); st.position.set(s * 0.025, -0.05, 0); st.rotation.z = s * 0.35; pair.add(st); }
      g.add(pair); fruit.push(pair);
    }
    return {g, fruit, r: 1.6};
  }},
  strawberry: {name: 'A strawberry patch', verb: 'pick a strawberry', what: 'The strawberry', make() {
    const g = new T.Group(), fruit = [], pts = [];
    for (let i = 0; i <= 10; i++) { const a = i / 10; pts.push(new T.Vector2(Math.sin(a * Math.PI) ** 0.8 * (0.035 + 0.02 * a), a * 0.09)); }
    const berry = new T.LatheGeometry(pts, 12);
    for (let p = 0; p < 7; p++) {                         // low plants of three-fingered leaves, the berries hanging beneath
      const px = Math.cos(p * 2.4) * (0.3 + p * 0.12), pz = Math.sin(p * 2.4) * (0.3 + p * 0.12);
      for (let l = 0; l < 7; l++) { const a = l / 7 * 6.28; leafy(g, px + Math.cos(a) * 0.12, 0.16 + Math.random() * 0.06, pz + Math.sin(a) * 0.12, 0.09); }
      if (p < 6) { const b = new T.Mesh(berry, M.straw); b.rotation.x = Math.PI; b.position.set(px + 0.15, 0.1, pz); b.castShadow = true; g.add(b); fruit.push(b); }
    }
    return {g, fruit, r: 1.2};
  }},
  blackberry: {name: 'A blackberry bush', verb: 'pick blackberries', what: 'The blackberries', make() {
    const g = new T.Group(), fruit = [], drupe = new T.SphereGeometry(0.022, 6, 5);
    [[0, 0.55, 0, 0.7], [0.5, 0.45, 0.2, 0.5], [-0.45, 0.5, -0.15, 0.55], [0.1, 0.9, -0.1, 0.45]].forEach(([x, y, z, r], i) => { const b = blob(r, i % 2 ? LEAF : LEAF2, i + 7); b.position.set(x, y, z); b.scale.y = 0.8; g.add(b); });
    for (let i = 0; i < 5; i++) {
      const a = i * 1.3, berry = new T.Group(); berry.position.set(Math.cos(a) * 0.72, 0.4 + (i % 3) * 0.2, Math.sin(a) * 0.72);
      for (let k = 0; k < 14; k++) { const d = new T.Mesh(drupe, M.black); const t = k / 14; d.position.set(Math.cos(k * 2.4) * 0.03 * Math.sin(t * 3.1), t * 0.07, Math.sin(k * 2.4) * 0.03 * Math.sin(t * 3.1)); berry.add(d); }
      g.add(berry); fruit.push(berry);
    }
    return {g, fruit, r: 1.2};
  }},
  melon: {name: 'Watermelons on the vine', verb: 'break open a watermelon', what: 'The watermelon', make() {
    const g = new T.Group(), fruit = [];
    const vine = new T.CatmullRomCurve3([[-1.4, 0.05, -0.6], [-0.6, 0.06, 0.2], [0.2, 0.05, -0.2], [1, 0.06, 0.5], [1.6, 0.05, 0]].map(p => new T.Vector3(...p)));
    g.add(new T.Mesh(new T.TubeGeometry(vine, 30, 0.025, 5), STEM));
    for (let i = 0; i < 18; i++) { const p = vine.getPoint(i / 17); leafy(g, p.x + (Math.random() - 0.5) * 0.3, 0.1, p.z + (Math.random() - 0.5) * 0.3, 0.16); }
    for (const [x, z, s] of [[-0.9, -0.15, 1], [0.35, 0.25, 0.85], [1.2, 0.05, 0.95]]) {
      const m = new T.Mesh(new T.SphereGeometry(0.28, 20, 14), M.melon); m.scale.set(1.25 * s, 0.85 * s, 0.95 * s); m.position.set(x, 0.22 * s, z); m.rotation.y = Math.random() * 3; m.castShadow = true; g.add(m); fruit.push(m);
    }
    return {g, fruit, r: 1.5};
  }},
};
const SPOTS = [['apple', -13, 9], ['strawberry', 12, 16], ['blackberry', -16, -3], ['melon', 10, -6],
  ['cherry', -6, -11], ['apple', 13, -32], ['strawberry', -24, -34], ['melon', 30, -22], ['cherry', 20, 10], ['strawberry', -9, 20]];
const plants = [];
function plantFruits() {
  for (const [kind, x0, z0] of SPOTS) {
    let x = x0, z = z0; for (let k = 0; k < 12 && !onLand(x, z, 1.5); k++) { x += 2; z += 1; }
    const P = PLANT[kind], made = P.make();
    made.g.position.set(x, height(x, z) - 0.03, z); made.g.rotation.y = Math.random() * 6.28; edenScene.add(made.g);
    const pl = {kind, g: made.g, fruit: made.fruit.map(m => ({m, s: m.scale.clone(), gone: 0})), ph: Math.random() * 6};
    pl.entry = {g: made.g, name: '', r: made.r, use: () => eat(pl)}; plants.push(pl);
  }
  growFruits();
}
function label(pl) { const left = pl.fruit.filter(f => !f.gone).length, P = PLANT[pl.kind]; pl.entry.name = P.name + (left ? '  ·  E to ' + P.verb : '  ·  picked bare'); }
function growFruits() {
  for (const pl of plants) { for (const f of pl.fruit) { f.gone = 0; f.m.visible = true; f.m.scale.copy(f.s); } label(pl); if (!named.includes(pl.entry)) named.push(pl.entry); }
}
function eat(pl) {
  if (G.cine) return;
  const f = pl.fruit.find(q => !q.gone);
  if (!f) { say(PLANT[pl.kind].name.replace(/^An? /, 'The '), 'There is nothing left on it.', 2500); return; }
  if (G.sin >= G.max) { say('Gluttony', 'You cannot fit another bite.', 3000); return; }
  f.gone = 0.001; label(pl);
  if (OFF) { G.eaten++; crunch(); say(PLANT[pl.kind].what, TASTE[G.eaten % TASTE.length], 4000); return; }
  G.eaten++; setSin(G.sin + 1); crunch(); G.shake = 0.5;
  say(PLANT[pl.kind].what, SIN_POWER[G.sin] + `<br><small>Strength ${G.sin} · speed ${Math.round(G.speedK * 100)}%</small>`, 4500);
}

/* ---------- the thorns over the small dark door ---------- */
let bramble = null, edenDoor = null, hellDoor = null;
function makeBramble(door) {
  const g = new T.Group(), wood = new T.MeshStandardMaterial({color: '#24170a', roughness: 0.9}), thornG = new T.ConeGeometry(0.035, 0.16, 5);
  const leaf = new T.MeshStandardMaterial({color: '#2f5a1f', roughness: 0.8, side: T.DoubleSide});
  for (let i = 0; i < 22; i++) {
    const pts = []; const x0 = (Math.random() - 0.5) * 2.4, sweep = (Math.random() - 0.5) * 2.6;
    for (let k = 0; k <= 5; k++) { const a = k / 5; pts.push(new T.Vector3(x0 + sweep * a + Math.sin(a * 5 + i) * 0.2, Math.sin(a * Math.PI) * (1.2 + Math.random() * 1.7), 0.1 + Math.random() * 0.4)); }
    const curve = new T.CatmullRomCurve3(pts), vine = new T.Mesh(new T.TubeGeometry(curve, 24, 0.035 + Math.random() * 0.03, 5), wood);
    vine.castShadow = true; g.add(vine);
    for (let k = 0; k < 9; k++) { const a = Math.random(), p = curve.getPoint(a), th = new T.Mesh(thornG, wood);
      th.position.copy(p); th.rotation.set(Math.random() * 6, Math.random() * 6, Math.random() * 6); g.add(th);
      if (k % 3 === 0) { const l = new T.Mesh(new T.CircleGeometry(0.09, 6), leaf); l.scale.y = 1.8; l.position.copy(p); l.rotation.set(Math.random() * 3, Math.random() * 3, 0); g.add(l); } }
  }
  if (window.PERF && PERF.merge) PERF.merge(g);           // 400 sticks, thorns and leaves drawn as three meshes
  g.position.copy(door.g.position); g.rotation.y = door.g.rotation.y; g.translateZ(0.25); edenScene.add(g);
  return {g, t: -1};
}
function tearBramble() {
  bramble.t = 0; G.broken = true; G.shake = 1.2; thump(1); setTimeout(() => thump(0.7), 180); setTimeout(() => thump(0.5), 420);
  edenDoor.name = 'A small dark door  ·  E to go down';
  say('The thorns', 'You tear the brambles away with your fruit-fed arms. The thorns rip your hands, and the door is open.', 4500);
}

/* ---------- penance: a shrine beside God where you can give fruit back ---------- */
let shrine = null;
function makeShrine() {
  const g = new T.Group(), stone = new T.MeshStandardMaterial({color: '#d9cfbf', roughness: 0.8});
  const base = new T.Mesh(new T.CylinderGeometry(0.42, 0.55, 0.9, 10), stone); base.position.y = 0.45; g.add(base);
  const bowl = new T.Mesh(new T.SphereGeometry(0.5, 20, 10, 0, 6.29, Math.PI / 2, Math.PI / 2), stone); bowl.position.y = 1.15; g.add(bowl);
  const water = new T.Mesh(new T.CircleGeometry(0.45, 20), new T.MeshStandardMaterial({color: '#bfe4f0', emissive: '#6fb3cc', emissiveIntensity: 0.5, roughness: 0.1}));
  water.rotation.x = -Math.PI / 2; water.position.y = 1.08; g.add(water);
  g.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
  const x = -4.8, z = 3.2; g.position.set(x, height(x, z) - 0.05, z); edenScene.add(g);
  const light = new T.PointLight('#ffe2a0', 0, 6); light.position.set(x, height(x, z) + 1.8, z); edenScene.add(light);
  const entry = {g, name: 'The shrine of penance  ·  E to give back a fruit', r: 0.6, use: penance}; named.push(entry);
  return {g, light, glow: 0};
}
function penance() {
  if (G.cine) return;
  if (G.sin === 0) { say('The shrine', 'You have nothing to give back. The water is still and clear.', 3500); return; }
  setSin(G.sin - 1); shrine.glow = 1; chord([392, 493.9, 587.3], 0.14);
  say('The shrine', 'You kneel and give back a fruit. You are lighter, and weaker.' + `<br><small>Strength ${G.sin} · speed ${Math.round(G.speedK * 100)}%</small>`, 4000);
}

/* ---------- hell: the hunt ---------- */
let crack = null;
const CRACK = [6, -13.6];
function makeCrack() {
  const g = new T.Group(), x = HX + CRACK[0], z = HZ + CRACK[1];
  const rock = new T.MeshStandardMaterial({color: '#2a140d', roughness: 1, flatShading: true});
  for (let i = 0; i < 9; i++) { const r = new T.Mesh(new T.DodecahedronGeometry(0.5 + Math.random() * 0.5, 0), rock);
    r.position.set((i % 2 ? 1 : -1) * (0.7 + Math.random() * 0.3), 0.4 + Math.floor(i / 2) * 0.7, -0.2); g.add(r); }
  const lightM = new T.MeshBasicMaterial({color: '#fff1c2'}), slit = new T.Mesh(new T.PlaneGeometry(0.5, 3.2), lightM);
  slit.position.set(0, 1.6, -0.3); g.add(slit);
  const beam = new T.PointLight('#ffe8b0', 1.4, 9); beam.position.set(0, 1.6, 0.6); g.add(beam);
  g.position.set(x, HY, z); g.lookAt(HX, HY, HZ); hellScene.add(g);
  const entry = {g, name: 'A crack of daylight  ·  hold E to pry it open', r: 0.9, use: () => {}}; named.push(entry);
  return {g, slit, beam, entry};
}
function startHunt() {
  G.hunt = true; G.dread = 0; G.pry = 0; G.t0 = clock.elapsedTime;
  crack ||= makeCrack();
  setTimeout(() => say('Hell', G.sin <= G.need ? 'The door slams shut behind you. Somewhere above, the Prince sniffs the air. Find the crack of daylight beyond his chair.'
    : 'The door slams shut. The Prince turns his head: he can smell every fruit you ate. Find the crack of daylight beyond his chair, fast.', 6000), 900);
  drawHud();
}
const mouth = new T.Vector3(), orbW = new T.Vector3(), from = new T.Vector3(), look = new T.Vector3();
function caught() {
  if (window.WATER && WATER.pearl) {                       // the pearl from the drowned grotto saves you, once
    WATER.pearl = false; G.dread = 0.35; G.shake = 1.2; hellSound('gulp');
    say('The pearl of Eden', 'The Prince snaps you up, and the pearl cracks between his jaws. He spits you out, coughing. You will not be so lucky again.', 5000);
    return;
  }
  G.cine = {t: 0, from: camera.position.clone(), q: camera.quaternion.clone()}; G.deaths++;
  hellSound('shriek'); say('The Prince of Hell', 'He has smelt you.', 2500);
}
function cinematic(dt) {                                  // up into the beak, down into the orb, through the acid, out
  const C = G.cine, P = HELL.prince; C.t += dt; const t = C.t;
  P.mouthG.getWorldPosition(mouth); orbW.copy(P.orb); P.g.localToWorld(orbW);
  if (t < 1.4) {                                          // snatched up
    const k = smooth(0, 1.4, t); camera.position.lerpVectors(C.from, mouth, k * 0.92);
    look.copy(mouth); camera.lookAt(look); camera.rotateZ(Math.sin(t * 20) * 0.15 * k);
    tint.style.background = 'radial-gradient(#0000 30%,#5c0d07ee)'; tint.style.opacity = k;
  } else if (t < 2.2) {                                   // swallowed
    if (!C.gulp) { C.gulp = 1; hellSound('gulp'); $('#fade').style.opacity = 1; }
  } else if (t < 7.2) {                                   // in the orb, sinking into the acid
    if (!C.inOrb) { C.inOrb = 1; $('#fade').style.opacity = 0; }
    const k = smooth(2.2, 7.2, t), lvl = orbW.y + P.acidLevel;
    camera.position.set(orbW.x + Math.sin(t) * 0.2, lvl + 0.9 - k * 1.3, orbW.z + Math.cos(t * 0.8) * 0.2);
    look.set(orbW.x + Math.sin(t * 0.7) * 2, lvl - 1, orbW.z + 2); camera.lookAt(look); camera.rotateZ(Math.sin(t * 1.3) * 0.3);
    tint.style.background = `radial-gradient(#3fa01a${Math.round(40 + k * 90).toString(16)} 20%,#1c4a05f2)`; tint.style.opacity = 1;
    C.siz = (C.siz || 0) - dt; if (C.siz <= 0) { C.siz = 0.35; hellSound('sizzle'); }
    if (t > 6 && !C.sq) { C.sq = 1; hellSound('squelch'); }
  } else if (t < 8.4) {                                   // out, and down into the pit
    if (!C.out) { C.out = 1; hellSound('squelch'); tint.style.background = 'radial-gradient(#4e2c0a66 20%,#2b1606f5)'; }
    const k = smooth(7.2, 8.4, t); camera.position.set(orbW.x, orbW.y - P.orbRy - k * (orbW.y - P.orbRy - HY - 0.3), orbW.z + 0.5);
    camera.lookAt(orbW.x + 0.5, HY, orbW.z + 3); camera.rotateZ(t * 2);
    if (t > 8 && !C.plop) { C.plop = 1; hellSound('splash'); $('#fade').style.opacity = 1; }
  } else if (!C.done) {
    C.done = 1; showEnd(false);
  }
}
function showEnd(won) {
  const secs = Math.round(clock.elapsedTime - G.t0);
  card.innerHTML = won
    ? `<h2>You climbed out</h2><p>You squeezed through the crack into the grey light, ${G.sin > G.need ? 'heavy with fruit, ' : ''}and the Prince's beak closed on nothing.</p>`
    : `<h2>Digested</h2><p>The Prince swallowed you whole. The acid took the fruit, and then the rest. What came out fell into the pit.</p>`;
  card.innerHTML += `<p><small>${OFF ? '' : `Gluttony ${G.sin} · `}fruit eaten ${G.eaten} · times eaten by the Prince ${G.deaths} · ${secs}s in hell</small></p><p><kbd>E</kbd> to wake in Eden</p>`;
  card.hidden = false; G.end = {won}; G.hunt = false; tint.style.opacity = 0; drawHud();
}
function backToEden() {
  card.hidden = true; G.cine = null; G.end = null; tint.style.opacity = 0;
  goHell(false, true); $('#fade').style.opacity = 1;
  me.x = -4.8; me.z = 6.2; me.yaw = Math.atan2(4.8, -3) + Math.PI; me.pitch = -0.08;
  setSin(0); G.broken = OFF; growFruits();
  if (bramble) { bramble.g.visible = true; bramble.g.scale.setScalar(1); bramble.g.rotation.x = 0; bramble.t = -1; }
  edenDoor.name = OFF ? 'A small dark door  ·  E to go down' : 'A small dark door, sealed by thorns';
  setTimeout(() => { $('#fade').style.opacity = 0; say('Eden', OFF ? 'You wake in the grass. The garden has grown its fruit again.' : 'You wake beside the shrine. The garden has grown its fruit again, and the thorns have closed over the door.', 6000); }, 300);
}

/* ---------- every frame, after the page has placed the camera ---------- */
let walkPh = 0, breathT = 0, heart = 0;
G.tick = (dt, t) => {
  if (!G.ready) {
    edenDoor = named.find(n => n.door && n.g.position.z < HZ / 2); hellDoor = named.find(n => n.door && n.g.position.z > HZ / 2);
    if (!edenDoor || !hellDoor) return;
    G.ready = true; plantFruits(); if (OFF) G.broken = true; else { shrine = makeShrine(); bramble = makeBramble(edenDoor); } setSin(G.sin);
    if (Q.has('broken') && bramble) { G.broken = true; bramble.g.visible = false; }
    edenDoor.name = G.broken ? 'A small dark door  ·  E to go down' : 'A small dark door, sealed by thorns';
    const down = edenDoor.door;
    edenDoor.door = () => {
      if (!G.broken) {
        if (G.sin >= G.need) tearBramble();
        else say('The thorns', `Thick brambles have grown over the door. You are not strong enough to tear them away.<br><small>Eat ${G.need - G.sin} more fruit.</small>`, 4500);
        return;
      }
      down(); if (!window.CLOSED) startHunt();
    };
    const up = hellDoor.door;
    hellDoor.door = () => { if (G.hunt) say('The door', 'It has sealed itself behind you. There must be another way out.', 3500); else up(); };
    if (HELL.in && Q.has('hunt')) startHunt();
  }
  // fruit sways a little on the plant; picked fruit shrinks away
  if (!HELL.in) for (const pl of plants) { pl.ph += dt;
    pl.fruit.forEach((f, i) => {
      if (f.gone) { if (f.m.visible) { f.gone += dt; f.m.scale.copy(f.s).multiplyScalar(Math.max(0.001, 1 - f.gone * 3)); if (f.gone > 0.33) f.m.visible = false; } }
      else f.m.rotation.z = Math.sin(pl.ph * 1.3 + i) * 0.08;
    }); }
  if (bramble && bramble.t >= 0 && bramble.g.visible) {   // torn away and falling
    bramble.t += dt; bramble.g.rotation.x = -bramble.t * 1.6; bramble.g.scale.setScalar(Math.max(0.001, 1 - bramble.t * 0.7));
    if (bramble.t > 1.4) bramble.g.visible = false;
  }
  if (shrine) { shrine.glow = Math.max(0, shrine.glow - dt * 0.5); shrine.light.intensity = 0.25 + 2.5 * shrine.glow; }
  // the body: heavy steps, a swaying view, the red at the edge of the eye
  const moving = keys.KeyW || keys.KeyS || keys.KeyA || keys.KeyD || keys.ArrowUp || keys.ArrowDown;
  const heavy = G.sin / G.max;
  if (moving && !G.cine) {
    walkPh += dt * (keys.ShiftLeft || keys.ShiftRight ? 11 : 7) * G.speedK;
    camera.position.y += Math.abs(Math.sin(walkPh)) * -0.09 * heavy;
    camera.rotateZ(Math.sin(walkPh) * 0.035 * heavy);
    breathT -= dt; if (G.sin >= 4 && breathT <= 0 && audio()) { breathT = 2.6 - heavy; hiss(AC.currentTime, 0.7, 420, 0.8, 0.08 * heavy, out(1)); }
  }
  if (G.shake > 0) { G.shake = Math.max(0, G.shake - dt * 2); camera.rotateZ((Math.random() - 0.5) * 0.05 * G.shake); camera.rotateX((Math.random() - 0.5) * 0.04 * G.shake); }
  if (!G.cine) {
    if (G.hunt) {
      tint.style.background = `radial-gradient(#0000 ${55 - G.dread * 30}%,#5c0d07)`;
      tint.style.opacity = 0.25 + G.dread * 0.75 + Math.max(0, Math.sin(t * (4 + G.dread * 8))) * 0.15 * G.dread;
    } else {
      tint.style.background = 'radial-gradient(#0000 55%,#8c140c)'; tint.style.opacity = heavy * 0.55;
    }
  }
  if (G.end) { if (keys.KeyE && !G.endE) backToEden(); G.endE = keys.KeyE; return; }
  G.endE = keys.KeyE;
  if (!HELL.in || !G.hunt || !HELL.prince || !HELL.prince.mouthG) { G.speedK = 1 - 0.065 * G.sin; return; }
  if (G.cine) { G.speedK = 0; cinematic(dt); return; }
  G.speedK = 1 - 0.065 * G.sin;
  // the Prince smells you: faster the more you ate, the nearer you are, the more noise you make
  const P = HELL.prince, d = Math.hypot(me.x - P.g.position.x, me.z - P.g.position.z), prox = cl01((14 - d) / 10);
  const loud = (keys.ShiftLeft || keys.ShiftRight) && moving ? 1.5 : 1, prying = keys.KeyE && nearest === crack.entry;
  let rate = (0.01 + 0.012 * G.sin) * (0.3 + 2.2 * prox) * loud * (prying ? 1.4 : 1) - 0.02 * (1 - prox);
  G.dread = cl01(G.dread + rate * dt);
  hud.querySelector('.dread i').style.width = (G.dread * 100) + '%';
  heart -= dt; if (G.dread > 0.15 && heart <= 0) { heart = 1.1 - G.dread * 0.7; thump(0.3 + G.dread * 0.7); setTimeout(() => thump(0.2 + G.dread * 0.5), 140); }
  if (G.dread >= 1) { caught(); return; }
  // pry the crack: strength makes it quicker
  if (prying) {
    G.pry = Math.min(1, G.pry + dt * (0.1 + 0.05 * G.sin)); crack.slit.scale.x = 1 + G.pry * 2.5; crack.beam.intensity = 1.4 + G.pry * 4;
    crack.entry.name = `Prying the crack open… ${Math.round(G.pry * 100)}%`;
    if (Math.random() < dt * 4) thump(0.25);
    if (G.pry >= 1) { $('#fade').style.background = '#fff6dc'; $('#fade').style.opacity = 1; chord([523.3, 659.3, 784], 0.16);
      setTimeout(() => { $('#fade').style.opacity = 0; setTimeout(() => $('#fade').style.background = '#000', 700); showEnd(true); }, 900); G.hunt = false; }
  }
};
if (Q.has('gcaught')) {                                   // test: ?hell&hunt&gcaught=T freezes the eaten sequence T seconds in
  const want = +Q.get('gcaught'); let started = false;
  const orig = G.tick; G.tick = (dt, t) => { orig(dt, t);
    if (!started && G.hunt && HELL.prince && HELL.prince.mouthG) { started = true; caught(); for (let s = 0; s < want; s += 0.05) cinematic(0.05); G.frozen = true; }
    if (G.frozen && G.cine) { G.cine.t -= dt; cinematic(dt); } };
}
})();
