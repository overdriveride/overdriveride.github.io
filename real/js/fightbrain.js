"use strict";
// The computer's fighter, when it fights a player. By itself the engine (fight.js) picks its next move by chance and
// only when the last one is over. Here it watches: it sees a blow coming (a human moment late), guards it or gets out of
// the way, strikes back at a miss, throws whoever hides behind a guard, learns the blow that comes again and again,
// and follows up what lands. How well it does all that is the level.
(function () {
  const F = MR.fight, { SmoothFight } = MR.fight3d, { M, flow, _clamp, DUCK } = F;
  const LEVELS = ["EASY", "NORMAL", "HARD", "DEADLY"];
  // (one column for each level)
  const TABLE = {
    see:    [0.22, 0.48, 0.68, 0.86],       // how many of the blows it sees it does something about
    late:   [5.5, 4.0, 3.0, 2.2],           // how long it takes to see one (steps of 1/16 s)
    punish: [0.12, 0.45, 0.75, 0.95],       // striking back at a miss, or after a guard
    read:   [0.15, 0.50, 0.80, 0.97],       // knowing what to do about a guard, a crouch, a leap
    press:  [0.15, 0.50, 0.75, 0.92],       // attacking, where it would have waited
    chain:  [0.10, 0.40, 0.60, 0.72],       // another blow after one that lands
    learn:  [0.02, 0.09, 0.13, 0.17],       // more guard for each time the same blow comes again
    hits:   [0.80, 1.00, 1.06, 1.14],       // how hard it hits
  };
  const of = (name, g) => { const t = TABLE[name], x = Math.max(0, Math.min(3, g)), i = Math.min(2, Math.floor(x)); return t[i] + (t[i + 1] - t[i]) * (x - i); };
  const on_floor = (m) => m.at === "ground" && m.arc <= 0.05 && !m.flip;

  class Brain {
    constructor(fight, me) { this.fight = fight; this.me = me; this.seen = null; this.due = null; this.last = []; this.chained = 0; this.missed = null; }
    get grade() { return (this.fight.grade ?? 1) + (this.fight.grade_more || 0); }
    chance(name, more = 0) { return this.me.rng.random() < of(name, this.grade) + more; }
    // Can it do something else now? (Not in its own blow, nor hit, nor in the air.)
    free() {
      const f = this.me, m = f.plan[0] || f.cur;
      return on_floor(m) && on_floor(f.cur) && !f.rush && !f.plan.some((q) => q.hit || q.grab) && ["ready", null, undefined, "taunt", ""].includes(f.doing) && m.pose !== F.HIT_HEAD && m.pose !== F.HIT_BODY && m.pose !== F.HIT_LEGS && !this.hurt();
    }
    hurt() { const c = this.me.cur.pose; return c === F.HIT_HEAD || c === F.HIT_BODY || c === F.HIT_LEGS; }
    go(moves) { if (moves && moves.length) this.me.interrupt(flow(moves)); }

    // A quick blow (or, with power, a hard one) from where it stands.
    blow(other, power = false) {
      const f = this.me, d = other.x > f.x ? 1 : -1; let x = _clamp(f.x), dist = Math.abs(other.x - x), out;
      const all = f.strikes({ power, ground: true }), short = all.filter((q) => q.filter((s) => s.hit).length <= (power ? 2 : 4));
      if (!all.length) return null;
      [out, x, dist] = f.close_in(x, d, dist);
      return out.concat(f.from_art(f.rng.choice(short.length ? short : all), x, d, dist, { other, quick: !power }));
    }
    guard(x, d, low, steps) {
      const f = this.me, [b1, b2] = f.style.block;
      if (low) return f.move_duckblock(x, d, 0, null);
      return [M(b1, { x, face: d, steps: 1, tag: "block" }), M(b2, { x, face: d, steps, tag: "block" }), f.g(x, d, { steps: 1 })];
    }

    // Every moment of the fight.
    think(you, dt) {
      const f = this.me, fight = this.fight, now = fight.steps;
      if (fight.over || fight.intro > 0) { this.due = null; return; }
      const dx = Math.abs(you.x - f.x), hit = you.plan.slice(0, 6).find((m) => m.hit || m.grab);
      // a blow begins
      if (hit && hit !== this.seen) {
        const next = this.seen && you.plan.includes(this.seen);
        this.seen = hit;
        if (!next) {
          const name = (hit.move || "") + (hit.hit || "grab"), again = this.last.slice(-5).filter((n) => n === name).length;
          this.last.push(name); if (this.last.length > 8) this.last.shift();
          let time = -you.s; for (const m of you.plan) { time += m.steps; if (m === hit) break; }
          const comes = Math.abs(hit.x - f.x) < f.style.reach + 0.22 || !on_floor(hit);
          if (comes && this.chance("see", Math.min(0.36, again * of("learn", this.grade)) - (you.rushing ? 0.3 : 0))) {
            const late = of("late", this.grade) * f.rng.uniform(0.7, 1.15);
            this.due = { at: now + Math.max(0, again >= 3 ? Math.min(late, time - 1.2) : late), hit, end: now + time };
          }
        }
      }
      if (this.due && now >= this.due.at) {
        const { hit: h, end } = this.due;
        if (now > end + 0.5 || !you.plan.includes(h)) this.due = null;
        else if (this.free()) { this.due = null; this.answer(you, h, end - now); return; }
      }
      // it went by, or was stopped: the other one is open
      if (this.seen && !you.plan.includes(this.seen) && this.missed !== this.seen) {
        this.missed = this.seen;
        const open = you.plan.length && !you.plan.some((m) => m.hit) && you.doing !== "down" && f.combo_in !== true;
        if (open && dx < f.style.reach + 0.3 && !this.hurt() && f.doing !== "down" && f.doing !== "attack" && on_floor(f.plan[0] || f.cur) && this.chance("punish")) {
          if (f.focus >= 1 && this.chance("read")) { f.begin_rush(); this.go(f.rush_step(you)); } else this.go(this.blow(you, this.me.rng.random() < 0.3));
        }
      }
    }
    // What to do about a blow that is on its way.
    answer(you, hit, time) {
      const f = this.me, x = _clamp(f.x), d = you.x > f.x ? 1 : -1, dist = Math.abs(you.x - x), r = f.rng.random(), low = !!hit.trip || (hit.pose.lean > 30 && hit.hit === "foot");
      if (hit.grab) { this.go(r < 0.6 ? f.move_retreat(x, d, dist, you) : this.blow(you)); return; }
      if (time > 3 && on_floor(hit) && r < 0.3 * of("read", this.grade)) { this.go(this.blow(you)); return; }      // (a long wind-up: it is there first)
      if (!on_floor(hit) && r < 0.4) { this.go(f.move_dodge(x, d, dist, you)); return; }
      if (r < 0.82 || low) this.go(this.guard(x, d, low, Math.max(2, time + 1.2)));
      else this.go(f.move_dodge(x, d, dist, you));
    }
    // What next, when it has nothing to do; null: whatever its art would do.
    choose(you) {
      const f = this.me, x = _clamp(f.x), d = you.x > f.x ? 1 : -1, dist = Math.abs(you.x - x), near = dist < f.style.reach + 0.16;
      this.chained = 0;
      if (f.rush > 0 || you.rushing) return null;
      if (you.doing === "down") {                                                   // (no hitting who is down: it takes its place, and is there when they are up)
        const rising = you.plan.slice(0, 3).some((m) => m.tag !== "down");
        if (rising && near && this.chance("press", -0.25)) return this.blow(you, true);
        return this.chance("press") && dist > 0.5 ? f.move_advance(x, d, dist, you) : dist < 0.36 ? f.move_retreat(x, d, dist, you) : [M(f.style.bounce, { x, face: d, steps: 2 }), f.g(x, d, { steps: 2 })];
      }
      if (this.chance("read")) {
        if (you.doing === "block" && dist < 0.55) return f.rng.random() < 0.75 ? f.move_throw(x, d, dist, you) : f.move_retreat(x, d, dist, you);
        if (you.doing === "duck" && near) return f.rng.random() < 0.5 ? f.move_uppercut(x, d, dist, you) : f.blow("low", "kick", false, you);
        if (f.focus >= 1 && dist < 0.62 && you.doing !== "block") { f.begin_rush(); return f.rush_step(you); }
        const m = you.plan[0] || you.cur;
        if (!on_floor(m) && dist < 0.6) return f.rng.random() < 0.5 ? this.guard(x, d, false, 3) : f.move_retreat(x, d, dist, you);
      }
      if (this.chance("press")) {
        if (near) { const r = f.rng.random(); return r < 0.14 ? f.move_throw(x, d, dist, you) : r < 0.24 ? f.move_variation(x, d, dist, you) : this.blow(you, r > 0.72); }
        if (f.rng.random() < 0.72) return f.move_advance(x, d, dist, you);
      }
      return null;
    }
    // One of its blows has landed: on with it, before the other has got over it.
    landed(you, blocked) {
      const f = this.me;
      if (f.rush || this.fight.over || f.cur.wall_attack || !on_floor(f.cur) || you.doing === "down" || f.plan.some((m) => m.hit)) return;
      if (this.chained >= (this.grade < 0.5 ? 1 : this.grade < 1.5 ? 2 : 3)) return;
      if (blocked) { if (this.chance("read", -0.45)) { this.chained++; const x = _clamp(f.x), d = you.x > x ? 1 : -1; f.plan = f.plan.slice(0, 1).concat(flow(f.move_throw(x, d, Math.abs(you.x - x), you))); } return; }
      if (!this.chance("chain")) return;
      this.chained++;
      const more = this.blow(you, this.chained > 1 && f.rng.random() < 0.4);
      if (more) f.plan = f.plan.slice(0, 1).concat(flow(more));
    }
  }

  // --- in the fight ---------------------------------------------------------------------------------------------
  const P = SmoothFight.prototype, step = P.step, land = P.land;
  P.brained = function () {
    const you = this.player != null && this.training == null ? this.fighters[this.player] : null, f = you && this.fighters[1 - this.player];
    if (!you) { for (const g of this.fighters) if (g.brain) { g.brain = null; g.edge = 1; } return null; }
    if (!f.brain) { f.brain = new Brain(this, f); }
    f.edge = of("hits", f.brain.grade);
    return [f.brain, you];
  };
  P.step = function (dt) {
    const b = this.brained();
    if (b) b[0].think(b[1], dt);
    return step.call(this, dt);
  };
  P.land = function (me, other, ...a) {
    const hp = other.hp, blocked = other.doing === "block", out = land.call(this, me, other, ...a);
    if (me.brain && (blocked || other.hp < hp)) me.brain.landed(other, blocked);
    return out;
  };
  const choose = F.Fighter.prototype.choose;
  F.Fighter.prototype.choose = function (other) {
    const m = this.brain && this.brain.choose(other);
    return m && m.length ? flow(m) : choose.call(this, other);
  };
  // (nobody stands and calls the other one in at the higher levels)
  const beckon = F.Fighter.prototype.move_beckon;
  F.Fighter.prototype.move_beckon = function (x, d, dist, other) {
    if (this.brain && this.brain.chance("press")) return this.move_advance(x, d, dist, other);
    return beckon.call(this, x, d, dist, other);
  };
  MR.fightbrain = { LEVELS, Brain, of };
})();
