// Golpes da Lança da Tempestade (dados). Alcance longo, giro defensivo, investida relâmpago,
// salto com a lança como vara e raio do céu.
'use strict';

// vocabulário de lança da Tempestade (sobrepõe as poses genéricas de mesmo nome da biblioteca do rig)
Object.assign(CHAR_DEFS.storm.poses, stmPoseLib({
  // recolhe: o peso vai para o pé de trás, a mão da frente volta ao peito e a ponta encosta no corpo (mola armada)
  spDraw: { hip: [-18, -70], ln: -12, hd: 4, hF: [-2, 28], hB: [-44, 30], fF: [40, 0], fB: [-50, 0], spear: 1, sa: -4, sg: 128, sb: 78 },
  spDraw2: { hip: [-10, -70], ln: 2, hd: 0, hF: [10, 26], hB: [-32, 34], fF: [42, 0], fB: [-50, 0], spear: 1, sa: -8, sg: 118, sb: 70 },
  // estocada de duas mãos: o conto empurrado até o peito, o tronco deitado na linha da haste, o pé de trás esticado
  spThrust: { hip: [16, -60], ln: 40, hd: -12, hF: [60, -6], hB: [8, 6], fF: [60, 0], fB: [-44, 0], spear: 1, sa: -6, sg: 70, sb: 22 },
  // investida de uma mão: a lança desliza até o conto, o braço de trás vai para trás de contrapeso
  spLunge: { hip: [24, -54], ln: 44, hd: -14, hF: [62, -8], hB: [-46, -20], fF: [78, 0], fB: [-42, 0], spear: 1, sa: -6, sg: 40, sb: -1 },
  spLow: { hip: [-10, -56], ln: 26, hd: -8, hF: [34, 36], hB: [-14, 40], fF: [46, 0], fB: [-52, 0], spear: 1, sa: 8, sg: 110, sb: 40 },
  spLowThrust: { hip: [12, -46], ln: 40, hd: -14, hF: [54, 32], hB: [14, 40], fF: [62, 0], fB: [-54, 0], spear: 1, sa: 12, sg: 70, sb: 18 },
  // varredura rente ao chão: joelho de trás quase no chão
  spSweep: { hip: [-2, -40], ln: 34, hd: -6, hF: [58, 40], hB: [4, 44], fF: [56, 0], fB: [-50, -2], spear: 1, sa: 8, sg: 100, sb: 30 },
  // acima da cabeça, arqueado para trás: a ponta aponta para trás
  spOver: { hip: [-14, -82], ln: -22, hd: -6, hF: [-14, -58], hB: [24, -50], fF: [36, 0], fB: [-50, 0], spear: 1, sa: -170, sg: 90, sb: 50 },
  // a pancada termina com o tronco por cima da lança, que bate no chão à frente
  spSlam: { hip: [14, -56], ln: 44, hd: -10, hF: [56, 18], hB: [16, 30], fF: [64, 0], fB: [-50, 0], spear: 1, sa: 30, sg: 96, sb: 30 },
  spThrustUp: { hip: [8, -62], ln: 16, hd: -24, hF: [50, -24], hB: [4, 4], fF: [52, 0], fB: [-50, 0], spear: 1, sa: -38, sg: 70, sb: 18 },
  // giro na frente do corpo, uma mão no meio da haste
  spTwirl: { hip: [-4, -80], ln: 6, hd: 0, hF: [36, -16], hB: [-34, 6], fF: [34, 0], fB: [-36, 0], spear: 1, sa: 0, sg: 105, sb: -1 },
  // chamar o raio: o braço da frente estica a lança reta ao céu, o joelho da frente sobe (garça), o outro braço abre
  spSky: { hip: [-6, -88], ln: -8, hd: -28, hF: [8, -62], hB: [-46, -22], fF: [24, -40], fB: [-10, 0], spear: 1, sa: -90, sg: 56, sb: -1 },
  spThrowWind: { hip: [-16, -78], ln: -20, hd: -4, hF: [-50, -34], hB: [44, -12], fF: [44, 0], fB: [-50, 0], spear: 1, sa: -10, sg: 110, sb: -1 },
  spThrow: { hip: [22, -70], ln: 32, hd: -6, hF: [62, -20], hB: [-44, 24], fF: [60, 0], fB: [-44, -4], spear: 1, sa: -4, sg: 110, sb: -1 },
  spPoint: { hip: [4, -74], ln: 16, hd: -6, hF: [58, -12], hB: [-36, 22], fF: [48, 0], fB: [-44, 0], spear: 1, sa: -6, sg: 60, sb: -1 },
  spKick: { hip: [-10, -86], ln: -22, hd: 6, hF: [8, 18], hB: [-34, 12], fF: [84, -64], fB: [-10, 0], spear: 1, sa: -110, sg: 100, sb: -1 },
  spDive: { hip: [0, -88], ln: 50, hd: 20, hF: [40, 40], hB: [10, 44], fF: [-30, -20], fB: [-50, -40], spear: 1, sa: 70, sg: 90, sb: 30 },
  spVault: { hip: [0, -88], ln: 30, hd: 0, hF: [30, 30], hB: [20, 40], fF: [-20, -30], fB: [-40, -20], spear: 1, sa: 80, sg: 150, sb: 104 },
  spBlockMid: { hip: [-12, -70], ln: -2, hd: 10, hF: [34, -22], hB: [12, 40], fF: [34, 0], fB: [-52, 0], spear: 1, sa: -70, sg: 140, sb: 56 },
  spGuard: { hip: [-4, -76], ln: 10, hd: 0, hF: [36, 30], hB: [-18, 52], fF: [38, 0], fB: [-46, 0], spear: 1, sa: -24, sg: 95, sb: 35 },
  // corte que sobe: o corpo sobe na ponta do pé atrás da folha
  spUpper: { hip: [10, -74], ln: 8, hd: -16, hF: [50, -32], hB: [-12, 20], fF: [50, 0], fB: [-44, -4], spear: 1, sa: -48, sg: 92, sb: 34 },
  spAirPoke: { hip: [0, -88], ln: 22, hd: 6, hF: [52, 16], hB: [4, 24], fF: [18, -40], fB: [-22, -16], spear: 1, sa: 30, sg: 80, sb: 20 },
  spAirKick: { hip: [0, -88], ln: -18, hd: 4, hF: [8, 6], hB: [-32, 12], fF: [82, -40], fB: [-8, -30], spear: 1, sa: -100, sg: 100, sb: -1 },
  spAirWind: { hip: [0, -88], ln: -14, hd: -6, hF: [-10, -24], hB: [-32, 8], fF: [26, -40], fB: [-12, -20], spear: 1, sa: -40, sg: 100, sb: 40 },
  spAirThrow: { hip: [0, -88], ln: 26, hd: 10, hF: [58, 28], hB: [-40, -14], fF: [22, -36], fB: [-16, -14], spear: 1, sa: 40, sg: 100, sb: -1 },
  spPlant: { hip: [8, -68], ln: 28, hd: -6, hF: [44, 18], hB: [10, 24], fF: [46, 0], fB: [-42, 0], spear: 1, sa: 64, sg: 140, sb: 100 },
  victoryStorm: { hip: [-4, -88], ln: -6, hd: -18, hF: [10, -62], hB: [-44, -10], fF: [22, 0], fB: [-20, 0], spear: 1, sa: -90, sg: 70, sb: -1, zap: 1 },
}));

CHAR_DEFS.storm.anims.intro = {
  k: [
    [0, { p: 'spTwirl', sa: 0, zap: 0.2 }], [12, { sa: 400, hF: [30, -26] }, 'l'], [24, { sa: 800, hF: [34, -18] }, 'l'],
    [36, { sa: 1200 }, 'l'], [46, { p: 'spSky', sa: 1350, zap: 0.8 }, 'o'], [70, { p: 'spSky', zap: 1 }],
    [82, { p: 'spSlam', zap: 1 }, 'snap'], [104, { p: 'spSlam', zap: 0.7 }], [140, { p: 'ready' }, 'sine'],
  ],
  blend: 1,
};
CHAR_DEFS.storm.anims.victory = {
  k: [[0, 'ready'], [10, { p: 'spTwirl', sa: 0 }, 'o'], [22, { sa: 540 }, 'l'], [34, { p: 'victoryStorm', sa: 630 }, 'back'], [90, { p: 'victoryStorm', sa: 630, hd: -20 }]],
  blend: 3,
};

const SP_LINE = ['eF', 'hF', 'tip']; // do cotovelo à ponta da lança

MOVES.storm = {
  L1: {
    name: 'Estocada', s: 7, a: 3, r: 12,
    anim: [[0, 'ready'], [4, { p: 'spDraw', zap: 0.25 }, 'o'], [7, { p: 'spThrust', zap: 0.75, gh: 0.55 }, 'snap'], [10, { p: 'spThrust', hip: [18, -58], ln: 42, zap: 0.5, gh: 0.25 }], [15, { p: 'spThrust', hip: [8, -64], ln: 28, hF: [50, 4], sa: -2, zap: 0.2, gh: 0 }, 'o'], [22, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [5, 180], [8, 0]],
    hits: [{ f: 7, n: 3, seg: SP_LINE, pad: 14, dmg: 38, stun: 18, bstun: 11, kb: [200, 0], stop: 4, h: 'high', fx: 'pierce', sfx: 'L' }],
    cancel: ['L2', 'K', 'HF', 'HU', 'S', 'X'], cw: [7, 17],
  },
  L2: {
    name: 'Corte Ascendente', s: 7, a: 4, r: 14,
    anim: [[0, 'spThrust'], [4, { p: 'spLow', hip: [-12, -50], ln: 34, hF: [30, 40], sa: 40, zap: 0.25 }, 'o'], [7, { p: 'spUpper', zap: 0.8, gh: 0.6 }, 'snap'], [11, { p: 'spUpper', hip: [12, -78], sa: -56, zap: 0.55, gh: 0.3 }], [17, { p: 'spUpper', hip: [6, -78], ln: 0, hF: [40, -46], sa: -78, zap: 0.2, gh: 0 }, 'o'], [25, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [4, 160], [8, 0]],
    hits: [{ f: 7, n: 4, seg: SP_LINE, pad: 16, dmg: 44, stun: 22, bstun: 12, kb: [240, 0], stop: 5, h: 'mid', fx: 'slash', sfx: 'slash' }],
    cancel: ['H', 'HF', 'HU', 'K', 'S', 'X'], cw: [7, 19],
  },
  H: {
    name: 'Golpe do Trovão', s: 15, a: 4, r: 21,
    anim: [[0, 'ready'], [7, { p: 'spOver', hip: [-16, -84], ln: -26, hF: [-10, -66], sa: -176, zap: 0.6 }, 'o'], [10, { p: 'spOver', zap: 1, hip: [-18, -88], ln: -28, hF: [-12, -68], sa: -172 }], [15, { p: 'spSlam', zap: 1, gh: 0.8 }, 'snap'], [19, { p: 'spSlam', hip: [16, -52], ln: 48, gh: 0.5 }], [28, { p: 'spSlam', zap: 0.4, hip: [8, -60], ln: 36, gh: 0 }], [40, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [12, 0], [15, 260], [18, 0]],
    charge: { at: 10, min: 18, max: 45, btn: IN.HEAVY },
    hits: [{
      f: 15, n: 4, seg: SP_LINE, pad: 18, dmg: 88, stun: 24, bstun: 17, kb: [380, 0], stop: 7, h: 'high', fx: 'stormBig', sfx: 'H', g: 34, big: 1,
      ch: { dmg: 125, gbreak: true, kb: [600, -520], stop: 11, g: 100, big: 2, fx: 'stormHuge' },
    }],
    ev: [[15, 'spearSlam']],
    cancel: ['S', 'X'], cw: [15, 28],
  },
  HF: {
    name: 'Investida da Lança', s: 13, a: 5, r: 22,
    anim: [[0, 'ready'], [8, { p: 'spDraw', hip: [-24, -62], ln: -18, zap: 0.35 }, 'o'], [13, { p: 'spLunge', zap: 0.9, gh: 0.85 }, 'snap'], [18, { p: 'spLunge', hip: [28, -52], ln: 46, gh: 0.45 }], [28, { p: 'spLunge', hip: [16, -60], ln: 32, zap: 0.2, gh: 0 }, 'o'], [40, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [9, 0], [11, 820], [17, 520], [21, 0]],
    hits: [{ f: 13, n: 5, seg: SP_LINE, pad: 16, dmg: 86, stun: 26, bstun: 16, kb: [900, -150], stop: 8, wb: true, h: 'mid', fx: 'stormBig', sfx: 'H', big: 1 }],
    cancel: ['S', 'X'], cw: [13, 28],
  },
  HU: {
    name: 'Lança Ascendente', s: 9, a: 4, r: 24,
    anim: [[0, 'ready'], [5, { p: 'spLow', hip: [-12, -46], ln: 40, hF: [30, 40], sa: 40 }, 'o'], [9, { p: 'spThrustUp', zap: 0.8, gh: 0.7 }, 'snap'], [13, { p: 'spThrustUp', gh: 0.35 }], [24, { p: 'spThrustUp', hip: [6, -74], ln: 4, sa: -74, hF: [40, -46], zap: 0.2, gh: 0 }, 'o'], [37, { p: 'ready', gh: 0 }, 'sine']],
    hits: [{ f: 9, n: 4, seg: SP_LINE, pad: 18, dmg: 68, stun: 30, bstun: 14, kb: [80, -1200], stop: 7, h: 'mid', fx: 'storm', sfx: 'H', big: 1, jp: 0 }],
    jc: true, cancel: ['S', 'X'], cw: [9, 26],
  },
  K: {
    name: 'Chute Frontal', s: 8, a: 4, r: 15,
    anim: [[0, 'ready'], [5, { p: 'spKick', hip: [-18, -78], ln: -34, fF: [24, -44] }, 'o'], [8, { p: 'spKick', gh: 0.5 }, 'snap'], [12, { p: 'spKick', gh: 0.25 }], [27, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [6, 100], [9, 0]],
    hits: [{ f: 8, n: 4, seg: ['kF', 'fF'], pad: 20, dmg: 55, stun: 18, bstun: 13, kb: [400, 0], stop: 6, h: 'mid', fx: 'hit', sfx: 'K' }],
    cancel: ['H', 'HF', 'HU', 'S', 'X'], cw: [8, 20],
  },
  KD: {
    name: 'Varredura', s: 10, a: 5, r: 19,
    anim: [[0, 'ready'], [6, { p: 'spLow', hip: [-18, -46], ln: 40, sa: 48 }, 'o'], [10, { p: 'spSweep', zap: 0.45, gh: 0.6 }, 'snap'], [15, { p: 'spSweep', gh: 0.3 }], [24, { p: 'spLow', zap: 0.2, gh: 0 }, 'o'], [34, { p: 'ready', gh: 0 }, 'sine']],
    hits: [{ f: 10, n: 5, seg: SP_LINE, pad: 16, dmg: 58, stun: 20, bstun: 12, kb: [200, 0], kd: true, stop: 6, h: 'low', fx: 'slash', sfx: 'slash' }],
    cancel: ['S', 'X'], cw: [10, 23],
  },
  JL: {
    name: 'Estocada Aérea', s: 6, a: 4, r: 12, air: true, landLag: 5,
    anim: [[0, { p: 'stRise' }], [3, { p: 'spAirPoke', ln: -16, sa: -30, hF: [-8, -14], fF: [8, -56] }, 'o'], [6, { p: 'spAirPoke', zap: 0.65, gh: 0.5 }, 'snap'], [10, { p: 'spAirPoke', gh: 0.25 }], [22, { p: 'stFall', sa: -66, zap: 0.12, gh: 0 }, 'sine']],
    hits: [{ f: 6, n: 4, seg: SP_LINE, pad: 16, dmg: 40, stun: 18, kb: [200, -180], akb: [180, -360], stop: 4, h: 'high', fx: 'pierce', sfx: 'L' }],
    cancel: ['JK', 'JH', 'JS'], cw: [6, 17],
  },
  JK: {
    name: 'Chute Aéreo', s: 6, a: 6, r: 12, air: true, landLag: 6,
    anim: [[0, { p: 'stRise' }], [4, { p: 'tuck', hF: [20, 10] }, 'o'], [6, { p: 'spAirKick', gh: 0.55 }, 'snap'], [12, { p: 'spAirKick', gh: 0.25 }], [24, { p: 'stFall', sa: -66, sb: 30, sbw: 1, gh: 0 }, 'sine']],
    hits: [{ f: 6, n: 6, seg: ['kF', 'fF'], pad: 20, dmg: 52, stun: 20, kb: [320, -120], akb: [280, -340], stop: 5, h: 'high', fx: 'hit', sfx: 'K' }],
    cancel: ['JH', 'JS'], cw: [6, 18],
  },
  JH: {
    name: 'Mergulho do Trovão', s: 10, a: 6, r: 16, air: true, landLag: 10,
    anim: [[0, { p: 'stRise' }], [7, { p: 'spAirWind', ln: -24, sa: -92, hF: [-16, -46], zap: 0.8 }, 'o'], [10, { p: 'spDive', zap: 1, gh: 0.8 }, 'snap'], [16, { p: 'spDive', gh: 0.5 }], [32, { p: 'stFall', sa: -66, zap: 0.12, gh: 0 }, 'sine']],
    hits: [{ f: 10, n: 6, seg: SP_LINE, pad: 18, dmg: 74, stun: 22, kb: [220, -200], akb: [150, 1000], gb: true, stop: 8, h: 'high', fx: 'stormBig', sfx: 'H', big: 1 }],
    cancel: ['JS'], cw: [10, 21],
  },
  JS: {
    name: 'Relâmpago Aéreo', s: 9, a: 2, r: 18, air: true, special: true, landLag: 8,
    anim: [[0, { p: 'stRise' }], [5, { p: 'spAirWind', ln: -24, hF: [-20, -46], sa: -100, zap: 1 }, 'o'], [9, { p: 'spAirThrow', zap: 1 }, 'snap'], [13, 'spAirThrow'], [29, { p: 'stFall', sa: -66, sb: 30, sbw: 1 }, 'sine']],
    proj: [[9, 'boltDown']],
    ev: [[9, 'zapCast']],
  },
  SN: {
    name: 'Giro Defensivo', s: 4, a: 26, r: 14, special: true, multi: true,
    anim: [
      [0, 'ready'], [4, { p: 'spTwirl', sa: 0, zap: 0.6, gh: 0.45 }, 'o'], [10, { sa: 360, hF: [32, -24] }, 'l'], [16, { sa: 720, hF: [30, -14] }, 'l'],
      [22, { sa: 1080, hF: [34, -22] }, 'l'], [28, { sa: 1440, hF: [30, -18] }, 'l'], [31, { sa: 1500, gh: 0.25 }, 'o'], [44, { p: 'ready', zap: 0.12, gh: 0 }, 'sine'],
    ],
    reflect: [4, 30], reflectBox: [-30, -240, 220, 240], pinv: [4, 30],
    hits: [
      { f: 6, n: 3, seg: ['butt', 'tip'], pad: 12, dmg: 20, stun: 14, bstun: 9, kb: [90, 0], stop: 3, h: 'mid', fx: 'storm', sfx: 'L', chip: 3 },
      { f: 12, n: 3, seg: ['butt', 'tip'], pad: 12, dmg: 20, stun: 14, bstun: 9, kb: [90, 0], stop: 3, h: 'mid', fx: 'storm', sfx: 'L', chip: 3 },
      { f: 18, n: 3, seg: ['butt', 'tip'], pad: 12, dmg: 20, stun: 14, bstun: 9, kb: [90, 0], stop: 3, h: 'mid', fx: 'storm', sfx: 'L', chip: 3 },
      { f: 24, n: 4, seg: ['butt', 'tip'], pad: 14, dmg: 30, stun: 22, bstun: 12, kb: [420, -360], stop: 6, h: 'mid', fx: 'stormBig', sfx: 'H', chip: 4, big: 1 },
    ],
    ev: [[4, 'twirlWind']],
  },
  SF: {
    name: 'Investida Relâmpago', s: 9, a: 12, r: 20, special: true, multi: true,
    anim: [[0, 'ready'], [6, { p: 'spDraw', zap: 1, hip: [-26, -56], ln: -24, sa: -8 }, 'o'], [9, { p: 'spLunge', zap: 1, gh: 1 }, 'snap'], [21, { p: 'spLunge', hip: [28, -52], ln: 48, zap: 1, gh: 1 }], [26, { p: 'spLunge', gh: 0.3 }], [41, { p: 'ready', gh: 0, zap: 0.12 }, 'sine']],
    vel: [[0, 0], [8, 0], [9, 1750], [19, 1500], [22, 200], [26, 0]],
    noPush: [9, 24], inv: [7, 15],
    hits: [
      { f: 10, n: 6, box: [-40, -200, 230, 200], dmg: 45, stun: 26, bstun: 14, kb: [80, -280], stop: 5, h: 'mid', fx: 'storm', sfx: 'zapHit', chip: 5 },
      { f: 17, n: 4, box: [-160, -200, 240, 200], dmg: 45, stun: 30, bstun: 14, kb: [300, -700], stop: 6, h: 'mid', fx: 'stormBig', sfx: 'zapHit', chip: 5, big: 1 },
    ],
    ev: [[9, 'lightningDash']],
    cancel: ['X'], cw: [17, 30],
  },
  SU: {
    name: 'Salto da Vara', s: 8, a: 30, r: 16, special: true, landEnds: true, landLag: 14, keepMomentum: true,
    anim: [
      [0, 'ready'], [6, { p: 'spPlant', hip: [-12, -52], ln: 42, hF: [22, 30] }, 'o'], [8, { p: 'spVault' }, 'o'], [20, { p: 'spVault', rot: 40 }], [26, { p: 'spDive', zap: 1, rot: 0 }, 'o'],
      [38, { p: 'spDive', zap: 1 }], [54, 'ready', 'sine'],
    ],
    impulse: [[8, -1180, 480], [26, 1300, 560]],
    hits: [{ f: 26, n: 12, seg: SP_LINE, pad: 22, dmg: 72, stun: 24, bstun: 16, kb: [220, -420], akb: [200, 900], gb: true, stop: 7, h: 'high', fx: 'stormBig', sfx: 'H', big: 1, chip: 8 }],
    onLand(M, F, O) { spawnProjectile(M, F, O, 'stormShock', {}); },
    ev: [[6, 'spearPlant']],
  },
  SD: {
    name: 'Raio do Céu', s: 18, a: 2, r: 22, special: true,
    anim: [[0, 'ready'], [5, { p: 'spLow', hip: [-8, -58], ln: 22, hF: [22, 30], sa: 66, zap: 0.4 }, 'o'], [10, { p: 'spSky', zap: 1 }, 'o'], [18, { p: 'spSky', zap: 1, hd: -32, hip: [-6, -92] }], [24, { p: 'spSky', zap: 0.6 }], [42, 'ready', 'sine']],
    proj: [[18, 'skyStrike']],
    ev: [[10, 'skyCall']],
  },
};

PROJ.skyStrike = {
  life: 44, hits: 1, noClash: true, noReflect: true, limit: 1,
  hit: { dmg: 95, stun: 26, bstun: 16, kb: [120, -820], stop: 8, h: 'high', fx: 'stormHuge', sfx: 'thunder', g: 30, chip: 10, big: 1 },
  init(M, P, F, O) { P.x = clamp(O.x + O.vx * 0.3, -ARENA.half + 40, ARENA.half - 40); P.y = 0; },
  box(P) { return [P.x - 56, -760, 112, 760]; },
  active(P) { return P.t >= 26 && P.t < 34; },
};
PROJ.boltDown = {
  life: 30, hits: 1, w: 56, h: 56,
  hit: { dmg: 50, stun: 18, bstun: 11, kb: [220, -200], akb: [200, 700], stop: 5, h: 'high', fx: 'storm', sfx: 'zapHit', chip: 5 },
  init(M, P, F) { P.x = F.x + F.face * 60; P.y = F.y - 80; P.vx = F.face * 900; P.vy = 900; },
  step(M, P) { P.x += P.vx * DT; P.y += P.vy * DT; if (P.y >= -6) killProj(M, P, 'ground'); },
};
PROJ.stormShock = {
  life: 12, hits: 1, noClash: true, noReflect: true,
  hit: { dmg: 30, stun: 18, bstun: 10, kb: [300, -420], stop: 4, h: 'low', fx: 'storm', sfx: 'zapHit', chip: 3 },
  init(M, P, F) { P.x = F.x + F.face * 60; P.y = 0; },
  box(P) { const r = 60 + P.t * 14; return [P.x - r, -70, r * 2, 70]; },
};

// ---------- supremo: Lança do Trovão ----------
Object.assign(CHAR_DEFS.storm.poses, {
  callSky: { hip: [0, -88], ln: -6, hd: -26, hF: [10, -74], hB: [-38, 16], fF: [26, 0], fB: [-26, 0], spear: 0, zap: 1 },
  grabSpear: { hip: [10, -72], ln: 14, hd: -4, hF: [62, -16], hB: [-30, 26], fF: [52, 0], fB: [-44, 0], spear: 0 },
});

CHAR_DEFS.storm.anims['cine.thunder'] = {
  k: [
    [0, { p: 'spThrow', spear: 0, zap: 0.4 }], [20, { p: 'spThrow', spear: 0 }], [30, { p: 'callSky' }, 'o'], [84, { p: 'callSky', hd: -30 }],
    [92, { p: 'spDraw', spear: 0, zap: 1, gh: 1, hip: [-10, -68] }, 'o'], [100, { p: 'grabSpear', zap: 1, gh: 1 }, 'snap'],
    [102, { p: 'spPoint', spear: 1, zap: 1, gh: 0.5 }], [106, { p: 'spThrust', spear: 1, zap: 1, gh: 0 }, 'snap'],
    [124, { p: 'spThrust', zap: 0.8 }], [150, { p: 'ready', zap: 0.4 }, 'sine'],
  ],
  blend: 2,
};

MOVES.storm.X = {
  name: 'Lança do Trovão', super: true, special: true, freeze: 44,
  s: 56, a: 4, r: 40,
  anim: [
    [0, 'ready'], [8, { p: 'spSky', zap: 1 }, 'o'], [40, { p: 'spSky', zap: 1, hd: -30 }], [48, { p: 'spThrowWind', zap: 1 }, 'o'],
    [56, { p: 'spThrow', zap: 1 }, 'snap'], [57, { p: 'spThrow', spear: 0, zap: 0.3 }], [80, { p: 'spThrow', spear: 0 }],
    [92, { p: 'ready', spear: 0 }, 'sine'], [93, { p: 'ready', spear: 1, zap: 1 }], [100, { p: 'ready', zap: 0.2 }],
  ],
  proj: [[56, 'thunderSpear']],
  ev: [[14, 'skyToSpear'], [93, 'spearReturn']],
};

PROJ.thunderSpear = {
  life: 40, hits: 1, w: 230, h: 46, noReflect: true, noClash: true,
  hit: { dmg: 70, stun: 40, bstun: 26, kb: [320, -220], stop: 10, h: 'mid', fx: 'stormHuge', sfx: 'zapHit', chip: 40, g: 70, big: 2, cine: 'thunderSpear' },
  init(M, P, F) { P.x = F.x + F.face * 120; P.y = F.y - 140; P.vx = F.face * 1650; },
};

CINE.thunderSpear = {
  len: 150, aAnim: 'cine.thunder',
  vAnim: [[0, 'cineHit'], [8, 'cinePinned']],
  setup(M, A, D) {
    const f = A.face, lim = ARENA.half - ARENA.wallPad - 40;
    const vx1 = clamp(D.x + f * 300, -lim, lim);
    const v = [[0, D.x, D.y], [16, vx1, -150, 'o'], [106, vx1, -150]];
    const tx = vx1 - f * 92;
    const a = [[0, A.x, 0], [92, A.x, 0], [100, tx, 0, 'o'], [150, tx, 0]];
    return { a, v };
  },
  events: [
    [16, 'pin'],
    [32, 'skybolt'], [32, 'dmg', { dmg: 30, fx: 'stormBig', sfx: 'zapHit', big: 1 }],
    [50, 'skybolt'], [50, 'dmg', { dmg: 30, fx: 'stormBig', sfx: 'zapHit', big: 1 }],
    [68, 'skybolt'], [68, 'dmg', { dmg: 30, fx: 'stormBig', sfx: 'zapHit', big: 1 }],
    [84, 'charge'], [92, 'dashStorm'], [102, 'ripSpear'],
  ],
  // `impact`: as duas cores do quadro de impacto do Kairos no golpe final (só apresentação)
  final: { f: 106, hit: { dmg: 150, stun: 44, kb: [820, -860], stop: 16, h: 'mid', fx: 'stormHuge', sfx: 'thunder', big: 2 }, impact: { ink: [22, 12, 48], paper: [255, 232, 140] } },
  cam: [[0, 'victim', 1.05], [18, 'victim', 1.0], [80, 'victim', 1.05], [92, 'mid', 1.1], [104, 'victim', 1.45], [130, 'victim', 1.0]],
};
