"use strict";
// The other worlds of the ride as real places: the moon, Mars, Ponyland and Bosch's garden. Their scenery,
// their creatures and their skies, over the ones built in code (moon3d, mars3d, ponies3d, bosch3d), which stay
// as they were for whatever is not there or not ready. The models of a world are fetched when the ride comes
// near it (models/stages/*.js), one after another. Loaded last. ?plain shows the old ones.
(function () {
  const X = MR.chase3d;
  if (!X || !MR.tripo3d) return;
  const { at, add, scale, norm, frame, UNIT, LANE_W, ZERO, REGOLITH } = X, { shader, shader_soon, m4 } = MR.gl, { unpack, picture, bytes, VS, FS } = MR.tripo3d;
  const R = X.Renderer.prototype, PACKS = MR.stages = MR.stages || {}, { two_bones, KINDRED, QUAD_VS, chance } = X.colony;
  const asked = typeof location !== "undefined" ? new URLSearchParams(location.search) : new Map(), PLAIN = asked.has("plain");
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];

  // --- what each world needs -----------------------------------------------------------------------------------
  const CREATURES = ["alien", "brute", "predator"];
  const NEEDS = {
    moon: ["rover", "dome", "habitat", "stone", "solar", "garden", "dish", "tower", "rocket"],
    mars: ["rover", "alien", "brute", "predator", "mesa", "stone", "habitat", "dome", "plant", "solar", "garden", "tower", "rocket"],
    ponies: ["horse", "tree", "blossom", "wagon", "barn", "bale", "windmill"],
    bosch0: ["elephant", "giraffe", "tree", "unicorn", "boar", "monkey", "peacock", "fountain", "dragon", "palm"],
    bosch1: ["pig", "goat", "tree", "deer", "goldfinch", "strawberry", "camel", "pink tower", "blue fountain", "gold tower", "right globe", "red tower"],
    bosch2: ["mouse", "butterfly", "reader", "lizard", "nun", "drum", "bagpipe", "harp", "lute", "gurdy", "big fish", "ears", "tree"],
  };
  for (const p of [0, 1, 2]) NEEDS["bosch" + p].push("hydra", "pink", "knight", "leopard", "owl", "prince", "treeman", "elephant", "camel", "beast");      // (the hunters, and what pulls the carts)
  const key_of = (s) => (s && s.world === "bosch" ? "bosch" + (s.panel || 0) : s && s.world);
  const file = (key, n) => (key.startsWith("bosch") && n !== "tree" ? "b_" + n.replace(" ", "_") : n);
  const base = typeof document !== "undefined" && document.currentScript ? document.currentScript.src.replace(/js\/stages3d\.js.*$/, "models/stages/") : "";
  const fetched = {};
  const fetch_pack = (n) => (fetched[n] = fetched[n] || new Promise((ok) => {
    if (PACKS[n]) return ok(true);
    const s = document.createElement("script"); s.src = base + n + ".js"; s.onload = () => ok(!!PACKS[n]); s.onerror = () => { console.warn("no model", n); ok(false); }; document.head.appendChild(s);
  }));
  // What a world left behind is given back to the card's memory.
  R.leave_stages = function (keys) {
    const gl = this.gl, keep = new Set(keys.filter((k) => NEEDS[k]).flatMap((k) => NEEDS[k].map((n) => file(k, n))));
    for (const n in this.staged || {}) if (!keep.has(n)) {
      const m = this.staged[n]; m.maps.forEach((t) => gl.deleteTexture(t));
      for (const l of m.lods || [m]) { gl.deleteVertexArray(l.vao); (l.buffers || []).forEach((b) => gl.deleteBuffer(b)); }
      delete this.staged[n]; delete this.pack_ready[n]; delete fetched[n]; delete PACKS[n];
    }
    for (const k in this.stage_ready || {}) if (!keys.includes(k)) delete this.stage_ready[k];
  };
  const SIDES = { b_: [1024, 512, 512] };
  R.want_stage = function (world) {
    this.staged = this.staged || {}; this.stage_ready = this.stage_ready || {}; this.pack_ready = this.pack_ready || {};
    if (!NEEDS[world] || PLAIN || !base) return Promise.resolve();
    if (!this.stage_ready[world]) {                                                  // (its road and sky are compiled meanwhile)
      const place = world.replace(/\d$/, ""); if (this.begin_road) this.begin_road(place);
      const s = SKIES[place], all = this.stage_skies = this.stage_skies || {}; if (s && !all[s[0]]) all[s[0]] = shader_soon(this.gl, QUAD_VS, s[1]());
    }
    return this.stage_ready[world] = this.stage_ready[world] || (async () => {
      for (const n of NEEDS[world].map((k) => file(world, k))) {                      // (one at a time: a ride is going on)
        this.pack_ready[n] = this.pack_ready[n] || (async () => {                      // (two worlds share some, and may both be asked for at once)
          try { if (await fetch_pack(n)) this.staged[n] = CREATURES.includes(n) ? await body_of(this, n) : await unpack(this, n, PACKS, SIDES[n.slice(0, 2)]); PACKS[n] = null; } catch (e) { console.warn("model", n, e); }
        })();
        await this.pack_ready[n];
      }
    })();
  };
  const draw = R.draw;
  R.draw = function (g, ...rest) {
    const S = MR.chase.STAGES, now = g.stage || 0;
    this.want_jumper();
    const keys = [key_of(S[now]), key_of(S[now + 1])], all = keys.join();
    if (this.stage_keys !== all) { if (this.stage_keys) this.leave_stages(keys); this.stage_keys = all; }
    for (const k of keys) if (k) this.want_stage(k);
    return draw.call(this, g, ...rest);
  };

  // --- the light of each -------------------------------------------------------------------------------------------
  const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  const LIGHTS = {
    moon: { key: [3.1, 3.0, 2.85], up: [0.018, 0.024, 0.045], down: [0.085, 0.083, 0.078], horizon: [0.02, 0.022, 0.03], sun: norm([-0.72, 0.42, 0.4]), edge: [0.5, 1.1, 1.7] },
    mars: { key: [2.1, 1.8, 1.45], up: [0.44, 0.31, 0.21], down: [0.24, 0.13, 0.07], horizon: [0.52, 0.32, 0.18], sun: norm([-0.62, 0.45, 0.4]), edge: [1.5, 0.55, 0.12] },
    ponies: { key: [2.5, 2.25, 1.85], up: [0.24, 0.34, 0.52], down: [0.09, 0.12, 0.05], horizon: [0.55, 0.64, 0.72], sun: norm([-0.55, 0.62, 0.45]), edge: [0, 0, 0] },
    // (the garden's three panels: morning, noon, and the light of fires)
    bosch: [{ key: [1.7, 1.55, 1.2], up: [0.27, 0.3, 0.3], down: [0.13, 0.13, 0.06], horizon: [0.5, 0.5, 0.36], sun: norm([-0.5, 0.75, 0.4]), edge: [0, 0, 0] },
      { key: [1.85, 1.65, 1.3], up: [0.27, 0.3, 0.32], down: [0.14, 0.13, 0.06], horizon: [0.52, 0.5, 0.4], sun: norm([-0.5, 0.75, 0.4]), edge: [0, 0, 0] },
      { key: [1.5, 0.92, 0.52], up: [0.07, 0.07, 0.085], down: [0.2, 0.075, 0.025], horizon: [0.3, 0.12, 0.05], sun: norm([-0.55, 0.42, 0.5]), edge: [0, 0, 0] }],
  };
  R.light_of = function (world, _, g, { storm = 0, part = 0 } = {}) {
    if (PLAIN || !LIGHTS[world]) return null;
    if (world === "bosch") { const i = Math.min(1, Math.floor(part)), A = LIGHTS.bosch[i], B = LIGHTS.bosch[i + 1], t = Math.min(1, part - i), M = {}; for (const k in A) M[k] = mix(A[k], B[k], t); return M; }
    const L = LIGHTS[world];
    return storm > 0 && world === "mars" ? { ...L, key: mix(L.key, [0.95, 0.62, 0.38], storm * 0.85), horizon: mix(L.horizon, [0.3, 0.15, 0.07], storm) } : L;
  };
  R.fog_of = function (world, fog, storm = 0) { return PLAIN ? fog : world === "mars" ? mix([0.46, 0.29, 0.17], [0.34, 0.18, 0.092], storm) : world === "ponies" ? [0.5, 0.6, 0.7] : world === "moon" ? [0.004, 0.0045, 0.006] : fog; };

  // --- the skies ----------------------------------------------------------------------------------------------------
  const HEAD = `
    uniform mat4 u_inv; uniform vec3 u_eye; uniform vec3 u_ahead; uniform float u_time; uniform vec3 u_fog; uniform float u_fogd; uniform vec3 u_key; uniform float u_storm;
    in vec2 v_ndc; out vec4 o;
    uniform sampler2D u_noise;
    float sn(vec2 p) { vec2 i = floor(p), f = p - i; f = f * f * (3.0 - 2.0 * f); return textureLod(u_noise, (i + f + 0.5) / 256.0, 0.0).r; }
    float fb(vec2 p) { float v = 0.0, k = 0.5; mat2 m = mat2(0.8, 0.6, -0.6, 0.8); for (int i = 0; i < 6; i++) { v += k * sn(p); p = m * p * 2.03 + 7.3; k *= 0.5; } return v; }
    // The same round the horizon, at a (without a seam where it comes round), f times finer, at height h.
    vec2 ring(float a, float f, float h) { return vec2(sin(a), cos(a)) * f + vec2(h, h * 0.73 + 3.1); }
    vec3 look() { vec4 a = u_inv * vec4(v_ndc, -1.0, 1.0), b = u_inv * vec4(v_ndc, 1.0, 1.0); return normalize(b.xyz / b.w - a.xyz / a.w); }
`;
  const MOON_FS = (earth) => HEAD + earth + `
    void main() {
      vec3 dir = look(), right = vec3(-u_ahead.z, 0.0, u_ahead.x), c = vec3(0.0008, 0.001, 0.0016); float e = dir.y;
      if (e < 0.0) c = mix(vec3(0.1, 0.098, 0.092), vec3(0.05, 0.049, 0.047), smoothstep(-0.01, -0.12, e));
      else {
        float band = dot(dir, normalize(vec3(0.45, 0.62, 0.35))), milky = exp(-band * band * 11.0), dust = fb(dir.xy * 4.0 + dir.z * 3.0);
        c += vec3(0.016, 0.017, 0.022) * milky * smoothstep(0.3, 0.75, dust) * 1.6;
        for (int k = 0; k < 2; k++) {
          float fine = k == 0 ? 170.0 : 380.0; vec3 q = dir * fine, cell = floor(q); float s = h3(cell + 400.0);
          c += mix(vec3(1.0, 0.82, 0.66), vec3(0.74, 0.85, 1.1), fract(s * 913.0)) * step(0.9965 - 0.004 * milky, s) * (0.05 + 1.1 * pow(fract(s * 5171.0), 7.0)) * smoothstep(0.32, 0.05, length(q - cell - 0.5));
        }
        vec3 ed = normalize(u_ahead + vec3(0.0, 0.27, 0.0) - right * 0.15), er = normalize(cross(ed, vec3(0.0, 1.0, 0.0))), eu = cross(er, ed);
        if (dot(dir, ed) > 0.0) {
          vec2 q = vec2(dot(dir, er), dot(dir, eu)) / 0.1; float r = length(q), w = 0.016;
          if (r < 1.6) {
            c = mix(c, vec3(0.0), smoothstep(1.02, 0.98, r));
            if (r > 0.98) c += vec3(0.08, 0.24, 0.6) * exp(-max(r - 1.0, 0.0) * 22.0) * smoothstep(-0.6, 0.9, dot(q / max(r, 1e-3), normalize(vec2(0.72, 0.42)))) * 0.6;
            if (r < 1.0 + w) c = mix(c, earth(q / max(1.0, r), u_time * 0.35) * 0.85, 1.0 - smoothstep(1.0 - w, 1.0 + w, r));
          }
        }
        float sun = dot(dir, u_key); c += vec3(9.0, 8.8, 8.4) * smoothstep(0.99988, 0.99994, sun) + vec3(0.5, 0.49, 0.47) * pow(max(sun, 0.0), 2600.0) + vec3(0.03) * pow(max(sun, 0.0), 60.0);
        // two ranges of old round mountains, in hard sunlight
        float az = atan(dir.x, dir.z);
        for (int k = 0; k < 2; k++) {
          float f = k == 0 ? 3.0 : 5.0, tall = k == 0 ? 0.085 : 0.045, a = az + float(k) * 2.1, d = 0.004;
          float h = tall * (0.12 + fb(ring(a, f, float(k) * 9.0)) * fb(ring(a, f * 0.37, 4.0)) * 2.6), h1 = tall * (0.12 + fb(ring(a + d, f, float(k) * 9.0)) * fb(ring(a + d, f * 0.37, 4.0)) * 2.6);
          if (e < h) {
            float t = 1.0 - e / h; vec2 p = ring(a, f * 3.0, e * f * 5.0); float rough = fb(p) - fb(p + vec2(0.13, -0.1)), lit = clamp(0.42 + (h1 - h) / d * 1.6 * sign(sin(az - atan(u_key.x, u_key.z))) + rough * 4.2, 0.0, 1.0);
            c = vec3(0.155, 0.152, 0.145) * (k == 0 ? 0.62 : 0.85) * lit * lit * (0.75 + 0.5 * fb(p * 2.3)) + 0.0015;
          }
        }
      }
      o = vec4(c, 1.0);
    }`;
  const MARS_FS = HEAD + `
    float mesa(float a, float seed, float tall) { float w = fb(ring(a, 1.7, seed)), top = smoothstep(0.42, 0.5, w) * 0.62 + smoothstep(0.55, 0.6, w) * 0.38; return tall * (0.1 + 0.16 * fb(ring(a, 4.0, seed + 3.0)) + top * (0.86 + 0.14 * fb(ring(a, 23.0, seed)))); }
    void main() {
      vec3 dir = look(); float e = dir.y, az = atan(dir.x, dir.z); vec3 c = u_fog;
      if (e >= 0.0) {
        c = mix(vec3(0.56, 0.36, 0.215), vec3(0.3, 0.185, 0.115), smoothstep(0.0, 0.28, e)); c = mix(c, vec3(0.13, 0.08, 0.055), smoothstep(0.2, 0.9, e));
        float veil = fb(ring(az, 1.6, e * 9.0 + u_time * 0.004)) * 0.6 + fb(ring(az, 4.0, e * 21.0 + 5.0 - u_time * 0.006)) * 0.4; c *= 0.86 + 0.3 * veil; c += vec3(0.09, 0.07, 0.055) * smoothstep(0.55, 0.8, veil) * smoothstep(0.03, 0.2, e);
        float sun = dot(dir, u_key), off = acos(clamp(sun, -1.0, 1.0));                         // (on Mars the sky is blue only round the sun)
        c += vec3(0.24, 0.3, 0.38) * exp(-off * 7.0) + vec3(0.6, 0.66, 0.72) * exp(-off * off * 260.0); c = mix(c, vec3(4.2, 4.1, 3.9), smoothstep(0.0125, 0.0105, off) * (1.0 - u_storm));
        for (int k = 0; k < 3; k++) {
          float s = float(k), h = mesa(az * (1.0 + s) + s * 2.0, 3.0 + s * 11.0, 0.16 - 0.045 * s) + 0.004;
          if (e < h) {
            float t = e / max(h, 1e-3), layer = fb(ring(az, 5.0, e * 260.0)) * 0.6 + fb(ring(az, 70.0, e * 30.0)) * 0.4;
            vec3 rock = mix(vec3(0.2, 0.088, 0.045), vec3(0.33, 0.155, 0.08), layer) * (0.55 + 0.75 * fb(ring(az, 40.0, e * 40.0 + s)));
            c = mix(rock, vec3(0.5, 0.31, 0.18), clamp(0.72 - 0.17 * s + 0.35 * (1.0 - t), 0.0, 0.96));
          }
        }
        c = mix(c, u_fog, exp(-e * 45.0) * 0.75);
      }
      float blown = 0.62 + 0.5 * fb(ring(az + u_time * 0.18, 6.0, e * 8.0)) + 0.3 * fb(ring(az + u_time * 0.15, 21.0, e * 23.0));
      c = mix(c, u_fog * blown * 1.15, u_storm * (e < 0.0 ? 0.3 : 0.96 - 0.2 * smoothstep(0.2, 0.9, e)));
      o = vec4(c, 1.0);
    }`;
  const MEADOW_FS = HEAD + `
    vec3 bow(float b) { return clamp(vec3(smoothstep(2.4, 4.2, b) + 0.35 * smoothstep(1.0, 0.0, b), smoothstep(0.8, 2.6, b) * smoothstep(5.8, 3.6, b), smoothstep(3.0, 1.2, b)), 0.0, 1.0); }
    void main() {
      vec3 dir = look(), right = vec3(-u_ahead.z, 0.0, u_ahead.x); float e = dir.y, az = atan(dir.x, dir.z); vec3 c = u_fog;
      if (e >= 0.0) {
        c = mix(vec3(0.46, 0.6, 0.76), vec3(0.17, 0.35, 0.66), smoothstep(0.0, 0.3, e)); c = mix(c, vec3(0.055, 0.16, 0.44), smoothstep(0.22, 0.85, e));
        float off = acos(clamp(dot(dir, u_key), -1.0, 1.0)); c += vec3(0.5, 0.42, 0.28) * exp(-off * 4.0) * 0.5 + vec3(1.0, 0.9, 0.7) * exp(-off * off * 120.0) * 0.6;
        // cumulus: seen from below, on a layer, their tops in the sun and their feet in shade
        float r = acos(clamp(dot(dir, normalize(u_ahead + right * 0.22 - vec3(0.0, 0.12, 0.0))), -1.0, 1.0)), band = (r - 0.46) / 0.0125, arc = smoothstep(-0.6, 1.2, band) * smoothstep(6.6, 4.8, band);
        c += bow(clamp(band, 0.0, 6.0)) * arc * 0.13;
        vec2 p = dir.xz / (e + 0.09) * 0.62 + vec2(u_time * 0.006, 0.0); float d = fb(p * 1.25) + 0.42 * fb(p * 4.6 + 3.0) - 0.21, sunny = fb((p + u_key.xz * 0.13) * 1.25) + 0.42 * fb((p + u_key.xz * 0.09) * 4.6 + 3.0) - 0.21;
        float in_ = smoothstep(0.5, 0.66, d), thick = smoothstep(0.52, 0.85, d);
        vec3 cloud = mix(vec3(1.0, 0.98, 0.94) * 1.05, vec3(0.42, 0.48, 0.57), clamp(thick * 0.75 + (sunny - d) * 2.8, 0.0, 1.0)); cloud = mix(vec3(0.62, 0.7, 0.8), cloud, smoothstep(0.02, 0.2, e)); c = mix(c, cloud, in_ * smoothstep(0.0, 0.07, e) * 0.95);
        // hills behind hills, woods along them, paler the farther
        for (int k = 0; k < 3; k++) {
          float s = float(k), h = (0.1 - 0.027 * s) * (0.25 + fb(ring(az, 1.4 + s, 3.0 + s * 5.0)) * 1.15);
          float trees = 0.006 * smoothstep(0.45, 0.6, fb(ring(az, 6.0, s * 3.0 + 1.0))) * (0.5 + sn(ring(az, 210.0, s))) * (0.5 + s * 0.5);
          if (e < h + trees) {
            float wood = smoothstep(0.47, 0.55, fb(ring(az, 9.0, e * 60.0 + s * 4.0))) + step(h, e); vec3 land = mix(vec3(0.13, 0.19, 0.055), vec3(0.03, 0.06, 0.022), clamp(wood, 0.0, 1.0)) * (0.8 + 0.6 * fb(ring(az, 60.0, e * 240.0)));
            land = mix(land, vec3(0.24, 0.21, 0.09), smoothstep(0.6, 0.66, sn(vec2(floor(az * 13.0), floor(e * 90.0) + s))) * (1.0 - clamp(wood, 0.0, 1.0)) * 0.7);
            c = mix(land * 1.35, vec3(0.42, 0.55, 0.69), 0.78 - 0.24 * s);
          }
        }
        c = mix(c, u_fog, exp(-e * 70.0) * 0.4);
      }
      o = vec4(c, 1.0);
    }`;
  const make_models = R.make_models;
  R.make_models = function () {
    make_models.call(this);
  };
  const SKIES = {}, sky = (name, world, which) => {                                       // (made when that world is first drawn)
    const old = R[name]; SKIES[world] = [name, which];
    R[name] = function (vp, eye, fog, fogd, t, storm = 0) {
      if (PLAIN) return old.call(this, vp, eye, fog, fogd, t, storm);
      const gl = this.gl, all = this.stage_skies = this.stage_skies || {}, P = all[name] = !all[name] ? shader(gl, QUAD_VS, which()) : all[name].made ? shader(gl, all[name]) : all[name], u = P.u, f = (this.leg && this.leg.f) || [0, 0, -1];
      if (this.noise_sheet) this.noise_sheet();
      gl.useProgram(P.p); gl.uniform1i(u.u_noise, 9); gl.uniformMatrix4fv(u.u_inv, false, m4.invert(vp));
      for (const [k, v] of [["eye", eye], ["ahead", f], ["fog", fog], ["key", (LIGHTS[this.world] || LIGHTS.moon).sun]]) if (u["u_" + k]) gl.uniform3fv(u["u_" + k], v);
      for (const [k, v] of [["fogd", fogd], ["time", t], ["storm", storm]]) if (u["u_" + k]) gl.uniform1f(u["u_" + k], v);
      gl.depthMask(false); gl.bindVertexArray(this.skyquad); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.depthMask(true);
    };
  };
  sky("draw_moon_sky", "moon", () => MOON_FS(X.colony.EARTH)); sky("draw_mars_sky", "mars", () => MARS_FS); sky("draw_pony_sky", "ponies", () => MEADOW_FS);

  // --- the scenery --------------------------------------------------------------------------------------------------
  // For each piece built in code, the real one: k more or less than its own size, dy up, yaw round.
  const THERE = { dome: { sunk: 0.6 }, garden: { sunk: 0.5 }, habitat: { sunk: 0.25 }, dish: { sunk: 0.2 }, solar: { sunk: 0.3 }, tower: { sunk: 0.4 }, rocket: { sunk: 0.3 }, mesa: { k: 1.12, dy: -0.12, sunk: 1.2 }, plant: { sunk: 0.05 }, rock: { pack: "stone", k: 1.0, dy: -0.45 }, barn: {}, windmill: {}, tree: { dy: -0.03 }, blossom: {}, bale: {}, wagon: { yaw: 0 } };
  const model = R.model;
  R.model = function (name, make) { const m = model.call(this, name, make); if (!m.name) m.name = name; return m; };
  const stand = R.stand;
  R.stand = function (m, F, o = {}) {
    const T = !m.real && THERE[m.name], S = T && this.moon && this.staged && this.staged[T.pack || m.name];
    if (m.name === "cart wheel" && this.staged && this.staged.wagon && this.world) return;                     // (the wagon has its own)
    if (m.name === "hay" && this.staged && this.staged.bale) { for (const [x, y, z, w] of [[0, 0, 0, 0.1], [0.74, 0, 0.1, -0.2], [0.37, 0.6, 0.05, 0.4]]) this.stand_real(this.staged.bale, frame(at(F, x * (o.k || 1), y * (o.k || 1), z * (o.k || 1)), F.f, { yaw: w }), { L: 0.6 * (o.k || 1), floor: F.o[1] - 1 }); return; }
    if (!S) return stand.call(this, m, F, o);
    const k = (o.k || 1) * (T.k || 1), G = { ...F, o: add(F.o, scale(F.u, (T.dy || 0) * k - (T.sunk || 0))) };
    if (S.name === "blossom") { S.info.key = 4; S.info.near = 12; } else if (S.name === "stone") S.info.key = 3;                                          // (the same stones, red on Mars)
    this.stand_real(S, G, { L: S.size[2] * k, paint: S.name === "blossom" ? [1, 1, 1] : S.name !== "stone" ? undefined : this.world === "mars" ? [0.95, 0.44, 0.26] : [1, 1, 1], on: o.on ?? 1, floor: o.floor ?? F.o[1] });
    // the ground under it is dark, and longer away from the sun
    if (k > 0.5 && this.stage_light && Math.hypot(F.o[0] - this.eye[0], F.o[2] - this.eye[2]) < 90) {
      const s = this.stage_light.sun, l = norm([-s[0], 0, -s[2]]), h = Math.min(S.size[1], 2.6) * k, w = Math.max(S.size[0], S.size[2]) * k;
      if (m.name !== "bale" && m.name !== "wagon") this.shadow(add(F.o, add([0, 0.05, 0], scale(l, h * 0.45))), frame(F.o, l), w * 1.15, w * 1.1 + h * 0.8, 0.62);
    }
  };

  // The moon's cars.
  const car_model = R.car_model;
  R.car_model = function (g, v, F, W, L, paint, kind, flash, burnt = false) {
    const m = (this.world === "moon" || this.world === "mars") && kind === "car" && this.staged && this.staged.rover;
    if (!m) return car_model.call(this, g, v, F, W, L, paint, kind, flash, burnt);
    this.stand_real(m, F, { W: W * 1.12, L, H: L / m.size[2] * m.size[1], on: burnt ? 0 : 1, roll: v.y * UNIT * 0.3 });
    if (burnt) return;
    for (const s of [-1, 1]) { this.dot(at(F, s * W * 0.17, 0.36, L * 0.49), [1.5, 1.5, 1.45], 0.2, 0.5); this.dot(at(F, s * W * 0.2, 0.52, -L * 0.42), [2, 0.1, 0.05], 0.2, 0.5); this.glow_quad(at(F, s * W * 0.3, 0.012, -L / 2 - 0.5), F, 0.16, 1.0, [1, 0.05, 0.03], 0.16); }
    this.glow_quad(at(F, 0, 0.01, L / 2 + 1.7), F, W * 1.2, 3.4, [0.85, 0.95, 1.0], 0.14);
    if (v.blink > 0 && Math.floor(v.blink * 4) % 2) this.dot(at(F, ((v.next_lane + 0.5 > v.x ? 1 : -1) * (v.oncoming ? -1 : 1)) * W * 0.42, 0.5, -L * 0.4), [2.5, 1.2, 0.1], 0.4, 0.8);
  };

  // --- the ponies ----------------------------------------------------------------------------------------------------
  const HORSE = { hip: 0.56, knee: 0.3, front: 0.27, back: -0.33, wide: 0.24, pair: 0.12 }, HIDES = { cream: 1, pink: 1 };
  const build_pony = R.build_pony;
  R.build_pony = function (F, o) {
    const m = this.staged && this.staged.horse;
    if (!m || (this.world !== "ponies" && this.world !== "bosch")) return build_pony.call(this, F, o);
    const { paint, k = 1, step = 0, pose = "run", lean = 0, wear = null, horned = false } = o, turn = step * Math.PI * 2, run = pose === "run", dizzy = pose === "dizzy", graze = pose === "graze", K = k * 1.02;
    const G = frame(at(F, 0, (run ? 0.05 + 0.05 * Math.sin(turn) : 0) * k, 0), F.f, { pitch: dizzy ? 0.42 : run ? 0.1 * Math.sin(turn + 1.1) : 0, roll: lean + (dizzy ? 0.08 * Math.sin(turn) : 0) });
    const nod = graze ? 1.02 + 0.05 * Math.sin(turn * 2) : run ? 0.1 + 0.09 * Math.sin(turn + 2.4) : 0.35 + 0.12 * Math.sin(turn);
    m.info.key = 3;
    this.stand_real(m, G, { L: m.size[2] * K, paint: paint.map((c) => 0.06 + 1.25 * c), floor: F.o[1] - 0.12, walk: { ...HORSE, step, amp: run ? 0.62 : dizzy ? 0.05 : 0.0001, nod } });
    // (where its head is, for what it wears)
    const z1 = HORSE.front, y1 = HORSE.hip * 1.35, c = Math.cos(nod), s = Math.sin(nod), on = (y, z) => { const a = y - y1, b = z - z1; return at(G, 0, (y1 + c * a - s * b) * K, (z1 + s * a + c * b) * K); };
    const H = { ...frame(on(0.5, 0.36), G.f, { pitch: Math.asin(Math.max(-1, Math.min(1, G.f[1]))) - nod * 0.6 }) }, put = (n, P, kk = k) => stand.call(this, this.model(n), P, { k: kk, floor: F.o[1] });
    if (wear === "police") put("cap", { ...H, o: on(0.99, 0.43) }, k * 0.8);
    if (horned) put("horn", { ...frame(on(0.9, 0.5), G.f, { pitch: -0.55 - nod }) }, k * 0.95);
    return H;
  };

  // --- the creatures of Mars: skinned, their bones from where they run ---------------------------------------------
  const N = 17, SKINNED = VS.slice(0, VS.indexOf("    in vec3 a_pos;")).replace("uniform mat4 u_m;", `uniform vec4 u_b[${N * 3}];`) + `
    in vec3 a_pos; in vec3 a_nrm; in vec2 a_uv; in uvec4 a_joint; in vec4 a_weight;
    out vec3 v_pos; out vec3 v_nrm; out vec2 v_uv; out vec3 v_own; out float v_rim;
    void main() {
      vec4 p = vec4(u_low + a_pos * u_size, 1.0), r0 = vec4(0.0), r1 = vec4(0.0), r2 = vec4(0.0); v_rim = 0.0;
      for (int i = 0; i < 4; i++) { int j = int(a_joint[i]) * 3; float w = a_weight[i]; r0 += u_b[j] * w; r1 += u_b[j + 1] * w; r2 += u_b[j + 2] * w; }
      float s = max(dot(a_weight, vec4(1.0)), 1e-4);
      v_pos = vec3(dot(r0, p), dot(r1, p), dot(r2, p)) / s; v_nrm = vec3(dot(r0.xyz, a_nrm), dot(r1.xyz, a_nrm), dot(r2.xyz, a_nrm)); v_uv = a_uv; v_own = a_pos;
      gl_Position = u_vp * vec4(v_pos, 1.0);
    }`;
  async function body_of(r, n, P = PACKS[n]) {
    const gl = r.gl, aniso = gl.getExtension("EXT_texture_filter_anisotropic");
    r.skinned = r.skinned || shader(gl, SKINNED, FS.replace("out vec4 o;", "out vec4 gl_out;").replace(/\bgl_out\b/g, "out_colour"));
    const maps = []; for (const k of ["albedo", "normal", "orm"]) { maps.push(await picture(gl, P[k], aniso, 0, true)); await new Promise((ok) => setTimeout(ok, 25)); }
    const vao = gl.createVertexArray(), v = gl.createBuffer(), i = gl.createBuffer(), idx = bytes(P.i), p = r.skinned.p;
    gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, v); gl.bufferData(gl.ARRAY_BUFFER, bytes(P.v), gl.STATIC_DRAW);
    const on = (a, size, type, off, whole) => { const l = gl.getAttribLocation(p, a); if (l < 0) return; gl.enableVertexAttribArray(l); if (whole) gl.vertexAttribIPointer(l, size, type, 24, off); else gl.vertexAttribPointer(l, size, type, true, 24, off); };
    on("a_pos", 3, gl.UNSIGNED_SHORT, 0); on("a_nrm", 3, gl.BYTE, 8); on("a_uv", 2, gl.UNSIGNED_SHORT, 12); on("a_joint", 4, gl.UNSIGNED_BYTE, 16, true); on("a_weight", 4, gl.UNSIGNED_BYTE, 20);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, i); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW); gl.bindVertexArray(null);
    PACKS[n] = null;
    return { maps, vao, buffers: [v, i], n: idx.length / (P.wide ? 4 : 2), type: P.wide ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT, low: P.low, size: P.size, bind: P.bind, info: P.info || {} };
  }
  const len = (a) => Math.hypot(...a), square = (v, y) => norm(sub(v, scale(y, dot(v, y)))), Z = [0, 0, 1];
  // Bone i: at rest its joint is at a, its own up u0 and front f0; now it is at G.
  function write(out, i, a, u0, f0, G, s) {
    const r0 = cross(u0, f0), u = norm(G.u), f = square(G.f, u), r = cross(u, f), M = [];
    for (let y = 0; y < 3; y++) { const row = [0, 1, 2].map((x) => (r[y] * r0[x] + u[y] * u0[x] + f[y] * f0[x]) * s); M.push(...row, G.o[y] - dot(row, a)); }
    out.set(M, i * 12);
  }
  const POSE = { alien: { tall: 1.78, lean: 0.5 }, brute: { tall: 2.05, lean: 0.42 }, predator: { tall: 2.0, lean: 0.36 } };
  const build_runner = R.build_runner;
  R.build_runner = function (F, name, step, o = {}) {
    const M = this.staged && this.staged[name];
    if (!M || !M.bind) return build_runner.call(this, F, name, step, o);
    const { on = 1, dead = false, limp = 0, lean = 0, reach = 0 } = o, Q = POSE[name], b = M.bind, s = Q.tall / 1.8, turn = step * Math.PI * 2, out = new Float32Array(N * 12), ankle = b.l.foot[1] * s;
    const l1 = len(sub(b.l.shin, b.l.thigh)) * s, l2 = len(sub(b.l.foot, b.l.shin)) * s, a1 = len(sub(b.l.fore, b.l.arm)) * s, a2 = len(sub(b.l.hand, b.l.fore)) * s, legs = l1 + l2, high = b.hip[1] * s;
    const G = dead ? frame(at(F, 0, 0.17 * s, 0), F.f, { pitch: -1.45 }) : frame(at(F, 0, high * (0.9 + 0.045 * Math.cos(turn * 2) - 0.1 * limp), -0.1 * s), F.f, { pitch: -Q.lean, roll: lean, yaw: 0 });
    const twist = (a) => { const c = Math.cos(a), q = Math.sin(a); return { o: G.o, u: G.u, r: add(scale(G.r, c), scale(G.f, -q)), f: add(scale(G.f, c), scale(G.r, q)) }; }, sway = dead ? 0 : 0.16 * Math.sin(turn), hips = twist(sway * 0.6), chest = twist(-sway);
    const Y = [0, 1, 0], here = (T, p) => at(T, (p[0] - b.hip[0]) * s, (p[1] - b.hip[1]) * s, (p[2] - b.hip[2]) * s);
    write(out, 0, b.hip, Y, Z, hips, s); write(out, 1, b.hip, Y, Z, G, s); write(out, 2, b.hip, Y, Z, chest, s);
    const neck = here(chest, b.neck), H = dead ? { ...G, o: neck } : frame(neck, F.f, { pitch: -0.1 + 0.05 * Math.sin(turn * 2) - 0.6 * limp, roll: lean + 0.5 * limp * Math.sin(this.time * 20) }), half = { o: neck, u: norm(add(H.u, chest.u)), f: norm(add(H.f, chest.f)) };
    write(out, 3, b.neck, Y, Z, half, s); const up_ = sub(b.head, b.neck); write(out, 4, b.neck, Y, Z, { ...H, o: add(neck, scale(H.f, 0)) }, s); void up_;
    for (const sd of [-1, 1]) {
      const B = sd > 0 ? b.l : b.r, first = sd > 0 ? 5 : 8, leg = sd > 0 ? 11 : 14;                                // (they look along z: their left is towards +x)
      const p = (((step + (sd > 0 ? 0.5 : 0)) % 1) + 1) % 1, hip = here(hips, B.thigh), sh = here(chest, B.arm), wide = Math.abs(B.thigh[0]) * s * 1.05;
      const rest = (p0, p1) => { const u = norm(sub(p0, p1)); return [u, square(Z, u)]; };
      let foot, way, grip, elbow, toe = F.f;
      if (dead) { foot = at(F, sd * 0.34 * s, 0.1, -0.9 * legs); way = F.r; grip = at(F, sd * 0.75 * s, 0.08, (0.75 + sd * 0.2) * s); elbow = F.u; }
      else {
        const down = p < 0.42, q = down ? p / 0.42 : (p - 0.42) / 0.58, z = down ? 0.5 - q : -0.5 + q * q * (3 - 2 * q), lift = down ? 0 : 0.45 * Math.sin(q * Math.PI) ** 0.8 * (1 - 0.35 * q);
        foot = at(F, sd * wide, ankle + lift * legs, (z * 1.05 * (1 - 0.6 * limp) - 0.06) * legs); way = add(F.f, scale(F.u, 0.3));
        const push = down ? Math.max(0, q - 0.55) * 1.4 : 0.63 * (1 - q); toe = norm(add(F.f, scale(F.u, -push)));
        const swing = Math.sin(turn + (sd > 0 ? 0 : Math.PI)), arm = a1 + a2;
        grip = add(sh, add(scale(F.f, arm * (0.42 + 0.42 * swing * (1 - reach) + 0.42 * reach)), add(scale(F.u, arm * (-0.52 + 0.24 * swing + 0.5 * reach)), scale(F.r, sd * arm * 0.12)))); elbow = add(scale(F.u, -0.8), add(scale(F.r, sd * 0.55), scale(F.f, -0.7)));
      }
      const L = [[B.thigh, B.shin], [B.shin, B.foot]], A = [[B.arm, B.fore], [B.fore, B.hand]];
      two_bones(F, hip, foot, l1, l2, way, (i, P) => { write(out, leg + i, L[i][0], ...rest(...L[i]), P, s); if (i) { const e = add(P.o, scale(norm(P.u), -l2)), u = norm(add([0, 1, 0], scale(sub(toe, F.f), -0.4))); write(out, leg + 2, B.foot, Y, Z, dead ? { ...P, o: e } : { o: e, u: square(u, toe), f: toe }, s); } });
      two_bones(F, sh, grip, a1, a2, elbow, (i, P) => { write(out, first + i, A[i][0], ...rest(...A[i]), P, s); if (i) write(out, first + 2, B.hand, ...rest(...A[1]), { ...P, o: add(P.o, scale(norm(P.u), -a2)) }, s); });
    }
    (this.crowd = this.crowd || []).push({ M, B: out, on, floor: dead ? F.o[1] - 9 : F.o[1] });
    return at({ ...H, o: neck }, 0, 0, 0);
  };
  // --- the jumper of the black cars: the ninja of The Fight, in the ride --------------------------------------------
  R.want_jumper = function () {
    if (this.jumper_asked || PLAIN || !base) return; this.jumper_asked = true;
    const s = document.createElement("script"); s.src = base.replace("stages/", "fighters/") + "ninja.js"; s.onload = () => { const P = MR.fighters && MR.fighters.Ninjutsu; if (P) body_of(this, "ninja", P).then((m) => { this.jumper = m; }, (e) => console.warn("model ninja", e)); }; document.head.appendChild(s);
  };
  const build_jumper = R.build_jumper;
  R.build_jumper = function (g, j, paused) {
    const M = this.jumper;
    if (!M || !M.bind) return build_jumper.call(this, g, j, paused);
    const b = M.bind, s = 1.32 / 1.8, base_ = this.P(g, j.x, j.y, j.h), fwd = scale(this.forward(g, j.y), g.dir || 1), fall = j.state === "fall", leap = j.state === "leap", k = fall ? j.t : 0, wild = Math.sin(this.time * 9 + j.x);
    const l1 = len(sub(b.l.shin, b.l.thigh)) * s, l2 = len(sub(b.l.foot, b.l.shin)) * s, a1 = len(sub(b.l.fore, b.l.arm)) * s, a2 = len(sub(b.l.hand, b.l.fore)) * s, legs = l1 + l2, arm = a1 + a2, foot0 = b.l.foot[1] * s, high = b.hip[1] * s;
    const F = fall ? frame(at({ o: base_, f: fwd, u: [0, 1, 0], r: cross([0, 1, 0], fwd) }, 0, 0.3, 0), fwd, { pitch: k * 8, roll: k * 5 }) : frame(base_, fwd), low = leap || fall ? 0.92 : 0.62;
    const G = frame(at(F, 0, high * low, leap ? 0 : -0.1), F.f, { pitch: leap ? -0.45 : fall ? 0.2 : -0.75 }), T = fall ? { ...G, u: F.u, f: F.f, r: F.r } : G, out = new Float32Array(N * 12), Y = [0, 1, 0], here = (p) => at(T, (p[0] - b.hip[0]) * s, (p[1] - b.hip[1]) * s, (p[2] - b.hip[2]) * s);
    for (const i of [0, 1, 2]) write(out, i, b.hip, Y, Z, T, s);
    const neck = here(b.neck), H = fall ? { ...T, o: neck } : frame(neck, F.f, { pitch: -0.05 });
    write(out, 3, b.neck, Y, Z, { o: neck, u: norm(add(H.u, T.u)), f: norm(add(H.f, T.f)) }, s); write(out, 4, b.neck, Y, Z, H, s);
    for (const sd of [-1, 1]) {
      const B = sd > 0 ? b.l : b.r, first = sd > 0 ? 5 : 8, leg = sd > 0 ? 11 : 14, hip = here(B.thigh), sh = here(B.arm), rest = (p, q) => { const u = norm(sub(p, q)); return [u, square(Z, u)]; };
      const foot = leap ? add(hip, add(scale(F.f, sd > 0 ? legs * 0.55 : -legs * 0.6), scale(F.u, -legs * (sd > 0 ? 0.45 : 0.62)))) : fall ? add(hip, add(scale(F.u, -legs * 0.7), scale(F.f, sd * legs * 0.4 * wild))) : at(F, sd * 0.17, foot0, sd > 0 ? 0.2 : -0.2);
      const grip = leap ? add(sh, add(scale(F.f, arm * (sd > 0 ? 0.75 : 0.35)), add(scale(F.u, arm * (sd > 0 ? 0.3 : 0.45)), scale(F.r, sd * arm * 0.35)))) : fall ? add(sh, add(scale(F.r, sd * arm * 0.7), scale(F.u, arm * 0.4 * wild))) : sd > 0 ? at(F, 0.2, 0.12, 0.42) : add(sh, add(scale(F.f, -arm * 0.35), scale(F.u, arm * 0.15)));
      const L = [[B.thigh, B.shin], [B.shin, B.foot]], A = [[B.arm, B.fore], [B.fore, B.hand]], toe = fall ? F.f : leap && sd < 0 ? norm(add(F.f, scale(F.u, -1))) : F.f;
      two_bones(F, hip, foot, l1, l2, add(F.f, scale(F.r, sd * 0.35)), (i, P) => { write(out, leg + i, L[i][0], ...rest(...L[i]), P, s); if (i) write(out, leg + 2, B.foot, Y, Z, { o: add(P.o, scale(norm(P.u), -l2)), u: square(F.u, toe), f: toe }, s); });
      two_bones(F, sh, grip, a1, a2, add(scale(F.u, -0.7), scale(F.r, sd * 0.6)), (i, P) => { write(out, first + i, A[i][0], ...rest(...A[i]), P, s); if (i) write(out, first + 2, B.hand, ...rest(...A[1]), { ...P, o: add(P.o, scale(norm(P.u), -a2)) }, s); });
    }
    (this.crowd = this.crowd || []).push({ M, B: out, on: 1, floor: base_[1] - 1 });
    let tr = this.jtrails.get(j); if (!tr) this.jtrails.set(j, (tr = []));
    if (!paused) { tr.push(add(base_, [0, 0.6, 0])); if (tr.length > 14) tr.shift(); }
    if (leap) tr.forEach((p, i) => this.dot(p, [2.6, 0.9, 0.15], 0.16, (i / tr.length) * 0.35));
    if (j.h > 0.05) this.shadow(this.P(g, j.x, j.y, 0.01), frame(this.P(g, j.x, j.y), this.forward(g, j.y)), 0.45, 0.6, 0.5);
  };

  const draw_models = R.draw_models;
  R.draw_models = function () {
    draw_models.call(this);
    const all = this.crowd, S = this.seen;
    if (!all || !all.length || !S || S.mirrored) return;
    const gl = this.gl, P = this.skinned, u = P.u;
    gl.useProgram(P.p); gl.uniformMatrix4fv(u.u_vp, false, S.vp);
    for (const k of ["eye", "fog", "light", "sun", "lamp", "lampd"]) if (u["u_" + k] && S[k]) gl.uniform3fv(u["u_" + k], S[k]);
    if (this.stage_light) gl.uniform3fv(u.u_light, this.stage_light.sun);
    this.stage_uniforms(u); gl.uniform1f(u.u_flip, 1); gl.uniform1f(u.u_film, S.film ? 1 : 0); gl.uniform1i(u.u_noise, 9); gl.uniform1f(u.u_time, S.time || 0); gl.uniform1f(u.u_fogd, S.fogd); gl.uniform1f(u.u_deep, S.deep); gl.uniform1f(u.u_day, S.day);
    gl.uniform1i(u.u_albedo, 0); gl.uniform1i(u.u_normal, 1); gl.uniform1i(u.u_orm, 2); gl.uniform3f(u.u_pivot, 0, -1, 0);
    for (const c of all) {
      const m = c.M; m.maps.forEach((t, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); });
      gl.uniform3fv(u.u_low, m.low); gl.uniform3fv(u.u_size, m.size); gl.uniform4fv(u.u_b, c.B); gl.uniform1f(u.u_on, c.on >= 1 ? 1 : c.on > 0.3 ? 1 : 0); gl.uniform1f(u.u_floor, c.floor); gl.uniform1f(u.u_most, m.info.metal ?? 0); gl.uniform4f(u.u_key, 0, m.info.coat ?? 0.3, 0, 1);
      gl.bindVertexArray(m.vao); gl.drawElements(gl.TRIANGLES, m.n, m.type, 0);
    }
    gl.bindVertexArray(null); for (const i of [2, 1, 0]) { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, null); }
    gl.useProgram(this.lit.p);
  };
  const build_ground = R.build_ground;
  R.build_ground = function (g) { this.crowd = []; return build_ground.call(this, g); };

  // --- Bosch's figures, out of the painting -------------------------------------------------------------------------
  // Where the painted ones stood as paper cut-outs, now they stand whole. [taller, turned]; walk: those with four legs.
  const FIGURES = { hedge: { pack: "tree", k: 1.15 }, wood: { pack: "tree", k: 1.1 } }, LEFT = new Set(["unicorn", "boar", "monkey", "leopard", "peacock", "deer", "giraffe", "bagpipe", "nun", "prince", "butterfly", "mouse", "lizard", "big fish"]);
  const STILL = new Set(["fountain", "dragon", "blue fountain", "pink tower", "right globe", "gold tower", "red tower", "palm", "wood", "hedge", "harp", "gurdy", "lute", "drum", "ears", "strawberry"]);
  const FOUR = { elephant: [0.42, 0.2, 0.24, -0.26], giraffe: [0.42, 0.22, 0.2, -0.22], unicorn: [0.45, 0.24, 0.22, -0.26], boar: [0.4, 0.2, 0.24, -0.26], camel: [0.46, 0.25, 0.22, -0.24], pig: [0.36, 0.18, 0.24, -0.26], goat: [0.42, 0.22, 0.22, -0.24], deer: [0.45, 0.24, 0.2, -0.24] };
  const cutout = R.cutout, build_painted = R.build_painted;
  R.build_painted = function (g, v) {
    this.going = { f: scale(this.forward(g, v.y), v.oncoming ? -1 : 1), step: (v.y * UNIT) / 1.7 * (v.oncoming ? -1 : 1), run: !(v.wrecked || v.stunned > 0) };
    const r = build_painted.call(this, g, v); this.going = null; return r;
  };
  R.cutout = function (name, p, high, o = {}) {
    const T = FIGURES[name] || {}, m = this.staged && this.staged[T.pack || "b_" + name.replace(" ", "_")];
    if (!m || o.ghost || o.paper) return cutout.call(this, name, p, high, o);
    const { flip = false, roll = 0, squash = 1 } = o, go = this.going, d = norm([this.eye[0] - p[0], 0, this.eye[2] - p[2]]), leg = this.leg ? this.leg.f : [0, 0, -1], H = high * (T.k || 1);
    let f;
    if (go && !STILL.has(name)) f = go.f;
    else { const right = LEFT.has(name) === flip ? 1 : -1, c = STILL.has(name) ? 0.05 : 0.95, b = scale(leg, -1); f = norm(add(scale(b, Math.cos(c)), scale([-b[2], 0, b[0]], Math.sin(c) * right))); void d; }
    const four = FOUR[name], F = frame(p, f, { roll: go && !go.run ? roll : roll * 0.6 }), L = H / m.size[1] * m.size[2];
    const h = m.size[1], z = m.size[2], walk = four ? { hip: four[0] * h, knee: four[1] * h, front: four[2] * z, back: four[3] * z, wide: 0.2 * z, pair: 0.25, step: go ? go.step : this.time * 0.1, amp: go && go.run ? 0.42 : 0.02, nod: 0 } : null;
    this.stand_real(m, F, { L, W: H / m.size[1] * m.size[0] / squash, H: H * squash, floor: p[1] - 0.2, walk });
  };
})();
