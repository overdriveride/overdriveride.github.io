// Catalogue of the Shineray SHI 175 of 2022/2023 (trail, carburettor). Shared parts come from the CRF 300F and Kansas 150 lists; what differs is written here.
import { PARTS as BASE, ADJ as BADJ, GROUPS } from './parts-crf.js';
import { PARTS as ROAD } from './parts-kan.js';
export { GROUPS };
const P = [], CRF = Object.fromEntries(BASE.map(q => [q.id, q])), KAN = Object.fromEntries(ROAD.map(q => [q.id, q])); let G; const g = k => { G = k; };
const o = (id, name, note, fx = {}, look) => ({ id, name, note, fx, look });
// c = part from the 300F, k = part from the Kansas, both with changes. n = part that only this bike has. need: '' = nothing in the way, null = same as there.
const mk = (B, id, need, x = {}) => { if (!B[id]) throw Error(id); P.push({ ...B[id], group: G, need: need === null ? B[id].need : need ? need.split(' ') : [], ...x }); }, c = (...q) => mk(CRF, ...q), k = (...q) => mk(KAN, ...q);
const n = (id, en, pt, tool, nm, need, price, does, ptd, x = {}) => P.push({ id, en, pt, group: G, tool, nm, need: need ? need.split(' ') : [], price, does, ptd, ...x });
const PAINT = ['#c40d1c', '#141517', '#f2f2ef', '#1d3f9e', '#e0660c', '#5a6066'], DARK = ['#1d1e20', '#c40d1c', '#f2f2ef', '#1d3f9e', '#5a6066'], RIM = ['#cfd2d5', '#1c1d20', '#c79a35', '#b01822', '#2b63c9'];

g('body');
c('seat', '', { price: 48, does: 'Two levels: low for the rider, higher for the passenger. About 845 mm from the ground.', ptd: 'Tem dois níveis: baixo para o piloto, mais alto para o garupa. Fica a uns 845 mm do chão.', opts: [o('std', 'Standard', '845 mm high'), o('low', 'Low seat', 'Easier to reach the ground', { comfort: 1 }, { squash: .8 })], paint: ['#1c1d1f', '#b01822', '#24407a', '#5a3a26'] });
c('sideR', '', { price: 30, does: 'Big black cover that runs from the tank to the footpeg. In this game the battery is behind it.', ptd: 'Tampa preta grande que vai do tanque até a pedaleira. Neste jogo a bateria fica atrás dela.', paint: DARK });
c('sideL', '', { price: 30, does: 'Big black cover that runs from the tank to the footpeg.', ptd: 'Tampa preta grande que vai do tanque até a pedaleira.', paint: DARK });
n('tailR', 'Right rear cover', 'Tampa traseira direita', 'small', 5, '', 28, 'Shiny cover under the seat, with the name of the model.', 'Tampa brilhante embaixo do banco, com o nome do modelo.', { paint: ['#17181a', ...PAINT.filter(q => q !== '#141517')] });
n('tailL', 'Left rear cover', 'Tampa traseira esquerda', 'small', 5, '', 28, 'Shiny cover under the seat, with the name of the model.', 'Tampa brilhante embaixo do banco, com o nome do modelo.', { paint: ['#17181a', ...PAINT.filter(q => q !== '#141517')] });
c('shroudR', 'seat', { en: 'Right tank cover', pt: 'Capa do tanque direita', price: 54, does: 'One big plastic piece over the side of the tank. Colour on top, black below.', ptd: 'Uma peça grande de plástico por cima do lado do tanque. Colorida em cima, preta embaixo.', paint: PAINT });
c('shroudL', 'seat', { en: 'Left tank cover', pt: 'Capa do tanque esquerda', price: 54, does: 'One big plastic piece over the side of the tank. Colour on top, black below.', ptd: 'Uma peça grande de plástico por cima do lado do tanque. Colorida em cima, preta embaixo.', paint: PAINT });
c('fcap', '', { price: 12 }); c('tank', 'shroudR shroudL fcap fpump', { price: 120, does: 'Holds 15 litres. The petrol runs down to the carburettor by its own weight.', ptd: 'Leva 15 litros. A gasolina desce até o carburador pelo próprio peso.', opts: undefined });
n('grab', 'Luggage rack', 'Bagageiro', 'allen', 20, '', 34, 'Black steel tubes behind the seat, for a bag or a box.', 'Tubos de aço pretos atrás do banco, para uma bolsa ou um baú.', { paint: ['#1c1d20', '#b4b8bd', '#c79a35'] });
k('tlamp', '', { price: 22 }); k('sigR', '', { price: 14 }); k('sigF', '', { price: 14, does: 'Small arrow lights on both sides of the headlight.', ptd: 'Setas pequenas nos dois lados do farol.' });
n('beak', 'Front beak', 'Bico dianteiro', 'small', 6, '', 34, 'The high piece below the headlight. It gives the bike the look of a big traveller.', 'A peça alta embaixo do farol. Dá à moto a cara de uma aventureira grande.', { paint: PAINT });
c('ffender', '', { price: 22, does: 'Small mudguard close to the tyre. It moves up and down with the wheel.', ptd: 'Para-lama pequeno, perto do pneu. Sobe e desce junto com a roda.', paint: DARK });
c('rfender', 'seat tlamp sigR grab flap', { price: 30, paint: DARK });
n('flap', 'Inner rear mudguard', 'Para-lama traseiro interno', 'small', 10, 'sigR', 20, 'Black plastic. It holds the number plate and keeps water off the engine.', 'Plástico preto. Segura a placa e não deixa a água chegar ao motor.');
c('plate', '', { en: 'Windscreen', pt: 'Bolha', price: 40, does: 'Dark screen in front of the clocks. It pushes the wind over your chest.', ptd: 'Bolha escura na frente do painel. Joga o vento por cima do peito.', paint: DARK });

g('bars');
k('mirrorR', '', { price: 9, paint: undefined }); k('mirrorL', '', { price: 9, paint: undefined }); c('gripL', '', { price: 6 }); c('gripR', '', { price: 6 });
c('clever', '', { price: 8 }); c('blever', '', { price: 8 }); c('switches', 'gripL', { price: 24 }); c('throttle', 'gripR', { price: 18 });
c('tcable', null, { price: 9, does: 'Opens the slide of the carburettor. A dry cable makes the throttle stick.', ptd: 'Abre o carburador. Um cabo seco faz o acelerador prender.' }); c('ccable', null, { price: 9 });
k('dash', 'plate', { price: 62, does: 'Two round clocks with needles: revs on the left, speed on the right. A small number shows the gear.', ptd: 'Dois relógios redondos com ponteiro: giro à esquerda, velocidade à direita. Um número pequeno mostra a marcha.' });
c('bars', 'gripL throttle switches clever fmaster mirrorL mirrorR', { price: 28, paint: ['#1c1d20', '#d3d6d9', '#c79a35', '#b01822', '#2b63c9'] });

g('front');
c('faxle', '', { price: 11 }); c('fwheel', null, { price: 98, does: '19-inch rim with 36 spokes, smaller than on an enduro bike.', ptd: 'Aro 19 com 36 raios, menor que o de uma moto de enduro.', paint: RIM }); c('fbearing', null, { price: 9 });
c('ftyre', null, { price: 40, does: '90/90-19 tyre for road and dirt.', ptd: 'Pneu 90/90-19, para asfalto e terra.' }); c('ftube', null, { price: 8 });
const FO = { opts: [o('std', 'Standard', 'Soft'), o('firm', 'Firm spring', 'Dives less when you brake', { susp: 2 }, { mat2: 'gold' })] };
c('forkR', 'fwheel ffender', { price: 92, does: 'Spring and 171 ml of oil. The rubber boot keeps mud off the tube.', ptd: 'Mola e 171 ml de óleo. A sanfona de borracha não deixa a lama chegar no tubo.', ...FO }); c('forkL', 'fwheel ffender fcaliper fhose', { price: 92, ...FO });
c('fsealR', null, { price: 6 }); c('fsealL', null, { price: 6 }); c('topclamp', 'bars dash', { price: 42 }); c('stem', 'topclamp forkR forkL beak lamp', { price: 56 }); c('hbearing', null, { price: 14 });

g('rear');
c('raxle', '', { price: 12 }); c('chain', 'cguide', { price: 24, does: 'Carries the power to the rear wheel. The manual asks for 15 to 20 mm of slack.', ptd: 'Leva a força até a roda de trás. O manual pede de 15 a 20 mm de folga.' });
c('rwheel', null, { price: 110, does: '17-inch rim with 36 thick spokes and a disc on the right.', ptd: 'Aro 17 com 36 raios grossos e um disco do lado direito.', paint: RIM });
c('rbearing', null, { price: 10 }); c('rtyre', null, { price: 52, does: '110/90-17 tyre for road and dirt. Wears about twice as fast as the front.', ptd: 'Pneu 110/90-17, para asfalto e terra. Gasta cerca de duas vezes mais rápido que o dianteiro.' }); c('rtube', null, { price: 9 });
c('rsprocket', null, { price: 17, does: '47 teeth in this game. More teeth: stronger pull, lower top speed.', ptd: 'Com 47 dentes neste jogo. Mais dentes: mais força, menos velocidade.', opts: [o('std', '47 teeth', 'Standard'), o('t45', '45 teeth', 'Faster on open roads', { rear: 45 }), o('t50', '50 teeth', 'Climbs better', { rear: 50 })] });
k('cguide', '', { price: 11 });
c('shock', 'sideR sideL', { price: 70, does: 'One single shock in the middle of the bike, right behind the engine.', ptd: 'Um amortecedor só, no meio da moto, logo atrás do motor.', opts: [o('std', 'Standard', 'Soft'), o('race', 'Gas shock', 'Firmer, for two people', { susp: 3, kg: -.3 }, { mat2: 'gold' })], paint: ['#c8141e', '#1c1d20', '#f2f2ef', '#e3a412'] });
c('swing', 'rwheel shock cguide rcaliper rhose', { price: 96, does: 'Two square steel arms, painted black. They hold the rear wheel.', ptd: 'Dois braços quadrados de aço, pintados de preto. Seguram a roda de trás.' });

g('brakes');
c('fmaster', null, { price: 30 }); c('fhose', null, { price: 13 }); c('fcaliper', null, { price: 46, paint: ['#1c1d20', '#c79a35', '#b01822', '#d3d6d9'] }); c('fpads', null, { price: 9 }); c('fdisc', null, { price: 30, does: '250 mm disc with a wavy edge.', ptd: 'Disco de 250 mm com a borda ondulada.' });
c('rmaster', null, { price: 28, does: 'Your right foot pushes on it. With CBS the pedal also works a little of the front brake.', ptd: 'O pé direito empurra. Com o CBS, o pedal também aciona um pouco do freio da frente.' }); c('rhose', null, { price: 12 }); c('rcaliper', null, { price: 42, paint: ['#1c1d20', '#c79a35', '#b01822', '#d3d6d9'] }); c('rpads', null, { price: 9 });
c('rdisc', null, { price: 26, does: '200 mm disc. The real bike has discs on both wheels.', ptd: 'Disco de 200 mm. A moto de verdade tem disco nas duas rodas.' }); c('pedal', null, { price: 13 });

g('top');
k('plug', '', { price: 5 }); k('hcover', 'tank plug', { price: 24 }); k('ccover', '', { price: 11 }); k('rockers', null, { price: 32 }); k('tensioner', '', { price: 14 }); k('cam', null, { price: 44 });
k('head', null, { price: 140 }); k('valves', null, { price: 34 }); k('gasket', null, { price: 7 });
k('cylinder', null, { price: 64, does: '62 mm bore. The fins shed the heat, because this engine is cooled by air.', ptd: 'Furo de 62 mm. As aletas soltam o calor, porque este motor é resfriado a ar.' });
k('piston', null, { price: 28, does: 'Moves 57.5 mm up and down. Total: 173.6 cc.', ptd: 'Sobe e desce 57,5 mm. No total: 173,6 cm³.', opts: [o('std', 'Standard', 'For petrol'), o('hc', 'High compression', 'Needs good fuel', { hp: 1 })] }); k('rings', null, { price: 10 });

g('bottom');
n('drain', 'Oil drain bolt', 'Bujão do óleo', 'big', 22, '', 3, 'Low on the left side of the engine. Take it out and the old oil runs into the pan.', 'Fica embaixo, na lateral esquerda do motor. Tire e o óleo velho escorre para a bandeja.');
n('kick', 'Kick starter', 'Pedal de partida', 'small', 12, '', 16, 'The real bike can also be started with the foot. In this game the button does the work.', 'A moto de verdade também pega no pedal. Neste jogo quem dá a partida é o botão.');
for (const q of ['rcover', 'ofilter', 'plates', 'basket', 'oilpump', 'pgear', 'caseR', 'drum', 'forks', 'main', 'counter', 'balancer', 'crank', 'caseL', 'mounts']) k(q, q === 'rcover' ? 'drain kick header ccable' : null, { price: Math.round(KAN[q].price * .85) });

g('left');
k('shifter', '', { price: 9, does: 'One down, four up: five gears.', ptd: 'Uma para baixo, quatro para cima: cinco marchas.' }); k('scover', 'shifter', { price: 12 });
k('fsprocket', null, { price: 8, does: '17 teeth in this game. One tooth here is worth almost three at the back.', ptd: 'Com 17 dentes neste jogo. Um dente aqui vale quase três atrás.', opts: [o('std', '17 teeth', 'Standard'), o('t16', '16 teeth', 'Strong pull, lower top speed', { front: 16 }), o('t18', '18 teeth', 'Calmer and faster', { front: 18 })] }); for (const q of ['lcover', 'stator', 'flywheel', 'startgear', 'camchain']) k(q, null, { price: Math.round(KAN[q].price * .85) });

g('air');
c('afilter', 'seat sideR sideL', { price: 7, does: 'Foam with a little oil in it. The manual says: take off the seat and both side covers first.', ptd: 'Espuma com um pouco de óleo. O manual manda tirar antes o banco e as duas laterais.', clean: 1 }); c('airbox', null, { price: 26 }); k('tbody', 'tank airbox', { price: 46 }); k('fpump', '', { price: 9 });
c('muffler', 'tailR', { price: 74, opts: [o('std', 'Standard', 'Quiet'), o('race', 'Race pipe', 'Louder, 1.4 kg lighter', { hp: .7, kg: -1.4, loud: 1 }, { mat: 'alu' })] });
c('header', null, { price: 36, does: 'Goes round the front of the engine and back along the right side. A chrome shield protects your leg.', ptd: 'Dá a volta na frente do motor e segue para trás pelo lado direito. Uma capa cromada protege a perna.' });

g('elec');
c('battery', 'sideR', { price: 24, does: '12 volts, 7 amp-hours. It feeds the starter, the lights and the horn.', ptd: '12 volts, 7 ampères-hora. Alimenta a partida, as luzes e a buzina.' }); k('ecu', 'seat', { price: 24 }); c('reg', '', { price: 18 }); k('coil', 'tank', { price: 14 });
c('lamp', '', { price: 52, does: 'LED light with an odd shape: one big side and one small round projector.', ptd: 'Farol de LED com formato diferente: um lado grande e um projetor pequeno e redondo.', opts: undefined });
k('horn', '', { en: 'Horn', pt: 'Buzina', price: 7, does: 'One round horn on the left, in front of the engine.', ptd: 'Uma buzina redonda do lado esquerdo, na frente do motor.' });
k('starter', null, { price: 42 }); c('harness', null, { price: 60 });

g('frame');
c('pegR', '', { price: 9 }); c('pegL', '', { price: 9 }); k('hangR', '', { price: 14, does: 'Steel arm with the footpeg of the passenger.', ptd: 'Braço de aço com a pedaleira do garupa.' }); k('hangL', '', { price: 14, does: 'Steel arm with the footpeg of the passenger.', ptd: 'Braço de aço com a pedaleira do garupa.' });
c('sstand', '', { price: 14 });
c('frame', '', { does: 'Steel. One tube comes down in front of the engine and splits in two under it. Everything else hangs from it, so it stays on the stand.', ptd: 'De aço. Um tubo desce na frente do motor e se divide em dois embaixo dele. Tudo fica preso nele, por isso ele fica no cavalete.' });
export const PARTS = P;

// Power 14.2 cv at 8000 rpm, torque 14 Nm at 6500 rpm, 1.1 l of oil and 137.4 kg are from the owner's manual (2024).
export const SPEC = { hp: 14.2, kg: 137, R: .315, drag: .17, front: 17, rear: 47, inertia: .016, cap: 38, twin: 0, v2: 1, carb: 1, lowZ: -.3, topY: -.13, max: { hp: 24, top: 150, kg: 170 }, run: [],
  curve: [[0, 4], [1500, 9], [3000, 11.6], [4500, 13.2], [6500, 14], [8000, 12.46], [8600, 10], [9200, 5], [9700, 0]],
  plastics: ['shroudR', 'shroudL', 'beak'], stand: { posts: [[5.75, 2.83, .6], [8.35, 2.86, .5]], pan: 6.85 },
  about: 'This bike is modelled on the Shineray SHI 175 with carburettor, sold in Brazil since 2022: 173.6 cc, 62 × 57.5 mm, 14.2 cv, 137 kg. Oil, valve clearance, plug gap, tyre pressures and chain slack follow the owner’s manual of the maker. Torque values, gear ratios, sprocket teeth and the place of some hidden parts are game values. For a real bike, use the owner’s manual. This is a fan project, not made by Shineray.' };

const A = Object.fromEntries(BADJ.map(a => [a.id, a])), same = (id, x = {}) => ({ ...A[id], ...x });
export const ADJ = [same('slack', { std: 17, ok: [15, 20] }), same('psiF', { std: 26, ok: [24, 28] }), same('psiR', { std: 28, ok: [26, 32] }), same('vin', { std: .07, ok: [.06, .08] }), same('vex', { std: .07, ok: [.06, .08] }), same('gap', { std: .65, ok: [.6, .7] }), same('play'), same('idle', { std: 1300, ok: [1200, 1400], tip: 'Set with the brass screw of the carburettor. Too low and the engine stalls.' }), same('oil', { std: 1100, ok: [1000, 1200] }), same('preload'), ...['airF', 'airR'].filter(q => A[q]).map(q => same(q))];
