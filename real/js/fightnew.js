"use strict";
// Six more fighters for The Fight: Wing Chun, Sumo, Mixed Martial Arts, Lucha Libre, Krav Maga and Eskrima. Each is
// a new entry in the tables the engine (fight.js) works from; what they look like is in models/fighters, how
// they move in fightmotion.js. A pose may name the movement that shows it best (clip).
(function () {
  const F = MR.fight, { stance, S_, A_, art, ARTS, ART_NAMES, ART_POWER, ART_AGGRESSION, LOOKS, WEAPONS, RUSH_NAMES, HIGH_KICK, COIL, LAUNCH, DODGE, BLOCK, BLOCK_2, SWEEP } = F;
  const { OUTFITS, ROLES } = MR.costumes;
  const Q = new URLSearchParams(typeof location === "undefined" ? "" : location.search);
  if (Q.has("plain")) return;                                 // (they have no neon bodies of their own)
  const pose = (clip, p) => Object.assign(stance(p), clip ? { clip } : null);
  WEAPONS.stick = 0.42;

  // Wing Chun: upright, elbows in, straight down the middle, one blow on top of the other
  const W_GUARD = stance({ lean: 0, fa: [70, 45], ba: [40, 95], fl: [16, 26], bl: [-16, 22], palm: 1 }), W_BOUNCE = stance({ lean: 1, fa: [72, 42], ba: [42, 92], fl: [18, 32], bl: [-14, 28], palm: 1 });
  const W_FIST = pose("chain1", { lean: 4, fa: [90, 0], ba: [50, 100], fl: [20, 28], bl: [-20, 18] }), W_FIST_2 = pose("chain2", { lean: 4, fa: [50, 100], ba: [90, 0], fl: [20, 28], bl: [-20, 18] });
  const W_PALM = pose("double", { lean: 10, fa: [90, 6], ba: [84, 10], fl: [35, 38], bl: [-32, 5], palm: 1 }), W_STOP = pose("front", { lean: -12, fa: [70, 60], ba: [50, 90], fl: [72, 0], bl: [-8, 12] });
  const W_TAN = stance({ lean: -4, fa: [100, 35], ba: [55, 90], fl: [16, 28], bl: [-20, 22], palm: 1 }), W_BONG = stance({ lean: 0, fa: [112, 80], ba: [60, 95], fl: [18, 30], bl: [-18, 24], palm: 1 });
  // Sumo: low, wide and heavy: shoves, slaps and a charge with the whole body
  const U_GUARD = stance({ lean: 18, fa: [70, 60], ba: [60, 70], fl: [58, 78], bl: [-26, 62], palm: 1 }), U_ROCK = stance({ lean: 22, fa: [74, 56], ba: [64, 66], fl: [62, 84], bl: [-22, 68], palm: 1 });
  const U_SHOVE = pose("shove", { lean: 20, fa: [92, 4], ba: [86, 8], fl: [60, 66], bl: [-44, 6], palm: 1 }), U_SLAP = pose("slap", { lean: 14, fa: [94, 20], ba: [50, 90], fl: [55, 66], bl: [-36, 20], palm: 1 });
  const U_CHARGE = pose("shove", { lean: 34, fa: [88, 10], ba: [84, 14], fl: [70, 70], bl: [-50, 4], palm: 1 }), U_STOMP_UP = stance({ lean: -14, fa: [40, 60], ba: [40, 60], fl: [112, 60], bl: [-8, 30], palm: 1 });
  const U_STOMP = pose("low", { lean: 4, fa: [50, 60], ba: [40, 60], fl: [64, 6], bl: [-14, 40], palm: 1 });
  // Mixed Martial Arts: some of everything
  const X_GUARD = stance({ lean: 9, fa: [62, 100], ba: [48, 112], fl: [22, 32], bl: [-24, 20] }), X_BOUNCE = stance({ lean: 11, fa: [64, 98], ba: [50, 110], fl: [26, 44], bl: [-20, 32] });
  const X_JAB = stance({ lean: 12, fa: [90, 0], ba: [48, 112], fl: [30, 32], bl: [-28, 10] }), X_OVER = pose("overhand", { lean: 24, fa: [45, 110], ba: [98, 18], fl: [40, 48], bl: [-34, 4] });
  const X_KNEE = stance({ lean: -10, fa: [70, 40], ba: [65, 45], fl: [112, 145], bl: [-5, 0] }), X_ROUND = pose("round", { lean: -34, fa: [40, 95], ba: [-40, 60], fl: [112, 4], bl: [-8, 6] });
  const X_LOW = stance({ lean: -20, fa: [60, 95], ba: [-30, 60], fl: [66, 6], bl: [-8, 8] });
  // Lucha Libre: runs, leaps and big blows from far away
  const L_GUARD = stance({ lean: 12, fa: [80, 50], ba: [55, 70], fl: [36, 48], bl: [-26, 30], palm: 1 }), L_BOUNCE = stance({ lean: 14, fa: [84, 46], ba: [60, 64], fl: [40, 58], bl: [-20, 42], palm: 1 });
  const L_CHOP = pose("chop", { lean: 6, fa: [96, 6], ba: [30, 80], fl: [32, 34], bl: [-32, 6], palm: 1 }), L_ARM = pose("lariat", { lean: 16, fa: [94, 10], ba: [-20, 60], fl: [52, 56], bl: [-42, 4] });
  const L_DROP_UP = stance({ lean: -30, fa: [60, 60], ba: [40, 60], fl: [105, 120], bl: [95, 125] }), L_DROP = pose("dropkick", { lean: -72, fa: [40, 40], ba: [30, 40], fl: [92, 0], bl: [84, 4] });
  // Krav Maga: short, hard and straight in
  const V_GUARD = stance({ lean: 7, fa: [72, 82], ba: [60, 92], fl: [24, 30], bl: [-26, 14], palm: 1 }), V_BOUNCE = stance({ lean: 8, fa: [74, 80], ba: [62, 90], fl: [26, 36], bl: [-24, 20], palm: 1 });
  const V_HAMMER = pose("hammer", { lean: 18, fa: [98, 16], ba: [60, 92], fl: [38, 42], bl: [-34, 4] }), V_PALM = pose("palm", { lean: 14, fa: [92, 4], ba: [60, 92], fl: [36, 38], bl: [-34, 4], palm: 1 });
  const V_ELBOW = stance({ lean: 18, fa: [98, 148], ba: [60, 92], fl: [40, 42], bl: [-34, 4] }), V_KNEE = stance({ lean: -8, fa: [62, 48], ba: [58, 50], fl: [104, 140], bl: [-6, 2] }), V_FRONT = pose("snap", { lean: -10, fa: [70, 80], ba: [50, 90], fl: [80, 0], bl: [-6, 6] });
  // Eskrima: a rattan stick, never still
  const E_GUARD = stance({ lean: 9, fa: [72, 82], ba: [48, 98], fl: [30, 40], bl: [-24, 24], blade: -10 }), E_BOUNCE = stance({ lean: 11, fa: [76, 76], ba: [50, 95], fl: [34, 50], bl: [-20, 34], blade: -4 });
  const E_WIND = stance({ lean: -2, fa: [140, 80], ba: [50, 100], fl: [28, 32], bl: [-28, 10], blade: 14 }), E_FORE = pose("stick1", { lean: 14, fa: [92, 10], ba: [50, 100], fl: [44, 50], bl: [-36, 4], blade: 4 });
  const E_LOW = pose("stick2", { lean: 20, fa: [58, 6], ba: [50, 100], fl: [48, 56], bl: [-38, 4], blade: 22 }), E_POKE = pose("jab", { lean: 14, fa: [88, 0], ba: [46, 104], fl: [44, 50], bl: [-38, 2], blade: 0 });
  const E_CROSS = stance({ lean: -4, fa: [112, 60], ba: [90, 80], fl: [26, 32], bl: [-28, 10], blade: -18 });

  const NEW = [
    art("Wing Chun", W_GUARD, W_BOUNCE, [W_TAN, W_BONG], DODGE, { aggr: 1.6, acro: 0.2, react: 0.85 }, [
      ["close", 3.5, [A_(W_FIST, { dx: 0.04, steps: 1 }), A_(W_FIST_2, { dx: 0.05, steps: 1, hit: "back" }), A_(W_FIST, { dx: 0.06, steps: 1 }), A_(W_FIST_2, { dx: 0.07, steps: 1, hit: "back" })]],
      ["close", 1.6, [A_(W_FIST, { dx: 0.05, steps: 2 })]],
      ["close", 2, [S_(W_TAN, { dx: 0, steps: 1 }), A_(W_PALM, { dx: 0.1, steps: 2, power: true })]],
      ["close", 1.6, [A_(W_STOP, { dx: 0.02, steps: 2, hit: "foot" })]],
      ["mid", 1.5, [S_(W_BONG, { dx: 0.18, steps: 2 }), A_(W_FIST, { dx: 0.3, steps: 2 })]]], { jumps: false }),
    art("Sumo", U_GUARD, U_ROCK, [U_GUARD, U_GUARD], U_ROCK, { aggr: 1.3, acro: 0, react: 0.6 }, [
      ["close", 3, [A_(U_SLAP, { dx: 0.05, steps: 2 })]],
      ["close", 2.4, [S_(U_ROCK, { dx: -0.03, steps: 2 }), A_(U_SHOVE, { dx: 0.14, steps: 2, power: true })]],
      ["close", 1, [S_(U_STOMP_UP, { dx: 0, steps: 3 }), A_(U_STOMP, { dx: 0.06, steps: 2, hit: "foot", power: true })]],
      ["mid", 2.2, [S_(U_ROCK, { dx: 0, steps: 3 }), A_(U_CHARGE, { dx: 0.5, steps: 3, power: true })]]], { jumps: false, reach: 0.5 }),
    art("Mixed Martial Arts", X_GUARD, X_BOUNCE, [BLOCK, BLOCK_2], DODGE, { aggr: 1.5, acro: 0.3, react: 0.6 }, [
      ["close", 3, [A_(X_JAB, { dx: 0.04, steps: 1 }), A_(X_OVER, { dx: 0.08, steps: 2, hit: "back", power: true })]],
      ["close", 1.6, [A_(X_JAB, { dx: 0.05, steps: 1 })]],
      ["close", 2, [A_(X_KNEE, { dx: 0.06, steps: 2, hit: "knee", power: true })]],
      ["close", 2, [A_(X_ROUND, { dx: 0.03, steps: 3, hit: "foot", power: true })]],
      ["close", 1.8, [A_(X_LOW, { dx: 0.02, steps: 2, hit: "foot" })]],
      ["mid", 1, [S_(X_BOUNCE, { dx: 0.15, steps: 2 }), S_(X_GUARD, { dx: 0.25, steps: 2 })]]], { jumps: false, leaps: true }),
    art("Lucha Libre", L_GUARD, L_BOUNCE, [BLOCK, BLOCK_2], DODGE, { aggr: 1.3, acro: 1.7, react: 0.45 }, [
      ["close", 2.4, [A_(L_CHOP, { dx: 0.05, steps: 2 })]],
      ["close", 2, [S_(L_BOUNCE, { dx: -0.04, steps: 2 }), A_(L_ARM, { dx: 0.14, steps: 2, power: true })]],
      ["close", 1.4, [A_(HIGH_KICK, { dx: 0.03, steps: 3, hit: "foot" })]],
      ["mid", 2.4, [S_(COIL, { dx: 0.05, steps: 2 }), S_(L_DROP_UP, { dx: 0.22, steps: 3, at: "air", y: 0.34 }), A_(L_DROP, { dx: 0.4, steps: 2, hit: "foot", power: true, at: "air", y: 0.32 })]]]),
    art("Krav Maga", V_GUARD, V_BOUNCE, [BLOCK, BLOCK_2], DODGE, { aggr: 1.6, acro: 0, react: 0.7 }, [
      ["close", 2.4, [A_(V_PALM, { dx: 0.05, steps: 2 }), A_(V_ELBOW, { dx: 0.09, steps: 2, hit: "elbow", power: true })]],
      ["close", 2, [A_(V_HAMMER, { dx: 0.06, steps: 2, power: true })]],
      ["close", 1.6, [A_(V_PALM, { dx: 0.05, steps: 2 })]],
      ["close", 2, [A_(V_KNEE, { dx: 0.06, steps: 2, hit: "knee", power: true })]],
      ["mid", 1.8, [A_(V_FRONT, { dx: 0.12, steps: 2, hit: "foot" })]]], { jumps: false }),
    art("Eskrima", E_GUARD, E_BOUNCE, [E_CROSS, E_CROSS], DODGE, { aggr: 1.4, acro: 0.5, react: 0.7 }, [
      ["close", 3, [S_(E_WIND, { dx: 0, steps: 1 }), A_(E_FORE, { dx: 0.08, steps: 2, hit: "weapon" }), A_(E_LOW, { dx: 0.1, steps: 2, hit: "weapon" })]],
      ["close", 2, [S_(E_WIND, { dx: 0, steps: 2 }), A_(E_FORE, { dx: 0.1, steps: 2, hit: "weapon", power: true })]],
      ["close", 1.6, [A_(E_LOW, { dx: 0.06, steps: 2, hit: "weapon" })]],
      ["mid", 1.4, [A_(E_POKE, { dx: 0.22, steps: 2, hit: "weapon" })]],
      ["close", 1.2, [A_(X_LOW, { dx: 0.02, steps: 2, hit: "foot" })]]], { weapon: "stick", jumps: false, leaps: true, reach: 0.48 }),
  ];
  const more = {
    //                     power aggression  height build tempo            the combo's name    outfits
    "Wing Chun": [0.72, 1.3, { height: 0.95, build: 0.88, tempo: 1.18 }, "Thousand Hands", ["Jade", "Plum", "Ink"]],
    "Sumo": [1.5, 1.5, { height: 1.02, build: 1.5, tempo: 0.95 }, "Rolling Thunder", ["Yokozuna", "Rising sun", "Night"]],
    "Mixed Martial Arts": [0.9, 1.4, { height: 1.0, build: 1.02, tempo: 1.06 }, "No Way Out", ["Orange corner", "Blue corner", "Red corner"]],
    "Lucha Libre": [1.3, 1.4, { height: 1.03, build: 1.2, tempo: 1.02 }, "Tres Caídas", ["Turquesa", "Rudo", "Sol"]],
    "Krav Maga": [0.85, 1.5, { height: 1.02, build: 1.08, tempo: 1.08 }, "Last Resort", ["Instructor", "Desert", "Night shift"]],
    "Eskrima": [1.0, 1.4, { height: 0.98, build: 0.95, tempo: 1.12 }, "Heaven Six", ["Manila", "Harbour", "Midnight"]],
  };
  const PLAIN = ["skin_tan", "hair_black", "black", true, "black", null, "white"];         // (their real clothes are on the models)
  for (const a of NEW) {
    const [power, aggr, look, rush, names] = more[a.name];
    ARTS.push(a); ART_NAMES.push(a.name);
    ART_POWER[a.name] = power; ART_AGGRESSION[a.name] = a.temper.aggr = aggr; LOOKS[a.name] = look; RUSH_NAMES[a.name] = rush;
    OUTFITS[a.name] = names.map((name) => ({ name, hair: "short", hat: null, wear: [], colours: Object.fromEntries(ROLES.map((r, i) => [r, PLAIN[i]])) }));
  }
  ART_POWER["Boxing"] *= 1.3;                                  // (it lost two fights of three)
  ART_POWER["Shaolin Staff"] *= 1.15;
  MR.fightnew = { NEW };
})();
