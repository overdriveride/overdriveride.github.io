# Mona Lisa Overdrive: Real

A second version of [Mona Lisa Overdrive](https://overdriveride.github.io), the 3D motorbike chase, with
photoreal models made in Tripo 3D and a realistic, Matrix-style road and city. The original game is a
separate project and is not changed by this one.

**Play:** https://overdriveride.github.io/real/ (the ride) and https://overdriveride.github.io/real/fight.html (The Fight), or open `index.html` (the ride) or `fight.html` (The Fight) in a browser (nothing to install, no server needed). It takes a few seconds to load.
The keys are the original's: ← → ↑ ↓ to ride, `v` for the view, `c` shows the rest.

| What is new | Where |
|---|---|
| The models: bike with rider and passenger, police car, federal SUV, supercar, four kinds of traffic car, lorry, subway train, drum, barricade | `models/*.js`, drawn by `js/tripo3d.js` |
| Wet asphalt with reflections, worn paint, lamps, barriers, sound walls, signs, buildings, clouds, code rain | `js/chase3d.js` (`FILM`, `film_ground`, `build_street`) |
| The green film look | `js/gl.js` (`u_film`) |
| The street is sent to the graphics card once, not every frame | `js/chase3d.js` (`keep_street`) |
| The picture gets less sharp by itself when a computer cannot keep up | `js/chase3d.js` (`pace`) |
| The other worlds: Moon, Mars, Ponyland, and Bosch's Paradise, Garden and Hell, with their own skies, ground, light, buildings and creatures | `models/stages/*.js`, `js/stages3d.js`; the ground in `js/chase3d.js` (`stage_ground`) |
| The jumpers of the black cars (the ninja of The Fight) | `js/stages3d.js` (`build_jumper`) |
| The Fight: sixteen fighters, three outfits each (six of them new: Wing Chun, Sumo, Mixed Martial Arts, Lucha Libre, Krav Maga, Eskrima) | `models/fighters/*.js`, `js/fightreal.js`, `js/fightnew.js` |
| The Fight: all the fighters on one screen (`f`, or click a name), and the Cup, a knock-out of all sixteen (`k`) | `js/fightcup.js`, `models/portraits.js` |
| The Fight: seven arenas | `models/sets/*.js`, `js/fightsets.js` |
| The Fight: real movements for blows, blocks, blows taken, falls, runs, backflips, throws, flying kicks and getting up; feet that step instead of sliding | `models/motion.js`, `js/fightmotion.js` |
| The Fight: the bodies keep apart; blows end on the skin (`?merge`: as it was) | `js/fightapart.js` |
| The Fight: a computer that sees blows coming, guards, strikes back and follows up; four levels (`d` or the LEVEL button in the menu, or `?level=hard`) | `js/fightbrain.js` |
| The Fight: recorded blows, voices, blades, cloth and steps | `models/sounds.js`, `js/fightvoices.js` |
| The ride: the white Cadillac with its own health bar, nitro (`g`), combos, tricks in the air (kick keys: roll; U-turn key: backflip), a challenge with a star in every stage, photo mode (`h`) | `models/rogue.js`, `js/extras.js` |

A world's models are fetched one stage ahead and given back when it is left behind. On a slow graphics chip The
Fight draws plainer scenery by itself (`go_easy`). Without visit counts or a leaderboard.

To start at a stage: `index.html?stage=6` (6 Moon, 7 Mars, 8 Ponyland, 9 Paradise, 10 Garden, 11 Hell).
Pictures: `before-after-stages.jpg`, `before-after-fight.jpg`, `before-after-cadillac.jpg`, `before-after-movement.jpg`, `before-after-stunts.jpg`, `new-fighters.jpg`.

To compare: add `?plain` to the address for the old models. In The Fight, `?stiff` gives the old movements
and `?synth` the old sounds.

## Sounds

The recordings in The Fight are all in the public domain (CC0), from opengameart.org: 37 hits/punches, Male Grunt/Yelling sounds,
Female Hurt Grunts & Groans, Swishes Sound Pack, RPG Sound Pack, 20 Sword Sound Effects, Different steps on wood, stone, leaves,
gravel and mud, 100 CC0 SFX, 100 CC0 SFX #2. The drums, strings, music and the air of the arenas are made in code.
