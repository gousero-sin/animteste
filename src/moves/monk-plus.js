// Monge da Gravidade — golpes por direção, aéreos de ↓ e o combo neutro. Tudo de pés planos e tronco a prumo: quem
// anda é o quadril, quem bate é o peso que desce.
//   → leve   Passo a Prumo            avança de pés planos, sem subir nem descer, e a palma entra no fim
//   ↑ leve   Palma que Ergue o Teto   a palma sobe de baixo como quem segura o teto: lança curto
//   ↓ leve   Toque no Joelho          afunda e a palma toca o joelho da frente do rival (baixo)
//   ← leve   Puxão de Manga           pega a manga do rival e puxa para si, recuando o quadril
//   → chute  Sola que Empurra         a sola inteira no ventre, como quem empurra uma porta pesada
//   ↑ chute  Joelho de Barril         salta com o joelho; lança
//   ← chute  Coice do João-Bobo       tomba para a frente como o daruma e o calcanhar de trás sobe por trás
//   no ar ↓  Palma Vertical · Fardo que Despenca (cai sentado, quica) · Pisada de Cima (pisão em diagonal que quica)
//   LC       Contar as Contas         quatro palmas no ritmo das contas e o ferro dá a volta no peito do rival
'use strict';

Object.assign(GRV_DEF.poses, grvPoses({
  // passo a prumo: o pé de trás arrasta, o corpo anda inteiro e a palma sai na chegada
  grvStepW: { hip: [-6, -70], ln: 0, hd: 6, hF: [8, 24], hB: [24, 22], fF: [30, 0], fB: [-46, 0] },
  grvStep: { hip: [26, -66], ln: 4, hd: 4, hF: [62, 0], hB: [-10, 30], fF: [70, 0], fB: [-30, 0] },
  grvStepEnd: { hip: [22, -68], ln: 2, hd: 6, hF: [50, 10], hB: [-6, 30], fF: [68, 0], fB: [-32, 0] },
  // palma que ergue o teto: de baixo para cima, a palma aberta para o alto
  grvRoofW: { hip: [-2, -52], ln: 4, hd: 8, hF: [22, 40], hB: [14, 30], fF: [42, 0], fB: [-42, 0] },
  grvRoof: { hip: [8, -84], ln: -6, hd: -18, hF: [38, -50], hB: [-20, 22], fF: [42, 0], fB: [-32, -4] },
  grvRoofTop: { hip: [6, -86], ln: -8, hd: -22, hF: [26, -58], hB: [-22, 18], fF: [40, 0], fB: [-30, -6] },
  // toque no joelho: afunda e a palma toca baixo, à frente
  grvKneeTapW: { hip: [-4, -58], ln: 8, hd: 10, hF: [22, 34], hB: [16, 30], fF: [42, 0], fB: [-42, 0] },
  grvKneeTap: { hip: [16, -46], ln: 16, hd: 12, hF: [58, 42], hB: [-12, 34], fF: [58, 0], fB: [-40, 0] },
  // puxão de manga: a mão sai, fecha na manga e o quadril recua
  grvSleeveW: { hip: [-2, -68], ln: 0, hd: 6, hF: [30, 4], hB: [24, 16], fF: [42, 0], fB: [-44, 0] },
  grvSleeve: { hip: [8, -66], ln: 4, hd: 4, hF: [60, -4], hB: [26, 12], fF: [52, 0], fB: [-40, 0] },
  grvSleeveBack: { hip: [-20, -64], ln: -4, hd: 8, hF: [24, 8], hB: [6, 16], fF: [36, 0], fB: [-54, 0] },
  // sola que empurra: o joelho sobe dobrado e a sola inteira entra plana
  grvSoleW: { hip: [-8, -76], ln: -4, hd: 6, hF: [32, 6], hB: [-20, 16], fF: [30, -42], fB: [-40, 0] },
  grvSole: { hip: [4, -80], ln: -10, hd: 6, hF: [32, 0], hB: [-28, 12], fF: [88, -46], fB: [-34, 0] },
  grvSoleEnd: { hip: [6, -78], ln: -6, hd: 6, hF: [32, 6], hB: [-26, 14], fF: [56, -18], fB: [-34, 0] },
  // joelho de barril: salta com o joelho alto, os braços para baixo como alças de barril
  grvBarrelW: { hip: [-2, -56], ln: 6, hd: 8, hF: [30, 30], hB: [-16, 28], fF: [42, 0], fB: [-42, 0] },
  grvBarrel: { hip: [8, -98], ln: -4, hd: -12, hF: [36, 20], hB: [-24, 22], fF: [38, -66], fB: [-12, -18] },
  grvBarrelTop: { hip: [4, -98], ln: -8, hd: -16, hF: [28, 10], hB: [-26, 16], fF: [30, -70], fB: [-14, -26] },
  // coice do joão-bobo (de costas sob turn 1: o calcanhar de trás aponta para o rival)
  grvMuleW: { hip: [-2, -70], ln: 16, hd: 12, hF: [30, 22], hB: [12, 26], fF: [40, 0], fB: [-20, -24] },
  grvMule: { hip: [4, -74], ln: 34, hd: 16, hF: [24, 34], hB: [0, 36], fF: [30, 0], fB: [-96, -58] },
  // no ar ↓
  grvVPalmW: { hip: [0, -92], ln: -6, hd: -2, hF: [22, -40], hB: [-26, 4], fF: [22, -40], fB: [-12, -24] },
  grvVPalm: { hip: [0, -88], ln: 12, hd: 14, hF: [34, 50], hB: [-26, 6], fF: [24, -36], fB: [-12, -18] },
  grvSackDropW: { hip: [0, -94], ln: -8, hd: 4, hF: [30, -40], hB: [-24, -40], fF: [20, -48], fB: [-8, -40] },
  grvSackDrop: { hip: [0, -72], ln: -4, hd: 10, hF: [36, -16], hB: [-30, -18], fF: [42, -34], fB: [-20, -30], glow: 0.4 },
  grvAirStompW: { hip: [0, -92], ln: 4, hd: 6, hF: [28, -20], hB: [-26, -8], fF: [22, -56], fB: [-12, -38] },
  grvAirStomp: { hip: [0, -90], ln: -8, hd: 8, hF: [26, -18], hB: [-30, -6], fF: [52, -4], fB: [-14, -40] },
  // contar as contas: o mala enrolado no punho; as palmas no ritmo das contas e o ferro que dá a volta no fim
  grvCountA: { hip: [18, -66], ln: 4, hd: 4, hF: [60, -4], hB: [10, 24], fF: [60, 0], fB: [-36, 0], pl: 14, pa: 90 },
  grvCountB: { hip: [18, -66], ln: 4, hd: 4, hF: [12, 24], hB: [58, 2], fF: [60, 0], fB: [-36, 0], pl: 14, pa: 90 },
  grvCountW: { hip: [10, -68], ln: 2, hd: 6, hF: [30, 18], hB: [26, 20], fF: [56, 0], fB: [-38, 0], pl: 14, pa: 90 },
  grvCountLoop: { hip: [16, -68], ln: 2, hd: 2, hF: [50, -18], hB: [-16, 26], fF: [58, 0], fB: [-38, 0], pl: 90, pa: -120, glow: 0.6 },
  grvCountEnd: { hip: [20, -66], ln: 4, hd: 4, hF: [58, -2], hB: [-14, 28], fF: [60, 0], fB: [-36, 0], pl: 92, pa: 10, glow: 1 },
}));

Object.assign(MOVES.monk, {
  LF: {
    name: 'Passo a Prumo', s: 6, a: 3, r: 14,
    anim: [[0, 'ready'], [3, 'grvStepW', 'o'], [6, { p: 'grvStep', gh: 0.4 }, 'snap'], [9, 'grvStep'], [15, { p: 'grvStepEnd', gh: 0 }, 'o'], [23, 'ready', 'sine']],
    vel: [[0, 0], [2, 520], [7, 220], [10, 0]],
    hits: [{ f: 6, n: 3, seg: GRV_PALM, pad: 20, dmg: 34, stun: 19, bstun: 11, kb: [220, 0], stop: 5, h: 'mid', fx: 'grvPalm', sfx: 'grvPalm' }],
    ev: [[2, 'grvStepFx'], [6, 'grvPalmFx']],
  },
  LU: {
    name: 'Palma que Ergue o Teto', s: 6, a: 4, r: 14,
    anim: [[0, 'ready'], [3, 'grvRoofW', 'o'], [6, { p: 'grvRoof', gh: 0.5 }, 'snap'], [9, 'grvRoofTop'], [14, { p: 'grvRoofTop', gh: 0 }], [24, 'ready', 'sine']],
    vel: [[0, 0], [3, 200], [7, 0]],
    hits: [{ f: 6, n: 4, seg: GRV_PALM, pad: 22, dmg: 34, stun: 22, bstun: 11, kb: [60, -560], akb: [60, -640], stop: 5, h: 'high', fx: 'grvLift', sfx: 'grvPalm' }],
    ev: [[3, 'grvSinkFx'], [6, 'grvPalmFx']],
  },
  LD: {
    name: 'Toque no Joelho', s: 6, a: 3, r: 13,
    anim: [[0, 'ready'], [3, 'grvKneeTapW', 'o'], [6, { p: 'grvKneeTap', gh: 0.4 }, 'snap'], [9, 'grvKneeTap'], [15, 'grvKneeTapW', 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 230], [7, 0]],
    hits: [{ f: 6, n: 3, seg: GRV_PALM, pad: 22, dmg: 32, stun: 18, bstun: 11, kb: [160, 0], stop: 5, h: 'low', fx: 'grvPalm', sfx: 'grvPalm' }],
    ev: [[6, 'grvPalmFx']],
  },
  LB: {
    name: 'Puxão de Manga', s: 5, a: 4, r: 15,
    anim: [[0, 'ready'], [2, 'grvSleeveW', 'o'], [5, { p: 'grvSleeve', gh: 0.4 }, 'snap'], [9, { p: 'grvSleeve', gh: 0.2 }], [13, { p: 'grvSleeveBack', gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 300], [5, 80], [7, -60], [10, -380], [14, -100], [17, 0]],
    hits: [{ f: 5, n: 4, seg: GRV_PALM, pad: 20, dmg: 32, stun: 20, bstun: 12, kb: [-90, 0], stop: 5, h: 'high', fx: 'grvPalm', sfx: 'grvCord' }],
    ev: [[5, 'grvSleeveFx']],
  },
  KF: {
    name: 'Sola que Empurra', s: 8, a: 5, r: 17,
    anim: [[0, 'ready'], [4, 'grvSoleW', 'o'], [8, { p: 'grvSole', gh: 0.6 }, 'snap'], [13, { p: 'grvSole', gh: 0.2 }], [20, { p: 'grvSoleEnd', gh: 0 }, 'o'], [30, 'ready', 'sine']],
    vel: [[0, 0], [3, 120], [7, 520], [12, 160], [15, 0]],
    hits: [{ f: 8, n: 5, seg: GRV_LEG_HIP, pad: 24, dmg: 56, stun: 24, bstun: 14, kb: [560, 0], stop: 7, h: 'mid', fx: 'grvShin', sfx: 'grvHeavy', big: 1 }],
    ev: [[4, 'grvStepFx'], [8, 'grvSoleFx']],
  },
  KU: {
    name: 'Joelho de Barril', s: 8, a: 5, r: 22, landEnds: true, landLag: 8,
    anim: [[0, 'ready'], [4, 'grvBarrelW', 'o'], [8, { p: 'grvBarrel', gh: 0.6 }, 'snap'], [12, { p: 'grvBarrelTop', gh: 0.3 }], [20, { p: 'grvFall', gh: 0 }, 'o'], [35, 'ready', 'sine']],
    vel: [[0, 0], [3, 240], [8, 60]],
    impulse: [[8, -760, 60]],
    hits: [{ f: 8, n: 5, seg: GRV_LEG_HIP, pad: 26, dmg: 54, stun: 30, kb: [70, -1100], akb: [70, -1040], stop: 7, h: 'mid', fx: 'grvLift', sfx: 'grvHeavy', big: 1 }],
    ev: [[4, 'grvSinkFx'], [8, 'grvLiftFx']],
    jc: true, cw: [8, 26],
  },
  KB: {
    name: 'Coice do João-Bobo', s: 9, a: 5, r: 19,
    anim: [[0, 'ready'], [5, { p: 'grvMuleW', turn: 0.5 }, 'i2'], [9, { p: 'grvMule', turn: 1, gh: 0.6 }, 'snap'], [14, { p: 'grvMule', turn: 1.1, gh: 0.2 }], [21, { p: 'grvRoot', turn: 2, gh: 0 }, 'o'], [33, { p: 'ready', turn: 2 }, 'sine']],
    vel: [[0, 0], [4, 150], [9, 40], [11, 0]],
    hits: [{ f: 9, n: 5, seg: GRV_HEEL_HIP, pad: 24, dmg: 58, stun: 24, bstun: 15, kb: [560, 0], stop: 7, h: 'high', fx: 'grvShin', sfx: 'grvHeavy', big: 1 }],
    ev: [[5, 'grvRockFx'], [9, 'grvKickArc']],
  },
  // ---------- no ar ↓ ----------
  JLD: {
    name: 'Palma Vertical', s: 5, a: 4, r: 11, air: true, landLag: 5,
    anim: [[0, 'grvFall'], [3, 'grvVPalmW', 'o'], [5, { p: 'grvVPalm', gh: 0.4 }, 'snap'], [9, 'grvVPalm'], [20, 'grvFall', 'sine']],
    hits: [{ f: 5, n: 4, seg: GRV_PALM, pad: 22, dmg: 34, stun: 18, kb: [140, -100], akb: [140, 320], stop: 5, h: 'high', fx: 'grvPalm', sfx: 'grvPalm' }],
    ev: [[5, 'grvPalmFx']],
    cancel: ['JK', 'JH', 'JS', 'JKD', 'JHD', 'JSD'], cw: [5, 16],
  },
  // o fardo despenca: cai sentado com o peso inteiro; quica quem está embaixo
  JHD: {
    name: 'Fardo que Despenca', s: 8, a: 14, r: 12, air: true, landEnds: true, landLag: 12,
    anim: [[0, 'grvFall'], [5, { p: 'grvSackDropW', gh: 0.2 }, 'o'], [8, { p: 'grvSackDrop', gh: 0.8 }, 'snap'], [22, { p: 'grvSackDrop', gh: 0.4 }], [34, { p: 'grvFall', gh: 0 }, 'sine']],
    impulse: [[8, 1550, 100]],
    hits: [{ f: 8, n: 14, box: [-60, -110, 160, 120], dmg: 62, stun: 24, bstun: 16, kb: [200, -300], akb: [120, 1100], gb: true, stop: 9, h: 'high', fx: 'grvStomp', sfx: 'grvStomp', big: 1 }],
    ev: [[5, 'grvGatherFx'], [8, 'grvDropFx']],
    onLand(M, F) { emit(M, 'mvfx', F, { name: 'grvTileLandFx', o: { r: 100 }, mv: 'JHD' }); },
  },
  JKD: {
    name: 'Pisada de Cima', s: 6, a: 16, r: 10, air: true, landEnds: true, landLag: 8,
    anim: [[0, 'grvFall'], [4, { p: 'grvAirStompW' }, 'o'], [6, { p: 'grvAirStomp', gh: 0.6 }, 'snap'], [22, { p: 'grvAirStomp', gh: 0.3 }], [32, 'grvFall', 'sine']],
    impulse: [[6, 1150, 760]],
    hitBounce: [240, 760],
    hits: [{ f: 6, n: 16, seg: GRV_LEG, pad: 22, dmg: 46, stun: 22, bstun: 14, kb: [280, -160], akb: [240, 600], stop: 6, h: 'high', fx: 'grvShin', sfx: 'grvStomp' }],
    ev: [[6, 'grvKickArc']],
  },
  // ---------- combo fluido neutro: Contar as Contas ----------
  // o mala enrolado no punho: quatro palmas no ritmo das contas (um clique de chumbo por palma, o fio de prumo do rival
  // balança a cada uma); na última ele solta a ponta, o ferro dá a volta e pontua no peito
  LC: {
    name: 'Contar as Contas', s: 3, a: 25, r: 22, multi: true,
    anim: [
      [0, 'grvElbow'], [1, { p: 'grvCountW', gh: 0.2 }, 'o'], [3, { p: 'grvCountA', gh: 0.5 }, 'snap'], [6, 'grvCountW', 'o'], [8, { p: 'grvCountB', gh: 0.5 }, 'snap'],
      [11, 'grvCountW', 'o'], [13, { p: 'grvCountA', gh: 0.5 }, 'snap'], [16, 'grvCountW', 'o'], [18, { p: 'grvCountB', gh: 0.5 }, 'snap'],
      [21, { p: 'grvCountLoop', gh: 0.6 }, 'o'], [24, { p: 'grvCountEnd', gh: 1 }, 'snap'], [30, { p: 'grvCountEnd', gh: 0.4 }], [38, { p: 'grvArcEnd', gh: 0 }, 'o'], [50, 'ready', 'sine']],
    hits: [
      { f: 3, n: 3, seg: GRV_PALM, pad: 24, dmg: 18, stun: 28, bstun: 10, kb: [30, 0], stop: 4, h: 'mid', fx: 'grvBead', sfx: 'grvBead', grvNoTombo: true },
      { f: 8, n: 2, box: [0, -170, 150, 170], dmg: 18, stun: 28, bstun: 9, kb: [0, 0], stop: 4, h: 'mid', fx: 'grvBead', sfx: 'grvBead', grvNoTombo: true },
      { f: 13, n: 2, box: [0, -170, 150, 170], dmg: 18, stun: 28, bstun: 9, kb: [0, 0], stop: 4, h: 'mid', fx: 'grvBead', sfx: 'grvBead', grvNoTombo: true },
      { f: 18, n: 2, box: [0, -170, 150, 170], dmg: 18, stun: 28, bstun: 9, kb: [0, 0], stop: 4, h: 'mid', fx: 'grvBead', sfx: 'grvBead', grvNoTombo: true },
      { f: 24, n: 4, box: [0, -180, 200, 180], dmg: 50, stun: 36, bstun: 16, kb: [820, -320], akb: [820, -340], wb: true, stop: 10, h: 'mid', fx: 'grvIron', sfx: 'grvIron', big: 2, grv: 26 },
    ],
    ev: [[3, 'grvBeadFx'], [8, 'grvBeadFx'], [13, 'grvBeadFx'], [18, 'grvBeadFx'], [21, 'grvCordFx'], [24, 'grvCountFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 76, 520);
      if (!grvCanHold(F, O)) return;
      grvPin(M, F, O, f, 4, 22, 'hitMid');
      if (f >= 4 && f <= 22) chaseTo(F, O, 72, 240);
    },
    cancel: ['X'], cw: [25, 44],
  },
});
