# Moto workshop 300

A 3D mechanic game. Four bikes: a Honda CRF 300F (108 parts), a Honda CRF 450R of 2012 (111 parts), a Honda CRF 450R of 2014 (111 parts) and a Honda CB 500X of 2014 (125 parts). Take them apart down to the crankshaft, repair customer bikes, change and paint parts, and run the engine with X-ray view.

Open it with `PLAY.cmd` (needs Node). The bike is drawn by code; there are no model files. The surroundings and floor are photos from Poly Haven (Autoshop 01, Concrete Floor Worn 001, CC0) in `img/`.

## Files

- `js/parts.js`: chooses the bike (button in the game, or `?moto=crf` / `?moto=cb` in the address).
- `js/parts-crf.js`, `js/parts-cb.js`: list of all parts (English and Portuguese names, tool, torque, what must come off first, options, colours) and the settings.
- `js/bike-crf.js`, `js/bike-cb.js` (chosen by `js/bike.js`): the 3D shape of every part, and how the moving parts move.
- `js/shapes.js`: modelling tools and materials.
- `js/pt.js`: Brazilian Portuguese texts. New English texts need a line here; the PT/EN button is at the top.
- `js/work.js`: rules, wear, faults, jobs, performance. No graphics, so it can be tested alone.
- `js/engine.js`: engine simulation and sounds.
- `js/room.js`: workshop and light.
- `js/main.js`: screen, mouse, keys, camera, saved game (`moto300.v1` for the CRF and `moto300.cb` for the CB, in the browser). Draws only when something changes, to save battery on phones.

## What is real and what is not

From published specifications: 294 cc, 77 x 63 mm, 9.3:1, 24.6 cv at 7,500 rpm, 25.4 Nm at 6,000 rpm, 14/50 teeth, 520 chain, 41 mm fork, 240 and 220 mm discs, tyres, wheelbase, rake, trail, weight.

CB 500X, from Honda press releases and Brazilian tests: 471 cc, 67 x 66.8 mm, 10.7:1, 50.4 cv at 8,500 rpm, 44.6 Nm at 7,000 rpm, 41 mm fork, 320 and 240 mm discs, tyres, wheelbase, rake, tank, weight, 60/55 W headlight. Its shape was measured from a factory side photo. Sprocket teeth and gear ratios of the CB are game values.

CRF 450R of 2012, from the Honda USA specification sheet and feature list: 449 cc, 96 x 62.1 mm, 12.0:1, five gears, 13/48 teeth, 48 mm KYB spring fork, steering damper, exhaust port on the left, one muffler, 1491 mm wheelbase, 27 deg 05 min rake, 238 lb (108 kg) ready to ride. Its shape was measured from the factory photo of the right side; the left side mirrors it. The same settings as on the 2014 bike are game values.

CRF 450R of 2014, from the Honda USA specification sheet: 449 cc, 96 x 62.1 mm, 12.5:1, Unicam with four valves, five gears, 13/48 teeth, 48 mm KYB air fork, 240 mm discs, tyres, 1491 mm wheelbase, 27 deg rake, 110 kg ready to ride. Its shape was measured from factory photos. Power, torque curve, gear ratios, oil amounts, clearances, air pressure and prices are game values.

Game values, not for a real bike: tightening torques, gear ratios, tyre pressure, most settings, prices, top speed and acceleration.

Fan project, not made or approved by Honda. `vendor/` holds three.js (MIT licence).

The Brazilian CRF 300F has a 35 W headlight (Honda Brasil data sheet); the US version has none. The front follows a photo from motoo.com.br.
