// The Moreia-Mãe: the great hunter that waits near the end of each chapter. No drawing here.
// It overtakes, marks lanes in red, drops mines on them, then has to open its eye to cool: that is when the lens can blind it.
import { LANES } from './track.js';
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
export const MAE = { L: 12, W: 3.4, gap: 23 }, MINE = 1.25;   // MINE: how near is a hit, to the side
export class Boss {
  constructor(sim, hp) {
    const p = sim.p; this.sim = sim; this.max = [2, 3, 3][sim.level]; this.hp = hp || this.max; this.s = p.s - 80; this.l = p.l > 6.7 ? 3.4 : 10.2; this.v = p.v + 18; this.vl = 0; this.state = 'come'; this.t = 0; this.marks = []; this.mines = []; this.left = 0; this.eye = 0; this.warn = 0; this.salvo = 0; this.seen = 0; sim.say('boss');
  }
  go(state) { this.state = state; this.t = 0; if (state !== 'mark') this.marks = []; if (state === 'open') this.sim.say('eye'); }
  mark(more) { const { sim } = this, p = sim.p, near = LANES.reduce((a, l, i) => Math.abs(l - p.l) < Math.abs(LANES[a] - p.l) ? i : a, 0); if (this.chase) this.marks = [near]; else { let free = sim.rnd() * 3 | 0; if (free === near && sim.rnd() < .6) free = (free + 1) % 3; this.marks = [0, 1, 2].filter(i => i !== free); } this.state = 'mark'; this.t = more ? this.warnFor() * .35 : 0; sim.say('mark', { lanes: this.marks }); }
  warnFor() { return this.sim.lv.aim + .5; }
  blinded() {   // the lens' light in the open eye
    if (this.state !== 'open' || this.s - this.sim.p.s > 75) return false; this.hp--; this.vl = this.sim.rnd() < .5 ? 7 : -7; this.go('hurt'); if (this.hp <= 0) { this.go('dead'); this.vl = 0; this.sim.slain(); } else { this.sim.say('bossHit', { hp: this.hp }); this.sim.strew(this.s + 25, this.sim.rnd() * 3 | 0, 8); } return true;
  }
  step(dt) {
    const { sim } = this, p = sim.p; this.t += dt; this.seen += dt; const ds = this.s - p.s, st = this.state; let wl = this.l, wv = p.v + clamp((MAE.gap - ds) * 1.2, -14, 20); this.warn = 0;
    if (st === 'come') { wl = ds < 13 ? (p.l > 6.7 ? 3.4 : 10.2) : 6.7; wv = p.v + clamp((MAE.gap + 6 - ds) * .7, -6, 21); if (ds > MAE.gap - 2) this.go('lead'); }
    else if (st === 'lead') { wl = 6.7 + Math.sin(this.seen * 1.3) * 2.8; if (this.t > 1.25) { this.chase = this.hp < this.max && sim.rnd() < .55; this.left = this.chase ? 3 : 1; this.mark(); } }
    else if (st === 'mark') { const W = this.warnFor(); this.warn = Math.min(1, this.t / W); wl = 6.7; if (this.t > W) { this.salvo++; for (const i of this.marks) this.mines.push({ s: this.s - 6, l: LANES[i], v: p.v * .4, t: 0, n: this.salvo, spin: sim.rnd() * 6 }); sim.say('mines'); if (--this.left > 0) this.mark(true); else this.go('spent'); } }
    else if (st === 'spent') { wl = 6.7; if (this.t > .95) this.go('open'); }
    else if (st === 'open') { wl = 6.7 + Math.sin(this.seen * 1.1) * 1.5; if (this.t > [5, 4.1, 3.3][sim.level]) this.go(p.s > sim.lair[1] ? 'leave' : 'lead'); }
    else if (st === 'hurt') { wl = 6.7 + Math.sin(this.t * 7) * 3.4 * Math.exp(-this.t); if (this.t > 1.6) this.go('lead'); }
    else if (st === 'leave') { wl = 6.7; wv = p.v + 34; if (ds > 420) sim.boss = null; }
    this.eye += ((st === 'open' ? 1 : st === 'hurt' ? .25 : 0) - this.eye) * Math.min(1, dt * 7);
    if (st === 'dead') { this.v = Math.max(0, this.v - 15 * dt); if (this.t > .35) this.vl = Math.min(13, this.vl + 17 * dt); this.l += this.vl * dt; this.s += this.v * dt; if (this.t > 8) sim.boss = null; }
    else {
      if (p.s > sim.lair[1] && st !== 'leave' && st !== 'open' && !this.mines.length) { this.go('leave'); sim.say('bossGone'); }
      this.v += clamp(wv - this.v, -24 * dt, 26 * dt); if (ds < 15 && st !== 'come') this.v = Math.max(this.v, p.v + 5); this.vl += (clamp((wl - this.l) * 2.4, -7, 7) - this.vl) * Math.min(1, dt * 5); this.l = clamp(this.l + this.vl * dt, 2.6, 11.4); this.s += this.v * dt;
      if (Math.abs(ds) < MAE.L / 2 + 1 && Math.abs(this.l - p.l) < MAE.W / 2 + .4 && p.y < 3) { const o = Math.sign(p.l - this.l) || 1; p.l = this.l + o * (MAE.W / 2 + .4); p.vl = o * 3; }
      for (const c of sim.cars) if (c.d > 0 && Math.abs(c.s - this.s) < (c.L + MAE.L) / 2 + 9 && Math.abs(c.l - this.l) < 2.9 && this.s - c.s < 6) c.l += (Math.sign(c.l - this.l) || 1) * 9 * dt;   // it shoulders the others aside
    }
    for (const m of this.mines) {
      m.t += dt; m.v = Math.max(5, m.v - 9 * dt); m.s += m.v * dt; m.spin -= m.v * dt * 1.6; if (m.done) continue;
      if (Math.abs(m.s - p.s) < 1.7 && Math.abs(m.l - p.l) < MINE && p.y < 1.3 && sim.state === 'ride') { m.done = m.boom = true; this.burned = m.n; if (sim.hurt('mine')) { p.vl = (Math.sign(p.l - m.l) || 1) * 5; p.v *= .9; } sim.say('boom', { s: m.s, l: m.l }); }
      else if (m.s < p.s - 2) { m.done = true; if (this.burned !== m.n && this.paid !== m.n) { this.paid = m.n; if (sim.state === 'ride') sim.gain(this.chase ? 15 : 34, 200, 'dodge'); } }
    }
    this.mines = this.mines.filter(m => !m.boom && m.s > p.s - 40);
  }
}
