// Catalogue of the Agrale SXT 16.5 of 1985 (trail, two-stroke, water-cooled). Shared parts come from the Tornado and YZ 125 lists; what differs is written here.
import { PARTS as TRAIL, ADJ as TADJ } from './parts-tor.js';
import { PARTS as CROSS, ADJ as YADJ, GROUPS as YG } from './parts-yz.js';
export const GROUPS = YG;
const P = [], TOR = Object.fromEntries(TRAIL.map(q => [q.id, q])), YZ = Object.fromEntries(CROSS.map(q => [q.id, q])); let G; const g = k => { G = k; };
const o = (id, name, note, fx = {}, look) => ({ id, name, note, fx, look });
// t = part from the Tornado, y = part from the YZ 125, both with changes. n = part that only this bike has. need: '' = nothing in the way, null = same as there.
const mk = (B, id, need, x = {}) => { if (!B[id]) throw Error(id); P.push({ ...B[id], group: G, need: need === null ? B[id].need : need ? need.split(' ') : [], ...x }); }, t = (...q) => mk(TOR, ...q), y = (...q) => mk(YZ, ...q);
const n = (id, en, pt, tool, nm, need, price, does, ptd, x = {}) => P.push({ id, en, pt, group: G, tool, nm, need: need ? need.split(' ') : [], price, does, ptd, ...x });
const PAINT = ['#121315', '#c81a1c', '#f2f2ef', '#1d3f9e', '#e8b414', '#1f7a45'], RIM = ['#cfd2d5', '#1c1d20', '#c79a35', '#b01822'];

g('body');
t('seat', '', { price: 60, does: 'Long and red, with the number of the model on the side. It also covers the end of the tank.', ptd: 'Comprido e vermelho, com o número do modelo na lateral. Também cobre o fim do tanque.', paint: ['#c5321f', '#17181a', '#24407a', '#5a3a26'] });
t('sideR', '', { price: 28, does: 'Black cover with a grey plate. In this game the battery and the two-stroke oil tank are behind it.', ptd: 'Tampa preta com uma placa cinza. Neste jogo a bateria e o tanque de óleo dois tempos ficam atrás dela.', paint: PAINT });
t('sideL', '', { price: 28, does: 'Black cover with a grey plate. The exhaust passes behind it.', ptd: 'Tampa preta com uma placa cinza. O escape passa por trás dela.', paint: PAINT });
t('shroudR', '', { price: 34, does: 'Black cover with slots for the air. It hides the regulator.', ptd: 'Capa preta com rasgos para o ar. Esconde o regulador.', paint: PAINT });
t('shroudL', 'tgauge', { price: 34, does: 'Black cover with slots for the air. The radiator is behind it and the temperature gauge sits on top.', ptd: 'Capa preta com rasgos para o ar. O radiador fica atrás dela e o termômetro fica em cima.', paint: PAINT });
t('fcap', '');
t('tank', 'seat fcap fpump', { price: 130, does: 'Holds 11 litres of pure petrol. You do not mix the oil by hand: a pump does it.', ptd: 'Leva 11 litros de gasolina pura. Você não mistura o óleo na mão: uma bomba faz isso.', paint: PAINT });
n('rack', 'Luggage rack', 'Bagageiro', 'small', 12, '', 30, 'Black steel tubes above the rear light.', 'Tubos pretos de aço em cima da lanterna.', { paint: ['#17181a', '#b4b8bd', '#c81a1c'] });
t('tlamp', '', { price: 22 }); t('sigR', '', { price: 12 }); t('sigF', '', { price: 12, does: 'Orange lights on both sides of the headlight.', ptd: 'Luzes laranja nos dois lados do farol.' });
t('ffender', '', { price: 30, paint: PAINT });
t('rfender', 'seat tlamp sigR rack', { price: 32, paint: PAINT }); t('flap', '');
t('plate', 'lamp sigF', { price: 34, does: 'Black frame with a grey number plate above the light. It turns with the handlebar.', ptd: 'Moldura preta com uma placa cinza em cima do farol. Gira junto com o guidão.', paint: PAINT });

g('bars');
for (const q of ['mirrorR', 'mirrorL', 'gripL', 'gripR', 'clever', 'blever']) t(q, ''); t('switches', null); t('throttle', null); t('tcable', null); t('ccable', null);
t('dash', 'plate', { price: 70, does: 'Two square clocks with needles: speed and engine revs. The red zone starts at 8000 rpm.', ptd: 'Dois relógios quadrados com ponteiro: velocidade e giro do motor. A faixa vermelha começa em 8000 rpm.' });
n('console', 'Key and warning lights', 'Chave e luzes de aviso', 'screw', 3, '', 36, 'Black box in the middle of the handlebar, with the key and the small lights.', 'Caixinha preta no meio do guidão, com a chave e as luzinhas.');
t('bars', 'gripL throttle switches clever fmaster mirrorL mirrorR console');

g('front');
t('faxle', ''); t('fwheel', null, { price: 120, paint: RIM }); t('fbearing', null); t('ftyre', null, { price: 40, does: '2.75-21 tyre, tall and thin, for road and dirt.', ptd: 'Pneu 2.75-21, alto e fino, para asfalto e terra.' }); t('ftube', null);
t('forkR', 'fwheel ffender fcaliper fhose', { price: 110, does: 'Spring and oil damper. This leg also carries the brake caliper.', ptd: 'Mola e amortecedor a óleo. Este lado também segura a pinça de freio.' }); t('forkL', 'fwheel ffender', { price: 110, does: 'Spring and oil damper. The axle is in line with the leg.', ptd: 'Mola e amortecedor a óleo. O eixo fica na mesma linha da bengala.' });
t('fsealR', null); t('fsealL', null); t('topclamp', null); t('stem', null); t('hbearing', null);

g('rear');
t('raxle', ''); t('chain', null, { price: 32 }); t('rwheel', null, { price: 130, paint: RIM });
t('rbearing', null); t('rtyre', null, { price: 50, does: '4.10-18 tyre in this game, for road and dirt.', ptd: 'Neste jogo, pneu 4.10-18, para asfalto e terra.' }); t('rtube', null);
t('rsprocket', null, { price: 22, does: '44 teeth in this game. More teeth: stronger pull, lower top speed.', ptd: 'Com 44 dentes neste jogo. Mais dentes: mais força, menos velocidade.', opts: [o('std', '44 teeth', 'Standard'), o('t41', '41 teeth', 'Faster on open roads', { rear: 41 }), o('t47', '47 teeth', 'Climbs better', { rear: 47 })] });
t('cguide', '', { price: 13 }); t('link', null, { price: 54 });
t('shock', 'link airbox', { price: 130, does: 'One shock in the middle. The maker called this system Soft Damp and wrote it on the swingarm.', ptd: 'Um só amortecedor no meio. A marca chamava esse sistema de Soft Damp e escreveu isso na balança.', opts: [o('std', 'Standard', 'Steel spring and oil'), o('race', 'Race shock', 'Gas reservoir, firmer', { susp: 3, kg: -.3 }, { mat2: 'gold' })], paint: ['#c01019', '#e3a412', '#f2f2ef', '#2b63c9'] });
t('swing', null, { price: 130, does: 'Silver box arm that holds the rear wheel. It pivots behind the engine.', ptd: 'Braço prateado de seção quadrada que segura a roda traseira. Gira atrás do motor.' });

g('brakes');
for (const q of ['fmaster', 'fhose', 'fcaliper', 'fpads']) t(q, null);
t('fdisc', null, { does: 'Steel disc on the right side. This was the first Brazilian trail bike with a disc in front.', ptd: 'Disco de aço do lado direito. Foi a primeira trail brasileira com disco na frente.' });
t('brod', ''); t('bplate', null, { does: 'Closes the drum. The small arm outside turns a cam that opens the shoes.', ptd: 'Fecha o tambor. O bracinho de fora gira um came que abre as lonas.' }); t('rpads', null); t('pedal', null);

g('top');
y('plug', 'tank'); y('head', 'tank plug hoses', { price: 90, opts: [o('std', 'Standard', ''), o('port', 'Race head', 'Tighter shape, needs good petrol', { hp: .7 })] }); y('gasket', null, { price: 9 });
y('cylinder', 'gasket header', { price: 170, does: '56 mm bore, with water around it. Windows in the wall do the work of the valves.', ptd: 'Diâmetro de 56 mm, com água em volta. Janelas na parede fazem o trabalho das válvulas.', opts: [o('std', 'Standard', ''), o('port', 'Ported', 'Smoother channels', { hp: 1 })] });
y('piston', null, { price: 40, does: 'Moves 50.6 mm up and down. Total: 125 cc.', ptd: 'Sobe e desce 50,6 mm. No total: 125 cc.' }); y('rings', null, { price: 12 });
y('sbearing', null, { price: 11, does: 'Tiny needles between the pin and the rod. Only the oil that arrives with the petrol lubricates them.', ptd: 'Agulhas pequenas entre o pino e a biela. Só o óleo que chega junto com a gasolina lubrifica elas.' });

g('bottom');
y('drain', '', { does: 'This oil is only for the gears and the clutch. The piston uses the oil from the other small tank.', ptd: 'Este óleo é só do câmbio e da embreagem. O pistão usa o óleo do outro tanquinho.' });
y('kick', '', { price: 34 });
y('rcover', 'drain pedal ccable kick wpump', { price: 80 }); for (const q of ['plates', 'basket', 'pgear', 'kgear']) y(q, null, { price: Math.round(YZ[q].price * .6) });
y('caseR', 'mounts pgear kgear piston reed fsprocket drain cseal opump', { price: 170 }); for (const q of ['drum', 'forks', 'main', 'counter', 'crank']) y(q, null, { price: Math.round(YZ[q].price * .65) }); y('caseL', null, { price: 170 }); y('mounts', 'header');

g('left');
y('shifter', ''); y('scover', null, { does: 'Black cover over the small sprocket, on the left side of the engine.', ptd: 'Capa preta em cima do pinhão, do lado esquerdo do motor.' });
y('fsprocket', null, { does: '15 teeth in this game. One tooth here is worth almost three at the back.', ptd: 'Com 15 dentes neste jogo. Um dente aqui vale quase três atrás.', opts: [o('std', '15 teeth', 'Standard'), o('t14', '14 teeth', 'Stronger pull, lower top speed', { front: 14 }), o('t16', '16 teeth', 'Calmer and faster', { front: 16 })] });
y('lcover', null, { price: 40, does: 'Round cover of the generator. It says Cagiva: the engine is an Italian design.', ptd: 'Tampa redonda do gerador. Nela está escrito Cagiva: o motor é um projeto italiano.' });
y('stator', null, { price: 60, does: 'Coils that make the current for the spark, the lights and the battery.', ptd: 'Bobinas que fazem a corrente da faísca, das luzes e da bateria.' }); y('flywheel', null, { price: 60 }); y('cseal', null);

g('cool');
y('hoses', 'shroudL', { price: 28, does: 'Carry hot water from the head to the radiator and cool water back to the pump.', ptd: 'Levam a água quente do cabeçote ao radiador e trazem a água fria de volta para a bomba.' });
y('radiator', 'hoses', { en: 'Radiator', pt: 'Radiador', price: 110, does: 'This was the first Brazilian motorcycle cooled by water. There is no fan: the wind does the work.', ptd: 'Esta foi a primeira moto brasileira refrigerada a água. Não tem ventoinha: quem trabalha é o vento.' });
y('wpump', null, { price: 48 });
n('tgauge', 'Temperature gauge', 'Termômetro da água', 'hand', 0, '', 20, 'Small round clock on the left cover. It shows how hot the water is.', 'Reloginho redondo na capa esquerda. Mostra o quanto a água está quente.');

g('air');
n('afcover', 'Air filter cover', 'Tampa do filtro de ar', 'screw', 2, '', 12, 'Black triangle on the left side, held by two screws. The words AIR FILTER are on it.', 'Triângulo preto do lado esquerdo, preso por dois parafusos. Nele está escrito AIR FILTER.');
t('afilter', 'afcover', { price: 9 }); y('airbox', 'sideL sideR afilter', { price: 34 });
y('tbody', 'tank airbox', { price: 95, does: 'Dell’Orto. The air itself sucks the petrol out of a small bowl.', ptd: 'Dell’Orto. O próprio ar puxa a gasolina de uma cuba pequena.' }); y('reed', null, { price: 34, opts: [o('std', 'Standard', ''), o('race', 'Carbon reeds', 'Answer faster', { hp: .5 }, { mat: 'black' })] }); y('fpump', '');
n('otank', 'Two-stroke oil tank', 'Tanque de óleo dois tempos', 'small', 6, 'sideR', 30, 'Holds the oil that burns together with the petrol. If it runs dry, the piston seizes.', 'Guarda o óleo que queima junto com a gasolina. Se acabar, o pistão trava.');
n('opump', 'Two-stroke oil pump', 'Bomba de óleo dois tempos', 'small', 5, 'rcover', 52, 'Sends a few drops of oil to the engine at every moment. More throttle, more oil.', 'Manda umas gotas de óleo para o motor o tempo todo. Mais acelerador, mais óleo.');
const pipe = [o('std', 'Standard', 'Quiet'), o('race', 'Race pipe', 'Louder and lighter', { hp: .5, kg: -.6, loud: 1 }, { mat: 'alu' })];
y('muffler', 'sideL', { price: 60, opts: pipe, does: 'High on the left side, with a slotted guard so that it does not burn your leg.', ptd: 'Alto, do lado esquerdo, com uma chapa de rasgos para não queimar a perna.' });
y('header', 'muffler', { price: 95, does: 'It goes down in front of the engine, turns, climbs back up getting fat, and runs under the tank. That shape sends a pressure wave back and gives power.', ptd: 'Desce na frente do motor, faz a curva, sobe engordando e passa embaixo do tanque. Essa forma devolve uma onda de pressão e dá potência.', opts: [o('std', 'Standard', 'Black steel'), o('race', 'Race chamber', 'More power high up', { hp: 1.2, rev: 200 }, { mat: 'chrome' })] });

g('elec');
t('battery', 'sideR', { price: 24, does: 'Small, only for the lights and the horn. The engine starts with the kick lever.', ptd: 'Pequena, só para as luzes e a buzina. O motor pega no pedal de partida.' }); y('ecu', 'tank', { price: 48 }); t('reg', 'shroudR', { price: 22 }); y('coil', 'tank', { price: 18 });
t('lamp', '', { price: 40, does: 'Rectangular, with a normal bulb. It sits under the grey number plate.', ptd: 'Retangular, com lâmpada comum. Fica embaixo da placa cinza.', opts: [o('std', 'Standard', 'Warm light'), o('led', 'LED kit', '30 W, whiter light')] });
t('horn', '', { does: 'One round horn in front of the frame.', ptd: 'Uma buzina redonda na frente do quadro.' }); t('harness', 'tank coil ecu battery reg lamp', { price: 55 });

g('frame');
t('pegR', ''); t('pegL', ''); t('hangR', '', { does: 'Red steel tubes with the folding footpeg of the passenger.', ptd: 'Tubos vermelhos de aço com a pedaleira dobrável do garupa.' }); t('hangL', '', { does: 'Red steel tubes with the folding footpeg of the passenger.', ptd: 'Tubos vermelhos de aço com a pedaleira dobrável do garupa.' }); t('sstand', '');
t('frame', '', { does: 'Steel tubes painted red. One comes down in front and two pass under the engine. Everything else hangs from it, so it stays on the stand.', ptd: 'Tubos de aço pintados de vermelho. Um desce na frente e dois passam embaixo do motor. Tudo fica preso nele, por isso ele fica no cavalete.', paint: ['#c4141b', '#17181a', '#b9bcc0', '#1d3f9e'] });
export const PARTS = P;

// 16.5 cv, 1.72 kgf.m, 11 litres, front disc and water cooling: Best Cars magazine. Bore, stroke, 2.75-21: data sheet of the Cagiva SXT 125.
export const SPEC = { hp: 16.5, kg: 118, R: .31, drag: .235, front: 15, rear: 44, inertia: .013, cap: 46, twin: 0, two: 1, carb: 1, kick: 1, lowZ: -.3, topY: -.1, lim: 8700, red: 10000, max: { hp: 28, top: 150, kg: 150 }, run: ['radiator', 'hoses', 'wpump'],
  curve: [[0, 3], [1500, 5.5], [3000, 8], [4500, 11.4], [5500, 15], [6500, 16.87], [7000, 16.45], [7500, 15.45], [8000, 13.2], [8600, 8], [9200, 0]],
  plastics: ['shroudR', 'shroudL', 'sideR', 'sideL', 'tank', 'ffender', 'rfender', 'plate'], stand: { posts: [[5.5, 2.27, .56], [7.75, 2.45, .5]], pan: 6.75 },
  about: 'This bike is modelled on the Agrale SXT 16.5 of 1985: two-stroke, 125 cc, water-cooled, 16.5 cv, 6 gears, designed with Cagiva of Italy. Wheelbase, weight, gear ratios, sprocket teeth, rear tyre, torque values, the place of some hidden parts and most settings are game values. For a real bike, use the owner’s manual. This is a fan project, not made by Agrale or Cagiva.' };

const T = Object.fromEntries(TADJ.map(a => [a.id, a])), Y = Object.fromEntries(YADJ.map(a => [a.id, a]));
export const ADJ = [T.slack, T.psiF, T.psiR, { ...Y.gap, std: .6, ok: [.5, .7] }, T.play, { ...Y.idle, std: 1300, ok: [1200, 1400] }, Y.airs,
  { id: 'toil', part: 'otank', name: 'Two-stroke oil', unit: '%', min: 0, max: 100, step: 5, std: 100, ok: [30, 100], tip: 'This oil burns with the petrol, so you must keep filling it. Never let the tank run dry.' },
  Y.oil, Y.cool, T.preload, T.airF, T.bplay];
