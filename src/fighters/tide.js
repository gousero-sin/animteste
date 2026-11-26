// 24. Iara das Marés — MOTOR 4.0 (Kairos). Manipuladora de água, ribeirinha, inspirada na Iara do folclore, sem cauda de sereia:
// corpo de stickman com túnica curta encharcada, colares de conchas, braceletes, pés descalços e cabelo longo de água de verdade,
// que flutua e escorre. Globos d'água orbitam o corpo. Não carrega arma: as mãos puxam filamentos e dão forma à água.
// No rig a arma é `sigil`: `pl` e `pa` colocam a junta `sigil`, a ponta da água, em relação à mão da frente.
// `aux` escolhe a forma d'água na mão da frente e `nk` na de trás:
//   0 mão solta, 1 concha (água recolhida), 2 lâmina, 3 chicote, 4 globo grande, 5 leque, 6 fio de jato.
// A mecânica (A Água se Conserva) está em moves/tide.js; o desenho, em draw-tide.js e draw-tide-rig.js.
'use strict';

// toda pose declara as mãos e a água e dobra um pouco os membros (membro esticado gira no corpo em cadeia)
function tdePoses(lib) {
  const out = {};
  for (const k in lib) out[k] = ppFitLimbs(Object.assign({ pl: 0, pa: 0, aux: 0, nk: 0 }, lib[k]));
  return out;
}

// o que a água faz com quem ela segura: sobe até os joelhos, afoga, gira, prende na bolha
Object.assign(GENERIC_ANIMS, {
  // água pelos joelhos: o corpo tenta andar e não anda
  tdeWaded: {
    k: [[0, { hip: [-4, -72], ln: 18, hd: 10, hF: [28, 14], hB: [-22, 18], fF: [20, 0], fB: [-20, 0] }],
      [8, { hip: [2, -66], ln: 24, hd: 14, hF: [34, 24], hB: [-30, 8], fF: [20, 0], fB: [-20, 0] }, 'sine'],
      [18, { hip: [-4, -74], ln: 10, hd: 2, hF: [22, 4], hB: [-26, 22], fF: [20, 0], fB: [-20, 0] }, 'sine'],
      [30, { hip: [0, -68], ln: 22, hd: 10, hF: [32, 18], hB: [-28, 12], fF: [20, 0], fB: [-20, 0] }, 'sine']],
    blend: 2,
  },
  // afogando: braços e pernas se debatem devagar, sem chão
  tdeDrown: {
    k: [[0, { hip: [0, -86], ln: -6, hd: -18, hF: [26, -34], hB: [-24, -28], fF: [16, -14], fB: [-14, -4] }],
      [10, { hip: [0, -88], ln: 10, hd: -10, hF: [40, -6], hB: [-34, -46], fF: [28, -26], fB: [-20, 4] }, 'sine'],
      [22, { hip: [0, -84], ln: -14, hd: -26, hF: [10, -54], hB: [-38, -10], fF: [-2, 2], fB: [20, -24] }, 'sine'],
      [34, { hip: [0, -88], ln: 6, hd: -14, hF: [34, -22], hB: [-20, -44], fF: [24, -22], fB: [-18, 0] }, 'sine'],
      [44, { hip: [0, -86], ln: -6, hd: -18, hF: [26, -34], hB: [-24, -28], fF: [16, -14], fB: [-14, -4] }, 'sine']],
    blend: 4,
  },
  // arrastada pelo redemoinho: o corpo inteiro gira no eixo
  tdeSpun: {
    k: [[0, { hip: [0, -78], ln: 12, hd: 6, hF: [36, -16], hB: [-36, -10], fF: [24, -14], fB: [-22, -4], turn: 0 }],
      [8, { hip: [0, -80], ln: 8, hd: 2, hF: [40, -20], hB: [-40, -14], fF: [24, -18], fB: [-22, -8], turn: 1 }, 'l'],
      [16, { hip: [0, -78], ln: 12, hd: 6, hF: [36, -16], hB: [-36, -10], fF: [24, -14], fB: [-22, -4], turn: 2 }, 'l'],
      [24, { hip: [0, -80], ln: 8, hd: 2, hF: [40, -20], hB: [-40, -14], fF: [24, -18], fB: [-22, -8], turn: 3 }, 'l'],
      [32, { hip: [0, -78], ln: 12, hd: 6, hF: [36, -16], hB: [-36, -10], fF: [24, -14], fB: [-22, -4], turn: 4 }, 'l']],
    blend: 2,
  },
  // encolhida dentro da bolha
  tdeCurled: {
    k: [[0, { hip: [0, -78], ln: 30, hd: 14, hF: [24, 2], hB: [12, 8], fF: [20, -34], fB: [2, -30] }],
      [14, { hip: [0, -82], ln: 22, hd: 8, hF: [30, -14], hB: [-8, -8], fF: [26, -28], fB: [-6, -22] }, 'sine'],
      [28, { hip: [0, -78], ln: 30, hd: 14, hF: [24, 2], hB: [12, 8], fF: [20, -34], fB: [2, -30] }, 'sine']],
    blend: 3,
  },
  // olhando a onda subir
  tdeLookUp: {
    k: [[0, { hip: [-4, -78], ln: -10, hd: -22, hF: [24, -4], hB: [-22, 4], fF: [24, 0], fB: [-26, 0] }],
      [30, { hip: [-8, -74], ln: -16, hd: -30, hF: [18, -20], hB: [-26, -8], fF: [24, 0], fB: [-30, 0] }, 'sine'],
      [70, { hip: [-14, -70], ln: -20, hd: -34, hF: [8, -44], hB: [-20, -40], fF: [20, 0], fB: [-34, 0] }, 'sine']],
    blend: 4,
  },
});

CHAR_DEFS.tide = {
  id: 'tide',
  name: 'Iara das Marés',
  short: 'IARA',
  glyph: '潮',
  engine: 4,
  desc: 'A água se conserva: 100 unidades por round, nos globos ou no chão. Tudo o que ela gasta fica no palco, escorre e faz onda. Na água ela desliza, o oponente atola, e a poça vira arma. Sem água na mão, vá buscá-la: pise nas poças ou chame a Ressaca.',
  stats: {
    hp: 1050, walkF: 266, walkB: 228, run: 640,
    dashV: 1060, dashF: 15, dashInv: [2, 9], bdashV: 930, bdashF: 18, bdashInv: [1, 11],
    jumpV: 1320, jump2V: 1060, jumpX: 350, airAccel: 2500, airMax: 380, jumpPre: 4,
    gravity: 3300, fallMax: 1560, maxJumps: 2, weight: 0.98,
    airDashes: 1, airDashV: 1000, airDashF: 14, airDashInv: [1, 6], wallJumpX: 640,
  },
  rig: { scale: 0.98, weapon: 'sigil', lw: 13, tw: 15, hr: 20 },
  look: {
    accent: '#0f8a9c', ghost: '#c8f3f6', tint: '#4fc4cf', glowRGB: '60,190,210',
    smear: 1, smearRGB: '26,140,165',
    // a túnica encharcada: barra da frente e de trás, curtas e rasgadas, pesadas de água; e a tira de palha trançada na cintura
    cloth: [
      { type: 'waist', cols: 5, rows: 4, w: 40, len: 44, color: '#1c7f79', edge: '#072a2a', line: 'rgba(6,40,42,0.5)', sheen: 'rgba(170,240,230,0.32)', tatter: 0.42, wind: 80, lift: 0.18, flare: 0.3, grav: 2300, seed: 17 },
      { type: 'strip', bone: ['hip', 'kF'], at: 0.02, cols: 3, rows: 4, w: 26, len: 42, color: '#26938a', edge: '#072a2a', line: 'rgba(6,40,42,0.45)', tatter: 0.5, wind: 70, lift: 0.16, flare: 0.28, grav: 2300, layer: 'front', seed: 5 },
    ],
    skin: { base: '#b97a4f', shade: '#8a5533', hi: '#d69a6e', line: '#2a160c', paint: '#b3341e', dark: '#1a1411' },
    dress: { base: '#1f8a83', shade: '#135e5c', wet: '#0c4547', hi: '#62c8b8', edge: '#072a2a', band: '#e6d29a', bandInk: '#6a3c18' },
    water: { deep: '#0a5568', base: '#13869a', hi: '#39bfd0', foam: '#e6fbff', ink: '#052631' },
    shell: { base: '#f0e2c4', shade: '#c9ad7f', line: '#4a2c14', cord: '#3a2412', gold: '#cfa24a', pink: '#e9b6a0' },
  },
  poses: tdePoses({
    // guarda de dança: quadril baixo, peso solto, a mão da frente aberta como quem sente a corrente, a de trás no alto segurando um fio
    ready: { hip: [-4, -82], ln: 4, hd: 4, hF: [34, -6], hB: [-26, -22], fF: [32, 0], fB: [-30, 0], aux: 1 },
    guard: { hip: [-8, -76], ln: 8, hd: 8, hF: [32, -22], hB: [26, 2], fF: [36, 0], fB: [-36, 0], aux: 5, nk: 1 },
    run: { hip: [10, -78], ln: 26, hd: -8, hF: [-12, 8], hB: [-36, -6], fF: [18, 0], fB: [-18, 0], aux: 1, nk: 1 },
    // ---- locomoção ----
    tdeCrouch: { hip: [-2, -54], ln: 22, hd: 4, hF: [30, 26], hB: [-14, 22], fF: [34, 0], fB: [-32, 0] },
    tdeRise: { hip: [0, -94], ln: -4, hd: -10, hF: [24, -28], hB: [-28, -24], fF: [20, -30], fB: [-10, -14] },
    tdeFall: { hip: [0, -92], ln: 6, hd: 4, hF: [32, -12], hB: [-32, -18], fF: [20, -12], fB: [-16, -2] },
    tdeTuck: { hip: [0, -88], ln: 26, hd: 10, hF: [26, 18], hB: [14, 20], fF: [24, -46], fB: [4, -40] },
    tdeLand: { hip: [-4, -52], ln: 28, hd: 6, hF: [36, 30], hB: [-20, 30], fF: [38, 0], fB: [-42, 0], aux: 5, nk: 5 },
    tdeDash: { hip: [12, -60], ln: 36, hd: -10, hF: [28, 30], hB: [-44, 6], fF: [52, -4], fB: [-50, -6], aux: 1 },
    tdeHop: { hip: [-10, -88], ln: -16, hd: 6, hF: [34, -4], hB: [-24, 8], fF: [26, -16], fB: [-22, -24] },
    tdeAirDash: { hip: [0, -88], ln: 34, hd: -10, hF: [34, 10], hB: [-44, 2], fF: [24, -34], fB: [-46, -18], aux: 1 },
    tdeWall: { hip: [-14, -74], ln: -10, hd: 8, hF: [30, 4], hB: [-34, -28], fF: [12, -34], fB: [-34, -8] },
    tdeWallKick: { hip: [8, -86], ln: 30, hd: -12, hF: [-28, 14], hB: [-44, 4], fF: [16, -44], fB: [-44, -10] },
    // ---- cenas ----
    // entrada: sobe da poça de cabeça baixa, torce o cabelo e abre os braços
    tdeSurface: { hip: [0, -30], ln: 36, hd: 20, hF: [24, 40], hB: [-8, 40], fF: [26, 0], fB: [-26, 0], vis: 0.2 },
    tdeRiseOut: { hip: [0, -72], ln: 16, hd: 18, hF: [8, 30], hB: [-10, 34], fF: [20, 0], fB: [-20, 0] },
    tdeWring: { hip: [-2, -84], ln: -4, hd: 12, hF: [-18, -30], hB: [-30, -22], fF: [18, 0], fB: [-18, 0] },
    tdeOpen: { hip: [0, -86], ln: -4, hd: -10, hF: [46, -36], hB: [-44, -38], fF: [24, 0], fB: [-24, 0], aux: 1, nk: 1 },
    // vitória: de costas para quem caiu, senta o peso numa perna e canta, com um fio d'água dançando na mão
    tdeSing: { hip: [-4, -82], ln: -2, hd: -14, hF: [36, -30], hB: [-10, 40], fF: [20, 0], fB: [-20, 0], aux: 1 },
    tdeSingB: { hip: [4, -84], ln: 2, hd: -10, hF: [42, -44], hB: [-14, 38], fF: [20, 0], fB: [-20, 0], aux: 2, pl: 44, pa: -70 },
  }),
  anims: {
    prejump: { k: [[0, 'ready'], [4, 'tdeCrouch', 'o']], blend: 2 },
    jump: { k: [[0, 'tdeCrouch'], [4, 'tdeRise', 'o'], [20, 'tdeFall', 'sine']], blend: 1 },
    jumpB: { k: [[0, 'tdeCrouch'], [4, { p: 'tdeRise', ln: -14 }, 'o'], [20, 'tdeFall', 'sine']], blend: 1 },
    fall: { k: [[0, 'tdeFall'], [14, { p: 'tdeFall', hd: 6, fB: [-18, -4] }, 'sine']], blend: 5 },
    jump2: { k: [[0, { p: 'tdeTuck', rot: 0, gh: 0.4 }], [4, { p: 'tdeTuck', rot: 120 }, 'i2'], [12, { p: 'tdeTuck', rot: 330 }, 'o2'], [19, { p: 'tdeFall', rot: 360, gh: 0 }, 'sine']], blend: 1 },
    jump2b: { k: [[0, { p: 'tdeTuck', rot: 0, gh: 0.4 }], [4, { p: 'tdeTuck', rot: -120 }, 'i2'], [12, { p: 'tdeTuck', rot: -330 }, 'o2'], [19, { p: 'tdeFall', rot: -360, gh: 0 }, 'sine']], blend: 1 },
    land: { k: [[0, { p: 'tdeLand', sq: 0.9 }], [4, { p: 'tdeLand', sq: 1 }, 'o'], [13, 'ready', 'sine']], blend: 1 },
    dash: { k: [[0, 'ready'], [2, { p: 'tdeDash', gh: 0.9 }, 'o'], [11, { p: 'tdeDash', gh: 0.7 }], [16, { p: 'ready', gh: 0 }, 'sine']], blend: 1 },
    backdash: { k: [[0, 'ready'], [3, { p: 'tdeHop', gh: 0.8 }, 'o'], [12, { p: 'tdeHop', gh: 0.4 }], [18, { p: 'ready', gh: 0 }, 'sine']], blend: 2 },
    airdash: { k: [[0, { p: 'tdeAirDash', gh: 1 }], [3, { p: 'tdeAirDash', gh: 1 }, 'o'], [11, { p: 'tdeAirDash', gh: 0.6 }], [16, { p: 'tdeFall', gh: 0 }, 'sine']], blend: 1 },
    wallSlide: { k: [[0, { p: 'tdeWall', sq: 0.94 }], [4, { p: 'tdeWall', sq: 1 }, 'o'], [30, { p: 'tdeWall', hd: 12 }, 'sine']], blend: 2 },
    wallJump: { k: [[0, 'tdeWall'], [2, 'tdeWallKick', 'snap'], [7, { p: 'tdeTuck', rot: -130 }, 'o'], [14, { p: 'tdeTuck', rot: -320 }], [20, { p: 'tdeFall', rot: -360 }, 'sine']], blend: 1 },
    brake: { k: [[0, { p: 'skid', hF: [36, 8], hB: [-30, 8], aux: 5, nk: 5 }], [7, {}], [12, 'ready', 'sine']], blend: 3 },
    // entrada: a poça cresce, ela sobe de dentro dela, torce o cabelo e os globos saem do corpo
    intro: {
      k: [
        [0, 'tdeSurface'], [24, { p: 'tdeSurface', vis: 0.5 }, 'sine'], [48, { p: 'tdeRiseOut', vis: 1 }, 'o'], [72, 'tdeWring', 'o'], [92, { p: 'tdeWring', hd: 18 }, 'sine'],
        [108, 'tdeOpen', 'o'], [128, { p: 'tdeOpen', hd: -14 }, 'sine'], [146, 'ready', 'sine'],
      ],
      blend: 1,
    },
    // vitória: canta. A água dança na mão dela
    victory: {
      k: [
        [0, 'ready'], [18, 'tdeSing', 'o'], [46, 'tdeSingB', 'sine'], [74, 'tdeSing', 'sine'], [102, 'tdeSingB', 'sine'], [130, 'tdeSing', 'sine'], [150, 'tdeSingB', 'sine'],
      ],
      blend: 3,
    },
  },
};

// respiração de dança: o quadril ondula, as mãos desenham o fio d'água
CHAR_DEFS.tide.look.idleFn = (out, t) => {
  out[PX['hip.1']] += Math.sin(t * 1.9) * 1.6;
  out[PX['hip.0']] += Math.sin(t * 0.95) * 2;
  out[PX['hF.1']] += Math.sin(t * 1.5) * 4;
  out[PX['hF.0']] += Math.cos(t * 1.1) * 3;
  out[PX['hB.1']] += Math.sin(t * 1.25 + 1.4) * 5;
  out[PX['hB.0']] += Math.cos(t * 0.8 + 0.6) * 3;
  out[PX.hd] += Math.sin(t * 0.7) * 2;
  out[PX.ln] += Math.sin(t * 1.9 + 0.5) * 1.5;
};
