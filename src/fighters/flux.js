// Flux, a Deusa do Sol (motor 5.0, MoveGo), gêmea de Ikra nos MultiGods: máscara esculpida, cabeleira de chama,
// coroa-disco, corpete claro, saia e MANTO SOLAR; a arma são os SÓIS, corpos do MoveGo na simulação (moves/flux*.js).
// Ficha: docs/multigods/ficha-flux.md. Desenho em draw-flux*.js, efeitos em fx/flux*.js, sons em audio/sfx-flux.js.
'use strict';

// limites de membro (pernas: coxa + canela da pose; braços: o alcance do ombro)
const FLX_LEG_MAX = 90, FLX_ARM_MAX = 64;
function flxFit(p) {
  const q = Object.assign({}, p);
  if (q.hip) {
    let hy = q.hip[1];
    for (const f of ['fF', 'fB']) {
      if (!q[f] || q[f][1] < -2) continue;
      const dx = q[f][0] - q.hip[0], need = q[f][1] - Math.sqrt(Math.max(0, FLX_LEG_MAX * FLX_LEG_MAX - dx * dx));
      if (hy < need) hy = need;
    }
    q.hip = [q.hip[0], hy];
    for (const f of ['fF', 'fB']) {
      if (!q[f]) continue;
      const dx = q[f][0] - q.hip[0], dy = q[f][1] - q.hip[1], d = Math.hypot(dx, dy);
      if (d > FLX_LEG_MAX) q[f] = [q.hip[0] + dx / d * FLX_LEG_MAX, q.hip[1] + dy / d * FLX_LEG_MAX];
    }
  }
  for (const h of ['hF', 'hB']) {
    if (!q[h]) continue;
    const d = Math.hypot(q[h][0], q[h][1]);
    if (d > FLX_ARM_MAX) q[h] = [q[h][0] / d * FLX_ARM_MAX, q[h][1] / d * FLX_ARM_MAX];
  }
  return q;
}
// toda pose declara glow, rot e aux (manto: 0 caído, 1 em leque): nenhum canal vaza para a pose seguinte
function flxPoses(lib) {
  const out = {};
  for (const k in lib) out[k] = flxFit(Object.assign({ glow: 0, rot: 0, aux: 0 }, lib[k]));
  return out;
}

const FLX_DEF = {
  id: 'flux',
  name: 'Flux, a Deusa do Sol',
  short: 'FLUX',
  glyph: '日',
  engine: 5,
  desc: 'Molda Sóis de verdade: eles quicam, se atraem e são rebatidos como bolas de bilhar pelos chutes e golpes pesados dela. Dois Sóis que se chocam viram Supernova, e a Convergência Solar puxa todos uns contra os outros.',
  stats: {
    hp: 960, walkF: 245, walkB: 210, run: 585,
    dashV: 980, dashF: 15, dashInv: [2, 8], bdashV: 880, bdashF: 17, bdashInv: [1, 10],
    jumpV: 1360, jump2V: 1140, jumpX: 330, airAccel: 2300, airMax: 350, jumpPre: 4,
    gravity: 3250, fallMax: 1540, maxJumps: 2, weight: 0.94,
    airDashes: 1, airDashV: 900, airDashF: 14, airDashInv: [1, 6], wallJumpX: 600,
  },
  rig: { scale: 1.03, lw: 9, tw: 14, hr: 19 },
  look: {
    accent: '#f3c45a', ghost: '#fff4c8', tint: '#ff9d2e', glowRGB: '255,196,92',
    smear: 1, smearRGB: '255,170,70',
    // luz não sangra: os impactos soltam centelhas e pó de ouro, e o nocaute não deixa poça
    bloodless: '#ffb347',
    flx: {
      skin: '#f3e8d5', skinShade: '#cfb38b', skinDeep: '#9a774a', socket: '#4e321a', eye: '#ffcf4d', ink: '#18110c', thread: '#ffe9a6',
      lozenge: '#ffd86b', flameHi: '#fff4b8', flame: '#ff9d2e', flameDeep: '#d94814',
      gold: '#f3c45a', goldDeep: '#7a4f16', goldMid: '#d8a33a', ring: '#f2c14e',
      obsidian: '#1c1618', obsidianHi: '#3a2c30', ivory: '#e9e3d8', ivoryShade: '#bdb3a3',
      capeOut: '#1b141a', capeIn0: '#ffcf56', capeIn1: '#ff7324', capeIn2: '#9e2512', skirt: '#211a1f', skirtHi: '#3b2e36',
      skirtDeep: '#140f14', skinBack: '#d6c6ad', goldHi: '#fff0b0', capeNeb: '120,60,140', star: '#ffe9b8',
      flameRGB: '255,157,46', glowRGB: '255,196,92', threadRGB: '255,233,166',
    },
    // o manto, a cabeleira de chama, a coroa, o halo e os aros são aparelhos próprios (draw-flux-rig.js)
    cloth: [],
  },
  poses: flxPoses({
    // guarda celeste: ereta, a palma da frente para cima com o Sol, a de trás junto ao peito
    ready: { hip: [-2, -86], ln: 2, hd: -6, hF: [40, -6], hB: [14, 8], fF: [30, 0], fB: [-30, 0] },
    guard: { hip: [-6, -82], ln: -2, hd: 2, hF: [24, -36], hB: [22, -20], fF: [32, 0], fB: [-34, 0] },
    run: { hip: [10, -80], ln: 22, hd: -8, hF: [-24, 12], hB: [-36, 4], fF: [32, 0], fB: [-36, -12] },
    flxReady: { hip: [-2, -86], ln: 3, hd: -7, hF: [42, -9], hB: [12, 6], fF: [32, 0], fB: [-30, 0] },
    flxAlert: { hip: [-6, -80], ln: 6, hd: -2, hF: [38, -30], hB: [22, -10], fF: [36, 0], fB: [-36, 0], glow: 0.35 },
    flxGuard: { hip: [-6, -82], ln: -2, hd: 4, hF: [22, -38], hB: [24, -22], fF: [34, 0], fB: [-36, 0] },
    // ---- locomoção ----
    flxCrouch: { hip: [-2, -58], ln: 16, hd: -4, hF: [30, 10], hB: [-14, 24], fF: [32, 0], fB: [-32, 0] },
    flxRise: { hip: [0, -94], ln: -4, hd: -10, hF: [30, -40], hB: [-34, -6], fF: [16, -26], fB: [-12, -8] },
    flxApex: { hip: [0, -92], ln: 6, hd: -4, hF: [36, -16], hB: [-30, -20], fF: [22, -40], fB: [-10, -28] },
    flxFall: { hip: [0, -92], ln: 2, hd: 0, hF: [36, -34], hB: [-34, -26], fF: [20, -12], fB: [-18, -4] },
    flxLand: { hip: [2, -60], ln: 18, hd: -2, hF: [42, 6], hB: [-32, 8], fF: [36, 0], fB: [-36, 0] },
    flxBrake: { hip: [-14, -66], ln: -12, hd: 6, hF: [44, -12], hB: [-32, -20], fF: [52, 0], fB: [-22, 0] },
    flxDash: { hip: [14, -72], ln: 28, hd: -14, hF: [12, -6], hB: [-14, 4], fF: [40, 0], fB: [-54, -12] },
    flxHop: { hip: [-14, -86], ln: -14, hd: 4, hF: [36, -30], hB: [-26, -8], fF: [20, -22], fB: [-26, -28] },
    flxAirDash: { hip: [0, -90], ln: 32, hd: -16, hF: [-26, 6], hB: [-40, 0], fF: [-6, -30], fB: [-36, -20] },
    flxWall: { hip: [-14, -78], ln: -6, hd: 6, hF: [30, -10], hB: [-30, -28], fF: [12, -34], fB: [-32, -8] },
    flxWallKick: { hip: [8, -88], ln: 28, hd: -12, hF: [-22, 10], hB: [-38, 0], fF: [16, -42], fB: [-44, -10] },
    // ---- apanhando: o corpo leve recua inteiro, a cabeça por último ----
    flxHitHi: { hip: [-10, -82], ln: -22, hd: -24, hF: [26, -6], hB: [-36, -10], fF: [32, 0], fB: [-38, 0] },
    flxHitMid: { hip: [-10, -80], ln: 22, hd: 16, hF: [18, 30], hB: [-6, 30], fF: [30, 0], fB: [-40, 0] },
    flxHitLow: { hip: [-6, -70], ln: 20, hd: -8, hF: [36, 6], hB: [-30, 0], fF: [18, -12], fB: [-40, 0] },
    // ---- cenas ----
    // a prece do Sol: os dois braços em concha diante do peito (o Sol em miniatura entre as mãos)
    flxCupped: { hip: [0, -88], ln: 4, hd: 12, hF: [22, 6], hB: [18, 8], fF: [12, 0], fB: [-12, 0] },
    flxKneel: { hip: [4, -50], ln: 18, hd: 22, hF: [26, 18], hB: [20, 20], fF: [28, 0], fB: [-30, -24] },
    flxOpen: { hip: [0, -92], ln: -6, hd: -14, hF: [46, -40], hB: [-44, -38], fF: [16, 0], fB: [-16, 0], glow: 1 },
    flxOffer: { hip: [-2, -88], ln: 2, hd: -10, hF: [40, -42], hB: [12, 2], fF: [26, 0], fB: [-26, 0], glow: 0.6 },
    flxHigh: { hip: [0, -92], ln: -4, hd: -18, hF: [10, -60], hB: [-6, -58], fF: [14, 0], fB: [-14, 0], glow: 1 },
    flxBow: { hip: [-4, -82], ln: 24, hd: 18, hF: [18, 18], hB: [14, 22], fF: [20, 0], fB: [-24, 0] },
    flxDim: { hip: [-4, -70], ln: 26, hd: 30, hF: [14, 50], hB: [4, 52], fF: [20, 0], fB: [-22, 0] },
  }),
  anims: {
    prejump: { k: [[0, 'ready'], [4, 'flxCrouch', 'o']], blend: 2 },
    jump: { k: [[0, 'flxCrouch'], [4, 'flxRise', 'o'], [22, 'flxFall', 'sine']], blend: 1 },
    jumpB: { k: [[0, 'flxCrouch'], [4, { p: 'flxRise', ln: -16 }, 'o'], [22, 'flxFall', 'sine']], blend: 1 },
    fall: { k: [[0, 'flxFall'], [14, { p: 'flxFall', hd: 4, fB: [-16, 0] }, 'sine']], blend: 5 },
    // pouso leve: o joelho absorve e o manto chega depois
    land: { k: [[0, { p: 'flxLand', sq: 0.9 }], [4, { p: 'flxLand', sq: 1 }, 'o'], [12, 'ready', 'sine']], blend: 1 },
    dash: { k: [[0, 'ready'], [3, { p: 'flxDash', gh: 0.8 }, 'o'], [11, { p: 'flxDash', gh: 0.6 }], [15, { p: 'ready', gh: 0 }, 'sine']], blend: 1 },
    backdash: { k: [[0, 'ready'], [3, { p: 'flxHop', gh: 0.5 }, 'o'], [12, { p: 'flxHop', gh: 0.2 }], [17, { p: 'ready', gh: 0 }, 'sine']], blend: 2 },
    airdash: { k: [[0, { p: 'flxAirDash', gh: 1 }], [3, { p: 'flxAirDash', gh: 1 }, 'o'], [11, { p: 'flxAirDash', gh: 0.5 }], [15, { p: 'flxFall', gh: 0 }, 'sine']], blend: 1 },
    airdashB: { k: [[0, { p: 'flxHop', gh: 0.8 }], [3, { p: 'flxHop', ln: -24, gh: 0.8 }, 'o'], [11, { p: 'flxHop', gh: 0.4 }], [15, { p: 'flxFall', gh: 0 }, 'sine']], blend: 2 },
    wallSlide: { k: [[0, { p: 'flxWall', sq: 0.95 }], [4, { p: 'flxWall', sq: 1 }, 'o'], [30, { p: 'flxWall', hd: 10 }, 'sine']], blend: 2 },
    wallJump: { k: [[0, 'flxWall'], [2, 'flxWallKick', 'snap'], [8, { p: 'flxFall', ln: 12 }, 'o'], [18, 'flxFall', 'sine']], blend: 1 },
    brake: { k: [[0, { p: 'flxBrake', sq: 0.95 }], [5, { p: 'flxBrake', hip: [-16, -62], sq: 1 }, 'o'], [10, 'flxReady', 'sine'], [16, 'ready', 'sine']], blend: 2 },
    // gestos soltos sobre a guarda: gira o Sol nos dedos, ajeita a coroa, olha o halo por cima do ombro
    'fid.flxSpin': {
      k: [[0, 'ready'], [8, { p: 'ready', hF: [30, -34], hd: -10 }, 'o'], [14, { p: 'ready', hF: [26, -40], hd: -12 }, 'sine'], [20, { p: 'ready', hF: [32, -32], hd: -10 }, 'sine'],
        [26, { p: 'ready', hF: [26, -40], hd: -12 }, 'sine'], [38, 'ready', 'sine']],
      blend: 3,
    },
    'fid.flxCrown': {
      k: [[0, 'ready'], [10, { p: 'ready', hB: [22, -52], hd: -2 }, 'o'], [18, { p: 'ready', hB: [24, -56], hd: -6 }, 'sine'], [22, { p: 'ready', hB: [26, -54], hd: -4 }, 'snap'], [36, 'ready', 'sine']],
      blend: 3,
    },
    'fid.flxHalo': {
      k: [[0, 'ready'], [10, { p: 'ready', hd: 14, glow: 0.4 }, 'o'], [20, { p: 'ready', hd: 18, glow: 0.6 }, 'sine'], [26, { p: 'ready', hd: -10, glow: 0.2 }, 'o'], [38, 'ready', 'sine']],
      blend: 3,
    },
    // reações próprias: o corpo leve recua inteiro e a cabeça vai por último (o manto e a chama ficam com a física)
    hitHigh: { k: [[0, { p: 'flxHitHi', hd: -10 }], [3, 'flxHitHi', 'o'], [9, { p: 'flxHitHi', hd: -16 }], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    hitMid: { k: [[0, { p: 'flxHitMid', ln: 18 }], [3, 'flxHitMid', 'o'], [9, { p: 'flxHitMid', hd: 10 }], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    hitLow: { k: [[0, 'flxHitLow'], [3, { p: 'flxHitLow', hip: [-8, -56], ln: 30 }, 'o'], [9, 'flxHitLow'], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    // entrada: ajoelhada em prece com o Sol entre as mãos; ergue-se, abre os braços e oferece o Sol na palma
    intro: {
      k: [
        [0, { p: 'flxKneel', glow: 0.2 }], [30, { p: 'flxKneel', hd: 18, glow: 0.4 }, 'sine'], [52, { p: 'flxCupped', glow: 0.6 }, 'sine'],
        [70, { p: 'flxOpen', sq: 0.97 }, 'o'], [78, { p: 'flxOpen', sq: 1, glow: 1 }, 'snap'], [100, { p: 'flxOpen', hd: -18, glow: 0.8 }, 'sine'],
        [118, { p: 'flxOffer', glow: 0.5 }, 'o'], [140, 'ready', 'sine'],
      ],
      blend: 1,
    },
    // vitória: ergue o Sol acima da cabeça com as duas mãos, o halo pulsa, e ela se curva em reverência serena
    victory: {
      k: [[0, 'ready'], [10, { p: 'flxCupped', sq: 0.97 }, 'o'], [24, { p: 'flxHigh', sq: 1, gh: 0.3 }, 'o'], [56, { p: 'flxHigh', hd: -22, gh: 0 }, 'sine'],
        [80, { p: 'flxCupped', glow: 0.5 }, 'sine'], [104, { p: 'flxBow', glow: 0.3 }, 'o'], [140, { p: 'flxBow', glow: 0.2 }, 'sine']],
      blend: 4,
    },
    timeLose: { k: [[0, 'ready'], [24, { p: 'flxDim', glow: 0 }, 'sine']], blend: 4 },
  },
};

// reações do rival nos golpes da Flux (valem para o elenco inteiro; só usam poses da biblioteca comum)
Object.assign(GENERIC_ANIMS, {
  // preso na órbita dos feixes cruzados do Eclipse: braços abertos, o corpo gira devagar
  flxOrbit: {
    k: [[0, { p: 'flyBack', rot: -10, ln: -10, hd: -14, hF: [30, -40], hB: [-30, -40], fF: [20, -10], fB: [-20, -6] }], [12, { p: 'flyBack', rot: 10, ln: -4, hd: -20, hF: [34, -46], hB: [-26, -44], fF: [24, -14], fB: [-16, -2] }, 'sine'],
      [24, { p: 'flyBack', rot: -10, ln: -10, hd: -14, hF: [30, -40], hB: [-30, -40], fF: [20, -10], fB: [-20, -6] }, 'sine']],
    loop: true, len: 24, blend: 2,
  },
  // ofuscado pela Supernova: o braço cobre o rosto
  flxDazzle: { k: [[0, { p: 'hit', ln: -20, hd: -20, hF: [14, -50] }], [5, { p: 'hit', ln: -14, hd: -24, hF: [10, -54] }, 'o'], [14, { p: 'hit', ln: -8, hF: [16, -46] }, 'sine']], blend: 1, hold: 14 },
});

// parado: respira como quem flutua; o quadril só desce da guarda (subir tiraria o pé do chão)
FLX_DEF.look.idleFn = (out, t) => {
  out[PX.ln] += Math.sin(t * 1.0) * 1.1;
  out[PX.hd] -= Math.sin(t * 1.0 - 0.7) * 1.4;
  out[PX['hip.1']] += 1.6 + Math.sin(t * 2.0) * 0.5;
  out[PX['hF.1']] += Math.sin(t * 2.0 + 0.5) * 1.6;
  out[PX['hF.0']] += Math.sin(t * 1.0 + 1.1) * 0.8;
  out[PX['hB.1']] += Math.sin(t * 2.0 + 1.9) * 0.9;
};
// andando: o quadril 5 u abaixo da guarda deixa a perna alcançar o pé plantado (o pé não sobe do chão)
FLX_DEF.look.gait = { walk: { fn(out) { out[PX['hip.1']] += 5; } } };
