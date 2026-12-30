// Catalogue of the Honda CG 160 Titan of 2025/2026 (street). Shared parts come from the CRF 300F and CB 500X lists; what differs is written here.
import { PARTS as BASE, ADJ as BADJ } from './parts-crf.js';
import { PARTS as ROAD, GROUPS as RG } from './parts-cb.js';
export const GROUPS = Object.fromEntries(Object.entries(RG).filter(([k]) => k !== 'cool'));
const P = [], CRF = Object.fromEntries(BASE.map(q => [q.id, q])), CBX = Object.fromEntries(ROAD.map(q => [q.id, q])); let G; const g = k => { G = k; };
const o = (id, name, note, fx = {}, look) => ({ id, name, note, fx, look });
// c = part from the 300F, b = part from the 500X, both with changes. n = part that only this bike has. need: '' = nothing in the way, null = same as there.
const mk = (B, id, need, x = {}) => P.push({ ...B[id], group: G, need: need === null ? B[id].need : need ? need.split(' ') : [], ...x }), c = (...q) => mk(CRF, ...q), b = (...q) => mk(CBX, ...q);
const n = (id, en, pt, tool, nm, need, price, does, ptd, x = {}) => P.push({ id, en, pt, group: G, tool, nm, need: need ? need.split(' ') : [], price, does, ptd, ...x });
const PAINT = ['#b80d18', '#f06a12', '#9aa1a8', '#1d3f9e', '#17181a', '#f2f2ef', '#f0c419', '#1f8a4c'], METAL = ['#d3d6d9', '#1c1d20', '#c79a35', '#b01822', '#2b63c9'], RIM = ['#1a1b1d', '#c9ccd0', '#c79a35', '#b01822', '#2b63c9'];

g('body');
b('seat', '', { nm: 10, price: 60, does: 'One seat for two people, 796 mm high. The ECU is under it.', ptd: 'Banco para duas pessoas, com 796 mm de altura. O módulo ECU fica embaixo dele.', opts: [o('std', 'Standard', '796 mm high'), o('low', 'Low seat', 'Easier to reach the ground', { comfort: 1 }, { squash: .8 })], paint: ['#1c1d1f', '#5a3a26', '#7a1016', '#3a3d42'] });
b('sideR', '', { tool: 'allen', nm: 5, price: 32, does: 'The air filter is behind it. Nothing else has to come off to reach the filter.', ptd: 'O filtro de ar fica atrás dela. Não precisa tirar mais nada para chegar no filtro.', paint: ['#232427', ...PAINT] });
b('sideL', '', { tool: 'allen', nm: 5, price: 32, does: 'The battery and the fuses are behind it.', ptd: 'A bateria e os fusíveis ficam atrás dela.', paint: ['#232427', ...PAINT] });
b('shroudR', 'sideR', { price: 85, does: 'Painted plastic. The real tank is made of steel and hides under it.', ptd: 'Plástico pintado. O tanque de verdade é de aço e fica escondido embaixo.', paint: PAINT });
b('shroudL', 'sideL', { price: 85, paint: PAINT });
n('tcover', 'Centre tank cover', 'Capa central do tanque', 'small', 5, 'seat fcap', 34, 'Black strip around the fuel cap. It joins the two tank covers.', 'Faixa preta em volta da tampa do tanque. Ela une as duas carenagens.');
b('fcap', '', { price: 28 });
b('tank', 'seat shroudR shroudL tcover', { price: 190, does: 'Holds 14 litres, 2.5 of them as reserve. The fuel pump sits inside it.', ptd: 'Leva 14 litros, 2,5 deles de reserva. A bomba de combustível fica dentro.', paint: undefined });
b('tailR', 'seat grab', { price: 42, paint: ['#85878a', ...PAINT] }); b('tailL', 'seat grab', { price: 42, paint: ['#85878a', ...PAINT] });
b('grab', '', { tool: 'allen', nm: 20, price: 45, paint: METAL });
b('tlamp', 'tailR tailL', { price: 38 }); b('sigR', '', { price: 22 }); b('sigF', '', { price: 22, does: 'Orange lights on both sides of the front mask.', ptd: 'Luzes laranja nos dois lados da máscara do farol.' });
b('rfender', 'tlamp sigR', { price: 36 }); b('ffender', '', { price: 44, does: 'Painted in front, black behind. It sits close to the tyre and turns with it.', ptd: 'Pintado na frente e preto atrás. Fica perto do pneu e gira junto com ele.', paint: PAINT });
n('plate', 'Headlight mask', 'Máscara do farol', 'small', 5, 'sigF', 58, 'Painted cover around the headlight, with a small black visor on top. It turns with the handlebar.', 'Capa pintada em volta do farol, com uma pequena bolha preta em cima. Gira junto com o guidão.', { paint: PAINT });

g('bars');
b('mirrorR', '', { price: 14 }); b('mirrorL', '', { price: 14 }); b('gripL', '', { price: 8 }); b('gripR', '', { price: 8 });
b('clever', '', { price: 12 }); b('blever', '', { price: 12 }); b('switches', 'gripL', { price: 42 }); b('throttle', 'gripR', { price: 38 });
c('tcable', 'throttle tank', { price: 14 }); b('ccable', 'clever', { price: 12 });
b('dash', 'plate', { price: 130, does: 'Digital screen: speed, revs, gear, fuel and distance.', ptd: 'Tela digital: velocidade, giro, marcha, combustível e distância.' });
b('bars', 'gripL throttle switches clever fmaster mirrorL mirrorR', { price: 36, does: 'Steel tube, 22 mm. If it is bent, the bike pulls to one side.', ptd: 'Tubo de aço de 22 mm. Se entortar, a moto puxa para um lado.', opts: undefined, paint: ['#c9ccce', '#1c1d20', '#c79a35', '#b01822'] });

g('front');
b('faxle', '', { nm: 59, price: 14 });
b('fwheel', 'faxle', { price: 150, does: '18-inch cast aluminium wheel with ten thin spokes. No inner tube.', ptd: 'Roda de liga leve aro 18 com dez raios finos. Sem câmara de ar.', paint: RIM });
b('fbearing', 'fwheel fdisc', { price: 12 });
const tyre = (id, need, price, en, pt) => b(id, need, { price, does: en, ptd: pt, opts: [o('std', 'Standard', 'Good for every day'), o('sport', 'Sport tyre', 'Soft rubber, more grip', { grip: 2, top: -1 }), o('mix', 'Mixed use', 'For streets and dirt roads', { grip: -1, comfort: 1 })] });
tyre('ftyre', 'fwheel', 46, '80/100-18 road tyre, without a tube.', 'Pneu de rua 80/100-18, sem câmara.');
b('forkR', 'fwheel ffender fcaliper fhose', { price: 120, does: 'Spring and oil damper, 33 mm tube, 135 mm of travel. It carries the brake caliper.', ptd: 'Mola e amortecedor a óleo, tubo de 33 mm e 135 mm de curso. Leva a pinça de freio.' });
b('forkL', 'fwheel ffender', { price: 120 }); b('fsealR', 'forkR', { price: 7 }); b('fsealL', 'forkL', { price: 7 });
b('topclamp', 'bars dash', { nm: 74, price: 48, does: 'Clamp that holds the fork legs and the handlebar.', ptd: 'Peça que segura as bengalas e o guidão.' }); b('stem', null, { price: 66 }); b('hbearing', null, { price: 18 });

g('rear');
b('raxle', '', { nm: 59, price: 16 });
b('chain', 'cguide', { price: 34, does: 'Size 428, thinner than on big bikes. Clean and oil it often.', ptd: 'Medida 428, mais fina que a das motos grandes. Limpe e lubrifique sempre.' });
b('rwheel', 'raxle chain', { price: 165, does: '18-inch cast aluminium wheel. No inner tube.', ptd: 'Roda de liga leve aro 18. Sem câmara de ar.', paint: RIM });
b('rbearing', 'rwheel rdisc', { price: 13 }); tyre('rtyre', 'rwheel', 58, '100/80-18 road tyre. Wears about twice as fast as the front.', 'Pneu de rua 100/80-18. Gasta cerca de duas vezes mais rápido que o dianteiro.');
c('rsprocket', 'rwheel', { nm: 64, price: 22, does: '44 teeth in this game. More teeth: stronger pull, lower top speed.', ptd: 'Com 44 dentes neste jogo. Mais dentes: mais força, menos velocidade.', opts: [o('std', '44 teeth', 'Standard'), o('t42', '42 teeth', 'Faster on open roads', { rear: 42 }), o('t46', '46 teeth', 'Climbs better', { rear: 46 })] });
b('cush', 'rsprocket', { price: 9 }); b('cguide', '', { price: 14 });
const SP = ['#121315', '#b01822', '#f0c419', '#d3d6d9', '#2b63c9'];
n('shock', 'Right rear shock', 'Amortecedor direito', 'big', 24, 'muffler', 62, 'One of two shocks. Spring outside, oil damper inside, 106 mm of travel.', 'Um dos dois amortecedores. Mola por fora, óleo por dentro, 106 mm de curso.', { opts: [o('std', 'Standard', '106 mm of travel'), o('gas', 'Gas shock', 'Firmer, for two people', { susp: 2 }, { mat2: 'gold' })], paint: SP });
n('shockL', 'Left rear shock', 'Amortecedor esquerdo', 'big', 24, '', 62, 'Same as the right one. Always change both together.', 'Igual ao direito. Troque sempre os dois juntos.', { opts: [o('std', 'Standard', '106 mm of travel'), o('gas', 'Gas shock', 'Firmer, for two people', { susp: 2 }, { mat2: 'gold' })], paint: SP });
b('swing', 'rwheel shock shockL rcaliper cguide hangR hangL', { nm: 64, price: 110, does: 'Steel arms. They hold the rear wheel and pivot behind the engine.', ptd: 'Braços de aço. Seguram a roda traseira e giram atrás do motor.' });

g('brakes');
b('fmaster', 'blever mirrorR', { price: 52 }); b('fhose', '', { price: 22, does: 'Carries brake fluid through the ABS unit. Remove it and you must bleed out the air.', ptd: 'Leva o fluido de freio e passa pelo módulo do ABS. Se tirar, precisa sangrar o ar.' });
b('fcaliper', '', { price: 74 }); b('fpads', null, { price: 13 }); b('fdisc', 'fwheel', { price: 42, does: '240 mm disc. The toothed ring in the middle tells the ABS how fast the wheel turns.', ptd: 'Disco de 240 mm. O anel dentado no meio diz ao ABS a velocidade da roda.', opts: undefined });
b('rmaster', 'rhose', { price: 48 }); b('rhose', '', { price: 18 }); b('rcaliper', 'rwheel rhose', { price: 62 }); b('rpads', null, { price: 12 });
b('rdisc', 'rwheel', { price: 38, does: '220 mm disc.', ptd: 'Disco de 220 mm.', opts: undefined }); b('pedal', '', { price: 18 });

g('top');
c('plug', 'coil', { price: 6 });
c('hcover', 'tank plug', { price: 30, does: 'Lift it to reach the rocker arms and set the valves.', ptd: 'Tire para chegar aos balancins e regular as válvulas.' });
n('ccover', 'Camshaft side cover', 'Tampa lateral do comando', 'small', 10, '', 14, 'Small round cover on the left. The camshaft slides out here, so the head can stay on.', 'Tampa redonda pequena do lado esquerdo. O comando sai por aqui, sem precisar tirar o cabeçote.');
c('rockers', 'hcover', { price: 44, does: 'Small rollers run on the cam. The screws at the ends set the valve clearance.', ptd: 'Roletes pequenos correm sobre o comando. Os parafusos nas pontas regulam a folga das válvulas.' });
c('tensioner', '', { price: 20 }); c('cam', 'rockers tensioner ccover', { price: 62 });
c('head', 'cam header tbody', { price: 230, does: 'Made in one piece. Two valves breathe through it: one in, one out.', ptd: 'Feito em uma peça só. Respira por duas válvulas: uma entra, outra sai.' });
c('valves', 'head', { price: 48, does: 'One intake and one exhaust valve, each with two springs, one inside the other.', ptd: 'Uma válvula de admissão e uma de escape, cada uma com duas molas, uma dentro da outra.' });
c('gasket', 'head', { price: 9 }); c('cylinder', 'gasket', { price: 88, does: '57.3 mm bore. The fins shed the heat, because this engine is cooled by air.', ptd: 'Furo de 57,3 mm. As aletas soltam o calor, porque este motor é resfriado a ar.' });
c('piston', 'cylinder', { price: 38, does: 'Moves 63 mm up and down. Total: 162.7 cc.', ptd: 'Sobe e desce 63 mm. No total: 162,7 cm³.', opts: [o('std', 'Standard', 'For petrol and ethanol'), o('hc', 'High compression', 'Needs good fuel', { hp: 1 })] }); c('rings', 'piston', { price: 14 });

g('bottom');
c('drain', '', { price: 4 });
c('rcover', 'drain pedal ccable', { price: 58 });
n('ofilter', 'Oil screen and centrifugal filter', 'Tela e filtro centrífugo de óleo', 'small', 10, 'rcover', 16, 'There is no paper filter here. A spinning cup throws the dirt to its wall, and a metal screen holds the rest.', 'Aqui não tem filtro de papel. Um copo que gira joga a sujeira na parede, e uma tela de metal segura o resto.', { clean: 1 });
c('plates', 'rcover', { price: 30 }); c('basket', 'plates ofilter', { nm: 74, price: 70 }); c('oilpump', 'basket', { price: 34 }); c('pgear', 'basket', { nm: 74, price: 24 }); c('caseR', null, { price: 140 });
c('drum', null, { price: 36 }); c('forks', null, { price: 28 });
c('main', 'forks', { price: 64, does: 'Turns with the clutch. Five gears.', ptd: 'Gira com a embreagem. Cinco marchas.' }); c('counter', 'forks', { price: 68 }); c('balancer', 'caseR', { price: 40 }); c('crank', null, { price: 150 }); c('caseL', 'crank', { price: 140 });
c('mounts', 'header', { price: 14 });

g('left');
c('shifter', '', { price: 14, does: 'One down, four up. Two pads: toe and heel.', ptd: 'Uma para baixo, quatro para cima. Tem dois apoios: ponta do pé e calcanhar.' }); c('scover', 'shifter', { price: 12 });
c('fsprocket', 'scover chain', { price: 10, does: '15 teeth in this game. One tooth here is worth almost three at the back.', ptd: 'Com 15 dentes neste jogo. Um dente aqui vale quase três atrás.', opts: [o('std', '15 teeth', 'Standard'), o('t14', '14 teeth', 'Strong pull, lower top speed', { front: 14 }), o('t16', '16 teeth', 'Calmer and faster', { front: 16 })] });
c('lcover', 'shifter', { price: 46 }); c('stator', 'lcover', { price: 52 }); c('flywheel', 'lcover', { price: 74 }); c('startgear', 'flywheel', { price: 32 }); c('camchain', 'startgear cam', { price: 15 });

g('air');
n('afilter', 'Air filter', 'Filtro de ar', 'screw', 2, 'sideR', 11, 'Paper with a little oil in it. Never wash it or blow air on it: change it.', 'Papel com um pouco de óleo. Nunca lave nem sopre com ar: troque.', { opts: [o('std', 'Standard', 'Paper'), o('flow', 'High flow', 'Breathes more freely', { hp: .4 }, { mat: 'blue' })] });
c('airbox', 'tank sideL afilter battery', { price: 36 }); c('tbody', 'tank airbox', { nm: 10, price: 110 }); c('fpump', 'tank', { price: 72 });
c('muffler', '', { price: 105, does: 'Black, low and on the right. The big shield keeps your leg away from the heat.', ptd: 'Preto, baixo e do lado direito. A capa grande protege a perna do calor.', opts: [o('std', 'Standard', 'Quiet'), o('race', 'Race pipe', 'Louder, 1.4 kg lighter', { hp: .8, kg: -1.4, loud: 1 }, { mat: 'alu' })] });
c('header', 'muffler', { price: 62, does: 'Leaves the front of the head and runs under the engine. The thick part holds the catalyst.', ptd: 'Sai da frente do cabeçote e passa embaixo do motor. A parte grossa guarda o catalisador.', opts: undefined });

g('elec');
c('battery', 'sideL', { price: 34, does: '12 volts. This bike has no kick start, so a flat battery stops everything.', ptd: '12 volts. Esta moto não tem pedal de partida, então bateria fraca para tudo.' });
c('ecu', 'seat', { price: 120, does: 'Decides how much fuel to spray and when to spark. It also finds out how much ethanol is in the tank.', ptd: 'Decide quanto combustível injetar e quando soltar a faísca. Também descobre quanto etanol tem no tanque.', opts: undefined }); c('reg', '', { price: 30 }); c('coil', 'tank', { price: 24 });
n('lamp', 'Headlight', 'Farol', 'small', 5, 'plate', 95, 'LED light behind a clear lens. It uses less power than a bulb.', 'Luz de LED atrás de uma lente transparente. Gasta menos energia que uma lâmpada.');
c('starter', '', { price: 58 }); c('harness', 'tank coil ecu battery reg lamp', { price: 84 });

g('frame');
b('pegR', '', { price: 12 }); b('pegL', '', { price: 12 });
b('hangR', 'pegR rmaster muffler', { price: 34, does: 'Aluminium plate that holds the footpegs of the rider and the passenger.', ptd: 'Placa de alumínio que segura as pedaleiras do piloto e do garupa.' }); b('hangL', 'pegL', { price: 34, does: 'Aluminium plate that holds the footpegs of the rider and the passenger.', ptd: 'Placa de alumínio que segura as pedaleiras do piloto e do garupa.' });
c('sstand', '', { price: 20 });
c('frame', '', { does: 'Diamond frame: steel tubes that use the engine as the lower part. Everything else hangs from it, so it stays on the stand.', ptd: 'Quadro tipo diamante: tubos de aço que usam o motor como parte de baixo. Tudo fica preso nele, por isso ele fica no cavalete.', paint: ['#1b1c1f', '#b3b6ba', '#b01822', '#2b63c9'] });
export const PARTS = P;

// Power 14.7 cv at 8000 rpm and 1.43 kgf.m at 6750 rpm (ethanol) are from a Brazilian spec sheet of the 2025 bike.
export const SPEC = { hp: 14.7, kg: 120, R: .308, drag: .24, front: 15, rear: 44, inertia: .015, cap: 36, twin: 0, v2: 1, led: 1, max: { hp: 24, top: 150, kg: 150 }, run: [],
  curve: [[0, 4], [1500, 9], [3000, 11.6], [4500, 13], [6000, 13.9], [6750, 14.02], [8000, 12.9], [8600, 10.6], [9100, 6], [9700, 0]],
  plastics: ['shroudR', 'shroudL', 'ffender', 'plate'], stand: { posts: [[4.68, 2.33, .62], [8.22, 3.0, .5]], pan: 6.35 },
  about: 'This bike is modelled on the Honda CG 160 Titan of 2025 and 2026: 162.7 cc, 57.3 × 63 mm, 14.7 cv with ethanol, 120 kg dry. Torque values, gear ratios, sprocket teeth and most settings are game values. For a real bike, use the owner’s manual. This is a fan project, not made by Honda.' };

const A = Object.fromEntries(BADJ.map(a => [a.id, a])), same = (id, x = {}) => ({ ...A[id], ...x });
export const ADJ = [
  same('slack', { min: 5, max: 60, std: 25, ok: [20, 30] }),
  same('psiF', { max: 50, std: 25, ok: [23, 27], tip: 'Too low makes the bike heavy to turn and heats the tyre.' }),
  same('psiR', { max: 50, std: 29, ok: [27, 33], tip: 'Too low makes the bike heavy to turn and heats the tyre.' }),
  same('vin', { std: .1, ok: [.08, .12] }), same('vex', { std: .15, ok: [.13, .17] }), same('gap'), same('play'), same('idle'),
  same('oil', { max: 1600, std: 1000, ok: [900, 1100] }), same('preload', { min: 1, max: 5, std: 2, ok: [1, 5] }), same('airF'), same('airR'),
];
