/* ---------- the hidden sanctuary: what the Creator kept from Adam and Eve.
   Its door is a pink pointed arch, carved like the Fountain of Life, set in the back wall of the dark hollow in the crystal mountains,
   sealed by a veil of light with seven empty sockets round it. Bring the seven great crystals (mountains.js) and it opens.
   Inside, a round chamber of eight pink arches under a starry dome: the Flower of Life inlaid in the floor, Metatron's Cube turning
   in a shaft of light with the five Platonic solids about it, signs of other faiths in the alcoves, and an alchemist's corner.
   Nothing is explained. Each thing gives one line when you look (E), and the sanctuary remembers what you have seen. ---------- */
(() => {
const SA = window.SANCTUARY = {in: false};
const rnd = (() => { let q = 9090; return () => ((q = (q * 9301 + 49297) % 233280) / 233280); })(), R = (a, b) => a + rnd() * (b - a);
const SC = [46, -84], RAD = 10, sanct = new T.Scene();     // where it lies, in the garden's coordinates; a scene of its own
sanct.fog = new T.Fog('#1a1430', 14, 40); sanct.background = new T.Color('#0c0a18');
const PINK = '#e7a6ac', PINK2 = '#c97f8c', GOLD = '#e9c46a', LAPIS = '#1d2c6b';
const [HX, HZ, HR] = MASSIF.hollow;
const KEY_OPEN = 'eden.sanctum', KEY_SEEN = 'eden.gnosis';
let open = (() => { try { return localStorage.getItem(KEY_OPEN) === '1'; } catch (e) { return false; } })() || Q.has('sanctum');
const seen = new Set((() => { try { return JSON.parse(localStorage.getItem(KEY_SEEN) || '[]'); } catch (e) { return []; } })());

function canvas(n, draw) { const c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'); draw(x, n); const t = new T.CanvasTexture(c); t.anisotropy = 4; return t; }
const pinkM = new T.MeshStandardMaterial({color: PINK, roughness: 0.55}), pink2M = new T.MeshStandardMaterial({color: PINK2, roughness: 0.6});
const goldM = new T.MeshStandardMaterial({color: GOLD, roughness: 0.3, metalness: 0.8, emissive: '#3a2a08'});
const lineGold = new T.LineBasicMaterial({color: '#ffe29a', transparent: true, opacity: 0.95});

/* ---- the symbols, drawn in gold on lapis ---- */
function plate(draw, bg = LAPIS) {
  return canvas(512, (x, n) => {
    x.fillStyle = bg; x.beginPath(); x.arc(n / 2, n / 2, n / 2, 0, 7); x.fill();
    x.strokeStyle = GOLD; x.fillStyle = GOLD; x.lineWidth = 6; x.beginPath(); x.arc(n / 2, n / 2, n / 2 - 8, 0, 7); x.stroke();
    x.save(); x.translate(n / 2, n / 2); x.lineWidth = 5; x.lineJoin = 'round'; draw(x, n / 2 - 40); x.restore();
  });
}
const tri = (x, r, up, s = 1, dy = 0) => { x.beginPath(); for (let i = 0; i < 3; i++) { const a = (up ? -Math.PI / 2 : Math.PI / 2) + i * 2 * Math.PI / 3; x.lineTo(Math.cos(a) * r * s, Math.sin(a) * r * s + dy); } x.closePath(); x.stroke(); };
const DRAW = {
  sriyantra: (x, r) => { x.beginPath(); x.arc(0, 0, r, 0, 7); x.stroke(); x.beginPath(); x.arc(0, 0, r * 0.82, 0, 7); x.stroke();
    for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; x.beginPath(); x.ellipse(Math.cos(a) * r * 0.9, Math.sin(a) * r * 0.9, r * 0.09, r * 0.05, a, 0, 7); x.stroke(); }
    [[1, 0.78, -0.05], [1, 0.6, 0.12], [1, 0.42, -0.1], [1, 0.26, 0.06]].forEach(([u, s, d]) => tri(x, r, true, s, d * r));
    [[0, 0.8, 0.06], [0, 0.64, -0.12], [0, 0.48, 0.1], [0, 0.34, -0.06], [0, 0.2, 0.03]].forEach(([u, s, d]) => tri(x, r, false, s, d * r));
    x.beginPath(); x.arc(0, 0, 6, 0, 7); x.fill(); },
  yinyang: (x, r) => { x.fillStyle = '#f4ecd8'; x.beginPath(); x.arc(0, 0, r, -Math.PI / 2, Math.PI / 2); x.arc(0, r / 2, r / 2, Math.PI / 2, -Math.PI / 2, true); x.arc(0, -r / 2, r / 2, Math.PI / 2, -Math.PI / 2); x.fill();
    x.fillStyle = '#111'; x.beginPath(); x.arc(0, -r / 2, r * 0.13, 0, 7); x.fill(); x.fillStyle = '#f4ecd8'; x.beginPath(); x.arc(0, r / 2, r * 0.13, 0, 7); x.fill(); x.beginPath(); x.arc(0, 0, r, 0, 7); x.stroke(); },
  hexagram: (x, r) => { x.lineWidth = 9; tri(x, r, true); tri(x, r, false); x.lineWidth = 4; x.beginPath(); x.arc(0, 0, r * 1.02, 0, 7); x.stroke(); },
  om: (x, r) => { x.font = `${r * 1.5 | 0}px "Nirmala UI","Mangal","Noto Sans Devanagari",serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('ॐ', 0, r * 0.08); },
  sephirot: (x, r) => { const P = [[0, -1], [0.5, -0.72], [-0.5, -0.72], [0.5, -0.28], [-0.5, -0.28], [0, -0.1], [0.5, 0.3], [-0.5, 0.3], [0, 0.5], [0, 0.95]].map(([a, b]) => [a * r, b * r * 0.95]);
    const E = [[0, 1], [0, 2], [1, 2], [0, 5], [1, 3], [2, 4], [1, 5], [2, 5], [3, 4], [3, 5], [4, 5], [3, 6], [4, 7], [5, 6], [5, 7], [5, 8], [6, 7], [6, 8], [7, 8], [6, 9], [7, 9], [8, 9]];
    x.lineWidth = 4; for (const [a, b] of E) { x.beginPath(); x.moveTo(...P[a]); x.lineTo(...P[b]); x.stroke(); }
    for (const p of P) { x.fillStyle = LAPIS; x.beginPath(); x.arc(p[0], p[1], r * 0.1, 0, 7); x.fill(); x.stroke(); } },
  wheel: (x, r) => { x.lineWidth = 8; x.beginPath(); x.arc(0, 0, r * 0.85, 0, 7); x.stroke(); x.beginPath(); x.arc(0, 0, r * 0.18, 0, 7); x.stroke();
    for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; x.beginPath(); x.moveTo(Math.cos(a) * r * 0.18, Math.sin(a) * r * 0.18); x.lineTo(Math.cos(a) * r * 0.85, Math.sin(a) * r * 0.85); x.stroke();
      x.beginPath(); x.arc(Math.cos(a) * r * 0.97, Math.sin(a) * r * 0.97, r * 0.07, 0, 7); x.fill(); } },
  eye: (x, r) => { x.lineWidth = 9; x.beginPath(); x.moveTo(-r * 0.9, 0); x.quadraticCurveTo(0, -r * 0.62, r * 0.9, 0); x.quadraticCurveTo(0, r * 0.45, -r * 0.9, 0); x.stroke();
    x.beginPath(); x.arc(0, -r * 0.04, r * 0.2, 0, 7); x.fill(); x.beginPath(); x.moveTo(-r * 0.85, -r * 0.42); x.quadraticCurveTo(0, -r * 0.8, r * 0.85, -r * 0.4); x.stroke();
    x.beginPath(); x.moveTo(-r * 0.15, r * 0.2); x.lineTo(-r * 0.22, r * 0.8); x.stroke(); x.beginPath(); x.moveTo(r * 0.1, r * 0.22); x.quadraticCurveTo(r * 0.5, r * 0.9, r * 0.75, r * 0.55); x.stroke(); },
  squared: (x, r) => { x.beginPath(); x.arc(0, 0, r, 0, 7); x.stroke(); const s = r * 0.7; x.strokeRect(-s, -s, 2 * s, 2 * s); tri(x, s * 0.98, true, 1, s * 0.25); x.beginPath(); x.arc(0, s * 0.25, s * 0.45, 0, 7); x.stroke();
    for (const sx of [-1, 1]) { const cx = sx * s * 0.17, cy = s * 0.28; x.beginPath(); x.arc(cx, cy - s * 0.22, s * 0.06, 0, 7); x.fill(); x.beginPath(); x.moveTo(cx, cy - s * 0.16); x.lineTo(cx, cy + s * 0.12); x.moveTo(cx - s * 0.1, cy - s * 0.05); x.lineTo(cx + s * 0.1, cy - s * 0.05); x.stroke(); } },
  metals: (x, r) => { x.font = `${r * 0.34 | 0}px "Segoe UI Symbol","Noto Sans Symbols",serif`; x.textAlign = 'center'; x.textBaseline = 'middle';
    '☉☽☿♀♂♃♄'.split('').forEach((c, i) => { const a = -Math.PI / 2 + i / 7 * 6.283; x.fillText(c, Math.cos(a) * r * 0.68, Math.sin(a) * r * 0.68); });
    x.beginPath(); for (let i = 0; i <= 7; i++) { const a = -Math.PI / 2 + (i * 3 % 7) / 7 * 6.283; x.lineTo(Math.cos(a) * r * 0.42, Math.sin(a) * r * 0.42); } x.stroke(); },
  ouroboros: (x, r) => { x.lineWidth = r * 0.16; x.beginPath(); x.arc(0, 0, r * 0.75, 0.3, 6.1); x.stroke(); x.beginPath(); x.ellipse(r * 0.72, -r * 0.2, r * 0.16, r * 0.11, 0.9, 0, 7); x.fill(); },
};
function symbolDisc(key, size = 1.5) {
  const m = new T.Mesh(new T.CircleGeometry(size / 2, 48), (() => { const tx = plate(DRAW[key]); return new T.MeshStandardMaterial({map: tx, roughness: 0.4, metalness: 0.3, emissive: '#ffffff', emissiveMap: tx, emissiveIntensity: 0.35}); })());
  return m;
}

/* ---- the chamber ---- */
const items = [];                                        // [object, name, line, key]
function look(key, title, line) {
  audio(); bell(key.length);
  say(title, line, 6500);
  if (!seen.has(key)) { seen.add(key); try { localStorage.setItem(KEY_SEEN, JSON.stringify([...seen])); } catch (e) {} }
  const n = seen.size, all = items.length;
  if (n === all && !SA.toldAll) { SA.toldAll = true; setTimeout(() => say('The sanctuary', 'You have looked at everything here. Now you know what Adam and Eve do not. Knowing cannot be undone.', 7000), 6800); }
}
function bell(seed) { if (typeof AC === 'undefined' || !AC) return; const t = AC.currentTime, d = out(0.22); if (!(window.SOUNDSCAPE && SOUNDSCAPE.musical)) { hiss(t, 0.4, 260, 0.8, 0.6, d); return; } const f = [261.6, 293.7, 329.6, 392, 440, 523.3][seed % 6];
  [1, 2.01, 3.02, 4.2].forEach((m, i) => { const o = AC.createOscillator(), g = AC.createGain(); o.frequency.value = f * m; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.16 / (i + 1), t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + 3.5 / (i + 1)); o.connect(g); g.connect(d); o.start(t); o.stop(t + 3.6); }); }
function add(obj, key, title, line, r = 2.2) {
  sanct.add(obj); const e = {g: obj, name: title + '  ·  E to look', r, use: () => look(key, title, line)}; items.push(e); return e;
}
function pointedArch(w, rise, band, depth) {           // a Gothic pointed arch as a band: two arcs meeting at the top
  const h = w / 2, r = (h * h + rise * rise) / (2 * h), c = r - h, ri = r - band;
  const phi = Math.atan2(rise, c), phii = Math.atan2(Math.sqrt(Math.max(0, ri * ri - c * c)), c);
  const s = new T.Shape();
  s.moveTo(-h, 0); s.absarc(c, 0, r, Math.PI, Math.PI - phi, true); s.absarc(-c, 0, r, phi, 0, true);
  s.lineTo(h - band, 0); s.absarc(-c, 0, ri, 0, phii, false); s.absarc(c, 0, ri, Math.PI - phii, Math.PI, false); s.lineTo(-h, 0);
  const g = new T.ExtrudeGeometry(s, {depth, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 1, curveSegments: 14}); g.translate(0, 0, -depth / 2); return g;
}
const at = (o, x, y, z) => { o.position.set(x, y, z); return o; };
const column = (() => { const pts = [[0, 0], [0.42, 0], [0.42, 0.18], [0.3, 0.3], [0.26, 0.5], [0.24, 3.6], [0.3, 3.75], [0.4, 3.95], [0.44, 4.1], [0, 4.1]]; return new T.LatheGeometry(pts.map(([a, b]) => new T.Vector2(a, b)), 16); })();
const ringBand = new T.TorusGeometry(0.255, 0.04, 6, 16);
let shaft, metatron, solids = [], motes, fire, flask, ouro, sealed, doorInside;
function build() {
  const amb = new T.HemisphereLight('#c9b8ff', '#2a1a2a', 0.55); sanct.add(amb);
  const key = new T.PointLight('#fff1d0', 1.4, 26, 1.4); key.position.set(SC[0], 9, SC[1]); sanct.add(key);
  // floor: the Flower of Life, the seven metals round it and an inscription
  const floorTex = canvas(2048, (x, n) => {
    x.fillStyle = '#16204e'; x.fillRect(0, 0, n, n); const c = n / 2, u = n / 2 / 11;
    x.strokeStyle = 'rgba(233,196,106,0.85)'; x.lineWidth = 4;
    const r = u * 1.35, P = [[0, 0]]; for (let k = 1; k <= 2; k++) for (let i = 0; i < 6 * k; i++) { const a = Math.floor(i / k) * Math.PI / 3, b = a + Math.PI / 3, f = (i % k) / k;
      P.push([k * r * ((1 - f) * Math.cos(a) + f * Math.cos(b)), k * r * ((1 - f) * Math.sin(a) + f * Math.sin(b))]); }
    for (const [px, py] of P) { x.beginPath(); x.arc(c + px, c + py, r, 0, 7); x.stroke(); }
    x.lineWidth = 7; x.beginPath(); x.arc(c, c, r * 3, 0, 7); x.stroke();
    x.lineWidth = 3; for (const rr of [u * 7.4, u * 8.9]) { x.beginPath(); x.arc(c, c, rr, 0, 7); x.stroke(); }
    x.fillStyle = 'rgba(233,196,106,0.9)'; x.font = `${u * 1.1 | 0}px "Segoe UI Symbol",serif`; x.textAlign = 'center'; x.textBaseline = 'middle';
    '☉☽☿♀♂♃♄'.split('').forEach((s, i) => { const a = -Math.PI / 2 + i / 7 * 6.283; x.fillText(s, c + Math.cos(a) * u * 8.15, c + Math.sin(a) * u * 8.15); });
    x.font = `${u * 0.62 | 0}px Georgia,serif`; const words = 'VISITA · INTERIORA · TERRAE · RECTIFICANDO · INVENIES · OCCULTUM · LAPIDEM · ';
    for (let i = 0; i < words.length; i++) { const a = -Math.PI / 2 + i / words.length * 6.283; x.save(); x.translate(c + Math.cos(a) * u * 9.7, c + Math.sin(a) * u * 9.7); x.rotate(a + Math.PI / 2); x.fillText(words[i], 0, 0); x.restore(); }
  });
  const floor = new T.Mesh(new T.CircleGeometry(RAD + 1, 72), new T.MeshStandardMaterial({map: floorTex, roughness: 0.35, metalness: 0.15})); floor.rotation.x = -Math.PI / 2; floor.position.set(SC[0], 0, SC[1]); sanct.add(floor);
  items.push({g: at(new T.Object3D(), SC[0] - 3, 0, SC[1]), name: 'Circles in the floor  ·  E to look', r: 1.4, use: () => look('flower', 'The Flower of Life', 'Circles within circles, each one touching six others. The same pattern is cut into the pink stone of the fountain, if you know where to look.')});
  // the eight arches, the wall behind them, the dome
  const N = 8, chord = 2 * RAD * Math.sin(Math.PI / N), archG = pointedArch(chord, chord * 0.62, 0.55, 0.6);
  for (let i = 0; i < N; i++) {
    const a = i / N * Math.PI * 2, cx = SC[0] + Math.sin(a) * RAD, cz = SC[1] + Math.cos(a) * RAD;
    const col = new T.Mesh(column, pinkM); col.position.set(cx, 0, cz); sanct.add(col);
    for (const y of [1.2, 2.4]) { const b = new T.Mesh(ringBand, pink2M); b.rotation.x = Math.PI / 2; b.position.set(cx, y, cz); sanct.add(b); }
    const b = (i + 0.5) / N * Math.PI * 2, ar = RAD * Math.cos(Math.PI / N);
    const arch = new T.Mesh(archG, pinkM); arch.position.set(SC[0] + Math.sin(b) * ar, 4.1, SC[1] + Math.cos(b) * ar); arch.rotation.y = b; sanct.add(arch);
    const ros = new T.Mesh(new T.TorusGeometry(0.55, 0.09, 8, 24), pink2M); ros.position.set(SC[0] + Math.sin(b) * (ar - 0.05), 4.1 + chord * 0.36, SC[1] + Math.cos(b) * (ar - 0.05)); ros.rotation.y = b; sanct.add(ros);   // a rosette in each spandrel
  }
  const wallTex = canvas(512, (x, n) => { const g = x.createLinearGradient(0, 0, 0, n); g.addColorStop(0, '#2a2060'); g.addColorStop(1, '#3d2547'); x.fillStyle = g; x.fillRect(0, 0, n, n);
    x.fillStyle = 'rgba(233,196,106,0.5)'; for (let i = 0; i < 60; i++) { const px = rnd() * n, py = rnd() * n * 0.6; x.beginPath(); x.arc(px, py, 1 + rnd() * 2, 0, 7); x.fill(); } });
  wallTex.wrapS = T.RepeatWrapping; wallTex.repeat.set(6, 1);
  const wall = new T.Mesh(new T.CylinderGeometry(RAD + 1.6, RAD + 1.6, 9, 48, 1, true), new T.MeshStandardMaterial({map: wallTex, side: T.BackSide, roughness: 0.9})); wall.position.set(SC[0], 4.5, SC[1]); sanct.add(wall);
  const domeTex = canvas(1024, (x, n) => { const g = x.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2); g.addColorStop(0, '#fff6dc'); g.addColorStop(0.08, '#f0b9c0'); g.addColorStop(0.35, '#5b3c8a'); g.addColorStop(1, '#141038'); x.fillStyle = g; x.fillRect(0, 0, n, n);
    for (let i = 0; i < 500; i++) { const a = rnd() * 6.283, r = (0.12 + rnd() * 0.88) * n / 2; x.fillStyle = `rgba(255,230,160,${0.4 + rnd() * 0.6})`; x.beginPath(); x.arc(n / 2 + Math.cos(a) * r, n / 2 + Math.sin(a) * r, 0.8 + rnd() * 2.2, 0, 7); x.fill(); }
    x.strokeStyle = 'rgba(233,196,106,0.35)'; x.lineWidth = 2; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; x.beginPath(); x.moveTo(n / 2 + Math.cos(a) * n * 0.06, n / 2 + Math.sin(a) * n * 0.06); x.lineTo(n / 2 + Math.cos(a) * n / 2, n / 2 + Math.sin(a) * n / 2); x.stroke(); } });
  const domeG = new T.SphereGeometry(RAD + 1.6, 48, 20, 0, Math.PI * 2, 0, Math.PI / 2), uv = domeG.attributes.uv, p = domeG.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), y = p.getY(i), r = Math.acos(Math.min(1, y / (RAD + 1.6))) / (Math.PI / 2) * 0.5, a = Math.atan2(z, x); uv.setXY(i, 0.5 + Math.cos(a) * r, 0.5 + Math.sin(a) * r); }
  const dome = new T.Mesh(domeG, new T.MeshBasicMaterial({map: domeTex, side: T.BackSide, fog: false})); dome.scale.y = 0.75; dome.position.set(SC[0], 9, SC[1]); sanct.add(dome);
  // the shaft of light from the oculus, Metatron's Cube turning in it, the five solids about it
  shaft = new T.Mesh(new T.CylinderGeometry(0.9, 2.2, 17, 24, 1, true), new T.MeshBasicMaterial({color: '#fff0c8', transparent: true, opacity: 0.09, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, fog: false}));
  shaft.position.set(SC[0], 8.5, SC[1]); sanct.add(shaft);
  const ped = new T.Mesh(new T.LatheGeometry([[0, 0], [0.9, 0], [0.9, 0.15], [0.55, 0.35], [0.42, 0.9], [0.62, 1.05], [0.66, 1.15], [0, 1.15]].map(([a, b]) => new T.Vector2(a, b)), 24), pinkM); ped.position.set(SC[0], 0, SC[1]); sanct.add(ped);
  metatron = new T.Group(); metatron.position.set(SC[0], 3.3, SC[1]);
  { const C = [[0, 0]]; for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + Math.PI / 6; C.push([Math.cos(a) * 0.5, Math.sin(a) * 0.5]); C.push([Math.cos(a), Math.sin(a)]); }
    const pts = []; for (let i = 0; i < C.length; i++) for (let j = i + 1; j < C.length; j++) pts.push(new T.Vector3(C[i][0], C[i][1], 0), new T.Vector3(C[j][0], C[j][1], 0));
    metatron.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(pts), lineGold));
    for (const [a, b] of C) { const ring = new T.Line(new T.BufferGeometry().setFromPoints(Array.from({length: 33}, (_, k) => new T.Vector3(a + Math.cos(k / 32 * 6.283) * 0.25, b + Math.sin(k / 32 * 6.283) * 0.25, 0))), lineGold); metatron.add(ring); } }
  metatron.scale.setScalar(1.7); sanct.add(metatron);
  add(at(new T.Object3D(), SC[0], 0, SC[1]), 'metatron', "Metatron's Cube", 'Thirteen circles, and every line between them drawn. Look long enough and all five solids are hiding in it.', 2.4);
  const solidG = [new T.TetrahedronGeometry(0.32), new T.BoxGeometry(0.42, 0.42, 0.42), new T.OctahedronGeometry(0.34), new T.DodecahedronGeometry(0.32), new T.IcosahedronGeometry(0.34)];
  const solidC = ['#ff7a4a', '#9fcf6a', '#cfe8ff', '#c9a8ff', '#6fc6ff'];
  solidG.forEach((g, i) => { const grp = new T.Group(); grp.add(new T.Mesh(g, new T.MeshStandardMaterial({color: solidC[i], transparent: true, opacity: 0.35, emissive: solidC[i], emissiveIntensity: 0.4, roughness: 0.2})));
    grp.add(new T.LineSegments(new T.EdgesGeometry(g), lineGold)); sanct.add(grp); solids.push({g: grp, a: i / 5 * 6.283}); });
  // the alcoves: a sign in each, under its arch
  const SIGNS = [
    ['sriyantra', 'The Sri Yantra', 'Nine triangles locked together: four point up, five point down. At the very centre, one dot. Everything else comes out of it.'],
    ['yinyang', 'The two fishes', 'In the light, a drop of dark. In the dark, a drop of light. Like the two trees in the garden, which were never meant to be apart.'],
    ['hexagram', 'The seal of two triangles', 'One triangle rising, one falling, through each other. As above, so below.'],
    ['om', 'A carved sound', 'A sound, cut into stone. Some say the world was spoken before it was made, and is still being spoken.'],
    ['sephirot', 'A tree of ten lights', 'Ten lights on a tree, twenty-two paths between them. A tree of life, and not the one that grows by the fountain.'],
    ['wheel', 'The wheel of eight spokes', 'A wheel that turns without going anywhere. Round and round, until someone steps off.'],
    ['eye', 'The mended eye', 'An eye torn out and made whole again. The owl in the fountain stares like this.'],
  ];
  const bays = [1, 2, 3, 5, 6, 7, 4];                    // bay 0 is the door; the alchemist has the bay at 4 with the squared circle
  SIGNS.forEach(([k, title, line], i) => {
    const b = (bays[i] + 0.5) / N * Math.PI * 2, r = RAD + 0.9, disc = symbolDisc(k, 1.7);
    disc.position.set(SC[0] + Math.sin(b) * r, 2.3, SC[1] + Math.cos(b) * r); disc.lookAt(SC[0], 2.3, SC[1]);
    const lamp = new T.PointLight('#ffd9a0', 0.55, 4.5, 2); lamp.position.set(SC[0] + Math.sin(b) * (r - 1.2), 3.4, SC[1] + Math.cos(b) * (r - 1.2)); sanct.add(lamp);
    const sill = new T.Mesh(new T.BoxGeometry(2, 0.18, 0.6), pink2M); sill.position.set(SC[0] + Math.sin(b) * (r - 0.2), 1.2, SC[1] + Math.cos(b) * (r - 0.2)); sill.rotation.y = b; sanct.add(sill);
    if (k === 'sephirot') disc.scale.setScalar(1.15);
    add(disc, k, title, line, 3.2);
  });
  // the alchemist's corner, in the bay of the squared circle (bay 4, facing the door)
  const ab = 4.5 / N * Math.PI * 2, ax = SC[0] + Math.sin(ab) * (RAD - 2.6), az = SC[1] + Math.cos(ab) * (RAD - 2.6), side = new T.Vector3(Math.cos(ab), 0, -Math.sin(ab));
  const sq = symbolDisc('squared', 1.7); sq.position.set(SC[0] + Math.sin(ab) * (RAD + 0.9), 3.9, SC[1] + Math.cos(ab) * (RAD + 0.9)); sq.lookAt(SC[0], 3.9, SC[1]);
  add(sq, 'squared', 'The squared circle', 'A man and a woman inside a circle, inside a triangle, inside a square, inside a circle. Two made into one. The Creator made them two.', 3.6);
  const brickM = new T.MeshStandardMaterial({color: '#8a4b3a', roughness: 0.9});
  const ath = new T.Group(); ath.position.set(ax - side.x * 1.6, 0, az - side.z * 1.6);
  ath.add(at(new T.Mesh(new T.CylinderGeometry(0.7, 0.8, 1.9, 14), brickM), 0, 0.95, 0));
  ath.add(at(new T.Mesh(new T.SphereGeometry(0.7, 14, 8, 0, 6.283, 0, Math.PI / 2), brickM), 0, 1.9, 0));
  ath.add(at(new T.Mesh(new T.CylinderGeometry(0.12, 0.14, 0.9, 8), brickM), 0, 2.9, 0));
  const mouth = new T.Mesh(new T.CircleGeometry(0.26, 16), new T.MeshBasicMaterial({color: '#ff9a3a'})); mouth.position.set(0, 0.6, 0.81); ath.add(mouth);
  fire = new T.PointLight('#ff8a3a', 1.2, 5, 2); fire.position.set(0, 0.8, 1.2); ath.add(fire);
  ath.lookAt(SC[0], 0, SC[1]); sanct.add(ath);
  add(ath, 'athanor', 'The athanor', 'A furnace, still warm. Who keeps it burning, here where no one ever comes?', 2);
  const glass = new T.MeshStandardMaterial({color: '#dff4ff', transparent: true, opacity: 0.3, roughness: 0.05, metalness: 0.1});
  const tableG = new T.Group(); tableG.position.set(ax + side.x * 1.4, 0, az + side.z * 1.4);
  tableG.add(at(new T.Mesh(new T.BoxGeometry(1.6, 0.08, 0.8), new T.MeshStandardMaterial({color: '#5a3a2a'})), 0, 0.9, 0));
  for (const [lx, lz] of [[-0.7, -0.32], [0.7, -0.32], [-0.7, 0.32], [0.7, 0.32]]) tableG.add(at(new T.Mesh(new T.BoxGeometry(0.07, 0.9, 0.07), new T.MeshStandardMaterial({color: '#4a2e22'})), lx, 0.45, lz));
  const alem = new T.Mesh(new T.LatheGeometry([[0, 0], [0.22, 0.02], [0.26, 0.15], [0.2, 0.32], [0.07, 0.42], [0.05, 0.62], [0.12, 0.7], [0, 0.72]].map(([a, b]) => new T.Vector2(a, b)), 18), glass); alem.position.set(-0.4, 0.94, 0); tableG.add(alem);
  flask = new T.Mesh(new T.SphereGeometry(0.16, 14, 10), new T.MeshStandardMaterial({color: '#111', emissive: '#111', roughness: 0.2})); flask.position.set(-0.4, 1.08, 0); flask.scale.y = 0.7; tableG.add(flask);
  const tube = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([new T.Vector3(-0.35, 1.66, 0), new T.Vector3(0, 1.62, 0), new T.Vector3(0.4, 1.2, 0)]), 16, 0.025, 6), glass); tableG.add(tube);
  const recv = new T.Mesh(new T.SphereGeometry(0.18, 14, 10), glass); recv.position.set(0.45, 1.12, 0); tableG.add(recv);
  tableG.lookAt(SC[0], 0, SC[1]); sanct.add(tableG);
  add(tableG, 'alembic', 'The alembic', 'Something is distilling in the glass, drop by drop: first black, then white, then red, then gold.', 2);
  ouro = new T.Group(); { const body = new T.Mesh(new T.TorusGeometry(0.55, 0.09, 10, 40, Math.PI * 1.88), new T.MeshStandardMaterial({color: '#3f8a4a', roughness: 0.4, metalness: 0.3, emissive: '#0d2a12'}));
    const head = new T.Mesh(new T.ConeGeometry(0.13, 0.32, 8), body.material); head.position.set(0.55, -0.08, 0); head.rotation.z = Math.PI * 0.92; ouro.add(body, head); }
  ouro.position.set(ath.position.x, 3.8, ath.position.z); sanct.add(ouro);
  add(at(new T.Object3D(), ath.position.x, 0, ath.position.z), 'ouroboros', 'The serpent eating its tail', 'A serpent biting its own tail. The one in the tree by the fountain is only half of this story.', 1.6);
  // the golden spiral, and the sealed book
  const spiral = new T.CatmullRomCurve3(Array.from({length: 60}, (_, k) => { const t = k / 59 * 4.4 * Math.PI, r = 0.03 * Math.exp(0.306 * t); return new T.Vector3(Math.cos(t) * r, Math.sin(t) * r, 0); }));
  const shell = new T.Mesh(new T.TubeGeometry(spiral, 200, 0.03, 6), goldM);
  const sb = 2.5 / N * Math.PI * 2, shellG = new T.Group(); shellG.add(shell); shell.position.y = 1.8;
  const pl = new T.Mesh(new T.CylinderGeometry(0.3, 0.38, 1.3, 12), pinkM); pl.position.y = 0.65; shellG.add(pl);
  shellG.position.set(SC[0] + Math.sin(sb) * (RAD - 3.2), 0, SC[1] + Math.cos(sb) * (RAD - 3.2)); shellG.lookAt(SC[0], 0, SC[1]); sanct.add(shellG);
  add(shellG, 'spiral', 'The golden spiral', 'A curve that grows and keeps its shape: each turn the last one, larger by the golden ratio. The fountain\'s spires turn the same way.', 1.8);
  const lect = new T.Group(); const lsb = 6.5 / N * Math.PI * 2;
  lect.add(at(new T.Mesh(new T.CylinderGeometry(0.08, 0.14, 1.1, 8), new T.MeshStandardMaterial({color: '#4a2e22'})), 0, 0.55, 0));
  const top = new T.Mesh(new T.BoxGeometry(0.7, 0.05, 0.5), new T.MeshStandardMaterial({color: '#4a2e22'})); top.position.y = 1.12; top.rotation.x = -0.35; lect.add(top);
  const book = new T.Mesh(new T.BoxGeometry(0.5, 0.1, 0.36), new T.MeshStandardMaterial({color: '#5a1620', roughness: 0.7})); book.position.set(0, 1.2, 0.02); book.rotation.x = -0.35; lect.add(book);
  sealed = new T.Mesh(new T.CylinderGeometry(0.07, 0.07, 0.03, 16), new T.MeshStandardMaterial({color: '#c0281e', emissive: '#400808'})); sealed.position.set(0, 1.27, 0.04); sealed.rotation.x = -0.35; lect.add(sealed);
  lect.position.set(SC[0] + Math.sin(lsb) * (RAD - 3.4), 0, SC[1] + Math.cos(lsb) * (RAD - 3.4)); lect.lookAt(SC[0], 0, SC[1]); sanct.add(lect);
  add(lect, 'book', 'A sealed book', 'Closed, and sealed in red wax with a sign you do not know. The Creator\'s own hand. Not for Adam and Eve. Not yet.', 1.6);
  const metalsDisc = symbolDisc('metals', 1.5); metalsDisc.rotation.x = -Math.PI / 2; metalsDisc.position.set(ax, 0.02, az); sanct.add(metalsDisc);
  add(metalsDisc, 'metals', 'The seven metals', 'Seven metals for the seven wanderers of the sky. Lead at the bottom, gold at the top, and the work is to climb from one to the other.', 1.4);
  // the inscription round the floor, and dust turning in the light
  add(at(new T.Object3D(), SC[0], 0, SC[1] + RAD - 1.2), 'vitriol', 'Letters round the floor', 'VISITA INTERIORA TERRAE RECTIFICANDO INVENIES OCCULTUM LAPIDEM. Visit the inside of the earth; by setting it right you will find the hidden stone. You came in through a mountain.', 1.5);
  const M = 300, mp = new Float32Array(M * 3); for (let i = 0; i < M; i++) { const a = rnd() * 6.283, r = Math.sqrt(rnd()) * 2; mp[i * 3] = SC[0] + Math.cos(a) * r; mp[i * 3 + 1] = rnd() * 9; mp[i * 3 + 2] = SC[1] + Math.sin(a) * r; }
  const mg = new T.BufferGeometry(); mg.setAttribute('position', new T.BufferAttribute(mp, 3));
  motes = new T.Points(mg, new T.PointsMaterial({color: '#fff2c8', size: 0.05, transparent: true, opacity: 0.8, depthWrite: false, blending: T.AdditiveBlending})); sanct.add(motes);
  // the way out: the door arch inside, bay 0
  const da = 0.5 / N * Math.PI * 2; doorInside = new T.Object3D(); doorInside.position.set(SC[0] + Math.sin(da) * (RAD - 0.6), 0, SC[1] + Math.cos(da) * (RAD - 0.6)); sanct.add(doorInside);
  const glowDoor = new T.Mesh(new T.PlaneGeometry(2.6, 4), new T.MeshBasicMaterial({color: '#fff3d0', transparent: true, opacity: 0.55, blending: T.AdditiveBlending, depthWrite: false}));
  glowDoor.position.set(SC[0] + Math.sin(da) * (RAD + 0.9), 2, SC[1] + Math.cos(da) * (RAD + 0.9)); glowDoor.lookAt(SC[0], 2, SC[1]); sanct.add(glowDoor);
  SA.exitEntry = {g: doorInside, name: 'The way back to the hollow  ·  E', r: 1.8, use: leave};
}

/* ---- the door in the hollow ---- */
let door = null;
const DX = HX - 0.4, DZ = HZ - HR + 1.6;                 // just inside the foot of the back wall
const veilMat = new T.ShaderMaterial({transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: {t: {value: 0}, a: {value: 1}},
  vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: 'uniform float t,a;varying vec2 v;void main(){vec2 p=v-vec2(.5,.35);float r=length(p),an=atan(p.y,p.x);float s=sin(an*7.+r*18.-t*1.6)*.5+.5;float w=sin(v.y*40.+t*2.+sin(v.x*12.+t)*2.)*.5+.5;' +
    'vec3 c=mix(vec3(.55,.42,1.),vec3(1.,.75,.9),s)*(.55+.45*w);float edge=smoothstep(.0,.08,v.x)*smoothstep(1.,.92,v.x)*smoothstep(0.,.05,v.y);gl_FragColor=vec4(c,(.55+.3*s)*a*edge);}'});
function buildDoor() {
  const g = new T.Group(), y = Math.min(height(DX, DZ), height(DX, DZ + 1.5)) - 0.05;
  g.position.set(DX, y, DZ); g.lookAt(HX, y, HZ);
  const archG = pointedArch(3.2, 2.2, 0.42, 0.7); const arch = new T.Mesh(archG, pinkM); arch.position.y = 2.6; g.add(arch);
  for (const sx of [-1.39, 1.39]) { const c = new T.Mesh(column, pinkM); c.scale.set(0.8, 0.64, 0.8); c.position.set(sx, 0, 0); g.add(c); }
  const veilShape = new T.Shape(); { const h = 1.18, r = (h * h + 2.0 * 2.0) / (2 * h), c1 = -h + r, c2 = h - r; veilShape.moveTo(-h, 0); veilShape.lineTo(-h, 2.6);
    veilShape.absarc(c1, 2.6, r, Math.PI, Math.acos(-c1 / r), true); veilShape.absarc(c2, 2.6, r, Math.PI - Math.acos(-c1 / r), 0, true); veilShape.lineTo(h, 0); veilShape.lineTo(-h, 0); }
  const vg = new T.ShapeGeometry(veilShape, 16); { const p = vg.attributes.position, uv = vg.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + 1.2) / 2.4, p.getY(i) / 4.7); }
  const veil = new T.Mesh(vg, veilMat); veil.position.z = 0.05; g.add(veil);
  const back = new T.Mesh(new T.PlaneGeometry(2.4, 4.6), new T.MeshBasicMaterial({color: '#05040a'})); back.position.set(0, 2.3, -0.3); g.add(back);
  const sockets = [], sm = TONESOCK.map(c => new T.MeshStandardMaterial({color: '#2a2630', emissive: c, emissiveIntensity: 0, roughness: 0.2, flatShading: true}));
  for (let i = 0; i < 7; i++) { const a = Math.PI * (0.12 + i / 6 * 0.76), m = new T.Mesh(new T.OctahedronGeometry(0.16), sm[i]); m.scale.y = 1.6;
    m.position.set(Math.cos(a) * 1.95, 2.6 + Math.sin(a) * 2.35, 0.35); g.add(m); sockets.push(m); }
  const lamp = new T.PointLight('#c8a8ff', 0.6, 7, 2); lamp.position.set(0, 2.2, 1.2); g.add(lamp);
  edenScene.add(g);
  door = {g, veil, sockets, lamp, entry: {g, name: '', r: 2.8, use: doorUse}, opening: open ? 1 : 0};
  named.push(door.entry);
}
const TONESOCK = ['#b48cff', '#7fe8ff', '#ff9ad5', '#d9f6ff', '#b48cff', '#7fe8ff', '#ff9ad5'];
function doorUse() {
  audio();
  if (U && U.riding) { say('A door of light', 'Climb down first: the arch is too low for a rider.', 3000); return; }
  if (open) { enter(); return; }
  const n = window.MOUNTAINS ? MOUNTAINS.found() : 0;
  if (n < 7) { say('A door of light', 'A pointed arch of pink stone, carved like the fountain, set into the rock where no one comes. A veil of light fills it, and seven empty hollows ring the arch, each the size of a crystal. ' + n + ' of 7.', 6500); return; }
  open = true; try { localStorage.setItem(KEY_OPEN, '1'); } catch (e) {}
  door.sockets.forEach((s, i) => setTimeout(() => { s.material.emissiveIntensity = 1.4; s.material.color.set(TONESOCK[i]); bell(i); }, 350 * i));
  setTimeout(() => say('A door of light', 'You set the seven crystals in the arch. They sing, one after another, and the veil thins to nothing.', 5000), 2600);
}
function enter() {
  if (!SA.built) { build(); SA.built = true; }
  $('#fade').style.opacity = 1;
  setTimeout(() => {
    SA.back = {x: me.x, z: me.z, yaw: me.yaw};
    SA.in = true; scene = sanct;
    named.push(...items, SA.exitEntry);
    me.x = SC[0] + Math.sin(0.5 / 8 * Math.PI * 2) * (RAD - 2); me.z = SC[1] + Math.cos(0.5 / 8 * Math.PI * 2) * (RAD - 2); me.yaw = Q.has('syaw') ? +Q.get('syaw') * Math.PI / 180 : 0.39; me.pitch = 0.1;   // ?syaw: test, look elsewhere
    $('#title').textContent = 'The hidden sanctuary'; $('#fade').style.opacity = 0;
    if (!SA.toldIn) { SA.toldIn = true; say('The hidden sanctuary', 'A round room under a dome of stars, older than the garden. Everything here was kept from Adam and Eve.', 6000); }
    choir(true);
  }, 650);
}
function leave() {
  $('#fade').style.opacity = 1;
  setTimeout(() => {
    SA.in = false; scene = edenScene;
    for (const e of [...items, SA.exitEntry]) { const i = named.indexOf(e); if (i >= 0) named.splice(i, 1); }
    me.x = DX + (HX - DX) * 0.35; me.z = DZ + (HZ - DZ) * 0.35; me.yaw = Math.atan2(DX - HX, DZ - HZ) + Math.PI;
    $('#title').textContent = 'Eden'; $('#fade').style.opacity = 0; choir(false);
  }, 650);
}
let choirBus = null;
function choir(on) {                                     // a slow wordless chord, as if sung far off
  if (typeof AC === 'undefined' || !AC) return;
  if (!choirBus) { choirBus = AC.createGain(); choirBus.gain.value = 0; choirBus.connect(out(1));
    [196, 246.9, 293.7, 392, 493.9].forEach((f, i) => { const o = AC.createOscillator(), g = AC.createGain(), lfo = AC.createOscillator(), lg = AC.createGain(); o.type = i % 2 ? 'triangle' : 'sine'; o.frequency.value = f;
      lfo.frequency.value = 4.5 + i * 0.3; lg.gain.value = f * 0.006; lfo.connect(lg); lg.connect(o.frequency); g.gain.value = 0.12 / (1 + i * 0.4); o.connect(g); g.connect(choirBus); o.start(); lfo.start(); }); }
  choirBus.gain.setTargetAtTime(on && !(!(window.SOUNDSCAPE && SOUNDSCAPE.musical)) ? 0.12 : 0, AC.currentTime, on ? 1.2 : 0.3);
}

let ready = false;
SA.tick = (dt, t) => {
  if (!ready) { if (!window.KIND || !window.MOUNTAINS) return; ready = true; buildDoor(); if (Q.has('sanctum')) { if (!SA.built) { build(); SA.built = true; } enter(); } }
  if (SA.in) {
    const dx = me.x - SC[0], dz = me.z - SC[1], r = Math.hypot(dx, dz);
    if (r > RAD - 1.1) { me.x = SC[0] + dx / r * (RAD - 1.1); me.z = SC[1] + dz / r * (RAD - 1.1); }
    camera.position.set(me.x, 1.65, me.z);
    metatron.rotation.y = t * 0.25; metatron.rotation.x = Math.sin(t * 0.13) * 0.3;
    solids.forEach((s, i) => { const a = s.a + t * 0.18; s.g.position.set(SC[0] + Math.cos(a) * 2.1, 2.9 + Math.sin(t * 0.7 + i) * 0.35, SC[1] + Math.sin(a) * 2.1); s.g.rotation.set(t * 0.4 + i, t * 0.6, 0); });
    shaft.material.opacity = 0.08 + 0.025 * Math.sin(t * 0.8);
    const mp = motes.geometry.attributes.position; for (let i = 0; i < mp.count; i++) { let y = mp.getY(i) - dt * 0.12; if (y < 0) y = 9; mp.setY(i, y); } mp.needsUpdate = true;
    fire.intensity = 1 + Math.sin(t * 13) * 0.15 + Math.sin(t * 7.3) * 0.15;
    const stage = Math.floor(t / 6) % 4, col = ['#111111', '#e8e8f0', '#b8221e', '#e9c46a'][stage]; flask.material.color.set(col); flask.material.emissive.set(col).multiplyScalar(0.35);
    ouro.rotation.z = -t * 0.5; ouro.rotation.y = t * 0.2;
    return;
  }
  if (!door || HELL.in) return;
  veilMat.uniforms.t.value = t;
  const n = window.MOUNTAINS ? MOUNTAINS.found() : 0;
  if (open) { door.opening = Math.min(1, door.opening + dt * 0.5); door.sockets.forEach((s, i) => { s.material.emissiveIntensity = 1.2 + 0.3 * Math.sin(t * 2 + i); s.material.color.set(TONESOCK[i]); }); }
  else door.sockets.forEach((s, i) => { s.material.emissiveIntensity = i < n ? 0.35 + 0.15 * Math.sin(t * 3 + i) : 0; });   // the crystals you carry make their sockets glimmer
  veilMat.uniforms.a.value = 1 - door.opening * 0.75;
  door.entry.name = open ? 'The hidden sanctuary  ·  E to enter' : 'A door of light in the rock  ·  E to look';
};
})();
