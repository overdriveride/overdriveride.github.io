// Catalogue of the KTM 350 EXC-F of 2026 (enduro). Shared parts come from the CRF 300F and CRF 450R lists; what differs is written here.
import { PARTS as BASE, ADJ as BADJ } from './parts-crf.js';
import { PARTS as RACE, ADJ as RADJ, GROUPS } from './parts-r450.js';
export { GROUPS };
const P = [], OLD = Object.fromEntries(BASE.map(q => [q.id, q])), R450 = Object.fromEntries(RACE.map(q => [q.id, q])); let G; const g = k => { G = k; };
const o = (id, name, note, fx = {}, look) => ({ id, name, note, fx, look });
// c = part from the 300F, r = part from the 450R, both with changes. n = part that only this bike has.
const mk = (B, id, need, x = {}) => P.push({ ...B[id], group: G, need: need === null ? B[id].need : need ? need.split(' ') : [], ...x }), c = (...q) => mk(OLD, ...q), r = (...q) => mk(R450, ...q);
const n = (id, en, pt, tool, nm, need, price, does, ptd, x = {}) => P.push({ id, en, pt, group: G, tool, nm, need: need ? need.split(' ') : [], price, does, ptd, ...x });
const PAINT = ['#ff5a00', '#f2f2ef', '#17181a', '#1f5fd0', '#d80f22', '#f0c419', '#1f8a4c', '#7a7f86'], METAL = ['#d3d6d9', '#1c1d20', '#ff5a00', '#c79a35', '#2b63c9'];

g('body');
c('seat', '', { price: 150, does: 'Black cover with a rough surface. The battery and the ECU are below it.', ptd: 'Capa preta com superfície áspera. A bateria e o módulo ficam embaixo.', opts: [o('std', 'Standard', '963 mm high'), o('low', 'Low seat', 'Easier to reach the ground', { comfort: 1 }, { squash: .8 }), o('grip', 'Gripper seat', 'Ribbed cover, holds you in place', { grip: 1 })], paint: ['#1c1d1f', '#ff5a00', '#24407a', '#d9d9d5'] });
c('sideR', '', { nm: 8, price: 58, does: 'Protects your leg from the hot muffler.', ptd: 'Protege sua perna do escapamento quente.', paint: PAINT });
c('sideL', '', { price: 58, does: 'It is the lid of the air filter box. Pull it off by hand, no tools.', ptd: 'É a tampa da caixa do filtro de ar. Sai puxando com a mão, sem ferramenta.', paint: PAINT });
r('shroudR', '', { price: 88, paint: PAINT }); r('shroudL', '', { price: 88, paint: PAINT });
c('fcap', '');
r('tank', 'seat shroudR shroudL fcap', { price: 280, does: 'Holds 8.5 litres. The plastic lets light through, so you can see the fuel. The pump sits inside.', ptd: 'Leva 8,5 litros. O plástico deixa passar luz, então dá para ver o combustível. A bomba fica dentro.', opts: [o('std', 'Standard', '8.5 L')] });
c('ffender', '', { paint: PAINT }); c('rfender', 'seat', { does: 'Carries the red tail light and the number plate holder.', ptd: 'Leva a lanterna vermelha e o suporte da placa.', paint: PAINT });
c('plate', 'lamp', { en: 'Headlight mask', pt: 'Máscara do farol', does: 'Orange cover around the headlight. Rubber straps hold it, so it comes off fast.', ptd: 'Capa laranja em volta do farol. Fica presa por tiras de borracha, por isso sai rápido.', paint: PAINT });
n('hguard', 'Hand guards', 'Protetores de mão', 'small', 5, '', 46, 'Keep branches and stones away from your fingers and the levers.', 'Protegem os dedos e os manetes de galhos e pedras.', { paint: PAINT });

g('bars');
c('gripL', ''); c('gripR', ''); c('clever', '', { does: 'Pushes the piston of the clutch master cylinder. It bends or snaps in a fall.', ptd: 'Empurra o pistão do cilindro mestre da embreagem. Entorta ou quebra em queda.' }); c('blever', '');
c('switches', 'gripL'); c('throttle', 'gripR'); c('tcable', 'throttle tank');
n('cmaster', 'Clutch master cylinder', 'Cilindro mestre da embreagem', 'small', 5, 'clever', 88, 'This clutch works with fluid, not with a cable. The lever pushes the fluid from here.', 'Esta embreagem funciona com fluido, não com cabo. O manete empurra o fluido daqui.');
n('chose', 'Clutch hose', 'Mangueira da embreagem', 'small', 12, '', 34, 'Carries the clutch fluid down to the engine. Remove it and you must bleed out the air.', 'Leva o fluido da embreagem até o motor. Se tirar, precisa sangrar o ar.', { paint: ['#17181a', '#b4b8bd', '#ff5a00'] });
n('cslave', 'Clutch slave cylinder', 'Cilindro auxiliar da embreagem', 'small', 10, 'chose', 76, 'Its piston pushes a rod through the engine and opens the clutch.', 'O pistão dele empurra uma vareta por dentro do motor e abre a embreagem.');
c('barpad', '', { paint: PAINT }); r('bars', 'gripL throttle switches clever cmaster fmaster barpad hguard', { does: 'Aluminium tube without a cross bar. If it is bent, the bike pulls to one side.', ptd: 'Tubo de alumínio sem barra no meio. Se entortar, a moto puxa para um lado.' });

g('front');
c('faxle', ''); c('fwheel', 'faxle', { price: 330 }); c('fbearing', null); c('ftyre', null, { does: '90/90-21 enduro tyre.', ptd: 'Pneu de enduro 90/90-21.' }); c('ftube', null);
const forks = [o('std', 'Standard', 'Soft, for trails'), o('firm', 'Race damping', 'Better for big jumps', { susp: 2 }, { mat2: 'gold' })];
c('forkR', 'fwheel ffender', { price: 430, does: 'Upside-down WP fork with steel springs, 48 mm tube, 300 mm of travel.', ptd: 'Garfo WP invertido com molas de aço, tubo de 48 mm e 300 mm de curso.', opts: forks });
c('forkL', 'fwheel ffender fcaliper fhose', { price: 430, opts: forks }); c('fsealR', null); c('fsealL', null);
c('topclamp', 'bars plate'); c('stem', 'topclamp forkL forkR'); c('hbearing', null);

g('rear');
c('raxle', ''); c('chain', ''); c('rwheel', null, { price: 350 }); c('rbearing', null);
c('rtyre', null, { does: '140/80-18 enduro tyre. Wears about twice as fast as the front.', ptd: 'Pneu de enduro 140/80-18. Gasta umas duas vezes mais rápido que o da frente.' }); c('rtube', null);
c('rsprocket', null, { does: '52 teeth as standard. More teeth: stronger pull, lower top speed.', ptd: '52 dentes de fábrica. Mais dentes: mais força e menos velocidade.', opts: [o('std', '52 teeth', 'Standard'), o('t50', '50 teeth', 'Faster on open roads', { rear: 50 }), o('t48', '48 teeth', 'Faster on open roads', { rear: 48 })] });
c('cguide', '');
c('shock', 'rwheel airbox', { price: 480, does: 'WP shock bolted straight to the swingarm, with no linkage. The system is called PDS: it gets firmer near the end of its travel.', ptd: 'Amortecedor WP preso direto na balança, sem link. O sistema se chama PDS: fica mais firme perto do fim do curso.', opts: [o('std', 'Standard', '310 mm of wheel travel'), o('race', 'Race shock', 'Finer damping, firmer', { susp: 3, kg: -.3 }, { mat2: 'gold' })], paint: ['#f2f2ef', '#ff5a00', '#f0c419', '#2b63c9'] });
r('swing', 'rwheel shock rcaliper cguide', { price: 470 });

g('brakes');
c('fmaster', null); c('fhose', null); c('fcaliper', null); c('fpads', null); c('fdisc', null, { does: '260 mm steel disc.', ptd: 'Disco de aço de 260 mm.', opts: [o('std', 'Standard', '260 mm'), o('big', 'Oversize', '270 mm', { brake: 2 }, { scale: 1.04 })] }); c('rmaster', null); c('rhose', null); c('rcaliper', null); c('rpads', null); c('rdisc', null); c('pedal', '');

g('top');
c('plug', 'coil', { price: 16 }); c('hcover', 'tank plug', { price: 84 }); c('tensioner', '');
c('cam', 'hcover tensioner', { en: 'Two camshafts', pt: 'Dois comandos de válvulas', price: 290, does: 'One camshaft for the intake valves and one for the exhaust valves (DOHC). Good for high revs.', ptd: 'Um comando para as válvulas de admissão e outro para as de escape (DOHC). Bom para giro alto.', opts: [o('std', 'Standard', 'Strong at high revs'), o('hot', 'Race cam', 'More power high up, less low down', { hp: 2, rev: 400 })] });
c('rockers', 'cam', { en: 'Finger followers and shims', pt: 'Balancins e pastilhas', price: 96, does: 'Small, light arms between the cams and the valves. Steel shims of exact thickness set the clearance.', ptd: 'Braços pequenos e leves entre os comandos e as válvulas. Pastilhas de aço com espessura exata acertam a folga.' });
r('head', 'rockers header tbody hoses', { opts: [o('std', 'Standard', ''), o('port', 'Ported', 'Smoother channels', { hp: 1.6 })] });
r('valves', null, { does: 'Two intake and two exhaust valves. They open and close up to 95 times a second.', ptd: 'Duas de admissão e duas de escape. Abrem e fecham até 95 vezes por segundo.' }); r('gasket', null);
r('cylinder', null, { does: '88 mm bore. Water runs inside its walls, so it needs no fins.', ptd: 'Diâmetro de 88 mm. A água passa por dentro das paredes, por isso não tem aletas.' });
r('piston', null, { does: 'Moves 57.5 mm up and down. Total: 350 cc.', ptd: 'Sobe e desce 57,5 mm. Total: 350 cc.', opts: [o('std', 'Standard', 'Standard compression'), o('hc', 'High compression', 'Needs race fuel', { hp: 1.8 })] }); r('rings', null);

g('bottom');
c('drain', '', { does: 'Take it out and the old oil runs into the pan. Engine, clutch and gearbox share this oil.', ptd: 'Tire e o óleo velho cai na bandeja. Motor, embreagem e câmbio usam este mesmo óleo.' }); c('ofcover', 'drain'); c('ofilter', null);
c('rcover', 'ofilter pedal wpump', { price: 150 }); c('plates', null, { price: 96 }); c('basket', null, { price: 190 }); c('oilpump', null); c('pgear', null);
c('caseR', 'mounts oilpump pgear piston camchain startgear fsprocket starter drain cslave', { price: 380 }); c('drum', null); c('forks', null, { price: 84 }); c('main', null); c('counter', null); c('balancer', null); c('crank', null, { price: 460 }); c('caseL', null, { price: 380 }); c('mounts', 'header');

g('left');
c('shifter', ''); c('scover', null);
c('fsprocket', null, { opts: [o('std', '14 teeth', 'Standard'), o('t13', '13 teeth', 'Strong pull, lower top speed', { front: 13 }), o('t15', '15 teeth', 'Calmer and faster', { front: 15 })] });
c('lcover', null); c('stator', null); c('flywheel', null); c('startgear', null); c('camchain', null);

g('cool');
r('hoses', null); r('radiator', null, { does: 'The filler cap is on this one. An orange guard keeps stones off the fins.', ptd: 'A tampa da água fica neste. Uma grade laranja protege as aletas das pedras.' }); r('radiatorL', null); r('wpump', null);

g('air');
c('afilter', 'sideL', { price: 24, does: 'Oiled foam behind the left side cover. You can change it in a minute, without tools.', ptd: 'Espuma com óleo, atrás da tampa lateral esquerda. Dá para trocar em um minuto, sem ferramenta.', opts: [o('std', 'Standard', 'Foam'), o('flow', 'High flow', 'Breathes more freely', { hp: .7 }, { mat: 'blue' })] });
c('airbox', 'seat sideL sideR afilter muffler', { price: 95 }); c('tbody', null, { price: 290, does: 'A 42 mm throttle body. The flap measures the air, the injector sprays the fuel.', ptd: 'Corpo de injeção de 42 mm. A borboleta mede o ar e o injetor joga o combustível.' }); c('fpump', null);
c('muffler', 'sideR', { price: 320, does: 'Long black muffler, only on the right side.', ptd: 'Escapamento longo e preto, só do lado direito.', opts: [o('std', 'Standard', 'Quiet'), o('race', 'Race pipe', 'Louder and lighter', { hp: 1.4, kg: -1, loud: 1 }, { mat: 'alu' })] });
c('header', 'muffler shock', { price: 170, does: 'Leaves the head on the left, loops in front of the engine and runs back on the right side.', ptd: 'Sai do cabeçote pela esquerda, dá a volta na frente do motor e segue para trás pelo lado direito.' });

g('elec');
c('battery', 'seat', { price: 130, does: 'Small lithium battery, 12.8 volts. There is no kick start, so a flat battery stops everything.', ptd: 'Bateria pequena de lítio, 12,8 volts. Não há pedal de partida, então bateria fraca para tudo.', opts: [o('std', 'Standard', 'Lithium')] });
c('ecu', 'seat', { price: 340 }); c('reg', ''); c('coil', 'tank');
c('lamp', '', { price: 150, does: 'LED light. It sits inside the orange mask.', ptd: 'Farol de LED. Fica dentro da máscara laranja.', opts: [o('std', 'Standard', 'LED'), o('led', 'Race light', 'Stronger beam')] });
n('dash', 'Speedometer', 'Velocímetro', 'small', 3, '', 120, 'Small screen above the handlebar clamp: speed, distance and engine hours.', 'Tela pequena em cima da mesa: velocidade, distância e horas de motor.');
c('starter', ''); c('harness', 'tank coil ecu battery reg lamp dash');

g('frame');
c('pegR', ''); c('pegL', ''); c('sstand', '');
c('frame', '', { does: 'Black steel tubes, with a plastic and aluminium rear part. Everything else hangs from it, so it stays on the stand.', ptd: 'Tubos de aço pretos, com a parte de trás de plástico e alumínio. Todo o resto se prende nele, por isso ele fica no suporte.', paint: ['#1b1c1f', '#ff5a00', '#d0d2d4', '#2b63c9'] });
for (const q of P) if (['fwheel', 'rwheel', 'topclamp', 'stem', 'rsprocket'].includes(q.id)) q.paint = METAL;
export const PARTS = P;
export const SPEC = { hp: 44.8, kg: 113, R: .34, drag: .43, front: 14, rear: 52, inertia: .019, cap: 100, twin: 0, led: 1, lim: 11600, red: 12500, max: { hp: 62, top: 175, kg: 150 }, run: ['radiator', 'radiatorL', 'hoses', 'wpump'],
  curve: [[0, 8], [1500, 17], [3000, 25], [4500, 30.5], [6000, 34], [7500, 35.5], [8500, 35], [9500, 33], [10500, 28.5], [11200, 22], [11900, 8], [12400, 0]],
  plastics: ['shroudR', 'shroudL', 'sideR', 'sideL', 'ffender', 'rfender', 'plate', 'hguard'], stand: { top: 3.5, x: [6.35, 8.3] },
  about: 'This bike is modelled on the KTM 350 EXC-F of 2026: 350 cc, 88 × 57.5 mm, 6 gears, 106.8 kg without fuel. Torque values, gear ratios, power and most settings are game values. For a real bike, use the service manual. This is a fan project, not made by KTM.' };
const A = Object.fromEntries([...BADJ, ...RADJ.filter(a => a.id === 'cool')].map(a => [a.id, a])), same = (id, x = {}) => ({ ...A[id], ...x });
export const ADJ = [
  same('slack'), same('psiF', { std: 13, ok: [10, 16] }), same('psiR', { std: 13, ok: [10, 16] }),
  same('vin', { std: .12, ok: [.08, .15], open: 'cam', tip: 'Set with the engine cold. A thicker shim makes the gap smaller.' }), same('vex', { std: .17, ok: [.13, .2], open: 'cam' }), same('gap', { std: 1, ok: [.95, 1.05] }),
  { id: 'airC', part: 'cslave', name: 'Air in the clutch line', unit: '%', min: 0, max: 100, step: 5, std: 0, ok: [0, 5], tip: 'Bleed the clutch until no bubbles come out.', bleed: 1 },
  same('idle', { min: 900, std: 1700, ok: [1600, 1800] }), same('oil', { min: 0, max: 1600, std: 1000, ok: [950, 1050] }), same('cool'), same('preload'), same('airF'), same('airR'),
];
