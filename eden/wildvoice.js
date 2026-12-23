/* ---------- the voices of the animals: real recordings (snd/beasts.js, whose they are is in CREDITS.txt), each time another cut, a little higher
   or lower, duller with distance. WILD.say(who, where, how) answers true when it has dealt with the call. Fetched a moment after the garden opens;
   until then the animals keep quiet, and only if the recordings cannot be had do the made-up voices answer. ---------- */
(() => {
const W = window.WILD = {ready: false, failed: false}, tape = {}, last = {}; let asked = false;
// who: [cuts, slowest, fastest, loudness, highest Hz, how many times (from, to), seconds between]
const WHO = {lion: [['lion'], .94, 1.02, 1.5, 3000], tiger: [['tigerA', 'tigerB'], .82, .95, 1.1, 3200], gator: [['gatorA', 'gatorB'], .92, 1.02, 1.6, 1600], cow: [['cowA', 'cowB', 'cowC'], .82, .95, 1, 3200], sheep: [['sheepA', 'sheepB'], .9, 1.12, .7, 6000], goat: [['goatA', 'goatB', 'goatC'], .92, 1.12, .7, 6000],
  pig: [['pig'], .85, 1.15, .7, 5000, 1, 3, .8], boar: [['pig'], .6, .75, .9, 3500, 1, 3, 1.1], bear: [['bearA', 'bearB'], .72, .88, 1, 2800, 1, 2, 1.3], elephant: [['elephant'], .74, .84, 1, 5000], deer: [['goatB'], 1.25, 1.4, .5, 5000],
  duck: [['duckA', 'duckB', 'duckC'], .94, 1.08, .8, 6000], frog: [['frogA', 'frogB'], .9, 1.12, .8, 6000, 1, 3, 1.3], crane: [['craneA', 'craneB'], .95, 1.04, .8, 7000], crow: [['ravenA', 'ravenB'], 1, 1.18, .8, 7000], magpie: [['magpieA', 'magpieB'], .95, 1.06, .7, 8000],
  owl: [['owlA', 'owlB'], .95, 1.03, 1, 3000], cat: [['cat'], .88, 1.05, .6, 6000], monkey: [['monkeyA', 'monkeyB'], .95, 1.1, .8, 7000], dove: [['dove'], .95, 1.05, .8, 2000], purr: [['purr'], .55, .65, 1.3, 1200],
  bird: [['birdA', 'birdB', 'birdC', 'birdD'], .94, 1.06, .7, 9000], tit: [['tit'], .9, 1.12, .45, 9000], bigbird: [['birdA', 'birdB', 'birdD'], .72, .85, .6, 8000]};
const R = (a, b) => a + Math.random() * (b - a);
W.load = () => { if (asked) return; asked = true; const s = document.createElement('script'), bad = () => { W.failed = true; };
  s.src = FILED('snd/beasts.js'); s.onerror = bad; s.onload = async () => { const B = window.BEASTTAPE; window.BEASTTAPE = null; if (!B || !AC) return bad();
    for (const k in B) { try { const q = atob(B[k]), u = new Uint8Array(q.length); for (let i = 0; i < q.length; i++) u[i] = q.charCodeAt(i); tape[k] = await new Promise((y, n) => { const p = AC.decodeAudioData(u.buffer, y, n); if (p && p.catch) p.catch(n); }); } catch { /* this one stays silent */ } await new Promise(r => setTimeout(r, 15)); }
    W.ready = Object.keys(tape).length > 0; W.failed = !W.ready; }; document.body.append(s); };
// d: the node it goes into (its gain already says how far away it is); size: above 1 smaller and higher; at: when
W.say = (who, d, size = 1, at = 0) => {
  if (W.failed) return false; const w = WHO[who]; if (!w || !d) return false; if (!W.ready) { W.load(); return true; }
  const [cuts, lo, hi, vol, top, n0 = 1, n1 = 1, gap = 0] = w, n = n0 + Math.floor(Math.random() * (n1 - n0 + 1)); let t = Math.max(at, AC.currentTime) + 0.01;
  for (let i = 0; i < n; i++) { let c = cuts[Math.random() * cuts.length | 0]; if (c === last[who] && cuts.length > 1) c = cuts[(cuts.indexOf(c) + 1) % cuts.length]; last[who] = c; const b = tape[c]; if (!b) continue;
    const s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain(), r = R(lo, hi) * size; s.buffer = b; s.playbackRate.value = r; f.type = 'lowpass'; f.Q.value = 0.3; f.frequency.value = Math.min(12000, top * size) * (d.far === undefined ? 1 : 1 - 0.65 * d.far);
    g.gain.value = vol * (/^(bird|tit|bigbird|dove|owl)$/.test(who) ? 1 : 0.5) * R(0.8, 1); s.connect(f); f.connect(g); g.connect(d); s.start(t); t += gap * R(0.8, 1.3) / size + (gap ? 0 : b.duration / r); }
  return true; };
const wait = setInterval(() => { if (AC && worldReady && !cover) { clearInterval(wait); setTimeout(W.load, 2500); } }, 500);
})();
