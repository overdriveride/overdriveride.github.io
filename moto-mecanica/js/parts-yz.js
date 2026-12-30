// Catalogue of the Yamaha YZ 125 of 1998 (motocross, two-stroke). Shared parts come from the CRF 300F list; what differs is written here.
import { PARTS as BASE, ADJ as BADJ, GROUPS as BG } from './parts-crf.js';
export const GROUPS = { body: BG.body, bars: BG.bars, front: BG.front, rear: BG.rear, brakes: BG.brakes, top: BG.top, bottom: BG.bottom, left: BG.left, cool: 'Cooling', air: BG.air, elec: BG.elec, frame: BG.frame };
const P = [], OLD = Object.fromEntries(BASE.map(q => [q.id, q])); let G; const g = k => { G = k; };
const o = (id, name, note, fx = {}, look) => ({ id, name, note, fx, look });
// c = same part as on the 300F, with changes. n = part that only this bike has. need: '' = nothing in the way, null = same as there.
const c = (id, need, x = {}) => { if (!OLD[id]) throw Error(id); P.push({ ...OLD[id], group: G, need: need === null ? OLD[id].need : need ? need.split(' ') : [], ...x }); };
const n = (id, en, pt, tool, nm, need, price, does, ptd, x = {}) => P.push({ id, en, pt, group: G, tool, nm, need: need ? need.split(' ') : [], price, does, ptd, ...x });
const PAINT = ['#1a33c6', '#f2f2ef', '#17181a', '#d80f22', '#f07a13', '#f0c419', '#1f8a4c', '#7a7f86'], WHITE = ['#f2f2ef', '#1a33c6', '#17181a', '#d80f22', '#f0c419', '#7a7f86'], RIM = ['#cfd2d5', '#1a1b1d', '#c79a35', '#2b63c9'];

g('body');
c('seat', '', { price: 90, does: 'Long and flat, 975 mm high. The air filter is below it.', ptd: 'Comprido e reto, com 975 mm de altura. O filtro de ar fica embaixo dele.', opts: [o('std', 'Standard', '975 mm high'), o('low', 'Low seat', 'Easier to reach the ground', { comfort: 1 }, { squash: .8 }), o('grip', 'Gripper seat', 'Ribbed cover, holds you in place', { grip: 1 })] });
c('sideR', '', { nm: 7, tool: 'small', price: 36, does: 'White number plate on the side. It hides the silencer.', ptd: 'Placa branca de número na lateral. Ela esconde a ponteira do escape.', paint: WHITE });
c('sideL', '', { nm: 7, tool: 'small', price: 36, does: 'White number plate on the side. It covers the air box.', ptd: 'Placa branca de número na lateral. Ela cobre a caixa de ar.', paint: WHITE });
c('shroudR', '', { price: 48, does: 'Guides air into the right radiator and lets you grip the bike with your knees.', ptd: 'Leva ar para o radiador direito e deixa você segurar a moto com os joelhos.', paint: PAINT }); c('shroudL', '', { price: 48, paint: PAINT });
c('fcap', '');
c('tank', 'seat shroudR shroudL fcap fpump', { price: 170, does: 'Holds 8 litres of petrol with oil already mixed in: 30 parts of petrol to 1 part of oil.', ptd: 'Leva 8 litros de gasolina já misturada com óleo: 30 partes de gasolina para 1 de óleo.', opts: undefined, paint: PAINT });
c('ffender', '', { price: 30, paint: PAINT }); c('rfender', 'seat', { price: 30, paint: PAINT });
n('plate', 'Number plate', 'Placa de número', 'small', 5, '', 26, 'A race bike has no headlight. This plate carries your race number.', 'Moto de corrida não tem farol. Esta placa leva o seu número.', { paint: PAINT });

g('bars');
c('gripL', ''); c('gripR', ''); c('clever', ''); c('blever', '');
n('switches', 'Engine stop button', 'Botão de desligar', 'screw', 2, 'gripL', 18, 'Press it and the spark stops. There is no start button on this bike.', 'Aperte e a faísca para. Esta moto não tem botão de partida.');
c('throttle', 'gripR'); c('tcable', 'throttle tank', { does: 'Lifts the slide of the carburettor. A dry cable returns slowly.', ptd: 'Levanta a guilhotina do carburador. Cabo seco volta devagar.' }); c('ccable', 'clever'); c('barpad', '');
c('bars', 'gripL throttle switches clever fmaster barpad', { price: 70, does: 'Aluminium tube with a cross bar. If it is bent, the bike pulls to one side.', ptd: 'Tubo de alumínio com barra no meio. Se entortar, a moto puxa para um lado.', opts: [o('std', 'Standard', 'Aluminium'), o('high', 'High bend', 'Better when standing up', { comfort: 1 })] });

g('front');
c('faxle', ''); c('fwheel', 'faxle', { price: 260, paint: RIM }); c('fbearing', null); c('ftyre', null); c('ftube', null);
const forks = [o('std', 'Standard', 'Steel spring and oil'), o('firm', 'Race damping', 'Better for big jumps', { susp: 2 }, { mat2: 'gold' })];
c('forkR', 'fwheel ffender', { price: 320, does: 'Upside-down fork: the thick tube is on top. Inside, a steel spring and oil.', ptd: 'Garfo invertido: o tubo grosso fica em cima. Dentro, uma mola de aço e óleo.', opts: forks });
c('forkL', 'fwheel ffender fcaliper fhose', { price: 320, does: 'Upside-down fork. This leg also carries the brake caliper.', ptd: 'Garfo invertido. Este lado também segura a pinça de freio.', opts: forks });
c('fsealR', null, { price: 12 }); c('fsealL', null, { price: 12 }); c('topclamp', 'bars plate'); c('stem', 'topclamp forkL forkR'); c('hbearing', null);

g('rear');
c('raxle', ''); c('chain', '', { does: 'Size 520, light, for racing. Clean and oil it after every race.', ptd: 'Medida 520, leve, de corrida. Limpe e lubrifique depois de cada corrida.' });
c('rwheel', null, { price: 280, does: '19-inch rim with 36 spokes.', ptd: 'Aro 19 com 36 raios.', paint: RIM }); c('rbearing', null);
c('rtyre', null, { does: '100/90-19 motocross tyre. Narrow, because the engine is small.', ptd: 'Pneu de motocross 100/90-19. Estreito, porque o motor é pequeno.' }); c('rtube', null);
c('rsprocket', null, { does: '48 teeth in this game. More teeth: stronger pull, lower top speed.', ptd: 'Com 48 dentes neste jogo. Mais dentes: mais força, menos velocidade.', opts: [o('std', '48 teeth', 'Standard'), o('t46', '46 teeth', 'Faster on open tracks', { rear: 46 }), o('t50', '50 teeth', 'Stronger out of tight corners', { rear: 50 })] });
c('cguide', ''); c('link', null, { price: 130 });
c('shock', 'link airbox', { price: 380, does: 'One shock in the middle. The small bottle beside it holds gas and oil.', ptd: 'Um só amortecedor no meio. A garrafinha ao lado guarda gás e óleo.', opts: [o('std', 'Standard', 'Steel spring and oil'), o('race', 'Race shock', 'Finer damping, firmer', { susp: 3, kg: -.3 }, { mat2: 'gold' })] });
c('swing', null, { price: 360, does: 'Aluminium arm that holds the rear wheel and pivots behind the engine.', ptd: 'Braço de alumínio que segura a roda traseira e gira atrás do motor.' });

g('brakes');
for (const q of ['fmaster', 'fhose', 'fcaliper', 'fpads', 'fdisc', 'rmaster', 'rhose', 'rcaliper', 'rpads']) c(q, null);
c('rdisc', null, { does: 'Steel disc. It is on the right side of the wheel.', ptd: 'Disco de aço. Fica do lado direito da roda.' }); c('pedal', '');

g('top');
c('plug', '', { nm: 20, price: 6, does: 'In a two-stroke it sparks at every turn of the engine, twice as often as in a four-stroke. That is why it fouls sooner.', ptd: 'No dois tempos ela solta faísca a cada volta do motor, o dobro de um quatro tempos. Por isso suja mais cedo.', opts: undefined });
c('head', 'tank plug hoses', { tool: 'small', nm: 28, price: 130, does: 'Only a lid with a plug and water inside. There are no valves and no camshaft on this engine.', ptd: 'É só uma tampa com a vela e água por dentro. Este motor não tem válvulas nem comando.', opts: [o('std', 'Standard', ''), o('port', 'Race head', 'Tighter shape, needs race fuel', { hp: 1.2 })] });
c('gasket', null, { price: 12, does: 'Seals the burning gas and the cooling water. Always fit a new one.', ptd: 'Veda o gás quente e a água. Coloque sempre uma nova.' });
n('pvalve', 'Power valve (YPVS)', 'Válvula de potência (YPVS)', 'allen', 4, 'header', 88, 'A small gate over the exhaust window. Closed at low revs for pull, open at high revs for power. Carbon can make it stick.', 'Uma pequena porta na janela de escape. Fechada em baixa para ter força, aberta em alta para ter potência. O carvão pode travar ela.');
c('cylinder', 'gasket pvalve', { tool: 'small', nm: 28, price: 260, does: '54 mm bore. Windows in the wall do the work of the valves: the piston opens and closes them as it moves.', ptd: 'Diâmetro de 54 mm. Janelas na parede fazem o trabalho das válvulas: o pistão abre e fecha as janelas quando passa.', opts: [o('std', 'Standard', ''), o('port', 'Ported', 'Smoother channels', { hp: 1.6 })] });
c('piston', null, { price: 58, does: 'Moves 54.5 mm up and down. Total: 124 cc. In racing it is changed after a few races.', ptd: 'Sobe e desce 54,5 mm. No total: 124 cc. Em corrida, troca depois de poucas provas.', opts: undefined });
c('rings', null, { price: 16 });
n('sbearing', 'Small end bearing', 'Gaiola do pino', 'hand', 0, 'piston', 14, 'Tiny needles between the pin and the rod. The oil mixed in the petrol is all that lubricates them.', 'Agulhas pequenas entre o pino e a biela. Só o óleo misturado na gasolina lubrifica elas.');

g('bottom');
c('drain', '', { en: 'Gearbox oil drain bolt', pt: 'Bujão do óleo do câmbio', nm: 20, does: 'This oil is only for the gears and the clutch. The piston and the crankshaft use the oil mixed in the petrol.', ptd: 'Este óleo é só do câmbio e da embreagem. O pistão e o virabrequim usam o óleo misturado na gasolina.' });
n('kick', 'Kick start lever', 'Pedal de partida', 'small', 10, '', 60, 'There is no electric start. You push this lever down with your foot.', 'Não tem partida elétrica. Você empurra este pedal para baixo com o pé.');
c('rcover', 'drain pedal ccable kick wpump', { price: 120 }); c('plates', null, { price: 74 }); c('basket', null, { price: 150 });
n('gov', 'Power valve governor', 'Regulador da válvula de potência', 'pliers', 0, 'rcover', 56, 'Steel balls fly outwards as it spins faster. That push opens the power valve.', 'Esferas de aço vão para fora quando ele gira mais rápido. Esse empurrão abre a válvula de potência.');
c('pgear', null, { nm: 55 });
n('kgear', 'Kick start gear', 'Engrenagem do pedal de partida', 'pliers', 0, 'rcover', 66, 'It catches only while you kick, then lets go. Worn teeth make the lever drop with no force.', 'Só engata enquanto você pisa e depois solta. Com os dentes gastos, o pedal desce sem força.');
c('caseR', 'mounts pgear kgear gov piston reed fsprocket drain cseal', { price: 250 }); c('drum', null); c('forks', null, { price: 70 });
c('main', null, { does: 'Turns with the clutch. Six gears, close together.', ptd: 'Gira junto com a embreagem. Seis marchas, bem próximas.' }); c('counter', null);
c('crank', 'main counter', { price: 240, does: 'Its case is sealed: the piston uses it as a pump that pushes fresh mixture into the cylinder.', ptd: 'Fica numa câmara fechada: o pistão usa essa câmara como bomba e empurra mistura nova para o cilindro.' });
c('caseL', null, { price: 250 }); c('mounts', 'header');

g('left');
c('shifter', '', { does: 'One down, five up.', ptd: 'Uma para baixo e cinco para cima.' }); c('scover', null);
c('fsprocket', null, { does: '13 teeth in this game. One tooth here is worth more than three at the back.', ptd: 'Com 13 dentes neste jogo. Um dente aqui vale mais que três atrás.', opts: [o('std', '13 teeth', 'Standard'), o('t12', '12 teeth', 'Stronger pull, lower top speed', { front: 12 }), o('t14', '14 teeth', 'Calmer and faster', { front: 14 })] });
c('lcover', null, { price: 70 }); c('stator', null, { does: 'Coils that make the current for the spark. There is no battery.', ptd: 'Bobinas que fazem a corrente da faísca. Não tem bateria.' }); c('flywheel', null, { nm: 38, opts: undefined });
n('cseal', 'Left crank seal', 'Retentor esquerdo do virabrequim', 'puller', 0, 'flywheel', 12, 'Keeps the crankcase airtight. If it leaks, the engine sucks extra air, runs hot and can seize.', 'Deixa o cárter sem vazamento de ar. Se vazar, o motor puxa ar a mais, esquenta e pode travar.');

g('cool');
n('hoses', 'Coolant hoses', 'Mangueiras do radiador', 'screw', 3, 'shroudR shroudL', 42, 'Carry hot water to the two radiators and cool water back.', 'Levam a água quente aos dois radiadores e trazem a água fria de volta.');
n('radiator', 'Right radiator', 'Radiador direito', 'small', 10, 'hoses', 170, 'The filler cap is on this one. There is no fan: the bike needs wind to stay cool.', 'A tampa da água fica neste. Não tem ventoinha: a moto precisa de vento para não esquentar.');
n('radiatorL', 'Left radiator', 'Radiador esquerdo', 'small', 10, 'hoses', 170, 'Same job as the right one. Radiators bend easily in a fall.', 'Mesma função do direito. Radiador entorta fácil em queda.');
n('wpump', 'Water pump', "Bomba d'água", 'small', 10, 'hoses', 74, 'Pushes the coolant around the engine.', 'Empurra a água por dentro do motor.');

g('air');
c('afilter', 'seat', { price: 16, does: 'Oiled foam. Clean it after every race. It comes out from the top, under the seat.', ptd: 'Espuma com óleo. Limpe depois de cada corrida. Ela sai por cima, embaixo do banco.', opts: [o('std', 'Standard', 'Foam'), o('flow', 'High flow', 'Breathes more freely', { hp: .5 }, { mat: 'blue' })] });
c('airbox', 'sideL sideR afilter', { price: 60 });
c('tbody', 'tank airbox', { en: 'Carburettor', pt: 'Carburador', price: 190, does: 'Mikuni with a 36 mm throat. The air itself sucks the petrol out of a small bowl.', ptd: 'Mikuni com boca de 36 mm. O próprio ar puxa a gasolina de uma cuba pequena.' });
n('reed', 'Reed valve', 'Palheta de admissão', 'small', 10, 'tbody', 58, 'Thin flaps that let the mixture into the crankcase and close at once, so it cannot go back.', 'Lâminas finas que deixam a mistura entrar no cárter e fecham na hora, para ela não voltar.', { opts: [o('std', 'Standard', ''), o('race', 'Carbon reeds', 'Answer faster', { hp: .8 }, { mat: 'black' })] });
c('fpump', '', { en: 'Fuel tap', pt: 'Torneira de combustível', tool: 'small', nm: 7, price: 18, does: 'Open, closed or reserve. The petrol runs down to the carburettor by its own weight: there is no pump.', ptd: 'Aberta, fechada ou reserva. A gasolina desce até o carburador pelo próprio peso: não tem bomba.' });
const pipe = [o('std', 'Standard', 'Quiet'), o('race', 'Race pipe', 'Louder and lighter', { hp: .6, kg: -.4, loud: 1 }, { mat: 'blue' })];
c('muffler', 'sideR', { en: 'Silencer', pt: 'Ponteira', price: 95, does: 'A tube with wool inside. It only makes the bike quieter: the power comes from the big chamber before it.', ptd: 'Um tubo com lã dentro. Só deixa a moto mais quieta: a potência vem da câmara grande antes dele.', opts: pipe });
c('header', 'muffler', { en: 'Expansion chamber', pt: 'Câmara de expansão', price: 180, does: 'Its fat shape sends a pressure wave back at the right moment. The wave pushes fresh mixture back into the cylinder.', ptd: 'A barriga dela devolve uma onda de pressão na hora certa. A onda empurra a mistura nova de volta para o cilindro.', opts: [o('std', 'Standard', 'Bare steel'), o('race', 'Race chamber', 'More power high up', { hp: 1.8, rev: 200 }, { mat: 'chrome' })] });

g('elec');
c('ecu', 'tank', { en: 'CDI unit', pt: 'Módulo CDI', price: 150, does: 'Decides when the plug sparks. That is all it does: the fuel is the job of the carburettor.', ptd: 'Decide a hora da faísca. É só isso que ele faz: do combustível quem cuida é o carburador.', opts: undefined });
c('coil', 'tank'); c('harness', 'tank coil ecu', { price: 70 });

g('frame');
c('pegR', ''); c('pegL', '');
c('frame', '', { does: 'Steel tubes painted blue. The rear frame is bolted on. Everything else hangs from it, so it stays on the stand.', ptd: 'Tubos de aço pintados de azul. A parte de trás é parafusada. Tudo fica preso nele, por isso ele fica no cavalete.', paint: ['#2133b8', '#d0d2d4', '#1b1c1f', '#b01822'] });
export const PARTS = P;

// Weight 93.9 kg with fluids, bore, stroke, premix, plug gap, air screw and oil amounts are from published sheets for this year.
export const SPEC = { hp: 34, kg: 94, R: .332, drag: .4, front: 13, rear: 48, inertia: .0115, cap: 64, twin: 0, two: 1, carb: 1, kick: 1, lowZ: -.3, lim: 11900, red: 13000, max: { hp: 50, top: 180, kg: 150 }, run: ['radiator', 'radiatorL', 'hoses', 'wpump'],
  curve: [[0, 5], [1500, 8], [3000, 9.5], [5000, 11.5], [6500, 13.5], [7500, 17], [8500, 20.6], [9500, 22.2], [10500, 22.2], [11200, 21.3], [11700, 18], [12200, 9], [12800, 0]],
  plastics: ['shroudR', 'shroudL', 'tank', 'ffender', 'rfender', 'plate'], stand: { posts: [[6.15, 4.0, .6], [8.35, 4.2, .6]], pan: 7.3 },
  about: 'This bike is modelled on the Yamaha YZ 125 of 1998: two-stroke, 124 cc, 54 × 54.5 mm, 6 gears, 86 kg dry. Power, gear ratios, sprocket teeth, most torque values and some settings are game values. For a real bike, use the service manual. This is a fan project, not made by Yamaha.' };

const A = Object.fromEntries(BADJ.map(a => [a.id, a])), same = (id, x = {}) => ({ ...A[id], ...x });
export const ADJ = [
  same('slack', { std: 40, ok: [35, 45] }), same('psiF', { std: 15 }), same('psiR', { std: 15 }), same('gap', { std: .55, ok: [.5, .6] }), same('play'),
  same('idle', { min: 900, std: 1700, ok: [1600, 1800], tip: 'Set with the brass screw of the carburettor. Too low and the engine stalls.' }),
  { id: 'airs', part: 'tbody', name: 'Air screw', unit: 'turns', min: 0, max: 5, step: .25, std: 2.25, ok: [2, 2.5], tip: 'Count the turns out from fully closed. Further out: less petrol. Further in: more petrol.' },
  { id: 'mix', part: 'tank', name: 'Petrol to oil', unit: ': 1', min: 10, max: 100, step: 1, std: 30, ok: [28, 33], tip: '30 parts of petrol for 1 part of two-stroke oil. Too little oil and the piston seizes.' },
  same('oil', { name: 'Gearbox oil', min: 0, max: 1200, step: 10, std: 650, ok: [630, 700], tip: 'Clutch and gears use this oil. Pour it in with the drain bolt fitted.' }),
  { id: 'cool', part: 'radiator', name: 'Coolant', unit: '%', min: 0, max: 100, step: 5, std: 100, ok: [90, 100], tip: 'Fill it only when the engine is cold.' },
  same('preload'), same('airF'), same('airR'),
];
