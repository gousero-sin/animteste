// Flux: golpes por direção, aéreos de ↓ e o combo neutro (LC, Coroa de Doze Raios). Luta como quem rege astros: palmas
// abertas, aros nos pulsos, chutes longos com rastro de chama; chutes e pesados rebatem os Sóis (flxBat).
'use strict';

Object.assign(FLX_DEF.poses, flxPoses({
  // passo do alvorecer: o passo inteiro vai junto com a palma
  flxStepW: { hip: [-8, -80], ln: 6, hd: -6, hF: [18, -6], hB: [14, 12], fF: [30, 0], fB: [-44, 0] },
  flxStep: { hip: [30, -72], ln: 22, hd: -12, hF: [64, -14], hB: [-30, 8], fF: [76, 0], fB: [-34, -8], glow: 0.4 },
  flxStepEnd: { hip: [24, -74], ln: 16, hd: -10, hF: [48, -4], hB: [-26, 10], fF: [72, 0], fB: [-34, 0] },
  // palma do zênite: agacha e a palma de trás sobe na frente do rosto, em arco, até o alto
  flxSkyW: { hip: [-4, -62], ln: 18, hd: -6, hF: [30, 6], hB: [-8, 30], fF: [36, 0], fB: [-38, 0] },
  flxSky: { hip: [16, -90], ln: -10, hd: -18, hF: [24, 8], hB: [58, -46], fF: [50, 0], fB: [-28, -6], glow: 0.6 },
  flxSkyTop: { hip: [12, -94], ln: -12, hd: -24, hF: [20, 10], hB: [40, -68], fF: [48, 0], fB: [-24, -10], glow: 0.3 },
  // raio rasteiro: agachada, os dedos riscam o chão
  flxLowW: { hip: [-4, -56], ln: 26, hd: -4, hF: [24, 20], hB: [-12, 24], fF: [36, 0], fB: [-40, 0] },
  flxLow: { hip: [10, -48], ln: 40, hd: -14, hF: [64, 40], hB: [-24, 14], fF: [56, 0], fB: [-40, 0], glow: 0.4 },
  // revés do crepúsculo: meia-volta e as costas da mão de trás com o aro
  flxBackW: { hip: [-2, -82], ln: 8, hd: 2, hF: [26, -10], hB: [-30, -10], fF: [32, 0], fB: [-36, 0] },
  flxBack: { hip: [14, -78], ln: 18, hd: -12, hF: [-18, 10], hB: [60, -22], fF: [52, 0], fB: [-36, -4], glow: 0.5 },
  flxBackRet: { hip: [-6, -80], ln: -4, hd: -4, hF: [28, -14], hB: [30, -6], fF: [30, 0], fB: [-40, 0] },
  // chute meridiano: o passo cruza e o chute sai de lado, o corpo deitado para trás
  flxSideW: { hip: [6, -82], ln: -6, hd: 0, hF: [30, -20], hB: [-24, 0], fF: [8, -36], fB: [-20, 0] },
  flxSide: { hip: [16, -84], ln: -28, hd: 10, hF: [20, -26], hB: [-40, -12], fF: [96, -70], fB: [-16, 0], glow: 0.5 },
  flxSideEnd: { hip: [18, -82], ln: -12, hd: 4, hF: [28, -20], hB: [-32, -2], fF: [64, -26], fB: [-14, 0] },
  // arco do nascente: o chute em meia-lua sobe pela frente
  flxCrescW: { hip: [-6, -80], ln: 8, hd: -4, hF: [30, -24], hB: [-26, -4], fF: [10, -20], fB: [-30, 0] },
  flxCresc: { hip: [4, -88], ln: -22, hd: -10, hF: [22, -34], hB: [-36, -10], fF: [52, -110], fB: [-22, 0], glow: 0.7 },
  flxCrescTop: { hip: [2, -88], ln: -16, hd: -14, hF: [26, -30], hB: [-34, -6], fF: [10, -108], fB: [-20, 0], glow: 0.3 },
  // coice da coroa: gira e o calcanhar sai de costas, a coroa de frente para o rival por cima do ombro
  flxMuleW: { hip: [-4, -78], ln: 16, hd: 8, hF: [30, -6], hB: [-20, -10], fF: [22, 0], fB: [-14, -28] },
  flxMule: { hip: [4, -84], ln: 32, hd: 14, hF: [18, 10], hB: [-18, 16], fF: [24, 0], fB: [-100, -74], glow: 0.6 },
  // no ar ↓
  flxAirDropW: { hip: [0, -92], ln: -8, hd: 6, hF: [10, -48], hB: [-24, -8], fF: [20, -36], fB: [-12, -24] },
  flxAirDrop: { hip: [0, -88], ln: 30, hd: -12, hF: [34, 44], hB: [-30, -10], fF: [22, -38], fB: [-12, -20], glow: 0.4 },
  flxNoonW: { hip: [0, -92], ln: -8, hd: 4, hF: [16, -56], hB: [-14, -56], fF: [16, -30], fB: [-12, -22], glow: 0.4 },
  flxNoon: { hip: [0, -90], ln: 4, hd: 8, hF: [24, 40], hB: [-20, 42], fF: [12, -6], fB: [-12, -4], glow: 1, aux: 0.6 },
  flxNoonLand: { hip: [2, -54], ln: 22, hd: 6, hF: [48, 30], hB: [-40, 28], fF: [38, 0], fB: [-38, 0], glow: 0.6, aux: 0.9 },
  flxStompAirW: { hip: [0, -92], ln: 8, hd: -4, hF: [30, -30], hB: [-26, -24], fF: [10, -48], fB: [-16, -30] },
  flxStompAir: { hip: [0, -88], ln: -10, hd: 4, hF: [32, -36], hB: [-30, -30], fF: [56, 14], fB: [-18, -30], glow: 0.6 },
  // a coroa de doze raios: a terceira palma (as duas juntas) e a coroa que estoura
  flxTwin: { hip: [18, -76], ln: 20, hd: -8, hF: [60, -20], hB: [56, -10], fF: [58, 0], fB: [-38, -2], glow: 0.7 },
  flxCrownW: { hip: [-6, -84], ln: -6, hd: -2, hF: [18, -50], hB: [10, -52], fF: [36, 0], fB: [-38, 0], glow: 0.6, aux: 0.4 },
  flxCrown: { hip: [20, -76], ln: 22, hd: -10, hF: [64, -28], hB: [-50, -30], fF: [62, 0], fB: [-40, -4], glow: 1, aux: 1 },
}));

MOVES.flux = Object.assign(MOVES.flux, {
  LF: {
    name: 'Passo do Alvorecer', s: 6, a: 3, r: 13,
    anim: [[0, 'ready'], [3, 'flxStepW', 'o'], [6, { p: 'flxStep', gh: 0.5 }, 'o'], [9, { p: 'flxStep', gh: 0.2 }], [14, { p: 'flxStepEnd', gh: 0 }, 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 540], [7, 200], [10, 0]],
    hits: [{ f: 6, n: 3, seg: FLX_ARM_F, pad: 18, dmg: 34, stun: 19, bstun: 11, kb: [240, 0], stop: 5, h: 'mid', fx: 'flxSpark', sfx: 'flxPalm' }],
    ev: [[3, 'flxStepFx'], [6, 'flxPalmFx']],
  },
  LU: {
    name: 'Palma do Zênite', s: 6, a: 4, r: 15,
    anim: [[0, 'ready'], [3, 'flxSkyW', 'o'], [6, { p: 'flxSky', gh: 0.5 }, 'snap'], [10, { p: 'flxSkyTop', gh: 0.4 }], [14, { p: 'flxSkyTop', gh: 0 }], [25, 'ready', 'sine']],
    vel: [[0, 0], [3, 230], [7, 0]],
    hits: [{ f: 6, n: 4, seg: FLX_ARM_B, pad: 26, dmg: 32, stun: 22, bstun: 11, kb: [80, -560], akb: [60, -700], stop: 5, h: 'mid', fx: 'flxSpark', sfx: 'flxRise' }],
    ev: [[6, 'flxRiseFx']],
  },
  LD: {
    name: 'Raio Rasteiro', s: 5, a: 3, r: 12,
    anim: [[0, 'ready'], [2, 'flxLowW', 'o'], [5, { p: 'flxLow', gh: 0.4 }, 'snap'], [8, 'flxLow'], [12, 'flxLowW', 'o'], [20, 'ready', 'sine']],
    vel: [[0, 0], [2, 160], [6, 0]],
    hits: [{ f: 5, n: 3, seg: FLX_ARM_F, pad: 18, dmg: 30, stun: 18, bstun: 10, kb: [180, 0], stop: 5, h: 'low', fx: 'flxSpark', sfx: 'flxSweep' }],
    ev: [[5, 'flxLowFx']],
  },
  LB: {
    name: 'Revés do Crepúsculo', s: 6, a: 4, r: 15,
    anim: [[0, 'ready'], [3, 'flxBackW', 'o'], [6, { p: 'flxBack', gh: 0.6 }, 'snap'], [10, { p: 'flxBack', gh: 0.2 }], [15, { p: 'flxBackRet', gh: 0 }, 'o'], [25, 'ready', 'sine']],
    vel: [[0, 0], [2, 320], [6, 100], [7, -80], [10, -380], [15, -100], [18, 0]],
    hits: [{ f: 6, n: 4, seg: FLX_ARM_B, pad: 24, dmg: 32, stun: 20, bstun: 12, kb: [-160, 0], stop: 5, h: 'high', fx: 'flxSpark', sfx: 'flxRing' }],
    ev: [[6, 'flxRingFx']],
  },
  KF: {
    name: 'Chute Meridiano', s: 9, a: 5, r: 16,
    anim: [[0, 'ready'], [4, 'flxSideW', 'o'], [9, { p: 'flxSide', gh: 0.6 }, 'snap'], [14, { p: 'flxSide', gh: 0.2 }], [21, { p: 'flxSideEnd', gh: 0 }, 'o'], [30, 'ready', 'sine']],
    vel: [[0, 0], [3, 420], [9, 120], [11, 0]],
    hits: [{ f: 9, n: 5, seg: FLX_LEG_HIP, pad: 24, dmg: 54, stun: 22, bstun: 14, kb: [540, 0], stop: 7, h: 'mid', fx: 'flxKick', sfx: 'flxKick', big: 1 }],
    flxBat: [1250, -120],
    ev: [[4, 'flxStepFx'], [9, 'flxKickFx']],
  },
  KU: {
    name: 'Arco do Nascente', s: 8, a: 5, r: 19,
    anim: [[0, 'ready'], [4, 'flxCrescW', 'o'], [8, { p: 'flxCresc', gh: 0.7 }, 'snap'], [13, { p: 'flxCrescTop', gh: 0.3 }], [20, { p: 'flxCrescTop', gh: 0 }, 'o'], [32, 'ready', 'sine']],
    vel: [[0, 0], [3, 200], [8, 40], [10, 0]],
    hits: [{ f: 8, n: 5, seg: FLX_LEG_HIP, pad: 24, dmg: 50, stun: 30, bstun: 13, kb: [60, -980], akb: [60, -980], stop: 7, h: 'mid', fx: 'flxUp', sfx: 'flxKick', big: 1 }],
    flxBat: [300, -1200],
    ev: [[4, 'flxStepFx'], [8, 'flxArcFx']],
  },
  KB: {
    name: 'Coice da Coroa', s: 10, a: 5, r: 19,
    anim: [[0, 'ready'], [5, { p: 'flxMuleW', turn: 0.5 }, 'i2'], [10, { p: 'flxMule', turn: 1, gh: 0.6 }, 'snap'], [15, { p: 'flxMule', turn: 1.1, gh: 0.2 }], [22, { p: 'ready', turn: 0.4, gh: 0 }, 'o'], [34, { p: 'ready', turn: 0 }, 'sine']],
    vel: [[0, 0], [4, 160], [10, 40], [12, 0]],
    hits: [{ f: 10, n: 5, seg: FLX_HEEL_HIP, pad: 22, dmg: 56, stun: 24, bstun: 15, kb: [560, 0], stop: 7, h: 'mid', fx: 'flxKick', sfx: 'flxKick', big: 1 }],
    flxBat: [1200, -200],
    ev: [[10, 'flxKickFx']],
  },
  // ---------- no ar ↓ ----------
  JLD: {
    name: 'Gota de Luz', s: 5, a: 4, r: 11, air: true, landLag: 5,
    anim: [[0, 'flxFall'], [3, 'flxAirDropW', 'o'], [5, { p: 'flxAirDrop', gh: 0.5 }, 'snap'], [9, 'flxAirDrop'], [20, 'flxFall', 'sine']],
    hits: [{ f: 5, n: 4, seg: FLX_ARM_F, pad: 22, dmg: 32, stun: 18, kb: [150, -100], akb: [150, 320], stop: 5, h: 'high', fx: 'flxSpark', sfx: 'flxPalm' }],
    ev: [[5, 'flxPalmFx']],
    cancel: ['JK', 'JH', 'JS', 'JKD', 'JHD', 'JSD'], cw: [5, 16],
  },
  // coluna do meio-dia: cai reta como um raio de sol; no chão, o anel de luz dos dois lados
  JHD: {
    name: 'Coluna do Meio-Dia', s: 8, a: 30, r: 12, air: true, landEnds: true, landLag: 12,
    anim: [[0, 'flxFall'], [4, { p: 'flxNoonW', gh: 0.3 }, 'o'], [8, { p: 'flxNoon', gh: 0.9 }, 'snap'], [30, { p: 'flxNoon', gh: 0.6 }], [38, { p: 'flxNoonLand', gh: 0 }, 'o'], [50, 'ready', 'sine']],
    impulse: [[8, 1500, 0]],
    hits: [{ f: 8, n: 30, seg: [FLX_BODY, FLX_ARM_F, FLX_ARM_B], pad: 26, dmg: 58, stun: 22, bstun: 14, kb: [240, 0], akb: [160, 700], gb: true, stop: 8, h: 'high', fx: 'flxFlare', sfx: 'flxDive', big: 1, chip: 4 }],
    ev: [[4, 'flxGatherFx'], [8, 'flxNoonFx']],
    onLand(M, F) {
      spawnProjectile(M, F, M.fighters[1 - F.slot], 'flxNoonRing', {});
      emit(M, 'mvfx', F, { name: 'flxNoonRingFx', mv: 'JHD' });
    },
  },
  JKD: {
    name: 'Pisão Estelar', s: 6, a: 14, r: 10, air: true, landEnds: true, landLag: 8,
    anim: [[0, 'flxFall'], [3, 'flxStompAirW', 'o'], [6, { p: 'flxStompAir', gh: 0.7 }, 'snap'], [20, { p: 'flxStompAir', gh: 0.4 }], [30, { p: 'flxFall', gh: 0 }, 'sine']],
    impulse: [[6, 900, 520]],
    hitBounce: [220, 700],
    hits: [{ f: 6, n: 14, seg: FLX_LEG_HIP, pad: 24, dmg: 46, stun: 22, kb: [300, 0], akb: [260, 380], stop: 6, h: 'high', fx: 'flxKick', sfx: 'flxKick' }],
    flxBat: [700, 700],
    ev: [[6, 'flxKickFx']],
  },
  // ---------- combo neutro ----------
  // coroa de doze raios: a palma da frente, a de trás, as duas juntas — e a coroa estoura em raios
  LC: {
    name: 'Coroa de Doze Raios', s: 3, a: 25, r: 24, multi: true,
    anim: [
      [0, 'flxRingEnd'], [1, { p: 'flxPalmW', gh: 0.2 }, 'o'], [3, { p: 'flxPalm', gh: 0.6 }, 'snap'], [6, { p: 'flxRingW', gh: 0.2 }, 'o'], [9, { p: 'flxRing', gh: 0.6 }, 'snap'],
      [12, { p: 'flxPlasmaW', gh: 0.3 }, 'o'], [15, { p: 'flxTwin', gh: 0.8 }, 'snap'], [20, { p: 'flxCrownW', gh: 0.5 }, 'o'], [25, { p: 'flxCrown', gh: 1 }, 'snap'], [32, 'flxCrown'],
      [40, { p: 'flxStepEnd', gh: 0 }, 'o'], [52, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 300], [16, 260], [22, 0], [25, 300], [28, 0]],
    hits: [
      { f: 3, n: 3, box: [0, -170, 170, 170], dmg: 26, stun: 28, bstun: 10, kb: [40, 0], stop: 4, h: 'mid', fx: 'flxSpark', sfx: 'flxPalm' },
      { f: 9, n: 3, box: [0, -170, 170, 170], dmg: 26, stun: 28, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'flxSpark', sfx: 'flxRing' },
      { f: 15, n: 3, box: [0, -170, 170, 170], dmg: 26, stun: 28, bstun: 10, kb: [0, 0], stop: 5, h: 'mid', fx: 'flxFlare', sfx: 'flxPlasma' },
      { f: 25, n: 4, box: [-10, -200, 210, 200], dmg: 46, stun: 36, bstun: 16, kb: [760, -280], akb: [760, -300], stop: 10, h: 'mid', fx: 'flxCrown', sfx: 'flxFlare', big: 2 },
    ],
    noPush: [4, 26],
    ev: [[3, 'flxPalmFx'], [9, 'flxRingFx'], [15, 'flxPlasmaFx'], [20, 'flxGatherFx'], [25, 'flxCrownFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, flxFoe(O), 84, 520);
      if (!flxCanHold(F, O)) return;
      if (f >= 4 && f <= 24) { flxPin(M, F, O, f, 4, 24, 'hitMid'); flxCarryAhead(F, O, 86, 0.4); }
    },
    cancel: ['X'], cw: [29, 48],
  },
});

// o anel de luz da Coluna do Meio-Dia: dos dois lados, rente ao chão
PROJ.flxNoonRing = {
  life: 6, hits: 1, noReflect: true, noClash: true, worldOut: true,
  hit: { dmg: 20, stun: 20, bstun: 11, kb: [260, 0], akb: [240, -300], stop: 5, h: 'low', fx: 'flxSpark', sfx: 'flxPulse' },
  init(M, P, F) { P.x = F.x; P.y = -24; P.vx = F.face; P.face = F.face; },
  step() {},
  box(P) { return [P.x - 150, -56, 300, 56]; },
};
