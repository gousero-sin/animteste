// Mestre da Ginga — sequências de leve e de chute por direção (etapa 2 e combo fluido de cada
// direção). Leve: a marcha da roda termina na bênção que arremessa (→); cutelo, godeme e meia-lua de
// frente levantam e o martelo de cima crava no chão (↓); no ar, três chutes subindo e o escorpião que
// desce (↑); boca de calça puxa, o rolê passa por cima do oponente e a bênção o manda para o outro
// lado (←). Chute: martelo cruzado, roda de chutes com o voo do morcego, chapa, tesoura, martelo de
// chão, subida do macaco, parafuso duplo, calcanheira fisgada e a vingativa da roda.
'use strict';

Object.assign(CHAR_DEFS.capoeira.poses, {
  // boca de calça: agarra a perna/calça do oponente e puxa de volta
  cpCPullW: { hip: [-6, -62], ln: 24, hd: 2, hF: [30, 30], hB: [-8, 36], fF: [40, 0], fB: [-44, 0] },
  cpCPull: { hip: [14, -58], ln: 34, hd: -6, hF: [64, 24], hB: [-10, 40], fF: [60, 0], fB: [-40, 0] },
  cpCPullBack: { hip: [-18, -70], ln: -14, hd: 4, hF: [8, 16], hB: [-20, 28], fF: [30, 0], fB: [-50, 0] },
  // no ar: godeme para cima, chapa com a perna de trás, chute subindo, tesoura, chute duplo, pisão
  cpCAirGodeme: { hip: [0, -88], ln: -4, hd: -12, hF: [46, -36], hB: [-16, 10], fF: [24, -40], fB: [-12, -18] },
  cpCAirChapaB: { hip: [0, -88], ln: -26, hd: 12, hF: [-6, 20], hB: [-26, 8], fF: [-12, -34], fB: [100, -52] },
  cpCAirKickUp: { hip: [0, -88], ln: -28, hd: -14, hF: [14, -30], hB: [-16, -20], fF: [54, -156], fB: [-8, -40] },
  cpCScissorA: { hip: [0, -88], ln: -20, hd: -8, hF: [18, -40], hB: [-10, -30], fF: [80, -132], fB: [-24, -30] },
  cpCScissorB: { hip: [0, -88], ln: -24, hd: -8, hF: [18, -40], hB: [-10, -30], fF: [-10, -40], fB: [76, -140] },
  cpCDoubleKick: { hip: [0, -84], ln: -40, hd: -16, hF: [24, -34], hB: [-20, -8], fF: [84, -160], fB: [66, -150] },
  cpCStompDown: { hip: [0, -88], ln: 6, hd: 12, hF: [26, -34], hB: [-14, -20], fF: [16, 10], fB: [-12, 4] },
  // martelo cruzado (perna de trás cruzando à frente), voo do morcego (chute duplo voador), tesoura e calcanheira fisgada
  cpCMarteloB: { hip: [8, -86], ln: -26, hd: 10, hF: [6, 18], hB: [-14, 22], fF: [10, 0], fB: [98, -76] },
  cpCMorcego: { hip: [16, -110], ln: -40, hd: 14, hF: [-18, 8], hB: [-26, -12], fF: [112, -96], fB: [86, -82] },
  cpCScoopW: { hip: [-2, -52], ln: 24, hd: 2, hF: [30, 22], hB: [4, 30], fF: [30, 0], fB: [-36, 0] },
  cpCScoop: { hip: [6, -60], ln: 20, hd: -12, hF: [34, 24], hB: [-4, 28], fF: [82, -58], fB: [-42, 0] },
  cpCHookKick: { hip: [8, -90], ln: 26, hd: 10, hF: [14, 18], hB: [-8, 22], fF: [22, 0], fB: [-106, -96] },
  // alto do rolê: as mãos empurram os ombros do oponente enquanto as pernas passam por cima
  cpCVaultTop: { hip: [0, -88], ln: 70, hd: 20, hF: [20, 60], hB: [10, 62], fF: [-30, -60], fB: [-46, -50] },
});

const CP_HEEL = ['kB', 'fB'];

// rolê por cima do oponente (quadros f0..f0+n-1, altura h): aterrissa do outro lado, a `gap` dele, e
// vira para ele; encurralado na parede, volta do mesmo lado
function cpVault(M, F, O, f, f0, n, h, gap) {
  if (f === f0) {
    const side = O.x >= F.x ? 1 : -1, lim = ARENA.half - ARENA.wallPad;
    let x1 = O.x + side * gap;
    if (Math.abs(x1) > lim - 4) x1 = O.x - side * gap;
    F.cpArc = { x0: F.x, x1 };
  }
  const V = F.cpArc;
  if (!V || f < f0 || f >= f0 + n) return;
  const u = (f - f0 + 1) / n;
  const g = statsOf(F).gravity * F.grav;
  F.vx = (lerp(V.x0, V.x1, Ease.sine(u)) - F.x) / DT;
  F.vy = (-h * 4 * u * (1 - u) - F.y) / DT - g * DT;
  if (f === f0 + n - 1) { F.face = sgn(O.x - V.x1) || F.face; F.cpArc = null; }
}

Object.assign(MOVES.capoeira, {
  // ---------- leve → : avanço ----------
  // o galopante de novo, deslizando atrás do empurrão
  LF2: {
    name: 'Galopante Avançado', s: 6, a: 3, r: 15,
    anim: [[0, 'cpPJab'], [2, { p: 'cpSlapW', gh: 0.3 }, 'o'], [6, { p: 'cpSlap', hip: [24, -64], hB: [66, -10], gh: 0.8 }, 'snap'], [9, { p: 'cpSlap', gh: 0.3 }], [16, { p: 'cpSlap', hip: [12, -70], hB: [40, 8], gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 640], [7, 260], [10, 0]],
    hits: [{ f: 6, n: 3, seg: ['sh', 'eB', 'hB'], pad: 16, dmg: 30, stun: 21, bstun: 11, kb: [200, 0], stop: 4, h: 'high', fx: 'ginga', sfx: 'K' }],
    ev: [[2, 'cpSand']],
  },
  // marcha da roda: asfixiante, galopante, cabeçada avançando e a bênção que arremessa
  LCF: {
    name: 'Marcha da Roda', s: 4, a: 27, r: 19, multi: true,
    anim: [
      [0, 'cpPJab'], [2, { p: 'cpPJabW', gh: 0.2 }, 'o'], [4, { p: 'cpPJab', gh: 0.7 }, 'snap'],
      [6, { p: 'cpSlapW', gh: 0.2 }, 'o'], [8, { p: 'cpSlap', gh: 0.7 }, 'snap'],
      [10, { p: 'cpHeadW', gh: 0.2 }, 'o'], [13, { p: 'cpHead', gh: 0.8 }, 'snap'], [16, { p: 'cpHead', hip: [12, -70], ln: 26 }],
      [19, { p: 'cpBencaoW', gh: 0.3 }, 'o'], [23, { p: 'cpBencaoW', hip: [-16, -78], glow: 0.6 }],
      [25, { p: 'cpBencao', gh: 1, glow: 0.8 }, 'snap'], [31, { p: 'cpBencao', gh: 0.6 }], [37, { p: 'cpBencao', hip: [12, -78], fF: [70, -30], gh: 0, glow: 0 }, 'o'], [50, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 150], [17, 140], [19, 0], [23, 0], [24, 1100], [29, 700], [32, 100], [34, 0]],
    hits: [
      { f: 4, n: 2, seg: CP_HAND, pad: 16, dmg: 17, stun: 16, bstun: 9, kb: [110, 0], stop: 3, h: 'high', fx: 'ginga', sfx: 'L' },
      { f: 8, n: 2, seg: CP_HANDB, pad: 17, dmg: 17, stun: 16, bstun: 9, kb: [110, 0], stop: 3, h: 'high', fx: 'ginga', sfx: 'K' },
      { f: 13, n: 3, seg: CP_HEAD, pad: 22, dmg: 20, stun: 24, bstun: 10, kb: [90, 0], stop: 4, h: 'high', fx: 'gingaBig', sfx: 'H' },
      { f: 25, n: 6, seg: CP_LEGF, pad: 20, dmg: 56, stun: 34, bstun: 16, kb: [1050, -220], akb: [1050, -260], wb: true, stop: 10, h: 'mid', fx: 'gingaHuge', sfx: 'H', big: 2 },
    ],
    ev: [[10, 'cpSand'], [24, 'cpSand'], [25, 'cpArc']],
    cancel: ['X'], cw: [26, 40],
  },

  // ---------- leve ↓ : rasteira ----------
  // o cutelo corta a canela de novo, mais perto
  LD2: {
    name: 'Cutelo Rasteiro', s: 6, a: 3, r: 15,
    anim: [[0, 'cpPCutelo'], [3, { p: 'cpPCuteloW', hF: [10, -4], gh: 0.3 }, 'o'], [6, { p: 'cpPCutelo', hip: [14, -46], gh: 0.8 }, 'snap'], [9, { p: 'cpPCutelo', gh: 0.3 }], [16, { p: 'cpPCutelo', hip: [0, -52], hF: [36, 34], gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 260], [7, 0]],
    hits: [{ f: 6, n: 3, seg: ['sh', 'eF', 'hF'], pad: 15, dmg: 28, stun: 21, bstun: 11, kb: [140, 0], stop: 4, h: 'low', fx: 'ginga', sfx: 'L' }],
    ev: [[4, 'cpSand']],
  },
  // cutelo, godeme subindo, meia-lua de frente e o martelo de cima que crava o oponente no chão (quica)
  LCD: {
    name: 'Âncora da Ginga', s: 4, a: 26, r: 22, multi: true,
    anim: [
      [0, 'cpPCutelo'], [2, { p: 'cpPCuteloW', gh: 0.2 }, 'o'], [4, { p: 'cpPCutelo', gh: 0.8 }, 'snap'],
      [7, { p: 'cpPGodemeW', hip: [-2, -60] }, 'o'], [9, { p: 'cpPGodemeMid', hip: [8, -78], hF: [56, -16], gh: 0.8 }, 'snap'],
      [12, { p: 'cpPGodemeHigh' }, 'o'], [15, { p: 'cpPCrescent', fF: [70, -116], gh: 0.8 }, 'snap'],
      [19, { p: 'cpAxeUp', hip: [-4, -92], glow: 0.6, gh: 0.2 }, 'o'], [23, { p: 'cpAxeUp', hip: [0, -98], glow: 1 }],
      [26, { p: 'cpAxeDown', hip: [4, -90], gh: 1, glow: 1 }, 'snap'], [34, { p: 'cpAxeDown', gh: 0 }], [40, { p: 'cpLand', glow: 0 }], [52, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 200], [16, 160], [18, 0], [24, 0], [26, 220], [28, 0]],
    impulse: [[19, -380]],
    hits: [
      { f: 4, n: 2, seg: ['sh', 'eF', 'hF'], pad: 15, dmg: 20, stun: 18, bstun: 9, kb: [70, 0], stop: 3, h: 'low', fx: 'ginga', sfx: 'L' },
      { f: 9, n: 3, seg: ['sh', 'eF', 'hF'], pad: 18, dmg: 22, stun: 24, bstun: 10, kb: [50, -440], akb: [50, -420], stop: 4, h: 'high', fx: 'ginga', sfx: 'L' },
      { f: 15, n: 3, seg: CP_LEGF, pad: 22, dmg: 20, stun: 26, bstun: 10, kb: [40, -600], akb: [40, -600], stop: 4, h: 'mid', fx: 'ginga', sfx: 'K' },
      { f: 26, n: 4, seg: CP_LEGF, pad: 22, dmg: 52, stun: 34, bstun: 16, kb: [120, 950], akb: [120, 950], kd: true, gb: true, stop: 10, h: 'high', fx: 'gingaHuge', sfx: 'H', big: 2 },
    ],
    ev: [[15, 'cpArc'], [26, 'cpStomp']],
    cancel: ['X'], cw: [27, 40],
  },

  // ---------- leve ↑ : lançador ----------
  // salta atrás do lançado e o godeme sobe de novo
  LU2: {
    name: 'Salto da Ginga', s: 7, a: 4, r: 19, landEnds: true, landLag: 6,
    anim: [[0, 'cpPGodemeHigh'], [2, { p: 'cpCrouch', gh: 0.2 }, 'o'], [4, { p: 'cpCAirGodeme', gh: 0.6 }, 'o'], [7, { p: 'cpCAirGodeme', hF: [50, -44], gh: 0.8 }, 'snap'], [11, { p: 'cpCAirGodeme', gh: 0.3 }], [20, { p: 'cpFall', gh: 0 }, 'sine'], [30, 'cpFall']],
    // salto curto atrás do lançado; no ar o mestre alcança o oponente (golpe de chão sofre atrito)
    script(M, F, O, f) {
      if (f === 3) leapAfter(F, O, -780, 420);
      if (f >= 3 && f <= 10) chaseTo(F, O, 64, 520);
    },
    hits: [{ f: 7, n: 4, seg: ['sh', 'eF', 'hF'], pad: 18, dmg: 30, stun: 26, bstun: 12, kb: [60, -760], akb: [50, -780], stop: 4, h: 'mid', fx: 'ginga', sfx: 'L' }],
    ev: [[3, 'cpSand']],
  },
  // no ar: ponteira, chapa com a outra perna e ponteira subindo, e o escorpião que desce cravando (quica)
  LCU: {
    name: 'Estrela no Ar', s: 3, a: 24, r: 16, multi: true, landEnds: true, landLag: 10,
    anim: [
      [0, 'cpCAirGodeme'], [2, { p: 'cpAirPonteiraW', gh: 0.4 }, 'o'], [5, { p: 'cpAirPonteira', gh: 0.8 }, 'snap'],
      [7, { p: 'cpAirChapaW' }, 'o'], [9, { p: 'cpCAirChapaB', gh: 0.8 }, 'snap'],
      [11, { p: 'cpAirPonteiraW' }, 'o'], [13, { p: 'cpAirPonteira', fF: [70, -104], gh: 0.8 }, 'snap'],
      [17, { p: 'cpEscorpiaoW', glow: 0.6, gh: 0.2 }, 'o'], [19, { p: 'cpEscorpiaoW', hip: [0, -96], glow: 1 }], [21, { p: 'cpEscorpiao', gh: 1, glow: 1 }, 'snap'],
      [27, { p: 'cpEscorpiao', fB: [40, -120], gh: 0.6 }], [43, { p: 'cpFall', gh: 0, glow: 0 }, 'sine'],
    ],
    impulse: [[2, -760, 60], [21, 1300, 100]],
    hits: [
      { f: 5, n: 2, seg: CP_LEGF, pad: 18, dmg: 20, stun: 26, kb: [30, -420], akb: [30, -460], stop: 3, h: 'mid', fx: 'ginga', sfx: 'L' },
      { f: 9, n: 2, seg: CP_HEEL, pad: 20, dmg: 20, stun: 26, kb: [30, -420], akb: [30, -460], stop: 3, h: 'mid', fx: 'ginga', sfx: 'K' },
      { f: 13, n: 2, seg: CP_LEGF, pad: 18, dmg: 20, stun: 28, kb: [30, -420], akb: [30, -420], stop: 3, h: 'mid', fx: 'ginga', sfx: 'L' },
      { f: 21, n: 6, seg: CP_LEGB, pad: 24, dmg: 58, stun: 34, kb: [140, 1000], akb: [140, 1050], gb: true, stop: 10, h: 'high', fx: 'gingaHuge', sfx: 'H', big: 2 },
    ],
    ev: [[5, 'cpArc'], [21, 'cpArcB']],
    onLand(M, F) { emit(M, 'mvfx', F, { name: 'cpStomp', o: {}, mv: 'LCU' }); },
    cancel: ['X'], cw: [22, 34],
  },

  // ---------- leve ← : contra-giro ----------
  // boca de calça: mergulha, agarra a perna do oponente e puxa-o de volta
  LB2: {
    name: 'Boca de Calça', s: 8, a: 4, r: 17,
    anim: [[0, 'cpHop'], [2, { p: 'cpCPullW', gh: 0.3 }, 'o'], [5, { p: 'cpCPullW', hip: [4, -60] }], [8, { p: 'cpCPull', gh: 0.8 }, 'snap'], [11, { p: 'cpCPull', gh: 0.3 }], [15, { p: 'cpCPullBack', gh: 0.5 }, 'o'], [29, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [3, 420], [8, 140], [10, 0]],
    hits: [{ f: 8, n: 4, seg: ['sh', 'eF', 'hF'], pad: 18, dmg: 30, stun: 26, bstun: 12, kb: [0, 0], pullTo: 84, stop: 4, h: 'low', fx: 'ginga', sfx: 'K' }],
    ev: [[3, 'cpSand']],
  },
  // asfixiante que atordoa, rolê por cima do oponente (os pés passam pela cabeça dele), pouso do outro
  // lado e a bênção que o arremessa para o lado oposto
  LCB: {
    name: 'Rolê da Traição', s: 3, a: 31, r: 14, multi: true,
    anim: [
      [0, 'cpCPull'], [3, { p: 'cpPJab', gh: 0.8 }, 'snap'],
      [6, { p: 'cpAuW', gh: 0.3 }, 'o'], [9, { p: 'cpCVaultTop', rot: 40, gh: 0.8 }, 'o'], [13, { p: 'cpCVaultTop', rot: 70, gh: 0.8 }, 'l'], [17, { p: 'roll', rot: 250, gh: 0.5 }, 'l'],
      [20, { p: 'cpLand', rot: 360, gh: 0.2 }, 'o'], [22, { p: 'cpLand', rot: 360, gh: 0 }],
      [25, { p: 'cpBencaoW', rot: 360, glow: 0.8, gh: 0.2 }, 'o'], [28, { p: 'cpBencao', rot: 360, glow: 1, gh: 1 }, 'snap'],
      [34, { p: 'cpBencao', rot: 360, gh: 0.5 }], [48, { p: 'ready', rot: 360, glow: 0 }, 'sine'],
    ],
    vel: [[0, 0], [2, 120], [5, 0], [24, 0], [26, 200], [30, 0]],
    noPush: [4, 22],
    script(M, F, O, f) { cpVault(M, F, O, f, 6, 16, 150, 92); },
    hits: [
      { f: 3, n: 2, seg: ['sh', 'eF', 'hF'], pad: 18, dmg: 24, stun: 44, bstun: 12, kb: [0, 0], stop: 4, h: 'high', fx: 'ginga', sfx: 'L' },
      { f: 12, n: 4, seg: [CP_HAND, CP_HANDB], pad: 20, dmg: 28, stun: 30, bstun: 10, kb: [0, 0], akb: [0, -300], stop: 4, h: 'high', fx: 'gingaBig', sfx: 'K' },
      { f: 28, n: 4, seg: CP_LEGF, pad: 20, dmg: 62, stun: 34, bstun: 16, kb: [960, -240], akb: [960, -260], wb: true, stop: 10, h: 'mid', fx: 'gingaHuge', sfx: 'H', big: 2 },
    ],
    ev: [[6, 'cpStar'], [26, 'cpSand'], [28, 'cpArc']],
    cancel: ['X'], cw: [29, 42],
  },

  // ---------- chute parado ----------
  // martelo cruzado: a perna de trás cruza à frente, entrando
  K2: {
    name: 'Martelo Cruzado', s: 7, a: 4, r: 17,
    anim: [[0, 'cpMartelo'], [3, { p: 'cpMarteloW', fB: [20, -40], fF: [30, 0] }, 'o'], [7, { p: 'cpCMarteloB', gh: 0.7 }, 'snap'], [11, { p: 'cpCMarteloB', gh: 0.3 }], [18, { p: 'cpMarteloW', gh: 0 }, 'o'], [28, 'ready', 'sine']],
    vel: [[0, 0], [3, 300], [8, 140], [11, 0]],
    hits: [{ f: 7, n: 4, seg: CP_HEEL, pad: 20, dmg: 40, stun: 23, bstun: 13, kb: [340, 0], stop: 5, h: 'high', fx: 'ginga', sfx: 'K' }],
    ev: [[7, 'cpArcB']],
  },
  // roda de chutes: martelo, queixada, armada girando e o voo do morcego (quica na parede)
  KC: {
    name: 'Roda de Chutes', s: 4, a: 28, r: 20, multi: true,
    anim: [
      [0, 'cpCMarteloB'], [3, { p: 'cpMarteloW', turn: 0 }, 'o'], [6, { p: 'cpMartelo', turn: 0, gh: 0.7 }, 'snap'], [9, { p: 'cpQueixadaW', gh: 0.3 }, 'o'],
      [12, { p: 'cpQueixada', gh: 0.7 }, 'snap'], [15, { p: 'cpArmadaMid', turn: 0.6 }, 'i2'], [18, { p: 'cpArmada', turn: 1, gh: 0.7 }, 'snap'],
      [22, { p: 'cpCrouch', turn: 2, hip: [0, -110], glow: 1 }, 'o'], [26, { p: 'cpCMorcego', turn: 2, gh: 1 }, 'snap'], [32, { p: 'cpCMorcego', turn: 2, gh: 0.4 }],
      [40, { p: 'cpLand', turn: 2, glow: 0 }, 'o'], [52, { p: 'ready', turn: 2 }, 'sine'],
    ],
    vel: [[0, 0], [2, 220], [8, 120], [20, 80], [22, 0], [25, 260], [30, 0]],
    impulse: [[22, -520]],
    hits: [
      { f: 6, n: 3, seg: CP_LEGF, pad: 20, dmg: 25, stun: 22, bstun: 10, kb: [130, 0], stop: 4, h: 'high', fx: 'ginga', sfx: 'K' },
      { f: 12, n: 3, seg: CP_LEGF, pad: 20, dmg: 25, stun: 22, bstun: 10, kb: [130, 0], stop: 4, h: 'high', fx: 'ginga', sfx: 'K' },
      { f: 18, n: 3, seg: CP_LEGB, pad: 20, dmg: 25, stun: 26, bstun: 10, kb: [110, 0], stop: 4, h: 'high', fx: 'ginga', sfx: 'K' },
      { f: 26, n: 5, seg: CP_FEET, pad: 22, dmg: 60, stun: 34, bstun: 16, kb: [900, -560], akb: [900, -560], wb: true, stop: 10, h: 'mid', fx: 'gingaHuge', sfx: 'K', big: 2 },
    ],
    ev: [[6, 'cpArc'], [18, 'cpArcB'], [22, 'cpSpin']],
    cancel: ['X'], cw: [27, 44],
  },

  // ---------- chute → : avanço ----------
  // voo do morcego: salta e crava os dois pés no peito do oponente
  KF2: {
    name: 'Voo do Morcego', s: 7, a: 5, r: 18,
    anim: [[0, 'cpPChapa'], [3, { p: 'cpCrouch', gh: 0.3 }, 'o'], [7, { p: 'cpCMorcego', gh: 0.8 }, 'snap'], [12, { p: 'cpCMorcego', gh: 0.3 }], [19, { p: 'cpLand', gh: 0 }, 'o'], [30, 'ready', 'sine']],
    vel: [[0, 0], [3, 780], [10, 520], [14, 0]],
    impulse: [[4, -420]],
    hits: [{ f: 7, n: 5, seg: CP_FEET, pad: 22, dmg: 42, stun: 22, bstun: 13, kb: [380, 0], akb: [380, -200], stop: 5, h: 'mid', fx: 'ginga', sfx: 'K' }],
    ev: [[3, 'cpSand']],
  },
  // bênção, chapa, calcanheira girando e o voo do morcego que arremessa
  KCF: {
    name: 'Investida da Roda', s: 4, a: 30, r: 18, multi: true,
    anim: [
      [0, 'cpCMorcego'], [2, { p: 'cpBencaoW', gh: 0.2 }, 'o'], [5, { p: 'cpBencao', gh: 0.7 }, 'snap'],
      [8, { p: 'cpPChapaW', gh: 0.2 }, 'o'], [11, { p: 'cpPChapa', gh: 0.7 }, 'snap'],
      [14, { p: 'cpPChamber', turn: 0.5, gh: 0.3 }, 'i2'], [17, { p: 'cpPCalcanheira', turn: 1, gh: 0.8 }, 'snap'], [20, { p: 'ready', turn: 2, gh: 0.2 }, 'o'],
      [23, { p: 'cpCrouch', turn: 2, glow: 1 }, 'o'], [27, { p: 'cpCMorcego', turn: 2, glow: 1, gh: 1 }, 'snap'],
      [33, { p: 'cpCMorcego', turn: 2, gh: 0.6 }], [40, { p: 'cpLand', turn: 2, gh: 0, glow: 0 }, 'o'], [52, { p: 'ready', turn: 2 }, 'sine'],
    ],
    vel: [[0, 0], [2, 200], [20, 170], [22, 0], [25, 0], [26, 1200], [31, 800], [34, 100], [37, 0]],
    impulse: [[26, -380]],
    hits: [
      { f: 5, n: 3, seg: CP_LEGF, pad: 20, dmg: 26, stun: 20, bstun: 10, kb: [130, 0], stop: 4, h: 'mid', fx: 'ginga', sfx: 'K' },
      { f: 11, n: 3, seg: CP_LEGF, pad: 20, dmg: 26, stun: 20, bstun: 10, kb: [130, 0], stop: 4, h: 'mid', fx: 'ginga', sfx: 'K' },
      { f: 17, n: 3, seg: CP_LEGB, pad: 20, dmg: 26, stun: 26, bstun: 10, kb: [110, 0], stop: 4, h: 'high', fx: 'ginga', sfx: 'K' },
      { f: 27, n: 6, seg: CP_FEET, pad: 22, dmg: 60, stun: 34, bstun: 16, kb: [1050, -240], akb: [1050, -260], wb: true, stop: 10, h: 'mid', fx: 'gingaHuge', sfx: 'K', big: 2 },
    ],
    ev: [[14, 'cpSpin'], [24, 'cpSand']],
    cancel: ['X'], cw: [28, 42],
  },

  // ---------- chute ↓ : rasteira ----------
  // tesoura: agachado, a perna entra por baixo e levanta de novo quem a rasteira derrubou
  KD2: {
    name: 'Tesoura', s: 5, a: 4, r: 17,
    anim: [[0, 'cpRasteira'], [2, { p: 'cpCScoopW', gh: 0.2 }, 'o'], [5, { p: 'cpCScoop', gh: 0.8 }, 'snap'], [9, { p: 'cpCScoop', gh: 0.3 }], [16, { p: 'cpCScoopW', gh: 0 }, 'o'], [26, 'ready', 'sine']],
    vel: [[0, 0], [2, 340], [6, 60], [8, 0]],
    hits: [{ f: 5, n: 4, seg: CP_LEGF, pad: 22, dmg: 38, stun: 26, bstun: 12, kb: [80, -460], akb: [70, -440], stop: 5, h: 'low', fx: 'ginga', sfx: 'K' }],
  },
  // três tesouras mantendo o oponente no ar e o martelo de cima que crava
  KCD: {
    name: 'Martelo de Chão', s: 4, a: 26, r: 20, multi: true,
    anim: [
      [0, 'cpCScoop'], [2, { p: 'cpCScoopW', gh: 0.2 }, 'o'], [4, { p: 'cpCScoop', fF: [96, -54], gh: 0.8 }, 'snap'],
      [7, 'cpCScoopW', 'o'], [10, { p: 'cpCScoop', fF: [92, -84], gh: 0.8 }, 'snap'],
      [13, 'cpCScoopW', 'o'], [16, { p: 'cpCScoop', hip: [8, -70], fF: [80, -118], gh: 0.8 }, 'snap'],
      [19, { p: 'cpCrouch', gh: 0 }, 'o'], [22, { p: 'cpAxeUp', glow: 1, gh: 0.3 }, 'o'],
      [27, { p: 'cpAxeDown', glow: 1, gh: 1 }, 'snap'], [33, { p: 'cpAxeDown', gh: 0.5 }], [40, { p: 'cpLand', gh: 0, glow: 0 }, 'o'], [50, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 220], [17, 180], [19, 0], [21, 160], [27, 60], [30, 0]],
    impulse: [[21, -780]],
    hits: [
      { f: 4, n: 3, seg: CP_LEGF, pad: 22, dmg: 24, stun: 24, bstun: 10, kb: [60, -420], akb: [50, -440], stop: 4, h: 'low', fx: 'ginga', sfx: 'K' },
      { f: 10, n: 3, seg: CP_LEGF, pad: 22, dmg: 24, stun: 24, bstun: 10, kb: [60, -420], akb: [50, -460], stop: 4, h: 'low', fx: 'ginga', sfx: 'K' },
      { f: 16, n: 3, seg: CP_LEGF, pad: 22, dmg: 24, stun: 28, bstun: 10, kb: [50, -520], akb: [40, -620], stop: 4, h: 'mid', fx: 'ginga', sfx: 'K' },
      { f: 27, n: 6, seg: CP_LEGF, pad: 24, dmg: 60, stun: 34, bstun: 16, kb: [120, 1000], akb: [120, 1050], kd: true, gb: true, stop: 10, h: 'high', fx: 'gingaHuge', sfx: 'K', big: 2 },
    ],
    ev: [[21, 'cpSand'], [27, 'cpStomp']],
    cancel: ['X'], cw: [28, 42],
  },

  // ---------- chute ↑ : lançador ----------
  // subida do macaco: pula atrás do lançado com a perna esticada para cima
  KU2: {
    name: 'Subida do Macaco', s: 6, a: 4, r: 18, landEnds: true, landLag: 8,
    anim: [[0, 'cpPCrescent'], [2, { p: 'cpMacaco', rot: 0, gh: 0.3 }, 'o'], [6, { p: 'cpCAirKickUp', gh: 0.8 }, 'snap'], [10, { p: 'cpCAirKickUp', gh: 0.3 }], [18, { p: 'cpFall', gh: 0 }, 'o'], [28, 'cpFall']],
    script(M, F, O, f) { if (f === 2) leapAfter(F, O, -1150, 260); },
    hits: [{ f: 6, n: 4, seg: CP_LEGF, pad: 24, dmg: 40, stun: 30, kb: [60, -760], akb: [60, -820], stop: 5, h: 'mid', fx: 'ginga', sfx: 'K' }],
    ev: [[2, 'cpSand'], [6, 'cpArc']],
  },
  // parafuso duplo: três chutes em tesoura subindo e o chute duplo que lança alto
  KCU: {
    name: 'Parafuso Duplo', s: 3, a: 26, r: 16, multi: true, landEnds: true, landLag: 10,
    anim: [
      [0, 'cpCAirKickUp'], [2, { p: 'cpMacaco', rot: 0, gh: 0.3 }, 'o'],
      [4, { p: 'cpCScissorA', gh: 0.8 }, 'snap'], [7, { p: 'cpMacaco' }, 'o'],
      [9, { p: 'cpCScissorB', gh: 0.8 }, 'snap'], [12, { p: 'cpMacaco' }, 'o'],
      [14, { p: 'cpCScissorA', gh: 0.8 }, 'snap'], [17, { p: 'cpChamada', hip: [0, -86], fF: [18, -34], fB: [-14, -36], gh: 0.2 }, 'o'], [20, { p: 'cpChamada', hip: [0, -86], fF: [18, -34], fB: [-14, -36], hd: 12, glow: 0.8 }],
      [22, { p: 'cpCDoubleKick', gh: 1, rot: 4, glow: 1 }, 'snap'], [28, { p: 'cpCDoubleKick', gh: 0.5, rot: -24 }],
      [45, { p: 'cpFall', rot: 0, gh: 0, glow: 0 }, 'sine'],
    ],
    impulse: [[2, -700, 40], [12, -560, 20]],
    hits: [
      { f: 4, n: 3, seg: CP_FEET, pad: 22, dmg: 24, stun: 26, kb: [30, -480], akb: [30, -500], stop: 3, h: 'mid', fx: 'ginga', sfx: 'K' },
      { f: 9, n: 3, seg: CP_FEET, pad: 22, dmg: 24, stun: 26, kb: [30, -480], akb: [30, -500], stop: 3, h: 'mid', fx: 'ginga', sfx: 'K' },
      { f: 14, n: 3, seg: CP_FEET, pad: 22, dmg: 24, stun: 30, kb: [30, -480], akb: [30, -480], stop: 3, h: 'mid', fx: 'ginga', sfx: 'K' },
      { f: 22, n: 5, seg: CP_FEET, pad: 24, dmg: 58, stun: 36, kb: [260, -1200], akb: [260, -1200], stop: 10, h: 'mid', fx: 'gingaHuge', sfx: 'K', big: 2 },
    ],
    ev: [[4, 'cpArc'], [17, 'cpSpin'], [22, 'cpArc']],
    cancel: ['X'], cw: [23, 36],
  },

  // ---------- chute ← : contra-giro ----------
  // calcanheira fisgada: dispara girando e o calcanhar fisga o oponente pela nuca, trazendo-o de volta
  KB2: {
    name: 'Calcanheira Fisgada', s: 6, a: 4, r: 18,
    anim: [[0, { p: 'cpPCalcanheira', turn: 2 }], [3, { p: 'cpPChamber', turn: 2.5, gh: 0.4 }, 'i2'], [6, { p: 'cpCHookKick', turn: 3, gh: 0.9 }, 'snap'], [10, { p: 'cpCHookKick', turn: 3.15, gh: 0.3 }], [17, { p: 'ready', turn: 4, gh: 0 }, 'o'], [28, { p: 'ready', turn: 4 }, 'sine']],
    vel: [[0, 0], [2, 960], [7, 360], [10, 0]],
    hits: [{ f: 6, n: 4, seg: CP_LEGB, pad: 22, dmg: 40, stun: 26, bstun: 13, kb: [0, 0], akb: [0, -300], pullTo: 80, stop: 5, h: 'high', fx: 'ginga', sfx: 'K' }],
    ev: [[2, 'cpSpin']],
  },
  // martelo que prende, rolê por cima do oponente (os dois pés na cabeça dele no alto), calcanheira do
  // outro lado e o voo do morcego que arremessa para o lado oposto
  KCB: {
    name: 'Vingativa da Roda', s: 3, a: 38, r: 14, multi: true,
    anim: [
      [0, 'cpCHookKick'], [3, { p: 'cpMartelo', gh: 0.7 }, 'snap'], [6, { p: 'cpCrouch', gh: 0.2 }, 'o'],
      // sobe por cima, desce os dois pés na cabeça dele no ápice e só então completa o rolê para pousar
      [9, { p: 'roll', rot: 60, gh: 0.5 }, 'o'], [13, { p: 'cpCStompDown', rot: 0, gh: 1 }, 'snap'], [16, { p: 'cpCStompDown', rot: 0, gh: 0.4 }],
      [18, { p: 'roll', rot: 180 }, 'o'], [21, { p: 'roll', rot: 330 }], [23, { p: 'cpLand', rot: 360, gh: 0 }, 'o'],
      [25, { p: 'cpPChamber', rot: 360, turn: 0.5 }, 'i2'], [27, { p: 'cpPCalcanheira', rot: 360, turn: 1, gh: 0.8 }, 'snap'], [30, { p: 'ready', rot: 360, turn: 2 }, 'o'],
      [33, { p: 'cpCrouch', rot: 360, turn: 2, glow: 1 }, 'o'], [36, { p: 'cpCMorcego', rot: 360, turn: 2, gh: 1 }, 'snap'],
      [42, { p: 'cpCMorcego', rot: 360, turn: 2, gh: 0.4 }], [55, { p: 'ready', rot: 360, turn: 2, glow: 0 }, 'sine'],
    ],
    vel: [[0, 0], [2, 140], [5, 0], [25, 0], [27, 100], [32, 0], [35, 900], [40, 300], [43, 0]],
    impulse: [[35, -380]],
    noPush: [6, 24],
    script(M, F, O, f) { cpVault(M, F, O, f, 7, 15, 190, 86); },
    hits: [
      { f: 3, n: 3, seg: CP_LEGF, pad: 20, dmg: 24, stun: 46, bstun: 12, kb: [0, 0], akb: [0, -560], stop: 4, h: 'high', fx: 'ginga', sfx: 'K' },
      { f: 13, n: 4, seg: CP_FEET, pad: 22, dmg: 22, stun: 30, bstun: 10, kb: [0, 0], akb: [0, -320], stop: 4, h: 'high', fx: 'ginga', sfx: 'K' },
      { f: 27, n: 3, seg: CP_LEGB, pad: 22, dmg: 26, stun: 26, bstun: 10, kb: [120, 0], akb: [120, -520], stop: 4, h: 'high', fx: 'ginga', sfx: 'K' },
      { f: 36, n: 5, seg: CP_FEET, pad: 22, dmg: 58, stun: 34, bstun: 16, kb: [1000, -240], akb: [1000, -260], wb: true, stop: 10, h: 'mid', fx: 'gingaHuge', sfx: 'K', big: 2 },
    ],
    ev: [[6, 'cpStar'], [13, 'cpSand'], [34, 'cpSand']],
    cancel: ['X'], cw: [37, 50],
  },
});
