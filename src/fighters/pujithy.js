// Pujithy, o Eremita (id pujithy, prefixo pjt) · Travessia 2/5 · MOTOR 5.0 (MoveGo). Um velho alto e magro que desce
// da serra de noite, quando a chuva apaga as trilhas. Veste um manto azul-petróleo de lã grossa, com forro verde que
// aparece no avesso das mangas, na barra e na borda do capuz fundo. Do capuz saem o nariz anguloso e uma barba marfim
// em mechas que balançam soltas. As mãos são nodosas. Calça sandálias de corda. A barra do manto é pesada e só
// acompanha o corpo com atraso. Leva um CAJADO de cedro com nós e um gancho na ponta. No gancho pende, por uma corrente
// física, uma LANTERNA de latão: um prisma de seis faces com uma estrela de seis pontas recortada no teto.
//
// A lanterna é a mecânica (moves/pujithy.js). Na mão, ilumina 90 u em volta dele. Pousada no chão (↓ especial),
// ilumina 185 u por 240 quadros vivos.
//
// A Vigília (← especial) lê a luz no instante em que começa. Se os dois estão dentro, a guarda de cedro fica armada mais
// tempo. Sem luz, a janela é curta.
//
// Desenho em draw-pujithy.js e draw-pujithy-rig.js. Perfil de movimento em draw-pujithy-motion.js. HUD em
// draw-pujithy-extra.js. Efeitos em fx/pujithy*.js e sons em audio/sfx-pujithy.js. O cadastro em CHAR_DEFS fica no fim
// de moves/pujithy-extra.js.
'use strict';

// limites de membro (pernas: coxa + canela da pose; braços: o alcance do ombro), em unidades de pose (sem escala)
const PJT_LEG_MAX = 88, PJT_ARM_MAX = 64;
function pjtFit(p) {
  const q = Object.assign({}, p);
  if (q.hip) {
    let hy = q.hip[1];
    for (const f of ['fF', 'fB']) {
      if (!q[f] || q[f][1] < -2) continue;
      const dx = q[f][0] - q.hip[0], need = q[f][1] - Math.sqrt(Math.max(0, PJT_LEG_MAX * PJT_LEG_MAX - dx * dx));
      if (hy < need) hy = need;
    }
    q.hip = [q.hip[0], hy];
    for (const f of ['fF', 'fB']) {
      if (!q[f]) continue;
      const dx = q[f][0] - q.hip[0], dy = q[f][1] - q.hip[1], d = Math.hypot(dx, dy);
      if (d > PJT_LEG_MAX) q[f] = [q.hip[0] + dx / d * PJT_LEG_MAX, q.hip[1] + dy / d * PJT_LEG_MAX];
    }
  }
  for (const h of ['hF', 'hB']) {
    if (!q[h]) continue;
    const d = Math.hypot(q[h][0], q[h][1]);
    if (d > PJT_ARM_MAX) q[h] = [q[h][0] / d * PJT_ARM_MAX, q[h][1] / d * PJT_ARM_MAX];
  }
  return q;
}
// Toda pose declara brilho, giro, rastro, giro vertical, aux e o cajado. O canal aux é o quanto a mão de trás segura a
// barra do manto. No cajado: spear 1 o deixa visível; sa é o ângulo da base para o gancho; sg é a pegada da mão da
// frente, contada a partir da base; sb -1 deixa a mão de trás solta. A pose sem cajado próprio fica com o cajado de
// apoio: quase em pé, a base no chão à frente e o gancho acima do capuz. Nenhum canal vaza para a pose seguinte.
const PJT_POSE_BASE = { glow: 0, rot: 0, aux: 0, gh: 0, turn: 0, spear: 1, sa: -82, sg: 112, sb: -1 };
function pjtPoses(lib) {
  const out = {};
  for (const k in lib) out[k] = pjtFit(Object.assign({}, PJT_POSE_BASE, lib[k]));
  return out;
}

const PJT_DEF = {
  id: 'pujithy',
  name: 'Pujithy, o Eremita',
  short: 'PUJITHY',
  glyph: '灯',
  engine: 5,
  desc: 'Pousa a lanterna no caminho e luta dentro da luz. Com o rival também iluminado, a Vigília de cedro espera mais tempo e responde com uma varrida no lugar. O cajado longo pune quem passa da conta.',
  stats: {
    hp: 960, walkF: 220, walkB: 185, run: 510,
    dashV: 860, dashF: 16, dashInv: [2, 8], bdashV: 820, bdashF: 17, bdashInv: [1, 9],
    jumpV: 1280, jump2V: 1040, jumpX: 300, airAccel: 2100, airMax: 330, jumpPre: 3,
    gravity: 3400, fallMax: 1550, maxJumps: 2, weight: 0.97,
    airDashes: 1, airDashV: 780, airDashF: 14, wallJumpX: 560,
  },
  // cajado de cedro: 186 × 1,01 = 188 u, base no chão e gancho acima do capuz; massa média (o cedro é denso e o
  // MoveGo deixa o embalo atrasar um pouco a ponta). O desenho é o próprio (draw-pujithy.js) e o bo genérico fica escondido
  rig: { scale: 1.01, lw: 11, tw: 15, hr: 19, weapon: 'bo', spearLen: 186, staffMass: 0.55 },
  // o gancho e a lanterna passam do capuz: folga de câmera em cima
  cameraHeadroom: 250,
  look: {
    accent: '#d89b44', ghost: '#f5ebd0', tint: '#398579', glowRGB: '255,214,140',
    smear: 0.6, smearRGB: '216,190,140',
    pjt: {
      robe: '#174852', robeDeep: '#0d2f37', robeHi: '#2c6a75', fold: '#123b44',
      lining: '#398579', liningDeep: '#24604f', liningHi: '#64b0a0',
      skin: '#b8896a', skinShade: '#8c6249', skinHi: '#d7aa86', knuckle: '#9a6e52',
      beard: '#f5ebd0', beardShade: '#cdbf9c', beardDeep: '#a89b7a',
      brass: '#d89b44', brassDeep: '#8a5a1e', brassHi: '#f6cf82', glass: '#fff1c4',
      cedar: '#7a4a2a', cedarDeep: '#4a2c17', cedarHi: '#a8714a', knot: '#3a2212',
      chain: '#7d6a44', chainHi: '#c8ad72', rope: '#9a7f52', ropeDeep: '#5e4a2c', ink: '#0f161a',
    },
    // a lanterna da seleção e do HUD
    lantern: { slot0: 'hex', slot1: 'gear' },
  },
  poses: pjtPoses({
    // guarda do eremita: em pé e meio curvado, o capuz baixo; a mão da frente apoia o cajado (base no chão à frente,
    // gancho acima do capuz, a lanterna pendurada na altura do peito); a mão de trás segura a barra do manto
    ready: { hip: [-2, -86], ln: 8, hd: 8, hF: [30, 26], hB: [8, 46], fF: [30, 0], fB: [-28, 0], aux: 0.4 },
    // em guarda: o cajado atravessado na frente do peito, as duas mãos no cedro
    guard: { hip: [-6, -80], ln: 2, hd: 6, hF: [34, 8], hB: [22, -6], fF: [34, 0], fB: [-32, 0], sa: -62, sg: 96, sb: 44 },
    // correndo: o cajado deitado para a frente, baixo; a lanterna balança no gancho
    run: { hip: [10, -80], ln: 22, hd: -8, hF: [40, 14], hB: [-26, 22], fF: [30, 0], fB: [-34, -10], sa: -30, sg: 64 },
    pjtReady: { hip: [-2, -86], ln: 10, hd: 6, hF: [32, 24], hB: [10, 44], fF: [32, 0], fB: [-28, 0], aux: 0.4 },
    // alerta (o rival perto): ergue um pouco o cajado e olha por baixo do capuz
    pjtAlert: { hip: [-6, -80], ln: 4, hd: 2, hF: [36, 12], hB: [18, 14], fF: [34, 0], fB: [-32, 0], sa: -72, sg: 104 },
    // ---- locomoção ----
    pjtCrouch: { hip: [-2, -56], ln: 22, hd: -2, hF: [36, 24], hB: [8, 40], fF: [34, 0], fB: [-32, 0], sa: -74, sg: 90 },
    pjtRise: { hip: [0, -94], ln: -4, hd: -8, hF: [30, -12], hB: [-28, 10], fF: [16, -30], fB: [-14, -12], sa: -96, sg: 96 },
    pjtApex: { hip: [0, -92], ln: 6, hd: 2, hF: [32, 0], hB: [-22, 16], fF: [22, -38], fB: [-10, -28], sa: -60, sg: 90 },
    // o segundo pulo: encolhe os joelhos no peito e atravessa o cajado na horizontal, como a vara de equilíbrio
    pjtTuck: { hip: [0, -100], ln: 14, hd: 4, hF: [30, -34], hB: [-16, -26], fF: [20, -62], fB: [-8, -54], sa: -18, sg: 84 },
    pjtFall: { hip: [0, -92], ln: 2, hd: 6, hF: [34, -18], hB: [-30, -10], fF: [20, -14], fB: [-18, -4], sa: -100, sg: 100 },
    pjtLand: { hip: [2, -58], ln: 22, hd: -2, hF: [40, 20], hB: [-24, 24], fF: [38, 0], fB: [-36, 0], sa: -70, sg: 96 },
    pjtBrake: { hip: [-16, -64], ln: -12, hd: 8, hF: [48, 14], hB: [-28, -4], fF: [52, 0], fB: [-24, 0], sa: -52, sg: 104 },
    pjtDash: { hip: [14, -70], ln: 28, hd: -12, hF: [40, 16], hB: [-36, 10], fF: [42, 0], fB: [-54, -10], sa: -22, sg: 60 },
    pjtHop: { hip: [-14, -86], ln: -12, hd: 6, hF: [30, 0], hB: [-22, 14], fF: [22, -20], fB: [-26, -26], sa: -96, sg: 104 },
    pjtAirDash: { hip: [0, -90], ln: 28, hd: -14, hF: [42, 4], hB: [-40, 8], fF: [-6, -34], fB: [-36, -22], sa: -10, sg: 60 },
    pjtWall: { hip: [-14, -78], ln: -6, hd: 8, hF: [32, 0], hB: [-30, -22], fF: [12, -34], fB: [-34, -8], sa: -100, sg: 100 },
    pjtWallKick: { hip: [8, -88], ln: 28, hd: -12, hF: [-18, 16], hB: [-36, 6], fF: [16, -42], fB: [-44, -10], sa: -150, sg: 80 },
    // ---- apanhando: o capuz cai para trás, o cajado sai da prumada ----
    pjtHitHi: { hip: [-10, -82], ln: -22, hd: -24, hF: [32, 12], hB: [-34, 8], fF: [34, 0], fB: [-40, 0], sa: -116, sg: 100 },
    pjtHitMid: { hip: [-12, -70], ln: 34, hd: 18, hF: [22, 34], hB: [-6, 36], fF: [32, 0], fB: [-42, 0], sa: -50, sg: 96 },
    pjtHitLow: { hip: [-6, -62], ln: 26, hd: -8, hF: [40, 16], hB: [-28, 10], fF: [18, -12], fB: [-42, 0], sa: -64, sg: 100 },
    // ---- cenas ----
    // de olhos fechados, os dois punhos no cajado, a lanterna apagada no gancho
    pjtStill: { hip: [0, -90], ln: 4, hd: 16, hF: [22, 22], hB: [16, 26], fF: [14, 0], fB: [-14, 0], sa: -88, sg: 116, sb: 104 },
    // ergue o cajado e a lanterna acende no alto
    pjtLift: { hip: [0, -92], ln: -4, hd: -12, hF: [26, -30], hB: [14, 36], fF: [16, 0], fB: [-16, 0], sa: -88, sg: 70, glow: 1 },
    // bate a base no chão
    pjtTap: { hip: [0, -84], ln: 8, hd: 4, hF: [28, 18], hB: [12, 40], fF: [22, 0], fB: [-22, 0], sa: -86, sg: 104, glow: 0.6 },
    // vitória: a mesura do eremita (a mão de trás no peito, o cajado de lado)
    pjtBow: { hip: [-4, -82], ln: 30, hd: 24, hF: [26, 30], hB: [18, 4], fF: [18, 0], fB: [-20, 0], sa: -78, sg: 110 },
    pjtTurnAway: { hip: [2, -88], ln: 6, hd: -6, hF: [28, 24], hB: [6, 46], fF: [12, 0], fB: [-16, 0], sa: -84, sg: 112, aux: 0.6 },
    // derrota no tempo: apoiado no cajado, a cabeça baixa
    pjtLean: { hip: [-4, -72], ln: 30, hd: 26, hF: [24, 14], hB: [20, 18], fF: [20, 0], fB: [-24, 0], sa: -88, sg: 100, sb: 84 },
  }),
  anims: {
    prejump: { k: [[0, 'ready'], [3, 'pjtCrouch', 'o']], blend: 2 },
    jump: { k: [[0, 'pjtCrouch'], [4, 'pjtRise', 'o'], [22, 'pjtFall', 'sine']], blend: 1 },
    jumpB: { k: [[0, 'pjtCrouch'], [4, { p: 'pjtRise', ln: -14 }, 'o'], [22, 'pjtFall', 'sine']], blend: 1 },
    jump2: { k: [[0, { p: 'pjtRise', gh: 0.3 }], [3, { p: 'pjtTuck', gh: 0.5, sq: 0.94 }, 'o'], [9, { p: 'pjtTuck', ln: 22, sa: -6, sq: 1 }, 'sine'], [15, { p: 'pjtApex', gh: 0 }, 'o'], [24, 'pjtFall', 'sine']], blend: 1 },
    jump2b: { k: [[0, { p: 'pjtRise', ln: -10, gh: 0.3 }], [3, { p: 'pjtTuck', ln: -6, gh: 0.5, sq: 0.94 }, 'o'], [9, { p: 'pjtTuck', ln: -12, sa: -40, sq: 1 }, 'sine'], [15, { p: 'pjtApex', ln: -8, gh: 0 }, 'o'], [24, 'pjtFall', 'sine']], blend: 1 },
    fall: { k: [[0, 'pjtFall'], [14, { p: 'pjtFall', hd: 8, fB: [-16, 0] }, 'sine']], blend: 5 },
    land: { k: [[0, { p: 'pjtLand', sq: 0.88 }], [4, { p: 'pjtLand', sq: 1 }, 'o'], [12, 'ready', 'sine']], blend: 1 },
    dash: { k: [[0, 'ready'], [3, { p: 'pjtDash', gh: 0.7 }, 'o'], [11, { p: 'pjtDash', gh: 0.5 }], [16, { p: 'ready', gh: 0 }, 'sine']], blend: 1 },
    backdash: { k: [[0, 'ready'], [3, { p: 'pjtHop', gh: 0.4 }, 'o'], [12, { p: 'pjtHop', gh: 0.2 }], [17, { p: 'ready', gh: 0 }, 'sine']], blend: 2 },
    airdash: { k: [[0, { p: 'pjtAirDash', gh: 0.9 }], [3, { p: 'pjtAirDash', gh: 0.9 }, 'o'], [11, { p: 'pjtAirDash', gh: 0.4 }], [15, { p: 'pjtFall', gh: 0 }, 'sine']], blend: 1 },
    airdashB: { k: [[0, { p: 'pjtHop', gh: 0.7 }], [3, { p: 'pjtHop', ln: -24, gh: 0.7 }, 'o'], [11, { p: 'pjtHop', gh: 0.3 }], [15, { p: 'pjtFall', gh: 0 }, 'sine']], blend: 2 },
    wallSlide: { k: [[0, { p: 'pjtWall', sq: 0.95 }], [4, { p: 'pjtWall', sq: 1 }, 'o'], [30, { p: 'pjtWall', hd: 12 }, 'sine']], blend: 2 },
    wallJump: { k: [[0, 'pjtWall'], [2, 'pjtWallKick', 'snap'], [8, { p: 'pjtFall', ln: 14 }, 'o'], [18, 'pjtFall', 'sine']], blend: 1 },
    brake: { k: [[0, { p: 'pjtBrake', sq: 0.95 }], [5, { p: 'pjtBrake', hip: [-18, -60], sq: 1 }, 'o'], [10, 'pjtReady', 'sine'], [16, 'ready', 'sine']], blend: 2 },
    // gestos soltos (camada aditiva sobre a guarda). Passa os dedos na barba e ajeita uma mecha. Bate na lanterna com
    // os nós dos dedos para a chama assentar (ela balança no gancho). Ergue o cajado um palmo e o assenta de novo.
    'fid.pjtBeard': {
      k: [[0, 'ready'], [10, { p: 'ready', hB: [22, -6], hd: 14 }, 'o'], [18, { p: 'ready', hB: [24, 6], hd: 16 }, 'sine'], [26, { p: 'ready', hB: [22, 14], hd: 12 }, 'sine'],
        [34, { p: 'ready', hB: [20, 2], hd: 14 }, 'sine'], [48, 'ready', 'sine']],
      blend: 3,
    },
    'fid.pjtLantern': {
      k: [[0, 'ready'], [10, { p: 'ready', hB: [40, -40], hd: -10 }, 'o'], [16, { p: 'ready', hB: [44, -46], hd: -12 }, 'snap'], [20, { p: 'ready', hB: [38, -38], hd: -10 }, 'snap'], [40, 'ready', 'sine']],
      blend: 3,
    },
    'fid.pjtStaff': {
      k: [[0, 'ready'], [8, { p: 'ready', hF: [30, 10], hd: 4 }, 'o'], [14, { p: 'ready', hF: [30, 28], hd: 10 }, 'snap'], [18, { p: 'ready', hF: [30, 24] }, 'o'], [32, 'ready', 'sine']],
      blend: 3,
    },
    // reações próprias: o capuz vai primeiro e o cajado sai da prumada
    hitHigh: { k: [[0, { p: 'pjtHitHi', hd: -12 }], [3, 'pjtHitHi', 'o'], [9, { p: 'pjtHitHi', hd: -18 }], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    hitMid: { k: [[0, { p: 'pjtHitMid', ln: 20 }], [3, 'pjtHitMid', 'o'], [9, { p: 'pjtHitMid', hd: 12 }], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    hitLow: { k: [[0, 'pjtHitLow'], [3, { p: 'pjtHitLow', hip: [-8, -56], ln: 32 }, 'o'], [9, 'pjtHitLow'], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    // entrada: parado na chuva de olhos fechados, os dois punhos no cajado e a lanterna apagada. Ergue o cajado e a
    // chama acende no alto. A lanterna balança, ele bate a base no chão duas vezes e entra em guarda.
    intro: {
      k: [
        [0, { p: 'pjtStill', glow: 0 }], [44, { p: 'pjtStill', hd: 12 }, 'sine'], [64, { p: 'pjtLift', glow: 0.2 }, 'sine'], [72, { p: 'pjtLift', glow: 1 }, 'snap'],
        [96, { p: 'pjtTap', sq: 0.97 }, 'o'], [100, { p: 'pjtTap', sq: 1, hF: [28, 24] }, 'snap'], [110, { p: 'pjtTap', hF: [28, 14] }, 'o'], [114, { p: 'pjtTap', hF: [28, 24] }, 'snap'],
        [140, 'ready', 'sine'],
      ],
      blend: 1,
    },
    // vitória: assenta o cajado, faz a mesura com a mão no peito e vira de lado para ir embora
    victory: {
      k: [[0, 'ready'], [12, { p: 'pjtTap', sq: 0.97 }, 'o'], [16, { p: 'pjtTap', sq: 1 }, 'snap'], [36, { p: 'pjtBow', gh: 0 }, 'sine'], [70, { p: 'pjtBow', hd: 28 }, 'sine'],
        [96, 'pjtTurnAway', 'sine'], [130, { p: 'pjtTurnAway', hd: -10 }, 'sine']],
      blend: 4,
    },
    timeLose: { k: [[0, 'ready'], [24, { p: 'pjtLean', glow: 0 }, 'sine']], blend: 4 },
  },
};

// reações do rival nos golpes do Pujithy (valem para o elenco inteiro; só usam poses da biblioteca comum)
Object.assign(GENERIC_ANIMS, {
  // a perna levada pela varrida da Vigília: o pé sai do chão e o corpo gira de costas para o chão
  pjtSwept: { k: [[0, { p: 'hitLow', ln: 26 }], [4, { p: 'flyBack', rot: -36, ln: -30, fF: [44, -46], fB: [24, -30] }, 'o'], [14, { p: 'flyBack', rot: -78 }, 'sine']], blend: 1, hold: 14 },
  // empurrado pelo cabo atravessado (Porteira de Cedro): o peito afunda e os braços abrem
  pjtShoved: { k: [[0, { p: 'hitFwd', ln: -30, hd: -20 }], [4, { p: 'hitFwd', ln: -38, hd: -26, hF: [-24, -10], hB: [-40, 4] }, 'o'], [12, { p: 'hitFwd', ln: -20 }, 'sine']], blend: 1, hold: 12 },
});

// parado: um velho que respira devagar. O peito quase não mexe, a cabeça acompanha um pouco atrasada e a mão do cajado
// aperta e solta o cedro
PJT_DEF.look.idleFn = (out, t) => {
  out[PX.ln] += Math.sin(t * 0.9) * 1.1;
  out[PX.hd] += Math.sin(t * 0.9 - 0.8) * 1.4 + Math.max(0, Math.sin(t * 0.31)) * 1.8;
  out[PX['hip.1']] += Math.sin(t * 1.8) * 0.7;
  out[PX['hF.1']] += Math.sin(t * 1.8 + 0.5) * 0.9;
  out[PX['hB.0']] += Math.sin(t * 0.7 + 1.1) * 1.2;
};
