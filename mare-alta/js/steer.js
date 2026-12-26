// Steering by clicks: one click moves one lane; holding keeps going to the last lane that is open. Never steers into a wall.
import { LANES, RAMPS, isOpen } from './track.js';
const ALL = [...LANES.map(l => -l).reverse(), ...LANES], HOLD = .24;
export class Clicks {
  constructor() { this.reset(); }
  reset() { this.dir = 0; this.goal = null; this.t = 0; }
  // the middle barrier must stay open for as long as the crossing takes
  open(p) { for (let s = 0; s <= 1.5; s += .15) if (!isOpen(p.s + p.v * s)) return false; return true; }
  next(from, dir, p) { const l = ALL.filter(l => (l - from) * dir > .9).sort((a, b) => (a - b) * dir)[0]; return l === undefined || (Math.sign(l) !== Math.sign(p.l) && !this.open(p)) ? null : l; }
  can(dir, p) { return this.next(this.goal ?? p.l, dir, p) !== null; }
  press(dir, p) { this.dir = dir; this.t = 0; const g = this.goal !== null && (this.goal - p.l) * dir > -.3 ? this.goal : p.l, n = this.next(g, dir, p); if (n !== null) this.goal = n; else if (this.goal === null) this.goal = this.near(p.l); }
  near(l) { return ALL.reduce((a, b) => Math.abs(b - l) < Math.abs(a - l) ? b : a); }
  // which arrow to light: the way out when something ahead closes this lane (0: stay)
  advise(sim) {
    const p = sim.p, at = this.goal ?? this.near(p.l), b = sim.blocks.find(b => !b.passed && b.s > p.s && b.s - p.s < 330); if (sim.state !== 'ride' || p.air || RAMPS.some(r => r.s > p.s - 11 && r.s - p.s < 170 && Math.abs(r.l - at) < 1)) return 0;
    const free = l => { let t = 9; if (sim.boss) { for (const i of sim.boss.marks) if (Math.abs(LANES[i] - l) < 1.9) t = 1.2; for (const m of sim.boss.mines) if (!m.done && Math.abs(m.l - l) < 1.9) t = Math.min(t, Math.max(.1, (m.s - p.s) / 25)); } for (const c of sim.cars) { if (Math.abs(c.l - l) > c.W / 2 + .75) continue; const rel = p.v - c.v * c.d, g = c.s - p.s - c.L / 2 - 1; if (g < -c.L - 2) { if (c.d > 0 && rel < 0 && g > -c.L - 9) t = Math.min(t, .6); continue; } t = Math.min(t, Math.max(0, g) / Math.max(2, rel)); } for (const w of sim.waves) { const k = (w.s - p.s) / p.v; if (k > -.3 && k < 2.2 && sim.constructor.swell({ ...w, t: w.t + Math.max(0, k) }, l) > .5) t = Math.min(t, Math.max(.2, k)); } return t; };
    if (b) return Math.abs(at - 6.7) < 1 ? 0 : (d => { const n = this.next(at, d, p); return n !== null && free(n) > 1 ? d : 0; })(Math.sign(6.7 - at));
    const here = free(at); if (here > 2.8) return 0; let best = here + .5, dir = 0; for (const d of [-1, 1]) { const n = this.next(at, d, p); if (n === null) continue; let t = free(n); if (t < 1) continue; if (n < 0 && at > 0) t -= 1.5; if (t > best) { best = t; dir = d; } } return dir;
  }
  release() { this.dir = 0; }
  x(p, dt) {
    if (this.dir) { this.t += dt; if (this.t > HOLD && (this.goal - p.l) * this.dir < 2.2) { const n = this.next(this.goal, this.dir, p); if (n !== null) this.goal = n; } }
    if (this.goal === null) return 0; const d = this.goal - p.l; if (!this.dir && Math.abs(d) < .12 && Math.abs(p.vl) < .5) { this.goal = null; return 0; }
    return Math.max(-1, Math.min(1, d * .85 - p.vl * .1));
  }
}
