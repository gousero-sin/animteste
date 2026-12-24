// Golpes da Vívia (dados) — direções do leve e do chute, aéreos de ↓, a etapa 2 de cada sequência e o combo neutro
// (Ciranda dos Galhos). Os combos de direção ficam em vivia-combos.js.
'use strict';

Object.assign(VIV_DEF.poses, vivPoses({
  // → leve: passo longo e os dedos juntos estocam
  vivStepW: { hip: [-6, -80], ln: 4, hd: -2, hF: [16, -10], hB: [10, 6], fF: [40, 0], fB: [-40, 0] },
  vivStep: { hip: [22, -70], ln: 24, hd: -10, hF: [64, -14], hB: [-20, 12], fF: [70, 0], fB: [-36, -6], aux: 0.8 },
  vivStep2: { hip: [18, -72], ln: 20, hd: -8, hF: [10, 10], hB: [60, -6], fF: [66, 0], fB: [-36, -4], aux: 0.8 },
  vivStepEnd: { hip: [14, -74], ln: 14, hd: -6, hF: [40, -4], hB: [10, 10], fF: [62, 0], fB: [-36, 0] },
  // ↓ leve: agachada, a palma rente ao chão
  vivLowW: { hip: [-4, -52], ln: 26, hd: -4, hF: [24, 16], hB: [-8, 24], fF: [40, 0], fB: [-40, 0] },
  vivLow: { hip: [6, -48], ln: 32, hd: -8, hF: [64, 26], hB: [-16, 22], fF: [52, 0], fB: [-40, 0], aux: 0.8 },
  vivLow2: { hip: [8, -48], ln: 32, hd: -8, hF: [-10, 24], hB: [62, 26], fF: [52, 0], fB: [-40, 0], aux: 0.8 },
  // ↑ leve: a palma sobe em arco
  vivRiseW: { hip: [-4, -66], ln: 16, hd: -2, hF: [22, 24], hB: [8, 14], fF: [38, 0], fB: [-40, 0] },
  vivRise1: { hip: [8, -86], ln: 2, hd: -16, hF: [44, -50], hB: [-14, 10], fF: [44, 0], fB: [-36, -4], aux: 0.8 },
  vivRise2: { hip: [8, -86], ln: 2, hd: -16, hF: [-10, 8], hB: [40, -52], fF: [44, 0], fB: [-36, -4], aux: 0.8 },
  // ← leve: o corpo recua e a cabeça joga a ramagem para a frente (e de volta)
  vivWhipW: { hip: [-14, -80], ln: -10, hd: 10, hF: [20, -20], hB: [-20, 0], fF: [26, 0], fB: [-52, 0] },
  vivWhip: { hip: [-18, -80], ln: 16, hd: -16, hF: [36, -10], hB: [-28, 6], fF: [24, 0], fB: [-56, 0], aux: 1 },
  vivWhip2: { hip: [-10, -80], ln: -14, hd: 14, hF: [30, -16], hB: [-20, 4], fF: [30, 0], fB: [-50, 0], aux: 1 },
  // → chute: o salto curto e a sola; o joelho que avança
  vivHopKickW: { hip: [-6, -84], ln: -4, hd: -2, hF: [30, -18], hB: [-20, 4], fF: [14, -34], fB: [-28, -6] },
  vivSoleKick: { hip: [10, -92], ln: -18, hd: 0, hF: [24, -24], hB: [-30, -4], fF: [86, -40], fB: [-20, -22], aux: 0.8 },
  vivKnee: { hip: [16, -86], ln: 4, hd: -6, hF: [28, -20], hB: [-28, 0], fF: [46, -56], fB: [-30, 0], aux: 0.6 },
  // ↑ chute: o pé sobe (lança); o outro pé em seguida
  vivUpKickW: { hip: [-4, -74], ln: 10, hd: -2, hF: [24, -8], hB: [-24, 6], fF: [30, 0], fB: [-36, 0] },
  vivUpKick: { hip: [0, -90], ln: -24, hd: 4, hF: [20, -24], hB: [-36, -10], fF: [40, -170], fB: [-24, 0], aux: 1 },
  vivUpKick2: { hip: [4, -92], ln: -20, hd: 2, hF: [26, -20], hB: [-30, -10], fF: [10, -10], fB: [44, -166], aux: 1 },
  // ← chute: gira e o calcanhar entra de costas
  vivBackKickW: { hip: [-6, -80], ln: 14, hd: 8, hF: [20, -6], hB: [-12, 10], fF: [30, 0], fB: [-30, 0] },
  vivBackKick: { hip: [-4, -84], ln: -34, hd: 16, hF: [-10, -16], hB: [-30, 0], fF: [26, 0], fB: [88, -60], aux: 0.8 },
  vivBackKick2: { hip: [-2, -84], ln: -30, hd: 14, hF: [-14, -10], hB: [-26, 4], fF: [86, -56], fB: [-20, 0], aux: 0.8 },
  // chute ×2 e ↓ chute ×2: o calcanhar de trás; a outra perna varre
  vivHeel: { hip: [8, -84], ln: -18, hd: 4, hF: [26, -18], hB: [-34, -2], fF: [-20, 0], fB: [84, -54], aux: 0.8 },
  vivSweep2: { hip: [4, -34], ln: 34, hd: -10, hF: [30, 30], hB: [-20, 18], fF: [-30, 0], fB: [96, -4], aux: 0.8 },
  // no ar ↓: os dedos cravam; o carvalho cai reto; o pisão
  vivAirSpikeW: { hip: [0, -92], ln: -6, hd: 6, hF: [20, -40], hB: [-20, -10], fF: [20, -36], fB: [-12, -22] },
  vivAirSpike: { hip: [0, -88], ln: 30, hd: -8, hF: [30, 50], hB: [-24, 10], fF: [22, -40], fB: [-14, -24], aux: 1 },
  vivOakFall: { hip: [0, -88], ln: 0, hd: 4, hF: [12, 26], hB: [8, 28], fF: [8, 0], fB: [-8, 0], glow: 0.6 },
  vivStompAirW: { hip: [0, -94], ln: 0, hd: -2, hF: [24, -30], hB: [-26, -20], fF: [14, -46], fB: [-14, -30] },
  vivStompAir: { hip: [0, -92], ln: 8, hd: -4, hF: [26, -26], hB: [-28, -16], fF: [20, -2], fB: [-14, -40], aux: 0.8 },
  // a ciranda: as duas mãos em roda e a cabeça que gira a ramagem
  vivSpinL: { hip: [6, -80], ln: 8, hd: -14, hF: [44, -30], hB: [-30, -20], fF: [44, 0], fB: [-38, 0], aux: 1 },
  vivSpinR: { hip: [8, -80], ln: 4, hd: 12, hF: [-26, -24], hB: [46, -26], fF: [44, 0], fB: [-38, 0], aux: 1 },
  vivFlowerPalm: { hip: [18, -74], ln: 20, hd: -10, hF: [64, -22], hB: [52, -8], fF: [62, 0], fB: [-38, -4], glow: 1, aux: 1 },
}));

Object.assign(MOVES.vivia, {
  // ================= direções do leve =================
  LF: {
    name: 'Ramo Estendido', s: 7, a: 3, r: 13,
    anim: [[0, 'ready'], [3, { p: 'vivStepW' }, 'o'], [7, { p: 'vivStep' }, 'snap'], [10, 'vivStep'], [14, { p: 'vivStepEnd' }, 'o'], [23, 'ready', 'sine']],
    vel: [[0, 0], [3, 620], [8, 160], [11, 0]],
    hits: [{ f: 7, n: 3, seg: VIV_ARM_F, pad: 18, dmg: 36, stun: 19, bstun: 11, kb: [240, 0], stop: 5, h: 'mid', fx: 'vivLeaf', sfx: 'vivSnap' }],
    ev: [[7, 'vivPalmFx']],
    cancel: ['K', 'HF', 'HU', 'S', 'X'], cw: [7, 17],
  },
  LD: {
    name: 'Raiz Rasteira', s: 6, a: 3, r: 14,
    anim: [[0, 'ready'], [3, 'vivLowW', 'o'], [6, { p: 'vivLow' }, 'snap'], [9, 'vivLow'], [14, 'vivLowW', 'o'], [23, 'ready', 'sine']],
    vel: [[0, 0], [2, 220], [6, 0]],
    hits: [{ f: 6, n: 3, seg: VIV_ARM_F, pad: 20, dmg: 32, stun: 19, bstun: 11, kb: [160, 0], stop: 5, h: 'low', fx: 'vivLeaf', sfx: 'vivSnap' }],
    ev: [[6, 'vivSweepFx']],
    cancel: ['K', 'KD', 'HU', 'S', 'X'], cw: [6, 16],
  },
  LU: {
    name: 'Folha que Sobe', s: 6, a: 4, r: 15,
    anim: [[0, 'ready'], [3, 'vivRiseW', 'o'], [6, { p: 'vivRise1' }, 'snap'], [10, 'vivRise1'], [15, { p: 'vivRiseW' }, 'o'], [25, 'ready', 'sine']],
    vel: [[0, 0], [2, 200], [6, 0]],
    hits: [{ f: 6, n: 4, seg: VIV_ARM_F, pad: 22, dmg: 34, stun: 22, bstun: 11, kb: [120, -380], akb: [120, -460], stop: 5, h: 'mid', fx: 'vivLeaf', sfx: 'vivSnap' }],
    ev: [[6, 'vivPalmFx']],
    cancel: ['HU', 'K', 'S', 'X'], cw: [6, 18],
  },
  // a trança: ela recua meio passo e a ramagem do cabelo chicoteia à frente
  LB: {
    name: 'Trança Chicote', s: 6, a: 4, r: 15,
    anim: [[0, 'ready'], [3, { p: 'vivWhipW' }, 'o'], [6, { p: 'vivWhip' }, 'snap'], [10, 'vivWhip'], [15, { p: 'vivWhipW' }, 'o'], [25, 'ready', 'sine']],
    vel: [[0, 0], [2, -260], [6, 0]],
    hits: [{ f: 6, n: 4, box: VIV_HAIR_BOX, dmg: 34, stun: 20, bstun: 11, kb: [260, 0], stop: 5, h: 'high', fx: 'vivVine', sfx: 'vivWhip' }],
    ev: [[5, 'vivHairFx']],
    cancel: ['K', 'HF', 'HU', 'S', 'X'], cw: [6, 18],
  },
  // ================= direções do chute =================
  KF: {
    name: 'Passo de Semente', s: 9, a: 4, r: 16,
    anim: [[0, 'ready'], [4, { p: 'vivHopKickW' }, 'o'], [9, { p: 'vivSoleKick' }, 'snap'], [13, 'vivSoleKick'], [19, { p: 'vivKickEnd' }, 'o'], [29, 'ready', 'sine']],
    vel: [[0, 0], [3, 520], [10, 120], [13, 0]],
    hits: [{ f: 9, n: 4, seg: VIV_LEG_HIP, pad: 22, dmg: 54, stun: 21, bstun: 13, kb: [460, 0], stop: 6, h: 'mid', fx: 'vivLeaf', sfx: 'vivThud' }],
    ev: [[9, 'vivKickFx']],
    cancel: ['H', 'HU', 'S', 'X'], cw: [9, 21],
  },
  KU: {
    name: 'Broto que Lança', s: 9, a: 5, r: 20,
    anim: [[0, 'ready'], [4, 'vivUpKickW', 'o'], [9, { p: 'vivUpKick' }, 'snap'], [14, 'vivUpKick'], [21, { p: 'vivKickEnd' }, 'o'], [34, 'ready', 'sine']],
    vel: [[0, 0], [3, 200], [9, 0]],
    hits: [{ f: 9, n: 5, seg: VIV_LEG_HIP, pad: 24, dmg: 54, stun: 32, bstun: 13, kb: [80, -980], akb: [80, -940], stop: 7, h: 'mid', fx: 'vivBloom', sfx: 'vivThud', jp: 0 }],
    ev: [[9, 'vivKickFx']],
    jc: true, cancel: ['S', 'X'], cw: [9, 25],
  },
  KB: {
    name: 'Coice do Ipê', s: 10, a: 5, r: 18,
    anim: [[0, 'ready'], [5, { p: 'vivBackKickW' }, 'o'], [10, { p: 'vivBackKick' }, 'snap'], [15, 'vivBackKick'], [22, { p: 'vivBackKickW' }, 'o'], [33, 'ready', 'sine']],
    vel: [[0, 0], [4, 280], [10, 60], [13, 0]],
    hits: [{ f: 10, n: 5, seg: VIV_HEEL_HIP, pad: 24, dmg: 56, stun: 22, bstun: 14, kb: [560, 0], stop: 7, h: 'mid', fx: 'vivBark', sfx: 'vivWood', big: 1 }],
    ev: [[10, 'vivKickFx']],
    cancel: ['S', 'X'], cw: [10, 24],
  },
  // ================= aéreos de ↓ =================
  JLD: {
    name: 'Espinho Descendente', s: 5, a: 4, r: 12, air: true, landLag: 5,
    anim: [[0, 'vivFall'], [3, 'vivAirSpikeW', 'o'], [5, { p: 'vivAirSpike' }, 'snap'], [9, 'vivAirSpike'], [21, { p: 'vivFall' }, 'sine']],
    hits: [{ f: 5, n: 4, seg: VIV_ARM_F, pad: 22, dmg: 34, stun: 18, kb: [160, 200], akb: [140, 380], stop: 5, h: 'high', fx: 'vivThorn', sfx: 'vivSnap' }],
    ev: [[5, 'vivPalmFx']],
    cancel: ['JK', 'JH', 'JS'], cw: [5, 16],
  },
  // a queda do carvalho: cai reto, dura como tronco; no chão o tremor
  JHD: {
    name: 'Queda do Carvalho', s: 10, a: 20, r: 18, air: true, landLag: 12,
    anim: [[0, 'vivFall'], [5, { p: 'vivAirFruitW' }, 'o'], [10, { p: 'vivOakFall' }, 'snap'], [30, 'vivOakFall'], [48, { p: 'vivLand' }, 'sine']],
    impulse: [[10, 1500, 0]],
    hits: [{ f: 10, n: 20, seg: [['hip', 'kF', 'fF'], ['hip', 'kB', 'fB']], pad: 26, dmg: 72, stun: 26, kb: [260, 300], akb: [220, 480], gb: true, stop: 9, h: 'high', fx: 'vivBark', sfx: 'vivWood', big: 1 }],
    ev: [[10, 'vivDiveFx']],
    cancel: [], cw: [10, 30],
  },
  JKD: {
    name: 'Pisão de Semente', s: 6, a: 14, r: 10, air: true, landLag: 6,
    anim: [[0, 'vivFall'], [3, 'vivStompAirW', 'o'], [6, { p: 'vivStompAir' }, 'snap'], [20, 'vivStompAir'], [30, { p: 'vivFall' }, 'sine']],
    impulse: [[6, 700, 0]],
    hits: [{ f: 6, n: 14, seg: VIV_LEG, pad: 22, dmg: 46, stun: 20, kb: [140, 260], akb: [120, 420], stop: 6, h: 'high', fx: 'vivLeaf', sfx: 'vivThud' }],
    hitBounce: [120, 760],
    ev: [[6, 'vivKickFx']],
    cancel: ['JS'], cw: [6, 20],
  },

  // ================= etapa 2 de cada sequência =================
  LF2: {
    name: 'Galho de Arrasto', s: 6, a: 3, r: 15,
    anim: [[0, 'vivStep'], [2, { p: 'vivStepW', hB: [20, -10] }, 'o'], [6, { p: 'vivStep2' }, 'snap'], [9, { p: 'vivStep2' }], [15, { p: 'vivStepEnd' }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 600], [7, 220], [10, 0]],
    hits: [{ f: 6, n: 3, seg: VIV_ARM_B, pad: 20, dmg: 32, stun: 21, bstun: 11, kb: [200, 0], stop: 5, h: 'mid', fx: 'vivLeaf', sfx: 'vivSnap' }],
    ev: [[6, 'vivPalmFx']],
  },
  LD2: {
    name: 'Capim Cortante', s: 6, a: 3, r: 15,
    anim: [[0, 'vivLow'], [3, { p: 'vivLowW' }, 'o'], [6, { p: 'vivLow2' }, 'snap'], [9, 'vivLow2'], [15, { p: 'vivLowW' }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 300], [7, 0]],
    hits: [{ f: 6, n: 3, seg: VIV_ARM_B, pad: 22, dmg: 30, stun: 21, bstun: 11, kb: [140, 0], stop: 5, h: 'low', fx: 'vivLeaf', sfx: 'vivSnap' }],
    ev: [[6, 'vivSweepFx']],
  },
  LU2: {
    name: 'Folha Dupla', s: 6, a: 4, r: 16,
    anim: [[0, 'vivRise1'], [3, { p: 'vivRiseW' }, 'o'], [6, { p: 'vivRise2' }, 'snap'], [10, 'vivRise2'], [16, { p: 'vivRiseW' }, 'o'], [26, 'ready', 'sine']],
    vel: [[0, 0], [2, 220], [7, 0]],
    hits: [{ f: 6, n: 4, seg: VIV_ARM_B, pad: 22, dmg: 32, stun: 23, bstun: 11, kb: [100, -420], akb: [100, -480], stop: 5, h: 'mid', fx: 'vivLeaf', sfx: 'vivSnap' }],
    ev: [[6, 'vivPalmFx']],
  },
  LB2: {
    name: 'Trança de Volta', s: 6, a: 4, r: 16,
    anim: [[0, 'vivWhip'], [3, { p: 'vivWhipW' }, 'o'], [6, { p: 'vivWhip2' }, 'snap'], [10, 'vivWhip2'], [16, { p: 'vivWhipW' }, 'o'], [26, 'ready', 'sine']],
    vel: [[0, 0], [2, 120], [6, 0]],
    hits: [{ f: 6, n: 4, box: VIV_HAIR_BOX, dmg: 30, stun: 21, bstun: 11, kb: [220, 0], stop: 5, h: 'high', fx: 'vivVine', sfx: 'vivWhip' }],
    ev: [[5, 'vivHairFx']],
  },
  K2: {
    name: 'Raiz Dupla', s: 6, a: 4, r: 15,
    anim: [[0, 'vivKick'], [3, { p: 'vivKickW' }, 'o'], [6, { p: 'vivHeel' }, 'snap'], [10, 'vivHeel'], [16, { p: 'vivKickEnd' }, 'o'], [25, 'ready', 'sine']],
    vel: [[0, 0], [2, 300], [7, 0]],
    hits: [{ f: 6, n: 4, seg: VIV_HEEL_HIP, pad: 22, dmg: 40, stun: 21, bstun: 12, kb: [300, 0], stop: 6, h: 'mid', fx: 'vivLeaf', sfx: 'vivThud' }],
    ev: [[6, 'vivKickFx']],
  },
  KF2: {
    name: 'Joelho de Tronco', s: 7, a: 4, r: 16,
    anim: [[0, 'vivSoleKick'], [3, { p: 'vivHopKickW' }, 'o'], [7, { p: 'vivKnee' }, 'snap'], [11, 'vivKnee'], [17, { p: 'vivKickEnd' }, 'o'], [27, 'ready', 'sine']],
    vel: [[0, 0], [2, 520], [8, 120], [11, 0]],
    hits: [{ f: 7, n: 4, seg: [VIV_KNEE], pad: 26, dmg: 40, stun: 22, bstun: 12, kb: [320, 0], stop: 6, h: 'mid', fx: 'vivBark', sfx: 'vivThud' }],
    ev: [[7, 'vivKickFx']],
  },
  KD2: {
    name: 'Segunda Rasteira', s: 7, a: 5, r: 16,
    anim: [[0, 'vivSweep'], [3, { p: 'vivSweepW' }, 'o'], [7, { p: 'vivSweep2' }, 'snap'], [12, 'vivSweep2'], [18, { p: 'vivSweepW' }, 'o'], [28, 'ready', 'sine']],
    vel: [[0, 0], [2, 220], [7, 0]],
    hits: [{ f: 7, n: 5, seg: [['kB', 'fB']], pad: 22, dmg: 38, stun: 22, bstun: 12, kb: [160, 0], stop: 6, h: 'low', fx: 'vivLeaf', sfx: 'vivRustle' }],
    ev: [[7, 'vivSweepFx']],
  },
  KU2: {
    name: 'Broto Dobrado', s: 7, a: 5, r: 18,
    anim: [[0, 'vivUpKick'], [3, { p: 'vivUpKickW' }, 'o'], [7, { p: 'vivUpKick2' }, 'snap'], [12, 'vivUpKick2'], [19, { p: 'vivKickEnd' }, 'o'], [30, 'ready', 'sine']],
    vel: [[0, 0], [2, 160], [7, 0]],
    hits: [{ f: 7, n: 5, seg: VIV_HEEL_HIP, pad: 24, dmg: 40, stun: 30, bstun: 12, kb: [60, -760], akb: [60, -760], stop: 6, h: 'mid', fx: 'vivLeaf', sfx: 'vivThud' }],
    ev: [[7, 'vivKickFx']],
  },
  KB2: {
    name: 'Ipê Duplo', s: 7, a: 4, r: 16,
    anim: [[0, 'vivBackKick'], [3, { p: 'vivBackKickW' }, 'o'], [7, { p: 'vivBackKick2' }, 'snap'], [11, 'vivBackKick2'], [17, { p: 'vivBackKickW' }, 'o'], [27, 'ready', 'sine']],
    vel: [[0, 0], [2, 220], [7, 0]],
    hits: [{ f: 7, n: 4, seg: VIV_LEG_HIP, pad: 24, dmg: 40, stun: 22, bstun: 12, kb: [360, 0], stop: 6, h: 'mid', fx: 'vivBark', sfx: 'vivThud' }],
    ev: [[7, 'vivKickFx']],
  },

  // ================= combo neutro =================
  // ciranda dos galhos: duas palmas, a ramagem do cabelo dá a volta duas vezes no rival e a palma final abre a flor
  LC: {
    name: 'Ciranda dos Galhos', s: 3, a: 30, r: 24, multi: true,
    anim: [
      [0, 'vivCross'], [1, { p: 'vivPalmW' }, 'o'], [3, { p: 'vivPalm' }, 'snap'], [6, { p: 'vivCrossW' }, 'o'], [10, { p: 'vivCross' }, 'snap'],
      [13, { p: 'vivSpinR' }, 'o'], [16, { p: 'vivSpinL' }, 'snap'], [19, { p: 'vivSpinR' }, 'o'], [22, { p: 'vivSpinL' }, 'snap'],
      [26, { p: 'vivShoveW' }, 'o'], [30, { p: 'vivFlowerPalm' }, 'snap'], [36, 'vivFlowerPalm'], [44, { p: 'vivPalmEnd' }, 'o'], [57, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 260], [12, 120], [14, 0], [28, 0], [30, 380], [34, 0]],
    hits: [
      { f: 3, n: 3, box: VIV_BOX, dmg: 20, stun: 30, bstun: 10, kb: [40, 0], stop: 4, h: 'mid', fx: 'vivLeaf', sfx: 'vivSnap' },
      { f: 10, n: 3, box: VIV_BOX, dmg: 20, stun: 30, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'vivLeaf', sfx: 'vivSnap' },
      { f: 16, n: 3, box: VIV_BOX, dmg: 22, stun: 30, bstun: 10, kb: [0, 0], stop: 4, h: 'high', fx: 'vivVine', sfx: 'vivWhip' },
      { f: 22, n: 3, box: VIV_BOX, dmg: 22, stun: 30, bstun: 10, kb: [0, 0], stop: 4, h: 'high', fx: 'vivVine', sfx: 'vivWhip' },
      { f: 30, n: 4, box: VIV_BOX_FIN, dmg: 40, stun: 34, bstun: 16, kb: [880, -320], akb: [880, -340], wb: true, stop: 10, h: 'mid', fx: 'vivBloom', sfx: 'vivRustle', big: 2 },
    ],
    noPush: [4, 29],
    ev: [[3, 'vivPalmFx'], [10, 'vivPalmFx'], [15, 'vivHairFx'], [21, 'vivHairFx'], [30, 'vivBloomFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, vivFoe(O), 80, 520);
      if (!vivCanHold(F, O)) return;
      if (f >= 4 && f <= 29) { vivPin(M, F, O, f, 4, 29, 'hitMid'); vivCarryAhead(F, O, 80, 0.4); }
    },
    cancel: ['X'], cw: [34, 50],
  },
});
