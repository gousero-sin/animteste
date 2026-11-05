// Mestre da Ginga — sequências de leve e de chute por direção (etapa 2 e combo fluido de cada
// direção). Cada combo fluido tem uma FINTA (o fantasma dourado mostra o golpe ameaçado; o mestre
// ganha uma conta de malícia) e uma coreografia que só a capoeira tem:
// leve › arrastão (agarra as pernas e corre empurrando, →); banda (alturas trocadas e a perna atrás da
// dele, ↓); cabeçada ao céu (ameaça cravar e manda para cima, ↑); rolê por baixo (passa POR BAIXO do
// oponente, ←). Chute › volta ao mundo (troca de lado duas vezes, por cima e por baixo); pião (giros
// que aceleram, →); tesoura de angola (as pernas prendem as dele e torcem até o chão, ↓); bananeira
// chutando (de ponta-cabeça no chão mantém o oponente no ar e o macaco o lança, ↑); gancho da roda (o
// calcanhar fisga e gira o oponente em volta do mestre, ←).
'use strict';

Object.assign(CHAR_DEFS.capoeira.poses, {
  // boca de calça: agarra a perna/calça do oponente e puxa de volta
  cpCPullW: { hip: [-6, -62], ln: 24, hd: 2, hF: [30, 30], hB: [-8, 36], fF: [40, 0], fB: [-44, 0] },
  cpCPull: { hip: [14, -58], ln: 34, hd: -6, hF: [64, 24], hB: [-10, 40], fF: [60, 0], fB: [-40, 0] },
  cpCPullBack: { hip: [-18, -70], ln: -14, hd: 4, hF: [8, 16], hB: [-20, 28], fF: [30, 0], fB: [-50, 0] },
  // no ar: godeme para cima, chute subindo
  cpCAirGodeme: { hip: [0, -88], ln: -4, hd: -12, hF: [46, -36], hB: [-16, 10], fF: [24, -40], fB: [-12, -18] },
  cpCAirKickUp: { hip: [0, -88], ln: -28, hd: -14, hF: [14, -30], hB: [-16, -20], fF: [54, -156], fB: [-8, -40] },
  // martelo cruzado (perna de trás cruzando à frente), voo do morcego, pá e calcanheira fisgada
  cpCMarteloB: { hip: [8, -86], ln: -26, hd: 10, hF: [6, 18], hB: [-14, 22], fF: [10, 0], fB: [98, -76] },
  cpCMorcego: { hip: [16, -110], ln: -40, hd: 14, hF: [-18, 8], hB: [-26, -12], fF: [112, -96], fB: [86, -82] },
  cpCScoopW: { hip: [-2, -52], ln: 24, hd: 2, hF: [30, 22], hB: [4, 30], fF: [30, 0], fB: [-36, 0] },
  cpCScoop: { hip: [6, -60], ln: 20, hd: -12, hF: [34, 24], hB: [-4, 28], fF: [82, -58], fB: [-42, 0] },
  cpCHookKick: { hip: [8, -90], ln: 26, hd: 10, hF: [14, 18], hB: [-8, 22], fF: [22, 0], fB: [-106, -96] },
  // arrastão: mergulha nas pernas do oponente, agarra atrás dos joelhos, corre empurrando e despeja
  cpCArrW: { hip: [-4, -58], ln: 40, hd: 6, hF: [34, 36], hB: [20, 40], fF: [44, 0], fB: [-44, 0] },
  cpCArr: { hip: [16, -50], ln: 58, hd: 12, hF: [58, 40], hB: [46, 46], fF: [56, 0], fB: [-48, 0] },
  cpCArrRunA: { hip: [18, -56], ln: 52, hd: 10, hF: [56, 36], hB: [44, 42], fF: [62, 0], fB: [-36, -18] },
  cpCArrRunB: { hip: [18, -58], ln: 52, hd: 10, hF: [56, 34], hB: [44, 40], fF: [30, -20], fB: [-50, 0] },
  cpCArrDump: { hip: [22, -76], ln: 18, hd: -4, hF: [74, -38], hB: [64, -24], fF: [64, 0], fB: [-46, 0] },
  // banda: dedeira nos olhos, cotovelada, e a perna entra atrás da dele com a palma no peito
  cpCDedeira: { hip: [14, -72], ln: 14, hd: -4, hF: [72, -30], hB: [-18, 24], fF: [56, 0], fB: [-42, 0] },
  cpCCotoveloW: { hip: [-6, -66], ln: 6, hd: 0, hF: [-6, -10], hB: [-14, 22], fF: [42, 0], fB: [-46, 0] },
  cpCCotovelo: { hip: [18, -62], ln: 30, hd: -2, hF: [16, -4], hB: [-16, 26], fF: [60, 0], fB: [-40, 0] },
  cpCBandaW: { hip: [4, -66], ln: 18, hd: 0, hF: [40, 0], hB: [-20, 20], fF: [62, -16], fB: [-40, 0] },
  cpCBanda: { hip: [22, -62], ln: 34, hd: -6, hF: [76, -26], hB: [-24, 16], fF: [88, 0], fB: [-36, 0] },
  // cabeçada ao céu: no ar, galopante, telefone, a ameaça da martelada (para baixo) e a cabeçada para cima
  cpCAirSlap: { hip: [0, -88], ln: -4, hd: -6, hF: [26, 10], hB: [62, -22], fF: [22, -40], fB: [-12, -20] },
  cpCAirTel: { hip: [0, -88], ln: 8, hd: -2, hF: [58, -30], hB: [50, -36], fF: [20, -40], fB: [-14, -22] },
  cpCAirHammer: { hip: [0, -90], ln: 34, hd: 22, hF: [54, 34], hB: [46, 38], fF: [8, -40], fB: [-22, -26] },
  cpCAirHeadW: { hip: [0, -82], ln: 24, hd: 22, hF: [-18, 22], hB: [-30, 18], fF: [22, -34], fB: [-10, -20] },
  cpCAirHead: { hip: [0, -98], ln: 8, hd: -34, hF: [-30, 34], hB: [-38, 28], fF: [-8, 4], fB: [-24, -2] },
  // rolê por baixo: deita rente ao chão e rola por baixo do oponente; a palma sobe de baixo; as duas palmas
  cpCRollLow: { hip: [0, -30], ln: 74, hd: 30, hF: [34, 26], hB: [22, 30], fF: [-24, -16], fB: [-40, -6] },
  cpCGodemeLow: { hip: [4, -42], ln: 26, hd: -20, hF: [26, -62], hB: [-14, 34], fF: [44, 0], fB: [-40, 0] },
  cpCPalmas: { hip: [22, -70], ln: 20, hd: -4, hF: [78, -14], hB: [72, -2], fF: [66, 0], fB: [-44, 0] },
  // tesoura de angola: cai de lado, as pernas prendem as dele (uma na frente, outra atrás) e torcem
  cpCTesW: { hip: [-4, -44], ln: 52, hd: 10, hF: [30, 44], hB: [10, 46], fF: [44, 0], fB: [-30, 0] },
  cpCTes: { hip: [12, -30], ln: 78, hd: 14, hF: [-8, 30], hB: [-24, 30], fF: [98, -34], fB: [86, -6] },
  cpCTesTwist: { hip: [12, -30], ln: 78, hd: 14, hF: [-8, 30], hB: [-24, 30], fF: [84, -4], fB: [100, -40] },
  // bananeira chutando (valores antes do giro de 180: pé com y positivo sobe bem alto)
  cpCBanKickA: { hip: [0, -96], ln: 0, hd: 0, hF: [10, -40], hB: [-10, -40], fF: [-38, 18], fB: [34, -22] },
  cpCBanKickB: { hip: [0, -96], ln: 0, hd: 0, hF: [10, -40], hB: [-10, -40], fF: [30, -24], fB: [-38, 18] },
  cpCBanBoth: { hip: [0, -100], ln: 0, hd: 0, hF: [10, -40], hB: [-10, -40], fF: [-30, 22], fB: [-14, 24] },
});

const CP_HEEL = ['kB', 'fB'];
const CP_BOTH_HANDS = [['sh', 'eF', 'hF'], ['sh', 'eB', 'hB']];

// passagem para o outro lado do oponente (quadros f0..f0+n-1, altura h; h 0 = rente ao chão, por baixo):
// aterrissa a `gap` dele e vira para ele; encurralado na parede, volta do mesmo lado
function cpVault(M, F, O, f, f0, n, h, gap) {
  if (f === f0) {
    const side = O.x >= F.x ? 1 : -1, lim = ARENA.half - ARENA.wallPad;
    let x1 = O.x + side * gap;
    if (Math.abs(x1) > lim - 4) x1 = O.x - side * gap;
    F.cpArc = { x0: F.x, x1, at: F.mvAt };
  }
  const V = F.cpArc;
  if (!V || V.at !== F.mvAt || f < f0 || f >= f0 + n) return;
  const u = (f - f0 + 1) / n;
  const g = statsOf(F).gravity * F.grav;
  F.vx = (lerp(V.x0, V.x1, Ease.sine(u)) - F.x) / DT;
  F.vy = (-h * 4 * u * (1 - u) - F.y) / DT - g * DT;
  if (f === f0 + n - 1) { F.face = sgn(O.x - V.x1) || F.face; F.cpArc = null; }
}
// guarda onde o oponente estava (para segurá-lo no lugar enquanto o mestre gira em volta)
function cpPin(F, O, f, f0) { if (f === f0) F.cpPinX = { x: O.x, at: F.mvAt }; return F.cpPinX && F.cpPinX.at === F.mvAt ? F.cpPinX.x : O.x; }
function cpHoldAt(O, x, y) {
  if (O.st !== 'hitstun' && O.st !== 'juggle') return;
  const lim = ARENA.half - ARENA.wallPad;
  O.x = clamp(x, -lim, lim); O.y = Math.min(0, y); O.vx = 0;
  // de volta ao chão: fica de pé atordoado (não cai deitado no meio do combo)
  if (O.y >= 0 && O.st === 'juggle') { go(O, 'hitstun', 'hitMid'); O.stunT = Math.max(O.stunT, 26); }
  O.vy = O.y < 0 ? -statsOf(O).gravity * O.grav * DT : 0; O.sf = 0;
}

Object.assign(MOVES.capoeira, {
  // ---------- leve → : avanço ----------
  // ---------- leve → : avanço ----------
  // o galopante de novo, deslizando atrás do empurrão
  LF2: {
    name: 'Galopante Avançado', s: 6, a: 3, r: 15,
    anim: [[0, 'cpPJab'], [2, { p: 'cpSlapW', gh: 0.3 }, 'o'], [6, { p: 'cpSlap', hip: [24, -64], hB: [66, -10], gh: 0.8 }, 'snap'], [9, { p: 'cpSlap', gh: 0.3 }], [16, { p: 'cpSlap', hip: [12, -70], hB: [40, 8], gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 640], [7, 260], [10, 0]],
    hits: [{ f: 6, n: 3, seg: ['sh', 'eB', 'hB'], pad: 16, dmg: 30, stun: 21, bstun: 11, kb: [200, 0], stop: 4, h: 'high', fx: 'ginga', sfx: 'K' }],
    ev: [[2, 'cpSand']],
  },
  // arrastão: asfixiante, galopante, a finta do tapa alto e o mergulho nas pernas: agarra atrás dos
  // joelhos, corre empurrando o oponente (ele vai preso à frente) e o despeja longe (quica na parede)
  LCF: {
    name: 'Arrastão', s: 4, a: 30, r: 18, multi: true, noPush: [13, 31],
    anim: [
      [0, 'cpPJab'], [2, { p: 'cpPJabW', gh: 0.2 }, 'o'], [4, { p: 'cpPJab', gh: 0.7 }, 'snap'],
      [6, { p: 'cpSlapW', gh: 0.2 }, 'o'], [8, { p: 'cpSlap', gh: 0.7 }, 'snap'], [11, { p: 'cpSlapW', hB: [-30, -24] }, 'o'],
      [13, { p: 'cpCArrW', gh: 0.6 }, 'snap'], [15, { p: 'cpCArr', gh: 0.8 }, 'snap'],
      [18, { p: 'cpCArrRunA', gh: 0.5 }], [21, { p: 'cpCArrRunB', gh: 0.5 }], [24, { p: 'cpCArrRunA', gh: 0.5 }], [27, { p: 'cpCArrRunB', gh: 0.5, glow: 0.6 }],
      [29, { p: 'cpCArr', glow: 1 }, 'o'], [32, { p: 'cpCArrDump', gh: 1, glow: 1 }, 'snap'], [38, { p: 'cpCArrDump', gh: 0.4 }], [52, { p: 'ready', glow: 0, gh: 0 }, 'sine'],
    ],
    vel: [[0, 0], [2, 150], [11, 120], [13, 340], [15, 120], [17, 640], [29, 640], [31, 200], [34, 0]],
    script(M, F, O, f) {
      cpFinta(M, F, O, f, 11, { p: 'cpSlap', hB: [70, -30] });
      if (f >= 16 && f <= 31 && (F.hitMask & 4)) cpHoldO(F, O, 62, f < 30 ? -10 : 0);
    },
    hits: [
      { f: 4, n: 2, seg: CP_HAND, pad: 16, dmg: 18, stun: 18, bstun: 9, kb: [100, 0], stop: 3, h: 'high', fx: 'ginga', sfx: 'L' },
      { f: 8, n: 2, seg: CP_HANDB, pad: 17, dmg: 18, stun: 22, bstun: 9, kb: [80, 0], stop: 3, h: 'high', fx: 'ginga', sfx: 'K' },
      { f: 14, n: 3, seg: CP_BOTH_HANDS, pad: 20, dmg: 24, stun: 40, bstun: 10, kb: [0, 0], stop: 5, h: 'low', fx: 'rasteira', sfx: 'K' },
      { f: 32, n: 4, seg: CP_BOTH_HANDS, pad: 22, dmg: 54, stun: 34, bstun: 16, kb: [1050, -260], akb: [1050, -280], wb: true, stop: 10, h: 'mid', fx: 'gingaHuge', sfx: 'H', big: 2 },
    ],
    ev: [[13, 'cpSand'], [18, 'cpSand'], [24, 'cpSand'], [32, 'cpArc']],
    cancel: ['X'], cw: [33, 44],
  },

  // ---------- leve ↓ : rasteira ----------
  // ---------- leve ↓ : rasteira ----------
  // o cutelo corta a canela de novo, mais perto
  LD2: {
    name: 'Cutelo Rasteiro', s: 6, a: 3, r: 15,
    anim: [[0, 'cpPCutelo'], [3, { p: 'cpPCuteloW', hF: [10, -4], gh: 0.3 }, 'o'], [6, { p: 'cpPCutelo', hip: [14, -46], gh: 0.8 }, 'snap'], [9, { p: 'cpPCutelo', gh: 0.3 }], [16, { p: 'cpPCutelo', hip: [0, -52], hF: [36, 34], gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 260], [7, 0]],
    hits: [{ f: 6, n: 3, seg: ['sh', 'eF', 'hF'], pad: 15, dmg: 28, stun: 21, bstun: 11, kb: [140, 0], stop: 4, h: 'low', fx: 'ginga', sfx: 'L' }],
    ev: [[4, 'cpSand']],
  },
  // banda: cutelo baixo, dedeira alta, a finta do godeme (que lançaria), a cotovelada no meio e a banda: a
  // perna entra atrás da dele, a palma empurra o peito e ele tomba de costas (quica no chão)
  LCD: {
    name: 'Banda', s: 4, a: 24, r: 22, multi: true,
    anim: [
      [0, 'cpPCutelo'], [2, { p: 'cpPCuteloW', gh: 0.2 }, 'o'], [4, { p: 'cpPCutelo', gh: 0.8 }, 'snap'],
      [6, { p: 'cpPJabW', hF: [4, -8] }, 'o'], [8, { p: 'cpCDedeira', gh: 0.8 }, 'snap'],
      [11, { p: 'cpPGodemeW' }, 'o'], [13, { p: 'cpCCotoveloW', gh: 0.3 }, 'snap'], [16, { p: 'cpCCotovelo', gh: 0.8 }, 'snap'],
      [19, { p: 'cpCBandaW', glow: 0.7 }, 'o'], [24, { p: 'cpCBanda', gh: 1, glow: 1 }, 'snap'], [30, { p: 'cpCBanda', gh: 0.4 }], [37, { p: 'cpCBandaW', glow: 0, gh: 0 }, 'o'], [50, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 180], [9, 120], [12, 0], [14, 260], [17, 60], [20, 0], [22, 320], [26, 0]],
    script(M, F, O, f) { cpFinta(M, F, O, f, 11, { p: 'cpPGodemeHigh' }); },
    hits: [
      { f: 4, n: 2, seg: ['sh', 'eF', 'hF'], pad: 15, dmg: 22, stun: 20, bstun: 9, kb: [70, 0], stop: 3, h: 'low', fx: 'ginga', sfx: 'L' },
      { f: 8, n: 2, seg: ['sh', 'eF', 'hF'], pad: 15, dmg: 22, stun: 22, bstun: 9, kb: [60, 0], stop: 3, h: 'high', fx: 'ginga', sfx: 'L' },
      { f: 16, n: 3, seg: ['sh', 'eF', 'hF'], pad: 20, dmg: 22, stun: 26, bstun: 10, kb: [60, 0], stop: 4, h: 'mid', fx: 'ginga', sfx: 'K' },
      { f: 24, n: 4, seg: [CP_LEGF, ['sh', 'eF', 'hF']], pad: 22, dmg: 54, stun: 34, bstun: 16, kb: [260, 0], kd: true, gb: true, stop: 10, h: 'mid', fx: 'gingaHuge', sfx: 'H', big: 2 },
    ],
    ev: [[11, 'cpDodge'], [22, 'cpSweep']],
    cancel: ['X'], cw: [25, 40],
  },

  // ---------- leve ↑ : lançador ----------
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
  // cabeçada ao céu: no ar ao lado do oponente, galopante e telefone; ameaça a martelada que cravaria (o
  // fantasma bate para baixo) e manda o oponente PARA CIMA com uma cabeçada (termina no alto)
  LCU: {
    name: 'Cabeçada ao Céu', s: 3, a: 22, r: 18, multi: true, landEnds: true, landLag: 10,
    anim: [
      [0, 'cpCAirGodeme'], [2, { p: 'cpSlapW', gh: 0.3 }, 'o'], [4, { p: 'cpCAirSlap', gh: 0.8 }, 'snap'],
      [6, { p: 'cpPTelefoneW', fF: [22, -40], fB: [-12, -20] }, 'o'], [9, { p: 'cpCAirTel', gh: 0.8 }, 'snap'],
      [12, { p: 'cpCAirHammer', hF: [30, -40], hB: [24, -44], glow: 0.4 }, 'o'], [15, { p: 'cpCAirHeadW', gh: 0.3, glow: 0.8 }, 'o'],
      [19, { p: 'cpCAirHead', gh: 1, glow: 1 }, 'snap'], [25, { p: 'cpCAirHead', gh: 0.4 }], [43, { p: 'cpFall', gh: 0, glow: 0 }, 'sine'],
    ],
    script(M, F, O, f) {
      if (f === 1) F.cpLift = { at: F.mvAt };
      // no ar, colado ao lado do oponente (um pouco abaixo dele) até a cabeçada
      if (f >= 1 && f <= 19 && F.cpLift && F.cpLift.at === F.mvAt && (O.st === 'juggle' || O.st === 'hitstun')) {
        cpSteerF(F, F.x + clamp((O.x - F.face * (f < 15 ? 56 : 34)) - F.x, -24, 24), Math.max(F.y - 30, Math.min(-6, O.y + (f < 15 ? 20 : 34))));
        O.vy = Math.min(O.vy, 80); O.vx *= 0.5;
      }
      cpFinta(M, F, O, f, 13, { p: 'cpCAirHammer' });
    },
    hits: [
      { f: 4, n: 2, seg: CP_HANDB, pad: 18, dmg: 22, stun: 26, kb: [20, -380], akb: [20, -320], stop: 3, h: 'mid', fx: 'ginga', sfx: 'L' },
      { f: 9, n: 3, seg: CP_BOTH_HANDS, pad: 20, dmg: 24, stun: 28, kb: [10, -340], akb: [10, -300], stop: 4, h: 'high', fx: 'gingaBig', sfx: 'K' },
      { f: 19, n: 4, seg: CP_HEAD, pad: 26, dmg: 66, stun: 36, kb: [120, -1250], akb: [120, -1250], stop: 10, h: 'high', fx: 'gingaHuge', sfx: 'H', big: 2 },
    ],
    ev: [[9, 'cpTonto'], [19, 'cpArc']],
    onLand(M, F) { emit(M, 'mvfx', F, { name: 'cpSand', o: {}, mv: 'LCU' }); },
    cancel: ['X'], cw: [20, 34],
  },

  // ---------- leve ← : contra-giro ----------
  // ---------- leve ← : contra-giro ----------
  // boca de calça: mergulha, agarra a perna do oponente e puxa-o de volta
  LB2: {
    name: 'Boca de Calça', s: 8, a: 4, r: 17,
    anim: [[0, 'cpHop'], [2, { p: 'cpCPullW', gh: 0.3 }, 'o'], [5, { p: 'cpCPullW', hip: [4, -60] }], [8, { p: 'cpCPull', gh: 0.8 }, 'snap'], [11, { p: 'cpCPull', gh: 0.3 }], [15, { p: 'cpCPullBack', gh: 0.5 }, 'o'], [29, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [3, 420], [8, 140], [10, 0]],
    hits: [{ f: 8, n: 4, seg: ['sh', 'eF', 'hF'], pad: 18, dmg: 30, stun: 26, bstun: 12, kb: [0, 0], pullTo: 84, stop: 4, h: 'low', fx: 'ginga', sfx: 'K' }],
    ev: [[3, 'cpSand']],
  },
  // rolê por baixo: asfixiante que atordoa; a finta do aú por cima (o fantasma salta sobre o oponente) e,
  // em vez disso, o mestre deita e rola POR BAIXO dele — a palma sobe de baixo e o levanta na passagem —,
  // levanta do outro lado e as duas palmas o empurram para o lado oposto
  LCB: {
    name: 'Rolê por Baixo', s: 3, a: 27, r: 16, multi: true, noPush: [4, 22],
    anim: [
      [0, 'cpCPull'], [3, { p: 'cpPJab', gh: 0.8 }, 'snap'], [5, { p: 'cpAuW', gh: 0.2 }, 'o'],
      [7, { p: 'cpCRollLow', gh: 0.5 }, 'o'], [10, { p: 'cpCGodemeLow', gh: 0.9 }, 'snap'], [13, { p: 'cpCRollLow', rot: 120, gh: 0.6 }, 'l'],
      [17, { p: 'cpCRollLow', rot: 300, gh: 0.5 }, 'l'], [20, { p: 'cpLand', rot: 360, gh: 0.2 }, 'o'], [22, { p: 'cpPTelefoneW', rot: 360, glow: 0.8 }, 'o'],
      [26, { p: 'cpCPalmas', rot: 360, gh: 1, glow: 1 }, 'snap'], [32, { p: 'cpCPalmas', rot: 360, gh: 0.4 }], [46, { p: 'ready', rot: 360, glow: 0, gh: 0 }, 'sine'],
    ],
    vel: [[0, 0], [2, 120], [5, 0], [22, 0], [24, 240], [28, 0]],
    script(M, F, O, f) {
      cpFinta(M, F, O, f, 5, { p: 'cpAu', rot: 130, dx: 50, dy: -60 });
      const px = cpPin(F, O, f, 6);
      cpVault(M, F, O, f, 6, 15, 0, 90);
      // ele fica no lugar, erguido pela palma, enquanto o mestre passa por baixo
      if (f >= 6 && f <= 25) cpHoldAt(O, px, f >= 10 && f <= 19 ? -46 : f <= 21 ? -8 : 0);
    },
    hits: [
      { f: 3, n: 2, seg: ['sh', 'eF', 'hF'], pad: 18, dmg: 26, stun: 44, bstun: 12, kb: [0, 0], stop: 4, h: 'high', fx: 'ginga', sfx: 'L' },
      { f: 10, n: 3, seg: ['sh', 'eF', 'hF'], pad: 22, dmg: 28, stun: 34, bstun: 10, kb: [0, 0], akb: [0, -260], stop: 4, h: 'mid', fx: 'gingaBig', sfx: 'K' },
      { f: 26, n: 4, seg: CP_BOTH_HANDS, pad: 22, dmg: 62, stun: 34, bstun: 16, kb: [980, -240], akb: [980, -260], wb: true, stop: 10, h: 'mid', fx: 'gingaHuge', sfx: 'H', big: 2 },
    ],
    ev: [[7, 'cpSand'], [14, 'cpSweep'], [26, 'cpArc']],
    cancel: ['X'], cw: [27, 40],
  },

  // ---------- chute parado ----------
  // ---------- chute parado ----------
  // martelo cruzado: a perna de trás cruza à frente, entrando
  K2: {
    name: 'Martelo Cruzado', s: 7, a: 4, r: 17,
    anim: [[0, 'cpMartelo'], [3, { p: 'cpMarteloW', fB: [20, -40], fF: [30, 0] }, 'o'], [7, { p: 'cpCMarteloB', gh: 0.7 }, 'snap'], [11, { p: 'cpCMarteloB', gh: 0.3 }], [18, { p: 'cpMarteloW', gh: 0 }, 'o'], [28, 'ready', 'sine']],
    vel: [[0, 0], [3, 300], [8, 140], [11, 0]],
    hits: [{ f: 7, n: 4, seg: CP_HEEL, pad: 20, dmg: 40, stun: 23, bstun: 13, kb: [340, 0], stop: 5, h: 'high', fx: 'ginga', sfx: 'K' }],
    ev: [[7, 'cpArcB']],
  },
  // volta ao mundo: martelo, a finta da armada e o aú POR CIMA do oponente, as mãos apoiadas nos
  // ombros dele afundando-o; do outro lado a meia-lua de frente, o rolê POR BAIXO de volta e a armada final (dá a
  // volta inteira no oponente: troca de lado duas vezes e termina onde começou)
  KC: {
    name: 'Volta ao Mundo', s: 4, a: 42, r: 18, multi: true, noPush: [7, 38],
    anim: [
      [0, 'cpCMarteloB'], [2, { p: 'cpMarteloW' }, 'o'], [4, { p: 'cpMartelo', gh: 0.7 }, 'snap'], [7, { p: 'cpArmadaW', turn: 0.15, gh: 0.2 }, 'o'],
      [9, { p: 'cpAuW', gh: 0.5 }, 'o'], [12, { p: 'cpAu', rot: 120, gh: 1 }, 'o'], [14, { p: 'cpBatido', rot: 180, gh: 1, glow: 0.6 }, 'snap'], [17, { p: 'cpAu', rot: 280, gh: 0.6 }, 'l'], [20, { p: 'cpLand', rot: 360, gh: 0.2 }, 'o'],
      [22, { p: 'cpPCrescentW', rot: 360 }, 'o'], [25, { p: 'cpPCrescent', rot: 360, fF: [88, -80], gh: 0.8 }, 'snap'],
      [27, { p: 'cpCRollLow', rot: 360, gh: 0.4 }, 'o'], [31, { p: 'cpCRollLow', rot: 500, gh: 0.5 }, 'l'], [35, { p: 'cpCRollLow', rot: 680, gh: 0.4 }, 'l'], [37, { p: 'cpLand', rot: 720 }, 'o'],
      [39, { p: 'cpArmadaMid', rot: 720, turn: 0.6, glow: 0.8 }, 'i2'], [42, { p: 'cpArmada', rot: 720, turn: 1, gh: 1, glow: 1 }, 'snap'], [48, { p: 'cpArmada', rot: 720, turn: 1, fB: [-54, -150], gh: 0.4 }],
      [64, { p: 'ready', rot: 720, turn: 2, gh: 0, glow: 0 }, 'sine'],
    ],
    vel: [[0, 0], [2, 200], [6, 0], [38, 0], [40, 120], [44, 0]],
    script(M, F, O, f) {
      cpFinta(M, F, O, f, 7, { p: 'cpArmada', turn: 1 });
      const px = cpPin(F, O, f, 9);
      cpVault(M, F, O, f, 9, 12, 158, 84);   // por cima
      cpVault(M, F, O, f, 27, 11, 0, 84);    // por baixo
      if (f >= 9 && f <= 40) cpHoldAt(O, px, f >= 27 && f <= 36 ? -40 : 0);
    },
    hits: [
      { f: 4, n: 3, seg: CP_LEGF, pad: 20, dmg: 26, stun: 30, bstun: 10, kb: [60, 0], stop: 4, h: 'high', fx: 'ginga', sfx: 'K' },
      { f: 13, n: 3, seg: CP_BOTH_HANDS, pad: 24, dmg: 24, stun: 30, bstun: 10, kb: [0, 0], stop: 4, h: 'high', fx: 'ginga', sfx: 'K' },
      { f: 25, n: 2, seg: CP_LEGF, pad: 22, dmg: 24, stun: 30, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'ginga', sfx: 'K' },
      { f: 42, n: 4, seg: CP_LEGB, pad: 24, dmg: 58, stun: 34, bstun: 16, kb: [900, -520], akb: [900, -520], wb: true, stop: 10, h: 'high', fx: 'gingaHuge', sfx: 'H', big: 2 },
    ],
    ev: [[9, 'cpStar'], [14, 'cpArc'], [28, 'cpSand'], [42, 'cpArcB']],
    cancel: ['X'], cw: [43, 56],
  },

  // ---------- chute → : avanço ----------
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
  // pião: giros que aceleram andando para a frente — armada, armada mais rápida, a finta de uma terceira
  // armada alta que vira meia-lua de compasso baixa, e o parafuso que arremessa (cada intervalo menor)
  KCF: {
    name: 'Pião', s: 6, a: 25, r: 20, multi: true,
    anim: [
      [0, 'cpCMorcego'], [3, { p: 'cpArmadaMid', turn: 0.6, gh: 0.3 }, 'i2'], [6, { p: 'cpArmada', turn: 1, gh: 0.8 }, 'snap'],
      [10, { p: 'cpArmadaW', turn: 1.6, gh: 0.3 }, 'o'], [12, { p: 'cpArmadaMid', turn: 2.6, gh: 0.5 }, 'i2'], [14, { p: 'cpArmada', turn: 3, gh: 0.9, glow: 0.4 }, 'snap'],
      [17, { p: 'cpArmadaMid', turn: 3.5, gh: 0.6 }, 'l'], [18, { p: 'cpCompassDown', turn: 4.6, gh: 0.8 }, 'snap'], [21, { p: 'cpCompass', turn: 5, gh: 1, glow: 0.7 }, 'snap'],
      [23, { p: 'cpPPuladaW', turn: 5.6, hip: [-4, -84], glow: 1 }, 'o'], [26, { p: 'cpPPulada', turn: 7, gh: 1, glow: 1 }, 'snap'],
      [31, { p: 'cpPPulada', turn: 7.2, fB: [-60, -150], gh: 0.5 }], [38, { p: 'cpLand', turn: 8, gh: 0, glow: 0 }, 'o'], [51, { p: 'ready', turn: 8 }, 'sine'],
    ],
    vel: [[0, 0], [2, 220], [12, 260], [20, 320], [24, 380], [27, 240], [31, 0]],
    impulse: [[23, -420]],
    script(M, F, O, f) { cpFinta(M, F, O, f, 17, { p: 'cpArmada', turn: 1, fB: [-70, -150] }); },
    hits: [
      { f: 6, n: 3, seg: CP_LEGB, pad: 22, dmg: 28, stun: 22, bstun: 10, kb: [130, 0], stop: 4, h: 'high', fx: 'ginga', sfx: 'K' },
      { f: 14, n: 3, seg: CP_LEGB, pad: 22, dmg: 28, stun: 22, bstun: 10, kb: [120, 0], stop: 4, h: 'high', fx: 'ginga', sfx: 'K' },
      { f: 21, n: 3, seg: CP_LEGB, pad: 22, dmg: 26, stun: 24, bstun: 10, kb: [80, 0], stop: 3, h: 'low', fx: 'rasteira', sfx: 'K' },
      { f: 26, n: 5, seg: CP_LEGB, pad: 24, dmg: 58, stun: 34, bstun: 16, kb: [1050, -280], akb: [1050, -300], wb: true, stop: 10, h: 'high', fx: 'gingaHuge', sfx: 'H', big: 2 },
    ],
    ev: [[3, 'cpSpin'], [12, 'cpSpin'], [18, 'cpSand'], [26, 'cpArcB']],
    cancel: ['X'], cw: [27, 42],
  },

  // ---------- chute ↓ : rasteira ----------
  // ---------- chute ↓ : rasteira ----------
  // pá de rasteira: agachado, a perna entra por baixo e levanta de novo quem a rasteira derrubou
  KD2: {
    name: 'Pá de Rasteira', s: 5, a: 4, r: 17,
    anim: [[0, 'cpRasteira'], [2, { p: 'cpCScoopW', gh: 0.2 }, 'o'], [5, { p: 'cpCScoop', gh: 0.8 }, 'snap'], [9, { p: 'cpCScoop', gh: 0.3 }], [16, { p: 'cpCScoopW', gh: 0 }, 'o'], [26, 'ready', 'sine']],
    vel: [[0, 0], [2, 340], [6, 60], [8, 0]],
    hits: [{ f: 5, n: 4, seg: CP_LEGF, pad: 22, dmg: 38, stun: 26, bstun: 12, kb: [80, -460], akb: [70, -440], stop: 5, h: 'low', fx: 'ginga', sfx: 'K' }],
  },
  // tesoura de angola: chapa baixa, a finta de uma armada alta e o mestre cai de lado entre as pernas do
  // oponente: as pernas dele prendem as do oponente (uma na frente, outra atrás), torcem e o derrubam
  // de cara no chão (quica)
  KCD: {
    name: 'Tesoura de Angola', s: 4, a: 24, r: 22, multi: true, noPush: [11, 28],
    anim: [
      [0, 'cpCScoop'], [2, { p: 'cpPChapaW', fF: [24, -30] }, 'o'], [4, { p: 'cpPChapa', fF: [96, -30], ln: -24, gh: 0.7 }, 'snap'],
      [7, { p: 'cpArmadaW', turn: 0.2, gh: 0.2 }, 'o'], [9, { p: 'cpCTesW', gh: 0.6 }, 'snap'], [12, { p: 'cpCTes', gh: 0.9 }, 'snap'],
      [16, { p: 'cpCTes', gh: 0.3 }], [19, { p: 'cpCTesTwist', rot: 30, glow: 0.8 }, 'o'], [24, { p: 'cpCTesTwist', rot: -20, gh: 1, glow: 1 }, 'snap'],
      [31, { p: 'cpCTesW', rot: 0, gh: 0.3 }, 'o'], [40, { p: 'cpCrouch', gh: 0, glow: 0 }, 'o'], [50, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 200], [6, 0], [8, 420], [12, 120], [14, 0]],
    script(M, F, O, f) {
      cpFinta(M, F, O, f, 7, { p: 'cpArmada', turn: 1 });
      // quem a pá levantou é trazido de volta aos pés (a chapa baixa o pega na descida)
      const px = cpPin(F, O, f, 2);
      if (f >= 2 && f <= 12) cpHoldAt(O, px, f < 6 ? O.y * 0.45 : 0);
      // presas na tesoura, as pernas dele ficam junto do quadril do mestre até a torção
      if (f >= 13 && f <= 24 && (F.hitMask & 4)) cpHoldO(F, O, 74, 0);
    },
    hits: [
      { f: 4, n: 3, seg: CP_LEGF, pad: 20, dmg: 26, stun: 24, bstun: 10, kb: [60, 0], stop: 4, h: 'low', fx: 'ginga', sfx: 'K' },
      { f: 9, n: 2, seg: CP_LEGF, pad: 20, dmg: 24, stun: 26, bstun: 10, kb: [40, 0], stop: 3, h: 'low', fx: 'rasteira', sfx: 'K' },
      { f: 12, n: 3, seg: CP_FEET, pad: 22, dmg: 26, stun: 34, bstun: 10, kb: [0, 0], stop: 5, h: 'low', fx: 'rasteira', sfx: 'K' },
      { f: 24, n: 4, seg: CP_FEET, pad: 26, dmg: 62, stun: 34, bstun: 16, kb: [180, 0], akb: [160, 900], kd: true, gb: true, stop: 10, h: 'low', fx: 'gingaHuge', sfx: 'H', big: 2 },
    ],
    ev: [[9, 'cpSweep'], [24, 'cpStomp']],
    cancel: ['X'], cw: [25, 40],
  },

  // ---------- chute ↑ : lançador ----------
  // ---------- chute ↑ : lançador ----------
  // subida do macaco: pula atrás do lançado com a perna esticada para cima
  KU2: {
    name: 'Subida do Macaco', s: 6, a: 4, r: 18, landEnds: true, landLag: 8,
    anim: [[0, 'cpPCrescent'], [2, { p: 'cpMacaco', rot: 0, gh: 0.3 }, 'o'], [6, { p: 'cpCAirKickUp', gh: 0.8 }, 'snap'], [10, { p: 'cpCAirKickUp', gh: 0.3 }], [18, { p: 'cpFall', gh: 0 }, 'o'], [28, 'cpFall']],
    script(M, F, O, f) { if (f === 2) leapAfter(F, O, -1150, 260); },
    hits: [{ f: 6, n: 4, seg: CP_LEGF, pad: 24, dmg: 40, stun: 30, kb: [60, -760], akb: [60, -820], stop: 5, h: 'mid', fx: 'ginga', sfx: 'K' }],
    ev: [[2, 'cpSand'], [6, 'cpArc']],
  },
  // bananeira chutando: o mestre cai de mãos no chão debaixo do oponente lançado e, de ponta-cabeça,
  // mantém o oponente no ar com os calcanhares (três chutes para cima sem sair do chão); a finta de
  // descer da bananeira e o macaco: os dois pés o lançam alto
  KCU: {
    name: 'Bananeira Chutando', s: 4, a: 24, r: 20, multi: true,
    anim: [
      [0, 'cpCAirKickUp'], [3, { p: 'cpAuW', gh: 0.4 }, 'o'], [6, { p: 'cpBananeira', rot: 180, gh: 0.6 }, 'o'],
      [8, { p: 'cpCBanKickA', rot: 180, gh: 0.9 }, 'snap'], [11, { p: 'cpBananeira', rot: 180 }, 'o'], [13, { p: 'cpCBanKickB', rot: 180, gh: 0.9 }, 'snap'],
      [16, { p: 'cpBananeira', rot: 180 }, 'o'], [18, { p: 'cpCBanKickA', rot: 180, gh: 0.9 }, 'snap'], [21, { p: 'cpBananeira', rot: 180, fF: [12, -40], fB: [-12, -40], glow: 0.8 }, 'o'],
      [24, { p: 'cpBananeira', rot: 190, fF: [6, -50], fB: [-6, -50], glow: 1 }], [28, { p: 'cpCBanBoth', rot: 200, gh: 1, glow: 1 }, 'snap'],
      [33, { p: 'cpMacaco', rot: 300, gh: 0.5 }, 'o'], [40, { p: 'cpFall', rot: 360, gh: 0, glow: 0 }, 'sine'], [48, { p: 'cpFall', rot: 360 }],
    ],
    impulse: [[27, -560, -60]],
    script(M, F, O, f) {
      cpFinta(M, F, O, f, 22, { p: 'cpAu', rot: 270, dy: -10 });
      // a subida do macaco deixou o mestre no ar: ele desce de mãos no chão antes da bananeira
      if (f >= 1 && f <= 5 && F.y < 0) cpSteerF(F, F.x, F.y * (f >= 4 ? 0 : 0.45));
      // os calcanhares da bananeira o mantêm no ar, logo acima dos pés do mestre (ele quase não sobe nem cai)
      if (f >= 2 && f <= 27 && O.st === 'juggle') {
        const ty = -78 - 10 * Math.sin(f * 0.9), tx = F.x + F.face * 40;
        O.vx = clamp((tx - O.x) * 9, -500, 500);
        O.vy = clamp((ty - O.y) * 9, -600, 600) - statsOf(O).gravity * O.grav * DT;
        O.sf = Math.min(O.sf, 4);
      }
    },
    hits: [
      { f: 8, n: 3, seg: [CP_LEGF, CP_LEGB], pad: 24, dmg: 24, stun: 28, kb: [0, -300], akb: [0, -300], stop: 3, h: 'mid', fx: 'ginga', sfx: 'K' },
      { f: 13, n: 3, seg: [CP_LEGF, CP_LEGB], pad: 24, dmg: 24, stun: 28, kb: [0, -300], akb: [0, -300], stop: 3, h: 'mid', fx: 'ginga', sfx: 'K' },
      { f: 18, n: 3, seg: [CP_LEGF, CP_LEGB], pad: 24, dmg: 24, stun: 30, kb: [0, -300], akb: [0, -300], stop: 3, h: 'mid', fx: 'ginga', sfx: 'K' },
      { f: 28, n: 4, seg: CP_FEET, pad: 26, dmg: 60, stun: 36, kb: [200, -1250], akb: [200, -1250], stop: 10, h: 'mid', fx: 'gingaHuge', sfx: 'K', big: 2 },
    ],
    ev: [[6, 'cpBanana'], [8, 'cpArc'], [13, 'cpArcB'], [18, 'cpArc'], [28, 'cpArc']],
    cancel: ['X'], cw: [29, 40],
  },

  // ---------- chute ← : contra-giro ----------
  // ---------- chute ← : contra-giro ----------
  // calcanheira fisgada: dispara girando e o calcanhar fisga o oponente pela nuca, trazendo-o de volta
  KB2: {
    name: 'Calcanheira Fisgada', s: 6, a: 4, r: 18,
    anim: [[0, { p: 'cpPCalcanheira', turn: 2 }], [3, { p: 'cpPChamber', turn: 2.5, gh: 0.4 }, 'i2'], [6, { p: 'cpCHookKick', turn: 3, gh: 0.9 }, 'snap'], [10, { p: 'cpCHookKick', turn: 3.15, gh: 0.3 }], [17, { p: 'ready', turn: 4, gh: 0 }, 'o'], [28, { p: 'ready', turn: 4 }, 'sine']],
    vel: [[0, 0], [2, 960], [7, 360], [10, 0]],
    hits: [{ f: 6, n: 4, seg: CP_LEGB, pad: 22, dmg: 40, stun: 26, bstun: 13, kb: [0, 0], akb: [0, -300], pullTo: 80, stop: 5, h: 'high', fx: 'ginga', sfx: 'K' }],
    ev: [[2, 'cpSpin']],
  },
  // gancho da roda: martelo cruzado, a finta da bênção (que empurraria para a frente) e o gancho: o
  // calcanhar fisga a nuca do oponente e, girando, o mestre o leva em volta de si rente ao chão — ele
  // passa para trás do mestre —, chuta de costas na passagem e fecha com a armada do novo lado
  KCB: {
    name: 'Gancho da Roda', s: 4, a: 30, r: 18, multi: true, noPush: [9, 26],
    anim: [
      [0, 'cpCHookKick'], [2, { p: 'cpMarteloW', fB: [20, -40] }, 'o'], [4, { p: 'cpCMarteloB', gh: 0.7 }, 'snap'], [7, { p: 'cpBencaoW', gh: 0.2 }, 'o'],
      [9, { p: 'cpPChamber', turn: 0.5, gh: 0.4 }, 'i2'], [11, { p: 'cpCHookKick', turn: 1, gh: 0.9, glow: 0.6 }, 'snap'],
      [15, { p: 'cpCHookKick', turn: 1.35, fB: [-90, -70], gh: 0.8 }, 'l'], [19, { p: 'cpPCalcanheira', turn: 1.7, gh: 0.9 }, 'l'], [22, { p: 'cpPCalcanheira', turn: 2, gh: 0.6 }, 'l'],
      [25, { p: 'cpArmadaW', turn: 2.2, glow: 0.8 }, 'o'], [28, { p: 'cpArmadaMid', turn: 2.6 }, 'i2'], [31, { p: 'cpArmada', turn: 3, gh: 1, glow: 1 }, 'snap'],
      [37, { p: 'cpArmada', turn: 3, fB: [-54, -150], gh: 0.4 }], [52, { p: 'ready', turn: 4, gh: 0, glow: 0 }, 'sine'],
    ],
    vel: [[0, 0], [2, 160], [6, 0], [28, 0], [30, 140], [33, 0]],
    script(M, F, O, f) {
      cpFinta(M, F, O, f, 7, { p: 'cpBencao' });
      if (f === 12 && (F.hitMask & 2)) F.cpOrb = { side: F.face, at: F.mvAt };
      const R = F.cpOrb;
      if (!R || R.at !== F.mvAt) return;
      // o oponente orbita em volta do mestre, rente ao chão: da frente (ângulo 0) para trás (π)
      if (f >= 12 && f <= 24) {
        const a = Math.PI * Ease.io((f - 11) / 13);
        cpHoldAt(O, F.x + R.side * Math.cos(a) * 82, -26 - Math.sin(a) * 54);
      }
      if (f === 24) { F.face = sgn(O.x - F.x) || -R.side; emit(M, 'mvfx', F, { name: 'cpSpin', o: {}, mv: 'KCB' }); }
    },
    hits: [
      { f: 4, n: 3, seg: CP_HEEL, pad: 20, dmg: 26, stun: 30, bstun: 10, kb: [0, 0], stop: 4, h: 'high', fx: 'ginga', sfx: 'K' },
      { f: 11, n: 2, seg: CP_LEGB, pad: 24, dmg: 26, stun: 40, bstun: 10, kb: [0, 0], akb: [0, -200], stop: 5, h: 'high', fx: 'gingaBig', sfx: 'K' },
      { f: 19, n: 3, seg: CP_LEGB, pad: 30, dmg: 26, stun: 34, bstun: 10, kb: [0, 0], akb: [0, -200], stop: 4, h: 'mid', fx: 'ginga', sfx: 'K' },
      { f: 31, n: 4, seg: CP_LEGB, pad: 24, dmg: 58, stun: 34, bstun: 16, kb: [1000, -260], akb: [1000, -280], wb: true, stop: 10, h: 'high', fx: 'gingaHuge', sfx: 'H', big: 2 },
    ],
    ev: [[11, 'cpArcB'], [15, 'cpSpin'], [31, 'cpArcB']],
    cancel: ['X'], cw: [32, 44],
  },
});
