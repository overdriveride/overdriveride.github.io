/* ---------- creatures of the dusk (the dark plan, step 5). They are not there by day. As the light goes they rise out of the pools
   and the roots, and at dawn they sink back: a toad with a crown on the bank of the fountain's pond, a serpent with moth wings hovering
   by the tree of knowledge, a black cat with many eyes behind the thorns, a stag whose antlers are roots, and near Adam and Eve the two
   trees, life and knowledge, grown round each other in a double helix. A sinner's garden is dark enough for them by day. ---------- */
(() => {
const DK = window.DUSK = {};
const NAMES = {'The crowned toad': 0.6, 'The moth-winged serpent': 1.0, 'A cat with many eyes': 0.8, 'The stag with root antlers': 1.6, 'The double tree': 7};
const LINES = {
  'The crowned toad': 'It wears its crown as if it had always been king of the pond, and only waited for the light to go.',
  'The moth-winged serpent': 'A serpent on soft grey moth wings, dusting the air. It smells of the fruit you ate.',
  'A cat with many eyes': 'Behind the thorns, a black cat. You count its eyes, and every time you count again there are more.',
  'The stag with root antlers': 'Its antlers are roots, still wet with earth, still growing. Where it steps, the grass leans away.',
  'The double tree': 'Two trees grown round each other, bark into bark: one fruits for life, the other for knowing. By day you could not see them as one.',
};
let ready = false, list = [];
function setup() {
  for (const n of named) if (NAMES[n.name] != null) {
    const h = NAMES[n.name], c = {n, g: n.g, y0: n.g.position.y, h, e: 0, in: true, hover: n.name === 'The moth-winged serpent'};
    n.r = Math.max(2, h * 0.6); const line = LINES[n.name]; n.use = () => say(n.name, line, 5500);
    c.mats = []; n.g.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); o.material.emissive = new T.Color(n.name === 'The double tree' ? '#7affc8' : '#ffb05a'); o.material.emissiveIntensity = 0; if (n.name === 'A cat with many eyes') { o.material.emissive.set('#ffffff'); o.material.emissiveMap = o.material.map; }   // black fur stays black, only its painted eyes shine
    c.mats.push(o.material); } });
    list.push(c);
  }
}
DK.tick = (dt, t) => {
  if (!ready) { if (!window.DAYNIGHT || !window.KIND || !list.length && !named.some(n => NAMES[n.name] != null)) return; ready = true; setup(); }
  if (HELL.in) return;
  const dark = Math.max(DAYNIGHT.night, DAYNIGHT.dark * 0.9), want = Q.has('dusk') || dark > 0.45 ? 1 : 0;
  for (const c of list) {
    c.e += (want - c.e) * Math.min(1, dt * (want ? 0.35 : 0.6)); if (Q.has('dusk')) c.e = 1;   // test: all of them, risen
    const vis = c.e > 0.01;
    if (vis !== c.in) { c.in = vis; c.g.visible = vis; const i = named.indexOf(c.n); if (vis && i < 0) named.push(c.n); if (!vis && i >= 0) named.splice(i, 1); }
    if (!vis) continue;
    const ease = c.e * c.e * (3 - 2 * c.e);
    c.g.position.y = c.y0 - (1 - ease) * c.h * 1.1 + (c.hover ? 1.2 + Math.sin(t * 1.3) * 0.25 : 0);
    if (c.hover) c.g.rotation.y += dt * 0.25;
    for (const m of c.mats) m.emissiveIntensity = ease * (c.h > 5 ? 0.05 : 0.12) * (1 + 0.5 * Math.sin(t * 2));
  }
};
})();
