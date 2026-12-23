/* The tigers: a tiger, a tigress and their two cubs, who live beside the mangrove. They prowl, run, stretch, lie down, and (as tigers do, and other cats do not) go for a swim. */
(() => {
const TG = window.TIGERS = {all: [], err: null, home: null}; const M = MANGUE, TAU = Math.PI * 2, R = (a, b) => a + Math.random() * (b - a), clampT = (v, a, b) => Math.max(a, Math.min(b, v)), wrapT = a => Math.atan2(Math.sin(a), Math.cos(a));
const HI = 1.3, L4 = (p, a) => a.map(i => p + i);
TG.RIG = {root: 'tripoRoot', spine: ['tripoSpine_0', 'tripoSpine_1'], neck: ['tripoHead_0', 'tripoHead_1', 'tripoHead_2'], straight: [['tripoHead_1', -0.2], ['tripoHead_2', -0.42]],
  tail: ['bone_1', 'tripoTail_0', 'tripoTail_1', 'tripoTail_2', 'tripo1_Right_Limb_0', 'tripo1_Right_Limb_1', 'tripo1_Right_Limb_2'],
  legs: [[L4('tripo1_Left_Limb_', [0, 1, 2, 3]), 1, false], [['bone_20', 'bone_21', 'bone_22', 'bone_23', 'bone_24'], 1, true], [L4('tripo0_Right_Limb_', [0, 1, 2, 3]), -1, false], [['tripoSpine_2', 'bone_16', 'bone_17', 'bone_18', 'bone_19'], -1, true]],
  repair: S => { BEASTS.tidy(S, 'tripoRoot', ['tripo1_Left_Limb_0', 'tripo0_Right_Limb_0'], 'tripoSpine_0', ['tripo1_Left_Limb_3', 'tripo0_Right_Limb_3', 'bone_24', 'bone_19']); return 1; },
  extra: (it, dt, side) => { const l = it.p.lie * (1 - Math.min(1, Math.abs(it.p.roll))); if (l > 0.01) it.tail.forEach((b, i) => BEASTS.turnWorld(b, new T.Quaternion().setFromAxisAngle(side, l * (i < 1 ? 0.55 : i < 3 ? 0.12 : -0.12)))); },
  stride: 0.76, strideV: 0.32, duty: 0.63, dutyRun: 0.34, trot: 1.7, run: 3.8, lift: 0.09, liftRun: 0.2, push: 2.6, turn: 1.6, turnRun: 2.2, girth: 0.7,
  walkOff: [0, -0.25, 0.5, 0.25], trotOff: [0, 0.5, 0.5, 0], gallop: [0, 0.52, 0.9, 0.4], rock: 0.4, flex: 0.1, bow: 0.4, bowFront: 0.3, belly: 0.51, lieFront: 0.24, lieHind: 0.2,
  rear: 0.9, mid: 0.66, dip: 0.1, neckDown: 0.95, stretch: 0.15, tuck: 0.34, tailUp: -0.16, tailSway: 0.1, swim: {beat: 1.6, wide: 0.9, up: 0.24, kick: 0.17, fore: 0.14, hind: -0.1}};
const LINES = {tiger: ['He looks at you for a long time, and decides you are part of the garden.', 'Every stripe is a brushstroke. No two tigers were ever painted alike.', 'He goes into the water because he likes it. Nobody told him cats do not.'],
  tigress: ['She lets you come this close, and no closer to the cubs.', 'She blows softly through her nose. Between tigers, that means: friend.'], cub: ['It attacks your shoelace. You have no shoes, but that does not stop it.', 'It would like to roar. It says: mew.']};
const FOLK = [{h: HI, name: 'The tiger', who: 'tiger'}, {h: 1.14, name: 'The tigress', who: 'tigress'}, {h: 0.56, name: 'A tiger cub', who: 'cub'}, {h: 0.5, name: 'A tiger cub', who: 'cub'}];
const away = (x, z) => Math.hypot(x - M.x, z - M.z), deep = (x, z) => WATER_Y - height(x, z), near = q => Math.hypot(me.x - q.it.x, me.z - q.it.z), gap = (a, b) => Math.hypot(a.it.x - b.it.x, a.it.z - b.it.z);
const dry = (x, z) => onLand(x, z, 1) && away(x, z) > M.r * 1.2 && !TG.av.some(p => Math.hypot(p[0] - x, p[1] - z) < p[2] + 0.7);

/* their ground: the clearest round of meadow beside the mangrove */
function settle() {
  let best = -1e9; const all = BEASTS.all || []; TG.av = [];
  for (let a = 0; a < TAU; a += 0.13) for (const d of [20, 23, 26]) { const x = M.x + Math.cos(a) * d, z = M.z + Math.sin(a) * d; let c = -Math.abs(d - 21) * 0.3; if (z > 46 || x < -98) continue;
    for (let i = 0; i < 16; i++) { const X = x + Math.cos(i * 2.4) * (i % 4 + 1) * 1.8, Z = z + Math.sin(i * 2.4) * (i % 4 + 1) * 1.8; if (!onLand(X, Z, 1)) c -= 4; } for (const p of [...BEASTS.around(x, z, 8), ...all.filter(p => Math.hypot(p[0] - x, p[1] - z) < 8)]) c -= 2;
    if (c > best) { best = c; TG.home = [x, z]; } }
  TG.av = [...BEASTS.around(TG.home[0], TG.home[1], 24), ...(window.MANGROVE && MANGROVE.trees || []).map(t => [t[0], t[1], 0.3])]; TG.score = best;
}
const spot = (r, c = TG.home) => { for (let i = 0; i < 30; i++) { const a = Math.random() * TAU, d = Math.sqrt(Math.random()) * r, x = c[0] + Math.cos(a) * d, z = c[1] + Math.sin(a) * d; if (dry(x, z)) return [x, z]; } return TG.home; };
const pool = () => { let b = [0, M.x, M.z]; for (let i = 0; i < 50; i++) { const a = Math.random() * TAU, d = M.r * 0.8 * Math.sqrt(Math.random()), x = M.x + Math.cos(a) * d, z = M.z + Math.sin(a) * d, q = deep(x, z) - ((MANGROVE.trees || []).some(t => Math.hypot(t[0] - x, t[1] - z) < 1.6) ? 9 : 0) + Math.random() * 0.3; if (q > b[0]) b = [q, x, z]; } return [b[1], b[2]]; };

function chuff(q) { const d = BEASTS.dest(q.it, 0.4, 16); if (!d) return; for (let i = 0; i < 4; i++) hiss(AC.currentTime + i * 0.11, 0.08, q.who === 'cub' ? 900 : 420, 0.9, 0.5, d); }
function roar(q) { const d = BEASTS.dest(q.it, 0.7, 60); if (d && window.WILD) WILD.say('tiger', d); }
function mew(q) { const d = BEASTS.dest(q.it, 0.25, 18); if (d && window.WILD) WILD.say('cat', d, 0.7); }

function hatch() {
  settle(); (KIND.tiger || []).forEach((g, i) => { const f = FOLK[i], k = f.h / HI, it = BEASTS.make(g, k === 1 ? TG.RIG : BEASTS.scaled(TG.RIG, k)); if (!it) return;
    const q = {it, who: f.who, k, i, act: 'look', t: 0, len: R(1, 4), n: 0, wet: 0}; [it.x, it.z] = spot(5); for (const l of it.legs) l.foot.set(it.x + l.home.x, 0, it.z + l.home.z);
    it.ground = (x, z) => Math.max(height(x, z), WATER_Y - f.h * 0.56); if (f.who === 'cub') { const b = it.bones.find(b => b.name === 'tripoHead_2'); if (b) b.scale.setScalar(1.28); }      // a cub is mostly head and paws
    TG.all.push(q); const n = named.find(e => e.g === g); let at = i; if (n) { n.r = 1.2 + 1.2 * k; n.use = () => { const L = LINES[f.who]; say(n.name, L[at++ % L.length], 5200); pick(q, 'pet'); }; } });
}
const DAY = {tiger: [['prowl', 5, 22], ['lie', 3, 26], ['stretch', 2, 5], ['swim', 3, 60], ['run', 2, 9], ['look', 2, 5], ['roar', 1, 11]], tigress: [['prowl', 5, 18], ['lie', 5, 32], ['stretch', 2, 5], ['swim', 1.4, 60], ['look', 3, 6], ['run', 1, 7]],
  cub: [['follow', 5, 12], ['chase', 5, 11], ['stalk', 4, 9], ['roll', 3, 7], ['lie', 1.5, 12], ['stretch', 1, 4], ['mew', 1, 3]], pet: [['pet', 0, 11]]};
function pick(q, act) { const D = DAY[q.who]; BEASTS.plain(q.it); BEASTS.stop(q.it); if (!act) { const L = D.filter(d => d[0] !== q.act); let k = Math.random() * L.reduce((s, d) => s + d[1], 0); act = (L.find(d => (k -= d[1]) <= 0) || L[0])[0]; }
  q.act = act; q.t = 0; q.n = 0; q.len = act === 'pet' ? 10 : (D.find(d => d[0] === act) || [0, 0, 6])[2] * R(0.8, 1.25); }
const lookAt = (it, x, z, m) => { const a = wrapT(Math.atan2(x - it.x, z - it.z) - it.yaw); it.to.look = Math.abs(a) < 2.2 ? clampT(a, -m, m) : 0; };
const chaseTo = (it, x, z, v) => { it.tx = x; it.tz = z; it.want = v; it.chase = true; it.face = null; };

function live(q, dt) {
  const {it, k} = q, B = BEASTS, t = q.t += dt, d = near(q), v = Math.sqrt(k), idle = it.tx === null && it.v < 0.1, ma = TG.all.find(o => o.who === 'tigress'), sib = TG.all.find(o => o.who === 'cub' && o !== q);
  const wet = deep(it.x, it.z) > FOLK[q.i].h * 0.42; q.wet += ((wet ? 1 : 0) - q.wet) * Math.min(1, dt * 2.5); it.afloat = q.wet; it.p.wag = 0;
  q.live ||= []; q.live.length = 0; for (const p of TG.av) if (Math.abs(p[0] - it.x) < 5 && Math.abs(p[1] - it.z) < 5) q.live.push(p); for (const o of TG.all) if (o !== q && !(q.act === 'pounce')) q.live.push([o.it.x, o.it.z, (o.it.o.girth + it.o.girth) * 0.45]); if (q.act !== 'pet') q.live.push([me.x, me.z, 0.7 * k + 0.4]);
  for (const g of window.MANGROVE && MANGROVE.gators || []) q.live.push([g.it.x, g.it.z, 1.6 * g.k]); it.avoid = q.live;
  if (it.tx !== null && it.v < 0.12) { q.stuck = (q.stuck || 0) + dt; if (q.stuck > 5) { q.stuck = 0; if (q.act !== 'swim') pick(q); else { q.n = 9; B.go(it, ...TG.home, 1.3); } return; } } else q.stuck = 0;
  switch (q.act) {
    case 'prowl': it.to.head = 0.22; if (idle && (q.wait = (q.wait ?? 0) - dt) <= 0) { q.wait = R(0.6, 2.5); B.go(it, ...spot(10), 1.0 * v); } it.to.look = Math.sin(t * 0.7) * 0.25; break;
    case 'run': if (idle || it.left < 2) { if (t > q.len - 2) { B.stop(it); break; } B.go(it, ...spot(12), 4.6 * v); } break;
    case 'look': it.to.look = Math.sin(t * 0.9) * 0.5; if (d < 16) { lookAt(it, me.x, me.z, 0.7); if (d < 8) it.face = Math.atan2(me.x - it.x, me.z - it.z); } if (d < 7 && !q.n) { q.n = 1; chuff(q); } break;
    case 'lie': it.to.lie = t < q.len - 2 ? 1 : 0; it.to.head = 0.05; if (d < 10) lookAt(it, me.x, me.z, 0.7); else it.to.look = Math.sin(t * 0.35) * 0.45; it.p.wag = 0.12; break;
    case 'stretch': it.to.bow = t > 0.5 && t < q.len - 1.2 ? 1 : 0; it.to.head = it.to.bow ? -0.35 : 0; break;
    case 'roar': it.to.head = t > 0.6 && t < q.len - 1.5 ? -0.45 : 0; if (t > 0.9 && !q.n) { q.n = 1; roar(q); } break;
    case 'swim': if (!q.n) { q.n = 1; B.go(it, ...pool(), 1.5 * v); } else if (it.tx === null && q.n < 4) { q.n++; if (q.n < 4) B.go(it, ...pool(), 1.1 * v); else B.go(it, ...spot(5), 1.5 * v); } else if (it.tx === null || t > q.len) { if (wet || away(it.x, it.z) < M.r * 1.15) { if (it.tx === null) B.go(it, ...spot(5), 1.5 * v); } else return pick(q, 'shake'); }
      it.to.head = -0.32 * q.wet; if (q.wet > 0.6 && it.v > 0.3 && window.MANGROVE && MANGROVE.ring && Math.random() < dt * 1.8) MANGROVE.ring(it.x + Math.sin(it.yaw) * 0.5 * k, it.z + Math.cos(it.yaw) * 0.5 * k, 0.9 * k); return;
    case 'shake': it.to.head = 0.15; it.to.look = t < 1.6 ? Math.sin(t * 15) * 0.4 : 0; if (!q.n) { q.n = 1; chuff(q); } q.len = 2.4; break;
    case 'follow': { const g = gap(q, ma); if (g > 2.4) chaseTo(it, ma.it.x - Math.sin(ma.it.yaw) * 1.5, ma.it.z - Math.cos(ma.it.yaw) * 1.5, Math.min(3, 0.6 + g * 0.35)); else { B.stop(it); lookAt(it, ma.it.x, ma.it.z, 0.6); } break; }
    case 'chase': { const other = sib || ma, first = q.i < other.i, a = Math.atan2(it.z - TG.home[1], it.x - TG.home[0]) + 0.8; if (first) { if (other.act !== 'chase' && other.act !== 'pet' && !q.n) { q.n = 1; pick(other, 'chase'); other.len = q.len; } chaseTo(it, TG.home[0] + Math.cos(a) * (4 + Math.sin(t * 1.3)), TG.home[1] + Math.sin(a) * (4 + Math.sin(t * 1.3)), 2.7); }
      else { const g = gap(q, other); chaseTo(it, other.it.x, other.it.z, g < 1 ? 1.6 : 3); if (g < 1.5 && Math.random() < dt * 0.8) B.leap(it, 1.7); } it.p.wag = 1; break; }
    case 'stalk': { const prey = t < 0.1 || !q.prey ? (q.prey = Math.random() < 0.5 && sib || ma) : q.prey, g = gap(q, prey); it.to.head = 0.4; if (g > 3 && !q.n) { chaseTo(it, prey.it.x, prey.it.z, 0.7); if (t > q.len - 0.5) q.len += dt; if (t > 25) return pick(q); } else if (!q.n) { B.stop(it); it.face = Math.atan2(prey.it.x - it.x, prey.it.z - it.z); it.to.bow = 0.55; it.p.wag = 1; q.at ??= t; if (t - q.at > 1.8) { q.n = 1; it.to.bow = 0; } }
      else { it.to.bow = 0; if (q.n === 1 && it.p.bow < 0.3) { q.n = 2; chaseTo(it, prey.it.x, prey.it.z, 3); B.leap(it, 2.3); q.len = t + 1.4; } } if (t > q.len) q.at = undefined; break; }
    case 'roll': it.to.lie = t > 0.2 && t < q.len - 1.2 ? 1 : 0; it.to.roll = t > 1.2 && t < q.len - 2 ? 2.7 + Math.sin(t * 5) * 0.3 : 0; break;
    case 'mew': it.to.head = -0.3; if (d < 18) lookAt(it, me.x, me.z, 0.7); if (t > 0.5 && !q.n) { q.n = 1; mew(q); } break;
    case 'pet': it.face = Math.atan2(me.x - it.x, me.z - it.z); lookAt(it, me.x, me.z, 0.7); if (!q.n) { q.n = 1; q.who === 'cub' ? mew(q) : chuff(q); } if (t > 2) { it.to.lie = t < q.len - 1.8 ? 1 : 0; it.to.roll = q.who !== 'tigress' && t > 3.6 && t < q.len - 3 ? 2.6 + Math.sin(t * 2.2) * 0.25 : 0; } if (t > 4 && q.n === 1) { q.n = 2; chuff(q); } break;
  }
  if (q.who === 'cub' && q.act !== 'follow' && ma && gap(q, ma) > 11 && ma.act !== 'swim' && it.p.lie < 0.1) return pick(q, 'follow');
  if (t > q.len && it.p.lie < 0.2 && it.p.bow < 0.2) pick(q);
}
let asked = false, clock0 = 0, owed = 0;
TG.tick = dt => {
  if (!asked) { if (worldReady && !cover && window.LATECOMERS && window.BEASTS && BEASTS.scaled && BEASTS.dest && ((clock0 += dt) > 14 || away(me.x, me.z) < 60)) { asked = true; LATECOMERS('tiger', FOLK.map((f, i) => ({h: f.h, name: f.name, r: i * 60, at: [M.x + 20 + i, M.z - 12]}))).then(ok => { if (ok) hatch(); }).catch(e => { TG.err = e.stack; }); } return; }
  if (!TG.all.length || HELL.in) return; const far = Math.hypot(me.x - TG.home[0], me.z - TG.home[1]); if (far > 95) return; dt = Math.min(dt, 0.05); owed += dt; const show = owed > (far > 45 ? 0.1 : QUALITY.low ? 0.05 : 0);
  try { for (const q of TG.all) { live(q, dt); BEASTS.move(q.it, dt); if (show) BEASTS.pose(q.it, Math.min(owed, 0.1)); } if (show) owed = 0; } catch (e) { TG.err = e.stack; TG.all = []; console.warn('tigers', e); }
};
TG.pick = pick;
})();
