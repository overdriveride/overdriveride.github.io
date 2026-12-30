# Moto workshop 300

A 3D mechanic game. Thirteen bikes and two car engines: the V12 of a Ferrari 812 Superfast of 2017 (74 parts), the 1600 air-cooled engine of a VW Kombi of 1986 (64 parts), an Agrale SXT 16.5 of 1985 (two-stroke), a Honda CB 450 TR of 1986 (115 parts), a Honda CB 1000 Hornet of 2026 (four cylinders, 124 parts), a Shineray SHI 175 (120 parts), a Honda XR 250 Tornado of 2008 (118 parts), a Yamaha YZ 125 of 1998 (two-stroke), a Dafra Kansas 150, a Honda CG 160 Titan of 2025/2026, a KTM 350 EXC-F of 2026, a Honda CRF 300F (108 parts), a Honda CRF 450R of 2012 (111 parts), a Honda CRF 450R of 2014 (111 parts) and a Honda CB 500X of 2014 (125 parts). Take them apart down to the crankshaft, repair customer bikes, change and paint parts, and run the engine with X-ray view.

Open it with `PLAY.cmd` (needs Node). The bike is drawn by code; there are no model files. The surroundings and floor are photos from Poly Haven (Autoshop 01, Concrete Floor Worn 001, CC0) in `img/`.

## Files

- `js/parts.js`: chooses the bike (button in the game, or `?moto=` with `crf`, `cb`, `r450`, `r12`, `ktm`, `cg`, `kan` or `yz` in the address).
- `js/parts-crf.js`, `js/parts-cb.js`: list of all parts (English and Portuguese names, tool, torque, what must come off first, options, colours) and the settings.
- `js/bike-crf.js`, `js/bike-cb.js` (chosen by `js/bike.js`): the 3D shape of every part, and how the moving parts move.
- `js/parts-X.js` and `js/bike-X.js` exist for each bike (X = `crf`, `cb`, `r450`, `r12`, `ktm`, `cg`, `kan`, `yz`).
- `js/fire.js`: fuel, air, spark, flame and burnt gas inside the cylinder ("Watch the combustion" in the engine panel). It depends only on the crank position. Simplified for learning: the glass channels, the injector position and the colours are drawings, not measurements.
- `js/shapes.js`: modelling tools and materials.
- `js/pt.js`: Brazilian Portuguese texts. New English texts need a line here; the PT/EN button is at the top.
- `js/work.js`: rules, wear, faults, jobs, performance. No graphics, so it can be tested alone.
- `js/engine.js`: engine simulation and sounds.
- `js/sound.js`: calculates how each engine sounds (no recordings).
- `js/stats.js`: anonymous visit counting with Umami, without cookies, only on the public page.
- `js/room.js`: workshop and light.
- `js/main.js`: screen, mouse, keys, camera, saved game (`moto300.v1` for the CRF `moto300.cb`, `.r450`, `.r12`, `.ktm`, `.cg`, `.kan` and `.yz` for the others, in the browser). Draws only when something changes, to save battery on phones.

## What is real and what is not

From published specifications: 294 cc, 77 x 63 mm, 9.3:1, 24.6 cv at 7,500 rpm, 25.4 Nm at 6,000 rpm, 14/50 teeth, 520 chain, 41 mm fork, 240 and 220 mm discs, tyres, wheelbase, rake, trail, weight.

CB 500X, from Honda press releases and Brazilian tests: 471 cc, 67 x 66.8 mm, 10.7:1, 50.4 cv at 8,500 rpm, 44.6 Nm at 7,000 rpm, 41 mm fork, 320 and 240 mm discs, tyres, wheelbase, rake, tank, weight, 60/55 W headlight. Its shape was measured from a factory side photo. Sprocket teeth and gear ratios of the CB are game values.

CRF 450R of 2012, from the Honda USA specification sheet and feature list: 449 cc, 96 x 62.1 mm, 12.0:1, five gears, 13/48 teeth, 48 mm KYB spring fork, steering damper, exhaust port on the left, one muffler, 1491 mm wheelbase, 27 deg 05 min rake, 238 lb (108 kg) ready to ride. Its shape was measured from the factory photo of the right side; the left side mirrors it. The same settings as on the 2014 bike are game values.

CRF 450R of 2014, from the Honda USA specification sheet: 449 cc, 96 x 62.1 mm, 12.5:1, Unicam with four valves, five gears, 13/48 teeth, 48 mm KYB air fork, 240 mm discs, tyres, 1491 mm wheelbase, 27 deg rake, 110 kg ready to ride. Its shape was measured from factory photos. Power, torque curve, gear ratios, oil amounts, clearances, air pressure and prices are game values.

KTM 350 EXC-F of 2026, from the KTM specification page and Cycle News: 349.7 cc, 88 x 57.5 mm, six gears, 42 mm throttle body, primary 24:72, hydraulic clutch, 48 mm fork, PDS shock without linkage, 260 and 220 mm discs, 26.1 deg rake, LED light, lithium battery, electric start, 106.8 kg without fuel. Its shape was measured from factory photos. The 14/52 teeth come from older years; power, gear ratios, oil amount and clearances are game values.

Game values, not for a real bike: tightening torques, gear ratios, tyre pressure, most settings, prices, top speed and acceleration.

CG 160 Titan of 2025/2026, from the Motoo specification sheet and an iCarros article about the engine: 162.7 cc, 57.3 x 63 mm, air-cooled, one intake and one exhaust valve, five gears, 14.7 cv with ethanol, 240 mm front disc with ABS and 220 mm rear disc, 33 mm fork, two rear shocks, 80/100-18 and 100/80-18 tyres, 1.31 m wheelbase, 14 litre tank, air filter on the right, camshaft that leaves through a side cover. Its shape was measured from the factory photo of the right side. The left side, sprocket teeth, gear ratios, compression, oil amount and clearances are game values.

Dafra Kansas 150 of about 2008 to 2011, from Motonline tests and the Carzin sheet: 149.5 cc, 62 x 49.5 mm, 13.1 cv at 8400 rpm, 1.13 kgf.m at 7100 rpm, five gears, 114 kg, 1400 mm wheelbase, 2.75-18 and 3.50-16 tyres, front disc on the left, rear drum, carburettor. Its shape was measured from a studio photo of the right side. Sprocket teeth, gear ratios, compression, oil amount, clearances and the place of the air filter and battery are game values. `SPEC.carb` switches the texts and the combustion view to a carburettor; `SPEC.topY` lowers the top end of a short-stroke engine; `SPEC.lowZ` picks the side from which the camera looks at the drain bolt.

Ferrari V12, type F140 GA, from the 812 Superfast of 2017 (`?moto=v12`): 6496 cc, 94 x 78 mm, 65 degrees, 800 cv at 8500 rpm, 718 Nm. Shape drawn from museum photos on Wikimedia Commons (used as reference only). Firing order 1-7-5-11-3-9-6-12-2-8-4-10 with steps of 65 and 55 degrees (`LATE` in parts-v12.js). `SPEC.banks` = cylinder places and phases of both rows, `SPEC.di` = direct injection; equal moving parts are instanced (`fleet`). Settings, weight, prices and inner shapes are game values. `js/bike-v12.js` is generated (F:\moto-work\newv12.txt + mkv12.mjs).

VW Kombi 1600 engine of 1986 (`?moto=kom`), alone on an engine stand: 1584 cc, 85.5 x 69 mm, 7.5:1, 52 cv at 4200 rpm, 11 kgf.m at 2600 rpm (Ficha Completa, 1985/86), firing order 1-4-3-2, two carburettors, points. `SPEC.motor` switches off everything that needs wheels, lamp or gears; `SPEC.flat` runs the combustion view once per bank. Shape drawn from photos; clearances, oil, weight and settings are game values. `js/bike-kom.js` is generated (F:\moto-work\newkom.txt + mkkom.mjs).

Agrale SXT 16.5 of 1985 (`?moto=sxt`), shape measured from photos of the bike in the Pastore Car Collection; numbers from Best Cars, Jornal da Moto and Motonline: 125 cc two-stroke, water-cooled, 16.5 cv, 1.72 kgf.m, six gears, separate oil pump and tank (`toil` setting), kick start, 11 litre tank, front disc, rear drum. Bore, stroke (56 x 50.6 mm) and the 2.75-21 tyre are those of its sister Cagiva SXT 125 (Bikez). Sources disagree about the launch (1983 or the end of 1984). Wheelbase, weight, gear ratios, sprockets, the 4.10-18 rear tyre, clearances, torque values and the place of the battery, oil tank and oil pump are game values. `js/bike-sxt.js` is made by a script from its own source and pieces of the YZ 125 and Tornado.

Honda CB 450 TR as sold in Brazil in 1986 (`?moto=c45`), from Motonline, Mobiauto, the Honda parts list of the CB 450 DX (PDF) and a Cycle World test of the CB450T: 447 cc, 75 x 50.6 mm, 9.1:1, three valves per cylinder with screw adjusters (0.10 and 0.14 mm), one camshaft, 360 degree crankshaft (both pistons move together, `SPEC.ph = [0, 1]`), two balancer shafts driven by chain, two carburettors, oil cooler, 43.3 cv at 8,500 rpm, 4.3 kgf.m at 6,500 rpm, six gears (2.857, 1.947, 1.545, 1.280, 1.074 from the tooth counts of the parts list), primary 2.96, 16/36 teeth, 1395 mm wheelbase, 3.60-19 and 4.10-18 tyres with tubes, one front disc on the left, rear drum, 17 litre tank, 178 kg dry, 2.5 litres of oil with the filter. Sources disagree about the rear brake of the TR (two say drum, one says disc); the game uses the drum. Its shape was measured from owners' photos of the CB 450 N and TR. Torque values, the sixth gear, tyre pressures, chain slack, the place of the air filter and battery and the middle position of the cam chain are game values. `js/bike-c45.js` is made by a script from its own source and pieces of the CB 500X and Kansas 150.

Honda CB 1000 Hornet as sold in Brazil from 2026 (`?moto=horn`), the first four-cylinder of the game. From the owner's manual of Honda (webom.hondamotopub.com, MLL250): 1000 cc, 76 x 55.1 mm, 11.7:1, six gears (2.285, 1.777, 1.500, 1.333, 1.137, 0.967), primary 1.717, 15/45 teeth, 1455 mm wheelbase, rake 25 degrees, trail 98 mm, 211 kg, 17 litre tank, 2.8 litres of oil with the filter, chain slack 58 to 63 mm, 36 and 42 psi, plug gap 0.8 to 0.9 mm, idle 1200 rpm, 120/70 and 180/55 ZR17 tyres. Power 147 cv at 11,000 rpm and 10.3 kgf.m at 9,000 rpm are the numbers of the Brazilian version. Firing order 1-2-4-3, one cylinder every half turn (`SPEC.ph`). Its shape was measured from Brazilian press photos. Torque values, valve clearance, the split between cylinder block and crankcase and the place of some hidden parts are game values. `js/bike-horn.js` is made from the CB 500X by a script.

Shineray SHI 175 with carburettor (`?moto=shi`), from the owner's manual of the maker (PDF of 2024 on shineray.com.br): 173.6 cc, 62 x 57.5 mm, 9.0:1, two valves, 14.2 cv at 8,000 rpm, 14 Nm at 6,500 rpm, five gears, 1365 mm wheelbase, 137.4 kg, 15 litre tank, 1.1 litres of oil with the drain bolt on the left side, valve clearance 0.06 to 0.08 mm, plug gap 0.6 to 0.7 mm, chain slack 15 to 20 mm, tyre pressures 26 and 28 psi, 90/90-19 and 110/90-17 tyres, 250 and 200 mm discs with CBS, top speed 110 km/h. The manual gives two idle speeds (1300 +-100 and 1500 +-150); the game uses the first. Its shape was measured from press photos. Torque values, gear ratios, sprocket teeth and the place of the battery, the shock and the airbox are game values.

Honda XR 250 Tornado of 2008 (`?moto=tor`), from Motonline, Bikez and Primus Motos: 249 cc, 73 x 59.5 mm, two camshafts, cylinder leaning 15 degrees, air cooling with oil cooler, 23.3 cv at 7,500 rpm, 2.42 kgf.m at 6,000 rpm, six gears, carburettor, 11.5 litre tank, 134 kg dry, 1427 mm wheelbase, 245 and 242 mm of travel, 240 mm front disc, 130 mm rear drum, 90/90-21 and 120/80-18 tyres. Valve clearance is set with shims. Its shape was measured from owners' photos. Torque values, gears 4 to 6, sprocket teeth, tyre pressures and the place of the air filter and battery are game values.

Yamaha YZ 125 of 1998, from Fix Your Dirt Bike tables, Cyclechaos and Mbike: 54 x 54.5 mm, six gears, 1443 mm wheelbase, 86.2 kg dry and 93.9 kg wet, 8 litre tank, premix 30:1, Mikuni TMX 36 carburettor, air screw 2 1/4 turns, plug gap 0.5 to 0.6 mm, 650 ml of gearbox oil at a change, 80/100-21 and 100/90-19 tyres. Its shape was measured from owners' photos on BikePics. Power, gear ratios, sprocket teeth, port timing and the idle speed are game values. `SPEC.two` switches rules, sound and the combustion view (`js/fire2.js`) to a two-stroke engine: one cycle per turn, no valves.

Fan project, not made or approved by Honda, KTM, Dafra or Yamaha. `vendor/` holds three.js (MIT licence).

The Brazilian CRF 300F has a 35 W headlight (Honda Brasil data sheet); the US version has none. The front follows a photo from motoo.com.br.
