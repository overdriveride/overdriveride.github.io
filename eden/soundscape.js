/* ---------- the sound of Eden: everything made in code, as the rest of the page's sound is.
   A shared bus with a soft hall reverb (every existing sound goes through it too), a wind bed that rises on the plateau and the
   coast, water that babbles near the river, the ponds and the fountains, the sea on the coast, birdsong all around, the calls of
   the animals from where they stand (to the left or the right of you), your footsteps in the grass, and quiet heavenly music:
   a slow organ-like pad with a harp now and then (the ♪ button or N turns the music off and on). Silent in hell. ---------- */
(() => {
const SS = window.SOUNDSCAPE = {};
let bus = null, musicBus = null, beds = null, started = false;
let musicOn = (() => { try { return localStorage.getItem('eden.music') !== 'off'; } catch (e) { return true; } })();

function impulse(sec, decay) {                       // a hall: stereo noise dying away
  const n = AC.sampleRate * sec, b = AC.createBuffer(2, n, AC.sampleRate);
  for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, decay); }
  return b;
}
function setup() {
  const comp = AC.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 3; comp.connect(AC.destination);
  bus = AC.createGain(); bus.gain.value = 1;
  const dry = AC.createGain(); dry.gain.value = 1; bus.connect(dry); dry.connect(comp);
  const rev = AC.createConvolver(); rev.buffer = impulse(2.6, 3.2);
  const wet = AC.createGain(); wet.gain.value = 0.22; bus.connect(rev); rev.connect(wet); wet.connect(comp);
  musicBus = AC.createGain(); musicBus.gain.value = musicOn ? 1 : 0;
  const mrev = AC.createGain(); mrev.gain.value = 0.6; musicBus.connect(bus); musicBus.connect(mrev); mrev.connect(rev);   // the music sits further back
  out = vol => { const g = AC.createGain(); g.gain.value = vol; g.connect(bus); return g; };   // every sound of the page now goes through the hall
  beds = {wind: bed(500, 'lowpass', 0.7), leaves: bed(3200, 'bandpass', 0.6), water: bed(1500, 'bandpass', 0.9), splash: bed(3600, 'bandpass', 0.7),
    sea: bed(420, 'lowpass', 0.8), insects: insects()};
}
function bed(f, type, q) {                           // looped noise through a filter, its level set each frame
  const n = AC.createBufferSource(); n.buffer = noiseBuf; n.loop = true; n.playbackRate.value = 0.7 + Math.random() * 0.6;
  const fl = AC.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q;
  const g = AC.createGain(); g.gain.value = 0; n.connect(fl); fl.connect(g); g.connect(bus); n.start(0, Math.random());
  return {g, fl, f, lvl: 0};
}
function insects() {                                 // the meadow's faint shimmer: a high chirring that pulses
  const o = AC.createOscillator(); o.type = 'square'; o.frequency.value = 4700;
  const am = AC.createOscillator(); am.frequency.value = 23; const amg = AC.createGain(); amg.gain.value = 0.5;
  const g0 = AC.createGain(); g0.gain.value = 0.5; am.connect(amg); amg.connect(g0.gain);
  const bp = AC.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 4700; bp.Q.value = 8;
  const g = AC.createGain(); g.gain.value = 0; o.connect(g0); g0.connect(bp); bp.connect(g); g.connect(bus); o.start(); am.start();
  return {g, lvl: 0};
}
const level = (b, v, dt, k = 1.5) => { b.lvl += (v - b.lvl) * Math.min(1, dt * k); b.g.gain.value = b.lvl; };

/* ---- where a sound is: louder near, to the left or the right of the way you look ---- */
function spot(x, z, vol, R) {
  const dx = x - me.x, dz = z - me.z, d = Math.hypot(dx, dz);
  if (d > R) return null;
  const pan = d > 0.01 ? (dx * Math.cos(me.yaw) - dz * Math.sin(me.yaw)) / d : 0;
  const g = AC.createGain(); g.gain.value = vol * Math.pow(1 - d / R, 1.5);
  const p = AC.createStereoPanner(); p.pan.value = Math.max(-0.9, Math.min(0.9, pan * 0.9));
  g.connect(p); p.connect(bus); g.far = d / R; return g;
}
/* ---- the instruments ---- */
function tone(t, dur, f0, f1, type, vol, dest, att = 0.01) {
  const o = AC.createOscillator(), g = AC.createGain(); o.type = type;
  o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + att); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(dest); o.start(t); o.stop(t + dur + 0.05);
}
const R = (a, b) => a + Math.random() * (b - a);
const SONG = {
  trill(t, d) { const n = 6 + (Math.random() * 9 | 0), f = R(3200, 5200), dt = R(0.045, 0.07);              // a wren: quick bright notes
    for (let i = 0; i < n; i++) tone(t + i * dt, dt * 0.8, f * (i % 2 ? 1.18 : 1), f * (i % 2 ? 1.05 : 1.12), 'sine', 0.22, d); },
  warble(t, d) { let s = t; const n = 4 + (Math.random() * 4 | 0);                                              // a blackbird: fluty, sliding phrases
    for (let i = 0; i < n; i++) { const f = R(1500, 3000), len = R(0.1, 0.26); tone(s, len, f, f * R(0.8, 1.3), 'sine', 0.3, d, 0.03); s += len + R(0.02, 0.09); } },
  dove(t, d) { [[0, 0.32, 470], [0.42, 0.5, 520], [1.0, 0.3, 450], [1.4, 0.3, 450]].forEach(([a, l, f]) => tone(t + a, l, f, f * 0.93, 'sine', 0.3, d, 0.08)); },
  hoopoe(t, d) { for (let i = 0; i < 3; i++) tone(t + i * 0.36, 0.2, 520, 480, 'sine', 0.35, d, 0.03); },     // hoo-poo-poo
  chirp(t, d) { const f = R(2600, 4200); tone(t, 0.08, f, f * 1.5, 'sine', 0.2, d); tone(t + 0.12, 0.08, f * 1.1, f * 1.6, 'sine', 0.18, d); },
  caw(t, d) { const n = 2 + (Math.random() * 2 | 0); for (let i = 0; i < n; i++) voice(t + i * 0.42, 0.3, [560, [470, 1]], [30, 25], 0.35, d); },
  chatter(t, d) { for (let i = 0; i < 10; i++) hiss(t + i * 0.07, 0.05, 2600 + Math.random() * 800, 3, 0.4, d); },     // a magpie's rattle
  kingfisher(t, d) { tone(t, 0.25, 6800, 6200, 'sine', 0.22, d); tone(t + 0.35, 0.25, 6800, 6100, 'sine', 0.2, d); },
  owl(t, d) { [[0, 0.5], [0.9, 0.22], [1.2, 0.22], [1.55, 0.9]].forEach(([a, l]) => tone(t + a, l, 390, 360, 'sine', 0.4, d, 0.06)); },
  quack(t, d) { const n = 2 + (Math.random() * 3 | 0); for (let i = 0; i < n; i++) voice(t + i * 0.22, 0.16, [330, [260, 1]], [8, 10], 0.4, d); },
  croak(t, d) { const o = AC.createOscillator(), am = AC.createOscillator(), ag = AC.createGain(), g = AC.createGain(); o.type = 'sawtooth'; o.frequency.value = R(80, 110);
    am.type = 'square'; am.frequency.value = 22; ag.gain.value = 0.5; am.connect(ag); const g0 = AC.createGain(); g0.gain.value = 0.5; ag.connect(g0.gain);
    const lp = AC.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 700;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.5, t + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.45);
    o.connect(g0); g0.connect(lp); lp.connect(g); g.connect(d); o.start(t); am.start(t); o.stop(t + 0.5); am.stop(t + 0.5); },
  crane(t, d) { for (let i = 0; i < 2; i++) voice(t + i * 0.55, 0.45, [760, [900, 0.3], [700, 1]], [20, 40], 0.4, d); },   // a bugling call
  trumpet(t, d) { voice(t, 1.3, [380, [620, 0.25], [560, 0.6], [330, 1]], [6, 15], 0.5, d); hiss(t, 1.1, 1200, 1, 0.12, d); },
  meow(t, d) { voice(t, 0.6, [600, [900, 0.35], [520, 1]], [6, 8], 0.3, d); },
  grunt(t, d) { const n = 2 + (Math.random() * 3 | 0); for (let i = 0; i < n; i++) { voice(t + i * 0.25, 0.14, [130, [105, 1]], [20, 10], 0.4, d); hiss(t + i * 0.25, 0.12, 450, 1.5, 0.2, d); } },
  moo(t, d) { const k = R(0.85, 1.15); voice(t, 1.7, [118 * k, [150 * k, 0.18], [172 * k, 0.55], [128 * k, 1]], [9, 14], 0.5, d); hiss(t, 1.4, 420, 0.8, 0.08, d); },
  baa(t, d) { const k = R(0.85, 1.6); voice(t, R(0.55, 0.9), [300 * k, [345 * k, 0.2], [285 * k, 1]], [10, 42], 0.4, d); },
  monkey(t, d) { for (let i = 0; i < 6; i++) voice(t + i * 0.13, 0.1, [R(900, 1400), [R(700, 1100), 1]], [30, 30], 0.3, d); },
  bear(t, d) { voice(t, 0.9, [95, [80, 1]], [14, 6], 0.45, d); hiss(t, 0.8, 300, 1.2, 0.2, d); },
  honk(t, d) { voice(t, 0.35, [420, [380, 1]], [10, 8], 0.35, d); },
  frank(t, d) { voice(t, 0.3, [300, [240, 1]], [40, 30], 0.35, d); },              // a heron's harsh "frank"
};
// who has a real voice (wildvoice.js); the hoopoe's and the kingfisher's plain whistles stay made here
const REAL = {warble: 'bird', trill: 'tit', chirp: 'tit', dove: 'dove', caw: 'crow', chatter: 'magpie', owl: 'owl', quack: 'duck', croak: 'frog', crane: 'crane', trumpet: 'elephant', meow: 'cat', grunt: 'pig', moo: 'cow', baa: 'sheep', monkey: 'monkey', bear: 'bear', big: 'bigbird'};
const sing = (song, d, size) => { if (window.WILD && REAL[song] && WILD.say(REAL[song], d, size)) return; (SONG[song] || SONG.chirp)(AC.currentTime + 0.02, d); };
/* the animals call from where they stand: [kinds, song, seconds between, how far it carries, loudness] */
const CALLERS = [[['blackbird'], 'warble', [5, 11], 30, 0.5], [['crow'], 'caw', [8, 16], 40, 0.45], [['magpie'], 'chatter', [7, 14], 28, 0.35],
  [['kingfisher', 'smallking'], 'kingfisher', [7, 15], 25, 0.35], [['hoopoe'], 'hoopoe', [6, 12], 30, 0.45], [['owl'], 'owl', [10, 20], 35, 0.5],
  [['duck'], 'quack', [6, 14], 25, 0.45], [['frog'], 'croak', [2, 6], 16, 0.35], [['crane'], 'crane', [20, 38], 45, 0.45],
  [['elephantwalk'], 'trumpet', [30, 60], 70, 0.5], [['cat'], 'meow', [20, 40], 15, 0.3], [['pigwalk'], 'grunt', [6, 13], 18, 0.4], [['cowwalk'], 'moo', [14, 30], 48, 0.5], [['sheepwalk'], 'baa', [7, 16], 34, 0.35],
  [['monkey'], 'monkey', [12, 22], 28, 0.4], [['bearwalk'], 'bear', [25, 45], 22, 0.35], [['curltail', 'curlbird', 'redtail', 'whitecrest', 'flatbird', 'frogbird'], 'big', [6, 14], 22, 0.35]]
  .map(([kinds, song, every, far, vol]) => ({kinds, song, every, far, vol, next: R(1, every[1])}));
const wp = new T.Vector3();
function callers(dt) {
  const K = window.KIND || {};
  for (const c of CALLERS) {
    if ((c.next -= dt) > 0) continue;
    c.next = R(c.every[0], c.every[1]);
    const near = [];
    for (const k of c.kinds) for (const g of K[k] || []) { if (g.parent !== edenScene && !(g.parent && g.parent.parent === edenScene)) continue; g.getWorldPosition(wp); if (Math.hypot(wp.x - me.x, wp.z - me.z) < c.far) near.push([wp.x, wp.z]); }
    if (!near.length) continue;
    const [x, z] = near[Math.random() * near.length | 0], d = spot(x, z, c.vol, c.far);
    if (d) sing(c.song, d);
  }
}
/* birdsong in the trees all around, not from anyone in particular */
let chorus = 1;
function birdsong(dt) {
  if ((chorus -= dt) > 0) return;
  chorus = R(1.8, 5);
  const a = Math.random() * 6.283, r = R(8, 28), x = me.x + Math.cos(a) * r, z = me.z + Math.sin(a) * r;
  const kind = ['trill', 'warble', 'warble', 'chirp', 'chirp', 'dove', 'hoopoe'][Math.random() * 7 | 0];
  const d = spot(x, z, kind === 'dove' ? 0.35 : 0.28, 34); if (d) sing(kind, d);
}
/* your footsteps: soft in the grass */
let lx = null, lz = null, stepK = 0;
function steps(dt) {
  if (lx === null) { lx = me.x; lz = me.z; return; }
  const sp = Math.hypot(me.x - lx, me.z - lz) / Math.max(dt, 1e-3); lx = me.x; lz = me.z;
  if ((window.U && U.riding) || (window.WATER && (WATER.swim || WATER.under || WATER.inGrotto)) || sp < 0.6 || sp > 15) return;
  stepK += dt * sp / 0.8;
  if (stepK < 1) return; stepK = 0;
  const t = AC.currentTime, d = out(0.5);
  hiss(t, 0.11, 2000 + Math.random() * 900, 0.6, 0.05, d); hiss(t + 0.015, 0.09, 520, 1, 0.05, d);
}
/* the beds: wind, leaves, water, the sea, the meadow's insects */
let gust = 0, gustT = 0;
function bedsThink(dt, t) {
  const off = HELL.in || (window.WATER && (WATER.inGrotto || WATER.under)) || (window.SANCTUARY && SANCTUARY.in);
  gustT -= dt; if (gustT <= 0) { gustT = R(3, 9); gust = R(0.4, 1.2); }
  const high = Math.min(1, Math.max(0, (me.x - 55) / 25)), coast = Math.min(1, Math.max(0, (me.x - 100) / 20));
  const windK = (0.022 + 0.03 * high + 0.02 * coast) * (0.7 + 0.5 * Math.sin(t * 0.21) * gust);
  beds.wind.fl.frequency.value = 380 + 300 * gust + 200 * high;
  level(beds.wind, off ? 0 : windK, dt);
  level(beds.leaves, off ? 0 : 0.006 + 0.01 * gust * (1 - coast), dt);
  // water: the nearest of the river, the ponds' edges and the pink fountains; the Fountain of Life splashes
  let dw = 99;
  if (window.FOUNTAINS && FOUNTAINS.riverDist) dw = Math.min(dw, FOUNTAINS.riverDist(me.x, me.z));
  for (const p of PONDS) dw = Math.min(dw, Math.abs(Math.hypot(me.x - p.x, me.z - p.z) - p.r) + 1.5);
  for (const [x, z] of [[15.5, 1.5], [-24, 12]]) dw = Math.min(dw, Math.hypot(me.x - x, me.z - z));
  const dl = Math.hypot(me.x, me.z + 24);
  level(beds.water, off ? 0 : 0.05 * Math.pow(Math.max(0, 1 - dw / 14), 2) * (0.75 + 0.25 * Math.sin(t * 5.3) * Math.sin(t * 3.1)), dt, 4);
  level(beds.splash, off ? 0 : 0.045 * Math.pow(Math.max(0, 1 - dl / 30), 2), dt);
  // the sea: swells breaking every seven seconds or so
  const swell = Math.pow(0.5 + 0.5 * Math.sin(t * 0.9 + Math.sin(t * 0.23) * 2), 3);
  level(beds.sea, off ? 0 : coast * (0.02 + 0.08 * swell), dt, 3);
  level(beds.insects, off ? 0 : 0.004 * (1 - coast) * (0.6 + 0.4 * Math.sin(t * 0.4)), dt);
}
/* ---- the music: a slow pad of open chords, a harp now and then ---- */
const CHORDS = [[146.8, 220, 329.6, 370], [196, 293.7, 440, 493.9], [123.5, 185, 293.7, 440], [164.8, 246.9, 370, 415.3], [146.8, 220, 293.7, 370], [110, 220, 329.6, 493.9]];
let ci = 0, chordT = 0, harpT = 4;
function pad(t, ch) {
  for (const f of ch) for (const det of [-3, 3]) {
    const o = AC.createOscillator(), g = AC.createGain(), lp = AC.createBiquadFilter();
    o.type = 'triangle'; o.frequency.value = f; o.detune.value = det; lp.type = 'lowpass'; lp.frequency.value = 1400;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.009, t + 3.5); g.gain.setValueAtTime(0.009, t + 9); g.gain.exponentialRampToValueAtTime(0.0001, t + 14);
    o.connect(lp); lp.connect(g); g.connect(musicBus); o.start(t); o.stop(t + 14.2);
  }
}
function harp(t, ch) {
  const notes = ch.map(f => f * 2).concat(ch.map(f => f * 4)).sort((a, b) => a - b), n = 4 + (Math.random() * 4 | 0), up = Math.random() < 0.6;
  for (let i = 0; i < n; i++) {
    const f = notes[up ? i % notes.length : (notes.length - 1 - i % notes.length)], at = t + i * R(0.16, 0.24);
    const o = AC.createOscillator(), g = AC.createGain(), lp = AC.createBiquadFilter(); o.type = 'triangle'; o.frequency.value = f;
    lp.type = 'lowpass'; lp.frequency.setValueAtTime(f * 6, at); lp.frequency.exponentialRampToValueAtTime(f * 1.5, at + 1.2);
    g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(0.05, at + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, at + 2.2);
    o.connect(lp); lp.connect(g); g.connect(musicBus); o.start(at); o.stop(at + 2.3);
  }
}
function music(dt) {
  if (!musicOn || HELL.in) return;
  if ((chordT -= dt) <= 0) { chordT = 10; ci = (ci + 1 + (Math.random() < 0.3 ? 1 : 0)) % CHORDS.length; pad(AC.currentTime + 0.05, CHORDS[ci]); }
  if ((harpT -= dt) <= 0) { harpT = R(6, 14); harp(AC.currentTime + 0.05, CHORDS[ci]); }
}
SS.music = on => { musicOn = on; try { localStorage.setItem('eden.music', on ? 'on' : 'off'); } catch (e) {}
  if (musicBus) musicBus.gain.setTargetAtTime(on ? 1 : 0, AC.currentTime, 0.4); if (btn) btn.classList.toggle('off', !on); };
let btn = null;
function makeButton() {
  const st = document.createElement('style');
  st.textContent = `#music{position:fixed;left:104px;top:58px;z-index:55;width:30px;height:25px;padding:0;border:1px solid #f4ead6aa;border-radius:14px;background:#2b1216a6;color:#f4ead6;
    font:15px Georgia,serif;cursor:pointer}#music.off{opacity:.45;text-decoration:line-through}html.touch #music{left:calc(156px + env(safe-area-inset-left));top:max(10px,env(safe-area-inset-top))}`;
  document.head.appendChild(st);
  btn = document.createElement('button'); btn.id = 'music'; btn.textContent = '♪'; btn.title = 'Music (N)'; btn.classList.toggle('off', !musicOn);
  btn.addEventListener('pointerdown', e => e.stopPropagation());
  btn.addEventListener('click', e => { e.stopPropagation(); audio(); SS.music(!musicOn); btn.blur(); });
  document.body.appendChild(btn);
}
makeButton();
if (Q.has('soundtest')) setTimeout(() => { audio(); let tt = 0; setInterval(() => { for (let i = 0; i < 20; i++) SS.tick(0.05, tt += 0.05); }, 1000); setInterval(() => beds && console.log('SOUND ' + AC.state + ' wind ' + beds.wind.lvl.toFixed(3) + ' water ' + beds.water.lvl.toFixed(3) + ' splash ' + beds.splash.lvl.toFixed(3) + ' music ' + musicOn + ' frames ' + SS.frames + ' bedsOK ' + SS.bedsOK), 3000); }, 500);   // test: start the sound without a click
addEventListener('keydown', e => { if (e.code === 'KeyN' && !e.repeat) { audio(); SS.music(!musicOn); } });

SS.tick = (dt, t) => {
  if (typeof AC === 'undefined' || !AC || !noiseBuf) return;
  if (!started) { started = true; setup(); }
  if (AC.state !== 'running') return;
  SS.frames = (SS.frames || 0) + 1;
  bedsThink(dt, t); SS.bedsOK = (SS.bedsOK || 0) + 1;
  if (HELL.in || (window.WATER && WATER.inGrotto) || (window.SANCTUARY && SANCTUARY.in)) return;
  callers(dt); birdsong(dt); steps(dt); music(dt);
};
})();
