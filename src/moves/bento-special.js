// Bento, o Barqueiro das Duas Margens (id bento, prefixo bnt) · Travessia · motor 5.0 — especiais, supremo e IA.
// As quatro REMADAS (SN Remada, SF Cruzar o Canal, HD Fundo de Areia, HB Virar a Balsa) têm duas versões escritas à
// mão: a de Pá (longa, lenta, forte) e a de Cabo (`~C`: curta, rápida, mais fraca), cada uma com poses, caixas e tempos
// próprios. A versão é fixada no começo pela ponta de partida (bntAfterState, moves/bento.js) e o roteiro inverte a
// ponta no primeiro quadro ativo. A passagem das mãos pelo cabo (o remo gira por cima) acontece na recuperação: o golpe
// de Pá termina desenhado em Cabo e o de Cabo termina em Pá (`bntFlip`: os quadros dessa passagem, lidos pela vista).
// SD (Troca de Mão) é o giro curto que inverte por escolha no quadro 12. SU, SB, JS e JSD não mexem na ponta (as
// versões de Cabo deles saem do gerador em bento-extra.js). O supremo Última Travessia e a IA ficam no fim.
'use strict';

// a inversão de uma pose da biblioteca (sem mexer nas mãos): sum 76 = Pá ↔ Cabo; sum 150 = o mesmo remo de pontas
// trocadas (poses em que uma ponta toca o chão: a pá plantada vira o anel plantado)
const BNT_SUM_ENDS = 150;
function bntFlipPose(p, sum = BNT_SUM) {
  const q = Object.assign({}, p);
  q.sa = (p.sa !== undefined ? p.sa : BNT_GRIP.sa) - 180;
  q.sg = sum - (p.sg !== undefined ? p.sg : BNT_GRIP.sg);
  const sb = p.sb !== undefined ? p.sb : BNT_GRIP.sb;
  q.sb = sb < 0 ? sb : sum - sb;
  return q;
}
// o quadro em que cada remada vira (a ficha: "s" da versão em curso)
const bntRowMv = d => Object.assign({ bntRow: true, script: bntRowScript, cancel: ['X'], special: true }, d);

Object.assign(BNT_DEF.poses, bntPoses({
  // a guarda em Cabo: o mesmo corpo e as mesmas mãos, o anel 20 u à frente e a pá atrás
  bntReadyC: bntFlipPose(BNT_DEF.poses.ready),
  // ---- SN de Pá: a remada em linha — recolhe o remo na cintura e empurra a pá reto, rente ao peito do rival ----
  bntRowW: { hip: [-14, -72], ln: -4, hd: 4, hF: [10, 14], hB: [-24, 22], fF: [34, 0], fB: [-46, 0], sa: 6, aux: 0.2 },
  bntRow: { hip: [4, -66], ln: 18, hd: -8, hF: [40, 12], hB: [16, 18], fF: [62, 0], fB: [-40, 0], sa: 4, glow: 1, aux: 0.5 },
  bntRowEnd: { hip: [2, -70], ln: 12, hd: -4, hF: [34, 12], hB: [6, 20], fF: [52, 0], fB: [-40, 0], sa: 12, glow: 0.6, aux: 0.2 },
  // ---- SN de Cabo: a estocada curta do anel ----
  bntJabCW: { hip: [-8, -74], ln: 2, hd: 2, hF: [18, 6], hB: [-8, 18], fF: [36, 0], fB: [-40, 0], sa: 176, sg: 20, sb: 62 },
  bntJabC: { hip: [4, -72], ln: 14, hd: -6, hF: [26, 0], hB: [10, 10], fF: [52, 0], fB: [-38, 0], sa: 182, sg: 20, sb: 62, aux: 0.3 },
  bntJabCEnd: { hip: [0, -74], ln: 8, hd: -2, hF: [28, 4], hB: [4, 14], fF: [46, 0], fB: [-38, 0], sa: 172, sg: 20, sb: 62 },
  // ---- SF de Pá: cruzar o canal — a pá sobe, o passo largo e a pá desce num arco ----
  bntCrossW: { hip: [-10, -74], ln: -10, hd: 6, hF: [14, -36], hB: [-10, -14], fF: [32, 0], fB: [-44, 0], sa: -70, aux: 0.3 },
  bntCrossArc: { hip: [8, -68], ln: 16, hd: -6, hF: [38, -16], hB: [12, -4], fF: [60, 0], fB: [-38, 0], sa: -30, glow: 1, aux: 0.5 },
  bntCross: { hip: [14, -64], ln: 24, hd: -10, hF: [26, 6], hB: [14, 10], fF: [70, 0], fB: [-34, 0], sa: 16, glow: 1, aux: 0.7 },
  bntCrossEnd: { hip: [10, -68], ln: 16, hd: -4, hF: [34, 8], hB: [8, 14], fF: [62, 0], fB: [-40, 0], sa: 14, glow: 0.5, aux: 0.3 },
  // ---- SF de Cabo: o cabo junto ao ombro, passo curto ----
  bntShoulderCW: { hip: [-8, -74], ln: -2, hd: 4, hF: [10, -10], hB: [-14, 4], fF: [34, 0], fB: [-42, 0], sa: 196, sg: 20, sb: 62, aux: 0.2 },
  bntShoulderC: { hip: [12, -70], ln: 20, hd: -8, hF: [26, -8], hB: [10, -2], fF: [60, 0], fB: [-36, 0], sa: 186, sg: 20, sb: 62, aux: 0.5 },
  bntShoulderCEnd: { hip: [8, -72], ln: 12, hd: -4, hF: [28, 0], hB: [6, 8], fF: [54, 0], fB: [-38, 0], sa: 176, sg: 20, sb: 62 },
  // ---- HD de Pá: fundo de areia — agacha e a pá varre longe, rente às tábuas ----
  bntSandW: { hip: [-10, -56], ln: 14, hd: -2, hF: [8, 18], hB: [-22, 26], fF: [34, 0], fB: [-46, 0], sa: -10, aux: 0.2 },
  bntSand: { hip: [6, -44], ln: 32, hd: -14, hF: [46, 38], hB: [14, 38], fF: [70, 0], fB: [-46, 0], sa: 20, glow: 1, aux: 0.6 },
  bntSandEnd: { hip: [4, -52], ln: 24, hd: -8, hF: [36, 30], hB: [8, 32], fF: [62, 0], fB: [-46, 0], sa: 16, glow: 0.5, aux: 0.2 },
  // ---- HD de Cabo: o anel toca a canela de perto ----
  bntShinCW: { hip: [-6, -58], ln: 14, hd: -2, hF: [16, 20], hB: [-8, 28], fF: [34, 0], fB: [-42, 0], sa: 200, sg: 20, sb: 62 },
  bntShinC: { hip: [6, -46], ln: 28, hd: -10, hF: [26, 44], hB: [8, 46], fF: [56, 0], fB: [-44, 0], sa: 218, sg: 20, sb: 62, aux: 0.3 },
  bntShinCEnd: { hip: [2, -52], ln: 20, hd: -6, hF: [28, 34], hB: [4, 36], fF: [50, 0], fB: [-42, 0], sa: 206, sg: 20, sb: 62 },
  // ---- HB de Pá: virar a balsa — a pá sai alta por trás do ombro e abre um arco largo até a frente ----
  bntRaftW: { hip: [-12, -74], ln: -12, hd: 8, hF: [2, -30], hB: [-18, -6], fF: [32, 0], fB: [-46, 0], sa: -128, aux: 0.4 },
  bntRaftArc: { hip: [4, -72], ln: 6, hd: -2, hF: [24, -36], hB: [2, -14], fF: [46, 0], fB: [-42, 0], sa: -70, glow: 1, aux: 0.7 },
  bntRaft: { hip: [12, -68], ln: 20, hd: -10, hF: [30, -4], hB: [14, 4], fF: [66, 0], fB: [-36, 0], sa: -4, glow: 1, aux: 1 },
  bntRaftEnd: { hip: [8, -70], ln: 14, hd: -4, hF: [34, 2], hB: [8, 10], fF: [58, 0], fB: [-38, 0], sa: -16, glow: 0.5, aux: 0.4 },
  // ---- HB de Cabo: o anel corta a aproximação ----
  bntCheckCW: { hip: [-8, -74], ln: 0, hd: 2, hF: [16, -2], hB: [-8, 10], fF: [34, 0], fB: [-42, 0], sa: 168, sg: 20, sb: 62 },
  bntCheckC: { hip: [4, -74], ln: 14, hd: -6, hF: [32, -10], hB: [10, -2], fF: [50, 0], fB: [-38, 0], sa: 190, sg: 20, sb: 62, aux: 0.3 },
  // ---- SD: troca de mão — meia-volta do quadril, o cabo empurrado à frente e o remo girando por cima ----
  bntSwapW: { hip: [-8, -72], ln: -2, hd: 4, hF: [18, -8], hB: [-6, 14], fF: [32, 0], fB: [-46, 0], sa: -60, turn: 0.15, aux: 0.4 },
  bntSwapHit: { hip: [8, -70], ln: 16, hd: -6, hF: [30, -10], hB: [14, 4], fF: [56, 0], fB: [-38, 0], sa: -40, aux: 0.8 },
  // ---- SU: levantar âncora — o cabo atravessado sobe por cima da cabeça com as duas mãos ----
  bntAnchorUpW: { hip: [-4, -58], ln: 14, hd: -2, hF: [28, 24], hB: [4, 30], fF: [36, 0], fB: [-40, 0], sa: -6, aux: 0.2 },
  bntAnchorMid: { hip: [4, -86], ln: 4, hd: -12, hF: [38, -26], hB: [8, -20], fF: [34, -2], fB: [-32, 0], sa: -4, aux: 0.5 },
  bntAnchorUp: { hip: [4, -92], ln: -6, hd: -18, hF: [40, -48], hB: [0, -46], fF: [28, -4], fB: [-30, 0], sa: -2, glow: 0.4, aux: 0.6 },
  // ---- SB: soltar a amarra — planta a pá à frente, ergue o joelho e se empurra para trás no remo ----
  bntMoorW: { hip: [-4, -78], ln: 6, hd: 0, hF: [30, 18], hB: [8, 0], fF: [34, 0], fB: [-40, 0], sa: 44, sg: 20, sb: 2 },
  bntMoorKnee: { hip: [4, -86], ln: -4, hd: 4, hF: [36, 30], hB: [16, 12], fF: [32, -48], fB: [-30, 0], sa: 54, sg: 20, sb: 2, aux: 0.4 },
  bntMoorPush: { hip: [-18, -84], ln: -10, hd: 8, hF: [44, 34], hB: [24, 16], fF: [30, -40], fB: [-36, 0], sa: 48, sg: 20, sb: 2, aux: 0.6 },
  // ---- JS: garça do cais — joelhada horizontal no ar com o remo deitado ----
  bntHeronW: { hip: [0, -90], ln: -10, hd: 4, hF: [22, -4], hB: [-12, 4], fF: [10, -50], fB: [-18, -22], sa: -6, aux: 0.3 },
  bntHeron: { hip: [0, -88], ln: 10, hd: -6, hF: [62, 4], hB: [22, 8], fF: [58, -62], fB: [-30, -20], sa: 2, aux: 0.6 },
  // ---- JSD: medir o fundo — desce com os dois pés, o remo apontado para o piso ----
  bntSoundW: { hip: [0, -92], ln: -8, hd: 4, hF: [24, -20], hB: [4, -10], fF: [20, -44], fB: [-8, -40], sa: 70, aux: 0.3 },
  bntSound: { hip: [8, -88], ln: 4, hd: 10, hF: [30, 30], hB: [16, 20], fF: [46, -8], fB: [26, -4], sa: 84, glow: 0.6, aux: 0.6 },
  // ---- X: o toque de proa e a travessia ----
  bntXRaise: { hip: [-4, -78], ln: 2, hd: 0, hF: [26, -6], hB: [8, 14], fF: [34, 0], fB: [-40, 0], sa: -90, glow: 0.3 },
  bntXTouch: { hip: [10, -72], ln: 16, hd: -6, hF: [46, 2], hB: [24, 12], fF: [56, 0], fB: [-38, 0], sa: -64, glow: 0.6, aux: 0.4 },
  bntXDip: { hip: [6, -72], ln: 18, hd: -8, hF: [40, -10], hB: [16, 6], fF: [44, 0], fB: [-36, 0], sa: 66, sg: 30, sb: 6, aux: 0.4 },
  bntXPull: { hip: [-10, -70], ln: -6, hd: 4, hF: [4, 20], hB: [-20, 4], fF: [40, 0], fB: [-38, 0], sa: 112, sg: 30, sb: 6, glow: 1, aux: 0.6 },
  bntXPlant: { hip: [8, -82], ln: 10, hd: -6, hF: [36, -30], hB: [30, -10], fF: [34, 0], fB: [-36, 0], sa: 90, sg: 24, sb: 4, aux: 0.5 },
  bntXVault: { hip: [0, -96], ln: 30, hd: -4, hF: [26, 14], hB: [16, 10], fF: [30, -48], fB: [-8, -54], sa: 90, sg: 24, sb: 4, aux: 1 },
  bntXProw: { hip: [6, -48], ln: 26, hd: -10, hF: [34, 26], hB: [8, 30], fF: [46, 0], fB: [-40, 0], sa: 12, aux: 0.6 },
  bntXStand: { hip: [-4, -80], ln: 4, hd: -6, hF: [30, -38], hB: [10, -20], fF: [38, 0], fB: [-38, 0], sa: -96, glow: 0.4, aux: 0.2 },
}));
// as poses em que uma ponta toca o chão: a versão de Cabo troca as pontas (o anel fica plantado no lugar da pá)
const BNT_PLANTED = new Set(['bntMoorW', 'bntMoorKnee', 'bntMoorPush', 'bntLean', 'bntHatTip', 'bntTired', 'bntPlant', 'bntPlantKick']);

Object.assign(MOVES.bento, {
  // ---------- SN: Remada ----------
  SN: bntRowMv({
    name: 'Remada', s: 13, a: 4, r: 18, bntGrip: 0, bntFlip: [24, 32],
    desc: 'A pá alcança em linha, longe e lenta; o cabo responde com uma estocada curta do anel. Cada remada troca a ponta do remo no instante em que golpeia, acertando ou não.',
    anim: [[0, 'ready'], [6, { p: 'bntRowW', gh: 0.1 }, 'o'], [12, { p: 'bntRowW', hip: [-16, -70] }, 'sine'], [13, { p: 'bntRow', gh: 0.9 }, 'snap'], [16, { p: 'bntRow', gh: 0.5 }, 'sine'],
      [22, { p: 'bntRowEnd', gh: 0 }, 'o'], [24, 'bntRowEnd', 'sine'], [32, { p: 'bntReadyC', sa: -204 }, 'sine'], [35, 'bntReadyC', 'sine']],
    vel: [[0, 0], [10, 0], [12, 140], [15, 40], [17, 0]],
    hits: [{ f: 13, n: 4, seg: BNT_OAR_PA, pad: 16, dmg: 50, stun: 22, bstun: 15, kb: [320, 0], stop: 8, h: 'mid', fx: 'bntPaddleHit', sfx: 'bntWet', big: 1, chip: 4 }],
    ev: [[6, 'bntCoatFx'], [13, 'bntPaddleFx']],
    cw: [13, 26],
  }),
  'SN~C': bntRowMv({
    name: 'Remada (Cabo)', hidden: true, s: 7, a: 3, r: 13, bntGrip: 1, bntFlip: [12, 20],
    anim: [[0, { p: 'bntReadyC' }], [4, { p: 'bntJabCW', gh: 0.1 }, 'o'], [7, { p: 'bntJabC', gh: 0.6 }, 'snap'], [10, { p: 'bntJabC', gh: 0.2 }, 'sine'],
      [12, { p: 'bntJabCEnd', gh: 0 }, 'o'], [20, { p: 'ready', sa: 336 }, 'sine'], [23, 'ready', 'sine']],
    vel: [[0, 0], [3, 160], [7, 40], [9, 0]],
    hits: [{ f: 7, n: 3, seg: BNT_OAR_CABO, pad: 16, dmg: 34, stun: 18, bstun: 11, kb: [180, 0], stop: 5, h: 'mid', fx: 'bntRingHit', sfx: 'bntTap' }],
    ev: [[7, 'bntRingFx']],
    cw: [7, 18],
  }),
  // ---------- SF: Cruzar o Canal ----------
  SF: bntRowMv({
    name: 'Cruzar o Canal', s: 15, a: 6, r: 20, bntGrip: 0, bntFlip: [30, 38],
    desc: 'Atravessa com um passo largo e desce a pá num arco à frente; em Cabo, encurta o passo e crava o anel junto ao ombro. Troca a ponta no primeiro quadro ativo.',
    anim: [[0, 'ready'], [8, { p: 'bntCrossW', gh: 0.2 }, 'o'], [14, { p: 'bntCrossW', hip: [-12, -72] }, 'sine'], [15, { p: 'bntCrossArc', gh: 1 }, 'snap'], [18, { p: 'bntCross', gh: 0.8 }, 'o'],
      [21, { p: 'bntCross', gh: 0.3 }, 'sine'], [28, { p: 'bntCrossEnd', gh: 0 }, 'o'], [30, 'bntCrossEnd', 'sine'], [38, { p: 'bntReadyC', sa: -204 }, 'sine'], [41, 'bntReadyC', 'sine']],
    vel: [[0, 0], [8, 60], [12, 240], [18, 200], [22, 0]],
    hits: [{ f: 15, n: 6, seg: BNT_OAR_PA, pad: 18, dmg: 62, stun: 26, bstun: 17, kb: [440, -120], akb: [420, -380], stop: 9, h: 'mid', fx: 'bntPaddleHit', sfx: 'bntSplash', big: 1, chip: 6 }],
    ev: [[8, 'bntCoatFx'], [12, 'bntStepFx'], [15, 'bntArcFx']],
    cw: [15, 30],
  }),
  'SF~C': bntRowMv({
    name: 'Cruzar o Canal (Cabo)', hidden: true, s: 9, a: 4, r: 15, bntGrip: 1, bntFlip: [16, 25],
    anim: [[0, { p: 'bntReadyC' }], [5, { p: 'bntShoulderCW', gh: 0.2 }, 'o'], [9, { p: 'bntShoulderC', gh: 0.8 }, 'snap'], [13, { p: 'bntShoulderC', gh: 0.3 }, 'sine'],
      [16, { p: 'bntShoulderCEnd', gh: 0 }, 'o'], [25, { p: 'ready', sa: 336 }, 'sine'], [28, 'ready', 'sine']],
    vel: [[0, 0], [4, 140], [9, 220], [12, 0]],
    hits: [{ f: 9, n: 4, seg: BNT_OAR_CABO, pad: 18, dmg: 44, stun: 22, bstun: 14, kb: [280, 0], stop: 7, h: 'mid', fx: 'bntRingHit', sfx: 'bntTap', big: 1 }],
    ev: [[4, 'bntStepFx'], [9, 'bntRingFx']],
    cw: [9, 22],
  }),
  // ---------- HD: Fundo de Areia ----------
  HD: bntRowMv({
    name: 'Fundo de Areia', s: 14, a: 5, r: 20, bntGrip: 0, bntFlip: [28, 36],
    desc: 'Agacha e a pá varre longe, rente ao convés, levantando quem pisa na linha; em Cabo, o anel toca a canela de perto e derruba. Troca a ponta ao golpear.',
    anim: [[0, 'ready'], [6, { p: 'bntSandW', gh: 0.1 }, 'o'], [13, { p: 'bntSandW', hip: [-12, -52] }, 'sine'], [14, { p: 'bntSand', gh: 1 }, 'snap'], [19, { p: 'bntSand', gh: 0.4 }, 'sine'],
      [26, { p: 'bntSandEnd', gh: 0 }, 'o'], [28, 'bntSandEnd', 'sine'], [36, { p: 'bntReadyC', sa: -204 }, 'sine'], [39, 'bntReadyC', 'sine']],
    hits: [{ f: 14, n: 5, seg: BNT_OAR_PA, pad: 16, dmg: 58, stun: 24, bstun: 16, kb: [220, -400], akb: [220, -420], stop: 8, h: 'low', fx: 'bntPaddleHit', sfx: 'bntSplash', big: 1 }],
    ev: [[6, 'bntCoatFx'], [14, 'bntSweepFx']],
    cw: [14, 28],
  }),
  'HD~C': bntRowMv({
    name: 'Fundo de Areia (Cabo)', hidden: true, s: 8, a: 3, r: 16, bntGrip: 1, bntFlip: [14, 23],
    anim: [[0, { p: 'bntReadyC' }], [4, { p: 'bntShinCW', gh: 0.1 }, 'o'], [8, { p: 'bntShinC', gh: 0.6 }, 'snap'], [11, { p: 'bntShinC', gh: 0.2 }, 'sine'],
      [14, { p: 'bntShinCEnd', gh: 0 }, 'o'], [23, { p: 'ready', sa: 336 }, 'sine'], [27, 'ready', 'sine']],
    vel: [[0, 0], [3, 100], [8, 0]],
    hits: [{ f: 8, n: 3, seg: BNT_OAR_CABO, pad: 16, dmg: 42, stun: 22, bstun: 13, kb: [100, -440], akb: [100, -440], stop: 6, h: 'low', fx: 'bntRingHit', sfx: 'bntTap' }],
    ev: [[8, 'bntRingFx']],
    cw: [8, 20],
  }),
  // ---------- HB: Virar a Balsa ----------
  HB: bntRowMv({
    name: 'Virar a Balsa', s: 14, a: 6, r: 18, bntGrip: 0, bntFlip: [27, 35],
    desc: 'A pá sai alta por trás do ombro e abre um arco largo que empurra o rival para longe; em Cabo, o anel corta a aproximação num toque rápido. Troca a ponta ao golpear.',
    anim: [[0, 'ready'], [7, { p: 'bntRaftW', gh: 0.2 }, 'o'], [13, { p: 'bntRaftW', hip: [-14, -72] }, 'sine'], [14, { p: 'bntRaftArc', gh: 1 }, 'snap'], [16, { p: 'bntRaft', gh: 0.9 }, 'o'],
      [20, { p: 'bntRaft', gh: 0.3 }, 'sine'], [27, { p: 'bntRaftEnd', gh: 0 }, 'o'], [35, { p: 'bntReadyC', sa: -204 }, 'sine'], [38, 'bntReadyC', 'sine']],
    vel: [[0, 0], [10, 30], [14, 90], [19, 30], [22, 0]],
    hits: [{ f: 14, n: 6, seg: BNT_OAR_PA, pad: 18, dmg: 56, stun: 24, bstun: 16, kb: [560, -120], akb: [520, -380], stop: 9, h: 'mid', fx: 'bntPaddleHit', sfx: 'bntSwish', big: 1, chip: 5 }],
    ev: [[7, 'bntCoatFx'], [14, 'bntArcFx']],
    cw: [14, 28],
  }),
  'HB~C': bntRowMv({
    name: 'Virar a Balsa (Cabo)', hidden: true, s: 6, a: 4, r: 14, bntGrip: 1, bntFlip: [13, 21],
    anim: [[0, { p: 'bntReadyC' }], [3, { p: 'bntCheckCW', gh: 0.1 }, 'o'], [6, { p: 'bntCheckC', gh: 0.6 }, 'snap'], [10, { p: 'bntCheckC', gh: 0.2 }, 'sine'],
      [13, { p: 'bntJabCEnd', gh: 0 }, 'o'], [21, { p: 'ready', sa: 336 }, 'sine'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 120], [6, 20], [8, 0]],
    hits: [{ f: 6, n: 4, seg: BNT_OAR_CABO, pad: 18, dmg: 40, stun: 20, bstun: 13, kb: [280, 0], stop: 6, h: 'mid', fx: 'bntRingHit', sfx: 'bntTap' }],
    ev: [[6, 'bntRingFx']],
    cw: [6, 18],
  }),
  // ---------- SD: Troca de Mão (o giro que inverte no quadro 12) ----------
  SD: {
    name: 'Troca de Mão', s: 8, a: 5, r: 9, special: true, bntGrip: 0, bntFlip: [8, 15], script: bntSdScript,
    desc: 'Meia-volta curta do quadril: o cabo empurra o rival de perto enquanto o remo gira por cima e troca de mão. A ponta inverte no quadro 12, com ou sem alvo; interrompido antes, não inverte.',
    anim: [[0, 'ready'], [4, { p: 'bntSwapW', gh: 0.2 }, 'o'], [8, { p: 'bntSwapHit', gh: 0.8 }, 'snap'], [12, { p: 'bntSwapHit', sa: -130, sg: 38, sb: 38, gh: 0.4 }, 'sine'],
      [15, { p: 'bntSwapHit', sa: -220, sg: 20, sb: 62, gh: 0 }, 'sine'], [22, 'bntReadyC', 'sine']],
    vel: [[0, 0], [3, 120], [8, 60], [11, 0]],
    hits: [{ f: 8, n: 5, seg: [BNT_SHAFT, ['hF', 'sh']], pad: 24, dmg: 36, stun: 20, bstun: 12, kb: [220, 0], stop: 6, h: 'mid', fx: 'bntWoodHit', sfx: 'bntRingFlip' }],
    ev: [[4, 'bntCoatFx'], [8, 'bntSpinFx']],
  },
  'SD~C': {
    name: 'Troca de Mão (Cabo)', hidden: true, s: 8, a: 5, r: 9, special: true, bntGrip: 1, bntFlip: [8, 15], script: bntSdScript,
    anim: [[0, { p: 'bntReadyC' }], [4, { p: 'bntSwapW', sa: 120, sg: 20, sb: 62, gh: 0.2 }, 'o'], [8, { p: 'bntSwapHit', sa: 140, sg: 20, sb: 62, gh: 0.8 }, 'snap'],
      [12, { p: 'bntSwapHit', sa: 230, sg: 38, sb: 38, gh: 0.4 }, 'sine'], [15, { p: 'bntSwapHit', sa: 320, sg: 56, sb: 14, gh: 0 }, 'sine'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 120], [8, 60], [11, 0]],
    hits: [{ f: 8, n: 5, seg: [BNT_SHAFT, ['hF', 'sh']], pad: 24, dmg: 36, stun: 20, bstun: 12, kb: [220, 0], stop: 6, h: 'mid', fx: 'bntWoodHit', sfx: 'bntRingFlip' }],
    ev: [[4, 'bntCoatFx'], [8, 'bntSpinFx']],
  },
  // ---------- SU: Levantar Âncora (antiaéreo, mantém a ponta) ----------
  SU: {
    name: 'Levantar Âncora', s: 8, a: 7, r: 20, special: true,
    desc: 'Agacha e empurra o remo atravessado por cima da cabeça com as duas mãos, como quem iça a âncora: cobre os saltos e lança para o alto. Não mexe na ponta.',
    anim: [[0, 'ready'], [4, { p: 'bntAnchorUpW', gh: 0.2 }, 'o'], [8, { p: 'bntAnchorMid', gh: 1 }, 'snap'], [11, { p: 'bntAnchorUp', gh: 0.8 }, 'o'], [15, { p: 'bntAnchorUp', gh: 0.3 }, 'sine'],
      [24, { p: 'bntFall', gh: 0 }, 'o'], [35, 'ready', 'sine']],
    vel: [[0, 0], [4, 200], [8, 60], [10, 0]],
    hits: [{ f: 8, n: 7, seg: [BNT_SHAFT, ['sh', 'hF']], pad: 28, dmg: 56, stun: 34, bstun: 14, kb: [140, -640], akb: [140, -680], stop: 8, h: 'mid', fx: 'bntWoodHit', sfx: 'bntRope', big: 1, jp: 0 }],
    ev: [[4, 'bntRopeFx'], [8, 'bntHoistFx']],
    cancel: ['X'], cw: [8, 24],
  },
  // ---------- SB: Soltar a Amarra (recua no remo, joelho erguido, mantém a ponta) ----------
  SB: {
    name: 'Soltar a Amarra', s: 10, a: 6, r: 14, special: true,
    desc: 'Planta a pá à frente, ergue o joelho contra quem entra e se empurra para trás apoiado no remo, como quem solta a balsa do cais. Abre distância sem mexer na ponta.',
    anim: [[0, 'ready'], [5, { p: 'bntMoorW', gh: 0.2 }, 'o'], [10, { p: 'bntMoorKnee', gh: 0.8 }, 'snap'], [15, { p: 'bntMoorKnee', gh: 0.3 }, 'sine'], [20, { p: 'bntMoorPush', gh: 0 }, 'o'],
      [30, 'ready', 'sine']],
    vel: [[0, 0], [8, 40], [12, 0], [15, -120], [17, -520], [24, -160], [28, 0]],
    hits: [{ f: 10, n: 6, seg: [BNT_KNEE, BNT_LEG], pad: 22, dmg: 46, stun: 22, bstun: 14, kb: [380, -160], akb: [360, -380], stop: 7, h: 'mid', fx: 'bntKickHit', sfx: 'bntKick' }],
    ev: [[5, 'bntPlantFx'], [10, 'bntKickFx'], [16, 'bntRopeFx']],
    cancel: ['X'], cw: [10, 24],
  },
  // ---------- JS: Garça do Cais ----------
  JS: {
    name: 'Garça do Cais', s: 7, a: 6, r: 14, air: true, special: true, landLag: 7,
    desc: 'No ar, encolhe uma perna como a garça no poste do cais e solta a joelhada horizontal com o remo deitado junto ao peito. Não mexe na ponta.',
    anim: [[0, { p: 'bntFall' }], [3, { p: 'bntHeronW', gh: 0.2 }, 'o'], [7, { p: 'bntHeron', gh: 0.9 }, 'snap'], [13, { p: 'bntHeron', gh: 0.4 }, 'sine'], [27, { p: 'bntFall', gh: 0 }, 'sine']],
    impulse: [[7, -80, 380]],
    hits: [{ f: 7, n: 6, seg: [BNT_KNEE, BNT_LEG, BNT_SHAFT], pad: 24, dmg: 52, stun: 22, kb: [380, -200], akb: [360, -360], stop: 7, h: 'high', fx: 'bntKickHit', sfx: 'bntKick', big: 1 }],
    ev: [[3, 'bntCoatFx'], [7, 'bntKickFx']],
    cancel: ['X'], cw: [7, 18],
  },
  // ---------- JSD: Medir o Fundo (vulnerável se errar) ----------
  JSD: {
    name: 'Medir o Fundo', s: 6, a: 12, r: 22, air: true, special: true, landEnds: true, landLag: 16,
    desc: 'Desce reto com os dois pés e o remo apontado para o piso, como quem mede a profundidade antes de saltar na água. No chão, assenta o remo e fica exposto se errou.',
    anim: [[0, { p: 'bntFall' }], [3, { p: 'bntSoundW', gh: 0.2 }, 'o'], [6, { p: 'bntSound', gh: 0.9 }, 'snap'], [18, { p: 'bntSound', gh: 0.5 }, 'sine'], [40, { p: 'bntFall', gh: 0 }, 'sine']],
    impulse: [[6, 1400, 80]],
    hits: [{ f: 6, n: 12, seg: [BNT_LEG_HIP, BNT_HEEL_LOW], pad: 24, dmg: 62, stun: 22, bstun: 14, kb: [140, -380], akb: [140, 640], gb: true, stop: 8, h: 'high', fx: 'bntKickHit', sfx: 'bntPlant', big: 1, chip: 4 }],
    ev: [[3, 'bntCoatFx'], [6, 'bntDiveFx']],
    onLand(M, F) { emit(M, 'mvfx', F, { name: 'bntSoundFx', o: {}, mv: F.mv }); },
  },
  // ---------- supremo: Última Travessia ----------
  X: {
    name: 'Última Travessia', super: true, special: true, freeze: 18,
    desc: 'Um toque de proa com o remo em pé confirma a cena: a água sobe, uma balsa de tinta se forma sob os dois e três remadas cruzam o rio; Bento crava o remo, salta por cima dele, cai na proa e a onda chega quando a balsa para.',
    s: 14, a: 6, r: 26,
    anim: [[0, 'ready'], [6, { p: 'bntXRaise', gh: 0.3 }, 'o'], [14, { p: 'bntXTouch', gh: 0.9 }, 'snap'], [20, { p: 'bntXTouch', gh: 0.3 }, 'sine'], [32, { p: 'bntXRaise', gh: 0 }, 'o'], [46, 'ready', 'sine']],
    vel: [[0, 0], [10, 60], [14, 120], [17, 0]],
    hits: [{ f: 14, n: 6, box: [-20, -190, 136, 190], dmg: 30, stun: 40, bstun: 26, kb: [60, -160], stop: 10, h: 'mid', fx: 'bntXTouchHit', sfx: 'bntXRow', chip: 20, g: 50, big: 2, cine: 'bntTravessia' }],
    ev: [[2, 'bntCallFx'], [14, 'bntTouchFx']],
  },
});

// ---------- cinemática do supremo: Última Travessia ----------
// o ritmo (quadros da cena) e o dano: 30 (toque) + 3 × 26 (remadas) + 36 (crava) + 50 (proa) + 80 (onda) = 274
const BNT_X_STROKES = [40, 70, 100];
const BNT_X_STROKE_DMG = 26, BNT_X_PLANT = 128, BNT_X_PLANT_DMG = 36, BNT_X_PROW = 176, BNT_X_PROW_DMG = 50;
const BNT_X_STOP = 190, BNT_X_FINAL = 214, BNT_X_FINAL_DMG = 80, BNT_X_LEN = 268;
BNT_DEF.anims['cine.bntTravessia'] = {
  k: [
    [0, { p: 'bntXTouch', gh: 0.4 }], [12, { p: 'bntXRaise', sq: 0.97 }, 'o'], [24, { p: 'bntXRaise', sq: 1 }, 'sine'],
    // três remadas: mergulha a pá à frente e puxa a água para trás
    ...BNT_X_STROKES.flatMap(f => [[f - 10, { p: 'bntXDip', gh: 0.2 }, 'o'], [f, { p: 'bntXPull', gh: 0.9 }, 'snap'], [f + 12, { p: 'bntXPull', gh: 0.2 }, 'sine']]),
    // crava o remo no fundo e salta por cima dele
    [BNT_X_PLANT - 10, { p: 'bntXDip', gh: 0.3 }, 'o'], [BNT_X_PLANT, { p: 'bntXPlant', gh: 1 }, 'snap'], [140, { p: 'bntXPlant', sq: 0.94 }, 'sine'],
    [152, { p: 'bntXVault', gh: 0.6 }, 'o'], [166, { p: 'bntXVault', rot: -16 }, 'sine'],
    // cai na proa
    [BNT_X_PROW, { p: 'bntXProw', gh: 1, rot: 0, sq: 0.9 }, 'snap'], [184, { p: 'bntXProw', sq: 1 }, 'o'],
    // a balsa para e a onda chega
    [BNT_X_STOP, { p: 'bntXStand', gh: 0.2 }, 'o'], [BNT_X_FINAL, { p: 'bntXStand', gh: 1 }, 'snap'], [230, { p: 'bntXStand', gh: 0.2 }, 'sine'], [BNT_X_LEN, 'ready', 'sine'],
  ],
  blend: 2,
};
// a travessia: a balsa leva os dois juntos (as remadas empurram a margem para trás); salta, cai na proa e a onda
CINE.bntTravessia = {
  len: BNT_X_LEN, aAnim: 'cine.bntTravessia',
  vAnim: [[0, 'cineHit'], [36, 'cineHitLoop'], [BNT_X_PLANT, 'cineHit'], [146, 'cineHitLoop'], [BNT_X_PROW, 'airHit'], [196, 'cineHitLoop'], [BNT_X_FINAL - 6, 'airHit']],
  setup(M, A, D) {
    bntInit(M, A);
    const f = A.face, lim = ARENA.half - ARENA.wallPad;
    const vx = clamp(D.x, -lim + 360, lim - 360), ax = vx - f * 150;
    const drift = k => f * k;
    emit(M, 'bntXSetup', A, { target: D.slot, cx: vx, side: f, ax });
    return {
      a: [[0, A.x, 0], [16, ax, 0, 'o'],
        ...BNT_X_STROKES.flatMap((g, k) => [[g, ax + drift(20 + k * 60), 0, 'sine'], [g + 16, ax + drift(60 + k * 60), 0, 'o']]),
        [BNT_X_PLANT, ax + drift(196), 0, 'sine'], [140, ax + drift(206), -20, 'o'], [158, ax + drift(260), -190, 'o'], [BNT_X_PROW - 2, vx + drift(110), -40, 'i2'],
        [BNT_X_PROW, vx + drift(118), 0, 'o'], [BNT_X_STOP, vx + drift(140), 0, 'o'], [BNT_X_LEN, vx + drift(146), 0, 'sine']],
      v: [[0, D.x, D.y], [16, vx, 0, 'o'],
        ...BNT_X_STROKES.flatMap((g, k) => [[g, vx + drift(26 + k * 60), -8, 'o'], [g + 16, vx + drift(60 + k * 60), 0, 'o']]),
        [BNT_X_PLANT, vx + drift(204), -14, 'o'], [150, vx + drift(206), 0, 'sine'], [BNT_X_PROW, vx + drift(214), -26, 'o'], [BNT_X_PROW + 10, vx + drift(236), -60, 'o'],
        [BNT_X_STOP, vx + drift(244), -20, 'sine'], [BNT_X_FINAL - 1, vx + drift(250), -30, 'sine']],
    };
  },
  events: [
    [2, 'bntXRiver'], [8, 'bntXRaft'],
    ...BNT_X_STROKES.map((g, k) => [g - 4, 'bntXStroke', { k }]),
    ...BNT_X_STROKES.map(g => [g, 'dmg', { dmg: BNT_X_STROKE_DMG, fx: 'bntSplashHit', sfx: 'bntXRow', big: 0 }]),
    [BNT_X_PLANT - 4, 'bntXPlantFx'], [BNT_X_PLANT, 'dmg', { dmg: BNT_X_PLANT_DMG, fx: 'bntWoodHit', sfx: 'bntXPlant', big: 1 }],
    [146, 'bntXVault'], [BNT_X_PROW, 'bntXProw'], [BNT_X_PROW, 'dmg', { dmg: BNT_X_PROW_DMG, fx: 'bntKickHit', sfx: 'bntPlant', big: 1 }],
    [BNT_X_STOP, 'bntXStop'], [BNT_X_STOP + 6, 'bntXWave'], [BNT_X_FINAL + 30, 'bntXSettle'],
  ],
  // devolve a ponta de partida ao sair da cena (a cena não é uma remada)
  step(M, A, D, f) {
    if (f >= BNT_X_LEN && A.bntTipX >= 0) { A.bntTip = A.bntTipX; A.bntTipX = -1; }
    void D;
  },
  final: { f: BNT_X_FINAL, hit: { dmg: BNT_X_FINAL_DMG, stun: 44, kb: [780, -600], akb: [780, -640], stop: 20, h: 'high', fx: 'bntXFinal', sfx: 'bntXFinal', big: 2 } },
  cam: [[0, 'mid', 1.0], [12, 'mid', 0.86], [40, 'mid', 0.84], [100, 'attacker', 0.94], [BNT_X_PLANT, 'mid', 0.9], [150, 'attacker', 1.0], [BNT_X_PROW, 'victim', 1.1],
    [BNT_X_STOP, 'mid', 0.84], [BNT_X_FINAL, 'victim', 1.22], [240, 'mid', 0.9], [BNT_X_LEN, 'mid', 1.0]],
};

// ---------- IA ----------
// o alcance que a IA lê é o da versão que sairia agora (a ponta em curso)
function bntAiReach(F, id) {
  const C = charOf(F), v = id + '~C';
  return moveReach(C, bntTipOf(F) === BNT_CABO && C.moves[v] ? v : id);
}
// a vontade por quadro livre (medida no equilíbrio: out/travessia/bento/equilibrio.mjs)
// (metade da primeira tentativa: remar mais perdia mais; 31,6% contra 23,7% no nível 8, semente 300, 396 partidas)
const BNT_AI = { pa: 0.045, paLow: 0.015, cross: 0.0175, cabo: 0.05, check: 0.06, shin: 0.025, sdFar: 0.025, sdNear: 0.015, after: 0.125, su: 0.07, j2: 0.012 };
// Em Pá, busca o limite do alcance (a remada que só a pá alcança); em Cabo, entra no espaço curto ou corta a
// aproximação; depois de uma remada defendida, escolhe entre o cabo curto, o chute e a Troca de Mão em segurança;
// gira o SD quando a ponta não serve para a distância
// o acerto vai ~22 u além do moveReach (o corpo do rival; medido contra a Iara em revisao/conecta.txt)
const BNT_AI_BODY = 22;
// o rival golpeando ao alcance: a defesa, a punição e o cérebro decidem (o gancho não passa na frente deles)
function bntAiThreat(O, dist) {
  if (O.st !== 'attack' || !O.mv) return false;
  const om = moveOf(O);
  return !!om && O.mf < om.s + om.a && dist < moveReach(charOf(O), O.mv) + 60;
}
// o pulo duplo na aproximação: pula, rema no ar no alto do primeiro e chega com um aéreo (chute ou Medir o Fundo)
function bntAiDoubleJump(AI, F, O) {
  const fwd = O.x > F.x ? IN.RIGHT : IN.LEFT;
  AI.plan = [{ bits: IN.UP | fwd, n: 3 }, { bits: fwd, n: 13 }, { bits: IN.UP | fwd, n: 2 }, { bits: fwd, n: 7 },
    { bits: (F2, O2) => (Math.abs(O2.x - F2.x) < 160 ? (O2.y - F2.y > 70 ? IN.SPECIAL | IN.DOWN : aiPick(AI, [IN.KICK, IN.SPECIAL, IN.HEAVY])) : 0), n: 2 }, { bits: fwd, n: 6 }];
  return 0;
}
function bntAiHook(AI, M, F, O, dist) {
  if (F.bntRound !== M.round || !aiFree(F)) return undefined;
  if (bntAiThreat(O, dist)) return undefined;
  const R = () => aiRand(AI), tip = bntTipOf(F, M), body = BNT_AI_BODY;
  if (F.meter >= 100 && dist < 150 && R() < 0.06) return IN.SUPER;
  if (dist > 280 && O.y > -40 && R() < BNT_AI.j2) return bntAiDoubleJump(AI, F, O);
  if (O.y < -80 && O.vy > -300 && dist < 170 && R() < BNT_AI.su) return aiPress(AI, F, 'SU');
  if (O.y < -40) return undefined;
  const sn = bntAiReach(F, 'SN') + body, sf = bntAiReach(F, 'SF') + body, hd = bntAiReach(F, 'HD') + body;
  // a remada defendida: o cabo já está na mão
  if (M.frame - (F.bntBlockedAt || -999) < 40) {
    const r = R();
    if (r < BNT_AI.after * 0.5 && dist < sn) return aiPress(AI, F, 'SN');
    if (r < BNT_AI.after * 0.8 && dist < 130) return aiPress(AI, F, 'K');
    if (r < BNT_AI.after && dist > 110) return aiPress(AI, F, 'SD');
    return undefined;
  }
  if (tip === BNT_PA) {
    // o limite do alcance: só a pá chega
    if (dist > sn - 70 && dist < sn && R() < BNT_AI.pa) return aiPress(AI, F, 'SN');
    if (dist > sn - 60 && dist < hd && O.st !== 'block' && R() < BNT_AI.paLow) return aiPress(AI, F, 'HD');
    if (dist > sn && dist < sf && R() < BNT_AI.cross) return aiPress(AI, F, 'SF');
    if (dist < 90 && R() < BNT_AI.sdNear) return aiPress(AI, F, 'SD');
    return undefined;
  }
  // em Cabo: perto, o cabo rápido; o rival vindo, o corte; longe, o giro devolve a pá
  const toward = O.vx * sgn(F.x - O.x) > 60;
  if (toward && dist < bntAiReach(F, 'HB') + body + 50 && R() < BNT_AI.check) return aiPress(AI, F, 'HB');
  if (dist < sn && R() < BNT_AI.cabo) return aiPress(AI, F, 'SN');
  if (dist < hd && O.st !== 'block' && R() < BNT_AI.shin) return aiPress(AI, F, 'HD');
  if (dist > 220 && R() < BNT_AI.sdFar) return aiPress(AI, F, 'SD');
  return undefined;
}

// o cérebro (src/ai/ai-brain.js, aiMoveTable) pergunta ao lutador a tabela da versão em curso: em Cabo, as remadas e o
// SD saem `~C`, com o alcance, o tempo e o dano deles (ficha §3: "usar o mesmo alcance da variante na IA")
BNT_DEF.aiMoveTable = function (F, C) {
  if (bntTipOf(F) !== BNT_CABO) return null;
  if (C._bntAiTableC) return C._bntAiTableC;
  C._bntAiTableC = aiMoveTable(C).map(e => {
    const v = C.moves[e.id + '~C'];
    if (!v || !(v.bntRow || e.id === 'SD')) return e;
    let dmg = 0;
    for (const h of v.hits) dmg += h.dmg;
    return Object.assign({}, e, { s: v.hits[0].f, total: v.total, reach: moveReach(C, v.id), dmg, adv: frameAdvantage(v) });
  });
  return C._bntAiTableC;
};
// o golpe em curso pelo id da tabela (em Cabo `SN~C` é o `SN` que o cérebro mandou)
BNT_DEF.aiBaseId = bntBaseId;

AI_PLUS.bento = {
  // o plano da ficha (§1): poke
  plan: 'poke', range: 130, keep: 200,
  // as remadas ficam no gancho (a lista genérica lê o alcance do golpe base). Sem `mid` nem `far`: o plano genérico
  // aperta essas listas de 150 u para fora sem olhar o alcance, e nenhum golpe simples do Bento chega lá (H 126, HF 169)
  poke: ['L1', 'LF', 'K', 'KD', 'LD'], approach: ['HF', 'KF', 'LF'],
  antiAir: ['SU', 'HU', 'LU', 'KU'],
  combos: [['L1', 'L2', 'LC'], ['LF', 'LF2', 'LCF'], ['LD', 'LD2', 'LCD'], ['LU', 'LU2', 'LCU'], ['LB', 'LB2', 'LCB'], ['K', 'K2', 'KC'], ['KF', 'KF2', 'KCF'], ['KD', 'KD2', 'KCD'],
    ['KU', 'KU2', 'KCU'], ['KB', 'KB2', 'KCB'], ['L1', 'L2', 'H'], ['L1', 'L2', 'HU', 'J', 'JL', 'JK'], ['K', 'HF']],
  punish: [['L1', 'L2', 'LC'], ['K', 'K2', 'KC'], ['KB', 'KB2', 'KCB'], ['HF'], ['L1', 'L2', 'H'], ['LF', 'LF2', 'LCF']],
  aiHook: bntAiHook,
};
