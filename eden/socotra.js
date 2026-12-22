/* ---------- a Socotra forest beyond the east ridge, reached on the unicorn: dragon's blood trees (one tall pale trunk, then a dense
   cone of branches forking again and again under a wide flat mushroom crown of spiky leaf rosettes) and bottle trees (a tall swollen
   leaning trunk, a few thin arms tipped with rosettes), on rocky ground with low shrubs.
   Everything is merged into a few meshes. Loaded after the page's main script and uses its globals. ---------- */
(() => {
const SO = window.SOCOTRA = {cliff: []};

/* ---- textures ---- */
function barkTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
  x.fillStyle = '#d9d6cc'; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 260; i++) {                       // lichen blotches and peeling patches
    const v = Math.random(); x.fillStyle = v < 0.45 ? `rgba(120,115,105,${0.1 + Math.random() * 0.25})` : v < 0.8 ? `rgba(250,248,240,${0.2 + Math.random() * 0.3})` : `rgba(90,80,65,${0.15 + Math.random() * 0.2})`;
    x.beginPath(); x.ellipse(Math.random() * 256, Math.random() * 256, 2 + Math.random() * 14, 2 + Math.random() * 6, Math.random() * 3, 0, 7); x.fill();
  }
  for (let i = 0; i < 7; i++) {                         // dragon's blood: red sap weeping from cracks in the bark
    const px = Math.random() * 256, py = Math.random() * 200, len = 15 + Math.random() * 40;
    const g = x.createLinearGradient(0, py, 0, py + len); g.addColorStop(0, 'rgba(140,10,12,0.85)'); g.addColorStop(1, 'rgba(140,10,12,0)');
    x.fillStyle = g; x.beginPath(); x.moveTo(px - 2, py); x.quadraticCurveTo(px + 2, py + len / 2, px, py + len); x.quadraticCurveTo(px + 3, py + len / 2, px + 3, py); x.fill();
    x.fillStyle = 'rgba(110,5,8,0.9)'; x.beginPath(); x.ellipse(px + 0.5, py, 3, 2, 0, 0, 7); x.fill(); }
  for (let i = 0; i < 40; i++) { x.strokeStyle = 'rgba(80,70,60,0.25)'; x.lineWidth = 1; const y = Math.random() * 256; x.beginPath(); x.moveTo(0, y); x.bezierCurveTo(80, y + 6, 170, y - 6, 256, y + 2); x.stroke(); }
  const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.encoding = T.sRGBEncoding; return t;
}

/* ---- merging: many small pieces into one geometry with vertex colours ---- */
function merger() {
  const P = [], N = [], C = [], U = [];
  return {
    add(geo, m, col, col2) {                             // col2: blend toward it up the piece (local y from -0.5 to 0.5)
      const src = geo.index ? geo.toNonIndexed() : geo, g = src.clone(); g.applyMatrix4(m);
      const p = g.attributes.position, n = g.attributes.normal, uv = g.attributes.uv, sp = src.attributes.position;
      let y0 = Infinity, y1 = -Infinity; if (col2) for (let i = 0; i < sp.count; i++) { y0 = Math.min(y0, sp.getY(i)); y1 = Math.max(y1, sp.getY(i)); }
      for (let i = 0; i < p.count; i++) {
        P.push(p.getX(i), p.getY(i), p.getZ(i)); N.push(n.getX(i), n.getY(i), n.getZ(i)); U.push(uv ? uv.getX(i) : 0, uv ? uv.getY(i) : 0);
        const k = col2 ? (sp.getY(i) - y0) / (y1 - y0 || 1) : 0;
        C.push(col.r + (col2 ? (col2.r - col.r) * k : 0), col.g + (col2 ? (col2.g - col.g) * k : 0), col.b + (col2 ? (col2.b - col.b) * k : 0));
      }
    },
    build() {
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3));
      g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); return g;
    }
  };
}
const up = new T.Vector3(0, 1, 0), M = new T.Matrix4(), Q4 = new T.Quaternion(), S3 = new T.Vector3();
const limb = new T.CylinderGeometry(0.75, 1, 1, 6, 1, true);
function limbMatrix(a, b, r) { const d = b.clone().sub(a), L = d.length(); Q4.setFromUnitVectors(up, d.divideScalar(L)); return M.clone().compose(a.clone().add(b).multiplyScalar(0.5), Q4, S3.set(r, L, r)); }

/* ---- a rosette of stiff spiky leaves, as on both trees ---- */
function rosetteGeo(n, len) {
  const mg = merger(), needle = new T.ConeGeometry(0.03, len, 3), base = new T.Color(0.8, 0.85, 0.75), tip = new T.Color(1, 1, 1);
  for (let i = 0; i < n; i++) {
    const tilt = 0.2 + (i / n) * 1.2, az = i * 2.4;
    const q = new T.Quaternion().setFromEuler(new T.Euler(tilt, az, 0, 'YXZ'));
    const pos = new T.Vector3(0, len / 2, 0).applyQuaternion(q);
    mg.add(needle, new T.Matrix4().compose(pos, q, new T.Vector3(1, 1, 1)), base, tip);
  }
  return mg.build();
}

const rnd = (() => { let q = 12345; return () => ((q = (q * 9301 + 49297) % 233280) / 233280); })();
const trees = merger(), rosettes = [], blossoms = [];                    // rosettes: {p, n, s, c}
const PALE = new T.Color('#e8e4da'), OCHRE = new T.Color('#a8784c'), RUST = new T.Color('#8a5634'), BOTTLE = new T.Color('#d8c3a2'), BOTTLE2 = new T.Color('#c9b08a');
const GREENS = ['#4c6e36', '#57793c', '#3f5f2e', '#5f8344'].map(c => new T.Color(c));

function dragonTree(x, z, s) {
  const y0 = height(x, z) - 0.2, H = (3.2 + rnd() * 1.2) * s, R = (3.0 + rnd() * 1.0) * s, rise = 1.7 * s;
  // the trunk: thick, pale, a little flared at the foot
  const prof = [[0.62, 0], [0.48, 0.12], [0.42, 0.4], [0.4, 0.8], [0.43, 1]].map(([r, h]) => new T.Vector2(r * s, h * H));
  const lathe = new T.LatheGeometry(prof, 10); lathe.computeVertexNormals();
  trees.add(lathe, new T.Matrix4().makeTranslation(x, y0, z), PALE);
  // the branches: 3-4 limbs, forking in two at each of five levels, spreading into an upturned cone that ends under the crown's rim
  const top = new T.Vector3(x, y0 + H, z), FR = [0.18, 0.36, 0.56, 0.76, 0.95], RAD = [0.24, 0.16, 0.11, 0.075, 0.05];
  const n0 = 3 + (rnd() < 0.5 ? 1 : 0), a0 = rnd() * 6.28;
  let tips = Array.from({length: n0}, (_, i) => ({p: top, az: a0 + i / n0 * 6.28}));
  for (let l = 0; l < 5; l++) {
    const next = [], spread = (Math.PI / n0) / (1.6 ** l) * 0.9, r = FR[l] * R;
    for (const t of tips) for (const side of (l === 0 ? [0] : [-1, 1])) {
      const az = t.az + side * spread * (0.8 + rnd() * 0.4), rr = r * (0.92 + rnd() * 0.12);
      const hgt = y0 + H + rise * Math.pow(FR[l], 0.75) + (rnd() - 0.5) * 0.12 * s;
      const p = new T.Vector3(x + Math.cos(az) * rr, hgt, z + Math.sin(az) * rr);
      trees.add(limb, limbMatrix(t.p, p, RAD[l] * s), l < 1 ? PALE : l < 3 ? OCHRE : RUST);
      next.push({p, az});
    }
    tips = next;
  }
  // the crown: a flat dome under a dense skin of rosettes, and a dark ceiling beneath it
  const cy = y0 + H + rise, green = GREENS[Math.floor(rnd() * GREENS.length)];
  const dome = new T.SphereGeometry(R * 1.0, 26, 7, 0, Math.PI * 2, 0, Math.PI / 2);
  trees.add(dome, new T.Matrix4().compose(new T.Vector3(x, cy - 0.12 * s, z), new T.Quaternion(), new T.Vector3(1, 0.3, 1)), green.clone().multiplyScalar(0.75));
  const ceil = new T.CircleGeometry(R * 0.99, 26);
  trees.add(ceil, new T.Matrix4().compose(new T.Vector3(x, cy - 0.14 * s, z), new T.Quaternion().setFromAxisAngle(new T.Vector3(1, 0, 0), Math.PI / 2), new T.Vector3(1, 1, 1)), new T.Color('#5a4630'));
  const count = Math.round(170 * s * s);
  for (let i = 0; i < count; i++) {                       // spread evenly over the dome (golden spiral), leaning out toward the rim
    const k = (i + 0.5) / count, rr = Math.sqrt(k) * R * 1.03, az = i * 2.39996;
    const hy = Math.sqrt(Math.max(0, 1 - (rr / (R * 1.03)) ** 2)) * R * 0.3;
    const p = new T.Vector3(x + Math.cos(az) * rr, cy - 0.12 * s + hy, z + Math.sin(az) * rr);
    const nrm = new T.Vector3(Math.cos(az) * (rr / R) * 0.9, 1, Math.sin(az) * (rr / R) * 0.9).normalize();
    rosettes.push({p, n: nrm, s: (0.8 + rnd() * 0.3) * s, c: green.clone().offsetHSL(0, 0, (rnd() - 0.5) * 0.08)});
  }
}
function bottleTree(x, z, s, big) {
  const y0 = height(x, z) - 0.1, H = (3.6 + rnd() * 1.6) * s, lean = (rnd() - 0.5) * 1.2 * s, la = rnd() * 6.28;
  const prof = [[0.62, 0], [0.7, 0.08], [0.72, 0.2], [0.64, 0.38], [0.5, 0.55], [0.36, 0.72], [0.24, 0.86], [0.16, 0.96], [0.12, 1]].map(([r, h]) => new T.Vector2(r * s, h * H));
  const g = new T.LatheGeometry(prof, 12), p = g.attributes.position;
  const bend = h => (h / H) ** 2 * lean;
  for (let i = 0; i < p.count; i++) { const h = p.getY(i); p.setX(i, p.getX(i) + Math.cos(la) * bend(h)); p.setZ(i, p.getZ(i) + Math.sin(la) * bend(h)); }
  g.computeVertexNormals(); trees.add(g, new T.Matrix4().makeTranslation(x, y0, z), BOTTLE2, BOTTLE);
  const tipOf = h => new T.Vector3(x + Math.cos(la) * bend(h), y0 + h, z + Math.sin(la) * bend(h));
  const arms = 3 + Math.floor(rnd() * 3);
  for (let i = 0; i < arms; i++) {                         // thin arms reaching out and up, each tipped with a few rosettes
    const h = H * (0.6 + rnd() * 0.38), base = tipOf(h), az = la + (i / arms) * 6.28 + rnd() * 0.6, L = (0.9 + rnd() * 0.9) * s;
    const mid = base.clone().add(new T.Vector3(Math.cos(az) * L * 0.55, L * 0.25, Math.sin(az) * L * 0.55));
    const end = mid.clone().add(new T.Vector3(Math.cos(az + 0.3) * L * 0.5, L * 0.35, Math.sin(az + 0.3) * L * 0.5));
    trees.add(limb, limbMatrix(base, mid, 0.07 * s), BOTTLE); trees.add(limb, limbMatrix(mid, end, 0.045 * s), BOTTLE);
    for (let k = 0; k < 3; k++) { const q = end.clone().add(new T.Vector3((rnd() - 0.5) * 0.35 * s, (rnd() - 0.2) * 0.25 * s, (rnd() - 0.5) * 0.35 * s));
      rosettes.push({p: q, n: new T.Vector3(rnd() - 0.5, 1.4, rnd() - 0.5).normalize(), s: 0.32 * s, c: new T.Color('#8f9a3e').offsetHSL(0, 0, (rnd() - 0.5) * 0.1)}); }
    if (rnd() < 0.5) rosettes.push({p: mid.clone(), n: new T.Vector3(0, 1, 0), s: 0.26 * s, c: new T.Color('#8f9a3e')});
    for (let k = 0; k < (big ? 9 : 4); k++) blossoms.push(end.clone().add(new T.Vector3((rnd() - 0.5) * 0.5 * s, 0.1 * s + rnd() * 0.2 * s, (rnd() - 0.5) * 0.5 * s)));   // the pink desert-rose blossoms
    if (big) blossoms.slice(-9).forEach(b => b.big = true);
  }
}
/* ---- the ground of the plateau: grey stones and low green shrubs ---- */
function groundCover() {
  const stones = new T.InstancedMesh(new T.DodecahedronGeometry(0.3, 0), new T.MeshStandardMaterial({color: '#9b9a92', roughness: 1, flatShading: true}), 260);
  const shrubs = new T.InstancedMesh(new T.IcosahedronGeometry(0.5, 1), new T.MeshStandardMaterial({color: '#ffffff', roughness: 1, flatShading: true}), 200);
  const m = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler();
  for (let i = 0; i < 260; i++) { const x = 66 + rnd() * 52, z = -54 + rnd() * 92, s = x > coastEdge(z) - 1 || Math.abs(z + 39.5) < 4.5 || COVE.path(x, z) < 3 ? 0.001 : 0.3 + rnd() * 1.1;
    m.compose(new T.Vector3(x, height(x, z) + 0.02, z), q.setFromEuler(e.set(rnd() * 3, rnd() * 3, 0)), new T.Vector3(s * (1 + rnd()), s * 0.5, s)); stones.setMatrixAt(i, m); }
  for (let i = 0; i < 200; i++) { const x = 64 + rnd() * 54, z = -54 + rnd() * 92, s = x > coastEdge(z) - 1 || Math.abs(z + 39.5) < 4.5 || COVE.path(x, z) < 3 ? 0.001 : 0.4 + rnd() * 0.9;
    m.compose(new T.Vector3(x, height(x, z) + 0.1 * s, z), q.identity(), new T.Vector3(s * 1.3, s * 0.6, s * 1.3)); shrubs.setMatrixAt(i, m);
    shrubs.setColorAt(i, new T.Color('#6b8a3e').offsetHSL((rnd() - 0.5) * 0.05, 0, (rnd() - 0.5) * 0.12)); }
  stones.receiveShadow = shrubs.receiveShadow = true; shrubs.castShadow = true;
  edenScene.add(stones, shrubs);
}

/* ---- the coast beyond the forest, as at Socotra: layered limestone cliffs, a white beach and sandbar, a turquoise lagoon over
   reefs and rippled sand, a green-topped stone arch, banded brown mountains across the bay, islets, and gulls ---- */
const SEA_Y = -7.4, edgeAt = coastEdge;
const MTNS = [[192, 64, 36, 22], [218, -74, 44, 26], [172, 100, 24, 15]];          // x, z, radius, height
const SPIT = [[128, 18], [134, 24], [141, 31], [148, 36], [154, 38]];               // the sandbar curving out into the bay
const ISLETS = [[163, -30, 3], [170, -22, 2], [158, 52, 2.5]];
const SHALLOWS = [[150, -4, 9], ...MTNS.map(([x, z, r]) => [x, z, r * 1.02]), ...SPIT.map(([x, z]) => [x, z, 2.2]), ...ISLETS.map(([x, z, r]) => [x, z, r * 1.6])];
// the sea: a swell that dies out toward the beach, light bent by every ripple, the sky lying on it at a low angle, the sun broken into
// sparks, white sand and reefs under the shallows, and surf that rolls in, breaks and slides back
const sea = new T.ShaderMaterial({transparent: true, fog: true, extensions: {derivatives: true}, uniforms: T.UniformsUtils.merge([T.UniformsLib.fog, {t: {value: 0}, lit: {value: 1}, night: {value: 0}, sun: {value: new T.Vector3(-0.5, 0.75, 0.4)}, sky: {value: new T.Color('#cfe4ee')}, zen: {value: new T.Color('#4f8fc4')}, sunC: {value: new T.Color('#fff3d0')}, sh: {value: SHALLOWS.map(([x, z, r]) => new T.Vector3(x, z, r))}}]),
  vertexShader: '#include <fog_pars_vertex>\nuniform float t;varying vec3 wp;varying vec2 sl;varying float cr;' +
    'void w(vec2 dir,float k,float a,float s,vec2 p,inout float y,inout vec2 g){float f=dot(dir,p)*k-t*s;float e=exp(sin(f)-1.);y+=a*(e*2.-.75);g+=dir*(k*a*2.*e*cos(f));}' +
    'void main(){vec4 q=modelMatrix*vec4(position,1.);float o=smoothstep(130.,165.,q.x);float y=0.;vec2 g=vec2(0.);w(normalize(vec2(-1.,.25)),.22,.34,.95,q.xz,y,g);w(normalize(vec2(-.8,-.6)),.41,.17,1.35,q.xz,y,g);w(normalize(vec2(-.5,.86)),.73,.08,1.9,q.xz,y,g);' +
    'q.y+=y*o;sl=g*o;cr=y*o;wp=q.xyz;vec4 mvPosition=viewMatrix*q;gl_Position=projectionMatrix*mvPosition;\n#include <fog_vertex>\n}',
  fragmentShader: '#include <fog_pars_fragment>\nuniform float t,lit,night;uniform vec3 sun,sky,zen,sunC;uniform vec3 sh[' + SHALLOWS.length + '];varying vec3 wp;varying vec2 sl;varying float cr;float h(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*37.);}' +
    'float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}' +
    'float rp(vec2 p){return n(p*.55+vec2(t*.35,t*.18))*.55+n(p*1.35-vec2(t*.5,-t*.3))*.3+n(p*3.1+vec2(-t*.6,t*.8))*.15;}' +
    'void main(){float d=wp.x-(128.+2.5*sin(wp.z*.06));' +
    'for(int i=0;i<' + SHALLOWS.length + ';i++){d=min(d,max(0.,length(wp.xz-sh[i].xy)-sh[i].z)*1.3);}' +
    'vec3 V=cameraPosition-wp;float D=length(V);V/=D;float fd=1./(1.+D*.012);vec2 e=vec2(.12,0.);float r0=rp(wp.xz);vec2 rg=vec2(rp(wp.xz+e.xy)-r0,rp(wp.xz+e.yx)-r0)/.12;' +
    'vec3 N=normalize(vec3(-sl.x-rg.x*.42*fd,1.,-sl.y-rg.y*.42*fd));' +
    'vec2 bp=wp.xz-N.xz*min(d,6.)*.5;' +                                                                              // what lies below is seen through the bent surface
    'vec3 c=mix(vec3(.9,.95,.84),vec3(.42,.9,.82),smoothstep(0.,3.5,d));c=mix(c,vec3(.09,.68,.74),smoothstep(3.,13.,d));c=mix(c,vec3(.03,.38,.58),smoothstep(12.,42.,d));c=mix(c,vec3(.015,.17,.36),smoothstep(38.,130.,d));' +
    'float reef=smoothstep(.55,.7,n(bp*.09+3.))*smoothstep(2.,6.,d)*smoothstep(34.,14.,d);c=mix(c,vec3(.05,.3,.33)+.1*n(bp*1.4),reef*.75);' +
    'c+=vec3(.05)*(sin(bp.x*1.7+n(bp*.3)*6.)*.5+.5)*smoothstep(6.,0.,d);' +
    'float ca=n(bp*.8+t*.22)-n(bp*.8-t*.19+7.);c+=vec3(.2,.24,.16)*pow(max(0.,1.-abs(ca)*3.2),5.)*smoothstep(12.,1.,d);' +          // the net of light on the sand
    'c+=vec3(.02,.2,.17)*max(0.,cr)*smoothstep(8.,40.,d);' +                                                                      // light coming through the crests
    'c*=lit;float F=.025+.975*pow(1.-clamp(dot(N,V),0.,1.),5.);F*=.82;vec3 Rf=reflect(-V,N);vec3 S=mix(sky,zen,smoothstep(0.,.65,abs(Rf.y)));c=mix(c,S,F);' +
    'vec3 H=normalize(sun+V);float sp=clamp(dot(N,H),0.,1.);c+=sunC*(pow(sp,420.)*2.6+pow(sp,60.)*.14)*(1.-night*.75);' +
    'c+=sunC*step(.985,h(floor(wp.xz*3.)+floor(t*2.5)))*pow(sp,24.)*.7*(1.-night);' +                                           // sparks
    'float fn=n(wp.xz*1.6+vec2(t*.4,0.))*.6+n(wp.xz*4.2-t*.3)*.4;float edge=smoothstep(1.3,0.,abs(d-.45-sin(t*.9+wp.z*.12)*.55));' +
    'float roll=fract(d*.085+t*.075+n(wp.xz*.07)*.35);float surf=smoothstep(.0,.05,roll)*smoothstep(.34,.05,roll)*smoothstep(13.,5.,d)*smoothstep(.4,1.6,d);' +
    'float cap=smoothstep(.34,.6,cr)*smoothstep(.45,.75,fn);float foam=clamp(edge*(.55+fn*.6)+surf*smoothstep(.36,.66,fn)+cap*.55,0.,1.);' +
    'c=mix(c,vec3(.97,.99,.98)*mix(.25,1.,lit),foam*.92);' +
    'c+=vec3(.1,.75,.85)*night*(foam*.5+pow(max(0.,fn-.45),2.)*smoothstep(25.,3.,d)*2.);' +                                 // at night the surf glows by itself
    'gl_FragColor=vec4(clamp(c,0.,4.),max(foam,mix(.45,.985,smoothstep(0.,7.,d))));\n#include <fog_fragment>\n}'});
const seaLight = () => { const D = window.DAYNIGHT, u = sea.uniforms; if (!D) return; const k = Math.min(1, Math.max(D.night, D.dark)); u.night.value = k; u.lit.value = 1 - 0.86 * k; u.sun.value.copy(sun.position).sub(sun.target.position).normalize(); u.sky.value.copy(edenScene.fog.color); u.zen.value.set('#3f7fb8').lerp(ZN, k); u.sunC.value.copy(sun.color); };
const ZN = new T.Color('#0a1230');
function lumpy(geo, amt, seed) {
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + amt * (Math.sin(x * 1.7 + seed) * Math.cos(z * 1.3 + seed) + 0.5 * Math.sin(y * 2.9 + seed * 2));
    p.setXYZ(i, x * k, y * k, z * k); }
  geo.computeVertexNormals(); return geo;
}
const vnoise = (x, z) => Math.sin(x * 0.9 + Math.cos(z * 0.7) * 2) * 0.5 + Math.sin(z * 1.3 + x * 0.4) * 0.3 + Math.sin(x * 2.7 - z * 2.1) * 0.2;
function strata(y, bands, wob) {                          // pick a band colour by height, with a wobble
  const k = ((y + wob) * 0.55) % bands.length, i = Math.floor((k + bands.length) % bands.length), f = k - Math.floor(k);
  return bands[i].clone().lerp(bands[(i + 1) % bands.length], Math.max(0, f - 0.7) / 0.3);
}
const LIMEBANDS = ['#e0d6bf', '#cdbf9f', '#d8ccb0', '#b8a582', '#e6dcc6', '#c4b08c'].map(c => new T.Color(c));
const MTNBANDS = ['#8c6a4c', '#a0704a', '#7a5640', '#b07e52', '#6e4c3a', '#94603f'].map(c => new T.Color(c));
function cliffFace() {                                    // one continuous layered wall from the plateau's lip down to the sand
  const ROWS = 10, pos = [], col = [], idx = [], Z0 = -110, Z1 = 110, STEP = 0.5;
  const cols = Math.round((Z1 - Z0) / STEP) + 1;
  for (let j = 0; j < cols; j++) {
    const z = Z0 + j * STEP, e = edgeAt(z), top = height(e - 0.6, z), foot = height(e + 6.5, z) - 0.3;
    for (let r = 0; r <= ROWS; r++) {
      const u = r / ROWS, y = top + (foot - top) * u;
      const bulge = Math.sin(u * Math.PI) * 1.2 + vnoise(z * 0.5, y * 0.8) * 0.9 + (r === 0 ? 0 : Math.abs(vnoise(z * 1.7, y * 2.3)) * 0.4);
      const k = smooth(116, 104, e), x = e - 0.6 + (u * 5.5 + Math.sqrt(u) * 3) * (1 - 0.4 * k) + bulge * (Math.abs(z - COVE.fall) < 5 ? 0.35 : 1);   // out in front of the coarse ground as it falls away
      pos.push(x, COVE.on(x, z) && COVE.path(x, z) < 5.5 ? Math.min(y, height(x, z) - 0.15) : y, z); const c = strata(y, LIMEBANDS, vnoise(z * 0.3, 0) * 0.8); c.multiplyScalar(0.88 + 0.12 * Math.sin(z * 3.1 + y * 5));
      col.push(c.r, c.g, c.b);
    }
    if (j < cols - 1) for (let r = 0; r < ROWS; r++) { const a = j * (ROWS + 1) + r, b = a + ROWS + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
  }
  // how far out the rock really stands at every step along the coast: nobody walks into it (COVE.go)
  const wall = []; for (let j = 0; j < cols; j++) { const z = Z0 + j * STEP; let far = -1e9; if (COVE.on(110, z)) for (let r = 0; r <= ROWS; r++) { const i = (j * (ROWS + 1) + r) * 3; if (pos[i] > far && pos[i + 1] > height(pos[i], z) + 0.3) far = pos[i]; } wall.push([edgeAt(z) - 0.8, far + 0.65]); }
  COVE.rock = (x, z) => { if (!COVE.on(x, z) || COVE.path(x, z) < 2.6) return false; const j = Math.round((z - Z0) / STEP); for (let i = j - 1; i <= j + 1; i++) if (wall[i] && x > wall[i][0] && x < wall[i][1]) return true; return (COVE.things || []).some(t => Math.hypot(x - t[0], z - t[1]) < t[2]); };
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
  const m = new T.Mesh(g, new T.MeshStandardMaterial({vertexColors: true, roughness: 1, flatShading: true, side: T.DoubleSide})); m.receiveShadow = m.castShadow = true; edenScene.add(m);
}
function mountain(x, z, R, H, seed) {                     // a banded brown mountain rising from the sea, greener where it levels off
  const g = new T.CircleGeometry(R, 72, 0, Math.PI * 2); const p = g.attributes.position;
  // CircleGeometry has only a rim: build a polar grid instead
  const RING = 26, SEG = 72, pos = [], col = [], idx = [];
  for (let r = 0; r <= RING; r++) for (let s = 0; s <= SEG; s++) {
    const u = r / RING, a = s / SEG * Math.PI * 2, rr = u * R * (1 + 0.12 * Math.sin(a * 3 + seed) + 0.06 * Math.sin(a * 7 + seed));
    const px = Math.cos(a) * rr, pz = Math.sin(a) * rr;
    let hgt = H * Math.pow(1 - smooth(0.25, 1, u), 1.3) * (0.75 + 0.25 * vnoise(px * 0.08 + seed, pz * 0.08)) + (1 - u) * 2 * vnoise(px * 0.3, pz * 0.3);
    hgt += Math.max(0, vnoise(px * 0.05, pz * 0.05 + seed)) * H * 0.25 * (1 - u);
    const y = SEA_Y - 2 + hgt * (u > 0.97 ? 0 : 1);
    pos.push(x + px, y, z + pz);
    const c = strata(hgt, MTNBANDS, vnoise(px * 0.1, pz * 0.1) * 1.5);
    const flatTop = smooth(0.6, 0.2, u) * Math.max(0, vnoise(px * 0.2 + 5, pz * 0.2));
    c.lerp(new T.Color('#6b7f3e'), flatTop * 0.8);
    if (u > 0.9) c.lerp(new T.Color('#efe6d0'), smooth(0.9, 0.98, u));   // a pale sand skirt at the waterline
    col.push(c.r, c.g, c.b);
    if (r < RING && s < SEG) { const a0 = r * (SEG + 1) + s, b0 = a0 + SEG + 1; idx.push(a0, b0, a0 + 1, a0 + 1, b0, b0 + 1); }
  }
  g.dispose();
  const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new T.Float32BufferAttribute(col, 3)); geo.setIndex(idx); geo.computeVertexNormals();
  const m = new T.Mesh(geo, new T.MeshStandardMaterial({vertexColors: true, roughness: 1, flatShading: true})); m.castShadow = m.receiveShadow = true; edenScene.add(m);
}
const gulls = [];
function makeGulls() {
  const wingG = new T.PlaneGeometry(0.7, 0.18); wingG.translate(0.35, 0, 0);
  const mat = new T.MeshStandardMaterial({color: '#f4f2ec', side: T.DoubleSide, roughness: 0.7});
  for (let i = 0; i < 14; i++) {
    const g = new T.Group(), L = new T.Mesh(wingG, mat), Rw = new T.Mesh(wingG, mat); Rw.scale.x = -1;
    const body = new T.Mesh(new T.SphereGeometry(0.09, 6, 4), mat); body.scale.z = 2.6; g.add(L, Rw, body);
    edenScene.add(g); gulls.push({g, L, Rw, c: [138 + rnd() * 30, -20 + rnd() * 50], r: 6 + rnd() * 14, a: rnd() * 6.28, w: (0.18 + rnd() * 0.2) * (rnd() < 0.5 ? 1 : -1), y: SEA_Y + 9 + rnd() * 10, ph: rnd() * 6});
  }
}
function gullThink(dt) {
  for (const b of gulls) {
    b.a += b.w * dt; b.ph += dt;
    const x = b.c[0] + Math.cos(b.a) * b.r, z = b.c[1] + Math.sin(b.a) * b.r, y = b.y + Math.sin(b.ph * 0.5) * 1.2;
    b.g.position.set(x, y, z); b.g.rotation.set(0, -b.a + (b.w > 0 ? 0 : Math.PI), -Math.sign(b.w) * 0.35, 'YXZ');
    const flap = (b.ph % 5) < 1.6 ? Math.sin(b.ph * 9) * 0.6 : 0.12;   // beats a while, then glides
    b.L.rotation.z = flap; b.Rw.rotation.z = -flap;
  }
}
function coast() {
  const lime = new T.MeshStandardMaterial({color: '#bfb193', roughness: 1, flatShading: true});
  const m = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler();
  const ax = (a, b, near, n) => Array.from({length: n + 1}, (_, i) => { const u = i / n * 2 - 1, k = near(u); return a + (b - a) * k; });   // finer where you can stand and look
  const nx = window.MOBILE ? 60 : 120, nz = window.MOBILE ? 70 : 150, X = ax(120, 540, u => ((u + 1) / 2) ** 1.8, nx), Zs = ax(-260, 260, u => 0.5 + 0.5 * Math.sign(u) * Math.abs(u) ** 1.7, nz), wg = new T.PlaneGeometry(1, 1, nx, nz), wa = wg.attributes.position;
  for (let r = 0; r <= nz; r++) for (let c = 0; c <= nx; c++) wa.setXYZ(r * (nx + 1) + c, X[c], 0, Zs[r]);
  const water = new T.Mesh(wg, sea); water.position.set(0, SEA_Y, 0); water.frustumCulled = false; edenScene.add(water);
  // the beach, and the sandbar curving out from it
  const N = 120, pos = [], idx = [];
  for (let i = 0; i <= N; i++) { const z = -110 + i / N * 220, e0 = coastShore(z) - 2.5;
    for (const x of [e0, e0 + 3, e0 + 6, e0 + 9.5]) pos.push(x, Math.max(SEA_Y - 0.6, height(x, z) + (COVE.on(x, z) ? -0.05 : 0.04)), z);
    if (i < N) for (let k = 0; k < 3; k++) { const a = i * 4 + k; idx.push(a, a + 4, a + 1, a + 1, a + 4, a + 5); } }
  const bg = new T.BufferGeometry(); bg.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); bg.setIndex(idx); bg.computeVertexNormals();
  const sandMat = new T.MeshStandardMaterial({color: '#f4eee0', roughness: 1}); edenScene.add(new T.Mesh(bg, sandMat));
  const spit = new T.CatmullRomCurve3(SPIT.map(([x, z]) => new T.Vector3(x, SEA_Y + 0.08, z)));
  const sp = [], si = [];
  for (let i = 0; i <= 60; i++) { const u = i / 60, p = spit.getPointAt(u), tg = spit.getTangentAt(u), w = 2.4 * (1 - u * 0.75);
    for (const s of [-1, 1]) sp.push(p.x - tg.z * w * s, p.y + (1 - u) * 0.1, p.z + tg.x * w * s);
    if (i < 60) { const k = i * 2; si.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } }
  const sgeo = new T.BufferGeometry(); sgeo.setAttribute('position', new T.Float32BufferAttribute(sp, 3)); sgeo.setIndex(si); sgeo.computeVertexNormals(); edenScene.add(new T.Mesh(sgeo, sandMat));
  cliffFace();
  // scree at the cliff foot
  const sc = new T.InstancedMesh(lumpy(new T.DodecahedronGeometry(1, 1), 0.12, 3), lime, 140);
  for (let i = 0; i < 140; i++) { const z = -110 + rnd() * 220, x = edgeAt(z) + 6 + rnd() * 1.5, s = COVE.on(x, z) && (COVE.path(x, z) < 4 || Math.abs(z - COVE.fall) < 9) ? 0.01 : 0.3 + rnd() * 0.8;
    m.compose(new T.Vector3(x, height(x, z) + s * 0.2, z), q.setFromEuler(e.set(rnd() * 3, rnd() * 3, rnd() * 3)), new T.Vector3(s * 1.3, s * 0.8, s)); sc.setMatrixAt(i, m); }
  sc.castShadow = true; edenScene.add(sc);
  // the arch, banded like the cliffs, green on top
  const arch = new T.Group();
  const path = new T.CatmullRomCurve3([[-9, -9, 0], [-8.5, -2, 0.5], [-6, 4, 0], [0, 7, -0.5], [6, 4, 0], [8.5, -2, 0.4], [9, -9, 0]].map(p => new T.Vector3(...p)));
  const tube = lumpy(new T.TubeGeometry(path, 50, 2.8, 10), 0.1, 7), tc = [], tp = tube.attributes.position;
  for (let i = 0; i < tp.count; i++) { const c = strata(tp.getY(i), LIMEBANDS, Math.sin(tp.getX(i)) * 0.5); tc.push(c.r, c.g, c.b); }
  tube.setAttribute('color', new T.Float32BufferAttribute(tc, 3));
  arch.add(new T.Mesh(tube, new T.MeshStandardMaterial({vertexColors: true, roughness: 1, flatShading: true})));
  const cap = lumpy(new T.TubeGeometry(new T.CatmullRomCurve3(path.points.slice(1, 6).map(p => p.clone().add(new T.Vector3(0, 2.3, 0)))), 30, 1.7, 7), 0.18, 2);
  cap.scale(1, 0.5, 1.35); arch.add(new T.Mesh(cap, new T.MeshStandardMaterial({color: '#4f7d32', roughness: 1, flatShading: true})));
  for (const sx of [-9, 9]) { const pil = new T.Mesh(lumpy(new T.DodecahedronGeometry(3.4, 1), 0.12, sx), lime); pil.scale.y = 0.6; pil.position.set(sx, -8.5, 0); arch.add(pil); }
  arch.position.set(150, SEA_Y + 1, -4); arch.rotation.y = 1.3; arch.traverse(o => { if (o.isMesh) o.castShadow = true; }); edenScene.add(arch);
  for (const [x, z, r, h] of MTNS) mountain(x, z, r, h, x * 0.1);
  for (const [x, z, r] of ISLETS) { const isl = new T.Mesh(lumpy(new T.DodecahedronGeometry(r, 1), 0.15, x), lime); isl.scale.y = 0.7; isl.position.set(x, SEA_Y + r * 0.2, z); isl.castShadow = true; edenScene.add(isl);
    const top = new T.Mesh(lumpy(new T.IcosahedronGeometry(r * 0.6, 1), 0.2, z), new T.MeshStandardMaterial({color: '#557f36', roughness: 1, flatShading: true})); top.scale.y = 0.35; top.position.set(x, SEA_Y + r * 0.8, z); edenScene.add(top); }
  makeGulls();
  // bottle trees in bloom clinging to the cliff top
  for (let z = -46; z <= 34; z += 9 + rnd() * 6) { const x = edgeAt(z) - 1.5 - rnd() * 2.5; if (Math.abs(z - COVE.fall) < 5.5 || (COVE.on(x, z) && COVE.path(x, z) < 4)) continue; bottleTree(x, z, 0.75 + rnd() * 0.35, true); SO.cliff.push([x, z]); }
}
function clear(x, z) { return onLand(x, z, 2) && Math.hypot(x - 100, z + 8) > 6 && x < coastEdge(z) - 2.5 && Math.abs(z + 39.5) > 5 && COVE.path(x, z) > 4; }   // a clearing in the middle
let ready = false;
SO.tick = dt => { SO.walk(dt); sea.uniforms.t.value += dt; seaLight(); if (gulls.length && !HELL.in) gullThink(dt);
  if (ready || !window.KIND) return; ready = true;
  const spots = [], trunks = [];
  for (let i = 0; i < 1500 && spots.length < 44; i++) {    // far out on the plateau beyond the east ridge: too far to walk, a ride away
    const x = 76 + rnd() * 36, z = -52 + rnd() * 88;
    if (!clear(x, z) || spots.some(([a, b]) => Math.hypot(a - x, b - z) < 6.5)) continue;
    spots.push([x, z]);
  }
  coast();
  let n = 0;
  const size = () => { const r = rnd(); return r < 0.2 ? 0.5 + rnd() * 0.2 : r > 0.85 ? 1.4 + rnd() * 0.4 : 0.8 + rnd() * 0.4; };   // young ones, grown ones, a few old giants
  for (const [x, z] of spots) { const s = size(), b = n % 4 === 3; if (b) bottleTree(x, z, s * 1.05); else dragonTree(x, z, s); trunks.push([x, z, (b ? 0.76 : 0.62) * s]); n++; }
  for (let i = 0, k = 0; i < 900 && k < 22; i++) {          // saplings in the gaps between the big trees
    const x = 76 + rnd() * 36, z = -52 + rnd() * 88;
    if (!clear(x, z) || spots.some(([a, b]) => Math.hypot(a - x, b - z) < 4)) continue;
    spots.push([x, z]); trunks.push([x, z, 0.45]); k++;
    if (rnd() < 0.3) bottleTree(x, z, 0.4 + rnd() * 0.2); else dragonTree(x, z, 0.32 + rnd() * 0.2);
  }
  const mesh = new T.Mesh(trees.build(), new T.MeshStandardMaterial({vertexColors: true, map: barkTexture(), roughness: 0.9, side: T.DoubleSide}));
  mesh.castShadow = mesh.receiveShadow = true; edenScene.add(mesh);
  // every rosette of every tree: one instanced mesh
  const inst = new T.InstancedMesh(rosetteGeo(QUALITY.low ? 5 : QUALITY.touch ? 7 : 11, 0.8), new T.MeshStandardMaterial({vertexColors: true, roughness: 0.8, side: T.DoubleSide}), rosettes.length);
  const m = new T.Matrix4(), q = new T.Quaternion();
  rosettes.forEach((r, i) => { q.setFromUnitVectors(up, r.n); q.multiply(new T.Quaternion().setFromAxisAngle(up, i * 1.7)); m.compose(r.p, q, new T.Vector3(r.s, r.s, r.s)); inst.setMatrixAt(i, m); inst.setColorAt(i, r.c); });
  inst.castShadow = true; inst.frustumCulled = false; inst.userData.thin = true; edenScene.add(inst);
  groundCover();
  if (blossoms.length) {                                   // five-petalled pink trumpets
    // each blossom is a little Fountain of Life: a flesh-pink bulb, a crown of flared petals, a spire
    const fg = merger(), pinkC = new T.Color(1, 1, 1), deep = new T.Color(0.82, 0.78, 0.8);
    fg.add(new T.SphereGeometry(0.09, 12, 9), new T.Matrix4(), pinkC);
    for (let k = 0; k < 7; k++) { const az = k / 7 * 6.28, qq = new T.Quaternion().setFromEuler(new T.Euler(0.75, az, 0, 'YXZ'));
      fg.add(new T.SphereGeometry(0.07, 8, 6), new T.Matrix4().compose(new T.Vector3(0, 0.1, 0).applyQuaternion(qq).add(new T.Vector3(0, 0.02, 0)), qq, new T.Vector3(0.55, 1.6, 0.25)), deep, pinkC); }
    fg.add(new T.ConeGeometry(0.025, 0.16, 6), new T.Matrix4().makeTranslation(0, 0.15, 0), deep);
    const fl = new T.InstancedMesh(fg.build(), new T.MeshStandardMaterial({vertexColors: true, color: '#eaa3a5', roughness: 0.45, emissive: '#4a1a1c', emissiveIntensity: 0.15}), blossoms.length);
    blossoms.forEach((p, i) => { const b = p.big ? 2.4 : 1.4; m.compose(p, q.setFromEuler(new T.Euler((rnd() - 0.5) * 0.7, rnd() * 6, (rnd() - 0.5) * 0.7)), new T.Vector3(b, b, b)); fl.setMatrixAt(i, m); });
    fl.frustumCulled = false; edenScene.add(fl);
  }
  const mark = new T.Object3D(); mark.position.set(100, height(100, -8), -8); edenScene.add(mark);
  named.push({g: mark, name: "The dragon's blood forest of Socotra", r: 7});
  SO.trunks = trunks.concat(SO.cliff.map(([x, z]) => [x, z, 0.8])); SO.SEA_Y = SEA_Y; SO.edgeAt = edgeAt; SO.count = n; SO.rosettes = rosettes.length;
};
let told = 0;
SO.walk = dt => {                                    // on foot the garden ends at the ridge
  told -= dt;
  if (!HELL.in && !(U && U.riding) && me.x > 59.8 && me.x < 61 && told <= 0) { told = 12; say('Too far to walk', 'Far off on the plateau stand strange umbrella trees. The way is long, and the grass grows tall: a unicorn or a horse could carry you there.', 5000); }
};
})();
