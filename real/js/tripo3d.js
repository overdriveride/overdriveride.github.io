"use strict";
// The photoreal models (made in Tripo, packed by tools/pack.mjs into models/*.js): textured meshes with
// normal, roughness and metal maps, in the chase's own light. Loaded last. Whatever is not there, or not
// ready yet, is drawn as it was before: the models built in code.
(function () {
  const X = MR.chase3d;
  if (!X) return;
  const { at, add, scale, UNIT, LANE_W, ZERO } = X, { shader } = MR.gl, C = MR.chase;
  const R = X.Renderer.prototype;
  const PACKS = MR.tripo = MR.tripo || {};

  const VS = `
    uniform mat4 u_vp; uniform mat4 u_m; uniform vec3 u_low; uniform vec3 u_size;
    uniform vec3 u_pivot; uniform vec2 u_tyre; uniform float u_spin; uniform float u_steer; uniform vec4 u_bend; uniform vec3 u_long; uniform vec4 u_walk; uniform vec4 u_gait;
    in vec3 a_pos; in vec3 a_nrm; in vec2 a_uv;
    out vec3 v_pos; out vec3 v_nrm; out vec2 v_uv; out vec3 v_own; out float v_rim;
    void main() {
      v_rim = 0.0;
      vec3 p = u_low + a_pos * u_size, n = a_nrm;
      v_own = a_pos;
      if (u_pivot.y > 0.0) {                                       // a wheel: round its axle, then with the steering
        float c = cos(u_spin), s = sin(u_spin); vec3 q = p - u_pivot; v_rim = length(q.yz) / u_tyre.x;
        q = vec3(q.x, c * q.y - s * q.z, s * q.y + c * q.z); n = vec3(n.x, c * n.y - s * n.z, s * n.y + c * n.z);
        c = cos(u_steer); s = sin(u_steer);
        q = vec3(c * q.x + s * q.z, q.y, c * q.z - s * q.x); n = vec3(c * n.x + s * n.z, n.y, c * n.z - s * n.x);
        p = q + u_pivot;
      } else if (u_bend.x != 0.0) {                                // riders: the body above the seat hangs further into the corner
        float k = smoothstep(u_bend.y, u_bend.z, p.y), a = u_bend.x * k, c = cos(a), s = sin(a), h = p.y - u_bend.y;
        p = vec3(c * p.x + s * h, u_bend.y + c * h - s * p.x, p.z); n = vec3(c * n.x + s * n.y, c * n.y - s * n.x, n.z);
      }
      if (u_walk.y > 0.0) {                                       // on four legs: each swings at the hip and folds at the knee; the neck goes down to graze
        bool front = p.z > (u_gait.x + u_gait.y) * 0.5; float z0 = front ? u_gait.x : u_gait.y, ph = (u_walk.x + (front ? 0.5 : 0.0) + (p.x > 0.0 ? u_long.y : 0.0)) * 6.2832;
        float leg = smoothstep(u_walk.z * 1.05, u_walk.z * 0.72, p.y) * smoothstep(u_gait.z, u_gait.z * 0.75, abs(p.z - z0)), fold = u_walk.y * 1.5 * max(0.0, sin(ph + 1.9)) * smoothstep(u_walk.w * 1.12, u_walk.w * 0.88, p.y) * leg, a = u_walk.y * sin(ph) * leg;
        float c = cos(fold), s = sin(fold), y = p.y - u_walk.w, z = p.z - z0; p.y = u_walk.w + c * y - s * z; p.z = z0 + s * y + c * z; n = vec3(n.x, c * n.y - s * n.z, s * n.y + c * n.z);
        c = cos(a); s = sin(a); y = p.y - u_walk.z; z = p.z - z0; p.y = u_walk.z + c * y - s * z; p.z = z0 + s * y + c * z; n = vec3(n.x, c * n.y - s * n.z, s * n.y + c * n.z);
      }
      if (u_gait.w != 0.0) {
        float z1 = u_gait.x, y1 = u_walk.z * 1.35, a = u_gait.w * smoothstep(z1 - 0.02, z1 + 0.22 * u_walk.z, p.z) * smoothstep(u_walk.z * 0.95, u_walk.z * 1.2, p.y), c = cos(a), s = sin(a), y = p.y - y1, z = p.z - z1;
        p.y = y1 + c * y - s * z; p.z = z1 + s * y + c * z; n = vec3(n.x, c * n.y - s * n.z, s * n.y + c * n.z);
      }
      if (u_long.z != 0.0) p.z += u_long.z * (clamp(((u_pivot.y > 0.0 ? u_pivot.z : p.z) - u_long.x) / (u_long.y - u_long.x), 0.0, 1.0) - 0.5);      // (longer in the middle only)
      v_pos = (u_m * vec4(p, 1.0)).xyz; v_nrm = mat3(u_m) * n; v_uv = a_uv;
      gl_Position = u_vp * vec4(v_pos, 1.0);
    }`;

  const FS = X.LIT_FS.slice(0, X.LIT_FS.indexOf("// What is built")) + `
    in vec2 v_uv; in vec3 v_own; in float v_rim; uniform vec2 u_tyre;
    uniform sampler2D u_albedo; uniform sampler2D u_normal; uniform sampler2D u_orm;
    uniform float u_most; uniform vec3 u_pivot; uniform float u_flip; uniform vec4 u_key;                                            // (x: how much is painted, y: its lacquer, z: lamps, w: exposure)
    float D(float nh, float a) { float a2 = a * a, d = nh * nh * (a2 - 1.0) + 1.0; return a2 / (3.14159 * d * d); }
    float G(float nl, float nv, float a) { float k = a * 0.5; return 0.25 / ((nl * (1.0 - k) + k) * (nv * (1.0 - k) + k)); }
    vec3 lit(vec3 n, vec3 V, vec3 l, vec3 c, vec3 dif, vec3 f0, float a) {
      float nl = max(dot(n, l), 0.0); if (nl <= 0.0) return vec3(0.0);
      vec3 h = normalize(l + V); float nv = max(dot(n, V), 0.02), nh = max(dot(n, h), 0.0), vh = max(dot(V, h), 0.0);
      vec3 F = f0 + (1.0 - f0) * pow(1.0 - vh, 5.0);
      return c * nl * (dif + min(F * D(nh, a) * G(nl, nv, a), vec3(9.0)));
    }
    void main() {
      vec3 up_ = vec3(1.0, u_flip, 1.0), g = normalize(v_nrm) * up_, V = normalize(u_eye - v_pos) * up_;      // (in the wet road's mirror: lit as the real one)
      if (dot(g, V) < -0.2) g = -g;
      // the grain of the surface: its normal map, on axes found from how the texture lies
      vec3 px = dFdx(v_pos) * up_, py = dFdy(v_pos) * up_; vec2 ux = dFdx(v_uv), uy = dFdy(v_uv);
      vec3 a1 = cross(py, g), a2 = cross(g, px), T = a1 * ux.x + a2 * uy.x, Bt = a1 * ux.y + a2 * uy.y;
      float big = max(dot(T, T), dot(Bt, Bt));
      vec3 m = texture(u_normal, v_uv).xyz * 2.0 - 1.0; m.y = -m.y;
      vec3 n = big > 1e-20 ? normalize((T * m.x + Bt * m.y) * inversesqrt(big) + g * max(m.z, 0.2)) : g;
      vec3 tex = texture(u_albedo, v_uv).rgb, orm = texture(u_orm, v_uv).rgb;
      vec3 c = pow(tex, vec3(2.2));
      float rough = clamp(orm.g, 0.16, 1.0), metal = min(orm.b, u_most);
      if (u_most < 1.0) metal *= 1.0 - smoothstep(0.55, 0.75, min(tex.r, min(tex.g, tex.b)));      // (white paint is no metal)
      // painted places: the texture's key blue takes whatever colour this car is
      float blue = tex.b - max(tex.r, tex.g), sat = blue / max(tex.b, 0.02), paint = step(0.5, u_key.x) * step(u_key.x, 1.5) * smoothstep(0.22, 0.5, sat) * smoothstep(0.46, 0.6, tex.b);
      if (u_key.x > 1.5 && u_key.x < 2.5) { float green = (tex.g - tex.r) / max(tex.g, 0.02); paint = smoothstep(0.35, 0.55, green) * smoothstep(0.1, 0.2, tex.g); c = mix(c, u_paint * clamp(c.g / 0.1, 0.5, 1.6), paint); metal *= 1.0 - paint; }
      else
      if (u_key.x > 0.5 && u_key.x < 1.5) c = mix(c, vec3(dot(c, vec3(0.3, 0.55, 0.15))) * 0.8, (1.0 - paint) * smoothstep(0.15, 0.4, sat));      // (what else the key tinted: grey again)
      if (u_key.x > 3.5 && tex.r - tex.g > 0.06 && tex.r > 0.35) {        // (a tree in blossom: its crown breaks up into petals, each at its own angle)
        vec3 q = v_own * vec3(34.0, 30.0, 34.0), i = floor(q), w = q - i - 0.5; float best = 9.0; vec3 id = i;
        for (int k = 0; k < 7; k++) { vec3 d = k == 0 ? vec3(0.0) : k < 3 ? vec3(float(k * 2 - 3), 0.0, 0.0) : k < 5 ? vec3(0.0, float(k * 2 - 7), 0.0) : vec3(0.0, 0.0, float(k * 2 - 11)), h = fract(sin(vec3(dot(i + d, vec3(127.1, 311.7, 74.7)), dot(i + d, vec3(269.5, 183.3, 246.1)), dot(i + d, vec3(113.5, 271.9, 124.6)))) * 43758.5); float l = length(w - d - (h - 0.5) * 0.8); if (l < best) { best = l; id = h; } }
        float rim = abs(dot(g, V)), away = length(u_eye - v_pos);
        if (best > mix(0.34, 0.8, smoothstep(0.1, 0.65, rim)) + 0.02 * away) discard;
        n = normalize(n + (id - 0.5) * 1.5 * exp(-away * 0.03)); c = mix(vec3(0.62, 0.27, 0.36), vec3(0.86, 0.66, 0.7), id.x) * (1.08 - 0.75 * best * exp(-away * 0.03));
      }
      if (u_key.x > 2.5) c *= u_paint;                                  // (a pale coat, dyed)
      if (paint > 0.0) { c = mix(c, u_paint * clamp(0.75 + 0.25 * c.b / 0.55, 0.75, 1.1), paint); rough = mix(rough, 0.32, paint); metal = mix(metal, 0.0, paint); }
      if (u_pivot.y > 0.0) { float dark = smoothstep(0.24, 0.1, max(tex.r, max(tex.g, tex.b))); rough = max(rough, 0.62 * dark); metal *= 1.0 - dark;
        float tyre = smoothstep(u_tyre.y - 0.02, u_tyre.y + 0.02, v_rim); c = mix(c, vec3(0.017) + 0.02 * min(c, vec3(1.0)), tyre); rough = mix(rough, 0.68, tyre); metal *= 1.0 - tyre; }      // (rubber)
      if (u_on < 0.5) { c = c * 0.07 + 0.006; rough = 0.85; metal = 0.0; }        // burnt out
      // (bumps finer than the picture's own dots make it rougher, not sparkling)
      vec3 nx = dFdx(n), ny = dFdy(n); rough = sqrt(clamp(rough * rough + min(0.5 * (dot(nx, nx) + dot(ny, ny)), 0.35), 0.0, 1.0));
      float a = max(rough * rough, 0.004), nv = clamp(dot(n, V), 0.0, 1.0);
      vec3 dif = c * (1.0 - metal), f0 = mix(vec3(0.04), c, metal);
      vec3 cool = vec3(0.85, 0.95, 1.1) * mix(1.15, 0.9, u_deep), warm = vec3(1.0, 0.42, 0.45) * 0.7 * (1.0 - u_deep);
      cool = mix(cool, vec3(1.55, 1.4, 1.15), u_day); warm *= 1.0 - u_day;
      if (u_film > 0.5) { cool = vec3(1.0, 1.12, 1.02) * 1.25; warm = vec3(0.6, 0.68, 0.56); }
      vec3 up = mix(mix(vec3(0.24, 0.18, 0.3), vec3(0.2, 0.24, 0.25), max(u_deep, u_film)), vec3(0.42, 0.56, 0.76), u_day), down = mix(vec3(0.05, 0.09, 0.08), vec3(0.2, 0.27, 0.13), u_day);
      if (u_stage > 0.5) { cool = u_keyl; warm = vec3(0.0); up = u_upc; down = u_dnc; }
      vec3 o = lit(n, V, u_light, cool, dif, f0, a) + lit(n, V, u_sun, warm, dif, f0, a);
      // the street's light from behind the camera, broad and soft: what faces us is seen
      vec3 back = normalize(vec3(V.x, 0.55, V.z)); float soft = max(a, 0.12);
      o += (u_stage > 0.5 ? 0.3 : 1.0) * lit(n, V, back, mix(mix(vec3(1.5, 1.42, 1.38), vec3(0.62, 0.68, 0.64), u_film), vec3(0.5), u_day), dif, f0, soft) + dif * max(0.5 + 0.5 * dot(n, back), 0.0) * mix(0.35, 0.1, max(u_day, u_film));
      // the bike's own lamp, on what is ahead of it
      vec3 d = v_pos - u_lamp; float far = length(d); d /= max(far, 1e-3);
      float beam = smoothstep(0.86, 0.985, dot(d, u_lampd)) * 1.7 * (1.0 - u_day) / (1.0 + 0.05 * far * far) * smoothstep(0.1, 0.6, far);
      if (beam > 0.001) o += lit(n, V, -d, vec3(1.0, 0.95, 0.82) * beam, dif, f0, a);
      // the sky and the road all round, and what the surface reflects of them
      float occ = mix(1.0, orm.r, 0.8);
      vec3 F = f0 + (max(vec3(1.0 - rough), f0) - f0) * pow(1.0 - nv, 5.0);
      o += dif * mix(down, up, n.y * 0.5 + 0.5) * occ * (u_stage > 0.5 ? 1.6 : mix(2.6, 1.25, u_day)) + around(reflect(-V, n), rough) * F * occ * mix(1.35, 0.75, rough);
      // lacquer over the paint, glossier than what is under it, and smooth
      float coat = u_on * max(paint, u_key.y * (1.0 - smoothstep(0.35, 0.6, rough)) * (1.0 - metal * 0.6));
      if (coat > 0.01) {
        float cv = clamp(dot(g, V), 0.0, 1.0), Fc = (0.045 + 0.955 * pow(1.0 - cv, 5.0)) * coat;
        vec3 h = normalize(u_light + V);
        o = o * (1.0 - Fc) + around(reflect(-V, g), 0.06) * Fc * 1.4 + cool * min(D(max(dot(g, h), 0.0), 0.012), 60.0) * 0.012 * coat * max(dot(g, u_light), 0.0);
      }
      // lamps: the red glass at the back, the bright glass at the front
      if (u_on > 0.5 && u_key.z > 0.0) {
        float red = smoothstep(0.25, 0.5, tex.r - max(tex.g, tex.b)) * smoothstep(0.10, 0.03, v_own.z);
        float pale = smoothstep(0.62, 0.85, min(tex.r, min(tex.g, tex.b))) * smoothstep(0.9, 0.95, v_own.z) * (1.0 - paint) * smoothstep(0.24, 0.34, v_own.y);
        o += vec3(2.4, 0.09, 0.05) * red * u_key.z + vec3(1.7, 1.75, 1.8) * pale * u_key.z;
      }
      o *= u_key.w * mix(0.4, 1.0, smoothstep(0.0, 0.26, v_pos.y - u_floor + max(n.y, 0.0) * 0.2));
      float dist = length(u_eye - v_pos), f = (1.0 - exp(-dist * u_fogd)) * (1.0 - 0.2 * u_day);
      o_out(mix(o, u_fog, f));
    }`.replace("o_out(mix(o, u_fog, f));", "gl_out = vec4(mix(o, u_fog, f), 1.0);");

  // --- unpacking -----------------------------------------------------------------------------------------
  const bytes = (s) => { const b = atob(s), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a; };
  async function picture(gl, s, aniso, side = 0, gently = false) {
    const file = gently ? await (await fetch("data:image/webp;base64," + s)).blob() : new Blob([bytes(s)], { type: "image/webp" });
    const img = await createImageBitmap(file, { ...(side ? { resizeWidth: side, resizeHeight: side, resizeQuality: "high" } : {}), colorSpaceConversion: "none", premultiplyAlpha: "none" });
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, img);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, (gl.most_aniso = gl.most_aniso || Math.min(8, gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT))));
    gl.bindTexture(gl.TEXTURE_2D, null);
    img.close();
    return t;
  }
  // Each pack: levels of detail, each { v: vertices (16 bytes: place 3×u16 + pad, normal 4×i8, uv 2×u16), i: indices,
  // parts: [[first index, how many, wheel or -1], ...] }; wheels: [[x, y, z, r], ...]; low, size: its box.
  async function unpack(r, name, from = PACKS, sides = [0, 0, 0]) {
    const P = from[name], gl = r.gl, p = r.real.p, aniso = gl.getExtension("EXT_texture_filter_anisotropic");
    const names = ["albedo", "normal", "orm"], maps = [], breath = () => new Promise((ok) => setTimeout(ok, 25));
    if (from === PACKS) maps.push(...await Promise.all(names.map((k) => picture(gl, P[k], aniso))));
    else for (const [i, k] of names.entries()) { maps.push(await picture(gl, P[k], aniso, sides[i], true)); await breath(); }      // (during a ride: a little at a time)
    const lods = P.lods.map((L) => {
      const vao = gl.createVertexArray(), v = gl.createBuffer(), i = gl.createBuffer(), idx = bytes(L.i);
      gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, v); gl.bufferData(gl.ARRAY_BUFFER, bytes(L.v), gl.STATIC_DRAW);
      const on = (n, size, type, off) => { const l = gl.getAttribLocation(p, n); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, size, type, true, 16, off); };
      on("a_pos", 3, gl.UNSIGNED_SHORT, 0); on("a_nrm", 3, gl.BYTE, 8); on("a_uv", 2, gl.UNSIGNED_SHORT, 12);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, i); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);
      gl.bindVertexArray(null);
      return { vao, buffers: [v, i], parts: L.parts, type: L.wide ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT, unit: L.wide ? 4 : 2 };
    });
    for (const L of P.lods) L.v = L.i = null;                       // (on the card now)
    P.albedo = P.normal = P.orm = null;
    return { name, real: true, maps, lods, wheels: P.wheels, low: P.low, size: P.size, info: P.info || {} };
  }

  MR.tripo3d = { unpack, picture, bytes, VS, FS };
  const before = R.make_models;
  // A sheet of random numbers, blended by the graphics card itself: texture 9, for the road, the sky and the concrete.
  R.noise_sheet = function () {
    const gl = this.gl; gl.activeTexture(gl.TEXTURE9);
    if (!this.noise) {
      const N = 256, d = new Uint8Array(N * N); let r = 7;
      for (let i = 0; i < d.length; i++) { r = (Math.imul(r, 1664525) + 1013904223) >>> 0; d[i] = r >>> 24; }
      this.noise = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, this.noise);
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, N, N, 0, gl.RED, gl.UNSIGNED_BYTE, d); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
      for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.REPEAT], [gl.TEXTURE_WRAP_T, gl.REPEAT]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    } else gl.bindTexture(gl.TEXTURE_2D, this.noise);
    gl.activeTexture(gl.TEXTURE0);
  };
  R.make_models = function () {
    before.call(this);
    this.real = shader(this.gl, VS, FS.replace("out vec4 o;", "out vec4 gl_out;").replace(/\bgl_out\b/g, "out_colour"));
    this.reals = {};
    const plain = typeof location !== "undefined" && new URLSearchParams(location.search).has("plain");      // (?plain: the old models)
    this.real_ready = plain ? Promise.resolve() : Promise.all(Object.keys(PACKS).map((n) => unpack(this, n).then((m) => { this.reals[n] = m; }, (e) => console.warn("model", n, e))));
  };

  // --- drawing --------------------------------------------------------------------------------------------
  const draw_models = R.draw_models;
  R.draw_models = function () {
    const all = this.standing, real = all.filter((s) => s.m.real);
    if (!real.length) return draw_models.call(this);
    this.standing = all.filter((s) => !s.m.real);
    draw_models.call(this);
    this.standing = all;
    const gl = this.gl, S = this.seen, u = this.real.u;
    if (!S) return;
    gl.useProgram(this.real.p);
    gl.uniformMatrix4fv(u.u_vp, false, S.vp);
    for (const k of ["eye", "fog", "light", "sun", "lamp", "lampd"]) if (u["u_" + k]) gl.uniform3fv(u["u_" + k], S[k]);
    gl.uniform1f(u.u_flip, S.mirrored ? -1 : 1); gl.uniform1f(u.u_film, S.film ? 1 : 0); gl.uniform1i(u.u_noise, 9); gl.uniform1f(u.u_time, S.time || 0);
    gl.uniform1f(u.u_fogd, S.fogd); gl.uniform1f(u.u_deep, S.deep); gl.uniform1f(u.u_day, S.day);
    if (this.stage_uniforms) this.stage_uniforms(u);
    gl.uniform1i(u.u_albedo, 0); gl.uniform1i(u.u_normal, 1); gl.uniform1i(u.u_orm, 2);
    real.sort((a, b) => (a.m.name < b.m.name ? -1 : a.m.name > b.m.name ? 1 : 0));
    let last = null;
    for (const s of real) {
      const m = s.m;
      if (m !== last) {
        m.maps.forEach((t, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); });
        gl.uniform3fv(u.u_low, m.low); gl.uniform3fv(u.u_size, m.size);
        last = m;
      }
      const dx = s.at[12] - S.eye[0], dy = s.at[13] - S.eye[1], dz = s.at[14] - S.eye[2], far = Math.hypot(dx, dy, dz);
      const lod = m.lods[Math.min(m.lods.length - 1, far < (m.info.near || 7) ? 0 : far < 24 ? 1 : 2) + (s.far || 0)] || m.lods[m.lods.length - 1];
      gl.uniformMatrix4fv(u.u_m, false, s.at);
      gl.uniform3fv(u.u_paint, s.paint); gl.uniform1f(u.u_on, s.on); gl.uniform1f(u.u_floor, s.floor);
      gl.uniform1f(u.u_most, m.info.metal ?? 1);
      gl.uniform4f(u.u_key, m.info.key || 0, m.info.coat ?? 0.8, m.info.lamps ?? 1, m.info.bright ?? 1);
      gl.bindVertexArray(lod.vao);
      for (const [first, n, w] of lod.parts) {
        const W = w >= 0 ? m.wheels[w] : null;
        gl.uniform3f(u.u_pivot, W ? W[0] : 0, W ? W[1] : -1, W ? W[2] : 0);
        gl.uniform2f(u.u_tyre, W ? W[3] : 1, m.info.tyre || 0.72); gl.uniform1f(u.u_spin, W ? s.roll / W[3] : 0); gl.uniform1f(u.u_steer, W && W[2] > 0 ? s.steer : 0);
        gl.uniform4f(u.u_bend, W ? 0 : s.bend, m.info.seat || 0, m.info.neck || 1, 0);
        const wk = s.walk; gl.uniform4f(u.u_walk, wk ? wk.step : 0, wk ? wk.amp : 0, wk ? wk.hip : 1, wk ? wk.knee : 0); gl.uniform4f(u.u_gait, wk ? wk.front : 0, wk ? wk.back : 0, wk ? wk.wide : 1, wk ? wk.nod || 0 : 0);
        if (wk) gl.uniform3f(u.u_long, 0, wk.pair ?? 0.12, 0); else
        gl.uniform3f(u.u_long, m.info.mid ? m.info.mid[0] : 0, m.info.mid ? m.info.mid[1] : 1, s.more || 0);
        gl.drawElements(gl.TRIANGLES, n, lod.type, first * lod.unit);
      }
    }
    gl.bindVertexArray(null);
    for (const i of [2, 1, 0]) { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, null); }
    gl.useProgram(this.lit.p);                                       // (as those who come after expect)
  };

  // The wet road's mirror: the models upside down under it, drawn before the road, which lets some of them through.
  R.draw_mirrored = function (g) {
    const S = this.seen, all = this.standing, near = all.filter((s) => s.m.real && s.on && Math.abs(s.road ?? s.floor) < 0.35 && Math.hypot(s.at[12] - S.eye[0], s.at[14] - S.eye[2]) < 60);
    if (!near.length || this.view === "above") return false;
    const bike = this.bike_frame(g);
    this.standing = near.map((s) => {
      const road = s.road ?? s.floor, m = new Float32Array(s.at);
      for (const i of [1, 5, 9]) m[i] = -m[i];
      m[13] = 2 * (road + 0.004) - m[13];
      return { ...s, at: m, floor: -1e4, far: 1 };
    });
    // (seen from above the road, the mirrored car is lit as the real one: the light is mirrored with it)
    this.seen = { ...S, lamp: at(bike.F, 0, 0.5, 0.5), lampd: bike.F.f, mirrored: true };
    this.draw_models();
    this.standing = all; this.seen = S;
    return true;
  };

  // Stand one: F its frame, stretched to be W wide and L long (its height goes with its length).
  R.stand_real = function (m, F, { W = null, L = null, H = null, paint = ZERO, on = 1, roll = 0, steer = 0, bend = 0, floor = null, road = null, walk = null } = {}) {
    const mid = m.info.mid && H && L, kz = mid ? H / m.size[1] : L ? L / m.size[2] : 1, more = mid ? L / kz - m.size[2] : 0, kx = W ? W / m.size[0] : kz, ky = H ? H / m.size[1] : kz;
    const r = scale(F.r, kx), u = scale(F.u, ky), f = scale(F.f, kz);
    this.standing.push({ m, walk, more, paint, on, roll: roll / kz, steer, bend, road, floor: floor ?? F.o[1], at: new Float32Array([...r, 0, ...u, 0, ...f, 0, ...F.o, 1]) });
  };

  // --- the bike, its rider and its passenger ----------------------------------------------------------------
  const bike_model = R.bike_model;
  R.bike_model = function (g, F, L, h) {
    const m = this.reals.bike;
    if (!m) return bike_model.call(this, g, F, L, h);
    const s = Math.max(-1, Math.min(1, (this.lean_of === g ? this.lean : 0) / 0.7)), kick = g.kick ? (g.kick[0] === "left" ? -1 : 1) : 0, t = g.t, floor = F.o[1];
    this.stand_real(m, F, { roll: g.y * UNIT * 0.3, steer: s * 0.1, bend: s * 0.24, floor, road: F.o[1] - h });
    if (kick) {
      this.stand(this.model(`leg ${kick} true`, (B) => X.kit.passenger_leg(B, kick, true)), F, { floor });
      this.dot(at(F, kick * 0.64, 0.48, -0.18), [1.5, 1.2, 0.3], 0.5, 0.5);
    }
    const I = m.info;
    this.dot(at(F, 0, I.tail[0], I.tail[1]), [2.4, 0.1, 0.05], 0.12, 0.8);
    for (const sd of [-1, 1]) this.dot(at(F, sd * I.head[2], I.head[0], I.head[1]), [1.6, 1.6, 1.4], 0.2, 0.5);
    const road = X.frame(add(F.o, [0, 0.012 - h, 0]), F.f);
    this.glow_quad(at(road, 0, 0, L / 2 + 2.8), road, 1.2, 5.0, [0.8, 0.85, 0.7], 0.09 * (1 - (this.day || 0)));
    if (Math.abs(s) > 0.8 && g.air <= 0 && !g.top && g.state === "ride" && !g.carried)                // sparks from the peg on the road
      for (let i = 0; i < 5; i++) { const a = (t * 6 + i / 5) % 1; this.dot(at(F, s * (0.2 + 0.05 * Math.sin(i * 9)), 0.06 + 0.12 * a * (1 - a) * 4, 0.05 - a * 0.8), [3, 1.7, 0.5], 0.09, 1 - a); }
  };

  // --- the cars -----------------------------------------------------------------------------------------------
  const PAINTS = [[0.42, 0.44, 0.47], [0.5, 0.505, 0.49], [0.035, 0.037, 0.042], [0.42, 0.012, 0.016], [0.014, 0.06, 0.26], [0.012, 0.11, 0.075], [0.4, 0.2, 0.03], [0.13, 0.14, 0.16], [0.4, 0.38, 0.33]];
  const CABS = [[0.012, 0.1, 0.055], [0.3, 0.012, 0.012], [0.36, 0.37, 0.35], [0.014, 0.05, 0.17], [0.05, 0.053, 0.05], [0.42, 0.24, 0.03]];
  // The drums and barricades on the road.
  R.real_prop = function (g, v, F, W, L) {
    const m = this.reals[v.kind];
    if (!m || (v.kind !== "barrel" && v.kind !== "barrier") || this.world === "ponies" || this.world === "bosch") return false;
    const T = X.frame(F.o, F.f, { yaw: v.kind === "barrel" ? v.y * 7 : 0 }), t = g.t;
    if (v.kind === "barrel") {
      this.stand_real(m, T, { W: W * 0.95, L: W * 0.95, H: 0.62 });
      if (Math.sin(t * 6 + v.x) > 0.2) this.dot(at(F, 0, 0.6, 0), [2.4, 1.1, 0.1], 0.3, 0.6);
      return true;
    }
    this.stand_real(m, T, { W, L: Math.min(L, 0.4), H: 0.66 });
    for (const s of [-1, 1]) if ((Math.floor(t * 3) + (s > 0 ? 1 : 0)) % 2) this.dot(at(F, s * W * (m.info.lamp || 0.4), 0.62, 0), [2.5, 1.3, 0.1], 0.45, 0.8);
    return true;
  };
  R.real_truck = function (g, v, F, W, L) {
    const m = this.reals.truck;
    if (!m || this.world === "ponies" || this.world === "bosch") return false;
    const n = this.real_look(v).n;
    this.stand_real(m, F, { W: W * (m.info.wide || 1), L, H: C.BIG.roof, paint: CABS[n % CABS.length], on: v.wrecked ? 0 : 1, roll: v.y * UNIT * 0.3 });
    if (v.wrecked) return true;
    for (const s of [-1, 1]) {
      this.dot(at(F, s * W * 0.36, 0.27, L / 2 + 0.02), [1.5, 1.45, 1.3], 0.32, 0.6);
      this.dot(at(F, s * W * 0.34, 0.3, -L / 2 - 0.03), [2.2, 0.1, 0.05], 0.24, 0.7);
      this.glow_quad(at(F, s * W * 0.36, 0.012, -L / 2 - 0.5), F, 0.16, 1.0, [1, 0.05, 0.03], 0.12);
    }
    this.glow_quad(at(F, 0, 0.01, L / 2 + 1.7), F, W * 1.1, 3.0, [0.9, 0.9, 0.7], 0.09);
    if (v.blink > 0 && Math.floor(v.blink * 4) % 2) { const s = (v.next_lane + 0.5 > v.x ? 1 : -1) * (v.oncoming ? -1 : 1); for (const z of [-L / 2, L / 2]) this.dot(at(F, s * W * 0.48, 0.3, z), [2.8, 1.3, 0.1], 0.35, 0.8); }
    return true;
  };
  const STYLES = ["sedan", "hatch", "coupe", "suv"];
  R.real_look = function (v) {                                     // (kept for as long as the car is there)
    this.real_looks = this.real_looks || new WeakMap();
    let l = this.real_looks.get(v);
    if (!l) { const n = Math.trunc(Math.abs(v.x * 137 + v.speed * 71 + v.y * 3)); this.real_looks.set(v, l = { n, paint: PAINTS[Math.trunc(n / 5) % PAINTS.length] }); }
    return l;
  };
  const car_model = R.car_model;
  R.car_model = function (g, v, F, W, L, paint_, kind, flash, burnt = false) {
    const old = () => car_model.call(this, g, v, F, W, L, paint_, kind, flash, burnt);
    if ((this.world === "mars" && kind !== "car") || (this.moon && kind === "car")) return old();
    const look = this.real_look(v), there = STYLES.filter((s) => this.reals[s]);
    const m = this.reals[kind === "car" ? there[look.n % there.length] : kind];
    if (!m) return old();
    this.stand_real(m, F, { W: W * (m.info.wide || 1), L, H: L / m.size[2] * m.size[1] * (m.info.tall || 1), paint: look.paint, on: burnt ? 0 : 1, roll: v.y * UNIT * 0.3 });
    if (burnt) return;
    const { ly = 0.27, ry = 0.29, bar } = m.info;
    for (const s of [-1, 1]) {
      this.dot(at(F, s * W * 0.34, ly, L / 2 + 0.0), [1.5, 1.45, 1.3], 0.24, 0.5);
      this.dot(at(F, s * W * 0.36, ry, -L / 2 - 0.02), [2, 0.1, 0.05], 0.22, 0.45);
      this.glow_quad(at(F, s * W * 0.33, 0.012, -L / 2 - 0.5), F, 0.16, 1.0, [1, 0.05, 0.03], this.film ? 0.1 : 0.3);
    }
    this.glow_quad(at(F, 0, 0.01, L / 2 + 1.7), F, W * 1.1, 3.0, [0.9, 0.9, 0.7], 0.1);
    if (v.blink > 0 && Math.floor(v.blink * 4) % 2) {
      const s = (v.next_lane + 0.5 > v.x ? 1 : -1) * (v.oncoming ? -1 : 1);
      for (const [y, z] of [[ry, -L / 2], [ly, L / 2 - 0.03]]) { this.dot(at(F, s * W * 0.47, y, z), [3.2, 1.5, 0.1], 0.12, 1); this.dot(at(F, s * W * 0.48, y, z), [2.5, 1.2, 0.1], 0.4, 0.7); }
    }
    if (kind === "police" && bar) {
      const [a, b] = flash ? [[4, 0.2, 0.15], [0.2, 0.4, 4]] : [[0.2, 0.4, 4], [4, 0.2, 0.15]];
      for (const [s, c] of [[-1, a], [1, b]]) for (const k of [0.09, 0.2]) { this.dot(at(F, s * W * k, bar[0], bar[1] * L), c, 0.13, 1); this.dot(at(F, s * W * k, bar[0] + 0.01, bar[1] * L), c, 0.7, 0.28); }
    }
    const under = { federal: [0.5, 0.1, 0.9], rogue: [0.8, 0.9, 1.2], police: [0.1, 0.3, 1.0] }[kind];
    if (under) this.glow_quad(at(F, 0, 0.02, 0), F, W * 1.5, L * 1.2, under, 0.18);
    if (kind === "rogue") for (let k = 1; k < 10; k++) for (const sd of [-1, 1]) this.dot(at(F, sd * W * 0.36, 0.18, -L / 2 - k * 0.22), [1.4, 1.5, 1.8], 0.14, 0.35 * (1 - k / 10));
  };
})();
