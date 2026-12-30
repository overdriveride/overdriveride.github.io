// Catalogue of the engine of a Volkswagen up! TSI (Brazil): EA211 1.0 TSI, three cylinders, turbo, direct injection. It stands alone on an engine stand.
import { ADJ as CADJ } from './parts-crf.js';
export const GROUPS = { body: 'Belt, water and accessories', air: 'Air, turbo, fuel and exhaust', elec: 'Electrics', top: 'Engine: head and pistons', bottom: 'Engine: block and crankshaft', clutch: 'Clutch', frame: 'Engine stand' };
const P = []; let G; const g = k => { G = k; };
const o = (id, name, note, fx = {}, look) => ({ id, name, note, fx, look });
const n = (id, en, pt, tool, nm, need, price, does, ptd, x = {}) => P.push({ id, en, pt, group: G, tool, nm, need: need ? need.split(' ') : [], price, does, ptd, ...x });
const PAINT = ['#17181a', '#b01822', '#1d3f9e', '#e8b414', '#c9ccce'];

g('body');
n('belt', 'Accessory belt', 'Correia dos acessórios', 'big', 0, '', 12, 'Turns the alternator and the air conditioning. The camshafts have their own toothed belt behind the covers.', 'Gira o alternador e o ar-condicionado. Os comandos têm a sua própria correia dentada, atrás das capas.');
n('btens', 'Belt tensioner', 'Esticador da correia', 'small', 25, 'belt', 22, 'A spring inside keeps the belt tight all by itself.', 'Uma mola interna mantém a correia esticada sozinha.');
n('stator', 'Alternator', 'Alternador', 'big', 25, 'belt', 95, 'Makes the current for the injection, the coils and the battery.', 'Faz a corrente da injeção, das bobinas e da bateria.');
n('accomp', 'Air conditioning compressor', 'Compressor do ar-condicionado', 'small', 25, 'belt', 90, 'Cools the cabin. It takes a little power from the engine.', 'Refresca a cabine. Rouba um pouquinho da força do motor.');
n('wbelt', 'Water pump belt', 'Correinha da bomba de água', 'small', 10, '', 14, 'A tiny toothed belt at the back of the engine. The exhaust camshaft turns the water pump with it.', 'Uma correia dentada pequenina na parte de trás do motor. Com ela o comando de escape gira a bomba de água.');
n('wpump', 'Water pump and two thermostats', 'Bomba de água e duas termostáticas', 'small', 10, 'wbelt', 78, 'One block with the pump and two thermostats: one for the head, which likes it cooler, and one for the block, which likes it hot.', 'Um módulo com a bomba e duas válvulas termostáticas: uma para o cabeçote, que gosta de trabalhar mais frio, e uma para o bloco, que gosta de calor.');
n('ocooler', 'Oil and water heat exchanger', 'Trocador de calor do óleo', 'allen', 8, 'man', 38, 'Oil and water pass side by side without touching. The water takes heat away from the oil.', 'Óleo e água passam lado a lado sem se misturar. A água leva embora o calor do óleo.');

g('air');
n('aclid', 'Air box lid', 'Tampa da caixa do filtro', 'screw', 2, '', 14, 'The black cover that everybody sees when the bonnet is open.', 'A tampa preta que todo mundo vê quando abre o capô.', { paint: PAINT });
n('afilter', 'Air filter', 'Filtro de ar', 'hand', 0, 'aclid', 12, 'Stops the dust before it reaches the turbo. The wheel of a turbo hates dust.', 'Segura a poeira antes que ela chegue no turbo. A roda do turbo odeia poeira.', { clean: 1, opts: [o('std', 'Standard', 'Paper'), o('race', 'Sport filter', 'Lets more air in', { hp: 2 })] });
n('airbox', 'Air box and hoses', 'Caixa do filtro e mangueiras', 'screw', 3, 'afilter', 34, 'Sits on top of the engine. One hose brings air from the front, the other one leads to the turbo.', 'Fica em cima do motor. Uma mangueira traz o ar da frente, a outra leva ao turbo.');
n('duct', 'Pressure pipe', 'Duto de ar do turbo', 'hand', 0, '', 24, 'Leads the pressed air from the turbo to the throttle body. Quick couplings hold it: no tools needed.', 'Leva o ar comprimido do turbo ao corpo de borboleta. É preso por engates rápidos: não precisa de ferramenta.');
n('tbody', 'Throttle body', 'Corpo de borboleta', 'allen', 7, 'duct', 62, 'A flap with an electric motor. The pedal only sends a signal.', 'Uma borboleta com motor elétrico. O pedal só manda um sinal.');
n('icool', 'Water-cooled intercooler', 'Intercooler refrigerado a água', 'allen', 8, 'airbox', 84, 'Pressed air gets hot, and hot air is thin. This block of fins cools it again. It sits inside the intake manifold.', 'Ar comprimido esquenta, e ar quente é rarefeito. Este bloco de aletas esfria o ar de novo. Ele fica dentro do coletor de admissão.');
n('man', 'Intake manifold', 'Coletor de admissão', 'allen', 8, 'icool tbody', 58, 'Black plastic with ribs. Only five bolts hold it.', 'De plástico preto, com nervuras. Só cinco parafusos seguram ele.');
n('fpump', 'High pressure fuel pump', 'Bomba de alta pressão', 'allen', 20, 'airbox', 92, 'A camshaft pushes a small piston in it. The petrol leaves with up to 220 bar.', 'Um comando empurra um pistãozinho dentro dela. A gasolina sai com até 220 bar.');
n('rail', 'Fuel rail', 'Flauta de combustível', 'small', 10, 'man fpump', 40, 'Steel pipe that keeps fuel under high pressure for the three injectors.', 'Tubo de aço que guarda combustível em alta pressão para os três bicos.');
n('inj', 'Fuel injectors', 'Bicos injetores', 'pliers', 0, 'rail', 66, 'They spray straight into the cylinder. The small Teflon ring near the tip must be new every time.', 'Jogam o combustível direto no cilindro. O anelzinho de teflon perto da ponta tem que ser novo toda vez.');
n('wgate', 'Electric wastegate motor', 'Motor da wastegate', 'allen', 8, 'airbox', 48, 'Opens a small door in the turbo when the pressure is high enough. In the up! that is about 1 bar.', 'Abre uma portinha no turbo quando a pressão já é suficiente. No up! isso é perto de 1 bar.');
n('turbo', 'Turbocharger', 'Turbocompressor', 'big', 25, 'duct header wgate', 220, 'The exhaust gas spins one wheel, and that wheel spins another one that presses air into the engine. So three small cylinders pull like a bigger engine.', 'O gás do escape gira uma roda, e ela gira outra que empurra ar para dentro do motor. Assim três cilindros pequenos puxam como um motor maior.', { opts: [o('std', 'Standard', 'Size of the up!'), o('big', 'Turbo of the Polo 200 TSI', 'Bigger wheels, more air', { hp: 20 })] });
n('muffler', 'Exhaust pipe', 'Tubo de escape', 'small', 25, '', 40, 'With a flexible part, because the engine moves and the car does not.', 'Tem uma parte flexível, porque o motor balança e o carro não.', { opts: [o('std', 'Standard', 'Quiet'), o('race', 'Sport exhaust', 'Louder, breathes better', { hp: 4, loud: 1 }, { mat: 'chrome' })] });
n('header', 'Catalytic converter', 'Catalisador', 'small', 20, 'muffler', 130, 'Cleans the burnt gas right behind the turbo, where it is still hot.', 'Limpa o gás queimado logo depois do turbo, onde ele ainda está quente.');

g('elec');
n('leads', 'Wiring harness', 'Chicote elétrico', 'hand', 0, '', 45, 'Joins the control unit to the coils, injectors and sensors.', 'Liga o módulo às bobinas, aos bicos e aos sensores.');
n('coil', 'Ignition coils', 'Bobinas de ignição', 'allen', 8, 'leads airbox', 54, 'Three coils, one on top of each spark plug.', 'Três bobinas, uma em cima de cada vela.');
n('plug', 'Spark plugs', 'Velas', 'plug', 22, 'coil', 21, 'Three plugs. In a turbo engine they work harder, so look at them more often.', 'Três velas. Em motor turbo elas trabalham mais, então olhe com mais frequência.');
n('ecu', 'Engine control unit', 'Módulo de injeção', 'small', 6, 'leads', 140, 'The computer that decides about fuel, spark and turbo pressure.', 'O computador que decide o combustível, a faísca e a pressão do turbo.', { opts: [o('std', 'Standard map', ''), o('race', 'Stage 1 map', 'More pressure, more power', { hp: 22, rev: 100 })] });
n('ksens', 'Crankshaft sensor', 'Sensor de rotação', 'allen', 8, '', 20, 'Tells the control unit where the pistons are.', 'Conta ao módulo onde estão os pistões.');
n('battery', 'Battery', 'Bateria', 'small', 6, '', 48, 'Twelve volts. In this game it stands on the floor, beside the engine stand.', 'Doze volts. Neste jogo ela fica no chão, ao lado do cavalete.');
n('starter', 'Starter motor', 'Motor de partida', 'big', 40, 'battery', 85, 'Its small gear turns the toothed ring of the flywheel.', 'A engrenagem pequena gira a cremalheira do volante.');

g('top');
n('bcover', 'Upper belt cover', 'Capa superior da correia', 'allen', 8, '', 16, 'Plastic cover. It keeps dirt and fingers away from the timing belt.', 'Capa de plástico. Deixa sujeira e dedos longe da correia dentada.');
n('fcover', 'Lower belt cover', 'Capa inferior da correia', 'allen', 8, 'pulley bcover', 14, 'It has a mark that must meet the mark on the pulley at top dead centre.', 'Tem uma marca que deve encontrar a marca da polia no ponto morto superior.');
n('tensioner', 'Tensioner roller', 'Rolamento tensor', 'small', 25, 'fcover', 28, 'Presses on the timing belt. Change it together with the belt.', 'Aperta a correia dentada. Troque junto com a correia.');
n('camchain', 'Timing belt', 'Correia dentada', 'hand', 0, 'tensioner', 34, 'Turns both camshafts. The maker planned it for 120,000 km or four and a half years. If it breaks, the pistons hit the valves.', 'Gira os dois comandos. A fábrica previu 120 mil km ou quatro anos e meio. Se arrebentar, os pistões batem nas válvulas.');
n('vvt', 'Camshaft pulleys', 'Polias dos comandos', 'big', 50, 'camchain', 86, 'Not quite round: they have three soft corners, to calm the belt. Inside, oil pressure can turn the camshafts a little.', 'Não são bem redondas: têm três cantos suaves, para acalmar a correia. Dentro delas, a pressão do óleo pode girar um pouco os comandos.');
n('hcover', 'Cam cover', 'Tampa com os comandos', 'allen', 10, 'coil fpump wbelt vvt', 95, 'More than a lid: both camshafts live inside it, on ball bearings.', 'É mais que uma tampa: os dois comandos moram dentro dela, sobre rolamentos.');
n('cam', 'Camshafts', 'Comandos de válvulas', 'puller', 0, 'hcover', 120, 'In the real engine they do not come out: the cover was closed around them with cold and heat, and it is changed complete. In this game you can take them out.', 'No motor de verdade eles não saem: a tampa foi montada em volta deles com frio e calor, e troca-se tudo junto. Neste jogo você pode tirar.', { opts: [o('std', 'Standard', ''), o('race', 'Hotter camshafts', 'More power high up', { hp: 5, rev: 200 })] });
n('rockers', 'Roller fingers', 'Balancins roletados', 'hand', 0, 'hcover', 42, 'Twelve small levers with a roller. Oil takes up the play, so there is no clearance to set.', 'Doze alavanquinhas com rolete. O óleo tira a folga, então não há regulagem.');
n('head', 'Cylinder head', 'Cabeçote', 'big', 40, 'rockers inj turbo plug wpump', 190, 'The exhaust manifold is cast into it and has water around it. That warms the engine up quickly. Its bolts are used only once.', 'O coletor de escape já vem dentro dele, com água em volta. Isso esquenta o motor rápido. Os parafusos dele só servem uma vez.');
n('valves', 'Valves', 'Válvulas', 'pliers', 0, 'head', 78, 'Four for each cylinder, twelve in all.', 'Quatro por cilindro, doze no total.');
n('gasket', 'Head gasket', 'Junta do cabeçote', 'hand', 0, 'head', 32, 'Steel. It seals fire, oil and water from each other.', 'De aço. Separa o fogo, o óleo e a água.');
n('piston', 'Pistons', 'Pistões', 'hand', 0, 'gasket upan', 105, 'Three forged pistons with a very smooth coating. A jet of oil cools each one from below.', 'Três pistões forjados com uma cobertura muito lisa. Um jato de óleo refresca cada um por baixo.');
n('rings', 'Piston rings', 'Anéis dos pistões', 'pliers', 0, 'piston', 30, 'Three per piston. They keep the pressure above and the oil below.', 'Três por pistão. Seguram a pressão em cima e o óleo embaixo.');
n('rods', 'Connecting rods', 'Bielas', 'big', 30, 'piston', 84, 'The big end was broken in two on purpose, so both halves fit together in only one way.', 'A parte de baixo foi quebrada em duas de propósito, para as metades só encaixarem de um jeito.');

g('bottom');
n('dip', 'Oil dipstick', 'Vareta do óleo', 'hand', 0, '', 6, 'The yellow ring. Pull it out, wipe it, put it in again and read the oil level.', 'A argola amarela. Puxe, limpe, coloque de novo e leia o nível do óleo.');
n('drain', 'Oil drain plug', 'Bujão do óleo', 'big', 30, '', 4, 'Lowest point of the engine.', 'Ponto mais baixo do motor.');
n('ofilter', 'Oil filter', 'Filtro de óleo', 'hand', 0, '', 10, 'Stops the metal dust. A turbo needs clean oil, so never forget it.', 'Segura o pó de metal. O turbo precisa de óleo limpo, então nunca esqueça dele.');
n('oilpan', 'Lower oil sump', 'Cárter inferior', 'allen', 10, 'drain', 32, 'Made of steel, because it takes the knocks from the road.', 'De aço, porque é ele que leva as pancadas da rua.');
n('upan', 'Upper oil sump', 'Pré-cárter', 'allen', 12, 'oilpan ofilter fcover', 74, 'Aluminium. The oil flows through channels in its wall to the filter.', 'De alumínio. O óleo passa por canais na parede dele até o filtro.');
n('oilpump', 'Oil pump', 'Bomba de óleo', 'small', 10, 'upan', 66, 'Sucks the oil from the sump and presses it to the bearings and the turbo.', 'Puxa o óleo do cárter e manda para as bronzinas e o turbo.');
n('pulley', 'Crankshaft pulley', 'Polia do virabrequim', 'big', 150, 'belt', 46, 'Out of balance on purpose: it works against the natural shake of a three cylinder engine.', 'Desbalanceada de propósito: ela trabalha contra a vibração natural do motor de três cilindros.');
n('csprock', 'Toothed crankshaft wheel', 'Engrenagem da correia dentada', 'hand', 0, 'camchain', 22, 'Small wheel on the crankshaft that drives the timing belt.', 'Rodinha no virabrequim que move a correia dentada.');
n('flywheel', 'Flywheel', 'Volante do motor', 'big', 60, 'cdisc ksens starter', 98, 'Keeps the engine turning between the sparks. With three cylinders there is a long wait: 240 degrees.', 'Mantém o motor girando entre as faíscas. Com três cilindros a espera é longa: 240 graus.');
n('mseal', 'Rear main oil seal', 'Retentor do volante', 'allen', 10, 'flywheel', 18, 'Keeps the oil inside where the crankshaft leaves the engine.', 'Segura o óleo onde o virabrequim sai do motor.');
n('bear', 'Main bearing caps', 'Mancais e bronzinas', 'big', 40, 'oilpump', 62, 'Four caps with soft metal shells. The maker does not want them opened: the whole lower engine is changed. In this game you can.', 'Quatro mancais com casquinhas de metal macio. A fábrica não quer que se abra: troca-se o motor parcial. Neste jogo você pode.');
n('crank', 'Crankshaft', 'Virabrequim', 'hand', 0, 'bear rods mseal csprock', 170, 'Forged, with three crank pins at 120 degrees. This engine has no balance shaft.', 'Forjado, com três moentes a 120 graus. Este motor não tem eixo balanceador.');
n('block', 'Engine block', 'Bloco do motor', 'big', 60, 'crank ocooler starter accomp stator btens wpump dip', 240, 'Aluminium, with steel cylinders cast into it. It is the last part to leave the stand.', 'De alumínio, com camisas de aço fundidas dentro dele. É a última peça a sair do cavalete.');

g('clutch');
n('cplate', 'Clutch pressure plate', 'Platô da embreagem', 'small', 20, '', 54, 'Spring plate that presses the disc against the flywheel.', 'Prato com mola que aperta o disco contra o volante.');
n('cdisc', 'Clutch disc', 'Disco de embreagem', 'hand', 0, 'cplate', 42, 'Carries the force to the gearbox. It must stay dry.', 'Leva a força para o câmbio. Precisa ficar seco.');

g('frame');
n('frame', 'Engine stand', 'Cavalete do motor', 'big', 0, '', 0, 'Four arms hold the engine where the gearbox would be. The stand stays on the floor.', 'Quatro braços seguram o motor no lugar onde ficaria o câmbio. O cavalete fica no chão.', { fixed: 1, paint: ['#1d3f9e', '#b01822', '#e8b414', '#2b2d31'] });
export const PARTS = P;

// 999 cc, 74.5 x 76.4 mm, 10.5:1, 105 cv (ethanol) at 5000 rpm, 16.8 kgf.m at 1500 rpm, order 1-2-3 every 240 degrees: O Mecanico no. 286.
export const LATE = [0, 2 / 3, 4 / 3], ZC = [-.82, 0, .82];
export const SPEC = { motor: 1, line: 1, turbo: 1, di: 1, zc: ZC, hp: 105, kg: 90, R: .3, drag: 1, front: 1, rear: 1, inertia: .17, fric: .009, cap: 0, twin: 1, ph: LATE.map(x => (2 - x) % 2), lim: 6200, red: 6700, max: { hp: 200, nm: 300, top: 1, kg: 130 }, run: [], plastics: ['aclid', 'airbox', 'bcover', 'fcover', 'duct', 'man'], stand: { none: 1, pan: 7 }, lowZ: .5,
  view: [[18.2, 13.6, 16], [7.1, 8.5, 0]], strip: [30, 25, 34], fire: [[7.6, 4.8, 9.4], [.1, .75, 0]], eye: [[15, 13, 11], [7, 8.4, 0]],
  say: 'Firing order 1-2-3: every 240 degrees another cylinder fires. This text follows cylinder 1, beside the timing belt. The fuel goes straight into the cylinder, and the turbo has already pressed the air.',
  curve: [[0, 60], [900, 90], [1200, 125], [1500, 164.8], [3500, 164.8], [4200, 158], [5000, 147.5], [5500, 132], [6200, 110], [6800, 40]],
  about: 'This is the 1.0 TSI engine (EA211) of the Volkswagen up! TSI, as sold in Brazil: 999 cc, three cylinders, turbo, direct injection, 105 cv with ethanol. The construction follows photos and an article of the magazine O Mecânico. Torque values, settings, weight, prices and the exact shape of many parts are game values. For a real engine, use the workshop manual. This is a fan project, not made by Volkswagen.' };
const A = Object.fromEntries(CADJ.map(a => [a.id, a]));
export const ADJ = [
  { ...A.gap, std: .7, ok: [.6, .8], tip: 'All three plugs, measured with a feeler gauge.' },
  { id: 'camt', part: 'camchain', name: 'Camshaft error', unit: '°', min: 0, max: 20, step: 1, std: 0, ok: [0, 1], tip: 'How far the camshafts are from their marks. Special tools hold the crankshaft and both camshafts while you fit the belt.', open: 'fcover' },
  { id: 'boost', part: 'wgate', name: 'Turbo pressure', unit: 'bar', min: .3, max: 1.6, step: .05, std: 1, ok: [.95, 1.05], tip: 'Too low and the engine is lazy. Too high and it knocks and kills the pistons.' },
  { ...A.idle, min: 500, max: 2000, std: 850, ok: [800, 900] },
  { id: 'cool', part: 'wpump', name: 'Coolant', unit: '%', min: 0, max: 100, step: 5, std: 100, ok: [90, 100], tip: 'Fill it only when the engine is cold.' },
  { ...A.oil, min: 0, max: 5000, step: 50, std: 4000, ok: [3700, 4200] }];
