// The roads. A place is (s, l): metres along the road, metres to the right of its middle. Each route has its own bends, hills, acts and tunnels.
export const LANES = [3.1, 6.7, 10.3];      // middles of the three lanes of one side
export const EDGE = 13.35;                  // where the parapet begins, for the bike
const sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
export const ROUTES = {
  serra: {
    name: 'Serra', total: 12000, sea: false, storm: -1, sign: ['Cume', 'Curvas fortes'], end: ['O cume', 'Acima das nuvens, a lente pegou o primeiro sol. Agora ela precisa atravessar a cidade.'], next: 'cidade', left: 'até o cume', about: 'Curvas, túneis e penhascos, até passar das nuvens.',
    acts: [['Vale', 0, 4000], ['Neblina', 4000, 8000], ['Cume', 8000, 12000]], blocks: [1450, 3650, 5100, 6700, 8500], ramps: [[900, 2], [2950, 0], [3598, 2], [4500, 1], [6648, 2], [7400, 0], [8700, 2]], lair: [9700, 11450], tunnels: [[2350, 2760], [5980, 6420], [9280, 9560]],
    curve: s => (.0025 * Math.sin(s / 165 + 1) + .0014 * Math.sin(s / 71)) * sm(-200, 500, s), grade: s => (.026 + .038 * Math.sin(s / 205 + 2.6)) * sm(-150, 350, s),
  },
  cidade: {
    name: 'Cidade', total: 12000, sea: false, storm: -1, sign: ['Porto', 'Pista molhada'], end: ['O porto', 'A cidade ficou para trás. Só falta a ponte, e o mar está subindo.'], next: 'ponte', left: 'até o porto', about: 'O elevado entre os prédios: neon, chuva e o trem ao lado.',
    acts: [['Centro', 0, 4000], ['Neon', 4000, 8000], ['Aurora', 8000, 12000]], blocks: [1500, 3100, 4900, 6300, 7500, 9100], ramps: [[800, 2], [2100, 0], [3048, 2], [4300, 1], [5650, 0], [6248, 2], [8050, 2]], lair: [9550, 11400], tunnels: [],
    curve: s => .00115 * Math.sin(s / 260) + .0009 * Math.sin(s / 118 + 2) * sm(0, 400, s), grade: s => .024 * Math.sin(s / 150) * sm(0, 200, s),
  },
  ponte: {
    name: 'Ponte', total: 15000, sea: true, storm: 2, sign: ['Farol', 'Maré alta: ondas na pista'], end: ['O farol acendeu', 'Íris entregou a lente. No mar, os barcos voltam a enxergar o caminho de casa.'], next: 'serra', left: 'até o farol', about: 'Quinze quilômetros sobre o mar que está subindo.',
    acts: [['Ouro', 0, 4300], ['Azul', 4300, 9300], ['Farol', 9300, 15000]], blocks: [1500, 3050, 5200, 6500, 8000, 10300, 11600], ramps: [[900, 2], [2200, 0], [2998, 2], [4400, 1], [5800, 2], [7200, 0], [7948, 2], [9500, 2], [10800, 0], [11548, 2]], lair: [12500, 14300], tunnels: [],
    curve: s => (s += 1000, .00105 * Math.sin(s / 310) + .0008 * Math.sin(s / 141 + 2) * Math.min(1, Math.max(0, s / 400))), grade: () => 0,
  },
};
const STEP = 2, N = 20000 / STEP + 1, ORIGIN = 1000 / STEP;   // the road also exists 1000 m behind the start
const X = new Float64Array(N), Y = new Float64Array(N), Z = new Float64Array(N), H = new Float64Array(N);
// Jackknifed tankers close our side (BLOCKS); the middle barrier is always open before one of them.
// A ramp lies on one lane; those 52 m before a crossed truck carry the bike over it. LAIR: where the Moreia-Mãe hunts.
export const RAMP = { L: 11, H: 1.75, W: 1.75, run: 52 };
export let route, TOTAL, ACTS, BLOCKS, TUNNELS, RAMPS, LAIR;
export const curve = s => ROUTES[route].curve(s), slope = s => ROUTES[route].grade(s);
export function setRoute(id) {
  const R = ROUTES[id] || ROUTES[id = 'ponte']; route = id; TOTAL = R.total; ACTS = R.acts.map(([name, from, to]) => ({ name, from, to })); BLOCKS = R.blocks.map(s => ({ s })); TUNNELS = R.tunnels; RAMPS = R.ramps.map(([s, lane]) => ({ s, lane, l: LANES[lane], over: R.blocks.find(b => b > s && b < s + 90) || 0 })); LAIR = R.lair;
  for (let i = 1; i < N; i++) { const s = (i - ORIGIN) * STEP; H[i] = H[i - 1] + R.curve(s) * STEP; const h = (H[i] + H[i - 1]) / 2; X[i] = X[i - 1] + Math.sin(h) * STEP; Z[i] = Z[i - 1] - Math.cos(h) * STEP; Y[i] = Y[i - 1] + R.grade(s) * STEP; }
}
setRoute('ponte');
const at = s => Math.min(N - 2, Math.max(0, s / STEP + ORIGIN));
export const heading = s => { const f = at(s), i = f | 0; return H[i] + (H[i + 1] - H[i]) * (f - i); };
export const elev = s => { const f = at(s), i = f | 0; return Y[i] + (Y[i + 1] - Y[i]) * (f - i); };
export function place(s, l, y, out) {
  const f = at(s), i = f | 0, t = f - i, h = H[i] + (H[i + 1] - H[i]) * t;
  out.x = X[i] + (X[i + 1] - X[i]) * t + Math.cos(h) * l;
  out.z = Z[i] + (Z[i + 1] - Z[i]) * t + Math.sin(h) * l;
  out.y = y + Y[i] + (Y[i + 1] - Y[i]) * t; return out;
}
// the land beside the road is laid out in straight rows across the map, so that it never folds in a bend. d: metres from the middle of the road
export function shear(s, d, out) { const f = at(s), i = f | 0, t = f - i, h = H[i] + (H[i + 1] - H[i]) * t; out.x = X[i] + (X[i + 1] - X[i]) * t + d / Math.cos(h); out.z = Z[i] + (Z[i + 1] - Z[i]) * t; out.y = Y[i] + (Y[i + 1] - Y[i]) * t; return out; }
export const inside = (s, w = 6) => { let k = 0; for (const [a, b] of TUNNELS) k = Math.max(k, sm(a - w, a + w, s) * (1 - sm(b - w, b + w, s))); return k; };
export const isOpen = s => { const m = ((s % 460) + 460) % 460; if (m > 300) return true; for (const b of BLOCKS) if (s > b.s - 420 && s < b.s + 25) return true; return s > TOTAL - 260; };
export const actAt = s => s < ACTS[1].from ? 0 : s < ACTS[2].from ? 1 : 2;
