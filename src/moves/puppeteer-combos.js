// Mestre das Marionetes — sequências de leve e de chute (etapa 2 e combo fluido de cada direção). Cada combo fluido é um
// número de teatro ambulante a dois corpos: o roteiro leva o Lasca aonde a cena pede (a entidade em `mode: 'script'`) e
// os acertos dele entram pela entidade, do lugar dele; os do mestre são do corpo dele. No fim, o kit inteiro é
// cadastrado em CHAR_DEFS.puppeteer.
// Leve: → Cortejo de Madeira (o boneco marcha à frente, joelho a cada passo, o mestre atrás regendo); ↓ Cama de Gato (o
// boneco corre duas voltas nas pernas do rival, o mestre fecha a figura entre os dedos e o rival senta); ↑ Roldana (o
// fio passa por uma roldana no alto: o mestre puxa e o boneco sobe abraçado ao rival; soltos, despencam); ← Troca de
// Palco (o boneco vai para trás do rival, os dois corpos trocam de lado com ele no meio).
// Chute: parado Sapateado (quatro chutes em compasso, o boneco repete no contratempo do outro lado); → Bola ao Pé (o
// Lasca vira bola e leva dois voleios); ↓ Corda Bamba (o fio pisado vira corda de circo: o rival quica, o boneco vem
// andando nela); ↑ Trapézio de Cruzeta (a cruzeta engata no ar e ele balança: três chutes); ← Reverência (a aba da
// cartola no queixo e o Lasca saindo de dentro dela de cabeça).
'use strict';

// o mestre atravessa o rival rente ao chão até `gap` do outro lado
function mrnThrough(M, F, O, f, f0, f1, gap) {
  if (f < f0 || f > f1) return;
  if (f === f0 || F.mrnThF !== f - 1) { const s = mrnSideOf(F, O); F.mrnPx0 = F.x; F.mrnPx1 = mrnBound(M, F, O.x + s * gap); }
  F.mrnThF = f;
  mrnGoTo(F, lerp(F.mrnPx0, F.mrnPx1, Ease.io((f - f0 + 1) / (f1 - f0 + 1))), 0);
  F.vy = 0; F.noPush = 1;
  if (f === f1) { F.vx = 0; F.noPush = 0; }
}
const mrnStepPose = f => ((f >> 2) & 1 ? 'mrnDWalk2' : 'mrnDWalk1');

Object.assign(MRN_DEF.poses, mrnPoses({
  // ---------- etapas 2 (chutes do mestre) ----------
  mrnKick2: { hip: [4, -86], ln: -14, hd: 4, hF: [20, -52], hB: [-26, 16], fF: [-12, 0], fB: [82, -44] },
  mrnWaltzW: { hip: [-2, -86], ln: 8, hd: 0, hF: [24, -48], hB: [-22, 10], fF: [18, 0], fB: [-14, -24] },
  mrnWaltz: { hip: [6, -84], ln: 30, hd: 12, hF: [26, -36], hB: [-8, 26], fF: [16, 0], fB: [-88, -54] },
  mrnScoop: { hip: [4, -52], ln: 16, hd: -4, hF: [22, -38], hB: [-22, 28], fF: [84, -22], fB: [-24, 0] },
  mrnHighKick: { hip: [4, -94], ln: -26, hd: -8, hF: [10, -40], hB: [-30, 8], fF: [58, -92], fB: [-6, -18] },
  // ---------- regência e cenas dos combos ----------
  // anda atrás do cortejo marcando o passo com a cruzeta
  mrnMarchA: { hip: [4, -85], ln: 6, hd: 0, hF: [44, -40], hB: [-24, 16], fF: [22, 0], fB: [-18, 0], glow: 0.5 },
  mrnMarchB: { hip: [4, -84], ln: 8, hd: 2, hF: [50, -24], hB: [-20, 24], fF: [-10, 0], fB: [20, 0], glow: 0.7 },
  // cama de gato: as duas mãos abertas à frente do peito (a figura entre os dedos) e fechadas de uma vez
  mrnCradle: { hip: [-4, -86], ln: -4, hd: 8, hF: [40, -22], hB: [14, -24], fF: [14, 0], fB: [-16, 0], glow: 0.8 },
  mrnCradleShut: { hip: [-2, -84], ln: 6, hd: 12, hF: [28, -18], hB: [26, -18], fF: [14, 0], fB: [-16, 0], glow: 1 },
  // roldana: puxa o fio para baixo com as duas mãos, o corpo desce junto
  mrnPullHi: { hip: [-6, -90], ln: -10, hd: -18, hF: [20, -62], hB: [8, -60], fF: [14, 0], fB: [-18, 0], glow: 0.8 },
  mrnPullLo: { hip: [-4, -62], ln: 14, hd: -22, hF: [26, 10], hB: [16, 14], fF: [20, 0], fB: [-22, 0], glow: 1 },
  // voleio: o corpo deita e a perna varre a bola
  mrnVolleyW: { hip: [-8, -84], ln: 10, hd: 2, hF: [26, -46], hB: [-26, 6], fF: [16, 0], fB: [-30, -30] },
  mrnVolley: { hip: [2, -86], ln: -36, hd: 14, hF: [6, -50], hB: [-36, 0], fF: [84, -40], fB: [-14, 0], glow: 0.8 },
  // corda bamba: o pé pisa a ponta do fio; depois o calcanhar que fecha
  mrnRopeStep: { hip: [-4, -84], ln: -6, hd: 4, hF: [44, -30], hB: [-26, 0], fF: [30, -8], fB: [-16, 0], glow: 0.5 },
  mrnAxeW: { hip: [-2, -92], ln: -18, hd: -8, hF: [16, -56], hB: [-28, 4], fF: [40, -150], fB: [-10, 0] },
  mrnAxe: { hip: [8, -80], ln: 22, hd: 6, hF: [30, -30], hB: [-28, 20], fF: [70, -10], fB: [-16, 0], glow: 1 },
  // trapézio: pendurado por uma mão na cruzeta, as pernas livres
  mrnBar: { hip: [0, -84], ln: -4, hd: -10, hF: [4, -64], hB: [-22, 20], fF: [14, -20], fB: [-10, -10], glow: 0.6 },
  mrnBarKick: { hip: [8, -84], ln: -30, hd: 6, hF: [-16, -60], hB: [-30, 10], fF: [84, -40], fB: [20, -30], glow: 0.8 },
  mrnBarBack: { hip: [-8, -84], ln: 26, hd: -6, hF: [24, -58], hB: [-20, 24], fF: [-30, -30], fB: [-50, -16], glow: 0.6 },
  // reverência: curva-se fundo com a cartola na mão de trás, à frente do corpo
  mrnHatBow: { hip: [-6, -72], ln: 54, hd: 26, hF: [-10, -30], hB: [56, -6], fF: [26, 0], fB: [-16, 0], glow: 0.5 },
  mrnHatBowIn: { hip: [-8, -70], ln: 58, hd: 30, hF: [-10, -30], hB: [50, 6], fF: [26, 0], fB: [-16, 0], glow: 0.8 },
}));

Object.assign(MOVES.puppeteer, {
  // ================= leve → =================
  LF2: {
    name: 'Passo Dobrado', s: 6, a: 3, r: 14, mrnDoll: true,
    anim: [[0, 'mrnStep'], [3, { p: 'mrnStepW', hip: [8, -84] }, 'o'], [6, { p: 'mrnStep', hip: [22, -80], gh: 0.5 }, 'snap'], [9, { p: 'mrnStep', hip: [22, -80] }], [15, 'mrnTocEnd', 'o'], [23, 'ready', 'sine']],
    vel: [[0, 0], [2, 600], [7, 220], [10, 0]],
    hits: [{ f: 6, n: 3, seg: MRN_LINE, pad: 22, dmg: 34, stun: 21, bstun: 11, kb: [200, 0], stop: 4, h: 'mid', fx: 'mrnToc', sfx: 'mrnToc', dp: 'mrnDKnee', dj: ['kF', 'fF'] }],
    mrnGo: [{ f: 1, to: 'foe', max: 70, gap: 30, n: 5, arc: 10, pose: 'mrnDWalk2' }],
    ev: [[6, 'mrnPulso']],
  },
  // o boneco marcha no chão à frente do mestre, joelho alto a cada passo puxado pelo fio: canela, quadril, barriga; o
  // mestre anda atrás regendo, sem tocar no rival; no quarto passo o boneco salta e dá os dois pés
  LCF: {
    name: 'Cortejo de Madeira', s: 3, a: 30, r: 24, multi: true, mrnFin: true, mrnEnd: 'stand',
    anim: [
      [0, 'mrnStep'], [1, 'mrnMarchA', 'o'], [3, { p: 'mrnMarchB', gh: 0.3 }, 'snap'], [7, 'mrnMarchA', 'o'], [11, { p: 'mrnMarchB', gh: 0.3 }, 'snap'], [15, 'mrnMarchA', 'o'], [19, { p: 'mrnMarchB', gh: 0.3 }, 'snap'],
      [25, 'mrnBeatUp', 'o'], [29, { p: 'mrnPresent', gh: 0.9 }, 'snap'], [36, 'mrnPresent'], [46, 'mrnTocEnd', 'o'], [57, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, dmg: 22, stun: 28, bstun: 10, kb: [0, 0], stop: 3, h: 'low', fx: 'mrnToc', sfx: 'mrnToc', dp: 'mrnDKnee', dj: ['kF', 'fF'], dpad: 24 },
      { f: 11, n: 3, dmg: 24, stun: 28, bstun: 10, kb: [0, 0], stop: 3, h: 'mid', fx: 'mrnToc', sfx: 'mrnToc', dp: 'mrnDKnee', dj: ['kF', 'fF'], dpad: 24 },
      { f: 19, n: 3, dmg: 26, stun: 30, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'mrnToc', sfx: 'mrnToc', dp: 'mrnDKnee', dj: ['kF', 'fF'], dpad: 24 },
      { f: 29, n: 4, dmg: 68, stun: 36, bstun: 16, kb: [960, -300], akb: [960, -320], wb: true, stop: 10, h: 'mid', fx: 'mrnTamanco', sfx: 'mrnTamanco', big: 2, dp: 'mrnDStomp', dj: ['fF', 'fB'], dpad: 26 },
    ],
    ev: [[3, 'mrnPasso'], [11, 'mrnPasso'], [19, 'mrnPasso'], [27, 'mrnSalto']],
    script(M, F, O, f) {
      const P = mrnActor(M, F);
      if (!P) return;
      const s = mrnSideOf(F, O), held = mrnHeld(F, O), beat = (f >= 3 && f <= 5) || (f >= 11 && f <= 13) || (f >= 19 && f <= 21);
      if (f <= 25) mrnPut(P, O.x - s * (40 + MRN_CLEAR), 0, s, beat ? 'mrnDKnee' : mrnStepPose(f), f <= 2 ? 0.6 : 0.7);
      else if (f <= 32) mrnPut(P, O.x - s * (50 + MRN_CLEAR), -52, s, 'mrnDStomp', 0.6);
      else mrnPut(P, P.x, 0, s, 'mrnDStand', 0.4);
      if (held && f >= 4 && f <= 26) { O.x = clamp(O.x + s * 3.4, -mrnLim(), mrnLim()); mrnPin(M, F, O, f, 4, 28, f < 10 ? 'hitLow' : 'hitMid'); }
      // o mestre vem atrás, a 200 do boneco, no passo do cortejo
      if (f <= 30 && Math.abs(P.x - F.x) < 420) F.vx = clamp((P.x - s * 200 - F.x) * 8, -240, 240); else F.vx = 0;
    },
    cancel: ['X'], cw: [33, 52],
  },

  // ================= leve ↓ =================
  LD2: {
    name: 'Outro Tamanco', s: 5, a: 3, r: 12, mrnDoll: true,
    anim: [[0, 'mrnLow'], [2, { p: 'mrnLowW', hip: [4, -68] }, 'o'], [5, { p: 'mrnLow', hip: [14, -60], gh: 0.4 }, 'snap'], [8, { p: 'mrnLow', hip: [14, -60] }], [13, 'mrnLowW', 'o'], [20, 'ready', 'sine']],
    vel: [[0, 0], [2, 280], [6, 0]],
    hits: [{ f: 5, n: 3, seg: MRN_LINE, pad: 22, dmg: 30, stun: 21, bstun: 11, kb: [140, 0], stop: 4, h: 'low', fx: 'mrnToc', sfx: 'mrnToc', dp: 'mrnDLow', dj: ['fF'] }],
    ev: [[5, 'mrnPulso']],
  },
  // dois tamancos no tornozelo; o Lasca corre duas voltas em torno das pernas do rival; o mestre abre as mãos e a figura
  // de cama de gato aparece entre os dedos dele e, igual, nos tornozelos do rival; fecha as mãos, as pernas se juntam e
  // o rival senta. Cena do combo: não deixa nada no rival
  LCD: {
    name: 'Cama de Gato', s: 3, a: 32, r: 24, multi: true, mrnFin: true, mrnEnd: 'hand',
    anim: [
      [0, 'mrnLow'], [1, 'mrnBeatUp', 'o'], [3, { p: 'mrnBeat', gh: 0.3 }, 'snap'], [6, 'mrnBeatUp', 'o'], [8, { p: 'mrnBeat', gh: 0.3 }, 'snap'], [12, { p: 'mrnXTwirl', glow: 0.5 }, 'o'], [24, { p: 'mrnXTwirl', hd: 6, glow: 0.5 }, 'sine'],
      [28, 'mrnCradle', 'o'], [32, { p: 'mrnCradle', hF: [44, -24], hB: [10, -26] }, 'sine'], [34, { p: 'mrnCradleShut', gh: 0.8 }, 'snap'], [42, 'mrnCradleShut'], [50, 'mrnTocEnd', 'o'], [59, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, dmg: 20, stun: 28, bstun: 10, kb: [0, 0], stop: 3, h: 'low', fx: 'mrnToc', sfx: 'mrnToc', dp: 'mrnDLow', dj: ['fF'], dpad: 24 },
      { f: 8, n: 3, dmg: 20, stun: 28, bstun: 10, kb: [0, 0], stop: 3, h: 'low', fx: 'mrnToc', sfx: 'mrnToc', dp: 'mrnDLow', dj: ['fF'], dpad: 24 },
      { f: 16, n: 3, dmg: 16, stun: 30, bstun: 9, kb: [0, 0], akb: [0, -10], stop: 3, h: 'low', fx: 'mrnFio', sfx: 'mrnDedilha', both: true, dp: 'mrnDWalk1', dj: ['hip', 'fF', 'fB'], dpad: 30 },
      { f: 22, n: 3, dmg: 16, stun: 30, bstun: 9, kb: [0, 0], akb: [0, -10], stop: 3, h: 'low', fx: 'mrnFio', sfx: 'mrnDedilha', both: true, dp: 'mrnDWalk1', dj: ['hip', 'fF', 'fB'], dpad: 30 },
      { f: 34, n: 3, dmg: 60, stun: 36, bstun: 16, kb: [80, 0], akb: [80, -320], kd: true, stop: 10, h: 'low', fx: 'mrnFio', sfx: 'mrnEstalo', big: 2, both: true, dp: 'mrnDHug', dj: ['hF', 'hB', 'hip'], dpad: 30 },
    ],
    ev: [[10, 'mrnVoltas'], [28, 'mrnCamaDeGato'], [34, 'mrnCamaFecha']],
    script(M, F, O, f) {
      const P = mrnActor(M, F);
      if (!P) return;
      const s = mrnSideOf(F, O), held = mrnHeld(F, O);
      if (f <= 9) mrnPut(P, O.x - s * (36 + MRN_CLEAR), 0, s, (f >= 3 && f <= 5) || f >= 8 ? 'mrnDLow' : 'mrnDWind', 0.6);
      else if (f <= 25) {
        // duas voltas em torno das pernas (vistas de lado: vai e volta por trás e pela frente)
        const a = (f - 10) / 16 * TAU * 2, c = Math.cos(a);
        mrnPut(P, O.x - s * c * 44, 0, sgn(Math.sin(a)) * s || s, mrnStepPose(f * 2));
      } else mrnPut(P, O.x - s * 34, 0, s, 'mrnDHug', 0.5);
      if (!held) return;
      if (f >= 4 && f <= 27) mrnPin(M, F, O, f, 4, 27, 'hitLow');
      else if (f >= 28 && f <= 33) mrnHoldAt(O, O.x, -4, 0.5, 'mrnSat');
    },
    cancel: ['X'], cw: [38, 54],
  },

  // ================= leve ↑ =================
  LU2: {
    name: 'Sobe no Fio', s: 6, a: 3, r: 18, landEnds: true, landLag: 6, mrnDoll: true,
    anim: [[0, 'mrnArms'], [2, { p: 'mrnCrouch', gh: 0.2 }, 'o'], [6, { p: 'mrnArms', hip: [4, -92], hF: [46, -14], pl: 92, pa: -18, gh: 0.7 }, 'snap'], [9, { p: 'mrnArms', hip: [4, -92] }], [18, 'mrnFall', 'sine'], [27, 'mrnFall']],
    // na mão, o mestre salta atrás do rival lançado; no palco, é o boneco que sobe pelo fio até ele
    script(M, F, O, f) { if (!F.mrnRem && f === 3) leapAfter(F, O, -760, 420); },
    hits: [{ f: 6, n: 3, seg: MRN_LINE, pad: 26, dmg: 34, stun: 26, bstun: 12, kb: [50, -740], akb: [50, -760], stop: 4, h: 'high', fx: 'mrnToc', sfx: 'mrnGuizo', dp: 'mrnDUp', dj: ['hF', 'hB', 'head'], dpad: 24 }],
    mrnGo: [{ f: 1, to: 'chase', n: 5, pose: 'mrnDUp', ease: 'o' }],
    ev: [[3, 'mrnSalto']],
  },
  // braços ao alto lançam; o fio passa por uma roldana que surge no alto da tela: o mestre puxa para baixo do lado dele e
  // o boneco sobe abraçado ao rival; solta, os dois despencam e o boneco pousa de pé em cima
  LCU: {
    name: 'Roldana', s: 3, a: 32, r: 24, multi: true, mrnFin: true, mrnEnd: 'stand',
    anim: [
      [0, 'mrnArms'], [1, 'mrnBeatUp', 'o'], [3, { p: 'mrnBeat', gh: 0.4 }, 'snap'], [6, 'mrnPullHi', 'o'], [12, { p: 'mrnPullLo', gh: 0.6 }, 'io'], [14, 'mrnPullHi', 'o'], [20, { p: 'mrnPullLo', gh: 0.6 }, 'io'],
      [24, { p: 'mrnPullLo', hd: -26 }, 'sine'], [26, { p: 'mrnBeatUp', gh: 0.8 }, 'snap'], [32, 'mrnBeatUp'], [44, 'mrnTocEnd', 'o'], [59, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, dmg: 22, stun: 30, kb: [0, -300], akb: [0, -300], stop: 3, h: 'mid', fx: 'mrnToc', sfx: 'mrnGuizo', dp: 'mrnDUp', dj: ['hF', 'hB'], dpad: 24 },
      { f: 10, n: 3, dmg: 18, stun: 30, kb: [0, 0], akb: [0, -10], stop: 3, h: 'mid', fx: 'mrnToc', sfx: 'mrnRoldana', dp: 'mrnDHug', dj: ['hF', 'hB'], dpad: 26 },
      { f: 16, n: 3, dmg: 18, stun: 30, kb: [0, 0], akb: [0, -10], stop: 3, h: 'mid', fx: 'mrnToc', sfx: 'mrnRoldana', dp: 'mrnDHug', dj: ['hF', 'hB'], dpad: 26 },
      { f: 24, n: 3, dmg: 20, stun: 32, kb: [0, 0], akb: [0, -10], stop: 4, h: 'mid', fx: 'mrnToc', sfx: 'mrnToc', dp: 'mrnDHug', dj: ['hF', 'hB'], dpad: 26 },
      { f: 31, n: 4, dmg: 68, stun: 36, kb: [80, 950], akb: [80, 1100], gb: true, stop: 10, h: 'high', fx: 'mrnTamanco', sfx: 'mrnTamanco', big: 2, dp: 'mrnDDrop', dj: ['fF', 'fB'], dpad: 28 },
    ],
    ev: [[5, 'mrnRoldanaFx'], [25, 'mrnSolta']],
    script(M, F, O, f) {
      const P = mrnActor(M, F);
      if (!P) return;
      const s = mrnSideOf(F, O), held = mrnHeld(F, O);
      F.vx = 0;
      if (f <= 3) { mrnPut(P, O.x - s * (34 + MRN_CLEAR), 0, s, f >= 3 ? 'mrnDUp' : 'mrnDWind', 0.6); return; }
      // sobem juntos (o boneco abraçado), pendem no alto e despencam
      const top = -330, y = f <= 20 ? lerp(-40, top, Ease.o((f - 3) / 17)) : f <= 24 ? top : lerp(top, -30, Ease.i2(Math.min(1, (f - 24) / 7)));
      if (f <= 24) mrnPut(P, O.x - s * 30, y + 16, s, 'mrnDHug', 0.7);
      else if (f <= 32) mrnPut(P, O.x, Math.min(-20, y - 70), s, 'mrnDDrop', 0.7);
      else mrnPut(P, P.x, 0, s, 'mrnDStand', 0.5);
      if (held && f <= 30) mrnHoldAt(O, O.x, y, 0.6, f <= 24 ? 'mrnStrung' : 'airHit');
    },
    cancel: ['X'], cw: [35, 54],
  },

  // ================= leve ← =================
  LB2: {
    name: 'Abraço de Pau', s: 7, a: 3, r: 16, mrnDoll: true,
    anim: [[0, 'mrnBackOut'], [3, { p: 'mrnBackW', gh: 0.2 }, 'o'], [7, { p: 'mrnBack', hip: [14, -80], gh: 0.6 }, 'snap'], [10, { p: 'mrnBack', hip: [14, -80] }], [16, 'mrnBackOut', 'o'], [26, 'ready', 'sine']],
    vel: [[0, 0], [3, 520], [7, 140], [9, 0], [13, -120], [17, 0]],
    hits: [{ f: 7, n: 3, seg: MRN_LINE, pad: 22, dmg: 32, stun: 26, bstun: 12, kb: [0, 0], stop: 4, h: 'mid', fx: 'mrnToc', sfx: 'mrnToc', dp: 'mrnDHug', dj: ['hF', 'hB'], onHit(M, A, D) { mrnBring(M, A, D, 70, 0); } }],
    ev: [[7, 'mrnPulso']],
  },
  // o boneco é jogado por trás do rival e empurra; o mestre gira a cruzeta e os dois corpos trocam de lado com o rival no
  // meio; o último tamanco o devolve ao mestre. Termina em Pinça
  LCB: {
    name: 'Troca de Palco', s: 3, a: 28, r: 24, multi: true, mrnFin: true, mrnEnd: 'stand',
    anim: [
      [0, 'mrnBack'], [1, 'mrnBeatUp', 'o'], [3, { p: 'mrnBeat', gh: 0.4 }, 'snap'], [6, { p: 'mrnThrowW', pl: 0, aux: 0 }, 'o'], [9, { p: 'mrnThrow', gh: 0.6 }, 'snap'], [11, { p: 'mrnSwapW', gh: 0.4 }, 'o'],
      [13, { p: 'mrnSwap', turn: 0.5, gh: 1 }, 'snap'], [17, { p: 'mrnSwap', turn: 1.5, gh: 1 }, 'l'], [20, { p: 'mrnSwap', turn: 2, gh: 0.5 }, 'o'], [23, { p: 'mrnBeatUp', turn: 2 }, 'o'], [26, { p: 'mrnBeat', turn: 2, gh: 0.8 }, 'snap'],
      [34, { p: 'mrnBeat', turn: 2 }], [44, { p: 'mrnTocEnd', turn: 2 }, 'o'], [55, { p: 'ready', turn: 2 }, 'sine'],
    ],
    hits: [
      { f: 3, n: 3, dmg: 22, stun: 30, bstun: 10, kb: [0, 0], stop: 3, h: 'mid', fx: 'mrnToc', sfx: 'mrnToc', dp: 'mrnDToc', dj: ['hF'], dpad: 24 },
      { f: 9, n: 3, dmg: 24, stun: 30, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'mrnToc', sfx: 'mrnToc', dp: 'mrnDHug', dj: ['hF', 'hB'], dpad: 26 },
      { f: 14, n: 4, dmg: 26, stun: 32, bstun: 10, kb: [0, 0], akb: [0, -10], stop: 4, h: 'mid', fx: 'mrnTamanco', sfx: 'mrnTroca', both: true, dp: 'mrnDStar', dj: ['hF', 'hB', 'fF'], dpad: 24 },
      { f: 26, n: 4, dmg: 78, stun: 40, bstun: 16, kb: [150, -780], akb: [150, -780], stop: 10, h: 'mid', fx: 'mrnTamanco', sfx: 'mrnTamanco', big: 2, dp: 'mrnDStomp', dj: ['fF', 'fB'], dpad: 28 },
    ],
    noPush: [4, 26],
    ev: [[5, 'mrnLancaFx'], [12, 'mrnGiro'], [12, 'mrnTrocaFx']],
    script(M, F, O, f) {
      const P = mrnActor(M, F);
      if (!P) return;
      if (f === 1) F.mrnCs = mrnSideOf(F, O);
      const s = F.mrnCs || F.face, held = mrnHeld(F, O);
      if (f <= 3) mrnPut(P, O.x - s * (40 + MRN_CLEAR), 0, s, f === 3 ? 'mrnDToc' : 'mrnDWind', 0.6);
      else if (f <= 8) { const u = (f - 3) / 5; mrnPut(P, O.x + s * lerp(-40 - MRN_CLEAR, 46 + MRN_CLEAR, u), -Math.sin(Math.PI * u) * 150, -s, 'mrnDBall'); }
      else if (f <= 11) { mrnPut(P, O.x + s * (46 + MRN_CLEAR), 0, -s, 'mrnDHug'); if (f === 11) { F.mrnPx0 = F.x; F.mrnPx1 = mrnBound(M, F, P.x); F.mrnDx0 = P.x; } }
      else if (f <= 20) {
        // a troca por roteiro: o mestre vai para o lugar do boneco e o boneco para o dele, com o rival no meio
        const u = Ease.io((f - 11) / 9);
        mrnGoTo(F, lerp(F.mrnPx0, F.mrnPx1, u), 0); F.vy = 0; F.noPush = 1;
        mrnPut(P, lerp(F.mrnDx0, F.mrnPx0, u), -Math.sin(Math.PI * u) * 40, -s, 'mrnDStar');
        if (f === 20) { F.vx = 0; F.face = mrnLado(O.x, F.x, F.face); }
      } else if (f <= 30) { F.vx = 0; mrnPut(P, O.x - s * (52 + MRN_CLEAR), f <= 28 ? -50 : 0, s, f >= 24 ? 'mrnDStomp' : 'mrnDWind', 0.55); }
      else mrnPut(P, P.x, 0, s, 'mrnDStand', 0.5);
      if (held) mrnPin(M, F, O, f, 4, 25, 'hitMid');
    },
    cancel: ['X'], cw: [30, 50],
  },

  // ================= chute parado =================
  K2: {
    name: 'Ponta e Calcanhar', s: 6, a: 3, r: 14,
    anim: [[0, 'mrnKick'], [3, { p: 'mrnKickW', fF: [10, 0], fB: [10, -30] }, 'o'], [6, { p: 'mrnKick2', gh: 0.6 }, 'snap'], [9, 'mrnKick2'], [15, 'mrnKickEnd', 'o'], [23, 'ready', 'sine']],
    vel: [[0, 0], [3, 320], [7, 120], [10, 0]],
    hits: [{ f: 6, n: 3, seg: MRN_HEEL_HIP, pad: 22, dmg: 46, stun: 23, bstun: 13, kb: [320, 0], stop: 5, h: 'mid', fx: 'mrnSapato', sfx: 'mrnSapato' }],
    ev: [[6, 'mrnChute']],
  },
  // quatro chutes do mestre em compasso de sapateado e, em cada contratempo, o boneco repete o chute na canela do outro
  // lado (um-e-dois-e); no fim os dois chutam juntos, ele alto e o boneco baixo
  KC: {
    name: 'Sapateado', s: 3, a: 36, r: 22, multi: true, mrnFin: true, mrnEnd: 'home',
    anim: [
      [0, 'mrnKick2'], [1, 'mrnKickW', 'o'], [3, { p: 'mrnKick', gh: 0.5 }, 'snap'], [6, 'mrnKickW', 'o'], [9, { p: 'mrnKickW', fF: [10, 0], fB: [10, -30] }, 'o'], [11, { p: 'mrnKick2', gh: 0.5 }, 'snap'], [14, 'mrnKickW', 'o'],
      [19, { p: 'mrnKick', gh: 0.5 }, 'snap'], [22, 'mrnKickW', 'o'], [25, { p: 'mrnKickW', fF: [10, 0], fB: [10, -30] }, 'o'], [27, { p: 'mrnKick2', gh: 0.5 }, 'snap'], [31, 'mrnFrockW', 'o'],
      [35, { p: 'mrnHighKick', hip: [4, -88], gh: 1, glow: 1 }, 'snap'], [41, { p: 'mrnHighKick', hip: [4, -88] }], [50, 'mrnKickEnd', 'o'], [61, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 2, seg: MRN_LEG, pad: 26, dmg: 18, stun: 24, bstun: 10, kb: [30, 0], stop: 3, h: 'mid', fx: 'mrnSapato', sfx: 'mrnSapato' },
      { f: 7, n: 2, dmg: 8, stun: 24, bstun: 8, kb: [0, 0], stop: 2, h: 'low', fx: 'mrnToc', sfx: 'mrnToc', dp: 'mrnDLow', dj: ['fF'], dpad: 26 },
      { f: 11, n: 2, box: [0, -170, 170, 170], dmg: 18, stun: 24, bstun: 9, kb: [0, 0], stop: 3, h: 'mid', fx: 'mrnSapato', sfx: 'mrnSapato' },
      { f: 15, n: 2, dmg: 8, stun: 24, bstun: 8, kb: [0, 0], stop: 2, h: 'low', fx: 'mrnToc', sfx: 'mrnToc', dp: 'mrnDLow', dj: ['fF'], dpad: 26 },
      { f: 19, n: 2, box: [0, -170, 170, 170], dmg: 18, stun: 24, bstun: 9, kb: [0, 0], stop: 3, h: 'mid', fx: 'mrnSapato', sfx: 'mrnSapato' },
      { f: 23, n: 2, dmg: 8, stun: 24, bstun: 8, kb: [0, 0], stop: 2, h: 'low', fx: 'mrnToc', sfx: 'mrnToc', dp: 'mrnDLow', dj: ['fF'], dpad: 26 },
      { f: 27, n: 2, box: [0, -170, 170, 170], dmg: 18, stun: 26, bstun: 9, kb: [0, 0], stop: 3, h: 'mid', fx: 'mrnSapato', sfx: 'mrnSapato' },
      { f: 35, n: 3, dmg: 16, stun: 30, bstun: 8, kb: [0, 0], stop: 2, h: 'low', fx: 'mrnToc', sfx: 'mrnToc', dp: 'mrnDLow', dj: ['fF'], dpad: 26 },
      { f: 35, n: 4, box: [0, -200, 180, 200], dmg: 40, stun: 36, bstun: 16, kb: [900, -340], akb: [900, -360], wb: true, stop: 10, h: 'high', fx: 'mrnSapato', sfx: 'mrnTamanco', big: 2 },
    ],
    noPush: [4, 34],
    ev: [[3, 'mrnChute'], [11, 'mrnChute'], [19, 'mrnChute'], [27, 'mrnChute'], [35, 'mrnChute']],
    script(M, F, O, f) {
      const P = mrnActor(M, F);
      if (f <= 2 && !F.connected) chaseTo(F, O, 84, 520);
      if (!P) return;
      const s = mrnSideOf(F, O), beat = [7, 8, 15, 16, 23, 24, 35, 36, 37].includes(f);
      // o boneco do outro lado do rival, de frente para o mestre
      mrnPut(P, O.x + s * (40 + MRN_CLEAR), 0, -s, beat ? 'mrnDLow' : f % 8 < 4 ? 'mrnDStand' : 'mrnDStand2', f <= 6 ? 0.45 : 0.8);
      if (!mrnHeld(F, O)) return;
      mrnPin(M, F, O, f, 4, 34, 'hitMid');
      if (f >= 4 && f <= 32) chaseTo(F, O, 80, 240);
    },
    cancel: ['X'], cw: [39, 56],
  },

  // ================= chute → =================
  KF2: {
    name: 'Passo de Valsa', s: 8, a: 3, r: 16,
    anim: [[0, 'mrnFrock'], [4, { p: 'mrnWaltzW', turn: 0.5 }, 'o'], [8, { p: 'mrnWaltz', turn: 1, gh: 0.7 }, 'snap'], [11, { p: 'mrnWaltz', turn: 1.1 }], [18, { p: 'ready', turn: 2, gh: 0 }, 'o'], [27, { p: 'ready', turn: 2 }, 'sine']],
    vel: [[0, 0], [3, 700], [9, 300], [12, 0]],
    hits: [{ f: 8, n: 3, seg: MRN_HEEL_HIP, pad: 24, dmg: 54, stun: 22, bstun: 13, kb: [380, 0], akb: [380, -200], stop: 5, h: 'mid', fx: 'mrnSapato', sfx: 'mrnSapato' }],
    ev: [[8, 'mrnChute']],
  },
  // dois chutes avançando; o Lasca se encolhe em bola e o mestre o chuta de voleio: bate no rival, volta pelo fio, e o
  // segundo voleio sai mais forte
  KCF: {
    name: 'Bola ao Pé', s: 3, a: 32, r: 24, multi: true, mrnFin: true, mrnEnd: 'stand',
    anim: [
      [0, { p: 'mrnWaltz', turn: 0 }], [1, 'mrnKickW', 'o'], [3, { p: 'mrnKick', gh: 0.6 }, 'snap'], [6, 'mrnFrockW', 'o'], [10, { p: 'mrnFrock', gh: 0.7 }, 'snap'], [13, 'mrnVolleyW', 'o'], [15, { p: 'mrnVolley', gh: 0.9 }, 'snap'],
      [19, 'mrnVolley'], [24, 'mrnVolleyW', 'o'], [27, { p: 'mrnVolleyW', hip: [-12, -84], glow: 0.8 }, 'sine'], [29, { p: 'mrnVolley', gh: 1, glow: 1 }, 'snap'], [36, 'mrnVolley'], [46, 'mrnFrockEnd', 'o'], [59, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: MRN_LEG, pad: 26, dmg: 24, stun: 30, bstun: 10, kb: [40, 0], stop: 4, h: 'mid', fx: 'mrnSapato', sfx: 'mrnSapato' },
      { f: 10, n: 3, box: [0, -180, 180, 180], dmg: 26, stun: 32, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'mrnSapato', sfx: 'mrnSapato' },
      { f: 18, n: 3, dmg: 28, stun: 34, bstun: 10, kb: [0, 0], stop: 5, h: 'mid', fx: 'mrnTamanco', sfx: 'mrnTamanco', both: true, dp: 'mrnDBall', dj: ['hip', 'head'], dpad: 28 },
      { f: 31, n: 4, dmg: 80, stun: 36, bstun: 16, kb: [1000, -280], akb: [1000, -300], wb: true, stop: 10, h: 'mid', fx: 'mrnTamanco', sfx: 'mrnTamanco', big: 2, both: true, dp: 'mrnDBall', dj: ['hip', 'head'], dpad: 30 },
    ],
    noPush: [4, 30],
    ev: [[3, 'mrnChute'], [10, 'mrnChute'], [15, 'mrnVoleioFx'], [29, 'mrnVoleioFx']],
    script(M, F, O, f) {
      const P = mrnActor(M, F);
      if (f <= 2 && !F.connected) chaseTo(F, O, 84, 620);
      if (!P) return;
      const s = mrnSideOf(F, O), foot = [F.x + s * 46, F.y - 36], tgt = [O.x - s * (16 + MRN_CLEAR), -96];
      if (f <= 14) mrnPut(P, foot[0], 0, s, f >= 8 ? 'mrnDBall' : 'mrnDStand', 0.5);
      else if (f <= 18) { const u = (f - 14) / 4; mrnPut(P, lerp(foot[0], tgt[0], u), lerp(foot[1], tgt[1], u), s, 'mrnDBall'); }
      else if (f <= 28) { const u = Ease.o(Math.min(1, (f - 18) / 8)); mrnPut(P, lerp(tgt[0], foot[0], u), lerp(tgt[1], foot[1], u) - Math.sin(Math.PI * u) * 60, s, 'mrnDBall'); }
      else if (f <= 31) { const u = (f - 28) / 3; mrnPut(P, lerp(foot[0], tgt[0], u), lerp(foot[1], tgt[1], u), s, 'mrnDBall'); }
      else mrnPut(P, O.x - s * 70, 0, s, f >= 40 ? 'mrnDStand' : 'mrnDBall', 0.3);
      P.rot = f >= 14 && f <= 40 ? (f - 14) * 40 * s : 0;
      if (!mrnHeld(F, O)) return;
      mrnPin(M, F, O, f, 4, 30, 'hitMid');
      if (f >= 4 && f <= 12) { O.x = clamp(O.x + s * 2.4, -mrnLim(), mrnLim()); chaseTo(F, O, 86, 260); } else F.vx = 0;
    },
    cancel: ['X'], cw: [35, 54],
  },

  // ================= chute ↓ =================
  KD2: {
    name: 'Verniz Rasteiro', s: 7, a: 3, r: 16,
    anim: [[0, 'mrnSweep'], [3, { p: 'mrnSweepW', gh: 0.2 }, 'o'], [7, { p: 'mrnScoop', gh: 0.7 }, 'snap'], [10, 'mrnScoop'], [16, 'mrnSweepW', 'o'], [26, 'ready', 'sine']],
    vel: [[0, 0], [2, 340], [7, 60], [9, 0]],
    hits: [{ f: 7, n: 3, seg: MRN_LEG, pad: 24, dmg: 48, stun: 26, bstun: 12, kb: [80, -440], akb: [70, -420], kd: true, stop: 5, h: 'low', fx: 'mrnSapato', sfx: 'mrnSapato' }],
    ev: [[7, 'mrnRasteira']],
  },
  // o chute baixo derruba; o mestre pisa a ponta do fio e ele vira corda de circo a um palmo do chão, só durante a cena:
  // o rival quica nela, o boneco vem andando sobre o fio de braços abertos e o derruba com um chute; o calcanhar fecha
  KCD: {
    name: 'Corda Bamba', s: 3, a: 36, r: 24, multi: true, mrnFin: true, mrnEnd: 'stand',
    anim: [
      [0, 'mrnScoop'], [1, 'mrnSweepW', 'o'], [3, { p: 'mrnSweep', gh: 0.6 }, 'snap'], [7, 'mrnRopeStep', 'o'], [10, { p: 'mrnRopeStep', hip: [-4, -80], fF: [30, -2] }, 'snap'], [24, { p: 'mrnRopeStep', hF: [50, -36] }, 'sine'],
      [28, 'mrnKneeW', 'o'], [32, { p: 'mrnAxeW', gh: 0.6 }, 'o'], [35, { p: 'mrnAxe', gh: 1 }, 'snap'], [42, 'mrnAxe'], [50, 'mrnKickEnd', 'o'], [63, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, box: [0, -90, 190, 90], dmg: 24, stun: 32, bstun: 10, kb: [0, 0], akb: [0, -100], stop: 4, h: 'low', fx: 'mrnSapato', sfx: 'mrnSapato' },
      { f: 10, n: 3, box: [0, -110, 260, 110], dmg: 16, stun: 32, bstun: 9, kb: [0, 0], akb: [0, -10], stop: 4, h: 'low', fx: 'mrnFio', sfx: 'mrnDedilha' },
      { f: 26, n: 3, dmg: 30, stun: 34, bstun: 10, kb: [0, 0], akb: [0, -10], stop: 5, h: 'mid', fx: 'mrnToc', sfx: 'mrnToc', dp: 'mrnDClog', dj: ['fF'], dpad: 28 },
      { f: 35, n: 4, box: [0, -220, 170, 220], dmg: 74, stun: 36, bstun: 16, kb: [80, 1000], akb: [80, 1100], gb: true, kd: true, stop: 10, h: 'high', fx: 'mrnSapato', sfx: 'mrnTamanco', big: 2 },
    ],
    noPush: [4, 34],
    ev: [[3, 'mrnRasteira'], [8, 'mrnCordaFx'], [10, 'mrnCordaQuica'], [35, 'mrnPoeira']],
    script(M, F, O, f) {
      const P = mrnActor(M, F);
      if (f <= 2 && !F.connected) chaseTo(F, O, 84, 620);
      if (!P) return;
      const s = mrnSideOf(F, O), held = mrnHeld(F, O);
      // o boneco: fica junto do mestre, sobe na corda e vem andando de braços abertos até o rival
      if (f <= 11) mrnPut(P, F.x + s * 30, 0, s, 'mrnDStand', 0.4);
      else if (f <= 24) mrnPut(P, lerp(F.x + s * 30, O.x - s * (38 + MRN_CLEAR), (f - 11) / 13), -40 - Math.abs(Math.sin(f * 0.8)) * 5, s, mrnStepPose(f));
      else if (f <= 30) mrnPut(P, O.x - s * (38 + MRN_CLEAR), -40, s, f >= 25 ? 'mrnDClog' : 'mrnDWind');
      else mrnPut(P, P.x, 0, s, 'mrnDStand', 0.4);
      if (!held) return;
      // derrubado, quica na corda e fica deitado nela até o chute
      if (f >= 4 && f <= 9) mrnHoldAt(O, O.x, -24, 0.4, 'airHit');
      else if (f >= 10 && f <= 34) mrnHoldAt(O, O.x, -46 - Math.max(0, Math.sin((f - 10) / 8 * Math.PI)) * (f < 18 ? 60 : 0), 0.5, 'airHit');
      if (f >= 27 && f <= 33) chaseTo(F, O, 64, 420); else if (f > 3) F.vx = 0;
    },
    cancel: ['X'], cw: [39, 58],
  },

  // ================= chute ↑ =================
  KU2: {
    name: 'Salão Alto', s: 7, a: 3, r: 18, landEnds: true, landLag: 8,
    anim: [[0, 'mrnKneeTop'], [2, { p: 'mrnTuck', gh: 0.3 }, 'o'], [7, { p: 'mrnHighKick', gh: 0.8 }, 'snap'], [10, { p: 'mrnHighKick', gh: 0.3 }], [18, 'mrnFall', 'o'], [28, 'mrnFall']],
    script(M, F, O, f) { if (f === 2) leapAfter(F, O, -1100, 260); },
    hits: [{ f: 7, n: 3, seg: MRN_LEG, pad: 26, dmg: 50, stun: 30, kb: [60, -760], akb: [60, -820], stop: 5, h: 'high', fx: 'mrnSapato', sfx: 'mrnSapato' }],
    ev: [[2, 'mrnSalto']],
  },
  // joelho que lança; o mestre joga a cruzeta para o alto, ela engata no ar como barra de trapézio e ele balança
  // pendurado por uma mão: chute na ida, chute na volta, e o boneco, pendurado no pé dele, dá o terceiro
  KCU: {
    name: 'Trapézio de Cruzeta', s: 3, a: 30, r: 24, multi: true, mrnFin: true, mrnEnd: 'hand', landEnds: true, landLag: 16,
    anim: [
      [0, 'mrnHighKick'], [1, 'mrnKneeW', 'o'], [3, { p: 'mrnKnee', gh: 0.7 }, 'snap'], [6, { p: 'mrnBar', gh: 0.4 }, 'o'], [9, 'mrnBarBack', 'sine'], [12, { p: 'mrnBarKick', gh: 0.9 }, 'snap'], [16, 'mrnBarBack', 'io'],
      [20, { p: 'mrnBarKick', gh: 0.9 }, 'snap'], [23, 'mrnBarBack', 'io'], [28, { p: 'mrnBarKick', gh: 1, glow: 1 }, 'snap'], [34, 'mrnBarKick'], [42, 'mrnFall', 'sine'], [57, 'mrnFall'],
    ],
    hits: [
      { f: 3, n: 3, seg: MRN_LEG_HIP, pad: 28, dmg: 24, stun: 30, kb: [20, -300], akb: [20, -300], stop: 4, h: 'mid', fx: 'mrnSapato', sfx: 'mrnSapato' },
      { f: 12, n: 3, box: [-10, -160, 170, 240], dmg: 26, stun: 30, kb: [0, 0], akb: [0, -10], stop: 4, h: 'mid', fx: 'mrnSapato', sfx: 'mrnSapato' },
      { f: 20, n: 3, box: [-10, -160, 170, 240], dmg: 28, stun: 32, kb: [0, 0], akb: [0, -10], stop: 4, h: 'mid', fx: 'mrnSapato', sfx: 'mrnSapato' },
      { f: 28, n: 4, dmg: 70, stun: 36, kb: [120, 980], akb: [120, 1100], gb: true, stop: 10, h: 'high', fx: 'mrnTamanco', sfx: 'mrnTamanco', big: 2, both: true, dp: 'mrnDStomp', dj: ['fF', 'fB'], dpad: 30 },
    ],
    ev: [[3, 'mrnChute'], [5, 'mrnTrapezioFx'], [12, 'mrnChute'], [20, 'mrnChute'], [28, 'mrnSalto']],
    script(M, F, O, f) {
      const P = mrnActor(M, F);
      if (!P) return;
      const s = mrnSideOf(F, O), held = mrnHeld(F, O);
      if (f === 4) { F.mrnPx0 = F.x; F.mrnPy0 = F.y; }
      if (f >= 4 && f <= 30) {
        // sobe até a barra e balança nela: um pêndulo curto em volta do ponto onde a cruzeta engatou
        const up = Ease.o(Math.min(1, (f - 3) / 6)), sw = f < 9 ? 0 : Math.sin((f - 9) / 8 * Math.PI) * 46;
        mrnGoTo(F, F.mrnPx0 + s * sw, lerp(F.mrnPy0, -190, up) + Math.abs(sw) * 0.25);
        if (held) mrnHoldAt(O, F.mrnPx0 + s * 84, -236, 0.5, 'airHit');
      }
      // o boneco pendurado no pé de trás dele; no terceiro balanço é ele que chuta
      if (f <= 24) mrnPut(P, F.x - s * 20, Math.min(0, F.y + 20), s, 'mrnDHang', 0.5);
      else if (f <= 31) mrnPut(P, O.x - s * (34 + MRN_CLEAR), O.y - 6, s, 'mrnDStomp', 0.6);
      else mrnPut(P, P.x, Math.min(0, P.y + 30), s, 'mrnDStar');
    },
    cancel: ['X'], cw: [32, 50],
  },

  // ================= chute ← =================
  KB2: {
    name: 'Volta de Cauda', s: 8, a: 3, r: 18,
    anim: [[0, { p: 'ready', turn: 2 }], [3, { p: 'mrnHeelW', turn: 2.5 }, 'i2'], [8, { p: 'mrnHeel', turn: 3, gh: 0.7 }, 'snap'], [11, { p: 'mrnHeel', turn: 3.1, gh: 0.3 }], [19, { p: 'ready', turn: 4, gh: 0 }, 'o'], [29, { p: 'ready', turn: 4 }]],
    vel: [[0, 0], [3, 620], [8, 120], [10, 0]],
    hits: [{ f: 8, n: 3, seg: MRN_HEEL_HIP, pad: 26, dmg: 54, stun: 24, bstun: 15, kb: [0, 0], pullTo: 86, stop: 5, h: 'mid', fx: 'mrnSapato', sfx: 'mrnSapato' }],
    ev: [[8, 'mrnChute']],
  },
  // calcanhar de costas; ele passa para o outro lado, se curva fundo e tira a cartola: a aba pega o queixo; de dentro da
  // cartola o Lasca salta de cabeça e volta para dentro antes de ela ser recolocada
  KCB: {
    name: 'Reverência', s: 3, a: 28, r: 24, multi: true, mrnFin: true, mrnEnd: 'hand',
    anim: [
      [0, { p: 'ready', turn: 0 }], [1, { p: 'mrnHeelW', turn: 0.5 }, 'o'], [3, { p: 'mrnHeel', turn: 1, gh: 0.7 }, 'snap'], [6, { p: 'mrnSwap', turn: 1.5, gh: 0.6 }, 'o'], [10, { p: 'mrnHatOff', turn: 2, gh: 0.3 }, 'o'],
      [12, { p: 'mrnHatBow', turn: 2, gh: 0.6 }, 'snap'], [18, { p: 'mrnHatBowIn', turn: 2 }, 'sine'], [20, { p: 'mrnHatBow', turn: 2, gh: 0.5 }, 'snap'], [24, { p: 'mrnHatBowIn', turn: 2 }, 'o'],
      [26, { p: 'mrnHatBow', turn: 2, gh: 0.9, glow: 1 }, 'snap'], [34, { p: 'mrnHatBowIn', turn: 2 }, 'sine'], [44, { p: 'mrnHatOff', turn: 2 }, 'o'], [55, { p: 'ready', turn: 2 }, 'sine'],
    ],
    hits: [
      { f: 3, n: 3, box: [-10, -160, 150, 160], dmg: 24, stun: 32, bstun: 12, kb: [0, 0], stop: 4, h: 'mid', fx: 'mrnSapato', sfx: 'mrnSapato' },
      { f: 12, n: 3, box: [0, -200, 140, 150], dmg: 28, stun: 34, bstun: 10, kb: [0, 0], akb: [0, -10], stop: 5, h: 'high', fx: 'mrnToc', sfx: 'mrnCartola' },
      { f: 20, n: 3, dmg: 24, stun: 34, bstun: 10, kb: [0, 0], akb: [0, -10], stop: 4, h: 'high', fx: 'mrnToc', sfx: 'mrnToc', both: true, dp: 'mrnDDive', dj: ['head'], dpad: 28 },
      { f: 26, n: 4, dmg: 66, stun: 36, bstun: 16, kb: [900, -300], akb: [900, -320], wb: true, stop: 10, h: 'mid', fx: 'mrnTamanco', sfx: 'mrnTamanco', big: 2, both: true, dp: 'mrnDDive', dj: ['head'], dpad: 30 },
    ],
    noPush: [4, 26],
    ev: [[3, 'mrnChute'], [12, 'mrnCartolaFx'], [19, 'mrnSaiDaCartola'], [25, 'mrnSaiDaCartola']],
    script(M, F, O, f) {
      const P = mrnActor(M, F);
      if (f <= 2 && !F.connected) chaseTo(F, O, 80, 560);
      if (!P) return;
      const held = mrnHeld(F, O);
      if (held) { mrnPin(M, F, O, f, 4, 25, 'hitMid'); mrnThrough(M, F, O, f, 5, 10, 78); }
      if (f === 11) F.face = mrnLado(O.x, F.x, F.face);
      if (f >= 11) F.vx = 0;
      // a cartola fica na mão de trás, à frente do corpo curvado; o boneco mora dentro dela e sai duas vezes
      const hat = [F.x + F.face * 50, F.y - 86], out = [O.x - F.face * (20 + MRN_CLEAR), -128];
      const jump = (f >= 19 && f <= 21) || (f >= 25 && f <= 28);
      if (jump) { mrnPut(P, out[0], out[1], F.face, 'mrnDDive', 0.75); P.hide = 0; }
      else { mrnPut(P, hat[0], hat[1], F.face, 'mrnDBall', f <= 12 ? 0.45 : 0.7); P.hide = f >= 13 && Math.hypot(P.x - hat[0], P.y - hat[1]) < 24 ? 1 : 0; }
    },
    cancel: ['X'], cw: [30, 50],
  },
});

// ---------- fecho ----------
// as caixas dos acertos do boneco saem da pose do golpe dele (o que se vê é o que acerta)
for (const id in MOVES.puppeteer) for (const h of MOVES.puppeteer[id].hits || []) if (h.dp) h.dbox = mrnDollBox(h.dp, h.dj || ['hF'], h.dpad || 20);

// o kit inteiro está pronto: só agora o Mestre das Marionetes entra no elenco compilado (buildRoster)
CHAR_DEFS.puppeteer = MRN_DEF;
