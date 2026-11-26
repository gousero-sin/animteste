// The Ember Crucible — Pirra, a Ferreira da Têmpera (MOTOR 4.5 "Kinesis").
// Mestra cuteleira da Grande Forja. Não entra na luta com a espada pronta: segura um lingote-lâmina chanfrado preso nas
// mandíbulas de uma longa tenaz de ferreiro, aquece o aço bruto no corpo do rival (e no Sopro do Fole) até o rubro e o
// branco incandescente, e o mergulha no vapor chiando do Banho de Têmpera para travar o Aço Temperado cristalino.
// Silhueta: ombros fortes, avental pesado de couro chamuscado com fivelas de latão, antebraços enfaixados até os punhos,
// trança grossa que termina em ponteira de cobre em brasa e óculos de forja na testa (abaixados nos olhos na Têmpera).
// O cadastro em CHAR_DEFS.pirra acontece somente no fim de src/moves/pirra-combos.js, com os 49 golpes prontos.
'use strict';

const PIR_LEG_MAX = 88, PIR_ARM_MAX = 63;
function pirFit(p) {
  const q = Object.assign({}, p);
  if (q.hip) {
    let hy = q.hip[1];
    for (const f of ['fF', 'fB']) {
      if (!q[f] || q[f][1] < -2) continue;
      const dx = q[f][0] - q.hip[0], need = q[f][1] - Math.sqrt(Math.max(0, PIR_LEG_MAX * PIR_LEG_MAX - dx * dx));
      if (hy < need) hy = need;
    }
    q.hip = [q.hip[0], hy];
    for (const f of ['fF', 'fB']) {
      if (!q[f]) continue;
      const dx = q[f][0] - q.hip[0], dy = q[f][1] - q.hip[1], d = Math.hypot(dx, dy);
      if (d > PIR_LEG_MAX) q[f] = [q.hip[0] + dx / d * PIR_LEG_MAX, q.hip[1] + dy / d * PIR_LEG_MAX];
    }
  }
  for (const h of ['hF', 'hB']) {
    if (!q[h]) continue;
    const d = Math.hypot(q[h][0], q[h][1]);
    if (d > PIR_ARM_MAX) q[h] = [q[h][0] / d * PIR_ARM_MAX, q[h][1] / d * PIR_ARM_MAX];
  }
  return q;
}

// Toda pose normaliza os canais extras e a empunhadura da tenaz-lâmina (spear/sa/sg/sb/sbw) para zero vazamento:
//   aux = abertura das mandíbulas da tenaz (0 fechada travando o lingote, 1 aberta para pinçar);
//   nk  = gesto da mão de trás (0 normal na tenaz/livre, 1 martelo de forja em punho, 2 limpando a testa).
function pirPoses(lib) {
  const out = {};
  for (const k in lib) {
    out[k] = pirFit(Object.assign({
      glow: 0, rot: 0, aux: 0, nk: 0, pl: 0, pa: 0,
      spear: 1, sa: -18, sg: 38, sb: 12, sbw: 1,
    }, lib[k]));
  }
  return out;
}

const PIR_DEF = {
  id: 'pirra',
  name: 'Pirra, a Ferreira da Têmpera',
  short: 'PIRRA',
  glyph: '鍛',
  engine: 4.5,
  desc: 'Aquece o lingote a cada golpe, de Rubro a Branco. ← + especial mergulha o aço no vapor e trava o Aço Temperado; passar de 100° vira Escória.',
  stats: {
    hp: 930, walkF: 255, walkB: 220, run: 600,
    dashV: 980, dashF: 15, dashInv: [2, 8], bdashV: 870, bdashF: 16, bdashInv: [1, 9],
    jumpV: 1290, jump2V: 1040, jumpX: 330, airAccel: 2350, airMax: 365, jumpPre: 4,
    gravity: 3350, fallMax: 1560, maxJumps: 2, weight: 1.35,
    airDashes: 1, airDashV: 960, airDashF: 14, wallJumpX: 640,
  },
  rig: { scale: 1.02, lw: 15, tw: 18, hr: 20, weapon: 'spear', spearLen: 118, staffMass: 0.72 },
  look: {
    accent: '#ff6e24', ghost: '#ffb685', tint: '#ff7b24', glowRGB: '255,140,50',
    smear: 1.05, smearRGB: '255,110,36',
    pir: {
      ink: '#121014', iron: '#242126', ironHi: '#524b59', leather: '#5c331e', leatherSh: '#3a1e10', leatherHi: '#854e32',
      brass: '#c9963b', brassHi: '#f2ca74', ruby: '#d93829', ember: '#ff7b24', white: '#fff3c4', cyan: '#6be2f5',
      cyanHi: '#e6fcff', slag: '#3a3538', wrap: '#dfd5c5', wrapSh: '#a89b88',
    },
    skin: { base: '#c48a64', shade: '#946142', hi: '#dfa67e', line: '#121014' },
    // Avental de couro dividido na frente e tira lateral pesada de ferramentas atrás: couro grosso (grav alto),
    // desenhados sob medida em draw-pirra.js com fivelas, rebites e borda chamuscada.
    cloth: [
      { type: 'strip', pir: 'apronB', bone: ['hip', 'neck'], at: 0.04, cols: 3, rows: 5, w: 18, len: 46, color: 'rgba(0,0,0,0)', line: 'rgba(0,0,0,0)', tatter: 0, wind: 70, lift: 0.08, flare: 0.3, grav: 2400, layer: 'back', seed: 41 },
      { type: 'strip', pir: 'apronF', bone: ['hip', 'kF'], at: 0.14, cols: 3, rows: 5, w: 22, len: 50, color: 'rgba(0,0,0,0)', line: 'rgba(0,0,0,0)', tatter: 0, wind: 55, lift: 0.08, flare: 0.35, grav: 2450, layer: 'front', seed: 47 },
    ],
  },
  poses: pirPoses({
    // Guarda plantada de ferreira: base firme, tenaz segura com as duas mãos sustentando o lingote pesado à frente
    ready: { hip: [-4, -78], ln: 8, hd: -4, hF: [34, 10], hB: [10, 22], fF: [36, 0], fB: [-34, 0], sa: -18, sg: 38, sb: 12, sbw: 1 },
    guard: { hip: [-8, -74], ln: 4, hd: 2, hF: [32, -16], hB: [24, 14], fF: [38, 0], fB: [-38, 0], sa: -76, sg: 54, sb: 20, sbw: 1 },
    run: { hip: [10, -76], ln: 24, hd: -10, hF: [22, 18], hB: [-18, 26], fF: [26, 0], fB: [-28, -10], sa: 12, sg: 44, sb: -1, sbw: 0 },
    // Posturas moduladas pelo estado da Têmpera (draw-pirra-motion.js)
    pirTemper: { hip: [-2, -82], ln: 2, hd: -6, hF: [38, -2], hB: [14, 14], fF: [38, 0], fB: [-34, 0], sa: -28, sg: 36, sb: 12, sbw: 1, glow: 0.45 },
    pirSlagPose: { hip: [-8, -72], ln: 16, hd: 8, hF: [30, 22], hB: [6, 30], fF: [34, 0], fB: [-34, 0], sa: 10, sg: 40, sb: 14, sbw: 1 },
    pirAlert: { hip: [-6, -74], ln: 10, hd: -4, hF: [36, -6], hB: [16, 12], fF: [40, 0], fB: [-36, 0], sa: -42, sg: 44, sb: 14, sbw: 1 },
    // Locomoção
    pirCrouch: { hip: [-2, -52], ln: 24, hd: -6, hF: [30, 26], hB: [8, 34], fF: [34, 0], fB: [-34, 0], sa: 6, sg: 42, sb: 14, sbw: 1 },
    pirRise: { hip: [0, -92], ln: 2, hd: -12, hF: [30, -22], hB: [6, -6], fF: [20, -32], fB: [-12, -14], sa: -48, sg: 40, sb: 12, sbw: 1 },
    pirApex: { hip: [0, -90], ln: 12, hd: -2, hF: [34, -4], hB: [8, 12], fF: [24, -42], fB: [-8, -32], sa: -14, sg: 40, sb: 12, sbw: 1 },
    pirFall: { hip: [0, -90], ln: 8, hd: 4, hF: [32, 8], hB: [-16, 16], fF: [22, -12], fB: [-18, -4], sa: 18, sg: 42, sb: -1, sbw: 0 },
    pirTuck: { hip: [0, -86], ln: 24, hd: 8, hF: [26, 14], hB: [10, 22], fF: [24, -46], fB: [4, -38], sa: 32, sg: 48, sb: 16, sbw: 1 },
    pirLand: { hip: [2, -52], ln: 26, hd: -4, hF: [34, 24], hB: [8, 30], fF: [38, 0], fB: [-40, 0], sa: 14, sg: 42, sb: 14, sbw: 1 },
    pirBrake: { hip: [-14, -64], ln: -10, hd: 6, hF: [36, 4], hB: [-24, 14], fF: [48, 0], fB: [-26, 0], sa: -30, sg: 44, sb: -1, sbw: 0 },
    pirDash: { hip: [14, -64], ln: 34, hd: -14, hF: [38, 10], hB: [14, 20], fF: [42, -4], fB: [-50, -10], sa: -6, sg: 36, sb: 10, sbw: 1 },
    pirHop: { hip: [-12, -86], ln: -12, hd: 4, hF: [28, 4], hB: [-20, 14], fF: [24, -18], fB: [-24, -26], sa: -24, sg: 42, sb: -1, sbw: 0 },
    pirAirDash: { hip: [0, -88], ln: 36, hd: -16, hF: [44, 0], hB: [18, 10], fF: [-18, -36], fB: [-44, -26], sa: -4, sg: 34, sb: 10, sbw: 1 },
    pirWall: { hip: [-14, -74], ln: -8, hd: 8, hF: [28, 6], hB: [-28, -22], fF: [12, -34], fB: [-34, -8], sa: -86, sg: 48, sb: -1, sbw: 0 },
    pirWallKick: { hip: [8, -86], ln: 28, hd: -10, hF: [34, 8], hB: [-32, 6], fF: [18, -42], fB: [-42, -10], sa: -12, sg: 38, sb: -1, sbw: 0 },
    // Reações de dano
    pirHitHi: { hip: [-10, -80], ln: -22, hd: -26, hF: [28, 18], hB: [-32, 8], fF: [28, 0], fB: [-34, 0], sa: -54, sg: 46, sb: -1, sbw: 0 },
    pirHitMid: { hip: [-14, -68], ln: 36, hd: 18, hF: [18, 34], hB: [-16, 32], fF: [30, 0], fB: [-38, 0], sa: 28, sg: 46, sb: -1, sbw: 0 },
    pirHitLow: { hip: [-6, -58], ln: 28, hd: -8, hF: [34, 22], hB: [-28, 14], fF: [18, -12], fB: [-38, 0], sa: 16, sg: 44, sb: -1, sbw: 0 },
    // Entrada e vitória: martela o lingote, escuta o timbre e ergue o aço temperado
    pirForgeKneel: { hip: [-4, -50], ln: 28, hd: 12, hF: [34, 26], hB: [18, -22], fF: [36, 0], fB: [-38, 0], sa: 4, sg: 42, sb: -1, sbw: 0, nk: 1 },
    pirHammerUp: { hip: [-4, -56], ln: 18, hd: 6, hF: [34, 22], hB: [6, -54], fF: [36, 0], fB: [-38, 0], sa: 2, sg: 42, sb: -1, sbw: 0, nk: 1 },
    pirHammerHit: { hip: [2, -48], ln: 32, hd: 14, hF: [36, 26], hB: [38, 16], fF: [38, 0], fB: [-38, 0], sa: 6, sg: 42, sb: -1, sbw: 0, nk: 1, glow: 0.7 },
    pirQuenchLift: { hip: [0, -86], ln: -8, hd: -18, hF: [24, -44], hB: [4, -26], fF: [26, 0], fB: [-26, 0], sa: -78, sg: 34, sb: 10, sbw: 1, glow: 0.9 },
    pirSalute: { hip: [-2, -82], ln: 4, hd: -4, hF: [32, -8], hB: [-14, 22], fF: [28, 0], fB: [-26, 0], sa: -86, sg: 46, sb: -1, sbw: 0, glow: 0.5 },
  }),
  anims: {
    prejump: { k: [[0, 'ready'], [4, 'pirCrouch', 'o']], blend: 2 },
    jump: { k: [[0, 'pirCrouch'], [4, 'pirRise', 'o'], [14, 'pirApex', 'sine'], [22, 'pirFall', 'sine']], blend: 1 },
    jumpB: { k: [[0, 'pirCrouch'], [4, { p: 'pirRise', ln: -12 }, 'o'], [14, 'pirApex', 'sine'], [22, 'pirFall', 'sine']], blend: 1 },
    fall: { k: [[0, 'pirFall'], [16, { p: 'pirFall', hd: 8, fB: [-20, -2] }, 'sine']], blend: 5 },
    jump2: { k: [[0, { p: 'pirTuck', gh: 0.4 }], [5, { p: 'pirTuck', rot: 120 }, 'i2'], [12, { p: 'pirTuck', rot: 320 }, 'o2'], [19, { p: 'pirFall', rot: 360, gh: 0 }, 'sine']], blend: 1 },
    jump2b: { k: [[0, { p: 'pirTuck', gh: 0.4 }], [5, { p: 'pirTuck', rot: -120 }, 'i2'], [12, { p: 'pirTuck', rot: -320 }, 'o2'], [19, { p: 'pirFall', rot: -360, gh: 0 }, 'sine']], blend: 1 },
    land: { k: [[0, { p: 'pirLand', sq: 0.86 }], [5, { p: 'pirLand', sq: 1 }, 'o'], [14, 'ready', 'sine']], blend: 1 },
    dash: { k: [[0, 'ready'], [2, { p: 'pirDash', gh: 0.9 }, 'o'], [11, { p: 'pirDash', gh: 0.6 }], [15, { p: 'ready', gh: 0 }, 'sine']], blend: 1 },
    backdash: { k: [[0, 'ready'], [3, { p: 'pirHop', gh: 0.6 }, 'o'], [12, { p: 'pirHop', gh: 0.3 }], [16, { p: 'ready', gh: 0 }, 'sine']], blend: 2 },
    airdash: { k: [[0, { p: 'pirAirDash', gh: 1 }], [3, { p: 'pirAirDash', gh: 0.9 }, 'o'], [11, { p: 'pirAirDash', gh: 0.5 }], [15, { p: 'pirFall', gh: 0 }, 'sine']], blend: 1 },
    wallSlide: { k: [[0, { p: 'pirWall', sq: 0.94 }], [4, { p: 'pirWall', sq: 1 }, 'o'], [30, { p: 'pirWall', hd: 12 }, 'sine']], blend: 2 },
    wallJump: { k: [[0, 'pirWall'], [2, 'pirWallKick', 'snap'], [7, { p: 'pirTuck', rot: -140 }, 'o'], [13, { p: 'pirTuck', rot: -320 }], [19, { p: 'pirFall', rot: -360 }, 'sine']], blend: 1 },
    brake: { k: [[0, { p: 'pirBrake', sq: 0.94 }], [6, { p: 'pirBrake', hip: [-16, -62], sq: 1 }, 'o'], [14, 'ready', 'sine']], blend: 2 },
    // Gestos soltos (camada aditiva sobre 'ready')
    // Bate com o martelinho no lingote ouvindo o timbre do metal
    'fid.pirTap': {
      k: [
        [0, 'ready'],
        [8, { p: 'ready', hF: [32, 4], hB: [18, -32], sa: -8, sb: -1, sbw: 0, nk: 1, hd: 6 }, 'o'],
        [12, { p: 'ready', hF: [34, 6], hB: [38, 0], sa: -6, sb: -1, sbw: 0, nk: 1, hd: 8, glow: 0.45 }, 'snap'],
        [18, { p: 'ready', hF: [34, 4], hB: [22, -20], sa: -10, sb: -1, sbw: 0, nk: 1, hd: 2, glow: 0.2 }, 'o'],
        [28, { p: 'ready', hF: [34, 4], hB: [24, -18], sa: -10, sb: -1, sbw: 0, nk: 1, hd: -2 }, 'sine'],
        [40, 'ready', 'sine'],
      ],
      blend: 3,
    },
    // Limpa o suor da testa com o antebraço enfaixado
    'fid.pirWipe': {
      k: [
        [0, 'ready'],
        [10, { p: 'ready', hB: [16, -50], sb: -1, sbw: 0, nk: 2, hd: 8, ln: 4 }, 'o'],
        [20, { p: 'ready', hB: [26, -46], sb: -1, sbw: 0, nk: 2, hd: 4, ln: 4 }, 'sine'],
        [28, { p: 'ready', hB: [30, -14], sb: -1, sbw: 0, nk: 0, hd: 0 }, 'o'],
        [40, 'ready', 'sine'],
      ],
      blend: 3,
    },
    hitHigh: { k: [[0, { p: 'pirHitHi', hd: -14 }], [3, 'pirHitHi', 'o'], [9, { p: 'pirHitHi', hd: -20 }], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    hitMid: { k: [[0, { p: 'pirHitMid', ln: 22 }], [3, 'pirHitMid', 'o'], [9, { p: 'pirHitMid', hd: 14 }], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    hitLow: { k: [[0, 'pirHitLow'], [3, { p: 'pirHitLow', hip: [-8, -52], ln: 34 }, 'o'], [9, 'pirHitLow'], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    // Entrada: dá duas marteladas no lingote, ergue no vapor e assume a guarda pesada
    intro: {
      k: [
        [0, 'pirForgeKneel'], [14, 'pirHammerUp', 'o'], [20, 'pirHammerHit', 'snap'], [30, 'pirHammerUp', 'o'],
        [36, { p: 'pirHammerHit', glow: 1 }, 'snap'], [52, 'pirQuenchLift', 'o'], [78, { p: 'pirQuenchLift', hd: -10, glow: 0.5 }, 'sine'],
        [104, 'pirSalute', 'io'], [128, 'ready', 'sine'],
      ],
      blend: 2,
    },
    // Vitória: ergue a lâmina temperada ao alto e bate o punho no avental em saudação de mestre
    victory: {
      k: [
        [0, 'ready'], [14, 'pirHammerUp', 'o'], [20, 'pirHammerHit', 'snap'], [38, 'pirQuenchLift', 'o'],
        [68, { p: 'pirQuenchLift', hd: -22, glow: 1 }, 'sine'], [92, 'pirSalute', 'io'], [126, { p: 'pirSalute', hd: 4 }, 'sine'],
      ],
      blend: 3,
    },
  },
};

// Reações genéricas do rival nos combos da forja
Object.assign(GENERIC_ANIMS, {
  pirAnvilPin: {
    k: [[0, { p: 'lie', sq: 0.88 }], [4, { p: 'lie', sq: 1 }, 'o'], [12, { p: 'lie', hd: -8 }, 'sine']],
    blend: 2,
  },
  pirFurnaceUp: {
    k: [
      [0, { p: 'flyBack', rot: 0, ln: -8, hd: -14, hF: [28, -46], hB: [-18, -44] }],
      [7, { p: 'flyBack', rot: 0, ln: 6, hd: -6, hF: [36, -34], hB: [-26, -52] }, 'sine'],
      [14, { p: 'flyBack', rot: 0, ln: -8, hd: -14, hF: [28, -46], hB: [-18, -44] }, 'sine'],
    ],
    loop: true, len: 14, blend: 2,
  },
});

// Parado na forja: respiração funda no peito, peso real do lingote na tenaz
PIR_DEF.look.idleFn = (out, t) => {
  const b = Math.sin(t * 1.85);
  out[PX.ln] += b * 1.4;
  out[PX.hd] -= Math.sin(t * 1.85 - 0.7) * 1.6;
  out[PX['hip.1']] += Math.sin(t * 1.85 + 0.4) * 1.2;
  out[PX['hF.1']] += Math.sin(t * 1.85 + 0.8) * 2.2;
  out[PX.sa] += Math.sin(t * 1.85 + 0.5) * 1.8;
};
