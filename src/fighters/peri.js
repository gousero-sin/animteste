// The Cosmos Upgrade — Peri, o Cometa (MOTOR 4.5). Um cometa em forma de corredor: magro, sempre inclinado para a frente,
// canelas enfaixadas e pés descalços. A cabeça é um núcleo de gelo facetado com um brilho em volta; da nuca saem duas
// caudas que apontam sempre para longe do oponente (a de poeira, larga, curva e amarelada; a de íons, fina, reta e azul).
// O oponente é o sol dele: Peri não fica parado na frente, ele dá a volta — a ÓRBITA, a mecânica dele (moves/peri.js).
// Sem arma: golpeia com mãos, pés, ombro e a cabeça de gelo; as caudas entram nos golpes de ← e nos combos.
// Desenho em draw-peri.js e draw-peri-rig.js (as caudas e as lascas do núcleo), perfil de movimento em
// draw-peri-motion.js; efeitos em fx/peri*.js; sons em audio/sfx-peri.js.
'use strict';

// limites de membro (o corpo em cadeia gira membro esticado demais em pausas longas)
const CMT_LEG_MAX = 86, CMT_ARM_MAX = 62;
function cmtFit(p) {
  const q = Object.assign({}, p);
  if (q.hip) {
    let hy = q.hip[1];
    for (const f of ['fF', 'fB']) {
      if (!q[f] || q[f][1] < -2) continue;
      const dx = q[f][0] - q.hip[0], need = q[f][1] - Math.sqrt(Math.max(0, CMT_LEG_MAX * CMT_LEG_MAX - dx * dx));
      if (hy < need) hy = need;
    }
    q.hip = [q.hip[0], hy];
    for (const f of ['fF', 'fB']) {
      if (!q[f]) continue;
      const dx = q[f][0] - q.hip[0], dy = q[f][1] - q.hip[1], d = Math.hypot(dx, dy);
      if (d > CMT_LEG_MAX) q[f] = [q.hip[0] + dx / d * CMT_LEG_MAX, q.hip[1] + dy / d * CMT_LEG_MAX];
    }
  }
  for (const h of ['hF', 'hB']) {
    if (!q[h]) continue;
    const d = Math.hypot(q[h][0], q[h][1]);
    if (d > CMT_ARM_MAX) q[h] = [q[h][0] / d * CMT_ARM_MAX, q[h][1] / d * CMT_ARM_MAX];
  }
  return q;
}
// toda pose declara o brilho do núcleo (glow) e o giro (rot): senão o ajuste de uma chave vaza para as seguintes
function cmtPoses(lib) {
  const out = {};
  for (const k in lib) out[k] = cmtFit(Object.assign({ glow: 0, rot: 0 }, lib[k]));
  return out;
}

CHAR_DEFS.peri = {
  id: 'peri',
  name: 'Peri, o Cometa',
  short: 'PERI',
  glyph: '彗',
  engine: 4.5,
  desc: 'Não fica na frente: dá a volta. ↓ + especial perto do oponente o põe em órbita; soltar o especial o lança pela tangente: mais rápido, mais forte.',
  stats: {
    hp: 950, walkF: 295, walkB: 250, run: 690,
    dashV: 1080, dashF: 13, dashInv: [2, 8], bdashV: 940, bdashF: 15, bdashInv: [1, 10],
    jumpV: 1340, jump2V: 1100, jumpX: 345, airAccel: 2600, airMax: 390, jumpPre: 3,
    gravity: 3250, fallMax: 1500, maxJumps: 2, weight: 0.9,
    airDashes: 1, airDashV: 1040, airDashF: 15, wallJumpX: 660,
  },
  rig: { scale: 1, lw: 13, tw: 16, hr: 21, weapon: null },
  look: {
    accent: '#4aa8ff', ghost: '#9fdcff', tint: '#4aa8ff', glowRGB: '160,220,255',
    smear: 1.1, smearRGB: '241,215,154',
    ice: { base: '#d8f1ff', shade: '#9cc8e6', hi: '#ffffff', deep: '#5d8fb8', ink: '#16202c' },
    ion: { base: '#4aa8ff', hi: '#bfe4ff', deep: '#1d4f9c' },
    dust: { base: '#f1d79a', shade: '#c9a862', hi: '#fff3d2', deep: '#8a6a34' },
    rock: { base: '#1a1c22', shade: '#0e0f13', hi: '#3a3e4a', line: '#07080a' },
    wrap: { base: '#d9d2c2', shade: '#a39a86', line: '#3b3428' },
    skin: { base: '#b98d6c', shade: '#8a6448', line: '#2a1a10' },
    // a cauda de poeira: fita larga presa na nuca, que abre para a ponta. O pano é a física (o vento solar vem do aparelho,
    // draw-peri-rig.js); o desenho da fita é o cmtDustTail (draw-peri.js), por isso o pano em si é transparente
    cloth: [
      { type: 'strip', bone: ['head', 'neck'], at: 0.35, cols: 3, rows: 8, w: 30, len: 168, color: 'rgba(0,0,0,0)', line: 'rgba(0,0,0,0)', tatter: 0, wind: 0, lift: 0.2, flare: 1.8, grav: 380, layer: 'back', seed: 23 },
    ],
  },
  poses: cmtPoses({
    // largada de corrida: o peso todo na frente, o pé de trás na ponta, a mão da frente baixa e pronta
    ready: { hip: [4, -72], ln: 22, hd: -12, hF: [30, 4], hB: [-24, 16], fF: [34, 0], fB: [-36, -3] },
    guard: { hip: [-2, -70], ln: 12, hd: -2, hF: [30, -28], hB: [22, -12], fF: [34, 0], fB: [-36, 0] },
    run: { hip: [14, -78], ln: 34, hd: -18, hF: [-24, 16], hB: [-38, 4], fF: [22, 0], fB: [-26, -10] },
    // ---- assinatura ----
    cmtReady: { hip: [4, -64], ln: 34, hd: -22, hF: [34, 26], hB: [-30, -4], fF: [36, 0], fB: [-40, -6] },
    // deitado na curva: o corpo cai para dentro da volta, a mão de dentro quase raspa o chão
    cmtBank: { hip: [8, -60], ln: 42, hd: -20, hF: [22, 50], hB: [-44, -12], fF: [42, 0], fB: [-46, -10] },
    // encolhido, quase parado no alto
    cmtApex: { hip: [0, -90], ln: 30, hd: 6, hF: [22, 8], hB: [10, 16], fF: [20, -50], fB: [-2, -42] },
    // reto como flecha, a cabeça de gelo na frente
    cmtDive: { hip: [0, -86], ln: 72, hd: -34, hF: [-26, 22], hB: [-40, 12], fF: [-52, -50], fB: [-64, -38] },
    // aceno indo embora (vitória)
    cmtWave: { hip: [-6, -84], ln: -4, hd: -10, hF: [26, -56], hB: [-18, 30], fF: [18, 0], fB: [-26, 0] },
    cmtAlert: { hip: [4, -64], ln: 28, hd: -16, hF: [34, -20], hB: [-8, -4], fF: [38, 0], fB: [-40, -6] },
    // ---- locomoção ----
    cmtCrouch: { hip: [0, -50], ln: 30, hd: -14, hF: [24, 30], hB: [-30, 26], fF: [32, 0], fB: [-34, 0] },
    cmtRise: { hip: [0, -92], ln: 12, hd: -14, hF: [22, -42], hB: [-34, 12], fF: [16, -30], fB: [-14, -12] },
    cmtFall: { hip: [0, -90], ln: 18, hd: -6, hF: [36, -14], hB: [-36, -8], fF: [22, -16], fB: [-20, -6] },
    cmtTuck: { hip: [0, -88], ln: 26, hd: 8, hF: [24, 14], hB: [12, 20], fF: [24, -48], fB: [2, -40] },
    cmtLand: { hip: [4, -48], ln: 34, hd: -10, hF: [36, 30], hB: [-34, 20], fF: [34, 0], fB: [-36, 0] },
    // derrapagem: os pés na frente, o corpo para trás, os braços abertos (as caudas passam por cima)
    cmtBrake: { hip: [-16, -60], ln: -16, hd: 8, hF: [40, -12], hB: [-40, 6], fF: [52, 0], fB: [-24, 0] },
    cmtDash: { hip: [16, -60], ln: 46, hd: -22, hF: [-30, 22], hB: [-44, 8], fF: [40, 0], fB: [-56, -14] },
    cmtHop: { hip: [-12, -88], ln: -10, hd: 2, hF: [30, -4], hB: [-24, 10], fF: [22, -22], fB: [-26, -30] },
    cmtAirDash: { hip: [0, -88], ln: 56, hd: -28, hF: [-34, 24], hB: [-46, 14], fF: [-20, -40], fB: [-46, -30] },
    cmtWall: { hip: [-14, -74], ln: -8, hd: 6, hF: [30, 4], hB: [-30, -24], fF: [12, -34], fB: [-34, -8] },
    cmtWallKick: { hip: [8, -86], ln: 34, hd: -14, hF: [-24, 14], hB: [-40, 4], fF: [16, -44], fB: [-44, -10] },
    // em órbita: deitado para dentro da volta, os braços abertos como asas, os joelhos meio recolhidos
    cmtOrbit: { hip: [0, -88], ln: 38, hd: -18, hF: [40, -8], hB: [-42, -14], fF: [8, -40], fB: [-30, -26] },
    // ---- apanhando: o núcleo vai para trás primeiro, o corpo vem depois ----
    cmtHitHi: { hip: [-10, -80], ln: -26, hd: -34, hF: [30, 24], hB: [-40, 2], fF: [30, 0], fB: [-36, 0] },
    cmtHitMid: { hip: [-14, -66], ln: 44, hd: 24, hF: [10, 44], hB: [-14, 40], fF: [30, 0], fB: [-40, 0] },
    cmtHitLow: { hip: [-6, -58], ln: 34, hd: -10, hF: [40, 20], hB: [-34, 10], fF: [16, -14], fB: [-40, 0] },
    // ---- cenas ----
    cmtStand: { hip: [0, -86], ln: 6, hd: -4, hF: [12, 56], hB: [-10, 56], fF: [14, 0], fB: [-14, 0] },
  }),
  anims: {
    prejump: { k: [[0, 'ready'], [3, 'cmtCrouch', 'o']], blend: 2 },
    jump: { k: [[0, 'cmtCrouch'], [4, 'cmtRise', 'o'], [20, 'cmtFall', 'sine']], blend: 1 },
    jumpB: { k: [[0, 'cmtCrouch'], [4, { p: 'cmtRise', ln: -10 }, 'o'], [20, 'cmtFall', 'sine']], blend: 1 },
    fall: { k: [[0, 'cmtFall'], [14, { p: 'cmtFall', hd: 4, fB: [-20, -2] }, 'sine']], blend: 5 },
    // segundo pulo: uma cambalhota rápida e apertada, como uma pedra que quica no gelo
    jump2: { k: [[0, { p: 'cmtTuck', gh: 0.4 }], [5, { p: 'cmtTuck', rot: 150 }, 'i2'], [11, { p: 'cmtTuck', rot: 330 }, 'o2'], [18, { p: 'cmtFall', rot: 360, gh: 0 }, 'sine']], blend: 1 },
    jump2b: { k: [[0, { p: 'cmtTuck', gh: 0.4 }], [5, { p: 'cmtTuck', rot: -150 }, 'i2'], [11, { p: 'cmtTuck', rot: -330 }, 'o2'], [18, { p: 'cmtFall', rot: -360, gh: 0 }, 'sine']], blend: 1 },
    land: { k: [[0, { p: 'cmtLand', sq: 0.84 }], [4, { p: 'cmtLand', sq: 1 }, 'o'], [12, 'ready', 'sine']], blend: 1 },
    dash: { k: [[0, 'ready'], [2, { p: 'cmtDash', gh: 1 }, 'o'], [10, { p: 'cmtDash', gh: 0.7 }], [14, { p: 'ready', gh: 0 }, 'sine']], blend: 1 },
    backdash: { k: [[0, 'ready'], [3, { p: 'cmtHop', gh: 0.7 }, 'o'], [11, { p: 'cmtHop', gh: 0.3 }], [16, { p: 'ready', gh: 0 }, 'sine']], blend: 2 },
    airdash: { k: [[0, { p: 'cmtAirDash', gh: 1 }], [3, { p: 'cmtAirDash', gh: 1 }, 'o'], [11, { p: 'cmtAirDash', gh: 0.5 }], [15, { p: 'cmtFall', gh: 0 }, 'sine']], blend: 1 },
    wallSlide: { k: [[0, { p: 'cmtWall', sq: 0.94 }], [4, { p: 'cmtWall', sq: 1 }, 'o'], [30, { p: 'cmtWall', hd: 12 }, 'sine']], blend: 2 },
    wallJump: { k: [[0, 'cmtWall'], [2, 'cmtWallKick', 'snap'], [6, { p: 'cmtTuck', rot: -140 }, 'o'], [12, { p: 'cmtTuck', rot: -330 }], [18, { p: 'cmtFall', rot: -360 }, 'sine']], blend: 1 },
    // a freada: derrapa com os pés na frente, quase senta; depois volta à largada
    brake: { k: [[0, { p: 'cmtBrake', sq: 0.94 }], [5, { p: 'cmtBrake', hip: [-20, -56], sq: 1 }, 'o'], [10, { p: 'cmtReady' }, 'sine'], [16, 'ready', 'sine']], blend: 2 },
    // em órbita (laço): o corpo deitado, os braços equilibram, as pernas pedalam devagar
    cmtOrbit: {
      k: [[0, 'cmtOrbit'], [10, { p: 'cmtOrbit', fF: [14, -34], fB: [-34, -30], hF: [44, -2] }, 'sine'], [20, 'cmtOrbit', 'sine']],
      loop: true, len: 20, blend: 3,
    },
    // o alto da órbita: encolhido, quase parado, olhando para baixo
    cmtOrbitTop: { k: [[0, 'cmtApex'], [12, { p: 'cmtApex', hd: 12, fF: [24, -46] }, 'sine'], [24, 'cmtApex', 'sine']], loop: true, len: 24, blend: 4 },
    // saída da órbita pela tangente (Estilingue)
    cmtSling: { k: [[0, { p: 'cmtDive', ln: 40, gh: 1 }], [6, { p: 'cmtDive', gh: 0.8 }, 'o'], [16, { p: 'cmtFall', gh: 0 }, 'sine']], blend: 1 },
    // gestos soltos (camada aditiva sobre a guarda): sacudir o gelo da cabeça e dar um passo de corrida no lugar
    'fid.cmtShake': {
      k: [[0, 'ready'], [6, { p: 'ready', hd: 14, ln: 16 }, 'o'], [10, { p: 'ready', hd: -10 }, 'snap'], [14, { p: 'ready', hd: 12 }, 'snap'], [18, { p: 'ready', hd: -6 }, 'snap'], [22, { p: 'ready', hd: 4, hF: [22, -30] }, 'o'], [32, 'ready', 'sine']],
      blend: 3,
    },
    'fid.cmtJog': {
      k: [[0, 'ready'], [5, { p: 'ready', fF: [30, -18], hip: [6, -76], hF: [-10, 18] }, 'o'], [10, 'ready', 'sine'], [15, { p: 'ready', fB: [-30, -20], hip: [2, -76], hB: [20, -10] }, 'o'], [20, 'ready', 'sine'], [25, { p: 'ready', fF: [30, -16], hip: [6, -75], hF: [-8, 16] }, 'o'], [32, 'ready', 'sine']],
      blend: 3,
    },
    // reações próprias: o núcleo vai primeiro, o corpo vem atrás
    hitHigh: { k: [[0, { p: 'cmtHitHi', hd: -16 }], [3, { p: 'cmtHitHi' }, 'o'], [9, { p: 'cmtHitHi', hd: -22 }], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    hitMid: { k: [[0, { p: 'cmtHitMid', ln: 26 }], [3, 'cmtHitMid', 'o'], [9, { p: 'cmtHitMid', hd: 18 }], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    hitLow: { k: [[0, 'cmtHitLow'], [3, { p: 'cmtHitLow', hip: [-8, -52], ln: 40 }, 'o'], [9, 'cmtHitLow'], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    // entrada: cai do céu de cabeça como um cometa, derrapa e se levanta na largada
    intro: {
      k: [
        [0, { p: 'cmtDive', hip: [-240, -420], fF: [-292, -470], fB: [-304, -458], rot: 34, gh: 1, glow: 1 }],
        [26, { p: 'cmtDive', hip: [-70, -150], fF: [-122, -200], fB: [-134, -188], rot: 34, gh: 1, glow: 1 }, 'i2'],
        [32, { p: 'cmtLand', sq: 0.8, rot: 0, gh: 0.6, glow: 0.8 }, 'snap'], [40, { p: 'cmtBrake', sq: 1, gh: 0 }, 'o'],
        [58, { p: 'cmtBrake', hip: [-6, -64] }, 'sine'], [72, 'cmtStand', 'sine'], [84, { p: 'cmtStand', hd: 16 }, 'o'], [90, { p: 'cmtStand', hd: -12 }, 'snap'],
        [96, { p: 'cmtStand', hd: 8 }, 'snap'], [112, 'cmtReady', 'o'], [130, 'ready', 'sine'],
      ],
      blend: 1,
    },
    // vitória: dá uma volta correndo, vira de costas indo embora e acena sem olhar
    victory: {
      k: [[0, 'ready'], [12, 'cmtBank', 'o'], [26, { p: 'cmtBank', turn: 0.5, hip: [-10, -62] }, 'sine'], [40, { p: 'cmtWave', turn: 0.8 }, 'o'],
        [54, { p: 'cmtWave', turn: 0.8, hF: [40, -46] }, 'sine'], [68, { p: 'cmtWave', turn: 0.8 }, 'sine'], [82, { p: 'cmtWave', turn: 0.8, hF: [40, -46] }, 'sine'], [100, { p: 'cmtWave', turn: 0.8 }, 'sine']],
      blend: 4,
    },
  },
};

// parado não para: quica na ponta dos pés, o tronco respira curto e a mão da frente marca o ritmo
CHAR_DEFS.peri.look.idleFn = (out, t) => {
  const b = Math.sin(t * 3.1), q = Math.max(0, b);
  out[PX['hip.1']] -= q * 3.2;
  out[PX['fB.1']] -= q * 3.6;
  out[PX.ln] += Math.sin(t * 1.7) * 1.4;
  out[PX.hd] += Math.sin(t * 0.8) * 2;
  out[PX['hF.1']] += Math.sin(t * 3.1 + 0.6) * 2.4;
  out[PX['hB.0']] += Math.cos(t * 1.9) * 2;
};
