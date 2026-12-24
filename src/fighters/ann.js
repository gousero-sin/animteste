// Ann, a Deusa do Gelo Verdadeiro (MOTOR 5.0, MoveGo), uma das cinco MultiGods: soberana do gelo escuro que não derrete,
// vê por cada cristal do palco. Alta e régia (escala 1,04), com a Coroa de Geada Partida, o véu de contas sobre os olhos,
// a trança prateada por cima do ombro, o vestido negro-azulado de pregas e fenda, manoplas de gelo e mangas-faixa.
// Desliza sobre uma coroa de espinhos vivos. Mecânica em moves/ann*.js (Garra Errante e Emergir, Agulha, Grilhão,
// Fragmentos do MoveGo, Mausoléu); desenho em draw-ann*.js; efeitos em fx/ann*.js; sons em audio/sfx-ann.js.
// Ficha: docs/multigods/ficha-ann.md. O cadastro em CHAR_DEFS fica no fim de moves/ann-extra.js.
'use strict';

// limites de membro (pernas: coxa + canela da pose; braços: o alcance do ombro)
const ANV_LEG_MAX = 89, ANV_ARM_MAX = 64;
function anvFit(p) {
  const q = Object.assign({}, p);
  if (q.hip) {
    let hy = q.hip[1];
    for (const f of ['fF', 'fB']) {
      if (!q[f] || q[f][1] < -2) continue;
      const dx = q[f][0] - q.hip[0], need = q[f][1] - Math.sqrt(Math.max(0, ANV_LEG_MAX * ANV_LEG_MAX - dx * dx));
      if (hy < need) hy = need;
    }
    q.hip = [q.hip[0], hy];
    for (const f of ['fF', 'fB']) {
      if (!q[f]) continue;
      const dx = q[f][0] - q.hip[0], dy = q[f][1] - q.hip[1], d = Math.hypot(dx, dy);
      if (d > ANV_LEG_MAX) q[f] = [q.hip[0] + dx / d * ANV_LEG_MAX, q.hip[1] + dy / d * ANV_LEG_MAX];
    }
  }
  for (const h of ['hF', 'hB']) {
    if (!q[h]) continue;
    const d = Math.hypot(q[h][0], q[h][1]);
    if (d > ANV_ARM_MAX) q[h] = [q[h][0] / d * ANV_ARM_MAX, q[h][1] / d * ANV_ARM_MAX];
  }
  return q;
}
// toda pose declara a luz do gelo (glow), o giro (rot) e as garras conjuradas na mão da frente (aux: 0 mão nua, 1 garra
// inteira): nenhum canal vaza de uma pose para a seguinte
function anvPoses(lib) {
  const out = {};
  for (const k in lib) out[k] = anvFit(Object.assign({ glow: 0, rot: 0, aux: 0 }, lib[k]));
  return out;
}

const ANV_DEF = {
  id: 'ann',
  name: 'Ann, a Deusa do Gelo Verdadeiro',
  short: 'ANN',
  glyph: '霜',
  engine: 5,
  desc: 'Soberana do gelo escuro, que vê por cada cristal: a Garra Errante rasga o chão e, de novo, Ann emerge onde ela estiver. Prende os pés com o Grilhão de Geada, espalha Fragmentos físicos de Gelo Verdadeiro e se fecha no Mausoléu, que os detona em cadeia.',
  stats: {
    hp: 990, walkF: 235, walkB: 205, run: 560,
    dashV: 880, dashF: 16, dashInv: [2, 8], bdashV: 840, bdashF: 17, bdashInv: [1, 9],
    jumpV: 1360, jump2V: 1120, jumpX: 300, airAccel: 2000, airMax: 330, jumpPre: 4,
    gravity: 3400, fallMax: 1600, maxJumps: 2, weight: 1.02,
    airDashes: 1, airDashV: 780, airDashF: 14, wallJumpX: 560,
  },
  rig: { scale: 1.04, lw: 13, tw: 17, hr: 19 },
  look: {
    accent: '#3bb4e8', ghost: '#dff8ff', tint: '#163a5f', glowRGB: '59,180,232',
    smear: 0.75, smearRGB: '120,210,255',
    // Gelo Verdadeiro não sangra: os impactos de qualquer rival soltam estilhaços azuis, e o nocaute não deixa poça
    bloodless: '#4cc9ff',
    anv: {
      deep: '#163a5f', abyss: '#0a192b', facet: '#3bb4e8', edge: '#dff8ff', cyan: '#7fe3ff',
      robe: '#121624', robeHi: '#232a40', robeLo: '#0b0e18', silver: '#9cb3cc', silverHi: '#d6e2ef', silverLo: '#5f7389',
      skin: '#dce4ee', skinLo: '#aebccc', lip: '#5d6f8c', braid: '#b8c6da', braidLo: '#5f6e8c', ink: '#080d16',
    },
    // os panos dela são aparelhos próprios (draw-ann-rig.js: a trança, as duas mangas-faixa e as duas abas da saia
    // fendida, todos de comprimento travado)
    cloth: [
    ],
  },
  poses: anvPoses({
    // a postura da rainha: ereta, o tronco um pouco para trás, a mão da frente erguida com as garras abertas e a de trás
    // baixa, a palma virada para o chão (o gelo sobe dela)
    ready: { hip: [-2, -84], ln: -3, hd: -5, hF: [40, -20], hB: [10, 34], fF: [22, 0], fB: [-24, 0], aux: 0.6 },
    guard: { hip: [-6, -84], ln: 2, hd: 4, hF: [26, -36], hB: [24, -18], fF: [22, 0], fB: [-26, 0], aux: 0.4 },
    run: { hip: [10, -84], ln: 16, hd: -8, hF: [10, 34], hB: [-36, 26], fF: [28, 0], fB: [-30, -4] },
    anvReady: { hip: [-2, -86], ln: -3, hd: -6, hF: [42, -22], hB: [10, 34], fF: [22, 0], fB: [-24, 0], aux: 0.6 },
    anvAlert: { hip: [-6, -82], ln: 4, hd: -2, hF: [44, -30], hB: [26, 4], fF: [24, 0], fB: [-28, 0], glow: 0.35, aux: 1 },
    anvGuard: { hip: [-6, -84], ln: 2, hd: 6, hF: [24, -38], hB: [24, -20], fF: [22, 0], fB: [-26, 0], aux: 0.4 },
    // ---- locomoção ----
    anvCrouch: { hip: [-2, -60], ln: 18, hd: -4, hF: [38, 8], hB: [-6, 34], fF: [28, 0], fB: [-28, 0] },
    anvRise: { hip: [0, -94], ln: -6, hd: -10, hF: [20, -36], hB: [-26, -8], fF: [14, -30], fB: [-10, -12] },
    anvApex: { hip: [0, -92], ln: 4, hd: 0, hF: [34, -14], hB: [-26, 10], fF: [18, -34], fB: [-8, -24] },
    anvFall: { hip: [0, -92], ln: 2, hd: 4, hF: [36, -26], hB: [-30, -18], fF: [16, -14], fB: [-16, -4] },
    anvLand: { hip: [2, -62], ln: 18, hd: -2, hF: [42, 8], hB: [-24, 22], fF: [30, 0], fB: [-30, 0] },
    anvBrake: { hip: [-14, -70], ln: -14, hd: 8, hF: [44, -10], hB: [-30, -14], fF: [40, 0], fB: [-20, 0], glow: 0.3 },
    anvDash: { hip: [16, -80], ln: 20, hd: -10, hF: [20, 30], hB: [-38, 22], fF: [36, 0], fB: [-40, -6], glow: 0.4 },
    anvHop: { hip: [-14, -88], ln: -14, hd: 6, hF: [30, -16], hB: [-22, 8], fF: [16, -18], fB: [-24, -22] },
    anvAirDash: { hip: [0, -90], ln: 28, hd: -14, hF: [20, 26], hB: [-40, 14], fF: [-4, -30], fB: [-32, -20], glow: 0.4 },
    anvWall: { hip: [-14, -78], ln: -8, hd: 8, hF: [30, -4], hB: [-30, -26], fF: [12, -32], fB: [-30, -8] },
    anvWallKick: { hip: [8, -88], ln: 26, hd: -12, hF: [-18, 14], hB: [-38, 2], fF: [16, -40], fB: [-40, -10] },
    // ---- apanhando: a cabeça vai para trás (o véu chacoalha), as mangas sobem ----
    anvHitHi: { hip: [-10, -82], ln: -20, hd: -24, hF: [30, 10], hB: [-36, 4], fF: [24, 0], fB: [-28, 0] },
    anvHitMid: { hip: [-12, -72], ln: 30, hd: 16, hF: [16, 32], hB: [-8, 30], fF: [24, 0], fB: [-30, 0] },
    anvHitLow: { hip: [-6, -64], ln: 24, hd: -8, hF: [38, 10], hB: [-30, 8], fF: [14, -12], fB: [-30, 0] },
    // ---- cenas ----
    // o sarcófago: em pé, os braços cruzados no peito como a rainha sepultada no monólito
    anvTomb: { hip: [0, -92], ln: 0, hd: -2, hF: [10, 18], hB: [14, 14], fF: [8, 0], fB: [-8, 0] },
    anvTombWake: { hip: [0, -92], ln: -2, hd: -10, hF: [16, 10], hB: [16, 8], fF: [8, 0], fB: [-8, 0], glow: 0.5 },
    anvOpen: { hip: [0, -90], ln: -8, hd: -14, hF: [44, -40], hB: [-40, -36], fF: [14, 0], fB: [-14, 0], glow: 1, aux: 1 },
    anvReign: { hip: [0, -90], ln: -6, hd: -12, hF: [26, -58], hB: [-12, 36], fF: [16, 0], fB: [-18, 0], glow: 0.8, aux: 1 },
    anvDisdain: { hip: [-4, -88], ln: -8, hd: -16, hF: [18, 26], hB: [-12, 34], fF: [20, 0], fB: [-22, 0], glow: 0.2 },
    anvKneel: { hip: [6, -46], ln: 30, hd: 16, hF: [36, 40], hB: [18, 46], fF: [30, 0], fB: [-34, 0] },
  }),
  anims: {
    prejump: { k: [[0, 'ready'], [4, 'anvCrouch', 'o']], blend: 2 },
    jump: { k: [[0, 'anvCrouch'], [4, { p: 'anvRise', gh: 0.2 }, 'o'], [22, { p: 'anvFall', gh: 0 }, 'sine']], blend: 1 },
    jumpB: { k: [[0, 'anvCrouch'], [4, { p: 'anvRise', ln: -16 }, 'o'], [22, 'anvFall', 'sine']], blend: 1 },
    fall: { k: [[0, 'anvFall'], [14, { p: 'anvFall', hd: 8, fB: [-14, 0] }, 'sine']], blend: 5 },
    // pouso: o gelo brota sob os pés e amortece (o perfil soma pouco peso: ela pousa como quem desce de um trono)
    land: { k: [[0, { p: 'anvLand', sq: 0.9 }], [4, { p: 'anvLand', sq: 1 }, 'o'], [12, 'ready', 'sine']], blend: 1 },
    dash: { k: [[0, 'ready'], [3, { p: 'anvDash', gh: 0.8 }, 'o'], [11, { p: 'anvDash', gh: 0.6 }], [16, { p: 'ready', gh: 0 }, 'sine']], blend: 1 },
    backdash: { k: [[0, 'ready'], [3, { p: 'anvHop', gh: 0.5 }, 'o'], [12, { p: 'anvHop', gh: 0.2 }], [17, { p: 'ready', gh: 0 }, 'sine']], blend: 2 },
    airdash: { k: [[0, { p: 'anvAirDash', gh: 1 }], [3, { p: 'anvAirDash', gh: 1 }, 'o'], [11, { p: 'anvAirDash', gh: 0.5 }], [15, { p: 'anvFall', gh: 0 }, 'sine']], blend: 1 },
    airdashB: { k: [[0, { p: 'anvHop', gh: 0.8 }], [3, { p: 'anvHop', ln: -24, gh: 0.8 }, 'o'], [11, { p: 'anvHop', gh: 0.4 }], [15, { p: 'anvFall', gh: 0 }, 'sine']], blend: 2 },
    wallSlide: { k: [[0, { p: 'anvWall', sq: 0.95 }], [4, { p: 'anvWall', sq: 1 }, 'o'], [30, { p: 'anvWall', hd: 12 }, 'sine']], blend: 2 },
    wallJump: { k: [[0, 'anvWall'], [2, 'anvWallKick', 'snap'], [8, { p: 'anvFall', ln: 14 }, 'o'], [18, 'anvFall', 'sine']], blend: 1 },
    brake: { k: [[0, { p: 'anvBrake', sq: 0.95 }], [5, { p: 'anvBrake', hip: [-16, -66], sq: 1 }, 'o'], [10, 'anvReady', 'sine'], [16, 'ready', 'sine']], blend: 2 },
    // gestos soltos (camada aditiva sobre a guarda): os dedos estalam e as garras crescem; a palma de trás afaga o gelo
    // que sobe; a cabeça inclina medindo o rival pelo véu
    'fid.anvClaw': {
      k: [[0, 'ready'], [8, { p: 'ready', hF: [44, -28], aux: 0.2 }, 'o'], [14, { p: 'ready', hF: [46, -30], aux: 1, glow: 0.5 }, 'snap'], [24, { p: 'ready', hF: [44, -26], aux: 1, glow: 0.3 }, 'sine'], [36, 'ready', 'sine']],
      blend: 3,
    },
    'fid.anvPalm': {
      k: [[0, 'ready'], [10, { p: 'ready', hB: [20, 30], hd: 4 }, 'o'], [20, { p: 'ready', hB: [24, 26], hd: 6, glow: 0.4 }, 'sine'], [30, { p: 'ready', hB: [16, 32], glow: 0.2 }, 'sine'], [42, 'ready', 'sine']],
      blend: 3,
    },
    'fid.anvListen': {
      k: [[0, 'ready'], [12, { p: 'ready', hd: 14, ln: 0 }, 'o'], [26, { p: 'ready', hd: 16, ln: 1 }, 'sine'], [32, { p: 'ready', hd: -8 }, 'snap'], [44, 'ready', 'sine']],
      blend: 3,
    },
    // reações próprias: a cabeça vai primeiro, as mangas sobem (o aparelho chacoalha a trança e as faixas)
    hitHigh: { k: [[0, { p: 'anvHitHi', hd: -12 }], [3, 'anvHitHi', 'o'], [9, { p: 'anvHitHi', hd: -18 }], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    hitMid: { k: [[0, { p: 'anvHitMid', ln: 18 }], [3, 'anvHitMid', 'o'], [9, { p: 'anvHitMid', hd: 10 }], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    hitLow: { k: [[0, 'anvHitLow'], [3, { p: 'anvHitLow', hip: [-8, -58], ln: 30 }, 'o'], [9, 'anvHitLow'], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    // entrada: o monólito racha. Ela está sepultada de braços cruzados; o gelo trinca, os olhos acendem atrás do véu,
    // os braços se abrem e o gelo cai em cacos; ela desce do pedestal de espinhos e entra em guarda
    intro: {
      k: [
        [0, { p: 'anvTomb', glow: 0 }], [36, { p: 'anvTomb', glow: 0.1 }], [56, { p: 'anvTombWake', glow: 0.5 }, 'sine'], [62, { p: 'anvTombWake', hd: -16, glow: 0.7 }, 'snap'],
        [80, { p: 'anvOpen', sq: 0.97 }, 'o'], [88, { p: 'anvOpen', hd: -18 }, 'snap'], [104, { p: 'anvOpen', glow: 0.6 }, 'sine'],
        [120, { p: 'anvReady', glow: 0.4 }, 'sine'], [140, 'ready', 'sine'],
      ],
      blend: 1,
    },
    // vitória: ergue a mão e a coroa de pontas brota acima dela; depois baixa a mão com desdém, de costas para o vencido
    victory: {
      k: [[0, 'ready'], [12, { p: 'anvReign', sq: 0.97 }, 'o'], [18, { p: 'anvReign', sq: 1 }, 'snap'], [56, { p: 'anvReign', gh: 0.2 }, 'sine'],
        [80, { p: 'anvDisdain', gh: 0 }, 'o'], [130, { p: 'anvDisdain', glow: 0.1 }, 'sine']],
      blend: 4,
    },
    timeLose: { k: [[0, 'ready'], [24, { p: 'anvKneel', hd: 24, glow: 0 }, 'sine']], blend: 4 },
  },
};

// reações do rival nos golpes da Ann (valem para o elenco inteiro; só usam poses da biblioteca comum)
Object.assign(GENERIC_ANIMS, {
  // pés presos no Grilhão: o tronco puxa e os pés não saem (laço curto)
  anvRooted: {
    k: [[0, { p: 'hitLow', ln: 16, hd: -6 }], [6, { p: 'hitLow', ln: 26, hd: 10, hF: [30, -10], hB: [-30, -6] }, 'sine'], [12, { p: 'hitLow', ln: 16, hd: -6 }, 'sine']],
    loop: true, len: 12, blend: 2,
  },
  // puxado pela corrente de geada: vem de frente, os braços para trás
  anvPulled: { k: [[0, { p: 'hitFwd', ln: 30, hd: 20 }], [4, { p: 'flyBack', rot: 0, ln: -26, hd: -18, hF: [-20, -30], hB: [-40, -20] }, 'o'], [12, { p: 'hitFwd', ln: 24 }, 'sine']], blend: 1, hold: 12 },
});

// parado: a rainha quase imóvel — o tronco sobe e desce devagar (ela flutua sobre os espinhos), as garras da mão da
// frente abrem e fecham de leve e a cabeça corrige o prumo, medindo o rival
ANV_DEF.look.idleFn = (out, t) => {
  out[PX.ln] += Math.sin(t * 0.9) * 0.7;
  out[PX.hd] -= Math.sin(t * 0.9 - 0.5) * 1.1 + Math.max(0, Math.sin(t * 0.31)) * 1.8;
  out[PX['hip.1']] += Math.sin(t * 1.8) * 0.9;
  out[PX['hF.1']] += Math.sin(t * 1.8 + 0.5) * 1.3;
  out[PX['hB.1']] += Math.sin(t * 1.8 + 1.9) * 0.9;
  out[PX.aux] += Math.sin(t * 1.3) * 0.08;
};
