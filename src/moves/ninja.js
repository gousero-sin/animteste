// Golpes do Ninja da Sombra (dados). Golpes curtíssimos, cadeia de três leves, teleporte,
// clone de sombra, kunais e contra-golpe de substituição.
'use strict';

const NJ_BLADE = ['eF', 'hF', 'swTip'];

// poses dos golpes básicos. Ver a regra da kunai invertida no cabeçalho de fighters/ninja.js
Object.assign(CHAR_DEFS.ninja.poses, njPoses({
  // ---- corte ágil (L1): a mão vai para trás da orelha, o punho soca à frente e a lâmina rasga por baixo dele ----
  nSlash1W: { hip: [-12, -62], ln: 2, hd: 4, hF: [-8, -30], hB: [26, -10], fF: [40, 0], fB: [-48, -3], swa: 150 },
  nSlash1: { hip: [20, -58], ln: 34, hd: -10, hF: [66, -4], hB: [-20, -14], fF: [64, 0], fB: [-50, -2], swa: 48 },
  nSlash1F: { hip: [16, -58], ln: 30, hd: -6, hF: [46, 26], hB: [-24, -10], fF: [62, 0], fB: [-50, -2], swa: 95 },
  // ---- corte duplo (L2): a mão cruza até o quadril de trás e volta num revés na altura do peito, lâmina deitada ----
  nSlash2W: { hip: [6, -60], ln: 26, hd: -2, hF: [-8, 24], hB: [18, -26], fF: [56, 0], fB: [-50, -2], swa: 30 },
  nSlash2: { hip: [20, -60], ln: 24, hd: -6, hF: [60, -8], hB: [-34, 6], fF: [60, 0], fB: [-50, -2], swa: 168 },
  nSlash2F: { hip: [12, -62], ln: 14, hd: -2, hF: [30, -44], hB: [-30, 10], fF: [56, 0], fB: [-48, -2], swa: 200 },
  // ---- chutes: engatilhar do ninja (joelho alto, kunai em guarda) e a volta da perna ----
  nKickW: { hip: [-8, -80], ln: -16, hd: 6, hF: [10, -24], hB: [-30, 10], fF: [26, -56], fB: [-14, -2], swa: 140 },
  nKickF: { hip: [-6, -74], ln: -8, hd: 4, hF: [20, -18], hB: [-28, 14], fF: [30, -34], fB: [-14, -2], swa: 130 },
  // chute giratório (L3): o tronco deita para trás, os braços voam e a canela bate na cabeça
  nRoundhouse: { hip: [-10, -84], ln: -44, hd: 22, hF: [-28, -22], hB: [-6, 32], fF: [88, -78], fB: [-16, -2], swa: 200 },
  // chute rápido (K): de pé, a kunai em guarda alta, o pé empurra o peito
  nQuickKick: { hip: [-8, -82], ln: -22, hd: 8, hF: [18, -34], hB: [-24, -4], fF: [84, -58], fB: [-16, -2], swa: 100 },
  // ---- lâmina sombria (H): mola no chão e mortal cortando ----
  nCoil: { hip: [-14, -42], ln: 46, hd: -14, hF: [-30, 18], hB: [30, 44], fF: [40, 0], fB: [-42, -4], swa: 160 },
  nFlip: { hip: [0, -84], ln: 34, hd: 14, hF: [62, 18], hB: [6, 30], fF: [16, -46], fB: [-4, -38], swa: 64 },
  // ---- passo fantasma (HF): a kunai gira para a frente e ele estoca deitado, o braço de trás em linha ----
  nLunge: { hip: [30, -50], ln: 50, hd: -26, hF: [64, -2], hB: [-56, -6], fF: [80, 0], fB: [-70, -6], swa: -4 },
  // ---- mortal ascendente (HU): chute em pé que vira mortal para trás ----
  nKickUp: { hip: [-4, -86], ln: -22, hd: -8, hF: [6, -28], hB: [-36, 2], fF: [80, -80], fB: [-12, -4], swa: 180 },
  nFlipKick: { hip: [0, -90], ln: -38, hd: -18, hF: [-20, -30], hB: [-40, -6], fF: [42, -150], fB: [-10, -32], swa: 200 },
  // ---- rasteira deslizante (KD): cai para trás com a mão de trás no chão ----
  nDrop: { hip: [-16, -38], ln: 46, hd: -6, hF: [20, 24], hB: [-30, 36], fF: [40, 0], fB: [-44, -4], swa: 120 },
  nSlide: { hip: [-18, -28], ln: -40, hd: 16, hF: [14, -30], hB: [-34, 30], fF: [90, -2], fB: [-8, -4], swa: 150 },
  // ---- no ar ----
  nAirSlashW: { hip: [0, -90], ln: -10, hd: 4, hF: [-14, -34], hB: [30, -6], fF: [14, -56], fB: [-24, -30], swa: 150 },
  nAirSlash: { hip: [0, -88], ln: 30, hd: -6, hF: [64, 8], hB: [-36, -20], fF: [36, -30], fB: [-30, -44], swa: 44 },
  nTuck: { hip: [0, -90], ln: 20, hd: 8, hF: [26, -10], hB: [10, 8], fF: [24, -52], fB: [-2, -44], swa: 120 },
  nAirKick: { hip: [0, -88], ln: -24, hd: 10, hF: [14, -30], hB: [-40, 0], fF: [76, -18], fB: [-14, -48], swa: 110 },
  nDiveKick: { hip: [0, -88], ln: -36, hd: 16, hF: [-24, -40], hB: [-50, -14], fF: [50, 12], fB: [-20, -44], swa: 210 },
  // ---- kunais: a mão de trás puxa do coldre e arremessa de lado; a kunai invertida da frente fica em guarda ----
  nThrowW: { hip: [-14, -64], ln: -6, hd: 4, hF: [26, -30], hB: [-36, 34], fF: [42, 0], fB: [-50, -3], swa: 100 },
  nThrow: { hip: [10, -60], ln: 30, hd: -10, hF: [-20, 10], hB: [64, -12], fF: [56, 0], fB: [-50, -3], swa: 160 },
  nAirThrowW: { hip: [0, -90], ln: -12, hd: 0, hF: [26, -30], hB: [-34, 30], fF: [20, -50], fB: [-14, -30], swa: 100 },
  nAirThrow: { hip: [0, -88], ln: 36, hd: 16, hF: [-14, 20], hB: [56, 30], fF: [26, -40], fB: [-14, -24], swa: 150 },
  // ---- teleporte (SF): agachado na fumaça e o corte de quem sai do chão ----
  nAppearW: { hip: [-6, -48], ln: 30, hd: -6, hF: [-6, -26], hB: [24, -6], fF: [42, 0], fB: [-44, -4], swa: 160 },
  nAppearCut: { hip: [16, -58], ln: 26, hd: -10, hF: [64, -2], hB: [-30, -24], fF: [62, 0], fB: [-50, -3], swa: 50 },
  // ---- corte reverso (SD2): sai de trás do tronco girando o revés ----
  nReverseW: { hip: [0, -56], ln: 30, hd: 0, hF: [-20, 16], hB: [16, -24], fF: [50, 0], fB: [-46, -3], swa: 60 },
  nReverseCut: { hip: [18, -54], ln: 30, hd: -8, hF: [62, -6], hB: [-36, -20], fF: [62, 0], fB: [-54, -3], swa: 160 },
  // ---- ascensão sombria (SU): a kunai vira para cima e ele sobe com o joelho alto ----
  nRise: { hip: [4, -92], ln: -14, hd: -24, hF: [30, -56], hB: [-30, 20], fF: [30, -30], fB: [-16, -4], swa: -82 },
  // largada de corredor do passo fantasma: o corpo dobrado sobre o joelho, a kunai ainda invertida para trás
  nLungeW: { hip: [-18, -50], ln: 44, hd: -24, hF: [-30, 20], hB: [-44, 4], fF: [44, 0], fB: [-56, -6], swa: 176 },
  // zanshin (fim do supremo): baixo, de cabeça baixa, a lâmina estendida depois do corte
  nZanshin: { hip: [10, -44], ln: 30, hd: 16, hF: [62, 10], hB: [-30, -10], fF: [60, 0], fB: [-56, -4], swa: 30 },
}));

// cinemática do supremo: invisível entre os cortes; reaparece de costas para a vítima já com o corte feito (zanshin),
// gira a kunai e embainha, e só então o golpe final acontece
CHAR_DEFS.ninja.anims['cine.shadows'] = {
  k: [[0, { p: 'nLunge', vis: 0 }], [98, { p: 'nZanshin', vis: 0 }], [100, { p: 'nZanshin', vis: 1, gh: 1 }], [106, { p: 'nZanshin', gh: 0, hd: 22 }, 'sine'], [112, { p: 'nSheath', swa: 560 }, 'o'], [150, 'ready', 'sine']],
  blend: 1,
};

MOVES.ninja = {
  L1: {
    name: 'Corte Ágil', s: 4, a: 2, r: 9,
    anim: [[0, 'ready'], [2, 'nSlash1W', 'o'], [4, { p: 'nSlash1', gh: 0.65 }, 'snap'], [6, { p: 'nSlash1', gh: 0.3 }], [10, { p: 'nSlash1F', gh: 0 }, 'o'], [15, 'ready', 'sine']],
    vel: [[0, 0], [2, 240], [5, 0]],
    hits: [{ f: 4, n: 2, seg: NJ_BLADE, pad: 16, dmg: 28, stun: 17, bstun: 10, kb: [150, 0], stop: 3, h: 'high', fx: 'shadow', sfx: 'swish' }],
    cancel: ['L2', 'K', 'HF', 'HU', 'S', 'X'], cw: [4, 12],
  },
  L2: {
    name: 'Corte Duplo', s: 5, a: 3, r: 10,
    anim: [[0, 'nSlash1F'], [3, 'nSlash2W', 'o'], [5, { p: 'nSlash2', gh: 0.7 }, 'snap'], [8, { p: 'nSlash2', gh: 0.3 }], [12, { p: 'nSlash2F', gh: 0 }, 'o'], [18, 'ready', 'sine']],
    vel: [[0, 0], [3, 200], [6, 0]],
    hits: [{ f: 5, n: 3, seg: NJ_BLADE, pad: 16, dmg: 30, stun: 19, bstun: 10, kb: [170, 0], stop: 3, h: 'mid', fx: 'shadow', sfx: 'swish' }],
    cancel: ['L3', 'H', 'HF', 'HU', 'K', 'S', 'X'], cw: [5, 14],
  },
  L3: {
    name: 'Chute Giratório', s: 6, a: 3, r: 13,
    anim: [[0, 'nSlash2F'], [4, 'nKickW', 'o'], [6, { p: 'nRoundhouse', gh: 0.6 }, 'snap'], [9, { p: 'nRoundhouse', gh: 0.2 }], [14, { p: 'nKickF', gh: 0 }, 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [4, 140], [7, 0]],
    hits: [{ f: 6, n: 3, seg: ['kF', 'fF'], pad: 20, dmg: 38, stun: 23, bstun: 12, kb: [300, 0], stop: 5, h: 'high', fx: 'hit', sfx: 'K' }],
    cancel: ['H', 'HF', 'HU', 'S', 'X'], cw: [6, 18],
  },
  H: {
    name: 'Lâmina Sombria', s: 8, a: 5, r: 21, landEnds: true, landLag: 6,
    anim: [[0, 'ready'], [4, 'nCoil', 'o'], [7, { p: 'nFlip', rot: -40 }, 'o'], [11, { p: 'nFlip', rot: 80 }, 'l'], [15, { p: 'nFlip', rot: 220 }, 'l'], [19, { p: 'nTuck', rot: 360 }, 'o'], [26, { p: 'nLandLow', rot: 360 }, 'o'], [34, { p: 'ready', rot: 360 }, 'sine']],
    impulse: [[6, -430, 160]],
    charge: { at: 4, min: 18, max: 45, btn: IN.HEAVY },
    hits: [{
      f: 8, n: 5, seg: NJ_BLADE, pad: 22, dmg: 72, stun: 24, bstun: 16, kb: [420, -220], stop: 7, h: 'high', fx: 'shadowBig', sfx: 'slash', big: 1,
      ch: { dmg: 98, gbreak: true, kb: [560, -480], stop: 10, g: 100, big: 2, fx: 'shadowBig' },
    }],
    cancel: ['S', 'X'], cw: [8, 22],
  },
  HF: {
    name: 'Passo Fantasma', s: 9, a: 5, r: 18,
    anim: [[0, 'ready'], [6, { p: 'nLungeW', gh: 0.5 }, 'o'], [9, { p: 'nLunge', swa: 356, gh: 1 }, 'snap'], [14, { p: 'nLunge', gh: 1 }], [20, { p: 'nLunge', gh: 0.2 }], [26, { p: 'nSlash1F', gh: 0 }, 'o'], [32, 'ready', 'sine']],
    vel: [[0, 0], [7, 0], [8, 1250], [14, 900], [17, 0]],
    noPush: [10, 15],
    hits: [{ f: 9, n: 5, seg: [['hip', 'sh', 'eF', 'hF', 'swTip']], pad: 24, dmg: 64, stun: 26, bstun: 14, kb: [640, -120], wb: true, stop: 7, h: 'mid', fx: 'shadowBig', sfx: 'slash', big: 1 }],
    ev: [[8, 'shadowDash']],
    cancel: ['S', 'X'], cw: [9, 24],
  },
  HU: {
    name: 'Mortal Ascendente', s: 7, a: 5, r: 20, landEnds: true, landLag: 6,
    anim: [[0, 'ready'], [4, 'nCoil', 'o'], [7, { p: 'nKickUp', rot: 0, gh: 0.6 }, 'snap'], [10, { p: 'nFlipKick', rot: -50, gh: 1 }, 'o'], [14, { p: 'nFlipKick', rot: -200, gh: 0.6 }, 'l'], [19, { p: 'nFlipT', rot: -360, gh: 0 }, 'o'], [32, { p: 'nAirReady', rot: -360 }, 'sine']],
    impulse: [[6, -560, -60]],
    hits: [{ f: 7, n: 5, seg: ['kF', 'fF'], pad: 24, dmg: 56, stun: 30, bstun: 13, kb: [60, -1160], stop: 6, h: 'mid', fx: 'shadow', sfx: 'K', big: 1, jp: 0 }],
    jc: true, cancel: ['S', 'X'], cw: [7, 22],
  },
  K: {
    name: 'Chute Rápido', s: 6, a: 3, r: 12,
    anim: [[0, 'ready'], [4, 'nKickW', 'o'], [6, { p: 'nQuickKick', gh: 0.5 }, 'snap'], [9, { p: 'nQuickKick', gh: 0.2 }], [14, { p: 'nKickF', gh: 0 }, 'o'], [21, 'ready', 'sine']],
    vel: [[0, 0], [4, 140], [7, 0]],
    hits: [{ f: 6, n: 3, seg: ['kF', 'fF'], pad: 20, dmg: 40, stun: 18, bstun: 11, kb: [300, 0], stop: 4, h: 'mid', fx: 'hit', sfx: 'K' }],
    cancel: ['H', 'HF', 'HU', 'S', 'X'], cw: [6, 16],
  },
  KD: {
    name: 'Rasteira Deslizante', s: 7, a: 8, r: 16,
    anim: [[0, 'ready'], [5, 'nDrop', 'o'], [7, { p: 'nSlide', gh: 0.6 }, 'snap'], [15, { p: 'nSlide', gh: 0.3 }], [22, { p: 'nLandLow', gh: 0 }, 'o'], [31, 'ready', 'sine']],
    vel: [[0, 0], [6, 0], [7, 860], [15, 480], [18, 0]],
    hits: [{ f: 7, n: 8, seg: ['kF', 'fF'], pad: 18, dmg: 44, stun: 20, bstun: 11, kb: [220, 0], kd: true, stop: 5, h: 'low', fx: 'hit', sfx: 'K' }],
    cancel: ['S', 'X'], cw: [7, 22],
  },
  JL: {
    name: 'Corte Aéreo', s: 4, a: 3, r: 10, air: true, landLag: 4,
    anim: [[0, 'nAirReady'], [2, 'nAirSlashW', 'o'], [4, { p: 'nAirSlash', gh: 0.5 }, 'snap'], [7, 'nAirSlash'], [12, { p: 'nAirSlash', hF: [40, 30], swa: 100, gh: 0 }, 'o'], [17, 'nFall', 'sine']],
    hits: [{ f: 4, n: 3, seg: NJ_BLADE, pad: 18, dmg: 30, stun: 17, kb: [180, -160], akb: [160, -360], stop: 3, h: 'high', fx: 'shadow', sfx: 'swish' }],
    cancel: ['JK', 'JH', 'JS'], cw: [4, 13],
  },
  JK: {
    name: 'Chute Aéreo', s: 5, a: 5, r: 11, air: true, landLag: 5,
    anim: [[0, 'nAirReady'], [3, 'nTuck', 'o'], [5, { p: 'nAirKick', gh: 0.5 }, 'snap'], [10, 'nAirKick'], [15, { p: 'nTuck', gh: 0 }, 'o'], [21, 'nFall', 'sine']],
    hits: [{ f: 5, n: 5, seg: ['kF', 'fF'], pad: 20, dmg: 42, stun: 19, kb: [300, -120], akb: [260, -340], stop: 5, h: 'high', fx: 'hit', sfx: 'K' }],
    cancel: ['JH', 'JS'], cw: [5, 15],
  },
  JH: {
    name: 'Mergulho Sombrio', s: 8, a: 12, r: 12, air: true, landLag: 8,
    anim: [[0, 'nAirReady'], [5, { p: 'nTuck', rot: -20 }, 'o'], [8, { p: 'nDiveKick', rot: 0, gh: 1 }, 'snap'], [20, { p: 'nDiveKick', gh: 0.5 }], [32, { p: 'nFall', gh: 0 }, 'sine']],
    impulse: [[8, 1250, 720]],
    hits: [{ f: 8, n: 12, seg: ['kF', 'fF'], pad: 22, dmg: 58, stun: 22, kb: [260, -240], akb: [200, 900], gb: true, stop: 7, h: 'high', fx: 'shadowBig', sfx: 'K', big: 1 }],
  },
  JS: {
    name: 'Chuva de Kunais', s: 6, a: 2, r: 16, air: true, special: true, landLag: 6,
    anim: [[0, 'nAirReady'], [3, 'nAirThrowW', 'o'], [6, { p: 'nAirThrow', gh: 0.4 }, 'snap'], [12, 'nAirThrow'], [24, 'nFall', 'sine']],
    proj: [[6, 'kunai', { a: 30 }], [6, 'kunai', { a: 45 }], [7, 'kunai', { a: 60 }]],
  },
  SN: {
    name: 'Kunais', s: 9, a: 2, r: 16, special: true,
    anim: [[0, 'ready'], [5, 'nThrowW', 'o'], [9, { p: 'nThrow', gh: 0.4 }, 'snap'], [14, 'nThrow'], [20, { p: 'nThrow', hB: [44, 22], ln: 22, gh: 0 }, 'o'], [27, 'ready', 'sine']],
    proj: [[9, 'kunai', { a: -7 }], [9, 'kunai', { a: 0 }], [10, 'kunai', { a: 7 }]],
  },
  SF: {
    name: 'Teleporte Sombrio', s: 14, a: 4, r: 16, special: true,
    anim: [
      [0, 'ready'], [2, 'nSealLow', 'o'], [4, { p: 'nSealLow', vis: 0 }], [12, { p: 'nAppearW', vis: 0 }], [13, { p: 'nAppearW', vis: 1, gh: 1 }],
      [14, { p: 'nAppearCut', gh: 0.5 }, 'snap'], [18, { p: 'nAppearCut', gh: 0 }], [24, 'nSlash1F', 'o'], [34, 'ready', 'sine'],
    ],
    inv: [3, 13],
    script(M, F, O, f) {
      if (f !== 10) return;
      const lim = ARENA.half - ARENA.wallPad;
      const x0 = F.x, d = O.x - F.x;
      F.x = Math.abs(d) < 460 ? clamp(O.x + sgn(d) * 82, -lim, lim) : clamp(F.x + F.face * 260, -lim, lim);
      F.face = sgn(O.x - F.x) || F.face;
      emit(M, 'teleport', F, { x0, x1: F.x });
    },
    hits: [{ f: 14, n: 4, seg: NJ_BLADE, pad: 20, dmg: 54, stun: 26, bstun: 13, kb: [380, -200], stop: 6, h: 'high', fx: 'shadowBig', sfx: 'slash', big: 1 }],
    cancel: ['X'], cw: [14, 24],
  },
  SB: {
    name: 'Clone de Sombra', s: 10, a: 2, r: 18, special: true,
    anim: [[0, 'ready'], [4, 'nSealX', 'o'], [10, { p: 'nSealX', hip: [2, -62], ln: 14, hd: -4, gh: 1 }, 'snap'], [16, { p: 'nSealX', gh: 0 }], [22, 'nSeal', 'o'], [30, 'ready', 'sine']],
    proj: [[10, 'shadowClone']],
  },
  SD: {
    name: 'Substituição', s: 2, a: 26, r: 12, special: true,
    anim: [[0, 'ready'], [2, 'nSealOne', 'snap'], [16, { p: 'nSealOne', hd: 4 }, 'sine'], [28, 'nSealOne', 'sine'], [40, 'ready', 'sine']],
    counter: [2, 27], counterMove: 'SD2',
  },
  SD2: {
    name: 'Corte Reverso', s: 3, a: 3, r: 18, special: true,
    anim: [[0, { p: 'nReverseW', gh: 1 }], [3, { p: 'nReverseCut', gh: 0.6 }, 'snap'], [6, { p: 'nReverseCut', gh: 0 }], [14, 'nSlash2F', 'o'], [24, 'ready', 'sine']],
    hits: [{ f: 3, n: 3, seg: NJ_BLADE, pad: 22, dmg: 70, stun: 30, bstun: 14, kb: [520, -420], stop: 8, h: 'mid', fx: 'shadowBig', sfx: 'slash', big: 1 }],
    cancel: ['X'], cw: [3, 14],
  },
  SU: {
    name: 'Ascensão Sombria', s: 3, a: 12, r: 18, special: true, multi: true, landEnds: true, landLag: 10,
    anim: [[0, 'nSealLow'], [3, { p: 'nRise', gh: 1 }, 'snap'], [9, { p: 'nRise', rot: -30, gh: 0.6 }], [15, { p: 'nRise', rot: -60, gh: 0 }], [24, { p: 'nFlipT', rot: -200 }, 'o'], [33, { p: 'nFall', rot: -360 }, 'sine']],
    impulse: [[3, -1100, 160]],
    inv: [1, 7],
    hits: [
      { f: 3, n: 5, seg: NJ_BLADE, pad: 22, dmg: 34, stun: 22, bstun: 11, kb: [100, -920], stop: 5, h: 'mid', fx: 'shadow', sfx: 'slash' },
      { f: 9, n: 6, seg: NJ_BLADE, pad: 24, dmg: 40, stun: 26, bstun: 12, kb: [280, -760], akb: [280, -760], stop: 6, h: 'high', fx: 'shadowBig', sfx: 'slash', big: 1 },
    ],
  },
  X: {
    name: 'Mil Sombras', super: true, special: true, freeze: 44,
    s: 50, a: 10, r: 30,
    anim: [
      [0, 'ready'], [6, 'nSealX', 'o'], [16, 'nSeal', 'o'], [26, { p: 'nSealX', hd: 0 }, 'o'], [34, 'nSealLow', 'o'], [42, { p: 'nSealLow', hd: -6 }],
      [46, { p: 'nLunge', vis: 0, gh: 1 }, 'snap'], [60, { p: 'nLunge', vis: 0 }], [62, { p: 'nLunge', vis: 1, gh: 1 }], [76, { p: 'nSlash1F', gh: 0.3 }, 'o'], [90, { p: 'ready', gh: 0 }, 'sine'],
    ],
    vel: [[0, 0], [45, 0], [46, 1500], [58, 1400], [61, 0]],
    noPush: [46, 60],
    hits: [{ f: 50, n: 10, box: [-40, -200, 220, 200], dmg: 40, stun: 40, bstun: 26, kb: [200, -200], stop: 8, h: 'mid', fx: 'shadowBig', sfx: 'slash', chip: 35, g: 60, big: 2, cine: 'thousandShadows' }],
  },
};

PROJ.kunai = {
  life: 40, hits: 1, w: 44, h: 16,
  hit: { dmg: 22, stun: 14, bstun: 8, kb: [140, 0], akb: [120, -200], stop: 3, h: 'high', fx: 'shadow', sfx: 'kunaiHit', chip: 2, g: 6 },
  init(M, P, F, O, o) {
    const a = (o.a || 0) * DEG;
    P.x = F.x + F.face * 60; P.y = F.y - (F.y < 0 ? 90 : 120);
    P.vx = F.face * Math.cos(a) * 1500; P.vy = Math.sin(a) * 1500;
  },
  step(M, P) { P.x += P.vx * DT; P.y += P.vy * DT; if (P.y >= -4) killProj(M, P, 'ground'); },
};

// clone de sombra: corre e golpeia sozinho
PROJ.shadowClone = {
  life: 34, hits: 1, noClash: true, noReflect: true,
  hit: { dmg: 50, stun: 24, bstun: 14, kb: [420, -200], stop: 6, h: 'mid', fx: 'shadowBig', sfx: 'slash', chip: 5, big: 1 },
  init(M, P, F) { P.x = F.x + F.face * 20; P.y = 0; P.vx = F.face * 980; },
  step(M, P) {
    if (P.t > 22) P.vx *= 0.7;
    P.x += P.vx * DT;
  },
  box(P) { return P.face > 0 ? [P.x - 30, -170, 140, 170] : [P.x - 110, -170, 140, 170]; },
  active(P) { return P.t >= 6 && P.t <= 26; },
};

CINE.thousandShadows = {
  len: 150, aAnim: 'cine.shadows',
  vAnim: [[0, 'cineHit'], [10, 'cineHitLoop'], [96, 'cineHit']],
  setup(M, A, D) {
    const f = A.face, lim = ARENA.half - ARENA.wallPad - 60;
    const vx = clamp(D.x, -lim, lim), bx = clamp(vx + f * 110, -lim, lim);
    return {
      a: [[0, A.x, 0], [96, bx, 0], [150, bx, 0]],
      v: [[0, D.x, D.y], [10, vx, -40, 'o'], [96, vx, -60], [110, vx, -60]],
    };
  },
  events: [14, 22, 30, 38, 46, 54, 62, 70].map(f => [f, 'dmg', { dmg: 20, fx: 'shadow', sfx: 'slash' }])
    .concat([14, 22, 30, 38, 46, 54, 62, 70].map(f => [f, 'shadowSlash']))
    .concat([[100, 'shadowAppear'], [112, 'sheath']]),
  final: { f: 116, hit: { dmg: 160, stun: 44, kb: [220, -360], stop: 18, h: 'mid', fx: 'shadowHuge', sfx: 'H', big: 2 } },
  cam: [[0, 'victim', 1.2], [40, 'victim', 1.38], [96, 'victim', 1.15], [108, 'mid', 1.3], [118, 'victim', 1.25]],
};

AI_DATA.ninja = {
  plan: 'rush', counter: 'SD', mid: ['SN', 'SB', 'SF'],
  range: 150, poke: ['L1', 'K', 'KD'], far: ['SN', 'SF'], approach: ['SF', 'HF'], antiAir: ['HU', 'SU'],
  combos: [['L1', 'L2', 'L3', 'H'], ['L1', 'L2', 'L3', 'HU', 'J', 'JL', 'JK', 'JH'], ['L1', 'L2', 'HF'], ['K', 'SF'], ['L1', 'L2', 'L3', 'SB']],
  punish: [['L1', 'L2', 'L3', 'HU', 'J', 'JL', 'JK', 'JH'], ['HF'], ['L1', 'L2', 'L3', 'H']],
};
