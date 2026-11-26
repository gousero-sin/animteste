// 16. Mestre do Compasso — MOTOR 3.0. Um taikoísta atarracado de braços enormes que luta com duas baquetas
// (bachi) e carrega nas costas um arco de seis tamborzinhos. Tudo nele obedece a uma batida a 120 BPM: a
// frase que entra no tempo canta inteira mais forte, a que entra fora do tempo sai fraca (src/moves/drum.js).
// No rig a arma é `bachi`: a baqueta da frente vem de `sw` (fração de `swordLen`) e `swa` (0 à frente, −90
// para cima, 90 para baixo); a de trás vem de `bl` (comprimento) e `ba` (ângulo), e nos acertos chama `tip`.
// A guarda é a do taiko de verdade: pernas bem abertas, quadril baixo e as duas baquetas lá no alto.
// `aux` 1 = o arco desce para a frente do corpo (o golpe é no próprio tambor). Desenho em draw-drum.js.
'use strict';

// toda pose declara as duas baquetas e dobra um pouco os membros (ver ppFitLimbs em puppeteer.js)
function dcPoses(lib) {
  const out = {};
  for (const k in lib) out[k] = ppFitLimbs(Object.assign({ sw: 1, swa: -70, bl: 62, ba: -104, aux: 0 }, lib[k]));
  return out;
}

CHAR_DEFS.drum = {
  id: 'drum',
  name: 'Mestre do Compasso',
  short: 'COMPASSO',
  glyph: '鼓',
  engine: 3,
  desc: 'Motor 3.0: taikoísta de duas baquetas e um arco de tambores nas costas. Só a frase que entra na batida canta forte; no quarto nível do Compasso ele entra em Transe e o próprio corpo vira tambor.',
  stats: {
    hp: 1000, walkF: 248, walkB: 214, run: 600,
    dashV: 980, dashF: 15, dashInv: [2, 9], bdashV: 880, bdashF: 18, bdashInv: [1, 11],
    jumpV: 1300, jump2V: 1040, jumpX: 330, airAccel: 2400, airMax: 350, jumpPre: 4,
    gravity: 3400, fallMax: 1620, maxJumps: 2, weight: 1.06,
    airDashes: 1, airDashV: 960, airDashF: 14, airDashInv: [1, 6], wallJumpX: 610,
  },
  rig: { scale: 1, weapon: 'bachi', swordLen: 64, lw: 18, tw: 23, hr: 20 },
  look: {
    accent: '#e6ff4a', ghost: '#f5ffb8', tint: '#1c2350', glowRGB: '230,255,74',
    pumpArms: false,
    // rastro largo cor de lima: as baquetas riscam ondas sonoras
    smear: 1.05, smearRGB: '230,255,74',
    // paleta: pele bronzeada, índigo do happi, vermelhão laqueado do arco, latão, couro de tambor e pintura lima
    skin: '#a4683f', skinHi: '#d2935f', skinLo: '#6d4023', ink: '#14100c',
    indigo: '#1c2350', indigoHi: '#33408a', indigoLo: '#10143a', vermilion: '#c8402a', vermHi: '#ef6d4e', vermLo: '#7b2115',
    hide: '#f0e3c0', hideHi: '#fff7df', hideLo: '#c4ae7d', brass: '#c9a24a', brassHi: '#f5dd8e', brassLo: '#6e5320',
    lime: '#e6ff4a', limeRGB: '230,255,74', wood: '#7a4a24', woodHi: '#c88d4e', woodLo: '#3c2210', obi: '#c8402a', obiHi: '#ef6d4e', tabi: '#e9e4d3', tabiLo: '#a9a28c',
    hair: '#17120e',
    cloth: [
      // as duas pontas do hachimaki: longas e leves, sempre esvoaçando atrás da cabeça
      { type: 'strip', bone: ['neck', 'head'], at: 1, cols: 2, rows: 10, w: 9, len: 116, color: '#c8402a', edge: '#f5dd8e', line: 'rgba(0,0,0,0.32)', wind: 420, lift: 1.1, grav: 330, layer: 'back', seed: 31 },
      { type: 'strip', bone: ['neck', 'head'], at: 1, cols: 2, rows: 9, w: 8, len: 88, color: '#7b2115', edge: '#ef6d4e', line: 'rgba(0,0,0,0.32)', wind: 380, lift: 1.05, grav: 300, layer: 'back', seed: 53 },
      // a barra do happi: curta, de índigo, abre atrás da cintura
      { type: 'waist', cols: 4, rows: 7, w: 60, len: 70, color: '#1c2350', edge: '#f0e3c0', line: 'rgba(0,0,0,0.3)', sheen: 'rgba(120,140,255,0.16)', tatter: 0.02, flare: 0.3, wind: 120, lift: 0.25, grav: 980, layer: 'back', seed: 11 },
      // as duas pontas do obi, na frente: grossas e pesadas
      { type: 'strip', bone: ['hip', 'neck'], at: 0.1, cols: 2, rows: 7, w: 14, len: 64, color: '#c8402a', edge: '#f5dd8e', line: 'rgba(0,0,0,0.34)', wind: 170, lift: 0.3, grav: 880, layer: 'front', seed: 7 },
    ],
  },
  poses: dcPoses({
    // guarda do taiko: pernas abertas, quadril baixo, as duas baquetas lá no alto
    ready: { hip: [-4, -72], ln: 5, hd: -5, hF: [38, -40], hB: [-22, -44], fF: [42, 0], fB: [-44, 0], swa: -58, ba: -118 },
    // bloqueio: as baquetas cruzadas à frente do peito
    guard: { hip: [-8, -68], ln: 2, hd: 4, hF: [30, -26], hB: [32, -6], fF: [40, 0], fB: [-42, 0], swa: -118, ba: -58 },
    // correndo: curvado, as baquetas para trás, marcando o passo
    run: { hip: [6, -76], ln: 22, hd: -8, hF: [26, 16], hB: [-30, 14], fF: [18, 0], fB: [-18, 0], swa: 160, ba: 150 },
    // ---- locomoção ----
    dcCrouch: { hip: [-4, -50], ln: 22, hd: 2, hF: [34, 14], hB: [-8, 24], fF: [38, 0], fB: [-38, 0], swa: 40, ba: 90 },
    dcRise: { hip: [0, -92], ln: -4, hd: -10, hF: [34, -44], hB: [-24, -40], fF: [20, -30], fB: [-12, -12], swa: -70, ba: -110 },
    dcFall: { hip: [0, -90], ln: 4, hd: 6, hF: [40, -22], hB: [-30, -18], fF: [22, -12], fB: [-16, -4], swa: -30, ba: -150 },
    dcTuck: { hip: [0, -86], ln: 22, hd: 8, hF: [28, 10], hB: [12, 22], fF: [24, -46], fB: [2, -38], swa: 20, ba: 40 },
    dcLand: { hip: [-4, -52], ln: 24, hd: 6, hF: [40, 12], hB: [-30, 16], fF: [44, 0], fB: [-46, 0], swa: 30, ba: 170 },
    // dash: curvado, as duas baquetas à frente, o arco fica para trás
    dcDash: { hip: [14, -68], ln: 28, hd: -10, hF: [50, -8], hB: [-30, 8], fF: [44, -8], fB: [-46, -10], swa: -6, ba: 168 },
    dcHop: { hip: [-12, -80], ln: -14, hd: 6, hF: [36, -30], hB: [-12, -36], fF: [28, -14], fB: [-24, -20], swa: -50, ba: -100 },
    dcAirDash: { hip: [0, -86], ln: 28, hd: -10, hF: [50, -12], hB: [-38, 8], fF: [20, -28], fB: [-40, -18], swa: -8, ba: 170 },
    dcAirDashB: { hip: [0, -86], ln: -16, hd: 8, hF: [42, -28], hB: [-8, -30], fF: [30, -18], fB: [-8, -36], swa: -40, ba: -120 },
    dcWall: { hip: [-14, -72], ln: -10, hd: 8, hF: [34, -10], hB: [-32, -28], fF: [12, -34], fB: [-34, -8], swa: -20, ba: -130 },
    dcWallKick: { hip: [8, -84], ln: 26, hd: -12, hF: [44, -12], hB: [-42, 6], fF: [16, -44], fB: [-44, -10], swa: -10, ba: 170 },
    // entrada: de joelho, as baquetas pousadas; ergue-as e bate duas vezes
    dcKneel: { hip: [-4, -44], ln: 12, hd: 10, hF: [34, 26], hB: [8, 30], fF: [36, 0], fB: [-40, -2], swa: 20, ba: 30, sq: 1 },
    dcRaise: { hip: [-2, -80], ln: -6, hd: -18, hF: [24, -58], hB: [-20, -58], fF: [40, 0], fB: [-42, 0], swa: -74, ba: -106, glow: 0.7 },
    dcBeatDown: { hip: [2, -66], ln: 14, hd: 6, hF: [38, 8], hB: [12, 10], fF: [44, 0], fB: [-44, 0], swa: 62, ba: 74, glow: 0.8 },
    // vitória: as duas baquetas cruzadas em X sobre a cabeça, de pernas abertas
    dcVictoryX: { hip: [0, -78], ln: -4, hd: -16, hF: [10, -60], hB: [-8, -60], fF: [44, 0], fB: [-44, 0], swa: -118, ba: -62, glow: 1 },
    dcVictoryLow: { hip: [0, -68], ln: 8, hd: 8, hF: [40, 2], hB: [-34, 2], fF: [44, 0], fB: [-44, 0], swa: 70, ba: 110, glow: 0.4 },
  }),
  anims: {
    prejump: { k: [[0, 'ready'], [4, 'dcCrouch', 'o']], blend: 2 },
    jump: { k: [[0, 'dcCrouch'], [4, 'dcRise', 'o'], [20, 'dcFall', 'sine']], blend: 1 },
    jumpB: { k: [[0, 'dcCrouch'], [4, { p: 'dcRise', ln: -14 }, 'o'], [20, 'dcFall', 'sine']], blend: 1 },
    fall: { k: [[0, 'dcFall'], [14, { p: 'dcFall', hd: 8, fB: [-18, -4] }, 'sine']], blend: 5 },
    jump2: { k: [[0, { p: 'dcTuck', gh: 0.6 }], [3, { p: 'dcTuck', rot: -120, gh: 0.8 }, 'o'], [10, { p: 'dcTuck', rot: -300, gh: 0.4 }], [18, { p: 'dcFall', rot: -360, gh: 0 }, 'sine']], blend: 1 },
    jump2b: { k: [[0, { p: 'dcTuck', gh: 0.6 }], [3, { p: 'dcTuck', rot: 110, gh: 0.8 }, 'o'], [10, { p: 'dcTuck', rot: 280, gh: 0.4 }], [18, { p: 'dcFall', rot: 360, gh: 0 }, 'sine']], blend: 1 },
    land: { k: [[0, { p: 'dcLand', sq: 0.9 }], [4, { p: 'dcLand', sq: 1 }, 'o'], [14, 'ready', 'sine']], blend: 1 },
    dash: { k: [[0, 'ready'], [2, { p: 'dcDash', gh: 1 }, 'o'], [11, { p: 'dcDash', gh: 0.8 }], [16, { p: 'ready', gh: 0 }, 'sine']], blend: 1 },
    backdash: { k: [[0, 'ready'], [3, { p: 'dcHop', gh: 0.9 }, 'o'], [12, { p: 'dcHop', gh: 0.4 }], [18, { p: 'ready', gh: 0 }, 'sine']], blend: 2 },
    airdash: { k: [[0, { p: 'dcAirDash', gh: 1 }], [3, { p: 'dcAirDash', gh: 1 }, 'o'], [11, { p: 'dcAirDash', gh: 0.6 }], [16, { p: 'dcFall', gh: 0 }, 'sine']], blend: 1 },
    airdashB: { k: [[0, { p: 'dcAirDashB', gh: 0.9 }], [3, { p: 'dcAirDashB', gh: 0.9, ln: -22 }, 'o'], [11, { p: 'dcAirDashB', gh: 0.5 }], [16, { p: 'dcFall', gh: 0 }, 'sine']], blend: 2 },
    wallSlide: { k: [[0, { p: 'dcWall', sq: 0.94 }], [4, { p: 'dcWall', sq: 1 }, 'o'], [30, { p: 'dcWall', hd: 12 }, 'sine']], blend: 2 },
    wallJump: { k: [[0, 'dcWall'], [2, 'dcWallKick', 'snap'], [7, { p: 'dcTuck', rot: -130 }, 'o'], [14, { p: 'dcTuck', rot: -320 }], [20, { p: 'dcFall', rot: -360 }, 'sine']], blend: 1 },
    brake: { k: [[0, { p: 'skid', hF: [44, -22], hB: [-24, -8], fF: [42, 0], sw: 1, swa: -40, bl: 62, ba: -130 }], [7, {}], [12, 'ready', 'sine']], blend: 3 },
    airRecover: { k: [[0, { p: 'dcTuck', rot: 0 }], [12, { p: 'dcTuck', rot: -360 }, 'o2'], [20, { p: 'dcFall', rot: -360 }, 'sine']], blend: 1 },
    // entrada: de joelho, de cabeça baixa; levanta, ergue as baquetas e dá duas pancadas no ar que tremem o palco
    intro: {
      k: [[0, 'dcKneel'], [34, { p: 'dcKneel', hd: 6 }, 'sine'], [58, { p: 'dcRaise', gh: 0.2 }, 'o'], [78, { p: 'dcRaise', hd: -22 }, 'sine'],
        [86, { p: 'dcBeatDown', gh: 1 }, 'snap'], [98, { p: 'dcRaise', gh: 0 }, 'o'], [108, { p: 'dcBeatDown', gh: 1 }, 'snap'], [122, 'dcBeatDown'], [140, { p: 'ready', glow: 0 }, 'sine']],
      blend: 2,
    },
    // vitória: X sobre a cabeça, pancada, X de novo
    victory: {
      k: [[0, 'ready'], [10, { p: 'dcVictoryLow', gh: 0.5 }, 'o'], [20, { p: 'dcVictoryX', gh: 1 }, 'snap'], [50, { p: 'dcVictoryX', hd: -20 }, 'sine'], [58, { p: 'dcBeatDown', gh: 1 }, 'snap'], [70, { p: 'dcVictoryX', gh: 0.5 }, 'o'], [130, { p: 'dcVictoryX', hd: -22 }, 'sine']],
      blend: 3,
    },
  },
};

// postura viva: as baquetas e o peso do corpo marcam a batida (o relógio da simulação vem do aparelho)
CHAR_DEFS.drum.look.idleFn = (out, t, view) => {
  const rig = view && view.extra;
  const k = rig ? rig.beatK : 0, side = rig ? rig.beatSide : 1;
  out[PX['hip.1']] += Math.sin(t * 2.2) * 1.5 + k * 4;
  out[PX['hF.1']] += (side > 0 ? k * 9 : -k * 2) + Math.sin(t * 1.6) * 1.4;
  out[PX['hB.1']] += (side < 0 ? k * 9 : -k * 2) + Math.sin(t * 1.4 + 1) * 1.4;
  out[PX.swa] += side > 0 ? k * 26 : -k * 4;
  out[PX.ba] += side < 0 ? -k * 26 : k * 4;
  out[PX.hd] += Math.sin(t * 0.8) * 2 + k * 3;
  out[PX.glow] = Math.max(out[PX.glow], k * 0.35);
};
