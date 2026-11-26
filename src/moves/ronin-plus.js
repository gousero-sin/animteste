// Rōnin da Lâmina Guiada — golpes por direção, Corte Fincado (↓ pesado), Volta pela Nuca (← pesado), aéreos de ↓ e o
// combo neutro. Os golpes de lâmina são cortes guiados (o arco sai da geometria e embala o Ímpeto); os chutes e a
// bainha são o corpo, sem arco.
//   → leve   Fio Adiante         a lâmina de pé varre para a frente (220)
//   ↑ leve   Fio que Ergue       sobe de viés: lança curto
//   ↓ leve   Fio pelo Chão       rasa o chão (baixo)
//   ← leve   Fio de Volta        a lâmina volta de trás do rival para ele (arco 180: puxa)
//   ↓ pesado Corte Fincado       a lâmina cai de ponta no ponto a 200 dele
//   ← pesado Volta pela Nuca     a lâmina dá meia-volta por trás do rival e passa por ele vindo para cá
//   → chute  Bainha Empurrada    a mão sai da manga e empurra a bainha como aríete
//   ↑ chute  Joelho Erguido      lança
//   ← chute  Coice de Geta       de costas, o calcanhar
//   no ar ↓  Fio a Pique · Lâmina Plantada (quica, não crava) · Pisão da Sandália (quica no rival)
//   LC       Três Fios           os pés não se mexem; a lâmina aparece três vezes, cada corte mais alto
'use strict';

const RLN_CUT_LF = rlnCut(220, 0, 56, -84, -80, -122);
const RLN_CUT_LU = rlnCut(170, -70, 50, -30, -46, -122);
const RLN_CUT_LD = rlnCut(200, 15, 30, 6, 8, -30);
const RLN_CUT_LB = rlnCut(190, 180, 44, -98, -92, -124, { back: 1.2 });
const RLN_CUT_HD = rlnCut(214, 90, 70, 90, 90, -150, { back: 1.4, turnW: 0, turnF: 0 });
const RLN_CUT_HB = rlnCut(280, 180, 140, -100, -84, -126, { back: 0.3 });
const RLN_CUT_JLD = rlnCut(118, 90, 36, 68, 80, 30, { air: true });
const RLN_CUT_JHD = { A: [52, 18, 84], Z: [52, 52, 86] };
const RLN_CUT_LC = [rlnCut(150, -30, 26, -60, -52, -110), rlnCut(160, -60, 30, -44, -34, -140), rlnCut(170, -90, 48, -24, -14, -176)];

Object.assign(RLN_DEF.poses, rlnPoses(Object.assign(
  rlnCutPoses('rlnLF', rlnBody({ hip: [4, -83], ln: 6, hd: 0, fF: [32, 0], fB: [-26, 0] }), RLN_CUT_LF),
  rlnCutPoses('rlnLU', rlnBody({ hip: [0, -84], ln: -2, hd: -6 }), RLN_CUT_LU),
  rlnCutPoses('rlnLD', rlnBody({ hip: [2, -70], ln: 16, hd: 8, fF: [34, 0], fB: [-30, 0] }), RLN_CUT_LD),
  rlnCutPoses('rlnLB', rlnBody({ hip: [-6, -84], ln: -4, hd: 2 }), RLN_CUT_LB),
  rlnCutPoses('rlnHD', rlnBody({ hip: [0, -82], ln: 6, hd: 10 }), RLN_CUT_HD, rlnBody({ hip: [-4, -86], ln: -4, hd: -10 })),
  rlnCutPoses('rlnHB', rlnBody({ hip: [-4, -84], ln: -2, hd: 0 }), RLN_CUT_HB),
  rlnCutPoses('rlnJLD', { hip: [0, -90], ln: 10, hd: 8, hB: [16, 30], fF: [20, -40], fB: [-6, -28] }, RLN_CUT_JLD),
  rlnCutPoses('rlnLC1', rlnBody({ hip: [-2, -84], ln: 2 }), RLN_CUT_LC[0]),
  rlnCutPoses('rlnLC2', rlnBody({ hip: [-2, -84], ln: 0, hd: -2 }), RLN_CUT_LC[1]),
  rlnCutPoses('rlnLC3', rlnBody({ hip: [-2, -85], ln: -2, hd: -8 }), RLN_CUT_LC[2]),
  {
    // volta pela nuca: a lâmina sobe e passa por cima do rival antes de voltar
    rlnHBO: rlnBody({ hip: [-4, -85], ln: -4, hd: -4, bl: [170, -300, 170] }),
    // bainha empurrada: a mão de trás sai da manga e empurra a bainha deitada
    rlnRamW: { hip: [-8, -84], ln: -4, hd: 2, hF: [14, 42], hB: [-6, 14], fF: [24, 0], fB: [-24, 0], sw: 1, swa: -6 },
    rlnRam: { hip: [6, -82], ln: 8, hd: 2, hF: [14, 42], hB: [28, 2], fF: [40, 0], fB: [-30, 0], sw: 1, swa: 0 },
    // joelho erguido
    rlnKneeW: { hip: [-4, -84], ln: 2, hd: 2, hF: [14, 40], hB: [18, 38], fF: [26, -8], fB: [-20, 0] },
    rlnKnee: { hip: [10, -90], ln: -8, hd: -4, hF: [10, 36], hB: [20, 30], fF: [40, -66], fB: [-18, 0] },
    // coice de geta (de costas: sob turn 1 o pé de trás aponta para o rival)
    rlnMuleW: { hip: [-6, -86], ln: 12, hd: 6, hF: [14, 40], hB: [18, 38], fF: [20, 0], fB: [-22, -34] },
    rlnMule: { hip: [-20, -84], ln: 30, hd: 10, hF: [16, 40], hB: [18, 38], fF: [6, 0], fB: [-104, -70] },
    // no ar: a lâmina plantada (de ponta para baixo) e o pisão
    rlnPlantW: { hip: [0, -92], ln: -8, hd: 4, hB: [16, 30], fF: [20, -42], fB: [-6, -30], bl: [30, -150, -90] },
    rlnPlantA: { hip: [0, -90], ln: 6, hd: 12, hB: [16, 30], fF: [16, -26], fB: [-10, -18], bl: RLN_CUT_JHD.A },
    rlnPlantZ: { hip: [0, -90], ln: 8, hd: 12, hB: [16, 30], fF: [16, -26], fB: [-10, -18], bl: RLN_CUT_JHD.Z },
    rlnStompW: { hip: [0, -92], ln: 6, hd: -6, hF: [16, 30], hB: [14, 30], fF: [20, -54], fB: [-12, -36] },
    rlnStomp: { hip: [0, -90], ln: -8, hd: 4, hF: [16, 30], hB: [14, 32], fF: [56, -6], fB: [-14, -40] },
  },
)));

Object.assign(MOVES.ronin, {
  LF: {
    name: 'Fio Adiante', s: 9, a: 3, r: 20, rlnBlade: true,
    anim: [[0, 'rlnReady'], [5, 'rlnLFW', 'o'], [9, 'rlnLFA', 'snap'], [11, 'rlnLFZ', 'l'], [16, 'rlnLFF', 'o'], [32, 'rlnReady', 'sine']],
    hits: [{ f: 9, n: 3, seg: RLN_SEG, pad: RLN_PAD, dmg: 44, stun: 21, bstun: 13, kb: [120, 0], stop: 5, h: 'mid', fx: 'rlnCut', sfx: 'rlnFio', rlnArc: 0 }],
  },
  LU: {
    name: 'Fio que Ergue', s: 8, a: 4, r: 18, rlnBlade: true,
    anim: [[0, 'rlnReady'], [4, 'rlnLUW', 'o'], [8, 'rlnLUA', 'snap'], [11, 'rlnLUZ', 'l'], [16, 'rlnLUF', 'o'], [30, 'rlnReady', 'sine']],
    hits: [{ f: 8, n: 4, seg: RLN_SEG, pad: RLN_PAD, dmg: 42, stun: 18, bstun: 12, kb: [60, -700], akb: [60, -720], stop: 5, h: 'high', fx: 'rlnRise', sfx: 'rlnFio', rlnArc: -70 }],
  },
  LD: {
    name: 'Fio pelo Chão', s: 8, a: 3, r: 18, rlnBlade: true,
    anim: [[0, 'rlnReady'], [4, 'rlnLDW', 'o'], [8, 'rlnLDA', 'snap'], [10, 'rlnLDZ', 'l'], [15, 'rlnLDF', 'o'], [29, 'rlnReady', 'sine']],
    hits: [{ f: 8, n: 3, seg: RLN_SEG, pad: RLN_PAD, dmg: 40, stun: 20, bstun: 12, kb: [90, 0], stop: 4, h: 'low', fx: 'rlnLow', sfx: 'rlnFio', rlnArc: 15 }],
    ev: [[8, 'rlnFloorLineFx']],
  },
  LB: {
    name: 'Fio de Volta', s: 10, a: 4, r: 20, rlnBlade: true,
    anim: [[0, 'rlnReady'], [5, 'rlnLBW', 'o'], [10, 'rlnLBA', 'snap'], [13, 'rlnLBZ', 'l'], [18, 'rlnLBF', 'o'], [34, 'rlnReady', 'sine']],
    hits: [{ f: 10, n: 4, seg: RLN_SEG, pad: RLN_PAD, dmg: 44, stun: 21, bstun: 13, kb: [-120, 0], stop: 5, h: 'mid', fx: 'rlnCut', sfx: 'rlnVolta', rlnArc: 180 }],
  },
  // corte fincado: a lâmina cai de ponta sobre o ponto a 200 dele; gasta muita guarda
  HD: {
    name: 'Corte Fincado', s: 18, a: 3, r: 24, rlnBlade: true,
    desc: 'A lâmina sobe e cai de ponta sobre o ponto a 200 dele, para baixo: gasta muita guarda e, com o Ímpeto para baixo, derruba.',
    anim: [[0, 'rlnReady'], [8, 'rlnHDW', 'o'], [16, { p: 'rlnHDW', hd: -14 }, 'sine'], [18, { p: 'rlnHDA', glow: 0.7 }, 'snap'], [20, 'rlnHDZ', 'l'], [26, 'rlnHDF', 'o'], [45, 'rlnReady', 'sine']],
    hits: [{ f: 18, n: 3, seg: RLN_SEG, pad: RLN_PAD + 4, dmg: 58, stun: 24, bstun: 16, kb: [80, 0], akb: [80, 300], g: 30, stop: 8, h: 'high', fx: 'rlnStake', sfx: 'rlnFio', big: 1, rlnArc: 90 }],
    ev: [[8, 'rlnMindFx'], [20, 'rlnStakeFx']],
    cancel: ['S', 'X'], cw: [18, 32],
  },
  // volta pela nuca: a lâmina sobe, passa por trás do rival e o atravessa vindo para cá (arco 180: puxa mesmo do Silêncio)
  HB: {
    name: 'Volta pela Nuca', s: 16, a: 4, r: 24, rlnBlade: true,
    anim: [[0, 'rlnReady'], [6, 'rlnHBO', 'o'], [12, 'rlnHBW', 'sine'], [16, 'rlnHBA', 'snap'], [19, 'rlnHBZ', 'l'], [26, 'rlnHBF', 'o'], [44, 'rlnReady', 'sine']],
    hits: [{ f: 16, n: 4, seg: RLN_SEG, pad: RLN_PAD + 2, dmg: 50, stun: 24, bstun: 14, kb: [-200, 0], akb: [-200, -200], stop: 7, h: 'mid', fx: 'rlnCut', sfx: 'rlnVolta', big: 1, rlnArc: 180 }],
    ev: [[11, 'rlnNapeFx']],
    cancel: ['S', 'X'], cw: [16, 32],
  },
  KF: {
    name: 'Bainha Empurrada', s: 12, a: 4, r: 18,
    anim: [[0, 'rlnReady'], [6, 'rlnRamW', 'o'], [12, 'rlnRam', 'snap'], [16, 'rlnRam'], [22, { p: 'rlnRamW', sw: 0.6 }, 'o'], [34, 'rlnReady', 'sine']],
    vel: [[0, 0], [10, 0], [12, 320], [16, 80], [18, 0]],
    hits: [{ f: 12, n: 4, seg: RLN_SAYA_SEG, pad: 16, dmg: 48, stun: 20, bstun: 14, kb: [380, 0], stop: 6, h: 'mid', fx: 'rlnBlunt', sfx: 'rlnBainha' }],
    ev: [[12, 'rlnRamFx']],
  },
  KU: {
    name: 'Joelho Erguido', s: 8, a: 4, r: 18,
    anim: [[0, 'rlnReady'], [4, 'rlnKneeW', 'o'], [8, 'rlnKnee', 'snap'], [12, 'rlnKnee'], [18, 'rlnKneeW', 'o'], [30, 'rlnReady', 'sine']],
    vel: [[0, 0], [4, 200], [9, 0]],
    hits: [{ f: 8, n: 4, seg: RLN_KNEE, pad: 22, dmg: 46, stun: 22, bstun: 12, kb: [40, -900], akb: [40, -900], stop: 6, h: 'mid', fx: 'rlnKick', sfx: 'rlnPasso' }],
    ev: [[8, 'rlnKickFx']],
    jc: true, cw: [8, 24],
  },
  KB: {
    name: 'Coice de Geta', s: 11, a: 3, r: 20,
    anim: [[0, 'rlnReady'], [6, { p: 'rlnMuleW', turn: 0.5 }, 'i2'], [11, { p: 'rlnMule', turn: 1 }, 'snap'], [14, { p: 'rlnMule', turn: 1.1 }], [22, { p: 'ready', turn: 2 }, 'o'], [34, { p: 'ready', turn: 2 }, 'sine']],
    vel: [[0, 0], [6, 120], [11, 0]],
    hits: [{ f: 11, n: 3, seg: [['hip', 'kB', 'fB']], pad: 22, dmg: 50, stun: 20, bstun: 14, kb: [300, 0], stop: 6, h: 'mid', fx: 'rlnKick', sfx: 'rlnPasso', big: 1 }],
    ev: [[11, 'rlnKickFx']],
  },
  // ---------- no ar ↓ ----------
  JLD: {
    name: 'Fio a Pique', s: 8, a: 4, r: 12, air: true, landLag: 5, rlnBlade: true,
    anim: [[0, 'rlnFall'], [4, 'rlnJLDW', 'o'], [8, 'rlnJLDA', 'snap'], [11, 'rlnJLDZ', 'l'], [15, 'rlnJLDF', 'o'], [24, 'rlnFall', 'sine']],
    hits: [{ f: 8, n: 4, seg: RLN_SEG, pad: RLN_PAD, dmg: 34, stun: 18, kb: [120, -100], akb: [120, 320], stop: 5, h: 'high', fx: 'rlnCut', sfx: 'rlnFio', rlnArc: 90 }],
    cancel: ['JK', 'JH', 'JS', 'JKD', 'JHD', 'JSD'], cw: [8, 18],
  },
  // lâmina plantada: desce de ponta, bate no chão e ele quica de volta para o ar (a lâmina não crava)
  JHD: {
    name: 'Lâmina Plantada', s: 12, a: 14, r: 12, air: true, landEnds: true, landLag: 12, rlnBlade: true,
    anim: [[0, 'rlnFall'], [5, 'rlnPlantW', 'o'], [12, 'rlnPlantA', 'snap'], [25, 'rlnPlantZ', 'l'], [38, 'rlnFall', 'sine']],
    impulse: [[12, 1450, 80]],
    hits: [{ f: 12, n: 14, seg: RLN_SEG, pad: RLN_PAD + 4, dmg: 50, stun: 22, bstun: 14, kb: [140, -200], akb: [100, 520], stop: 8, h: 'high', fx: 'rlnStake', sfx: 'rlnFio', big: 1, rlnArc: 90 }],
    ev: [[5, 'rlnMindFx'], [12, 'rlnDiveFx']],
    onLand(M, F) {
      F.vy = -700; F.y = -1; F.vx = F.face * 100;
      F.jumps = Math.max(1, statsOf(F).maxJumps - 1);
      go(F, 'air', 'jump2');
      emit(M, 'mvfx', F, { name: 'rlnPlantFx', o: {}, mv: 'JHD' });
    },
  },
  JKD: {
    name: 'Pisão da Sandália', s: 9, a: 16, r: 10, air: true, landEnds: true, landLag: 8,
    anim: [[0, 'rlnFall'], [5, 'rlnStompW', 'o'], [9, 'rlnStomp', 'snap'], [25, 'rlnStomp'], [35, 'rlnFall', 'sine']],
    impulse: [[9, 1150, 840]],
    hitBounce: [240, 780],
    hits: [{ f: 9, n: 16, seg: RLN_SANDAL, pad: 20, dmg: 40, stun: 20, bstun: 13, kb: [260, -160], akb: [240, 560], stop: 5, h: 'high', fx: 'rlnKick', sfx: 'rlnPasso' }],
    ev: [[9, 'rlnKickFx']],
  },
  // ---------- combo fluido neutro: Três Fios ----------
  // os pés não se mexem; os dois dedos saem da manga três vezes e a lâmina aparece a cada corte, cada um mais alto
  LC: {
    name: 'Três Fios', s: 3, a: 22, r: 22, multi: true, rlnBlade: true,
    anim: [
      [0, 'rlnL2F'], [1, 'rlnLC1W', 'o'], [3, 'rlnLC1A', 'snap'], [4, 'rlnLC1Z', 'l'], [7, 'rlnLC1F', 'o'],
      [9, 'rlnLC2W', 'o'], [11, 'rlnLC2A', 'snap'], [12, 'rlnLC2Z', 'l'], [15, 'rlnLC2F', 'o'],
      [17, 'rlnLC3W', 'o'], [19, { p: 'rlnLC3A', glow: 1 }, 'snap'], [21, 'rlnLC3Z', 'l'], [27, 'rlnLC3F', 'o'], [36, 'rlnZanshin', 'sine'], [47, 'rlnReady', 'sine'],
    ],
    hits: [
      { f: 3, n: 2, seg: RLN_SEG, pad: RLN_PAD + 2, dmg: 34, stun: 26, bstun: 10, kb: [30, 0], akb: [30, -100], stop: 4, h: 'mid', fx: 'rlnCut', sfx: 'rlnFio', rlnArc: -30 },
      { f: 11, n: 2, seg: RLN_SEG, pad: RLN_PAD + 2, dmg: 36, stun: 26, bstun: 10, kb: [20, 0], akb: [20, -100], stop: 4, h: 'mid', fx: 'rlnCut', sfx: 'rlnFio', rlnArc: -60 },
      { f: 19, n: 3, seg: RLN_SEG, pad: RLN_PAD + 4, dmg: 54, stun: 36, bstun: 16, kb: [100, -520], akb: [100, -560], stop: 10, h: 'mid', fx: 'rlnFinish', sfx: 'rlnIai', big: 2, rlnArc: -90 },
    ],
    ev: [[1, 'rlnMindFx'], [3, 'rlnFlickFx'], [11, 'rlnFlickFx'], [19, 'rlnFlickFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 96, 320);
      if (!rlnCanHold(F, O)) return;
      rlnPin(M, F, O, f, 4, 18, 'hitMid');
      if (f >= 4 && f <= 18) chaseTo(F, O, 96, 120);
    },
    cancel: ['X'], cw: [24, 42],
  },
});
