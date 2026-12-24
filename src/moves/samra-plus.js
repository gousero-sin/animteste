// Samra — golpes comuns, por direção, aéreos e o combo neutro. Quem carrega fardo não soca: empurra com a palma, bate com o
// antebraço e o bracelete, joga o ombro do manto e planta a sola inteira. Cada golpe nasce no quadril e termina parado.
'use strict';

Object.assign(SMR_DEF.poses, smrPoses({
  // ---------- leves ----------
  smrPalmW: { hip: [-10, -74], ln: -2, hd: 0, hF: [14, -8], hB: [16, 12], fF: [30, 0], fB: [-46, 0] },
  smrPalm: { hip: [16, -70], ln: 22, hd: -10, hF: [64, -8], hB: [-18, 20], fF: [56, 0], fB: [-44, -2] },
  smrPalmEnd: { hip: [10, -72], ln: 16, hd: -8, hF: [48, 4], hB: [-8, 22], fF: [52, 0], fB: [-44, 0] },
  smrBackW: { hip: [4, -70], ln: 6, hd: 4, hF: [22, 10], hB: [28, -30], fF: [50, 0], fB: [-40, 0] },
  smrBack: { hip: [20, -68], ln: 24, hd: -10, hF: [-22, 18], hB: [62, -14], fF: [58, 0], fB: [-40, -8] },
  smrBackEnd: { hip: [14, -70], ln: 16, hd: -8, hF: [4, 22], hB: [36, 24], fF: [54, 0], fB: [-42, 0] },
  smrStepW: { hip: [-8, -72], ln: 6, hd: -6, hF: [8, 2], hB: [22, 4], fF: [28, -14], fB: [-42, 0] },
  smrStep: { hip: [32, -62], ln: 28, hd: -14, hF: [64, -12], hB: [-30, 22], fF: [80, 0], fB: [-36, -10] },
  smrStepEnd: { hip: [24, -66], ln: 20, hd: -10, hF: [46, 2], hB: [-16, 24], fF: [74, 0], fB: [-36, 0] },
  smrSunW: { hip: [-2, -54], ln: 20, hd: -2, hF: [26, 30], hB: [-4, 32], fF: [38, 0], fB: [-40, 0] },
  smrSun: { hip: [10, -84], ln: -2, hd: -18, hF: [34, -54], hB: [-20, 20], fF: [42, 0], fB: [-32, -6] },
  smrSunTop: { hip: [4, -88], ln: -10, hd: -22, hF: [18, -62], hB: [-22, 18], fF: [38, 0], fB: [-26, -12] },
  smrRakeW: { hip: [-8, -48], ln: 28, hd: -8, hF: [2, 34], hB: [20, 24], fF: [38, 0], fB: [-46, 0] },
  smrRake: { hip: [18, -40], ln: 46, hd: -18, hF: [56, 50], hB: [-32, 6], fF: [66, 0], fB: [-46, 0], aux: 0.6 },
  smrVeilW: { hip: [6, -74], ln: 10, hd: -8, hF: [40, 0], hB: [30, -38], fF: [44, 0], fB: [-38, 0] },
  smrVeil: { hip: [8, -70], ln: 14, hd: 10, hF: [58, -26], hB: [30, -44], fF: [52, 0], fB: [-38, 0] },
  smrVeilRet: { hip: [-20, -70], ln: -12, hd: 2, hF: [18, 16], hB: [-24, -6], fF: [26, 0], fB: [-54, 0] },
  // ---------- pesados ----------
  smrLoadW: { hip: [-14, -78], ln: -18, hd: -14, hF: [4, -62], hB: [-10, -60], fF: [32, 0], fB: [-48, 0] },
  smrLoad: { hip: [18, -52], ln: 48, hd: -10, hF: [54, 32], hB: [48, 38], fF: [60, 0], fB: [-44, -4], glow: 0.5 },
  smrLoadEnd: { hip: [12, -58], ln: 34, hd: -8, hF: [44, 36], hB: [30, 40], fF: [56, 0], fB: [-44, 0] },
  smrShoulderW: { hip: [-20, -62], ln: 14, hd: -12, hF: [14, 30], hB: [-8, 30], fF: [28, 0], fB: [-56, 0] },
  smrShoulder: { hip: [38, -60], ln: 44, hd: -24, hF: [6, 32], hB: [-26, 22], fF: [82, 0], fB: [-34, -14] },
  smrShoulderEnd: { hip: [26, -66], ln: 26, hd: -14, hF: [22, 28], hB: [-10, 26], fF: [74, 0], fB: [-38, 0] },
  smrMastW: { hip: [-2, -46], ln: 34, hd: -6, hF: [34, 40], hB: [24, 44], fF: [42, 0], fB: [-42, 0] },
  smrMast: { hip: [14, -82], ln: 4, hd: -18, hF: [44, -46], hB: [36, -48], fF: [46, 0], fB: [-34, -6], glow: 0.4 },
  smrMastTop: { hip: [6, -90], ln: -12, hd: -24, hF: [18, -62], hB: [6, -62], fF: [40, 0], fB: [-26, -14] },
  // ---------- pernas ----------
  smrKickW: { hip: [-6, -84], ln: -6, hd: 2, hF: [30, -4], hB: [-14, 18], fF: [30, -44], fB: [-26, 0] },
  smrKick: { hip: [12, -82], ln: -16, hd: 2, hF: [22, 8], hB: [-34, 10], fF: [90, -62], fB: [-26, 0] },
  smrKickEnd: { hip: [6, -80], ln: -2, hd: -2, hF: [30, 0], hB: [-14, 20], fF: [54, -20], fB: [-28, 0] },
  smrSweepW: { hip: [-8, -44], ln: 30, hd: -10, hF: [30, 34], hB: [-16, 34], fF: [26, 0], fB: [-40, 0] },
  smrSweep: { hip: [2, -38], ln: 22, hd: -10, hF: [18, 34], hB: [-34, 40], fF: [88, -4], fB: [-30, 0] },
  smrStrideW: { hip: [-6, -84], ln: 8, hd: -6, hF: [24, 6], hB: [-20, 18], fF: [30, -46], fB: [-30, 0] },
  smrStride: { hip: [24, -76], ln: 8, hd: -6, hF: [32, 0], hB: [-34, 14], fF: [96, -26], fB: [-28, -6] },
  smrStrideEnd: { hip: [24, -70], ln: 16, hd: -8, hF: [38, 6], hB: [-20, 20], fF: [74, 0], fB: [-34, 0] },
  smrKneeW: { hip: [-2, -52], ln: 26, hd: -8, hF: [40, 4], hB: [22, 0], fF: [36, 0], fB: [-42, 0] },
  smrKnee: { hip: [12, -98], ln: -4, hd: -14, hF: [20, 26], hB: [-30, 14], fF: [28, -58], fB: [-8, -6] },
  smrKneeTop: { hip: [6, -96], ln: -12, hd: -18, hF: [24, 10], hB: [-34, 4], fF: [22, -60], fB: [-12, -26] },
  smrMuleW: { hip: [-4, -78], ln: 24, hd: 6, hF: [24, 20], hB: [-16, 24], fF: [28, 0], fB: [-16, -34] },
  smrMule: { hip: [8, -78], ln: 52, hd: 6, hF: [30, 34], hB: [10, 40], fF: [26, 0], fB: [-98, -64] },
  // ---------- no ar ----------
  smrAirPalmW: { hip: [0, -90], ln: -4, hd: 0, hF: [6, -14], hB: [18, 8], fF: [22, -36], fB: [-14, -22] },
  smrAirPalm: { hip: [0, -88], ln: 26, hd: -10, hF: [62, 12], hB: [-30, 6], fF: [16, -34], fB: [-24, -20] },
  smrAirKneesW: { hip: [0, -92], ln: -8, hd: -6, hF: [22, -34], hB: [-16, -30], fF: [16, -26], fB: [-8, -20] },
  smrAirKnees: { hip: [0, -90], ln: -16, hd: 0, hF: [30, 22], hB: [-24, 18], fF: [40, -42], fB: [30, -36] },
  smrAirLoadW: { hip: [0, -92], ln: -22, hd: -12, hF: [0, -62], hB: [-12, -60], fF: [18, -40], fB: [-18, -40] },
  smrAirLoad: { hip: [0, -86], ln: 46, hd: 2, hF: [48, 38], hB: [42, 44], fF: [4, -44], fB: [-26, -36], glow: 0.5 },
  smrShadeW: { hip: [0, -92], ln: -8, hd: 4, hF: [30, -24], hB: [6, -50], fF: [22, -38], fB: [-10, -26] },
  smrShade: { hip: [0, -86], ln: 40, hd: -8, hF: [22, 16], hB: [26, 34], fF: [16, -42], fB: [-18, -22] },
  smrSitW: { hip: [0, -94], ln: 14, hd: -4, hF: [26, -30], hB: [-26, -30], fF: [26, -56], fB: [10, -54] },
  smrSit: { hip: [0, -72], ln: -6, hd: 8, hF: [22, -44], hB: [-24, -44], fF: [48, -40], fB: [38, -32] },
  smrSitLand: { hip: [-2, -40], ln: 26, hd: -8, hF: [40, 40], hB: [-24, 42], fF: [44, 0], fB: [-42, 0] },
  smrHeelW: { hip: [0, -92], ln: 8, hd: -4, hF: [28, -22], hB: [-24, 4], fF: [18, -58], fB: [-12, -36] },
  smrHeel: { hip: [0, -90], ln: -14, hd: 6, hF: [22, -20], hB: [-34, 0], fF: [60, -10], fB: [-14, -44] },
  // ---------- três dias de marcha ----------
  smrForearm: { hip: [26, -64], ln: 30, hd: -14, hF: [40, -22], hB: [-24, 24], fF: [70, 0], fB: [-38, -8] },
  smrTwinW: { hip: [-12, -68], ln: 4, hd: 0, hF: [10, 6], hB: [2, 12], fF: [34, 0], fB: [-50, 0], glow: 0.5, aux: 0.5 },
  smrTwin: { hip: [28, -62], ln: 32, hd: -14, hF: [62, -12], hB: [60, 6], fF: [70, 0], fB: [-40, -8], glow: 1, aux: 1 },
}));

Object.assign(MOVES.samra, {
  // ---------- parada ----------
  L1: {
    name: 'Palma da Caravana', s: 6, a: 3, r: 12,
    anim: [[0, 'ready'], [3, 'smrPalmW', 'o'], [6, { p: 'smrPalm', gh: 0.3 }, 'snap'], [9, 'smrPalm'], [13, 'smrPalmEnd', 'o'], [21, 'ready', 'sine']],
    vel: [[0, 0], [3, 240], [7, 0]],
    hits: [{ f: 6, n: 3, seg: SMR_ARM_F, pad: 19, dmg: 34, stun: 18, bstun: 11, kb: [210, 0], stop: 5, h: 'mid', fx: 'smrPalmHit', sfx: 'smrPalmHit' }],
    ev: [[3, 'smrStepFx'], [6, 'smrPalmFx']],
    cancel: ['L2', 'K', 'HF', 'HU', 'S', 'X'], cw: [6, 16],
  },
  L2: {
    name: 'Costas da Mão', s: 6, a: 3, r: 14,
    anim: [[0, 'smrPalm'], [3, { p: 'smrBackW', gh: 0.2 }, 'o'], [6, { p: 'smrBack', gh: 0.5 }, 'snap'], [9, 'smrBack'], [14, 'smrBackEnd', 'o'], [23, 'ready', 'sine']],
    vel: [[0, 0], [3, 260], [7, 0]],
    hits: [{ f: 6, n: 3, seg: SMR_ARM_B, pad: 20, dmg: 34, stun: 21, bstun: 12, kb: [240, 0], stop: 5, h: 'mid', fx: 'smrBangle', sfx: 'smrBangle' }],
    ev: [[6, 'smrPalmFx']],
    cancel: ['H', 'HF', 'HU', 'K', 'S', 'X'], cw: [6, 17],
  },
  // descarrega o fardo: as duas mãos por cima da cabeça descem com o tronco; um pouco de areia do odre vem junto
  H: {
    name: 'Fardo no Ombro', s: 14, a: 4, r: 20,
    anim: [[0, 'ready'], [8, { p: 'smrLoadW', gh: 0.1 }, 'o'], [12, { p: 'smrLoadW', hip: [-16, -82], ln: -22 }, 'sine'], [14, { p: 'smrLoad', gh: 0.9 }, 'snap'], [18, 'smrLoad'], [27, 'smrLoadEnd', 'o'], [38, 'ready', 'sine']],
    vel: [[0, 0], [11, -20], [13, 420], [17, 100], [20, 0]],
    hits: [{ f: 14, n: 4, seg: [SMR_ARM_F, SMR_ARM_B], pad: 24, dmg: 80, stun: 26, bstun: 17, kb: [470, 0], stop: 9, h: 'mid', fx: 'smrHeavy', sfx: 'smrHeavy', big: 1, chip: 5 }],
    ev: [[8, 'smrLiftFx'], [14, 'smrLoadFx']],
    script(M, F, O, f) { if (f === 16) smrPour(M, F, F.x + F.face * 95, 12, 1); },
    cancel: ['S', 'X'], cw: [14, 32],
  },
  // o ombro do manto: ela some atrás do pano e aparece do outro lado do passo
  HF: {
    name: 'Ombro de Camelo', s: 14, a: 5, r: 20,
    anim: [[0, 'ready'], [8, { p: 'smrShoulderW', gh: 0.2 }, 'o'], [12, { p: 'smrShoulderW', hip: [-24, -58] }], [14, { p: 'smrShoulder', gh: 1 }, 'snap'], [19, 'smrShoulder'], [27, 'smrShoulderEnd', 'o'], [39, 'ready', 'sine']],
    vel: [[0, 0], [7, 120], [11, 700], [16, 760], [19, 260], [22, 0]],
    hits: [{ f: 14, n: 5, seg: SMR_TORSO, pad: 32, dmg: 78, stun: 28, bstun: 17, kb: [620, 0], stop: 9, h: 'mid', fx: 'smrShove', sfx: 'smrShoulder', big: 1, chip: 5 }],
    ev: [[11, 'smrRushFx'], [14, 'smrMantleFx']],
    cancel: ['S', 'X'], cw: [14, 30],
  },
  HU: {
    name: 'Mastro da Tenda', s: 11, a: 5, r: 21,
    anim: [[0, 'ready'], [6, { p: 'smrMastW', gh: 0.2 }, 'o'], [11, { p: 'smrMast', gh: 0.9 }, 'snap'], [14, 'smrMastTop'], [17, { p: 'smrMastTop', gh: 0.3 }], [27, { p: 'smrReady', gh: 0 }, 'sine'], [37, 'ready', 'sine']],
    vel: [[0, 0], [5, 330], [11, 60], [13, 0]],
    hits: [{ f: 11, n: 5, seg: [SMR_ARM_F, SMR_ARM_B], pad: 25, dmg: 62, stun: 34, bstun: 14, kb: [60, -1050], akb: [60, -1000], stop: 8, h: 'mid', fx: 'smrUp', sfx: 'smrUp', big: 1, jp: 0 }],
    ev: [[6, 'smrScoopFx'], [11, 'smrMastFx']],
    jc: true, cancel: ['S', 'X'], cw: [11, 27],
  },
  K: {
    name: 'Pisada da Marcha', s: 8, a: 4, r: 14,
    anim: [[0, 'ready'], [4, 'smrKickW', 'o'], [8, { p: 'smrKick', gh: 0.4 }, 'snap'], [12, 'smrKick'], [17, { p: 'smrKickEnd', gh: 0 }, 'o'], [26, 'ready', 'sine']],
    vel: [[0, 0], [3, 360], [8, 90], [10, 0]],
    hits: [{ f: 8, n: 4, seg: SMR_LEG_F, pad: 22, dmg: 52, stun: 19, bstun: 13, kb: [400, 0], stop: 6, h: 'mid', fx: 'smrSole', sfx: 'smrSole' }],
    ev: [[4, 'smrStepFx'], [8, 'smrKickFx']],
    cancel: ['H', 'HF', 'HU', 'S', 'X'], cw: [8, 20],
  },
  KD: {
    name: 'Rasteira na Areia', s: 9, a: 5, r: 17,
    anim: [[0, 'ready'], [4, 'smrSweepW', 'o'], [9, { p: 'smrSweep', gh: 0.5 }, 'snap'], [14, { p: 'smrSweep', fF: [84, 0] }], [22, 'smrSweepW', 'o'], [31, 'ready', 'sine']],
    vel: [[0, 0], [4, 190], [9, 0]],
    hits: [{ f: 9, n: 5, seg: SMR_SHIN, pad: 20, dmg: 50, stun: 20, bstun: 12, kb: [200, 0], kd: true, stop: 6, h: 'low', fx: 'smrSole', sfx: 'smrSweep' }],
    ev: [[4, 'smrStepFx'], [9, 'smrSweepFx']],
    cancel: ['S', 'X'], cw: [9, 22],
  },
  // ---------- por direção ----------
  LF: {
    name: 'Passo de Guia', s: 7, a: 3, r: 13,
    anim: [[0, 'ready'], [3, 'smrStepW', 'o'], [7, { p: 'smrStep', gh: 0.5 }, 'o'], [10, { p: 'smrStep', gh: 0.2 }], [15, { p: 'smrStepEnd', gh: 0 }, 'o'], [23, 'ready', 'sine']],
    vel: [[0, 0], [3, 560], [8, 200], [11, 0]],
    hits: [{ f: 7, n: 3, seg: SMR_ARM_F, pad: 19, dmg: 36, stun: 19, bstun: 11, kb: [230, 0], stop: 5, h: 'mid', fx: 'smrPalmHit', sfx: 'smrPalmHit' }],
    ev: [[3, 'smrRushFx'], [7, 'smrPalmFx']],
  },
  LU: {
    name: 'Palma ao Sol', s: 6, a: 4, r: 15,
    anim: [[0, 'ready'], [3, 'smrSunW', 'o'], [6, { p: 'smrSun', gh: 0.5 }, 'snap'], [10, { p: 'smrSunTop', gh: 0.4 }], [14, { p: 'smrSunTop', gh: 0 }], [25, 'ready', 'sine']],
    vel: [[0, 0], [2, 460], [7, 0]],
    hits: [{ f: 6, n: 4, seg: SMR_ARM_F, pad: 28, dmg: 34, stun: 22, bstun: 11, kb: [60, -560], akb: [60, -640], stop: 5, h: 'high', fx: 'smrUp', sfx: 'smrPalmHit' }],
    ev: [[6, 'smrPalmFx']],
  },
  LD: {
    name: 'Palma Rasa', s: 6, a: 3, r: 14,
    anim: [[0, 'ready'], [3, 'smrRakeW', 'o'], [6, { p: 'smrRake', gh: 0.5 }, 'o'], [9, 'smrRake'], [15, 'smrRakeW', 'sine'], [23, 'ready', 'sine']],
    vel: [[0, 0], [3, 260], [7, 0]],
    hits: [{ f: 6, n: 3, seg: SMR_ARM_F, pad: 20, dmg: 32, stun: 18, bstun: 11, kb: [170, 0], stop: 5, h: 'low', fx: 'smrPalmHit', sfx: 'smrPalmHit' }],
    ev: [[6, 'smrRakeFx']],
  },
  // o véu estala no rosto do rival e volta com ela, que já recua
  LB: {
    name: 'Véu no Rosto', s: 6, a: 4, r: 15,
    anim: [[0, 'ready'], [3, 'smrVeilW', 'o'], [6, { p: 'smrVeil', gh: 0.4 }, 'snap'], [10, 'smrVeil'], [15, { p: 'smrVeilRet', gh: 0 }, 'o'], [25, 'ready', 'sine']],
    vel: [[0, 0], [2, 320], [6, 100], [7, -80], [10, -380], [15, -100], [18, 0]],
    hits: [{ f: 6, n: 4, seg: [SMR_ARM_F, SMR_ARM_B], pad: 26, dmg: 32, stun: 20, bstun: 12, kb: [-160, 0], stop: 5, h: 'high', fx: 'smrLash', sfx: 'smrLash' }],
    ev: [[4, 'smrLashFx']],
  },
  KF: {
    name: 'Passo Comprido', s: 9, a: 5, r: 16,
    anim: [[0, 'ready'], [4, 'smrStrideW', 'o'], [9, { p: 'smrStride', gh: 0.6 }, 'snap'], [14, { p: 'smrStride', gh: 0.2 }], [21, { p: 'smrStrideEnd', gh: 0 }, 'o'], [30, 'ready', 'sine']],
    vel: [[0, 0], [3, 140], [6, 580], [12, 200], [16, 0]],
    hits: [{ f: 9, n: 5, seg: SMR_LEG_F, pad: 22, dmg: 54, stun: 24, bstun: 14, kb: [520, 0], stop: 7, h: 'mid', fx: 'smrSole', sfx: 'smrSole', big: 1 }],
    ev: [[4, 'smrRushFx'], [9, 'smrKickFx']],
  },
  KU: {
    name: 'Joelho que Sobe a Duna', s: 9, a: 5, r: 22, landEnds: true, landLag: 8,
    anim: [[0, 'ready'], [4, 'smrKneeW', 'o'], [9, { p: 'smrKnee', gh: 0.6 }, 'o'], [13, { p: 'smrKneeTop', gh: 0.3 }], [21, { p: 'smrFall', gh: 0 }, 'o'], [36, 'ready', 'sine']],
    vel: [[0, 0], [3, 240], [9, 60]],
    impulse: [[9, -720, 60]],
    hits: [{ f: 9, n: 5, seg: [SMR_KNEES, SMR_SHIN], pad: 26, dmg: 54, stun: 30, kb: [70, -1080], akb: [70, -1040], stop: 7, h: 'mid', fx: 'smrUp', sfx: 'smrKnee', big: 1 }],
    ev: [[4, 'smrStepFx'], [9, 'smrMastFx']],
    jc: true, cw: [9, 27],
  },
  KB: {
    name: 'Coice do Dromedário', s: 10, a: 5, r: 17,
    anim: [[0, 'ready'], [5, { p: 'smrMuleW', turn: 0.5 }, 'i2'], [10, { p: 'smrMule', turn: 1, gh: 0.6 }, 'snap'], [15, { p: 'smrMule', turn: 1.1, gh: 0.2 }], [21, { p: 'ready', turn: 0.4, gh: 0 }, 'o'], [32, { p: 'ready', turn: 0 }, 'sine']],
    vel: [[0, 0], [4, 240], [10, 40], [12, 0]],
    hits: [{ f: 10, n: 5, seg: SMR_LEG_B, pad: 22, dmg: 56, stun: 24, bstun: 15, kb: [560, 0], stop: 7, h: 'mid', fx: 'smrSole', sfx: 'smrSole', big: 1 }],
    ev: [[5, 'smrStepFx'], [10, 'smrKickFx']],
  },
  // ---------- no ar ----------
  JL: {
    name: 'Tapa de Vento Quente', s: 5, a: 4, r: 11, air: true, landLag: 5,
    anim: [[0, 'smrFall'], [3, 'smrAirPalmW', 'o'], [5, { p: 'smrAirPalm', gh: 0.5 }, 'snap'], [9, { p: 'smrAirPalm', gh: 0.2 }], [20, { p: 'smrFall', gh: 0 }, 'sine']],
    hits: [{ f: 5, n: 4, seg: SMR_ARM_F, pad: 23, dmg: 34, stun: 18, kb: [220, -180], akb: [200, -320], stop: 5, h: 'high', fx: 'smrPalmHit', sfx: 'smrPalmHit' }],
    ev: [[5, 'smrPalmFx']],
    cancel: ['JK', 'JH', 'JS'], cw: [5, 16],
  },
  JK: {
    name: 'Joelho de Dromedário', s: 6, a: 5, r: 12, air: true, landLag: 5,
    anim: [[0, 'smrFall'], [3, 'smrAirKneesW', 'o'], [6, { p: 'smrAirKnees', gh: 0.6 }, 'snap'], [11, { p: 'smrAirKnees', gh: 0.2 }], [23, { p: 'smrFall', gh: 0 }, 'sine']],
    hits: [{ f: 6, n: 5, seg: [SMR_KNEES, SMR_SHIN, ['hip', 'kB']], pad: 26, dmg: 46, stun: 20, kb: [320, -120], akb: [300, -320], stop: 6, h: 'high', fx: 'smrSole', sfx: 'smrKnee' }],
    ev: [[6, 'smrKickFx']],
    cancel: ['JH', 'JS'], cw: [6, 17],
  },
  JH: {
    name: 'Martelo do Meio-Dia', s: 9, a: 7, r: 13, air: true, landLag: 9,
    anim: [[0, 'smrFall'], [5, { p: 'smrAirLoadW', gh: 0.2 }, 'o'], [9, { p: 'smrAirLoad', gh: 0.9 }, 'snap'], [16, { p: 'smrAirLoad', gh: 0.4 }], [29, { p: 'smrFall', gh: 0 }, 'sine']],
    impulse: [[9, 700, 140]],
    hits: [{ f: 9, n: 7, seg: [SMR_ARM_F, SMR_ARM_B], pad: 26, dmg: 62, stun: 22, kb: [260, -220], akb: [200, 820], gb: true, stop: 8, h: 'high', fx: 'smrHeavy', sfx: 'smrHeavy', big: 1 }],
    ev: [[5, 'smrLiftFx'], [9, 'smrLoadFx']],
  },
  JLD: {
    name: 'Cotovelo na Sombra', s: 5, a: 4, r: 11, air: true, landLag: 5,
    anim: [[0, 'smrFall'], [3, 'smrShadeW', 'o'], [5, { p: 'smrShade', gh: 0.5 }, 'snap'], [9, 'smrShade'], [20, 'smrFall', 'sine']],
    hits: [{ f: 5, n: 4, seg: SMR_ARM_B, pad: 24, dmg: 34, stun: 18, kb: [150, -100], akb: [150, 320], stop: 5, h: 'high', fx: 'smrBangle', sfx: 'smrBangle' }],
    ev: [[5, 'smrPalmFx']],
    cancel: ['JK', 'JH', 'JS', 'JKD', 'JHD', 'JSD'], cw: [5, 16],
  },
  // senta com o peso inteiro: o manto abre em roda e ela cai como um fardo
  JHD: {
    name: 'Fardo que Cai', s: 8, a: 30, r: 12, air: true, landEnds: true, landLag: 12,
    anim: [[0, 'smrFall'], [5, { p: 'smrSitW', gh: 0.3 }, 'o'], [8, { p: 'smrSit', gh: 0.9 }, 'snap'], [30, { p: 'smrSit', gh: 0.6 }], [38, { p: 'smrSitLand', gh: 0 }, 'o'], [50, 'ready', 'sine']],
    impulse: [[8, 1450, 0]],
    hits: [{ f: 8, n: 30, seg: [['hip', 'chest'], SMR_LEG_F], pad: 28, dmg: 58, stun: 22, bstun: 14, kb: [240, 0], akb: [160, 700], gb: true, stop: 8, h: 'high', fx: 'smrHeavy', sfx: 'smrHeavy', big: 1, chip: 4 }],
    ev: [[5, 'smrLiftFx'], [8, 'smrDropFx']],
    onLand(M, F) { emit(M, 'mvfx', F, { name: 'smrThudFx', o: {}, mv: 'JHD' }); },
  },
  JKD: {
    name: 'Calcanhar no Poço', s: 6, a: 14, r: 10, air: true, landEnds: true, landLag: 8,
    anim: [[0, 'smrFall'], [3, 'smrHeelW', 'o'], [6, { p: 'smrHeel', gh: 0.7 }, 'snap'], [20, { p: 'smrHeel', gh: 0.4 }], [30, { p: 'smrFall', gh: 0 }, 'sine']],
    impulse: [[6, 900, 520]],
    hitBounce: [220, 700],
    hits: [{ f: 6, n: 14, seg: SMR_LEG_F, pad: 24, dmg: 46, stun: 22, kb: [300, 0], akb: [260, 380], stop: 6, h: 'high', fx: 'smrSole', sfx: 'smrSole' }],
    ev: [[6, 'smrKickFx']],
  },
  // ---------- combo neutro ----------
  // três dias de marcha: a palma, as costas da mão, o antebraço; no quarto dia chega a areia, com as duas mãos
  LC: {
    name: 'Três Dias de Marcha', s: 3, a: 25, r: 24, multi: true,
    anim: [
      [0, 'smrBackEnd'], [1, { p: 'smrPalmW', gh: 0.2 }, 'o'], [3, { p: 'smrPalm', gh: 0.6 }, 'snap'], [6, { p: 'smrBackW', gh: 0.2 }, 'o'], [9, { p: 'smrBack', gh: 0.6 }, 'snap'],
      [12, { p: 'smrStepW', gh: 0.2 }, 'o'], [15, { p: 'smrForearm', gh: 0.7 }, 'snap'], [20, { p: 'smrTwinW', gh: 0.4 }, 'o'], [25, { p: 'smrTwin', gh: 1 }, 'snap'], [32, 'smrTwin'],
      [40, { p: 'smrStepEnd', gh: 0 }, 'o'], [52, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 300], [16, 260], [22, 0], [25, 300], [28, 0]],
    hits: [
      { f: 3, n: 3, box: SMR_BOX, dmg: 24, stun: 28, bstun: 10, kb: [40, 0], stop: 4, h: 'mid', fx: 'smrPalmHit', sfx: 'smrPalmHit' },
      { f: 9, n: 3, box: SMR_BOX, dmg: 24, stun: 28, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'smrBangle', sfx: 'smrBangle' },
      { f: 15, n: 3, box: SMR_BOX, dmg: 24, stun: 28, bstun: 10, kb: [0, 0], stop: 5, h: 'mid', fx: 'smrShove', sfx: 'smrShoulder' },
      { f: 25, n: 4, box: SMR_BOX_FIN, dmg: 46, stun: 36, bstun: 16, kb: [760, -280], akb: [760, -300], stop: 10, h: 'mid', fx: 'smrSandBurst', sfx: 'smrBurst', big: 2 },
    ],
    noPush: [4, 24],
    ev: [[3, 'smrPalmFx'], [9, 'smrPalmFx'], [15, 'smrMantleFx'], [20, 'smrGatherFx'], [25, 'smrTwinFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, smrFoe(O), 84, 520);
      if (f === 26) smrPour(M, F, F.x + F.face * 130, 12, 1);
      if (!smrCanHold(F, O)) return;
      if (f >= 4 && f <= 24) { smrPin(M, F, O, f, 4, 24, 'hitMid'); smrCarryAhead(F, O, 86, 0.4); }
    },
    cancel: ['X'], cw: [29, 46],
  },
});
