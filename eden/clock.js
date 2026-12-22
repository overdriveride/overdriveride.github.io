/* ---------- the hour of the garden: a small clock under the title. Press it (or T) and the sun hurries across the sky to night, or back to morning ---------- */
(() => {
const st = document.createElement('style');
st.textContent = `#clock{position:fixed;left:24px;top:94px;z-index:55;display:flex;align-items:center;gap:8px;padding:4px 12px 4px 7px;border:1px solid #f4ead6aa;border-radius:16px;background:#2b1216a6;color:#f4ead6;font:600 14px Grenze,Georgia,serif;cursor:pointer;letter-spacing:.03em}
#clock:hover{background:#4a1f26d0}#clock:focus-visible{outline:2px solid #f4ead6;outline-offset:2px}#clock svg{width:20px;height:20px;display:block}#clock b{min-width:36px;text-align:left;font-variant-numeric:tabular-nums}#clock i{font-style:normal;opacity:.75;font-weight:400}
html.touch #clock{left:calc(14px + env(safe-area-inset-left));top:calc(max(10px,env(safe-area-inset-top)) + 38px);min-height:32px}`;
document.head.append(st);
const b = document.createElement('button'); b.id = 'clock'; b.type = 'button';
b.innerHTML = '<svg viewBox="-12 -12 24 24" aria-hidden="true"><g class="s" stroke="#f6c95a" stroke-width="1.8" stroke-linecap="round"><circle r="4.6" fill="#f6c95a"/>' + [0, 45, 90, 135, 180, 225, 270, 315].map(a => `<path d="M0-7.4V-10" transform="rotate(${a})"/>`).join('') + '</g><path class="m" d="M3.5-8.5A9 9 0 1 0 8.5 4.5 7.6 7.6 0 0 1 3.5-8.5Z" fill="#dfe6ff"/></svg><b></b><i></i>';
document.body.append(b); const [time, name] = [b.querySelector('b'), b.querySelector('i')], sunI = b.querySelector('.s'), moonI = b.querySelector('.m'); let last = '', run = null;
const isNight = v => v > 0.65 || v < 0.02, NAMES = {en: ['Dawn', 'Morning', 'Midday', 'Afternoon', 'Dusk', 'Night'], pt: ['Aurora', 'Manhã', 'Meio-dia', 'Tarde', 'Entardecer', 'Noite']};
const flip = () => { const v = DAYNIGHT.tod, night = run ? !run.night : !isNight(v), to = night ? 0.8 : 0.14; run = {from: v, d: ((to - v) % 1 + 1) % 1, t: 0, at: performance.now(), night}; b.blur(); };      // always forward, as time goes
b.addEventListener('click', e => { e.stopPropagation(); flip(); }); for (const k of ['pointerdown', 'touchstart']) b.addEventListener(k, e => e.stopPropagation());
addEventListener('keydown', e => { if (e.code === 'KeyT' && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey && !HELL.in) flip(); });
window.CLOCK = {flip, tick: dt => {
  b.style.display = HELL.in || !window.DAYNIGHT ? 'none' : ''; if (HELL.in || !window.DAYNIGHT) return;
  if (run) { run.t = Math.min(1, (performance.now() - run.at) / 3500); const k = run.t * run.t * (3 - 2 * run.t); DAYNIGHT.set(run.from + run.d * k); if (run.t >= 1) run = null; }
  const v = DAYNIGHT.tod, h = (v < 0.667 ? 6 + v / 0.667 * 12 : 18 + (v - 0.667) / 0.333 * 12) % 24, m = Math.floor(h % 1 * 6) * 10, pt = window.LANG && LANG.get() === 'pt', i = h < 5.3 || h >= 19 ? 5 : h < 7 ? 0 : h < 11.5 ? 1 : h < 13 ? 2 : h < 17 ? 3 : 4, s = String(Math.floor(h)).padStart(2, '0') + ':' + String(m).padStart(2, '0'), key = s + pt; if (key === last) return; last = key;
  time.textContent = s; name.textContent = NAMES[pt ? 'pt' : 'en'][i]; const nt = isNight(v); sunI.style.display = nt ? 'none' : ''; moonI.style.display = nt ? '' : 'none'; b.title = (pt ? (nt ? 'Mudar para o dia' : 'Mudar para a noite') : nt ? 'Switch to day' : 'Switch to night') + ' (T)'; b.setAttribute('aria-label', s + ' ' + name.textContent + '. ' + b.title);
}};
})();
