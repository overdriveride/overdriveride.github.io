/* ---------- the phone version: on a touch screen, a thumbstick to walk (or steer the unicorn), drag anywhere else to look,
   buttons for the keys, a lighter renderer, and a smaller layout. Nothing changes on a computer.
   ?touch forces it on for testing. Loaded after the page's main script and uses its globals. ---------- */
(() => {
const touch = Q.has('touch') || matchMedia('(pointer: coarse)').matches || ('ontouchstart' in window && navigator.maxTouchPoints > 0);
if (!touch) return;
const MB = window.MOBILE = {on: true, lookK: 2};
document.documentElement.classList.add('touch');

/* ---- a lighter renderer: fewer pixels, no shadows, a shorter view ---- */
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.25));
renderer.shadowMap.enabled = false;
const fixShadows = () => edenScene.traverse(o => { if (o.isMesh && o.material) [].concat(o.material).forEach(m => m.needsUpdate = true); });
setTimeout(fixShadows, 100); setTimeout(fixShadows, 4000); setTimeout(fixShadows, 12000);   // models arrive over time
// (the view distance stays: the sky dome sits far out)
if (edenScene.fog) { edenScene.fog.near = 45; edenScene.fog.far = 190; }

/* ---- layout ---- */
const css = document.createElement('style');
css.textContent = `
html.touch #help{display:none}
html.touch #sin,html.touch #title,html.touch #near,html.touch #say,html.touch #tips{pointer-events:none}   /* look-drags pass through the boxes to the view */
html.touch #title{font-size:24px;top:max(10px,env(safe-area-inset-top));left:14px}
html.touch #sin{transform:scale(.72);transform-origin:top right}
html.touch #near{bottom:auto;top:20%;font-size:15px}
html.touch #say{top:auto;bottom:calc(150px + env(safe-area-inset-bottom));font-size:15px;max-width:86vw;padding:9px 13px}
#stick{position:fixed;left:calc(18px + env(safe-area-inset-left));bottom:calc(18px + env(safe-area-inset-bottom));width:130px;height:130px;border-radius:50%;
  background:radial-gradient(circle,#f4ead655 0,#f4ead630 60%,#f4ead618 100%);border:2px solid #f4ead6aa;touch-action:none;z-index:50}
#stick i{position:absolute;left:50%;top:50%;width:54px;height:54px;margin:-27px 0 0 -27px;border-radius:50%;background:#f4ead6e6;box-shadow:0 2px 8px #0005}
#pad{position:fixed;right:calc(14px + env(safe-area-inset-right));bottom:calc(16px + env(safe-area-inset-bottom));display:grid;grid-template-columns:repeat(3,58px);gap:10px;z-index:50;touch-action:none}
#pad button{width:58px;height:58px;border-radius:50%;border:2px solid #f4ead6cc;background:#2b1216b8;color:#f4ead6;font:600 13px/1.05 Grenze,serif;padding:0;touch-action:none;user-select:none;-webkit-user-select:none}
#pad button.hot{box-shadow:0 0 0 3px #f4ead6,0 0 22px 6px #e9a7a0;animation:hotpulse 1.4s ease-in-out infinite}
@keyframes hotpulse{50%{transform:scale(1.08)}}
#pad button.big{grid-column:3;grid-row:2/4;height:126px;border-radius:30px;font-size:16px;background:#b3152ad0}
#pad button:active,#pad button.down{background:#b3152a}
#pad button[hidden]{visibility:hidden;display:block}
#tips{position:fixed;left:50%;top:calc(52px + env(safe-area-inset-top));transform:translateX(-50%);max-width:88vw;padding:8px 14px;background:#f4ead6ee;border-radius:8px;font-size:14px;text-align:center;z-index:51;box-shadow:0 2px 10px #0004}
`;
document.head.appendChild(css);

/* ---- the thumbstick: maps to the walking keys; pushed to the rim, it runs (or gallops) ---- */
const stick = document.createElement('div'); stick.id = 'stick'; stick.innerHTML = '<i></i>'; document.body.appendChild(stick);
const knob = stick.firstChild; let sid = null;
const setDir = (dx, dy) => {                               // dx, dy in -1..1, up is -1
  const m = Math.hypot(dx, dy);
  keys.KeyW = dy < -0.3; keys.KeyS = dy > 0.45; keys.KeyA = dx < -0.35; keys.KeyD = dx > 0.35;
  keys.ShiftLeft = m > 0.92 && dy < -0.3;
  knob.style.transform = `translate(${dx * 38}px,${dy * 38}px)`;
};
const stickMove = e => {
  const r = stick.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  let dx = (e.clientX - cx) / (r.width / 2), dy = (e.clientY - cy) / (r.height / 2);
  if (sideways) [dx, dy] = [dy, -dx];                      // the picture is turned a quarter: so are the thumb's directions const m = Math.hypot(dx, dy); if (m > 1) { dx /= m; dy /= m; }
  setDir(dx, dy);
};
stick.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); sid = e.pointerId; stick.setPointerCapture(sid); stickMove(e); audio(); });
stick.addEventListener('pointermove', e => { if (e.pointerId === sid) stickMove(e); });
const stickUp = e => { if (e.pointerId !== sid) return; sid = null; setDir(0, 0); };
stick.addEventListener('pointerup', stickUp); stick.addEventListener('pointercancel', stickUp);

/* ---- the buttons: each presses its key while held, so holding works where the game wants it (prying, diving) ---- */
const press = (code, down) => document.body.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', {code, key: code, bubbles: true}));
const pad = document.createElement('div'); pad.id = 'pad';
const BTN = [['KeyF', 'Pay<br>respects'], ['KeyR', 'Ride'], ['KeyE', 'Use', 'big'], ['Space', 'Dive'], ['Escape', 'Back'], ['KeyM', 'Hum']];
const btns = {};
for (const [code, label, cls] of BTN) {
  const b = document.createElement('button'); b.innerHTML = label; if (cls) b.className = cls; btns[code] = b;
  b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); b.setPointerCapture(e.pointerId); b.classList.add('down'); press(code, true); audio(); });
  const up = e => { if (!b.classList.contains('down')) return; b.classList.remove('down'); press(code, false); };
  b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); b.addEventListener('contextmenu', e => e.preventDefault());
  pad.appendChild(b);
}
document.body.appendChild(pad);

/* ---- show only the buttons that mean something right now ---- */
let tick = 0;
MB.tick = dt => {
  if (!drag && (keys.KeyW || keys.KeyS) && !(U && U.riding)) me.pitch += (-0.05 - me.pitch) * Math.min(1, dt * 1.2);   // walking, the view levels itself
  tick -= dt; if (tick > 0) return; tick = 0.25;
  const n = window.nearest || (typeof nearest !== 'undefined' ? nearest : null);
  const riding = U && U.riding, nearU = U && Math.hypot(me.x - U.x, me.z - U.z) < 5 && (U.pets || 0) >= 2;
  btns.KeyR.hidden = !(riding || nearU); btns.KeyR.innerHTML = riding ? 'Climb<br>down' : 'Ride';
  btns.KeyF.hidden = !(n && n.name === 'God');
  btns.Space.hidden = !(window.WATER && (WATER.swim || WATER.under || WATER.inGrotto || WATER.speedK < 1));
  btns.Escape.hidden = !document.getElementById('earthlens');
  btns.KeyM.hidden = !(window.GAME && GAME.hunt);
  const atU = n && U && n.g === U.g;
  btns.KeyE.innerHTML = riding ? 'Use' : atU ? 'Pet' : n ? (n.use ? 'Use' : 'Greet') : 'Use';
  btns.KeyR.classList.toggle('hot', !!nearU && !riding);      // it trusts you: the Ride button glows
};

/* ---- the hints name keyboard keys: on a phone, name its buttons instead (as the bike game's words()) ---- */
const WORDS = [
  [/W to go, A and D to turn, Shift to gallop, R to climb down\./, 'Push the thumbstick to go and turn, to its edge to gallop; Climb down to get off.'],
  [/Press R to climb on\./, 'Tap Ride to climb on.'], [/E to pet/, 'Pet'], [/R to ride/, 'Ride'], [/R to climb down/, 'Climb down'],
  [/[Pp]ress F to pay respects/, 'press Pay respects'], [/[Pp]ress M to hum/, 'press Hum to hum'], [/[Hh]old Space to dive/, 'hold Dive to dive'],
  [/\bEsc to /, 'Back to '],
  [/E to greet/, 'tap to greet'], [/F to pay respects/, 'Pay respects'], [/hold E to/, 'hold Use to'], [/\bE to /, 'Use to '],
  [/\bPress E\b/, 'Press Use'], [/\bE again\b/, 'Use again'], [/press E where/, 'press Use where']];
MB.words = v => { for (const [a, b] of WORDS) v = v.replace(a, b); return v; };   // lang.js rewords before it translates
const fix = el => { for (const t of el.querySelectorAll ? [el, ...el.querySelectorAll('*')] : [el]) for (const c of t.childNodes) if (c.nodeType === 3) {
  let v = c.nodeValue, w = v; for (const [a, b] of WORDS) w = w.replace(a, b); if (w !== v) c.nodeValue = w; } };
for (const id of ['near', 'say']) { const el = document.getElementById(id); if (el) { fix(el); new MutationObserver(() => fix(el)).observe(el, {childList: true, characterData: true, subtree: true}); } }

/* ---- a short first-time tip in place of the keyboard help ---- */
const tips = document.createElement('div'); tips.id = 'tips';
tips.innerHTML = 'Left thumb: walk (push to the edge to run). Drag anywhere to look. Tap someone, or press <b>Use</b>, to greet them or eat. Pet the unicorn twice and it lets you <b>Ride</b>.';
document.body.appendChild(tips); setTimeout(() => tips.remove(), 9000); addEventListener('pointerdown', () => tips.remove(), {once: true});

/* ---- turn the phone sideways, as the bike game does: held upright, a card asks for it ("or tap here, and the game turns itself").
   A tap goes fullscreen and holds the screen sideways where the browser allows; where it cannot (iPhones), the game turns its own
   picture a quarter turn and reads the fingers to match. Either sideways direction plays. ---- */
const turn = document.createElement('div'); turn.id = 'turn'; turn.hidden = true;
turn.innerHTML = '<i></i><div>Please turn your phone sideways</div><small>Eden is played with the phone held sideways, either way round. If it stays upright, check that the phone\'s rotation lock is off.</small>';
document.body.appendChild(turn);
const css2 = document.createElement('style');
css2.textContent = `html.sideways body{position:fixed;left:0;top:0;width:var(--long);height:var(--short);transform-origin:0 0;transform:translateX(var(--short)) rotate(90deg)}
#turn{position:fixed;inset:0;z-index:200;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:24px;text-align:center;padding:24px;
  background:#2b1216f4;color:#f4ead6;font:600 26px/1.3 'Grenze Gotisch',Grenze,serif;touch-action:none}
#turn[hidden]{display:none}
#turn i{width:60px;height:106px;border:4px solid #f4ead6;border-radius:14px;box-shadow:0 0 22px #e9a7a066;animation:turnleft 2.4s ease-in-out infinite}
#turn small{font:16px Grenze,serif;opacity:.85;max-width:22em}
@keyframes turnleft{0%,25%{transform:rotate(0)}60%,100%{transform:rotate(-90deg)}}`;
document.head.appendChild(css2);
let sideways = false, itself = false;
const wide = () => {                                       // the whole screen, sideways, where the browser allows it
  const el = document.documentElement; if (document.fullscreenElement || !el.requestFullscreen) return;
  Promise.resolve(el.requestFullscreen({navigationUI: 'hide'})).then(() => screen.orientation.lock('landscape')).catch(() => {});
};
MB.size = () => sideways ? [innerHeight, innerWidth] : [innerWidth, innerHeight];
MB.at = e => sideways ? [e.clientY, innerWidth - e.clientX] : [e.clientX, e.clientY];
MB.turned = () => sideways;
function look() {                                          // upright? turn the picture, or ask for the phone to be turned
  const W = innerWidth, H = innerHeight, page = document.documentElement;
  const side = H > W && itself, up = H > W && !side;
  if (side !== sideways) { sideways = side; page.classList.toggle('sideways', side); }
  for (const [k, v] of [['--long', H], ['--short', W]]) { if (side) page.style.setProperty(k, v + 'px'); else page.style.removeProperty(k); }
  turn.hidden = !up;
  resize();
}
turn.addEventListener('click', wide);                     // a tap only takes the whole screen; the player turns the phone
if (Q.has('turned')) itself = true;                       // test: as if tapped on a phone that cannot turn its screen
addEventListener('resize', look); addEventListener('orientationchange', look); look();
addEventListener('pointerdown', function first(e) {       // in landscape, the first tap also takes the whole screen
  if (e.target.closest && e.target.closest('#turn')) return;
  removeEventListener('pointerdown', first); if (innerWidth > innerHeight) wide();
});
})();
