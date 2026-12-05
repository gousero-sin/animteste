// Ninja da Sombra — golpes por direção, aéreos de ↓ e as etapas 2 das sequências. Todo corte tem `kgeBlade` (rende
// Breu de lâmina); joelhos, solas e cotovelos rendem como chute. Os combos fluidos estão em ninja-combos.js.
//   → leve   Estocada de Três Dedos   a kunai gira na mão e vira para a frente: a mais longa dos normais (130)
//   ↑ leve   Fio no Queixo            corte que sobe e lança curto
//   ↓ leve   Corte de Tendão          rente, no tornozelo
//   ← leve   Cotovelo de Costas       meio giro: o cotovelo de trás chega de costas
//   → chute  Joelho Corrido           dois passos e o joelho
//   ↑ chute  Tesoura                  as duas pernas em tesoura no alto (lança; ↑ sozinho cancela em superpulo)
//   ← chute  Coice Cego               meio giro e a sola de trás sem olhar
//   no ar ↓  Risco no Chão / Cravo de Aço / Pisa-Sombra
'use strict';

Object.assign(KGE_DEF.poses, kgePoses({
  // ---------- direções ----------
  kgeTresW: { hip: [-10, -60], ln: 14, hd: -4, hF: [16, -6], hB: [-8, 40], fF: [40, 0], fB: [-46, -3], swa: 60 },
  kgeTres: { hip: [10, -56], ln: 26, hd: -10, hF: [48, -6], hB: [-30, 20], fF: [66, 0], fB: [-44, -3], swa: -6 },
  kgeQueixoW: { hip: [-6, -48], ln: 30, hd: -4, hF: [24, 30], hB: [-20, 30], fF: [40, 0], fB: [-44, -3], swa: 170 },
  kgeQueixo: { hip: [8, -66], ln: 10, hd: -16, hF: [44, -46], hB: [-26, 22], fF: [48, 0], fB: [-40, -3], swa: -40 },
  kgeTendaoW: { hip: [-8, -42], ln: 34, hd: -6, hF: [20, 20], hB: [-22, 26], fF: [40, 0], fB: [-44, -2], swa: 150 },
  kgeTendao: { hip: [8, -36], ln: 44, hd: -12, hF: [56, 38], hB: [-26, 16], fF: [56, 0], fB: [-44, -2], swa: 176 },
  kgeCotoveloW: { hip: [-10, -60], ln: -4, hd: 10, hF: [20, 10], hB: [-30, 20], fF: [36, 0], fB: [-46, -3], swa: 150, turn: 0.1 },
  kgeCotovelo: { hip: [10, -58], ln: 6, hd: 22, hF: [-18, 30], hB: [42, -4], fF: [52, 0], fB: [-40, -3], swa: 160, turn: 0.15 },
  kgeJoelhoW: { hip: [10, -64], ln: 20, hd: -8, hF: [-20, 30], hB: [24, 10], fF: [40, 0], fB: [-30, -6], swa: 160 },
  kgeJoelho: { hip: [22, -76], ln: 10, hd: -6, hF: [-24, 30], hB: [30, -4], fF: [62, -52], fB: [-20, 0], swa: 160 },
  kgeTesouraW: { hip: [-4, -50], ln: 20, hd: -6, hF: [26, 10], hB: [-20, 30], fF: [36, 0], fB: [-40, -3], swa: 140 },
  kgeTesoura: { hip: [0, -98], ln: -34, hd: 10, hF: [10, 24], hB: [-30, 14], fF: [56, -104], fB: [-30, -34], swa: 140 },
  kgeCoiceW: { hip: [-6, -66], ln: 10, hd: 18, hF: [24, 10], hB: [-14, 26], fF: [24, 0], fB: [-30, -20], swa: 140, turn: 0.1 },
  kgeCoice: { hip: [-4, -74], ln: 30, hd: 30, hF: [-10, 40], hB: [-30, 24], fF: [-10, 0], fB: [90, -50], swa: 150, turn: 0.15 },
  // ---------- no ar ↓ ----------
  kgeArRisco: { hip: [0, -90], ln: 40, hd: 24, hF: [48, 40], hB: [-24, 20], fF: [10, -46], fB: [-22, -28], swa: 160 },
  kgeArCravo: { hip: [0, -96], ln: 6, hd: 20, hF: [12, 58], hB: [-10, 30], fF: [-8, -44], fB: [-26, -36], swa: 92 },
  kgePisaSombra: { hip: [0, -94], ln: -10, hd: 18, hF: [-14, 14], hB: [-30, 6], fF: [20, 8], fB: [-6, -20], swa: 140 },
  // ---------- etapas 2 ----------
  kgeDedo2: { hip: [12, -56], ln: 28, hd: -10, hF: [48, 6], hB: [-30, 16], fF: [68, 0], fB: [-44, -3], swa: 4 },
  kgeTendao2: { hip: [10, -34], ln: 46, hd: -12, hF: [50, 40], hB: [-20, 14], fF: [60, 0], fB: [-42, -2], swa: 120 },
  kgeSegue: { hip: [0, -92], ln: 0, hd: -20, hF: [40, -50], hB: [-28, 20], fF: [18, -34], fB: [-12, -18], swa: -50 },
  kgeVoltaCot: { hip: [8, -58], ln: 20, hd: 6, hF: [50, -6], hB: [-30, 26], fF: [50, 0], fB: [-44, -3], swa: 130 },
  kgeSola2: { hip: [-6, -80], ln: -28, hd: 8, hF: [20, 6], hB: [-34, 14], fF: [86, -70], fB: [-14, 0], swa: 130 },
  kgeJoelho2: { hip: [24, -80], ln: 2, hd: -8, hF: [26, -14], hB: [30, -4], fF: [58, -66], fB: [-16, 0], swa: 150 },
  kgeRasteira2: { hip: [-6, -30], ln: 44, hd: -8, hF: [26, 30], hB: [-34, 10], fF: [-90, -3], fB: [30, 0], swa: 150, turn: 0.3 },
  kgeTesoura2: { hip: [0, -102], ln: -40, hd: 12, hF: [4, 20], hB: [-34, 10], fF: [46, -112], fB: [64, -90], swa: 140 },
  kgeCalcanhar: { hip: [-2, -78], ln: 28, hd: 32, hF: [-12, 40], hB: [-32, 20], fF: [-8, 0], fB: [88, -70], swa: 150, turn: 0.15 },
}));

Object.assign(MOVES.ninja, {
  // ================= direções =================
  LF: {
    name: 'Estocada de Três Dedos', s: 6, a: 3, r: 12,
    anim: [[0, 'ready'], [3, 'kgeTresW', 'o'], [6, { p: 'kgeTres', gh: 0.4 }, 'snap'], [9, 'kgeTres'], [14, { p: 'kgeTres', hip: [10, -56], hF: [50, 0], gh: 0 }, 'o'], [21, 'ready', 'sine']],
    vel: [[0, 0], [2, 100], [5, 0]],
    hits: [{ f: 6, n: 3, seg: KGE_LAMINA, pad: 15, dmg: 38, stun: 18, bstun: 11, kb: [220, 0], stop: 4, h: 'mid', fx: 'kgeCut', sfx: 'kgeFio', kgeBlade: true }],
    ev: [[6, 'kgeRiscoFx']],
    cancel: ['L2', 'K', 'HF', 'HU', 'S', 'X'], cw: [6, 15],
  },
  LU: {
    name: 'Fio no Queixo', s: 5, a: 3, r: 14,
    anim: [[0, 'ready'], [3, 'kgeQueixoW', 'o'], [5, { p: 'kgeQueixo', gh: 0.4 }, 'snap'], [8, 'kgeQueixo'], [14, { p: 'kgeQueixo', hip: [4, -64], hF: [40, -30], gh: 0 }, 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 140], [6, 0]],
    hits: [{ f: 5, n: 3, seg: KGE_BRACO, pad: 16, dmg: 35, stun: 22, bstun: 11, kb: [70, -620], akb: [70, -640], stop: 4, h: 'high', fx: 'kgeCut', sfx: 'kgeFio', kgeBlade: true }],
    ev: [[5, 'kgeRiscoFx']],
    cancel: ['HU', 'SU', 'S', 'X'], cw: [5, 16],
  },
  LD: {
    name: 'Corte de Tendão', s: 5, a: 3, r: 11,
    anim: [[0, 'ready'], [3, 'kgeTendaoW', 'o'], [5, { p: 'kgeTendao', gh: 0.4 }, 'snap'], [8, 'kgeTendao'], [13, { p: 'kgeTendaoW', gh: 0 }, 'o'], [19, 'ready', 'sine']],
    vel: [[0, 0], [3, 160], [6, 0]],
    hits: [{ f: 5, n: 3, seg: KGE_BRACO, pad: 15, dmg: 30, stun: 17, bstun: 10, kb: [140, 0], stop: 3, h: 'low', fx: 'kgeCut', sfx: 'kgeFio', kgeBlade: true }],
    ev: [[5, 'kgeVarreFx']],
    cancel: ['KD', 'HD', 'S', 'X'], cw: [5, 14],
  },
  // meio giro: ele chega de costas e o cotovelo de trás bate (rende como chute: não é lâmina)
  LB: {
    name: 'Cotovelo de Costas', s: 6, a: 3, r: 13,
    anim: [[0, 'ready'], [3, 'kgeCotoveloW', 'o'], [6, { p: 'kgeCotovelo', gh: 0.4 }, 'snap'], [9, 'kgeCotovelo'], [15, { p: 'kgeCotoveloW', turn: 0.1, gh: 0 }, 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [2, 420], [6, 200], [8, 0]],
    hits: [{ f: 6, n: 3, seg: [['sh', 'eB', 'hB'], ['eF', 'hF']], pad: 18, dmg: 35, stun: 18, bstun: 11, kb: [200, 0], stop: 4, h: 'mid', fx: 'kgeSolaHit', sfx: 'kgeSola' }],
    cancel: ['K', 'HF', 'HU', 'S', 'X'], cw: [6, 16],
  },
  KF: {
    name: 'Joelho Corrido', s: 8, a: 4, r: 15,
    anim: [[0, 'ready'], [4, { p: 'kgeJoelhoW', gh: 0.4 }, 'o'], [8, { p: 'kgeJoelho', gh: 0.4 }, 'snap'], [12, 'kgeJoelho'], [18, { p: 'kgeJoelhoW', gh: 0 }, 'o'], [27, 'ready', 'sine']],
    vel: [[0, 0], [2, 620], [8, 420], [10, 0]],
    hits: [{ f: 8, n: 4, seg: KGE_PE_Q, pad: 18, dmg: 45, stun: 20, bstun: 12, kb: [320, 0], stop: 5, h: 'mid', fx: 'kgeSolaHit', sfx: 'kgeSola' }],
    ev: [[2, 'kgeMudoFx']],
    cancel: ['H', 'HU', 'S', 'X'], cw: [8, 20],
  },
  // tesoura: as duas pernas sobem cruzando (lança); ↑ sozinho no acerto cancela em superpulo
  KU: {
    name: 'Tesoura', s: 7, a: 4, r: 17,
    anim: [[0, 'ready'], [4, 'kgeTesouraW', 'o'], [7, { p: 'kgeTesoura', gh: 0.4 }, 'snap'], [11, 'kgeTesoura'], [18, { p: 'kgeTesoura', hip: [0, -84], fF: [40, -60], gh: 0 }, 'o'], [28, 'ready', 'sine']],
    vel: [[0, 0], [4, 100], [8, 0]],
    hits: [{ f: 7, n: 4, seg: [KGE_PE, KGE_PE_T], pad: 18, dmg: 43, stun: 24, bstun: 12, kb: [80, -860], akb: [80, -860], stop: 5, h: 'high', fx: 'kgeSolaHit', sfx: 'kgeSola', jp: 0 }],
    jc: true, cancel: ['HU', 'SU', 'S', 'X'], cw: [7, 22],
  },
  KB: {
    name: 'Coice Cego', s: 8, a: 3, r: 16,
    anim: [[0, 'ready'], [4, 'kgeCoiceW', 'o'], [8, { p: 'kgeCoice', gh: 0.4 }, 'snap'], [11, 'kgeCoice'], [18, { p: 'kgeCoiceW', turn: 0.1, gh: 0 }, 'o'], [27, 'ready', 'sine']],
    vel: [[0, 0], [3, 320], [8, 0]],
    hits: [{ f: 8, n: 3, seg: KGE_PE_T, pad: 19, dmg: 48, stun: 20, bstun: 13, kb: [380, 0], stop: 6, h: 'mid', fx: 'kgeSolaHit', sfx: 'kgeSola' }],
    cancel: ['H', 'HU', 'S', 'X'], cw: [8, 20],
  },
  // ================= no ar ↓ =================
  JLD: {
    name: 'Risco no Chão', s: 4, a: 4, r: 10, air: true, landLag: 4,
    anim: [[0, 'kgeFall'], [2, { p: 'kgeArRisco', hF: [20, 0], swa: 220 }, 'o'], [4, { p: 'kgeArRisco', gh: 0.3 }, 'snap'], [8, 'kgeArRisco'], [18, { p: 'kgeFall', gh: 0 }, 'sine']],
    hits: [{ f: 4, n: 4, seg: KGE_BRACO, pad: 17, dmg: 35, stun: 17, kb: [150, -100], akb: [130, 420], stop: 4, h: 'high', fx: 'kgeCut', sfx: 'kgeFio', kgeBlade: true }],
    ev: [[4, 'kgeRiscoFx']],
    cancel: ['JK', 'JH', 'JS', 'JSD'], cw: [4, 14],
  },
  // cravo de aço: reto para baixo, a kunai na frente dos pés
  JHD: {
    name: 'Cravo de Aço', s: 8, a: 12, r: 12, air: true, landLag: 12,
    anim: [[0, 'kgeFall'], [5, { p: 'kgeArAlto', gh: 0.3 }, 'o'], [8, { p: 'kgeArCravo', gh: 0.5 }, 'snap'], [20, 'kgeArCravo'], [32, { p: 'kgeFall', gh: 0 }, 'sine']],
    impulse: [[8, 1300, 0]],
    hits: [{ f: 8, n: 12, seg: KGE_BRACO, pad: 18, dmg: 58, stun: 22, kb: [140, -160], akb: [100, 900], gb: true, stop: 7, h: 'high', fx: 'kgeCutBig', sfx: 'kgeFio', big: 1, kgeBlade: true }],
    ev: [[8, 'kgeRiscoFx']],
  },
  // pisa-sombra: desce de sola, reto
  JKD: {
    name: 'Pisa-Sombra', s: 5, a: 12, r: 10, air: true, landLag: 6,
    anim: [[0, 'kgeFall'], [3, { p: 'kgePisaSombra', fF: [10, -30] }, 'o'], [5, { p: 'kgePisaSombra', gh: 0.4 }, 'snap'], [17, 'kgePisaSombra'], [27, { p: 'kgeFall', gh: 0 }, 'sine']],
    impulse: [[5, 1100, 200]],
    hits: [{ f: 5, n: 12, seg: KGE_PE, pad: 19, dmg: 48, stun: 20, kb: [160, -120], akb: [140, 720], stop: 5, h: 'high', fx: 'kgeSolaHit', sfx: 'kgeSola' }],
  },
  // ================= etapas 2 =================
  LF2: {
    name: 'Segundo Dedo', s: 5, a: 3, r: 12,
    anim: [[0, 'kgeTres'], [3, { p: 'kgeTresW', hip: [0, -58] }, 'o'], [5, { p: 'kgeDedo2', gh: 0.4 }, 'snap'], [8, 'kgeDedo2'], [14, { p: 'kgeDedo2', hip: [12, -56], gh: 0 }, 'o'], [20, 'ready', 'sine']],
    vel: [[0, 0], [2, 260], [5, 100], [7, 0]],
    hits: [{ f: 5, n: 3, seg: KGE_LAMINA, pad: 15, dmg: 38, stun: 19, bstun: 11, kb: [200, 0], stop: 4, h: 'mid', fx: 'kgeCut', sfx: 'kgeFio', kgeBlade: true }],
    ev: [[5, 'kgeRiscoFx']],
  },
  LD2: {
    name: 'Outro Tendão', s: 5, a: 3, r: 12,
    anim: [[0, 'kgeTendao'], [3, 'kgeTendaoW', 'o'], [5, { p: 'kgeTendao2', gh: 0.4 }, 'snap'], [8, 'kgeTendao2'], [14, { p: 'kgeTendaoW', gh: 0 }, 'o'], [20, 'ready', 'sine']],
    vel: [[0, 0], [2, 240], [6, 0]],
    hits: [{ f: 5, n: 3, seg: KGE_BRACO, pad: 15, dmg: 33, stun: 19, bstun: 11, kb: [150, 0], stop: 4, h: 'low', fx: 'kgeCut', sfx: 'kgeFio', kgeBlade: true }],
    ev: [[5, 'kgeVarreFx']],
  },
  // fio que segue: salta atrás do rival lançado e corta no ar
  LU2: {
    name: 'Fio que Segue', s: 5, a: 4, r: 16, landEnds: true, landLag: 6,
    anim: [[0, 'kgeQueixo'], [2, { p: 'kgeAgacha', gh: 0.2 }, 'o'], [4, { p: 'kgeRise', gh: 0.4 }, 'o'], [5, { p: 'kgeSegue', gh: 0.5 }, 'snap'], [9, 'kgeSegue'], [18, { p: 'kgeFall', gh: 0 }, 'sine'], [25, 'kgeFall']],
    script(M, F, O, f) {
      if (f === 3) kgeSalta(F, O, -820, 460);
      if (f >= 3 && f <= 8) kgeChase(F, O, 60, 480);
    },
    hits: [{ f: 5, n: 4, seg: KGE_BRACO, pad: 20, dmg: 40, stun: 24, bstun: 12, kb: [60, -700], akb: [60, -700], stop: 4, h: 'high', fx: 'kgeCut', sfx: 'kgeFio', kgeBlade: true }],
    ev: [[5, 'kgeRiscoFx']],
  },
  LB2: {
    name: 'Volta do Cotovelo', s: 6, a: 3, r: 14,
    anim: [[0, 'kgeCotovelo'], [3, { p: 'kgeCotoveloW', turn: 0.2 }, 'o'], [6, { p: 'kgeVoltaCot', gh: 0.4 }, 'snap'], [9, 'kgeVoltaCot'], [15, { p: 'kgeVoltaCot', gh: 0 }, 'o'], [23, 'ready', 'sine']],
    vel: [[0, 0], [2, 220], [6, 0]],
    hits: [{ f: 6, n: 3, seg: KGE_BRACO, pad: 16, dmg: 38, stun: 20, bstun: 11, kb: [200, 0], stop: 4, h: 'mid', fx: 'kgeCut', sfx: 'kgeReves', kgeBlade: true }],
    ev: [[6, 'kgeRiscoFx']],
  },
  K2: {
    name: 'Sola Dobrada', s: 5, a: 3, r: 13,
    anim: [[0, 'kgeK'], [3, 'kgeKW', 'o'], [5, { p: 'kgeSola2', gh: 0.3 }, 'snap'], [8, 'kgeSola2'], [14, { p: 'kgeKW', gh: 0 }, 'o'], [21, 'ready', 'sine']],
    vel: [[0, 0], [2, 160], [6, 0]],
    hits: [{ f: 5, n: 3, seg: KGE_PE, pad: 18, dmg: 40, stun: 19, bstun: 11, kb: [220, 0], stop: 4, h: 'mid', fx: 'kgeSolaHit', sfx: 'kgeSola' }],
  },
  KF2: {
    name: 'Joelho no Peito', s: 7, a: 4, r: 16,
    anim: [[0, 'kgeJoelho'], [3, { p: 'kgeJoelhoW', hip: [12, -66] }, 'o'], [7, { p: 'kgeJoelho2', gh: 0.4 }, 'snap'], [11, 'kgeJoelho2'], [18, { p: 'kgeJoelhoW', gh: 0 }, 'o'], [27, 'ready', 'sine']],
    vel: [[0, 0], [2, 360], [7, 140], [9, 0]],
    hits: [{ f: 7, n: 4, seg: KGE_PE_Q, pad: 18, dmg: 48, stun: 22, bstun: 12, kb: [300, 0], stop: 5, h: 'mid', fx: 'kgeSolaHit', sfx: 'kgeSola' }],
  },
  KD2: {
    name: 'Rasteira de Volta', s: 6, a: 5, r: 16, tier: 2,
    anim: [[0, 'kgeKD'], [3, { p: 'kgeKDW', turn: 0.15 }, 'o'], [6, { p: 'kgeRasteira2', gh: 0.4 }, 'snap'], [11, 'kgeRasteira2'], [18, { p: 'kgeKDW', turn: 0, gh: 0 }, 'o'], [27, 'ready', 'sine']],
    vel: [[0, 0], [3, 140], [7, 0]],
    hits: [{ f: 6, n: 5, box: [10, -50, 110, 50], dmg: 45, stun: 22, bstun: 12, kb: [150, 0], kd: true, stop: 5, h: 'low', fx: 'kgeSolaHit', sfx: 'kgeSola' }],
    ev: [[6, 'kgeVarreFx']],
  },
  KU2: {
    name: 'Tesoura Alta', s: 6, a: 4, r: 18, landEnds: true, landLag: 6,
    anim: [[0, 'kgeTesoura'], [3, { p: 'kgeTesouraW', hip: [0, -60] }, 'o'], [6, { p: 'kgeTesoura2', gh: 0.4 }, 'snap'], [10, 'kgeTesoura2'], [20, { p: 'kgeFall', gh: 0 }, 'sine'], [28, 'kgeFall']],
    script(M, F, O, f) {
      if (f === 3) kgeSalta(F, O, -760, 420);
      if (f >= 3 && f <= 9) kgeChase(F, O, 50, 440);
    },
    hits: [{ f: 6, n: 4, seg: [KGE_PE, KGE_PE_T], pad: 19, dmg: 45, stun: 24, bstun: 12, kb: [80, -720], akb: [80, -720], stop: 5, h: 'high', fx: 'kgeSolaHit', sfx: 'kgeSola' }],
  },
  KB2: {
    name: 'Calcanhar Cego', s: 7, a: 4, r: 17,
    anim: [[0, 'kgeCoice'], [3, { p: 'kgeCoiceW', turn: 0.3 }, 'o'], [7, { p: 'kgeCalcanhar', gh: 0.4 }, 'snap'], [11, 'kgeCalcanhar'], [19, { p: 'kgeCoiceW', turn: 0.1, gh: 0 }, 'o'], [28, 'ready', 'sine']],
    vel: [[0, 0], [3, 320], [7, 0]],
    hits: [{ f: 7, n: 4, seg: KGE_PE_T, pad: 19, dmg: 50, stun: 22, bstun: 13, kb: [340, 0], stop: 6, h: 'mid', fx: 'kgeSolaHit', sfx: 'kgeSola' }],
  },
});
