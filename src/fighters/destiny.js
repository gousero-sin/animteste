// 21. Destiny, o Sacerdote do Ouro — MOTOR 4.0. Mago de elmo egípcio que cobre o rosto, capa longa de pano físico e ankhs por
// toda parte. Luta em duas formas. A Forma Dourada controla o palco e junta ankhs de ouro; o primeiro supremo pesa o
// coração e abre o Lado Vermelho, em que as magias bebem sangue: o dano dos feitiços vira vida e cada feitiço que acerta
// deixa um stack. Com os stacks cheios, o supremo de novo é a Fúria dos Deuses.
// No rig a arma é `sigil`: `pl` (distância) e `pa` (ângulo) colocam o ponto do feitiço em relação à mão da frente; `pl` 0 =
// nada conjurado. O parâmetro livre `aux` escolhe a forma: 0 ankh na palma, 1 serpente de areia, 2 ankh monumental
// (a clava dele), 3 disco de guarda, 4 lança de sol. O desenho está em draw-destiny.js e as mecânicas em moves/destiny.js.
'use strict';

// toda pose declara o feitiço e dobra um pouco os membros (membro esticado demais gira no corpo em cadeia)
function dtnPoses(lib) {
  const out = {};
  for (const k in lib) out[k] = ppFitLimbs(Object.assign({ pl: 0, pa: 0, aux: 0 }, lib[k]));
  return out;
}

// quem é seguro pelas ankhs: braços abertos, como pendurado numa cruz de ouro; quem é preso pela coluna: encolhido
Object.assign(GENERIC_ANIMS, {
  dtnHeld: {
    k: [[0, { hip: [0, -86], ln: -8, hd: -14, hF: [34, -24], hB: [-34, -22], fF: [10, -10], fB: [-10, -6] }],
      [6, { hip: [0, -90], ln: 4, hd: 18, hF: [46, -34], hB: [-46, -30], fF: [6, -14], fB: [-8, -8] }, 'o'],
      [40, { hip: [0, -90], ln: 8, hd: 24, hF: [44, -26], hB: [-44, -24], fF: [6, -10], fB: [-8, -6] }, 'sine']],
    blend: 1,
  },
  dtnPinned: {
    k: [[0, { hip: [-2, -72], ln: 12, hd: 10, hF: [18, 10], hB: [-18, 12], fF: [14, 0], fB: [-14, 0] }],
      [10, { hip: [-2, -78], ln: -6, hd: -12, hF: [14, -40], hB: [-14, -36], fF: [14, 0], fB: [-14, 0] }, 'o'],
      [22, { hip: [-2, -74], ln: 8, hd: 6, hF: [18, 6], hB: [-18, 8], fF: [14, 0], fB: [-14, 0] }, 'sine'],
      [40, { hip: [-2, -78], ln: -6, hd: -10, hF: [14, -34], hB: [-14, -30], fF: [14, 0], fB: [-14, 0] }, 'sine']],
    blend: 2,
  },
});

CHAR_DEFS.destiny = {
  id: 'destiny',
  name: 'Destiny',
  short: 'DESTINY',
  glyph: '☥',
  engine: 4,
  desc: 'Duas formas. Dourada: controla o palco e junta ankhs de ouro. Supremo: entra no Lado Vermelho, em que os feitiços curam com magia de sangue e somam stacks. Com os stacks cheios, supremo de novo: Fúria dos Deuses.',
  stats: {
    hp: 860, walkF: 268, walkB: 236, run: 640,
    dashV: 1040, dashF: 15, dashInv: [2, 8], bdashV: 940, bdashF: 18, bdashInv: [1, 10],
    jumpV: 1340, jump2V: 1120, jumpX: 345, airAccel: 2500, airMax: 375, jumpPre: 3,
    gravity: 3200, fallMax: 1520, maxJumps: 2, weight: 1,
    airDashes: 1, airDashV: 1000, airDashF: 14, airDashInv: [1, 6], wallJumpX: 640,
    glide: { g: 0.34, fall: 240 },
  },
  rig: { scale: 1.05, weapon: 'sigil', lw: 11, tw: 14, hr: 20 },
  look: {
    accent: '#f2c33a', ghost: '#ffe9a6', tint: '#5c3c06', glowRGB: '255,205,80', smearRGB: '255,216,110',
    smear: 0.5, pumpArms: false,
    // a capa é pano físico de verdade; a cor e o bordado trocam com a forma (o aparelho clona esta configuração)
    cloth: [
      { type: 'cape', cols: 7, rows: 13, w: 96, len: 168, color: '#d59a1e', edge: '#7a4c07', line: 'rgba(90,50,0,0.32)', sheen: 'rgba(255,238,170,0.5)', tatter: 0.06, flare: 0.82, wind: 60, lift: 0.3, grav: 1320, back: 9, layer: 'back', seed: 77 },
      { type: 'waist', cols: 4, rows: 6, w: 40, len: 62, color: '#f0e3c0', edge: '#c08a18', line: 'rgba(120,80,20,0.4)', tatter: 0.03, flare: 0.55, wind: 40, lift: 0.22, grav: 1500, layer: 'back', seed: 23 },
    ],
  },
  poses: dtnPoses({
    // guarda: ereto, a mão da frente erguida com a ankh acesa na palma e a de trás aberta para baixo
    ready: { hip: [-2, -90], ln: -3, hd: -3, hF: [46, -30], hB: [-40, 12], fF: [25, 0], fB: [-25, 0], pl: 26, pa: -86, aux: 0 },
    guard: { hip: [-8, -84], ln: -6, hd: 4, hF: [42, -32], hB: [30, -14], fF: [28, 0], fB: [-32, 0], pl: 36, pa: -6, aux: 3, glow: 0.4 },
    run: { hip: [8, -82], ln: 22, hd: -10, hF: [34, 2], hB: [-30, 22], fF: [20, 0], fB: [-20, 0], pl: 16, pa: -40, aux: 0 },
    // locomoção
    dtnCrouch: { hip: [-4, -60], ln: 18, hd: 4, hF: [36, 6], hB: [6, 24], fF: [30, 0], fB: [-30, 0] },
    dtnRiseAir: { hip: [0, -92], ln: -8, hd: -12, hF: [34, -44], hB: [-32, -16], fF: [14, -34], fB: [-14, -12] },
    dtnFallAir: { hip: [0, -90], ln: 2, hd: 6, hF: [40, -20], hB: [-36, -18], fF: [14, -16], fB: [-16, -6] },
    // segundo pulo: um degrau de luz em forma de ankh sob os pés
    dtnAnkhStep: { hip: [0, -92], ln: 6, hd: 6, hF: [40, 2], hB: [-40, 4], fF: [16, -34], fB: [-14, -18], glow: 0.7 },
    dtnLand: { hip: [-4, -58], ln: 18, hd: 6, hF: [40, 4], hB: [-14, 26], fF: [36, 0], fB: [-34, 0] },
    dtnDash: { hip: [14, -78], ln: 24, hd: -8, hF: [8, 22], hB: [-42, 14], fF: [24, -8], fB: [-34, -16], glow: 0.5 },
    dtnHop: { hip: [-10, -86], ln: -14, hd: 4, hF: [48, -18], hB: [-14, 8], fF: [24, -12], fB: [-22, -20], pl: 36, pa: -6, aux: 3, glow: 0.4 },
    dtnAirDash: { hip: [0, -88], ln: 22, hd: -10, hF: [10, 22], hB: [-46, 14], fF: [10, -26], fB: [-34, -20], glow: 0.5 },
    dtnAirDashB: { hip: [0, -88], ln: -18, hd: 8, hF: [46, -12], hB: [8, 8], fF: [28, -18], fB: [-8, -34], pl: 30, pa: 0, aux: 3, glow: 0.4 },
    dtnWall: { hip: [-14, -74], ln: -10, hd: 8, hF: [36, -16], hB: [-36, -30], fF: [12, -32], fB: [-32, -8] },
    dtnWallKick: { hip: [8, -86], ln: 24, hd: -12, hF: [46, -16], hB: [-46, 2], fF: [16, -42], fB: [-42, -10] },
    dtnTuck: { hip: [0, -88], ln: 20, hd: 10, hF: [26, 8], hB: [14, 20], fF: [20, -44], fB: [2, -38] },
    // planar: a capa aberta segura o peso dele
    dtnGlide: { hip: [0, -94], ln: 4, hd: 2, hF: [54, -30], hB: [-52, -30], fF: [12, -14], fB: [-14, -8], glow: 0.4 },
    // entrada e vitória: de costas, a capa fechada; vira abrindo os braços e o sol nasce atrás dele
    dtnKneel: { hip: [-6, -48], ln: 26, hd: 16, hF: [28, 30], hB: [-16, 26], fF: [26, 0], fB: [-34, 0], glow: 0.5 },
    dtnRise: { hip: [-4, -78], ln: 8, hd: 2, hF: [30, 8], hB: [-22, 14], fF: [24, 0], fB: [-28, 0], glow: 0.6 },
    dtnOpen: { hip: [-2, -94], ln: -8, hd: -16, hF: [54, -44], hB: [-52, -42], fF: [24, 0], fB: [-26, 0], pl: 28, pa: -88, aux: 0, glow: 1 },
    dtnOpen2: { hip: [-2, -96], ln: -10, hd: -20, hF: [44, -62], hB: [-44, -60], fF: [24, 0], fB: [-26, 0], pl: 34, pa: -90, aux: 4, glow: 1 },
    dtnJudge: { hip: [-2, -92], ln: -2, hd: 2, hF: [50, -6], hB: [-50, -6], fF: [24, 0], fB: [-26, 0], glow: 0.7 },
  }),
  anims: {
    prejump: { k: [[0, 'ready'], [3, 'dtnCrouch', 'o']], blend: 2 },
    jump: { k: [[0, 'dtnCrouch'], [4, 'dtnRiseAir', 'o'], [20, 'dtnFallAir', 'sine']], blend: 1 },
    jumpB: { k: [[0, 'dtnCrouch'], [4, { p: 'dtnRiseAir', ln: -16 }, 'o'], [20, 'dtnFallAir', 'sine']], blend: 1 },
    fall: { k: [[0, 'dtnFallAir'], [14, { p: 'dtnFallAir', hd: 8, fB: [-18, -4] }, 'sine']], blend: 5 },
    jump2: { k: [[0, { p: 'dtnAnkhStep', gh: 0.5 }], [3, { p: 'dtnAnkhStep', gh: 0.7 }, 'o'], [12, { p: 'dtnRiseAir', gh: 0.3 }, 'sine'], [22, 'dtnFallAir', 'sine']], blend: 1 },
    jump2b: { k: [[0, { p: 'dtnAnkhStep', ln: -6, gh: 0.5 }], [3, { p: 'dtnAnkhStep', ln: -10, gh: 0.7 }, 'o'], [12, { p: 'dtnRiseAir', ln: -14, gh: 0.3 }, 'sine'], [22, 'dtnFallAir', 'sine']], blend: 1 },
    land: { k: [[0, { p: 'dtnLand', sq: 0.92 }], [4, { p: 'dtnLand', sq: 1 }, 'o'], [13, 'ready', 'sine']], blend: 1 },
    dash: { k: [[0, 'ready'], [2, { p: 'dtnDash', gh: 1 }, 'o'], [11, { p: 'dtnDash', gh: 0.8 }], [16, { p: 'ready', gh: 0 }, 'sine']], blend: 1 },
    backdash: { k: [[0, 'ready'], [3, { p: 'dtnHop', gh: 0.9 }, 'o'], [12, { p: 'dtnHop', gh: 0.4 }], [18, { p: 'ready', gh: 0 }, 'sine']], blend: 2 },
    airdash: { k: [[0, { p: 'dtnAirDash', gh: 1 }], [3, { p: 'dtnAirDash', gh: 1 }, 'o'], [11, { p: 'dtnAirDash', gh: 0.6 }], [16, { p: 'dtnFallAir', gh: 0 }, 'sine']], blend: 1 },
    airdashB: { k: [[0, { p: 'dtnAirDashB', gh: 0.9 }], [3, { p: 'dtnAirDashB', gh: 0.9, ln: -24 }, 'o'], [11, { p: 'dtnAirDashB', gh: 0.5 }], [16, { p: 'dtnFallAir', gh: 0 }, 'sine']], blend: 2 },
    wallSlide: { k: [[0, { p: 'dtnWall', sq: 0.94 }], [4, { p: 'dtnWall', sq: 1 }, 'o'], [30, { p: 'dtnWall', hd: 12 }, 'sine']], blend: 2 },
    wallJump: { k: [[0, 'dtnWall'], [2, 'dtnWallKick', 'snap'], [7, { p: 'dtnTuck', rot: -130 }, 'o'], [14, { p: 'dtnTuck', rot: -320 }], [20, { p: 'dtnFallAir', rot: -360 }, 'sine']], blend: 1 },
    brake: { k: [[0, { p: 'skid', hF: [46, -20], hB: [-26, 18], fF: [40, 0] }], [7, {}], [12, 'ready', 'sine']], blend: 3 },
    airRecover: { k: [[0, { p: 'dtnTuck', rot: 0 }], [12, { p: 'dtnTuck', rot: -360 }, 'o2'], [20, { p: 'dtnFallAir', rot: -360 }, 'sine']], blend: 1 },
    glide: { k: [[0, 'dtnGlide'], [20, { p: 'dtnGlide', hip: [0, -96], fF: [12, -10], hF: [56, -24], hB: [-54, -24] }, 'sine'], [40, 'dtnGlide', 'sine']], loop: true, blend: 6 },
    // entrada: ajoelhado em prece, levanta e abre os braços; a ankh acende na palma
    intro: {
      k: [[0, 'dtnKneel'], [40, { p: 'dtnKneel', hd: 22 }, 'sine'], [74, { p: 'dtnRise', gh: 0.2 }, 'o'], [96, { p: 'dtnOpen', gh: 0.5 }, 'o'], [118, 'dtnOpen2', 'sine'], [140, { p: 'ready', glow: 0 }, 'sine']],
      blend: 2,
    },
    // vitória: julga o vencido com os braços nivelados como uma balança e depois ergue o sol
    victory: {
      k: [[0, 'ready'], [12, 'dtnJudge', 'o'], [40, { p: 'dtnJudge', hF: [50, -18], hB: [-50, 6] }, 'sine'], [62, { p: 'dtnJudge', hF: [50, 6], hB: [-50, -18] }, 'sine'], [84, 'dtnOpen', 'o'], [112, 'dtnOpen2', 'sine'], [148, 'dtnOpen', 'sine']],
      blend: 3,
    },
  },
};

// o passo é solene, sem pressa: a mão da frente fica erguida e o corpo pouco balança; correndo, ele voa baixo
CHAR_DEFS.destiny.look.gait = {
  walk: {
    fn(out, ph, dir) {
      const s = Math.sin(ph * TAU * 2), c = Math.cos(ph * TAU * 2);
      out[PX['hip.1']] -= Math.abs(s) * 2.2;
      out[PX.ln] += s * 1.2 + 2 * dir;
      out[PX.hd] -= s * 1.4;
      out[PX['hF.0']] += c * 5 * dir; out[PX['hF.1']] += s * 3;
      out[PX['hB.0']] -= c * 7 * dir; out[PX['hB.1']] -= s * 3;
    },
  },
  run: {
    fn(out, ph) {
      const s = Math.sin(ph * TAU * 3), c = Math.cos(ph * TAU * 3);
      out[PX['hip.1']] -= Math.abs(s) * 4.4;
      out[PX.ln] += s * 1.8;
      out[PX.hd] -= s * 2;
      out[PX['hF.0']] += c * 9; out[PX['hF.1']] -= s * 4;
      out[PX['hB.0']] -= c * 14; out[PX['hB.1']] += s * 6;
    },
  },
};

// postura viva: respira devagar, a ankh sobe e desce na palma, e a mão de trás desenha no ar
CHAR_DEFS.destiny.look.idleFn = (out, t) => {
  out[PX['hip.1']] += Math.sin(t * 1.5) * 2;
  out[PX.ln] += Math.sin(t * 0.8 + 0.6) * 1.2;
  out[PX['hF.0']] += Math.sin(t * 1.1) * 2.6;
  out[PX['hF.1']] += Math.sin(t * 1.5 + 0.8) * 3.4;
  out[PX['hB.0']] += Math.sin(t * 0.9 + 1.4) * 2.4;
  out[PX['hB.1']] += Math.sin(t * 1.3 + 2.1) * 2.8;
  out[PX.hd] += Math.sin(t * 0.55) * 1.6;
  out[PX.glow] = Math.max(out[PX.glow], 0.24 + Math.sin(t * 1.4) * 0.1);
};
