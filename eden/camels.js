/* The camels: an old one, her sister and a calf, who live among the dunes. They wander from ridge to ridge, browse, kneel down to rest, and can be
   ridden: pet one twice and it kneels for you (mount.js). Both legs of a side swing nearly together, which is what makes a camel sway. Posed by beasts.js. Test: ?camel ---------- */
(() => {
const CM = window.CAMELS = {all: [], err: null}, D = DESERT, HOME = [13, 81], HI = 2.4, N4 = (p, a) => a.map(i => p + i);
CM.RIG = {root: 'tripoRoot', spine: ['tripoSpine_1', 'tripoSpine_3'], neck: N4('tripoHead_', [0, 1, 2, 3, 4, 5]), neckW: [2.6, 1.7, 1.1, 0.7, 0.3, -0.6], straight: [['tripoHead_2', -0.1], ['tripoHead_3', -0.15], ['tripoHead_4', -0.22], ['tripoHead_5', -0.32]],      // she was sculpted looking aside
  tail: ['tripoTail_0', 'tripoTail_1', 'bone_41', 'bone_42', 'bone_43', 'bone_44'],
  legs: [[N4('tripo1_Left_Limb_', [0, 1, 2, 3]), 1, false], [N4('tripo0_Left_Limb_', [0, 1, 2, 3]), 1, true], [['bone_32', 'bone_33', 'bone_34', 'bone_35'], -1, false], [N4('tripo0_Right_Limb_', [0, 1, 2, 3]), -1, true]],
  repair: S => {                                            // the rig gave her the right hind leg twice: one of them is enough
    const id = n => S.bones.findIndex(q => q.name === n), to = new Map(); [0, 1, 2, 3, 4, 5].forEach(i => { const a = id('tripo1_Right_Limb_' + i); if (a >= 0) to.set(a, id('bone_' + Math.min(36, 32 + i))); }); for (let i = 0; i < S.n * 4; i++) if (to.has(S.idx[i])) S.idx[i] = to.get(S.idx[i]);
    BEASTS.tidy(S, 'tripoRoot', ['tripo1_Left_Limb_0', 'bone_32'], 'tripoSpine_0', ['tripo1_Left_Limb_4', 'bone_36', 'tripo0_Left_Limb_4', 'tripo0_Right_Limb_4']); return to.size; },
  stride: 1.3, strideV: 0.36, duty: 0.64, dutyRun: 0.4, trot: 2.6, run: 6, lift: 0.17, liftRun: 0.34, push: 1.3, turn: 0.75, turnRun: 1.1, girth: 1.15,
  walkOff: [0, -0.12, 0.5, 0.38], trotOff: [0, -0.04, 0.5, 0.46], gallop: [0, 0.5, 0.9, 0.42], rock: 0.4, flex: 0.02, waddle: 0.028, bow: 0.15, bowFront: 0.2, belly: 1.15, lieFront: 0.32, lieHind: 0.68, rear: 0.3, mid: 1.6, dip: 0.05,
  neckDown: 1.15, crouch: 0.04, stretch: 0.3, tuck: 0.3, tailSway: 0.13, toe: 0.7, tilt: 0.3};
const LINES = {camel: ['She has eyelashes for two. The sand has never once got in.', 'She chews sideways and looks past you, at a dune she knew when it was small.'], camelcalf: ['The calf is all legs. It has not decided yet which one goes first.']};
const FOLK = [{h: HI, name: 'The old camel', kind: 'camel', at: [0, 0]}, {h: 2.25, name: 'A camel', kind: 'camel', at: [4, 3]}, {h: 1.3, name: 'A camel calf', kind: 'camelcalf', at: [-2.4, 3]}];
const groan = (it, k = 1) => { if (!window.WILD || !AC) return; const d = BEASTS.dest(it, 0.45, 34); if (d) WILD.say('cow', d, k > 1 ? 0.92 : 0.68); };

function hatch() {
  const B = BEASTS; Object.assign(B.DAYS, {camel: [['roam', 7, 18], ['eat', 3, 11], ['look', 3, 6], ['lie', 2.5, 26], ['call', 0.8, 4.5]], camelcalf: [['roam', 5, 7], ['eat', 2, 7], ['look', 2, 4], ['romp', 3, 6], ['lie', 1, 14], ['call', 0.8, 4]]});
  const post = [...(DESERTS.palms || []).map(p => [p[0], p[1], 0.4]), [D.tent[0], D.tent[1], 2.8], [D.arch[0] - 5.1, D.arch[1], 1.8], [D.arch[0] + 5.1, D.arch[1], 1.8], [21, 86, 2.2], [-25, 118, 3], [D.door[0], D.door[1], 1.4]]; let lead = null;
  (KIND.camel || []).forEach((g, i) => { const f = FOLK[i], h = B.join(g, CM.RIG, f.kind, i ? 4 : 14, i ? 1.15 : 1.05, f.h / HI, post); if (!h) return; h.long = true; h.voice = groan;
    if (i) { h.kin = lead; h.ma = lead; h.near = i === 1 ? 3.2 : 2.2; } else lead = h; CM.all.push(h);
    const n = named.find(q => q.g === g); let at = 0; n.r = 1.3 + h.it.o.girth; if (f.kind === 'camel') MOUNTS.add(h, {name: f.name, camel: true, n, need: 2, seat: CM.SEAT * f.h / HI, slow: 3.2, fast: 9, voice: () => groan(h.it), pet: LINES.camel}); else n.use = () => { say(n.name, LINES.camelcalf[at++ % 1], 5000); B.choose(h, 'look'); groan(h.it, 1.6); }; });
  if (Q.has('camel')) { me.x = HOME[0] + 6; me.z = HOME[1] - 5; me.yaw = Math.atan2(me.x - HOME[0], me.z - HOME[1]); }
}
CM.SEAT = 2.6;
let asked = false, clock0 = 0;
CM.tick = dt => {
  if (!asked) { if (worldReady && !cover && window.LATECOMERS && window.DESERTS && DESERTS.ready && BEASTS.join && window.MOUNTS && MOUNTS.add && ((clock0 += dt) > 16 || Q.has('camel') || Math.hypot(me.x - HOME[0], me.z - HOME[1]) < 62)) { asked = true;
    LATECOMERS('camel', FOLK.map((f, i) => ({h: f.h, name: f.name, r: 200 + i * 60, at: [HOME[0] + f.at[0], HOME[1] + f.at[1]]}))).then(ok => { if (ok) hatch(); }).catch(e => { CM.err = e.stack; console.warn('camels', e); }); } return; }
  const lead = CM.all[0]; if (lead) for (const h of CM.all) if (h !== lead) h.ma = lead.ridden || h.ridden || Math.hypot(lead.it.x - h.it.x, lead.it.z - h.it.z) > 26 ? null : h.kin;      // they follow the old one, but not out of the desert with you on her back
};
})();
