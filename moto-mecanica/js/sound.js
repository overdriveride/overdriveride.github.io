// How each engine sounds. Everything is calculated: pressure pulses leave the exhaust valve, travel through the pipe,
// bounce back from its open end, and pass the muffler. Air intake and metal noises are added. No recordings.
const { PI, sin, cos, exp, max, min, round, tanh, sqrt } = Math;
// L pipe length in metres, back how much bounces back, dull muffler cut-off in Hz, snap how sharp the exhaust leaves the pipe, grit rough gas noise, drive hardness, mech metal noise, inn intake
export const VOICE = {
  mas: { L: 2.4, back: .5, dull: 1350, snap: 2.9, grit: .5, drive: 1.75, mech: .2, inn: .3, level: .9, whis: .045 },
  crf: { L: 1.25, back: .62, dull: 2400, snap: 3.2, grit: .35, drive: 1.3, mech: .05, inn: .3, level: .8 },
  cb: { L: 1.05, back: .5, dull: 2100, snap: 3, grit: .25, drive: 1.1, mech: .035, inn: .28, level: .75 },
  r450: { L: .85, back: .7, dull: 4600, snap: 4.6, grit: .6, drive: 2.4, mech: .06, inn: .42, level: 1 },
  r12: { L: .95, back: .72, dull: 4200, snap: 4.3, grit: .65, drive: 2.6, mech: .06, inn: .4, level: 1 },
  kan: { L: 1.5, back: .55, dull: 2300, snap: 2.3, grit: .32, drive: 1.35, mech: .12, inn: .26, level: .84 },
  horn: { L: .8, back: .55, dull: 3300, snap: 3.4, grit: .22, drive: 1.35, mech: .03, inn: .34, level: .9 },
  c45: { L: 1.15, back: .58, dull: 2000, snap: 2.6, grit: .3, drive: 1.4, mech: .09, inn: .28, level: .88 },
  shi: { L: 1.2, back: .6, dull: 1900, snap: 2.3, grit: .42, drive: 1.6, mech: .16, inn: .26, level: .86 },
  tor: { L: 1.3, back: .6, dull: 2100, snap: 2.6, grit: .36, drive: 1.5, mech: .12, inn: .28, level: .88 },
  sxt: { L: 1.1, back: .66, dull: 3400, snap: 3.8, grit: .5, drive: 1.9, mech: .07, inn: .36, level: .9 },
  v12: { L: .9, back: .5, dull: 5200, snap: 3.6, grit: .12, drive: 1.5, mech: .012, inn: .36, level: .95 },
  c18: { L: 1.7, back: .5, dull: 1900, snap: 2.3, grit: .2, drive: 1.3, mech: .045, inn: .32, level: .85 },
  c20: { L: 1.8, back: .52, dull: 1800, snap: 2.4, grit: .22, drive: 1.4, mech: .045, inn: .36, level: .88 },
  c15: { L: 1.5, back: .5, dull: 1750, snap: 2.3, grit: .2, drive: 1.4, mech: .035, inn: .34, level: .88, whis: .055 },
  up: { L: 1.6, back: .52, dull: 1650, snap: 2.2, grit: .24, drive: 1.35, mech: .05, inn: .3, level: .86, whis: .05 },
  kom: { L: 1.7, back: .5, dull: 1500, snap: 2.1, grit: .4, drive: 1.35, mech: .15, inn: .34, level: .86 },
  yz: { L: .95, back: .78, dull: 5200, snap: 5, grit: .55, drive: 2.2, mech: .07, inn: .4, level: .95 },
  cg: { L: 1.15, back: .5, dull: 2600, snap: 2.6, grit: .28, drive: 1.35, mech: .1, inn: .3, level: .8 },
  ktm: { L: 1.05, back: .66, dull: 3400, snap: 4, grit: .5, drive: 1.9, mech: .07, inn: .38, level: .9 },
};
export const LAYERS = [1400, 2300, 3700, 5800, 8600, 11800];
const rand = seed => () => (seed = seed * 16807 % 2147483647) / 2147483647;
// One endless loop of the engine at a fixed speed. It is calculated twice around, so that the end fits the start.
export function engineLoop(v, twin, rpm, load, sr) {
  const cyc = 120 / rpm * sr, n = max(8, round(1.5 * sr / cyc)), N = round(n * cyc), C = N / n, r = rand(rpm + load * 977 + 11), out = new Float32Array(N), src = new Float32Array(N), gas = new Float32Array(N), noise = new Float32Array(N), mech = new Float32Array(N);
  for (let i = 0; i < N; i++) noise[i] = r() * 2 - 1;
  const add = (b, at, len, f) => { const s = Math.ceil(at), e = min(len, N - 1); for (let i = 0; i < e; i++) b[(((s + i) % N) + N) % N] += f(s + i - at); }, rough = .05 + .16 * max(0, 1 - rpm / 4500), a = sr * (.0005 + (twin === 12 ? .0045 : .011) * C / sr), shots = twin === 12 ? [0, 1, 2, 3, 4, 5].flatMap(k => [k / 6, k / 6 + 65 / 720]) : twin === 33 ? [0, 1 / 3, 2 / 3] : twin === 4 ? [0, .25, .5, .75] : twin === 2 || twin === 3 ? [0, .5] : twin ? [0, .25] : [0], click = (at, g, f) => add(mech, at, sr * .012, x => sin(x * 2 * PI * f / sr) * exp(-x / sr * 520) * g);
  for (let k = 0; k < n; k++) for (const w of shots) {
    const amp = (.34 + .66 * load) * (1 + (r() - .5) * 2 * rough), at = (k + w + .21 + (r() - .5) * .02 * rough * 4) * C;
    add(src, at, a * 14, x => x / a * exp(1 - x / a) * amp); add(src, at + a * 2, C * (twin === 12 ? .1 : .25), x => sin(x / (C * (twin === 12 ? .1 : .25)) * PI) * .22 * amp); // first burst, then the piston pushes the rest out
    add(gas, (k + w + .48) * C, C * .28, x => sin(x / (C * .28) * PI) ** 2 * (.3 + .7 * load)); // breathing in
    if (twin === 2) { click((k + w + .3) * C, .3 + r() * .2, 3100); continue; } click((k + w + .02) * C, .5 + r() * .3, 1900 + r() * 200); click((k + w + .52) * C, .5 + r() * .2, 2600 + r() * 300); click((k + w + .79) * C, .4 + r() * .2, 2300);
  }
  const D = max(2, round(2 * v.L / 510 * sr)), D2 = max(2, round(D * .37)), pipe = new Float32Array(D), box = new Float32Array(D2), lp = 1 - exp(-2 * PI * v.dull * (.55 + .45 * load + rpm / 16000) / sr), wall = 1 - exp(-2 * PI * 2600 / sr), hp = 1 - exp(-2 * PI * 38 / sr), hi = 1 - exp(-2 * PI * 1800 / sr), fi = 190 + rpm * .012, q = .985, c1 = 2 * q * cos(2 * PI * fi / sr);
  const wk = v.whis ? 2 * PI * round(N * (2600 + rpm * .75) / sr) / N : 0; // whistle of a turbo, whole waves in the loop
  let i1 = 0, i2 = 0, w1 = 0, m1 = 0, m2 = 0, dc = 0, r1 = 0, r2 = 0, nh = 0, g1 = 0, sh = 0; const ks = 1 - exp(-2 * PI * 520 / sr);
  for (let p = 0, t = 0; p < 2; p++) for (let i = 0; i < N; i++, t++) {
    const z = noise[i]; g1 += (z - g1) * .45; const s = src[i] * (1 + g1 * v.grit * 1.8), back = pipe[t % D]; w1 += (back - w1) * wall; const y = s - w1 * v.back; pipe[t % D] = y; // open end: comes back upside down
    const b = box[t % D2], x = y + b * .32; box[t % D2] = x; m1 += (x - m1) * lp; m2 += (m1 - m2) * lp; const e0 = m2 * .75 + m1 * .25; sh += (e0 - sh) * ks; const e = (sh * .7 + (e0 - sh) * v.snap) * .7; dc += (e - dc) * hp;
    const air = z * gas[i] * .06; r1 = air + c1 * i1 - q * q * i2; i2 = i1; i1 = r1; nh += (z - nh) * hi;
    if (p) out[i] = tanh((e - dc) * v.drive * 1.5) + r1 * v.inn * .8 + mech[i] * v.mech * (1.3 - load * .5) + (z - nh) * v.mech * .10 * (.4 + rpm / 9000) + (wk ? sin(wk * i) * v.whis * (.08 + load * min(1, rpm / 3500)) : 0);
  }
  let sum = 0, pk = 0; for (const x of out) sum += x * x; const want = (.1 + .07 * min(1, rpm / 8000)) * (.5 + .5 * load) * v.level, g = want / sqrt(sum / N); for (let i = 0; i < N; i++) { out[i] *= g; pk = max(pk, Math.abs(out[i])); } if (pk > .95) for (let i = 0; i < N; i++) out[i] = tanh(out[i]);
  return out;
}
// ---------- single sounds for the slow view ----------
export function boom(sr) { // the mixture burns: a deep punch, a roar that closes, a metal ring of the cylinder
  const N = sr * 1.9 | 0, o = new Float32Array(N), r = rand(5); let ph = 0, l1 = 0, l2 = 0, b = 0; for (let i = 0; i < N; i++) { const t = i / sr, z = r() * 2 - 1; ph += 2 * PI * (42 + 95 * exp(-t * 9)) / sr; const k = 1 - exp(-2 * PI * (120 + 3400 * exp(-t * 7)) / sr); l1 += (z - l1) * k; l2 += (l1 - l2) * k; b += (z - b) * .012; const at = 1 - exp(-t * 700);
    o[i] = tanh(at * (sin(ph) * 1.15 * exp(-t * 3.6) + l2 * 2.4 * exp(-t * 4.2) + b * 3 * exp(-t * 2) + (sin(2 * PI * 612 * t) + .6 * sin(2 * PI * 941 * t)) * .1 * exp(-t * 11)) * 1.5) * min(1, (N - i) / (sr * .3)) * .85; } return o; }
export function spark(sr) { const N = sr * .09 | 0, o = new Float32Array(N), r = rand(9); let h = 0; for (let i = 0; i < N; i++) { const t = i / sr, z = r() * 2 - 1; h += (z - h) * .5; o[i] = ((z - h) * (r() < .25 + .75 * exp(-t * 60) ? 1 : .1) + sin(2 * PI * 4100 * t) * .4) * exp(-t * 48) * .8; } return o; }
export function puff(sr) { // the exhaust valve opens and the pressure escapes
  const N = sr * 1.1 | 0, o = new Float32Array(N), r = rand(21), D = sr * .0046 | 0, d = new Float32Array(D); let l = 0, w = 0; for (let i = 0; i < N; i++) { const t = i / sr, z = r() * 2 - 1; l += (z - l) * (.05 + .22 * exp(-t * 8)); const e = (1 - exp(-t * 260)) * exp(-t * 5), s = l * e * 1.6 + sin(2 * PI * 88 * t) * exp(-t * 15) * .7, y = s - (w += (d[i % D] - w) * .3) * .7; d[i % D] = y; o[i] = tanh(y * 1.2) * min(1, (N - i) / (sr * .2)) * .8; } return o; }
export function clack(sr) { const N = sr * .06 | 0, o = new Float32Array(N); for (let i = 0; i < N; i++) { const t = i / sr; o[i] = (sin(2 * PI * 1750 * t) + .7 * sin(2 * PI * 3120 * t) + .4 * sin(2 * PI * 420 * t)) * exp(-t * 110) * .4; } return o; }
export function starter(sr) { // electric starter: gear whine that sags at each compression. One loop is one engine cycle at 320 rpm.
  const N = sr * .375 | 0, o = new Float32Array(N), r = rand(31); let l = 0; for (let p = 0; p < 2; p++) for (let i = 0, ph = 0; i < N; i++) { const u = i / N, sag = exp(-(((u - .5) / .13) ** 2)), z = r() * 2 - 1; ph = 2 * PI * (150 * u + 5.5 / (2 * PI) * sin(2 * PI * u)); l += (z - l) * .12; if (p) o[i] = (tanh(sin(ph) * 2) * .1 + sin(ph * 2) * .06 + sin(ph * 3) * .04) * (1 - .45 * sag) + l * (.22 + .5 * sag) + sin(2 * PI * 24 * u) * .22 * sag; } return o; }
export function room(sr) { const N = sr * .42 | 0, r = rand(77); return [0, 1].map(() => { const o = new Float32Array(N); let l = 0; for (let i = 0; i < N; i++) { const t = i / sr; l += ((r() * 2 - 1) - l) * (.7 - .5 * t / .42); o[i] = t < .006 ? 0 : l * exp(-t * 13) * .5; } return o; }); }
