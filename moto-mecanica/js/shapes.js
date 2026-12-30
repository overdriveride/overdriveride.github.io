// Small modelling kit. Units: 1 = 100 mm. x = forward, y = up, z = rider's right.
import * as T from 'three';
import { RoundedBoxGeometry } from '../vendor/jsm/RoundedBoxGeometry.js';
import { mergeGeometries } from '../vendor/jsm/BufferGeometryUtils.js';
export const V = (x, y, z = 0) => new T.Vector3(x, y, z);
const at = (g, p, r) => { if (r) g.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(...r))); return p ? g.translate(...p) : g; };
const AX = { x: [0, 0, -Math.PI / 2], y: null, z: [Math.PI / 2, 0, 0] };
export const cyl = (r, h, p, ax = 'z', r2 = r, seg = 28) => at(new T.CylinderGeometry(r2, r, h, seg), p, AX[ax]);
export const box = (w, h, d, p, r, b = .04) => at(new RoundedBoxGeometry(w, h, d, 2, Math.min(b, w / 2.1, h / 2.1, d / 2.1)), p, r);
export const ball = (r, p, s) => { const g = new T.SphereGeometry(r, 24, 16); if (s) g.scale(...s); return at(g, p); };
export const torus = (R, r, p, ax = 'z', arc = Math.PI * 2, rot = 0) => { const g = new T.TorusGeometry(R, r, 12, 48, arc); g.rotateZ(rot); return at(g, p, ax === 'x' ? [0, Math.PI / 2, 0] : ax === 'y' ? [Math.PI / 2, 0, 0] : null); };
export const tube = (pts, r, seg = 0, round = 12) => new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => V(...p)), false, 'centripetal'), seg || pts.length * 9, r, round);
// Straight rod between two points; r2 = radius at the far end.
export const rod = (a, b, r, r2 = r, seg = 20) => { const A = V(...a), B = V(...b), d = B.clone().sub(A), g = new T.CylinderGeometry(r2, r, d.length(), seg); g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize())); return g.translate(...A.add(B).multiplyScalar(.5).toArray()); };
// Turned part: profile is [radius, position along axis] pairs.
export const lathe = (prof, p, ax = 'z', seg = 56) => at(new T.LatheGeometry(prof.map(q => new T.Vector2(...q)), seg), p, AX[ax]);
export const ring = (ro, ri, h, p, ax = 'z', seg = 48) => lathe([[ri, -h / 2], [ro, -h / 2], [ro, h / 2], [ri, h / 2], [ri, -h / 2]].flatMap((q, i, a) => i && i < a.length - 1 ? [q, q] : [q]), p, ax, seg);
// Flat plate cut from an outline in the x-y plane, z from z0 to z0+d.
export const plate = (pts, d, z0 = 0, holes = [], bevel = .03, smooth = false) => {
  const s = new T.Shape(smooth ? new T.CatmullRomCurve3(pts.map(p => V(...p)), true, 'centripetal').getPoints(pts.length * 6).map(v => new T.Vector2(v.x, v.y)) : pts.map(p => new T.Vector2(...p)));
  for (const h of holes) { const q = new T.Path(); if (Array.isArray(h[0])) q.setFromPoints(h.map(p => new T.Vector2(...p))); else q.absarc(h[0], h[1], h[2], 0, Math.PI * 2); s.holes.push(q); }
  return new T.ExtrudeGeometry(s, { depth: d - bevel * 2, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelOffset: -bevel, bevelSegments: 2, curveSegments: 28 }).translate(0, 0, z0 + bevel);
};
export const disc2d = (r, n = 40, x = 0, y = 0) => Array.from({ length: n }, (_, i) => [x + r * Math.cos(i / n * 2 * Math.PI), y + r * Math.sin(i / n * 2 * Math.PI)]);
export const gear = (r, n, w, p = [0, 0, 0], hole = r * .3, depth = .05, holes = []) => {
  const o = []; for (let i = 0; i < n; i++) for (const [f, k] of [[0, -depth], [.28, -depth], [.42, depth * .8], [.68, depth * .8], [.82, -depth]]) { const a = (i + f) / n * 2 * Math.PI; o.push([(r + k) * Math.cos(a), (r + k) * Math.sin(a)]); }
  return plate(o, w, -w / 2, [[0, 0, hole], ...holes], Math.min(.012, w / 5)).translate(...p);
};
export const spring = (R, r, turns, h, p, ax = 'y') => { const c = new T.Curve(); c.getPoint = (t, o = V(0, 0, 0)) => o.set(R * Math.cos(t * turns * 2 * Math.PI), (t - .5) * h, R * Math.sin(t * turns * 2 * Math.PI)); return at(new T.TubeGeometry(c, Math.round(turns * 22), r, 8), p, AX[ax]); };
// Soft closed body along x: sections [x, centre y, half height, half width].
export const loft = (secs, pow = 2.6, zc = 0) => {
  const n = 40, m = 44, cv = new T.CatmullRomCurve3(secs.map(s => V(s[0], s[1], 0)), false, 'centripetal'), cw = new T.CatmullRomCurve3(secs.map(s => V(s[0], s[2], s[3])), false, 'centripetal'), pos = [], uv = [], idx = [];
  const put = (x, y, h, w) => { for (let j = 0; j <= m; j++) { const a = j / m * 2 * Math.PI, c = Math.cos(a), s = Math.sin(a), q = v => Math.sign(v) * Math.abs(v) ** (2 / pow); pos.push(x, y + h * q(s), zc + w * q(c)); uv.push(x * .2, j / m); } };
  const rows = []; for (let i = 0; i <= n; i++) { const a = cv.getPoint(i / n), b = cw.getPoint(i / n); rows.push([a.x, a.y, Math.max(.01, b.y), Math.max(.01, b.z)]); }
  const e = (r, k, dx) => [r[0] + dx, r[1], r[2] * k, r[3] * k], d = Math.sign(rows[1][0] - rows[0][0]) * .1;
  const all = [e(rows[0], .01, -d), e(rows[0], .6, -d), e(rows[0], .88, -d * .6), ...rows, e(rows[n], .88, d * .6), e(rows[n], .6, d), e(rows[n], .01, d)];
  all.forEach(r => put(...r)); for (let i = 0; i < all.length - 1; i++) for (let j = 0; j < m; j++) { const a = i * (m + 1) + j, b = a + m + 1; d > 0 ? idx.push(a, b, a + 1, b, b + 1, a + 1) : idx.push(a, a + 1, b, b, a + 1, b + 1); }
  return smooth(pos, uv, idx);
};
const smooth = (pos, uv, idx) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g; };
// Moulded plastic panel: a sheet through rows of control points, with real thickness.
// fold(rows, 1) puts a sharp crease along row 1; panels and stickers both follow it.
export const fold = (rows, ...at) => Object.assign(rows, { cuts: [0, ...at, rows.length - 1] });
const pieces = rows => rows.cuts.slice(1).map((b, i) => rows.slice(rows.cuts[i], b + 1));
export const panel = (rows, th = .035, nu = 30, nv = 22) => {
  if (rows.cuts) return pieces(rows).flatMap(p => panel(p, th, nu, Math.max(5, Math.ceil(nv * (p.length - 1) / (rows.length - 1)))));
  const rc = rows.map(r => new T.CatmullRomCurve3(r.map(p => V(...p)), false, 'centripetal')), P = [], uv = [];
  for (let i = 0; i <= nu; i++) { const col = new T.CatmullRomCurve3(rc.map(c => c.getPoint(i / nu)), false, 'centripetal'); for (let j = 0; j <= nv; j++) { P.push(col.getPoint(j / nv)); uv.push(i / nu, 1 - j / nv); } }
  const W = nv + 1, idx = []; for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * W + j, b = a + W; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const f = smooth(P.flatMap(p => p.toArray()), uv, idx), N = f.attributes.normal, back = P.map((p, i) => p.clone().addScaledVector(V(N.getX(i), N.getY(i), N.getZ(i)), -th));
  const b = smooth(back.flatMap(p => p.toArray()), uv, idx.map((_, i) => idx[i - i % 3 + 2 - i % 3]));
  const e = []; for (let i = 0; i <= nu; i++) e.push(i * W); for (let j = 1; j <= nv; j++) e.push(nu * W + j); for (let i = nu - 1; i >= 0; i--) e.push(i * W + nv); for (let j = nv - 1; j >= 0; j--) e.push(j);
  const ep = [], eu = [], ei = []; e.forEach((k, i) => { ep.push(...P[k].toArray(), ...back[k].toArray()); eu.push(0, 0, 0, 0); if (i < e.length - 1) { const a = i * 2; ei.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } });
  return [f, b, smooth(ep, eu, ei)];
};
// Point and outward normal on a panel at (u, v), and a thin sticker that follows the panel.
const net = rows => { if (rows.cuts) { const ps = pieces(rows).map(p => net([...p])), c = rows.cuts; return (u, v) => { const t = v * (rows.length - 1); let i = 0; while (i < ps.length - 1 && t > c[i + 1]) i++; return ps[i](u, (t - c[i]) / (c[i + 1] - c[i])); }; } const rc = rows.map(r => new T.CatmullRomCurve3(r.map(p => V(...p)), false, 'centripetal')); return (u, v) => new T.CatmullRomCurve3(rc.map(c => c.getPoint(u)), false, 'centripetal').getPoint(v); };
export const surf = (rows, u, v) => { const f = net(rows), e = .01, p = f(u, v), du = f(Math.min(1, u + e), v).sub(f(Math.max(0, u - e), v)), dv = f(u, Math.min(1, v + e)).sub(f(u, Math.max(0, v - e))); return { p, n: dv.cross(du).normalize() }; };
export const sticker = (rows, u0, u1, v0, v1, off = .015, rect = null, n = 24) => { const pos = [], uv = [], idx = [], W = n + 1; for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++) { const q = surf(rows, u0 + (u1 - u0) * i / n, v0 + (v1 - v0) * j / n); pos.push(...q.p.addScaledVector(q.n, off).toArray()); rect ? uv.push((q.p.x - rect[0]) / (rect[2] - rect[0]), (q.p.y - rect[1]) / (rect[3] - rect[1])) : uv.push(i / n, 1 - j / n); if (i < n && j < n) { const a = i * W + j, b = a + W; idx.push(a, a + 1, b, b, a + 1, b + 1); } } return smooth(pos, uv, idx); };
export const mirror = g => (Array.isArray(g) ? g : [g]).map(q => { q = q.index ? q.toNonIndexed() : q.clone(); q.scale(1, 1, -1); for (const k in q.attributes) { const a = q.attributes[k], n = a.itemSize, v = a.array; for (let i = 0; i < v.length; i += 3 * n) for (let c = 0; c < n; c++) { const t = v[i + n + c]; v[i + n + c] = v[i + 2 * n + c]; v[i + 2 * n + c] = t; } } if (k0(q)) q.attributes.normal.needsUpdate = true; return q; });
const k0 = q => q.attributes.normal;
export const fender = (list, th = .04) => panel(fold([-1, -.72, 0, .72, 1].map(f => list.map(([x, y, w, d]) => [x, y - d * (Math.abs(f) === 1 ? 1 : .16 * (f ? 1 : 0)), f * w])), 1, 3), th, 40, 20);
export const merge = gs => mergeGeometries(gs.map(g => { g = g.index ? g.toNonIndexed() : g; for (const k in g.attributes) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k); g.clearGroups(); g.morphAttributes = {}; return g; }));

// Texture coordinates laid on from the six sides at real scale, so castings show the same grain everywhere.
export const boxUV = (g, k = 1) => { const p = g.attributes.position, u = new Float32Array(p.count * 2), a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3(); for (let i = 0; i < p.count; i += 3) { a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1).sub(a); c.fromBufferAttribute(p, i + 2).sub(a); b.cross(c); const X = Math.abs(b.x), Y = Math.abs(b.y), Z = Math.abs(b.z); for (let j = i; j < i + 3; j++) { const x = p.getX(j), y = p.getY(j), z = p.getZ(j); u[j * 2] = k * (X > Y && X > Z ? z : x); u[j * 2 + 1] = k * (Y >= X && Y > Z ? z : y); } } g.setAttribute('uv', new T.BufferAttribute(u, 2)); return g; };

// ---------- materials ----------
// Tiling cloud of soft spots: cells = [count per side, strength].
const soft = (n, cells, f) => noise(n, (x, n) => { let s = 11; const r = () => (s = s * 16807 % 2147483647) / 2147483647, L = cells.map(([m, w]) => [m, w, Array.from({ length: m * m }, r)]), d = x.createImageData(n, n); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { let v = 0; for (const [m, w, q] of L) { const X = i / n * m, Y = j / n * m, a = X | 0, b = Y | 0, e = X - a, g = Y - b, u = e * e * (3 - 2 * e), t = g * g * (3 - 2 * g), A = (a + 1) % m, B = (b + 1) % m; v += w * ((q[b * m + a] * (1 - u) + q[b * m + A] * u) * (1 - t) + (q[B * m + a] * (1 - u) + q[B * m + A] * u) * t); } const c = f(v, r()), o = (j * n + i) * 4; d.data[o] = c[0]; d.data[o + 1] = c[1]; d.data[o + 2] = c[2]; d.data[o + 3] = 255; } x.putImageData(d, 0, 0); });
const noise = (n, f) => { const c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'); f(x, n); const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; return t; };
const grain = (n, a, b) => noise(n, (x, n) => { const d = x.createImageData(n, n); let s = 7; for (let i = 0; i < d.data.length; i += 4) { s = (s * 16807) % 2147483647; const v = a + (s / 2147483647) * (b - a); d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } x.putImageData(d, 0, 0); });
const BUMP = .02;
export function materials() {
  const DS = { side: T.DoubleSide }, cloud = noise(256, (x, n) => { x.fillStyle = '#d8d8d8'; x.fillRect(0, 0, n, n); let s = 5; const r = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 420; i++) { const X = r() * n, Y = r() * n, R = 6 + r() * 34, c = r() > .5 ? '255,255,255' : '120,120,120'; for (const dx of [-n, 0, n]) for (const dy of [-n, 0, n]) { const g = x.createRadialGradient(X + dx, Y + dy, 0, X + dx, Y + dy, R); g.addColorStop(0, `rgba(${c},.16)`); g.addColorStop(1, `rgba(${c},0)`); x.fillStyle = g; x.fillRect(X + dx - R, Y + dy - R, 2 * R, 2 * R); } } x.lineWidth = .5; for (let i = 0; i < 70; i++) { x.strokeStyle = `rgba(255,255,255,${.1 + r() * .25})`; const X = r() * n, Y = r() * n, a = r() * 6.3, l = 6 + r() * 30; x.beginPath(); x.moveTo(X, Y); x.lineTo(X + l * Math.cos(a), Y + l * Math.sin(a)); x.stroke(); } }), sand = soft(512, [[64, .55], [128, .45]], v => [v * 255, v * 255, v * 255]), stain = soft(512, [[4, .4], [9, .3], [24, .2], [70, .1]], (v, r) => { const k = 1 - Math.max(0, v - .48) * .85 - (r > .9985 ? .22 : 0); return [255 * k, 252 * k, 246 * k]; }), cast = grain(128, 90, 170), fine = grain(256, 110, 150); cast.repeat.set(3, 3); fine.repeat.set(2, 2);
  const S = (color, metalness, roughness, x = {}) => new T.MeshStandardMaterial({ color, metalness, roughness, roughnessMap: cloud, ...DS, ...x }), P = (color, roughness, x = {}) => new T.MeshPhysicalMaterial({ color, roughness, roughnessMap: cloud, clearcoat: .3, clearcoatRoughness: .34, ...DS, ...x });
  return {
    cast: S('#c0c1c1', .8, .62, { bumpMap: sand, bumpScale: BUMP, map: stain }), alu: S('#d3d6d9', .95, .27), dark: S('#484a4d', .62, .66, { bumpMap: sand, bumpScale: BUMP, map: stain }), steel: S('#b4b8bd', 1, .24), iron: S('#74777b', .95, .42),
    chrome: S('#eef1f4', 1, .07), black: S('#1c1d1f', 0, .62, { bumpMap: fine, bumpScale: .12 }), frame: S('#b3b6ba', .75, .42), rubber: S('#2a2a2a', 0, .95, { bumpMap: fine, bumpScale: .25 }), seat: S('#d80f22', 0, .6, { bumpMap: fine, bumpScale: .3 }), sticker: P('#ffffff', .4, { alphaTest: .5 }),
    plastic: P('#d3071b', .48), white: P('#f2f2ef', .32), tank: P('#1d1e20', .42, { clearcoat: .2 }), brass: S('#c69a4a', .95, .3), copper: S('#c0703f', .95, .3), ceramic: P('#f6f5f0', .2), friction: S('#5b4632', .1, .92), gasket: S('#6f7a80', .4, .7),
    foam: S('#d3473a', 0, 1, { bumpMap: cast, bumpScale: 2 }), wire: S('#c93b2c', 0, .5), header: S('#2a2b2e', .7, .42), magnet: S('#3f4247', .8, .35), gold: S('#6a5f4c', .9, .45), rim: S('#74777b', .92, .4), blue: S('#2b63c9', .6, .35), lamp: new T.MeshStandardMaterial({ color: '#dfe6ee', roughness: .25 }), lens: new T.MeshPhysicalMaterial({ color: '#fff', roughness: .03, transparent: true, opacity: .16, depthWrite: false }), clear: new T.MeshPhysicalMaterial({ color: '#fff', roughness: .1, transparent: true, opacity: .35 }), battery: S('#24262a', 0, .5),
  };
}
export const canvasTex = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
