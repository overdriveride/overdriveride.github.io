// Contra o tempo: a countdown, gates of light that add seconds, and the ghost of the best ride. No drawing here.
import { TOTAL, ACTS, ROUTES, route } from './track.js';
export const GATE = 1000, FIRST = 34;                         // a gate every kilometre; seconds at the start
const KEEP = [1.0, .97, .985];                                 // share of the cruising time that a gate gives back, by level
export const BONUS = { near: .4, head: .8, under: 1.5, over: 2, flip: 1, air: .5, roof: .8, line: 1 }, COST = 2;
export const isGate = s => s > 0 && s % GATE === 0 && s < TOTAL - 700;
export const FINISH = () => TOTAL - 230;
export class Clock {
  constructor(from = 0) { this.left = FIRST; this.time = 0; this.next = (Math.floor(from / GATE) + 1) * GATE; this.log = []; this.beep = 5; this.won = 0; }
  add(n) { this.left += n; this.won += n; }
  step(sim, dt) {
    const p = sim.p; this.left -= dt; this.time += dt; while (this.log.length <= this.time * 4) this.log.push([p.s, p.l, p.y, p.lean, p.slide]);
    if (p.s >= this.next && isGate(this.next)) { const add = GATE / sim.lv.top[sim.act] * KEEP[sim.level]; this.left += add; this.beep = 5; sim.say('gate', { s: this.next, add, time: this.time }); this.next += GATE; }
    if (this.left < this.beep && this.beep > 0) { this.beep--; sim.say('tick'); } if (this.left > 5) this.beep = 5;
    if (this.left <= 0) { this.left = 0; sim.state = 'over'; sim.say('over'); return true; } return false;
  }
}
// the time for each medal: gold, silver, bronze
export function medals(lv) { let t = 0; for (const [i, a] of ACTS.entries()) t += (Math.min(a.to, FINISH()) - a.from) / lv.top[i]; const k = (ROUTES[route].sea ? 1.045 : 1) * (lv.reflex ? 1 : 1.06); return MEDAL.map(m => t * m * k); }
export const MEDAL = [.93, .99, 1.07], NAMES = ['Ouro', 'Prata', 'Bronze'], PRIZES = [600, 300, 150];
export const medalOf = (time, lv) => { const i = medals(lv).findIndex(m => time <= m); return i < 0 ? 3 : i; };
// a ride kept as a short text: whole numbers, each as the step from the one before
const Q = [10, 20, 20, 50, 10];
export const pack = log => { const was = [0, 0, 0, 0, 0]; return log.map(r => r.map((v, i) => { const n = Math.round(v * Q[i]), d = n - was[i]; was[i] = n; return d; }).join()).join(';'); };
export const unpack = text => { const was = [0, 0, 0, 0, 0]; return text.split(';').map(r => r.split(',').map((v, i) => (was[i] += +v) / Q[i])); };
export class Ghost {
  constructor(o) { this.time = o.time; this.bike = o.bike; this.log = typeof o.log === 'string' ? unpack(o.log) : o.log; }
  at(t) { const i = Math.floor(t * 4), a = this.log[i], b = this.log[i + 1]; if (!a || !b) return null; const k = t * 4 - i; return a.map((v, j) => v + (b[j] - v) * k); }
  when(s) { const i = this.log.findIndex(r => r[0] >= s); if (i < 1) return i ? this.time : 0; const a = this.log[i - 1][0], b = this.log[i][0]; return (i - 1 + (s - a) / Math.max(.01, b - a)) / 4; }
}
