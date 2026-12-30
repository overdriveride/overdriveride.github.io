// Anonymous statistics (Umami, no cookies), the same account as the rest of the site: visits, which bike, engine, combustion view,
// finished jobs, and how smoothly it runs. Nothing says who is playing. Only on the public page, not in tests; the game never waits for it.
(() => {
if (location.hostname !== 'overdriveride.github.io' || navigator.webdriver) return;
const s = document.createElement('script'); s.async = true; s.src = 'https://cloud.umami.is/script.js';
for (const [k, v] of [['website-id', '6e92e172-e58a-4987-8443-8e7776885e1a'], ['domains', 'overdriveride.github.io'], ['performance', 'true']]) s.setAttribute('data-' + k, v);
const wait = [], send = (name, data) => { try { if (window.umami) window.umami.track('moto: ' + name, data); else if (wait.length < 40) wait.push([name, data]); } catch { /* only stats */ } }, done = {};
s.onload = () => { for (const e of wait.splice(0)) send(...e); }; document.head.append(s);
const once = (k, yes, data) => { if (!done[k] && yes) { done[k] = 1; send(k, data); } };
let seen = 0, stars = 0, last = 0, t0 = 0, view = '', run = [];
const about = m => ({ bike: m.BIKE, device: matchMedia('(pointer:coarse)').matches ? 'touch' : 'computer' });
setInterval(() => { try {
  const m = window.moto; if (!m) return; const a = about(m), now = performance.now();
  if (!seen) { seen = now; stars = m.G.stars || 0; send('opened', { ...a, seconds: Math.round(now / 1000), language: document.documentElement.lang }); }
  const fire = !!document.getElementById('strokes'); once('engine started', m.E.on, a); once('combustion watched', fire, a);
  if ((m.G.stars || 0) > stars) send('job done', { ...a, stars: m.G.stars - stars }); stars = m.G.stars || 0;
  // pictures per second: only while the engine runs, because the game draws all the time then; five seconds in a row
  const v = m.E.on && !document.hidden ? (fire ? 'combustion' : 'engine') : ''; if (v && v === view) { run.push((m.drawn - last) / (now - t0) * 1000); if (run.length === 5) once('smoothness ' + v, true, { ...a, frames_a_second: Math.round(run.reduce((x, y) => x + y) / 5) }); } else run = []; view = v; last = m.drawn; t0 = now;
} catch { /* only stats */ } }, 1000);
})();
