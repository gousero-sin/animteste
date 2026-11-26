// 2. Lança da Tempestade — alcance longo, giro defensivo, investida relâmpago, raio do céu. Motor 4.0 (Kairos): o corpo
// continua de traço preto; a lança, a fita, a borla, a eletricidade e o traje ficam em draw-storm.js, o lenço e a faixa
// são pano físico (look.cloth).
// Poses: lanceiro de arma longa. Base longa e baixa, a lança como extensão do corpo e a PONTA lidera: na guarda ela
// mira os olhos do oponente, na estocada o corpo inteiro vira uma linha do pé de trás à ponta, na queda a lança fica
// em pé e para chamar o raio ela sobe reta ao céu. As poses de golpe ficam nos arquivos de golpes (moves/storm*.js);
// aqui estão a guarda, a locomoção, as reações e o vocabulário de lança que os golpes reaproveitam.
'use strict';

// alcance seguro dos membros (fração do braço e da perna): membro 100% esticado gira no corpo em cadeia nas pausas
const STM_ARM_FIT = 0.97 * 66, STM_LEG_FIT = 0.95 * 92;

// encolhe mãos e pés que passariam do alcance (só a pose declarada; o ajuste por chave fica por conta de quem escreve)
function stmFitPose(p) {
  const q = Object.assign({}, p);
  for (const h of ['hF', 'hB']) {
    if (!q[h]) continue;
    const d = Math.hypot(q[h][0], q[h][1]);
    if (d > STM_ARM_FIT) q[h] = [q[h][0] / d * STM_ARM_FIT, q[h][1] / d * STM_ARM_FIT];
  }
  if (q.hip) {
    for (const f of ['fF', 'fB']) {
      if (!q[f]) continue;
      const dx = q[f][0] - q.hip[0], dy = q[f][1] - q.hip[1], d = Math.hypot(dx, dy);
      if (d > STM_LEG_FIT) q[f] = [Math.round(q.hip[0] + dx / d * STM_LEG_FIT), Math.round(q.hip[1] + dy / d * STM_LEG_FIT)];
    }
  }
  return q;
}
function stmPoseLib(lib) {
  const out = {};
  for (const k in lib) out[k] = stmFitPose(lib[k]);
  return out;
}

CHAR_DEFS.storm = {
  id: 'storm',
  name: 'Lança da Tempestade',
  engine: 4,
  short: 'TEMPESTADE',
  glyph: '雷',
  desc: 'Alcance longo e velocidade de relâmpago. Domina a distância com a lança.',
  stats: {
    hp: 1110, walkF: 282, walkB: 228, run: 672,
    dashV: 1100, dashF: 15, dashInv: [2, 9], bdashV: 924, bdashF: 18, bdashInv: [1, 11],
    jumpV: 1490, jump2V: 1140, jumpX: 380, airAccel: 2530, airMax: 370, jumpPre: 5,
    gravity: 3450, fallMax: 1700, maxJumps: 2, weight: 1,
    airDashes: 1, airDashV: 1180, airDashF: 12, airDashInv: [1, 6], wallJumpX: 660,
  },
  rig: { scale: 1, weapon: 'spear', spearLen: 210 },
  look: {
    accent: '#7b52d6', ghost: '#f5d45a', tint: '#3f7397', glowRGB: '255,225,110',
    pumpArms: false,
    smear: 1, smearRGB: '150,120,255',
    // pano com física: as duas pontas do lenço soltas ao vento da tempestade e a faixa da cintura
    cloth: [
      { type: 'strip', bone: ['neck', 'head'], at: 0.08, cols: 3, rows: 11, w: 14, len: 128, color: '#6a46c4', edge: '#1b1233', line: 'rgba(20,10,50,0.35)', sheen: 'rgba(210,190,255,0.3)', tatter: 0.18, wind: 560, lift: 1.1, grav: 900, layer: 'back', seed: 23 },
      { type: 'strip', bone: ['neck', 'head'], at: 0.02, cols: 2, rows: 8, w: 10, len: 86, color: '#563aa6', edge: '#1b1233', wind: 620, lift: 1.2, grav: 820, layer: 'back', seed: 31 },
      { type: 'strip', bone: ['hip', 'neck'], at: 0.12, cols: 2, rows: 7, w: 10, len: 72, color: '#6a46c4', edge: '#d3b64c', wind: 320, lift: 0.9, layer: 'back', seed: 41 },
    ],
  },
  poses: stmPoseLib({
    // ---- guarda ----
    // base longa: pé da frente apontado, o de trás bem atrás; a mão de trás no quadril segura o conto e a da frente,
    // na altura da cintura, aponta a folha para os olhos do oponente. Quadril, tronco e cabeça são os da postura antiga
    // (a hurtbox de pé sai daqui e o elenco inteiro mede golpes contra ela); o rebaixamento é do desenho (idleFn).
    ready: { hip: [-4, -76], ln: 10, hd: 0, hF: [36, 30], hB: [-18, 52], fF: [38, 0], fB: [-46, 0], spear: 1, sa: -24, sg: 95, sb: 35, sbw: 1, zap: 0.12 },
    // defesa: afunda atrás da haste, que fica de pé na diagonal, mãos bem abertas, o conto quase no chão
    guard: { hip: [-12, -70], ln: -2, hd: 10, hF: [34, -22], hB: [12, 40], fF: [34, 0], fB: [-52, 0], spear: 1, sa: -70, sg: 140, sb: 56, sbw: 1 },
    // corrida: a lança numa mão, rente ao quadril, a ponta na frente abrindo caminho; o braço de trás embala
    run: { hip: [8, -78], ln: 28, hd: -12, hF: [30, 34], hB: [-34, 18], fF: [18, 0], fB: [-18, 0], spear: 1, sa: 8, sg: 78, sb: -1 },

    // ---- locomoção ----
    stDash: { hip: [16, -62], ln: 36, hd: -14, hF: [52, 8], hB: [-46, -8], fF: [56, -4], fB: [-52, -10], spear: 1, sa: -3, sg: 62, sb: -1 },
    stHop: { hip: [-12, -86], ln: -18, hd: 8, hF: [24, 12], hB: [-18, 40], fF: [32, -18], fB: [-28, -30], spear: 1, sa: -30, sg: 108, sb: 40 },
    stSkid: { hip: [-18, -64], ln: -16, hd: 6, hF: [38, 14], hB: [-14, 44], fF: [56, 0], fB: [-32, 0], spear: 1, sa: -36, sg: 132, sb: 52 },
    // no ar, a lança fica em pé: subindo, segura alto; caindo, desce para a frente do corpo
    stRise: { hip: [0, -90], ln: 4, hd: -8, hF: [26, -34], hB: [-30, -8], fF: [24, -36], fB: [-12, -14], spear: 1, sa: -80, sg: 96, sb: -1 },
    stFall: { hip: [0, -92], ln: 8, hd: 4, hF: [32, -6], hB: [-30, 6], fF: [24, -12], fB: [-18, -2], spear: 1, sa: -66, sg: 106, sb: -1 },

    // ---- reações (só desenho: de pé e no ar a hurtbox não segue a pose) ----
    // no alto a cabeça chicoteia e a lança voa para cima; no meio dobra e a ponta cai; embaixo afunda
    stHitHi: { hip: [-14, -82], ln: -30, hd: -26, hF: [30, -30], hB: [-28, 8], fF: [26, 0], fB: [-36, 0], spear: 1, sa: -112, sg: 104, sb: -1 },
    stHitMid: { hip: [2, -78], ln: 36, hd: 22, hF: [22, 40], hB: [-10, 40], fF: [26, 0], fB: [-30, 0], spear: 1, sa: 44, sg: 96, sb: 36 },
    stHitLow: { hip: [-8, -62], ln: 34, hd: 22, hF: [30, 38], hB: [0, 46], fF: [32, 0], fB: [-26, 0], spear: 1, sa: 30, sg: 108, sb: 40 },
    // lançado: a lança escapa para uma mão e gira solta atrás do corpo
    stFly: { hip: [0, -88], ln: -32, hd: -24, hF: [40, -44], hB: [20, -54], fF: [36, -24], fB: [12, -44], spear: 1, sa: -136, sg: 100, sb: -1 },
    // no chão: a lança fica deitada ao lado
    stLie: { hip: [0, -16], ln: -88, hd: -6, hF: [36, -20], hB: [-24, 4], fF: [70, -10], fB: [50, -26], spear: 1, sa: -4, sg: 112, sb: -1 },
    // levantando apoiado na lança fincada
    stKneel: { hip: [-4, -46], ln: 20, hd: 6, hF: [40, -4], hB: [18, 26], fF: [30, 0], fB: [-36, 0], spear: 1, sa: 80, sg: 62, sb: 22 },
    stStagger: { hip: [-14, -80], ln: -22, hd: -12, hF: [-6, 8], hB: [-40, -8], fF: [20, 0], fB: [-36, 0], spear: 1, sa: -144, sg: 98, sb: -1 },
    // tonto: a lança fincada vira muleta
    stDizzy: { hip: [-2, -80], ln: -6, hd: 18, hF: [30, 26], hB: [-8, 50], fF: [18, 0], fB: [-20, 0], spear: 1, sa: 78, sg: 44, sb: -1 },
    stRoll: { hip: [0, -86], ln: 30, hd: 14, hF: [26, 26], hB: [12, 34], fF: [28, -50], fB: [4, -40], spear: 1, sa: 6, sg: 105, sb: 40 },
  }),
  anims: {
    dash: {
      k: [[0, 'ready'], [3, { p: 'stDash', gh: 1 }, 'o'], [11, { p: 'stDash', gh: 0.9, hip: [20, -60] }], [16, { p: 'ready', gh: 0 }, 'sine']],
      blend: 2,
    },
    backdash: {
      k: [[0, 'ready'], [3, { p: 'stHop', gh: 0.9 }, 'o'], [12, { p: 'stHop', gh: 0.5, sa: -22 }], [19, { p: 'ready', gh: 0 }, 'sine']],
      blend: 2,
    },
    fall: { k: [[0, 'stRise'], [12, 'stFall', 'sine']], blend: 5 },
    brake: { k: [[0, 'stSkid'], [7, { p: 'stSkid', hip: [-14, -66] }], [12, 'ready', 'sine']], blend: 3 },

    // reações com a lança: ela acompanha o corpo em vez de ficar parada na guarda
    block: { k: [[0, 'guard']], blend: 3 },
    blockHit: { k: [[0, { p: 'guard', hip: [-22, -66], ln: -12, hd: 14, sa: -78 }], [3, { p: 'guard', hip: [-18, -68], sa: -74 }, 'o'], [12, 'guard', 'sine']], blend: 1 },
    parry: { k: [[0, { p: 'guard', ln: 6, hip: [4, -72], sa: -54 }], [3, { p: 'ready', ln: 12, hip: [8, -72], sa: -30 }, 'o'], [12, 'ready', 'sine']], blend: 1 },
    hitHigh: { k: [[0, { p: 'stHitHi', ln: -14, hd: -8 }], [4, { p: 'stHitHi', ln: -36, hd: -30 }, 'o'], [9, 'stHitHi'], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    hitMid: { k: [[0, { p: 'stHitMid', ln: 22 }], [4, { p: 'stHitMid', ln: 44, hd: 28 }, 'o'], [9, 'stHitMid'], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    hitLow: { k: [[0, 'stHitLow'], [4, { p: 'stHitLow', hip: [-8, -54], ln: 40 }, 'o'], [9, 'stHitLow'], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    launch: { k: [[0, { p: 'stFly', ln: -12 }], [6, 'stFly', 'o'], [26, { p: 'stFly', rot: -55, sa: -200 }], [60, { p: 'stFly', rot: -110, sa: -250 }]], blend: 1 },
    airHit: { k: [[0, { p: 'stFly', ln: -44, hd: -30 }], [5, 'stFly', 'o'], [24, { p: 'stFly', rot: -40, sa: -190 }], [60, { p: 'stFly', rot: -90, sa: -230 }]], blend: 1 },
    wallSplat: { k: [[0, { p: 'stHitMid', sq: 0.9, ln: 50 }], [4, { p: 'stFly', rot: 20 }, 'o'], [30, { p: 'stFly', rot: -60 }]], blend: 1 },
    knockdown: { k: [[0, { p: 'stLie', sq: 0.82 }], [4, { p: 'stLie', sq: 1.04 }, 'o'], [9, 'stLie', 'sine']], blend: 2 },
    getup: { k: [[0, 'stLie'], [7, { p: 'stKneel', ln: 30 }, 'o'], [15, 'stKneel'], [24, 'ready', 'sine']], blend: 1 },
    tech: { k: [[0, { p: 'stRoll', rot: 0 }], [14, { p: 'stRoll', rot: -360 }, 'l'], [22, { p: 'ready', rot: -360 }, 'sine']], blend: 2 },
    techF: { k: [[0, { p: 'stRoll', rot: 0 }], [14, { p: 'stRoll', rot: 360 }, 'l'], [22, { p: 'ready', rot: 360 }, 'sine']], blend: 2 },
    airRecover: { k: [[0, { p: 'stRoll', rot: 0 }], [12, { p: 'stRoll', rot: -360 }, 'o2'], [20, { p: 'stFall', rot: -360 }, 'sine']], blend: 1 },
    dizzy: { k: [[0, 'stDizzy'], [22, { p: 'stDizzy', ln: -16, hd: 26, hip: [-8, -78] }], [44, 'stDizzy']], loop: true, len: 44, blend: 4 },
    stagger: { k: [[0, { p: 'stStagger', ln: -10 }], [5, { p: 'stStagger', ln: -32, hd: -20 }, 'o'], [24, 'stStagger'], [34, 'ready', 'sine']], blend: 1 },
    ko: { k: [[0, { p: 'stFly', ln: -20 }], [8, 'stFly', 'o'], [30, { p: 'stFly', rot: -60, sa: -210 }], [70, { p: 'stFly', rot: -120, sa: -260 }]], blend: 1 },
    koDown: { k: [[0, { p: 'stLie', sq: 0.8 }], [5, { p: 'stLie', sq: 1.05 }, 'o'], [12, 'stLie', 'sine'], [80, { p: 'stLie', hd: -12 }]], blend: 2 },
    timeLose: { k: [[0, 'ready'], [20, { p: 'stKneel', ln: 28, hd: 20 }, 'sine']], blend: 4 },
  },
};
