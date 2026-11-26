// The Ember Crucible — Azougue, o Alquimista Líquido (MOTOR 4.5). Homúnculo-alquimista nascido da quebra de um
// alambique real: gola alta de vidro e bronze emoldurando a cabeça lisa de cromo espelhado com núcleo de cinábrio
// vermelho, redoma de alambique visível no peito pulsando com reagentes, sobretudo longo de mercúrio líquido com
// contorno de nanquim (#10131a), dois tentáculos de azougue nas costas e cinco esferas de cromo em órbita.
// Mecânica (moves/merc.js): O ALAMBIQUE ALQUÍMICO — combina Enxofre, Mercúrio e Sal em 6 transmutações pares; concluir
// 3 distintas no round desperta o Rubedo da Pedra Filosofal. Cadastro em CHAR_DEFS.merc no fim de moves/merc-combos.js.
'use strict';

// limites anatômicos dos membros (impede esticão excessivo na malha em cadeia)
const MRC_LEG_MAX = 86, MRC_ARM_MAX = 62;
function mrcFit(p) {
  const q = Object.assign({}, p);
  if (q.hip) {
    let hy = q.hip[1];
    for (const f of ['fF', 'fB']) {
      if (!q[f] || q[f][1] < -2) continue;
      const dx = q[f][0] - q.hip[0], need = q[f][1] - Math.sqrt(Math.max(0, MRC_LEG_MAX * MRC_LEG_MAX - dx * dx));
      if (hy < need) hy = need;
    }
    q.hip = [q.hip[0], hy];
    for (const f of ['fF', 'fB']) {
      if (!q[f]) continue;
      const dx = q[f][0] - q.hip[0], dy = q[f][1] - q.hip[1], d = Math.hypot(dx, dy);
      if (d > MRC_LEG_MAX) q[f] = [q.hip[0] + dx / d * MRC_LEG_MAX, q.hip[1] + dy / d * MRC_LEG_MAX];
    }
  }
  for (const h of ['hF', 'hB']) {
    if (!q[h]) continue;
    const d = Math.hypot(q[h][0], q[h][1]);
    if (d > MRC_ARM_MAX) q[h] = [q[h][0] / d * MRC_ARM_MAX, q[h][1] / d * MRC_ARM_MAX];
  }
  return q;
}

// toda pose zera glow, rot, aux (forma da arma líquida: 0.15 lâmina, 0.6 agulha, 1.0 maça) e pl/pa (extensão até S.sigil)
function mrcPoses(lib) {
  const out = {};
  for (const k in lib) out[k] = mrcFit(Object.assign({ glow: 0, rot: 0, aux: 0, pl: 0, pa: 0 }, lib[k]));
  return out;
}

const MRC_DEF = {
  id: 'merc',
  name: 'Azougue, o Alquimista Líquido',
  short: 'AZOUGUE',
  glyph: '汞',
  engine: 4.5,
  desc: 'Combina Enxofre, Mercúrio e Sal no alambique do peito em seis transmutações líquidas. Três distintas no round despertam o ouro do Rubedo.',
  stats: {
    hp: 970, walkF: 280, walkB: 235, run: 650,
    dashV: 1030, dashF: 14, dashInv: [2, 8], bdashV: 900, bdashF: 15, bdashInv: [1, 9],
    jumpV: 1310, jump2V: 1050, jumpX: 340, airAccel: 2500, airMax: 380, jumpPre: 3,
    gravity: 3250, fallMax: 1480, maxJumps: 2, weight: 0.88,
    airDashes: 1, airDashV: 990, airDashF: 14, wallJumpX: 650,
  },
  rig: { scale: 1.0, lw: 14, tw: 16, hr: 20, weapon: 'sigil' },
  look: {
    accent: '#d6e2f2', ghost: '#9eb0c9', tint: '#e2e9f3', glowRGB: '220,235,255',
    smear: 1.15, smearRGB: '205,220,240',
    mrc: {
      chrome: '#e2e9f3', chromeHi: '#ffffff', chromeMid: '#b8c5d9', shade: '#4e586b', deep: '#29303d',
      ink: '#10131a', cinnabar: '#e03428', cinnabarHi: '#ff7d70', sulfur: '#f5c842', salt: '#a8e6ff',
      gold: '#ffd24c', goldHi: '#fff4ba', bronze: '#b88946', bronzeDark: '#593d18', glass: '#dcf2ff',
      vest: '#202634', vestHi: '#384359', boot: '#1b202c',
    },
    // sobretudo longo de mercúrio líquido (capa + aba frontal assimétrica), pintado em draw-merc.js com reflexo
    // especular metálico e contorno grosso de nanquim (#10131a) para leitura perfeita no claro e no escuro
    cloth: [
      { type: 'cape', mrc: 'coat', cols: 5, rows: 9, w: 46, len: 134, back: 7, color: 'rgba(0,0,0,0)', line: 'rgba(0,0,0,0)', tatter: 0.06, wind: 215, lift: 0.52, flare: 1.5, grav: 1180, layer: 'back', seed: 47 },
      { type: 'strip', mrc: 'lapel', bone: ['hip', 'kF'], at: 0.06, cols: 3, rows: 6, w: 26, len: 92, color: 'rgba(0,0,0,0)', line: 'rgba(0,0,0,0)', tatter: 0, wind: 175, lift: 0.35, flare: 0.75, grav: 1220, layer: 'front', seed: 53 },
    ],
  },
  poses: mrcPoses({
    // postura elegante e fluida: tronco ereto-inclinado, mão da frente erguida pronta para moldar o azougue
    ready: { hip: [2, -78], ln: 10, hd: -6, hF: [36, -12], hB: [-18, 16], fF: [34, 0], fB: [-34, -4] },
    guard: { hip: [-4, -74], ln: 4, hd: 2, hF: [30, -26], hB: [22, -8], fF: [36, 0], fB: [-36, 0] },
    run: { hip: [12, -74], ln: 30, hd: -16, hF: [26, 6], hB: [-38, 12], fF: [28, 0], fB: [-32, -12] },
    // posturas alquímicas (misturadas suavemente no perfil 4.5 fora de golpes)
    mrcReady: { hip: [2, -78], ln: 10, hd: -6, hF: [36, -12], hB: [-18, 16], fF: [34, 0], fB: [-34, -4] },
    mrcTransPose: { hip: [4, -80], ln: 6, hd: -8, hF: [42, -18], hB: [-24, 6], fF: [36, 0], fB: [-36, -4], glow: 0.35 },
    mrcRubedo: { hip: [2, -82], ln: 2, hd: -12, hF: [44, -24], hB: [-28, -8], fF: [38, 0], fB: [-36, -4], glow: 0.85 },
    mrcAlert: { hip: [4, -72], ln: 16, hd: -10, hF: [40, -18], hB: [14, -4], fF: [38, 0], fB: [-36, -6] },
    // locomoção fluida de metal líquido
    mrcCrouch: { hip: [0, -50], ln: 24, hd: -8, hF: [32, 22], hB: [-18, 28], fF: [32, 0], fB: [-32, 0] },
    mrcRise: { hip: [0, -92], ln: 4, hd: -12, hF: [24, -44], hB: [-18, -32], fF: [18, -34], fB: [-12, -14] },
    mrcApex: { hip: [0, -90], ln: 16, hd: 4, hF: [34, -4], hB: [-26, 2], fF: [22, -44], fB: [-6, -38] },
    mrcFall: { hip: [0, -90], ln: 10, hd: -4, hF: [38, -14], hB: [-34, -8], fF: [20, -16], fB: [-20, -6] },
    mrcTuck: { hip: [0, -88], ln: 24, hd: 8, hF: [24, 14], hB: [12, 20], fF: [24, -48], fB: [2, -40] },
    mrcLand: { hip: [4, -50], ln: 28, hd: -8, hF: [36, 24], hB: [-30, 18], fF: [34, 0], fB: [-36, 0] },
    mrcBrake: { hip: [-14, -64], ln: -12, hd: 6, hF: [42, -10], hB: [-36, 6], fF: [48, 0], fB: [-24, 0] },
    mrcDash: { hip: [16, -62], ln: 42, hd: -20, hF: [46, -8], hB: [-42, 12], fF: [40, 0], fB: [-54, -12] },
    mrcHop: { hip: [-12, -84], ln: -10, hd: 4, hF: [28, -6], hB: [-26, 10], fF: [22, -22], fB: [-26, -28] },
    mrcAirDash: { hip: [0, -88], ln: 52, hd: -24, hF: [48, -10], hB: [-38, 8], fF: [-20, -40], fB: [-44, -30] },
    mrcWall: { hip: [-14, -74], ln: -8, hd: 6, hF: [30, 4], hB: [-30, -24], fF: [12, -34], fB: [-34, -8] },
    mrcWallKick: { hip: [8, -86], ln: 32, hd: -12, hF: [-24, 14], hB: [-40, 4], fF: [16, -44], fB: [-44, -10] },
    // esfera densa de chumbo/mercúrio (usada em JSD e giros aéreos)
    mrcSphere: { hip: [0, -80], ln: 36, hd: 18, hF: [18, 12], hB: [8, 16], fF: [18, -50], fB: [4, -46], glow: 0.7, aux: 1 },
    // reações de impacto (o corpo cede como mercúrio e recompõe)
    mrcHitHi: { hip: [-10, -80], ln: -24, hd: -28, hF: [28, 20], hB: [-38, 4], fF: [30, 0], fB: [-36, 0] },
    mrcHitMid: { hip: [-14, -66], ln: 40, hd: 20, hF: [14, 40], hB: [-12, 38], fF: [30, 0], fB: [-40, 0] },
    mrcHitLow: { hip: [-6, -58], ln: 30, hd: -8, hF: [38, 20], hB: [-32, 10], fF: [16, -14], fB: [-40, 0] },
    // cenas de entrada e vitória
    mrcStand: { hip: [0, -84], ln: 4, hd: -4, hF: [20, 40], hB: [-14, 46], fF: [16, 0], fB: [-16, 0] },
    mrcBow: { hip: [0, -82], ln: 14, hd: 10, hF: [22, -16], hB: [-18, 22], fF: [18, 0], fB: [-18, 0] },
    mrcOpus: { hip: [0, -88], ln: -8, hd: -20, hF: [26, -56], hB: [-26, -44], fF: [18, 0], fB: [-18, 0], glow: 1, pl: 28, pa: -75, aux: 0.6 },
  }),
  anims: {
    prejump: { k: [[0, 'ready'], [3, 'mrcCrouch', 'o']], blend: 2 },
    jump: { k: [[0, 'mrcCrouch'], [4, 'mrcRise', 'o'], [20, 'mrcFall', 'sine']], blend: 1 },
    jumpB: { k: [[0, 'mrcCrouch'], [4, { p: 'mrcRise', ln: -12 }, 'o'], [20, 'mrcFall', 'sine']], blend: 1 },
    fall: { k: [[0, 'mrcFall'], [14, { p: 'mrcFall', hd: 4, fB: [-20, -2] }, 'sine']], blend: 5 },
    jump2: { k: [[0, { p: 'mrcApex', gh: 0.4 }], [5, { p: 'mrcSphere', rot: 130 }, 'i2'], [11, { p: 'mrcTuck', rot: 300 }, 'o2'], [18, { p: 'mrcFall', rot: 360, gh: 0 }, 'sine']], blend: 1 },
    jump2b: { k: [[0, { p: 'mrcApex', gh: 0.4 }], [5, { p: 'mrcSphere', rot: -130 }, 'i2'], [11, { p: 'mrcTuck', rot: -300 }, 'o2'], [18, { p: 'mrcFall', rot: -360, gh: 0 }, 'sine']], blend: 1 },
    land: { k: [[0, { p: 'mrcLand', sq: 0.82 }], [4, { p: 'mrcLand', sq: 1.04 }, 'o'], [12, 'ready', 'sine']], blend: 1 },
    dash: { k: [[0, 'ready'], [2, { p: 'mrcDash', gh: 1 }, 'o'], [10, { p: 'mrcDash', gh: 0.7 }], [14, { p: 'ready', gh: 0 }, 'sine']], blend: 1 },
    backdash: { k: [[0, 'ready'], [3, { p: 'mrcHop', gh: 0.6 }, 'o'], [11, { p: 'mrcHop', gh: 0.2 }], [15, { p: 'ready', gh: 0 }, 'sine']], blend: 2 },
    airdash: { k: [[0, { p: 'mrcAirDash', gh: 1 }], [3, { p: 'mrcAirDash', gh: 1 }, 'o'], [11, { p: 'mrcAirDash', gh: 0.5 }], [15, { p: 'mrcFall', gh: 0 }, 'sine']], blend: 1 },
    wallSlide: { k: [[0, { p: 'mrcWall', sq: 0.94 }], [4, { p: 'mrcWall', sq: 1 }, 'o'], [30, { p: 'mrcWall', hd: 12 }, 'sine']], blend: 2 },
    wallJump: { k: [[0, 'mrcWall'], [2, 'mrcWallKick', 'snap'], [6, { p: 'mrcTuck', rot: -140 }, 'o'], [12, { p: 'mrcTuck', rot: -330 }], [18, { p: 'mrcFall', rot: -360 }, 'sine']], blend: 1 },
    brake: { k: [[0, { p: 'mrcBrake', sq: 0.92 }], [5, { p: 'mrcBrake', hip: [-18, -60], sq: 1 }, 'o'], [10, 'mrcReady', 'sine'], [16, 'ready', 'sine']], blend: 2 },
    // gestos ociosos (camada aditiva a partir de 'ready'): espinho cromado na mão e agitar o alambique do peito
    'fid.mrcSpike': {
      k: [
        [0, 'ready'], [6, { p: 'ready', hF: [44, -18], pl: 42, pa: -8, aux: 0.6, glow: 0.45 }, 'snap'],
        [14, { p: 'ready', hF: [46, -14], pl: 46, pa: -4, aux: 0.2, glow: 0.35 }, 'sine'],
        [22, { p: 'ready', hF: [38, -10], pl: 16, pa: 6, aux: 0.1 }, 'o'], [32, 'ready', 'sine'],
      ],
      blend: 3,
    },
    'fid.mrcSwirl': {
      k: [
        [0, 'ready'], [8, { p: 'ready', hF: [18, -18], hB: [14, -14], ln: 4, hd: 8, glow: 0.5 }, 'o'],
        [16, { p: 'ready', hF: [22, -22], hB: [10, -10], ln: 8, hd: 6, glow: 0.7 }, 'sine'],
        [25, { p: 'ready', hF: [18, -16], hB: [16, -16], ln: 5, hd: 4, glow: 0.4 }, 'sine'], [38, 'ready', 'sine'],
      ],
      blend: 3,
    },
    hitHigh: { k: [[0, { p: 'mrcHitHi', hd: -14 }], [3, 'mrcHitHi', 'o'], [9, { p: 'mrcHitHi', hd: -20 }], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    hitMid: { k: [[0, { p: 'mrcHitMid', ln: 24 }], [3, 'mrcHitMid', 'o'], [9, { p: 'mrcHitMid', hd: 16 }], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    hitLow: { k: [[0, 'mrcHitLow'], [3, { p: 'mrcHitLow', hip: [-8, -52], ln: 36 }, 'o'], [9, 'mrcHitLow'], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    // entrada: condensa de uma esfera suspensa de mercúrio, estica uma lâmina cromada e toca o alambique do peito
    intro: {
      k: [
        [0, { p: 'mrcSphere', hip: [0, -170], sq: 0.72, vis: 0.3, glow: 0.9 }],
        [16, { p: 'mrcSphere', hip: [0, -110], sq: 0.86, vis: 1, gh: 0.8, glow: 0.8 }, 'sine'],
        [30, { p: 'mrcLand', sq: 0.78, gh: 0.5, glow: 0.5 }, 'snap'],
        [42, { p: 'mrcStand', sq: 1.04, gh: 0 }, 'o'],
        [58, { p: 'mrcStand', hF: [48, -16], pl: 52, pa: -6, aux: 0.2, glow: 0.6 }, 'snap'],
        [76, { p: 'mrcStand', hF: [46, -12], pl: 24, pa: 4, aux: 0.6 }, 'o'],
        [94, { p: 'mrcBow', glow: 0.5 }, 'sine'], [114, { p: 'mrcBow', hd: 14 }, 'sine'],
        [132, 'ready', 'sine'],
      ],
      blend: 1,
    },
    // vitória: ergue a Grande Obra luminosa acima da cabeça enquanto as esferas cromadas coroam o alambique
    victory: {
      k: [
        [0, 'ready'], [12, 'mrcCrouch', 'o'], [26, 'mrcOpus', 'snap'],
        [48, { p: 'mrcOpus', hd: -26, hF: [30, -60], pl: 36, pa: -82 }, 'sine'],
        [68, 'mrcOpus', 'sine'], [86, 'mrcBow', 'o'], [108, { p: 'mrcBow', hd: 14 }, 'sine'],
      ],
      blend: 4,
    },
  },
};

// reações universais do rival nos combos alquímicos
Object.assign(GENERIC_ANIMS, {
  mrcSuspended: {
    k: [
      [0, { p: 'flyBack', rot: 0, ln: -8, hd: -14, hF: [28, -48], hB: [-18, -44] }],
      [7, { p: 'flyBack', rot: 0, ln: 6, hd: -6, hF: [36, -34], hB: [-26, -52] }, 'sine'],
      [14, { p: 'flyBack', rot: 0, ln: -8, hd: -14, hF: [28, -48], hB: [-18, -44] }, 'sine'],
    ],
    loop: true, len: 14, blend: 2,
  },
  mrcAmalgam: {
    k: [[0, { p: 'kneel', sq: 0.88 }], [5, { p: 'kneel', sq: 1, hd: 14 }, 'o'], [12, { p: 'kneel', hd: 8 }, 'sine']],
    blend: 2,
  },
});

// respiração líquida contínua: oscilação suave e hipnótica sem rigidez mecânica
MRC_DEF.look.idleFn = (out, t) => {
  const w = Math.sin(t * 2.1);
  out[PX.ln] += w * 1.8;
  out[PX.hd] -= Math.sin(t * 2.1 - 0.8) * 2.2;
  out[PX['hip.0']] += Math.sin(t * 2.1 + 0.6) * 1.4;
  out[PX['hF.1']] += Math.sin(t * 4.2 + 0.3) * 2.6;
  out[PX['hF.0']] += Math.cos(t * 2.1) * 1.6;
  out[PX['hB.1']] += Math.sin(t * 4.2 + 1.9) * 2.0;
};
