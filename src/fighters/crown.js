// 21. Crown — MOTOR 4.0 (Kairos). Feiticeira contida: capuz fundo com o rosto em sombra, uma coroa partida de três pontas
// na testa do capuz e uma capa roxa enorme de pano físico. Não empunha nada: a arma do rig é `sigil`, o ponto da telecinese.
// `pl` (distância) e `pa` (ângulo) colocam a junta `sigil` a partir da mão da frente; `pl` 0 = nada conjurado. O parâmetro
// livre `aux` escolhe a forma da energia escura: 0 orbe, 1 tentáculo, 2 asa cortante, 3 mão de sombra e 4 a ave que sai dela.
// Leves e pesados são da telecinese; chutes são do corpo, com a capa estalando junto.
// A mecânica (Contenção, a alma que escapa, destroços do chão) está em moves/crown.js e o desenho em draw-crown.js.
'use strict';

// toda pose declara a energia (nenhuma, a não ser que a pose a estique) e dobra um pouco os membros: no corpo em cadeia,
// membro totalmente esticado fica sem lado definido e gira
function crwPoses(lib) {
  const out = {};
  for (const k in lib) out[k] = ppFitLimbs(Object.assign({ pl: 0, pa: 0, aux: 0 }, lib[k]));
  return out;
}

// quem está preso na telecinese: suspenso, o peito puxado para cima, braços e pernas soltos embaixo
Object.assign(GENERIC_ANIMS, {
  crwHeld: {
    k: [[0, { hip: [0, -86], ln: -14, hd: -22, hF: [18, 12], hB: [-18, 14], fF: [10, -8], fB: [-12, -2] }],
      [7, { hip: [0, -90], ln: -18, hd: -28, hF: [26, 2], hB: [-26, 6], fF: [8, -14], fB: [-12, -5] }, 'o'],
      [34, { hip: [0, -90], ln: -10, hd: -18, hF: [14, 20], hB: [-14, 22], fF: [6, -6], fB: [-10, 0] }, 'sine']],
    blend: 1,
  },
});

CHAR_DEFS.crown = {
  id: 'crown',
  name: 'Crown',
  short: 'CROWN',
  glyph: '冠',
  engine: 4,
  desc: 'Feiticeira contida de energia sombria. Apanhar e bater enche a Contenção e amplia a telecinese; se transbordar, a alma escapa em forma de ave e caça sozinha, mas ela fica vazia até a ave voltar. ↓ + especial recolhe a emoção e puxa os destroços do chão.',
  stats: {
    hp: 855, walkF: 262, walkB: 226, run: 640,
    dashV: 1040, dashF: 15, dashInv: [2, 10], bdashV: 960, bdashF: 18, bdashInv: [1, 12],
    jumpV: 1320, jump2V: 1120, jumpX: 340, airAccel: 2600, airMax: 370, jumpPre: 4,
    gravity: 3100, fallMax: 1460, maxJumps: 2, weight: 0.94,
    airDashes: 1, airDashV: 1020, airDashF: 14, airDashInv: [1, 7], wallJumpX: 620,
    glide: { g: 0.3, fall: 210 },
  },
  rig: { scale: 0.98, weapon: 'sigil', lw: 11, tw: 13, hr: 19 },
  look: {
    accent: '#8a4be0', ghost: '#d6c2ff', tint: '#3a1a6a', glowRGB: '170,110,255', smearRGB: '150,90,240',
    smear: 0.42, pumpArms: false,
    // paleta: roxo da capa, avesso, tecido do corpo, prata da coroa, pele cinza, energia escura
    purple: '#5a2aa8', purpleHi: '#8c58dc', purpleLo: '#32146e', lining: '#20103f', liningHi: '#3b2070',
    suit: '#1c1730', suitHi: '#3a2f5e', suitLo: '#0d0a18', silver: '#d9d4ea', silverLo: '#7c7696', stone: '#a06bff',
    skin: '#c7c0da', skinLo: '#8b84a4', void: '#07040e', eye: '#f3eaff', eyeHot: '#c79bff',
    ink: '#07030f', energy: '#190a30', energyHi: '#9a63ff', energyHot: '#efe3ff',
    // três camadas de pano físico. O sino e a abertura com a energia vêm de CrwRig (draw-crown.js)
    cloth: [
      { type: 'cape', cols: 7, rows: 13, w: 92, len: 170, color: '#32146e', edge: '#160838', line: 'rgba(10,4,26,0.5)', tatter: 0.1, flare: 0.6, wind: 90, lift: 0.34, grav: 1560, back: 9, seed: 31 },
      { type: 'cape', cols: 5, rows: 8, w: 78, len: 92, color: '#5a2aa8', edge: '#20103f', line: 'rgba(12,4,30,0.42)', tatter: 0.06, flare: 0.34, wind: 70, lift: 0.26, grav: 1500, back: 6, seed: 37 },
      { type: 'strip', bone: ['hip', 'neck'], at: 0.08, cols: 2, rows: 7, w: 15, len: 66, color: '#5a2aa8', edge: '#20103f', layer: 'front', tatter: 0.2, wind: 40, lift: 0.5, seed: 41 },
    ],
  },
  poses: crwPoses({
    // guarda: ereta e fechada, a mão da frente segura um orbe pequeno, a de trás dentro da capa
    ready: { hip: [-2, -86], ln: -2, hd: 3, hF: [36, -6], hB: [-16, 18], fF: [22, 0], fB: [-24, 0], pl: 16, pa: -64, aux: 0 },
    // bloqueio: as duas mãos adiante, a capa puxada na frente
    guard: { hip: [-8, -80], ln: -6, hd: 6, hF: [38, -30], hB: [26, -14], fF: [28, 0], fB: [-32, 0], pl: 26, pa: -6, aux: 0, glow: 0.4 },
    // correndo: baixa, sem balançar os braços, a capa toda para trás
    run: { hip: [8, -80], ln: 26, hd: -12, hF: [22, 16], hB: [-24, 22], fF: [20, 0], fB: [-20, 0] },
    // locomoção
    crwCrouch: { hip: [-4, -58], ln: 18, hd: 4, hF: [32, 10], hB: [6, 24], fF: [30, 0], fB: [-30, 0] },
    crwRiseAir: { hip: [0, -90], ln: -8, hd: -10, hF: [30, -30], hB: [-26, -8], fF: [14, -34], fB: [-12, -14] },
    crwFallAir: { hip: [0, -90], ln: 2, hd: 8, hF: [36, -10], hB: [-30, -6], fF: [12, -14], fB: [-12, -6] },
    // pulo duplo: a capa bate como uma asa
    crwFlap: { hip: [0, -92], ln: 6, hd: 10, hF: [44, 12], hB: [-44, 14], fF: [14, -40], fB: [-12, -20], glow: 0.8 },
    crwLand: { hip: [-4, -56], ln: 18, hd: 8, hF: [38, 8], hB: [-8, 28], fF: [36, 0], fB: [-34, 0] },
    // dash: corta o ar de corpo baixo, a capa como uma lâmina atrás
    crwDash: { hip: [14, -74], ln: 26, hd: -8, hF: [10, 20], hB: [-36, 14], fF: [20, -10], fB: [-36, -18], glow: 0.4 },
    crwHop: { hip: [-10, -84], ln: -14, hd: 6, hF: [44, -14], hB: [-12, 8], fF: [22, -12], fB: [-20, -20], pl: 28, pa: -4, aux: 0, glow: 0.4 },
    crwAirDash: { hip: [0, -86], ln: 24, hd: -10, hF: [10, 20], hB: [-40, 14], fF: [10, -28], fB: [-32, -22], glow: 0.4 },
    crwWall: { hip: [-14, -74], ln: -10, hd: 10, hF: [32, -12], hB: [-32, -26], fF: [12, -32], fB: [-30, -8] },
    crwWallKick: { hip: [8, -84], ln: 24, hd: -10, hF: [42, -12], hB: [-42, 2], fF: [16, -42], fB: [-40, -10] },
    crwTuck: { hip: [0, -86], ln: 20, hd: 12, hF: [22, 8], hB: [12, 20], fF: [18, -44], fB: [2, -38] },
    // levita descendo: a capa aberta segura o peso, as pernas juntas
    crwGlide: { hip: [0, -96], ln: 4, hd: 10, hF: [50, -18], hB: [-50, -18], fF: [8, -22], fB: [-8, -10], glow: 0.5 },
    // entrada: casulo de capa no chão; ela levanta devagar e abre tudo de uma vez
    crwCocoon: { hip: [-2, -44], ln: 30, hd: 16, hF: [18, 26], hB: [6, 26], fF: [22, 0], fB: [-26, 0] },
    crwRising: { hip: [-2, -78], ln: 6, hd: 16, hF: [20, -6], hB: [6, -2], fF: [14, 0], fB: [-16, 0] },
    crwOpen: { hip: [-2, -94], ln: -8, hd: -8, hF: [54, -28], hB: [-50, -24], fF: [10, -8], fB: [-10, -4], pl: 22, pa: -70, aux: 0, glow: 1 },
    crwOpenBird: { hip: [-2, -92], ln: -6, hd: -2, hF: [44, -40], hB: [-46, -20], fF: [12, -4], fB: [-12, -2], pl: 34, pa: -82, aux: 4, glow: 0.8 },
    // recolhida: as mãos juntas na frente do peito, a cabeça baixa
    crwStill: { hip: [-2, -88], ln: 2, hd: 14, hF: [16, 8], hB: [12, 12], fF: [10, 0], fB: [-12, 0] },
  }),
  anims: {
    prejump: { k: [[0, 'ready'], [3, 'crwCrouch', 'o']], blend: 2 },
    jump: { k: [[0, 'crwCrouch'], [4, 'crwRiseAir', 'o'], [20, 'crwFallAir', 'sine']], blend: 1 },
    jumpB: { k: [[0, 'crwCrouch'], [4, { p: 'crwRiseAir', ln: -16 }, 'o'], [20, 'crwFallAir', 'sine']], blend: 1 },
    fall: { k: [[0, 'crwFallAir'], [14, { p: 'crwFallAir', hd: 10, fB: [-16, -2] }, 'sine']], blend: 5 },
    glide: { k: [[0, 'crwGlide'], [20, { p: 'crwGlide', hip: [0, -99], hF: [52, -24], hB: [-52, -24], fF: [10, -26] }, 'sine'], [40, 'crwGlide', 'sine']], loop: true, blend: 6 },
    jump2: { k: [[0, { p: 'crwFlap', gh: 0.5 }], [3, { p: 'crwFlap', gh: 0.7, hF: [46, 22], hB: [-46, 22] }, 'o'], [12, { p: 'crwRiseAir', gh: 0.3 }, 'sine'], [22, 'crwFallAir', 'sine']], blend: 1 },
    jump2b: { k: [[0, { p: 'crwFlap', ln: -6, gh: 0.5 }], [3, { p: 'crwFlap', ln: -10, gh: 0.7 }, 'o'], [12, { p: 'crwRiseAir', ln: -14, gh: 0.3 }, 'sine'], [22, 'crwFallAir', 'sine']], blend: 1 },
    land: { k: [[0, { p: 'crwLand', sq: 0.92 }], [4, { p: 'crwLand', sq: 1 }, 'o'], [14, 'ready', 'sine']], blend: 1 },
    dash: { k: [[0, 'ready'], [2, { p: 'crwDash', gh: 1 }, 'o'], [11, { p: 'crwDash', gh: 0.8 }], [16, { p: 'ready', gh: 0 }, 'sine']], blend: 1 },
    backdash: { k: [[0, 'ready'], [3, { p: 'crwHop', gh: 0.9 }, 'o'], [12, { p: 'crwHop', gh: 0.4 }], [18, { p: 'ready', gh: 0 }, 'sine']], blend: 2 },
    airdash: { k: [[0, { p: 'crwAirDash', gh: 1 }], [3, { p: 'crwAirDash', gh: 1 }, 'o'], [11, { p: 'crwAirDash', gh: 0.6 }], [16, { p: 'crwFallAir', gh: 0 }, 'sine']], blend: 1 },
    wallSlide: { k: [[0, { p: 'crwWall', sq: 0.94 }], [4, { p: 'crwWall', sq: 1 }, 'o'], [30, { p: 'crwWall', hd: 14 }, 'sine']], blend: 2 },
    wallJump: { k: [[0, 'crwWall'], [2, 'crwWallKick', 'snap'], [7, { p: 'crwTuck', rot: -130 }, 'o'], [14, { p: 'crwTuck', rot: -320 }], [20, { p: 'crwFallAir', rot: -360 }, 'sine']], blend: 1 },
    brake: { k: [[0, { p: 'skid', hF: [40, -8], hB: [-20, 18], fF: [40, 0] }], [7, {}], [12, 'ready', 'sine']], blend: 3 },
    airRecover: { k: [[0, { p: 'crwTuck', rot: 0 }], [12, { p: 'crwTuck', rot: -360 }, 'o2'], [20, { p: 'crwFallAir', rot: -360 }, 'sine']], blend: 1 },
    // entrada: casulo de capa no chão, sobe devagar, a capa abre de uma vez e a ave sai e volta para ela
    intro: {
      k: [[0, 'crwCocoon'], [44, { p: 'crwCocoon', hd: 20 }, 'sine'], [78, 'crwRising', 'sine'], [92, { p: 'crwRising', hd: 10 }, 'sine'], [100, { p: 'crwOpen', gh: 0.6 }, 'snap'], [118, 'crwOpen'], [128, { p: 'crwOpenBird' }, 'o'], [146, { p: 'ready', glow: 0 }, 'sine']],
      blend: 2,
    },
    // vitória: levita de mãos juntas, a ave pousa no braço e ela baixa a cabeça
    victory: {
      k: [[0, 'ready'], [14, { p: 'crwOpen', glow: 0.6 }, 'o'], [40, { p: 'crwOpenBird', hip: [-2, -96] }, 'sine'], [80, { p: 'crwOpenBird', hip: [-2, -92], hd: 8 }, 'sine'], [110, { p: 'crwStill', hip: [-2, -92] }, 'sine'], [150, { p: 'crwStill', hip: [-2, -86], hd: 20 }, 'sine']],
      blend: 3,
    },
  },
};

// o passo dela é contido, quase deslizando: os braços ficam perto do corpo. Correndo, inclina e os braços não balançam
CHAR_DEFS.crown.look.gait = {
  walk: {
    fn(out, ph, dir) {
      const s = Math.sin(ph * TAU * 2), c = Math.cos(ph * TAU * 2);
      out[PX['hip.1']] -= Math.abs(s) * 1.8;
      out[PX.ln] += s * 1 + 2 * dir;
      out[PX['hF.0']] += c * 3 * dir; out[PX['hF.1']] += s * 2;
      out[PX['hB.0']] -= c * 2 * dir;
    },
  },
  run: {
    fn(out, ph) {
      const s = Math.sin(ph * TAU * 3), c = Math.cos(ph * TAU * 3);
      out[PX['hip.1']] -= Math.abs(s) * 3.4;
      out[PX.ln] += s * 1.4;
      out[PX['hF.0']] += c * 5; out[PX['hB.0']] -= c * 4;
    },
  },
};

// postura viva: respira devagar, a mão da frente desenha o ar e o orbe pulsa
CHAR_DEFS.crown.look.idleFn = (out, t) => {
  out[PX['hip.1']] += Math.sin(t * 1.3) * 1.8;
  out[PX.ln] += Math.sin(t * 0.8 + 0.5) * 1.1;
  out[PX['hF.0']] += Math.sin(t * 1.05) * 2.8;
  out[PX['hF.1']] += Math.sin(t * 1.6 + 0.8) * 2.6;
  out[PX['hB.1']] += Math.sin(t * 1.1 + 2) * 1.6;
  out[PX.hd] += Math.sin(t * 0.5) * 1.6;
  out[PX.glow] = Math.max(out[PX.glow], 0.14 + Math.sin(t * 1.3) * 0.06);
};
