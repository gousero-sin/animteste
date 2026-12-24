// Lina — golpes com direção (leve e chute para → ↑ ↓ ←) e a etapa 2 de cada sequência. O correio de perto: a borda do
// envelope, a palma que sobe, a joelheira rente, o revés recuando, a passada longa, a meia-lua de pipa e o coice de mula;
// na etapa 2, o segundo envelope, a palma alta, o raspão de canela, a alça puxada, a ponta do pé, o passo sobre a guarda,
// a rasteira dupla, o joelho em mola e o pé recolhido. Os combos fluidos que fecham cada sequência estão em
// lina-combos.js.
'use strict';

Object.assign(LNA_DEF.poses, lnaPoses({
  // envelope em riste: a borda do envelope estocada à frente, o passo curto atrás dela
  lnaPokeW: { hip: [-8, -76], ln: 0, hd: -2, hF: [10, -8], hB: [10, 16], fF: [32, 0], fB: [-38, 0] },
  lnaPoke: { hip: [14, -72], ln: 22, hd: -10, hF: [64, -20], hB: [-16, 18], fF: [56, 0], fB: [-32, -4] },
  lnaPokeEnd: { hip: [10, -74], ln: 14, hd: -6, hF: [46, -10], hB: [-12, 16], fF: [52, 0], fB: [-34, 0] },
  lnaPoke2: { hip: [18, -70], ln: 26, hd: -12, hF: [24, 4], hB: [62, -12], fF: [60, 0], fB: [-30, -6] },
  // palma de céu: a palma sobe por baixo do queixo do rival
  lnaPalmUpW: { hip: [-4, -62], ln: 18, hd: -4, hF: [22, 26], hB: [-12, 18], fF: [36, 0], fB: [-36, 0] },
  lnaPalmUp: { hip: [8, -86], ln: -4, hd: -16, hF: [42, -46], hB: [-22, 10], fF: [40, 0], fB: [-30, -4] },
  lnaPalmUp2: { hip: [10, -88], ln: -8, hd: -18, hF: [-8, 2], hB: [40, -52], fF: [42, 0], fB: [-28, -6] },
  // toque de joelheira: agachada, a canela com a joelheira raspa rente
  lnaLowW: { hip: [-4, -52], ln: 20, hd: -4, hF: [30, 14], hB: [-6, 24], fF: [34, 0], fB: [-36, 0] },
  lnaLow: { hip: [4, -44], ln: 26, hd: -8, hF: [30, 18], hB: [-10, 22], fF: [84, -8], fB: [-34, 0] },
  lnaLow2: { hip: [6, -42], ln: 28, hd: -8, hF: [34, 20], hB: [-8, 24], fF: [-10, 0], fB: [86, -6] },
  // recuo de carteiro: dá um passo atrás e o revés da mão estala à frente
  lnaBackW: { hip: [-10, -76], ln: -6, hd: 2, hF: [-6, -10], hB: [12, 14], fF: [30, 0], fB: [-42, 0] },
  lnaBack: { hip: [-4, -74], ln: 16, hd: -8, hF: [60, -26], hB: [-20, 16], fF: [34, 0], fB: [-50, 0] },
  lnaBackRet: { hip: [-12, -75], ln: 2, hd: -2, hF: [40, -14], hB: [-16, 16], fF: [32, 0], fB: [-46, 0] },
  // alça puxada: a mão de trás puxa a alça e a bolsa bate de lado
  lnaStrapPull: { hip: [6, -74], ln: 16, hd: -6, hF: [16, 4], hB: [58, 4], fF: [46, 0], fB: [-36, 0] },
  // passada longa: o chute lateral com o passo
  lnaSideW: { hip: [-6, -80], ln: -6, hd: 2, hF: [24, -14], hB: [-24, 6], fF: [26, -34], fB: [-32, 0] },
  lnaSide: { hip: [12, -80], ln: -24, hd: 6, hF: [16, -20], hB: [-36, -4], fF: [96, -56], fB: [-24, 0] },
  lnaSideEnd: { hip: [14, -78], ln: -12, hd: 2, hF: [22, -14], hB: [-32, 4], fF: [66, -24], fB: [-24, 0] },
  lnaSide2: { hip: [20, -80], ln: -26, hd: 6, hF: [14, -22], hB: [-38, -6], fF: [-20, 0], fB: [96, -60] },
  // meia-lua de pipa: o pé sobe em arco por fora
  lnaCrescW: { hip: [-4, -80], ln: 0, hd: -2, hF: [28, -16], hB: [-22, 8], fF: [18, -30], fB: [-32, 0] },
  lnaCresc: { hip: [6, -82], ln: -18, hd: 4, hF: [22, -22], hB: [-34, -2], fF: [66, -106], fB: [-26, 0] },
  lnaCrescEnd: { hip: [8, -80], ln: -10, hd: 2, hF: [26, -14], hB: [-30, 4], fF: [64, -42], fB: [-26, 0] },
  lnaKneeSpring: { hip: [8, -86], ln: -10, hd: 0, hF: [24, -22], hB: [-30, -6], fF: [40, -62], fB: [-24, 0] },
  // coice de mula: vira de costas e o calcanhar estala para trás (para o rival)
  lnaMuleW: { hip: [-4, -74], ln: 24, hd: 8, hF: [16, 20], hB: [-6, 24], fF: [16, 0], fB: [-30, 0], rot: 0 },
  // (com o giro em 1 o corpo está de costas e espelhado: o pé que vai para trás na pose chega à frente, no rival)
  lnaMule: { hip: [8, -76], ln: 30, hd: 12, hF: [22, 22], hB: [-4, 26], fF: [-96, -48], fB: [28, 0] },
  lnaMuleEnd: { hip: [-6, -76], ln: -20, hd: 8, hF: [-26, 16], hB: [-38, 10], fF: [60, -20], fB: [-26, 0] },
  lnaToe: { hip: [6, -80], ln: -10, hd: 2, hF: [26, -16], hB: [-30, 2], fF: [86, -30], fB: [-28, 0] },
}));

Object.assign(MOVES.lina, {
  // ================= leve com direção =================
  LF: {
    name: 'Envelope em Riste', s: 7, a: 3, r: 12,
    anim: [[0, 'ready'], [3, 'lnaPokeW', 'o'], [7, { p: 'lnaPoke', gh: 0.4 }, 'snap'], [10, 'lnaPoke'], [14, 'lnaPokeEnd', 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [4, 0], [7, 700], [11, 0]],
    hits: [{ f: 7, n: 3, seg: LNA_ARM_F, pad: 10, dmg: 40, stun: 20, bstun: 12, kb: [220, 0], stop: 5, h: 'mid', fx: 'lnaEdge', sfx: 'lnaPaper' }],
    ev: [[3, 'lnaPushFx'], [7, 'lnaEdgeFx']],
    cancel: ['S', 'X'], cw: [7, 18],
  },
  LU: {
    name: 'Palma de Céu', s: 6, a: 4, r: 13,
    anim: [[0, 'ready'], [2, 'lnaPalmUpW', 'o'], [6, { p: 'lnaPalmUp', gh: 0.5 }, 'snap'], [10, 'lnaPalmUp'], [15, { p: 'lnaPalmUpW', hip: [0, -70] }, 'o'], [23, 'ready', 'sine']],
    vel: [[0, 0], [2, 280], [7, 0]],
    hits: [{ f: 6, n: 4, seg: LNA_ARM_F, pad: 20, dmg: 36, stun: 20, bstun: 11, kb: [160, 0], akb: [140, -420], stop: 5, h: 'mid', fx: 'lnaStamp', sfx: 'lnaPalm' }],
    ev: [[6, 'lnaPalmFx']],
    cancel: ['S', 'X'], cw: [6, 18],
  },
  LD: {
    name: 'Toque de Joelheira', s: 5, a: 3, r: 11,
    anim: [[0, 'ready'], [2, 'lnaLowW', 'o'], [5, { p: 'lnaLow', gh: 0.4 }, 'snap'], [8, 'lnaLow'], [12, 'lnaLowW', 'o'], [19, 'ready', 'sine']],
    vel: [[0, 0], [2, 80], [6, 0]],
    hits: [{ f: 5, n: 3, seg: LNA_LEG_F, pad: 18, dmg: 32, stun: 18, bstun: 11, kb: [180, 0], stop: 5, h: 'low', fx: 'lnaKick', sfx: 'lnaKnee' }],
    ev: [[5, 'lnaSweepFx']],
    cancel: ['S', 'X'], cw: [5, 15],
  },
  LB: {
    name: 'Recuo de Carteiro', s: 7, a: 3, r: 12,
    anim: [[0, 'ready'], [3, 'lnaBackW', 'o'], [7, { p: 'lnaBack', gh: 0.4 }, 'snap'], [10, 'lnaBack'], [14, 'lnaBackRet', 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [7, 0], [8, -720], [12, -260], [14, 0]],
    hits: [{ f: 7, n: 3, seg: LNA_ARM_F, pad: 40, dmg: 38, stun: 20, bstun: 12, kb: [200, 0], stop: 5, h: 'mid', fx: 'lnaStamp', sfx: 'lnaSlap' }],
    ev: [[7, 'lnaPalmFx']],
    cancel: ['S', 'X'], cw: [7, 18],
  },
  // ================= chute com direção =================
  KF: {
    name: 'Passada Longa', s: 9, a: 4, r: 14,
    anim: [[0, 'ready'], [4, 'lnaSideW', 'o'], [9, { p: 'lnaSide', gh: 0.5 }, 'snap'], [13, 'lnaSide'], [18, { p: 'lnaSideEnd', gh: 0 }, 'o'], [27, 'ready', 'sine']],
    vel: [[0, 0], [4, 540], [9, 80], [11, 0]],
    hits: [{ f: 9, n: 4, seg: LNA_LEG_HIP_F, pad: 24, dmg: 56, stun: 21, bstun: 13, kb: [400, 0], stop: 6, h: 'mid', fx: 'lnaKick', sfx: 'lnaKick' }],
    ev: [[4, 'lnaPushFx'], [9, 'lnaKickFx']],
    cancel: ['S', 'X'], cw: [9, 20],
  },
  KU: {
    name: 'Meia-Lua de Pipa', s: 8, a: 5, r: 15,
    anim: [[0, 'ready'], [3, 'lnaCrescW', 'o'], [8, { p: 'lnaCresc', gh: 0.6 }, 'snap'], [13, 'lnaCresc'], [18, { p: 'lnaCrescEnd', gh: 0 }, 'o'], [28, 'ready', 'sine']],
    vel: [[0, 0], [3, 400], [8, 0]],
    hits: [{ f: 8, n: 5, seg: LNA_LEG_HIP_F, pad: 22, dmg: 54, stun: 22, bstun: 13, kb: [170, 0], akb: [140, -460], stop: 6, h: 'mid', fx: 'lnaKick', sfx: 'lnaWhoosh' }],
    ev: [[8, 'lnaCrescFx']],
    cancel: ['S', 'X'], cw: [8, 22],
  },
  KB: {
    name: 'Coice de Mula', s: 10, a: 3, r: 16,
    anim: [[0, 'ready'], [5, { p: 'lnaMuleW', turn: 0.6 }, 'o'], [10, { p: 'lnaMule', turn: 1, gh: 0.6 }, 'snap'], [13, { p: 'lnaMule', turn: 1 }], [20, { p: 'lnaMuleEnd', turn: 1.6, gh: 0 }, 'o'], [28, { p: 'ready', turn: 2 }, 'sine'], [29, { p: 'ready', turn: 0 }, 'h']],
    vel: [[0, 0], [5, 200], [10, 380], [13, 0]],
    hits: [{ f: 10, n: 3, seg: LNA_LEG_HIP_F, pad: 26, dmg: 60, stun: 22, bstun: 14, kb: [560, 0], stop: 8, h: 'mid', fx: 'lnaKick', sfx: 'lnaHeel', big: 1 }],
    ev: [[5, 'lnaPushFx'], [10, 'lnaHeelFx']],
    cancel: ['S', 'X'], cw: [10, 22],
  },
  // ================= etapa 2 =================
  LF2: {
    name: 'Segundo Envelope', s: 5, a: 3, r: 12,
    anim: [[0, 'lnaPoke'], [2, { p: 'lnaPokeW', gh: 0.2 }, 'o'], [5, { p: 'lnaPoke2', gh: 0.4 }, 'snap'], [8, 'lnaPoke2'], [12, 'lnaPokeEnd', 'o'], [20, 'ready', 'sine']],
    vel: [[0, 0], [2, 360], [6, 0]],
    hits: [{ f: 5, n: 3, seg: LNA_ARM_B, pad: 18, dmg: 30, stun: 22, bstun: 12, kb: [180, 0], stop: 5, h: 'mid', fx: 'lnaEdge', sfx: 'lnaPaper' }],
    ev: [[5, 'lnaEdgeFx']],
  },
  LU2: {
    name: 'Palma Alta', s: 5, a: 3, r: 12,
    anim: [[0, 'lnaPalmUp'], [2, { p: 'lnaPalmUpW', gh: 0.2 }, 'o'], [5, { p: 'lnaPalmUp2', gh: 0.5 }, 'snap'], [8, 'lnaPalmUp2'], [12, { p: 'lnaPalmUpW', hip: [0, -70] }, 'o'], [20, 'ready', 'sine']],
    vel: [[0, 0], [2, 240], [6, 0]],
    hits: [{ f: 5, n: 3, seg: LNA_ARM_B, pad: 20, dmg: 30, stun: 22, bstun: 12, kb: [140, 0], akb: [120, -360], stop: 5, h: 'mid', fx: 'lnaStamp', sfx: 'lnaPalm' }],
    ev: [[5, 'lnaPalmFx']],
  },
  LD2: {
    name: 'Raspão de Canela', s: 5, a: 3, r: 12,
    anim: [[0, 'lnaLow'], [2, { p: 'lnaLowW', gh: 0.2 }, 'o'], [5, { p: 'lnaLow2', gh: 0.4 }, 'snap'], [8, 'lnaLow2'], [12, 'lnaLowW', 'o'], [20, 'ready', 'sine']],
    vel: [[0, 0], [2, 260], [6, 0]],
    hits: [{ f: 5, n: 3, seg: LNA_LEG_HIP_B, pad: 18, dmg: 28, stun: 22, bstun: 11, kb: [160, 0], stop: 5, h: 'low', fx: 'lnaKick', sfx: 'lnaSweep' }],
    ev: [[5, 'lnaSweepFx']],
  },
  LB2: {
    name: 'Alça Puxada', s: 6, a: 3, r: 12,
    anim: [[0, 'lnaBackRet'], [3, { p: 'lnaBackW', gh: 0.2 }, 'o'], [6, { p: 'lnaStrapPull', gh: 0.5 }, 'snap'], [9, 'lnaStrapPull'], [13, 'lnaJab2End', 'o'], [21, 'ready', 'sine']],
    vel: [[0, 0], [2, 320], [7, 0]],
    hits: [{ f: 6, n: 3, seg: LNA_ARM_B, pad: 22, dmg: 30, stun: 22, bstun: 12, kb: [-60, 0], stop: 5, h: 'mid', fx: 'lnaBag', sfx: 'lnaBag' }],
    ev: [[6, 'lnaBagFx']],
  },
  K2: {
    name: 'Ponta do Pé', s: 6, a: 3, r: 13,
    anim: [[0, 'lnaKick'], [3, { p: 'lnaKickW', gh: 0.2 }, 'o'], [6, { p: 'lnaToe', gh: 0.5 }, 'snap'], [9, 'lnaToe'], [14, { p: 'lnaKickEnd', gh: 0 }, 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [2, 300], [7, 0]],
    hits: [{ f: 6, n: 3, seg: LNA_LEG_HIP_F, pad: 20, dmg: 38, stun: 22, bstun: 12, kb: [220, 0], stop: 6, h: 'mid', fx: 'lnaKick', sfx: 'lnaKick' }],
    ev: [[6, 'lnaKickFx']],
  },
  KF2: {
    name: 'Passo Sobre a Guarda', s: 7, a: 3, r: 13,
    anim: [[0, 'lnaSide'], [3, { p: 'lnaSideW', gh: 0.2 }, 'o'], [7, { p: 'lnaSide2', gh: 0.5 }, 'snap'], [10, 'lnaSide2'], [15, { p: 'lnaSideEnd', gh: 0 }, 'o'], [23, 'ready', 'sine']],
    vel: [[0, 0], [3, 420], [8, 0]],
    hits: [{ f: 7, n: 3, seg: LNA_LEG_HIP_B, pad: 20, dmg: 40, stun: 22, bstun: 12, kb: [200, 0], stop: 6, h: 'mid', fx: 'lnaKick', sfx: 'lnaKick' }],
    ev: [[7, 'lnaKickFx']],
  },
  KD2: {
    name: 'Rasteira Dupla', s: 7, a: 3, r: 13,
    anim: [[0, 'lnaSweep'], [3, { p: 'lnaSweepW', gh: 0.2 }, 'o'], [7, { p: 'lnaSweep', fF: [-20, 0], fB: [98, -4], gh: 0.5 }, 'snap'], [10, { p: 'lnaSweep', fF: [-20, 0], fB: [98, -4] }], [15, 'lnaSweepW', 'o'], [23, 'ready', 'sine']],
    vel: [[0, 0], [3, 220], [7, 0]],
    hits: [{ f: 7, n: 3, seg: LNA_LEG_HIP_B, pad: 20, dmg: 36, stun: 22, bstun: 12, kb: [160, 0], stop: 6, h: 'low', fx: 'lnaKick', sfx: 'lnaSweep' }],
    ev: [[7, 'lnaSweepFx']],
  },
  KU2: {
    name: 'Joelho em Mola', s: 6, a: 3, r: 13,
    anim: [[0, 'lnaCresc'], [3, { p: 'lnaCrescW', gh: 0.2 }, 'o'], [6, { p: 'lnaKneeSpring', gh: 0.6 }, 'snap'], [9, 'lnaKneeSpring'], [14, { p: 'lnaCrescEnd', gh: 0 }, 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [2, 300], [7, 0]],
    hits: [{ f: 6, n: 3, seg: LNA_KNEE_F, pad: 26, dmg: 40, stun: 22, bstun: 12, kb: [140, 0], akb: [120, -380], stop: 6, h: 'mid', fx: 'lnaKick', sfx: 'lnaKnee' }],
    ev: [[6, 'lnaKickFx']],
  },
  KB2: {
    name: 'Recolhe o Pé', s: 7, a: 3, r: 13,
    anim: [[0, { p: 'lnaMuleEnd', turn: 0 }], [3, { p: 'lnaKickW', gh: 0.2 }, 'o'], [7, { p: 'lnaToe', gh: 0.5 }, 'snap'], [10, 'lnaToe'], [15, { p: 'lnaKickEnd', gh: 0 }, 'o'], [23, 'ready', 'sine']],
    vel: [[0, 0], [2, 300], [8, 0]],
    hits: [{ f: 7, n: 3, seg: LNA_LEG_HIP_F, pad: 20, dmg: 40, stun: 22, bstun: 12, kb: [180, 0], stop: 6, h: 'mid', fx: 'lnaKick', sfx: 'lnaKick' }],
    ev: [[7, 'lnaKickFx']],
  },
});
