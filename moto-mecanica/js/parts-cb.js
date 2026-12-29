// Honda CB 500X, 2014: catalogue of parts. Same rules as parts-crf.js.
export const GROUPS = { body: 'Bodywork', bars: 'Handlebar and controls', front: 'Front end', rear: 'Rear end', brakes: 'Brakes', top: 'Engine: top end', bottom: 'Engine: clutch and gearbox', left: 'Engine: generator side', cool: 'Cooling', air: 'Intake, fuel and exhaust', elec: 'Electrics', frame: 'Frame' };
const P = []; let G; const g = k => { G = k; }, p = (id, en, pt, tool, nm, need, price, does, ptd, x = {}) => P.push({ id, en, pt, group: G, tool, nm, need: need ? need.split(' ') : [], price, does, ptd, ...x });
const PAINT = ['#b3101c', '#eceae6', '#33363a', '#17181a', '#1f4fa8', '#d9b21c', '#2f6b4a', '#7a7f86'], METAL = ['#1b1c1f', '#d3d6d9', '#c79a35', '#b01822', '#2b63c9'], CASE = ['#2b2d30', '#a9abad', '#b01822'];
const o = (id, name, note, fx = {}, look) => ({ id, name, note, fx, look }), S = o('std', 'Standard', '');

g('body');
p('seat', 'Seat', 'Banco', 'small', 10, '', 210, 'One seat for two people. The battery and the ECU are under it.', 'Banco para duas pessoas. A bateria e o módulo ECU ficam embaixo dele.', { opts: [o('std', 'Standard', '810 mm high'), o('low', 'Low seat', 'Easier to reach the ground', { comfort: 1 }, { squash: .85 })], paint: ['#1c1d1f', '#5b1a1e', '#4a3526', '#6b6f75'] });
p('screen', 'Windscreen', 'Para-brisa', 'allen', 2, '', 95, 'Pushes the wind over your chest. It has two heights.', 'Desvia o vento do seu peito. Tem duas alturas.', { opts: [o('std', 'Standard', 'Clear'), o('tour', 'Touring screen', 'Taller, calmer air', { comfort: 1, top: -2 }, { scale: 1.12 })] });
p('plate', 'Front cowl', 'Carenagem frontal', 'small', 5, 'screen', 120, 'Black nose around the headlight. It is fixed to the frame, so it does not turn with the bar.', 'Bico preto em volta do farol. Fica preso no quadro, então não gira com o guidão.', { paint: PAINT });
p('shroudR', 'Right tank cover', 'Carenagem do tanque direita', 'small', 7, 'sideR', 165, 'Painted panel that covers the tank and guides air to the radiator.', 'Painel pintado que cobre o tanque e leva ar ao radiador.', { paint: PAINT });
p('shroudL', 'Left tank cover', 'Carenagem do tanque esquerda', 'small', 7, 'sideL', 165, 'Same job as the right one. Usually the first thing to scratch in a fall.', 'Mesma função da direita. Costuma ser a primeira a riscar num tombo.', { paint: PAINT });
p('sideR', 'Right side panel', 'Tampa lateral direita', 'small', 5, 'seat', 70, 'Closes the space between the tank and the seat, and keeps engine heat off your leg.', 'Fecha o espaço entre o tanque e o banco e segura o calor do motor longe da perna.', { paint: PAINT });
p('sideL', 'Left side panel', 'Tampa lateral esquerda', 'small', 5, 'seat', 70, 'The air filter is behind it.', 'O filtro de ar fica atrás dela.', { paint: PAINT });
p('fcap', 'Fuel cap', 'Tampa do tanque', 'allen', 2, '', 60, 'Locks with the ignition key.', 'Tranca com a chave de ignição.');
p('tank', 'Fuel tank', 'Tanque', 'small', 10, 'seat shroudR shroudL fcap', 480, 'Holds 17.3 litres, enough for about 400 km. The fuel pump sits inside it.', 'Leva 17.3 litros, o bastante para uns 400 km. A bomba de combustível fica dentro dele.', { paint: PAINT });
p('tailR', 'Right tail panel', 'Rabeta direita', 'small', 5, 'seat', 85, 'Covers the rear frame.', 'Cobre a parte de trás do quadro.', { paint: PAINT });
p('tailL', 'Left tail panel', 'Rabeta esquerda', 'small', 5, 'seat', 85, 'Covers the rear frame.', 'Cobre a parte de trás do quadro.', { paint: PAINT });
p('grab', 'Grab rails', 'Alças do garupa', 'big', 27, 'seat', 90, 'The passenger holds on here.', 'O garupa se segura aqui.', { paint: METAL });
p('tlamp', 'Tail light', 'Lanterna traseira', 'screw', 2, 'tailR tailL', 65, 'Red light at the back. It gets brighter when you brake.', 'Luz vermelha atrás. Fica mais forte quando você freia.');
p('sigR', 'Rear turn signals', 'Setas traseiras', 'small', 5, '', 48, 'Orange lights that show where you will turn.', 'Luzes laranja que mostram para onde você vai virar.');
p('sigF', 'Front turn signals', 'Setas dianteiras', 'small', 5, '', 48, 'Orange lights on both sides of the cowl.', 'Luzes laranja nos dois lados da carenagem.');
p('rfender', 'Rear fender and plate holder', 'Para-lama traseiro e suporte de placa', 'small', 10, 'tlamp sigR', 75, 'Holds the number plate and stops water from the rear tyre.', 'Segura a placa e a água que sobe do pneu traseiro.');
p('ffender', 'Front fender', 'Para-lama dianteiro', 'allen', 10, '', 88, 'Sits close to the tyre and turns with it.', 'Fica perto do pneu e gira junto com ele.', { paint: PAINT });
p('skid', 'Belly pan', 'Protetor de cárter', 'small', 10, '', 110, 'Plastic cover under the engine. It hides the oil filter and the pipes.', 'Capa de plástico embaixo do motor. Esconde o filtro de óleo e os canos.', { paint: PAINT, opts: [o('std', 'Standard', 'Plastic'), o('alu', 'Aluminium', 'Stronger, 0.6 kg more', { kg: .6, tough: 1 }, { mat: 'alu' })] });

g('bars');
p('mirrorR', 'Right mirror', 'Retrovisor direito', 'big', 22, '', 38, 'Shows what is behind you.', 'Mostra o que vem atrás.');
p('mirrorL', 'Left mirror', 'Retrovisor esquerdo', 'big', 22, '', 38, 'Shows what is behind you.', 'Mostra o que vem atrás.');
p('gripL', 'Left grip', 'Manopla esquerda', 'hand', 0, '', 12, 'Rubber grip, glued to the bar.', 'Punho de borracha, colado no guidão.', { paint: ['#161617', '#b01822', '#2b63c9', '#6b6f75'] });
p('gripR', 'Right grip', 'Manopla direita', 'hand', 0, '', 12, 'Sits on the throttle tube, so it turns with your wrist.', 'Fica sobre o tubo do acelerador e gira junto com o seu punho.', { paint: ['#161617', '#b01822', '#2b63c9', '#6b6f75'] });
p('clever', 'Clutch lever', 'Manete de embreagem', 'small', 6, '', 28, 'Pulls the clutch cable. It bends or snaps in a fall.', 'Puxa o cabo de embreagem. Entorta ou quebra num tombo.', { paint: METAL });
p('blever', 'Brake lever', 'Manete de freio', 'small', 6, '', 28, 'Pushes the piston of the front master cylinder.', 'Empurra o pistão do cilindro mestre dianteiro.', { paint: METAL });
p('switches', 'Left switch box', 'Comandos esquerdos', 'screw', 2, 'gripL', 85, 'Turn signals, horn and high beam.', 'Setas, buzina e farol alto.');
p('throttle', 'Throttle tube and start switch', 'Acelerador e botão de partida', 'screw', 4, 'gripR', 70, 'Turns your wrist movement into cable pull. The starter button is here too.', 'Transforma o giro do punho em puxão no cabo. O botão de partida também fica aqui.');
p('tcable', 'Throttle cables', 'Cabos do acelerador', 'small', 5, 'throttle airbox', 34, 'One cable opens the throttle and the other one closes it.', 'Um cabo abre a borboleta e o outro fecha.');
p('ccable', 'Clutch cable', 'Cabo de embreagem', 'small', 8, 'clever', 26, 'Runs from the lever to the clutch arm. Free play changes as it stretches.', 'Vai da manete até o braço da embreagem. A folga muda conforme ele estica.');
p('dash', 'Instrument panel', 'Painel', 'small', 5, 'plate', 260, 'Digital screen: speed, revs, fuel, distance and fuel use.', 'Tela digital: velocidade, giro, combustível, distância e consumo.');
p('bars', 'Handlebar', 'Guidão', 'allen', 27, 'gripL throttle switches clever fmaster mirrorL mirrorR', 95, 'Wide steel tube, 22 mm. If it is bent, the bike pulls to one side.', 'Tubo largo de aço, 22 mm. Se entortar, a moto puxa para um lado.', { opts: [o('std', 'Standard', 'Steel'), o('alu', 'Aluminium', 'Lighter, bends less', { kg: -.4, tough: 1 })], paint: METAL });

g('front');
p('faxle', 'Front axle', 'Eixo dianteiro', 'big', 54, '', 34, 'Pull it out and the front wheel drops free.', 'Tire o eixo e a roda dianteira se solta.');
p('fwheel', 'Front wheel', 'Roda dianteira', 'hand', 0, 'faxle', 420, '17-inch cast aluminium wheel with Y-shaped spokes. No inner tube.', 'Roda de liga leve aro 17 com raios em Y. Não usa câmara.', { paint: METAL });
p('fbearing', 'Front wheel bearings', 'Rolamentos dianteiros', 'puller', 0, 'fwheel fdisc', 30, 'Let the wheel turn on the axle.', 'Deixam a roda girar no eixo.');
p('ftyre', 'Front tyre', 'Pneu dianteiro', 'levers', 0, 'fwheel', 145, '120/70-17 road tyre, without a tube.', 'Pneu de rua 120/70-17, sem câmara.', { opts: [o('std', 'Standard', 'Road and light gravel'), o('sport', 'Sport tyre', 'More grip when dry', { grip: 2 })] });
p('forkR', 'Right fork leg', 'Bengala direita', 'allen', 22, 'fwheel ffender fcaliper fhose', 340, 'Spring and oil damper, 41 mm tube. It carries the brake caliper.', 'Mola e amortecedor a óleo, tubo de 41 mm. Leva a pinça de freio.', { opts: [o('std', 'Standard', 'Comfortable'), o('firm', 'Firm spring', 'Dives less when braking', { susp: 2 })] });
p('forkL', 'Left fork leg', 'Bengala esquerda', 'allen', 22, 'fwheel ffender', 340, 'Same as the right one, without the caliper mount.', 'Igual à direita, sem o suporte da pinça.', { opts: [o('std', 'Standard', 'Comfortable'), o('firm', 'Firm spring', 'Dives less when braking', { susp: 2 })] });
p('fsealR', 'Right fork seal', 'Retentor direito', 'puller', 0, 'forkR', 14, 'Keeps the oil inside. A leak drips onto the brake.', 'Segura o óleo lá dentro. Se vazar, o óleo pinga no freio.');
p('fsealL', 'Left fork seal', 'Retentor esquerdo', 'puller', 0, 'forkL', 14, 'Keeps the oil inside the fork leg.', 'Segura o óleo dentro da bengala.');
p('topclamp', 'Top fork clamp', 'Mesa superior', 'big', 103, 'bars dash', 130, 'Aluminium clamp that holds the fork legs and the handlebar.', 'Peça de alumínio que segura as bengalas e o guidão.', { paint: METAL });
p('stem', 'Lower clamp and steering stem', 'Mesa inferior', 'big', 25, 'topclamp forkL forkR', 170, 'The whole front end turns on this shaft.', 'A frente inteira da moto gira neste eixo.');
p('hbearing', 'Steering bearings', 'Rolamentos de direção', 'puller', 0, 'stem', 40, 'If they are worn, you feel a notch when turning the bar.', 'Quando gastos, você sente um degrau ao virar o guidão.');

g('rear');
p('raxle', 'Rear axle', 'Eixo traseiro', 'big', 88, '', 38, 'Loosen it to set the chain slack or take the wheel off.', 'Solte-o para regular a folga da corrente ou tirar a roda.');
p('chain', 'Drive chain', 'Corrente', 'pliers', 0, 'cguide', 95, 'Size 520 with O-ring seals. Clean and oil it often.', 'Medida 520, com retentores O-ring. Limpe e lubrifique sempre.', { paint: ['#b4b8bd', '#c79a35', '#1c1d20'] });
p('rwheel', 'Rear wheel', 'Roda traseira', 'hand', 0, 'raxle chain', 460, '17-inch cast aluminium wheel, 4.5 inches wide.', 'Roda de liga leve aro 17, com 4.5 polegadas de largura.', { paint: METAL });
p('rbearing', 'Rear wheel bearings', 'Rolamentos traseiros', 'puller', 0, 'rwheel rdisc', 32, 'Worn ones let the wheel move from side to side.', 'Quando gastos, a roda balança para os lados.');
p('rtyre', 'Rear tyre', 'Pneu traseiro', 'levers', 0, 'rwheel', 185, '160/60-17 road tyre. Wears about twice as fast as the front.', 'Pneu de rua 160/60-17. Gasta cerca de duas vezes mais rápido que o dianteiro.', { opts: [o('std', 'Standard', 'Road and light gravel'), o('sport', 'Sport tyre', 'More grip when dry', { grip: 2 })] });
p('rsprocket', 'Rear sprocket', 'Coroa', 'big', 108, 'rwheel', 58, '41 teeth as standard. More teeth: stronger pull, lower top speed.', 'Original com 41 dentes. Mais dentes: mais força e menos velocidade final.', { opts: [o('std', '41 teeth', 'Standard'), o('t39', '39 teeth', 'Calmer on the highway', { rear: 39 }), o('t43', '43 teeth', 'Climbs better', { rear: 43 })], paint: METAL });
p('cush', 'Wheel damper rubbers', 'Borrachas da coroa', 'hand', 0, 'rsprocket', 24, 'Rubber blocks between the sprocket and the wheel. They soften every pull of the chain.', 'Blocos de borracha entre a coroa e a roda. Amaciam cada puxão da corrente.');
p('cguide', 'Chain guard', 'Protetor da corrente', 'small', 10, '', 28, 'Keeps clothes and feet away from the chain.', 'Mantém roupas e pés longe da corrente.');
p('link', 'Pro-Link linkage', 'Link da suspensão', 'big', 44, 'rwheel', 140, 'Makes the shock get firmer as the wheel moves up.', 'Faz o amortecedor ficar mais firme conforme a roda sobe.');
p('shock', 'Rear shock', 'Amortecedor', 'big', 44, 'link battery airbox', 390, 'One spring and damper behind the engine, with nine positions of preload.', 'Uma mola com amortecedor atrás do motor, com nove posições de pré-carga.', { opts: [o('std', 'Standard', '119 mm of wheel travel'), o('race', 'Sport shock', 'Gas reservoir, firmer', { susp: 3, kg: -.3 }, { mat2: 'gold' })], paint: ['#17181a', '#d3121f', '#f0c419', '#2b63c9'] });
p('swing', 'Swingarm', 'Balança', 'big', 93, 'rwheel link shock rcaliper cguide hangR hangL', 360, 'Steel box, 70 by 30 mm. Holds the rear wheel and pivots behind the engine.', 'Caixa de aço de 70 por 30 mm. Segura a roda traseira e gira num eixo atrás do motor.', { paint: METAL });

g('brakes');
p('fmaster', 'Front master cylinder', 'Cilindro mestre dianteiro', 'small', 12, 'blever mirrorR', 110, 'Turns lever force into fluid pressure.', 'Transforma a força da manete em pressão no fluido.');
p('fhose', 'Front brake hose', 'Mangueira dianteira', 'small', 34, '', 42, 'Carries brake fluid. Remove it and you must bleed out the air.', 'Leva o fluido de freio. Se tirar, precisa sangrar o ar depois.', { paint: ['#17181a', '#b4b8bd', '#d3121f'] });
p('fcaliper', 'Front brake caliper', 'Pinça dianteira', 'small', 30, '', 170, 'Two pistons squeeze the pads on the disc.', 'Dois pistões apertam as pastilhas contra o disco.', { paint: ['#1c1d20', '#c79a35', '#b01822', '#d3d6d9'] });
p('fpads', 'Front brake pads', 'Pastilhas dianteiras', 'allen', 17, 'fcaliper', 34, 'Change them before the material gets below about 1 mm.', 'Troque antes de o material ficar com menos de 1 mm, mais ou menos.', { opts: [o('std', 'Standard', 'Organic, quiet'), o('sint', 'Sintered', 'Strong when wet', { brake: 1 })] });
p('fdisc', 'Front brake disc', 'Disco dianteiro', 'allen', 20, 'fwheel', 120, '320 mm disc with a wavy edge.', 'Disco de 320 mm com borda ondulada.');
p('rmaster', 'Rear master cylinder', 'Cilindro mestre traseiro', 'small', 12, 'rhose', 95, 'Worked by the foot pedal.', 'Acionado pelo pedal.');
p('rhose', 'Rear brake hose', 'Mangueira traseira', 'small', 34, '', 36, 'Runs along the swingarm to the rear caliper.', 'Passa pela balança até a pinça traseira.', { paint: ['#17181a', '#b4b8bd', '#d3121f'] });
p('rcaliper', 'Rear brake caliper', 'Pinça traseira', 'small', 30, 'rwheel rhose', 130, 'Single piston. Slides on two pins.', 'Um pistão só. Desliza sobre dois pinos.', { paint: ['#1c1d20', '#c79a35', '#b01822', '#d3d6d9'] });
p('rpads', 'Rear brake pads', 'Pastilhas traseiras', 'allen', 17, 'rcaliper', 30, 'They last longer than the front ones, because the front brake does most of the work.', 'Duram mais que as da frente, porque o freio dianteiro faz a maior parte do trabalho.', { opts: [o('std', 'Standard', 'Organic, quiet'), o('sint', 'Sintered', 'Strong when wet', { brake: 1 })] });
p('rdisc', 'Rear brake disc', 'Disco traseiro', 'allen', 20, 'rwheel', 85, '240 mm disc with a wavy edge.', 'Disco de 240 mm com borda ondulada.');
p('pedal', 'Brake pedal', 'Pedal de freio', 'small', 26, '', 46, 'Your right foot pushes the rear master cylinder with it.', 'O pé direito empurra o cilindro mestre traseiro por aqui.');

g('top');
p('plug', 'Spark plugs', 'Velas', 'plug', 16, 'coil', 26, 'One for each cylinder. Light brown means the engine burns well.', 'Uma para cada cilindro. Marrom-claro quer dizer que o motor queima bem.', { opts: [o('std', 'Standard', 'Nickel'), o('iri', 'Iridium', 'Lasts longer, starts easier', { hp: .2 })] });
p('hcover', 'Cylinder head cover', 'Tampa do cabeçote', 'small', 10, 'tank plug', 95, 'Lift it to reach the two camshafts.', 'Tire para chegar aos dois comandos.', { paint: CASE });
p('tensioner', 'Cam chain tensioner', 'Tensor da corrente de comando', 'small', 12, '', 55, 'Keeps the cam chain tight. A weak one rattles on a cold start.', 'Mantém a corrente de comando esticada. Quando fraco, bate na partida a frio.');
p('cam', 'Intake camshaft', 'Comando de admissão', 'small', 12, 'hcover tensioner', 190, 'Opens the four intake valves. Turns once for every two turns of the crankshaft.', 'Abre as quatro válvulas de admissão. Dá uma volta a cada duas do virabrequim.', { opts: [o('std', 'Standard', 'Smooth from low revs'), o('hot', 'Race cam', 'More power high up, less low down', { hp: 2, rev: 400 })] });
p('camx', 'Exhaust camshaft', 'Comando de escape', 'small', 12, 'hcover tensioner', 190, 'Opens the four exhaust valves.', 'Abre as quatro válvulas de escape.', { opts: [o('std', 'Standard', 'Smooth from low revs'), o('hot', 'Race cam', 'More power high up, less low down', { hp: 1.5, rev: 200 })] });
p('rockers', 'Roller rocker arms and shims', 'Balancins roletados e pastilhas', 'hand', 0, 'cam camx', 160, 'Small rollers run under the cams. Thin shims set the valve clearance.', 'Pequenos roletes correm embaixo dos comandos. Pastilhas finas ajustam a folga das válvulas.');
p('head', 'Cylinder head', 'Cabeçote', 'big', 40, 'rockers header tbody thermo', 780, 'Eight valves breathe through it, four for each cylinder.', 'O motor respira por aqui, com oito válvulas: quatro para cada cilindro.', { opts: [S, o('port', 'Ported', 'Smoother channels', { hp: 1.8 })] });
p('valves', 'Valves and springs', 'Válvulas e molas', 'puller', 0, 'head', 240, 'Intake 26 mm, exhaust 21.5 mm. They open up to 70 times a second.', 'Admissão de 26 mm, escape de 21.5 mm. Abrem até 70 vezes por segundo.');
p('gasket', 'Head gasket', 'Junta do cabeçote', 'hand', 0, 'head', 38, 'Seals the burning gas, the oil and the water. Always fit a new one.', 'Veda os gases, o óleo e a água. Use sempre uma nova.');
p('cylinder', 'Cylinder block', 'Bloco de cilindros', 'small', 12, 'gasket', 420, 'Two holes of 67 mm. Water flows around them and takes the heat away.', 'Dois furos de 67 mm. A água passa em volta e leva o calor embora.');
p('piston', 'Pistons', 'Pistões', 'pliers', 0, 'cylinder', 170, 'Two pistons that move 66.8 mm. One goes up while the other goes down. Total: 471 cc.', 'Dois pistões que andam 66.8 mm. Um sobe enquanto o outro desce. No total: 471 cc.', { opts: [o('std', 'Standard', '10.7:1 compression'), o('hc', 'High compression', '12:1, needs good fuel', { hp: 2.4 })] });
p('rings', 'Piston rings', 'Anéis dos pistões', 'hand', 0, 'piston', 60, 'Seal the gas above and the oil below. Worn rings make blue smoke.', 'Vedam o gás em cima e o óleo embaixo. Anéis gastos fazem fumaça azul.');

g('bottom');
p('drain', 'Oil drain bolt', 'Bujão do óleo', 'big', 30, 'skid', 7, 'Take it out and the old oil runs into the pan.', 'Tire e o óleo velho escorre para a bandeja.');
p('ofilter', 'Oil filter', 'Filtro de óleo', 'puller', 0, 'drain', 14, 'Metal can at the front of the engine. New one with the oil.', 'Latinha de metal na frente do motor. Troque junto com o óleo.');
p('rcover', 'Clutch cover', 'Tampa da embreagem', 'small', 12, 'drain ccable wpump', 140, 'Right side of the engine. Clutch, oil pump and primary gear are behind it.', 'Lado direito do motor. Atrás dela ficam a embreagem, a bomba de óleo e a engrenagem primária.', { paint: CASE });
p('plates', 'Clutch plates', 'Discos de embreagem', 'small', 12, 'rcover', 98, 'Friction and steel plates in a stack. Worn plates slip under power.', 'Uma pilha de discos de fricção e de aço. Gastos, patinam na força.', { opts: [S, o('race', 'Heavy duty', 'Stiffer springs', { tough: 1 })] });
p('basket', 'Clutch basket', 'Campana', 'big', 108, 'plates', 190, 'Driven by the crankshaft gear. Holds the plates.', 'Girada pela engrenagem do virabrequim. Segura os discos.');
p('oilpump', 'Oil pump', 'Bomba de óleo', 'screw', 8, 'basket', 105, 'Sends oil to the crankshaft and camshafts.', 'Manda óleo para o virabrequim e para os comandos.');
p('pgear', 'Primary gear', 'Engrenagem primária', 'big', 108, 'basket', 62, 'Takes power from the crankshaft to the clutch.', 'Leva a força do virabrequim para a embreagem.');
p('caseR', 'Upper crankcase', 'Carcaça superior', 'small', 12, 'mounts oilpump pgear piston camchain startgear fsprocket starter', 380, 'Lift it off to reach the gearbox.', 'Tire para chegar ao câmbio.');
p('drum', 'Shift drum', 'Tambor seletor', 'hand', 0, 'caseR', 92, 'Its grooves move the shift forks when you press the gear pedal.', 'Os canais dele movem os garfos quando você pisa no pedal de câmbio.');
p('forks', 'Shift forks', 'Garfos seletores', 'hand', 0, 'drum', 72, 'Slide the gears along the shafts. A bent fork makes the bike jump out of gear.', 'Empurram as engrenagens pelos eixos. Com um garfo torto, a marcha escapa.');
p('main', 'Gearbox input shaft', 'Eixo primário', 'hand', 0, 'forks', 180, 'Turns with the clutch. Six gears.', 'Gira com a embreagem. Seis marchas.');
p('counter', 'Gearbox output shaft', 'Eixo secundário', 'hand', 0, 'forks', 190, 'Carries the front sprocket on its left end.', 'Leva o pinhão na ponta esquerda.');
p('balancer', 'Balancer shaft', 'Eixo balanceador', 'hand', 0, 'caseR', 98, 'A weight behind the cylinders that turns against the crankshaft and cancels shaking.', 'Um peso atrás dos cilindros que gira ao contrário do virabrequim e anula a vibração.');
p('crank', 'Crankshaft and rods', 'Virabrequim e bielas', 'puller', 0, 'main counter balancer', 520, 'Two crank pins, half a turn apart.', 'Dois colos, separados por meia volta.');
p('caseL', 'Lower crankcase', 'Carcaça inferior', 'hand', 0, 'crank', 360, 'The base of the engine. The oil collects here.', 'A base do motor. O óleo se junta aqui.');
p('mounts', 'Engine mount bolts', 'Parafusos do motor', 'big', 54, 'header skid', 30, 'Long bolts that fix the engine in the frame. The engine makes the frame stiffer.', 'Parafusos longos que prendem o motor no quadro. O motor ajuda a deixar o quadro firme.');

g('left');
p('shifter', 'Gear pedal', 'Pedal de câmbio', 'small', 12, '', 34, 'One down, five up.', 'Uma para baixo, cinco para cima.');
p('scover', 'Front sprocket cover', 'Tampa do pinhão', 'small', 10, 'shifter', 28, 'Keeps your boot away from the chain.', 'Mantém a bota longe da corrente.');
p('fsprocket', 'Front sprocket', 'Pinhão', 'small', 54, 'scover chain', 28, '15 teeth as standard. One tooth here is worth almost three at the back.', 'Original com 15 dentes. Um dente aqui vale quase três atrás.', { opts: [o('std', '15 teeth', 'Standard'), o('t14', '14 teeth', 'Strong pull, lower top speed', { front: 14 }), o('t16', '16 teeth', 'Calmer and faster', { front: 16 })] });
p('lcover', 'Generator cover', 'Tampa do estator', 'small', 12, '', 130, 'Left side of the engine. The stator is screwed inside it.', 'Lado esquerdo do motor. O estator é parafusado dentro dela.', { paint: CASE });
p('stator', 'Stator', 'Estator', 'allen', 10, 'lcover', 160, 'Copper coils that make electricity as the magnets spin around them.', 'Bobinas de cobre que geram eletricidade quando os ímãs giram em volta.');
p('flywheel', 'Flywheel', 'Volante do motor', 'puller', 0, 'lcover', 210, 'Magnets inside, weight outside. Keeps the engine turning between power strokes.', 'Ímãs por dentro, peso por fora. Mantém o motor girando entre uma explosão e outra.', { opts: [S, o('light', 'Lightened', 'Revs up faster, stalls easier', { snap: 1, kg: -.4 })] });
p('startgear', 'Starter gear', 'Engrenagem de partida', 'hand', 0, 'flywheel', 78, 'A one-way clutch: the starter turns the engine, never the other way round.', 'Embreagem de um sentido só: o motor de partida gira o motor, nunca o contrário.');
p('camchain', 'Cam chain', 'Corrente de comando', 'hand', 0, 'startgear cam camx', 46, 'Quiet chain that links the crankshaft to both camshafts.', 'Corrente silenciosa que liga o virabrequim aos dois comandos.');

g('cool');
p('radR', 'Right radiator cover', 'Tampa do radiador direita', 'small', 5, '', 55, 'Guides air through the radiator.', 'Leva o ar para dentro do radiador.', { paint: PAINT });
p('radL', 'Left radiator cover', 'Tampa do radiador esquerda', 'small', 5, '', 55, 'Guides air through the radiator.', 'Leva o ar para dentro do radiador.', { paint: PAINT });
p('hoses', 'Coolant hoses', 'Mangueiras do radiador', 'screw', 3, 'radR radL', 48, 'Carry hot water to the radiator and cool water back.', 'Levam a água quente ao radiador e trazem a água fria de volta.');
p('radiator', 'Radiator', 'Radiador', 'small', 10, 'hoses', 260, 'Thin tubes and fins. The wind cools the water inside.', 'Tubos finos e aletas. O vento esfria a água que passa dentro.');
p('fan', 'Radiator fan', 'Ventoinha', 'small', 5, 'radiator', 120, 'Turns on in slow traffic, when there is no wind.', 'Liga no trânsito lento, quando não há vento.');
p('thermo', 'Thermostat', 'Válvula termostática', 'small', 10, 'hoses', 42, 'Stays closed while the engine is cold, so it warms up fast.', 'Fica fechada com o motor frio, para ele esquentar rápido.');
p('wpump', 'Water pump', "Bomba d'água", 'small', 12, 'skid hoses', 135, 'Pushes the coolant around the engine.', 'Empurra a água por dentro do motor.');

g('air');
p('afilter', 'Air filter', 'Filtro de ar', 'screw', 2, 'sideL', 32, 'Folded paper that stops dust. A dirty one steals power.', 'Papel dobrado que segura a poeira. Sujo, rouba potência.', { opts: [o('std', 'Standard', 'Paper'), o('flow', 'High flow', 'Breathes more freely', { hp: .8 }, { mat: 'blue' })] });
p('airbox', 'Airbox', 'Caixa de ar', 'small', 5, 'tank afilter', 110, 'Clean, calm air waits here for the engine.', 'Guarda ar limpo e calmo para o motor.');
p('tbody', 'Throttle bodies and injectors', 'Corpos de injeção', 'small', 12, 'airbox', 390, 'Two flaps of 34 mm, one for each cylinder, with an injector each.', 'Duas borboletas de 34 mm, uma para cada cilindro, cada uma com seu bico injetor.');
p('fpump', 'Fuel pump', 'Bomba de combustível', 'small', 12, 'tank', 190, 'Pushes fuel to the injectors under pressure.', 'Empurra a gasolina sob pressão até os bicos injetores.');
p('muffler', 'Muffler', 'Escapamento', 'small', 22, '', 340, 'Keeps the noise down. The catalyst cleans the gas.', 'Abafa o barulho. O catalisador limpa os gases.', { opts: [o('std', 'Standard', 'Quiet'), o('race', 'Race pipe', 'Louder, 2 kg lighter', { hp: 1.8, kg: -2, loud: 1 }, { mat: 'blue' })] });
p('header', 'Exhaust pipes', 'Curvas do escape', 'small', 18, 'muffler skid', 230, 'Two pipes leave the head and join under the engine.', 'Dois canos saem do cabeçote e se juntam embaixo do motor.', { opts: [o('std', 'Standard', 'Steel'), o('ti', 'Titanium', 'Lighter, wider', { hp: .8, kg: -1 }, { mat: 'blue' })] });

g('elec');
p('battery', 'Battery', 'Bateria', 'screw', 2, 'seat', 90, '12 volts, 8.6 Ah. A flat battery stops everything.', '12 volts, 8.6 Ah. Bateria fraca para tudo.', { opts: [S, o('li', 'Lithium', '1.2 kg lighter', { kg: -1.2 })] });
p('ecu', 'Engine computer (ECU)', 'Módulo ECU', 'small', 5, 'seat', 420, 'Decides how much fuel to spray and when to spark.', 'Decide quanta gasolina injetar e quando soltar a faísca.', { opts: [o('std', 'Standard map', ''), o('map', 'Sport map', 'Sharper fuelling', { hp: 1, rev: 150 })] });
p('reg', 'Regulator', 'Regulador retificador', 'small', 10, '', 98, 'Turns the current of the stator into steady 14 volts for the battery.', 'Transforma a corrente do estator em 14 volts estáveis para a bateria.');
p('coil', 'Ignition coils', 'Bobinas de ignição', 'hand', 0, 'tank airbox', 88, 'One coil on top of each spark plug. They raise 12 volts to thousands.', 'Uma bobina em cima de cada vela. Elas sobem de 12 volts para milhares.');
p('lamp', 'Headlight', 'Farol', 'small', 5, 'plate', 280, 'One H4 bulb of 60/55 watts behind a clear lens.', 'Uma lâmpada H4 de 60/55 watts atrás de uma lente transparente.', { opts: [o('std', 'Standard', '60/55 W bulb'), o('led', 'LED bulb', 'Whiter light, uses less power')] });
p('starter', 'Starter motor', 'Motor de partida', 'small', 12, '', 180, 'Turns the engine over when you press the button.', 'Gira o motor quando você aperta o botão.');
p('harness', 'Wiring harness', 'Chicote elétrico', 'hand', 0, 'tank coil ecu battery reg lamp', 320, 'All the wires of the bike in one bundle.', 'Todos os fios da moto num feixe só.');

g('frame');
p('pegR', 'Right footpeg', 'Pedaleira direita', 'pliers', 0, '', 28, 'Metal bar with a rubber top that keeps vibration away.', 'Barra de metal com borracha em cima, que corta a vibração.');
p('pegL', 'Left footpeg', 'Pedaleira esquerda', 'pliers', 0, '', 28, 'It folds up when it touches the ground in a curve.', 'Dobra para cima quando toca o chão na curva.');
p('hangR', 'Right footpeg bracket', 'Suporte da pedaleira direita', 'allen', 27, 'pegR pedal rmaster muffler', 95, 'Aluminium plate that holds the footpeg and the brake pedal.', 'Placa de alumínio que segura a pedaleira e o pedal de freio.', { paint: METAL });
p('hangL', 'Left footpeg bracket', 'Suporte da pedaleira esquerda', 'allen', 27, 'pegL shifter', 95, 'Aluminium plate that holds the footpeg and the gear pedal.', 'Placa de alumínio que segura a pedaleira e o pedal de câmbio.', { paint: METAL });
p('sstand', 'Side stand', 'Cavalete lateral', 'big', 40, '', 52, 'Always check that it is up before you ride.', 'Confira sempre se está recolhido antes de andar.');
p('frame', 'Frame', 'Quadro', null, 0, '', 0, 'Steel tubes of 35 mm. Everything else hangs from it, so it stays on the stand.', 'Tubos de aço de 35 mm. Tudo fica preso nele, por isso ele não sai do suporte.', { fixed: 1, paint: ['#1b1c1f', '#b3b6ba', '#b01822', '#2b63c9'] });
export const PARTS = P;

export const ADJ = [
  { id: 'slack', part: 'chain', name: 'Chain slack', unit: 'mm', min: 10, max: 80, step: 1, std: 35, ok: [30, 40], tip: 'Set with the rear axle adjusters. Too tight wears the bearings, too loose can throw the chain.' },
  { id: 'psiF', part: 'ftyre', name: 'Front tyre pressure', unit: 'psi', min: 0, max: 50, step: 1, std: 36, ok: [34, 38], tip: 'Too low makes the bike heavy to turn and heats the tyre.' },
  { id: 'psiR', part: 'rtyre', name: 'Rear tyre pressure', unit: 'psi', min: 0, max: 50, step: 1, std: 42, ok: [40, 44], tip: 'Too low makes the bike heavy to turn and heats the tyre.' },
  { id: 'vin', part: 'rockers', name: 'Intake valve clearance', unit: 'mm', min: .02, max: .5, step: .01, std: .16, ok: [.13, .19], tip: 'Set with the engine cold and the head cover off.', open: 'hcover' },
  { id: 'vex', part: 'rockers', name: 'Exhaust valve clearance', unit: 'mm', min: .02, max: .6, step: .01, std: .27, ok: [.24, .3], tip: 'Bigger than the intake side because this side runs hotter.', open: 'hcover' },
  { id: 'gap', part: 'plug', name: 'Spark plug gap', unit: 'mm', min: .3, max: 1.5, step: .05, std: .85, ok: [.8, .9], tip: 'Measured with a feeler gauge, plug in your hand.', off: 'plug' },
  { id: 'play', part: 'ccable', name: 'Clutch lever free play', unit: 'mm', min: 0, max: 40, step: 1, std: 15, ok: [10, 20], tip: 'No free play makes the clutch slip. Too much makes it drag.' },
  { id: 'idle', part: 'tbody', name: 'Idle speed', unit: 'rpm', min: 700, max: 2600, step: 50, std: 1200, ok: [1100, 1300], tip: 'Too low and the engine stalls.' },
  { id: 'oil', part: 'drain', name: 'Engine oil', unit: 'ml', min: 0, max: 3600, step: 50, std: 2700, ok: [2500, 2900], tip: 'Pour in fresh oil with the drain bolt fitted.' },
  { id: 'cool', part: 'radiator', name: 'Coolant', unit: '%', min: 0, max: 100, step: 5, std: 100, ok: [90, 100], tip: 'Fill it only when the engine is cold.' },
  { id: 'preload', part: 'shock', name: 'Shock spring preload', unit: 'turns', min: 1, max: 9, step: 1, std: 3, ok: [1, 9], tip: 'More for a heavier rider or a passenger.' },
  { id: 'airF', part: 'fcaliper', name: 'Air in front brake', unit: '%', min: 0, max: 100, step: 5, std: 0, ok: [0, 5], tip: 'Bleed the brake until no bubbles come out.', bleed: 1 },
  { id: 'airR', part: 'rcaliper', name: 'Air in rear brake', unit: '%', min: 0, max: 100, step: 5, std: 0, ok: [0, 5], tip: 'Bleed the brake until no bubbles come out.', bleed: 1 },
];
// Power 50.4 cv at 8500 rpm and 44.6 Nm at 7000 rpm are from Brazilian press tests of 2014.
export const SPEC = { hp: 50.4, kg: 195, R: .312, drag: .29, front: 15, rear: 41, inertia: .04, cap: 110, twin: 1, max: { hp: 70, top: 220, kg: 235 }, run: ['radiator', 'hoses', 'wpump', 'thermo'],
  curve: [[0, 10], [1500, 27], [3000, 36], [4500, 40], [6000, 43.2], [7000, 44.6], [8500, 41.65], [9000, 37], [9600, 18], [10200, 0]],
  plastics: ['tank', 'shroudR', 'shroudL', 'sideR', 'sideL', 'plate', 'tailR', 'tailL', 'ffender', 'skid', 'radR', 'radL'], stand: 'pivot',
  about: 'This bike is modelled on the Honda CB 500X of 2014: 471 cc, two cylinders of 67 × 66.8 mm, 50.4 cv, 195 kg. Torque values, gear ratios and most settings are game values. For a real bike, use the service manual. This is a fan project, not made by Honda.' };
