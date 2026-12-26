// The causeway: a flat road over the sea. A place is (s, l): metres along it, metres to the right of its middle.
export const TOTAL = 15000;
export const ACTS = [
  { id: 'ouro', name: 'Ouro', from: 0, to: 4300 },
  { id: 'azul', name: 'Azul', from: 4300, to: 9300 },
  { id: 'noite', name: 'Farol', from: 9300, to: TOTAL },
];
export const LANES = [3.1, 6.7, 10.3];      // middles of the three lanes of one side
export const EDGE = 13.35;                  // where the parapet begins, for the bike
const STEP = 2, N = (TOTAL + 5000) / STEP + 1;
const X = new Float64Array(N), Z = new Float64Array(N), H = new Float64Array(N);
export const curve = s => .00105 * Math.sin(s / 310) + .0008 * Math.sin(s / 141 + 2) * Math.min(1, Math.max(0, s / 400));
for (let i = 1; i < N; i++) {
  H[i] = H[i - 1] + curve(i * STEP) * STEP;
  const h = (H[i] + H[i - 1]) / 2;
  X[i] = X[i - 1] + Math.sin(h) * STEP; Z[i] = Z[i - 1] - Math.cos(h) * STEP;
}
const ORIGIN = 1000 / STEP;                 // the road also exists 1000 m behind the start
export const heading = s => { const f = Math.min(N - 2, Math.max(0, s / STEP + ORIGIN)), i = f | 0; return H[i] + (H[i + 1] - H[i]) * (f - i); };
export function place(s, l, y, out) {
  const f = Math.min(N - 2, Math.max(0, s / STEP + ORIGIN)), i = f | 0, t = f - i, h = H[i] + (H[i + 1] - H[i]) * t;
  out.x = X[i] + (X[i + 1] - X[i]) * t + Math.cos(h) * l;
  out.z = Z[i] + (Z[i + 1] - Z[i]) * t + Math.sin(h) * l;
  out.y = y; return out;
}
// Jackknifed tankers close our side; the middle barrier is always open before one of them.
export const BLOCKS = [1500, 3050, 5200, 6500, 8000, 10300, 11600, 12900, 14050].map(s => ({ s }));
export const isOpen = s => { const m = ((s % 460) + 460) % 460; if (m > 300) return true; for (const b of BLOCKS) if (s > b.s - 420 && s < b.s + 25) return true; return s > TOTAL - 260; };
export const actAt = s => s < ACTS[1].from ? 0 : s < ACTS[2].from ? 1 : 2;
