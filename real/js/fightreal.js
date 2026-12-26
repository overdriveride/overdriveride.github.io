"use strict";
// The Fight with real-looking people: scanned-looking fighters made in Tripo 3D (models/fighters/*.js, packed
// for the web), their bones moved every frame by the joints of the fight's own engine
// (fightbody.js), so what hits what is exactly as it was. Soft shadows, skin and cloth. The arenas are in
// fightsets.js. Without a pack a fighter is drawn as the original draws it; ?plain shows them all so.
(function () {
  const { add, sub, scale, norm, crossv, ZERO } = MR.chase3d;
  const { m4, shader, Batch } = MR.gl;
  const { FightRenderer } = MR.fight3d;
  const { TEAM, Pose, colour, mix, mix3, clamp01 } = MR.fightbody;
  const R = FightRenderer.prototype, PACKS = (MR.fighters = MR.fighters || {});
  const PLAIN = typeof location !== "undefined" && new URLSearchParams(location.search).has("plain");
  const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = (a) => Math.hypot(a[0], a[1], a[2]);
  const smooth = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };

  // --- light, shared by the fighters and the arenas -------------------------------------------------------
  const LIGHT = `
    uniform vec3 u_eye; uniform vec3 u_key; uniform vec3 u_keyc; uniform vec3 u_sky; uniform vec3 u_gnd; uniform vec3 u_back; uniform vec3 u_fog; uniform float u_fogd;
    uniform vec4 u_lamp; uniform float u_dim; uniform float u_time;
    uniform highp sampler2DShadow u_sm; uniform mat4 u_smm;
    float shadow(vec3 p, vec3 n) {
      vec3 s = (u_smm * vec4(p + n * 0.018, 1.0)).xyz * 0.5 + 0.5;
      if (s.x < 0.0 || s.y < 0.0 || s.x > 1.0 || s.y > 1.0 || s.z > 1.0) return 1.0;
      float a = 0.0; s.z -= 0.0012;
      for (int i = -2; i <= 2; i++) for (int j = -2; j <= 2; j++) a += texture(u_sm, vec3(s.xy + vec2(i, j) * 0.0011, s.z));
      return a / 25.0;
    }
    vec3 gloss(vec3 n, vec3 V, vec3 L, vec3 c, vec3 f0, float a) {
      vec3 h = normalize(L + V); float nl = max(dot(n, L), 0.0), nh = max(dot(n, h), 0.0), nv = max(dot(n, V), 0.05), a2 = a * a, d = nh * nh * (a2 - 1.0) + 1.0;
      float k = (a + 1.0) * (a + 1.0) / 8.0, g = 1.0 / ((nl * (1.0 - k) + k) * (nv * (1.0 - k) + k));
      return c * nl * (f0 + (1.0 - f0) * pow(1.0 - max(dot(V, h), 0.0), 5.0)) * min(a2 / (d * d) * g * 0.25, 12.0);
    }`;

  // --- the people ------------------------------------------------------------------------------------------
  const N = 17;                                          // hips spine chest neck head, then (left, right): arm fore hand, thigh shin foot
  const SKIN_VS = `
    uniform mat4 u_vp; uniform vec4 u_b[${N * 3}]; uniform vec3 u_low; uniform vec3 u_size;
    in vec3 a_pos; in vec3 a_nrm; in vec2 a_uv; in uvec4 a_joint; in vec4 a_weight;
    out vec3 v_pos; out vec3 v_nrm; out vec2 v_uv; out vec3 v_own;
    void main() {
      vec4 p = vec4(u_low + a_pos * u_size, 1.0); vec4 r0 = vec4(0.0), r1 = vec4(0.0), r2 = vec4(0.0);
      for (int i = 0; i < 4; i++) { int j = int(a_joint[i]) * 3; float w = a_weight[i]; r0 += u_b[j] * w; r1 += u_b[j + 1] * w; r2 += u_b[j + 2] * w; }
      float s = max(dot(a_weight, vec4(1.0)), 1e-4);
      v_pos = vec3(dot(r0, p), dot(r1, p), dot(r2, p)) / s; v_nrm = vec3(dot(r0.xyz, a_nrm), dot(r1.xyz, a_nrm), dot(r2.xyz, a_nrm)); v_uv = a_uv; v_own = p.xyz;
      gl_Position = u_vp * vec4(v_pos, 1.0);
    }`;
  const SKIN_FS = LIGHT + `
    uniform sampler2D u_albedo; uniform sampler2D u_normal; uniform sampler2D u_orm; uniform vec3 u_team; uniform float u_heat; uniform float u_fade; uniform vec4 u_dye; uniform float u_tall;
    in vec3 v_pos; in vec3 v_nrm; in vec2 v_uv; in vec3 v_own; out vec4 o;
    float hash(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
    void main() {
      float edge = 0.0;
      if (u_fade > 0.0) {                                  // breaking up into squares of code
        float h = hash(floor(v_pos * vec3(30.0, 40.0, 30.0))) * 0.8 + 0.2 * clamp(v_pos.y / 1.9, 0.0, 1.0);
        if (h < u_fade * 1.1) discard;
        edge = 1.0 - smoothstep(0.0, 0.14, h - u_fade * 1.1);
      }
      vec3 tex = texture(u_albedo, v_uv).rgb, c = pow(tex, vec3(2.2)); c /= 1.0 + 0.9 * max(0.0, dot(c, vec3(0.333)) - 0.25); vec3 orm = texture(u_orm, v_uv).rgb;
      vec3 g = normalize(v_nrm), V = normalize(u_eye - v_pos);
      if (dot(g, V) < -0.15) g = -g;
      vec3 px = dFdx(v_pos), py = dFdy(v_pos); vec2 tx = dFdx(v_uv), ty = dFdy(v_uv);
      vec3 qx = cross(py, g), qy = cross(g, px), T = qx * tx.x + qy * ty.x, B = qx * tx.y + qy * ty.y;
      float m = inversesqrt(max(max(dot(T, T), dot(B, B)), 1e-12)); vec3 b = texture(u_normal, v_uv).xyz * 2.0 - 1.0;
      vec3 n = normalize(T * m * b.x - B * m * b.y + g * max(b.z, 0.2));
      float hi = max(tex.r, max(tex.g, tex.b)), lo = min(tex.r, min(tex.g, tex.b)), sat = (hi - lo) / max(hi, 0.01);
      float skin = smoothstep(0.04, 0.12, tex.r - tex.g) * smoothstep(-0.02, 0.05, tex.g - tex.b) * smoothstep(0.16, 0.3, sat) * (1.0 - smoothstep(0.66, 0.8, sat)) * smoothstep(0.2, 0.36, tex.r);
      if (u_dye.a > 0.0 && v_own.y < u_tall * 0.855) { float l = dot(c, vec3(0.3, 0.6, 0.1)); c = mix(c, u_dye.rgb * clamp(l / u_dye.a, 0.15, 2.2), 1.0 - skin); }      // (another outfit: other cloth)
      float rough = clamp(orm.g, 0.05, 1.0), metal = orm.b * (1.0 - skin) * step(0.5, orm.b);
      rough = mix(max(rough, 0.55), 0.5, skin); vec3 nx = dFdx(n), ny = dFdy(n);
      rough = sqrt(clamp(rough * rough + min(0.5 * (dot(nx, nx) + dot(ny, ny)), 0.3), 0.0, 1.0));
      float a = rough * rough, nv = clamp(dot(n, V), 0.0, 1.0); vec3 dif = c * (1.0 - metal), f0 = mix(vec3(mix(0.035, 0.03, skin)), c, metal);
      float sh = shadow(v_pos, g), nl = dot(n, u_key), occ = mix(1.0, orm.r, 0.7);
      vec3 wrap = mix(vec3(0.08), vec3(0.34, 0.14, 0.09), skin), wl = clamp((nl + wrap) / (1.0 + wrap), 0.0, 1.0);      // (light goes a little way into skin, and comes out red)
      vec3 lo3 = dif * u_keyc * wl * mix(vec3(sh), vec3(max(sh, 0.12), sh, sh), skin) * 1.55;
      lo3 += gloss(n, V, u_key, u_keyc * 1.5, f0, a) * sh;
      vec3 rl = normalize(vec3(-u_key.x * 0.8, 0.45, -0.85));                   // from behind, along the edges
      lo3 += dif * u_back * max(dot(n, rl), 0.0) * 0.55 + gloss(n, V, rl, u_back * 1.6, f0, a);
      vec3 fl = normalize(vec3(-u_key.x, 0.25, 0.9)); lo3 += dif * (u_sky * 0.9 + 0.05) * max(dot(n, fl) * 0.6 + 0.4, 0.0);      // the soft light on the dark side
      float low = smoothstep(-0.1, 0.9, v_pos.y);
      lo3 += dif * mix(u_gnd, u_sky, n.y * 0.5 + 0.5) * 1.5 * occ * mix(0.55, 1.0, low);
      vec3 F = f0 + (max(vec3(1.0 - rough), f0) - f0) * pow(1.0 - nv, 5.0), r = reflect(-V, n);
      lo3 += mix(u_gnd, u_sky * 1.6 + u_back * 0.25, smoothstep(-0.3, 0.5, r.y)) * F * occ;
      vec3 l = u_lamp.xyz - v_pos; float d2 = dot(l, l); lo3 += (dif + 0.03) * vec3(1.0, 0.9, 0.72) * u_lamp.w * max(dot(n, normalize(l)), 0.0) / (0.15 + d2 * 4.0);
      float fr = pow(1.0 - nv, 3.0); lo3 += u_team * fr * (0.05 + 0.75 * u_heat);
      lo3 = mix(lo3, vec3(0.3, 2.4, 0.9), edge);
      o = vec4(lo3 * u_dim, 1.0);
    }`;
  const TRACE_FS = `
    uniform vec3 u_eye; uniform vec3 u_team; uniform float u_dim; in vec3 v_pos; in vec3 v_nrm; in vec2 v_uv; in vec3 v_own; out vec4 o;
    void main() { float fr = 1.0 - abs(dot(normalize(v_nrm), normalize(u_eye - v_pos))); o = vec4(u_team * (0.015 + 0.22 * fr * fr) * u_dim, 1.0); }`;
  const DEPTH_FS = `out vec4 o; void main() { o = vec4(1.0); }`;
  const DEPTH_VS = `uniform mat4 u_vp; in vec3 a_pos; void main() { gl_Position = u_vp * vec4(a_pos, 1.0); }`;

  const bytes = (s) => { const b = atob(s), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a; };
  async function picture(gl, s, srgb) {
    const img = await createImageBitmap(new Blob([bytes(s)], { type: "image/webp" }), { colorSpaceConversion: "none", premultiplyAlpha: "none" });
    const t = gl.createTexture(), an = gl.getExtension("EXT_texture_filter_anisotropic");
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, img); gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 8);
    gl.bindTexture(gl.TEXTURE_2D, null); img.close();
    return t;
  }

  // The programs, the shadow's picture and the people, made at the first picture.
  R.real_init = function () {
    if (this.fr) return this.fr;
    const gl = this.gl, fr = this.fr = { people: {}, asked: {}, skin: shader(gl, SKIN_VS, SKIN_FS), trace: shader(gl, SKIN_VS, TRACE_FS), deep: shader(gl, SKIN_VS, DEPTH_FS), flat: shader(gl, DEPTH_VS, DEPTH_FS), ghosts: [], S: 2048 };
    fr.depth = gl.createTexture(); gl.activeTexture(gl.TEXTURE8); gl.bindTexture(gl.TEXTURE_2D, fr.depth);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, fr.S, fr.S, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    fr.fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fr.fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, fr.depth, 0);
    gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.activeTexture(gl.TEXTURE0);
    return fr;
  };

  // A person of this art, if there is a pack of it; its pictures are read the first time it is asked for.
  // Each fighter is a file of its own, fetched when somebody first wants to see it (and the rest, one by one, while there is time).
  const FILES = { "Kung Fu": "kungfu", "Karate": "karate", "Taekwondo": "taekwondo", "Muay Thai": "muaythai", "Capoeira": "capoeira", "Boxing": "boxing", "Drunken Fist": "drunken", "Samurai": "samurai", "Shaolin Staff": "staff", "Ninjutsu": "ninja",
    "Wing Chun": "wingchun", "Sumo": "sumo", "Mixed Martial Arts": "mma", "Lucha Libre": "lucha", "Krav Maga": "krav", "Eskrima": "eskrima" };
  const fetched = {};
  const fetch_person = (art) => fetched[art] = fetched[art] || new Promise((done, failed) => {
    const e = document.createElement("script"); e.src = "models/fighters/" + FILES[art] + ".js"; e.async = true;
    e.onload = () => done(PACKS[art]); e.onerror = () => { fetched[art] = null; failed(new Error("fighter: " + art + " did not come")); };
    document.head.append(e);
  });
  if (!PLAIN) window.addEventListener("load", async () => {
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    await wait(2500);
    for (const art of Object.keys(FILES)) { if (!fetched[art]) { await fetch_person(art).catch(() => {}); await wait(350); } }
  });
  R.person = function (art) {
    const fr = this.real_init();
    if (PLAIN || !FILES[art]) return null;
    if (!fr.asked[art]) fr.asked[art] = (async () => {
      const P = await fetch_person(art);
      const gl = this.gl, maps = await Promise.all(["albedo", "normal", "orm"].map((k) => picture(gl, P[k])));
      const vao = gl.createVertexArray(), v = gl.createBuffer(), i = gl.createBuffer(), idx = bytes(P.i), p = fr.skin.p;
      for (const q of [fr.trace, fr.deep]) for (const n of ["a_pos", "a_nrm", "a_uv", "a_joint", "a_weight"]) { const l = gl.getAttribLocation(q.p, n); if (l >= 0 && l !== gl.getAttribLocation(p, n)) throw new Error("fighter: attributes out of step"); }
      gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, v); gl.bufferData(gl.ARRAY_BUFFER, bytes(P.v), gl.STATIC_DRAW);
      const on = (n, size, type, off, whole) => { const l = gl.getAttribLocation(p, n); gl.enableVertexAttribArray(l); if (whole) gl.vertexAttribIPointer(l, size, type, 24, off); else gl.vertexAttribPointer(l, size, type, true, 24, off); };
      on("a_pos", 3, gl.UNSIGNED_SHORT, 0); on("a_nrm", 3, gl.BYTE, 8); on("a_uv", 2, gl.UNSIGNED_SHORT, 12); on("a_joint", 4, gl.UNSIGNED_BYTE, 16, true); on("a_weight", 4, gl.UNSIGNED_BYTE, 20);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, i); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW); gl.bindVertexArray(null);
      fr.people[art] = { vao, maps, n: idx.length / (P.wide ? 4 : 2), type: P.wide ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT, low: P.low, size: P.size, bind: P.bind, info: P.info || {}, tall: P.low[1] + P.size[1] };
    })();
    return fr.people[art] || null;
  };
  // (both of them ready: the page waits for this before it shows a fight)
  R.people_ready = function (fight) { return Promise.all(fight.fighters.map((f) => { this.person(f.style.name); return this.fr.asked[f.style.name]; })); };

  // --- from joints to bones ----------------------------------------------------------------------------------
  // The least turn that takes direction a to direction b, applied to v.
  function turned(a, b, v) {
    const c = dot3(a, b), x = crossv(a, b);
    if (c < -0.9995) return scale(v, -1);
    const k = 1 / (1 + c), d = dot3(x, v) * k, y = crossv(x, v);
    return [v[0] * c + y[0] + x[0] * d, v[1] * c + y[1] + x[1] * d, v[2] * c + y[2] + x[2] * d];
  }
  const square = (v, y) => { const q = sub(v, scale(y, dot3(v, y))), l = len(q); return l > 1e-4 ? scale(q, 1 / l) : null; };
  // Write bone i: what stood at bo along (bx, by, bz) at rest now stands at o along (x, y, z), sy times as long, s times as thick.
  function write(out, i, bo, bx, by, bz, o, x, y, z, s, sy) {
    const at = i * 12;
    for (let r = 0; r < 3; r++) {
      let t = o[r];
      for (let c = 0; c < 3; c++) { const v = x[r] * s * bx[c] + y[r] * sy * by[c] + z[r] * s * bz[c]; out[at + r * 4 + c] = v; t -= v * bo[c]; }
      out[at + r * 4 + 3] = t;
    }
  }
  const through = (out, i, p) => [0, 1, 2].map((r) => out[i * 12 + r * 4] * p[0] + out[i * 12 + r * 4 + 1] * p[1] + out[i * 12 + r * 4 + 2] * p[2] + out[i * 12 + r * 4 + 3]);
  const X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1];

  Pose.prototype.bones = function (M) {
    const { J, F, L, side, f, k } = this, b = M.bind, out = this.B = this.B || new Float32Array(N * 12), s = b.s * k;
    // the trunk: from the hips to the neck, turning from the way of the hips to that of the shoulders
    const up = norm(sub(J.neck, J.hip)), by = norm(sub(b.neck, b.hip)), bz = square(Z, by), bx = crossv(by, bz), sy = len(sub(J.neck, J.hip)) / len(sub(b.neck, b.hip));
    const right = mix3(L, scale(this.across, side), 0), way = (t) => { const x = square(scale(norm(mix3(L, scale(this.across, side), t)), -1), up) || scale(right, -1); return [x, crossv(x, up)]; };
    let chest = null;
    const mo = this.mo, T = mo && mo.trunk;      // (fightmotion.js: a spine that bends)
    if (T) T.frames.forEach((q, i) => { write(out, i, add(b.hip, scale(sub(b.neck, b.hip), i / 3)), bx, by, bz, q.o, q.x, q.y, q.z, s, s); chest = [q.x, q.z]; });
    else for (let i = 0; i < 3; i++) { const [x, z] = way(i / 2); write(out, i, b.hip, bx, by, bz, J.hip, x, up, z, s, sy); chest = [x, z]; }
    // the head looks at the other one, more than the body's lean would have it
    const upright = Math.abs(this.turned || 0) < 25 && f.doing !== "down";
    const hy = T ? mo.head_up : norm(mix3(sub(J.head, J.neck), [0, 0.17, 0], upright ? 0.55 : 0)), hf = dot3(hy, F);
    const hz = T ? square(mo.head_on, hy) || F : Math.abs(hy[1]) + Math.abs(hf) < 0.1 ? this.front : norm(sub(scale(F, hy[1]), [0, hf, 0])), hx = norm(crossv(hy, hz));
    const zz = square(hz, hy) || hz, xx = crossv(hy, zz);
    write(out, 4, b.skull, X, Y, Z, J.head, !T && dot3(xx, hx) < 0 ? hx : xx, hy, zz, s, s);
    const base = through(out, 4, b.head), ny = norm(sub(base, J.neck)), nby = norm(sub(b.head, b.neck)), nbz = square(Z, nby), nz = square(add(chest[1], zz), ny) || zz;
    write(out, 3, b.neck, crossv(nby, nbz), nby, nbz, J.neck, crossv(ny, nz), ny, nz, s, len(sub(base, J.neck)) / Math.max(0.03, len(sub(b.head, b.neck))));
    // a limb of two bones, A to B to C; ref: what points forward at rest; bend: which way it folds, forward (arms) or back (legs)
    const both = (i, rest, A, Bj, C, body, fold) => {
      const [r0, r1, r2] = rest, d1 = norm(sub(Bj, A)), d2 = norm(sub(C, Bj)), bent = smooth(0.12, 0.5, len(crossv(d1, d2))), lie = body(norm(sub(r2, r0))), front = body(Z);
      let end = null;
      for (const [n, p0, p1, d, q0, q1, other] of [[0, r0, r1, d1, A, Bj, scale(d2, fold)], [1, r1, r2, d2, Bj, C, scale(d1, -fold)]]) {
        const ry = norm(sub(p1, p0)), rz = square(Z, ry), easy = square(turned(lie, d, front), d) || square(front, d) || [0, 1, 0], hard = square(other, d) || easy;
        const z = square(mix3(easy, hard, bent), d) || hard;
        write(out, i + n, p0, crossv(ry, rz), ry, rz, q0, crossv(d, z), d, z, s, len(sub(q1, q0)) / len(sub(p1, p0)));
        end = { d, z, ry, rz };
      }
      return end;
    };
    const frame = (x, y, z) => (v) => [0, 1, 2].map((i) => x[i] * v[0] + y[i] * v[1] + z[i] * v[2]);
    const torso = T ? frame(T.frames[2].x, T.frames[2].y, T.frames[2].z) : frame(chest[0], up, chest[1]), [px, pz] = way(0), pelvis = T ? frame(T.frames[0].x, T.frames[0].y, T.frames[0].z) : frame(px, up, pz);
    for (const [j, sd] of [[0, "l"], [1, "r"]]) {
      const arm = (side > 0) === (sd === "r") ? "fa" : "ba", leg = (side > 0) === (sd === "r") ? "fl" : "bl", bb = b[sd];
      const e = both(5 + j * 3, [bb.arm, bb.fore, bb.hand], J[arm + "0"], J[arm + "1"], J[arm + "2"], torso, 1);
      write(out, 7 + j * 3, bb.hand, crossv(e.ry, e.rz), e.ry, e.rz, J[arm + "2"], crossv(e.d, e.z), e.d, e.z, s, s);
      // the foot: flat on the floor, or square to the shin in the air
      const sole = J[leg + "2"], kn = J[leg + "1"], shin = norm(sub(sole, kn)), sf = dot3(shin, F), su = shin[1];
      let toe = norm(add(scale(F, -su), [0, sf, 0]));
      if (su < 0) toe = norm(mix3(toe, F, clamp01(1 - (sole[1] - 0.04) / 0.14)));
      if (T) toe = mo.toe[leg];
      const top = T ? mo.top[leg] : norm(sub(scale(shin, -1), scale(toe, -dot3(shin, toe)))), ankle = add(sole, scale(top, bb.foot[1] * s));
      both(11 + j * 3, [bb.thigh, bb.shin, bb.foot], J[leg + "0"], kn, ankle, pelvis, -1);
      const tx = crossv(top, toe); write(out, 13 + j * 3, bb.foot, X, Y, Z, ankle, tx, top, toe, s, s);
    }
    return out;
  };

  // --- what they carry (as the original draws it, in wood and steel) --------------------------------------------
  function weapons(pose, mesh) {
    const { f, L, side } = pose, pts = f.now()[0], tc = TEAM[pose.team];
    mesh.rim = ZERO; mesh.fade = 0;
    if (f.weapon && "w1" in pts) {
      const held = (n) => { const q = pose.P(n, pose.hand); return pose.mo && pose.mo.settle ? pose.mo.settle(q) : pose.mo && pose.mo.hold ? add(q, pose.mo.hold) : q; };
      const w0 = held("w0"), w1 = held("w1"), way = norm(sub(w1, w0));
      if (f.weapon === "staff") mesh.loft([0, 0.02, 0.1, 0.11, 0.89, 0.9, 0.98, 1].map((t) => ({ p: mix3(w0, w1, t), a: 0.016, b: 0.016, c: t < 0.105 || t > 0.895 ? [0.1, 0.085, 0.06] : [0.2, 0.105, 0.045], g: 0.4 })), L, { M: 12 });
      else if (f.weapon === "stick") {                                                  // (rattan: pale, with its rings, the grip worn dark)
        const wh = held("wh"), at = [0, 0.02, 0.2, 0.21, 0.4, 0.41, 0.42, 0.6, 0.61, 0.62, 0.8, 0.81, 0.82, 0.985, 1];
        mesh.loft(at.map((t, i) => ({ p: mix3(wh, w1, t), a: i && t < 1 ? 0.0135 : 0.009, b: i && t < 1 ? 0.0135 : 0.009, c: t < 0.205 ? [0.09, 0.05, 0.025] : [0.41, 0.61, 0.81].includes(t) ? [0.12, 0.065, 0.03] : [0.36, 0.22, 0.095], g: 0.35 })), L, { M: 10 });
      } else {
        const wh = held("wh"), bow = scale(crossv(L, way), 0.02 * side);
        mesh.loft([wh, w0].map((p) => ({ p, a: 0.015, b: 0.019, c: [0.025, 0.024, 0.026], g: 0.15 })), L, { M: 10 });
        mesh.loft([0, 0.012].map((d) => ({ p: add(w0, scale(way, 0.02 + d)), a: 0.04, b: 0.044, c: [0.16, 0.12, 0.06], g: 0.8 })), L, { M: 14 });
        mesh.loft([0.03, 0.3, 0.6, 0.85, 0.96, 1].map((t) => ({ p: add(mix3(w0, w1, t), scale(bow, 4 * t * (1 - t))), a: t < 1 ? 0.0045 : 0.0014, b: 0.019 * (t < 0.95 ? 1 : t < 1 ? 0.6 : 0.15), c: [0.5, 0.53, 0.56], e: [0.03, 0.035, 0.035], g: 1 })), L, { M: 8 });
      }
    }
  }
  const build = Pose.prototype.build;
  Pose.prototype.build = function (mesh, gone, heat) {
    if (!this.real) return build.call(this, mesh, gone, heat);
    this.bones(this.real); this.gone = gone;
    if (gone < 0.5) weapons(this, mesh);
  };

  // --- drawing ---------------------------------------------------------------------------------------------------
  // Before the picture: who is who, and the shadows they throw (the key light's own view of them).
  R.real_before = function (fight, poses, dt) {
    const gl = this.gl, fr = this.real_init(), A = this.arena, key = norm(A.key);
    const mid = [(poses[0].H[0] + poses[1].H[0]) / 2, 0.9, 0], far = Math.max(2.6, Math.abs(poses[0].H[0] - poses[1].H[0]) / 2 + 1.9);
    const view = m4.look_at(add(mid, scale(key, 9)), mid, Math.abs(key[1]) > 0.95 ? Z : Y), n = 1, q = 18;
    const ortho = new Float32Array([1 / far, 0, 0, 0, 0, 1 / far, 0, 0, 0, 0, -2 / (q - n), 0, 0, 0, -(q + n) / (q - n), 1]);
    fr.smm = m4.mul(ortho, view);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fr.fb); gl.viewport(0, 0, fr.S, fr.S); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.depthFunc(gl.LEQUAL); gl.disable(gl.BLEND); gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 2);
    gl.useProgram(fr.deep.p); gl.uniformMatrix4fv(fr.deep.u.u_vp, false, fr.smm);
    for (const p of poses) if (p.real && (p.gone || 0) < 0.35) this.person_draw(fr.deep, p.real, p.B);
    gl.useProgram(fr.flat.p); gl.uniformMatrix4fv(fr.flat.u.u_vp, false, fr.smm);
    for (const b of [...this.bodies, ...(fr.casts || [])]) if (b.n) { if (b === this.scene || b.data) { b.draw(); b.kept = true; } }
    gl.disable(gl.POLYGON_OFFSET_FILL); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    // the traces left behind in leaps and combos
    poses.forEach((p) => {
      if (!p.real) return;
      const f = p.f, fast = f.rushing || (f.plan[0] && (f.plan[0].flip || f.plan[0].arc > 0.2 || f.plan[0].wallrun));
      p.left = (p.left || 0) + dt;
      if (fast && !p.gone && dt > 0 && p.left > 0.06) { p.left = 0; fr.ghosts.push({ B: p.B.slice(), M: p.real, team: p.team, life: f.rushing ? 0.9 : 0.6 }); if (fr.ghosts.length > 10) fr.ghosts.shift(); }
    });
    for (const g of fr.ghosts) g.life -= dt * 2.4;
    fr.ghosts = fr.ghosts.filter((g) => g.life > 0);
  };
  R.person_draw = function (P, M, B) {
    const gl = this.gl; gl.uniform4fv(P.u.u_b, B); gl.uniform3fv(P.u.u_low, M.low); gl.uniform3fv(P.u.u_size, M.size);
    gl.bindVertexArray(M.vao); gl.drawElements(gl.TRIANGLES, M.n, M.type, 0); gl.bindVertexArray(null);
  };
  // What every lit thing here needs to know: the arena's light, and the shadows.
  R.real_light = function (P, vp, eye, dim, keyc) {
    const gl = this.gl, A = this.arena, u = P.u, fr = this.fr;
    gl.useProgram(P.p); gl.uniformMatrix4fv(u.u_vp, false, vp); gl.uniform3fv(u.u_eye, eye); gl.uniform3fv(u.u_key, norm(A.key)); gl.uniform3fv(u.u_keyc, keyc || A.keyc); gl.uniform3fv(u.u_sky, A.amb); gl.uniform3fv(u.u_gnd, A.gnd); gl.uniform3fv(u.u_back, A.back);
    gl.uniform3fv(u.u_fog, A.fog); gl.uniform1f(u.u_fogd, A.fogd ?? 0.02); gl.uniform4fv(u.u_lamp, this.lamp); gl.uniform1f(u.u_dim, dim); gl.uniform1f(u.u_time, this.time);
    gl.uniform1i(u.u_sm, 8); gl.uniformMatrix4fv(u.u_smm, false, fr.smm); gl.activeTexture(gl.TEXTURE8); gl.bindTexture(gl.TEXTURE_2D, fr.depth); gl.activeTexture(gl.TEXTURE0);
  };
  // Their second and third outfits: the same cut in other cloth. [colour, how light the cloth of the first is].
  const DYES = {
    "Kung Fu": [null, [0.10, 0.16, 0.34, 0.16], [0.42, 0.29, 0.07, 0.16]], "Karate": [null, [0.055, 0.06, 0.075, 0.6], [0.34, 0.045, 0.04, 0.6]], "Taekwondo": [null, [0.05, 0.13, 0.42, 0.6], [0.36, 0.05, 0.05, 0.6]],
    "Muay Thai": [null, [0.05, 0.13, 0.42, 0.16], [0.42, 0.28, 0.05, 0.16]], "Capoeira": [null, [0.42, 0.33, 0.07, 0.5], [0.06, 0.26, 0.12, 0.5]], "Boxing": [null, [0.04, 0.12, 0.4, 0.16], [0.05, 0.05, 0.055, 0.16]],
    "Drunken Fist": [null, [0.10, 0.2, 0.16, 0.14], [0.26, 0.09, 0.05, 0.14]], "Samurai": [null, [0.34, 0.05, 0.04, 0.08], [0.2, 0.19, 0.17, 0.08]], "Shaolin Staff": [null, [0.24, 0.2, 0.15, 0.28], [0.3, 0.05, 0.03, 0.28]],
    "Wing Chun": [null, [0.24, 0.07, 0.22, 0.16], [0.05, 0.055, 0.065, 0.16]], "Sumo": [null, [0.42, 0.05, 0.04, 0.12], [0.05, 0.05, 0.06, 0.12]], "Mixed Martial Arts": [null, [0.05, 0.14, 0.42, 0.14], [0.42, 0.05, 0.05, 0.14]],
    "Lucha Libre": [null, [0.3, 0.03, 0.03, 0.2], [0.45, 0.3, 0.05, 0.2]], "Krav Maga": [null, [0.32, 0.25, 0.16, 0.12], [0.045, 0.05, 0.06, 0.12]], "Eskrima": [null, [0.06, 0.16, 0.34, 0.16], [0.05, 0.05, 0.055, 0.16]],
    "Ninjutsu": [null, [0.05, 0.08, 0.17, 0.035], [0.2, 0.035, 0.03, 0.035]],
  };
  R.real_people = function (vp, eye, dim, keyc) {
    const gl = this.gl, fr = this.fr, u = fr.skin.u, men = [...this.poses.values()].filter((p) => p.real && (p.gone || 0) < 1);
    if (!men.length) return;
    this.real_light(fr.skin, vp, eye, dim, keyc);
    gl.uniform1i(u.u_albedo, 0); gl.uniform1i(u.u_normal, 1); gl.uniform1i(u.u_orm, 2);
    for (const p of men) {
      const M = p.real, dye = (DYES[p.f.style.name] || [])[p.f.outfit];
      M.maps.forEach((t, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); });
      gl.uniform3fv(u.u_team, TEAM[p.team]); gl.uniform1f(u.u_heat, p.heat || 0); gl.uniform1f(u.u_fade, p.gone || 0); gl.uniform4fv(u.u_dye, dye || [0, 0, 0, 0]); gl.uniform1f(u.u_tall, M.tall);
      this.person_draw(fr.skin, M, p.B);
    }
    for (const i of [2, 1, 0]) { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, null); }
  };
  R.real_traces = function (vp, eye, dim) {              // (added light)
    const gl = this.gl, fr = this.fr;
    if (!fr.ghosts.length) return;
    gl.useProgram(fr.trace.p); gl.uniformMatrix4fv(fr.trace.u.u_vp, false, vp); gl.uniform3fv(fr.trace.u.u_eye, eye);
    for (const g of fr.ghosts) { gl.uniform3fv(fr.trace.u.u_team, TEAM[g.team]); gl.uniform1f(fr.trace.u.u_dim, dim * g.life * g.life); this.person_draw(fr.trace, g.M, g.B); }
  };

  MR.fightreal = { LIGHT, SKIN_FS, PLAIN, picture, bytes };
})();
