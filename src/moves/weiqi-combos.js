// Cada sequência imprime três pinceladas segundo o caminho descrito pela mão ou pela sandália.
// As duas primeiras batidas retêm o corpo com pouco empurrão e deixam a terceira dar a direção.
'use strict';

const WQI_LINE_B = wqiPose([22, -68], 29, -14, [12, 30], [60, -5], [57, 0], [-34, 0]);
const WQI_BASE_B = wqiPose([13, -52], 23, 1, [14, 35], [63, 24], [54, 0], [-39, 0]);
const WQI_UP_B = wqiPose([16, -78], 18, -12, [15, 28], [46, -40], [44, 0], [-32, 0]);
const WQI_REAR_B = wqiPose([11, -73], -2, -6, [22, 26], [62, -8], [49, 0], [-43, 0]);
const WQI_KICK_B = wqiPose([14, -72], -23, 1, [29, 3], [-24, 18], [-26, 0], [95, -59]);
const WQI_DIAG_B = wqiPose([28, -78], -6, -8, [23, 19], [-16, 21], [70, -61], [-26, -2]);
const WQI_SWEEP_B = wqiPose([20, -43], 15, -3, [24, 37], [-20, 33], [-24, 0], [102, -10]);
const WQI_HIGH_B = wqiPose([16, -84], 7, -14, [19, 9], [-28, 27], [54, -107], [-24, 0]);
const WQI_CROSS_B = wqiPose([8, -83], -14, -2, [10, -3], [-21, 27], [-21, 0], [91, -76]);

Object.assign(MOVES.weiqi, {
  LF2: wqiStrike('Palma na Linha', 5, 3, 11, WQI_FORWARD_R, WQI_LINE_B, { ...WQI_LINE_B, ln: 17, hB: [48, 9] },
    { seg: WQI_REAR, dmg: 30, kb: [107, 0], stun: 24 }, { family: 'silk', cw: [5, 18] }),
  LU2: wqiStrike('Degrau de Cima', 5, 4, 12, WQI_UP_R, WQI_UP_B, { ...WQI_UP_B, ln: 6, hB: [40, -46] },
    { seg: WQI_REAR, dmg: 30, kb: [92, 0], stun: 25, pad: 27 }, { family: 'copper', cw: [5, 19] }),
  LD2: wqiStrike('Rente à Tábua', 5, 3, 10, WQI_LOW_R, WQI_BASE_B, { ...WQI_BASE_B, ln: 26, hB: [43, 32] },
    { seg: WQI_REAR, dmg: 28, kb: [104, 0], stun: 24, h: 'low' }, { family: 'snow', cw: [5, 17] }),
  LB2: wqiStrike('Punho Recolhido', 6, 3, 11, WQI_BACK_R, WQI_REAR_B, { ...WQI_REAR_B, hF: [10, 37], hB: [52, 11] },
    { seg: WQI_REAR, dmg: 31, kb: [101, 0], stun: 24, pad: 26 }, { family: 'ivory', cw: [6, 19] }),
  K2: wqiStrike('Sandália de Cedro', 6, 4, 12, WQI_KICK_R, WQI_KICK_B, { ...WQI_KICK_B, fB: [72, -47], hB: [-37, 22] },
    { seg: WQI_HEEL, dmg: 38, kb: [140, 0], stun: 25, pad: 25 }, { family: 'cedar', cw: [6, 21] }),
  KF2: wqiStrike('Passo Oblíquo', 7, 4, 13, WQI_DIAG_R, WQI_DIAG_B, { ...WQI_DIAG_B, fF: [74, -35] },
    { seg: [WQI_KNEE, WQI_KICK], dmg: 41, kb: [165, 0], stun: 26, pad: 29 },
    { family: 'cedar', vel: [[0, 0], [2, 255], [8, 300], [12, 0]], cw: [7, 23] }),
  KD2: wqiStrike('Neve Rasa', 6, 4, 12, WQI_LOW_R, WQI_SWEEP_B, { ...WQI_SWEEP_B, ln: 30, fB: [87, -5] },
    { seg: WQI_HEEL, dmg: 37, kb: [123, 0], stun: 25, h: 'low', pad: 26 }, { family: 'snow', cw: [6, 21] }),
  KU2: wqiStrike('Subida ao Templo', 6, 4, 13, WQI_RISE_R, WQI_HIGH_B, { ...WQI_HIGH_B, ln: -15, fF: [68, -81] },
    { seg: [WQI_KNEE, WQI_KICK], dmg: 39, kb: [103, 0], stun: 26, pad: 28 }, { family: 'copper', cw: [6, 22] }),
  KB2: wqiStrike('Sola de Retorno', 7, 4, 13, WQI_CEDAR_R, WQI_CROSS_B, { ...WQI_CROSS_B, fB: [78, -54], hF: [27, 12] },
    { seg: WQI_HEEL, dmg: 40, kb: [132, 0], stun: 26, pad: 27 }, { family: 'cedar', cw: [7, 23] }),
});

const WQI_DOT_TWO = wqiPose([17, -79], 16, -8, [28, 19], [59, -24], [46, 0], [-32, 0], { aux: 0.7 });
const WQI_PALM_BOTH = wqiPose([19, -69], 20, -11, [58, 3], [60, 18], [57, 0], [-36, 0], { glow: 0.7 });
const WQI_SHOULDER_OUT = wqiPose([30, -63], 34, -23, [58, 18], [-27, 18], [74, 0], [-35, -10]);
const WQI_LID_LOW = wqiPose([12, -42], 29, 15, [59, 37], [27, 34], [48, 0], [-40, 0]);
const WQI_SLEEVE_LOW = wqiPose([21, -44], 42, -12, [17, 24], [51, 38], [60, 0], [-37, 0], { glow: 0.8 });
const WQI_SHOULDER_UP = wqiPose([26, -83], 6, -17, [16, 13], [35, -20], [56, -14], [-23, 0]);
const WQI_PIN_HIGH = wqiPose([17, -90], -7, -18, [37, -52], [12, 6], [47, -14], [-25, -2], { aux: 1, glow: 0.8 });
const WQI_HIDE_ELBOW = wqiPose([-7, -77], 13, 6, [3, 22], [23, -8], [26, -7], [-30, 0], { turn: 0.22 });
const WQI_ELBOW_OUT = wqiPose([22, -72], 25, -10, [18, 22], [48, -10], [47, 0], [-35, 0]);
const WQI_KNEE_OUT = wqiPose([22, -83], 5, -12, [29, 18], [-34, 19], [68, -81], [-19, 0]);
const WQI_BRIDGE_UP = wqiPose([21, -95], 4, -6, [18, 19], [-20, 23], [59, -49], [-24, -14]);
const WQI_BRIDGE_OUT = wqiPose([28, -85], -24, 10, [28, -14], [-41, 14], [109, -49], [-17, -21]);
const WQI_SWEEP_ARM = wqiPose([12, -41], 39, 13, [42, 48], [-30, 22], [39, 0], [-51, -1]);
const WQI_SWEEP_OUT = wqiPose([25, -41], 43, -15, [31, 47], [-30, 9], [-34, 0], [107, -14]);
const WQI_SQUARE_TOP = wqiPose([12, -93], -23, -3, [28, 1], [-33, 29], [55, -150], [-21, -6]);
const WQI_SQUARE_END = wqiPose([24, -65], 15, 6, [33, 13], [-26, 28], [92, -30], [-29, 0]);
const WQI_REAR_OUT = wqiPose([26, -66], -32, 16, [-14, 15], [7, 34], [-24, 0], [111, -61]);

// Os cruzamentos animam a trajetória pela raiz. O alvo vem do último quadro completo,
// e ambos os lados percorrem o mesmo arco mesmo se o adversário atingir uma parede.
function wqiCross(M, F, O, f, start, end, peak) {
  if (f < start || f > end || (F.hitMask & 3) !== 3 || !F.confirmed) return;
  const prev = histAt(O, 0);
  if (!prev) return;
  if (f === start) {
    const side = Math.sign(prev.x - F.x) || F.face;
    const limit = ARENA.half - ARENA.wallPad;
    const beyond = prev.x + side * 68;
    F.wqiCross = { origin: F.x, target: Math.abs(beyond) <= limit ? beyond : prev.x - side * 68 };
  }
  if (!F.wqiCross) return;
  const u = (f - start + 1) / (end - start + 1);
  const x = lerp(F.wqiCross.origin, F.wqiCross.target, Ease.sine(u));
  const y = -peak * 4 * u * (1 - u);
  F.vx = (x - F.x) / DT;
  F.vy = (y - F.y) / DT - (F.y < 0 ? statsOf(F).gravity * DT : 0);
  if (f === end) {
    F.face = Math.sign(prev.x - x) || F.face;
    F.wqiCross = null;
  }
}

function wqiFinish(name, s, a, r, offsets, damages, poses, limbs, path, reaction = {}, motion = {}) {
  const frames = offsets.map(offset => s + offset);
  const [first, second, last] = frames;
  const [p0, p1, p2, p3, p4, p5, p6] = poses;
  const [limb0, limb1, limb2] = limbs;
  const startCross = second + 3;
  const endCross = last - 2;
  const { cross = 0, advance = 0 } = motion;
  return {
    name, s, a, r, multi: true, cancel: ['X'], cw: [last + 3, s + a + r - 2],
    anim: [[0, p0], [Math.max(1, first - 3), p1, 'o'], [first, p2, 'snap'],
      [second - 4, p3, 'sine'], [second, p4, 'snap'], [last - 5, p5, 'sine'], [last, p6, 'snap'],
      [last + 4, { ...p6, glow: 0.25 }], [s + a + Math.floor(r * 0.57), p5, 'o'], [s + a + r, 'ready', 'sine']],
    hits: [
      { f: first, n: 3, seg: limb0, pad: 29, dmg: damages[0], stun: 27, bstun: 12, kb: [42, 0], stop: 4, ...WQI_CONTACT[path] },
      { f: second, n: 3, seg: limb1, pad: 29, dmg: damages[1], stun: 29, bstun: 12, kb: [20, 0], stop: 5, ...WQI_CONTACT[path] },
      { f: last, n: 4, seg: limb2, pad: 30, dmg: damages[2], stun: 34, bstun: 17, kb: [505, 0], stop: 10, big: 2,
        ...WQI_CONTACT[path], ...reaction },
    ],
    noPush: cross ? [startCross, endCross] : undefined,
    ev: [[first, 'wqiComboPrint', { path, beat: 0 }], [second, 'wqiComboPrint', { path, beat: 1 }],
      [last, 'wqiComboPrint', { path, beat: 2 }]],
    script(M, F, O, f) {
      if (cross && f >= startCross && f <= endCross) {
        wqiCross(M, F, O, f, startCross, endCross, cross);
      } else if (advance && f <= first + 1) {
        const prev = histAt(O, 0);
        if (prev) chaseTo(F, prev, 83, advance);
      }
    },
  };
}

Object.assign(MOVES.weiqi, {
  LC: wqiFinish('Três Pontos', 5, 26, 15, [0, 9, 21], [30, 32, 54],
    [WQI_REAR_B, WQI_DOT_W, WQI_DOT_H, WQI_DOT_R, WQI_DOT_TWO, WQI_BOWL_W, WQI_PALM_BOTH],
    [WQI_ARM, WQI_REAR, WQI_PALMS], 'ivory', {}, { advance: 300 }),
  LCF: wqiFinish('Linha de Avanço', 6, 28, 17, [0, 10, 23], [30, 34, 56],
    [WQI_LINE_B, WQI_FORWARD_W, WQI_FORWARD_H, WQI_DIAG_W, WQI_LINE_B, WQI_BOWL_W, WQI_SHOULDER_OUT],
    [WQI_ARM, WQI_REAR, WQI_ARM], 'silk', { kb: [960, -245], akb: [960, -300], wb: true }, { advance: 460 }),
  LCD: wqiFinish('Canto Vazio', 5, 28, 16, [0, 9, 22], [28, 32, 56],
    [WQI_BASE_B, WQI_LOW_W, WQI_BASE_B, WQI_SEAL_W, WQI_LID_LOW, WQI_LOW_W, WQI_SLEEVE_LOW],
    [WQI_REAR, WQI_ARM, WQI_REAR], 'snow', { kb: [430, -270], kd: true, h: 'low' }, { advance: 340 }),
  LCU: wqiFinish('Escada de Jade', 6, 30, 18, [0, 9, 24], [32, 32, 56],
    [WQI_UP_B, WQI_UP_W, WQI_UP_B, WQI_FORWARD_W, WQI_SHOULDER_UP, WQI_UP_W, WQI_PIN_HIGH],
    [WQI_REAR, WQI_ARM, WQI_ARM], 'copper', { kb: [240, -830], akb: [240, -870] }, { advance: 330 }),
  LCB: wqiFinish('Mão Escondida', 6, 28, 16, [0, 8, 24], [30, 30, 58],
    [WQI_REAR_B, WQI_BACK_W, WQI_BACK_H, WQI_HIDE_ELBOW, WQI_REAR_B, WQI_HIDE_ELBOW, WQI_ELBOW_OUT],
    [WQI_ARM, WQI_REAR, WQI_REAR], 'lacquer', { kb: [675, 0] }, { cross: 74, advance: 300 }),
  KC: wqiFinish('Passos de Pedra', 6, 28, 16, [0, 9, 22], [36, 38, 58],
    [WQI_KICK_B, WQI_KICK_W, WQI_KICK_H, WQI_CEDAR_W, WQI_KICK_B, WQI_RISE_W, WQI_KNEE_OUT],
    [WQI_KICK, WQI_HEEL, [WQI_KNEE, WQI_KICK]], 'cedar', { kb: [470, -230], kd: true }, { advance: 350 }),
  KCF: wqiFinish('Ponte Oblíqua', 7, 30, 18, [0, 11, 25], [38, 38, 60],
    [WQI_DIAG_B, WQI_DIAG_W, WQI_DIAG_H, WQI_RISE_W, WQI_BRIDGE_UP, WQI_DIAG_W, WQI_BRIDGE_OUT],
    [WQI_KICK, WQI_KICK, WQI_KICK], 'silk', { kb: [1000, -225], wb: true }, { advance: 475 }),
  KCD: wqiFinish('Borda Rente', 6, 29, 17, [0, 10, 24], [34, 38, 60],
    [WQI_SWEEP_B, WQI_LOW_W, WQI_LOW_H, WQI_SWEEP_ARM, WQI_SWEEP_B, WQI_SWEEP_ARM, WQI_SWEEP_OUT],
    [WQI_KICK, WQI_HEEL, WQI_HEEL], 'snow', { kb: [490, -260], kd: true, h: 'low' }, { advance: 390 }),
  KCU: wqiFinish('Quatro Cantos', 7, 31, 19, [0, 10, 25], [36, 40, 62],
    [WQI_HIGH_B, WQI_RISE_W, WQI_HIGH_B, WQI_RISE_R, WQI_SQUARE_TOP, WQI_SQUARE_TOP, WQI_SQUARE_END],
    [WQI_KICK, WQI_KICK, WQI_KICK], 'copper', { kb: [320, -465], akb: [300, 490], gb: true }, { advance: 330 }),
  KCB: wqiFinish('Troca de Margem', 7, 30, 18, [0, 9, 25], [38, 38, 62],
    [WQI_CROSS_B, WQI_CEDAR_W, WQI_CEDAR_H, WQI_REAR_B, WQI_CROSS_B, WQI_HIDE_ELBOW, WQI_REAR_OUT],
    [WQI_HEEL, WQI_HEEL, WQI_HEEL], 'cedar', { kb: [765, 0] }, { cross: 61, advance: 310 }),
});
