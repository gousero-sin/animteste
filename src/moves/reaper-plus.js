// Ceifador de Sangue — golpes por direção e o combo fluido parado. Cortes que avançam, sobem, varrem as canelas e recuam;
// a Ceifa Rasteira que derruba e a Volta Completa (o corpo inteiro gira com a foice e arremessa até a parede); botas: a
// avançada, a joelhada que lança e o coice. Todo corte de lâmina abre sangria (`cut`, reaper.js). O combo fluido parado é a
// Colheita Contínua: três cortes curtos, o gancho que arrasta o oponente de joelhos para perto e a ceifada que colhe tudo.
// Convenção: a foice girando com `sa` crescendo leva a lâmina na frente; girando com `sa` decrescendo, a lâmina é torcida
// (`aux: 1`) para continuar na frente.
'use strict';

Object.assign(CHAR_DEFS.reaper.poses, cfPoses({
  // passo cortante: a foice vem de trás e baixo e varre reta na altura da cintura
  cpLFW: { hip: [-14, -70], ln: 8, hd: 6, hF: [-24, 18], hB: [-36, 24], fF: [34, 0], fB: [-50, 0], sa: 150, sg: 110, aux: 1 },
  cpLF: { hip: [20, -66], ln: 26, hd: -4, hF: [56, 6], hB: [-20, 24], fF: [66, 0], fB: [-44, 0], sa: -8, sg: 110, aux: 1 },
  // lâmina alta: a ponta sai baixa na frente e sobe enganchando o queixo
  cpLUW: { hip: [-6, -60], ln: 26, hd: 8, hF: [30, 26], hB: [-18, 30], fF: [42, 0], fB: [-44, 0], sa: 70, sg: 96, aux: 1 },
  cpLU: { hip: [8, -84], ln: -6, hd: -14, hF: [46, -30], hB: [-26, 14], fF: [46, 0], fB: [-40, 0], sa: -64, sg: 96, aux: 1 },
  // ceifa baixa: agachado, a lâmina varre rente às canelas
  cpLDW: { hip: [-12, -50], ln: 26, hd: 8, hF: [-16, 34], hB: [-30, 36], fF: [36, 0], fB: [-48, 0], sa: 160, sg: 104, aux: 1 },
  cpLD: { hip: [14, -46], ln: 34, hd: 0, hF: [56, 30], hB: [-10, 34], fF: [60, 0], fB: [-50, 0], sa: 26, sg: 104, aux: 1 },
  // gancho recuante: corte curto de cima e o salto para trás
  cpLBW: { hip: [-6, -80], ln: -10, hd: 4, hF: [10, -54], hB: [-30, 4], fF: [38, 0], fB: [-42, 0], sa: -134, sg: 90 },
  cpLB: { hip: [-6, -74], ln: 12, hd: 0, hF: [56, -6], hB: [-24, 20], fF: [34, 0], fB: [-50, 0], sa: 16, sg: 90 },
  cpHop: { hip: [-24, -86], ln: -14, hd: 6, hF: [36, 0], hB: [-30, 10], fF: [20, -14], fB: [-40, -10], sa: -40, sg: 90 },
  // ceifa rasteira: a foice inteira rente ao chão, o corpo quase deitado
  cpHDW: { hip: [-12, -52], ln: 22, hd: 8, hF: [-30, 26], hB: [-40, 30], fF: [40, 0], fB: [-52, 0], sa: 196, sg: 120, aux: 1 },
  cpHD: { hip: [18, -40], ln: 40, hd: -6, hF: [60, 30], hB: [4, 36], fF: [66, 0], fB: [-56, 0], sa: 18, sg: 120, aux: 1 },
  cpHDEnd: { hip: [12, -46], ln: 30, hd: 6, hF: [40, 20], hB: [-20, 30], fF: [60, 0], fB: [-54, 0], sa: -36, sg: 120, aux: 1 },
  // volta completa: o corpo gira com a foice estendida
  cpSpinW: { hip: [-10, -76], ln: -6, hd: 4, hF: [-10, 10], hB: [-30, 20], fF: [36, 0], fB: [-46, 0], sa: 182, sg: 130, aux: 1 },
  cpSpinBack: { hip: [2, -76], ln: 8, hd: -2, hF: [-50, -6], hB: [-30, 10], fF: [44, 0], fB: [-42, 0], sa: 160, sg: 130, aux: 1 },
  cpSpin: { hip: [12, -72], ln: 16, hd: -4, hF: [58, -8], hB: [-20, 16], fF: [54, 0], fB: [-46, 0], sa: -4, sg: 130, aux: 1 },
  // botas
  cpCrane: { hip: [-6, -84], ln: -6, hd: 0, hF: [-24, -4], hB: [-30, 20], fF: [26, -44], fB: [-14, 0], sa: -150, sg: 60 },
  cpSideKick: { hip: [10, -88], ln: -34, hd: 14, hF: [-26, 6], hB: [-34, 18], fF: [104, -74], fB: [-16, -6], sa: -160, sg: 60 },
  cpKneeW: { hip: [-2, -70], ln: 14, hd: 0, hF: [-20, 10], hB: [-30, 26], fF: [36, 0], fB: [-36, 0], sa: -140, sg: 60 },
  cpKnee: { hip: [6, -96], ln: -18, hd: -12, hF: [-20, -6], hB: [-34, 14], fF: [54, -86], fB: [-10, -6], sa: -150, sg: 60 },
  cpChamber: { hip: [-4, -88], ln: -6, hd: 0, hF: [-20, 0], hB: [-30, 22], fF: [30, -50], fB: [-10, 0], sa: -150, sg: 60 },
  cpBackKick: { hip: [6, -86], ln: 26, hd: 10, hF: [-16, 10], hB: [-30, 26], fF: [24, 0], fB: [-102, -84], sa: -150, sg: 60 },
}));

Object.assign(MOVES.reaper, {
  LF: {
    name: 'Passo Cortante', s: 6, a: 3, r: 14,
    anim: [[0, 'ready'], [3, { p: 'cpLFW', gh: 0.2 }, 'o'], [6, { p: 'cpLF', gh: 0.9 }, 'snap'], [9, { p: 'cpLF', gh: 0.3 }], [15, { p: 'cpLF', sa: -40, gh: 0 }, 'o'], [23, 'ready', 'sine']],
    vel: [[0, 0], [3, 540], [8, 200], [11, 0]],
    hits: [{ f: 6, n: 3, seg: CF_SCL, pad: 17, dmg: 36, stun: 19, bstun: 11, kb: [230, 0], stop: 4, h: 'mid', fx: 'cfCut', sfx: 'cfSlash', cut: 8 }],
    ev: [[3, 'cfStep'], [6, 'cfSwing']],
  },
  LU: {
    name: 'Lâmina Alta', s: 6, a: 4, r: 14,
    anim: [[0, 'ready'], [3, { p: 'cpLUW', gh: 0.2 }, 'o'], [6, { p: 'cpLU', sa: -20, hF: [54, -8], gh: 0.9 }, 'snap'], [9, { p: 'cpLU', gh: 0.6 }], [14, { p: 'cpLU', gh: 0 }], [24, 'ready', 'sine']],
    vel: [[0, 0], [3, 150], [7, 0]],
    hits: [{ f: 6, n: 4, seg: CF_SCL, pad: 18, dmg: 36, stun: 22, bstun: 11, kb: [60, -560], akb: [60, -640], stop: 4, h: 'high', fx: 'cfCut', sfx: 'cfSlash', cut: 8 }],
    ev: [[6, 'cfRiseArc']],
  },
  LD: {
    name: 'Ceifa Baixa', s: 6, a: 3, r: 13,
    anim: [[0, 'ready'], [3, { p: 'cpLDW', gh: 0.2 }, 'o'], [6, { p: 'cpLD', gh: 0.9 }, 'snap'], [9, { p: 'cpLD', gh: 0.3 }], [15, { p: 'cpLD', sa: -10, gh: 0 }, 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 200], [7, 0]],
    hits: [{ f: 6, n: 3, seg: CF_SCL, pad: 18, dmg: 34, stun: 18, bstun: 11, kb: [170, 0], stop: 4, h: 'low', fx: 'cfCut', sfx: 'cfSlash', cut: 8 }],
    ev: [[6, 'cfSwing']],
  },
  LB: {
    name: 'Gancho Recuante', s: 5, a: 4, r: 15,
    anim: [[0, 'ready'], [2, { p: 'cpLBW', gh: 0.2 }, 'o'], [5, { p: 'cpLB', gh: 0.9 }, 'snap'], [9, { p: 'cpLB', gh: 0.3 }], [14, { p: 'cpHop', gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [6, -80], [9, -420], [14, -120], [17, 0]],
    hits: [{ f: 5, n: 4, seg: CF_SCL, pad: 17, dmg: 34, stun: 18, bstun: 12, kb: [280, 0], stop: 4, h: 'high', fx: 'cfCut', sfx: 'cfSlash', cut: 8 }],
    ev: [[5, 'cfSwing']],
  },
  HD: {
    name: 'Ceifa Rasteira', s: 14, a: 4, r: 22,
    anim: [[0, 'ready'], [7, { p: 'cpHDW', gh: 0.2 }, 'o'], [11, { p: 'cpHDW', hip: [-16, -48], glow: 0.6 }], [14, { p: 'cpHD', gh: 1 }, 'snap'], [18, { p: 'cpHD', gh: 0.3 }], [28, { p: 'cpHDEnd', gh: 0 }, 'o'], [40, 'ready', 'sine']],
    vel: [[0, 0], [10, 0], [12, 260], [16, 0]],
    hits: [{ f: 14, n: 4, seg: CF_SCL, pad: 20, dmg: 86, stun: 24, bstun: 14, kb: [260, -300], kd: true, stop: 8, h: 'low', fx: 'cfCutBig', sfx: 'cfHeavy', big: 1, g: 30, chip: 4, cut: 18 }],
    ev: [[7, 'cfRaise'], [14, 'cfSweepDust']],
  },
  HB: {
    name: 'Volta Completa', s: 15, a: 5, r: 18,
    anim: [
      [0, 'ready'], [6, { p: 'cpSpinW', turn: 0, gh: 0.2 }, 'o'], [10, { p: 'cpSpinBack', turn: 0.6, gh: 0.6 }, 'i2'], [13, { p: 'cpSpin', turn: 1.3, sa: 60, gh: 0.8 }],
      [15, { p: 'cpSpin', turn: 2, gh: 1 }, 'o'], [20, { p: 'cpSpin', turn: 2, sa: -50, gh: 0.4 }], [38, { p: 'ready', turn: 2 }, 'sine'],
    ],
    vel: [[0, 0], [8, 160], [17, 80], [21, 0]],
    hits: [{ f: 15, n: 5, seg: CF_SCL, pad: 20, dmg: 88, stun: 26, bstun: 16, kb: [740, -260], wb: true, stop: 9, h: 'mid', fx: 'cfCutBig', sfx: 'cfHeavy', big: 1, chip: 4, cut: 18 }],
    ev: [[6, 'cfSpinStart'], [13, 'cfSwing']],
  },
  KF: {
    name: 'Bota Avançada', s: 7, a: 6, r: 17,
    anim: [[0, 'ready'], [3, 'cpCrane', 'o'], [7, { p: 'cpSideKick', gh: 0.8 }, 'snap'], [13, { p: 'cpSideKick', gh: 0.3 }], [21, { p: 'cpCrane', gh: 0 }, 'o'], [30, 'ready', 'sine']],
    vel: [[0, 0], [3, 100], [6, 380], [12, 160], [16, 0]],
    hits: [{ f: 7, n: 6, seg: CF_LEG_HIP, pad: 20, dmg: 58, stun: 24, bstun: 14, kb: [560, 0], stop: 6, h: 'mid', fx: 'cfKick', sfx: 'cfKick', big: 1 }],
    ev: [[3, 'cfStep']],
  },
  KU: {
    name: 'Joelhada da Forca', s: 8, a: 5, r: 22, landEnds: true, landLag: 8,
    anim: [[0, 'ready'], [4, 'cpKneeW', 'o'], [8, { p: 'cpKnee', gh: 0.8 }, 'snap'], [12, { p: 'cpKnee', fF: [40, -120], gh: 0.4 }], [20, { p: CF_AIR, gh: 0 }, 'o'], [35, 'ready', 'sine']],
    vel: [[0, 0], [3, 240], [8, 60]],
    impulse: [[8, -740, 60]],
    hits: [{ f: 8, n: 5, seg: CF_LEG_HIP, pad: 22, dmg: 54, stun: 30, kb: [70, -1120], akb: [70, -1060], stop: 6, h: 'mid', fx: 'cfKick', sfx: 'cfKick', big: 1 }],
    jc: true, cw: [8, 26],
  },
  KB: {
    name: 'Coice da Cova', s: 9, a: 5, r: 19,
    anim: [[0, 'ready'], [5, { p: 'cpChamber', turn: 0.5 }, 'i2'], [9, { p: 'cpBackKick', turn: 1, gh: 0.7 }, 'snap'], [14, { p: 'cpBackKick', turn: 1.15, gh: 0.3 }], [21, { p: 'ready', turn: 2, gh: 0 }, 'o'], [33, { p: 'ready', turn: 2 }, 'sine']],
    hits: [{ f: 9, n: 5, seg: CF_HEEL_HIP, pad: 20, dmg: 60, stun: 24, bstun: 15, kb: [560, 0], stop: 6, h: 'high', fx: 'cfKick', sfx: 'cfKick', big: 1 }],
  },
  // colheita contínua: três cortes curtos (sangria), o gancho que arrasta o oponente de joelhos até a lâmina e a ceifada
  // de cima que colhe toda a sangria aberta
  LC: {
    name: 'Colheita Contínua', s: 3, a: 29, r: 22, multi: true,
    anim: [
      [0, 'cfL1End'], [1, { p: 'cfL1W', gh: 0.2 }, 'o'], [3, { p: 'cfL1', gh: 1 }, 'snap'],
      [5, { p: 'cfL2W', gh: 0.2 }, 'o'], [7, { p: 'cfL2', gh: 1 }, 'snap'],
      [9, { p: 'cfL1W', gh: 0.2 }, 'o'], [11, { p: 'cfL1', hip: [16, -70], gh: 1 }, 'snap'],
      [13, { p: 'cfL3W', gh: 0.2 }, 'o'], [16, { p: 'cfL3', gh: 1 }, 'snap'], [19, { p: 'cfL3Pull', gh: 0.5 }, 'o'],
      [22, { p: 'cfHW', glow: 1, gh: 0.2 }, 'o'], [26, { p: 'cfHW', hip: [-20, -90], glow: 1 }], [28, { p: 'cfHHit', gh: 1, glow: 1 }, 'snap'],
      [34, { p: 'cfHHit', gh: 0.4 }], [44, { p: 'cfHEnd', gh: 0 }], [54, 'ready', 'sine'],
    ],
    vel: [[0, 0], [1, 220], [12, 160], [13, 0], [26, 0], [27, 200], [30, 0]],
    script(M, F, O, f) { cfGrip(M, F, O, f, 18, 26, { mask: 8, joint: 'hF', ground: true, dx: 78, k: 0.4 }); },
    hits: [
      { f: 3, n: 2, seg: CF_SCL, pad: 17, dmg: 18, stun: 22, bstun: 9, kb: [100, 0], stop: 3, h: 'mid', fx: 'cfCut', sfx: 'cfSlash', cut: 6 },
      { f: 7, n: 2, seg: CF_TW, pad: 19, dmg: 18, stun: 22, bstun: 9, kb: [100, 0], stop: 3, h: 'mid', fx: 'cfCut', sfx: 'cfSlash', cut: 6 },
      { f: 11, n: 2, seg: CF_SCL, pad: 17, dmg: 20, stun: 24, bstun: 10, kb: [90, 0], stop: 3, h: 'mid', fx: 'cfCut', sfx: 'cfSlash', cut: 6 },
      { f: 16, n: 3, seg: CF_SCL, pad: 22, dmg: 24, stun: 30, bstun: 12, kb: [40, 0], pullTo: 70, stop: 5, h: 'high', fx: 'cfHook', sfx: 'cfHook', cut: 8 },
      { f: 28, n: 4, seg: CF_SCL, pad: 22, dmg: 48, stun: 34, bstun: 16, kb: [520, -620], akb: [520, -640], stop: 10, h: 'high', fx: 'cfCutHuge', sfx: 'cfHeavy', big: 2, reap: 1 },
    ],
    ev: [[3, 'cfSwing'], [7, 'cfSwing'], [11, 'cfSwing'], [16, 'cfYank'], [22, 'cfRaise'], [28, 'scytheChop']],
    cancel: ['X'], cw: [29, 46],
  },
});

// rotas novas da IA (as sequências entram sozinhas); o plano e o alcance continuam os da base
AI_PLUS.reaper = {
  poke: ['L1', 'LF', 'LD', 'K', 'KD', 'KF', 'HF', 'SN'], antiAir: ['HU', 'LU', 'KU', 'SU'],
  combos: [['L1', 'L2', 'LC'], ['LF', 'L2', 'LC'], ['L1', 'L2', 'L3', 'SD'], ['L1', 'L2', 'SN'], ['L1', 'L2', 'SF'], ['L1', 'L2', 'SU'], ['K', 'KU', 'J', 'JL', 'JK'], ['LB', 'SN'], ['HD', 'SD'], ['HB'], ['L1', 'L2', 'HU', 'J', 'JL', 'JSD']],
};
