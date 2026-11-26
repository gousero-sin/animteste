// Samael / Lúcifer — golpes por direção (LF, LU, LD, LB, HD carregável, HB, KF, KU, KB), aéreos ↓ (JLD, JHD, JKD)
// e o 1º combo fluido neutro: LC (Sinfonia da Alva).
'use strict';

Object.assign(CHAR_DEFS.samael.poses, smlPoses({
  // LF: estocada aristocrática de luz
  smlStepW: { hip: [-10, -80], ln: 6, hd: -4, hF: [4, -14], hB: [-26, 18], fF: [30, 0], fB: [-42, 0], pl: 36, pa: 170, aux: 1 },
  smlStep: { hip: [22, -74], ln: 26, hd: -10, hF: [60, -10], hB: [-38, 16], fF: [62, 0], fB: [-38, -6], pl: 78, pa: -2, aux: 1, nk: 0.7, glow: 0.55 },
  smlStepOver: { hip: [26, -72], ln: 30, hd: -8, hF: [60, -4], hB: [-40, 14], fF: [64, 0], fB: [-40, -4], pl: 62, pa: 8, aux: 1, glow: 0.25 },
  // LU: corte ascendente de asa luminosa
  smlUpCutW: { hip: [-6, -62], ln: 22, hd: -4, hF: [20, 26], hB: [-18, 28], fF: [36, 0], fB: [-40, 0], pl: 46, pa: 56, aux: 2 },
  smlUpCut: { hip: [12, -86], ln: 0, hd: -16, hF: [52, -28], hB: [-28, 12], fF: [44, 0], fB: [-32, -4], pl: 76, pa: -46, aux: 2, nk: 1, glow: 0.55 },
  smlUpTop: { hip: [6, -94], ln: -12, hd: -22, hF: [30, -56], hB: [-34, 4], fF: [38, 0], fB: [-28, -10], pl: 64, pa: -84, aux: 2, glow: 0.25 },
  // LD: varrida rasteira de brilho
  smlLowW: { hip: [-8, -60], ln: 24, hd: -4, hF: [14, 24], hB: [-20, 28], fF: [34, 0], fB: [-42, 0], pl: 40, pa: 40, aux: 2 },
  smlLow: { hip: [18, -48], ln: 40, hd: -10, hF: [54, 24], hB: [-30, 26], fF: [62, 0], fB: [-42, 0], pl: 74, pa: 18, aux: 2, nk: 0.6, glow: 0.5 },
  // LB: corte gracioso com passo atrás
  smlRetreatCutW: { hip: [-8, -80], ln: 4, hd: -4, hF: [8, -16], hB: [-20, 14], fF: [34, 0], fB: [-42, 0], pl: 38, pa: -60, aux: 2 },
  smlRetreatCut: { hip: [14, -76], ln: 18, hd: -8, hF: [56, -10], hB: [-32, 16], fF: [48, 0], fB: [-34, -2], pl: 66, pa: -6, aux: 2, nk: 0.8, glow: 0.5 },
  smlRetreat: { hip: [-18, -80], ln: -8, hd: 2, hF: [32, -16], hB: [-24, 18], fF: [24, 0], fB: [-46, -6], pl: 24, pa: -60, aux: 0, nk: 1 },
  // HD: Decreto do Solo (carregável) — crava a lança da alva no chão abrindo fenda de luz / lava!
  smlDecreePre: { hip: [-6, -80], ln: 4, hd: -4, hF: [24, -26], hB: [-18, 12], fF: [34, 0], fB: [-38, 0], pl: 52, pa: -80, aux: 4, glow: 0.35 },
  smlDecreeW: { hip: [-12, -92], ln: -16, hd: -14, hF: [12, -56], hB: [-24, -24], fF: [32, -2], fB: [-42, 0], pl: 98, pa: -102, aux: 4, nk: 1, glow: 0.75 },
  smlDecree: { hip: [18, -48], ln: 46, hd: 10, hF: [52, 34], hB: [-30, 22], fF: [58, 0], fB: [-44, 0], pl: 104, pa: 40, aux: 4, nk: 1, glow: 1 },
  smlDecreeOver: { hip: [20, -44], ln: 50, hd: 14, hF: [52, 38], hB: [-32, 24], fF: [60, 0], fB: [-44, 0], pl: 86, pa: 48, aux: 4, glow: 0.5 },
  // HB: Atração da Estrela — gira com o halo puxando o rival para perto!
  smlPullW: { hip: [-8, -80], ln: 8, hd: -4, hF: [26, -12], hB: [-20, 12], fF: [34, 0], fB: [-40, 0], pl: 54, pa: -12, aux: 3, nk: 1, glow: 0.55 },
  smlPull: { hip: [8, -78], ln: -14, hd: -4, hF: [-40, -14], hB: [28, -8], fF: [40, 0], fB: [-40, 0], pl: 88, pa: 174, aux: 3, nk: 1, glow: 0.9 },
  // KF, KU, KB: chutes aristocráticos
  smlStepKickW: { hip: [-10, -84], ln: 6, hd: -4, hF: [26, -8], hB: [-24, 16], fF: [24, -32], fB: [-28, 0] },
  smlStepKick: { hip: [14, -84], ln: -20, hd: 4, hF: [20, -14], hB: [-34, 10], fF: [94, -46], fB: [-28, 0], nk: 0.8, glow: 0.4 },
  smlKneeW: { hip: [-6, -56], ln: 24, hd: -6, hF: [28, 22], hB: [-18, 24], fF: [34, 0], fB: [-40, 0], nk: 0.5 },
  smlKnee: { hip: [12, -96], ln: -10, hd: -18, hF: [38, -28], hB: [-32, -8], fF: [36, -60], fB: [-12, -8], nk: 1, glow: 0.5 },
  smlHeelW: { hip: [-6, -84], ln: 18, hd: 4, hF: [24, -4], hB: [-22, 16], fF: [30, 0], fB: [-22, -32] },
  smlHeel: { hip: [8, -86], ln: 36, hd: 12, hF: [22, 20], hB: [-24, 24], fF: [26, 0], fB: [-98, -58], nk: 0.9, glow: 0.45 },
  // Aéreos ↓ (JLD, JHD, JKD)
  smlAirLowW: { hip: [0, -90], ln: -8, hd: 0, hF: [20, -34], hB: [-18, -10], fF: [20, -36], fB: [-12, -22], pl: 38, pa: -64, aux: 2 },
  smlAirLow: { hip: [0, -88], ln: 28, hd: 8, hF: [48, 24], hB: [-24, 10], fF: [24, -32], fB: [-14, -16], pl: 74, pa: 48, aux: 2, nk: 0.8, glow: 0.6 },
  smlAirDrop: { hip: [0, -84], ln: 46, hd: 14, hF: [48, 32], hB: [-24, -14], fF: [-24, -38], fB: [-42, -26], pl: 98, pa: 68, aux: 4, nk: 1, glow: 1 },
  smlAirStompW: { hip: [0, -92], ln: 6, hd: -4, hF: [28, -18], hB: [-22, 6], fF: [20, -52], fB: [-12, -32], nk: 0.6 },
  smlAirStomp: { hip: [0, -90], ln: -12, hd: 6, hF: [24, -12], hB: [-28, 6], fF: [58, -4], fB: [-14, -36], nk: 0.9, glow: 0.45 },
  // LC: Sinfonia da Alva (3 golpes em tríade celeste/infernal!)
  smlTriad1W: { hip: [-8, -82], ln: -10, hd: -6, hF: [12, -44], hB: [-22, 10], fF: [36, 0], fB: [-38, 0], pl: 52, pa: -110, aux: 2, nk: 0.8, glow: 0.55 },
  smlTriad1: { hip: [16, -74], ln: 22, hd: 2, hF: [56, 8], hB: [-34, 14], fF: [50, 0], fB: [-36, 0], pl: 86, pa: 14, aux: 2, nk: 1, glow: 0.8 },
  smlTriad2W: { hip: [-6, -86], ln: -14, hd: -10, hF: [8, -50], hB: [-24, -18], fF: [40, 0], fB: [-38, 0], pl: 58, pa: -126, aux: 1, nk: 1, glow: 0.75 },
  smlTriad2: { hip: [20, -70], ln: 30, hd: 4, hF: [58, 12], hB: [-38, 12], fF: [54, 0], fB: [-38, 0], pl: 98, pa: 18, aux: 1, nk: 1, glow: 0.9 },
  smlTriad3W: { hip: [-12, -92], ln: -22, hd: -18, hF: [6, -58], hB: [-28, -32], fF: [38, -2], fB: [-42, 0], pl: 90, pa: -112, aux: 4, nk: 1, glow: 1 },
  smlTriad3: { hip: [26, -58], ln: 42, hd: 10, hF: [60, 26], hB: [-36, 18], fF: [64, 0], fB: [-42, -4], pl: 120, pa: 28, aux: 4, nk: 1, glow: 1 },
}));

Object.assign(MOVES.samael, {
  LF: {
    name: 'Estocada de Alva', s: 6, a: 3, r: 13,
    anim: [[0, 'ready'], [3, 'smlStepW', 'o'], [6, { p: 'smlStep', gh: 0.65 }, 'snap'], [9, { p: 'smlStepOver', gh: 0.2 }, 'o'], [15, 'smlSnapEnd', 'sine'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 560], [8, 200], [11, 0]],
    hits: [{ f: 6, n: 3, seg: SML_REACH, pad: 22, dmg: 34, stun: 19, bstun: 11, kb: [210, 0], stop: 4, h: 'mid', fx: 'smlLightFx', sfx: 'smlLightS', spell: 1 }],
    ev: [[3, 'smlWingSwishFx'], [6, 'smlSwishFx']],
  },
  LU: {
    name: 'Lâmina de Asa', s: 6, a: 4, r: 14,
    anim: [[0, 'ready'], [3, 'smlUpCutW', 'o'], [6, { p: 'smlUpCut', gh: 0.65 }, 'snap'], [10, { p: 'smlUpTop', gh: 0.25 }, 'o'], [16, 'smlUpTop'], [24, 'ready', 'sine']],
    vel: [[0, 0], [3, 210], [7, 0]],
    hits: [{ f: 6, n: 4, seg: SML_REACH, pad: 22, dmg: 34, stun: 22, bstun: 11, kb: [60, -560], akb: [60, -640], stop: 4, h: 'high', fx: 'smlFeatherFx', sfx: 'smlWingS', spell: 1 }],
    ev: [[6, 'smlWingBeatFx']],
  },
  LD: {
    name: 'Rasteira de Luz', s: 6, a: 3, r: 13,
    anim: [[0, 'ready'], [3, 'smlLowW', 'o'], [6, { p: 'smlLow', gh: 0.6 }, 'snap'], [9, { p: 'smlLow', pl: 58, gh: 0.2 }, 'o'], [15, 'smlLowW', 'sine'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 230], [7, 0]],
    hits: [{ f: 6, n: 3, seg: SML_REACH, pad: 22, dmg: 32, stun: 18, bstun: 11, kb: [165, 0], stop: 4, h: 'low', fx: 'smlLightFx', sfx: 'smlLightS', spell: 1 }],
    ev: [[6, 'smlSweepFx']],
  },
  LB: {
    name: 'Elegância de Recuo', s: 5, a: 4, r: 15,
    anim: [[0, 'ready'], [2, 'smlRetreatCutW', 'o'], [5, { p: 'smlRetreatCut', gh: 0.65 }, 'snap'], [9, { p: 'smlRetreatCut', pl: 46 }, 'o'], [14, 'smlRetreat', 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 270], [5, 100], [6, -90], [10, -400], [15, -100], [18, 0]],
    hits: [{ f: 5, n: 4, seg: SML_REACH, pad: 22, dmg: 33, stun: 19, bstun: 12, kb: [260, 0], stop: 4, h: 'high', fx: 'smlFeatherFx', sfx: 'smlWingS', spell: 1 }],
    ev: [[5, 'smlWingSwishFx']],
  },
  HD: {
    name: 'Decreto do Solo', s: 12, a: 5, r: 20,
    desc: 'Crava a lança da Estrela da Manhã no solo abrindo uma onda rasteira de luz celestial (ou lava infernal em Lúcifer); carregado ao máximo, estilhaça a guarda e quica o rival.',
    charge: { at: 8, min: 15, max: 40, btn: IN.HEAVY },
    anim: [
      [0, 'ready'], [3, 'smlDecreePre', 'o'], [8, 'smlDecreeW', 'sine'], [10, { p: 'smlDecreeW', hip: [-14, -94] }],
      [12, { p: 'smlDecree', gh: 1 }, 'snap'], [17, { p: 'smlDecreeOver', gh: 0.35 }, 'o'], [26, 'smlSnapEnd', 'sine'], [37, 'ready', 'sine'],
    ],
    vel: [[0, 0], [8, 210], [13, 70], [16, 0]],
    hits: [{
      f: 12, n: 5, box: [10, -92, 215, 92], dmg: 68, stun: 24, bstun: 15, kb: [240, 0], kd: true, stop: 8, h: 'low', fx: 'smlLightBig', sfx: 'smlLightB', big: 1, chip: 4, spell: 2,
      ch: { dmg: 112, stun: 34, bstun: 21, g: 70, gbreak: true, kb: [160, -240], akb: [160, 1060], kd: true, gb: true, stop: 11, big: 2, chip: 8, fx: 'smlLightHuge', sfx: 'smlPillar', spell: 2 },
    }],
    ev: [[6, 'smlGatherFx'], [12, 'smlGroundFx']],
    cancel: ['S', 'X'], cw: [12, 26],
  },
  HB: {
    name: 'Atração da Estrela', s: 13, a: 5, r: 18,
    anim: [
      [0, 'ready'], [5, { p: 'smlPullW', turn: 0, gh: 0.25 }, 'o'], [9, { p: 'smlPull', turn: 0.7, gh: 0.65 }, 'i2'],
      [13, { p: 'smlPull', turn: 1, gh: 1 }, 'snap'], [18, { p: 'smlPull', turn: 1.25, gh: 0.35 }, 'o'],
      [25, { p: 'smlSnapEnd', turn: 2 }, 'sine'], [36, { p: 'ready', turn: 2 }, 'sine'],
    ],
    vel: [[0, 0], [8, 150], [14, 50], [18, 0]],
    hits: [{ f: 13, n: 5, box: [10, -195, 230, 175], dmg: 68, stun: 28, bstun: 16, kb: [0, 0], pullTo: 90, stop: 9, h: 'mid', fx: 'smlLightBig', sfx: 'smlBell', big: 1, chip: 3, spell: 2 }],
    ev: [[13, 'smlCastFx']],
  },
  KF: {
    name: 'Passo Real', s: 7, a: 5, r: 16,
    anim: [[0, 'ready'], [3, 'smlStepKickW', 'o'], [7, { p: 'smlStepKick', gh: 0.65 }, 'snap'], [12, { p: 'smlKickOver', gh: 0.2 }, 'o'], [19, 'smlKickEnd', 'sine'], [28, 'ready', 'sine']],
    vel: [[0, 0], [3, 140], [6, 560], [11, 200], [15, 0]],
    hits: [{ f: 7, n: 5, seg: SML_LEG, pad: 22, dmg: 52, stun: 23, bstun: 14, kb: [490, 0], stop: 6, h: 'mid', fx: 'smlKickFx', sfx: 'smlKickS', big: 1 }],
    ev: [[3, 'smlSwishFx'], [7, 'smlWingSwishFx']],
  },
  KU: {
    name: 'Joelhada Celeste', s: 8, a: 5, r: 21, landEnds: true, landLag: 8,
    anim: [[0, 'ready'], [4, 'smlKneeW', 'o'], [8, { p: 'smlKnee', gh: 0.75 }, 'snap'], [13, { p: 'smlApex', gh: 0.3 }, 'o'], [21, 'smlFall', 'sine'], [34, 'ready', 'sine']],
    vel: [[0, 0], [3, 250], [8, 60]],
    impulse: [[8, -760, 65]],
    hits: [{ f: 8, n: 5, seg: SML_LEG, pad: 24, dmg: 52, stun: 30, kb: [70, -1100], akb: [70, -1060], stop: 6, h: 'mid', fx: 'smlKickFx', sfx: 'smlKickS', big: 1 }],
    ev: [[8, 'smlWingBeatFx']],
    jc: true, cw: [8, 25],
  },
  KB: {
    name: 'Calcanhar da Corte', s: 8, a: 5, r: 18,
    anim: [[0, 'ready'], [4, { p: 'smlHeelW', turn: 0.5 }, 'i2'], [8, { p: 'smlHeel', turn: 1, gh: 0.75 }, 'snap'], [13, { p: 'smlHeel', turn: 1.2, gh: 0.25 }, 'o'], [20, { p: 'ready', turn: 2, gh: 0 }, 'sine'], [31, { p: 'ready', turn: 2 }, 'sine']],
    vel: [[0, 0], [3, 210], [8, 50], [11, 0]],
    hits: [{ f: 8, n: 5, seg: SML_HEEL, pad: 24, dmg: 54, stun: 24, bstun: 15, kb: [520, 0], stop: 6, h: 'high', fx: 'smlKickFx', sfx: 'smlKickS', big: 1 }],
    ev: [[8, 'smlWingSwishFx']],
  },
  // ---------- no ar ↓ ----------
  JLD: {
    name: 'Pluma Descendente', s: 5, a: 4, r: 11, air: true, landLag: 5,
    anim: [[0, 'smlFall'], [3, 'smlAirLowW', 'o'], [5, { p: 'smlAirLow', gh: 0.55 }, 'snap'], [9, { p: 'smlAirLow', pl: 62, gh: 0.2 }, 'o'], [20, 'smlFall', 'sine']],
    hits: [{ f: 5, n: 4, seg: SML_REACH, pad: 22, dmg: 33, stun: 18, kb: [150, -100], akb: [150, 320], stop: 4, h: 'high', fx: 'smlFeatherFx', sfx: 'smlWingS', spell: 1 }],
    ev: [[5, 'smlSwishFx']],
    cancel: ['JK', 'JH', 'JS', 'JKD', 'JHD', 'JSD'], cw: [5, 16],
  },
  JHD: {
    name: 'Estrela Cadente', s: 8, a: 14, r: 12, air: true, landEnds: true, landLag: 11,
    anim: [[0, 'smlFall'], [4, 'smlAirGloryW', 'o'], [8, { p: 'smlAirDrop', gh: 1 }, 'snap'], [22, { p: 'smlAirDrop', gh: 0.5 }], [34, 'smlFall', 'sine']],
    impulse: [[8, 1500, 120]],
    hits: [{ f: 8, n: 14, seg: SML_REACH, pad: 26, dmg: 64, stun: 24, bstun: 16, kb: [200, -280], akb: [140, 1080], gb: true, stop: 8, h: 'high', fx: 'smlLightBig', sfx: 'smlLightB', big: 1, spell: 2 }],
    ev: [[4, 'smlGatherFx'], [8, 'smlDiveFx']],
    onLand(M, F) { emit(M, 'mvfx', F, { name: 'smlGroundFx', o: { r: 95 }, mv: 'JHD' }); },
  },
  JKD: {
    name: 'Salto Descendente', s: 6, a: 16, r: 10, air: true, landEnds: true, landLag: 8,
    anim: [[0, 'smlFall'], [4, 'smlAirStompW', 'o'], [6, { p: 'smlAirStomp', gh: 0.75 }, 'snap'], [22, { p: 'smlAirStomp', gh: 0.35 }], [32, 'smlFall', 'sine']],
    impulse: [[6, 1140, 820]],
    hitBounce: [230, 760],
    hits: [{ f: 6, n: 16, seg: SML_SHIN, pad: 22, dmg: 45, stun: 22, bstun: 14, kb: [290, -160], akb: [260, 600], stop: 5, h: 'high', fx: 'smlKickFx', sfx: 'smlKickS' }],
    ev: [[6, 'smlWingSwishFx']],
  },
  // ---------- Combo Fluido #1 (neutro): Sinfonia da Alva (FXD.smlChoirBlade) ----------
  LC: {
    name: 'Sinfonia da Alva', s: 3, a: 23, r: 23, multi: true,
    anim: [
      [0, 'smlBack'], [1, 'smlTriad1W', 'o'], [3, { p: 'smlTriad1', gh: 0.75 }, 'snap'], [6, 'smlTriad1'],
      [8, 'smlTriad2W', 'o'], [11, { p: 'smlTriad2', gh: 0.85 }, 'snap'], [14, 'smlTriad2'],
      [17, 'smlTriad3W', 'o'], [22, { p: 'smlTriad3', gh: 1, sq: 0.88 }, 'snap'], [26, { p: 'smlGlorySink', sq: 1, gh: 0.35 }, 'o'],
      [37, 'smlSnapEnd', 'sine'], [49, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: SML_REACH, pad: 24, dmg: 26, stun: 26, bstun: 10, kb: [30, 0], stop: 4, h: 'mid', fx: 'smlLightFx', sfx: 'smlLightS', spell: 1 },
      { f: 11, n: 3, box: [0, -180, 190, 180], dmg: 28, stun: 28, bstun: 11, kb: [0, 0], stop: 5, h: 'mid', fx: 'smlFeatherFx', sfx: 'smlWingS', spell: 1 },
      { f: 22, n: 4, box: [0, -195, 210, 195], dmg: 64, stun: 36, bstun: 16, kb: [480, -220], akb: [480, -260], kd: true, stop: 10, h: 'high', fx: 'smlLightBig', sfx: 'smlLightB', big: 2, spell: 2 },
    ],
    ev: [[1, 'smlComboLC'], [3, 'smlLCBeat', { step: 1 }], [11, 'smlLCBeat', { step: 2 }], [17, 'smlGatherFx'], [22, 'smlLCBeat', { step: 3 }]],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 82, 560);
      if (!smlCanHold(F, O)) return;
      smlPin(M, F, O, f, 4, 21, 'hitMid');
      if (f >= 4 && f <= 19) chaseTo(F, O, 82, 260);
      if (f >= 20 && f <= 23) F.vx = F.face * 180;
    },
    cancel: ['X'], cw: [26, 44],
  },
});
