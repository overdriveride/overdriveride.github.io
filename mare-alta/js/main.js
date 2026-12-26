import * as T from 'three';
import { Gfx, U } from './gfx.js';
import { World, SEA } from './world.js';
import { Actors } from './actors.js';
import { Sound } from './audio.js';
import { Sim, FACETS } from './sim.js';
import { ACTS, TOTAL, place, heading, actAt } from './track.js';
const $ = id => document.getElementById(id), q = new URLSearchParams(location.search), clamp = (v, a, b) => Math.min(b, Math.max(a, v)), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const store = { get: k => { try { return localStorage.getItem('mare.' + k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem('mare.' + k, v); } catch { /* private window */ } } };
const g = new Gfx($('view')), world = new World(g), actors = new Actors(g), sound = new Sound(), P = new T.Vector3(), L = new T.Vector3(), W = new T.Vector3();
let sim, mode = 'title', view = 0, time = 0, shake = 0, wall = 0, slow = 1, bolt = 4, told = {}, cam = { l: 6.7, y: 1.7, d: 5, roll: 0, fov: 60, look: 0 }, shot = 0, sayT = 0, tipT = 0;
const keys = new Set(), touch = { x: 0, brake: false, slide: false, flash: false }, once = { flash: false };

// --- input
addEventListener('keydown', e => { if (/SELECT|INPUT/.test(e.target.tagName) && e.code !== 'Escape') return; if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) { if (mode === 'play') e.preventDefault(); } if (e.repeat) return; keys.add(e.code); if (mode === 'play') { if (e.code === 'Space') once.flash = true; if (e.code === 'KeyC') { view = (view + 1) % 3; g.cut = true; } } if (e.code === 'KeyM') { sound.set(sound.on, !sound.music); tip(sound.music ? 'Música ligada' : 'Música desligada', 1.4); } if (e.code === 'KeyP' || e.code === 'Escape') mode === 'play' ? pause() : mode === 'pause' && resume(); if (e.code === 'Enter' && mode === 'title' && e.target.tagName !== 'BUTTON') play(); });
addEventListener('keyup', e => keys.delete(e.code)); addEventListener('blur', () => { keys.clear(); if (mode === 'play' && !q.has('test')) pause(); });
const stick = $('stick'); let sx = null; stick.addEventListener('pointerdown', e => { sx = e.clientX; stick.setPointerCapture(e.pointerId); }); stick.addEventListener('pointermove', e => { if (sx !== null) touch.x = clamp((e.clientX - sx) / 60, -1, 1); }); for (const n of ['pointerup', 'pointercancel']) stick.addEventListener(n, () => { sx = null; touch.x = 0; });
for (const [id, k] of [['tb', 'brake'], ['ts', 'slide']]) { $(id).addEventListener('pointerdown', () => { touch[k] = true; }); for (const n of ['pointerup', 'pointercancel', 'pointerleave']) $(id).addEventListener(n, () => { touch[k] = false; }); } $('tf').addEventListener('pointerdown', () => { once.flash = true; });
let steer = 0, padWas = false;
function input(dt) {
  const on = (...k) => k.some(c => keys.has(c)), pad = [...(navigator.getGamepads?.() || [])].find(Boolean); let x = (on('KeyD', 'ArrowRight') ? 1 : 0) - (on('KeyA', 'ArrowLeft') ? 1 : 0); steer += clamp(x - steer, -dt * (x ? 7 : 9), dt * (x ? 7 : 9)); x = steer + touch.x;
  const i = { x, gas: on('KeyW', 'ArrowUp') || !$('touch').hidden ? 1 : 0, brake: on('KeyS', 'ArrowDown') || touch.brake ? 1 : 0, slide: on('ShiftLeft', 'ShiftRight') || touch.slide, flash: once.flash }; once.flash = false;
  if (pad) { const a = pad.axes[0] || 0, b = n => pad.buttons[n]?.value || 0; if (Math.abs(a) > .12) i.x += a; if (b(7) > .1) i.gas = 1; if (b(6) > .1) i.brake = b(6); if (b(0) || b(5)) i.slide = true; const f = !!(b(2) || b(3)); if (f && !padWas) i.flash = true; padWas = f; } i.x = clamp(i.x, -1, 1); return i;
}
// --- words
function say(t, sec = 1.3, act) { const e = $('say'); e.textContent = t; e.classList.toggle('act', !!act); e.classList.add('on'); sayT = sec; }
function tip(t, sec = 4) { $('tip').textContent = t; $('tip').classList.add('on'); tipT = sec; } const teach = (k, t, s) => { if (!told[k]) { told[k] = 1; tip(t, s || 4.5); } };
const PRAISE = { near: 'Raspando', head: 'De frente', under: 'Por baixo', kill: 'Moreia fora' };
function hear(e) {
  sound.hear(e, sim); if (mode !== 'play') return;
  if (e.type === 'gain') { say(`${PRAISE[e.what]}  +${e.pts}`, .9); shake = Math.max(shake, e.what === 'under' ? .5 : .16); } if (e.type === 'crack') { say(['', 'Última faceta', 'Lente trincada', 'Lente trincada', 'Lente trincada'][sim.p.glass] || 'Lente trincada'); g.hit = 1; shake = 1; } if (e.type === 'ram') shake = 1.3; if (e.type === 'fall') { shake = 1.6; slow = .32; g.hit = .7; } if (e.type === 'again') { g.cut = true; g.fade = 1; cam.l = sim.p.l; }
  if (e.type === 'flash') { g.flash = 1; shake = .4; } if (e.type === 'soak') { g.soak = 1; shake = Math.max(shake, .7); } if (e.type === 'act') { say(ACTS[e.act].name, 3.4, true); store.set('act', Math.max(e.act, +store.get('act') || 0)); }
  if (e.type === 'hunter') teach('hunter', 'Moreia atrás. Com a lente carregada, Espaço solta o clarão e a cega.'); if (e.type === 'aim') teach('aim', 'Olhos vermelhos: ela vai atacar. Freie ou desvie.'); if (e.type === 'wave') { teach('wave', 'Onda subindo na pista. Fuja da crista.'); if (told.wave > 0 && tipT <= 0) tip(e.side > 0 ? 'Onda pela direita' : 'Onda pela esquerda', 1.8); } if (e.type === 'over') finish(false); if (e.type === 'end') $('hud').style.opacity = 0;
}
function hints() { const p = sim.p; if (sim.t > 2.5) teach('gas', 'Segure W para acelerar. Passe rente aos carros: cada raspão carrega a lente.', 6); const b = sim.blocks.find(b => !b.passed && b.s > p.s && b.s - p.s < 420); if (b) { teach('block' + (told.under ? '' : b.s), 'Caminhão atravessado. Mire nas luzes verdes e segure Shift, ou fuja pela contramão.', 6); } if (p.l < -1) teach('contra', 'Contramão: pontos em dobro e a lente carrega mais rápido.'); if (p.draft > .5) teach('draft', 'Vácuo: colado atrás você ganha velocidade e luz.'); }
// --- the lens on the panel: light fills it, facets crack
const lx = $('lens').getContext('2d'); function lens() {
  const p = sim.p, c = lx, a = p.light / 100, R = 104; c.clearRect(0, 0, 300, 300); c.save(); c.translate(150, 150); const gr = c.createRadialGradient(0, 0, 4, 0, 0, R); gr.addColorStop(0, `rgba(255,238,190,${.2 + a * .75})`); gr.addColorStop(.6, `rgba(255,160,70,${.1 + a * .45})`); gr.addColorStop(1, 'rgba(10,16,20,.55)'); c.fillStyle = gr; c.beginPath(); c.arc(0, 0, R, 0, 7); c.fill();
  c.strokeStyle = 'rgba(244,234,214,.34)'; c.lineWidth = 2; for (const r of [30, 52, 72]) { c.beginPath(); c.arc(0, 0, r, 0, 7); c.stroke(); } for (let i = 0; i < FACETS; i++) { const a0 = -Math.PI / 2 + i / FACETS * 6.2832 + .05, a1 = a0 + 6.2832 / FACETS - .1, ok = i < p.glass; c.strokeStyle = ok ? '#f4ead6' : 'rgba(255,90,50,.75)'; c.lineWidth = ok ? 9 : 3; c.beginPath(); c.arc(0, 0, R - 8, a0, a1); c.stroke(); if (!ok) { c.lineWidth = 2; c.beginPath(); let r = R - 8, t = (a0 + a1) / 2; c.moveTo(Math.cos(t) * r, Math.sin(t) * r); for (let k = 0; k < 4; k++) { r -= 20; t += (k % 2 ? .16 : -.2); c.lineTo(Math.cos(t) * r, Math.sin(t) * r); } c.stroke(); } }
  c.lineWidth = 12; c.strokeStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.arc(0, 0, 126, 0, 7); c.stroke(); c.strokeStyle = p.light >= 40 ? '#ff7a3c' : '#a9825f'; c.beginPath(); c.arc(0, 0, 126, -Math.PI / 2, -Math.PI / 2 + a * 6.2832); c.stroke(); c.restore();
}
let hudT = 0; function hud(dt) { hudT -= dt; if (hudT > 0) return; hudT = .05; const p = sim.p; $('kmh').textContent = Math.round(p.v * 3.6); $('pts').textContent = Math.round(sim.score).toLocaleString('pt-BR'); $('combo').textContent = sim.combo > 1 ? `${sim.combo} seguidos` : sim.wrong ? 'Contramão ×2' : ''; $('here').style.left = clamp(p.s / TOTAL, 0, 1) * 100 + '%'; [...$('behind').children].forEach((e, i) => { const m = sim.hunters.filter(m => m.state !== 'dead')[i], d = m ? p.s - m.s : 99; e.style.opacity = m && d > -1.5 && d < 90 ? clamp(1.15 - d / 70, .15, 1) : 0; if (m) { e.style.left = clamp(50 + (m.l - p.l) * 5.5, 4, 96) + '%'; e.className = m.state === 'aim' || m.state === 'lunge' ? 'hot' : ''; } }); $('left').textContent = `${(Math.max(0, TOTAL - p.s) / 1000).toFixed(1).replace('.', ',')} km até o farol`; lens(); }
// --- screens
const show = id => { for (const s of ['title', 'pause', 'end']) $(s).hidden = s !== id; $('hud').hidden = mode === 'title' || mode === 'end'; $('hud').style.opacity = 1; $('touch').hidden = mode !== 'play' || !matchMedia('(pointer:coarse)').matches; };
function play(from = 0) { sound.start(); sim = new Sim({ seed: +q.get('seed') || Date.now() % 1e6, from }); actors.parts.length = 0; actors.beamK.value = 0; mode = 'play'; slow = 1; g.fade = 1; g.cut = true; g.bars = 0; g.soak = 0; cam.l = sim.p.l; document.activeElement?.blur?.(); show(); say(ACTS[sim.act].name, 3, true); }
function pause() { mode = 'pause'; show('pause'); sound.c?.suspend(); $('back').focus(); } function resume() { mode = 'play'; sound.c?.resume(); show(); document.activeElement?.blur?.(); }
function finish(won) { mode = 'end'; const best = Math.max(+store.get('best') || 0, Math.round(sim.score)); store.set('best', best); $('endh').textContent = won ? 'O farol acendeu' : 'A lente se partiu'; $('endp').textContent = won ? 'Íris entregou a lente. No mar, os barcos voltam a enxergar o caminho de casa.' : `Faltavam ${((TOTAL - sim.p.s) / 1000).toFixed(1).replace('.', ',')} km. Você recomeça no ato ${ACTS[sim.act].name}.`; $('stats').innerHTML = [[Math.round(sim.score).toLocaleString('pt-BR'), 'pontos'], [best.toLocaleString('pt-BR'), 'recorde'], [sim.near, 'raspões'], [sim.kills, 'Moreias fora'], [Math.round(sim.contra) + ' s', 'na contramão']].map(([a, b]) => `<li><b>${a}</b>${b}</li>`).join(''); $('retry').textContent = won ? 'Pilotar de novo' : `Tentar o ato ${ACTS[sim.act].name}`; $('retry').onclick = () => play(won ? 0 : ACTS[sim.act].from + (sim.act ? 20 : 0)); show('end'); $('retry').focus(); }
$('go').onclick = () => play(); $('back').onclick = resume; $('again').onclick = () => play(); for (const [id, k] of [['vols', 'vs'], ['volm', 'vm']]) { const v = store.get(k); if (v != null) { sound[k] = +v; $(id).value = v * 100; } $(id).oninput = e => { sound[k] = e.target.value / 100; store.set(k, sound[k]); sound.set(sound.on, sound.music); }; }
$('quality').onchange = e => setQ(+e.target.value, true);
function setQ(n, keep) { g.quality = n; auto = 1; $('quality').value = n; g.main.samples = [0, 2, 4][n]; g.main.dispose(); g.sun.shadow.mapSize.setScalar([1024, 2048, 2048][n]); g.sun.shadow.map?.dispose(); g.sun.shadow.map = null; if (keep) store.set('q', n); fit(); }
let auto = 1; function fit() { const d = Math.min(devicePixelRatio || 1, [1, 1.25, 1.5][g.quality]); g.scale = [.62, .85, 1][g.quality] * d * auto; g.size(innerWidth, innerHeight); } addEventListener('resize', () => fit());
// --- the eye
const noise = (t, k) => Math.sin(t * 13.1 + k) * .5 + Math.sin(t * 23.7 + k * 2.3) * .3 + Math.sin(t * 41.3 + k * 5.1) * .2;
function eye(dt) {
  const p = sim.p, c = g.cam, k = r => 1 - Math.exp(-dt * r), h = heading(p.s); shake = Math.max(0, shake - dt * 1.8); let fov = 60, roll = 0; actors.hideHero = actors.inside = false;
  if (mode === 'title' || mode === 'end' && sim.state !== 'end') {   // slow shots round the rider
    shot += dt; const n = Math.floor(shot / 9) % 4, t = (shot % 9) / 9; if (n !== eye.n) { eye.n = n; g.cut = true; } const S = [[-3.4 + t * 1.6, 2.5 - t * .8, .62, .4, 38], [-3.2, -2.4 + t * .9, .95, .6, 42], [5.2 - t * 2.2, -1.5 + t * .5, .5, .3, 40], [-7.5 + t * 2, 1.2, 2.5 + t * .6, 8, 46]][n]; place(p.s + S[0], p.l + S[1], S[2], c.position); place(p.s + S[3], p.l, .72, L); fov = S[4]; const nar = Math.min(1, innerWidth / innerHeight); fov = fov / Math.max(.62, nar);
    if (mode === 'title' && innerWidth > 800) { W.subVectors(L, c.position).cross(c.up).normalize(); L.addScaledVector(W, -Math.min(1, W.length()) * 1.05 * (n === 3 ? 2.6 : 1)); }
  } else if (sim.state === 'end') {   // the arrival
    const t = sim.endT; g.bars += (.1 - g.bars) * k(2); if (t < 4.5) { place(TOTAL - 150, 3, 1.1, c.position); place(p.s, p.l, .8, L); fov = 40; } else { const u = t - 4.5; place(p.s - 9 - u * 1.2, p.l - 6, 2.2 + u * .7, c.position); L.copy(actors.lampAt); W.set(0, 0, 0); place(p.s + 40, p.l, 8, W); L.lerp(W, .45); fov = 52; actors.beamK.value = clamp((u - 1) * .8, 0, 1.5); } if (eye.e !== (t < 4.5)) { eye.e = t < 4.5; g.cut = true; } if (t > 13 && mode === 'play') finish(true);
  } else {
    eye.e = null; cam.l += (p.l - cam.l) * k(7.5); const f = clamp(p.v / 60, 0, 1.25), V = [[3.75, 1.55, .95], [7.2, 2.7, 1], [-.02, 1.33, 0]][view]; cam.d += ((V[0] + (p.acc || 0) * .045 + (view < 2 ? (f - .6) * .5 : 0)) - cam.d) * k(5); cam.y += ((V[1] - p.slide * .75 * (view < 2)) - cam.y) * k(6); cam.roll += ((p.lean * [.3, .2, .62][view]) - cam.roll) * k(7); const down = sim.state === 'fall';
    if (view === 2 && !down) { actors.inside = true; place(p.s + .62, p.l + Math.sin(p.lean) * .8, .98 - p.slide * .5, c.position); place(p.s + 22, p.l + p.vl * .5, .55, L); fov = 74 + f * 14; } else { place(p.s - cam.d, cam.l - p.vl * .025, cam.y, c.position); place(p.s + 9, cam.l * .35 + p.l * .65 + p.vl * .1, down ? .6 : 1.02, L); fov = 54 + f * f * 17 + p.draft * 5; } roll = cam.roll; const a = calm ? 0 : shake * .1 + f * f * .008 + (p.slide > .5 ? .016 : 0); c.position.y += noise(time, 1) * a; c.position.x += noise(time, 4) * a; L.y += noise(time, 8) * a * 2;
    if (fov > 0 && innerWidth < innerHeight) fov += 16;
  }
  c.position.y = Math.max(.22, c.position.y); cam.fov = g.cut ? fov : cam.fov + (fov - cam.fov) * k(5); c.fov = cam.fov; c.updateProjectionMatrix(); c.up.set(0, 1, 0); c.lookAt(L); c.rotateZ(-roll); void h;
}
// --- the sky follows the road
function sky(dt) { const s = sim.p.s; let a = actAt(s), b = a, k = 0; if (a < 2 && s > ACTS[a].to - 900) { b = a + 1; k = (s - ACTS[a].to + 900) / 900; k = k * k * (3 - 2 * k); } if (b === 2 || a === 2) { bolt -= dt; if (bolt < 0) { bolt = 5 + Math.random() * 11; if (!calm && a === 2) { U.bolt.value = 1; if (sound.c) sound.thunder(.35 + Math.random() * 1.3); } } } U.bolt.value = U.bolt.value > .01 ? U.bolt.value * Math.exp(-dt * (Math.random() < .3 ? -3 : 9)) : 0; U.bolt.value = Math.min(1, U.bolt.value); g.mood(a, b, k); world.seaY.value = SEA[a] + (SEA[b] - SEA[a]) * k; world.swellK.value = [1, 1.25, 1.8][a] + ([1, 1.25, 1.8][b] - [1, 1.25, 1.8][a]) * k; place(s + 14, sim.p.l * .5, 0, P); g.shine(P); }
let slowF = 0, fastF = 0, last = 0, acc = 0; const H = 1 / 120;
export function frame(real) {
  const dt = Math.min(.05, real); wall += real; const ride = mode !== 'pause';
  if (ride) { slow += (1 - slow) * (1 - Math.exp(-dt * .9)); const d = dt * slow; time += d; U.time.value = time; let i = mode === 'play' && !q.has('auto') ? input(dt) : sim.auto(); if (mode !== 'play') i.flash = false; acc += d; while (acc >= H) { sim.step(H, i); i = { ...i, flash: false }; acc -= H; for (const e of sim.events) hear(e); sim.events.length = 0; if (mode === 'title' && (sim.state !== 'ride' || sim.p.s > 3300)) { sim = new Sim({ seed: Date.now() % 1e6, from: 300 }); g.cut = true; } }
    g.flash = sim.flash; g.hit = Math.max(0, g.hit - dt * 1.6); g.soak = Math.max(0, g.soak - dt * .38, U.rain.value * (mode === 'play' && view !== 2 ? .16 : .1)); g.fade += ((sim.state === 'fall' && sim.p.down > 2.2 ? 1 : mode === 'play' && sim.state === 'end' && sim.endT > 12 ? .4 : 0) - g.fade) * (1 - Math.exp(-dt * (sim.state === 'fall' ? 7 : 3.2)));
    sky(dt); eye(dt); world.step(sim.p.s, sim.waves, time); actors.step(sim, d, dt); if (mode === 'play') { hud(dt); hints(); } sound.step(sim, i, mode !== 'play'); g.draw(d); if ((sayT -= dt) < 0) $('say').classList.remove('on'); if ((tipT -= dt) < 0) $('tip').classList.remove('on');
  }
}
function loop(t) { const real = (t - last) / 1000 || .016; last = t; frame(real); if (mode !== 'pause' && document.hasFocus() && !q.has('fixed')) { if (real > 1 / 42) slowF++; else slowF = Math.max(0, slowF - .5); if (slowF > 50 && auto > .55) { auto *= .87; slowF = 0; fit(); } } requestAnimationFrame(loop); }
// --- start
async function main() {
  let n = 0; const all = 11, tick = w => { n++; $('bar').style.width = 100 * n / all + '%'; if (w) $('what').textContent = w; };
  await Promise.all([g.load().then(() => tick('Acendendo o céu')), world.load().then(() => tick('Molhando a pista')), actors.load(() => tick('Aquecendo o motor'))]);
  sim = new Sim({ seed: +q.get('seed') || 5, from: +q.get('from') || 300 }); setQ(q.has('q') ? +q.get('q') : store.get('q') != null ? +store.get('q') : 2); tick('Quase lá'); await new Promise(r => setTimeout(r, 30));
  // every kind of thing is drawn once now, so that nothing stops the ride later
  for (const k of ['moreia', 'sedan', 'wagon', 'van', 'bus', 'tanker']) { const o = actors.get(k); place(sim.p.s + 30, 0, 0, o.root.position); (actors.free[k] ||= []).push(o); } sky(0); eye(.016); world.step(sim.p.s, sim.waves, 0); actors.step(sim, .001, .001); g.fade = 1; g.draw(.016); for (const k in actors.free) for (const o of actors.free[k]) g.scene.remove(o.root);
  if (q.has('go')) { mode = 'play'; show(); } else { show('title'); } $('load').style.opacity = 0; setTimeout(() => $('load').remove(), 1000); Object.assign(window, { game: { g, U, world, actors, sound, get sim() { return sim; }, set sim(v) { sim = v; }, frame, play, setMode: m => { mode = m; }, setView: v => { view = v; g.cut = true; }, T } }); if (!q.has('manual')) requestAnimationFrame(t => { last = t; loop(t); });
}
main().catch(e => { console.error(e); $('what').textContent = 'O jogo não abriu: ' + e.message; });
