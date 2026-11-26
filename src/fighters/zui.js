// 26. Velho do Jarro — MOTOR 4.0 (Kairos). Mestre do Punho Bêbado (zui quan): velho magro e encurvado, careca com um coque
// pequeno no alto, barba e bigode ralos e compridos, sobrancelhas grossas e brancas, bochechas vermelhas, túnica gasta aberta no
// peito com remendos, faixa na cintura, calça larga e sandálias de palha. Criação própria, inspirada no estilo marcial e no
// folclore dos Oito Imortais (domínio público): os especiais têm o nome de cada um deles.
// A cabaça (hulu) vive presa por um cordão físico: pendurada no cinto, na mão (para beber) ou girando no cordão como martelo de
// meteoro. No rig a arma é `sigil`: `pl`/`pa` colocam a cabaça (junta `sigil`) em relação à mão da frente quando ela gira.
// `aux` é a mão da frente e `nk` a de trás:
//   0 solta, 1 taça (o punho do bêbado, polegar e indicador em concha), 2 punho, 3 segura a cabaça pelo gargalo,
//   4 cabaça girando no cordão (só na mão da frente; a cabaça fica em `sigil`), 5 palma aberta.
// A mecânica (Embriaguez) está em moves/zui.js; o desenho, em draw-zui.js e draw-zui-rig.js.
'use strict';

// toda pose declara as duas mãos e a cabaça e dobra um pouco os membros (membro esticado gira no corpo em cadeia)
function jarPoses(lib) {
  const out = {};
  for (const k in lib) out[k] = ppFitLimbs(Object.assign({ pl: 0, pa: 0, aux: 0, nk: 0 }, lib[k]));
  return out;
}

// o que o velho faz com quem apanha dele: tonto de bafo, rodopiando no banquete, de pernas bambas
Object.assign(GENERIC_ANIMS, {
  // tonto: a cabeça roda, os joelhos dobram, os braços procuram apoio
  jarDizzy: {
    k: [[0, { hip: [-4, -80], ln: 10, hd: 14, hF: [30, 10], hB: [-28, 6], fF: [22, 0], fB: [-22, 0] }],
      [10, { hip: [6, -76], ln: -10, hd: -16, hF: [40, -10], hB: [-14, 24], fF: [24, 0], fB: [-20, 0] }, 'sine'],
      [20, { hip: [-6, -78], ln: 16, hd: 20, hF: [16, 26], hB: [-36, -6], fF: [22, 0], fB: [-22, 0] }, 'sine'],
      [30, { hip: [4, -74], ln: -6, hd: -10, hF: [36, -4], hB: [-20, 20], fF: [24, 0], fB: [-20, 0] }, 'sine'],
      [40, { hip: [-4, -80], ln: 10, hd: 14, hF: [30, 10], hB: [-28, 6], fF: [22, 0], fB: [-22, 0] }, 'sine']],
    blend: 4,
  },
  // jogado de um imortal para o outro: o corpo inteiro gira no ar
  jarTossed: {
    k: [[0, { hip: [0, -84], ln: 30, hd: 16, hF: [30, 22], hB: [-34, -20], fF: [26, -24], fB: [-24, -6], rot: 0 }],
      [8, { hip: [0, -84], ln: 30, hd: 16, hF: [34, -20], hB: [-30, 22], fF: [20, -10], fB: [-26, -26], rot: 120 }, 'l'],
      [16, { hip: [0, -84], ln: 30, hd: 16, hF: [30, 22], hB: [-34, -20], fF: [26, -24], fB: [-24, -6], rot: 240 }, 'l'],
      [24, { hip: [0, -84], ln: 30, hd: 16, hF: [34, -20], hB: [-30, 22], fF: [20, -10], fB: [-26, -26], rot: 360 }, 'l']],
    blend: 2,
  },
  // agarrado pelo ombro no abraço de bêbado: de lado, torto, os pés arrastando
  jarHugged: {
    k: [[0, { hip: [4, -78], ln: -16, hd: -12, hF: [24, 18], hB: [-30, 14], fF: [26, 0], fB: [-16, -4] }],
      [12, { hip: [-4, -76], ln: -22, hd: -18, hF: [30, 10], hB: [-24, 22], fF: [20, -6], fB: [-22, 0] }, 'sine'],
      [24, { hip: [4, -78], ln: -16, hd: -12, hF: [24, 18], hB: [-30, 14], fF: [26, 0], fB: [-16, -4] }, 'sine']],
    blend: 3,
  },
});

CHAR_DEFS.zui = {
  id: 'zui',
  name: 'Velho do Jarro',
  short: 'VELHO',
  glyph: '醉',
  engine: 4,
  desc: 'Embriaguez: o velho bebe da cabaça (↓ + especial) e a barra baixa sozinha. Sóbrio, bate reto e pouco. Alegre, o cambaleio esquiva golpes altos. Bêbado, bate de ângulos tortos, alcança mais e emenda o fim dos combos numa queda. Passou do ponto, tropeça sozinho num golpe a cada três, mas a queda ainda acerta.',
  stats: {
    hp: 1000, walkF: 240, walkB: 212, run: 610,
    dashV: 1040, dashF: 15, dashInv: [2, 9], bdashV: 940, bdashF: 18, bdashInv: [1, 11],
    jumpV: 1300, jump2V: 1060, jumpX: 340, airAccel: 2400, airMax: 370, jumpPre: 4,
    gravity: 3300, fallMax: 1560, maxJumps: 2, weight: 0.96,
    airDashes: 1, airDashV: 980, airDashF: 14, airDashInv: [1, 6], wallJumpX: 620,
  },
  rig: { scale: 0.95, weapon: 'sigil', lw: 13, tw: 15, hr: 21 },
  look: {
    accent: '#c9772a', ghost: '#f4dfb4', tint: '#e0544a', glowRGB: '250,190,110',
    smear: 0.9, smearRGB: '214,150,70',
    // a túnica gasta: aba de trás e aba da frente, curtas e esfiapadas; a da frente passa por cima da perna
    cloth: [
      { type: 'waist', cols: 5, rows: 4, w: 40, len: 40, color: '#a77d3e', edge: '#2a1708', line: 'rgba(42,23,8,0.45)', sheen: 'rgba(255,230,170,0.22)', tatter: 0.34, wind: 90, lift: 0.22, flare: 0.34, grav: 2000, seed: 23 },
      { type: 'strip', bone: ['hip', 'kF'], at: 0.04, cols: 3, rows: 4, w: 28, len: 38, color: '#b98c47', edge: '#2a1708', line: 'rgba(42,23,8,0.42)', tatter: 0.4, wind: 80, lift: 0.18, flare: 0.3, grav: 2000, layer: 'front', seed: 7 },
    ],
    skin: { base: '#dca677', shade: '#b07a4e', hi: '#f1c79c', line: '#2b160a', cheek: '#e2544a', nose: '#d4584a', lip: '#8a3328', vein: '#c78e62' },
    robe: { base: '#b98c47', shade: '#8e6530', hi: '#e2bd78', edge: '#2a1708', lining: '#6e2a20', patchA: '#3f5a78', patchB: '#9c3a2a', stitch: '#f1dfb0' },
    pants: { base: '#3c4150', shade: '#272b36', hi: '#5c6476', edge: '#11131a', wrap: '#d9c7a0' },
    sash: { base: '#9a2c22', shade: '#6a1a14', hi: '#d0574a', edge: '#2a0a06' },
    straw: { base: '#d9b46a', shade: '#a98440', line: '#4a3210', cord: '#7a4a1e' },
    hair: { base: '#f2efe6', shade: '#c7c2b4', line: '#5a5244' },
    gourd: { base: '#c9772a', shade: '#8c4a14', hi: '#f2b45c', line: '#3a1c06', cord: '#b8282a', cordDark: '#6e1214', cork: '#8a5a2c', tassel: '#d8352f' },
  },
  poses: jarPoses({
    // guarda do bêbado: peso na perna de trás, a ponta do pé da frente mal toca o chão, o punho da taça perto da boca e a outra
    // mão segurando a barriga. Encurvado: o tronco cai para a frente e a cabeça vem junto
    ready: { hip: [-8, -80], ln: 14, hd: 12, hF: [40, 12], hB: [4, 32], fF: [30, -3], fB: [-30, 0], aux: 1, nk: 1 },
    guard: { hip: [-10, -74], ln: 24, hd: 16, hF: [30, -12], hB: [22, 8], fF: [34, 0], fB: [-34, 0], aux: 2, nk: 2 },
    run: { hip: [10, -76], ln: 30, hd: -2, hF: [-4, 20], hB: [-34, 12], fF: [18, 0], fB: [-18, 0], aux: 1 },
    // ---- locomoção ----
    jarCrouch: { hip: [-4, -54], ln: 26, hd: 8, hF: [30, 18], hB: [-12, 26], fF: [34, 0], fB: [-32, 0], aux: 1, nk: 1 },
    jarRise: { hip: [0, -94], ln: -6, hd: -12, hF: [30, -40], hB: [-30, -10], fF: [18, -34], fB: [-12, -12], aux: 1 },
    jarFall: { hip: [0, -90], ln: 10, hd: 6, hF: [34, -18], hB: [-34, -6], fF: [22, -14], fB: [-18, -2], aux: 1 },
    jarTuck: { hip: [0, -86], ln: 30, hd: 14, hF: [24, 20], hB: [16, 24], fF: [22, -46], fB: [4, -40], aux: 2, nk: 2 },
    jarLand: { hip: [-6, -52], ln: 30, hd: 10, hF: [36, 24], hB: [-22, 30], fF: [38, 0], fB: [-44, 0], aux: 5, nk: 5 },
    // o dash é um tropeço para a frente: o corpo vai antes dos pés
    jarDash: { hip: [16, -62], ln: 40, hd: -8, hF: [40, 26], hB: [-40, -4], fF: [54, -6], fB: [-46, -8], aux: 5 },
    jarHop: { hip: [-12, -86], ln: -18, hd: 4, hF: [30, -20], hB: [-26, 6], fF: [24, -18], fB: [-24, -24], aux: 1 },
    jarAirDash: { hip: [0, -88], ln: 36, hd: -10, hF: [36, 6], hB: [-40, 4], fF: [20, -34], fB: [-46, -18], aux: 5 },
    jarWall: { hip: [-14, -74], ln: -10, hd: 8, hF: [30, 0], hB: [-34, -26], fF: [12, -34], fB: [-34, -8], aux: 5 },
    jarWallKick: { hip: [8, -86], ln: 30, hd: -12, hF: [-28, 10], hB: [-44, 4], fF: [16, -44], fB: [-44, -10], aux: 1 },
    // ---- cenas ----
    // entrada: dormindo sentado no chão, abraçado à cabaça; um soluço acorda, um gole, levanta trocando as pernas e brinda
    jarSitSleep: { hip: [0, -26], ln: 40, hd: 34, hF: [26, 24], hB: [12, 30], fF: [42, 0], fB: [30, -4], aux: 3, nk: 1 },
    jarSitHic: { hip: [0, -30], ln: 14, hd: -6, hF: [30, 10], hB: [8, 26], fF: [42, 0], fB: [30, -4], aux: 3, nk: 1 },
    jarSitSip: { hip: [-2, -30], ln: -2, hd: -34, hF: [10, -30], hB: [6, 26], fF: [42, 0], fB: [30, -4], aux: 3, nk: 1 },
    jarStandUp: { hip: [6, -64], ln: 44, hd: 14, hF: [44, 18], hB: [-6, 40], fF: [36, 0], fB: [-20, 0], aux: 3, nk: 5 },
    jarWobble: { hip: [-12, -82], ln: -16, hd: -10, hF: [40, -8], hB: [-38, -18], fF: [24, -4], fB: [-24, 0], aux: 3, nk: 5 },
    jarToast: { hip: [-4, -84], ln: -4, hd: -16, hF: [36, -58], hB: [10, 18], fF: [28, 0], fB: [-28, 0], aux: 3, nk: 1 },
    // vitória: bebe de cabeça para trás, ri segurando a barriga, perde o equilíbrio e senta rindo, com a cabaça erguida
    jarDrinkUp: { hip: [-6, -84], ln: -14, hd: -40, hF: [12, -36], hB: [8, 22], fF: [26, 0], fB: [-28, 0], aux: 3, nk: 1 },
    jarLaugh: { hip: [-4, -82], ln: -16, hd: -26, hF: [30, -2], hB: [14, 22], fF: [26, 0], fB: [-28, 0], aux: 3, nk: 5 },
    jarLaughB: { hip: [2, -80], ln: 18, hd: 10, hF: [34, 8], hB: [18, 24], fF: [28, 0], fB: [-26, 0], aux: 3, nk: 5 },
    jarSitToast: { hip: [-10, -28], ln: -10, hd: -18, hF: [34, -54], hB: [-30, 24], fF: [46, -6], fB: [36, 0], aux: 3, nk: 5 },
  }),
  anims: {
    prejump: { k: [[0, 'ready'], [4, 'jarCrouch', 'o']], blend: 2 },
    jump: { k: [[0, 'jarCrouch'], [4, 'jarRise', 'o'], [20, 'jarFall', 'sine']], blend: 1 },
    jumpB: { k: [[0, 'jarCrouch'], [4, { p: 'jarRise', ln: -16 }, 'o'], [20, 'jarFall', 'sine']], blend: 1 },
    fall: { k: [[0, 'jarFall'], [14, { p: 'jarFall', hd: 10, fB: [-16, -6] }, 'sine']], blend: 5 },
    // o pulo duplo é uma cambalhota torta: gira mais devagar no meio, como quem perdeu a conta
    jump2: { k: [[0, { p: 'jarTuck', rot: 0, gh: 0.4 }], [4, { p: 'jarTuck', rot: 100 }, 'i2'], [10, { p: 'jarTuck', rot: 200 }, 'sine'], [14, { p: 'jarTuck', rot: 320 }, 'o2'], [20, { p: 'jarFall', rot: 360, gh: 0 }, 'sine']], blend: 1 },
    jump2b: { k: [[0, { p: 'jarTuck', rot: 0, gh: 0.4 }], [4, { p: 'jarTuck', rot: -100 }, 'i2'], [10, { p: 'jarTuck', rot: -200 }, 'sine'], [14, { p: 'jarTuck', rot: -320 }, 'o2'], [20, { p: 'jarFall', rot: -360, gh: 0 }, 'sine']], blend: 1 },
    land: { k: [[0, { p: 'jarLand', sq: 0.88 }], [4, { p: 'jarLand', sq: 1 }, 'o'], [8, { p: 'jarLand', hip: [4, -58], ln: 22 }, 'sine'], [14, 'ready', 'sine']], blend: 1 },
    dash: { k: [[0, 'ready'], [2, { p: 'jarDash', gh: 0.9 }, 'o'], [11, { p: 'jarDash', gh: 0.6, ln: 46 }], [16, { p: 'ready', gh: 0 }, 'sine']], blend: 1 },
    backdash: { k: [[0, 'ready'], [3, { p: 'jarHop', gh: 0.8 }, 'o'], [12, { p: 'jarHop', gh: 0.4 }], [18, { p: 'ready', gh: 0 }, 'sine']], blend: 2 },
    airdash: { k: [[0, { p: 'jarAirDash', gh: 1 }], [3, { p: 'jarAirDash', gh: 1 }, 'o'], [11, { p: 'jarAirDash', gh: 0.6 }], [16, { p: 'jarFall', gh: 0 }, 'sine']], blend: 1 },
    wallSlide: { k: [[0, { p: 'jarWall', sq: 0.94 }], [4, { p: 'jarWall', sq: 1 }, 'o'], [30, { p: 'jarWall', hd: 12 }, 'sine']], blend: 2 },
    wallJump: { k: [[0, 'jarWall'], [2, 'jarWallKick', 'snap'], [7, { p: 'jarTuck', rot: -130 }, 'o'], [14, { p: 'jarTuck', rot: -320 }], [20, { p: 'jarFall', rot: -360 }, 'sine']], blend: 1 },
    brake: { k: [[0, { p: 'skid', hF: [38, -6], hB: [-30, 10], aux: 5, nk: 1 }], [7, {}], [12, 'ready', 'sine']], blend: 3 },
    // entrada: cochilando sentado; o soluço acorda, um gole, levanta trocando as pernas e brinda para o oponente
    intro: {
      k: [
        [0, 'jarSitSleep'], [22, { p: 'jarSitSleep', hd: 38 }, 'sine'], [40, { p: 'jarSitSleep', hd: 30 }, 'sine'],
        [46, 'jarSitHic', 'snap'], [58, { p: 'jarSitHic', hd: -2 }, 'sine'], [70, 'jarSitSip', 'o'], [88, { p: 'jarSitSip', hd: -40 }, 'sine'],
        [100, 'jarStandUp', 'o'], [114, 'jarWobble', 'sine'], [124, { p: 'jarWobble', ln: 10, hip: [6, -80] }, 'sine'],
        [134, 'jarToast', 'o'], [150, { p: 'jarToast', hd: -8 }, 'sine'], [164, 'ready', 'sine'],
      ],
      blend: 1,
    },
    // vitória: bebe, ri, perde o equilíbrio e senta rindo com a cabaça erguida
    victory: {
      k: [
        [0, 'ready'], [14, 'jarDrinkUp', 'o'], [40, { p: 'jarDrinkUp', hd: -46 }, 'sine'], [52, 'jarLaugh', 'o'], [62, 'jarLaughB', 'sine'],
        [72, 'jarLaugh', 'sine'], [82, 'jarLaughB', 'sine'], [96, { p: 'jarWobble', ln: -24 }, 'o'], [112, 'jarSitToast', 'i2'], [150, { p: 'jarSitToast', hF: [40, -62] }, 'sine'],
      ],
      blend: 3,
    },
  },
};

// respiração de velho: o peito sobe pouco, a mão da taça treme de leve; o cambaleio vem do aparelho (draw-zui-rig.js)
CHAR_DEFS.zui.look.idleFn = (out, t) => {
  out[PX['hip.1']] += Math.sin(t * 1.6) * 1.4;
  out[PX['hF.1']] += Math.sin(t * 2.3) * 2.4;
  out[PX['hF.0']] += Math.sin(t * 7.1) * 0.6;
  out[PX['hB.1']] += Math.sin(t * 1.6 + 0.8) * 2;
  out[PX.hd] += Math.sin(t * 0.8) * 2.2;
};
