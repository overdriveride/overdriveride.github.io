/* ---------- the voices of the unicorn and the horses: real, deep-voiced horses (snd/horse.js, credits there and in CREDITS.txt), played a little
   slower for a big animal and faster for a foal, duller with distance. Fetched after the garden is open; until then the old made-up sounds answer. ---------- */
(() => {
const HV = window.HORSEVOICE = {ready: false}, tape = {}; let asked = false, last = '';
function unroll() {
  for (const k in HORSETAPE) { const s = atob(HORSETAPE[k]), b = AC.createBuffer(1, s.length, 22050), d = b.getChannelData(0); for (let i = 0; i < s.length; i++) { const m = s.charCodeAt(i) / 127.5 - 1; d[i] = Math.sign(m) * (Math.pow(256, Math.abs(m)) - 1) / 255; } tape[k] = b; }
  HV.ready = true; window.HORSETAPE = null;
}
HV.load = () => { if (asked) return; asked = true; const s = document.createElement('script'); s.src = FILED('snd/horse.js'); s.onload = () => { if (window.HORSETAPE && AC) unroll(); }; document.body.append(s); };
// v: how loud (already lessened by distance), size: 1 a grown horse, below 1 smaller and higher
function play(k, v, rate, top, shape) {
  const t = AC.currentTime + 0.01, n = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain(), dur = tape[k].duration / rate;
  n.buffer = tape[k]; n.playbackRate.setValueAtTime(rate * 1.02, t); n.playbackRate.linearRampToValueAtTime(rate * 0.97, t + dur);
  f.type = 'lowpass'; f.frequency.value = top * (0.35 + 0.65 * Math.min(1, v)); f.Q.value = 0.3; g.gain.value = 1;
  if (shape) { g.gain.setValueAtTime(0, t); shape(g.gain, t, dur); }
  n.connect(f); f.connect(g); g.connect(out(v)); n.start(t); return dur;
}
const wob = (a, b) => a + Math.random() * (b - a);
HV.whinny = (v = 1, size = 1) => { const k = last === 'whinnyA' ? 'whinnyB' : 'whinnyA'; last = k; play(k, 0.2 * v, wob(0.8, 0.9) / size, 3600); };
HV.snort = (v = 1, size = 1) => { play('snort', 0.19 * v, wob(0.72, 0.9) / size, 2600); };
// "huh-huh-huh", mouth closed, deep in the chest: the end of a whinny at half speed, breathed out in pulses
HV.nicker = (v = 1, size = 1) => play('low', 0.27 * v, wob(0.5, 0.56) / size, 1300, (g, t, dur) => { const n = 7 + Math.floor(Math.random() * 3); for (let i = 0; i < n; i++) { const a = t + dur * i / n, top = Math.sin((i + 0.8) / n * 2.7); g.linearRampToValueAtTime(0.12 * top, a + 0.01); g.linearRampToValueAtTime(top, a + dur / n * 0.4); g.linearRampToValueAtTime(0.1 * top, a + dur / n * 0.95); } g.linearRampToValueAtTime(0, t + dur); });
// a hoof on turf: a dull thud and the grass giving way; no two alike
HV.hoof = (v = 1) => { if (!AC) return; const t = AC.currentTime, d = out(0.25 * v * wob(0.75, 1.1)), o = AC.createOscillator(), g = AC.createGain(), f = wob(62, 80);
  o.frequency.setValueAtTime(f * 1.5, t); o.frequency.exponentialRampToValueAtTime(f * 0.6, t + 0.11); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.9, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.17); o.connect(g); g.connect(d); o.start(t); o.stop(t + 0.2);
  hiss(t, 0.09, wob(260, 420), 0.7, 0.55, d); hiss(t + 0.015, 0.05, wob(1100, 1700), 0.8, 0.07, d); };
const old = Object.assign({}, SOUND); HV.old = old;
for (const k of ['whinny', 'nicker', 'snort']) SOUND[k] = (v = 1) => { if (!AC) return; if (!HV.ready) { HV.load(); return old[k](v * 0.5); } v *= Math.pow(near(), 1.4); if (v > 0.01) HV[k](v); };
SOUND.hoof = (v = 1) => { if (!AC || !(v *= near())) return; HV.hoof(v); };
const wait = setInterval(() => { if (AC && worldReady && !cover) { clearInterval(wait); setTimeout(HV.load, 1500); } }, 500);
// the help box is rewritten by game.js: the credit the recordings ask for goes back in; on a phone, which has no help box, it stands at the foot of the welcome
const thank = setInterval(() => { if (!worldReady || cover) return; clearInterval(thank); const h = document.querySelector('#help'), pt = window.LANG && LANG.get && LANG.get() === 'pt'; if (h && !h.querySelector('a[href="CREDITS.txt"]')) h.insertAdjacentHTML('beforeend', ' <a href="CREDITS.txt" target="_blank" rel="noopener" style="color:inherit;opacity:.7">' + (pt ? 'Créditos dos sons' : 'Sound credits') + '</a>'); }, 700);
})();
