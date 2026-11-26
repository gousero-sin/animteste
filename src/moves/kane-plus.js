// Kane, o Fundidor de Sinos — golpes direcionais, Terremoto de Fundição carregável (HD), Laçada de Corda (HB),
// aéreos com ↓ (JLD, JHD, JKD) e o combo fluido neutro LC (Três Badaladas).
'use strict';

Object.assign(KNB_DEF.poses, knbPoses({
  // LF: Estocada de Argola — recolhe nos calcanhares, crava na linha do peito e passa o ombro
  knbThrustPre: { hip: [-8, -70], ln: 4, hd: -2, hF: [22, 18], hB: [-18, 26], fF: [34, 0], fB: [-42, 0], sa: -10, sg: 52, sb: 12, sbw: 1 },
  knbThrustW: { hip: [-14, -68], ln: 10, hd: -4, hF: [10, 18], hB: [-26, 26], fF: [30, 0], fB: [-46, 0], sa: -6, sg: 58, sb: 16, sbw: 1, aux: 0.15 },
  knbThrust: { hip: [24, -64], ln: 28, hd: -12, hF: [58, 6], hB: [16, 14], fF: [64, 0], fB: [-38, -4], sa: 0, sg: 30, sb: 6, sbw: 1, glow: 0.35 },
  knbThrustOver: { hip: [28, -62], ln: 32, hd: -14, hF: [60, 10], hB: [20, 18], fF: [66, 0], fB: [-36, -6], sa: 5, sg: 28, sb: 6, sbw: 1 },
  // LU: Gancho de Alça — abaixa sob a trave e ergue a ponta acima da cabeça
  knbHookUpW: { hip: [-8, -56], ln: 24, hd: -4, hF: [22, 32], hB: [-14, 36], fF: [36, 0], fB: [-42, 0], sa: 36, sg: 52, sb: 14, sbw: 1 },
  knbHookUp: { hip: [10, -80], ln: 2, hd: -16, hF: [50, -24], hB: [8, -4], fF: [44, 0], fB: [-34, -4], sa: -42, sg: 34, sb: 8, sbw: 1, glow: 0.35 },
  knbHookTop: { hip: [6, -88], ln: -12, hd: -22, hF: [34, -48], hB: [-4, -22], fF: [42, 0], fB: [-30, -8], sa: -72, sg: 38, sb: 10, sbw: 1 },
  // LD: Cabo na Canela — agacha pesado varrendo a canela
  knbLowPokeW: { hip: [-10, -54], ln: 26, hd: -4, hF: [14, 28], hB: [-20, 32], fF: [34, 0], fB: [-44, 0], sa: 18, sg: 56, sb: 14, sbw: 1 },
  knbLowPoke: { hip: [16, -48], ln: 38, hd: -12, hF: [54, 30], hB: [12, 32], fF: [58, 0], fB: [-42, 0], sa: 22, sg: 32, sb: 8, sbw: 1 },
  knbLowPokeOver: { hip: [20, -47], ln: 42, hd: -14, hF: [58, 32], hB: [16, 34], fF: [60, 0], fB: [-40, 0], sa: 26, sg: 30, sb: 8, sbw: 1 },
  // LB: Giro de Contrapeso — bate à frente e recua usando o sino como pêndulo
  knbBackHit: { hip: [14, -68], ln: 16, hd: -6, hF: [56, 2], hB: [10, 14], fF: [50, 0], fB: [-36, 0], sa: -8, sg: 32, sb: 8, sbw: 1 },
  knbBackStep: { hip: [-20, -70], ln: -8, hd: 6, hF: [28, 12], hB: [-18, 24], fF: [26, 0], fB: [-50, -4], sa: -24, sg: 52, sb: 12, sbw: 1, aux: 0.25 },
  // HD: Terremoto de Fundição — ergue a trave vertical acima da cabeça e crava no chão
  knbQuakePre: { hip: [-6, -74], ln: -6, hd: -8, hF: [26, -24], hB: [-8, -12], fF: [36, 0], fB: [-40, 0], sa: -68, sg: 50, sb: 12, sbw: 1, aux: 0.2 },
  knbQuakeW: { hip: [-10, -84], ln: -18, hd: -20, hF: [18, -52], hB: [-10, -44], fF: [38, 0], fB: [-44, 0], sa: -102, sg: 48, sb: 12, sbw: 1, glow: 0.55, aux: 0.5 },
  knbQuake: { hip: [14, -45], ln: 48, hd: 10, hF: [48, 34], hB: [22, 30], fF: [56, 0], fB: [-44, 0], sa: 80, sg: 28, sb: 8, sbw: 1, glow: 1, aux: 0.35 },
  knbQuakeOver: { hip: [16, -42], ln: 52, hd: 14, hF: [50, 38], hB: [24, 34], fF: [58, 0], fB: [-44, 0], sa: 84, sg: 28, sb: 8, sbw: 1, glow: 0.5 },
  // HB: Laçada de Corda — gira o tronco e chicoteia a corda grossa do santuário
  knbRopePre: { hip: [-6, -71], ln: -2, hd: 0, hF: [28, 18], hB: [-18, 0], fF: [36, 0], fB: [-40, 0], sa: 42, sg: 46, sbw: 0, aux: 0.25 },
  knbRopeW: { hip: [-12, -70], ln: -10, hd: 4, hF: [24, 16], hB: [-30, -20], fF: [34, 0], fB: [-44, 0], sa: 64, sg: 46, sbw: 0, aux: 0.5 },
  knbRopeCast: { hip: [16, -68], ln: 22, hd: -8, hF: [22, 22], hB: [58, -8], fF: [54, 0], fB: [-38, 0], sa: 74, sg: 48, sbw: 0, glow: 0.7, aux: 0.65 },
  knbRopePull: { hip: [-16, -65], ln: -18, hd: 8, hF: [26, 18], hB: [-36, 8], fF: [42, 0], fB: [-50, 0], sa: 68, sg: 48, sbw: 0, glow: 0.85, aux: 0.35 },
  // KF, KU, KB
  knbBeamKickW: { hip: [-10, -76], ln: 6, hd: -2, hF: [24, 14], hB: [-18, 22], fF: [22, -28], fB: [-30, 0], sa: -28, sg: 54, sb: 14, sbw: 1 },
  knbBeamKick: { hip: [14, -78], ln: -20, hd: 6, hF: [18, 16], hB: [-26, 18], fF: [84, -44], fB: [-26, 0], sa: -40, sg: 56, sb: 14, sbw: 1, glow: 0.35 },
  knbBeamKickOver: { hip: [18, -76], ln: -14, hd: 4, hF: [22, 18], hB: [-22, 20], fF: [76, -26], fB: [-26, 0], sa: -32, sg: 54, sb: 14, sbw: 1 },
  knbTowerKneeW: { hip: [-6, -54], ln: 24, hd: -4, hF: [28, 24], hB: [-14, 28], fF: [34, 0], fB: [-42, 0], sa: 12, sg: 52, sb: 12, sbw: 1 },
  knbTowerKnee: { hip: [8, -92], ln: -8, hd: -16, hF: [34, -24], hB: [-16, 4], fF: [36, -56], fB: [-12, -6], sa: -48, sg: 48, sb: 12, sbw: 1, glow: 0.45 },
  knbBellMuleW: { hip: [-6, -78], ln: 20, hd: 4, hF: [26, 14], hB: [-16, 20], fF: [30, 0], fB: [-22, -32], sa: -20, sg: 54, sb: 14, sbw: 1 },
  knbBellMule: { hip: [8, -80], ln: 36, hd: 12, hF: [24, 24], hB: [-8, 28], fF: [26, 0], fB: [-86, -56], sa: 18, sg: 54, sb: 14, sbw: 1, aux: 0.45, glow: 0.4 },
  // Aéreos ↓
  knbAirDownW: { hip: [0, -88], ln: 4, hd: 2, hF: [20, -18], hB: [-18, 8], fF: [22, -38], fB: [-12, -22], sa: -34, sg: 52, sb: 12, sbw: 1 },
  knbAirDown: { hip: [0, -86], ln: 28, hd: 8, hF: [50, 30], hB: [8, 26], fF: [22, -34], fB: [-14, -16], sa: 50, sg: 32, sb: 8, sbw: 1 },
  knbPlumbW: { hip: [0, -92], ln: -16, hd: -10, hF: [20, -48], hB: [-6, -42], fF: [20, -38], fB: [-14, -24], sa: -98, sg: 48, sb: 12, sbw: 1, glow: 0.45 },
  knbPlumb: { hip: [0, -80], ln: 36, hd: 14, hF: [36, 36], hB: [16, 34], fF: [-18, -32], fB: [-32, -22], sa: 86, sg: 28, sb: 8, sbw: 1, glow: 0.95 },
  knbStompW: { hip: [0, -90], ln: 6, hd: -2, hF: [28, -10], hB: [-18, 8], fF: [20, -52], fB: [-12, -32], sa: -24, sg: 54, sb: 14, sbw: 1 },
  knbStomp: { hip: [0, -88], ln: -10, hd: 6, hF: [24, -4], hB: [-22, 12], fF: [56, -4], fB: [-14, -38], sa: -30, sg: 54, sb: 14, sbw: 1 },
  // LC: Três Badaladas — batida da direita, batida da esquerda, badalada dupla monumental com a tora suspensa
  knbClang1W: { hip: [-10, -70], ln: 0, hd: 0, hF: [10, -12], hB: [-26, 16], fF: [34, 0], fB: [-44, 0], sa: -54, sg: 56, sb: 16, sbw: 1, aux: 0.25 },
  knbClang1: { hip: [18, -68], ln: 22, hd: -8, hF: [56, 8], hB: [14, 18], fF: [54, 0], fB: [-38, -2], sa: 8, sg: 30, sb: 8, sbw: 1, glow: 0.55 },
  knbClang2W: { hip: [6, -68], ln: 8, hd: -2, hF: [34, 24], hB: [-18, -14], fF: [48, 0], fB: [-40, 0], sa: 42, sg: 54, sb: 16, sbw: 1, aux: 0.35 },
  knbClang2: { hip: [22, -66], ln: 26, hd: -10, hF: [58, -8], hB: [18, 6], fF: [58, 0], fB: [-38, -4], sa: -12, sg: 28, sb: 8, sbw: 1, glow: 0.75 },
  knbClang3W: { hip: [-22, -64], ln: -18, hd: 8, hF: [-16, -20], hB: [-40, 4], fF: [36, 0], fB: [-50, 0], sa: -142, sg: 56, sb: 16, sbw: 1, glow: 0.85, aux: 0.55 },
  knbClang3: { hip: [30, -59], ln: 36, hd: -16, hF: [60, 4], hB: [22, 12], fF: [70, 0], fB: [-42, -6], sa: 0, sg: 26, sb: 6, sbw: 1, glow: 1 },
  knbClang3Over: { hip: [34, -58], ln: 40, hd: -18, hF: [60, 12], hB: [24, 16], fF: [72, 0], fB: [-38, -8], sa: 6, sg: 26, sb: 6, sbw: 1, glow: 0.5 },
}));

Object.assign(MOVES.kane, {
  LF: {
    name: 'Estocada de Argola', s: 6, a: 4, r: 13,
    anim: [[0, 'ready'], [2, 'knbThrustPre', 'o'], [4, 'knbThrustW', 'o'], [6, { p: 'knbThrust', gh: 0.65 }, 'snap'], [10, 'knbThrust'], [14, { p: 'knbThrustOver', gh: 0.2 }, 'o'], [18, 'knbJabEnd', 'sine'], [23, 'ready', 'sine']],
    vel: [[0, 0], [3, 520], [8, 180], [11, 0]],
    hits: [{ f: 6, n: 4, seg: KNB_SPEAR, pad: 20, dmg: 36, stun: 19, bstun: 11, kb: [220, 0], stop: 4, h: 'mid', fx: 'knbClack', sfx: 'knbHeavy' }],
    ev: [[3, 'knbStepDust'], [6, 'knbSwingFx']],
  },
  LU: {
    name: 'Gancho de Alça', s: 6, a: 4, r: 14,
    anim: [[0, 'ready'], [3, 'knbHookUpW', 'o'], [6, { p: 'knbHookUp', gh: 0.65 }, 'snap'], [10, 'knbHookTop'], [16, { p: 'knbHookTop', sa: -78 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [3, 210], [7, 0]],
    hits: [{ f: 6, n: 4, seg: KNB_SPEAR, pad: 22, dmg: 36, stun: 22, bstun: 11, kb: [55, -580], akb: [55, -640], stop: 4, h: 'high', fx: 'knbClack', sfx: 'knbHeavy' }],
    ev: [[6, 'knbUpArcFx']],
  },
  LD: {
    name: 'Cabo na Canela', s: 6, a: 4, r: 13,
    anim: [[0, 'ready'], [3, 'knbLowPokeW', 'o'], [6, { p: 'knbLowPoke', gh: 0.65 }, 'snap'], [10, 'knbLowPoke'], [14, { p: 'knbLowPokeOver', gh: 0.15 }, 'o'], [18, 'knbLowPokeW', 'sine'], [23, 'ready', 'sine']],
    vel: [[0, 0], [3, 220], [7, 0]],
    hits: [{ f: 6, n: 4, seg: KNB_SPEAR, pad: 22, dmg: 34, stun: 19, bstun: 11, kb: [170, 0], stop: 4, h: 'low', fx: 'knbClack', sfx: 'knbHeavy' }],
    ev: [[6, 'knbSwingFx']],
  },
  LB: {
    name: 'Giro de Contrapeso', s: 5, a: 4, r: 15,
    anim: [[0, 'ready'], [2, 'knbJabW', 'o'], [5, { p: 'knbBackHit', gh: 0.7 }, 'snap'], [9, 'knbBackHit'], [15, 'knbBackStep', 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 260], [5, 90], [9, -380], [14, -100], [17, 0]],
    hits: [{ f: 5, n: 4, seg: KNB_SPEAR, pad: 20, dmg: 34, stun: 19, bstun: 12, kb: [260, 0], stop: 4, h: 'high', fx: 'knbClack', sfx: 'knbHeavy' }],
    ev: [[5, 'knbSwingFx']],
  },
  HD: {
    name: 'Terremoto de Fundição', s: 13, a: 5, r: 21,
    desc: 'Ergue a trave e a crava no chão abrindo onda sísmica baixa. Segure para carregar (+14 Vibração, quebra-guarda e quica no chão).',
    charge: { at: 10, min: 16, max: 42, btn: IN.HEAVY },
    anim: [[0, 'ready'], [4, 'knbQuakePre', 'o'], [10, { p: 'knbQuakeW', gh: 0.35, glow: 0.55 }, 'sine'], [13, { p: 'knbQuake', gh: 1, sq: 0.9 }, 'snap'], [18, { p: 'knbQuake', sq: 1 }], [22, { p: 'knbQuakeOver', gh: 0.2 }, 'o'], [30, 'knbLowPokeW', 'sine'], [39, 'ready', 'sine']],
    vel: [[0, 0], [6, 180], [12, 240], [15, 0]],
    hits: [{
      f: 13, n: 5, box: [8, -96, 204, 96], dmg: 70, stun: 26, bstun: 15, kb: [240, 0], kd: true, stop: 9, h: 'low', fx: 'knbQuake', sfx: 'knbDeep', big: 1, chip: 4,
      ch: { box: [-20, -120, 246, 124], dmg: 108, stun: 36, bstun: 24, g: 78, gb: true, kd: false, kb: [180, 960], akb: [180, 1080], stop: 12, big: 2, chip: 10, fx: 'knbChargedHit', sfx: 'knbDeep' },
    }],
    script(M, F) { knbReleaseCharge(M, F); },
    ev: [[6, 'knbDrawBackFx'], [13, 'knbQuakeFx']],
    cancel: ['S', 'X'], cw: [13, 28],
  },
  HB: {
    name: 'Laçada de Corda', s: 14, a: 5, r: 18,
    anim: [[0, 'ready'], [4, 'knbRopePre', 'o'], [9, 'knbRopeW', 'o'], [14, { p: 'knbRopeCast', gh: 0.85 }, 'snap'], [19, 'knbRopePull', 'snap'], [27, 'knbRopePull', 'o'], [37, 'ready', 'sine']],
    vel: [[0, 0], [8, 120], [15, 0]],
    hits: [{ f: 14, n: 5, box: [10, -190, 232, 175], dmg: 70, stun: 28, bstun: 16, kb: [0, 0], pullTo: 92, stop: 9, h: 'mid', fx: 'knbRopeHit', sfx: 'knbRope', big: 1, chip: 3 }],
    ev: [[14, 'knbRopeWhipFx']],
  },
  KF: {
    name: 'Chute de Viga', s: 7, a: 5, r: 16,
    anim: [[0, 'ready'], [3, 'knbBeamKickW', 'o'], [7, { p: 'knbBeamKick', gh: 0.7 }, 'snap'], [12, 'knbBeamKick'], [16, { p: 'knbBeamKickOver', gh: 0.2 }, 'o'], [22, 'knbBeamKickW', 'sine'], [28, 'ready', 'sine']],
    vel: [[0, 0], [3, 560], [10, 200], [14, 0]],
    hits: [{ f: 7, n: 5, seg: KNB_LEG_HIP, pad: 24, dmg: 56, stun: 23, bstun: 14, kb: [480, 0], stop: 6, h: 'mid', fx: 'knbClack', sfx: 'knbHeavy', big: 1 }],
    ev: [[3, 'knbStepDust'], [7, 'knbSwingFx']],
  },
  KU: {
    name: 'Joelhada de Torre', s: 8, a: 5, r: 21, landEnds: true, landLag: 8,
    anim: [[0, 'ready'], [4, 'knbTowerKneeW', 'o'], [8, { p: 'knbTowerKnee', gh: 0.7 }, 'snap'], [13, 'knbTowerKnee'], [21, { p: 'knbFall', gh: 0 }, 'o'], [34, 'knbFall']],
    vel: [[0, 0], [3, 240], [8, 60]],
    impulse: [[8, -740, 60]],
    hits: [{ f: 8, n: 5, seg: KNB_LEG_HIP, pad: 25, dmg: 54, stun: 30, kb: [65, -1100], akb: [65, -1050], stop: 6, h: 'mid', fx: 'knbHeavy', sfx: 'knbHeavy', big: 1 }],
    ev: [[4, 'knbStepDust'], [8, 'knbUpArcFx']],
    jc: true, cw: [8, 25],
  },
  KB: {
    name: 'Coice do Sino', s: 9, a: 5, r: 18,
    anim: [[0, 'ready'], [5, { p: 'knbBellMuleW', turn: 0.5 }, 'i2'], [9, { p: 'knbBellMule', turn: 1, gh: 0.75 }, 'snap'], [14, { p: 'knbBellMule', turn: 1.12 }], [22, { p: 'ready', turn: 2, gh: 0 }, 'o'], [32, { p: 'ready', turn: 2 }, 'sine']],
    vel: [[0, 0], [4, 170], [9, 40], [11, 0]],
    hits: [{ f: 9, n: 5, seg: KNB_HEEL_HIP, pad: 24, dmg: 58, stun: 24, bstun: 15, kb: [520, 0], stop: 6, h: 'high', fx: 'knbHeavy', sfx: 'knbHeavy', big: 1 }],
    ev: [[9, 'knbSwingFx']],
  },
  JLD: {
    name: 'Ponteira Baixa', s: 5, a: 4, r: 11, air: true, landLag: 5,
    anim: [[0, 'knbFall'], [3, 'knbAirDownW', 'o'], [5, { p: 'knbAirDown', gh: 0.55 }, 'snap'], [9, 'knbAirDown'], [13, { p: 'knbAirDown', sa: 56, gh: 0.15 }, 'o'], [20, 'knbFall', 'sine']],
    hits: [{ f: 5, n: 4, seg: KNB_SPEAR, pad: 21, dmg: 34, stun: 18, kb: [160, -100], akb: [150, 320], stop: 4, h: 'high', fx: 'knbClack', sfx: 'knbHeavy' }],
    ev: [[5, 'knbSwingFx']],
    cancel: ['JK', 'JH', 'JS', 'JKD', 'JHD', 'JSD'], cw: [5, 16],
  },
  JHD: {
    name: 'Prumo de Bronze', s: 9, a: 14, r: 12, air: true, landEnds: true, landLag: 12,
    anim: [[0, 'knbFall'], [5, { p: 'knbPlumbW', gh: 0.35 }, 'o'], [9, { p: 'knbPlumb', gh: 1 }, 'snap'], [23, { p: 'knbPlumb', gh: 0.5 }], [35, { p: 'knbFall', gh: 0 }, 'sine']],
    impulse: [[9, 1520, 110]],
    hits: [{ f: 9, n: 14, seg: KNB_SPEAR, pad: 26, dmg: 64, stun: 24, bstun: 16, kb: [200, -300], akb: [130, 1080], gb: true, stop: 8, h: 'high', fx: 'knbHeavy', sfx: 'knbBell', big: 1 }],
    ev: [[9, 'knbDropStartFx']],
    onLand(M, F) { emit(M, 'mvfx', F, { name: 'knbQuakeFx', o: {}, mv: 'JHD' }); },
  },
  JKD: {
    name: 'Pisão de Fundição', s: 6, a: 16, r: 10, air: true, landEnds: true, landLag: 8,
    anim: [[0, 'knbFall'], [4, 'knbStompW', 'o'], [6, { p: 'knbStomp', gh: 0.7 }, 'snap'], [22, { p: 'knbStomp', gh: 0.4 }], [32, 'knbFall', 'sine']],
    impulse: [[6, 1120, 820]],
    hitBounce: [230, 760],
    hits: [{ f: 6, n: 16, seg: KNB_LEG_HIP, pad: 23, dmg: 48, stun: 22, bstun: 14, kb: [300, -160], akb: [260, 620], stop: 5, h: 'high', fx: 'knbClack', sfx: 'knbHeavy' }],
    ev: [[6, 'knbSwingFx']],
  },
  // ---------- combo fluido neutro: Três Badaladas (28 + 30 + 68 = 126) ----------
  LC: {
    name: 'Três Badaladas', s: 3, a: 23, r: 24, multi: true,
    anim: [
      [0, 'knbRevOver'], [1, { p: 'knbClang1W', gh: 0.25 }, 'o'], [3, { p: 'knbClang1', gh: 0.75 }, 'snap'], [7, 'knbClang1'],
      [9, { p: 'knbClang2W', gh: 0.35 }, 'o'], [12, { p: 'knbClang2', gh: 0.85 }, 'snap'], [15, 'knbClang2'],
      [18, { p: 'knbClang3W', gh: 0.55 }, 'o'], [22, { p: 'knbClang3', gh: 1 }, 'snap'], [26, 'knbClang3Over', 'o'],
      [38, { p: 'knbTollEnd', gh: 0 }, 'sine'], [50, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: KNB_SPEAR, pad: 24, dmg: 28, stun: 28, bstun: 10, kb: [30, 0], stop: 4, h: 'mid', fx: 'knbWave', sfx: 'knbBell' },
      { f: 12, n: 3, box: [0, -180, 185, 180], dmg: 30, stun: 28, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'knbWave', sfx: 'knbBell' },
      { f: 22, n: 4, box: [0, -190, 210, 190], dmg: 68, stun: 36, bstun: 16, kb: [880, -320], akb: [880, -340], wb: true, stop: 10, h: 'mid', fx: 'knbComboFinale', sfx: 'knbDeep', big: 2 },
    ],
    ev: [[1, 'knbComboLcStart'], [3, 'knbTollPulseFx'], [12, 'knbTollPulseFx'], [22, 'knbThirdTollFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 84, 560);
      if (!knbCanHold(F, O)) return;
      knbPin(M, F, O, f, 4, 21, 'knbDeafened');
      if (f >= 4 && f <= 19) chaseTo(F, O, 78, 280);
      if (f >= 20 && f <= 23) F.vx = F.face * 220;
    },
    cancel: ['X'], cw: [26, 46],
  },
});
