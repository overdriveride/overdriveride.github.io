// Catalogue of the Honda XR 250 Tornado of 2008 (trail). Shared parts come from the CRF 300F and Kansas 150 lists; what differs is written here.
import { PARTS as BASE, ADJ as BADJ, GROUPS } from './parts-crf.js';
import { PARTS as ROAD, ADJ as RADJ } from './parts-kan.js';
export { GROUPS };
const P = [], CRF = Object.fromEntries(BASE.map(q => [q.id, q])), KAN = Object.fromEntries(ROAD.map(q => [q.id, q])); let G; const g = k => { G = k; };
const o = (id, name, note, fx = {}, look) => ({ id, name, note, fx, look });
// c = part from the 300F, k = part from the Kansas, both with changes. n = part that only this bike has. need: '' = nothing in the way, null = same as there.
const mk = (B, id, need, x = {}) => { if (!B[id]) throw Error(id); P.push({ ...B[id], group: G, need: need === null ? B[id].need : need ? need.split(' ') : [], ...x }); }, c = (...q) => mk(CRF, ...q), k = (...q) => mk(KAN, ...q);
const n = (id, en, pt, tool, nm, need, price, does, ptd, x = {}) => P.push({ id, en, pt, group: G, tool, nm, need: need ? need.split(' ') : [], price, does, ptd, ...x });
const COL = ['#e0660c', '#f0c810', '#17181a', '#d3101f', '#f2f2ef', '#1d3f9e'], PAINT = COL, DARK = ['#17181a', '#e0660c', '#f0c810', '#d3101f', '#f2f2ef'], RIM = ['#cfd2d5', '#1c1d20', '#c79a35', '#b01822', '#2b63c9'];

g('body');
c('seat', '', { price: 70, does: 'Narrow and firm, 880 mm high. The CDI unit and the bolts of the airbox are under it.', ptd: 'Estreito e firme, com 880 mm de altura. O CDI e os parafusos da caixa de ar ficam embaixo dele.', opts: [o('std', 'Standard', '880 mm high'), o('low', 'Low seat', 'Easier to reach the ground', { comfort: 1 }, { squash: .8 })], paint: ['#1c1d1f', '#b01822', '#24407a', '#5a3a26'] });
c('sideR', '', { price: 26, does: 'Black cover in the middle of the bike. In this game the battery is behind it.', ptd: 'Tampa preta no meio da moto. Neste jogo a bateria fica atrás dela.', paint: DARK });
c('sideL', '', { price: 26, does: 'Black cover in the middle of the bike. In this game the air filter is behind it. It pops off by hand.', ptd: 'Tampa preta no meio da moto. Neste jogo o filtro de ar fica atrás dela. Sai com a mão.', paint: DARK });
n('tailR', 'Right rear cover', 'Tampa traseira direita', 'small', 5, 'sideR', 34, 'Painted cover under the seat. The muffler hides behind it.', 'Tampa pintada embaixo do banco. O escapamento fica escondido atrás dela.', { paint: PAINT });
n('tailL', 'Left rear cover', 'Tampa traseira esquerda', 'small', 5, 'sideL', 34, 'Painted cover under the seat, on the chain side.', 'Tampa pintada embaixo do banco, do lado da corrente.', { paint: PAINT });
c('shroudR', 'seat', { price: 58, does: 'One big piece with the name of the bike. It hides the tank and the oil cooler.', ptd: 'Uma peça grande com o nome da moto. Esconde o tanque e o radiador de óleo.', paint: PAINT });
c('shroudL', 'seat', { price: 58, paint: PAINT }); c('fcap', '', { price: 14 });
c('tank', 'shroudR shroudL fcap fpump', { price: 160, does: 'Holds 11.5 litres. The petrol runs down to the carburettor by its own weight.', ptd: 'Leva 11,5 litros. A gasolina desce até o carburador pelo próprio peso.', opts: undefined });
n('grab', 'Passenger grab rails', 'Alças do garupa', 'allen', 20, '', 24, 'Two steel handles under the end of the seat.', 'Duas alças de aço embaixo do fim do banco.', { paint: ['#b4b8bd', '#1c1d20', '#c79a35'] });
k('tlamp', '', { price: 24 }); k('sigR', '', { price: 14 }); k('sigF', '', { price: 14, does: 'Orange lights on both sides of the mask. For the trail they come off with ease.', ptd: 'Luzes laranja nos dois lados da máscara. Para fazer trilha, saem fácil.' });
c('ffender', '', { price: 34, paint: DARK });
c('rfender', 'seat tlamp sigR grab', { price: 38, paint: DARK });
n('flap', 'Inner rear mudguard', 'Para-lama traseiro interno', 'small', 10, 'rfender', 18, 'Black plastic. It holds the number plate and keeps water off the engine.', 'Plástico preto. Segura a placa e não deixa a água chegar ao motor.');
c('plate', 'lamp sigF', { en: 'Headlight mask', pt: 'Máscara do farol', price: 36, does: 'Painted cover around the headlight. It turns with the handlebar and shields the display.', ptd: 'Capa pintada em volta do farol. Gira junto com o guidão e protege o painel.', paint: PAINT });

g('bars');
k('mirrorR', '', { price: 10, paint: undefined }); k('mirrorL', '', { price: 10, paint: undefined }); c('gripL', '', { price: 7 }); c('gripR', '', { price: 7 });
c('clever', '', { price: 12 }); c('blever', '', { price: 12 }); c('switches', 'gripL', { price: 30 }); c('throttle', 'gripR', { price: 24 });
c('tcable', null, { price: 12, does: 'Opens the slide of the carburettor. A dry cable makes the throttle stick.', ptd: 'Abre o carburador. Um cabo seco faz o acelerador prender.' }); c('ccable', null, { price: 11 });
k('dash', 'plate', { price: 88, does: 'Small digital screen: speed, distance and clock. It has no rev counter and no fuel gauge.', ptd: 'Telinha digital: velocidade, distância e relógio. Não tem conta-giros nem marcador de combustível.' });
c('bars', 'gripL throttle switches clever fmaster mirrorL mirrorR', { price: 34, paint: ['#1c1d20', '#d3d6d9', '#c79a35', '#b01822', '#2b63c9'] });

g('front');
c('faxle', '', { price: 14 }); c('fwheel', null, { price: 130, paint: RIM }); c('fbearing', null, { price: 12 });
c('ftyre', null, { price: 48, does: '90/90-21 tyre for road and dirt.', ptd: 'Pneu 90/90-21, para asfalto e terra.' }); c('ftube', null, { price: 9 });
const FO = { opts: [o('std', 'Standard', 'Soft, for trails'), o('firm', 'Firm spring', 'Better for jumps', { susp: 2 }, { mat2: 'gold' })] };
c('forkR', null, { price: 130, does: 'Spring and oil damper, 245 mm of travel. The rubber boot keeps mud off the tube.', ptd: 'Mola e amortecedor a óleo, com 245 mm de curso. A sanfona de borracha não deixa a lama chegar no tubo.', ...FO }); c('forkL', null, { price: 130, ...FO });
c('fsealR', null, { price: 7 }); c('fsealL', null, { price: 7 }); c('topclamp', 'bars dash', { price: 60 }); c('stem', null, { price: 78 }); c('hbearing', null, { price: 18 });

g('rear');
c('raxle', '', { price: 16 }); c('chain', 'cguide', { price: 38 });
c('rwheel', 'raxle chain bplate', { price: 150, does: '18-inch rim with 36 thick spokes. The brake drum is part of the hub.', ptd: 'Aro 18 com 36 raios grossos. O tambor de freio faz parte do cubo.', paint: RIM });
c('rbearing', 'rwheel rpads', { price: 13 }); c('rtyre', null, { price: 62, does: '120/80-18 tyre for road and dirt. Wears about twice as fast as the front.', ptd: 'Pneu 120/80-18, para asfalto e terra. Gasta cerca de duas vezes mais rápido que o dianteiro.' }); c('rtube', null, { price: 10 });
c('rsprocket', null, { price: 24, does: '38 teeth in this game. More teeth: stronger pull, lower top speed.', ptd: 'Com 38 dentes neste jogo. Mais dentes: mais força, menos velocidade.', opts: [o('std', '38 teeth', 'Standard'), o('t36', '36 teeth', 'Faster on open roads', { rear: 36 }), o('t41', '41 teeth', 'Climbs better', { rear: 41 })] });
k('cguide', '', { price: 14 }); c('link', null, { price: 60 });
c('shock', 'link airbox', { price: 150, opts: [o('std', 'Standard', '242 mm of wheel travel'), o('race', 'Race shock', 'Gas reservoir, firmer', { susp: 3, kg: -.3 }, { mat2: 'gold' })], paint: ['#e3a412', '#d3121f', '#f2f2ef', '#2b63c9'] });
c('swing', 'rwheel link shock cguide', { price: 160, does: 'Made of aluminium. DHS means that the shop can set the whole bike higher or lower.', ptd: 'Feita de alumínio. DHS quer dizer que a oficina pode deixar a moto inteira mais alta ou mais baixa.' });

g('brakes');
c('fmaster', null, { price: 48 }); c('fhose', null, { price: 18 }); c('fcaliper', null, { price: 72, paint: ['#1c1d20', '#c79a35', '#b01822', '#d3d6d9'] }); c('fpads', null, { price: 13 }); c('fdisc', null, { price: 42 });
k('brod', '', { price: 9 }); k('bplate', null, { price: 40, does: 'Closes the 130 mm drum. The small arm outside turns a cam that opens the shoes.', ptd: 'Fecha o tambor de 130 mm. O bracinho de fora gira um came que abre as lonas.' }); k('rpads', null, { price: 12 });
k('pedal', 'brod', { price: 18, does: 'Your right foot pulls the rod of the rear drum with it.', ptd: 'O pé direito puxa com ele o varão do tambor traseiro.' });

g('top');
c('plug', null, { price: 6, opts: [o('std', 'Standard', 'Nickel'), o('iri', 'Iridium', 'Lasts longer, starts easier', { hp: .1 })] }); c('hcover', null, { price: 40, paint: ['#a9abad', '#2b2d30', '#b01822'] });
c('tensioner', null, { price: 22 });
c('cam', 'hcover tensioner', { en: 'Two camshafts', pt: 'Dois comandos de válvulas', price: 130, does: 'One camshaft for the intake valves and one for the exhaust valves (DOHC). Good for high revs.', ptd: 'Um comando para as válvulas de admissão e outro para as de escape (DOHC). Bom para giro alto.' });
c('rockers', 'cam', { en: 'Tappets and shims', pt: 'Tuchos e pastilhas', tool: 'hand', nm: 0, price: 46, does: 'Small steel cups between the cams and the valves. A shim of exact thickness in each one sets the clearance.', ptd: 'Copinhos de aço entre os comandos e as válvulas. Uma pastilha de espessura exata em cada um acerta a folga.' });
c('head', 'rockers header tbody', { price: 260 }); c('valves', null, { price: 64 }); c('gasket', null, { price: 11 });
c('cylinder', null, { price: 120, does: '73 mm bore. The fins shed the heat, because this engine is cooled by air.', ptd: 'Furo de 73 mm. As aletas soltam o calor, porque este motor é resfriado a ar.' });
c('piston', null, { price: 52, does: 'Moves 59.5 mm up and down. Total: 249 cc.', ptd: 'Sobe e desce 59,5 mm. No total: 249 cm³.', opts: [o('std', 'Standard', 'For petrol'), o('hc', 'High compression', '11:1, needs good fuel', { hp: 1.6 })] }); c('rings', null, { price: 18 });

g('bottom');
c('drain', '', { price: 4 }); for (const q of ['ofcover', 'ofilter', 'rcover', 'plates', 'basket', 'oilpump', 'pgear', 'caseR', 'drum', 'forks', 'main', 'counter', 'balancer', 'crank', 'caseL']) c(q, null, { price: Math.round(CRF[q].price * .6) });
n('ocool', 'Oil cooler', 'Radiador de óleo', 'small', 12, 'shroudR', 64, 'The oil runs through it and gives its heat to the wind. There is no water in this engine.', 'O óleo passa por ele e solta o calor no vento. Este motor não tem água.');
c('mounts', 'header', { price: 18 });

g('left');
for (const q of ['shifter', 'scover', 'lcover', 'stator', 'flywheel', 'startgear', 'camchain']) c(q, null, { price: Math.round(CRF[q].price * .6) });
c('fsprocket', null, { price: 11, does: '13 teeth in this game. One tooth here is worth more than three at the back.', ptd: 'Com 13 dentes neste jogo. Um dente aqui vale mais que três atrás.', opts: [o('std', '13 teeth', 'Standard'), o('t12', '12 teeth', 'Strong pull, lower top speed', { front: 12 }), o('t14', '14 teeth', 'Calmer and faster', { front: 14 })] });

g('air');
c('afilter', 'sideL', { price: 10, clean: 1 }); c('airbox', null, { price: 38 }); k('tbody', 'tank airbox', { price: 88 }); k('fpump', '', { price: 14 });
c('muffler', 'tailR', { price: 105, opts: [o('std', 'Standard', 'Quiet'), o('race', 'Race pipe', 'Louder, 1.4 kg lighter', { hp: 1, kg: -1.4, loud: 1 }, { mat: 'alu' })] });
c('header', null, { price: 52, does: 'Goes round the front of the frame and back along the right side.', ptd: 'Dá a volta na frente do quadro e segue para trás pelo lado direito.' });

g('elec');
c('battery', 'sideR', { price: 32 }); k('ecu', 'seat', { price: 38 }); c('reg', '', { price: 30 }); c('coil', null, { price: 22 });
c('lamp', '', { price: 48, does: 'It turns on with the key. The original one has a normal bulb and sits in the mask.', ptd: 'Acende quando se liga a chave. O original usa lâmpada comum e fica na máscara.', opts: [o('std', 'Standard', 'Warm light'), o('led', 'LED kit', '30 W, whiter light')] });
k('horn', '', { en: 'Horn', pt: 'Buzina', price: 8, does: 'One round horn on the left, in front of the engine.', ptd: 'Uma buzina redonda do lado esquerdo, na frente do motor.' });
c('starter', null, { price: 70 }); c('harness', null, { price: 85 });

g('frame');
c('pegR', '', { price: 14 }); c('pegL', '', { price: 14 }); k('hangR', 'muffler', { price: 18, does: 'Steel arm with the footpeg of the passenger.', ptd: 'Braço de aço com a pedaleira do garupa.' }); k('hangL', '', { price: 18, does: 'Steel arm with the footpeg of the passenger.', ptd: 'Braço de aço com a pedaleira do garupa.' });
c('sstand', '', { price: 20 });
c('frame', '', { does: 'Steel. One tube comes down in front of the engine and splits in two under it. Everything else hangs from it, so it stays on the stand.', ptd: 'De aço. Um tubo desce na frente do motor e se divide em dois embaixo dele. Tudo fica preso nele, por isso ele fica no cavalete.' });
export const PARTS = P;

// Power 23.3 cv at 7500 rpm and torque 2.42 kgf.m at 6000 rpm are the maker's figures, as printed by Motonline.
export const SPEC = { hp: 23.3, kg: 134, R: .325, drag: .22, front: 13, rear: 38, inertia: .021, cap: 50, twin: 0, carb: 1, lowZ: -.3, max: { hp: 36, top: 170, kg: 170 }, run: [],
  curve: [[0, 6], [1500, 13], [3000, 19], [4500, 22.4], [6000, 23.73], [7500, 21.85], [8300, 18.4], [9000, 10], [9600, 0]],
  plastics: ['shroudR', 'shroudL', 'tailR', 'tailL', 'plate'], stand: { posts: [[5.9, 2.78, .62], [8.3, 2.8, .6]], pan: 7.15 },
  about: 'This bike is modelled on the Honda XR 250 Tornado of 2008: 249 cc, 73 × 59.5 mm, two camshafts, carburettor, 23.3 cv, 134 kg dry. Torque values, the upper gear ratios, sprocket teeth, the place of some hidden parts and some settings are game values. For a real bike, use the owner’s manual. This is a fan project, not made by Honda.' };

const A = Object.fromEntries(BADJ.map(a => [a.id, a])), same = (id, x = {}) => ({ ...A[id], ...x });
export const ADJ = [same('slack', { std: 25, ok: [20, 30] }), same('psiF', { std: 22, ok: [19, 25] }), same('psiR', { std: 22, ok: [19, 25] }), same('vin', { std: .12, ok: [.1, .14], open: 'cam', tip: 'Set with the engine cold. A thicker shim makes the gap smaller.' }), same('vex', { ok: [.13, .17], open: 'cam' }), same('gap'), same('play'), same('idle', { tip: 'Set with the brass screw of the carburettor. Too low and the engine stalls.' }), same('oil'), same('preload'), same('airF'), { ...RADJ.find(a => a.id === 'bplay') }];
