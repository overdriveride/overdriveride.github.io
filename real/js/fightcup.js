"use strict";
// Two things more for The Fight: choosing a fighter from all their portraits, and the Cup, a knock-out of
// all sixteen: four matches, each harder, the last two over the best of three rounds.
(function () {
  const { ARTS, ART_POWER } = MR.fight, { ARENA_NAMES } = MR.arenas, { OUTFITS } = MR.costumes;
  const App = MR.fightapp.FightApp.prototype, FACES = MR.portraits || {};
  const kept = () => { try { return JSON.parse(localStorage.getItem("mlo.cups")) || {}; } catch (e) { return {}; } };
  const keep = (v) => { try { localStorage.setItem("mlo.cups", JSON.stringify(v)); } catch (e) { /* (private mode) */ } };
  const el = (tag, cls, ...inside) => { const e = document.createElement(tag); if (cls) e.className = cls; e.append(...inside); return e; };
  const button = (label, cls, f) => { const b = el("button", cls, label); b.type = "button"; b.tabIndex = -1; b.addEventListener("click", f); return b; };
  const face = (art) => { const i = el("img"); i.src = FACES[art.name] || ""; i.alt = ""; i.draggable = false; return i; };
  const shuffled = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const CSS = `
    #sheet { position: fixed; inset: 0; z-index: 6; display: flex; overflow: auto; background: rgba(2,6,12,.9); font: bold clamp(10px, 2.1vh, 15px)/1.35 Menlo, Monaco, Consolas, monospace; color: #d6f6ff; -webkit-user-select: none; user-select: none; }
    #sheet[hidden] { display: none; }
    #sheet > div { margin: auto; padding: 1em; box-sizing: border-box; max-width: 100%; text-align: center; }
    #sheet h2 { margin: 0 0 .5em; font-size: 2em; line-height: 1.15; color: #fff; letter-spacing: .08em; text-shadow: 0 0 12px #ff5aa5, 0 0 34px #ff2a8a; }
    #sheet button { font: inherit; color: #d6f6ff; background: rgba(4,16,30,.7); border: 1.5px solid rgba(88,230,255,.5); border-radius: .6em; padding: .45em 1.1em; cursor: pointer; touch-action: manipulation; -webkit-tap-highlight-color: transparent; }
    #sheet button.go { background: #ffd35c; border-color: #ffd35c; color: #1a1000; }
    #sheet .row { display: flex; gap: .8em; justify-content: center; flex-wrap: wrap; margin-top: 1em; }
    #sheet .faces { display: grid; grid-template-columns: repeat(8, minmax(0, 1fr)); gap: .6em; width: min(1080px, 95vw, 124vh); margin: auto; }
    #sheet .faces button { padding: 0; overflow: hidden; position: relative; border-color: rgba(214,246,255,.25); }
    #sheet .faces img { display: block; width: 100%; aspect-ratio: 5 / 6; object-fit: cover; }
    #sheet .faces span { display: block; padding: .35em .1em; font-size: .74em; height: 2.7em; box-sizing: border-box; display: flex; align-items: center; justify-content: center; }
    #sheet .faces i { position: absolute; right: .35em; top: .25em; font-style: normal; color: #ffd35c; text-shadow: 0 0 4px #000; }
    #sheet .faces .at { border-color: var(--c); box-shadow: 0 0 20px var(--c); color: #fff; } #sheet .faces .at span { background: var(--c); color: #001018; }
    #sheet .tree { display: flex; gap: clamp(.5em, 1.6vw, 1.6em); justify-content: center; align-items: stretch; }
    #sheet .tree > div { display: flex; flex-direction: column; justify-content: space-around; gap: .3em; }
    #sheet .tree small { font-weight: normal; opacity: .7; font-size: .8em; }
    #sheet .pair { display: flex; flex-direction: column; gap: 2px; }
    #sheet .man { display: flex; align-items: center; gap: .5em; width: clamp(8.5em, 15vw, 13em); height: 1.9em; padding-right: .5em; box-sizing: border-box; background: rgba(10,30,44,.85); border-left: 3px solid rgba(88,230,255,.4); font-size: .82em; white-space: nowrap; overflow: hidden; text-align: left; }
    #sheet .man img { height: 100%; aspect-ratio: 1; object-fit: cover; object-position: 50% 40%; }
    #sheet .man.out { opacity: .36; } #sheet .man.you { border-color: #ffd35c; color: #ffd35c; } #sheet .man.none { opacity: .25; }
    #sheet .champion img { height: min(44vh, 380px); border: 3px solid #ffd35c; border-radius: .6em; box-shadow: 0 0 60px rgba(255,211,92,.55); }
    @media (max-height: 480px) { #sheet > div { padding: .4em; } #sheet h2 { font-size: 1.3em; margin-bottom: .2em; } #sheet .man { height: 1.45em; } #sheet .row { position: sticky; bottom: .3em; margin-top: .4em; } #sheet br { display: none; } #sheet .faces { width: min(100vh * 1.7, 95vw); } }
    #menu .pick b { cursor: pointer; pointer-events: auto; } #menu .pick b[data-show=arena] { cursor: default; }
    @media (max-width: 720px) { #sheet .faces { grid-template-columns: repeat(4, minmax(0, 1fr)); } #sheet .man { width: 21vw; font-size: .66em; gap: .25em; } #sheet .man img { display: none; } #sheet .man { padding-left: .3em; } }`;

  // --- a sheet over the picture -----------------------------------------------------------------------
  let sheet = null, keys = null, opened = 0;
  function show(inside, on_key) {
    if (!sheet) {
      document.head.append(el("style", "", CSS));
      sheet = el("div"); sheet.id = "sheet"; sheet.hidden = true; document.body.append(sheet);
      window.addEventListener("keydown", (e) => {                // (before the fight hears them; and not the keys still being hit)
        if (sheet.hidden || e.ctrlKey || e.metaKey || e.altKey) return;
        e.preventDefault(); e.stopImmediatePropagation();
        if (!e.repeat || /^Arrow/.test(e.key)) if (performance.now() - opened > 350 && keys) keys(e.key);
      }, true);
    }
    opened = performance.now(); sheet.replaceChildren(inside); sheet.hidden = false; keys = on_key;
  }
  const hide = () => { if (sheet) sheet.hidden = true; keys = null; };
  const is_open = () => Boolean(sheet && !sheet.hidden);

  // --- all the fighters ---------------------------------------------------------------------------------
  App.roster = function (who) {
    const f = this.fight, cups = kept();
    let at = ARTS.indexOf(f.arts[who]);
    const cards = ARTS.map((a, i) => {
      const b = button("", "", () => { at = i; take(); });
      b.append(face(a), el("span", "", a.name.toUpperCase()));
      if (cups[a.name]) b.append(el("i", "", "★" + (cups[a.name] > 1 ? cups[a.name] : "")));
      return b;
    });
    const mark = () => cards.forEach((c, i) => c.classList.toggle("at", i === at));
    const take = () => {
      const step = at - ARTS.indexOf(f.arts[who]);
      hide(); this.sounds.cue("start");
      if (step) { f.change_art(who, step); this.lag = [1, 1]; this.save(); }
      this.show();
    };
    const grid = el("div", "faces", ...cards); grid.style.setProperty("--c", who ? "#ff5aa5" : "#58e6ff");
    mark();
    show(el("div", "", el("h2", "", who ? "AGAINST" : "YOUR FIGHTER"), grid,
      el("div", "row", button("ANY OF THEM", "", () => { at = Math.floor(Math.random() * ARTS.length); take(); }), button("BACK", "", hide))),
      (k) => {
        const n = ARTS.length, wide = getComputedStyle(grid).gridTemplateColumns.split(" ").length;
        const d = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -wide, ArrowDown: wide }[k];
        if (d) { at = (at + d + n) % n; this.sounds.cue("move"); mark(); }
        else if (k === "Enter" || k === " ") take();
        else if (k === "Escape") hide();
      });
  };

  // --- the Cup --------------------------------------------------------------------------------------------
  const ROUNDS = ["FIRST ROUND", "QUARTER-FINAL", "SEMI-FINAL", "THE FINAL"], NEED = [1, 1, 2, 2], HARD = [-0.5, -0.1, 0.3, 0.8];
  class Cup {
    constructor(fight) {
      this.fight = fight; this.art = fight.arts[0]; this.outfit = fight.fighters[0].outfit; this.round = 0; this.state = "draw";
      this.before = { arts: fight.arts.slice(), outfits: fight.fighters.map((f) => f.outfit), arena: fight.arena };
      // (sixteen places: each art once, whatever their number)
      const others = shuffled(ARTS.filter((a) => a !== this.art)); while (others.length < 15) others.push(...shuffled(ARTS)); others.length = 15;
      const men = shuffled([this.art, ...others]);
      this.tree = [men];                                         // [round][place]: who is there
      this.places = shuffled(ARENA_NAMES.map((_, i) => i).filter((i) => ARENA_NAMES[i] !== "Training hall")).slice(0, 4);
      this.at = men.indexOf(this.art);
    }
    get rival() { return this.tree[this.round][this.at ^ 1]; }
    // The next match is set up.
    set() {
      const f = this.fight;
      f.arts = [this.art, this.rival]; f.outfits = [this.outfit, Math.floor(Math.random() * OUTFITS[this.rival.name].length)];
      f.wins = [0, 0]; f.round = 0; f.change_arena({ to: this.places[this.round] });
      this.state = "fight"; this.men = null; this.won = [0, 0];
      f.start_round();
    }
    // Your match is over, and so are the others.
    settle(won) {
      const now = this.tree[this.round], next = [];
      for (let i = 0; i < now.length; i += 2) next.push(i === (this.at & ~1) ? (won ? this.art : this.rival) : now[i + (Math.random() < 0.5 ? 1 : 0)]);
      this.tree.push(next); this.beaten_by = won ? null : this.rival;
      if (!won) { this.state = "lost"; return; }
      this.at >>= 1; this.round++;
      if (this.round === 4) { this.state = "champion"; const c = kept(); c[this.art.name] = (c[this.art.name] || 0) + 1; keep(c); this.count = c[this.art.name]; } else this.state = "draw";
    }
    step() {
      const f = this.fight, other = f.fighters[1];
      if (this.men !== f.fighters) {
        this.men = f.fighters; this.counted = false;
        f.grade_more = HARD[this.round];
      }
      if (!f.over || this.counted) return;
      this.counted = true;
      if (f.loser) this.won[f.loser === other ? 0 : 1]++;
      this.done = this.won[0] >= NEED[this.round] ? "won" : this.won[1] >= NEED[this.round] ? "lost" : null;
    }
  }

  App.cup_sheet = function () {
    const c = this.cup, man = (a, r, i) => {
      if (!a) return el("div", "man none", "—");
      const next = c.tree[r + 1], out = next && next[i >> 1] !== a, e = el("div", "man" + (out ? " out" : "") + (a === c.art ? " you" : ""), face(a), a.name === "Mixed Martial Arts" ? "MMA" : a.name);
      return e;
    };
    const columns = [16, 8, 4, 2].map((n, r) => {
      const pairs = []; for (let i = 0; i < n; i += 2) pairs.push(el("div", "pair", man((c.tree[r] || [])[i], r, i), man((c.tree[r] || [])[i + 1], r, i + 1)));
      return el("div", "", ...pairs);
    });
    const leave = () => { hide(); this.leave_cup(); }, again = () => { const art = c.art; hide(); this.leave_cup(); if (this.fight.arts[0] === art) this.begin("cup"); };
    const go = () => { hide(); c.set(); this.lag = [1, 1]; this.say(ROUNDS[c.round] + (NEED[c.round] > 1 ? ": BEST OF THREE" : ""), 3.5); };
    const back = () => { hide(); this.paused = false; };
    let title, main, act, more = [];
    if (c.state === "champion") {
      title = "CHAMPION!"; act = again; main = button("ANOTHER CUP", "go", again);
      this.sounds.cue("start");
      show(el("div", "champion", el("h2", "", title), face(c.art), el("div", "", el("br"), `${c.art.name.toUpperCase()} WINS THE CUP${c.count > 1 ? `  ·  ${c.count} CUPS WON SO FAR` : ""}`), el("div", "row", main, button("MENU", "", leave))),
        (k) => { if (k === "Enter") again(); else if (k === "Escape") leave(); });
      return;
    }
    if (c.state === "lost") { title = "OUT OF THE CUP"; act = again; main = button("ANOTHER CUP", "go", again); more = [el("div", "", el("br"), `BEATEN BY ${c.beaten_by.name.toUpperCase()} IN ${ROUNDS[c.round] === "THE FINAL" ? "" : "THE "}${ROUNDS[c.round]}`)]; }
    else if (c.state === "fight") { title = "THE CUP"; act = back; main = button("GO ON", "go", back); }
    else { title = c.round ? ROUNDS[c.round] : "THE CUP"; act = go; main = button("FIGHT", "go", go); more = [el("div", "", el("br"), `YOU AGAINST ${c.rival.name.toUpperCase()}  ·  ${ARENA_NAMES[c.places[c.round]].toUpperCase()}${NEED[c.round] > 1 ? "  ·  BEST OF THREE" : ""}`)]; }
    show(el("div", "", el("h2", "", title), el("div", "tree", ...columns), ...more, el("div", "row", main, button(c.state === "lost" ? "MENU" : "LEAVE THE CUP", "", leave))),
      (k) => { if (k === "Enter" || k === " ") act(); else if (k === "Escape") (c.state === "fight" ? back : leave)(); });
  };
  App.leave_cup = function () {
    const c = this.cup, f = this.fight;
    if (!c) return;
    this.cup = null; f.arts = c.before.arts; f.outfits = c.before.outfits; f.change_arena({ to: c.before.arena });
    this.leave(true);
  };

  // --- in the app -------------------------------------------------------------------------------------------
  const { begin, leave, step, down, page } = App;
  const choose = App.choose;
  App.choose = function (what) {
    if (what !== "level") return choose.call(this, what);
    const { LEVELS } = MR.fightbrain; this.fight.grade = (this.fight.grade + 1) % LEVELS.length; this.sounds.cue("move"); this.tell_level();
    try { localStorage.setItem("mlo.real.level", LEVELS[this.fight.grade]); } catch (e) { /* (private mode) */ }
  };
  App.begin = function (how) {
    this.fight.grade_more = 0;                                    // (the Ladder and the Cup get harder as you go)
    if (how !== "cup") return begin.call(this, how);
    const f = this.fight; this.menu = false; this.paused = false; this.held.clear();
    f.player = 0; f.chosen = true; this.before = f.arena; f.time_scale = 1;
    this.cup = new Cup(f); this.show(); this.cup_sheet();
  };
  App.leave = function (sure) { if (this.cup) { this.held.clear(); this.cup_sheet(); return; } return leave.call(this, sure); };
  App.step = function (dt) {
    if (is_open() && !this.menu) return;                          // (the fight waits)
    const c = this.cup;
    step.call(this, dt);
    if (!c || c !== this.cup || c.state !== "fight") return;
    c.step();
    if (c.done && this.fight.over < 14) { const won = c.done === "won"; c.done = null; c.settle(won); this.held.clear(); this.cup_sheet(); }
  };
  App.down = function (k) {
    if (is_open()) return;
    const low = k.length === 1 ? k.toLowerCase() : k;
    if (this.menu && !this.help) { if (low === "f") { this.sounds.cue("move"); this.roster(k === "F" ? 1 : 0); return; } if (low === "k") { this.choose("cup"); return; } if (low === "d") { this.choose("level"); return; } }
    if (this.cup && ["j", "r", "t", "b", "g", "1", "2", "!", "@"].includes(low)) return;     // (the Cup chooses)
    return down.call(this, k);
  };
  App.page = function () {
    page.call(this);
    const climb = this.menu_el.querySelector("[data-do=ladder]"), cup = el("button", "climb", "CUP"); cup.dataset.do = "cup"; climb.after(cup);
    for (const [k, who] of [["you", 0], ["them", 1]]) { const b = this.menu_el.querySelector(`[data-show=${k}]`); b.title = "All the fighters"; b.addEventListener("click", () => { this.sounds.wake(); this.sounds.cue("move"); this.roster(who); }); }
    const { LEVELS } = MR.fightbrain, level = el("button", "climb"); level.dataset.do = "level"; level.title = "How good the computer is";
    this.menu_el.querySelector("[data-do=fight]").before(level);
    this.tell_level = () => { level.textContent = "LEVEL: " + LEVELS[this.fight.grade]; };
    let was = null; try { was = localStorage.getItem("mlo.real.level"); } catch (e) { /* (private mode) */ }
    const at = LEVELS.indexOf((new URLSearchParams(location.search).get("level") || was || "NORMAL").toUpperCase());
    this.fight.grade = at < 0 ? 1 : at; this.tell_level();
    const p = this.menu_el.querySelector("p"); p.innerHTML = p.innerHTML.replace("b arena", "f all the fighters &nbsp; b arena").replace("enter fight", "d level &nbsp; enter fight").replace("l ladder", "l ladder &nbsp; k cup");
  };
  MR.fightcup = { Cup, is_open };
})();
