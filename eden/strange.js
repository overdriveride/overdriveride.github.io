/* ---------- stranger things (the dark plan, the last parts that need no new models).
   The watch: besides the seven owls, four bats and four toads are hidden about the garden. Find them all (E) and the mountains open their eyes.
   The path: in the fever a path of pale stones lies before you, and it is never the same path when you look again.
   The echoes: over heaven hang the shapes of hell, upside down and harmless: the tree-man, the Prince's chair, the burning city.
   Tests: ?tod=0.83, ?sin=6. ---------- */
(() => {
const SG = window.STRANGE = {};
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), R = (a, b) => a + Math.random() * (b - a), TAU = Math.PI * 2;
const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); return o; };
const tube = (pts, r, m, n = 24, k = 7) => new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => V(...p))), n, r, k), m);
const sheen = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.3, 'rgba(255,255,255,.7)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new T.CanvasTexture(c); })();

/* ---------- the watch ---------- */
const KEY = 'eden.watch', found = new Set((() => { try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { return []; } })()), WATCH = [];
let hillEyes = null;
const owls = () => { try { return JSON.parse(localStorage.getItem('eden.owls') || '[]').length; } catch (e) { return 0; } };
function chirp(bat) { if (bat || !audio()) return; const t = AC.currentTime, d = out(0.3); if (bat) for (let i = 0; i < 4; i++) voice(t + i * 0.09, 0.05, [5200, [3600, 1]], [30, 200], 0.25, d); else for (let i = 0; i < 2; i++) voice(t + i * 0.42, 0.3, [120, [165, 0.4], [105, 1]], [38, 30], 0.7, d); }
function eyes(o, x, y, z, s, color) { return [-1, 1].map(k => { const e = new T.Sprite(new T.SpriteMaterial({map: sheen, color, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending, fog: false})); e.scale.setScalar(s); e.position.set(k * x, y, z); o.add(e); return e; }); }
function makeBat(x, z, yaw) {                                // a dead branch bent over the grass, and something hanging from it that is not a leaf
  const g = new T.Group(), bark = new T.MeshStandardMaterial({color: '#4a3b2c', roughness: 1}), skin = new T.MeshStandardMaterial({color: '#2b2022', roughness: 0.85, side: T.DoubleSide});
  g.add(tube([[-0.55, -0.1, 0], [-0.5, 0.6, 0.03], [-0.3, 1.2, 0], [0.05, 1.42, 0.02], [0.45, 1.36, 0]], 0.035, bark), tube([[-0.42, 0.95, 0], [-0.7, 1.25, 0.1], [-0.78, 1.5, 0.12]], 0.018, bark, 10, 5), tube([[0.1, 1.42, 0], [0.3, 1.62, -0.1], [0.36, 1.8, -0.1]], 0.014, bark, 10, 5));
  const b = new T.Group(); b.position.set(0.18, 1.38, 0); const body = new T.SphereGeometry(0.07, 12, 9); body.scale(1, 1.7, 0.9); b.add(mesh(body, skin, 0, -0.2, 0), mesh(new T.SphereGeometry(0.05, 12, 9), skin, 0, -0.35, 0.02));
  const wing = new T.SphereGeometry(0.1, 12, 10, 0, Math.PI * 0.9); wing.scale(0.95, 1.9, 0.85); const wings = [-1, 1].map(s => { const w = mesh(wing, skin, s * 0.012, -0.2, 0); w.rotation.y = s > 0 ? 0.35 : Math.PI - 0.2; b.add(w); return w; });
  for (const s of [-1, 1]) { const e = mesh(new T.ConeGeometry(0.022, 0.075, 5), skin, s * 0.032, -0.415, 0.02); e.rotation.z = Math.PI + s * 0.25; b.add(e); b.add(mesh(new T.CylinderGeometry(0.007, 0.007, 0.1, 4), skin, s * 0.025, -0.045, 0)); }
  g.add(b); g.position.set(x, height(x, z), z); g.rotation.y = yaw; g.traverse(o => { if (o.isMesh) o.castShadow = true; }); edenScene.add(g); return {g, body: b, wings, bat: true, eyes: eyes(b, 0.02, -0.355, 0.075, 0.055, '#ff5a3a')};
}
function makeToad(x, z, yaw) {
  const g = new T.Group(), src = ((window.KIND || {}).frog || [])[0], warty = new T.MeshStandardMaterial({color: '#6b6236', roughness: 0.75}); let b = new T.Group();
  const lump = (r, sx, sy, sz, px, py, pz) => { const q = new T.SphereGeometry(r, 14, 10); q.scale(sx, sy, sz); b.add(mesh(q, warty, px, py, pz)); };
  lump(0.16, 1, 0.68, 1.1, 0, 0.11, 0); lump(0.115, 1.12, 0.62, 0.85, 0, 0.16, 0.13); for (const s of [-1, 1]) { lump(0.035, 1, 1, 1, s * 0.07, 0.225, 0.13); lump(0.075, 0.7, 0.8, 1.35, s * 0.14, 0.06, -0.07); lump(0.03, 0.8, 1.9, 0.9, s * 0.115, 0.05, 0.12); lump(0.04, 1.3, 0.3, 1.5, s * 0.135, 0.012, 0.16); lump(0.045, 1.2, 0.3, 1.8, s * 0.19, 0.012, 0.0); }
  for (let i = 0; i < 26; i++) { const a = R(0, TAU), k = R(0.1, 0.95), q = 0.155 * k; lump(R(0.007, 0.015), 1, 0.8, 1, Math.cos(a) * q, 0.105 + 0.109 * Math.sqrt(1 - k * k), Math.sin(a) * q * 1.1); }
  g.add(b); g.position.set(x, height(x, z), z); g.rotation.y = yaw; g.scale.setScalar(1.25); g.traverse(o => { if (o.isMesh) o.castShadow = true; }); edenScene.add(g); return {g, body: b, eyes: eyes(b, 0.075, 0.232, 0.165, 0.07, '#c8ff4a')};
}
function find(w) {
  chirp(w.bat); w.start = 1; const kind = w.bat ? 'bat' : 'toad';
  if (found.has(w.id)) { say(w.bat ? 'A bat you found' : 'A toad you found', w.bat ? 'It opens one eye, upside down, and closes it again.' : 'Its throat swells and sinks. It has nothing to add.', 3000); return; }
  found.add(w.id); w.n.name = w.bat ? 'A bat you found' : 'A toad you found'; try { localStorage.setItem(KEY, JSON.stringify([...found])); } catch (e) {}
  const k = found.size;
  if (k < WATCH.length) say(w.bat ? 'A hidden bat' : 'A hidden toad', (w.bat ? 'It hears everything you do, and hangs it upside down.' : 'It sat so still that you took it for a stone. It took you for something too.') + ` (${k}/${WATCH.length})`, 5000);
  else say('The watch', 'The last of them. Far off, one after another, the mountains open their eyes.' + (owls() >= 7 ? '<br><small>Every watcher in Eden has been found.</small>' : ''), 9000);
}
function setupWatch() {
  const spots = [[true, -17.5, 6.5], [true, 24.5, 5.5], [true, -31, -30], [true, 15, 37], [false, -11, -11.5], [false, 18.5, -29], [false, -46, 5], [false, 9.5, 24]];
  spots.forEach(([bat, x, z], id) => { for (let i = 0; i < 60; i++) { const a = i * 2.4, q = i * 0.16, X = x + Math.cos(a) * q, Z = z + Math.sin(a) * q; if (onLand(X, Z, 1.05) && !inGarden(X, Z, 1) && !(window.FOUNTAINS && FOUNTAINS.inRiver && FOUNTAINS.inRiver(X, Z)) && !TREE_SPOTS.some(p => Math.hypot(p[0] - X, p[1] - Z) < 1.6)) { x = X; z = Z; break; } }
    const w = (bat ? makeBat : makeToad)(x, z, R(0, TAU)); w.id = id; w.ph = R(0, 9); w.start = 0; w.n = {g: w.g, name: found.has(id) ? (bat ? 'A bat you found' : 'A toad you found') : bat ? 'A hidden bat' : 'A hidden toad', r: 1.7, use: () => find(w)}; named.push(w.n); WATCH.push(w); });
  // the eyes of the mountains: pairs of lights on the far rock, shut until the watch is complete
  const P = [], H = []; for (let i = 0; i < 900 && P.length < 90 * 6; i++) { const a = R(0, TAU), r = R(55, 105), x = Math.cos(a) * r, z = -30 + Math.sin(a) * r, y = height(x, z); if (y < 4) continue; const d = Math.atan2(-x, -20 - z), h = R(0, 1), l = R(0.8, 1.6); for (const s of [-1, 1]) { P.push(x + Math.cos(d) * s * l * 0.5 + Math.sin(d) * 1.2, y + 1.3, z - Math.sin(d) * s * l * 0.5 + Math.cos(d) * 1.2); H.push(h); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('h', new T.Float32BufferAttribute(H, 1));
  hillEyes = new T.Points(g, new T.ShaderMaterial({transparent: true, depthWrite: false, fog: false, blending: T.AdditiveBlending, uniforms: {t: {value: 0}, k: {value: 0}},
    vertexShader: 'attribute float h;uniform float t,k;varying float b;varying float q;void main(){q=h;b=smoothstep(h,h+.08,k)*(fract(t*.11+h*7.)>.03?1.:0.);vec4 m=modelViewMatrix*vec4(position,1.);gl_PointSize=clamp(620./-m.z,3.,26.);gl_Position=projectionMatrix*m;}',
    fragmentShader: 'varying float b;varying float q;void main(){vec2 p=gl_PointCoord*2.-1.;float d=length(p*vec2(1.,1.7));float s=smoothstep(1.,.1,d)*(1.-smoothstep(.16,.06,abs(p.x))*smoothstep(.75,.3,abs(p.y)*1.7));gl_FragColor=vec4(mix(vec3(1.,.72,.2),vec3(.7,1.,.4),step(.6,q))*s*b,1.);}'})); hillEyes.frustumCulled = false; hillEyes.visible = false; edenScene.add(hillEyes);
}
let opened = 0;
function watchTick(dt, t, dark) {
  for (const w of WATCH) { const d = Math.hypot(me.x - w.g.position.x, me.z - w.g.position.z); if (d > 45) continue; w.ph += dt; w.start = Math.max(0, w.start - dt * 0.5);
    const blink = Math.sin(t * 0.41 + w.id * 2.3) > 0.97 ? 0 : 1; for (const e of w.eyes) e.material.opacity = Math.min(1, dark * 0.95 + w.start) * blink;
    if (w.bat) { w.body.rotation.z = Math.sin(w.ph * 0.9) * 0.05 + Math.sin(w.ph * 30) * 0.12 * w.start; w.wings.forEach((q, i) => { const o = 1 + w.start * (0.7 + 0.4 * Math.sin(w.ph * 26)); q.scale.set(o, 1, 1); }); }
    else { const s = 1 + Math.sin(w.ph * 2.1) * 0.018 + w.start * 0.12 * Math.abs(Math.sin(w.ph * 5)); w.body.scale.set(s, 1 + (s - 1) * 1.3, s); if (d < 7) { const y = Math.atan2(me.x - w.g.position.x, me.z - w.g.position.z), a = Math.atan2(Math.sin(y - w.g.rotation.y), Math.cos(y - w.g.rotation.y)); if (Math.abs(a) > 0.5) w.g.rotation.y += a * Math.min(1, dt * 0.7); } } }
  opened += ((found.size >= WATCH.length ? 1.1 : 0) - opened) * Math.min(1, dt * 0.35); hillEyes.visible = opened > 0.01 && dark > 0.2; if (hillEyes.visible) { hillEyes.material.uniforms.t.value = t; hillEyes.material.uniforms.k.value = opened * smooth(0.2, 0.7, dark); }
}

/* ---------- the path that is never the same twice ---------- */
const PT = {n: 34, st: [], unseen: 0, shown: 0, laid: false, told: 0}; let stones = null;
const M = new T.Matrix4(), Q1 = new T.Quaternion(), S1 = V(), P1 = V(), F1 = V();
function setupPath() {
  const g = new T.CylinderGeometry(0.42, 0.47, 0.12, 9); stones = new T.InstancedMesh(g, new T.MeshStandardMaterial({color: '#cfc6e0', roughness: 0.6, emissive: '#8a5cff', emissiveIntensity: 0.25}), PT.n); stones.frustumCulled = false; stones.visible = false; stones.receiveShadow = true; edenScene.add(stones);
  for (let i = 0; i < PT.n; i++) PT.st.push({x: 0, z: 0, nx: 0, nz: 0, k: 0, s: R(0.75, 1.15), r: R(0, TAU)});
}
function lay() {                                            // a new way, from before your feet to somewhere else
  let best = null; for (let i = 0; i < 24; i++) { let a = me.yaw + R(-0.9, 0.9), x = me.x - Math.sin(a) * 2.5, z = me.z - Math.cos(a) * 2.5, bend = R(-0.09, 0.09); const L = [];
    for (let k = 0; k < PT.n; k++) { if (onLand(x, z, 1.08) && !(window.FOUNTAINS && FOUNTAINS.inRiver && FOUNTAINS.inRiver(x, z)) && height(x, z) < 4) L.push([x, z]); else break; a += bend + Math.sin(k * 0.45 + i) * 0.09; x -= Math.sin(a) * 1.15; z -= Math.cos(a) * 1.15; } if (!best || L.length > best.length) best = L; if (L.length === PT.n) break; }
  PT.st.forEach((s, i) => { const p = best[i]; if (p) [s.nx, s.nz] = p; s.on = !!p; }); PT.end = best[best.length - 1]; PT.count = best.length; PT.laid = true;
}
function pathTick(dt, t, psy) {
  PT.shown += (smooth(0.12, 0.4, psy) - PT.shown) * Math.min(1, dt * 0.6); stones.visible = PT.shown > 0.01; if (!stones.visible) { PT.laid = false; return; }
  camera.getWorldDirection(F1); const sees = (x, z) => { const dx = x - camera.position.x, dz = z - camera.position.z, d = Math.hypot(dx, dz) || 1, f = Math.hypot(F1.x, F1.z) || 1; return d < 1.5 || (dx * F1.x + dz * F1.z) / (d * f) > 0.42; };
  const seen = PT.st.filter(s => s.k > 0.1 && sees(s.x, s.z)).length; PT.unseen = seen > PT.n * 0.3 ? 0 : PT.unseen + dt;   // most of it out of sight is enough: the few you can see fade
  if (!PT.laid || PT.unseen > 0.7) { if (PT.laid && PT.told++ === 1) say('The path', 'You looked away for a moment. It went somewhere else before.', 4000); PT.unseen = 0; lay(); }
  if (PT.end && PT.count > 12 && Math.hypot(me.x - PT.end[0], me.z - PT.end[1]) < 1.6) { say('The path', 'It ends in the grass. When you turn round, there was never a path behind you.', 5000); PT.end = null; PT.st.forEach(s => { s.on = false; }); }
  PT.st.forEach((s, i) => { const moved = s.x !== s.nx || s.z !== s.nz, hid = !sees(s.x, s.z) && !sees(s.nx, s.nz); if (moved && (s.k < 0.02 || hid)) { s.x = s.nx; s.z = s.nz; s.k = 0; }
    const want = s.on && !moved ? PT.shown : 0; s.k += (want - s.k) * Math.min(1, dt * (hid ? 9 : 1.6)); stones.setMatrixAt(i, M.compose(P1.set(s.x, height(s.x, s.z) - 0.02 + Math.sin(t * 0.8 + i * 0.5) * 0.012, s.z), Q1.setFromAxisAngle(S1.set(0, 1, 0), s.r), S1.set(1, 1, 1).multiplyScalar(Math.max(0.001, s.s * s.k)))); });
  stones.instanceMatrix.needsUpdate = true; stones.material.emissiveIntensity = 0.18 + 0.12 * Math.sin(t * 1.1);
}

/* ---------- the shapes of hell, upside down over heaven ---------- */
const ECHO = [];
function setupEchoes() {
  const shell = new T.MeshStandardMaterial({color: '#efe6da', roughness: 0.55, emissive: '#fff0d8', emissiveIntensity: 0.16}), rose = new T.MeshStandardMaterial({color: '#e6b3bd', roughness: 0.6, emissive: '#ffd0d8', emissiveIntensity: 0.12}), gold = new T.MeshBasicMaterial({color: '#ffe9a8'}), leaf = new T.MeshStandardMaterial({color: '#9fc08a', roughness: 0.8, emissive: '#dfffc8', emissiveIntensity: 0.1});
  // the tree-man: a broken egg on two tree trunks that stand in boats. Here it hangs by its boats from a cloud, and it is in flower
  { const g = new T.Group(), egg = new T.SphereGeometry(2.6, 28, 20, 0.55, TAU - 1.1); egg.scale(1.35, 1, 1); g.add(mesh(egg, new T.MeshStandardMaterial({color: '#f3ebde', roughness: 0.5, side: T.DoubleSide, emissive: '#fff0d8', emissiveIntensity: 0.16}), 0, 6.2, 0), mesh(new T.SphereGeometry(0.9, 16, 12), gold, 0.6, 6, 0));
    for (const s of [-1, 1]) { g.add(tube([[s * 1.5, 4.4, 0], [s * 2.0, 2.8, 0.3], [s * 1.5, 1.2, -0.2], [s * 1.9, 0, 0]], 0.42, shell, 26, 9)); for (let i = 0; i < 5; i++) { const y = 1 + i * 0.75, a = R(0, TAU), e = [s * 1.7 + Math.cos(a) * 1.3, y + 0.7, Math.sin(a) * 1.3]; g.add(tube([[s * 1.75, y, 0], [s * 1.7 + Math.cos(a) * 0.7, y + 0.2, Math.sin(a) * 0.7], e], 0.07, shell, 8, 5)); for (let k = 0; k < 4; k++) g.add(mesh(new T.IcosahedronGeometry(R(0.16, 0.34), 0), k ? leaf : rose, e[0] + R(-0.3, 0.3), e[1] + R(-0.3, 0.3), e[2] + R(-0.3, 0.3))); }
      const boat = new T.SphereGeometry(1.1, 16, 8, 0, TAU, Math.PI / 2, Math.PI / 2); boat.scale(0.7, 0.55, 1.6); g.add(mesh(boat, new T.MeshStandardMaterial({color: '#c9b79c', roughness: 0.7, side: T.DoubleSide}), s * 1.9, 0.1, 0)); }
    const disc = new T.CylinderGeometry(1.9, 1.9, 0.14, 28); g.add(mesh(disc, rose, -4.2, 8.1, 0)); const head = new T.SphereGeometry(0.85, 18, 14); head.scale(1, 1.15, 1); g.add(mesh(head, shell, -4.2, 7.1, 0)); g.add(tube([[-4.2, 8.2, 0], [-4.3, 9, 0], [-3.7, 9.6, 0], [-4.6, 10.1, 0]], 0.24, rose, 20, 8));
    echo(g, -36, 27, -6, 1.25, 'The tree that hangs', 'High above, a white egg on two flowering trunks hangs by its boats from nothing. Somewhere else it stands the right way up, and it is hollow, and there is a tavern in it.', [-34, 0]); }
  // the Prince's chair, legs to the sky, and out of the pot he wore as a crown it rains light
  { const g = new T.Group(), leg = s => { for (const z of [-1, 1]) g.add(tube([[s * 1.1, 2.6, z * 0.8], [s * 1.2, 1.3, z * 0.95], [s * 1.3, 0, z * 1.1]], 0.12, shell, 10, 7)); }; leg(-1); leg(1);
    const seat = new T.TorusGeometry(1.15, 0.24, 10, 30); seat.rotateX(Math.PI / 2); g.add(mesh(seat, rose, 0, 2.7, 0)); for (const s of [-1, 1]) g.add(tube([[s * 1.1, 2.7, -0.9], [s * 1.2, 4.4, -1.1], [s * 0.9, 5.9, -1.2]], 0.13, shell, 12, 7)); g.add(tube([[-0.95, 5.8, -1.2], [0, 6.4, -1.25], [0.95, 5.8, -1.2]], 0.14, shell, 14, 7), mesh(new T.BoxGeometry(1.9, 2.2, 0.1), rose, 0, 4.5, -1.15));
    const pot = new T.LatheGeometry([[0, 0], [0.7, 0.1], [0.95, 0.6], [0.8, 1.1], [0.95, 1.25]].map(p => new T.Vector2(...p)), 24); g.add(mesh(pot, new T.MeshStandardMaterial({color: '#d8c6a0', metalness: 0.3, roughness: 0.4, side: T.DoubleSide}), 0, 7.1, -0.4), mesh(new T.SphereGeometry(0.6, 16, 12), gold, 0, 8.1, -0.4));
    echo(g, 11, 22, 27, 1.15, 'The chair that hangs', 'A tall chair with its legs in the air, and nobody in it. Light drips from the pot. In another place someone sits there, and eats.', [11, 27], 8.3); }
  // the burning city, hung from the top of the sky with all its windows lit and nothing on fire
  { let seed = 5; const q = () => (seed = seed * 16807 % 2147483647) / 2147483647, N = window.MOBILE ? 34 : 60, win = [], c = new T.Color(), mat = new T.MeshBasicMaterial({color: '#ffffff', fog: false, transparent: true, opacity: 0.9});
    const box = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), mat, N), roof = new T.InstancedMesh(new T.ConeGeometry(0.72, 1, 4, 1).rotateY(Math.PI / 4), mat, N);
    for (let i = 0; i < N; i++) { const u = i / N - 0.5, x = u * 250 + (q() - 0.5) * 3, d = q() * 30, w = 4.5 + q() * 5, tower = q() < 0.3, h = (tower ? 26 + q() * 26 : 9 + q() * 13) * (1.15 - Math.abs(u) * 1.5), rh = tower ? w * (1.8 + q() * 2) : w * 0.7;
      c.set('#e9c4c4').lerp(new T.Color('#b9c6e2'), q() * 0.8).multiplyScalar(0.82 + q() * 0.18); box.setMatrixAt(i, M.compose(P1.set(x, -h / 2, d), Q1.identity(), S1.set(w, h, w))); box.setColorAt(i, c); roof.setMatrixAt(i, M.compose(P1.set(x, -h - rh / 2, d), Q1.setFromAxisAngle(V(1, 0, 0), Math.PI), S1.set(w, rh, w))); roof.setColorAt(i, c.multiplyScalar(0.86));
      for (let k = 0; k * 4 < h - 4; k++) for (const s of [-0.24, 0.24]) if (q() < 0.6) win.push(x + s * w, -3 - k * 4, d + w / 2 + 0.4); }
    const g = new T.Group(), wg = new T.BufferGeometry(), slab = new T.Mesh(new T.SphereGeometry(1, 40, 10, 0, TAU, 0, Math.PI / 2), new T.MeshBasicMaterial({color: '#e4cfd2', fog: false, side: T.DoubleSide, transparent: true, opacity: 0.9})); slab.scale.set(134, 17, 32); slab.position.z = 14; wg.setAttribute('position', new T.Float32BufferAttribute(win, 3));
    const lit = new T.PointsMaterial({map: sheen, color: '#ffc860', size: 3.4, transparent: true, depthWrite: false, fog: false}); g.add(slab, box, roof, new T.Points(wg, lit)); for (const o of [slab, box, roof]) o.frustumCulled = false; g.position.set(-50, 176, -330); g.rotation.x = -0.12; edenScene.add(g); ECHO.push({g, y: 176, city: true, mats: [mat, slab.material], lit}); }
}
function echo(g, x, y, z, s, name, line, at, drip) {
  g.scale.setScalar(s); g.rotation.set(Math.PI, 0, 0); const o = new T.Group(); o.add(g); const top = height(x, z) + y; o.position.set(x, top, z); g.traverse(q => { if (q.isMesh) q.castShadow = false; });
  const puff = new T.MeshStandardMaterial({color: '#ffffff', roughness: 1, transparent: true, opacity: 0.9, emissive: '#ffffff', emissiveIntensity: 0.12}); for (let i = 0; i < 9; i++) o.add(mesh(new T.SphereGeometry(R(0.7, 1.4), 12, 9), puff, R(-2.4, 2.4), R(-0.1, 0.8), R(-1.4, 1.4)));   // the cloud it hangs from
  edenScene.add(o); const e = {g: o, y: top, ph: R(0, 9)}; ECHO.push(e);
  const mk = new T.Object3D(); mk.position.set(at[0], height(...at), at[1]); edenScene.add(mk); named.push({g: mk, name, r: 3, use: () => say(name, line, 7000)});
  if (drip) { const n = 46, p = new Float32Array(n * 3), k = Array.from({length: n}, () => Math.random()), b = new T.BufferGeometry(); b.setAttribute('position', new T.BufferAttribute(p, 3)); const d = new T.Points(b, new T.PointsMaterial({map: sheen, color: '#ffe9a8', size: 0.3, transparent: true, depthWrite: false, blending: T.AdditiveBlending})); d.frustumCulled = false; edenScene.add(d); e.drip = {d, p, k, x, z: z + 0.4 * s, y0: top - drip * s, y1: height(x, z), jx: k.map(() => R(-0.45, 0.45)), jz: k.map(() => R(-0.45, 0.45))}; }
}
function echoTick(dt, t, dark) {
  for (const e of ECHO) { if (e.city) { for (const m of e.mats) m.color.setScalar(1 - dark * 0.72); e.lit.opacity = 0.25 + dark * 0.75; e.g.position.y = e.y + Math.sin(t * 0.05) * 2; continue; } e.g.rotation.y = Math.sin(t * 0.07 + e.ph) * 0.5; e.g.position.y = e.y + Math.sin(t * 0.3 + e.ph) * 0.35;
    const q = e.drip; if (q && Math.hypot(me.x - q.x, me.z - q.z) < 70) { for (let i = 0; i < q.k.length; i++) { q.k[i] = (q.k[i] + dt * 0.16) % 1; const f = q.k[i]; q.p[i * 3] = q.x + q.jx[i]; q.p[i * 3 + 1] = q.y0 + (q.y1 - q.y0) * f * f; q.p[i * 3 + 2] = q.z + q.jz[i]; } q.d.geometry.attributes.position.needsUpdate = true; } }
}

let ready = false;
SG.dbg = () => ({WATCH, PT, ECHO, found, hillEyes, find, sees: opened});
SG.tick = (dt, t) => {
  if (!ready) { if (!worldReady || !window.DAYNIGHT || !window.GAME) return; ready = true; for (const f of [setupWatch, setupPath, setupEchoes]) try { f(); } catch (e) { console.warn('strange', f.name, e); (SG.err ||= []).push(f.name + ' ' + e.message); } }
  if (SG.err || HELL.in || (window.SANCTUARY && SANCTUARY.in)) return; const dark = Math.min(1, Math.max(DAYNIGHT.night, DAYNIGHT.dark));
  watchTick(dt, t, dark); pathTick(dt, t, DAYNIGHT.psy); echoTick(dt, t, dark);
};
})();
