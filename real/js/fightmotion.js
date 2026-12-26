"use strict";
// How the fighters move. The engine (fight.js) knows a move as a few flat poses with straight lines between
// them, and that still decides what hits what. What is seen is made here, from it:
//   real movements (models/motion.js) for blows, blocks, blows taken, falls and bows, timed so that the
//     fist or the foot arrives in the very moment the engine counts it, and led to the place it lands on;
//   feet that stand where they stand until they take a step;
//   and from one movement into the next without a jerk.
// Somersaults, wall runs and what else happens in the air stay the engine's own.
(function () {
  const { Pose, K, mix, mix3, clamp01 } = MR.fightbody, F_ = MR.fight, { GROUND, body, place, FALLEN, COIL } = F_;
  const { add, sub, scale, norm, crossv } = MR.chase3d;
  const Q = new URLSearchParams(typeof location === "undefined" ? "" : location.search);
  if (!MR.motion || Q.has("plain") || Q.has("stiff")) return;                    // (?stiff: as it was before)
  const N = 54, CLIPS = MR.motion.clips, FPS = MR.motion.fps;
  const DATA = (() => { const s = atob(MR.motion.data), b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); return new Int16Array(b.buffer); })();
  const STEP = 1 / (20 * 0.85 * 0.93);                                            // seconds in a step of the engine
  const len = (a) => Math.hypot(a[0], a[1], a[2]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const smooth = (t) => { t = clamp01(t); return t * t * (3 - 2 * t); };
  const square = (v, y) => { const q = sub(v, scale(y, dot(v, y))), l = len(q); return l > 1e-4 ? scale(q, 1 / l) : null; };

  // Where in a frame each direction begins (all of them unit vectors), and the lengths besides.
  const DIRS = [3, 6, 9, 12, 15, 18, 21, 24, 27, 30, 33, 39, 42, 48, 51];
  const HIP = 0, SPINE = 3, HIPS = 12, SHOULDERS = 15, HEAD_UP = 18, HEAD_ON = 21, ARM = { fa: 24, ba: 30 }, LEG = { fl: 36, bl: 45 };
  const LEAPS = [3, 9, 24, 27, 30, 33, 36, 45];
  const v3 = (V, i) => [V[i], V[i + 1], V[i + 2]], put = (V, i, a) => { V[i] = a[0]; V[i + 1] = a[1]; V[i + 2] = a[2]; };
  const tidy = (V) => { for (const i of DIRS) { const l = Math.hypot(V[i], V[i + 1], V[i + 2]) || 1; V[i] /= l; V[i + 1] /= l; V[i + 2] /= l; } return V; };
  function sample(name, frame, out) {
    const c = CLIPS[name], x = Math.max(0, Math.min(c.n - 1, frame)), i = Math.floor(x), t = x - i, a = (c.at + i) * N, b = (c.at + Math.min(c.n - 1, i + 1)) * N;
    for (let k = 0; k < N; k++) out[k] = (DATA[a + k] * (1 - t) + DATA[b + k] * t) / 10000;
    return tidy(out);
  }
  // A loop that goes there and back: no seam.
  const sway = (name, t, speed = 1) => { const n = CLIPS[name].n - 1, x = (t * FPS * speed) % (2 * n); return x < n ? x : 2 * n - x; };

  // How each art stands when it only stands: which movement, how much of it the arms take, how much the body and legs.
  const BASE = {
    "Boxing": { clip: "guard", arms: 1, body: 1, hop: 0.022 }, "Muay Thai": { clip: "guard", arms: 0.5, body: 0.85, hop: 0.014 },
    "Taekwondo": { clip: "guard", arms: 0.6, body: 0.8, hop: 0.03 }, "Kung Fu": { clip: "kguard", arms: 0.35, body: 0.55, hop: 0 },
    "Karate": { clip: "guard", arms: 0.2, body: 0.4, hop: 0.008 }, "Capoeira": { clip: "ginga", arms: 0.6, body: 0.6, hop: 0 },
    "Drunken Fist": { clip: "kguard", arms: 0, body: 0.1, hop: 0 }, "Samurai": { clip: "sword", arms: 0, body: 0.55, hop: 0 },
    "Shaolin Staff": { clip: "kguard", arms: 0, body: 0.35, hop: 0 }, "Ninjutsu": { clip: "kguard", arms: 0.2, body: 0.35, hop: 0.01 },
    "Wing Chun": { clip: "guard", arms: 0, body: 0.35, hop: 0 }, "Sumo": { clip: "usway", arms: 0.75, body: 0.9, hop: 0, legs: 0.25 }, "Mixed Martial Arts": { clip: "guard", arms: 0.75, body: 0.9, hop: 0.018 },
    "Lucha Libre": { clip: "guard", arms: 0.25, body: 0.55, hop: 0.02 }, "Krav Maga": { clip: "guard", arms: 0.35, body: 0.7, hop: 0.008 }, "Eskrima": { clip: "guard", arms: 0, body: 0.6, hop: 0.016 },
  };
  const LIMB = { la: "fa", ra: "ba", ll: "fl", rl: "bl", lk: "fl", rk: "bl", le: "fa", re: "ba" };
  const ENDS = { hand: "fa2", back: "ba2", foot: "fl2", knee: "fl1", elbow: "fa1", back_foot: "bl2", weapon: "fa2" };
  const FALLS = { fall: [4, 24], fall2: [2, 22] };                                // (from where, and the frame it lands in)
  // The movements some of the new fighters' poses ask for that go by another name here (null: the engine's own).
  const NAMED = { shove: "double", dropkick: null };
  const grounded = (m) => m.at === "ground" && !m.flip && m.arc <= 0.05 && !m.spin;

  // (aiming at the other bends a pose: what it was meant to be is kept with it)
  const aim_was = F_.Fighter.prototype.aim;
  F_.Fighter.prototype.aim = function (pose, ...more) {
    const out = aim_was.call(this, pose, ...more);
    if (out !== pose && !out.meant) out.meant = pose.meant || pose;
    return out;
  };

  // Which movement a blow is. before: the moments that lead to it.
  function choose(f, hit, before, high) {
    const p = hit.pose.meant || hit.pose, [thigh, knee] = p.fl, back = p.bl[1], two = f.weapon === "katana" || f.weapon === "staff";
    if ("clip" in p) { const n = p.clip in NAMED ? NAMED[p.clip] : p.clip; if (!n || CLIPS[n]) return n; }
    if (thigh > 45 && back > 120) return null;                                      // (crouched, and the sweeps)
    if (p.lean > 30 && hit.hit === "foot") return null;
    if (hit.hit === "weapon" || two) return hit.hit === "foot" || hit.hit === "knee" ? kick(hit, before, high) : two ? "cut" : p.fa[1] > 50 ? "hook" : "jab";
    if (hit.hit === "elbow") return "elbow";
    if (hit.hit === "back") return p.ba[0] > 115 ? "upper" : "cross";
    if (hit.hit === "hand") {
      if (p.palm > 0.5 && p.fa[0] > 110) return "hook";                             // (a chop)
      if (p.fa[0] > 118 || (p.fa[0] < 75 && p.fa[1] > 90)) return "upper2";
      if (p.ba[0] > 55 && p.ba[1] < 50 && p.palm > 0.5) return "double";
      if (p.fa[1] > 60 || (hit.power && !(p.palm > 0.5))) return "hook";
      return p.palm > 0.5 ? "palm" : "jab";
    }
    const k = kick(hit, before, high);
    return f.style.name === "Capoeira" && (k === "snap" || k === "front" || k === "round2") ? "crescent" : k;
  }
  function kick(hit, before, high) {
    const { lean } = hit.pose.meant || hit.pose;
    if (hit.hit === "knee") return "knee";
    if (before.some((m) => m.face !== hit.face)) return "back";
    if (before.some((m) => m.pose.fl[0] > 150)) return "axe";
    if (high < 0.75) return "low";
    if (lean < -48) return "side";
    if (lean > -20) return "snap";
    return high > 1.35 ? "round" : lean > -32 ? "front" : "round2";
  }

  const engine_solve = Pose.prototype.solve;
  Pose.prototype.solve = function (dt, t) {
    this.turning = this.real ? 12 : 20;                                          // (a body has weight: it does not whip round)
    // (after a movement that turned by itself: the short way on, not once more round)
    if (this.mo && this.mo.act && this.mo.act.turn != null) this.spun = true;
    else if (this.spun) { this.spun = false; const d = this.want - this.angle; if (Math.abs(d) > 3.8) this.want -= Math.round(d / (2 * Math.PI)) * 2 * Math.PI; }
    engine_solve.call(this, dt, t);
    const M = this.real;
    if (!M) { this.mo = null; return this; }
    const mo = this.mo = this.mo || { V: new Float64Array(N), E: new Float64Array(N), C: new Float64Array(N), out: new Float64Array(N), off: new Float64Array(N), was: null, off_t: 1, off_for: 0.2, act: null, key: "", feet: {}, idle: Math.random() * 9 };
    this.move(mo, M, Math.min(dt, 0.1), t);
    return this;
  };

  // --- the engine's own pose, in the same numbers ----------------------------------------------------------
  Pose.prototype.engine_frame = function (V, b, s) {
    const { J, F, L, side, f } = this, lead = scale(L, side), H = J.hip;
    const into = (v) => [dot(v, lead), v[1], dot(v, F)], unit = (a, z) => into(norm(sub(z, a)));
    put(V, HIP, [0, H[1], 0]);
    const up = into(norm(sub(J.neck, H)));
    for (let i = 0; i < 3; i++) put(V, SPINE + i * 3, up);
    // (nobody stands square to the front: the leading shoulder and hip come forward)
    const still = grounded(f.plan[0] || f.cur) ? 1 : 0;
    put(V, HIPS, norm(add(lead, scale(F, 0.3 * still)))); put(V, SHOULDERS, norm(add(scale(this.across, 1), scale(F, 0.45 * still))).map((_, i, a) => into(a)[i]));
    put(V, HIPS, into(v3(V, HIPS)));
    const upright = Math.abs(this.turned || 0) < 25 && f.doing !== "down";
    const hy = norm(mix3(sub(J.head, J.neck), [0, 0.17, 0], upright ? 0.55 : 0)), hf = dot(hy, F);
    put(V, HEAD_UP, into(hy)); put(V, HEAD_ON, into(Math.abs(hy[1]) + Math.abs(hf) < 0.1 ? this.front : norm(sub(scale(F, hy[1]), [0, hf, 0]))));
    for (const arm of ["fa", "ba"]) { put(V, ARM[arm], unit(J[arm + "0"], J[arm + "1"])); put(V, ARM[arm] + 3, unit(J[arm + "1"], J[arm + "2"])); }
    for (const leg of ["fl", "bl"]) {
      const sole = J[leg + "2"], kn = J[leg + "1"], shin = norm(sub(sole, kn)), sf = dot(shin, F), su = shin[1];
      let toe = norm(add(scale(F, -su), [0, sf, 0]));
      if (su < 0) toe = norm(mix3(toe, F, clamp01(1 - (sole[1] - 0.04) / 0.14)));
      const top = norm(sub(scale(shin, -1), scale(toe, -dot(shin, toe)))), ankle = add(sole, scale(top, b.l.foot[1] * s)), a = LEG[leg];
      put(V, a, into(sub(ankle, [H[0], 0, H[2]])));
      const line = norm(sub(ankle, J[leg + "0"])), way = square(sub(kn, J[leg + "0"]), line);
      put(V, a + 3, into(way && len(sub(kn, mix3(J[leg + "0"], ankle, 0.5))) > 0.03 ? way : F));
      // (the back foot turns out, as anybody's does)
      const out = leg === "bl" && still ? 0.55 : 0.12 * still; put(V, a + 6, into(norm(add(toe, scale(lead, leg === "bl" ? -out : out)))));
    }
    return tidy(V);
  };

  // --- what the fighter is doing, as a movement: { clip, frame, arms, body } or null (the engine's own) --------
  Pose.prototype.acting = function (mo, dt) {
    const f = this.f, m = f.plan[0] || f.cur, two = f.weapon === "katana" || f.weapon === "staff";
    const begin = (clip, more = {}) => { mo.act = { clip, frame: 0, speed: 1, arms: two ? 0 : 1, body: 1, from: m, ...more }; return mo.act; };
    const a = mo.act, react = m.pose === F_.HIT_HEAD ? "head" : m.pose === F_.HIT_BODY ? "body" : m.pose === F_.HIT_LEGS ? "legs" : null;
    // a blow taken
    if (react) {
      if (!a || a.from !== m) {
        mo.taken = !mo.taken;
        begin(react === "head" && mo.taken ? "head2" : react, { fade: 0.07, frame: react === "body" ? 6 : react === "legs" ? 2 : 3, speed: 1.25, arms: two ? 0.3 : 1 });
      }
      return mo.act;
    }
    const shape = m.pose.meant || m.pose, through = clamp01(f.s / m.steps), n_of = (c) => CLIPS[c].n - 1;
    // running, on the floor or up a wall: as fast as the ground goes by
    if ((shape === F_.RUN_1 || shape === F_.RUN_2) && (m.at === "ground" || m.at === "wall") && !m.hit && f.doing !== "down") {
      if (!a || a.clip !== "run") begin("run", { fade: 0.12, free: true, arms: two ? 0 : 0.85, fast: 1 });
      const r = mo.act, way = mo.hip_was ? Math.hypot(this.H[0] - mo.hip_was[0], this.H[1] - mo.hip_was[1]) / Math.max(dt, 1e-3) : 4;
      r.fast += (Math.max(0.75, Math.min(2, way / 3.4)) - r.fast) * (1 - Math.exp(-dt * 10));
      r.frame = (r.frame + dt * FPS * r.fast) % n_of("run"); r.tilt = m.at === "wall" || m.spin ? 1 : 0;
      return r;
    }
    // over backwards: on the hands, or without them
    if (shape === F_.CAT && m.flip < 0 && m.arc > 0.05) {
      if (!a || a.from !== m) { mo.over = !mo.over; begin(mo.over || two ? "flip" : "spring", { fade: 0.08, free: true }); }
      mo.act.frame = through * n_of(mo.act.clip);
      return mo.act;
    }
    // up again: a roll over the shoulder, and onto the feet
    if (a && a.clip === "getup") {
      a.t += dt; a.frame = clamp01(a.t / a.total) * n_of("getup");
      if (a.t < a.total && !m.hit && (f.doing === "down" || f.doing === "ready" || f.doing == null)) return a;
      mo.act = null;
    }
    if (f.doing === "down" && m.at === "ground") {
      let wait = -f.s, i = 0; for (; i < f.plan.length && i < 3 && f.plan[i].pose !== COIL; i++) wait += f.plan[i].steps;
      const up = f.plan[i];
      if (up && up.pose === COIL && up.arc > 0.05 && !up.flip && f.plan.slice(0, i).every((q) => q.pose === FALLEN && q.arc < 0.02) && wait * STEP / f.tempo < 0.3)
        return begin("getup", { fade: 0.14, free: true, t: 0, total: (wait + up.steps + 3) * STEP / f.tempo });
    }
    // a throw: hold of the other, and over
    if (shape === F_.GRAB || shape === F_.HEAVE) {
      if (!a || a.clip !== "grab") begin("grab", { fade: 0.09 });
      mo.act.frame += ((shape === F_.GRAB ? 8 : 21) - mo.act.frame) * clamp01(dt / Math.max(dt, (m.steps - f.s) * STEP / f.tempo));
      return mo.act;
    }
    if ((shape === F_.BECKON_1 || shape === F_.BECKON_2) && !f.weapon) {
      if (!a || a.clip !== "beckon") begin("beckon", { fade: 0.2, t: 0, body: 0.6 });
      mo.act.t += dt; mo.act.frame = 6 + 8 - 8 * Math.cos(mo.act.t * 7);
      return mo.act;
    }
    // head over heels through the air: a loose body, the arms and legs flung about, turned as the engine turns it
    if (f.doing === "down" && shape === F_.TUMBLE && (m.at === "air" || m.at === "wall")) {
      if (!a || !a.tumble) begin("fall", { fade: 0.12, free: true, tilt: 1, tumble: true, t: 0, arms: 1 });
      mo.act.t += dt; mo.act.frame = 9 + 4 * Math.sin(mo.act.t * 9);
      return mo.act;
    }
    // sent flying, onto the back
    if (f.doing === "down") {
      const plan = f.plan, i = plan.findIndex((q) => q.pose === FALLEN && q.at === "ground");
      if (a && a.falls) {
        if (m.pose === COIL || m.flip || (i < 0 && m.pose !== FALLEN)) { mo.act = null; return null; }
        if (i >= 0 && m.at === "air" || (m === a.land)) {
          const left = (plan.slice(0, i + 1).reduce((n, q) => n + q.steps, 0) - f.s) * STEP / f.tempo;
          a.frame += (FALLS[a.clip][1] - a.frame) * clamp01(dt / Math.max(dt, left + 0.02));
        } else a.frame = Math.min(n_of(a.clip), a.frame + dt * FPS);
        return a;
      }
      if (i >= 0 && m.at === "air" && !plan.slice(0, i + 1).some((q) => q.flip || q.wall)) { const c = a && /head|legs/.test(a.clip) && Math.random() < 0.5 ? "fall2" : "fall"; return begin(c, { frame: FALLS[c][0], falls: true, fade: 0.12, land: plan[i], arms: 1 }); }
      if (!(a && a.falls)) {
        if (m.pose === FALLEN && m.at === "ground" && !m.flip && m.spin === -90) return begin("fall", { frame: 21, falls: true, fade: 0.16, land: m, arms: 1 });
        mo.act = null; return null;
      }
    }
    // a blow of its own: near enough to it, the movement begins, so as to arrive on time
    let left = -f.s, hit = null, k = 0, clean = grounded(m);
    for (; k < f.plan.length && k < 6; k++) { const q = f.plan[k]; left += q.steps; if (!grounded(q)) clean = false; if (q.hit) { hit = q; break; } }
    // (a kick in flight: the leg, the trunk and the arms are the movement's, the way through the air the engine's)
    const flying = hit && !clean && hit.at === "air" && !hit.spin && (hit.hit === "foot" || hit.hit === "knee") && !("clip" in (hit.pose.meant || hit.pose)) && f.plan.slice(0, k + 1).every((q) => !q.flip && !q.spin && !q.wallrun && q.at !== "wall") && !f.cur.spin;
    if (hit && (clean || flying)) {
      const time = Math.max(0, left) * STEP / f.tempo;
      if (!a || a.hit !== hit) {
        const at = this.landing(hit), clip = flying ? (hit.hit === "knee" ? "knee" : (hit.pose.meant || hit.pose).lean < -20 ? "side" : "snap") : choose(f, hit, f.plan.slice(0, k).concat(f.cur), at[1]);
        const c = clip && CLIPS[clip];
        if (c && time < Math.min(0.5, c.hit / FPS * 1.35)) {
          const lead = Math.min(c.hit, Math.max(3, time * FPS * 1.3));
          begin(clip, { hit, contact: c.hit, frame: c.hit - lead, lead, time: Math.max(time, 1e-3), fade: Math.min(0.12, time * 0.7), limb: LIMB[c.limb] || null, joint: /k|e/.test(c.limb || ""), body: two ? 0.75 : 1, legs: /^stick/.test(clip) ? 0 : BASE[f.style.name] && BASE[f.style.name].legs, air: flying, free: flying, turn: clip === "back" ? Math.round(this.want / Math.PI - (this.face < 0 && Math.cos(this.want) > 0 ? 1 : 0)) * Math.PI : null });
          if (clip === "back") { const to = hit.face > 0 ? 0 : Math.PI; let n = Math.round((this.want - to) / (2 * Math.PI)); mo.act.turn = to + n * 2 * Math.PI; }
        }
      }
      if (mo.act && mo.act.hit === hit) {
        const b = mo.act, done = 1 - Math.min(1, time / b.time);
        b.frame = b.contact - b.lead * (1 - (0.35 * done + 0.65 * done * done));               // (slow out of the guard, fastest as it lands)
        b.after = 0;
        return b;
      }
    }
    // (it lands, holds for a moment, and comes back by itself)
    if (a && a.hit) {
      a.after += dt;
      a.frame += dt * FPS * (a.after < 0.07 ? 0.35 : 1.35);
      const other = a.air ? m.at !== "air" || a.after > 0.3 : f.doing === "block" || f.doing === "duck" || !grounded(m) || m.tag === "taunt";
      if (a.frame < CLIPS[a.clip].n - 1 && !other) return a;
      mo.act = null;
    }
    if (f.doing === "block" && !two && m.pose.fl[1] < 100) {
      if (!a || a.clip !== "block") begin("block", { frame: 5, fade: 0.08 });
      mo.act.frame = Math.min(18, mo.act.frame + dt * FPS * 2.2);
      return mo.act;
    }
    if (f.doing === "duck" && m.pose.fl[1] > 100 && !m.hit) {
      if (!a || a.clip !== "duck") begin("duck", { frame: 2, fade: 0.1 });
      mo.act.frame = Math.min(10, mo.act.frame + dt * FPS * 1.8);
      return mo.act;
    }
    if (m.pose === F_.BOW || m.pose === F_.VICTORY) {
      const clip = m.pose === F_.BOW ? "bow" : "victory";
      if (!a || a.clip !== clip) begin(clip, { frame: 1, fade: 0.3, arms: 1 });
      mo.act.frame = clip === "bow" ? Math.min(30, mo.act.frame + dt * FPS) : 14 + Math.abs(((mo.act.t = (mo.act.t || 0) + dt) * FPS * 0.6) % 36 - 18);
      if (clip === "victory" && mo.act.t < 0.35) mo.act.frame = mo.act.t / 0.35 * 14;
      return mo.act;
    }
    // a blow taken, or a block, goes on to its end by itself
    if (a && ["head", "head2", "body", "legs", "block", "duck"].includes(a.clip) && grounded(m) && f.doing !== "taunt") {
      a.frame += dt * FPS * 1.5;
      if (a.frame < CLIPS[a.clip].n - 1) return a;
    }
    return (mo.act = null);
  };

  // Where the engine has a blow land: the limb's end, in the world.
  Pose.prototype.landing = function (m) {
    const f = this.f, pts = body(m.pose, m.face, f.look, 0, { weapon: null, size: f.size }), [x, y] = place(m, f.look, { size: f.size }), e = pts[ENDS[m.hit] || "fa2"];
    const o = this.rival && this.rival.off || [0, 0, 0];                          // (the other may have made way)
    return [(x + e[0]) * K + o[0], (GROUND - y - e[1]) * K, o[2]];
  };

  // The trunk in the world from its directions: the frames of the hips, waist and chest, and where the neck is.
  Pose.prototype.trunk = function (V, H, wide) {
    const { F, L, side } = this, lead = scale(L, side), w = (i) => add(add(scale(lead, V[i]), [0, V[i + 1], 0]), scale(F, V[i + 2]));
    const left = (v) => scale(v, side > 0 ? -1 : 1), hl = left(w(HIPS)), sl = left(w(SHOULDERS)), frames = [];
    let o = H;
    for (let i = 0; i < 3; i++) {
      const y = norm(w(SPINE + i * 3)), x = square(norm(mix3(hl, sl, i / 2)), y) || hl;
      frames.push({ o, x, y, z: crossv(x, y) });
      o = add(o, scale(y, wide / 3));
    }
    return { frames, neck: o };
  };

  // Two bones from A to T, bending toward pole: the joint between them, and the end (short of T if it is too far).
  function two_bones(A, T, pole, a, b) {
    let d = sub(T, A), l = len(d) || 1e-6;
    const most = (a + b) * 0.998, u = scale(d, 1 / l);
    if (l > most) { l = most; T = add(A, scale(u, l)); }
    l = Math.max(l, Math.abs(a - b) + 0.02);
    const x = (a * a + l * l - b * b) / (2 * l), h = Math.sqrt(Math.max(0, a * a - x * x)), p = square(pole, u) || square([0, 1, 0], u) || [0, 0, 1];
    return [add(add(A, scale(u, x)), scale(p, h)), T];
  }

  // --- a picture's worth of it all ---------------------------------------------------------------------------
  Pose.prototype.move = function (mo, M, dt, t) {
    const f = this.f, b = M.bind, s = b.s * this.k, J = this.J, side = this.side, art = BASE[f.style.name] || BASE["Karate"];
    const m = f.plan[0] || f.cur, two = f.weapon === "katana" || f.weapon === "staff", V = mo.V, E = mo.E, C = mo.C;
    const thigh = len(sub(b.l.shin, b.l.thigh)) * s, shin = len(sub(b.l.foot, b.l.shin)) * s, leg = thigh + shin, sole = b.l.foot[1] * s;
    const upper = len(sub(b.l.fore, b.l.arm)) * s, fore = len(sub(b.l.hand, b.l.fore)) * s, back = len(sub(b.neck, b.hip)) * s;
    const act = this.acting(mo, dt); mo.hip_was = this.H;
    if (act && act.turn != null) {                                                // (a movement that turns by itself)
      const c = Math.cos(act.turn), n = Math.sin(act.turn);
      this.angle = act.turn; this.F = [c, 0, n]; this.L = [-n, 0, c];
    }
    mo.idle += dt; f.trod = f.trod || 0;
    // 1. the engine's pose, and the movement over it
    this.engine_frame(E, b, s);
    const flat = grounded(m) || (act && act.hit), clip = act ? act.clip : flat && f.doing !== "down" ? art.clip : null;
    let arms = 0, trunk = 0, legs = null;
    if (clip) {
      sample(clip, act ? act.frame : sway(clip, mo.idle, 0.8), C);
      for (const i of [HIP, LEG.fl, LEG.bl]) { C[i] *= leg; C[i + 1] = C[i + 1] * leg + sole; C[i + 2] *= leg; }
      if (act) { arms = act.arms; trunk = act.body; if (act.legs != null) legs = act.legs; }
      else {
        // (the further its pose is from the plain guard, the more it has something of its own to say)
        const p = this.pose, g = f.style.guard; let far = 0;
        for (const a of ["fa", "ba"]) far += Math.abs(p[a][0] - g[a][0]) + Math.abs(p[a][1] - g[a][1]) * 0.6;
        const legs = Math.abs(p.fl[1] - g.fl[1]) + Math.abs(p.bl[1] - g.bl[1]) + Math.abs(p.lean - g.lean) * 1.5, own = clamp01((far - 45) / 60), low = clamp01((legs - 60) / 60);
        arms = art.arms * (1 - own); trunk = art.body * (1 - low);
      }
    }
    if (act && act.tilt) {                                                           // (up a wall: the run, laid over as the engine lays the body)
      const th = (this.turned || 0) * this.face * Math.PI / 180, c = Math.cos(th), n = Math.sin(th), hy = C[1], hz = C[2], turn = (i) => { const y = C[i + 1], z = C[i + 2]; C[i + 1] = y * c - z * n; C[i + 2] = y * n + z * c; };
      for (const i of [LEG.fl, LEG.bl]) { C[i + 1] -= hy; C[i + 2] -= hz; turn(i); C[i] += E[0]; C[i + 1] += E[1]; C[i + 2] += E[2]; }
      for (const i of DIRS) turn(i);
      for (let i = 0; i < 3; i++) C[i] = E[i];
    }
    if (act && act.air) {                                                            // (in flight: hung on the engine's hips, the other leg drawn up as it has it)
      const o = [E[0] - C[0], E[1] - C[1], E[2] - C[2]], other = act.limb === "fl" ? LEG.bl : LEG.fl;
      for (let i = 0; i < 3; i++) { C[i] = E[i]; C[LEG.fl + i] += o[i]; C[LEG.bl + i] += o[i]; }
      for (let i = other; i < other + 9; i++) C[i] = E[i];
    }
    for (let i = 0; i < N; i++) {
      const w = i >= 24 && i < 36 ? arms : legs != null && (i < 3 || i >= 36) ? legs : trunk;
      V[i] = w > 0 ? E[i] * (1 - w) + C[i] * w : E[i];
    }
    if (act && act.falls) V[1] = Math.max(C[1], m.at === "air" ? E[1] : 0);
    if (!act && flat && art.hop) V[1] -= art.hop * (0.5 + 0.5 * Math.cos(mo.idle * 11.5)) * trunk;            // (on the balls of its feet)
    if (!act && flat) { const br = Math.sin(t * 2.1 + this.team * 2); V[SPINE + 8] -= br * 0.018; V[HEAD_UP + 2] += br * 0.01; V[ARM.fa + 1] += br * 0.02; V[ARM.ba + 1] += br * 0.02; }
    if (clip === "cut" || clip === "sword") V[1] = Math.max(V[1], leg * 0.8 + sole);
    tidy(V);
    // 2. into the next movement without a jerk: what was seen a moment ago lingers, less and less
    const air = !flat && !(act && act.clip), key = clip + (act ? "·" + (act.n ??= ++count) : "") + (air ? "air" : "");
    // (and wherever a pose leaps from one picture to the next, that leap is eased too)
    let leap = false;
    if (mo.last_V && dt > 0) if (!(act && act.free)) for (const i of LEAPS) if (Math.hypot(V[i] - mo.last_V[i], V[i + 1] - mo.last_V[i + 1], V[i + 2] - mo.last_V[i + 2]) > (i === 36 || i === 45 ? 0.3 : 0.62) * Math.max(1, dt * 60)) { leap = true; break; }
    (mo.last_V = mo.last_V || new Float64Array(N)).set(V);
    // (a spin cut short: what was seen, as it looks from the way the body faces now)
    const swung = mo.was && this.was_angle != null ? this.angle - this.was_angle : 0;
    if (Math.cos(swung) < 0.8) {
      const c = Math.cos(swung), n = Math.sin(swung) * side;
      for (const i of [...DIRS, HIP, LEG.fl, LEG.bl]) { const a = mo.out[i], z = mo.out[i + 2]; mo.out[i] = a * c - z * n; mo.out[i + 2] = z * c + a * n; }
      leap = true;
    }
    if ((key !== mo.key || leap) && mo.was) {
      for (let i = 0; i < N; i++) mo.off[i] = mo.out[i] - V[i];
      mo.off_t = 0; mo.cut = false; mo.off_for = key === mo.key ? 0.15 : act && act.fade ? act.fade + 0.05 : air ? 0.13 : 0.26;
    }
    mo.key = key; mo.was = true; this.was_angle = this.angle;
    mo.off_t += dt;
    const rest = 1 - smooth(mo.off_t / mo.off_for);
    if (mo.off_t === dt) (mo.from = mo.from || new Float64Array(N)).set(mo.out);
    for (let i = 0; i < N; i++) mo.out[i] = V[i] + mo.off[i] * rest;
    // (a direction that has far to go swings round to it: straight there it would pass through nothing)
    if (rest > 0.001 && mo.from && !mo.cut) for (const i of DIRS) {
      const a = v3(V, i), z = v3(mo.from, i), d = Math.max(-1, Math.min(1, dot(a, z)));
      if (d > 0.3) continue;
      const way = square(z, a) || square([0, a[2], -a[1]], a) || [0, 1, 0], th = Math.acos(d) * rest;
      put(mo.out, i, add(scale(a, Math.cos(th)), scale(way, Math.sin(th))));
    }
    const O = tidy(mo.out);
    // 3. in the world: the hips, the trunk, the arms
    const { F, L } = this, lead = scale(L, side), root = [this.H[0], 0, this.H[2]];
    const w = (i) => add(add(scale(lead, O[i]), [0, O[i + 1], 0]), scale(F, O[i + 2]));
    let H = add(root, w(HIP));
    const which = (q) => ((side > 0) === (q === "fa" || q === "fl") ? b.r : b.l);
    const from = (fr, origin, at) => { const d = sub(at, origin); return add(fr.o, scale(add(add(scale(fr.x, d[0]), scale(fr.y, d[1])), scale(fr.z, d[2])), s)); };
    const neck_rest = b.neck;
    const upper_body = () => {
      const T = mo.trunk = this.trunk(O, H, back), chest = { ...T.frames[2], o: T.neck };
      J.hip = H; J.neck = T.neck; mo.head_up = norm(w(HEAD_UP)); mo.head_on = norm(w(HEAD_ON));
      J.head = add(T.neck, add(scale(mo.head_up, (b.skull[1] - b.neck[1]) * s), scale(square(mo.head_on, mo.head_up) || F, (b.skull[2] - b.neck[2]) * s * 0.6)));
      for (const arm of ["fa", "ba"]) {
        const A = J[arm + "0"] = from(chest, neck_rest, which(arm).arm);
        J[arm + "1"] = add(A, scale(norm(w(ARM[arm])), upper)); J[arm + "2"] = add(J[arm + "1"], scale(norm(w(ARM[arm] + 3)), fore));
      }
      for (const l of ["fl", "bl"]) J[l + "0"] = from({ ...T.frames[0], o: H }, b.hip, which(l).thigh);
    };
    // a sword or a staff waits near the body, elbows bent, the blade's point up; it goes out only for the blow
    const plain = two && flat && f.doing !== "down" && (!act ? m.tag !== "attack" : act.hit && act.after > 0.22), drop = !!(act && (act.falls || act.clip === "getup"));
    mo.ready = (mo.ready || 0) + ((plain ? 1 : 0) - (mo.ready || 0)) * (1 - Math.exp(-dt * (plain ? 6 : 16)));
    const draw = two && mo.ready > 0.005 ? mo.ready : 0, grip = J.fa2, tilt = f.weapon === "katana" ? 0.62 * draw : 0;
    const near = draw ? add(scale(F, -(f.weapon === "katana" ? 0.27 : 0.13) * draw), [0, -(f.weapon === "katana" ? 0.2 : 0.04) * draw, 0]) : null;
    const settle = near && ((p) => { const d = sub(p, grip), x = dot(d, F), c = Math.cos(tilt), n = Math.sin(tilt); return add(add(add(grip, near), scale(F, x * c - d[1] * n)), add([0, x * n + d[1] * c, 0], scale(L, dot(d, L)))); });
    if (settle) { J.fa2 = settle(J.fa2); J.ba2 = settle(J.ba2); }
    mo.settle = settle || null;
    if (drop) mo.settle = null;
    const held = two && !drop ? { fa: J.fa2, ba: J.ba2 } : null;                          // (hands on a sword or a staff stay on it)
    upper_body();
    // 4. a blow is led to where it lands
    let aim = 0, spot = null, pushed = null;
    const led = {}, fade = Math.exp(-dt * 16);                                   // (how far a limb was led off its way: it is let go of by degrees)
    mo.led = mo.led || {}; mo.push = mo.push ? scale(mo.push, fade) : [0, 0, 0];
    if (act && act.hit) {
      const to = act.contact - act.frame;
      aim = to >= 0 ? smooth(1 - to / Math.min(6, act.lead)) : 1 - smooth(-to / 7);
      if (aim > 0) {
        spot = this.landing(act.hit);
        if (this.skin && act.limb) spot = this.skin(spot, J[act.limb + "0"]);
        const limb = act.limb && !two ? act.limb : null;
        if (limb) {
          const legs = limb[1] === "l", A = J[limb + "0"], l = act.joint ? (legs ? thigh : upper) : legs ? leg : upper + fore, d = sub(spot, A), far = Math.hypot(d[0], d[2]), reach = Math.sqrt(Math.max(0.01, (l * 0.96) ** 2 - d[1] ** 2));
          // too far: the whole body goes in after it; too near: it stays back
          const push = Math.max(-0.22, Math.min(0.34, far > reach ? far - reach : far < reach * 0.72 ? far - reach * 0.72 : 0)) * aim;
          if (far > 1e-3) { pushed = [d[0] / far * push, 0, d[2] / far * push * 0.3]; H = add(H, pushed); upper_body(); }
          if (!legs) {
            if (act.joint) { const y = norm(mix3(sub(J[limb + "1"], J[limb + "0"]), sub(spot, J[limb + "0"]), aim * 0.8)), z = sub(J[limb + "2"], J[limb + "1"]); J[limb + "1"] = add(J[limb + "0"], scale(y, upper)); J[limb + "2"] = add(J[limb + "1"], z); }
            else { const was = J[limb + "2"], T = mix3(was, spot, aim); led[limb] = [J[limb + "1"], J[limb + "2"]] = two_bones(J[limb + "0"], T, sub(J[limb + "1"], mix3(J[limb + "0"], J[limb + "2"], 0.5)), upper, fore); [J[limb + "1"], J[limb + "2"]] = led[limb]; led[limb] = sub(J[limb + "2"], was); }
          }
        }
      }
    }
    if (pushed && len(pushed) >= len(mo.push)) mo.push = pushed;
    else if (len(mo.push) > 0.004) {
      const extra = sub(mo.push, pushed || [0, 0, 0]);
      for (const n of ["hip", "neck", "head", "fl0", "bl0", "fa0", "ba0", "fa1", "ba1", "fa2", "ba2"]) if (!(led[n.slice(0, 2)] && n[2] === "2")) J[n] = add(J[n], extra);
      for (const q of mo.trunk.frames) q.o = add(q.o, extra);
    }
    for (const arm of ["fa", "ba"]) {
      const old = mo.led[arm] ? scale(mo.led[arm], fade) : null;
      if (led[arm] && (!old || len(led[arm]) >= len(old) || aim > 0.8)) mo.led[arm] = led[arm];
      else if (old && len(old) > 0.01 && !held) {
        const own = led[arm] ? sub(J[arm + "2"], led[arm]) : J[arm + "2"], mid = mix3(J[arm + "0"], own, 0.5);
        [J[arm + "1"], J[arm + "2"]] = two_bones(J[arm + "0"], add(own, old), sub(J[arm + "1"], mid), upper, fore); mo.led[arm] = old;
      } else mo.led[arm] = null;
    }
    if (held) for (const arm of ["fa", "ba"]) {
      const pole = add(add(scale(lead, arm === "fa" ? 0.5 : -0.5), [0, -1, 0]), scale(F, -0.2));
      [J[arm + "1"], J[arm + "2"]] = two_bones(J[arm + "0"], held[arm], pole, upper, fore);
    }
    // 5. the feet: each stands until the body has left it behind, and then takes a step
    const stand = flat && !(act && (act.falls || act.free)) && f.doing !== "down";
    let low = 0;
    mo.toe = mo.toe || {}; mo.top = mo.top || {};
    const steps = ["fl", "bl"].map((l) => mo.feet[l]).filter((q) => q && q.t < 1).length;
    for (const l of ["fl", "bl"]) {
      const i = LEG[l], want = add(root, w(i)), toe = norm(w(i + 6));
      let ankle = want, way = toe;
      const leading = aim > 0 && act.limb === l && !two && spot, was_led = mo.lag && mo.lag[l], lag = !leading && was_led && len(was_led) > 0.03 ? scale(was_led, fade) : null;   // (a kick cut short comes home by degrees)
      const striking = act && act.hit && act.limb === l, down = stand && !(lag && len(lag) > 0.06) && !(striking && act.frame > act.contact - act.lead && O[i + 1] > sole * 1.25) && O[i + 1] < sole + 0.075;
      if (down) {
        let q = mo.feet[l];
        if (!q) q = mo.feet[l] = { at: [want[0], sole, want[2]], toe, t: 1, idle: 0 };
        const dx = want[0] - q.at[0], dz = want[2] - q.at[2], off = Math.hypot(dx, dz), turn = dot(toe, q.toe);
        if (off > 0.9) { q.at = [want[0], sole, want[2]]; q.t = 1; q.toe = toe; }                // (carried off: it was never left behind)
        q.idle = off > 0.035 || turn < 0.93 ? q.idle + dt : 0;
        if (q.t >= 1 && (off > 0.26 || turn < 0.45 || (!steps && (off > 0.12 || turn < 0.8 || q.idle > 0.45)))) { q.from = q.at; q.toe0 = q.toe; q.t = 0; q.idle = 0; q.far = off; q.time = 0.13 + Math.min(0.1, off * 0.25); }
        if (q.t < 1) {
          q.t = Math.min(1, q.t + dt / q.time);
          const e = smooth(q.t);
          q.at = [mix(q.from[0], want[0], e), sole + Math.sin(Math.PI * q.t) * (0.03 + Math.min(0.09, (q.far || 0) * 0.22)), mix(q.from[2], want[2], e)];
          q.toe = norm(mix3(q.toe0, toe, e));
          if (q.t >= 1) { q.at[1] = sole; f.trod++; f.trod_far = q.far; }                              // (heard: fightvoices.js)
        }
        ankle = q.at; way = q.toe; mo.last = mo.last || {};
      } else {
        // (it left the floor from where it stood)
        const q = mo.feet[l];
        if (q) { mo.lift = mo.lift || {}; const d = sub(q.at, want), far = len(d); mo.lift[l] = { d: far > 0.35 ? scale(d, 0.35 / far) : d, t: 0, toe: q.toe }; mo.feet[l] = null; }
        const e = mo.lift && mo.lift[l];
        if (e && e.t < 1) { e.t = Math.min(1, e.t + dt / 0.12); const k = 1 - smooth(e.t); ankle = add(want, scale(e.d, k)); way = norm(mix3(toe, e.toe, k)); }
      }
      if (lag && !down) ankle = add(ankle, lag);
      (mo.lag = mo.lag || {})[l] = lag;
      if (leading) {
        const free = ankle;
        if (act.joint) {                                                      // a knee goes in itself
          const d = norm(mix3(norm(w(i + 3)), norm(sub(spot, J[l + "0"])), aim)), kn = add(J[l + "0"], scale(d, thigh));
          ankle = mix3(ankle, add(kn, add(scale(F, -shin * 0.55), [0, -shin * 0.8, 0])), aim);
        } else ankle = mix3(ankle, sub(spot, scale(norm(sub(spot, J[l + "0"])), 0.05)), aim);
        mo.lag[l] = sub(ankle, free);
      }
      if (stand || act) ankle[1] = Math.max(ankle[1], act && (act.falls || act.clip === "getup") ? 0.06 : sole * 0.9);
      J[l + "a"] = ankle; J[l + "p"] = norm(w(i + 3)); mo.toe[l] = way;
      // (the hips come down rather than a leg come off)
      if (down) { const d = sub(ankle, J[l + "0"]), side_ = Math.hypot(d[0], d[2]), most = leg * 0.985; if (side_ < most) low = Math.max(low, J[l + "0"][1] - ankle[1] - Math.sqrt(most * most - side_ * side_)); }
    }
    mo.low = (mo.low || 0) + (low - (mo.low || 0)) * (low > (mo.low || 0) ? 1 : 1 - Math.exp(-dt * 14));
    if (mo.low > 0.001 && stand) {
      const d = [0, -Math.min(0.13, mo.low), 0];
      for (const n of ["hip", "neck", "head", "fl0", "bl0", "fa0", "ba0"]) J[n] = add(J[n], d);
      if (!held) for (const n of ["fa1", "fa2", "ba1", "ba2"]) J[n] = add(J[n], d);
      else for (const arm of ["fa", "ba"]) [J[arm + "1"], J[arm + "2"]] = two_bones(J[arm + "0"], held[arm], sub(J[arm + "1"], J[arm + "0"]), upper, fore);
      for (const q of mo.trunk.frames) q.o = add(q.o, d);
    }
    // (thrown, falling or rolling, nothing of anybody goes through the floor)
    {
      let deep = 0;
      if (!stand) { deep = Math.max(0.085 - J.hip[1], 0.11 - J.head[1], sole * 0.8 - J.fla[1], sole * 0.8 - J.bla[1], 0); if (!held) deep = Math.max(deep, 0.035 - J.fa2[1], 0.035 - J.ba2[1]); }
      mo.deep = deep > (mo.deep || 0) ? deep : (mo.deep || 0) + (deep - (mo.deep || 0)) * (1 - Math.exp(-dt * 14));
      if (mo.deep > 0.002 && !stand) {
        const d = [0, mo.deep, 0];
        for (const n of ["hip", "neck", "head", "fl0", "bl0", "fa0", "ba0", "fa1", "ba1", "fa2", "ba2", "fla", "bla"]) J[n] = add(J[n], d);
        for (const q of mo.trunk.frames) q.o = add(q.o, d);
      }
    }
    for (const l of ["fl", "bl"]) {
      const [kn, an] = two_bones(J[l + "0"], J[l + "a"], J[l + "p"], thigh, shin), sh = norm(sub(an, kn));
      let toe = mo.toe[l];
      const high = clamp01((an[1] - sole - 0.05) / 0.12);
      if (!high) toe = norm([toe[0], 0, toe[2]]);
      const top = square([-sh[0], -sh[1], -sh[2]], toe) || [0, 1, 0], up = norm(mix3([0, 1, 0], top, high)), flat_toe = square(toe, up) || F;
      J[l + "1"] = kn; J[l + "2"] = sub(an, scale(up, sole)); mo.toe[l] = flat_toe; mo.top[l] = up; J[l + "a"] = an;
    }
    J.hip = mo.trunk.frames[0].o; this.H = J.hip;
    this.up = mo.trunk.frames[2].y; this.front = mo.trunk.frames[2].z;
    mo.hits = act && act.hit && act.limb ? act.limb + (act.joint ? "1" : "2") : null;
    if (f.weapon === "tanto" || f.weapon === "stick" || (f.weapon && drop)) { const q = this.P("fa2", this.hand); mo.hold = sub(J.fa2, q); } else mo.hold = null;
  };
  let count = 0;

  // The streak of a blow follows the limb that is seen to strike.
  const striking = Pose.prototype.striking;
  Pose.prototype.striking = function (kind) {
    if (this.mo && this.real) {
      if (kind !== "weapon" && this.mo.hits) return [this.J[this.mo.hits]];
      const w = striking.call(this, kind);
      const g = this.mo.settle || (this.mo.hold ? (p) => add(p, this.mo.hold) : null);
      return w && g && w.length === 2 ? w.map(g) : w;
    }
    return striking.call(this, kind);
  };

  MR.fightmotion = { CLIPS, BASE, sample, choose };
})();
