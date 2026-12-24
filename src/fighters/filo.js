// Filó, a Rendeira de Oito Patas (MOTOR 5.0, MoveGo) · leva "Fenômenos". Faz renda de bilro na feira desde menina; ganhou
// as patas numa aposta com uma aranha e nunca diz quem venceu. Senhora de coque alto com três bilros espetados, óculos
// redondos na ponta do nariz, blusa de manga bufante e saia curta de renda; da lombar saem SEIS PATAS de madeira torneada,
// que sustentam o corpo de verdade: os pés dela quase não tocam o chão. Ficha: docs/fenomenos/ficha-filo.md.
// A mecânica (a RENDA: fios XPBD na simulação) está em src/moves/filo.js; as patas procedurais e a saia em
// draw-filo-rig.js; desenho em draw-filo.js; perfil de movimento em draw-filo-motion.js; HUD em draw-filo-extra.js.
// O cadastro em CHAR_DEFS é a última linha de src/moves/filo-extra.js.
'use strict';

const FIL_LEG_MAX = 88, FIL_ARM_MAX = 64;
// pé com y perto de 0 fica no chão e o quadril desce até alcançar; os outros só são trazidos para o alcance da perna
function filFit(p) {
  const q = Object.assign({}, p);
  if (q.hip) {
    let hy = q.hip[1];
    for (const f of ['fF', 'fB']) {
      if (!q[f] || Math.abs(q[f][1]) > 2) continue;
      const dx = q[f][0] - q.hip[0], need = q[f][1] - Math.sqrt(Math.max(0, FIL_LEG_MAX * FIL_LEG_MAX - dx * dx));
      if (hy < need) hy = need;
    }
    q.hip = [q.hip[0], hy];
    for (const f of ['fF', 'fB']) {
      if (!q[f]) continue;
      const dx = q[f][0] - q.hip[0], dy = q[f][1] - q.hip[1], d = Math.sqrt(dx * dx + dy * dy);
      if (d > FIL_LEG_MAX) q[f] = [q.hip[0] + dx / d * FIL_LEG_MAX, q.hip[1] + dy / d * FIL_LEG_MAX];
    }
  }
  for (const h of ['hF', 'hB']) {
    if (!q[h]) continue;
    const d = Math.sqrt(q[h][0] * q[h][0] + q[h][1] * q[h][1]);
    if (d > FIL_ARM_MAX) q[h] = [q[h][0] / d * FIL_ARM_MAX, q[h][1] / d * FIL_ARM_MAX];
  }
  return q;
}
// toda pose declara o que segura (aux: 0 mãos livres, 1 um bilro na mão da frente, 2 nas duas), o giro e o brilho
function filPoses(lib) {
  const out = {};
  for (const k in lib) out[k] = filFit(Object.assign({ aux: 0, rot: 0, glow: 0 }, lib[k]));
  return out;
}

const FIL_DEF = {
  id: 'filo',
  name: 'Filó, a Rendeira de Oito Patas',
  short: 'FILÓ',
  glyph: '絲',
  engine: 5,
  desc: 'Estende fios de renda pelo palco. Quem encosta fica lento e faz o fio vibrar, e ela corre pela linha até lá. Três fios ao mesmo tempo viram uma rede que fecha de uma vez.',
  stats: {
    hp: 940, walkF: 250, walkB: 220, run: 580,
    dashV: 900, dashF: 15, dashInv: [2, 7], bdashV: 860, bdashF: 16, bdashInv: [1, 8],
    jumpV: 1330, jump2V: 1080, jumpX: 310, airAccel: 2100, airMax: 320, jumpPre: 4,
    gravity: 3400, fallMax: 1600, maxJumps: 2, weight: 0.92,
    airDashes: 0, airDashV: 800, airDashF: 14, wallJumpX: 600,
  },
  rig: { scale: 1, lw: 14, tw: 21, hr: 21 },
  look: {
    accent: '#27427A', ghost: '#dfe6f4', tint: '#27427A', glowRGB: '239,230,210',
    smear: 0.55, smearRGB: '239,230,210',
    fil: {
      linen: '#EFE6D2', linenDeep: '#c3b694', linenHi: '#fffaf0', blue: '#27427A', blueDeep: '#172a52', blueHi: '#4f74bd',
      wood: '#8A5230', woodDeep: '#54301b', woodHi: '#c98a58', brass: '#D7A64A', brassDeep: '#8f6724', brassHi: '#ffe3a0',
      ink: '#14121B', skin: '#b9805a', skinDeep: '#85563a', skinHi: '#dba984', hair: '#b9b4bd', hairDeep: '#7d7886', hairHi: '#eceaf2',
      steel: '#e8edf4', cheek: '#c8584a',
    },
    cloth: [],
  },
  poses: filPoses({
    // pendurada nas patas: os pés juntos, de tamanco, a um palmo do chão; as mãos à frente, como sobre a almofada de renda
    ready: { hip: [-2, -96], ln: 7, hd: 2, hF: [30, 6], hB: [24, 16], fF: [9, -10], fB: [-7, -14], aux: 2 },
    guard: { hip: [-8, -92], ln: 0, hd: 6, hF: [22, -30], hB: [20, -14], fF: [8, -12], fB: [-10, -16], aux: 1 },
    run: { hip: [12, -92], ln: 30, hd: -16, hF: [36, 10], hB: [-16, 24], fF: [-26, -22], fB: [-40, -30], aux: 1 },
    filAlert: { hip: [-6, -90], ln: 14, hd: -4, hF: [34, -4], hB: [26, 10], fF: [10, -10], fB: [-12, -16], aux: 2 },
    filGuard: { hip: [-10, -90], ln: -2, hd: 8, hF: [20, -34], hB: [18, -18], fF: [10, -14], fB: [-8, -20], aux: 1 },
    filWalkA: { hip: [2, -96], ln: 12, hd: -2, hF: [32, 4], hB: [22, 18], fF: [14, -10], fB: [-16, -18], aux: 2 },
    filCrouch: { hip: [-2, -66], ln: 24, hd: -6, hF: [26, 20], hB: [6, 28], fF: [12, -4], fB: [-12, -4], aux: 1 },
    filRise: { hip: [0, -98], ln: -4, hd: -14, hF: [18, 38], hB: [-16, 42], fF: [4, -14], fB: [-10, -18], aux: 1 },
    filApex: { hip: [0, -96], ln: 12, hd: 6, hF: [44, 4], hB: [-38, 0], fF: [18, -42], fB: [-6, -40], aux: 1 },
    filFall: { hip: [0, -96], ln: 6, hd: 14, hF: [54, 6], hB: [-46, -4], fF: [10, -18], fB: [-12, -26], aux: 1 },
    filLand: { hip: [0, -60], ln: 22, hd: 0, hF: [38, 14], hB: [-26, 20], fF: [16, -2], fB: [-14, -2], aux: 1 },
    filBrake: { hip: [-16, -84], ln: -16, hd: 10, hF: [38, -6], hB: [-24, 6], fF: [26, -14], fB: [8, -20], aux: 1 },
    filDash: { hip: [16, -78], ln: 40, hd: -20, hF: [34, 14], hB: [-30, 16], fF: [-40, -30], fB: [-54, -36], aux: 1 },
    filHop: { hip: [-14, -100], ln: -16, hd: 8, hF: [32, -6], hB: [-18, 14], fF: [24, -36], fB: [4, -40], aux: 1 },
    filWall: { hip: [-14, -92], ln: -8, hd: 12, hF: [28, 0], hB: [-30, -20], fF: [6, -34], fB: [-24, -20], aux: 1 },
    filHitHi: { hip: [-12, -92], ln: -26, hd: -28, hF: [34, 6], hB: [-30, -8], fF: [22, -26], fB: [6, -18] },
    filHitMid: { hip: [-16, -84], ln: 38, hd: 20, hF: [24, 34], hB: [6, 38], fF: [26, -22], fB: [10, -12] },
    filHitLow: { hip: [-6, -72], ln: 30, hd: -10, hF: [38, 10], hB: [-24, 14], fF: [-26, -20], fB: [-38, -14] },
    // cenas
    filSkyHigh: { hip: [0, -330], ln: 2, hd: 8, hF: [16, 24], hB: [8, 30], fF: [8, -246], fB: [-8, -250], aux: 2 },
    filKnit: { hip: [-4, -92], ln: 14, hd: 18, hF: [30, 18], hB: [26, 22], fF: [10, -8], fB: [-8, -12], aux: 2 },
    filKnitB: { hip: [-4, -93], ln: 13, hd: 16, hF: [24, 24], hB: [34, 14], fF: [10, -9], fB: [-8, -11], aux: 2 },
    filGlasses: { hip: [-2, -95], ln: 4, hd: 6, hF: [20, -32], hB: [18, 22], fF: [8, -10], fB: [-8, -14], aux: 0 },
    filBun: { hip: [-2, -95], ln: 0, hd: 10, hF: [2, -56], hB: [18, 20], fF: [8, -10], fB: [-8, -14], aux: 0 },
    filLaugh: { hip: [-6, -98], ln: -14, hd: -18, hF: [12, 16], hB: [22, 20], fF: [20, -18], fB: [-2, -24], aux: 0 },
    filShow: { hip: [0, -98], ln: -4, hd: -4, hF: [52, -34], hB: [-50, -34], fF: [8, -12], fB: [-8, -12], aux: 0 },
    filBow: { hip: [-6, -84], ln: 44, hd: 12, hF: [24, 30], hB: [-20, 34], fF: [10, -6], fB: [-8, -8], aux: 1 },
    filSad: { hip: [-2, -50], ln: 34, hd: 28, hF: [22, 34], hB: [14, 36], fF: [24, -2], fB: [12, -2], aux: 1 },
  }),
  anims: {
    prejump: { k: [[0, 'ready'], [4, 'filCrouch', 'o']], blend: 2 },
    jump: { k: [[0, 'filCrouch'], [4, 'filRise', 'o'], [20, 'filApex', 'sine'], [27, 'filFall', 'sine']], blend: 1 },
    jumpB: { k: [[0, 'filCrouch'], [4, { p: 'filRise', ln: -14 }, 'o'], [20, { p: 'filApex', ln: -4 }, 'sine'], [27, 'filFall', 'sine']], blend: 1 },
    fall: { k: [[0, 'filFall'], [14, { p: 'filFall', hF: [58, -6], hB: [-50, -14] }, 'sine']], blend: 5 },
    land: { k: [[0, { p: 'filLand', sq: 0.92 }], [3, { p: 'filLand', sq: 1 }, 'o'], [10, 'ready', 'sine']], blend: 1 },
    walk: { k: [[0, 'filWalkA'], [14, { p: 'filWalkA', hip: [2, -99], fF: [6, -14], fB: [-8, -16] }, 'sine'], [28, 'filWalkA', 'sine']], loop: true, len: 28, blend: 5 },
    dash: { k: [[0, 'ready'], [3, { p: 'filDash', gh: 0.7 }, 'o'], [10, { p: 'filDash', gh: 0.5 }], [15, { p: 'ready', gh: 0 }, 'sine']], blend: 1 },
    backdash: { k: [[0, 'ready'], [3, { p: 'filHop', gh: 0.4 }, 'o'], [11, { p: 'filHop', gh: 0.2 }], [16, { p: 'ready', gh: 0 }, 'sine']], blend: 2 },
    airdash: { k: [[0, { p: 'filFall', gh: 0.6 }], [14, { p: 'filFall', gh: 0 }, 'sine']], blend: 2 },
    airdashB: { k: [[0, { p: 'filHop', gh: 0.6 }], [14, { p: 'filFall', gh: 0 }, 'sine']], blend: 2 },
    wallSlide: { k: [[0, { p: 'filWall', sq: 0.95 }], [4, { p: 'filWall', sq: 1 }, 'o'], [30, { p: 'filWall', hd: 16 }, 'sine']], blend: 2 },
    wallJump: { k: [[0, 'filWall'], [2, { p: 'filDash', ln: 26 }, 'snap'], [9, 'filApex', 'o'], [18, 'filFall', 'sine']], blend: 1 },
    brake: { k: [[0, { p: 'filBrake', sq: 0.96 }], [5, { p: 'filBrake', hip: [-18, -80], sq: 1 }, 'o'], [10, 'filAlert', 'sine'], [15, 'ready', 'sine']], blend: 2 },
    // gestos: empurra os óculos com o dedo; troca um bilro do coque; dá três pontos rápidos na renda
    'fid.filGlasses': { k: [[0, 'ready'], [10, 'filGlasses', 'o'], [15, { p: 'filGlasses', hF: [22, -38], hd: -2 }, 'snap'], [24, { p: 'filGlasses', hd: 0 }], [38, 'ready', 'sine']], blend: 3 },
    'fid.filBun': { k: [[0, 'ready'], [10, 'filBun', 'o'], [18, { p: 'filBun', hF: [-4, -58], hd: 14 }, 'sine'], [24, { p: 'filBun', hF: [8, -52], aux: 1 }, 'snap'], [40, 'ready', 'sine']], blend: 3 },
    'fid.filKnit': { k: [[0, 'ready'], [8, 'filKnit', 'o'], [14, 'filKnitB', 'snap'], [20, 'filKnit', 'snap'], [26, 'filKnitB', 'snap'], [32, 'filKnit', 'snap'], [46, 'ready', 'sine']], blend: 3 },
    hitHigh: { k: [[0, { p: 'filHitHi', hd: -14 }], [3, 'filHitHi', 'o'], [9, { p: 'filHitHi', hd: -20 }], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    hitMid: { k: [[0, { p: 'filHitMid', ln: 22 }], [3, 'filHitMid', 'o'], [9, { p: 'filHitMid', hd: 14 }], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    hitLow: { k: [[0, 'filHitLow'], [3, { p: 'filHitLow', hip: [-8, -66], ln: 36 }, 'o'], [9, 'filHitLow'], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    // entrada: desce do alto pendurada num fio, tecendo sem olhar; as patas abrem, tocam o chão, ela ajeita os óculos
    intro: {
      k: [[0, 'filSkyHigh'], [44, { p: 'filSkyHigh', hip: [0, -170], fF: [8, -86], fB: [-8, -90], hF: [22, 16], hB: [28, 24] }, 'sine'], [58, { p: 'filLand', hip: [0, -78], sq: 0.96, aux: 2 }, 'i2'], [66, { p: 'filKnit', sq: 1 }, 'o'],
        [78, 'filKnitB', 'snap'], [86, 'filKnit', 'snap'], [94, 'filKnitB', 'snap'], [106, 'filGlasses', 'o'], [111, { p: 'filGlasses', hF: [22, -38], hd: -4 }, 'snap'], [126, { p: 'filGlasses', hd: 0 }], [142, 'ready', 'sine']],
      blend: 1,
    },
    // vitória: ri da história da aposta e abre a renda entre as mãos
    victory: {
      k: [[0, 'ready'], [12, 'filKnit', 'o'], [20, 'filKnitB', 'snap'], [28, 'filKnit', 'snap'], [40, { p: 'filShow', glow: 0.4 }, 'back'], [66, { p: 'filShow', hd: -10, glow: 0.4 }, 'sine'],
        [82, 'filLaugh', 'o'], [90, { p: 'filLaugh', ln: -8, hd: -12 }, 'sine'], [98, 'filLaugh', 'sine'], [106, { p: 'filLaugh', ln: -8, hd: -12 }, 'sine'], [120, { p: 'filGlasses', hd: -2 }, 'sine']],
      blend: 3,
    },
    timeLose: { k: [[0, 'ready'], [26, 'filSad', 'sine'], [60, { p: 'filSad', hd: 34 }, 'sine']], blend: 4 },
  },
};

// parada: tece sem parar, mão por cima de mão; o corpo balança pendurado entre as patas
FIL_DEF.look.idleFn = (out, t) => {
  const a = Math.sin(t * 5.2), b = Math.sin(t * 5.2 + 2.1);
  out[PX['hF.0']] += a * 2.6; out[PX['hF.1']] += b * 2.2;
  out[PX['hB.0']] -= a * 2.4; out[PX['hB.1']] -= b * 2;
  out[PX['hip.1']] += Math.sin(t * 1.7) * 1.5;
  out[PX['fF.0']] += Math.sin(t * 1.7 - 0.7) * 2.4; out[PX['fB.0']] += Math.sin(t * 1.7 - 1) * 2;
  out[PX.hd] += Math.sin(t * 0.9) * 1.6;
};
