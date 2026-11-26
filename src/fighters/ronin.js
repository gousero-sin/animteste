// MARCIAIS — Rōnin da Lâmina Guiada (MOTOR 4.5, versão final). Fusão do Rōnin da Lâmina Longa com o Telecinético. Um
// rōnin que não toca na espada: a ōdachi é pesada demais para um braço e leve para a mente, e ele a move com dois dedos
// apontados; ela corta sozinha, no ar à frente dele. Alto, magro e ereto, sem chapéu: cabeleira preta solta até o meio
// das costas (o chonmage desfeito), hachigane de aço na testa, olhos sempre fechados, mãos escondidas nas mangas, haori
// cinza-aço até o joelho com o mon de latão nas costas e, atrás dele, a BAINHA FLUTUANTE que aponta como agulha de
// bússola para onde a lâmina quer ir.
// Mecânica (moves/ronin.js): o ÍMPETO — o empurrão de cada corte é a memória dos cortes anteriores.
// Desenho em draw-ronin.js, draw-ronin-extra.js e draw-ronin-rig.js; perfil de movimento em draw-ronin-motion.js;
// efeitos em fx/ronin*.js; sons em audio/sfx-ronin.js. O cadastro em CHAR_DEFS acontece no fim de moves/ronin-combos.js,
// com o kit inteiro pronto.
'use strict';

// a lâmina (spearLen 214) e a pega guiada: a lâmina fica adiante da mão ao longo do próprio eixo (sg negativo), e a
// mão-alvo da pose (hF) é só a âncora do eixo; o braço desenhado aponta para a tsuba (draw-ronin-rig.js)
const RLN_LEN = 214, RLN_HALF = RLN_LEN / 2, RLN_GAP = 18, RLN_PAD = 14, RLN_SAYA = 96;
const RLN_SH = 52.08;                    // ombro: 93% do tronco (56) a partir do quadril (src/engine/rig.js)
const RLN_LEG_MAX = 88, RLN_ARM_MAX = 62;
const RLN_SEG = ['butt', 'tip'];         // só a lâmina: o fio e a lâmina não têm hurtbox
const RLN_BLADE_DEF = { spear: 0, sa: -60, sg: -RLN_GAP, sb: -1, sbw: 0, sw: 0, swa: -20 };

// onde fica o ombro numa pose (para pôr a âncora da lâmina no lugar certo)
function rlnShoulder(p) {
  const hip = p.hip || [0, -88], ln = (p.ln === undefined ? 4 : p.ln) * Math.PI / 180;
  return [hip[0] + Math.sin(ln) * RLN_SH, hip[1] - Math.cos(ln) * RLN_SH];
}
// `bl: [cx, cy, sa]` numa pose = o centro da lâmina (no referencial do corpo) e o ângulo: vira hF (âncora no eixo, logo
// atrás do cabo), sg e spear. O centro sai exatamente onde a pose diz, então os arcos dos cortes saem da geometria
function rlnAim(p) {
  if (!p.bl) return p;
  const [cx, cy, sa] = p.bl, a = sa * Math.PI / 180, ux = Math.cos(a), uy = Math.sin(a), gap = p.blGap || RLN_GAP;
  const sh = rlnShoulder(p), hx = cx - ux * (RLN_HALF + gap), hy = cy - uy * (RLN_HALF + gap);
  const q = Object.assign({}, p, { hF: [hx - sh[0], hy - sh[1]], sa, sg: -gap, spear: 1 });
  delete q.bl; delete q.blGap;
  return q;
}
// centro de uma pose de lâmina no referencial do corpo (testes e roteiros)
function rlnBladeCenter(p) {
  const sh = rlnShoulder(p), a = p.sa * Math.PI / 180, b = [sh[0] + p.hF[0] - Math.cos(a) * p.sg, sh[1] + p.hF[1] - Math.sin(a) * p.sg];
  return [b[0] + Math.cos(a) * RLN_HALF, b[1] + Math.sin(a) * RLN_HALF];
}
// limites de membro: pernas pelo quadril, a mão de trás sempre, a da frente só quando ela é mão (sem lâmina guiada)
function rlnFit(p) {
  const q = Object.assign({}, p);
  if (q.hip) {
    let hy = q.hip[1];
    for (const f of ['fF', 'fB']) {
      if (!q[f] || q[f][1] < -2) continue;
      const dx = q[f][0] - q.hip[0], need = q[f][1] - Math.sqrt(Math.max(0, RLN_LEG_MAX * RLN_LEG_MAX - dx * dx));
      if (hy < need) hy = need;
    }
    q.hip = [q.hip[0], hy];
    for (const f of ['fF', 'fB']) {
      if (!q[f]) continue;
      const dx = q[f][0] - q.hip[0], dy = q[f][1] - q.hip[1], d = Math.hypot(dx, dy);
      if (d > RLN_LEG_MAX) q[f] = [q.hip[0] + dx / d * RLN_LEG_MAX, q.hip[1] + dy / d * RLN_LEG_MAX];
    }
  }
  const hands = q.spear > 0.5 ? ['hB'] : ['hF', 'hB'];
  for (const h of hands) {
    if (!q[h]) continue;
    const d = Math.hypot(q[h][0], q[h][1]);
    if (d > RLN_ARM_MAX) q[h] = [q[h][0] / d * RLN_ARM_MAX, q[h][1] / d * RLN_ARM_MAX];
  }
  return q;
}
// toda pose declara a lâmina (embainhada por padrão), o brilho, o giro e o leque (aux): nenhum canal vaza de uma pose
// para a seguinte. As poses com `bl` ganham a lâmina guiada; o limite de membro vem depois (a âncora não é mão)
function rlnPoses(lib) {
  const out = {};
  for (const k in lib) out[k] = rlnFit(rlnAim(Object.assign({ glow: 0, rot: 0, aux: 0 }, RLN_BLADE_DEF, lib[k])));
  return out;
}

const RLN_DEF = {
  id: 'ronin',
  name: 'Rōnin da Lâmina Guiada',
  short: 'RŌNIN',
  glyph: '勢',
  engine: 4.5,
  desc: 'Não toca na espada: a ōdachi corta sozinha, guiada por dois dedos. A lâmina guarda o embalo dos cortes (o Ímpeto) e empurra o rival para onde já vinha indo. Parada, ela sai como iai.',
  stats: {
    hp: 1080, walkF: 270, walkB: 228, run: 640,
    dashV: 1100, dashF: 15, dashInv: [2, 9], bdashV: 920, bdashF: 18, bdashInv: [1, 11],
    jumpV: 1320, jump2V: 1040, jumpX: 340, airAccel: 2500, airMax: 360, jumpPre: 4,
    gravity: 3350, fallMax: 1600, maxJumps: 2, weight: 1.05,
    airDashes: 1, airDashV: 1000, airDashF: 14, airDashInv: [1, 6], wallJumpX: 640,
  },
  rig: { scale: 1, weapon: 'odachi', spearLen: RLN_LEN, swordLen: RLN_SAYA, staffMass: 0.9, lw: 13, tw: 15, hr: 20 },
  look: {
    accent: '#dfe7ee', ghost: '#c9d3dc', tint: '#5a6470', glowRGB: '228,238,248',
    smear: 0.18, smearRGB: '205,218,232', pumpArms: false,
    // aço frio, laca e latão (nada de papel e nanquim)
    rln: {
      haori: '#2a3036', haoriHi: '#46505a', haoriDk: '#171b1f', kimono: '#1c231b', kimonoHi: '#2f3a2d', hakama: '#24170f', hakamaHi: '#3b2818',
      saya: '#0b0a09', sayaHi: '#3a3530', brass: '#b8925a', brassHi: '#e6c48c', brassDk: '#6e522c', sageo: '#a4502a', sageoDk: '#5e2a14',
      hair: '#0d0d0f', hairHi: '#4a4f58', plate: '#8d969e', plateHi: '#d4dadf', band: '#c9c4b6', blade: '#e3eaf0', bladeDk: '#7d8a96',
      skin: '#c9a98a', skinDk: '#9c7c60', ink: '#0a0b0d', light: 'rgba(220,232,244,0.55)', tsuka: '#1d1a17', tsukaHi: '#d9d2c2',
    },
    // haori comprido até o joelho (o pano é só a física; o desenho opaco, as dobras e o fio de luz são do draw-ronin.js) e as duas pontas
    // da faixa do hachigane, leves, presas na nuca
    cloth: [
      { type: 'cape', rln: 'haori', cols: 4, rows: 6, w: 50, len: 112, color: 'rgba(0,0,0,0)', edge: '', line: 'rgba(0,0,0,0)', tatter: 0.04, wind: 150, lift: 0.12, flare: 0.3, grav: 980, back: 4, layer: 'back', seed: 41 },
      { type: 'strip', rln: 'bandA', bone: ['neck', 'head'], at: 1.15, cols: 2, rows: 7, w: 7, len: 64, color: 'rgba(0,0,0,0)', edge: 'rgba(0,0,0,0)', line: 'rgba(0,0,0,0)', tatter: 0, wind: 110, lift: 0.15, flare: 0.2, grav: 1100, layer: 'back', seed: 47 },
      { type: 'strip', rln: 'bandB', bone: ['neck', 'head'], at: 1.1, cols: 2, rows: 7, w: 7, len: 52, color: 'rgba(0,0,0,0)', edge: 'rgba(0,0,0,0)', line: 'rgba(0,0,0,0)', tatter: 0, wind: 90, lift: 0.12, flare: 0.2, grav: 1200, layer: 'back', seed: 53 },
    ],
  },
  poses: rlnPoses({
    // em pé, ereto, as mãos dentro das mangas na frente da barriga, o peso na perna de trás
    ready: { hip: [-4, -85], ln: 1, hd: 3, hF: [14, 42], hB: [18, 40], fF: [22, 0], fB: [-20, 0] },
    // defendendo: a lâmina de pé à frente, como uma parede; uma mão sai da manga
    guard: { hip: [-8, -82], ln: -3, hd: 4, hB: [16, 40], fF: [26, 0], fB: [-26, 0], bl: [56, -132, -96] },
    // correndo: inclinado, a cabeleira reta para trás, as mãos ainda nas mangas
    run: { hip: [10, -80], ln: 22, hd: -8, hF: [16, 36], hB: [12, 38], fF: [26, 0], fB: [-26, -10] },
    // ---- posturas do perfil 4.5 ----
    rlnReady: { hip: [-4, -85], ln: 1, hd: 3, hF: [14, 42], hB: [18, 40], fF: [22, 0], fB: [-20, 0] },
    // alerta: uma mão sai da manga em mudra (dois dedos), a outra fica
    rlnAlert: { hip: [-6, -83], ln: -2, hd: 2, hF: [40, -6], hB: [16, 40], fF: [24, 0], fB: [-24, 0] },
    rlnMudra: { hip: [-6, -80], ln: -2, hd: 0, hF: [46, -20], hB: [16, 40], fF: [28, 0], fB: [-28, 0], glow: 0.4 },
    // zanshin: ele fica na pose; só a bainha, o cabelo e o haori continuam
    rlnZanshin: { hip: [0, -83], ln: 4, hd: 2, hF: [52, -6], hB: [16, 40], fF: [30, 0], fB: [-24, 0] },
    // nōtō: a lâmina volta para a bainha; a cabeça baixa um pouco
    rlnNoto: { hip: [-4, -84], ln: 3, hd: 10, hF: [14, 42], hB: [18, 40], fF: [22, 0], fB: [-20, 0] },
    // ---- locomoção ----
    rlnCrouch: { hip: [-2, -56], ln: 16, hd: 4, hF: [18, 34], hB: [20, 32], fF: [30, 0], fB: [-28, 0] },
    // subindo: as mangas abertas para baixo, o cabelo arrastando
    rlnRise: { hip: [0, -92], ln: 2, hd: -6, hF: [26, 34], hB: [-22, 36], fF: [16, -30], fB: [-10, -12] },
    // ápice: encolhido, as mãos de volta nas mangas
    rlnApex: { hip: [0, -90], ln: 12, hd: 4, hF: [16, 30], hB: [18, 28], fF: [22, -40], fB: [-4, -30] },
    // caindo: o haori abre como sino
    rlnFall: { hip: [0, -92], ln: -4, hd: 4, hF: [32, 18], hB: [-28, 20], fF: [18, -12], fB: [-16, -4] },
    rlnLand: { hip: [0, -60], ln: 14, hd: 4, hF: [16, 36], hB: [20, 34], fF: [30, 0], fB: [-30, 0] },
    // freada: escorrega com a mão no hachigane
    rlnBrake: { hip: [-14, -70], ln: -12, hd: 6, hF: [10, -44], hB: [18, 36], fF: [44, 0], fB: [-26, 0] },
    // suriashi: o quadril plano, os pés deslizam
    rlnDash: { hip: [14, -74], ln: 16, hd: -6, hF: [16, 38], hB: [12, 40], fF: [44, 0], fB: [-48, -6] },
    rlnHop: { hip: [-12, -86], ln: -8, hd: 4, hF: [16, 38], hB: [14, 40], fF: [24, -18], fB: [-24, -24] },
    rlnAirDash: { hip: [0, -88], ln: 30, hd: -10, hF: [16, 30], hB: [12, 32], fF: [-14, -34], fB: [-40, -26] },
    rlnWall: { hip: [-14, -74], ln: -10, hd: 6, hF: [28, 4], hB: [-30, -20], fF: [12, -34], fB: [-34, -8] },
    rlnWallKick: { hip: [8, -86], ln: 30, hd: -12, hF: [16, 30], hB: [12, 32], fF: [16, -44], fB: [-44, -10] },
    // ---- apanhando: o corpo ereto quebra; o cabelo vai na frente ----
    rlnHitHi: { hip: [-10, -82], ln: -24, hd: -26, hF: [24, 20], hB: [-30, 6], fF: [24, 0], fB: [-30, 0] },
    rlnHitMid: { hip: [-12, -70], ln: 36, hd: 20, hF: [12, 40], hB: [-6, 42], fF: [26, 0], fB: [-34, 0] },
    rlnHitLow: { hip: [-6, -62], ln: 28, hd: -8, hF: [30, 26], hB: [-24, 14], fF: [14, -14], fB: [-34, 0] },
    // ---- cenas ----
    // seiza: ajoelhado, sentado nos calcanhares, as mãos nas coxas
    rlnSeiza: { hip: [-10, -40], ln: 4, hd: 8, hF: [26, 54], hB: [24, 56], fF: [30, 0], fB: [-34, 0] },
    rlnStand: { hip: [-2, -88], ln: 0, hd: 0, hF: [14, 44], hB: [18, 42], fF: [16, 0], fB: [-16, 0] },
    // a lâmina deitada no ar sobre os joelhos; levantando, ela sobe junto; de pé, ela fica de pé à frente dele
    rlnSeizaBl: { hip: [-10, -40], ln: 4, hd: 10, hF: [26, 54], hB: [24, 56], fF: [30, 0], fB: [-34, 0], bl: [12, -62, 180] },
    rlnRiseBl: { hip: [-4, -62], ln: 10, hd: 4, hB: [20, 34], fF: [28, 0], fB: [-28, 0], bl: [30, -118, -150] },
    rlnStandBl: { hip: [-2, -88], ln: 0, hd: 2, hB: [18, 42], fF: [16, 0], fB: [-16, 0], bl: [64, -150, -92] },
    // chiburi sem mãos: dois dedos apontados para a lâmina que se sacode no ar
    rlnChiburi: { hip: [-2, -86], ln: 0, hd: 6, hF: [44, -14], hB: [16, 40], fF: [20, 0], fB: [-20, 0] },
    // abre os olhos (a cabeça sobe um pouco)
    rlnOpen: { hip: [-2, -87], ln: -1, hd: -6, hF: [14, 42], hB: [18, 40], fF: [18, 0], fB: [-18, 0] },
  }),
  anims: {
    prejump: { k: [[0, 'ready'], [3, 'rlnCrouch', 'o']], blend: 2 },
    jump: { k: [[0, 'rlnCrouch'], [4, 'rlnRise', 'o'], [20, 'rlnFall', 'sine']], blend: 1 },
    jumpB: { k: [[0, 'rlnCrouch'], [4, { p: 'rlnRise', ln: -10 }, 'o'], [20, 'rlnFall', 'sine']], blend: 1 },
    fall: { k: [[0, 'rlnFall'], [14, { p: 'rlnFall', hd: 8, fB: [-20, -2] }, 'sine']], blend: 5 },
    // segundo pulo: um giro só, encolhido, sem pressa (o haori e o cabelo fazem o resto)
    jump2: { k: [[0, 'rlnApex'], [6, { p: 'rlnApex', rot: 140 }, 'o'], [12, { p: 'rlnApex', rot: 300 }, 'sine'], [18, { p: 'rlnFall', rot: 360 }, 'sine']], blend: 1 },
    jump2b: { k: [[0, 'rlnApex'], [6, { p: 'rlnApex', rot: -140 }, 'o'], [12, { p: 'rlnApex', rot: -300 }, 'sine'], [18, { p: 'rlnFall', rot: -360 }, 'sine']], blend: 1 },
    land: { k: [[0, { p: 'rlnLand', sq: 0.88 }], [4, { p: 'rlnLand', sq: 1 }, 'o'], [14, 'ready', 'sine']], blend: 1 },
    dash: { k: [[0, 'ready'], [2, 'rlnDash', 'o'], [11, 'rlnDash'], [15, 'ready', 'sine']], blend: 1 },
    backdash: { k: [[0, 'ready'], [3, 'rlnHop', 'o'], [12, 'rlnHop'], [18, 'ready', 'sine']], blend: 2 },
    airdash: { k: [[0, 'rlnAirDash'], [3, { p: 'rlnAirDash', ln: 34 }, 'o'], [11, 'rlnAirDash'], [15, 'rlnFall', 'sine']], blend: 1 },
    wallSlide: { k: [[0, { p: 'rlnWall', sq: 0.95 }], [4, { p: 'rlnWall', sq: 1 }, 'o'], [30, { p: 'rlnWall', hd: 10 }, 'sine']], blend: 2 },
    wallJump: { k: [[0, 'rlnWall'], [2, 'rlnWallKick', 'snap'], [8, { p: 'rlnApex', rot: -160 }, 'o'], [14, { p: 'rlnApex', rot: -320 }], [18, { p: 'rlnFall', rot: -360 }, 'sine']], blend: 1 },
    brake: { k: [[0, { p: 'rlnBrake', sq: 0.95 }], [6, { p: 'rlnBrake', hip: [-18, -66], sq: 1 }, 'o'], [12, 'rlnReady', 'sine'], [18, 'ready', 'sine']], blend: 2 },
    // gestos soltos (camada aditiva sobre a guarda): soprar a mecha do rosto e a tsuba que desencaixa dois dedos
    'fid.rlnMecha': {
      k: [[0, 'ready'], [8, { p: 'ready', hd: -10, ln: -2 }, 'o'], [14, { p: 'ready', hd: -14 }, 'sine'], [20, { p: 'ready', hd: -4 }, 'o'], [34, 'ready', 'sine']],
      blend: 3,
    },
    'fid.rlnPolegar': {
      k: [[0, 'ready'], [6, { p: 'ready', hd: 6 }, 'o'], [14, { p: 'ready', hd: 8, aux: 1 }, 'sine'], [26, { p: 'ready', hd: 8, aux: 1 }], [30, { p: 'ready', hd: 4, aux: 0 }, 'snap'], [44, 'ready', 'sine']],
      blend: 3,
    },
    hitHigh: { k: [[0, { p: 'rlnHitHi', hd: -12 }], [3, 'rlnHitHi', 'o'], [9, { p: 'rlnHitHi', hd: -18 }], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    hitMid: { k: [[0, { p: 'rlnHitMid', ln: 22 }], [3, 'rlnHitMid', 'o'], [9, { p: 'rlnHitMid', hd: 14 }], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    hitLow: { k: [[0, 'rlnHitLow'], [3, { p: 'rlnHitLow', hip: [-8, -56], ln: 34 }, 'o'], [9, 'rlnHitLow'], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    // entrada: sentado em seiza com a lâmina deitada no ar sobre os joelhos; levanta e ela entra sozinha na bainha
    intro: {
      k: [
        [0, 'rlnSeizaBl'], [30, 'rlnSeizaBl'], [44, { p: 'rlnSeizaBl', hd: 0 }, 'sine'],
        [62, 'rlnRiseBl', 'o'], [80, 'rlnStandBl', 'sine'], [92, 'rlnStand', 'snap'], [100, { p: 'rlnStand', aux: 1 }, 'sine'],
        [106, { p: 'rlnNoto', aux: 0 }, 'snap'], [120, 'rlnNoto', 'sine'], [132, 'ready', 'sine'],
      ],
      blend: 1,
    },
    // vitória: chiburi sem mãos (a lâmina se sacode no ar), fecha devagar, ele abre os olhos uma vez
    victory: {
      k: [[0, 'ready'], [10, 'rlnChiburi', 'o'], [22, { p: 'rlnChiburi', hF: [50, -2] }, 'snap'], [34, 'rlnChiburi', 'sine'], [52, 'rlnNoto', 'sine'],
        [62, { p: 'rlnNoto', aux: 1 }, 'sine'], [70, { p: 'rlnOpen', aux: 0 }, 'sine'], [84, 'rlnOpen'], [100, 'rlnNoto', 'sine']],
      blend: 4,
    },
  },
};

// reação do rival carregado pelo Ímpeto: o corpo rígido, os braços atrasados no rumo contrário (vale para o elenco)
Object.assign(GENERIC_ANIMS, {
  rlnLevado: {
    k: [[0, { p: 'flyBack', rot: 0, ln: -4, hd: -10, hF: [-30, -20], hB: [-44, -6], fF: [10, -8], fB: [-12, -2] }],
      [6, { p: 'flyBack', rot: 0, ln: 2, hd: -14, hF: [-34, -26], hB: [-48, -12], fF: [12, -10], fB: [-10, -4] }, 'sine'],
      [12, { p: 'flyBack', rot: 0, ln: -4, hd: -10, hF: [-30, -20], hB: [-44, -6], fF: [10, -8], fB: [-12, -2] }, 'sine']],
    loop: true, len: 12, blend: 2,
  },
});

// parado: a respiração fica no peito; o peso troca devagar de perna; a cabeça quase não se mexe
RLN_DEF.look.idleFn = (out, t) => {
  out[PX.ln] += Math.sin(t * 1.6) * 0.8;
  out[PX.hd] -= Math.sin(t * 1.6 - 0.6) * 0.8;
  out[PX['hip.0']] += Math.sin(t * 0.55) * 1.4;
  out[PX['hip.1']] += Math.sin(t * 1.6) * 0.6;
};
