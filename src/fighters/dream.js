// 24. Senhor do Sono — MOTOR 4.0 (Kairos). Entidade soberana do sono: muito alto e magro, rosto pálido sem traços, olhos que
// são dois pontos de estrela, elmo de osso liso com espinhas finas para trás, capa longuíssima preta com um céu que se mexe
// por dentro (o avesso mostra constelações), bolsa de couro de areia na cintura, gema violeta no peito e mariposas pálidas em
// volta. Não carrega arma: a areia toma as formas que ele pede. Gestos lentos e soberanos que de repente se resolvem.
// No rig a arma é `sigil`: `pl` e `pa` colocam a junta `sigil`, o ponto onde a areia se forma, a partir da mão da frente.
// `aux` escolhe a forma da areia: 0 nenhuma, 1 punhado, 2 mão de areia, 3 lâmina de areia, 4 mariposa, 5 onda.
// As mecânicas (Sono, Adormecer, O Sonhar, Dano de Sonho) estão em moves/dream.js.
'use strict';

// toda pose declara a areia, a visibilidade e o brilho (o que a pose não declara fica como estava na chave anterior) e dobra um
// pouco os membros (membro esticado gira no corpo em cadeia)
function snoPoses(lib) {
  const out = {};
  for (const k in lib) out[k] = ppFitLimbs(Object.assign({ pl: 0, pa: 0, aux: 0, vis: 1, glow: 0 }, lib[k]));
  return out;
}

// quem dorme de pé, quem a areia segura rente ao chão e quem a areia ergue
Object.assign(GENERIC_ANIMS, {
  snoNapping: {
    k: [[0, { hip: [0, -80], ln: 16, hd: 26, hF: [16, 50], hB: [-8, 54], fF: [18, 0], fB: [-18, 0] }],
      [8, { hip: [0, -74], ln: 22, hd: 34, hF: [20, 56], hB: [-4, 58], fF: [18, 0], fB: [-18, 0] }, 'o'],
      [34, { hip: [2, -78], ln: 12, hd: 24, hF: [16, 52], hB: [-8, 56], fF: [18, 0], fB: [-18, 0] }, 'sine'],
      [62, { hip: [-2, -72], ln: 26, hd: 38, hF: [24, 58], hB: [-2, 60], fF: [18, 0], fB: [-18, 0] }, 'sine'],
      [90, { hip: [0, -78], ln: 14, hd: 26, hF: [16, 52], hB: [-8, 56], fF: [18, 0], fB: [-18, 0] }, 'sine']],
    loop: true, blend: 6,
  },
  snoSunk: {
    k: [[0, { hip: [-2, -58], ln: 20, hd: 16, hF: [34, 6], hB: [-30, 8], fF: [14, 0], fB: [-14, 0] }],
      [6, { hip: [-2, -50], ln: -8, hd: -14, hF: [36, -30], hB: [-34, -26], fF: [14, 0], fB: [-14, 0] }, 'o'],
      [18, { hip: [0, -46], ln: 18, hd: 12, hF: [30, 10], hB: [-30, 14], fF: [14, 0], fB: [-14, 0] }, 'sine'],
      [32, { hip: [-2, -50], ln: -10, hd: -16, hF: [36, -24], hB: [-34, -22], fF: [14, 0], fB: [-14, 0] }, 'sine']],
    blend: 2,
  },
  snoFloat: {
    k: [[0, { hip: [0, -86], ln: -10, hd: 18, hF: [22, 26], hB: [-18, 30], fF: [8, -2], fB: [-10, 0] }],
      [14, { hip: [0, -88], ln: -16, hd: 26, hF: [28, 34], hB: [-24, 36], fF: [12, -8], fB: [-12, -2] }, 'sine'],
      [30, { hip: [0, -86], ln: -8, hd: 14, hF: [20, 24], hB: [-18, 28], fF: [6, 0], fB: [-8, 0] }, 'sine']],
    blend: 3,
  },
  // adormecido em pleno ar, caindo de costas através de tudo
  snoFalling: {
    k: [[0, { hip: [0, -88], rot: -20, ln: -22, hd: 14, hF: [34, -36], hB: [-30, -40], fF: [16, -18], fB: [-18, -10] }],
      [40, { hip: [0, -88], rot: -44, ln: -14, hd: 22, hF: [40, -30], hB: [-38, -42], fF: [22, -24], fB: [-22, -6] }, 'sine'],
      [80, { hip: [0, -88], rot: -30, ln: -26, hd: 10, hF: [30, -44], hB: [-32, -32], fF: [12, -12], fB: [-16, -18] }, 'sine']],
    blend: 8,
  },
});

CHAR_DEFS.dream = {
  id: 'dream',
  name: 'Senhor do Sono',
  short: 'SENHOR DO SONO',
  glyph: '夢',
  engine: 4,
  desc: 'Luta com areia: soma SONO no oponente até atrasar comandos e fazê-lo cochilar. ↓ + pesado abre O SONHAR: seu dano vira reserva, paga ao acordar; se te acertarem, só metade.',
  stats: {
    hp: 1040, walkF: 245, walkB: 215, run: 640,
    dashV: 1020, dashF: 16, dashInv: [2, 10], bdashV: 940, bdashF: 19, bdashInv: [1, 12],
    jumpV: 1290, jump2V: 1080, jumpX: 320, airAccel: 2300, airMax: 350, jumpPre: 5,
    gravity: 3050, fallMax: 1420, maxJumps: 2, weight: 0.98,
    airDashes: 1, airDashV: 980, airDashF: 15, airDashInv: [1, 7], wallJumpX: 620,
  },
  rig: { scale: 1.16, weapon: 'sigil', lw: 9.5, tw: 11, hr: 17 },
  look: {
    accent: '#6d55c8', ghost: '#e8dcb4', tint: '#2a2358', glowRGB: '226,198,128', smearRGB: '214,186,120',
    smear: 0.5, pumpArms: false,
    // paleta: tinta azulada, pano da capa, avesso, osso do elmo, pele pálida, areia, violeta da gema
    ink: '#06060e', tun: '#0b0c18', tunHi: '#23264a', tunLo: '#05050c', trim: '#a9a6c4',
    night: '#0a0b1a', nightHi: '#1d2146', lining: '#1a1242', liningHi: '#3d2c82',
    bone: '#dbd5c2', boneHi: '#f4f0e2', boneLo: '#99917c', skin: '#e9e6dc', skinLo: '#b9b4a6',
    sand: '#e0c88c', sandHi: '#f8ecc2', sandLo: '#a98c52', sandInk: '#2a2110',
    star: '#f7f1d8', starHot: '#ffffff', gem: '#8a5cf0', gemHi: '#d9c6ff', gemLo: '#3c1f8a',
    leather: '#5a3d24', leatherHi: '#8c6a42', leatherLo: '#2e1d10', moth: '#efe8d2', mothLo: '#b7ad90',
    // pano físico: avesso (mais largo), capa de fora, barra de trás da túnica, painel da frente. O desenho é próprio
    // (drawSnoCloak), por isso o pano nasce transparente para o desenho genérico
    cloth: [
      { type: 'cape', cols: 6, rows: 11, w: 72, len: 150, color: 'rgba(0,0,0,0)', line: 'rgba(0,0,0,0)', tatter: 0.12, flare: 0.5, wind: 110, lift: 0.34, grav: 1380, back: 8, seed: 19 },
      { type: 'cape', cols: 7, rows: 13, w: 58, len: 162, color: 'rgba(0,0,0,0)', line: 'rgba(0,0,0,0)', tatter: 0.2, flare: 0.36, wind: 90, lift: 0.3, grav: 1460, back: 10, seed: 27 },
      { type: 'waist', cols: 5, rows: 6, w: 40, len: 84, color: 'rgba(0,0,0,0)', line: 'rgba(0,0,0,0)', tatter: 0.1, flare: 0.5, wind: 60, lift: 0.3, grav: 1500, seed: 5 },
      { type: 'strip', bone: ['hip', 'kF'], at: 0.02, cols: 3, rows: 6, w: 22, len: 84, color: 'rgba(0,0,0,0)', line: 'rgba(0,0,0,0)', tatter: 0.1, flare: 0.3, wind: 50, lift: 0.3, grav: 1500, layer: 'front', seed: 9 },
    ],
  },
  poses: snoPoses({
    // guarda: ereto, sem pressa, a mão de trás na bolsa de areia e a da frente aberta, pendendo
    ready: { hip: [-2, -88], ln: -2, hd: 8, hF: [24, 22], hB: [-6, 44], fF: [20, 0], fB: [-20, 0] },
    // bloqueio: a capa fechada na frente, os dois braços cruzados
    guard: { hip: [-8, -82], ln: -6, hd: 12, hF: [26, -6], hB: [20, 10], fF: [24, 0], fB: [-30, 0] },
    // correr: quase flutua, sem balançar os braços, com a capa toda atrás
    run: { hip: [6, -84], ln: 16, hd: -4, hF: [14, 36], hB: [-22, 34], fF: [16, 0], fB: [-16, 0] },
    // ---- locomoção ----
    snoCrouch: { hip: [-4, -60], ln: 14, hd: 8, hF: [30, 20], hB: [-4, 34], fF: [28, 0], fB: [-28, 0] },
    snoRise: { hip: [0, -90], ln: -6, hd: -6, hF: [34, -8], hB: [-34, 4], fF: [10, -24], fB: [-10, -10] },
    snoHang: { hip: [0, -92], ln: 4, hd: 10, hF: [28, 20], hB: [-22, 26], fF: [10, -10], fB: [-12, -4] },
    snoTuck: { hip: [0, -88], ln: 22, hd: 12, hF: [22, 22], hB: [8, 28], fF: [22, -46], fB: [2, -38] },
    snoLand: { hip: [-4, -60], ln: 16, hd: 8, hF: [36, 22], hB: [-30, 26], fF: [32, 0], fB: [-34, 0] },
    snoDash: { hip: [14, -80], ln: 24, hd: -6, hF: [8, 34], hB: [-32, 28], fF: [34, -4], fB: [-40, -6] },
    snoHop: { hip: [-10, -86], ln: -10, hd: 10, hF: [32, 12], hB: [-18, 26], fF: [20, -14], fB: [-22, -20] },
    snoAirDash: { hip: [0, -88], ln: 26, hd: -6, hF: [14, 24], hB: [-38, 14], fF: [18, -24], fB: [-36, -16] },
    snoWall: { hip: [-14, -76], ln: -8, hd: 10, hF: [30, 6], hB: [-30, -26], fF: [10, -34], fB: [-30, -8] },
    snoWallKick: { hip: [8, -86], ln: 26, hd: -10, hF: [-20, 20], hB: [-40, 6], fF: [16, -42], fB: [-40, -10] },
    // ---- cenas ----
    // a figura desfeita em areia: quase nada de pé
    snoGone: { hip: [0, -34], ln: 10, hd: 18, hF: [18, 26], hB: [-14, 26], fF: [16, 0], fB: [-16, 0], vis: 0.04 },
    // de pé, cabeça baixa, a capa caída
    snoStand: { hip: [-2, -90], ln: 2, hd: 16, hF: [12, 42], hB: [-6, 44], fF: [14, 0], fB: [-14, 0] },
    // ergue a cabeça, os olhos acendem
    snoLook: { hip: [-2, -92], ln: -4, hd: -6, hF: [12, 42], hB: [-6, 44], fF: [14, 0], fB: [-14, 0] },
    // a mão entra na bolsa e sai cheia
    snoPouch: { hip: [-2, -90], ln: 4, hd: 12, hF: [18, 34], hB: [-2, 46], fF: [14, 0], fB: [-14, 0] },
    // estende o punhado de areia devagar e abre os dedos
    snoOffer: { hip: [0, -90], ln: 2, hd: 6, hF: [58, -12], hB: [-8, 40], fF: [16, 0], fB: [-14, 0], pl: 26, pa: -6, aux: 1, glow: 0.5 },
    snoOfferOpen: { hip: [0, -92], ln: 0, hd: 2, hF: [60, -18], hB: [-8, 40], fF: [16, 0], fB: [-14, 0], pl: 38, pa: -10, aux: 1, glow: 1 },
    // vitória: dá as costas, a mão fecha, a capa cai; e olha por cima do ombro
    snoCloseHand: { hip: [-2, -92], ln: -2, hd: 4, hF: [32, -22], hB: [-6, 44], fF: [14, 0], fB: [-14, 0] },
    snoTurnAway: { hip: [-2, -92], ln: 0, hd: 10, hF: [14, 40], hB: [-8, 42], fF: [14, 0], fB: [-14, 0], turn: 0.86 },
  }),
  anims: {
    prejump: { k: [[0, 'ready'], [5, 'snoCrouch', 'o']], blend: 2 },
    jump: { k: [[0, 'snoCrouch'], [5, 'snoRise', 'o'], [24, 'snoHang', 'sine']], blend: 1 },
    jumpB: { k: [[0, 'snoCrouch'], [5, { p: 'snoRise', ln: -14 }, 'o'], [24, 'snoHang', 'sine']], blend: 1 },
    fall: { k: [[0, 'snoHang'], [18, { p: 'snoHang', hd: 14, hF: [32, 12], hB: [-26, 18] }, 'sine']], blend: 6 },
    jump2: { k: [[0, { p: 'snoTuck', rot: 0, gh: 0.5 }], [5, { p: 'snoTuck', rot: 110 }, 'i2'], [15, { p: 'snoTuck', rot: 330 }, 'o2'], [23, { p: 'snoHang', rot: 360, gh: 0 }, 'sine']], blend: 1 },
    jump2b: { k: [[0, { p: 'snoTuck', rot: 0, gh: 0.5 }], [5, { p: 'snoTuck', rot: -110 }, 'i2'], [15, { p: 'snoTuck', rot: -330 }, 'o2'], [23, { p: 'snoHang', rot: -360, gh: 0 }, 'sine']], blend: 1 },
    land: { k: [[0, { p: 'snoLand', sq: 0.92 }], [5, { p: 'snoLand', sq: 1 }, 'o'], [16, 'ready', 'sine']], blend: 1 },
    dash: { k: [[0, 'ready'], [2, { p: 'snoDash', gh: 1 }, 'o'], [12, { p: 'snoDash', gh: 0.7 }], [17, { p: 'ready', gh: 0 }, 'sine']], blend: 1 },
    backdash: { k: [[0, 'ready'], [3, { p: 'snoHop', gh: 0.9 }, 'o'], [13, { p: 'snoHop', gh: 0.4 }], [19, { p: 'ready', gh: 0 }, 'sine']], blend: 2 },
    airdash: { k: [[0, { p: 'snoAirDash', gh: 1 }], [3, { p: 'snoAirDash', gh: 1 }, 'o'], [12, { p: 'snoAirDash', gh: 0.6 }], [17, { p: 'snoHang', gh: 0 }, 'sine']], blend: 1 },
    wallSlide: { k: [[0, { p: 'snoWall', sq: 0.94 }], [4, { p: 'snoWall', sq: 1 }, 'o'], [30, { p: 'snoWall', hd: 14 }, 'sine']], blend: 2 },
    wallJump: { k: [[0, 'snoWall'], [2, 'snoWallKick', 'snap'], [7, { p: 'snoTuck', rot: -130 }, 'o'], [15, { p: 'snoTuck', rot: -320 }], [22, { p: 'snoHang', rot: -360 }, 'sine']], blend: 1 },
    brake: { k: [[0, { p: 'skid', hF: [34, 18], hB: [-20, 26] }], [7, {}], [12, 'ready', 'sine']], blend: 3 },
    // entrada: um monte de areia no chão se ergue e vira ele; a cabeça sobe, os olhos acendem, e ele oferece um punhado
    intro: {
      k: [
        [0, 'snoGone'], [36, { p: 'snoGone', vis: 0.04 }], [62, { p: 'snoStand', vis: 0.5, hip: [-2, -66] }, 'sine'], [84, { p: 'snoStand', vis: 1 }, 'sine'], [100, 'snoLook', 'o'],
        [114, 'snoPouch', 'sine'], [128, { p: 'snoOffer' }, 'o'], [140, 'snoOfferOpen', 'sine'], [152, 'ready', 'sine'],
      ],
      blend: 1,
    },
    // vitória: fecha a mão sobre a areia, a capa cai e ele dá as costas
    victory: {
      k: [[0, 'ready'], [14, 'snoOfferOpen', 'o'], [34, { p: 'snoCloseHand', glow: 0.4 }, 'sine'], [58, { p: 'snoCloseHand', hd: 8 }], [84, 'snoStand', 'sine'], [120, 'snoTurnAway', 'sine'], [150, { p: 'snoTurnAway', hd: 16 }]],
      blend: 3,
    },
    timeLose: { k: [[0, 'ready'], [24, 'snoStand', 'sine'], [60, { p: 'snoStand', hd: 24 }, 'sine']], blend: 4 },
  },
};

// respiração de quem não precisa respirar: a capa sobe um pouco e a mão da frente abre e fecha devagar
CHAR_DEFS.dream.look.idleFn = (out, t) => {
  out[PX['hip.1']] += Math.sin(t * 0.9) * 1.8;
  out[PX['hF.0']] += Math.sin(t * 0.7 + 1.2) * 2.4;
  out[PX['hF.1']] += Math.sin(t * 0.7) * 2.6;
  out[PX.hd] += Math.sin(t * 0.55) * 1.4;
  out[PX.ln] += Math.sin(t * 0.45 + 0.8) * 0.8;
};
