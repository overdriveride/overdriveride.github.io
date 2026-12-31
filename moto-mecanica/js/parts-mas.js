// Catalogue of a whole Renault Master Minibus of 2006 (16 seats, 2.5 dCi 16V diesel): the engine and the van around it.
import { ADJ as CADJ } from './parts-crf.js';
import { LATE } from './parts-civ.js';
import { VAN } from './van-look.js';
export function van() {
  const P = []; let G; const g = k => { G = k; }, o = (id, name, note, fx = {}, look) => ({ id, name, note, fx, look }), PAINT = ['#f4f5f3', '#a7acb0', '#5a6066', '#23406f', '#b3202a', '#e2b420'], PENG = ['#17181a', '#b01822', '#1d3f9e', '#c9ccce'];
  const n = (id, en, pt, tool, nm, need, price, does, ptd, x = {}) => P.push({ id, en, pt, group: G, tool, nm, need: need ? need.split(' ') : [], price, does, ptd, ...x }), LR = [['R', 'Right', 'direit'], ['L', 'Left', 'esquerd']], B = { lid: 'bonnet' };
  const GROUPS = { panel: 'Body', cabin: 'Cabin and seats', chassis: 'Wheels, brakes and suspension', cool: 'Radiator, gearbox and tank', body: 'Engine: belt, water and accessories', air: 'Air, turbo, diesel and exhaust', elec: 'Electrics', top: 'Engine: head and pistons', bottom: 'Engine: block and crankshaft', clutch: 'Clutch', frame: 'Body shell' };

  g('panel');
  n('bonnet', 'Bonnet', 'Capô', 'small', 10, '', 160, 'Short and steep. Double-click it to open and close it. The engine lies sideways below it.', 'Curto e inclinado. Toque duas vezes para abrir e fechar. O motor fica atravessado embaixo dele.', { paint: PAINT });
  n('grille', 'Front grille', 'Grade dianteira', 'screw', 2, '', 62, 'The air for the radiator comes in here. It comes off before the bumper.', 'Por aqui entra o ar do radiador. Sai antes do para-choque.', { paint: PAINT });
  n('bumpF', 'Front bumper', 'Para-choque dianteiro', 'screw', 3, 'grille', 150, 'Thick grey plastic without paint, so scratches do not show.', 'De plástico cinza grosso, sem pintura, para os riscos não aparecerem.');
  for (const [k, e, p] of LR) n('head' + k, e + ' headlight', 'Farol ' + p + 'o', 'small', 8, 'bumpF', 140, 'To reach its bolts, the bumper must come off first.', 'Para chegar nos parafusos, o para-choque precisa sair antes.');
  for (const [k, e, p] of LR) n('fend' + k, e + ' front fender', 'Para-lama ' + p + 'o', 'small', 10, 'bumpF head' + k, 110, 'Thin steel, held only by bolts. So it is quick to change after a bump.', 'Aço fino, preso só com parafusos. Por isso é rápido de trocar depois de uma batida.', { paint: PAINT });
  for (const [k, e, p] of LR) n('doorF' + k, `${e} front door`, `Porta dianteira ${p}a`, 'small', 25, '', 260, 'Double-click it to open and close it. Two strong hinges hold it.', 'Toque duas vezes para abrir e fechar. Duas dobradiças fortes seguram ela.', { paint: PAINT });
  n('doorS', 'Sliding door', 'Porta de correr', 'small', 20, '', 380, 'The door of the passengers. Double-click it: first it moves out, then it slides back on three rails.', 'A porta dos passageiros. Toque duas vezes: primeiro ela sai para fora, depois corre para trás em três trilhos.', { paint: PAINT });
  for (const [k, e, p] of LR) n('doorB' + k, e + ' rear door', 'Porta de trás ' + p + 'a', 'small', 25, '', 270, 'Double-click it to open and close it. The luggage goes in here.', 'Toque duas vezes para abrir e fechar. As malas entram por aqui.', { paint: PAINT });
  for (const [k, e, p] of LR) n('mirror' + k, e + ' mirror', 'Retrovisor ' + p + 'o', 'screw', 4, '', 58, 'Big and black. In a van you see behind you almost only with these two.', 'Grande e preto. Numa van você quase só enxerga atrás com estes dois.');
  n('windsc', 'Windscreen', 'Para-brisa', 'hand', 0, '', 190, 'Two layers of glass with a clear film between them. It is glued to the body.', 'Duas camadas de vidro com um filme transparente no meio. É colado na carroceria.');
  n('sglass', 'Side windows', 'Vidros laterais', 'hand', 0, '', 210, 'The big fixed windows of the passengers. A cargo Master has sheet metal here.', 'Os vidros grandes e fixos dos passageiros. Na Master de carga aqui é tudo chapa.');
  n('bumpR', 'Rear bumper', 'Para-choque traseiro', 'screw', 3, '', 130, 'Grey plastic. It is also the step for loading luggage.', 'De plástico cinza. Também serve de degrau para carregar as malas.');
  for (const [k, e, p] of LR) n('tail' + k, e + ' tail light', 'Lanterna traseira ' + p + 'a', 'small', 5, '', 60, 'Brake light, turn signal and reversing light in one housing.', 'Luz de freio, seta e luz de ré numa peça só.');

  g('cabin');
  n('seatF', 'Driver seat and double seat', 'Banco do motorista e banco duplo', 'big', 35, '', 230, 'Three people sit in front: the driver, and two on the double seat.', 'Três pessoas vão na frente: o motorista e duas no banco duplo.');
  for (const [i, en, pt, k, need] of [[1, 'First row of seats', 'Primeira fila de bancos', 3, ''], [2, 'Second row of seats', 'Segunda fila de bancos', 3, 'row1'], [3, 'Third row of seats', 'Terceira fila de bancos', 3, 'row2'], [4, 'Last row of seats', 'Última fila de bancos', 4, '']]) n('row' + i, en, pt, 'big', 30, need, 40 + k * 40, i === 4 ? 'Four seats, from wall to wall. It comes out through the rear doors.' : i === 1 ? 'Three seats, and a way to the back beside the sliding door.' : 'Three seats. The rows leave one after the other through the sliding door.', i === 4 ? 'Quatro lugares, de uma parede à outra. Sai pelas portas de trás.' : i === 1 ? 'Três lugares, e uma passagem para o fundo ao lado da porta de correr.' : 'Três lugares. As filas saem uma depois da outra pela porta de correr.', { lid: i === 4 ? 'doorBR doorBL' : 'doorS' });
  n('swheel', 'Steering wheel', 'Volante', 'big', 40, '', 70, 'Big and rather flat, like in a bus. One nut in the middle holds it.', 'Grande e meio deitado, como em ônibus. Uma porca no meio segura ele.', { lid: 'doorFL' });
  n('dash', 'Dashboard', 'Painel', 'screw', 3, 'swheel seatF', 280, 'Brown and grey plastic with many places for papers. The gear lever stands in the middle.', 'De plástico marrom e cinza, com muitos lugares para papéis. A alavanca de câmbio fica no meio.', { lid: 'doorFR doorFL' });

  g('chassis');
  for (const [k, e, p] of [['FR', 'Right front wheel', 'Roda dianteira direita'], ['FL', 'Left front wheel', 'Roda dianteira esquerda'], ['RR', 'Right rear wheel', 'Roda traseira direita'], ['RL', 'Left rear wheel', 'Roda traseira esquerda']]) n('wheel' + k, e, p, 'big', 170, '', 105, 'Steel wheel with five nuts and a 205/75 R16 tyre for heavy loads.', 'Roda de aço com cinco porcas e pneu 205/75 R16, de carga.', { opts: [o('std', 'Standard', 'Silver'), o('black', 'Black wheel', 'Same size', {}, { mat: 'gloss' })] });
  n('spare', 'Spare wheel', 'Estepe', 'big', 40, '', 105, 'It hangs below the tail in a basket, so it takes no room from the passengers.', 'Fica pendurado embaixo da traseira, assim não rouba espaço dos passageiros.');
  const FW = 'wheelFR wheelFL', RW = 'wheelRR wheelRL';
  n('fcal', 'Front brake calipers', 'Pinças de freio dianteiras', 'big', 30, FW, 140, 'One piston presses both pads against the disc.', 'Um pistão aperta as duas pastilhas contra o disco.');
  n('fpads', 'Front brake pads', 'Pastilhas dianteiras', 'hand', 0, 'fcal', 38, 'They stop more than three tonnes when the van is full.', 'Seguram mais de três toneladas quando a van está cheia.', { opts: [o('std', 'Standard', ''), o('race', 'Heavy duty pads', 'Bite harder', {}, { mat: 'yellow' })] });
  n('fdisc', 'Front brake discs', 'Discos de freio dianteiros', 'screw', 5, 'fcal fpads', 78, 'Two plates with channels between them. The air cools them from inside.', 'Dois pratos com canais no meio. O ar esfria por dentro.');
  n('rcal', 'Rear brake calipers', 'Pinças de freio traseiras', 'big', 23, RW, 124, 'Smaller than in front. They also hold the parked van.', 'Menores que as da frente. Também seguram a van estacionada.');
  n('rpads', 'Rear brake pads', 'Pastilhas traseiras', 'hand', 0, 'rcal', 30, 'They last about twice as long as the front ones.', 'Duram mais ou menos o dobro das dianteiras.');
  n('rdisc', 'Rear brake discs', 'Discos de freio traseiros', 'screw', 5, 'rcal rpads', 64, 'Solid, because the rear brakes work less.', 'Maciços, porque atrás o freio trabalha menos.');
  n('shafts', 'Drive shafts', 'Semieixos', 'big', 181, FW, 160, 'They carry the force from the gearbox to the front wheels. The rubber boots keep the grease inside.', 'Levam a força do câmbio para as rodas da frente. As coifas de borracha seguram a graxa.');
  n('fstrut', 'Front struts', 'Amortecedores dianteiros', 'big', 44, 'fdisc shafts', 165, 'Spring and damper in one piece.', 'Mola e amortecedor numa peça só.');
  n('farm', 'Front arms and subframe', 'Bandejas e agregado', 'big', 103, 'shafts rack xpipe', 190, 'The arms let the wheel go up and down, but not forwards or backwards.', 'As bandejas deixam a roda subir e descer, mas não ir para a frente nem para trás.');
  n('rack', 'Steering rack', 'Caixa de direção', 'big', 58, FW, 240, 'A toothed bar turns the wheels. Oil under pressure helps your arms.', 'Uma barra dentada vira as rodas. Óleo sob pressão ajuda os seus braços.');
  n('rshock', 'Rear dampers', 'Amortecedores traseiros', 'big', 59, RW, 90, 'They calm the leaf springs after every bump.', 'Acalmam os feixes de molas depois de cada buraco.');
  n('leaf', 'Leaf springs', 'Feixes de molas', 'big', 90, RW + ' rshock', 170, 'Long strips of steel, one on each side. Simple, and strong enough for sixteen people.', 'Lâminas compridas de aço, uma de cada lado. Simples e fortes o bastante para dezesseis pessoas.', { opts: [o('std', 'Standard', ''), o('hd', 'One leaf more', 'For heavy loads', {}, { mat: 'yellow' })] });
  n('rarm', 'Rear axle', 'Eixo traseiro', 'big', 80, 'leaf rdisc muffler', 210, 'One stiff steel tube joins both rear wheels. The engine pulls in front, so nothing turns inside it.', 'Um tubo rígido de aço une as duas rodas traseiras. A tração é na frente, então nada gira dentro dele.');
  n('bmaster', 'Brake booster', 'Servo-freio', 'small', 13, '', 115, 'The vacuum pump of the engine helps your foot. The white bottle holds the brake fluid.', 'A bomba de vácuo do motor ajuda o seu pé. O potinho branco guarda o fluido de freio.', B);

  g('cool');
  n('hoses', 'Coolant hoses', 'Mangueiras de água', 'pliers', 0, '', 34, 'Hot water goes up to the radiator, cooler water comes back below.', 'A água quente vai por cima para o radiador, a água mais fria volta por baixo.', B);
  n('fan', 'Radiator fans', 'Ventoinhas do radiador', 'small', 7, 'hoses', 82, 'Two of them: one for the radiator, one for the air conditioning.', 'São duas: uma do radiador, outra do ar-condicionado.', B);
  n('radiator', 'Radiator', 'Radiador', 'small', 10, 'hoses fan bumpF icool', 135, 'Cools the water of the engine. In front of it stands the radiator of the air conditioning.', 'Esfria a água do motor. Na frente dele fica o radiador do ar-condicionado.');
  n('mounts', 'Engine mounts', 'Coxins do motor', 'big', 54, 'battery', 96, 'Rubber blocks. A diesel shakes more, so they have more to do here.', 'Blocos de borracha. Motor a diesel treme mais, então aqui eles trabalham mais.', B);
  n('gbox', 'Gearbox', 'Câmbio', 'big', 64, 'shafts battery airbox starter', 520, 'Manual, five gears. It sits beside the engine and drives the front wheels.', 'Manual de cinco marchas. Fica do lado do motor e puxa as rodas da frente.', B);
  n('tank', 'Fuel tank', 'Tanque de combustível', 'small', 22, 'xpipe', 180, 'It holds 100 litres of diesel and hangs below the floor.', 'Leva 100 litros de diesel e fica pendurado embaixo do assoalho.');

  g('body');
  n('belt', 'Accessory belt', 'Correia dos acessórios', 'big', 0, '', 15, 'One long belt turns the alternator, the water pump and the air conditioning.', 'Uma correia comprida gira o alternador, a bomba de água e o ar-condicionado.', B);
  n('btens', 'Belt tensioner', 'Esticador da correia', 'small', 25, 'belt', 28, 'A spring keeps the belt tight. When its roller gets old, it starts to sing.', 'Uma mola mantém a correia esticada. Quando o rolamento envelhece, ele começa a cantar.', B);
  n('stator', 'Alternator', 'Alternador', 'big', 25, 'belt fan', 108, 'Makes the current for the injection, the glow plugs and the battery.', 'Faz a corrente da injeção, das velas aquecedoras e da bateria.', B);
  n('accomp', 'Air conditioning compressor', 'Compressor do ar-condicionado', 'small', 25, 'belt fan', 110, 'It must cool a big room with sixteen people inside.', 'Precisa refrescar uma sala grande com dezesseis pessoas dentro.', B);
  n('wpump', 'Water pump', 'Bomba de água', 'small', 12, 'belt hoses', 58, 'Pushes the coolant through the block, the head and the radiator.', 'Empurra a água pelo bloco, pelo cabeçote e pelo radiador.', B);
  n('thermo', 'Thermostat housing', 'Carcaça da termostática', 'small', 10, 'hoses', 26, 'Stays closed while the engine is cold, so it warms up quickly.', 'Fica fechada com o motor frio, para ele esquentar rápido.', B);

  g('air');
  n('aclid', 'Air box lid', 'Tampa da caixa do filtro', 'screw', 2, '', 16, 'Two clips and you see the filter.', 'Duas presilhas e você já vê o filtro.', { paint: PENG, ...B });
  n('afilter', 'Air filter', 'Filtro de ar', 'hand', 0, 'aclid', 14, 'A diesel with turbo swallows a lot of air. Dust would eat the turbo.', 'Um diesel com turbo engole muito ar. A poeira acabaria com o turbo.', { clean: 1, opts: [o('std', 'Standard', 'Paper'), o('race', 'Sport filter', 'Lets more air in', { hp: 2 })], ...B });
  n('airbox', 'Air box and hoses', 'Caixa do filtro e mangueiras', 'screw', 3, 'afilter', 38, 'One hose brings air from the front of the van, the other one leads to the turbo.', 'Uma mangueira traz o ar da frente da van, a outra leva ao turbo.', B);
  n('duct', 'Pressure pipes', 'Tubos de ar do turbo', 'screw', 4, '', 42, 'Hot air goes from the turbo to the intercooler and comes back cooler to the intake manifold. There is no throttle flap to pass.', 'O ar quente vai do turbo ao intercooler e volta mais frio para o coletor de admissão. No caminho não tem borboleta.', B);
  n('icool', 'Intercooler', 'Intercooler', 'small', 10, 'duct bumpF', 96, 'Cools the pressed air with the wind of the road. It sits low, right behind the bumper.', 'Esfria o ar comprimido com o vento da estrada. Fica embaixo, logo atrás do para-choque.');
  n('egr', 'EGR valve', 'Válvula EGR', 'small', 12, 'leads', 74, 'Sends a little exhaust gas back into the engine. In a diesel it collects a lot of soot.', 'Manda um pouco do gás do escape de volta para o motor. No diesel ela junta muita fuligem.', B);
  n('man', 'Intake manifold', 'Coletor de admissão', 'small', 12, 'duct', 70, 'Shares the pressed air among the four cylinders. Only air: the diesel comes later, straight into the cylinder.', 'Divide o ar comprimido entre os quatro cilindros. Só ar: o diesel entra depois, direto no cilindro.', B);
  n('dfilter', 'Diesel filter', 'Filtro de diesel', 'small', 8, '', 22, 'It holds back dirt and also water. The water collects below and must be drained now and then.', 'Segura a sujeira e também a água. A água junta embaixo e precisa ser drenada de vez em quando.', B);
  n('fpump', 'High pressure pump', 'Bomba de alta pressão', 'allen', 12, 'dfilter leads', 260, 'The heart of a modern diesel. It presses the diesel to more than 1000 bar.', 'O coração do diesel moderno. Ela aperta o diesel a mais de 1000 bar.', B);
  n('rail', 'Common rail', 'Tubo comum (common rail)', 'small', 12, 'fpump', 72, 'A thick steel pipe full of diesel under high pressure. All four injectors drink from it.', 'Um tubo grosso de aço cheio de diesel em alta pressão. Os quatro bicos bebem dele.', B);
  n('inj', 'Diesel injectors', 'Bicos injetores', 'pliers', 0, 'rail leads', 190, 'They stand in the middle of each cylinder and spray straight into the hot air. A computer opens them.', 'Ficam em pé no meio de cada cilindro e jogam o diesel direto no ar quente. Um computador abre eles.', B);
  n('wgate', 'Turbo pressure valve', 'Válvula da pressão do turbo', 'allen', 8, '', 44, 'Opens a small door in the turbo when the pressure is high enough.', 'Abre uma portinha no turbo quando a pressão já é suficiente.', B);
  n('turbo', 'Turbocharger', 'Turbocompressor', 'big', 25, 'airbox duct header wgate fan', 260, 'The exhaust gas spins one wheel, and that wheel spins another one that presses air into the engine. Without it this van would hardly climb a hill.', 'O gás do escape gira uma roda, e ela gira outra que empurra ar para dentro do motor. Sem ele esta van mal subiria uma ladeira.', { opts: [o('std', 'Standard', 'Size of the Master 2.5'), o('big', 'Bigger turbo', 'Bigger wheels, more air', { hp: 18 })], ...B });
  n('muffler', 'Rear muffler', 'Silencioso traseiro', 'small', 22, '', 78, 'The last quiet box before the end of the pipe.', 'A última caixa que abafa o som antes da ponteira.', { opts: [o('std', 'Standard', 'Quiet'), o('race', 'Sport muffler', 'Louder, breathes better', { hp: 3, loud: 1 }, { mat: 'chrome' })] });
  n('xpipe', 'Middle exhaust pipe', 'Tubo do meio do escape', 'small', 22, 'muffler', 74, 'A long way: it goes from the engine to the tail, below the floor.', 'Um caminho comprido: vai do motor até a traseira, por baixo do assoalho.');
  n('header', 'Catalytic converter', 'Catalisador', 'small', 22, 'xpipe fan', 140, 'Cleans the burnt gas right behind the turbo, where it is still hot.', 'Limpa o gás queimado logo depois do turbo, onde ele ainda está quente.', B);

  g('elec');
  n('leads', 'Wiring harness', 'Chicote elétrico', 'hand', 0, '', 48, 'Joins the control unit to the injectors, the glow plugs and the sensors.', 'Liga o módulo aos bicos, às velas aquecedoras e aos sensores.', B);
  n('plug', 'Glow plugs', 'Velas aquecedoras', 'plug', 15, 'leads', 44, 'No spark here! They only glow for a few seconds and warm the cylinders before a cold start.', 'Aqui não tem faísca! Elas só ficam em brasa por alguns segundos e esquentam os cilindros antes da partida a frio.', B);
  n('ecu', 'Engine control unit', 'Módulo de injeção', 'small', 6, 'leads', 170, 'The computer that decides when and how long each injector opens.', 'O computador que decide quando e por quanto tempo cada bico abre.', { opts: [o('std', 'Standard map', ''), o('race', 'Stage 1 map', 'More diesel, more power', { hp: 20 })], ...B });
  n('ksens', 'Crankshaft sensor', 'Sensor de rotação', 'allen', 8, 'gbox', 20, 'Tells the control unit where the pistons are.', 'Conta ao módulo onde estão os pistões.', B);
  n('battery', 'Battery', 'Bateria', 'small', 6, '', 62, 'Twelve volts, and a strong one: it takes a lot of force to turn a diesel.', 'Doze volts, e bem forte: precisa de muita força para girar um diesel.', B);
  n('starter', 'Starter motor', 'Motor de partida', 'big', 40, 'battery', 98, 'Its small gear turns the toothed ring of the flywheel.', 'A engrenagem pequena gira a coroa dentada do volante.', B);

  g('top');
  n('vpump', 'Vacuum pump', 'Bomba de vácuo', 'small', 12, '', 56, 'A diesel makes no vacuum in the intake. So this small pump makes it for the brakes.', 'O diesel não faz vácuo na admissão. Então esta bombinha faz o vácuo para os freios.', B);
  n('hcover', 'Cam cover', 'Tampa de válvulas', 'small', 10, 'fpump inj', 48, 'The four injectors go through it.', 'Os quatro bicos passam por dentro dela.', { paint: PENG, ...B });
  n('fcover', 'Timing belt cover', 'Tampa da correia dentada', 'small', 12, 'pulley hcover btens wpump mounts', 38, 'It keeps stones and oil away from the timing belt.', 'Protege a correia dentada de pedras e de óleo.', B);
  n('tensioner', 'Timing belt tensioner', 'Esticador da correia dentada', 'allen', 12, 'fcover', 36, 'Always change it together with the belt.', 'Troque sempre junto com a correia.', B);
  n('camchain', 'Timing belt', 'Correia dentada', 'hand', 0, 'tensioner', 40, 'Rubber with teeth. If it breaks, the pistons hit the valves. So change it in time.', 'De borracha, com dentes. Se arrebentar, os pistões batem nas válvulas. Por isso, troque no prazo.', B);
  n('vvt', 'Camshaft pulleys', 'Polias dos comandos', 'big', 56, 'camchain', 52, 'Twice as many teeth as the small wheel below, so the camshafts turn at half speed.', 'Têm o dobro de dentes da rodinha de baixo, então os comandos giram na metade da velocidade.', B);
  n('rockers', 'Rocker arms', 'Balancins', 'small', 22, 'cam', 76, 'Sixteen small levers. Oil cushions keep the valve clearance right by themselves.', 'Dezesseis alavanquinhas. Almofadas de óleo acertam a folga das válvulas sozinhas.', B);
  n('cam', 'Camshafts', 'Comandos de válvulas', 'small', 14, 'hcover vvt vpump', 118, 'One for the intake valves, one for the exhaust valves.', 'Um para as válvulas de admissão, outro para as de escape.', B);
  n('head', 'Cylinder head', 'Cabeçote', 'big', 40, 'rockers man egr turbo plug fcover', 260, 'Aluminium. Flat below, because in this diesel the fire burns in a bowl in the piston.', 'De alumínio. Embaixo é plano, porque neste diesel o fogo queima numa cavidade do pistão.', B);
  n('valves', 'Valves', 'Válvulas', 'pliers', 0, 'head', 92, 'Four for each cylinder, sixteen in all.', 'Quatro por cilindro, dezesseis no total.', B);
  n('gasket', 'Head gasket', 'Junta do cabeçote', 'hand', 0, 'head', 42, 'Steel. In a diesel it must hold much more pressure than in a petrol engine.', 'De aço. No diesel ela precisa segurar muito mais pressão que num motor a gasolina.', B);
  n('piston', 'Pistons', 'Pistões', 'hand', 0, 'gasket oilpan', 150, 'Heavy pistons with a bowl on top. There the diesel mixes with the air and burns.', 'Pistões pesados, com uma cavidade em cima. É ali que o diesel se mistura com o ar e queima.', B);
  n('rings', 'Piston rings', 'Anéis dos pistões', 'pliers', 0, 'piston', 40, 'Three per piston. They keep the pressure above and the oil below.', 'Três por pistão. Seguram a pressão em cima e o óleo embaixo.', B);
  n('rods', 'Connecting rods', 'Bielas', 'big', 30, 'piston', 110, 'Thicker than in a petrol engine, because every push is harder.', 'Mais grossas que num motor a gasolina, porque cada empurrão é mais forte.', B);

  g('bottom');
  n('dip', 'Oil dipstick', 'Vareta do óleo', 'hand', 0, '', 6, 'The coloured ball at the front. Pull it out, wipe it, put it in again and read the oil level.', 'A bolinha colorida na frente. Puxe, limpe, coloque de novo e leia o nível do óleo.', B);
  n('drain', 'Oil drain plug', 'Bujão do óleo', 'big', 40, '', 4, 'Lowest point of the engine.', 'Ponto mais baixo do motor.');
  n('ofilter', 'Oil filter', 'Filtro de óleo', 'hand', 0, '', 14, 'Diesel oil turns black quickly because of the soot. The filter has a lot to do.', 'O óleo do diesel fica preto rápido por causa da fuligem. O filtro tem muito trabalho.');
  n('oilpan', 'Oil sump', 'Cárter', 'allen', 12, 'drain fcover xpipe', 58, 'All the oil rests here, much more than in a small car.', 'Todo o óleo descansa aqui, bem mais que num carro pequeno.');
  n('oilpump', 'Oil pump', 'Bomba de óleo', 'small', 12, 'oilpan', 82, 'Sucks the oil from the sump and presses it to the bearings, the camshafts and the turbo.', 'Puxa o óleo do cárter e manda para as bronzinas, os comandos e o turbo.', B);
  n('pulley', 'Crankshaft pulley', 'Polia do virabrequim', 'big', 180, 'belt', 64, 'Rubber inside it calms the small twists of the crankshaft.', 'A borracha dentro dela acalma as torcidinhas do virabrequim.', B);
  n('csprock', 'Crankshaft sprocket', 'Engrenagem do virabrequim', 'hand', 0, 'camchain', 24, 'Small toothed wheel that drives the timing belt.', 'Rodinha dentada que move a correia dentada.', B);
  n('flywheel', 'Flywheel', 'Volante do motor', 'big', 74, 'cdisc ksens starter gbox', 190, 'Heavy, to calm the hard beats of the diesel.', 'Pesado, para acalmar as batidas fortes do diesel.', B);
  n('mseal', 'Rear main oil seal', 'Retentor do volante', 'allen', 10, 'flywheel', 20, 'Keeps the oil inside where the crankshaft leaves the engine.', 'Segura o óleo onde o virabrequim sai do motor.', B);
  n('bear', 'Main bearing caps', 'Mancais e bronzinas', 'big', 40, 'oilpump', 78, 'Five strong caps with soft metal shells.', 'Cinco mancais fortes com casquinhas de metal macio.', B);
  n('crank', 'Crankshaft', 'Virabrequim', 'hand', 0, 'bear rods mseal csprock', 240, 'A long stroke: the pistons travel 99 mm. That gives strength at low revs.', 'Curso longo: os pistões andam 99 mm. Isso dá força em baixa rotação.', B);
  n('block', 'Engine block', 'Bloco do motor', 'big', 60, 'crank starter accomp stator btens wpump thermo dip icool ofilter gbox mounts hoses dfilter', 420, 'Cast iron, heavy and strong. It leaves the van last, on a hoist.', 'De ferro fundido, pesado e forte. Sai da van por último, na girafa.', B);
  g('clutch');
  n('cplate', 'Clutch pressure plate', 'Platô da embreagem', 'small', 20, 'gbox', 70, 'Spring plate that presses the disc against the flywheel.', 'Prato com mola que aperta o disco contra o volante.', B);
  n('cdisc', 'Clutch disc', 'Disco de embreagem', 'hand', 0, 'cplate', 58, 'Carries the force to the gearbox. It must stay dry.', 'Leva a força para o câmbio. Precisa ficar seco.', B);
  g('frame'); n('frame', 'Body shell', 'Carroceria', 'big', 0, '', 0, 'Floor, roof, pillars and beams, all welded together. It stays on the stands.', 'Assoalho, teto, colunas e longarinas, tudo soldado junto. Fica em cima dos cavaletes.', { fixed: 1, paint: PAINT });
  for (const q of P) { if (q.id === 'seatF') q.lid = 'doorFR doorFL'; }

  const A = Object.fromEntries(CADJ.map(a => [a.id, a])), DATA = { bore: .89, stroke: .99, pitch: 1.0 }, p = DATA.pitch, L = VAN, lift = L.lift; L.floor = -(lift + 5 - L.crank[1]); L.name = 'Master 2.5 dCi'; L.lidsOf = 1; L.xh = [1.62, .34, -.96];
  const ex = 7 + L.crank[0], ey = 5 + lift, ez = L.crank[2];
  const CURVE = [[0, 80], [800, 150], [1200, 222], [1600, 290], [2200, 287], [2800, 267], [3500, 230.8], [3900, 192], [4300, 130], [4700, 50]];
  const SPEC = { motor: 1, line: 1, diesel: 1, turbo: 1, di: 1, civ: DATA, zc: [1.5 * p, .5 * p, -.5 * p, -1.5 * p], car: L, hp: 115, kg: 2260, R: .3, drag: 1, front: 1, rear: 1, inertia: .26, fric: .011, cap: 0, twin: 1, ph: LATE.map(x => (2 - x) % 2), lim: 4300, red: 5000, max: { hp: 360, nm: 400, top: 1, kg: 2600 }, plastics: ['frame', ...P.filter(q => q.paint && q.group === 'panel').map(q => q.id)], run: [], curve: CURVE, name: '2.5 dCi 16V',
    stand: { none: 1, pan: ex - .2, panz: ez + .7, far: 1, mats: [{ x0: -34, x1: 48, z0: 17, z1: 46 }, { x0: -34, x1: 48, z0: -48, z1: -17 }] }, lowZ: undefined,
    view: [[66, 34, 56], [7, 13.5, 0]], strip: [84, 62, 84], fire: [[8.6, 5.2, 11.2], [.1, .75, 0]], eye: [[ex + 10.5, ey + 8, ez + 12.5], [ex, ey + 1.2, ez]],
    say: 'Firing order 1-3-4-2: every half turn another cylinder fires. This text follows cylinder 1, beside the timing belt. A diesel has no spark: the squeezed air alone is hot enough.',
    about: 'This is a Renault Master Minibus of 2006 with 16 seats, as sold in Brazil: 2.5 dCi 16V diesel engine (2464 cc, turbo, common rail, 115 cv, 290 Nm), manual gearbox, front-wheel drive. The outside was made with Tripo from photos by Vauxford (Wikimedia Commons, CC BY-SA 4.0), the dashboard follows a photo of the same generation by KaanCarleone (CC BY-SA 4.0); the rest is drawn from photos and data. White is only one of the colours: you can paint it. Torque values, settings, prices and the exact shape of many parts are game values. For a real van, use the workshop manual. This is a fan project, not made by Renault.' };
  const ADJ = [
    { id: 'camt', part: 'camchain', name: 'Camshaft error', unit: '°', min: 0, max: 20, step: 1, std: 0, ok: [0, 1], tip: 'How far the camshaft is from its marks. Open the belt cover and put the marks in line again.', open: 'fcover' },
    { id: 'boost', part: 'wgate', name: 'Turbo pressure', unit: 'bar', min: .3, max: 2.1, step: .05, std: 1.25, ok: [1.2, 1.3], tip: 'Too low and the van is lazy. Too high and the engine gets too hot.' },
    { id: 'dwater', part: 'dfilter', name: 'Water in the diesel filter', unit: '%', min: 0, max: 100, step: 5, std: 0, ok: [0, 10], tip: 'Open the small screw below the filter and let the water run out.' },
    { ...A.idle, min: 500, max: 2000, std: 800, ok: [750, 850] },
    { id: 'cool', part: 'hoses', name: 'Coolant', unit: '%', min: 0, max: 100, step: 5, std: 100, ok: [90, 100], tip: 'Fill it only when the engine is cold.' },
    { ...A.oil, min: 0, max: 9000, step: 100, std: 7500, ok: [7100, 7900] },
    { ...A.psiF, part: 'wheelFR', name: 'Front tyre pressure', min: 0, max: 80, std: 55, ok: [52, 58], tip: 'Both front tyres, cold.' }, { ...A.psiR, part: 'wheelRR', name: 'Rear tyre pressure', min: 0, max: 80, std: 62, ok: [59, 65], tip: 'Both rear tyres, cold. A full van needs more air than a car.' },
    { id: 'toe', part: 'rack', name: 'Wheel alignment error', unit: 'mm', min: 0, max: 12, step: 1, std: 0, ok: [0, 1], tip: 'How far the front wheels point away from straight ahead.' }];
  return { GROUPS, PARTS: P, SPEC, ADJ };
}
