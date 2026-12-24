// Holy, o Serafim do Vazio (MOTOR 5.0 + 3DMatrix). Quando a primeira estrela morreu, o anjo que a vigiava não saiu do
// lugar: o buraco que ela deixou abriu dentro do peito dele. As três rodas do trono continuam girando em volta, cheias de
// olhos, porque ninguém mandou parar. Corpo alto e magro de porcelana rachada, SEIS ASAS de penas duras com fio de ouro
// (duas cobrem o rosto quando ele descansa, duas abertas, duas fecham as pernas como saia), auréola partida e um vão redondo
// no peito. Ficha: docs/3dmatrix/ficha-holy.md.
// A mecânica (as TRÊS RODAS, entidades 3D) está em src/moves/holy.js; o corpo em draw-holy.js, as asas em draw-holy-rig.js,
// o perfil de movimento em draw-holy-motion.js, o HUD em draw-holy-extra.js e as rodas em 3D em src/fx/holy-extra.js.
// O cadastro em CHAR_DEFS é a última linha de src/moves/holy-extra.js.
'use strict';

const BH_LEG_MAX = 88, BH_ARM_MAX = 64;
// pé com y perto de 0 fica no chão e o quadril desce até alcançar; os outros membros só são trazidos para o alcance
function bhFit(p) {
  const q = Object.assign({}, p);
  if (q.hip) {
    let hy = q.hip[1];
    for (const f of ['fF', 'fB']) {
      if (!q[f] || Math.abs(q[f][1]) > 2) continue;
      const dx = q[f][0] - q.hip[0], need = q[f][1] - Math.sqrt(Math.max(0, BH_LEG_MAX * BH_LEG_MAX - dx * dx));
      if (hy < need) hy = need;
    }
    q.hip = [q.hip[0], hy];
    for (const f of ['fF', 'fB']) {
      if (!q[f]) continue;
      const dx = q[f][0] - q.hip[0], dy = q[f][1] - q.hip[1], d = Math.sqrt(dx * dx + dy * dy);
      if (d > BH_LEG_MAX) q[f] = [q.hip[0] + dx / d * BH_LEG_MAX, q.hip[1] + dy / d * BH_LEG_MAX];
    }
  }
  for (const h of ['hF', 'hB']) {
    if (!q[h]) continue;
    const d = Math.sqrt(q[h][0] * q[h][0] + q[h][1] * q[h][1]);
    if (d > BH_ARM_MAX) q[h] = [q[h][0] / d * BH_ARM_MAX, q[h][1] / d * BH_ARM_MAX];
  }
  return q;
}
// aux: 0 mãos abertas · 1 pena-lâmina na mão da frente · 2 nas duas · 3 a bênção (dois dedos erguidos)
function bhPoses(lib) {
  const out = {};
  for (const k in lib) out[k] = bhFit(Object.assign({ aux: 0, rot: 0, glow: 0 }, lib[k]));
  return out;
}

const BH_DEF = {
  id: 'holy',
  name: 'Holy, o Serafim do Vazio',
  short: 'HOLY',
  glyph: '熾',
  engine: 5,
  desc: 'Três rodas cheias de olhos giram em volta do vão no peito. Cada especial acorda uma e escolhe onde ela corta: na frente, no alto ou rente ao chão. Com as três acordadas, o Coro fecha o círculo inteiro.',
  stats: {
    hp: 960, walkF: 225, walkB: 200, run: 540,
    dashV: 860, dashF: 16, dashInv: [2, 7], bdashV: 820, bdashF: 17, bdashInv: [1, 8],
    jumpV: 1260, jump2V: 1060, jumpX: 290, airAccel: 1900, airMax: 300, jumpPre: 4,
    gravity: 3200, fallMax: 1500, maxJumps: 2, weight: 1,
    airDashes: 1, airDashV: 760, airDashF: 14, wallJumpX: 560,
  },
  rig: { scale: 1.06, lw: 12, tw: 19, hr: 19 },
  look: {
    accent: '#D9A83F', ghost: '#f3ead6', tint: '#FF8A3A', glowRGB: '255,196,110', bloodless: '#e8dcc2',
    smear: 0.5, smearRGB: '255,236,196',
    bh: {
      por: '#EFE7DA', porMid: '#d3c6b1', porDeep: '#a4937c', porHi: '#fffdf6', gold: '#D9A83F', goldDeep: '#7A5420', goldHi: '#ffe6a2',
      ink: '#15101c', void: '#0B0714', disk: '#FF8A3A', diskHi: '#fff0c8', iris: '#3F7FD9', irisHi: '#a9d2ff',
      cloth: '#2a2140', clothDeep: '#171126', clothHi: '#574883', crack: '#6b5641', far: '#b7a88f', farDeep: '#85765f',
    },
    cloth: [],
  },
  poses: bhPoses({
    // de pé, muito ereto, o queixo alto; a mão da frente aberta na altura do vão, a de trás solta para baixo
    ready: { hip: [-3, -87], ln: -1, hd: 3, hF: [34, 14], hB: [-10, 50], fF: [15, 0], fB: [-19, 0] },
    guard: { hip: [-9, -82], ln: -4, hd: 8, hF: [26, -20], hB: [22, -6], fF: [17, 0], fB: [-25, 0] },
    run: { hip: [10, -84], ln: 26, hd: -14, hF: [20, 30], hB: [-34, 26], fF: [-22, -18], fB: [-52, -34] },
    bhAlert: { hip: [-6, -83], ln: 5, hd: -1, hF: [40, -2], hB: [8, 40], fF: [20, 0], fB: [-26, 0] },
    bhStepA: { hip: [0, -86], ln: 3, hd: 1, hF: [32, 16], hB: [-14, 48], fF: [28, 0], fB: [-26, -3] },
    bhStepB: { hip: [2, -88], ln: 2, hd: 2, hF: [35, 12], hB: [-8, 50], fF: [4, 0], fB: [2, -12] },
    bhCrouch: { hip: [-4, -58], ln: 20, hd: -4, hF: [30, 22], hB: [-12, 36], fF: [20, 0], fB: [-24, 0] },
    bhRise: { hip: [0, -92], ln: -4, hd: -12, hF: [16, 48], hB: [-16, 48], fF: [6, -8], fB: [-8, -4] },
    bhApex: { hip: [0, -92], ln: 6, hd: 2, hF: [40, 20], hB: [-36, 22], fF: [16, -30], fB: [-10, -14] },
    bhFall: { hip: [0, -92], ln: 4, hd: 12, hF: [46, -10], hB: [-44, -12], fF: [10, -12], fB: [-12, -20] },
    bhLand: { hip: [0, -56], ln: 22, hd: 2, hF: [34, 24], hB: [-30, 24], fF: [20, 0], fB: [-26, 0] },
    bhBrake: { hip: [-14, -78], ln: -14, hd: 10, hF: [40, 0], hB: [-26, 22], fF: [28, 0], fB: [-24, 0] },
    bhDash: { hip: [14, -80], ln: 36, hd: -20, hF: [18, 34], hB: [-38, 26], fF: [-34, -20], fB: [-56, -26] },
    bhHop: { hip: [-12, -90], ln: -14, hd: 8, hF: [36, 8], hB: [-14, 32], fF: [22, -22], fB: [2, -16] },
    bhWall: { hip: [-12, -90], ln: -6, hd: 10, hF: [30, 10], hB: [-34, -14], fF: [8, -28], fB: [-26, -14] },
    bhHitHi: { hip: [-10, -84], ln: -24, hd: -26, hF: [36, 10], hB: [-28, 0], fF: [18, 0], fB: [-26, 0] },
    bhHitMid: { hip: [-16, -78], ln: 34, hd: 20, hF: [24, 38], hB: [10, 40], fF: [16, 0], fB: [-32, 0] },
    bhHitLow: { hip: [-6, -62], ln: 28, hd: -8, hF: [36, 18], hB: [-24, 20], fF: [18, 0], fB: [-34, 0] },
    // cenas
    bhPray: { hip: [-2, -88], ln: 2, hd: 14, hF: [22, 2], hB: [20, 4], fF: [7, 0], fB: [-9, 0], aux: 3 },
    bhBless: { hip: [-2, -88], ln: -3, hd: -4, hF: [36, -40], hB: [-12, 48], fF: [10, 0], fB: [-14, 0], aux: 3 },
    bhWide: { hip: [0, -88], ln: -6, hd: -14, hF: [50, 6], hB: [-48, 6], fF: [10, 0], fB: [-12, 0] },
    bhHeart: { hip: [-3, -87], ln: 6, hd: 16, hF: [22, 20], hB: [16, 26], fF: [12, 0], fB: [-15, 0] },
    bhCrackF: { hip: [-3, -87], ln: 0, hd: 6, hF: [26, -34], hB: [-10, 48], fF: [13, 0], fB: [-17, 0] },
    bhKneel: { hip: [-8, -46], ln: 26, hd: 24, hF: [22, 40], hB: [14, 40], fF: [22, 0], fB: [-44, 0] },
    bhSkyIn: { hip: [0, -420], ln: 0, hd: 10, hF: [18, 6], hB: [16, 10], fF: [5, -336], fB: [-6, -334], aux: 3 },
  }),
  anims: {
    prejump: { k: [[0, 'ready'], [4, 'bhCrouch', 'o']], blend: 2 },
    jump: { k: [[0, 'bhCrouch'], [4, 'bhRise', 'o'], [20, 'bhApex', 'sine'], [28, 'bhFall', 'sine']], blend: 1 },
    jumpB: { k: [[0, 'bhCrouch'], [4, { p: 'bhRise', ln: -14 }, 'o'], [20, { p: 'bhApex', ln: -6 }, 'sine'], [28, 'bhFall', 'sine']], blend: 1 },
    fall: { k: [[0, 'bhFall'], [14, { p: 'bhFall', hF: [50, -18], hB: [-48, -20] }, 'sine']], blend: 5 },
    land: { k: [[0, { p: 'bhLand', sq: 0.93 }], [3, { p: 'bhLand', sq: 1 }, 'o'], [11, 'ready', 'sine']], blend: 1 },
    walk: { k: [[0, 'bhStepA'], [9, 'bhStepB', 'sine'], [18, { p: 'bhStepA', fF: [-26, -3], fB: [28, 0] }, 'sine'], [27, { p: 'bhStepB', fF: [2, -12], fB: [4, 0] }, 'sine'], [36, 'bhStepA', 'sine']], loop: true, len: 36, blend: 5 },
    dash: { k: [[0, 'ready'], [3, { p: 'bhDash', gh: 0.7 }, 'o'], [11, { p: 'bhDash', gh: 0.5 }], [16, { p: 'ready', gh: 0 }, 'sine']], blend: 1 },
    backdash: { k: [[0, 'ready'], [3, { p: 'bhHop', gh: 0.4 }, 'o'], [12, { p: 'bhHop', gh: 0.2 }], [17, { p: 'ready', gh: 0 }, 'sine']], blend: 2 },
    airdash: { k: [[0, { p: 'bhDash', hip: [8, -92], gh: 0.6 }], [14, { p: 'bhFall', gh: 0 }, 'sine']], blend: 2 },
    airdashB: { k: [[0, { p: 'bhHop', gh: 0.6 }], [14, { p: 'bhFall', gh: 0 }, 'sine']], blend: 2 },
    wallSlide: { k: [[0, { p: 'bhWall', sq: 0.95 }], [4, { p: 'bhWall', sq: 1 }, 'o'], [30, { p: 'bhWall', hd: 16 }, 'sine']], blend: 2 },
    wallJump: { k: [[0, 'bhWall'], [2, { p: 'bhDash', ln: 24, hip: [4, -90] }, 'snap'], [9, 'bhApex', 'o'], [18, 'bhFall', 'sine']], blend: 1 },
    brake: { k: [[0, { p: 'bhBrake', sq: 0.96 }], [5, { p: 'bhBrake', hip: [-16, -74], sq: 1 }, 'o'], [10, 'bhAlert', 'sine'], [15, 'ready', 'sine']], blend: 2 },
    // gestos: junta as mãos diante do vão; passa dois dedos na rachadura do rosto; leva a mão ao buraco, como quem confere
    'fid.bhPray': { k: [[0, 'ready'], [14, 'bhPray', 'sine'], [40, { p: 'bhPray', hd: 18 }, 'sine'], [58, 'ready', 'sine']], blend: 3 },
    'fid.bhCrack': { k: [[0, 'ready'], [12, 'bhCrackF', 'o'], [26, { p: 'bhCrackF', hF: [24, -27], hd: 9 }, 'sine'], [44, 'ready', 'sine']], blend: 3 },
    'fid.bhHeart': { k: [[0, 'ready'], [12, 'bhHeart', 'o'], [20, { p: 'bhHeart', hF: [26, 18] }, 'snap'], [28, 'bhHeart', 'sine'], [48, 'ready', 'sine']], blend: 3 },
    hitHigh: { k: [[0, { p: 'bhHitHi', hd: -12 }], [3, 'bhHitHi', 'o'], [9, { p: 'bhHitHi', hd: -18 }], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    hitMid: { k: [[0, { p: 'bhHitMid', ln: 20 }], [3, 'bhHitMid', 'o'], [9, { p: 'bhHitMid', hd: 14 }], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    hitLow: { k: [[0, 'bhHitLow'], [3, { p: 'bhHitLow', hip: [-8, -58], ln: 34 }, 'o'], [9, 'bhHitLow'], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    // entrada: desce do alto de mãos juntas, as rodas descem com ele; toca o chão, ergue dois dedos e o rosto descobre
    intro: {
      k: [[0, 'bhSkyIn'], [52, { p: 'bhSkyIn', hip: [0, -110], fF: [5, -26], fB: [-6, -24] }, 'sine'], [62, 'bhPray', 'sine'], [80, 'bhPray'],
        [96, 'bhBless', 'o'], [118, { p: 'bhBless', hd: -7, glow: 0.4 }, 'sine'], [144, 'ready', 'sine']],
      blend: 1,
    },
    // vitória: abre os braços e as seis asas; fecha as mãos sobre o vão
    victory: {
      k: [[0, 'ready'], [14, { p: 'bhHeart', hd: 20 }, 'o'], [34, { p: 'bhWide', glow: 0.5 }, 'back'], [74, { p: 'bhWide', hd: -18, glow: 0.5 }, 'sine'], [96, 'bhPray', 'sine'], [120, { p: 'bhPray', hd: 20 }, 'sine']],
      blend: 3,
    },
    timeLose: { k: [[0, 'ready'], [28, 'bhKneel', 'sine'], [60, { p: 'bhKneel', hd: 30 }, 'sine']], blend: 4 },
  },
};

// parada: respira pelo vão. O corpo quase não se mexe; quem se move são as asas e as rodas
BH_DEF.look.idleFn = (out, t) => {
  const a = Math.sin(t * 1.3);
  out[PX['hip.1']] += a * 1;
  out[PX['hF.0']] += Math.sin(t * 1.3 - 0.8) * 1.6; out[PX['hF.1']] += Math.cos(t * 1.3 - 0.8) * 2.2;
  out[PX['hB.1']] += Math.sin(t * 1.3 - 1.2) * 1.4;
  out[PX.hd] += Math.sin(t * 0.7) * 1.4;
};
