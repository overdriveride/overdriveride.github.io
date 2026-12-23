/* ---------- the fall, and the hidden owls (the dark plan: God's warnings and the expulsion; step 4, the owl hunt).
   At six fruit God warns you, at seven he turns to watch you and warns you again. At eight he comes to you: the light goes out, the
   gates of Eden close behind you, and you wake in hell with the Prince already hungry. The way back opens only when hell is done with you.
   Seven owls are hidden about the garden. By day they are only small brown birds in odd places; in the dark their eyes shine.
   Find all seven (E) and something is shown to you. ---------- */
(() => {
const FL = window.FALL = {};
let lastSin = 0, warned = {}, god = null, seq = null;
const flash = document.createElement('div');
flash.style.cssText = 'position:fixed;inset:0;background:#fff8e6;opacity:0;pointer-events:none;z-index:30;transition:opacity .25s';
document.body.append(flash);
function rumble(k = 1) { if (typeof AC === 'undefined' || !AC) return; const t = AC.currentTime, d = out(0.9 * k);
  const o = AC.createOscillator(), g = AC.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(48, t); o.frequency.exponentialRampToValueAtTime(30, t + 3);
  const f = AC.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 160; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.5, t + 0.3); g.gain.exponentialRampToValueAtTime(0.0001, t + 3.2);
  o.connect(f); f.connect(g); g.connect(d); o.start(t); o.stop(t + 3.4); hiss(t, 2.5, 120, 0.6, 0.5, d); }
function faceGod(on) { if (!god) return; god.face = on; }
function warn(n) {
  audio(); rumble(n === 7 ? 1 : 0.6); faceGod(true); setTimeout(() => faceGod(false), 9000);
  flash.style.background = '#000'; flash.style.opacity = 0.55; setTimeout(() => flash.style.opacity = 0, 350);
  if (n === 6) say('God', 'Six. Can you not see the garden going dark around you? I made it for you, not for your hunger. Stop now.', 7000);
  else say('God', 'Seven. One more and you will not stay here. Look at me. One more.', 7000);
}
function expel() {
  if (seq) return;
  audio(); rumble(1.3);
  seq = {t: 0};
  if (god) { god.saved = {p: god.g.position.clone(), r: god.g.rotation.y}; const x = me.x - Math.sin(me.yaw) * 3.2, z = me.z - Math.cos(me.yaw) * 3.2; god.g.position.set(x, height(x, z), z); god.g.rotation.y = Math.atan2(me.x - x, me.z - z); }
  say('God', 'Eight. Go. Out of my garden.', 4000);
  setTimeout(() => { flash.style.background = '#fff8e6'; flash.style.opacity = 1; rumble(1); }, 2600);
  setTimeout(() => { $('#fade').style.transition = 'none'; $('#fade').style.opacity = 1; flash.style.opacity = 0;
    if (window.CLOSED) say('The gates of Eden', 'The light goes out.', 4500); else say('The gates of Eden', 'The light goes out. Behind you the gates of Eden close, and there is no handle on this side.', 5000); }, 3400);
  setTimeout(() => {
    if (god && god.saved) { god.g.position.copy(god.saved.p); god.g.rotation.y = god.saved.r; }
    if (window.CLOSED) {                                  // hell is closed: God gives the morning back, and you begin again
      GAME.setSin(0); lastSin = 0; warned = {}; me.x = 0; me.z = 15; me.yaw = 0; me.pitch = -0.04; if (U && U.riding) toggleRide();
      $('#fade').style.transition = ''; $('#fade').style.opacity = 0; seq = null;
      setTimeout(() => say('God', 'Even hell is shut tonight. So I give you back the morning, and your hunger with it. Do better.', 8000), 900); return; }
    FL.expelled = true; goHell(true, true); if (window.GAME && GAME.startHunt) GAME.startHunt();
    $('#fade').style.opacity = 1; setTimeout(() => { $('#fade').style.transition = ''; $('#fade').style.opacity = 0; }, 400);
    setTimeout(() => say('Hell', 'You were thrown out of paradise, heavy with everything you ate. The Prince has smelled you already. Find the crack of daylight.', 7000), 1200);
    seq = null;
  }, 8400);
}

/* ---- the owls ---- */
const KEY = 'eden.owls';
const found = new Set((() => { try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { return []; } })());
const OWLS = [];
let eyeTex = null;
function hoot(k = 1, when = 0) { if (typeof AC === 'undefined' || !AC) return; const t = AC.currentTime + when, d = out(0.35 * k); if (window.WILD && WILD.say('owl', d, 1, t)) return;
  for (const [s, f, l] of [[0, 420, 0.22], [0.32, 400, 0.5]]) { const o = AC.createOscillator(), g = AC.createGain(); o.frequency.setValueAtTime(f, t + s); o.frequency.linearRampToValueAtTime(f * 0.9, t + s + l);
    g.gain.setValueAtTime(0.0001, t + s); g.gain.exponentialRampToValueAtTime(0.3, t + s + 0.05); g.gain.exponentialRampToValueAtTime(0.0001, t + s + l); o.connect(g); g.connect(d); o.start(t + s); o.stop(t + s + l + 0.05); } }
function setupOwls() {
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,255,220,1)'); gr.addColorStop(0.25, 'rgba(255,210,80,0.8)'); gr.addColorStop(1, 'rgba(255,180,40,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); eyeTex = new T.CanvasTexture(c);
  let id = 0;
  for (const n of named) if (n.name === 'A hidden owl') {
    const o = {id: id++, n, eyes: []};
    const box = new T.Box3().setFromObject(n.g), h = box.max.y - box.min.y;
    for (const s of [-1, 1]) { const e = new T.Sprite(new T.SpriteMaterial({map: eyeTex, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending, fog: false}));
      e.scale.setScalar(h * 0.32); e.position.set(s * h * 0.13, box.max.y - n.g.position.y - h * 0.22, h * 0.24); n.g.add(e); o.eyes.push(e); }
    n.r = 1.6; n.use = () => findOwl(o);
    if (found.has(o.id)) n.name = 'An owl you found';
    OWLS.push(o);
  }
}
function findOwl(o) {
  audio(); hoot(1);
  if (found.has(o.id)) { say('An owl you found', 'It blinks at you, slowly. You have met before.', 3000); return; }
  found.add(o.id); o.n.name = 'An owl you found'; try { localStorage.setItem(KEY, JSON.stringify([...found])); } catch (e) {}
  const k = found.size;
  if (k < OWLS.length) say('A hidden owl', `It was watching you all along. ${k} of ${OWLS.length} owls found.`, 4000);
  else { say('The parliament of owls', 'Seven owls, and every one of them has seen everything that happened in this garden. Now they turn their heads together, all at once, towards the fountain, and the great owl in its eye looks back at you.<br><small>Secret ending found.</small>', 10000);
    for (let i = 0; i < 7; i++) hoot(0.6, i * 0.45); FL.parliament = 2; }
}

let ready = false;
FL.tick = (dt, t) => {
  if (!ready) { if (!window.GAME || !GAME.ready || !window.DAYNIGHT) return; ready = true; lastSin = GAME.sin;
    const gn = named.find(n => n.name === 'God'); if (gn) god = {g: gn.g, face: false, yaw0: gn.g.rotation.y}; setupOwls(); if (Q.has('expel')) { GAME.setSin(8); setTimeout(expel, 1500); } }   // ?expel: test
  const sin = GAME.sin;
  if (sin === 0) { warned = {}; FL.expelled = false; }
  if (!HELL.in && sin > lastSin) { if (sin === 6 && !warned[6]) { warned[6] = 1; warn(6); } else if (sin === 7 && !warned[7]) { warned[7] = 1; warn(7); } else if (sin >= 8) expel(); }
  lastSin = sin;
  if (god && !seq && !HELL.in) { const want = god.face ? Math.atan2(me.x - god.g.position.x, me.z - god.g.position.z) : god.yaw0;
    let d = want - god.g.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); god.g.rotation.y += d * Math.min(1, dt * 2); }
  // owls' eyes: only in the dark (or for someone who has sinned)
  if (!HELL.in) { const k = Math.min(1, DAYNIGHT.night + DAYNIGHT.dark * 0.8) * (FL.parliament ? 1.6 : 1);
    for (const o of OWLS) for (const e of o.eyes) e.material.opacity = Math.min(1, k * (0.85 + 0.15 * Math.sin(t * 2 + o.id))) * (Math.sin(t * 0.37 + o.id * 2) > 0.97 ? 0 : 1); }   // and now and then they blink
};
})();
