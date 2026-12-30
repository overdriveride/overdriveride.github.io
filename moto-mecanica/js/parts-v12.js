// Catalogue of a Ferrari V12 engine, type F140 GA, from the 812 Superfast of 2017: 6.5 litres, 65 degrees. It stands alone on an engine stand.
// Cylinders 1 to 6 (right side, as the driver sits) have plain ids; ids that end in L belong to cylinders 7 to 12.
import { ADJ as CADJ } from './parts-crf.js';
export const GROUPS = { body: 'Belt, water and accessories', air: 'Intake, fuel and exhaust', elec: 'Electrics', top: 'Engine: heads and cylinders', bottom: 'Engine: block and crankshaft', frame: 'Engine stand' };
const P = []; let G; const g = k => { G = k; };
const o = (id, name, note, fx = {}, look) => ({ id, name, note, fx, look });
const n = (id, en, pt, tool, nm, need, price, does, ptd, x = {}) => P.push({ id, en, pt, group: G, tool, nm, need: need ? need.split(' ') : [], price, does, ptd, ...x });
const two = (id, en, pt, tool, nm, both, only, price, does, ptd, x = {}) => { const L = s => s.split(' ').filter(Boolean); n(id, 'Right ' + en, pt + ' (direito)', tool, nm, [...L(both), ...L(only)].join(' '), price, does, ptd, x); n(id + 'L', 'Left ' + en, pt + ' (esquerdo)', tool, nm, [...L(both).map(i => i + 'L'), ...L(only)].join(' '), price, does, ptd, x); };
const PAINT = ['#b30f1c', '#e8b414', '#17181a', '#c9ccce', '#1d3f9e'];

g('body');
n('belt', 'Accessory belt', 'Correia dos acessórios', 'big', 0, '', 24, 'One long belt turns the alternator, the water pump and the air conditioning. The camshafts do not need it: they have chains.', 'Uma correia comprida gira o alternador, a bomba de água e o ar-condicionado. Os comandos não dependem dela: eles usam corrente.');
n('btens', 'Belt tensioner', 'Esticador da correia', 'small', 25, 'belt', 32, 'A spring inside keeps the belt tight all by itself.', 'Uma mola interna mantém a correia esticada sozinha.');
n('stator', 'Alternator', 'Alternador', 'big', 45, 'belt', 120, 'Makes the current for the injection, the coils and the battery.', 'Faz a corrente da injeção, das bobinas e da bateria.');
n('accomp', 'Air conditioning compressor', 'Compressor do ar-condicionado', 'small', 25, 'belt', 110, 'Even a car with 800 cv needs cool air for the driver.', 'Até um carro de 800 cv precisa de ar fresco para quem dirige.');
n('wpump', 'Water pump', 'Bomba de água', 'small', 12, 'belt', 88, 'Pushes the water around the twelve cylinders and back to the radiator.', 'Empurra a água em volta dos doze cilindros e de volta ao radiador.');
n('thermo', 'Thermostat housing', 'Carcaça do termostato', 'small', 10, '', 42, 'Stays closed while the engine is cold, so it warms up fast. Then it lets the water go to the radiator.', 'Fica fechada com o motor frio, para ele esquentar rápido. Depois deixa a água ir para o radiador.');
n('ocooler', 'Oil and water heat exchanger', 'Trocador de calor do óleo', 'small', 12, '', 76, 'Oil and water pass side by side without touching. The water takes heat away from the oil.', 'Óleo e água passam lado a lado sem se misturar. A água leva embora o calor do óleo.');

g('air');
two('afilter', 'air filter', 'Filtro de ar', 'screw', 4, '', '', 26, 'In the car the filters sit in boxes at the front. Here each one is mounted straight on its throttle body.', 'No carro os filtros ficam em caixas na frente. Aqui cada um vai direto no seu corpo de borboleta.', { clean: 1, opts: [o('std', 'Standard', 'Paper'), o('race', 'Sport filter', 'Lets more air in', { hp: 4 })] });
two('tbody', 'throttle body', 'Corpo de borboleta', 'small', 10, 'afilter', '', 98, 'A round flap that an electric motor opens. There is no cable: the pedal only sends a signal.', 'Uma tampa redonda que um motor elétrico abre. Não tem cabo: o pedal só manda um sinal.');
n('spine', 'Centre bridge of the intake', 'Ponte central do coletor', 'allen', 10, '', 64, 'The grey piece between the two red boxes. It says V12.', 'A peça cinza entre as duas caixas vermelhas. Nela está escrito V12.');
two('man', 'intake manifold', 'Coletor de admissão', 'allen', 12, 'tbody', 'spine', 145, 'The big red box. Six curved pipes run from it down into the V, one for each cylinder on this side.', 'A caixa vermelha grande. Seis tubos curvos descem dela para dentro do V, um para cada cilindro deste lado.', { paint: PAINT });
n('fpump', 'High pressure fuel pump', 'Bomba de alta pressão', 'small', 12, 'spine', 105, 'Presses the petrol up to hundreds of bar, because it must enter against the pressure inside the cylinder.', 'Aperta a gasolina até centenas de bar, porque ela precisa entrar contra a pressão de dentro do cilindro.');
two('rail', 'fuel rail', 'Flauta de combustível', 'small', 10, 'man', 'fpump', 58, 'A strong pipe that keeps petrol under pressure for six injectors.', 'Um tubo forte que guarda gasolina sob pressão para seis bicos.');
two('inj', 'fuel injectors', 'Bicos injetores', 'pliers', 0, 'rail', '', 84, 'Six injectors. They spray straight into the cylinder, not into the intake pipe.', 'Seis bicos. Eles jogam a gasolina direto dentro do cilindro, e não no coletor.');
two('muffler', 'catalyst pipe', 'Tubo com catalisador', 'small', 25, '', '', 130, 'Cleans the burnt gas. In the car a long exhaust follows behind it.', 'Limpa o gás queimado. No carro ainda vem um escape comprido depois dele.', { opts: [o('std', 'Standard', 'With catalyst'), o('race', 'Straight pipe', 'For the race track only', { hp: 9, loud: 1, kg: -3 }, { mat: 'chrome' })] });
two('header', 'exhaust manifold', 'Coletor de escape', 'small', 22, 'muffler', '', 160, 'Six bent steel pipes of similar length that meet in one. The famous sound begins here.', 'Seis tubos de aço dobrados, de comprimento parecido, que se juntam em um. O ronco famoso começa aqui.');

g('elec');
n('leads', 'Wiring harness', 'Chicote elétrico', 'hand', 0, '', 70, 'Joins the control unit to the coils, injectors and sensors.', 'Liga o módulo às bobinas, aos bicos e aos sensores.');
two('coil', 'ignition coils', 'Bobinas de ignição', 'allen', 8, '', 'leads', 66, 'Six coils, one on top of each spark plug.', 'Seis bobinas, uma em cima de cada vela.');
two('plug', 'spark plugs', 'Velas', 'plug', 12, 'coil', '', 48, 'Six plugs, deep in the middle of the head between four valves.', 'Seis velas, no fundo, no meio do cabeçote, entre quatro válvulas.');
n('ecu', 'Engine control unit', 'Módulo de injeção', 'small', 6, 'leads', 170, 'The computer that decides when each injector and each plug works.', 'O computador que decide a hora de cada bico e de cada vela.', { opts: [o('std', 'Standard map', ''), o('race', 'Track map', 'More power, revs a little higher', { hp: 12, rev: 200 })] });
n('ksens', 'Crankshaft sensor', 'Sensor de rotação', 'allen', 8, '', 28, 'Counts the teeth of the flywheel, so that the control unit knows where the pistons are.', 'Conta os dentes do volante, para o módulo saber onde estão os pistões.');
n('battery', 'Battery', 'Bateria', 'small', 6, '', 60, 'Twelve volts. In this game it stands on the floor, beside the engine stand.', 'Doze volts. Neste jogo ela fica no chão, ao lado do cavalete.');
n('starter', 'Starter motor', 'Motor de partida', 'big', 40, 'battery', 110, 'Its small gear turns the toothed ring of the flywheel. Twelve cylinders need a strong push.', 'A engrenagem pequena gira a cremalheira do volante. Doze cilindros pedem um empurrão forte.');

g('top');
two('hcover', 'cam cover', 'Tampa de válvulas', 'allen', 10, 'coil man', '', 72, 'The red cover with rough paint. Two camshafts lie below it.', 'A tampa vermelha de pintura áspera. Embaixo dela ficam dois comandos.', { paint: PAINT });
n('fcover', 'Front timing cover', 'Tampa frontal das correntes', 'small', 12, 'hcover hcoverL pulley stator accomp wpump btens thermo', 95, 'Closes the front of the engine. The timing chains run in oil behind it.', 'Fecha a frente do motor. As correntes do comando trabalham no óleo atrás dela.');
two('tensioner', 'chain tensioner', 'Esticador da corrente', 'small', 12, '', 'fcover', 38, 'A small piston and a curved guide that keep the chain tight.', 'Um pistãozinho e uma guia curva que mantêm a corrente esticada.');
two('camchain', 'timing chain', 'Corrente do comando', 'hand', 0, 'tensioner', '', 56, 'Turns both camshafts of this side at half the speed of the crankshaft.', 'Gira os dois comandos deste lado na metade da velocidade do virabrequim.');
two('vvt', 'variable timing gears', 'Variadores do comando', 'big', 60, 'camchain', '', 115, 'Oil pressure turns the camshaft a little, forward or back. So the engine pulls well at low and at high revs.', 'A pressão do óleo gira o comando um pouco, para frente ou para trás. Assim o motor puxa bem em baixa e em alta.');
const race = [o('std', 'Standard', ''), o('race', 'Hotter camshaft', 'More power high up', { hp: 6, rev: 50 })];
two('cam', 'intake camshaft', 'Comando de admissão', 'small', 12, 'vvt', '', 120, 'Twelve lumps open the twelve intake valves of this side.', 'Doze ressaltos abrem as doze válvulas de admissão deste lado.', { opts: race });
two('camx', 'exhaust camshaft', 'Comando de escape', 'small', 12, 'vvt', '', 120, 'Twelve lumps open the twelve exhaust valves of this side.', 'Doze ressaltos abrem as doze válvulas de escape deste lado.', { opts: race });
two('rockers', 'valve tappets', 'Tuchos', 'hand', 0, 'cam camx', '', 62, 'Small steel cups between camshaft and valve. Oil inside takes up the play, so there is no clearance to set.', 'Copinhos de aço entre o comando e a válvula. O óleo dentro deles tira a folga, então não há regulagem.');
two('head', 'cylinder head', 'Cabeçote', 'big', 80, 'rockers inj header plug', '', 260, 'One head for six cylinders, with 24 valves.', 'Um cabeçote para seis cilindros, com 24 válvulas.', { opts: [o('std', 'Standard', ''), o('port', 'Ported', 'Smoother channels', { hp: 8 })] });
two('valves', 'valves', 'Válvulas', 'pliers', 0, 'head', '', 140, 'Four for each cylinder: two let the air in, two let the burnt gas out. 48 in the whole engine.', 'Quatro por cilindro: duas deixam o ar entrar, duas deixam o gás queimado sair. São 48 no motor inteiro.');
two('gasket', 'head gasket', 'Junta do cabeçote', 'hand', 0, 'head', '', 44, 'Thin metal sheets that seal fire, oil and water from each other.', 'Folhas finas de metal que separam o fogo, o óleo e a água.');
two('piston', 'pistons', 'Pistões', 'hand', 0, 'gasket', 'oilpan', 190, 'Six forged pistons, 94 mm wide. At 8900 rpm each one goes up and down almost 150 times per second.', 'Seis pistões forjados de 94 mm. A 8900 rpm cada um sobe e desce quase 150 vezes por segundo.');
two('rings', 'piston rings', 'Anéis dos pistões', 'pliers', 0, 'piston', '', 58, 'Three per piston. They keep the pressure above and the oil below.', 'Três por pistão. Seguram a pressão em cima e o óleo embaixo.');
two('cylinder', 'cylinder liners', 'Camisas dos cilindros', 'puller', 0, 'piston', '', 150, 'Six hard tubes inside the aluminium block. The pistons slide in them.', 'Seis tubos duros dentro do bloco de alumínio. Os pistões correm neles.');
two('rods', 'connecting rods', 'Bielas', 'big', 60, 'piston', '', 180, 'Titanium. A light rod can change direction faster, and the engine can rev higher.', 'De titânio. Uma biela leve muda de direção mais rápido, e o motor gira mais alto.');

g('bottom');
n('drain', 'Oil drain plug', 'Bujão do óleo', 'big', 34, '', 6, 'Lowest point of the engine.', 'Ponto mais baixo do motor.');
n('ofilter', 'Oil filter', 'Filtro de óleo', 'hand', 0, '', 24, 'Stops the metal dust. Change it with every oil service.', 'Segura o pó de metal. Troque em toda revisão de óleo.');
n('otank', 'Oil tank', 'Tanque de óleo', 'small', 10, '', 78, 'Dry sump: the oil waits here and not below the crankshaft. So the engine can sit lower, and in fast corners it never sucks air.', 'Cárter seco: o óleo espera aqui, e não embaixo do virabrequim. O motor fica mais baixo e, em curva rápida, nunca puxa ar.');
n('oilpan', 'Oil sump', 'Cárter', 'allen', 10, 'drain ofilter otank', 82, 'Very flat, because the oil does not stay here.', 'Bem raso, porque o óleo não fica aqui.');
n('oilpump', 'Oil pumps', 'Bombas de óleo', 'small', 12, 'oilpan', 125, 'One pump presses the oil to the bearings. The others suck it out of the sump and send it to the tank.', 'Uma bomba empurra o óleo para as bronzinas. As outras tiram o óleo do cárter e mandam para o tanque.');
n('pulley', 'Crankshaft pulley', 'Polia do virabrequim', 'big', 150, 'belt', 74, 'Drives the belt. A rubber ring inside calms the twisting of the long crankshaft.', 'Move a correia. Um anel de borracha interno acalma a torção do virabrequim comprido.');
n('flywheel', 'Flywheel', 'Volante do motor', 'big', 90, 'starter ksens', 165, 'Light, so that the revs climb quickly. In the car a long tube takes the power to the gearbox at the back.', 'Leve, para o giro subir rápido. No carro, um tubo comprido leva a força até o câmbio, lá atrás.');
n('mseal', 'Rear main oil seal', 'Retentor do volante', 'hand', 0, 'flywheel', 16, 'Keeps the oil inside where the crankshaft leaves the engine.', 'Segura o óleo onde o virabrequim sai do motor.');
n('girdle', 'Lower block', 'Bloco inferior', 'big', 70, 'oilpump mseal fcover', 180, 'Holds the crankshaft from below in seven places. It makes the whole engine stiff.', 'Segura o virabrequim por baixo em sete lugares. Deixa o motor inteiro rígido.');
n('crank', 'Crankshaft', 'Virabrequim', 'hand', 0, 'girdle rods rodsL', 280, 'Six crank pins, 120 degrees apart in pairs. Two rods share each pin, one from each side.', 'Seis moentes, separados de 120 em 120 graus, em pares. Duas bielas dividem cada moente, uma de cada lado.');
n('bear', 'Main bearings', 'Bronzinas', 'hand', 0, 'crank', 60, 'Soft metal shells with a film of oil. The crankshaft floats on it.', 'Casquinhas de metal macio com um filme de óleo. O virabrequim flutua nele.');
n('block', 'Engine block', 'Bloco do motor', 'big', 80, 'bear cylinder cylinderL ocooler camchain camchainL', 290, 'Aluminium, with two rows of six cylinders at 65 degrees. It is the last part to leave the stand.', 'De alumínio, com duas fileiras de seis cilindros a 65 graus. É a última peça a sair do cavalete.');

g('frame');
n('frame', 'Engine stand', 'Cavalete do motor', 'big', 0, '', 0, 'Four arms hold the engine from behind. The stand stays on the floor.', 'Quatro braços seguram o motor por trás. O cavalete fica no chão.', { fixed: 1, paint: ['#e8b414', '#b30f1c', '#1d3f9e', '#2b2d31'] });
export const PARTS = P;

// 6496 cc, 94 x 78 mm, 13.6:1, 800 cv at 8500 rpm, 718 Nm at 7000 rpm, dry sump, 65 degrees.
// LATE: turns that each cylinder fires after cylinder 1. Order 1-7-5-11-3-9-6-12-2-8-4-10, in steps of 65 and 55 degrees.
export const V = 65 / 360, LATE = [0, 4 / 3, 2 / 3, 5 / 3, 1 / 3, 1], ZC = [0, 1, 2, 3, 4, 5].map(i => (i - 2.5) * 1.04 + .1);
const LATEL = [5, 4, 3, 2, 1, 0].map(k => LATE[k] + V), ph = l => l.map(x => (2 - x) % 2);
export const SPEC = { motor: 1, flat: 1, di: 1, banks: { zc: ZC, ph: [ph(LATE), ph(LATEL)] }, hp: 800, kg: 235, R: .3, drag: 1, front: 1, rear: 1, inertia: 1.05, fric: .05, cap: 0, twin: 1, ph: [...LATE, ...LATEL].sort((a, b) => a - b).map(x => (2 - x) % 2), lim: 8900, red: 9200, max: { hp: 1000, nm: 1000, top: 1, kg: 300 }, run: [], plastics: ['man', 'manL', 'hcover', 'hcoverL'], stand: { none: 1, pan: 7 }, lowZ: .5,
  view: [[19, 12.5, 23], [7, 6.9, 0]], strip: [34, 28, 38], fire: [[7, 6, 17], [0, .3, 0]], eye: [[17, 12, 14], [7, 6.8, 0]],
  say: 'Firing order 1-7-5-11-3-9-6-12-2-8-4-10. The two sides stand at 65 degrees, so the next cylinder fires after 65, then 55, then 65 degrees. This text follows cylinder 1, the first one on the right side of the car.',
  curve: [[0, 250], [1000, 430], [2000, 540], [3000, 600], [5000, 665], [6000, 700], [7000, 718], [7800, 697], [8500, 661], [8900, 622], [9500, 420]],
  about: 'This is the V12 engine of the Ferrari 812 Superfast of 2017 (type F140 GA): 6496 cc, 65 degrees, 48 valves, direct injection, 800 cv at 8500 rpm. The shape follows photos of the engine in a museum. Torque values, settings, weight, prices and the inside of many parts are game values. For a real engine, use the workshop manual. This is a fan project, not made by Ferrari.' };
const A = Object.fromEntries(CADJ.map(a => [a.id, a]));
export const ADJ = [
  { ...A.gap, std: .7, ok: [.6, .8], tip: 'All twelve plugs, measured with a feeler gauge.' },
  { id: 'camt', part: 'camchain', name: 'Camshaft error', unit: '°', min: 0, max: 20, step: 1, std: 0, ok: [0, 1], tip: 'How far the camshafts are from their marks. Open the front cover and put the marks in line again.', open: 'fcover' },
  { id: 'sync', part: 'tbody', name: 'Throttle difference', unit: '%', min: 0, max: 40, step: 1, std: 1, ok: [0, 3], tip: 'Both throttle bodies must open by the same amount. The control unit can learn it again.' },
  { ...A.idle, min: 500, max: 2000, std: 900, ok: [850, 1000] },
  { id: 'cool', part: 'thermo', name: 'Coolant', unit: '%', min: 0, max: 100, step: 5, std: 100, ok: [90, 100], tip: 'Fill it only when the engine is cold.' },
  { ...A.oil, min: 0, max: 12000, step: 100, std: 10500, ok: [10000, 11000] }];
