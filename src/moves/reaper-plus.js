// Ceifador de Sangue — golpes por direção, os aéreos de ↓ e o combo fluido parado (Debulha).
// Só três golpes trazem o rival (LB, HB e SB), curtos e de lâmina; nenhum é gancho.
'use strict';

Object.assign(CEF_DEF.poses, cefPoses({
  // Passo do Eito: o passo largo e o corte rente à cintura
  cefLF: cefMira({ hip: [20, -66], ln: 28, hd: 0, hB: [-30, 26], fF: [64, 0], fB: [-44, 0] }, -66, [166, -120]),
  // Gume ao Queixo: a lâmina virada sobe por baixo até o queixo
  cefLUW: cefMira({ hip: [-4, -60], ln: 26, hd: 6, hB: [-24, 30], fF: [44, 0], fB: [-44, 0] }, 104, [100, -30], { aux: 1 }),
  cefLU: cefMira({ hip: [6, -80], ln: 4, hd: -16, hB: [-24, 20], fF: [46, 0], fB: [-40, 0] }, 66, [118, -150], { aux: 1 }),
  // Rapa-Canela: agachado, o cabo de pé e a lâmina virada rente ao chão, na canela
  cefLDW: cefMira({ hip: [-6, -60], ln: 24, hd: 4, hB: [-26, 26], fF: [44, 0], fB: [-46, 0] }, 120, [60, -24], { aux: 1 }),
  cefLD: cefMira({ hip: [16, -50], ln: 36, hd: 0, hB: [-24, 30], fF: [64, 0], fB: [-50, 0] }, 96, [156, -26], { aux: 1 }),
  // Rapa que Recua: a lâmina entra atrás da cintura dele e o corpo recua puxando
  cefLBW: cefMira({ hip: [4, -76], ln: 14, hd: 4, hB: [-26, 26], fF: [44, 0], fB: [-42, 0] }, -116, [90, -206]),
  cefLB: cefMira({ hip: [-6, -72], ln: 0, hd: 2, hB: [-30, 24], fF: [46, 0], fB: [-46, 0] }, -82, [148, -138]),
  // Sola Avante: a corrida curta e a sola por cima do cabo
  cefSolaAv: { hip: [16, -84], ln: -16, hd: 4, hF: [6, 4], hB: [-30, 14], fF: [100, -60], fB: [0, 0], sa: -100, sg: 116 },
  // Joelho de Forca: sobe no joelho, a foice de pé ao lado
  cefJoelho: { hip: [10, -96], ln: -6, hd: -10, hF: [16, -26], hB: [-30, 10], fF: [44, -60], fB: [-6, -20], sa: -88, sg: 90 },
  // Coice de Pá: de costas, o calcanhar para trás, apoiado na foice
  // (de costas: turn 1 espelha o corpo e o calcanhar de trás vai na direção do rival)
  cefCoiceW: { hip: [0, -80], ln: 20, hd: 10, hF: [26, 10], hB: [-10, 30], fF: [30, 0], fB: [-36, -30], sa: -88, sg: 100 },
  cefCoice: { hip: [10, -82], ln: 40, hd: 20, hF: [34, 26], hB: [10, 40], fF: [36, 0], fB: [-110, -70], sa: -76, sg: 92, turn: 1 },
  // no ar: rapa de cima, estaca de cova (o conto para baixo e a lâmina por cima) e o pisão
  cefJLD: cefMira({ hip: [0, -90], ln: 30, hd: 10, hB: [-24, 26], fF: [10, -40], fB: [-18, -28] }, 60, [100, -24], { aux: 1 }),
  cefEstaca: { hip: [0, -96], ln: 8, hd: 14, hF: [14, 30], hB: [-6, -10], sb: 120, fF: [-10, -50], fB: [-28, -60], sa: -90, sg: 150 },
  cefPisao: { hip: [0, -90], ln: -10, hd: 10, hF: [20, -10], hB: [-30, 10], fF: [50, -10], fB: [-14, -40], sa: -100, sg: 70 },
  // Debulha: a foice vira no ar, a mão pega no meio do cabo e o conto malha como mangual
  cefMalhoW: { hip: [-4, -78], ln: 8, hd: 4, hF: [30, -40], hB: [-24, 20], fF: [40, 0], fB: [-44, 0], sa: 104, sg: 84 },
  cefMalho: { hip: [10, -68], ln: 26, hd: 10, hF: [40, 12], hB: [-20, 30], fF: [56, 0], fB: [-44, 0], sa: -148, sg: 84 },
}));

Object.assign(MOVES.reaper, {
  LF: {
    name: 'Passo do Eito', s: 7, a: 3, r: 14,
    anim: [[0, 'ready'], [4, { p: 'cefL1W', hip: [-6, -78] }, 'o'], [7, { p: 'cefLF', gh: 0.6 }, 'snap'], [10, 'cefLF'], [16, { p: 'cefLF', hip: [12, -70], ln: 20, gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [3, 520], [8, 120], [10, 0]],
    hits: [{ f: 7, n: 3, seg: CEF_LAM_AV, pad: CEF_PAD, dmg: 38, stun: 18, bstun: 10, kb: [150, 0], stop: 4, h: 'mid', fx: 'cefCorte', sfx: 'cefCorte', cefLam: true }],
    ev: [[3, 'cefPisaFx'], [7, 'cefFioFx']],
    cancel: ['L2', 'K', 'HF', 'HU', 'S', 'X'], cw: [7, 18],
  },
  LU: {
    name: 'Gume ao Queixo', s: 7, a: 4, r: 15,
    anim: [[0, 'ready'], [4, 'cefLUW', 'o'], [7, { p: 'cefLU', gh: 0.6 }, 'snap'], [11, 'cefLU'], [18, { p: 'cefHUSai', gh: 0 }, 'o'], [26, 'ready', 'sine']],
    vel: [[0, 0], [3, 140], [7, 0]],
    hits: [{ f: 7, n: 4, seg: CEF_LAM, pad: CEF_PAD, dmg: 36, stun: 18, bstun: 10, kb: [60, -700], stop: 5, h: 'high', fx: 'cefCorte', sfx: 'cefCorte', cefLam: true }],
    ev: [[7, 'cefFioFx']],
    jc: true, cancel: ['HU', 'S', 'X'], cw: [7, 20],
  },
  LD: {
    name: 'Rapa-Canela', s: 6, a: 3, r: 13,
    anim: [[0, 'ready'], [3, 'cefLDW', 'o'], [6, { p: 'cefLD', gh: 0.5 }, 'snap'], [9, 'cefLD'], [15, { p: 'cefLD', hip: [8, -56], gh: 0 }, 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [2, 160], [6, 0]],
    hits: [{ f: 6, n: 3, seg: CEF_LAM, pad: CEF_PAD, dmg: 34, stun: 17, bstun: 10, kb: [90, 0], stop: 4, h: 'low', fx: 'cefCorte', sfx: 'cefCorte', cefLam: true }],
    ev: [[6, 'cefRestolhoFx']],
    cancel: ['K', 'KD', 'HD', 'S', 'X'], cw: [6, 18],
  },
  LB: {
    name: 'Rapa que Recua', s: 6, a: 4, r: 15,
    anim: [[0, 'ready'], [3, 'cefLBW', 'o'], [6, { p: 'cefLB', gh: 0.5 }, 'snap'], [10, 'cefLB'], [17, { p: 'cefColher', gh: 0 }, 'o'], [25, 'ready', 'sine']],
    vel: [[0, 0], [8, -450], [16, 0]],
    hits: [{ f: 6, n: 4, seg: CEF_LAM, pad: CEF_PAD, dmg: 34, stun: 18, bstun: 10, kb: [0, 0], pullTo: 90, stop: 5, h: 'mid', fx: 'cefCorte', sfx: 'cefPoda', cefLam: true }],
    script: cefTraz,
    ev: [[6, 'cefFioFx']],
    cancel: ['L2', 'K', 'S', 'X'], cw: [6, 20],
  },
  KF: {
    name: 'Sola Avante', s: 8, a: 5, r: 17,
    anim: [[0, 'ready'], [4, { p: 'cefSolaW', hip: [6, -80] }, 'o'], [8, { p: 'cefSolaAv', gh: 0.5 }, 'snap'], [13, 'cefSolaAv'], [20, { p: 'cefSolaW', gh: 0 }, 'o'], [30, 'ready', 'sine']],
    vel: [[0, 0], [2, 480], [8, 200], [11, 0]],
    hits: [{ f: 8, n: 5, seg: CEF_PERNA, pad: 20, dmg: 50, stun: 20, bstun: 12, kb: [380, 0], stop: 6, h: 'mid', fx: 'cefSola', sfx: 'cefSola' }],
    ev: [[8, 'cefPoeiraFx']],
    cancel: ['H', 'HF', 'S', 'X'], cw: [8, 22],
  },
  KU: {
    name: 'Joelho de Forca', s: 8, a: 5, r: 20, landEnds: true, landLag: 8,
    anim: [[0, 'ready'], [4, 'cefAgacha', 'o'], [8, { p: 'cefJoelho', gh: 0.5 }, 'snap'], [13, 'cefJoelho'], [24, { p: 'cefFall', gh: 0 }, 'sine'], [33, 'cefFall']],
    impulse: [[7, -900, 120]],
    hits: [{ f: 8, n: 5, seg: ['hip', 'kF', 'fF'], pad: 22, dmg: 45, stun: 22, bstun: 12, kb: [40, -900], akb: [40, -900], stop: 6, h: 'high', fx: 'cefSola', sfx: 'cefSola', jp: 0 }],
    cancel: ['S', 'X'], cw: [8, 22],
  },
  KB: {
    name: 'Coice de Pá', s: 9, a: 5, r: 19,
    anim: [[0, 'ready'], [5, { p: 'cefCoiceW', turn: 0.5 }, 'i2'], [9, { p: 'cefCoice', gh: 0.5 }, 'snap'], [14, { p: 'cefCoice', turn: 1.1 }], [21, { p: 'cefCoiceW', turn: 2, gh: 0 }, 'o'], [33, { p: 'ready', turn: 2 }, 'sine']],
    vel: [[0, 0], [5, 60], [9, 0]],
    hits: [{ f: 9, n: 5, seg: ['kB', 'fB'], pad: 22, dmg: 52, stun: 20, bstun: 12, kb: [300, 0], stop: 6, h: 'mid', fx: 'cefSola', sfx: 'cefSola' }],
    ev: [[9, 'cefPoeiraFx']],
    cancel: ['S', 'X'], cw: [9, 24],
  },
  // ---------- aéreos de ↓ ----------
  JLD: {
    name: 'Rapa de Cima', s: 6, a: 4, r: 12, air: true, landLag: 6,
    anim: [[0, 'cefFall'], [3, { p: 'cefArW', sa: -170 }, 'o'], [6, { p: 'cefJLD', gh: 0.5 }, 'snap'], [10, 'cefJLD'], [22, { p: 'cefFall', gh: 0 }, 'sine']],
    hits: [{ f: 6, n: 4, seg: CEF_LAM, pad: CEF_PAD, dmg: 38, stun: 18, kb: [160, -140], akb: [150, 300], stop: 4, h: 'high', fx: 'cefCorte', sfx: 'cefCorte', cefLam: true }],
    ev: [[6, 'cefFioFx']],
    cancel: ['JK', 'JH', 'JS'], cw: [6, 17],
  },
  JHD: {
    name: 'Estaca de Cova', s: 10, a: 16, r: 12, air: true, landEnds: true, landLag: 12,
    anim: [[0, 'cefFall'], [6, { p: 'cefEstaca', hip: [0, -86], gh: 0.2 }, 'o'], [10, { p: 'cefEstaca', gh: 0.6 }, 'snap'], [26, { p: 'cefEstaca', gh: 0.5 }], [38, { p: 'cefFall', gh: 0 }, 'sine']],
    impulse: [[10, 1500, 0]],
    hits: [{ f: 10, n: 16, seg: CEF_CONTO, pad: 22, dmg: 70, stun: 22, kb: [180, -240], akb: [160, 820], gb: true, stop: 7, h: 'high', fx: 'cefConto', sfx: 'cefConto', big: 1, chip: 4 }],
    onLand(M, F) { emit(M, 'mvfx', F, { name: 'cefCovaFx', o: { x: 30 }, mv: 'JHD' }); },
  },
  JKD: {
    name: 'Pisão de Terra Batida', s: 6, a: 16, r: 10, air: true, landEnds: true, landLag: 8,
    anim: [[0, 'cefFall'], [4, { p: 'cefPisao', fF: [20, -40] }, 'o'], [6, { p: 'cefPisao', gh: 0.5 }, 'snap'], [22, { p: 'cefPisao', gh: 0.4 }], [32, { p: 'cefFall', gh: 0 }, 'sine']],
    impulse: [[6, 1200, 220]],
    hits: [{ f: 6, n: 16, seg: CEF_PERNA, pad: 22, dmg: 52, stun: 20, kb: [200, -200], akb: [180, 700], gb: true, stop: 6, h: 'high', fx: 'cefSola', sfx: 'cefPisa' }],
    onLand(M, F) { emit(M, 'mvfx', F, { name: 'cefPisaFx', o: { forte: 1 }, mv: 'JKD' }); },
  },
  // ---------- combo fluido parado ----------
  // Debulha: três cortes de pega curta sem sair do lugar; ele vira a foice no ar, pega pelo meio do cabo e malha o rival
  // duas vezes com o conto, como quem bate o trigo; a segunda senta o rival
  LC: {
    name: 'Debulha', s: 2, a: 30, r: 22, multi: true,
    anim: [
      [0, 'cefL1'], [1, 'cefL1W', 'o'], [2, { p: 'cefL1', gh: 0.6 }, 'snap'], [5, { p: 'cefL1W', sa: -120 }, 'o'], [8, { p: 'cefL1', gh: 0.6, hd: 4 }, 'snap'],
      [11, { p: 'cefL1W', sa: -120 }, 'o'], [14, { p: 'cefL1', gh: 0.7, hip: [6, -78] }, 'snap'], [18, { p: 'cefMalhoW', sa: 40 }, 'o'], [21, 'cefMalhoW', 'o'],
      [24, { p: 'cefMalho', gh: 0.6 }, 'snap'], [27, 'cefMalhoW', 'o'], [30, { p: 'cefMalho', gh: 0.8, hip: [12, -62], ln: 32 }, 'snap'], [40, { p: 'cefMalho', gh: 0 }], [54, 'ready', 'sine'],
    ],
    hits: [
      { f: 2, n: 2, seg: CEF_LAM, pad: CEF_PAD, dmg: 20, stun: 30, bstun: 10, kb: [0, 0], stop: 3, h: 'mid', fx: 'cefCorte', sfx: 'cefCorte', cefLam: true },
      { f: 8, n: 2, seg: CEF_LAM, pad: CEF_PAD, dmg: 20, stun: 30, bstun: 10, kb: [0, 0], stop: 3, h: 'mid', fx: 'cefCorte', sfx: 'cefCorte', cefLam: true },
      { f: 14, n: 2, seg: CEF_LAM, pad: CEF_PAD, dmg: 23, stun: 30, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'cefCorte', sfx: 'cefCorte', cefLam: true, cefFim: true },
      { f: 24, n: 2, seg: CEF_CONTO, pad: 20, dmg: 27, stun: 30, bstun: 12, kb: [0, 0], stop: 5, h: 'mid', fx: 'cefConto', sfx: 'cefConto' },
      { f: 30, n: 3, seg: CEF_CONTO, pad: 22, dmg: 47, stun: 34, bstun: 16, kb: [120, 0], kd: true, stop: 10, h: 'mid', fx: 'cefConto', sfx: 'cefTerra', big: 2 },
    ],
    noPush: [3, 30],
    ev: [[2, 'cefFioFx'], [8, 'cefFioFx'], [14, 'cefFioFx'], [18, 'cefViraFx'], [24, 'cefGraosFx'], [30, 'cefGraosFx']],
    script(M, F, O, f) {
      if (f <= 1 && !(F.hitMask & 1)) cefChase(F, O, 112, 560);
      if (!cefCanHold(F, O, f, 3, 29)) return;
      F.vx = 0;
      cefPin(M, F, O, f, 3, 29, 'hitMid');
      if (f >= 3 && f <= 29) O.x = lerp(O.x, clamp(F.x + F.face * 116, -cefLim(), cefLim()), 0.3);
    },
    cancel: ['X'], cw: [32, 50],
  },
});
