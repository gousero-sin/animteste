// Pulsara, a Estrela Giratória — etapas 2 e os combos fluidos de cada direção. Todos giram; a diferença está em QUAL EIXO
// gira, e o último golpe de cada um vale 1 de Giro (`giro`).
// Leve: → Diagonal (chaînés cruzando o palco, um toque por volta, e o jeté); ↓ Compasso (uma perna de eixo, a outra risca o
// chão duas vezes e a mão crava); ↑ Hélice (sobe girando com o oponente no braço e solta para baixo); ← Troca de Polo (gira
// por baixo do braço dele, sai nas costas e puxa: ele gira como pião).
// Chute: parado Trinta e Dois (fouettés, cada um mais rápido); → Grand Jeté (empurra, dois passos e o espacate no ar); ↓
// Pião Deitado (gira deitada de lado, as pernas como pás); ↑ Eixo Inclinado (de cabeça para baixo no ar, as pernas em
// hélice, e crava); ← Pas de Deux (pega a mão dele, os dois giram em torno do centro comum e ela o solta do outro lado).
'use strict';

Object.assign(CHAR_DEFS.pulsar.poses, plsPoses({
  // ---------- etapas 2 ----------
  plsChasse2W: { hip: [-6, -76], ln: 2, hd: 4, hF: [30, -10], hB: [6, -6], fF: [34, 0], fB: [-40, 0] },
  plsChasse2: { hip: [24, -76], ln: 24, hd: -6, hF: [-40, -10], hB: [62, -18], fF: [64, 0], fB: [-36, -8], glow: 0.5 },
  plsToe2: { hip: [2, -66], ln: 4, hd: 4, hF: [36, -30], hB: [-46, -24], fF: [-20, 0], fB: [94, -8], glow: 0.3 },
  plsCrown2: { hip: [0, -94], ln: -10, hd: -16, hF: [30, -60], hB: [20, -60], fF: [20, -30], fB: [-10, -20], glow: 0.6 },
  plsRibbonPullW: { hip: [-4, -86], ln: 6, hd: 0, hF: [10, -40], hB: [-30, -10], fF: [24, 0], fB: [-26, 0], aux: 2 },
  plsRibbonPull: { hip: [-10, -84], ln: -8, hd: 6, hF: [60, -20], hB: [-30, -10], fF: [24, 0], fB: [-30, 0], aux: 3, glow: 0.6 },
  plsReel: { hip: [-16, -80], ln: -14, hd: 8, hF: [24, -16], hB: [-30, 10], fF: [20, 0], fB: [-40, 0], aux: 3, glow: 0.3 },
  plsFouet2: { hip: [2, -88], ln: -14, hd: 6, hF: [40, -40], hB: [-50, -14], fF: [-8, 0], fB: [88, -80], glow: 0.4 },
  plsScissor2: { hip: [8, -98], ln: -18, hd: 8, hF: [36, -44], hB: [-44, -30], fF: [92, -72], fB: [-30, -30], glow: 0.5 },
  plsScoopW: { hip: [-6, -62], ln: 18, hd: 6, hF: [34, -6], hB: [-30, -4], fF: [30, 0], fB: [-40, 0] },
  plsScoop: { hip: [2, -72], ln: -14, hd: 6, hF: [30, -30], hB: [-40, -20], fF: [90, -34], fB: [-24, 0], glow: 0.4 },
  plsAirPasse: { hip: [0, -92], ln: -22, hd: -10, hF: [30, -50], hB: [-40, -40], fF: [62, -84], fB: [-8, -20], glow: 0.4 },
  plsHookKick: { hip: [6, -88], ln: 24, hd: 10, hF: [30, -40], hB: [-20, -48], fF: [10, 0], fB: [-96, -70], glow: 0.4 },

  // ---------- leve →: Diagonal ----------
  plsChaine: { hip: [8, -90], ln: 2, hd: -6, hF: [58, -24], hB: [-56, -22], fF: [10, 0], fB: [-6, -2], aux: 2, glow: 0.5 },
  // ---------- leve ↓: Compasso ----------
  plsCompassOn: { hip: [-2, -54], ln: 18, hd: -2, hF: [46, -10], hB: [-46, -10], fF: [-6, 0], fB: [-96, -4], glow: 0.4 },
  plsCompassLow: { hip: [0, -48], ln: 22, hd: -4, hF: [50, 0], hB: [-48, -6], fF: [-4, 0], fB: [-100, -2], glow: 0.7 },
  plsStabW: { hip: [-4, -92], ln: -10, hd: -10, hF: [20, -62], hB: [-40, -20], fF: [10, 0], fB: [-20, 0], aux: 1, glow: 0.8 },
  plsStab: { hip: [16, -50], ln: 44, hd: 12, hF: [60, 40], hB: [-36, -20], fF: [52, 0], fB: [-44, 0], aux: 1, glow: 1 },
  // ---------- leve ↑: Hélice ----------
  plsHelixUp: { hip: [0, -92], ln: -6, hd: -12, hF: [50, -40], hB: [-40, -30], fF: [10, -20], fB: [-10, -36], aux: 3, glow: 0.6 },
  plsHelixThrow: { hip: [0, -88], ln: 30, hd: 12, hF: [50, 40], hB: [-40, -20], fF: [20, -30], fB: [-14, -14], aux: 2, glow: 1 },
  // ---------- leve ←: Troca de Polo ----------
  plsDuck: { hip: [0, -54], ln: 34, hd: 4, hF: [50, -50], hB: [-36, 10], fF: [30, 0], fB: [-36, 0], aux: 3, glow: 0.4 },
  plsPoleSpin: { hip: [0, -88], ln: -10, hd: -6, hF: [56, -30], hB: [-50, -30], fF: [6, 0], fB: [-4, -10], aux: 3, glow: 0.8 },
  plsPoleYank: { hip: [-16, -80], ln: -20, hd: 10, hF: [40, -24], hB: [30, -20], fF: [24, 0], fB: [-44, 0], aux: 3, glow: 1 },
  // ---------- chute: Trinta e Dois ----------
  plsFouetPasse: { hip: [0, -90], ln: 0, hd: -4, hF: [26, -6], hB: [-30, -4], fF: [30, -52], fB: [-4, 0], aux: 2 },
  plsFouetPasseC: { hip: [0, -92], ln: 0, hd: -4, hF: [12, 4], hB: [14, 0], fF: [30, -52], fB: [-4, 0], aux: 1 },
  plsFouetOpen: { hip: [0, -90], ln: -10, hd: 4, hF: [50, -30], hB: [-54, -26], fF: [88, -70], fB: [-6, 0], glow: 0.5 },
  // ---------- chute →: Grand Jeté ----------
  plsPushKick: { hip: [4, -88], ln: -24, hd: 10, hF: [30, -40], hB: [-40, -20], fF: [92, -58], fB: [-14, 0], glow: 0.4 },
  plsRunStep: { hip: [14, -86], ln: 18, hd: -8, hF: [-30, -16], hB: [50, -20], fF: [40, 0], fB: [-40, -16], glow: 0.3 },
  plsGrandJete: { hip: [0, -104], ln: 4, hd: -10, hF: [56, -44], hB: [-54, -40], fF: [86, -76], fB: [-84, -82], glow: 1 },
  // ---------- chute ↓: Pião Deitado ----------
  plsSideLie: { hip: [0, -30], ln: 72, hd: 14, hF: [16, 52], hB: [-10, 54], fF: [84, -40], fB: [-76, -36], glow: 0.6 },
  plsSideLieB: { hip: [0, -30], ln: 72, hd: 14, hF: [16, 52], hB: [-10, 54], fF: [-70, -50], fB: [80, -30], glow: 0.6 },
  plsFlareUp: { hip: [4, -60], ln: 30, hd: 6, hF: [36, 30], hB: [-20, 34], fF: [88, -60], fB: [-40, 0], glow: 1 },
  // ---------- chute ↑: Eixo Inclinado ----------
  plsInvert: { hip: [0, -90], ln: 0, hd: 0, hF: [40, 40], hB: [-40, 40], fF: [60, -170], fB: [-50, -170], glow: 0.6 },
  plsInvertCut: { hip: [0, -90], ln: 0, hd: 0, hF: [30, 44], hB: [-36, 40], fF: [86, -120], fB: [-30, -176], glow: 0.9 },
  plsAxeDrop: { hip: [0, -88], ln: 26, hd: 10, hF: [40, -40], hB: [-40, -30], fF: [70, 10], fB: [-20, -40], glow: 1 },
  // ---------- chute ←: Pas de Deux ----------
  plsHandHold: { hip: [6, -88], ln: 4, hd: -6, hF: [60, -20], hB: [-52, -30], fF: [10, 0], fB: [-8, -4], aux: 3, glow: 0.5 },
  plsPairSpin: { hip: [0, -92], ln: -12, hd: -10, hF: [62, -16], hB: [-40, -50], fF: [6, 0], fB: [-20, -40], aux: 3, glow: 0.8 },
  plsRelease: { hip: [16, -84], ln: 20, hd: -10, hF: [62, -10], hB: [-54, -30], fF: [50, 0], fB: [-40, -20], aux: 2, glow: 1 },
}));

// troca de lado por baixo do braço: desliza rente até `gap` do outro lado; vira para ele no meio do caminho
function plsSwap(M, F, O, f, f0, n, gap, h) {
  if (f === f0) {
    const side = O.x >= F.x ? 1 : -1, lim = plsLim();
    let x1 = O.x + side * gap;
    if (Math.abs(x1) > lim - 4) x1 = O.x - side * gap;
    F.plsArc = { x0: F.x, x1, flipped: false };
  }
  const V = F.plsArc;
  if (!V || f < f0 || f >= f0 + n) return;
  const u = (f - f0 + 1) / n;
  const tx = lerp(V.x0, V.x1, Ease.sine(u)), ty = -Math.sin(u * Math.PI) * h;
  F.vx = (tx - F.x) / DT; F.vy = (ty - F.y) / DT;
  if (!V.flipped && u >= 0.5) { V.flipped = true; F.face = sgn(O.x - V.x1) || F.face; }
  if (f === f0 + n - 1) { F.plsArc = null; F.vy = 0; F.vx = 0; }
}
// pas de deux: os dois giram em volta do centro comum (uma volta e meia) e trocam de lado
function plsPair(M, F, O, f, f0, f1) {
  if (!(F.hitMask & 1) || O.hp <= 0) return;
  if (f === f0) {
    const r = clamp(Math.abs(O.x - F.x) / 2, 48, 66), lim = plsLim() - r;
    F.plsPairS = { c: clamp((F.x + O.x) / 2, -lim, lim), r, s: O.x >= F.x ? 1 : -1 };
  }
  const Q = F.plsPairS;
  if (!Q || f < f0 || f > f1 || !PLS_HELD_ST.has(O.st)) return;
  const th = Math.PI * 3 * Ease.io((f - f0) / (f1 - f0)), c = Math.cos(th);
  F.x = Q.c - Q.s * Q.r * c; O.x = Q.c + Q.s * Q.r * c;
  F.vx = 0; O.vx = 0; O.noPush = 1;
  if (Math.abs(c) > 0.25) F.face = sgn(O.x - F.x) || F.face;
  O.stunT = Math.max(O.stunT, O.sf + 8);
  if (O.anim !== 'plsTwirl') playAnim(O, 'plsTwirl');
  if (f === f1) { O.noPush = 0; F.face = sgn(O.x - F.x) || F.face; }
}
// o oponente fica parado girando como pião (Troca de Polo, Trinta e Dois)
function plsPin(M, F, O, f, f0, f1, anim) {
  if (f < f0 || f > f1 || !(F.hitMask & 1) || O.st !== 'hitstun' || O.hp <= 0) return;
  O.vx = 0; O.stunT = Math.max(O.stunT, O.sf + 8);
  if (anim && O.anim !== anim) playAnim(O, anim);
}

Object.assign(MOVES.pulsar, {
  // ---------- leve → ----------
  LF2: {
    name: 'Segundo Chassé', s: 6, a: 3, r: 15,
    anim: [[0, 'plsChasse'], [2, { p: 'plsChasse2W', gh: 0.3 }, 'o'], [6, { p: 'plsChasse2', gh: 0.8 }, 'snap'], [9, { p: 'plsChasse2', gh: 0.3 }], [16, { p: 'plsChasseEnd', gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 620], [7, 250], [10, 0]],
    hits: [{ f: 6, n: 3, seg: PLS_BACK, pad: 19, dmg: 28, stun: 21, bstun: 11, kb: [200, 0], stop: 4, h: 'mid', fx: 'plsTap', sfx: 'plsSnap' }],
    ev: [[2, 'plsSlideFx']],
  },
  // diagonal: chaînés cruzando o palco, um toque por volta, e fecha no jeté
  LCF: {
    name: 'Diagonal', s: 3, a: 33, r: 24, multi: true, landEnds: true, landLag: 8,
    anim: [
      [0, 'plsChasse2'], [1, { p: 'plsChasseW', turn: 0 }, 'o'], [3, { p: 'plsChaine', turn: 0, gh: 0.7 }, 'snap'], [7, { p: 'plsClosed', turn: 1, gh: 0.4 }, 'l'],
      [10, { p: 'plsChaine', turn: 2, gh: 0.7 }, 'l'], [14, { p: 'plsClosed', turn: 3, gh: 0.4 }, 'l'], [17, { p: 'plsChaine', turn: 4, gh: 0.7 }, 'l'],
      [21, { p: 'plsClosed', turn: 5, gh: 0.4 }, 'l'], [24, { p: 'plsChaine', turn: 6, gh: 0.7 }, 'l'], [28, { p: 'plsJeteW', turn: 6, gh: 0.2 }, 'o'],
      [31, { p: 'plsJeteW', turn: 6, hip: [-12, -60] }], [33, { p: 'plsGrandJete', turn: 6, gh: 1 }, 'snap'], [40, { p: 'plsGrandJete', turn: 6, gh: 0.4 }], [48, { p: 'plsFall', turn: 6, gh: 0 }, 'o'], [60, { p: 'plsFall', turn: 6 }, 'sine'],
    ],
    vel: [[0, 0], [1, 300], [27, 300], [28, 0], [31, 0], [32, 560], [40, 260], [46, 0]],
    impulse: [[32, -560]],
    hits: [
      { f: 3, n: 3, box: [0, -170, 118, 150], dmg: 14, stun: 26, bstun: 9, kb: [40, 0], stop: 3, h: 'mid', fx: 'plsTap', sfx: 'plsSnap' },
      { f: 10, n: 3, box: [0, -170, 118, 150], dmg: 14, stun: 26, bstun: 9, kb: [40, 0], stop: 3, h: 'mid', fx: 'plsTap', sfx: 'plsSnap' },
      { f: 17, n: 3, box: [0, -170, 118, 150], dmg: 16, stun: 26, bstun: 9, kb: [40, 0], stop: 3, h: 'mid', fx: 'plsTap', sfx: 'plsSnap' },
      { f: 24, n: 3, box: [0, -170, 118, 150], dmg: 16, stun: 28, bstun: 10, kb: [40, 0], stop: 3, h: 'mid', fx: 'plsSpin', sfx: 'plsSnap' },
      { f: 33, n: 4, box: [-10, -230, 160, 220], dmg: 54, stun: 36, bstun: 16, kb: [1050, -280], akb: [1050, -300], wb: true, stop: 10, h: 'mid', fx: 'plsHuge', sfx: 'plsBell', big: 2, giro: 1 },
    ],
    ev: [[1, 'plsSpinFx'], [10, 'plsSpinFx'], [17, 'plsSpinFx'], [28, 'plsLeapFx'], [33, 'plsRibbonLash']],
    script(M, F, O, f) { plsHold(M, F, O, f, 4, 30, { joint: 'hip', dx: 82, k: 0.55, ground: true, anim: 'hitMid' }); },
    cancel: ['X'], cw: [34, 50],
  },

  // ---------- leve ↓ ----------
  LD2: {
    name: 'Outra Ponta', s: 5, a: 3, r: 15,
    anim: [[0, 'plsToe'], [2, { p: 'plsToeW', gh: 0.3 }, 'o'], [5, { p: 'plsToe2', gh: 0.8 }, 'snap'], [8, { p: 'plsToe2', gh: 0.3 }], [15, { p: 'plsToeW', gh: 0 }, 'o'], [23, 'ready', 'sine']],
    vel: [[0, 0], [2, 260], [6, 0]],
    hits: [{ f: 5, n: 3, seg: PLS_HEEL, pad: 19, dmg: 26, stun: 21, bstun: 11, kb: [140, 0], stop: 4, h: 'low', fx: 'plsTap', sfx: 'plsSnap' }],
    ev: [[5, 'plsFloorArc']],
  },
  // compasso: uma perna de eixo, a outra risca um círculo inteiro no chão duas vezes; a mão crava
  LCD: {
    name: 'Compasso', s: 3, a: 31, r: 26, multi: true,
    anim: [
      [0, 'plsToe2'], [1, { p: 'plsSweepW', turn: 0 }, 'o'], [3, { p: 'plsCompassOn', turn: 1, gh: 0.7 }, 'o'], [7, { p: 'plsCompassLow', turn: 2, gh: 0.6 }, 'l'],
      [11, { p: 'plsCompassOn', turn: 3, gh: 0.7 }, 'l'], [15, { p: 'plsCompassLow', turn: 4, gh: 0.6 }, 'l'], [19, { p: 'plsCompassOn', turn: 5, gh: 0.7 }, 'l'],
      [23, { p: 'plsCompassLow', turn: 6, gh: 0.3 }, 'o'], [27, { p: 'plsStabW', turn: 6, gh: 0.4 }, 'o'], [31, { p: 'plsStabW', turn: 6, hip: [-4, -96] }], [33, { p: 'plsStab', turn: 6, gh: 1 }, 'snap'],
      [39, { p: 'plsStab', turn: 6 }], [49, { p: 'plsPlie', turn: 6, gh: 0 }, 'o'], [60, { p: 'ready', turn: 6 }, 'sine'],
    ],
    vel: [[0, 0], [1, 240], [5, 40], [8, 0]],
    hits: [
      { f: 3, n: 4, box: [-60, -100, 200, 100], dmg: 16, stun: 28, bstun: 9, kb: [20, 0], stop: 3, h: 'low', fx: 'plsKick', sfx: 'plsSweep' },
      { f: 11, n: 3, box: [-100, -100, 220, 100], dmg: 18, stun: 28, bstun: 9, kb: [10, 0], stop: 3, h: 'low', fx: 'plsKick', sfx: 'plsSweep' },
      { f: 19, n: 3, box: [-100, -100, 220, 100], dmg: 20, stun: 30, bstun: 10, kb: [10, 0], stop: 4, h: 'low', fx: 'plsKick', sfx: 'plsSweep' },
      { f: 33, n: 4, box: [10, -190, 170, 190], dmg: 60, stun: 36, bstun: 16, kb: [80, 950], akb: [80, 1050], kd: true, gb: true, stop: 10, h: 'mid', fx: 'plsHuge', sfx: 'plsBell', big: 2, giro: 1 },
    ],
    ev: [[3, 'plsCompassFx'], [11, 'plsCompassFx'], [27, 'plsCloseFx'], [33, 'plsStabFx']],
    script(M, F, O, f) {
      if (f <= 6 && !(F.hitMask & 1)) chaseTo(F, O, 74, 720);
      plsPin(M, F, O, f, 4, 32, 'hitLow');
      if (f >= 4 && f <= 32 && (F.hitMask & 1) && O.st === 'hitstun') O.x = lerp(O.x, clamp(F.x + F.face * 84, -plsLim(), plsLim()), 0.3);
    },
    cancel: ['X'], cw: [34, 52],
  },

  // ---------- leve ↑ ----------
  LU2: {
    name: 'Coroa Dupla', s: 7, a: 4, r: 19, landEnds: true, landLag: 6,
    anim: [[0, 'plsCrownTop'], [2, { p: 'plsPlie', gh: 0.2 }, 'o'], [4, { p: 'plsTuck', gh: 0.6 }, 'o'], [7, { p: 'plsCrown2', gh: 0.8 }, 'snap'], [11, { p: 'plsCrown2', gh: 0.3 }], [20, { p: 'plsFall', gh: 0 }, 'sine'], [30, 'plsFall']],
    script(M, F, O, f) {
      if (f === 3) leapAfter(F, O, -780, 420);
      if (f >= 3 && f <= 10) chaseTo(F, O, 64, 520);
    },
    hits: [{ f: 7, n: 4, seg: PLS_ARMS, pad: 24, dmg: 28, stun: 26, bstun: 12, kb: [60, -760], akb: [50, -780], stop: 4, h: 'mid', fx: 'plsUp', sfx: 'plsSnap' }],
    ev: [[3, 'plsLeapFx']],
  },
  // hélice: sobe girando no eixo vertical com o oponente no braço, três acertos, e solta para baixo
  LCU: {
    name: 'Hélice', s: 3, a: 24, r: 24, multi: true, landEnds: true, landLag: 10,
    anim: [
      [0, 'plsCrown2'], [1, { p: 'plsHelixUp', turn: 0 }, 'o'], [3, { p: 'plsHelixUp', turn: 0, gh: 0.7 }, 'snap'], [6, { p: 'plsClosed', turn: 1 }, 'l'],
      [9, { p: 'plsHelixUp', turn: 2, gh: 0.7 }, 'l'], [12, { p: 'plsClosed', turn: 3 }, 'l'], [15, { p: 'plsHelixUp', turn: 4, gh: 0.7 }, 'l'], [19, { p: 'plsClosed', turn: 5 }, 'l'],
      [22, { p: 'plsHelixUp', turn: 6, gh: 0.3 }, 'o'], [25, { p: 'plsStabW', turn: 6 }, 'o'], [27, { p: 'plsHelixThrow', turn: 6, gh: 1 }, 'snap'], [33, { p: 'plsHelixThrow', turn: 6 }], [41, { p: 'plsFall', turn: 6, gh: 0 }, 'o'], [51, { p: 'plsFall', turn: 6 }, 'sine'],
    ],
    impulse: [[1, -680, 30], [9, -420, 10], [15, -360, 10], [21, -200, 0], [28, 1000, 0]],
    hits: [
      { f: 3, n: 3, box: [-10, -200, 140, 190], dmg: 18, stun: 28, kb: [30, -500], akb: [30, -500], stop: 3, h: 'mid', fx: 'plsUp', sfx: 'plsSpinUp' },
      { f: 9, n: 2, box: [-10, -200, 140, 190], dmg: 18, stun: 28, kb: [30, -480], akb: [30, -480], stop: 3, h: 'mid', fx: 'plsSpin', sfx: 'plsSnap' },
      { f: 15, n: 2, box: [-10, -200, 140, 190], dmg: 20, stun: 28, kb: [30, -460], akb: [30, -460], stop: 3, h: 'mid', fx: 'plsSpin', sfx: 'plsSnap' },
      { f: 27, n: 4, box: [-10, -220, 170, 260], dmg: 60, stun: 40, kb: [140, 1150], akb: [140, 1150], gb: true, stop: 10, h: 'high', fx: 'plsHuge', sfx: 'plsBell', big: 2, giro: 1 },
    ],
    ev: [[1, 'plsSpinFx'], [9, 'plsSpinFx'], [15, 'plsSpinFx'], [27, 'plsHelixDrop']],
    script(M, F, O, f) { plsHold(M, F, O, f, 4, 26, { joint: 'hF', dy: 40, dx: 26, k: 0.45, anim: 'plsHelix' }); },
    cancel: ['X'], cw: [28, 42],
  },

  // ---------- leve ← ----------
  LB2: {
    name: 'Fita que Puxa', s: 8, a: 4, r: 17,
    anim: [[0, 'plsDrift'], [3, { p: 'plsRibbonPullW', gh: 0.2 }, 'o'], [8, { p: 'plsRibbonPull', gh: 0.8 }, 'snap'], [11, { p: 'plsRibbonPull', gh: 0.3 }], [16, { p: 'plsReel', gh: 0.5 }, 'o'], [29, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [3, 420], [8, 140], [10, 0], [14, -120], [18, 0]],
    hits: [{ f: 8, n: 4, seg: PLS_ARM, pad: 26, dmg: 28, stun: 26, bstun: 12, kb: [0, 0], pullTo: 84, stop: 4, h: 'mid', fx: 'plsTap', sfx: 'plsRibbon' }],
    ev: [[8, 'plsRibbonLash']],
  },
  // troca de polo: gira por baixo do braço dele, as fitas enrolam, sai nas costas e puxa; ele gira como pião
  LCB: {
    name: 'Troca de Polo', s: 3, a: 31, r: 24, multi: true,
    anim: [
      [0, 'plsReel'], [1, { p: 'plsRibbonPullW', turn: 0 }, 'o'], [3, { p: 'plsHandHold', turn: 0, gh: 0.7 }, 'snap'], [7, { p: 'plsDuck', turn: 0.5, gh: 0.5 }, 'o'],
      [12, { p: 'plsDuck', turn: 1.2, gh: 0.5 }, 'l'], [16, { p: 'plsPoleSpin', turn: 2, gh: 0.7 }, 'o'], [20, { p: 'plsPoleSpin', turn: 2, gh: 0.8 }],
      [24, { p: 'plsPoleYank', turn: 2, gh: 0.6 }, 'o'], [30, { p: 'plsPoleYank', turn: 2, hip: [-20, -78] }], [34, { p: 'plsRelease', turn: 2, gh: 1 }, 'snap'], [40, { p: 'plsRelease', turn: 2 }], [48, { p: 'plsJabEnd', turn: 2, gh: 0 }, 'o'], [58, { p: 'ready', turn: 2 }, 'sine'],
    ],
    noPush: [3, 22],
    hits: [
      { f: 3, n: 3, seg: PLS_ARM, pad: 26, dmg: 18, stun: 44, bstun: 12, kb: [0, 0], stop: 4, h: 'mid', fx: 'plsTap', sfx: 'plsRibbon' },
      { f: 20, n: 3, box: [-40, -200, 180, 190], dmg: 22, stun: 40, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'plsSpin', sfx: 'plsRibbon' },
      { f: 26, n: 3, box: [-40, -200, 180, 190], dmg: 22, stun: 36, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'plsSpin', sfx: 'plsSnap' },
      { f: 34, n: 4, box: [-20, -220, 200, 220], dmg: 58, stun: 34, bstun: 16, kb: [960, -240], akb: [960, -260], wb: true, stop: 10, h: 'mid', fx: 'plsHuge', sfx: 'plsBell', big: 2, giro: 1 },
    ],
    ev: [[3, 'plsRibbonLash'], [7, 'plsCrossFx'], [24, 'plsRibbonLash'], [34, 'plsOpenFx']],
    script(M, F, O, f) {
      if (F.hitMask & 1) plsSwap(M, F, O, f, 6, 12, 70, 0);
      plsPin(M, F, O, f, 4, 33, f >= 18 ? 'plsTop' : 'hitMid');
    },
    cancel: ['X'], cw: [35, 52],
  },

  // ---------- chute parado ----------
  K2: {
    name: 'Segundo Fouetté', s: 7, a: 4, r: 17,
    anim: [[0, 'plsFouet'], [3, { p: 'plsFouetPasse', fF: [8, 0], fB: [20, -40] }, 'o'], [7, { p: 'plsFouet2', gh: 0.7 }, 'snap'], [11, { p: 'plsFouet2', gh: 0.3 }], [18, { p: 'plsFouetW', gh: 0 }, 'o'], [28, 'ready', 'sine']],
    vel: [[0, 0], [3, 300], [8, 140], [11, 0]],
    hits: [{ f: 7, n: 4, seg: PLS_HEEL, pad: 22, dmg: 36, stun: 23, bstun: 13, kb: [320, 0], stop: 5, h: 'mid', fx: 'plsKick', sfx: 'plsKickHit' }],
    ev: [[7, 'plsKickArc']],
  },
  // trinta e dois: fouettés no lugar; cinco chutes, cada um mais rápido (os braços fechando)
  KC: {
    name: 'Trinta e Dois', s: 3, a: 30, r: 22, multi: true,
    anim: [
      [0, 'plsFouet2'], [1, { p: 'plsFouetPasse', turn: 0 }, 'o'], [3, { p: 'plsFouetOpen', turn: 0, gh: 0.6 }, 'snap'], [7, { p: 'plsFouetPasse', turn: 1 }, 'i2'],
      [11, { p: 'plsFouetOpen', turn: 2, gh: 0.6 }, 'o'], [14, { p: 'plsFouetPasse', turn: 3 }, 'i2'], [18, { p: 'plsFouetOpen', turn: 4, gh: 0.7 }, 'o'],
      [21, { p: 'plsFouetPasseC', turn: 5 }, 'i2'], [24, { p: 'plsFouetOpen', turn: 6, gh: 0.8 }, 'o'], [26, { p: 'plsFouetPasseC', turn: 7 }, 'i2'],
      [29, { p: 'plsFouetOpen', turn: 8, gh: 1 }, 'snap'], [35, { p: 'plsFouetOpen', turn: 8, gh: 0.4 }], [44, { p: 'plsOpenArms', turn: 8, gh: 0 }, 'o'], [55, { p: 'ready', turn: 8 }, 'sine'],
    ],
    vel: [[0, 0], [1, 180], [6, 40], [29, 40], [30, 320], [34, 0]],
    hits: [
      { f: 3, n: 3, seg: PLS_LEG, pad: 24, dmg: 18, stun: 26, bstun: 9, kb: [40, 0], stop: 3, h: 'mid', fx: 'plsKick', sfx: 'plsKickHit' },
      { f: 11, n: 2, seg: PLS_LEG, pad: 24, dmg: 18, stun: 26, bstun: 9, kb: [30, 0], stop: 3, h: 'mid', fx: 'plsKick', sfx: 'plsKickHit' },
      { f: 18, n: 2, seg: PLS_LEG, pad: 24, dmg: 20, stun: 26, bstun: 9, kb: [30, 0], stop: 3, h: 'mid', fx: 'plsKick', sfx: 'plsKickHit' },
      { f: 24, n: 2, seg: PLS_LEG, pad: 24, dmg: 20, stun: 26, bstun: 9, kb: [30, 0], stop: 3, h: 'mid', fx: 'plsKick', sfx: 'plsKickHit' },
      { f: 29, n: 4, seg: PLS_LEG_HIP, pad: 28, dmg: 52, stun: 36, bstun: 16, kb: [900, -380], akb: [900, -400], wb: true, stop: 10, h: 'mid', fx: 'plsHuge', sfx: 'plsBell', big: 2, giro: 1 },
    ],
    ev: [[1, 'plsSpinFx'], [11, 'plsKickArc'], [18, 'plsKickArc'], [24, 'plsKickArc'], [29, 'plsOpenFx']],
    script(M, F, O, f) {
      plsPin(M, F, O, f, 4, 28, 'hitMid');
      if (f >= 4 && f <= 28 && (F.hitMask & 1) && O.st === 'hitstun') O.x = lerp(O.x, clamp(F.x + F.face * 80, -plsLim(), plsLim()), 0.35);
    },
    cancel: ['X'], cw: [30, 46],
  },

  // ---------- chute → ----------
  KF2: {
    name: 'Tesoura Dupla', s: 7, a: 5, r: 18,
    anim: [[0, 'plsScissorK'], [3, { p: 'plsScissorW', gh: 0.3 }, 'o'], [7, { p: 'plsScissor2', gh: 0.8 }, 'snap'], [12, { p: 'plsScissor2', gh: 0.3 }], [19, { p: 'plsLand', gh: 0 }, 'o'], [30, 'ready', 'sine']],
    vel: [[0, 0], [3, 760], [10, 480], [14, 0]],
    hits: [{ f: 7, n: 5, seg: [PLS_LEG, PLS_HEEL], pad: 22, dmg: 38, stun: 22, bstun: 13, kb: [360, 0], akb: [360, -200], stop: 5, h: 'mid', fx: 'plsKick', sfx: 'plsKickHit' }],
    ev: [[3, 'plsSlideFx']],
  },
  // grand jeté: o chute empurra, dois passos de corrida e o espacate no ar; a perna da frente acerta no alto do salto
  KCF: {
    name: 'Grand Jeté', s: 3, a: 26, r: 28, multi: true, landEnds: true, landLag: 10,
    anim: [
      [0, 'plsScissor2'], [1, { p: 'plsFouetPasse', gh: 0.2 }, 'o'], [3, { p: 'plsPushKick', gh: 0.7 }, 'snap'], [7, { p: 'plsPushKick', gh: 0.3 }], [10, { p: 'plsRunStep', gh: 0.4 }, 'o'],
      [13, { p: 'plsChasse', gh: 0.7 }, 'snap'], [16, { p: 'plsRunStep', gh: 0.4 }, 'o'], [19, { p: 'plsJeteW', gh: 0.2, sq: 0.9 }, 'o'],
      [21, { p: 'plsJete', gh: 0.6, sq: 1.05 }, 'o'], [24, { p: 'plsGrandJete', gh: 1 }, 'snap'], [31, { p: 'plsGrandJete', gh: 0.5 }], [40, { p: 'plsFall', gh: 0 }, 'o'], [57, 'plsFall', 'sine'],
    ],
    vel: [[0, 0], [1, 200], [5, 60], [8, 0]],
    impulse: [[20, -620, 420]],
    hits: [
      { f: 3, n: 3, seg: PLS_LEG_HIP, pad: 24, dmg: 26, stun: 30, bstun: 10, kb: [160, 0], stop: 4, h: 'mid', fx: 'plsKick', sfx: 'plsKickHit' },
      { f: 13, n: 3, seg: PLS_ARM, pad: 26, dmg: 22, stun: 30, bstun: 10, kb: [40, 0], stop: 3, h: 'mid', fx: 'plsTap', sfx: 'plsSnap' },
      { f: 24, n: 4, box: [-10, -240, 170, 230], dmg: 80, stun: 36, bstun: 16, kb: [1100, -260], akb: [1100, -280], wb: true, stop: 10, h: 'mid', fx: 'plsHuge', sfx: 'plsBell', big: 2, giro: 1 },
    ],
    ev: [[3, 'plsKickArc'], [9, 'plsSlideFx'], [20, 'plsLeapFx'], [24, 'plsRibbonLash']],
    script(M, F, O, f) {
      if (f >= 7 && f <= 19 && (F.hitMask & 1)) chaseTo(F, O, 72, 760);
      plsPin(M, F, O, f, 4, 23, 'hitMid');
    },
    cancel: ['X'], cw: [25, 44],
  },

  // ---------- chute ↓ ----------
  KD2: {
    name: 'Ponta que Levanta', s: 5, a: 4, r: 17,
    anim: [[0, 'plsSweep'], [2, { p: 'plsScoopW', gh: 0.2 }, 'o'], [5, { p: 'plsScoop', gh: 0.8 }, 'snap'], [9, { p: 'plsScoop', gh: 0.3 }], [16, { p: 'plsScoopW', gh: 0 }, 'o'], [26, 'ready', 'sine']],
    vel: [[0, 0], [2, 340], [6, 60], [8, 0]],
    hits: [{ f: 5, n: 4, seg: PLS_LEG, pad: 24, dmg: 36, stun: 26, bstun: 12, kb: [80, 0], stop: 5, h: 'low', fx: 'plsKick', sfx: 'plsKickHit' }],
  },
  // pião deitado: a rasteira derruba o eixo; ela gira deitada de lado, as pernas como pás, e levanta no último
  KCD: {
    name: 'Pião Deitado', s: 3, a: 28, r: 26, multi: true,
    anim: [
      [0, 'plsScoop'], [1, { p: 'plsSweepW', turn: 0 }, 'o'], [3, { p: 'plsSweep', turn: 0, gh: 0.7 }, 'snap'], [7, { p: 'plsSideLie', turn: 1, gh: 0.5 }, 'o'],
      [11, { p: 'plsSideLieB', turn: 2, gh: 0.7 }, 'l'], [15, { p: 'plsSideLie', turn: 3, gh: 0.5 }, 'l'], [19, { p: 'plsSideLieB', turn: 4, gh: 0.7 }, 'l'],
      [23, { p: 'plsSideLie', turn: 5, gh: 0.7 }, 'l'], [27, { p: 'plsSideLieB', turn: 6, gh: 0.3 }, 'l'], [31, { p: 'plsFlareUp', turn: 6, gh: 1 }, 'snap'],
      [37, { p: 'plsFlareUp', turn: 6, gh: 0.4 }], [46, { p: 'plsPlie', turn: 6, gh: 0 }, 'o'], [57, { p: 'ready', turn: 6 }, 'sine'],
    ],
    vel: [[0, 0], [1, 260], [4, 40], [8, 0]],
    hits: [
      { f: 3, n: 3, seg: PLS_LEG, pad: 24, dmg: 20, stun: 30, bstun: 10, kb: [20, 0], stop: 3, h: 'low', fx: 'plsKick', sfx: 'plsSweep' },
      { f: 11, n: 3, box: [-90, -110, 230, 110], dmg: 20, stun: 30, bstun: 10, kb: [10, 0], stop: 3, h: 'low', fx: 'plsSpin', sfx: 'plsSweep' },
      { f: 19, n: 3, box: [-90, -110, 230, 110], dmg: 22, stun: 30, bstun: 10, kb: [10, 0], stop: 3, h: 'low', fx: 'plsSpin', sfx: 'plsSweep' },
      { f: 31, n: 4, box: [-10, -200, 170, 200], dmg: 64, stun: 36, bstun: 16, kb: [700, -760], akb: [700, -800], stop: 10, h: 'mid', fx: 'plsHuge', sfx: 'plsBell', big: 2, giro: 1 },
    ],
    ev: [[3, 'plsFloorArc'], [11, 'plsCompassFx'], [19, 'plsCompassFx'], [31, 'plsOpenFx']],
    script(M, F, O, f) {
      if (f <= 5 && !(F.hitMask & 1)) chaseTo(F, O, 70, 720);
      plsPin(M, F, O, f, 4, 30, 'hitLow');
      if (f >= 4 && f <= 30 && (F.hitMask & 1) && O.st === 'hitstun') O.x = lerp(O.x, clamp(F.x + F.face * 86, -plsLim(), plsLim()), 0.3);
    },
    cancel: ['X'], cw: [32, 48],
  },

  // ---------- chute ↑ ----------
  KU2: {
    name: 'Passé no Ar', s: 6, a: 4, r: 18, landEnds: true, landLag: 8,
    anim: [[0, 'plsPasseKnee'], [2, { p: 'plsTuck', gh: 0.3 }, 'o'], [6, { p: 'plsAirPasse', gh: 0.8 }, 'snap'], [10, { p: 'plsAirPasse', gh: 0.3 }], [18, { p: 'plsFall', gh: 0 }, 'o'], [28, 'plsFall']],
    script(M, F, O, f) { if (f === 2) leapAfter(F, O, -1150, 260); },
    hits: [{ f: 6, n: 4, seg: PLS_LEG, pad: 24, dmg: 36, stun: 30, kb: [60, -760], akb: [60, -820], stop: 5, h: 'mid', fx: 'plsKick', sfx: 'plsKickHit' }],
    ev: [[2, 'plsLeapFx']],
  },
  // eixo inclinado: o joelho lança; ela sobe junto, gira de cabeça para baixo com as pernas em hélice, e crava
  KCU: {
    name: 'Eixo Inclinado', s: 3, a: 27, r: 22, multi: true, landEnds: true, landLag: 10,
    anim: [
      [0, 'plsAirPasse'], [1, { p: 'plsPasseKnee', rot: 0 }, 'o'], [3, { p: 'plsPasseKnee', gh: 0.7, rot: 0 }, 'snap'], [8, { p: 'plsInvert', rot: 160, gh: 0.5 }, 'o'],
      [11, { p: 'plsInvertCut', rot: 180, turn: 0, gh: 0.7 }, 'snap'], [14, { p: 'plsInvert', rot: 180, turn: 1 }, 'l'], [17, { p: 'plsInvertCut', rot: 180, turn: 2, gh: 0.7 }, 'l'],
      [21, { p: 'plsInvert', rot: 180, turn: 3 }, 'l'], [24, { p: 'plsTuck', rot: 340, turn: 4, gh: 0.4 }, 'o'], [27, { p: 'plsAxeDrop', rot: 360, turn: 4, gh: 1 }, 'snap'], [33, { p: 'plsAxeDrop', rot: 360, turn: 4 }], [41, { p: 'plsFall', rot: 360, turn: 4, gh: 0 }, 'o'], [52, { p: 'plsFall', rot: 360, turn: 4 }, 'sine'],
    ],
    impulse: [[3, -900, 40], [11, -380, 10], [17, -300, 10], [26, 1100, 0]],
    hits: [
      { f: 3, n: 3, seg: PLS_LEG_HIP, pad: 28, dmg: 20, stun: 28, kb: [20, -520], akb: [20, -520], stop: 3, h: 'mid', fx: 'plsKick', sfx: 'plsKickHit' },
      { f: 11, n: 2, box: [-40, -280, 180, 240], dmg: 22, stun: 28, kb: [10, -420], akb: [10, -420], stop: 3, h: 'mid', fx: 'plsSpin', sfx: 'plsKickHit' },
      { f: 17, n: 2, box: [-40, -280, 180, 240], dmg: 22, stun: 28, kb: [10, -400], akb: [10, -400], stop: 3, h: 'mid', fx: 'plsSpin', sfx: 'plsKickHit' },
      { f: 27, n: 4, box: [-20, -240, 180, 280], dmg: 64, stun: 36, kb: [80, 950], akb: [80, 1150], gb: true, stop: 10, h: 'high', fx: 'plsHuge', sfx: 'plsBell', big: 2, giro: 1 },
    ],
    ev: [[3, 'plsRiseFx'], [11, 'plsSpinFx'], [17, 'plsSpinFx'], [27, 'plsHelixDrop']],
    script(M, F, O, f) { plsHold(M, F, O, f, 4, 26, { joint: 'hip', dx: 62, dy: -30, k: 0.5, anim: 'plsHelix' }); },
    cancel: ['X'], cw: [28, 42],
  },

  // ---------- chute ← ----------
  KB2: {
    name: 'Volta de Attitude', s: 8, a: 4, r: 18,
    anim: [[0, { p: 'plsAttitude', turn: 2 }], [3, { p: 'plsAttW', turn: 2.5 }, 'i2'], [8, { p: 'plsHookKick', turn: 3, gh: 0.7 }, 'snap'], [12, { p: 'plsHookKick', turn: 3.1, gh: 0.3 }], [20, { p: 'ready', turn: 4, gh: 0 }, 'o'], [30, { p: 'ready', turn: 4 }]],
    vel: [[0, 0], [3, 620], [8, 120], [10, 0]],
    hits: [{ f: 8, n: 4, seg: [PLS_LEG, PLS_HEEL], pad: 26, dmg: 36, stun: 24, bstun: 15, kb: [0, 0], pullTo: 86, stop: 5, h: 'mid', fx: 'plsKick', sfx: 'plsKickHit' }],
    ev: [[3, 'plsSpinFx']],
  },
  // pas de deux: pega a mão dele, os dois giram em volta do centro comum e ela o solta do outro lado
  KCB: {
    name: 'Pas de Deux', s: 3, a: 31, r: 26, multi: true,
    anim: [
      [0, 'plsHookKick'], [1, { p: 'plsRibbonPullW', turn: 0 }, 'o'], [3, { p: 'plsHandHold', turn: 0, gh: 0.7 }, 'snap'], [8, { p: 'plsPairSpin', turn: 0.6, gh: 0.5 }, 'io'],
      [14, { p: 'plsPairSpin', turn: 1.4, gh: 0.7 }, 'l'], [20, { p: 'plsPairSpin', turn: 2.2, gh: 0.7 }, 'l'], [26, { p: 'plsHandHold', turn: 3, gh: 0.5 }, 'o'],
      [30, { p: 'plsShotW', turn: 3, gh: 0.3 }, 'o'], [34, { p: 'plsRelease', turn: 3, gh: 1 }, 'snap'], [40, { p: 'plsRelease', turn: 3 }], [49, { p: 'plsJabEnd', turn: 3, gh: 0 }, 'o'], [60, { p: 'ready', turn: 3 }, 'sine'],
    ],
    noPush: [3, 28],
    hits: [
      { f: 3, n: 3, seg: PLS_ARM, pad: 26, dmg: 20, stun: 44, bstun: 12, kb: [0, 0], stop: 4, h: 'mid', fx: 'plsTap', sfx: 'plsRibbon' },
      { f: 14, n: 3, box: [-60, -200, 200, 200], dmg: 22, stun: 40, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'plsSpin', sfx: 'plsSnap' },
      { f: 22, n: 3, box: [-60, -200, 200, 200], dmg: 24, stun: 36, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'plsSpin', sfx: 'plsSnap' },
      { f: 34, n: 4, box: [-20, -220, 200, 220], dmg: 62, stun: 34, bstun: 16, kb: [1000, -260], akb: [1000, -280], wb: true, stop: 10, h: 'mid', fx: 'plsHuge', sfx: 'plsBell', big: 2, giro: 1 },
    ],
    ev: [[3, 'plsCatchFx'], [8, 'plsSpinFx'], [20, 'plsSpinFx'], [34, 'plsOpenFx']],
    script(M, F, O, f) {
      plsPair(M, F, O, f, 4, 26);
      plsPin(M, F, O, f, 27, 33, 'hitMid');
    },
    cancel: ['X'], cw: [35, 52],
  },
});
