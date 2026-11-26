// Carcereiro do Inferno — especiais, golpes aéreos e supremo (com cinemática).
// Especiais: a serra infernal (o gancho gira como uma roda de fogo à frente enquanto ele avança), o
// pilar de correntes que sobe do chão (anti-aéreo que prende), as correntes do abismo (uma fenda de
// fogo corre pelo chão e as correntes saem dela, lançando e prendendo) e o puxão do grilhão: com o
// oponente preso, a corrente o traz de qualquer distância para um combo; solto, o gancho gira em
// volta do carcereiro e puxa quem estiver perto. Com alguém preso, a serra vira o voo pela corrente e as
// correntes do abismo viram a âncora (infernal-chain.js). No ar: açoite, bota, roda de ferro, gancho em
// diagonal, gancho para baixo, queda da bola de ferro, pisão e brasas caindo. Supremo: a
// Condenação Eterna — correntes do inferno prendem o oponente, o carcereiro o arrasta, açoita,
// gira por cima da cabeça batendo no chão dos dois lados e abre o portão do inferno embaixo dele.
'use strict';

Object.assign(CHAR_DEFS.infernal.poses, ifPoses({
  // ---- especiais ----
  // serra infernal: mão erguida à frente, o gancho girando como uma roda; o golpe final estica
  jSSawW: { hip: [-8, -78], ln: -4, hd: 2, hF: [22, -38], hB: [-10, 30], fF: [36, 0], fB: [-42, 0], cl: 120, ca: -160, glow: 0.6 },
  jSSaw: { hip: [8, -74], ln: 12, hd: -2, hF: [42, -24], hB: [-14, 30], fF: [48, 0], fB: [-44, 0], cl: 138, glow: 1 },
  jSSawEnd: { hip: [24, -64], ln: 28, hd: -8, hF: [64, -2], hB: [-20, 30], fF: [76, 0], fB: [-54, 0], cl: 214, glow: 1 },
  // pilar de correntes: os dois punhos sobem e descem no chão à frente
  jSPunchW: { hip: [-6, -86], ln: -8, hd: -6, hF: [20, -56], hB: [10, -50], fF: [32, 0], fB: [-36, 0], glow: 0.6 },
  jSPunch: { hip: [8, -48], ln: 42, hd: 10, hF: [44, 40], hB: [36, 44], fF: [48, 0], fB: [-46, 0], glow: 1 },
  // correntes do abismo: ajoelha e crava os dois punhos no chão
  jSStompW: { hip: [-4, -90], ln: -12, hd: -10, hF: [14, -60], hB: [4, -56], fF: [30, 0], fB: [-32, 0], glow: 0.8 },
  jSStomp: { hip: [2, -40], ln: 46, hd: 14, hF: [30, 46], hB: [22, 48], fF: [44, 0], fB: [-36, -2], glow: 1 },
  // puxão do grilhão: o gancho gira por cima da cabeça e as duas mãos puxam a corrente para trás
  jSYankW: { hip: [-4, -82], ln: -6, hd: -4, hF: [16, -52], hB: [20, -6], fF: [34, 0], fB: [-38, 0], cl: 130, ca: -150, glow: 0.4 },
  jSYank: { hip: [-16, -78], ln: -18, hd: 8, hF: [6, 8], hB: [-8, 14], fF: [42, 0], fB: [-46, 0], glow: 0.8 },
  // ---- no ar ----
  jAirLashW: { hip: [0, -90], ln: -6, hd: 2, hF: [-4, -30], hB: [-18, 18], fF: [24, -30], fB: [-14, -14], cl: 60, ca: -150 },
  jAirLash: { hip: [0, -88], ln: 20, hd: 6, hF: [60, 6], hB: [-16, 24], fF: [20, -36], fB: [-22, -16], cl: 140, ca: 8 },
  jAirKickW: { hip: [0, -88], ln: 10, hd: 2, hF: [22, 12], hB: [-14, 20], fF: [26, -46], fB: [-6, -30] },
  jAirKick: { hip: [0, -88], ln: -18, hd: 4, hF: [16, 10], hB: [-20, 18], fF: [86, -24], fB: [-8, -36] },
  jAirWheel: { hip: [0, -90], ln: 10, hd: 2, hF: [20, 10], hB: [46, -14], fF: [20, -36], fB: [-12, -20], bl: 112, glow: 0.6 },
  jAirWheelEnd: { hip: [0, -90], ln: 28, hd: 8, hF: [18, 16], hB: [50, 20], fF: [22, -40], fB: [-16, -22], bl: 118, glow: 0.8 },
  jAirThrowW: { hip: [0, -90], ln: -10, hd: -4, hF: [-14, -24], hB: [-16, 16], fF: [22, -30], fB: [-14, -16], cl: 60, ca: -160, glow: 0.5 },
  jAirThrow: { hip: [0, -88], ln: 22, hd: 10, hF: [56, 26], hB: [-14, 24], fF: [22, -36], fB: [-10, -20], glow: 1 },
  jAirHookW: { hip: [0, -92], ln: -4, hd: -4, hF: [24, -40], hB: [-16, 16], fF: [22, -32], fB: [-12, -18], cl: 70, ca: -110 },
  jAirHook: { hip: [0, -88], ln: 18, hd: 12, hF: [40, 30], hB: [-12, 22], fF: [18, -38], fB: [-14, -22], cl: 136, ca: 74 },
  jPlungeW: { hip: [0, -92], ln: -6, hd: -8, hF: [20, -20], hB: [10, -52], fF: [24, -34], fB: [-16, -28], bl: 70, ba: -100, glow: 0.6 },
  jPlunge: { hip: [0, -96], ln: 8, hd: 12, hF: [22, 22], hB: [16, 30], fF: [12, -30], fB: [-12, -26], bl: 82, ba: 90, glow: 1 },
  jDiveKick: { hip: [0, -88], ln: -30, hd: 14, hF: [-4, -30], hB: [-20, -14], fF: [62, 10], fB: [-20, -40] },
  jRainW: { hip: [0, -92], ln: -4, hd: -10, hF: [20, 10], hB: [12, -58], fF: [24, -34], fB: [-16, -28], bl: 60, ba: -110, glow: 1 },
  jRain: { hip: [0, -96], ln: 12, hd: 16, hF: [20, 18], hB: [34, 40], fF: [26, -44], fB: [-18, -40], bl: 96, ba: 70, glow: 1 },
  // ---- supremo e cinemática ----
  jXSpin: { hip: [0, -84], ln: -4, hd: -10, hF: [14, -62], hB: [-12, 26], fF: [32, 0], fB: [-32, 0], cl: 150, glow: 1 },
  jXThrow: { hip: [16, -70], ln: 22, hd: -4, hF: [64, -8], hB: [-16, 30], fF: [58, 0], fB: [-44, 0], glow: 1 },
  jXHold: { hip: [-10, -76], ln: -10, hd: 6, hF: [40, -6], hB: [16, 4], fF: [40, 0], fB: [-44, 0], glow: 1 },
  jXHaul: { hip: [-22, -70], ln: -24, hd: 10, hF: [12, 10], hB: [-4, 16], fF: [46, 0], fB: [-54, 0], glow: 1 },
  jXOverhead: { hip: [-2, -86], ln: -8, hd: -12, hF: [16, -64], hB: [8, -56], fF: [34, 0], fB: [-36, 0], glow: 1 },
  jXSmash: { hip: [10, -58], ln: 34, hd: 6, hF: [50, 20], hB: [44, 24], fF: [54, 0], fB: [-48, 0], glow: 1 },
  jXRoar: { hip: [-4, -84], ln: -14, hd: -26, hF: [46, -40], hB: [-36, -30], fF: [40, 0], fB: [-40, 0], glow: 1 },
  jXBow: { hip: [-4, -78], ln: 20, hd: 16, hF: [30, 32], hB: [-6, 36], fF: [30, 0], fB: [-30, 0], glow: 0.3 },
}));

const IF_AIR = 'jFall';
const IF_SB_WHIRL = 3;       // bits dos dois acertos do giro (o puxão de quem está preso os dispensa)

const IF_FEET = [IF_LEG, ['kB', 'fB']];
const IF_REEL_GAP = 92, IF_REEL_V = 1500;   // o voo pela corrente para a esta distância do preso

Object.assign(MOVES.infernal, {
  // serra infernal: o gancho gira à frente como uma roda de fogo enquanto ele avança; o fim estica e arremessa
  SF: {
    name: 'Serra Infernal', s: 10, a: 23, r: 18, special: true, multi: true,
    desc: 'Serra de fogo que avança. Com alguém preso, voa pela corrente até ele.',
    script(M, F, O, f) { if (f === 1 && ifBound(F, O)) startMove(M, F, 'SFR', 0); },
    anim: [
      [0, 'ready'], [6, { p: 'jSSawW', gh: 0.3 }, 'o'], [10, { p: 'jSSaw', ca: 20, gh: 0.8 }, 'snap'], [14, { ca: 200 }, 'l'], [18, { ca: 380 }, 'l'],
      [22, { ca: 560 }, 'l'], [26, { ca: 740 }, 'l'], [29, { p: 'jSSawEnd', ca: 724, gh: 1 }, 'snap'], [36, { p: 'jSSawEnd', ca: 744, gh: 0.3 }],
      [51, { p: 'ready', gh: 0 }, 'sine'],
    ],
    vel: [[0, 0], [8, 200], [26, 230], [28, 0], [29, 520], [33, 0]],
    hits: [
      { f: 10, n: 2, seg: IF_HOOKC, pad: 20, dmg: 24, stun: 22, bstun: 10, kb: [90, 0], stop: 3, h: 'mid', fx: 'hell', sfx: 'chainHit' },
      { f: 18, n: 2, seg: IF_HOOKC, pad: 20, dmg: 24, stun: 22, bstun: 10, kb: [90, 0], stop: 3, h: 'mid', fx: 'hell', sfx: 'chainHit' },
      { f: 26, n: 2, seg: IF_HOOKC, pad: 20, dmg: 24, stun: 24, bstun: 10, kb: [70, 0], stop: 3, h: 'mid', fx: 'hell', sfx: 'chainHit' },
      { f: 29, n: 4, seg: IF_HOOK, pad: 18, dmg: 44, stun: 30, bstun: 14, kb: [820, -200], wb: true, stop: 8, h: 'mid', fx: 'hellBig', sfx: 'H', big: 1 },
    ],
    ev: [[8, 'sawWheel']],
    cancel: ['X'], cw: [29, 40],
  },
  // voo pela corrente: as mãos puxam, e quem anda é ele; os dois pés chegam primeiro. Gasta um elo
  SFR: {
    name: 'Voo pela Corrente', s: 10, a: 11, r: 15, special: true, hidden: true,
    anim: [
      [0, { p: 'jXHaul', cl: 90, ca: 0 }], [4, { p: 'jCVaultKickW', cl: 120, ca: 0, gh: 0.5 }, 'o'], [10, { p: 'jCFlyKick', cl: 60, ca: -6, bl: 0, gh: 1, glow: 1 }, 'snap'],
      [21, { p: 'jCFlyKick', cl: 60, ca: -6, bl: 0, gh: 0.6, glow: 1 }], [27, { p: 'jLand', gh: 0 }, 'o'], [36, 'ready', 'sine'],
    ],
    impulse: [[5, -300]],
    script(M, F, O, f) {
      if (f >= 5 && f <= 20 && O.hp > 0 && O.boundT > 0) chaseTo(F, O, IF_REEL_GAP, IF_REEL_V);
    },
    hits: [{ f: 10, n: 11, seg: IF_FEET, pad: 26, dmg: 48, perLink: 6, stun: 30, bstun: 14, kb: [420, 0], akb: [420, -320], stop: 8, h: 'mid', fx: 'hellBig', sfx: 'K', big: 1, ifSpend: true }],
    ev: [[5, 'ifReel']],
    cancel: ['L1', 'K', 'H', 'HF', 'HU', 'SB', 'X'], cw: [11, 30],
  },
  // pilar de correntes: os punhos batem no chão e as correntes sobem à frente (anti-aéreo; o 2º acerto prende)
  SU: {
    name: 'Pilar de Correntes', s: 8, a: 14, r: 20, special: true, multi: true,
    desc: 'Correntes sobem do chão à frente: pega quem pula e prende.',
    anim: [[0, 'ready'], [4, { p: 'jSPunchW', gh: 0.3 }, 'o'], [8, { p: 'jSPunch', gh: 0.6 }, 'snap'], [15, { p: 'jSPunch', hip: [6, -50] }], [22, { p: 'jSPunch', glow: 0.5 }], [42, { p: 'ready', glow: 0, gh: 0 }, 'sine']],
    inv: [1, 7],
    hits: [
      { f: 8, n: 6, box: [24, -360, 120, 360], dmg: 36, stun: 26, bstun: 12, kb: [40, -1000], akb: [40, -1000], stop: 5, h: 'mid', fx: 'hellChain', sfx: 'chainHit', chip: 3, jp: 0 },
      { f: 15, n: 7, box: [24, -420, 120, 420], dmg: 50, stun: 30, bstun: 14, kb: [180, -760], akb: [180, -760], stop: 8, h: 'mid', fx: 'hellBig', sfx: 'H', chip: 4, big: 1, bind: 150 },
    ],
    ev: [[8, 'chainPillar']],
    cancel: ['X'], cw: [15, 30],
  },
  // correntes do abismo: crava os punhos no chão, uma fenda de fogo corre e as correntes saem dela
  SD: {
    name: 'Correntes do Abismo', s: 16, a: 2, r: 24, special: true,
    desc: 'Fenda de fogo corre pelo chão e prende. Com alguém preso, crava quem está no ar e lança quem está no chão.',
    script(M, F, O, f) { if (f === 1 && ifBound(F, O)) startMove(M, F, 'SDR', 0); },
    anim: [[0, 'ready'], [8, { p: 'jSStompW', gh: 0.3 }, 'o'], [16, { p: 'jSStomp', gh: 0.8 }, 'snap'], [24, 'jSStomp'], [32, { p: 'jSStomp', hip: [0, -50], glow: 0.4 }, 'sine'], [42, { p: 'ready', glow: 0, gh: 0 }, 'sine']],
    proj: [[16, 'abyssCrack']],
    ev: [[16, 'groundSlam']],
    cancel: ['SB', 'X'], cw: [16, 40],
  },
  // âncora do abismo: os punhos cravam a corrente no chão e o preso vem junto, de onde estiver
  SDR: {
    name: 'Âncora do Abismo', s: 13, a: 3, r: 22, special: true, multi: true, hidden: true,
    anim: [[0, { p: 'jSStompW', cl: 60, ca: -60 }], [8, { p: 'jSStompW', hip: [-4, -96], glow: 1, gh: 0.3 }, 'o'], [13, { p: 'jSStomp', gh: 0.9 }, 'snap'], [20, 'jSStomp'], [28, { p: 'jSStomp', hip: [0, -50], glow: 0.4 }, 'sine'], [38, { p: 'ready', glow: 0, gh: 0 }, 'sine']],
    script(M, F, O, f) { if (f === 13) hellAnchor(M, F, O); },
    ev: [[13, 'groundSlam']],
    cancel: ['SB', 'L1', 'K', 'HU', 'X'], cw: [14, 36],
  },
  // puxão do grilhão: preso, o oponente é trazido de qualquer distância (não se bloqueia); solto, o gancho
  // gira em volta do carcereiro e puxa quem estiver perto, na frente ou atrás
  SB: {
    name: 'Puxão do Grilhão', s: 6, a: 9, r: 18, special: true, multi: true,
    desc: 'Traz quem está preso, sem bloqueio; elos e tensão aumentam o dano. Solto, o gancho gira e puxa quem está perto.',
    anim: [
      [0, 'ready'], [4, { p: 'jSYankW', gh: 0.3 }, 'o'], [7, { p: 'jSYankW', ca: -40, gh: 0.7 }, 'snap'], [10, { p: 'jSYankW', ca: 60, gh: 0.6 }, 'l'],
      [13, { p: 'jSYankW', ca: 200, gh: 0.5 }, 'l'], [16, { p: 'jSYank', gh: 0.8 }, 'snap'], [22, 'jSYank'], [33, { p: 'ready', gh: 0 }, 'sine'],
    ],
    vel: [[0, 0], [14, 0], [16, -260], [20, 0]],
    hits: [
      { f: 7, n: 4, seg: IF_HOOKC, pad: 20, dmg: 34, stun: 30, bstun: 12, kb: [0, 0], pullTo: 86, stop: 5, h: 'mid', fx: 'hellChain', sfx: 'chainHit' },
      { f: 12, n: 3, seg: IF_HOOKC, pad: 20, dmg: 30, stun: 26, bstun: 12, kb: [-300, 0], stop: 5, h: 'mid', fx: 'hellChain', sfx: 'chainHit' },
    ],
    ev: [[4, 'hookSpin']],
    script(M, F, O, f) {
      if (f === 7 && hellYank(M, F, O)) F.hitMask |= IF_SB_WHIRL;
    },
    // a corrente trouxe o oponente: emenda direto no golpe de chão
    cancel: ['L1', 'LF', 'K', 'KF', 'H', 'HF', 'HU', 'X'], cw: [9, 28],
  },

  // ---------- no ar ----------
  JL: {
    name: 'Açoite Aéreo', s: 5, a: 4, r: 11, air: true, landLag: 5,
    anim: [[0, IF_AIR], [3, 'jAirLashW', 'o'], [5, { p: 'jAirLash', gh: 0.4 }, 'snap'], [9, 'jAirLash'], [20, IF_AIR, 'sine']],
    hits: [{ f: 5, n: 4, seg: IF_HOOK, pad: 16, dmg: 34, stun: 18, kb: [200, -180], akb: [180, -360], stop: 4, h: 'high', fx: 'hellChain', sfx: 'chainHit' }],
    cancel: ['JK', 'JH', 'JS', 'JLD', 'JKD', 'JHD', 'JSD'], cw: [5, 16],
  },
  JK: {
    name: 'Bota Aérea', s: 6, a: 6, r: 12, air: true, landLag: 6,
    anim: [[0, IF_AIR], [4, 'jAirKickW', 'o'], [6, { p: 'jAirKick', gh: 0.5 }, 'snap'], [12, 'jAirKick'], [24, IF_AIR, 'sine']],
    hits: [{ f: 6, n: 6, seg: IF_LEG, pad: 20, dmg: 48, stun: 20, kb: [320, -120], akb: [280, -340], stop: 5, h: 'high', fx: 'hell', sfx: 'K' }],
    cancel: ['JH', 'JS', 'JHD', 'JSD'], cw: [6, 18],
  },
  // roda de ferro: a bola dá uma volta inteira diante do peito; o segundo acerto crava para baixo
  JH: {
    name: 'Roda de Ferro', s: 8, a: 12, r: 14, air: true, multi: true, landLag: 9,
    anim: [
      [0, IF_AIR], [5, { p: 'jAirWheel', ba: -150 }, 'o'], [8, { p: 'jAirWheel', ba: -60, gh: 0.8 }, 'snap'], [12, { p: 'jAirWheel', ba: 60, gh: 0.8 }, 'l'],
      [16, { p: 'jAirWheelEnd', ba: 150, gh: 0.8 }, 'l'], [20, { p: 'jAirWheelEnd', ba: 210, gh: 0.3 }, 'o'], [34, { p: IF_AIR, gh: 0 }, 'sine'],
    ],
    hits: [
      { f: 8, n: 4, seg: IF_BALLC, pad: 18, dmg: 30, stun: 20, kb: [200, -240], akb: [200, -300], stop: 4, h: 'high', fx: 'hell', sfx: 'K' },
      { f: 14, n: 5, seg: IF_BALL, pad: 20, dmg: 44, stun: 22, kb: [220, -200], akb: [150, 1000], gb: true, stop: 8, h: 'high', fx: 'hellBig', sfx: 'H', big: 1 },
    ],
    ev: [[8, 'chainTrail']],
    cancel: ['JS', 'JSD'], cw: [14, 24],
  },
  // gancho aéreo: sai em diagonal para baixo; se fisgar, arrasta e prende
  JS: {
    name: 'Gancho Aéreo', s: 8, a: 2, r: 18, air: true, special: true, landLag: 8,
    desc: 'Gancho em diagonal para baixo; se fisgar, arrasta e prende.',
    anim: [[0, IF_AIR], [5, { p: 'jAirThrowW', gh: 0.3 }, 'o'], [8, { p: 'jAirThrow', gh: 0.8 }, 'snap'], [12, 'jAirThrow'], [28, IF_AIR, 'sine']],
    proj: [[8, 'airHook']],
  },
  // gancho descendente: o gancho estala para baixo
  JLD: {
    name: 'Gancho Descendente', s: 5, a: 4, r: 11, air: true, landLag: 5,
    anim: [[0, IF_AIR], [3, 'jAirHookW', 'o'], [5, { p: 'jAirHook', gh: 0.5 }, 'snap'], [9, 'jAirHook'], [20, IF_AIR, 'sine']],
    hits: [{ f: 5, n: 4, seg: IF_HOOK, pad: 16, dmg: 36, stun: 18, kb: [150, -100], akb: [150, 320], stop: 4, h: 'high', fx: 'hellChain', sfx: 'chainHit' }],
    cancel: ['JK', 'JH', 'JS', 'JKD', 'JHD', 'JSD'], cw: [5, 16],
  },
  // queda da bola de ferro: desce com a bola por baixo; no chão, uma onda de fogo corre para os dois lados
  JHD: {
    name: 'Queda da Bola de Ferro', s: 9, a: 14, r: 12, air: true, landEnds: true, landLag: 12,
    anim: [[0, IF_AIR], [6, { p: 'jPlungeW', gh: 0.4 }, 'o'], [9, { p: 'jPlunge', gh: 1 }, 'snap'], [23, { p: 'jPlunge', gh: 0.5 }], [35, { p: IF_AIR, gh: 0 }, 'sine']],
    impulse: [[9, 1650, 120]],
    hits: [{ f: 9, n: 14, seg: [IF_BALL, IF_LEG], pad: 22, dmg: 62, stun: 24, bstun: 16, kb: [200, -300], akb: [120, 1100], gb: true, stop: 7, h: 'high', fx: 'hellBig', sfx: 'H', big: 1 }],
    ev: [[9, 'chainTrail']],
    onLand(M, F, O) { spawnProjectile(M, F, O, 'hellShock', { side: 1 }); spawnProjectile(M, F, O, 'hellShock', { side: -1 }); },
  },
  // pisão infernal: mergulho em diagonal que quica no alvo e devolve o carcereiro ao ar
  JKD: {
    name: 'Pisão Infernal', s: 6, a: 16, r: 10, air: true, landEnds: true, landLag: 8,
    anim: [[0, IF_AIR], [4, { p: 'jTuck' }, 'o'], [6, { p: 'jDiveKick', gh: 0.7 }, 'snap'], [22, { p: 'jDiveKick', gh: 0.4 }], [32, IF_AIR, 'sine']],
    impulse: [[6, 1150, 860]],
    hitBounce: [240, 780],
    hits: [{ f: 6, n: 16, seg: IF_LEG, pad: 22, dmg: 48, stun: 22, bstun: 14, kb: [300, -160], akb: [260, 600], stop: 5, h: 'high', fx: 'hell', sfx: 'K' }],
  },
  // brasas do abismo: a bola despeja três gotas de ferro em brasa em leque; o tranco devolve o carcereiro para cima
  JSD: {
    name: 'Brasas do Abismo', s: 8, a: 2, r: 18, air: true, special: true, landLag: 8,
    desc: 'Três gotas de ferro em brasa caem em leque; o tranco o devolve para o alto.',
    anim: [[0, IF_AIR], [5, { p: 'jRainW', gh: 0.3 }, 'o'], [8, { p: 'jRain', gh: 0.8 }, 'snap'], [14, 'jRain'], [28, IF_AIR, 'sine']],
    impulse: [[8, -760, 0]],
    proj: [[8, 'emberRain', { k: -1 }], [8, 'emberRain', { k: 0 }], [8, 'emberRain', { k: 1 }]],
    ev: [[8, 'emberPour']],
  },

  // ---------- supremo ----------
  // o gancho gira por cima da cabeça cada vez mais rápido e é arremessado do outro lado da arena
  X: {
    name: 'Condenação Eterna', super: true, special: true, freeze: 44,
    desc: 'O gancho cruza a arena; quem for fisgado apanha até o inferno abrir. Com alguém preso não erra, e cada elo pesa mais.',
    s: 46, a: 2, r: 34,
    anim: [
      [0, 'ready'], [6, { p: 'jSYankW', ca: -150 }, 'o'], [14, { p: 'jXSpin', ca: -150 }, 'o'], [22, { p: 'jXSpin', ca: 180 }, 'l'],
      [30, { p: 'jXSpin', ca: 510 }, 'l'], [38, { p: 'jXSpin', ca: 840 }, 'l'], [43, { p: 'jXSpin', ca: 990 }, 'o'],
      [46, { p: 'jXThrow', gh: 1 }, 'snap'], [60, { p: 'jXThrow', gh: 0.3 }], [82, { p: 'ready', gh: 0 }, 'sine'],
    ],
    proj: [[46, 'damnHook']],
    ev: [[6, 'ifX'], [46, 'ifThrowX']],
  },
});

// ---------- projéteis ----------
// gancho aéreo: desce em diagonal preso à corrente e volta; se fisgar, arrasta e prende
PROJ.airHook = {
  life: 28, hits: 1, noReflect: true,
  hit: { dmg: 30, stun: 30, bstun: 11, kb: [0, 0], akb: [0, -260], pullTo: 110, stop: 6, h: 'high', fx: 'hellChain', sfx: 'chainHit', chip: 3, g: 10, bind: 150 },
  init(M, P, F) { P.x = F.x + F.face * 56; P.y = F.y - 96; P.vx = F.face * 1100; P.vy = 940; },
  step(M, P) {
    if (P.t <= 12 && P.y < -10) { P.x += P.vx * DT; P.y += P.vy * DT; return; }
    const F = M.fighters[P.owner];
    P.vx = 0; P.vy = 0;
    P.x += (F.x + F.face * 30 - P.x) * 0.34;
    P.y += (F.y - 110 - P.y) * 0.34;
    if (Math.hypot(P.x - F.x - F.face * 30, P.y - F.y + 110) < 26) killProj(M, P, 'back');
  },
  active(P) { return P.t <= 12 && P.y < -10; },
  box(P) { return [P.x - 24, P.y - 30, 48, 60]; },
};
// fenda do abismo: corre rente ao chão; onde encontra o oponente as correntes saem e o lançam, presas
PROJ.abyssCrack = {
  life: 34, hits: 1, noClash: true, noReflect: true,
  hit: { dmg: 46, stun: 34, bstun: 14, kb: [60, -900], akb: [60, -820], stop: 8, h: 'mid', fx: 'abyssChains', sfx: 'chainHit', chip: 5, g: 16, big: 1, bind: 150, jp: 0 },
  init(M, P, F) { P.face = F.face; P.x = F.x + F.face * 60; P.y = 0; P.vx = F.face * 760; },
  box(P) { return [P.x - 40, -70, 80, 70]; },
};
// onda de fogo no chão quando a bola de ferro cai (uma para cada lado)
PROJ.hellShock = {
  life: 16, hits: 1, noClash: true, noReflect: true,
  hit: { dmg: 26, stun: 18, bstun: 10, kb: [320, -420], stop: 4, h: 'low', fx: 'hell', sfx: 'fire', chip: 3 },
  init(M, P, F, O, o) { P.face = o.side || 1; P.x = F.x; P.y = 0; },
  box(P) { const r = 50 + P.t * 13; return P.face > 0 ? [P.x, -80, r, 80] : [P.x - r, -80, r, 80]; },
};
// brasas do abismo: três gotas de ferro em brasa em leque (k = -1, 0, 1)
PROJ.emberRain = {
  life: 40, hits: 1,
  hit: { dmg: 22, stun: 16, bstun: 10, kb: [120, 0], akb: [100, 600], stop: 4, h: 'high', fx: 'hell', sfx: 'fire', chip: 3, g: 8 },
  init(M, P, F, O, o) {
    const k = o.k || 0;
    P.x = F.x + F.face * (20 + k * 18); P.y = F.y - 60;
    P.vx = F.face * (120 + k * 300); P.vy = 980 - Math.abs(k) * 120;
  },
  step(M, P) { P.x += P.vx * DT; P.y += P.vy * DT; if (P.y >= -6) killProj(M, P, 'ground'); },
  box(P) { return [P.x - 22, P.y - 26, 44, 52]; },
};
// gancho da Condenação: cruza a arena preso à corrente; quem for fisgado entra na cinemática
PROJ.damnHook = {
  life: 36, hits: 1, noReflect: true, noClash: true,
  hit: { dmg: 40, stun: 40, bstun: 26, kb: [100, -200], stop: 10, h: 'mid', fx: 'hellHuge', sfx: 'chainHit', chip: 30, g: 60, big: 2, cine: 'eternalDamnation' },
  init(M, P, F) { P.x = F.x + F.face * 80; P.y = F.y - 116; P.vx = F.face * 1700; },
  step(M, P) {
    const F = M.fighters[P.owner];
    if (P.t <= 22) {
      P.x += P.vx * DT;
      // com alguém preso, o gancho corre pela corrente até ele, na altura que for
      const O = M.fighters[1 - P.owner];
      if (ifBound(F, O)) P.y += (O.y - 110 - P.y) * 0.4;
      return;
    }
    P.vx = 0;
    P.x += (F.x + F.face * 40 - P.x) * 0.3;
  },
  active(P) { return P.t <= 22; },
  box(P) { return [P.x - 60, P.y - 110, 120, 220]; },
};

// ---------- cinemática do supremo ----------
// preso pelas correntes que saem do chão: braços puxados para baixo, joelhos dobrados, lutando
const IF_CHAINED = { p: 'stand', hip: [0, -80], ln: 16, hd: 20, hF: [26, 50], hB: [-20, 52], fF: [16, 0], fB: [-16, 0] };
const IF_CHAINED2 = { p: 'stand', hip: [-2, -82], ln: 8, hd: 6, hF: [30, 46], hB: [-24, 48], fF: [18, -2], fB: [-14, 0] };
Object.assign(GENERIC_ANIMS, {
  // na ponta da corrente: o gancho no peito, as mãos tentando soltar, as pernas penduradas
  ifHeld: {
    k: [[0, { p: 'hit', hip: [0, -84], ln: 18, hd: 16, hF: [34, -18], hB: [24, -8], fF: [10, -8], fB: [-22, -4] }],
      [10, { p: 'hit', hip: [-2, -84], ln: 10, hd: 10, hF: [30, -26], hB: [20, -18], fF: [18, -14], fB: [-26, -10] }, 'sine'],
      [20, { p: 'hit', hip: [0, -84], ln: 18, hd: 16, hF: [34, -18], hB: [24, -8], fF: [10, -8], fB: [-22, -4] }, 'sine']],
    blend: 2, loop: true, len: 20,
  },
  // arrancado pelas canelas: de costas, sendo arrastado
  ifHeldLow: {
    k: [[0, { p: 'lie', hip: [0, -22], hF: [-30, 22], hB: [-44, 14], fF: [70, -12], fB: [56, -24] }],
      [14, { p: 'lie', hip: [0, -26], hF: [-36, 12], hB: [-50, 8], fF: [74, -22], fB: [54, -18] }, 'sine']],
    blend: 2,
  },
  cineChained: {
    k: [[0, { p: 'hit', ln: -18, hd: -14 }], [8, IF_CHAINED, 'o'], [20, IF_CHAINED2, 'sine'], [32, IF_CHAINED, 'sine'], [44, IF_CHAINED2, 'sine'],
      [56, IF_CHAINED, 'sine'], [68, IF_CHAINED2, 'sine'], [80, IF_CHAINED, 'sine']],
    blend: 3,
  },
  // cada açoite sacode o corpo preso, que volta à posição acorrentada
  cineChainJolt: {
    k: [[0, Object.assign({}, IF_CHAINED, { hip: [-10, -80], ln: -26, hd: -28 })], [3, Object.assign({}, IF_CHAINED, { hip: [-12, -80], ln: -32, hd: -30 })], [10, IF_CHAINED, 'sine']],
    blend: 1,
  },
});

CHAR_DEFS.infernal.anims['cine.eternalDamnation'] = {
  k: [
    // segura a corrente esticada enquanto as correntes do chão prendem o oponente
    [0, { p: 'jXThrow', glow: 1 }], [8, { p: 'jXHold', glow: 1 }, 'o'], [22, { p: 'jXHold', glow: 1, hd: 10 }, 'sine'],
    // arrasta o oponente até ele
    [26, { p: 'jXHaul', glow: 1, gh: 0.6 }, 'o'], [36, { p: 'jXHaul', hip: [-24, -66], glow: 1 }],
    // quatro açoites: gancho, bola, X e a bola do alto
    [40, { p: 'jLashW', glow: 1 }, 'o'], [46, { p: 'jLash', cl: 120, glow: 1, gh: 1 }, 'snap'],
    [50, { p: 'jBallW', bl: 50, glow: 1 }, 'o'], [56, { p: 'jBall', bl: 84, glow: 1, gh: 1 }, 'snap'],
    [60, { p: 'jCrossW', glow: 1 }, 'o'], [66, { p: 'jCross', cl: 110, bl: 90, glow: 1, gh: 1 }, 'snap'],
    [70, { p: 'jSlamW', glow: 1 }, 'o'], [78, { p: 'jSlam', bl: 96, glow: 1, gh: 1 }, 'snap'],
    // enrola a corrente nele e o gira por cima da cabeça: bate atrás e bate na frente
    [84, { p: 'jXHold', glow: 1 }, 'o'], [94, { p: 'jXOverhead', glow: 1, turn: 0.5 }, 'o'], [104, { p: 'jXSmash', glow: 1, turn: 1, gh: 1 }, 'snap'],
    [110, { p: 'jXHold', glow: 1, turn: 1 }, 'o'], [116, { p: 'jXOverhead', glow: 1, turn: 1.5 }, 'o'], [124, { p: 'jXSmash', glow: 1, turn: 2, gh: 1 }, 'snap'],
    // o portão do inferno se abre embaixo dele: o carcereiro ruge
    [132, { p: 'jXRoar', glow: 1, turn: 2, gh: 0 }, 'o'], [150, { p: 'jXRoar', glow: 1, turn: 2, hd: -32 }, 'sine'],
    [156, { p: 'jXBow', glow: 0.6, turn: 2 }, 'o'], [172, { p: 'jXBow', glow: 0.3, turn: 2 }],
  ],
  blend: 2,
};

CINE.eternalDamnation = {
  len: 172, aAnim: 'cine.eternalDamnation',
  vAnim: [[0, 'cineHit'], [8, 'cineChained'], [46, 'cineChainJolt'], [56, 'cineChainJolt'], [66, 'cineChainJolt'], [78, 'cineChainJolt'], [86, 'cineSpin'], [126, 'cineHeld']],
  setup(M, A, D) {
    // os elos já forjados entram na conta: mais ferro, mais dano
    const n = ifBound(A, D) ? ifLinks(D) : 0;
    if (n) { D.hp = Math.max(1, D.hp - IF_X_LINK * n); D.comboDmg += IF_X_LINK * n; }
    D.boundT = 0; D.ifLinks = 0; A.ifStrain = 0;
    emit(M, 'cinefx', A, { name: 'ifXLinks', o: { n }, target: D.slot, f: 0 });
    const f = A.face, lim = ARENA.half - ARENA.wallPad - 70;
    const ax = clamp(A.x, -lim + 160, lim - 160);
    const near = ax + f * 118, behind = ax - f * 150, front = ax + f * 160;
    return {
      // o oponente é preso onde foi fisgado, arrastado até o carcereiro, açoitado, girado por cima
      // da cabeça (bate atrás e na frente) e fica caído sobre o portão do inferno
      v: [[0, D.x, D.y], [10, D.x, -24, 'o'], [24, D.x, -30], [36, near, -36, 'i2'], [46, near, -36], [49, near + f * 14, -40, 'o'], [56, near + f * 6, -36],
        [59, near + f * 18, -40, 'o'], [66, near + f * 8, -36], [69, near + f * 24, -44, 'o'], [78, near + f * 12, -36], [81, near + f * 30, -50, 'o'],
        [86, near, -60, 'sine'], [96, ax + f * 20, -300, 'o'], [104, behind, -10, 'i2'], [108, behind, -24, 'o'], [116, ax - f * 10, -310, 'o'],
        [124, front, -10, 'i2'], [128, front, -16, 'o'], [172, front, -16]],
      // o carcereiro fica plantado (recua um passo para arrastar)
      a: [[0, ax, 0], [26, ax, 0], [36, ax - f * 22, 0, 'o'], [84, ax - f * 14, 0], [172, ax - f * 14, 0]],
    };
  },
  events: [
    [2, 'ifChainsErupt'], [10, 'dmg', { dmg: 14, fx: 'hellChain', sfx: 'chainHit' }], [26, 'ifHaul'],
    [36, 'dmg', { dmg: 16, fx: 'hell', sfx: 'chainHit' }],
    [46, 'dmg', { dmg: 16, fx: 'hellChain', sfx: 'chainHit' }], [56, 'dmg', { dmg: 16, fx: 'hell', sfx: 'K' }],
    [66, 'dmg', { dmg: 22, fx: 'hellBig', sfx: 'H' }], [78, 'dmg', { dmg: 28, fx: 'hellBig', sfx: 'H', big: 1 }],
    [86, 'ifWrap'], [104, 'ifSlam'], [104, 'dmg', { dmg: 26, fx: 'hellBig', sfx: 'H', big: 1 }],
    [124, 'ifSlam'], [124, 'dmg', { dmg: 30, fx: 'hellBig', sfx: 'H', big: 1 }], [132, 'ifHellGate'], [146, 'ifGateRise'], [152, 'ifGateBlast'],
  ],
  final: { f: 152, hit: { dmg: 100, stun: 44, kb: [520, -980], stop: 18, h: 'mid', fx: 'hellHuge', sfx: 'hellGate', big: 2 } },
  cam: [[0, 'victim', 1.1], [22, 'mid', 1.05], [40, 'mid', 1.15], [84, 'mid', 0.95], [126, 'mid', 1.0], [132, 'victim', 1.15], [150, 'victim', 0.9], [160, 'mid', 1.0]],
};

// ---------- entrada e vitória ----------
CHAR_DEFS.infernal.anims.intro = {
  k: [
    [0, { p: 'jXBow', hd: 26 }], [26, { p: 'jXBow', hd: 20 }, 'sine'], [40, { p: 'jSYankW', glow: 0.6 }, 'o'], [52, { p: 'jSYankW', ca: 200, glow: 0.8 }, 'l'],
    [62, { p: 'jSlamW', glow: 0.8 }, 'o'], [68, { p: 'jSlam', glow: 1 }, 'snap'], [90, { p: 'jSlam', glow: 0.4 }], [110, { p: 'ready', glow: 0 }, 'sine'],
  ],
  blend: 2,
};
CHAR_DEFS.infernal.anims.victory = {
  k: [[0, 'ready'], [10, 'jSPunchW', 'o'], [16, { p: 'jXRoar', glow: 0.8 }, 'snap'], [40, { p: 'jXRoar', glow: 0.6, hd: -30 }, 'sine'], [64, { p: 'jXBow', glow: 0.2 }, 'sine'], [100, { p: 'jXBow', hd: 24, glow: 0 }]],
  blend: 3,
};

// a IA usa o pilar como anti-aéreo, o puxão para sair de pressão e as correntes do abismo de longe;
// com o oponente preso, puxa e emenda
// aiHook: fisga de meia distância; com alguém preso, escolhe o uso da corrente pela distância, pelos elos e pela tensão
const IF_AI_HOOK_MIN = 170, IF_AI_HOOK_MAX = 345;
Object.assign(AI_DATA.infernal, {
  aiHook(AI, M, F, O, dist) {
    const cfg = AI.cfg, R = () => aiRand(AI);
    if (!ifBound(F, O)) {
      if (dist >= IF_AI_HOOK_MIN && dist <= IF_AI_HOOK_MAX && O.st !== 'attack' && R() < 0.004 + cfg.zone * 0.012) return aiPress(AI, F, 'SN');
      return undefined;
    }
    const n = ifLinks(O), hot = n >= IF_HOT_LINKS || ifStrain(F) >= IF_HOT_STRAIN;
    if (O.y < -120 && R() < 0.03) return aiPress(AI, F, 'SD');
    if (dist > 130 && hot && R() < 0.05) return aiStartCombo(AI, M, F, O, aiRoute(AI, F, AI_DATA.infernal.yank));
    if (dist > 150 && n >= 2 && R() < 0.03) return aiPress(AI, F, 'SF');
    return undefined;
  },
  far: ['SN', 'SD'], mid: ['SN', 'HF', 'SF', 'SD'], antiAir: ['SU', 'HU', 'LU'], counter: 'SB',
  combos: AI_DATA.infernal.combos.concat([['L1', 'L2', 'SU'], ['K', 'SF'], ['L1', 'L2', 'SF']]),
  punish: AI_DATA.infernal.punish.concat([['L1', 'L2', 'SF']]),
  yank: [['SB', 'L1', 'L2', 'LC'], ['SB', 'K', 'KC'], ['SB', 'L1', 'L2', 'HU', 'J', 'JL', 'JK', 'JH'], ['SB', 'HF'], ['SF', 'L1', 'L2', 'LC'], ['SF', 'K', 'KC'], ['SD', 'SB']],
});
