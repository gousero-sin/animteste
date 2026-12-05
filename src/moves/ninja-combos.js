// Ninja da Sombra — os dez combos fluidos (fx/ninja-combo.js desenha a parte da sombra). Cada acerto dá +3 de Breu; nenhum
// gasta nem usa o estado da sombra: aqui ela é cena, desenhada pelo efeito, e o kgeSt não muda.
// Leve: parado Dois Cortes, Um Homem (a sombra corta um tempo antes e o rival encolhe para o lado errado; no quarto, os
// dois juntos em X); → Atravessar (corre por dentro do rival; a sombra fica, perde o dono e passa por baixo: a rasteira);
// ↓ Mão no Tornozelo (a mão plana segura o tornozelo, a lâmina passa atrás do joelho); ↑ Degrau (desaba na sombra embaixo
// do rival e sai subindo; no alto, crava); ← Vulto em Pé (a sombra se levanta chapada onde ele estava; ele sai atrás).
// Chute: parado Passos sem Som (quatro chutes mudos; a sombra chuta um tempo depois e, no quarto, alto e baixo juntos);
// → Rasante (passa deitado na sombra por baixo das pernas e o coice o manda de volta); ↓ Poço (afunda até os joelhos, o
// calcanhar de cima e o poço o cospe); ↑ Estacas (embaixo, agachado: três lâminas planas o seguram; o mortal por último);
// ← Parede de Gente (o peito do rival é parede, a sombra lá longe é trampolim, e a volta é de dois pés).
'use strict';

// o ninja vai até (tx, ty) com folga (lerp k por quadro), compensando a gravidade
function kgeRumo(F, tx, ty, k) { kgeGoTo(F, lerp(F.x, tx, k), lerp(F.y, ty, k)); }

Object.assign(KGE_DEF.poses, kgePoses({
  // os dois juntos em X: a segunda kunai sacada, os braços cruzando
  kgeXisW: { hip: [-8, -60], ln: 10, hd: -6, hF: [10, -30], hB: [16, -28], fF: [40, 0], fB: [-46, -3], swa: 220, aux: 1 },
  kgeXis: { hip: [14, -54], ln: 30, hd: -8, hF: [56, 18], hB: [54, -20], fF: [60, 0], fB: [-44, -3], swa: 150, aux: 1 },
  // atravessando: a lâmina deitada passa pela cintura do rival
  kgeAtravessa: { hip: [20, -50], ln: 44, hd: -14, hF: [50, 10], hB: [-40, 0], fF: [60, -2], fB: [-50, -8], swa: 176 },
  // de costas no fim da passagem (a rasteira é da sombra)
  kgeDeCostas: { hip: [6, -54], ln: 24, hd: 16, hF: [24, 24], hB: [-30, 20], fF: [40, 0], fB: [-46, -3], swa: 150 },
  // agachado embaixo do rival, olhando para cima
  kgeEspera: { hip: [-4, -40], ln: 10, hd: -30, hF: [30, 10], hB: [-20, 26], fF: [36, 0], fB: [-36, -3], swa: 120 },
  // mortal: encolhido e girando
  kgeMortal: { hip: [0, -92], ln: 40, hd: 20, hF: [30, 30], hB: [14, 34], fF: [30, -56], fB: [6, -46], swa: 140 },
  // dois pés: a voadora da volta
  kgeDoisPes: { hip: [0, -94], ln: -36, hd: 12, hF: [-8, 16], hB: [-30, 20], fF: [90, -64], fB: [84, -50], swa: 140 },
  // o pé no peito do rival (salto triangular)
  kgeNoPeito: { hip: [0, -94], ln: -20, hd: 8, hF: [-20, 20], hB: [-36, 10], fF: [60, -40], fB: [20, -24], swa: 150 },
  // calcanhar de cima
  kgeCalcanharAlto: { hip: [0, -96], ln: -30, hd: 6, hF: [10, 20], hB: [-30, 10], fF: [60, -30], fB: [-10, -30], swa: 140 },
}));

Object.assign(MOVES.ninja, {
  // ================= leve parado =================
  LC: {
    name: 'Dois Cortes, Um Homem', s: 3, a: 30, r: 20, multi: true,
    anim: [
      [0, 'kgeReves'], [1, 'kgeL1W', 'o'], [3, { p: 'kgeL1', gh: 0.4 }, 'snap'], [8, 'kgeL1W', 'o'], [11, { p: 'kgeReves', gh: 0.4 }, 'snap'], [16, 'kgeL1W', 'o'],
      [19, { p: 'kgeL1', hF: [56, -4], gh: 0.4 }, 'snap'], [24, 'kgeXisW', 'o'], [29, { p: 'kgeXis', gh: 0.7 }, 'snap'], [36, 'kgeXis'], [44, { p: 'kgeZanshin', aux: 0, gh: 0 }, 'o'], [53, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 2, seg: KGE_BRACO, pad: 17, dmg: 30, stun: 26, bstun: 9, kb: [20, 0], stop: 3, h: 'high', fx: 'kgeCut', sfx: 'kgeFio', kgeBlade: true },
      { f: 11, n: 2, seg: KGE_BRACO, pad: 17, dmg: 30, stun: 26, bstun: 9, kb: [0, 0], stop: 3, h: 'mid', fx: 'kgeCut', sfx: 'kgeReves', kgeBlade: true },
      { f: 19, n: 2, seg: KGE_BRACO, pad: 17, dmg: 33, stun: 26, bstun: 9, kb: [0, 0], stop: 3, h: 'high', fx: 'kgeCut', sfx: 'kgeFio', kgeBlade: true },
      { f: 29, n: 4, seg: [KGE_BRACO, ['eB', 'hB']], pad: 20, dmg: 63, stun: 36, bstun: 16, kb: [620, -220], akb: [620, -260], wb: true, stop: 10, h: 'mid', fx: 'kgeCutBig', sfx: 'kgeLamina', big: 2, kgeBlade: true },
    ],
    ev: [[1, 'kgeLCSombraFx', { n: 0 }], [9, 'kgeLCSombraFx', { n: 1 }], [17, 'kgeLCSombraFx', { n: 2 }], [27, 'kgeXisFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) kgeChase(F, O, 96, 520);
      if (!kgeCanHold(F, O)) return;
      // o rival encolhe para o lado errado: a sombra cortou antes, e de outro lado
      const lado = f < 11 ? 'hitLow' : f < 19 ? 'hitHigh' : 'hitLow';
      if (f >= 3 && f <= 28) { kgePin(M, F, O, f, 3, 28, lado); kgeChase(F, O, 92, 360); }
    },
    cancel: ['X'], cw: [36, 48],
  },
  // ================= leve → =================
  LCF: {
    name: 'Atravessar', s: 3, a: 26, r: 22, multi: true,
    anim: [
      [0, 'kgeTres'], [1, { p: 'kgeAgacha', gh: 0.4 }, 'o'], [3, { p: 'kgeAtravessa', gh: 0.6 }, 'snap'], [9, { p: 'kgeAtravessa', hF: [40, 20], gh: 0.6 }], [14, { p: 'kgeDeCostas', gh: 0.3 }, 'o'],
      [20, { p: 'kgeDeCostas', hd: 20, gh: 0 }], [26, { p: 'kgeDeCostas', hd: 24 }], [38, { p: 'kgeAlert', aux: 0 }, 'o'], [51, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 900], [12, 900], [14, 0]],
    noPush: [3, 20],
    hits: [
      { f: 3, n: 3, seg: KGE_BRACO, pad: 18, dmg: 30, stun: 30, bstun: 9, kb: [0, 0], stop: 3, h: 'mid', fx: 'kgeCut', sfx: 'kgeFio', kgeBlade: true },
      { f: 9, n: 3, box: [-70, -150, 120, 150], dmg: 28, stun: 30, bstun: 9, kb: [0, 0], stop: 3, h: 'mid', fx: 'kgeCut', sfx: 'kgeReves', kgeBlade: true },
      // a sombra que perdeu o dono corre por baixo do rival para alcançá-lo: a passagem dela é a rasteira
      { f: 26, n: 3, box: [-170, -60, 190, 60], dmg: 85, stun: 30, bstun: 15, kb: [260, 0], kd: true, stop: 9, h: 'low', fx: 'kgeShade', sfx: 'kgeLamina', big: 2 },
    ],
    ev: [[3, 'kgeAtravessaFx'], [14, 'kgeSombraFicaFx'], [20, 'kgeSombraCorreFx']],
    script(M, F, O, f) {
      if (!kgeCanHold(F, O)) return;
      kgePin(M, F, O, f, 3, 25, 'hitMid');
      if (f >= 14) F.vx = 0;
    },
    cancel: ['X'], cw: [30, 44],
  },
  // ================= leve ↓ =================
  LCD: {
    name: 'Mão no Tornozelo', s: 3, a: 26, r: 22, multi: true,
    anim: [
      [0, 'kgeTendao'], [1, 'kgeTendaoW', 'o'], [3, { p: 'kgeTendao', gh: 0.4 }, 'snap'], [7, 'kgeTendaoW', 'o'], [9, { p: 'kgeTendao2', gh: 0.4 }, 'snap'], [13, { p: 'kgeSeal1', hip: [-4, -50], ln: 24, hd: 22 }, 'o'],
      [20, { p: 'kgeSeal1', hip: [-4, -50], ln: 24, hd: 22 }], [23, { p: 'kgeAtravessa', hF: [56, 20], swa: 160, gh: 0.5 }, 'o'], [24, { p: 'kgeTendao', hF: [60, 20], gh: 0.6 }, 'snap'],
      [30, 'kgeTendao'], [38, { p: 'kgeTendaoW', gh: 0 }, 'o'], [51, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 2, seg: KGE_BRACO, pad: 17, dmg: 25, stun: 26, bstun: 9, kb: [0, 0], stop: 3, h: 'low', fx: 'kgeCut', sfx: 'kgeFio', kgeBlade: true },
      { f: 9, n: 2, seg: KGE_BRACO, pad: 17, dmg: 28, stun: 26, bstun: 9, kb: [0, 0], stop: 3, h: 'low', fx: 'kgeCut', sfx: 'kgeFio', kgeBlade: true },
      { f: 24, n: 4, seg: KGE_BRACO, pad: 22, dmg: 90, stun: 34, bstun: 16, kb: [160, 0], kd: true, stop: 10, h: 'low', fx: 'kgeCutBig', sfx: 'kgeLamina', big: 2, kgeBlade: true },
    ],
    ev: [[3, 'kgeVarreFx'], [12, 'kgeMaoFx'], [24, 'kgeJoelhoFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) kgeChase(F, O, 96, 520);
      if (!kgeCanHold(F, O)) return;
      // a mão da sombra segura o tornozelo: ele olha para baixo
      kgePin(M, F, O, f, 3, 23, f >= 12 ? 'kgePreso' : 'hitLow');
      if (f <= 22) kgeChase(F, O, 90, 300);
    },
    cancel: ['X'], cw: [32, 46],
  },
  // ================= leve ↑ =================
  LCU: {
    name: 'Degrau', s: 3, a: 31, r: 20, multi: true,
    anim: [
      [0, 'kgeQueixo'], [1, 'kgeQueixoW', 'o'], [3, { p: 'kgeQueixo', gh: 0.5 }, 'snap'], [6, { p: 'kgeRise', gh: 0.4 }, 'o'], [11, { p: 'kgeArQueda', gh: 0.4 }, 'o'],
      [13, { p: 'kgeSink', vis: 1 }, 'o'], [14, 'kgeFlat', 'o'], [17, 'kgeFlat'], [18, { p: 'kgeSink', vis: 1 }, 'snap'], [19, { p: 'kgeEmerge', gh: 0.6 }, 'snap'],
      [23, { p: 'kgeRise', gh: 0.4 }, 'o'], [29, { p: 'kgeArAlto', gh: 0.4 }, 'o'], [31, { p: 'kgeArCravo', gh: 0.6 }, 'snap'], [40, 'kgeArCravo'], [54, { p: 'kgeFall', gh: 0 }, 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: KGE_BRACO, pad: 18, dmg: 38, stun: 32, bstun: 10, kb: [40, -900], akb: [40, -900], stop: 4, h: 'high', fx: 'kgeCut', sfx: 'kgeFio', kgeBlade: true },
      { f: 19, n: 3, box: [-30, -300, 130, 300], dmg: 45, stun: 32, bstun: 10, kb: [0, -300], akb: [0, -300], stop: 5, h: 'high', fx: 'kgeCutBig', sfx: 'kgeSai', kgeBlade: true },
      { f: 31, n: 6, box: [-40, -60, 130, 130], dmg: 70, stun: 36, bstun: 16, kb: [180, 900], akb: [180, 900], gb: true, stop: 10, h: 'high', fx: 'kgeCutBig', sfx: 'kgeLamina', big: 2, kgeBlade: true },
    ],
    ev: [[3, 'kgeRiscoFx'], [11, 'kgeDegrauFx'], [19, 'kgeSobeFx'], [31, 'kgeRiscoFx']],
    noPush: [6, 34],
    script(M, F, O, f) {
      if (!kgeCanHold(F, O)) { if (f === 6) kgeSalta(F, O, -700, 300); return; }
      const fc = F.face, h = kgeH(O);
      if (f >= 4 && f <= 33) kgeHoldAt(O, h.x, f < 20 ? -150 : -190, 0.3, 'airHit', F);
      // pula atrás do rival; a sombra escorrega até embaixo dele e ele desaba nela
      if (f >= 6 && f <= 10) kgeRumo(F, h.x - fc * 70, -120, 0.35);
      else if (f >= 11 && f <= 17) kgeRumo(F, h.x - fc * 24, 0, 0.6);
      // sai do chão já subindo (o corte encontra o rival), e no alto crava para baixo
      else if (f >= 19 && f <= 30) kgeRumo(F, h.x - fc * 20, h.y - 30, 0.32);
      else if (f >= 31 && f <= 34) { F.vx = 0; F.vy = Math.max(F.vy, 300); }
    },
    cancel: ['X'], cw: [37, 48],
  },
  // ================= leve ← =================
  LCB: {
    name: 'Vulto em Pé', s: 3, a: 30, r: 20, multi: true,
    anim: [
      [0, 'kgeCotovelo'], [1, 'kgeCotoveloW', 'o'], [3, { p: 'kgeCotovelo', gh: 0.4 }, 'snap'], [6, { p: 'kgeSink', turn: 0 }, 'o'], [8, 'kgeFlat', 'o'], [15, 'kgeFlat'],
      [16, { p: 'kgeSink', vis: 1 }, 'snap'], [18, { p: 'kgeEmerge', gh: 0.4 }, 'o'], [20, { p: 'kgeL1', hF: [52, -36], gh: 0.5 }, 'snap'], [25, 'kgeXisW', 'o'],
      [29, { p: 'kgeXis', gh: 0.7 }, 'snap'], [36, 'kgeXis'], [44, { p: 'kgeZanshin', aux: 0, gh: 0 }, 'o'], [53, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: [['sh', 'eB', 'hB'], ['eF', 'hF']], pad: 19, dmg: 35, stun: 34, bstun: 9, kb: [0, 0], stop: 4, h: 'mid', fx: 'kgeSolaHit', sfx: 'kgeSola' },
      { f: 20, n: 3, seg: KGE_BRACO, pad: 19, dmg: 50, stun: 30, bstun: 10, kb: [0, 0], stop: 5, h: 'high', fx: 'kgeCut', sfx: 'kgeReves', kgeBlade: true },
      { f: 29, n: 4, seg: [KGE_BRACO, ['eB', 'hB']], pad: 21, dmg: 70, stun: 36, bstun: 16, kb: [640, -240], akb: [640, -260], wb: true, stop: 10, h: 'mid', fx: 'kgeCutBig', sfx: 'kgeLamina', big: 2, kgeBlade: true },
    ],
    noPush: [6, 19],
    ev: [[6, 'kgeVultoFx'], [16, 'kgeRiscoFx'], [29, 'kgeNucaFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) kgeChase(F, O, 90, 520);
      if (!kgeCanHold(F, O)) return;
      // o rival bate no vulto (a sombra em pé onde ele estava); ele sai atrás e corta a nuca
      kgePin(M, F, O, f, 3, 28, f >= 6 && f < 14 ? 'hitHigh' : 'hitMid');
      if (f === 15) kgeCruza(M, F, O, 76, 'kgeVultoCruza');
      if (f >= 16 && f <= 27) kgeChase(F, O, 80, 280);
    },
    cancel: ['X'], cw: [36, 48],
  },
  // ================= chute parado =================
  KC: {
    name: 'Passos sem Som', s: 3, a: 30, r: 21, multi: true,
    anim: [
      [0, 'kgeSola2'], [1, 'kgeKW', 'o'], [3, { p: 'kgeK', gh: 0.3 }, 'snap'], [7, 'kgeKW', 'o'], [11, { p: 'kgeSola2', gh: 0.3 }, 'snap'], [15, 'kgeKW', 'o'],
      [19, { p: 'kgeK', fF: [86, -60], gh: 0.3 }, 'snap'], [24, { p: 'kgeKW', hip: [-6, -74] }, 'o'], [29, { p: 'kgeSola2', fF: [84, -86], gh: 0.6 }, 'snap'], [36, 'kgeSola2'], [44, { p: 'kgeKW', gh: 0 }, 'o'], [54, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 2, seg: KGE_PE, pad: 19, dmg: 30, stun: 26, bstun: 9, kb: [20, 0], stop: 2, h: 'mid', fx: 'kgeSolaHit', sfx: 'kgePano' },
      { f: 11, n: 2, seg: KGE_PE, pad: 19, dmg: 30, stun: 26, bstun: 9, kb: [0, 0], stop: 2, h: 'mid', fx: 'kgeSolaHit', sfx: 'kgePano' },
      { f: 19, n: 2, seg: KGE_PE, pad: 19, dmg: 33, stun: 26, bstun: 9, kb: [0, 0], stop: 2, h: 'mid', fx: 'kgeSolaHit', sfx: 'kgePano' },
      // no quarto, o pé dele pega alto e o dela pega baixo no mesmo quadro
      { f: 29, n: 3, seg: KGE_PE, pad: 21, dmg: 38, stun: 34, bstun: 14, kb: [0, 0], stop: 4, h: 'high', fx: 'kgeSolaHit', sfx: 'kgeSola' },
      { f: 29, n: 3, box: [30, -60, 130, 60], dmg: 33, stun: 36, bstun: 14, kb: [520, -300], akb: [520, -320], stop: 10, h: 'low', fx: 'kgeShade', sfx: 'kgeLamina', big: 2 },
    ],
    ev: [[6, 'kgePassoSombraFx', { n: 0 }], [14, 'kgePassoSombraFx', { n: 1 }], [22, 'kgePassoSombraFx', { n: 2 }], [29, 'kgeDoisPesFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) kgeChase(F, O, 100, 520);
      if (!kgeCanHold(F, O)) return;
      kgePin(M, F, O, f, 3, 28, 'hitMid');
      if (f <= 28) kgeChase(F, O, 96, 300);
    },
    cancel: ['X'], cw: [36, 48],
  },
  // ================= chute → =================
  KCF: {
    name: 'Rasante', s: 3, a: 26, r: 24, multi: true,
    anim: [
      [0, 'kgeJoelho'], [1, 'kgeJoelhoW', 'o'], [3, { p: 'kgeJoelho', gh: 0.4 }, 'snap'], [6, { p: 'kgeSink', gh: 0.3 }, 'o'], [8, 'kgeFlat', 'o'], [16, 'kgeFlat'], [18, { p: 'kgeSink', vis: 1 }, 'snap'],
      [21, { p: 'kgeCoiceW', turn: 0 }, 'o'], [24, { p: 'kgeDeCostas', fB: [-96, -40], hd: 28, gh: 0.6 }, 'snap'], [32, { p: 'kgeDeCostas', fB: [-90, -36] }], [40, { p: 'kgeDeCostas', gh: 0 }, 'o'], [53, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 500], [6, 300], [8, 1000], [16, 1000], [18, 0]],
    noPush: [6, 22],
    hits: [
      { f: 3, n: 3, seg: KGE_PE_Q, pad: 19, dmg: 43, stun: 36, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'kgeSolaHit', sfx: 'kgeSola' },
      // de costas: o coice manda o rival de volta para onde ele veio
      { f: 24, n: 4, box: [-150, -140, 140, 120], dmg: 120, stun: 36, bstun: 16, kb: [860, -220], akb: [860, -260], wb: true, stop: 11, h: 'mid', fx: 'kgeSolaHit', sfx: 'kgeSola', big: 2 },
    ],
    ev: [[6, 'kgeRasanteFx'], [24, 'kgeCoiceFx']],
    script(M, F, O, f) {
      if (!kgeCanHold(F, O)) return;
      kgePin(M, F, O, f, 3, 23, 'hitMid');
    },
    cancel: ['X'], cw: [32, 46],
  },
  // ================= chute ↓ =================
  KCD: {
    name: 'Poço', s: 3, a: 31, r: 20, multi: true,
    anim: [
      [0, 'kgeKD'], [1, 'kgeKDW', 'o'], [3, { p: 'kgeKD', gh: 0.4 }, 'snap'], [8, { p: 'kgeSeal1', hip: [-6, -52], hd: 20 }, 'o'], [13, { p: 'kgeAgacha', gh: 0.3 }, 'o'],
      [16, { p: 'kgeRise', gh: 0.4 }, 'o'], [19, { p: 'kgeCalcanharAlto', fF: [30, -70] }, 'o'], [21, { p: 'kgeCalcanharAlto', fF: [56, 0], gh: 0.6 }, 'snap'], [26, 'kgeLand', 'o'],
      [30, { p: 'kgeSeal1', glow: 1 }, 'o'], [34, { p: 'kgeSeal1', hB: [22, -14] }, 'snap'], [42, { p: 'kgeAlert', glow: 0, aux: 0 }, 'o'], [54, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, box: [10, -130, 130, 130], dmg: 38, stun: 36, bstun: 10, kb: [0, 0], akb: [0, 0], stop: 4, h: 'low', fx: 'kgeSolaHit', sfx: 'kgeSola' },
      { f: 21, n: 3, seg: KGE_PE, pad: 22, dmg: 63, stun: 30, bstun: 12, kb: [0, 0], stop: 6, h: 'high', fx: 'kgeSolaHit', sfx: 'kgeSola' },
      // o poço o cospe
      { f: 33, n: 1, box: [20, -200, 160, 200], dmg: 63, stun: 34, bstun: 16, kb: [260, -620], akb: [260, -620], kd: true, stop: 10, h: 'low', fx: 'kgeShade', sfx: 'kgeMaos', big: 2 },
    ],
    ev: [[5, 'kgePocoFx'], [21, 'kgeSolaFx'], [33, 'kgeCospeFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) kgeChase(F, O, 96, 520);
      if (!kgeCanHold(F, O)) return;
      // o poço segura o rival até os joelhos no lugar (desce primeiro, se veio da rasteira no ar; no piso, afunda)
      const fc = F.face, h = kgeH(O);
      if (f >= 3 && f <= 32) {
        if (f >= 5 && h.y > -12) kgeAfundaChao(O, h.x, 0.5, 'kgeAfunda', F);
        else kgeHoldAt(O, h.x, -2, 0.5, 'airHit', F);
      }
      if (f >= 14 && f <= 20) kgeRumo(F, h.x - fc * 46, -120, 0.45);
      else if (f >= 21 && f <= 25) { F.vx = 0; F.vy = Math.max(F.vy, 400); }
    },
    cancel: ['X'], cw: [38, 48],
  },
  // ================= chute ↑ =================
  KCU: {
    name: 'Estacas', s: 3, a: 31, r: 22, multi: true,
    anim: [
      [0, 'kgeTesoura'], [1, 'kgeTesouraW', 'o'], [3, { p: 'kgeTesoura', gh: 0.4 }, 'snap'], [8, { p: 'kgeEspera', gh: 0 }, 'o'], [11, { p: 'kgeEspera', hB: [24, -8], glow: 1 }, 'snap'],
      [17, { p: 'kgeEspera', hB: [24, -18], glow: 1 }, 'snap'], [23, { p: 'kgeEspera', hB: [24, -30], glow: 1 }, 'snap'], [26, { p: 'kgeAgacha', glow: 0 }, 'o'], [28, { p: 'kgeMortal', rot: 0, gh: 0.5 }, 'o'],
      [31, { p: 'kgeMortal', rot: -300, gh: 0.6 }, 'l'], [33, { p: 'kgeTesoura2', rot: -360, gh: 0.6 }, 'snap'], [40, { p: 'kgeTesoura2', rot: -360 }], [56, { p: 'kgeFall', rot: -360, gh: 0 }, 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: [KGE_PE, KGE_PE_T], pad: 19, dmg: 38, stun: 34, bstun: 10, kb: [40, -900], akb: [40, -900], stop: 4, h: 'high', fx: 'kgeSolaHit', sfx: 'kgeSola' },
      // três lâminas planas sobem do chão, uma de cada vez, e seguram o rival no ar
      { f: 11, n: 2, box: [10, -380, 150, 330], dmg: 10, stun: 30, bstun: 8, kb: [0, 0], akb: [0, 0], stop: 3, h: 'mid', fx: 'kgeShade', sfx: 'kgeLamina' },
      { f: 17, n: 2, box: [10, -380, 150, 330], dmg: 10, stun: 30, bstun: 8, kb: [0, 0], akb: [0, 0], stop: 3, h: 'mid', fx: 'kgeShade', sfx: 'kgeLamina' },
      { f: 23, n: 2, box: [10, -380, 150, 330], dmg: 10, stun: 30, bstun: 8, kb: [0, 0], akb: [0, 0], stop: 3, h: 'mid', fx: 'kgeShade', sfx: 'kgeLamina' },
      { f: 33, n: 4, seg: [KGE_PE, KGE_PE_T], pad: 24, dmg: 93, stun: 36, bstun: 16, kb: [700, -520], akb: [700, -520], stop: 11, h: 'high', fx: 'kgeSolaHit', sfx: 'kgeSola', big: 2 },
    ],
    noPush: [4, 34],
    ev: [[11, 'kgeEstacaFx', { n: 0 }], [17, 'kgeEstacaFx', { n: 1 }], [23, 'kgeEstacaFx', { n: 2 }], [28, 'kgeMortalFx']],
    script(M, F, O, f) {
      if (!kgeCanHold(F, O)) return;
      const fc = F.face;
      if (f >= 4 && f <= 36) kgeHoldAt(O, F.x + fc * 76, f < 26 ? -170 : -150, 0.3, 'airHit', F);
      if (f >= 4 && f <= 26) F.vx = 0;
      // ele sobe por último num mortal
      if (f >= 27 && f <= 33) kgeRumo(F, F.x, -110, 0.45);
    },
    cancel: ['X'], cw: [38, 50],
  },
  // ================= chute ← =================
  KCB: {
    name: 'Parede de Gente', s: 3, a: 31, r: 22, multi: true, landEnds: true, landLag: 8,
    anim: [
      [0, 'kgeCoice'], [1, 'kgeCoiceW', 'o'], [3, { p: 'kgeCoice', gh: 0.4 }, 'snap'], [6, { p: 'kgeRise', turn: 0, gh: 0.3 }, 'o'], [9, { p: 'kgeNoPeito', gh: 0.5 }, 'snap'],
      [12, { p: 'kgeMortal', rot: 0 }, 'o'], [17, { p: 'kgeMortal', rot: 300 }, 'l'], [19, { p: 'kgeLand', rot: 360, sq: 0.9 }, 'snap'], [21, { p: 'kgeAgacha', rot: 360 }, 'o'],
      [24, { p: 'kgeRise', rot: 360, gh: 0.5 }, 'o'], [27, { p: 'kgeDoisPes', rot: 360, gh: 0.7 }, 'snap'], [34, { p: 'kgeDoisPes', rot: 360 }], [56, { p: 'kgeFall', rot: 360, gh: 0 }, 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: KGE_PE_T, pad: 20, dmg: 43, stun: 36, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'kgeSolaHit', sfx: 'kgeSola' },
      { f: 9, n: 2, seg: KGE_PE, pad: 22, dmg: 33, stun: 36, bstun: 10, kb: [0, 0], stop: 3, h: 'mid', fx: 'kgeSolaHit', sfx: 'kgePano' },
      { f: 27, n: 5, seg: [KGE_PE, KGE_PE_T], pad: 26, dmg: 88, stun: 36, bstun: 16, kb: [760, -360], akb: [760, -380], wb: true, stop: 11, h: 'mid', fx: 'kgeSolaHit', sfx: 'kgeSola', big: 2 },
    ],
    noPush: [5, 30],
    ev: [[9, 'kgeParedeFx'], [19, 'kgeTrampolimFx'], [24, 'kgeArcoFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) kgeChase(F, O, 80, 520);
      if (!kgeCanHold(F, O)) return;
      const fc = F.face, h = kgeH(O);
      kgePin(M, F, O, f, 3, 30, 'hitMid');
      // o peito do rival é parede: sobe nele, salta para trás e cai na própria sombra, lá longe
      if (f >= 5 && f <= 9) kgeRumo(F, h.x - fc * 62, -96, 0.5);
      else if (f >= 10 && f <= 18) kgeRumo(F, h.x - fc * 230, f < 15 ? -170 : 0, 0.3);
      // a sombra o devolve como trampolim
      else if (f >= 20 && f <= 28) kgeRumo(F, h.x - fc * 74, -86, 0.34);
    },
    cancel: ['X'], cw: [38, 50],
  },
});
