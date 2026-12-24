// Vívia, a Gênese (motor 5.0, MoveGo), MultiGods: a deusa que semeia. Cabelo-trepadeira de folhas (PhysRope), coroa de
// brotos, três sementes de mundo em órbita, vestido das estações e mãos de dedos longos com brotos nas pontas. A arma é o
// JARDIM: sementes que crescem em tempo real e vinhas do MoveGo na simulação (moves/vivia*.js).
// Ficha: docs/multigods/ficha-vivia.md. Desenho em draw-vivia*.js, efeitos em fx/vivia*.js, sons em audio/sfx-vivia.js.
'use strict';

// limites de membro (pernas: coxa + canela da pose; braços: o alcance do ombro)
const VIV_LEG_MAX = 88, VIV_ARM_MAX = 64;
function vivFit(p) {
  const q = Object.assign({}, p);
  if (q.hip) {
    let hy = q.hip[1];
    for (const f of ['fF', 'fB']) {
      if (!q[f] || q[f][1] < -2) continue;
      const dx = q[f][0] - q.hip[0], need = q[f][1] - Math.sqrt(Math.max(0, VIV_LEG_MAX * VIV_LEG_MAX - dx * dx));
      if (hy < need) hy = need;
    }
    q.hip = [q.hip[0], hy];
    for (const f of ['fF', 'fB']) {
      if (!q[f]) continue;
      const dx = q[f][0] - q.hip[0], dy = q[f][1] - q.hip[1], d = Math.hypot(dx, dy);
      if (d > VIV_LEG_MAX) q[f] = [q.hip[0] + dx / d * VIV_LEG_MAX, q.hip[1] + dy / d * VIV_LEG_MAX];
    }
  }
  for (const h of ['hF', 'hB']) {
    if (!q[h]) continue;
    const d = Math.hypot(q[h][0], q[h][1]);
    if (d > VIV_ARM_MAX) q[h] = [q[h][0] / d * VIV_ARM_MAX, q[h][1] / d * VIV_ARM_MAX];
  }
  return q;
}
// toda pose declara glow, rot e aux (aux: 0 folhas fechadas, 1 abertas): nenhum canal vaza para a pose seguinte
function vivPoses(lib) {
  const out = {};
  for (const k in lib) out[k] = vivFit(Object.assign({ glow: 0, rot: 0, aux: 0 }, lib[k]));
  return out;
}

const VIV_DEF = {
  id: 'vivia',
  name: 'Vívia, a Gênese',
  short: 'VÍVIA',
  glyph: '生',
  engine: 5,
  desc: 'Semeia o palco: cada semente vira broto de espinhos, muda de vinha que chicoteia e árvore que segura projéteis, crescendo enquanto a luta segue. O Laço da Vinha prende o rival com física de verdade, e as copas disparam sementes de vários pontos.',
  stats: {
    hp: 960, walkF: 248, walkB: 220, run: 590,
    dashV: 980, dashF: 15, dashInv: [2, 8], bdashV: 880, bdashF: 17, bdashInv: [1, 10],
    jumpV: 1360, jump2V: 1140, jumpX: 330, airAccel: 2300, airMax: 350, jumpPre: 4,
    gravity: 3250, fallMax: 1540, maxJumps: 2, weight: 0.92,
    airDashes: 1, airDashV: 900, airDashF: 14, airDashInv: [1, 6], wallJumpX: 600,
  },
  rig: { scale: 1.0, lw: 9, tw: 13, hr: 19 },
  look: {
    accent: '#7bc86c', ghost: '#eaffd2', tint: '#c8ff7a', glowRGB: '200,255,122',
    smear: 1, smearRGB: '170,230,110',
    // a Gênese não sangra: os impactos soltam seiva verde e o nocaute não deixa poça
    bloodless: '#a6e06a',
    viv: {
      skin: '#c99a72', skinHi: '#e3bd93', skinShade: '#a5734c', skinDeep: '#7a4d30', skinBack: '#b4865f', socket: '#6a4128',
      lip: '#b5573b', lipDeep: '#7e3524', blush: '#c86a4e', freckle: '#f4e0a4', sclera: '#f6f1df',
      eye: '#9ff0a8', eyeRing: '#3f7a3a', eyeDeep: '#16341a', brow: '#3a2a18',
      ink: '#0f140c', moss: '#2f4a2a', mossHi: '#47693c', mossDeep: '#1d3019', leaf: '#7bc86c', leafHi: '#b6ea8a', leafDeep: '#3f7a3a',
      sap: '#c8ff7a', autumn: '#d9a441', autumnDeep: '#9a6a22', rust: '#b5573b', winter: '#8d9a92', winterHi: '#d8e2dc', frost: '#eef6f2',
      bark: '#5a3f2a', barkHi: '#7c5a3c', barkDeep: '#3a281a', bud: '#e9f9b6', petal: '#f6c6d6', petalDeep: '#d97aa0',
      ocean: '#3d7fc4', oceanDeep: '#1f4c82', desert: '#d9a441', desertDeep: '#9a6a22', forest: '#3f8a3a', forestDeep: '#21521f', cloud: '#f4f8f2',
      sapRGB: '200,255,122', threadRGB: '216,255,160', glowRGB: '200,255,122', sunRGB: '255,236,170',
    },
    // a cabeleira-trepadeira, as sementes de mundo, o xale de seiva e o vestido são aparelhos próprios (draw-vivia-rig.js)
    cloth: [],
  },
  poses: vivPoses({
    // guarda de jardineira: ereta e leve, a palma da frente aberta para o rival, a de trás junto ao ventre
    ready: { hip: [-2, -86], ln: 3, hd: -4, hF: [38, -12], hB: [12, 10], fF: [28, 0], fB: [-30, 0] },
    guard: { hip: [-6, -82], ln: -2, hd: 2, hF: [24, -36], hB: [22, -20], fF: [32, 0], fB: [-34, 0] },
    run: { hip: [10, -80], ln: 22, hd: -8, hF: [-24, 12], hB: [-36, 4], fF: [32, 0], fB: [-36, -12] },
    vivReady: { hip: [-2, -86], ln: 4, hd: -5, hF: [40, -14], hB: [10, 8], fF: [30, 0], fB: [-30, 0] },
    vivAlert: { hip: [-6, -80], ln: 7, hd: -2, hF: [42, -18], hB: [20, -6], fF: [36, 0], fB: [-36, 0], aux: 0.4 },
    vivGuard: { hip: [-6, -82], ln: -2, hd: 4, hF: [22, -38], hB: [24, -22], fF: [34, 0], fB: [-36, 0] },
    // ---- locomoção ----
    vivCrouch: { hip: [-2, -58], ln: 16, hd: -4, hF: [30, 10], hB: [-14, 24], fF: [32, 0], fB: [-32, 0] },
    vivRise: { hip: [0, -94], ln: -4, hd: -10, hF: [28, -42], hB: [-32, -10], fF: [14, -26], fB: [-12, -8] },
    vivApex: { hip: [0, -92], ln: 6, hd: -4, hF: [36, -18], hB: [-30, -22], fF: [22, -38], fB: [-10, -26] },
    vivFall: { hip: [0, -92], ln: 2, hd: 0, hF: [36, -34], hB: [-34, -26], fF: [20, -12], fB: [-18, -4] },
    vivLand: { hip: [2, -60], ln: 18, hd: -2, hF: [42, 6], hB: [-32, 8], fF: [36, 0], fB: [-36, 0] },
    vivBrake: { hip: [-14, -66], ln: -12, hd: 6, hF: [44, -12], hB: [-32, -20], fF: [52, 0], fB: [-22, 0] },
    vivDash: { hip: [14, -72], ln: 28, hd: -14, hF: [14, -8], hB: [-16, 4], fF: [40, 0], fB: [-54, -12] },
    vivHop: { hip: [-14, -86], ln: -14, hd: 4, hF: [36, -30], hB: [-26, -8], fF: [20, -22], fB: [-26, -28] },
    vivAirDash: { hip: [0, -90], ln: 32, hd: -16, hF: [-24, 6], hB: [-40, 0], fF: [-6, -30], fB: [-36, -20] },
    vivWall: { hip: [-14, -78], ln: -6, hd: 6, hF: [30, -10], hB: [-30, -28], fF: [12, -34], fB: [-32, -8] },
    vivWallKick: { hip: [8, -88], ln: 28, hd: -12, hF: [-22, 10], hB: [-38, 0], fF: [16, -42], fB: [-44, -10] },
    // ---- apanhando: o tronco verga como galho e volta, a cabeça por último ----
    vivHitHi: { hip: [-10, -82], ln: -22, hd: -24, hF: [26, -6], hB: [-36, -10], fF: [32, 0], fB: [-38, 0] },
    vivHitMid: { hip: [-10, -80], ln: 22, hd: 16, hF: [18, 30], hB: [-6, 30], fF: [30, 0], fB: [-40, 0] },
    vivHitLow: { hip: [-6, -70], ln: 20, hd: -8, hF: [36, 6], hB: [-30, 0], fF: [18, -12], fB: [-40, 0] },
    // ---- cenas ----
    // a semente: ajoelhada e enrolada sobre si, os braços cruzados no peito, a cabeça baixa
    vivSeed: { hip: [4, -44], ln: 34, hd: 34, hF: [16, 22], hB: [20, 24], fF: [26, 0], fB: [-26, -30] },
    // o broto que se ergue: de pé, os braços sobem juntos pelo meio do corpo
    vivSprout: { hip: [0, -84], ln: -2, hd: -8, hF: [10, -40], hB: [6, -36], fF: [12, 0], fB: [-12, 0], aux: 0.5 },
    // a copa: os braços abertos para o alto como galhos, a cabeça ao sol
    vivCanopy: { hip: [0, -90], ln: -6, hd: -16, hF: [40, -48], hB: [-40, -46], fF: [16, 0], fB: [-16, 0], glow: 1, aux: 1 },
    // a mão sobre a terra: ajoelhada, a palma da frente no chão
    vivTouch: { hip: [6, -48], ln: 30, hd: 12, hF: [40, 40], hB: [-10, 22], fF: [30, 0], fB: [-28, -28], glow: 0.6 },
    vivOffer: { hip: [-2, -88], ln: 2, hd: -10, hF: [40, -40], hB: [12, 4], fF: [26, 0], fB: [-26, 0], glow: 0.6, aux: 0.6 },
    vivBow: { hip: [-4, -82], ln: 24, hd: 18, hF: [18, 18], hB: [14, 22], fF: [20, 0], fB: [-24, 0] },
    vivWilt: { hip: [-4, -70], ln: 26, hd: 30, hF: [14, 50], hB: [4, 52], fF: [20, 0], fB: [-22, 0] },
  }),
  anims: {
    prejump: { k: [[0, 'ready'], [4, 'vivCrouch', 'o']], blend: 2 },
    jump: { k: [[0, 'vivCrouch'], [4, 'vivRise', 'o'], [22, 'vivFall', 'sine']], blend: 1 },
    jumpB: { k: [[0, 'vivCrouch'], [4, { p: 'vivRise', ln: -16 }, 'o'], [22, 'vivFall', 'sine']], blend: 1 },
    fall: { k: [[0, 'vivFall'], [14, { p: 'vivFall', hd: 4, fB: [-16, 0] }, 'sine']], blend: 5 },
    // pouso de raiz: o joelho absorve e o vestido chega depois
    land: { k: [[0, { p: 'vivLand', sq: 0.9 }], [4, { p: 'vivLand', sq: 1 }, 'o'], [12, 'ready', 'sine']], blend: 1 },
    dash: { k: [[0, 'ready'], [3, { p: 'vivDash' }, 'o'], [11, { p: 'vivDash' }], [15, { p: 'ready' }, 'sine']], blend: 1 },
    backdash: { k: [[0, 'ready'], [3, { p: 'vivHop' }, 'o'], [12, { p: 'vivHop' }], [17, { p: 'ready' }, 'sine']], blend: 2 },
    airdash: { k: [[0, { p: 'vivAirDash' }], [3, { p: 'vivAirDash' }, 'o'], [11, { p: 'vivAirDash' }], [15, { p: 'vivFall' }, 'sine']], blend: 1 },
    airdashB: { k: [[0, { p: 'vivHop' }], [3, { p: 'vivHop', ln: -24 }, 'o'], [11, { p: 'vivHop' }], [15, { p: 'vivFall' }, 'sine']], blend: 2 },
    wallSlide: { k: [[0, { p: 'vivWall', sq: 0.95 }], [4, { p: 'vivWall', sq: 1 }, 'o'], [30, { p: 'vivWall', hd: 10 }, 'sine']], blend: 2 },
    wallJump: { k: [[0, 'vivWall'], [2, 'vivWallKick', 'snap'], [8, { p: 'vivFall', ln: 12 }, 'o'], [18, 'vivFall', 'sine']], blend: 1 },
    brake: { k: [[0, { p: 'vivBrake', sq: 0.95 }], [5, { p: 'vivBrake', hip: [-16, -62], sq: 1 }, 'o'], [10, 'vivReady', 'sine'], [16, 'ready', 'sine']], blend: 2 },
    // gestos soltos sobre a guarda: sopra pólen da palma, ajeita a coroa de brotos, olha as sementes de mundo girando
    'fid.vivPollen': {
      k: [[0, 'ready'], [8, { p: 'ready', hF: [28, -30], hd: -2, aux: 0.4 }, 'o'], [16, { p: 'ready', hF: [30, -32], hd: 2, ln: 6, aux: 0.6 }, 'sine'],
        [22, { p: 'ready', hF: [40, -26], hd: 0, aux: 0.8, glow: 0.4 }, 'snap'], [40, 'ready', 'sine']],
      blend: 3,
    },
    'fid.vivCrown': {
      k: [[0, 'ready'], [10, { p: 'ready', hB: [22, -52], hd: -2 }, 'o'], [18, { p: 'ready', hB: [24, -56], hd: -6 }, 'sine'], [24, { p: 'ready', hB: [26, -54], hd: -4 }, 'sine'], [38, 'ready', 'sine']],
      blend: 3,
    },
    'fid.vivWorlds': {
      k: [[0, 'ready'], [10, { p: 'ready', hd: -14, hF: [30, -34], glow: 0.3 }, 'o'], [22, { p: 'ready', hd: -18, hF: [34, -38], glow: 0.5 }, 'sine'], [28, { p: 'ready', hd: -6 }, 'o'], [42, 'ready', 'sine']],
      blend: 3,
    },
    // reações próprias: o tronco verga como galho e a cabeça vai por último (o cabelo e o vestido ficam com a física)
    hitHigh: { k: [[0, { p: 'vivHitHi', hd: -10 }], [3, 'vivHitHi', 'o'], [9, { p: 'vivHitHi', hd: -16 }], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    hitMid: { k: [[0, { p: 'vivHitMid', ln: 18 }], [3, 'vivHitMid', 'o'], [9, { p: 'vivHitMid', hd: 10 }], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    hitLow: { k: [[0, 'vivHitLow'], [3, { p: 'vivHitLow', hip: [-8, -56], ln: 30 }, 'o'], [9, 'vivHitLow'], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    // entrada: enrolada como semente, ela brota (os braços sobem pelo meio do corpo), abre a copa ao sol e desce à guarda
    intro: {
      k: [
        [0, { p: 'vivSeed', glow: 0.1 }], [26, { p: 'vivSeed', hd: 28, glow: 0.3 }, 'sine'], [50, { p: 'vivSprout', sq: 0.97 }, 'o'],
        [72, { p: 'vivCanopy', sq: 1 }, 'o'], [80, { p: 'vivCanopy', hd: -18 }, 'snap'], [104, { p: 'vivCanopy', hd: -12, glow: 0.8 }, 'sine'],
        [120, { p: 'vivOffer', glow: 0.5 }, 'o'], [140, 'ready', 'sine'],
      ],
      blend: 1,
    },
    // vitória: a palma na terra (o jardim responde), ergue-se em copa com as sementes de mundo e se curva serena
    victory: {
      k: [[0, 'ready'], [12, { p: 'vivTouch', sq: 0.97 }, 'o'], [40, { p: 'vivTouch', hd: 18, glow: 0.8 }, 'sine'], [62, { p: 'vivSprout' }, 'o'],
        [80, { p: 'vivCanopy' }, 'o'], [108, { p: 'vivCanopy', hd: -20 }, 'sine'], [128, { p: 'vivBow', glow: 0.3 }, 'o'], [150, { p: 'vivBow', glow: 0.2 }, 'sine']],
      blend: 4,
    },
    timeLose: { k: [[0, 'ready'], [24, { p: 'vivWilt', glow: 0 }, 'sine']], blend: 4 },
  },
};

// reações do rival nos golpes da Vívia (valem para o elenco inteiro; só usam poses da biblioteca comum)
Object.assign(GENERIC_ANIMS, {
  // enlaçado pela vinha: os braços presos junto ao corpo, o tronco se debate
  vivBound: {
    k: [[0, { p: 'hit', ln: -8, hd: -10, hF: [10, 18], hB: [6, 20], fF: [26, 0], fB: [-28, 0] }], [8, { p: 'hit', ln: 6, hd: 6, hF: [12, 16], hB: [4, 22], fF: [28, 0], fB: [-26, 0] }, 'sine'],
      [16, { p: 'hit', ln: -8, hd: -10, hF: [10, 18], hB: [6, 20], fF: [26, 0], fB: [-28, 0] }, 'sine']],
    loop: true, len: 16, blend: 2,
  },
  // plantado na semente de mundo: afundado, os braços para o alto
  vivPlanted: {
    k: [[0, { p: 'hit', hip: [0, -60], ln: -6, hd: -16, hF: [20, -50], hB: [-16, -48], fF: [26, 0], fB: [-26, 0] }], [12, { p: 'hit', hip: [0, -58], ln: 4, hd: -20, hF: [24, -54], hB: [-12, -52], fF: [26, 0], fB: [-26, 0] }, 'sine'],
      [24, { p: 'hit', hip: [0, -60], ln: -6, hd: -16, hF: [20, -50], hB: [-16, -48], fF: [26, 0], fB: [-26, 0] }, 'sine']],
    loop: true, len: 24, blend: 2,
  },
});

// parado: respira como folha ao vento; o quadril só desce da guarda (subir tiraria o pé do chão)
VIV_DEF.look.idleFn = (out, t) => {
  out[PX.ln] += Math.sin(t * 0.9) * 1.2;
  out[PX.hd] -= Math.sin(t * 0.9 - 0.7) * 1.5;
  out[PX['hip.1']] += 1.6 + Math.sin(t * 1.8) * 0.5;
  out[PX['hF.1']] += Math.sin(t * 1.8 + 0.5) * 1.6;
  out[PX['hF.0']] += Math.sin(t * 0.9 + 1.1) * 0.9;
  out[PX['hB.1']] += Math.sin(t * 1.8 + 1.9) * 0.9;
};
// andando: o quadril 5 u abaixo da guarda deixa a perna alcançar o pé plantado (o pé não sobe do chão)
VIV_DEF.look.gait = { walk: { fn(out) { out[PX['hip.1']] += 5; } } };
