// Workshop rules: what blocks what, wear, settings, faults, jobs. No graphics here, so it can be tested alone.
import { PARTS, BY, UNDER, ADJ, SPEC, BIKE } from './parts.js';
const rnd = Math.random, pick = a => a[Math.floor(rnd() * a.length)], rr = (a, b) => a + rnd() * (b - a);
export const BAD = 35, ADJBY = Object.fromEntries(ADJ.map(a => [a.id, a]));
export const newBike = (worn = false) => ({ parts: Object.fromEntries(PARTS.map(p => [p.id, { on: 1, w: worn ? Math.round(rr(58, 96)) : 100, opt: 'std', tq: 'ok', seen: worn ? 0 : 1 }])), adj: Object.fromEntries(ADJ.map(a => [a.id, a.std])), oilq: worn ? 75 : 100 });
export const isOn = (s, id) => !!s.parts[id].on;
export const covers = (s, id) => BY[id].need.filter(n => isOn(s, n));
export const missing = (s, id) => UNDER[id].filter(n => !isOn(s, n));
// What stops this part from moving now (empty = free to move).
export const blockers = (s, id) => isOn(s, id) ? covers(s, id) : [...covers(s, id), ...missing(s, id)];
// Ordered list of moves that ends with this part off (or on).
export function plan(s, id, to) {
  const v = Object.fromEntries(PARTS.map(p => [p.id, s.parts[p.id].on])), out = [];
  const off = q => { if (!v[q]) return; BY[q].need.forEach(off); v[q] = 0; out.push([q, 0]); }, on = q => { if (v[q]) return; BY[q].need.forEach(off); UNDER[q].forEach(on); v[q] = 1; out.push([q, 1]); };
  to ? on(id) : off(id); return out;
}
export function planAll(s) { const v = structuredClone(s), out = []; for (let go = 1; go;) { go = 0; for (const p of [...PARTS].reverse()) if (!v.parts[p.id].on && !blockers(v, p.id).length) { v.parts[p.id].on = 1; out.push([p.id, 1]); go = 1; } } return out; }
export function planStrip(s) { const v = structuredClone(s), out = []; for (let go = 1; go;) { go = 0; for (const p of PARTS) if (!p.fixed && v.parts[p.id].on && !blockers(v, p.id).length) { v.parts[p.id].on = 0; out.push([p.id, 0]); go = 1; } } return out; }
const UPSET = { drain: { oil: 0 }, raxle: { slack: () => Math.round(rr(48, 66)) }, chain: { slack: () => Math.round(rr(48, 66)) }, ftyre: { psiF: 0 }, ftube: { psiF: 0 }, rtyre: { psiR: 0 }, rtube: { psiR: 0 }, fhose: { airF: 70 }, fmaster: { airF: 80 }, rhose: { airR: 70 }, rmaster: { airR: 80 }, ccable: { play: 28 }, radiator: { cool: 0 }, hoses: { cool: 0 }, wpump: { cool: 0 }, thermo: { cool: 40 }, head: { cool: 0 }, radiatorL: { cool: 0 }, gdrain: { goil: 0 }, forkR: { fair: 0 }, forkL: { fair: 0 }, rockers: { vin: () => +(ADJBY.vin.ok[1] * rr(1.5, 2.3)).toFixed(2), vex: () => +(ADJBY.vex.ok[1] * rr(1.4, 1.9)).toFixed(2) }, chose: { airC: 70 }, cmaster: { airC: 80 }, cslave: { airC: 70 }, tcable: { idle: 1900 }, tbody: { idle: 1900 }, brod: { bplay: 45 } };
export function take(s, id) { s.parts[id].on = 0; s.parts[id].tq = 'ok'; s.parts[id].seen = 1; const u = UPSET[id]; if (u) for (const k in u) if (ADJBY[k]) s.adj[k] = typeof u[k] === 'function' ? u[k]() : u[k]; if (id === 'drain') s.oilq = 100; }
export function fit(s, id, tq = 'ok') { s.parts[id].on = 1; s.parts[id].tq = tq; }
const EASY = new Set('fdisc rdisc ftyre rtyre fsealR fsealL rsprocket forkR forkL shock shockL swing bars afilter fmaster stem link'.split(' '));
export const canSee = (s, id) => !isOn(s, id) || EASY.has(id) || !covers(s, id).length;
export const adjOpen = (s, a) => a.off ? !isOn(s, a.off) : a.open ? !isOn(s, a.open) && isOn(s, a.part) : isOn(s, a.part) && (a.id !== 'airC' || isOn(s, 'chose') && isOn(s, 'cmaster')) && (a.id !== 'airF' || isOn(s, 'fhose') && isOn(s, 'fmaster')) && (a.id !== 'airR' || isOn(s, 'rhose') && isOn(s, 'rmaster'));
export const adjHow = a => a.off ? 'Take the part off to set this.' : a.open ? `Take off the ${BY[a.open].en.toLowerCase()} first.` : a.bleed && a.id !== 'airC' ? 'Fit the caliper, hose and master cylinder first.' : 'Fit the part first.';
export function setAdj(s, id, v) { if (id === 'oil' && v > s.adj.oil) s.oilq = Math.round((s.adj.oil * s.oilq + (v - s.adj.oil) * 100) / v); s.adj[id] = v; }
export const adjOk = (s, a) => s.adj[a.id] >= a.ok[0] - 1e-6 && s.adj[a.id] <= a.ok[1] + 1e-6;

const FAULT = { plug: 'The spark plug is black and wet', battery: 'The battery holds no charge', starter: 'The starter motor does not turn', coil: 'The coil gives no spark', lamp: 'The headlight does not light up', ecu: 'The ECU does not answer', fpump: 'The fuel pump gives no pressure', afilter: 'The air filter is full of dirt', rings: 'The piston rings are worn', piston: 'The piston is scratched', plates: 'The clutch plates are worn thin', fpads: 'The front pads are down to the metal', rpads: 'The rear pads are down to the metal', chain: 'The chain is stretched', forks: 'A shift fork is bent', stator: 'The stator coils are burnt', reg: 'The regulator gives the wrong voltage', gasket: 'The head gasket leaks', ftube: 'The front tube has a hole', rtube: 'The rear tube has a hole', fsealR: 'The right fork seal leaks', fsealL: 'The left fork seal leaks', bars: 'The handlebar is bent', shock: 'The shock has lost its oil', shockL: 'The left shock has lost its oil', radiator: 'The radiator leaks', wpump: 'The water pump does not turn', radiatorL: 'The left radiator is bent and leaks', kgear: 'The kick start gear does not catch', sdamper: 'The steering damper lost its oil', cslave: 'The clutch slave cylinder leaks', cond: 'The condenser holds no charge', fan: 'The radiator fan does not start', thermo: 'The thermostat is stuck closed', screen: 'The windscreen is cracked', mirrorL: 'The left mirror is broken', ofilter: 'The oil filter is full', ...SPEC.carb ? { ecu: 'The CDI unit is dead', fpump: 'The fuel tap is blocked', tbody: 'The carburettor is dirty inside' } : {}, ...BY.bplate ? { rpads: 'The rear brake shoes are worn out' } : {} };
export function problems(s) {
  const out = []; for (const p of PARTS) { const q = s.parts[p.id]; if (!q.on) out.push({ part: p.id, text: `${p.en} is off the bike`, kind: 'off' }); else { if (q.tq === 'loose') out.push({ part: p.id, text: `${p.en}: bolts are loose`, kind: 'bolt' }); if (q.tq === 'strip') out.push({ part: p.id, text: `${p.en}: a bolt is stripped`, kind: 'bolt' }); if (q.w < BAD) out.push({ part: p.id, text: FAULT[p.id] || `${p.en} is worn out or broken`, kind: 'worn' }); } }
  for (const a of ADJ) if (!adjOk(s, a) && isOn(s, a.part)) out.push({ part: a.part, text: `${a.name} is ${s.adj[a.id]} ${a.unit} (should be ${a.ok[0]}–${a.ok[1]})`, kind: 'adj' });
  if (s.oilq < 40 && s.adj.oil > 0) out.push({ part: 'drain', text: 'The engine oil is black', kind: 'adj' }); return out;
}
// Result of pressing the starter button.
const RUN = PARTS.filter(p => ['top', 'bottom', 'left', 'elec', 'air'].includes(p.group) && !['shifter', 'scover', 'fsprocket', 'reg', 'airbox', 'afilter', 'muffler', 'mufflerL', 'gdrain', 'header', 'forks', 'dash', 'horn'].includes(p.id)).map(p => p.id).concat('switches', 'tank', 'throttle', 'tcable', ...SPEC.run);
const OK = id => ADJBY[id].ok;
export function start(s) {
  const bad = id => s.parts[id]?.w < BAD, off = RUN.filter(id => !isOn(s, id));
  if (off.length) return { ok: 0, crank: 0, say: off.length === 1 ? `${BY[off[0]].en} is off the bike. The engine cannot run.` : `${off.length} parts the engine needs are off, starting with: ${BY[off[0]].en.toLowerCase()}.` };
  if (bad('kgear')) return { ok: 0, crank: 0, say: 'The lever drops with no force. The kick start gear does not catch.' };
  if (bad('cond')) return { ok: 0, crank: 1, say: 'You kick again and again, but the injection never wakes up.' };
  if (bad('battery')) return { ok: 0, crank: 0, say: 'Only a weak click. The battery light is dim.' }; if (bad('starter')) return { ok: 0, crank: 0, say: 'The lights are bright, but the starter only clicks.' };
  if (s.adj.oil < OK('oil')[0] * .28) return { ok: 0, crank: 0, say: 'There is no oil in the engine. Running it would destroy it.' }; if (bad('fpump')) return { ok: 0, crank: 1, say: SPEC.carb ? 'It turns over, but there is no smell of fuel. The carburettor bowl is dry.' : 'It turns over, but there is no hum from the tank and no smell of fuel.' };
  if (bad('plug')) return { ok: 0, crank: 1, say: 'It turns over and smells of fuel, but it does not fire.' }; if (bad('coil')) return { ok: 0, crank: 1, say: 'It turns over. A new plug would stay dark too: no high voltage.' }; if (bad('ecu')) return { ok: 0, crank: 1, say: SPEC.carb ? 'It turns over and smells of fuel. The plug, the coil and the wires are fine, but nothing tells the coil when to spark.' : 'It turns over. The fault light flashes fast and nothing sprays or sparks.' };
  if (Math.abs(s.adj.gap - ADJBY.gap.std) > .3) return { ok: 0, crank: 1, say: 'It turns over, but the spark is too weak. Look at the plug gap.' }; return { ok: 1, crank: 1, say: 'It runs.' };
}
export function symptoms(s) {
  const w = id => BY[id] && isOn(s, id) && s.parts[id].w < BAD, o = [], a = s.adj; if (w('rings') || w('piston')) o.push('Blue smoke comes out of the exhaust.'); if (w('afilter')) o.push('It runs rich and has no pull at high revs.'); if (!isOn(s, 'afilter')) o.push('Loud sucking noise: no air filter.');
  if (a.vin > OK('vin')[1] || a.vex > OK('vex')[1]) o.push('A clear tick-tick-tick from the top of the engine.'); if (a.vin < OK('vin')[0] || a.vex < OK('vex')[0]) o.push('Hard to idle when hot: the valves do not close fully.'); if (w('tensioner') || w('camchain')) o.push('A rattle on the left side of the cylinder.'); if (w('plates') || a.play < 10) o.push('The revs climb but the wheel does not follow: the clutch slips.'); if (a.play > 20 || a.airC > 20 || w('cslave')) o.push('The gears crunch: the clutch does not release fully.');
  if (a.bplay < 20) o.push('The rear wheel is hard to turn: the brake drags.'); if (SPEC.carb && w('tbody')) o.push('It coughs and jerks when you open the throttle: dirty carburettor.'); if (w('forks') || w('drum')) o.push('It jumps out of gear under power.'); if (w('stator') || w('reg')) o.push('Battery voltage stays at 12.1 V and does not rise: no charge.'); if (w('chain') || w('rsprocket') || w('fsprocket')) o.push('The chain clanks and jumps on the teeth.'); if (a.slack > OK('slack')[1]) o.push('The chain slaps against the swingarm.'); if (a.slack < OK('slack')[0]) o.push('The chain whines: it is too tight.');
  if (!isOn(s, 'muffler') || !isOn(s, 'header')) o.push('Very loud: part of the exhaust is missing.'); if (w('gasket')) o.push('Puffing noise and oily marks below the cylinder head.'); if (a.idle < OK('idle')[0]) o.push('It almost stalls at idle.'); if (a.idle > OK('idle')[1]) o.push('It idles too fast.'); if (w('rbearing')) o.push('The rear wheel hums as it turns.'); if (a.oil < OK('oil')[0]) o.push('The oil level is below the mark.'); if (ADJBY.goil && a.goil < OK('goil')[0]) o.push('The gearbox is noisy: it has too little oil.'); if (w('crank')) o.push('A deep knock from the bottom of the engine.'); if (BY.radiator && (a.cool < 90 || ['radiator', 'radiatorL', 'wpump', 'fan', 'thermo'].some(w))) o.push('The red temperature light comes on: the engine gets too hot.'); return o;
}

// ---------- performance ----------
export const sprockets = s => ({ front: fx(s, 'fsprocket').front || SPEC.front, rear: fx(s, 'rsprocket').rear || SPEC.rear });
const fx = (s, id) => isOn(s, id) && BY[id].opts?.find(o => o.id === s.parts[id].opt)?.fx || {};
const sum = (s, k) => PARTS.reduce((t, p) => t + (fx(s, p.id)[k] || 0), 0);
const CURVE = SPEC.curve;
export function tuneOf(s) { const bad = id => s.parts[id].w < BAD; let m = 1 + sum(s, 'hp') / SPEC.hp; if (bad('afilter')) m *= .72; if (bad('rings')) m *= .78; if (bad('piston')) m *= .85; if (bad('gasket')) m *= .7; if (s.adj.vin > OK('vin')[1] + .02 || s.adj.vex > OK('vex')[1] + .02) m *= .94; if (s.adj.vin < OK('vin')[0] - .01 || s.adj.vex < OK('vex')[0] - .01) m *= .85; if (s.oilq < 40) m *= .97; m *= .97 + .03 * s.parts.plug.w / 100; return { m, rev: sum(s, 'rev'), slip: bad('plates') || s.adj.play < 10 ? .3 : 1, loud: (sum(s, 'loud') ? 1.5 : 1) * (isOn(s, 'muffler') ? 1 : 2.2) * (BY.mufflerL && !isOn(s, 'mufflerL') ? 1.6 : 1) * (isOn(s, 'header') ? 1 : 1.3) }; }
export function torque(t, rpm) { const r = rpm - t.rev * Math.min(1, Math.max(0, rpm / 7500)); let i = 0; while (i < CURVE.length - 2 && CURVE[i + 1][0] < r) i++; const [a, x] = CURVE[i], [b, y] = CURVE[i + 1]; return Math.max(0, (x + (y - x) * Math.min(1, (r - a) / (b - a))) * t.m); }
export const cv = (tq, rpm) => tq * rpm * Math.PI / 30 / 735.5;
export function stats(s, ratios, primary) {
  const t = tuneOf(s), sp = sprockets(s), kg = SPEC.kg + sum(s, 'kg'), M = kg + 75; let hp = 0, at = 0; for (let r = 2000; r < (SPEC.lim || 9200) + 400; r += 50) { const p = cv(torque(t, r) * t.slip ** .5, r); if (p > hp) { hp = p; at = r; } }
  const total = g => primary * ratios[g] * sp.rear / sp.front, R = SPEC.R, kmh = (r, g) => r / total(g) * R * 2 * Math.PI * 60 / 1000, lim = (SPEC.lim || 9200) - 200 + t.rev; let v = 0, t60 = null, tm = 0;
  for (; tm < 60; tm += .02) { let best = 0; for (let g = 0; g < ratios.length; g++) { const rp = Math.max(3500, v * 3.6 / kmh(1, g)); if (rp < lim) best = Math.max(best, torque(t, rp) * t.slip * total(g) * .88 / R); } const f = Math.min(best, M * 6) - SPEC.drag * v * v - M * .2; v += f / M * .02; if (t60 === null && v * 3.6 >= 60) t60 = tm; if (f < 2) break; }
  const wear = id => s.parts[id].w < BAD ? -4 : 0, c = v => Math.max(0, Math.min(10, v)), psi = (Math.abs(s.adj.psiF - ADJBY.psiF.std) + Math.abs(s.adj.psiR - ADJBY.psiR.std)) * .12;
  return { hp: +hp.toFixed(1), at, top: Math.round(v * 3.6 + sum(s, 'top')), t60: t60 && +t60.toFixed(1), kg: +kg.toFixed(1), grip: c(5 + sum(s, 'grip') - psi + wear('rtyre') + wear('ftyre')), brake: c(6 + sum(s, 'brake') + wear('fpads') + wear('rpads') - s.adj.airF / 20 - (s.adj.airR || 0) / 30 - Math.max(0, (s.adj.bplay || 0) - 30) / 8), susp: c(5 + sum(s, 'susp') * .7 + wear('shock') + wear('fsealR') - (ADJBY.fair ? Math.min(4, Math.abs(s.adj.fair - ADJBY.fair.std) / 5) : 0)), comfort: c(5 + sum(s, 'comfort') * 1.3) };
}

// ---------- jobs ----------
const hurt = (...ids) => s => ids.forEach(i => s.parts[i].w = Math.round(rr(6, 24)));
export const JOBS = [
  { t: 'It will not start', who: 'Trail rider', say: 'It ran fine on Sunday. Today the starter turns the engine, I can smell fuel, but it never fires.', set: hurt('plug'), pay: 60, tip: 'Fuel and turning are fine. What is missing is the spark.' },
  { t: 'Oil service', who: 'Farm worker', say: 'I ride it every day on the farm and I cannot remember the last oil change.', set: s => { s.oilq = 12; s.parts.ofilter.w = 14; }, pay: 90, tip: 'Skid plate, drain bolt, then the filter. Refit the bolt before you pour new oil.' },
  { t: 'No pull at high revs', who: 'Enduro rider', say: 'After a very dusty race it got slow. It starts, but it has no strength.', set: hurt('afilter'), pay: 70, tip: 'Where does the dust end up? The air filter is behind the right side cover. Nothing else has to come off.' },
  { t: 'Screaming front brake', who: 'Weekend rider', say: 'The front brake makes a metal noise and the lever feels strange.', set: hurt('fpads'), pay: 95, tip: 'Take the caliper off, then the pads.' },
  { t: 'Flat rear tyre', who: 'Student', say: 'I hit a sharp stone. The rear tyre goes flat in ten minutes.', set: s => { hurt('rtube')(s); s.adj.psiR = 2; }, pay: 110, tip: 'Wheel, tyre, tube. Then set tyre pressure and chain slack.' },
  { t: 'Clank clank clank', who: 'Delivery rider', say: 'The chain makes noise and jumps when I accelerate.', set: s => { hurt('chain', 'fsprocket', 'rsprocket')(s); s.adj.slack = 66; }, pay: 210, tip: 'Chain and both sprockets wear together. Change all three.' },
  { t: 'Ticking engine', who: 'Retired mechanic', say: 'I hear tick, tick, tick from the top of the engine. I know what it is, but my back hurts.', set: s => { s.adj.vin = +(OK('vin')[1] * 2).toFixed(2); s.adj.vex = +(OK('vex')[1] * 1.8).toFixed(2); }, pay: 150, tip: 'Nothing is broken. Open the head cover and set both valve clearances.' },
  { t: 'Big crash', who: 'Beginner', say: 'I fell on the left side. Please make it straight again.', set: hurt('bars', 'clever', 'shroudL', 'ffender', 'gripL'), pay: 230, tip: 'Check the left side: grip, lever, handlebar, shroud. And the front fender.' },
  { t: 'Oil on the fork', who: 'Motocross fan', say: 'There is oil running down both fork legs and the front dives.', set: hurt('fsealR', 'fsealL'), pay: 220, tip: 'Both legs must come out of the clamps to change the seals.' },
  { t: 'Revs up, does not go', who: 'Trail guide', say: 'On hills the engine screams but the bike slows down.', set: s => { hurt('plates')(s); s.adj.play = 3; }, pay: 240, tip: 'Clutch. Plates and cable free play.' },
  { t: 'Dead battery, again', who: 'Teacher', say: 'I bought a new battery last month and it is flat again.', set: s => { hurt('battery', 'stator')(s); }, pay: 260, tip: 'A battery that keeps dying is not being charged. Look at the generator side.' },
  { t: 'It bounces like a horse', who: 'Cowboy', say: 'The rear jumps up and down after every hole.', set: hurt('shock'), pay: 520, tip: 'The shock lost its oil. Many parts have to come off to reach it.' },
  { t: 'Rattle on cold start', who: 'Night guard', say: 'Every morning the left side of the engine rattles.', set: hurt('tensioner', 'camchain'), pay: 420, tip: 'The cam chain runs on the left. Its tensioner is behind the cylinder.' },
  { t: 'Blue smoke', who: 'Taxi rider', say: 'It smokes blue and I add oil every week.', set: s => { hurt('rings', 'piston')(s); s.adj.oil = Math.round(OK('oil')[0] * .0128) * 50; }, pay: 620, tip: 'Oil passes the rings. Top end off, piston out. A new head gasket is wise.' },
  { t: 'Jumps out of gear', who: 'Racer', say: 'It jumps out of third gear every time I open the throttle.', set: hurt('forks'), pay: 980, tip: 'The biggest job: the engine cases must be split to reach the shift forks.' },
];
export function randomJob() { const js = [pick(JOBS), pick(JOBS)], two = js[0] !== js[1], extra = pick(['fbearing', 'rbearing', 'hbearing', 'rpads', 'reg', 'coil', 'fpump', 'starter', 'gasket', 'ecu'].filter(id => BY[id])); return { t: 'Abandoned bike', who: 'Neighbour', say: `I found it in a barn. ${js[0].say}${two ? ' Also: ' + js[1].say.charAt(0).toLowerCase() + js[1].say.slice(1) : ''}`, set: s => { js.forEach(j => j.set(s)); s.parts[extra].w = 12; }, pay: js[0].pay + (two ? js[1].pay : 0) + 160 + Math.round(BY[extra].price * 1.3), tip: 'More than one fault. Inspect everything you uncover.' }; }
JOBS.push({ t: 'Dark trail', who: 'Night rider', pay: 210, say: 'The headlight went out in the middle of the forest. I pushed the bike home.', tip: 'The battery and the wires are fine. The headlight itself is dead, and it sits on the front cowl.', set: hurt('lamp') });
if (BIKE === 'cb') {
  const J = (t, x) => Object.assign(JOBS.find(j => j.t === t), x);
  J('No pull at high revs', { say: 'It got slow on the highway. It starts, but it has no strength.', who: 'Commuter', tip: 'Where does the dust end up? Seat, left side panel, then the air filter.', pay: 90 });
  J('Flat rear tyre', { say: 'I rode over a nail. The rear tyre goes flat in ten minutes.', set: s => { hurt('rtyre')(s); s.adj.psiR = 6; }, pay: 330, tip: 'This tyre has no inner tube, so change the tyre. Then set the pressure and the chain slack.' });
  J('Clank clank clank', { pay: 320 }); J('Blue smoke', { pay: 890 }); J('Dead battery, again', { pay: 390 }); J('It bounces like a horse', { pay: 640, say: 'The rear jumps up and down after every bump in the road.', who: 'Commuter' }); J('Dark trail', { t: 'Dark highway', pay: 420, say: 'The headlight went out on the highway at night. I came home behind a truck.', tip: 'The battery and the wires are fine. The headlight sits behind the front cowl.' }); J('Oil on the fork', { who: 'Courier' }); J('Revs up, does not go', { who: 'Traveller' });
  J('Big crash', { pay: 520, set: hurt('bars', 'clever', 'shroudL', 'mirrorL', 'gripL'), tip: 'Check the left side: mirror, grip, lever, handlebar and tank cover.' }); J('Oil service', { tip: 'Belly pan, drain bolt, then the filter. Refit the bolt before you pour new oil.' });
  JOBS.push({ t: 'It boils in traffic', who: 'City rider', pay: 340, say: 'In slow traffic the red temperature light comes on.', tip: 'The coolant does not move. Look at the water pump, and fill the coolant again.', set: s => { hurt('wpump')(s); s.adj.cool = 45; } }, { t: 'Cracked windscreen', who: 'Traveller', pay: 160, say: 'A stone flew up from a truck and cracked my windscreen.', tip: 'Only the windscreen. It comes off with Allen keys.', set: hurt('screen') });
}
if (BIKE === 'r450' || BIKE === 'r12') {
  const J = (t, x) => Object.assign(JOBS.find(j => j.t === t), x);
  for (const t of ['Dead battery, again', 'Dark trail']) JOBS.splice(JOBS.findIndex(j => j.t === t), 1);
  J('It will not start', { who: 'Motocross fan', say: 'I kicked it for half an hour. I can smell fuel, but it never fires.', tip: 'Fuel is fine and the engine turns. What is missing is the spark.', pay: 75 });
  J('Oil service', { who: 'Racer', say: 'Three races on the same oil. My father says that is a crime.', set: s => { s.oilq = 12; s.adj.goil = 400; s.parts.ofilter.w = 14; }, pay: 95, tip: 'Two oils on this bike. Change the engine oil and the filter, then fill the gearbox oil to the mark.' });
  J('No pull at high revs', { pay: 85, tip: 'Where does the dust end up? The air filter is under the seat.' });
  J('Ticking engine', { pay: 210, tip: 'Nothing is broken. On this engine the clearance is set with shims, so the camshaft has to come off.' });
  J('Clank clank clank', { set: s => { hurt('chain', 'fsprocket', 'rsprocket')(s); s.adj.slack = 52; }, who: 'Racer' }); J('Big crash', { pay: 310 }); J('Oil on the fork', ADJBY.fair ? { pay: 260, tip: 'Both legs must come out of the clamps to change the seals. Then pump the air back in.' } : { pay: 260 });
  J('It bounces like a horse', { who: 'Racer', say: 'After every jump the rear kicks me up.', pay: 700 }); J('Rattle on cold start', { pay: 460 }); J('Blue smoke', { who: 'Racer', pay: 760 }); J('Jumps out of gear', { pay: 1150 }); J('Revs up, does not go', { who: 'Motocross fan', pay: 290 });
  JOBS.push({ t: 'The lever just drops', who: 'Beginner', pay: 240, say: 'I push the kick start lever and it falls with no force at all.', tip: 'The engine does not even turn. The gear of the kick start is behind the clutch cover.', set: hurt('kgear') },
    ...ADJBY.fair ? [{ t: 'The front dives', who: 'Weekend rider', pay: 70, say: 'When I brake, the front goes down to the end and hits hard.', tip: 'Nothing leaks. This fork has no steel spring: it works with air.', set: s => { s.adj.fair = 9; } }] : [{ t: 'The bars shake', who: 'Weekend rider', pay: 330, say: 'On the fast straight the handlebar starts to shake on its own.', tip: 'The bearings are fine. Look behind the front number plate.', set: hurt('sdamper') }],
    { t: 'Fell on the left side', who: 'Racer', pay: 480, say: 'I fell in the first corner. Now green water drips and it gets too hot.', tip: 'Look behind the left shroud. Then fill the coolant again.', set: s => { hurt('radiatorL', 'shroudL')(s); s.adj.cool = 30; } });
}
if (BIKE === 'ktm') {
  const J = (t, x) => Object.assign(JOBS.find(j => j.t === t), x);
  J('Oil service', { tip: 'Drain bolt first, then the filter. Refit the bolt before you pour new oil.', who: 'Enduro rider', say: 'I raced all month and forgot the oil. It came out black last time.' });
  J('No pull at high revs', { pay: 85, tip: 'Where does the dust end up? The air filter is behind the left side cover. You need no tools.' });
  J('Ticking engine', { pay: 230, tip: 'Nothing is broken. On this engine the clearance is set with shims, so the camshafts have to come off.' });
  J('Revs up, does not go', { pay: 290, set: hurt('plates'), tip: 'This clutch works with fluid, so there is no cable to set. The plates are worn.' });
  J('Clank clank clank', { pay: 260 }); J('Dead battery, again', { pay: 360 }); J('It bounces like a horse', { who: 'Racer', say: 'After every jump the rear kicks me up.', pay: 720, tip: 'The shock lost its oil. It is bolted straight to the swingarm, with no linkage.' }); J('Rattle on cold start', { pay: 520 }); J('Blue smoke', { who: 'Racer', pay: 800 }); J('Jumps out of gear', { pay: 1200 }); J('Big crash', { pay: 310 }); J('Oil on the fork', { pay: 260 }); J('Dark trail', { pay: 280 });
  JOBS.push({ t: 'Soft clutch lever', who: 'Enduro rider', pay: 210, say: 'The clutch lever goes soft and the gears crunch. There is fluid on the left side of the engine.', tip: 'Follow the clutch hose down to the engine. Change the leaking part, then bleed the air.', set: s => { hurt('cslave')(s); s.adj.airC = 70; } },
    { t: 'Fell on the left side', who: 'Racer', pay: 480, say: 'I fell in the first corner. Now green water drips and it gets too hot.', tip: 'Look behind the left shroud. Then fill the coolant again.', set: s => { hurt('radiatorL', 'shroudL')(s); s.adj.cool = 30; } });
}
if (BIKE === 'cg') {
  const J = (t, x) => Object.assign(JOBS.find(j => j.t === t), x);
  J('It will not start', { who: 'Delivery rider', say: 'I have twelve pizzas in the box. The starter turns the engine, I can smell fuel, but it never fires.', pay: 45 });
  J('Oil service', { who: 'Delivery rider', say: 'I ride 200 km a day and I cannot remember the last oil change.', set: s => { s.oilq = 12; }, pay: 60, tip: 'Only the drain bolt: this engine has no paper filter. Refit the bolt before you pour one litre of new oil.' });
  J('No pull at high revs', { who: 'Commuter', say: 'It got slow on the highway. It starts, but it has no strength.', pay: 60 });
  J('Flat rear tyre', { say: 'I rode over a nail. The rear tyre goes flat in ten minutes.', set: s => { hurt('rtyre')(s); s.adj.psiR = 6; }, pay: 160, tip: 'This tyre has no inner tube, so change the tyre. Then set the pressure and the chain slack.' });
  J('Clank clank clank', { set: s => { hurt('chain', 'fsprocket', 'rsprocket')(s); s.adj.slack = 48; }, pay: 150 });
  J('Big crash', { pay: 230, set: hurt('bars', 'clever', 'shroudL', 'mirrorL', 'gripL'), tip: 'Check the left side: mirror, grip, lever, handlebar and tank cover.' });
  J('Oil on the fork', { who: 'Courier', pay: 170 }); J('Revs up, does not go', { who: 'Courier', pay: 170 }); J('Dead battery, again', { pay: 190 }); J('Rattle on cold start', { pay: 230 }); J('Blue smoke', { pay: 340 }); J('Jumps out of gear', { who: 'Commuter', pay: 560 });
  J('It bounces like a horse', { who: 'Taxi rider', say: 'With a passenger, the rear jumps up and down after every bump.', set: hurt('shock', 'shockL'), pay: 240, tip: 'This bike has two shocks, one on each side. Change both.' });
  J('Dark trail', { t: 'Dark highway', pay: 190, say: 'The headlight went out on the highway at night. I came home behind a truck.', tip: 'The battery and the wires are fine. The headlight sits behind the front mask.' });
  JOBS.push({ t: 'Dirty oil screen', who: 'Student', pay: 120, say: 'I bought it used. The seller never opened the engine, and the oil has metal dust in it.', tip: 'The oil screen and the spinning filter are behind the clutch cover. Clean them and pour new oil.', set: s => { hurt('ofilter')(s); s.oilq = 14; } });
}
if (BIKE === 'kan') {
  const J = (t, x) => Object.assign(JOBS.find(j => j.t === t), x);
  J('It will not start', { who: 'Weekend rider', pay: 45 });
  J('Oil service', { who: 'Retired mechanic', say: 'It slept two years in the garage. The oil is older than my grandson.', set: s => { s.oilq = 12; }, pay: 60, tip: 'Only the drain bolt: this engine has no paper filter. Refit the bolt before you pour one litre of new oil.' });
  J('No pull at high revs', { who: 'Commuter', say: 'It got slow on the highway. It starts, but it has no strength.', pay: 55 });
  J('Flat rear tyre', { say: 'I rode over a nail. The rear tyre goes flat in ten minutes.', set: s => { hurt('rtyre')(s); s.adj.psiR = 6; }, pay: 170, tip: 'Muffler, axle, brake plate, wheel, tyre. Then set the pressure, the chain slack and the brake pedal.' });
  J('Clank clank clank', { set: s => { hurt('chain', 'fsprocket', 'rsprocket')(s); s.adj.slack = 48; }, pay: 150 });
  J('Big crash', { pay: 240, set: hurt('bars', 'clever', 'mirrorL', 'gripL', 'sigF'), tip: 'Check the left side: mirror, grip, lever and handlebar. And the front indicators.' });
  J('Oil on the fork', { who: 'Traveller', pay: 160 }); J('Revs up, does not go', { who: 'Traveller', pay: 150 }); J('Dead battery, again', { pay: 170 }); J('Rattle on cold start', { pay: 200 }); J('Blue smoke', { pay: 310 }); J('Jumps out of gear', { who: 'Commuter', pay: 500 });
  J('It bounces like a horse', { who: 'Traveller', say: 'With a passenger, the rear jumps up and down after every bump.', set: hurt('shock', 'shockL'), pay: 210, tip: 'This bike has two shocks, one on each side. Change both.' });
  J('Dark trail', { t: 'Dark highway', pay: 140, say: 'The headlight went out on the highway at night. I came home behind a truck.', tip: 'The battery and the wires are fine. The round headlight itself is dead.' });
  JOBS.push({ t: 'It coughs and jerks', who: 'Student', pay: 150, say: 'It sat for a year with old petrol in it. Now it starts, but it coughs when I open the throttle.', tip: 'Old petrol leaves varnish in the small holes of the carburettor. The tank has to come off first.', set: hurt('tbody') },
    { t: 'The pedal goes down', who: 'Teacher', pay: 110, say: 'I step on the rear brake and the pedal goes almost to the ground, but the bike does not stop.', tip: 'A drum brake has shoes, not pads. Change them and then set the pedal play.', set: s => { hurt('rpads')(s); s.adj.bplay = 55; } },
    { t: 'No petrol comes down', who: 'Neighbour', pay: 50, say: 'The tank is full, but the engine turns and turns with no smell of petrol.', tip: 'There is no pump here. The petrol only has to fall. What sits between the tank and the carburettor?', set: hurt('fpump') });
}
export const lit = s => !!BY.lamp && s.light !== 0 && ['lamp', 'battery', 'harness'].every(id => isOn(s, id) && s.parts[id].w >= BAD);
export function jobBike(j) { const s = newBike(true); s.paint = 1; j.set(s); return s; }
export const partPrice = (id, opt = 'std') => Math.round(BY[id].price * (opt === 'std' ? 1 : 1.6));
