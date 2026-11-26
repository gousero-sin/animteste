// Crown — golpes por direção e IA. Com leve é a telecinese curta: o tentáculo avança, sobe, corre rente ao chão e puxa. Com
// pesado: Deixar Sair (a mão baixa que também solta a ave de propósito, se houver emoção) e a asa que dá a volta. Com chute é o
// corpo: a voadora em que a capa empurra, o crescente, o coice girando.
'use strict';

Object.assign(CHAR_DEFS.crown.poses, crwPoses({
  // passo: desliza e a palma empurra
  crwStepW: { hip: [-14, -80], ln: -6, hd: 2, hF: [10, -24], hB: [-6, 8], fF: [34, 0], fB: [-46, 0], pl: 40, pa: 160, aux: 3 },
  crwStep: { hip: [18, -74], ln: 20, hd: -6, hF: [58, -14], hB: [-24, 14], fF: [64, 0], fB: [-44, 0], pl: 70, pa: 2, aux: 3, glow: 0.5 },
  // sobe pela frente com o tentáculo
  crwUpW: { hip: [-4, -66], ln: 18, hd: 2, hF: [28, 18], hB: [0, 20], fF: [40, 0], fB: [-38, 0], pl: 50, pa: 70, aux: 1 },
  crwUpMid: { hip: [6, -80], ln: 6, hd: -8, hF: [48, -18], hB: [-14, 16], fF: [44, 0], fB: [-38, 0], pl: 92, pa: -30, aux: 1, glow: 0.5 },
  crwUpHigh: { hip: [8, -86], ln: -6, hd: -16, hF: [32, -50], hB: [-16, 12], fF: [42, 0], fB: [-34, 0], pl: 118, pa: -78, aux: 1, glow: 0.6 },
  // o tentáculo rasteiro
  crwLowW: { hip: [-8, -60], ln: 20, hd: 4, hF: [18, 16], hB: [-2, 24], fF: [40, 0], fB: [-44, 0], pl: 40, pa: 120, aux: 1 },
  crwLow: { hip: [10, -50], ln: 32, hd: -6, hF: [54, 22], hB: [-6, 26], fF: [58, 0], fB: [-52, 0], pl: 100, pa: 20, aux: 1, glow: 0.4 },
  // puxão: pega à frente e o corpo recua, trazendo o oponente
  crwPullW: { hip: [-4, -84], ln: -6, hd: 0, hF: [26, -36], hB: [6, 4], fF: [36, 0], fB: [-36, 0], pl: 42, pa: -30, aux: 1 },
  crwPull: { hip: [-6, -80], ln: 6, hd: -4, hF: [54, -20], hB: [-12, 10], fF: [36, 0], fB: [-44, 0], pl: 104, pa: -2, aux: 1, glow: 0.5 },
  crwPullBack: { hip: [-24, -84], ln: -14, hd: 6, hF: [22, -28], hB: [-22, 4], fF: [20, -10], fB: [-44, -8], pl: 62, pa: -6, aux: 1, glow: 0.3 },
  // Deixar Sair: se ajoelha, abre a capa com a mão no chão, e a ave sai das costas
  crwLetW: { hip: [-6, -78], ln: 6, hd: 10, hF: [28, -8], hB: [-14, 8], fF: [34, 0], fB: [-40, 0], pl: 18, pa: -70, aux: 3, glow: 0.6 },
  crwLet: { hip: [10, -46], ln: 34, hd: 12, hF: [46, 34], hB: [-34, 14], fF: [46, 0], fB: [-36, 0], pl: 62, pa: 46, aux: 3, glow: 1 },
  crwLetUp: { hip: [2, -64], ln: 14, hd: 2, hF: [44, 8], hB: [-30, 2], fF: [42, 0], fB: [-38, 0], pl: 30, pa: 0, aux: 3, glow: 0.5 },
  // asa que dá a volta: a lâmina de penas passa por cima dela, de trás para a frente
  crwArcW: { hip: [-12, -80], ln: -10, hd: 6, hF: [-28, -16], hB: [16, 4], fF: [34, 0], fB: [-48, 0], pl: 92, pa: 176, aux: 2, glow: 0.5 },
  crwArcTop: { hip: [0, -86], ln: -6, hd: -8, hF: [6, -58], hB: [2, 10], fF: [34, 0], fB: [-40, 0], pl: 128, pa: -92, aux: 2, glow: 0.8 },
  crwArc: { hip: [22, -74], ln: 22, hd: -4, hF: [58, -12], hB: [-26, 14], fF: [62, 0], fB: [-46, 0], pl: 150, pa: 2, aux: 2, glow: 1 },
  // voadora: a capa empurra e ela chega de perna esticada
  crwFlyW: { hip: [-10, -76], ln: 10, hd: 0, hF: [-22, 4], hB: [-42, 8], fF: [30, -8], fB: [-40, 0], glow: 0.4 },
  crwFlyPre: { hip: [-6, -60], ln: 20, hd: 8, hF: [10, 18], hB: [-30, 16], fF: [30, 0], fB: [-38, 0], sq: 0.94 },
  crwFly: { hip: [18, -92], ln: -22, hd: 12, hF: [-30, -2], hB: [-44, -8], fF: [112, -72], fB: [-24, -22], glow: 0.7 },
  // crescente que lança
  crwCrescW: { hip: [-4, -62], ln: 22, hd: 6, hF: [32, 8], hB: [-18, 20], fF: [38, 0], fB: [-38, 0], sq: 0.94 },
  crwCrescTop: { hip: [2, -95], ln: -36, hd: -16, hF: [12, -26], hB: [-40, -16], fF: [24, -138], fB: [-10, -4], glow: 0.4 },
  crwCresc: { hip: [6, -90], ln: -26, hd: -10, hF: [24, -22], hB: [-30, -8], fF: [72, -116], fB: [-10, -8], glow: 0.5 },
  // coice girando: dá as costas, a capa abre
  crwHeel: { hip: [6, -86], ln: 26, hd: 12, hF: [20, -6], hB: [-6, 20], fF: [24, 0], fB: [-104, -82], glow: 0.3 },
  crwChamber: { hip: [-4, -87], ln: -6, hd: 2, hF: [30, -16], hB: [-12, 12], fF: [30, -48], fB: [-10, 0] },
}));

Object.assign(MOVES.crown, {
  LF: {
    name: 'Palma que Empurra', s: 7, a: 3, r: 13,
    anim: [[0, 'ready'], [4, 'crwStepW', 'o'], [7, { p: 'crwStep', gh: 0.7 }, 'snap'], [10, { p: 'crwStep', gh: 0.3 }], [16, { p: 'crwStep', hip: [12, -76], pl: 40, gh: 0 }, 'o'], [23, 'ready', 'sine']],
    vel: [[0, 0], [4, 520], [9, 180], [12, 0]],
    hits: [{ f: 7, n: 3, seg: CRW_REACH, pad: 24, dmg: 36, stun: 19, bstun: 11, kb: [230, 0], stop: 4, h: 'mid', fx: 'crwClaw', sfx: 'crwFlick', tk: true }],
    ev: [[4, 'crwDust'], [5, 'crwWhisk']],
  },
  LU: {
    name: 'Fio que Sobe', s: 6, a: 4, r: 14,
    anim: [[0, 'ready'], [3, 'crwUpW', 'o'], [6, { p: 'crwUpMid', gh: 0.7 }, 'snap'], [9, { p: 'crwUpHigh', gh: 0.6 }], [14, { p: 'crwUpHigh', gh: 0 }], [24, 'ready', 'sine']],
    vel: [[0, 0], [3, 150], [7, 0]],
    hits: [{ f: 6, n: 4, seg: CRW_REACH, pad: 26, dmg: 36, stun: 22, bstun: 11, kb: [60, -560], akb: [60, -660], stop: 4, h: 'high', fx: 'crwClaw', sfx: 'crwSnare', tk: true }],
    ev: [[3, 'crwWhisk']],
  },
  LD: {
    name: 'Fio Rasteiro', s: 6, a: 3, r: 13,
    anim: [[0, 'ready'], [3, 'crwLowW', 'o'], [6, { p: 'crwLow', gh: 0.7 }, 'snap'], [9, 'crwLow'], [15, { p: 'crwLowW', pl: 50, pa: 60 }, 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 200], [7, 0]],
    hits: [{ f: 6, n: 3, seg: CRW_REACH, pad: 22, dmg: 34, stun: 18, bstun: 11, kb: [150, 0], stop: 4, h: 'low', fx: 'crwClaw', sfx: 'crwFlick', tk: true }],
    ev: [[6, 'crwDust']],
  },
  LB: {
    name: 'Puxão de Sombra', s: 6, a: 4, r: 14,
    anim: [[0, 'ready'], [3, 'crwPullW', 'o'], [6, { p: 'crwPull', gh: 0.8 }, 'snap'], [10, { p: 'crwPull', gh: 0.3 }], [15, { p: 'crwPullBack', gh: 0.2 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [8, -40], [11, -260], [15, -100], [18, 0]],
    hits: [{ f: 6, n: 4, seg: CRW_REACH, pad: 24, dmg: 34, stun: 20, bstun: 12, kb: [0, 0], pullTo: 92, stop: 4, h: 'high', fx: 'crwClaw', sfx: 'crwSnare', tk: true }],
    ev: [[3, 'crwWhisk']],
  },
  // a mão vai ao chão e varre; com 40 ou mais de emoção, a capa abre e a ave sai dela de propósito
  HD: {
    name: 'Deixar Sair', desc: 'Varre embaixo; com 40 de emoção ou mais, solta a ave de propósito, sem ficar vazia.', s: 14, a: 4, r: 22, special: false,
    anim: [[0, 'ready'], [8, 'crwLetW', 'o'], [14, { p: 'crwLet', gh: 0.5 }, 'snap'], [20, { p: 'crwLet', gh: 0.2 }], [30, 'crwLetUp', 'sine'], [40, 'ready', 'sine']],
    vel: [[0, 0], [8, 90], [14, 0]],
    hits: [{ f: 14, n: 4, seg: [CRW_REACH, CRW_LEG], pad: 22, dmg: 58, stun: 24, bstun: 14, kb: [260, -300], kd: true, stop: 7, h: 'low', fx: 'crwClawBig', sfx: 'crwFist', big: 1, g: 26, tk: true }],
    script(M, F, O, f) {
      if (f === 14 && F.crwE >= CRW_SOUL_MIN && !(F.crwSoulT > 0)) crwSoulOut(M, F, O, Math.round(CRW_SOUL_BASE + F.crwE * CRW_SOUL_PER_E), false);
    },
    ev: [[6, 'crwGather'], [14, 'crwFloorFx']],
    cancel: ['S', 'X'], cw: [14, 28],
  },
  HB: {
    name: 'Asa que Dá a Volta', s: 14, a: 4, r: 20,
    anim: [[0, 'ready'], [5, { p: 'crwArcW', turn: 0.6 }, 'o'], [10, { p: 'crwArcTop', turn: 1.4, gh: 0.7 }, 'sine'], [14, { p: 'crwArc', turn: 2, gh: 1 }, 'snap'], [18, { p: 'crwArc', turn: 2, pa: 18, gh: 0.3 }, 'o'], [28, { p: 'crwArc', pl: 70, pa: 40, turn: 2, gh: 0 }, 'sine'], [38, { p: 'ready', turn: 2 }, 'sine']],
    vel: [[0, 0], [8, 160], [15, 0]],
    hits: [{ f: 14, n: 4, seg: CRW_REACH, pad: 26, dmg: 70, stun: 26, bstun: 15, kb: [640, -120], wb: true, stop: 7, h: 'high', fx: 'crwWingBig', sfx: 'crwWingB', big: 1, g: 28, tk: true }],
    ev: [[6, 'crwCapeFlare'], [10, 'crwWingFx']],
    cancel: ['S', 'X'], cw: [14, 26],
  },
  KF: {
    name: 'Voadora do Manto', s: 9, a: 4, r: 15,
    anim: [[0, 'ready'], [3, 'crwFlyPre', 'o'], [6, 'crwFlyW', 'sine'], [9, { p: 'crwFly', gh: 0.9 }, 'snap'], [13, { p: 'crwFly', fF: [118, -60], gh: 0.3 }, 'o'], [20, 'crwKickEnd', 'sine'], [28, 'ready', 'sine']],
    vel: [[0, 0], [5, 620], [10, 240], [13, 0]],
    hits: [{ f: 9, n: 4, seg: CRW_LEG, pad: 22, dmg: 54, stun: 20, bstun: 13, kb: [300, 0], stop: 6, h: 'mid', fx: 'crwFoot', sfx: 'crwKickS' }],
    ev: [[5, 'crwCapeFlare'], [9, 'crwCapeSnap']],
  },
  KU: {
    name: 'Crescente Sombrio', s: 8, a: 5, r: 18,
    anim: [[0, 'ready'], [4, 'crwCrescW', 'o'], [8, { p: 'crwCresc', gh: 0.8 }, 'snap'], [12, { p: 'crwCrescTop', gh: 0.5 }, 'o'], [20, 'crwKickEnd', 'sine'], [31, 'ready', 'sine']],
    vel: [[0, 0], [4, 170], [8, 0]],
    jc: true,
    hits: [{ f: 8, n: 5, seg: CRW_LEG, pad: 24, dmg: 50, stun: 28, bstun: 12, kb: [70, -720], akb: [70, -760], stop: 5, h: 'mid', fx: 'crwFoot', sfx: 'crwKickS' }],
    ev: [[8, 'crwCapeSnap']],
  },
  KB: {
    name: 'Coice de Capa', s: 9, a: 5, r: 18,
    anim: [[0, 'ready'], [5, { p: 'crwChamber', turn: 0.5 }, 'i2'], [9, { p: 'crwHeel', turn: 1, gh: 0.7 }, 'snap'], [14, { p: 'crwHeel', turn: 1.15, gh: 0.3 }], [21, { p: 'ready', turn: 2, gh: 0 }, 'o'], [32, { p: 'ready', turn: 2 }]],
    hits: [{ f: 9, n: 5, seg: CRW_HEEL, pad: 24, dmg: 52, stun: 24, bstun: 15, kb: [0, 0], pullTo: 86, stop: 6, h: 'high', fx: 'crwFoot', sfx: 'crwKickS' }],
    ev: [[9, 'crwCapeSnap']],
  },
});

// IA: à distância agarra e arremessa; recolhe quando a emoção está alta e o oponente longe; deixa a ave sair quando dá; no ar
// mergulha; colada na parede, atravessa a sombra
function crwAiHook(AI, M, F, O, dist) {
  if (F.crwE === undefined) return undefined;
  const R = () => aiRand(AI);
  // quem está preso leva o golpe: não fica parada olhando
  if (O.crwHeldT > 0 && CRW_FREE_ST.has(F.st) && dist < 240) return aiPress(AI, F, R() < 0.5 ? 'L1' : 'K');
  if (!CRW_FREE_ST.has(F.st)) return undefined;
  const hollow = F.crwVoidT > 0;
  if (!hollow && F.crwE >= 74 && dist > 300 && R() < 0.05) return aiPress(AI, F, 'SD');
  if (!hollow && F.crwE >= CRW_SOUL_MIN + 16 && !(F.crwSoulT > 0) && dist < 230 && R() < 0.04) return aiPress(AI, F, 'HD');
  if (!hollow && F.crwOrbit > 0 && dist > 200 && dist < 820 && R() < 0.05) return aiPress(AI, F, 'SF');
  if (!hollow && F.crwOrbit === 0 && F.crwPieces.length > 0 && dist > 300 && dist < 760 && R() < 0.012) return aiPress(AI, F, 'SD');
  if (!hollow && dist > 230 && dist < 700 && R() < 0.03) return aiPress(AI, F, 'SN');
  if (!(F.cd.SB > 0) && dist < 170 && Math.abs(F.x) > crwLim() - 150 && R() < 0.05) return aiPress(AI, F, 'SB');
  if (O.y < -90 && dist < 300 && R() < 0.05) return aiPress(AI, F, 'SU');
  return undefined;
}

AI_PLUS.crown = {
  plan: 'poke', range: 180, keep: 280,
  poke: ['L1', 'LF', 'K', 'L1', 'KD', 'HF'], far: ['SN', 'SF'], mid: ['HF', 'SN', 'SF', 'HB'], approach: ['SB', 'HF'],
  antiAir: ['SU', 'HU', 'LU'],
  aiHook: crwAiHook,
  combos: [['L1', 'L2', 'LC'], ['LF', 'LF2', 'LCF'], ['K', 'K2', 'KC'], ['KF', 'KF2', 'KCF'], ['L1', 'L2', 'H'], ['K', 'SN'], ['LD', 'LD2', 'LCD'], ['L1', 'L2', 'HU', 'J', 'JL', 'JK', 'JH'], ['KD', 'KD2', 'KCD'], ['LB', 'LB2', 'LCB'], ['KU', 'KU2', 'KCU'], ['HB'], ['KB', 'KB2', 'KCB'], ['LU', 'LU2', 'LCU']],
  punish: [['L1', 'L2', 'LC'], ['K', 'K2', 'KC'], ['HF'], ['SN'], ['L1', 'L2', 'HU', 'J', 'JL', 'JK', 'JH']],
};
