// 33. Smeu, o Espírito Faminto — MOTOR 4.0 (Kairos). Criação própria com o clima do mundo dos espíritos (a casa de banhos à
// noite, lanternas, papel, água escura) vestida com o folclore chinês do Festival dos Fantasmas Famintos (中元节, 饿鬼, domínio
// público): papel-moeda e lingotes de ouro de papel (元宝) queimados para os mortos, lanternas de lótus no rio, pássaros de papel
// recortado (剪纸). Uma sombra alta e esguia, calada, de braços e dedos longos, com uma LANTERNA DE PAPEL no lugar do rosto
// (rosto pintado a tinta vermelha que muda de expressão; o papel rasga numa boca para morder e comer). Manto de papel-moeda
// nos ombros, véu de sombra até o chão, colar de moedas de papel e lanterninhas de lótus em volta.
// Mecânica (moves/smeu.js): a FOME. Ele come (projéteis, o oponente inteiro, o ouro dele de volta) e cresce de verdade:
// Faminto é pequeno e rápido, Cheio é grande, lento e encouraçado. O tamanho usa o gancho genérico F.sizeK do motor.
// Não carrega arma: no rig a arma é `sigil`, e `pl`/`pa` colocam a junta `sigil` (a ponta dos dedos longos) a partir da mão
// da frente. `aux` é a forma da mão da frente e `nk` a da mão de trás:
//   0 solta (dedos longos pendendo), 1 oferecendo (palma para cima, pó de ouro), 2 garra (dedos abertos que puxam),
//   3 tapa (palma chapada), 4 dedo que aponta, 5 segurando um lingote de ouro, 6 punhado de pó de ouro escorrendo.
// Parâmetros de pose que o sigilo não usa e o Smeu reaproveita (só no desenho): `cl`/`ca` esticam o pescoço de fumaça
// (comprimento e ângulo; a lanterna vai junto) e `bl` (0 a 1) rasga a boca da lanterna.
// Desenho em draw-smeu.js e draw-smeu-rig.js; efeitos em fx/smeu*.js; som em audio/sfx-smeu.js.
'use strict';

// toda pose declara mãos, pescoço e boca e dobra um pouco os membros (membro esticado gira no corpo em cadeia)
function smuPoses(lib) {
  const out = {};
  for (const k in lib) out[k] = ppFitLimbs(Object.assign({ pl: 0, pa: 0, aux: 0, nk: 0, cl: 0, ca: 0, bl: 0 }, lib[k]));
  return out;
}

// o que o Smeu faz com quem ele pega: engolido (escondido pelo gancho F.hideT, encolhido lá dentro), preso no lodo,
// erguido pelas lanternas, bicado pelos pássaros, olhando o gigante e girando dentro da boca dele
Object.assign(GENERIC_ANIMS, {
  smuGulped: {
    k: [[0, { hip: [0, -60], ln: 34, hd: 22, hF: [16, 24], hB: [6, 30], fF: [18, -18], fB: [-10, -10] }],
      [10, { hip: [0, -64], ln: 26, hd: 30, hF: [24, 10], hB: [-4, 28], fF: [14, -24], fB: [-14, -6] }, 'sine'],
      [20, { hip: [0, -60], ln: 34, hd: 22, hF: [16, 24], hB: [6, 30], fF: [18, -18], fB: [-10, -10] }, 'sine']],
    loop: true, blend: 2,
  },
  // o lodo do rio segura as canelas: o corpo tenta sair e afunda
  smuMired: {
    k: [[0, { hip: [-2, -66], ln: 22, hd: 16, hF: [36, 4], hB: [-30, -10], fF: [18, 0], fB: [-18, 0] }],
      [8, { hip: [4, -62], ln: 30, hd: 8, hF: [44, -14], hB: [-20, 8], fF: [18, 0], fB: [-18, 0] }, 'sine'],
      [16, { hip: [-4, -68], ln: 14, hd: 20, hF: [26, 12], hB: [-36, -18], fF: [18, 0], fB: [-18, 0] }, 'sine'],
      [24, { hip: [-2, -66], ln: 22, hd: 16, hF: [36, 4], hB: [-30, -10], fF: [18, 0], fB: [-18, 0] }, 'sine']],
    loop: true, blend: 3,
  },
  // erguido pelas lanternas de lótus: pés soltos, braços abertos para se equilibrar
  smuLifted: {
    k: [[0, { hip: [0, -88], ln: -8, hd: -14, hF: [38, -20], hB: [-36, -14], fF: [16, -12], fB: [-14, -4] }],
      [12, { hip: [0, -90], ln: 6, hd: -4, hF: [42, -4], hB: [-40, -30], fF: [22, -22], fB: [-10, 0] }, 'sine'],
      [24, { hip: [0, -88], ln: -8, hd: -14, hF: [38, -20], hB: [-36, -14], fF: [16, -12], fB: [-14, -4] }, 'sine']],
    loop: true, blend: 3,
  },
  // olhando o Smeu crescer até o céu
  smuAwe: {
    k: [[0, { hip: [-4, -80], ln: -8, hd: -18, hF: [24, -2], hB: [-20, 6], fF: [24, 0], fB: [-26, 0] }],
      [40, { hip: [-14, -72], ln: -18, hd: -34, hF: [10, -36], hB: [-24, -26], fF: [18, 0], fB: [-36, 0] }, 'sine']],
    blend: 4,
  },
  // dentro da boca: gira devagar, braços e pernas abertos, sem chão
  smuTumble: {
    k: [[0, { hip: [0, -86], ln: -4, hd: -12, hF: [40, -20], hB: [-38, -18], fF: [26, -16], fB: [-24, -6], rot: 0 }],
      [30, { hip: [0, -86], ln: 8, hd: -4, hF: [36, -36], hB: [-40, -4], fF: [18, -28], fB: [-28, 4], rot: 180 }, 'l'],
      [60, { hip: [0, -86], ln: -4, hd: -12, hF: [40, -20], hB: [-38, -18], fF: [26, -16], fB: [-24, -6], rot: 360 }, 'l']],
    loop: true, blend: 3,
  },
});

CHAR_DEFS.smeu = {
  id: 'smeu',
  name: 'Smeu',
  short: 'SMEU',
  glyph: '饿',
  engine: 4,
  desc: 'Come para crescer. O Devorar suga projéteis e engole quem está colado; faminto ele é pequeno e rápido, cheio é grande, lento, bate mais e aguenta um golpe. A fome volta sozinha e cai a cada golpe levado. A Oferenda deixa ouro de papel de isca (quem pega fica Ganancioso e é sugado de longe) e o Expurgo vomita tudo de uma vez.',
  stats: {
    hp: 1080, walkF: 262, walkB: 226, run: 640,
    dashV: 1060, dashF: 15, dashInv: [2, 9], bdashV: 940, bdashF: 18, bdashInv: [1, 12],
    jumpV: 1300, jump2V: 1060, jumpX: 330, airAccel: 2300, airMax: 360, jumpPre: 4,
    gravity: 3150, fallMax: 1480, maxJumps: 2, weight: 1.04,
    airDashes: 1, airDashV: 980, airDashF: 14, airDashInv: [1, 6], wallJumpX: 620,
    // ↑ segurado na queda: o véu segura o peso dele (ele flutua)
    glide: { g: 0.36, fall: 230 },
  },
  rig: { scale: 1.12, weapon: 'sigil', lw: 8, tw: 13, hr: 19 },
  look: {
    accent: '#c8202c', ghost: '#9fb0e0', tint: '#e8b93a', glowRGB: '255,196,96',
    smear: 0.8, smearRGB: '64,82,140',
    // pano físico: o véu de sombra (atrás e na frente, até o chão) e o manto de papel-moeda nos ombros. O desenho é próprio
    // (draw-smeu.js, célula por célula), por isso o pano nasce transparente para o desenho genérico
    cloth: [
      { type: 'cape', cols: 5, rows: 9, w: 58, len: 156, color: 'rgba(0,0,0,0)', line: 'rgba(0,0,0,0)', tatter: 0.14, flare: 0.55, wind: 70, lift: 0.22, grav: 1400, back: 6, seed: 41 },
      { type: 'waist', cols: 5, rows: 7, w: 44, len: 104, color: 'rgba(0,0,0,0)', line: 'rgba(0,0,0,0)', tatter: 0.1, flare: 0.45, wind: 18, lift: 0.12, grav: 1700, seed: 13 },
      { type: 'cape', cols: 6, rows: 5, w: 74, len: 66, color: 'rgba(0,0,0,0)', line: 'rgba(0,0,0,0)', tatter: 0, flare: 0.45, wind: 70, lift: 0.16, grav: 1600, back: 1, seed: 7 },
    ],
    // a sombra: miolo azul-preto, contorno de tinta, fiapos claros
    shade: { core: '#121830', mid: '#1c2644', rim: '#2e3d66', hi: '#4c6299', ink: '#05070f', wisp: '#6f86c0', ember: '#ffb446' },
    lantern: { paper: '#f3e2bd', paperLo: '#d9bf8a', paperHot: '#fff3d0', rib: '#8a6534', ribLo: '#5a3f1c', lac: '#b31f28', lacLo: '#6a0e14', lacHi: '#e2484c', ink: '#2a0c08', paint: '#b0121c', gold: '#f6c24a', mouth: '#1a0806', tassel: '#c0262e' },
    money: { paper: '#cdb27c', paperLo: '#a88d58', paperHi: '#e7d4a2', gold: '#f2c13d', goldHi: '#ffe48a', goldLo: '#b3801b', stamp: '#ad2a20', ink: '#3a2a10' },
    coin: { base: '#e3cb86', lo: '#a98a44', ink: '#4a3410' },
    lotus: { petal: '#f5cfc6', petalLo: '#d98f8a', heart: '#ffd76a', leaf: '#3f7a52', ink: '#3a1810' },
  },
  poses: smuPoses({
    // guarda do espírito: alto, curvado para a frente, a mão da frente estendida oferecendo, a de trás pendendo comprida
    ready: { hip: [-2, -86], ln: 8, hd: 12, hF: [28, 8], hB: [-6, 36], fF: [10, 0], fB: [-10, 0], aux: 1, nk: 0, pl: 16, pa: -14 },
    // bloqueio: os braços cruzam diante do peito e o manto fecha
    guard: { hip: [-8, -80], ln: -2, hd: 16, hF: [24, -12], hB: [20, 6], fF: [14, 0], fB: [-16, 0], aux: 0, nk: 0 },
    // correr: desliza inclinado, os braços compridos ficam para trás com o véu
    run: { hip: [8, -82], ln: 22, hd: -4, hF: [-18, 34], hB: [-34, 24], fF: [10, 0], fB: [-10, 0] },
    // ---- locomoção ----
    smuCrouch: { hip: [-2, -60], ln: 20, hd: 10, hF: [30, 24], hB: [-8, 30], fF: [22, 0], fB: [-20, 0] },
    smuRise: { hip: [0, -92], ln: -4, hd: -6, hF: [30, -20], hB: [-32, -14], fF: [10, -26], fB: [-10, -12] },
    smuFall: { hip: [0, -90], ln: 6, hd: 8, hF: [30, 4], hB: [-28, 10], fF: [10, -10], fB: [-10, -2] },
    smuTuck: { hip: [0, -86], ln: 26, hd: 14, hF: [22, 20], hB: [10, 24], fF: [20, -40], fB: [2, -34] },
    smuLand: { hip: [-2, -56], ln: 24, hd: 12, hF: [34, 26], hB: [-16, 28], fF: [30, 0], fB: [-30, 0], aux: 3, nk: 3 },
    smuDash: { hip: [12, -66], ln: 36, hd: -6, hF: [-20, 30], hB: [-38, 20], fF: [24, -10], fB: [-22, -8] },
    smuHop: { hip: [-10, -90], ln: -12, hd: 10, hF: [34, 4], hB: [-20, 20], fF: [12, -16], fB: [-14, -10] },
    smuAirDash: { hip: [0, -88], ln: 36, hd: -8, hF: [-18, 26], hB: [-36, 16], fF: [16, -30], fB: [-30, -16] },
    smuWall: { hip: [-12, -76], ln: -10, hd: 10, hF: [30, 6], hB: [-34, -26], fF: [10, -30], fB: [-30, -6] },
    smuWallKick: { hip: [8, -86], ln: 28, hd: -10, hF: [-26, 14], hB: [-42, 6], fF: [14, -40], fB: [-40, -8] },
    smuGlide: { hip: [0, -94], ln: 4, hd: 6, hF: [46, -6], hB: [-44, -8], fF: [8, -18], fB: [-8, -10], aux: 0, nk: 0 },
    // ---- cenas ----
    // entrada: sobe de uma poça de tinta, curvado, a lanterna apagada; acende e oferece o lingote
    smuPuddle: { hip: [0, -30], ln: 40, hd: 26, hF: [22, 40], hB: [-6, 42], fF: [20, 0], fB: [-20, 0], vis: 0.12 },
    smuRiseOut: { hip: [0, -70], ln: 22, hd: 22, hF: [12, 34], hB: [-8, 36], fF: [14, 0], fB: [-14, 0] },
    smuOffer: { hip: [0, -86], ln: 10, hd: 10, hF: [40, -6], hB: [30, 2], fF: [10, 0], fB: [-10, 0], aux: 5, nk: 1, pl: 18, pa: -10 },
    smuTilt: { hip: [-2, -86], ln: 6, hd: 24, hF: [38, -2], hB: [26, 6], fF: [10, 0], fB: [-10, 0], aux: 5, nk: 1, pl: 18, pa: -10 },
    // vitória: leva uma moeda à boca, come e balança satisfeito
    smuEatCoin: { hip: [0, -86], ln: 2, hd: -6, hF: [16, -34], hB: [-10, 30], fF: [10, 0], fB: [-10, 0], aux: 1, pl: 10, pa: -60, bl: 0.7 },
    smuSated: { hip: [0, -84], ln: 10, hd: 16, hF: [20, 18], hB: [14, 22], fF: [10, 0], fB: [-10, 0], aux: 0, nk: 0, bl: 0 },
  }),
  anims: {
    prejump: { k: [[0, 'ready'], [4, 'smuCrouch', 'o']], blend: 2 },
    jump: { k: [[0, 'smuCrouch'], [4, 'smuRise', 'o'], [22, 'smuFall', 'sine']], blend: 1 },
    jumpB: { k: [[0, 'smuCrouch'], [4, { p: 'smuRise', ln: -14 }, 'o'], [22, 'smuFall', 'sine']], blend: 1 },
    fall: { k: [[0, 'smuFall'], [16, { p: 'smuFall', hd: 12, hB: [-30, 16] }, 'sine']], blend: 5 },
    jump2: { k: [[0, { p: 'smuTuck', rot: 0, gh: 0.4 }], [5, { p: 'smuTuck', rot: 120 }, 'i2'], [14, { p: 'smuTuck', rot: 330 }, 'o2'], [21, { p: 'smuFall', rot: 360, gh: 0 }, 'sine']], blend: 1 },
    jump2b: { k: [[0, { p: 'smuTuck', rot: 0, gh: 0.4 }], [5, { p: 'smuTuck', rot: -120 }, 'i2'], [14, { p: 'smuTuck', rot: -330 }, 'o2'], [21, { p: 'smuFall', rot: -360, gh: 0 }, 'sine']], blend: 1 },
    land: { k: [[0, { p: 'smuLand', sq: 0.88 }], [4, { p: 'smuLand', sq: 1 }, 'o'], [14, 'ready', 'sine']], blend: 1 },
    dash: { k: [[0, 'ready'], [3, { p: 'smuDash', gh: 0.9 }, 'o'], [12, { p: 'smuDash', gh: 0.6 }], [17, { p: 'ready', gh: 0 }, 'sine']], blend: 1 },
    backdash: { k: [[0, 'ready'], [3, { p: 'smuHop', gh: 0.8 }, 'o'], [12, { p: 'smuHop', gh: 0.4 }], [18, { p: 'ready', gh: 0 }, 'sine']], blend: 2 },
    airdash: { k: [[0, { p: 'smuAirDash', gh: 1 }], [3, { p: 'smuAirDash', gh: 1 }, 'o'], [11, { p: 'smuAirDash', gh: 0.6 }], [16, { p: 'smuFall', gh: 0 }, 'sine']], blend: 1 },
    wallSlide: { k: [[0, { p: 'smuWall', sq: 0.94 }], [4, { p: 'smuWall', sq: 1 }, 'o'], [30, { p: 'smuWall', hd: 14 }, 'sine']], blend: 2 },
    wallJump: { k: [[0, 'smuWall'], [2, 'smuWallKick', 'snap'], [7, { p: 'smuTuck', rot: -130 }, 'o'], [14, { p: 'smuTuck', rot: -320 }], [20, { p: 'smuFall', rot: -360 }, 'sine']], blend: 1 },
    brake: { k: [[0, { p: 'skid', hF: [36, 10], hB: [-30, 12], aux: 3, nk: 3 }], [7, {}], [13, 'ready', 'sine']], blend: 3 },
    glide: { k: [[0, 'smuGlide'], [22, { p: 'smuGlide', hip: [0, -98], hF: [50, -18], hB: [-48, -16], fF: [10, -24] }, 'sine'], [44, 'smuGlide', 'sine']], loop: true, blend: 6 },
    // entrada: sobe da poça de tinta, a lanterna acende, oferece o lingote e inclina a cabeça, curioso
    intro: {
      k: [
        [0, 'smuPuddle'], [28, { p: 'smuPuddle', vis: 0.4 }, 'sine'], [54, { p: 'smuRiseOut', vis: 1 }, 'o'], [80, 'smuOffer', 'o'], [100, { p: 'smuOffer', hd: 4 }, 'sine'],
        [116, 'smuTilt', 'o'], [134, { p: 'smuTilt', hd: 14 }, 'sine'], [150, 'ready', 'sine'],
      ],
      blend: 1,
    },
    // vitória: come uma moeda de papel e balança satisfeito
    victory: {
      k: [
        [0, 'ready'], [20, 'smuEatCoin', 'o'], [36, { p: 'smuEatCoin', bl: 0 }, 'snap'], [44, { p: 'smuEatCoin', bl: 0.6 }, 'o'], [56, { p: 'smuEatCoin', bl: 0 }, 'snap'],
        [76, 'smuSated', 'o'], [100, { p: 'smuSated', hip: [4, -82], ln: 14 }, 'sine'], [124, 'smuSated', 'sine'], [150, { p: 'smuSated', hip: [4, -82], ln: 14 }, 'sine'],
      ],
      blend: 3,
    },
  },
};

// respiração de espírito: flutua devagar para cima e para baixo, balança o tronco e a mão da frente oferece em círculos
CHAR_DEFS.smeu.look.idleFn = (out, t) => {
  out[PX['hip.1']] += Math.sin(t * 1.4) * 3.2 - 2;
  out[PX['hip.0']] += Math.sin(t * 0.7) * 2.2;
  out[PX.ln] += Math.sin(t * 0.7 + 0.8) * 2.4;
  out[PX.hd] += Math.sin(t * 0.55 + 1.2) * 4;
  out[PX['hF.0']] += Math.cos(t * 1.1) * 3;
  out[PX['hF.1']] += Math.sin(t * 1.1) * 3.4;
  out[PX['hB.1']] += Math.sin(t * 0.9 + 2) * 3;
  out[PX['fF.1']] -= 2 + Math.max(0, Math.sin(t * 1.4)) * 2;
  out[PX['fB.1']] -= 2 + Math.max(0, Math.sin(t * 1.4 + 0.6)) * 2;
};

// anda sem dar passos: o véu esconde os pés e o corpo desliza, subindo e descendo como quem boia
CHAR_DEFS.smeu.look.gait = {
  walk: {
    fn(out, ph, dir) {
      const s = Math.sin(ph * TAU * 2), c = Math.cos(ph * TAU * 2);
      out[PX['hip.1']] -= 2 + s * 2.6;
      out[PX.ln] += 3 * dir + c * 1.2;
      out[PX['hF.0']] += c * 3 * dir; out[PX['hF.1']] += s * 3;
      out[PX['hB.0']] -= c * 2 * dir; out[PX['hB.1']] += c * 2;
    },
  },
  run: {
    fn(out, ph) {
      const s = Math.sin(ph * TAU * 3), c = Math.cos(ph * TAU * 3);
      out[PX['hip.1']] -= 4 + s * 3;
      out[PX.ln] += c * 1.6;
      out[PX['hF.1']] += s * 4; out[PX['hB.1']] -= s * 3;
    },
  },
};
