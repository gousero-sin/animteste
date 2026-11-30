// Mestre das Horas — golpes por direção, aéreos de ↓ e o combo neutro. Cada corte pára na hora do nome:
//   → leve  Minuto Adiantado (um passo e a ponta um minuto depois das três) · ↑ leve Uma em Ponto (lança curto) ·
//   ↓ leve  Sete e Meia (a ponta desce atrás da mão e engancha baixo) · ← leve Nove Horas (a ponta fica às nove e
//   quem bate é o contrapeso) · → chute Passo de Balancim · ↑ chute Joelho de Mola (lança) · ← chute Coice de Catraca ·
//   no ar ↓: Seis no Ar, Ponteiro Cravado, Peso do Contrapeso (quica) · leve ×3 Mola Solta (combo fluido neutro).
'use strict';

Object.assign(HRS_DEF.poses, hrsPoses({
  // minuto adiantado: um passo curto e a ponta pára um minuto depois das três (alcance perto de 220, como os cutucões)
  hrsMinW: { hip: [-4, -82], ln: 2, hd: 8, hF: [22, -34], hB: [-22, 28], fF: [30, 0], fB: [-34, 0], sa: -44, sg: 58, glow: 0.2 },
  hrsMin: { hip: [12, -77], ln: 16, hd: 4, hF: [56, -4], hB: [-28, 26], fF: [56, 0], fB: [-44, 0], sa: 6, sg: 62, glow: 0.5 },
  // uma em ponto: a ponta sai de baixo e pára à uma
  hrsOneW: { hip: [-4, -66], ln: 14, hd: 8, hF: [34, 6], hB: [-20, 30], fF: [36, 0], fB: [-38, 0], sa: 44, sg: 96, glow: 0.2 },
  hrsOne: { hip: [10, -84], ln: -2, hd: -2, hF: [50, -24], hB: [-24, 26], fF: [40, 0], fB: [-30, 0], sa: -60, sg: 58, glow: 0.6 },
  // sete e meia: agachado, a mão vai longe e baixa; a ponta desce para trás da mão e engancha na altura da canela
  hrsLowW: { hip: [0, -64], ln: 16, hd: 8, hF: [40, -8], hB: [-18, 32], fF: [40, 0], fB: [-40, 0], sa: 100, sg: 126, glow: 0.2 },
  hrsLow: { hip: [18, -46], ln: 30, hd: 6, hF: [52, 36], hB: [-16, 34], fF: [60, 0], fB: [-46, 0], sa: 135, sg: 134, glow: 0.5 },
  // nove horas: a ponta aponta para trás e o contrapeso em anel vai à frente
  hrsNineW: { hip: [-6, -80], ln: -4, hd: 10, hF: [4, -10], hB: [-20, 28], fF: [30, 0], fB: [-36, 0], sa: 176, sg: 60, glow: 0.2 },
  hrsNine: { hip: [16, -76], ln: 14, hd: 6, hF: [40, -6], hB: [-26, 26], fF: [54, 0], fB: [-42, 0], sa: 180, sg: 72, glow: 0.5 },
  // passo de balancim: a perna vai e volta como a roda de balanço
  hrsBalW: { hip: [0, -86], ln: 6, hd: 10, hF: [30, -8], hB: [-20, 28], fF: [-20, -24], fB: [10, 0], sa: -116 },
  hrsBal: { hip: [18, -84], ln: -14, hd: 12, hF: [18, -18], hB: [-30, 20], fF: [92, -40], fB: [-12, 0], sa: -132 },
  // joelho de mola: encolhe como mola e solta para cima
  hrsKneeW: { hip: [-2, -56], ln: 20, hd: 10, hF: [34, 2], hB: [-20, 30], fF: [34, 0], fB: [-34, 0], sa: -110, sg: 104 },
  hrsKnee: { hip: [12, -92], ln: -6, hd: 2, hF: [26, -22], hB: [-26, 20], fF: [44, -52], fB: [-8, -4], sa: -100, sg: 100 },
  // coice de catraca: o tronco deita para a frente e o calcanhar de trás sai reto
  hrsMuleW: { hip: [4, -80], ln: 24, hd: 14, hF: [30, 10], hB: [-8, 30], fF: [10, 0], fB: [30, -30], sa: -76, sg: 104 },
  hrsMule: { hip: [0, -80], ln: -34, hd: 16, hF: [-12, 6], hB: [-36, 14], fF: [-22, 0], fB: [92, -52], sa: -150, sg: 104 },
  // no ar ↓
  hrsAirSixW: { hip: [0, -90], ln: -4, hd: 6, hF: [28, -34], hB: [-22, 8], fF: [22, -38], fB: [-14, -18], sa: 20, sg: 58, glow: 0.2 },
  hrsAirSix: { hip: [0, -88], ln: 12, hd: 12, hF: [40, -4], hB: [-26, -6], fF: [24, -30], fB: [-22, -18], sa: 90, sg: 58, glow: 0.6 },
  hrsAirNailW: { hip: [0, -92], ln: -10, hd: 2, hF: [10, -48], fF: [22, -40], fB: [-16, -22], sa: 60, sg: 120, sb: 18, sbw: 1, glow: 0.4 },
  hrsAirNail: { hip: [0, -86], ln: 20, hd: 10, hF: [44, 16], fF: [26, -34], fB: [-30, -26], sa: 62, sg: 46, sb: 18, sbw: 1, glow: 1 },
  hrsAirStompW: { hip: [0, -90], ln: 4, hd: 10, hF: [30, -26], hB: [-24, 6], fF: [16, -50], fB: [-10, -30], sa: -110, sg: 100 },
  hrsAirStomp: { hip: [0, -92], ln: -8, hd: 16, hF: [30, -30], hB: [-28, -4], fF: [22, 0], fB: [-12, -40], sa: -124, sg: 100 },
  // mola solta: as horas seguidas (três, quatro, cinco) e a volta inteira
  hrsC4: { hip: [16, -74], ln: 18, hd: 4, hF: [58, -12], hB: [-26, 28], fF: [54, 0], fB: [-42, 0], sa: 30, sg: 58, glow: 0.6 },
  hrsC5: { hip: [18, -70], ln: 22, hd: 6, hF: [54, -22], hB: [-24, 30], fF: [58, 0], fB: [-44, 0], sa: 60, sg: 58, glow: 0.7 },
  hrsSpinCut: { hip: [20, -74], ln: 18, hd: 2, hF: [60, -8], hB: [-30, 24], fF: [60, 0], fB: [-44, 0], sa: 0, sg: 52, glow: 1 },
}));

Object.assign(MOVES.chrono, {
  LF: {
    name: 'Minuto Adiantado', s: 6, a: 3, r: 12,
    anim: [[0, 'ready'], [3, { p: 'hrsMinW', gh: 0.2 }, 'o'], [6, { p: 'hrsMin', gh: 0.7 }, 'snap'], [9, 'hrsMin'], [13, { p: 'hrsC3End', gh: 0 }, 'o'], [21, 'ready', 'sine']],
    vel: [[0, 0], [3, 300], [7, 80], [9, 0]],
    hits: [{ f: 6, n: 3, seg: HRS_LINE, pad: 15, dmg: 36, stun: 19, bstun: 11, kb: [230, 0], stop: 4, h: 'mid', fx: 'hrsCut', sfx: 'hrsCut' }],
    ev: [[6, 'hrsArcFx', { a0: -44, a1: 6 }]],
    cancel: ['L2', 'K', 'HF', 'HU', 'S', 'X'], cw: [6, 16],
  },
  // lança curto: a etapa 2 (Duas em Ponto) persegue no ar
  LU: {
    name: 'Uma em Ponto', s: 7, a: 3, r: 15,
    anim: [[0, 'ready'], [4, { p: 'hrsOneW', gh: 0.2 }, 'o'], [7, { p: 'hrsOne', gh: 0.8 }, 'snap'], [10, 'hrsOne'], [16, { p: 'hrsOne', sa: -66, hF: [46, -28] }, 'o'], [25, 'ready', 'sine']],
    vel: [[0, 0], [4, 300], [8, 0]],
    hits: [{ f: 7, n: 3, seg: HRS_LINE, pad: 17, dmg: 36, stun: 26, bstun: 11, kb: [50, -780], stop: 5, h: 'high', fx: 'hrsCut', sfx: 'hrsCut', jp: 0 }],
    ev: [[7, 'hrsArcFx', { a0: 44, a1: -60 }]],
    jc: true, cancel: ['K', 'HU', 'S', 'X'], cw: [7, 19],
  },
  LD: {
    name: 'Sete e Meia', s: 5, a: 2, r: 10,
    anim: [[0, 'ready'], [3, { p: 'hrsLowW', gh: 0.2 }, 'o'], [5, { p: 'hrsLow', gh: 0.6 }, 'snap'], [7, 'hrsLow'], [11, 'hrsLowW', 'o'], [17, 'ready', 'sine']],
    vel: [[0, 0], [2, 420], [6, 0]],
    hits: [{ f: 5, n: 2, seg: ['sh', 'eF', 'hF', 'tip'], pad: 18, dmg: 34, stun: 18, bstun: 10, kb: [170, 0], stop: 4, h: 'low', fx: 'hrsCut', sfx: 'hrsCut' }],
    ev: [[5, 'hrsArcFx', { a0: 100, a1: 135 }]],
    cancel: ['L2', 'K', 'KD', 'S', 'X'], cw: [5, 14],
  },
  // nove horas: a ponta fica atrás; o contrapeso em anel é que bate, como coronha
  LB: {
    name: 'Nove Horas', s: 8, a: 3, r: 14,
    anim: [[0, 'ready'], [4, { p: 'hrsNineW', gh: 0.2 }, 'o'], [8, { p: 'hrsNine', gh: 0.6 }, 'snap'], [11, 'hrsNine'], [16, { p: 'hrsNine', hF: [34, -6], sg: 84 }, 'o'], [25, 'ready', 'sine']],
    vel: [[0, 0], [5, 320], [9, 0]],
    hits: [{ f: 8, n: 3, seg: HRS_BUTT, pad: 17, dmg: 34, stun: 20, bstun: 11, kb: [150, 0], stop: 5, h: 'mid', fx: 'hrsButt', sfx: 'hrsTock' }],
    cancel: ['L2', 'K', 'H', 'S', 'X'], cw: [8, 19],
  },
  KF: {
    name: 'Passo de Balancim', s: 9, a: 3, r: 15,
    anim: [[0, 'ready'], [5, 'hrsBalW', 'o'], [9, { p: 'hrsBal', gh: 0.6 }, 'snap'], [12, 'hrsBal'], [18, { p: 'hrsBalW', gh: 0 }, 'o'], [27, 'ready', 'sine']],
    vel: [[0, 0], [4, 480], [9, 200], [12, 0]],
    hits: [{ f: 9, n: 3, seg: HRS_LEG_HIP, pad: 22, dmg: 56, stun: 20, bstun: 13, kb: [420, 0], stop: 6, h: 'mid', fx: 'hrsButt', sfx: 'hrsTock' }],
    cancel: ['H', 'HF', 'S', 'X'], cw: [9, 21],
  },
  KU: {
    name: 'Joelho de Mola', s: 8, a: 3, r: 18,
    anim: [[0, 'ready'], [5, { p: 'hrsKneeW', sq: 0.92 }, 'o'], [8, { p: 'hrsKnee', gh: 0.7, sq: 1 }, 'snap'], [11, 'hrsKnee'], [20, { p: 'hrsKneeW', gh: 0 }, 'o'], [29, 'ready', 'sine']],
    vel: [[0, 0], [5, 260], [9, 0]],
    hits: [{ f: 8, n: 3, seg: HRS_LEG_HIP, pad: 23, dmg: 52, stun: 30, bstun: 13, kb: [50, -1000], stop: 6, h: 'high', fx: 'hrsButt', sfx: 'hrsSpring', jp: 0 }],
    ev: [[5, 'hrsSpringFx']],
    jc: true, cancel: ['HU', 'S', 'X'], cw: [8, 22],
  },
  KB: {
    name: 'Coice de Catraca', s: 10, a: 3, r: 18,
    anim: [[0, 'ready'], [5, 'hrsMuleW', 'o'], [10, { p: 'hrsMule', gh: 0.7 }, 'snap'], [13, 'hrsMule'], [21, { p: 'hrsMuleW', gh: 0 }, 'o'], [31, 'ready', 'sine']],
    vel: [[0, 0], [6, 300], [10, 0]],
    hits: [{ f: 10, n: 3, seg: HRS_HEEL_HIP, pad: 22, dmg: 56, stun: 22, bstun: 14, kb: [360, 0], stop: 7, h: 'mid', fx: 'hrsButt', sfx: 'hrsRatchet' }],
    ev: [[5, 'hrsRatchetFx']],
    cancel: ['H', 'HF', 'S', 'X'], cw: [10, 24],
  },
  // ---------- no ar ↓ ----------
  JLD: {
    name: 'Seis no Ar', s: 6, a: 3, r: 11, air: true, landLag: 5,
    anim: [[0, 'hrsFall'], [3, 'hrsAirSixW', 'o'], [6, { p: 'hrsAirSix', gh: 0.6 }, 'snap'], [9, 'hrsAirSix'], [20, 'hrsFall', 'sine']],
    hits: [{ f: 6, n: 3, seg: HRS_LINE, pad: 17, dmg: 34, stun: 17, kb: [100, 0], akb: [100, 260], stop: 4, h: 'high', fx: 'hrsCut', sfx: 'hrsCut' }],
    cancel: ['JK', 'JH', 'JS', 'JSD'], cw: [6, 16],
  },
  JHD: {
    name: 'Ponteiro Cravado', s: 10, a: 4, r: 15, air: true, landLag: 9,
    anim: [[0, 'hrsFall'], [5, { p: 'hrsAirNailW', gh: 0.2 }, 'o'], [10, { p: 'hrsAirNail', gh: 1 }, 'snap'], [14, 'hrsAirNail'], [29, 'hrsFall', 'sine']],
    hits: [{ f: 10, n: 4, seg: HRS_LINE, pad: 20, dmg: 60, stun: 22, kb: [200, -140], akb: [140, 860], gb: true, stop: 7, h: 'high', fx: 'hrsCutBig', sfx: 'hrsCutBig', big: 1 }],
    cancel: ['JS', 'JSD'], cw: [10, 22],
  },
  // o peso do contrapeso: a bota cai reta e ele quica no rival
  JKD: {
    name: 'Peso do Contrapeso', s: 8, a: 4, r: 13, air: true, landLag: 6, hitBounce: [180, 720],
    anim: [[0, 'hrsFall'], [4, 'hrsAirStompW', 'o'], [8, { p: 'hrsAirStomp', gh: 0.7 }, 'snap'], [12, 'hrsAirStomp'], [25, 'hrsFall', 'sine']],
    impulse: [[8, 620, 60]],
    hits: [{ f: 8, n: 4, seg: HRS_LEG_HIP, pad: 23, dmg: 46, stun: 20, kb: [160, 0], akb: [120, 500], stop: 6, h: 'high', fx: 'hrsButt', sfx: 'hrsTock' }],
  },
  // ---------- combo fluido neutro ----------
  // mola solta: três cortes em horas seguidas (três, quatro, cinco), cada um mais rápido que o anterior (9, 6 e 4
  // quadros), como mola que desenrola; no fim o ponteiro dá a volta inteira com o corpo junto
  LC: {
    name: 'Mola Solta', s: 3, a: 22, r: 24, multi: true,
    anim: [
      [0, { p: 'hrsC3', turn: 0 }], [1, { p: 'hrsC12', gh: 0.2 }, 'o'], [3, { p: 'hrsC3', gh: 0.7 }, 'snap'], [8, 'hrsC3'], [10, { p: 'hrsC1W', gh: 0.3 }, 'o'], [12, { p: 'hrsC4', gh: 0.8 }, 'snap'], [15, 'hrsC4'],
      [16, { p: 'hrsC1W', gh: 0.4 }, 'o'], [18, { p: 'hrsC5', gh: 0.9 }, 'snap'], [19, { p: 'hrsC5', turn: 0.5, sa: 150 }, 'l'], [20, { p: 'hrsSpinCut', turn: 1, sa: 240 }, 'l'], [21, { p: 'hrsSpinCut', turn: 1.5, sa: 320 }, 'l'],
      [22, { p: 'hrsSpinCut', turn: 2, sa: 360, gh: 1 }, 'l'], [26, { p: 'hrsSpinCut', turn: 2, sa: 372 }], [34, { p: 'hrsC3End', turn: 2, sa: 368, gh: 0 }, 'o'], [49, { p: 'ready', turn: 2 }, 'sine'],
    ],
    vel: [[0, 0], [1, 300], [4, 0], [10, 0], [11, 240], [13, 0], [16, 0], [17, 240], [19, 0], [20, 300], [23, 0]],
    hits: [
      { f: 3, n: 2, seg: HRS_LINE, pad: 16, dmg: 18, stun: 22, bstun: 12, kb: [70, 0], stop: 3, h: 'mid', fx: 'hrsCut', sfx: 'hrsCut' },
      { f: 12, n: 2, seg: HRS_LINE, pad: 17, dmg: 18, stun: 20, bstun: 10, kb: [70, 0], stop: 3, h: 'mid', fx: 'hrsCut', sfx: 'hrsCut' },
      { f: 18, n: 2, seg: HRS_LINE, pad: 18, dmg: 22, stun: 20, bstun: 10, kb: [60, 0], stop: 3, h: 'mid', fx: 'hrsCut', sfx: 'hrsCut' },
      { f: 22, n: 3, box: [0, -190, 200, 170], dmg: 62, stun: 30, bstun: 16, kb: [620, -420], stop: 10, h: 'mid', fx: 'hrsCutBig', sfx: 'hrsSpring', big: 2 },
    ],
    ev: [[3, 'hrsArcFx', { a0: -96, a1: 0 }], [12, 'hrsArcFx', { a0: -64, a1: 30 }], [18, 'hrsArcFx', { a0: -64, a1: 60 }], [20, 'hrsSpringLoose']],
    cancel: ['X'], cw: [25, 42],
  },
});
