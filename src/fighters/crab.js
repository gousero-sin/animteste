// The Ocean Dawn · Chama-Maré, o Caranguejo de Casca Emprestada (id crab, prefixo crb) — MOTOR 4.5 (Kinesis).
// Um chama-maré do tamanho de gente que mora na casca que achar. Baixo e largo, o corpo de frente em três quartos porque
// ANDA DE LADO; uma garra enorme no braço da frente (quase do tamanho do tronco) e uma pequena no de trás; dois olhos em
// hastes compridas no alto da cabeça; nas costas, a casca da vez (búzio espiralado, capacete enferrujado ou concha chata).
// No rig a arma é `sigil`: `pl` e `pa` colocam a junta `sigil`, a PONTA DA GARRA GIGANTE, a partir da mão da frente.
// `aux` é a abertura da garra gigante e `nk` a da pequena (0 fechada, 1 aberta).
// A mecânica (CASCA: vestir, absorver, quebrar, a próxima casca que a maré traz) fica em moves/crab.js.
// O desenho fica em draw-crab.js e draw-crab-rig.js, o perfil de movimento em draw-crab-motion.js; efeitos em fx/crab*.js;
// sons em audio/sfx-crab.js.
'use strict';

// limites de membro (o corpo em cadeia gira membro esticado demais em pausas longas)
const CRB_LEG_MAX = 88, CRB_ARM_MAX = 63, CRB_CLAW_LEN = 62;
function crbFit(p) {
  const q = Object.assign({}, p);
  if (q.hip) {
    let hy = q.hip[1];
    for (const f of ['fF', 'fB']) {
      if (!q[f] || q[f][1] < -2) continue;
      const dx = q[f][0] - q.hip[0], need = q[f][1] - Math.sqrt(Math.max(0, CRB_LEG_MAX * CRB_LEG_MAX - dx * dx));
      if (hy < need) hy = need;
    }
    q.hip = [q.hip[0], hy];
    for (const f of ['fF', 'fB']) {
      if (!q[f]) continue;
      const dx = q[f][0] - q.hip[0], dy = q[f][1] - q.hip[1], d = Math.hypot(dx, dy);
      if (d > CRB_LEG_MAX) q[f] = [q.hip[0] + dx / d * CRB_LEG_MAX, q.hip[1] + dy / d * CRB_LEG_MAX];
    }
  }
  for (const h of ['hF', 'hB']) {
    if (!q[h]) continue;
    const d = Math.hypot(q[h][0], q[h][1]);
    if (d > CRB_ARM_MAX) q[h] = [q[h][0] / d * CRB_ARM_MAX, q[h][1] / d * CRB_ARM_MAX];
  }
  // a garra gigante segue o antebraço quando a pose não diz para onde ela aponta
  if (q.pa === undefined && q.hF) q.pa = Math.round(Math.atan2(q.hF[1], q.hF[0]) * 180 / Math.PI);
  return q;
}
// toda pose declara as duas garras, o giro e a rotação (senão um ajuste de uma chave vaza para as seguintes)
function crbPoses(lib) {
  const out = {};
  for (const k in lib) out[k] = crbFit(Object.assign({ aux: 0.2, nk: 0.2, pl: CRB_CLAW_LEN, turn: 0, rot: 0 }, lib[k]));
  return out;
}

// o que ele faz com quem apanha: afundado na areia, preso numa bolha, pendurado na pinça, sacudido
Object.assign(GENERIC_ANIMS, {
  // afundado até a cintura: as pernas dobradas somem no monte de areia, os braços se debatem
  crbSunk: {
    k: [[0, { hip: [0, -50], ln: 10, hd: 8, hF: [38, -34], hB: [-30, -40], fF: [16, 0], fB: [-16, 0] }],
      [8, { hip: [0, -46], ln: -8, hd: -10, hF: [30, -52], hB: [-36, -28], fF: [16, 0], fB: [-16, 0] }, 'sine'],
      [16, { hip: [0, -50], ln: 10, hd: 8, hF: [38, -34], hB: [-30, -40], fF: [16, 0], fB: [-16, 0] }, 'sine']],
    blend: 3,
  },
  // dentro da bolha: encolhido, boiando, a mão na parede da bolha
  crbBubbled: {
    k: [[0, { hip: [0, -92], ln: 22, hd: 12, hF: [36, -12], hB: [-22, -4], fF: [20, -34], fB: [-14, -26], rot: -10 }],
      [20, { hip: [0, -94], ln: 14, hd: 4, hF: [40, -30], hB: [-26, -14], fF: [24, -40], fB: [-12, -30], rot: 10 }, 'sine'],
      [40, { hip: [0, -92], ln: 22, hd: 12, hF: [36, -12], hB: [-22, -4], fF: [20, -34], fB: [-14, -26], rot: -10 }, 'sine']],
    blend: 4,
  },
  // pendurado pela cintura na pinça: as pernas pedalam no ar
  crbPinched: {
    k: [[0, { hip: [0, -92], ln: -16, hd: -18, hF: [34, -30], hB: [-26, -34], fF: [22, -6], fB: [-12, -16] }],
      [6, { hip: [0, -92], ln: -10, hd: -10, hF: [30, -20], hB: [-30, -40], fF: [8, -18], fB: [-20, -2] }, 'sine'],
      [12, { hip: [0, -92], ln: -16, hd: -18, hF: [34, -30], hB: [-26, -34], fF: [22, -6], fB: [-12, -16] }, 'sine']],
    blend: 2,
  },
  // sacudido de um lado para o outro (o supremo)
  crbShaken: {
    k: [[0, { hip: [0, -92], ln: -40, hd: -30, hF: [50, -50], hB: [20, -60], fF: [40, -20], fB: [20, -30] }],
      [5, { hip: [0, -92], ln: 30, hd: 26, hF: [-10, 30], hB: [-30, 20], fF: [-30, -10], fB: [-40, -24] }, 'o'],
      [10, { hip: [0, -92], ln: -40, hd: -30, hF: [50, -50], hB: [20, -60], fF: [40, -20], fB: [20, -30] }, 'o']],
    blend: 1,
  },
});

CHAR_DEFS.crab = {
  id: 'crab',
  name: 'Chama-Maré, o Caranguejo de Casca Emprestada',
  short: 'CHAMA-MARÉ',
  glyph: '蟹',
  engine: 4.5,
  desc: 'Mora na casca que achar: com ela absorve dano; sem ela fica rápido e frágil até a maré trazer outra. ← + especial chuta a casca.',
  stats: {
    hp: 1050, walkF: 240, walkB: 240, run: 600,
    dashV: 980, dashF: 14, dashInv: [2, 9], bdashV: 920, bdashF: 16, bdashInv: [1, 10],
    jumpV: 1200, jump2V: 940, jumpX: 320, airAccel: 2300, airMax: 350, jumpPre: 4,
    gravity: 3450, fallMax: 1500, maxJumps: 2, weight: 1.0,
    airDashes: 1, airDashV: 920, airDashF: 16, wallJumpX: 640,
  },
  rig: { scale: 1, lw: 15, tw: 22, hr: 15, weapon: 'sigil' },
  look: {
    accent: '#f08a3c', ghost: '#ffc08a', tint: '#c9541e', glowRGB: '240,170,90',
    smear: 0.85, smearRGB: '201,84,30',
    // a carapaça e as patas
    shell: { base: '#c9541e', shade: '#9a3c14', hi: '#f2803e', rust: '#7a3b1d', dot: '#e8a060' },
    claw: { base: '#f0d9a8', shade: '#cfae78', hi: '#fff3d6', tip: '#3a2010', red: '#d4542a' },
    joint: { base: '#2a6f8f', hi: '#5fa8c6', ink: '#0e2a38' },
    pearl: { base: '#dfe7e2', shade: '#b8c6c0', hi: '#ffffff', pink: '#f2c8c0', ink: '#3c3530' },
    iron: { base: '#8a5a3a', shade: '#5e3a22', hi: '#c48a5a', rust: '#a8521e', rivet: '#e0b080' },
    soft: { base: '#f4c4b0', shade: '#d89a86', hi: '#ffe6da' },
    weed: { base: '#5f8f3a', shade: '#3a5e22', hi: '#9cc46a' },
    ink: '#1d0f08',
  },
  poses: crbPoses({
    // guarda: largo e baixo, a garra gigante na frente do peito, a pequena recolhida; as hastes olham para lados diferentes
    ready: { hip: [-2, -56], ln: 8, hd: -4, hF: [42, -10], pa: -14, hB: [24, 10], fF: [56, 0], fB: [-56, 0], aux: 0.25, nk: 0.2 },
    // defesa: a garra gigante sobe como escudo, a casca se encolhe atrás
    guard: { hip: [-6, -52], ln: 6, hd: 6, hF: [30, -40], pa: -72, hB: [18, -4], fF: [54, 0], fB: [-56, 0], aux: 0, nk: 0 },
    // corrida de lado: baixinho, os braços colados, as patas batendo
    run: { hip: [6, -52], ln: 16, hd: -4, hF: [34, -2], pa: -6, hB: [10, 14], fF: [44, 0], fB: [-44, 0], aux: 0, nk: 0 },
    // ---- assinatura ----
    crbReady: { hip: [-2, -56], ln: 8, hd: -4, hF: [42, -10], pa: -14, hB: [24, 10], fF: [56, 0], fB: [-56, 0], aux: 0.25, nk: 0.2 },
    // sem casca: rente ao chão, as patas abertas para fugir, o corpo curvado para a frente e a garra gigante erguida
    // na frente da cara como escudo (a pequena aberta, de medo)
    crbNaked: { hip: [-14, -34], ln: 30, hd: 16, hF: [24, -30], pa: -74, hB: [30, 0], fF: [66, 0], fB: [-68, 0], aux: 0.35, nk: 0.8 },
    // enterrado: some na areia, só as hastes de fora
    crbBurrow: { hip: [0, -28], ln: 42, hd: 22, hF: [40, 30], pa: 40, hB: [24, 34], fF: [34, 0], fB: [-34, 0], aux: 0, nk: 0 },
    // o aceno do chama-maré: a garra gigante lá em cima, aberta
    crbWaveHi: { hip: [-2, -62], ln: -6, hd: -12, hF: [10, -60], pa: -92, hB: [24, 6], fF: [52, 0], fB: [-54, 0], aux: 0.9, nk: 0.3 },
    crbWaveLo: { hip: [-2, -56], ln: 6, hd: -4, hF: [36, -34], pa: -48, hB: [24, 8], fF: [52, 0], fB: [-54, 0], aux: 0.4, nk: 0.3 },
    crbAlert: { hip: [-8, -50], ln: 10, hd: 2, hF: [36, -30], pa: -50, hB: [26, 0], fF: [56, 0], fB: [-58, 0], aux: 0.55, nk: 0.45 },
    // limpa a garra gigante com a pequena
    crbClean: { hip: [-2, -54], ln: 14, hd: 10, hF: [30, 4], pa: 10, hB: [36, 2], fF: [56, 0], fB: [-56, 0], aux: 0.1, nk: 0.8 },
    // ---- locomoção ----
    crbCrouch: { hip: [-2, -40], ln: 20, hd: 6, hF: [38, 12], pa: 0, hB: [22, 22], fF: [54, 0], fB: [-54, 0] },
    crbRise: { hip: [0, -86], ln: -8, hd: -12, hF: [28, -40], pa: -70, hB: [-20, -30], fF: [18, -30], fB: [-16, -20], aux: 0.5, nk: 0.5 },
    crbApex: { hip: [0, -88], ln: 12, hd: 0, hF: [44, -14], pa: -20, hB: [-24, -10], fF: [26, -34], fB: [-24, -30], aux: 0.4, nk: 0.4 },
    crbFall: { hip: [0, -86], ln: 4, hd: 6, hF: [40, -24], pa: -40, hB: [-30, -24], fF: [24, -12], fB: [-24, -6], aux: 0.6, nk: 0.6 },
    crbTuck: { hip: [0, -84], ln: 30, hd: 14, hF: [26, 14], pa: 30, hB: [12, 18], fF: [22, -40], fB: [4, -36], aux: 0, nk: 0 },
    crbLand: { hip: [-4, -36], ln: 24, hd: 12, hF: [40, 20], pa: 20, hB: [-20, 26], fF: [56, 0], fB: [-56, 0] },
    // freada: as patas de trás cravam e o corpo gira para o lado
    crbBrake: { hip: [-14, -48], ln: 20, hd: 10, hF: [46, -6], pa: -10, hB: [-16, -18], fF: [52, 0], fB: [-56, 0], aux: 0.5 },
    crbDash: { hip: [14, -52], ln: 28, hd: -4, hF: [34, 12], pa: 6, hB: [-30, 6], fF: [52, -6], fB: [-46, -2], aux: 0 },
    crbHop: { hip: [-12, -78], ln: -14, hd: 6, hF: [34, -24], pa: -40, hB: [-14, -6], fF: [22, -20], fB: [-22, -26], aux: 0.5, nk: 0.5 },
    crbAirDash: { hip: [0, -86], ln: 30, hd: -6, hF: [44, 0], pa: 0, hB: [-34, 6], fF: [16, -30], fB: [-36, -22], aux: 0.2 },
    crbWall: { hip: [-14, -70], ln: -10, hd: 8, hF: [30, 4], pa: 20, hB: [-30, -24], fF: [12, -32], fB: [-34, -8] },
    crbWallKick: { hip: [8, -80], ln: 28, hd: -10, hF: [-20, 14], pa: 140, hB: [-36, 4], fF: [16, -44], fB: [-44, -10] },
    // ---- cenas ----
    crbClack: { hip: [-2, -56], ln: 8, hd: -8, hF: [40, -30], pa: -40, hB: [24, 6], fF: [54, 0], fB: [-54, 0], aux: 1, nk: 0.2 },
    crbShake: { hip: [-4, -52], ln: 20, hd: 16, hF: [36, 4], pa: 10, hB: [20, 14], fF: [54, 0], fB: [-54, 0], aux: 0.2, nk: 0.2 },
    crbPeek: { hip: [-2, -38], ln: 36, hd: 4, hF: [44, 18], pa: -10, hB: [28, 24], fF: [40, 0], fB: [-40, 0], aux: 0.3 },
  }),
  anims: {
    // o pulo é curto e de lado: ele agacha, as patas estalam e o corpo sobe de banda
    prejump: { k: [[0, 'ready'], [4, { p: 'crbCrouch', sq: 0.88 }, 'o']], blend: 2 },
    jump: { k: [[0, 'crbCrouch'], [4, 'crbRise', 'o'], [14, 'crbApex', 'sine'], [24, 'crbFall', 'sine']], blend: 1 },
    jumpB: { k: [[0, 'crbCrouch'], [4, { p: 'crbRise', ln: -16 }, 'o'], [14, { p: 'crbApex', ln: -4 }, 'sine'], [24, 'crbFall', 'sine']], blend: 1 },
    fall: { k: [[0, 'crbFall'], [18, { p: 'crbFall', hd: 10, hF: [42, -34], aux: 0.8 }, 'sine']], blend: 5 },
    // segundo pulo: encolhe na casca e rola de banda
    jump2: { k: [[0, { p: 'crbTuck', rot: 0, gh: 0.3 }], [8, { p: 'crbTuck', rot: 130 }, 'i2'], [16, { p: 'crbTuck', rot: 280 }], [24, { p: 'crbFall', rot: 360, gh: 0 }, 'sine']], blend: 1 },
    jump2b: { k: [[0, { p: 'crbTuck', rot: 0, gh: 0.3 }], [8, { p: 'crbTuck', rot: -130 }, 'i2'], [16, { p: 'crbTuck', rot: -280 }], [24, { p: 'crbFall', rot: -360, gh: 0 }, 'sine']], blend: 1 },
    // pouso: as oito patas abrem e o corpo assenta com um quique curto
    land: { k: [[0, { p: 'crbLand', sq: 0.84 }], [4, { p: 'crbCrouch', sq: 1 }, 'o'], [14, 'ready', 'sine']], blend: 1 },
    dash: { k: [[0, 'ready'], [3, { p: 'crbDash', gh: 0.7 }, 'o'], [10, { p: 'crbDash', gh: 0.4 }], [14, { p: 'crbCrouch', gh: 0 }, 'o'], [20, 'ready', 'sine']], blend: 1 },
    backdash: { k: [[0, 'ready'], [3, { p: 'crbHop', gh: 0.6 }, 'o'], [11, { p: 'crbHop', gh: 0.3 }], [16, { p: 'crbCrouch', gh: 0 }, 'o'], [22, 'ready', 'sine']], blend: 2 },
    airdash: { k: [[0, { p: 'crbAirDash', gh: 1 }], [3, { p: 'crbAirDash', gh: 0.9 }, 'o'], [12, { p: 'crbAirDash', gh: 0.4 }], [18, { p: 'crbFall', gh: 0 }, 'sine']], blend: 1 },
    wallSlide: { k: [[0, { p: 'crbWall', sq: 0.94 }], [4, { p: 'crbWall', sq: 1 }, 'o'], [30, { p: 'crbWall', hd: 12 }, 'sine']], blend: 2 },
    wallJump: { k: [[0, 'crbWall'], [2, 'crbWallKick', 'snap'], [8, { p: 'crbTuck', rot: -130 }, 'o'], [15, { p: 'crbTuck', rot: -320 }], [22, { p: 'crbFall', rot: -360 }, 'sine']], blend: 1 },
    brake: { k: [[0, { p: 'crbBrake', sq: 0.92 }], [5, { p: 'crbBrake', sq: 1 }, 'o'], [10, { p: 'crbCrouch' }, 'o'], [18, 'ready', 'sine']], blend: 2 },
    // entrada: sai da areia de banda, sacode a areia da casca, estala a garra duas vezes e acena
    intro: {
      k: [
        [0, { p: 'crbBurrow', vis: 0 }], [20, { p: 'crbBurrow', vis: 0 }], [30, { p: 'crbPeek', vis: 1 }, 'o'], [48, { p: 'crbPeek', hd: -10 }, 'sine'],
        [62, { p: 'crbCrouch', sq: 0.9 }, 'o'], [74, { p: 'crbShake', sq: 1 }, 'o'], [80, { p: 'crbShake', ln: 6, hd: -6 }, 'o'], [86, { p: 'crbShake', ln: 24, hd: 18 }, 'o'], [92, 'crbShake', 'o'],
        [104, 'crbClack', 'o'], [108, { p: 'crbClack', aux: 0 }, 'snap'], [114, 'crbClack', 'o'], [118, { p: 'crbClack', aux: 0 }, 'snap'],
        [132, 'crbWaveHi', 'o'], [146, 'crbWaveLo', 'sine'], [160, 'ready', 'sine'],
      ],
      blend: 1,
    },
    // vitória: o aceno completo do chama-maré, a garra gigante sobe e desce chamando a maré
    victory: {
      k: [[0, 'ready'], [12, 'crbWaveLo', 'o'], [26, 'crbWaveHi', 'o'], [40, 'crbWaveLo', 'sine'], [54, 'crbWaveHi', 'o'], [68, 'crbWaveLo', 'sine'],
        [82, { p: 'crbWaveHi', hd: -18 }, 'o'], [100, { p: 'crbClack', aux: 0.9 }, 'sine'], [106, { p: 'crbClack', aux: 0 }, 'snap'], [120, { p: 'crbWaveHi', aux: 1 }, 'o']],
      blend: 4,
    },
    // gestos soltos (camada aditiva do 4.5): começam e terminam na guarda
    'fid.crbWave': { k: [[0, 'ready'], [10, { p: 'ready', hF: [24, -46], pa: -80, aux: 0.8 }, 'o'], [20, { p: 'ready', hF: [36, -24], pa: -40, aux: 0.4 }, 'sine'], [30, { p: 'ready', hF: [24, -46], pa: -80, aux: 0.8 }, 'o'], [44, 'ready', 'sine']], blend: 4 },
    'fid.crbClean': { k: [[0, 'ready'], [10, { p: 'crbClean' }, 'o'], [16, { p: 'crbClean', hB: [44, -4], nk: 0.2 }, 'sine'], [22, { p: 'crbClean', hB: [32, 6], nk: 0.9 }, 'sine'], [28, { p: 'crbClean', hB: [46, -6], nk: 0.2 }, 'sine'], [40, 'ready', 'sine']], blend: 4 },
    'fid.crbClick': { k: [[0, 'ready'], [6, { p: 'ready', aux: 1 }, 'o'], [9, { p: 'ready', aux: 0 }, 'snap'], [13, { p: 'ready', aux: 1 }, 'o'], [16, { p: 'ready', aux: 0 }, 'snap'], [26, 'ready', 'sine']], blend: 4 },
  },
};

// parado: o corpo sobe e desce pelas patas e as garras mexem sozinhas, como quem cata comida na areia
CHAR_DEFS.crab.look.idleFn = (out, t) => {
  const b = Math.sin(t * 1.7), sway = Math.sin(t * 0.9);
  out[PX['hip.1']] += b * 1.4;
  out[PX['hip.0']] += sway * 1.6;
  out[PX.ln] += sway * 1.6;
  out[PX.hd] += Math.sin(t * 0.7) * 2;
  out[PX['hB.0']] += Math.sin(t * 2.3) * 2.4;
  out[PX['hB.1']] += Math.cos(t * 2.3) * 2.4;
  out[PX.nk] = clamp(out[PX.nk] + Math.max(0, Math.sin(t * 2.3)) * 0.35, 0, 1);
  out[PX['hF.1']] += Math.sin(t * 1.1 + 1) * 1.6;
};
