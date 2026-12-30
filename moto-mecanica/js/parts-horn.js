// Honda CB 1000 Hornet, 2026: catalogue of parts. Same rules as parts-crf.js.
export const GROUPS = { body: 'Bodywork', bars: 'Handlebar and controls', front: 'Front end', rear: 'Rear end', brakes: 'Brakes', top: 'Engine: top end', bottom: 'Engine: clutch and gearbox', left: 'Engine: generator side', cool: 'Cooling', air: 'Intake, fuel and exhaust', elec: 'Electrics', frame: 'Frame' };
const P = []; let G; const g = k => { G = k; }, p = (id, en, pt, tool, nm, need, price, does, ptd, x = {}) => P.push({ id, en, pt, group: G, tool, nm, need: need ? need.split(' ') : [], price, does, ptd, ...x });
const PAINT = ['#b3101c', '#eceae6', '#33363a', '#17181a', '#1f4fa8', '#d9b21c', '#2f6b4a', '#7a7f86'], METAL = ['#1b1c1f', '#c79a35', '#d3d6d9', '#b01822', '#2b63c9'], CASE = ['#2b2d30', '#a9abad', '#b01822'];
const o = (id, name, note, fx = {}, look) => ({ id, name, note, fx, look }), S = o('std', 'Standard', '');

g('body');
p('seat', 'Rider seat', 'Banco do piloto', 'allen', 10, 'seat2', 210, 'Low and narrow in front: 809 mm from the ground. The battery is under it.', 'Baixo e estreito na frente: 809 mm do chão. A bateria fica embaixo dele.', { opts: [o('std', 'Standard', '809 mm high'), o('comf', 'Comfort seat', 'Softer foam', { comfort: 1 })], paint: ['#1c1d1f', '#5a1318', '#3a3f45'] });
p('seat2', 'Passenger seat', 'Banco do garupa', 'hand', 0, '', 120, 'Opens with the key. The ECU and a USB socket are under it.', 'Abre com a chave. Embaixo ficam o módulo ECU e uma tomada USB.', { paint: ['#1c1d1f', '#5a1318', '#3a3f45'] });
p('plate', 'Headlight cowl', 'Carenagem do farol', 'small', 5, '', 190, 'The sharp nose around the two lights. On this bike it turns with the handlebar.', 'O bico afiado em volta dos dois faróis. Nesta moto ele gira junto com o guidão.', { paint: PAINT });
p('shroudR', 'Right radiator wing', 'Asa do radiador direita', 'allen', 5, '', 95, 'Small black wing with the name of the bike. It pushes air into the radiator.', 'Asinha preta com o nome da moto. Empurra o ar para dentro do radiador.', { paint: PAINT });
p('shroudL', 'Left radiator wing', 'Asa do radiador esquerda', 'allen', 5, '', 95, 'Same as the right one. Usually the first thing to scratch in a fall.', 'Igual à direita. Costuma ser a primeira a riscar num tombo.', { paint: PAINT });
p('sideR', 'Right side panel', 'Tampa lateral direita', 'small', 5, 'seat', 70, 'Closes the space between the tank and the seat, and keeps engine heat off your leg.', 'Fecha o espaço entre o tanque e o banco e segura o calor do motor longe da perna.', { paint: PAINT });
p('sideL', 'Left side panel', 'Tampa lateral esquerda', 'small', 5, 'seat', 70, 'Closes the space between the tank and the seat.', 'Fecha o espaço entre o tanque e o banco.', { paint: PAINT });
p('fcap', 'Fuel cap', 'Tampa do tanque', 'allen', 2, '', 60, 'Locks with the ignition key.', 'Tranca com a chave de ignição.');
p('tank', 'Fuel tank and cover', 'Tanque e capa', 'small', 10, 'seat sideR sideL fcap', 620, 'Holds 17 litres. The airbox hides under its front half.', 'Leva 17 litros. A caixa de ar fica escondida embaixo da metade da frente.', { paint: PAINT });
p('tailR', 'Right tail panel', 'Rabeta direita', 'small', 5, 'seat2', 85, 'Covers the rear frame.', 'Cobre a parte de trás do quadro.', { paint: PAINT });
p('tailL', 'Left tail panel', 'Rabeta esquerda', 'small', 5, 'seat2', 85, 'Covers the rear frame.', 'Cobre a parte de trás do quadro.', { paint: PAINT });
p('tlamp', 'Tail light', 'Lanterna traseira', 'screw', 2, 'tailR tailL', 65, 'Red light at the back. It gets brighter when you brake.', 'Luz vermelha atrás. Fica mais forte quando você freia.');
p('sigR', 'Rear turn signals', 'Setas traseiras', 'small', 5, '', 48, 'Orange lights that show where you will turn.', 'Luzes laranja que mostram para onde você vai virar.');
p('sigF', 'Front turn signals', 'Setas dianteiras', 'small', 5, '', 48, 'Orange lights on both sides of the nose.', 'Luzes laranja nos dois lados do bico.');
p('rfender', 'Rear fender and plate holder', 'Para-lama traseiro e suporte de placa', 'small', 10, 'tlamp sigR', 75, 'Holds the number plate and stops water from the rear tyre.', 'Segura a placa e a água que sobe do pneu traseiro.');
p('ffender', 'Front fender', 'Para-lama dianteiro', 'allen', 10, '', 88, 'Sits close to the tyre and turns with it.', 'Fica perto do pneu e gira junto com ele.', { paint: PAINT });

g('bars');
p('mirrorR', 'Right mirror', 'Retrovisor direito', 'big', 22, '', 38, 'Shows what is behind you.', 'Mostra o que vem atrás.');
p('mirrorL', 'Left mirror', 'Retrovisor esquerdo', 'big', 22, '', 38, 'Shows what is behind you.', 'Mostra o que vem atrás.');
p('gripL', 'Left grip', 'Manopla esquerda', 'hand', 0, '', 12, 'Rubber grip, glued to the bar.', 'Punho de borracha, colado no guidão.', { paint: ['#161617', '#b01822', '#2b63c9', '#6b6f75'] });
p('gripR', 'Right grip', 'Manopla direita', 'hand', 0, '', 12, 'Sits on the throttle tube, so it turns with your wrist.', 'Fica sobre o tubo do acelerador e gira junto com o seu punho.', { paint: ['#161617', '#b01822', '#2b63c9', '#6b6f75'] });
p('clever', 'Clutch lever', 'Manete de embreagem', 'small', 6, '', 28, 'Pulls the clutch cable. It bends or snaps in a fall.', 'Puxa o cabo de embreagem. Entorta ou quebra num tombo.', { paint: METAL });
p('blever', 'Brake lever', 'Manete de freio', 'small', 6, '', 28, 'Pushes the piston of the front master cylinder.', 'Empurra o pistão do cilindro mestre dianteiro.', { paint: METAL });
p('switches', 'Left switch box', 'Comandos esquerdos', 'screw', 2, 'gripL', 85, 'Turn signals, horn and high beam.', 'Setas, buzina e farol alto.');
p('throttle', 'Throttle and start switch', 'Acelerador e botão de partida', 'screw', 4, 'gripR', 160, 'No cable here. A sensor reads your wrist and the ECU opens the throttle flaps. The starter button is here too.', 'Aqui não tem cabo. Um sensor lê o seu punho e o módulo abre as borboletas. O botão de partida também fica aqui.');
p('ccable', 'Clutch cable', 'Cabo de embreagem', 'small', 8, 'clever', 26, 'Runs from the lever to the clutch arm. Free play changes as it stretches.', 'Vai da manete até o braço da embreagem. A folga muda conforme ele estica.');
p('dash', 'Instrument panel', 'Painel', 'small', 5, '', 620, 'Colour screen of 5 inches. It shows speed, revs, gear and the riding mode, and it talks to your phone.', 'Tela colorida de 5 polegadas. Mostra velocidade, giro, marcha e modo de pilotagem, e conversa com o seu celular.');
p('bars', 'Handlebar', 'Guidão', 'allen', 27, 'gripL throttle switches clever fmaster mirrorL mirrorR', 95, 'Wide steel tube, 22 mm. If it is bent, the bike pulls to one side.', 'Tubo largo de aço, 22 mm. Se entortar, a moto puxa para um lado.', { opts: [o('std', 'Standard', 'Steel'), o('alu', 'Aluminium', 'Lighter, bends less', { kg: -.4, tough: 1 })], paint: METAL });

g('front');
p('faxle', 'Front axle', 'Eixo dianteiro', 'big', 54, '', 34, 'Pull it out and the front wheel drops free.', 'Tire o eixo e a roda dianteira se solta.');
p('fwheel', 'Front wheel', 'Roda dianteira', 'hand', 0, 'faxle', 420, '17-inch cast aluminium wheel with five Y-shaped spokes. The SP version has it in gold.', 'Roda de liga leve aro 17 com cinco raios em Y. Na versão SP ela é dourada.', { paint: METAL });
p('fbearing', 'Front wheel bearings', 'Rolamentos dianteiros', 'puller', 0, 'fwheel fdisc fdiscL', 30, 'Let the wheel turn on the axle.', 'Deixam a roda girar no eixo.');
p('ftyre', 'Front tyre', 'Pneu dianteiro', 'levers', 0, 'fwheel', 260, '120/70 ZR17 sport tyre, without a tube. The Z means it is made for very high speed.', 'Pneu esportivo 120/70 ZR17, sem câmara. O Z quer dizer que ele aguenta velocidade muito alta.', { opts: [o('std', 'Standard', 'For the road'), o('sport', 'Sport tyre', 'More grip when dry', { grip: 2 })] });
p('forkR', 'Right fork leg', 'Bengala direita', 'allen', 22, 'fwheel ffender fcaliper fcalL fhose plate', 620, 'Upside-down fork: the thick tube is on top. 41 mm inner tube, 118 mm of travel. It carries one brake caliper.', 'Garfo invertido: o tubo grosso fica em cima. Tubo interno de 41 mm, 118 mm de curso. Leva uma das pinças de freio.', { opts: [o('std', 'Standard', 'Silver tubes'), o('sp', 'SP version', 'Gold tubes, firmer', { susp: 2 }, { mat: 'gold' })] });
p('forkL', 'Left fork leg', 'Bengala esquerda', 'allen', 22, 'fwheel ffender fcaliper fcalL fhose plate', 620, 'Holds the other caliper. One leg does the damping and the other one sets the spring.', 'Segura a outra pinça. Uma bengala amortece e a outra regula a mola.', { opts: [o('std', 'Standard', 'Silver tubes'), o('sp', 'SP version', 'Gold tubes, firmer', { susp: 2 }, { mat: 'gold' })] });
p('fsealR', 'Right fork seal', 'Retentor direito', 'puller', 0, 'forkR', 14, 'Keeps the oil inside. A leak drips onto the brake.', 'Segura o óleo lá dentro. Se vazar, o óleo pinga no freio.');
p('fsealL', 'Left fork seal', 'Retentor esquerdo', 'puller', 0, 'forkL', 14, 'Keeps the oil inside the fork leg.', 'Segura o óleo dentro da bengala.');
p('topclamp', 'Top fork clamp', 'Mesa superior', 'big', 103, 'bars', 130, 'Aluminium clamp that holds the fork legs and the handlebar.', 'Peça de alumínio que segura as bengalas e o guidão.', { paint: METAL });
p('stem', 'Lower clamp and steering stem', 'Mesa inferior', 'big', 25, 'topclamp forkL forkR lamp', 170, 'The whole front end turns on this shaft.', 'A frente inteira da moto gira neste eixo.');
p('hbearing', 'Steering bearings', 'Rolamentos de direção', 'puller', 0, 'stem', 40, 'If they are worn, you feel a notch when turning the bar.', 'Quando gastos, você sente um degrau ao virar o guidão.');

g('rear');
p('raxle', 'Rear axle', 'Eixo traseiro', 'big', 88, '', 38, 'Loosen it to set the chain slack or take the wheel off.', 'Solte-o para regular a folga da corrente ou tirar a roda.');
p('chain', 'Drive chain', 'Corrente', 'pliers', 0, 'cguide', 160, 'Size 525 with O-ring seals. Clean and oil it often.', 'Medida 525, com retentores O-ring. Limpe e lubrifique sempre.', { paint: ['#b4b8bd', '#c79a35', '#1c1d20'] });
p('rwheel', 'Rear wheel', 'Roda traseira', 'hand', 0, 'raxle chain', 620, '17-inch cast aluminium wheel, 5.5 inches wide.', 'Roda de liga leve aro 17, com 5.5 polegadas de largura.', { paint: METAL });
p('rbearing', 'Rear wheel bearings', 'Rolamentos traseiros', 'puller', 0, 'rwheel rdisc', 32, 'Worn ones let the wheel move from side to side.', 'Quando gastos, a roda balança para os lados.');
p('rtyre', 'Rear tyre', 'Pneu traseiro', 'levers', 0, 'rwheel', 340, '180/55 ZR17 sport tyre. Wears about twice as fast as the front.', 'Pneu esportivo 180/55 ZR17. Gasta cerca de duas vezes mais rápido que o dianteiro.', { opts: [o('std', 'Standard', 'For the road'), o('sport', 'Sport tyre', 'More grip when dry', { grip: 2 })] });
p('rsprocket', 'Rear sprocket', 'Coroa', 'big', 108, 'rwheel', 58, '45 teeth as standard. More teeth: stronger pull, lower top speed.', 'Original com 45 dentes. Mais dentes: mais força e menos velocidade final.', { opts: [o('std', '45 teeth', 'Standard'), o('t42', '42 teeth', 'Calmer on the highway', { rear: 42 }), o('t47', '47 teeth', 'Strong pull, lower top speed', { rear: 47 })] });
p('cush', 'Wheel damper rubbers', 'Borrachas da coroa', 'hand', 0, 'rsprocket', 24, 'Rubber blocks between the sprocket and the wheel. They soften every pull of the chain.', 'Blocos de borracha entre a coroa e a roda. Amaciam cada puxão da corrente.');
p('cguide', 'Chain guard', 'Protetor da corrente', 'small', 10, '', 28, 'Keeps clothes and feet away from the chain.', 'Mantém roupas e pés longe da corrente.');
p('link', 'Pro-Link linkage', 'Link da suspensão', 'big', 44, 'rwheel', 140, 'Makes the shock get firmer as the wheel moves up.', 'Faz o amortecedor ficar mais firme conforme a roda sobe.');
p('shock', 'Rear shock', 'Amortecedor', 'big', 44, 'link battery', 520, 'One spring and damper behind the engine. The SP version uses a golden Öhlins TTX36.', 'Uma mola com amortecedor atrás do motor. A versão SP usa um Öhlins TTX36 dourado.', { opts: [o('std', 'Standard', 'Showa, 139 mm of wheel travel'), o('ohlins', 'Öhlins TTX36', 'From the SP version', { susp: 3 })] });
p('swing', 'Swingarm', 'Balança', 'big', 93, 'rwheel link shock rcaliper cguide hangR hangL', 540, 'Hollow aluminium. Holds the rear wheel and pivots behind the engine.', 'De alumínio, oca por dentro. Segura a roda traseira e gira num eixo atrás do motor.', { paint: METAL });

g('brakes');
p('fmaster', 'Front master cylinder', 'Cilindro mestre dianteiro', 'small', 12, 'blever mirrorR', 110, 'Turns lever force into fluid pressure.', 'Transforma a força da manete em pressão no fluido.');
p('fhose', 'Front brake hoses', 'Mangueiras dianteiras', 'small', 34, '', 42, 'One hose for each caliper. Remove them and you must bleed out the air.', 'Uma mangueira para cada pinça. Se tirar, precisa sangrar o ar depois.', { paint: ['#17181a', '#b4b8bd', '#d3121f'] });
p('fcaliper', 'Right front caliper', 'Pinça dianteira direita', 'small', 45, '', 290, 'Four pistons squeeze the pads. It is bolted from behind, straight at the wheel, so it does not bend.', 'Quatro pistões apertam as pastilhas. É presa por trás, na direção da roda, por isso não entorta.', { opts: [o('std', 'Standard', 'Nissin, four pistons'), o('sp', 'Brembo Stylema', 'From the SP version', { brake: 1 })], paint: ['#1c1d20', '#c79a35', '#b01822', '#d3d6d9'] });
p('fcalL', 'Left front caliper', 'Pinça dianteira esquerda', 'small', 45, '', 290, 'The second caliper. Both work at the same time.', 'A segunda pinça. As duas trabalham ao mesmo tempo.', { opts: [o('std', 'Standard', 'Nissin, four pistons'), o('sp', 'Brembo Stylema', 'From the SP version', { brake: 1 })], paint: ['#1c1d20', '#c79a35', '#b01822', '#d3d6d9'] });
p('fpads', 'Right front pads', 'Pastilhas dianteiras direitas', 'allen', 17, 'fcaliper', 34, 'Change them before the material gets below about 1 mm.', 'Troque antes de o material ficar com menos de 1 mm, mais ou menos.', { opts: [o('std', 'Standard', 'Organic, quiet'), o('sint', 'Sintered', 'Strong when wet', { brake: 1 })] });
p('fpadsL', 'Left front pads', 'Pastilhas dianteiras esquerdas', 'allen', 17, 'fcalL', 34, 'Always change both sides together.', 'Troque sempre os dois lados juntos.', { opts: [o('std', 'Standard', 'Organic, quiet'), o('sint', 'Sintered', 'Strong when wet', { brake: 1 })] });
p('fdisc', 'Right front disc', 'Disco dianteiro direito', 'allen', 20, 'fwheel', 170, '310 mm. The outer ring floats on small pins, so it can grow when it is hot.', '310 mm. O anel de fora flutua em pequenos pinos e pode dilatar quando esquenta.');
p('fdiscL', 'Left front disc', 'Disco dianteiro esquerdo', 'allen', 20, 'fwheel', 170, 'Two discs stop 211 kg better than one.', 'Dois discos seguram 211 kg melhor do que um.');
p('rmaster', 'Rear master cylinder', 'Cilindro mestre traseiro', 'small', 12, 'rhose', 95, 'Worked by the foot pedal.', 'Acionado pelo pedal.');
p('rhose', 'Rear brake hose', 'Mangueira traseira', 'small', 34, '', 36, 'Runs along the swingarm to the rear caliper.', 'Passa pela balança até a pinça traseira.', { paint: ['#17181a', '#b4b8bd', '#d3121f'] });
p('rcaliper', 'Rear brake caliper', 'Pinça traseira', 'small', 30, 'rwheel rhose', 130, 'Single piston. Slides on two pins.', 'Um pistão só. Desliza sobre dois pinos.', { paint: ['#1c1d20', '#c79a35', '#b01822', '#d3d6d9'] });
p('rpads', 'Rear brake pads', 'Pastilhas traseiras', 'allen', 17, 'rcaliper', 30, 'They last longer than the front ones, because the front brake does most of the work.', 'Duram mais que as da frente, porque o freio dianteiro faz a maior parte do trabalho.', { opts: [o('std', 'Standard', 'Organic, quiet'), o('sint', 'Sintered', 'Strong when wet', { brake: 1 })] });
p('rdisc', 'Rear brake disc', 'Disco traseiro', 'allen', 20, 'rwheel', 85, '240 mm disc with a wavy edge.', 'Disco de 240 mm com borda ondulada.');
p('pedal', 'Brake pedal', 'Pedal de freio', 'small', 26, '', 46, 'Your right foot pushes the rear master cylinder with it.', 'O pé direito empurra o cilindro mestre traseiro por aqui.');

g('top');
p('plug', 'Spark plugs', 'Velas', 'plug', 16, 'coil', 72, 'Four, one for each cylinder. Light brown means the engine burns well.', 'Quatro, uma para cada cilindro. Marrom-claro quer dizer que o motor queima bem.', { opts: [o('std', 'Standard', 'Nickel'), o('iri', 'Iridium', 'Lasts longer, starts easier', { hp: .2 })] });
p('hcover', 'Cylinder head cover', 'Tampa do cabeçote', 'small', 10, 'tank plug', 95, 'Lift it to reach the two camshafts.', 'Tire para chegar aos dois comandos.', { paint: CASE });
p('tensioner', 'Cam chain tensioner', 'Tensor da corrente de comando', 'small', 12, '', 55, 'Keeps the cam chain tight. A weak one rattles on a cold start.', 'Mantém a corrente de comando esticada. Quando fraco, bate na partida a frio.');
p('cam', 'Intake camshaft', 'Comando de admissão', 'small', 12, 'hcover tensioner', 190, 'Opens the eight intake valves. Turns once for every two turns of the crankshaft.', 'Abre as oito válvulas de admissão. Dá uma volta a cada duas do virabrequim.', { opts: [o('std', 'Standard', 'Smooth from low revs'), o('hot', 'Race cam', 'More power high up, less low down', { hp: 6, rev: 400 })] });
p('camx', 'Exhaust camshaft', 'Comando de escape', 'small', 12, 'hcover tensioner', 190, 'Opens the eight exhaust valves.', 'Abre as oito válvulas de escape.', { opts: [o('std', 'Standard', 'Smooth from low revs'), o('hot', 'Race cam', 'More power high up, less low down', { hp: 5, rev: 200 })] });
p('rockers', 'Buckets and shims', 'Tuchos e pastilhas', 'hand', 0, 'cam camx', 240, 'Sixteen small steel cups between the cams and the valves. A thin shim in each one sets the clearance.', 'Dezesseis copinhos de aço entre os comandos e as válvulas. Uma pastilha fina em cada um ajusta a folga.');
p('head', 'Cylinder head', 'Cabeçote', 'big', 40, 'rockers header tbody thermo', 1450, 'Sixteen valves breathe through it, four for each cylinder.', 'O motor respira por aqui, com dezesseis válvulas: quatro para cada cilindro.', { opts: [S, o('port', 'Ported', 'Smoother channels', { hp: 5 })] });
p('valves', 'Valves and springs', 'Válvulas e molas', 'puller', 0, 'head', 480, 'Eight let the mixture in and eight let the gas out. At 11,000 rpm each one opens 92 times a second.', 'Oito deixam a mistura entrar e oito deixam o gás sair. A 11.000 rpm cada uma abre 92 vezes por segundo.');
p('gasket', 'Head gasket', 'Junta do cabeçote', 'hand', 0, 'head', 38, 'Seals the burning gas, the oil and the water. Always fit a new one.', 'Veda os gases, o óleo e a água. Use sempre uma nova.');
p('cylinder', 'Cylinder block', 'Bloco de cilindros', 'small', 12, 'gasket', 760, 'Four holes of 76 mm in one row, with water around them. In the real engine this block and the upper crankcase are one piece.', 'Quatro furos de 76 mm em linha, com água em volta. No motor real este bloco e a carcaça superior são uma peça só.');
p('piston', 'Pistons', 'Pistões', 'pliers', 0, 'cylinder', 380, 'Four pistons that move 55.1 mm. The two outer ones go up while the two inner ones go down. Total: 1000 cc.', 'Quatro pistões que andam 55.1 mm. Os dois de fora sobem enquanto os dois de dentro descem. No total: 1000 cc.', { opts: [o('std', 'Standard', '11.7:1 compression'), o('hc', 'High compression', '13:1, needs good fuel', { hp: 7 })] });
p('rings', 'Piston rings', 'Anéis dos pistões', 'hand', 0, 'piston', 60, 'Seal the gas above and the oil below. Worn rings make blue smoke.', 'Vedam o gás em cima e o óleo embaixo. Anéis gastos fazem fumaça azul.');

g('bottom');
p('drain', 'Oil drain bolt', 'Bujão do óleo', 'big', 30, '', 7, 'Take it out and the old oil runs into the pan.', 'Tire e o óleo velho escorre para a bandeja.');
p('ofilter', 'Oil filter', 'Filtro de óleo', 'puller', 0, 'drain', 14, 'Metal can at the front, on the right side. New one with the oil.', 'Latinha de metal na frente, do lado direito. Troque junto com o óleo.');
p('rcover', 'Clutch cover', 'Tampa da embreagem', 'small', 12, 'drain ccable', 140, 'Right side of the engine. Clutch, oil pump and primary gear are behind it.', 'Lado direito do motor. Atrás dela ficam a embreagem, a bomba de óleo e a engrenagem primária.', { paint: CASE });
p('plates', 'Clutch plates', 'Discos de embreagem', 'small', 12, 'rcover', 98, 'Friction and steel plates in a stack. Ramps squeeze them when you accelerate and let them slip a little when you brake with the engine.', 'Uma pilha de discos de fricção e de aço. Rampas apertam os discos quando você acelera e deixam patinar um pouco quando você reduz.', { opts: [S, o('race', 'Heavy duty', 'Stiffer springs', { tough: 1 })] });
p('basket', 'Clutch basket', 'Campana', 'big', 108, 'plates', 190, 'Driven by the crankshaft gear. Holds the plates.', 'Girada pela engrenagem do virabrequim. Segura os discos.');
p('oilpump', 'Oil pump', 'Bomba de óleo', 'screw', 8, 'basket', 105, 'Sends oil to the crankshaft and camshafts.', 'Manda óleo para o virabrequim e para os comandos.');
p('pgear', 'Primary gear', 'Engrenagem primária', 'big', 108, 'basket', 62, 'Takes power from the crankshaft to the clutch.', 'Leva a força do virabrequim para a embreagem.');
p('caseR', 'Upper crankcase', 'Carcaça superior', 'small', 12, 'mounts oilpump pgear piston camchain startgear fsprocket starter wpump', 380, 'Lift it off to reach the gearbox.', 'Tire para chegar ao câmbio.');
p('drum', 'Shift drum', 'Tambor seletor', 'hand', 0, 'caseR', 92, 'Its grooves move the shift forks when you press the gear pedal.', 'Os canais dele movem os garfos quando você pisa no pedal de câmbio.');
p('forks', 'Shift forks', 'Garfos seletores', 'hand', 0, 'drum', 72, 'Slide the gears along the shafts. A bent fork makes the bike jump out of gear.', 'Empurram as engrenagens pelos eixos. Com um garfo torto, a marcha escapa.');
p('main', 'Gearbox input shaft', 'Eixo primário', 'hand', 0, 'forks', 180, 'Turns with the clutch. Six gears.', 'Gira com a embreagem. Seis marchas.');
p('counter', 'Gearbox output shaft', 'Eixo secundário', 'hand', 0, 'forks', 190, 'Carries the front sprocket on its left end.', 'Leva o pinhão na ponta esquerda.');
p('crank', 'Crankshaft and rods', 'Virabrequim e bielas', 'puller', 0, 'main counter', 1100, 'Four crank pins. Every half turn one cylinder fires, always in the order 1, 2, 4, 3. That is why it feels so smooth.', 'Quatro colos. A cada meia volta um cilindro explode, sempre na ordem 1, 2, 4, 3. Por isso ele gira tão liso.');
p('caseL', 'Lower crankcase', 'Carcaça inferior', 'hand', 0, 'crank', 360, 'The base of the engine. The oil collects here.', 'A base do motor. O óleo se junta aqui.');
p('mounts', 'Engine mount bolts', 'Parafusos do motor', 'big', 54, 'header', 30, 'Long bolts that fix the engine in the frame. The engine makes the frame stiffer.', 'Parafusos longos que prendem o motor no quadro. O motor ajuda a deixar o quadro firme.');

g('left');
p('shifter', 'Gear pedal', 'Pedal de câmbio', 'small', 12, '', 60, 'One down, five up. On the SP version a sensor on the rod changes gear without the clutch.', 'Uma para baixo, cinco para cima. Na versão SP um sensor na haste troca a marcha sem embreagem.');
p('scover', 'Front sprocket cover', 'Tampa do pinhão', 'small', 10, 'shifter', 28, 'Keeps your boot away from the chain.', 'Mantém a bota longe da corrente.');
p('fsprocket', 'Front sprocket', 'Pinhão', 'small', 54, 'scover chain', 28, '15 teeth as standard. One tooth here is worth three at the back.', 'Original com 15 dentes. Um dente aqui vale três atrás.', { opts: [o('std', '15 teeth', 'Standard'), o('t14', '14 teeth', 'Strong pull, lower top speed', { front: 14 }), o('t16', '16 teeth', 'Calmer and faster', { front: 16 })] });
p('lcover', 'Generator cover', 'Tampa do estator', 'small', 12, '', 130, 'Left side of the engine. The stator is screwed inside it.', 'Lado esquerdo do motor. O estator é parafusado dentro dela.', { paint: CASE });
p('stator', 'Stator', 'Estator', 'allen', 10, 'lcover', 160, 'Copper coils that make electricity as the magnets spin around them.', 'Bobinas de cobre que geram eletricidade quando os ímãs giram em volta.');
p('flywheel', 'Flywheel', 'Volante do motor', 'puller', 0, 'lcover', 210, 'Magnets inside, weight outside. Keeps the engine turning between power strokes.', 'Ímãs por dentro, peso por fora. Mantém o motor girando entre uma explosão e outra.', { opts: [S, o('light', 'Lightened', 'Revs up faster, stalls easier', { snap: 1, kg: -.4 })] });
p('startgear', 'Starter gear', 'Engrenagem de partida', 'hand', 0, 'flywheel', 78, 'A one-way clutch: the starter turns the engine, never the other way round.', 'Embreagem de um sentido só: o motor de partida gira o motor, nunca o contrário.');
p('camchain', 'Cam chain', 'Corrente de comando', 'hand', 0, 'pgear cam camx', 46, 'Quiet chain that links the crankshaft to both camshafts.', 'Corrente silenciosa que liga o virabrequim aos dois comandos.');

g('cool');
p('radR', 'Right radiator cover', 'Tampa do radiador direita', 'small', 5, 'shroudR', 55, 'Guides air through the radiator.', 'Leva o ar para dentro do radiador.', { paint: PAINT });
p('radL', 'Left radiator cover', 'Tampa do radiador esquerda', 'small', 5, 'shroudL', 55, 'Guides air through the radiator.', 'Leva o ar para dentro do radiador.', { paint: PAINT });
p('hoses', 'Coolant hoses', 'Mangueiras do radiador', 'screw', 3, 'radR radL', 48, 'Carry hot water to the radiator and cool water back.', 'Levam a água quente ao radiador e trazem a água fria de volta.');
p('radiator', 'Radiator', 'Radiador', 'small', 10, 'hoses', 260, 'Thin tubes and fins. The wind cools the water inside.', 'Tubos finos e aletas. O vento esfria a água que passa dentro.');
p('fan', 'Radiator fan', 'Ventoinha', 'small', 5, 'radiator', 120, 'Turns on in slow traffic, when there is no wind.', 'Liga no trânsito lento, quando não há vento.');
p('thermo', 'Thermostat', 'Válvula termostática', 'small', 10, 'hoses', 42, 'Stays closed while the engine is cold, so it warms up fast.', 'Fica fechada com o motor frio, para ele esquentar rápido.');
p('wpump', 'Water pump', "Bomba d'água", 'small', 12, 'hoses', 135, 'Pushes 2.65 litres of coolant around the engine. It sits low on the left side.', 'Empurra 2,65 litros de água pelo motor. Fica embaixo, do lado esquerdo.');

g('air');
p('afilter', 'Air filter', 'Filtro de ar', 'screw', 2, 'tank', 48, 'Folded paper on top of the airbox. You must take the tank off to change it.', 'Papel dobrado em cima da caixa de ar. Precisa tirar o tanque para trocar.', { opts: [o('std', 'Standard', 'Paper'), o('flow', 'High flow', 'Breathes more freely', { hp: 2 }, { mat: 'blue' })] });
p('airbox', 'Airbox', 'Caixa de ar', 'small', 5, 'tank afilter', 110, 'Clean, calm air waits here for the engine.', 'Guarda ar limpo e calmo para o motor.');
p('tbody', 'Throttle bodies and injectors', 'Corpos de injeção', 'small', 12, 'airbox', 760, 'Four flaps, one for each cylinder, with an injector each. A small motor opens them.', 'Quatro borboletas, uma para cada cilindro, cada uma com seu bico injetor. Um motorzinho abre todas.');
p('fpump', 'Fuel pump', 'Bomba de combustível', 'small', 12, 'tank', 190, 'Pushes fuel to the injectors under pressure.', 'Empurra a gasolina sob pressão até os bicos injetores.');
p('muffler', 'Muffler', 'Escapamento', 'small', 22, '', 560, 'Keeps the noise down. It points up on the right side.', 'Abafa o barulho. Fica apontado para cima, do lado direito.', { opts: [o('std', 'Standard', 'Quiet'), o('race', 'Race pipe', 'Louder, 3 kg lighter', { hp: 4, kg: -3, loud: 1 }, { mat: 'blue' })] });
p('header', 'Exhaust pipes', 'Curvas do escape', 'small', 18, 'muffler', 540, 'Four pipes leave the head, become two and then one. The catalyst under the engine cleans the gas.', 'Quatro canos saem do cabeçote, viram dois e depois um. O catalisador embaixo do motor limpa o gás.', { opts: [o('std', 'Standard', 'Steel'), o('ti', 'Titanium', 'Lighter, wider', { hp: 3, kg: -1 }, { mat: 'blue' })] });

g('elec');
p('battery', 'Battery', 'Bateria', 'screw', 2, 'seat', 90, '12 volts, 6 Ah. A flat battery stops everything.', '12 volts, 6 Ah. Bateria fraca para tudo.', { opts: [S, o('li', 'Lithium', '1.2 kg lighter', { kg: -1.2 })] });
p('ecu', 'Engine computer (ECU)', 'Módulo ECU', 'small', 5, 'seat2', 420, 'Decides how much fuel to spray and when to spark.', 'Decide quanta gasolina injetar e quando soltar a faísca.', { opts: [o('std', 'Standard map', ''), o('map', 'Sport map', 'Sharper fuelling', { hp: 4, rev: 200 })] });
p('reg', 'Regulator', 'Regulador retificador', 'small', 10, '', 98, 'Turns the current of the stator into steady 14 volts for the battery.', 'Transforma a corrente do estator em 14 volts estáveis para a bateria.');
p('coil', 'Ignition coils', 'Bobinas de ignição', 'hand', 0, 'airbox', 88, 'One coil on top of each spark plug. They raise 12 volts to thousands.', 'Uma bobina em cima de cada vela. Elas sobem de 12 volts para milhares.');
p('lamp', 'Headlights', 'Faróis', 'small', 5, 'plate', 520, 'Two LED lights with a thin bright line on top, like eyebrows.', 'Dois faróis de LED com uma linha fina e brilhante em cima, como sobrancelhas.');
p('starter', 'Starter motor', 'Motor de partida', 'small', 12, '', 180, 'Turns the engine over when you press the button.', 'Gira o motor quando você aperta o botão.');
p('harness', 'Wiring harness', 'Chicote elétrico', 'hand', 0, 'tank coil ecu battery reg lamp', 320, 'All the wires of the bike in one bundle.', 'Todos os fios da moto num feixe só.');

g('frame');
p('pegR', 'Right footpeg', 'Pedaleira direita', 'pliers', 0, '', 28, 'Metal bar with a rubber top that keeps vibration away.', 'Barra de metal com borracha em cima, que corta a vibração.');
p('pegL', 'Left footpeg', 'Pedaleira esquerda', 'pliers', 0, '', 28, 'It folds up when it touches the ground in a curve.', 'Dobra para cima quando toca o chão na curva.');
p('hangR', 'Right footpeg bracket', 'Suporte da pedaleira direita', 'allen', 27, 'pegR pedal rmaster', 95, 'Aluminium plate that holds the footpeg and the brake pedal.', 'Placa de alumínio que segura a pedaleira e o pedal de freio.', { paint: METAL });
p('hangL', 'Left footpeg bracket', 'Suporte da pedaleira esquerda', 'allen', 27, 'pegL shifter', 95, 'Aluminium plate that holds the footpeg and the gear pedal.', 'Placa de alumínio que segura a pedaleira e o pedal de câmbio.', { paint: METAL });
p('sstand', 'Side stand', 'Cavalete lateral', 'big', 40, '', 52, 'Always check that it is up before you ride.', 'Confira sempre se está recolhido antes de andar.');
p('frame', 'Frame', 'Quadro', null, 0, '', 0, 'Two steel beams that go around the engine. Everything else hangs from it, so it stays on the stand.', 'Duas vigas de aço que passam em volta do motor. Tudo fica preso nele, por isso ele não sai do suporte.', { fixed: 1, paint: ['#1b1c1f', '#b3b6ba', '#b01822', '#2b63c9'] });
export const PARTS = P;

export const ADJ = [
  { id: 'slack', part: 'chain', name: 'Chain slack', unit: 'mm', min: 10, max: 100, step: 1, std: 60, ok: [58, 63], tip: 'Set with the rear axle adjusters. Too tight wears the bearings, too loose can throw the chain.' },
  { id: 'psiF', part: 'ftyre', name: 'Front tyre pressure', unit: 'psi', min: 0, max: 50, step: 1, std: 36, ok: [34, 38], tip: 'Too low makes the bike heavy to turn and heats the tyre.' },
  { id: 'psiR', part: 'rtyre', name: 'Rear tyre pressure', unit: 'psi', min: 0, max: 50, step: 1, std: 42, ok: [40, 44], tip: 'Too low makes the bike heavy to turn and heats the tyre.' },
  { id: 'vin', part: 'rockers', name: 'Intake valve clearance', unit: 'mm', min: .02, max: .5, step: .01, std: .16, ok: [.13, .19], tip: 'Set with the engine cold and the head cover off.', open: 'hcover' },
  { id: 'vex', part: 'rockers', name: 'Exhaust valve clearance', unit: 'mm', min: .02, max: .6, step: .01, std: .3, ok: [.27, .33], tip: 'Bigger than the intake side because this side runs hotter.', open: 'hcover' },
  { id: 'gap', part: 'plug', name: 'Spark plug gap', unit: 'mm', min: .3, max: 1.5, step: .05, std: .85, ok: [.8, .9], tip: 'Measured with a feeler gauge, plug in your hand.', off: 'plug' },
  { id: 'play', part: 'ccable', name: 'Clutch lever free play', unit: 'mm', min: 0, max: 40, step: 1, std: 15, ok: [10, 20], tip: 'No free play makes the clutch slip. Too much makes it drag.' },
  { id: 'idle', part: 'tbody', name: 'Idle speed', unit: 'rpm', min: 700, max: 2600, step: 50, std: 1200, ok: [1100, 1300], tip: 'Too low and the engine stalls.' },
  { id: 'oil', part: 'drain', name: 'Engine oil', unit: 'ml', min: 0, max: 3800, step: 50, std: 2800, ok: [2600, 3000], tip: 'Pour in fresh oil with the drain bolt fitted.' },
  { id: 'cool', part: 'radiator', name: 'Coolant', unit: '%', min: 0, max: 100, step: 5, std: 100, ok: [90, 100], tip: 'Fill it only when the engine is cold.' },
  { id: 'preload', part: 'shock', name: 'Shock spring preload', unit: 'turns', min: 1, max: 7, step: 1, std: 3, ok: [1, 7], tip: 'More for a heavier rider or a passenger.' },
  { id: 'airF', part: 'fcaliper', name: 'Air in front brakes', unit: '%', min: 0, max: 100, step: 5, std: 0, ok: [0, 5], tip: 'Bleed the brake until no bubbles come out.', bleed: 1 },
  { id: 'airR', part: 'rcaliper', name: 'Air in rear brake', unit: '%', min: 0, max: 100, step: 5, std: 0, ok: [0, 5], tip: 'Bleed the brake until no bubbles come out.', bleed: 1 },
];
// 147 cv at 11,000 rpm and 10.3 kgf.m at 9,000 rpm are the numbers of the bike sold in Brazil.
export const SPEC = { hp: 147, kg: 211, R: .315, drag: .32, front: 15, rear: 45, inertia: .05, cap: 230, twin: 1, ph: [0, 1.5, .5, 1], led: 1, lim: 11900, red: 12000, max: { hp: 210, top: 290, kg: 250 }, run: ['radiator', 'hoses', 'wpump', 'thermo'],
  curve: [[0, 20], [1500, 60], [3000, 78], [4500, 85], [6000, 91], [7500, 97], [9000, 101], [10000, 98.5], [11000, 93.9], [11800, 84], [12400, 40], [13000, 0]],
  plastics: ['tank', 'shroudR', 'shroudL', 'sideR', 'sideL', 'plate', 'tailR', 'tailL', 'ffender', 'radR', 'radL'], stand: 'pivot',
  about: 'This bike is modelled on the Honda CB 1000 Hornet sold in Brazil from 2026: 1000 cc, four cylinders of 76 × 55.1 mm, 147 cv, 211 kg. Gears, sprockets, chain slack, tyre pressures, plug gap, idle speed and the amount of oil follow the owner’s manual. Torque values, valve clearance and the place of some hidden parts are game values. For a real bike, use the owner’s manual. This is a fan project, not made by Honda.' };
