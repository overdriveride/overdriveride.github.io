// Íris on foot, and her bike lying on the road without her.
import * as T from 'three';
import { lit, U } from './gfx.js';
import { place, heading } from './track.js';
const ease = k => k * k * (3 - 2 * k), c01 = k => Math.max(0, Math.min(1, k)), TALL = 1.74;
export class Foot {
  constructor(scene) { this.scene = scene; this.bikes = {}; this.root = new T.Group(); this.root.visible = false; scene.add(this.root); this.turn = new T.Group(); this.root.add(this.turn); }
  // the model with bones, fetched once
  bring(loader) { return this.asked ||= this.fetch(loader).catch(e => { this.asked = null; throw e; }); }
  async fetch(loader) {
    const g = await loader.loadAsync('assets/models/iris.glb'), o = g.scene; o.traverse(m => { if (!m.isMesh) return; const k = m.material; m.material = lit(new T.MeshStandardMaterial({ map: k.map, normalMap: k.normalMap, roughnessMap: k.roughnessMap, roughness: 1, metalness: 0 }), { vel: { value: 0 }, key: 'foot' }); this.mat = m.material; m.castShadow = m.receiveShadow = true; m.frustumCulled = false; });
    // she runs on the spot: the road does the rest
    const clip = g.animations[0]; for (const t of clip.tracks) if (/position$/.test(t.name) && /Hip|Root|Pelvis/i.test(t.name)) { const n = t.values.length; for (const a of [0, 1, 2]) { const d = t.values[n - 3 + a] - t.values[a]; for (let i = a, k = 0, m = n / 3 - 1; i < n; i += 3, k++) t.values[i] -= d * k / m; } }
    const b = new T.Box3().setFromObject(o), h = b.max.y - b.min.y; o.scale.multiplyScalar(TALL / h); o.position.y = -b.min.y * TALL / h; this.turn.rotation.y = Math.PI / 2; this.turn.add(o); this.clip = clip; this.mix = new T.AnimationMixer(o); this.act = this.mix.clipAction(clip); this.act.play(); this.mix.setTime(0); { const q = new T.Vector3(), s = new T.Vector3(); let hip = null; o.traverse(n => { if (n.name === 'Hip' || !hip && n.name === 'Pelvis') hip = n; }); const N = 12; for (let i = 0; i < N; i++) { this.mix.setTime(clip.duration * i / N); o.updateMatrixWorld(true); s.add(this.turn.worldToLocal(hip.getWorldPosition(q))); } o.position.x -= s.x / N; o.position.z -= s.z / N; }
  }
  // the same bike, empty
  empty(kind, model, S) { let m = this.bikes[kind]; if (!m && model) { m = this.bikes[kind] = new T.Mesh(model.lods[0], lit(new T.MeshStandardMaterial({ map: model.mat.map, normalMap: model.mat.normalMap, roughnessMap: model.mat.roughnessMap, metalnessMap: model.mat.metalnessMap, roughness: .9, metalness: 1 }), { vel: { value: 0 }, key: 'empty' })); m.scale.setScalar(S.L); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.rotation.order = 'YXZ'; this.scene.add(m); } return m; }
  warm(kind, model, S, s) { const m = this.empty(kind, model, S); if (m) { m.visible = true; place(s, 5, -5, m.position); } if (this.mix) { this.root.visible = true; place(s, 9, -5, this.root.position); } }
  hide() { this.root.visible = false; for (const k in this.bikes) this.bikes[k].visible = false; }
  step(sim, dt, kind, model, S, side, shadow, env) {
    this.hide(); const f = sim.race?.foot; if (!f || !this.mix) return; const p = sim.p, m = this.empty(kind, model, S), up = ease(c01(f.lift / .5)), h = -heading(f.s), busy = sim.state === 'bust';
    if (m) { m.visible = true; const lean = side * 1.3 * (1 - up); place(p.s, p.l, .2 * (1 - up), m.position); m.rotation.set(0, -heading(p.s) - side * 1.1 * (1 - up), -lean); m.material.envMap = env.map; m.material.envMapIntensity = env.k; shadow(p.s, p.l, side * 1.1 * (1 - up), 2, 1); }
    const rise = ease(c01((f.t - .08) / .5)), go = c01(f.v / 3); this.root.visible = true; place(f.s, f.l, 0, this.root.position); this.root.rotation.set(-1.25 * (1 - rise) - go * .1 - (f.lift ? .35 * Math.sin(up * Math.PI) : 0), h - Math.atan2(p.l - f.l, Math.max(2, p.s - f.s)) * .6, 0, 'YXZ');
    this.act.time = (.18 + f.run / 4.3 * this.clip.duration) % this.clip.duration; this.mix.update(0); this.mat.envMap = env.map; this.mat.envMapIntensity = env.k; shadow(f.s, f.l, 0, .55 + (1 - rise), .5); if (busy) this.root.rotation.x = 0;
  }
}
