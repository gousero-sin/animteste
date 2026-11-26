// 13. Nauta, a Astronauta à Deriva — MOTOR 4.5 (Kinesis). Uma astronauta que perdeu a nave e ficou com o traje, as botas
// magnéticas e um cabo. Capacete redondo e grande com visor dourado, mochila quadrada com antena curta, luvas e botas grossas
// em membros finos; baixa e arredondada. Luta sem arma: luva, bota, ombro, mochila e capacete.
// A mecânica (AÇÃO E REAÇÃO: botas travadas ou à deriva, recuo, combustível e cabo) fica em moves/nauta.js.
// `aux` é a forma da luva da frente e `nk` a da de trás: 0 luva aberta, 1 punho, 2 polegar para cima, 3 dedo apontando,
// 4 luva fechada no cabo.
// O desenho fica em draw-nauta.js e draw-nauta-rig.js, o perfil de movimento em draw-nauta-motion.js; efeitos em
// fx/nauta*.js; sons em audio/sfx-nauta.js.
'use strict';

// limites de membro (o corpo em cadeia gira membro esticado demais em pausas longas)
const NAU_LEG_MAX = 86, NAU_ARM_MAX = 62;
function nauFit(p) {
  const q = Object.assign({}, p);
  if (q.hip) {
    let hy = q.hip[1];
    for (const f of ['fF', 'fB']) {
      if (!q[f] || q[f][1] < -2) continue;
      const dx = q[f][0] - q.hip[0], need = q[f][1] - Math.sqrt(Math.max(0, NAU_LEG_MAX * NAU_LEG_MAX - dx * dx));
      if (hy < need) hy = need;
    }
    q.hip = [q.hip[0], hy];
    for (const f of ['fF', 'fB']) {
      if (!q[f]) continue;
      const dx = q[f][0] - q.hip[0], dy = q[f][1] - q.hip[1], d = Math.hypot(dx, dy);
      if (d > NAU_LEG_MAX) q[f] = [q.hip[0] + dx / d * NAU_LEG_MAX, q.hip[1] + dy / d * NAU_LEG_MAX];
    }
  }
  for (const h of ['hF', 'hB']) {
    if (!q[h]) continue;
    const d = Math.hypot(q[h][0], q[h][1]);
    if (d > NAU_ARM_MAX) q[h] = [q[h][0] / d * NAU_ARM_MAX, q[h][1] / d * NAU_ARM_MAX];
  }
  return q;
}
// toda pose declara as duas luvas (senão um ajuste de uma chave vaza para as seguintes)
function nauPoses(lib) {
  const out = {};
  for (const k in lib) out[k] = nauFit(Object.assign({ aux: 0, nk: 0, pl: 0, pa: 0 }, lib[k]));
  return out;
}

// o que ela faz com quem apanha: laçado pelo cabo, rebocado para o alto, rodando na reentrada
Object.assign(GENERIC_ANIMS, {
  // laçado: o cabo aperta os braços contra o corpo, as pernas soltas
  nauLassoed: {
    k: [[0, { hip: [0, -84], ln: 6, hd: 4, hF: [10, 18], hB: [-8, 20], fF: [16, -10], fB: [-14, -4] }],
      [10, { hip: [0, -86], ln: -6, hd: -6, hF: [12, 14], hB: [-10, 16], fF: [22, -18], fB: [-18, -10] }, 'sine'],
      [20, { hip: [0, -84], ln: 6, hd: 4, hF: [10, 18], hB: [-8, 20], fF: [16, -10], fB: [-14, -4] }, 'sine']],
    blend: 3,
  },
  // sem chão: braços e pernas abertos, boiando sem saber para onde
  nauAdrift: {
    k: [[0, { hip: [0, -92], ln: -10, hd: -12, hF: [40, -30], hB: [-36, -26], fF: [24, -30], fB: [-22, -18] }],
      [18, { hip: [0, -94], ln: 4, hd: -4, hF: [44, -14], hB: [-40, -36], fF: [30, -38], fB: [-18, -10] }, 'sine'],
      [36, { hip: [0, -92], ln: -10, hd: -12, hF: [40, -30], hB: [-36, -26], fF: [24, -30], fB: [-22, -18] }, 'sine']],
    blend: 4,
  },
  // reentrada: rodando no próprio eixo, encolhido no fogo
  nauTumble: {
    k: [[0, { hip: [0, -84], ln: 30, hd: 14, hF: [24, 10], hB: [12, 14], fF: [20, -40], fB: [2, -30], rot: 0 }],
      [8, { hip: [0, -84], ln: 30, hd: 14, hF: [24, 10], hB: [12, 14], fF: [20, -40], fB: [2, -30], rot: 120 }, 'l'],
      [16, { hip: [0, -84], ln: 30, hd: 14, hF: [24, 10], hB: [12, 14], fF: [20, -40], fB: [2, -30], rot: 240 }, 'l'],
      [24, { hip: [0, -84], ln: 30, hd: 14, hF: [24, 10], hB: [12, 14], fF: [20, -40], fB: [2, -30], rot: 360 }, 'l']],
    blend: 2,
  },
});

CHAR_DEFS.nauta = {
  id: 'nauta',
  name: 'Nauta, a Astronauta à Deriva',
  short: 'NAUTA',
  glyph: '宙',
  engine: 4.5,
  desc: 'Firme e lenta de botas travadas. ↓ + especial: flutua presa a um cabo e só se move pelo recuo dos golpes e pelos jatos, que gastam combustível.',
  stats: {
    hp: 1000, walkF: 205, walkB: 180, run: 500,
    dashV: 900, dashF: 15, dashInv: [2, 9], bdashV: 880, bdashF: 18, bdashInv: [1, 11],
    jumpV: 1150, jump2V: 900, jumpX: 310, airAccel: 2300, airMax: 345, jumpPre: 5,
    gravity: 3350, fallMax: 1450, maxJumps: 2, weight: 1.05,
    airDashes: 1, airDashV: 900, airDashF: 18, wallJumpX: 620,
  },
  rig: { scale: 0.96, lw: 15, tw: 20, hr: 25, weapon: null },
  look: {
    accent: '#ff6a1f', ghost: '#ffd29a', tint: '#e9b84a', glowRGB: '255,150,80',
    smear: 0.8, smearRGB: '233,184,74',
    // duas tiras de velcro soltas: uma no antebraço, outra na coxa
    cloth: [
      { type: 'strip', bone: ['eF', 'hF'], at: 0.3, cols: 2, rows: 4, w: 9, len: 30, color: '#ff6a1f', edge: '#7a2a06', line: 'rgba(90,30,4,0.4)', tatter: 0.02, wind: 60, lift: 0.3, flare: 0.1, grav: 1600, layer: 'front', seed: 11 },
      { type: 'strip', bone: ['kF', 'fF'], at: 0.2, cols: 2, rows: 4, w: 10, len: 34, color: '#ff6a1f', edge: '#7a2a06', line: 'rgba(90,30,4,0.4)', tatter: 0.02, wind: 60, lift: 0.3, flare: 0.1, grav: 1600, layer: 'front', seed: 5 },
    ],
    suit: { base: '#eef0f2', shade: '#b9c0c9', hi: '#ffffff', seam: '#8a93a0', ink: '#14161c' },
    orange: { base: '#ff6a1f', shade: '#c24a0c', hi: '#ff9a5a', ink: '#4a1604' },
    visor: { base: '#e9b84a', shade: '#a8781c', hi: '#fff3c4', deep: '#5a3a08', ink: '#14161c' },
    gray: { base: '#8a93a0', shade: '#5c636e', hi: '#c3cad3', ink: '#14161c' },
    cable: { base: '#d9dde2', stripe: '#ff6a1f', ink: '#14161c' },
    jet: { core: '#ffffff', mid: '#cfe6ff', edge: 'rgba(170,200,230,0.0)' },
    fire: { core: '#fff4c8', hot: '#ffb347', mid: '#ff6a1f', deep: '#8a1c04' },
  },
  poses: nauPoses({
    // guarda: joelhos dobrados e braços abertos de quem se equilibra; o peso todo no tornozelo
    ready: { hip: [-4, -66], ln: 6, hd: 2, hF: [40, -8], hB: [-30, 6], fF: [42, 0], fB: [-40, 0], aux: 0, nk: 0 },
    guard: { hip: [-8, -64], ln: 4, hd: 8, hF: [30, -34], hB: [26, -18], fF: [42, 0], fB: [-42, 0], aux: 1, nk: 1 },
    // a corrida é pesada: as botas batem e o corpo vai junto, os braços duros
    run: { hip: [8, -68], ln: 18, hd: -4, hF: [-14, 22], hB: [-30, 10], fF: [20, 0], fB: [-20, 0], aux: 1, nk: 1 },
    // ---- assinatura ----
    nauReady: { hip: [-4, -66], ln: 6, hd: 2, hF: [40, -8], hB: [-30, 6], fF: [42, 0], fB: [-40, 0] },
    // à deriva: encolhida, boiando, as luvas soltas
    nauDrift: { hip: [0, -98], ln: 16, hd: 6, hF: [32, 8], hB: [-20, 18], fF: [18, -34], fB: [-14, -28] },
    // a bota trava: o joelho afunda e o corpo vem atrás do estalo
    nauClunk: { hip: [-2, -54], ln: 16, hd: 10, hF: [38, 14], hB: [-32, 16], fF: [42, 0], fB: [-42, 0] },
    nauThumb: { hip: [-2, -70], ln: -4, hd: -8, hF: [26, -46], hB: [-14, 26], fF: [36, 0], fB: [-36, 0], aux: 2, nk: 0 },
    nauAlert: { hip: [-10, -60], ln: 12, hd: 4, hF: [34, -24], hB: [22, -8], fF: [44, 0], fB: [-46, 0], aux: 1, nk: 0 },
    // ---- locomoção ----
    nauCrouch: { hip: [-4, -46], ln: 22, hd: 8, hF: [36, 22], hB: [-20, 28], fF: [42, 0], fB: [-40, 0] },
    nauRise: { hip: [0, -92], ln: -8, hd: -10, hF: [30, -36], hB: [-28, -30], fF: [14, -30], fB: [-12, -14] },
    nauApex: { hip: [0, -94], ln: 10, hd: 2, hF: [42, -12], hB: [-38, -14], fF: [20, -30], fB: [-18, -24] },
    nauFall: { hip: [0, -90], ln: 2, hd: 6, hF: [38, -26], hB: [-34, -24], fF: [16, -10], fB: [-18, -4] },
    nauTuck: { hip: [0, -88], ln: 26, hd: 12, hF: [24, 14], hB: [12, 18], fF: [22, -44], fB: [4, -38], aux: 1, nk: 1 },
    nauLand: { hip: [-4, -42], ln: 28, hd: 12, hF: [40, 26], hB: [-28, 30], fF: [44, 0], fB: [-46, 0] },
    // freada: as botas travam no chão e o corpo passa do ponto
    nauBrake: { hip: [-14, -58], ln: 22, hd: 10, hF: [44, -4], hB: [-24, -24], fF: [44, 0], fB: [-44, 0] },
    nauDash: { hip: [14, -56], ln: 26, hd: -4, hF: [32, 16], hB: [-38, 8], fF: [54, -8], fB: [-46, -2], aux: 1, nk: 1 },
    nauHop: { hip: [-12, -86], ln: -14, hd: 6, hF: [34, -14], hB: [-20, 0], fF: [22, -20], fB: [-22, -26] },
    nauAirDash: { hip: [0, -88], ln: 28, hd: -6, hF: [40, 2], hB: [-40, 6], fF: [18, -30], fB: [-38, -22] },
    nauWall: { hip: [-14, -72], ln: -10, hd: 8, hF: [30, 4], hB: [-30, -24], fF: [12, -32], fB: [-34, -8] },
    nauWallKick: { hip: [8, -84], ln: 28, hd: -10, hF: [-24, 14], hB: [-40, 4], fF: [16, -44], fB: [-44, -10] },
    // ---- cenas ----
    nauSalute: { hip: [-2, -68], ln: -2, hd: -4, hF: [10, -50], hB: [-16, 26], fF: [34, 0], fB: [-34, 0], aux: 0 },
    nauDust: { hip: [-2, -64], ln: 8, hd: 14, hF: [22, -54], hB: [-18, 22], fF: [36, 0], fB: [-38, 0], aux: 0 },
    nauLookUp: { hip: [-2, -70], ln: -10, hd: -24, hF: [36, -20], hB: [-30, 8], fF: [38, 0], fB: [-38, 0], aux: 3 },
  }),
  anims: {
    // o agachamento do pulo é curto: as botas descolam com um estalo
    prejump: { k: [[0, 'ready'], [5, { p: 'nauCrouch', sq: 0.9 }, 'o']], blend: 2 },
    jump: { k: [[0, 'nauCrouch'], [4, 'nauRise', 'o'], [14, 'nauApex', 'sine'], [24, 'nauFall', 'sine']], blend: 1 },
    jumpB: { k: [[0, 'nauCrouch'], [4, { p: 'nauRise', ln: -16 }, 'o'], [14, { p: 'nauApex', ln: -4 }, 'sine'], [24, 'nauFall', 'sine']], blend: 1 },
    fall: { k: [[0, 'nauFall'], [18, { p: 'nauFall', hd: 10, hF: [40, -32] }, 'sine']], blend: 5 },
    // segundo pulo (e o sopro à deriva): o jato das costas empurra e ela encolhe
    jump2: { k: [[0, { p: 'nauTuck', rot: 0, gh: 0.3 }], [8, { p: 'nauTuck', rot: 110 }, 'i2'], [18, { p: 'nauDrift', rot: 300 }, 'o2'], [28, { p: 'nauFall', rot: 360, gh: 0 }, 'sine']], blend: 1 },
    jump2b: { k: [[0, { p: 'nauTuck', rot: 0, gh: 0.3 }], [8, { p: 'nauTuck', rot: -110 }, 'i2'], [18, { p: 'nauDrift', rot: -300 }, 'o2'], [28, { p: 'nauFall', rot: -360, gh: 0 }, 'sine']], blend: 1 },
    // pouso: as botas travam com estalo, o joelho afunda e volta
    land: { k: [[0, { p: 'nauLand', sq: 0.84 }], [4, { p: 'nauClunk', sq: 1 }, 'o'], [16, 'ready', 'sine']], blend: 1 },
    dash: { k: [[0, 'ready'], [3, { p: 'nauDash', gh: 0.7 }, 'o'], [11, { p: 'nauDash', gh: 0.4 }], [16, { p: 'nauClunk', gh: 0 }, 'o'], [22, 'ready', 'sine']], blend: 1 },
    backdash: { k: [[0, 'ready'], [3, { p: 'nauHop', gh: 0.6 }, 'o'], [12, { p: 'nauHop', gh: 0.3 }], [17, { p: 'nauClunk', gh: 0 }, 'o'], [22, 'ready', 'sine']], blend: 2 },
    airdash: { k: [[0, { p: 'nauAirDash', gh: 1 }], [3, { p: 'nauAirDash', gh: 0.9 }, 'o'], [12, { p: 'nauAirDash', gh: 0.4 }], [18, { p: 'nauFall', gh: 0 }, 'sine']], blend: 1 },
    wallSlide: { k: [[0, { p: 'nauWall', sq: 0.94 }], [4, { p: 'nauWall', sq: 1 }, 'o'], [30, { p: 'nauWall', hd: 12 }, 'sine']], blend: 2 },
    wallJump: { k: [[0, 'nauWall'], [2, 'nauWallKick', 'snap'], [8, { p: 'nauTuck', rot: -130 }, 'o'], [15, { p: 'nauTuck', rot: -320 }], [22, { p: 'nauFall', rot: -360 }, 'sine']], blend: 1 },
    brake: { k: [[0, { p: 'nauBrake', sq: 0.92 }], [5, { p: 'nauBrake', sq: 1 }, 'o'], [10, { p: 'nauClunk' }, 'o'], [18, 'ready', 'sine']], blend: 2 },
    // entrada: desce do alto boiando, presa ao cabo; liga os ímãs, as botas travam com estalo, ela bate a poeira do visor
    intro: {
      k: [
        [0, { p: 'nauDrift', hip: [0, -300], fF: [18, -236], fB: [-14, -230], rot: -30 }], [40, { p: 'nauDrift', hip: [0, -220], fF: [18, -156], fB: [-14, -150], rot: 10 }, 'sine'],
        [70, { p: 'nauFall', hip: [0, -150] }, 'sine'], [82, { p: 'nauLand', sq: 0.84 }, 'i2'], [92, { p: 'nauClunk', sq: 1 }, 'o'],
        [110, 'nauDust', 'sine'], [124, { p: 'nauDust', hd: 18 }, 'sine'], [140, 'nauThumb', 'o'], [160, 'ready', 'sine'],
      ],
      blend: 1,
    },
    // vitória: polegar para cima; solta as botas e sobe devagar, girando, acenando
    victory: {
      k: [[0, 'ready'], [14, 'nauClunk', 'o'], [30, 'nauThumb', 'o'], [70, { p: 'nauThumb', hd: -12 }, 'sine'],
        [90, { p: 'nauDrift', hip: [0, -130], fF: [18, -66], fB: [-14, -60], rot: -10 }, 'sine'], [130, { p: 'nauSalute', hip: [0, -150], fF: [20, -86], fB: [-16, -80], rot: 8 }, 'sine'],
        [170, { p: 'nauThumb', hip: [0, -146], fF: [20, -82], fB: [-16, -76], rot: -4 }, 'sine']],
      blend: 4,
    },
    // gestos soltos (camada aditiva do 4.5): começam e terminam na guarda
    'fid.nauGauge': { k: [[0, 'ready'], [12, { p: 'ready', hB: [8, -14], hd: 16, nk: 0 }, 'o'], [40, { p: 'ready', hB: [10, -16], hd: 20 }, 'sine'], [48, { p: 'ready', hB: [10, -16], hd: 12 }, 'snap'], [58, 'ready', 'sine']], blend: 4 },
    'fid.nauTap': { k: [[0, 'ready'], [10, { p: 'ready', hF: [6, -56], hd: -4, aux: 3 }, 'o'], [14, { p: 'ready', hF: [10, -60], hd: 4, aux: 3 }, 'snap'], [18, { p: 'ready', hF: [6, -56], hd: -2, aux: 3 }, 'o'], [22, { p: 'ready', hF: [10, -60], hd: 4, aux: 3 }, 'snap'], [36, 'ready', 'sine']], blend: 4 },
    'fid.nauDriftPuff': { k: [[0, 'ready'], [8, { p: 'ready', ln: 14, hF: [44, 10] }, 'o'], [20, { p: 'ready', ln: -6, hF: [36, -16] }, 'sine'], [34, 'ready', 'sine']], blend: 4 },
  },
};

// travada: o corpo balança a partir do tornozelo, como alga; as luvas sentem o ar e a cabeça respira dentro do capacete
CHAR_DEFS.nauta.look.idleFn = (out, t) => {
  const sway = Math.sin(t * 0.8), b = Math.sin(t * 1.4);
  out[PX['hip.0']] += sway * 2.2;
  out[PX['hip.1']] += b * 1.1;
  out[PX.ln] += sway * 2.4;
  out[PX.hd] += Math.sin(t * 0.55) * 1.6 - sway * 1.2;
  out[PX['hF.1']] += Math.sin(t * 1.1 + 1) * 2.2;
  out[PX['hB.1']] += Math.sin(t * 0.9 + 2) * 2.2;
};
