// 24. Faísca — MOTOR 4.0 (Kairos). A lutadora mais rápida do elenco: patinadora de rua de quatro rodas. Patins de verdade
// (as rodas giram com a velocidade real e soltam faísca), joelheiras e cotoveleiras, jaqueta curta aberta de pano físico,
// capacete aberto com adesivos, fones, tranças curtas e um lenço muito longo que desenha a velocidade atrás dela.
// A velocidade dela é mecânica, de roda no chão: nada de ninja, nada de relâmpago. Por isso não existe pose parada de luta:
// a pose base é a de quem está deslizando, baixa e inclinada. A física dos patins e o Embalo estão em moves/spark.js.
'use strict';

// toda pose dobra um pouco os membros (membro esticado gira no corpo em cadeia)
function fscPoses(lib) {
  const out = {};
  for (const k in lib) out[k] = ppFitLimbs(Object.assign({}, lib[k]));
  return out;
}

// quem é pego pelo supremo fica parado no meio do susto, com o tempo quase parado à volta
Object.assign(GENERIC_ANIMS, {
  fscFrozen: {
    k: [[0, { hip: [-6, -82], ln: -12, hd: -10, hF: [34, -14], hB: [-30, 6], fF: [24, 0], fB: [-26, 0] }],
      [40, { hip: [-7, -81], ln: -13, hd: -11, hF: [35, -15], hB: [-31, 7], fF: [24, 0], fB: [-26, 0] }, 'sine'],
      [200, { hip: [-8, -80], ln: -14, hd: -12, hF: [36, -16], hB: [-32, 8], fF: [24, 0], fB: [-26, 0] }, 'sine']],
    blend: 3,
  },
});

CHAR_DEFS.spark = {
  id: 'spark',
  name: 'Faísca',
  short: 'FAÍSCA',
  glyph: '疾',
  engine: 4,
  desc: 'Patinadora de rua, a mais rápida do elenco: tem inércia de verdade. Acelera aos poucos, desliza, derrapa, sobe a parede e volta. O EMBALO cresce com velocidade e variedade, e cai ao parar, repetir golpe ou apanhar. Parada e encurralada, ela é fraca.',
  stats: {
    hp: 900, walkF: 300, walkB: 240, run: 760,
    dashV: 980, dashF: 12, dashInv: [2, 7], bdashV: 820, bdashF: 15, bdashInv: [1, 8],
    jumpV: 1340, jump2V: 1060, jumpX: 420, airAccel: 2400, airMax: 480, jumpPre: 3,
    gravity: 3350, fallMax: 1560, maxJumps: 2, weight: 0.92,
    airDashes: 1, airDashV: 1040, airDashF: 12, airDashInv: [1, 5], wallJumpX: 720,
  },
  rig: { scale: 0.97, weapon: null, lw: 13, tw: 15, hr: 20 },
  look: {
    accent: '#d9561b', ghost: '#ffc58a', tint: '#d9561b', glowRGB: '255,134,48',
    smear: 0.8, smearRGB: '255,140,56',
    // a jaqueta curta aberta: as costas e a barra da frente, pano leve que esvoaça com qualquer aceleração
    cloth: [
      { type: 'cape', cols: 4, rows: 5, w: 34, len: 62, back: 8, color: '#b84412', edge: '#17110f', line: 'rgba(30,12,4,0.42)', sheen: 'rgba(255,190,130,0.34)', tatter: 0, wind: 420, lift: 0.5, flare: 0.5, grav: 1250, seed: 41 },
      { type: 'strip', bone: ['hip', 'kF'], at: 0.02, cols: 3, rows: 3, w: 22, len: 30, color: '#d9561b', edge: '#17110f', line: 'rgba(30,12,4,0.42)', tatter: 0, wind: 300, lift: 0.5, flare: 0.3, grav: 1300, layer: 'front', seed: 17 },
    ],
    jacket: { base: '#d9561b', shade: '#a53c0f', dark: '#6e2708', hi: '#f58a3e', stripe: '#1fb7b0', edge: '#17110f' },
    top: { base: '#22252b', fold: '#101216', mark: '#1fb7b0' },
    legs: { base: '#1b1d22', fold: '#0d0e11', hi: '#34373f', sock: '#ece6d6', sockBand: '#d9561b' },
    pad: { base: '#1fb7b0', shade: '#127c78', hi: '#8bf0e7', edge: '#0b1415', strap: '#0d0e11' },
    boot: { base: '#ece6d6', shade: '#b4ad9b', sole: '#1fb7b0', lace: '#d9561b', edge: '#17110f', plate: '#3a3d45', stop: '#d9561b' },
    wheel: { base: '#ffb02e', hub: '#f6f1e2', edge: '#17110f', dark: '#c6661a' },
    helmet: { base: '#d9561b', shade: '#9e390d', hi: '#ffa564', vent: '#17110f', edge: '#17110f', strap: '#17110f' },
    skin: { base: '#c98a5e', shade: '#96603c', line: '#2a160c' },
    hair: { base: '#2a1a14', hi: '#6a3d24', band: '#1fb7b0', bead: '#ffb02e' },
    scarf: { base: '#1fb7b0', shade: '#127c78', edge: '#0b1415', tip: '#d9561b', hi: '#8bf0e7' },
    phones: { base: '#1fb7b0', dark: '#0b1415', cord: '#17110f', hi: '#8bf0e7' },
  },
  poses: fscPoses({
    // a pose base: deslizando, baixa, um patim à frente do outro, braços soltos para o equilíbrio. Nunca é guarda de luta
    ready: { hip: [-6, -60], ln: 26, hd: -14, hF: [26, 26], hB: [-30, 18], fF: [38, 0], fB: [-36, 0] },
    // bloqueio: encolhe atrás das cotoveleiras, os patins em cunha
    guard: { hip: [-10, -60], ln: 14, hd: 6, hF: [34, -18], hB: [28, -6], fF: [36, 0], fB: [-40, 0] },
    run: { hip: [10, -60], ln: 34, hd: -22, hF: [-18, 26], hB: [-34, 14], fF: [40, 0], fB: [-44, -2] },
    // ---- patins: as poses que a vista mistura pela velocidade real ----
    fscGlide: { hip: [2, -66], ln: 26, hd: -14, hF: [22, 26], hB: [-30, 18], fF: [40, 0], fB: [-42, 0] },
    fscTuck: { hip: [10, -56], ln: 42, hd: -30, hF: [-22, 22], hB: [-38, 8], fF: [46, 0], fB: [-52, -2] },
    fscPushA: { hip: [6, -64], ln: 30, hd: -18, hF: [10, 28], hB: [-28, 12], fF: [38, 0], fB: [-66, -14] },
    fscPushB: { hip: [6, -64], ln: 30, hd: -18, hF: [-28, 12], hB: [14, 26], fF: [-64, -12], fB: [40, 0] },
    fscSkidF: { hip: [-22, -52], ln: -22, hd: 12, hF: [26, -2], hB: [-44, -18], fF: [40, 0], fB: [-30, 0] },
    fscReverse: { hip: [-2, -64], ln: 8, hd: -4, hF: [22, 22], hB: [-32, 14], fF: [28, 0], fB: [-44, 0] },
    fscStop: { hip: [-12, -60], ln: -2, hd: 2, hF: [36, 12], hB: [-36, 8], fF: [58, -6], fB: [-26, 0] },
    // ---- ar e parede ----
    fscCrouch: { hip: [-2, -46], ln: 30, hd: -12, hF: [26, 34], hB: [-14, 38], fF: [30, 0], fB: [-34, 0] },
    fscRise: { hip: [0, -86], ln: 6, hd: -10, hF: [34, -12], hB: [-32, 2], fF: [30, -38], fB: [-14, -26] },
    fscFall: { hip: [0, -84], ln: 14, hd: 2, hF: [36, 4], hB: [-34, 6], fF: [26, -14], fB: [-22, -6] },
    fscTuckAir: { hip: [0, -84], ln: 32, hd: 12, hF: [28, 24], hB: [12, 28], fF: [28, -50], fB: [4, -42] },
    fscGrab: { hip: [0, -84], ln: 24, hd: 8, hF: [40, 44], hB: [-34, -10], fF: [34, -40], fB: [-16, -30] },
    fscLand: { hip: [-6, -42], ln: 34, hd: -12, hF: [30, 34], hB: [-26, 26], fF: [40, 0], fB: [-44, 0] },
    fscWall: { hip: [-10, -72], ln: -8, hd: 6, hF: [28, 2], hB: [-36, -26], fF: [14, -30], fB: [-30, -6] },
    fscWallKick: { hip: [10, -84], ln: 30, hd: -10, hF: [-26, 16], hB: [-44, 4], fF: [20, -42], fB: [-46, -8] },
    fscDash: { hip: [16, -56], ln: 42, hd: -28, hF: [-20, 24], hB: [-44, 8], fF: [52, 0], fB: [-70, -16] },
    fscBackFlick: { hip: [-16, -64], ln: -14, hd: 6, hF: [38, 8], hB: [-36, 8], fF: [30, 0], fB: [-44, -4] },
    fscAirDash: { hip: [0, -86], ln: 38, hd: -14, hF: [-24, 12], hB: [-42, 2], fF: [24, -38], fB: [-44, -22] },
    // meia-lua: o quadril fica fixo na âncora e o `rot` deita o corpo inteiro contra a curva da parede
    fscPipeBody: { hip: [0, -62], ln: 22, hd: -14, hF: [24, 18], hB: [-34, -6], fF: [22, 0], fB: [-26, 0] },
    // ---- cenas ----
    fscAdjust: { hip: [-4, -74], ln: 8, hd: 8, hF: [24, -48], hB: [-16, 22], fF: [24, 0], fB: [-28, 0] },
    fscPhones: { hip: [-4, -76], ln: 4, hd: -10, hF: [8, -50], hB: [-14, 26], fF: [20, 0], fB: [-26, 0] },
    fscFist: { hip: [-2, -80], ln: -6, hd: -18, hF: [24, -66], hB: [-22, 28], fF: [22, 0], fB: [-30, -6] },
    fscBow: { hip: [-2, -62], ln: 38, hd: 18, hF: [34, 34], hB: [-44, -12], fF: [36, 0], fB: [-44, 0] },
    fscToeSpin: { hip: [0, -78], ln: 4, hd: -6, hF: [28, -18], hB: [-30, -16], fF: [6, -30], fB: [-6, 0] },
  }),
  anims: {
    prejump: { k: [[0, 'ready'], [3, 'fscCrouch', 'o']], blend: 2 },
    jump: { k: [[0, 'fscCrouch'], [4, { p: 'fscRise', gh: 0.3 }, 'o'], [20, { p: 'fscFall', gh: 0 }, 'sine']], blend: 1 },
    jumpB: { k: [[0, 'fscCrouch'], [4, { p: 'fscRise', ln: -12 }, 'o'], [20, 'fscFall', 'sine']], blend: 1 },
    fall: { k: [[0, 'fscFall'], [16, { p: 'fscFall', hF: [38, -2], hB: [-36, -2] }, 'sine']], blend: 5 },
    // pulo duplo: um 360 agarrando o patim
    jump2: { k: [[0, { p: 'fscTuckAir', rot: 0, gh: 0.5 }], [4, { p: 'fscGrab', rot: 110 }, 'i2'], [12, { p: 'fscGrab', rot: 310 }, 'o2'], [19, { p: 'fscFall', rot: 360, gh: 0 }, 'sine']], blend: 1 },
    jump2b: { k: [[0, { p: 'fscTuckAir', rot: 0, gh: 0.5 }], [4, { p: 'fscGrab', rot: -110 }, 'i2'], [12, { p: 'fscGrab', rot: -310 }, 'o2'], [19, { p: 'fscFall', rot: -360, gh: 0 }, 'sine']], blend: 1 },
    land: { k: [[0, { p: 'fscLand', sq: 0.92 }], [3, { p: 'fscLand', sq: 1 }, 'o'], [10, 'fscGlide', 'sine']], blend: 1 },
    dash: { k: [[0, 'ready'], [2, { p: 'fscDash', gh: 0.8 }, 'o'], [9, { p: 'fscDash', gh: 0.5 }], [13, { p: 'fscTuck', gh: 0 }, 'sine']], blend: 1 },
    backdash: { k: [[0, 'ready'], [3, { p: 'fscBackFlick', gh: 0.6 }, 'o'], [11, { p: 'fscBackFlick', gh: 0.3 }], [16, { p: 'ready', gh: 0 }, 'sine']], blend: 2 },
    airdash: { k: [[0, { p: 'fscAirDash', gh: 1 }], [3, { p: 'fscAirDash', gh: 1 }, 'o'], [9, { p: 'fscAirDash', gh: 0.6 }], [13, { p: 'fscFall', gh: 0 }, 'sine']], blend: 1 },
    wallSlide: { k: [[0, { p: 'fscWall', sq: 0.94 }], [4, { p: 'fscWall', sq: 1 }, 'o'], [30, { p: 'fscWall', hd: 10 }, 'sine']], blend: 2 },
    wallJump: { k: [[0, 'fscWall'], [2, 'fscWallKick', 'snap'], [7, { p: 'fscTuckAir', rot: -130 }, 'o'], [14, { p: 'fscGrab', rot: -320 }], [20, { p: 'fscFall', rot: -360 }, 'sine']], blend: 1 },
    brake: { k: [[0, 'fscGlide'], [8, 'fscGlide'], [12, 'ready', 'sine']], blend: 3 },
    // o quadro desta animação é o ângulo da curva (a simulação escolhe): 0 a 90 sobe, 100 a 190 desce do outro lado do corpo
    fscPipe: {
      k: [
        [0, { p: 'fscPipeBody', rot: 0 }], [90, { p: 'fscPipeBody', rot: -90, ln: 26 }, 'l'], [94, { p: 'fscGrab', rot: -40, gh: 0.5 }, 'l'], [97, { p: 'fscGrab', rot: 40, gh: 0.5 }, 'l'],
        [100, { p: 'fscPipeBody', rot: 90, ln: 30, gh: 0.2 }, 'l'], [190, { p: 'fscPipeBody', rot: 0, gh: 0.3 }, 'l'], [200, { p: 'fscTuck', rot: 0, gh: 0 }, 'l'],
      ],
      blend: 2,
    },
    // entrada: chega rodopiando no bico do patim, freia no toe-stop e ajeita o capacete
    intro: {
      k: [
        [0, { p: 'fscToeSpin', turn: 0 }], [16, { p: 'fscToeSpin', turn: 2 }, 'l'], [32, { p: 'fscToeSpin', turn: 4 }, 'l'], [46, { p: 'fscToeSpin', turn: 6 }, 'o'],
        [56, { p: 'fscStop', turn: 6 }, 'snap'], [76, { p: 'fscStop', turn: 6, hd: 0 }, 'sine'], [92, { p: 'fscAdjust', turn: 6 }, 'o'], [112, { p: 'fscAdjust', hd: 2, turn: 6 }, 'sine'], [130, { p: 'fscPhones', turn: 6 }, 'o'], [146, { p: 'ready', turn: 6 }, 'sine'],
      ],
      blend: 1,
    },
    // vitória: 360 no lugar, punho no alto e a reverência de quem fez a pista
    victory: {
      k: [
        [0, 'fscGlide'], [14, { p: 'fscToeSpin', turn: 2 }, 'i2'], [30, { p: 'fscToeSpin', turn: 4 }, 'o2'], [42, { p: 'fscFist', turn: 4 }, 'back'], [76, { p: 'fscFist', hF: [28, -70], turn: 4 }, 'sine'],
        [96, { p: 'fscBow', turn: 4 }, 'o'], [122, { p: 'fscBow', hd: 22, turn: 4 }, 'sine'], [150, { p: 'ready', turn: 4 }, 'sine'],
      ],
      blend: 3,
    },
  },
};
