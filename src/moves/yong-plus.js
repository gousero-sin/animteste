// Yǒng — golpes por direção, aéreos de ↓ e o combo neutro. Infantaria de barro: passos curtos e pesados, socos retos,
// pisões de marcha; cada golpe de braço tem a versão de toco (yong-extra.js) quando a peça está fora.
//   → leve   Passo de Infantaria     passo e soco reto do braço da frente · empurra
//   ↑ leve   Punho ao Céu            o punho de trás sobe reto · ergue
//   ↓ leve   Soco no Tornozelo       agachado, soco rente · baixo
//   ← leve   Revés de Manopla        meia-volta com as costas do punho de trás · puxa
//   → chute  Chute de Marcha         passo de marcha e pisão que avança · empurra
//   ↑ chute  Joelho de Torre         joelhada que sobe · lança
//   ← chute  Coice do Cavalo de Barro gira e dá o coice de costas · empurra
//   no ar ↓  Cotovelo Fincado · Queda de Estátua (cai reto; no chão, a onda de pó) · Pisão de Guerra (quica no rival)
//   LC       Três Fileiras           três socos (frente, trás, os dois) e a quarta fileira: as duas palmas estouram o pó
'use strict';

Object.assign(YNG_DEF.poses, yngPoses({
  // passo de infantaria: o passo inteiro vai junto com o soco
  yngStepW: { hip: [-8, -74], ln: 8, hd: -6, hF: [20, -8], hB: [16, 16], fF: [32, 0], fB: [-46, 0] },
  yngStep: { hip: [30, -66], ln: 26, hd: -12, hF: [64, -12], hB: [-30, 12], fF: [76, 0], fB: [-36, -8] },
  yngStepEnd: { hip: [24, -68], ln: 20, hd: -10, hF: [48, 0], hB: [-26, 14], fF: [72, 0], fB: [-36, 0] },
  // punho ao céu: agacha e o punho de trás sobe reto
  yngSkyW: { hip: [-4, -60], ln: 20, hd: -6, hF: [30, 10], hB: [-10, 36], fF: [38, 0], fB: [-40, 0] },
  yngSky: { hip: [10, -86], ln: 0, hd: -16, hF: [24, -4], hB: [40, -52], fF: [42, 0], fB: [-32, -6], glow: 0.5 },
  yngSkyTop: { hip: [6, -90], ln: -8, hd: -20, hF: [22, -6], hB: [24, -62], fF: [40, 0], fB: [-26, -12] },
  // soco no tornozelo: rente ao chão
  yngLowW: { hip: [-6, -54], ln: 22, hd: -6, hF: [6, 24], hB: [22, 12], fF: [38, 0], fB: [-44, 0] },
  yngLow: { hip: [16, -42], ln: 40, hd: -14, hF: [58, 44], hB: [-28, 8], fF: [64, 0], fB: [-46, 0] },
  // revés de manopla: meia-volta, as costas do punho de trás; ele já volta para trás
  yngBackW: { hip: [-6, -74], ln: 4, hd: -6, hF: [20, -6], hB: [36, -18], fF: [34, 0], fB: [-42, 0] },
  yngBack: { hip: [12, -72], ln: 16, hd: -10, hF: [-16, 6], hB: [60, -18], fF: [48, 0], fB: [-36, -4] },
  yngBackRet: { hip: [-18, -74], ln: -8, hd: 2, hF: [30, -4], hB: [-30, -6], fF: [24, 0], fB: [-52, -8] },
  // chute de marcha: o joelho sobe como no passo de parada e o pisão avança
  yngMarchW: { hip: [-6, -84], ln: 6, hd: -4, hF: [30, -6], hB: [-24, 10], fF: [26, -40], fB: [-28, 0] },
  yngMarch: { hip: [18, -80], ln: -10, hd: 0, hF: [28, -12], hB: [-30, 4], fF: [92, -30], fB: [-26, 0] },
  yngMarchEnd: { hip: [20, -78], ln: 0, hd: -4, hF: [30, -8], hB: [-28, 8], fF: [70, 0], fB: [-30, 0] },
  // joelho de torre
  yngTowerW: { hip: [-4, -58], ln: 22, hd: -8, hF: [30, 16], hB: [-28, 12], fF: [36, 0], fB: [-40, 0] },
  yngTower: { hip: [10, -100], ln: -6, hd: -18, hF: [32, -36], hB: [-30, -10], fF: [30, -60], fB: [-8, -4], glow: 0.5 },
  yngTowerTop: { hip: [4, -98], ln: -12, hd: -22, hF: [22, -50], hB: [-28, -14], fF: [24, -62], fB: [-12, -24] },
  // coice do cavalo de barro: de costas (turn 1), o pé de trás aponta para o rival
  yngMuleW: { hip: [-4, -82], ln: 20, hd: 4, hF: [24, 8], hB: [-30, 6], fF: [30, 0], fB: [-20, -30] },
  yngMule: { hip: [6, -84], ln: 42, hd: 14, hF: [22, 30], hB: [-4, 34], fF: [26, 0], fB: [-102, -62] },
  // no ar ↓
  yngElbowDropW: { hip: [0, -92], ln: -10, hd: 0, hF: [24, -20], hB: [-10, -50], fF: [22, -38], fB: [-10, -24] },
  yngElbowDrop: { hip: [0, -88], ln: 34, hd: -10, hF: [26, 10], hB: [30, 34], fF: [20, -40], fB: [-14, -20] },
  yngStatueFallW: { hip: [0, -94], ln: -6, hd: -4, hF: [22, -30], hB: [-20, -26], fF: [14, -40], fB: [-14, -30] },
  yngStatueFall: { hip: [0, -92], ln: 2, hd: 4, hF: [22, 30], hB: [8, 42], fF: [12, 0], fB: [-12, 0], glow: 0.6 },
  yngStatueLand: { hip: [0, -58], ln: 22, hd: -4, hF: [44, 24], hB: [-30, 20], fF: [42, 0], fB: [-42, 0], glow: 0.8 },
  yngStompAirW: { hip: [0, -92], ln: 6, hd: -6, hF: [28, -24], hB: [-26, -6], fF: [20, -54], fB: [-12, -36] },
  yngStompAir: { hip: [0, -90], ln: -10, hd: 4, hF: [24, -22], hB: [-30, -6], fF: [58, -6], fB: [-14, -40] },
  // três fileiras: os dois punhos juntos e as duas palmas
  yngTwin: { hip: [16, -70], ln: 22, hd: -10, hF: [62, -10], hB: [56, -2], fF: [56, 0], fB: [-40, -4], glow: 0.5 },
  yngPalmsW: { hip: [-10, -76], ln: -6, hd: 2, hF: [10, -6], hB: [6, 0], fF: [36, 0], fB: [-48, 0], glow: 0.6 },
  yngPalms: { hip: [22, -68], ln: 26, hd: -10, hF: [64, -14], hB: [62, 6], fF: [62, 0], fB: [-40, -6], glow: 1 },
}));

Object.assign(MOVES.yong, {
  LF: {
    name: 'Passo de Infantaria', s: 7, a: 3, r: 13,
    anim: [[0, 'ready'], [3, 'yngStepW', 'o'], [7, { p: 'yngStep', gh: 0.5 }, 'o'], [10, { p: 'yngStep', gh: 0.2 }], [15, { p: 'yngStepEnd', gh: 0 }, 'o'], [23, 'ready', 'sine']],
    vel: [[0, 0], [3, 560], [8, 200], [11, 0]],
    hits: [{ f: 7, n: 3, seg: YNG_ARM_F, pad: 18, dmg: 36, stun: 19, bstun: 11, kb: [230, 0], stop: 5, h: 'mid', fx: 'yngClay', sfx: 'yngCeramic' }],
    ev: [[3, 'yngMarchFx'], [7, 'yngPunchFx']],
  },
  LU: {
    name: 'Punho ao Céu', s: 6, a: 4, r: 15,
    anim: [[0, 'ready'], [3, 'yngSkyW', 'o'], [6, { p: 'yngSky', gh: 0.5 }, 'snap'], [10, { p: 'yngSkyTop', gh: 0.4 }], [14, { p: 'yngSkyTop', gh: 0 }], [25, 'ready', 'sine']],
    vel: [[0, 0], [3, 200], [7, 0]],
    hits: [{ f: 6, n: 4, seg: YNG_ARM_B, pad: 24, dmg: 34, stun: 22, bstun: 11, kb: [60, -560], akb: [60, -640], stop: 5, h: 'high', fx: 'yngUp', sfx: 'yngCeramic' }],
    ev: [[6, 'yngEmberFx']],
  },
  LD: {
    name: 'Soco no Tornozelo', s: 6, a: 3, r: 14,
    anim: [[0, 'ready'], [3, 'yngLowW', 'o'], [6, { p: 'yngLow', gh: 0.5 }, 'o'], [9, 'yngLow'], [15, 'yngLowW', 'sine'], [23, 'ready', 'sine']],
    vel: [[0, 0], [3, 240], [7, 0]],
    hits: [{ f: 6, n: 3, seg: YNG_ARM_F, pad: 20, dmg: 32, stun: 18, bstun: 11, kb: [170, 0], stop: 5, h: 'low', fx: 'yngClay', sfx: 'yngCeramic' }],
    ev: [[6, 'yngDustFx']],
  },
  // revés de manopla: as costas do punho de trás puxam; ele já desliza para trás
  LB: {
    name: 'Revés de Manopla', s: 6, a: 4, r: 15,
    anim: [[0, 'ready'], [3, 'yngBackW', 'o'], [6, { p: 'yngBack', gh: 0.6 }, 'snap'], [10, { p: 'yngBack', gh: 0.2 }], [15, { p: 'yngBackRet', gh: 0 }, 'o'], [25, 'ready', 'sine']],
    vel: [[0, 0], [2, 320], [6, 100], [7, -80], [10, -380], [15, -100], [18, 0]],
    hits: [{ f: 6, n: 4, seg: YNG_ARM_B, pad: 24, dmg: 34, stun: 20, bstun: 12, kb: [-160, 0], stop: 5, h: 'high', fx: 'yngClay', sfx: 'yngCeramic' }],
    ev: [[6, 'yngPunchFx']],
  },
  KF: {
    name: 'Chute de Marcha', s: 9, a: 5, r: 16,
    anim: [[0, 'ready'], [4, 'yngMarchW', 'o'], [9, { p: 'yngMarch', gh: 0.6 }, 'snap'], [14, { p: 'yngMarch', gh: 0.2 }], [21, { p: 'yngMarchEnd', gh: 0 }, 'o'], [30, 'ready', 'sine']],
    vel: [[0, 0], [3, 140], [6, 580], [12, 200], [16, 0]],
    hits: [{ f: 9, n: 5, seg: YNG_LEG_HIP, pad: 22, dmg: 56, stun: 24, bstun: 14, kb: [520, 0], stop: 7, h: 'mid', fx: 'yngKick', sfx: 'yngBoot', big: 1 }],
    ev: [[4, 'yngMarchFx'], [9, 'yngBootFx']],
  },
  KU: {
    name: 'Joelho de Torre', s: 9, a: 5, r: 22, landEnds: true, landLag: 8,
    anim: [[0, 'ready'], [4, 'yngTowerW', 'o'], [9, { p: 'yngTower', gh: 0.6 }, 'o'], [13, { p: 'yngTowerTop', gh: 0.3 }], [21, { p: 'yngFall', gh: 0 }, 'o'], [36, 'ready', 'sine']],
    vel: [[0, 0], [3, 220], [9, 60]],
    impulse: [[9, -720, 60]],
    hits: [{ f: 9, n: 5, seg: [YNG_KNEE, YNG_LEG], pad: 24, dmg: 54, stun: 30, kb: [70, -1080], akb: [70, -1040], stop: 7, h: 'mid', fx: 'yngUp', sfx: 'yngBoot', big: 1 }],
    ev: [[4, 'yngDustFx'], [9, 'yngUpperFx']],
    jc: true, cw: [9, 27],
  },
  KB: {
    name: 'Coice do Cavalo de Barro', s: 10, a: 5, r: 19,
    anim: [[0, 'ready'], [5, { p: 'yngMuleW', turn: 0.5 }, 'i2'], [10, { p: 'yngMule', turn: 1, gh: 0.6 }, 'snap'], [15, { p: 'yngMule', turn: 1.1, gh: 0.2 }], [22, { p: 'ready', turn: 0.4, gh: 0 }, 'o'], [34, { p: 'ready', turn: 0 }, 'sine']],
    vel: [[0, 0], [4, 160], [10, 40], [12, 0]],
    hits: [{ f: 10, n: 5, seg: YNG_HEEL_HIP, pad: 22, dmg: 56, stun: 24, bstun: 15, kb: [560, 0], stop: 7, h: 'mid', fx: 'yngKick', sfx: 'yngBoot', big: 1 }],
    ev: [[10, 'yngBootFx']],
  },
  // ---------- no ar ↓ ----------
  JLD: {
    name: 'Cotovelo Fincado', s: 5, a: 4, r: 11, air: true, landLag: 5,
    anim: [[0, 'yngFall'], [3, 'yngElbowDropW', 'o'], [5, { p: 'yngElbowDrop', gh: 0.5 }, 'snap'], [9, 'yngElbowDrop'], [20, 'yngFall', 'sine']],
    hits: [{ f: 5, n: 4, seg: YNG_ARM_B, pad: 22, dmg: 34, stun: 18, kb: [150, -100], akb: [150, 320], stop: 5, h: 'high', fx: 'yngClay', sfx: 'yngCeramic' }],
    ev: [[5, 'yngPunchFx']],
    cancel: ['JK', 'JH', 'JS', 'JKD', 'JHD', 'JSD'], cw: [5, 16],
  },
  // queda de estátua: cai reto e duro; no chão, a onda de pó
  JHD: {
    name: 'Queda de Estátua', s: 8, a: 30, r: 12, air: true, landEnds: true, landLag: 12,
    anim: [[0, 'yngFall'], [4, { p: 'yngStatueFallW', gh: 0.3 }, 'o'], [8, { p: 'yngStatueFall', gh: 0.9 }, 'snap'], [30, { p: 'yngStatueFall', gh: 0.6 }], [38, { p: 'yngStatueLand', gh: 0 }, 'o'], [50, 'ready', 'sine']],
    impulse: [[8, 1500, 0]],
    hits: [{ f: 8, n: 30, seg: [YNG_BODY, ['hip', 'kF', 'fF']], pad: 26, dmg: 60, stun: 22, bstun: 14, kb: [240, 0], akb: [160, 700], gb: true, stop: 8, h: 'high', fx: 'yngHeavy', sfx: 'yngHeavy', big: 1, chip: 4 }],
    ev: [[4, 'yngEmberFx'], [8, 'yngFallFx']],
    onLand(M, F) {
      spawnProjectile(M, F, M.fighters[1 - F.slot], 'yngQuake', {});
      emit(M, 'mvfx', F, { name: 'yngQuakeFx', o: {}, mv: 'JHD' });
    },
  },
  JKD: {
    name: 'Pisão de Guerra', s: 6, a: 14, r: 10, air: true, landEnds: true, landLag: 8,
    anim: [[0, 'yngFall'], [3, 'yngStompAirW', 'o'], [6, { p: 'yngStompAir', gh: 0.7 }, 'snap'], [20, { p: 'yngStompAir', gh: 0.4 }], [30, { p: 'yngFall', gh: 0 }, 'sine']],
    impulse: [[6, 900, 520]],
    hitBounce: [220, 700],
    hits: [{ f: 6, n: 14, seg: YNG_LEG_HIP, pad: 24, dmg: 46, stun: 22, kb: [300, 0], akb: [260, 380], stop: 6, h: 'high', fx: 'yngKick', sfx: 'yngBoot' }],
    ev: [[6, 'yngBootFx']],
  },
  // ---------- combo neutro ----------
  // três fileiras: o punho da frente, o de trás, os dois juntos — e a quarta fileira: as duas palmas estouram o pó
  LC: {
    name: 'Três Fileiras', s: 3, a: 25, r: 24, multi: true,
    anim: [
      [0, 'yngElbowEnd'], [1, { p: 'yngJabW', gh: 0.2 }, 'o'], [3, { p: 'yngJab', gh: 0.6 }, 'snap'], [6, { p: 'yngJabW', gh: 0.2 }, 'o'], [9, { p: 'yngElbow', gh: 0.6 }, 'snap'],
      [12, { p: 'yngJabW', gh: 0.2 }, 'o'], [15, { p: 'yngTwin', gh: 0.7 }, 'snap'], [20, { p: 'yngPalmsW', gh: 0.4 }, 'o'], [25, { p: 'yngPalms', gh: 1 }, 'snap'], [32, 'yngPalms'],
      [40, { p: 'yngStepEnd', gh: 0 }, 'o'], [52, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 300], [16, 260], [22, 0], [25, 300], [28, 0]],
    hits: [
      { f: 3, n: 3, arm: 1, box: [0, -170, 170, 170], dmg: 26, stun: 28, bstun: 10, kb: [40, 0], stop: 4, h: 'mid', fx: 'yngClay', sfx: 'yngCeramic' },
      { f: 9, n: 3, arm: 2, box: [0, -170, 170, 170], dmg: 26, stun: 28, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'yngClay', sfx: 'yngCeramic' },
      { f: 15, n: 3, arm: 3, box: [0, -170, 170, 170], dmg: 26, stun: 28, bstun: 10, kb: [0, 0], stop: 5, h: 'mid', fx: 'yngHeavy', sfx: 'yngCeramic' },
      { f: 25, n: 4, arm: 3, box: [-10, -190, 210, 190], dmg: 46, stun: 36, bstun: 16, kb: [760, -280], akb: [760, -300], stop: 10, h: 'mid', fx: 'yngPalmBurst', sfx: 'yngHeavy', big: 2 },
    ],
    noPush: [4, 26],
    ev: [[3, 'yngPunchFx'], [9, 'yngPunchFx'], [15, 'yngPunchFx'], [20, 'yngEmberFx'], [25, 'yngPalmsFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, yngFoe(O), 84, 520);
      if (!yngCanHold(F, O)) return;
      if (f >= 4 && f <= 24) { yngPin(M, F, O, f, 4, 24, 'hitMid'); yngCarryAhead(F, O, 86, 0.4); }
    },
    cancel: ['X'], cw: [29, 48],
  },
});

// a onda de pó da Queda de Estátua: dos dois lados, rente ao chão
PROJ.yngQuake = {
  life: 6, hits: 1, noReflect: true, noClash: true,
  hit: { dmg: 20, stun: 20, bstun: 11, kb: [260, 0], akb: [240, -300], stop: 5, h: 'low', fx: 'yngStomp', sfx: 'yngStomp' },
  init(M, P, F) { P.x = F.x; P.y = -24; P.vx = F.face; P.face = F.face; },
  step() {},
  box(P) { return [P.x - 150, -56, 300, 56]; },
};
