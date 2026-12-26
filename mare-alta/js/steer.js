// Steering by clicks: one click moves one lane; holding keeps going to the last lane that is open. Never steers into a wall.
import { LANES, isOpen } from './track.js';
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
  release() { this.dir = 0; }
  x(p, dt) {
    if (this.dir) { this.t += dt; if (this.t > HOLD && (this.goal - p.l) * this.dir < 2.2) { const n = this.next(this.goal, this.dir, p); if (n !== null) this.goal = n; } }
    if (this.goal === null) return 0; const d = this.goal - p.l; if (!this.dir && Math.abs(d) < .12 && Math.abs(p.vl) < .5) { this.goal = null; return 0; }
    return Math.max(-1, Math.min(1, d * .85 - p.vl * .1));
  }
}
