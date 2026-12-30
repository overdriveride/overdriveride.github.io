// Catalogue of the engine of a Volkswagen Kombi of 1986 (Brazil): four flat cylinders, air-cooled, two carburettors. It stands alone on an engine stand.
// Parts that end in L belong to the left side (cylinders 3 and 4). Right side: cylinders 1 and 2.
import { ADJ as CADJ } from './parts-crf.js';
export const GROUPS = { body: 'Fan and cooling', air: 'Intake, fuel and exhaust', elec: 'Electrics', top: 'Engine: heads and cylinders', bottom: 'Engine: case and crankshaft', clutch: 'Clutch', frame: 'Engine stand' };
const P = []; let G; const g = k => { G = k; };
const o = (id, name, note, fx = {}, look) => ({ id, name, note, fx, look });
const n = (id, en, pt, tool, nm, need, price, does, ptd, x = {}) => P.push({ id, en, pt, group: G, tool, nm, need: need ? need.split(' ') : [], price, does, ptd, ...x });
// The same part on both sides: right one first, then the left one with "L" at the end of every id in "both".
const two = (id, en, pt, tool, nm, both, only, price, does, ptd, x = {}) => { const L = s => s.split(' ').filter(Boolean); n(id, 'Right ' + en, pt + ' (direito)', tool, nm, [...L(both), ...L(only)].join(' '), price, does, ptd, x); n(id + 'L', 'Left ' + en, pt + ' (esquerdo)', tool, nm, [...L(both).map(i => i + 'L'), ...L(only)].join(' '), price, does, ptd, x); };
const PAINT = ['#17181a', '#c9ccce', '#b01822', '#e8b414', '#1d3f9e', '#1f7a45'];

g('body');
n('belt', 'Fan belt', 'Correia', 'big', 0, '', 8, 'Turns the fan and the alternator. If it breaks, the red light comes on and the engine cooks within minutes.', 'Gira a ventoinha e o alternador. Se ela arrebenta, a luz vermelha acende e o motor ferve em poucos minutos.');
n('stator', 'Alternator', 'Alternador', 'big', 0, 'belt airbox', 95, 'Makes the current for the spark and the battery. The cooling fan sits on the other end of its shaft.', 'Faz a corrente da faísca e da bateria. A ventoinha fica na outra ponta do eixo dele.');
n('fan', 'Cooling fan', 'Ventoinha', 'big', 60, 'stator', 38, 'There is no water in this engine: this wheel blows air over the cylinders. It turns faster than the engine.', 'Este motor não tem água: esta roda sopra ar nos cilindros. Ela gira mais rápido que o motor.');
n('fhousing', 'Fan housing', 'Capela da ventoinha', 'screw', 6, 'stator coil airbox throttle', 55, 'The steel “chapel” that leads the air down to both sides of the engine.', 'A “capela” de chapa que leva o ar para baixo, para os dois lados do motor.', { paint: PAINT });
n('ocooler', 'Oil cooler', 'Radiador de óleo', 'small', 7, 'fhousing', 46, 'Stands in the wind of the fan, inside the housing. Hot oil goes in, cooler oil comes back.', 'Fica no vento da ventoinha, dentro da capela. O óleo entra quente e volta mais frio.');
two('tin', 'cylinder cover plate', 'Lata do cilindro', 'screw', 4, 'man', 'fhousing', 18, 'Keeps the air close to the fins. Without this plate the air escapes and the cylinder overheats.', 'Mantém o ar perto das aletas. Sem esta lata o ar foge e o cilindro superaquece.', { paint: PAINT });
n('stat', 'Air thermostat', 'Termostato do ar', 'small', 6, '', 20, 'Metal bellows that grow with heat. They open the flaps of the fan housing when the engine is warm.', 'Fole de metal que cresce com o calor. Abre as portinhas da capela quando o motor esquenta.');

g('air');
n('aclid', 'Air cleaner lid', 'Tampa do filtro de ar', 'hand', 0, '', 10, 'Three clips hold it. The filter element is below it.', 'Presa por três grampos. O elemento do filtro fica embaixo.', { paint: PAINT });
n('afilter', 'Air filter element', 'Elemento do filtro de ar', 'hand', 0, 'aclid', 9, 'Paper ring that stops the dust. Kombis work on dirt roads, so it needs to be checked often.', 'Anel de papel que segura a poeira. Kombi trabalha em estrada de terra, então ele precisa ser visto sempre.', { clean: 1 });
n('airbox', 'Air cleaner and ducts', 'Caixa do filtro e dutos', 'screw', 4, 'afilter', 32, 'Feeds clean air to both carburettors through two arms.', 'Leva ar limpo para os dois carburadores por dois braços.', { paint: PAINT });
n('throttle', 'Throttle linkage', 'Varão do acelerador', 'small', 5, 'airbox', 24, 'One bar opens both carburettors together. If it is out of balance, one side works more than the other.', 'Uma barra abre os dois carburadores juntos. Se ela está desregulada, um lado trabalha mais que o outro.');
n('fpump', 'Fuel pump', 'Bomba de gasolina', 'small', 12, '', 26, 'A small rod from inside the engine pushes a rubber skin up and down. It sends petrol to both carburettors.', 'Uma vareta que sai do motor empurra uma membrana de borracha. Ela manda gasolina para os dois carburadores.');
const big = [o('std', 'Standard', 'Solex 32'), o('race', 'Double-body carburettor', 'More air, more thirst', { hp: 4 }, { mat: 'brass' })];
two('tbody', 'carburettor', 'Carburador', 'small', 14, '', 'airbox throttle', 70, 'Solex. Mixes petrol and air for the two cylinders below it.', 'Solex. Mistura gasolina e ar para os dois cilindros logo abaixo.', { opts: big });
two('man', 'intake manifold', 'Coletor de admissão', 'small', 20, 'tbody', '', 34, 'Short pipe that splits into two and ends in the head.', 'Tubo curto que se divide em dois e termina no cabeçote.');
n('muffler', 'Muffler', 'Silencioso', 'small', 20, '', 58, 'Lies across the back of the engine. All four cylinders end here.', 'Fica atravessado atrás do motor. Os quatro cilindros terminam aqui.', { opts: [o('std', 'Standard', 'Quiet, with one tail pipe'), o('race', 'Sport exhaust', 'Louder, breathes better', { hp: 3, loud: 1, kg: -2 }, { mat: 'chrome' })] });
n('header', 'Exhaust pipes and heat boxes', 'Escapes e trocadores de calor', 'small', 20, 'muffler', 90, 'The boxes take heat from the exhaust and send it to the cabin on cold days.', 'As caixas pegam o calor do escape e mandam para a cabine nos dias frios.');

g('elec');
n('leads', 'Distributor cap and spark leads', 'Tampa do distribuidor e cabos', 'screw', 0, '', 22, 'Shares the spark between the cylinders: first 1, then 4, 3 and 2.', 'Divide a faísca entre os cilindros: primeiro o 1, depois o 4, o 3 e o 2.');
n('ecu', 'Points and condenser', 'Platinado e condensador', 'screw', 2, 'leads', 12, 'A small switch that opens four times for every two turns of the engine. Each time it opens, the coil makes a spark.', 'Uma chavinha que abre quatro vezes a cada duas voltas do motor. Cada vez que abre, a bobina solta uma faísca.');
n('dist', 'Distributor', 'Distribuidor', 'small', 10, 'leads', 64, 'Turns at half the speed of the engine. Turning its body changes the moment of the spark.', 'Gira na metade da velocidade do motor. Virar o corpo dele muda o momento da faísca.');
n('coil', 'Ignition coil', 'Bobina de ignição', 'small', 8, 'leads', 24, 'Turns 12 volts into many thousands for the plugs.', 'Transforma 12 volts em muitos milhares para as velas.');
two('plug', 'spark plugs', 'Velas', 'plug', 30, '', 'leads', 8, 'Two plugs. They light the mixture of the two cylinders on this side.', 'Duas velas. Acendem a mistura dos dois cilindros deste lado.');
n('battery', 'Battery', 'Bateria', 'small', 6, '', 42, 'Twelve volts. In this game it stands on the floor, beside the engine stand.', 'Doze volts. Neste jogo ela fica no chão, ao lado do cavalete.');
n('starter', 'Starter motor', 'Motor de partida', 'big', 40, 'battery', 85, 'Its small gear turns the big ring of the flywheel. In the Kombi it is bolted to the gearbox; here the stand holds it.', 'A engrenagem pequena gira a cremalheira do volante. Na Kombi ele é preso no câmbio; aqui quem segura é o cavalete.');

g('top');
two('hcover', 'valve cover', 'Tampa de válvulas', 'hand', 0, '', '', 10, 'One strong wire spring holds it. No bolts.', 'Presa por um arame de pressão. Não tem parafuso.', { paint: PAINT });
two('rockers', 'rocker arms', 'Balancins', 'small', 24, 'hcover', '', 48, 'Each rod pushes one arm, and the arm opens the valve. The gap here must be set by hand.', 'Cada vareta empurra um balancim, e o balancim abre a válvula. A folga aqui é regulada na mão.');
two('prods', 'push rods', 'Varetas de válvula', 'hand', 0, 'rockers', '', 16, 'Four light tubes that carry the push of the camshaft to the head.', 'Quatro tubos leves que levam o empurrão do comando até o cabeçote.');
two('head', 'cylinder head', 'Cabeçote', 'big', 31, 'prods tin plug', 'header', 150, 'One head for two cylinders. Eight nuts hold the head and the cylinders together.', 'Um cabeçote para dois cilindros. Oito porcas prendem o cabeçote e os cilindros juntos.', { opts: [o('std', 'Standard', ''), o('port', 'Ported', 'Smoother channels', { hp: 3 })] });
two('valves', 'valves', 'Válvulas', 'pliers', 0, 'head', '', 44, 'Two for each cylinder: the bigger one lets the mixture in, the smaller one lets the burnt gas out.', 'Duas por cilindro: a maior deixa a mistura entrar, a menor deixa o gás queimado sair.');
two('tubes', 'push rod tubes and seals', 'Tubos das varetas e vedações', 'hand', 0, 'head', '', 14, 'Four tubes below the cylinders. Oil runs back to the case through them. Their rubber seals are a famous leak.', 'Quatro tubos embaixo dos cilindros. O óleo volta por eles para o bloco. As borrachas deles são um vazamento famoso.');
two('cylinder', 'cylinders', 'Cilindros', 'hand', 0, 'head tubes', '', 88, 'Two barrels with fins. The fins give the heat to the air. Bore: 85.5 mm.', 'Dois canecos com aletas. As aletas entregam o calor para o ar. Diâmetro: 85,5 mm.');
two('gasket', 'cylinder seals', 'Juntas dos cilindros', 'hand', 0, 'cylinder', '', 6, 'Thin rings between the cylinders and the engine case.', 'Anéis finos entre os cilindros e o bloco.');
two('piston', 'pistons', 'Pistões', 'pliers', 0, 'cylinder', '', 60, 'Two pistons. They move 69 mm, flat like the fists of a boxer.', 'Dois pistões. Eles andam 69 mm, deitados, como os punhos de um boxeador.', { opts: [o('std', 'Standard, 85.5 mm', '1584 cc'), o('big', 'Bigger, 88 mm', 'About 1680 cc, with cylinders to match', { hp: 4 })] });
two('rings', 'piston rings', 'Anéis dos pistões', 'pliers', 0, 'piston', '', 20, 'Three per piston. They keep the pressure above and the oil below.', 'Três por pistão. Seguram a pressão em cima e o óleo embaixo.');

g('bottom');
n('drain', 'Oil drain plug', 'Bujão do óleo', 'big', 34, '', 4, 'Lowest point of the engine. This engine has no paper oil filter, so the oil must be changed often.', 'Ponto mais baixo do motor. Este motor não tem filtro de óleo de papel, então o óleo precisa ser trocado sempre.');
n('ofilter', 'Oil strainer', 'Peneira do óleo', 'small', 7, 'drain', 10, 'Metal net that stops the bigger dirt. Wash it at every oil change.', 'Tela de metal que segura a sujeira maior. Lave a cada troca de óleo.', { clean: 1 });
n('pulley', 'Crankshaft pulley', 'Polia do virabrequim', 'big', 44, 'belt', 26, 'Drives the belt. A mark on its edge shows the position of the pistons.', 'Move a correia. Uma marca na borda mostra a posição dos pistões.');
n('oilpump', 'Oil pump', 'Bomba de óleo', 'small', 18, 'pulley muffler', 38, 'Two gears turned by the end of the camshaft. They push the oil to the bearings.', 'Duas engrenagens giradas pela ponta do comando. Elas empurram o óleo para as bronzinas.');
n('flywheel', 'Flywheel', 'Volante do motor', 'big', 300, 'cdisc', 90, 'Heavy wheel that keeps the engine turning between the sparks. One single huge nut holds it.', 'Roda pesada que mantém o motor girando entre as faíscas. Uma única porca enorme segura tudo.');
n('mseal', 'Rear main oil seal', 'Retentor do volante', 'hand', 0, 'flywheel', 7, 'Rubber ring behind the flywheel. When it leaks, the oil ruins the clutch.', 'Anel de borracha atrás do volante. Quando vaza, o óleo estraga a embreagem.');
n('caseR', 'Right half of the case', 'Metade direita do bloco', 'big', 34, 'piston gasket oilpump mseal dist fpump ofilter ocooler stat starter', 180, 'The case is cut in half from top to bottom. It opens like a book.', 'O bloco é cortado ao meio, de cima a baixo. Abre como um livro.');
n('cam', 'Camshaft', 'Comando de válvulas', 'hand', 0, 'caseR', 80, 'Lies below the crankshaft. Its lumps lift the rods, once every two turns of the engine.', 'Fica embaixo do virabrequim. Os ressaltos levantam as varetas, uma vez a cada duas voltas do motor.', { opts: [o('std', 'Standard', ''), o('race', 'Hotter camshaft', 'More power high up', { hp: 5, rev: 300 })] });
n('lifters', 'Valve lifters', 'Tuchos', 'hand', 0, 'caseR rockers rockersL prods prodsL', 36, 'Eight small steel mushrooms between the camshaft and the rods.', 'Oito cogumelos de aço entre o comando e as varetas.');
two('rods', 'connecting rods', 'Bielas', 'big', 32, 'piston', 'caseR', 62, 'Turn the push of the pistons into rotation.', 'Transformam o empurrão dos pistões em giro.');
n('crank', 'Crankshaft', 'Virabrequim', 'hand', 0, 'cam rods rodsL', 210, 'Four crank pins. Pistons that face each other move out at the same time, so this engine shakes very little.', 'Quatro moentes. Os pistões opostos saem ao mesmo tempo, por isso este motor treme muito pouco.');
n('bear', 'Main bearings', 'Bronzinas', 'hand', 0, 'crank', 34, 'Soft metal shells with a film of oil. The crankshaft turns on them.', 'Casquinhas de metal macio com um filme de óleo. O virabrequim gira nelas.');
n('caseL', 'Left half of the case', 'Metade esquerda do bloco', 'big', 34, 'bear lifters pistonL gasketL', 180, 'Holds the bearings and the studs of the left side. It is the last part to leave the stand.', 'Segura as bronzinas e os prisioneiros do lado esquerdo. É a última peça a sair do cavalete.');

g('clutch');
n('cplate', 'Clutch pressure plate', 'Platô da embreagem', 'small', 25, 'starter', 58, 'Spring plate that presses the disc against the flywheel.', 'Prato com mola que aperta o disco contra o volante.');
n('cdisc', 'Clutch disc', 'Disco de embreagem', 'hand', 0, 'cplate', 40, 'Carries the force to the gearbox. It must stay dry.', 'Leva a força para o câmbio. Precisa ficar seco.');

g('frame');
n('frame', 'Engine stand', 'Cavalete do motor', 'big', 0, '', 0, 'Four arms hold the engine where the gearbox would be. The stand stays on the floor.', 'Quatro braços seguram o motor no lugar onde ficaria o câmbio. O cavalete fica no chão.', { fixed: 1, paint: ['#b01822', '#1d3f9e', '#e8b414', '#2b2d31'] });
export const PARTS = P;

// 1584 cc, 85.5 x 69 mm, 7.5:1, 52 cv at 4200 rpm, 11 kgf.m at 2600 rpm: data sheet of the 1985/86 Kombi. Firing order 1-4-3-2.
export const SPEC = { motor: 1, flat: 1, v2: 1, hp: 52, kg: 112, R: .3, drag: 1, front: 1, rear: 1, inertia: .16, fric: .006, cap: 0, twin: 1, ph: [0, .5, 1, 1.5], carb: 1, lim: 4900, red: 5000, max: { hp: 125, top: 1, kg: 150 }, run: [], plastics: ['fhousing', 'tin', 'tinL', 'hcover', 'hcoverL', 'airbox', 'aclid'], stand: { none: 1, pan: 7 }, lowZ: .5,
  view: [[17, 11.5, 19], [7, 7.6, 0]], strip: [30, 25, 34], fire: [[2, 6, 17], [.7, -.1, 0]], eye: [[17, 12, 12], [7, 7.4, 0]],
  curve: [[0, 55], [800, 80], [1500, 97], [2600, 107.9], [3400, 101], [4200, 86.95], [4600, 77.5], [5000, 64], [5600, 20]],
  about: 'This is the 1600 air-cooled engine of a Volkswagen Kombi of 1986, as sold in Brazil: 1584 cc, four flat cylinders, two carburettors, 52 cv. Torque values, clearances, settings, weight and the exact shape of many parts are game values. For a real engine, use the workshop manual. This is a fan project, not made by Volkswagen.' };
const A = Object.fromEntries(CADJ.map(a => [a.id, a]));
export const ADJ = [
  { id: 'fbelt', part: 'belt', name: 'Belt play', unit: 'mm', min: 0, max: 40, step: 1, std: 15, ok: [10, 18], tip: 'Press the belt with your thumb, halfway. Too loose and it slips; too tight and the alternator bearing dies.' },
  { ...A.gap, std: .7, ok: [.6, .8], tip: 'Measured with a feeler gauge, plugs in your hand.' },
  { id: 'points', part: 'ecu', name: 'Points gap', unit: 'mm', min: .05, max: .9, step: .05, std: .4, ok: [.35, .45], tip: 'Set with the points fully open. This comes before the timing.', open: 'leads' },
  { id: 'timing', part: 'dist', name: 'Ignition timing', unit: '°', min: 0, max: 30, step: 1, std: 8, ok: [6, 10], tip: 'Degrees before the top. Turn the body of the distributor. Too early and the engine knocks; too late and it is lazy and hot.' },
  { ...A.vin, name: 'Intake valve clearance', std: .15, ok: [.1, .16], tip: 'All four intake valves, with the engine cold.' }, { ...A.vex, name: 'Exhaust valve clearance', std: .15, ok: [.1, .16], tip: 'All four exhaust valves, with the engine cold. Too tight and the valve burns.' },
  { ...A.idle, min: 500, max: 2000, std: 850, ok: [800, 950] },
  { id: 'sync', part: 'throttle', name: 'Carburettor balance', unit: '%', min: 0, max: 40, step: 1, std: 2, ok: [0, 5], tip: 'Both carburettors must breathe the same amount. Mechanics listen with a piece of hose.' },
  { ...A.oil, min: 0, max: 3200, std: 2500, ok: [2300, 2600] }];
