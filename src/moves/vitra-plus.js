// Vitra, a Sopradora de Vidro — golpes normais por direção (LF, LU, LD, LB, HD carregável, HB, KF, KU, KB),
// aéreos de ↓ (JLD, JHD, JKD) e o combo fluido neutro (LC — Três Sopros).
'use strict';

Object.assign(VTR_DEF.poses, vtrPoses({
  vtrThreadPre: { hip: [-4, -78], ln: 0, hd: -4, hF: [22, -4], hB: [-4, 10], fF: [28, 0], fB: [-36, 0], sa: -16, sg: 48, sb: 12, sbw: 1 },
  vtrThreadW: { hip: [-10, -74], ln: 6, hd: -6, hF: [12, 0], hB: [-12, 12], fF: [30, 0], fB: [-42, 0], sa: -10, sg: 52, sb: 12, sbw: 1 },
  vtrThread: { hip: [26, -66], ln: 28, hd: -14, hF: [58, -2], hB: [-34, 6], fF: [70, 0], fB: [-36, -6], sa: -2, sg: 28, sbw: 0, glow: 0.5, aux: 0.9 },
  vtrThreadOver: { hip: [29, -65], ln: 31, hd: -16, hF: [60, 0], hB: [-38, 8], fF: [72, 0], fB: [-36, -6], sa: 0, sg: 26, sbw: 0, glow: 0.3, aux: 0.65 },
  vtrThreadEnd: { hip: [20, -68], ln: 20, hd: -10, hF: [42, 10], hB: [-24, 10], fF: [64, 0], fB: [-34, 0], sa: -8, sg: 38, sbw: 0, aux: 0.4 },

  vtrTorchUpW: { hip: [-4, -62], ln: 20, hd: -6, hF: [18, 28], hB: [-18, 18], fF: [34, 0], fB: [-38, 0], sa: 32, sg: 48, sbw: 0 },
  vtrTorchUp: { hip: [10, -82], ln: 4, hd: -14, hF: [48, -18], hB: [-26, 8], fF: [42, 0], fB: [-30, -6], sa: -28, sg: 34, sbw: 0, glow: 0.6, aux: 0.9 },
  vtrTorchTop: { hip: [6, -90], ln: -10, hd: -22, hF: [28, -50], hB: [-28, 0], fF: [40, 0], fB: [-26, -12], sa: -68, sg: 40, sbw: 0, aux: 0.5 },

  vtrSilicaLowW: { hip: [-6, -58], ln: 24, hd: -6, hF: [12, 22], hB: [-10, 16], fF: [34, 0], fB: [-40, 0], sa: 18, sg: 48, sbw: 0 },
  vtrSilicaLow: { hip: [16, -48], ln: 38, hd: -14, hF: [48, 28], hB: [-28, 8], fF: [62, 0], fB: [-44, 0], sa: 18, sg: 32, sbw: 0, glow: 0.5, aux: 0.8 },
  vtrSilicaLowOver: { hip: [19, -46], ln: 42, hd: -16, hF: [52, 30], hB: [-32, 10], fF: [64, 0], fB: [-44, 0], sa: 22, sg: 30, sbw: 0, aux: 0.5 },

  vtrRetreatW: { hip: [-6, -74], ln: 4, hd: -4, hF: [14, -4], hB: [-12, 10], fF: [32, 0], fB: [-38, 0], sa: -12, sg: 50, sbw: 0 },
  vtrRetreatHit: { hip: [14, -72], ln: 16, hd: -8, hF: [56, -8], hB: [-28, 10], fF: [48, 0], fB: [-34, -4], sa: -4, sg: 30, sbw: 0, glow: 0.5, aux: 0.9 },
  vtrRetreatBack: { hip: [-18, -76], ln: -8, hd: 2, hF: [30, -4], hB: [-30, -10], fF: [24, 0], fB: [-48, -6], sa: -24, sg: 46, sbw: 0, aux: 0.5 },

  // HD — Toque de Ponteira (inspira no bocal, infla sino incandescente se segurado e crava no chão)
  vtrTipTapPre: { hip: [-6, -74], ln: -4, hd: -6, hF: [26, -18], hB: [8, -12], fF: [28, 0], fB: [-38, 0], sa: -28, sg: 36, sb: 8, sbw: 1, glow: 0.55, aux: 0.45 },
  vtrTipTapW: { hip: [-10, -64], ln: 4, hd: -2, hF: [24, -24], hB: [6, -14], fF: [32, 0], fB: [-44, 0], sa: -52, sg: 48, sb: 12, sbw: 1, glow: 0.85, aux: 0.7 },
  vtrTipTap: { hip: [20, -46], ln: 44, hd: -12, hF: [50, 28], hB: [14, 24], fF: [64, 0], fB: [-42, 0], sa: 24, sg: 32, sb: 8, sbw: 1, glow: 1, aux: 1 },
  vtrTipTapOver: { hip: [23, -44], ln: 48, hd: -14, hF: [52, 32], hB: [16, 28], fF: [66, 0], fB: [-42, 0], sa: 30, sg: 30, sb: 8, sbw: 1, glow: 0.5, aux: 0.7 },

  // HB — Laço de Vidro Mole (estica um fio laranja de vidro quente e puxa para 92)
  vtrLassoPre: { hip: [-4, -80], ln: -4, hd: -6, hF: [28, -16], hB: [6, -10], fF: [28, 0], fB: [-36, 0], sa: -18, sg: 38, sb: 8, sbw: 1, glow: 0.45 },
  vtrLassoW: { hip: [-10, -76], ln: 4, hd: -4, hF: [24, -12], hB: [-20, 8], fF: [32, 0], fB: [-42, 0], sa: -30, sg: 48, sbw: 0, glow: 0.65 },
  vtrLasso: { hip: [14, -74], ln: 16, hd: -8, hF: [56, -6], hB: [-34, -4], fF: [50, 0], fB: [-38, 0], sa: -4, sg: 28, sbw: 0, glow: 1, aux: 1 },
  vtrLassoPull: { hip: [-14, -76], ln: -12, hd: 4, hF: [16, 6], hB: [-34, 12], fF: [30, 0], fB: [-46, 0], sa: -38, sg: 52, sbw: 0, glow: 0.7, aux: 0.65 },

  vtrMuranoKickW: { hip: [-8, -80], ln: 12, hd: -4, hF: [26, 4], hB: [-26, 2], fF: [24, -28], fB: [-26, 0], sa: -26, sg: 48, sbw: 0 },
  vtrMuranoKick: { hip: [10, -82], ln: -22, hd: 2, hF: [18, 8], hB: [-38, -6], fF: [90, -46], fB: [-28, 0], sa: -44, sg: 50, sbw: 0, aux: 1 },
  vtrMuranoKickOver: { hip: [13, -81], ln: -25, hd: 4, hF: [14, 10], hB: [-42, -8], fF: [94, -50], fB: [-28, 0], sa: -48, sg: 50, sbw: 0, aux: 0.65 },
  vtrMuranoKickEnd: { hip: [14, -80], ln: -6, hd: -4, hF: [28, 6], hB: [-28, 8], fF: [58, -14], fB: [-30, 0], sa: -22, sg: 46, sbw: 0, aux: 0.4 },

  vtrGlassUpKickW: { hip: [-4, -58], ln: 22, hd: -8, hF: [28, 18], hB: [-26, 14], fF: [34, 0], fB: [-40, 0], sa: 10, sg: 48, sbw: 0 },
  vtrGlassUpKick: { hip: [10, -96], ln: -6, hd: -18, hF: [36, -28], hB: [-28, -6], fF: [36, -60], fB: [-10, -4], sa: -54, sg: 46, sbw: 0, aux: 1 },
  vtrGlassUpTop: { hip: [4, -98], ln: -14, hd: -22, hF: [24, -46], hB: [-28, -14], fF: [26, -66], fB: [-14, -22], sa: -72, sg: 48, sbw: 0, aux: 0.6 },

  vtrRefractSpinW: { hip: [-4, -82], ln: 18, hd: 4, hF: [24, 8], hB: [-28, 6], fF: [30, 0], fB: [-20, -28], sa: -20, sg: 48, sbw: 0 },
  vtrRefractSpin: { hip: [6, -84], ln: 36, hd: 12, hF: [22, 26], hB: [-6, 28], fF: [26, 0], fB: [-98, -60], sa: 16, sg: 46, sbw: 0, aux: 1 },

  // Aéreos ↓
  vtrAirNeedleW: { hip: [0, -90], ln: -4, hd: 0, hF: [20, -34], hB: [-26, 0], fF: [22, -38], fB: [-12, -22], sa: 20, sg: 48, sbw: 0 },
  vtrAirNeedle: { hip: [0, -88], ln: 28, hd: -10, hF: [46, 30], hB: [-28, 0], fF: [24, -34], fB: [-14, -16], sa: 44, sg: 34, sbw: 0, glow: 0.6, aux: 0.9 },
  vtrBellDomeW: { hip: [0, -94], ln: -20, hd: 12, hF: [26, -44], hB: [8, -38], fF: [16, -40], fB: [-16, -28], sa: -86, sg: 50, sb: 14, sbw: 1, glow: 0.5 },
  vtrBellDome: { hip: [0, -80], ln: 64, hd: -14, hF: [48, 22], hB: [18, 24], fF: [-48, -38], fB: [-62, -28], sa: 64, sg: 36, sb: 10, sbw: 1, glow: 0.9, aux: 1 },
  vtrAirStompW: { hip: [0, -92], ln: 6, hd: -4, hF: [28, -20], hB: [-24, -4], fF: [20, -52], fB: [-12, -34], sa: -28, sg: 48, sbw: 0 },
  vtrAirStomp: { hip: [0, -90], ln: -10, hd: 4, hF: [24, -18], hB: [-28, -6], fF: [56, -6], fB: [-14, -38], sa: -36, sg: 48, sbw: 0, aux: 0.8 },

  // LC — Três Sopros (três esferas concêntricas de vidro soprado: Rubi, Cobalto e o acorde triplo Âmbar)
  vtrPuffAW: { hip: [-6, -78], ln: -4, hd: -8, hF: [28, -18], hB: [8, -14], fF: [32, 0], fB: [-38, 0], sa: -12, sg: 36, sb: 8, sbw: 1, glow: 0.55 },
  vtrPuffA: { hip: [14, -74], ln: 16, hd: -8, hF: [52, -8], hB: [18, -6], fF: [48, 0], fB: [-36, -4], sa: -4, sg: 32, sb: 8, sbw: 1, glow: 0.85, aux: 0.85 },
  vtrPuffBW: { hip: [6, -78], ln: -2, hd: -10, hF: [34, -22], hB: [12, -18], fF: [46, 0], fB: [-36, 0], sa: -20, sg: 36, sb: 8, sbw: 1, glow: 0.7 },
  vtrPuffB: { hip: [18, -72], ln: 22, hd: -10, hF: [56, 2], hB: [-22, 8], fF: [54, 0], fB: [-36, -4], sa: 8, sg: 30, sbw: 0, glow: 0.92, aux: 0.95 },
  vtrPuffCW: { hip: [-8, -72], ln: -10, hd: -12, hF: [26, -26], hB: [8, -20], fF: [42, 0], fB: [-42, 0], sa: -30, sg: 34, sb: 8, sbw: 1, glow: 0.9 },
  vtrPuffC: { hip: [26, -64], ln: 34, hd: -16, hF: [60, -2], hB: [-38, -8], fF: [70, 0], fB: [-40, -6], sa: 0, sg: 25, sbw: 0, glow: 1, aux: 1 },
  vtrPuffOver: { hip: [29, -62], ln: 36, hd: -18, hF: [62, 2], hB: [-42, -10], fF: [72, 0], fB: [-40, -6], sa: 4, sg: 24, sbw: 0, glow: 0.55, aux: 0.8 },
}));

Object.assign(MOVES.vitra, {
  LF: {
    name: 'Estocada de Fio', s: 6, a: 3, r: 13,
    anim: [[0, 'ready'], [2, 'vtrThreadPre', 'o'], [4, 'vtrThreadW', 'o'], [6, { p: 'vtrThread', gh: 0.65 }, 'snap'], [9, 'vtrThreadOver', 'o'], [15, { p: 'vtrThreadEnd', gh: 0 }, 'sine'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 580], [8, 210], [11, 0]],
    hits: [{ f: 6, n: 3, seg: VTR_PIPE, pad: 19, dmg: 34, stun: 19, bstun: 11, kb: [210, 0], stop: 4, h: 'mid', fx: 'vtrTingHit', sfx: 'vtrTing' }],
    ev: [[6, 'vtrThrustFx']],
  },
  LU: {
    name: 'Giro de Maçarico', s: 6, a: 4, r: 14,
    anim: [[0, 'ready'], [3, 'vtrTorchUpW', 'o'], [6, { p: 'vtrTorchUp', gh: 0.65 }, 'snap'], [10, { p: 'vtrTorchTop', gh: 0.35 }, 'o'], [16, { p: 'vtrTorchTop', gh: 0 }], [24, 'ready', 'sine']],
    vel: [[0, 0], [3, 200], [7, 0]],
    hits: [{ f: 6, n: 4, seg: VTR_PIPE, pad: 22, dmg: 34, stun: 23, bstun: 11, kb: [55, -560], akb: [55, -630], stop: 4, h: 'high', fx: 'vtrTingHit', sfx: 'vtrTing' }],
    ev: [[6, 'vtrUpArcFx']],
  },
  LD: {
    name: 'Corte de Sílica', s: 6, a: 3, r: 13,
    anim: [[0, 'ready'], [3, 'vtrSilicaLowW', 'o'], [6, { p: 'vtrSilicaLow', gh: 0.65 }, 'snap'], [9, 'vtrSilicaLowOver', 'o'], [15, 'vtrSilicaLowW', 'sine'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 220], [7, 0]],
    hits: [{ f: 6, n: 3, seg: VTR_PIPE, pad: 22, dmg: 32, stun: 18, bstun: 11, kb: [165, 0], stop: 4, h: 'low', fx: 'vtrTingHit', sfx: 'vtrTing' }],
    ev: [[6, 'vtrLowSweepFx']],
  },
  LB: {
    name: 'Recuo do Ponteiro', s: 5, a: 4, r: 15,
    anim: [[0, 'ready'], [2, 'vtrRetreatW', 'o'], [5, { p: 'vtrRetreatHit', gh: 0.7 }, 'snap'], [9, { p: 'vtrRetreatHit', gh: 0.3 }], [14, { p: 'vtrRetreatBack', gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 280], [5, 100], [7, -100], [10, -400], [15, -100], [18, 0]],
    hits: [{ f: 5, n: 4, seg: VTR_PIPE, pad: 20, dmg: 32, stun: 19, bstun: 12, kb: [260, 0], stop: 4, h: 'high', fx: 'vtrTingHit', sfx: 'vtrTing' }],
    ev: [[5, 'vtrTipArcFx']],
  },
  HD: {
    name: 'Toque de Ponteira', s: 11, a: 5, r: 20,
    charge: { at: 7, min: 15, max: 40, btn: IN.HEAVY },
    desc: 'Bate o vidro frio no chão estilhaçando em leque rasteiro; segurando Pesado, infla um Sino de Vitral Gótico quebra-guarda que quica no chão e sopra +1 Ampola. Consome 1 Ampola se houver.',
    anim: [
      [0, 'ready'], [3, { p: 'vtrTipTapPre', gh: 0.15 }, 'o'], [7, { p: 'vtrTipTapW', gh: 0.25 }, 'sine'],
      [11, { p: 'vtrTipTap', gh: 0.95 }, 'snap'], [16, { p: 'vtrTipTapOver', gh: 0.35 }, 'o'],
      [24, 'vtrSilicaLowW', 'sine'], [36, 'ready', 'sine'],
    ],
    vel: [[0, 0], [7, 0], [9, 220], [12, 80], [15, 0]],
    hits: [{
      f: 11, n: 5, seg: VTR_PIPE, pad: 26, dmg: 58, stun: 24, bstun: 14, kb: [220, 0], kd: true, stop: 7, h: 'low', fx: 'vtrGlassHeavy', sfx: 'vtrShatter', big: 1, chip: 3, g: 28,
      ch: { dmg: 92, stun: 34, bstun: 20, kb: [140, 880], akb: [140, 1040], kd: true, gb: true, g: 68, gbreak: true, big: 2, stop: 10, chip: 7, fx: 'vtrChargeBellHit', sfx: 'vtrChargeImpact' },
    }],
    script(M, F, O, f) {
      if (f === 8 && F.chargeLv === 2 && vtrLive(M)) {
        vtrBlow(M, F, 'HD:charge');
        emit(M, 'mvfx', F, { name: 'vtrChargeBellFx', o: { mv: 'HD', low: 1 }, mv: 'HD' });
      }
      void O;
    },
    ev: [[4, 'vtrGatherGlowFx'], [11, 'vtrFloorShatterFx']],
    cancel: ['S', 'X'], cw: [11, 26],
  },
  HB: {
    name: 'Laço de Vidro Mole', s: 13, a: 5, r: 18,
    anim: [[0, 'ready'], [3, 'vtrLassoPre', 'o'], [7, { p: 'vtrLassoW', gh: 0.2 }, 'o'], [13, { p: 'vtrLasso', gh: 0.9 }, 'snap'], [18, 'vtrLassoPull', 'o'], [26, 'vtrLassoPull'], [36, 'ready', 'sine']],
    vel: [[0, 0], [8, 120], [14, 0]],
    hits: [{ f: 13, n: 5, box: [10, -190, 235, 165], dmg: 68, stun: 28, bstun: 16, kb: [0, 0], pullTo: 92, stop: 8, h: 'mid', fx: 'vtrGlassWarm', sfx: 'vtrBlow', big: 1, chip: 3 }],
    ev: [[12, 'vtrLassoFx']],
  },
  KF: {
    name: 'Passo de Murano', s: 7, a: 5, r: 16,
    anim: [[0, 'ready'], [3, 'vtrMuranoKickW', 'o'], [7, { p: 'vtrMuranoKick', gh: 0.7 }, 'snap'], [12, { p: 'vtrMuranoKickOver', gh: 0.25 }, 'o'], [19, { p: 'vtrMuranoKickEnd', gh: 0 }, 'sine'], [28, 'ready', 'sine']],
    vel: [[0, 0], [3, 140], [6, 600], [11, 200], [15, 0]],
    hits: [{ f: 7, n: 5, seg: VTR_LEG_HIP, pad: 22, dmg: 54, stun: 23, bstun: 14, kb: [480, 0], stop: 6, h: 'mid', fx: 'vtrTingHit', sfx: 'vtrTing', big: 1 }],
    ev: [[7, 'vtrKickGlintFx']],
  },
  KU: {
    name: 'Arco de Vitral', s: 8, a: 5, r: 21, landEnds: true, landLag: 8,
    anim: [[0, 'ready'], [4, 'vtrGlassUpKickW', 'o'], [8, { p: 'vtrGlassUpKick', gh: 0.75 }, 'snap'], [13, { p: 'vtrGlassUpTop', gh: 0.35 }, 'o'], [21, { p: 'vtrFall', gh: 0 }, 'sine'], [34, 'ready', 'sine']],
    vel: [[0, 0], [3, 250], [8, 60]],
    impulse: [[8, -740, 60]],
    hits: [{ f: 8, n: 5, seg: VTR_LEG_HIP, pad: 24, dmg: 54, stun: 30, kb: [65, -1100], akb: [65, -1050], stop: 6, h: 'mid', fx: 'vtrGlassHeavy', sfx: 'vtrTing', big: 1 }],
    ev: [[8, 'vtrUpArcFx']],
    jc: true, cw: [8, 25],
  },
  KB: {
    name: 'Pirueta Refratada', s: 8, a: 5, r: 18,
    anim: [[0, 'ready'], [4, { p: 'vtrRefractSpinW', turn: 0.5 }, 'i2'], [8, { p: 'vtrRefractSpin', turn: 1, gh: 0.7 }, 'snap'], [13, { p: 'vtrRefractSpin', turn: 1.18, gh: 0.3 }, 'o'], [20, { p: 'ready', turn: 2, gh: 0 }, 'o'], [31, { p: 'ready', turn: 2 }, 'sine']],
    vel: [[0, 0], [4, 160], [8, 40], [10, 0]],
    hits: [{ f: 8, n: 5, seg: VTR_HEEL_HIP, pad: 23, dmg: 56, stun: 24, bstun: 15, kb: [500, 0], stop: 6, h: 'high', fx: 'vtrTingHit', sfx: 'vtrTing', big: 1 }],
    ev: [[8, 'vtrPrismSpinFx']],
  },

  // ---------- no ar ↓ ----------
  JLD: {
    name: 'Agulha Aérea', s: 5, a: 4, r: 11, air: true, landLag: 5,
    anim: [[0, 'vtrFall'], [3, 'vtrAirNeedleW', 'o'], [5, { p: 'vtrAirNeedle', gh: 0.55 }, 'snap'], [9, 'vtrAirNeedle'], [20, 'vtrFall', 'sine']],
    hits: [{ f: 5, n: 4, seg: VTR_PIPE, pad: 22, dmg: 34, stun: 18, kb: [150, -100], akb: [150, 320], stop: 4, h: 'high', fx: 'vtrTingHit', sfx: 'vtrTing' }],
    ev: [[5, 'vtrTipArcFx']],
    cancel: ['JK', 'JH', 'JS', 'JKD', 'JHD', 'JSD'], cw: [5, 16],
  },
  JHD: {
    name: 'Campânula Quente', s: 8, a: 14, r: 12, air: true, landEnds: true, landLag: 11,
    anim: [[0, 'vtrFall'], [5, { p: 'vtrBellDomeW', gh: 0.3 }, 'o'], [8, { p: 'vtrBellDome', gh: 1 }, 'snap'], [22, { p: 'vtrBellDome', gh: 0.5 }], [34, { p: 'vtrFall', gh: 0 }, 'sine']],
    impulse: [[8, 1500, 130]],
    hits: [{ f: 8, n: 14, box: [-50, -110, 175, 125], dmg: 62, stun: 24, bstun: 16, kb: [200, -300], akb: [120, 1100], gb: true, stop: 8, h: 'high', fx: 'vtrGlassHeavy', sfx: 'vtrShatter', big: 1 }],
    ev: [[5, 'vtrGatherGlowFx'], [8, 'vtrRupertDiveFx']],
    onLand(M, F) { emit(M, 'mvfx', F, { name: 'vtrFloorShatterFx', o: { r: 85 }, mv: 'JHD' }); },
  },
  JKD: {
    name: 'Salto de Cristal', s: 6, a: 16, r: 10, air: true, landEnds: true, landLag: 8,
    anim: [[0, 'vtrFall'], [4, 'vtrAirStompW', 'o'], [6, { p: 'vtrAirStomp', gh: 0.7 }, 'snap'], [22, { p: 'vtrAirStomp', gh: 0.4 }], [32, 'vtrFall', 'sine']],
    impulse: [[6, 1120, 840]],
    hitBounce: [240, 760],
    hits: [{ f: 6, n: 16, seg: VTR_LEG, pad: 22, dmg: 46, stun: 22, bstun: 14, kb: [300, -160], akb: [260, 600], stop: 5, h: 'high', fx: 'vtrTingHit', sfx: 'vtrTing' }],
    ev: [[6, 'vtrKickGlintFx']],
  },

  // ---------- combo fluido neutro: Três Sopros (Três Esferas Concêntricas de Vidro Soprado) ----------
  LC: {
    name: 'Três Sopros', s: 3, a: 22, r: 24, multi: true,
    anim: [
      [0, 'vtrCrossOver'], [1, { p: 'vtrPuffAW', gh: 0.25 }, 'o'], [3, { p: 'vtrPuffA', gh: 0.75 }, 'snap'], [6, 'vtrPuffA'],
      [8, { p: 'vtrPuffBW', gh: 0.35 }, 'o'], [11, { p: 'vtrPuffB', gh: 0.85 }, 'snap'], [14, 'vtrPuffB'],
      [17, { p: 'vtrPuffCW', gh: 0.5 }, 'o'], [21, { p: 'vtrPuffC', gh: 1 }, 'snap'], [26, { p: 'vtrPuffOver', gh: 0.4 }, 'o'],
      [36, { p: 'vtrPokeEnd', gh: 0 }, 'sine'], [48, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: VTR_PIPE, pad: 24, dmg: 26, stun: 26, bstun: 9, kb: [30, 0], stop: 3, h: 'mid', fx: 'vtrRubyHit', sfx: 'vtrBlow' },
      { f: 11, n: 3, box: [0, -170, 175, 170], dmg: 28, stun: 26, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'vtrCobaltHit', sfx: 'vtrBlow' },
      { f: 21, n: 4, box: [10, -175, 185, 175], dmg: 68, stun: 36, bstun: 16, kb: [880, -340], akb: [880, -360], wb: true, stop: 10, h: 'mid', fx: 'vtrAmberHit', sfx: 'vtrShatter', big: 2 },
    ],
    ev: [[3, 'vtrComboSpheresFx'], [11, 'vtrThreeBlowCobaltFx'], [21, 'vtrComboSpheresBurstFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 82, 560);
      if (!vtrCanHold(F, O)) return;
      vtrPin(M, F, O, f, 4, 20, 'hitMid');
      if (f >= 4 && f <= 18) chaseTo(F, O, 76, 260);
      if (f >= 19 && f <= 22) F.vx = F.face * 220;
    },
    cancel: ['X'], cw: [25, 44],
  },
});
