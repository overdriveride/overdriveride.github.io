/* ---------- riding the horses: pet one (E) until it trusts you, then R to climb on. The drinkers trust you after two pats, the wild ones
   of Socotra after three; foals are too small. The page's own riding flag (U.riding) stays the only one, with the horse in U.horse, so
   everything that knows about riding the unicorn knows about this too. The body itself is posed by beasts.js. Test: ?horse ---------- */
(() => {
const MT = window.MOUNTS = {list: []};
const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), pick = L => L[Math.floor(Math.random() * L.length)];
let ready = false, beat = 0, voiceIn = 6;
const PET = ['It lowers its head and breathes on your hand.', 'It leans its warm neck against you.', 'It swishes its tail and stays where it is.'];
const WILD = ['It lets you touch its neck, and trembles.', 'It smells your hand for a long time. It is making up its mind.'];
const real = (k, v) => { const H = window.HORSEVOICE; if (!H || !AC || !(H.ready || k === 'hoof')) return false; const m = U.horse; H[k](v, m && m.small ? 0.7 : 1); return true; };      // recorded horses (horsevoice.js); what follows answers until they have arrived
const hoof = v => { if (!AC || real('hoof', v)) return; const t = AC.currentTime, d = out(0.3 * v), o = AC.createOscillator(), g = AC.createGain(); o.frequency.setValueAtTime(105 + Math.random() * 30, t); o.frequency.exponentialRampToValueAtTime(45, t + 0.09); g.gain.setValueAtTime(0.9, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.12); o.connect(g); g.connect(d); o.start(t); o.stop(t + 0.15); hiss(t, 0.06, 2500, 0.8, 0.2, d); };
const nicker = () => { if (!audio() || real('nicker', 0.9)) return; const t = AC.currentTime, d = out(0.5); voice(t, 0.7, [135, [122, 0.5], [106, 1]], [11, 25], 0.5, d); hiss(t, 0.6, 400, 2, 0.15, d); };
const snort = () => { if (!AC || real('snort', 0.8)) return; const t = AC.currentTime, d = out(0.4); hiss(t, 0.28, 700, 1.2, 0.6, d); hiss(t + 0.2, 0.35, 500, 1.2, 0.45, d); };
const whinny = () => { if (!audio() || real('whinny', 0.85)) return; const t = AC.currentTime, d = out(0.4); voice(t, 1.5, [480, [900, 0.18], [830, 0.4], [570, 0.75], [350, 1]], [16, 70], 0.6, d); hiss(t, 1.5, 1800, 1.5, 0.12, d); };

function setup() {
  for (const h of BEASTS.herd) if (h.kind === 'steed' || h.kind === 'wild') {
    const m = {h, it: h.it, g: h.it.g, pets: 0, need: h.kind === 'wild' ? 3 : 2, small: h.it.L < 0.72, seat: h.it.L * 2.15, t: 0, first: {kind: h.kind, home: h.home.slice(), av: null, dry: h.dry}};
    m.name = m.small ? 'A foal' : h.kind === 'wild' ? 'A wild horse' : /unicorn/i.test((named.find(n => n.g === m.g) || {}).name || '') ? 'A white unicorn' : 'A horse';
    let n = named.find(q => q.g === m.g); if (!n) { n = {g: m.g, name: m.name, r: 1.6}; named.push(n); }
    n.use = () => pet(m); n.mount = m; m.n = n; MT.list.push(m);
  }
}
/* others who carry people, such as the camels (camels.js): o says how it is called, how fast and how high it is, and what voice it has */
MT.add = (h, o) => { const m = Object.assign({h, it: h.it, g: h.it.g, pets: 0, need: 2, small: false, seat: h.it.L * 2.15, t: 0, first: {kind: h.kind, home: h.home.slice(), av: null, dry: h.dry}}, o); m.n.use = () => pet(m); m.n.mount = m; MT.list.push(m); return m; };
function pet(m) {
  m.pets++; (m.voice || nicker)(); BEASTS.act(m.h, 'look');
  if (m.camel) { const down = m.pets >= m.need; if (down) { BEASTS.act(m.h, 'lie'); m.h.len = 22; } say(m.name, m.pets === m.need ? 'She folds her legs, front first, and kneels in the sand for you. Press R to climb on.' : m.pet[m.pets % m.pet.length], 5000); return; }
  say(m.name, m.small ? 'It is still too small to carry anyone. It chews on your sleeve instead.' : m.pets === m.need ? 'It turns its side to you and stands still. Press R to climb on.' : m.need === 3 && m.pets < 3 ? WILD[Math.min(m.pets, 2) - 1] : pick(PET), 4500);
}
const reach = m => Math.hypot(me.x - m.it.x, me.z - m.it.z);
MT.can = () => { let b = null, d = 4.5; for (const m of MT.list) if (!m.small && m.pets >= m.need && reach(m) < d) { d = reach(m); b = m; } return b; };
MT.hint = n => { const m = n.mount; return m.small ? '  ·  E to pet' : U.riding && U.horse === m ? '  ·  R to climb down' : '  ·  E to pet' + (m.pets >= m.need ? '  ·  R to ride' : ''); };
MT.toggle = () => {                                         // true: this press of R was about a horse
  if (U.riding) { if (!U.horse) return false; MT.down(); return true; }
  const m = MT.can(); if (!m || HELL.in || ((U.pets || 0) >= 2 && Math.hypot(me.x - U.x, me.z - U.z) < reach(m))) return false;
  U.riding = true; U.horse = m; m.h.ridden = true; BEASTS.act(m.h, 'look'); m.turn = 0; m.y = null; (m.voice || whinny)(); me.yaw = m.it.yaw + Math.PI; me.pitch = -0.1;
  say(m.name, m.camel ? 'You climb onto the hump, and the ground goes a long way down. W to go, A and D to turn, Shift to gallop, R to climb down.' : 'You climb onto its back. W to go, A and D to turn, Shift to gallop, R to climb down.', 5000); return true;
};
MT.down = quiet => {
  const m = U.horse, it = m.it, h = m.h; U.riding = false; U.horse = null; h.ridden = false; it.v = Math.min(it.v, 1);
  if (!quiet) { for (const s of [1.4, -1.4]) { const x = it.x + Math.cos(it.yaw) * s, z = it.z - Math.sin(it.yaw) * s; me.x = x; me.z = z; if (onLand(x, z, 1)) break; } (m.voice || snort)(); say(m.name, m.camel ? 'She lets you slide down, and goes back to thinking about nothing.' : 'It shakes its mane, and stays about here in case you want it again.', 3500); }
  if (!onLand(it.x, it.z, 1.2)) { let b = 1e9, hx = it.x, hz = it.z; for (let r = 0.5; r < 9 && b > 1e8; r += 0.5) for (let a = 0; a < 6.28; a += 0.4) { const x = it.x + Math.cos(a) * r, z = it.z + Math.sin(a) * r; if (onLand(x, z, 1.25) && r < b) { b = r; hx = x; hz = z; } } it.x = hx; it.z = hz; }      // up out of the shallows
  const f = m.first; m.av0 ||= h.av; if (Math.hypot(it.x - f.home[0], it.z - f.home[1]) < 9) { h.kind = f.kind; h.home = f.home.slice(); h.av = m.av0; h.dry = f.dry; }
  else { h.kind = m.camel ? f.kind : 'wild'; h.dry = 0; h.home = [it.x, it.z]; h.av = BEASTS.around(it.x, it.z, h.r + 6).map(p => [p[0], p[1], p[2] + it.o.girth * 0.5]); }      // it makes itself at home where you left it
  BEASTS.act(h, m.camel ? 'look' : 'eat');
};
// called by beasts.js instead of the horse's own wishes
MT.drive = (h, dt) => {
  const m = U.horse, it = h.it; if (!m || m.h !== h) { h.ridden = false; return; } m.t += dt;
  const go = keys.KeyW || keys.ArrowUp ? 1 : 0, back = keys.KeyS || keys.ArrowDown, steer = (keys.KeyA || keys.ArrowLeft ? 1 : 0) - (keys.KeyD || keys.ArrowRight ? 1 : 0), gallop = keys.ShiftLeft || keys.ShiftRight;
  const want = go && !back ? (gallop ? m.fast || 10.5 : m.slow || 4.6) * (it.p.lie > 0.15 ? 0 : 1) : 0; it.tx = null; it.face = null; it.want = want; it.v = damp(it.v, want, back ? 4 : want > it.v ? (gallop ? 1.4 : 2.2) : 2, dt); if (it.v < 0.03 && !want) it.v = 0;
  m.turn = damp(m.turn, steer * (gallop ? 1.0 : 1.4), 4, dt); it.wv = m.turn; it.yaw = Math.atan2(Math.sin(it.yaw + m.turn * dt), Math.cos(it.yaw + m.turn * dt));
  const nx = it.x + Math.sin(it.yaw) * it.v * dt, nz = it.z + Math.cos(it.yaw) * it.v * dt, d = Math.max(1e-4, Math.hypot(nx - it.x, nz - it.z));
  const ok = (x, z) => x > (z < 22 ? -102 : -60) && COVE.go(it.x, it.z, x, z) && z > -95 && (z < 40 || (x < 60 && DESERT.open(x, z))) && onLand(x, z, 1.02) && !(massifH(x, z) > 0.5 && (height(x, z) - height(it.x, it.z)) / d > 0.9);      // no swimming, no climbing crags
  if (ok(nx, nz)) { it.x = nx; it.z = nz; } else if (ok(nx, it.z)) { it.x = nx; it.v *= 0.96; } else if (ok(it.x, nz)) { it.z = nz; it.v *= 0.96; } else it.v *= 0.5;
  const run = clamp((it.v - 5) / 4, 0, 1); Object.assign(it.to, {lie: 0, bow: 0, rear: 0, roll: 0, head: it.v < 0.3 ? 0.08 + Math.sin(m.t * 0.6) * 0.08 : 0.05 + run * 0.12, look: -m.turn * 0.2}); it.p.wag = 0;
  if (it.v > 0.3) { beat += dt * (it.v > 7 ? 7.5 : 2.2 + it.v * 0.9); if (beat > 1) { beat -= 1; m.camel ? AC && hiss(AC.currentTime, 0.1, 320, 0.7, it.v > 7 ? 0.3 : 0.16, out(0.6)) : hoof(it.v > 7 ? 1.2 : 0.8); } } voiceIn -= dt; if (voiceIn < 0) { voiceIn = 9 + Math.random() * 14; m.voice ? m.voice() : it.v > 7 && Math.random() < 0.4 ? whinny() : snort(); }
};
MT.eye = dt => { const m = U.horse, it = m.it, y = height(it.x, it.z); m.y = m.y === null ? y : damp(m.y, y, 9, dt); return m.y + m.seat - it.p.lie * (m.camel ? it.o.belly : 0) + Math.abs(Math.sin(m.t * (it.v > 7 ? 7 : 5))) * 0.05 * Math.min(1, it.v / 3); };
MT.tick = () => {
  if (!ready) { if (!worldReady || !window.BEASTS || !BEASTS.herd || !BEASTS.herd.length || !BEASTS.act) return; ready = true; setup();
    if (Q.has('horse')) { const m = MT.list.filter(q => !q.small)[+Q.get('horse') || 0]; m.pets = 3; me.x = m.it.x + 1.5; me.z = m.it.z; MT.toggle(); } }
  if (U.riding && U.horse && HELL.in) MT.down(true);        // nobody rides into hell
};
})();
