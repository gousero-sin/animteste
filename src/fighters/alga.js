// The Ocean Dawn — Sargaça, a Floresta que Anda (MOTOR 4.5). Uma floresta de kelp que soltou do fundo e aprendeu a andar.
// Alta e esguia, sem rosto: a cabeça é um nó de hastes de onde cai (e SOBE, pelo empuxo das bolsas de ar) a cabeleira de
// onze fitas; tronco de hastes trançadas com vãos; ombros largos pelo manto de folhas; pés que são raízes abertas em dedos.
// Anda inclinada, como alga em correnteza. Não tem pressa: enrola o rival aos poucos, uma parte do corpo de cada vez — o
// ENROSCO, a mecânica dela (moves/alga.js) — e colhe quando ele está todo preso.
// No rig a arma é `sigil`: `pl`/`pa` põem a ponta da FITA (a junta `sigil`) em relação à mão da frente; pl 0 = a fita
// solta, que só a física desenha (draw-alga-rig.js). Desenho em draw-alga.js, perfil de movimento em draw-alga-motion.js,
// efeitos em fx/alga*.js e sons em audio/sfx-alga.js.
'use strict';

// limites de membro (o corpo em cadeia gira membro esticado demais em pausas longas)
const ALG_LEG_MAX = 86, ALG_ARM_MAX = 62;
function algFit(p) {
  const q = Object.assign({}, p);
  if (q.hip) {
    let hy = q.hip[1];
    for (const f of ['fF', 'fB']) {
      if (!q[f] || q[f][1] < -2) continue;
      const dx = q[f][0] - q.hip[0], need = q[f][1] - Math.sqrt(Math.max(0, ALG_LEG_MAX * ALG_LEG_MAX - dx * dx));
      if (hy < need) hy = need;
    }
    q.hip = [q.hip[0], hy];
    for (const f of ['fF', 'fB']) {
      if (!q[f]) continue;
      const dx = q[f][0] - q.hip[0], dy = q[f][1] - q.hip[1], d = Math.hypot(dx, dy);
      if (d > ALG_LEG_MAX) q[f] = [q.hip[0] + dx / d * ALG_LEG_MAX, q.hip[1] + dy / d * ALG_LEG_MAX];
    }
  }
  for (const h of ['hF', 'hB']) {
    if (!q[h]) continue;
    const d = Math.hypot(q[h][0], q[h][1]);
    if (d > ALG_ARM_MAX) q[h] = [q[h][0] / d * ALG_ARM_MAX, q[h][1] / d * ALG_ARM_MAX];
  }
  return q;
}
// toda pose declara a fita (pl/pa), o brilho e o giro: senão o ajuste de uma chave vaza para as seguintes
function algPoses(lib) {
  const out = {};
  for (const k in lib) out[k] = algFit(Object.assign({ pl: 0, pa: 0, glow: 0, rot: 0 }, lib[k]));
  return out;
}

// o que a alga faz com quem ela prende: membros colados ao corpo, de cabeça para baixo, girando como carretel, erguido
Object.assign(GENERIC_ANIMS, {
  // os membros presos: os braços colados ao tronco, as pernas juntas; o corpo se debate devagar
  algBound: {
    k: [[0, { hip: [0, -84], ln: 4, hd: -10, hF: [10, 34], hB: [-6, 36], fF: [6, 0], fB: [-6, 0] }],
      [9, { hip: [-4, -82], ln: -10, hd: -22, hF: [12, 30], hB: [-4, 32], fF: [8, -6], fB: [-4, 0] }, 'sine'],
      [20, { hip: [3, -85], ln: 12, hd: 2, hF: [8, 36], hB: [-8, 34], fF: [6, 0], fB: [-6, -4] }, 'sine'],
      [30, { hip: [0, -84], ln: 4, hd: -10, hF: [10, 34], hB: [-6, 36], fF: [6, 0], fB: [-6, 0] }, 'sine']],
    blend: 3,
  },
  // de cabeça para baixo, pendurado pelos tornozelos (Jardim Rasteiro, Raiz Exposta)
  algHung: {
    k: [[0, { hip: [0, -86], ln: 6, hd: 12, hF: [16, 56], hB: [-12, 54], fF: [6, -2], fB: [-6, 0], rot: 160 }],
      [10, { hip: [0, -86], ln: -6, hd: 22, hF: [26, 50], hB: [-20, 58], fF: [6, -2], fB: [-6, 0], rot: 176 }, 'sine'],
      [20, { hip: [0, -86], ln: 6, hd: 12, hF: [16, 56], hB: [-12, 54], fF: [6, -2], fB: [-6, 0], rot: 166 }, 'sine']],
    blend: 3,
  },
  // girando como um carretel, enrolado na fita (Costura)
  algSpool: {
    k: [[0, { hip: [0, -84], ln: 2, hd: -8, hF: [10, 32], hB: [-8, 34], fF: [6, 0], fB: [-6, 0], turn: 0 }],
      [6, { hip: [0, -86], ln: 2, hd: -6, hF: [10, 32], hB: [-8, 34], fF: [6, 0], fB: [-6, 0], turn: 1 }, 'l'],
      [12, { hip: [0, -84], ln: 2, hd: -8, hF: [10, 32], hB: [-8, 34], fF: [6, 0], fB: [-6, 0], turn: 2 }, 'l'],
      [18, { hip: [0, -86], ln: 2, hd: -6, hF: [10, 32], hB: [-8, 34], fF: [6, 0], fB: [-6, 0], turn: 3 }, 'l'],
      [24, { hip: [0, -84], ln: 2, hd: -8, hF: [10, 32], hB: [-8, 34], fF: [6, 0], fB: [-6, 0], turn: 4 }, 'l']],
    blend: 2,
  },
  // erguido pelas bolsas de ar: os pés pedalam no vazio, os braços procuram chão
  algLifted: {
    k: [[0, { hip: [0, -88], ln: -8, hd: -18, hF: [30, -18], hB: [-26, -10], fF: [14, -12], fB: [-12, -2] }],
      [12, { hip: [0, -90], ln: 4, hd: -10, hF: [36, 4], hB: [-34, -22], fF: [20, -20], fB: [-16, 4] }, 'sine'],
      [24, { hip: [0, -88], ln: -8, hd: -18, hF: [30, -18], hB: [-26, -10], fF: [14, -12], fB: [-12, -2] }, 'sine']],
    blend: 3,
  },
});

CHAR_DEFS.alga = {
  id: 'alga',
  name: 'Sargaça, a Floresta que Anda',
  short: 'SARGAÇA',
  glyph: '藻',
  engine: 4.5,
  desc: 'Cada acerto enrola uma volta de alga no rival: pernas lentas, braços fracos, pulo baixo. Presas as três, o especial colhe tudo.',
  stats: {
    hp: 980, walkF: 230, walkB: 205, run: 560,
    dashV: 920, dashF: 15, dashInv: [2, 8], bdashV: 860, bdashF: 16, bdashInv: [1, 10],
    jumpV: 1240, jump2V: 980, jumpX: 320, airAccel: 2300, airMax: 360, jumpPre: 4,
    gravity: 3350, fallMax: 1380, maxJumps: 2, weight: 0.95,
    airDashes: 1, airDashV: 900, airDashF: 16, wallJumpX: 600,
  },
  rig: { scale: 1.07, lw: 12, tw: 15, hr: 19, weapon: 'sigil' },
  look: {
    accent: '#8fbf4a', ghost: '#b9dd8a', tint: '#8fbf4a', glowRGB: '190,230,140',
    smear: 1, smearRGB: '61,90,42',
    kelp: { base: '#3d5a2a', deep: '#1f3b2c', hi: '#6f8f3f', vein: '#a9c76a', ink: '#0f1a12' },
    amber: { base: '#d9a441', hi: '#f3d48a', deep: '#8a5a1c' },
    foam: '#e8f2d8',
    // o manto: o pano é a física (pesado e molhado); as folhas são desenhadas por cima dele em draw-alga.js, por isso
    // o pano em si é transparente
    cloth: [
      { type: 'strip', bone: ['neck', 'hip'], at: 0.06, cols: 5, rows: 7, w: 64, len: 132, color: 'rgba(0,0,0,0)', line: 'rgba(0,0,0,0)', tatter: 0.35, wind: 160, lift: 0.25, flare: 0.9, grav: 2300, layer: 'back', seed: 31 },
      { type: 'strip', bone: ['neck', 'hip'], at: 0.16, cols: 3, rows: 6, w: 34, len: 100, color: 'rgba(0,0,0,0)', line: 'rgba(0,0,0,0)', tatter: 0.2, wind: 220, lift: 0.3, flare: 0.8, grav: 2100, layer: 'back', seed: 47 },
    ],
  },
  poses: algPoses({
    // em guarda: alta, inclinada para a frente como alga na correnteza; a mão da frente baixa, a fita pendendo dela
    ready: { hip: [-2, -83], ln: 14, hd: -10, hF: [40, 4], hB: [-26, 22], fF: [24, 0], fB: [-26, 0] },
    guard: { hip: [-6, -80], ln: 6, hd: -2, hF: [30, -30], hB: [22, -14], fF: [26, 0], fB: [-28, 0] },
    run: { hip: [14, -78], ln: 32, hd: -18, hF: [-22, 26], hB: [-40, 12], fF: [24, 0], fB: [-26, -10] },
    // ---- assinatura ----
    algReady: { hip: [0, -78], ln: 22, hd: -16, hF: [44, 12], hB: [-34, 8], fF: [30, 0], fB: [-34, 0] },
    // o balanço lento: o corpo para o outro lado, fora de fase com a cabeleira
    algSway: { hip: [-8, -82], ln: 4, hd: 6, hF: [32, -4], hB: [-30, 14], fF: [28, 0], fB: [-32, 0] },
    // a colheita: os dois braços puxando para trás, como quem arranca a rede
    algReap: { hip: [-16, -74], ln: -16, hd: 10, hF: [-12, -18], hB: [-38, -8], fF: [36, 0], fB: [-36, 0] },
    algAlert: { hip: [-4, -76], ln: 18, hd: -12, hF: [40, -22], hB: [12, -6], fF: [32, 0], fB: [-36, 0] },
    // ---- locomoção ----
    algCrouch: { hip: [0, -54], ln: 26, hd: -12, hF: [30, 28], hB: [-26, 26], fF: [30, 0], fB: [-32, 0] },
    algRise: { hip: [0, -90], ln: 4, hd: -16, hF: [28, -44], hB: [-30, -24], fF: [14, -30], fB: [-14, -10] },
    algApex: { hip: [0, -90], ln: 14, hd: -4, hF: [34, -14], hB: [-34, -20], fF: [18, -34], fB: [-14, -22] },
    algFall: { hip: [0, -90], ln: 10, hd: -2, hF: [38, -24], hB: [-38, -30], fF: [20, -14], fB: [-18, -4] },
    algTuck: { hip: [0, -88], ln: 30, hd: 10, hF: [24, 10], hB: [10, 18], fF: [22, -46], fB: [0, -38] },
    algLand: { hip: [2, -50], ln: 30, hd: -8, hF: [40, 26], hB: [-36, 18], fF: [32, 0], fB: [-34, 0] },
    // a freada: as raízes cravam, o corpo continua um pouco e volta, como haste na onda
    algBrake: { hip: [-14, -64], ln: 30, hd: -14, hF: [46, 10], hB: [-20, 22], fF: [40, 0], fB: [-26, 0] },
    // deitada na própria correnteza
    algDash: { hip: [16, -62], ln: 48, hd: -24, hF: [-26, 26], hB: [-40, 16], fF: [40, 0], fB: [-54, -12] },
    algHop: { hip: [-12, -86], ln: -12, hd: 4, hF: [34, -8], hB: [-22, 16], fF: [22, -22], fB: [-26, -30] },
    algAirDash: { hip: [0, -88], ln: 54, hd: -26, hF: [-32, 24], hB: [-46, 12], fF: [-22, -40], fB: [-46, -28] },
    algWall: { hip: [-14, -74], ln: -8, hd: 6, hF: [30, 4], hB: [-30, -26], fF: [12, -34], fB: [-34, -8] },
    algWallKick: { hip: [8, -86], ln: 32, hd: -14, hF: [-24, 14], hB: [-40, 4], fF: [16, -44], fB: [-44, -10] },
    // ---- apanhando: dobra como haste e volta ----
    algHitHi: { hip: [-10, -80], ln: -30, hd: -26, hF: [24, 20], hB: [-40, 6], fF: [28, 0], fB: [-34, 0] },
    algHitMid: { hip: [-16, -68], ln: 48, hd: 28, hF: [6, 44], hB: [-18, 42], fF: [30, 0], fB: [-40, 0] },
    algHitLow: { hip: [-6, -60], ln: 30, hd: -14, hF: [42, 18], hB: [-30, 8], fF: [14, -16], fB: [-40, 0] },
    // ---- cenas ----
    algStand: { hip: [0, -86], ln: 8, hd: -6, hF: [14, 56], hB: [-10, 56], fF: [14, 0], fB: [-14, 0] },
    // o feixe fechado no chão (antes de desenrolar na entrada)
    algBundle: { hip: [0, -38], ln: 60, hd: 30, hF: [16, 30], hB: [4, 34], fF: [18, 0], fB: [-10, 0] },
    // a reverência da floresta (vitória): dobra inteira para a frente, os braços abertos como folhas
    algBow: { hip: [-6, -74], ln: 56, hd: 18, hF: [30, 30], hB: [-40, -4], fF: [24, 0], fB: [-30, 0] },
    algOpen: { hip: [0, -86], ln: -6, hd: -18, hF: [40, -46], hB: [-38, -40], fF: [18, 0], fB: [-18, 0], glow: 0.6 },
  }),
  anims: {
    prejump: { k: [[0, 'ready'], [4, 'algCrouch', 'o']], blend: 2 },
    jump: { k: [[0, 'algCrouch'], [5, 'algRise', 'o'], [20, 'algApex', 'sine']], blend: 1 },
    jumpB: { k: [[0, 'algCrouch'], [5, { p: 'algRise', ln: -12 }, 'o'], [20, 'algApex', 'sine']], blend: 1 },
    fall: { k: [[0, 'algApex'], [16, 'algFall', 'sine']], blend: 5 },
    // segundo pulo: uma espiral lenta, a cabeleira girando em volta como alga numa corrente que sobe
    jump2: { k: [[0, { p: 'algTuck', gh: 0.3 }], [6, { p: 'algTuck', rot: 120 }, 'i2'], [14, { p: 'algTuck', rot: 300 }, 'o2'], [24, { p: 'algFall', rot: 360, gh: 0 }, 'sine']], blend: 2 },
    jump2b: { k: [[0, { p: 'algTuck', gh: 0.3 }], [6, { p: 'algTuck', rot: -120 }, 'i2'], [14, { p: 'algTuck', rot: -300 }, 'o2'], [24, { p: 'algFall', rot: -360, gh: 0 }, 'sine']], blend: 2 },
    land: { k: [[0, { p: 'algLand', sq: 0.86 }], [5, { p: 'algLand', sq: 1 }, 'o'], [14, 'ready', 'sine']], blend: 1 },
    dash: { k: [[0, 'ready'], [3, { p: 'algDash', gh: 0.9 }, 'o'], [11, { p: 'algDash', gh: 0.7 }], [16, { p: 'ready', gh: 0 }, 'sine']], blend: 2 },
    backdash: { k: [[0, 'ready'], [3, { p: 'algHop', gh: 0.6 }, 'o'], [12, { p: 'algHop', gh: 0.3 }], [18, { p: 'ready', gh: 0 }, 'sine']], blend: 2 },
    airdash: { k: [[0, { p: 'algAirDash', gh: 1 }], [3, { p: 'algAirDash', gh: 1 }, 'o'], [12, { p: 'algAirDash', gh: 0.5 }], [16, { p: 'algFall', gh: 0 }, 'sine']], blend: 1 },
    wallSlide: { k: [[0, { p: 'algWall', sq: 0.94 }], [4, { p: 'algWall', sq: 1 }, 'o'], [30, { p: 'algWall', hd: 12 }, 'sine']], blend: 2 },
    wallJump: { k: [[0, 'algWall'], [2, 'algWallKick', 'snap'], [8, { p: 'algTuck', rot: -150 }, 'o'], [14, { p: 'algTuck', rot: -320 }], [20, { p: 'algFall', rot: -360 }, 'sine']], blend: 1 },
    // freada: as raízes cravam, o tronco passa do ponto e volta como haste
    brake: { k: [[0, { p: 'algBrake', sq: 0.95 }], [5, { p: 'algBrake', ln: 40, hd: -20, sq: 1 }, 'o'], [11, { p: 'algSway', ln: -2 }, 'sine'], [18, 'ready', 'sine']], blend: 2 },
    // gestos soltos (camada aditiva sobre a guarda): torcer o manto e estourar uma bolsa de ar com os dedos
    'fid.algWring': {
      k: [[0, 'ready'], [8, { p: 'ready', hF: [16, -10], hB: [10, -2], ln: 10 }, 'o'], [14, { p: 'ready', hF: [20, -16], hB: [6, 4], ln: 8, hd: 6 }, 'sine'],
        [20, { p: 'ready', hF: [14, -6], hB: [12, -8], ln: 10, hd: -4 }, 'sine'], [26, { p: 'ready', hF: [20, -16], hB: [6, 4], ln: 8, hd: 6 }, 'sine'], [32, { p: 'ready', hF: [28, 6], hB: [-24, 20] }, 'o'], [42, 'ready', 'sine']],
      blend: 3,
    },
    'fid.algBladder': {
      k: [[0, 'ready'], [8, { p: 'ready', hF: [10, -38], hd: -14, ln: 10 }, 'o'], [14, { p: 'ready', hF: [14, -42], hd: -18 }, 'sine'], [16, { p: 'ready', hF: [22, -34], hd: 4 }, 'snap'],
        [22, { p: 'ready', hF: [34, -6], hd: -6 }, 'o'], [34, 'ready', 'sine']],
      blend: 3,
    },
    // reações próprias: dobra como haste (passa do ponto) e volta
    hitHigh: { k: [[0, { p: 'algHitHi', hd: -14 }], [3, 'algHitHi', 'o'], [8, { p: 'algHitHi', ln: -18, hd: -16 }, 'sine'], [12, { p: 'algHitHi', ln: -34 }, 'sine'], [20, 'ready', 'sine']], blend: 1, hold: 12 },
    hitMid: { k: [[0, { p: 'algHitMid', ln: 28 }], [3, 'algHitMid', 'o'], [8, { p: 'algHitMid', ln: 36 }, 'sine'], [12, { p: 'algHitMid', ln: 52 }, 'sine'], [20, 'ready', 'sine']], blend: 1, hold: 12 },
    hitLow: { k: [[0, 'algHitLow'], [3, { p: 'algHitLow', hip: [-8, -54], ln: 40 }, 'o'], [8, 'algHitLow', 'sine'], [12, { p: 'algHitLow', ln: 36 }, 'sine'], [20, 'ready', 'sine']], blend: 1, hold: 12 },
    // entrada: um feixe fechado no chão que desenrola para cima, a cabeleira subindo pelo empuxo
    intro: {
      k: [
        [0, { p: 'algBundle', sq: 0.7 }], [24, { p: 'algBundle', sq: 0.84 }, 'sine'], [40, { p: 'algCrouch', ln: 40, hd: 20, sq: 0.95 }, 'o'],
        [58, { p: 'algOpen', ln: -14, sq: 1.04 }, 'o'], [78, { p: 'algOpen', hF: [44, -40], hB: [-40, -50] }, 'sine'], [96, { p: 'algSway', glow: 0.3 }, 'sine'],
        [112, { p: 'algStand', ln: 14 }, 'sine'], [126, 'algReady', 'o'], [140, 'ready', 'sine'],
      ],
      blend: 1,
    },
    // vitória: o corpo ondula duas vezes, a mão da frente estoura uma bolsa de ar e ela se curva como a floresta na onda
    victory: {
      k: [[0, 'ready'], [14, 'algSway', 'sine'], [28, 'algReady', 'sine'], [42, 'algSway', 'sine'], [56, { p: 'algOpen', glow: 0.5 }, 'o'],
        [72, { p: 'algOpen', hF: [36, -54] }, 'sine'], [88, { p: 'algBow', glow: 0 }, 'o'], [112, { p: 'algBow', ln: 60 }, 'sine'], [130, { p: 'algBow', ln: 52 }, 'sine']],
      blend: 4,
    },
  },
};

// parada, não para: o corpo balança num ciclo lento (fora de fase com a cabeleira, que é física), o tronco ondula de
// baixo para cima e a mão da frente deriva como folha
CHAR_DEFS.alga.look.idleFn = (out, t) => {
  const w = Math.sin(t * 0.9), w2 = Math.sin(t * 0.9 - 0.8);
  out[PX['hip.0']] += w * 3.4;
  out[PX.ln] += w2 * 4.2;
  out[PX.hd] += Math.sin(t * 0.9 - 1.6) * 5;
  out[PX['hF.0']] += Math.sin(t * 0.9 - 2.2) * 4;
  out[PX['hF.1']] += Math.cos(t * 0.7) * 3;
  out[PX['hB.1']] += Math.sin(t * 0.8 + 1) * 3;
};
