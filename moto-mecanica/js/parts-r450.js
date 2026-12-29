// Catalogue of the Honda CRF 450R of 2014 (motocross). Shared parts come from the CRF 300F list; what differs is written here.
import { PARTS as BASE, ADJ as BADJ, GROUPS as BG } from './parts-crf.js';
export const GROUPS = { body: BG.body, bars: BG.bars, front: BG.front, rear: BG.rear, brakes: BG.brakes, top: BG.top, bottom: BG.bottom, left: BG.left, cool: 'Cooling', air: BG.air, elec: BG.elec, frame: BG.frame };
const P = [], OLD = Object.fromEntries(BASE.map(q => [q.id, q])); let G; const g = k => { G = k; };
const o = (id, name, note, fx = {}, look) => ({ id, name, note, fx, look });
// c = same part as on the 300F, with changes. n = part that only this bike has.
const c = (id, need, x = {}) => P.push({ ...OLD[id], group: G, need: need === null ? OLD[id].need : need ? need.split(' ') : [], ...x });
const n = (id, en, pt, tool, nm, need, price, does, ptd, x = {}) => P.push({ id, en, pt, group: G, tool, nm, need: need ? need.split(' ') : [], price, does, ptd, ...x });
const PAINT = ['#d80f22', '#f2f2ef', '#17181a', '#1f5fd0', '#f07a13', '#f0c419', '#1f8a4c', '#7a7f86'], WHITE = ['#f2f2ef', '#d80f22', '#17181a', '#1f5fd0', '#f07a13', '#f0c419', '#1f8a4c', '#7a7f86'];

g('body');
c('seat', '', { price: 140, does: 'Two bolts under the rear hold it. The air filter, the ECU and the condenser are below it.', ptd: 'Dois parafusos na parte de trás seguram o banco. Embaixo ficam o filtro de ar, o módulo e o condensador.', opts: [o('std', 'Standard', '953 mm high'), o('low', 'Low seat', 'Easier to reach the ground', { comfort: 1 }, { squash: .8 }), o('grip', 'Gripper seat', 'Ribbed cover, holds you in place', { grip: 1 })] });
c('sideR', '', { nm: 10, tool: 'small', price: 48, does: 'White number plate on the side. It hides the right muffler.', ptd: 'Placa branca de número na lateral. Ela esconde o escapamento direito.', paint: WHITE });
c('sideL', '', { nm: 10, tool: 'small', price: 48, does: 'White number plate on the side. It hides the left muffler.', ptd: 'Placa branca de número na lateral. Ela esconde o escapamento esquerdo.', paint: WHITE });
c('shroudR', '', { price: 74, does: 'Guides air into the right radiator and lets you grip the bike with your knees.', ptd: 'Leva ar para o radiador direito e deixa você segurar a moto com os joelhos.', paint: PAINT }); c('shroudL', '', { price: 74, paint: PAINT });
c('fcap', '');
c('tank', 'seat shroudR shroudL fcap', { price: 260, does: 'Holds only 6.3 litres, enough for one race. The fuel pump sits inside it.', ptd: 'Leva só 6,3 litros, o bastante para uma corrida. A bomba de combustível fica dentro dele.', opts: [o('std', 'Standard', '6.3 L'), o('big', 'Long range', '9.5 L, heavier when full', { kg: 3.5, range: 60 }, { scale: 1.05 })] });
c('ffender', '', { paint: PAINT }); c('rfender', 'seat', { paint: WHITE });
n('plate', 'Number plate', 'Placa de número', 'small', 5, '', 32, 'A race bike has no headlight. This plate carries your race number.', 'Moto de corrida não tem farol. Esta placa leva o seu número.', { paint: WHITE });

g('bars');
c('gripL', ''); c('gripR', ''); c('clever', ''); c('blever', '');
n('switches', 'Engine stop button', 'Botão de desligar', 'screw', 2, 'gripL', 24, 'Press it and the spark stops. There is no start button on this bike.', 'Aperte e a faísca para. Esta moto não tem botão de partida.');
c('throttle', 'gripR'); c('tcable', 'throttle tank'); c('ccable', 'clever'); c('barpad', '');
c('bars', 'gripL throttle switches clever fmaster barpad', { price: 95, does: 'Aluminium tube with a cross bar. If it is bent, the bike pulls to one side.', ptd: 'Tubo de alumínio com barra no meio. Se entortar, a moto puxa para um lado.', opts: [o('std', 'Standard', 'Aluminium'), o('high', 'High bend', 'Better when standing up', { comfort: 1 })] });

g('front');
c('faxle', ''); c('fwheel', 'faxle', { price: 320 }); c('fbearing', null); c('ftyre', null); c('ftube', null);
const forks = [o('std', 'Standard', 'Works with air, no steel spring'), o('firm', 'Race damping', 'Better for big jumps', { susp: 2 }, { mat2: 'gold' })];
c('forkR', 'fwheel ffender', { price: 420, does: 'Upside-down fork, 48 mm tube, 310 mm of travel. Compressed air does the work of the spring.', ptd: 'Garfo invertido, tubo de 48 mm e 310 mm de curso. O ar comprimido faz o trabalho da mola.', opts: forks });
c('forkL', 'fwheel ffender fcaliper fhose', { price: 420, opts: forks });
c('fsealR', null, { price: 16, does: 'Keeps the oil and the air inside. A leak drips onto the brake.', ptd: 'Segura o óleo e o ar. Se vazar, pinga no freio.' }); c('fsealL', null, { price: 16 });
c('topclamp', 'bars plate'); c('stem', 'topclamp forkL forkR'); c('hbearing', null);

g('rear');
c('raxle', ''); c('chain', '', { does: 'Size 520, made light for racing. Clean and oil it after every race.', ptd: 'Medida 520, leve, de corrida. Limpe e lubrifique depois de cada corrida.' }); c('rwheel', null, { price: 340, does: '19-inch rim with 36 thick spokes.', ptd: 'Aro 19 com 36 raios grossos.' }); c('rbearing', null);
c('rtyre', null, { does: '120/80-19 motocross tyre. Racers change it every few races.', ptd: 'Pneu de motocross 120/80-19. Quem corre troca depois de poucas corridas.' }); c('rtube', null);
c('rsprocket', null, { does: '48 teeth as standard. More teeth: stronger pull, lower top speed.', ptd: '48 dentes de fábrica. Mais dentes: mais força e menos velocidade.', opts: [o('std', '48 teeth', 'Standard'), o('t46', '46 teeth', 'Faster on open tracks', { rear: 46 }), o('t50', '50 teeth', 'Stronger out of tight corners', { rear: 50 })] });
c('cguide', ''); c('link', null, { price: 160 });
c('shock', 'link airbox', { price: 460, opts: [o('std', 'Standard', '315 mm of wheel travel'), o('race', 'Race shock', 'Finer damping, firmer', { susp: 3, kg: -.3 }, { mat2: 'gold' })] }); c('swing', null, { price: 460, does: 'Aluminium arm that holds the rear wheel and pivots behind the engine.', ptd: 'Braço de alumínio que segura a roda traseira e gira atrás do motor.' });

g('brakes');
c('fmaster', null); c('fhose', null); c('fcaliper', null); c('fpads', null); c('fdisc', null); c('rmaster', null); c('rhose', null); c('rcaliper', null); c('rpads', null);
c('rdisc', null, { does: '240 mm steel disc.', ptd: 'Disco de aço de 240 mm.' }); c('pedal', '');

g('top');
c('plug', 'coil', { price: 16 }); c('hcover', 'tank plug', { price: 84 });
c('tensioner', '');
c('cam', 'hcover tensioner', { en: 'Unicam camshaft', pt: 'Comando Unicam', price: 210, does: 'One light camshaft works all four valves: it pushes the intake side directly and the exhaust side through a rocker arm.', ptd: 'Um só comando leve move as quatro válvulas: empurra direto as de admissão e usa um balancim nas de escape.', opts: [o('std', 'Standard', 'Strong from low revs'), o('hot', 'Race cam', 'More power high up, less low down', { hp: 2.4, rev: 400 })] });
c('rockers', 'cam', { en: 'Valve shims and rocker', pt: 'Pastilhas e balancim', price: 74, does: 'Small steel discs of exact thickness. You change them to set the valve clearance.', ptd: 'Pequenos discos de aço com espessura exata. Você troca os discos para acertar a folga das válvulas.' });
c('head', 'rockers header tbody hoses', { price: 690, opts: [o('std', 'Standard', ''), o('port', 'Ported', 'Smoother channels', { hp: 2 })] });
c('valves', null, { price: 230, does: 'The intake valves are titanium, 36 mm wide. They open and close up to 95 times a second.', ptd: 'As de admissão são de titânio, com 36 mm. Abrem e fecham até 95 vezes por segundo.' });
c('gasket', null, { price: 26, does: 'Seals the burning gas and the cooling water. Always fit a new one.', ptd: 'Veda o gás quente e a água. Coloque sempre uma nova.' });
c('cylinder', null, { price: 310, does: '96 mm bore. Water runs inside its walls, so it needs no fins.', ptd: 'Diâmetro de 96 mm. A água passa por dentro das paredes, por isso não tem aletas.' });
c('piston', null, { price: 150, does: 'Moves 62.1 mm up and down. Total: 449 cc.', ptd: 'Sobe e desce 62,1 mm. Total: 449 cc.', opts: [o('std', 'Standard', '12.5:1 compression'), o('hc', 'High compression', '13.5:1, needs race fuel', { hp: 2.2 })] }); c('rings', null, { price: 44 });

g('bottom');
c('drain', ''); n('gdrain', 'Gearbox drain bolt', 'Bujão do óleo do câmbio', 'big', 22, '', 6, 'This bike has two oils: one for the engine and one for the clutch and gearbox. This bolt drains the second one.', 'Esta moto tem dois óleos: um do motor e outro da embreagem e do câmbio. Este bujão solta o segundo.');
c('ofcover', 'drain'); c('ofilter', null);
n('kick', 'Kick start lever', 'Pedal de partida', 'small', 38, '', 78, 'There is no electric start. You push this lever down with your foot.', 'Não tem partida elétrica. Você empurra este pedal para baixo com o pé.');
c('rcover', 'ofilter pedal ccable kick wpump', { price: 150 }); c('plates', null, { price: 96 }); c('basket', null, { price: 190 }); c('oilpump', null); c('pgear', null);
n('kgear', 'Kick start gear', 'Engrenagem do pedal de partida', 'pliers', 0, 'rcover', 88, 'It catches only while you kick, then lets go. Worn teeth make the lever drop with no force.', 'Só engata enquanto você pisa e depois solta. Com os dentes gastos, o pedal desce sem força.');
c('caseR', 'mounts oilpump pgear kgear piston camchain fsprocket drain gdrain', { price: 380 }); c('drum', null); c('forks', null, { price: 84 });
c('main', null, { does: 'Turns with the clutch. Five gears.', ptd: 'Gira junto com a embreagem. Cinco marchas.' }); c('counter', null); c('balancer', null); c('crank', null, { price: 460 }); c('caseL', null, { price: 380 }); c('mounts', 'header');

g('left');
c('shifter', '', { does: 'One down, four up.', ptd: 'Uma para baixo e quatro para cima.' }); c('scover', null);
c('fsprocket', null, { does: '13 teeth as standard. One tooth here is worth more than three at the back.', ptd: '13 dentes de fábrica. Um dente aqui vale mais que três atrás.', opts: [o('std', '13 teeth', 'Standard'), o('t12', '12 teeth', 'Stronger pull, lower top speed', { front: 12 }), o('t14', '14 teeth', 'Calmer and faster', { front: 14 })] });
c('lcover', null); c('stator', null, { does: 'Copper coils that make electricity as soon as you kick. There is no battery to help.', ptd: 'Bobinas de cobre que geram energia assim que você pisa no pedal. Não há bateria para ajudar.' }); c('flywheel', null);
c('camchain', 'flywheel cam');

g('cool');
n('hoses', 'Coolant hoses', 'Mangueiras do radiador', 'screw', 3, 'shroudR shroudL', 52, 'Carry hot water to the two radiators and cool water back.', 'Levam a água quente aos dois radiadores e trazem a água fria de volta.');
n('radiator', 'Right radiator', 'Radiador direito', 'small', 10, 'hoses', 210, 'The filler cap is on this one. There is no fan: the bike needs wind to stay cool.', 'A tampa da água fica neste. Não tem ventoinha: a moto precisa de vento para não esquentar.');
n('radiatorL', 'Left radiator', 'Radiador esquerdo', 'small', 10, 'hoses', 210, 'Same job as the right one. Radiators bend easily in a fall.', 'Mesma função do direito. Radiador entorta fácil em queda.');
n('wpump', 'Water pump', "Bomba d'água", 'small', 12, 'hoses', 120, 'Pushes the coolant around the engine.', 'Empurra a água por dentro do motor.');

g('air');
c('afilter', 'seat', { price: 22, does: 'Oiled foam. Clean it after every race. It comes out from the top, under the seat.', ptd: 'Espuma com óleo. Limpe depois de cada corrida. Ela sai por cima, embaixo do banco.', opts: [o('std', 'Standard', 'Foam'), o('flow', 'High flow', 'Breathes more freely', { hp: .8 }, { mat: 'blue' })] });
c('airbox', 'sideL sideR afilter ecu cond', { price: 95 }); c('tbody', 'tank airbox', { price: 290 }); c('fpump', null);
const pipe = [o('std', 'Standard', 'Quiet'), o('race', 'Race pipe', 'Louder and lighter', { hp: 1.1, kg: -.8, loud: 1 }, { mat: 'blue' })];
c('muffler', 'sideR', { en: 'Right muffler', pt: 'Escapamento direito', price: 210, does: 'Two short mufflers keep the weight close to the middle of the bike.', ptd: 'Dois escapes curtos deixam o peso perto do meio da moto.', opts: pipe });
n('mufflerL', 'Left muffler', 'Escapamento esquerdo', 'small', 22, 'sideL', 210, 'Twin of the right one. The exhaust pipe splits in two behind the engine.', 'Irmão do direito. A curva do escape se divide em duas atrás do motor.', { opts: pipe });
c('header', 'muffler mufflerL shock', { price: 160, does: 'Leaves the front of the head, bends back on the right side and splits in two.', ptd: 'Sai da frente do cabeçote, volta pelo lado direito e se divide em duas.' });

g('elec');
c('ecu', 'seat', { price: 340, opts: [o('std', 'Standard map', ''), o('map', 'Race map', 'Sharper fuelling', { hp: 1, rev: 200 })] });
n('cond', 'Condenser', 'Condensador', 'hand', 0, 'seat', 34, 'With no battery, it stores the small current of each kick so the injection can wake up.', 'Sem bateria, ele guarda a pouca energia de cada pisada para a injeção acordar.');
c('reg', '', { does: 'Turns the current of the stator into steady voltage for the ECU and the fuel pump.', ptd: 'Transforma a corrente do estator em tensão firme para o módulo e a bomba.' }); c('coil', 'tank');
c('harness', 'tank coil ecu reg cond', { price: 160 });

g('frame');
c('pegR', ''); c('pegL', '');
c('frame', '', { does: 'Aluminium, with two wide beams around the engine. Everything else hangs from it, so it stays on the stand.', ptd: 'De alumínio, com duas vigas largas em volta do motor. Todo o resto se prende nele, por isso ele fica no suporte.', paint: ['#d0d2d4', '#1b1c1f', '#b01822', '#2b63c9'] });
export const PARTS = P;
export const SPEC = { hp: 53, kg: 110, R: .337, drag: .44, front: 13, rear: 48, inertia: .021, cap: 120, twin: 0, kick: 1, lim: 11400, red: 12500, max: { hp: 70, top: 180, kg: 150 }, run: ['radiator', 'radiatorL', 'hoses', 'wpump'],
  curve: [[0, 10], [1500, 23], [3000, 35], [4500, 42], [6000, 46], [7500, 46.8], [8500, 43.8], [9500, 38.6], [10500, 32], [11200, 24], [11800, 8], [12300, 0]],
  plastics: ['shroudR', 'shroudL', 'ffender'], stand: { top: 2.96, x: [6.35, 8.55] },
  about: 'This bike is modelled on the Honda CRF 450R of 2014: 449 cc, 96 × 62.1 mm, 13/48 teeth, 110 kg with a full tank. Torque values, gear ratios, power and most settings are game values. For a real bike, use the service manual. This is a fan project, not made by Honda.' };

const A = Object.fromEntries(BADJ.map(a => [a.id, a])), same = (id, x = {}) => ({ ...A[id], ...x });
export const ADJ = [
  same('slack', { std: 30, ok: [25, 35] }), same('psiF', { std: 15 }), same('psiR', { std: 15 }),
  { id: 'fair', part: 'forkL', name: 'Fork air pressure', unit: 'psi', min: 0, max: 50, step: 1, std: 33, ok: [31, 35], tip: 'Set it with the front wheel off the ground. Too little air and the front dives.' },
  same('vin', { std: .16, ok: [.13, .19], open: 'cam', tip: 'Set with the engine cold. A thicker shim makes the gap smaller.' }), same('vex', { std: .28, ok: [.25, .31], open: 'cam' }), same('gap'), same('play'),
  same('idle', { min: 900, std: 1700, ok: [1600, 1800] }),
  same('oil', { min: 0, max: 1200, step: 10, std: 660, ok: [640, 700], tip: 'Only for the engine. Pour it in with the drain bolt fitted.' }),
  { id: 'goil', part: 'gdrain', name: 'Gearbox oil', unit: 'ml', min: 0, max: 1200, step: 10, std: 700, ok: [670, 750], tip: 'Clutch and gears use their own oil. Never mix the two.' },
  { id: 'cool', part: 'radiator', name: 'Coolant', unit: '%', min: 0, max: 100, step: 5, std: 100, ok: [90, 100], tip: 'Fill it only when the engine is cold.' },
  same('preload'), same('airF'), same('airR'),
];
