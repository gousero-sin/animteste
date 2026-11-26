// Ordem dos Monges (Templo Nevado) — o Monge da Gravidade (MOTOR 4.5, versão final). O monge que nunca cai: baixo,
// atarracado e o mais largo da Ordem, uns quarenta anos, tronco de barril, pescoço grosso, antebraços de ferreiro, coque
// alto preso por um aro de ferro e um grampo atravessado. Túnica cinza-chumbo cruzada no peito, mangas largas presas por
// faixas amaranto, faixa de cintura amaranto de duas pontas, saia pesada com sete pesos de chumbo na barra, aba da kasaya
// com o selo 垂 nas costas, pés e canelas enfaixados. Peça-assinatura: o MALA DE CHUMBO (doze contas do tamanho de um
// punho) que cruza o peito e termina no FERRO DO TEMPLO, um prumo de ferro fundido do tamanho da cabeça.
// Mecânica (moves/monk.js): o PRUMO — ele tira o centro de gravidade do rival de cima dos pés.
// Desenho em draw-monk.js e draw-monk-rig.js; perfil de movimento em draw-monk-motion.js; efeitos em fx/monk*.js; sons
// em audio/sfx-monk.js. O cadastro em CHAR_DEFS acontece no fim de moves/monk-combos.js, com o kit inteiro pronto.
'use strict';

// limites de membro (pernas de 92 e braços de 66 em unidades de pose): nenhuma pose estica além disso
const GRV_LEG_MAX = 88, GRV_ARM_MAX = 63;
function grvFit(p) {
  const q = Object.assign({}, p);
  if (q.hip) {
    let hy = q.hip[1];
    for (const f of ['fF', 'fB']) {
      if (!q[f] || q[f][1] < -2) continue;
      const dx = q[f][0] - q.hip[0], need = q[f][1] - Math.sqrt(Math.max(0, GRV_LEG_MAX * GRV_LEG_MAX - dx * dx));
      if (hy < need) hy = need;
    }
    q.hip = [q.hip[0], hy];
    for (const f of ['fF', 'fB']) {
      if (!q[f]) continue;
      const dx = q[f][0] - q.hip[0], dy = q[f][1] - q.hip[1], d = Math.hypot(dx, dy);
      if (d > GRV_LEG_MAX) q[f] = [q.hip[0] + dx / d * GRV_LEG_MAX, q.hip[1] + dy / d * GRV_LEG_MAX];
    }
  }
  for (const h of ['hF', 'hB']) {
    if (!q[h]) continue;
    const d = Math.hypot(q[h][0], q[h][1]);
    if (d > GRV_ARM_MAX) q[h] = [q[h][0] / d * GRV_ARM_MAX, q[h][1] / d * GRV_ARM_MAX];
  }
  return q;
}
// toda pose declara brilho, giro, giro vertical, o fio do ferro (pl/pa) e o aux (olhos abertos): nenhum canal vaza de
// uma chave para a seguinte
function grvPoses(lib) {
  const out = {};
  for (const k in lib) out[k] = grvFit(Object.assign({ glow: 0, rot: 0, aux: 0, pl: 0, pa: 90 }, lib[k]));
  return out;
}

const GRV_DEF = {
  id: 'monk',
  name: 'Monge da Gravidade',
  short: 'GRAVIDADE',
  glyph: '垂',
  engine: 4.5,
  desc: 'Tira o rival do prumo: cada golpe afasta o centro de gravidade dele dos pés. Ele desce pesado e pousa preso; a 100 tomba, para o lado onde ele mesmo levava o peso. ↓ + especial calça o pé dele.',
  stats: {
    hp: 1100, walkF: 222, walkB: 190, run: 520,
    dashV: 780, dashF: 14, dashInv: [2, 8], bdashV: 720, bdashF: 16, bdashInv: [1, 9],
    jumpV: 1150, jump2V: 760, jumpX: 280, airAccel: 2000, airMax: 300, jumpPre: 4,
    gravity: 3300, fallMax: 1650, maxJumps: 2, weight: 1.2,
    airDashes: 0, airDashV: 800, airDashF: 14, wallJumpX: 560,
  },
  rig: { scale: 0.96, lw: 19, tw: 27, hr: 22, weapon: 'sigil' },
  look: {
    accent: '#c2337a', ghost: '#e2a2c4', tint: '#c2337a', glowRGB: '255,140,200',
    smear: 0.85, smearRGB: '122,29,76',
    grv: {
      robe: '#4a4856', robeShade: '#2f2e38', robeHi: '#6c6a7a', ink: '#0c0b10',
      sash: '#c2337a', sashShade: '#7a1d4c', sashHi: '#e0609c',
      bead: '#3a3c44', beadHi: '#8d93a0', iron: '#24252b', ironHi: '#a3a9b6', brass: '#d2a64a', brassHi: '#f0d68a',
      skin: '#b98a66', skinShade: '#8a6146', skinHi: '#d8ab86', skinLine: '#2b1a10',
      wrap: '#d9d2c3', wrapShade: '#a69d8b', hair: '#121116', hairHi: '#4a4656',
    },
    // a física do pano; o desenho de cada peça (saia com os pesos, aba com o selo, mangas e pontas da faixa) é do
    // draw-monk.js, por isso as cores daqui são transparentes
    cloth: [
      { type: 'waist', grv: 'skirt', cols: 6, rows: 5, w: 64, len: 46, color: 'rgba(0,0,0,0)', line: 'rgba(0,0,0,0)', tatter: 0, wind: 40, lift: 0.04, flare: 0.5, grav: 3200, seed: 17 },
      { type: 'cape', grv: 'kasaya', cols: 4, rows: 5, w: 40, len: 58, back: 6, color: 'rgba(0,0,0,0)', line: 'rgba(0,0,0,0)', tatter: 0, wind: 60, lift: 0.05, flare: 0.3, grav: 2600, seed: 29 },
      { type: 'strip', grv: 'sash', bone: ['hip', 'neck'], at: 0.14, cols: 2, rows: 5, w: 14, len: 42, color: 'rgba(0,0,0,0)', line: 'rgba(0,0,0,0)', tatter: 0, wind: 120, lift: 0.2, flare: 0.4, grav: 1700, layer: 'back', seed: 41 },
      { type: 'strip', grv: 'sleeveB', bone: ['eB', 'hB'], at: 0.3, cols: 3, rows: 4, w: 20, len: 34, color: 'rgba(0,0,0,0)', line: 'rgba(0,0,0,0)', tatter: 0, wind: 70, lift: 0.1, flare: 0.8, grav: 1500, layer: 'back', seed: 53 },
      { type: 'strip', grv: 'sleeveF', bone: ['eF', 'hF'], at: 0.3, cols: 3, rows: 4, w: 20, len: 34, color: 'rgba(0,0,0,0)', line: 'rgba(0,0,0,0)', tatter: 0, wind: 70, lift: 0.1, flare: 0.8, grav: 1500, layer: 'front', seed: 59 },
    ],
  },
  poses: grvPoses({
    // cavalo baixo, tronco a prumo, as palmas segurando uma bola diante do ventre: a palma da frente por cima, na altura
    // do peito, a de trás por baixo, acima da faixa; as duas longe do corpo, para a bola e os braços lerem fora da
    // cintura, do joelho e do mala
    ready: { hip: [0, -64], ln: 0, hd: 6, hF: [52, 8], hB: [46, 42], fF: [52, 0], fB: [-50, 0] },
    grvReady: { hip: [0, -64], ln: 0, hd: 6, hF: [52, 8], hB: [46, 42], fF: [52, 0], fB: [-50, 0] },
    // a guarda: as duas palmas de pé diante do peito, a base mais larga
    guard: { hip: [-4, -64], ln: 0, hd: 8, hF: [32, -2], hB: [24, 10], fF: [44, 0], fB: [-44, 0] },
    grvRoot: { hip: [-4, -64], ln: 0, hd: 8, hF: [32, -2], hB: [24, 10], fF: [44, 0], fB: [-44, 0] },
    // corrida de pés planos: pesado, o tronco quase não deita
    run: { hip: [10, -72], ln: 12, hd: -4, hF: [26, 22], hB: [-26, 20], fF: [32, 0], fB: [-32, -8] },
    // alerta: afunda e abre as palmas à frente
    grvAlert: { hip: [2, -60], ln: 0, hd: 4, hF: [42, 6], hB: [34, 14], fF: [46, 0], fB: [-46, 0] },
    grvCrouch: { hip: [0, -48], ln: 4, hd: 6, hF: [32, 28], hB: [22, 32], fF: [42, 0], fB: [-42, 0] },
    // no ar: sobe encolhido, no ápice joelhos no peito e mãos no ventre, cai reto com os pés para baixo
    grvRise: { hip: [0, -88], ln: 2, hd: -4, hF: [26, 16], hB: [18, 20], fF: [22, -32], fB: [-14, -24] },
    grvApex: { hip: [0, -90], ln: 6, hd: 6, hF: [20, 34], hB: [14, 36], fF: [22, -52], fB: [-6, -46] },
    grvFall: { hip: [0, -92], ln: 0, hd: -2, hF: [30, 8], hB: [-24, 12], fF: [10, -6], fB: [-12, -2] },
    grvLand: { hip: [0, -44], ln: 6, hd: 8, hF: [36, 26], hB: [-24, 28], fF: [46, 0], fB: [-46, 0] },
    grvBrake: { hip: [-8, -62], ln: -2, hd: 6, hF: [40, 4], hB: [-20, 16], fF: [48, 0], fB: [-34, 0] },
    grvDash: { hip: [12, -62], ln: 8, hd: 0, hF: [40, 10], hB: [30, 18], fF: [46, 0], fB: [-50, -6] },
    grvHop: { hip: [-12, -78], ln: -4, hd: 6, hF: [32, 8], hB: [-16, 18], fF: [24, -14], fB: [-30, -18] },
    // apanhando: o corpo fica a prumo e quem balança é o joão-bobo (draw-monk-motion.js)
    grvHitHi: { hip: [-8, -72], ln: -8, hd: -18, hF: [32, 22], hB: [-26, 20], fF: [42, 0], fB: [-40, 0] },
    grvHitMid: { hip: [-12, -62], ln: 12, hd: 12, hF: [22, 38], hB: [8, 40], fF: [40, 0], fB: [-44, 0] },
    grvHitLow: { hip: [-6, -56], ln: 6, hd: 2, hF: [36, 26], hB: [-22, 26], fF: [30, -10], fB: [-44, 0] },
    // o joão-bobo a 60°: deita para trás sem tirar os calcanhares
    grvTip: { hip: [-24, -54], ln: -58, hd: 14, hF: [34, -14], hB: [-8, -26], fF: [38, 0], fB: [-26, 0] },
    // o rival no ombro, como um saco de arroz
    grvSack: { hip: [0, -86], ln: 4, hd: 10, hF: [14, -44], hB: [26, 6], fF: [20, -24], fB: [-16, -14] },
    // pisão de zhenjiao: o pé de trás bate, o corpo afunda inteiro
    grvStomp: { hip: [6, -54], ln: 2, hd: 8, hF: [32, 32], hB: [-30, 30], fF: [40, 0], fB: [-40, 0] },
    grvStompW: { hip: [-4, -82], ln: -2, hd: 4, hF: [28, 10], hB: [-24, 14], fF: [38, 0], fB: [-14, -34] },
    // girando o mala como manivela
    grvCrank: { hip: [0, -68], ln: 0, hd: -2, hF: [42, -16], hB: [14, 22], fF: [44, 0], fB: [-44, 0], pl: 60, pa: -40 },
    // cenas
    grvStand: { hip: [0, -84], ln: 0, hd: 6, hF: [10, 50], hB: [-8, 50], fF: [16, 0], fB: [-16, 0] },
    grvBow: { hip: [0, -82], ln: 10, hd: 16, hF: [26, -8], hB: [22, -6], fF: [16, 0], fB: [-16, 0] },
    grvLean: { hip: [-28, -46], ln: -72, hd: 18, hF: [30, -24], hB: [-4, -30], fF: [34, 0], fB: [-22, 0] },
    grvIronLook: { hip: [0, -80], ln: 0, hd: -10, hF: [30, -30], hB: [16, 30], fF: [18, 0], fB: [-18, 0], pl: 36, pa: 90 },
  }),
  anims: {
    prejump: { k: [[0, 'ready'], [4, 'grvCrouch', 'o']], blend: 2 },
    jump: { k: [[0, 'grvCrouch'], [4, 'grvRise', 'o'], [18, 'grvApex', 'sine'], [26, 'grvFall', 'sine']], blend: 1 },
    jumpB: { k: [[0, 'grvCrouch'], [4, { p: 'grvRise', ln: -6 }, 'o'], [18, 'grvApex', 'sine'], [26, 'grvFall', 'sine']], blend: 1 },
    fall: { k: [[0, 'grvFall'], [14, { p: 'grvFall', hd: 4, hF: [32, 4] }, 'sine']], blend: 5 },
    // o segundo pulo: um tranco curto de joelhos, sem pirueta (ele não gira; o corpo fica a prumo)
    jump2: { k: [[0, 'grvApex'], [4, { p: 'grvRise', sq: 0.92 }, 'o'], [10, { p: 'grvApex', sq: 1 }, 'sine'], [22, 'grvFall', 'sine']], blend: 1 },
    jump2b: { k: [[0, 'grvApex'], [4, { p: 'grvRise', ln: -6, sq: 0.92 }, 'o'], [10, { p: 'grvApex', sq: 1 }, 'sine'], [22, 'grvFall', 'sine']], blend: 1 },
    land: { k: [[0, { p: 'grvLand', sq: 0.8 }], [5, { p: 'grvLand', sq: 1 }, 'o'], [16, 'ready', 'sine']], blend: 1 },
    dash: { k: [[0, 'ready'], [3, { p: 'grvDash', gh: 0.6 }, 'o'], [10, { p: 'grvDash', gh: 0.4 }], [14, { p: 'ready', gh: 0 }, 'sine']], blend: 2 },
    backdash: { k: [[0, 'ready'], [3, { p: 'grvHop', gh: 0.4 }, 'o'], [12, { p: 'grvHop', hip: [-10, -72] }], [16, { p: 'ready', gh: 0 }, 'sine']], blend: 2 },
    brake: { k: [[0, { p: 'grvBrake', sq: 0.95 }], [6, { p: 'grvBrake', sq: 1 }, 'o'], [14, 'ready', 'sine']], blend: 2 },
    // gestos soltos (camada aditiva sobre a guarda)
    // passa uma conta grande entre os dedos (o clique de chumbo sai no efeito)
    'fid.grvBead': {
      k: [[0, 'ready'], [6, { p: 'ready', hF: [16, 10], hB: [20, 14], hd: 14 }, 'o'], [12, { p: 'ready', hF: [18, 8], hB: [18, 12], hd: 16 }, 'sine'],
        [16, { p: 'ready', hF: [20, 12], hB: [18, 10], hd: 16 }, 'snap'], [24, { p: 'ready', hF: [18, 8], hB: [20, 14], hd: 14 }, 'sine'], [36, 'ready', 'sine']],
      blend: 3,
    },
    // ergue o ferro pela ponta do mala diante do olho, como pedreiro, e solta
    'fid.grvIron': {
      k: [[0, 'ready'], [8, { p: 'ready', hF: [30, -26], hd: -6, pl: 34, pa: 90 }, 'o'], [22, { p: 'ready', hF: [30, -28], hd: -10, pl: 36, pa: 90 }, 'sine'],
        [30, { p: 'ready', hF: [30, -28], hd: -8, pl: 36, pa: 92 }, 'sine'], [36, { p: 'ready', pl: 0, pa: 90 }, 'o'], [46, 'ready', 'sine']],
      blend: 3,
    },
    // balança calcanhar-ponta e assenta (o joão-bobo do perfil gira o corpo em volta dos pés)
    'fid.grvRock': {
      k: [[0, 'ready'], [8, { p: 'ready', hip: [4, -66], hd: 2 }, 'sine'], [16, { p: 'ready', hip: [-4, -66], hd: 10 }, 'sine'],
        [24, { p: 'ready', hip: [3, -65], hd: 4 }, 'sine'], [32, { p: 'ready', hip: [-2, -64] }, 'sine'], [42, 'ready', 'sine']],
      blend: 3,
    },
    hitHigh: { k: [[0, { p: 'grvHitHi', hd: -10 }], [3, 'grvHitHi', 'o'], [9, { p: 'grvHitHi', hd: -12 }], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    hitMid: { k: [[0, { p: 'grvHitMid', ln: 6 }], [3, 'grvHitMid', 'o'], [9, { p: 'grvHitMid', hd: 8 }], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    hitLow: { k: [[0, 'grvHitLow'], [3, { p: 'grvHitLow', hip: [-8, -52] }, 'o'], [9, 'grvHitLow'], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    // entrada: desce o ferro até tocar o chão, olha o fio, acena e assenta
    intro: {
      k: [
        [0, { p: 'grvStand', hF: [30, -30], pl: 30, pa: 90 }], [14, { p: 'grvIronLook', pl: 36, pa: 90 }, 'o'], [34, { p: 'grvIronLook', hF: [34, 24], hd: 18, pl: 54, pa: 90 }, 'sine'],
        [46, { p: 'grvIronLook', hF: [34, 26], hd: 24, pl: 54, pa: 90 }, 'sine'], [60, { p: 'grvStand', hd: 6, pl: 0, pa: 90 }, 'o'],
        [72, { p: 'grvBow' }, 'o'], [84, { p: 'grvBow', hd: 22 }, 'sine'], [96, { p: 'grvBow', hd: 10 }, 'sine'],
        [110, { p: 'grvCrouch', sq: 0.9 }, 'o'], [118, { p: 'grvReady', sq: 1 }, 'snap'], [132, 'ready', 'sine'],
      ],
      blend: 1,
    },
    // vitória: inclina-se para trás até quase deitar sem tirar os pés, volta ao prumo devagar e abre os olhos
    victory: {
      k: [[0, 'ready'], [10, 'grvStand', 'o'], [34, 'grvLean', 'sine'], [48, { p: 'grvLean', hd: 22 }, 'sine'], [80, { p: 'grvStand', ln: 6 }, 'sine'],
        [90, { p: 'grvStand', ln: -3 }, 'sine'], [98, { p: 'grvStand', ln: 1, aux: 1 }, 'sine'], [112, { p: 'grvBow', aux: 1 }, 'o'], [140, { p: 'grvBow', hd: 20, aux: 1 }, 'sine']],
      blend: 4,
    },
  },
};

// reações do rival (valem para o elenco inteiro; só usam poses da biblioteca comum)
Object.assign(GENERIC_ANIMS, {
  // tombo de costas: os braços girando para não cair
  grvTopBack: {
    k: [[0, { p: 'flyBack', rot: 0, ln: -20, hd: -10, hF: [30, -40], hB: [-20, -46] }], [5, { p: 'flyBack', rot: -10, ln: -34, hd: -18, hF: [-10, -56], hB: [30, -30] }, 'sine'],
      [10, { p: 'flyBack', rot: -24, ln: -40, hd: -20, hF: [30, -40], hB: [-24, -44] }, 'sine'], [16, { p: 'flyBack', rot: -34, ln: -44, hd: -24, hF: [-6, -54], hB: [26, -28] }, 'sine'],
      [24, { p: 'flyBack', rot: -40, ln: -40 }, 'sine']],
    blend: 1,
  },
  // tombo de cara: as mãos à frente para aparar a queda
  grvTopFront: {
    k: [[0, { p: 'hitFwd', rot: 0, ln: 30, hd: 14, hF: [46, 10], hB: [40, 16] }], [6, { p: 'hitFwd', rot: 20, ln: 46, hd: 20, hF: [56, 20], hB: [50, 26] }, 'sine'],
      [14, { p: 'lieFace', rot: 0 }, 'o'], [24, { p: 'lieFace' }, 'sine']],
    blend: 1,
  },
  // pouso preso: joelhos dobrados, as mãos nas coxas, o corpo pesado demais para sair
  grvHeavyLand: {
    k: [[0, { p: 'squat', sq: 0.84, hF: [20, 52], hB: [10, 54], hd: 14 }], [4, { p: 'squat', sq: 0.96, hF: [22, 50], hB: [12, 52], hd: 18 }, 'o'], [10, { p: 'squat', sq: 1, hF: [22, 48], hB: [12, 50], hd: 10 }, 'sine']],
    blend: 1,
  },
  // cinemática: o baixo virou a parede — cai de lado, o corpo deitado no ar, os braços para o novo chão
  grvSideFall: {
    k: [[0, { p: 'flyBack', rot: 90, ln: -10, hd: 10, hF: [30, 40], hB: [-20, 44] }], [8, { p: 'flyBack', rot: 90, ln: -18, hd: 14, hF: [44, 24], hB: [-30, 30] }, 'sine'],
      [16, { p: 'flyBack', rot: 90, ln: -10, hd: 10, hF: [30, 40], hB: [-20, 44] }, 'sine']],
    loop: true, len: 16, blend: 2,
  },
  // no ombro do monge, dobrado ao meio como um saco de arroz
  grvSacked: { k: [[0, { p: 'tuck', rot: 70, ln: 70, hd: 30, hF: [10, 56], hB: [0, 58], fF: [-30, -50], fB: [-44, -40] }], [10, { p: 'tuck', rot: 76, ln: 76, hd: 34, hF: [14, 58], hB: [4, 60] }, 'sine']], blend: 2 },
  // de joelho, com o peso todo do monge na coxa dobrada
  grvKneel: { k: [[0, { p: 'kneel', hd: 10 }], [6, { p: 'kneel', hd: 18, sq: 0.94 }, 'o'], [14, { p: 'kneel', hd: 14, sq: 1 }, 'sine']], blend: 2 },
});

// parado a prumo: a respiração é de barriga (o quadril quase não sobe), as palmas da bola giram devagar uma sobre a
// outra e o peso troca de pé sem o tronco sair da vertical
GRV_DEF.look.idleFn = (out, t) => {
  const w = Math.sin(t * 1.5);
  out[PX['hF.0']] += Math.cos(t * 0.9) * 3;
  out[PX['hF.1']] += Math.sin(t * 0.9) * 2.4;
  out[PX['hB.0']] -= Math.cos(t * 0.9) * 3;
  out[PX['hB.1']] -= Math.sin(t * 0.9) * 2.4;
  out[PX['hip.0']] += Math.sin(t * 0.7) * 1.2;
  out[PX.hd] += w * 1.2;
};
