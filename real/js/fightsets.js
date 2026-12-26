"use strict";
// The Fight's arenas made real: stone, wood, snow, wet concrete and marble under one film light, a real sky,
// scanned-looking props made in Tripo 3D (models/sets/*.js), the fighters' shadows on the floor and their
// reflection in it. The two walls of a fight are sheets of falling code now. Loaded after fightreal.js.
(function () {
  const { add, sub, scale, norm, crossv } = MR.chase3d;
  const { m4, shader, Batch } = MR.gl;
  const { FightRenderer, ARENAS, SIDE } = MR.fight3d;
  const { TEAM, mix, mix3, clamp01 } = MR.fightbody;
  const { LIGHT, SKIN_FS, PLAIN, picture, bytes } = MR.fightreal;
  if (PLAIN) return;
  const R = FightRenderer.prototype, PROPS = (MR.sets = MR.sets || {});

  // --- noise, and the sky --------------------------------------------------------------------------------------
  const NOISE = `
    uniform sampler2D u_noise;
    float fh(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
    float fn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return textureLod(u_noise, (i + f + 0.5) / 256.0, 0.0).r; }
    float fb(vec2 p) { return fn(p) * 0.5 + fn(p * 2.03 + 11.0) * 0.26 + fn(p * 4.1 + 5.0) * 0.15 + fn(p * 8.3 + 2.0) * 0.09; }
    vec2 code(vec2 q, float t) {
      vec2 id = floor(q), f = fract(q); float h = fh(vec2(id.x, 3.0)), speed = 3.0 + 7.0 * h, len = 14.0 + 22.0 * fh(vec2(id.x, 9.0));
      float at = fract((id.y + t * speed) / len + h * 17.0), tail = pow(1.0 - at, 2.5) * step(0.25, fh(vec2(id.x, 5.0)));
      vec2 g = floor(f * vec2(5.0, 6.0)); float swap = floor(t * (1.0 + 3.0 * fh(id)) + 9.0 * fh(id + 2.0));
      float ink = step(0.48, fh(g + id * 7.0 + swap * 13.0)) * step(0.5, g.x) * step(0.5, g.y);
      return vec2(ink * tail, ink * step(at, 1.0 / len));
    }`;
  const SKY = `
    uniform vec3 u_mid; uniform vec3 u_top; uniform vec3 u_sun; uniform vec3 u_sunc; uniform vec4 u_what; uniform vec4 u_hills; uniform float u_bolt;
    // u_what: the disc's size, how much cloud, stars, aurora. u_hills: how high, how snowy, 0/1 there, haze.
    vec3 sky(vec3 d, float blur) {
      float e = max(d.y, 0.0); vec3 sd = normalize(u_sun); float s = dot(d, sd);
      vec3 c = mix(u_fog, u_mid, smoothstep(0.0, 0.22, e)); c = mix(c, u_top, smoothstep(0.15, 0.7, e));
      c += u_sunc * (exp((s - 1.0) * 9.0) * 0.16 + exp((s - 1.0) * 60.0) * 0.24);
      if (u_what.z > 0.0 && blur < 0.5) { vec3 k = floor(d * 210.0); float h = fh(k.xy + k.z * 7.0); c += vec3(0.8, 0.95, 1.0) * step(0.9965, h) * smoothstep(0.05, 0.3, e) * (0.3 + fh(k.yz) * 0.9) * u_what.z * smoothstep(0.5, 0.1, length(fract(d * 210.0) - 0.5)); }
      if (u_what.w > 0.0) { float az = atan(d.x, -d.z); for (int i = 0; i < 3; i++) { float fi = float(i), w = az * (2.0 + fi) + u_time * 0.05 + fi * 2.0, b = 0.2 + fi * 0.08 + 0.06 * sin(w) + 0.03 * sin(w * 2.7), o = e - b;
        c += mix(vec3(0.05, 0.8, 0.4), vec3(0.3, 0.2, 0.7), smoothstep(0.0, 0.22, o)) * smoothstep(-0.012, 0.02, o) * exp(-max(o, 0.0) * 9.0) * (0.35 + 0.65 * fn(vec2(az * 26.0 + fi * 9.0, u_time * 0.25))) * 0.32 * u_what.w; } }
      if (u_what.x > 0.0) { vec3 r = normalize(cross(sd, vec3(0.0, 1.0, 0.0))), u = cross(r, sd); vec2 p = vec2(dot(d, r), dot(d, u)) / u_what.x; float q = length(p), w = max(fwidth(q), 0.01) + blur * 0.3;
        if (s > 0.0) c = mix(c, u_sunc * (1.35 - 0.5 * fb(p * 2.2 + 3.0)), 1.0 - smoothstep(1.0 - w, 1.0 + w, q)); }
      vec2 p = d.xz / (e + 0.16) * vec2(0.9, 1.3) + u_time * vec2(0.012, 0.004); float n = fb(p), thick = smoothstep(0.62 - 0.4 * u_what.y, 0.92 - 0.3 * u_what.y, n), rim = clamp((n - fb(p + sd.xz * 0.12)) * 5.0, 0.0, 1.0);
      vec3 cl = mix(u_mid * 1.25 + u_fog * 0.4, u_top, thick * 0.75) + u_sunc * (rim * 0.2 + 0.1) * (0.12 + pow(max(s, 0.0), 5.0));
      c = mix(c, cl + vec3(0.5, 0.6, 0.8) * u_bolt * n, thick * smoothstep(0.01, 0.12, e) * min(1.0, u_what.y * 1.4));
      if (u_hills.z > 0.5) { float az = atan(d.x, -d.z); for (int i = 2; i >= 0; i--) { float fi = float(i), f = 1.0 + fi * 0.7, base = az * (3.0 + 2.5 * fi) + fi * 31.0, h = u_hills.x * (0.35 + 0.33 * fi) * (0.35 + 0.95 * fb(vec2(base, 3.0 + fi * 7.0))) + 0.004 * fn(vec2(base * 40.0, fi));
        if (d.y < h) { float g = fb(vec2(base * 7.0, (h - d.y) * 60.0 + fi * 9.0)), sn = u_hills.y * smoothstep(0.38, 0.62, g + (d.y / max(h, 0.01)) * 0.35 - 0.12);
          vec3 m = mix(vec3(0.02, 0.032, 0.03), vec3(0.5, 0.58, 0.66) * (0.35 + 0.9 * smoothstep(0.3, 0.7, fb(vec2(base * 7.0 + 0.4, (h - d.y) * 60.0 + fi * 9.0)))), sn) * (u_mid * 3.0 + u_sunc * 0.2); c = mix(m, u_fog, clamp(u_hills.w + fi * 0.16 + 0.35 * smoothstep(0.05, 0.0, d.y), 0.0, 0.96)); } } }
      c = mix(c, u_fog, exp(-e * 16.0) * 0.75);
      return c + vec3(0.24, 0.28, 0.36) * u_bolt * (0.3 + 0.7 * smoothstep(0.0, 0.5, e));
    }`;
  const SOFT = SKY.slice(0, SKY.indexOf("vec3 sky(")) + `
    vec3 sky(vec3 d, float blur) { float e = max(d.y, 0.0); vec3 sd = normalize(u_sun); vec3 c = mix(mix(u_fog, u_mid, smoothstep(0.0, 0.22, e)), u_top, smoothstep(0.15, 0.7, e)); float s = max(dot(d, sd), 0.0); c += u_sunc * (exp((s - 1.0) * 9.0) * 0.16 + exp((s - 1.0) * 60.0) * 0.3); float n = fn(d.xz / (e + 0.16) * vec2(1.4, 2.0)); return c * (1.0 + (n - 0.5) * 1.1 * u_what.y * (1.0 - blur)) + vec3(0.2, 0.24, 0.3) * u_bolt; }`;
  const SKY_VS = `in vec2 a_pos; out vec2 v_ndc; void main() { v_ndc = a_pos; gl_Position = vec4(a_pos, 0.9999, 1.0); }`;
  const SKY_FS = `uniform vec3 u_fog; uniform float u_time; uniform mat4 u_inv; uniform float u_rain; in vec2 v_ndc; out vec4 o;` + NOISE + SKY + `
    void main() {
      vec4 a = u_inv * vec4(v_ndc, -1.0, 1.0), b = u_inv * vec4(v_ndc, 1.0, 1.0); vec3 d = normalize(b.xyz / b.w - a.xyz / a.w), c = sky(d, 0.0);
      // the code behind it all, hardly there
      vec2 k = code(vec2(atan(d.x, -d.z) * 60.0, d.y * 62.0), u_time * 0.5); c += (vec3(0.03, 0.4, 0.14) * k.x + vec3(0.3, 0.7, 0.45) * k.y) * u_rain * smoothstep(0.02, 0.2, d.y);
      o = vec4(c, 1.0);
    }`;

  // --- surfaces -------------------------------------------------------------------------------------------------
  // kinds: 0 plain, 1 wood, 2 stone, 3 plaster/concrete, 4 metal, 5 lit paper, 6 roof tiles, 7 bamboo, 8 snow, 9 brick, 10 marble, 11 a tower's front, 12 leaves, 13 a lamp
  const FOGGED = `
    vec3 fogged(vec3 c, vec3 p) { float d = length(p - u_eye), f = 1.0 - exp(-max(0.0, d - 7.0) * u_fogd * (1.0 + 1.4 * exp(-max(p.y, 0.0) * 0.35))); vec3 v = normalize(p - u_eye); return mix(c, u_fog * 1.05 + u_sunc * 0.22 * pow(max(dot(v, normalize(u_sun)), 0.0), 8.0), clamp(f, 0.0, 1.0)); }`;
  const SET_VS = `
    uniform mat4 u_vp; uniform float u_time; in vec3 a_pos; in vec3 a_nrm; in vec3 a_col; in vec3 a_surf; in vec2 a_uv;
    out vec3 v_pos; out vec3 v_nrm; out vec3 v_col; out vec3 v_surf; out vec2 v_uv;
    void main() { v_pos = a_pos; if (a_surf.x > 6.5 && a_surf.x < 7.5 || a_surf.x > 11.5 && a_surf.x < 12.5) v_pos.x += sin(u_time * 0.9 + a_pos.x * 0.7 + a_pos.z) * 0.012 * a_pos.y; v_nrm = a_nrm; v_col = a_col; v_surf = a_surf; v_uv = a_uv; gl_Position = u_vp * vec4(v_pos, 1.0); }`;
  const SHADE = `
    vec3 bump(vec3 n, vec3 p, float h, float k) { vec3 px = dFdx(p), py = dFdy(p), r1 = cross(py, n), r2 = cross(n, px); float det = dot(px, r1); vec3 g = sign(det) * (dFdx(h) * r1 + dFdy(h) * r2); return normalize(abs(det) * n - g * k); }
    vec3 shine(vec3 n, vec3 V, vec3 p, vec3 c, float rough, float metal, float occ, float wet) {
      float a = max(rough * rough, 0.004), nv = clamp(dot(n, V), 0.0, 1.0), sh = shadow(p, n); vec3 dif = c * (1.0 - metal), f0 = mix(vec3(0.04), c, metal), r = reflect(-V, n);
      vec3 o = dif * u_keyc * max(dot(n, u_key), 0.0) * sh * 1.35 + gloss(n, V, u_key, u_keyc * 1.3, f0, a) * sh;
      vec3 rl = normalize(vec3(-u_key.x * 0.8, 0.45, -0.85)); o += dif * u_back * max(dot(n, rl), 0.0) * 0.4 + gloss(n, V, rl, u_back, f0, a);
      o += dif * mix(u_gnd, u_sky, n.y * 0.5 + 0.5) * 1.5 * occ;
      vec3 F = f0 + (max(vec3(1.0 - rough), f0) - f0) * pow(1.0 - nv, 5.0); o += (r.y > 0.0 ? sky(r, rough) : u_gnd) * F * occ;
      vec3 l = u_lamp.xyz - p; o += dif * vec3(1.0, 0.9, 0.72) * u_lamp.w * max(dot(n, normalize(l)), 0.0) / (0.15 + dot(l, l) * 3.0);
      for (int i = 0; i < u_lights; i++) { vec3 q = u_at[i].xyz - p; float d2 = dot(q, q); o += (dif * max(dot(n, normalize(q)), 0.0) + gloss(n, V, normalize(q), vec3(0.6), f0, max(a, 0.05))) * u_glow[i] * u_at[i].w / (0.25 + d2); }
      return o;
    }`;
  const LAMPS = `uniform vec4 u_at[8]; uniform vec3 u_glow[8]; uniform int u_lights;`;
  const SET_FS = LIGHT + LAMPS + NOISE + SOFT + FOGGED + SHADE + `
    in vec3 v_pos; in vec3 v_nrm; in vec3 v_col; in vec3 v_surf; in vec2 v_uv; out vec4 o;
    void main() {
      vec3 n = normalize(v_nrm), V = normalize(u_eye - v_pos), c = v_col, glow = vec3(0.0); vec2 q = v_uv; float kind = floor(v_surf.x + 0.5), rough = v_surf.y, h = 0.0, k = 1.0, metal = 0.0, occ = 1.0, far = length(u_eye - v_pos);
      if (kind == 12.0 || kind == 5.0) { if (dot(n, V) < 0.0) n = -n; }
      if (kind == 1.0) {                                         // wood: long fibres, rings, knots
        float g = fn(vec2(q.x * 1.4, q.y * 38.0)) * 0.55 + fn(vec2(q.x * 4.0, q.y * 110.0)) * 0.3, w = fb(vec2(q.x * 0.8, q.y * 7.0)); h = g * 0.0035; c *= 0.55 + 0.6 * g + 0.45 * w; rough = clamp(rough + 0.25 * (g - 0.4), 0.15, 1.0);
      } else if (kind == 2.0) { float g = fb(q * 3.0), f = fb(q * 19.0); h = g * 0.02 + f * 0.007; c *= 0.5 + 0.55 * g + 0.45 * f; c = mix(c, vec3(0.045, 0.07, 0.03), smoothstep(0.52, 0.72, fb(q * 2.0 + 9.0)) * (0.35 + 0.65 * max(n.y, 0.0)) * v_surf.z); }
      else if (kind == 3.0) { float g = fb(q * 1.2), f = fb(q * 26.0); h = f * 0.003; c *= 0.6 + 0.5 * g + 0.2 * f; c *= 1.0 - 0.4 * smoothstep(0.5, 0.75, fn(vec2(q.x * 4.0, q.y * 0.35))) * v_surf.z; }      // (streaks the rain left)
      else if (kind == 4.0) { float g = fb(q * 4.0), ru = smoothstep(0.5, 0.68, g) * v_surf.z; h = fn(q * 60.0) * 0.0006 * ru; c = mix(c, vec3(0.16, 0.06, 0.025) * (0.5 + fn(q * 30.0)), ru); metal = 1.0 - ru; rough = mix(rough, 0.85, ru); }
      else if (kind == 5.0) { float g = fb(q * vec2(9.0, 30.0)) * 0.5 + fb(q * 60.0) * 0.5; glow = c * v_surf.z * (0.72 + 0.45 * g) * (0.75 + 0.35 * fb(q * 0.9)); c *= 0.6; rough = 0.95; }
      else if (kind == 6.0) { vec2 t = q / vec2(0.22, 0.26); t.x += 0.0; float x = fract(t.x) - 0.5, y = fract(t.y); h = (sqrt(max(0.0, 0.25 - x * x)) * 0.09 + (1.0 - y) * 0.03); c *= (0.6 + 0.6 * fh(floor(t))) * (0.35 + 0.65 * smoothstep(0.0, 0.16, y)) * (0.55 + 1.0 * sqrt(max(0.0, 0.25 - x * x)) * 1.4); }
      else if (kind == 7.0) { float y = fract(q.x / 0.42), ring = smoothstep(0.03, 0.0, abs(y - 0.03)); h = -smoothstep(0.05, 0.0, abs(y - 0.06)) * 0.004; c *= (0.7 + 0.5 * fb(vec2(q.x * 2.0, q.y * 40.0))) * (1.0 - 0.45 * ring); c = mix(c, vec3(0.42, 0.42, 0.33), smoothstep(0.045, 0.0, abs(y - 0.11)) * 0.45); c = mix(c, vec3(0.22, 0.17, 0.06), smoothstep(0.55, 0.8, fn(vec2(q.x * 0.6, 4.0))) * 0.5); }
      else if (kind == 8.0) { float g = fb(q * 2.0), f = fn(q * 70.0); h = g * 0.05 + f * 0.0012; c *= 0.86 + 0.2 * g; glow = vec3(0.7) * step(0.985, fh(floor(q * 160.0))) * pow(max(dot(n, normalize(u_key + V)), 0.0), 6.0) * smoothstep(9.0, 3.0, far); }
      else if (kind == 9.0) { vec2 t = q / vec2(0.24, 0.075); t.x += 0.5 * mod(floor(t.y), 2.0); vec2 f = abs(fract(t) - 0.5), e = smoothstep(vec2(0.5), vec2(0.46, 0.4), f); float m = e.x * e.y; h = m * 0.008 + fb(q * 30.0) * 0.003; c = mix(vec3(0.09, 0.088, 0.08), c * (0.5 + 0.8 * fh(floor(t))), m) * (0.65 + 0.6 * fb(q * 2.0)); }
      else if (kind == 10.0) { float w = fb(q * 1.6 + fb(q * 1.1) * 2.6), v = pow(1.0 - abs(w * 2.0 - 1.0), 14.0); c = mix(c * (0.55 + 0.9 * fb(q * 3.0)), vec3(0.42, 0.5, 0.42), v * 0.55); vec2 t = abs(fract(q / vec2(1.2, 1.5)) - 0.5); c *= 1.0 - 0.6 * smoothstep(0.494, 0.498, max(t.x, t.y)); }
      else if (kind == 11.0) {                                   // a tower: its windows, each a little room
        vec2 t = q / vec2(1.5, 1.9), id = floor(t), f = fract(t); float on = fh(id + v_surf.z * 91.0), win = step(0.12, f.x) * step(f.x, 0.88) * step(0.18, f.y) * step(f.y, 0.86), px = fwidth(t.x); win = mix(win, 0.5, clamp(px * 1.6 - 0.3, 0.0, 1.0));
        c *= 0.6 + 0.6 * fb(q * 0.5); vec3 room = mix(vec3(0.7, 0.95, 0.65), vec3(1.0, 0.72, 0.38), step(0.6, fh(id + 7.0))) * (0.3 + 0.9 * fh(id + 3.0)) * (0.45 + 0.55 * f.y) * (0.6 + 0.4 * step(0.4, fract(f.x * 3.0 + on * 9.0)));
        if (abs(n.y) < 0.5) { glow = room * win * step(0.72, on) * 0.85; c = mix(c, vec3(0.012, 0.018, 0.018), win); rough = mix(0.9, 0.12, win); } }
      else if (kind == 12.0) { c *= 0.6 + 0.7 * fh(floor(v_pos.xy * 5.0)); float th = max(dot(-n, u_key), 0.0) + 0.5 * max(dot(-V, normalize(u_sun)), 0.0); glow = c * vec3(1.1, 1.3, 0.5) * (u_keyc * 0.35 + u_sunc * 0.6) * th; rough = 0.55; }
      else if (kind == 14.0) { c *= 0.75 + 0.5 * fh(floor(v_pos.xy * 9.0)); if (dot(n, V) < 0.0) n = -n; glow = c * (u_keyc * 0.1 + u_sunc * 0.12 + u_sky * 0.8) * (0.4 + max(dot(-n, u_key), 0.0)); rough = 0.7; }
      else if (kind == 13.0) { glow = c * v_surf.z; }
      if (h != 0.0) n = bump(n, v_pos, h, clamp(1.6 - far * 0.05, 0.2, 1.0));
      if (kind != 11.0) occ *= 0.45 + 0.55 * smoothstep(-0.05, 0.6, v_pos.y);
      vec3 col = shine(n, V, v_pos, c, clamp(rough, 0.08, 1.0), metal, occ, 0.0) + glow;
      o = vec4(fogged(col, v_pos) * u_dim, 1.0);
    }`;

  // The floor. Its alpha is how little of the world shows in it.
  const FLOOR_VS = `uniform mat4 u_vp; in vec3 a_pos; out vec3 v_pos; void main() { v_pos = a_pos; gl_Position = u_vp * vec4(a_pos, 1.0); }`;
  const FLOOR_FS = LIGHT + LAMPS + NOISE + SOFT + FOGGED + SHADE + `
    uniform float u_floor; uniform float u_wet; uniform float u_side; uniform vec4 u_shock; uniform vec4 u_feet[4]; uniform vec3 u_tone; in vec3 v_pos; out vec4 o;
    void main() {
      vec2 p = v_pos.xz; vec3 V = u_eye - v_pos; float far = length(V); V /= far; vec3 n = vec3(0.0, 1.0, 0.0), c = u_tone; float h = 0.0, rough = 0.6, mir = 0.0, occ = 1.0, fine = clamp(1.4 - far * 0.05, 0.0, 1.0);
      
#if FLOOR == 0
      {                                       // big old slabs, wet from the rain
        vec2 t = p / vec2(1.15, 0.8); t.x += 0.5 * mod(floor(t.y), 2.0); vec2 id = floor(t), f = abs(fract(t) - 0.5) * vec2(1.15, 0.8); float e = max(f.x - 0.575, f.y - 0.4) + 0.012 + 0.006 * fn(p * 9.0), ew = max(0.006, fwidth(e) * 1.2), gap = smoothstep(-ew, ew, e), g = fb(p * 2.5 + id), s = fb(p * 22.0);
        c *= (0.62 + 0.5 * fh(id)) * (0.55 + 0.6 * g + 0.35 * s); c = mix(c, vec3(0.016, 0.026, 0.012), gap); h = (g * 0.012 + s * 0.005) - gap * 0.012;
        float pool = smoothstep(0.42, 0.62, fb(p * 0.75 + 3.0) + 0.12 * gap) * u_wet; h *= 1.0 - 0.94 * pool; rough = mix(0.55, 0.06, pool); c *= 1.0 - 0.45 * pool; mir = mix(0.12, 0.85, pool);
      }
#elif FLOOR == 1
      {                                // boards, polished by a hundred years of feet
        float w = 0.19, row = floor(p.y / w), x = p.x + fh(vec2(row, 1.0)) * 4.0, L = 2.7; vec2 id = vec2(floor(x / L), row), f = vec2(fract(x / L) * L, fract(p.y / w) * w); float gap = smoothstep(0.004, 0.0015, min(min(f.x, L - f.x), min(f.y, w - f.y)));
        float g = fn(vec2(x * 1.3, p.y * 42.0 + id.x * 7.0)) * 0.6 + fn(vec2(x * 5.0, p.y * 130.0)) * 0.25, v = fb(vec2(x * 0.7 + id.x * 9.0, p.y * 8.0 + row * 3.0)); c *= (0.65 + 0.55 * fh(id)) * (0.5 + 0.55 * g + 0.5 * v); c *= 1.0 - 0.85 * gap; h = g * 0.0012 - gap * 0.004; rough = 0.2 + 0.2 * g; mir = 0.42 * (1.0 - gap) * (0.75 + 0.4 * v);
      }
#elif FLOOR == 2
      {                                // the roof: old wet concrete, puddles, tar
        float g = fb(p * 1.6), s = fb(p * 30.0), tar = smoothstep(0.02, 0.012, abs(fract(p.x / 3.1 + 0.02 * fn(p.yy * 5.0)) - 0.5) * 3.1 - 0.02); c *= 0.5 + 0.55 * g + 0.4 * s; c = mix(c, vec3(0.012), tar * 0.8); h = s * 0.004;
        float pool = smoothstep(0.4, 0.56, fb(p * 0.62 + 7.0)); vec2 id = floor(p * 2.4), m = fract(p * 2.4) - 0.5; float t = fract(u_time * 1.4 + fh(id)), r = length(m + 0.3 * (vec2(fh(id + 3.0), fh(id + 5.0)) - 0.5)); h = mix(h, sin((r - t * 0.4) * 90.0) * exp(-abs(r - t * 0.4) * 40.0) * (1.0 - t) * 0.0025, pool); rough = mix(0.42, 0.05, pool); c *= 1.0 - 0.5 * pool; mir = mix(0.3, 0.94, pool);
      }
#elif FLOOR == 3
      {                                // trodden earth, leaves on it
        float g = fb(p * 1.7), s = fb(p * 16.0), st = smoothstep(0.62, 0.75, fn(p * 7.0)); c *= 0.45 + 0.6 * g + 0.6 * s; c = mix(c, vec3(0.05, 0.075, 0.025) * (0.5 + s), smoothstep(0.5, 0.7, fb(p * 0.9 + 5.0) + 0.05 * abs(p.y))); h = g * 0.04 + s * 0.02 + st * 0.012; rough = 0.85;
        for (int i = 0; i < 3; i++) { float fi = float(i); vec2 q = p * (5.0 + fi) + fi * 13.0, id = floor(q), m = fract(q) - 0.5 - 0.3 * (vec2(fh(id), fh(id + 9.0)) - 0.5); float a = fh(id + 2.0) * 6.28, l = length(vec2(dot(m, vec2(cos(a), sin(a))) * 0.8, dot(m, vec2(-sin(a), cos(a))) * 4.5)); float leaf = smoothstep(0.3, 0.26, l) * step(0.45, fh(id + 6.0)); c = mix(c, mix(vec3(0.2, 0.15, 0.05), vec3(0.09, 0.12, 0.03), fh(id + 8.0)) * (0.7 + 0.6 * s), leaf * fine); h += leaf * 0.006; }
      }
#elif FLOOR == 4
      {                                // snow, trampled where they fight
        float g = fb(p * 1.3), s = fn(p * 60.0), tr = smoothstep(3.6, 1.0, length(p * vec2(0.75, 1.3))), st = fb(p * 6.0); h = g * 0.07 + s * 0.0015 + tr * st * 0.045; c *= 0.84 + 0.2 * g; c = mix(c, c * vec3(0.6, 0.66, 0.72), tr * smoothstep(0.55, 0.35, st) * 0.65); rough = 0.75; occ = 1.0 - 0.35 * tr * smoothstep(0.5, 0.3, st);
      }
#elif FLOOR == 5
      {                                // a jetty's planks, grey and salty
        float w = 0.24, row = floor(p.x / w), y = p.y; vec2 f = vec2(fract(p.x / w) * w, y); float gap = smoothstep(0.012, 0.006, min(f.x, w - f.x)), g = fn(vec2(p.y * 1.6 + row * 5.0, p.x * 50.0)) * 0.6 + fn(vec2(p.y * 6.0, p.x * 140.0)) * 0.3, v = fb(vec2(p.y * 0.7 + row * 7.0, p.x * 9.0));
        c *= (0.6 + 0.6 * fh(vec2(row, 2.0))) * (0.4 + 0.65 * g + 0.5 * v); c = mix(c, vec3(0.004), gap); float nail = smoothstep(0.012, 0.008, length(vec2(abs(f.x - w * 0.5) - w * 0.3, fract(p.y / 1.6) * 1.6 - 0.1))); c = mix(c, vec3(0.03, 0.02, 0.015), nail); h = g * 0.005 - gap * 0.02 + fh(vec2(row, 5.0)) * 0.004;
        float pool = smoothstep(0.48, 0.62, fb(p * 0.8 + 2.0)) * u_wet; h *= 1.0 - 0.8 * pool; rough = mix(0.6, 0.12, pool); c *= 1.0 - 0.4 * pool; mir = mix(0.08, 0.6, pool) * (1.0 - gap);
}
#else
      {                                                   // marble squares, polished
        vec2 t = p / 0.9, id = floor(t), f = abs(fract(t) - 0.5); float odd = mod(id.x + id.y, 2.0), w = fb(p * 1.8 + id * 3.0 + fb(p * 1.3 + id) * 2.4), v = pow(1.0 - abs(w * 2.0 - 1.0), 12.0), gap = smoothstep(0.4935, 0.4965, max(f.x, f.y)); c = mix(vec3(0.014, 0.026, 0.02), u_tone, odd) * (0.7 + 0.5 * fb(p * 3.0)); c = mix(c, mix(vec3(0.22, 0.3, 0.24), vec3(0.09, 0.11, 0.09), odd), v * 0.6); c *= 1.0 - 0.7 * gap; rough = 0.09 + 0.12 * fb(p * 1.5); mir = 0.62 * (1.0 - gap);
      }
#endif
      n = bump(n, v_pos, h, fine);
      // the dark where feet and bodies meet the floor
      for (int i = 0; i < 4; i++) { vec2 d = (p - u_feet[i].xz) * vec2(1.0, 1.25); occ *= 1.0 - 0.6 * exp(-dot(d, d) * 26.0) * exp(-max(u_feet[i].y, 0.0) * 9.0) * u_feet[i].w; }
      float sh = shadow(v_pos, vec3(0.0, 1.0, 0.0)); vec3 col = shine(n, V, v_pos, c, rough, 0.0, occ, u_wet);
      // a heavy fall: the floor shows, for a moment, what it is made of
      float r = length(p - vec2(u_shock.x, 0.0)), wave = exp(-pow((r - u_shock.y * 7.0) * 2.4, 2.0)) * u_shock.z; if (wave > 0.004) { vec2 k = code(vec2(p.x * 9.0, p.y * 9.0), u_time); col += vec3(0.08, 1.3, 0.4) * (k.x + k.y) * wave * 1.6 + vec3(0.01, 0.1, 0.04) * wave; }
      float e = abs(p.x) - u_side; if (abs(e) < 0.6) { vec2 k = code(vec2(p.y * 9.0, e * 9.0), u_time * 0.4); col += vec3(0.03, 0.5, 0.17) * (exp(-abs(e) * 60.0) * 0.5 + (k.x + k.y) * exp(-abs(e) * 7.0) * 0.35); }
      float fr = 0.25 + 0.75 * pow(1.0 - clamp(V.y, 0.0, 1.0), 2.5); mir = clamp(mir * fr, 0.0, 0.9);
      o = vec4(fogged(col, v_pos), 1.0 - mir * exp(-max(0.0, far - 7.0) * 0.05));
    }`;

  // The land beyond: grass, snow, or the sea.
  const LAND_FS = LIGHT + LAMPS + NOISE + SOFT + FOGGED + SHADE + `
    uniform float u_floor; uniform vec3 u_tone; uniform vec3 u_deck; in vec3 v_pos; out vec4 o;
    void main() {
      if (v_pos.y < 0.0) { vec2 q = mix(u_eye.xz, v_pos.xz, u_eye.y / (u_eye.y - v_pos.y)); if (abs(q.x) < u_deck.x && q.y > u_deck.y && q.y < u_deck.z) discard; }
      vec2 p = v_pos.xz; vec3 V = normalize(u_eye - v_pos), c = u_tone, n; float far = length(u_eye - v_pos);
      if (u_floor > 0.5) {                                       // water
        float k = clamp(1.5 - far * 0.012, 0.12, 1.0); vec2 a = p * 0.55 + u_time * vec2(0.22, 0.3), b = p * 1.7 - u_time * vec2(0.35, 0.2); float e = 0.12; float h0 = fb(a) + 0.35 * fb(b), hx = fb(a + vec2(e, 0.0)) + 0.35 * fb(b + vec2(e, 0.0)), hz = fb(a + vec2(0.0, e)) + 0.35 * fb(b + vec2(0.0, e));
        n = normalize(vec3((h0 - hx) * 1.7 * k, 1.0, (h0 - hz) * 1.7 * k)); vec3 r = reflect(-V, n); r.y = abs(r.y); float F = 0.02 + 0.98 * pow(1.0 - max(dot(n, V), 0.0), 5.0); vec3 col = u_tone * (0.6 + 0.6 * h0) + sky(r, 0.3) * F + u_sunc * pow(max(dot(r, normalize(u_sun)), 0.0), 260.0) * 5.0; o = vec4(fogged(col, v_pos), 1.0); return;
      }
      float g = fb(p * 0.6), s = fb(p * 7.0); n = bump(normalize(cross(dFdy(v_pos), dFdx(v_pos)) + vec3(0.0, 1e-6, 0.0)), v_pos, s * 0.06 + g * 0.2, clamp(1.0 - far * 0.02, 0.0, 1.0)); if (n.y < 0.0) n = -n;
      c *= 0.45 + 0.7 * g + 0.5 * s; o = vec4(fogged(shine(n, V, v_pos, c, 0.85, 0.0, 1.0, 0.0), v_pos), 1.0);
    }`;

  // The walls of the fight: falling code, seen when somebody is near.
  const WALL_VS = `uniform mat4 u_vp; uniform float u_x; in vec2 a_pos; out vec3 v_pos; void main() { v_pos = vec3(u_x, 1.8 + a_pos.y * 1.8, -0.4 + a_pos.x * 2.1); gl_Position = u_vp * vec4(v_pos, 1.0); }`;
  const WALL_FS = `uniform float u_time; uniform float u_dim; uniform vec4 u_near; in vec3 v_pos; out vec4 o;` + NOISE + `
    void main() {      // u_near: how near, how high they are, how hard it was hit
      vec2 q = vec2(v_pos.z * 11.0, v_pos.y * 9.0), k = code(q, u_time * 0.8); float d2 = (v_pos.y - u_near.y) * (v_pos.y - u_near.y) + v_pos.z * v_pos.z;
      float a = 0.1 + 0.7 * u_near.x * exp(-d2 * 0.7) + u_near.z * 1.6 * exp(-d2 * 0.4); a *= smoothstep(3.6, 1.2, v_pos.y) * smoothstep(2.1, 1.2, abs(v_pos.z + 0.4));
      o = vec4((vec3(0.05, 0.95, 0.3) * k.x + vec3(0.7, 1.5, 0.9) * k.y + vec3(0.01, 0.09, 0.03)) * a * u_dim, 1.0);
    }`;
  const PROP_VS = `
    uniform mat4 u_vp; uniform vec3 u_low; uniform vec3 u_size; uniform vec4 u_put; uniform vec4 u_turn; uniform float u_time;       // (put: where, how big; turn: cos, sin, sway, mirrored)
    in vec3 a_pos; in vec3 a_nrm; in vec2 a_uv; out vec3 v_pos; out vec3 v_nrm; out vec2 v_uv; out vec3 v_own;
    vec3 way(vec3 p) { return vec3(p.x * u_turn.x + p.z * u_turn.y, p.y, p.z * u_turn.x - p.x * u_turn.y); }
    void main() { vec3 p = u_low + a_pos * u_size; v_own = vec3(0.0); v_pos = u_put.xyz + way(p) * u_put.w; float s = u_turn.z * max(p.y, 0.0) * u_put.w; v_pos.x += sin(u_time * 1.1 + v_pos.x * 0.8 + v_pos.y) * 0.012 * s; v_pos.z += cos(u_time * 0.8 + v_pos.x) * 0.008 * s; v_nrm = way(a_nrm); v_uv = a_uv; gl_Position = u_vp * vec4(v_pos, 1.0); }`;
  const PROP_FS = SKIN_FS.replace("void main() {", "uniform vec3 u_sun; uniform vec3 u_sunc; uniform float u_white; uniform float u_leaf;" + LAMPS + FOGGED + "\n    void main() {")
    .replace("float rough = clamp(orm.g", "skin = 0.0; c = mix(c, vec3(0.62, 0.68, 0.74), u_white * smoothstep(0.25, 0.7, g.y));\n      float rough = clamp(orm.g")
    .replace("o = vec4(lo3 * u_dim, 1.0);", `lo3 += c * vec3(1.0, 1.1, 0.7) * u_sunc * u_leaf * pow(max(dot(-V, normalize(u_sun)), 0.0), 2.0) * 0.35;
      for (int i = 0; i < u_lights; i++) { vec3 q = u_at[i].xyz - v_pos; lo3 += dif * (max(dot(n, normalize(q)), 0.0) * 0.8 + 0.2) * u_glow[i] * u_at[i].w / (0.3 + dot(q, q)); }
      o = vec4(fogged(lo3, v_pos) * u_dim, 1.0);`);

  // --- building ----------------------------------------------------------------------------------------------------
  const LAY = [["a_pos", 3], ["a_nrm", 3], ["a_col", 3], ["a_surf", 3], ["a_uv", 2]];
  class Site {
    constructor(batch) { this.b = batch; }
    v(p, n, c, s, u) { this.b.vertex(p[0], p[1], p[2], n[0], n[1], n[2], c[0], c[1], c[2], s[0], s[1], s[2], u[0], u[1]); }
    quad(a, b, c, d, col, s, [u0, v0, u1, v1] = [0, 0, len3(sub(b, a)), len3(sub(d, a))], n = norm(crossv(sub(b, a), sub(d, a)))) {
      for (const [p, u] of [[a, [u0, v0]], [b, [u1, v0]], [c, [u1, v1]], [a, [u0, v0]], [c, [u1, v1]], [d, [u0, v1]]]) this.v(p, n, col, s, u);
    }
    // A box: middle, size, colour; the grain runs along its longest side.
    box(kind, x, y, z, sx, sy, sz, col, { rough = 0.7, g = 0, ry = 0, rz = 0 } = {}) {
      const s = [sx, sy, sz], long = s.indexOf(Math.max(...s)), C = Math.cos(ry), S = Math.sin(ry), c = Math.cos(rz), n_ = Math.sin(rz), surf = [kind, rough, g], off = Math.abs(x * 3.7 + z * 1.3 + y);
      const T = (p) => { const a = p[0] * c - p[1] * n_, b = p[0] * n_ + p[1] * c; return [x + a * C + p[2] * S, y + b, z - a * S + p[2] * C]; }, D = (p) => sub(T(p), [x, y, z]);
      for (let a = 0; a < 3; a++) for (const sg of [-1, 1]) {
        let b = (a + 1) % 3, d = (a + 2) % 3; if (d === long) [b, d] = [d, b];
        const P = (i, j) => { const p = [0, 0, 0]; p[a] = sg * s[a] / 2; p[b] = i * s[b] / 2; p[d] = j * s[d] / 2; return p; }, n = [0, 0, 0]; n[a] = sg;
        const U = (i, j) => kind >= 9 && kind <= 11 || kind === 6 || kind === 3 ? (() => { const p = P(i, j); return a === 1 ? [p[0] + x, p[2] + z] : [a === 0 ? p[2] + z : p[0] + x, p[1] + y]; })() : [i * s[b] / 2 + off, j * s[d] / 2 + a * 3.1 + off];
        for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) this.v(T(P(i, j)), D(n), col, surf, U(i, j));
      }
    }
    tube(kind, a, b, r0, r1, col, { rough = 0.7, g = 0, n = 10, cap = false, u0 = 0 } = {}) {
      const ax = norm(sub(b, a)), up = Math.abs(ax[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0], u = norm(crossv(ax, up)), v = crossv(ax, u), L = len3(sub(b, a)), surf = [kind, rough, g];
      const at = (k) => { const t = k / n * Math.PI * 2; return add(scale(u, Math.cos(t)), scale(v, Math.sin(t))); };
      for (let k = 0; k < n; k++) {
        const d0 = at(k), d1 = at(k + 1), w0 = k / n * 6.28 * r0, w1 = (k + 1) / n * 6.28 * r0, A = [add(a, scale(d0, r0)), d0, [u0, w0]], B = [add(b, scale(d0, r1)), d0, [u0 + L, w0]], C = [add(b, scale(d1, r1)), d1, [u0 + L, w1]], D = [add(a, scale(d1, r0)), d1, [u0, w1]];
        for (const [p, m, q] of [A, B, C, A, C, D]) this.v(p, m, col, surf, q);
        if (cap) for (const [p, m, q] of [[b, ax, [0, 0]], [add(b, scale(d0, r1)), ax, [d0[0], d0[2]]], [add(b, scale(d1, r1)), ax, [d1[0], d1[2]]]]) this.v(p, m, col, surf, q);
      }
    }
    ball(kind, x, y, z, r, col, { rough = 0.7, g = 0, sy = 1, N = 16, M = 10, lump = 0 } = {}) {
      const P = (i, j) => { const t = i / N * Math.PI * 2, f = j / M * Math.PI - Math.PI / 2, d = [Math.cos(f) * Math.cos(t), Math.sin(f), Math.cos(f) * Math.sin(t)], q = r * (1 + lump * Math.sin(d[0] * 5 + x * 3) * Math.sin(d[1] * 6 + z) * Math.sin(d[2] * 5 + x)); return [[x + d[0] * q, y + d[1] * q * sy, z + d[2] * q], norm([d[0], d[1] / sy, d[2]]), [t * r, f * r]]; };
      for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) for (const [a, b] of [[i, j], [i + 1, j], [i + 1, j + 1], [i, j], [i + 1, j + 1], [i, j + 1]]) { const [p, n, u] = P(a, b); this.v(p, n, col, [kind, rough, g], u); }
    }
    leaf(p, d, L, w, col) {                                   // one long leaf, folded a little along its middle
      const s = norm(crossv(d, [0.2, 1, 0.1])), m = add(p, scale(d, L * 0.45)), t = add(add(p, scale(d, L)), [0, -L * 0.18, 0]), n = norm(crossv(s, d));
      for (const e of [-1, 1]) for (const q of [p, add(m, add(scale(s, e * w), [0, -w * 0.4, 0])), t]) this.v(q, n, col, [12, 0.6, 0], [0, 0]);
    }
  }
  // Petals over the blossom of a scanned tree: thousands, each lying on its surface.
  function blossom(S, put, rnd, many) {
    const P = PROPS.cherry; if (!P || !P.lods[1].v) return;
    const [, x, y, z, high, turn] = put, raw = bytes(P.lods[1].v), d = new DataView(raw.buffer), n = raw.length / 16, k = high / P.size[1], c = Math.cos(turn), s = Math.sin(turn);
    for (let i = 0; i < many; i++) {
      const o = Math.floor(rnd(0, n - 0.01)) * 16, q = [0, 1, 2].map((a) => P.low[a] + d.getUint16(o + a * 2, true) / 65535 * P.size[a]), m = [0, 1, 2].map((a) => d.getInt8(o + 8 + a) / 127), t = (v) => [v[0] * c + v[2] * s, v[1], v[2] * c - v[0] * s];
      if (q[1] - P.low[1] < P.size[1] * 0.42 || Math.hypot(q[0], q[2]) < 0.1) continue;
      const w = t(q), nn = norm(add(t(m), [rnd(-0.7, 0.7), rnd(-0.7, 0.7), rnd(-0.7, 0.7)])), j = () => rnd(-0.16, 0.16), at = [x + w[0] * k + nn[0] * 0.05 + j(), y + (w[1] - P.low[1]) * k + nn[1] * 0.05 + j(), z + w[2] * k + nn[2] * 0.05 + j()], e = rnd(0.03, 0.055), u = norm(crossv(nn, [0.3, 1, 0.2])), v = crossv(nn, u), col = mix3([0.62, 0.34, 0.4], [0.8, 0.62, 0.66], rnd(0, 1));
      for (let a = 0; a < 5; a++) { const f = a * 1.2566, g0 = add(scale(u, Math.cos(f - 0.5) * e), scale(v, Math.sin(f - 0.5) * e)), g1 = add(scale(u, Math.cos(f + 0.5) * e), scale(v, Math.sin(f + 0.5) * e)), up = scale(nn, e * 0.45); S.v(at, nn, scale(col, 0.7), [14, 0.7, 0], [0, 0]); S.v(add(add(at, g0), up), nn, col, [14, 0.7, 0], [0, 0]); S.v(add(add(at, g1), up), nn, col, [14, 0.7, 0], [0, 0]); }
    }
  }
  const len3 = (a) => Math.hypot(a[0], a[1], a[2]);

  // --- the seven places ----------------------------------------------------------------------------------------------
  // light: [x, y, z, strength, colour]; props: [name, x, y, z, height, turn, { sway, white }]
  const FILM = {
    "Temple courtyard": {
      fog: [0.05, 0.075, 0.07], mid: [0.022, 0.04, 0.042], top: [0.004, 0.009, 0.011], sun: [0.34, 0.3, -1], sunc: [0.85, 1.0, 0.92], sky: [0.055, 0.75, 0.5, 0], hills: [0.2, 0, 1, 0.55], key: [0.5, 0.8, 0.55], keyc: [0.92, 0.98, 0.9], amb: [0.075, 0.105, 0.1], gnd: [0.03, 0.036, 0.03], back: [0.6, 0.85, 0.75],
      fogd: 0.026, tone: [0.15, 0.155, 0.15], what: 0, wet: 1, land: [0.03, 0.04, 0.022], weather: "petal", code: 0.5,
      props: [["torii", 0, 0, -7.2, 4.6, 0], ["torii", 0, 0, -14, 4.6, 0], ["torii", 0, 0, -21, 4.6, 0], ["lantern", -3.5, 0, -3.7, 1.75, 0.2], ["lantern", 3.5, 0, -3.7, 1.75, -0.3], ["lantern", -4.2, 0, -8.5, 1.75, 0], ["lantern", 4.2, 0, -8.5, 1.75, 0], ["lantern", -4.6, 0, -14, 1.75, 0], ["lantern", 4.6, 0, -14, 1.75, 0],
        ["cherry", -6.6, 0, -7.5, 5.2, 0.4, { sway: 1 }], ["cherry", 6.9, 0, -8.8, 5.8, 2.1, { sway: 1 }], ["cherry", -9.8, 0, -15, 6.5, 3.4, { sway: 1 }], ["cherry", 10.6, 0, -16.5, 6.4, 5, { sway: 1 }], ["pagoda", -13, -0.4, -36, 21, 0.3], ["pagoda", 21, -0.4, -58, 25, 0.8]],
      lights: [[-3.5, 1.25, -3.4, 0.55, [1.0, 0.55, 0.2]], [3.5, 1.25, -3.4, 0.55, [1.0, 0.55, 0.2]], [-4.2, 1.25, -8.2, 0.8, [1.0, 0.55, 0.2]], [4.2, 1.25, -8.2, 0.8, [1.0, 0.55, 0.2]], [-4.6, 1.25, -13.7, 0.9, [1.0, 0.55, 0.2]], [4.6, 1.25, -13.7, 0.9, [1.0, 0.55, 0.2]]],
      build(S) {
        for (const s of [-1, 1]) {                             // the walls round the court, tiles on them
          for (let i = 0; i < 9; i++) { const z = -4 - i * 3.2; S.box(3, s * 14.5, 1.0, z, 0.4, 2.2, 3.2, [0.3, 0.3, 0.27], { g: 1 }); S.box(1, s * 14.28, 1.1, z + 1.6, 0.16, 2.3, 0.18, [0.08, 0.05, 0.035]); }
          for (const e of [-1, 1]) S.quad([s * 14.5, 2.75, -32], [s * 14.5, 2.75, 0], [s * 14.5 + e * 0.75, 2.2, 0], [s * 14.5 + e * 0.75, 2.2, -32], [0.09, 0.1, 0.105], [6, 0.45, 0], [0, 0, 32, 0.93], norm([e * 0.6, 0.8, 0]));
        }
        for (const [x, z] of [[-3.5, -3.7], [3.5, -3.7], [-4.2, -8.5], [4.2, -8.5], [-4.6, -14], [4.6, -14]]) S.ball(13, x, 1.22, z, 0.085, [1.0, 0.55, 0.18], { g: 4.5, N: 8, M: 6 });
      },
    },
    "Bamboo grove": {
      fog: [0.13, 0.19, 0.12], mid: [0.1, 0.17, 0.11], top: [0.03, 0.06, 0.045], sun: [-0.28, 0.34, -1], sunc: [1.0, 0.98, 0.62], sky: [0, 0.4, 0, 0], hills: [0.2, 0, 1, 0.8], key: [-0.45, 0.8, 0.5], keyc: [1.0, 0.98, 0.74], amb: [0.1, 0.15, 0.09], gnd: [0.05, 0.06, 0.03], back: [1.0, 1.0, 0.55],
      fogd: 0.05, tone: [0.12, 0.09, 0.055], what: 3, wet: 0, land: [0.05, 0.06, 0.028], weather: "leaf", code: 0.3, rays: true,
      props: [["lantern", -3.9, 0, -3.3, 1.7, 0.4], ["lantern", 4.1, 0, -4.4, 1.7, -0.4], ["rock", -5.4, -0.1, -4.6, 0.9, 1], ["rock", 2.6, -0.1, -5.4, 0.6, 2.4], ["rock", 6.3, -0.1, -4.2, 1.1, 4], ["rock", -2.3, -0.1, -7.5, 0.7, 5.2]],
      lights: [], build(S, rnd) {
        for (let i = 0; i < 210; i++) {
          const z = -3.3 - Math.pow(rnd(0, 1), 1.25) * 20, x = rnd(-1, 1) * (6.5 - z * 0.72), r = rnd(0.035, 0.068), lean = rnd(-0.5, 0.5), H = rnd(7, 10), near = z > -13;
          if (Math.abs(x - z * 0.24) < 1.1 && z < -4) continue;             // (a way through, toward the sun)
          const col = mix3([0.13, 0.25, 0.07], [0.25, 0.26, 0.09], rnd(0, 1)), at = (t) => [x + lean * t * t, t * H, z + lean * 0.4 * t * t], n = 6;
          for (let k = 0; k < n; k++) S.tube(7, at(k / n), at((k + 1) / n), r * (1 - 0.1 * k), r * (1 - 0.1 * (k + 1)), col, { rough: 0.35, n: near ? 9 : 5, u0: k * H / n });
          for (let k = 0; k < (near ? 34 : 14); k++) {
            const t = rnd(0.3, 1), p = at(t), a = rnd(0, 6.28), d = norm([Math.cos(a), rnd(-0.35, 0.45), Math.sin(a)]), q = add(p, scale(d, rnd(0.25, 0.75)));
            if (near && k % 3 === 0) S.tube(7, p, q, 0.006, 0.003, col, { n: 4 });
            for (let j = 0; j < 4; j++) { const b = a + rnd(-1.1, 1.1); S.leaf(q, norm([Math.cos(b), rnd(-0.75, 0.1), Math.sin(b)]), rnd(0.14, 0.27) * (near ? 1 : 1.5), 0.015 * (near ? 1 : 1.6), mix3([0.1, 0.2, 0.04], [0.2, 0.26, 0.07], rnd(0, 1))); }
          }
        }
        for (let i = 0; i < 160; i++) { const x = rnd(-9, 9), z = rnd(-9, -2.9), p = [x, 0, z]; for (let j = 0; j < 7; j++) { const a = rnd(0, 6.28); S.leaf(p, norm([Math.cos(a) * 0.5, 1, Math.sin(a) * 0.5]), rnd(0.12, 0.34), 0.011, [0.09, 0.14, 0.04]); } }
      },
    },
    "Rooftops in the rain": {
      fog: [0.04, 0.065, 0.06], mid: [0.03, 0.048, 0.046], top: [0.01, 0.016, 0.017], sun: [0.1, 0.12, -1], sunc: [0.35, 0.5, 0.42], sky: [0, 1, 0, 0], hills: [0, 0, 0, 0], key: [0.4, 0.8, 0.55], keyc: [0.72, 0.85, 0.78], amb: [0.07, 0.1, 0.095], gnd: [0.035, 0.045, 0.04], back: [0.75, 1.1, 0.9],
      fogd: 0.017, tone: [0.11, 0.115, 0.11], what: 2, wet: 1, land: null, weather: "rain", code: 0.6, deck: [9, -5.3],
      props: [["tank", -5.3, 0, -3.8, 4.3, 0.5], ["aircon", 4.7, 0, -3.9, 1.25, 0], ["aircon", 3.0, 0, -4.4, 0.95, 0.15], ["aircon", -2.6, 0, -4.5, 0.95, -0.1]],
      lights: [[1.2, 2.3, -4.6, 0.9, [0.55, 1.0, 0.7]], [-6.6, 3.0, -1.5, 1.6, [0.5, 0.9, 0.65]], [6.6, 3.2, -1.5, 1.6, [1.0, 0.62, 0.3]]],
      build(S, rnd) {
        S.box(9, 0, 0.35, -5.1, 18.4, 0.8, 0.3, [0.17, 0.09, 0.07]); S.box(3, 0, 0.79, -5.1, 18.4, 0.09, 0.42, [0.2, 0.2, 0.19], { rough: 0.35, g: 1 });
        for (let i = 0; i < 46; i++) {
          const z = -14 - Math.pow(i / 46, 1.3) * 95 - rnd(0, 6), x = rnd(-1, 1) * (12 - z * 0.62), w = rnd(6, 13), h = rnd(-1, 9) - z * rnd(0.03, 0.3), d = rnd(6, 12), c = scale([0.13, 0.135, 0.125], rnd(0.5, 1.1));
          S.box(11, x, h / 2 - 20, z - d / 2, w, h + 40, d, c, { rough: 0.9, g: rnd(0, 1) }); S.box(3, x, h + 0.4, z - d / 2, w * 1.02, 0.8, d * 1.02, scale(c, 0.8), { g: 1 });
          if (i % 3 === 0) { S.box(3, x + rnd(-2, 2), h + 2, z - d / 2, w * 0.4, 3, d * 0.4, scale(c, 0.7), { g: 1 }); S.tube(4, [x, h, z - 2], [x, h + rnd(5, 9), z - 2], 0.07, 0.03, [0.1, 0.1, 0.1], { n: 5 }); S.ball(13, x, h + 6, z - 2, 0.16, [1, 0.12, 0.06], { g: 5, N: 6, M: 5 }); }
        }
        // the stairs' little house, its door and its lamp; pipes along the wall
        S.box(9, 1.2, 1.35, -5.9, 2.5, 2.9, 1.5, [0.16, 0.085, 0.065]); S.box(3, 1.2, 2.85, -5.8, 2.8, 0.14, 1.9, [0.18, 0.18, 0.17], { g: 1 }); S.box(4, 1.2, 1.1, -5.13, 1.0, 2.1, 0.06, [0.11, 0.15, 0.13], { rough: 0.5, g: 0.8 }); S.box(13, 1.2, 2.38, -5.08, 0.34, 0.1, 0.1, [0.6, 1.0, 0.75], { g: 5 });
        for (const y of [0.16, 0.3]) S.tube(4, [-9, y, -4.75], [9, y, -4.75], 0.055, 0.055, [0.2, 0.2, 0.19], { rough: 0.4, g: 0.7, n: 10 });
        for (const s of [-1, 1]) { S.tube(4, [s * 6.6, 0, -4.7], [s * 6.6, 3.4, -4.7], 0.045, 0.04, [0.14, 0.14, 0.14], { rough: 0.4, g: 0.5 }); S.box(13, s * 6.6, 3.36, -4.55, 0.3, 0.07, 0.2, s < 0 ? [0.6, 1, 0.75] : [1, 0.65, 0.35], { g: 5 }); }
      },
    },
    "Snowy pass": {
      fog: [0.17, 0.21, 0.225], mid: [0.085, 0.12, 0.14], top: [0.014, 0.026, 0.036], sun: [-0.42, 0.36, -1], sunc: [0.8, 0.95, 1.0], sky: [0.045, 0.45, 0.9, 1], hills: [0.42, 1, 1, 0.2], key: [-0.5, 0.75, 0.55], keyc: [0.86, 0.95, 1.0], amb: [0.13, 0.165, 0.185], gnd: [0.12, 0.14, 0.15], back: [0.55, 0.8, 0.9],
      fogd: 0.017, tone: [0.5, 0.54, 0.57], what: 4, wet: 0, land: [0.46, 0.51, 0.55], weather: "snow", code: 0.35,
      props: [["lantern", -4.0, 0, -3.2, 1.7, 0.2, { white: 1 }], ["lantern", 4.0, 0, -3.2, 1.7, -0.2, { white: 1 }], ["rock", -2.4, -0.15, -5.2, 0.9, 1, { white: 1 }], ["rock", 2.9, -0.2, -6.5, 1.3, 3, { white: 1 }], ["rock", -6.2, -0.2, -4.2, 1.2, 4.6, { white: 1 }], ["rock", 6.6, -0.2, -5, 1.5, 0.3, { white: 1 }]], woods: ["pine", 44, { white: 0.65, sway: 0.4 }],
      lights: [[-4.0, 1.2, -2.9, 0.6, [1.0, 0.55, 0.2]], [4.0, 1.2, -2.9, 0.6, [1.0, 0.55, 0.2]]],
      build(S, rnd) { for (const s of [-1, 1]) S.ball(13, s * 4.0, 1.19, -3.2, 0.082, [1.0, 0.55, 0.18], { g: 4.5, N: 8, M: 6 }); for (let i = 0; i < 26; i++) S.ball(8, rnd(-11, 11), -0.12, rnd(-12, -3.6), rnd(0.35, 1.1), [0.5, 0.54, 0.57], { rough: 0.8, sy: 0.36, lump: 0.15 }); },
    },
    "Dojo": {
      fog: [0.05, 0.05, 0.035], mid: [0.03, 0.03, 0.02], top: [0.012, 0.012, 0.01], sun: [0, 0.4, -1], sunc: [0.3, 0.3, 0.22], sky: [0, 0, 0, 0], hills: [0, 0, 0, 0], key: [-0.45, 0.8, 0.55], keyc: [1.0, 0.93, 0.74], amb: [0.1, 0.1, 0.075], gnd: [0.06, 0.045, 0.028], back: [0.85, 0.86, 0.6],
      fogd: 0.008, tone: [0.19, 0.115, 0.06], what: 1, wet: 0, land: null, weather: "fleck", code: 0, inside: true,
      props: [["swords", -3.6, 0, -4.15, 1.45, 0], ["swords", 3.6, 0, -4.15, 1.45, 0], ["dummy", -5.6, 0, -2.9, 1.75, 0.6], ["dummy", 5.6, 0, -2.9, 1.75, -0.6]],
      lights: [[-2.6, 2.9, -2.6, 0.9, [1.0, 0.68, 0.32]], [2.6, 2.9, -2.6, 0.9, [1.0, 0.68, 0.32]], [-5.4, 2.9, -1.2, 0.9, [1.0, 0.68, 0.32]], [5.4, 2.9, -1.2, 0.9, [1.0, 0.68, 0.32]]],
      build(S, rnd) {
        const w = [0.13, 0.075, 0.04], d = [0.085, 0.048, 0.027], z = -4.7;
        const screen = (x, y, zz, W, H, side) => { const B = (k, a, b, sx, sy, c, o) => (side ? S.box(k, x, y + b, zz + a, 0.03, sy, sx, c, o) : S.box(k, x + a, y + b, zz, sx, sy, 0.03, c, o)); const P = (k, a, b, sx, sy, c, o) => (side ? S.box(k, x - side * 0.03, y + b, zz + a, 0.035, sy, sx, c, o) : S.box(k, x + a, y + b, zz + 0.03, sx, sy, 0.035, c, o));
          B(5, 0, 0, W, H, [0.72, 0.68, 0.5], { g: 0.5 }); for (let i = 0; i <= 4; i++) P(1, (i / 4 - 0.5) * W, 0, 0.022, H, w); for (let i = 0; i <= 6; i++) P(1, 0, (i / 6 - 0.5) * H, W, 0.022, w); for (const s of [-1, 1]) { P(1, s * (W / 2), 0, 0.07, H, w); P(1, 0, s * (H / 2), W, 0.09, w); } };
        for (let i = -4; i <= 4; i++) if (i) screen(i * 1.72, 1.5, z, 1.62, 2.5);
        for (const s of [-1, 1]) for (let i = 0; i < 5; i++) screen(s * 8.2, 1.5, -3.8 + i * 1.72, 1.62, 2.5, s);
        for (let i = -4; i <= 4; i++) if (i) S.box(1, (i + (i < 0 ? 0.5 : -0.5)) * 1.72, 2.1, z + 0.06, 0.15, 4.2, 0.17, w);
        for (const s of [-1, 1]) for (let i = 0; i < 6; i++) S.box(1, s * 8.1, 2.1, -4.66 + i * 1.72, 0.15, 4.2, 0.15, w);
        S.box(1, 0, 0.09, z + 0.08, 17, 0.18, 0.24, w); S.box(1, 0, 2.86, z + 0.08, 17, 0.2, 0.24, w); S.box(3, 0, 3.6, z - 0.02, 17, 1.35, 0.1, [0.36, 0.34, 0.26]); for (const s of [-1, 1]) { S.box(1, s * 8.12, 2.86, 0, 0.24, 0.2, 10, w); S.box(3, s * 8.24, 3.6, 0, 0.1, 1.35, 10, [0.36, 0.34, 0.26]); }
        for (let i = -4; i <= 4; i++) S.box(1, i * 2.1, 4.3, 0, 0.2, 0.3, 10, d); S.box(1, 0, 4.15, -2.2, 17, 0.26, 0.24, d); S.box(1, 0, 4.6, 0, 17, 0.05, 10, scale(d, 0.6));
        // the alcove: a hanging scroll with one stroke of a brush, a low shelf
        S.box(3, 0, 1.5, z - 0.02, 1.6, 2.6, 0.06, [0.3, 0.28, 0.2]); S.box(3, 0, 1.68, z + 0.03, 0.72, 1.75, 0.012, [0.62, 0.58, 0.46]); for (const y of [0.8, 2.56]) S.tube(1, [-0.42, y, z + 0.05], [0.42, y, z + 0.05], 0.022, 0.022, d); S.box(1, 0, 0.32, z + 0.3, 1.5, 0.06, 0.5, w, { rough: 0.3 });
        for (let i = 0; i < 26; i++) { const a = i / 26 * 5.6 + 0.9, b = a + 0.23, r = 0.23, t = 0.02 + 0.045 * Math.sin(i / 26 * 3); S.quad([Math.cos(a) * (r - t), 1.75 + Math.sin(a) * (r - t), z + 0.041], [Math.cos(a) * (r + t), 1.75 + Math.sin(a) * (r + t), z + 0.041], [Math.cos(b) * (r + t), 1.75 + Math.sin(b) * (r + t), z + 0.041], [Math.cos(b) * (r - t), 1.75 + Math.sin(b) * (r - t), z + 0.041], [0.012, 0.012, 0.012], [0, 0.9, 0]); }
        for (const [x, zz] of [[-2.6, -2.6], [2.6, -2.6], [-5.4, -1.2], [5.4, -1.2]]) { S.tube(0, [x, 4.3, zz], [x, 3.25, zz], 0.008, 0.008, [0.02, 0.02, 0.02], { n: 5 }); S.ball(5, x, 2.95, zz, 0.2, [1.0, 0.72, 0.36], { g: 1.9, sy: 1.3, N: 20, M: 14 }); for (const y of [2.7, 3.2]) S.tube(1, [x, y - 0.02, zz], [x, y + 0.02, zz], 0.1, 0.1, d, { n: 14, cap: true }); }
      },
    },
    "Harbour at sunset": {
      fog: [0.36, 0.26, 0.15], mid: [0.2, 0.19, 0.14], top: [0.035, 0.055, 0.055], sun: [0.2, 0.085, -1], sunc: [1.5, 0.95, 0.45], sky: [0.045, 0.75, 0.15, 0], hills: [0.09, 0, 1, 0.62], key: [0.55, 0.6, 0.6], keyc: [1.0, 0.82, 0.6], amb: [0.13, 0.125, 0.1], gnd: [0.07, 0.055, 0.035], back: [1.6, 1.0, 0.5],
      fogd: 0.009, tone: [0.17, 0.135, 0.1], what: 5, wet: 1, land: [0.012, 0.028, 0.026], sea: true, weather: null, code: 0.3, deck: [9.5, -5.4],
      props: [["junk", -10, -0.9, -21, 11, 0.5], ["junk", 14, -0.9, -36, 13, -0.6], ["junk", -27, -0.9, -60, 14, 0.9], ["crates", -4.7, 0, -3.9, 1.35, 0.3], ["crates", 5.3, 0, -4.2, 1.2, 2.2], ["crates", 3.6, 0, -4.5, 0.8, 4]],
      lights: [[-3.1, 3.0, -4.4, 1.2, [1.0, 0.66, 0.32]], [6.9, 3.0, -4.4, 1.2, [1.0, 0.66, 0.32]]],
      build(S) {
        const w = [0.12, 0.09, 0.065];
        for (let i = -5; i <= 5; i++) { const x = i * 1.9; S.tube(1, [x, -2, -5.2], [x, 1.02, -5.2], 0.14, 0.125, w, { n: 14, cap: true, rough: 0.8 }); for (const y of [0.72, 0.78, 0.84]) S.tube(1, [x, y, -5.2], [x, y + 0.05, -5.2], 0.152, 0.152, [0.24, 0.19, 0.12], { n: 14 }); if (i < 5) for (let k = 0; k < 10; k++) { const y = (t) => 0.8 - 0.34 * Math.sin(Math.PI * t); S.tube(1, [x + k * 0.19, y(k / 10), -5.2], [x + (k + 1) * 0.19, y((k + 1) / 10), -5.2], 0.026, 0.026, [0.25, 0.2, 0.13], { n: 7, rough: 0.95 }); } }
        S.box(1, 0, -0.14, -5.36, 19, 0.24, 0.16, w);
        for (const x of [-3.1, 6.9]) { S.tube(4, [x, 0, -4.7], [x, 3.1, -4.7], 0.055, 0.04, [0.05, 0.055, 0.05], { rough: 0.5, g: 0.6 }); S.tube(4, [x, 3.1, -4.7], [x, 3.1, -4.35], 0.025, 0.025, [0.05, 0.055, 0.05], { n: 7 }); S.ball(13, x, 2.95, -4.38, 0.1, [1, 0.72, 0.38], { g: 5 }); S.tube(4, [x, 3.0, -4.38], [x, 3.12, -4.38], 0.17, 0.04, [0.05, 0.055, 0.05], { n: 14 }); }
      },
    },
    "Training hall": {
      fog: [0.055, 0.075, 0.06], mid: [0.03, 0.045, 0.036], top: [0.016, 0.024, 0.02], sun: [0, 0.5, -1], sunc: [0.3, 0.4, 0.32], sky: [0, 0, 0, 0], hills: [0, 0, 0, 0], key: [0.2, 0.9, 0.5], keyc: [0.92, 1.0, 0.88], amb: [0.12, 0.155, 0.125], gnd: [0.05, 0.065, 0.052], back: [0.7, 0.95, 0.75],
      fogd: 0.014, tone: [0.2, 0.235, 0.2], what: 6, wet: 0, land: null, weather: null, code: 0, inside: true,
      props: [], lights: [[-3.6, 3.7, -3.2, 1.5, [0.75, 1.0, 0.8]], [3.6, 3.7, -3.2, 1.5, [0.75, 1.0, 0.8]], [0, 3.7, -7.5, 1.6, [0.75, 1.0, 0.8]], [-7, 3.7, -7.5, 1.4, [0.75, 1.0, 0.8]], [7, 3.7, -7.5, 1.4, [0.75, 1.0, 0.8]]],
      build(S) {                                             // a great lobby of green marble
        const g = [0.06, 0.082, 0.066], st = [0.4, 0.42, 0.4];
        for (let r = 0; r < 4; r++) for (const x of [-10.8, -7.2, -3.6, 3.6, 7.2, 10.8]) { const z = -5 - r * 4.4; S.box(10, x, 2.2, z, 1.0, 4.4, 1.0, g, { rough: 0.16 }); S.box(4, x, 0.14, z, 1.08, 0.28, 1.08, st, { rough: 0.3 }); S.box(4, x, 4.28, z, 1.08, 0.18, 1.08, st, { rough: 0.3 }); }
        S.box(10, 0, 2.2, -23, 30, 4.6, 0.4, scale(g, 0.8), { rough: 0.2 }); for (const s of [-1, 1]) S.box(10, s * 14, 2.2, -10, 0.4, 4.6, 28, scale(g, 0.8), { rough: 0.2 });
        for (const x of [-1.5, 1.5]) { S.box(4, x, 1.35, -22.75, 1.35, 2.7, 0.1, [0.5, 0.52, 0.5], { rough: 0.28 }); S.box(13, x, 2.95, -22.7, 0.4, 0.12, 0.05, [0.5, 1, 0.6], { g: 3 }); } S.box(0, 0, 1.35, -22.76, 4.6, 2.9, 0.06, [0.01, 0.014, 0.012]);
        S.box(3, 0, 4.55, -9, 30, 0.1, 32, [0.3, 0.32, 0.3]); for (let r = 0; r < 5; r++) for (let i = -3; i <= 3; i++) { S.box(13, i * 3.6 + 1.8 * 0, 4.47, -2.6 - r * 4.4, 1.5, 0.05, 0.5, [0.75, 1.0, 0.82], { g: 2.6 }); S.box(4, i * 3.6, 4.48, -2.6 - r * 4.4, 1.62, 0.05, 0.62, st, { rough: 0.4 }); }
      },
    },
  };
  for (const [name, F] of Object.entries(FILM)) Object.assign(ARENAS[name], { film: F, fog: F.fog, key: F.key, keyc: F.keyc, amb: F.amb, gnd: F.gnd, back: F.back, fogd: F.fogd, sun: F.sun, sunb: F.sunc, weather: F.weather, code: 0, deck: F.deck || null, city: false });
  for (const A of Object.values(ARENAS)) A.floor.line = [0.12, 0.2, 0.15];

  // --- drawing ------------------------------------------------------------------------------------------------------------
  R.noise_sheet = R.noise_sheet || function () {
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
  R.sets_init = function () {
    if (this.fs) return this.fs;
    const gl = this.gl, fs = this.fs = { sky: shader(gl, SKY_VS, SKY_FS), set: shader(gl, SET_VS, SET_FS), floors: {}, land: shader(gl, FLOOR_VS, LAND_FS), wall: shader(gl, WALL_VS, WALL_FS), prop: shader(gl, PROP_VS, PROP_FS), kinds: {}, asked: {} };
    fs.scene = new Batch(gl, fs.set, LAY); fs.deck = null; fs.deck_of = (what) => { const P = fs.floors[what] = fs.floors[what] || shader(gl, FLOOR_VS, `#define FLOOR ${what}\n` + FLOOR_FS); fs.floor = P; if (!fs.deck) fs.deck = new Batch(gl, P, [["a_pos", 3]]); return P; }; fs.ground = new Batch(gl, fs.land, [["a_pos", 3]]);
    return fs;
  };
  R.prop_kind = function (name) {
    const fs = this.fs, P = PROPS[name], gl = this.gl, p = fs.prop.p;
    if (!P) return null;
    if (!fs.asked[name]) fs.asked[name] = (async () => {
      const maps = await Promise.all(["albedo", "normal", "orm"].map((k) => picture(gl, P[k])));
      const lods = P.lods.map((L) => {
        const vao = gl.createVertexArray(), v = gl.createBuffer(), i = gl.createBuffer(), idx = bytes(L.i);
        gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, v); gl.bufferData(gl.ARRAY_BUFFER, bytes(L.v), gl.STATIC_DRAW);
        const on = (n, size, type, off) => { const l = gl.getAttribLocation(p, n); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, size, type, true, 16, off); };
        on("a_pos", 3, gl.UNSIGNED_SHORT, 0); on("a_nrm", 3, gl.BYTE, 8); on("a_uv", 2, gl.UNSIGNED_SHORT, 12);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, i); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW); gl.bindVertexArray(null);
        return { vao, n: idx.length / (L.wide ? 4 : 2), type: L.wide ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT };
      });
      fs.kinds[name] = { maps, lods, low: P.low, size: P.size };
    })().catch((e) => console.warn("prop", name, e));
    return fs.kinds[name] || null;
  };
  const set_arena = R.set_arena;
  R.set_arena = function (name) {
    if (this.arena_name === name) return;
    set_arena.call(this, name);
    this.arena.signs = [];
    const fs = this.sets_init(), F = this.arena.film, rand = new MR.R.Random(name + " film"), rnd = (a, b) => rand.uniform(a, b);
    fs.deck_of(F.what);
    for (const b of [fs.scene, fs.deck, fs.ground]) { b.clear(); b.kept = false; }
    const site = new Site(fs.scene); F.build(site, rnd);
    F.props.forEach((p) => { if (p[0] === "cherry") blossom(site, p, rnd, p[3] > -12 ? 5200 : 3600); });
    const [X, Z0, Z1] = this.edge;
    for (const [x, z] of [[-X, Z0], [X, Z0], [X, Z1], [-X, Z0], [X, Z1], [-X, Z1]]) fs.deck.vertex(x, 0, z);
    if (F.land) for (let i = 0; i < this.ground_mesh.n; i++) { const d = this.ground_mesh.data, o = i * 3; fs.ground.vertex(d[o], F.sea ? -0.9 : Math.max(-0.02, d[o + 1] * 0.45), d[o + 2]); }
    fs.puts = F.props.map((p) => [...p]);
    if (F.woods) { const [kind, many, o] = F.woods; for (let i = 0; i < many; i++) { const z = -5 - Math.pow(i / many, 1.35) * 42, side = i % 2 ? 1 : -1; fs.puts.push([kind, side * (2.6 + Math.pow(rnd(0, 1), 1.3) * (6 - z * 0.62)), -0.15, z, rnd(4.2, 8), rnd(0, 6.28), o]); } }
    fs.puts.sort((a, b) => b[3] - a[3]);                   // (near ones first: what they hide need not be painted)
    for (const p of fs.puts) this.prop_kind(p[0]);
  };
  R.arena_ready = function () { return Promise.all((this.fs ? this.fs.puts : []).map((p) => this.fs.asked[p[0]])); };

  R.film_light = function (P, vp, eye, dim, keyc) {        // what all of these share
    const gl = this.gl, A = this.arena, F = A.film, u = P.u;
    this.real_light(P, vp, eye, dim, keyc);
    gl.uniform3fv(u.u_mid, F.mid); gl.uniform3fv(u.u_top, F.top); gl.uniform3fv(u.u_sun, F.sun); gl.uniform3fv(u.u_sunc, F.sunc); gl.uniform4fv(u.u_what, F.sky); gl.uniform4fv(u.u_hills, F.hills); gl.uniform1f(u.u_bolt, this.bolt || 0); gl.uniform1i(u.u_noise, 9);
    const at = new Float32Array(32), glow = new Float32Array(24); F.lights.forEach((l, i) => { at.set(l.slice(0, 4), i * 4); glow.set(l[4], i * 3); });
    gl.uniform4fv(u.u_at ?? u["u_at[0]"], at); gl.uniform3fv(u.u_glow ?? u["u_glow[0]"], glow); gl.uniform1i(u.u_lights, F.lights.length);
  };
  R.film_sky = function (vp, t) {
    const gl = this.gl, F = this.arena.film, fs = this.fs, u = fs.sky.u;
    this.noise_sheet(); gl.useProgram(fs.sky.p); gl.uniformMatrix4fv(u.u_inv, false, m4.invert(vp)); gl.uniform1i(u.u_noise, 9);
    for (const [k, v] of [["u_fog", F.fog], ["u_mid", F.mid], ["u_top", F.top], ["u_sun", F.sun], ["u_sunc", F.sunc]]) gl.uniform3fv(u[k], v);
    gl.uniform4fv(u.u_what, F.sky); gl.uniform4fv(u.u_hills, F.hills); gl.uniform1f(u.u_bolt, this.bolt || 0); gl.uniform1f(u.u_time, t); gl.uniform1f(u.u_rain, F.code);
    gl.depthMask(false); gl.bindVertexArray(this.skyquad); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.depthMask(true);
  };
  R.film_ground = function (vp, eye, poses) {
    const gl = this.gl, F = this.arena.film, fs = this.fs;
    if (F.land) { this.film_light(fs.land, vp, eye, 1); const u = fs.land.u; gl.uniform1f(u.u_floor, F.sea ? 1 : 0); gl.uniform3fv(u.u_tone, F.land); gl.uniform3fv(u.u_deck, this.edge); fs.ground.draw(); fs.ground.kept = true; }
    gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE);
    this.film_light(fs.floor, vp, eye, 1);
    const u = fs.floor.u, feet = new Float32Array(16); poses.forEach((p, i) => ["fl2", "bl2"].forEach((n, j) => feet.set([...p.J[n], 1 - (p.gone || 0)], (i * 2 + j) * 4)));
    gl.uniform1f(u.u_floor, F.what); gl.uniform1f(u.u_wet, F.wet); gl.uniform1f(u.u_side, SIDE); gl.uniform4fv(u.u_shock, this.shock); gl.uniform4fv(u.u_feet ?? u["u_feet[0]"], feet); gl.uniform3fv(u.u_tone, F.tone);
    fs.deck.draw(); fs.deck.kept = true; gl.disable(gl.BLEND);
  };
  // Everything that stands there. under: seen in the floor (only what is near matters then).
  // On a slower chip: plainer scans, softer edges, and only the fighters seen in the floor.
  R.go_easy = function () { this.easy = true; this.post.samples = 2; this.post.w = 0; };
  R.film_world = function (vp, eye, dim, keyc, under) {
    const gl = this.gl, fs = this.fs;
    if (this.easy == null) { const i = gl.getExtension("WEBGL_debug_renderer_info"); this.easy = false; if (i && /Intel.*(UHD|HD Graphics)/.test(gl.getParameter(i.UNMASKED_RENDERER_WEBGL))) this.go_easy(); }
    if (under && this.easy) return;
    this.film_light(fs.set, vp, eye, dim, keyc); fs.scene.draw(); fs.scene.kept = true;
    this.film_light(fs.prop, vp, eye, dim, keyc);
    const u = fs.prop.u; gl.uniform1i(u.u_albedo, 0); gl.uniform1i(u.u_normal, 1); gl.uniform1i(u.u_orm, 2); gl.uniform3fv(u.u_team, [0, 0, 0]); gl.uniform1f(u.u_heat, 0); gl.uniform1f(u.u_fade, 0); gl.uniform4fv(u.u_dye, [0, 0, 0, 0]);
    let last = null;
    for (const [name, x, y, z, high, turn, o] of fs.puts) {
      const m = fs.kinds[name];
      if (!m || (under && z < -24)) continue;
      const k = high / m.size[1], w = Math.hypot(m.size[0], m.size[2]) * k / 2, far = eye[2] - z;
      if (Math.abs(x - eye[0]) - w > far * 1.05 + 2) continue;                                       // (out of the picture)
      const L = m.lods[Math.min(m.lods.length - 1, (far > 13 ? 1 : 0) + (far > 26 ? 1 : 0) + (under || this.easy ? 1 : 0))];
      if (last !== m) { m.maps.forEach((t, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); }); gl.uniform3fv(u.u_low, m.low); gl.uniform3fv(u.u_size, m.size); last = m; }
      gl.uniform4f(u.u_put, x, y - m.low[1] * k, z, k); gl.uniform4f(u.u_turn, Math.cos(turn), Math.sin(turn), (o && o.sway) || 0, 0); gl.uniform1f(u.u_white, (o && o.white) || 0); gl.uniform1f(u.u_leaf, o && o.sway ? 1 : 0);
      gl.bindVertexArray(L.vao); gl.drawElements(gl.TRIANGLES, L.n, L.type, 0);
    }
    gl.bindVertexArray(null); for (const i of [2, 1, 0]) { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, null); }
  };
  R.film_walls = function (vp, dim) {                      // (added light)
    const gl = this.gl, fs = this.fs, u = fs.wall.u;
    gl.useProgram(fs.wall.p); gl.uniformMatrix4fv(u.u_vp, false, vp); gl.uniform1f(u.u_time, this.time); gl.uniform1f(u.u_dim, dim); gl.uniform1i(u.u_noise, 9); gl.bindVertexArray(this.skyquad);
    for (const s of [-1, 1]) { const w = (this.close || {})[s] || [0, 1]; gl.uniform1f(u.u_x, s * SIDE); gl.uniform4f(u.u_near, w[0], w[1], this.walls[s], 0); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
    gl.bindVertexArray(null);
  };
  R.light_walls = function (fight, dt) {
    this.close = {};
    for (const s of [-1, 1]) {
      this.walls[s] = Math.max(0, this.walls[s] - dt * 1.3); let near = 0, y0 = 1;
      for (const p of this.poses.values()) if (p.H) { const n = Math.exp(-Math.pow((s * SIDE - p.H[0]) * 1.3, 2)); if (n > near) { near = n; y0 = p.H[1] + 0.2; } }
      this.close[s] = [near, y0];
    }
  };
})();
