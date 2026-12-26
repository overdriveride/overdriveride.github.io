"use strict";
// Two bodies are never in the same place. The engine (fight.js) keeps the hips of its thin neon figures a hand's
// breadth apart, and lets them pass through each other in the air. Real bodies need room:
//   on the floor the engine itself keeps them further apart (as far as these two are thick);
//   what is left (a lean, a leap over the other, a throw) is seen to here: they give way, and their feet step after;
//   a blow ends on the skin and not in the middle of the body; and no arm or leg goes through the other one.
(function () {
  const { Pose, K, mix3, clamp01 } = MR.fightbody, { SmoothFight, FightRenderer } = MR.fight3d, F_ = MR.fight;
  const { add, sub, scale } = MR.chase3d;
  const Q = new URLSearchParams(typeof location === "undefined" ? "" : location.search);
  if (!MR.fightmotion || Q.has("merge")) return;                                 // (?merge: as it was before)
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = (a) => Math.hypot(a[0], a[1], a[2]);

  // --- in the engine ------------------------------------------------------------------------------------------
  const wide = (f) => (f.look && f.look.build) || 1;
  const room = (a, b) => 0.265 + 0.07 * (wide(a) + wide(b) - 2);                  // (hip to hip, in its units: 2.2 m each)
  const on_floor = (m) => m.at === "ground" && m.arc <= 0.05;
  const physics = SmoothFight.prototype.physics;
  SmoothFight.prototype.physics = function (dt) {
    physics.call(this, dt);
    const [a, b] = this.fighters, ma = a.plan[0] || a.cur, mb = b.plan[0] || b.cur;
    if (!on_floor(ma) || !on_floor(mb) || this.unseen(b) || this.unseen(a)) return;
    const da = a.doing === "down", db = b.doing === "down";
    if (da && db) return;
    const gap = b.x - a.x, want = room(a, b), way = gap >= 0 ? 1 : -1;
    if (Math.abs(gap) >= want) return;
    const push = (want - Math.abs(gap)) * Math.min(1, dt * 1.1) * way;
    if (da) b.shove(push); else if (db) a.shove(-push);                          // (who lies there is not pushed about)
    else { const left = a.shove(-push / 2), more = b.shove(push / 2 - left); if (more) a.shove(-more); }
  };

  // --- how thick somebody is, from the model itself -------------------------------------------------------------
  const PARTS = { trunk: [[0, 1, 2], "hip", "neck"], head: [[4], "skull", "skull"], thigh: [[11], "l.thigh", "l.shin"], shin: [[12], "l.shin", "l.foot"], fore: [[6], "l.fore", "l.hand"] };
  function girth(M, P) {
    if (M.girth) return M.girth;
    const raw = MR.fightreal.bytes(P.v), D = new DataView(raw.buffer), n = raw.length / 24, b = M.bind, at = (k) => k.split(".").reduce((o, q) => o[q], b), out = {};
    for (const [name, [bones, p, q]] of Object.entries(PARTS)) {
      const A = at(p), d = sub(at(q), A), l2 = dot(d, d) || 1e-9, far = [];
      for (let i = 0; i < n; i += 3) {
        let best = 0, w = -1; for (let j = 0; j < 4; j++) { const v = raw[i * 24 + 20 + j]; if (v > w) { w = v; best = raw[i * 24 + 16 + j]; } }
        if (!bones.includes(best)) continue;
        const v = [0, 1, 2].map((j) => M.low[j] + D.getUint16(i * 24 + j * 2, true) / 65535 * M.size[j] - A[j]), t = clamp01(dot(v, d) / l2), o = sub(v, scale(d, t));
        if (name === "trunk") { if (t > 0 && t < 1) far.push(Math.abs(o[2])); } else far.push(len(o));      // (the trunk: from front to back)
      }
      far.sort((x, y) => x - y); out[name] = far.length ? far[Math.floor(far.length * 0.6)] * b.s : 0.05;
    }
    return M.girth = out;
  }
  const PLAIN = { trunk: 0.12, head: 0.1, thigh: 0.075, shin: 0.05, fore: 0.04 };
  Pose.prototype.thick = function () {
    const M = this.real, P = M && MR.fighters && MR.fighters[this.f.style.name], g = M && (M.girth || (P && girth(M, P))) || PLAIN, k = this.k || 1;
    if (this.thick_of !== M || !this.R) {
      this.thick_of = M; const lim = (v, a, z) => Math.max(a, Math.min(z, v)) * k;
      this.R = { trunk: lim(g.trunk, 0.105, 0.24), head: lim(g.head, 0.085, 0.115), thigh: lim(g.thigh, 0.06, 0.12), shin: lim(g.shin, 0.04, 0.075), fore: lim(g.fore, 0.032, 0.055) };
    }
    return this.R;
  };

  // --- the shortest way between two bones -------------------------------------------------------------------------
  // [distance, from the second to the first, how far along the first]
  function between(p1, q1, p2, q2) {
    const d1 = sub(q1, p1), d2 = sub(q2, p2), r = sub(p1, p2), a = dot(d1, d1) + 1e-9, e = dot(d2, d2) + 1e-9, f = dot(d2, r), c = dot(d1, r), b = dot(d1, d2), n = a * e - b * b;
    let s = n > 1e-9 ? clamp01((b * f - c * e) / n) : 0, t = (b * s + f) / e;
    if (t < 0) { t = 0; s = clamp01(-c / a); } else if (t > 1) { t = 1; s = clamp01((b - c) / a); }
    const v = sub(add(p1, scale(d1, s)), add(p2, scale(d2, t)));
    return [len(v), v, s];
  }
  const core = (p) => { const J = p.J, R = p.thick(); return [[J.hip, J.neck, R.trunk], [J.head, J.head, R.head], [J.fl0, J.fl1, R.thigh], [J.bl0, J.bl1, R.thigh]]; };

  // A blow lands on the skin: the place meant for it, brought out of the other's body toward the one who strikes.
  Pose.prototype.skin = function (spot, from) {
    const o = this.rival;
    if (!o || !o.J || !o.J.hip) return spot;
    const d = sub(from, spot), l = len(d) || 1, u = scale(d, 1 / l);
    for (let i = 0; i < 4; i++) {
      let deep = 0;
      for (const [p, q, r] of core(o)) deep = Math.max(deep, r - 0.015 - between(spot, spot, p, q)[0]);
      if (deep < 0.004) break;
      spot = add(spot, scale(u, Math.min(deep * 1.1, 0.12)));
    }
    return spot;
  };

  // --- a picture's worth ------------------------------------------------------------------------------------------
  function two_bones(A, T, pole, a, b) {
    let d = sub(T, A), l = len(d) || 1e-6; const most = (a + b) * 0.998, u = scale(d, 1 / l);
    if (l > most) { l = most; T = add(A, scale(u, l)); }
    l = Math.max(l, Math.abs(a - b) + 0.02);
    const x = (a * a + l * l - b * b) / (2 * l), h = Math.sqrt(Math.max(0, a * a - x * x)), v = sub(pole, scale(u, dot(pole, u))), m = len(v);
    return [add(add(A, scale(u, x)), m > 1e-5 ? scale(v, h / m) : [0, h, 0]), T];
  }
  const high = (m) => m.at !== "ground" || m.arc > 0.08 || !!m.flip;
  // Is one of them on the way over or past the other?
  const passing = (f, o) => { const now = Math.sign(f.cur.x - o.x); return (high(f.plan[0] || f.cur) || high(f.cur)) && f.plan.slice(0, 5).some((m) => Math.sign(m.x - o.x) !== now); };

  FightRenderer.prototype.apart = function (fight, poses, dt) {
    const [A, B] = poses;
    A.rival = B; B.rival = A;
    for (const p of poses) p.off = p.off || [0, 0, 0];
    if (!A.real || !B.real || !A.mo || !B.mo || fight.unseen(A.f) || fight.unseen(B.f) || (A.gone || 0) >= 1 || (B.gone || 0) >= 1) { A.off = [0, 0, 0]; B.off = [0, 0, 0]; A.sep = null; return; }
    const S = A.sep = A.sep && A.sep.of === B ? A.sep : { of: B, x: 0, z: 0, side: 1 };
    // 1. the bodies: how much further apart they have to be, and which way
    let way = Math.sign(A.H[0] - B.H[0]) || 1, need = 0, free = 9, cross = 0;
    const a = core(A), b = core(B), over = passing(A.f, B.f) || passing(B.f, A.f), lying = A.f.doing === "down" || B.f.doing === "down";
    for (const [p, q, r] of a) for (const [u, v, o] of b) {
      const [d, n] = between(p, q, u, v), left = d - r - o + 0.01;
      free = Math.min(free, left);
      if (left >= 0) continue;
      // (as far along x, or to the side, as makes the two stand clear at this height)
      const across = r + o - 0.01, nx = n[0] * way, rest = Math.sqrt(Math.max(0, across * across - n[1] * n[1] - n[2] * n[2]));
      need = Math.max(need, Math.min(rest - nx, -left * 3));
      cross = Math.max(cross, Math.sqrt(Math.max(0, across * across - n[1] * n[1] - n[0] * n[0])) - n[2] * S.side);
    }
    // over or past each other: one goes by on the near side, the other on the far side, and they begin in good time
    const near = Math.abs(A.H[0] - B.H[0]) < 1.5, lane = over && near ? 1 : 0;
    if (lane && !S.lane) S.side = Math.abs(S.z) > 0.05 ? Math.sign(S.z) : high(A.f.plan[0] || A.f.cur) ? 1 : -1;
    S.lane = lane;
    const quick = 1 - Math.exp(-dt * 24), slow = 1 - Math.exp(-dt * 3.2);
    const full = (a[0][2] + b[0][2]) * 1.25;
    if (lane) S.z += (S.side * full - S.z) * (1 - Math.exp(-dt * 13));
    else if (need > 0 && (lying || Math.abs(S.z) > 0.12)) S.z += Math.min(0.09, Math.max(0, cross)) * S.side * quick;
    else if (free > 0.02) S.z -= Math.sign(S.z) * Math.min(Math.abs(S.z) * slow, free - 0.015);
    if (!lane && need > 0) { const more = Math.min(0.3, need) * quick; S.x += more * way; }
    else if (free > 0.02 || lane) S.x -= Math.sign(S.x) * Math.min(Math.abs(S.x) * slow, lane ? 1 : free - 0.015);
    S.x = Math.max(-0.7, Math.min(0.7, S.x)); S.z = Math.max(-0.8, Math.min(0.8, S.z));
    // (who lies or hangs in somebody's hands is the lighter one to move)
    const share = A.f.doing === "down" === (B.f.doing === "down") ? 0.5 : A.f.doing === "down" ? 0.65 : 0.35;
    A.off = [S.x * share, 0, S.z * share]; B.off = [-S.x * (1 - share), 0, -S.z * (1 - share)];
    // 2. arms and legs: out of the other's body
    const held = (p) => p.f.weapon === "katana" || p.f.weapon === "staff";
    for (const [p, o] of [[A, B], [B, A]]) {
      const J = p.J, R = p.thick(), body = core(o).slice(0, 2), out = p.out = p.out || {};
      const down = p.mo.feet || {};
      for (const l of ["fa", "ba", "fl", "bl"]) {
        const arm = l[1] === "a";
        if ((arm && held(p)) || (!arm && down[l])) { out[l] = null; continue; }
        const end = arm ? l + "2" : l + "a", r = arm ? R.fore : R.shin;
        if (!J[end]) continue;
        let give = [0, 0, 0];
        for (let i = 0; i < 2; i++) for (const [u, v, q] of body) {
          const [d, n, s] = between(add(J[l + "1"], scale(give, 0.4)), add(J[end], give), u, v), deep = r + q - 0.02 - d;
          if (deep > 0) give = add(give, scale(d > 1e-4 ? scale(n, 1 / d) : [Math.sign(J[l + "0"][0] - u[0]) || 1, 0, 0], deep / Math.max(0.45, s)));
        }
        const g = len(give); if (g > 0.32) give = scale(give, 0.32 / g);
        const was = out[l] || [0, 0, 0], k = 1 - Math.exp(-dt * (g > len(was) ? 45 : 14)), now = out[l] = mix3(was, give, k);
        if (len(now) < 0.004) continue;
        const a1 = len(sub(J[l + "1"], J[l + "0"])), b1 = len(sub(J[end], J[l + "1"])), T = add(J[end], now), pole = add(sub(J[l + "1"], mix3(J[l + "0"], J[end], 0.5)), scale(now, 0.3));
        const sole = arm ? null : sub(J[l + "2"], J[end]);
        [J[l + "1"], J[end]] = two_bones(J[l + "0"], T, pole, a1, b1);
        if (!arm) J[l + "2"] = add(J[end], sole);
      }
    }
  };
  MR.fightapart = { between, room, core };
})();
