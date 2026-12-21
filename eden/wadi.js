/* ---------- a wadi in the hills behind the fountain, as on Socotra: red-brown rock walls, an emerald stream over pale stones,
   dark grey boulders on its banks, and date palms leaning over the water. The page's height() carves the gorge (WADI).
   Loaded after the page's main script and uses its globals. ---------- */
(() => {
const WD = window.WADI_SCENE = {};
const rnd = (() => { let q = 777; return () => ((q = (q * 9301 + 49297) % 233280) / 233280); })();
const curve = new T.CatmullRomCurve3(WADI.map(([x, z]) => new T.Vector3(x, 0, z)), false, 'centripetal');
const floorY = (x, z) => height(x, z);

const stream = new T.ShaderMaterial({transparent: true, depthWrite: false, fog: true, uniforms: T.UniformsUtils.merge([T.UniformsLib.fog, {t: {value: 0}}]),
  vertexShader: '#include <fog_pars_vertex>\nvarying vec2 v;varying vec3 wp;void main(){v=uv;vec4 w=modelMatrix*vec4(position,1.);wp=w.xyz;vec4 mvPosition=viewMatrix*w;gl_Position=projectionMatrix*mvPosition;\n#include <fog_vertex>\n}',
  fragmentShader: '#include <fog_pars_fragment>\nuniform float t;varying vec2 v;varying vec3 wp;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}' +
    'float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}' +
    'void main(){float c=abs(v.x-.5)*2.;' +                                   // 0 in the middle of the stream, 1 at its edges
    'vec3 col=mix(vec3(.08,.45,.32),vec3(.55,.78,.18),smoothstep(.15,.95,c));' +   // deep emerald in the channel, bright yellow-green in the shallows
    'float r=n(wp.xz*1.4+vec2(0.,t*.6))*.6+n(wp.xz*3.-vec2(t*.4,t))*.4;col+=(r-.5)*.08;' +
    'col+=smoothstep(.93,.99,n(wp.xz*4.+t*.7))*.25;' +
    'gl_FragColor=vec4(col,mix(.82,.6,c)*smoothstep(1.,.85,c));\n#include <fog_fragment>\n}'});

function lumpy(geo, amt, seed) {
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + amt * (Math.sin(x * 2.1 + seed) * Math.cos(z * 1.7 + seed) + 0.5 * Math.sin(y * 3.3 + seed * 2));
    p.setXYZ(i, x * k, y * k, z * k); }
  geo.computeVertexNormals(); return geo;
}
function frondTexture() {                                  // one palm frond: a midrib with leaflets, on a clear ground
  const c = document.createElement('canvas'); c.width = 64; c.height = 256; const x = c.getContext('2d');
  x.strokeStyle = '#6b7a2a'; x.lineWidth = 3; x.beginPath(); x.moveTo(32, 256); x.lineTo(32, 0); x.stroke();
  for (let y = 250; y > 6; y -= 7) { const L = 28 * Math.sin((1 - y / 256) * Math.PI * 0.9 + 0.15);
    for (const s of [-1, 1]) { x.strokeStyle = `rgb(${60 + Math.random() * 30},${110 + Math.random() * 40},${40 + Math.random() * 20})`; x.lineWidth = 2.5; x.beginPath(); x.moveTo(32, y); x.lineTo(32 + s * L, y - 10); x.stroke(); } }
  const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; return t;
}
function palm(x, z, s) {
  const g = new T.Group(), y0 = floorY(x, z) - 0.1, H = (5 + rnd() * 3) * s, lean = (rnd() - 0.5) * 2.2, la = rnd() * 6.28;
  const pts = []; for (let i = 0; i <= 8; i++) { const u = i / 8; pts.push(new T.Vector3(Math.cos(la) * lean * u * u, u * H, Math.sin(la) * lean * u * u)); }
  const trunk = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 16, 0.2 * s, 7), new T.MeshStandardMaterial({color: '#6e5a44', roughness: 1}));
  trunk.castShadow = true; g.add(trunk);
  const top = pts[8], mat = new T.MeshStandardMaterial({map: frondTexture(), alphaTest: 0.5, side: T.DoubleSide, roughness: 0.8});
  for (let i = 0; i < 13; i++) {                           // fronds arching out and drooping
    const geo = new T.PlaneGeometry(1.1 * s, 3.4 * s, 1, 8), p = geo.attributes.position;
    for (let k = 0; k < p.count; k++) { const yy = p.getY(k) / (3.4 * s) + 0.5; p.setXYZ(k, p.getX(k), yy * 3.4 * s, -yy * yy * 1.9 * s); }
    geo.computeVertexNormals();
    const f = new T.Mesh(geo, mat); f.position.copy(top); f.rotation.set(-0.5 - rnd() * 0.5, i / 13 * 6.28 + rnd() * 0.3, 0, 'YXZ'); f.castShadow = true; g.add(f);
  }
  g.position.set(x, y0, z); edenScene.add(g);
}
let ready = false;
WD.tick = dt => {
  stream.uniforms.t.value += dt;
  if (ready || !window.KIND) return; ready = true;
  // the stream: a ribbon along the gorge floor, widening into pools
  const N = 160, pos = [], uv = [], idx = [];
  for (let i = 0; i <= N; i++) {
    const u = i / N, p = curve.getPointAt(u), tg = curve.getTangentAt(u), half = 1.1 + 0.9 * Math.max(0, Math.sin(u * 19)) + 0.4 * Math.sin(u * 7);
    for (const s of [-1, 1]) { const x = p.x - tg.z * half * s, z = p.z + tg.x * half * s; pos.push(x, floorY(p.x, p.z) + 0.1, z); uv.push((s + 1) / 2, u * 30); }
    if (i < N) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
  }
  const sg = new T.BufferGeometry(); sg.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); sg.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); sg.setIndex(idx); sg.computeVertexNormals();
  const water = new T.Mesh(sg, stream); water.renderOrder = 2; edenScene.add(water);
  const m = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler();
  const along = (u, off) => { const p = curve.getPointAt(u), tg = curve.getTangentAt(u); return [p.x - tg.z * off, p.z + tg.x * off]; };
  // pale smooth stones under the water and on the gravel bars
  const pale = new T.InstancedMesh(lumpy(new T.SphereGeometry(0.4, 8, 6), 0.1, 1), new T.MeshStandardMaterial({color: '#d9d2bc', roughness: 0.7}), 90);
  for (let i = 0; i < 90; i++) { const [x, z] = along(rnd(), (rnd() - 0.5) * 3.4), sc = 0.4 + rnd() * 0.9;
    m.compose(new T.Vector3(x, floorY(x, z) + 0.02, z), q.setFromEuler(e.set(0, rnd() * 3, 0)), new T.Vector3(sc * 1.4, sc * 0.4, sc)); pale.setMatrixAt(i, m); }
  edenScene.add(pale);
  // dark grey boulders on the banks
  const grey = new T.InstancedMesh(lumpy(new T.DodecahedronGeometry(1, 1), 0.12, 4), new T.MeshStandardMaterial({color: '#4f5257', roughness: 0.9, flatShading: true}), 50);
  for (let i = 0; i < 50; i++) { const side = rnd() < 0.5 ? -1 : 1, [x, z] = along(rnd(), side * (2.6 + rnd() * 2)), sc = 0.6 + rnd() * 1.4;
    m.compose(new T.Vector3(x, floorY(x, z) + sc * 0.3, z), q.setFromEuler(e.set(rnd() * 3, rnd() * 3, rnd())), new T.Vector3(sc * 1.3, sc * 0.8, sc)); grey.setMatrixAt(i, m); }
  grey.castShadow = grey.receiveShadow = true; edenScene.add(grey);
  // the red-brown walls of the gorge: rock faces up both slopes
  const reds = ['#6a3122', '#55301f', '#7c3d26', '#4d3029', '#5e3a2c'];
  const wall = new T.InstancedMesh(lumpy(new T.DodecahedronGeometry(1, 1), 0.15, 9), new T.MeshStandardMaterial({color: '#ffffff', roughness: 1, flatShading: true}), 360);
  for (let i = 0; i < 360; i++) { const side = rnd() < 0.5 ? -1 : 1, off = side * (4.8 + rnd() * 5.5), [x, z] = along(0.05 + rnd() * 0.95, off), sc = 1.1 + rnd() * 1.5;
    m.compose(new T.Vector3(x, floorY(x, z) - sc * 0.3, z), q.setFromEuler(e.set(rnd() * 3, rnd() * 3, rnd() * 3)), new T.Vector3(sc * (1 + rnd() * 0.5), sc * (0.9 + rnd() * 0.8), sc)); wall.setMatrixAt(i, m);
    wall.setColorAt(i, new T.Color(reds[i % reds.length]).offsetHSL(0, 0, (rnd() - 0.5) * 0.08)); }
  wall.castShadow = wall.receiveShadow = true; edenScene.add(wall);
  // date palms along the water
  for (let i = 0; i < 16; i++) { const side = rnd() < 0.5 ? -1 : 1, [x, z] = along(0.04 + rnd() * 0.8, side * (2.3 + rnd() * 1.6)); palm(x, z, 0.8 + rnd() * 0.4); }
  const mark = new T.Object3D(); mark.position.set(WADI[1][0], floorY(...WADI[1]), WADI[1][1]); edenScene.add(mark);
  named.push({g: mark, name: 'The wadi: an emerald stream in a red gorge', r: 5});
};
})();
