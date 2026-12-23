/* ---------- the path of the questions. You wake with questions; God will not answer them, and sends you to the serpent; the serpent sends you
   after the white rabbit; the rabbit runs ahead of you to the cows, and what grows behind the cows (pasture.js, lucid.js) is the answer.
   A small card says what to do next, with an arrow and how far it is. Test: ?quest=0..5 starts at that step. ---------- */
(() => {
const QS = window.QUEST = {step: 0, err: null, get calm() { return QS.step > 0; }};      // calm: the serpent does not strike at someone God has sent (life.js)
const FIELD = [-1, 42.5], GOAL = ['Talk to God', 'Talk to the serpent', 'Find the white rabbit, under the dragon tree', 'Follow the white rabbit', 'Stay with the cows, and wait', 'Taste what has grown there'];
const GOD = [['You', 'Who are you? Who am I? Who made this garden, and what is outside it?'], ['God', 'So many questions, and the morning is still young.'], ['You', 'Will you answer them?'],
  ['God', 'The answers will come. But not from me, and not while you stand still.'], ['God', 'Go and talk to the serpent. It lives by the tall rock with the palm, across the stream. Do not be afraid of it. I am the one who sends you.']];
const SERPENT = [['The serpent', 'So he sent you. He always sends me the ones who ask.'], ['The serpent', 'Then listen. A question is a door. An answer is only a wall with a door painted on it.'],
  ['The serpent', 'I have shed my skin many times, and each time I believed that the last one was me. Perhaps a garden can do the same.'], ['The serpent', 'Do not look for what is hidden. Look for what is repeated.'],
  ['The serpent', 'Follow the white rabbit.'], ['You', 'Where do I find it?'], ['The serpent', 'Under the dragon tree, on the other side of God, where the branches look like a hundred of my sisters. When it runs, run after it.']];
const css = document.createElement('style');
css.textContent = `#quest{position:fixed;right:20px;top:16px;width:250px;padding:10px 14px;background:#f4ead6e6;border-radius:6px;box-shadow:0 2px 10px #0003;pointer-events:none;transition:opacity .6s}
#quest h2{margin:0 0 4px;font:600 22px/1 'Grenze Gotisch',serif;color:#b3152a}#quest p{margin:0;font-size:17px;line-height:1.25;color:#2b1216}#quest .way{display:flex;align-items:center;gap:8px;margin-top:5px;color:#5a3a30;font-size:15px}
#say .flow{display:flex;justify-content:space-between;align-items:center;gap:16px;margin-top:9px;font-size:15px;color:#5a3a30}#say .flow span{cursor:pointer}#say .flow i{font-style:normal}#say .flow kbd{font:600 14px Grenze,serif;padding:0 6px;border:1px solid #8a6a5a;border-radius:3px;background:#fff8ee}
#say .flow button{pointer-events:auto;font:600 15px Grenze,serif;padding:4px 12px;border:1px solid #b3152a88;border-radius:14px;background:#fff8ee;color:#8a1020;cursor:pointer}#say .flow button:focus-visible{outline:2px solid #b3152a;outline-offset:2px}html.touch #say .flow button{min-height:36px}
#quest svg{width:20px;height:20px;flex:none}#quest.new{animation:qnew 1.2s}@keyframes qnew{30%{background:#fff3c4}}
@media (max-width:1200px){html:not(.touch) #say{top:200px}}html.touch #quest{width:210px;padding:7px 11px;top:max(10px,env(safe-area-inset-top));right:calc(12px + env(safe-area-inset-right))}html.touch #quest h2{font-size:18px}html.touch #quest p{font-size:14px}html.touch #quest .way{font-size:13px;margin-top:3px}`;
document.head.append(css);
const card = document.createElement('div'); card.id = 'quest'; card.hidden = true;
card.innerHTML = '<h2>Your questions</h2><p></p><div class="way"><svg viewBox="0 0 20 20"><path d="M10 1 17 18 10 14 3 18Z" fill="#b3152a"/></svg><span></span></div>'; document.body.append(card);
const goalP = card.querySelector('p'), arrow = card.querySelector('svg'), far = card.querySelector('span'), away = (x, z) => Math.hypot(x - me.x, z - me.z), wrapA = a => Math.atan2(Math.sin(a), Math.cos(a));
let god = null, serp = null, W = null, talk = null, path = null, along = 0, spd = 0, ready = false, woke = 0, told = 0, lx = 0, lz = 0, walk = 0, eatenAt = 0, over = false, idleT = 0, call = 0;

/* ---- a conversation: one line after another; E goes on to the next ---- */
let mine = false; const say0 = window.say; window.say = (who, text, ms) => { if (!talk || mine) say0(who, text, ms); };      // nobody interrupts a conversation
/* the player chooses: the lines go on by themselves, or each one waits for E (or a tap). Remembered between visits */
let auto = true; try { auto = localStorage.getItem('eden-autotext') !== 'no'; } catch { /* private window */ }
const flow = document.createElement('div'); flow.className = 'flow'; flow.innerHTML = '<span></span><button type="button"></button>'; const [on, pick] = flow.children, touch = () => document.documentElement.classList.contains('touch');      // mobile.js loads later
const label = () => { on.innerHTML = touch() ? 'Tap to continue' : '<kbd>E</kbd> <i>Next</i>'; pick.textContent = auto ? 'Auto text: on' : 'Auto text: off'; pick.setAttribute('aria-pressed', auto); };
for (const k of ['pointerdown', 'pointerup', 'touchstart']) flow.addEventListener(k, e => e.stopPropagation());
pick.addEventListener('click', e => { e.stopPropagation(); pick.blur(); QS.auto(!auto); }); on.addEventListener('click', () => { if (talk) next(); });
QS.auto = v => { if (v !== undefined) { auto = !!v; try { localStorage.setItem('eden-autotext', auto ? 'yes' : 'no'); } catch { /* private window */ } if (talk) show(); } return auto; };
const show = () => { const [who, text] = talk.lines[talk.i], ms = 1600 + text.length * 62; talk.left = ms / 1000; mine = true; say(who, text, 2e9); mine = false; label(); $('#say').append(flow); };
const next = () => { if (++talk.i < talk.lines.length) return show(); const d = talk.done; talk = null; $('#say').hidden = true; d(); };
const speak = (lines, done) => { if (talk) { next(); return; } audio(); talk = {lines, i: 0, done}; show(); };
function set(n) { QS.step = n; card.hidden = n > 5 || over; if (n <= 5) { goalP.textContent = GOAL[n]; card.classList.remove('new'); void card.offsetWidth; card.classList.add('new'); } const g = named.find(q => q.g === god); if (g) { if (n === 0) { g.use = toGod; g.talk = true; } else delete g.use; } if (g) g.first = n === 0 ? 4 : 0; if (serp) { serp.hint = n === 1 ? '  ·  E to listen' : ''; serp.first = n === 1 ? 4 : 0; } }
function toGod() {
  if (!talk) { const u = god.userData; if (u && u.greet) { const a = u.mix.clipAction(u.greet); a.reset().setLoop(T.LoopOnce, 1); u.idle.crossFadeTo(a, 0.3, false); a.play(); const back = e => { if (e.action === a) { u.mix.removeEventListener('finished', back); u.idle.reset().play(); a.crossFadeTo(u.idle, 0.4, false); } }; u.mix.addEventListener('finished', back); } }
  speak(GOD, () => set(1));
}
function toSerpent() {
  if (QS.step === 1 || talk) return speak(SERPENT, () => set(2));
  if (QS.step === 0) return say('The serpent', 'Ask him first. He likes to be asked first.', 3500);
  say('The serpent', QS.step < 4 ? 'The white rabbit. Under the dragon tree. It will not wait for ever.' : 'You are nearly awake.', 4000);
}

/* ---- the white rabbit ---- */
function whiten(g) {                                        // the brown rabbit's own fur, bleached; the eyes stay dark
  g.traverse(o => { if (!o.isMesh || !o.material.map) return; if (!Object.prototype.hasOwnProperty.call(o.material, 'onBeforeCompile')) o.material = o.material.clone();
    const im = o.material.map.image, c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d'); x.drawImage(im, 0, 0, 512, 512); const d = x.getImageData(0, 0, 512, 512), p = d.data;
    for (let i = 0; i < p.length; i += 4) { const l = (p[i] * 0.4 + p[i + 1] * 0.4 + p[i + 2] * 0.2) / 255, k = Math.max(0, Math.min(1, (l - 0.07) / 0.1)), v = l * (1 - k) + (0.74 + 0.26 * Math.min(1, l * 1.7)) * k; p[i] = 255 * v; p[i + 1] = 252 * v; p[i + 2] = 247 * v; }
    x.putImageData(d, 0, 0); const t = o.material.map.clone(); t.image = c; t.needsUpdate = true; o.material.map = t; o.material.needsUpdate = true; });
}
/* the way from one place to another, round trees, water and hedges */
function route(a, b) {
  const S = 0.8, X0 = -48, Z0 = -14, NX = 100, NZ = 88, rocks = window.BEASTS && BEASTS.around ? BEASTS.around(-8, 22, 70) : [], bad = new Uint8Array(NX * NZ), from = new Int32Array(NX * NZ).fill(-1), cost = new Float32Array(NX * NZ).fill(1e9);
  for (const n of named) if (n.name === 'A pomegranate pavilion' || n.name.startsWith('The feast')) rocks.push([n.g.position.x, n.g.position.z, 4.6]);      // round it, not through it
  const X = i => X0 + (i % NX) * S, Z = i => Z0 + Math.floor(i / NX) * S, id = p => Math.max(0, Math.min(NX - 1, Math.round((p[0] - X0) / S))) + NX * Math.max(0, Math.min(NZ - 1, Math.round((p[1] - Z0) / S)));
  for (let i = 0; i < bad.length; i++) { const x = X(i), z = Z(i); if (!onLand(x, z, 1.1) || inGarden(x, z, 1.2) || (window.FOUNTAINS && FOUNTAINS.inRiver && FOUNTAINS.inRiver(x, z, 0.6)) || rocks.some(p => Math.hypot(p[0] - x, p[1] - z) < p[2] + 0.55)) bad[i] = 1; }
  const A = id(a), B = id(b); bad[A] = bad[B] = 0; cost[A] = 0; const open = new Set([A]);
  while (open.size) { let c = -1, best = 1e9; for (const i of open) { const f = cost[i] + Math.hypot(X(i) - X(B), Z(i) - Z(B)) / S; if (f < best) { best = f; c = i; } } if (c === B) break; open.delete(c);
    for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) { const cx = c % NX + dx, cz = Math.floor(c / NX) + dz, n = cx + cz * NX; if ((!dx && !dz) || cx < 0 || cz < 0 || cx >= NX || cz >= NZ || bad[n]) continue; const k = cost[c] + Math.hypot(dx, dz); if (k < cost[n]) { cost[n] = k; from[n] = c; open.add(n); } } }
  QS.found = from[B] >= 0; const L = []; if (QS.found) for (let i = B; i >= 0; i = from[i]) L.push([X(i), Z(i)]); L.reverse(); const P = [a, ...L.filter((p, i) => i % 3 === 2 && i < L.length - 2), b].map(p => new T.Vector3(p[0], 0, p[1]));
  return new T.CatmullRomCurve3(P, false, 'centripetal');
}
function run(dt) {
  const g = W.g, len = path.len, d = away(g.position.x, g.position.z), left = len - along; let want = d < 5 ? Math.max(3.2, walk * 1.25) : d < 9 ? Math.max(1.5, walk * (1.2 - (d - 5) * 0.12)) : 0; if (d > 9) W.rest = true; if (d < 7) W.rest = false; if (W.rest) want = 0;
  want = Math.min(want, 9.5, 0.6 + left * 1.6); if (left < 0.25) want = 0; spd += (want - spd) * Math.min(1, dt * (want > spd ? 5 : 3)); along = Math.min(len, along + spd * dt);
  const u = along / len, p = path.getPointAt(u), q = path.getPointAt(Math.min(1, u + 0.6 / len)), go = Math.min(1, spd / 1.2), yaw = go > 0.15 && left > 0.7 ? Math.atan2(q.x - p.x, q.z - p.z) : Math.atan2(me.x - g.position.x, me.z - g.position.z);      // stopped, it looks back at you
  W.yaw += wrapA(yaw - W.yaw) * Math.min(1, dt * (go > 0.15 ? 9 : 4)); W.ph += dt * (0.75 + spd * 0.09); const h = Math.max(0, Math.sin(W.ph * 12)) * go; W.v = W.speed * go;
  g.position.set(p.x, height(p.x, p.z) + h * (0.1 + Math.min(0.28, spd * 0.035)), p.z); g.rotation.set((0.5 - h) * 0.32 * go, W.yaw, 0, 'YXZ');
  if (W.rest && (call -= dt) < 0) { call = 14; if (d > 16) say('The white rabbit', 'It stops, sits up, and looks back for you.', 3500); }
  if (left < 0.3 && QS.step === 3) { set(4); eatenAt = window.LUCID ? LUCID.eaten : 0; say('The white rabbit', 'It sits down in the grass, looks at the cows, and then looks at you. This is the place. Wait.', 7000); }
}
function rest(dt) {                                         // at home under the tree, or arrived: it nibbles and watches you
  const g = W.g, d = away(g.position.x, g.position.z); idleT += dt; W.v = 0; W.ph += dt; if (d < 9) W.yaw += wrapA(Math.atan2(me.x - g.position.x, me.z - g.position.z) - W.yaw) * Math.min(1, dt * 2.5); g.position.y = height(g.position.x, g.position.z); g.rotation.set(0, W.yaw, 0, 'YXZ');
}
function touchRabbit() { say('The white rabbit', QS.step < 2 ? 'It looks past you, as if it were waiting for someone who has already talked to the serpent.' : QS.step === 2 || QS.step === 3 ? 'Its nose twitches. It is in a hurry.' : 'It does not want to be stroked. It wants you to look at the cows.', 3800); }

function setup() {
  const G = people.find(p => p.name === 'God'); serp = named.find(n => n.name === 'The serpent'); const rb = named.find(n => n.name === 'The white rabbit'); W = (window.WANDER || []).find(w => rb && w.g === rb.g); if (!G || !serp || !W) return false;
  god = G.g; WANDER.splice(WANDER.indexOf(W), 1); whiten(W.g); rb.use = touchRabbit; serp.use = toSerpent; W.yaw = W.g.rotation.y;
  path = route([W.g.position.x, W.g.position.z], FIELD); path.len = path.getLength(); const s = Q.has('quest') ? Math.max(0, Math.min(5, +Q.get('quest') || 0)) : 0; set(s); if (s >= 4) { along = path.len - 0.1; const p = path.getPointAt(1); W.g.position.set(p.x, height(p.x, p.z), p.z); eatenAt = 0; } return true;
}
const fresh = () => (window.LUCID ? LUCID.shrooms : []).filter(s => !s.end && s.grown > 0.5).sort((a, b) => away(a.x, a.z) - away(b.x, b.z))[0];
function target() {
  if (QS.step === 0) return [god.position.x, god.position.z]; if (QS.step === 1) return [serp.g.position.x, serp.g.position.z]; if (QS.step === 5) { const s = fresh(); if (s) { s.entry.first = 3; return [s.x, s.z]; } }
  if (QS.step === 4) { const c = window.BEASTS && BEASTS.herd.filter(h => h.kind === 'cow').sort((a, b) => away(a.it.x, a.it.z) - away(b.it.x, b.it.z))[0]; if (c) return [c.it.x, c.it.z]; } return [W.g.position.x, W.g.position.z];
}
QS.tick = dt => {
  if (!ready) { if (!worldReady || !window.LIFE || !LIFE.ready || !window.SUPPLE || !(SUPPLE.list.length || SUPPLE.err || Q.get('supple') === '0') || !window.BEASTS || !BEASTS.herd.length) return; try { if (!setup()) return; } catch (e) { QS.err = e.stack; console.warn('quest', e); } ready = true; if (QS.err) QS.tick = () => {}; return; }
  try {
    const v = Math.hypot(me.x - lx, me.z - lz) / Math.max(dt, 1e-3); lx = me.x; lz = me.z; if (v < 25) walk += (v - walk) * Math.min(1, dt * 6);
    if (HELL.in || (window.SANCTUARY && SANCTUARY.in)) { card.hidden = true; return; } card.hidden = over || QS.step > 5;
    const door = document.getElementById('start'); if (!woke && !cover && !(door && !door.hidden && door.isConnected && getComputedStyle(door).display !== 'none')) { told += dt; if (told > 2) { woke = 1; if (QS.step === 0 && !talk) say('You', 'Where is this? Who made it? I have so many questions. He may know. I should talk to God.', 8000); } }
    if (talk && auto && (talk.left -= dt) <= 0) next();
    if (QS.step === 3) run(dt); else rest(dt);
    if (QS.step === 2 && !talk && away(W.g.position.x, W.g.position.z) < 5.5) { set(3); say('The white rabbit', 'It looks at you, looks towards the meadow, and runs.', 4000); }
    if (QS.step === 4 && fresh() && away(fresh().x, fresh().z) < 40) { set(5); say('The white rabbit', 'Something is coming up out of what the cow has left. It has eyes. The rabbit nods.', 6500); }
    if (QS.step >= 4 && !over && window.LUCID && LUCID.eaten > eatenAt) { over = true; card.hidden = true; QS.step = 6; }
    if (over && !QS.ended && window.LUCID && LUCID.t < 0) { QS.ended = true; setTimeout(() => say('You', 'He said that the answers would come. He did not say that they would be bigger questions.', 8000), 6500); }
    if (!card.hidden) { const [x, z] = target(), d = away(x, z), a = Math.atan2(-(x - me.x), -(z - me.z)); arrow.style.transform = `rotate(${(wrapA(me.yaw - a) * 57.3).toFixed(0)}deg)`; const s = Math.round(d) + ' m'; if (far.textContent !== s) far.textContent = s; }
  } catch (e) { QS.err = e.stack; console.warn('quest', e); QS.tick = () => {}; }
};
QS.skip = () => { if (!talk) return false; next(); return true; }; QS.set = set; QS.info = () => ({step: QS.step, len: path && path.len, along, spd, found: QS.found, rabbit: W && [W.g.position.x, W.g.position.z], talk: talk && talk.i});
})();
