// Ordem dos Monges (Templo Nevado) — MONÓLITO, o Monge Feiticeiro da Gravidade (MOTOR 4.5). Variante feiticeira do
// Monge da Gravidade (monk): o mesmo monge (baixo, atarracado, o mais largo da Ordem, uns quarenta anos, tronco de
// barril, coque alto com aro de ferro e grampo atravessado, túnica cinza-chumbo cruzada no peito, mangas presas por
// faixas amaranto, faixa amaranto, saia pesada com os sete pesos, aba da kasaya com o selo 垂, pés enfaixados), em outra
// disciplina: o feiticeiro do PESO. O foco é o MALA DE PEDRA (contas de basalto e três contas-mestras de arenito com o
// glifo 磐): cada conta-mestra atirada ao chão arranca uma laje do assoalho. Peças de feiticeiro: dois talismãs de papel
// na faixa, glifos nos antebraços que acendem, uma aura de seixos em órbita e a pedra que flutua sobre a palma.
// Mecânica (moves/monolito.js): PESO E LEVEZA — os feitiços deixam o rival LEVE ou PESADO e mandam nas lajes.
// Desenho em draw-monolito*.js; efeitos em fx/monolito*.js; sons em audio/sfx-monolito.js. O cadastro em CHAR_DEFS
// acontece no fim de moves/monolito-combos.js, com o kit inteiro pronto.
'use strict';

// limites de membro (pernas de 92 e braços de 66 em unidades de pose): nenhuma pose estica além disso
const MLT_LEG_MAX = 88, MLT_ARM_MAX = 63;
function mltFit(p) {
  const q = Object.assign({}, p);
  if (q.hip) {
    let hy = q.hip[1];
    for (const f of ['fF', 'fB']) {
      if (!q[f] || q[f][1] < -2) continue;
      const dx = q[f][0] - q.hip[0], need = q[f][1] - Math.sqrt(Math.max(0, MLT_LEG_MAX * MLT_LEG_MAX - dx * dx));
      if (hy < need) hy = need;
    }
    q.hip = [q.hip[0], hy];
    for (const f of ['fF', 'fB']) {
      if (!q[f]) continue;
      const dx = q[f][0] - q.hip[0], dy = q[f][1] - q.hip[1], d = Math.hypot(dx, dy);
      if (d > MLT_LEG_MAX) q[f] = [q.hip[0] + dx / d * MLT_LEG_MAX, q.hip[1] + dy / d * MLT_LEG_MAX];
    }
  }
  for (const h of ['hF', 'hB']) {
    if (!q[h]) continue;
    const d = Math.hypot(q[h][0], q[h][1]);
    if (d > MLT_ARM_MAX) q[h] = [q[h][0] / d * MLT_ARM_MAX, q[h][1] / d * MLT_ARM_MAX];
  }
  return q;
}
// toda pose declara brilho, giro, giro vertical, o ponto do feitiço (pl/pa: a pedra conjurada na palma) e o aux (olhos
// abertos): nenhum canal vaza de uma chave para a seguinte
function mltPoses(lib) {
  const out = {};
  for (const k in lib) out[k] = mltFit(Object.assign({ glow: 0, rot: 0, aux: 0, pl: 0, pa: -90, turn: 0 }, lib[k]));
  return out;
}

const MLT_DEF = {
  id: 'monolito',
  name: 'Monge Feiticeiro da Gravidade',
  short: 'MONÓLITO',
  glyph: '磐',
  engine: 4.5,
  desc: 'Feiticeiro do peso: os feitiços deixam o rival LEVE (flutua e sobe ao apanhar) ou PESADO (pula baixo, cai como chumbo). Virar LEVE para PESADO no ar é a QUEDA. As contas do mala arrancam até três lajes do chão: sobem leves, caem pesadas. → + especial abre um poço.',
  stats: {
    hp: 1000, walkF: 212, walkB: 188, run: 500,
    dashV: 760, dashF: 14, dashInv: [2, 8], bdashV: 720, bdashF: 16, bdashInv: [1, 9],
    jumpV: 1150, jump2V: 760, jumpX: 280, airAccel: 2000, airMax: 300, jumpPre: 4,
    gravity: 3300, fallMax: 1650, maxJumps: 2, weight: 1.2,
    airDashes: 0, airDashV: 800, airDashF: 14, wallJumpX: 560,
  },
  rig: { scale: 0.96, lw: 19, tw: 27, hr: 22, weapon: 'sigil' },
  look: {
    accent: '#c2337a', ghost: '#e2a2c4', tint: '#c2337a', glowRGB: '255,140,200',
    smear: 0.8, smearRGB: '122,29,76',
    mlt: {
      // a mesma túnica, a mesma faixa e a mesma pele do Monge da Gravidade
      robe: '#4a4856', robeShade: '#2f2e38', robeHi: '#6c6a7a', ink: '#0c0b10',
      sash: '#c2337a', sashShade: '#7a1d4c', sashHi: '#e0609c',
      skin: '#b98a66', skinShade: '#8a6146', skinHi: '#d8ab86', skinLine: '#2b1a10',
      wrap: '#d9d2c3', wrapShade: '#a69d8b', hair: '#121116', hairHi: '#4a4656',
      iron: '#24252b', ironHi: '#a3a9b6', brass: '#d2a64a', brassHi: '#f0d68a', lead: '#3a3c44', leadHi: '#8d93a0',
      // o feiticeiro: basalto das contas, arenito das contas-mestras, o papel dos talismãs e a pedra das lajes
      basalt: '#38373d', basaltHi: '#8a8792', sand: '#b49a76', sandHi: '#e2cba4', sandShade: '#7d6a50',
      paper: '#ece3cf', paperShade: '#c9bea6', stone: '#8d8478', stoneHi: '#c8bfad', stoneShade: '#5c554c',
    },
    // a física do pano; o desenho de cada peça (saia com os pesos, aba com o selo no anel, mangas e pontas da faixa) é
    // do draw-monolito.js, por isso as cores daqui são transparentes
    cloth: [
      { type: 'waist', mlt: 'skirt', cols: 6, rows: 5, w: 64, len: 46, color: 'rgba(0,0,0,0)', line: 'rgba(0,0,0,0)', tatter: 0, wind: 40, lift: 0.04, flare: 0.5, grav: 3200, seed: 19 },
      { type: 'cape', mlt: 'kasaya', cols: 4, rows: 5, w: 40, len: 58, back: 6, color: 'rgba(0,0,0,0)', line: 'rgba(0,0,0,0)', tatter: 0, wind: 60, lift: 0.05, flare: 0.3, grav: 2600, seed: 31 },
      { type: 'strip', mlt: 'sash', bone: ['hip', 'neck'], at: 0.14, cols: 2, rows: 5, w: 14, len: 42, color: 'rgba(0,0,0,0)', line: 'rgba(0,0,0,0)', tatter: 0, wind: 120, lift: 0.2, flare: 0.4, grav: 1700, layer: 'back', seed: 43 },
      { type: 'strip', mlt: 'sleeveB', bone: ['eB', 'hB'], at: 0.3, cols: 3, rows: 4, w: 20, len: 34, color: 'rgba(0,0,0,0)', line: 'rgba(0,0,0,0)', tatter: 0, wind: 70, lift: 0.1, flare: 0.8, grav: 1500, layer: 'back', seed: 57 },
      { type: 'strip', mlt: 'sleeveF', bone: ['eF', 'hF'], at: 0.3, cols: 3, rows: 4, w: 20, len: 34, color: 'rgba(0,0,0,0)', line: 'rgba(0,0,0,0)', tatter: 0, wind: 70, lift: 0.1, flare: 0.8, grav: 1500, layer: 'front', seed: 61 },
    ],
  },
  poses: mltPoses({
    // a guarda do feiticeiro: menos cavalo que o original, tronco a prumo; a palma da frente aberta para cima diante do
    // peito (a pedra flutua sobre ela) e a mão de trás em mudra, dois dedos de pé, junto ao esterno
    ready: { hip: [0, -70], ln: 0, hd: 6, hF: [48, 6], hB: [26, -8], fF: [44, 0], fB: [-42, 0] },
    mltReady: { hip: [0, -70], ln: 0, hd: 6, hF: [48, 6], hB: [26, -8], fF: [44, 0], fB: [-42, 0] },
    // a guarda de defesa: as duas palmas de pé, a de trás cruzada por cima (o anel de peso entre elas)
    guard: { hip: [-4, -66], ln: -2, hd: 8, hF: [34, -6], hB: [28, 6], fF: [42, 0], fB: [-44, 0] },
    mltRoot: { hip: [-4, -66], ln: -2, hd: 8, hF: [34, -6], hB: [28, 6], fF: [42, 0], fB: [-44, 0] },
    // corrida de pés planos: a palma da pedra fica à frente
    run: { hip: [10, -74], ln: 12, hd: -4, hF: [34, 10], hB: [-26, 20], fF: [32, 0], fB: [-32, -8] },
    // alerta: as palmas abrem e a pedra sobe um palmo
    mltAlert: { hip: [2, -64], ln: 0, hd: 4, hF: [46, -2], hB: [32, 4], fF: [46, 0], fB: [-46, 0] },
    mltCrouch: { hip: [0, -48], ln: 4, hd: 6, hF: [34, 24], hB: [22, 30], fF: [42, 0], fB: [-42, 0] },
    // no ar: sobe com a palma por cima da cabeça (ele sobe leve), no ápice cruza as pernas, cai com as mãos abertas
    mltRise: { hip: [0, -90], ln: -2, hd: -6, hF: [30, -30], hB: [18, 16], fF: [22, -30], fB: [-14, -22] },
    mltApex: { hip: [0, -92], ln: 4, hd: 6, hF: [36, 4], hB: [16, 10], fF: [16, -50], fB: [-10, -44] },
    mltFall: { hip: [0, -92], ln: 0, hd: -2, hF: [34, 10], hB: [-24, 8], fF: [10, -6], fB: [-12, -2] },
    mltLand: { hip: [0, -46], ln: 6, hd: 8, hF: [40, 22], hB: [-24, 28], fF: [46, 0], fB: [-46, 0] },
    mltBrake: { hip: [-8, -64], ln: -2, hd: 6, hF: [42, 2], hB: [-20, 16], fF: [48, 0], fB: [-34, 0] },
    mltDash: { hip: [12, -64], ln: 8, hd: 0, hF: [44, 6], hB: [28, 12], fF: [46, 0], fB: [-50, -6] },
    mltHop: { hip: [-12, -80], ln: -4, hd: 6, hF: [34, 4], hB: [-16, 18], fF: [24, -14], fB: [-30, -18] },
    mltHitHi: { hip: [-8, -74], ln: -8, hd: -18, hF: [32, 22], hB: [-26, 20], fF: [42, 0], fB: [-40, 0] },
    mltHitMid: { hip: [-12, -64], ln: 12, hd: 12, hF: [22, 38], hB: [8, 40], fF: [40, 0], fB: [-44, 0] },
    mltHitLow: { hip: [-6, -58], ln: 6, hd: 2, hF: [36, 26], hB: [-22, 26], fF: [30, -10], fB: [-44, 0] },
    // cenas: de pé, a reverência, a conjuração (as duas palmas para cima) e a meditação no ar (lótus, flutuando)
    mltStand: { hip: [0, -84], ln: 0, hd: 6, hF: [10, 50], hB: [-8, 50], fF: [16, 0], fB: [-16, 0] },
    mltBow: { hip: [0, -82], ln: 10, hd: 16, hF: [26, -8], hB: [22, -6], fF: [16, 0], fB: [-16, 0] },
    mltConjure: { hip: [0, -80], ln: -2, hd: -8, hF: [46, -14], hB: [-30, -14], fF: [26, 0], fB: [-26, 0], glow: 0.8 },
    mltLotus: { hip: [0, -122], ln: 0, hd: 10, hF: [30, 30], hB: [24, 32], fF: [22, -96], fB: [-22, -98], glow: 0.4 },
    mltPalmUp: { hip: [0, -82], ln: 0, hd: -6, hF: [40, -28], hB: [24, -10], fF: [18, 0], fB: [-18, 0], pl: 34, pa: -90, glow: 0.6 },
  }),
  anims: {
    prejump: { k: [[0, 'ready'], [4, 'mltCrouch', 'o']], blend: 2 },
    jump: { k: [[0, 'mltCrouch'], [4, 'mltRise', 'o'], [18, 'mltApex', 'sine'], [26, 'mltFall', 'sine']], blend: 1 },
    jumpB: { k: [[0, 'mltCrouch'], [4, { p: 'mltRise', ln: -6 }, 'o'], [18, 'mltApex', 'sine'], [26, 'mltFall', 'sine']], blend: 1 },
    fall: { k: [[0, 'mltFall'], [14, { p: 'mltFall', hd: 4, hF: [36, 4] }, 'sine']], blend: 5 },
    // o segundo pulo: a palma empurra o ar para baixo (um anel de peso sob os pés)
    jump2: { k: [[0, 'mltApex'], [4, { p: 'mltRise', hF: [30, 30], sq: 0.92 }, 'o'], [10, { p: 'mltApex', sq: 1 }, 'sine'], [22, 'mltFall', 'sine']], blend: 1 },
    jump2b: { k: [[0, 'mltApex'], [4, { p: 'mltRise', hF: [30, 30], ln: -6, sq: 0.92 }, 'o'], [10, { p: 'mltApex', sq: 1 }, 'sine'], [22, 'mltFall', 'sine']], blend: 1 },
    land: { k: [[0, { p: 'mltLand', sq: 0.82 }], [5, { p: 'mltLand', sq: 1 }, 'o'], [16, 'ready', 'sine']], blend: 1 },
    dash: { k: [[0, 'ready'], [3, { p: 'mltDash', gh: 0.6 }, 'o'], [10, { p: 'mltDash', gh: 0.4 }], [14, { p: 'ready', gh: 0 }, 'sine']], blend: 2 },
    backdash: { k: [[0, 'ready'], [3, { p: 'mltHop', gh: 0.4 }, 'o'], [12, { p: 'mltHop', hip: [-10, -74] }], [16, { p: 'ready', gh: 0 }, 'sine']], blend: 2 },
    brake: { k: [[0, { p: 'mltBrake', sq: 0.95 }], [6, { p: 'mltBrake', sq: 1 }, 'o'], [14, 'ready', 'sine']], blend: 2 },
    // gestos soltos (camada aditiva sobre a guarda)
    // joga a pedra da palma para cima e ela desce devagar de volta (o peso dela ele escolhe)
    'fid.mltToss': {
      k: [[0, 'ready'], [6, { p: 'ready', hF: [46, 14], hd: 2 }, 'o'], [10, { p: 'ready', hF: [48, -4], hd: -8 }, 'snap'], [26, { p: 'ready', hF: [48, 0], hd: -10 }, 'sine'],
        [34, { p: 'ready', hF: [48, 10], hd: 2 }, 'o'], [44, 'ready', 'sine']],
      blend: 3,
    },
    // passa uma conta-mestra entre os dedos da mão de trás (a marca do antebraço acende)
    'fid.mltBead': {
      k: [[0, 'ready'], [8, { p: 'ready', hB: [16, 14], hd: 14, glow: 0.3 }, 'o'], [16, { p: 'ready', hB: [18, 12], hd: 16, glow: 0.4 }, 'sine'],
        [22, { p: 'ready', hB: [20, 10], hd: 16, glow: 0.4 }, 'snap'], [30, { p: 'ready', hB: [18, 12], hd: 12, glow: 0.2 }, 'sine'], [40, 'ready', 'sine']],
      blend: 3,
    },
    // troca o mudra: os dedos sobem diante do rosto e os seixos da aura correm
    'fid.mltMudra': {
      k: [[0, 'ready'], [8, { p: 'ready', hB: [24, -30], hd: 4, glow: 0.5 }, 'o'], [24, { p: 'ready', hB: [24, -32], hd: 6, glow: 0.6 }, 'sine'],
        [32, { p: 'ready', hB: [26, -10], glow: 0.2 }, 'o'], [42, 'ready', 'sine']],
      blend: 3,
    },
    hitHigh: { k: [[0, { p: 'mltHitHi', hd: -10 }], [3, 'mltHitHi', 'o'], [9, { p: 'mltHitHi', hd: -12 }], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    hitMid: { k: [[0, { p: 'mltHitMid', ln: 6 }], [3, 'mltHitMid', 'o'], [9, { p: 'mltHitMid', hd: 8 }], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    hitLow: { k: [[0, 'mltHitLow'], [3, { p: 'mltHitLow', hip: [-8, -54] }, 'o'], [9, 'mltHitLow'], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    // entrada: de pé, ergue a palma e três seixos sobem do chão; fecha a mão e eles caem; reverência e guarda
    intro: {
      k: [
        [0, 'mltStand'], [16, { p: 'mltPalmUp', pl: 0 }, 'o'], [30, { p: 'mltConjure', aux: 1 }, 'sine'], [56, { p: 'mltConjure', hd: -12, aux: 1 }, 'sine'],
        [64, { p: 'mltStand', hF: [30, 20], glow: 0.2 }, 'snap'], [78, { p: 'mltBow' }, 'o'], [92, { p: 'mltBow', hd: 22 }, 'sine'],
        [110, { p: 'mltCrouch', sq: 0.92 }, 'o'], [118, { p: 'mltReady', sq: 1 }, 'snap'], [132, 'ready', 'sine'],
      ],
      blend: 1,
    },
    // vitória: senta no ar em lótus, a um palmo do chão, e as três contas-mestras giram em volta dele
    victory: {
      k: [[0, 'ready'], [12, 'mltStand', 'o'], [26, { p: 'mltConjure', aux: 1 }, 'sine'], [46, { p: 'mltLotus', aux: 1 }, 'o'], [80, { p: 'mltLotus', hd: 14, aux: 1 }, 'sine'],
        [110, { p: 'mltLotus', hd: 8, hip: [0, -126], aux: 1 }, 'sine'], [140, { p: 'mltLotus', hd: 12, aux: 1 }, 'sine']],
      blend: 4,
    },
  },
};

// reações do rival (valem para o elenco inteiro; só usam poses da biblioteca comum)
Object.assign(GENERIC_ANIMS, {
  // LEVE: perdeu o peso no ar — os membros soltos, o corpo deriva devagar
  mltFloat: {
    k: [[0, { p: 'flyBack', rot: -8, ln: -10, hd: -6, hF: [30, -20], hB: [-24, -26], fF: [20, -20], fB: [-20, -10] }],
      [16, { p: 'flyBack', rot: 6, ln: -4, hd: 4, hF: [36, -10], hB: [-20, -34], fF: [26, -14], fB: [-14, -18] }, 'sine'],
      [32, { p: 'flyBack', rot: -8, ln: -10, hd: -6, hF: [30, -20], hB: [-24, -26], fF: [20, -20], fB: [-20, -10] }, 'sine']],
    loop: true, len: 32, blend: 3,
  },
  // QUEDA: o peso volta de uma vez — cai de bruços, braços abertos, como pedra
  mltSlam: {
    k: [[0, { p: 'hitFwd', rot: 70, ln: 40, hd: 20, hF: [40, -30], hB: [-30, -30] }], [6, { p: 'lieFace', rot: 0 }, 'i2'], [18, { p: 'lieFace' }, 'sine']],
    blend: 1,
  },
  // esmagado pelo peso de cima: os joelhos cedem e os braços seguram o ar sobre a cabeça
  mltCrushed: {
    k: [[0, { p: 'squat', sq: 0.8, hF: [20, -40], hB: [8, -44], hd: 20 }], [5, { p: 'squat', sq: 0.9, hF: [22, -36], hB: [10, -40], hd: 24 }, 'o'], [14, { p: 'squat', sq: 1, hF: [24, -30], hB: [12, -34], hd: 18 }, 'sine']],
    blend: 1,
  },
  // afundado no chão até os joelhos (Afundar o Chão)
  mltSunk: {
    k: [[0, { p: 'kneel', hd: 16, hF: [30, 10], hB: [10, 14] }], [8, { p: 'kneel', hd: 22, sq: 0.92, hF: [34, 4], hB: [14, 8] }, 'o'], [16, { p: 'kneel', hd: 18, sq: 1 }, 'sine']],
    blend: 2,
  },
  // prensado entre duas lajes: os braços colados ao corpo, o corpo estreito
  mltPressed: {
    k: [[0, { p: 'stand', hF: [8, 30], hB: [-6, 30], fF: [6, 0], fB: [-6, 0], hd: 10, sq: 1.06 }], [6, { p: 'stand', hF: [6, 26], hB: [-4, 26], fF: [4, 0], fB: [-4, 0], hd: 16, sq: 1.1 }, 'o']],
    blend: 1,
  },
  // pêndulo: pendurado pelo peito num fio invisível, as pernas atrasadas
  mltHang: {
    k: [[0, { p: 'flyBack', rot: 0, ln: 6, hd: 10, hF: [20, 30], hB: [-10, 34], fF: [-14, 20], fB: [-26, 12] }], [10, { p: 'flyBack', rot: 4, ln: 10, hd: 14, hF: [24, 34], hB: [-8, 36], fF: [-18, 24], fB: [-30, 14] }, 'sine']],
    blend: 2,
  },
});

// parado: a pedra da palma sobe e desce meio palmo (o idleFn só mexe na mão: a pedra é do desenho), a mão do mudra
// quase não se move, o peso troca de pé sem o tronco sair da vertical
MLT_DEF.look.idleFn = (out, t) => {
  const w = Math.sin(t * 1.4);
  out[PX['hF.1']] += Math.sin(t * 1.1) * 2.2;
  out[PX['hF.0']] += Math.cos(t * 0.8) * 1.4;
  out[PX['hB.1']] += Math.sin(t * 0.7) * 1;
  out[PX['hip.0']] += Math.sin(t * 0.6) * 1.2;
  out[PX.hd] += w * 1.1;
};
