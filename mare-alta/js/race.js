// The rough race: five rivals, fists, stolen weapons. No drawing here.
import { LANES, ACTS, TOTAL, RAMPS, isOpen, actAt } from './track.js';
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
export const STAGES = [0, 1, 2].map(i => ({ get name() { return ACTS[i].name; }, get from() { return ACTS[i].from + (i ? 40 : 60); }, get to() { return i < 2 ? ACTS[i].to - 120 : TOTAL - 420; } }));
export const POINTS = [10, 7, 5, 3, 2, 1], PRIZE = [500, 320, 220, 140, 90, 60], KO = 45;
export const RIVALS = [
  { name: 'Nilo', bike: 'garoa', suit: [.05, .42, .42], k: .975, hp: 70, bad: .55, arm: null },
  { name: 'Tainá', bike: 'raio', suit: [.62, .5, .06], k: 1.03, hp: 60, bad: .4, arm: null },
  { name: 'Caju', bike: 'touro', suit: [.5, .035, .03], k: .985, hp: 110, bad: 1, arm: 'remo' },
  { name: 'Duda', bike: 'hero', suit: [.3, .1, .5], k: 1.01, hp: 80, bad: .7, arm: 'cano' },
  { name: 'Breno', bike: 'touro', suit: [.55, .57, .6], k: .96, hp: 95, bad: .85, arm: null },
];
export const ARMS = { punho: { reach: 2.05, hit: 21, uses: 1e9, name: 'Punho' }, cano: { reach: 2.45, hit: 32, uses: 7, name: 'Cano' }, remo: { reach: 3, hit: 38, uses: 6, name: 'Remo' } };
const MASS = { hero: 1, raio: .75, touro: 1.7, garoa: 1 }, HOLD = 2.9;
export class Race {
  static from(stage) { return STAGES[stage].from; }
  constructor(sim, stage) {
    this.sim = sim; this.stage = stage; this.from = STAGES[stage].from; this.to = STAGES[stage].to; this.go = false; this.count = 3.6; this.time = 0; this.kos = 0; this.launch = 0; this.early = false; this.money = 0;
    const p = sim.p; Object.assign(p, { v: 0, l: LANES[1], hp: 100, hurtT: 9, sw: null, cd: 0, arm: null, uses: 0, turbo: 35, safe: 0, last: 1 });
    this.list = RIVALS.map((r, i) => ({ ...r, i, id: 'r' + i, s: this.from + 5 + (i / 2 | 0) * 6 + (i % 2) * 2, l: LANES[(i * 2 + (i > 2 ? 1 : 0)) % 3] + (i % 2 ? .4 : -.4), v: 0, vl: 0, lean: 0, slide: 0, max: r.hp, uses: r.arm ? ARMS[r.arm].uses : 0, state: 'ride', wait: .12 + sim.rnd() * .5, think: 0, to: 0, slow: 0, anger: 5 + sim.rnd() * 9, fight: 0, wind: 0, sw: null, boost: 0, boostT: 6 + sim.rnd() * 8, down: 0, time: 0 })); for (const r of this.list) r.to = r.l;
  }
  // before the light turns green. Turbo in the last blink is a perfect launch; too soon, the wheel spins
  grid(dt, input) {
    this.count -= dt; const p = this.sim.p; p.acc = 0; for (const n of [3, 2, 1]) if (this.count <= n * .8 + .4 && !(this['c' + n])) { this['c' + n] = 1; this.sim.say('count', { n }); }
    if (input.turbo && !this.was) { if (this.count > .34) { this.early = true; } else this.launch = 1; } this.was = input.turbo;
    if (this.count <= 0) this.start();
  }
  start() { const p = this.sim.p; this.go = true; this.sim.state = 'ride'; if (this.early) this.launch = 0; p.v = this.launch ? 14 : this.early ? 1 : 5; if (this.launch) p.turbo = Math.min(100, p.turbo + 30); this.spin = this.early ? .9 : 0; this.sim.say('go', { launch: this.launch, early: this.early }); }
  place() { const s = this.sim.p.s; return 1 + this.list.filter(r => r.time || r.s > s).length; }
  // the player swings at the nearest rival; if it is a lane away, the bike closes in first
  strike() {
    const p = this.sim.p; if (p.sw || p.cd > 0 || this.sim.state !== 'ride') return; let best = null, d = 1e9; for (const r of this.list) { if (r.state !== 'ride') continue; const x = Math.abs(r.s - p.s) + Math.abs(r.l - p.l) * .8; if (Math.abs(r.s - p.s) < 5.5 && Math.abs(r.l - p.l) < 4.4 && x < d) { d = x; best = r; } }
    const side = best ? Math.sign(best.l - p.l) || 1 : p.last || 1; p.last = side; p.sw = { t: 0, side, arm: p.arm || 'punho', at: best, hit: false }; this.sim.say('swing', { side, arm: p.sw.arm });
  }
  reach(who, o, side, arm) { return Math.abs(o.s - who.s) < 2.3 && (o.l - who.l) * side > -.35 && Math.abs(o.l - who.l) < ARMS[arm].reach; }
  // where the player's bike is drawn to while a blow is on its way; null: nowhere
  pull() { const p = this.sim.p, w = p.sw; if (!w || !w.at || w.at.state !== 'ride' || w.hit || w.t > .5) return null; return w.at.l - w.side * 1.45; }
  player(dt) {
    const sim = this.sim, p = sim.p; p.cd -= dt; p.hurtT += dt; if (p.hurtT > 5) p.hp = Math.min(100, p.hp + 4 * dt); p.glass = p.hp <= 0 ? 0 : Math.max(1, Math.ceil(p.hp / 100 * sim.facets - .001));
    const w = p.sw; if (!w) return; const far = w.at && w.at.state === 'ride' && !this.reach(p, w.at, w.side, w.arm) && w.t > .1 && w.wait === undefined; if (far) { w.wait = 0; } if (w.wait !== undefined && !w.hit && w.wait < .45 && w.at.state === 'ride' && !this.reach(p, w.at, w.side, w.arm)) { w.wait += dt; w.t = .1; return; }
    w.t += dt; if (!w.hit && w.t > .15 && w.t < .3) for (const r of this.list) if (r.state === 'ride' && this.reach(p, r, w.side, w.arm)) { this.blow(r, w); w.hit = true; break; }
    if (w.t > .42) { p.sw = null; p.cd = w.hit ? .16 : .34; }
  }
  blow(r, w) {
    const sim = this.sim, p = sim.p, A = ARMS[w.arm], hard = 1 + (p.tb ? .25 : 0); r.hp -= A.hit * sim.bike.arm * hard; r.vl += w.side * (4.5 + A.hit * .09) * Math.sqrt(sim.bike.mass / MASS[r.bike]); r.fight = Math.max(r.fight, 2.5); r.anger = 0; r.dizzy = .55; let stole = null;
    if (r.arm && (r.wind > 0 || r.hp <= 0)) { stole = r.arm; p.arm = r.arm; p.uses = ARMS[r.arm].uses; r.arm = null; } else if (p.arm && --p.uses <= 0) { p.arm = null; sim.say('broke'); }
    r.wind = 0; r.sw = null; sim.p.turbo = Math.min(100, p.turbo + 5 * sim.bike.charge); sim.score += 80; sim.say('hit', { side: w.side, arm: w.arm, name: r.name, stole, l: r.l, s: r.s }); if (r.hp <= 0) this.drop(r, 'ko');
  }
  drop(r, how) { if (r.state !== 'ride') return; r.state = 'fall'; r.down = 0; r.wind = 0; r.sw = null; r.fallS = Math.sign(r.vl) || 1; const p = this.sim.p, mine = how === 'ko' || r.dizzy > -1.2; if (mine) { this.kos++; this.money += KO; p.turbo = Math.min(100, p.turbo + 16); this.sim.gain(20, 500, 'ko', { name: r.name }); } this.sim.say('down', { id: r.id, mine, s: r.s, l: r.l, how }); }
  hurt(n, why, side) { const p = this.sim.p; if (p.safe > 0 || this.sim.state !== 'ride') return false; p.hp -= n; p.hurtT = 0; this.sim.combo = 0; if (p.hp <= 0) { p.hp = 0; p.glass = 0; this.sim.fall(why === 'punch' ? 'fight' : why); } return true; }
  rivals(dt) {
    const sim = this.sim, p = sim.p, lv = sim.lv, H = sim.level;
    for (const r of this.list) {
      if (r.state === 'fall') { r.down += dt; r.v = Math.max(0, r.v - (r.v * .75 + 9) * dt); r.s += r.v * dt; r.l = clamp(r.l + r.vl * dt, -13, 13); r.vl *= 1 - dt; if (r.down > [3.4, 2.5, 2.4][H]) { Object.assign(r, { state: 'ride', hp: r.max * .85, v: [24, 34, 34][H], vl: 0, l: LANES[1 + (r.i % 2)], to: LANES[1], safe: 2.5, anger: 8 + sim.rnd() * 8, fight: 0, dizzy: -9 }); } continue; }
      if (r.wait > 0) { r.wait -= dt; continue; }
      r.safe = Math.max(0, (r.safe || 0) - dt); r.dizzy = (r.dizzy || 0) - dt; const ds = p.s - r.s, act = actAt(r.s), near = Math.abs(ds) < 16 && sim.state === 'ride' && !r.time;
      // the pace: close to the player's own, and it bends a little so that the race stays a race
      r.boostT -= dt; if (r.boostT < 0 && !r.time) { r.boost = 1.6; r.boostT = 9 + sim.rnd() * 9; } r.boost -= dt;
      let want = lv.top[act] * r.k * ([.99, 1.01, 1.03][H] + this.stage * .012) + clamp(ds * .045, [-7, -8, -3][H], [7, 13, 13][H]) + (r.boost > 0 ? 6 : 0); if (r.time) want = 30; if (r.dizzy > 0) want -= 9;
      // temper: now and then one comes for you
      r.anger -= dt; if (near && r.anger < 0 && r.fight <= 0 && this.time > 6 && !sim.blocks.some(b => b.s > p.s - 10 && b.s - p.s < 260) && this.list.filter(o => o.fight > 0).length < [1, 1, 2][H]) r.fight = 4.5 + r.bad * 3; let lure = null;
      if (r.fight > 0) { r.fight -= dt; if (!near || p.l < .6 || r.fight <= 0) { r.fight = 0; r.wind = 0; r.anger = ([13, 11, 5][H] + sim.rnd() * 6) / (.5 + r.bad); } else { const side = r.l >= p.l ? 1 : -1; lure = p.l + side * 1.6; if (lure > 12.6 || lure < 1.2) lure = p.l - side * 1.6; want = p.v + clamp(ds * 1.1, -14, 13); } }
      // the way through the traffic
      r.think -= dt; if (r.think < 0) { r.think = .13 + sim.rnd() * .1; const b = sim.blocks.find(b => b.s > r.s - 3 && b.s - r.s < 240); let best = -1e9; r.slow = 0; for (let i = -1; i < 15; i++) { const l = i < 0 ? (lure ?? r.to) : 1.6 + i * .78; if (l < 1.2 || l > 12.7) continue; let c = -Math.abs(l - r.l) * .5 - (lure !== null ? Math.abs(l - lure) * 5 : Math.abs(l - (4 + r.i * 1.5)) * .12), s = 0; if (b) c -= Math.abs(l - b.mid) * 8; for (const q of RAMPS) if (q.s > r.s - 14 && q.s - r.s < 200 && Math.abs(l - q.l) < 2.3) c -= 70; for (const o of sim.cars) { if (o.d < 0) continue; const rel = r.v - o.v, g = o.s - r.s - o.L / 2 - 1; if (g < -o.L - 1.5) continue; const t = Math.max(0, g) / Math.max(3, rel), w = o.W / 2 + .7; if (t < 2.6 && Math.abs(o.l - l) < w) { c -= 24 * (2.7 - t); if (t < .8) s = Math.max(4, o.v - 1); } else if (t < .5 && Math.abs(o.l - r.l) > w - .3 && (o.l - r.l) * (l - r.l) > 0 && Math.abs(l - r.l) > Math.abs(o.l - r.l) - w) c -= 40; } for (const o of this.list) if (o !== r && o.state === 'ride' && Math.abs(o.s - r.s) < 7 && Math.abs(o.l - l) < 1.3) c -= 9; if (lure === null && Math.abs(ds) < 6 && Math.abs(p.l - l) < 1.5) c -= 7; if (c > best) { best = c; r.to = l; r.slow = s; } } r.block = b; }
      if (r.slow) want = Math.min(want, r.slow); const a = clamp((want - r.v) * 1.8, -19, 12.5 * (1 - (r.v / 95))); r.v = Math.max(0, r.v + a * dt); r.acc = a;
      const old = r.vl; r.vl += (clamp((r.to - r.l) * 2.4, -9, 9) * clamp(r.v / 14, 0, 1) - r.vl) * (1 - Math.exp(-dt * (r.dizzy > 0 ? 1.6 : 5))); r.l += r.vl * dt; r.s += r.v * dt; const side = (r.vl - old) / dt; r.lean += (clamp(Math.atan(side / 9.81 * .62) * .8 + r.vl * .045, -.9, .9) - r.lean) * (1 - Math.exp(-dt * 9));
      const under = r.block && r.block.s - r.s < r.v * .42 && r.s < r.block.s + 4; r.slide += ((under ? 1 : 0) - r.slide) * (1 - Math.exp(-dt * 11));
      if (r.l > 13.1) { r.l = 13.1; if (r.vl > 6.5 && r.dizzy > -1) { this.drop(r, 'wall'); continue; } r.vl = -1.5; } if (r.l < .8 && !isOpen(r.s)) { r.l = .8; if (r.vl < -6.5 && r.dizzy > -1) { this.drop(r, 'wall'); continue; } r.vl = 1.5; }
      if (!r.safe) for (const c of sim.cars) { if (Math.abs(c.s - r.s) > c.L / 2 + .9 || Math.abs(c.l - r.l) > c.W / 2 + .34) continue; const rel = r.v - c.v * c.d; if (r.dizzy > -1 || rel > 26) { this.drop(r, 'car'); } else { const o = Math.sign(r.l - c.l) || 1; r.l = c.l + o * (c.W / 2 + .36); r.vl = o * 2.5; if (rel > 0) r.v = Math.max(c.v - 1, r.v * .85); } break; }
      if (r.state !== 'ride') continue;
      // their blows: an arm goes up first, long enough to hit back, brake or leave
      const arm = r.arm || 'punho'; if (r.sw) { r.sw.t += dt; if (!r.sw.hit && r.sw.t > .14) { r.sw.hit = true; if (this.reach(r, p, r.sw.side, arm)) { const m = [7, 11, 16][H] * (r.arm ? 1.5 : 1); if (this.hurt(m, 'punch')) { p.vl += r.sw.side * 5.5 * Math.sqrt(MASS[r.bike] / sim.bike.mass); sim.say('struck', { side: -r.sw.side, name: r.name, arm }); } } else sim.say('miss', { side: r.sw.side }); } if (r.sw.t > .45) { r.sw = null; r.hitT = [1.5, 1.35, .7][H]; } }
      else if (r.wind > 0) { r.wind += dt; if (!r.fight) r.wind = 0; else if (r.wind > [.95, .72, .5][H]) { r.wind = 0; r.sw = { t: 0, side: r.ws, hit: false }; } }
      else { r.hitT = (r.hitT || 0) - dt; if (r.fight > 0 && r.hitT < 0 && r.dizzy < 0 && Math.abs(ds) < 2 && Math.abs(p.l - r.l) < ARMS[arm].reach) { r.wind = .001; r.ws = Math.sign(p.l - r.l) || 1; sim.say('wind', { side: -r.ws, name: r.name }); } }
      // shoulder to shoulder
      if (sim.state === 'ride' && Math.abs(p.s - r.s) < 1.9 && Math.abs(p.l - r.l) < .74 && p.safe <= 0 && !r.safe) { const o = Math.sign(p.l - r.l) || 1, k = sim.bike.mass / (sim.bike.mass + MASS[r.bike]), push = 2.2 + Math.abs(p.vl - r.vl) * .8; r.vl -= o * push * k * 1.6; p.vl += o * push * (1 - k) * 1.6; r.l = p.l - o * .75; if (Math.abs(ds) > 1.2) { if (ds < 0) p.v = Math.min(p.v, r.v + 1); else r.v = Math.min(r.v, p.v + 1); } if ((this.bumpT || 0) < sim.t) { this.bumpT = sim.t + .45; if (push > 5 && p.vl * o < 0) r.dizzy = .5; sim.say('bump', { side: -o, k: push }); } }
      if (r.s >= this.to && !r.time) { r.time = this.time; }
    }
    for (const a of this.list) for (const b of this.list) if (a.i < b.i && a.state === 'ride' && b.state === 'ride' && Math.abs(a.s - b.s) < 2 && Math.abs(a.l - b.l) < .8) { const o = Math.sign(a.l - b.l) || 1; a.vl += o * 14 * dt; b.vl -= o * 14 * dt; a.l += o * dt * 1.5; b.l -= o * dt * 1.5; }
  }
  draft() { const p = this.sim.p; let k = 0; for (const r of this.list) { const d = r.s - p.s; if (r.state === 'ride' && d > 1.5 && d < 20 && Math.abs(r.l - p.l) < 1.1) k = Math.max(k, .75 * (1 - d / 22)); } return k; }
  // the order at the line; those still riding are placed by where they are
  result() { const all = [...this.list.map(r => ({ name: r.name, id: r.id, t: r.time || this.time + (this.to - r.s) / Math.max(30, r.v || 0) + (r.state === 'fall' ? 3 : 0) })), { name: 'Íris', me: true, t: this.mine ?? this.time }]; return all.sort((a, b) => a.t - b.t); }
}
