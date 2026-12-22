/* ---------- more life in Eden: the serpent moves, and the reading bird keeps a secret.
   Loaded after the page's main script and game.js, and uses their globals. ---------- */
(() => {
const L = window.LIFE = {};

/* ---------- the serpent: the raised head sways and watches you; the coils ripple; it strikes if you come close ---------- */
let S = null;
function makeSerpent(entry) {
  const meshes = []; entry.g.traverse(o => { if (o.isMesh) meshes.push(o); });
  if (!meshes.length) return null;
  const S = {entry, meshes, u: [], t: 0, strike: -1, next: 3, sway: 0, look: 0};
  for (const m of meshes) {
    const geo = m.geometry, p = geo.attributes.position;   // measured as the shader sees it (quantized models are normalized)
    let y0 = 1e9, y1 = -1e9; for (let i = 0; i < p.count; i++) { const y = comp(p, i, 1); if (y < y0) y0 = y; if (y > y1) y1 = y; }
    const hgt = y1 - y0;
    // where the neck rises and where the head is, in the model's own space
    let nx = 0, nz = 0, nn = 0, hx = 0, hz = 0, hn = 0;
    for (let i = 0; i < p.count; i++) {
      const yn = (comp(p, i, 1) - y0) / hgt;
      if (yn > 0.45 && yn < 0.6) { nx += comp(p, i, 0); nz += comp(p, i, 2); nn++; }
      if (yn > 0.88) { hx += comp(p, i, 0); hz += comp(p, i, 2); hn++; }
    }
    const piv = new T.Vector2(nx / (nn || 1), nz / (nn || 1)), head = new T.Vector2(hx / (hn || 1), hz / (hn || 1));
    const u = {uT: {value: 0}, uSway: {value: 0}, uRise: {value: 0}, uLunge: {value: 0}, uDir: {value: new T.Vector2(0, 1)},
      uPiv: {value: piv}, uY0: {value: y0 + hgt * 0.42}, uY1: {value: y0 + hgt * 0.95}, uAmp: {value: hgt * 0.012}};
    S.u.push(u); S.headDir = Math.atan2(head.x - piv.x, head.y - piv.y); S.hgt = hgt; S.piv = piv;
    m.material = m.material.clone();
    m.material.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, u);
      sh.vertexShader = 'uniform float uT,uSway,uRise,uLunge,uY0,uY1,uAmp;uniform vec2 uDir,uPiv;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
        float w = smoothstep(uY0, uY1, transformed.y);
        vec2 d = transformed.xz - uPiv;
        float a = uSway * w, ca = cos(a), sa = sin(a);
        transformed.xz = uPiv + vec2(ca * d.x + sa * d.y, -sa * d.x + ca * d.y);
        transformed.y += uRise * w;
        transformed.xz += uDir * uLunge * w * w;
        transformed += objectNormal * (1.0 - w) * uAmp * sin(atan(d.y, d.x) * 3.0 - uT * 2.2 + transformed.y * 6.0);`);
    };
    m.material.needsUpdate = true;
  }
  return S;
}
function hissSound(k) { if (!audio()) return; const t = AC.currentTime, d = out(0.35 * k); hiss(t, 0.9, 5200, 0.9, 0.7, d); hiss(t + 0.05, 0.7, 2600, 1.4, 0.4, d); }
const lp = new T.Vector3();
function serpentThink(dt) {
  S.t += dt; const t = S.t, m = S.meshes[0];
  lp.set(me.x, S.entry.g.position.y + 1, me.z); m.worldToLocal(lp);
  const dx = lp.x - S.piv.x, dz = lp.z - S.piv.y, d = Math.hypot(me.x - S.entry.g.position.x, me.z - S.entry.g.position.z);
  let toYou = Math.atan2(dx, dz) - S.headDir; toYou = Math.atan2(Math.sin(toYou), Math.cos(toYou));
  const watch = d < 9 ? 1 : 0;
  S.look = damp(S.look, watch, 2, dt);
  const idle = Math.sin(t * 0.9) * 0.35 + Math.sin(t * 2.3) * 0.12;
  S.sway = damp(S.sway, (1 - S.look) * idle + S.look * Math.max(-1, Math.min(1, -toYou)) + S.look * Math.sin(t * 3) * 0.05, 4, dt);
  let lunge = 0;
  if (d < 4.5) {                                        // too close: it rears back and strikes
    S.next -= dt;
    if (S.next <= 0 && S.strike < 0) { S.strike = 0; hissSound(1); }
  } else S.next = Math.max(S.next, 1.5);
  if (S.strike >= 0) {
    S.strike += dt; const k = S.strike;
    lunge = k < 0.35 ? -0.12 * Math.sin(k / 0.35 * Math.PI / 2) : k < 0.5 ? -0.12 + 0.62 * (k - 0.35) / 0.15 : Math.max(0, 0.5 * (1 - (k - 0.5) / 0.6));
    if (k > 0.45 && k < 0.5 && d < 3.2) say('The serpent', 'It snaps at you, and misses by a finger.', 2500);
    if (k > 1.1) { S.strike = -1; S.next = 4 + Math.random() * 4; }
  }
  const len = Math.hypot(dx, dz) || 1;
  for (const u of S.u) {
    u.uT.value = t; u.uSway.value = S.sway; u.uRise.value = S.hgt * (0.03 * Math.sin(t * 0.6) + 0.05 * S.look);
    u.uLunge.value = S.hgt * lunge; u.uDir.value.set(dx / len, dz / len);
  }
}

/* ---------- the reading bird: ask it three times, and it reads you the tune written on a sinner's backside in hell.
   Hum it in hell (M) and the Prince forgets your smell for a while. ---------- */
const READS = [
  'It does not look up. It is reading Plato, the <i>Phaedrus</i>: "Let the figure be composite: a pair of winged horses and a charioteer. One of the horses is noble... the other is ignoble." It glances at the fruit trees, then at you.',
  'It turns a page with its beak. Now it is the <i>Bhagavad Gita</i>: "To action alone hast thou a right, and never at all to its fruits." It clicks its beak, as if that settles the matter of the strawberries.',
  'It sighs and holds the book open for you: tucked between the pages is a little score of music, copied from a backside in hell.'];
const MORE = [                                                    // what it reads aloud on later visits
  'Plato, the <i>Republic</i>: "Behold! human beings living in an underground den... like ourselves, they see only their own shadows." It looks toward the small dark door.',
  'The <i>Gita</i>: "Brooding on the objects of the senses, a man develops attachment to them; from attachment springs desire, and from desire, anger."',
  'Plato, the <i>Phaedo</i>: "the soul is in the very likeness of the divine... and the body is in the very likeness of the human." It eyes your belly.',
  'The <i>Gita</i>: "He who is the same in pleasure and pain... he is fit for immortality." It turns the page without hurry.',
  'Plato, the <i>Symposium</i>, on Love: "always poor, and anything but tender and fair, as the many imagine him." It reads on in silence.'];
let reads = 0, hum = {have: Q.has('score'), used: false, t: -1};
const TUNE = [[62, 1], [65, 1], [67, 1], [69, 2], [67, 1], [65, 1], [64, 2], [62, 1], [64, 1], [65, 2], [64, 1], [62, 1], [60, 1], [62, 3]];
function playTune() {
  if (!audio()) return; let t = AC.currentTime + 0.05; const d = out(0.16);
  for (const [n, len] of TUNE) {
    const f = 440 * 2 ** ((n - 69) / 12), o = AC.createOscillator(), o2 = AC.createOscillator(), g = AC.createGain(), dur = len * 0.32;
    o.type = 'triangle'; o2.type = 'sine'; o.frequency.value = f; o2.frequency.value = f * 2.003;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.9, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + dur * 1.6);
    o.connect(g); o2.connect(g); g.connect(d); o.start(t); o2.start(t); o.stop(t + dur * 1.7); o2.stop(t + dur * 1.7); t += dur;
  }
}
function readBird() {
  reads++;
  if (reads < 3) { say('The reading bird', READS[reads - 1], 5000); return; }
  if (reads === 3 || reads % 4 === 0) {
    say('The reading bird', READS[2] + '<br>It clears its throat and sings it for you.' +
      (hum.have ? '' : '<br><small>Secret found: the hell score. In hell, press M to hum it once, and the Prince will forget your smell for a while.</small>'), 9000);
    hum.have = true; playTune();
  } else say('The reading bird', MORE[reads % MORE.length], 6000);
}
addEventListener('keydown', e => {
  if (e.code !== 'KeyM' || e.repeat || !window.GAME || !GAME.hunt || GAME.cine) return;
  if (!hum.have) return;
  if (hum.used) { say('The hell score', 'You have forgotten how the tune goes.', 2500); return; }
  hum.used = true; hum.t = 0; playTune(); say('The hell score', 'You hum the tune from the sinner’s backside. The Prince sways along, and forgets what he was smelling.', 5000);
});

/* ---------- the monkey rides the elephant; unicorns drink at the inlet; things in the dark pool bob ---------- */
const drinkers = [], floaters = [];
function setupHerds() {
  const ele = named.find(n => n.name === 'The elephant'), mk = named.find(n => n.name === 'The monkey on the elephant');
  if (ele && mk) {                                       // sit on its back, facing where it walks
    ele.g.add(mk.g); mk.g.position.set(0, 2.62, 0.25); mk.g.rotation.set(0, Math.PI, 0);
    named.splice(named.indexOf(mk), 1);
  }
  for (const n of named) if (n.name === 'A unicorn drinking' || n.name === 'A horse drinking') {
    let src = null; n.g.traverse(o => { if (o.isSkinnedMesh && !src) src = o; });
    const bone = s => { let b = null; n.g.traverse(x => { if (x.isBone && x.name.endsWith(s)) b = x; }); return b; };
    const neck = [bone('Head_0'), bone('Head_1'), bone('Head_2')];
    const u = n.g.userData; if (u && u.idle) { u.idle.timeScale = 0; u.mix.setTime(0.1); }   // stand still on all four feet
    if (!neck.some(b => !b)) drinkers.push({g: n.g, neck, rest: neck.map(b => b.quaternion.clone()), ph: Math.random() * 9, act: u && u.idle,
      home: n.g.position.clone(), yaw0: n.g.rotation.y, yaw: n.g.rotation.y, state: 'drink', t: Math.random() * 4, len: 5 + Math.random() * 5, lift: 2.3, look: 0, step: 0});
  }
  const K = window.KIND || {};
  for (const k of ['wingfish', 'threeheadbird']) for (const g of K[k] || []) floaters.push({g, y: g.position.y, ph: Math.random() * 6});
  // wanderers: [kind, roam radius, speed, pause seconds, how it moves]
  for (const [k, roam, speed, rest, style] of [['piglet', 3, 0.55, [1, 4], 'trot'], ['hound', 6, 0.9, [2, 6], 'trot'], ['lizardbiped', 3, 0.4, [2, 5], 'upright'],
    ['salamander', 1.6, 0.22, [1, 5], 'crawl'], ['duck', 2.6, 0.35, [0.5, 3], 'swim'], ['swan', 3.5, 0.3, [2, 6], 'swim'],
    ['bear', 5, 0.45, [4, 9], 'trot'], ['boar', 4, 0.5, [3, 7], 'trot'], ['porcupine', 2.5, 0.25, [2, 6], 'trot'], ['blackcurl', 2.5, 0.5, [1, 4], 'trot'],
    ['cat', 2, 0.35, [3, 8], 'trot'], ['crane', 4, 0.5, [2, 5], 'strut'], ['rabbit', 2.5, 1.4, [1.5, 5], 'hop'], ['capybara', 2.2, 0.32, [4, 10], 'trot'], ['frog', 1.2, 0.9, [2, 7], 'hop']])
    for (const g of K[k] || []) {
      if (g.parent !== edenScene) continue;
      const swim = style === 'swim';
      if (swim && onLand(g.position.x, g.position.z, 0.95)) continue;   // a duck on the bank stays put
      walkers2.push({g, home: [g.position.x, g.position.z], roam, speed, rest, style, swim, y: g.position.y, yaw: g.rotation.y,
        target: null, wait: Math.random() * 3, ph: Math.random() * 9, v: 0, turn: TURN[k] || 0});
    }
  for (const k of ['ibex', 'monkey']) for (const g of K[k] || []) breathers.push({g, s: g.scale.y, yaw: g.rotation.y, ph: Math.random() * 9, k});
}
const idlers = [];
const IDLE = {blackbird: 'bird', crow: 'bird', hoopoe: 'bird', curltail: 'bird', curlbird: 'bird', flatbird: 'bird', frogbird: 'bird',
  kingfisher: 'bird', magpie: 'bird', redtail: 'bird', whitecrest: 'bird', egret: 'bird', egret3: 'bird', heron: 'wader',
  longtail: 'perch', smallking: 'perch', bluebird: 'perch', reader: 'perch', owl: 'perch', deer: 'grazer', whitedeer: 'grazer', giraffe: 'none'};
function setupIdlers() {
  const K = window.KIND || {}, busy = new Set([...walkers2.map(w => w.g), ...breathers.map(b => b.g), ...shy.map(b => b.g), ...drinkers.map(d => d.g)]);
  for (const k in IDLE) if (IDLE[k] !== 'none') for (const g of K[k] || [])
    if (g.parent === edenScene && !busy.has(g)) idlers.push({g, style: IDLE[k], yaw: g.rotation.y, y: g.position.y, look: 0, aim: 0, next: Math.random() * 3, ph: Math.random() * 9, hop: -1});
}
function idleThink(dt) {
  for (const b of idlers) {
    const g = b.g; b.ph += dt; b.next -= dt;
    if (b.next <= 0) { b.next = (b.style === 'wader' ? 3 : 1) + Math.random() * 3.5; b.aim = (Math.random() - 0.5) * (b.style === 'grazer' ? 0.8 : b.style === 'wader' ? 0.9 : 1.4); if (b.style === 'bird' && Math.random() < 0.25) b.hop = 0; }
    b.look = damp(b.look, b.aim, b.style === 'grazer' ? 1.5 : b.style === 'wader' ? 0.8 : 5, dt);   // small birds turn in quick little jerks; the heron slowly
    let pitch = 0, lift = 0;
    if (b.style === 'bird') { const p = b.ph % 5; if (p < 1.1) pitch = Math.abs(Math.sin(p * Math.PI * 3)) * 0.35; }    // pecking
    if (b.hop >= 0) { b.hop += dt; lift = Math.sin(Math.min(1, b.hop / 0.3) * Math.PI) * 0.12; if (b.hop > 0.3) b.hop = -1; }
    if (b.style === 'perch') { g.rotation.set(0, b.yaw + b.look, 0, 'YXZ'); continue; }   // perched: only the head turns (and the owl keeps the seat water.js gives it)
    if (b.style === 'wader') { const p = b.ph % 10; pitch = p < 2.4 ? Math.sin(p / 2.4 * Math.PI) ** 2 * 0.4 : Math.sin(b.ph * 0.5) * 0.015; lift = Math.sin(b.ph * 0.8) * 0.008; }   // a slow, patient stab at a fish
    if (b.style === 'grazer') { pitch = (b.ph % 12) < 7 ? 0.12 + Math.sin(b.ph * 3) * 0.02 : 0; }
    b.pitch = damp(b.pitch || 0, pitch, b.style === 'bird' ? 12 : 5, dt);
    g.position.y = b.y + lift; g.rotation.set(b.pitch, b.yaw + b.look, 0, 'YXZ');
  }
}
/* the lion tears at its prey: the upper part of the model (the lion) tugs back and shakes; the deer beneath stays down */
let lion = null;
function setupLion() {
  const g = ((window.KIND || {}).lionprey || [])[0]; if (!g) return;
  const meshes = []; g.traverse(o => { if (o.isMesh) meshes.push(o); }); if (!meshes.length) return;
  lion = {g, u: [], t: 0, growl: 0};
  for (const m of meshes) {
    const p = m.geometry.attributes.position; let y0 = 1e9, y1 = -1e9;
    for (let i = 0; i < p.count; i++) { const y = comp(p, i, 1); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    const hh = y1 - y0; let lx = 0, lz = 0, ln = 0, dx = 0, dz = 0, dn = 0;
    for (let i = 0; i < p.count; i++) { const y = (comp(p, i, 1) - y0) / hh;
      if (y > 0.6) { lx += comp(p, i, 0); lz += comp(p, i, 2); ln++; } if (y < 0.25) { dx += comp(p, i, 0); dz += comp(p, i, 2); dn++; } }
    const L = new T.Vector2(lx / ln, lz / ln), D = new T.Vector2(dx / dn, dz / dn), dir = L.clone().sub(D).normalize();
    const piv = new T.Vector3(L.x - dir.x * hh * 0.25, y0 + hh * 0.45, L.y - dir.y * hh * 0.25);   // the shoulders, behind the head
    const u = {uAng: {value: 0}, uYaw: {value: 0}, uBreath: {value: 0}, uY0: {value: y0 + hh * 0.3}, uY1: {value: y0 + hh * 0.7},
      uPiv: {value: piv}, uAxis: {value: new T.Vector3(-dir.y, 0, dir.x)}, uLen: {value: hh}};
    lion.u.push(u);
    m.material = m.material.clone();
    m.material.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, u);
      sh.vertexShader = 'uniform float uAng,uYaw,uBreath,uY0,uY1,uLen;uniform vec3 uPiv,uAxis;\nvec3 rotA(vec3 v,vec3 k,float a){float c=cos(a),s=sin(a);return v*c+cross(k,v)*s+k*dot(k,v)*(1.-c);}\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
        float w = smoothstep(uY0, uY1, transformed.y);
        vec3 d = transformed - uPiv;
        d *= 1. + uBreath * 0.012 * w;                                   // the chest rises and falls
        d = rotA(d, uAxis, uAng * w);                                     // dips to bite, pulls back
        d = rotA(d, vec3(0., 1., 0.), uYaw * w * w);                       // turns its head
        transformed = uPiv + d;`);
    };
    m.material.needsUpdate = true;
  }
}
/* a slow cycle: dip and bite, pull back with a worrying shake, then rest, breathing, now and then looking up at whoever comes near */
function lionThink(dt) {
  if (!lion) return; lion.t += dt; const t = lion.t, g = lion.g;
  const near = Math.hypot(me.x - g.position.x, me.z - g.position.z);
  const c = t % 9;                                                     // 0-1.6 dip, 1.6-3.4 tear back, 3.4-9 rest
  let ang = 0, yaw = 0;
  if (c < 1.6) ang = smooth(0, 1.6, c) * 0.14;
  else if (c < 3.4) { const k = (c - 1.6) / 1.8; ang = 0.14 * (1 - k) - Math.sin(k * Math.PI) * 0.08; yaw = Math.sin(k * Math.PI * 4) * 0.05 * Math.sin(k * Math.PI); }
  else { ang = Math.sin((c - 3.4) * 0.6) * 0.015; }
  if (near < 14 && c > 4) {                                             // something is coming: it lifts its head and looks
    const want = Math.atan2(me.x - g.position.x, me.z - g.position.z) - g.rotation.y, da = Math.atan2(Math.sin(want), Math.cos(want));
    lion.look = damp(lion.look || 0, Math.max(-0.35, Math.min(0.35, da)), 1.5, dt); lion.lift = damp(lion.lift || 0, -0.08, 1.5, dt);
  } else { lion.look = damp(lion.look || 0, 0, 1.5, dt); lion.lift = damp(lion.lift || 0, 0, 1.5, dt); }
  lion.ang = damp(lion.ang || 0, ang + lion.lift, 6, dt);
  for (const u of lion.u) { u.uAng.value = lion.ang; u.uYaw.value = yaw + lion.look; u.uBreath.value = Math.sin(t * 2.1); }
  lion.growl -= dt;
  if (c > 1.8 && c < 2.2 && lion.growl <= 0 && near < 16 && audio()) {           // a deep growl as it tears
    lion.growl = 6; const tt = AC.currentTime, d = out(0.5 * (1 - near / 16));
    voice(tt, 1.1, [92, [78, 0.5], [64, 1]], [7, 18], 0.7, d); hiss(tt, 0.9, 260, 1.2, 0.3, d);
  }
}
const walkers2 = [], breathers = [], TURN = {piglet: Math.PI / 2, swan: Math.PI / 2};   // models whose head is not toward +z
function pickSpot(w) {
  for (let i = 0; i < 12; i++) {
    const a = Math.random() * 6.28, r = Math.sqrt(Math.random()) * w.roam, x = w.home[0] + Math.cos(a) * r, z = w.home[1] + Math.sin(a) * r;
    if (w.swim ? !onLand(x, z, 0.85) && Math.hypot(x, z + 24) > 4.5 : onLand(x, z) && !(window.FOUNTAINS && FOUNTAINS.inRiver && FOUNTAINS.inRiver(x, z))) return [x, z];
  }
  return w.home.slice();
}
function wanderThink(dt, t) {
  for (const w of walkers2) {
    const g = w.g; w.ph += dt;
    const flier = w.swim || w.style === 'strut';
    if (flier && (w.fly || (!w.target && Math.random() < dt / (w.swim ? 40 : 22) && !walkers2.some(o => o.fly && o.swim === w.swim)))) {   // now and then a duck takes off and circles the lake; the crane circles its meadow
      const cx = w.swim ? 0 : w.home[0], cz = w.swim ? -24 : w.home[1];
      if (!w.fly) w.fly = {t: 0, cx, cz, r: w.swim ? 9 + Math.random() * 4 : 6 + Math.random() * 3, a: Math.atan2(g.position.z - cz, g.position.x - cx), dir: Math.random() < 0.5 ? 1 : -1, from: g.position.clone()};
      const F = w.fly; F.t += dt; const T1 = 14;
      F.a += F.dir * dt * 0.45;
      const up = F.t < 2 ? smooth(0, 2, F.t) : F.t > T1 - 2.5 ? 1 - smooth(T1 - 2.5, T1, F.t) : 1;
      const x = F.cx + Math.cos(F.a) * F.r, z = F.cz + Math.sin(F.a) * F.r, k = F.t < 2 ? smooth(0, 2, F.t) : 1;
      const px = g.position.x, pz = g.position.z;
      const gx = F.from.x + (x - F.from.x) * k, gz = F.from.z + (z - F.from.z) * k;
      g.position.set(gx, (w.swim ? w.y : height(gx, gz)) + up * (7 + Math.sin(F.t * 0.8) * 1.5), gz);
      const yaw = Math.atan2(g.position.x - px, g.position.z - pz);
      if (Number.isFinite(yaw) && (g.position.x !== px || g.position.z !== pz)) w.yaw = yaw;
      g.rotation.set(-0.15 * up, w.yaw, -F.dir * 0.35 * up + Math.sin(F.t * 14) * 0.06 * up, 'YXZ');   // banking into the turn, a flutter
      if (F.t >= T1) { w.fly = null; w.home = [g.position.x, g.position.z]; if (w.swim ? onLand(g.position.x, g.position.z, 0.85) : !onLand(g.position.x, g.position.z)) w.home = [F.from.x, F.from.z], g.position.x = F.from.x, g.position.z = F.from.z;
        if (!w.swim) { w.home = [F.from.x, F.from.z]; g.position.y = height(g.position.x, g.position.z); }   // the crane keeps to its own meadow
        w.target = null; w.wait = 2; }
      continue;
    }
    if (!w.target) { w.wait -= dt; if (w.wait <= 0) w.target = pickSpot(w); }
    let go = 0;
    if (w.target) {
      const dx = w.target[0] - g.position.x, dz = w.target[1] - g.position.z, d = Math.hypot(dx, dz);
      let da = Math.atan2(dx, dz) - w.yaw; da = Math.atan2(Math.sin(da), Math.cos(da));
      w.yaw += da * Math.min(1, dt * (w.style === 'crawl' ? 1.5 : 2));
      go = Math.abs(da) < 1.2 ? 1 : 0.3;
      if (d < 0.15) { w.target = null; w.wait = w.rest[0] + Math.random() * (w.rest[1] - w.rest[0]); go = 0; }
    }
    w.v = damp(w.v, go * w.speed, 4, dt);
    g.position.x += Math.sin(w.yaw) * w.v * dt; g.position.z += Math.cos(w.yaw) * w.v * dt;
    const k = w.v / w.speed, base = w.swim ? w.y : height(g.position.x, g.position.z);
    let bob = 0, roll = 0, pitch = 0, wig = 0;
    if (w.style === 'trot') { bob = Math.abs(Math.sin(w.ph * 11)) * 0.04 * k; roll = Math.sin(w.ph * 11) * 0.05 * k; pitch = k < 0.2 ? 0.18 + Math.sin(w.ph * 6) * 0.06 : 0; }   // nose down, rooting, when stopped
    if (w.style === 'upright') { bob = Math.abs(Math.sin(w.ph * 6)) * 0.05 * k; roll = Math.sin(w.ph * 6) * 0.12 * k; }
    if (w.style === 'strut') { bob = Math.abs(Math.sin(w.ph * 7)) * 0.03 * k; pitch = Math.sin(w.ph * 7) * 0.07 * k + (k < 0.15 && (w.ph % 6) < 1 ? 0.3 : 0); }   // a stately nod with each step; a peck when it stops
    if (w.style === 'crawl') { wig = Math.sin(w.ph * 9) * 0.25 * k; }
    if (w.style === 'hop') { const h = Math.max(0, Math.sin(w.ph * 7)); bob = h * 0.18 * k; pitch = -h * 0.25 * k; if (k > 0.1) w.v *= 0.6 + 0.4 * Math.min(1, h * 3); }   // bounds, not slides
    if (w.style === 'swim') { bob = Math.sin(w.ph * 1.6) * 0.02; roll = Math.sin(w.ph * 1.2) * 0.04; if (k < 0.1 && (w.ph % 7) < 0.8) pitch = 0.6; }   // dabbles now and then
    w.pitch = damp(w.pitch || 0, pitch, 7, dt); w.roll = damp(w.roll || 0, roll, 9, dt);   // ease between poses rather than snapping
    g.position.y = base + bob; g.rotation.set(w.pitch, w.yaw + wig + w.turn, w.roll, 'YXZ');
  }
  for (const b of breathers) {
    b.ph += dt;
    b.g.scale.y = b.s * (1 + Math.sin(b.ph * 1.8) * 0.015);
    if (b.k === 'ibex') b.g.rotation.z = Math.sin(b.ph * 0.7) * 0.02;
    if (b.k === 'monkey') { b.g.rotation.y = Math.PI + Math.sin(b.ph * 0.8) * 0.6; b.g.position.y = 2.62 + Math.abs(Math.sin(b.ph * 2.2)) * 0.03; }
  }
}
/* ---------- deer heads: down to graze, bobbing as they walk, up and watching you when you come near, thrown up as they bolt ---------- */
const deerNecks = [];
function setupDeer() {
  for (const d of DEER) {
    const bone = s => { let b = null; d.g.traverse(x => { if (x.isBone && x.name.endsWith(s)) b = x; }); return b; };
    const neck = [bone('Head_0'), bone('Head_1'), bone('Head_2')];
    if (neck.some(b => !b)) continue;
    deerNecks.push({d, neck, rest: neck.map(b => b.quaternion.clone()), lift: 0, look: 0, ph: Math.random() * 9, sign: -1});   // the model faces backwards: down is the other way
  }
}
const up3 = new T.Vector3(0, 1, 0);
function deerHeads(dt, t) {
  for (const n of deerNecks) {
    const d = n.d; n.ph += dt;
    const dist = Math.hypot(d.x - me.x, d.z - me.z);
    let lift = 0.1, look = 0;
    let toYou = Math.atan2(me.x - d.x, me.z - d.z) - d.yaw; toYou = Math.atan2(Math.sin(toYou), Math.cos(toYou));
    if (d.state === 'flee') lift = -0.35;
    else if (dist < 26) { lift = -0.15; look = Math.max(-1.1, Math.min(1.1, toYou)); }        // ears up, watching you
    else if (d.state === 'graze') {
      lift = (n.ph % 9) < 1.4 ? 0.05 : 2.0 + Math.sin(n.ph * 6) * 0.07;                        // nibbling, now and then a look round
      look = (n.ph % 9) < 1.4 ? Math.sin(n.ph * 2) * 0.6 : Math.sin(n.ph * 0.5) * 0.2;
    } else lift = 0.15 + Math.sin(n.ph * 7 * Math.max(0.6, d.speed)) * 0.06;                  // a nod with each step
    n.lift = damp(n.lift, lift, d.state === 'flee' ? 6 : 2.5, dt); n.look = damp(n.look, look, 3, dt);
    d.g.updateMatrixWorld(true); ax.set(1, 0, 0).applyQuaternion(d.g.quaternion);
    n.neck.forEach((b, i) => { b.quaternion.copy(n.rest[i]); bendBone(b, ax, n.sign * n.lift * [0.45, 0.35, 0.2][i]); });
    bendBone(n.neck[1], up3, n.look * 0.5); bendBone(n.neck[2], up3, n.look * 0.5);
  }
}
/* ---------- the birds at the foot of the rock of birds take off when you come close, circle the spire, and settle when you leave ---------- */
const shy = [], CASTLE = [-32, -78];
function setupShy() {
  const K = window.KIND || {};
  for (const k of ['blackbird', 'egret', 'egret3']) for (const g of K[k] || [])
    if (g.parent === edenScene && g.position.z < -50) shy.push({g, home: g.position.clone(), yaw: g.rotation.y, state: 'ground', t: 0,
      r: 7 + Math.random() * 7, hgt: 13 + Math.random() * 14, a: 0, w: (0.35 + Math.random() * 0.25) * (Math.random() < 0.5 ? 1 : -1), ph: Math.random() * 6, from: new T.Vector3(), c: CASTLE, near: 11, far: 24});
  // the small birds by Adam and Eve (and the red-tailed bird): the hooded crow, magpie, hoopoe and kingfisher flit up and circle over their own spot
  for (const k of ['crow', 'magpie', 'hoopoe', 'kingfisher', 'redtail']) for (const g of K[k] || [])
    if (g.parent === edenScene) shy.push({g, home: g.position.clone(), yaw: g.rotation.y, state: 'ground', t: 0, pitch: k === 'redtail' ? 0.4 : -0.2,   // the red-tail tips forward so its long tail trails
      r: 3.5 + Math.random() * 3, hgt: 5 + Math.random() * 4, a: 0, w: (0.6 + Math.random() * 0.3) * (Math.random() < 0.5 ? 1 : -1), ph: Math.random() * 6, from: new T.Vector3(),
      c: [g.position.x, g.position.z], near: 4.5, far: 9, lone: 30});
  // the spiny bird is made in flight, wings spread: it glides round and round over its spot and never lands
  for (const g of K.flatbird || []) if (g.parent === edenScene) shy.push({g, home: g.position.clone(), yaw: g.rotation.y, state: 'circle', t: 0, always: true, pitch: 0.05,
    r: 3 + Math.random() * 2, hgt: 2.6 + Math.random() * 1.5, a: Math.random() * 6.28, w: 0.45 * (Math.random() < 0.5 ? 1 : -1), ph: Math.random() * 6, from: new T.Vector3(), c: [g.position.x, g.position.z], near: 0, far: 0});
}
function flutter(n) { if (!audio()) return; const t = AC.currentTime, d = out(0.3); for (let i = 0; i < n; i++) hiss(t + Math.random() * 0.6, 0.12, 1800 + Math.random() * 1500, 2, 0.35, d); }
const orbitP = new T.Vector3();
function shyThink(dt) {
  let spooked = 0;
  for (const b of shy) {
    const g = b.g, dist = Math.hypot(me.x - b.home.x, me.z - b.home.z); b.t += dt; b.ph += dt;
    if (b.state === 'ground') {
      const urge = !b.self && Math.random() < dt / (b.lone || 80);     // now and then one flies off by itself
      if (dist < b.near || urge) { b.state = 'up'; b.t = 0; b.self = dist >= b.near; b.from.copy(g.position); b.a = b.c === CASTLE ? Math.atan2(b.home.z - CASTLE[1], b.home.x - CASTLE[0]) : Math.random() * 6.28; if (!b.self) spooked++; }
      else {                                              // pecking at the grass, the odd hop
        const p = (b.ph * 0.9) % 4, peck = p < 1.2 ? Math.abs(Math.sin(p * Math.PI * 2.5)) : 0;
        g.position.y = b.home.y + (Math.sin(b.ph * 3) > 0.97 ? 0.04 : 0);
        g.rotation.set(peck * 0.55, b.yaw + Math.sin(b.ph * 0.3) * 0.4, 0, 'YXZ'); continue;
      }
    }
    b.a += b.w * dt;
    orbitP.set(b.c[0] + Math.cos(b.a) * b.r, b.home.y + b.hgt + Math.sin(b.ph * 0.7) * 1.5, b.c[1] + Math.sin(b.a) * b.r);
    const px = g.position.x, pz = g.position.z;
    if (b.state === 'up') {                               // burst up and out to the spire
      const k = smooth(0, 3, b.t); g.position.lerpVectors(b.from, orbitP, k); g.position.y += Math.sin(k * Math.PI) * 2;
      if (b.t > 3) { b.state = 'circle'; b.t = 0; }
    } else if (b.state === 'circle') {
      g.position.copy(orbitP);
      if (!b.always && ((b.self && b.t > 6) || (b.t > (b.c === CASTLE ? 10 : 5) && dist > b.far))) { b.state = 'down'; b.t = 0; b.from.copy(g.position); }
    } else if (b.state === 'down') {                      // glide back to where it stood
      const k = smooth(0, 4, b.t); g.position.lerpVectors(b.from, b.home, k);
      if (dist < b.near) { b.state = 'up'; b.t = 0; b.self = false; b.from.copy(g.position); }
      if (b.t > 4) { b.state = 'ground'; b.self = false; g.position.copy(b.home); g.rotation.set(0, b.yaw, 0); continue; }
    }
    const yaw = Math.atan2(g.position.x - px, g.position.z - pz);
    if (g.position.x !== px || g.position.z !== pz) g.rotation.set(b.pitch ?? -0.2, yaw, -Math.sign(b.w) * 0.3 + (b.always ? Math.sin(b.ph * 1.3) * 0.08 : Math.sin(b.ph * 16) * 0.12), 'YXZ');   // a glider sways, the rest flutter   // banking, wings a-flutter
  }
  if (spooked) flutter(Math.min(14, spooked * 3));
}
const ax = new T.Vector3();
/* the grey beast at the dark pool: rests on the bank, then slips into the water, swims laps with its head up, and hauls out again */
const POOL = [9, 17], seal = [];
function setupSeal() {
  for (const g of (window.KIND || {}).sealbeast || []) {
    const toPool = Math.atan2(POOL[0] - g.position.x, POOL[1] - g.position.z);
    seal.push({g, bank: g.position.clone(), off: g.rotation.y - toPool, yaw: toPool, state: 'rest', t: 0, len: 8 + Math.random() * 8, a: 0, ph: 0, dir: 1, s: g.scale.y});
  }
}
function sealThink(dt) {
  for (const b of seal) {
    const g = b.g; b.t += dt; b.ph += dt;
    const near = Math.hypot(me.x - g.position.x, me.z - g.position.z);
    const inY = WATER_Y - 0.4 * b.s;                     // swimming: body under, head and back above the water
    if (b.state === 'rest') {
      g.position.copy(b.bank); g.scale.y = b.s * (1 + Math.sin(b.ph * 1.7) * 0.015);
      g.rotation.set(0, b.yaw + b.off + Math.sin(b.ph * 0.4) * 0.3, 0, 'YXZ');
      if (b.t > b.len || near < 3.5) { b.state = 'in'; b.t = 0; b.a = Math.atan2(b.bank.z - POOL[1], b.bank.x - POOL[0]); b.dir = Math.random() < 0.5 ? 1 : -1; b.lap = 12 + Math.random() * 12; }
      continue;
    }
    g.scale.y = b.s;
    const rx = POOL[0] + Math.cos(b.a) * 3, rz = POOL[1] + Math.sin(b.a) * 3;   // its lane round the pool
    const px = g.position.x, pz = g.position.z;
    if (b.state === 'in') {                               // slides head first down the bank into the water
      const k = smooth(0, 2.5, b.t);
      g.position.set(b.bank.x + (rx - b.bank.x) * k, b.bank.y + (inY - b.bank.y) * k - Math.sin(k * Math.PI) * 0.25, b.bank.z + (rz - b.bank.z) * k);
      g.rotation.set(Math.sin(k * Math.PI) * 0.35, b.yaw + b.off, 0, 'YXZ');
      if (b.t > 2.5) { b.state = 'swim'; b.t = 0; if (audio()) hiss(AC.currentTime, 0.5, 700, 1, 0.25, out(0.4 * Math.max(0, 1 - near / 20))); }
      continue;
    }
    if (b.state === 'swim') {                             // laps round the pool, rolling gently, bobbing
      b.a += b.dir * dt * 0.42;
      g.position.set(rx, inY + Math.sin(b.ph * 1.8) * 0.05, rz);
      if (b.t > b.lap) { b.state = 'out'; b.t = 0; b.from = g.position.clone(); }
    } else if (b.state === 'out') {                       // swims back and hauls itself up the bank
      const k = smooth(0, 3.5, b.t);
      g.position.set(b.from.x + (b.bank.x - b.from.x) * k, b.from.y + (b.bank.y - b.from.y) * smooth(0.5, 1, k), b.from.z + (b.bank.z - b.from.z) * k);
      if (b.t > 3.5) { b.state = 'rest'; b.t = 0; b.len = 10 + Math.random() * 15; b.yaw = Math.atan2(POOL[0] - b.bank.x, POOL[1] - b.bank.z); continue; }
    }
    const mv = Math.atan2(g.position.x - px, g.position.z - pz);
    if (Number.isFinite(mv) && (g.position.x !== px || g.position.z !== pz)) b.yaw = mv;
    const climb = b.state === 'out' ? -Math.sin(smooth(0, 3.5, b.t) * Math.PI) * 0.3 : 0;
    g.rotation.set(climb, b.yaw + b.off, Math.sin(b.ph * 1.2) * 0.08, 'YXZ');
  }
}
function herdThink(dt, t) {
  for (const d of drinkers) {                            // drink, look up and about, shake the head, take a few steps along the bank
    d.t += dt; d.ph += dt;
    const near = Math.hypot(me.x - d.g.position.x, me.z - d.g.position.z);
    let toYou = Math.atan2(me.x - d.g.position.x, me.z - d.g.position.z) - d.yaw; toYou = Math.atan2(Math.sin(toYou), Math.cos(toYou));
    if (d.t > d.len) {                                   // what next
      d.t = 0; const r = Math.random();
      if (d.state !== 'drink') { d.state = 'drink'; d.len = 6 + Math.random() * 6; }
      else if (r < 0.45) { d.state = 'look'; d.len = 2.5 + Math.random() * 2.5; }
      else if (r < 0.7) { d.state = 'shake'; d.len = 1.6; }
      else { d.state = 'step'; d.len = 4.5; d.dir = Math.random() < 0.5 ? 1 : -1; d.from = d.g.position.clone(); }
    }
    if (near < 7 && d.state === 'drink' && d.t > 1) { d.state = 'look'; d.t = 0; d.len = 3 + Math.random() * 2; }   // it notices you
    let lift = 2.3, look = 0, walk = 0, shake = 0;
    if (d.state === 'drink') {                           // dipping to the water and lapping
      lift = 2.3 + Math.max(0, Math.sin(d.ph * 5)) * 0.18 + Math.sin(d.ph * 0.7) * 0.08; look = Math.sin(d.ph * 0.4) * 0.15;
    } else if (d.state === 'look') {
      lift = 0.35 + Math.sin(d.ph * 1.3) * 0.06; look = near < 14 ? Math.max(-1, Math.min(1, toYou)) : Math.sin(d.ph * 0.9) * 0.8;
    } else if (d.state === 'shake') {
      lift = 0.6; shake = Math.sin(d.t * 22) * 0.45 * Math.sin(Math.min(1, d.t / 1.6) * Math.PI);
    } else if (d.state === 'step') {                     // a few paces along the bank and back to the water
      const k = d.t / d.len, side = d.yaw0 + d.dir * Math.PI / 2;
      lift = 0.5;
      if (k < 0.15) d.yaw = d.yaw0 + d.dir * (Math.PI / 2) * (k / 0.15);
      else if (k < 0.75) { walk = 1; d.g.position.x += Math.sin(side) * 0.75 * dt; d.g.position.z += Math.cos(side) * 0.75 * dt; d.g.position.y = height(d.g.position.x, d.g.position.z); }
      else d.yaw = d.yaw0 + d.dir * (Math.PI / 2) * (1 - (k - 0.75) / 0.25);
      if (Math.hypot(d.g.position.x - d.home.x, d.g.position.z - d.home.z) > 3) d.dir = -d.dir;   // stay near its drinking place
    }
    d.g.rotation.y = d.yaw;
    if (d.act) { d.act.timeScale = damp(d.act.timeScale, walk ? 0.75 : 0, 5, dt); }   // the legs walk only when it walks
    d.lift = damp(d.lift, lift, 2.2, dt); d.look = damp(d.look, look, 2.5, dt);
    d.g.updateMatrixWorld(true); ax.set(1, 0, 0).applyQuaternion(d.g.quaternion);
    d.neck.forEach((b, i) => { b.quaternion.copy(d.rest[i]); bendBone(b, ax, d.lift * [0.45, 0.35, 0.2][i]); });
    bendBone(d.neck[1], up3, d.look * 0.5 + shake * 0.5); bendBone(d.neck[2], up3, d.look * 0.5 + shake);
    if (d.state === 'shake' && d.t < 0.05 && near < 25) SOUND.snort(0.7);
  }
  for (const f of floaters) { f.g.position.y = f.y + Math.sin(t * 1.3 + f.ph) * 0.04; f.g.rotation.z = Math.sin(t * 0.9 + f.ph) * 0.05; }
}

L.tick = (dt, t) => {
  if (!L.ready) {
    const se = named.find(n => n.name === 'The serpent'), rb = named.find(n => n.name === 'The reading bird');
    if (!se || !rb || !named.some(n => n.name === 'A unicorn drinking')) return;
    L.ready = true; S = makeSerpent(se); rb.use = readBird; rb.name = 'The reading bird  ·  E to look at its book';
    setupHerds(); setupDeer(); setupShy(); setupIdlers(); setupLion(); setupSeal(); setupWings(); setupLizard();
    if (Q.has('lifedebug')) console.info('LIFE drinkers ' + drinkers.length + ' deer ' + deerNecks.length + '/' + DEER.length + ' walkers ' + walkers2.length +
      ' unicorns ' + named.filter(n => n.name === 'A unicorn drinking').map(n => { let c = 0; n.g.traverse(x => { if (x.isBone) c++; }); return c + 'bones ' + !!n.g.userData.mix; }).join(','));
  }
  if (!HELL.in) { herdThink(dt, t); wanderThink(dt, t); deerHeads(dt, t); shyThink(dt); idleThink(dt); lionThink(dt); sealThink(dt); wingThink(dt); lizardThink(dt); }
  if (S && !HELL.in) serpentThink(dt);
  if (hum.t >= 0) {                                     // the tune calms the Prince
    hum.t += dt; if (window.GAME) GAME.dread = Math.max(0, GAME.dread - dt * 0.25);
    if (hum.t > 9) hum.t = -1;
  }
  if (window.GAME && !GAME.hunt && !GAME.cine && hum.used && !HELL.in) hum.used = false;   // a new run, a fresh memory
};
/* ---------- the peacock-tailed crane's wings (its model is rigged): they beat when it flies, and now and then it spreads them in display ---------- */
const wings = [];
function setupWings() {
  for (const g of (window.KIND || {}).crane || []) {
    const bone = n => { let b = null; g.traverse(o => { if (o.isBone && o.name.replace(/:/g, '') === n) b = o; }); return b; };
    const sides = [['bone_15', 'bone_16'], ['bone_24', 'bone_25']].map(([s0, s1]) => ({sh: bone(s0), el: bone(s1)})).filter(q => q.sh && q.el);
    const head = bone('tripoHead_0'), tail = bone('tripoTail_0'), spine = bone('tripoSpine_1');
    if (sides.length < 2 || !head || !tail || !spine) continue;
    for (const q of sides) { q.r0 = q.sh.quaternion.clone(); q.r1 = q.el.quaternion.clone(); }
    wings.push({g, sides, head, tail, spine, ph: Math.random() * 6, disp: 0, next: 8 + Math.random() * 10, w: walkers2.find(w => w.g === g)});
  }
}
const wv = [new T.Vector3(), new T.Vector3(), new T.Vector3(), new T.Vector3()], wq = new T.Quaternion(), wq2 = new T.Quaternion();
function turnBone(b, rest, axisW, ang) {                  // rest pose, then a turn about a world axis
  b.quaternion.copy(rest); if (!ang) return;
  b.parent.getWorldQuaternion(wq2); const ax = axisW.clone().applyQuaternion(wq2.invert()).normalize();
  b.quaternion.premultiply(wq.setFromAxisAngle(ax, ang));
}
function wingThink(dt) {
  for (const W of wings) {
    W.g.updateMatrixWorld(true);
    const fwd = W.head.getWorldPosition(wv[0]).sub(W.tail.getWorldPosition(wv[1])); fwd.y = 0; fwd.normalize();
    const flying = W.w && W.w.fly, F = flying && W.w.fly;
    let amp = 0, freq = 0, spread = -1;                   // the model was rigged with its wings raised: -1 folds them down along the body
    if (flying) {
      const t = F.t, up = t < 2 ? 1 : t > 11.5 ? 0.9 : 0.55;     // hard beats to climb and to land, an easier stroke in between
      amp = up * 0.8; freq = t < 2 ? 4.2 : 2.6; spread = -0.35;   // beating about level
    } else {
      W.next -= dt;
      if (W.next <= 0 && !W.disp) { W.disp = 0.001; W.next = 15 + Math.random() * 20; }
      if (W.disp) { W.disp += dt; const k = Math.min(1, W.disp / 0.6) * Math.min(1, Math.max(0, (3.2 - W.disp) / 0.6));
        spread = -1 + 1.3 * k; amp = 0.12 * k; freq = 9; if (W.disp > 3.2) W.disp = 0; }   // the display: wings held open, shivering
    }
    if (Q.has('wingtest')) { spread = 0.3; amp = 0; }      // test: wings held open
    if (Q.has('wingfold')) { spread = +Q.get('wingfold'); amp = 0; }   // test: wings held at this angle
    W.ph += dt * freq * 6.283;
    const beat = Math.sin(W.ph);
    for (const q of W.sides) {
      const lat = q.sh.getWorldPosition(wv[2]).sub(W.spine.getWorldPosition(wv[3]));
      const sgn = Math.sign(new T.Vector3().crossVectors(fwd, lat).y) || 1;             // whichever turn lifts this wing
      const lift = spread + amp * beat;
      turnBone(q.sh, q.r0, fwd, sgn * lift * 1.1);
      turnBone(q.el, q.r1, fwd, sgn * (amp * Math.sin(W.ph - 0.9) * 0.5 - spread * 0.25));  // the outer wing lags the stroke
    }
  }
}

/* ---------- the walking lizard: no skeleton, so its arms swing in the shader, from the shoulders. Walking, they swing
   against each other like a man's; stopped, they sway, and now and then the raised hand waves. ---------- */
const lizards = [];
function setupLizard() {
  for (const g of (window.KIND || {}).lizardbiped || []) {
    const L = {g, u: [], ph: Math.random() * 9, wave: 0, next: 4 + Math.random() * 6, w: walkers2.find(w => w.g === g)};
    g.traverse(m => {
      if (!m.isMesh) return;
      const p = m.geometry.attributes.position; let y0 = 1e9, y1 = -1e9;
      for (let i = 0; i < p.count; i++) { const y = comp(p, i, 1); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      const hh = y1 - y0;
      // the chest: the middle of a band at shoulder height, taken twice to shed the arms
      const band = [], mid = (lo, hi) => { let x = 0, z = 0, n = 0; for (let i = 0; i < p.count; i++) { const yn = (comp(p, i, 1) - y0) / hh; if (yn > lo && yn < hi) band.push(i); } return band; };
      mid(0.5, 0.6);
      let cx = 0, cz = 0; for (const i of band) { cx += comp(p, i, 0); cz += comp(p, i, 2); } cx /= band.length; cz /= band.length;
      let nx = 0, nz = 0, n = 0; for (const i of band) { const x = comp(p, i, 0), z = comp(p, i, 2); if (Math.hypot(x - cx, z - cz) < hh * 0.1) { nx += x; nz += z; n++; } }
      if (n) { cx = nx / n; cz = nz / n; }
      const u = {uA: {value: new T.Vector2()}, uB: {value: new T.Vector2()}, uC: {value: new T.Vector2(cx, cz)}, uShY: {value: y0 + hh * 0.6},
        uW0: {value: hh * 0.085}, uW1: {value: hh * 0.14}, uSh: {value: hh * 0.1}, uYh: {value: y0 + hh * 0.5}, uH: {value: hh}};
      L.u.push(u);
      m.material = m.material.clone();
      m.material.onBeforeCompile = sh => {
        Object.assign(sh.uniforms, u);
        sh.vertexShader = 'uniform vec2 uA,uB,uC;uniform float uShY,uW0,uW1,uSh,uYh,uH;\nvec3 rotA(vec3 v,vec3 k,float a){float c=cos(a),s=sin(a);return v*c+cross(k,v)*s+k*dot(k,v)*(1.-c);}\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
          float side = transformed.x - uC.x;
          float w = smoothstep(uW0, uW1, abs(side)) * smoothstep(uYh - uH * 0.04, uYh + uH * 0.04, transformed.y) * smoothstep(uC.y - uH * 0.3, uC.y - uH * 0.12, transformed.z);   // the arms (not the tail behind)
          vec3 piv = vec3(uC.x + sign(side) * uSh, uShY, uC.y);
          vec3 d = transformed - piv;
          bool r = side > 0.;
          d = rotA(d, vec3(1., 0., 0.), (r ? uA.x : uA.y) * w);           // swings forward and back
          d = rotA(d, vec3(0., 0., 1.), (r ? uB.x : uB.y) * w);           // lifts and lowers
          transformed = piv + d;`);
      };
      m.material.needsUpdate = true;
    });
    if (L.u.length) lizards.push(L);
  }
}
function lizardThink(dt) {
  for (const L of lizards) {
    const k = L.w ? Math.min(1, L.w.v / L.w.speed) : 0, ph = L.w ? L.w.ph * 6 : (L.ph += dt * 3);
    L.ph += dt;
    const swing = Math.sin(ph) * 0.55 * k + Math.sin(L.ph * 1.3) * 0.08 * (1 - k);   // with each stride; a slow sway when it stands
    L.next -= dt; if (k < 0.2 && L.next <= 0 && !L.wave) { L.wave = 0.001; L.next = 6 + Math.random() * 8; }
    let wave = 0;
    if (L.wave) { L.wave += dt; const e = Math.min(1, L.wave / 0.4) * Math.min(1, Math.max(0, (2.6 - L.wave) / 0.4)); wave = e * (0.35 + Math.sin(L.wave * 11) * 0.3); if (L.wave > 2.6) L.wave = 0; }
    if (Q.has('lizardtest')) { const v = +Q.get('lizardtest'); for (const u of L.u) { u.uA.value.set(v, -v); u.uB.value.set(-0.5, 0); } continue; }   // test: arms held
    for (const u of L.u) {
      u.uA.value.set(swing, -swing);
      u.uB.value.set(-0.25 * k - wave, -0.15 * k + Math.sin(L.ph * 0.9) * 0.05);   // the raised arm comes down a little as it walks; the wave
    }
  }
}
})();
