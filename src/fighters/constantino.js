// 21. Constantino — MOTOR 4.0 (Kairos). Ocultista cínico de sobretudo bege surrado, gravata frouxa e cigarro aceso. Não
// carrega arma: briga sujo com as mãos e paga os feitiços com o próprio sangue. Sobretudo de pano físico (aba das costas,
// barra de trás e a barra da frente), gravata, cinto e fumaça com física própria (draw-constantino-rig.js).
// No rig a arma é `sigil`: `pl` e `pa` colocam a junta `sigil`, o ponto do sinal, em relação à mão da frente.
// O parâmetro livre `aux` escolhe a forma da mão da frente e `nk` a da mão de trás:
//   0 solta, 1 punho, 2 sinal de dois dedos, 3 palma aberta (cortada), 4 garrafa, 5 isqueiro aceso, 6 cartas em leque.
// As mecânicas (Preço de Sangue, Dívida, Cobrança, Pacto, Sigilos) estão em moves/constantino.js.
'use strict';

// toda pose declara as mãos e o sinal e dobra um pouco os membros (membro esticado gira no corpo em cadeia)
function ctnPoses(lib) {
  const out = {};
  for (const k in lib) out[k] = ppFitLimbs(Object.assign({ pl: 0, pa: 0, aux: 0, nk: 0 }, lib[k]));
  return out;
}

// quem é preso pelas mãos do chão: os tornozelos não saem do lugar, o corpo tenta arrancar; e quem é erguido pelo pescoço
Object.assign(GENERIC_ANIMS, {
  ctnGrasped: {
    k: [[0, { hip: [-2, -70], ln: 16, hd: 12, hF: [26, 20], hB: [-18, 22], fF: [16, 0], fB: [-16, 0] }],
      [6, { hip: [-4, -78], ln: -12, hd: -18, hF: [32, -24], hB: [-30, -16], fF: [16, 0], fB: [-16, 0] }, 'o'],
      [16, { hip: [0, -68], ln: 22, hd: 10, hF: [24, 26], hB: [-18, 28], fF: [16, 0], fB: [-16, 0] }, 'sine'],
      [28, { hip: [-4, -78], ln: -10, hd: -16, hF: [32, -20], hB: [-30, -14], fF: [16, 0], fB: [-16, 0] }, 'sine'],
      [44, { hip: [-2, -72], ln: 12, hd: 8, hF: [24, 18], hB: [-20, 20], fF: [16, 0], fB: [-16, 0] }, 'sine']],
    blend: 2,
  },
  ctnThroat: {
    k: [[0, { hip: [0, -84], ln: -14, hd: -24, hF: [14, -36], hB: [-10, -34], fF: [12, -8], fB: [-12, -2] }],
      [8, { hip: [0, -88], ln: -8, hd: -30, hF: [10, -42], hB: [-8, -40], fF: [20, -18], fB: [-16, 4] }, 'o'],
      [18, { hip: [0, -88], ln: -18, hd: -24, hF: [14, -38], hB: [-12, -36], fF: [-4, 4], fB: [12, -16] }, 'sine'],
      [30, { hip: [0, -88], ln: -6, hd: -32, hF: [10, -40], hB: [-10, -42], fF: [18, -12], fB: [-14, 2] }, 'sine']],
    blend: 2,
  },
});

CHAR_DEFS.constantino = {
  id: 'constantino',
  name: 'Constantino',
  short: 'CONSTANTINO',
  glyph: '債',
  engine: 4,
  desc: 'Ocultista de sobretudo que briga sujo. Segure o especial: o feitiço sai mais forte, pago com vida, e gera DÍVIDA. Demônios cobram sob os pés de quem deve: fuja, abata com combos ou passe-a no Pacto.',
  stats: {
    hp: 1060, walkF: 268, walkB: 226, run: 650,
    dashV: 1080, dashF: 15, dashInv: [2, 9], bdashV: 930, bdashF: 18, bdashInv: [1, 11],
    jumpV: 1300, jump2V: 1040, jumpX: 340, airAccel: 2500, airMax: 370, jumpPre: 4,
    gravity: 3350, fallMax: 1600, maxJumps: 2, weight: 1.02,
    airDashes: 1, airDashV: 1000, airDashF: 14, airDashInv: [1, 6], wallJumpX: 640,
  },
  rig: { scale: 1, weapon: 'sigil', lw: 15, tw: 18, hr: 21 },
  look: {
    accent: '#b3122a', ghost: '#ecdfc4', tint: '#b49a6a', glowRGB: '205,24,44',
    pumpArms: true,
    smear: 0.9, smearRGB: '168,22,38',
    // o sobretudo em três peças de pano: a aba das costas, a barra de trás e a barra aberta da frente
    cloth: [
      { type: 'cape', cols: 4, rows: 7, w: 40, len: 122, back: 9, color: '#94805a', edge: '#231c10', line: 'rgba(40,30,14,0.42)', sheen: 'rgba(230,212,170,0.3)', tatter: 0, wind: 230, lift: 0.4, flare: 0.42, grav: 1800, seed: 31 },
      { type: 'strip', bone: ['hip', 'kB'], at: 0.05, cols: 3, rows: 5, w: 34, len: 74, color: '#7f6c49', edge: '#231c10', line: 'rgba(40,30,14,0.4)', tatter: 0, wind: 120, lift: 0.3, flare: 0.3, grav: 1800, seed: 7 },
      { type: 'strip', bone: ['hip', 'kF'], at: 0.05, cols: 3, rows: 5, w: 30, len: 70, color: '#b49c70', edge: '#231c10', line: 'rgba(52,40,20,0.42)', tatter: 0, wind: 100, lift: 0.3, flare: 0.3, grav: 1800, layer: 'front', seed: 13 },
    ],
    coat: { base: '#b79f72', shade: '#8e7850', dark: '#5f4f33', edge: '#231c10', hi: '#d9c79c', stain: 'rgba(70,46,22,0.55)', blood: 'rgba(122,10,22,0.78)' },
    shirt: { base: '#e6e1d3', shade: '#b9b3a2', tie: '#6b1320', tieHi: '#94202f', tieKnot: '#4a0d17' },
    pants: { base: '#26262e', fold: '#14141a', hi: '#3c3c46', shoe: '#0e0d10', sole: '#3a2c1c', shine: '#55525c' },
    skin: { base: '#e7c9a6', shade: '#b98f6c', line: '#2a1a12', stub: 'rgba(64,44,30,0.55)', scar: '#8f2b2d' },
    hair: { base: '#c9a853', shade: '#8f7434', hi: '#ecd78e', line: '#2a1f0d' },
  },
  poses: ctnPoses({
    // guarda relaxada: curvado, peso numa perna, a mão de trás quase no bolso, a da frente solta perto do cinto
    ready: { hip: [-2, -80], ln: 11, hd: 7, hF: [20, 30], hB: [-4, 42], fF: [30, 0], fB: [-28, 0] },
    // bloqueio de briga de rua: os dois antebraços fechados na frente do queixo
    guard: { hip: [-6, -76], ln: 6, hd: 10, hF: [32, -14], hB: [24, -2], fF: [34, 0], fB: [-34, 0], aux: 1, nk: 1 },
    run: { hip: [8, -80], ln: 24, hd: -6, hF: [12, 30], hB: [-16, 24], fF: [18, 0], fB: [-18, 0], aux: 1, nk: 1 },
    // ---- locomoção ----
    ctnCrouch: { hip: [-2, -56], ln: 22, hd: 4, hF: [28, 28], hB: [8, 36], fF: [34, 0], fB: [-32, 0] },
    ctnRise: { hip: [0, -92], ln: 2, hd: -8, hF: [26, -6], hB: [-24, 8], fF: [22, -30], fB: [-10, -12], aux: 1 },
    ctnFall: { hip: [0, -92], ln: 8, hd: 6, hF: [28, 10], hB: [-24, 16], fF: [20, -10], fB: [-16, -2] },
    ctnTuck: { hip: [0, -88], ln: 26, hd: 10, hF: [26, 22], hB: [16, 24], fF: [24, -46], fB: [4, -40], aux: 1, nk: 1 },
    ctnLand: { hip: [-4, -54], ln: 26, hd: 6, hF: [34, 34], hB: [6, 40], fF: [38, 0], fB: [-42, 0] },
    ctnDash: { hip: [12, -64], ln: 32, hd: -8, hF: [30, 30], hB: [-28, 26], fF: [50, -6], fB: [-48, -8], aux: 1, nk: 1 },
    ctnHop: { hip: [-10, -86], ln: -14, hd: 6, hF: [32, 8], hB: [-20, 22], fF: [26, -16], fB: [-22, -24], aux: 1 },
    ctnAirDash: { hip: [0, -88], ln: 32, hd: -10, hF: [30, 16], hB: [-40, 12], fF: [24, -34], fB: [-44, -20], aux: 1 },
    ctnWall: { hip: [-14, -74], ln: -10, hd: 8, hF: [30, 8], hB: [-34, -28], fF: [12, -34], fB: [-34, -8] },
    ctnWallKick: { hip: [8, -86], ln: 30, hd: -12, hF: [-28, 20], hB: [-44, 6], fF: [16, -44], fB: [-44, -10] },
    // ---- cenas ----
    // cigarro: o isqueiro acende perto da boca, com a outra mão em concha
    ctnLight: { hip: [-2, -82], ln: 14, hd: 16, hF: [24, -22], hB: [20, -14], fF: [24, 0], fB: [-24, 0], aux: 5 },
    ctnDrag: { hip: [-2, -84], ln: 4, hd: -8, hF: [20, -28], hB: [-4, 40], fF: [24, 0], fB: [-24, 0] },
    ctnExhale: { hip: [-2, -84], ln: 2, hd: -18, hF: [20, 34], hB: [-4, 42], fF: [24, 0], fB: [-24, 0] },
    ctnStand: { hip: [-2, -86], ln: 6, hd: 10, hF: [8, 42], hB: [-6, 42], fF: [16, 0], fB: [-16, 0] },
    ctnShrug: { hip: [-2, -86], ln: 2, hd: 2, hF: [30, 10], hB: [-24, 12], fF: [18, 0], fB: [-18, 0], aux: 0 },
    ctnFlickW: { hip: [-2, -84], ln: 6, hd: -4, hF: [18, -30], hB: [-4, 40], fF: [22, 0], fB: [-22, 0] },
    ctnFlickEnd: { hip: [-2, -84], ln: 8, hd: 8, hF: [56, -6], hB: [-4, 40], fF: [22, 0], fB: [-22, 0] },
  }),
  anims: {
    prejump: { k: [[0, 'ready'], [4, 'ctnCrouch', 'o']], blend: 2 },
    jump: { k: [[0, 'ctnCrouch'], [4, 'ctnRise', 'o'], [20, 'ctnFall', 'sine']], blend: 1 },
    jumpB: { k: [[0, 'ctnCrouch'], [4, { p: 'ctnRise', ln: -14 }, 'o'], [20, 'ctnFall', 'sine']], blend: 1 },
    fall: { k: [[0, 'ctnFall'], [14, { p: 'ctnFall', hd: 6, fB: [-18, -4] }, 'sine']], blend: 5 },
    jump2: { k: [[0, { p: 'ctnTuck', rot: 0, gh: 0.4 }], [4, { p: 'ctnTuck', rot: 120 }, 'i2'], [12, { p: 'ctnTuck', rot: 330 }, 'o2'], [19, { p: 'ctnFall', rot: 360, gh: 0 }, 'sine']], blend: 1 },
    jump2b: { k: [[0, { p: 'ctnTuck', rot: 0, gh: 0.4 }], [4, { p: 'ctnTuck', rot: -120 }, 'i2'], [12, { p: 'ctnTuck', rot: -330 }, 'o2'], [19, { p: 'ctnFall', rot: -360, gh: 0 }, 'sine']], blend: 1 },
    land: { k: [[0, { p: 'ctnLand', sq: 0.9 }], [4, { p: 'ctnLand', sq: 1 }, 'o'], [13, 'ready', 'sine']], blend: 1 },
    dash: { k: [[0, 'ready'], [2, { p: 'ctnDash', gh: 0.9 }, 'o'], [11, { p: 'ctnDash', gh: 0.7 }], [16, { p: 'ready', gh: 0 }, 'sine']], blend: 1 },
    backdash: { k: [[0, 'ready'], [3, { p: 'ctnHop', gh: 0.8 }, 'o'], [12, { p: 'ctnHop', gh: 0.4 }], [18, { p: 'ready', gh: 0 }, 'sine']], blend: 2 },
    airdash: { k: [[0, { p: 'ctnAirDash', gh: 1 }], [3, { p: 'ctnAirDash', gh: 1 }, 'o'], [11, { p: 'ctnAirDash', gh: 0.6 }], [16, { p: 'ctnFall', gh: 0 }, 'sine']], blend: 1 },
    wallSlide: { k: [[0, { p: 'ctnWall', sq: 0.94 }], [4, { p: 'ctnWall', sq: 1 }, 'o'], [30, { p: 'ctnWall', hd: 12 }, 'sine']], blend: 2 },
    wallJump: { k: [[0, 'ctnWall'], [2, 'ctnWallKick', 'snap'], [7, { p: 'ctnTuck', rot: -130 }, 'o'], [14, { p: 'ctnTuck', rot: -320 }], [20, { p: 'ctnFall', rot: -360 }, 'sine']], blend: 1 },
    brake: { k: [[0, { p: 'skid', hF: [36, 20], hB: [-20, 24], aux: 1, nk: 1 }], [7, {}], [12, 'ready', 'sine']], blend: 3 },
    // entrada: parado de cabeça baixa, risca o isqueiro, acende o cigarro, puxa e solta a fumaça para o oponente
    intro: {
      k: [
        [0, 'ctnStand'], [24, { p: 'ctnStand', hd: 14 }, 'sine'], [40, 'ctnLight', 'o'], [50, { p: 'ctnLight', hd: 18 }, 'sine'], [60, { p: 'ctnLight', hd: 14 }],
        [72, 'ctnDrag', 'o'], [90, { p: 'ctnDrag', hd: -14 }, 'sine'], [104, 'ctnExhale', 'o'], [122, { p: 'ctnExhale', hd: -4 }, 'sine'], [146, 'ready', 'sine'],
      ],
      blend: 1,
    },
    // vitória: dá de ombros, puxa o cigarro e joga a bituca fora
    victory: {
      k: [
        [0, 'ready'], [12, 'ctnShrug', 'o'], [26, { p: 'ctnShrug', hd: 8 }, 'sine'], [40, 'ctnDrag', 'o'], [66, { p: 'ctnDrag', hd: -14 }, 'sine'], [80, 'ctnExhale', 'o'],
        [104, 'ctnFlickW', 'o'], [110, { p: 'ctnFlickEnd', gh: 0.6 }, 'snap'], [124, { p: 'ctnFlickEnd', gh: 0 }], [150, 'ctnStand', 'sine'],
      ],
      blend: 3,
    },
  },
};

// respiração de quem está cansado de tudo: ombros caídos e, de tempos em tempos, a mão leva o cigarro à boca
const CTN_DRAG_PERIOD = 7.5, CTN_DRAG_LEN = 1.5;
CHAR_DEFS.constantino.look.idleFn = (out, t) => {
  out[PX['hip.1']] += Math.sin(t * 1.7) * 1.2;
  out[PX['hB.1']] += Math.sin(t * 1.2 + 0.6) * 1.4;
  out[PX.hd] += Math.sin(t * 0.9) * 1.6;
  const u = (t % CTN_DRAG_PERIOD) / CTN_DRAG_LEN;
  if (u >= 1) return;
  const k = Math.sin(u * Math.PI), e = k * k * (3 - 2 * k);
  out[PX['hF.0']] = lerp(out[PX['hF.0']], 30, e);
  out[PX['hF.1']] = lerp(out[PX['hF.1']], -18, e);
  out[PX.hd] -= 12 * e;
  out[PX.ln] -= 5 * e;
};
