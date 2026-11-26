// 28. Cultivadora das Espadas Voadoras — MOTOR 4.0 (Kairos). Cultivadora de fantasia chinesa (xianxia), criação própria:
// mulher esguia de hanfu branco e azul-celeste em camadas, mangas largas, faixa de pano (pibo) flutuando nos ombros, cabelo
// longo preso num coque alto com coroa de jade e grampo, fitas que esvoaçam. Cinco espadas jian retas, com borlas vermelhas,
// orbitam em volta dela: são o recurso da mecânica (Formação, em moves/jian.js). Em alguns golpes ela sobe numa espada e
// desliza em cima dela.
// No rig a arma é `sigil`: `pl` e `pa` colocam a junta `sigil` (a ponta da espada na mão) em relação à mão da frente.
// `aux` é a mão da frente: 0 aberta, 1 dedo-espada (indicador e médio estendidos), 2 empunha uma jian, 3 palma de qi.
// `nk` é a mão de trás: 0 aberta, 1 dedo-espada, 2 empunha a segunda jian (ângulo `ba`), 3 escondida nas costas.
// `cl` 1 = de pé sobre uma espada (o desenho põe a lâmina sob os pés, inclinada `ca` graus).
'use strict';

// toda pose declara mãos, espada e montaria, e dobra um pouco os membros (membro esticado gira no corpo em cadeia)
function feiPoses(lib) {
  const out = {};
  for (const k in lib) out[k] = ppFitLimbs(Object.assign({ pl: 0, pa: 0, aux: 0, nk: 0, cl: 0, ca: 0, ba: 0 }, lib[k]));
  return out;
}

// o que as espadas fazem com quem elas seguram: o lótus fecha, a gaiola crava em volta, a parede prende
Object.assign(GENERIC_ANIMS, {
  // suspenso no meio do lótus de lâminas: braços abertos, o corpo gira devagar
  feiLotusHeld: {
    k: [[0, { hip: [0, -90], ln: -10, hd: -16, hF: [44, -30], hB: [-42, -28], fF: [14, -8], fB: [-16, -4] }],
      [14, { hip: [0, -92], ln: -4, hd: -8, hF: [50, -16], hB: [-48, -40], fF: [20, -14], fB: [-12, 0] }, 'sine'],
      [28, { hip: [0, -90], ln: -14, hd: -20, hF: [38, -42], hB: [-36, -18], fF: [10, -4], fB: [-20, -8] }, 'sine'],
      [42, { hip: [0, -90], ln: -10, hd: -16, hF: [44, -30], hB: [-42, -28], fF: [14, -8], fB: [-16, -4] }, 'sine']],
    blend: 3,
  },
  // engaiolado: espadas cravadas em volta das canelas; o corpo tenta e não sai
  feiCaged: {
    k: [[0, { hip: [-2, -80], ln: 14, hd: 10, hF: [26, 6], hB: [-20, 10], fF: [16, 0], fB: [-16, 0] }],
      [6, { hip: [4, -78], ln: 22, hd: 16, hF: [34, 18], hB: [-28, 2], fF: [16, 0], fB: [-16, 0] }, 'sine'],
      [14, { hip: [-4, -82], ln: 6, hd: 4, hF: [20, -6], hB: [-24, 20], fF: [16, 0], fB: [-16, 0] }, 'sine'],
      [22, { hip: [0, -80], ln: 16, hd: 12, hF: [30, 10], hB: [-22, 8], fF: [16, 0], fB: [-16, 0] }, 'sine']],
    blend: 2,
  },
  // pregado na parede pelas espadas: braços abertos, cabeça caída
  feiPinned: {
    k: [[0, { hip: [0, -96], ln: -18, hd: 22, hF: [40, -40], hB: [-40, -44], fF: [10, -6], fB: [-12, -2] }],
      [20, { hip: [0, -94], ln: -14, hd: 28, hF: [42, -36], hB: [-38, -40], fF: [12, -4], fB: [-10, 0] }, 'sine']],
    blend: 3,
  },
});

CHAR_DEFS.jian = {
  id: 'jian',
  name: 'Cultivadora das Espadas Voadoras',
  short: 'A CULTIVADORA',
  glyph: '劍',
  engine: 4,
  desc: 'Formação: cinco espadas jian orbitam em volta dela. Os especiais as enviam (uma, em leque, em linha) e elas cravam no chão ou na parede; voltam sozinhas depois de um tempo, ou ela chama de volta (↓ + pesado), e a volta acerta quem estiver no caminho. O Círculo gasta espadas para rebater. Sem espadas ela é frágil de perto; com as cinco, tem o golpe mais forte.',
  stats: {
    hp: 910, walkF: 270, walkB: 236, run: 660,
    dashV: 1080, dashF: 15, dashInv: [2, 9], bdashV: 960, bdashF: 18, bdashInv: [1, 11],
    jumpV: 1340, jump2V: 1080, jumpX: 360, airAccel: 2500, airMax: 390, jumpPre: 4,
    gravity: 3300, fallMax: 1540, maxJumps: 2, weight: 0.94,
    airDashes: 1, airDashV: 1020, airDashF: 14, airDashInv: [1, 6], wallJumpX: 640,
    // ↑ segurado na queda: pisa numa espada e desce planando
    glide: { g: 0.32, fall: 230 },
  },
  rig: { scale: 0.97, weapon: 'sigil', lw: 12, tw: 14, hr: 19 },
  look: {
    accent: '#3f8fd0', ghost: '#d8f0ff', tint: '#8fd0f0', glowRGB: '120,200,245',
    smear: 1, smearRGB: '96,176,232',
    // a saia de trás do hanfu (branca, longa, abre embaixo) e o painel azul da frente, que as pernas levantam
    cloth: [
      { type: 'waist', cols: 6, rows: 6, w: 50, len: 92, color: '#eef3fa', edge: '#24364c', line: 'rgba(60,96,140,0.32)', sheen: 'rgba(255,255,255,0.7)', tatter: 0.04, wind: 120, lift: 0.3, flare: 0.62, grav: 1500, seed: 23 },
      { type: 'strip', bone: ['hip', 'kF'], at: 0.06, cols: 3, rows: 5, w: 26, len: 74, color: '#7fc4ec', edge: '#1d3a5c', line: 'rgba(30,70,120,0.42)', sheen: 'rgba(230,248,255,0.6)', tatter: 0, wind: 110, lift: 0.26, flare: 0.36, grav: 1500, layer: 'front', seed: 7 },
    ],
    skin: { base: '#f3dccb', shade: '#d9b39c', hi: '#fff1e6', line: '#3b2318', blush: '#ef9d93', lip: '#c2384a', mark: '#d8263a' },
    robe: null,
    // inner: branco; outer: azul-celeste; deep: o azul da faixa e dos debruns; gold: o fio
    han: { inner: '#f7f9fd', innerShade: '#d6e0ee', outer: '#7cc0ec', outerShade: '#4b8fc9', outerHi: '#d4f0ff', deep: '#24508e', deepHi: '#4f86c8', edge: '#1c2c42', gold: '#e2bd62', pants: '#eef2f8', boot: '#2d5c96', bootHi: '#6fa6dc' },
    hair: { base: '#151826', hi: '#3c4b74', line: '#05060c', jade: '#5fc2a6', jadeHi: '#bff2e0', jadeDark: '#1f7a66', pin: '#e4cf8a', ribbon: '#9fd8f6', ribbonDark: '#3d7fb8' },
    blade: { steel: '#eef4f8', edge: '#a9bccb', ridge: '#c4d3de', ink: '#14202e', guard: '#7fc8d8', guardDark: '#2e6f86', grip: '#26446e', gripHi: '#4c74a8', tassel: '#d0222e', tasselDark: '#7c0d16', qi: '#a8e2ff' },
  },
  poses: feiPoses({
    // guarda de cultivadora: ereta, de lado, a mão de trás escondida nas costas, a da frente em dedo-espada na altura do peito
    ready: { hip: [-2, -86], ln: 2, hd: 2, hF: [38, -8], hB: [-16, 34], fF: [24, 0], fB: [-26, 0], aux: 1, nk: 3 },
    guard: { hip: [-8, -80], ln: 6, hd: 6, hF: [34, -24], hB: [28, -4], fF: [30, 0], fB: [-32, 0], aux: 1, nk: 1 },
    run: { hip: [12, -80], ln: 30, hd: -10, hF: [-30, 14], hB: [-46, 2], fF: [20, 0], fB: [-20, 0], aux: 1, nk: 1 },
    // ---- locomoção ----
    feiCrouch: { hip: [-2, -56], ln: 18, hd: 4, hF: [32, 22], hB: [-16, 26], fF: [32, 0], fB: [-30, 0], aux: 1, nk: 3 },
    feiRise: { hip: [0, -96], ln: -6, hd: -10, hF: [30, -30], hB: [-30, -10], fF: [18, -34], fB: [-8, -16], aux: 1, nk: 1 },
    feiFall: { hip: [0, -92], ln: 4, hd: 2, hF: [36, -14], hB: [-30, -20], fF: [18, -14], fB: [-14, -4], aux: 1, nk: 1 },
    feiTuck: { hip: [0, -88], ln: 24, hd: 10, hF: [28, 16], hB: [16, 18], fF: [22, -46], fB: [4, -40], aux: 1, nk: 1 },
    feiLand: { hip: [-4, -56], ln: 20, hd: 6, hF: [40, 22], hB: [-28, 14], fF: [36, 0], fB: [-40, 0], aux: 1, nk: 1 },
    feiDash: { hip: [14, -66], ln: 34, hd: -12, hF: [-34, 16], hB: [-50, 4], fF: [50, -4], fB: [-46, -8], aux: 1, nk: 1 },
    feiHop: { hip: [-10, -90], ln: -14, hd: 6, hF: [36, -6], hB: [-24, 10], fF: [26, -16], fB: [-22, -24], aux: 1, nk: 3 },
    feiAirDash: { hip: [0, -88], ln: 34, hd: -10, hF: [-30, 14], hB: [-46, 4], fF: [24, -34], fB: [-46, -18], aux: 1, nk: 1 },
    feiWall: { hip: [-14, -74], ln: -10, hd: 8, hF: [30, 4], hB: [-34, -28], fF: [12, -34], fB: [-34, -8], aux: 1 },
    feiWallKick: { hip: [8, -86], ln: 30, hd: -12, hF: [-28, 14], hB: [-44, 4], fF: [16, -44], fB: [-44, -10], aux: 1 },
    // planando de pé numa espada: corpo ereto, mangas abertas
    feiGlide: { hip: [0, -98], ln: 4, hd: -2, hF: [40, -12], hB: [-36, -6], fF: [16, -10], fB: [-16, -10], aux: 1, nk: 0, cl: 1, ca: 4 },
    // ---- cenas ----
    // entrada: desce do alto de pé numa espada, desce, pisa no chão e saúda (punho na palma)
    feiDescend: { hip: [0, -300], ln: 0, hd: -6, hF: [36, -20], hB: [-18, 30], fF: [14, -212], fB: [-14, -212], aux: 1, nk: 3, cl: 1, ca: 0 },
    feiStepOff: { hip: [4, -84], ln: 8, hd: 4, hF: [40, -2], hB: [-18, 32], fF: [26, 0], fB: [-22, -14], aux: 1, nk: 3 },
    feiSalute: { hip: [0, -86], ln: 10, hd: 12, hF: [22, -16], hB: [22, -12], fF: [16, 0], fB: [-16, 0], aux: 0, nk: 0 },
    // vitória: dedo-espada na testa, as espadas abrem em leque atrás dela; depois vira de lado, mão nas costas
    feiHaloUp: { hip: [0, -88], ln: -4, hd: -8, hF: [10, -58], hB: [-18, 34], fF: [16, 0], fB: [-18, 0], aux: 1, nk: 3, glow: 0.8 },
    feiHaloHold: { hip: [2, -88], ln: -2, hd: -14, hF: [16, -48], hB: [-16, 34], fF: [16, 0], fB: [-18, 0], aux: 1, nk: 3, glow: 1 },
    feiTurnAway: { hip: [-2, -88], ln: 2, hd: 8, hF: [30, 4], hB: [-14, 34], fF: [18, 0], fB: [-16, 0], aux: 1, nk: 3 },
  }),
  anims: {
    prejump: { k: [[0, 'ready'], [4, 'feiCrouch', 'o']], blend: 2 },
    jump: { k: [[0, 'feiCrouch'], [4, 'feiRise', 'o'], [20, 'feiFall', 'sine']], blend: 1 },
    jumpB: { k: [[0, 'feiCrouch'], [4, { p: 'feiRise', ln: -14 }, 'o'], [20, 'feiFall', 'sine']], blend: 1 },
    fall: { k: [[0, 'feiFall'], [14, { p: 'feiFall', hd: 6, fB: [-18, -4] }, 'sine']], blend: 5 },
    jump2: { k: [[0, { p: 'feiTuck', rot: 0, gh: 0.4 }], [4, { p: 'feiTuck', rot: 120 }, 'i2'], [12, { p: 'feiTuck', rot: 330 }, 'o2'], [19, { p: 'feiFall', rot: 360, gh: 0 }, 'sine']], blend: 1 },
    jump2b: { k: [[0, { p: 'feiTuck', rot: 0, gh: 0.4 }], [4, { p: 'feiTuck', rot: -120 }, 'i2'], [12, { p: 'feiTuck', rot: -330 }, 'o2'], [19, { p: 'feiFall', rot: -360, gh: 0 }, 'sine']], blend: 1 },
    land: { k: [[0, { p: 'feiLand', sq: 0.9 }], [4, { p: 'feiLand', sq: 1 }, 'o'], [13, 'ready', 'sine']], blend: 1 },
    dash: { k: [[0, 'ready'], [2, { p: 'feiDash', gh: 0.9 }, 'o'], [11, { p: 'feiDash', gh: 0.7 }], [16, { p: 'ready', gh: 0 }, 'sine']], blend: 1 },
    backdash: { k: [[0, 'ready'], [3, { p: 'feiHop', gh: 0.8 }, 'o'], [12, { p: 'feiHop', gh: 0.4 }], [18, { p: 'ready', gh: 0 }, 'sine']], blend: 2 },
    airdash: { k: [[0, { p: 'feiAirDash', gh: 1 }], [3, { p: 'feiAirDash', gh: 1 }, 'o'], [11, { p: 'feiAirDash', gh: 0.6 }], [16, { p: 'feiFall', gh: 0 }, 'sine']], blend: 1 },
    wallSlide: { k: [[0, { p: 'feiWall', sq: 0.94 }], [4, { p: 'feiWall', sq: 1 }, 'o'], [30, { p: 'feiWall', hd: 12 }, 'sine']], blend: 2 },
    wallJump: { k: [[0, 'feiWall'], [2, 'feiWallKick', 'snap'], [7, { p: 'feiTuck', rot: -130 }, 'o'], [14, { p: 'feiTuck', rot: -320 }], [20, { p: 'feiFall', rot: -360 }, 'sine']], blend: 1 },
    brake: { k: [[0, { p: 'skid', hF: [36, 8], hB: [-30, 8], aux: 1, nk: 1 }], [7, {}], [12, 'ready', 'sine']], blend: 3 },
    glide: { k: [[0, 'feiGlide'], [20, { p: 'feiGlide', hip: [0, -100], hF: [44, -18], ca: -2 }, 'sine'], [40, { p: 'feiGlide', ca: 6 }, 'sine']], blend: 3, loop: true },
    // entrada: desce do céu numa espada, pisa no chão, a espada volta para a órbita, saúda
    intro: {
      k: [
        [0, 'feiDescend'], [40, { p: 'feiDescend', hip: [0, -170], fF: [14, -82], fB: [-14, -82] }, 'o'], [62, { p: 'feiDescend', hip: [0, -102], fF: [14, -14], fB: [-14, -14] }, 'sine'],
        [72, 'feiStepOff', 'o'], [92, 'feiSalute', 'o'], [118, { p: 'feiSalute', hd: 18, ln: 14 }, 'sine'], [146, 'ready', 'sine'],
      ],
      blend: 1,
    },
    // vitória: o leque das espadas abre atrás dela, depois vira o rosto, mão nas costas
    victory: {
      k: [[0, 'ready'], [18, 'feiHaloUp', 'o'], [50, 'feiHaloHold', 'sine'], [86, 'feiTurnAway', 'o'], [150, { p: 'feiTurnAway', hd: 4 }, 'sine']],
      blend: 3,
    },
  },
};

// respiração de cultivadora: quase imóvel, o quadril sobe e desce como quem medita, a mão da frente desenha um círculo
CHAR_DEFS.jian.look.idleFn = (out, t) => {
  out[PX['hip.1']] += Math.sin(t * 1.4) * 1.4;
  out[PX['hip.0']] += Math.sin(t * 0.7) * 1.2;
  out[PX['hF.1']] += Math.sin(t * 1.1) * 3;
  out[PX['hF.0']] += Math.cos(t * 1.1) * 2.4;
  out[PX.hd] += Math.sin(t * 0.6) * 1.6;
  out[PX.ln] += Math.sin(t * 1.4 + 0.5) * 1.1;
};
