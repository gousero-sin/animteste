// Golpes direcionais, Roda Catarina carregável (↓ pesado), Laço de Estopim (← pesado), aéreos ↓ e o combo fluido neutro
// LC (Bateria de Três Tiros — cavalete Tezutsu de 3 tubos!) de Hanabi, a Artífice da Pólvora.
'use strict';

Object.assign(PAV_DEF.poses, pavPoses({
  // LF: Passo de Estopim
  pavLfPre: { hip: [-4, -72], ln: 10, hd: -4, hF: [16, 8], hB: [-12, 18], fF: [34, 0], fB: [-40, 0], sa: -8, sg: 40, sb: 14 },
  pavLfW: { hip: [-10, -68], ln: 4, hd: -2, hF: [6, 6], hB: [-18, 16], fF: [30, 0], fB: [-46, 0], sa: -4, sg: 44, sb: 14 },
  pavLf: { hip: [28, -62], ln: 30, hd: -16, hF: [56, 0], hB: [20, 10], fF: [70, 0], fB: [-36, -8], sa: -2, sg: 28, sb: 8, aux: 0.9 },
  pavLfOver: { hip: [18, -66], ln: 16, hd: -6, hF: [42, -12], hB: [12, 0], fF: [62, 0], fB: [-38, 0], sa: -18, sg: 32, sb: 10, aux: 0.5 },
  // LU: Boca para o Céu
  pavLuW: { hip: [-6, -54], ln: 28, hd: -4, hF: [18, 30], hB: [-16, 22], fF: [36, 0], fB: [-42, 0], sa: 28, sg: 40 },
  pavLu: { hip: [12, -84], ln: 2, hd: -18, hF: [48, -22], hB: [-24, 12], fF: [44, 0], fB: [-32, -6], sa: -32, sg: 28, aux: 0.9 },
  pavLuTop: { hip: [4, -92], ln: -14, hd: -26, hF: [28, -52], hB: [-28, 4], fF: [40, 0], fB: [-26, -12], sa: -72, sg: 30, aux: 0.6 },
  // LD: Brasa Rasteira
  pavLdW: { hip: [-8, -54], ln: 30, hd: -4, hF: [10, 26], hB: [-16, 20], fF: [34, 0], fB: [-44, 0], sa: 24, sg: 40 },
  pavLd: { hip: [16, -44], ln: 44, hd: -14, hF: [48, 30], hB: [-26, 10], fF: [64, 0], fB: [-44, 0], sa: 16, sg: 28, aux: 0.85 },
  pavLdOver: { hip: [10, -48], ln: 34, hd: -8, hF: [38, 26], hB: [-20, 14], fF: [56, 0], fB: [-42, 0], sa: 10, sg: 32, aux: 0.4 },
  // LB: Recuo de Culatra
  pavLbW: { hip: [-8, -68], ln: 4, hd: -4, hF: [8, 4], hB: [-16, 14], fF: [34, 0], fB: [-42, 0], sa: -8, sg: 42 },
  pavLb: { hip: [14, -70], ln: 18, hd: -10, hF: [54, -8], hB: [-24, 12], fF: [50, 0], fB: [-34, -4], sa: -4, sg: 28, aux: 0.9 },
  pavLbBack: { hip: [-20, -72], ln: -12, hd: 6, hF: [26, -6], hB: [-34, -8], fF: [24, 0], fB: [-52, -8], sa: -26, sg: 36, aux: 0.6 },
  // HD: Roda Catarina carregável (giro baixo do morteiro soltando roda catarina de bambu e faíscas!)
  pavHdPre: { hip: [-6, -54], ln: 26, hd: -2, hF: [24, 26], hB: [-10, 24], fF: [36, 0], fB: [-40, 0], sa: 28, sg: 38, glow: 0.3 },
  pavHdW: { hip: [-12, -46], ln: 38, hd: -6, hF: [18, 32], hB: [-16, 28], fF: [34, 0], fB: [-48, 0], sa: 38, sg: 42, glow: 0.75, aux: 0.6 },
  pavHd: { hip: [18, -42], ln: 46, hd: -14, hF: [52, 28], hB: [-28, 12], fF: [64, 0], fB: [-42, 0], sa: 12, sg: 24, glow: 1, aux: 1 },
  pavHdOver: { hip: [8, -48], ln: 32, hd: -6, hF: [36, 24], hB: [-20, 18], fF: [50, 0], fB: [-40, 0], sa: 4, sg: 30, glow: 0.4, aux: 0.5 },
  // HB: Laço de Estopim
  pavHbW: { hip: [-14, -74], ln: -12, hd: 6, hF: [14, 8], hB: [-30, -8], fF: [32, 0], fB: [-46, 0], sa: 144, sg: 34, aux: 0.6 },
  pavHb: { hip: [20, -68], ln: 26, hd: -10, hF: [58, -8], hB: [-28, 14], fF: [56, 0], fB: [-38, 0], sa: 158, sg: 34, glow: 0.8, aux: 1 },
  pavHbPull: { hip: [-18, -70], ln: -22, hd: 10, hF: [-22, -8], hB: [-36, 10], fF: [46, 0], fB: [-48, 0], sa: 146, sg: 34, aux: 0.8 },
  // KF, KU, KB
  pavKfW: { hip: [-10, -78], ln: 16, hd: -4, hF: [24, 8], hB: [-26, 4], fF: [22, -32], fB: [-26, 0], sa: 150, sg: 34, aux: 0.4 },
  pavKf: { hip: [16, -82], ln: -28, hd: 4, hF: [14, 10], hB: [-38, -4], fF: [96, -60], fB: [-28, 0], sa: 162, sg: 34, aux: 1 },
  pavKuW: { hip: [-4, -52], ln: 28, hd: -6, hF: [28, 22], hB: [-24, 18], fF: [34, 0], fB: [-42, 0], sa: -20, sg: 36, aux: 0.3 },
  pavKu: { hip: [12, -96], ln: -8, hd: -22, hF: [40, -32], hB: [-28, -6], fF: [42, -60], fB: [-10, -4], sa: -48, sg: 30, aux: 1 },
  pavKuTop: { hip: [4, -98], ln: -16, hd: -26, hF: [24, -50], hB: [-28, -14], fF: [28, -64], fB: [-14, -24], sa: -68, sg: 32, aux: 0.6 },
  pavKbW: { hip: [-8, -82], ln: 18, hd: 4, hF: [22, 10], hB: [-26, 6], fF: [28, 0], fB: [-24, -28], sa: 148, sg: 34, aux: 0.3 },
  pavKb: { hip: [-12, -82], ln: 38, hd: 14, hF: [20, 28], hB: [-6, 30], fF: [22, 0], fB: [-96, -66], sa: 158, sg: 34, aux: 1 },
  // Aéreos ↓
  pavJld: { hip: [0, -88], ln: 30, hd: -12, hF: [46, 28], hB: [-28, 4], fF: [24, -36], fB: [-14, -16], sa: 34, sg: 28, aux: 0.8 },
  pavJhdW: { hip: [0, -94], ln: -26, hd: 14, hF: [24, -50], hB: [4, -46], fF: [18, -40], fB: [-16, -28], sa: -102, sg: 36, sb: 12, glow: 0.5 },
  pavJhd: { hip: [0, -82], ln: 66, hd: -18, hF: [46, 26], hB: [22, 22], fF: [-46, -40], fB: [-60, -30], sa: 78, sg: 26, sb: 8, glow: 1, aux: 1 },
  pavJkd: { hip: [0, -90], ln: -12, hd: 4, hF: [24, -18], hB: [-28, -6], fF: [58, -4], fB: [-14, -40], sa: 158, sg: 34, aux: 0.8 },
  // LC: Bateria de Três Tiros (planta o cavalete Tezutsu e aciona os 3 tubos em sequência!)
  pavLcPlant: { hip: [10, -56], ln: 34, hd: 4, hF: [46, 28], hB: [26, 32], fF: [48, 0], fB: [-40, 0], sa: 18, sg: 32, sb: 10, glow: 0.6 },
  pavLc1: { hip: [16, -70], ln: 20, hd: -10, hF: [52, 4], hB: [18, 12], fF: [50, 0], fB: [-36, -4], sa: 0, sg: 30, sb: 10, glow: 0.7, aux: 0.8 },
  pavLc2: { hip: [14, -74], ln: 10, hd: -14, hF: [50, -18], hB: [20, -6], fF: [54, 0], fB: [-36, -4], sa: -18, sg: 28, sb: 8, glow: 0.9, aux: 0.9 },
  pavLc3W: { hip: [-14, -62], ln: -12, hd: -6, hF: [20, -6], hB: [0, 8], fF: [42, 0], fB: [-46, 0], sa: -14, sg: 38, sb: 14, glow: 0.8 },
  pavLc3: { hip: [28, -60], ln: 30, hd: -16, hF: [58, -10], hB: [24, 2], fF: [68, 0], fB: [-40, -8], sa: -10, sg: 24, sb: 8, glow: 1, aux: 1 },
}));

Object.assign(MOVES.pavio, {
  LF: {
    name: 'Passo de Estopim', s: 6, a: 3, r: 13,
    anim: [[0, 'ready'], [2, 'pavLfPre', 'o'], [4, 'pavLfW', 'o'], [6, { p: 'pavLf', gh: 0.65 }, 'snap'], [9, { p: 'pavLfOver', gh: 0.2 }, 'o'], [15, 'pavJabEnd', 'sine'], [22, 'ready', 'sine']],
    vel: [[0, 0], [2, 580], [7, 220], [10, 0]],
    hits: [{ f: 6, n: 3, seg: PAV_TUBE, pad: 19, dmg: 34, stun: 19, bstun: 11, kb: [220, 0], stop: 4, h: 'mid', fx: 'pavPop', sfx: 'pavStrike' }],
    ev: [[3, 'pavRunSparks'], [6, 'pavSwingFx']],
  },
  LU: {
    name: 'Boca para o Céu', s: 6, a: 4, r: 14,
    anim: [[0, 'ready'], [3, 'pavLuW', 'o'], [6, { p: 'pavLu', gh: 0.65 }, 'snap'], [10, 'pavLuTop', 'o'], [16, 'pavLuTop'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 240], [7, 0]],
    hits: [{ f: 6, n: 4, seg: PAV_TUBE, pad: 21, dmg: 34, stun: 22, bstun: 11, kb: [55, -560], akb: [55, -640], stop: 4, h: 'high', fx: 'pavPop', sfx: 'pavStrike' }],
    ev: [[6, 'pavSwingFx']],
  },
  LD: {
    name: 'Brasa Rasteira', s: 6, a: 3, r: 13,
    anim: [[0, 'ready'], [3, 'pavLdW', 'o'], [6, { p: 'pavLd', gh: 0.65 }, 'snap'], [9, { p: 'pavLdOver', gh: 0.2 }, 'o'], [15, 'pavLdW', 'sine'], [22, 'ready', 'sine']],
    vel: [[0, 0], [2, 250], [7, 0]],
    hits: [{ f: 6, n: 3, seg: PAV_TUBE, pad: 21, dmg: 32, stun: 18, bstun: 11, kb: [160, 0], stop: 4, h: 'low', fx: 'pavSpark', sfx: 'pavStrike' }],
    ev: [[6, 'pavSweepSparks']],
  },
  LB: {
    name: 'Recuo de Culatra', s: 5, a: 4, r: 15,
    anim: [[0, 'ready'], [2, 'pavLbW', 'o'], [5, { p: 'pavLb', gh: 0.7 }, 'snap'], [9, 'pavLb'], [14, 'pavLbBack', 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 320], [5, 120], [6, -90], [9, -430], [14, -110], [17, 0]],
    hits: [{ f: 5, n: 4, seg: PAV_TUBE, pad: 20, dmg: 32, stun: 18, bstun: 12, kb: [270, 0], stop: 4, h: 'high', fx: 'pavPop', sfx: 'pavStrike' }],
    ev: [[5, 'pavSwingFx']],
  },
  HD: {
    name: 'Roda Catarina', s: 11, a: 5, r: 20,
    charge: { at: 7, min: 15, max: 38, btn: IN.HEAVY },
    desc: 'Gira o tubo-morteiro rente ao chão soltando uma roda catarina de faíscas baixas que derruba; carregado, detona com quique de chão e acende/abana o pavio.',
    anim: [[0, 'ready'], [3, 'pavHdPre', 'o'], [7, { p: 'pavHdW', turn: 1 }, 'i2'], [11, { p: 'pavHd', gh: 0.95, turn: 2 }, 'snap'], [15, { p: 'pavHdOver', turn: 2 }, 'o'], [23, { p: 'pavCrouch', turn: 2 }, 'o'], [36, { p: 'ready', turn: 2 }, 'sine']],
    vel: [[0, 0], [4, 300], [11, 90], [15, 0]],
    script(M, F, O, f) { if (f === 8 && F.chargeLv) pavChargeRelease(M, F, O, 'HD', true); },
    hits: [{
      f: 11, n: 5, seg: PAV_TUBE, pad: 24, dmg: 64, stun: 24, bstun: 14, kb: [220, 0], kd: true, stop: 8, h: 'low', fx: 'pavSpark', sfx: 'pavCrackle', big: 1, chip: 3,
      ch: { dmg: 96, stun: 34, bstun: 22, kb: [160, 880], akb: [160, 960], gb: true, kd: true, g: 68, big: 2, stop: 10, chip: 6, fx: 'pavChargeBoom', sfx: 'pavBloom' },
    }],
    ev: [[3, 'pavPrimeFx'], [11, 'pavWheelFx']],
    cancel: ['S', 'X'], cw: [11, 26],
  },
  HB: {
    name: 'Laço de Estopim', s: 14, a: 5, r: 18,
    anim: [[0, 'ready'], [7, 'pavHbW', 'o'], [14, { p: 'pavHb', gh: 0.9 }, 'snap'], [19, 'pavHbPull', 'o'], [28, 'pavJabEnd', 'o'], [37, 'ready', 'sine']],
    vel: [[0, 0], [8, 120], [15, 0]],
    hits: [{ f: 14, n: 5, box: [10, -195, 235, 165], dmg: 70, stun: 28, bstun: 16, kb: [0, 0], pullTo: 90, stop: 9, h: 'mid', fx: 'pavSpark', sfx: 'pavSnip', big: 1, chip: 3 }],
    ev: [[14, 'pavLassoFx']],
  },
  KF: {
    name: 'Chute Foguete', s: 7, a: 5, r: 16,
    anim: [[0, 'ready'], [3, 'pavKfW', 'o'], [7, { p: 'pavKf', gh: 0.75 }, 'snap'], [12, 'pavKf'], [20, 'pavKickW', 'o'], [28, 'ready', 'sine']],
    vel: [[0, 0], [3, 620], [10, 220], [14, 0]],
    hits: [{ f: 7, n: 5, seg: PAV_LEG_HIP, pad: 23, dmg: 54, stun: 24, bstun: 14, kb: [500, 0], stop: 6, h: 'mid', fx: 'pavPop', sfx: 'pavKick', big: 1 }],
    ev: [[3, 'pavRunSparks'], [7, 'pavKickSparks']],
  },
  KU: {
    name: 'Joelhada de Rojão', s: 8, a: 5, r: 21, landEnds: true, landLag: 8,
    anim: [[0, 'ready'], [4, 'pavKuW', 'o'], [8, { p: 'pavKu', gh: 0.85 }, 'snap'], [13, 'pavKuTop'], [21, 'pavFall', 'o'], [34, 'ready', 'sine']],
    vel: [[0, 0], [3, 300], [8, 60]],
    impulse: [[8, -750, 60]],
    hits: [{ f: 8, n: 5, seg: [PAV_LEG_HIP, PAV_TUBE], pad: 24, dmg: 54, stun: 30, kb: [65, -1100], akb: [65, -1040], stop: 6, h: 'mid', fx: 'pavSpark', sfx: 'pavKick', big: 1 }],
    ev: [[8, 'pavKickSparks']],
    jc: true, cw: [8, 25],
  },
  KB: {
    name: 'Coice de Pólvora', s: 8, a: 5, r: 18,
    anim: [[0, 'ready'], [4, { p: 'pavKbW', turn: 0.5 }, 'i2'], [8, { p: 'pavKb', turn: 1, gh: 0.75 }, 'snap'], [13, { p: 'pavKb', turn: 1.15 }], [21, { p: 'ready', turn: 2 }, 'o'], [31, { p: 'ready', turn: 2 }, 'sine']],
    vel: [[0, 0], [3, 230], [8, 60], [11, 0]],
    hits: [{ f: 8, n: 5, seg: PAV_HEEL_HIP, pad: 23, dmg: 56, stun: 24, bstun: 15, kb: [520, 0], stop: 6, h: 'high', fx: 'pavSpark', sfx: 'pavKick', big: 1 }],
    ev: [[8, 'pavKickSparks']],
  },
  JLD: {
    name: 'Toque de Mecha', s: 5, a: 4, r: 11, air: true, landLag: 5,
    anim: [[0, 'pavFall'], [3, 'pavAirJabW', 'o'], [5, { p: 'pavJld', gh: 0.5 }, 'snap'], [9, 'pavJld'], [20, 'pavFall', 'sine']],
    hits: [{ f: 5, n: 4, seg: PAV_TUBE, pad: 21, dmg: 34, stun: 18, kb: [150, -100], akb: [150, 320], stop: 4, h: 'high', fx: 'pavPop', sfx: 'pavStrike' }],
    ev: [[5, 'pavSwingFx']],
    cancel: ['JK', 'JH', 'JS', 'JKD', 'JHD', 'JSD'], cw: [5, 16],
  },
  JHD: {
    name: 'Pilão de Morteiro', s: 8, a: 14, r: 12, air: true, landEnds: true, landLag: 11,
    anim: [[0, 'pavFall'], [4, 'pavJhdW', 'o'], [8, { p: 'pavJhd', gh: 1 }, 'snap'], [22, { p: 'pavJhd', gh: 0.5 }], [34, 'pavFall', 'sine']],
    impulse: [[8, 1500, 120]],
    hits: [{ f: 8, n: 14, box: [-56, -115, 172, 125], dmg: 62, stun: 24, bstun: 16, kb: [200, -300], akb: [120, 1100], gb: true, stop: 8, h: 'high', fx: 'pavBlast', sfx: 'pavHeavy', big: 1 }],
    ev: [[8, 'pavMuzzleFx']],
    onLand(M, F) { emit(M, 'mvfx', F, { name: 'pavInvertLandFx', o: { r: 85 }, mv: 'JHD' }); },
  },
  JKD: {
    name: 'Estalo Descendente', s: 6, a: 16, r: 10, air: true, landEnds: true, landLag: 8,
    anim: [[0, 'pavFall'], [3, 'pavAirKickW', 'o'], [6, { p: 'pavJkd', gh: 0.7 }, 'snap'], [22, { p: 'pavJkd', gh: 0.4 }], [32, 'pavFall', 'sine']],
    impulse: [[6, 1140, 840]],
    hitBounce: [230, 760],
    hits: [{ f: 6, n: 16, seg: PAV_LEG, pad: 22, dmg: 46, stun: 22, bstun: 14, kb: [300, -160], akb: [260, 600], stop: 5, h: 'high', fx: 'pavPop', sfx: 'pavKick' }],
    ev: [[6, 'pavKickSparks']],
  },
  // ---------- Combo Fluido Neutro: Bateria de Três Tiros (Cavalete Tezutsu de 3 tubos!) ----------
  LC: {
    name: 'Bateria de Três Tiros', s: 3, a: 22, r: 24, multi: true,
    anim: [
      [0, 'pavSwingOver'], [1, 'pavLcPlant', 'o'], [3, { p: 'pavLc1', gh: 0.75 }, 'snap'], [6, 'pavRecoil', 'o'],
      [8, 'pavSnW', 'o'], [11, { p: 'pavLc2', gh: 0.85 }, 'snap'], [14, 'pavSnKick', 'o'],
      [17, 'pavLc3W', 'o'], [21, { p: 'pavLc3', gh: 1 }, 'snap'], [26, 'pavRecoil', 'o'], [36, 'pavJabEnd', 'o'], [49, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: PAV_TUBE, pad: 24, dmg: 26, stun: 26, bstun: 9, kb: [35, 0], stop: 3, h: 'mid', fx: 'pavPop', sfx: 'pavPop' },
      { f: 11, n: 3, box: [8, -170, 175, 165], dmg: 28, stun: 26, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'pavSpark', sfx: 'pavMortar' },
      { f: 21, n: 4, box: [8, -180, 195, 180], dmg: 68, stun: 36, bstun: 16, kb: [880, -340], akb: [880, -360], wb: true, stop: 10, h: 'mid', fx: 'pavGrandPop', sfx: 'pavBloom', big: 2 },
    ],
    ev: [[2, 'pavComboLcFx'], [21, 'pavComboLcBurst']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 82, 560);
      if (!pavCanHold(F, O)) return;
      pavPin(M, F, O, f, 4, 20, 'hitMid');
      if (f >= 4 && f <= 18) chaseTo(F, O, 76, 260);
      if (f === 21) F.vx = -F.face * 210;
    },
    cancel: ['X'], cw: [25, 44],
  },
});
