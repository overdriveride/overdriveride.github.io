/* ---------- Bosch's own painting, standing in the garden that was made from it: the triptych on an oak foot, beside Adam.
   Its three panels are the three worlds, so the frame also says which of them is open. E: look at it closely (zoom, drag). ---------- */
(() => {
const PT = window.PAINTING = {open: false, err: null}, X = -5.9, Z = 8, YAW = Math.atan2(0 - X, 15 - Z), H = 2.4, FOOT = 0.62, OPEN = 0.42;
// each panel within the photograph: left, top, right, bottom (as parts of its width and height), and its name
const PANEL = [[0.0065, 0.0145, 0.234, 0.981, 'Heaven', 'You are here'], [0.2465, 0.0165, 0.7545, 0.985, 'Earth', 'Coming soon'], [0.7665, 0.0165, 0.993, 0.982, 'Hell', 'Coming soon']], RATIO = 30000 / 17078;
const tr = s => window.LANG && LANG.get() === 'pt' ? LANG.tr(s) || s : s;
let g = null, plates = [], said = '', asked = false, box = null, wait = 0;

function plate(w) { const c = document.createElement('canvas'); c.width = Math.round(w * 400); c.height = 120; const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 4;
  return {c, t, m: new T.Mesh(new T.PlaneGeometry(w, 0.3), new T.MeshStandardMaterial({map: t, roughness: 0.6, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0.25}))}; }
function letter() { plates.forEach((p, i) => { const x = p.c.getContext('2d'), w = p.c.width, [, , , , name, note] = PANEL[i]; x.fillStyle = i ? '#3a2417' : '#c79a3c'; x.fillRect(0, 0, w, 120); x.strokeStyle = '#e8cf8d'; x.lineWidth = 4; x.strokeRect(5, 5, w - 10, 110);
  x.textAlign = 'center'; x.fillStyle = i ? '#f2dfae' : '#2b1216'; x.font = "600 54px 'Grenze Gotisch',serif"; x.fillText(tr(name), w / 2, window.CLOSED ? 56 : 76); if (window.CLOSED) { x.font = '34px Grenze,serif'; x.fillText(tr(note), w / 2, 98); } p.t.needsUpdate = true; }); }
function build() {
  g = new T.Group(); g.position.set(X, height(X, Z), Z); g.rotation.y = YAW; const oak = new T.MeshStandardMaterial({color: '#3b2416', roughness: 0.75}), gold = new T.MeshStandardMaterial({color: '#b98a35', roughness: 0.35, metalness: 0.5});
  const add = (to, geo, mat, x, y, z) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; to.add(m); return m; }, wide = PANEL.map(p => (p[2] - p[0]) * RATIO / (p[3] - p[1]) * H);
  const mid = wide[1] / 2 + 0.09; PT.faces = [];
  PANEL.forEach((p, i) => { const w = wide[i], leaf = new T.Group(), side = i - 1; leaf.position.set(side * mid, FOOT, 0); leaf.rotation.y = -side * OPEN; g.add(leaf); const cx = side * (w / 2 + 0.09), cy = H / 2 + 0.42;
    add(leaf, new T.BoxGeometry(w + 0.17, H + 0.55, 0.09), oak, cx, H / 2 + 0.235, -0.05);
    for (const s of [-1, 1]) { add(leaf, new T.BoxGeometry(0.035, H + 0.07, 0.05), gold, cx + s * (w / 2 + 0.017), cy, 0.01); add(leaf, new T.BoxGeometry(w, 0.035, 0.05), gold, cx, cy + s * (H / 2 + 0.017), 0.01); }
    const geo = new T.PlaneGeometry(w, H), uv = geo.attributes.uv; for (let k = 0; k < 4; k++) uv.setXY(k, uv.getX(k) ? p[2] : p[0], uv.getY(k) ? 1 - p[1] : 1 - p[3]);
    const face = new T.Mesh(geo, new T.MeshStandardMaterial({color: '#4a3a28', roughness: 0.55})); face.position.set(cx, cy, 0.006); face.receiveShadow = true; leaf.add(face); PT.faces.push(face);
    const l = plate(w); l.m.position.set(cx, 0.19, 0.004); leaf.add(l.m); plates.push(l); });
  add(g, new T.BoxGeometry(wide[1] + 0.5, 0.16, 0.75), oak, 0, 0.08, -0.05); add(g, new T.BoxGeometry(wide[1] + 0.2, FOOT - 0.12, 0.34), oak, 0, FOOT / 2 + 0.02, -0.06);
  edenScene.add(g); PT.g = g; PT.half = mid + wide[0] * Math.cos(OPEN);
  const n = {g, name: "Bosch's painting  ·  E to look closer", r: 2.8, first: 1.4, use: look}; named.push(n);
}
function paint() {                                            // the picture comes after the garden is open, so that it costs the first loading nothing
  asked = true; const s = document.createElement('script'); s.src = 'pic/bosch.js'; s.onload = () => { s.remove(); const im = new Image(); im.onload = () => { const t = new T.Texture(im); t.encoding = T.sRGBEncoding; t.anisotropy = 8; t.needsUpdate = true;
    for (const f of PT.faces) { f.material.map = f.material.emissiveMap = t; f.material.color.set('#ffffff'); f.material.emissive.set('#ffffff'); f.material.emissiveIntensity = 0.22; f.material.needsUpdate = true; } PT.shown = true; }; im.src = window.BOSCH; delete window.BOSCH; }; document.body.append(s);
}

/* ---- looking closely ---- */
const css = document.createElement('style');
css.textContent = `#bosch{position:fixed;inset:0;z-index:80;background:#120b08f2;color:#f4ead6;touch-action:none;user-select:none;overflow:hidden;font-family:Grenze,serif;cursor:grab}
#bosch img{position:absolute;left:0;top:0;transform-origin:0 0;-webkit-user-drag:none;max-width:none}
#bosch .foot{position:absolute;left:0;right:0;bottom:0;padding:26px 20px calc(10px + env(safe-area-inset-bottom));text-align:center;background:linear-gradient(#120b0800,#120b08 45%);pointer-events:none;font-size:17px;line-height:1.3}
#bosch .foot b{display:block;font:600 24px/1.2 'Grenze Gotisch',serif;color:#f0cf7a}#bosch .foot small{opacity:.75;font-size:14px}
#bosch button{position:absolute;right:calc(14px + env(safe-area-inset-right));top:calc(12px + env(safe-area-inset-top));font:18px Grenze,serif;padding:9px 18px;border:1px solid #f4ead6aa;border-radius:20px;background:#2b1216;color:#f4ead6;cursor:pointer}
html.touch #bosch .foot{font-size:14px;padding-top:18px}html.touch #bosch .foot b{font-size:18px}html.touch #bosch .foot small{font-size:12px}`;
document.head.append(css);
const at = e => window.MOBILE && MOBILE.at ? MOBILE.at(e) : [e.clientX, e.clientY], size = () => window.MOBILE && MOBILE.size ? MOBILE.size() : [innerWidth, innerHeight];
let since = 0, im = null, s = 1, s0 = 1, px = 0, py = 0, moved = 0; const fingers = new Map();
const lay = () => { const [W, HH] = size(), w = 4800 * s, h = w / RATIO, room = HH - 84; px = w <= W ? (W - w) / 2 : Math.min(0, Math.max(W - w, px)); py = h <= room ? (room - h) / 2 : Math.min(0, Math.max(room - h, py)); im.style.width = '4800px'; im.style.height = 4800 / RATIO + 'px'; im.style.transform = `translate(${px}px,${py}px) scale(${s})`; };
const zoom = (k, x, y) => { const n = Math.max(s0, Math.min(1.6, s * k)); px = x - (x - px) * n / s; py = y - (y - py) * n / s; s = n; lay(); };
let spot = null;
function look() {
  if (PT.open) return; audio(); PT.open = true; spot = [me.x, me.z, me.yaw]; since = performance.now(); for (const k in keys) keys[k] = false; $('#say').hidden = true;
  box = document.createElement('div'); box.id = 'bosch'; box.innerHTML = '<img alt="" draggable="false"><div class="foot">' + (window.CLOSED ? '<b>For now only Heaven can be played</b><span>You are in the panel on the left. Earth, in the middle, and Hell, on the right, will come soon.</span><br>' : '') +
    '<small>Hieronymus Bosch, The Garden of Earthly Delights, about 1490–1510. Museo del Prado, Madrid.</small></div><button>Back to the garden</button>'; document.body.append(box);
  im = box.querySelector('img'); const [W, HH] = size(); s = s0 = Math.min(W / 4800, (HH - 84) / (4800 / RATIO)); im.src = 'pic/bosch.webp'; lay();
  const stop = e => e.stopPropagation(); for (const t of ['touchstart', 'touchmove', 'touchend', 'click']) box.addEventListener(t, stop);
  box.addEventListener('pointerdown', e => { stop(e); if (e.target.tagName === 'BUTTON') return; box.setPointerCapture(e.pointerId); if (!fingers.size) moved = 0; fingers.set(e.pointerId, at(e)); });
  box.addEventListener('pointermove', e => { const was = fingers.get(e.pointerId); if (!was) return; const now = at(e); if (fingers.size === 2) { const other = [...fingers].find(([id]) => id !== e.pointerId)[1], d = p => Math.max(20, Math.hypot(p[0] - other[0], p[1] - other[1])); moved = 99; zoom(d(now) / d(was), (now[0] + other[0]) / 2, (now[1] + other[1]) / 2); } 
    else { px += now[0] - was[0]; py += now[1] - was[1]; moved += Math.abs(now[0] - was[0]) + Math.abs(now[1] - was[1]); lay(); } fingers.set(e.pointerId, now); });
  const up = e => { stop(e); if (!fingers.delete(e.pointerId) || e.type !== 'pointerup') return; if (moved < 12 && !fingers.size) { const [x, y] = at(e); zoom(s > s0 * 1.05 ? s0 / s : 3, x, y); } };      // a tap: closer, or back to the whole
  box.addEventListener('pointerup', up); box.addEventListener('pointercancel', up); box.addEventListener('wheel', e => { e.preventDefault(); const [x, y] = at(e); zoom(Math.exp(-e.deltaY * 0.0015), x, y); }, {passive: false});
  box.querySelector('button').addEventListener('click', close);
}
function close() { if (!PT.open) return; PT.open = false; fingers.clear(); box.remove(); box = im = null; }
addEventListener('keydown', e => { if (!PT.open || e.repeat && e.code === 'KeyE') { if (PT.open) e.stopImmediatePropagation(); return; } e.stopImmediatePropagation(); if (performance.now() - since > 250 && ['KeyE', 'Escape', 'Enter', 'Space'].includes(e.code)) { e.preventDefault(); close(); } }, true);
addEventListener('resize', () => { if (im) { const [W, HH] = size(); s = s0 = Math.min(W / 4800, (HH - 84) / (4800 / RATIO)); lay(); } });
PT.look = look; PT.close = close; PT.view = () => [s / s0, px, py];

PT.tick = dt => { try {
  if (PT.open) { [me.x, me.z, me.yaw] = spot; return; }
  if (!g) { if (!worldReady) return; build(); }
  if (!asked && !cover && (wait += dt) > 1.5) paint();
  const l = (window.LANG ? LANG.get() : '') + (document.fonts ? document.fonts.check("600 54px 'Grenze Gotisch'") : ''); if (l !== said) { said = l; letter(); }
  if (HELL.in) return;                                        // you walk round it, not through it
  const dx = me.x - X, dz = me.z - Z, c = Math.cos(YAW), k = Math.sin(YAW), u = dx * c - dz * k, v = dx * k + dz * c, w = Math.abs(u) > 1.2 ? (Math.abs(u) - 1.2) * 0.45 : 0;
  if (Math.abs(u) < PT.half + 0.25 && Math.abs(v - w) < 0.6) { const n = w + (v > w ? 0.6 : -0.6); me.x = X + u * c + n * k; me.z = Z - u * k + n * c; }
} catch (e) { PT.err = e.stack; console.warn('painting', e); PT.tick = () => {}; } };
})();
