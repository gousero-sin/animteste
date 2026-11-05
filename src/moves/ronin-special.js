// Rōnin da Lâmina Longa — especiais, golpes aéreos e supremo (com cinemática).
// Especiais: o Passo da Lua Cortada (atravessa o oponente num passo de iai sem acertar na passagem;
// o corte "entra" quadros depois, quando ele já está do outro lado), a Lua Crescente (corte
// ascendente de desembainhe que lança), a Lâmina Cravada (a ōdachi afunda no chão e uma onda de
// choque corre à frente) e a Postura da Bainha (contra-golpe: se for atingido na janela, responde
// com um iai devastador; se nada vier, bate com o pomo). No ar: bainha, chute, o Corte Mergulhante,
// o iai celeste, a bainha para baixo, a Queda da Lâmina, o mergulho e o iai cadente. Supremo:
// Mil Lâminas do Rōnin — ele embainha, dá um passo e some em cortes; reaparece do outro lado,
// embainha devagar e só então o oponente explode em sangue.
'use strict';

Object.assign(CHAR_DEFS.ronin.poses, rnPoses({
  // ---- passo da lua cortada ----
  rsLunaW: { hip: [-18, -66], ln: 14, hd: -2, hF: [22, 48], hB: [-16, 38], fF: [34, 0], fB: [-56, 0], aux: 1 },
  rsLunaDash: { hip: [30, -58], ln: 42, hd: -14, hF: [66, 10], hB: [-40, 24], fF: [84, 0], fB: [-60, 0], spear: 1, sa: 12, sg: 52, sbw: 0, sw: 1, swa: 196, glow: 1 },
  rsLunaPass: { hip: [20, -66], ln: 24, hd: -6, hF: [30, -2], hB: [-36, 24], fF: [70, 0], fB: [-54, 0], spear: 1, sa: 176, sg: 52, sbw: 0, sw: 1, swa: 190, glow: 1 },
  rsLunaCut: { hip: [8, -74], ln: 6, hd: 24, hF: [-26, 10], hB: [-30, 30], fF: [50, 0], fB: [-46, 0], spear: 1, sa: 196, sg: 54, sbw: 0, sw: 1, swa: 170, glow: 1 },
  // ---- lua crescente ----
  rsMoonW: { hip: [-6, -58], ln: 22, hd: 2, hF: [26, 44], hB: [-14, 40], fF: [38, 0], fB: [-44, 0], aux: 1 },
  rsMoonHit: { hip: [6, -92], ln: -10, hd: -14, hF: [50, -24], fF: [26, -22], fB: [-14, -4], spear: 1, sa: -72, sg: 54, sb: 14, sbw: 1, glow: 1 },
  rsMoonTop: { hip: [2, -94], ln: -16, hd: -20, hF: [18, -66], fF: [22, -30], fB: [-12, -10], spear: 1, sa: -134, sg: 54, sb: 14, sbw: 1, glow: 0.8 },
  // ---- lâmina cravada ----
  rsStabW: { hip: [-6, -88], ln: -10, hd: -10, hF: [14, -66], fF: [34, 0], fB: [-38, 0], spear: 1, sa: -96, sg: 50, sb: 12, sbw: 1, glow: 0.5 },
  rsStab: { hip: [4, -52], ln: 36, hd: 10, hF: [42, 4], fF: [44, 0], fB: [-46, 0], spear: 1, sa: 86, sg: 46, sb: 10, sbw: 1, glow: 1 },
  // ---- postura da bainha ----
  rsStance: { hip: [-12, -70], ln: 2, hd: 0, hF: [32, 38], hB: [12, 26], fF: [40, 0], fB: [-50, 0], aux: 1, glow: 0.3 },
  rsStanceHit: { hip: [10, -72], ln: 16, hd: -2, hF: [60, 16], hB: [-10, 30], fF: [52, 0], fB: [-46, 0], aux: 1 },
  rsCounterW: { hip: [-14, -62], ln: 12, hd: -4, hF: [18, 46], hB: [-20, 40], fF: [36, 0], fB: [-54, 0], aux: 1, glow: 1 },
  rsCounter: { hip: [30, -64], ln: 28, hd: -10, hF: [74, -10], hB: [-40, 26], fF: [84, 0], fB: [-54, 0], spear: 1, sa: -8, sg: 52, sbw: 0, sw: 1, swa: 192, glow: 1 },
  rsCounterEnd: { hip: [22, -70], ln: 16, hd: -6, hF: [26, -48], hB: [-30, 32], fF: [74, 0], fB: [-50, 0], spear: 1, sa: -96, sg: 52, sbw: 0, sw: 1, swa: 170, glow: 0.3 },
  // ---- no ar ----
  rsAirSayaW: { hip: [0, -90], ln: -6, hd: 2, hF: [-10, -40], hB: [-28, 6], fF: [24, -30], fB: [-14, -14], spear: 1, sa: -164, sg: 50, sbw: 0, sw: 1, swa: 210 },
  rsAirSaya: { hip: [0, -88], ln: 18, hd: 6, hF: [-14, -42], hB: [58, 2], fF: [20, -36], fB: [-22, -16], spear: 1, sa: -172, sg: 50, sbw: 0, sw: 1, swa: 4 },
  rsAirKickW: { hip: [0, -88], ln: 10, hd: 2, hF: [22, 12], hB: [-14, 20], fF: [26, -46], fB: [-6, -30] },
  rsAirKick: { hip: [0, -88], ln: -18, hd: 4, hF: [16, 10], hB: [-20, 18], fF: [86, -24], fB: [-8, -36] },
  rsAirCutW: { hip: [0, -92], ln: -12, hd: -8, hF: [-2, -64], fF: [22, -30], fB: [-14, -16], spear: 1, sa: -164, sg: 54, sb: 12, sbw: 1, glow: 0.4 },
  rsAirCut: { hip: [0, -86], ln: 34, hd: 10, hF: [58, 24], fF: [10, -36], fB: [-24, -20], spear: 1, sa: 70, sg: 56, sb: 14, sbw: 1, glow: 1 },
  rsAirIaiW: { hip: [0, -90], ln: 6, hd: 0, hF: [18, 40], hB: [-20, 30], fF: [22, -30], fB: [-14, -14], aux: 1 },
  rsAirIai: { hip: [0, -88], ln: 22, hd: -6, hF: [70, -4], hB: [-38, 22], fF: [26, -36], fB: [-22, -16], spear: 1, sa: -4, sg: 52, sbw: 0, sw: 1, swa: 190, glow: 1 },
  rsAirIaiEnd: { hip: [0, -90], ln: 14, hd: -4, hF: [32, -44], hB: [-30, 26], fF: [22, -32], fB: [-18, -16], spear: 1, sa: -84, sg: 52, sbw: 0, sw: 1, swa: 170, glow: 0.3 },
  rsAirSayaDownW: { hip: [0, -92], ln: -4, hd: -4, hF: [-8, -44], hB: [20, -40], fF: [22, -32], fB: [-12, -18], spear: 1, sa: -166, sg: 50, sbw: 0, sw: 1, swa: -110 },
  rsAirSayaDown: { hip: [0, -88], ln: 18, hd: 12, hF: [-14, -40], hB: [42, 30], fF: [18, -38], fB: [-14, -22], spear: 1, sa: -174, sg: 50, sbw: 0, sw: 1, swa: 74 },
  rsPlungeW: { hip: [0, -94], ln: -6, hd: -10, hF: [14, -68], fF: [24, -34], fB: [-16, -28], spear: 1, sa: -94, sg: 50, sb: 12, sbw: 1, glow: 0.6 },
  rsPlunge: { hip: [0, -96], ln: 8, hd: 14, hF: [26, 26], fF: [12, -30], fB: [-12, -26], spear: 1, sa: 92, sg: 48, sb: 10, sbw: 1, glow: 1 },
  rsDiveKick: { hip: [0, -88], ln: -30, hd: 14, hF: [-4, -30], hB: [-20, -14], fF: [62, 10], fB: [-20, -40] },
  rsAirDiagW: { hip: [0, -92], ln: -8, hd: -6, hF: [-6, -60], fF: [24, -34], fB: [-16, -28], spear: 1, sa: -158, sg: 54, sb: 12, sbw: 1, glow: 0.6 },
  rsAirDiag: { hip: [0, -90], ln: 28, hd: 12, hF: [52, 32], fF: [26, -44], fB: [-18, -40], spear: 1, sa: 50, sg: 56, sb: 14, sbw: 1, glow: 1 },
  // ---- supremo e cinemática ----
  rsXSheath: { hip: [-6, -78], ln: 4, hd: 8, hF: [24, 46], hB: [-12, 42], fF: [38, 0], fB: [-40, 0], aux: 1, glow: 0.4 },
  rsXStep: { hip: [-18, -64], ln: 16, hd: -4, hF: [24, 46], hB: [-18, 36], fF: [36, 0], fB: [-58, 0], aux: 1, glow: 1 },
  rsXCut: { hip: [30, -62], ln: 34, hd: -12, hF: [72, -6], hB: [-40, 24], fF: [86, 0], fB: [-58, 0], spear: 1, sa: -6, sg: 52, sbw: 0, sw: 1, swa: 194, glow: 1 },
  rsXLand: { hip: [10, -60], ln: 30, hd: -8, hF: [30, 0], hB: [-38, 30], fF: [60, 0], fB: [-54, 0], spear: 1, sa: 172, sg: 52, sbw: 0, sw: 1, swa: 180, glow: 1 },
  rsXNoto: { hip: [-2, -78], ln: 6, hd: 10, hF: [40, 22], hB: [-12, 36], fF: [40, 0], fB: [-40, 0], spear: 1, sa: 150, sg: 56, sbw: 0, sw: 1, swa: 176, glow: 0.4 },
  rsXNoto2: { hip: [-4, -78], ln: 4, hd: 12, hF: [24, 44], hB: [-12, 40], fF: [40, 0], fB: [-40, 0], spear: 1, sa: 158, sg: 56, sbw: 0, sw: 1, swa: 170, glow: 0.1 },
  rsXClick: { hip: [-4, -80], ln: 2, hd: 16, hF: [24, 56], hB: [-10, 58], fF: [22, 0], fB: [-22, 0], aux: 1 },
}));

const RS_AIR = 'rFall';

Object.assign(MOVES.ronin, {
  // passo da lua cortada: atravessa o oponente num passo de iai sem acertar na passagem; o corte só
  // "entra" quadros depois, quando ele já está do outro lado (a caixa de acerto fica atrás dele)
  SF: {
    name: 'Passo da Lua Cortada', s: 20, a: 4, r: 18, special: true,
    anim: [
      [0, 'ready'], [5, { p: 'rsLunaW', gh: 0.2 }, 'o'], [7, { p: 'rsLunaW', hip: [-22, -62] }], [8, { p: 'rsLunaDash', gh: 1 }, 'snap'],
      [15, { p: 'rsLunaDash', gh: 1 }], [17, { p: 'rsLunaPass', gh: 0.6 }, 'o'], [20, { p: 'rsLunaCut', gh: 1 }, 'snap'], [25, { p: 'rsLunaCut', gh: 0.3 }],
      [31, { p: 'rsLunaCut', hF: [-20, 24], sa: 150, glow: 0 }, 'o'], [42, 'ready', 'sine'],
    ],
    vel: [[0, 0], [7, 0], [8, 1900], [15, 1900], [16, 0]],
    noPush: [7, 17], inv: [8, 15],
    // colado no oponente, o passo para logo depois de passar por ele (o corte atrasado alcança 160 atrás)
    script(M, F, O, f) { if (f >= 8 && f <= 15 && (F.x - O.x) * F.face > 90) F.vx = 0; },
    hits: [{ f: 20, n: 4, box: [-160, -180, 300, 180], dmg: 96, stun: 30, bstun: 16, kb: [720, -320], akb: [720, -380], wb: true, stop: 11, h: 'mid', fx: 'cutHuge', sfx: 'H', big: 2, chip: 5 }],
    ev: [[8, 'iaiFlash'], [8, 'rnDash'], [20, 'lateCut']],
    cancel: ['X'], cw: [20, 34],
  },
  // lua crescente: corte ascendente de desembainhe que lança o oponente (invencível no começo; pule para perseguir)
  SU: {
    name: 'Lua Crescente', s: 7, a: 6, r: 24, special: true, landEnds: true, landLag: 10,
    anim: [[0, 'ready'], [3, { p: 'rsMoonW', gh: 0.2 }, 'o'], [5, { p: 'rsMoonW', hip: [-8, -54] }], [7, { p: 'rsMoonHit', hF: [62, -4], sa: -22, gh: 1 }, 'snap'], [10, { p: 'rsMoonTop', sa: -104, gh: 0.9 }, 'l'], [13, { p: 'rsMoonTop', sa: -150, gh: 0.5 }], [24, { p: RS_AIR, gh: 0 }, 'o'], [37, RS_AIR]],
    impulse: [[7, -980, 140]],
    inv: [1, 8],
    hits: [{ f: 7, n: 6, seg: RN_LINE, pad: 18, dmg: 76, stun: 30, bstun: 14, kb: [60, -1200], akb: [60, -1100], stop: 8, h: 'mid', fx: 'cutBig', sfx: 'H', big: 1, jp: 0, chip: 4 }],
    ev: [[3, 'iaiDraw'], [7, 'iaiFlash']],
    jc: true, cancel: ['X'], cw: [7, 24],
  },
  // lâmina cravada: a ōdachi afunda no chão à frente e uma onda de choque corre rente ao chão
  SD: {
    name: 'Lâmina Cravada', s: 13, a: 3, r: 22, special: true,
    anim: [[0, 'ready'], [5, { p: 'rsStabW', gh: 0.2 }, 'o'], [10, { p: 'rsStabW', hip: [-4, -92], glow: 1 }], [13, { p: 'rsStab', gh: 1 }, 'snap'], [18, 'rsStab'], [26, { p: 'rsStab', hip: [0, -56], glow: 0.3 }], [38, 'ready', 'sine']],
    vel: [[0, 0], [11, 0], [13, 160], [15, 0]],
    hits: [{ f: 13, n: 3, seg: RN_LINE, pad: 20, dmg: 60, stun: 26, bstun: 14, kb: [160, -700], stop: 8, h: 'mid', fx: 'cutBig', sfx: 'H', big: 1, chip: 4 }],
    proj: [[13, 'bladeQuake']],
    ev: [[5, 'iaiDraw'], [13, 'bladeQuake']],
    cancel: ['X'], cw: [13, 30],
  },
  // postura da bainha: a mão no cabo, esperando; atingido na janela, responde com um iai devastador
  // (contra-golpe); se nada vier, só a pancada com o pomo
  SB: {
    name: 'Postura da Bainha', s: 4, a: 26, r: 14, special: true,
    anim: [[0, 'ready'], [4, { p: 'rsStance', gh: 0.3 }, 'o'], [26, { p: 'rsStance', hd: 2, hip: [-14, -68] }, 'sine'], [28, { p: 'rsStanceHit', gh: 0.5 }, 'snap'], [31, 'rsStanceHit'], [44, 'ready', 'sine']],
    counter: [4, 27], counterMove: 'SB2',
    hits: [{ f: 27, n: 3, seg: RN_FIST, pad: 18, dmg: 30, stun: 18, bstun: 10, kb: [240, 0], stop: 4, h: 'mid', fx: 'saya', sfx: 'K' }],
    ev: [[4, 'stanceGlint']],
  },
  // o contra-golpe: aparece atrás de quem o atingiu e o iai sai inteiro, de um lado ao outro
  SB2: {
    name: 'Iai: Trovão Silencioso', s: 3, a: 4, r: 22, special: true,
    anim: [[0, { p: 'rsCounterW', gh: 1 }], [3, { p: 'rsCounter', gh: 1 }, 'snap'], [7, 'rsCounter'], [14, { p: 'rsCounterEnd', gh: 0.3 }, 'o'], [29, 'ready', 'sine']],
    vel: [[0, 0], [2, 0], [3, 300], [6, 0]],
    hits: [{ f: 3, n: 4, seg: RN_LINE, pad: 20, dmg: 112, stun: 32, bstun: 16, kb: [700, -440], akb: [700, -480], wb: true, stop: 11, h: 'mid', fx: 'cutHuge', sfx: 'H', big: 2, chip: 6 }],
    ev: [[1, 'counterIai'], [3, 'iaiFlash']],
    cancel: ['X'], cw: [3, 16],
  },

  // ---------- no ar ----------
  JL: {
    name: 'Bainha no Ar', s: 5, a: 4, r: 11, air: true, landLag: 5,
    anim: [[0, RS_AIR], [3, 'rsAirSayaW', 'o'], [5, { p: 'rsAirSaya', gh: 0.4 }, 'snap'], [9, 'rsAirSaya'], [20, RS_AIR, 'sine']],
    hits: [{ f: 5, n: 4, seg: RN_SAYA, pad: 16, dmg: 34, stun: 18, kb: [200, -180], akb: [180, -360], stop: 4, h: 'high', fx: 'saya', sfx: 'K' }],
    cancel: ['JK', 'JH', 'JS', 'JLD', 'JKD', 'JHD', 'JSD'], cw: [5, 16],
  },
  JK: {
    name: 'Chute Aéreo do Rōnin', s: 6, a: 6, r: 12, air: true, landLag: 6,
    anim: [[0, RS_AIR], [4, 'rsAirKickW', 'o'], [6, { p: 'rsAirKick', gh: 0.5 }, 'snap'], [12, 'rsAirKick'], [24, RS_AIR, 'sine']],
    hits: [{ f: 6, n: 6, seg: RN_LEG, pad: 20, dmg: 48, stun: 20, kb: [320, -120], akb: [280, -340], stop: 5, h: 'high', fx: 'hit', sfx: 'K' }],
    cancel: ['JH', 'JS', 'JHD', 'JSD'], cw: [6, 18],
  },
  // corte mergulhante: a ōdachi sobe atrás das costas no ar e desce num arco enorme, cravando para baixo
  JH: {
    name: 'Corte Mergulhante', s: 9, a: 8, r: 15, air: true, landLag: 9,
    anim: [[0, RS_AIR], [4, { p: 'rsAirCutW', gh: 0.2 }, 'o'], [9, { p: 'rsAirCut', gh: 1 }, 'snap'], [14, { p: 'rsAirCut', sa: 88 }], [17, { p: 'rsAirCut', sa: 92, gh: 0.3 }], [32, RS_AIR, 'sine']],
    hits: [{ f: 9, n: 8, seg: RN_LINE, pad: 18, dmg: 64, stun: 22, kb: [240, -220], akb: [200, 900], gb: true, stop: 8, h: 'high', fx: 'cutBig', sfx: 'H', big: 1 }],
    ev: [[4, 'iaiDraw'], [9, 'bladeArc']],
    cancel: ['JS', 'JSD'], cw: [9, 24],
  },
  // iai celeste: desembainha no ar com um corte horizontal
  JS: {
    name: 'Iai Celeste', s: 7, a: 3, r: 17, air: true, special: true, landLag: 8,
    anim: [[0, RS_AIR], [4, { p: 'rsAirIaiW', gh: 0.2 }, 'o'], [7, { p: 'rsAirIai', gh: 1 }, 'snap'], [10, 'rsAirIai'], [16, { p: 'rsAirIaiEnd', gh: 0.3 }, 'o'], [27, RS_AIR, 'sine']],
    impulse: [[7, -160, 220]],
    hits: [{ f: 7, n: 3, seg: RN_LINE, pad: 18, dmg: 60, stun: 24, bstun: 13, kb: [420, -260], akb: [400, -420], stop: 7, h: 'high', fx: 'cutBig', sfx: 'slash', big: 1, chip: 4 }],
    ev: [[7, 'iaiFlash']],
  },
  JLD: {
    name: 'Bainha Descendente', s: 5, a: 4, r: 11, air: true, landLag: 5,
    anim: [[0, RS_AIR], [3, 'rsAirSayaDownW', 'o'], [5, { p: 'rsAirSayaDown', gh: 0.5 }, 'snap'], [9, 'rsAirSayaDown'], [20, RS_AIR, 'sine']],
    hits: [{ f: 5, n: 4, seg: RN_SAYA, pad: 16, dmg: 36, stun: 18, kb: [150, -100], akb: [150, 320], stop: 4, h: 'high', fx: 'saya', sfx: 'K' }],
    cancel: ['JK', 'JH', 'JS', 'JKD', 'JHD', 'JSD'], cw: [5, 16],
  },
  // queda da lâmina: desce com a ōdachi apontada para o chão; ao cravar, uma onda de choque corre para os dois lados
  JHD: {
    name: 'Queda da Lâmina', s: 8, a: 14, r: 12, air: true, landEnds: true, landLag: 12,
    anim: [[0, RS_AIR], [5, { p: 'rsPlungeW', gh: 0.3 }, 'o'], [8, { p: 'rsPlunge', gh: 1 }, 'snap'], [22, { p: 'rsPlunge', gh: 0.5 }], [34, { p: RS_AIR, gh: 0 }, 'sine']],
    impulse: [[8, 1650, 120]],
    hits: [{ f: 8, n: 14, seg: [RN_BLADE, RN_LEG], pad: 22, dmg: 66, stun: 24, bstun: 16, kb: [200, -300], akb: [120, 1100], gb: true, stop: 8, h: 'high', fx: 'cutBig', sfx: 'H', big: 1 }],
    ev: [[5, 'iaiDraw'], [8, 'bladeArc']],
    onLand(M, F, O) { spawnProjectile(M, F, O, 'bladeShock', { side: 1 }); spawnProjectile(M, F, O, 'bladeShock', { side: -1 }); emit(M, 'mvfx', F, { name: 'bladeQuake', o: {}, mv: 'JHD' }); },
  },
  // mergulho do rōnin: chute em diagonal que quica no alvo e o devolve ao ar
  JKD: {
    name: 'Mergulho do Rōnin', s: 6, a: 16, r: 10, air: true, landEnds: true, landLag: 8,
    anim: [[0, RS_AIR], [4, { p: 'rTuck' }, 'o'], [6, { p: 'rsDiveKick', gh: 0.7 }, 'snap'], [22, { p: 'rsDiveKick', gh: 0.4 }], [32, RS_AIR, 'sine']],
    impulse: [[6, 1150, 860]],
    hitBounce: [240, 780],
    hits: [{ f: 6, n: 16, seg: RN_LEG, pad: 22, dmg: 48, stun: 22, bstun: 14, kb: [300, -160], akb: [260, 600], stop: 5, h: 'high', fx: 'hit', sfx: 'K' }],
  },
  // iai cadente: desembainha num corte em diagonal para baixo e o tranco devolve o rōnin para cima
  JSD: {
    name: 'Iai Cadente', s: 8, a: 4, r: 16, air: true, special: true, landLag: 8,
    anim: [[0, RS_AIR], [4, { p: 'rsAirDiagW', gh: 0.2 }, 'o'], [8, { p: 'rsAirDiag', gh: 1 }, 'snap'], [12, 'rsAirDiag'], [18, { p: 'rsAirDiag', sa: 100, gh: 0.2 }], [28, RS_AIR, 'sine']],
    impulse: [[8, -760, 80]],
    hits: [{ f: 8, n: 4, seg: RN_LINE, pad: 20, dmg: 56, stun: 22, bstun: 12, kb: [160, -240], akb: [120, 900], gb: true, stop: 7, h: 'high', fx: 'cutBig', sfx: 'slash', big: 1, chip: 4 }],
    ev: [[4, 'iaiDraw'], [8, 'iaiFlash']],
  },

  // ---------- supremo ----------
  // ele embainha (clique), dá um passo rasteiro e o iai que conecta abre a cinemática
  X: {
    name: 'Mil Lâminas do Rōnin', super: true, special: true, freeze: 44,
    s: 46, a: 8, r: 30,
    anim: [
      [0, 'ready'], [6, { p: 'rsXSheath' }, 'o'], [14, { p: 'rsXSheath', hd: 12, glow: 0.8 }, 'sine'], [36, { p: 'rsXSheath', hd: 14, glow: 1 }, 'sine'], [40, { p: 'rsXStep' }, 'o'],
      [46, { p: 'rsXCut', gh: 1 }, 'snap'], [54, { p: 'rsXCut', gh: 0.3 }], [84, { p: 'ready', gh: 0 }, 'sine'],
    ],
    vel: [[0, 0], [41, 0], [42, 900], [46, 400], [50, 0]],
    hits: [{ f: 46, n: 8, box: [-20, -210, 250, 210], dmg: 40, stun: 40, bstun: 26, kb: [200, -200], stop: 10, h: 'mid', fx: 'cutHuge', sfx: 'H', chip: 30, g: 60, big: 2, cine: 'thousandBlades' }],
    ev: [[6, 'rnX'], [12, 'rnSheathClick'], [44, 'iaiFlash'], [44, 'rnDash']],
  },
});

// ---------- projéteis ----------
// onda de choque da lâmina cravada: corre rente ao chão à frente e levanta quem pegar
PROJ.bladeQuake = {
  life: 12, hits: 1, noClash: true, noReflect: true,
  hit: { dmg: 48, stun: 26, bstun: 12, kb: [220, -760], akb: [220, -700], stop: 6, h: 'low', fx: 'cut', sfx: 'slash', chip: 4, g: 20, big: 1 },
  init(M, P, F) { P.face = F.face; P.x = F.x + F.face * 60; P.y = 0; },
  box(P) { const r = 50 + P.t * 20; return P.face > 0 ? [P.x, -90, r, 90] : [P.x - r, -90, r, 90]; },
};
// onda de choque da queda da lâmina (uma para cada lado)
PROJ.bladeShock = {
  life: 14, hits: 1, noClash: true, noReflect: true,
  hit: { dmg: 26, stun: 18, bstun: 10, kb: [320, -420], stop: 4, h: 'low', fx: 'cut', sfx: 'slash', chip: 3 },
  init(M, P, F, O, o) { P.face = o.side || 1; P.x = F.x; P.y = 0; },
  box(P) { const r = 50 + P.t * 13; return P.face > 0 ? [P.x, -80, r, 80] : [P.x - r, -80, r, 80]; },
};

// ---------- cinemática do supremo ----------
// cortes a cada seis quadros enquanto o rōnin está sumido
const RN_X_SLASH = [14, 20, 26, 32, 38, 44, 50, 56, 62, 68, 74, 80, 86, 92, 98, 104];

CHAR_DEFS.ronin.anims['cine.thousandBlades'] = {
  k: [
    // o corte que conectou; ele some num borrão
    [0, { p: 'rsXCut', glow: 1 }], [6, { p: 'rsXCut', glow: 1, gh: 1 }], [8, { p: 'rsLunaDash', vis: 0, gh: 1 }, 'snap'],
    [112, { p: 'rsXLand', vis: 0 }], [114, { p: 'rsXLand', vis: 1, gh: 1 }], [120, { p: 'rsXLand', gh: 0.4 }], [128, { p: 'rsXLand', hd: 4, gh: 0 }, 'sine'],
    // de costas para o oponente, embainha devagar; o clique da bainha é o golpe final
    [134, { p: 'rsXNoto' }, 'o'], [160, { p: 'rsXNoto2' }, 'sine'], [166, { p: 'rsXClick' }, 'snap'], [186, { p: 'rsXClick', hd: 20 }, 'sine'],
  ],
  blend: 1,
};

CINE.thousandBlades = {
  len: 186, aAnim: 'cine.thousandBlades',
  vAnim: [[0, 'cineHit'], [10, 'cineHitLoop'], [108, 'cineHit']],
  setup(M, A, D) {
    const f = A.face, lim = ARENA.half - ARENA.wallPad - 60;
    const vx = clamp(D.x, -lim, lim);
    // reaparece do outro lado do oponente (encurralado na parede, volta pelo lado de cá)
    let bx = vx + f * 160;
    if (Math.abs(bx) > lim) bx = vx - f * 160;
    return {
      a: [[0, A.x, 0], [8, A.x, 0], [9, bx, 0], [186, bx, 0]],
      v: [[0, D.x, D.y], [8, vx, -70, 'o'], [112, vx, -70], [166, vx, -70]],
    };
  },
  events: [[8, 'rnVanish']]
    .concat(RN_X_SLASH.map(f => [f, 'dmg', { dmg: 11, fx: 'cut', sfx: 'slash' }]))
    .concat(RN_X_SLASH.map(f => [f, 'rnSlashX']))
    .concat([[114, 'rnAppear'], [134, 'rnNoto'], [162, 'rnClick'], [166, 'rnBurst']]),
  final: { f: 166, hit: { dmg: 112, stun: 44, kb: [560, -900], stop: 18, h: 'mid', fx: 'cutHuge', sfx: 'H', big: 2 } },
  cam: [[0, 'mid', 1.1], [8, 'victim', 1.35], [108, 'victim', 1.3], [114, 'mid', 1.0], [134, 'attacker', 1.25], [160, 'mid', 1.05], [166, 'victim', 1.3], [180, 'mid', 1.0]],
};

// a IA usa a lua crescente como anti-aéreo, o passo da lua para chegar, a postura como contra-golpe
// e a lâmina cravada de média distância
Object.assign(AI_DATA.ronin, {
  far: ['SN', 'SF'], mid: ['SN', 'HF', 'SF', 'SD'], antiAir: ['SU', 'HU', 'LU'], counter: 'SB', approach: ['SF', 'HF'],
  combos: AI_DATA.ronin.combos.concat([['L1', 'L2', 'SU'], ['K', 'SF'], ['L1', 'L2', 'SF'], ['L1', 'L2', 'SD']]),
  punish: AI_DATA.ronin.punish.concat([['L1', 'L2', 'SF'], ['SF']]),
});
