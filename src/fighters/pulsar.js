// 7. Pulsara, a Estrela Giratória — MOTOR 4.5 (Kinesis). Uma estrela de nêutrons que dança: pequena, densa, sempre na
// meia-ponta, cabeça redonda branco-azulada, duas fitas de luz opostas saindo da cabeça (o eixo dela) e um saiote curto e
// duro em anel na cintura (o campo magnético), que abre como prato quando ela gira. Luta sem arma: mira com a volta.
// A mecânica (O FAROL: dois feixes que giram em volta dela; o tiro sai para onde o feixe aponta) está em moves/pulsar.js.
// `aux` é a forma das mãos: 0 mão de bailarina (dedos juntos, curva), 1 punho, 2 mão aberta em leque, 3 a mão que agarra.
// O desenho fica em draw-pulsar.js e draw-pulsar-rig.js; o jeito de se mover em draw-pulsar-motion.js; efeitos em
// fx/pulsar*.js; sons em audio/sfx-pulsar.js.
'use strict';

// limites de membro: perna esticada demais gira o joelho em pausas longas
const PLS_LEG_MAX = 89, PLS_ARM_MAX = 63;
function plsFit(p) {
  const q = Object.assign({}, p);
  if (q.hip) {
    let hy = q.hip[1];
    for (const f of ['fF', 'fB']) {
      if (!q[f] || q[f][1] < -2) continue;
      const dx = q[f][0] - q.hip[0], need = q[f][1] - Math.sqrt(Math.max(0, PLS_LEG_MAX * PLS_LEG_MAX - dx * dx));
      if (hy < need) hy = need;
    }
    q.hip = [q.hip[0], hy];
    for (const f of ['fF', 'fB']) {
      if (!q[f]) continue;
      const dx = q[f][0] - q.hip[0], dy = q[f][1] - q.hip[1], d = Math.hypot(dx, dy);
      if (d > PLS_LEG_MAX) q[f] = [q.hip[0] + dx / d * PLS_LEG_MAX, q.hip[1] + dy / d * PLS_LEG_MAX];
    }
  }
  for (const h of ['hF', 'hB']) {
    if (!q[h]) continue;
    const d = Math.hypot(q[h][0], q[h][1]);
    if (d > PLS_ARM_MAX) q[h] = [q[h][0] / d * PLS_ARM_MAX, q[h][1] / d * PLS_ARM_MAX];
  }
  return q;
}
// toda pose declara a forma das mãos e o brilho (senão o ajuste de uma chave vaza para as seguintes)
function plsPoses(lib) {
  const out = {};
  for (const k in lib) out[k] = plsFit(Object.assign({ aux: 0, glow: 0 }, lib[k]));
  return out;
}

// o que a rotação dela faz com quem apanha: girar como pião, rodar nos braços dela, subir na hélice
Object.assign(GENERIC_ANIMS, {
  // pião em pé: o corpo gira no próprio eixo, os braços soltos abrindo com a força
  plsTop: {
    k: [[0, { hip: [0, -84], ln: 6, hd: 8, hF: [40, -6], hB: [-36, -2], fF: [10, 0], fB: [-8, 0], turn: 0 }],
      [6, { hip: [0, -86], ln: 2, hd: 4, hF: [46, -14], hB: [-42, -10], fF: [6, -4], fB: [-6, 0], turn: 0.5 }, 'l'],
      [12, { hip: [0, -84], ln: 6, hd: 8, hF: [40, -6], hB: [-36, -2], fF: [10, 0], fB: [-8, 0], turn: 1 }, 'l'],
      [18, { hip: [0, -86], ln: 2, hd: 4, hF: [46, -14], hB: [-42, -10], fF: [6, -4], fB: [-6, 0], turn: 1.5 }, 'l'],
      [24, { hip: [0, -84], ln: 6, hd: 8, hF: [40, -6], hB: [-36, -2], fF: [10, 0], fB: [-8, 0], turn: 2 }, 'l']],
    blend: 2,
  },
  // rodando no ar preso pela mão dela (pas de deux, troca de polo): esticado, a cabeça para trás
  plsTwirl: {
    k: [[0, { hip: [0, -88], ln: -14, hd: -16, hF: [44, -40], hB: [-40, 6], fF: [20, -18], fB: [-24, -6], turn: 0 }],
      [8, { hip: [0, -88], ln: -18, hd: -20, hF: [50, -44], hB: [-44, 10], fF: [26, -26], fB: [-28, -12], turn: 0.66 }, 'l'],
      [16, { hip: [0, -88], ln: -14, hd: -16, hF: [44, -40], hB: [-40, 6], fF: [20, -18], fB: [-24, -6], turn: 1.33 }, 'l'],
      [24, { hip: [0, -88], ln: -14, hd: -16, hF: [44, -40], hB: [-40, 6], fF: [20, -18], fB: [-24, -6], turn: 2 }, 'l']],
    blend: 2,
  },
  // subindo na hélice: encolhido, os braços para cima, girando devagar
  plsHelix: {
    k: [[0, { hip: [0, -86], ln: 18, hd: 12, hF: [30, -50], hB: [-24, -52], fF: [16, -30], fB: [-6, -20], turn: 0 }],
      [10, { hip: [0, -86], ln: 22, hd: 14, hF: [34, -46], hB: [-28, -48], fF: [20, -36], fB: [-4, -26], turn: 1 }, 'l'],
      [20, { hip: [0, -86], ln: 18, hd: 12, hF: [30, -50], hB: [-24, -52], fF: [16, -30], fB: [-6, -20], turn: 2 }, 'l']],
    blend: 2,
  },
});

CHAR_DEFS.pulsar = {
  id: 'pulsar',
  name: 'Pulsara, a Estrela Giratória',
  short: 'PULSARA',
  glyph: '脈',
  engine: 4.5,
  desc: 'Dois feixes giram nela como um farol: o tiro sai para onde o feixe aponta, reto, para cima ou para baixo. Acertar acelera o Giro; apanhar o freia.',
  stats: {
    hp: 960, walkF: 285, walkB: 250, run: 640,
    dashV: 1020, dashF: 14, dashInv: [2, 8], bdashV: 940, bdashF: 16, bdashInv: [1, 10],
    jumpV: 1320, jump2V: 1080, jumpX: 330, airAccel: 2500, airMax: 370, jumpPre: 4,
    gravity: 3300, fallMax: 1600, maxJumps: 2, weight: 0.9,
    airDashes: 1, airDashV: 960, airDashF: 16, wallJumpX: 660,
  },
  rig: { scale: 0.92, lw: 12, tw: 15, hr: 18, weapon: null },
  look: {
    accent: '#39c8ff', ghost: '#9fe6ff', tint: '#39c8ff', glowRGB: '120,210,255',
    smear: 0.95, smearRGB: '217,75,208',
    // o saiote: curto, duro, quase sem peso; abre como prato no giro. As faixas dos tornozelos: duas tiras curtas
    cloth: [
      { type: 'waist', cols: 7, rows: 3, w: 58, len: 24, color: '#d94bd0', edge: '#3a0c38', line: 'rgba(70,10,66,0.5)', sheen: 'rgba(255,214,250,0.35)', tatter: 0, wind: 60, lift: 0.6, flare: 1, grav: 260, seed: 5 },
      { type: 'strip', bone: ['kF', 'fF'], at: 0.82, cols: 2, rows: 4, w: 7, len: 30, color: '#39c8ff', edge: '#0c3248', line: 'rgba(10,40,70,0.4)', tatter: 0.1, wind: 120, lift: 0.3, flare: 0.4, grav: 700, layer: 'front', seed: 8 },
      { type: 'strip', bone: ['kB', 'fB'], at: 0.82, cols: 2, rows: 4, w: 7, len: 30, color: '#2aa3d6', edge: '#0c3248', line: 'rgba(10,40,70,0.4)', tatter: 0.1, wind: 120, lift: 0.3, flare: 0.4, grav: 700, seed: 13 },
    ],
    skin: { base: '#dff4ff', shade: '#a9cfe6', hi: '#ffffff', line: '#101622', dark: '#24324a' },
    suit: { base: '#1b2436', shade: '#101622', hi: '#3a4c6e', seam: '#39c8ff', edge: '#06090f' },
    field: { base: '#d94bd0', shade: '#8e2a88', hi: '#ffb3f6', ink: '#3a0c38' },
    beam: { core: '#ffffff', cyan: '#39c8ff', rgb: '120,210,255', mag: '217,75,208' },
    ink: '#101622',
  },
  poses: plsPoses({
    // quinta posição na meia-ponta: os pés cruzados, um braço em arco na frente, o outro baixo e aberto
    ready: { hip: [-2, -86], ln: 2, hd: -6, hF: [32, -26], hB: [-30, 16], fF: [12, 0], fB: [-8, 0], aux: 0 },
    guard: { hip: [-6, -80], ln: -2, hd: 4, hF: [24, -34], hB: [22, -20], fF: [26, 0], fB: [-22, 0], aux: 1 },
    run: { hip: [12, -84], ln: 18, hd: -8, hF: [-26, -10], hB: [-40, 0], fF: [26, -10], fB: [-34, -18], aux: 0 },
    // ---- assinatura ----
    plsReady: { hip: [-2, -86], ln: 2, hd: -6, hF: [32, -26], hB: [-30, 16], fF: [12, 0], fB: [-8, 0] },
    // arabesque: a perna de trás alta e reta, o tronco inclinado para a frente, os braços longos
    plsArabesque: { hip: [0, -84], ln: 30, hd: -14, hF: [56, -20], hB: [-50, -12], fF: [4, 0], fB: [-84, -46] },
    // braços cruzados no peito: o giro rápido
    plsClosed: { hip: [0, -88], ln: 0, hd: -4, hF: [12, 4], hB: [16, 0], fF: [6, -2], fB: [-4, 0], aux: 1 },
    // attitude: a perna de trás dobrada no alto, um braço em coroa
    plsAttitude: { hip: [0, -86], ln: 12, hd: -10, hF: [14, -62], hB: [-48, -10], fF: [6, 0], fB: [-60, -58] },
    // reverência: a perna de trás cruza atrás, o tronco desce, um braço varre o chão
    plsBow: { hip: [-6, -72], ln: 34, hd: 22, hF: [36, 30], hB: [-46, -8], fF: [16, 0], fB: [-36, 0] },
    // ---- locomoção ----
    // plié: os joelhos abrem para fora, o quadril desce reto
    plsPlie: { hip: [-2, -64], ln: 4, hd: 0, hF: [36, -6], hB: [-34, 4], fF: [26, 0], fB: [-24, 0] },
    // subida: tudo esticado, as pontas apontadas, braços em quinta no alto
    plsRise: { hip: [0, -96], ln: -4, hd: -10, hF: [8, -60], hB: [-4, -60], fF: [6, 0], fB: [-6, -8] },
    // ápice: um passé no ar, os braços abrindo em coroa
    plsApex: { hip: [0, -92], ln: 2, hd: -6, hF: [34, -50], hB: [-34, -46], fF: [10, -40], fB: [-6, -6] },
    // queda: os braços descem abertos, as pernas se esticam procurando o chão
    plsFall: { hip: [0, -90], ln: 6, hd: 2, hF: [44, -6], hB: [-42, -2], fF: [14, -10], fB: [-12, -2] },
    plsTuck: { hip: [0, -88], ln: 4, hd: -4, hF: [10, 2], hB: [14, -2], fF: [16, -40], fB: [-4, -10], aux: 1 },
    plsLand: { hip: [-2, -60], ln: 14, hd: 4, hF: [44, 6], hB: [-42, 10], fF: [28, 0], fB: [-26, 0] },
    // chassé: desliza baixa, a perna de trás estica e a de frente leva
    plsDash: { hip: [16, -70], ln: 24, hd: -10, hF: [44, -24], hB: [-50, -6], fF: [56, 0], fB: [-50, -8] },
    plsHop: { hip: [-14, -92], ln: -10, hd: 4, hF: [40, -30], hB: [-36, -30], fF: [10, -24], fB: [-22, -6] },
    plsAirDash: { hip: [0, -90], ln: 26, hd: -8, hF: [50, -10], hB: [-50, -6], fF: [26, -20], fB: [-56, -30] },
    plsWall: { hip: [-12, -78], ln: -8, hd: 8, hF: [30, -40], hB: [-30, -20], fF: [12, -34], fB: [-30, -4] },
    plsWallKick: { hip: [8, -88], ln: 24, hd: -10, hF: [40, -40], hB: [-46, -10], fF: [20, -50], fB: [-56, -16] },
    // freada: o corpo para, os braços e o tronco passam do ponto para a frente
    plsBrake: { hip: [-10, -76], ln: 20, hd: -12, hF: [54, -20], hB: [16, -36], fF: [34, 0], fB: [-24, 0] },
    // alerta: desce da ponta, os braços fecham na frente do peito
    plsAlert: { hip: [-6, -78], ln: -4, hd: 6, hF: [22, -30], hB: [18, -16], fF: [24, 0], fB: [-22, 0], aux: 1 },
    // ---- cenas ----
    plsCurl: { hip: [0, -46], ln: 50, hd: 30, hF: [24, 40], hB: [16, 44], fF: [20, 0], fB: [-18, 0] },
    plsPointe: { hip: [0, -90], ln: -2, hd: -16, hF: [6, -62], hB: [-6, -62], fF: [4, 0], fB: [-2, -12] },
    plsOpenArms: { hip: [0, -88], ln: -2, hd: -12, hF: [56, -26], hB: [-56, -24], fF: [8, 0], fB: [-8, 0], aux: 2 },
  }),
  anims: {
    // plié antes de todo pulo; a subida estica até a ponta
    prejump: { k: [[0, 'ready'], [4, { p: 'plsPlie', sq: 0.9 }, 'o']], blend: 1 },
    jump: { k: [[0, { p: 'plsPlie', sq: 0.9 }], [3, { p: 'plsRise', sq: 1.06 }, 'o'], [12, 'plsApex', 'sine'], [24, 'plsFall', 'sine']], blend: 1 },
    jumpB: { k: [[0, { p: 'plsPlie', sq: 0.9 }], [3, { p: 'plsRise', ln: -12, sq: 1.06 }, 'o'], [12, { p: 'plsApex', ln: -8 }, 'sine'], [24, 'plsFall', 'sine']], blend: 1 },
    fall: { k: [[0, 'plsFall'], [18, { p: 'plsFall', hF: [48, -14], hB: [-46, -10], fB: [-14, -6] }, 'sine']], blend: 5 },
    // segundo pulo: uma pirueta no ar, os braços fecham no meio e abrem para frear
    jump2: { k: [[0, { p: 'plsTuck', turn: 0, gh: 0.3 }], [5, { p: 'plsClosed', fF: [8, -36], turn: 0.8 }, 'i2'], [12, { p: 'plsClosed', fF: [8, -36], turn: 1.8 }, 'l'], [16, { p: 'plsApex', turn: 2, gh: 0 }, 'o'], [26, 'plsFall', 'sine']], blend: 1 },
    jump2b: { k: [[0, { p: 'plsTuck', turn: 0, gh: 0.3 }], [5, { p: 'plsClosed', fF: [8, -36], turn: -0.8 }, 'i2'], [12, { p: 'plsClosed', fF: [8, -36], turn: -1.8 }, 'l'], [16, { p: 'plsApex', turn: -2, gh: 0 }, 'o'], [26, 'plsFall', 'sine']], blend: 1 },
    land: { k: [[0, { p: 'plsLand', sq: 0.88 }], [4, { p: 'plsLand', sq: 1 }, 'o'], [13, 'ready', 'sine']], blend: 1 },
    dash: { k: [[0, 'ready'], [2, { p: 'plsDash', gh: 0.8 }, 'o'], [10, { p: 'plsDash', gh: 0.4 }], [15, { p: 'ready', gh: 0 }, 'sine']], blend: 1 },
    backdash: { k: [[0, 'ready'], [3, { p: 'plsHop', gh: 0.6 }, 'o'], [11, { p: 'plsHop', gh: 0.3 }], [17, { p: 'ready', gh: 0 }, 'sine']], blend: 2 },
    airdash: { k: [[0, { p: 'plsAirDash', gh: 1 }], [3, { p: 'plsAirDash', gh: 0.9 }, 'o'], [11, { p: 'plsAirDash', gh: 0.5 }], [16, { p: 'plsFall', gh: 0 }, 'sine']], blend: 1 },
    wallSlide: { k: [[0, { p: 'plsWall', sq: 0.94 }], [4, { p: 'plsWall', sq: 1 }, 'o'], [30, { p: 'plsWall', hd: 12 }, 'sine']], blend: 2 },
    wallJump: { k: [[0, 'plsWall'], [2, 'plsWallKick', 'snap'], [7, { p: 'plsClosed', turn: -0.9 }, 'o'], [13, { p: 'plsClosed', turn: -1.8 }], [19, { p: 'plsFall', turn: -2 }, 'sine']], blend: 1 },
    brake: { k: [[0, { p: 'plsBrake' }], [7, { p: 'plsBrake', hF: [58, -30], ln: 24 }, 'o'], [15, 'ready', 'sine']], blend: 3 },
    // gestos soltos (camada do 4.5): uma pirueta curta no lugar e ajeitar a fita
    'fid.plsTurn': { k: [[0, 'ready'], [6, { p: 'plsPlie', hF: [20, -10], hB: [18, -6] }, 'o'], [10, { p: 'plsClosed', fF: [8, -40], turn: 0.7 }, 'i2'], [18, { p: 'plsClosed', fF: [8, -40], turn: 1.7 }, 'l'], [22, { p: 'plsOpenArms', turn: 2 }, 'o'], [23, { p: 'plsOpenArms', turn: 0 }], [36, 'ready', 'sine']], blend: 2 },
    'fid.plsRibbon': { k: [[0, 'ready'], [10, { p: 'ready', hF: [8, -62], hd: 14, ln: 6 }, 'o'], [18, { p: 'ready', hF: [30, -58], hd: -4 }, 'snap'], [24, { p: 'ready', hF: [40, -40], hd: -10 }, 'o'], [40, 'ready', 'sine']], blend: 2 },
    // entrada: cai do alto girando como um pião de luz, crava a ponta, abre os braços e fecha na quinta
    intro: {
      k: [
        [0, { p: 'plsPointe', hip: [0, -320], fF: [4, -230], fB: [-2, -242], turn: 0 }], [16, { p: 'plsPointe', hip: [0, -230], fF: [4, -140], fB: [-2, -152], turn: 4 }, 'l'],
        [32, { p: 'plsPointe', hip: [0, -140], fF: [4, -50], fB: [-2, -62], turn: 8 }, 'l'], [44, { p: 'plsPointe', turn: 12 }, 'o'], [56, { p: 'plsClosed', turn: 14 }, 'o'],
        [70, { p: 'plsOpenArms', turn: 16 }, 'o'], [92, { p: 'plsBow', turn: 16 }, 'sine'], [118, { p: 'plsArabesque', turn: 16 }, 'sine'], [140, { p: 'ready', turn: 16 }, 'sine'],
      ],
      blend: 1,
    },
    // vitória: três voltas, fecha numa arabesque e desce na reverência
    victory: {
      k: [[0, 'ready'], [10, { p: 'plsPlie', turn: 0 }, 'o'], [16, { p: 'plsClosed', fF: [8, -40], turn: 1 }, 'i2'], [34, { p: 'plsClosed', fF: [8, -40], turn: 6 }, 'l'], [44, { p: 'plsArabesque', turn: 6 }, 'o'], [80, { p: 'plsArabesque', turn: 6, hd: -20 }, 'sine'], [104, { p: 'plsBow', turn: 6 }, 'sine'], [150, { p: 'plsBow', turn: 6, hd: 26 }, 'sine']],
      blend: 3,
    },
  },
};

// parado: na meia-ponta, o peito pulsa devagar, a mão da frente desenha um arco pequeno, a cabeça segue
CHAR_DEFS.pulsar.look.idleFn = (out, t) => {
  const b = Math.sin(t * 2.2);
  out[PX['hip.1']] += b * 1.2;
  out[PX.ln] += Math.sin(t * 1.1) * 1.4;
  out[PX.hd] += Math.sin(t * 0.8) * 2;
  out[PX['hF.0']] += Math.sin(t * 1.3) * 3;
  out[PX['hF.1']] += Math.cos(t * 1.3) * 2.4;
  out[PX['hB.1']] += b * 1.6;
};
