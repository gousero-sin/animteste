// Magistrada dos Éditos — sequências de leve e de chute (etapa 2 e combo fluido de cada direção). Cada combo fluido usa um
// objeto do tribunal que não aparece em nenhum outro (as peças ficam em fx/edict-combo.js); o último golpe de todos tem
// `big: 2`. Um combo fluido conta como ato da sua categoria (LEVE ou CHUTE) uma vez só: é uma sequência (F.strAt).
// Leve: → Cortejo (as placas 回避 marcham ao lado e a estocada fecha); ↓ Ajoelhar o Réu (duas pontas atrás dos joelhos e o
// bloco no chão); ↑ Escada de Talas (sobe pelas talas cravadas no ar e crava de cima); ← Volta do Biombo (some atrás do
// biombo, sai do outro lado e atravessa o papel). Chute: parado Dança das Asas; → Corredor de Varas; ↓ Canga; ↑ Chifrada
// (a sombra do xiezhi); ← Portão do Yamen (passa por baixo do braço e as folhas vermelhas fecham).
'use strict';

Object.assign(CHAR_DEFS.edict.poses, edtPoses({
  // ---------- etapas 2 ----------
  edtLow2W: { hip: [-6, -60], ln: 18, hd: 4, hF: [22, 22], fF: [40, 0], fB: [-44, 0], sa: 196, sg: 110, sb: 50, sbw: 1 },
  edtLow2: { hip: [12, -54], ln: 28, hd: 6, hF: [50, 26], fF: [60, 0], fB: [-46, 0], sa: 170, sg: 40, sb: 110, sbw: 1, glow: 0.4 },
  edtUp2: { hip: [0, -92], ln: -10, hd: -14, hF: [44, -36], hB: [-30, -4], fF: [22, -40], fB: [-14, -20], sa: -60, sg: 80, sb: -1, aux: 1, glow: 0.6 },
  edtSleeve2W: { hip: [-4, -80], ln: 2, hd: 0, hF: [60, -14], hB: [-20, 20], fF: [40, 0], fB: [-40, 0], sa: -40, sg: 108, sb: -1, aux: 1 },
  edtSleeve2: { hip: [-12, -78], ln: -10, hd: 4, hF: [10, 6], hB: [-24, 16], fF: [34, 0], fB: [-48, 0], sa: -88, sg: 108, sb: -1, aux: 1, glow: 0.4 },
  edtKick2W: { hip: [-6, -84], ln: -4, hd: 0, hF: [26, 8], hB: [-20, 18], fF: [26, 0], fB: [-20, -40], sa: -88, sg: 108, sb: -1, aux: 1 },
  edtKick2: { hip: [4, -86], ln: -20, hd: 4, hF: [22, 10], hB: [-24, 14], fF: [-10, 0], fB: [94, -64], sa: -90, sg: 108, sb: -1, aux: 1, glow: 0.3 },
  edtSweep2: { hip: [10, -44], ln: 30, hd: -4, hF: [44, 30], hB: [-28, 16], fF: [-30, 0], fB: [102, -10], sa: -60, sg: 108, sb: -1, aux: 1, glow: 0.3 },
  edtUpKick: { hip: [0, -92], ln: -26, hd: -8, hF: [14, -16], hB: [-30, 8], fF: [60, -88], fB: [-8, -22], sa: -80, sg: 108, sb: -1, aux: 1, glow: 0.4 },
  edtHook2: { hip: [6, -48], ln: 30, hd: -4, hF: [40, 32], hB: [-30, 14], fF: [96, -6], fB: [-24, 0], sa: -58, sg: 108, sb: -1, aux: 1, glow: 0.3 },

  // ---------- leve →: Cortejo ----------
  edtCortA: { hip: [18, -74], ln: 14, hd: -6, hF: [56, -4], fF: [62, 0], fB: [-40, 0], sa: -2, sg: 84, sb: 30, sbw: 1, glow: 0.7 },
  edtCortB: { hip: [10, -78], ln: 6, hd: -8, hF: [40, 0], fF: [-20, 0], fB: [40, 0], sa: 0, sg: 100, sb: 40, sbw: 1, glow: 0.5 },

  // ---------- leve ↓: Ajoelhar o Réu ----------
  edtKneelA: { hip: [12, -52], ln: 30, hd: 6, hF: [56, 34], fF: [62, 0], fB: [-46, 0], sa: 164, sg: 40, sb: 110, sbw: 1, glow: 0.6 },
  edtKneelB: { hip: [14, -52], ln: 30, hd: 6, hF: [58, 32], fF: [62, 0], fB: [-46, 0], sa: 16, sg: 74, sb: 30, sbw: 1, glow: 0.8 },

  // ---------- leve ↑: Escada de Talas ----------
  edtStairA: { hip: [6, -90], ln: 10, hd: -4, hF: [56, -20], fF: [40, -60], fB: [-12, -10], sa: -30, sg: 90, sb: 40, sbw: 1, glow: 0.7 },
  edtStairB: { hip: [6, -92], ln: 6, hd: -6, hF: [52, -30], fF: [-8, -14], fB: [40, -56], sa: -50, sg: 90, sb: 40, sbw: 1, glow: 0.7 },

  // ---------- leve ←: Volta do Biombo ----------
  edtScreenOut: { hip: [14, -76], ln: 14, hd: -4, hF: [60, -4], fF: [58, 0], fB: [-42, 0], sa: -4, sg: 80, sb: 30, sbw: 1, glow: 1 },

  // ---------- chute parado: Dança das Asas ----------
  edtWingKickA: { hip: [-2, -84], ln: -18, hd: 6, hF: [10, -10], hB: [-38, -14], fF: [92, -40], fB: [-12, 0], sa: -90, sg: 108, sb: -1, aux: 1, glow: 0.5 },
  edtWingKickB: { hip: [4, -86], ln: -24, hd: 8, hF: [14, -16], hB: [-36, -18], fF: [-10, 0], fB: [96, -60], sa: -90, sg: 108, sb: -1, aux: 1, glow: 0.5 },
  edtWingVeil: { hip: [2, -80], ln: 4, hd: 6, hF: [20, -40], hB: [-10, -30], fF: [40, 0], fB: [-40, 0], sa: -90, sg: 108, sb: -1, aux: 1 },
}));

// sobe por um caminho de degraus: segue o ponto (x0 + dx, -h) de f0 a f0 + n
function edtClimb(M, F, O, f, f0, n, h) {
  if (f === f0) F.edtPath = { x0: F.x, y0: F.y, x1: clamp(O.x - F.face * 60, -edtLim(), edtLim()) };
  const V = F.edtPath;
  if (!V || f < f0 || f >= f0 + n) return;
  const u = (f - f0 + 1) / n;
  const tx = lerp(V.x0, V.x1, Ease.sine(u)), ty = lerp(V.y0, -h, Ease.o(u));
  F.vx = (tx - F.x) / DT; F.vy = (ty - F.y) / DT;
  if (f === f0 + n - 1) { F.edtPath = null; F.vx = 0; F.vy = 0; }
}
// o oponente preso no lugar enquanto ela troca de lado
function edtFreeze(F, O, f, f0, f1) {
  if (f < f0 || f > f1 || !(F.hitMask & 1) || !EDT_HELD_ST.has(O.st) || O.hp <= 0) return;
  O.vx = 0; O.noPush = 1; O.stunT = Math.max(O.stunT, O.sf + 8);
  if (f === f1) O.noPush = 0;
}

Object.assign(MOVES.edict, {
  // ---------- leve → ----------
  LF2: {
    name: 'Segunda Fila', s: 6, a: 3, r: 13,
    anim: [[0, 'edtProc'], [2, { p: 'edtProcW', gh: 0.3 }, 'o'], [6, { p: 'edtThrust', gh: 0.7 }, 'snap'], [9, { p: 'edtThrust', gh: 0.3 }], [15, { p: 'edtProcW', gh: 0 }, 'o'], [22, 'ready', 'sine']],
    script(M, F, O, f) { if (f <= 6) chaseTo(F, O, 92, 620); },
    hits: [{ f: 6, n: 3, seg: EDT_THRUST, pad: 20, dmg: 30, stun: 22, bstun: 11, kb: [200, 0], stop: 4, h: 'mid', fx: 'edtWood', sfx: 'edtStaffL' }],
    ev: [[2, 'edtStepDust']],
  },
  // cortejo: ela anda sem parar com a vara deitada; as placas 回避 marcham ao lado; quatro toques e a estocada
  LCF: {
    name: 'Cortejo', s: 3, a: 30, r: 24, multi: true,
    anim: [
      [0, 'edtThrust'], [1, { p: 'edtProcW', gh: 0.2 }, 'o'], [3, { p: 'edtCortA', gh: 0.7 }, 'snap'], [6, 'edtCortB', 'sine'], [9, { p: 'edtCortA', gh: 0.7 }, 'snap'],
      [12, 'edtCortB', 'sine'], [15, { p: 'edtCortA', gh: 0.7 }, 'snap'], [18, 'edtCortB', 'sine'], [21, { p: 'edtCortA', gh: 0.7 }, 'snap'],
      [25, { p: 'edtThrustW', gh: 0.3 }, 'o'], [29, { p: 'edtThrust', gh: 1 }, 'snap'], [34, 'edtThrust'], [44, { p: 'edtProcW', gh: 0 }, 'o'], [57, 'ready', 'sine'],
    ],
    vel: [[0, 0], [1, 260], [24, 260], [25, 0], [28, 0], [29, 560], [33, 120], [35, 0]],
    hits: [
      { f: 3, n: 4, box: [0, -170, 170, 170], dmg: 18, stun: 26, bstun: 9, kb: [60, 0], stop: 3, h: 'mid', fx: 'edtWood', sfx: 'edtStaffL' },
      { f: 9, n: 2, box: [0, -170, 160, 170], dmg: 20, stun: 26, bstun: 9, kb: [60, 0], stop: 3, h: 'mid', fx: 'edtWood', sfx: 'edtStaffL' },
      { f: 15, n: 2, box: [0, -170, 160, 170], dmg: 20, stun: 26, bstun: 9, kb: [60, 0], stop: 3, h: 'mid', fx: 'edtWood', sfx: 'edtStaffL' },
      { f: 21, n: 2, box: [0, -170, 160, 170], dmg: 22, stun: 28, bstun: 10, kb: [40, 0], stop: 4, h: 'mid', fx: 'edtWood', sfx: 'edtStaffL' },
      { f: 29, n: 4, seg: EDT_THRUST, pad: 34, dmg: 44, stun: 36, bstun: 16, kb: [1050, -240], akb: [1050, -260], wb: true, stop: 10, h: 'mid', fx: 'edtVerdict', sfx: 'edtStaffH', big: 2 },
    ],
    ev: [[1, 'edtCortege'], [29, 'edtThrustFx']],
    script(M, F, O, f) {
      if (f <= 3 && !(F.hitMask & 1)) chaseTo(F, O, 80, 640);
      edtHold(M, F, O, f, 3, 28, { dx: 92, k: 0.55, anim: 'hitMid' });
    },
    cancel: ['X'], cw: [30, 50],
  },

  // ---------- leve ↓ ----------
  LD2: {
    name: 'Barra no Joelho', s: 6, a: 3, r: 13,
    anim: [[0, 'edtAnkle'], [3, { p: 'edtLow2W', gh: 0.3 }, 'o'], [6, { p: 'edtLow2', gh: 0.7 }, 'snap'], [9, { p: 'edtLow2', gh: 0.3 }], [15, { p: 'edtLow2W', gh: 0 }, 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [2, 240], [7, 0]],
    hits: [{ f: 6, n: 3, seg: EDT_STAFF, pad: 20, dmg: 28, stun: 22, bstun: 11, kb: [140, 0], stop: 4, h: 'low', fx: 'edtWood', sfx: 'edtStaffL' }],
    ev: [[6, 'edtHemSweep']],
  },
  // ajoelhar o réu: ponta preta atrás de um joelho, a vermelha atrás do outro; ajoelha e o bloco bate no chão diante dele
  LCD: {
    name: 'Ajoelhar o Réu', s: 3, a: 25, r: 26, multi: true,
    anim: [
      [0, 'edtLow2'], [1, { p: 'edtLow2W', gh: 0.2 }, 'o'], [3, { p: 'edtKneelA', gh: 0.8 }, 'snap'], [7, 'edtKneelA'],
      [11, { p: 'edtKneelB', gh: 0.8 }, 'snap'], [15, 'edtKneelB'], [19, { p: 'edtSentW', gh: 0.4 }, 'o'], [22, { p: 'edtSentW', hip: [-6, -92] }],
      [24, { p: 'edtSent', gh: 1 }, 'snap'], [30, 'edtSentEnd'], [40, { p: 'edtCrouch', gh: 0 }, 'o'], [52, 'ready', 'sine'],
    ],
    vel: [[0, 0], [1, 240], [5, 40], [8, 0]],
    hits: [
      { f: 3, n: 4, box: [0, -110, 170, 110], dmg: 30, stun: 30, bstun: 10, kb: [40, 0], stop: 4, h: 'low', fx: 'edtWood', sfx: 'edtStaffL' },
      { f: 11, n: 3, box: [0, -110, 170, 110], dmg: 30, stun: 30, bstun: 10, kb: [20, 0], stop: 4, h: 'low', fx: 'edtWood', sfx: 'edtStaffH' },
      { f: 24, n: 4, box: [0, -170, 190, 170], dmg: 56, stun: 36, bstun: 16, kb: [80, 950], akb: [80, 1050], kd: true, gb: true, stop: 10, h: 'low', fx: 'edtVerdict', sfx: 'edtBlockHit', big: 2 },
    ],
    ev: [[3, 'edtKneelFx'], [24, 'edtGavelFloor']],
    script(M, F, O, f) {
      if (f <= 3 && !(F.hitMask & 1)) chaseTo(F, O, 76, 640);
      edtHold(M, F, O, f, 3, 23, { dx: 84, k: 0.45, anim: f >= 11 ? 'edtKneel' : 'hitLow' });
    },
    cancel: ['X'], cw: [25, 46],
  },

  // ---------- leve ↑ ----------
  LU2: {
    name: 'Subida do Estrado', s: 7, a: 4, r: 14, landEnds: true, landLag: 6,
    anim: [[0, 'edtWing'], [2, { p: 'edtCrouch', gh: 0.2 }, 'o'], [4, { p: 'edtTuck', gh: 0.6 }, 'o'], [7, { p: 'edtUp2', gh: 0.8 }, 'snap'], [11, { p: 'edtUp2', gh: 0.3 }], [20, { p: 'edtFall', gh: 0 }, 'sine'], [25, 'edtFall']],
    script(M, F, O, f) {
      if (f === 3) leapAfter(F, O, -820, 420);
      if (f >= 3 && f <= 10) chaseTo(F, O, 60, 520);
    },
    hits: [{ f: 7, n: 4, seg: [EDT_TIP, EDT_SLIP], pad: 26, dmg: 30, stun: 26, bstun: 12, kb: [50, -760], akb: [50, -780], stop: 4, h: 'mid', fx: 'edtWood', sfx: 'edtStaffL' }],
    ev: [[3, 'edtRiseArc']],
  },
  // escada de talas: cinco talas cravam no ar em diagonal; ela sobe golpeando a cada degrau e crava de cima
  LCU: {
    name: 'Escada de Talas', s: 3, a: 29, r: 22, multi: true, landEnds: true, landLag: 10,
    anim: [
      [0, 'edtUp2'], [1, { p: 'edtStairA', gh: 0.3 }, 'o'], [3, { p: 'edtStairA', gh: 0.8 }, 'snap'], [8, 'edtStairB', 'sine'],
      [12, { p: 'edtStairA', gh: 0.8 }, 'snap'], [16, 'edtStairB', 'sine'], [19, { p: 'edtStairA', gh: 0.8 }, 'snap'],
      [23, { p: 'edtAirOverW', gh: 0.4 }, 'o'], [28, { p: 'edtAirOver', gh: 1 }, 'snap'], [34, 'edtAirOver'], [44, { p: 'edtFall', gh: 0 }, 'sine'],
    ],
    hits: [
      { f: 3, n: 4, box: [0, -190, 160, 190], dmg: 26, stun: 30, bstun: 10, kb: [40, -500], akb: [40, -500], stop: 4, h: 'mid', fx: 'edtWood', sfx: 'edtStaffL' },
      { f: 12, n: 3, box: [0, -200, 170, 220], dmg: 28, stun: 30, bstun: 10, kb: [20, -300], akb: [20, -300], stop: 4, h: 'mid', fx: 'edtSlipHit', sfx: 'edtSlipStick' },
      { f: 19, n: 3, box: [0, -200, 170, 220], dmg: 30, stun: 30, bstun: 10, kb: [20, -300], akb: [20, -300], stop: 4, h: 'mid', fx: 'edtSlipHit', sfx: 'edtSlipStick' },
      { f: 28, n: 4, box: [-10, -200, 200, 260], dmg: 44, stun: 36, bstun: 16, kb: [160, 1100], akb: [160, 1100], gb: true, stop: 10, h: 'high', fx: 'edtVerdict', sfx: 'edtStaffH', big: 2 },
    ],
    ev: [[1, 'edtSlipStairs'], [28, 'edtFireArc']],
    script(M, F, O, f) {
      if (f <= 3 && !(F.hitMask & 1)) chaseTo(F, O, 70, 600);
      if (F.hitMask & 1) edtClimb(M, F, O, f, 4, 22, 230);
      if (f === 26) { F.vy = 300; F.vx = 0; }
      edtHold(M, F, O, f, 4, 27, { dx: 74, dy: -20, k: 0.5 });
    },
    cancel: ['X'], cw: [29, 46],
  },

  // ---------- leve ← ----------
  LB2: {
    name: 'Manga que Recolhe', s: 7, a: 3, r: 14,
    anim: [[0, { p: 'ready', turn: 2 }], [3, { p: 'edtSleeve2', turn: 2, gh: 0.3 }, 'o'], [7, { p: 'edtSleeve2W', turn: 2, gh: 0.7 }, 'snap'], [10, { p: 'edtSleeve2W', turn: 2, gh: 0.3 }], [16, { p: 'edtSleeve2', turn: 2, gh: 0 }, 'o'], [24, { p: 'ready', turn: 2 }, 'sine']],
    vel: [[0, 0], [2, 200], [7, 0]],
    hits: [{ f: 7, n: 3, seg: EDT_SLIP, pad: 24, dmg: 30, stun: 24, bstun: 12, kb: [0, 0], pullTo: 84, stop: 4, h: 'mid', fx: 'edtSlipHit', sfx: 'edtSleeve' }],
    ev: [[7, 'edtSleeveFx']],
  },
  // volta do biombo: um biombo de papel abre entre os dois; ela some atrás, sai do outro lado e atravessa o papel
  LCB: {
    name: 'Volta do Biombo', s: 3, a: 27, r: 24, multi: true,
    anim: [
      [0, 'edtSleeve2W'], [1, { p: 'edtThrowW', gh: 0.2 }, 'o'], [3, { p: 'edtSleeve', gh: 0.7 }, 'snap'], [7, { p: 'edtSleeve', vis: 1 }],
      [9, { p: 'edtDash', vis: 0 }, 'o'], [13, { p: 'edtDash', vis: 0 }], [15, { p: 'edtScreenOut', vis: 1, gh: 0.8 }, 'snap'], [19, 'edtScreenOut'],
      [22, { p: 'edtThrustW', gh: 0.4 }, 'o'], [26, { p: 'edtThrust', gh: 1 }, 'snap'], [32, 'edtThrust'], [42, { p: 'edtProcW', gh: 0 }, 'o'], [54, 'ready', 'sine'],
    ],
    vel: [[0, 0], [1, 200], [5, 0], [25, 0], [26, 600], [30, 120], [32, 0]],
    noPush: [3, 22],
    hits: [
      { f: 3, n: 4, box: [0, -170, 170, 170], dmg: 30, stun: 34, bstun: 10, kb: [0, 0], stop: 4, h: 'high', fx: 'edtSlipHit', sfx: 'edtSleeve' },
      { f: 15, n: 3, box: [0, -170, 170, 170], dmg: 34, stun: 34, bstun: 10, kb: [20, 0], stop: 4, h: 'mid', fx: 'edtWood', sfx: 'edtStaffL' },
      { f: 26, n: 4, seg: EDT_THRUST, pad: 34, dmg: 56, stun: 36, bstun: 16, kb: [1000, -260], akb: [1000, -280], wb: true, stop: 10, h: 'mid', fx: 'edtVerdict', sfx: 'edtStaffH', big: 2 },
    ],
    ev: [[3, 'edtScreenOpen'], [26, 'edtScreenRip']],
    script(M, F, O, f) {
      if (f <= 3 && !(F.hitMask & 1)) chaseTo(F, O, 76, 600);
      if (f === 11 && (F.hitMask & 1)) crossUp(M, F, O, 84);
      edtFreeze(F, O, f, 3, 12);
      if (f >= 13) edtHold(M, F, O, f, 13, 25, { dx: 88, k: 0.5, anim: 'hitHigh' });
    },
    cancel: ['X'], cw: [27, 46],
  },

  // ---------- chute parado ----------
  K2: {
    name: 'Segunda Sola', s: 7, a: 3, r: 14,
    anim: [[0, 'edtKick'], [3, { p: 'edtKick2W', gh: 0.3 }, 'o'], [7, { p: 'edtKick2', gh: 0.7 }, 'snap'], [10, { p: 'edtKick2', gh: 0.3 }], [16, { p: 'edtKick2W', gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 180], [8, 0]],
    hits: [{ f: 7, n: 3, seg: EDT_HEEL, pad: 22, dmg: 40, stun: 22, bstun: 12, kb: [260, 0], stop: 5, h: 'mid', fx: 'edtWood', sfx: 'edtStaffL' }],
    ev: [[7, 'edtSoleFx']],
  },
  // dança das asas: cinco chutes girando no lugar; as asas do chapéu marcam cada volta e a manga cobre o rosto
  KC: {
    name: 'Dança das Asas', s: 3, a: 27, r: 24, multi: true,
    anim: [
      [0, 'edtKick2'], [1, { p: 'edtKickW', gh: 0.2 }, 'o'], [3, { p: 'edtWingKickA', turn: 0, gh: 0.7 }, 'snap'], [6, { p: 'edtWingVeil', turn: 1 }, 'i2'],
      [8, { p: 'edtWingKickB', turn: 2, gh: 0.7 }, 'snap'], [11, { p: 'edtWingVeil', turn: 3 }, 'i2'], [13, { p: 'edtWingKickA', turn: 4, gh: 0.7 }, 'snap'], [16, { p: 'edtWingVeil', turn: 5 }, 'i2'],
      [18, { p: 'edtWingKickB', turn: 6, gh: 0.7 }, 'snap'], [22, { p: 'edtGateW', turn: 6, gh: 0.3 }, 'o'], [26, { p: 'edtGate', turn: 6, gh: 1 }, 'snap'], [31, { p: 'edtGate', turn: 6 }], [40, { p: 'edtGateW', turn: 6, gh: 0 }, 'o'], [51, { p: 'ready', turn: 6 }, 'sine'],
    ],
    vel: [[0, 0], [1, 160], [4, 40], [24, 40], [26, 380], [30, 0]],
    hits: [
      { f: 3, n: 4, box: [0, -180, 170, 180], dmg: 22, stun: 28, bstun: 9, kb: [40, 0], stop: 3, h: 'mid', fx: 'edtWood', sfx: 'edtStaffL' },
      { f: 8, n: 2, box: [0, -180, 160, 180], dmg: 22, stun: 28, bstun: 9, kb: [40, 0], stop: 3, h: 'mid', fx: 'edtWood', sfx: 'edtSleeve' },
      { f: 13, n: 2, box: [0, -180, 160, 180], dmg: 24, stun: 28, bstun: 9, kb: [40, 0], stop: 3, h: 'mid', fx: 'edtWood', sfx: 'edtStaffL' },
      { f: 18, n: 2, box: [0, -180, 160, 180], dmg: 24, stun: 30, bstun: 10, kb: [40, 0], stop: 4, h: 'mid', fx: 'edtWood', sfx: 'edtSleeve' },
      { f: 26, n: 4, seg: EDT_LEG_HIP, pad: 32, dmg: 40, stun: 36, bstun: 16, kb: [980, -260], akb: [980, -280], stop: 9, h: 'mid', fx: 'edtVerdict', sfx: 'edtStaffH', big: 2 },
    ],
    ev: [[3, 'edtWingDance'], [26, 'edtSoleFx']],
    script(M, F, O, f) {
      if (f <= 3 && !(F.hitMask & 1)) chaseTo(F, O, 76, 600);
      edtHold(M, F, O, f, 3, 25, { dx: 86, k: 0.5, anim: 'hitMid' });
    },
    cancel: ['X'], cw: [27, 46],
  },

  // ---------- chute → ----------
  KF2: {
    name: 'Empurrão de Batente', s: 8, a: 3, r: 15,
    anim: [[0, 'edtGate'], [3, { p: 'edtGateW', gh: 0.3 }, 'o'], [8, { p: 'edtGate', gh: 0.7 }, 'snap'], [11, { p: 'edtGate', gh: 0.3 }], [17, { p: 'edtGateW', gh: 0 }, 'o'], [26, 'ready', 'sine']],
    script(M, F, O, f) { if (f <= 8) chaseTo(F, O, 96, 640); },
    hits: [{ f: 8, n: 3, seg: EDT_LEG_HIP, pad: 22, dmg: 42, stun: 22, bstun: 13, kb: [300, 0], stop: 5, h: 'mid', fx: 'edtWood', sfx: 'edtStaffH' }],
    ev: [[8, 'edtSoleFx']],
  },
  // corredor de varas: seis varas de meirinhos sem corpo batem de cima, alternando os lados, enquanto ela avança chutando
  KCF: {
    name: 'Corredor de Varas', s: 3, a: 30, r: 24, multi: true,
    anim: [
      [0, 'edtGate'], [1, { p: 'edtGateW', gh: 0.2 }, 'o'], [3, { p: 'edtGate', gh: 0.7 }, 'snap'], [6, 'edtGateW', 'sine'], [9, { p: 'edtKick2', gh: 0.7 }, 'snap'],
      [12, 'edtKick2W', 'sine'], [15, { p: 'edtGate', gh: 0.7 }, 'snap'], [18, 'edtGateW', 'sine'], [21, { p: 'edtKick2', gh: 0.7 }, 'snap'],
      [25, { p: 'edtGateW', gh: 0.3 }, 'o'], [29, { p: 'edtGate', gh: 1, hip: [16, -84] }, 'snap'], [34, 'edtGate'], [44, { p: 'edtGateW', gh: 0 }, 'o'], [56, 'ready', 'sine'],
    ],
    vel: [[0, 0], [1, 240], [24, 240], [25, 0], [28, 0], [29, 500], [33, 0]],
    hits: [
      { f: 3, n: 4, box: [0, -180, 170, 180], dmg: 22, stun: 28, bstun: 9, kb: [60, 0], stop: 3, h: 'mid', fx: 'edtWood', sfx: 'edtStaffL' },
      { f: 9, n: 2, box: [0, -220, 170, 220], dmg: 24, stun: 28, bstun: 9, kb: [60, 0], stop: 3, h: 'mid', fx: 'edtWood', sfx: 'edtStaffH' },
      { f: 15, n: 2, box: [0, -220, 170, 220], dmg: 24, stun: 28, bstun: 9, kb: [60, 0], stop: 3, h: 'mid', fx: 'edtWood', sfx: 'edtStaffH' },
      { f: 21, n: 2, box: [0, -220, 170, 220], dmg: 26, stun: 30, bstun: 10, kb: [40, 0], stop: 4, h: 'mid', fx: 'edtWood', sfx: 'edtStaffH' },
      { f: 29, n: 4, seg: EDT_LEG_HIP, pad: 34, dmg: 44, stun: 36, bstun: 16, kb: [1080, -240], akb: [1080, -260], wb: true, stop: 10, h: 'mid', fx: 'edtVerdict', sfx: 'edtGong', big: 2 },
    ],
    ev: [[1, 'edtCorridor'], [29, 'edtSoleFx']],
    script(M, F, O, f) {
      if (f <= 3 && !(F.hitMask & 1)) chaseTo(F, O, 80, 640);
      edtHold(M, F, O, f, 3, 28, { dx: 94, k: 0.55, anim: 'hitHigh' });
    },
    cancel: ['X'], cw: [30, 50],
  },

  // ---------- chute ↓ ----------
  KD2: {
    name: 'Varredura de Volta', s: 6, a: 4, r: 15,
    anim: [[0, 'edtSweep'], [3, { p: 'edtSweepW', gh: 0.3 }, 'o'], [6, { p: 'edtSweep2', gh: 0.7 }, 'snap'], [10, { p: 'edtSweep2', gh: 0.3 }], [16, { p: 'edtSweepW', gh: 0 }, 'o'], [25, 'ready', 'sine']],
    script(M, F, O, f) { if (f <= 6) chaseTo(F, O, 70, 600); },
    hits: [{ f: 6, n: 4, seg: [EDT_HEEL, ['hip', 'kB', 'fB']], pad: 26, dmg: 38, stun: 24, bstun: 12, kb: [120, -380], akb: [100, -420], stop: 5, h: 'low', fx: 'edtWood', sfx: 'edtSleeve' }],
    ev: [[6, 'edtHemSweep']],
  },
  // canga: a rasteira derruba, a canga de madeira (枷) fecha no pescoço e nos pulsos e ela pisa na tábua
  KCD: {
    name: 'Canga', s: 3, a: 25, r: 26, multi: true,
    anim: [
      [0, 'edtSweep2'], [1, { p: 'edtSweepW', gh: 0.2 }, 'o'], [3, { p: 'edtSweep', gh: 0.8 }, 'snap'], [7, 'edtSweep'],
      [10, { p: 'edtDecreeW', gh: 0.4 }, 'o'], [12, { p: 'edtDecree', gh: 0.8 }, 'snap'], [17, 'edtDecree'],
      [20, { p: 'edtGateW', gh: 0.4 }, 'o'], [24, { p: 'edtSweep', hip: [10, -70], fF: [80, -6], gh: 1 }, 'snap'], [30, 'edtLand'], [40, { p: 'edtCrouch', gh: 0 }, 'o'], [52, 'ready', 'sine'],
    ],
    vel: [[0, 0], [1, 220], [5, 0], [20, 60], [24, 0]],
    hits: [
      { f: 3, n: 4, box: [0, -110, 180, 110], dmg: 34, stun: 34, bstun: 10, kb: [30, 0], stop: 4, h: 'low', fx: 'edtWood', sfx: 'edtSleeve' },
      { f: 12, n: 3, box: [0, -170, 180, 170], dmg: 40, stun: 34, bstun: 10, kb: [10, 0], stop: 5, h: 'mid', fx: 'edtBlock', sfx: 'edtCangue' },
      { f: 24, n: 4, box: [0, -170, 190, 170], dmg: 60, stun: 36, bstun: 16, kb: [80, 950], akb: [80, 1050], kd: true, gb: true, stop: 10, h: 'mid', fx: 'edtVerdict', sfx: 'edtBlockHit', big: 2 },
    ],
    ev: [[12, 'edtCangueFx'], [24, 'edtCangueStomp']],
    script(M, F, O, f) {
      if (f <= 3 && !(F.hitMask & 1)) chaseTo(F, O, 76, 640);
      edtHold(M, F, O, f, 3, 23, { dx: 90, k: 0.45, anim: f >= 12 ? 'edtCangue' : 'hitLow' });
    },
    cancel: ['X'], cw: [25, 46],
  },

  // ---------- chute ↑ ----------
  KU2: {
    name: 'Degrau de Cima', s: 8, a: 4, r: 15, landEnds: true, landLag: 6,
    anim: [[0, 'edtKnee'], [2, { p: 'edtCrouch', gh: 0.2 }, 'o'], [4, { p: 'edtTuck', gh: 0.6 }, 'o'], [8, { p: 'edtUpKick', gh: 0.8 }, 'snap'], [12, { p: 'edtUpKick', gh: 0.3 }], [22, { p: 'edtFall', gh: 0 }, 'sine'], [27, 'edtFall']],
    script(M, F, O, f) {
      if (f === 3) leapAfter(F, O, -860, 420);
      if (f >= 3 && f <= 11) chaseTo(F, O, 56, 520);
    },
    hits: [{ f: 8, n: 4, seg: EDT_LEG_HIP, pad: 26, dmg: 40, stun: 26, bstun: 12, kb: [40, -760], akb: [40, -760], stop: 5, h: 'mid', fx: 'edtWood', sfx: 'edtStaffH' }],
    ev: [[8, 'edtRiseArc']],
  },
  // chifrada: o joelho lança, a sombra do xiezhi passa por baixo e chifra para cima; ela sobe junto e desce com o calcanhar
  KCU: {
    name: 'Chifrada', s: 3, a: 28, r: 22, multi: true, landEnds: true, landLag: 10,
    anim: [
      [0, 'edtUpKick'], [1, { p: 'edtKneeW', gh: 0.2 }, 'o'], [3, { p: 'edtKnee', gh: 0.8 }, 'snap'], [7, 'edtKnee'],
      [10, { p: 'edtRise', gh: 0.6 }, 'o'], [14, 'edtRise'], [17, { p: 'edtUpKick', gh: 0.8 }, 'snap'], [21, 'edtUpKick'],
      [23, { p: 'edtGateW', fF: [30, -100], gh: 0.4 }, 'o'], [27, { p: 'edtStomp', fF: [70, 10], gh: 1 }, 'snap'], [33, 'edtStomp'], [44, { p: 'edtFall', gh: 0 }, 'sine'],
    ],
    hits: [
      { f: 3, n: 4, box: [0, -190, 170, 190], dmg: 32, stun: 30, bstun: 10, kb: [30, -500], akb: [30, -500], stop: 4, h: 'mid', fx: 'edtWood', sfx: 'edtStaffH' },
      { f: 10, n: 3, box: [-20, -220, 200, 240], dmg: 30, stun: 30, bstun: 10, kb: [10, -300], akb: [10, -300], stop: 5, h: 'mid', fx: 'edtBlock', sfx: 'edtXGore' },
      { f: 17, n: 3, box: [0, -220, 180, 240], dmg: 32, stun: 30, bstun: 10, kb: [10, -300], akb: [10, -300], stop: 4, h: 'mid', fx: 'edtWood', sfx: 'edtStaffL' },
      { f: 27, n: 4, box: [-10, -200, 200, 260], dmg: 50, stun: 36, bstun: 16, kb: [160, 1100], akb: [160, 1100], gb: true, stop: 10, h: 'high', fx: 'edtVerdict', sfx: 'edtStaffH', big: 2 },
    ],
    ev: [[10, 'edtBeastHorn'], [27, 'edtHeelDrop']],
    script(M, F, O, f) {
      if (f <= 3 && !(F.hitMask & 1)) chaseTo(F, O, 70, 600);
      if (F.hitMask & 1) edtClimb(M, F, O, f, 8, 18, 240);
      if (f === 25) { F.vy = 300; F.vx = 0; }
      edtHold(M, F, O, f, 4, 26, { dx: 74, dy: -20, k: 0.5 });
    },
    cancel: ['X'], cw: [28, 46],
  },

  // ---------- chute ← ----------
  KB2: {
    name: 'Gancho de Tornozelo', s: 8, a: 3, r: 15,
    anim: [[0, { p: 'edtHeel', turn: 2 }], [3, { p: 'edtSweepW', turn: 2, gh: 0.3 }, 'o'], [8, { p: 'edtHook2', turn: 2, gh: 0.7 }, 'snap'], [11, { p: 'edtHook2', turn: 2, gh: 0.3 }], [17, { p: 'edtSweepW', turn: 2, gh: 0 }, 'o'], [26, { p: 'ready', turn: 2 }, 'sine']],
    vel: [[0, 0], [3, 200], [9, 0]],
    hits: [{ f: 8, n: 3, seg: EDT_LEG, pad: 24, dmg: 38, stun: 24, bstun: 12, kb: [0, 0], pullTo: 88, stop: 5, h: 'low', fx: 'edtWood', sfx: 'edtSleeve' }],
    ev: [[8, 'edtHemSweep']],
  },
  // portão do yamen: giro que puxa, ela passa por baixo do braço e as duas folhas vermelhas de tachas fecham no oponente
  KCB: {
    name: 'Portão do Yamen', s: 3, a: 27, r: 26, multi: true,
    anim: [
      [0, 'edtHook2'], [1, { p: 'edtHeelW', turn: 0.5 }, 'i2'], [3, { p: 'edtHeel', turn: 1, gh: 0.7 }, 'snap'], [7, { p: 'edtHeel', turn: 1.2 }],
      [9, { p: 'edtDash', turn: 2, rot: 0 }, 'o'], [13, { p: 'edtCrouch', turn: 2 }], [16, { p: 'edtSleeve', turn: 2, gh: 0.8 }, 'snap'], [20, { p: 'edtSleeve', turn: 2 }],
      [22, { p: 'edtGateW', turn: 2, gh: 0.4 }, 'o'], [26, { p: 'edtGate', turn: 2, gh: 1 }, 'snap'], [32, { p: 'edtGate', turn: 2 }], [42, { p: 'edtGateW', turn: 2, gh: 0 }, 'o'], [56, { p: 'ready', turn: 2 }, 'sine'],
    ],
    vel: [[0, 0], [1, 200], [5, 0], [25, 0], [26, 420], [30, 0]],
    noPush: [3, 22],
    hits: [
      { f: 3, n: 4, box: [0, -180, 170, 180], dmg: 34, stun: 34, bstun: 10, kb: [0, 0], stop: 4, h: 'high', fx: 'edtWood', sfx: 'edtSleeve' },
      { f: 16, n: 3, box: [0, -180, 180, 180], dmg: 40, stun: 34, bstun: 10, kb: [20, 0], stop: 5, h: 'mid', fx: 'edtBlock', sfx: 'edtGate' },
      { f: 26, n: 4, seg: EDT_LEG_HIP, pad: 36, dmg: 64, stun: 36, bstun: 16, kb: [1060, -280], akb: [1060, -300], wb: true, stop: 10, h: 'mid', fx: 'edtVerdict', sfx: 'edtGate', big: 2 },
    ],
    ev: [[3, 'edtSleeveFx'], [16, 'edtGateClose'], [26, 'edtGateSlam']],
    script(M, F, O, f) {
      if (f <= 3 && !(F.hitMask & 1)) chaseTo(F, O, 76, 600);
      if (f === 11 && (F.hitMask & 1)) crossUp(M, F, O, 84);
      edtFreeze(F, O, f, 3, 12);
      if (f >= 13) edtHold(M, F, O, f, 13, 25, { dx: 90, k: 0.5, anim: 'hitMid' });
    },
    cancel: ['X'], cw: [27, 46],
  },
});
