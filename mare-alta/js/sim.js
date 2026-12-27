// The rules of the ride. No drawing here, so that it can be tested by itself.
import { tuned } from './bikes.js';
import { Race } from './race.js';
import { Boss } from './boss.js';
import { Clock, BONUS, COST, FINISH } from './clock.js';
import { ROUTES, route, TOTAL, LANES, EDGE, BLOCKS, RAMPS, RAMP, LAIR, curve, isOpen, actAt } from './track.js';
export const KINDS = {
  sedan: { L: 4.75, W: 1.86, H: 1.45 }, wagon: { L: 4.85, W: 1.88, H: 1.52 }, van: { L: 6.0, W: 2.05, H: 2.7 },
  bus: { L: 12.6, W: 2.55, H: 3.6 }, tanker: { L: 16.2, W: 2.55, H: 3.6 },
};
export const HUNTER = { L: 4.7, W: 1.95 };
export const BLOCK = { mid: 7.0, half: 2.3, low: 1.15 };   // the way under a crossed tanker
export const FACETS = 5;
// How hard the ride is. top: cruising speed; reflex: how strongly the bike brakes by itself behind a car; bump: closing speed that is only a knock, not a fall;
// room: space between vehicles; calm: seconds without harm after a blow; heal: clean metres that mend a facet; aim: how long a Moreia warns; hunt: how rarely they come
export const LEVELS = [
  { name: 'Calma', top: [42, 44, 46], reflex: 17, bump: 24, room: 1.55, calm: 2.4, heal: 900, aim: 1.35, hunt: 1.7, max: [1, 1, 2], sea: 1.5, last: true },
  { name: 'Normal', top: [48, 50, 52], reflex: 11, bump: 16, room: 1.25, calm: 1.8, heal: 1600, aim: 1.05, hunt: 1.25, max: [1, 2, 2], sea: 1.2, last: true },
  { name: 'Fúria', top: [59, 59, 59], reflex: 0, bump: 5, room: 1, calm: 1.3, heal: 0, aim: .85, hunt: 1, max: [1, 2, 3], sea: 1, last: false },
];
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, G = 9.81;
const WAVE_HALF = 17, FLY = 11;   // FLY: the pull downwards in a jump
export class Sim {
  constructor({ seed = 1, from = 0, level = 2, bike = 'hero', up, stage = null, clock = false, hate, leg } = {}) {
    this.bike = tuned(bike, up); this.facets = this.bike.body; if (stage !== null) from = Race.from(stage);
    this.lv = LEVELS[level] || LEVELS[0]; this.level = level; this.clean = 0;
    this.seed = seed; this.r = seed >>> 0 || 1; this.t = 0; this.events = []; this.cars = []; this.hunters = []; this.waves = []; this.id = 0;
    this.p = { s: from, l: LANES[1], v: 38, vl: 0, lean: 0, slide: 0, slideT: 0, cool: 0, light: 30, glass: this.facets, safe: 2, turbo: 30, tb: false, draft: 0, down: 0, wet: 0, pitch: 0, y: 0, vy: 0, air: 0, on: null, flip: 0, over: 0 };
    this.lair = LAIR; this.boss = null; this.bossHp = 0; this.clock = clock ? new Clock(from) : null; this.bossDone = stage !== null || clock; this.jumps = 0; this.flips = 0; this.pearl = 0; this.pearls = []; this.lines = {}; this.nextPearl = from + 160; this.nextRamp = from;
    this.score = 0; this.combo = 0; this.comboT = 0; this.best = 0; this.near = 0; this.kills = 0; this.contra = 0; this.act = actAt(from); this.state = 'ride';
    this.hunterT = 14; this.flash = 0; this.nextWave = from + 700; this.blocks = BLOCKS.map(b => ({ s: b.s, mid: BLOCK.mid, passed: b.s < from }));
    this.gaps = {}; for (const d of [1, -1]) for (let i = 0; i < 3; i++) this.gaps[d * (i + 1)] = 60 + this.own(d * (i + 1), () => this.rnd()) * 60;
    for (const d of [1, -1]) for (let i = 0; i < 3; i++) { const k = d * (i + 1); for (let s = from + (d > 0 ? stage === null ? 70 : 150 : 200) + this.rnd() * 60; s < from + 880; s += this.own(k, () => (this.spawn(d, i, s), this.gap(d)))); }
    this.race = stage === null ? null : new Race(this, stage, hate, leg); if (this.race) this.state = 'grid';
  }
  rnd() { let t = this.r += 0x6D2B79F5; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }
  own(k, f) { if (!this.clock) return f(); const keep = this.r, R = this.rs ||= {}; if (Math.abs(k) < 4) { const n = (R[k] || 0) + 1, had = this.cars.length; this.r = Math.imul(this.seed ^ (k + 9) * 7919, 2654435761) + n * 40503 >>> 0 || 1; const v = f(); if (this.cars.length > had) R[k] = n; return this.back(v, keep); } this.r = R[k] ??= (this.seed * 31 + (k + 9) * 7919) >>> 0 || 1; const v = f(); R[k] = this.r; return this.back(v, keep); }
  back(v, r) { this.r = r; return v; }
  say(type, o = {}) { this.events.push({ type, ...o }); }
  gap(d) { const a = this.act; return (d > 0 ? [82, 72, 66][a] : [120, 104, 96][a]) * this.lv.room * (this.race ? 1.35 : this.clock ? 1.15 : 1) * (.6 + this.rnd() * .95); }
  spawn(d, lane, s) {
    if (s > TOTAL - 420) return;
    if (d > 0 && !this.bossDone && s > LAIR[0] - 900 && s < LAIR[1] + 100) return; if (d > 0) for (const r of RAMPS) if (r.lane === lane && s > r.s - 330 && s < r.s + 150) return;
    if (d > 0) for (const b of this.blocks) if (s > b.s - 620 && s < b.s + 45) return;
    const k = this.rnd(), kind = lane === 0 ? (k < .5 ? 'sedan' : k < .92 ? 'wagon' : 'van') : lane === 1 ? (k < .34 ? 'sedan' : k < .66 ? 'wagon' : k < .88 ? 'van' : 'bus') : (k < .2 ? 'sedan' : k < .36 ? 'wagon' : k < .56 ? 'van' : k < .74 ? 'bus' : 'tanker');
    if (d > 0 && this.lv.last) { const near = new Set(this.cars.filter(c => c.d > 0 && c.lane !== lane && Math.abs(c.s - s) < 34).map(c => c.lane)); if (near.size > 1) return; }
    const base = (d > 0 ? [33, 28.5, 24] : [31, 27, 24])[lane] * (.95 + this.rnd() * .1);
    this.cars.push({ id: ++this.id, kind, ...KINDS[kind], d, lane, s, l: d * LANES[lane], v: base, want: base, tint: this.rnd(), brake: 0, blink: 0, hop: 6 + this.rnd() * 30, was: null, seen: false });
  }
  hurt(why, x = {}) {
    const p = this.p; if (p.safe > 0) return false;
    if (this.race) { this.race.hurt(why === 'wave' ? 14 : 18, why); p.safe = Math.max(p.safe, .9); this.say('crack', { why, ...x }); return true; }
    if (this.clock) { this.clock.add(-COST); p.safe = this.lv.calm; this.combo = 0; this.say('crack', { why, cost: COST, ...x }); return true; }
    p.glass--; this.clean = 0; p.safe = this.lv.calm; this.combo = 0; this.say('crack', { why, ...x }); if (p.glass <= 0) this.fall('glass'); return true;
  }
  fall(why) { const p = this.p; if (this.state !== 'ride') return; this.state = 'fall'; this.clean = 0; p.down = 0; p.was = p.v; this.combo = 0; this.say('fall', { why, v: p.v }); }
  slain() { this.bossDone = this.slew = true; this.gain(40, 3000, 'mae'); this.say('bossKill'); }
  // pearls on the road: a line of n, on one lane or crossing to the next; over a ramp they follow the flight
  strew(s, lane, n, to = lane, arc = 0) { const id = ++this.id, a = LANES[Math.abs(lane)] ?? 6.7, b = LANES[Math.abs(to)] ?? a; this.lines[id] = n; for (let i = 0; i < n; i++) { const k = n > 1 ? i / (n - 1) : 0, t = arc ? .2 + i * .22 : 0, e = k * k * (3 - 2 * k); this.pearls.push({ id: ++this.id, line: id, s: arc ? s + t * arc : s + i * 8.5, l: a + (b - a) * e, y: arc ? RAMP.H + arc * .185 * t - FLY / 2 * t * t + .7 : .75 }); } }
  gems(dt) {
    const p = this.p; while (this.nextPearl < p.s + 620 && this.nextPearl < TOTAL - 450) { const s = this.nextPearl, n = 6 + (this.rnd() * 4 | 0), lane = this.rnd() * 3 | 0, to = this.rnd() < .45 ? clamp(lane + (this.rnd() < .5 ? -1 : 1), 0, 2) : lane; this.nextPearl += n * 8.5 + 90 + this.rnd() * 130; if (!this.blocks.some(b => b.s > s - 60 && b.s < s + n * 8.5 + 80) && !RAMPS.some(r => r.s > s - 160 && r.s < s + n * 8.5 + 60)) this.strew(s, lane, n, to); }
    for (const r of RAMPS) if (r.s > this.nextRamp && r.s < p.s + 640) { this.nextRamp = r.s; this.strew(r.s - 46, r.lane, 5); this.strew(r.s + RAMP.L, r.lane, 7, r.lane, this.lv.top[this.act]); }
    const reach = 1.5 + p.v * dt; for (const q of this.pearls) if (Math.abs(q.s - p.s) < reach && Math.abs(q.l - p.l) < 1.35 && Math.abs(q.y - p.y - .75) < 1.8 && this.state === 'ride') { q.got = true; this.pearl++; p.light = Math.min(100, p.light + 1.3 * this.bike.charge); p.turbo = Math.min(100, p.turbo + .8); this.score += 20; const left = --this.lines[q.line]; this.say('pearl', { left }); if (!left) { this.pearl += 5; this.clock?.add(BONUS.line); this.say('line'); } }
    this.pearls = this.pearls.filter(q => !q.got && q.s > p.s - 15);
  }
  // seconds until the wheels touch the road again
  aloft() { const p = this.p; return (p.vy + Math.sqrt(Math.max(0, p.vy * p.vy + 2 * FLY * p.y))) / FLY; }
  // up a ramp, through the air and down again
  fly(dt, input) {
    const p = this.p; if (!p.air) {
      const r = RAMPS.find(r => p.s >= r.s && p.s < r.s + RAMP.L && Math.abs(p.l - r.l) < RAMP.W + (p.on === r ? .25 : 0)); if (r) { p.on = r; p.y = RAMP.H * ((p.s - r.s) / RAMP.L) ** 1.25; return; } if (!p.on) { p.y = 0; return; }
      const q = p.on, full = p.s >= q.s + RAMP.L; p.on = null; p.air = 1e-6; p.vy = 0; p.flip = 0; p.turns = 0; p.over = 0; p.slideT = 0; p.held = true;
      if (full) { p.vy = clamp(p.v * .185, 8.2, 11.5); const b = this.blocks.find(b => !b.passed && b.s > p.s && b.s < p.s + 100); if (b) { const t = (b.s - p.s) / p.v; p.vy = clamp((5.4 - p.y + FLY / 2 * t * t) / t, p.vy, 15); } this.jumps++; this.say('jump', { over: b ? b.s : 0, t: this.aloft() }); }
    }
    p.air += dt; p.vy -= FLY * dt; p.y += p.vy * dt; if (!input.slide) p.held = false;
    if (p.flip) { p.flip += dt / p.flipD; if (p.flip >= 1) { p.flip = 0; p.turns++; this.flips++; this.gain(12, 350 * p.turns, 'flip', { turns: p.turns }); } } else if (input.slide && !p.held && p.y > .4) { const t = this.aloft(); if (t > .55) { p.flip = .001; p.flipD = Math.min(.95, t * .9); p.held = true; this.say('flip'); } }
    if (p.y <= 0) { const k = p.air; p.y = 0; p.air = 0; p.flip = 0; p.cool = .25; this.say('land', { v: -p.vy, air: k }); p.vy = 0; if (k > .8 && this.state === 'ride') this.gain(8, 150 + 100 * p.over, 'air', { t: k }); }
  }
  // the height of a breaking wave at l, t seconds after it was let loose
  static swell(w, l) {
    const c = 23 - 11.5 * (w.t - 1), x = w.side * l - c; const h = 2.7 * clamp(1.15 - (23 - c) / 52, 0, 1) * clamp(w.t * 1.2, 0, 1);
    return h * Math.exp(-(x < 0 ? x * x / 3.2 : x * x / 26));
  }
  // water left on the road by a wave
  water(s, l) { let m = 0; for (const w of this.waves) { const c = 23 - 11.5 * (w.t - 1); if (w.side * l > c) m = Math.max(m, clamp(1 - (Math.abs(s - w.s) - WAVE_HALF * .8) / 8, 0, 1) * clamp(1 - (w.t - 4) / 7, 0, 1)); } return m; }
  step(dt, input) {
    this.t += dt; const p = this.p, a = actAt(p.s);
    if (a !== this.act) { this.act = a; p.glass = Math.min(this.facets, p.glass + 2); this.say('act', { act: a }); }
    if (this.state === 'grid') { this.race.grid(dt, input); this.traffic(dt, true); return; }
    if (this.race) { this.race.time += dt; this.race.rivals(dt); if (this.state === 'ride') this.race.player(dt); }
    if (this.clock && (this.state === 'ride' || this.state === 'fall') && this.clock.step(this, dt)) return;
    if (this.state === 'foot') return this.race.walk(dt, input); if (this.state === 'bust') return this.race.held(dt, input); if (this.state === 'fall') return this.falling(dt);
    if (this.state === 'over') return;
    const done = this.state === 'done', end = this.state === 'end' || done; if (done) { this.endT += dt; p.safe = 1; input = { x: clamp((LANES[1] - p.l) * .4, -1, 1), gas: 0, brake: Math.max(p.v > 30 ? .35 : 0, this.reflex()) }; } else if (end) input = { x: clamp((LANES[1] - p.l) * .4, -1, 1), gas: 0, brake: p.v > 26 ? .4 : 0 };
    if (this.race && !done) { if (input.kick) this.race.strike(true); else if (input.hit) this.race.strike(); const to = this.race.pull(); if (to !== null && to > .9 && to < 12.9) input = { ...input, x: clamp((to - p.l) * .9 - p.vl * .06, -1, 1) }; }
    p.safe = Math.max(0, p.safe - dt); p.cool = Math.max(0, p.cool - dt); this.flash = Math.max(0, this.flash - dt * 1.4);
    // sliding on the side of the tyres, the bike almost on the road
    if (input.slide && !p.slideT && !p.cool && p.v > 22 && !p.air) { p.slideT = .001; p.slideSide = input.x < -.1 ? -1 : input.x > .1 ? 1 : (p.vl < 0 ? -1 : 1); this.say('slide'); }
    if (p.slideT) { p.slideT += dt; if ((!input.slide && p.slideT > .35) || p.slideT > 1.7) { p.slideT = 0; p.cool = .55; } }
    p.slide += ((p.slideT ? 1 : 0) - p.slide) * (1 - Math.exp(-dt * (p.slideT ? 13 : 8)));
    // speed
    p.wet = p.air ? 0 : this.water(p.s, p.l);
    if (this.lv.reflex && !end && !input.brake && !p.air && !p.on) { const b = this.reflex(); if (b) input = { ...input, brake: b }; }
    // the turbo: filled by riding close, in the wake of others and by blows; emptied in one long breath
    if (input.turbo && !end && p.turbo > (p.tb ? 0 : 12)) { if (!p.tb) this.say('turbo'); p.tb = true; p.turbo = Math.max(0, p.turbo - 27 * this.bike.drain * dt); } else { p.tb = false; if (!end) p.turbo = Math.min(100, p.turbo + (1.6 + p.draft * 15) * this.bike.charge * dt); }
    const top = this.lv.top[this.act] * this.bike.top + p.draft * 13 + (p.tb ? 15 : 0), gas = input.brake ? 0 : input.gas ? 1 : .35;
    let acc = (input.gas ? 13 : 7) * this.bike.acc * (p.tb ? 1.7 : 1) * gas * (1 - (p.v / top) ** 2) - (input.brake || 0) * 19 - p.slide * 5.5 - p.wet * 5;
    if (p.air) acc = p.tb ? 4 : 0; if (!input.gas && !input.brake && p.v > 44) acc = -3; if (end && !input.brake) acc = p.v < 24 ? 3 : 0;
    if (this.race?.spin > 0) { this.race.spin -= dt; acc = 1; } p.v = clamp(p.v + acc * dt, end ? 12 : this.race ? Math.min(16, p.v) : 16, 84); p.acc = acc;
    // steering: the bike leans first, then the road moves sideways
    const turn = this.bike.turn, grip = (p.air ? .55 : 1) * turn * (1 - p.wet * .62 * (1 - this.bike.wet)) * (1 - p.slide * .55), want = input.x * turn ** .6 * (7.5 + 6.5 * clamp(p.v / 55, 0, 1)) * clamp(p.v / 12, 0, 1) * (input.brake ? 1.12 : 1), old = p.vl;
    p.vl += (want - p.vl) * (1 - Math.exp(-dt * 6.2 * grip)); p.l += p.vl * dt;
    const side = (p.vl - old) / dt + p.v * p.v * curve(p.s), lean = Math.atan(side / G * .62) * .8 + p.vl * .042;
    p.lean += (clamp(lean, -.95, .95) - p.lean) * (1 - Math.exp(-dt * 9)); p.pitch += (clamp(-acc * .006, -.09, .11) - p.pitch) * (1 - Math.exp(-dt * 7));
    const before = p.s; p.s += p.v * dt; if (this.lv.heal && p.glass < this.facets && !this.race && !end && (this.clean += p.v * dt) > this.lv.heal) { this.clean = 0; p.glass++; this.say('heal'); }
    this.fly(dt, input); this.own(7, () => this.gems(dt));
    // the parapet and the middle barrier
    if (Math.abs(p.l) > EDGE) { const o = Math.sign(p.l); p.l = o * EDGE; if (Math.abs(p.vl) > 7.5 && !(this.lv.last && this.t < (this.washed || 0))) this.hurt('wall', { side: o }); p.vl = -o * Math.min(4, Math.abs(p.vl) * .5); p.v *= .985; this.say('scrape', { side: o }); }
    if (!isOpen(p.s) && Math.abs(p.l) < .75 && p.y < 1) { const o = Math.sign(p.l) || 1; if (isOpen(before) && Math.abs(p.l) < .35) this.fall('median'); else { if (Math.abs(p.vl) > 8.5) this.hurt('median', { side: -o }); p.l = o * .75; p.vl = o * 2.5; p.v *= .99; this.say('scrape', { side: -o }); } }
    const wrong = p.l < -.4; if (wrong) this.contra += dt; this.wrong = wrong;
    this.comboT -= dt; if (this.comboT < 0) this.combo = 0;
    this.score += p.v * dt * (wrong ? 2 : 1) * .5; p.light = clamp(p.light + dt * (1.2 + (wrong ? 2.2 : 0) + p.draft * 7), 0, 100);
    this.traffic(dt, end); if (this.state === 'fall') return;
    // under the crossed tankers
    for (const b of this.blocks) if (!b.passed && p.s > b.s - 2.2) {
      if (p.s > b.s + 2.2) { b.passed = true; if (p.y > 2.5) this.gain(30, 900, 'over'); else if (p.l > -.6) { this.near++; this.gain(30, 600, 'under'); } }
      else if (p.l > -1.1 && p.safe <= 0 && p.y < 3 && !(p.slide > .62 && Math.abs(p.l - b.mid) < BLOCK.half)) { b.passed = true; return this.fall('block'); }
    }
    if (done) return; if (this.race && p.s >= this.race.to) { this.race.mine = this.race.time; this.race.spot = this.race.place(); this.state = 'done'; this.endT = 0; this.say('finish', { place: this.race.spot }); return; }
    if (this.clock && p.s >= FINISH()) { this.state = 'done'; this.endT = 0; this.say('finish', {}); return; }
    this.own(8, () => this.sea(dt)); if (!end && !this.race && !this.clock) this.hunt(dt);
    if (!this.bossDone && !this.boss && this.state === 'ride' && p.s > LAIR[0] && p.s < LAIR[1] - 550) this.boss = new Boss(this, this.bossHp); if (this.boss) this.boss.step(dt);
    if (input.flash && p.light >= 40 && !end && !this.race) { p.light -= 40; this.flash = 1; let n = 0; for (const h of this.hunters) if (h.state !== 'dead' && Math.abs(h.s - p.s) < 75) { h.state = 'blind'; h.t = 0; h.turn = this.rnd() < .5 ? -1 : 1; n++; } if (this.boss?.blinded()) n++; this.say('flash', { n }); }
    if (this.state === 'ride' && p.s > TOTAL - 230) { this.state = 'end'; this.endT = 0; this.say('end'); } if (this.state === 'end') this.endT += dt;
  }
  // the rider's own reflex: closes the hand on the brake when a car ahead comes too fast, unless the bike is already leaving its way
  reflex() {
    const p = this.p; let need = 0; if (p.air) return 0; for (const c of this.cars) { const gap = c.s - p.s - c.L / 2 - 3.5, rel = p.v - c.v * c.d; if (c.s < p.s || rel < 0 || gap > 110) continue; const w = c.W / 2 + .5, now = Math.abs(c.l - p.l), soon = Math.abs(c.l - p.l - p.vl * .35); if (now > w && soon > w || soon > w && gap / Math.max(1, rel) > .5) continue; need = Math.max(need, rel * rel / (2 * Math.max(.6, gap))); }
    return need > 6 ? Math.min(this.lv.reflex, need * 1.15) / 19 : 0;
  }
  gain(light, pts, what, o = {}) { if (this.clock && BONUS[what]) { o = { ...o, sec: BONUS[what] }; this.clock.add(o.sec); } this.combo++; this.best = Math.max(this.best, this.combo); this.comboT = 3.2; const m = 1 + Math.min(9, this.combo - 1) * .25; this.score += pts * m; this.p.light = Math.min(100, this.p.light + light * this.bike.charge); this.p.turbo = Math.min(100, this.p.turbo + light * 1.1 * this.bike.charge); this.say('gain', { what, pts: Math.round(pts * m), combo: this.combo, ...o }); }
  traffic(dt, end) {
    const p = this.p; let draft = 0;
    for (const d of [1, -1]) for (let i = 0; i < 3; i++) { let far = -1e9; for (const c of this.cars) if (c.d === d && c.lane === i && c.s > far) far = c.s; const k = d * (i + 1); if (far < p.s + 900 - this.gaps[k]) this.own(k, () => { this.spawn(d, i, p.s + 900); this.gaps[k] = this.gap(d); }); }
    for (const c of this.cars) {
      let want = c.want, near = 1e9; for (const o of this.cars) if (o !== c && o.d === c.d && Math.abs(o.l - c.l) < 1.7) { const g = (o.s - c.s) * c.d - (o.L + c.L) / 2; if (g > -2 && g < near) { near = g; if (g < 6 + c.v * .75) want = Math.min(want, o.v * clamp(g / (4 + c.v * .55), 0, 1.02)); } }
      if (c.d > 0 && c.next == null) for (const r of RAMPS) { const g = r.s - c.s; if (g > -12 && g < 330 && c.lane === r.lane && !(g > 60 && c.s > p.s - 12 && c.s < p.s + 80 && Math.abs(p.l - c.l) < 6)) { c.lane = r.over ? 0 : r.lane === 1 ? (this.rnd() < .5 ? 0 : 2) : 1; c.blink = Math.sign(LANES[c.lane] - c.l); } }
      if (c.d > 0) for (const b of this.blocks) { const g = b.s - c.s - c.L / 2 - 26; if (g > -20 && g < 170) { want = Math.min(want, Math.sqrt(Math.max(0, 2 * 4.2 * (g - c.lane * 7)))); } if (g > -20 && g < 420 && c.lane === 1) { c.lane = this.rnd() < .5 || RAMPS.some(r => r.over === b.s) ? 0 : 2; c.blink = Math.sign(LANES[c.lane] - LANES[1]); } }
      const acc = clamp((want - c.v) * 1.6, -9, 2.5); c.v = Math.max(0, c.v + acc * dt); c.brake += ((acc < -1.2 || c.v < 1 ? 1 : 0) - c.brake) * Math.min(1, dt * 10);
      c.hop -= dt; if (c.hop < 0 && c.v > 10) { c.hop = 9 + this.rnd() * 26; if (c.L < 7) { const to = c.lane + (c.lane === 0 ? 1 : c.lane === 2 ? -1 : this.rnd() < .5 ? 1 : -1), L = c.d * LANES[to]; if (!this.cars.some(o => o !== c && o.d === c.d && Math.abs(o.l - L) < 2.4 && Math.abs(o.s - c.s) < 22) && !(Math.abs(p.l - L) < 2.4 && (p.s - c.s) * c.d < 14 && (p.s - c.s) * c.d > -75) && !(c.d > 0 && this.lv.last && c.s > p.s && c.s < p.s + 170) && !(c.d > 0 && (this.blocks.some(b => b.s > c.s && b.s < c.s + 700) || RAMPS.some(r => r.s > c.s - 30 && r.s < c.s + 450)))) { c.next = to; c.blink = Math.sign(L - c.l) * c.d; c.blinkT = 1.5; } } }
      if (c.next != null && (c.blinkT -= dt) < 0) { c.lane = c.next; c.next = null; }
      const L = c.d * LANES[c.lane], dl = clamp((L - c.l) * 1.1, -2, 2); c.yaw = dl / Math.max(12, c.v) * c.d; c.l += dl * dt * Math.min(1, c.v / 12); if (Math.abs(L - c.l) < .08 && c.next == null) c.blink = 0;
      c.s += c.v * c.d * dt;
      const ds = c.s - p.s, gapS = Math.abs(ds) - c.L / 2 - .95, gapL = Math.abs(c.l - p.l) - c.W / 2 - .36 - p.slide * .25;
      if (p.air && gapS < 0 && gapL < 0 && p.y > c.H * .35) { if (p.y < c.H) { p.y = c.H; p.vy = Math.max(p.vy, 6.2); c.brake = 1; c.v *= .93; if (this.state === 'ride') this.gain(6, 400, 'roof'); } }
      else if (this.state === 'ride' && gapS < 0 && gapL < 0 && p.safe <= 0) {
        const rel = p.v - c.v * c.d;
        if (c.side != null && c.side > -.05 || rel < this.lv.bump && c.d > 0) { const o = Math.sign(p.l - c.l) || 1; this.hurt('car', { side: -o }); p.vl = o * 6; p.l = c.l + o * (c.W / 2 + .4); if (rel < this.lv.bump && c.d > 0 && ds > 0) p.v = Math.max(16, c.v - 4); else p.v *= .86; }
        else { p.s = Math.min(p.s, c.s - c.L / 2 - 1.5); p.v = c.d > 0 ? Math.max(5, c.v * .7) : 5; c.brake = 1; this.fall(c.d > 0 ? 'rear' : 'head'); return; }
      }
      c.side = gapL;
      if (p.air && c.was > 0 && ds <= 0 && gapL < .3) p.over++;
      if (c.was != null && c.was > 0 && ds <= 0 && this.state === 'ride' && p.y < 1.2 && gapL < 1.15 && gapL > -.05 && p.safe <= 0) { this.near++; this.gain(c.d > 0 ? 7 : 13, c.d > 0 ? 100 : 250, c.d > 0 ? 'near' : 'head', { side: Math.sign(c.l - p.l), big: c.L > 7 }); }
      c.was = ds; if (!p.air && c.d > 0 && ds > 0 && gapS < 21 && Math.abs(c.l - p.l) < 1.25) draft = Math.max(draft, clamp(1 - gapS / 24, 0, 1) * (c.H > 2 ? 1 : .55));
    }
    if (this.race) draft = Math.max(draft, this.race.draft()); p.draft += (draft - p.draft) * Math.min(1, dt * (draft > p.draft ? 1.6 : .55));
    this.cars = this.cars.filter(c => c.s > p.s - 170 && c.s < p.s + 1150);
  }
  sea(dt) {
    const p = this.p; if (!ROUTES[route].sea) return; if (p.s + p.v * 3.6 > this.nextWave && this.nextWave < TOTAL - 500) {
      const s = this.nextWave; this.nextWave += [720, 480, 330][this.act] * this.lv.sea * (.7 + this.rnd() * .7);
      if (!this.blocks.some(b => Math.abs(b.s - s) < 130)) { const w = { id: ++this.id, s: s + 12, side: this.rnd() < .5 ? 1 : -1, t: 0, hit: false }; this.waves.push(w); this.say('wave', { side: w.side, s: w.s }); }
    }
    for (const w of this.waves) {
      w.t += dt; const over = (s, l) => Sim.swell(w, l) * clamp((WAVE_HALF + 3 - Math.abs(s - w.s)) / 5, 0, 1);
      const h = p.y > 1.5 ? 0 : over(p.s, p.l); if (h > .55 && w.t < 4.6) { this.washed = this.t + 1.6; p.vl -= w.side * h * 26 * dt; p.v = Math.max(24, p.v - h * 16 * dt); if (!w.hit) { w.hit = true; this.say('soak', { h }); if (h > 1.5) this.hurt('wave', { side: w.side }); } }
      for (const m of this.hunters) if (m.state !== 'dead' && over(m.s, m.l) > .7) this.kill(m, 'wave', -w.side);
    }
    this.waves = this.waves.filter(w => w.t < 11.5 && w.s > p.s - 200);
  }
  kill(m, how, side = 0) { m.state = 'dead'; m.t = 0; m.how = how; m.spin = (this.rnd() < .5 ? -1 : 1) * (2 + this.rnd() * 3); m.push = side * 8; this.kills++; this.gain(18, 750, 'kill', { how }); this.say('kill', { how, s: m.s, l: m.l }); }
  // the best way through the traffic near where a Moreia wants to be
  path(m, want) {
    let best = 1e9, to = want, slow = 0, first = 0; const block = this.blocks.find(b => b.s > m.s - 2 && b.s - m.s < 230), closed = !isOpen(m.s + 12);
    for (let i = -1; i < 25; i++) {
      const l = i < 0 ? clamp(want, -12, 12) : i - 12; if (Math.abs(l) < 1.6 && closed || closed && l * m.l < 0) continue; let c = Math.abs(l - want) + Math.abs(l - m.l) * .15, s = 0; if (block && l > -2.6) c += 60; for (const r of RAMPS) if (r.s > m.s - 14 && r.s - m.s < 150 && Math.abs(l - r.l) < 2.8) c += 40;
      const lo = Math.min(l, m.l), hi = Math.max(l, m.l);
      for (const o of this.cars) { const rel = m.v - o.v * o.d, g = o.s - m.s - (o.L + HUNTER.L) / 2; if (g < -o.L - HUNTER.L) continue; const t = Math.max(0, g) / Math.max(4, rel), w = (o.W + HUNTER.W) / 2 + .3; if (t < 1.9 && Math.abs(o.l - l) < w) { c += 30 * (2 - t); if (t < .5 && o.d > 0) s = o.v - 1; } else if (t < .45 && o.l + w > lo && o.l - w < hi) c += 22; }
      if (i < 0) first = c; if (c < best) { best = c; to = l; slow = s; }
    } return { l: to, slow, close: first > 24 };
  }
  hunt(dt) {
    const p = this.p, max = this.boss || !this.bossDone && p.s > LAIR[0] - 350 ? 0 : this.lv.max[this.act], live = this.hunters.filter(m => m.state !== 'dead');
    this.hunterT -= dt; if (this.hunterT < 0 && live.length < max && p.s < TOTAL - 900) { this.hunterT = [11, 9, 6.5][this.act] * this.lv.hunt; const m = { id: ++this.id, s: p.s - 60, l: clamp(p.l + (this.rnd() < .5 ? 3.6 : -3.6), -11, 11), v: p.v + 14, state: 'chase', t: 0, vl: 0, side: this.rnd() < .5 ? 1 : -1, wait: .8 + this.rnd() * 1.1, dodge: this.rnd() < .94, warn: 0 }; if (!isOpen(m.s) && Math.abs(m.l) < 2) m.l = Math.sign(p.l || 1) * 3; this.hunters.push(m); this.say('hunter'); }
    for (const m of this.hunters) {
      m.t += dt; const ds = m.s - p.s; m.warn = 0; let wv = p.v, wl = m.l, k = 3;
      if (m.state === 'dead') { m.v = Math.max(0, m.v - (m.how === 'wave' ? 26 : 19) * dt); m.push = (m.push || 0) * (1 - dt * 1.1); m.l += m.push * dt; m.s += m.v * dt; continue; }
      if (m.state === 'chase' || m.state === 'flank') {
        const flank = m.state === 'flank', at = flank ? -.6 : -13; wv = p.v + clamp((at - ds) * .9, -16, 17); let side = m.side; const goal = p.l + side * 3.1; if (Math.abs(goal) > 12) side = m.side = -side; wl = flank ? p.l + side * 3.1 : p.l + side * 2;
        if (!flank && Math.abs(ds - at) < 9) { m.wait -= dt; if (m.wait < 0) { m.state = 'flank'; m.t = 0; } }
        m.cd = (m.cd || 0) - dt; if (flank && m.cd < 0 && Math.abs(ds - at) < 2.6 && Math.abs(m.l - wl) < 1.3) { m.state = 'aim'; m.t = 0; this.say('aim', { side }); }
        if (flank && m.t > 7) { m.state = 'chase'; m.wait = 1; }
        k = 2.6;
      } else if (m.state === 'aim') { m.warn = Math.min(1, m.t / this.lv.aim); if (m.t < this.lv.aim - .45) { wv = p.v + clamp((-.4 - ds) * 1.6, -10, 10); wl = p.l + m.side * 3.3; } else { wv = m.v; wl = m.l; } k = 4; if (m.t > this.lv.aim) { m.state = 'lunge'; m.t = 0; m.vl = -m.side * 13.5; m.hit = false; } }
      else if (m.state === 'lunge') { wl = null; wv = m.v; if (m.t > .5) { m.state = 'rest'; m.t = 0; } }
      else if (m.state === 'rest') { wv = p.v - 9; if (m.t > 1.7) { m.state = 'chase'; m.wait = [2.2, 1.6, 1][this.act] * this.lv.hunt * (.7 + this.rnd() * .8); m.side = this.rnd() < .5 ? 1 : -1; } }
      else if (m.state === 'blind') { wv = m.v - 6 * dt; wl = null; m.vl += m.turn * 9 * dt; m.vl += Math.sin(m.t * 9) * 20 * dt; }
      // it sees slow cars, but not always
      if (wl != null && m.dodge) { const g = this.path(m, wl); if (Math.abs(g.l - wl) > .6) { if (m.state === 'aim' && g.close) { m.state = 'flank'; m.t = 0; m.warn = 0; m.cd = .7; } if (m.state !== 'aim') { wl = g.l; k = 6; if (m.state === 'flank' && g.close) { wl = p.l; wv = p.v + clamp((-8 - ds) * 1.4, -16, 10); } } } if (g.slow) wv = Math.min(wv, g.slow); }
      if (wl != null) m.vl += (clamp((wl - m.l) * k, -10, 10) - m.vl) * Math.min(1, dt * 7); m.v += clamp(wv - m.v, -18 * dt, 15 * dt); const was = m.l; m.l += m.vl * dt; m.s += m.v * dt;
      if (Math.abs(m.l) > 12.75) { const o = Math.sign(m.l); if (m.state === 'blind' || (m.state === 'lunge' && Math.abs(m.vl) > 9)) { this.kill(m, 'wall', o); continue; } m.l = o * 12.75; m.vl *= -.3; }
      if (!isOpen(m.s) && Math.abs(m.l) < 1.4) { const o = Math.sign(was) || 1; if (Math.abs(m.vl) > 9 || m.state === 'blind') { this.kill(m, 'median', -o * .3); continue; } m.l = o * 1.4; m.vl = o; }
      const soft = m.state === 'lunge' || m.state === 'blind' ? .12 : .5, c = m.s > p.s - 16 && this.cars.find(c => Math.abs(c.s - m.s) < (c.L + HUNTER.L) / 2 - .2 && Math.abs(c.l - m.l) < (c.W + HUNTER.W) / 2 - soft); if (c) { c.v *= .8; c.brake = 1; this.kill(m, 'car', Math.sign(m.l - c.l)); continue; }
      if (m.s > p.s - 16 && this.blocks.some(b => m.l > -1.5 && Math.abs(b.s - m.s) < 3) || RAMPS.some(r => m.s > r.s && m.s < r.s + RAMP.L && Math.abs(m.l - r.l) < 2.1)) { this.kill(m, 'block'); continue; }
      if (Math.abs(m.s - p.s) < (m.state === 'lunge' ? 2.4 : 3) && Math.abs(m.l - p.l) < HUNTER.W / 2 + .36 && p.y < 1.4) { const o = Math.sign(p.l - m.l) || 1; if (m.state === 'lunge' && !m.hit) { m.hit = true; this.hurt('hunter', { side: -o }); p.vl = o * 9; this.say('ram', { side: -o }); } else p.vl += o * 14 * dt; m.l = p.l - o * (HUNTER.W / 2 + .36); m.vl *= -.2; }
    }
    this.hunters = this.hunters.filter(m => m.s > p.s - 160 && !(m.state === 'dead' && m.t > 9));
  }
  falling(dt) {
    const p = this.p; p.down += dt; p.v = Math.max(0, p.v - (p.v * .75 + 9) * dt); p.s += p.v * dt; p.l = clamp(p.l + p.vl * dt, -EDGE, EDGE); p.vl *= 1 - dt; if (p.y > 0) { p.vy -= FLY * dt; p.y = Math.max(0, p.y + p.vy * dt); } if (this.boss && this.boss.state !== 'dead') { this.bossHp = this.boss.hp; this.boss.s += (this.boss.v + 8) * dt; this.boss.mines = []; } this.traffic(dt, false); this.clear();
    for (const m of this.hunters) { m.v = Math.max(0, m.v - 14 * dt); m.s += m.v * dt; m.t += dt; } for (const w of this.waves) w.t += dt;
    if (this.race) { if (p.down > 1.7 && p.v < 4 || p.down > 2.5) this.race.rise(p.was || 40); return; }
    if (p.down > 2.7) {
      if (this.clock) p.glass = this.facets; else if (p.glass > 0 && this.fallTook !== this.t) p.glass--; if (p.glass <= 0) { p.glass = 0; this.state = 'over'; return this.say('over'); }
      for (const b of this.blocks) if (!b.passed && b.s - p.s < 200 && b.s > p.s - 5) b.passed = false;
      const b = this.blocks.find(b => Math.abs(b.s - p.s) < 14); if (b) p.s = b.s + 14; Object.assign(p, { l: LANES[1], v: 34, vl: 0, lean: 0, slide: 0, slideT: 0, safe: 3, down: 0, draft: 0, y: 0, vy: 0, air: 0, on: null, flip: 0, light: Math.max(p.light, 40) }); if (this.boss && this.boss.state !== 'dead') this.boss = null;
      this.cars = this.cars.filter(c => c.s < p.s - 30 || c.s > p.s + 130); this.hunters = []; this.hunterT = 6; this.waves = []; this.state = 'ride'; this.say('again');
    }
  }
  // back on the bike after the run
  mount(v) { const p = this.p, R = this.race; for (const b of this.blocks) if (!b.passed && b.s < p.s) b.passed = true; Object.assign(p, { l: clamp(p.l, 3, 10.6), v, vl: 0, lean: 0, slide: 0, slideT: 0, safe: 3, down: 0, draft: 0, y: 0, vy: 0, air: 0, on: null, flip: 0, light: Math.max(p.light, 40), hp: [90, 78, 65][this.level], hurtT: 0, sw: null }); R.foot = null; R.ease = [9, 10, 13][this.level]; p.turbo = Math.min(100, p.turbo + 30); this.cars = this.cars.filter(c => c.s < p.s - 30 || c.s > p.s + 130); this.state = 'ride'; this.say('again'); }
  // nobody drives over a fallen rider, nor through the eye behind the bike
  clear() { const f = this.race?.foot; if (f) this.keep(f); this.keep(this.p); }
  keep(p) { for (const c of this.cars) { if (Math.abs(c.l - p.l) > c.W / 2 + 1.2) continue; const ds = c.s - p.s, room = c.L / 2 + (ds >= 0 ? 1.5 : 7); if (Math.abs(ds) < room) { c.s = p.s + (ds >= 0 ? room : -room); if ((ds < 0) === (c.d > 0)) c.v = Math.min(c.v, p.v); c.brake = 1; } else if (this.race?.foot && c.d > 0 && ds < 0 && ds > -70) { c.v = Math.min(c.v, Math.sqrt(Math.max(0, 14 * (-ds - room)))); c.brake = 1; } } }
  // a rider for the title screen and for the tests
  auto() {
    const p = this.p, b = this.blocks.find(b => !b.passed && b.s > p.s - 2 && b.s - p.s < 260), inp = { x: 0, gas: 1, brake: 0, slide: false, flash: false }; let best = -1e9, to = p.l;
    for (let l = -12.4; l <= 12.4; l += .8) {
      if (!isOpen(p.s + 5) && Math.sign(l) !== Math.sign(p.l)) continue; if (Math.abs(l) < 1.2) continue; let c = -Math.abs(l - p.l) * .55 - (l < 0 ? 3 : 0) - Math.abs(l - 6.7) * .05; if (!isOpen(p.s + 60) && Math.sign(l) !== Math.sign(p.l)) c -= 30;
      for (const o of this.cars) { const rel = p.v - o.v * o.d, g = o.s - p.s - o.L / 2 - 1; if (g < -o.L - 1.5) continue; const t = g / Math.max(3, rel), lo = Math.min(l, p.l), hi = Math.max(l, p.l), w = o.W / 2 + .75; if (t < 3 && o.l > l - w && o.l < l + w) c -= 26 * (3.1 - Math.max(0, t)); if (t < .55 && o.l + w > lo && o.l - w < hi && Math.abs(o.l - p.l) > w - .3) c -= 45; }
      for (const w of this.waves) if (w.s > p.s - 10) { const t = (w.s - p.s) / p.v; if (t < 1.2) c -= Sim.swell({ ...w, t: w.t + t }, l) * 25; }
      if (this.boss) { for (const i of this.boss.marks) if (Math.abs(LANES[i] - l) < 1.9) c -= 60; for (const m of this.boss.mines) if (m.s > p.s && Math.abs(m.l - l) < 1.9) c -= 80; }
      if (b && b.s - p.s < 230) c -= Math.abs(l - b.mid) * 6; if (c > best) { best = c; to = l; }
    }
    inp.x = clamp((to - p.l) * .75 - p.vl * .06, -1, 1); if (b && b.s - p.s < p.v * .5) inp.slide = true;
    for (const o of this.cars) { const g = o.s - p.s - o.L / 2 - 1; if (o.d > 0 && g > 0 && g < (p.v - o.v) * 1.1 && Math.abs(o.l - p.l) < o.W / 2 + .5) inp.brake = 1; }
    if (this.hunters.some(m => m.state === 'aim' || m.state === 'flank') && p.light >= 40 && this.rnd() < .03) inp.flash = true; if (this.boss) inp.flash = this.boss.state === 'open' && this.boss.t > .5 && p.light >= 40; return inp;
  }
}
