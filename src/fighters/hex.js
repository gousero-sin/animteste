// Versão Final (Edição 4.5) — Feiticeira do Caos (id hex, MOTOR 4.5), refeita do zero. A feiticeira que aposta: o caos
// dela é a sorte, e a sorte está NA MESA, à vista dos dois — dois dados de sangue que viram de face por regras que
// qualquer um conta. Crupiê e jogadora ao mesmo tempo, vendada como a Fortuna.
// Silhueta (lê a 30%): venda carmesim com duas pontas longas, saia-roleta armada em prato (8 gomos carmesim e
// obsidiana, barra de ouro velho, até o joelho) e os dois dados grandes nos ombros. Alta e ereta, cintura fina, salto
// agulha, corpete de obsidiana com cordão de ouro, ombros nus, luvas de ópera; na mão da frente um maço fechado de onde
// a carta de cima desliza como navalha (canal aux; o fio dela é a junta `sigil`, a pl/pa da mão).
// Mecânica (moves/hex.js): O LANCE — Rubro sobe com os acertos dela, Negro com os do rival nela; a dupla na face do
// Negro, com as duas fichas na mesa, decide o que os dados fazem quando ela os joga.
// Desenho em draw-hex*.js; efeitos em fx/hex*.js; sons em audio/sfx-hex.js. O cadastro em CHAR_DEFS acontece no fim de
// moves/hex-combos.js, com o kit inteiro pronto. Prefixo de tudo que é global: fcx (FCX_).
'use strict';

// limites de membro (pose fora do alcance gira o membro em pausas longas)
const FCX_LEG_MAX = 90, FCX_ARM_MAX = 64;
// a carta-lâmina: aux 1 = 44 u para fora do maço
const FCX_CARD_LEN = 44;
function fcxFit(p) {
  const q = Object.assign({}, p);
  if (q.hip) {
    let hy = q.hip[1];
    for (const f of ['fF', 'fB']) {
      if (!q[f] || q[f][1] < -2) continue;
      const dx = q[f][0] - q.hip[0], need = q[f][1] - Math.sqrt(Math.max(0, FCX_LEG_MAX * FCX_LEG_MAX - dx * dx));
      if (hy < need) hy = need;
    }
    q.hip = [q.hip[0], hy];
    for (const f of ['fF', 'fB']) {
      if (!q[f]) continue;
      const dx = q[f][0] - q.hip[0], dy = q[f][1] - q.hip[1], d = Math.hypot(dx, dy);
      if (d > FCX_LEG_MAX) q[f] = [q.hip[0] + dx / d * FCX_LEG_MAX, q.hip[1] + dy / d * FCX_LEG_MAX];
    }
  }
  for (const h of ['hF', 'hB']) {
    if (!q[h]) continue;
    const d = Math.hypot(q[h][0], q[h][1]);
    if (d > FCX_ARM_MAX) q[h] = [q[h][0] / d * FCX_ARM_MAX, q[h][1] / d * FCX_ARM_MAX];
  }
  // a carta acompanha o canal aux: o fio da lâmina (pl) é sempre o comprimento da carta que saiu
  if (q.pl === undefined) q.pl = (q.aux || 0) * FCX_CARD_LEN;
  return q;
}
// toda pose declara brilho, giro, carta (aux/pl/pa), disco da saia (cl), venda erguida (nk) e o giro vertical (turn):
// nenhum canal vaza de uma chave para a seguinte
function fcxPoses(lib) {
  const out = {};
  for (const k in lib) out[k] = fcxFit(Object.assign({ glow: 0, rot: 0, aux: 0, pa: -30, cl: 0, nk: 0, turn: 0 }, lib[k]));
  return out;
}

const FCX_DEF = {
  id: 'hex',
  name: 'Feiticeira do Caos',
  short: 'CAOS',
  glyph: '骰',
  engine: 4.5,
  desc: 'O Lance: dois dados à vista. Acertar vira o Rubro, apanhar ou defender vira o Negro. Dupla com duas fichas na mesa decide o que os dados fazem ao serem jogados; o Avesso vira os dois de uma vez.',
  stats: {
    hp: 980, walkF: 270, walkB: 235, run: 640,
    dashV: 1000, dashF: 14, dashInv: [2, 8], bdashV: 880, bdashF: 15, bdashInv: [1, 9],
    jumpV: 1320, jump2V: 1040, jumpX: 330, airAccel: 2400, airMax: 370, jumpPre: 3,
    gravity: 3300, fallMax: 1500, maxJumps: 2, weight: 0.9,
    airDashes: 1, airDashV: 980, airDashF: 14, wallJumpX: 640,
  },
  rig: { scale: 1.04, lw: 11, tw: 14, hr: 19, weapon: 'sigil' },
  look: {
    accent: '#e0174f', ghost: '#ffc6cf', tint: '#5e0c26', glowRGB: '255,70,120',
    smear: 1, smearRGB: '200,20,63',
    fcx: {
      crimson: '#c8143f', crimsonDeep: '#7d0a26', crimsonHi: '#ef4a6e', obsidian: '#0d0b10', obsidianHi: '#2a2230',
      gold: '#b07a26', goldHi: '#e8b55a', goldDeep: '#6e4a12', bone: '#efe3cf', ink: '#120a0e', rose: '#ffc6cf', wine: '#2c0a18',
    },
    skin: { base: '#e7cbbb', shade: '#b48d7c', hi: '#f8e4d8', line: '#120a0e' },
    // a saia-roleta: o pano é a física (a barra balança pouco, como crinolina); o prato de 8 gomos é do draw-hex.js
    cloth: [
      { type: 'waist', fcx: 'skirt', cols: 8, rows: 3, w: 64, len: 42, color: 'rgba(0,0,0,0)', line: 'rgba(0,0,0,0)', tatter: 0, wind: 90, lift: 1.4, flare: 1.1, grav: 900, seed: 41 },
    ],
  },
  poses: fcxPoses({
    // ereta, o quadril para um lado, o maço na altura do queixo com a carta meio fora, a mão de trás no quadril
    ready: { hip: [2, -86], ln: 2, hd: -4, hF: [24, -26], hB: [-12, 40], fF: [18, 0], fB: [-14, 0], aux: 0.5, pa: -100 },
    guard: { hip: [-2, -80], ln: 4, hd: 0, hF: [30, -30], hB: [16, -16], fF: [26, 0], fB: [-24, 0], aux: 0.3, pa: -90 },
    // corre segurando a saia com a mão de trás, o maço na frente
    run: { hip: [10, -84], ln: 18, hd: -8, hF: [30, -6], hB: [-24, 44], fF: [30, -4], fB: [-32, -14], aux: 0.2, pa: -40 },
    fcxReady: { hip: [2, -86], ln: 2, hd: -4, hF: [24, -26], hB: [-12, 40], fF: [18, 0], fB: [-14, 0], aux: 0.5, pa: -100 },
    // ela sabe: queixo erguido, o maço baixo (dupla quente na mesa)
    fcxSure: { hip: [0, -88], ln: -4, hd: -12, hF: [22, 22], hB: [-12, 40], fF: [16, 0], fB: [-14, 0], aux: 1, pa: 60 },
    // alerta: a carta-lâmina inteira diante da boca, joelhos dobram
    fcxAlert: { hip: [-2, -74], ln: 8, hd: 2, hF: [26, -30], hB: [14, -8], fF: [30, 0], fB: [-28, 0], aux: 1, pa: -10 },
    // ---- locomoção ----
    fcxCrouch: { hip: [0, -54], ln: 18, hd: -6, hF: [30, 14], hB: [-14, 36], fF: [26, 0], fB: [-26, 0], aux: 0.3, pa: -40 },
    // subida: a saia presa entre os joelhos, os braços para cima
    fcxRise: { hip: [0, -92], ln: -2, hd: -10, hF: [18, -52], hB: [-16, -48], fF: [10, -26], fB: [-6, -22], aux: 0.4, pa: -90 },
    // ápice: um quarto de giro, saia em prato bem aberta
    fcxApex: { hip: [0, -90], ln: 10, hd: -6, hF: [44, -14], hB: [-40, -12], fF: [22, -34], fB: [-18, -26], aux: 0.6, pa: -20 },
    // queda: pernas juntas, em ponta
    fcxFall: { hip: [0, -90], ln: 4, hd: -4, hF: [30, -20], hB: [-28, -8], fF: [6, -6], fB: [-2, -10], aux: 0.4, pa: -60 },
    fcxTuck: { hip: [0, -88], ln: 22, hd: 8, hF: [24, 10], hB: [8, 18], fF: [22, -46], fB: [2, -40], aux: 0.2, pa: -40 },
    fcxLand: { hip: [2, -60], ln: 18, hd: -6, hF: [34, 6], hB: [-26, 22], fF: [26, 0], fB: [-26, 0], aux: 0.3, pa: -30 },
    // freada: gira no salto, a saia passa e volta
    fcxBrake: { hip: [-12, -72], ln: -12, hd: 6, hF: [36, -18], hB: [-34, 6], fF: [40, 0], fB: [-20, 0], aux: 0.6, pa: -50 },
    fcxDash: { hip: [14, -70], ln: 30, hd: -14, hF: [44, -10], hB: [-30, 30], fF: [36, 0], fB: [-48, -16], aux: 1, pa: 0 },
    fcxHop: { hip: [-10, -86], ln: -10, hd: 2, hF: [26, -20], hB: [-22, 24], fF: [18, -18], fB: [-22, -28], aux: 0.4, pa: -70 },
    fcxAirDash: { hip: [0, -88], ln: 38, hd: -18, hF: [50, -10], hB: [-36, 10], fF: [-14, -36], fB: [-34, -26], aux: 1, pa: 0 },
    fcxWall: { hip: [-12, -76], ln: -8, hd: 6, hF: [28, -8], hB: [-30, -24], fF: [12, -32], fB: [-30, -6], aux: 0.3, pa: -60 },
    fcxWallKick: { hip: [8, -86], ln: 28, hd: -12, hF: [-20, 12], hB: [-36, 4], fF: [16, -44], fB: [-40, -10], aux: 0.3, pa: -60 },
    // ---- apanhando: a cabeça vai primeiro, as pontas da venda chicoteiam (aparelho) ----
    fcxHitHi: { hip: [-10, -82], ln: -22, hd: -26, hF: [30, 10], hB: [-36, 4], fF: [24, 0], fB: [-30, 0] },
    fcxHitMid: { hip: [-12, -70], ln: 34, hd: 18, hF: [16, 34], hB: [-10, 36], fF: [24, 0], fB: [-34, 0] },
    fcxHitLow: { hip: [-6, -62], ln: 26, hd: -8, hF: [36, 14], hB: [-30, 8], fF: [14, -14], fB: [-34, 0] },
    // ---- cenas ----
    fcxStand: { hip: [0, -88], ln: 0, hd: -2, hF: [16, 40], hB: [-12, 42], fF: [10, 0], fB: [-10, 0], aux: 0 },
    // a reverência da crupiê: um pé atrás, o maço no peito
    fcxBow: { hip: [-4, -78], ln: 26, hd: 18, hF: [16, 10], hB: [-30, 26], fF: [16, 0], fB: [-34, 0], aux: 0 },
    // corta o maço com uma mão só, o braço erguido
    fcxCutUp: { hip: [0, -88], ln: -2, hd: -10, hF: [30, -50], hB: [-14, 40], fF: [14, 0], fB: [-12, 0], aux: 0.2, pa: -90 },
    fcxCatch: { hip: [0, -86], ln: -6, hd: -16, hF: [34, -34], hB: [-30, -30], fF: [14, 0], fB: [-14, 0], aux: 0 },
    // a venda erguida (vitória e supremo): a mão de trás na testa
    fcxUnveil: { hip: [0, -88], ln: -4, hd: -8, hF: [24, 10], hB: [6, -40], fF: [14, 0], fB: [-12, 0], aux: 0, nk: 1 },
    fcxBlow: { hip: [0, -88], ln: 6, hd: 6, hF: [20, -20], hB: [-12, 40], fF: [14, 0], fB: [-12, 0], aux: 0, nk: 1 },
    // a Roda da Fortuna: a saia vira disco, os braços abertos como o raio da roleta
    fcxWheel: { hip: [0, -90], ln: 0, hd: -6, hF: [50, -24], hB: [-50, -22], fF: [8, -8], fB: [-6, -4], glow: 0.6, aux: 1, pa: -10, cl: 1 },
  }),
  anims: {
    prejump: { k: [[0, 'ready'], [3, 'fcxCrouch', 'o']], blend: 2 },
    jump: { k: [[0, 'fcxCrouch'], [4, 'fcxRise', 'o'], [20, 'fcxFall', 'sine']], blend: 1 },
    jumpB: { k: [[0, 'fcxCrouch'], [4, { p: 'fcxRise', ln: -10 }, 'o'], [20, 'fcxFall', 'sine']], blend: 1 },
    fall: { k: [[0, 'fcxFall'], [14, { p: 'fcxFall', hd: 4 }, 'sine']], blend: 5 },
    // segundo pulo: a pirueta de passarela (uma volta inteira, as pernas juntas)
    jump2: { k: [[0, { p: 'fcxApex', gh: 0.4 }], [5, { p: 'fcxTuck', rot: 140 }, 'i2'], [11, { p: 'fcxTuck', rot: 300 }, 'o2'], [18, { p: 'fcxFall', rot: 360, gh: 0 }, 'sine']], blend: 1 },
    jump2b: { k: [[0, { p: 'fcxApex', gh: 0.4 }], [5, { p: 'fcxTuck', rot: -140 }, 'i2'], [11, { p: 'fcxTuck', rot: -300 }, 'o2'], [18, { p: 'fcxFall', rot: -360, gh: 0 }, 'sine']], blend: 1 },
    land: { k: [[0, { p: 'fcxLand', sq: 0.86 }], [4, { p: 'fcxLand', sq: 1 }, 'o'], [12, 'ready', 'sine']], blend: 1 },
    dash: { k: [[0, 'ready'], [2, { p: 'fcxDash', gh: 1 }, 'o'], [10, { p: 'fcxDash', gh: 0.6 }], [14, { p: 'ready', gh: 0 }, 'sine']], blend: 1 },
    backdash: { k: [[0, 'ready'], [3, { p: 'fcxHop', gh: 0.5 }, 'o'], [11, { p: 'fcxHop', gh: 0.2 }], [16, { p: 'ready', gh: 0 }, 'sine']], blend: 2 },
    airdash: { k: [[0, { p: 'fcxAirDash', gh: 1 }], [3, { p: 'fcxAirDash', gh: 1 }, 'o'], [11, { p: 'fcxAirDash', gh: 0.5 }], [15, { p: 'fcxFall', gh: 0 }, 'sine']], blend: 1 },
    wallSlide: { k: [[0, { p: 'fcxWall', sq: 0.94 }], [4, { p: 'fcxWall', sq: 1 }, 'o'], [30, { p: 'fcxWall', hd: 10 }, 'sine']], blend: 2 },
    wallJump: { k: [[0, 'fcxWall'], [2, 'fcxWallKick', 'snap'], [6, { p: 'fcxTuck', rot: -140 }, 'o'], [12, { p: 'fcxTuck', rot: -330 }], [18, { p: 'fcxFall', rot: -360 }, 'sine']], blend: 1 },
    brake: { k: [[0, { p: 'fcxBrake', sq: 0.95 }], [5, { p: 'fcxBrake', hip: [-16, -70], sq: 1 }, 'o'], [10, 'fcxReady', 'sine'], [16, 'ready', 'sine']], blend: 2 },
    // gestos soltos (camada aditiva sobre a guarda): embaralhar em ponte, cortar o maço com uma mão, peteleco no dado
    'fid.fcxRiffle': {
      k: [[0, 'ready'], [6, { p: 'ready', hF: [22, -6], hB: [8, -4], aux: 0 }, 'o'], [12, { p: 'ready', hF: [30, -14], hB: [4, -10], aux: 0 }, 'sine'],
        [18, { p: 'ready', hF: [20, -4], hB: [10, -2], aux: 0 }, 'sine'], [24, { p: 'ready', hF: [30, -16], hB: [4, -12], aux: 0 }, 'sine'], [36, 'ready', 'sine']],
      blend: 3,
    },
    'fid.fcxCut': {
      k: [[0, 'ready'], [5, { p: 'ready', hF: [30, -34], aux: 0 }, 'o'], [9, { p: 'ready', hF: [34, -38], aux: 0.9, pa: -150 }, 'snap'], [13, { p: 'ready', hF: [30, -34], aux: 0.9, pa: -40 }, 'snap'],
        [18, { p: 'ready', hF: [26, -28], aux: 0.3 }, 'o'], [28, 'ready', 'sine']],
      blend: 3,
    },
    'fid.fcxTap': {
      k: [[0, 'ready'], [6, { p: 'ready', hB: [-20, -40], hd: -10 }, 'o'], [10, { p: 'ready', hB: [-26, -46], hd: -14 }, 'snap'], [16, { p: 'ready', hB: [-20, -36], hd: -8 }, 'o'], [28, 'ready', 'sine']],
      blend: 3,
    },
    // reações próprias: a cabeça vai primeiro; as pontas da venda chicoteiam e cartas caem do maço (aparelho e efeito)
    hitHigh: { k: [[0, { p: 'fcxHitHi', hd: -14 }], [3, 'fcxHitHi', 'o'], [9, { p: 'fcxHitHi', hd: -20 }], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    hitMid: { k: [[0, { p: 'fcxHitMid', ln: 20 }], [3, 'fcxHitMid', 'o'], [9, { p: 'fcxHitMid', hd: 14 }], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    hitLow: { k: [[0, 'fcxHitLow'], [3, { p: 'fcxHitLow', hip: [-8, -56], ln: 32 }, 'o'], [9, 'fcxHitLow'], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    // entrada: corta o maço com uma mão, as cartas voam em arco e voltam; os dois dados caem do alto e pousam nos ombros
    intro: {
      k: [
        [0, { p: 'fcxStand', hd: 8 }], [12, 'fcxCutUp', 'o'], [18, { p: 'fcxCutUp', aux: 1, pa: -170 }, 'snap'], [24, { p: 'fcxCutUp', aux: 1, pa: -10 }, 'snap'],
        [34, { p: 'fcxCutUp', hF: [40, -40], aux: 0 }, 'o'], [52, { p: 'fcxCatch' }, 'sine'], [64, { p: 'fcxCatch', hF: [24, -24] }, 'o'],
        [76, { p: 'fcxCatch', hd: -24 }, 'sine'], [86, { p: 'fcxBow', sq: 0.97 }, 'o'], [110, { p: 'fcxBow', hd: 22 }, 'sine'], [124, 'fcxReady', 'o'], [136, 'ready', 'sine'],
      ],
      blend: 1,
    },
    // vitória: tira a venda, sopra o dado Rubro na palma e o deixa cair mostrando seis
    victory: {
      k: [[0, 'ready'], [12, { p: 'fcxUnveil', nk: 0 }, 'o'], [26, 'fcxUnveil', 'snap'], [40, { p: 'fcxBlow', hF: [22, -22] }, 'o'], [54, { p: 'fcxBlow', hF: [24, -24], hd: 10 }, 'sine'],
        [64, { p: 'fcxBlow', hF: [40, 10] }, 'snap'], [80, { p: 'fcxBlow', hd: -6, hF: [30, 16] }, 'o'], [110, { p: 'fcxBlow', hd: -10, hF: [28, 18] }, 'sine']],
      blend: 4,
    },
  },
};

const FCX_BALL_POSE = { hip: [0, -64], ln: 62, hd: 40, hF: [26, 34], hB: [16, 40], fF: [30, -50], fB: [18, -46] };
// reações do rival nas cenas da Feiticeira (valem para o elenco inteiro; só usam poses da biblioteca comum)
Object.assign(GENERIC_ANIMS, {
  // a bola da roleta: encolhido de verdade (joelhos no peito, braços abraçando as canelas, cabeça baixa), girando
  fcxBall: {
    k: [[0, { p: 'roll', ...FCX_BALL_POSE, rot: 0 }], [10, { p: 'roll', ...FCX_BALL_POSE, rot: 180 }, 'l'], [20, { p: 'roll', ...FCX_BALL_POSE, rot: 360 }, 'l']],
    loop: true, len: 20, blend: 3,
  },
  // preso na gaiola do Terno: de pé, os braços colados ao corpo, sacudindo
  fcxCaged: {
    k: [[0, { p: 'stand', ln: -4, hd: -8, hF: [10, 40], hB: [-6, 40] }], [4, { p: 'stand', ln: 4, hd: 6, hF: [14, 36], hB: [-10, 38] }, 'sine'], [8, { p: 'stand', ln: -4, hd: -8, hF: [10, 40], hB: [-6, 40] }, 'sine']],
    loop: true, len: 8, blend: 2,
  },
  // a ficha que gira (Ficha que Gira): os pés ficam no chão e o corpo inteiro deita em volta deles como ficha que perde
  // o giro (o quadril desce e recua na medida da inclinação), girando no eixo de pé
  fcxSpun: {
    k: [[0, { p: 'stagger', rot: 0, turn: 0 }], [6, { p: 'stagger', rot: -12, hip: [-18, -84], turn: 1 }, 'l'], [12, { p: 'stagger', rot: -26, hip: [-38, -78], turn: 2 }, 'l'],
      [18, { p: 'stagger', rot: -44, hip: [-60, -62], turn: 3 }, 'l'], [24, { p: 'stagger', rot: -64, hip: [-78, -40], turn: 4 }, 'l']],
    blend: 2,
  },
  // de cabeça para baixo (Puxar o Pano)
  fcxFlipped: {
    k: [[0, { p: 'flyBack', rot: 0 }], [8, { p: 'flyBack', rot: 120 }, 'o'], [16, { p: 'flyBack', rot: 180 }, 'sine']],
    blend: 2,
  },
});

// parada na mesa: o quadril troca de lado devagar e o salto bate (o calcanhar da frente sobe e desce no ritmo)
FCX_DEF.look.idleFn = (out, t) => {
  out[PX['hip.0']] += Math.sin(t * 0.9) * 2.2;
  out[PX.ln] -= Math.sin(t * 0.9) * 1.4;
  out[PX.hd] += Math.sin(t * 0.9 + 0.8) * 1.6;
  out[PX['fF.1']] -= Math.max(0, Math.sin(t * 3.1)) * 3.2;
  out[PX['hF.1']] += Math.sin(t * 1.8 + 0.4) * 1.4;
};
