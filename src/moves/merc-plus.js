// Azougue, o Alquimista Líquido — golpes direcionais (LF, LU, LD, LB, HD, HB, KF, KU, KB), aéreos de ↓ (JLD, JHD, JKD)
// e o combo fluido neutro LC (Três Formas: Foice de Prata, Malho de Amálgama e Lança Helicoidal).
'use strict';

Object.assign(MRC_DEF.poses, mrcPoses({
  // LF: Estocada Fluida
  mrcLungePre: { hip: [-2, -74], ln: 6, hd: -4, hF: [18, -18], hB: [-12, 14], fF: [34, 0], fB: [-38, 0], pl: 12, pa: -14, aux: 0.2 },
  mrcLungeW: { hip: [-10, -70], ln: 4, hd: -4, hF: [-14, -26], hB: [24, 10], fF: [30, 0], fB: [-46, 0], pl: 20, pa: -24, aux: 0.2 },
  mrcLunge: { hip: [28, -62], ln: 32, hd: -16, hF: [60, -4], hB: [-38, 12], fF: [72, 0], fB: [-36, -8], pl: 50, pa: -2, aux: 0.2, glow: 0.55 },
  mrcLungeOver: { hip: [30, -60], ln: 36, hd: -18, hF: [60, 6], hB: [-42, 16], fF: [76, 0], fB: [-36, -10], pl: 56, pa: 6, aux: 0.2, glow: 0.25 },
  mrcLungeEnd: { hip: [20, -66], ln: 22, hd: -10, hF: [40, 14], hB: [-30, 12], fF: [64, 0], fB: [-36, 0], pl: 16, pa: 14, aux: 0.2 },
  // LU: Gume Ascendente
  mrcUpCutW: { hip: [-6, -54], ln: 26, hd: -6, hF: [12, 38], hB: [-28, 18], fF: [36, 0], fB: [-42, 0], pl: 22, pa: 40, aux: 0.15, sq: 0.94 },
  mrcUpCut: { hip: [10, -82], ln: 4, hd: -16, hF: [52, -26], hB: [-30, 12], fF: [42, 0], fB: [-32, -6], pl: 48, pa: -44, aux: 0.15, glow: 0.55 },
  mrcUpTop: { hip: [6, -92], ln: -14, hd: -26, hF: [28, -58], hB: [-34, 4], fF: [40, 0], fB: [-26, -16], pl: 42, pa: -80, aux: 0.15, glow: 0.3 },
  // LD: Lâmina Rasteira
  mrcLowCutW: { hip: [-8, -54], ln: 28, hd: -8, hF: [-12, 28], hB: [24, 10], fF: [36, 0], fB: [-44, 0], pl: 18, pa: 32, aux: 0.15 },
  mrcLowCut: { hip: [16, -46], ln: 42, hd: -14, hF: [48, 36], hB: [-30, 8], fF: [64, 0], fB: [-44, 0], pl: 44, pa: 16, aux: 0.15, glow: 0.5 },
  mrcLowCutOver: { hip: [18, -44], ln: 46, hd: -16, hF: [54, 30], hB: [-34, 12], fF: [68, 0], fB: [-44, 0], pl: 48, pa: 8, aux: 0.15 },
  // LB: Recuo de Espelho
  mrcBackCutW: { hip: [-8, -70], ln: 2, hd: -4, hF: [-16, -10], hB: [26, 4], fF: [34, 0], fB: [-42, 0], pl: 18, pa: -6, aux: 0.2 },
  mrcBackCut: { hip: [14, -70], ln: 18, hd: -10, hF: [58, -12], hB: [-30, 12], fF: [50, 0], fB: [-34, -4], pl: 46, pa: -8, aux: 0.2, glow: 0.55 },
  mrcBackStep: { hip: [-18, -72], ln: -10, hd: 4, hF: [30, -4], hB: [-36, -12], fF: [24, 0], fB: [-50, -8] },
  // HD: Onda de Metal Líquido (carregável — pinga Sal em chargeLv === 2 mesmo se defendido!)
  mrcWavePre: { hip: [-2, -58], ln: 24, hd: 2, hF: [18, 22], hB: [14, 24], fF: [34, 0], fB: [-40, 0], pl: 16, pa: 32, aux: 0.2, glow: 0.35 },
  mrcWaveW: { hip: [-10, -44], ln: 44, hd: 8, hF: [-16, 34], hB: [22, 22], fF: [36, 0], fB: [-48, 0], pl: 34, pa: 42, aux: 0.2, glow: 0.75, sq: 0.92 },
  mrcWave: { hip: [22, -40], ln: 48, hd: -14, hF: [58, 38], hB: [-34, 12], fF: [70, 0], fB: [-44, 0], pl: 78, pa: 14, aux: 0.2, glow: 0.95 },
  mrcWaveOver: { hip: [26, -42], ln: 52, hd: -16, hF: [60, 28], hB: [-38, 16], fF: [74, 0], fB: [-46, 0], pl: 84, pa: 4, aux: 0.2, glow: 0.5 },
  // HB: Laço de Cromo (tentáculo envolve e puxa para pullTo: 88)
  mrcLassoPre: { hip: [-4, -74], ln: 8, hd: -6, hF: [28, -8], hB: [-18, 12], fF: [34, 0], fB: [-38, 0], glow: 0.3 },
  mrcLassoW: { hip: [-14, -72], ln: -4, hd: -2, hF: [-8, -18], hB: [20, 6], fF: [32, 0], fB: [-44, 0], pl: 24, pa: -22, aux: 0.55, glow: 0.45 },
  mrcLasso: { hip: [8, -74], ln: -10, hd: -6, hF: [58, -16], hB: [-36, 6], fF: [46, 0], fB: [-40, 0], pl: 84, pa: -4, aux: 0.55, glow: 0.9 },
  mrcLassoPull: { hip: [-16, -72], ln: -20, hd: 6, hF: [14, -6], hB: [-44, -8], fF: [34, 0], fB: [-48, 0], pl: 28, pa: 14, aux: 0.5 },
  // KF, KU, KB
  mrcSideKickW: { hip: [-10, -80], ln: 14, hd: -4, hF: [24, 6], hB: [-30, 0], fF: [20, -34], fB: [-24, 0] },
  mrcSideKick: { hip: [8, -82], ln: -24, hd: 2, hF: [14, 8], hB: [-40, -6], fF: [92, -50], fB: [-30, 0], glow: 0.45 },
  mrcSideKickOver: { hip: [12, -82], ln: -28, hd: 4, hF: [10, 12], hB: [-42, -4], fF: [96, -44], fB: [-30, 0] },
  mrcSideKickEnd: { hip: [14, -80], ln: -8, hd: -6, hF: [24, 10], hB: [-34, 8], fF: [62, -16], fB: [-32, 0] },
  mrcKneeUpW: { hip: [-6, -54], ln: 26, hd: -8, hF: [30, 22], hB: [-30, 16], fF: [34, 0], fB: [-42, 0], sq: 0.93 },
  mrcKneeUp: { hip: [10, -96], ln: -4, hd: -20, hF: [40, -30], hB: [-30, -6], fF: [32, -58], fB: [-10, -4], glow: 0.55 },
  mrcKneeTop: { hip: [4, -98], ln: -16, hd: -24, hF: [24, -52], hB: [-30, -14], fF: [24, -64], fB: [-14, -24] },
  mrcBackKickW: { hip: [-6, -82], ln: 22, hd: 4, hF: [24, 10], hB: [-30, 6], fF: [30, 0], fB: [-22, -34] },
  mrcBackKick: { hip: [6, -84], ln: 38, hd: 14, hF: [22, 28], hB: [-4, 30], fF: [26, 0], fB: [-100, -64], glow: 0.5 },
  // no ar ↓ (JLD, JHD, JKD)
  mrcPinDownW: { hip: [0, -90], ln: -8, hd: -2, hF: [16, -40], hB: [-28, 0], fF: [22, -40], fB: [-12, -22], pl: 20, pa: -36, aux: 0.6 },
  mrcPinDown: { hip: [0, -88], ln: 30, hd: -12, hF: [48, 34], hB: [-30, 0], fF: [24, -36], fB: [-14, -16], pl: 52, pa: 38, aux: 0.6, glow: 0.55 },
  mrcDropMaceW: { hip: [0, -94], ln: -28, hd: 16, hF: [24, -54], hB: [-20, -42], fF: [16, -40], fB: [-16, -30], pl: 46, pa: -102, aux: 1, glow: 0.6 },
  mrcDropMace: { hip: [0, -80], ln: 64, hd: -16, hF: [52, 26], hB: [-28, 22], fF: [-46, -40], fB: [-58, -30], pl: 62, pa: 46, aux: 1, glow: 0.95 },
  mrcStompW: { hip: [0, -92], ln: 8, hd: -6, hF: [28, -24], hB: [-26, -6], fF: [20, -56], fB: [-12, -36] },
  mrcStomp: { hip: [0, -90], ln: -12, hd: 4, hF: [24, -20], hB: [-30, -6], fF: [56, -6], fB: [-14, -40], glow: 0.45 },
  // LC: Três Formas Colossais (1: Foice de Prata, 2: Malho de Amálgama, 3: Lança Helicoidal)
  mrcForm1W: { hip: [-8, -74], ln: -6, hd: -2, hF: [-16, -48], hB: [22, 10], fF: [32, 0], fB: [-42, 0], pl: 36, pa: -85, aux: 0.15, glow: 0.5 },
  mrcForm1: { hip: [16, -68], ln: 24, hd: -12, hF: [58, 8], hB: [-28, 18], fF: [52, 0], fB: [-36, -4], pl: 58, pa: 14, aux: 0.15, glow: 0.7 },
  mrcForm2W: { hip: [-4, -74], ln: -16, hd: 8, hF: [-18, -50], hB: [-4, -42], fF: [42, 0], fB: [-38, 0], pl: 48, pa: -122, aux: 1, glow: 0.75 },
  mrcForm2: { hip: [20, -62], ln: 36, hd: -12, hF: [58, 12], hB: [-32, 16], fF: [58, 0], fB: [-36, -4], pl: 62, pa: 16, aux: 1, glow: 0.9 },
  mrcForm3W: { hip: [-14, -64], ln: 10, hd: -6, hF: [-10, -8], hB: [18, -14], fF: [38, 0], fB: [-48, 0], pl: 38, pa: -4, aux: 0.6, glow: 0.8 },
  mrcForm3: { hip: [28, -58], ln: 42, hd: -18, hF: [62, -6], hB: [46, 2], fF: [74, 0], fB: [-40, -8], pl: 96, pa: -2, aux: 0.6, glow: 1 },
  mrcForm3Over: { hip: [32, -58], ln: 46, hd: -20, hF: [62, 0], hB: [42, 8], fF: [76, 0], fB: [-40, -8], pl: 102, pa: 2, aux: 0.6, glow: 0.6 },
}));

Object.assign(MOVES.merc, {
  LF: {
    name: 'Estocada Fluida', s: 6, a: 3, r: 13,
    anim: [[0, 'ready'], [1, 'mrcLungePre', 'o'], [3, 'mrcLungeW', 'o'], [6, { p: 'mrcLunge', gh: 0.65 }, 'snap'], [9, { p: 'mrcLungeOver', gh: 0.25 }, 'o'], [15, 'mrcLungeEnd', 'sine'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 600], [8, 220], [11, 0]],
    hits: [{ f: 6, n: 3, seg: MRC_BLADE, pad: 20, dmg: 34, stun: 19, bstun: 11, kb: [220, 0], stop: 4, h: 'mid', fx: 'mrcSlash', sfx: 'mrcSlash' }],
    ev: [[3, 'mrcDashFx'], [6, 'mrcSlashFx']],
  },
  LU: {
    name: 'Gume Ascendente', s: 6, a: 4, r: 14,
    anim: [[0, 'ready'], [3, 'mrcUpCutW', 'o'], [6, { p: 'mrcUpCut', gh: 0.65 }, 'snap'], [9, { p: 'mrcUpTop', gh: 0.5 }, 'o'], [15, { p: 'mrcUpTop', pl: 20, gh: 0 }, 'sine'], [24, 'ready', 'sine']],
    vel: [[0, 0], [3, 210], [7, 0]],
    hits: [{ f: 6, n: 4, seg: MRC_BLADE, pad: 22, dmg: 34, stun: 22, bstun: 11, kb: [60, -560], akb: [60, -640], stop: 4, h: 'high', fx: 'mrcSlash', sfx: 'mrcSlash' }],
    ev: [[6, 'mrcSlashFx']],
  },
  LD: {
    name: 'Lâmina Rasteira', s: 6, a: 3, r: 13,
    anim: [[0, 'ready'], [3, 'mrcLowCutW', 'o'], [6, { p: 'mrcLowCut', gh: 0.65 }, 'snap'], [9, { p: 'mrcLowCutOver', gh: 0.2 }, 'o'], [15, 'mrcLowCutW', 'sine'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 240], [7, 0]],
    hits: [{ f: 6, n: 3, seg: MRC_BLADE, pad: 22, dmg: 32, stun: 18, bstun: 11, kb: [170, 0], stop: 4, h: 'low', fx: 'mrcSlash', sfx: 'mrcSlash' }],
    ev: [[6, 'mrcSlashFx']],
  },
  LB: {
    name: 'Recuo de Espelho', s: 5, a: 4, r: 15,
    anim: [[0, 'ready'], [2, 'mrcBackCutW', 'o'], [5, { p: 'mrcBackCut', gh: 0.7 }, 'snap'], [9, { p: 'mrcBackCut', pl: 52, gh: 0.25 }, 'o'], [14, { p: 'mrcBackStep', gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 340], [5, 120], [6, -80], [9, -430], [14, -120], [17, 0]],
    hits: [{ f: 5, n: 4, seg: MRC_BLADE, pad: 20, dmg: 32, stun: 18, bstun: 12, kb: [270, 0], stop: 4, h: 'high', fx: 'mrcSlash', sfx: 'mrcSlash' }],
    ev: [[5, 'mrcSlashFx']],
  },
  HD: {
    name: 'Onda de Metal Líquido', s: 12, a: 5, r: 21,
    desc: 'Derrete o braço numa onda densa de azougue que corre rente ao chão, acertando embaixo e derrubando o rival.',
    charge: { at: 8, min: 15, max: 40, btn: IN.HEAVY },
    anim: [
      [0, 'ready'], [4, 'mrcWavePre', 'o'], [8, { p: 'mrcWaveW', gh: 0.3 }, 'sine'],
      [12, { p: 'mrcWave', gh: 1 }, 'snap'], [17, { p: 'mrcWaveOver', gh: 0.35 }, 'o'],
      [27, { p: 'mrcWavePre', gh: 0 }, 'sine'], [38, 'ready', 'sine'],
    ],
    vel: [[0, 0], [8, 120], [11, 380], [16, 0]],
    hits: [{
      f: 12, n: 5, seg: MRC_BLADE, pad: 24, dmg: 64, stun: 26, bstun: 15, kb: [240, 0], kd: true, stop: 8,
      h: 'low', fx: 'mrcHeavy', sfx: 'mrcHeavy', big: 1, chip: 3,
      ch: { dmg: 106, stun: 40, bstun: 22, kb: [200, -480], akb: [160, 980], kd: true, gb: true, g: 72, gbreak: true, stop: 11, h: 'low', big: 2, chip: 10, fx: 'mrcHeavy', sfx: 'mrcHeavy' },
    }],
    ev: [[4, 'mrcMorphFx'], [12, 'mrcWaveFx'], [12, 'mrcChargeSlamFx']],
    cancel: ['S', 'X'], cw: [12, 27],
  },
  HB: {
    name: 'Laço de Cromo', s: 14, a: 5, r: 18,
    anim: [[0, 'ready'], [4, 'mrcLassoPre', 'o'], [9, { p: 'mrcLassoW', gh: 0.25 }, 'o'], [14, { p: 'mrcLasso', gh: 0.9 }, 'snap'], [19, { p: 'mrcLassoPull', gh: 0.5 }, 'o'], [27, 'mrcReady', 'sine'], [37, 'ready', 'sine']],
    vel: [[0, 0], [8, 120], [15, 0]],
    hits: [{ f: 14, n: 5, box: [10, -195, 235, 165], dmg: 70, stun: 28, bstun: 16, kb: [0, 0], pullTo: 88, stop: 9, h: 'mid', fx: 'mrcNeedle', sfx: 'mrcWhip', big: 1, chip: 3 }],
    ev: [[14, 'mrcLassoFx']],
  },
  KF: {
    name: 'Espora Avante', s: 7, a: 6, r: 17,
    anim: [[0, 'ready'], [3, 'mrcSideKickW', 'o'], [7, { p: 'mrcSideKick', gh: 0.7 }, 'snap'], [13, { p: 'mrcSideKickOver', gh: 0.25 }, 'o'], [21, 'mrcSideKickEnd', 'sine'], [30, 'ready', 'sine']],
    vel: [[0, 0], [3, 120], [6, 610], [12, 220], [16, 0]],
    hits: [{ f: 7, n: 6, seg: MRC_LEG_HIP, pad: 22, dmg: 54, stun: 24, bstun: 14, kb: [520, 0], stop: 6, h: 'mid', fx: 'mrcSlash', sfx: 'mrcWhip', big: 1 }],
    ev: [[3, 'mrcDashFx'], [7, 'mrcKickArc']],
  },
  KU: {
    name: 'Joelho de Mercúrio', s: 8, a: 5, r: 22, landEnds: true, landLag: 8,
    anim: [[0, 'ready'], [4, 'mrcKneeUpW', 'o'], [8, { p: 'mrcKneeUp', gh: 0.7 }, 'snap'], [12, { p: 'mrcKneeTop', gh: 0.4 }, 'o'], [20, { p: 'mrcFall', gh: 0 }, 'sine'], [35, 'ready', 'sine']],
    vel: [[0, 0], [3, 260], [8, 60]],
    impulse: [[8, -760, 60]],
    hits: [{ f: 8, n: 5, seg: MRC_LEG_HIP, pad: 24, dmg: 54, stun: 30, kb: [70, -1120], akb: [70, -1060], stop: 6, h: 'mid', fx: 'mrcSlash', sfx: 'mrcWhip', big: 1 }],
    ev: [[8, 'mrcSpikeUpFx']],
    jc: true, cw: [8, 26],
  },
  KB: {
    name: 'Coice Cromado', s: 9, a: 5, r: 19,
    anim: [[0, 'ready'], [5, { p: 'mrcBackKickW', turn: 0.5 }, 'i2'], [9, { p: 'mrcBackKick', turn: 1, gh: 0.7 }, 'snap'], [14, { p: 'mrcBackKick', turn: 1.2, gh: 0.25 }, 'o'], [22, { p: 'ready', turn: 2, gh: 0 }, 'sine'], [33, { p: 'ready', turn: 2 }, 'sine']],
    vel: [[0, 0], [4, 160], [9, 40], [11, 0]],
    hits: [{ f: 9, n: 5, seg: MRC_HEEL_HIP, pad: 22, dmg: 56, stun: 24, bstun: 15, kb: [540, 0], stop: 6, h: 'high', fx: 'mrcSlash', sfx: 'mrcWhip', big: 1 }],
    ev: [[9, 'mrcKickArc']],
  },
  // ---------- no ar ↓ ----------
  JLD: {
    name: 'Agulha Oblíqua', s: 5, a: 4, r: 11, air: true, landLag: 5,
    anim: [[0, 'mrcFall'], [3, 'mrcPinDownW', 'o'], [5, { p: 'mrcPinDown', gh: 0.6 }, 'snap'], [9, { p: 'mrcPinDown', pl: 36, gh: 0.2 }, 'o'], [20, 'mrcFall', 'sine']],
    hits: [{ f: 5, n: 4, seg: MRC_BLADE, pad: 22, dmg: 34, stun: 18, kb: [150, -100], akb: [150, 320], stop: 4, h: 'high', fx: 'mrcNeedle', sfx: 'mrcSlash' }],
    ev: [[5, 'mrcSlashFx']],
    cancel: ['JK', 'JH', 'JS', 'JKD', 'JHD', 'JSD'], cw: [5, 16],
  },
  JHD: {
    name: 'Malho Cadente', s: 8, a: 14, r: 12, air: true, landEnds: true, landLag: 12,
    anim: [[0, 'mrcFall'], [5, { p: 'mrcDropMaceW', gh: 0.3 }, 'o'], [8, { p: 'mrcDropMace', gh: 1 }, 'snap'], [22, { p: 'mrcDropMace', gh: 0.45 }], [34, { p: 'mrcFall', gh: 0 }, 'sine']],
    impulse: [[8, 1520, 120]],
    hits: [{ f: 8, n: 14, box: [-54, -115, 170, 125], dmg: 62, stun: 24, bstun: 16, kb: [200, -300], akb: [120, 1100], gb: true, stop: 8, h: 'high', fx: 'mrcHeavy', sfx: 'mrcHeavy', big: 1 }],
    ev: [[5, 'mrcMorphFx'], [8, 'mrcMaceFx']],
    onLand(M, F) { emit(M, 'mvfx', F, { name: 'mrcBounceFx', o: { r: 84 }, mv: 'JHD' }); },
  },
  JKD: {
    name: 'Pisão Espelhado', s: 6, a: 16, r: 10, air: true, landEnds: true, landLag: 8,
    anim: [[0, 'mrcFall'], [4, 'mrcStompW', 'o'], [6, { p: 'mrcStomp', gh: 0.7 }, 'snap'], [22, { p: 'mrcStomp', gh: 0.4 }], [32, 'mrcFall', 'sine']],
    impulse: [[6, 1150, 850]],
    hitBounce: [240, 780],
    hits: [{ f: 6, n: 16, seg: MRC_LEG, pad: 22, dmg: 46, stun: 22, bstun: 14, kb: [300, -160], akb: [260, 600], stop: 5, h: 'high', fx: 'mrcSlash', sfx: 'mrcWhip' }],
    ev: [[6, 'mrcKickArc']],
  },
  // ---------- combo fluido neutro: Três Formas (Foice de Prata, Malho de Amálgama e Lança Helicoidal) ----------
  LC: {
    name: 'Três Formas', s: 3, a: 22, r: 24, multi: true,
    anim: [
      [0, 'mrcRevOver'], [1, { p: 'mrcForm1W', gh: 0.25 }, 'o'], [3, { p: 'mrcForm1', gh: 0.75 }, 'snap'], [6, { p: 'mrcForm1', pa: 32 }],
      [8, { p: 'mrcForm2W', gh: 0.4 }, 'o'], [11, { p: 'mrcForm2', gh: 0.85 }, 'snap'], [14, { p: 'mrcForm2', sq: 0.94 }],
      [17, { p: 'mrcForm3W', gh: 0.5 }, 'o'], [21, { p: 'mrcForm3', gh: 1 }, 'snap'], [26, { p: 'mrcForm3Over', gh: 0.4 }, 'o'],
      [36, { p: 'mrcCutEnd', gh: 0 }, 'sine'], [48, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: MRC_BLADE, pad: 24, dmg: 26, stun: 26, bstun: 9, kb: [40, 0], stop: 3, h: 'mid', fx: 'mrcSlash', sfx: 'mrcSlash' },
      { f: 11, n: 3, seg: MRC_BLADE, pad: 24, dmg: 30, stun: 26, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'mrcHeavy', sfx: 'mrcHeavy' },
      { f: 21, n: 4, box: [10, -170, 195, 175], dmg: 68, stun: 36, bstun: 16, kb: [880, -330], akb: [880, -350], wb: true, stop: 10, h: 'mid', fx: 'mrcNeedleBurst', sfx: 'mrcWhip', big: 2 },
    ],
    ev: [[1, 'mrcLCFx'], [3, 'mrcSlashFx'], [11, 'mrcMaceFx'], [21, 'mrcThreeFormsFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 78, 560);
      if (!mrcCanHold(F, O)) return;
      mrcPin(M, F, O, f, 4, 20, 'hitMid');
      if (f >= 4 && f <= 18) chaseTo(F, O, 72, 260);
      if (f >= 19 && f <= 22) F.vx = F.face * 240;
    },
    cancel: ['X'], cw: [25, 44],
  },
});
