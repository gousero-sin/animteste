// Monge Feiticeiro da Névoa — sequências de leve e de chute (etapa 2 e combo fluido de cada direção). Cada combo fluido
// tem uma criatura ou feitiço de névoa que só ele usa (fx/cerracao-combo.js), e o último acerto deixa névoa no rival
// (crrFin: +20 no banco em que ele está, ou um banco novo de 40).
// Leve: → Serpente que Abraça (a serpente se enrola enquanto ele avança e aperta); ↓ Raízes de Névoa (mãos agarram os
// tornozelos); ↑ Voo da Garça Branca (a garça leva o rival e o turíbulo crava de cima); ← Atrás da Cerração (some na
// fumaça e reaparece nas costas).
// Chute: parado Turíbulo em Roda (o turíbulo orbita o corpo entre os chutes); → Cortejo de Garças (três garças voam com a
// voadora); ↓ Maré de Cerração (ondas de névoa rasteira); ↑ Dragão de Incenso (a serpente sobe em espiral com o rival);
// ← Mil Mãos (as mãos o seguram e o calcanhar sai do outro lado).
'use strict';

const crrBackSide = (F, O) => crrLado(crrFoe(O).x - F.x, F.face);
// a altura em que a serpente do Dragão de Incenso segura o rival
const CRR_DRAGON_Y = -170;
// os quadros das cinco mãos das Raízes de Névoa (uma a cada dois quadros)
const CRR_ROOT_POPS = [20, 22, 24, 26, 28];

Object.assign(CRR_DEF.poses, crrPoses({
  // ---------- etapas 2 ----------
  crrSlide2: { hip: [32, -62], ln: 18, hd: 4, hF: [54, 4], hB: [-26, 10], fF: [78, 0], fB: [-36, -4], pl: 56, pa: 8, aux: 0.5 },
  crrAnkle2: { hip: [16, -50], ln: 34, hd: 4, hF: [48, 34], hB: [-20, 14], fF: [60, 0], fB: [-40, 0], pl: 50, pa: 60, aux: 0.4 },
  crrRisePalm2: { hip: [0, -94], ln: -12, hd: -18, hF: [12, 16], hB: [44, -46], fF: [22, -40], fB: [-14, -20], aux: 0.6, glow: 0.6 },
  crrHookChain: { hip: [-10, -74], ln: -12, hd: 10, hF: [32, -4], hB: [-18, 12], fF: [30, 0], fB: [-38, 0], pl: 110, pa: 2, aux: 0.4 },
  crrHookPull: { hip: [-22, -72], ln: -16, hd: 12, hF: [6, 6], hB: [-22, 12], fF: [22, 0], fB: [-48, 0], pl: 50, pa: 10 },
  crrKick2: { hip: [10, -82], ln: -18, hd: 8, hF: [20, 18], hB: [-6, 18], fF: [-18, 0], fB: [78, -44] },
  crrPassKick2: { hip: [24, -80], ln: -16, hd: 10, hF: [4, 24], hB: [14, 4], fF: [96, -44], fB: [-22, 0], aux: 0.4 },
  crrScoopW: { hip: [-4, -56], ln: 20, hd: 10, hF: [22, 30], hB: [24, 18], fF: [34, 0], fB: [-40, 0] },
  crrScoop: { hip: [2, -70], ln: -12, hd: 6, hF: [16, 24], hB: [-30, 6], fF: [90, -34], fB: [-24, 0], aux: 0.4 },
  crrAirUpKick: { hip: [0, -92], ln: -26, hd: -10, hF: [-6, 14], hB: [-40, -16], fF: [56, -90], fB: [-8, -20] },
  crrMule2: { hip: [6, -88], ln: 30, hd: 12, hF: [8, 26], hB: [-12, 26], fF: [24, 0], fB: [-100, -78], aux: 0.5 },
  // ---------- combos ----------
  // serpente que abraça: o turíbulo baixo conduzindo a serpente, o passo lento, depois o aperto
  crrCoilWalk: { hip: [12, -76], ln: 6, hd: 8, hF: [40, 14], hB: [30, -8], fF: [40, 0], fB: [-24, 0], pl: 40, pa: 40, aux: 1, glow: 0.8 },
  crrCoilStep: { hip: [18, -78], ln: 8, hd: 6, hF: [42, 10], hB: [32, -10], fF: [24, -10], fB: [-14, 0], pl: 40, pa: 50, aux: 1, glow: 0.8 },
  crrSqueeze: { hip: [26, -68], ln: 18, hd: 0, hF: [50, -8], hB: [54, 0], fF: [70, 0], fB: [-34, 0], pl: 70, pa: -6, aux: 1, glow: 1 },
  // raízes: a palma do selo afunda no chão e as mãos sobem nos tornozelos dele
  crrRootCall: { hip: [4, -46], ln: 30, hd: 16, hF: [30, 26], hB: [50, 54], fF: [34, 0], fB: [-36, 0], pl: 34, pa: 80, aux: 1, glow: 1 },
  crrRootPull: { hip: [-10, -60], ln: 10, hd: 10, hF: [24, 20], hB: [14, 40], fF: [30, 0], fB: [-42, 0], pl: 34, pa: 100, aux: 1, glow: 1 },
  // voo da garça branca: sobe atrás da garça e crava o turíbulo de cima
  crrHeronLeap: { hip: [0, -108], ln: 14, hd: 14, hF: [24, -30], hB: [-46, -20], fF: [8, -60], fB: [-4, -50], pl: 40, pa: -100, aux: 0.8, glow: 0.6 },
  crrHeronSmash: { hip: [0, -92], ln: 34, hd: 16, hF: [36, 34], hB: [-30, -10], fF: [16, -36], fB: [-10, -36], pl: 84, pa: 94, aux: 1, glow: 1 },
  // atrás da cerração: some, reaparece, bate nas costas com o pêndulo
  crrBackPend: { hip: [22, -70], ln: 20, hd: 2, hF: [50, 8], hB: [10, -4], fF: [56, 0], fB: [-32, 0], pl: 96, pa: 6, aux: 1, glow: 0.8 },
  // turíbulo em roda: chutes com o turíbulo orbitando
  crrOrbitChamber: { hip: [0, -80], ln: -6, hd: 10, hF: [10, -40], hB: [20, 4], fF: [26, -30], fB: [-24, 0], pl: 70, pa: -120, aux: 0.8 },
  crrOrbitLow: { hip: [6, -76], ln: -10, hd: 10, hF: [8, -40], hB: [20, 6], fF: [70, -12], fB: [-24, 0], pl: 70, pa: -30, aux: 0.8 },
  crrOrbitSwing: { hip: [12, -78], ln: 8, hd: 6, hF: [40, -4], hB: [14, 6], fF: [40, 0], fB: [-26, 0], pl: 90, pa: 8, aux: 1, glow: 0.6 },
  crrOrbitHigh: { hip: [12, -86], ln: -22, hd: 6, hF: [-4, 14], hB: [18, 4], fF: [70, -110], fB: [-22, 0], pl: 70, pa: 150, aux: 0.8, glow: 0.6 },
  crrRoundKick: { hip: [14, -84], ln: -20, hd: 6, hF: [30, -20], hB: [16, 2], fF: [88, -64], fB: [-20, 0], pl: 90, pa: -10, aux: 1, glow: 1 },
  // cortejo de garças: a voadora levada pelas asas
  crrFlyKick: { hip: [10, -110], ln: -20, hd: 6, hF: [-14, 10], hB: [-44, -26], fF: [90, -60], fB: [-20, -40], aux: 1, glow: 1 },
  // maré de cerração: ajoelha e passa a palma no chão; a névoa sai em ondas
  crrWaveKneel: { hip: [8, -44], ln: 30, hd: 16, hF: [36, 24], hB: [40, 36], fF: [36, 0], fB: [-36, 0], pl: 40, pa: 60, aux: 1, glow: 0.6 },
  crrWavePush: { hip: [16, -42], ln: 36, hd: 18, hF: [44, 26], hB: [60, 40], fF: [36, 0], fB: [-36, 0], pl: 50, pa: 20, aux: 1, glow: 1 },
  // dragão de incenso: a palma para cima chama a serpente em espiral; o chute em arco recebe
  crrDragonCall: { hip: [-2, -80], ln: -10, hd: -16, hF: [20, -30], hB: [34, -50], fF: [32, 0], fB: [-30, 0], pl: 40, pa: -110, aux: 1, glow: 1 },
  crrArcKick: { hip: [6, -86], ln: -26, hd: 6, hF: [-6, 14], hB: [-30, -4], fF: [72, -86], fB: [-18, 0], aux: 0.6, glow: 0.4 },
  // mil mãos: de costas, encolhido na fumaça
  crrHide: { hip: [-6, -64], ln: 26, hd: 30, hF: [18, 26], hB: [6, 30], fF: [32, 0], fB: [-32, 0], aux: 1 },
}));

Object.assign(MOVES.cerracao, {
  // ================= leve → =================
  LF2: {
    name: 'Mais Fumaça', s: 6, a: 3, r: 14,
    anim: [[0, 'crrSlide'], [2, { p: 'crrSlideW', gh: 0.3 }, 'o'], [6, { p: 'crrSlide2', gh: 0.8 }, 'snap'], [9, { p: 'crrSlide2', gh: 0.3 }], [15, { p: 'crrSlideEnd', gh: 0 }, 'o'], [23, 'ready', 'sine']],
    vel: [[0, 0], [2, 660], [7, 240], [10, 0]],
    hits: [{ f: 6, n: 3, seg: CRR_CENSER, pad: 20, dmg: 30, stun: 21, bstun: 11, kb: [200, 0], stop: 4, h: 'mid', fx: 'crrEmber', sfx: 'crrClink' }],
    ev: [[2, 'crrSmokeStep'], [6, 'crrCenserFx']],
  },
  // serpente que abraça: a primeira brasa; a serpente sai do turíbulo e se enrola no rival (quatro voltas, quatro
  // apertos) enquanto ele avança devagar e o leva; no fim, o aperto e o turíbulo no peito o mandam embora
  LCF: {
    name: 'Serpente que Abraça', s: 3, a: 31, r: 22, multi: true,
    anim: [
      [0, 'crrSlide2'], [1, { p: 'crrEmberW', gh: 0.3 }, 'o'], [3, { p: 'crrEmberA', gh: 0.6 }, 'snap'], [6, { p: 'crrCoilWalk', gh: 0.2 }, 'o'], [11, 'crrCoilStep', 'sine'],
      [17, 'crrCoilWalk', 'sine'], [23, 'crrCoilStep', 'sine'], [28, { p: 'crrCoilWalk', gh: 0.4 }, 'sine'], [32, { p: 'crrSqueeze', gh: 1 }, 'snap'], [38, 'crrSqueeze'],
      [46, { p: 'crrThrowEnd', gh: 0 }, 'o'], [56, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: CRR_CENSER, pad: 26, dmg: 20, stun: 30, bstun: 10, kb: [40, 0], stop: 3, h: 'mid', fx: 'crrEmber', sfx: 'crrClink' },
      ...[9, 15, 21, 27].map(f => ({ f, n: 2, box: [20, -220, 160, 220], dmg: 12, stun: 30, bstun: 9, kb: [0, 0], stop: 2, h: 'mid', fx: 'crrCoil', sfx: 'crrHiss', crrAnim: 'crrCoiled' })),
      { f: 32, n: 3, box: [10, -220, 170, 220], dmg: 52, stun: 36, bstun: 16, kb: [980, -220], akb: [980, -260], wb: true, stop: 9, h: 'mid', fx: 'crrHeavy', sfx: 'crrSwing', big: 2, crrFin: 1 },
    ],
    noPush: [4, 31],
    ev: [[3, 'crrCenserFx'], [6, 'crrCoilFx'], [32, 'crrSqueezeFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) crrChase(F, O, 80, 560);
      if (!crrCanHold(F, O)) return;
      if (f >= 4 && f <= 29) { crrShove(M, F, 2.4); crrPin(M, F, O, f, 4, 29, 'crrCoiled'); crrChase(F, O, 86, 150); }
      if (f >= 30 && f <= 32) F.vx = F.face * 240;
    },
    cancel: ['X'], cw: [34, 52],
  },

  // ================= leve ↓ =================
  LD2: {
    name: 'Brasa Rasteira', s: 5, a: 2, r: 12,
    anim: [[0, 'crrAnkle'], [3, { p: 'crrAnkleW', gh: 0.3 }, 'o'], [5, { p: 'crrAnkle2', gh: 0.8 }, 'snap'], [7, 'crrAnkle2'], [12, { p: 'crrAnkleW', gh: 0 }, 'o'], [19, 'ready', 'sine']],
    vel: [[0, 0], [2, 300], [6, 0]],
    hits: [{ f: 5, n: 2, seg: CRR_CENSER, pad: 22, dmg: 28, stun: 21, bstun: 11, kb: [140, 0], stop: 4, h: 'low', fx: 'crrEmber', sfx: 'crrClink' }],
    ev: [[5, 'crrCenserFx']],
  },
  // raízes de névoa: duas brasas baixas; a palma do selo afunda no chão e cinco mãos de névoa sobem nos tornozelos dele,
  // uma a cada dois quadros; a última puxa e o rival senta
  LCD: {
    name: 'Raízes de Névoa', s: 3, a: 28, r: 22, multi: true,
    anim: [
      [0, 'crrAnkle2'], [1, { p: 'crrAnkleW', gh: 0.3 }, 'o'], [3, { p: 'crrAnkle', gh: 0.8 }, 'snap'], [5, 'crrAnkleW', 'o'], [8, { p: 'crrAnkle2', gh: 0.8 }, 'snap'],
      [13, { p: 'crrRootCall', gh: 0.4 }, 'o'], [18, 'crrRootCall', 'sine'], [26, { p: 'crrRootCall', hd: 20 }, 'sine'], [30, { p: 'crrRootPull', gh: 0.6 }, 'snap'], [38, 'crrRootPull'],
      [44, { p: 'crrRootPull', gh: 0, glow: 0.3 }, 'o'], [53, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 2, seg: CRR_CENSER, pad: 26, dmg: 22, stun: 30, bstun: 10, kb: [30, 0], stop: 3, h: 'low', fx: 'crrEmber', sfx: 'crrClink' },
      { f: 8, n: 2, seg: CRR_CENSER, pad: 26, dmg: 22, stun: 30, bstun: 10, kb: [0, 0], stop: 3, h: 'low', fx: 'crrEmber', sfx: 'crrClink' },
      ...CRR_ROOT_POPS.map(f => ({ f, n: 1, box: [10, -170, 200, 170], dmg: 12, stun: 24, bstun: 6, kb: [0, 0], stop: 2, h: 'low', fx: 'crrGrasp', sfx: 'crrGrasp', crrAnim: 'crrAnkles' })),
      { f: 30, n: 2, box: [10, -170, 210, 170], dmg: 12, stun: 36, bstun: 14, kb: [-160, -160], kd: true, stop: 10, h: 'low', fx: 'crrGiantHit', sfx: 'crrGrasp', big: 2, crrFin: 1 },
    ],
    noPush: [4, 30],
    ev: [[3, 'crrCenserFx'], [8, 'crrCenserFx'], [13, 'crrSigilFx'], [16, 'crrRootsFx'], [30, 'crrRootPullFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) crrChase(F, O, 74, 560);
      if (!crrCanHold(F, O)) return;
      crrPin(M, F, O, f, 4, 29, f >= 20 ? 'crrAnkles' : 'hitLow');
      if (f >= 4 && f <= 14) crrChase(F, O, 96, 200);
      if (f > 14) F.vx = 0;
    },
    cancel: ['X'], cw: [33, 50],
  },

  // ================= leve ↑ =================
  LU2: {
    name: 'Palma que Sobe', s: 6, a: 3, r: 18, landEnds: true, landLag: 6,
    anim: [[0, 'crrRisePalmTop'], [2, { p: 'crrCrouch', gh: 0.2 }, 'o'], [4, { p: 'crrTuck', gh: 0.6 }, 'o'], [6, { p: 'crrRisePalm2', gh: 0.8 }, 'snap'], [9, { p: 'crrRisePalm2', gh: 0.3 }], [18, { p: 'crrFall', gh: 0 }, 'sine'], [27, 'crrFall']],
    script(M, F, O, f) {
      if (f === 2) crrLeap(F, O, -820, 440);
      if (f >= 2 && f <= 9) crrChase(F, O, 58, 520);
    },
    hits: [{ f: 6, n: 3, seg: CRR_PALM_B, pad: 26, dmg: 34, stun: 26, bstun: 12, kb: [60, -760], akb: [50, -780], stop: 4, h: 'high', fx: 'crrSmoke', sfx: 'crrExhale' }],
    ev: [[2, 'crrPalmFx']],
  },
  // voo da garça branca: a palma lança; uma garça de névoa passa por baixo do rival e o leva mais alto (duas batidas de
  // asa); ele sobe atrás dela e o turíbulo crava de cima: o rival quica
  LCU: {
    name: 'Voo da Garça Branca', s: 3, a: 25, r: 24, multi: true, landEnds: true, landLag: 10,
    anim: [
      [0, 'crrRisePalm2'], [1, { p: 'crrRisePalmW', gh: 0.3 }, 'o'], [3, { p: 'crrRisePalm', gh: 0.8 }, 'snap'], [7, { p: 'crrHeronW', gh: 0.3 }, 'o'],
      [12, { p: 'crrHeronLeap', gh: 0.8 }, 'o'], [20, { p: 'crrHeronLeap', hd: 20 }, 'sine'], [25, { p: 'crrDropW', gh: 0.6 }, 'o'], [28, { p: 'crrHeronSmash', gh: 1 }, 'snap'], [34, 'crrHeronSmash'],
      [42, { p: 'crrFall', gh: 0 }, 'sine'], [52, 'crrFall'],
    ],
    hits: [
      { f: 3, n: 3, seg: CRR_PALM_B, pad: 30, dmg: 20, stun: 32, kb: [20, -520], akb: [20, -520], stop: 3, h: 'high', fx: 'crrSmoke', sfx: 'crrExhale' },
      { f: 12, n: 2, box: [-60, -340, 220, 340], dmg: 24, stun: 32, kb: [0, 0], akb: [0, -10], stop: 3, h: 'high', fx: 'crrFeather', sfx: 'crrWing' },
      { f: 18, n: 2, box: [-60, -360, 220, 360], dmg: 30, stun: 32, kb: [0, 0], akb: [0, -10], stop: 3, h: 'mid', fx: 'crrFeather', sfx: 'crrWing' },
      { f: 28, n: 3, box: [-40, -220, 190, 340], dmg: 44, stun: 36, kb: [40, 1000], akb: [40, 1120], gb: true, stop: 10, h: 'high', fx: 'crrHeavy', sfx: 'crrSwing', big: 2, crrFin: 1 },
    ],
    ev: [[3, 'crrPalmFx'], [8, 'crrHeronLiftFx'], [28, 'crrArcFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) crrChase(F, O, 64, 520);
      if (!crrCanHold(F, O)) return;
      const fo = crrFoe(O);
      if (f === 4) { F.crrSide = crrBackSide(F, O); F.crrTop = Math.min(-200, fo.y - 130); }
      const side = F.crrSide || F.face, top = F.crrTop || -220;
      // a garça leva o rival para o alto
      if (f >= 4 && f <= 27) crrHoldAt(M, F, fo.x, lerp(fo.y, top, f < 12 ? 0.25 : 0.5), 0.6, 'airHit');
      // ele sobe atrás da garça e fica acima, do lado de cá
      if (f >= 8 && f <= 27) { F.noPush = 1; const u = Ease.io(clamp((f - 8) / 12, 0, 1)); crrGoTo(F, lerp(F.x, fo.x - side * 58, u), lerp(F.y, fo.y - 70, u)); }
      if (f === 28) { F.vy = -160; F.vx = 0; F.noPush = 0; }
    },
    cancel: ['X'], cw: [31, 48],
  },

  // ================= leve ← =================
  LB2: {
    name: 'Corrente que Volta', s: 7, a: 3, r: 16,
    anim: [[0, 'crrWhirlBack'], [3, { p: 'crrHookChain', gh: 0.3 }, 'o'], [7, { p: 'crrHookChain', hF: [40, -6], gh: 0.8 }, 'snap'], [10, { p: 'crrHookPull', gh: 0.4 }, 'o'], [16, { p: 'crrHookPull', gh: 0 }], [26, 'ready', 'sine']],
    vel: [[0, 0], [3, 480], [7, 120], [9, 0], [12, -140], [16, 0]],
    hits: [{ f: 7, n: 3, seg: CRR_CENSER, pad: 24, dmg: 32, stun: 26, bstun: 12, kb: [0, 0], pullTo: 70, stop: 4, h: 'mid', fx: 'crrEmber', sfx: 'crrChain' }],
    ev: [[7, 'crrChainFx']],
  },
  // atrás da cerração: a brasa; ele se desfaz na fumaça na frente do rival e aparece nas costas dele (a fumaça fica onde
  // ele estava); duas brasas pelas costas e o pêndulo que o manda embora do lado novo
  LCB: {
    name: 'Atrás da Cerração', s: 3, a: 23, r: 26, multi: true,
    anim: [
      [0, 'crrHookPull'], [1, { p: 'crrEmberW', gh: 0.3 }, 'o'], [3, { p: 'crrEmberA', gh: 0.6 }, 'snap'], [6, { p: 'crrVanish', vis: 0.5, gh: 1 }, 'o'],
      [10, { p: 'crrVanish', vis: 0.12, gh: 0.6 }, 'sine'], [16, { p: 'crrVanish', vis: 0.12 }], [18, { p: 'crrReform', vis: 1, gh: 0 }, 'o'], [20, { p: 'crrEmberB', gh: 0.6 }, 'snap'],
      [22, { p: 'crrPendW', gh: 0.4 }, 'o'], [24, { p: 'crrBackPend', gh: 1 }, 'snap'], [30, 'crrBackPend'], [40, { p: 'crrPendEnd', gh: 0 }, 'o'], [52, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: CRR_CENSER, pad: 26, dmg: 24, stun: 32, bstun: 10, kb: [0, 0], stop: 3, h: 'mid', fx: 'crrEmber', sfx: 'crrClink' },
      { f: 20, n: 2, seg: CRR_CENSER, pad: 28, dmg: 30, stun: 30, bstun: 10, kb: [0, 0], stop: 3, h: 'mid', fx: 'crrEmber', sfx: 'crrClink' },
      { f: 24, n: 4, seg: [CRR_CENSER, CRR_HAND], pad: 30, dmg: 64, stun: 36, bstun: 16, kb: [960, -260], akb: [960, -280], wb: true, stop: 10, h: 'mid', fx: 'crrHeavy', sfx: 'crrSwing', big: 2, crrFin: 1 },
    ],
    noPush: [4, 23],
    ev: [[3, 'crrCenserFx'], [6, 'crrVanishFx'], [18, 'crrReformFx'], [24, 'crrArcFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) crrChase(F, O, 76, 560);
      if (!crrCanHold(F, O)) return;
      crrPin(M, F, O, f, 4, 23, 'hitMid');
      if (f >= 6 && f <= 16) { F.inv = Math.max(F.inv, 1); F.vx = 0; }
      if (f === 17) crrCross(M, F, O, 70, 'crrCross');
      if (f >= 18 && f <= 23) { crrFaceO(F, O); if (f >= 21) F.vx = F.face * 150; }
    },
    cancel: ['X'], cw: [28, 50],
  },

  // ================= chute parado =================
  K2: {
    name: 'Segundo Pé', s: 6, a: 3, r: 14,
    anim: [[0, 'crrKick'], [3, { p: 'crrKickW', fB: [20, -30], fF: [30, 0] }, 'o'], [6, { p: 'crrKick2', gh: 0.7 }, 'snap'], [9, { p: 'crrKick2', gh: 0.3 }], [15, { p: 'crrKickW', gh: 0 }, 'o'], [23, 'ready', 'sine']],
    vel: [[0, 0], [3, 320], [7, 120], [10, 0]],
    hits: [{ f: 6, n: 3, seg: CRR_HEEL_HIP, pad: 22, dmg: 38, stun: 23, bstun: 13, kb: [320, 0], stop: 5, h: 'mid', fx: 'crrWisp', sfx: 'crrKickHit' }],
    ev: [[6, 'crrKickArc']],
  },
  // turíbulo em roda: o turíbulo gira em volta dele na corrente; chute baixo, o turíbulo passa, chute alto e o chute
  // giratório com o turíbulo junto
  KC: {
    name: 'Turíbulo em Roda', s: 3, a: 24, r: 24, multi: true,
    anim: [
      [0, 'crrKick2'], [1, { p: 'crrOrbitChamber', gh: 0.2 }, 'o'], [3, { p: 'crrOrbitLow', gh: 0.7 }, 'snap'], [7, 'crrOrbitChamber', 'o'], [11, { p: 'crrOrbitSwing', gh: 0.8 }, 'snap'],
      [15, 'crrOrbitChamber', 'o'], [19, { p: 'crrOrbitHigh', gh: 0.8 }, 'snap'], [22, 'crrOrbitChamber', 'o'], [25, { p: 'crrRoundKick', gh: 1 }, 'snap'], [31, 'crrRoundKick'],
      [40, { p: 'crrKickEnd', gh: 0 }, 'o'], [51, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 2, seg: CRR_LEG, pad: 26, dmg: 24, stun: 30, bstun: 10, kb: [30, 0], stop: 3, h: 'low', fx: 'crrWisp', sfx: 'crrKickHit' },
      { f: 11, n: 2, seg: CRR_CENSER, pad: 28, dmg: 26, stun: 30, bstun: 10, kb: [0, 0], stop: 3, h: 'mid', fx: 'crrEmber', sfx: 'crrClink' },
      { f: 19, n: 2, seg: CRR_LEG_HIP, pad: 26, dmg: 28, stun: 30, bstun: 10, kb: [0, 0], stop: 3, h: 'high', fx: 'crrWisp', sfx: 'crrKickHit' },
      { f: 25, n: 4, seg: [CRR_LEG_HIP, CRR_CENSER], pad: 30, dmg: 56, stun: 36, bstun: 16, kb: [960, 0], akb: [960, -300], wb: true, stop: 10, h: 'high', fx: 'crrHeavy', sfx: 'crrSwing', big: 2, crrFin: 1 },
    ],
    noPush: [4, 25],
    ev: [[3, 'crrKickArc'], [7, 'crrOrbitFx'], [11, 'crrCenserFx'], [19, 'crrKickArc'], [25, 'crrArcFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) crrChase(F, O, 82, 560);
      if (!crrCanHold(F, O)) return;
      crrPin(M, F, O, f, 4, 24, 'hitMid');
      if (f >= 4 && f <= 22) crrChase(F, O, 80, 240);
      if (f >= 22 && f <= 25) F.vx = F.face * 240;
    },
    cancel: ['X'], cw: [28, 48],
  },

  // ================= chute → =================
  KF2: {
    name: 'Pé que Avança', s: 8, a: 3, r: 16,
    anim: [[0, 'crrPassKick'], [3, { p: 'crrPassKickW', gh: 0.3 }, 'o'], [8, { p: 'crrPassKick2', gh: 0.8 }, 'snap'], [11, { p: 'crrPassKick2', gh: 0.3 }], [18, { p: 'crrPassKickEnd', gh: 0 }, 'o'], [27, 'ready', 'sine']],
    vel: [[0, 0], [3, 760], [9, 420], [13, 0]],
    hits: [{ f: 8, n: 3, seg: CRR_LEG_HIP, pad: 22, dmg: 42, stun: 22, bstun: 13, kb: [380, 0], stop: 5, h: 'mid', fx: 'crrWisp', sfx: 'crrKickHit' }],
    ev: [[3, 'crrSmokeStep'], [8, 'crrKickArc']],
  },
  // cortejo de garças: um chute avançando e três garças de névoa saem da fumaça dele, uma atrás da outra, e batem no
  // rival; a última leva o corpo dele numa voadora
  KCF: {
    name: 'Cortejo de Garças', s: 3, a: 25, r: 24, multi: true, landEnds: true, landLag: 10,
    anim: [
      [0, 'crrPassKick2'], [1, { p: 'crrPassKickW', gh: 0.3 }, 'o'], [3, { p: 'crrPassKick', gh: 0.8 }, 'snap'], [6, { p: 'crrDiveCallW', hip: [0, -80], fF: [30, 0], fB: [-30, 0], gh: 0.3 }, 'o'],
      [9, { p: 'crrCast', gh: 0.4 }, 'snap'], [15, { p: 'crrCast', hB: [50, -20] }, 'sine'], [19, { p: 'crrWingKickW', glow: 0.8 }, 'o'], [22, { p: 'crrFlyKick', gh: 1 }, 'snap'], [28, 'crrFlyKick'],
      [36, { p: 'crrFall', gh: 0, glow: 0 }, 'o'], [52, 'crrFall'],
    ],
    hits: [
      { f: 3, n: 3, seg: CRR_LEG_HIP, pad: 28, dmg: 18, stun: 32, bstun: 10, kb: [40, 0], stop: 3, h: 'mid', fx: 'crrWisp', sfx: 'crrKickHit' },
      ...[9, 13, 17].map((f, i) => ({ f, n: 2, box: [0, -200, 200, 200], dmg: i === 2 ? 30 : 18, stun: 32, bstun: 10, kb: [0, 0], stop: 3, h: 'mid', fx: 'crrFeather', sfx: 'crrWing' })),
      { f: 24, n: 4, box: [-10, -230, 220, 230], dmg: 54, stun: 36, bstun: 16, kb: [1040, -280], akb: [1040, -300], wb: true, stop: 10, h: 'mid', fx: 'crrHeavy', sfx: 'crrWing', big: 2, crrFin: 1 },
    ],
    noPush: [4, 24],
    impulse: [[21, -520]],
    ev: [[3, 'crrKickArc'], [8, 'crrHeronFlockFx'], [21, 'crrWingFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) crrChase(F, O, 84, 620);
      if (!crrCanHold(F, O)) return;
      if (f >= 4 && f <= 20) { crrPin(M, F, O, f, 4, 20, 'hitMid'); crrChase(F, O, 96, 200); }
      if (f >= 21 && f <= 24) F.vx = F.face * 520;
      if (f > 24) F.vx *= 0.85;
    },
    cancel: ['X'], cw: [27, 48],
  },

  // ================= chute ↓ =================
  KD2: {
    name: 'Rasteira Dupla', s: 7, a: 3, r: 16,
    anim: [[0, 'crrSweep'], [3, { p: 'crrScoopW', gh: 0.2 }, 'o'], [7, { p: 'crrScoop', gh: 0.8 }, 'snap'], [10, { p: 'crrScoop', gh: 0.3 }], [17, { p: 'crrScoopW', gh: 0 }, 'o'], [26, 'ready', 'sine']],
    vel: [[0, 0], [2, 360], [7, 60], [9, 0]],
    hits: [{ f: 7, n: 3, seg: CRR_LEG, pad: 26, dmg: 40, stun: 26, bstun: 12, kb: [80, -460], akb: [70, -440], stop: 5, h: 'low', fx: 'crrWisp', sfx: 'crrSweep' }],
    ev: [[7, 'crrKickArc']],
  },
  // maré de cerração: a rasteira; ajoelha e empurra o chão com a palma do selo: duas ondas de névoa rasteira saem dele,
  // a segunda maior, e a terceira leva o rival ao chão. A névoa assenta onde ele caiu
  KCD: {
    name: 'Maré de Cerração', s: 3, a: 26, r: 24, multi: true,
    anim: [
      [0, 'crrScoop'], [1, { p: 'crrSweepW', gh: 0.3 }, 'o'], [3, { p: 'crrSweep', gh: 0.8 }, 'snap'], [6, { p: 'crrWaveKneel', gh: 0.3 }, 'o'], [10, { p: 'crrWavePush', gh: 0.6 }, 'snap'],
      [14, 'crrWaveKneel', 'o'], [17, { p: 'crrWavePush', gh: 0.6 }, 'snap'], [21, 'crrWaveKneel', 'o'], [25, { p: 'crrWavePush', gh: 1 }, 'snap'], [33, 'crrWavePush'],
      [43, { p: 'crrWaveKneel', glow: 0 }, 'o'], [53, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: CRR_LEG, pad: 28, dmg: 30, stun: 34, bstun: 10, kb: [20, 0], stop: 3, h: 'low', fx: 'crrWisp', sfx: 'crrSweep' },
      { f: 11, n: 2, box: [20, -80, 190, 80], dmg: 34, stun: 34, bstun: 10, kb: [0, 0], stop: 4, h: 'low', fx: 'crrSmoke', sfx: 'crrExhale' },
      { f: 26, n: 3, box: [-30, -100, 300, 100], dmg: 76, stun: 36, bstun: 16, kb: [260, 0], kd: true, stop: 10, h: 'low', fx: 'crrWave', sfx: 'crrExhale', big: 2, crrFin: 1 },
    ],
    noPush: [4, 28],
    ev: [[3, 'crrSweepFx'], [10, 'crrFogWaveFx'], [17, 'crrFogWaveFx'], [25, 'crrFogWaveBig']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) crrChase(F, O, 80, 620);
      if (!crrCanHold(F, O)) return;
      crrPin(M, F, O, f, 4, 25, 'hitLow');
      if (f >= 4 && f <= 8) crrChase(F, O, 96, 220);
      if (f >= 9) F.vx = 0;
    },
    cancel: ['X'], cw: [30, 50],
  },

  // ================= chute ↑ =================
  KU2: {
    name: 'Garça Alta', s: 7, a: 3, r: 18, landEnds: true, landLag: 8,
    anim: [[0, 'crrWingKickTop'], [2, { p: 'crrTuck', gh: 0.3 }, 'o'], [7, { p: 'crrAirUpKick', gh: 0.8 }, 'snap'], [10, { p: 'crrAirUpKick', gh: 0.3 }], [18, { p: 'crrFall', gh: 0 }, 'o'], [28, 'crrFall']],
    script(M, F, O, f) { if (f === 2) crrLeap(F, O, -1080, 300); },
    hits: [{ f: 7, n: 3, seg: CRR_LEG, pad: 30, dmg: 44, stun: 30, kb: [60, -760], akb: [60, -820], stop: 5, h: 'high', fx: 'crrFeather', sfx: 'crrWing' }],
    ev: [[2, 'crrWingFx']],
  },
  // dragão de incenso: o chute lança; ele não sobe: a palma chama a serpente de névoa, que sobe em espiral em volta do
  // rival e o segura no alto (dois apertos); o rival cai e ele o recebe com o chute em arco
  KCU: {
    name: 'Dragão de Incenso', s: 3, a: 27, r: 24, multi: true,
    anim: [
      [0, 'crrAirUpKick'], [1, { p: 'crrWingKickW', gh: 0.3 }, 'o'], [3, { p: 'crrWingKick', gh: 0.8 }, 'snap'], [6, { p: 'crrWingKickTop', gh: 0.3 }], [9, { p: 'crrDragonCall', gh: 0.4 }, 'o'],
      [14, { p: 'crrDragonCall', hd: -20 }, 'sine'], [20, { p: 'crrDragonCall', hd: -12 }, 'sine'], [24, { p: 'crrKickW', gh: 0.4 }, 'o'], [28, { p: 'crrArcKick', gh: 1 }, 'snap'], [34, 'crrArcKick'],
      [42, { p: 'crrKickEnd', gh: 0 }, 'o'], [54, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: CRR_LEG_HIP, pad: 28, dmg: 30, stun: 34, kb: [20, -620], akb: [20, -620], stop: 3, h: 'high', fx: 'crrFeather', sfx: 'crrKickHit' },
      ...[12, 18].map(f => ({ f, n: 2, box: [20, -400, 200, 400], dmg: 30, stun: 34, kb: [0, 0], akb: [0, 40], stop: 4, h: 'high', fx: 'crrCoil', sfx: 'crrHiss', crrAnim: 'crrCoiled' })),
      { f: 28, n: 3, box: [0, -260, 190, 260], dmg: 50, stun: 36, bstun: 16, kb: [780, -520], akb: [780, -560], stop: 10, h: 'mid', fx: 'crrHeavy', sfx: 'crrKickHit', big: 2, crrFin: 1 },
    ],
    noPush: [4, 28],
    ev: [[3, 'crrWingFx'], [8, 'crrDragonFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) crrChase(F, O, 70, 520);
      if (!crrCanHold(F, O)) return;
      const fy = crrFoe(O).y;
      if (f >= 4 && f <= 21) crrHoldAt(M, F, F.x + F.face * 96, lerp(fy, CRR_DRAGON_Y, 0.3), 0.5, f >= 10 ? 'crrCoiled' : 'airHit');
      if (f >= 22 && f <= 27) crrHoldAt(M, F, F.x + F.face * 90, lerp(CRR_DRAGON_Y, -70, Ease.i2((f - 21) / 6)), 0.7, 'airHit');
      if (f >= 4 && f <= 27) F.vx = 0;
    },
    cancel: ['X'], cw: [31, 50],
  },

  // ================= chute ← =================
  KB2: {
    name: 'Calcanhar de Volta', s: 8, a: 3, r: 18,
    anim: [[0, { p: 'ready', turn: 2 }], [3, { p: 'crrMuleW', turn: 2.5 }, 'i2'], [8, { p: 'crrMule2', turn: 3, gh: 0.7 }, 'snap'], [11, { p: 'crrMule2', turn: 3.1, gh: 0.3 }], [19, { p: 'ready', turn: 4, gh: 0 }, 'o'], [29, { p: 'ready', turn: 4 }]],
    vel: [[0, 0], [3, 620], [8, 120], [10, 0]],
    hits: [{ f: 8, n: 3, seg: [CRR_LEG, CRR_HEEL], pad: 26, dmg: 44, stun: 24, bstun: 15, kb: [0, 0], pullTo: 86, stop: 5, h: 'mid', fx: 'crrWisp', sfx: 'crrKickHit' }],
    ev: [[8, 'crrKickArc']],
  },
  // mil mãos: o coice de costas; de dentro da fumaça dele saem mãos que seguram os braços do rival (duas vezes) e, com
  // ele preso, o monge passa para o outro lado; o calcanhar sai da fumaça e o manda embora
  KCB: {
    name: 'Mil Mãos', s: 3, a: 26, r: 26, multi: true,
    anim: [
      [0, { p: 'ready', turn: 0 }], [1, { p: 'crrMuleW', turn: 0.5, gh: 0.2 }, 'i2'], [3, { p: 'crrMule', turn: 1, gh: 0.8 }, 'snap'], [6, { p: 'crrMuleW', turn: 1.2 }, 'o'],
      [9, { p: 'crrHide', turn: 1.6, gh: 0.6, glow: 1 }, 'o'], [13, { p: 'crrHide', turn: 2, vis: 0.35, gh: 1, glow: 1 }, 'sine'], [19, { p: 'crrHide', turn: 2, vis: 0.35 }],
      [22, { p: 'crrMuleW', turn: 2.5, vis: 1, gh: 0.6 }, 'i2'], [26, { p: 'crrMule2', turn: 3, gh: 1 }, 'snap'], [32, { p: 'crrMule2', turn: 3.1 }], [42, { p: 'ready', turn: 4, gh: 0 }, 'o'], [55, { p: 'ready', turn: 4 }, 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: CRR_HEEL_HIP, pad: 26, dmg: 26, stun: 34, bstun: 12, kb: [0, 0], stop: 4, h: 'mid', fx: 'crrWisp', sfx: 'crrKickHit' },
      { f: 10, n: 2, box: [-60, -260, 240, 260], dmg: 26, stun: 36, bstun: 10, kb: [0, 0], stop: 3, h: 'high', fx: 'crrGrasp', sfx: 'crrGrasp', crrAnim: 'crrSeized' },
      { f: 17, n: 2, box: [-140, -260, 300, 260], dmg: 28, stun: 36, bstun: 10, kb: [0, 0], stop: 3, h: 'high', fx: 'crrGrasp', sfx: 'crrGrasp', crrAnim: 'crrSeized' },
      { f: 26, n: 4, seg: [CRR_HEEL, CRR_HEEL_HIP], pad: 32, dmg: 50, stun: 36, bstun: 16, kb: [1020, -300], akb: [1020, -320], wb: true, stop: 10, h: 'mid', fx: 'crrHeavy', sfx: 'crrKickHit', big: 2, crrFin: 1 },
    ],
    noPush: [4, 26],
    ev: [[3, 'crrKickArc'], [9, 'crrHandsFx'], [26, 'crrHeelOut']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) crrChase(F, O, 80, 560);
      if (!crrCanHold(F, O)) return;
      crrPin(M, F, O, f, 4, 25, f >= 10 ? 'crrSeized' : 'hitMid');
      if (f >= 4 && f <= 12) crrChase(F, O, 76, 220);
      // escondido na fumaça, passa para o outro lado
      if (f === 15) crrCross(M, F, O, 74, 'crrCross');
      if (f >= 16 && f <= 25) { crrFaceO(F, O); F.vx = 0; }
    },
    cancel: ['X'], cw: [30, 52],
  },
});
