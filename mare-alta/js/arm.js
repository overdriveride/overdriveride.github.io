// The riders' arms and legs. The model is one solid piece, so the limb that hits is bent in the vertex shader: two bones, posed here.
import * as T from 'three';
const v = () => new T.Vector3(), S = v(), E = v(), H = v(), E2 = v(), H2 = v(), A = v(), B = v(), N = v(), Q = new T.Quaternion(), mixV = (o, a, b, k) => o.copy(a).lerp(b, k), ease = k => k * k * (3 - 2 * k), c01 = k => Math.max(0, Math.min(1, k));
export const armUniforms = () => ({ aOn: { value: 0 }, aR: { value: new T.Vector4(.062, .052, .86, 1.13) }, aS: { value: v() }, aE: { value: v() }, aH: { value: v() }, aE2: { value: v() }, qU: { value: new T.Vector4(0, 0, 0, 1) }, qF: { value: new T.Vector4(0, 0, 0, 1) } });
export const ARM_GLSL = `uniform float aOn;uniform vec4 aR;uniform vec3 aS,aE,aH,aE2;uniform vec4 qU,qF;varying float vCut;
vec3 qr(vec4 q,vec3 p){return p+2.*cross(q.xyz,cross(q.xyz,p)+q.w*p);}
float seg(vec3 p,vec3 a,vec3 b,out float t){vec3 d=b-a;t=dot(p-a,d)/dot(d,d);return length(p-a-d*clamp(t,0.,1.));}
void swingArm(inout vec3 p,inout vec3 n){vCut=0.;if(aOn<.001)return;float s=sign(aS.x);if(p.x*s<abs(aS.x)*aR.z)return;float t,u;float a=seg(p,aS,aE,t),b=seg(p,aE,aE+(aH-aE)*aR.w,u);
float w=max(smoothstep(aR.x,aR.x-.012,a)*smoothstep(.02,.42,t),smoothstep(aR.y,aR.y-.009,b)*step(.0,u));if(aR.w>1.2&&u>.0&&t>.8&&p.x*s<abs(aH.x)-.036)return;if(w<=0.)return;float f=smoothstep(-.12,.16,u+min(0.,t-1.)*.3);
vec3 pu=aS+qr(qU,p-aS),pf=aE2+qr(qF,p-aE);vCut=(u>.45?w:1.);p=mix(p,mix(pu,pf,f),w);n=normalize(mix(n,mix(qr(qU,n),qr(qF,n),f),w));}`;
// where the hand goes, against the rider's size: raised, thrown out, back on the bar
const UP = [.17, .13, .15], OUT = [.335, .0, -.1], SWEEP = [.27, .02, -.24];
// a boot: the knee comes up, the leg shoots out to the side, and back on the peg
const KNEE = [.13, -.03, -.1], BOOT = [.36, .015, -.09];
export function pose(o, side, raise, blow, weapon) {   // raise 0..1: the arm held up; blow: seconds into the blow, or -1
  const leg = weapon === 'bota' && o.S.leg, a = leg || o.S.arm, u = o.arm; if (raise <= 0 && blow < 0) { u.aOn.value = 0; for (const k in o.tools) o.tools[k].visible = false; return; }
  S.set(a.s[0] * side, a.s[1], a.s[2]); E.set(a.e[0] * side, a.e[1], a.e[2]); H.set(a.h[0] * side, a.h[1], a.h[2]); const at = (d, out) => out.set(a.s[0] * side + d[0] * side, a.s[1] + d[1], a.s[2] + d[2]);
  if (leg) { if (blow < .09) mixV(H2, H, at(KNEE, A), ease(c01(blow / .09))); else if (blow < .165) mixV(H2, at(KNEE, A), at(BOOT, B), ease((blow - .09) / .075)); else if (blow < .24) at(BOOT, H2); else mixV(H2, at(BOOT, A), H, ease(c01((blow - .24) / .18))); } else if (blow < 0) mixV(H2, H, at(UP, A), ease(c01(raise))); else if (blow < .08) mixV(H2, H, at(UP, A), ease(c01(blow / .08))).lerp(at(UP, B), c01(raise)); else if (blow < .17) mixV(H2, at(UP, A), at(OUT, B), ease((blow - .08) / .09)); else if (blow < .27) mixV(H2, at(OUT, A), at(SWEEP, B), ease((blow - .17) / .1)); else mixV(H2, at(SWEEP, A), H, ease(c01((blow - .27) / .15)));
  // two bones reach for it, the elbow hanging down and back
  const L1 = S.distanceTo(E), L2 = E.distanceTo(H); A.copy(H2).sub(S); let d = A.length(); const far = (L1 + L2) * .985; if (d > far) { A.multiplyScalar(far / d); d = far; H2.copy(S).add(A); } A.normalize(); const c = (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), h = Math.sqrt(Math.max(0, 1 - c * c)) * L1; (leg ? N.set(.15 * side, .75, -.65) : N.set(.35 * side, -1, .45)).addScaledVector(A, -N.dot(A)).normalize(); E2.copy(S).addScaledVector(A, c * L1).addScaledVector(N, h);
  u.aOn.value = 1; leg ? u.aR.value.set(.08, .06, .7, 1.24) : u.aR.value.set(.062, .052, .86, 1.13); u.aS.value.copy(S); u.aE.value.copy(E); u.aH.value.copy(H); u.aE2.value.copy(E2); Q.setFromUnitVectors(A.copy(E).sub(S).normalize(), B.copy(E2).sub(S).normalize()); u.qU.value.set(Q.x, Q.y, Q.z, Q.w); Q.setFromUnitVectors(A.copy(H).sub(E).normalize(), B.copy(H2).sub(E2).normalize()); u.qF.value.set(Q.x, Q.y, Q.z, Q.w);
  for (const k in o.tools) { const t = o.tools[k]; t.visible = k === weapon; if (t.visible) { t.position.copy(H2); N.set(side * .55, blow > .08 && blow < .3 ? .12 : .85, -.5).normalize(); t.quaternion.setFromUnitVectors(A.set(0, 1, 0), N); } }
}
// what they hit with, in the bike's own measure (one bike long = 1)
export function tools(lit) {
  const wood = lit(new T.MeshStandardMaterial({ color: '#8a5a2f', roughness: .6 }), { vel: { value: 0 }, key: 'std' }), blade = lit(new T.MeshStandardMaterial({ color: '#d8452a', roughness: .5 }), { vel: { value: 0 }, key: 'std' }), steel = lit(new T.MeshStandardMaterial({ color: '#8d9298', roughness: .35, metalness: 1 }), { vel: { value: 0 }, key: 'std' });
  const oar = new T.Group(), sh = new T.Mesh(new T.CylinderGeometry(.0085, .0095, .56, 10).translate(0, .16, 0), wood), g = new T.CylinderGeometry(.045, .032, .2, 14).scale(1, 1, .2).translate(0, .52, 0), bl = new T.Mesh(g, blade); oar.add(sh, bl); const pipe = new T.Group(); pipe.add(new T.Mesh(new T.CylinderGeometry(.0115, .0115, .4, 12).translate(0, .13, 0), steel), new T.Mesh(new T.CylinderGeometry(.018, .018, .05, 12).translate(0, .32, 0), steel));
  for (const o of [oar, pipe]) { o.visible = false; o.traverse(m => { m.castShadow = true; m.frustumCulled = false; }); } return { remo: oar, cano: pipe };
}
