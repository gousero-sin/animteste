// Yǒng, o Soldado de Terracota (MOTOR 5.0, MoveGo) — um soldado do exército de barro enterrado com o primeiro imperador.
// Dois mil anos de pé na cova, até a brasa do forno que o cozeu acordar dentro dele. Infantaria pesada de armadura de
// lamelas: atarracado e sólido (escala 1,05, ombros largos, pescoço grosso), colete de plaquinhas com rebites de bronze,
// ombreiras de placas, a SAIA DE PLACAS pendurada da cintura (pano físico), caneleiras e botas de bico virado. Rosto
// sereno com bigode curvado e cavanhaque, coque do lado direito preso com fita vermelha. As juntas são anéis de bronze
// enrolados em cordão de seda vermelha; por dentro ele é oco, e a brasa aparece pelas rachaduras e pelos encaixes vazios.
// Sem arma na mão: as armas dele são as próprias PEÇAS (dois braços e a cabeça), que são corpos físicos do MoveGo dentro
// da simulação (moves/yong.js e moves/yong-extra.js). Ficha: docs/terracota/ficha-yong.md.
// Desenho em draw-yong.js e draw-yong-rig.js; perfil de movimento em draw-yong-motion.js; HUD em draw-yong-extra.js;
// efeitos em fx/yong*.js; sons em audio/sfx-yong.js. O cadastro em CHAR_DEFS acontece no fim de moves/yong-extra.js.
'use strict';

// limites de membro (pernas: coxa + canela da pose; braços: o alcance do ombro)
const YNG_LEG_MAX = 88, YNG_ARM_MAX = 64;
function yngFit(p) {
  const q = Object.assign({}, p);
  if (q.hip) {
    let hy = q.hip[1];
    for (const f of ['fF', 'fB']) {
      if (!q[f] || q[f][1] < -2) continue;
      const dx = q[f][0] - q.hip[0], need = q[f][1] - Math.sqrt(Math.max(0, YNG_LEG_MAX * YNG_LEG_MAX - dx * dx));
      if (hy < need) hy = need;
    }
    q.hip = [q.hip[0], hy];
    for (const f of ['fF', 'fB']) {
      if (!q[f]) continue;
      const dx = q[f][0] - q.hip[0], dy = q[f][1] - q.hip[1], d = Math.hypot(dx, dy);
      if (d > YNG_LEG_MAX) q[f] = [q.hip[0] + dx / d * YNG_LEG_MAX, q.hip[1] + dy / d * YNG_LEG_MAX];
    }
  }
  for (const h of ['hF', 'hB']) {
    if (!q[h]) continue;
    const d = Math.hypot(q[h][0], q[h][1]);
    if (d > YNG_ARM_MAX) q[h] = [q[h][0] / d * YNG_ARM_MAX, q[h][1] / d * YNG_ARM_MAX];
  }
  return q;
}
// toda pose declara brasa (glow), giro (rot) e a saia erguida (aux, 0 solta, 1 escudo): nenhum canal vaza de uma pose
// para a seguinte
function yngPoses(lib) {
  const out = {};
  for (const k in lib) out[k] = yngFit(Object.assign({ glow: 0, rot: 0, aux: 0 }, lib[k]));
  return out;
}

const YNG_DEF = {
  id: 'yong',
  name: 'Yǒng, o Soldado de Terracota',
  short: 'YONG',
  glyph: '俑',
  engine: 5,
  desc: 'Feito de peças de barro: lança os braços e a cabeça, que caem e rolam de verdade, e o Chamado do Barro as traz de volta acertando quem estiver no caminho. Apanhando, as peças racham e se soltam; Moldar conserta.',
  stats: {
    hp: 980, walkF: 220, walkB: 190, run: 520,
    dashV: 900, dashF: 16, dashInv: [2, 8], bdashV: 820, bdashF: 17, bdashInv: [1, 9],
    jumpV: 1340, jump2V: 1100, jumpX: 300, airAccel: 2000, airMax: 320, jumpPre: 4,
    gravity: 3400, fallMax: 1600, maxJumps: 1, weight: 1.25,
    airDashes: 1, airDashV: 760, airDashF: 14, wallJumpX: 560,
  },
  rig: { scale: 1.05, lw: 17, tw: 26, hr: 21 },
  look: {
    accent: '#d08a62', ghost: '#f3d2b4', tint: '#a65a3a', glowRGB: '255,179,71',
    smear: 0.8, smearRGB: '208,138,98',
    // barro não sangra: os impactos de qualquer rival soltam lascas e pó de terracota, e o nocaute não deixa poça
    bloodless: '#a65a3a',
    yng: {
      clay: '#a65a3a', clayDeep: '#6e3a26', clayHi: '#d08a62', dust: '#8c8378', ink: '#1a0f0a',
      cinnabar: '#b8322a', purple: '#5b3f8c', malachite: '#3f7d5c', bronze: '#a8803a', bronzeHi: '#d9b56a', verdigris: '#4f9a86',
      silk: '#c8282e', silkDeep: '#7e1418', ember: '#ffb347', emberEdge: '#ff6a2a', hair: '#3a2219', hairHi: '#5e3a2a',
    },
    // a saia de placas é um aparelho próprio (draw-yong-rig.js: duas abas de lamelas com física, que não esticam)
    cloth: [
    ],
  },
  poses: yngPoses({
    // guarda de infantaria: base larga e baixa, o punho da frente na altura do peito, o de trás na cintura (como quem
    // ainda segura a lança que apodreceu)
    ready: { hip: [-4, -80], ln: 6, hd: -2, hF: [34, -4], hB: [16, 20], fF: [42, 0], fB: [-42, 0] },
    guard: { hip: [-8, -76], ln: 2, hd: 4, hF: [26, -30], hB: [22, -14], fF: [40, 0], fB: [-44, 0] },
    run: { hip: [10, -76], ln: 24, hd: -10, hF: [30, 10], hB: [-30, 16], fF: [30, 0], fB: [-34, -10] },
    yngReady: { hip: [-4, -80], ln: 8, hd: -4, hF: [36, -6], hB: [14, 22], fF: [44, 0], fB: [-44, 0] },
    yngAlert: { hip: [-8, -72], ln: 10, hd: -6, hF: [32, -20], hB: [22, -2], fF: [46, 0], fB: [-48, 0], glow: 0.3 },
    yngGuard: { hip: [-8, -74], ln: 0, hd: 6, hF: [24, -32], hB: [24, -16], fF: [42, 0], fB: [-46, 0] },
    // ---- locomoção ----
    yngCrouch: { hip: [-2, -54], ln: 20, hd: -6, hF: [34, 16], hB: [-10, 30], fF: [38, 0], fB: [-38, 0] },
    yngRise: { hip: [0, -92], ln: -2, hd: -8, hF: [26, -20], hB: [-30, 6], fF: [18, -28], fB: [-14, -10] },
    yngApex: { hip: [0, -90], ln: 8, hd: 2, hF: [30, -4], hB: [-24, 14], fF: [24, -36], fB: [-10, -26] },
    yngFall: { hip: [0, -90], ln: 4, hd: 4, hF: [34, -24], hB: [-32, -14], fF: [22, -12], fB: [-20, -4] },
    yngLand: { hip: [2, -56], ln: 22, hd: -4, hF: [40, 14], hB: [-28, 20], fF: [40, 0], fB: [-40, 0] },
    yngBrake: { hip: [-16, -62], ln: -12, hd: 8, hF: [46, 0], hB: [-30, -10], fF: [54, 0], fB: [-24, 0] },
    yngDash: { hip: [14, -68], ln: 30, hd: -14, hF: [38, 6], hB: [-36, 4], fF: [44, 0], fB: [-54, -10] },
    yngHop: { hip: [-14, -84], ln: -12, hd: 6, hF: [28, -10], hB: [-24, 10], fF: [22, -20], fB: [-26, -26] },
    yngAirDash: { hip: [0, -88], ln: 30, hd: -16, hF: [40, -2], hB: [-40, 4], fF: [-6, -34], fB: [-36, -22] },
    yngWall: { hip: [-14, -76], ln: -6, hd: 8, hF: [30, 0], hB: [-30, -24], fF: [12, -34], fB: [-34, -8] },
    yngWallKick: { hip: [8, -86], ln: 30, hd: -12, hF: [-20, 14], hB: [-38, 4], fF: [16, -42], fB: [-44, -10] },
    // ---- apanhando: a cabeça vai primeiro, as placas batem ----
    yngHitHi: { hip: [-10, -80], ln: -20, hd: -26, hF: [30, 16], hB: [-36, 6], fF: [34, 0], fB: [-40, 0] },
    yngHitMid: { hip: [-12, -68], ln: 34, hd: 18, hF: [16, 36], hB: [-8, 34], fF: [32, 0], fB: [-42, 0] },
    yngHitLow: { hip: [-6, -60], ln: 26, hd: -8, hF: [38, 16], hB: [-30, 10], fF: [18, -12], fB: [-42, 0] },
    // ---- cenas ----
    // a estátua da cova: em sentido, os punhos fechados como quem segura a lança e a besta
    yngStatue: { hip: [0, -92], ln: 0, hd: 0, hF: [22, 26], hB: [8, 44], fF: [12, 0], fB: [-12, 0] },
    yngStatueTurn: { hip: [0, -90], ln: 2, hd: -12, hF: [24, 22], hB: [8, 42], fF: [14, 0], fB: [-14, 0], glow: 0.4 },
    yngAwake: { hip: [-4, -82], ln: 10, hd: -6, hF: [38, -10], hB: [-20, 18], fF: [36, 0], fB: [-36, 0], glow: 1 },
    yngShake: { hip: [0, -86], ln: -6, hd: 10, hF: [30, 12], hB: [-26, 20], fF: [20, 0], fB: [-20, 0], glow: 0.7 },
    yngSalute: { hip: [0, -90], ln: 2, hd: 2, hF: [16, 14], hB: [12, 16], fF: [14, 0], fB: [-14, 0], glow: 0.6 },
    yngPlant: { hip: [0, -84], ln: 4, hd: -6, hF: [30, -40], hB: [-20, 22], fF: [24, 0], fB: [-24, 0], glow: 1 },
    yngMold: { hip: [6, -44], ln: 42, hd: 10, hF: [36, 52], hB: [26, 54], fF: [34, 0], fB: [-36, 0], glow: 0.3 },
  }),
  anims: {
    prejump: { k: [[0, 'ready'], [4, 'yngCrouch', 'o']], blend: 2 },
    jump: { k: [[0, 'yngCrouch'], [4, 'yngRise', 'o'], [22, 'yngFall', 'sine']], blend: 1 },
    jumpB: { k: [[0, 'yngCrouch'], [4, { p: 'yngRise', ln: -14 }, 'o'], [22, 'yngFall', 'sine']], blend: 1 },
    fall: { k: [[0, 'yngFall'], [14, { p: 'yngFall', hd: 6, fB: [-18, 0] }, 'sine']], blend: 5 },
    // pouso pesado: o corpo amassa e as placas batem (o perfil soma o peso)
    land: { k: [[0, { p: 'yngLand', sq: 0.86 }], [4, { p: 'yngLand', sq: 1 }, 'o'], [13, 'ready', 'sine']], blend: 1 },
    dash: { k: [[0, 'ready'], [3, { p: 'yngDash', gh: 0.8 }, 'o'], [11, { p: 'yngDash', gh: 0.6 }], [16, { p: 'ready', gh: 0 }, 'sine']], blend: 1 },
    backdash: { k: [[0, 'ready'], [3, { p: 'yngHop', gh: 0.5 }, 'o'], [12, { p: 'yngHop', gh: 0.2 }], [17, { p: 'ready', gh: 0 }, 'sine']], blend: 2 },
    airdash: { k: [[0, { p: 'yngAirDash', gh: 1 }], [3, { p: 'yngAirDash', gh: 1 }, 'o'], [11, { p: 'yngAirDash', gh: 0.5 }], [15, { p: 'yngFall', gh: 0 }, 'sine']], blend: 1 },
    airdashB: { k: [[0, { p: 'yngHop', gh: 0.8 }], [3, { p: 'yngHop', ln: -26, gh: 0.8 }, 'o'], [11, { p: 'yngHop', gh: 0.4 }], [15, { p: 'yngFall', gh: 0 }, 'sine']], blend: 2 },
    wallSlide: { k: [[0, { p: 'yngWall', sq: 0.94 }], [4, { p: 'yngWall', sq: 1 }, 'o'], [30, { p: 'yngWall', hd: 12 }, 'sine']], blend: 2 },
    wallJump: { k: [[0, 'yngWall'], [2, 'yngWallKick', 'snap'], [8, { p: 'yngFall', ln: 14 }, 'o'], [18, 'yngFall', 'sine']], blend: 1 },
    brake: { k: [[0, { p: 'yngBrake', sq: 0.94 }], [5, { p: 'yngBrake', hip: [-18, -58], sq: 1 }, 'o'], [10, 'yngReady', 'sine'], [16, 'ready', 'sine']], blend: 2 },
    // gestos soltos (camada aditiva sobre a guarda): bate o pó do ombro; aperta o encaixe do braço (o anel range); gira a
    // cabeça no pescoço até o estalo de cerâmica
    'fid.yngDust': {
      k: [[0, 'ready'], [8, { p: 'ready', hF: [-4, -6], hd: -10 }, 'o'], [12, { p: 'ready', hF: [-2, -10], hd: -14 }, 'sine'], [16, { p: 'ready', hF: [-6, -4], hd: -12 }, 'sine'],
        [20, { p: 'ready', hF: [-2, -10], hd: -14 }, 'sine'], [32, 'ready', 'sine']],
      blend: 3,
    },
    'fid.yngSocket': {
      k: [[0, 'ready'], [10, { p: 'ready', hB: [30, -24], hd: 8 }, 'o'], [18, { p: 'ready', hB: [28, -26], hF: [30, -2], hd: 10 }, 'sine'], [22, { p: 'ready', hB: [30, -22], hF: [36, -8], hd: 6 }, 'snap'], [38, 'ready', 'sine']],
      blend: 3,
    },
    'fid.yngNeck': {
      k: [[0, 'ready'], [10, { p: 'ready', hd: -22 }, 'o'], [18, { p: 'ready', hd: 18 }, 'sine'], [22, { p: 'ready', hd: 12 }, 'snap'], [34, 'ready', 'sine']],
      blend: 3,
    },
    // reações próprias: a cabeça vai primeiro e as placas batem (o aparelho chacoalha a saia)
    hitHigh: { k: [[0, { p: 'yngHitHi', hd: -12 }], [3, 'yngHitHi', 'o'], [9, { p: 'yngHitHi', hd: -18 }], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    hitMid: { k: [[0, { p: 'yngHitMid', ln: 20 }], [3, 'yngHitMid', 'o'], [9, { p: 'yngHitMid', hd: 12 }], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    hitLow: { k: [[0, 'yngHitLow'], [3, { p: 'yngHitLow', hip: [-8, -54], ln: 32 }, 'o'], [9, 'yngHitLow'], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    // entrada: a estátua da cova. O pó cai, a brasa acende nas juntas, a cabeça vira com um estalo, ele sacode a terra e
    // entra em guarda
    intro: {
      k: [
        [0, { p: 'yngStatue', glow: 0 }], [40, { p: 'yngStatue', glow: 0.1 }], [58, { p: 'yngStatueTurn', glow: 0.5 }, 'sine'], [64, { p: 'yngStatueTurn', hd: -18, glow: 0.6 }, 'snap'],
        [84, { p: 'yngShake', sq: 0.96 }, 'o'], [90, { p: 'yngShake', ln: 6, hd: -8 }, 'snap'], [96, { p: 'yngShake', ln: -8, hd: 8 }, 'snap'], [104, { p: 'yngAwake', sq: 1 }, 'o'],
        [120, { p: 'yngAwake', glow: 0.8 }, 'sine'], [140, 'ready', 'sine'],
      ],
      blend: 1,
    },
    // vitória: bate o punho no peito, ergue o punho da frente e volta a ser estátua (a brasa apaga devagar)
    victory: {
      k: [[0, 'ready'], [10, { p: 'yngSalute', sq: 0.96 }, 'o'], [16, { p: 'yngSalute', sq: 1 }, 'snap'], [34, { p: 'yngPlant', gh: 0.3 }, 'o'], [60, { p: 'yngPlant', gh: 0 }, 'sine'],
        [90, { p: 'yngStatue', glow: 0.2 }, 'sine'], [130, { p: 'yngStatue', glow: 0 }, 'sine']],
      blend: 4,
    },
    timeLose: { k: [[0, 'ready'], [24, { p: 'yngMold', hd: 26, glow: 0 }, 'sine']], blend: 4 },
  },
};

// reações do rival nos golpes do Yǒng (valem para o elenco inteiro; só usam poses da biblioteca comum)
Object.assign(GENERIC_ANIMS, {
  // puxado pelo cordão: o corpo vem de costas, os braços para trás
  yngPulled: { k: [[0, { p: 'hitFwd', ln: 30, hd: 20 }], [4, { p: 'flyBack', rot: 0, ln: -30, hd: -20, hF: [-20, -30], hB: [-40, -20] }, 'o'], [12, { p: 'hitFwd', ln: 24 }, 'sine']], blend: 1, hold: 12 },
  // segurado pelo toco no ar (Morteiro no Toco): pendurado, as pernas soltas
  yngHeldUp: {
    k: [[0, { p: 'flyBack', rot: 0, ln: 10, hd: 16, hF: [20, 40], hB: [-10, 46], fF: [16, -6], fB: [-10, 2] }], [8, { p: 'flyBack', rot: 0, ln: 4, hd: 22, hF: [24, 36], hB: [-6, 44], fF: [20, -10], fB: [-6, 0] }, 'sine'],
      [16, { p: 'flyBack', rot: 0, ln: 10, hd: 16, hF: [20, 40], hB: [-10, 46], fF: [16, -6], fB: [-10, 2] }, 'sine']],
    loop: true, len: 16, blend: 2,
  },
  // tropeçou na cabeça rolante: as pernas saem do chão
  yngTripped: { k: [[0, { p: 'hitLow', ln: 30 }], [5, { p: 'flyBack', rot: -30, ln: -40, fF: [40, -40], fB: [20, -30] }, 'o'], [14, { p: 'flyBack', rot: -70 }, 'sine']], blend: 1, hold: 14 },
});

// parado: estátua que respira devagar — o tronco quase não se mexe, o punho da frente aperta de leve e a cabeça corrige
// o prumo de vez em quando
YNG_DEF.look.idleFn = (out, t) => {
  out[PX.ln] += Math.sin(t * 1.1) * 0.9;
  out[PX.hd] -= Math.sin(t * 1.1 - 0.6) * 1.2 + Math.max(0, Math.sin(t * 0.37)) * 1.5;
  out[PX['hip.1']] += Math.sin(t * 2.2) * 0.8;
  out[PX['hF.1']] += Math.sin(t * 2.2 + 0.4) * 1.1;
  out[PX['hB.1']] += Math.sin(t * 2.2 + 1.7) * 0.8;
};
