"use strict";
// What the Real version adds to the ride, on top of chase.js (the rules) and chase3d.js (the picture):
//   NITRO        filled by riding well; it is quick, and it smashes through what it meets
//   COMBO        near misses, kicks, jumps and takedowns one after another multiply the points, up to ×5
//   AIR TRICKS   in the air the kicks are barrel rolls and the U-turn is a backflip
//   THE CADILLAC a real fight: a health bar, a brake test, and a prize for winning
//   STARS        one challenge a stage; a star for each, kept between rides
//   PHOTO MODE   everything stops, the camera goes round the bike, and the picture can be saved
// Every part wraps the method it changes, so taking this file out gives the plain ride back.
(function () {
  const C = MR.chase, D3 = MR.chase3d, G = C.Chase.prototype, R = D3.Renderer.prototype, A = D3.ChaseApp.prototype;
  const { add, sub, scale, at } = D3;
  const kept = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const keep = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* (private mode) */ } };
  const wrap = (o, name, f) => { const old = o[name]; o[name] = function (...a) { return f.call(this, old.bind(this), ...a); }; };
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

  const NITRO = { time: 2.6, push: 1.35, least: 0.3, start: 0.35, ram: 0.35 };
  const FILLS = { near: 0.07, jump: 0.1, shard: 0.08, takedown: 0.25, kick: 0.06, trick: 0.22 };
  const COMBO = { lasts: 4.5, each: 3, most: 5 };                 // (so many in a row for each step of the multiplier)
  const TRICKS = { roll: { time: 0.62, points: 300, name: "BARREL ROLL" }, flip: { time: 0.78, points: 500, name: "BACKFLIP" } };
  const BOSS = { hp: { easy: 5, normal: 6, hard: 8 }, guard: 0.8, first: [3, 5], every: [7, 11] };
  // One a stage: [what is counted, how many, what it is called]
  const CHALLENGES = [["near", 8, "near misses"], ["jump", 4, "jumps"], ["trick", 3, "air tricks"], ["shard", 8, "shards"], ["boss", 1, "beat the Cadillac"],
    ["trick", 5, "air tricks"], ["takedown", 4, "takedowns"], ["mult", 4, "a ×4 combo"], ["jump", 5, "jumps"], ["near", 14, "near misses"], ["boss", 1, "beat the Tree Man"]];

  C.HUNTER.rogue.name = "THE WHITE CADILLAC";
  C.KEYS.g = C.KEYS.G = C.KEYS.Enter = "nitro";

  // --- the rules -------------------------------------------------------------------------------------
  G.fresh_challenge = function () {
    const [what, need, text] = CHALLENGES[this.stage] || CHALLENGES[0];
    this.challenge = { what, need, text, have: 0, done: false };
  };
  wrap(G, "start", function (old, stage) {
    this.nitro = NITRO.start; this.nitro_on = false;
    this.combo = 0; this.combo_left = 0; this.trick = null; this.tricks = 0;
    this.stars = this.stars || 0;
    old(stage);
    this.fresh_challenge();
  });
  wrap(G, "next_stage", function (old) {
    this.flat = true;                    // (the +1000 is what it says, whatever the combo)
    old();
    this.flat = false;
    this.fresh_challenge();
  });
  G.multiplier = function () { return Math.min(COMBO.most, 1 + Math.floor(this.combo / COMBO.each)); };
  wrap(G, "earn", function (old, points) { old(points * (this.flat ? 1 : this.multiplier())); });

  G.count = function (what, n = 1) {
    const c = this.challenge;
    if (!c || c.done || c.what !== what) return;
    c.have = what === "mult" ? Math.max(c.have, n) : c.have + n;
    if (c.have < c.need) return;
    c.done = true; this.stars += 1;
    this.flat = true; this.earn(1500); this.flat = false;
    this.nitro = 1;
    this.events.push(["gong", this.x, "stage"]);
    this.say("★ STAR!  +1500, NITRO FULL ★", { seconds: 2.4 });
    const won = new Set((kept("mlo.real.stars") || "").split(",").filter(Boolean));
    won.add(String(this.stage + 1));
    keep("mlo.real.stars", [...won].join());
  };
  wrap(G, "gain", function (old, what) {
    if (what in C.GAINS) old(what);
    this.nitro = Math.min(1, this.nitro + (FILLS[what] || 0));
    const was = this.multiplier();
    this.combo += 1; this.combo_left = COMBO.lasts;
    this.best_combo = Math.max(this.best_combo, this.combo);
    const now = this.multiplier();
    if (now > was) { this.events.push(["chime", this.x, "shard"]); this.count("mult", now); }
    this.count(what);
  });
  G.end_combo = function () { this.combo = 0; this.combo_left = 0; };

  wrap(G, "command", function (old, name) {
    const up = this.state === "ride" && !this.carried && this.air > 0 && !this.lifting;
    if (name === "nitro") {
      if (this.state !== "ride" || this.carried || this.nitro_on) return;
      if (this.nitro < NITRO.least) { this.say("NITRO EMPTY: RIDE CLOSE, JUMP, KICK", { seconds: 1.2 }); return; }
      if (this.turning > 0) return;
      this.nitro_on = true;
      this.events.push(["jump", this.x, "launch"]);
      this.shake = Math.max(this.shake, 0.35);
      this.say("NITRO!", { seconds: 0.9 });
      return;
    }
    if (up && (name === "turn" || name === "kick_left" || name === "kick_right")) {
      // (somebody leaping at the bike is kicked off it, as always)
      const guest = this.jumpers.some((j) => j.state === "board" || (j.state === "leap" && j.on === "bike"));
      if (name === "turn" || !guest) {
        if (this.trick) return;
        const kind = name === "turn" ? "flip" : "roll", T = TRICKS[kind];
        if (this.air < T.time * 0.6) { this.say("TOO LOW FOR THAT", { seconds: 0.8 }); return; }
        this.trick = { kind, side: name === "kick_left" ? -1 : 1, t: 0, time: T.time };
        this.events.push(["swish_kick", this.x]);
        return;
      }
    }
    return old(name);
  });

  G.trick_step = function (world) {
    const k = this.trick;
    if (!k) return;
    k.t += world;
    if (k.t >= k.time || (this.air <= 0 && k.t / k.time > 0.85)) {
      const T = TRICKS[k.kind];
      this.trick = null; this.tricks += 1;
      this.earn(T.points);
      this.say(`${T.name}!  +${T.points * this.multiplier()}`, { seconds: 1.3 });
      this.gain("trick");
      this.events.push(["chime", this.x, "shard"]);
    } else if (this.air <= 0) {                          // down on the road before it was round
      this.trick = null;
      this.speed *= 0.6; this.shake = Math.max(this.shake, 0.6);
      this.burst(this.x, this.y, 16);
      this.events.push(["thud", this.x, "crash"]);
      this.end_combo();
      this.say("BAD LANDING", { seconds: 1.2 });
    }
  };

  wrap(G, "step", function (old, dt) {
    if (this.nitro_on && (this.state !== "ride" || this.carried || this.turning > 0)) this.nitro_on = false;
    let own = null, fast = null;
    if (this.nitro_on) {
      // (for this step only the bike wants to go faster: what the player set comes back afterwards)
      own = this.want;
      fast = this.want = Math.max(C.SPEED_MAX, own * NITRO.push) * (own > 14 ? NITRO.push : 1);
      this.speed = Math.min(fast, this.speed + C.ACCEL * 1.6 * dt * this.time_scale);
    }
    const t = this.t;
    old(dt);
    const world = this.t - t;
    if (own != null) {
      this.want = this.want === fast ? own : Math.max(C.SPEED_MIN, own + (this.want - fast));     // (a crash slows it as usual)
      this.nitro -= world / NITRO.time;
      if (this.nitro <= 0) { this.nitro = 0; this.nitro_on = false; }
    }
    if (this.state !== "ride") return;
    this.trick_step(world);
    if (this.combo_left > 0 && !this.trick) {
      this.combo_left -= world;
      if (this.combo_left <= 0) this.end_combo();
    }
    if (this.air > 0.7 && !this.told_tricks && !this.lifting && !kept("mlo.real.tricks")) {
      this.told_tricks = true;
      const n = (id, touch) => (window.app && app.touch && app.touch.on ? touch : MR.controls ? MR.controls.name(id) : touch);
      this.say(`${n("kick_left", "KICK")} / ${n("kick_right", "KICK")}: BARREL ROLL    ${n("turn", "U-TURN")}: BACKFLIP`, { seconds: 1.6 });
    }
    if (this.tricks === 1) keep("mlo.real.tricks", "known");
  });

  // On nitro the bike goes through things: cars, barriers and the police. Lorries and trains still win.
  const SMASHED = ["car", "police", "federal", "barrier", "barrel", "rogue"];
  wrap(G, "crash", function (old, v, how) {
    const touching = v && Math.abs(v.y - this.y) < (v.h + C.SIZES.bike[1]) / 2 + 0.7 && Math.abs(v.x - this.x) < (v.w + C.SIZES.bike[0]) / 2 + 0.4;
    if (this.nitro_on && touching && !(how && how.harm != null) && SMASHED.includes(v.kind)) {
      const side = v.x >= this.x ? 1 : -1;
      this.nitro = Math.max(0, this.nitro - NITRO.ram);
      this.hurt = Math.max(this.hurt, 0.45);             // (time to get clear of the wreck)
      v.vx = side * 3; v.hit_this_ram = true;
      if (v.kind === "rogue") { v.state = "back"; v.timer = 1.4; v.move = null; this.damage(v, 1); }
      else if (v.kind === "barrier") { this.vehicles = this.vehicles.filter((o) => o !== v); this.burst(v.x, v.y, 18); this.events.push(["thud", v.x, "crash"]); this.earn(100); }
      else {
        this.wreck(v);
        if (v.kind === "car") { this.earn(150); this.gain("near"); }
      }
      this.hurt = Math.max(this.hurt, 0.45);
      this.shake = Math.max(this.shake, 0.5);
      this.say("SMASH!", { seconds: 0.9 });
      return;
    }
    this.nitro_on = false;
    this.end_combo();
    return old(v, how);
  });

  // --- the Cadillac ----------------------------------------------------------------------------------
  // A hit that leaves it running.
  G.damage = function (v, n) {
    if (v.wrecked || v.guard > 0) return;
    v.guard = BOSS.guard; v.hp -= n;
    if (v.hp <= 0) { v.hp = 0; this.wreck(v); return; }
    this.burst(v.x, v.y, 14);
    this.events.push(["hit", v.x, "clang"]);
  };
  wrap(G, "send", function (old, kind) {
    old(kind);
    if (kind !== "rogue") return;
    const v = this.vehicles[this.vehicles.length - 1];
    v.hp = v.full = BOSS.hp[this.difficulty] || 6;
    v.next_move = this.rng.uniform(...BOSS.first);
  });
  wrap(G, "wreck", function (old, v) {
    // (one bomb, or one shove into the wall, is no longer the end of it)
    if (v.kind === "rogue" && !v.wrecked && v.hp > 0) { this.damage(v, 2); return; }
    const fresh = !v.wrecked;
    old(v);
    if (v.kind !== "rogue" || !fresh || !v.wrecked) return;
    this.count("boss");
    this.health = Math.min(this.max_health, this.health + 1);
    this.nitro = 1;
    for (const k of Object.keys(this.ammo)) this.ammo[k] = Math.min(C.AMMO_MAX[k] ?? C.AMMO_MAX, this.ammo[k] + 1);
    for (const o of this.vehicles.filter((o) => o.kind === "ghost")) this.vanish(o, { quiet: true });
    this.say("A HEART, A BOMB, OIL, AN EMP AND NITRO", { seconds: 2.4 });
  });
  // Its own move once it has been hurt: it overtakes, sits in front of the bike, and stands on the brakes.
  wrap(G, "hunt", function (old, v, dt) {
    if (v.kind !== "rogue") return old(v, dt);
    v.guard = Math.max(0, (v.guard || 0) - dt);
    v.full = v.full || v.hp;
    if (v.hp <= v.full / 2 && this.rng.random() < dt * 7) this.sparks.push([v.x, v.y + v.h * 0.4, this.rng.uniform(-0.4, 0.4), v.speed * 0.7, 0.5, "fire"]);
    if (v.stunned > 0 || v.state === "back" || v.state === "skid") v.move = null;
    if (!v.move) {
      if (v.hp < v.full) v.next_move = (v.next_move ?? 4) - dt;
      if (v.next_move <= 0 && v.state === "chase" && v.y < this.y && this.y - v.y < 9 && this.dir > 0 && !this.under_at(this.y) && this.air <= 0 && !this.top && this.turning <= 0) {
        v.next_move = this.rng.uniform(...BOSS.every);
        v.move = { phase: "pass", t: 0, side: this.x > this.lanes / 2 ? -1 : 1 };
        v.prey = null; v.vx = 0; v.aiming = 0; v.rounds = 0;
      } else return old(v, dt);
    }
    const m = v.move, x0 = v.x;
    m.t += dt;
    const go = (sp, a) => { v.speed += clamp(sp - v.speed, -a * dt, a * dt); };
    const slide = (x, s) => { v.x += clamp(clamp(x, 0.4, this.lanes - 0.4) - v.x, -s * dt, s * dt); };
    if (m.phase === "pass") {
      go(this.speed + 8, 26); slide(this.x + m.side * 1.15, 4);
      if (v.y > this.y + 6) { m.phase = "front"; m.t = 0; this.say("BRAKE TEST: GET OUT OF ITS LANE!", { seconds: 1.3 }); this.events.push(["hiss", v.x, "lock"]); }
      else if (m.t > 4) v.move = null;
    } else if (m.phase === "front") {
      go(this.speed + (this.y + 7 - v.y) * 2, 20);
      if (m.t < 0.75) slide(this.x, 3.2);                // (and then it has chosen its lane)
      if (m.t > 1.15) { m.phase = "brake"; m.t = 0; this.events.push(["whistle", v.x, "screech"]); }
    } else {
      go(this.speed * 0.35, 30);
      if (this.rng.random() < dt * 30) this.sparks.push([v.x + (this.rng.random() < 0.5 ? -0.2 : 0.2), v.y - v.h / 2, 0, v.speed * 0.4, 0.35, "spark"]);
      if (v.y < this.y - 2.5) {
        v.move = null; v.state = "back"; v.timer = 1.0;
        if (this.hurt <= 0) { this.earn(300); this.gain("near"); this.say("DODGED THE BRAKE TEST!  +" + 300 * this.multiplier(), { seconds: 1.3 }); }
      } else if (m.t > 3) v.move = null;
    }
    v.lat = dt > 0 ? (v.x - x0) / dt : 0;
  });

  // --- the picture -----------------------------------------------------------------------------------
  // A trick turns the bike about its own middle.
  wrap(R, "bike_frame", function (old, g) {
    const b = old(g), k = g.trick;
    if (!k || this.view === "first") return b;
    const s = clamp(k.t / k.time, 0, 1), a = 2 * Math.PI * s * s * (3 - 2 * s), c = Math.cos(a), n = Math.sin(a);
    const F = b.F, mid = at(F, 0, 0.55, 0);
    let { r, u, f } = F;
    if (k.kind === "roll") { const q = n * k.side; [r, u] = [sub(scale(r, c), scale(u, q)), add(scale(u, c), scale(r, q))]; }
    else [f, u] = [add(scale(f, c), scale(u, n)), sub(scale(u, c), scale(f, n))];
    return { ...b, F: { ...F, r, u, f, o: sub(mid, scale(u, 0.55)) } };
  });
  wrap(R, "build_bike", function (old, g, dt, paused) {
    old(g, dt, paused);
    if (!g.nitro_on || g.state !== "ride") return;
    const { F } = this.bike_frame(g), L = C.SIZES.bike[1] * D3.UNIT, tail = this.view === "first" ? null : -L * 0.46;
    if (tail != null) for (const sd of [-1, 1]) for (let k = 0; k < 13; k++) {
      const q = k / 13, w = 0.02 * q, j = Math.random();
      this.dot(at(F, sd * 0.09 + (Math.random() - 0.5) * w, 0.33 + (Math.random() - 0.5) * w, tail - q * (0.55 + 0.25 * j)),
        q < 0.25 ? [2.2, 2.8, 3.4] : [0.35, 0.9, 3.2], 0.13 * (1 - q * 0.6), (1 - q) * 0.85);
    }
    this.glow_quad(at(F, 0, 0.02, -L * 0.75), F, 0.9, 1.9, [0.3, 0.8, 2.6], 0.2);
    // (streaks of light running back past the bike)
    const go = (g.t * 34) % 6;
    for (let i = 0; i < 16; i++) {
      const sd = i % 2 ? 1 : -1, x = sd * (1.0 + ((i * 37) % 17) / 11), y = 0.25 + ((i * 53) % 19) / 12, z = 7 - ((i * 1.37 + go * 2.3) % 12);
      for (let k = 0; k < 6; k++) this.dot(at(F, x, y, z + k * 0.14), [0.7, 1.4, 2.4], 0.045, 0.32 * (1 - k / 6));
    }
  });
  wrap(R, "draw", function (old, g, how) {
    if (g.nitro_on && how.dt > 0 && this.cam && this.cam.fov) this.cam.fov += 13 * (1 - Math.exp(-how.dt * 4));      // (the road opens out)
    return old(g, how);
  });

  // --- on the screen ---------------------------------------------------------------------------------
  const FONT = "Menlo, Monaco, Consolas, monospace";
  function writer(ctx, S, touch) {
    return (text, x, y, col, align = "left", size = 1) => {
      ctx.font = `bold ${Math.round(S * size)}px ${FONT}`; ctx.textAlign = align; ctx.textBaseline = "top";
      ctx.shadowBlur = 0; ctx.strokeStyle = "rgba(0,8,6,0.85)"; ctx.lineWidth = Math.max(2.5, S * 0.24 * size); ctx.lineJoin = "round";
      ctx.strokeText(text, x, y);
      ctx.shadowColor = col; ctx.shadowBlur = touch ? 0 : 10; ctx.fillStyle = col;
      ctx.fillText(text, x, y);
      ctx.shadowBlur = 0;
    };
  }
  function bar(ctx, x, y, w, h, part, col, line) {
    ctx.fillStyle = "rgba(0,8,6,0.55)"; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = col; ctx.fillRect(x + 2, y + 2, Math.max(0, (w - 4) * clamp(part, 0, 1)), h - 4);
    ctx.strokeStyle = line; ctx.lineWidth = 1; ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
  }
  function extras(ctx, g, { w, h, touch }) {
    const S = Math.max(11, Math.min(18, Math.round(w / 95))), pad = S, right = w - pad, put = writer(ctx, S, touch);
    // nitro, under the score
    const y = pad + S * 7.6, bw = S * 9;
    const ready = g.nitro >= NITRO.least;
    put("nitro", right - bw - S * 0.6, y - S * 0.1, g.nitro_on ? "#ffffff" : ready ? "#58b7ff" : "#5f7f95", "right");
    bar(ctx, right - bw, y, bw, S * 0.8, g.nitro, g.nitro_on ? "#d8f1ff" : ready ? "#2f9bff" : "#35607f", "rgba(120,200,255,0.7)");
    // the combo, and how long it has left
    if (g.combo > 1 && g.state === "ride") {
      const m = g.multiplier(), col = ["#ffffff", "#ffffff", "#ffe27a", "#ffb03a", "#ff7a3a", "#ff4dd8"][m];
      put(`×${m}`, right, y + S * 1.5, col, "right", 1.9);
      put(`combo ${g.combo}`, right - S * 3.4, y + S * 2.1, col, "right", 0.85);
      bar(ctx, right - bw, y + S * 3.6, bw, S * 0.4, g.combo_left / COMBO.lasts, col, "rgba(255,255,255,0.25)");
    }
    // the stage's star
    const c = g.challenge;
    if (c && ["ride", "intro"].includes(g.state)) {
      const text = c.done ? `★ ${c.text}` : `☆ ${c.text}` + (c.need > 1 ? `  ${c.have}/${c.need}` : "");
      if (touch) put(text, right, y + S * 4.6, c.done ? "#ffd35c" : "#b9ffd6", "right", 0.9);
      else put(text, pad, pad + S * 3.1, c.done ? "#ffd35c" : "#b9ffd6");
    }
    // the Cadillac's health
    const boss = g.dir > 0 && g.state === "ride" && g.vehicles.find((v) => v.kind === "rogue" && !v.wrecked);
    if (boss) {
      const full = boss.full || boss.hp, W = Math.min(w * 0.28, 380), x = w / 2 - W / 2, y0 = pad + S * 2.6;
      put(g.name_of("rogue"), w / 2, y0 - S * 1.3, boss.guard > 0 ? "#ff8080" : "#ffffff", "center", 0.95);
      bar(ctx, x, y0, W, S * 0.8, boss.hp / full, boss.hp <= full / 3 ? "#ff3b4f" : boss.guard > 0 ? "#ffb0b0" : "#e9f1ff", "rgba(255,255,255,0.8)");
      ctx.fillStyle = "rgba(0,8,6,0.8)";
      for (let i = 1; i < full; i++) ctx.fillRect(x + W * i / full - 1, y0 + 2, 2, S * 0.8 - 4);
    }
    // afterwards: how the ride went
    if (["wipeout", "delivered"].includes(g.state)) {
      if (!g.kept_best) {
        g.kept_best = true; g.best_before = Number(kept("mlo.real.best")) || 0;
        if (g.score > g.best_before && !g.practice) keep("mlo.real.best", g.score);
      }
      const won = new Set((kept("mlo.real.stars") || "").split(",").filter(Boolean)), y1 = h * 0.62;
      put(CHALLENGES.map((_, i) => (won.has(String(i + 1)) ? "★" : "☆")).join(" "), w / 2, y1, "#ffd35c", "center", 1.7);
      put(`best combo ${g.best_combo}    air tricks ${g.tricks}    stars this ride ${g.stars}`, w / 2, y1 + S * 2.8, "#d6ffe6", "center");
      if (!g.practice) put(g.score > g.best_before ? "YOUR BEST SCORE!" : `your best: ${g.best_before}`, w / 2, y1 + S * 4.6, g.score > g.best_before ? "#ffd35c" : "#9fcdb4", "center");
    }
  }

  // --- photo mode ------------------------------------------------------------------------------------
  const style = document.createElement("style");
  style.textContent = "body.photo #controls-open, body.photo #touch { display: none !important; } body.photo { cursor: grab; }";
  document.head.append(style);

  A.photo_mode = function (on) {
    if (on === !!this.photo || (on && this.view_kept)) return;
    if (on) {
      this.photo = { a: 2.5, up: 0.28, far: 3.4, fov: 40, was: this.paused, view: this.view, note: 0 };
      this.paused = true; this.view = "behind"; this.sounds.rest();
    } else {
      this.paused = this.photo.was; this.view = this.photo.view;
      this.renderer.look_from = null; this.photo = null; this.last = null;
      if (!this.paused) this.sounds.wake();
    }
    document.body.classList.toggle("photo", !!on);
  };
  A.photo_aim = function () {
    const p = this.photo, c = Math.cos(p.up);
    p.up = clamp(p.up, -0.12, 1.35); p.far = clamp(p.far, 1.3, 11);
    const eye = [Math.sin(p.a) * c * p.far, Math.max(0.12, 0.55 + Math.sin(p.up) * p.far), Math.cos(p.a) * c * p.far];
    this.renderer.look_from = { eye, look: [0, 0.55, 0], fov: p.fov };
  };
  A.photo_save = function () {
    this.renderer.canvas.toBlob((blob) => {
      if (!blob) return;
      const a = document.createElement("a"), url = URL.createObjectURL(blob);
      a.href = url; a.download = `mona-lisa-overdrive-${Date.now()}.png`;
      document.body.append(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
    }, "image/png");
    if (this.photo) this.photo.note = 90;
  };
  wrap(A, "key", function (old, e) {
    if (e.metaKey || e.ctrlKey || e.altKey) return old(e);
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key, p = this.photo;
    if (p) {
      e.preventDefault();
      if (k === "h" || k === "Escape" || k === "p") this.photo_mode(false);
      else if (k === "Enter" || k === "g") p.save = true;
      else if (k === "ArrowLeft") p.a -= 0.1; else if (k === "ArrowRight") p.a += 0.1;
      else if (k === "ArrowUp") p.up += 0.07; else if (k === "ArrowDown") p.up -= 0.07;
      else if (k === "z") p.far *= 0.92; else if (k === "x") p.far /= 0.92;
      return;
    }
    if (k === "h") { e.preventDefault(); if (this.game.state !== "wipeout") this.photo_mode(true); return; }
    // (held down, a key repeats itself: one press is one trick, one nitro)
    if (e.repeat && ["g", "Enter", "u"].includes(k)) { e.preventDefault(); return; }
    return old(e);
  });
  wrap(A, "restart", function (old) { if (this.photo) this.photo_mode(false); old(); this.game.practice = !!this.from; });
  wrap(A, "frame", function (old, now) {
    if (this.photo) this.photo_aim();
    old(now);
    if (this.lost || this.held) return;
    const ctx = this.ctx, w = this.overlay.clientWidth, h = this.overlay.clientHeight, touch = !!(this.touch && this.touch.on), p = this.photo;
    if (!p) { extras(ctx, this.game, { w, h, touch }); return; }
    if (p.save) { p.save = false; this.photo_save(); }       // (straight after drawing, while the picture is still there)
    ctx.clearRect(0, 0, w, h);
    const S = Math.max(11, Math.min(16, Math.round(w / 100)));
    writer(ctx, S, touch)(p.note > 0 ? "PICTURE SAVED" : "PHOTO MODE    drag or arrows: turn    wheel or z x: nearer, further    enter: save    h: back to the ride", w / 2, h - S * 2.2, p.note-- > 0 ? "#ffd35c" : "#d6ffe6", "center");
  });
  wrap(A, "run", function (old) {
    old();
    let from = null;
    const o = this.overlay;
    o.addEventListener("pointerdown", (e) => { if (this.photo) { from = [e.clientX, e.clientY]; o.setPointerCapture(e.pointerId); } });
    o.addEventListener("pointermove", (e) => {
      if (!this.photo || !from) return;
      this.photo.a += (e.clientX - from[0]) * 0.008; this.photo.up += (e.clientY - from[1]) * 0.006;
      from = [e.clientX, e.clientY];
    });
    for (const n of ["pointerup", "pointercancel"]) o.addEventListener(n, () => { from = null; });
    o.addEventListener("wheel", (e) => { if (this.photo) { e.preventDefault(); this.photo.far *= Math.exp(e.deltaY * 0.001); } }, { passive: false });
  });

  MR.extras = { NITRO, COMBO, TRICKS, BOSS, CHALLENGES };
})();
