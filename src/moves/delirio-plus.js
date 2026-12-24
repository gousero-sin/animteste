// Delírio — os golpes por direção (→ ↓ ↑ ← no leve e no chute), o chicote de cauda (← chute com a Cauda) e os aéreos
// de ↓. As etapas 2 e os combos fluidos ficam em delirio-combos.js.
'use strict';

Object.assign(DLR_DEF.poses, dlrPoses({
  // passo torto: tropeça para a frente, a palma entra baixa e o corpo quase cai
  dlrStumbleW: { hip: [-4, -80], ln: 14, hd: 16, hF: [18, 14], hB: [-20, 20], fF: [30, 0], fB: [-46, 0] },
  dlrStumble: { hip: [22, -70], ln: 34, hd: 6, hF: [62, -2], hB: [-30, -10], fF: [74, 0], fB: [-30, -10], aux: 1 },
  dlrStumbleEnd: { hip: [20, -72], ln: 26, hd: 12, hF: [46, 6], hB: [-24, -4], fF: [70, 0], fB: [-32, 0] },
  // beliscão baixo
  dlrPinchLowW: { hip: [-4, -56], ln: 26, hd: 10, hF: [24, 26], hB: [-10, 30], fF: [38, 0], fB: [-40, 0] },
  dlrPinchLow: { hip: [10, -50], ln: 40, hd: 2, hF: [62, 34], hB: [-14, 26], fF: [52, 0], fB: [-40, 0], aux: 1 },
  // mão que sobe
  dlrRiseHandW: { hip: [-4, -70], ln: 16, hd: 12, hF: [22, 26], hB: [-8, 24], fF: [38, 0], fB: [-40, 0] },
  dlrRiseHand: { hip: [6, -88], ln: -6, hd: -16, hF: [40, -52], hB: [-24, 10], fF: [40, 0], fB: [-36, -4], aux: 1 },
  // recuo nervoso: o corpo vai para trás e a mão estala à frente
  dlrFlinchW: { hip: [-12, -82], ln: -10, hd: 20, hF: [20, -10], hB: [-14, 22], fF: [30, 0], fB: [-48, 0] },
  dlrFlinch: { hip: [-6, -82], ln: -8, hd: 10, hF: [84, -24], hB: [-30, 18], fF: [20, 0], fB: [-60, 0], aux: 1 },
  // pisão torto: salto curto, o pé desce na frente
  dlrStompHopW: { hip: [-6, -70], ln: 10, hd: 14, hF: [24, -10], hB: [-30, 0], fF: [26, 0], fB: [-40, 0] },
  dlrStompHop: { hip: [14, -94], ln: -10, hd: 10, hF: [26, -26], hB: [-36, -14], fF: [70, -30], fB: [-20, -22] },
  dlrStompDown: { hip: [22, -76], ln: 10, hd: 18, hF: [30, -10], hB: [-36, -4], fF: [78, -2], fB: [-24, 0] },
  // chute de lua: o mortal frouxo de pé de trás
  dlrMoonW: { hip: [-6, -60], ln: 20, hd: 6, hF: [26, 22], hB: [-22, 18], fF: [36, 0], fB: [-36, 0] },
  dlrMoon: { hip: [4, -96], ln: -36, hd: -24, hF: [-20, 30], hB: [-40, 10], fF: [20, -34], fB: [84, -136], rot: -15 },
  dlrMoonEnd: { hip: [2, -94], ln: -14, hd: -6, hF: [22, -20], hB: [-30, -10], fF: [20, -30], fB: [-10, -40] },
  // coice sonâmbulo: vira de costas, o calcanhar vai atrás e sobe
  dlrMuleW: { hip: [-2, -82], ln: 24, hd: 22, hF: [30, 20], hB: [16, 28], fF: [28, 0], fB: [-22, -20], turn: 0.5 },
  dlrMule: { hip: [10, -80], ln: 42, hd: 26, hF: [36, 40], hB: [22, 44], fF: [40, 0], fB: [-96, -62], turn: 1 },
  dlrMuleEnd: { hip: [6, -82], ln: 20, hd: 16, hF: [32, 24], hB: [16, 30], fF: [36, 0], fB: [-50, -20], turn: 0 },
  // chicote de cauda: o corpo se curva para a frente e a cauda passa por cima
  dlrTailW: { hip: [-4, -80], ln: -14, hd: 6, hF: [30, -6], hB: [-24, 14], fF: [36, 0], fB: [-40, 0], aux: 2 },
  dlrTail: { hip: [10, -74], ln: 34, hd: 18, hF: [44, 20], hB: [30, 26], fF: [46, 0], fB: [-36, 0], aux: 2, glow: 0.6 },
  // aéreos de ↓
  dlrAirDownW: { hip: [0, -94], ln: -8, hd: 8, hF: [20, -34], hB: [-24, -10], fF: [18, -40], fB: [-12, -26] },
  dlrAirDown: { hip: [0, -90], ln: 28, hd: 0, hF: [26, 56], hB: [-28, 10], fF: [20, -36], fB: [-14, -22], aux: 1 },
  dlrFeverDrop: { hip: [0, -92], ln: 6, hd: -10, hF: [30, 44], hB: [24, 48], fF: [16, -8], fB: [-14, -2], glow: 1 },
  dlrFeverHang: { hip: [0, -96], ln: -14, hd: -18, hF: [24, -56], hB: [-20, -54], fF: [18, -30], fB: [-16, -20], glow: 0.6 },
  dlrAirStomp: { hip: [0, -92], ln: -10, hd: 14, hF: [30, -30], hB: [-30, -26], fF: [14, 4], fB: [-20, -30] },
}));

Object.assign(MOVES.delirio, {
  LF: {
    name: 'Passo Torto', s: 7, a: 3, r: 13,
    anim: [[0, 'ready'], [3, 'dlrStumbleW', 'o'], [7, { p: 'dlrStumble', gh: 0.5 }, 'snap'], [10, 'dlrStumble'], [14, 'dlrStumbleEnd', 'o'], [23, 'ready', 'sine']],
    vel: [[0, 0], [2, 520], [8, 160], [11, 0]],
    hits: [{ f: 7, n: 3, seg: DLR_ARM_F, pad: 20, dmg: 36, stun: 19, bstun: 12, kb: [240, 0], stop: 5, h: 'mid', fx: 'dlrSlap', sfx: 'dlrSlap' }],
    ev: [[2, 'dlrStumbleFx'], [7, 'dlrHandFx']],
    cancel: ['LF2', 'K', 'HF', 'S', 'X'], cw: [7, 18],
  },
  LD: {
    name: 'Beliscão Baixo', s: 6, a: 3, r: 14,
    anim: [[0, 'ready'], [3, 'dlrPinchLowW', 'o'], [6, { p: 'dlrPinchLow', gh: 0.4 }, 'snap'], [9, 'dlrPinchLow'], [15, 'dlrPinchLowW', 'o'], [23, 'ready', 'sine']],
    vel: [[0, 0], [3, 180], [7, 0]],
    hits: [{ f: 6, n: 3, seg: DLR_ARM_F, pad: 18, dmg: 30, stun: 19, bstun: 11, kb: [150, 0], stop: 5, h: 'low', fx: 'dlrScratch', sfx: 'dlrScratch' }],
    ev: [[6, 'dlrHandFx']],
    cancel: ['LD2', 'KD', 'S', 'X'], cw: [6, 17],
  },
  LU: {
    name: 'Mão que Sobe', s: 6, a: 4, r: 15,
    anim: [[0, 'ready'], [3, 'dlrRiseHandW', 'o'], [6, { p: 'dlrRiseHand', gh: 0.5 }, 'snap'], [10, 'dlrRiseHand'], [16, { p: 'dlrRiseHand', ln: 0, gh: 0 }, 'o'], [25, 'ready', 'sine']],
    vel: [[0, 0], [3, 160], [7, 0]],
    hits: [{ f: 6, n: 4, seg: DLR_ARM_F, pad: 22, dmg: 34, stun: 22, bstun: 12, kb: [70, -540], akb: [70, -600], stop: 5, h: 'mid', fx: 'dlrSlap', sfx: 'dlrSlap' }],
    ev: [[6, 'dlrHandFx']],
    cancel: ['LU2', 'HU', 'KU', 'S', 'X'], cw: [6, 18],
  },
  LB: {
    name: 'Recuo Nervoso', s: 6, a: 4, r: 15,
    anim: [[0, 'ready'], [3, 'dlrFlinchW', 'o'], [6, { p: 'dlrFlinch', gh: 0.5 }, 'snap'], [10, 'dlrFlinch'], [16, { p: 'dlrFlinchW', gh: 0 }, 'o'], [25, 'ready', 'sine']],
    vel: [[0, 0], [2, -60], [4, 160], [8, 0]],
    hits: [{ f: 6, n: 4, seg: DLR_ARM_F, pad: 28, dmg: 34, stun: 20, bstun: 12, kb: [190, 0], stop: 5, h: 'mid', fx: 'dlrSnapFx', sfx: 'dlrSnap' }],
    ev: [[2, 'dlrPushFx'], [6, 'dlrSnapHandFx']],
    cancel: ['LB2', 'K', 'S', 'X'], cw: [6, 18],
  },
  KF: {
    name: 'Pisão Torto', s: 9, a: 5, r: 16,
    anim: [[0, 'ready'], [4, 'dlrStompHopW', 'o'], [7, { p: 'dlrStompHop', gh: 0.4 }, 'o'], [9, { p: 'dlrStompDown', gh: 0.6 }, 'snap'], [14, 'dlrStompDown'], [20, { p: 'dlrLand', gh: 0 }, 'o'], [30, 'ready', 'sine']],
    vel: [[0, 0], [4, 420], [10, 200], [13, 0]],
    hits: [{ f: 9, n: 5, seg: DLR_LEG_HIP, pad: 22, dmg: 56, stun: 20, bstun: 13, kb: [420, 0], stop: 6, h: 'mid', fx: 'dlrKick', sfx: 'dlrKick' }],
    ev: [[4, 'dlrPushFx'], [9, 'dlrKickFx']],
    cancel: ['KF2', 'H', 'HF', 'S', 'X'], cw: [9, 22],
  },
  KU: {
    name: 'Chute de Lua', s: 9, a: 5, r: 22,
    anim: [[0, 'ready'], [4, 'dlrMoonW', 'o'], [9, { p: 'dlrMoon', gh: 0.8 }, 'snap'], [14, { p: 'dlrMoon', rot: -70 }], [22, { p: 'dlrMoonEnd', rot: -10, gh: 0 }, 'o'], [36, 'ready', 'sine']],
    vel: [[0, 0], [4, 160], [9, 0]],
    hits: [{ f: 9, n: 5, seg: DLR_HEEL_HIP, pad: 24, dmg: 54, stun: 30, bstun: 14, kb: [100, -980], akb: [100, -960], stop: 7, h: 'mid', fx: 'dlrKick', sfx: 'dlrKick', big: 1 }],
    ev: [[4, 'dlrPushFx'], [9, 'dlrMoonFx']],
    jc: true, cancel: ['KU2', 'S', 'X'], cw: [9, 26],
  },
  KB: {
    name: 'Coice Sonâmbulo', s: 10, a: 5, r: 19,
    anim: [[0, 'ready'], [5, { p: 'dlrMuleW', gh: 0.2 }, 'o'], [10, { p: 'dlrMule', gh: 0.8 }, 'snap'], [15, 'dlrMule'], [23, { p: 'dlrMuleEnd', gh: 0 }, 'o'], [34, 'ready', 'sine']],
    vel: [[0, 0], [4, -60], [9, 150], [13, 0]],
    hits: [{ f: 10, n: 5, seg: DLR_HEEL_HIP, pad: 24, dmg: 56, stun: 22, bstun: 14, kb: [300, 0], stop: 7, h: 'mid', fx: 'dlrKick', sfx: 'dlrKick', big: 1 }],
    ev: [[5, 'dlrPushFx'], [10, 'dlrKickFx']],
    cancel: ['KB2', 'S', 'X'], cw: [10, 24],
  },
  // com a Cauda: o corpo se curva, a cauda estala atrás (acerta quem está nas costas) e passa por cima do ombro até
  // bater na frente. As duas batidas são da cápsula da cauda (física) com a caixa de reserva do mesmo índice
  'KB~C': {
    name: 'Chicote de Cauda', s: 8, a: 10, r: 18,
    anim: [[0, 'ready'], [4, { p: 'dlrTailW', gh: 0.3 }, 'o'], [10, { p: 'dlrTailW', ln: -20 }, 'sine'], [15, { p: 'dlrTail', gh: 0.9 }, 'snap'], [20, 'dlrTail'], [28, { p: 'dlrTail', ln: 18, gh: 0 }, 'o'], [36, 'ready', 'sine']],
    vel: [[0, 0], [14, 0], [15, 120], [18, 0]],
    hits: [
      { f: 8, n: 3, box: [-160, -120, 140, 110], dmg: 34, stun: 22, bstun: 12, kb: [300, -200], akb: [300, -380], stop: 6, h: 'mid', fx: 'dlrTail', sfx: 'dlrWhip' },
      { f: 14, n: 4, box: [40, -170, 130, 170], dmg: 40, stun: 26, bstun: 14, kb: [380, 0], akb: [340, 500], gb: true, stop: 8, h: 'high', fx: 'dlrTail', sfx: 'dlrWhip', big: 1 },
    ],
    dlrServo: [[1, 26, 1, DLR_M_OVER]],
    dlrLash: [
      { f0: 7, f1: 11, chain: 1, idx: 0, hit: { dmg: 34, stun: 22, bstun: 12, kb: [300, -200], akb: [300, -380], stop: 6, h: 'mid', fx: 'dlrTail', sfx: 'dlrWhip' } },
      { f0: 13, f1: 19, chain: 1, idx: 1, hit: { dmg: 40, stun: 26, bstun: 14, kb: [380, 0], akb: [340, 500], gb: true, stop: 8, h: 'high', fx: 'dlrTail', sfx: 'dlrWhip', big: 1 } },
    ],
    ev: [[4, 'dlrTailFx'], [14, 'dlrTailSlamFx']],
    chain: { KB: 'KB2' },
    cancel: ['KB2', 'S', 'X'], cw: [14, 28],
  },
  JLD: {
    name: 'Unha Descendente', s: 5, a: 4, r: 11, air: true, landLag: 5,
    anim: [[0, 'dlrFall'], [3, 'dlrAirDownW', 'o'], [5, { p: 'dlrAirDown', gh: 0.5 }, 'snap'], [9, { p: 'dlrAirDown', gh: 0.2 }], [20, { p: 'dlrFall', gh: 0 }, 'sine']],
    hits: [{ f: 5, n: 4, seg: DLR_ARM_F, pad: 22, dmg: 34, stun: 18, kb: [160, 200], akb: [140, 420], stop: 5, h: 'high', fx: 'dlrScratch', sfx: 'dlrScratch' }],
    ev: [[5, 'dlrHandFx']],
    cancel: ['JK', 'JH', 'JS'], cw: [5, 16],
  },
  // queda de febre: para no ar com os braços para cima, despenca reto e a onda de calor sai do chão no pouso
  JHD: {
    name: 'Queda de Febre', s: 8, a: 30, r: 12, air: true, landLag: 12, landEnds: true,
    anim: [[0, 'dlrFall'], [5, { p: 'dlrFeverHang', gh: 0.3 }, 'o'], [8, { p: 'dlrFeverDrop', gh: 1 }, 'snap'], [38, 'dlrFeverDrop'], [50, 'dlrFall', 'sine']],
    hits: [{ f: 8, n: 30, box: [-40, -110, 110, 120], dmg: 60, stun: 24, kb: [180, 200], akb: [160, 700], gb: true, stop: 8, h: 'high', fx: 'dlrHeavy', sfx: 'dlrThud', big: 1 }],
    script(M, F, O, f) { if (f < 8) { F.vy = Math.min(F.vy, 0) * 0.5; F.vx *= 0.8; } else if (f === 8) { F.vy = 1500; F.vx = F.face * 60; } },
    onLand(M, F, O) { spawnProjectile(M, F, O, 'dlrOnda', { dmg: 20 }); },
    ev: [[5, 'dlrFeverFx'], [8, 'dlrDropFx']],
  },
  JKD: {
    name: 'Pisão de Pesadelo', s: 6, a: 14, r: 10, air: true, landLag: 6,
    anim: [[0, 'dlrFall'], [3, { p: 'dlrAirStomp', gh: 0.3 }, 'o'], [6, { p: 'dlrAirStomp', fF: [16, 10], gh: 0.6 }, 'snap'], [20, 'dlrAirStomp'], [30, 'dlrFall', 'sine']],
    impulse: [[6, 900, 120]],
    hits: [{ f: 6, n: 14, seg: DLR_LEG, pad: 24, dmg: 46, stun: 22, kb: [100, 300], akb: [100, 700], gb: true, stop: 6, h: 'high', fx: 'dlrKick', sfx: 'dlrKick' }],
    script(M, F, O, f) {
      // pegou: quica no rival para continuar
      if (F.connected && F.dlrBnc !== F.mvAt) { F.dlrBnc = F.mvAt; F.vy = -780; F.vx = F.face * 80; }
    },
    ev: [[6, 'dlrKickFx']],
    cancel: ['JL', 'JK', 'JH', 'JS'], cw: [8, 26],
  },
});
