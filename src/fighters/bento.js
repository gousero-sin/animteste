// Bento, o Barqueiro das Duas Margens (id bento, prefixo bnt) · Travessia · motor 5.0 — o lutador.
// Aprendeu a remar num canal estreito demais para virar o barco: depois de uma remada longa, o cabo já está nas mãos
// para a volta curta. Velho barqueiro de ombros largos e costas um pouco curvadas de tanto puxar água; chapéu largo de
// palha trançada inclinado, cabelo prateado preso na nuca, casaco impermeável azul (#145772) com punhos laranja
// (#ED793D), calças arregaçadas e pés descalços de convés. O REMO é a arma: madeira clara (#D7A366), pá maciça
// recortada numa ponta, ANEL DE FERRO (#273E45) na outra. Na cintura, a corda com as duas cabaças de flutuação.
// Mecânica (moves/bento.js): REMADA E VOLTA — a ponta à frente (Pá longa e lenta, Cabo curto e rápido) troca no
// primeiro quadro ativo das quatro remadas. Aqui ficam o cadastro, a biblioteca de poses de base (todas em Pá) e a
// conta que inverte a pegada de uma pose (usada pelas variantes de Cabo e pela vista).
// Desenho em draw-bento*.js; efeitos em fx/bento*.js; sons em audio/sfx-bento.js. O cadastro em CHAR_DEFS acontece
// no fim de moves/bento-extra.js. Ficha: docs/travessia/ficha-bento.md.
'use strict';

// limites de membro (pernas: coxa + canela; braços: o alcance do ombro) em unidades de pose
const BNT_LEG_MAX = 90, BNT_ARM_MAX = 64;
function bntFit(p) {
  const q = Object.assign({}, p);
  if (q.hip) {
    let hy = q.hip[1];
    for (const f of ['fF', 'fB']) {
      if (!q[f] || q[f][1] < -2) continue;
      const dx = q[f][0] - q.hip[0], need = q[f][1] - Math.sqrt(Math.max(0, BNT_LEG_MAX * BNT_LEG_MAX - dx * dx));
      if (hy < need) hy = need;
    }
    q.hip = [q.hip[0], hy];
    for (const f of ['fF', 'fB']) {
      if (!q[f]) continue;
      const dx = q[f][0] - q.hip[0], dy = q[f][1] - q.hip[1], d = Math.hypot(dx, dy);
      if (d > BNT_LEG_MAX) q[f] = [q.hip[0] + dx / d * BNT_LEG_MAX, q.hip[1] + dy / d * BNT_LEG_MAX];
    }
  }
  for (const h of ['hF', 'hB']) {
    if (!q[h]) continue;
    const d = Math.hypot(q[h][0], q[h][1]);
    if (d > BNT_ARM_MAX) q[h] = [q[h][0] / d * BNT_ARM_MAX, q[h][1] / d * BNT_ARM_MAX];
  }
  return q;
}
// toda pose declara o remo (ângulo sa, pega da mão da frente sg e da de trás sb, ambas a partir do anel), o brilho
// molhado da pá (glow), o giro (rot), a abertura do casaco (aux) e a visibilidade: nenhum canal vaza de uma pose para
// a seguinte. sb < 0 solta a mão de trás do cabo
const BNT_GRIP = { sa: -24, sg: 56, sb: 14 };
function bntPoses(lib) {
  const out = {};
  for (const k in lib) out[k] = bntFit(Object.assign({ spear: 1, sa: BNT_GRIP.sa, sg: BNT_GRIP.sg, sb: BNT_GRIP.sb, sbw: 1, glow: 0, rot: 0, aux: 0, vis: 1, turn: 0 }, lib[k]));
  return out;
}

// ---------- a inversão da pegada ----------
// Pá: a pá à frente da mão (pega sg a partir do anel); Cabo: o remo girado meia-volta por cima, o anel 20 u à frente da
// mão e a pá atrás. As mãos ficam onde estavam (sb − sg muda de sinal). Na passagem (0 < g < 1) as mãos deslizam pelo
// cabo: a de trás sobe até encostar na da frente com o remo em pé e desce do outro lado.
const BNT_RING_AHEAD = 20, BNT_SUM = BNT_GRIP.sg + BNT_RING_AHEAD;
function bntGripVals(sa, sg, sb, g) {
  if (g <= 0) return [sa, sg, sb];
  const sg2 = lerp(sg, BNT_SUM - sg, g), sb2 = Number.isNaN(sb) || sb < 0 ? sb : sg2 + (sb - sg) * (1 - 2 * g);
  return [sa - 180 * g, sg2, sb2];
}
// a mesma conta num vetor de pose (vista e variantes); b = pegada em que a pose foi feita, G = a que se quer ver
function bntGripArr(P, b, G) {
  if (b === G || !(P[PX.spear] > 0.5)) return P;
  let sa = P[PX.sa], sg = P[PX.sg], sb = P[PX.sb];
  // a inversão completa é a própria inversa: volta a pose de Cabo para Pá antes de aplicar a fração
  if (b > 0.5) [sa, sg, sb] = bntGripVals(sa, sg, sb, 1);
  [sa, sg, sb] = bntGripVals(sa, sg, sb, G);
  P[PX.sa] = sa; P[PX.sg] = sg; P[PX.sb] = sb;
  return P;
}

const BNT_DEF = {
  id: 'bento',
  name: 'Bento, o Barqueiro das Duas Margens',
  short: 'BENTO',
  glyph: '舟',
  engine: 5,
  desc: 'O remo tem duas pontas: a pá longa e lenta e o cabo curto e rápido. As remadas trocam a ponta no instante em que golpeiam, acertando ou não; o giro da Troca de Mão inverte por escolha.',
  stats: {
    hp: 1010, walkF: 235, walkB: 190, run: 555,
    dashV: 900, dashF: 16, dashInv: [2, 8], bdashV: 820, bdashF: 17, bdashInv: [1, 9],
    jumpV: 1300, jump2V: 1100, jumpX: 300, airAccel: 2100, airMax: 330, jumpPre: 4,
    gravity: 3400, fallMax: 1600, maxJumps: 2, weight: 1.06,
    airDashes: 1, airDashV: 820, airDashF: 14, wallJumpX: 580,
  },
  rig: { scale: 1.03, lw: 14, tw: 18, hr: 20, weapon: 'spear', spearLen: 150, staffMass: 0.7 },
  look: {
    accent: '#ED793D', ghost: '#9fd3e6', tint: '#145772', glowRGB: '157,214,235',
    smear: 0.85, smearRGB: '190,226,238',
    bnt: {
      coat: '#145772', coatDeep: '#0b3a4f', coatHi: '#2a7fa1', coatSheen: '#5fb1cf',
      cuff: '#ED793D', cuffDeep: '#b5531f', wood: '#D7A366', woodDeep: '#9c6a3a', woodHi: '#f0c98f', grain: '#7b4e27',
      iron: '#273E45', ironHi: '#5d7c86', straw: '#d9b56b', strawDeep: '#a07d3e', strawHi: '#f1d798', band: '#7a2f1d',
      hair: '#c9ced3', hairDeep: '#8d959c', skin: '#b9825c', skinDeep: '#8a5a3a', skinHi: '#d9a47c',
      pants: '#5c5a4e', pantsDeep: '#3b3a32', rope: '#b99a63', ropeDeep: '#7d6438', gourd: '#c99a45', gourdDeep: '#8e6527', gourdHi: '#e6c27a',
      ink: '#10161a', water: '#9dd6eb', foam: '#eaf7fb', waterDeep: '#2f6f8c',
    },
    // o casaco, a corda e as cabaças são aparelhos próprios (draw-bento-rig.js: abas com física que não esticam e a
    // corda de elos que não estica além de 1,15×)
    cloth: [],
  },
  poses: bntPoses({
    // guarda de barqueiro: base larga de quem fica de pé no convés que balança, joelhos moles, o remo atravessado com a
    // pá à frente e abaixo (como quem mede a água); a mão da frente na altura do umbigo, a de trás perto do quadril
    ready: { hip: [-4, -76], ln: 8, hd: -4, hF: [30, 8], hB: [-4, 24], fF: [36, 0], fB: [-38, 0], sa: -24 },
    guard: { hip: [-8, -72], ln: 2, hd: 4, hF: [28, -14], hB: [-4, 14], fF: [36, 0], fB: [-42, 0], sa: -58 },
    run: { hip: [10, -74], ln: 22, hd: -10, hF: [30, 14], hB: [-14, 4], fF: [30, 0], fB: [-34, -10], sa: -10 },
    bntAlert: { hip: [-8, -70], ln: 12, hd: -6, hF: [34, 6], hB: [-6, 0], fF: [40, 0], fB: [-44, 0], sa: -20 },
    bntGuard: { hip: [-8, -72], ln: 0, hd: 6, hF: [26, -16], hB: [-2, 16], fF: [36, 0], fB: [-44, 0], sa: -62 },
    // ---- locomoção ----
    bntCrouch: { hip: [-2, -52], ln: 20, hd: -6, hF: [32, 20], hB: [-12, 26], fF: [36, 0], fB: [-36, 0], sa: -30 },
    bntRise: { hip: [0, -90], ln: -2, hd: -8, hF: [26, -6], hB: [-20, 10], fF: [16, -26], fB: [-14, -10], sa: -50 },
    bntApex: { hip: [0, -88], ln: 8, hd: 2, hF: [30, 0], hB: [-14, 8], fF: [22, -34], fB: [-12, -24], sa: -36 },
    bntFall: { hip: [0, -88], ln: 4, hd: 4, hF: [32, -10], hB: [-14, -4], fF: [20, -12], fB: [-20, -4], sa: -20 },
    // o segundo pulo: uma remada no ar (o remo sobe à frente, os joelhos encolhem e a pá varre para baixo e para trás)
    bntJ2W: { hip: [0, -92], ln: -8, hd: -10, hF: [30, -34], hB: [6, -24], fF: [26, -48], fB: [-4, -36], sa: -78 },
    bntJ2: { hip: [0, -86], ln: 22, hd: 2, hF: [12, 6], hB: [-22, 14], fF: [24, -50], fB: [0, -40], sa: 128 },
    bntLand: { hip: [2, -54], ln: 22, hd: -4, hF: [36, 20], hB: [-12, 24], fF: [38, 0], fB: [-38, 0], sa: -18 },
    bntBrake: { hip: [-16, -62], ln: -12, hd: 8, hF: [40, 4], hB: [-6, -6], fF: [52, 0], fB: [-24, 0], sa: 0 },
    bntDash: { hip: [14, -66], ln: 30, hd: -14, hF: [36, 18], hB: [-12, 8], fF: [44, 0], fB: [-54, -10], sa: -10 },
    bntHop: { hip: [-14, -82], ln: -12, hd: 6, hF: [26, -4], hB: [-16, 12], fF: [22, -20], fB: [-26, -26], sa: -50 },
    bntAirDash: { hip: [0, -86], ln: 30, hd: -16, hF: [38, 8], hB: [-12, 4], fF: [-6, -34], fB: [-36, -22], sa: -16 },
    bntWall: { hip: [-14, -76], ln: -6, hd: 8, hF: [28, 4], hB: [-12, -10], fF: [12, -34], fB: [-34, -8], sa: -60 },
    bntWallKick: { hip: [8, -84], ln: 30, hd: -12, hF: [30, 10], hB: [-10, 2], fF: [16, -42], fB: [-44, -10], sa: -20 },
    // ---- defesa: o remo em pé na frente do corpo, as duas mãos firmes ----
    bntBlock: { hip: [-10, -70], ln: -2, hd: 8, hF: [24, -20], hB: [4, 18], fF: [34, 0], fB: [-46, 0], sa: -72 },
    bntBlockHit: { hip: [-16, -68], ln: -10, hd: 12, hF: [20, -18], hB: [0, 18], fF: [30, 0], fB: [-50, 0], sa: -80 },
    bntParry: { hip: [-6, -74], ln: 6, hd: 2, hF: [36, -26], hB: [8, 8], fF: [40, 0], fB: [-42, 0], sa: -36, glow: 0.4 },
    // ---- apanhando: o chapéu vai para trás, o remo balança ----
    bntHitHi: { hip: [-10, -78], ln: -20, hd: -26, hF: [26, 6], hB: [-20, 6], fF: [32, 0], fB: [-40, 0], sa: -60 },
    bntHitMid: { hip: [-12, -66], ln: 34, hd: 18, hF: [20, 30], hB: [-6, 34], fF: [30, 0], fB: [-42, 0], sa: 10 },
    bntHitLow: { hip: [-6, -58], ln: 26, hd: -8, hF: [34, 20], hB: [-16, 16], fF: [16, -12], fB: [-42, 0], sa: -4 },
    // ---- cenas ----
    // a vara do barqueiro: o remo cravado atrás, empurrando a balsa (entrada)
    bntPuntPlant: { hip: [8, -80], ln: 18, hd: -8, hF: [-6, -30], hB: [-22, -6], fF: [30, 0], fB: [-34, 0], sa: 116, sg: 40, sb: 2 },
    bntPuntPush: { hip: [24, -74], ln: 30, hd: -10, hF: [-30, 10], hB: [-40, 22], fF: [46, 0], fB: [-26, 0], sa: 104, sg: 40, sb: 2 },
    bntPuntLift: { hip: [4, -84], ln: 4, hd: -4, hF: [10, -40], hB: [-10, -20], fF: [30, 0], fB: [-32, 0], sa: -96 },
    // o remo plantado à frente, a pá no chão, as duas mãos em cima (vitória)
    bntLean: { hip: [-6, -82], ln: 14, hd: -2, hF: [34, 34], hB: [24, 32], fF: [26, 0], fB: [-28, 0], sa: 92, sg: 54, sb: 46 },
    bntHatTip: { hip: [-6, -84], ln: 10, hd: 6, hF: [34, 32], hB: [12, -42], fF: [26, 0], fB: [-28, 0], sa: 92, sg: 54, sb: -1 },
    bntTired: { hip: [-4, -64], ln: 30, hd: 22, hF: [34, 40], hB: [22, 44], fF: [30, 0], fB: [-32, 0], sa: 96, sg: 40, sb: 32 },
  }),
  anims: {
    prejump: { k: [[0, 'ready'], [4, 'bntCrouch', 'o']], blend: 2 },
    jump: { k: [[0, 'bntCrouch'], [4, 'bntRise', 'o'], [14, 'bntApex', 'sine'], [24, 'bntFall', 'sine']], blend: 1 },
    jumpB: { k: [[0, 'bntCrouch'], [4, { p: 'bntRise', ln: -14 }, 'o'], [14, 'bntApex', 'sine'], [24, 'bntFall', 'sine']], blend: 1 },
    jump2: { k: [[0, 'bntApex'], [3, { p: 'bntJ2W', turn: 0.12 }, 'o'], [8, { p: 'bntJ2', turn: 0.55 }, 'sine'], [12, { p: 'bntJ2', turn: 1 }, 'sine'], [13, { p: 'bntJ2', turn: 0 }, 'h'], [24, 'bntFall', 'sine']], blend: 1 },
    jump2b: { k: [[0, 'bntApex'], [3, { p: 'bntJ2W', ln: -14, turn: -0.12 }, 'o'], [8, { p: 'bntJ2', ln: -6, turn: -0.55 }, 'sine'], [12, { p: 'bntJ2', turn: -1 }, 'sine'], [13, { p: 'bntJ2', turn: 0 }, 'h'], [24, 'bntFall', 'sine']], blend: 1 },
    fall: { k: [[0, 'bntFall'], [16, { p: 'bntFall', hd: 8, fB: [-18, 0] }, 'sine']], blend: 5 },
    land: { k: [[0, { p: 'bntLand', sq: 0.88 }], [4, { p: 'bntLand', sq: 1 }, 'o'], [14, 'ready', 'sine']], blend: 1 },
    dash: { k: [[0, 'ready'], [3, { p: 'bntDash', gh: 0.8, aux: 0.4 }, 'o'], [11, { p: 'bntDash', gh: 0.5, aux: 0.3 }], [16, { p: 'ready', gh: 0, aux: 0 }, 'sine']], blend: 1 },
    backdash: { k: [[0, 'ready'], [3, { p: 'bntHop', gh: 0.5, aux: 0.5 }, 'o'], [12, { p: 'bntHop', gh: 0.2, aux: 0.3 }], [17, { p: 'ready', gh: 0, aux: 0 }, 'sine']], blend: 2 },
    airdash: { k: [[0, { p: 'bntAirDash', gh: 1 }], [3, { p: 'bntAirDash', gh: 1, aux: 0.5 }, 'o'], [11, { p: 'bntAirDash', gh: 0.5 }], [15, { p: 'bntFall', gh: 0, aux: 0 }, 'sine']], blend: 1 },
    airdashB: { k: [[0, { p: 'bntHop', gh: 0.8 }], [3, { p: 'bntHop', ln: -26, gh: 0.8 }, 'o'], [11, { p: 'bntHop', gh: 0.4 }], [15, { p: 'bntFall', gh: 0 }, 'sine']], blend: 2 },
    wallSlide: { k: [[0, { p: 'bntWall', sq: 0.95 }], [4, { p: 'bntWall', sq: 1 }, 'o'], [30, { p: 'bntWall', hd: 12 }, 'sine']], blend: 2 },
    wallJump: { k: [[0, 'bntWall'], [2, 'bntWallKick', 'snap'], [8, { p: 'bntFall', ln: 14 }, 'o'], [18, 'bntFall', 'sine']], blend: 1 },
    brake: { k: [[0, { p: 'bntBrake', sq: 0.95 }], [5, { p: 'bntBrake', hip: [-18, -58], sq: 1 }, 'o'], [10, 'bntAlert', 'sine'], [16, 'ready', 'sine']], blend: 2 },
    block: { k: [[0, 'bntGuard'], [4, 'bntBlock', 'o']], blend: 2 },
    blockHit: { k: [[0, 'bntBlockHit'], [4, { p: 'bntBlockHit', hip: [-14, -70] }, 'o'], [10, 'bntBlock', 'sine']], blend: 1, hold: 6 },
    parry: { k: [[0, 'bntGuard'], [2, 'bntParry', 'snap'], [10, { p: 'bntParry', glow: 0 }, 'o'], [16, 'bntGuard', 'sine']], blend: 1 },
    // gestos soltos (camada aditiva sobre a guarda): ajeita a aba do chapéu; bate nas cabaças para ouvir se estão secas;
    // gira o remo na mão sentindo o peso (a pá molhada pinga)
    'fid.bntHat': {
      k: [[0, 'ready'], [10, { p: 'ready', sb: -1, hB: [16, -50], hd: -6 }, 'o'], [18, { p: 'ready', sb: -1, hB: [20, -54], hd: -10 }, 'sine'], [24, { p: 'ready', sb: -1, hB: [18, -50], hd: -2 }, 'sine'], [38, 'ready', 'sine']],
      blend: 3,
    },
    'fid.bntRope': {
      k: [[0, 'ready'], [10, { p: 'ready', sb: -1, hB: [-18, 50], hd: 14, ln: 12 }, 'o'], [16, { p: 'ready', sb: -1, hB: [-14, 54], hd: 16, ln: 13 }, 'snap'], [22, { p: 'ready', sb: -1, hB: [-18, 50], hd: 16, ln: 13 }, 'snap'],
        [28, { p: 'ready', sb: -1, hB: [-14, 54], hd: 14, ln: 12 }, 'snap'], [42, 'ready', 'sine']],
      blend: 3,
    },
    'fid.bntOar': {
      k: [[0, 'ready'], [10, { p: 'ready', hF: [34, 6], hB: [-6, 0], hd: 4 }, 'o'], [20, { p: 'ready', hF: [26, 18], hB: [-14, 8], hd: 6 }, 'sine'], [30, { p: 'ready', hF: [34, 8], hB: [-6, 2], hd: 2 }, 'sine'], [44, 'ready', 'sine']],
      blend: 3,
    },
    hitHigh: { k: [[0, { p: 'bntHitHi', hd: -12 }], [3, 'bntHitHi', 'o'], [9, { p: 'bntHitHi', hd: -18 }], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    hitMid: { k: [[0, { p: 'bntHitMid', ln: 20 }], [3, 'bntHitMid', 'o'], [9, { p: 'bntHitMid', hd: 12 }], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    hitLow: { k: [[0, 'bntHitLow'], [3, { p: 'bntHitLow', hip: [-8, -52], ln: 32 }, 'o'], [9, 'bntHitLow'], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    // entrada: chega empurrando a balsa com o remo como vara (duas varadas), tira o remo da água, gira por cima e entra
    // em guarda com a pá pingando
    intro: {
      k: [
        [0, { p: 'bntPuntPlant', aux: 0.2 }], [18, { p: 'bntPuntPush', aux: 0.5 }, 'sine'], [30, { p: 'bntPuntPlant', aux: 0.3 }, 'sine'], [48, { p: 'bntPuntPush', aux: 0.5 }, 'sine'],
        [62, { p: 'bntPuntPlant', hip: [6, -84], aux: 0.2 }, 'sine'], [78, { p: 'bntPuntLift', glow: 1, aux: 0.6 }, 'o'], [92, { p: 'bntPuntLift', sa: -150, glow: 1, aux: 0.8 }, 'sine'],
        [104, { p: 'bntAlert', sa: -330, glow: 0.8, aux: 0.4 }, 'o'], [118, { p: 'bntAlert', sa: -344, glow: 0.4, aux: 0 }, 'sine'], [140, { p: 'ready', sa: -344, glow: 0 }, 'sine'],
      ],
      blend: 1,
    },
    // vitória: planta o remo à frente com a pá no chão, apoia as duas mãos e tira o chapéu ao rival
    victory: {
      k: [[0, 'ready'], [12, { p: 'bntPuntLift', aux: 0.4 }, 'o'], [26, { p: 'bntLean', sq: 0.97 }, 'snap'], [34, { p: 'bntLean', sq: 1 }, 'o'], [60, 'bntHatTip', 'sine'],
        [86, { p: 'bntHatTip', hd: 12 }, 'sine'], [112, 'bntLean', 'sine'], [140, { p: 'bntLean', hd: -4 }, 'sine']],
      blend: 4,
    },
    timeLose: { k: [[0, 'ready'], [26, 'bntTired', 'sine'], [80, { p: 'bntTired', hd: 28 }, 'sine']], blend: 4 },
  },
};

// parado: o convés imaginário balança e ele acompanha — o quadril oscila de um pé para o outro bem devagar, os
// ombros respondem atrasados e a cabeça corrige o prumo
BNT_DEF.look.idleFn = (out, t) => {
  out[PX['hip.0']] += Math.sin(t * 0.9) * 1.4;
  out[PX.ln] += Math.sin(t * 0.9 - 0.7) * 1.2;
  out[PX.hd] -= Math.sin(t * 0.9 - 1.3) * 1.4;
  out[PX['hip.1']] += Math.sin(t * 1.8) * 0.7;
  out[PX['hF.1']] += Math.sin(t * 1.8 + 0.5) * 1.0;
};
