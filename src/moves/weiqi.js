// A guarda de Qiu arma um golpe com transferência de peso. A mão que ataca já voltou
// quando o punho solta o último acento de recuperação.
'use strict';

const WQI_ARM = ['sh', 'eF', 'hF'];
const WQI_REAR = ['sh', 'eB', 'hB'];
const WQI_KICK = ['kF', 'fF'];
const WQI_HEEL = ['kB', 'fB'];
const WQI_SHOULDER = ['hip', 'neck', 'sh', 'eF'];
const WQI_KNEE = ['hip', 'kF'];
const WQI_PALMS = [WQI_ARM, WQI_REAR];
const WQI_CONTACT = {
  ivory: { fx: 'wqiIvory', sfx: 'wqiIvory' },
  lacquer: { fx: 'wqiLacquer', sfx: 'wqiLacquer' },
  silk: { fx: 'wqiSilk', sfx: 'wqiSilk' },
  snow: { fx: 'wqiSnow', sfx: 'wqiSnow' },
  cedar: { fx: 'wqiCedar', sfx: 'wqiCedar' },
  copper: { fx: 'wqiCopper', sfx: 'wqiCopper' },
};

function wqiStrike(name, s, a, r, prep, impact, follow, contact, extra = {}) {
  const from = extra.air ? 'wqiFall' : 'ready';
  const into = extra.air ? 'wqiFloat' : 'ready';
  const { family = 'ivory', ev, ...move } = extra;
  const anticipation = Math.max(1, Math.round(s * 0.53));
  return {
    name, s, a, r,
    anim: [[0, from], [anticipation, prep, 'o'], [s, impact, 'snap'],
      [s + a, follow], [s + a + Math.floor(r * 0.44), { p: into, hd: -9 }, 'o'], [s + a + r, into, 'sine']],
    hits: [{ f: s, n: a, stun: 20, bstun: 11, stop: 5, pad: 22, ...WQI_CONTACT[family], ...contact }],
    ev: ev || [[anticipation, 'wqiGather', { family }], [s, 'wqiSwipe', { family }]],
    ...move,
  };
}

const WQI_BOWL_W = wqiPose([-12, -79], -14, 7, [2, 19], [-23, 38], [30, 0], [-42, 0]);
const WQI_BOWL_H = wqiPose([17, -72], 25, -10, [57, 14], [43, 27], [56, 0], [-39, 0], { glow: 0.45 });
const WQI_BOWL_R = wqiPose([15, -75], 31, -12, [49, 21], [29, 41], [51, 0], [-38, -1]);
const WQI_DOT_W = wqiPose([-13, -76], -6, 1, [14, -9], [8, 37], [31, 0], [-38, 0], { aux: 1 });
const WQI_DOT_H = wqiPose([13, -73], 15, -5, [62, -13], [8, 37], [49, 0], [-39, 0], { aux: 0.86 });
const WQI_DOT_R = wqiPose([7, -76], 12, -2, [52, -7], [7, 42], [43, 0], [-36, 0], { aux: 0.5 });
const WQI_KICK_W = wqiPose([-13, -78], -14, 6, [30, -7], [-19, 29], [27, -49], [-33, 0]);
const WQI_KICK_H = wqiPose([9, -77], -21, 11, [29, -5], [-32, 28], [92, -72], [-14, 0]);
const WQI_KICK_R = wqiPose([12, -78], -9, 5, [23, 1], [-29, 25], [69, -58], [-14, 0]);
const WQI_LOW_W = wqiPose([-16, -57], 15, 7, [12, 24], [-28, 29], [26, -6], [-48, 0]);
const WQI_LOW_H = wqiPose([17, -44], 35, -14, [32, 26], [-25, 38], [100, -11], [-36, 0]);
const WQI_LOW_R = wqiPose([13, -49], 27, -2, [23, 30], [-33, 28], [83, -5], [-42, 0]);
const WQI_UP_W = wqiPose([-12, -61], 13, 4, [21, 33], [-16, 32], [35, 0], [-40, 0]);
const WQI_UP_H = wqiPose([18, -82], 1, -18, [47, -43], [13, 41], [42, 0], [-35, 0]);
const WQI_UP_R = wqiPose([16, -86], -8, -15, [35, -52], [12, 32], [40, 0], [-31, 0]);

MOVES.weiqi = {
  L1: wqiStrike('Toque de Marfim', 5, 3, 9, WQI_DOT_W, WQI_DOT_H, WQI_DOT_R,
    { seg: WQI_ARM, dmg: 32, kb: [118, 0], stun: 23 }, { cw: [5, 16] }),
  L2: wqiStrike('Palma de Laca', 5, 3, 10,
    wqiPose([2, -74], 15, -10, [43, -7], [4, 40], [43, 0], [-38, 0]),
    wqiPose([17, -69], 24, -12, [10, 24], [62, -5], [52, 0], [-39, 0]),
    wqiPose([13, -73], 13, -7, [9, 29], [48, 11], [50, 0], [-33, 0]),
    { seg: WQI_REAR, dmg: 31, kb: [107, 0], stun: 24 }, { family: 'lacquer', cw: [5, 17] }),
  H: wqiStrike('Peso da Tigela', 10, 4, 18, WQI_BOWL_W, WQI_BOWL_H, WQI_BOWL_R,
    { seg: WQI_PALMS, pad: 25, dmg: 70, kb: [510, 0], stun: 27, bstun: 15, stop: 8, big: 1 },
    { family: 'lacquer', cancel: ['S', 'X'], cw: [10, 27] }),
  HF: wqiStrike('Passo do Visitante', 12, 5, 19,
    wqiPose([-12, -71], -6, 7, [18, -23], [-24, 30], [53, -12], [-43, 0]),
    wqiPose([26, -64], 40, -19, [55, 10], [-30, 15], [73, 0], [-42, -7]),
    wqiPose([20, -64], 46, -25, [44, 21], [-39, 16], [74, 0], [-41, 0]),
    { seg: WQI_ARM, pad: 25, dmg: 68, kb: [740, 0], stun: 29, bstun: 15, stop: 8, big: 1 },
    { family: 'silk', vel: [[0, 0], [5, 0], [6, 550], [12, 400], [17, 0]], cancel: ['S', 'X'] }),
  HU: wqiStrike('Tampa ao Céu', 8, 5, 20, WQI_UP_W, WQI_UP_H, WQI_UP_R,
    { seg: WQI_ARM, pad: 29, dmg: 61, kb: [152, -690], akb: [165, -730], stun: 31, stop: 8, big: 1 },
    { family: 'copper', cancel: ['S', 'X'] }),
  K: wqiStrike('Passo no Pátio', 7, 3, 12, WQI_KICK_W, WQI_KICK_H, WQI_KICK_R,
    { seg: WQI_KICK, pad: 27, dmg: 48, kb: [145, 0], stun: 24 }, { family: 'cedar', cw: [7, 21] }),
  KD: wqiStrike('Risco de Neve', 8, 4, 15, WQI_LOW_W, WQI_LOW_H, WQI_LOW_R,
    { seg: WQI_KICK, pad: 23, dmg: 45, kb: [135, 0], stun: 25, h: 'low' },
    { family: 'snow', cw: [8, 24] }),
};
