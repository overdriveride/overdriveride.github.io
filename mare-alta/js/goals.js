// Three goals in each chapter. n: how many; has: how many the ride already has
export const GOALS = {
  serra: [['Chegue ao cume', 1, s => +(s.state === 'end')], ['Derrube a Moreia-Mãe', 1, s => s.slew ? 1 : 0], ['Salte de 4 rampas', 4, s => s.jumps]],
  cidade: [['Chegue ao porto', 1, s => +(s.state === 'end')], ['Derrube a Moreia-Mãe', 1, s => s.slew ? 1 : 0], ['Junte 120 pérolas', 120, s => s.pearl]],
  ponte: [['Acenda o farol', 1, s => +(s.state === 'end')], ['Derrube a Moreia-Mãe', 1, s => s.slew ? 1 : 0], ['Dê 3 mortais', 3, s => s.flips]],
};
export const REWARD = 150;
