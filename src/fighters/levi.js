// The Ocean Dawn — Tiamara, a Voz do Leviatã (MOTOR 4.5). Uma sacerdotisa pequena que fala com uma serpente do tamanho
// do mar. Baixa e magra, postura de reza: túnica longa de escamas verde-mar até o tornozelo, mangas largas, colar de
// dentes, cabelo preso no alto com espinhas de peixe. Na mão, um cajado da altura dela com um cacho de sete conchas na
// ponta (o chocalho). Ela quase não bate: o Leviatã nada por baixo do palco o tempo todo e ela só diz quando ele sobe —
// a SERPENTE, a mecânica dela (moves/levi.js). O cajado é uma arma longa (`spear`) desenhada pelo gancho look.drawSpear.
// Desenho em draw-levi.js e draw-levi-rig.js (o chocalho, o colar e o Leviatã de 24 nós), perfil de movimento em
// draw-levi-motion.js; efeitos em fx/levi*.js; sons em audio/sfx-levi.js.
'use strict';

// limites de membro (o corpo em cadeia gira membro esticado demais em pausas longas)
const LVT_LEG_MAX = 86, LVT_ARM_MAX = 62;
function lvtFit(p) {
  const q = Object.assign({}, p);
  if (q.hip) {
    let hy = q.hip[1];
    for (const f of ['fF', 'fB']) {
      if (!q[f] || q[f][1] < -2) continue;
      const dx = q[f][0] - q.hip[0], need = q[f][1] - Math.sqrt(Math.max(0, LVT_LEG_MAX * LVT_LEG_MAX - dx * dx));
      if (hy < need) hy = need;
    }
    q.hip = [q.hip[0], hy];
    for (const f of ['fF', 'fB']) {
      if (!q[f]) continue;
      const dx = q[f][0] - q.hip[0], dy = q[f][1] - q.hip[1], d = Math.hypot(dx, dy);
      if (d > LVT_LEG_MAX) q[f] = [q.hip[0] + dx / d * LVT_LEG_MAX, q.hip[1] + dy / d * LVT_LEG_MAX];
    }
  }
  for (const h of ['hF', 'hB']) {
    if (!q[h]) continue;
    const d = Math.hypot(q[h][0], q[h][1]);
    if (d > LVT_ARM_MAX) q[h] = [q[h][0] / d * LVT_ARM_MAX, q[h][1] / d * LVT_ARM_MAX];
  }
  return q;
}
// toda pose declara o cajado (de pé na mão da frente, a mão de trás solta), o brilho (glow), o giro (rot) e a
// visibilidade (vis: a Troca de Margem some na boca da serpente e tem de voltar inteira): senão o ajuste de uma chave
// vaza para as seguintes
function lvtPoses(lib) {
  const out = {};
  for (const k in lib) out[k] = lvtFit(Object.assign({ spear: 1, sa: -90, sg: 98, sb: 0, sbw: 0, glow: 0, rot: 0, vis: 1 }, lib[k]));
  return out;
}

// o que o Leviatã faz com quem ele pega: enrolado no anel (braços presos, só as pernas se debatem) e engolido até a
// cintura pela boca que abre no chão
Object.assign(GENERIC_ANIMS, {
  lvtCoiled: {
    k: [[0, { hip: [0, -84], ln: 4, hd: -10, hF: [8, 30], hB: [-6, 30], fF: [14, -6], fB: [-12, 0] }],
      [8, { hip: [0, -86], ln: -6, hd: -22, hF: [10, 26], hB: [-8, 28], fF: [24, -24], fB: [-18, -4] }, 'sine'],
      [16, { hip: [0, -84], ln: 8, hd: -4, hF: [6, 32], hB: [-4, 32], fF: [4, -2], fB: [-26, -18] }, 'sine'],
      [24, { hip: [0, -84], ln: 4, hd: -10, hF: [8, 30], hB: [-6, 30], fF: [14, -6], fB: [-12, 0] }, 'sine']],
    blend: 3,
  },
  lvtGulped: {
    k: [[0, { hip: [0, -46], ln: 12, hd: -24, hF: [30, -40], hB: [-20, -44], fF: [20, 0], fB: [-20, 0] }],
      [6, { hip: [0, -40], ln: -8, hd: -30, hF: [10, -52], hB: [-30, -34], fF: [18, 0], fB: [-18, 0] }, 'sine'],
      [12, { hip: [0, -46], ln: 14, hd: -20, hF: [36, -30], hB: [-12, -50], fF: [20, 0], fB: [-20, 0] }, 'sine']],
    blend: 2,
  },
});

CHAR_DEFS.levi = {
  id: 'levi',
  name: 'Tiamara, a Voz do Leviatã',
  short: 'TIAMARA',
  glyph: '蛟',
  engine: 4.5,
  desc: 'O Leviatã nada por baixo do palco e os dois veem onde. Ela só diz quando ele sobe: especial morde, → o faz saltar até ela, ↓ muda o rumo. Ferido, foge por 5 s.',
  stats: {
    hp: 1030, walkF: 235, walkB: 215, run: 570,
    dashV: 940, dashF: 15, dashInv: [2, 8], bdashV: 880, bdashF: 16, bdashInv: [1, 10],
    jumpV: 1260, jump2V: 1000, jumpX: 320, airAccel: 2300, airMax: 340, jumpPre: 4,
    gravity: 3300, fallMax: 1500, maxJumps: 2, weight: 0.85,
    airDashes: 1, airDashV: 940, airDashF: 14, wallJumpX: 600,
  },
  // o cajado-chocalho: arma longa da altura dela, segura numa mão só quase sempre (a de trás reza ou chama)
  rig: { scale: 0.9, weapon: 'spear', spearLen: 160, staffMass: 0.5, lw: 11, tw: 13, hr: 19 },
  look: {
    accent: '#7fd1c1', ghost: '#bfeee6', tint: '#7fd1c1', glowRGB: '190,240,230',
    smear: 0.9, smearRGB: '31,90,90',
    pumpArms: false,
    robe: null,
    sea: { base: '#1f5a5a', deep: '#123d3f', scale: '#7fd1c1', scaleHi: '#c8f2e8', hem: '#0b2627', line: 'rgba(5,24,26,0.55)' },
    bone: { base: '#efe6d2', shade: '#b9ad92', line: '#3a3022' },
    serp: { base: '#bfeee6', deep: '#5fb3a6', belly: '#e8fbf6', foam: '#ffffff', eye: '#fff2a8', ink: '#0d2b2d' },
    serpCoral: { base: '#ffc2b4', deep: '#e07a6a', belly: '#fff0ea', foam: '#ffffff', eye: '#fff2a8', ink: '#3a1512' },
    skin: { base: '#8a5d45', shade: '#5e3e2d', line: '#24150e' },
    // túnica e mangas: três tiras de pano pesadas (a aba de trás e a da frente da túnica, até o tornozelo, e a manga
    // larga do braço da frente). As escamas são pintadas por cima pelo desenho (draw-levi.js)
    cloth: [
      { type: 'strip', bone: ['hip', 'kB'], at: 0.04, cols: 4, rows: 7, w: 40, len: 92, color: '#174a4a', edge: '#7fd1c1', line: 'rgba(5,24,26,0.5)', sheen: 'rgba(200,242,232,0.18)', tatter: 0.04, wind: 50, lift: 0.08, flare: 0.55, grav: 2100, layer: 'back', seed: 41 },
      { type: 'strip', bone: ['hip', 'kF'], at: 0.04, cols: 4, rows: 7, w: 36, len: 90, color: '#1f5a5a', edge: '#7fd1c1', line: 'rgba(5,24,26,0.5)', sheen: 'rgba(200,242,232,0.22)', tatter: 0.03, wind: 50, lift: 0.08, flare: 0.5, grav: 2100, layer: 'front', seed: 17 },
      { type: 'strip', bone: ['eF', 'hF'], at: 0.15, cols: 3, rows: 5, w: 26, len: 44, color: '#1f5a5a', edge: '#7fd1c1', line: 'rgba(5,24,26,0.45)', sheen: 'rgba(200,242,232,0.2)', tatter: 0.02, wind: 70, lift: 0.1, flare: 0.7, grav: 1900, layer: 'front', seed: 29 },
    ],
  },
  poses: lvtPoses({
    // de pé, postura de reza: o cajado de pé na mão da frente, um palmo à frente do rosto (o chocalho pende ao lado da
    // cara, não em cima dela), a mão de trás aberta no peito, a cabeça baixa
    ready: { hip: [-2, -68], ln: 4, hd: 8, hF: [36, 20], hB: [8, 4], fF: [14, 0], fB: [-18, 0], sa: -88, sg: 76 },
    // defesa: o cajado atravessado na frente, nas duas mãos, a ponta de conchas para fora e para o alto
    guard: { hip: [-6, -64], ln: -2, hd: 6, hF: [34, -2], hB: [12, 22], fF: [20, 0], fB: [-24, 0], sa: -58, sg: 96, sb: 40, sbw: 1 },
    // correndo: o cajado deitado atrás, numa mão, a túnica segura na outra (sa de −90 a −180: a mistura com a guarda é
    // linear e não pode passar pela frente)
    run: { hip: [10, -70], ln: 22, hd: -6, hF: [16, 24], hB: [-18, 12], fF: [20, 0], fB: [-20, 0], sa: -166, sg: 52 },
    // ---- assinatura ----
    lvtReady: { hip: [0, -66], ln: 8, hd: 14, hF: [36, 22], hB: [4, 0], fF: [14, 0], fB: [-16, 0], sa: -88, sg: 76 },
    // chamar: o cajado batido no chão, a mão de trás erguida bem alto, a cabeça para cima
    lvtCall: { hip: [4, -64], ln: 6, hd: -16, hF: [30, 24], hB: [-8, -58], fF: [18, 0], fB: [-20, 0], sa: -84, sg: 94, glow: 1 },
    // escutando: encosta a orelha no cajado
    lvtListen: { hip: [0, -60], ln: 16, hd: 26, hF: [22, 22], hB: [12, 10], fF: [16, 0], fB: [-20, 0], sa: -90, sg: 86 },
    // em cima do Leviatã: agachada, o cajado à frente como rédea
    lvtRide: { hip: [0, -58], ln: 14, hd: -6, hF: [34, -6], hB: [-30, -4], fF: [20, 0], fB: [-22, 0], sa: -18, sg: 72 },
    // sozinha (a serpente ferida): encolhida, abraçada ao cajado encostado no ombro (as conchas atrás da cabeça), olhando
    // o chão
    lvtAlone: { hip: [-4, -60], ln: 22, hd: 34, hF: [18, 28], hB: [16, 22], fF: [12, 0], fB: [-16, 0], sa: -112, sg: 92 },
    // ajoelhada (supremo e vitória): o joelho de trás no chão, as mãos para o alto, o cajado fincado
    lvtKneel: { hip: [0, -38], ln: 4, hd: -14, hF: [24, 26], hB: [2, -8], fF: [22, 0], fB: [-34, -3], sa: -88, sg: 68 },
    lvtSing: { hip: [0, -40], ln: -6, hd: -26, hF: [26, -10], hB: [-14, -54], fF: [22, 0], fB: [-34, -3], sa: -80, sg: 60, glow: 1 },
    lvtAlert: { hip: [-2, -62], ln: 2, hd: -4, hF: [28, 0], hB: [12, 14], fF: [18, 0], fB: [-22, 0], sa: -72, sg: 104, sb: 36, sbw: 1 },
    // ---- locomoção ----
    lvtCrouch: { hip: [0, -46], ln: 18, hd: 4, hF: [26, 24], hB: [6, 20], fF: [18, 0], fB: [-22, 0], sa: -80, sg: 70 },
    lvtRise: { hip: [0, -90], ln: 4, hd: -10, hF: [22, -18], hB: [-16, -30], fF: [12, -30], fB: [-12, -10], sa: -96, sg: 90 },
    lvtApex: { hip: [0, -88], ln: 18, hd: 6, hF: [24, 10], hB: [6, 16], fF: [16, -42], fB: [-6, -30], sa: -60, sg: 80 },
    lvtFall: { hip: [0, -88], ln: 8, hd: 4, hF: [28, -4], hB: [-24, -14], fF: [16, -18], fB: [-14, -6], sa: -110, sg: 92 },
    lvtTuck: { hip: [0, -86], ln: 26, hd: 12, hF: [24, 14], hB: [10, 22], fF: [20, -46], fB: [0, -38], sa: -40, sg: 76 },
    lvtLand: { hip: [2, -48], ln: 22, hd: 8, hF: [30, 28], hB: [-10, 24], fF: [20, 0], fB: [-24, 0], sa: -70, sg: 70 },
    // freada: finca o cajado no chão e para nele
    lvtBrake: { hip: [-10, -60], ln: -8, hd: 4, hF: [40, 14], hB: [-20, 10], fF: [30, 0], fB: [-20, 0], sa: -64, sg: 92 },
    lvtDash: { hip: [14, -62], ln: 30, hd: -10, hF: [20, 26], hB: [-30, 8], fF: [34, 0], fB: [-40, -10], sa: -170, sg: 54 },
    lvtHop: { hip: [-10, -84], ln: -10, hd: 6, hF: [26, 2], hB: [-20, 12], fF: [14, -20], fB: [-22, -28], sa: -100, sg: 92 },
    lvtAirDash: { hip: [0, -86], ln: 40, hd: -14, hF: [36, 6], hB: [-36, 8], fF: [-14, -36], fB: [-36, -26], sa: 4, sg: 80 },
    lvtWall: { hip: [-12, -74], ln: -8, hd: 6, hF: [26, 0], hB: [-26, -20], fF: [10, -32], fB: [-30, -8], sa: -100, sg: 90 },
    lvtWallKick: { hip: [8, -84], ln: 26, hd: -10, hF: [30, 10], hB: [-34, 4], fF: [16, -42], fB: [-40, -10], sa: 10, sg: 80 },
    // ---- apanhando: a cabeça vai primeiro, o cajado escapa para longe do corpo ----
    lvtHitHi: { hip: [-10, -76], ln: -24, hd: -30, hF: [32, 18], hB: [-30, -6], fF: [16, 0], fB: [-22, 0], sa: -130, sg: 90 },
    lvtHitMid: { hip: [-12, -62], ln: 40, hd: 26, hF: [16, 38], hB: [-6, 34], fF: [14, 0], fB: [-26, 0], sa: -60, sg: 80 },
    lvtHitLow: { hip: [-6, -56], ln: 30, hd: -8, hF: [30, 22], hB: [-24, 10], fF: [8, -12], fB: [-26, 0], sa: -110, sg: 84 },
    // ---- cenas ----
    lvtStand: { hip: [0, -72], ln: 0, hd: 4, hF: [22, 14], hB: [-4, 44], fF: [10, 0], fB: [-10, 0], sa: -90, sg: 100 },
    lvtBow: { hip: [-4, -66], ln: 30, hd: 30, hF: [24, 20], hB: [14, 14], fF: [14, 0], fB: [-16, 0], sa: -90, sg: 96 },
  }),
  anims: {
    prejump: { k: [[0, 'ready'], [4, 'lvtCrouch', 'o']], blend: 2 },
    jump: { k: [[0, 'lvtCrouch'], [4, 'lvtRise', 'o'], [20, 'lvtFall', 'sine']], blend: 1 },
    jumpB: { k: [[0, 'lvtCrouch'], [4, { p: 'lvtRise', ln: -10 }, 'o'], [20, 'lvtFall', 'sine']], blend: 1 },
    fall: { k: [[0, 'lvtFall'], [14, { p: 'lvtFall', hd: 8, fB: [-16, -2] }, 'sine']], blend: 5 },
    // segundo pulo: a túnica abre em sino, o cajado gira por cima da cabeça
    jump2: { k: [[0, { p: 'lvtTuck', gh: 0.3 }], [6, { p: 'lvtTuck', sa: -190, rot: 120 }, 'i2'], [12, { p: 'lvtTuck', sa: -300, rot: 300 }, 'o2'], [18, { p: 'lvtFall', rot: 360, gh: 0 }, 'sine']], blend: 1 },
    jump2b: { k: [[0, { p: 'lvtTuck', gh: 0.3 }], [6, { p: 'lvtTuck', sa: 10, rot: -120 }, 'i2'], [12, { p: 'lvtTuck', sa: 110, rot: -300 }, 'o2'], [18, { p: 'lvtFall', rot: -360, gh: 0 }, 'sine']], blend: 1 },
    land: { k: [[0, { p: 'lvtLand', sq: 0.86 }], [4, { p: 'lvtLand', sq: 1 }, 'o'], [12, 'ready', 'sine']], blend: 1 },
    dash: { k: [[0, 'ready'], [2, { p: 'lvtDash', gh: 0.8 }, 'o'], [10, { p: 'lvtDash', gh: 0.5 }], [15, { p: 'ready', gh: 0 }, 'sine']], blend: 1 },
    backdash: { k: [[0, 'ready'], [3, { p: 'lvtHop', gh: 0.6 }, 'o'], [11, { p: 'lvtHop', gh: 0.3 }], [16, { p: 'ready', gh: 0 }, 'sine']], blend: 2 },
    airdash: { k: [[0, { p: 'lvtAirDash', gh: 1 }], [3, { p: 'lvtAirDash', gh: 1 }, 'o'], [11, { p: 'lvtAirDash', gh: 0.4 }], [14, { p: 'lvtFall', gh: 0 }, 'sine']], blend: 1 },
    wallSlide: { k: [[0, { p: 'lvtWall', sq: 0.94 }], [4, { p: 'lvtWall', sq: 1 }, 'o'], [30, { p: 'lvtWall', hd: 12 }, 'sine']], blend: 2 },
    wallJump: { k: [[0, 'lvtWall'], [2, 'lvtWallKick', 'snap'], [6, { p: 'lvtTuck', rot: -140 }, 'o'], [12, { p: 'lvtTuck', rot: -330 }], [18, { p: 'lvtFall', rot: -360 }, 'sine']], blend: 1 },
    // a freada: finca o cajado e para nele; a túnica passa à frente
    brake: { k: [[0, { p: 'lvtBrake', sq: 0.95 }], [5, { p: 'lvtBrake', hip: [-12, -58], sq: 1 }, 'o'], [11, 'lvtReady', 'sine'], [17, 'ready', 'sine']], blend: 2 },
    // em cima do dorso do Leviatã (o Dorso): agachada, equilibrando no cajado
    lvtRideAir: { k: [[0, 'lvtRide'], [8, { p: 'lvtRide', hip: [0, -62], ln: 10, hF: [36, -12] }, 'sine'], [16, 'lvtRide', 'sine'], [26, 'lvtFall', 'sine']], blend: 3 },
    // gestos soltos (camada aditiva sobre a guarda): encosta a orelha no cajado e escuta; sacode o chocalho baixinho
    'fid.lvtListen': {
      k: [[0, 'ready'], [10, { p: 'lvtListen' }, 'o'], [40, { p: 'lvtListen', hd: 30 }, 'sine'], [56, { p: 'lvtListen', hd: 22 }, 'sine'], [70, 'ready', 'sine']],
      blend: 4,
    },
    'fid.lvtRattle': {
      k: [[0, 'ready'], [5, { p: 'ready', hF: [26, 10], hd: 2 }, 'o'], [8, { p: 'ready', hF: [22, 16], sa: -84 }, 'snap'], [11, { p: 'ready', hF: [26, 10], sa: -96 }, 'snap'], [14, { p: 'ready', hF: [22, 16], sa: -86 }, 'snap'], [17, { p: 'ready', hF: [26, 12], sa: -94 }, 'snap'], [26, 'ready', 'sine']],
      blend: 3,
    },
    // reações próprias: a cabeça vai primeiro, o cajado escapa para longe do corpo
    hitHigh: { k: [[0, { p: 'lvtHitHi', hd: -16 }], [3, 'lvtHitHi', 'o'], [9, { p: 'lvtHitHi', hd: -24 }], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    hitMid: { k: [[0, { p: 'lvtHitMid', ln: 24 }], [3, 'lvtHitMid', 'o'], [9, { p: 'lvtHitMid', hd: 20 }], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    hitLow: { k: [[0, 'lvtHitLow'], [3, { p: 'lvtHitLow', hip: [-8, -52], ln: 36 }, 'o'], [9, 'lvtHitLow'], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    // entrada: ajoelhada na espuma (a serpente passa por trás), levanta, sacode o chocalho e finca o cajado
    intro: {
      k: [
        [0, { p: 'lvtKneel', hd: 24 }], [30, { p: 'lvtKneel', hd: 18 }, 'sine'], [46, { p: 'lvtSing', glow: 0.6 }, 'o'], [70, { p: 'lvtSing', hd: -30 }, 'sine'],
        [88, 'lvtStand', 'o'], [98, { p: 'lvtStand', hF: [26, 6], sa: -84 }, 'snap'], [102, { p: 'lvtStand', hF: [22, 12], sa: -96 }, 'snap'], [106, { p: 'lvtStand', hF: [26, 6], sa: -86 }, 'snap'],
        [116, { p: 'lvtCall', glow: 0.8 }, 'o'], [132, 'lvtReady', 'sine'], [146, 'ready', 'sine'],
      ],
      blend: 1,
    },
    // vitória: ajoelha, ergue as mãos e o Leviatã passa em arco atrás dela; no fim, a reverência
    victory: {
      k: [[0, 'ready'], [14, 'lvtKneel', 'o'], [30, 'lvtSing', 'o'], [60, { p: 'lvtSing', hB: [-10, -58] }, 'sine'], [80, 'lvtStand', 'o'], [96, 'lvtBow', 'sine'], [130, 'lvtBow', 'sine']],
      blend: 4,
    },
  },
};

// parada, ela reza: o tronco respira devagar, a cabeça balança pouco, a mão de trás treme de leve e o cajado oscila
CHAR_DEFS.levi.look.idleFn = (out, t) => {
  out[PX.ln] += Math.sin(t * 1.1) * 1.2;
  out[PX.hd] += Math.sin(t * 0.7 + 0.4) * 2.4;
  out[PX['hip.1']] -= Math.max(0, Math.sin(t * 1.1)) * 1.4;
  out[PX['hB.1']] += Math.sin(t * 2.3) * 1.2;
  out[PX['hB.0']] += Math.cos(t * 1.7) * 1;
  out[PX.sa] += Math.sin(t * 0.9) * 1.6;
};
