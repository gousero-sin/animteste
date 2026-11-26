// The Ember Crucible — Kane, o Fundidor de Sinos (MOTOR 4.5 "Kinesis").
// Gigante mestre fundidor que carrega sobre os ombros, suspenso num pesado jugo de madeira e ferro, o Grande Sino
// Rachado da fundição: bronze escuro coberto de pátina verdigris por fora e brasa viva pulsando na fenda. Empunha uma
// maciça trave-badalo hexagonal de bronze fundido com inscrições e argola de ferro.
// Mecânica (src/moves/kane.js): VIBRAÇÃO DO BRONZE (F.knbVib, 0..100) — apanhar, bloquear, acertar pesados ou tocar o
// próprio sino carrega o bronze; em Ressonância (>= 30) os pesados descarregam nos ossos do rival; em Sino Dobrado
// (>= 65) os especiais disparam um segundo harmônico; com Mão no Bronze (SB) ele abafa o sino e recupera o fôlego.
// O cadastro em CHAR_DEFS.kane ocorre no fim de src/moves/kane-combos.js, com os 49 golpes prontos.
'use strict';

const KNB_LEG_MAX = 86, KNB_ARM_MAX = 62;

function knbFit(p) {
  const q = Object.assign({}, p);
  if (q.hip) {
    let hy = q.hip[1];
    for (const f of ['fF', 'fB']) {
      if (!q[f] || q[f][1] < -2) continue;
      const dx = q[f][0] - q.hip[0], need = q[f][1] - Math.sqrt(Math.max(0, KNB_LEG_MAX * KNB_LEG_MAX - dx * dx));
      if (hy < need) hy = need;
    }
    q.hip = [q.hip[0], hy];
    for (const f of ['fF', 'fB']) {
      if (!q[f]) continue;
      const dx = q[f][0] - q.hip[0], dy = q[f][1] - q.hip[1], d = Math.hypot(dx, dy);
      if (d > KNB_LEG_MAX) q[f] = [q.hip[0] + dx / d * KNB_LEG_MAX, q.hip[1] + dy / d * KNB_LEG_MAX];
    }
  }
  for (const h of ['hF', 'hB']) {
    if (!q[h]) continue;
    const d = Math.hypot(q[h][0], q[h][1]);
    if (d > KNB_ARM_MAX) q[h] = [q[h][0] / d * KNB_ARM_MAX, q[h][1] / d * KNB_ARM_MAX];
  }
  return q;
}

// Normaliza todos os canais extras para nenhuma chave vazar entre poses
function knbPoses(lib) {
  const out = {};
  for (const k in lib) {
    out[k] = knbFit(Object.assign(
      { spear: 1, sa: -14, sg: 48, sb: 12, sbw: 1, glow: 0, rot: 0, aux: 0, vis: 1, turn: 0 },
      lib[k]
    ));
  }
  return out;
}

const KNB_DEF = {
  id: 'kane',
  name: 'Kane, o Fundidor de Sinos',
  short: 'KANE',
  glyph: '鐘',
  engine: 4.5,
  desc: 'O sino nas costas guarda Vibração ao apanhar ou bloquear: faz ressoar os pesados, dobra os especiais em eco ou cala na palma (← + esp) curando.',
  stats: {
    hp: 940, walkF: 235, walkB: 195, run: 560,
    dashV: 900, dashF: 16, dashInv: [2, 8], bdashV: 800, bdashF: 17, bdashInv: [1, 9],
    jumpV: 1230, jump2V: 980, jumpX: 310, airAccel: 2200, airMax: 335, jumpPre: 4,
    gravity: 3450, fallMax: 1620, maxJumps: 2, weight: 1.22,
    airDashes: 1, airDashV: 890, airDashF: 15, wallJumpX: 590,
  },
  rig: { scale: 1.05, lw: 16, tw: 20, hr: 21, weapon: 'spear', spearLen: 112, staffMass: 0.9 },
  look: {
    accent: '#3ca88e', ghost: '#7fdcc6', tint: '#3ca88e', glowRGB: '90,220,185',
    pumpArms: false,
    smear: 1.05, smearRGB: '184,122,61',
    knb: {
      ink: '#141210',
      patina: '#3ca88e', patinaHi: '#7eead0', patinaLo: '#1f6152',
      bronze: '#b87a3d', bronzeHi: '#e6ae6e', bronzeLo: '#4f3319', bronzeDeep: '#2e1c0d',
      crack: '#ff8c38', crackHi: '#fff3c2', wave: '#ffe082',
      wood: '#3b2518', woodHi: '#6b452d', iron: '#353840', ironHi: '#6c7280',
      rope: '#dfd2b8', ropeLo: '#9e8e70', tassel: '#c93b2b', tasselHi: '#f06449',
      leather: '#2b221d', leatherHi: '#4f3e34',
    },
    skin: { base: '#b37a54', shade: '#7d5033', hi: '#d69d75', line: '#141210' },
    // Saiote pesado de couro e placas de fundidor na cintura + avental frontal espesso
    cloth: [
      { type: 'waist', knb: 'skirt', cols: 5, rows: 6, w: 62, len: 66, color: '#2b221d', edge: '#b87a3d', line: 'rgba(20,18,16,0.45)', sheen: 'rgba(60,168,142,0.22)', tatter: 0.08, flare: 0.36, wind: 95, lift: 0.16, grav: 1550, layer: 'back', seed: 29 },
      { type: 'strip', knb: 'apron', bone: ['hip', 'neck'], at: 0.05, cols: 3, rows: 5, w: 30, len: 58, color: '#382920', edge: '#3ca88e', line: 'rgba(20,18,16,0.42)', tatter: 0.04, flare: 0.24, wind: 85, lift: 0.14, grav: 1650, layer: 'front', seed: 47 },
    ],
  },
  poses: knbPoses({
    // Guarda plantada de fundidor: base pesada e larga, trave-badalo segura nas duas mãos pronta como aríete
    ready: { hip: [-4, -72], ln: 8, hd: -4, hF: [34, 16], hB: [-12, 28], fF: [38, 0], fB: [-40, 0], sa: -14, sg: 48, sb: 10, sbw: 1 },
    guard: { hip: [-10, -68], ln: 2, hd: 4, hF: [30, -16], hB: [22, 26], fF: [36, 0], fB: [-44, 0], sa: -76, sg: 64, sb: 20, sbw: 1, aux: 0.25 },
    run: { hip: [10, -72], ln: 24, hd: -12, hF: [28, 22], hB: [-22, 26], fF: [24, 0], fB: [-26, -8], sa: 6, sg: 52, sb: 12, sbw: 1 },
    // Posturas moduladas pelo perfil 4.5 conforme Vibração
    knbReady: { hip: [-4, -72], ln: 8, hd: -4, hF: [34, 16], hB: [-12, 28], fF: [38, 0], fB: [-40, 0], sa: -14, sg: 48, sb: 10, sbw: 1 },
    knbResPose: { hip: [-2, -70], ln: 11, hd: -6, hF: [38, 12], hB: [-10, 26], fF: [42, 0], fB: [-42, 0], sa: -10, sg: 44, sb: 10, sbw: 1, glow: 0.35 },
    knbDoublePose: { hip: [0, -68], ln: 14, hd: -8, hF: [40, 8], hB: [-8, 22], fF: [44, 0], fB: [-44, 0], sa: -8, sg: 42, sb: 10, sbw: 1, glow: 0.75, aux: 0.15 },
    knbAlert: { hip: [-8, -68], ln: 10, hd: -2, hF: [34, -4], hB: [12, 24], fF: [40, 0], fB: [-42, 0], sa: -48, sg: 56, sb: 16, sbw: 1 },
    // Locomoção pesada
    knbCrouch: { hip: [-4, -50], ln: 22, hd: 2, hF: [30, 26], hB: [-10, 32], fF: [36, 0], fB: [-38, 0], sa: 8, sg: 52, sb: 12, sbw: 1 },
    knbRise: { hip: [0, -88], ln: 2, hd: -10, hF: [28, -22], hB: [-18, 6], fF: [22, -28], fB: [-14, -12], sa: -54, sg: 54, sb: 14, sbw: 1 },
    knbApex: { hip: [0, -86], ln: 12, hd: 0, hF: [34, -6], hB: [-20, 12], fF: [24, -38], fB: [-10, -28], sa: -22, sg: 52, sb: 12, sbw: 1 },
    knbFall: { hip: [0, -88], ln: 8, hd: 6, hF: [32, 4], hB: [-22, 16], fF: [22, -14], fB: [-18, -4], sa: 14, sg: 52, sb: 12, sbw: 1 },
    knbTuck: { hip: [0, -84], ln: 24, hd: 10, hF: [26, 14], hB: [10, 24], fF: [24, -44], fB: [2, -36], sa: 24, sg: 58, sb: 18, sbw: 1 },
    knbLand: { hip: [-2, -48], ln: 28, hd: 6, hF: [36, 28], hB: [-16, 30], fF: [42, 0], fB: [-44, 0], sa: 18, sg: 50, sb: 12, sbw: 1, aux: 0.2 },
    knbBrake: { hip: [-14, -60], ln: -10, hd: 8, hF: [38, 6], hB: [-14, 28], fF: [50, 0], fB: [-30, 0], sa: -28, sg: 56, sb: 14, sbw: 1 },
    knbDash: { hip: [14, -62], ln: 30, hd: -14, hF: [44, 10], hB: [-8, 22], fF: [44, -4], fB: [-48, -10], sa: -4, sg: 42, sb: 8, sbw: 1 },
    knbHop: { hip: [-12, -80], ln: -12, hd: 6, hF: [26, 8], hB: [-18, 26], fF: [26, -16], fB: [-24, -24], sa: -24, sg: 54, sb: 14, sbw: 1 },
    knbAirDash: { hip: [0, -84], ln: 34, hd: -14, hF: [46, 2], hB: [-6, 16], fF: [18, -30], fB: [-42, -20], sa: -4, sg: 40, sb: 8, sbw: 1 },
    knbWall: { hip: [-14, -72], ln: -8, hd: 8, hF: [28, 6], hB: [-28, -20], fF: [12, -32], fB: [-34, -8], sa: -82, sg: 56, sbw: 0 },
    knbWallKick: { hip: [8, -84], ln: 28, hd: -12, hF: [36, 8], hB: [-32, 4], fF: [18, -42], fB: [-42, -10], sa: -10, sg: 48, sbw: 0 },
    // Reações pesadas (o sino balança nas costas)
    knbHitHi: { hip: [-12, -78], ln: -22, hd: -24, hF: [28, -14], hB: [-24, 12], fF: [28, 0], fB: [-38, 0], sa: -96, sg: 58, sbw: 0 },
    knbHitMid: { hip: [-10, -66], ln: 34, hd: 20, hF: [20, 36], hB: [-12, 38], fF: [30, 0], fB: [-38, 0], sa: 32, sg: 54, sb: 14, sbw: 1 },
    knbHitLow: { hip: [-8, -56], ln: 30, hd: 14, hF: [30, 32], hB: [-16, 34], fF: [22, -10], fB: [-40, 0], sa: 24, sg: 54, sb: 14, sbw: 1 },
    // Entrada e vitória
    knbKneelCast: { hip: [-4, -46], ln: 20, hd: 12, hF: [32, 24], hB: [8, 30], fF: [34, 0], fB: [-40, 0], sa: 86, sg: 44, sb: 12, sbw: 1 },
    knbHoist: { hip: [-2, -78], ln: -8, hd: -16, hF: [24, -36], hB: [-18, -28], fF: [40, 0], fB: [-42, 0], sa: -165, sg: 48, sbw: 0, glow: 0.7, aux: 0.4 },
    knbTollSelf: { hip: [2, -70], ln: 12, hd: -6, hF: [14, -32], hB: [-20, 14], fF: [42, 0], fB: [-42, 0], sa: -140, sg: 36, sbw: 0, glow: 1, aux: 0.65 },
    knbPlant: { hip: [0, -76], ln: 4, hd: -8, hF: [38, -8], hB: [-20, 20], fF: [36, 0], fB: [-36, 0], sa: 88, sg: 34, sbw: 0, glow: 0.5 },
    knbSalute: { hip: [0, -76], ln: 6, hd: 8, hF: [36, -6], hB: [18, -14], fF: [34, 0], fB: [-34, 0], sa: 88, sg: 34, sbw: 0, glow: 0.8, aux: 0.3 },
  }),
  anims: {
    prejump: { k: [[0, 'ready'], [4, 'knbCrouch', 'o']], blend: 2 },
    jump: { k: [[0, 'knbCrouch'], [4, 'knbRise', 'o'], [14, 'knbApex', 'sine'], [24, 'knbFall', 'sine']], blend: 1 },
    jumpB: { k: [[0, 'knbCrouch'], [4, { p: 'knbRise', ln: -10 }, 'o'], [14, 'knbApex', 'sine'], [24, 'knbFall', 'sine']], blend: 1 },
    fall: { k: [[0, 'knbFall'], [16, { p: 'knbFall', hd: 10, fB: [-20, -2] }, 'sine']], blend: 5 },
    jump2: { k: [[0, { p: 'knbTuck', gh: 0.4 }], [5, { p: 'knbTuck', rot: 120 }, 'i2'], [12, { p: 'knbTuck', rot: 310 }, 'o2'], [20, { p: 'knbFall', rot: 360, gh: 0 }, 'sine']], blend: 1 },
    jump2b: { k: [[0, { p: 'knbTuck', gh: 0.4 }], [5, { p: 'knbTuck', rot: -120 }, 'i2'], [12, { p: 'knbTuck', rot: -310 }, 'o2'], [20, { p: 'knbFall', rot: -360, gh: 0 }, 'sine']], blend: 1 },
    land: { k: [[0, { p: 'knbLand', sq: 0.84 }], [5, { p: 'knbLand', sq: 1 }, 'o'], [15, 'ready', 'sine']], blend: 1 },
    dash: { k: [[0, 'ready'], [3, { p: 'knbDash', gh: 0.9 }, 'o'], [11, { p: 'knbDash', gh: 0.6 }], [16, { p: 'ready', gh: 0 }, 'sine']], blend: 1 },
    backdash: { k: [[0, 'ready'], [3, { p: 'knbHop', gh: 0.6 }, 'o'], [12, { p: 'knbHop', gh: 0.3 }], [17, { p: 'ready', gh: 0 }, 'sine']], blend: 2 },
    airdash: { k: [[0, { p: 'knbAirDash', gh: 0.9 }], [3, { p: 'knbAirDash', gh: 0.9 }, 'o'], [11, { p: 'knbAirDash', gh: 0.5 }], [16, { p: 'knbFall', gh: 0 }, 'sine']], blend: 1 },
    wallSlide: { k: [[0, { p: 'knbWall', sq: 0.94 }], [4, { p: 'knbWall', sq: 1 }, 'o'], [30, { p: 'knbWall', hd: 12 }, 'sine']], blend: 2 },
    wallJump: { k: [[0, 'knbWall'], [2, 'knbWallKick', 'snap'], [7, { p: 'knbTuck', rot: -140 }, 'o'], [14, { p: 'knbTuck', rot: -320 }], [20, { p: 'knbFall', rot: -360 }, 'sine']], blend: 1 },
    brake: { k: [[0, { p: 'knbBrake', sq: 0.93 }], [6, { p: 'knbBrake', hip: [-18, -58], sq: 1 }, 'o'], [14, 'ready', 'sine']], blend: 2 },
    // Gestos soltos (4.5): ajeita o jugo do sino nos ombros e encosta dois dedos no sino ouvindo o harmônico
    'fid.knbSettle': {
      k: [[0, 'ready'], [8, { p: 'ready', hip: [-4, -68], ln: 14, hd: 4, hB: [-8, -28], sbw: 0 }, 'o'],
        [16, { p: 'ready', hip: [-4, -76], ln: 4, hd: -8, hB: [-10, -32], sbw: 0, aux: 0.25 }, 'snap'],
        [26, { p: 'ready', hip: [-4, -72], ln: 8, hB: [-8, -24], sbw: 0 }, 'sine'], [40, 'ready', 'sine']],
      blend: 3,
    },
    'fid.knbHum': {
      k: [[0, 'ready'], [10, { p: 'ready', hB: [-18, -26], sbw: 0, hd: 6, aux: 0.35 }, 'o'],
        [18, { p: 'ready', hB: [-22, -28], sbw: 0, hd: 10, aux: 0.4, glow: 0.35 }, 'snap'],
        [34, { p: 'ready', hB: [-22, -28], sbw: 0, hd: 8, aux: 0.35, glow: 0.2 }, 'sine'], [48, 'ready', 'sine']],
      blend: 3,
    },
    hitHigh: { k: [[0, { p: 'knbHitHi', hd: -12 }], [4, 'knbHitHi', 'o'], [10, { p: 'knbHitHi', hd: -18 }], [19, 'ready', 'sine']], blend: 1, hold: 9 },
    hitMid: { k: [[0, { p: 'knbHitMid', ln: 22 }], [4, 'knbHitMid', 'o'], [10, 'knbHitMid'], [19, 'ready', 'sine']], blend: 1, hold: 9 },
    hitLow: { k: [[0, 'knbHitLow'], [4, { p: 'knbHitLow', hip: [-10, -50], ln: 36 }, 'o'], [10, 'knbHitLow'], [19, 'ready', 'sine']], blend: 1, hold: 9 },
    // Entrada: ergue-se ajeitando o jugo, bate a trave no próprio sino fazendo ecoar o bronze e planta em guarda
    intro: {
      k: [
        [0, 'knbKneelCast'], [24, { p: 'knbKneelCast', hd: 4 }, 'sine'],
        [48, { p: 'knbHoist', gh: 0.3 }, 'o'], [64, { p: 'knbTollSelf', gh: 0.9 }, 'snap'],
        [80, { p: 'knbTollSelf', glow: 0.6 }, 'o'], [102, 'knbPlant', 'o'], [128, 'ready', 'sine'],
      ],
      blend: 2,
    },
    // Vitória: crava a trave-badalo vertical no chão, toca o sino que ressoa em ouro e saúda com a palma aberta
    victory: {
      k: [
        [0, 'ready'], [14, 'knbHoist', 'o'], [24, 'knbTollSelf', 'snap'], [42, { p: 'knbPlant', glow: 0.9 }, 'o'],
        [68, 'knbSalute', 'sine'], [110, { p: 'knbSalute', hd: 12, glow: 0.5 }, 'sine'],
      ],
      blend: 3,
    },
  },
};

// Reações do rival nos combos do Fundidor (ouvidos atordoados pelo bronze e prensado no molde)
Object.assign(GENERIC_ANIMS, {
  knbDeafened: {
    k: [[0, { rot: 0, hip: [-4, -82], ln: -10, hd: -16, hF: [18, -48], hB: [8, -48], fF: [22, 0], fB: [-24, 0] }],
      [7, { rot: 0, hip: [2, -80], ln: 8, hd: 10, hF: [20, -46], hB: [10, -46], fF: [22, 0], fB: [-24, 0] }, 'sine'],
      [14, { rot: 0, hip: [-4, -82], ln: -10, hd: -16, hF: [18, -48], hB: [8, -48], fF: [22, 0], fB: [-24, 0] }, 'sine']],
    loop: true, len: 14, blend: 2,
  },
  knbMoldPinned: {
    k: [[0, { rot: 0, p: 'lie', sq: 0.88 }], [5, { rot: 0, p: 'lie', sq: 1 }, 'o'], [14, { rot: 0, p: 'lie', hd: -10 }, 'sine']],
    blend: 2,
  },
});

// Respiração pesada: o jugo e o sino pesam nos ombros, a trave oscila devagar
KNB_DEF.look.idleFn = (out, t) => {
  const w = Math.sin(t * 1.55);
  out[PX['hip.1']] += w * 1.8;
  out[PX.ln] += Math.sin(t * 1.55 + 0.5) * 1.4;
  out[PX.hd] -= Math.sin(t * 1.55 - 0.6) * 1.6;
  out[PX['hF.1']] += Math.sin(t * 1.55 + 0.9) * 2.2;
  out[PX['hB.1']] += Math.sin(t * 1.55 + 0.9) * 1.8;
  out[PX.sa] += Math.sin(t * 1.55 + 0.4) * 1.6;
};
