// Mestre das Horas — sequências de leve e de chute (etapa 2 e combo fluido de cada direção) e o cadastro em CHAR_DEFS.
// Cada combo usa uma peça que só ele tem, dá +1 de Corda por acerto (até 3) e NÃO gasta Corda. Os que mexem no rival
// usam o arrasto (PROJ.hrsDrag), em linha e curto, sem ler o passado: o caminho nasce em projStep, igual nos dois lados.
// Leve: → Três em Ponto (três passos cravados, um por tique; no terceiro o contrapeso o traz e a ponta arremessa);
// ↓ Seis e Meia (dois cortes baixos, o olho da ponta engancha o tornozelo e ele tira o rival do eixo); ↑ Escapamento
// (a palma lança, as engrenagens o prendem dente a dente em três trancos e o ponteiro o desce); ← Volta do Ponteiro (o
// corte afasta, ele puxa a coroa de costas e o rival volta de ré para o contrapeso, que o joga para o outro lado).
// Chute: parado Tique-Taque (quatro chutes em metrônomo, um a cada 8 quadros; no quarto o relógio sobe na corrente);
// → Segundo Perdido (joelhada, falta um segundo e ele já está além do rival: o coice o devolve); ↓ Pêndulo (o corpo
// balança pendurado no ponteiro: ida, volta e a terceira, mais alta); ↑ Corda no Céu (o rival roda três vezes na ponta
// do ponteiro, como chave de corda, e é solto por cima); ← Hora Trocada (trocam de lugar por baixo do ponteiro em
// catraca e o calcanhar fecha nas costas).
'use strict';

// caminho próprio do Mestre (um ponto por quadro, a partir de onde ele está): os combos em que ele sobe ou atravessa
function hrsOwnPath(F, pts) { F.hrsOwn = hrsBuildPath(F.x, F.y, pts); F.hrsOwnI = 0; }
function hrsOwnStep(F) {
  const P = F.hrsOwn;
  if (!P) return false;
  const q = P[F.hrsOwnI++];
  if (!q) { F.hrsOwn = null; F.vx = 0; return false; }
  hrsGoTo(F, q[0], q[1]);
  return true;
}
// salta atrás do rival lançado (a posição dele é a do fim do quadro anterior)
function hrsLeap(F, O, vy, maxVx, gap) {
  F.vy = vy;
  F.vx = clamp((hrsFoe(O).x - F.x - F.face * gap) * 4, -maxVx, maxVx);
}

Object.assign(HRS_DEF.poses, hrsPoses({
  // ---------- etapas 2 ----------
  hrsMin2: { hip: [26, -76], ln: 20, hd: 4, hF: [60, 0], hB: [-28, 26], fF: [-14, 0], fB: [66, 0], sa: 12, sg: 58, glow: 0.6 },
  hrsEight: { hip: [20, -46], ln: 32, hd: 6, hF: [54, 36], hB: [-16, 34], fF: [62, 0], fB: [-46, 0], sa: 150, sg: 138, glow: 0.6 },
  hrsTwoAir: { hip: [0, -90], ln: 8, hd: 0, hF: [54, -20], hB: [-24, 10], fF: [24, -30], fB: [-18, -14], sa: -30, sg: 58, glow: 0.7 },
  hrsHook: { hip: [18, -76], ln: 14, hd: 6, hF: [46, -6], hB: [-26, 26], fF: [56, 0], fB: [-42, 0], sa: 184, sg: 84, glow: 0.6 },
  hrsHookBack: { hip: [0, -80], ln: -6, hd: 10, hF: [16, -8], hB: [-22, 28], fF: [40, 0], fB: [-36, 0], sa: 176, sg: 96, glow: 0.3 },
  hrsHeel2: { hip: [4, -84], ln: -14, hd: 12, hF: [22, -12], hB: [-24, 24], fF: [-14, 0], fB: [88, -50], sa: -126 },
  hrsBalBack: { hip: [20, -84], ln: 10, hd: 10, hF: [26, -10], hB: [-26, 24], fF: [-16, 0], fB: [90, -34], sa: -112 },
  hrsRasante: { hip: [10, -40], ln: 34, hd: 4, hF: [38, -26], hB: [-6, 36], fF: [-22, 0], fB: [100, -6], sa: -100, sg: 100 },
  hrsKneeUp2: { hip: [0, -92], ln: -10, hd: 4, hF: [26, -24], hB: [-28, 10], fF: [70, -70], fB: [-10, -18], sa: -110, sg: 100 },
  hrsRatchet2: { hip: [6, -82], ln: -30, hd: 16, hF: [-10, 8], hB: [-34, 16], fF: [94, -64], fB: [-16, 0], sa: -150, sg: 104 },
  // ---------- combos ----------
  // três em ponto: o braço recolhe e estica sempre na mesma linha, às três exatas, sem balanço
  hrsTickIn: { hip: [8, -82], ln: 6, hd: 6, hF: [22, -6], hB: [-24, 26], fF: [44, 0], fB: [-36, 0], sa: 0, sg: 46, glow: 0.3 },
  hrsTickOut: { hip: [22, -76], ln: 14, hd: 4, hF: [58, -6], hB: [-28, 24], fF: [64, 0], fB: [-44, 0], sa: 0, sg: 46, glow: 0.8 },
  hrsTickPull: { hip: [0, -82], ln: -6, hd: 8, hF: [10, -8], hB: [-22, 26], fF: [40, 0], fB: [-38, 0], sa: 0, sg: 20, glow: 0.8 },
  // seis e meia: o gancho no tornozelo e o puxão de quem tira um ponteiro do eixo
  hrsAnkle: { hip: [22, -44], ln: 32, hd: 6, hF: [56, 40], hB: [-14, 34], fF: [64, 0], fB: [-46, 0], sa: 164, sg: 150, glow: 0.8 },
  hrsYank: { hip: [-14, -78], ln: -16, hd: 4, hF: [8, -34], hB: [-30, 8], fF: [30, 0], fB: [-44, 0], sa: -58, sg: 120, glow: 1 },
  // escapamento: a palma de trás lança; no ar, o ponteiro de pé conta os dentes e depois desce
  hrsPalm: { hip: [18, -70], ln: 20, hd: 2, hF: [18, -10], hB: [58, -28], fF: [58, 0], fB: [-42, 0], sa: -128, glow: 0.5 },
  hrsEscUp: { hip: [0, -90], ln: -6, hd: -8, hF: [30, -40], hB: [-24, 10], fF: [20, -30], fB: [-12, -14], sa: -96, sg: 90, glow: 0.8 },
  hrsEscTooth: { hip: [0, -90], ln: -2, hd: -6, hF: [36, -34], hB: [-24, 10], fF: [22, -26], fB: [-14, -16], sa: -84, sg: 90, glow: 1 },
  hrsEscDown: { hip: [0, -88], ln: 18, hd: 6, hF: [56, 6], fF: [28, -30], fB: [-26, -24], sa: 50, sg: 58, sb: 18, sbw: 1, glow: 1 },
  // volta do ponteiro: de costas, dois dedos na coroa; depois o contrapeso por cima do ombro
  hrsCrown: { hip: [-4, -84], ln: -4, hd: 12, hF: [14, -30], hB: [24, -8], fF: [20, 0], fB: [-22, 0], sa: -70, sg: 60, aux: 1, glow: 0.6 },
  hrsCrownPull: { hip: [-6, -84], ln: -8, hd: 14, hF: [14, -30], hB: [36, -14], fF: [20, 0], fB: [-22, 0], sa: -70, sg: 60, aux: 1, glow: 1 },
  hrsOverShoulder: { hip: [8, -78], ln: 14, hd: 8, hF: [34, -38], hB: [-22, 24], fF: [36, 0], fB: [-30, 0], sa: 200, sg: 96, glow: 1 },
  hrsThrowBack: { hip: [-10, -80], ln: -18, hd: 0, hF: [-30, -44], hB: [-24, 24], fF: [30, 0], fB: [-40, 0], sa: 230, sg: 58, glow: 1 },
  // tique-taque: o metrônomo — baixo, médio, baixo, alto
  hrsTic: { hip: [4, -78], ln: -6, hd: 12, hF: [26, -8], hB: [-20, 26], fF: [80, -14], fB: [-14, 0], sa: -116 },
  hrsTac: { hip: [4, -84], ln: -14, hd: 12, hF: [24, -12], hB: [-22, 24], fF: [-14, 0], fB: [86, -52], sa: -124 },
  hrsTacHigh: { hip: [6, -86], ln: -24, hd: 14, hF: [20, -16], hB: [30, -44], fF: [84, -96], fB: [-12, 0], sa: -136, aux: 1, glow: 1 },
  // segundo perdido: a joelhada, o quadro que falta e o coice para trás
  hrsKneeIn: { hip: [20, -84], ln: 4, hd: 6, hF: [28, -14], hB: [-26, 18], fF: [52, -36], fB: [-18, 0], sa: -110 },
  hrsBackKick: { hip: [0, -80], ln: 36, hd: 16, hF: [24, 14], hB: [-4, 28], fF: [16, 0], fB: [-92, -50], sa: -70, sg: 104, glow: 1 },
  hrsBackKickW: { hip: [4, -82], ln: 20, hd: 14, hF: [26, 6], hB: [-8, 28], fF: [14, 0], fB: [-20, -30], sa: -80, sg: 104 },
  // pêndulo: o ponteiro na horizontal acima da cabeça, nas duas mãos, e o corpo pendurado nele
  hrsPendBack: { hip: [-16, -78], ln: 14, hd: 10, hF: [10, -58], fF: [-34, -14], fB: [-46, -6], sa: 0, sg: 110, sb: 58, sbw: 1, glow: 0.3 },
  hrsPendFwd: { hip: [22, -66], ln: -24, hd: 14, hF: [-14, -58], fF: [92, -8], fB: [78, -2], sa: 0, sg: 110, sb: 58, sbw: 1, glow: 0.6 },
  hrsPendHook: { hip: [8, -70], ln: -10, hd: 12, hF: [-4, -58], fF: [70, -18], fB: [84, -6], sa: 0, sg: 110, sb: 58, sbw: 1, glow: 0.6 },
  hrsPendHigh: { hip: [26, -74], ln: -32, hd: 14, hF: [-18, -56], fF: [96, -44], fB: [84, -32], sa: 0, sg: 110, sb: 58, sbw: 1, glow: 1 },
  // corda no céu: a ponta encaixada sob o rival; a haste gira como chave de corda
  hrsKeyUnder: { hip: [10, -72], ln: 6, hd: -10, hF: [44, -30], fF: [50, 0], fB: [-36, 0], sa: -64, sg: 52, sb: 18, sbw: 1, glow: 0.8 },
  hrsKeyTwist: { hip: [12, -70], ln: 10, hd: -12, hF: [48, -24], fF: [50, 0], fB: [-36, 0], sa: -58, sg: 52, sb: 18, sbw: 1, glow: 1 },
  hrsKeyFlick: { hip: [6, -86], ln: -10, hd: -14, hF: [30, -58], fF: [40, 0], fB: [-30, 0], sa: -104, sg: 58, sb: 18, sbw: 1, glow: 1 },
  // hora trocada: o ponteiro na horizontal, baixo, como catraca; ele passa agachado por baixo
  hrsTurnstile: { hip: [0, -62], ln: 22, hd: 12, hF: [30, -40], fF: [30, 0], fB: [-30, 0], sa: 0, sg: 84, sb: 44, sbw: 1, glow: 0.7 },
}));

Object.assign(MOVES.chrono, {
  // ---------- etapas 2 ----------
  LF2: {
    name: 'Minuto Seguinte', s: 6, a: 3, r: 14,
    anim: [[0, 'hrsMin'], [3, { p: 'hrsTickIn', gh: 0.2 }, 'o'], [6, { p: 'hrsMin2', gh: 0.8 }, 'snap'], [9, 'hrsMin2'], [14, { p: 'hrsC3End', gh: 0 }, 'o'], [23, 'ready', 'sine']],
    script(M, F, O, f) { if (f <= 6) hrsChase(F, O, 96, 620); },
    hits: [{ f: 6, n: 3, seg: HRS_LINE, pad: 16, dmg: 30, stun: 22, bstun: 11, kb: [240, 0], stop: 4, h: 'mid', fx: 'hrsCut', sfx: 'hrsCut' }],
    ev: [[6, 'hrsArcFx', { a0: -20, a1: 12 }]],
    cancel: ['H', 'HF', 'S', 'X'], cw: [6, 17],
  },
  LD2: {
    name: 'Oito em Ponto', s: 5, a: 2, r: 12,
    anim: [[0, 'hrsLow'], [2, { p: 'hrsLowW', gh: 0.2 }, 'o'], [5, { p: 'hrsEight', gh: 0.7 }, 'snap'], [7, 'hrsEight'], [12, 'hrsLowW', 'o'], [19, 'ready', 'sine']],
    script(M, F, O, f) { if (f <= 5) hrsChase(F, O, 92, 520); },
    hits: [{ f: 5, n: 2, seg: HRS_LINE, pad: 19, dmg: 28, stun: 22, bstun: 10, kb: [150, 0], stop: 4, h: 'low', fx: 'hrsCut', sfx: 'hrsCut' }],
    ev: [[5, 'hrsArcFx', { a0: 135, a1: 150 }]],
    cancel: ['KD', 'S', 'X'], cw: [5, 15],
  },
  // persegue no ar o rival da Uma em Ponto
  LU2: {
    name: 'Duas em Ponto', s: 6, a: 3, r: 18, landEnds: true, landLag: 8,
    anim: [[0, 'hrsOne'], [2, { p: 'hrsCrouch', gh: 0.2 }, 'o'], [4, { p: 'hrsRise', gh: 0.5 }, 'o'], [6, { p: 'hrsTwoAir', gh: 0.9 }, 'snap'], [9, 'hrsTwoAir'], [18, { p: 'hrsApex', aux: 0, gh: 0 }, 'o'], [27, 'hrsFall', 'sine']],
    script(M, F, O, f) { if (f === 2) hrsLeap(F, O, -640, 320, 70); },
    hits: [{ f: 6, n: 3, seg: HRS_LINE, pad: 24, dmg: 30, stun: 26, bstun: 11, kb: [80, -620], akb: [90, -600], stop: 5, h: 'high', fx: 'hrsCut', sfx: 'hrsCut' }],
    ev: [[6, 'hrsArcFx', { a0: -90, a1: -30 }]],
    cancel: ['S', 'X'], cw: [6, 18],
  },
  // o contrapeso passa do rival e volta pela nuca: ele vem junto
  LB2: {
    name: 'Contrapeso de Volta', s: 7, a: 3, r: 16,
    anim: [[0, 'hrsNine'], [3, { p: 'hrsNineW', gh: 0.2 }, 'o'], [7, { p: 'hrsHook', gh: 0.7 }, 'snap'], [9, 'hrsHook'], [12, { p: 'hrsHookBack', gh: 0.3 }, 'snap'], [18, 'hrsHookBack'], [26, 'ready', 'sine']],
    script(M, F, O, f) { if (f <= 7) hrsChase(F, O, 104, 520); },
    hits: [{ f: 7, n: 3, seg: HRS_BUTT, pad: 20, dmg: 30, stun: 24, bstun: 11, kb: [0, 0], pullTo: 70, stop: 5, h: 'mid', fx: 'hrsButt', sfx: 'hrsRatchet' }],
    cancel: ['H', 'K', 'S', 'X'], cw: [7, 19],
  },
  K2: {
    name: 'Segundo Compasso', s: 6, a: 3, r: 14,
    anim: [[0, 'hrsKick'], [3, { p: 'hrsBalW', gh: 0.2 }, 'o'], [6, { p: 'hrsHeel2', gh: 0.7 }, 'snap'], [9, 'hrsHeel2'], [15, { p: 'hrsBalW', gh: 0 }, 'o'], [23, 'ready', 'sine']],
    script(M, F, O, f) { if (f <= 6) hrsChase(F, O, 94, 620); },
    hits: [{ f: 6, n: 3, seg: HRS_HEEL_HIP, pad: 22, dmg: 40, stun: 22, bstun: 13, kb: [300, 0], stop: 5, h: 'mid', fx: 'hrsButt', sfx: 'hrsTock' }],
    cancel: ['H', 'HF', 'HU', 'S', 'X'], cw: [6, 17],
  },
  KF2: {
    name: 'Balancim que Volta', s: 8, a: 3, r: 16,
    anim: [[0, 'hrsBal'], [4, { p: 'hrsBalW', gh: 0.2 }, 'o'], [8, { p: 'hrsBalBack', gh: 0.7 }, 'snap'], [11, 'hrsBalBack'], [18, { p: 'hrsBalW', gh: 0 }, 'o'], [27, 'ready', 'sine']],
    script(M, F, O, f) { if (f <= 8) hrsChase(F, O, 96, 680); },
    hits: [{ f: 8, n: 3, seg: HRS_HEEL_HIP, pad: 22, dmg: 42, stun: 22, bstun: 13, kb: [320, 0], stop: 6, h: 'mid', fx: 'hrsButt', sfx: 'hrsTock' }],
    cancel: ['H', 'HF', 'S', 'X'], cw: [8, 20],
  },
  // pega o rival antes de ele cair da Rasteira de Bancada
  KD2: {
    name: 'Bancada Rasante', s: 7, a: 3, r: 16,
    anim: [[0, 'hrsSweep'], [3, { p: 'hrsSweepW', gh: 0.2 }, 'o'], [7, { p: 'hrsRasante', gh: 0.7 }, 'snap'], [10, 'hrsRasante'], [18, 'hrsSweepW', 'o'], [26, 'ready', 'sine']],
    script(M, F, O, f) { if (f <= 7) hrsChase(F, O, 100, 560); },
    hits: [{ f: 7, n: 3, box: [10, -110, 176, 110], dmg: 38, stun: 24, bstun: 12, kb: [200, -300], akb: [200, -420], stop: 5, h: 'low', fx: 'hrsButt', sfx: 'hrsTock' }],
    cancel: ['S', 'X'], cw: [6, 19],
  },
  KU2: {
    name: 'Mola que Sobe', s: 7, a: 3, r: 18, landEnds: true, landLag: 8,
    anim: [[0, 'hrsKnee'], [3, { p: 'hrsKneeW', gh: 0.2, sq: 0.92 }, 'o'], [5, { p: 'hrsRise', gh: 0.5, sq: 1 }, 'o'], [7, { p: 'hrsKneeUp2', gh: 0.9 }, 'snap'], [10, 'hrsKneeUp2'], [19, { p: 'hrsApex', aux: 0, gh: 0 }, 'o'], [28, 'hrsFall', 'sine']],
    script(M, F, O, f) { if (f === 3) hrsLeap(F, O, -800, 320, 60); },
    hits: [{ f: 7, n: 3, seg: HRS_LEG_HIP, pad: 26, dmg: 40, stun: 28, bstun: 12, kb: [90, -640], akb: [100, -640], stop: 5, h: 'high', fx: 'hrsButt', sfx: 'hrsSpring' }],
    ev: [[3, 'hrsSpringFx']],
    cancel: ['S', 'X'], cw: [7, 19],
  },
  KB2: {
    name: 'Catraca Inteira', s: 8, a: 3, r: 18,
    anim: [[0, 'hrsMule'], [4, { p: 'hrsMuleW', gh: 0.2 }, 'o'], [8, { p: 'hrsRatchet2', gh: 0.7 }, 'snap'], [11, 'hrsRatchet2'], [19, { p: 'hrsMuleW', gh: 0 }, 'o'], [29, 'ready', 'sine']],
    script(M, F, O, f) { if (f <= 8) hrsChase(F, O, 98, 640); },
    hits: [{ f: 8, n: 3, seg: HRS_LEG_HIP, pad: 23, dmg: 40, stun: 24, bstun: 13, kb: [300, 0], stop: 6, h: 'mid', fx: 'hrsButt', sfx: 'hrsRatchet' }],
    ev: [[4, 'hrsRatchetFx']],
    cancel: ['H', 'HF', 'S', 'X'], cw: [8, 21],
  },

  // ---------- combos fluidos de leve ----------
  // três em ponto: três passos cravados, um por tique (8 quadros); no terceiro o contrapeso traz o rival e a ponta
  // atravessa
  LCF: {
    name: 'Três em Ponto', s: 3, a: 28, r: 24, multi: true,
    anim: [
      [0, 'hrsTickIn'], [3, { p: 'hrsTickOut', gh: 0.6 }, 'snap'], [8, 'hrsTickOut'], [9, 'hrsTickIn', 'snap'], [11, { p: 'hrsTickOut', gh: 0.7 }, 'snap'], [16, 'hrsTickOut'], [17, 'hrsTickIn', 'snap'],
      [19, { p: 'hrsTickOut', gh: 0.8 }, 'snap'], [21, { p: 'hrsTickPull', gh: 0.6 }, 'snap'], [25, 'hrsThrustW', 'o'], [27, { p: 'hrsThrust', gh: 1 }, 'snap'], [34, 'hrsThrust'], [42, { p: 'hrsC3End', gh: 0 }, 'o'], [55, 'ready', 'sine'],
    ],
    vel: [[0, 0], [1, 520], [4, 0], [9, 0], [10, 520], [12, 0], [17, 0], [18, 520], [20, 0], [25, 0], [26, 520], [28, 0]],
    hits: [
      { f: 3, n: 2, seg: HRS_LINE, pad: 16, dmg: 18, stun: 22, bstun: 12, kb: [120, 0], stop: 3, h: 'mid', fx: 'hrsCut', sfx: 'hrsTick' },
      { f: 11, n: 2, seg: HRS_LINE, pad: 16, dmg: 18, stun: 22, bstun: 10, kb: [120, 0], stop: 3, h: 'mid', fx: 'hrsCut', sfx: 'hrsTick' },
      { f: 19, n: 2, seg: HRS_LINE, pad: 18, dmg: 20, stun: 24, bstun: 10, kb: [0, 0], pullTo: 60, stop: 4, h: 'mid', fx: 'hrsButt', sfx: 'hrsRatchet' },
      { f: 27, n: 3, seg: [HRS_LINE, ['hip', 'neck']], pad: 22, dmg: 64, stun: 30, bstun: 16, kb: [940, -160], stop: 10, wb: true, h: 'mid', fx: 'hrsCutBig', sfx: 'hrsCutBig', big: 2 },
    ],
    ev: [[3, 'hrsStepTick'], [11, 'hrsStepTick'], [19, 'hrsStepTick'], [27, 'hrsThrustFx']],
    cancel: ['X'], cw: [30, 46],
  },
  // seis e meia: dois cortes baixos, o gancho no tornozelo e o puxão — o rival sai do eixo e senta
  LCD: {
    name: 'Seis e Meia', s: 3, a: 25, r: 24, multi: true,
    anim: [
      [0, 'hrsLowW'], [3, { p: 'hrsLow', gh: 0.6 }, 'snap'], [7, 'hrsLow'], [8, 'hrsLowW', 'snap'], [10, { p: 'hrsEight', gh: 0.7 }, 'snap'], [14, 'hrsEight'], [15, 'hrsLowW', 'snap'], [17, { p: 'hrsAnkle', gh: 0.8 }, 'snap'],
      [22, 'hrsAnkle'], [25, { p: 'hrsYank', gh: 1 }, 'snap'], [32, 'hrsYank'], [40, { p: 'hrsC12', gh: 0, glow: 0 }, 'o'], [52, 'ready', 'sine'],
    ],
    vel: [[0, 0], [1, 300], [4, 0], [8, 0], [9, 300], [11, 0], [15, 0], [16, 240], [18, 0], [24, -160], [27, 0]],
    hits: [
      { f: 3, n: 2, seg: HRS_LINE, pad: 19, dmg: 18, stun: 20, bstun: 12, kb: [60, 0], stop: 3, h: 'low', fx: 'hrsCut', sfx: 'hrsCut' },
      { f: 10, n: 2, seg: HRS_LINE, pad: 19, dmg: 18, stun: 20, bstun: 10, kb: [60, 0], stop: 3, h: 'low', fx: 'hrsCut', sfx: 'hrsCut' },
      { f: 17, n: 2, box: [20, -70, 150, 70], dmg: 22, stun: 24, bstun: 10, kb: [0, 0], pullTo: 86, stop: 4, h: 'low', fx: 'hrsButt', sfx: 'hrsRatchet' },
      { f: 25, n: 3, box: [10, -130, 170, 130], dmg: 66, stun: 30, bstun: 16, kb: [150, -480], akb: [150, -480], kd: true, stop: 10, h: 'low', fx: 'hrsCutBig', sfx: 'hrsSpring', big: 2 },
    ],
    ev: [[3, 'hrsArcFx', { a0: 100, a1: 135 }], [10, 'hrsArcFx', { a0: 135, a1: 150 }], [17, 'hrsAnkleFx'], [25, 'hrsYankFx']],
    cancel: ['X'], cw: [28, 44],
  },
  // escapamento: a palma lança; ele sobe junto e as engrenagens prendem o rival dente a dente (três trancos para cima,
  // com parada entre eles); o ponteiro o desce
  LCU: {
    name: 'Escapamento', s: 3, a: 30, r: 22, multi: true, landEnds: true, landLag: 8,
    anim: [
      [0, 'ready'], [1, { p: 'hrsKeyW', gh: 0.2 }, 'o'], [3, { p: 'hrsPalm', gh: 0.6 }, 'snap'], [5, 'hrsPalm'], [8, { p: 'hrsEscTooth', gh: 0.8 }, 'snap'], [12, 'hrsEscUp'], [15, { p: 'hrsEscTooth', gh: 0.8 }, 'snap'], [20, 'hrsEscUp'],
      [23, { p: 'hrsEscTooth', gh: 0.9 }, 'snap'], [27, { p: 'hrsAirNoonW', gh: 0.6 }, 'o'], [30, { p: 'hrsEscDown', gh: 1 }, 'snap'], [36, 'hrsEscDown'], [46, { p: 'hrsFall', gh: 0 }, 'o'], [55, 'hrsFall'],
    ],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) hrsChase(F, O, 80, 520);
      if (f === 5 && hrsHit1(F)) {
        const x = F.x + F.face * 64;
        hrsDragPath(M, F, O, [[x, -170, 4, 'o'], [x, -170, 4], [x, -270, 3, 'o'], [x, -270, 5], [x, -370, 3, 'o'], [x, -370, 6]], { anim: 'airHit', stun: 12 });
        hrsOwnPath(F, [[F.x, -70, 4, 'o'], [F.x, -70, 4], [F.x, -170, 3, 'o'], [F.x, -170, 5], [F.x, -270, 3, 'o'], [F.x, -270, 6]]);
      }
      if (f >= 5) hrsOwnStep(F);
    },
    hits: [
      { f: 3, n: 2, seg: HRS_BACKHAND, pad: 24, dmg: 20, stun: 30, bstun: 12, kb: [20, -600], stop: 4, h: 'mid', fx: 'hrsButt', sfx: 'hrsSpring', jp: 0 },
      { f: 8, n: 2, box: [10, -230, 130, 200], dmg: 16, stun: 30, bstun: 8, kb: [0, 0], akb: [0, 0], stop: 3, h: 'mid', fx: 'hrsGear', sfx: 'hrsRatchet', jp: 0 },
      { f: 15, n: 2, box: [10, -230, 130, 200], dmg: 16, stun: 30, bstun: 8, kb: [0, 0], akb: [0, 0], stop: 3, h: 'mid', fx: 'hrsGear', sfx: 'hrsRatchet', jp: 0 },
      { f: 23, n: 2, box: [10, -230, 130, 200], dmg: 16, stun: 30, bstun: 8, kb: [0, 0], akb: [0, 0], stop: 3, h: 'mid', fx: 'hrsGear', sfx: 'hrsRatchet', jp: 0 },
      { f: 30, n: 3, box: [0, -260, 150, 270], dmg: 62, stun: 30, bstun: 16, kb: [200, -300], akb: [130, 1000], gb: true, stop: 10, h: 'high', fx: 'hrsCutBig', sfx: 'hrsCutBig', big: 2 },
    ],
    ev: [[3, 'hrsEscStart'], [8, 'hrsEscTooth'], [15, 'hrsEscTooth'], [23, 'hrsEscTooth'], [30, 'hrsArcFx', { a0: -150, a1: 50, r: 1.2 }]],
    cancel: ['X'], cw: [32, 44],
  },
  // volta do ponteiro: o corte afasta; ele vira de costas, puxa a coroa e o rival volta de ré o que tinha andado,
  // direto no contrapeso que o esperava por cima do ombro — e sai pelo outro lado
  LCB: {
    name: 'Volta do Ponteiro', s: 3, a: 30, r: 24, multi: true, noPush: [22, 40],
    anim: [
      [0, { p: 'hrsC12', turn: 0 }], [3, { p: 'hrsC3', gh: 0.7 }, 'snap'], [8, 'hrsC3'], [12, { p: 'hrsCrown', turn: 1 }, 'snap'], [14, { p: 'hrsCrownPull', turn: 1, gh: 0.5 }, 'snap'], [20, { p: 'hrsCrownPull', turn: 1 }],
      [23, { p: 'hrsOverShoulder', turn: 1, gh: 0.8 }, 'snap'], [27, { p: 'hrsOverShoulder', turn: 1 }], [30, { p: 'hrsThrowBack', turn: 1.5, gh: 1 }, 'snap'], [36, { p: 'hrsThrowBack', turn: 2 }], [45, { p: 'hrsHookBack', turn: 2, gh: 0, glow: 0 }, 'o'], [57, { p: 'ready', turn: 2 }, 'sine'],
    ],
    vel: [[0, 0], [1, 260], [4, 0]],
    script(M, F, O, f) {
      if (f === 14 && hrsHit1(F)) hrsDragTo(M, F, O, F.x + F.face * 52, 0, 8, { anim: 'hrsDragged', stun: 14 });
    },
    hits: [
      { f: 3, n: 2, seg: HRS_LINE, pad: 17, dmg: 20, stun: 36, bstun: 14, kb: [740, 0], stop: 4, h: 'mid', fx: 'hrsCut', sfx: 'hrsCut' },
      { f: 23, n: 2, box: [0, -200, 124, 190], dmg: 22, stun: 24, bstun: 10, kb: [0, 0], stop: 5, h: 'high', fx: 'hrsButt', sfx: 'hrsTock' },
      { f: 30, n: 3, box: [-30, -210, 180, 210], dmg: 84, stun: 32, bstun: 16, kb: [-900, -340], akb: [-900, -340], stop: 10, wb: true, h: 'mid', fx: 'hrsCutBig', sfx: 'hrsCutBig', big: 2 },
    ],
    ev: [[3, 'hrsArcFx', { a0: -96, a1: 0 }], [12, 'hrsCrownFx'], [14, 'hrsCrownPullFx'], [30, 'hrsWheelFx']],
    cancel: ['X'], cw: [33, 48],
  },

  // ---------- combos fluidos de chute ----------
  // tique-taque: quatro chutes em metrônomo exato, um a cada 8 quadros (baixo, médio, baixo, alto); a corrente balança
  // no compasso e, no quarto, o relógio de bolso sobe no fim dela e acerta o queixo
  KC: {
    name: 'Tique-Taque', s: 3, a: 27, r: 24, multi: true,
    anim: [
      [0, 'hrsKickW'], [3, { p: 'hrsTic', gh: 0.6 }, 'snap'], [8, 'hrsTic'], [9, 'hrsBalW', 'snap'], [11, { p: 'hrsTac', gh: 0.7 }, 'snap'], [16, 'hrsTac'], [17, 'hrsKickW', 'snap'], [19, { p: 'hrsTic', gh: 0.7 }, 'snap'],
      [24, 'hrsTic'], [25, 'hrsKickW', 'snap'], [27, { p: 'hrsTacHigh', gh: 1 }, 'snap'], [34, 'hrsTacHigh'], [42, { p: 'hrsKickW', gh: 0 }, 'o'], [54, 'ready', 'sine'],
    ],
    vel: [[0, 0], [1, 300], [4, 0], [9, 0], [10, 240], [12, 0], [17, 0], [18, 240], [20, 0], [25, 0], [26, 300], [28, 0]],
    hits: [
      { f: 3, n: 2, seg: HRS_LEG_HIP, pad: 22, dmg: 22, stun: 22, bstun: 12, kb: [60, 0], stop: 3, h: 'low', fx: 'hrsButt', sfx: 'hrsTick' },
      { f: 11, n: 2, seg: HRS_HEEL_HIP, pad: 22, dmg: 22, stun: 22, bstun: 10, kb: [60, 0], stop: 3, h: 'mid', fx: 'hrsButt', sfx: 'hrsTock' },
      { f: 19, n: 2, seg: HRS_LEG_HIP, pad: 22, dmg: 24, stun: 22, bstun: 10, kb: [60, 0], stop: 3, h: 'low', fx: 'hrsButt', sfx: 'hrsTick' },
      { f: 27, n: 3, box: [0, -240, 150, 230], dmg: 58, stun: 30, bstun: 16, kb: [460, -780], stop: 10, h: 'high', fx: 'hrsWatchHit', sfx: 'hrsTock', big: 2 },
    ],
    ev: [[3, 'hrsMetroFx'], [11, 'hrsMetroFx'], [19, 'hrsMetroFx'], [27, 'hrsWatchUp']],
    cancel: ['X'], cw: [30, 46],
  },
  // segundo perdido: joelhada; falta um segundo — ele some por 4 quadros desenhados e já está além do rival, de costas
  // para ele; o coice devolve o rival para o lugar de onde o Mestre saiu
  KCF: {
    name: 'Segundo Perdido', s: 3, a: 22, r: 24, multi: true, noPush: [6, 14],
    anim: [
      [0, 'hrsKneeW'], [3, { p: 'hrsKneeIn', gh: 0.7 }, 'snap'], [7, 'hrsKneeIn'], [8, { p: 'hrsKneeIn', vis: 0.12, gh: 1 }, 'h'], [11, { p: 'hrsBackKickW', vis: 0.12, gh: 1 }], [12, { p: 'hrsBackKickW', vis: 1, gh: 0.8 }, 'h'],
      [14, { p: 'hrsBackKick', gh: 0.8, glow: 0.5 }, 'snap'], [18, 'hrsBackKickW', 'o'], [22, { p: 'hrsBackKick', gh: 1 }, 'snap'], [29, 'hrsBackKick'], [37, { p: 'hrsBackKickW', gh: 0 }, 'o'], [49, 'ready', 'sine'],
    ],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) hrsChase(F, O, 78, 560);
      if (f === 8 && hrsHit1(F)) {
        const ox = hrsFoe(O).x;
        hrsDragPath(M, F, O, [[ox, 0, 1]], { hold: 5, stun: 12 });
        hrsOwnPath(F, [[ox + F.face * 90, 0, 4, 'l']]);
      }
      if (f >= 8 && f <= 13) hrsOwnStep(F);
    },
    hits: [
      { f: 3, n: 2, seg: HRS_LEG_HIP, pad: 23, dmg: 24, stun: 34, bstun: 12, kb: [40, 0], stop: 4, h: 'mid', fx: 'hrsButt', sfx: 'hrsTock' },
      { f: 14, n: 2, box: [-176, -190, 352, 190], dmg: 22, stun: 26, bstun: 10, kb: [40, 0], stop: 4, h: 'mid', fx: 'hrsButt', sfx: 'hrsTick' },
      { f: 22, n: 3, box: [-190, -190, 380, 190], dmg: 84, stun: 32, bstun: 16, kb: [960, -200], stop: 10, wb: true, h: 'mid', fx: 'hrsCutBig', sfx: 'hrsSpring', big: 2 },
    ],
    ev: [[8, 'hrsLostSecond'], [12, 'hrsSkipFx'], [22, 'hrsRatchetFx']],
    cancel: ['X'], cw: [25, 40],
  },
  // pêndulo: o ponteiro na horizontal acima da cabeça, nas duas mãos, e o corpo balança pendurado nele — ida (rasteira),
  // volta (o calcanhar engancha a panturrilha) e a terceira ida, mais alta, senta o rival
  KCD: {
    name: 'Pêndulo', s: 4, a: 21, r: 24, multi: true,
    anim: [
      [0, 'hrsSweepW'], [2, { p: 'hrsPendBack', gh: 0.3 }, 'o'], [4, { p: 'hrsPendFwd', gh: 0.7 }, 'snap'], [8, 'hrsPendFwd'], [13, { p: 'hrsPendHook', gh: 0.6 }, 'sine'], [17, { p: 'hrsPendBack', gh: 0.4 }, 'sine'],
      [22, { p: 'hrsPendHigh', gh: 1 }, 'snap'], [29, 'hrsPendHigh'], [38, { p: 'hrsLand', gh: 0, glow: 0 }, 'o'], [49, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 320], [5, 0], [20, 0], [21, 260], [23, 0]],
    hits: [
      { f: 4, n: 3, seg: [HRS_LEG, HRS_HEEL], pad: 22, dmg: 26, stun: 24, bstun: 12, kb: [90, 0], stop: 4, h: 'low', fx: 'hrsButt', sfx: 'hrsTick' },
      { f: 13, n: 2, box: [20, -80, 150, 80], dmg: 30, stun: 26, bstun: 10, kb: [0, 0], pullTo: 80, stop: 4, h: 'low', fx: 'hrsButt', sfx: 'hrsTock' },
      { f: 22, n: 3, seg: [HRS_LEG_HIP, HRS_HEEL_HIP], pad: 26, dmg: 72, stun: 30, bstun: 16, kb: [320, -480], kd: true, stop: 10, h: 'mid', fx: 'hrsCutBig', sfx: 'hrsSpring', big: 2 },
    ],
    ev: [[2, 'hrsPendHang'], [4, 'hrsPendSwing'], [13, 'hrsPendSwing'], [22, 'hrsPendSwing']],
    cancel: ['X'], cw: [25, 40],
  },
  // corda no céu: o chute lança; ele encaixa a ponta do ponteiro sob o rival e gira a haste como chave de corda — o
  // rival roda no ar três vezes e na terceira é solto por cima
  KCU: {
    name: 'Corda no Céu', s: 3, a: 37, r: 22, multi: true,
    anim: [
      [0, 'hrsKneeW'], [3, { p: 'hrsKnee', gh: 0.7 }, 'snap'], [5, 'hrsKnee'], [9, { p: 'hrsKeyUnder', gh: 0.5 }, 'o'], [13, { p: 'hrsKeyTwist', gh: 0.8 }, 'snap'], [17, 'hrsKeyUnder', 'snap'], [22, { p: 'hrsKeyTwist', gh: 0.8 }, 'snap'],
      [26, 'hrsKeyUnder', 'snap'], [31, { p: 'hrsKeyTwist', gh: 0.9 }, 'snap'], [34, 'hrsKeyUnder', 'snap'], [37, { p: 'hrsKeyFlick', gh: 1 }, 'snap'], [44, 'hrsKeyFlick'], [52, { p: 'hrsC12', gh: 0, glow: 0 }, 'o'], [62, 'ready', 'sine'],
    ],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) hrsChase(F, O, 80, 520);
      if (f === 6 && hrsHit1(F)) { const x = F.x + F.face * 84; hrsDragPath(M, F, O, [[x, -200, 4, 'o'], [x, -200, 27]], { anim: 'hrsSpin', stun: 12 }); }
    },
    hits: [
      { f: 3, n: 2, seg: HRS_LEG_HIP, pad: 24, dmg: 24, stun: 32, bstun: 12, kb: [30, -640], stop: 4, h: 'mid', fx: 'hrsButt', sfx: 'hrsSpring', jp: 0 },
      { f: 13, n: 2, box: [20, -310, 130, 180], dmg: 16, stun: 30, bstun: 8, kb: [0, 0], akb: [0, 0], stop: 3, h: 'mid', fx: 'hrsKey', sfx: 'hrsRatchet', jp: 0 },
      { f: 22, n: 2, box: [20, -310, 130, 180], dmg: 16, stun: 30, bstun: 8, kb: [0, 0], akb: [0, 0], stop: 3, h: 'mid', fx: 'hrsKey', sfx: 'hrsRatchet', jp: 0 },
      { f: 31, n: 2, box: [20, -310, 130, 180], dmg: 16, stun: 30, bstun: 8, kb: [0, 0], akb: [0, 0], stop: 3, h: 'mid', fx: 'hrsKey', sfx: 'hrsRatchet', jp: 0 },
      { f: 37, n: 3, box: [10, -330, 150, 220], dmg: 60, stun: 32, bstun: 16, kb: [380, -1000], akb: [380, -1050], stop: 10, h: 'high', fx: 'hrsCutBig', sfx: 'hrsSpring', big: 2 },
    ],
    ev: [[6, 'hrsSkyKey'], [13, 'hrsKeyTurnFx'], [22, 'hrsKeyTurnFx'], [31, 'hrsKeyTurnFx'], [37, 'hrsSpringLoose']],
    cancel: ['X'], cw: [40, 54],
  },
  // hora trocada: coice; ele ergue o ponteiro na horizontal como catraca, o rival passa por baixo de um lado e ele do
  // outro, e o calcanhar fecha nas costas
  KCB: {
    name: 'Hora Trocada', s: 3, a: 24, r: 24, multi: true, noPush: [6, 22],
    anim: [
      [0, 'hrsMuleW'], [3, { p: 'hrsMule', gh: 0.7 }, 'snap'], [7, 'hrsMule'], [8, { p: 'hrsTurnstile', gh: 0.6 }, 'snap'], [12, { p: 'hrsTurnstile', hip: [0, -56], gh: 0.8 }], [16, 'hrsTurnstile'], [20, 'hrsBackKickW', 'o'],
      [24, { p: 'hrsBackKick', gh: 1 }, 'snap'], [31, 'hrsBackKick'], [39, { p: 'hrsBackKickW', gh: 0 }, 'o'], [51, 'ready', 'sine'],
    ],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) hrsChase(F, O, 80, 560);
      if (f === 8 && hrsHit1(F)) {
        hrsDragTo(M, F, O, F.x + F.face * 10, 0, 8, { anim: 'hrsDragged', stun: 12 });
        hrsOwnPath(F, [[hrsFoe(O).x + F.face * 20, 0, 8, 'sine']]);
      }
      if (f >= 8 && f <= 17) hrsOwnStep(F);
    },
    hits: [
      { f: 3, n: 2, seg: HRS_HEEL_HIP, pad: 23, dmg: 26, stun: 34, bstun: 12, kb: [80, 0], stop: 4, h: 'mid', fx: 'hrsButt', sfx: 'hrsRatchet' },
      { f: 12, n: 2, box: [-110, -190, 220, 190], dmg: 26, stun: 28, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'hrsButt', sfx: 'hrsTick' },
      { f: 24, n: 3, box: [-190, -190, 380, 190], dmg: 78, stun: 32, bstun: 16, kb: [900, -260], stop: 10, wb: true, h: 'mid', fx: 'hrsCutBig', sfx: 'hrsSpring', big: 2 },
    ],
    ev: [[8, 'hrsTurnstileFx'], [12, 'hrsRatchetFx'], [24, 'hrsRatchetFx']],
    cancel: ['X'], cw: [27, 42],
  },
});

// ---------- cadastro ----------
// o kit inteiro está pronto: só agora o Mestre das Horas entra no elenco compilado (buildRoster)
CHAR_DEFS.chrono = HRS_DEF;
