// Catalogue of the Honda CB 450 TR (Brazil, 1986). Shared parts come from the CB 500X and Kansas 150 lists; what differs is written here.
import { PARTS as BASE, ADJ as BADJ, GROUPS as BG } from './parts-cb.js';
import { PARTS as ROAD, ADJ as RADJ } from './parts-kan.js';
import { PARTS as TRAIL } from './parts-tor.js';
export const GROUPS = Object.fromEntries(Object.entries(BG).filter(([k]) => k !== 'cool'));
const P = [], by = L => Object.fromEntries(L.map(q => [q.id, q])), CB = by(BASE), KAN = by(ROAD), TOR = by(TRAIL); let G; const g = k => { G = k; };
const o = (id, name, note, fx = {}, look) => ({ id, name, note, fx, look });
// c = part from the CB 500X, k = from the Kansas, t = from the Tornado, all with changes. n = part that only this bike has. need: '' = nothing in the way, null = same as there.
const mk = (B, id, need, x = {}) => { if (!B[id]) throw Error(id); P.push({ ...B[id], group: G, need: need === null ? B[id].need : need ? need.split(' ') : [], ...x }); }, c = (...q) => mk(CB, ...q), k = (...q) => mk(KAN, ...q), t = (...q) => mk(TOR, ...q);
const n = (id, en, pt, tool, nm, need, price, does, ptd, x = {}) => P.push({ id, en, pt, group: G, tool, nm, need: need ? need.split(' ') : [], price, does, ptd, ...x });
const PAINT = ['#c01019', '#6d0f1c', '#17181a', '#1d3f9e', '#b9bcbe', '#f2f2ef', '#c79a35'], METAL = ['#b4b8bd', '#1b1c1f', '#c79a35', '#b01822'], CHROME = ['#eef1f4', '#1c1d20', '#c79a35'], CASE = ['#383a3d', '#a9abad', '#b01822'];

g('body');
c('seat', '', { price: 90, does: 'One long seat with a step. The strap in the middle is for the passenger.', ptd: 'Banco inteiriço com degrau. A alça de couro no meio é para o garupa.', opts: undefined, paint: ['#1c1d1f', '#5a3a26', '#7a1016', '#3a3d42'] });
c('sideR', '', { price: 48, does: 'Painted cover with two slots and the name of the bike. In this game the battery is behind it.', ptd: 'Tampa pintada com dois rasgos e o nome da moto. Neste jogo a bateria fica atrás dela.', paint: PAINT });
c('sideL', '', { price: 48, does: 'Painted cover with two slots and the name of the bike. In this game the air filter is behind it.', ptd: 'Tampa pintada com dois rasgos e o nome da moto. Neste jogo o filtro de ar fica atrás dela.', paint: PAINT });
c('fcap', '', { price: 30, does: 'Round and chromed. It opens with the key.', ptd: 'Redonda e cromada. Abre com a chave.' });
c('tank', 'seat fcap fpump', { price: 260, does: 'Painted steel, 17 litres. The petrol runs down to the two carburettors by its own weight.', ptd: 'Aço pintado, 17 litros. A gasolina desce até os dois carburadores pelo próprio peso.', paint: PAINT });
c('tailR', 'seat', { price: 44, does: 'Painted. It follows the seat and ends in a small tail over the lamp.', ptd: 'Pintada. Acompanha o banco e termina num rabinho em cima da lanterna.', paint: PAINT }); c('tailL', 'seat', { price: 44, does: 'Painted. It follows the seat and ends in a small tail over the lamp.', ptd: 'Pintada. Acompanha o banco e termina num rabinho em cima da lanterna.', paint: PAINT });
c('tlamp', '', { price: 38 }); c('sigR', '', { price: 26 }); c('sigF', '', { price: 26, does: 'Round orange lights on both sides of the fork.', ptd: 'Luzes laranja redondas nos dois lados do garfo.' });
c('rfender', 'tlamp sigR tailR tailL', { price: 46 }); c('ffender', '', { price: 72, does: 'Painted steel. It covers a good part of the wheel.', ptd: 'Aço pintado. Cobre boa parte da roda.', paint: PAINT });

g('bars');
c('mirrorR', '', { price: 22 }); c('mirrorL', '', { price: 22 }); c('gripL', '', { price: 8 }); c('gripR', '', { price: 8 }); c('clever', '', { price: 14 }); c('blever', '', { price: 14 }); c('switches', 'gripL', { price: 48 }); c('throttle', 'gripR', { price: 40 });
k('tcable', 'throttle tank', { price: 14 }); c('ccable', 'clever', { price: 14 });
c('dash', '', { price: 120, does: 'Two clocks in one black box: speed up to 180 km/h and engine revs up to 10,000.', ptd: 'Dois relógios numa caixa preta só: velocidade até 180 km/h e giro até 10.000.' });
c('bars', null, { price: 52, does: 'High chrome tube. This is what sets the TR apart: you sit upright.', ptd: 'Tubo cromado e alto. É a marca da TR: você vai sentado reto.', opts: undefined, paint: CHROME });

g('front');
c('faxle', '', { price: 20 }); c('fwheel', 'faxle', { price: 210, does: '19-inch cast aluminium wheel. Its ten thin spokes draw a star.', ptd: 'Roda de liga leve aro 19. Os dez raios finos desenham uma estrela.', paint: ['#1d1e21', '#b4b8bd', '#c79a35', '#b01822'] });
c('fbearing', null, { price: 18 }); c('ftyre', 'fwheel', { price: 70, does: '3.60-19 road tyre with an inner tube.', ptd: 'Pneu de rua 3.60-19, com câmara.', opts: [o('std', 'Standard', 'For the road, lasts long'), o('sport', 'Sport tyre', 'More grip when dry', { grip: 1.5 })] });
t('ftube', 'ftyre', { price: 10 });
const FO = { opts: [o('std', 'Standard', '140 mm of travel'), o('firm', 'Firm spring', 'Dives less when braking', { susp: 2 })] };
c('forkR', 'fwheel ffender', { price: 150, does: 'Spring and oil damper with a chrome tube.', ptd: 'Mola e amortecedor a óleo, com tubo cromado.', ...FO }); c('forkL', 'fwheel ffender fcaliper fhose', { price: 150, does: 'On this bike the left leg carries the brake caliper.', ptd: KAN.forkL.ptd, ...FO });
c('fsealR', 'forkR', { price: 9 }); c('fsealL', 'forkL', { price: 9 }); c('topclamp', 'bars dash', { price: 70, paint: undefined }); c('stem', 'topclamp forkR forkL sigF lamp horn', { price: 90 }); c('hbearing', null, { price: 22 });

g('rear');
c('raxle', 'muffler mufflerL', { price: 22, does: 'The mufflers hide its two ends, so they come off first.', ptd: 'Os escapamentos escondem as duas pontas, então eles saem primeiro.' }); c('chain', 'cguide', { price: 52, does: 'Pulls the rear wheel. Clean and oil it often.', ptd: 'Puxa a roda traseira. Limpe e lubrifique sempre.' });
c('rwheel', 'raxle chain bplate', { price: 230, does: '18-inch cast aluminium wheel. The brake drum is part of it.', ptd: 'Roda de liga leve aro 18. O tambor de freio faz parte dela.', paint: ['#1d1e21', '#b4b8bd', '#c79a35', '#b01822'] });
k('rbearing', 'rwheel rpads', { price: 18 }); c('rtyre', 'rwheel', { price: 88, does: '4.10-18 road tyre with an inner tube.', ptd: 'Pneu de rua 4.10-18, com câmara.', opts: [o('std', 'Standard', 'For the road, lasts long'), o('sport', 'Sport tyre', 'More grip when dry', { grip: 1.5 })] });
t('rtube', 'rtyre', { price: 12 });
c('rsprocket', 'rwheel', { price: 34, does: '36 teeth, as in the Honda parts list. More teeth: stronger pull, lower top speed.', ptd: 'Com 36 dentes, como no catálogo de peças da Honda. Mais dentes: mais força, menos velocidade.', opts: [o('std', '36 teeth', 'Standard'), o('t34', '34 teeth', 'Calmer on the highway', { rear: 34 }), o('t38', '38 teeth', 'Stronger pull', { rear: 38 })] });
c('cush', 'rsprocket', { price: 14 }); c('cguide', '', { price: 22 });
const SH = { does: 'One of two shocks. A ring at the bottom sets the spring in six positions.', ptd: 'Um dos dois amortecedores. Um anel embaixo regula a mola em seis posições.', opts: [o('std', 'Standard', '97 mm of wheel travel'), o('gas', 'Gas shock', 'Firmer, for two people', { susp: 2 }, { mat2: 'gold' })], paint: undefined };
k('shock', 'muffler', { price: 80, ...SH }); k('shockL', 'mufflerL', { price: 80, ...SH });
c('swing', 'rwheel shock shockL cguide', { price: 140, does: 'Steel tubes. Holds the rear wheel and pivots behind the engine.', ptd: 'Tubos de aço. Segura a roda traseira e gira num eixo atrás do motor.' });

g('brakes');
c('fmaster', null, { price: 58 }); c('fhose', '', { price: 22 }); k('fcaliper', '', { price: 84 }); c('fpads', 'fcaliper', { price: 18 });
c('fdisc', 'fwheel', { price: 62, does: 'One steel disc on the left. The later DX got two.', ptd: 'Um disco de aço, do lado esquerdo. A DX, que veio depois, ganhou dois.' });
k('brod', '', { price: 10 }); k('bplate', 'raxle brod', { price: 48 }); k('rpads', 'bplate', { price: 16 });
k('pedal', 'brod', { price: 26, does: 'Your right foot pulls the rod of the rear drum with it.', ptd: 'O pé direito puxa com ele o varão do tambor traseiro.' });

g('top');
c('plug', '', { price: 12, does: 'One for each cylinder, screwed in from the side. No need to take the tank off.', ptd: 'Uma para cada cilindro, rosqueada pela lateral. Não precisa tirar o tanque.' });
c('hcover', 'tank', { price: 62, does: 'Lift it to reach the camshaft and the valve screws.', ptd: 'Tire para chegar ao comando e aos parafusos das válvulas.', paint: CASE });
c('tensioner', '', { price: 30 });
c('rockers', 'hcover', { en: 'Rocker arms', pt: 'Balancins', tool: 'small', nm: 12, price: 88, does: 'They pass the push of the camshaft to the valves. A small screw on each end sets the clearance.', ptd: 'Passam o empurrão do comando para as válvulas. Um parafuso pequeno em cada ponta regula a folga.' });
c('cam', 'rockers tensioner', { en: 'Camshaft', pt: 'Comando de válvulas', price: 130, does: 'One camshaft for all six valves. The chain turns it in the middle.', ptd: 'Um comando só para as seis válvulas. A corrente gira ele pelo meio.' });
c('head', 'cam header tbody plug', { price: 380, does: 'Three valves for each cylinder: two let the mixture in and one big one lets the gas out.', ptd: 'Três válvulas para cada cilindro: duas deixam a mistura entrar e uma grande deixa o gás sair.', opts: undefined });
c('valves', 'head', { price: 130, does: 'Six valves: four for the intake and two for the exhaust.', ptd: 'Seis válvulas: quatro de admissão e duas de escape.' });
c('gasket', 'head', { price: 22, does: 'Seals the burning gas and the oil. Always fit a new one.', ptd: 'Veda os gases e o óleo. Use sempre uma nova.' });
c('cylinder', 'gasket', { price: 210, does: 'Two holes of 75 mm. The fins shed the heat, because this engine is cooled by air.', ptd: 'Dois furos de 75 mm. As aletas soltam o calor, porque este motor é resfriado a ar.' });
c('piston', 'cylinder', { price: 96, does: 'Two pistons that go up and down together, 50.6 mm. Total: 447 cc.', ptd: 'Dois pistões que sobem e descem juntos, 50,6 mm. No total: 447 cm³.', opts: [o('std', 'Standard', '9.1:1 compression'), o('hc', 'High compression', 'Needs good fuel', { hp: 1.8 })] }); c('rings', null, { price: 36 });
c('camchain', 'cylinder', { price: 30, does: 'Runs in the middle, between the two cylinders, from the crankshaft to the camshaft.', ptd: 'Passa no meio, entre os dois cilindros, do virabrequim até o comando.' });

g('bottom');
c('drain', '', { price: 5 }); c('ofilter', 'drain', { tool: 'big', nm: 30, price: 9, does: 'A paper element inside a round housing in front of the engine. One long bolt in the middle holds it.', ptd: 'Um elemento de papel dentro de uma carcaça redonda na frente do motor. Um parafuso comprido no meio segura tudo.' });
n('ocool', 'Oil cooler', 'Radiador de óleo', 'small', 12, '', 90, TOR.ocool.does, TOR.ocool.ptd);
c('rcover', 'drain ccable pedal', { price: 95, does: 'Black, with a round polished cover. Clutch, oil pump and primary gear are behind it.', ptd: 'Preta, com uma tampa redonda polida. Atrás dela ficam a embreagem, a bomba de óleo e a engrenagem primária.', paint: CASE });
for (const [q, pr] of [['plates', 60], ['basket', 110], ['oilpump', 64], ['pgear', 40], ['caseR', 240], ['drum', 60], ['forks', 48], ['main', 120], ['counter', 125]]) c(q, null, { price: pr });
c('balancer', 'caseR', { en: 'Two balancer shafts', pt: 'Dois eixos balanceadores', price: 96, does: 'Both pistons move together, so the engine would shake a lot. Two weights, one in front and one behind, turned by a chain, cancel that.', ptd: 'Os dois pistões sobem e descem juntos, e o motor tremeria muito. Dois pesos, um na frente e outro atrás, girados por uma corrente, anulam isso.' });
c('crank', null, { price: 320, does: 'The two crank pins are side by side, so the pistons rise together and one of them fires on every turn.', ptd: 'Os dois colos ficam lado a lado: os pistões sobem juntos e a cada volta um deles queima.' });
c('caseL', null, { price: 230 }); c('mounts', 'header', { price: 20 });

g('left');
c('shifter', '', { price: 20 }); c('scover', 'shifter', { price: 18 });
c('fsprocket', 'scover chain', { price: 18, does: '16 teeth, as in the Honda parts list. One tooth here is worth more than two at the back.', ptd: 'Com 16 dentes, como no catálogo de peças da Honda. Um dente aqui vale mais que dois atrás.', opts: [o('std', '16 teeth', 'Standard'), o('t15', '15 teeth', 'Strong pull, lower top speed', { front: 15 }), o('t17', '17 teeth', 'Calmer and faster', { front: 17 })] });
c('lcover', '', { price: 82, paint: CASE }); c('stator', null, { price: 98 }); c('flywheel', null, { price: 130 }); c('startgear', null, { price: 52 });

g('air');
c('afilter', 'sideL', { price: 14, does: 'Foam with a little oil in it. Wash it, dry it, oil it again.', ptd: KAN.afilter.ptd, clean: 1, opts: KAN.afilter.opts }); c('airbox', 'tank battery afilter', { price: 60 });
k('tbody', 'tank airbox', { en: 'Two carburettors', pt: 'Dois carburadores', price: 190, does: 'One for each cylinder. The air itself sucks the petrol out of a small bowl. No electronics.', ptd: 'Um para cada cilindro. O próprio ar puxa a gasolina de uma cuba pequena. Sem eletrônica.' }); k('fpump', '', { price: 18 });
const MU = { opts: [o('std', 'Standard', 'Quiet'), o('race', 'Open pipe', 'Louder, 1.4 kg lighter', { hp: .8, kg: -1.4, loud: 1 }, { mat: 'dark' })] };
c('muffler', '', { price: 130, does: 'One on each side. It gets wider to the back and ends cut straight.', ptd: 'Um de cada lado. Vai alargando para trás e termina num corte reto.', ...MU });
n('mufflerL', 'Left muffler', 'Escapamento esquerdo', 'small', 22, '', 130, 'Twin of the right one. Each cylinder has its own pipe.', 'Irmão do direito. Cada cilindro tem o seu próprio cano.', MU);
c('header', 'muffler mufflerL', { price: 110, does: 'Two chrome pipes that sweep down on both sides of the engine. A small tube under it joins them.', ptd: 'Dois canos cromados que descem dos dois lados do motor. Um tubo pequeno embaixo liga os dois.', opts: undefined });

g('elec');
c('battery', 'sideR', { price: 46, does: '12 volts. It feeds the starter, the lights and the horn.', ptd: KAN.battery.ptd, opts: undefined }); k('ecu', 'seat', { price: 58 }); c('reg', 'sideL', { price: 44 });
c('coil', 'tank', { en: 'Ignition coils', tool: 'small', nm: 10, price: 40, does: 'Two coils under the tank, one for each plug. They raise 12 volts to thousands.', ptd: 'Duas bobinas embaixo do tanque, uma para cada vela. Elas sobem de 12 volts para milhares.' });
c('lamp', '', { price: 95, does: 'Big and rectangular, with a chrome rim, as was the fashion in the eighties.', ptd: 'Grande e retangular, com aro cromado, como era moda nos anos 80.', opts: [o('std', 'Standard', 'Warm light'), o('led', 'LED bulb', 'Whiter and brighter', { comfort: .5 })] });
k('horn', '', { price: 18, does: 'Two round horns under the headlight.', ptd: 'Duas buzinas redondas embaixo do farol.' });
c('starter', '', { price: 105 }); c('harness', 'tank coil ecu battery reg lamp', { price: 130 });

g('frame');
c('pegR', '', { price: 14, does: 'Steel bar with a thick round rubber.', ptd: 'Barra de aço com uma borracha grossa e redonda.' }); c('pegL', '', { price: 14 });
for (const [q, need] of [['hangR', 'pegR pedal muffler'], ['hangL', 'pegL shifter mufflerL']]) c(q, need, { price: 46, does: 'Aluminium arm with holes. It carries the footpegs of the rider and of the passenger.', ptd: 'Braço de alumínio vazado. Leva as pedaleiras do piloto e do garupa.', paint: METAL });
c('sstand', '', { price: 24 });
n('cstand', 'Centre stand', 'Cavalete central', 'big', 40, 'header', 34, 'Lifts the rear wheel off the ground. Handy when you clean the chain.', 'Tira a roda traseira do chão. Ajuda muito na hora de limpar a corrente.');
c('frame', '', { does: 'Steel tubes in the shape of a diamond. No tube passes under the engine: the engine closes the frame. Everything else hangs from it, so it stays on the stand.', ptd: 'Tubos de aço em forma de diamante. Nenhum passa embaixo do motor: é o motor que fecha o quadro. Tudo fica preso nele, por isso ele fica no cavalete.' });
export const PARTS = P;

// Power 43.3 cv at 8500 rpm and torque 4.3 kgf.m at 6500 rpm are the figures printed by the Brazilian press.
// ph = when each cylinder fires, in turns of the engine: the two pistons move together, one full turn apart in the cycle.
export const SPEC = { hp: 43.3, kg: 178, R: .32, drag: .265, front: 16, rear: 36, inertia: .038, cap: 95, twin: 1, ph: [0, 1], carb: 1, topY: -.2, lowZ: -.3, max: { hp: 60, top: 200, kg: 215 }, run: [],
  curve: [[0, 12], [1500, 26], [3000, 35], [4500, 39.4], [6500, 42.2], [7500, 39.6], [8500, 35.78], [9200, 28], [9800, 13], [10400, 0]],
  plastics: ['tank', 'sideR', 'sideL', 'tailR', 'tailL', 'ffender'], stand: { posts: [[5.75, 2.3, .55], [7.3, 2.32, .55]], pan: 6.55 },
  about: 'This bike is modelled on the Honda CB 450 TR sold in Brazil in 1986: 447 cc, two cylinders of 75 × 50.6 mm, three valves each, two carburettors, 43.3 cv, 178 kg dry. Sprocket teeth and the first five gear ratios come from the Honda parts list of the CB 450 DX. Torque values, the sixth gear, tyre pressures, chain slack and the place of some hidden parts are game values. For a real bike, use the owner’s manual. This is a fan project, not made by Honda.' };

const A = Object.fromEntries(BADJ.map(a => [a.id, a])), same = (id, x = {}) => ({ ...A[id], ...x });
export const ADJ = [same('slack', { std: 20, ok: [15, 25] }), same('psiF', { std: 26, ok: [23, 29] }), same('psiR', { std: 32, ok: [29, 35] }), same('vin', { std: .1, ok: [.08, .12] }), same('vex', { std: .14, ok: [.12, .16] }), same('gap', { std: .65, ok: [.6, .7] }), same('play'),
  same('idle', { tip: 'Set with the black screw between the two carburettors. Too low and the engine stalls.' }), same('oil', { max: 3400, std: 2500, ok: [2400, 2700] }), same('preload', { unit: 'position', max: 6, std: 2, ok: [1, 6] }), same('airF'), { ...RADJ.find(a => a.id === 'bplay') }];
