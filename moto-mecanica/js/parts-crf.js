// Catalogue of every part. Order inside a group = order in the list.
// need = parts that must be off before this one can move (either way).
export const TOOLS = {
  hand: ['By hand', 'M7 11V6a1.5 1.5 0 0 1 3 0v4V4.5a1.5 1.5 0 0 1 3 0V10V5.5a1.5 1.5 0 0 1 3 0V11V8a1.5 1.5 0 0 1 3 0v6c0 4-2.5 7-6.5 7S8 19 6 16l-2-3.5c-.6-1.2 1-2.2 2-1.200z'],
  small: ['T-handle', 'M5 4h14M12 4v13M10.5 17h3v4h-3z'],
  big: ['Big socket', 'M4 9l11 0M15 5.5h5v7h-5zM4 7.5v3M17.5 12.5v7'],
  allen: ['Allen keys', 'M7 3v13a3 3 0 0 0 3 3h9'],
  screw: ['Screwdriver', 'M12 13v8M9.5 3h5v7l-1 3h-3l-1-3z'],
  pliers: ['Pliers', 'M9 3c-1 3 0 6 3 8 3-2 4-5 3-8M12 11l-5 10M12 11l5 10'],
  plug: ['Plug socket', 'M9 3h6v8H9zM10 11h4v10h-4zM4 6h5'],
  levers: ['Tyre levers', 'M5 20L16 5c1-1.5 3-1 3 1M9 21L20 9'],
  puller: ['Puller', 'M6 4h12M6 4v12l3 2M18 4v12l-3 2M12 2v16'],
};
export const GROUPS = { body: 'Bodywork', bars: 'Handlebar and controls', front: 'Front end', rear: 'Rear end', brakes: 'Brakes', top: 'Engine: top end', bottom: 'Engine: clutch and gearbox', left: 'Engine: generator side', air: 'Intake, fuel and exhaust', elec: 'Electrics', frame: 'Frame' };
const P = [];
let G; const g = k => { G = k; }, p = (id, en, pt, tool, nm, need, price, does, x = {}) => P.push({ id, en, pt, group: G, tool, nm, need: need ? need.split(' ') : [], price, does, ...x });
const PAINT = ['#d80f22', '#f2f2ef', '#17181a', '#1f5fd0', '#f07a13', '#f0c419', '#1f8a4c', '#7a7f86'];
const METAL = ['#d3d6d9', '#1c1d20', '#c79a35', '#b01822', '#2b63c9'];
const o = (id, name, note, fx = {}, look) => ({ id, name, note, fx, look });

g('body');
p('seat', 'Seat', 'Banco', 'small', 12, '', 95, 'Hides the battery, ECU and airbox bolts. First thing off in most jobs.', { opts: [o('std', 'Standard', '888 mm high'), o('low', 'Low seat', 'Easier to reach the ground', { comfort: 1 }, { squash: .8 }), o('grip', 'Gripper seat', 'Ribbed cover, holds you in place', { grip: 1 })], paint: ['#d80f22', '#1c1d1f', '#24407a', '#d9d9d5'] });
p('sideR', 'Right side cover', 'Tampa lateral direita', 'small', 5, '', 38, 'The air filter is behind it. Nothing else has to come off to reach the filter.', { paint: PAINT });
p('sideL', 'Left side cover', 'Tampa lateral esquerda', 'hand', 0, '', 38, 'Covers the left side of the airbox. It pops off by hand.', { paint: PAINT });
p('shroudR', 'Right tank shroud', 'Aba do tanque direita', 'small', 7, 'seat', 62, 'Guides air to the engine and lets you grip the bike with your knees.', { paint: PAINT });
p('shroudL', 'Left tank shroud', 'Aba do tanque esquerda', 'small', 7, 'seat', 62, 'Same job as the right one. Usually the first thing to scratch in a fall.', { paint: PAINT });
p('fcap', 'Fuel cap', 'Tampa do tanque', 'hand', 0, '', 18, 'Seals the tank. The small hose on top lets air in as fuel goes out.');
p('tank', 'Fuel tank', 'Tanque', 'small', 12, 'shroudR shroudL fcap', 210, 'Holds 6 litres. The fuel pump sits inside it.', { opts: [o('std', 'Standard', '6.0 L'), o('big', 'Long range', '9.5 L, heavier when full', { kg: 3.5, range: 60 }, { scale: 1.07 })] });
p('ffender', 'Front fender', 'Para-lama dianteiro', 'small', 10, '', 45, 'Set high so mud cannot jam it against the tyre.', { paint: PAINT });
p('rfender', 'Rear fender', 'Para-lama traseiro', 'small', 10, 'seat', 55, 'Keeps the rear tyre from throwing mud on your back.', { paint: PAINT });
p('plate', 'Front cowl', 'Carenagem frontal', 'small', 5, 'lamp', 28, 'Red cover in front of the handlebar. The headlight is bolted to it. It protects the cables and the clamps.', { paint: PAINT });
p('skid', 'Skid plate', 'Protetor de motor', 'small', 12, '', 70, 'Takes the hits from rocks and logs instead of the crankcase.', { opts: [o('std', 'Standard', 'Plastic'), o('alu', 'Aluminium', 'Stronger, 0.6 kg more', { kg: .6, tough: 1 }, { mat: 'alu' })] });

g('bars');
p('gripL', 'Left grip', 'Manopla esquerda', 'hand', 0, '', 9, 'Rubber grip, glued and wired to the bar.', { paint: ['#161617', '#b01822', '#2b63c9', '#6b6f75'] });
p('gripR', 'Right grip', 'Manopla direita', 'hand', 0, '', 9, 'Sits on the throttle tube, so it turns with your wrist.', { paint: ['#161617', '#b01822', '#2b63c9', '#6b6f75'] });
p('clever', 'Clutch lever', 'Manete de embreagem', 'small', 6, '', 24, 'Pulls the clutch cable. It bends or snaps in a fall.', { paint: METAL });
p('blever', 'Brake lever', 'Manete de freio', 'small', 6, '', 24, 'Pushes the piston of the front master cylinder.', { paint: METAL });
p('switches', 'Start and stop switches', 'Interruptores', 'screw', 2, 'gripL', 35, 'Starter button and engine stop button.');
p('throttle', 'Throttle tube and housing', 'Acelerador', 'screw', 4, 'gripR', 30, 'Turns your wrist movement into cable pull.');
p('tcable', 'Throttle cable', 'Cabo do acelerador', 'small', 5, 'throttle tank', 22, 'Opens the throttle body. A dry cable makes the throttle stick.');
p('ccable', 'Clutch cable', 'Cabo de embreagem', 'small', 8, 'clever', 20, 'Runs from the lever to the clutch arm. Free play changes as it stretches.');
p('barpad', 'Handlebar pad', 'Protetor do guidão', 'hand', 0, '', 14, 'Foam over the clamps that protects your chest and face.', { paint: PAINT });
p('bars', 'Handlebar', 'Guidão', 'small', 27, 'gripL throttle switches clever fmaster barpad', 75, 'Steel tube, 22 mm. If it is bent, the bike pulls to one side.', { opts: [o('std', 'Standard', 'Steel'), o('high', 'High bend', 'Better when standing up', { comfort: 1 }), o('alu', 'Aluminium', 'Lighter, bends less', { kg: -.4, tough: 1 })], paint: ['#1c1d20', '#d3d6d9', '#c79a35', '#b01822', '#2b63c9'] });

g('front');
p('faxle', 'Front axle', 'Eixo dianteiro', 'big', 74, '', 28, 'Pull it out and the front wheel drops free.');
p('fwheel', 'Front wheel', 'Roda dianteira', 'hand', 0, 'faxle', 240, '21-inch rim with 36 spokes. The big diameter rolls over rocks.', { paint: METAL });
p('fbearing', 'Front wheel bearings', 'Rolamentos dianteiros', 'puller', 0, 'fwheel fdisc', 26, 'Let the wheel turn on the axle. Water and mud kill them.');
p('ftyre', 'Front tyre', 'Pneu dianteiro', 'levers', 0, 'fwheel', 85, '80/100-21 knobbly tyre.', { opts: [o('std', 'Standard', 'All-round trail'), o('mud', 'Mud and sand', 'Tall, open knobs', { grip: 2, top: -2 }), o('hard', 'Hard ground', 'Low, close knobs', { grip: 1, top: 1 })] });
p('ftube', 'Front inner tube', 'Câmara dianteira', 'hand', 0, 'ftyre', 14, 'Holds the air. Pinched by rocks when pressure is too low.');
p('forkR', 'Right fork leg', 'Bengala direita', 'allen', 24, 'fwheel ffender', 260, 'Spring and oil damper, 41 mm tube, 240 mm of travel.', { opts: [o('std', 'Standard', 'Soft, for trails'), o('firm', 'Firm spring', 'Better for jumps', { susp: 2 }, { mat2: 'gold' })] });
p('forkL', 'Left fork leg', 'Bengala esquerda', 'allen', 24, 'fwheel ffender fcaliper fhose', 260, 'Same as the right one, plus the mount for the brake caliper.', { opts: [o('std', 'Standard', 'Soft, for trails'), o('firm', 'Firm spring', 'Better for jumps', { susp: 2 }, { mat2: 'gold' })] });
p('fsealR', 'Right fork seal', 'Retentor direito', 'puller', 0, 'forkR', 12, 'Keeps the oil inside. A leak drips onto the brake.');
p('fsealL', 'Left fork seal', 'Retentor esquerdo', 'puller', 0, 'forkL', 12, 'Keeps the oil inside. A leak drips onto the brake disc.');
p('topclamp', 'Top fork clamp', 'Mesa superior', 'big', 98, 'bars plate', 110, 'Aluminium clamp that holds the fork legs and the handlebar.', { paint: METAL });
p('stem', 'Lower clamp and steering stem', 'Mesa inferior', 'big', 25, 'topclamp forkL forkR', 140, 'The whole front end turns on this shaft.', { paint: METAL });
p('hbearing', 'Steering bearings', 'Rolamentos de direção', 'puller', 0, 'stem', 34, 'If they are worn, you feel a notch when turning the bar.');

g('rear');
p('raxle', 'Rear axle', 'Eixo traseiro', 'big', 93, '', 32, 'Loosen it to set the chain slack or take the wheel off.');
p('chain', 'Drive chain', 'Corrente', 'pliers', 0, '', 68, 'Size 520 with O-ring seals. Clean and oil it often.', { paint: ['#b4b8bd', '#c79a35', '#1c1d20'] });
p('rwheel', 'Rear wheel', 'Roda traseira', 'hand', 0, 'raxle chain', 260, '18-inch rim with 36 thick spokes.', { paint: METAL });
p('rbearing', 'Rear wheel bearings', 'Rolamentos traseiros', 'puller', 0, 'rwheel rdisc', 28, 'Worn ones let the wheel move from side to side.');
p('rtyre', 'Rear tyre', 'Pneu traseiro', 'levers', 0, 'rwheel', 98, '100/100-18 knobbly tyre. Wears about twice as fast as the front.', { opts: [o('std', 'Standard', 'All-round trail'), o('mud', 'Mud and sand', 'Tall, open knobs', { grip: 3, top: -3 }), o('hard', 'Hard ground', 'Low, close knobs', { grip: 1, top: 1 })] });
p('rtube', 'Rear inner tube', 'Câmara traseira', 'hand', 0, 'rtyre', 15, 'Holds the air in the rear tyre.');
p('rsprocket', 'Rear sprocket', 'Coroa', 'big', 37, 'rwheel', 44, '50 teeth as standard. More teeth: stronger pull, lower top speed.', { opts: [o('std', '50 teeth', 'Standard'), o('t48', '48 teeth', 'Faster on open roads', { rear: 48 }), o('t52', '52 teeth', 'Climbs better', { rear: 52 })], paint: METAL });
p('cguide', 'Chain guide', 'Guia da corrente', 'small', 12, '', 22, 'Keeps the chain in line with the rear sprocket.');
p('link', 'Pro-Link linkage', 'Link da suspensão', 'big', 44, 'rwheel', 120, 'Makes the shock get firmer as the wheel moves up.');
p('shock', 'Rear shock', 'Amortecedor', 'big', 44, 'link airbox rfender', 330, 'Coil spring around an oil damper. You can set the spring preload.', { opts: [o('std', 'Standard', '231 mm of wheel travel'), o('race', 'Race shock', 'Gas reservoir, firmer', { susp: 3, kg: -.3 }, { mat2: 'gold' })], paint: ['#d3121f', '#f2f2ef', '#f0c419', '#2b63c9'] });
p('swing', 'Swingarm', 'Balança', 'big', 88, 'rwheel link shock rcaliper cguide', 310, 'Holds the rear wheel and pivots behind the engine.', { paint: ['#b9bcc0', '#1c1d20', '#b01822'] });

g('brakes');
p('fmaster', 'Front master cylinder', 'Cilindro mestre dianteiro', 'small', 12, 'blever', 92, 'Turns lever force into fluid pressure.');
p('fhose', 'Front brake hose', 'Mangueira dianteira', 'small', 34, '', 36, 'Carries brake fluid. Remove it and you must bleed out the air.', { paint: ['#17181a', '#b4b8bd', '#d3121f'] });
p('fcaliper', 'Front brake caliper', 'Pinça dianteira', 'small', 30, '', 130, 'Two pistons squeeze the pads on the disc.', { paint: ['#c79a35', '#1c1d20', '#b01822', '#d3d6d9'] });
p('fpads', 'Front brake pads', 'Pastilhas dianteiras', 'allen', 17, 'fcaliper', 26, 'Change them before the material gets below about 1 mm.', { opts: [o('std', 'Standard', 'Organic, quiet'), o('sint', 'Sintered', 'Strong when wet', { brake: 1 })] });
p('fdisc', 'Front brake disc', 'Disco dianteiro', 'allen', 20, 'fwheel', 74, '240 mm steel disc.', { opts: [o('std', 'Standard', '240 mm'), o('big', 'Oversize', '270 mm', { brake: 2 }, { scale: 1.1 })] });
p('rmaster', 'Rear master cylinder', 'Cilindro mestre traseiro', 'small', 12, 'rhose', 84, 'Worked by the foot pedal.');
p('rhose', 'Rear brake hose', 'Mangueira traseira', 'small', 34, '', 32, 'Runs along the swingarm to the rear caliper.', { paint: ['#17181a', '#b4b8bd', '#d3121f'] });
p('rcaliper', 'Rear brake caliper', 'Pinça traseira', 'small', 30, 'rwheel rhose', 118, 'Single piston. Slides on two pins.', { paint: ['#c79a35', '#1c1d20', '#b01822', '#d3d6d9'] });
p('rpads', 'Rear brake pads', 'Pastilhas traseiras', 'allen', 17, 'rcaliper', 24, 'They wear quickly in mud.', { opts: [o('std', 'Standard', 'Organic, quiet'), o('sint', 'Sintered', 'Strong when wet', { brake: 1 })] });
p('rdisc', 'Rear brake disc', 'Disco traseiro', 'allen', 20, 'rwheel', 68, '220 mm steel disc.');
p('pedal', 'Brake pedal', 'Pedal de freio', 'small', 26, '', 40, 'Your right foot pushes the rear master cylinder with it.');

g('top');
p('plug', 'Spark plug', 'Vela', 'plug', 16, 'coil', 9, 'Lights the fuel. Its colour tells you how the engine burns: light brown is healthy.', { opts: [o('std', 'Standard', 'Nickel'), o('iri', 'Iridium', 'Lasts longer, starts easier', { hp: .1 })] });
p('hcover', 'Cylinder head cover', 'Tampa do cabeçote', 'small', 10, 'tank plug', 58, 'Lift it to reach the camshaft and set the valves.', { paint: ['#2b2d30', '#a9abad', '#b01822'] });
p('rockers', 'Rocker arms', 'Balancins', 'small', 14, 'hcover', 88, 'Pass the push of the cam to the valves. The screws set the clearance.');
p('tensioner', 'Cam chain tensioner', 'Tensor da corrente de comando', 'small', 12, '', 42, 'Keeps the cam chain tight. A weak one rattles on a cold start.');
p('cam', 'Camshaft', 'Comando de válvulas', 'small', 20, 'rockers tensioner', 145, 'Turns once for every two turns of the crankshaft.', { opts: [o('std', 'Standard', 'Smooth from low revs'), o('hot', 'Race cam', 'More power high up, less low down', { hp: 1.6, rev: 500 })] });
p('head', 'Cylinder head', 'Cabeçote', 'big', 32, 'cam header tbody', 480, 'Four valves breathe through it: two in, two out.', { opts: [o('std', 'Standard', ''), o('port', 'Ported', 'Smoother channels', { hp: 1.2 })] });
p('valves', 'Valves and springs', 'Válvulas e molas', 'puller', 0, 'head', 120, 'Open and close up to 62 times a second at full revs.');
p('gasket', 'Head gasket', 'Junta do cabeçote', 'hand', 0, 'head', 18, 'Seals the burning gas. Always fit a new one.');
p('cylinder', 'Cylinder', 'Cilindro', 'small', 12, 'gasket', 230, '77 mm bore. The fins shed the heat, because this engine is cooled by air.');
p('piston', 'Piston', 'Pistão', 'pliers', 0, 'cylinder', 96, 'Moves 63 mm up and down. Total: 294 cc.', { opts: [o('std', 'Standard', '9.3:1 compression'), o('hc', 'High compression', '11:1, needs good fuel', { hp: 1.8 })] });
p('rings', 'Piston rings', 'Anéis do pistão', 'hand', 0, 'piston', 34, 'Seal the gas above and the oil below. Worn rings make blue smoke.');

g('bottom');
p('drain', 'Oil drain bolt', 'Bujão do óleo', 'big', 24, 'skid', 6, 'Take it out and the old oil runs into the pan.');
p('ofcover', 'Oil filter cover', 'Tampa do filtro de óleo', 'small', 12, 'drain', 16, 'Three small bolts and an O-ring.', { paint: ['#a9abad', '#b01822', '#c79a35', '#1c1d20'] });
p('ofilter', 'Oil filter', 'Filtro de óleo', 'hand', 0, 'ofcover', 9, 'Catches metal dust. New one with the oil.');
p('rcover', 'Clutch cover', 'Tampa da embreagem', 'small', 12, 'ofilter pedal ccable', 105, 'Right side of the engine. Clutch, oil pump and primary gear are behind it.', { paint: ['#2b2d30', '#a9abad', '#b01822'] });
p('plates', 'Clutch plates', 'Discos de embreagem', 'small', 12, 'rcover', 66, 'Friction and steel plates in a stack. Worn plates slip under power.', { opts: [o('std', 'Standard', ''), o('race', 'Heavy duty', 'Stiffer springs', { tough: 1 })] });
p('basket', 'Clutch basket', 'Campana', 'big', 108, 'plates', 150, 'Driven by the crankshaft gear. Holds the plates.');
p('oilpump', 'Oil pump', 'Bomba de óleo', 'screw', 8, 'basket', 72, 'Sends oil to the crankshaft and camshaft.');
p('pgear', 'Primary gear', 'Engrenagem primária', 'big', 108, 'basket', 48, 'Takes power from the crankshaft to the clutch.');
p('caseR', 'Right crankcase', 'Carcaça direita', 'small', 12, 'mounts oilpump pgear piston camchain startgear fsprocket starter', 290, 'Split the two halves to reach the gearbox.');
p('drum', 'Shift drum', 'Tambor seletor', 'hand', 0, 'caseR', 78, 'Its grooves move the shift forks when you press the gear pedal.');
p('forks', 'Shift forks', 'Garfos seletores', 'hand', 0, 'drum', 58, 'Slide the gears along the shafts. A bent fork makes the bike jump out of gear.');
p('main', 'Gearbox input shaft', 'Eixo primário', 'hand', 0, 'forks', 135, 'Turns with the clutch. Six gears.');
p('counter', 'Gearbox output shaft', 'Eixo secundário', 'hand', 0, 'forks', 145, 'Carries the front sprocket on its left end.');
p('balancer', 'Balancer shaft', 'Eixo balanceador', 'hand', 0, 'caseR', 82, 'A weight that turns against the crankshaft and cancels shaking.');
p('crank', 'Crankshaft and rod', 'Virabrequim e biela', 'puller', 0, 'main counter balancer', 340, 'Turns the up and down of the piston into rotation.');
p('caseL', 'Left crankcase', 'Carcaça esquerda', 'hand', 0, 'crank', 290, 'The base that everything in the engine bolts to.');
p('mounts', 'Engine mount bolts', 'Parafusos do motor', 'big', 54, 'header skid', 24, 'Long bolts that fix the engine in the frame.');

g('left');
p('shifter', 'Gear pedal', 'Pedal de câmbio', 'small', 12, '', 26, 'One down, five up.');
p('scover', 'Front sprocket cover', 'Tampa do pinhão', 'small', 10, 'shifter', 22, 'Keeps your boot away from the chain.');
p('fsprocket', 'Front sprocket', 'Pinhão', 'small', 12, 'scover chain', 21, '14 teeth as standard. One tooth here is worth more than three at the back.', { opts: [o('std', '14 teeth', 'Standard'), o('t13', '13 teeth', 'Strong pull, lower top speed', { front: 13 }), o('t15', '15 teeth', 'Calmer and faster', { front: 15 })] });
p('lcover', 'Generator cover', 'Tampa do estator', 'small', 12, 'shifter', 98, 'Left side of the engine. The stator is screwed inside it.', { paint: ['#2b2d30', '#a9abad', '#b01822'] });
p('stator', 'Stator', 'Estator', 'allen', 10, 'lcover', 110, 'Copper coils that make electricity as the magnets spin around them.');
p('flywheel', 'Flywheel', 'Volante do motor', 'puller', 0, 'lcover', 160, 'Magnets inside, weight outside. Keeps the engine turning between power strokes.', { opts: [o('std', 'Standard', ''), o('light', 'Lightened', 'Revs up faster, stalls easier', { snap: 1, kg: -.4 })] });
p('startgear', 'Starter gear', 'Engrenagem de partida', 'hand', 0, 'flywheel', 64, 'A one-way clutch: the starter turns the engine, never the other way round.');
p('camchain', 'Cam chain', 'Corrente de comando', 'hand', 0, 'startgear cam', 32, 'Links the crankshaft to the camshaft, two turns to one.');

g('air');
p('afilter', 'Air filter', 'Filtro de ar', 'hand', 0, 'sideR', 17, 'Oiled foam. A dirty one steals power; a missing one ruins the engine.', { clean: 1, opts: [o('std', 'Standard', 'Foam'), o('flow', 'High flow', 'Breathes more freely', { hp: .5 }, { mat: 'blue' })] });
p('airbox', 'Airbox', 'Caixa de ar', 'small', 8, 'seat sideL sideR afilter battery ecu', 80, 'Clean, calm air waits here for the engine.');
p('tbody', 'Throttle body and injector', 'Corpo de injeção', 'screw', 5, 'tank airbox', 220, 'The flap measures the air, the injector sprays the fuel.');
p('fpump', 'Fuel pump', 'Bomba de combustível', 'small', 11, 'tank', 135, 'Pushes fuel to the injector under pressure.');
p('muffler', 'Muffler', 'Escapamento', 'small', 22, 'sideR', 190, 'Keeps the noise down.', { opts: [o('std', 'Standard', 'Quiet'), o('race', 'Race pipe', 'Louder, 1.4 kg lighter', { hp: 1.3, kg: -1.4, loud: 1 }, { mat: 'alu' })] });
p('header', 'Exhaust pipe', 'Curva do escape', 'small', 18, 'muffler', 95, 'Leaves the front of the cylinder head and bends round to the right.', { opts: [o('std', 'Standard', 'Steel'), o('ti', 'Titanium', 'Lighter, wider', { hp: .5, kg: -.6 }, { mat: 'blue' })] });

g('elec');
p('battery', 'Battery', 'Bateria', 'screw', 2, 'seat', 65, '12 volts. This bike has electric start, so a flat battery stops everything.', { opts: [o('std', 'Standard', ''), o('li', 'Lithium', '1.2 kg lighter', { kg: -1.2 })] });
p('ecu', 'Engine computer (ECU)', 'Módulo ECU', 'small', 5, 'seat', 290, 'Decides how much fuel to spray and when to spark.', { opts: [o('std', 'Standard map', ''), o('map', 'Trail map', 'Sharper fuelling', { hp: .6, rev: 200 })] });
p('reg', 'Regulator', 'Regulador retificador', 'small', 10, '', 74, 'Turns the current of the stator into steady 14 volts for the battery.');
p('coil', 'Ignition coil and cap', 'Bobina e cachimbo', 'small', 10, 'tank', 52, 'Raises 12 volts to thousands, enough to jump the plug gap.');
p('lamp', 'Headlight', 'Farol', 'small', 4, '', 110, 'Lights the trail at night. The original one has a 35 watt bulb and sits inside the front cowl.', { opts: [o('std', 'Standard', '35 W bulb'), o('led', 'LED kit', '30 W, whiter light')] });
p('starter', 'Starter motor', 'Motor de partida', 'small', 12, '', 125, 'Turns the engine over when you press the button.');
p('harness', 'Wiring harness', 'Chicote elétrico', 'hand', 0, 'tank coil ecu battery reg lamp', 180, 'All the wires of the bike in one bundle.');

g('frame');
p('pegR', 'Right footpeg', 'Pedaleira direita', 'pliers', 0, '', 30, 'Steel teeth that bite into your boot.', { opts: [o('std', 'Standard', ''), o('wide', 'Wide', 'More support when standing', { comfort: 1 })] });
p('pegL', 'Left footpeg', 'Pedaleira esquerda', 'pliers', 0, '', 30, 'It folds up when it hits a rock.', { opts: [o('std', 'Standard', ''), o('wide', 'Wide', 'More support when standing', { comfort: 1 })] });
p('sstand', 'Side stand', 'Cavalete lateral', 'big', 40, '', 42, 'Always check that it is up before you ride.');
p('frame', 'Frame', 'Quadro', null, 0, '', 0, 'Steel twin tubes. Everything else hangs from it, so it stays on the stand.', { fixed: 1, paint: ['#b3b6ba', '#1b1c1f', '#b01822', '#2b63c9'] });
export const PARTS = P;
export const SPEC = { hp: 24.6, kg: 123, R: .328, drag: .42, front: 14, rear: 50, inertia: .022, cap: 60, twin: 0, max: { hp: 38, top: 150, kg: 160 }, run: [], curve: [[0, 6], [1500, 14], [3000, 20], [4500, 24], [6000, 25.4], [7500, 23], [8300, 18.5], [9000, 9], [9600, 0]],
  plastics: ['shroudR', 'sideR', 'sideL', 'shroudL', 'ffender', 'rfender', 'plate'], stand: 'cradle',
  about: 'The bike is modelled on the Honda CRF 300F: 294 cc, 77 × 63 mm, 14/50 teeth, 123 kg. Torque values, gear ratios and most settings are game values. For a real bike, use the service manual. This is a fan project, not made by Honda.' };

// Settings that change without swapping a part. ok = accepted range.
export const ADJ = [
  { id: 'slack', part: 'chain', name: 'Chain slack', unit: 'mm', min: 10, max: 80, step: 1, std: 40, ok: [35, 45], tip: 'Set with the rear axle adjusters. Too tight wears the bearings, too loose can throw the chain.' },
  { id: 'psiF', part: 'ftyre', name: 'Front tyre pressure', unit: 'psi', min: 0, max: 36, step: 1, std: 15, ok: [12, 18], tip: 'Lower grips more; too low pinches the tube.' },
  { id: 'psiR', part: 'rtyre', name: 'Rear tyre pressure', unit: 'psi', min: 0, max: 36, step: 1, std: 15, ok: [12, 18], tip: 'Lower grips more; too low pinches the tube.' },
  { id: 'vin', part: 'rockers', name: 'Intake valve clearance', unit: 'mm', min: .02, max: .4, step: .01, std: .1, ok: [.08, .12], tip: 'Set with the engine cold and the head cover off.', open: 'hcover' },
  { id: 'vex', part: 'rockers', name: 'Exhaust valve clearance', unit: 'mm', min: .02, max: .4, step: .01, std: .15, ok: [.13, .17], tip: 'Bigger than the intake side because this side runs hotter.', open: 'hcover' },
  { id: 'gap', part: 'plug', name: 'Spark plug gap', unit: 'mm', min: .3, max: 1.5, step: .05, std: .85, ok: [.8, .9], tip: 'Measured with a feeler gauge, plug in your hand.', off: 'plug' },
  { id: 'play', part: 'ccable', name: 'Clutch lever free play', unit: 'mm', min: 0, max: 40, step: 1, std: 15, ok: [10, 20], tip: 'No free play makes the clutch slip. Too much makes it drag.' },
  { id: 'idle', part: 'tbody', name: 'Idle speed', unit: 'rpm', min: 700, max: 2600, step: 50, std: 1400, ok: [1300, 1500], tip: 'Too low and the engine stalls.' },
  { id: 'oil', part: 'drain', name: 'Engine oil', unit: 'ml', min: 0, max: 2200, step: 50, std: 1500, ok: [1400, 1600], tip: 'Pour in fresh oil with the drain bolt fitted.' },
  { id: 'preload', part: 'shock', name: 'Shock spring preload', unit: 'turns', min: 0, max: 12, step: 1, std: 4, ok: [0, 12], tip: 'More turns for a heavier rider.' },
  { id: 'airF', part: 'fcaliper', name: 'Air in front brake', unit: '%', min: 0, max: 100, step: 5, std: 0, ok: [0, 5], tip: 'Bleed the brake until no bubbles come out.', bleed: 1 },
  { id: 'airR', part: 'rcaliper', name: 'Air in rear brake', unit: '%', min: 0, max: 100, step: 5, std: 0, ok: [0, 5], tip: 'Bleed the brake until no bubbles come out.', bleed: 1 },
];
