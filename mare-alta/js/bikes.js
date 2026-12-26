// The garage. top and acc against the first bike; turn: how quickly it changes sides; wet: grip on water; body: facets of the lens it saves; mass: who gives way in a shove; charge: light and turbo gained
export const BIKES = [
  { id: 'hero', name: 'Maresia', about: 'A moto da Íris. Boa em tudo, fácil de levar.', top: 1, acc: 1, turn: 1, wet: 0, body: 5, mass: 1, charge: 1, pitch: 1 },
  { id: 'raio', name: 'Raio', about: 'Elétrica. A mais rápida, mas leve: perde qualquer empurrão.', top: 1.055, acc: 1.4, turn: 1.08, wet: -.1, body: 4, mass: .75, charge: .9, pitch: 1.5, electric: true },
  { id: 'touro', name: 'Touro', about: 'Pesada e bruta. Demora a virar, mas ninguém tira da pista.', top: 1.03, acc: .85, turn: .82, wet: 0, body: 7, mass: 1.7, charge: 1, pitch: .7 },
  { id: 'garoa', name: 'Garoa', about: 'De rali. Firme na água e enche o turbo mais depressa.', top: .97, acc: 1.12, turn: 1.16, wet: .55, body: 5, mass: 1, charge: 1.35, pitch: 1.15 },
];
export const byId = id => BIKES.find(b => b.id === id) || BIKES[0];
export const PARTS = [['m', 'Motor', 'mais velocidade'], ['p', 'Pneus', 'vira mais rápido, segura na água'], ['t', 'Turbo', 'dura mais'], ['b', 'Braço', 'golpes mais fortes']];
export const PRICE = [200, 450, 900];
// a bike with its workshop parts
export function tuned(id, up = {}) {
  const b = { ...byId(id) }, { m = 0, p = 0, t = 0, b: arm = 0 } = up; b.top *= 1 + m * .017; b.acc *= 1 + m * .06; b.turn *= 1 + p * .05; b.wet = Math.min(.9, b.wet + p * .12); b.drain = 1 - t * .14; b.arm = 1 + arm * .16; return b;
}
