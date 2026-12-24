// Sigma, a Própria Singularidade (MOTOR 5.0, MoveGo) — não é apenas um deus cósmico, mas o próprio ponto de curvatura
// infinita onde espaço, tempo e matéria dobram sobre si mesmos. Silhueta alta e ereta de soberano relativístico
// (escala 1,04): elmo-coroa de obsidiana-índigo fendido verticalmente por uma fenda luminosa de singularidade e encimado
// por um prisma flutuante; Ponto Zero aceso no peito; Giroscópio de Einstein de dois anéis contra-rotativos atrás dos
// ombros; Sobretudo de Horizonte com duas abas físicas de ângulo travado (nunca esticam) e duas Fitas de Fótons na gola.
// Sem arma na mão: molda Micro-Singularidades físicas (MoveGo dentro da simulação), teleporta irrompendo em Buracos
// Brancos e manipula a distorção temporal em projéteis (congelando, acelerando e invertendo a flecha do tempo).
// Ficha: docs/singularidade/ficha-sigma.md.
// Desenho em draw-sigma.js e draw-sigma-rig.js; movimento em draw-sigma-motion.js; HUD em draw-sigma-extra.js;
// golpes em moves/sigma*.js; efeitos em fx/sigma*.js; sons em audio/sfx-sigma.js. Cadastro em moves/sigma-extra.js.
'use strict';

// limites de membro para manter o esqueleto sempre firme e sem torções em pausas ou emendas
const SGM_LEG_MAX = 88, SGM_ARM_MAX = 64;
function sgmFit(p) {
  const q = Object.assign({}, p);
  if (q.hip) {
    let hy = q.hip[1];
    for (const f of ['fF', 'fB']) {
      if (!q[f] || q[f][1] < -2) continue;
      const dx = q[f][0] - q.hip[0], need = q[f][1] - Math.sqrt(Math.max(0, SGM_LEG_MAX * SGM_LEG_MAX - dx * dx));
      if (hy < need) hy = need;
    }
    q.hip = [q.hip[0], hy];
    for (const f of ['fF', 'fB']) {
      if (!q[f]) continue;
      const dx = q[f][0] - q.hip[0], dy = q[f][1] - q.hip[1], d = Math.hypot(dx, dy);
      if (d > SGM_LEG_MAX) q[f] = [q.hip[0] + dx / d * SGM_LEG_MAX, q.hip[1] + dy / d * SGM_LEG_MAX];
    }
  }
  for (const h of ['hF', 'hB']) {
    if (!q[h]) continue;
    const d = Math.hypot(q[h][0], q[h][1]);
    if (d > SGM_ARM_MAX) q[h] = [q[h][0] / d * SGM_ARM_MAX, q[h][1] / d * SGM_ARM_MAX];
  }
  return q;
}

// toda pose normaliza canais extras: glow (brilho do Ponto Zero e fenda), rot, turn, vis (teleporte),
// aux (gesto da mão da frente: 0 aberta, 1 punho, 2 pinça, 3 palma temporal, 4 estalo branco), nk (mão de trás)
function sgmPoses(lib) {
  const out = {};
  for (const k in lib) out[k] = sgmFit(Object.assign({ glow: 0, rot: 0, turn: 0, vis: 1, aux: 0, nk: 0 }, lib[k]));
  return out;
}

const SGM_DEF = {
  id: 'sigma',
  name: 'Sigma, a Própria Singularidade',
  short: 'SIGMA',
  glyph: '奇',
  engine: 5,
  desc: 'A própria singularidade viva: cria até duas Micro-Singularidades físicas, congela e inverte projéteis com Distorção Temporal, funde núcleos em Colapso Binário e teleporta irrompendo em Buracos Brancos.',
  stats: {
    hp: 960, walkF: 256, walkB: 224, run: 620,
    dashV: 1020, dashF: 15, dashInv: [2, 8], bdashV: 900, bdashF: 16, bdashInv: [1, 9],
    jumpV: 1340, jump2V: 1120, jumpX: 310, airAccel: 2200, airMax: 340, jumpPre: 4,
    gravity: 3150, fallMax: 1500, maxJumps: 2, weight: 0.94,
    airDashes: 1, airDashV: 880, airDashF: 14, wallJumpX: 600,
  },
  rig: { scale: 1.04, lw: 14, tw: 21, hr: 20 },
  look: {
    accent: '#5ce1ff', ghost: '#d8f4ff', tint: '#9b6dff', glowRGB: '92,225,255',
    smear: 0.9, smearRGB: '92,225,255',
    // singularidade viva não sangra: impactos soltam estilhaços de refração e poeira estelar ciano-prata
    bloodless: '#5ce1ff',
    sgm: {
      ink: '#090614', obs: '#141028', coat: '#1d173d', coatDeep: '#100c22', slate: '#2f285c',
      plat: '#cfdcf2', platHi: '#eef8ff', cyan: '#5ce1ff', cyanDeep: '#1a7fa8',
      violet: '#9b6dff', violetDeep: '#4b2d8f', white: '#ffffff', gold: '#fff4c4',
    },
    // as duas abas do Sobretudo de Horizonte usam física angular travada em draw-sigma-rig.js (nunca esticam)
    cloth: [],
  },
  poses: sgmPoses({
    // guarda soberana: ereto, levemente inclinado para trás, mão da frente em pinça de singularidade, mão de trás calma
    ready: { hip: [-2, -78], ln: 2, hd: -2, hF: [36, -12], hB: [-18, 18], fF: [38, 0], fB: [-38, 0], aux: 2, nk: 0 },
    sgmReady: { hip: [-2, -78], ln: 2, hd: -2, hF: [36, -12], hB: [-18, 18], fF: [38, 0], fB: [-38, 0], aux: 2, nk: 0 },
    guard: { hip: [-8, -80], ln: -4, hd: 4, hF: [32, -26], hB: [20, -6], fF: [34, 0], fB: [-38, 0], aux: 3, nk: 3, glow: 0.45 },
    sgmGuard: { hip: [-8, -80], ln: -4, hd: 4, hF: [32, -26], hB: [20, -6], fF: [34, 0], fB: [-38, 0], aux: 3, nk: 3, glow: 0.45 },
    sgmAlert: { hip: [-6, -80], ln: 4, hd: -4, hF: [40, -18], hB: [10, 8], fF: [38, 0], fB: [-40, 0], aux: 3, nk: 2, glow: 0.35 },
    // corrida: inclinação limpa para a frente, braços para trás como quem corta o espaço
    run: { hip: [10, -80], ln: 24, hd: -10, hF: [24, 16], hB: [-36, 18], fF: [28, 0], fB: [-30, -8], aux: 0, nk: 0, glow: 0.2 },
    // ---- locomoção ----
    sgmCrouch: { hip: [-2, -58], ln: 16, hd: -4, hF: [32, 16], hB: [-16, 26], fF: [36, 0], fB: [-36, 0], aux: 2, nk: 0 },
    sgmRise: { hip: [0, -96], ln: -6, hd: -8, hF: [26, -34], hB: [-26, 8], fF: [16, -26], fB: [-12, -8], aux: 2, nk: 0, glow: 0.25 },
    sgmApex: { hip: [0, -92], ln: 4, hd: 2, hF: [42, -12], hB: [-34, -4], fF: [24, -40], fB: [-12, -28], aux: 0, nk: 0, glow: 0.3 },
    sgmFall: { hip: [0, -92], ln: 2, hd: 6, hF: [34, -28], hB: [-34, -22], fF: [18, -12], fB: [-16, -4], aux: 0, nk: 0 },
    sgmLand: { hip: [0, -60], ln: 18, hd: -2, hF: [42, 12], hB: [-32, 18], fF: [38, 0], fB: [-38, 0], aux: 0, nk: 0 },
    sgmBrake: { hip: [-14, -68], ln: -14, hd: 8, hF: [46, -6], hB: [-34, -4], fF: [48, 0], fB: [-24, 0], aux: 3, nk: 0, glow: 0.25 },
    sgmDash: { hip: [14, -74], ln: 28, hd: -12, hF: [42, -4], hB: [-42, 10], fF: [42, 0], fB: [-48, -10], aux: 2, nk: 0, glow: 0.5 },
    sgmHop: { hip: [-14, -86], ln: -14, hd: 6, hF: [34, -12], hB: [-28, 12], fF: [20, -18], fB: [-24, -26], aux: 3, nk: 0, glow: 0.3 },
    sgmAirDash: { hip: [0, -90], ln: 30, hd: -14, hF: [46, -4], hB: [-44, 6], fF: [-8, -32], fB: [-36, -22], aux: 2, nk: 0, glow: 0.6 },
    sgmWall: { hip: [-14, -78], ln: -4, hd: 6, hF: [32, -4], hB: [-28, -24], fF: [12, -32], fB: [-32, -8], aux: 3, nk: 0 },
    sgmWallKick: { hip: [8, -88], ln: 26, hd: -10, hF: [-18, 14], hB: [-36, 4], fF: [18, -42], fB: [-40, -10], aux: 0, nk: 0, glow: 0.35 },
    // ---- apanhando ----
    sgmHitHi: { hip: [-10, -84], ln: -22, hd: -26, hF: [28, 14], hB: [-36, 8], fF: [32, 0], fB: [-38, 0], aux: 0, nk: 0 },
    sgmHitMid: { hip: [-12, -70], ln: 30, hd: 16, hF: [18, 34], hB: [-10, 32], fF: [30, 0], fB: [-40, 0], aux: 0, nk: 0 },
    sgmHitLow: { hip: [-6, -64], ln: 24, hd: -6, hF: [36, 16], hB: [-28, 10], fF: [18, -14], fB: [-40, 0], aux: 0, nk: 0 },
    // ---- cenas (entrada, vitória, derrota no tempo) ----
    // entrada: emerge de um ponto de singularidade condensado, abre os braços acendendo o Giroscópio e entra em guarda
    sgmIntro0: { hip: [0, -96], ln: 20, hd: 18, hF: [10, 22], hB: [-10, 24], fF: [10, -24], fB: [-10, -20], aux: 2, nk: 2, glow: 1 },
    sgmIntro1: { hip: [0, -92], ln: -10, hd: -14, hF: [56, -24], hB: [-52, -20], fF: [24, 0], fB: [-24, 0], aux: 4, nk: 4, glow: 1 },
    sgmIntro2: { hip: [-2, -86], ln: -2, hd: -6, hF: [38, -22], hB: [-20, 10], fF: [30, 0], fB: [-30, 0], aux: 2, nk: 0, glow: 0.65 },
    // vitória: ergue a palma com uma micro-singularidade luminosa, estala os dedos e o Giroscópio alinha
    sgmVic0: { hip: [0, -88], ln: -4, hd: -8, hF: [24, -46], hB: [-18, 22], fF: [24, 0], fB: [-24, 0], aux: 3, nk: 0, glow: 0.85 },
    sgmVic1: { hip: [0, -92], ln: -8, hd: -10, hF: [32, -52], hB: [-24, 16], fF: [20, 0], fB: [-20, 0], aux: 4, nk: 2, glow: 1 },
    sgmTimeLose: { hip: [-4, -76], ln: 14, hd: 22, hF: [18, 24], hB: [-16, 26], fF: [24, 0], fB: [-28, 0], aux: 0, nk: 0, glow: 0.1 },
  }),
  anims: {
    prejump: { k: [[0, 'ready'], [4, 'sgmCrouch', 'o']], blend: 2 },
    jump: { k: [[0, 'sgmCrouch'], [4, 'sgmRise', 'o'], [22, 'sgmFall', 'sine']], blend: 1 },
    jumpB: { k: [[0, 'sgmCrouch'], [4, { p: 'sgmRise', ln: -16 }, 'o'], [22, 'sgmFall', 'sine']], blend: 1 },
    fall: { k: [[0, 'sgmFall'], [14, { p: 'sgmFall', hd: 8, fB: [-14, 0] }, 'sine']], blend: 5 },
    land: { k: [[0, { p: 'sgmLand', sq: 0.88 }], [4, { p: 'sgmLand', sq: 1 }, 'o'], [12, 'ready', 'sine']], blend: 1 },
    dash: { k: [[0, 'ready'], [3, { p: 'sgmDash', gh: 0.9 }, 'o'], [10, { p: 'sgmDash', gh: 0.6 }], [15, { p: 'ready', gh: 0 }, 'sine']], blend: 1 },
    backdash: { k: [[0, 'ready'], [3, { p: 'sgmHop', gh: 0.6 }, 'o'], [11, { p: 'sgmHop', gh: 0.25 }], [16, { p: 'ready', gh: 0 }, 'sine']], blend: 2 },
    airdash: { k: [[0, { p: 'sgmAirDash', gh: 1 }], [3, { p: 'sgmAirDash', gh: 1 }, 'o'], [10, { p: 'sgmAirDash', gh: 0.5 }], [14, { p: 'sgmFall', gh: 0 }, 'sine']], blend: 1 },
    airdashB: { k: [[0, { p: 'sgmHop', gh: 0.8 }], [3, { p: 'sgmHop', ln: -24, gh: 0.8 }, 'o'], [10, { p: 'sgmHop', gh: 0.4 }], [14, { p: 'sgmFall', gh: 0 }, 'sine']], blend: 2 },
    wallSlide: { k: [[0, { p: 'sgmWall', sq: 0.95 }], [4, { p: 'sgmWall', sq: 1 }, 'o'], [30, { p: 'sgmWall', hd: 10 }, 'sine']], blend: 2 },
    wallJump: { k: [[0, 'sgmWall'], [2, 'sgmWallKick', 'snap'], [8, { p: 'sgmFall', ln: 12 }, 'o'], [18, 'sgmFall', 'sine']], blend: 1 },
    brake: { k: [[0, { p: 'sgmBrake', sq: 0.95 }], [5, { p: 'sgmBrake', hip: [-16, -64], sq: 1 }, 'o'], [10, 'sgmReady', 'sine'], [15, 'ready', 'sine']], blend: 2 },
    // gestos soltos de guarda (camada aditiva sobre ready):
    // 1) pinça uma micro-singularidade luminosa diante do rosto;
    // 2) gira o pulso verificando um anel temporal;
    // 3) inclina a cabeça enquanto o Giroscópio de Einstein se alinha.
    'fid.sgmPinch': {
      k: [[0, 'ready'], [10, { p: 'ready', hF: [42, -26], hd: -6, aux: 2, glow: 0.6 }, 'o'], [22, { p: 'ready', hF: [40, -30], hd: -8, aux: 4, glow: 0.9 }, 'sine'],
        [28, { p: 'ready', hF: [42, -24], hd: -4, aux: 2, glow: 0.4 }, 'snap'], [42, 'ready', 'sine']],
      blend: 3,
    },
    'fid.sgmClock': {
      k: [[0, 'ready'], [12, { p: 'ready', hF: [28, -22], hB: [18, -14], hd: 8, aux: 3, nk: 3, glow: 0.5 }, 'o'],
        [26, { p: 'ready', hF: [34, -26], hB: [16, -12], hd: 10, aux: 3, nk: 2, glow: 0.7 }, 'sine'], [44, 'ready', 'sine']],
      blend: 3,
    },
    'fid.sgmHalo': {
      k: [[0, 'ready'], [12, { p: 'ready', ln: -4, hd: -16, glow: 0.5 }, 'o'], [24, { p: 'ready', ln: 4, hd: 10, glow: 0.7 }, 'sine'], [38, 'ready', 'sine']],
      blend: 3,
    },
    hitHigh: { k: [[0, { p: 'sgmHitHi', hd: -12 }], [3, 'sgmHitHi', 'o'], [9, { p: 'sgmHitHi', hd: -18 }], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    hitMid: { k: [[0, { p: 'sgmHitMid', ln: 18 }], [3, 'sgmHitMid', 'o'], [9, { p: 'sgmHitMid', hd: 12 }], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    hitLow: { k: [[0, 'sgmHitLow'], [3, { p: 'sgmHitLow', hip: [-8, -58], ln: 30 }, 'o'], [9, 'sgmHitLow'], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    intro: {
      k: [
        [0, { p: 'sgmIntro0', vis: 0.2 }], [26, { p: 'sgmIntro0', vis: 1 }, 'o'], [46, { p: 'sgmIntro1', sq: 1.04 }, 'snap'],
        [72, { p: 'sgmIntro1', sq: 1 }, 'sine'], [102, 'sgmIntro2', 'o'], [134, 'ready', 'sine'],
      ],
      blend: 1,
    },
    victory: {
      k: [[0, 'ready'], [16, 'sgmVic0', 'o'], [38, { p: 'sgmVic1', sq: 1.02 }, 'snap'], [76, 'sgmVic1', 'sine'], [120, 'sgmVic0', 'sine']],
      blend: 4,
    },
    timeLose: { k: [[0, 'ready'], [24, 'sgmTimeLose', 'sine']], blend: 4 },
  },
};

// reações próprias do rival sob os poderes de Sigma (somente poses da biblioteca comum)
Object.assign(GENERIC_ANIMS, {
  // suspenso em dilatação temporal: congelado no ar, membros abertos em câmera lenta
  sgmDilated: {
    k: [[0, { p: 'flyBack', rot: -12, ln: -10, hd: -12, hF: [36, -24], hB: [-34, -18], fF: [24, -22], fB: [-20, -8] }],
      [10, { p: 'flyBack', rot: -16, ln: -14, hd: -16, hF: [38, -28], hB: [-36, -22], fF: [28, -26], fB: [-22, -10] }, 'sine'],
      [20, { p: 'flyBack', rot: -12, ln: -10, hd: -12, hF: [36, -24], hB: [-34, -18], fF: [24, -22], fB: [-20, -8] }, 'sine']],
    loop: true, len: 20, blend: 2,
  },
  // empurrado pela erupção de um Buraco Branco: corpo arqueado para trás em luz
  sgmErupted: {
    k: [[0, { p: 'flyBack', rot: 0, ln: -24, hd: -22 }], [5, { p: 'flyBack', rot: -26, ln: -36, hF: [40, -34], hB: [-38, -28] }, 'o'], [14, { p: 'flyBack', rot: -45 }, 'sine']],
    blend: 1, hold: 14,
  },
  // contraído por uma pinça gravitacional
  sgmCollapsed: {
    k: [[0, { p: 'hitFwd', ln: 28, hd: 16 }], [5, { p: 'hitFwd', ln: 40, hF: [22, 26], hB: [14, 30] }, 'o'], [12, { p: 'hitFwd', ln: 24 }, 'sine']],
    blend: 1, hold: 12,
  },
});

// respiração soberana de singularidade: flutuando sutilmente sobre o próprio centro, a mão da frente embalando o horizonte
SGM_DEF.look.idleFn = (out, t) => {
  out[PX.ln] += Math.sin(t * 1.25) * 1.1;
  out[PX.hd] -= Math.sin(t * 1.25 - 0.5) * 1.4;
  out[PX['hip.1']] += Math.sin(t * 2.1) * 1.4;
  out[PX['hF.0']] += Math.cos(t * 1.6) * 1.4;
  out[PX['hF.1']] += Math.sin(t * 2.1 + 0.5) * 2.0;
  out[PX['hB.1']] += Math.sin(t * 2.1 + 2.2) * 1.2;
};
