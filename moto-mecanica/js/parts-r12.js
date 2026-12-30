// Catalogue of the Honda CRF 450R of 2012 (motocross). It is the 2014 list with the parts that differ written here.
import * as N from './parts-r450.js';
export const GROUPS = N.GROUPS;
const o = (id, name, note, fx = {}, look) => ({ id, name, note, fx, look }), drop = new Set(['mufflerL']);
const PAINT = ['#e62a1c', ...N.PARTS.find(p => p.id === 'shroudR').paint.slice(1)];
const forks = [o('std', 'Standard', 'Steel springs'), o('firm', 'Race springs', 'Better for big jumps', { susp: 2 }, { mat2: 'gold' })];
const X = {
  sideR: { does: 'White number plate with a red band. It covers the muffler and the shock.', ptd: 'Placa branca de número com faixa vermelha. Ela cobre o escapamento e o amortecedor.' },
  sideL: { does: 'White number plate with a red band. There is no muffler on this side.', ptd: 'Placa branca de número com faixa vermelha. Deste lado não tem escapamento.' },
  shroudR: { paint: PAINT }, shroudL: { paint: PAINT }, ffender: { paint: PAINT },
  tank: { does: 'Holds only 5.7 litres, enough for one race. The fuel pump sits inside it.', ptd: 'Leva só 5,7 litros, o bastante para uma corrida. A bomba de combustível fica dentro dele.', opts: [o('std', 'Standard', '5.7 L'), o('big', 'Long range', '9.5 L, heavier when full', { kg: 3.5, range: 60 }, { scale: 1.05 })] },
  forkR: { does: 'Upside-down fork, 48 mm tube, 310 mm of travel, with a steel spring inside. The 2012 bike got stiffer outer tubes.', ptd: 'Garfo invertido, tubo de 48 mm e 310 mm de curso, com mola de aço por dentro. Em 2012 os tubos de fora ficaram mais rígidos.', opts: forks }, forkL: { opts: forks },
  fsealR: { does: 'Keeps the oil inside. A leak drips onto the brake.', ptd: 'Segura o óleo. Se vazar, pinga no freio.' },
  piston: { opts: [o('std', 'Standard', '12.0:1 compression'), o('hc', 'High compression', '13.5:1, needs race fuel', { hp: 2.4 })] },
  valves: { does: 'The intake valves are titanium, 36 mm wide. The exhaust valves are steel, 30 mm.', ptd: 'As de admissão são de titânio, com 36 mm. As de escape são de aço, com 30 mm.' },
  muffler: { en: 'Muffler', pt: 'Escapamento', price: 260, does: 'One muffler only, on the right side. It sits close to the middle of the bike.', ptd: 'Um escapamento só, do lado direito. Ele fica perto do meio da moto.' },
  header: { need: ['muffler', 'shock'], does: 'Leaves the head on the left, turns in front of the engine and goes back on the right side.', ptd: 'Sai do cabeçote pela esquerda, dá a volta na frente do motor e volta pelo lado direito.' },
  stem: { need: ['sdamper', 'topclamp', 'forkL', 'forkR'] },
};
export const PARTS = N.PARTS.filter(p => !drop.has(p.id)).flatMap(p => { const q = { ...p, ...X[p.id] }; return p.id !== 'topclamp' ? [q] : [q, { id: 'sdamper', en: 'Steering damper', pt: 'Amortecedor de direção', group: p.group, tool: 'small', nm: 10, need: ['plate'], price: 180, does: 'A small damper between the frame and the lower clamp. It stops the handlebar from shaking at speed.', ptd: 'Um pequeno amortecedor entre o quadro e a mesa de baixo. Ele não deixa o guidão balançar em alta velocidade.' }]; });
export const SPEC = { ...N.SPEC, hp: 52, kg: 108, curve: N.SPEC.curve.map(([r, t]) => [r, r > 8000 ? t * .98 : t]), about: 'This bike is modelled on the Honda CRF 450R of 2012: 449 cc, 96 × 62.1 mm, 13/48 teeth, 108 kg with a full tank. Torque values, gear ratios, power and most settings are game values. For a real bike, use the service manual. This is a fan project, not made by Honda.' };
export const ADJ = N.ADJ.filter(a => a.id !== 'fair');
