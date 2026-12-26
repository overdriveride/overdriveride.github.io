// What the time trial draws: the gates of light, and the ghost of the best ride.
import * as T from 'three';
import { U } from './gfx.js';
import { place, heading, slope } from './track.js';
import { isGate, GATE, FINISH } from './clock.js';
const glow = { transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor };
class Bow extends T.Curve { getPoint(t, o = new T.Vector3()) { const a = Math.PI * (1 - t); return o.set(7.15 + Math.cos(a) * 6.85, Math.max(0, Math.sin(a)) ** .62 * 7.4, 0); } }
export class Trial {
  constructor(scene) {
    this.scene = scene; this.gates = []; this.k = { value: 0 }; const tube = new T.TubeGeometry(new Bow(), 64, .1, 8), veil = new T.PlaneGeometry(13.7, 7.4).translate(7.15, 3.7, 0);
    for (let i = 0; i < 3; i++) {
      const col = { value: i === 2 ? new T.Color(.5, 3.6, 3) : new T.Color(5, 2.5, .8) }, g = new T.Group();
      g.add(new T.Mesh(tube, new T.MeshBasicMaterial({ color: col.value })), new T.Mesh(veil, new T.ShaderMaterial({ ...glow, side: T.DoubleSide, uniforms: { col, time: U.time }, vertexShader: 'varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 q;uniform vec3 col;uniform float time;void main(){float x=abs(q.x*2.-1.),y=q.y/max(.001,pow(max(0.,1.-x*x),.31));if(y>1.)discard;float r=length(vec2(x,q.y));float run=.6+.4*sin(r*22.-time*7.);float a=pow(clamp(y,0.,1.),5.)*.16*run+smoothstep(.12,0.,q.y)*.05;gl_FragColor=vec4(col*a,1.);}' })));
      g.visible = false; g.traverse(o => { o.frustumCulled = false; }); g.children[1].renderOrder = 4; scene.add(g); this.gates.push(g);
    }
    // the ghost is only an outline of light round the bike
    this.see = { value: 0 }; this.ghost = new T.Mesh(new T.BufferGeometry(), new T.ShaderMaterial({ ...glow, depthWrite: true, blendSrcAlpha: T.OneFactor, blendDstAlpha: T.ZeroFactor, uniforms: { k: this.see, time: U.time }, vertexShader: 'varying vec3 n,w;varying float h;void main(){n=mat3(modelMatrix)*normal;h=position.y;vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}', fragmentShader: 'varying vec3 n,w;varying float h;uniform float k,time;void main(){float f=1.-abs(dot(normalize(cameraPosition-w),normalize(n)));gl_FragColor=vec4(vec3(.3,1.1,1.5)*k*(.16+1.9*f*f*f)*(.85+.15*sin(h*90.-time*9.)),.02);}' })); this.ghost.visible = false; this.ghost.frustumCulled = false; scene.add(this.ghost);
  }
  hide() { this.ghost.visible = false; for (const g of this.gates) g.visible = false; }
  // at: where the ghost is now; model and shape: its bike
  step(sim, at, model, S, lamp) {
    const c = sim.clock, p = sim.p; if (!c) return this.hide(); const n = Math.ceil((p.s + .1) / GATE) * GATE;
    [n, n + GATE, FINISH()].forEach((s, i) => { const g = this.gates[i], on = g.visible = (i === 2 || isGate(s)) && s > p.s - 6 && s < p.s + 1150; if (!on) return; place(s, 0, 0, g.position); g.rotation.set(Math.atan(slope(s)), -heading(s), 0, 'YXZ'); });
    const G = this.ghost; G.visible = !!(at && model && S && Math.abs(at[0] - p.s) < 420 && sim.state === 'ride'); if (!G.visible) return;
    const [s, l, y, lean, slide] = at, d = Math.hypot(s - p.s, (l - p.l) * 1.5); G.geometry = model.lods[model.lods.length - 1 - (d < 40 ? 1 : 0)] || model.lods[0]; this.see.value = Math.min(1, Math.max(0, (d - 1.2) / 5)); place(s, l, y, G.position); G.rotation.set(Math.atan(slope(s)), -heading(s), 0, 'YXZ'); G.rotateZ(-(lean + (1.12 - lean) * slide)); G.scale.set(S.L * S.sx, S.L * S.sy, S.L); if (s > p.s) lamp(s - .8, l, .8 + y, .5, .2, .8, 1.1, .2);
  }
}
