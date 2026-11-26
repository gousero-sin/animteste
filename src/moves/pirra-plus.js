// Pirra, a Ferreira da Têmpera — golpes por direção, Malho no Chão (HD carregável), Giro de Tenaz (HB), aéreos ↓ e LC (Três Marteladas).
'use strict';

Object.assign(PIR_DEF.poses, pirPoses({
  // LF: estocada curta avançando com preparação e passagem
  pirStepPokeW: { hip: [-10, -72], ln: 8, hd: -6, hF: [0, 10], hB: [-24, 20], fF: [30, 0], fB: [-44, 0], sa: -6, sg: 44, sb: 14, sbw: 1 },
  pirStepPoke: { hip: [22, -65], ln: 30, hd: -12, hF: [58, 2], hB: [22, 14], fF: [64, 0], fB: [-38, -6], sa: -2, sg: 30, sb: 10, sbw: 1, glow: 0.5 },
  pirStepPokeOver: { hip: [26, -63], ln: 34, hd: -10, hF: [60, 6], hB: [24, 18], fF: [66, 0], fB: [-40, -4], sa: 4, sg: 30, sb: 10, sbw: 1, glow: 0.25 },
  // LU: corte de baixo para cima à frente do peito
  pirCutUpW: { hip: [-6, -58], ln: 24, hd: -6, hF: [18, 32], hB: [-2, 36], fF: [36, 0], fB: [-42, 0], sa: 32, sg: 42, sb: 14, sbw: 1 },
  pirCutUp: { hip: [12, -82], ln: 2, hd: -16, hF: [52, -22], hB: [18, -4], fF: [46, 0], fB: [-32, -4], sa: -38, sg: 34, sb: 10, sbw: 1, glow: 0.5 },
  pirCutTop: { hip: [6, -90], ln: -12, hd: -22, hF: [32, -50], hB: [4, -28], fF: [40, 0], fB: [-28, -10], sa: -78, sg: 36, sb: 12, sbw: 1, glow: 0.25 },
  // LD: varrida baixa levantando cinza e fagulha
  pirScrapeW: { hip: [-8, -56], ln: 26, hd: -6, hF: [12, 26], hB: [-12, 30], fF: [34, 0], fB: [-44, 0], sa: 24, sg: 44, sb: 14, sbw: 1 },
  pirScrape: { hip: [18, -46], ln: 42, hd: -12, hF: [52, 26], hB: [20, 32], fF: [64, 0], fB: [-42, 0], sa: 16, sg: 32, sb: 10, sbw: 1, glow: 0.45 },
  pirScrapeOver: { hip: [20, -48], ln: 44, hd: -8, hF: [54, 30], hB: [22, 34], fF: [64, 0], fB: [-42, 0], sa: 24, sg: 34, sb: 10, sbw: 1, glow: 0.2 },
  // LB: golpeia à frente e recua firmando a tenaz
  pirBackCutW: { hip: [-8, -74], ln: 4, hd: -4, hF: [8, 0], hB: [-18, 14], fF: [34, 0], fB: [-42, 0], sa: -26, sg: 42, sb: 14, sbw: 1 },
  pirBackCut: { hip: [14, -71], ln: 20, hd: -8, hF: [56, -6], hB: [20, 8], fF: [50, 0], fB: [-34, -2], sa: -6, sg: 32, sb: 10, sbw: 1, glow: 0.45 },
  pirRetreat: { hip: [-18, -74], ln: -6, hd: 2, hF: [28, 6], hB: [4, 18], fF: [24, 0], fB: [-48, -6], sa: -24, sg: 40, sb: 12, sbw: 1 },
  // HD: Malho no Chão (carregável!)
  pirGroundMalletPre: { hip: [-6, -74], ln: 4, hd: -4, hF: [24, -22], hB: [2, -8], fF: [34, 0], fB: [-38, 0], sa: -68, sg: 40, sb: 12, sbw: 1, glow: 0.3 },
  pirGroundMalletW: { hip: [-12, -80], ln: -16, hd: -12, hF: [8, -54], hB: [-12, -38], fF: [32, -2], fB: [-44, 0], sa: -126, sg: 38, sb: 12, sbw: 1, glow: 0.6 },
  pirGroundMallet: { hip: [18, -44], ln: 50, hd: 10, hF: [50, 38], hB: [24, 40], fF: [60, 0], fB: [-44, 0], sa: 36, sg: 30, sb: 9, sbw: 1, glow: 0.95 },
  pirGroundMalletOver: { hip: [20, -40], ln: 54, hd: 14, hF: [52, 42], hB: [26, 42], fF: [62, 0], fB: [-46, 0], sa: 42, sg: 30, sb: 9, sbw: 1, glow: 0.45 },
  // HB: Giro de Tenaz (pinça com aux: 1 e gira trazendo para 90)
  pirTongsSpinW: { hip: [-8, -74], ln: 8, hd: -4, hF: [24, -6], hB: [0, 10], fF: [34, 0], fB: [-42, 0], sa: -16, sg: 40, sb: 12, sbw: 1, aux: 1, glow: 0.45 },
  pirTongsSpin: { hip: [8, -72], ln: -14, hd: -4, hF: [-44, -8], hB: [-20, 6], fF: [40, 0], fB: [-42, 0], sa: 176, sg: 30, sb: 10, sbw: 1, aux: 1, glow: 0.85 },
  // KF, KU, KB (chutes de bota ferrada)
  pirMarchKickW: { hip: [-10, -80], ln: 8, hd: -4, hF: [24, 12], hB: [-18, 22], fF: [22, -30], fB: [-28, 0], sa: -34, sg: 46, sb: -1, sbw: 0 },
  pirMarchKick: { hip: [12, -80], ln: -20, hd: 4, hF: [16, 14], hB: [-30, 12], fF: [90, -44], fB: [-28, 0], sa: -48, sg: 48, sb: -1, sbw: 0 },
  pirKneeUpW: { hip: [-6, -54], ln: 26, hd: -6, hF: [28, 24], hB: [4, 30], fF: [34, 0], fB: [-42, 0], sa: 16, sg: 44, sb: 14, sbw: 1 },
  pirKneeUp: { hip: [12, -94], ln: -8, hd: -18, hF: [36, -26], hB: [10, -10], fF: [36, -58], fB: [-12, -6], sa: -56, sg: 38, sb: 12, sbw: 1 },
  pirBackHeelW: { hip: [-6, -82], ln: 20, hd: 4, hF: [24, 12], hB: [-20, 18], fF: [30, 0], fB: [-20, -30], sa: -24, sg: 46, sb: -1, sbw: 0 },
  pirBackHeel: { hip: [8, -84], ln: 38, hd: 12, hF: [22, 26], hB: [-4, 28], fF: [26, 0], fB: [-98, -56], sa: 18, sg: 46, sb: -1, sbw: 0 },
  // Aéreos ↓
  pirAirDownW: { hip: [0, -90], ln: -8, hd: 0, hF: [20, -36], hB: [-14, -14], fF: [22, -38], fB: [-12, -22], sa: -72, sg: 40, sb: 12, sbw: 1 },
  pirAirDown: { hip: [0, -88], ln: 30, hd: 8, hF: [48, 28], hB: [18, 30], fF: [24, -34], fB: [-14, -16], sa: 46, sg: 34, sb: 10, sbw: 1, glow: 0.5 },
  pirAirAnvil: { hip: [0, -82], ln: 48, hd: 16, hF: [46, 36], hB: [20, 38], fF: [-28, -38], fB: [-44, -28], sa: 76, sg: 30, sb: 10, sbw: 1, glow: 0.95 },
  pirAirStompW: { hip: [0, -92], ln: 6, hd: -4, hF: [26, -16], hB: [-18, 4], fF: [20, -54], fB: [-12, -34], sa: -36, sg: 44, sb: -1, sbw: 0 },
  pirAirStomp: { hip: [0, -90], ln: -12, hd: 6, hF: [22, -10], hB: [-24, 8], fF: [58, -4], fB: [-14, -38], sa: -48, sg: 46, sb: -1, sbw: 0 },
  // LC — Três Marteladas: 3 ângulos distintos (diagonal frente, diagonal reversa, cravada vertical)
  pirBeat1W: { hip: [-8, -78], ln: -10, hd: -8, hF: [12, -46], hB: [-8, -30], fF: [36, 0], fB: [-40, 0], sa: -102, sg: 38, sb: 12, sbw: 1, nk: 1, glow: 0.45 },
  pirBeat1: { hip: [16, -66], ln: 26, hd: 4, hF: [54, 14], hB: [42, 12], fF: [52, 0], fB: [-36, 0], sa: 18, sg: 34, sb: 10, sbw: 1, nk: 1, glow: 0.75 },
  pirBeat2W: { hip: [-6, -82], ln: -16, hd: -12, hF: [6, -54], hB: [-14, -42], fF: [40, 0], fB: [-40, 0], sa: -118, sg: 38, sb: 12, sbw: 1, nk: 1, glow: 0.65 },
  pirBeat2: { hip: [20, -62], ln: 34, hd: 6, hF: [56, 20], hB: [46, 18], fF: [56, 0], fB: [-38, 0], sa: 24, sg: 32, sb: 10, sbw: 1, nk: 1, glow: 0.9 },
  pirBeat3W: { hip: [-12, -88], ln: -24, hd: -18, hF: [0, -60], hB: [-18, -48], fF: [38, -2], fB: [-44, 0], sa: -138, sg: 36, sb: 12, sbw: 1, nk: 1, glow: 1 },
  pirBeat3: { hip: [26, -50], ln: 48, hd: 12, hF: [58, 34], hB: [48, 30], fF: [66, 0], fB: [-42, -4], sa: 38, sg: 28, sb: 8, sbw: 1, nk: 1, glow: 1 },
  pirBeat3Over: { hip: [28, -46], ln: 52, hd: 16, hF: [58, 38], hB: [44, 34], fF: [66, 0], fB: [-44, -2], sa: 44, sg: 30, sb: 8, sbw: 1, nk: 1, glow: 0.5 },
}));

Object.assign(MOVES.pirra, {
  LF: {
    name: 'Passo da Forja', s: 6, a: 3, r: 13,
    anim: [[0, 'ready'], [3, 'pirStepPokeW', 'o'], [6, { p: 'pirStepPoke', gh: 0.65 }, 'snap'], [9, { p: 'pirStepPokeOver', gh: 0.2 }, 'o'], [15, 'pirTapEnd', 'sine'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 560], [8, 200], [11, 0]],
    hits: [{ f: 6, n: 3, seg: PIR_THRUST, pad: 19, dmg: 35, stun: 19, bstun: 11, kb: [210, 0], stop: 4, h: 'mid', fx: 'pirClang', sfx: 'pirClang', pirBlade: true }],
    ev: [[3, 'pirStepDust'], [6, 'pirThrustFx']],
  },
  LU: {
    name: 'Fio Ascendente', s: 6, a: 4, r: 14,
    anim: [[0, 'ready'], [3, 'pirCutUpW', 'o'], [6, { p: 'pirCutUp', gh: 0.65 }, 'snap'], [10, { p: 'pirCutTop', gh: 0.25 }, 'o'], [16, 'pirCutTop'], [24, 'ready', 'sine']],
    vel: [[0, 0], [3, 210], [7, 0]],
    hits: [{ f: 6, n: 4, seg: PIR_THRUST, pad: 21, dmg: 34, stun: 22, bstun: 11, kb: [60, -560], akb: [60, -640], stop: 4, h: 'high', fx: 'pirClang', sfx: 'pirClang', pirBlade: true }],
    ev: [[6, 'pirUpperFx']],
  },
  LD: {
    name: 'Raspa-Cinza', s: 6, a: 3, r: 13,
    anim: [[0, 'ready'], [3, 'pirScrapeW', 'o'], [6, { p: 'pirScrape', gh: 0.6 }, 'snap'], [9, { p: 'pirScrapeOver', gh: 0.2 }, 'o'], [15, 'pirScrapeW', 'sine'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 230], [7, 0]],
    hits: [{ f: 6, n: 3, seg: PIR_THRUST, pad: 21, dmg: 33, stun: 18, bstun: 11, kb: [165, 0], stop: 4, h: 'low', fx: 'pirClang', sfx: 'pirClang', pirBlade: true }],
    ev: [[6, 'pirSweepFx']],
  },
  LB: {
    name: 'Recuo de Tenaz', s: 5, a: 4, r: 15,
    anim: [[0, 'ready'], [2, 'pirBackCutW', 'o'], [5, { p: 'pirBackCut', gh: 0.65 }, 'snap'], [9, { p: 'pirBackCut', hF: [48, -2] }, 'o'], [14, 'pirRetreat', 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 280], [5, 100], [6, -80], [10, -400], [15, -100], [18, 0]],
    hits: [{ f: 5, n: 4, seg: PIR_THRUST, pad: 20, dmg: 33, stun: 19, bstun: 12, kb: [260, 0], stop: 4, h: 'high', fx: 'pirClang', sfx: 'pirClang', pirBlade: true }],
    ev: [[5, 'pirSwingFx']],
  },
  HD: {
    name: 'Malho no Chão', s: 12, a: 5, r: 20,
    desc: 'Desce o lingote pesado contra o chão abrindo veios incandescentes que varrem os pés; carregado até o fim, esmaga a guarda e quica o alvo no solo.',
    charge: { at: 8, min: 15, max: 40, btn: IN.HEAVY },
    anim: [
      [0, 'ready'], [3, 'pirGroundMalletPre', 'o'], [8, 'pirGroundMalletW', 'sine'], [10, { p: 'pirGroundMalletW', hip: [-14, -82] }],
      [12, { p: 'pirGroundMallet', gh: 1 }, 'snap'], [17, { p: 'pirGroundMalletOver', gh: 0.35 }, 'o'], [26, 'pirSlamEnd', 'sine'], [37, 'ready', 'sine'],
    ],
    vel: [[0, 0], [8, 220], [13, 80], [16, 0]],
    hits: [{
      f: 12, n: 5, box: [10, -90, 210, 90], dmg: 68, stun: 24, bstun: 15, kb: [240, 0], kd: true, stop: 8, h: 'low', fx: 'pirHeavy', sfx: 'pirHeavy', big: 1, chip: 4, pirBlade: true,
      ch: { dmg: 114, stun: 34, bstun: 21, g: 72, gbreak: true, kb: [160, -240], akb: [160, 1080], kd: true, gb: true, stop: 11, big: 2, chip: 8, fx: 'pirColossusHit', sfx: 'pirColossusHit', pirBlade: true },
    }],
    ev: [[6, 'pirGlintFx'], [12, 'pirMagmaFloorFx']],
    cancel: ['S', 'X'], cw: [12, 26],
  },
  HB: {
    name: 'Giro de Tenaz', s: 14, a: 5, r: 18,
    anim: [
      [0, 'ready'], [5, { p: 'pirTongsSpinW', turn: 0, gh: 0.25 }, 'o'], [10, { p: 'pirTongsSpin', turn: 0.7, gh: 0.65 }, 'i2'],
      [14, { p: 'pirTongsSpin', turn: 1, gh: 1 }, 'snap'], [19, { p: 'pirTongsSpin', turn: 1.25, gh: 0.35 }, 'o'],
      [26, { p: 'pirTapEnd', turn: 2 }, 'sine'], [37, { p: 'ready', turn: 2 }, 'sine'],
    ],
    vel: [[0, 0], [8, 160], [15, 60], [19, 0]],
    hits: [{ f: 14, n: 5, box: [10, -195, 230, 175], dmg: 70, stun: 28, bstun: 16, kb: [0, 0], pullTo: 90, stop: 9, h: 'mid', fx: 'pirHeavy', sfx: 'pirClang', big: 1, chip: 3, pirBlade: true }],
    ev: [[14, 'pirTongsGrabFx']],
  },
  KF: {
    name: 'Pisada de Carvão', s: 7, a: 5, r: 16,
    anim: [[0, 'ready'], [3, 'pirMarchKickW', 'o'], [7, { p: 'pirMarchKick', gh: 0.65 }, 'snap'], [12, { p: 'pirBootOver', gh: 0.2 }, 'o'], [19, 'pirBootEnd', 'sine'], [28, 'ready', 'sine']],
    vel: [[0, 0], [3, 140], [6, 560], [11, 200], [15, 0]],
    hits: [{ f: 7, n: 5, seg: PIR_BOOT, pad: 22, dmg: 54, stun: 23, bstun: 14, kb: [490, 0], stop: 6, h: 'mid', fx: 'pirBoot', sfx: 'pirBoot', big: 1, pirBlade: false }],
    ev: [[3, 'pirStepDust'], [7, 'pirBootFx']],
  },
  KU: {
    name: 'Joelhada da Fornalha', s: 8, a: 5, r: 21, landEnds: true, landLag: 8,
    anim: [[0, 'ready'], [4, 'pirKneeUpW', 'o'], [8, { p: 'pirKneeUp', gh: 0.75 }, 'snap'], [13, { p: 'pirApex', gh: 0.3 }, 'o'], [21, 'pirFall', 'sine'], [34, 'ready', 'sine']],
    vel: [[0, 0], [3, 250], [8, 60]],
    impulse: [[8, -760, 65]],
    hits: [{ f: 8, n: 5, seg: PIR_BOOT, pad: 24, dmg: 54, stun: 30, kb: [70, -1100], akb: [70, -1060], stop: 6, h: 'mid', fx: 'pirBoot', sfx: 'pirBoot', big: 1, pirBlade: false }],
    ev: [[8, 'pirUpperFx']],
    jc: true, cw: [8, 25],
  },
  KB: {
    name: 'Coice de Ferradura', s: 8, a: 5, r: 18,
    anim: [[0, 'ready'], [4, { p: 'pirBackHeelW', turn: 0.5 }, 'i2'], [8, { p: 'pirBackHeel', turn: 1, gh: 0.75 }, 'snap'], [13, { p: 'pirBackHeel', turn: 1.2, gh: 0.25 }, 'o'], [20, { p: 'ready', turn: 2, gh: 0 }, 'sine'], [31, { p: 'ready', turn: 2 }, 'sine']],
    vel: [[0, 0], [3, 210], [8, 50], [11, 0]],
    hits: [{ f: 8, n: 5, seg: PIR_BACK_BOOT, pad: 24, dmg: 56, stun: 24, bstun: 15, kb: [520, 0], stop: 6, h: 'high', fx: 'pirBoot', sfx: 'pirBoot', big: 1, pirBlade: false }],
    ev: [[8, 'pirBootFx']],
  },
  // ---------- no ar ↓ ----------
  JLD: {
    name: 'Toque de Tenaz Baixo', s: 5, a: 4, r: 11, air: true, landLag: 5,
    anim: [[0, 'pirFall'], [3, 'pirAirDownW', 'o'], [5, { p: 'pirAirDown', gh: 0.55 }, 'snap'], [9, { p: 'pirAirDown', sa: 54, gh: 0.2 }, 'o'], [20, 'pirFall', 'sine']],
    hits: [{ f: 5, n: 4, seg: PIR_BLADE, pad: 20, dmg: 34, stun: 18, kb: [150, -100], akb: [150, 320], stop: 4, h: 'high', fx: 'pirClang', sfx: 'pirClang', pirBlade: true }],
    ev: [[5, 'pirSwingFx']],
    cancel: ['JK', 'JH', 'JS', 'JKD', 'JHD', 'JSD'], cw: [5, 16],
  },
  JHD: {
    name: 'Queda de Ferro Bruto', s: 8, a: 14, r: 12, air: true, landEnds: true, landLag: 11,
    anim: [[0, 'pirFall'], [4, 'pirAirSlamW', 'o'], [8, { p: 'pirAirAnvil', gh: 1 }, 'snap'], [22, { p: 'pirAirAnvil', gh: 0.5 }], [34, 'pirFall', 'sine']],
    impulse: [[8, 1520, 120]],
    hits: [{ f: 8, n: 14, seg: PIR_THRUST, pad: 26, dmg: 64, stun: 24, bstun: 16, kb: [200, -280], akb: [140, 1080], gb: true, stop: 8, h: 'high', fx: 'pirHeavy', sfx: 'pirHeavy', big: 1, pirBlade: true }],
    ev: [[4, 'pirGlintFx'], [8, 'pirPlungeFx']],
    onLand(M, F) { emit(M, 'mvfx', F, { name: 'pirMagmaFloorFx', o: { r: 95 }, mv: 'JHD' }); },
  },
  JKD: {
    name: 'Pisão de Fornalha', s: 6, a: 16, r: 10, air: true, landEnds: true, landLag: 8,
    anim: [[0, 'pirFall'], [4, 'pirAirStompW', 'o'], [6, { p: 'pirAirStomp', gh: 0.75 }, 'snap'], [22, { p: 'pirAirStomp', gh: 0.35 }], [32, 'pirFall', 'sine']],
    impulse: [[6, 1140, 840]],
    hitBounce: [230, 760],
    hits: [{ f: 6, n: 16, seg: PIR_LOW_BOOT, pad: 22, dmg: 46, stun: 22, bstun: 14, kb: [290, -160], akb: [260, 600], stop: 5, h: 'high', fx: 'pirBoot', sfx: 'pirBoot', pirBlade: false }],
    ev: [[6, 'pirBootFx']],
  },
  // ---------- combo fluido neutro: Três Marteladas (FXD.pirMasterAnvil) ----------
  LC: {
    name: 'Três Marteladas', s: 3, a: 23, r: 23, multi: true,
    anim: [
      [0, 'pirBack'], [1, 'pirBeat1W', 'o'], [3, { p: 'pirBeat1', gh: 0.75 }, 'snap'], [6, 'pirBeat1'],
      [8, 'pirBeat2W', 'o'], [11, { p: 'pirBeat2', gh: 0.85 }, 'snap'], [14, 'pirBeat2'],
      [17, 'pirBeat3W', 'o'], [22, { p: 'pirBeat3', gh: 1, sq: 0.88 }, 'snap'], [26, { p: 'pirBeat3Over', sq: 1, gh: 0.35 }, 'o'],
      [37, 'pirSlamEnd', 'sine'], [49, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: PIR_THRUST, pad: 24, dmg: 28, stun: 26, bstun: 10, kb: [30, 0], stop: 4, h: 'mid', fx: 'pirClang', sfx: 'pirClang', pirBlade: true },
      { f: 11, n: 3, box: [0, -180, 185, 180], dmg: 30, stun: 28, bstun: 11, kb: [0, 0], stop: 5, h: 'mid', fx: 'pirClang', sfx: 'pirClang', pirBlade: true },
      { f: 22, n: 4, box: [0, -195, 205, 195], dmg: 64, stun: 36, bstun: 16, kb: [480, -220], akb: [480, -260], kd: true, stop: 10, h: 'high', fx: 'pirHeavy', sfx: 'pirHeavy', big: 2, pirBlade: true },
    ],
    ev: [[1, 'pirComboLC'], [3, 'pirLCBeat', { step: 1 }], [11, 'pirLCBeat', { step: 2 }], [17, 'pirGlintFx'], [22, 'pirLCBeat', { step: 3 }]],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 82, 560);
      if (!pirCanHold(F, O)) return;
      pirPin(M, F, O, f, 4, 21, 'hitMid');
      if (f >= 4 && f <= 19) chaseTo(F, O, 82, 260);
      if (f >= 20 && f <= 23) F.vx = F.face * 180;
    },
    cancel: ['X'], cw: [26, 44],
  },
});
