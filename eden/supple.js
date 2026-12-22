/* ---------- the small animals that have no bones (rabbits, frogs, salamanders, ducks, cats, owls, perching birds …): life.js moves them about as whole pieces;
   this bends their bodies while it does. Legs step in pairs at the pace they walk, the head turns and nods on the neck, tails sway, lizards ripple,
   flanks breathe. One shader, driven by what life.js already knows (WANDER, IDLERS). Test: ?supple=0 turns it off ---------- */
(() => {
const SP = window.SUPPLE = {list: [], err: null}; let ready = false;
const PLAN = {rabbit: 'four', frog: 'four', cat: 'four', porcupine: 'four', capybara: 'four', hound: 'four', piglet: 'four', salamander: 'crawl', duck: 'float', swan: 'float', blackcurl: 'two', crane: 'two', whitedeer: 'four', deer: 'four'};      // everything else here is a bird on its feet
const CODE = `vec3 q=(toG*vec4(position,1.)).xyz;vec3 u=vec3((q.x-ce.x)/sz.y,(q.y-ce.y)/sz.y,(q.z-ce.z)/sz.z);      // u.y 0..1 from the ground up, u.z -.5 tail .. .5 nose
 float hd=smoothstep(he.x,he.y,u.y*he.z+u.z*he.w);float lg=smoothstep(.42,.06,u.y)*le.x;
 q.xz+=(q.xz-ce.xz)*br*.022*smoothstep(.15,.45,u.y)*(1.-hd);
 float side=clamp(u.x*14.,-1.,1.),fore=le.y>.5?clamp(u.z*12.,-1.,1.):1.;float p=ph+side*fore*1.5708;q.z+=sin(p)*sw*lg;q.y+=max(0.,cos(p))*sw*.55*lg;
 q.x+=sin(ph*.8-u.z*6.)*wv*(.35+abs(u.z)*1.3);
 float tl=smoothstep(-.18,-.5,u.z)*(1.-lg);q.x+=tl*ta*sz.z*.12;
 vec3 pv=vec3(ce.x,ce.y+sz.y*pi.x,ce.z+sz.z*pi.y);float a=lo*hd,b=no*hd;vec3 d=q-pv;d.yz=mat2(cos(b),sin(b),-sin(b),cos(b))*d.yz;d.xz=mat2(cos(a),-sin(a),sin(a),cos(a))*d.xz;q=pv+d;
 vec3 transformed=(toM*vec4(q,1.)).xyz;`;
function fit(g, turn, plan) { let m = null, n = 0; g.traverse(o => { if (o.isMesh) { n++; m = o; } }); if (n !== 1 || m.isSkinnedMesh || m.material.onBeforeCompile.toString().length > 20) return null;
  g.updateMatrixWorld(true); const gi = new T.Matrix4().copy(g.matrixWorld).invert(), to = new T.Matrix4().multiplyMatrices(gi, m.matrixWorld); if (turn) to.premultiply(new T.Matrix4().makeRotationY(turn));
  const P = m.geometry.attributes.position, v = new T.Vector3(), bx = new T.Box3(); for (let i = 0; i < P.count; i += Math.max(1, P.count / 1500 | 0)) bx.expandByPoint(v.set(comp(P, i, 0), comp(P, i, 1), comp(P, i, 2)).applyMatrix4(to));
  // compressed models: the shader sees the same unpacked numbers comp() gives
  const s = bx.getSize(new T.Vector3()), c = bx.getCenter(new T.Vector3()), bird = plan === 'two' || plan === 'bird' || plan === 'float';
  const U = {toG: {value: to}, toM: {value: to.clone().invert()}, ce: {value: new T.Vector3(c.x, bx.min.y, c.z)}, sz: {value: s}, he: {value: bird ? new T.Vector4(0.58, 0.8, 0.85, 0.35) : plan === 'crawl' ? new T.Vector4(0.16, 0.42, 0, 1) : new T.Vector4(0.5, 0.78, 0.5, 0.8)}, pi: {value: bird ? new T.Vector2(0.62, 0.1) : new T.Vector2(0.55, 0.22)}, le: {value: new T.Vector2(plan === 'float' ? 0 : 1, plan === 'four' || plan === 'crawl' ? 1 : 0)}, br: {value: 0}, ph: {value: 0}, sw: {value: 0}, wv: {value: 0}, ta: {value: 0}, lo: {value: 0}, no: {value: 0}};
  const mt = m.material.clone(); mt.onBeforeCompile = sh => { Object.assign(sh.uniforms, U); sh.vertexShader = 'uniform mat4 toG,toM;uniform vec3 ce,sz;uniform vec4 he;uniform vec2 pi,le;uniform float br,ph,sw,wv,ta,lo,no;\n' + sh.vertexShader.replace('#include <begin_vertex>', CODE); }; mt.customProgramCacheKey = () => 'supple'; m.material = mt; return U; }
function setup() { if (Q.get('supple') === '0') return; const seen = new Set(), bones = window.BEASTS && BEASTS.herd ? new Set(BEASTS.herd.map(h => h.g || (h.it && h.it.g))) : new Set();
  for (const w of window.WANDER || []) { if (seen.has(w.g) || bones.has(w.g)) continue; seen.add(w.g); const plan = PLAN[w.k] || 'bird', U = fit(w.g, -(w.turn || 0), plan); if (U) SP.list.push({w, U, plan, ph: Math.random() * 9, look: 0, aim: 0, next: Math.random() * 3}); }
  for (const b of window.IDLERS || []) { if (seen.has(b.g) || bones.has(b.g)) continue; seen.add(b.g); const kind = Object.keys(KIND).find(k => KIND[k].includes(b.g)), U = fit(b.g, 0, PLAN[kind] || 'bird'); if (U) { b.supple = true; SP.list.push({b, U, plan: 'bird', kind, ph: Math.random() * 9, look: 0, aim: 0, next: 0}); } } }
SP.tick = dt => { try { if (!ready) { if (!worldReady || !window.WANDER || !WANDER.length || !window.IDLERS || !IDLERS.length || !window.BEASTS || !BEASTS.herd || !BEASTS.herd.length) return; ready = true; setup(); } if (HELL.in) return;
  for (const s of SP.list) { const g = (s.w || s.b).g, dx = g.position.x - me.x, dz = g.position.z - me.z; if (dx * dx + dz * dz > 1600) continue; s.ph += dt; const U = s.U; U.br.value = Math.sin(s.ph * 2.3); s.next -= dt; let k = 0;
    if (s.w) { const w = s.w; k = w.fly ? 0 : Math.min(1, w.v / w.speed); if (s.next < 0) { s.next = 0.8 + Math.random() * 3; s.aim = Math.random() < 0.35 ? 0 : (Math.random() - 0.5) * (s.plan === 'crawl' ? 0.7 : 1.3); } s.look = damp(s.look, s.aim * (1 - k * 0.7), 4, dt); const om = w.style === 'hop' ? 7 : w.style === 'strut' ? 7 : w.style === 'crawl' ? 9 : 11; U.ph.value = w.ph * om; U.sw.value = Math.min(U.sz.value.z * 0.16, w.v / om * (w.style === 'hop' ? 1.6 : 1.25)) * (w.fly ? 0 : 1); U.wv.value = s.plan === 'crawl' ? U.sz.value.z * (0.012 + 0.05 * k) : 0; const still = 1 - k, q = s.ph % 7;
      U.no.value = damp(U.no.value, s.plan === 'float' ? Math.sin(s.ph * 1.6) * 0.06 : s.plan === 'two' ? Math.sin(w.ph * om) * 0.1 * k : still * (q < 2.6 ? 0.28 + Math.sin(s.ph * 9) * 0.05 : 0), 6, dt); }      // stopped: down to nibble, then up again
    else { const b = s.b; s.look = b.look; U.no.value = damp(U.no.value, (b.pitch || 0) * 0.9 + Math.sin(s.ph * 0.9) * 0.03, 9, dt); }
    U.lo.value = Math.max(-0.95, Math.min(0.95, s.look)); U.ta.value = Math.sin(s.ph * (s.plan === 'float' ? 5 : 2.1)) * (s.plan === 'float' ? Math.max(0, Math.sin(s.ph * 0.7)) : 0.6 + k * 0.4); }
} catch (e) { if (!SP.err) SP.err = e.stack; } };
})();
