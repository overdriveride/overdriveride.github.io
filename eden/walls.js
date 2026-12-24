/* ---------- things are solid, and you can jump. Once the garden is open, everything that stands still is read from its own surfaces, a few
   milliseconds a frame, into a fine map of the ground: what is there between the knee and the head, and how tall it is. You slide along it; what is
   low enough you can jump over, or stand on. Trees are their trunks; people and big animals are circles that move with them.
   Test: ?ghost walks through everything. ---------- */
(() => {
const WL = window.WALLS = {err: null, ready: false, ms: 0, air: 0};
const X0 = -106, Z0 = -97, C = 0.3, NX = 810, NZ = 850, N = NX * NZ, FAT = 0.44, LOW = 0.48, SLICE = 0.32, HIGH = LOW + SLICE * 4;
const bits = new Uint8Array(N), tops = new Float32Array(N), floor = new Float32Array(N).fill(NaN), full = new Uint8Array([...Array(16)].map((_, b) => b && b !== 8 ? 1 : 0));      // only at the height of the head: a branch, which you duck under
const STILL = new Set(['dragontree', 'fountain', 'doubletree', 'serprock', 'rockcastle', 'bluemountains']), SOFT = /strawberr|blackberr|watermelon|shell|turtle|hidden (toad|owl)|orb of the world|hand that holds|Bosch's painting/i;
const cell = (x, z) => { const i = Math.floor((x - X0) / C), j = Math.floor((z - Z0) / C); return i < 0 || j < 0 || i >= NX || j >= NZ ? -1 : i + j * NX; };
const ground = (x, z) => Math.max(height(x, z), COVE.on(x, z) ? COVE.sea : WATER_Y);

/* ---- reading the garden ---- */
const wet = c => floor[c] === WATER_Y || floor[c] === COVE.sea;      // a swimmer has the eyes at the water: there, lower things count
let work = null, before = null, age = 0, again = 0; const posts = [];
const many = o => !o.isInstancedMesh ? 1 : o.count || o.children.reduce((n, c) => n + (c.userData.chunk ? c.userData.full : 0), 0);      // perf.js empties a big batch and shares it out among map cells
function still() {
  const animal = new Set(), soft = new Set(), out = []; for (const k in KIND) if (!STILL.has(k)) for (const g of KIND[k]) animal.add(g); for (const n of named) if (SOFT.test(n.name)) soft.add(n.g);
  edenScene.traverseVisible(o => { if (!o.isMesh || o.isSkinnedMesh || o.trees || o.userData.chunk || !o.geometry.attributes.position) return; const m = Array.isArray(o.material) ? o.material[0] : o.material; if (m.transparent || m.alphaTest > 0 || m.depthWrite === false) return;
    for (let q = o; q && q !== edenScene; q = q.parent) if (animal.has(q) || soft.has(q) || q.userData.ghost) return; out.push(o); });
  return out;
}
function* read() {
  const S = new T.Sphere(), M = new T.Matrix4(), B = new T.Box3(); let left = 0;
  const list = still().filter(o => { const b = before.get(o); return b && b.every((v, i) => Math.abs(v - o.matrixWorld.elements[i]) < 1e-4); }).map(o => [o, o.getWorldPosition(new T.Vector3())]).sort((a, b) => Math.hypot(a[1].x, a[1].z - 15) - Math.hypot(b[1].x, b[1].z - 15));
  WL.met = list.length;
  for (const [o] of list) {
    const G = o.geometry, P = G.attributes.position, I = G.index && G.index.array, n = I ? I.length : P.count; if (!G.boundingBox) G.computeBoundingBox(); if (!G.boundingSphere) G.computeBoundingSphere(); let q = null;
    for (let k = 0, all = many(o); k < all; k++) {
      if (o.isInstancedMesh) { o.getMatrixAt(k, M); M.premultiply(o.matrixWorld); } else M.copy(o.matrixWorld);
      B.copy(G.boundingBox).applyMatrix4(M); if (o.isInstancedMesh && B.max.y - B.min.y < 1) { if (!(++left & 255)) yield; continue; }      // grass, flowers and pebbles do not stop anybody
      S.copy(G.boundingSphere).applyMatrix4(M); if (S.radius > 90 || B.max.x < X0 || B.min.x > X0 + NX * C || B.max.z < Z0 || B.min.z > Z0 + NZ * C) continue;
      if (S.radius < 4 && B.min.y > ground(S.center.x, S.center.z) + HIGH + 3) continue;                                                // overhead
      if (!q) { q = new Float32Array(P.count * 3); for (let i = 0; i < P.count; i++) for (let c = 0; c < 3; c++) q[i * 3 + c] = comp(P, i, c); yield; }
      const step = 3 * Math.max(1, Math.floor(n / 3 / 14000));      // a finely carved rock is known well enough from fourteen thousand of its faces
      const e = M.elements, w = [0, 0, 0, 0, 0, 0, 0, 0, 0];
      for (let i = 0; i + 2 < n; i += step) {
        if (!(++left & 255)) yield;
        for (let c = 0; c < 3; c++) { const v = (I ? I[i + c] : i + c) * 3, x = q[v], y = q[v + 1], z = q[v + 2]; w[c * 3] = e[0] * x + e[4] * y + e[8] * z + e[12]; w[c * 3 + 1] = e[1] * x + e[5] * y + e[9] * z + e[13]; w[c * 3 + 2] = e[2] * x + e[6] * y + e[10] * z + e[14]; }
        const c0 = cell(w[0], w[2]); if (c0 >= 0) { let h = floor[c0]; if (h !== h) h = floor[c0] = ground(w[0], w[2]); const lo = Math.min(w[1], w[4], w[7]), hi = Math.max(w[1], w[4], w[7]), slack = (Math.abs(w[3] - w[0]) + Math.abs(w[5] - w[2]) + Math.abs(w[6] - w[0]) + Math.abs(w[8] - w[2])) * 2 + 0.3; if (lo > h + HIGH + slack || hi < h - slack) continue; }
        const ux = w[3] - w[0], uy = w[4] - w[1], uz = w[5] - w[2], vx = w[6] - w[0], vy = w[7] - w[1], vz = w[8] - w[2], long = Math.max(Math.hypot(ux, uy, uz), Math.hypot(vx, vy, vz), Math.hypot(ux - vx, uy - vy, uz - vz)); if (long > 40) continue;
        const s = long < 0.12 ? 1 : Math.min(120, Math.ceil(long / 0.22)), few = long < 0.12;
        for (let a = 0; a <= s; a++) for (let b = 0; b <= s - a; b++) { if (few && a + b) continue; const f = a / s, g = b / s, x = w[0] + ux * f + vx * g, z = w[2] + uz * f + vz * g, c = cell(x, z); if (c < 0) continue; let h = floor[c]; if (h !== h) h = floor[c] = ground(x, z); h = w[1] + uy * f + vy * g - h;
          if (h > (wet(c) ? 0.1 : LOW) && h < HIGH) { bits[c] |= 1 << Math.max(0, Math.min(3, Math.floor((h - LOW) / SLICE))); if (h > tops[c]) tops[c] = h; } }
        if (s > 40) { left += s * s >> 3; if ((left & 511) < 64) yield; }
      }
    }
    yield;
  }
}
function trunks() {
  for (const [x, z, k] of TREE_SPOTS) posts.push([x, z, 0.3 * (k || 1)]); for (const t of window.ARAUCARIA && ARAUCARIA.TREES || []) posts.push([t.x, t.z, 0.35]); for (const [x, z, r] of window.SOCOTRA && SOCOTRA.trunks || []) posts.push([x, z, r || 0.45]);
  for (const n of named) if (n.name === "A pink fountain") posts.push([n.g.position.x, n.g.position.z, 1.75]);
  const box = WL.box = new Map(); for (const p of posts) { const k = Math.floor(p[0] / 4) + ',' + Math.floor(p[1] / 4); box.has(k) ? box.get(k).push(p) : box.set(k, [p]); }
}
/* people and the big animals: [kind, how far round the middle] */
const BODY = {god: 0.4, adam: 0.35, eve: 0.35, elephantwalk: 1.25, giraffe: 0.6, bearwalk: 0.6, lionwalk: 0.55, cowwalk: 0.6, sheepwalk: 0.4, pigwalk: 0.4, boarwalk: 0.5, unicorn: 0.45, horse: 0.45, stagwalk: 0.45, alligator: 0.5, tiger: 0.5, camel: 0.75, whitedeer: 0.35, sealbeast: 0.45, crowntoad: 0.4, eyecat: 0.35};
let bodies = [], count = 0;
const gather = () => { bodies = []; for (const k in BODY) for (const g of KIND[k] || []) bodies.push([g, BODY[k] * Math.min(1, (g.userData.h || 2) / 1.2)]); };

/* ---- walking against it ---- */
let STEP = 0.62;                                            // a low edge is stepped onto; swimming, you cannot
const stops = (c, feet) => c >= 0 && full[bits[c]] && tops[c] > feet + STEP;
const deep = (x, z, feet) => stops(cell(x, z), feet);
function push(x, z, feet, r) {                              // out of whatever the body touches
  const n = Math.ceil(r / C), i0 = Math.floor((x - X0) / C), j0 = Math.floor((z - Z0) / C);
  for (let pass = 0; pass < 3; pass++) { let px = 0, pz = 0, k = 0;
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) { const a = i0 + i, b = j0 + j; if (a < 0 || b < 0 || a >= NX || b >= NZ || !stops(a + b * NX, feet)) continue; const dx = x - (X0 + (a + 0.5) * C), dz = z - (Z0 + (b + 0.5) * C), d = Math.hypot(dx, dz); if (d < r && d > 1e-4) { const o = r - d; px += dx / d * o; pz += dz / d * o; k += o; } }
    if (!k) break; const l = Math.hypot(px, pz), m = Math.min(0.12, l / k * r * 0.4, k); if (l < 1e-5) break; x += px / l * m; z += pz / l * m; }
  if (WL.box) for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const p of WL.box.get((Math.floor(x / 4) + i) + ',' + (Math.floor(z / 4) + j)) || []) { const dx = x - p[0], dz = z - p[1], d = Math.hypot(dx, dz), R = p[2] + r - 0.12; if (d < R && d > 1e-4) { x = p[0] + dx / d * R; z = p[1] + dz / d * R; } }
  return [x, z];
}
function slide(ox, oz, x, z, feet, r) {
  const L = Math.hypot(x - ox, z - oz); if (L > 3 || deep(ox, oz, feet)) return [x, z];      // set down somewhere, or already inside something: free to leave
  const n = Math.max(1, Math.ceil(L / 0.12)), sx = (x - ox) / n, sz = (z - oz) / n; let a = ox, b = oz;
  for (let i = 0; i < n; i++) { const [p, q] = push(a + sx, b + sz, feet, r); if (deep(p, q, feet)) break; a = p; b = q; } return [a, b];
}
const away = () => HELL.in || (window.SANCTUARY && SANCTUARY.in) || (window.WATER && (WATER.inGrotto || WATER.dive > 0.35)), ghost = Q.has('ghost');
let bump = 0;
WL.step = (ox, oz, dt) => {                                  // called right after the player has moved (index.html)
  if (!WL.ready || ghost || away() || (window.HEAVEN && HEAVEN.aloft)) return; const feet = WL.air; STEP = window.WATER && WATER.swim ? 0.12 : 0.62;
  let [x, z] = slide(ox, oz, me.x, me.z, feet, STEP < 0.2 ? 0.95 : FAT);      // swimming: arms
  if (feet < 0.9) for (const [g, r] of bodies) { if (!g.visible) continue; const dx = x - g.position.x, dz = z - g.position.z, R = r + 0.3; if (Math.abs(dx) > R || Math.abs(dz) > R || Math.abs(g.position.y - ground(x, z)) > 1.5) continue; const d = Math.hypot(dx, dz); if (d < R && d > 1e-4) { const m = Math.min(R - d, Math.hypot(x - ox, z - oz) + dt * 1.5), a = x + dx / d * m, b = z + dz / d * m; if (!deep(a, b, feet)) { x = a; z = b; } } }
  me.x = x; me.z = z;
};
let rider = null;
function ridden() {                                         // the unicorn or horse under you stops at the same things
  const on = U && U.riding ? (U.horse ? U.horse.it : U) : null; if (!on || ghost || !WL.ready || HELL.in) { rider = null; return; }
  if (rider && rider.on === on) { const [x, z] = slide(rider.x, rider.z, on.x, on.z, 0, 0.75); if (Math.hypot(x - on.x, z - on.z) > 0.005) { on.x = x; on.z = z; const g = on.g; if (g) { g.position.x = x; g.position.z = z; } } } rider = {on, x: on.x, z: on.z};
}

/* ---- the jump: Space on land (in the water it dives) ---- */
let up = 0, held = false, rest = 0;
const can = () => !(window.WATER && (WATER.swim || WATER.under || WATER.inGrotto)) && !(U && U.riding) && !(window.PAINTING && PAINTING.open);
WL.can = can;
addEventListener('keydown', e => { if (e.code !== 'Space' || e.repeat || held) return; held = true; if (worldReady && !cover && can() && WL.air <= rest + 0.02) { up = 4.9; WL.jumps = (WL.jumps || 0) + 1; } });
addEventListener('keyup', e => { if (e.code === 'Space') held = false; });
function hop(dt) {
  if (!can()) { up = 0; WL.air = rest = 0; return; }
  let to = 0; if (WL.ready && !away() && !(window.HEAVEN && HEAVEN.aloft)) { const c = cell(me.x, me.z); if (c >= 0 && full[bits[c]] && tops[c] <= WL.air + STEP + 0.02) to = tops[c]; }      // something low underfoot: stand on it
  rest = to; if (!up && WL.air > to && WL.air - to < 0.3) WL.air = Math.max(to, WL.air - dt * 3); else if (up || WL.air > to) { up -= 11.5 * dt; WL.air += up * dt; if (WL.air <= to && up < 0) { WL.air = to; up = 0; } } else if (to > WL.air) WL.air = Math.min(to, WL.air + dt * 3);
  camera.position.y += WL.air;
}
WL.tick = dt => { try {
  if (!worldReady) return; hop(dt); ridden(); if (count++ % 120 === 0) gather();
  if (cover || WL.ready && !work) return; age += dt;
  if (!before) { if (age > 1.5 && (age > 40 || ((!window.DESERTS || DESERTS.ready || DESERTS.err) && (!window.BANQUET || BANQUET.ready || BANQUET.err)))) { before = new Map(); for (const o of still()) before.set(o, [...o.matrixWorld.elements]); } return; }
  if (!work) { if (age < 3.5) return; trunks(); work = read(); WL.ready = true; }
  const t = performance.now(), most = Math.max(3, Math.min(9, dt * 180));      // about a sixth of a frame, however long the frames are
   let r; do r = work.next(); while (!r.done && performance.now() - t < most); WL.ms += performance.now() - t; if (r.done) {      // whatever moved off while it was being read has left a wall of air behind: read again without it
    let gone = 0; for (const [o, b] of before) if (!o.userData.ghost && (b.some((v, i) => Math.abs(v - o.matrixWorld.elements[i]) > 1e-3))) { o.userData.ghost = true; gone++; }
    WL.gone = gone; if (gone && WL.met && again++ < 2) { bits.fill(0); tops.fill(0); work = read(); } else { work = null; before = null; WL.done = true; } }
} catch (e) { WL.err = e.stack; console.warn('walls', e); WL.ready = false; WL.tick = () => {}; } };
WL.at = (x, z) => deep(x, z, 0); WL.posts = posts; WL.slide = slide; WL.map = {X0, Z0, C, NX, NZ, bits, tops, full, floor};
})();
