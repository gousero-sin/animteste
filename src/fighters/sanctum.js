// Leva das Mergies — Sanctum, o Mago Supremo dos Portais (MOTOR 4.5 "Kinesis").
// Feiticeiro místico de túnica azul-meia-noite com faixas cruzadas, Olho Arcano dourado no peito, cabelos escuros com
// têmporas prateadas, cavanhaque alinhado e o icônico Manto Vivo da Levitação carmesim de gola alta debruada a ouro.
// Luta abrindo Portais Místicos em pares no palco (seus golpes físicos atravessam um portal e atingem pelo outro),
// levita e plana no ar, usa o Manto Vivo para rebater projéteis e invoca o grimório proibido O Darkhold (X): durante
// o tempo do Darkhold, atingir a marca de 65% na barra e apertar Supremo novamente libera a Ultimate Real — Ruptura do Darkhold (XF)!
// Rig `sigil`: `pl` (distância) e `pa` (ângulo) posicionam a mandala arcana a partir da mão da frente; `aux` escolhe a forma:
//   0 mandala circular na palma · 1 chicote arcano · 2 lâmina/leque de sigilo · 3 escudo geométrico · 4 vórtice do Darkhold.
'use strict';

const SNC_LEG_MAX = 88, SNC_ARM_MAX = 64;
function sncFit(p) {
  const q = Object.assign({}, p);
  if (q.hip) {
    let hy = q.hip[1];
    for (const f of ['fF', 'fB']) {
      if (!q[f] || q[f][1] < -2) continue;
      const dx = q[f][0] - q.hip[0], need = q[f][1] - Math.sqrt(Math.max(0, SNC_LEG_MAX * SNC_LEG_MAX - dx * dx));
      if (hy < need) hy = need;
    }
    q.hip = [q.hip[0], hy];
    for (const f of ['fF', 'fB']) {
      if (!q[f]) continue;
      const dx = q[f][0] - q.hip[0], dy = q[f][1] - q.hip[1], d = Math.hypot(dx, dy);
      if (d > SNC_LEG_MAX) q[f] = [q.hip[0] + dx / d * SNC_LEG_MAX, q.hip[1] + dy / d * SNC_LEG_MAX];
    }
  }
  for (const h of ['hF', 'hB']) {
    if (!q[h]) continue;
    const d = Math.hypot(q[h][0], q[h][1]);
    if (d > SNC_ARM_MAX) q[h] = [q[h][0] / d * SNC_ARM_MAX, q[h][1] / d * SNC_ARM_MAX];
  }
  return q;
}

function sncPoses(lib) {
  const out = {};
  for (const k in lib) {
    out[k] = sncFit(Object.assign({ glow: 0, rot: 0, aux: 0, pl: 0, pa: 0 }, lib[k]));
  }
  return out;
}

// Reações genéricas do oponente quando preso por mandalas ou arremessado entre portais
Object.assign(GENERIC_ANIMS, {
  sncHeld: {
    k: [
      [0, { hip: [0, -90], ln: -6, hd: -12, hF: [36, -24], hB: [-36, -20], fF: [12, -16], fB: [-12, -10] }],
      [8, { hip: [0, -94], ln: 6, hd: 16, hF: [46, -34], hB: [-44, -28], fF: [8, -20], fB: [-10, -14] }, 'o'],
      [24, { hip: [0, -92], ln: -4, hd: -8, hF: [38, -26], hB: [-38, -22], fF: [12, -16], fB: [-12, -10] }, 'sine'],
    ],
    loop: true, len: 24, blend: 2,
  },
  sncPortalSpin: {
    k: [
      [0, { p: 'flyBack', rot: 0, ln: -10, hd: -12, hF: [34, -40], hB: [-30, -34] }],
      [7, { p: 'flyBack', rot: 180, ln: 8, hd: 10, hF: [28, -24], hB: [-26, -42] }, 'l'],
      [14, { p: 'flyBack', rot: 360, ln: -10, hd: -12, hF: [34, -40], hB: [-30, -34] }, 'l'],
    ],
    loop: true, len: 14, blend: 1,
  },
});

CHAR_DEFS.sanctum = {
  id: 'sanctum',
  name: 'Sanctum',
  short: 'SANCTUM',
  glyph: '門',
  engine: 4.5,
  desc: 'Mago dos Portais e do Manto Vivo. Abre pares de portais que estendem seus golpes, levita no ar e rebate projéteis com o manto. Supremo X invoca o Darkhold: alcance a marca de 65% na barra e aperte Supremo de novo para a Ruptura do Darkhold!',
  stats: {
    hp: 880, walkF: 274, walkB: 242, run: 648,
    dashV: 1050, dashF: 15, dashInv: [2, 8], bdashV: 940, bdashF: 17, bdashInv: [1, 10],
    jumpV: 1350, jump2V: 1140, jumpX: 350, airAccel: 2560, airMax: 385, jumpPre: 3,
    gravity: 3120, fallMax: 1480, maxJumps: 2, weight: 0.94,
    airDashes: 1, airDashV: 1020, airDashF: 14, airDashInv: [1, 6], wallJumpX: 645,
    glide: { g: 0.22, fall: 150 },
  },
  rig: { scale: 1.04, weapon: 'sigil', lw: 11, tw: 14, hr: 20 },
  look: {
    accent: '#f5a623', ghost: '#ffd88a', tint: '#162752', glowRGB: '255,180,52', smearRGB: '255,168,48',
    smear: 0.65, pumpArms: false,
    snc: {
      ink: '#121018',
      tunic: '#172a57', tunicHi: '#2a4a8f', tunicLo: '#0c1733',
      sash: '#233f7a', sashLo: '#101d3d', belt: '#2b1e16', beltHi: '#4f3728',
      cloak: '#b81c28', cloakHi: '#e3343c', cloakLo: '#610b13', cloakIn: '#42070e',
      gold: '#f5b832', goldHi: '#fff0ad', goldLo: '#996812',
      eye: '#3cf2a6', eyeHi: '#e6fff4',
      hair: '#1a1922', silver: '#dce2ec',
      skin: '#d49e7c', skinSh: '#a16f52',
      darkBook: '#190912', darkRed: '#e61c46', darkHi: '#ff8da6', darkViolet: '#a32eff',
    },
    // Manto Vivo da Levitação (capa física carmesim) + faixa longa cruzada da túnica
    cloth: [
      { type: 'cape', cols: 7, rows: 13, w: 94, len: 164, color: '#610b13', edge: '#d99824', line: 'rgba(65,10,16,0.35)', sheen: 'rgba(255,160,120,0.28)', tatter: 0.04, flare: 0.85, wind: 75, lift: 0.36, grav: 1120, back: 9, layer: 'back', seed: 109 },
      { type: 'waist', cols: 4, rows: 7, w: 40, len: 68, color: '#1b346b', edge: '#c98e22', line: 'rgba(10,18,40,0.42)', tatter: 0.03, flare: 0.52, wind: 48, lift: 0.25, grav: 1420, layer: 'back', seed: 53 },
    ],
  },
  poses: sncPoses({
    // Guarda mística: mãos erguidas em gestos arcanos, mandala girando na palma da frente
    ready: { hip: [-2, -90], ln: -2, hd: -2, hF: [44, -26], hB: [-22, -6], fF: [26, 0], fB: [-26, 0], pl: 24, pa: -70, aux: 0, glow: 0.25 },
    guard: { hip: [-8, -84], ln: -6, hd: 4, hF: [44, -26], hB: [28, -12], fF: [30, 0], fB: [-34, 0], pl: 38, pa: -4, aux: 3, glow: 0.55 },
    run: { hip: [10, -84], ln: 22, hd: -10, hF: [36, -4], hB: [-32, 18], fF: [22, 0], fB: [-24, -8], pl: 18, pa: -35, aux: 0, glow: 0.3 },
    // Posturas moduladas pelo motor 4.5 (Darkhold e alerta próximo)
    sncDarkReady: { hip: [-2, -98], ln: -6, hd: 4, hF: [48, -32], hB: [-34, -18], fF: [18, -14], fB: [-20, -10], pl: 30, pa: -76, aux: 0, glow: 0.72 },
    sncAlert: { hip: [-4, -86], ln: 4, hd: -4, hF: [48, -22], hB: [-10, -10], fF: [30, 0], fB: [-30, 0], pl: 28, pa: -32, aux: 0, glow: 0.4 },
    // Locomoção e levitação
    sncCrouch: { hip: [-4, -58], ln: 20, hd: 4, hF: [36, 8], hB: [4, 24], fF: [32, 0], fB: [-32, 0] },
    sncRise: { hip: [0, -94], ln: -6, hd: -14, hF: [36, -44], hB: [-30, -18], fF: [14, -34], fB: [-14, -14], pl: 20, pa: -80, aux: 0, glow: 0.35 },
    sncApex: { hip: [0, -92], ln: 2, hd: -4, hF: [44, -28], hB: [-34, -24], fF: [18, -36], fB: [-14, -22], pl: 22, pa: -50, aux: 0, glow: 0.3 },
    sncFall: { hip: [0, -92], ln: 2, hd: 6, hF: [42, -22], hB: [-36, -18], fF: [14, -18], fB: [-16, -8], pl: 20, pa: -25, aux: 0 },
    sncJump2: { hip: [0, -94], ln: -4, hd: -8, hF: [44, -30], hB: [-42, -26], fF: [16, -34], fB: [-14, -18], pl: 28, pa: -90, aux: 0, glow: 0.75 },
    sncLand: { hip: [-4, -58], ln: 18, hd: 6, hF: [40, 4], hB: [-14, 24], fF: [36, 0], fB: [-34, 0] },
    sncBrake: { hip: [-14, -68], ln: -10, hd: 6, hF: [44, -14], hB: [-28, 16], fF: [46, 0], fB: [-26, 0], pl: 32, pa: -10, aux: 3, glow: 0.35 },
    sncDash: { hip: [16, -82], ln: 24, hd: -10, hF: [14, 18], hB: [-42, 12], fF: [24, -12], fB: [-34, -16], glow: 0.55 },
    sncHop: { hip: [-12, -88], ln: -14, hd: 4, hF: [48, -18], hB: [-16, 8], fF: [24, -14], fB: [-24, -20], pl: 36, pa: -6, aux: 3, glow: 0.45 },
    sncAirDash: { hip: [0, -90], ln: 24, hd: -10, hF: [18, 18], hB: [-44, 14], fF: [8, -28], fB: [-34, -22], glow: 0.6 },
    sncAirDashB: { hip: [0, -90], ln: -18, hd: 8, hF: [46, -12], hB: [8, 8], fF: [28, -18], fB: [-8, -34], pl: 32, pa: 0, aux: 3, glow: 0.45 },
    sncWall: { hip: [-14, -76], ln: -10, hd: 8, hF: [36, -16], hB: [-34, -28], fF: [12, -32], fB: [-32, -8] },
    sncWallKick: { hip: [8, -88], ln: 24, hd: -12, hF: [46, -16], hB: [-44, 2], fF: [16, -42], fB: [-42, -10] },
    sncTuck: { hip: [0, -88], ln: 20, hd: 10, hF: [26, 8], hB: [14, 20], fF: [20, -44], fB: [2, -38] },
    // Voo / Levitação sustentada pelo Manto Vivo
    sncGlide: { hip: [0, -96], ln: -4, hd: 2, hF: [52, -26], hB: [-48, -24], fF: [12, -18], fB: [-14, -12], pl: 26, pa: -40, aux: 0, glow: 0.55 },
    // Reações de dano
    sncHitHi: { hip: [-10, -84], ln: -22, hd: -24, hF: [30, 14], hB: [-34, 8], fF: [28, 0], fB: [-32, 0] },
    sncHitMid: { hip: [-14, -72], ln: 34, hd: 16, hF: [20, 30], hB: [-18, 28], fF: [30, 0], fB: [-36, 0] },
    sncHitLow: { hip: [-6, -62], ln: 26, hd: -8, hF: [34, 20], hB: [-28, 12], fF: [18, -12], fB: [-36, 0] },
    // Entrada e vitória: surge de um portal levitando em lótus, abre as mandalas e ajusta o manto
    sncMeditate: { hip: [0, -106], ln: -2, hd: 4, hF: [24, -10], hB: [-24, -10], fF: [18, -32], fB: [-18, -32], pl: 28, pa: -90, aux: 0, glow: 0.75 },
    sncPortalStep: { hip: [8, -92], ln: 8, hd: -4, hF: [50, -28], hB: [-30, -6], fF: [32, -8], fB: [-26, 0], pl: 36, pa: -28, aux: 0, glow: 0.85 },
    sncConjurePose: { hip: [-2, -96], ln: -8, hd: -14, hF: [52, -48], hB: [-48, -44], fF: [24, 0], fB: [-26, 0], pl: 36, pa: -86, aux: 3, glow: 1 },
    sncVictBow: { hip: [-2, -92], ln: 6, hd: 10, hF: [22, -26], hB: [-20, -24], fF: [24, 0], fB: [-24, 0], pl: 26, pa: -90, aux: 0, glow: 0.7 },
  }),
  anims: {
    prejump: { k: [[0, 'ready'], [3, 'sncCrouch', 'o']], blend: 2 },
    jump: { k: [[0, 'sncCrouch'], [4, 'sncRise', 'o'], [14, 'sncApex', 'sine'], [22, 'sncFall', 'sine']], blend: 1 },
    jumpB: { k: [[0, 'sncCrouch'], [4, { p: 'sncRise', ln: -14 }, 'o'], [14, 'sncApex', 'sine'], [22, 'sncFall', 'sine']], blend: 1 },
    fall: { k: [[0, 'sncFall'], [16, { p: 'sncFall', hd: 8, fB: [-18, -4] }, 'sine']], blend: 5 },
    jump2: { k: [[0, { p: 'sncJump2', gh: 0.5 }], [4, { p: 'sncJump2', gh: 0.75 }, 'o'], [13, { p: 'sncRise', gh: 0.25 }, 'sine'], [22, 'sncFall', 'sine']], blend: 1 },
    jump2b: { k: [[0, { p: 'sncJump2', ln: -8, gh: 0.5 }], [4, { p: 'sncJump2', ln: -12, gh: 0.75 }, 'o'], [13, { p: 'sncRise', ln: -14, gh: 0.25 }, 'sine'], [22, 'sncFall', 'sine']], blend: 1 },
    land: { k: [[0, { p: 'sncLand', sq: 0.92 }], [4, { p: 'sncLand', sq: 1 }, 'o'], [13, 'ready', 'sine']], blend: 1 },
    dash: { k: [[0, 'ready'], [2, { p: 'sncDash', gh: 1 }, 'o'], [11, { p: 'sncDash', gh: 0.75 }], [15, { p: 'ready', gh: 0 }, 'sine']], blend: 1 },
    backdash: { k: [[0, 'ready'], [3, { p: 'sncHop', gh: 0.85 }, 'o'], [12, { p: 'sncHop', gh: 0.35 }], [17, { p: 'ready', gh: 0 }, 'sine']], blend: 2 },
    airdash: { k: [[0, { p: 'sncAirDash', gh: 1 }], [3, { p: 'sncAirDash', gh: 0.95 }, 'o'], [11, { p: 'sncAirDash', gh: 0.5 }], [15, { p: 'sncFall', gh: 0 }, 'sine']], blend: 1 },
    airdashB: { k: [[0, { p: 'sncAirDashB', gh: 0.9 }], [3, { p: 'sncAirDashB', gh: 0.9, ln: -22 }, 'o'], [11, { p: 'sncAirDashB', gh: 0.45 }], [15, { p: 'sncFall', gh: 0 }, 'sine']], blend: 2 },
    wallSlide: { k: [[0, { p: 'sncWall', sq: 0.94 }], [4, { p: 'sncWall', sq: 1 }, 'o'], [30, { p: 'sncWall', hd: 12 }, 'sine']], blend: 2 },
    wallJump: { k: [[0, 'sncWall'], [2, 'sncWallKick', 'snap'], [7, { p: 'sncTuck', rot: -130 }, 'o'], [14, { p: 'sncTuck', rot: -320 }], [20, { p: 'sncFall', rot: -360 }, 'sine']], blend: 1 },
    brake: { k: [[0, { p: 'sncBrake', sq: 0.95 }], [6, { p: 'sncBrake', sq: 1 }, 'o'], [13, 'ready', 'sine']], blend: 2 },
    airRecover: { k: [[0, { p: 'sncTuck', rot: 0 }], [12, { p: 'sncTuck', rot: -360 }, 'o2'], [20, { p: 'sncFall', rot: -360 }, 'sine']], blend: 1 },
    glide: {
      k: [
        [0, 'sncGlide'],
        [20, { p: 'sncGlide', hip: [0, -100], hF: [54, -22], hB: [-50, -20], fF: [12, -14] }, 'sine'],
        [40, 'sncGlide', 'sine'],
      ],
      loop: true, blend: 6,
    },
    // Gestos ociosos do motor 4.5 (camada aditiva sobre ready)
    'fid.sncTwirl': {
      k: [
        [0, 'ready'],
        [10, { p: 'ready', hF: [40, -40], hB: [10, -22], pl: 32, pa: -110, aux: 0, hd: -6, glow: 0.55 }, 'o'],
        [22, { p: 'ready', hF: [48, -32], hB: [18, -18], pl: 36, pa: -25, aux: 3, hd: -4, glow: 0.7 }, 'sine'],
        [34, { p: 'ready', hF: [44, -26], hB: [-12, -10], pl: 28, pa: -70, aux: 0, hd: -2, glow: 0.4 }, 'sine'],
        [44, 'ready', 'sine'],
      ],
      blend: 3,
    },
    'fid.sncCloakAdjust': {
      k: [
        [0, 'ready'],
        [10, { p: 'ready', hB: [-8, -46], ln: -4, hd: 6, pl: 22, pa: -60, glow: 0.3 }, 'o'],
        [22, { p: 'ready', hB: [4, -44], ln: -2, hd: -4, pl: 24, pa: -70, glow: 0.4 }, 'sine'],
        [36, 'ready', 'sine'],
      ],
      blend: 3,
    },
    hitHigh: { k: [[0, { p: 'sncHitHi', hd: -14 }], [3, 'sncHitHi', 'o'], [9, { p: 'sncHitHi', hd: -20 }], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    hitMid: { k: [[0, { p: 'sncHitMid', ln: 22 }], [3, 'sncHitMid', 'o'], [9, { p: 'sncHitMid', hd: 14 }], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    hitLow: { k: [[0, 'sncHitLow'], [3, { p: 'sncHitLow', hip: [-8, -56], ln: 32 }, 'o'], [9, 'sncHitLow'], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    // Entrada: levita em meditação arcana, desce suavemente abrindo mandalas gêmeas e assume a guarda
    intro: {
      k: [
        [0, { p: 'sncMeditate', vis: 0.2 }], [18, { p: 'sncMeditate', vis: 1 }, 'o'],
        [52, { p: 'sncMeditate', hip: [0, -112], glow: 0.9 }, 'sine'],
        [78, { p: 'sncPortalStep', gh: 0.3 }, 'o'], [104, 'sncConjurePose', 'o'],
        [124, { p: 'ready', glow: 0.3 }, 'sine'],
      ],
      blend: 2,
    },
    // Vitória: reverência mística, ergue o selo do Olho Arcano e paira sereno no ar
    victory: {
      k: [
        [0, 'ready'], [18, 'sncVictBow', 'o'], [48, { p: 'sncVictBow', hd: 14 }, 'sine'],
        [74, 'sncConjurePose', 'o'], [108, { p: 'sncMeditate', glow: 0.85 }, 'sine'],
        [144, { p: 'sncMeditate', hip: [0, -112], glow: 0.95 }, 'sine'],
      ],
      blend: 3,
    },
  },
};

// Passo elegante de feiticeiro: quase desliza sobre o chão, braço da frente sustentando a mandala
CHAR_DEFS.sanctum.look.gait = {
  walk: {
    fn(out, ph, dir) {
      const s = Math.sin(ph * TAU * 2), c = Math.cos(ph * TAU * 2);
      out[PX['hip.1']] -= Math.abs(s) * 2.0;
      out[PX.ln] += s * 1.1 + 1.8 * dir;
      out[PX.hd] -= s * 1.2;
      out[PX['hF.0']] += c * 4.5 * dir; out[PX['hF.1']] += s * 2.6;
      out[PX['hB.0']] -= c * 6.5 * dir; out[PX['hB.1']] -= s * 2.8;
    },
  },
  run: {
    fn(out, ph) {
      const s = Math.sin(ph * TAU * 3), c = Math.cos(ph * TAU * 3);
      out[PX['hip.1']] -= Math.abs(s) * 4.2 + 3;
      out[PX.ln] += s * 1.6;
      out[PX.hd] -= s * 1.8;
      out[PX['hF.0']] += c * 8; out[PX['hF.1']] -= s * 3.5;
      out[PX['hB.0']] -= c * 13; out[PX['hB.1']] += s * 5.5;
    },
  },
};

// Postura viva: respiração serena, leve flutuação e dedos tecendo a mandala na palma
CHAR_DEFS.sanctum.look.idleFn = (out, t) => {
  out[PX['hip.1']] += Math.sin(t * 1.6) * 2.2;
  out[PX.ln] += Math.sin(t * 0.9 + 0.5) * 1.1;
  out[PX['hF.0']] += Math.sin(t * 1.2) * 2.4;
  out[PX['hF.1']] += Math.sin(t * 1.6 + 0.9) * 3.2;
  out[PX['hB.0']] += Math.sin(t * 1.0 + 1.5) * 2.2;
  out[PX['hB.1']] += Math.sin(t * 1.4 + 2.2) * 2.6;
  out[PX.hd] += Math.sin(t * 0.6) * 1.4;
  out[PX.glow] = Math.max(out[PX.glow], 0.25 + Math.sin(t * 1.5) * 0.1);
};
