// Catalogue of the Dafra Kansas 150 (custom, about 2008-2011). It starts from the CG 160 Titan list; what differs is written here.
import { PARTS as BASE, ADJ as BADJ, GROUPS } from './parts-cg.js';
export { GROUPS };
const P = [], CG = Object.fromEntries(BASE.map(q => [q.id, q])); let G; const g = k => { G = k; };
const o = (id, name, note, fx = {}, look) => ({ id, name, note, fx, look });
// c = part from the CG 160, with changes. n = part that only this bike has. need: '' = nothing in the way, null = same as there.
const c = (id, need, x = {}) => { if (!CG[id]) throw Error(id); P.push({ ...CG[id], group: G, need: need === null ? CG[id].need : need ? need.split(' ') : [], ...x }); };
const n = (id, en, pt, tool, nm, need, price, does, ptd, x = {}) => P.push({ id, en, pt, group: G, tool, nm, need: need ? need.split(' ') : [], price, does, ptd, ...x });
const PAINT = ['#e2560a', '#b9bcbe', '#17181a', '#a80a15', '#1d3f9e', '#f2f2ef', '#f0c419', '#1f8a4c'], CHROME = ['#eef1f4', '#1c1d20', '#c79a35'], RIM = ['#c2c5c8', '#1a1b1d', '#c79a35', '#b01822', '#2b63c9'];

g('body');
n('pillion', 'Passenger seat', 'Banco do garupa', 'small', 10, '', 34, 'A small second seat behind the rider.', 'Um segundo banco pequeno atrás do piloto.', { paint: ['#1c1d1f', '#5a3a26', '#7a1016', '#3a3d42'] });
c('seat', 'pillion', { price: 48, does: 'Low and wide, as on a big cruiser. Your feet reach the ground with ease.', ptd: 'Baixo e largo, como numa custom grande. Os pés chegam fácil no chão.', opts: undefined });
c('sideR', '', { price: 40, does: 'Painted cover with the name of the maker. In this game the air filter is behind it.', ptd: 'Tampa pintada com o nome da marca. Neste jogo o filtro de ar fica atrás dela.', paint: PAINT });
c('sideL', '', { price: 40, does: 'Painted cover. In this game the battery is behind it.', ptd: 'Tampa pintada. Neste jogo a bateria fica atrás dela.', paint: PAINT });
c('shroudR', '', { en: 'Right tank trim', pt: 'Friso direito do tanque', price: 26, does: 'Chrome blade along the lower edge of the tank. Only for looks.', ptd: 'Friso cromado na borda de baixo do tanque. É só enfeite.', paint: CHROME });
c('shroudL', '', { en: 'Left tank trim', pt: 'Friso esquerdo do tanque', price: 26, does: 'Chrome blade along the lower edge of the tank. Only for looks.', ptd: 'Friso cromado na borda de baixo do tanque. É só enfeite.', paint: CHROME });
c('fcap', '', { price: 18 });
n('tcover', 'Tank console', 'Console do tanque', 'small', 5, 'fcap', 52, 'Chrome cover on the tank. A small display in it shows the gear.', 'Capa cromada em cima do tanque. Um pequeno visor nela mostra a marcha.');
c('tank', 'seat tcover shroudR shroudL fpump', { price: 170, does: 'Painted steel, shaped like a drop. Holds about 12 litres.', ptd: 'Aço pintado, em forma de gota. Leva cerca de 12 litros.', paint: PAINT });
c('grab', '', { en: 'Luggage rack', pt: 'Bagageiro', price: 58, does: 'Chrome tubes for a small bag. The pad in the middle supports the back of the passenger.', ptd: 'Tubos cromados para uma bolsa pequena. A almofada no meio apoia as costas do garupa.', paint: CHROME });
c('tlamp', '', { price: 28 }); c('sigR', '', { price: 20 });
n('sigF', 'Front indicators', 'Setas dianteiras', 'small', 5, '', 24, 'Chrome lights on a bar between the fork legs.', 'Luzes cromadas numa barra entre as bengalas.');
n('flap', 'Inner rear mudguard', 'Para-lama traseiro interno', 'small', 10, 'tlamp sigR', 24, 'Black plastic. It holds the number plate and keeps water off the engine.', 'Plástico preto. Segura a placa e não deixa a água chegar ao motor.');
c('rfender', 'seat grab flap', { price: 70, does: 'Painted, wide and round. It carries the lamp and the indicators.', ptd: 'Pintado, largo e arredondado. Leva a lanterna e as setas.', paint: PAINT });
c('ffender', '', { price: 62, does: 'One deep painted piece that wraps the wheel.', ptd: 'Uma peça pintada e funda que abraça a roda.', paint: PAINT });

g('bars');
for (const q of ['mirrorR', 'mirrorL']) c(q, '', { price: 14, paint: CHROME }); c('gripL', '', { price: 7 }); c('gripR', '', { price: 7 });
c('clever', '', { price: 10 }); c('blever', '', { price: 10 }); c('switches', 'gripL', { price: 34 }); c('throttle', 'gripR', { price: 30 });
c('tcable', 'throttle tank', { price: 11 }); c('ccable', 'clever', { price: 10 });
c('dash', '', { price: 58, does: 'One round clock with a needle, in a chrome case.', ptd: 'Um relógio redondo com ponteiro, numa caixa cromada.' });
c('bars', null, { price: 42, does: 'Wide chrome tube. The grips point back, so you sit upright.', ptd: 'Tubo cromado e largo. As manoplas apontam para trás, e você vai sentado reto.', paint: CHROME });

g('front');
c('faxle', '', { price: 12 }); c('fwheel', 'faxle', { price: 120, does: '18-inch cast aluminium wheel with five wide spokes.', ptd: 'Roda de liga leve aro 18 com cinco raios largos.', paint: RIM });
c('fbearing', 'fwheel fdisc', { price: 11 });
c('ftyre', 'fwheel', { price: 40, does: '2.75-18 road tyre, narrow for its size.', ptd: 'Pneu de rua 2.75-18, bem estreito.' });
c('forkR', 'fwheel ffender', { price: 96, does: 'Spring and oil damper with a chrome tube.', ptd: 'Mola e amortecedor a óleo, com tubo cromado.' }); c('forkL', 'fwheel ffender fcaliper fhose', { price: 96, does: 'On this bike the left leg carries the brake caliper.', ptd: 'Nesta moto é a bengala esquerda que leva a pinça de freio.' });
c('fsealR', 'forkR', { price: 6 }); c('fsealL', 'forkL', { price: 6 }); c('topclamp', 'bars dash', { price: 40 }); c('stem', 'topclamp forkR forkL sigF lamp', { price: 56 }); c('hbearing', null, { price: 15 });

g('rear');
c('raxle', 'muffler', { price: 13 }); c('chain', 'cguide', { price: 28 });
c('rwheel', 'raxle chain bplate', { price: 135, does: '16-inch wheel, smaller than the front one. The brake drum is part of it.', ptd: 'Roda aro 16, menor que a da frente. O tambor de freio faz parte dela.', paint: RIM });
c('rbearing', 'rwheel rpads', { price: 11 });
c('rtyre', 'rwheel', { price: 50, does: '3.50-16 road tyre. Wide and round, for a soft ride.', ptd: 'Pneu de rua 3.50-16. Largo e redondo, para rodar macio.' });
c('rsprocket', 'rwheel', { price: 18, does: '41 teeth in this game. More teeth: stronger pull, lower top speed.', ptd: 'Com 41 dentes neste jogo. Mais dentes: mais força, menos velocidade.', opts: [o('std', '41 teeth', 'Standard'), o('t39', '39 teeth', 'Faster on open roads', { rear: 39 }), o('t43', '43 teeth', 'Climbs better', { rear: 43 })] });
c('cush', 'rsprocket', { price: 8 }); c('cguide', '', { en: 'Chain guard', pt: 'Capa da corrente', price: 14, does: 'Black cover over the chain. It keeps your trousers clean.', ptd: 'Capa preta em cima da corrente. Deixa a calça limpa.' });
const SH = { paint: CHROME, does: 'One of two shocks: chrome cover on top, spring and oil damper below.', ptd: 'Um dos dois amortecedores: capa cromada em cima, mola e óleo embaixo.', opts: [o('std', 'Standard', 'Soft'), o('gas', 'Gas shock', 'Firmer, for two people', { susp: 2 }, { mat2: 'gold' })] };
c('shock', 'grab muffler', { price: 48, ...SH }); c('shockL', 'grab', { price: 48, ...SH });
c('swing', 'rwheel shock shockL cguide hangR hangL', { price: 88 });

g('brakes');
c('fmaster', null, { price: 40 }); c('fhose', '', { price: 15, does: 'Carries the brake fluid. Remove it and you must bleed out the air.', ptd: 'Leva o fluido de freio. Se tirar, precisa sangrar o ar.' });
c('fcaliper', '', { price: 58, does: 'Squeezes the pads on the disc. On this bike it sits on the left.', ptd: 'Aperta as pastilhas contra o disco. Nesta moto fica do lado esquerdo.' }); c('fpads', null, { price: 11 });
c('fdisc', 'fwheel', { price: 34, does: 'Steel disc full of small holes. No ABS on this bike.', ptd: 'Disco de aço cheio de furinhos. Esta moto não tem ABS.' });
n('brod', 'Rear brake rod', 'Varão do freio traseiro', 'small', 0, '', 9, 'Steel rod from the pedal to the rear drum. The nut at the end sets the pedal play.', 'Vareta de aço que vai do pedal até o tambor. A porca na ponta regula a folga do pedal.');
n('bplate', 'Rear brake plate', 'Espelho do freio traseiro', 'small', 22, 'raxle brod', 38, 'Closes the drum. The small arm outside turns a cam that opens the shoes.', 'Fecha o tambor. O bracinho de fora gira um came que abre as lonas.');
n('rpads', 'Rear brake shoes', 'Lonas do freio traseiro', 'hand', 0, 'bplate', 12, 'Two curved shoes push against the inside of the hub. Rain does not reach them.', 'Duas sapatas curvas empurram o cubo por dentro. A chuva não chega nelas.', { opts: [o('std', 'Standard', 'Good for every day'), o('race', 'Sport shoes', 'Bite harder', { brake: 1 })] });
c('pedal', 'brod', { price: 16, does: 'Set far forward, next to the footpeg. It pulls the rod to the rear drum.', ptd: 'Fica bem na frente, ao lado da pedaleira. Puxa o varão até o tambor.' });

g('top');
c('plug', '', { price: 5 }); c('hcover', 'tank plug', { price: 26 }); c('ccover', '', { price: 12 }); c('rockers', null, { price: 36 }); c('tensioner', '', { price: 16 }); c('cam', null, { price: 50 });
c('head', null, { price: 170 }); c('valves', null, { price: 38 }); c('gasket', null, { price: 8 });
c('cylinder', null, { price: 72, does: '62 mm bore. The fins shed the heat, because this engine is cooled by air.', ptd: 'Furo de 62 mm. As aletas soltam o calor, porque este motor é resfriado a ar.' });
c('piston', null, { price: 32, does: 'Moves only 49.5 mm up and down, much less than its width. Total: 149.5 cc.', ptd: 'Sobe e desce só 49,5 mm, bem menos que a sua largura. No total: 149,5 cm³.', opts: [o('std', 'Standard', 'For petrol'), o('hc', 'High compression', 'Needs good fuel', { hp: 1 })] }); c('rings', null, { price: 12 });

g('bottom');
for (const q of ['drain', 'rcover', 'ofilter', 'plates', 'basket', 'oilpump', 'pgear', 'caseR', 'drum', 'forks', 'main', 'counter', 'balancer', 'crank', 'caseL', 'mounts']) c(q, q === 'rcover' ? 'drain pedal ccable' : null, { price: Math.round(CG[q].price * .85) });

g('left');
c('shifter', '', { price: 12, does: 'One down, four up. The lever sits far forward.', ptd: 'Uma para baixo, quatro para cima. A alavanca fica bem na frente.' }); c('scover', 'shifter', { price: 14 });
c('fsprocket', null, { price: 9 }); for (const q of ['lcover', 'stator', 'flywheel', 'startgear', 'camchain']) c(q, null, { price: Math.round(CG[q].price * .85) });

g('air');
c('afilter', 'sideR', { price: 8, does: 'Foam with a little oil in it. Wash it, dry it, oil it again.', ptd: 'Espuma com um pouco de óleo. Lave, seque e passe óleo de novo.', clean: 1, opts: [o('std', 'Standard', 'Foam'), o('flow', 'High flow', 'Breathes more freely', { hp: .4 }, { mat: 'blue' })] });
c('airbox', null, { price: 30 });
c('tbody', 'tank airbox', { en: 'Carburettor', pt: 'Carburador', price: 64, does: 'Mixes air and petrol with no electronics: the air itself sucks the fuel out of a small bowl.', ptd: 'Mistura ar e gasolina sem eletrônica: o próprio ar puxa o combustível de uma cuba pequena.' });
c('fpump', '', { en: 'Fuel tap', pt: 'Torneira de combustível', tool: 'small', nm: 9, price: 14, does: 'Open, closed or reserve. The petrol runs down to the carburettor by its own weight: there is no pump.', ptd: 'Aberta, fechada ou reserva. A gasolina desce até o carburador pelo próprio peso: não tem bomba.' });
c('muffler', '', { price: 90, does: 'Long and chromed. It gets wider to the back.', ptd: 'Comprido e cromado. Vai ficando mais largo para trás.', opts: [o('std', 'Standard', 'Quiet'), o('race', 'Open pipe', 'Louder, 1.4 kg lighter', { hp: .6, kg: -1.4, loud: 1 }, { mat: 'dark' })] });
c('header', null, { price: 48, does: 'Chrome pipe. It runs down in front of the engine and under it.', ptd: 'Tubo cromado. Desce na frente do motor e passa por baixo dele.' });

g('elec');
c('battery', 'sideL', { price: 28, does: '12 volts. It feeds the starter, the lights and the horn.', ptd: '12 volts. Alimenta a partida, as luzes e a buzina.' });
c('ecu', 'seat', { en: 'CDI unit', pt: 'Módulo CDI', price: 30, does: 'Decides when the plug sparks. That is all it does: the fuel is the job of the carburettor.', ptd: 'Decide a hora da faísca. É só isso que ele faz: do combustível quem cuida é o carburador.' });
c('reg', '', { price: 20 }); c('coil', '', { price: 16 });
c('lamp', '', { price: 55, does: 'Big and round, in a chrome bowl. It uses a normal bulb.', ptd: 'Grande e redondo, numa caneca cromada. Usa lâmpada comum.', opts: [o('std', 'Standard', 'Warm light'), o('led', 'LED bulb', 'Whiter and brighter', { comfort: .5 })] });
n('horn', 'Horns', 'Buzinas', 'small', 10, '', 15, 'Two round chrome horns in front of the engine.', 'Duas buzinas redondas e cromadas na frente do motor.');
c('starter', '', { price: 48 }); c('harness', 'tank coil ecu battery reg lamp', { price: 62 });

g('frame');
c('pegR', '', { price: 10 }); c('pegL', '', { price: 10 });
for (const q of ['hangR', 'hangL']) c(q, q === 'hangR' ? 'muffler' : '', { en: q === 'hangR' ? 'Right passenger footpeg' : 'Left passenger footpeg', pt: q === 'hangR' ? 'Pedaleira direita do garupa' : 'Pedaleira esquerda do garupa', price: 26, does: 'Aluminium triangle with the footpeg of the passenger.', ptd: 'Triângulo de alumínio com a pedaleira do garupa.' });
c('sstand', '', { price: 16 });
c('frame', '', { does: 'Steel tubes. One comes down in front of the engine and two pass under it. Everything else hangs from it, so it stays on the stand.', ptd: 'Tubos de aço. Um desce na frente do motor e dois passam por baixo. Tudo fica preso nele, por isso ele fica no cavalete.', paint: ['#17181a', '#b3b6ba', '#b01822', '#2b63c9'] });
export const PARTS = P;

// Power 13.1 cv at 8400 rpm and torque 1.13 kgf.m at 7100 rpm are from a Brazilian magazine test.
export const SPEC = { hp: 13.1, kg: 114, R: .292, drag: .2, front: 15, rear: 41, inertia: .014, cap: 36, twin: 0, v2: 1, carb: 1, lowZ: -.3, topY: -.32, max: { hp: 24, top: 150, kg: 150 }, run: [],
  curve: [[0, 3], [1500, 7], [3000, 9], [4500, 10.2], [6000, 10.9], [7100, 11.08], [8400, 10.95], [8900, 9], [9300, 5], [9800, 0]],
  plastics: ['tank', 'sideR', 'sideL', 'ffender', 'rfender'], stand: { posts: [[5.25, 1.96, .55], [8.8, 1.98, .5]], pan: 7.05 },
  about: 'This bike is modelled on the Dafra Kansas 150 of about 2008 to 2011: 149.5 cc, 62 × 49.5 mm, carburettor, 13.1 cv, 114 kg. Torque values, gear ratios, sprocket teeth, the place of some hidden parts and most settings are game values. For a real bike, use the owner’s manual. This is a fan project, not made by Dafra.' };

const A = Object.fromEntries(BADJ.map(a => [a.id, a])), same = (id, x = {}) => ({ ...A[id], ...x });
export const ADJ = [same('slack'), same('psiF', { std: 25 }), same('psiR', { std: 30, ok: [27, 33] }), same('vin', { std: .08, ok: [.06, .1] }), same('vex', { std: .1, ok: [.08, .12] }), same('gap', { std: .7, ok: [.6, .8] }), same('play'), same('idle', { tip: 'Set with the brass screw of the carburettor. Too low and the engine stalls.' }),
  same('oil', { std: 1000, ok: [900, 1100] }), same('preload'), same('airF'),
  { id: 'bplay', part: 'brod', name: 'Rear brake pedal play', unit: 'mm', min: 0, max: 60, step: 1, std: 25, ok: [20, 30], tip: 'Turn the nut at the end of the rod. Too little and the brake drags, too much and it bites late.' }];
