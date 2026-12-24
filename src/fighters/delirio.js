// Delírio, o Sonho Febril (MOTOR 5.0, MoveGo, aba MULTIGODS) — o deus do caos e da febre; a cada golpe o corpo muda de
// forma: TENTÁCULO e PINÇA no braço da frente, ASAS DE MARIPOSA e CAUDA nas costas. Ficha:
// docs/multigods/ficha-delirio.md. A mecânica está em moves/delirio.js; o tentáculo e a cauda são corpos do MoveGo na
// simulação (moves/delirio-extra.js, que também cadastra em CHAR_DEFS); desenho em draw-delirio*.js; efeitos em
// fx/delirio*.js; sons em audio/sfx-delirio.js.
'use strict';

// limites de membro (pernas: coxa + canela da pose; braços: o alcance do ombro)
const DLR_LEG_MAX = 92, DLR_ARM_MAX = 66;
function dlrFit(p) {
  const q = Object.assign({}, p);
  if (q.hip) {
    let hy = q.hip[1];
    for (const f of ['fF', 'fB']) {
      if (!q[f] || q[f][1] < -2) continue;
      const dx = q[f][0] - q.hip[0], need = q[f][1] - Math.sqrt(Math.max(0, DLR_LEG_MAX * DLR_LEG_MAX - dx * dx));
      if (hy < need) hy = need;
    }
    q.hip = [q.hip[0], hy];
    for (const f of ['fF', 'fB']) {
      if (!q[f]) continue;
      const dx = q[f][0] - q.hip[0], dy = q[f][1] - q.hip[1], d = Math.hypot(dx, dy);
      if (d > DLR_LEG_MAX) q[f] = [q.hip[0] + dx / d * DLR_LEG_MAX, q.hip[1] + dy / d * DLR_LEG_MAX];
    }
  }
  for (const h of ['hF', 'hB']) {
    if (!q[h]) continue;
    const d = Math.hypot(q[h][0], q[h][1]);
    if (d > DLR_ARM_MAX) q[h] = [q[h][0] / d * DLR_ARM_MAX, q[h][1] / d * DLR_ARM_MAX];
  }
  return q;
}
// toda pose declara o brilho da febre (glow), o giro (rot) e a forma que a pose mostra (aux: 0 nada, 1 a mão abre em
// garra, 2 a forma cresce além do normal): nenhum canal vaza de uma pose para a seguinte
function dlrPoses(lib) {
  const out = {};
  for (const k in lib) out[k] = dlrFit(Object.assign({ glow: 0, rot: 0, aux: 0 }, lib[k]));
  return out;
}

const DLR_DEF = {
  id: 'delirio',
  name: 'Delírio, o Sonho Febril',
  short: 'DELÍRIO',
  glyph: '譫',
  engine: 5,
  desc: 'Deus da febre: o corpo muda de forma a cada golpe. A Roda da Febre sorteia Tentáculo, Pinça, Asas e Cauda; Febre Alta faz a próxima nascer, e com a Febre em 100 ele DELIRA: as duas formas de uma vez e o eco violeta em cada golpe, até o Despertar.',
  stats: {
    hp: 1100, walkF: 262, walkB: 222, run: 640,
    dashV: 1000, dashF: 15, dashInv: [2, 8], bdashV: 900, bdashF: 16, bdashInv: [1, 9],
    jumpV: 1400, jump2V: 1180, jumpX: 340, airAccel: 2300, airMax: 360, jumpPre: 4,
    gravity: 3300, fallMax: 1550, maxJumps: 2, weight: 0.94,
    airDashes: 1, airDashV: 860, airDashF: 13, wallJumpX: 620,
  },
  rig: { scale: 1.02, lw: 13, tw: 17, hr: 20 },
  look: {
    accent: '#9b5cff', ghost: '#e7d4ff', tint: '#7a2350', glowRGB: '255,77,109',
    smear: 0.9, smearRGB: '155,92,255',
    dlr: {
      skin: '#ecc9bd', skinLit: '#f8ded3', skinShade: '#c99a94', skinDeep: '#9e6a72', blush: '#e8737f', lip: '#b8485e',
      cream: '#f3e6c8', creamShade: '#d4bf98', creamDeep: '#a99372', wine: '#7a2350', wineDeep: '#4b1131', wineHi: '#a8406e',
      fever: '#ff4d6d', violet: '#9b5cff', lilac: '#c79be0', lilacDeep: '#8d5cae', ink: '#140a14', amber: '#ffb02e', cyan: '#3fe0ff',
      under: '#a982c8', hair: '#2b1431', hairMid: '#4a2350', hairHi: '#7d4a86', smoke: '#d266d8', ribbon: '#7a2350',
      coral: '#c0465a', coralHi: '#e67a7e', coralDeep: '#6e1f33', moth: '#dccaa8', mothDeep: '#8b6c58', mothEye: '#3fe0ff',
      scale: '#5d2a52', scaleHi: '#9a4f86', glass: '#e8f6ff', nail: '#f2c6c8',
    },
    // a camisola, as mechas e o termômetro são aparelhos próprios (draw-delirio-rig.js: abas que não esticam e cordas)
    cloth: [],
  },
  poses: dlrPoses({
    // guarda febril: o corpo pende para um lado, os ombros caídos, a mão da frente solta e baixa com os dedos tortos, a
    // cabeça inclinada (o olhar de quem não dorme há três dias)
    ready: { hip: [-4, -82], ln: 8, hd: 12, hF: [30, 12], hB: [6, 30], fF: [36, 0], fB: [-38, 0] },
    guard: { hip: [-8, -78], ln: 2, hd: 8, hF: [26, -24], hB: [24, -8], fF: [38, 0], fB: [-42, 0] },
    run: { hip: [12, -80], ln: 30, hd: -4, hF: [-30, 28], hB: [-44, 10], fF: [34, 0], fB: [-40, -12] },
    dlrReady: { hip: [-2, -84], ln: 10, hd: 16, hF: [32, 14], hB: [4, 32], fF: [38, 0], fB: [-36, 0] },
    dlrAlert: { hip: [-8, -76], ln: 14, hd: 4, hF: [34, -12], hB: [18, 6], fF: [42, 0], fB: [-44, 0], glow: 0.3 },
    // ---- locomoção ----
    dlrCrouch: { hip: [-2, -56], ln: 22, hd: 6, hF: [34, 20], hB: [-8, 34], fF: [38, 0], fB: [-38, 0] },
    dlrRise: { hip: [0, -94], ln: -6, hd: -6, hF: [20, -30], hB: [-34, -12], fF: [16, -30], fB: [-12, -12] },
    dlrApex: { hip: [0, -92], ln: 10, hd: 10, hF: [30, -16], hB: [-30, -20], fF: [22, -40], fB: [-12, -30] },
    dlrFall: { hip: [0, -92], ln: 2, hd: 12, hF: [34, -34], hB: [-34, -30], fF: [20, -14], fB: [-22, -6] },
    dlrLand: { hip: [2, -58], ln: 24, hd: 8, hF: [40, 18], hB: [-26, 26], fF: [40, 0], fB: [-40, 0] },
    dlrBrake: { hip: [-16, -64], ln: -14, hd: 14, hF: [44, -10], hB: [-34, -18], fF: [54, 0], fB: [-24, 0] },
    dlrDash: { hip: [16, -70], ln: 36, hd: -10, hF: [-34, 26], hB: [-50, 14], fF: [46, 0], fB: [-56, -10] },
    dlrHop: { hip: [-14, -86], ln: -14, hd: 14, hF: [36, -20], hB: [-20, -6], fF: [22, -22], fB: [-26, -28] },
    dlrAirDash: { hip: [0, -90], ln: 34, hd: -14, hF: [-30, 30], hB: [-44, 20], fF: [-6, -34], fB: [-36, -22] },
    dlrWall: { hip: [-14, -78], ln: -8, hd: 12, hF: [30, -6], hB: [-30, -28], fF: [12, -34], fB: [-34, -8] },
    dlrWallKick: { hip: [8, -88], ln: 30, hd: -8, hF: [-24, 18], hB: [-40, 4], fF: [16, -44], fB: [-44, -10] },
    // planar de asas: o corpo deitado, os braços abertos como quem boia
    dlrGlide: { hip: [0, -96], ln: 30, hd: -6, hF: [40, -6], hB: [-44, -10], fF: [-10, -26], fB: [-34, -20], aux: 1 },
    // ---- apanhando: a cabeça mole vai primeiro, os ombros sobem ----
    dlrHitHi: { hip: [-12, -80], ln: -22, hd: -30, hF: [26, 22], hB: [-38, 2], fF: [34, 0], fB: [-40, 0] },
    dlrHitMid: { hip: [-14, -70], ln: 36, hd: 24, hF: [12, 40], hB: [-10, 38], fF: [32, 0], fB: [-42, 0] },
    dlrHitLow: { hip: [-6, -62], ln: 28, hd: -6, hF: [36, 18], hB: [-30, 12], fF: [18, -14], fB: [-42, 0] },
    // Despertar: tonto, as mãos na cabeça, o corpo gira devagar
    dlrDizzy: { hip: [-6, -76], ln: 18, hd: 22, hF: [6, -54], hB: [-2, -50], fF: [30, 0], fB: [-34, 0] },
    dlrDizzy2: { hip: [4, -78], ln: -10, hd: -18, hF: [10, -52], hB: [2, -54], fF: [34, 0], fB: [-30, 0] },
    // ---- cenas ----
    // dormindo em pé: pende, os braços soltos, a cabeça caída no ombro
    dlrSleep: { hip: [0, -86], ln: 14, hd: 34, hF: [10, 52], hB: [2, 56], fF: [12, 0], fB: [-14, 0] },
    dlrWake: { hip: [0, -90], ln: -12, hd: -20, hF: [36, -36], hB: [-30, -40], fF: [20, 0], fB: [-20, 0], glow: 0.6 },
    dlrLaugh: { hip: [-4, -84], ln: -16, hd: -26, hF: [24, -10], hB: [-10, 20], fF: [30, 0], fB: [-30, 0], glow: 0.8 },
    dlrBow: { hip: [6, -80], ln: 40, hd: 20, hF: [40, 30], hB: [-36, -16], fF: [26, 0], fB: [-26, 0] },
    dlrSnap: { hip: [0, -88], ln: -4, hd: -8, hF: [26, -46], hB: [-6, 28], fF: [22, 0], fB: [-22, 0], glow: 1 },
    dlrSlump: { hip: [6, -46], ln: 44, hd: 30, hF: [36, 44], hB: [26, 48], fF: [34, 0], fB: [-36, 0] },
  }),
  anims: {
    prejump: { k: [[0, 'ready'], [4, 'dlrCrouch', 'o']], blend: 2 },
    jump: { k: [[0, 'dlrCrouch'], [4, 'dlrRise', 'o'], [22, 'dlrFall', 'sine']], blend: 1 },
    jumpB: { k: [[0, 'dlrCrouch'], [4, { p: 'dlrRise', ln: -16 }, 'o'], [22, 'dlrFall', 'sine']], blend: 1 },
    // o segundo pulo: uma cambalhota frouxa
    jump2: { k: [[0, 'dlrApex'], [6, { p: 'dlrApex', rot: 180, hF: [20, 30], hB: [-20, 30] }, 'sine'], [12, { p: 'dlrFall', rot: 360 }, 'o'], [20, 'dlrFall', 'sine']], blend: 1 },
    jump2b: { k: [[0, 'dlrApex'], [6, { p: 'dlrApex', rot: -180, hF: [20, 30], hB: [-20, 30] }, 'sine'], [12, { p: 'dlrFall', rot: -360 }, 'o'], [20, 'dlrFall', 'sine']], blend: 1 },
    fall: { k: [[0, 'dlrFall'], [14, { p: 'dlrFall', hd: 18, fB: [-18, 0] }, 'sine']], blend: 5 },
    land: { k: [[0, { p: 'dlrLand', sq: 0.88 }], [4, { p: 'dlrLand', sq: 1 }, 'o'], [12, 'ready', 'sine']], blend: 1 },
    dash: { k: [[0, 'ready'], [3, { p: 'dlrDash', gh: 0.8 }, 'o'], [10, { p: 'dlrDash', gh: 0.6 }], [15, { p: 'ready', gh: 0 }, 'sine']], blend: 1 },
    backdash: { k: [[0, 'ready'], [3, { p: 'dlrHop', gh: 0.5 }, 'o'], [11, { p: 'dlrHop', gh: 0.2 }], [16, { p: 'ready', gh: 0 }, 'sine']], blend: 2 },
    airdash: { k: [[0, { p: 'dlrAirDash', gh: 1 }], [3, { p: 'dlrAirDash', gh: 1 }, 'o'], [10, { p: 'dlrAirDash', gh: 0.5 }], [14, { p: 'dlrFall', gh: 0 }, 'sine']], blend: 1 },
    airdashB: { k: [[0, { p: 'dlrHop', gh: 0.8 }], [3, { p: 'dlrHop', ln: -26, gh: 0.8 }, 'o'], [10, { p: 'dlrHop', gh: 0.4 }], [14, { p: 'dlrFall', gh: 0 }, 'sine']], blend: 2 },
    wallSlide: { k: [[0, { p: 'dlrWall', sq: 0.94 }], [4, { p: 'dlrWall', sq: 1 }, 'o'], [30, { p: 'dlrWall', hd: 16 }, 'sine']], blend: 2 },
    wallJump: { k: [[0, 'dlrWall'], [2, 'dlrWallKick', 'snap'], [8, { p: 'dlrFall', ln: 14 }, 'o'], [18, 'dlrFall', 'sine']], blend: 1 },
    brake: { k: [[0, { p: 'dlrBrake', sq: 0.94 }], [5, { p: 'dlrBrake', hip: [-18, -60], sq: 1 }, 'o'], [10, 'dlrReady', 'sine'], [16, 'ready', 'sine']], blend: 2 },
    // planar (asas): o corpo boia e ondula
    dlrGlide: { k: [[0, 'dlrGlide'], [12, { p: 'dlrGlide', hd: 6, ln: 26 }, 'sine'], [24, 'dlrGlide', 'sine']], loop: true, len: 24, blend: 4 },
    // o Despertar: tonto, gira a cabeça entre as mãos
    dlrDizzy: { k: [[0, { p: 'dlrDizzy', sq: 0.94 }], [8, 'dlrDizzy2', 'sine'], [16, 'dlrDizzy', 'sine'], [24, 'dlrDizzy2', 'sine'], [30, 'ready', 'sine']], blend: 2, hold: 30 },
    // gestos soltos: coça o braço (onde a pele borbulha); olha o termômetro e sopra; ri sozinho com os ombros
    'fid.dlrScratch': {
      k: [[0, 'ready'], [8, { p: 'ready', hB: [30, -6], hd: 20 }, 'o'], [12, { p: 'ready', hB: [34, -2], hd: 22 }, 'sine'], [16, { p: 'ready', hB: [28, -8], hd: 20 }, 'sine'],
        [20, { p: 'ready', hB: [34, -2], hd: 22 }, 'sine'], [34, 'ready', 'sine']],
      blend: 3,
    },
    'fid.dlrThermo': {
      k: [[0, 'ready'], [10, { p: 'ready', hF: [14, -22], hd: 30, ln: 14 }, 'o'], [24, { p: 'ready', hF: [16, -24], hd: 32, ln: 16 }, 'sine'], [30, { p: 'ready', hF: [20, -30], hd: 4 }, 'o'], [44, 'ready', 'sine']],
      blend: 3,
    },
    'fid.dlrGiggle': {
      k: [[0, 'ready'], [6, { p: 'ready', hd: -10, ln: 2 }, 'o'], [9, { p: 'ready', hd: -4, ln: 6 }, 'snap'], [12, { p: 'ready', hd: -12, ln: 0 }, 'snap'], [15, { p: 'ready', hd: -4, ln: 6 }, 'snap'],
        [18, { p: 'ready', hd: -10, ln: 2 }, 'snap'], [32, 'ready', 'sine']],
      blend: 3,
    },
    // reações próprias: a cabeça mole vai primeiro e volta com atraso
    hitHigh: { k: [[0, { p: 'dlrHitHi', hd: -16 }], [3, 'dlrHitHi', 'o'], [9, { p: 'dlrHitHi', hd: -24 }], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    hitMid: { k: [[0, { p: 'dlrHitMid', ln: 22 }], [3, 'dlrHitMid', 'o'], [9, { p: 'dlrHitMid', hd: 18 }], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    hitLow: { k: [[0, 'dlrHitLow'], [3, { p: 'dlrHitLow', hip: [-8, -56], ln: 34 }, 'o'], [9, 'dlrHitLow'], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    // entrada: dorme em pé, a cabeça caída; o termômetro tilinta, ele acorda de um pulo, ri e entra em guarda
    intro: {
      k: [
        [0, { p: 'dlrSleep', glow: 0 }], [30, { p: 'dlrSleep', hd: 30, ln: 18 }, 'sine'], [56, { p: 'dlrSleep', hd: 36, ln: 12 }, 'sine'],
        [66, { p: 'dlrWake', sq: 0.94 }, 'snap'], [74, { p: 'dlrWake', sq: 1 }, 'o'], [92, { p: 'dlrLaugh', gh: 0.3 }, 'o'], [98, { p: 'dlrLaugh', hd: -18 }, 'snap'],
        [104, { p: 'dlrLaugh', hd: -28 }, 'snap'], [110, { p: 'dlrLaugh', hd: -20 }, 'snap'], [124, { p: 'dlrAlert', gh: 0 }, 'o'], [140, 'ready', 'sine'],
      ],
      blend: 1,
    },
    // vitória: a reverência torta, o estalo de dedos e a gargalhada
    victory: {
      k: [[0, 'ready'], [14, { p: 'dlrBow', sq: 0.96 }, 'o'], [34, { p: 'dlrBow', hd: 28 }, 'sine'], [46, { p: 'dlrSnap', gh: 0.4 }, 'o'], [50, { p: 'dlrSnap', hF: [30, -50] }, 'snap'],
        [70, { p: 'dlrLaugh', gh: 0 }, 'o'], [76, { p: 'dlrLaugh', hd: -18 }, 'snap'], [82, { p: 'dlrLaugh', hd: -30 }, 'snap'], [88, { p: 'dlrLaugh', hd: -20 }, 'snap'], [130, 'dlrReady', 'sine']],
      blend: 4,
    },
    timeLose: { k: [[0, 'ready'], [24, { p: 'dlrSlump', glow: 0 }, 'sine']], blend: 4 },
  },
};

// reações do rival nos golpes do Delírio (valem para o elenco inteiro; só usam poses da biblioteca comum)
Object.assign(GENERIC_ANIMS, {
  // enlaçado pelo tentáculo: os braços presos ao corpo, as pernas soltas
  dlrWrapped: {
    k: [[0, { p: 'hitFwd', ln: 10, hd: 12, hF: [6, 30], hB: [-4, 32] }], [6, { p: 'hitFwd', ln: 4, hd: 18, hF: [4, 28], hB: [-6, 30], fF: [14, -8] }, 'sine'],
      [12, { p: 'hitFwd', ln: 10, hd: 12, hF: [6, 30], hB: [-4, 32] }, 'sine']],
    loop: true, len: 12, blend: 1,
  },
  // preso na pinça pela cintura: dobrado, os braços para a frente
  dlrPinched: { k: [[0, { p: 'hitFwd', ln: 40, hd: 26, hF: [30, 30], hB: [20, 36] }], [4, { p: 'hitFwd', ln: 46, hd: 30, hF: [34, 34], hB: [24, 40] }, 'o']], blend: 1, hold: 12 },
  // abraçado pelo pesadelo: o corpo todo encolhe
  dlrHugged: { k: [[0, { p: 'hitFwd', ln: -10, hd: -16, hF: [10, 10], hB: [4, 14] }], [6, { p: 'hitFwd', ln: -14, hd: -22, hF: [8, 6], hB: [2, 10] }, 'sine']], blend: 1, hold: 14 },
});

// parado: o balanço febril — o tronco oscila em períodos que não se repetem (dois senos de períodos incomensuráveis),
// a cabeça corrige atrasada e os dedos da mão da frente tremem
DLR_DEF.look.idleFn = (out, t) => {
  const w = Math.sin(t * 0.83) + 0.6 * Math.sin(t * 1.37 + 1.1);
  out[PX.ln] += w * 1.6;
  out[PX.hd] += Math.sin(t * 0.83 - 0.9) * 2.4 + Math.sin(t * 2.9) * 0.5;
  out[PX['hip.0']] += w * 0.9;
  out[PX['hip.1']] += Math.sin(t * 1.9) * 0.9;
  out[PX['hF.1']] += Math.sin(t * 1.9 + 0.5) * 1.4 + Math.sin(t * 7.3) * 0.35;
  out[PX['hB.1']] += Math.sin(t * 1.9 + 1.9) * 1.0;
};
