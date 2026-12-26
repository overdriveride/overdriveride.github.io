"use strict";
// The fight in real recordings (models/sounds.js) in place of the sounds made in code: blows, cloth, blades,
// voices, falls and steps. The drums, the strings, the music and the air of each arena stay as they were.
(function () {
  const { R } = MR, { FightSounds } = MR.fightsound, { WALL, HEALTH, ROUND_STEPS } = MR.fight, P = FightSounds.prototype;
  const Q = new URLSearchParams(typeof location === "undefined" ? "" : location.search);
  if (!MR.recordings || Q.has("plain") || Q.has("synth")) return;                // (?synth: as it was before)
  const { boom, mix } = MR.sound;

  const open = (s) => {                                      // mu-law bytes to samples
    const b = atob(s), x = new Float32Array(b.length);
    for (let i = 0; i < x.length; i++) { const v = (b.charCodeAt(i) - 128) / 127; x[i] = Math.sign(v) * (Math.pow(256, Math.abs(v)) - 1) / 255; }
    return x;
  };
  const prepare = P.prepare;
  P.prepare = function () {
    if (this.samples) return;
    prepare.call(this);
    for (const [k, g] of Object.entries(MR.recordings)) g.takes.forEach((t, i) => { this.samples["r:" + k + i] = [open(t), g.loud, g.rank]; });
    this.samples["r:thump0"] = [mix([boom(0.26, 92, 44, 0.075), 1]), 0.6, 6];     // (the weight under a heavy blow)
    this.takes = {}; this.said = {};
  };
  // One take of a recording: never the same one twice running.
  P.real = function (k, { side = 0, rate = 1, level = 1, spread = 0.06, every = 0.05 } = {}) {
    if (!this.on || !this.ctx || !this.buffers) return false;
    const now = this.ctx.currentTime, n = k === "thump" ? 1 : MR.recordings[k].takes.length;
    if (now - (this.said[k] ?? -9) < every) return false;
    let i = Math.floor(this.rng.random() * n);
    if (n > 1 && i === this.takes[k]) i = (i + 1) % n;
    if (!this.play("r:" + k + i, { side, rate: rate * this.rng.uniform(1 - spread, 1 + spread), level })) return false;
    this.takes[k] = i; this.said[k] = now;
    return true;
  };

  // What the engine says it heard, and what that is in recordings: [take, level, rate]
  const HEARD = {
    swish_punch: [["swish", 0.75, 1.1]], swish_kick: [["swish", 1, 0.8], ["cloth", 1, 1]],
    hit: [["punch", 0.95, 1], ["body", 0.45, 0.95]], power: [["heavy", 1, 1], ["thump", 0.9, 1]], uppercut: [["heavy", 1, 1.08], ["thump", 0.9, 1.1]],
    finisher: [["heavy", 1.1, 0.86], ["body", 0.9, 0.8], ["thump", 1.25, 0.85]], ko: [["heavy", 1.1, 0.8], ["thump", 1.3, 0.75]],
    block: [["guard", 1, 1]], thud: [["fall", 0.9, 1], ["cloth", 1.4, 0.9]], splat: [["fall", 1.1, 0.85], ["body", 0.8, 0.8], ["thump", 0.9, 0.9]],
    jump: [["cloth", 1.6, 1.15]], land: [["fall", 0.35, 1.3], ["cloth", 1.2, 1]], gong: [["gong", 1, 0.9]], thunder: [["thunder", 1, 0.9]],
  };
  const STILL = { ko: 0.4, finisher: 0.35 };                 // (these keep some of what they had besides)
  const hear = P.hear;
  P.hear = function (noises, how = {}) {
    if (this.on && this.ctx && this.buffers) {
      const rate = 1 - 0.38 * (how.slow || 0), men = how.fight ? how.fight.fighters : [];
      const steel = men.filter((f) => f.weapon === "katana" || f.weapon === "tanto").length, staff = men.some((f) => f.weapon === "staff" || f.weapon === "stick");
      const rest = [];
      for (const [name, u] of noises) {
        const side = u / WALL;
        if (name === "clash") { this.real(staff || !steel ? "pole" : "clash", { side, rate }); continue; }
        if (!(name in HEARD)) { rest.push([name, u]); continue; }
        if (name in STILL) this.play("f:" + name, { side, rate, level: STILL[name] });
        const armed = name === "hit" || name === "power" || name === "block" ? men.find((f) => f.cur.hit === "weapon") : null;
        if (armed) this.real(armed.weapon === "staff" || armed.weapon === "stick" ? "pole" : name === "block" ? "clash" : "blade", { side, rate, level: name === "block" ? 0.8 : 1 });
        for (const [k, level, r] of HEARD[name]) this.real(k, { side, rate: rate * r, level });
      }
      noises = rest;
    }
    hear.call(this, noises, how);
  };

  // Everybody's voice: whose, how high.
  const VOICE = { "Taekwondo": ["w", 1.04], "Kung Fu": ["a", 1.06], "Karate": ["b", 1], "Muay Thai": ["c", 1.05], "Capoeira": ["a", 0.98], "Boxing": ["c", 0.9],
    "Drunken Fist": ["b", 0.92], "Samurai": ["b", 0.86], "Shaolin Staff": ["a", 0.92], "Ninjutsu": ["c", 1.1],
    "Wing Chun": ["w", 1.1], "Sumo": ["b", 0.74], "Mixed Martial Arts": ["w", 0.96], "Lucha Libre": ["c", 0.84], "Krav Maga": ["a", 0.86], "Eskrima": ["w", 1.0] };
  const FLOOR = { stone: "s_stone", wood: "s_wood", grass: "s_grass", snow: "s_snow", wet: "s_wet" };

  P.watch = function (fight, rate) {
    const rng = this.rng, now = this.ctx.currentTime, floor = FLOOR[(this.here || {}).step] || "s_stone";
    if (this.round !== fight.fighters) {                      // a new round
      this.round = fight.fighters; this.ended = false; this.last_tick = null; this.next_beat = 0;
      if (!fight.training) { this.cue("roll"); this.cue("zither", { later: 1.15 }); }
      for (const f of fight.fighters) if (f.weapon === "katana" || f.weapon === "tanto") this.real("draw", { side: f.x / WALL, level: 0.7 });
    }
    fight.fighters.forEach((f, i) => {
      const [who, high] = VOICE[f.style.name] || ["a", 1], other = fight.fighters[1 - i];
      // (two with one voice are told apart by its height)
      const same = other && (VOICE[other.style.name] || ["a"])[0] === who, tone = rate * high * (same ? (i ? 0.92 : 1.05) : 1), side = f.x / WALL, m = f.plan[0];
      const say = (what, level = 1) => { if (this.real(who + "_" + what, { side, rate: tone, level, spread: 0.035, every: 0.25 })) was.spoke = now; };
      let was = this.men.get(f);
      if (!was) this.men.set(f, was = { move: m, cur: f.cur, hp: f.hp, x: f.x, spoke: 0, count: 0, trod: f.trod || 0 });
      if (m && m !== was.move) {
        const big = m.power || m.finisher || m.named || m.wall_attack;
        if (m.hit) {
          if (f.weapon && m.hit === "weapon") this.real(f.weapon === "staff" ? "swish" : "blade", { side, rate: rate * (f.weapon === "staff" ? 0.62 : f.weapon === "tanto" ? 1.15 : 0.95), level: f.weapon === "staff" ? 1.3 : 0.7 });
          else if (big) this.real("cloth", { side, rate, level: 1.5 });
          if (now - was.spoke > (big ? 0.6 : 0.8) && rng.random() < (m.finisher ? 1 : big ? 0.85 : 0.4)) say(big ? "kia" : "hai", big ? 1 : 0.75);
        } else if (m.flip || m.arc > 0.2) this.real("cloth", { side, rate, level: 1.6 });
      }
      // their feet: as they are seen to come down (fightmotion.js)
      if (f.trod == null ? f.cur !== was.cur && f.cur.at === "ground" && Math.abs(f.x - was.x) > 0.06 : f.trod !== was.trod) {
        const hard = Math.min(1.5, 0.45 + (f.trod_far || 0.2) * 2.2);
        was.trod = f.trod; was.x = f.x;
        this.real(floor, { side, rate: rate * (2 - Math.min(1.3, f.weight)), level: hard, spread: 0.1, every: 0.07 });
      }
      const lost = was.hp - f.hp;
      if (f.hp <= 0 && was.hp > 0) say("cry", 1.1);
      else if (lost > 2 && now - was.spoke > 0.4 && rng.random() < (lost > 11 ? 0.95 : 0.55)) say("ow", lost > 11 ? 1.1 : 0.8);
      const count = (fight.combo.get(f) || [0])[0];
      if (count > was.count && count >= 2) this.cue("count", { side, level: 0.6, rate: 2 ** ([0, 3, 5, 7, 10, 12, 15, 17, 19][Math.min(8, count - 2)] / 12) });
      was.move = m; was.cur = f.cur; was.hp = f.hp; was.count = count;
    });
    if (fight.over > 0 && !this.ended) {
      this.ended = true;
      if (fight.loser) this.cue("won", { later: 1.5 }); else this.cue("taiko");
    }
    if (fight.over > 0 || fight.training || fight.intro > 0) return;
    const left = Math.ceil((ROUND_STEPS - fight.steps) / 10);
    if (left <= 10 && left >= 0 && left !== this.last_tick) { this.last_tick = left; this.cue(left <= 3 ? "taiko" : "tick"); }
    const you = fight.player != null ? fight.fighters[fight.player] : null;
    if (you && you.hp > 0 && you.hp < HEALTH * 0.3 && now > this.next_beat) { this.next_beat = now + 0.62 + you.hp / HEALTH; this.cue("heart"); }
  };
})();
