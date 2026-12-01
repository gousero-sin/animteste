// Lança da Tempestade — golpes por direção, aéreos de ↓ e o combo neutro. A estocada é reta: só a haste faz arco.
//   → leve   Passo e Ponta          desliza 90 e a ponta chega junto
//   ↑ leve   Ponta no Queixo        a ponta sobe por baixo do queixo: lança curto
//   ↓ leve   Ponta no Pé            rente ao chão, no peito do pé
//   ← leve   Recolher a Haste       bate de haste e já recua 90
//   → chute  Chute sobre a Haste    apoiado na lança cravada, a sola passa por cima dela
//   ↑ chute  Joelho e Conto         o joelho sobe e o conto vem atrás por baixo: lança
//   ← chute  Giro de Calcanhar      meia-volta e o calcanhar de trás
//   no ar ↓  Ponta para Baixo · Queda de Prumo Curta (desce de ponta, quica) · Pisão Enviesado (diagonal, quica nele)
//   LC       Costura                cinco estocadas que desenham um raio no corpo do rival; na quinta os riscos se ligam
'use strict';

Object.assign(LNC_DEF.poses, lncPoses({
  // ponta no queixo: a folha sobe em diagonal, de baixo para cima
  lncQueixo: { hip: [8, -70], ln: 14, hd: -16, hF: [50, -22], fF: [48, 0], fB: [-44, 0], sa: -38, sg: 92, sb: 36 },
  // ponta no pé: o corpo deitado, a ponta rente ao chão
  lncPe: { hip: [10, -46], ln: 40, hd: -14, hF: [52, 34], fF: [58, 0], fB: [-50, 0], sa: 12, sg: 132, sb: 76 },
  // chute sobre a haste: a lança cravada segura o corpo, que vai de lado por cima dela
  lncSobre: { hip: [14, -92], ln: -34, hd: 10, hF: [20, 24], hB: [-30, 0], fF: [92, -70], fB: [10, -30], sa: -80, sg: 150, sb: -1 },
  // joelho e conto: a lança invertida (a ponta para trás e para baixo), o conto sobe na frente
  lncJoelho: { hip: [10, -92], ln: -6, hd: -18, hF: [36, -20], fF: [36, -56], fB: [-8, -6], sa: -236, sg: 84, sb: 150 },
  // giro de calcanhar (de costas sob turn 1: o pé de trás aponta para o rival); a lança de pé é o eixo
  lncCalcW: { hip: [-4, -82], ln: 20, hd: 4, hF: [24, 10], hB: [-30, 6], fF: [30, 0], fB: [-20, -30], sa: -96, sg: 120, sb: -1 },
  lncCalc: { hip: [6, -84], ln: 40, hd: 14, hF: [22, 30], hB: [-4, 32], fF: [26, 0], fB: [-100, -64], sa: -96, sg: 120, sb: -1 },
  // no ar ↓
  lncArBaixo: { hip: [0, -88], ln: 26, hd: 8, hF: [40, 34], fF: [20, -40], fB: [-16, -20], sa: 64, sg: 90, sb: 34 },
  lncPisao: { hip: [0, -90], ln: -10, hd: 4, hF: [10, -10], hB: [-30, -6], fF: [56, -6], fB: [-14, -40], sa: -110, sg: 100, sb: -1 },
}));

Object.assign(MOVES.storm, {
  LF: {
    name: 'Passo e Ponta', s: 7, a: 3, r: 13,
    anim: [[0, 'ready'], [4, { p: 'lncRecolhe', hip: [-8, -72], ln: 0 }, 'o'], [7, { p: 'lncEstoca', hip: [12, -66], ln: 26, hF: [56, 8], sa: 2, gh: 0.4, zap: 0.5 }, 'snap'], [10, { p: 'lncEstoca', hip: [12, -66], ln: 26, hF: [56, 8], sa: 2 }],
      [15, { p: 'lncEstoca', hip: [4, -70], ln: 16, hF: [44, 14], sa: 6, zap: 0, gh: 0 }, 'o'], [23, 'ready', 'sine']],
    vel: [[0, 0], [1, 900], [6, 900], [8, 0]],
    script: lncParaNaPonta,
    hits: [{ f: 7, n: 3, seg: LNC_PONTA, pad: 13, dmg: 32, stun: 19, bstun: 11, kb: [200, 0], stop: 4, h: 'mid', fx: 'lncFuro', sfx: 'lncEstoca', lncTip: true }],
    ev: [[1, 'lncDeslizaFx'], [7, 'lncRiscoFx']],
  },
  LU: {
    name: 'Ponta no Queixo', s: 6, a: 4, r: 14,
    anim: [[0, 'ready'], [3, { p: 'lncBaixa', hip: [-6, -58], ln: 26 }, 'o'], [6, { p: 'lncQueixo', gh: 0.5, zap: 0.5 }, 'snap'], [10, 'lncQueixo'], [16, { p: 'lncQueixo', hF: [44, -10], sa: -30, zap: 0, gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [3, 200], [7, 0]],
    hits: [{ f: 6, n: 4, seg: LNC_PONTA, pad: 15, dmg: 32, stun: 22, bstun: 11, kb: [50, -560], akb: [50, -640], stop: 4, h: 'high', fx: 'lncFuro', sfx: 'lncEstoca', lncTip: true }],
    ev: [[6, 'lncRiscoFx']],
  },
  LD: {
    name: 'Ponta no Pé', s: 6, a: 3, r: 13,
    anim: [[0, 'ready'], [3, { p: 'lncBaixa', hip: [-12, -52] }, 'o'], [6, { p: 'lncPe', gh: 0.4, zap: 0.4 }, 'snap'], [9, 'lncPe'], [15, { p: 'lncBaixa', gh: 0 }, 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 180], [7, 0]],
    hits: [{ f: 6, n: 3, seg: LNC_PONTA, pad: 14, dmg: 28, stun: 18, bstun: 11, kb: [160, 0], stop: 4, h: 'low', fx: 'lncFuro', sfx: 'lncEstoca', lncTip: true }],
    ev: [[6, 'lncSulcoFx']],
  },
  LB: {
    name: 'Recolher a Haste', s: 5, a: 5, r: 14,
    anim: [[0, 'ready'], [2, { p: 'lncEstoca', hip: [6, -70], hF: [50, 6], sa: 0 }, 'o'], [5, { p: 'lncEstoca', hip: [10, -68], sa: -2, gh: 0.4 }, 'snap'], [10, { p: 'lncRecolhe', gh: 0.2 }, 'o'], [16, { p: 'lncRecolhe', hip: [-10, -74], gh: 0 }], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 220], [5, 60], [6, -300], [9, -1100], [14, -300], [16, 0]],
    hits: [{ f: 5, n: 5, seg: LNC_TODA, pad: 14, dmg: 34, stun: 18, bstun: 12, kb: [300, 0], stop: 4, h: 'mid', fx: 'lncPancada', sfx: 'lncHaste' }],
    ev: [[6, 'lncDeslizaFx']],
  },
  KF: {
    name: 'Chute sobre a Haste', s: 10, a: 6, r: 20,
    anim: [[0, 'ready'], [5, { p: 'lncChute', hip: [-10, -80], ln: -10, fF: [20, -40] }, 'o'], [10, { p: 'lncSobre', gh: 0.6 }, 'snap'], [16, 'lncSobre'], [24, { p: 'lncChute', fF: [40, -10], gh: 0 }, 'o'], [36, 'ready', 'sine']],
    vel: [[0, 0], [5, 300], [10, 500], [15, 100], [18, 0]],
    hits: [{ f: 10, n: 6, seg: LNC_PERNA_Q, pad: 20, dmg: 52, stun: 24, bstun: 14, kb: [520, 0], stop: 6, h: 'mid', fx: 'lncSolaHit', sfx: 'lncSola', big: 1 }],
    ev: [[5, 'lncContoFx']],
  },
  KU: {
    name: 'Joelho e Conto', s: 8, a: 5, r: 22,
    anim: [[0, 'ready'], [4, { p: 'lncAgacha', sa: -100, sg: 120, sb: 150 }, 'o'], [8, { p: 'lncJoelho', gh: 0.6 }, 'snap'], [13, { p: 'lncJoelho', hip: [8, -94], fF: [30, -62] }], [22, { p: 'lncAgacha', sa: -110, sg: 120, sb: 150, gh: 0 }, 'o'], [35, { p: 'ready', sa: 26 }, 'sine']],
    vel: [[0, 0], [3, 240], [8, 40], [10, 0]],
    hits: [{ f: 8, n: 5, seg: [LNC_PERNA_Q, LNC_HASTE], pad: 20, dmg: 50, stun: 30, bstun: 14, kb: [70, -1080], akb: [70, -1020], stop: 6, h: 'high', fx: 'lncPancada', sfx: 'lncHaste', big: 1 }],
    ev: [[8, 'lncHasteFx']],
    jc: true, cw: [8, 26],
  },
  KB: {
    name: 'Giro de Calcanhar', s: 9, a: 5, r: 19,
    anim: [[0, 'ready'], [5, { p: 'lncCalcW', turn: 0.5 }, 'i2'], [9, { p: 'lncCalc', turn: 1, gh: 0.6 }, 'snap'], [14, { p: 'lncCalc', turn: 1.15, gh: 0.3 }], [21, { p: 'ready', turn: 2, gh: 0 }, 'o'], [33, { p: 'ready', turn: 2 }, 'sine']],
    vel: [[0, 0], [4, 160], [9, 40], [11, 0]],
    hits: [{ f: 9, n: 5, seg: ['hip', 'kB', 'fB'], pad: 22, dmg: 56, stun: 24, bstun: 15, kb: [380, 0], stop: 6, h: 'mid', fx: 'lncSolaHit', sfx: 'lncSola', big: 1 }],
    ev: [[5, 'lncContoFx']],
  },
  // ---------- no ar ↓ ----------
  JLD: {
    name: 'Ponta para Baixo', s: 5, a: 4, r: 11, air: true, landLag: 5,
    anim: [[0, 'lncCai'], [3, { p: 'lncArAlto', hF: [0, -30], sa: -40 }, 'o'], [5, { p: 'lncArBaixo', gh: 0.4, zap: 0.4 }, 'snap'], [9, 'lncArBaixo'], [20, { p: 'lncCai', gh: 0 }, 'sine']],
    hits: [{ f: 5, n: 4, seg: LNC_PONTA, pad: 15, dmg: 30, stun: 18, kb: [150, -100], akb: [150, 320], stop: 4, h: 'high', fx: 'lncFuro', sfx: 'lncEstoca', lncTip: true }],
    ev: [[5, 'lncRiscoFx']],
    cancel: ['JK', 'JH', 'JS', 'JKD', 'JHD', 'JSD'], cw: [5, 16],
  },
  JHD: {
    name: 'Queda de Prumo Curta', s: 9, a: 14, r: 12, air: true, landEnds: true, landLag: 12,
    anim: [[0, 'lncCai'], [5, { p: 'lncArAlto', zap: 0.4 }, 'o'], [9, { p: 'lncPrumo', sa: 78, gh: 0.5, zap: 0.8 }, 'snap'], [23, { p: 'lncPrumo', sa: 78, gh: 0.4 }], [35, { p: 'lncCai', gh: 0 }, 'sine']],
    impulse: [[9, 1400, 140]],
    hits: [{ f: 9, n: 14, seg: LNC_PONTA, pad: 18, dmg: 60, stun: 24, bstun: 16, kb: [200, -300], akb: [120, 1050], gb: true, stop: 8, h: 'high', fx: 'lncFuro', sfx: 'lncEstoca', big: 1, lncTip: true }],
    onLand(M, F) { emit(M, 'mvfx', F, { name: 'lncPousoFx', o: { x: 30, terra: 0 }, mv: 'JHD' }); },
    ev: [[9, 'lncRiscoFx']],
  },
  JKD: {
    name: 'Pisão Enviesado', s: 6, a: 16, r: 10, air: true, landEnds: true, landLag: 8,
    anim: [[0, 'lncCai'], [4, { p: 'lncPisao', fF: [20, -50] }, 'o'], [6, { p: 'lncPisao', gh: 0.6 }, 'snap'], [22, { p: 'lncPisao', gh: 0.3 }], [32, { p: 'lncCai', gh: 0 }, 'sine']],
    impulse: [[6, 1150, 820]],
    hitBounce: [240, 780],
    hits: [{ f: 6, n: 16, seg: LNC_PERNA, pad: 22, dmg: 48, stun: 22, bstun: 14, kb: [300, -160], akb: [260, 600], stop: 5, h: 'mid', fx: 'lncSolaHit', sfx: 'lncSola' }],
  },
  // ---------- combo fluido neutro: Costura ----------
  // cinco estocadas: ombro, quadril do outro lado, joelho, quadril, peito. O rastro de cada uma fica no ar; na quinta
  // os cinco riscos se ligam num zigue-zague só e acendem (o desenho é do fx/storm-combo.js)
  LC: {
    name: 'Costura', s: 3, a: 26, r: 24, multi: true,
    anim: [
      [0, 'lncVolta'], [1, { p: 'lncRecolhe', hip: [-6, -72] }, 'o'], [3, { p: 'lncEstoca', hF: [54, -14], sa: -12, zap: 0.5, gh: 0.4 }, 'snap'],
      [6, { p: 'lncRecolhe', hip: [-4, -70], hF: [14, 26] }, 'o'], [8, { p: 'lncEstoca', hF: [54, 16], sa: 8, zap: 0.5, gh: 0.4 }, 'snap'],
      [11, { p: 'lncRecolhe', hip: [-4, -66], hF: [14, 30] }, 'o'], [13, { p: 'lncEstoca', hip: [8, -58], ln: 32, hF: [52, 30], sa: 16, zap: 0.5, gh: 0.4 }, 'snap'],
      [16, { p: 'lncRecolhe', hip: [-4, -70], hF: [14, 26] }, 'o'], [18, { p: 'lncEstoca', hF: [54, 12], sa: 4, zap: 0.6, gh: 0.4 }, 'snap'],
      [21, { p: 'lncRecolhe', hip: [-20, -66], ln: -14, zap: 1 }, 'o'], [25, { p: 'lncLonga', hip: [14, -62], ln: 34, zap: 1, gh: 0.6 }, 'snap'], [31, { p: 'lncLonga', hip: [14, -62], ln: 34, gh: 0.4 }],
      [40, { p: 'lncEstoca', hip: [2, -70], ln: 16, hF: [44, 10], zap: 0, gh: 0 }, 'o'], [53, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 2, seg: LNC_PONTA, pad: 16, dmg: 20, stun: 26, bstun: 9, kb: [30, 0], stop: 3, h: 'high', fx: 'lncFuro', sfx: 'lncEstoca' },
      { f: 8, n: 2, seg: LNC_PONTA, pad: 16, dmg: 20, stun: 26, bstun: 9, kb: [0, 0], stop: 3, h: 'mid', fx: 'lncFuro', sfx: 'lncEstoca' },
      { f: 13, n: 2, seg: LNC_PONTA, pad: 16, dmg: 22, stun: 26, bstun: 9, kb: [0, 0], stop: 3, h: 'mid', fx: 'lncFuro', sfx: 'lncEstoca' },
      { f: 18, n: 2, seg: LNC_PONTA, pad: 16, dmg: 22, stun: 28, bstun: 9, kb: [0, 0], stop: 3, h: 'mid', fx: 'lncFuro', sfx: 'lncEstoca' },
      { f: 25, n: 4, seg: LNC_PONTA, pad: 18, dmg: 46, stun: 36, bstun: 16, kb: [860, -320], akb: [860, -340], wb: true, stop: 10, h: 'mid', fx: 'lncCosturaHit', sfx: 'lncEstoca', big: 2, lncTip: true },
    ],
    noPush: [4, 24],
    ev: [[3, 'lncPontoFx', { i: 0 }], [8, 'lncPontoFx', { i: 1 }], [13, 'lncPontoFx', { i: 2 }], [18, 'lncPontoFx', { i: 3 }], [25, 'lncCosturaFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 140, 560);
      if (!lncCanHold(F, O)) return;
      lncPin(M, F, O, f, 4, 24, 'hitMid');
      if (f >= 4 && f <= 22) chaseTo(F, O, 140, 260);
    },
    cancel: ['X'], cw: [29, 48],
  },
});
