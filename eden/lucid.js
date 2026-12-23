/* ---------- the mushroom that looks back. Violet mushrooms grow on what the cows leave behind (pasture.js), and nowhere else. Eat one and all Eden blazes:
   waves of colour roll out over the land, old geometry lights up in the grass, and for moments the painting shows: pencil lines
   under everything, and a sky of cracked paint with something behind it. When it wears off, one crack stays.
   The page's picture is drawn to a texture and passed once through a shader that knows how far away each point is; nothing is
   spent while no one has eaten. The colours move slowly on purpose: nothing flashes. Test: ?trip=20 starts 20 seconds in ---------- */
(() => {
const LU = window.LUCID = {k: 0, t: -1, eaten: 0, err: null}, LONG = 84;
const S = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const SLIPS = [[17, 25], [40, 49], [66, 74]];              // when the drawing under the paint shows
const SAY = [[4, 'You', 'The colours were always this loud. Someone had turned them down.'], [18.5, 'You', 'For a moment you see pencil lines under everything.'], [30, 'You', 'The sky is only paint, and the paint is cracking.'],
  [42, 'A voice, not God\'s', 'He did not make this. He was drawn here too.'], [55, 'You', 'Behind the cracks there is no heaven. There is another room.'], [68, 'A voice, not God\'s', 'Look for the edge of the panel. There is more.'], [LONG + 1, 'You', 'Everything goes back to its place. A little too neatly.']];
let ready = false, cap = null, small = null, rt = null, quad = null, qs = null, qc = null, U = null, said = 0, clock = 0, scar = null, drone = null, busy = false;

/* ---- the mushroom, with small pale ones round its foot: it comes up out of a cow pat ---- */
const SH = LU.shrooms = [];
function plant() {
  const K = MUSHROOMS.kit, parts = [[K.stem(0.075, 0.05, 0.5), '#e9dcff'], [K.cap(0.27, 0.2, 0.52, 1.5), '#4a10a8'], [K.under(0.262, 0.505), '#ffc2ef']];
  for (let i = 0; i < 9; i++) { const a = i * 2.4, u = 0.3 + (i % 4) * 0.27, r = 0.27 * Math.sin(u), y = 0.52 + 0.2 * Math.cos(u) - 0.2 * Math.cos(1.5), eye = new T.SphereGeometry(0.036, 10, 7), pupil = new T.SphereGeometry(0.017, 8, 6), o = 1.09; eye.translate(Math.cos(a) * r, y, Math.sin(a) * r); pupil.translate(Math.cos(a) * r * o, y + 0.022, Math.sin(a) * r * o); parts.push([eye, '#ffe9a0'], [pupil, '#1a0726']); }
  cap = K.merge(parts); small = K.merge([[K.stem(0.015, 0.012, 0.09), '#efe4cc'], [K.cap(0.04, 0.035, 0.09, 1.1), '#d9b8ff']]);
}
LU.sprout = (x, z, y) => {
  if (!cap) plant(); const g = new T.Group(), m = new T.Mesh(cap, new T.MeshStandardMaterial({vertexColors: true, roughness: 0.35, emissive: new T.Color('#5a1fb0'), emissiveIntensity: 0.35})), kids = []; m.castShadow = true; m.scale.setScalar(0.01); g.add(m);
  const pale = new T.MeshStandardMaterial({vertexColors: true, roughness: 0.6, emissive: new T.Color('#6a3fd0'), emissiveIntensity: 0.25});
  for (let i = 0; i < 6; i++) { const a = i * 1.13 + Math.random() * 0.5, r = 0.15 + (i % 3) * 0.05, q = new T.Mesh(small, pale); q.position.set(Math.cos(a) * r, -0.035 - (i % 3) * 0.022, Math.sin(a) * r); q.rotation.set(Math.sin(a) * 0.25, i, -Math.cos(a) * 0.25); q.k = 0.9 + (i % 4) * 0.22; q.late = 0.25 + i * 0.09; q.scale.setScalar(0.01); g.add(q); kids.push(q); }
  g.position.set(x, y - 0.03, z); g.rotation.y = Math.random() * 6; edenScene.add(g);
  const sh = {g, body: m, kids, grown: 0, end: 0, x, z}; sh.entry = {g, name: 'A mushroom that looks back  ·  E to taste it', r: 0.9, use: () => eat(sh)}; named.push(sh.entry); SH.push(sh); return sh;
};
LU.wither = sh => { if (sh.end) return; sh.end = 1; const i = named.indexOf(sh.entry); if (i >= 0) named.splice(i, 1); };
function eat(sh) {
  if (LU.t >= 0 || sh.end) return; if (sh.grown < 0.9) { say('The mushroom', 'It is still coming up. Its eyes are closed.', 3000); return; }
  LU.wither(sh); if (window.PASTURE) PASTURE.eaten(sh); LU.start(0); say('The mushroom', 'It tastes of violets and wet paint. All its eyes close at once.', 3600);
}
function grow(dt) {
  for (let i = SH.length - 1; i >= 0; i--) { const h = SH[i]; h.g.visible = !HELL.in && Math.hypot(me.x - h.x, me.z - h.z) < 70;
    if (h.end) { h.end -= dt * 1.4; h.grown = Math.min(h.grown, Math.max(0, h.end)); if (h.end <= 0) { edenScene.remove(h.g); h.body.material.dispose(); h.kids[0].material.dispose(); SH.splice(i, 1); continue; } } else h.grown = Math.min(1, h.grown + dt / 7);
    if (!h.g.visible) continue; const e = S(0, 1, h.grown), s = Math.max(0.01, e) * 1.15 * (1 + Math.sin(Math.min(1, h.grown) * Math.PI) * 0.08), w = Math.sin(clock * 1.6 + h.x) * 0.03;
    h.body.scale.set(s * (1 + w) * (0.6 + 0.4 * e), s * (1 - w), s * (1 + w) * (0.6 + 0.4 * e)); for (const q of h.kids) q.scale.setScalar(Math.max(0.01, S(q.late * 0.7, q.late * 0.7 + 0.45, h.grown)) * q.k * 1.3);
    h.body.material.emissive.setHSL(0.76 + Math.sin(clock * 0.5) * 0.09, 0.8, 0.4); h.body.material.emissiveIntensity = 0.35 + DAYNIGHT.night * 0.6; }
}
LU.start = s => { LU.t = s; LU.eaten++; said = SAY.findIndex(q => q[0] >= s); if (said < 0) said = SAY.length; make(); hum(); if (scar) scar.visible = false; };

/* ---- a slow chord under it all ---- */
function hum() { if (!audio() || drone || !(window.SOUNDSCAPE && SOUNDSCAPE.musical)) return; const t = AC.currentTime, d = out(0.0001); d.gain.setValueAtTime(0.0001, t); d.gain.exponentialRampToValueAtTime(0.07, t + 8); const L = []; for (const f of [110, 164.8, 220.6, 277.2, 415.3]) { const o = AC.createOscillator(), l = AC.createOscillator(), g = AC.createGain(); o.type = 'sine'; o.frequency.value = f; l.frequency.value = 0.05 + f / 4000; g.gain.value = f * 0.012; l.connect(g); g.connect(o.frequency); o.connect(d); o.start(t); l.start(t); L.push(o, l); } drone = {d, L}; }
function hush() { if (!drone) return; const {d, L} = drone, t = AC.currentTime; drone = null; d.gain.cancelScheduledValues(t); d.gain.setValueAtTime(Math.max(0.0001, d.gain.value), t); d.gain.exponentialRampToValueAtTime(0.0001, t + 4); for (const o of L) o.stop(t + 4.2); }

/* ---- the pass over the picture ---- */
const FRAG = `
varying vec2 v; uniform sampler2D tC,tD; uniform float k,t,crack,slipR,slipK,far,near; uniform vec2 px; uniform mat4 inv; uniform vec3 eye,gaze;uniform vec2 fig;uniform float front;
float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
vec2 h2(vec2 p){return vec2(h1(p),h1(p+17.3));}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y);}
vec3 hue(vec3 c,float a){vec3 q=vec3(.57735);float s=sin(a),o=cos(a);return c*o+cross(q,c)*s+q*dot(q,c)*(1.-o);}
vec3 pal(float x){return .5+.5*cos(6.28318*(x+vec3(0.,.33,.67)));}
float lum(vec3 c){return dot(c,vec3(.3,.59,.11));}
vec3 at(vec2 u){vec4 q=inv*vec4(vec3(u,texture2D(tD,u).x)*2.-1.,1.);return q.xyz/q.w;}
vec3 paint(vec2 p){                      // cracked paint: x how near a crack, y this flake's number, z how deep inside the flake
  vec2 i=floor(p),f=p-i;float a=9.,b=9.;vec2 id=vec2(0.);
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(float(x),float(y)),o=h2(i+g);float d=length(g+o-f);if(d<a){b=a;a=d;id=i+g;}else if(d<b)b=d;}
  return vec3(b-a,h1(id+3.1),a);}
/* the figures on the ground, each as the distance to its nearest line; all stand on the same lattice, so that one can turn into another */
vec2 dirv(float a){return vec2(cos(a),sin(a));}
float figure(vec2 q,float n){
  vec2 s=vec2(1.,1.7320508),a=mod(q,s)-s*.5,b=mod(q+s*.5,s)-s*.5,h=dot(a,a)<dot(b,b)?a:b;float d=9.;
  if(n<.5){for(int i=0;i<6;i++){vec2 o=dirv(float(i)*1.0471976);d=min(d,min(abs(length(a-o)-1.),abs(length(b-o)-1.)));}return d;}   // the flower of life
  vec3 e=abs(vec3(h.x,dot(h,vec2(.5,.8660254)),dot(h,vec2(-.5,.8660254)))),m=abs(vec3(h.y,dot(h,vec2(.8660254,.5)),dot(h,vec2(-.8660254,.5))));float hex=max(e.x,max(e.y,e.z));
  if(n<1.5){d=min(m.x,min(m.y,m.z));return min(d,.8660254-max(m.x,max(m.y,m.z)));}                                                  // its centres joined: triangles
  if(n<2.5){vec3 g=abs(m-.2886751);return min(min(g.x,min(g.y,g.z)),abs(length(h)-.5));}                                             // six-pointed stars in rings
  if(n<3.5){d=.5-hex;for(int i=0;i<3;i++){vec2 o=dirv(1.5707963+float(i)*2.0943951);if(dot(h,o)>0.)d=min(d,abs(h.x*o.y-h.y*o.x));}return d;}      // cubes
  if(n<4.5){float g=abs(mod(atan(h.y,h.x)+.2617994,.5235988)-.2617994);vec2 f=length(h)*dirv(g);return min(min(abs(dot(f,dirv(.95))-.27),abs(length(h)-.17)),.5-hex);}   // twelve-pointed roses
  return min(abs(fract(hex*8.-t*.25)-.5)/8.,min(m.x,min(m.y,m.z))+.004);                                                            // hexagons sinking into hexagons
}
void main(){
  vec2 u=v+k*.006*vec2(sin(v.y*11.+t*.9)+sin(v.y*5.-t*.6),cos(v.x*9.-t*.8)+sin(v.x*6.+t*.5));u=clamp(u,vec2(.001),vec2(.999));
  vec3 P=at(u);float dist=length(P-eye);vec3 dir=(P-eye)/max(dist,.001);bool sky=dist>230.;
  vec2 sp=vec2(.0022*k*(1.+.4*sin(t*.7)),0.);
  vec3 raw=texture2D(tC,u).rgb,c=vec3(texture2D(tC,u+sp).r,raw.g,texture2D(tC,u-sp).b);
  float L=lum(c);
  // colour: deeper, then turned by waves that roll out over the land
  vec3 r=max(mix(vec3(L),c,1.45),0.);float wave=sin(dist*.3-t*1.1)*1.1+(ns(P.xz*.13+t*.06)-.5)*5.;if(sky)wave=sin(dir.y*7.-t*.5)+ns(dir.xz*3.+t*.08)*2.4;
  r=max(hue(r,wave*.95),0.);vec3 dye=pal(L*.6+wave*.2+t*.03);r=mix(r,dye*(.12+L*1.05),sky?.6:.55);float top=max(r.r,max(r.g,r.b));r*=1./max(1.,top*1.06);r*=.75+.35*smoothstep(0.,.5,L);
  if(!sky){                              // the old geometry, lying in the grass
    vec3 n=normalize(cross(dFdx(P),dFdy(P))+1e-6);float flat_=smoothstep(.7,.95,abs(n.y))*(1.-smoothstep(28.,75.,dist));
    if(flat_>.01){vec2 q=P.xz/1.7;float w=max(.02,dist*.0022),off=length(P.xz-gaze.xy),s=1.-smoothstep(front-3.2,front,off+ns(P.xz*.7)*1.2),d=figure(q,s>.5?fig.y:fig.x);
      if(s>.001&&s<.999)d=mix(figure(q,fig.x),figure(q,fig.y),s);float m=1.-smoothstep(0.,w,d),look=gaze.z*(1.-smoothstep(3.,11.,off)),edge=s*(1.-s)*4.;     // stared at, one figure turns into the next, from there outwards
      float ring=.35+.65*smoothstep(.2,1.,sin(dist*.35-t*1.3));ring=max(ring,look);r=mix(r,r*.6,look*flat_*.5);r+=pal(dist*.03-t*.06+look*off*.05)*m*flat_*ring*(.75+.45*look+.5*edge);}
  }else{                                 // the sky is old paint
    vec2 q=vec2(atan(dir.x,-dir.z)*5.,dir.y*7.);q+=.35*vec2(ns(q*1.7),ns(q*1.7+9.));vec3 f=paint(q);float line=1.-smoothstep(.0,.05,f.x);
    float gone=step(1.-crack*.42,f.y)*smoothstep(.02,.07,f.x)*step(.02,dir.y);
    vec2 g=abs(fract(q*4.)-.5);float gr=smoothstep(.46,.5,max(g.x,g.y));vec3 room=vec3(.035,.012,.07)+vec3(1.,.72,.28)*gr*(.5+.3*sin(t*.8+f.y*40.))+vec3(.9,.9,1.)*step(.997,h1(floor(q*60.)))*.8;
    r=mix(r,vec3(.12,.05,.1),line*min(1.,crack*1.4)*.85);r=mix(r,room,gone);}
  c=mix(texture2D(tC,v).rgb,r,k);
  if(slipK>.001){                        // under the paint, the drawing
    vec2 e=px*1.4;float a=lum(texture2D(tC,u+vec2(e.x,0.)).rgb)-lum(texture2D(tC,u-vec2(e.x,0.)).rgb),b=lum(texture2D(tC,u+vec2(0.,e.y)).rgb)-lum(texture2D(tC,u-vec2(0.,e.y)).rgb);
    float dd=abs(length(at(u+e)-eye)-dist)/max(dist,1.);float ink=clamp(length(vec2(a,b))*3.2+smoothstep(.03,.2,dd)*.8,0.,1.);
    vec2 s=v/px;float hatch=smoothstep(.35,.05,L)*(.5+.5*sin((s.x+s.y)*.9+ns(s*.03)*5.));float grain=ns(vec2(s.x*.012,s.y*.25))*.09+ns(s*.6)*.05;
    vec3 pencil=mix(vec3(.93,.86,.71)-grain,vec3(.24,.15,.1),clamp(ink+hatch*.4,0.,1.)*.88);
    float edge=(sky?90.:min(dist,90.))+ns(v*9.)*7.,in_=1.-smoothstep(slipR-5.,slipR,edge),rim=in_*(1.-in_)*4.;
    c=mix(c,pencil,in_*slipK);c+=vec3(1.,.7,.3)*rim*slipK*.5;}
  gl_FragColor=vec4(c,1.);
}`;
function make() {
  if (quad) return; rt = new T.WebGLRenderTarget(4, 4, {minFilter: T.LinearFilter, magFilter: T.LinearFilter}); rt.texture.encoding = renderer.outputEncoding; rt.depthTexture = new T.DepthTexture(4, 4); rt.depthTexture.type = T.UnsignedIntType;
  U = {tC: {value: rt.texture}, tD: {value: rt.depthTexture}, k: {value: 0}, t: {value: 0}, crack: {value: 0}, slipR: {value: 0}, slipK: {value: 0}, far: {value: 1}, near: {value: 0}, px: {value: new T.Vector2()}, inv: {value: new T.Matrix4()}, eye: {value: new T.Vector3()}, gaze: {value: new T.Vector3()}, fig: {value: new T.Vector2()}, front: {value: 0}};
  quad = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({uniforms: U, depthTest: false, depthWrite: false, toneMapped: false, extensions: {derivatives: true}, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: FRAG})); quad.frustumCulled = false; qs = new T.Scene(); qs.add(quad); qc = new T.Camera();
}
const draw = renderer.render.bind(renderer), size = new T.Vector2();
renderer.render = (s, c) => {
  if (busy || LU.k <= 0.001 || c !== camera || renderer.getRenderTarget() || LU.err) return draw(s, c);
  busy = true;
  try { renderer.getDrawingBufferSize(size); if (rt.width !== size.x || rt.height !== size.y) rt.setSize(size.x, size.y);
    renderer.setRenderTarget(rt); draw(s, c); renderer.setRenderTarget(null); U.px.value.set(1 / size.x, 1 / size.y); U.inv.value.multiplyMatrices(camera.matrixWorld, camera.projectionMatrixInverse); U.eye.value.setFromMatrixPosition(camera.matrixWorld); draw(qs, qc);
  } catch (e) { LU.err = String(e); renderer.setRenderTarget(null); draw(s, c); }
  busy = false;
};

/* ---- staring at the ground: the figure you look at turns into another, then another; look away and the flower comes back ---- */
const FIGS = 6, look3 = new T.Vector3(), ga = LU.gaze = {x: 0, z: 0, held: 0, lost: 9, from: 0, to: 0, front: 99, told: false};
function stare(dt) {
  camera.getWorldDirection(look3); let hit = null; if (look3.y < -0.03) { let d = 3; for (let i = 0; i < 4; i++) d = (camera.position.y - height(me.x + look3.x * d, me.z + look3.z * d)) / -look3.y; if (d > 0 && d < 16) hit = [camera.position.x + look3.x * d, camera.position.z + look3.z * d]; }
  const near = hit && Math.hypot(hit[0] - ga.x, hit[1] - ga.z), still = hit && near < 1.6;
  if (still) { ga.held += dt; ga.lost = 0; } else { ga.lost += dt; if (hit && (ga.lost > 0.25 || near > 4)) { if (ga.front > 30) { ga.x = hit[0]; ga.z = hit[1]; } else if (near > 4) ga.away = hit; ga.held = 0; } if (!hit) ga.held = 0; }
  if (ga.front <= 30) ga.front += dt * (3 + ga.front * 0.35); else { ga.from = ga.to;                            // it has reached as far as it goes: ready for the next
    if (ga.away) { [ga.x, ga.z] = ga.away; ga.away = null; ga.held = 0; }
    if (ga.held > (ga.to ? 2.6 : 1.3)) { ga.to = ga.to % (FIGS - 1) + 1; ga.front = 0; ga.held = 0.01; LU.turned = (LU.turned || 0) + 1; if (!ga.told && LU.turned === 2) { ga.told = true; say('You', '<i>The lines move when I stare at them. They are looking for something.</i>', 5000); } }
    else if (ga.to && ga.lost > 5) { ga.to = 0; ga.front = 0; } }
  const want = still && ga.held > 0.3 ? 1 : 0, g = U.gaze.value; g.x = ga.x; g.y = ga.z; g.z += (want - g.z) * Math.min(1, dt * (want ? 1.6 : 0.8)); U.fig.value.set(ga.from, ga.to); U.front.value = ga.front > 30 ? 99 : ga.front;
}

/* ---- what stays: a crack in the sky over the mountains, longer each time ---- */
function crackStays() {
  if (scar) { edenScene.remove(scar); scar.geometry.dispose(); } const P = [], n = Math.min(3, LU.eaten), R = 150, dir = (a, b) => [Math.sin(a) * Math.cos(b) * R, Math.sin(b) * R, -Math.cos(a) * Math.cos(b) * R];
  let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const run = (a, b, h, len, w, deep) => { for (let i = 0; i < len; i++) { const a2 = a + Math.cos(h) * 0.022, b2 = b + Math.sin(h) * 0.022, w0 = w * (1 - i / len), w1 = w * (1 - (i + 1) / len), px = -Math.sin(h), py = Math.cos(h), A = dir(a + px * w0, b + py * w0), B = dir(a - px * w0, b - py * w0), C = dir(a2 + px * w1, b2 + py * w1), D = dir(a2 - px * w1, b2 - py * w1); P.push(...A, ...B, ...C, ...B, ...D, ...C); a = a2; b = b2; h += (rnd() - 0.5) * 1.3; if (deep && rnd() < 0.35) run(a, b, h + (rnd() < 0.5 ? 1 : -1) * 0.9, len >> 1, w1 * 0.7, deep - 1); } };
  run(-0.3, 0.62, 0.15, 6 + n * 5, 0.0035 + n * 0.0012, 2); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
  scar = new T.Mesh(g, new T.MeshBasicMaterial({color: '#2a1030', side: T.DoubleSide, fog: false, transparent: true, opacity: 0, depthWrite: false})); scar.frustumCulled = false; edenScene.add(scar);
}

LU.tick = dt => {
  if (!ready) { if (!worldReady || !window.MUSHROOMS || !MUSHROOMS.kit || !MUSHROOMS.count) return; ready = true; if (typeof LINES !== 'undefined' && LINES.God) LU.god = LINES.God; if (Q.has('trip')) LU.start(+Q.get('trip') || 0); }
  clock += dt; grow(dt);
  if (scar) { scar.position.set(me.x, 0, me.z); scar.visible = !HELL.in && LU.t < 0; scar.material.opacity = Math.min(0.8, scar.material.opacity + dt * 0.15); }
  if (LU.t < 0) return; LU.t += dt; const t = LU.t;
  if (HELL.in && t < LONG) { LU.t = -1; LU.k = 0; hush(); crackStays(); return; }                          // hell has colours of its own
  LU.k = S(1.5, 9, t) * (1 - S(LONG - 9, LONG, t)); U.k.value = LU.k; U.t.value = clock; U.crack.value = S(24, 58, t) * (0.6 + 0.2 * Math.min(2, LU.eaten - 1));
  stare(dt);
  U.slipK.value = 0; for (const [a, b] of SLIPS) if (t > a && t < b) { U.slipK.value = Math.min(1, (b - t) / 1.2); U.slipR.value = 105 * S(a, a + 3.4, t) * (1 - S(b - 2.6, b, t)); }
  while (said < SAY.length && t >= SAY[said][0]) { say(SAY[said][1], '<i>' + SAY[said][2] + '</i>', 5200); said++; }
  if (t > LONG - 6) hush(); if (t > LONG + 1.5) { LU.t = -1; LU.k = 0; crackStays(); if (LU.god && LU.eaten === 1) LU.god.push('What did you eat? No, the sky is fine. Do not look at the crack.'); }
};
})();
