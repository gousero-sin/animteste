// The Ocean Dawn · Ipupiara, o Afogador da Costa (id ipu, prefixo ipu) — MOTOR 4.5. O monstro das lendas do litoral,
// que sai do mar de madrugada e mata abraçando. O maior do elenco: tronco em barril, pescoço que não existe, cabeça de
// foca com bigodes longos e olhos claros e redondos, braços que vão até o joelho com mãos de dedos unidos por pele,
// pernas curtas. Pele preta, lisa e molhada, com uma faixa de luz no dorso e contorno claro para não sumir no escuro.
// Ele não tem pressa nem raiva: chega perto, abraça, e o resto é falta de ar — o AFOGAMENTO, a mecânica dele
// (moves/ipu.js): a bolha d'água na cabeça do rival e a barra de Ar que ele guarda do rival.
// No rig a arma é `sigil`: a mão da frente, enorme (`pl`/`pa` levam a palma para longe no Caldo e nos agarrões).
// Desenho em draw-ipu.js e draw-ipu-rig.js (crina de água, bigodes, papo, rede), perfil em draw-ipu-motion.js;
// efeitos em fx/ipu*.js; sons em audio/sfx-ipu.js.
'use strict';

// limites de membro (o corpo em cadeia gira membro esticado demais em pausas longas)
const IPU_LEG_MAX = 86, IPU_ARM_MAX = 63;
function ipuFit(p) {
  const q = Object.assign({}, p);
  if (q.hip) {
    let hy = q.hip[1];
    for (const f of ['fF', 'fB']) {
      if (!q[f] || q[f][1] < -2) continue;
      const dx = q[f][0] - q.hip[0], need = q[f][1] - Math.sqrt(Math.max(0, IPU_LEG_MAX * IPU_LEG_MAX - dx * dx));
      if (hy < need) hy = need;
    }
    q.hip = [q.hip[0], hy];
    for (const f of ['fF', 'fB']) {
      if (!q[f]) continue;
      const dx = q[f][0] - q.hip[0], dy = q[f][1] - q.hip[1], d = Math.hypot(dx, dy);
      if (d > IPU_LEG_MAX) q[f] = [q.hip[0] + dx / d * IPU_LEG_MAX, q.hip[1] + dy / d * IPU_LEG_MAX];
    }
  }
  for (const h of ['hF', 'hB']) {
    if (!q[h]) continue;
    const d = Math.hypot(q[h][0], q[h][1]);
    if (d > IPU_ARM_MAX) q[h] = [q[h][0] / d * IPU_ARM_MAX, q[h][1] / d * IPU_ARM_MAX];
  }
  return q;
}
// toda pose declara a palma (pl/pa), o brilho (glow) e o giro (rot): senão o ajuste de uma chave vaza para as seguintes
function ipuPoses(lib) {
  const out = {};
  for (const k in lib) out[k] = ipuFit(Object.assign({ pl: 0, pa: 0, glow: 0, rot: 0 }, lib[k]));
  return out;
}

// as reações de quem ele pega (toda chave zera o giro, senão o giro do voo da reação anterior vaza e o rival fica
// deitado no ar): abraçado (erguido, braços presos, pernas batendo), afogado (tonto, as mãos no pescoço,
// tossindo), sentado (Puxão nos Pés) e com a cabeça afundada (Três Caldos)
Object.assign(GENERIC_ANIMS, {
  // abraçado: o tranco (a cabeça vai para trás), depois erguido de pé contra o peito dele, braços presos e pernas batendo
  // (começa direto daqui, sem a reação de voo genérica: o giro dela deitava o rival no ar)
  ipuHeld: {
    k: [[0, { rot: 0, hip: [-4, -86], ln: -22, hd: -34, hF: [10, 30], hB: [-16, 30], fF: [10, -6], fB: [-14, 0] }],
      [8, { rot: 0, hip: [0, -96], ln: -4, hd: -26, hF: [10, 22], hB: [-10, 24], fF: [26, -26], fB: [-20, -2] }, 'o'],
      [16, { rot: 0, hip: [0, -94], ln: -8, hd: -20, hF: [12, 24], hB: [-12, 26], fF: [8, -4], fB: [-4, -24] }, 'sine'],
      [24, { rot: 0, hip: [0, -96], ln: -4, hd: -26, hF: [10, 22], hB: [-10, 24], fF: [26, -26], fB: [-20, -2] }, 'sine']],
    loop: true, len: 24, blend: 2,
  },
  // abraçado de frente (o Abraço): tirado do chão um palmo, peito no peito dele, a cabeça abaixo da cabeça de foca,
  // jogada para trás; os dois braços presos dentro do abraço, as mãos empurrando a barriga dele (nada no rosto); as
  // pernas penduradas batendo
  ipuHugged: {
    k: [[0, { rot: 0, hip: [-4, -70], ln: -8, hd: -26, hF: [14, 26], hB: [6, 30], fF: [8, -6], fB: [-10, -2] }],
      [8, { rot: 0, hip: [2, -66], ln: -10, hd: -32, hF: [18, 22], hB: [10, 26], fF: [16, -20], fB: [-12, -6] }, 'o'],
      [16, { rot: 0, hip: [2, -66], ln: -7, hd: -28, hF: [14, 28], hB: [4, 32], fF: [4, -8], fB: [-2, -22] }, 'sine'],
      [24, { rot: 0, hip: [2, -66], ln: -10, hd: -32, hF: [18, 22], hB: [10, 26], fF: [16, -20], fB: [-12, -6] }, 'sine']],
    loop: true, len: 24, blend: 2,
  },
  ipuDrowned: {
    k: [[0, { rot: 0, hip: [-6, -78], ln: 30, hd: 26, hF: [14, -30], hB: [6, -34], fF: [20, 0], fB: [-24, 0] }],
      [10, { rot: 0, hip: [-8, -74], ln: 44, hd: 34, hF: [16, -26], hB: [8, -30], fF: [20, 0], fB: [-24, 0] }, 'o'],
      [16, { rot: 0, hip: [-6, -80], ln: 18, hd: 10, hF: [18, -36], hB: [8, -38], fF: [20, 0], fB: [-24, 0] }, 'snap'],
      [30, { rot: 0, hip: [-6, -76], ln: 36, hd: 30, hF: [14, -28], hB: [6, -32], fF: [20, 0], fB: [-24, 0] }, 'sine'],
      [44, { rot: 0, hip: [-6, -78], ln: 30, hd: 26, hF: [14, -30], hB: [6, -34], fF: [20, 0], fB: [-24, 0] }, 'sine']],
    loop: true, len: 44, blend: 3,
  },
  ipuSeated: {
    k: [[0, { rot: 0, hip: [0, -30], ln: -24, hd: -10, hF: [30, 10], hB: [-30, 20], fF: [56, -6], fB: [40, 0] }],
      [6, { rot: 0, hip: [0, -24], ln: -30, hd: -16, hF: [26, 6], hB: [-36, 24], fF: [60, -10], fB: [44, -2] }, 'o']],
    blend: 2,
  },
  ipuDunked: {
    k: [[0, { rot: 0, hip: [-8, -74], ln: 56, hd: 30, hF: [26, 34], hB: [-6, 38], fF: [22, 0], fB: [-28, 0] }],
      [5, { rot: 0, hip: [-10, -66], ln: 70, hd: 40, hF: [30, 44], hB: [-4, 46], fF: [22, 0], fB: [-28, 0] }, 'o']],
    blend: 1,
  },
});

CHAR_DEFS.ipu = {
  id: 'ipu',
  name: 'Ipupiara, o Afogador da Costa',
  short: 'IPUPIARA',
  glyph: '溺',
  engine: 4.5,
  desc: 'Agarrões e golpes marcados põem uma bolha d\'água na cabeça do rival. Sem Ar, ele fica tonto, à espera do abraço.',
  stats: {
    hp: 1180, walkF: 220, walkB: 185, run: 520,
    dashV: 860, dashF: 17, dashInv: [2, 8], bdashV: 760, bdashF: 17, bdashInv: [1, 9],
    jumpV: 1140, jump2V: 880, jumpX: 300, airAccel: 2000, airMax: 320, jumpPre: 4,
    gravity: 3550, fallMax: 1650, maxJumps: 2, weight: 1.35,
    airDashes: 1, airDashV: 860, airDashF: 15, wallJumpX: 560,
  },
  rig: { scale: 1.18, weapon: 'sigil', lw: 19, tw: 30, hr: 23 },
  look: {
    accent: '#7fc4d6', ghost: '#7fc4d6', tint: '#7fc4d6', glowRGB: '170,220,230',
    smear: 0.9, smearRGB: '58,69,77',
    seal: { base: '#0e1216', wet: '#3a454d', hi: '#8fa3ad', line: '#05080a' },
    eye: { base: '#e9f3f0', iris: '#1a2a30', hi: '#ffffff' },
    water: { base: '#7fc4d6', hi: '#d4f1f7', deep: '#2f6f86', foam: '#eef9fb' },
    shell: { base: '#b9b3a1', shade: '#7d7766', hi: '#ece6d3' },
    // a rede de pesca no ombro: só física (o desenho dela é a malha de draw-ipu.js)
    cloth: [
      { type: 'strip', bone: ['neck', 'sh'], at: 0.5, cols: 5, rows: 5, w: 34, len: 46, color: 'rgba(0,0,0,0)', line: 'rgba(0,0,0,0)', tatter: 0, wind: 60, lift: 0, flare: 1.3, grav: 900, layer: 'back', seed: 31 },
    ],
  },
  poses: ipuPoses({
    // guarda: o barril curvado para a frente, as mãos enormes penduradas abaixo da cintura, o peso nos dois pés
    ready: { hip: [0, -66], ln: 20, hd: -4, hF: [28, 52], hB: [-6, 56], fF: [30, 0], fB: [-32, 0] },
    guard: { hip: [-4, -64], ln: 10, hd: 6, hF: [34, -6], hB: [26, 6], fF: [30, 0], fB: [-32, 0] },
    run: { hip: [10, -66], ln: 34, hd: -14, hF: [26, 44], hB: [-28, 46], fF: [24, 0], fB: [-30, -8] },
    // ---- assinatura ----
    ipuReady: { hip: [0, -64], ln: 24, hd: -8, hF: [32, 50], hB: [-4, 56], fF: [32, 0], fB: [-34, 0] },
    // braços abertos antes do agarrão: o aviso para o rival
    ipuOpen: { hip: [-4, -68], ln: 8, hd: -10, hF: [50, -30], hB: [-44, -26], fF: [32, 0], fB: [-36, 0] },
    // o abraço de urso: o barril joga o peso para trás para tirar o rival do chão, peito com peito; os dois braços passam
    // em volta do rival e as mãos se fecham nas costas dele (o da frente por cima do rival, desenhado depois dele: veja
    // ipuHugArm em fx/ipu-combo.js); a cabeça de foca fica por cima do ombro do rival. No aperto o barril vai mais para
    // trás e os braços entram mais. Na tela, as mãos vão até as costas do rival medidas no esqueleto dele
    // (ipuHugArmPts em draw-ipu.js); estas poses valem para o corpo e para quando o rival não tem vista.
    ipuHug: { hip: [-8, -72], ln: 16, hd: -18, hF: [54, 34], hB: [58, 6], fF: [30, 0], fB: [-40, 0] },
    ipuSqueeze: { hip: [-10, -70], ln: 12, hd: -26, hF: [52, 36], hB: [57, 8], fF: [30, 0], fB: [-42, 0], glow: 0.6 },
    // inspira: o peito sobe, a cabeça vai para trás, a barriga enche
    ipuInhale: { hip: [-6, -70], ln: -14, hd: -26, hF: [26, 30], hB: [-26, 32], fF: [30, 0], fB: [-34, 0], glow: 0.4 },
    ipuAlert: { hip: [-2, -62], ln: 16, hd: -6, hF: [40, 12], hB: [10, 24], fF: [32, 0], fB: [-36, 0] },
    // ---- locomoção ----
    ipuCrouch: { hip: [0, -46], ln: 30, hd: -10, hF: [30, 50], hB: [-20, 52], fF: [32, 0], fB: [-34, 0] },
    ipuRise: { hip: [0, -84], ln: 6, hd: -12, hF: [30, -40], hB: [-30, -36], fF: [16, -26], fB: [-14, -14] },
    ipuApex: { hip: [0, -86], ln: 16, hd: 4, hF: [44, -10], hB: [-42, -8], fF: [18, -34], fB: [-16, -30] },
    ipuFall: { hip: [0, -84], ln: 20, hd: 6, hF: [42, 14], hB: [-40, 16], fF: [24, -14], fB: [-22, -6] },
    ipuTuck: { hip: [0, -80], ln: 40, hd: 18, hF: [22, 26], hB: [10, 30], fF: [22, -44], fB: [0, -38] },
    ipuLand: { hip: [2, -42], ln: 34, hd: -4, hF: [40, 50], hB: [-30, 48], fF: [34, 0], fB: [-36, 0] },
    // a freada: escorrega de barriga para trás, as mãos abertas no ar
    ipuBrake: { hip: [-14, -58], ln: -10, hd: 10, hF: [46, -4], hB: [-36, 4], fF: [44, 0], fB: [-26, 0] },
    ipuDash: { hip: [14, -58], ln: 44, hd: -20, hF: [44, 34], hB: [30, 40], fF: [36, 0], fB: [-46, -10] },
    ipuHop: { hip: [-10, -78], ln: -6, hd: 4, hF: [34, 10], hB: [-24, 20], fF: [22, -18], fB: [-26, -26] },
    ipuAirDash: { hip: [0, -82], ln: 54, hd: -26, hF: [50, 10], hB: [36, 18], fF: [-18, -36], fB: [-40, -28] },
    ipuWall: { hip: [-14, -72], ln: -8, hd: 6, hF: [30, 6], hB: [-30, -24], fF: [12, -30], fB: [-32, -6] },
    ipuWallKick: { hip: [8, -82], ln: 34, hd: -14, hF: [36, 20], hB: [-36, 8], fF: [16, -40], fB: [-40, -8] },
    // de quatro, como foca saindo da água (a entrada)
    ipuCrawl: { hip: [-30, -40], ln: 76, hd: -60, hF: [48, 54], hB: [20, 56], fF: [8, 0], fB: [-40, 0] },
    // ---- apanhando: a barriga vai primeiro, a cabeça pesada vem depois ----
    ipuHitHi: { hip: [-8, -70], ln: -20, hd: -30, hF: [34, 30], hB: [-36, 20], fF: [30, 0], fB: [-34, 0] },
    ipuHitMid: { hip: [-14, -60], ln: 40, hd: 20, hF: [18, 50], hB: [-6, 52], fF: [30, 0], fB: [-36, 0] },
    ipuHitLow: { hip: [-6, -52], ln: 30, hd: -8, hF: [44, 34], hB: [-34, 30], fF: [16, -12], fB: [-36, 0] },
    // ---- cenas ----
    ipuStand: { hip: [0, -74], ln: 6, hd: -6, hF: [16, 56], hB: [-12, 56], fF: [22, 0], fB: [-22, 0] },
    ipuBellySlap: { hip: [0, -72], ln: -6, hd: -16, hF: [6, 30], hB: [4, 34], fF: [24, 0], fB: [-24, 0] },
  }),
  anims: {
    prejump: { k: [[0, 'ready'], [4, 'ipuCrouch', 'o']], blend: 2 },
    jump: { k: [[0, 'ipuCrouch'], [5, 'ipuRise', 'o'], [22, 'ipuFall', 'sine']], blend: 1 },
    jumpB: { k: [[0, 'ipuCrouch'], [5, { p: 'ipuRise', ln: -10 }, 'o'], [22, 'ipuFall', 'sine']], blend: 1 },
    fall: { k: [[0, 'ipuFall'], [14, { p: 'ipuFall', hd: 10, hF: [46, 4] }, 'sine']], blend: 5 },
    // segundo pulo: uma cambalhota de barriga, pesada e torta
    jump2: { k: [[0, { p: 'ipuTuck', gh: 0.3 }], [6, { p: 'ipuTuck', rot: 130 }, 'i2'], [13, { p: 'ipuTuck', rot: 300 }, 'o2'], [22, { p: 'ipuFall', rot: 360, gh: 0 }, 'sine']], blend: 1 },
    jump2b: { k: [[0, { p: 'ipuTuck', gh: 0.3 }], [6, { p: 'ipuTuck', rot: -130 }, 'i2'], [13, { p: 'ipuTuck', rot: -300 }, 'o2'], [22, { p: 'ipuFall', rot: -360, gh: 0 }, 'sine']], blend: 1 },
    // o pouso pesa: amassa fundo e demora a voltar
    land: { k: [[0, { p: 'ipuLand', sq: 0.8 }], [5, { p: 'ipuLand', sq: 1 }, 'o'], [16, 'ready', 'sine']], blend: 1 },
    dash: { k: [[0, 'ready'], [3, { p: 'ipuDash', gh: 0.8 }, 'o'], [12, { p: 'ipuDash', gh: 0.5, hip: [18, -56] }], [17, { p: 'ready', gh: 0 }, 'sine']], blend: 1 },
    backdash: { k: [[0, 'ready'], [3, { p: 'ipuHop', gh: 0.6 }, 'o'], [12, { p: 'ipuHop', gh: 0.2 }], [17, { p: 'ready', gh: 0 }, 'sine']], blend: 2 },
    airdash: { k: [[0, { p: 'ipuAirDash', gh: 0.9 }], [3, { p: 'ipuAirDash', gh: 0.9 }, 'o'], [11, { p: 'ipuAirDash', gh: 0.4 }], [15, { p: 'ipuFall', gh: 0 }, 'sine']], blend: 1 },
    wallSlide: { k: [[0, { p: 'ipuWall', sq: 0.92 }], [4, { p: 'ipuWall', sq: 1 }, 'o'], [30, { p: 'ipuWall', hd: 12 }, 'sine']], blend: 2 },
    wallJump: { k: [[0, 'ipuWall'], [2, 'ipuWallKick', 'snap'], [7, { p: 'ipuTuck', rot: -140 }, 'o'], [13, { p: 'ipuTuck', rot: -320 }], [20, { p: 'ipuFall', rot: -360 }, 'sine']], blend: 1 },
    // a freada: escorrega, quase cai sentado, e se ajeita
    brake: { k: [[0, { p: 'ipuBrake', sq: 0.92 }], [6, { p: 'ipuBrake', hip: [-18, -54], sq: 1 }, 'o'], [12, 'ipuReady', 'sine'], [18, 'ready', 'sine']], blend: 2 },
    // gestos soltos (camada aditiva sobre a guarda): fareja o ar com os bigodes; sacode a água do corpo como foca
    'fid.ipuSniff': {
      k: [[0, 'ready'], [8, { p: 'ready', hd: -22, ln: 26 }, 'o'], [12, { p: 'ready', hd: -16, ln: 24 }, 'snap'], [16, { p: 'ready', hd: -24, ln: 27 }, 'snap'],
        [20, { p: 'ready', hd: -16, ln: 24 }, 'snap'], [30, { p: 'ready', hd: -6, ln: 22 }, 'sine'], [44, 'ready', 'sine']],
      blend: 3,
    },
    'fid.ipuShake': {
      k: [[0, 'ready'], [6, { p: 'ready', ln: 10, hd: 8 }, 'o'], [9, { p: 'ready', ln: 28, hd: -14, hF: [36, 40] }, 'snap'], [12, { p: 'ready', ln: 8, hd: 14, hB: [-18, 44] }, 'snap'],
        [15, { p: 'ready', ln: 26, hd: -12 }, 'snap'], [18, { p: 'ready', ln: 12, hd: 10 }, 'snap'], [21, { p: 'ready', ln: 22, hd: -6 }, 'snap'], [34, 'ready', 'sine']],
      blend: 3,
    },
    // reações próprias: a barriga vai primeiro, a cabeça pesada vem depois
    hitHigh: { k: [[0, { p: 'ipuHitHi', hd: -18 }], [4, 'ipuHitHi', 'o'], [10, { p: 'ipuHitHi', hd: -24 }], [20, 'ready', 'sine']], blend: 1, hold: 10 },
    hitMid: { k: [[0, { p: 'ipuHitMid', ln: 24 }], [4, 'ipuHitMid', 'o'], [10, { p: 'ipuHitMid', hd: 14 }], [20, 'ready', 'sine']], blend: 1, hold: 10 },
    hitLow: { k: [[0, 'ipuHitLow'], [4, { p: 'ipuHitLow', hip: [-8, -48], ln: 36 }, 'o'], [10, 'ipuHitLow'], [20, 'ready', 'sine']], blend: 1, hold: 10 },
    // entrada: sai do mar de quatro, como foca; levanta devagar, sacode a água e fareja o rival
    intro: {
      k: [
        [0, { p: 'ipuCrawl', hip: [-220, -30], glow: 0 }], [30, { p: 'ipuCrawl', hip: [-130, -40], hF: [56, 50] }, 'sine'], [52, { p: 'ipuCrawl', hip: [-50, -42] }, 'sine'],
        [72, { p: 'ipuCrouch', hip: [-14, -48] }, 'o'], [92, 'ipuStand', 'sine'], [98, { p: 'ipuStand', ln: 24, hd: -12 }, 'snap'], [102, { p: 'ipuStand', ln: -6, hd: 12 }, 'snap'],
        [106, { p: 'ipuStand', ln: 20, hd: -10 }, 'snap'], [110, { p: 'ipuStand', ln: 0, hd: 8 }, 'snap'], [122, { p: 'ipuReady', hd: -20 }, 'o'], [140, 'ready', 'sine'],
      ],
      blend: 1,
    },
    // vitória: bate duas vezes na barriga, abre os braços devagar e fareja o ar
    victory: {
      k: [[0, 'ready'], [10, 'ipuStand', 'sine'], [16, { p: 'ipuBellySlap', hF: [30, 20], hB: [26, 26] }, 'o'], [20, 'ipuBellySlap', 'snap'],
        [28, { p: 'ipuBellySlap', hF: [30, 20], hB: [26, 26] }, 'o'], [32, 'ipuBellySlap', 'snap'], [52, { p: 'ipuOpen', hd: -20 }, 'sine'], [80, { p: 'ipuOpen', hd: -26, ln: 2 }, 'sine'], [100, { p: 'ipuOpen', hd: -18 }, 'sine']],
      blend: 4,
    },
  },
};

// parado: respira fundo e devagar (a barriga sobe e desce), o peso passa de um pé ao outro, as mãos balançam
CHAR_DEFS.ipu.look.idleFn = (out, t) => {
  const b = Math.sin(t * 1.25);
  out[PX['hip.1']] -= b * 1.6;
  out[PX.ln] += b * 2.2;
  out[PX.hd] += Math.sin(t * 0.6) * 2.4;
  out[PX['hip.0']] += Math.sin(t * 0.55) * 2.4;
  out[PX['hF.1']] += Math.sin(t * 1.25 + 0.8) * 2.2;
  out[PX['hB.1']] += Math.sin(t * 1.25 + 1.4) * 2;
};
