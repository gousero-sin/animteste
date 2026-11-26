// 16. Sucateira — MOTOR 3.0. Ferro-velheira forte, de macacão ardósia, avental de couro, luvas enormes e
// mochila de bobinas. A arma é o ÍMÃ-FERRADURA (`rig.weapon: 'magnet'`, arma longa pelos parâmetros
// sa/sg/sb/sbw/spear): cabo longo com listras de perigo e cabeça em U, um polo vermelho e um azul. Pesa muito:
// `staffMass` alto faz o ímã chicotear devagar e chegar com tudo. Em repouso ele descansa no ombro; para bater,
// a mão desce para perto do cabo (`sg` baixo) e o alcance dobra. Um cabo físico liga a mochila ao ímã.
// A mecânica (POLARIDADE) está em moves/scrap.js; o desenho, em draw-scrap.js; os efeitos, em fx/scrap.js.
'use strict';

// toda pose declara o ímã (visível, no ombro) e dobra um pouco os membros (ver chFitLimbs em fighters/chrono.js)
function scPoses(lib) {
  const out = {};
  for (const k in lib) out[k] = chFitLimbs(Object.assign({ spear: 1, sa: -142, sg: 76, sb: 20, sbw: 0, aux: 0 }, lib[k]));
  return out;
}

// quem está grudado no ímã: preso pelo peito, cabeça caída para trás e braços puxados para o metal
Object.assign(GENERIC_ANIMS, {
  scStuck: {
    k: [[0, { hip: [0, -84], ln: -18, hd: -24, hF: [36, -30], hB: [28, -22], fF: [18, -8], fB: [-16, -2] }],
      [5, { hip: [0, -86], ln: 6, hd: 22, hF: [40, 8], hB: [34, 16], fF: [12, -10], fB: [-14, -4] }, 'o'],
      [40, { hip: [0, -88], ln: 10, hd: 28, hF: [38, 14], hB: [30, 22], fF: [8, -6], fB: [-12, -1] }, 'sine']],
    blend: 1,
  },
});

CHAR_DEFS.scrap = {
  id: 'scrap',
  name: 'Sucateira',
  short: 'POLOS',
  glyph: '磁',
  engine: 3,
  desc: 'Motor 3.0: ferro-velheira de ímã gigante. Magnetiza o oponente, inverte os polos para puxá-lo ou arremessá-lo, e a sucata espalhada pelo palco voa junto.',
  stats: {
    hp: 1020, walkF: 246, walkB: 208, run: 590,
    dashV: 960, dashF: 15, dashInv: [2, 8], bdashV: 860, bdashF: 18, bdashInv: [1, 10],
    jumpV: 1300, jump2V: 1020, jumpX: 320, airAccel: 2300, airMax: 340, jumpPre: 4,
    gravity: 3450, fallMax: 1650, maxJumps: 2, weight: 1.12,
    airDashes: 1, airDashV: 920, airDashF: 14, airDashInv: [1, 5], wallJumpX: 600,
  },
  rig: { scale: 1, weapon: 'magnet', spearLen: 172, staffMass: 1.15, lw: 9, tw: 16, hr: 20 },
  look: {
    accent: '#f2b632', ghost: '#ffd98a', tint: '#39505a', glowRGB: '255,214,120',
    pumpArms: false,
    // rastro branco-azulado: é metal cortando o ar, sem a cor do polo
    smear: 1.15, smearRGB: '226,236,250',
    cloth: [
      // as duas pontas da bandana, curtas e duras
      { type: 'strip', bone: ['neck', 'head'], at: 1, cols: 2, rows: 6, w: 9, len: 46, color: '#c8352b', edge: '#7c1c17', line: 'rgba(0,0,0,0.3)', wind: 260, lift: 0.9, grav: 620, layer: 'back', seed: 13 },
      { type: 'strip', bone: ['neck', 'head'], at: 1, cols: 2, rows: 5, w: 7, len: 32, color: '#a82b23', edge: '#7c1c17', line: 'rgba(0,0,0,0.3)', wind: 240, lift: 0.9, grav: 560, layer: 'back', seed: 29 },
      // a estopa suja presa no cinto, atrás
      { type: 'strip', bone: ['hip', 'neck'], at: 0.02, cols: 2, rows: 6, w: 14, len: 42, color: '#8a8270', edge: '#5f5949', line: 'rgba(0,0,0,0.3)', wind: 120, lift: 0.2, grav: 900, layer: 'back', seed: 7 },
    ],
    // paleta: macacão, couro, luvas, botas, metal e os dois polos
    suit: '#39505a', suitHi: '#567482', suitLo: '#25363e', leather: '#5a3a24', leatherHi: '#83593a', leatherLo: '#3a2415',
    glove: '#c9862f', gloveHi: '#e8ad55', gloveLo: '#8c5a1c', cuff: '#2a2a30', boot: '#2b2622', bootHi: '#514842', steel: '#a8b2bc', steelHi: '#e4ebf2', steelLo: '#5c6670',
    skin: '#c98d62', skinLo: '#99643f', hair: '#2f231b', hairHi: '#5a4332', band: '#c8352b', bandLo: '#7c1c17', copper: '#c6763a', copperHi: '#f0ad70', copperLo: '#7c4420',
    hazard: '#f2b632', hazardLo: '#1c1c20', poleA: '#3aa0ff', poleR: '#ff4a3a',
    // medidor e rótulo da polaridade no HUD
    hudLabel(M, F, O) {
      const pol = F.scPol === undefined ? 1 : F.scPol, q = O.scMag || 0;
      const marks = '●'.repeat(q) + '○'.repeat(3 - q);
      return pol > 0 ? { text: `ATRAI ${marks}`, color: '#7cc4ff' } : { text: `REPELE ${marks}`, color: '#ff8a7c' };
    },
  },
  poses: scPoses({
    // guarda: de pé, pesada, o ímã descansando no ombro e a mão de trás fechada junto ao cinto
    ready: { hip: [-2, -82], ln: 4, hd: -2, hF: [30, -2], hB: [-12, 34], fF: [28, 0], fB: [-30, 0] },
    // bloqueio: o cabo atravessado à frente, nas duas mãos, cabeça do ímã no alto
    guard: { hip: [-6, -76], ln: -2, hd: 4, hF: [38, -30], fF: [36, 0], fB: [-38, 0], sa: -68, sg: 110, sb: 52, sbw: 1 },
    // correndo: inclinada, o ímã arrastado baixo para trás
    run: { hip: [8, -78], ln: 22, hd: -8, hF: [-8, 34], hB: [20, -2], fF: [18, 0], fB: [-18, 0], sa: 166, sg: 72 },
    // ---- locomoção ----
    scCrouch: { hip: [-4, -54], ln: 22, hd: 4, hF: [30, 6], hB: [-10, 36], fF: [36, 0], fB: [-36, 0], sa: -132 },
    scRise: { hip: [0, -92], ln: -2, hd: -8, hF: [26, -28], hB: [-24, 0], fF: [20, -30], fB: [-10, -12], sa: -112, sg: 86 },
    scFall: { hip: [0, -90], ln: 6, hd: 4, hF: [34, -8], hB: [-28, 2], fF: [20, -10], fB: [-16, -2], sa: -148, sg: 80 },
    scTuck: { hip: [0, -88], ln: 22, hd: 8, hF: [30, 8], hB: [14, 26], fF: [24, -44], fB: [4, -36], sa: -60, sg: 80 },
    scLand: { hip: [-4, -52], ln: 24, hd: 6, hF: [44, 18], hB: [-20, 34], fF: [40, 0], fB: [-44, 0], sa: 62, sg: 88 },
    // dash: empurrada pelo próprio polo, o ímã à frente puxando o corpo
    scDash: { hip: [12, -72], ln: 24, hd: -8, hF: [48, -6], hB: [-32, 16], fF: [42, -8], fB: [-46, -10], sa: -6, sg: 92 },
    scHop: { hip: [-10, -82], ln: -14, hd: 4, hF: [44, -10], hB: [-12, 14], fF: [28, -14], fB: [-22, -22], sa: 4, sg: 104 },
    scAirDash: { hip: [0, -88], ln: 26, hd: -10, hF: [50, -8], hB: [-38, 10], fF: [18, -30], fB: [-40, -20], sa: -8, sg: 92 },
    scAirDashB: { hip: [0, -88], ln: -18, hd: 8, hF: [46, -6], hB: [8, 10], fF: [30, -18], fB: [-8, -36], sa: 8, sg: 104 },
    scWall: { hip: [-14, -74], ln: -10, hd: 8, hF: [30, -14], hB: [-30, -24], fF: [12, -34], fB: [-34, -8], sa: -120 },
    scWallKick: { hip: [8, -86], ln: 26, hd: -12, hF: [44, -12], hB: [-40, 6], fF: [16, -44], fB: [-44, -10], sa: -24, sg: 90 },
    // entrada: chega arrastando o ímã, ergue e estala os polos
    scDrag: { hip: [4, -76], ln: 20, hd: 0, hF: [-12, 34], hB: [14, 10], fF: [24, 0], fB: [-26, 0], sa: 168, sg: 66 },
    scHeave: { hip: [0, -86], ln: -4, hd: -12, hF: [22, -54], hB: [-12, -46], fF: [28, 0], fB: [-30, 0], sa: -90, sg: 62, sb: 22, sbw: 0, glow: 0.9 },
    scPlant: { hip: [-2, -64], ln: 16, hd: 4, hF: [40, 12], hB: [14, 16], fF: [34, 0], fB: [-38, 0], sa: 86, sg: 110, sb: 66, sbw: 1, glow: 0.6 },
    // vitória: finca o ímã no chão, apoia o cotovelo no cabo e limpa a testa
    scRest: { hip: [-4, -84], ln: 6, hd: -6, hF: [44, -22], hB: [-6, -56], fF: [26, 0], fB: [-30, 0], sa: 84, sg: 146, glow: 0.3 },
    scCheer: { hip: [0, -90], ln: -8, hd: -16, hF: [22, -58], hB: [-20, 18], fF: [20, 0], fB: [-26, 0], sa: -86, sg: 56, glow: 1 },
  }),
  anims: {
    prejump: { k: [[0, 'ready'], [4, 'scCrouch', 'o']], blend: 2 },
    jump: { k: [[0, 'scCrouch'], [4, 'scRise', 'o'], [20, 'scFall', 'sine']], blend: 1 },
    jumpB: { k: [[0, 'scCrouch'], [4, { p: 'scRise', ln: -16 }, 'o'], [20, 'scFall', 'sine']], blend: 1 },
    fall: { k: [[0, 'scFall'], [14, { p: 'scFall', hd: 8, fB: [-18, -4] }, 'sine']], blend: 5 },
    jump2: { k: [[0, { p: 'scTuck', gh: 0.5, rot: 0 }], [6, { p: 'scTuck', gh: 0.5, rot: -170 }, 'o'], [13, { p: 'scRise', gh: 0.2, rot: -360 }, 'sine'], [22, { p: 'scFall', rot: -360 }, 'sine']], blend: 1 },
    jump2b: { k: [[0, { p: 'scTuck', gh: 0.5, rot: 0 }], [6, { p: 'scTuck', gh: 0.5, rot: 170 }, 'o'], [13, { p: 'scRise', gh: 0.2, rot: 360, ln: -14 }, 'sine'], [22, { p: 'scFall', rot: 360 }, 'sine']], blend: 1 },
    land: { k: [[0, { p: 'scLand', sq: 0.9 }], [5, { p: 'scLand', sq: 1 }, 'o'], [15, 'ready', 'sine']], blend: 1 },
    dash: { k: [[0, 'ready'], [2, { p: 'scDash', gh: 1 }, 'o'], [11, { p: 'scDash', gh: 0.7 }], [17, { p: 'ready', gh: 0 }, 'sine']], blend: 1 },
    backdash: { k: [[0, 'ready'], [3, { p: 'scHop', gh: 0.8 }, 'o'], [12, { p: 'scHop', gh: 0.3 }], [19, { p: 'ready', gh: 0 }, 'sine']], blend: 2 },
    airdash: { k: [[0, { p: 'scAirDash', gh: 1 }], [3, { p: 'scAirDash', gh: 1 }, 'o'], [11, { p: 'scAirDash', gh: 0.6 }], [16, { p: 'scFall', gh: 0 }, 'sine']], blend: 1 },
    airdashB: { k: [[0, { p: 'scAirDashB', gh: 0.9 }], [3, { p: 'scAirDashB', gh: 0.9, ln: -24 }, 'o'], [11, { p: 'scAirDashB', gh: 0.5 }], [16, { p: 'scFall', gh: 0 }, 'sine']], blend: 2 },
    wallSlide: { k: [[0, { p: 'scWall', sq: 0.94 }], [4, { p: 'scWall', sq: 1 }, 'o'], [30, { p: 'scWall', hd: 12 }, 'sine']], blend: 2 },
    wallJump: { k: [[0, 'scWall'], [2, 'scWallKick', 'snap'], [7, { p: 'scTuck', rot: -130 }, 'o'], [14, { p: 'scTuck', rot: -320 }], [20, { p: 'scFall', rot: -360 }, 'sine']], blend: 1 },
    brake: { k: [[0, { p: 'skid', hF: [40, 14], hB: [-24, 20], fF: [42, 0], spear: 1, sa: 74, sg: 92 }], [7, {}], [13, 'ready', 'sine']], blend: 3 },
    airRecover: { k: [[0, { p: 'scTuck', rot: 0 }], [12, { p: 'scTuck', rot: -360 }, 'o2'], [20, { p: 'scFall', rot: -360 }, 'sine']], blend: 1 },
    // entrada: arrasta o ímã, finca no chão, ergue com as duas mãos e volta para o ombro
    intro: {
      k: [[0, { p: 'scDrag', hip: [-4, -78] }], [18, { p: 'scDrag', hip: [8, -74] }, 'sine'], [36, { p: 'scDrag', hip: [-2, -78] }, 'sine'], [60, { p: 'scPlant', glow: 0.5 }, 'o'], [80, { p: 'scPlant', glow: 0.9 }], [100, { p: 'scHeave', glow: 1 }, 'o'], [120, { p: 'scHeave', hd: -18 }, 'sine'], [140, { p: 'ready', glow: 0 }, 'sine']],
      blend: 2,
    },
    // vitória: ergue o ímã estalando e depois finca, apoiada no cabo
    victory: {
      k: [[0, 'ready'], [10, { p: 'scCheer', gh: 0.4 }, 'o'], [34, { p: 'scCheer', hd: -22 }, 'sine'], [50, { p: 'scCheer', hF: [26, -52] }, 'sine'], [68, { p: 'scRest', gh: 0 }, 'o'], [130, { p: 'scRest', hd: -2 }, 'sine']],
      blend: 3,
    },
  },
};

// postura viva: respira pesado, o ímã assenta no ombro e o pé de trás ajeita o peso
CHAR_DEFS.scrap.look.idleFn = (out, t) => {
  out[PX['hip.1']] += Math.sin(t * 1.7) * 1.8;
  out[PX.sa] += Math.sin(t * 1.7 + 0.5) * 1.6;
  out[PX['hF.1']] += Math.sin(t * 1.7 + 0.4) * 1.6;
  out[PX['hB.0']] += Math.sin(t * 1.1) * 1.4;
  out[PX.hd] += Math.sin(t * 0.8) * 1.6;
};
