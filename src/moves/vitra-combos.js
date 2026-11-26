// Vitra, a Sopradora de Vidro — sequências de leve e de chute (etapa 2 e combo fluido de cada direção) com coreografia
// de bailarina-vidreira casada às 10 esculturas de vitral e chumbo, e o cadastro final em CHAR_DEFS.vitra.
'use strict';

function vtrShove(F, O, dx) {
  const lim = vtrLim();
  O.x = clamp(O.x + F.face * dx, -lim, lim);
  O.vx = 0;
}

function vtrThrough(M, F, O, f, f0, f1, gap) {
  if (f < f0 || f > f1) return;
  const fresh = f === f0 || (F.vtrThF !== f - 1 && F.vtrThF !== f);
  F.vtrThF = f;
  if (fresh) {
    const side = sgn(O.x - F.x) || F.face, lim = vtrLim();
    F.vtrPx0 = F.x;
    F.vtrPx1 = clamp(O.x + side * gap, -lim, lim);
  }
  const u = Ease.io((f - f0 + 1) / (f1 - f0 + 1));
  vtrGoTo(F, lerp(F.vtrPx0, F.vtrPx1, u), 0);
  F.noPush = 1;
  if (f === f1) { F.vx = 0; F.noPush = 0; }
  void M;
}

function vtrCarryFresh(F, f, f0, f1) {
  return f >= f0 && f <= f1 && (f === f0 || (F.vtrCf !== f - 1 && F.vtrCf !== f));
}

function vtrCarry(F, O, f, f0, f1, y1, dx, dy, ease) {
  if (f < f0 || f > f1) return;
  if (vtrCarryFresh(F, f, f0, f1)) { F.vtrCy0 = F.y; F.vtrCx0 = F.x; }
  F.vtrCf = f;
  const u = (Ease[ease || 'o'])((f - f0 + 1) / (f1 - f0 + 1));
  vtrGoTo(F, F.vtrCx0, lerp(F.vtrCy0, y1, u));
  vtrHoldAt(O, F.x + F.face * dx, F.y + dy, 0.6, 'vtrDomed');
}

Object.assign(VTR_DEF.poses, vtrPoses({
  // Etapas 2
  vtrThread2: { hip: [28, -64], ln: 30, hd: -14, hF: [58, -6], hB: [-34, 8], fF: [72, 0], fB: [-36, -8], sa: -4, sg: 26, sbw: 0, glow: 0.6, aux: 1 },
  vtrSilicaLow2: { hip: [18, -46], ln: 40, hd: -14, hF: [52, 26], hB: [-28, 12], fF: [64, 0], fB: [-44, 0], sa: 16, sg: 30, sbw: 0, glow: 0.6, aux: 0.8 },
  vtrTorchUp2: { hip: [0, -92], ln: -10, hd: -18, hF: [46, -38], hB: [-28, -6], fF: [22, -40], fB: [-14, -20], sa: -46, sg: 36, sbw: 0, glow: 0.6, aux: 1 },
  vtrRetreat2: { hip: [16, -70], ln: 20, hd: -8, hF: [54, -8], hB: [-26, 8], fF: [52, 0], fB: [-36, -4], sa: -4, sg: 30, sbw: 0, glow: 0.6, aux: 0.9 },
  vtrStepKick2: { hip: [14, -84], ln: -6, hd: -4, hF: [28, -12], hB: [-28, 4], fF: [-18, 0], fB: [62, -38], sa: -28, sg: 48, sbw: 0, aux: 0.7 },
  vtrBootLunge: { hip: [12, -94], ln: -24, hd: 4, hF: [12, 8], hB: [-34, -2], fF: [90, -56], fB: [32, -36], sa: -36, sg: 50, sbw: 0, aux: 1 },
  vtrScoopW: { hip: [-6, -58], ln: 22, hd: -6, hF: [30, 20], hB: [-20, 16], fF: [34, 0], fB: [-42, 0], sa: 20, sg: 46, sbw: 0 },
  vtrScoop: { hip: [4, -70], ln: -12, hd: -6, hF: [38, -8], hB: [-32, 4], fF: [88, -32], fB: [-24, 0], sa: -24, sg: 38, sbw: 0, glow: 0.5, aux: 0.9 },
  vtrAirChaseKick: { hip: [0, -92], ln: -24, hd: -12, hF: [18, -18], hB: [-28, 8], fF: [64, -82], fB: [-8, -20], sa: -48, sg: 46, sbw: 0, aux: 1 },
  vtrBrassHook: { hip: [14, -78], ln: 16, hd: -6, hF: [56, -8], hB: [-30, 8], fF: [52, 0], fB: [-38, -4], sa: -6, sg: 28, sbw: 0, glow: 0.7, aux: 0.9 },

  // LCF — Galeria dos Espelhos
  vtrMirrorA: { hip: [20, -68], ln: 22, hd: -10, hF: [56, -14], hB: [-30, -8], fF: [58, 0], fB: [-38, -8], sa: -14, sg: 30, sbw: 0, glow: 0.8, aux: 1 },
  vtrMirrorB: { hip: [22, -68], ln: 26, hd: -10, hF: [48, 12], hB: [-26, -14], fF: [60, 0], fB: [-38, -6], sa: 14, sg: 30, sbw: 0, glow: 0.9, aux: 1 },
  vtrMirrorBreak: { hip: [32, -62], ln: 34, hd: -16, hF: [60, -4], hB: [-40, -10], fF: [78, 0], fB: [-40, -8], sa: 0, sg: 24, sbw: 0, glow: 1, aux: 1 },

  // LCD — Cacos no Chão (Ampulheta de Vidro e Chumbo)
  vtrShardSweepA: { hip: [14, -46], ln: 42, hd: -12, hF: [52, 26], hB: [-28, 10], fF: [64, 0], fB: [-44, 0], sa: 22, sg: 30, sbw: 0, glow: 0.8, aux: 0.9 },
  vtrShardLift: { hip: [6, -86], ln: -10, hd: -20, hF: [42, -46], hB: [-30, -8], fF: [42, 0], fB: [-30, -8], sa: -72, sg: 34, sbw: 0, glow: 0.95, aux: 1 },
  vtrShardSlamW: { hip: [0, -94], ln: -16, hd: -14, hF: [24, -54], hB: [6, -46], fF: [36, -18], fB: [-20, -8], sa: -106, sg: 44, sb: 12, sbw: 1, glow: 0.95 },
  vtrShardSlam: { hip: [20, -52], ln: 44, hd: -8, hF: [54, 26], hB: [18, 24], fF: [64, 0], fB: [-40, 0], sa: 34, sg: 30, sb: 8, sbw: 1, glow: 1, aux: 1 },

  // LCU — Cúpula de Cristal (Lustre Imperial)
  vtrDomeUp: { hip: [0, -94], ln: -6, hd: -22, hF: [34, -48], hB: [-26, -34], fF: [14, -30], fB: [-12, -16], sa: -82, sg: 36, sbw: 0, glow: 0.95, aux: 1 },
  vtrDomeCrank: { hip: [0, -90], ln: 30, hd: -8, hF: [48, 18], hB: [16, 20], fF: [-22, -40], fB: [-36, -28], sa: 48, sg: 30, sb: 8, sbw: 1, glow: 1, aux: 1 },

  // LCB — Prisma Inverso
  vtrPrismGlide: { hip: [6, -62], ln: 28, hd: -12, hF: [44, -4], hB: [-38, -8], fF: [42, 0], fB: [-46, -10], sa: -6, sg: 38, sbw: 0, glow: 0.9, aux: 1, vis: 0.8 },

  // KC — Valsa de Murano (Cálice Espiral)
  vtrWaltzCrane: { hip: [-2, -84], ln: -8, hd: -6, hF: [30, -18], hB: [-28, -14], fF: [24, -36], fB: [-24, 0], sa: -42, sg: 46, sbw: 0, glow: 0.65, aux: 0.8 },
  vtrWaltzKickA: { hip: [6, -84], ln: -24, hd: 4, hF: [22, -12], hB: [-38, -6], fF: [88, -56], fB: [-24, 0], sa: -38, sg: 48, sbw: 0, glow: 0.8, aux: 1 },
  vtrWaltzKickB: { hip: [6, -84], ln: -24, hd: 4, hF: [-24, -10], hB: [28, -8], fF: [-24, 0], fB: [88, -56], sa: -46, sg: 48, sbw: 0, glow: 0.8, aux: 1 },
  vtrWaltzFin: { hip: [14, -84], ln: -28, hd: 6, hF: [24, -14], hB: [-42, -10], fF: [96, -68], fB: [-26, 0], sa: -48, sg: 46, sbw: 0, glow: 1, aux: 1 },

  // KCF — Ponteira Viva (Passarela de Painéis de Vitral)
  vtrPointStepW: { hip: [-8, -82], ln: 10, hd: -6, hF: [28, -6], hB: [-30, -10], fF: [28, -28], fB: [-34, -8], sa: -18, sg: 46, sbw: 0, glow: 0.65, aux: 0.7 },
  vtrPointStepA: { hip: [12, -88], ln: -18, hd: 2, hF: [46, -12], hB: [-36, -6], fF: [86, -48], fB: [-24, -14], sa: -8, sg: 32, sbw: 0, glow: 0.9, aux: 1 },
  vtrPointStepB: { hip: [14, -90], ln: -22, hd: 4, hF: [48, -14], hB: [-38, -10], fF: [-18, -18], fB: [88, -54], sa: -12, sg: 32, sbw: 0, glow: 0.95, aux: 1 },

  // KCD — Gota Partida (Lágrima do Príncipe Rupert: trisca a ponta da cauda com o calcanhar!)
  vtrRupertPoise: { hip: [-4, -82], ln: -6, hd: 8, hF: [34, -16], hB: [-28, -12], fF: [22, -18], fB: [-26, 0], sa: -28, sg: 44, sbw: 0, glow: 0.75, aux: 0.8 },
  vtrRupertNickW: { hip: [-6, -80], ln: 14, hd: 10, hF: [26, -8], hB: [-24, 6], fF: [24, 0], fB: [-34, -34], sa: -20, sg: 46, sbw: 0, glow: 0.85, aux: 0.85 },
  vtrRupertNick: { hip: [4, -84], ln: 24, hd: 14, hF: [32, -18], hB: [-20, 12], fF: [24, 0], fB: [-78, -24], sa: -36, sg: 44, sbw: 0, glow: 1, aux: 1 },
  vtrDropVault: { hip: [0, -94], ln: -18, hd: -14, hF: [30, -44], hB: [-26, -36], fF: [20, -14], fB: [-12, -40], sa: -68, sg: 44, sbw: 0, glow: 1, aux: 1 },

  // KCU — Vitral Alto (Oculus de Observatório)
  vtrHighKickA: { hip: [0, -92], ln: -22, hd: -10, hF: [20, -16], hB: [-28, 8], fF: [72, -74], fB: [-10, -20], sa: -40, sg: 46, sbw: 0, glow: 0.8, aux: 1 },
  vtrHighKickB: { hip: [0, -92], ln: -22, hd: -10, hF: [-18, -18], hB: [24, 8], fF: [-10, -20], fB: [72, -74], sa: -52, sg: 46, sbw: 0, glow: 0.8, aux: 1 },
  vtrHighAxeW: { hip: [0, -94], ln: -22, hd: -18, hF: [28, -32], hB: [-26, -24], fF: [32, -150], fB: [-10, -20], sa: -78, sg: 46, sbw: 0, glow: 0.95, aux: 0.9 },
  vtrHighAxe: { hip: [0, -88], ln: 26, hd: 8, hF: [28, 16], hB: [-26, 6], fF: [64, -10], fB: [-14, -28], sa: 30, sg: 40, sbw: 0, glow: 1, aux: 1 },

  // KCB — Fio de Sílica (Fita em Oito ∞)
  vtrSilicaHold: { hip: [6, -78], ln: 8, hd: -6, hF: [52, -14], hB: [-24, 8], fF: [44, 0], fB: [-38, 0], sa: -8, sg: 32, sbw: 0, glow: 0.85, aux: 0.75 },
  vtrSilicaOrbit: { hip: [-8, -82], ln: -20, hd: 8, hF: [52, -22], hB: [44, -14], fF: [38, -20], fB: [-28, -6], sa: -18, sg: 34, sb: 10, sbw: 1, glow: 0.95, aux: 1 },
}));

Object.assign(MOVES.vitra, {
  // ================= leve →: Galeria dos Espelhos =================
  LF2: {
    name: 'Fio Duplo', s: 6, a: 3, r: 15,
    anim: [[0, 'vtrThread'], [2, { p: 'vtrThreadW', gh: 0.3 }, 'o'], [6, { p: 'vtrThread2', gh: 0.8 }, 'snap'], [9, { p: 'vtrThread2', gh: 0.3 }], [16, { p: 'vtrThreadEnd', gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 640], [7, 240], [10, 0]],
    hits: [{ f: 6, n: 3, seg: VTR_PIPE, pad: 20, dmg: 30, stun: 21, bstun: 11, kb: [200, 0], stop: 4, h: 'mid', fx: 'vtrTingHit', sfx: 'vtrTing' }],
    ev: [[6, 'vtrThrustFx']],
  },
  LCF: {
    name: 'Galeria dos Espelhos', s: 3, a: 24, r: 24, multi: true,
    anim: [
      [0, 'vtrThread2'], [1, { p: 'vtrThreadW', gh: 0.3 }, 'o'], [3, { p: 'vtrMirrorA', gh: 0.75 }, 'snap'],
      [7, 'vtrThreadW', 'o'], [10, { p: 'vtrMirrorB', gh: 0.8 }, 'snap'],
      [14, 'vtrThreadW', 'o'], [17, { p: 'vtrMirrorA', gh: 0.85 }, 'snap'],
      [21, { p: 'vtrShatterW', gh: 0.5 }, 'o'], [24, { p: 'vtrMirrorBreak', gh: 1 }, 'snap'],
      [30, { p: 'vtrShatterOver', gh: 0.38 }, 'o'], [39, { p: 'vtrShatterEnd', gh: 0 }, 'sine'], [51, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: VTR_PIPE, pad: 24, dmg: 22, stun: 28, bstun: 10, kb: [35, 0], stop: 3, h: 'mid', fx: 'vtrRubyHit', sfx: 'vtrTing' },
      { f: 10, n: 3, box: [0, -175, 175, 175], dmg: 22, stun: 28, bstun: 9, kb: [0, 0], stop: 3, h: 'mid', fx: 'vtrCobaltHit', sfx: 'vtrTing' },
      { f: 17, n: 3, box: [0, -175, 175, 175], dmg: 22, stun: 28, bstun: 9, kb: [0, 0], stop: 3, h: 'mid', fx: 'vtrAmberHit', sfx: 'vtrTing' },
      { f: 24, n: 4, box: [-10, -185, 210, 185], dmg: 60, stun: 36, bstun: 16, kb: [960, -300], akb: [960, -320], wb: true, stop: 10, h: 'mid', fx: 'vtrRoseHit', sfx: 'vtrShatter', big: 2 },
    ],
    noPush: [4, 25],
    ev: [[3, 'vtrComboMirrorsFx'], [10, 'vtrMirrorStepFx'], [17, 'vtrMirrorStepFx'], [24, 'vtrComboMirrorsBurstFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 82, 560);
      if (!vtrCanHold(F, O)) return;
      if (f >= 4 && f <= 22) { vtrShove(F, O, 4.0); vtrPin(M, F, O, f, 4, 22, 'hitMid'); chaseTo(F, O, 78, 420); }
    },
    cancel: ['X'], cw: [28, 46],
  },

  // ================= leve ↓: Cacos no Chão (Ampulheta Gigante) =================
  LD2: {
    name: 'Varredura de Chumbo', s: 6, a: 3, r: 15,
    anim: [[0, 'vtrSilicaLow'], [3, { p: 'vtrSilicaLowW', gh: 0.3 }, 'o'], [6, { p: 'vtrSilicaLow2', gh: 0.8 }, 'snap'], [9, 'vtrSilicaLow2'], [16, { p: 'vtrSilicaLowW', gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 300], [7, 0]],
    hits: [{ f: 6, n: 3, seg: VTR_PIPE, pad: 22, dmg: 28, stun: 21, bstun: 11, kb: [140, 0], stop: 4, h: 'low', fx: 'vtrTingHit', sfx: 'vtrTing' }],
    ev: [[6, 'vtrLowSweepFx']],
  },
  LCD: {
    name: 'Cacos no Chão', s: 3, a: 30, r: 22, multi: true,
    anim: [
      [0, 'vtrSilicaLow2'], [1, { p: 'vtrSilicaLowW', gh: 0.3 }, 'o'], [3, { p: 'vtrShardSweepA', gh: 0.9 }, 'snap'],
      [7, 'vtrSilicaLowW', 'o'], [10, { p: 'vtrShardSweepA', gh: 0.9, sa: 12 }, 'snap'],
      [14, { p: 'vtrRiseArcW', gh: 0.4 }, 'o'], [18, { p: 'vtrShardLift', gh: 0.9 }, 'snap'],
      [25, { p: 'vtrShardSlamW', gh: 0.6 }, 'o'], [30, { p: 'vtrShardSlam', gh: 1 }, 'snap'],
      [36, { p: 'vtrTipTapOver', gh: 0.35 }, 'o'], [44, { p: 'vtrLand', gh: 0 }, 'sine'], [55, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 4, box: [0, -85, 195, 85], dmg: 24, stun: 28, bstun: 10, kb: [0, 0], stop: 4, h: 'low', fx: 'vtrTingHit', sfx: 'vtrTing' },
      { f: 10, n: 3, box: [-20, -85, 205, 85], dmg: 24, stun: 28, bstun: 10, kb: [0, 0], stop: 4, h: 'low', fx: 'vtrRubyHit', sfx: 'vtrTing' },
      { f: 18, n: 3, box: [-40, -240, 220, 240], dmg: 20, stun: 32, bstun: 10, kb: [0, -600], akb: [0, -600], stop: 4, h: 'mid', fx: 'vtrCobaltHit', sfx: 'vtrTing' },
      { f: 30, n: 4, box: [-60, -330, 240, 330], dmg: 56, stun: 36, bstun: 16, kb: [100, 960], akb: [120, 1100], gb: true, stop: 10, h: 'high', fx: 'vtrGlassHeavy', sfx: 'vtrShatter', big: 2 },
    ],
    noPush: [2, 29],
    ev: [[3, 'vtrComboHourglassFx'], [10, 'vtrLowSweepFx'], [18, 'vtrHourglassFlipFx'], [30, 'vtrComboHourglassBurstFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 74, 560);
      if (!vtrCanHold(F, O)) return;
      if (f >= 3 && f <= 12) chaseTo(F, O, 56, 480);
      if (f >= 4 && f <= 17) vtrPin(M, F, O, f, 4, 17, 'hitLow');
      if (f >= 19 && f <= 29) vtrHoldAt(O, F.x + F.face * 64, lerp(-60, -210, Ease.o(Math.min(1, (f - 18) / 7))), 0.5, 'vtrDomed');
      if (f >= 13 && f <= 29) F.vx = 0;
    },
    cancel: ['X'], cw: [34, 50],
  },

  // ================= leve ↑: Cúpula de Cristal (Lustre Imperial) =================
  LU2: {
    name: 'Sopro que Sobe', s: 7, a: 4, r: 19, landEnds: true, landLag: 6,
    anim: [[0, 'vtrTorchTop'], [2, { p: 'vtrCrouch', gh: 0.2 }, 'o'], [4, { p: 'vtrTuck', gh: 0.6 }, 'o'], [7, { p: 'vtrTorchUp2', gh: 0.8 }, 'snap'], [11, { p: 'vtrTorchUp2', gh: 0.3 }], [20, { p: 'vtrFall', gh: 0 }, 'sine'], [30, 'vtrFall']],
    script(M, F, O, f) {
      if (f === 3) leapAfter(F, O, -800, 440);
      if (f >= 3 && f <= 10) chaseTo(F, O, 64, 520);
      void M;
    },
    hits: [{ f: 7, n: 4, seg: VTR_PIPE, pad: 26, dmg: 30, stun: 26, bstun: 12, kb: [55, -760], akb: [50, -780], stop: 4, h: 'mid', fx: 'vtrTingHit', sfx: 'vtrTing' }],
    ev: [[7, 'vtrUpArcFx']],
  },
  LCU: {
    name: 'Cúpula de Cristal', s: 3, a: 25, r: 24, multi: true, landEnds: true, landLag: 10,
    anim: [
      [0, 'vtrTorchUp2'], [1, { p: 'vtrAirPokeW', gh: 0.3 }, 'o'], [3, { p: 'vtrAirPoke', gh: 0.8 }, 'snap'],
      [6, { p: 'vtrDomeUp', gh: 0.85 }, 'o'], [14, { p: 'vtrDomeUp', gh: 1, turn: 1 }, 'sine'],
      [18, { p: 'vtrTuck', rot: 90, turn: 2, gh: 0.65 }, 'o'], [23, { p: 'vtrBellDomeW', rot: 0, turn: 2, gh: 0.85 }, 'o'],
      [27, { p: 'vtrDomeCrank', turn: 2, gh: 1 }, 'snap'], [33, { p: 'vtrDomeCrank', turn: 2, gh: 0.4 }],
      [42, { p: 'vtrFall', turn: 2, gh: 0 }, 'sine'], [52, { p: 'vtrFall', turn: 2 }],
    ],
    hits: [
      { f: 3, n: 3, seg: VTR_PIPE, pad: 30, dmg: 22, stun: 30, kb: [20, -300], akb: [20, -300], stop: 3, h: 'mid', fx: 'vtrTingHit', sfx: 'vtrTing' },
      { f: 8, n: 3, box: [-40, -210, 205, 265], dmg: 20, stun: 30, kb: [0, 0], akb: [0, -10], stop: 3, h: 'mid', fx: 'vtrCobaltHit', sfx: 'vtrBlow' },
      { f: 13, n: 3, box: [-40, -210, 205, 265], dmg: 20, stun: 30, kb: [0, 0], akb: [0, -10], stop: 3, h: 'mid', fx: 'vtrAmberHit', sfx: 'vtrBlow' },
      { f: 27, n: 4, box: [-60, -190, 245, 305], dmg: 60, stun: 36, kb: [120, 960], akb: [120, 1100], gb: true, stop: 10, h: 'high', fx: 'vtrRoseHit', sfx: 'vtrShatter', big: 2 },
    ],
    ev: [[3, 'vtrTipArcFx'], [6, 'vtrComboChandelierFx'], [27, 'vtrComboChandelierBurstFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 64, 520);
      if (!vtrCanHold(F, O)) return;
      if (vtrCarryFresh(F, f, 4, 14)) F.vtrTopY = Math.min(F.y - 290, -330);
      vtrCarry(F, O, f, 4, 14, F.vtrTopY || -330, 62, -45, 'o');
      if (f >= 15 && f <= 22) { vtrGoTo(F, F.x, (F.vtrTopY || -330) - 36 * Math.sin(Math.PI * (f - 14) / 8)); vtrHoldAt(O, O.x, O.y, 0.3, 'vtrDomed'); }
      if (f >= 23 && f <= 29) {
        const u = (f - 22) / 7;
        vtrGoTo(F, F.x + F.face * 4, lerp((F.vtrTopY || -330) - 20, -12, Ease.i2(u)));
        if (f <= 26) vtrHoldAt(O, F.x + F.face * 60, Math.min(-2, F.y + 56), 0.5, 'airHit');
      }
      void M;
    },
    cancel: ['X'], cw: [31, 48],
  },

  // ================= leve ←: Prisma Inverso =================
  LB2: {
    name: 'Laçada de Sílica', s: 8, a: 4, r: 17,
    anim: [[0, 'vtrRetreatBack'], [3, { p: 'vtrRetreatW', gh: 0.2 }, 'o'], [8, { p: 'vtrRetreat2', gh: 0.8 }, 'snap'], [11, { p: 'vtrRetreat2', gh: 0.3 }], [17, { p: 'vtrRetreatBack', gh: 0.2 }, 'o'], [29, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [3, 560], [8, 160], [10, 0], [14, -100], [18, 0]],
    hits: [{ f: 8, n: 4, seg: VTR_PIPE, pad: 22, dmg: 28, stun: 26, bstun: 12, kb: [0, 0], pullTo: 84, stop: 4, h: 'mid', fx: 'vtrTingHit', sfx: 'vtrTing' }],
    ev: [[8, 'vtrTipArcFx']],
  },
  LCB: {
    name: 'Prisma Inverso', s: 3, a: 25, r: 26, multi: true,
    anim: [
      [0, 'vtrRetreat2'], [1, { p: 'vtrPokeW', gh: 0.2 }, 'o'], [3, { p: 'vtrPoke', gh: 0.8 }, 'snap'],
      [5, { p: 'vtrPrismGlide', turn: 0.4, gh: 0.8 }, 'o'], [9, { p: 'vtrPrismGlide', turn: 1, gh: 1 }, 'l'],
      [13, { p: 'vtrPrismGlide', turn: 1.8, gh: 1 }, 'l'], [17, { p: 'vtrPrismGlide', vis: 1, turn: 3, gh: 0.7 }, 'o'],
      [20, { p: 'vtrShatterW', turn: 3, gh: 0.5 }, 'o'], [24, { p: 'vtrMirrorBreak', turn: 3, gh: 1 }, 'snap'],
      [30, { p: 'vtrShatterOver', turn: 3, gh: 0.35 }, 'o'], [40, { p: 'vtrPokeEnd', turn: 3, gh: 0 }, 'sine'], [54, { p: 'ready', turn: 3 }, 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: VTR_PIPE, pad: 24, dmg: 22, stun: 30, bstun: 10, kb: [0, 0], stop: 3, h: 'mid', fx: 'vtrTingHit', sfx: 'vtrTing' },
      { f: 8, n: 3, box: [-130, -200, 260, 200], dmg: 20, stun: 30, bstun: 10, kb: [0, 0], stop: 3, h: 'mid', fx: 'vtrCobaltHit', sfx: 'vtrTing' },
      { f: 14, n: 3, box: [-130, -200, 260, 200], dmg: 20, stun: 30, bstun: 10, kb: [0, 0], stop: 3, h: 'mid', fx: 'vtrRubyHit', sfx: 'vtrTing' },
      { f: 24, n: 4, box: [-20, -210, 235, 210], dmg: 62, stun: 36, bstun: 16, kb: [940, -260], akb: [940, -280], wb: true, stop: 10, h: 'mid', fx: 'vtrRoseHit', sfx: 'vtrShatter', big: 2 },
    ],
    noPush: [4, 23],
    ev: [[3, 'vtrTipArcFx'], [5, 'vtrComboPrismFx'], [24, 'vtrComboPrismBurstFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 82, 560);
      if (!vtrCanHold(F, O)) return;
      vtrPin(M, F, O, f, 4, 23, 'cineSpin');
      vtrThrough(M, F, O, f, 6, 16, 98);
      if (f >= 17 && f <= 20) vtrFaceO(F, O);
      if (f >= 21 && f <= 24) F.vx = F.face * 160;
    },
    cancel: ['X'], cw: [28, 50],
  },

  // ================= chute parado: Valsa de Murano (Cálice Espiral) =================
  K2: {
    name: 'Giro de Salto', s: 7, a: 4, r: 17,
    anim: [[0, 'vtrStepKick'], [3, { p: 'vtrStepKickW', fB: [20, -28], fF: [30, 0] }, 'o'], [7, { p: 'vtrStepKick2', gh: 0.7 }, 'snap'], [11, { p: 'vtrStepKick2', gh: 0.3 }], [18, { p: 'vtrStepKickW', gh: 0 }, 'o'], [28, 'ready', 'sine']],
    vel: [[0, 0], [3, 320], [8, 140], [11, 0]],
    hits: [{ f: 7, n: 4, seg: VTR_HEEL_HIP, pad: 22, dmg: 40, stun: 23, bstun: 13, kb: [320, 0], stop: 5, h: 'mid', fx: 'vtrTingHit', sfx: 'vtrTing' }],
    ev: [[7, 'vtrKickGlintFx']],
  },
  KC: {
    name: 'Valsa de Murano', s: 3, a: 27, r: 22, multi: true,
    anim: [
      [0, 'vtrStepKick2'], [1, { p: 'vtrWaltzCrane', turn: 0, gh: 0.25 }, 'o'], [3, { p: 'vtrWaltzKickA', turn: 0, gh: 0.8 }, 'snap'],
      [6, { p: 'vtrWaltzCrane', turn: 0.6, gh: 0.5 }, 'o'], [8, { p: 'vtrWaltzKickB', turn: 1, gh: 0.8 }, 'snap'],
      [11, { p: 'vtrWaltzCrane', turn: 1.6, gh: 0.5 }, 'o'], [13, { p: 'vtrWaltzKickA', turn: 2, gh: 0.85 }, 'snap'],
      [16, { p: 'vtrWaltzCrane', turn: 2.6, gh: 0.5 }, 'o'], [18, { p: 'vtrWaltzKickB', turn: 3, gh: 0.85 }, 'snap'],
      [22, { p: 'vtrWaltzCrane', turn: 3.55, hip: [-10, -84], gh: 0.45 }, 'o'],
      [26, { p: 'vtrWaltzFin', turn: 4, gh: 1 }, 'snap'], [31, { p: 'vtrWaltzFin', turn: 4 }],
      [39, { p: 'vtrMuranoKickEnd', turn: 4, gh: 0 }, 'o'], [52, { p: 'ready', turn: 4 }, 'sine'],
    ],
    hits: [
      { f: 3, n: 2, seg: VTR_LEG, pad: 24, dmg: 22, stun: 24, bstun: 10, kb: [35, 0], stop: 3, h: 'mid', fx: 'vtrRubyHit', sfx: 'vtrTing' },
      { f: 8, n: 2, box: [-20, -170, 180, 170], dmg: 20, stun: 24, bstun: 9, kb: [0, 0], stop: 3, h: 'mid', fx: 'vtrCobaltHit', sfx: 'vtrTing' },
      { f: 13, n: 2, box: [-20, -170, 180, 170], dmg: 20, stun: 24, bstun: 9, kb: [0, 0], stop: 3, h: 'mid', fx: 'vtrAmberHit', sfx: 'vtrTing' },
      { f: 18, n: 2, box: [-20, -170, 180, 170], dmg: 20, stun: 26, bstun: 9, kb: [0, 0], stop: 3, h: 'mid', fx: 'vtrRubyHit', sfx: 'vtrTing' },
      { f: 26, n: 4, seg: VTR_LEG_HIP, pad: 30, dmg: 58, stun: 36, bstun: 16, kb: [920, -360], akb: [920, -380], wb: true, stop: 10, h: 'mid', fx: 'vtrRoseHit', sfx: 'vtrShatter', big: 2 },
    ],
    noPush: [4, 25],
    ev: [[3, 'vtrComboGobletFx'], [8, 'vtrWaltzArcFx'], [13, 'vtrWaltzArcFx'], [18, 'vtrWaltzArcFx'], [26, 'vtrComboGobletBurstFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 84, 560);
      if (!vtrCanHold(F, O)) return;
      vtrPin(M, F, O, f, 4, 25, 'hitMid');
      if (f >= 4 && f <= 22) chaseTo(F, O, 80, 240);
      if (f >= 24 && f <= 27) F.vx = F.face * 260;
    },
    cancel: ['X'], cw: [30, 48],
  },

  // ================= chute →: Ponteira Viva (Passarela de Vitral) =================
  KF2: {
    name: 'Estocada de Bota', s: 7, a: 5, r: 18,
    anim: [[0, 'vtrMuranoKick'], [3, { p: 'vtrMuranoKickW', gh: 0.3 }, 'o'], [7, { p: 'vtrBootLunge', gh: 0.8 }, 'snap'], [12, { p: 'vtrBootLunge', gh: 0.3 }], [19, { p: 'vtrLand', gh: 0 }, 'o'], [30, 'ready', 'sine']],
    vel: [[0, 0], [3, 760], [10, 500], [14, 0]],
    impulse: [[4, -400]],
    hits: [{ f: 7, n: 5, seg: [VTR_LEG, VTR_HEEL], pad: 22, dmg: 40, stun: 22, bstun: 13, kb: [360, 0], akb: [360, -200], stop: 5, h: 'mid', fx: 'vtrTingHit', sfx: 'vtrTing' }],
    ev: [[7, 'vtrKickGlintFx']],
  },
  KCF: {
    name: 'Ponteira Viva', s: 3, a: 26, r: 24, multi: true,
    anim: [
      [0, 'vtrBootLunge'], [1, { p: 'vtrPointStepW', gh: 0.3 }, 'o'], [3, { p: 'vtrPointStepA', gh: 0.85 }, 'snap'],
      [7, { p: 'vtrPointStepW', gh: 0.35 }, 'o'], [12, { p: 'vtrPointStepB', gh: 0.9 }, 'snap'],
      [16, { p: 'vtrShatterW', gh: 0.55, glow: 0.95 }, 'o'],
      [22, { p: 'vtrShatterP', gh: 1, glow: 1 }, 'snap'], [28, { p: 'vtrShatterOver', gh: 0.4 }, 'o'],
      [38, { p: 'vtrShatterEnd', gh: 0 }, 'sine'], [52, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: [VTR_LEG_HIP, VTR_PIPE], pad: 28, dmg: 28, stun: 32, bstun: 10, kb: [40, 0], stop: 4, h: 'mid', fx: 'vtrRubyHit', sfx: 'vtrTing' },
      { f: 12, n: 3, box: [0, -180, 195, 180], dmg: 30, stun: 32, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'vtrCobaltHit', sfx: 'vtrTing' },
      { f: 22, n: 4, box: [-10, -200, 225, 200], dmg: 78, stun: 36, bstun: 16, kb: [1000, -280], akb: [1000, -300], wb: true, stop: 10, h: 'mid', fx: 'vtrAmberHit', sfx: 'vtrShatter', big: 2 },
    ],
    noPush: [4, 24],
    ev: [[2, 'vtrComboRunwayFx'], [3, 'vtrRunwayPanelFx'], [12, 'vtrRunwayPanelFx'], [22, 'vtrComboRunwayBurstFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 84, 620);
      if (!vtrCanHold(F, O)) return;
      if (f >= 4 && f <= 21) {
        vtrShove(F, O, 2.8);
        const stepH = f <= 18 ? -32 * Math.abs(Math.sin(((f - 3) / 9) * Math.PI)) : 0;
        F.y = lerp(F.y, stepH, 0.45);
        F.vy = 0;
        vtrPin(M, F, O, f, 4, 21, 'hitMid');
        chaseTo(F, O, 82, 260);
      }
      if (f === 22) { F.y = 0; F.vy = 0; }
      if (f >= 20 && f <= 23) F.vx = F.face * 360;
    },
    cancel: ['X'], cw: [27, 48],
  },

  // ================= chute ↓: Gota Partida (Lágrima do Príncipe Rupert) =================
  KD2: {
    name: 'Colher Estilhaço', s: 5, a: 4, r: 17,
    anim: [[0, 'vtrSweep'], [2, { p: 'vtrScoopW', gh: 0.2 }, 'o'], [5, { p: 'vtrScoop', gh: 0.8 }, 'snap'], [9, { p: 'vtrScoop', gh: 0.3 }], [16, { p: 'vtrScoopW', gh: 0 }, 'o'], [26, 'ready', 'sine']],
    vel: [[0, 0], [2, 340], [6, 60], [8, 0]],
    hits: [{ f: 5, n: 4, seg: [VTR_LEG, VTR_PIPE], pad: 24, dmg: 38, stun: 26, bstun: 12, kb: [75, -460], akb: [70, -440], stop: 5, h: 'low', fx: 'vtrTingHit', sfx: 'vtrTing' }],
    ev: [[5, 'vtrLowSweepFx']],
  },
  KCD: {
    name: 'Gota Partida', s: 3, a: 25, r: 26, multi: true, landEnds: true, landLag: 10,
    anim: [
      [0, 'vtrScoop'], [1, { p: 'vtrSweepW', gh: 0.3 }, 'o'], [3, { p: 'vtrSweep', gh: 0.85 }, 'snap'],
      [7, { p: 'vtrRupertPoise', gh: 0.4 }, 'o'], [11, { p: 'vtrRupertPoise', hd: 12, gh: 0.6 }, 'sine'],
      [15, { p: 'vtrRupertNickW', gh: 0.7 }, 'o'], [19, { p: 'vtrRupertNick', gh: 1 }, 'snap'],
      [22, { p: 'vtrDropVault', gh: 0.85 }, 'o'],
      [28, { p: 'vtrApex', gh: 0.4 }, 'o'], [36, { p: 'vtrFall', gh: 0 }, 'sine'], [54, 'vtrFall'],
    ],
    hits: [
      { f: 3, n: 3, box: [0, -90, 195, 90], dmg: 26, stun: 32, bstun: 10, kb: [0, 0], akb: [0, -100], stop: 4, h: 'low', fx: 'vtrTingHit', sfx: 'vtrTing' },
      { f: 11, n: 2, box: [-40, -110, 210, 150], dmg: 24, stun: 32, bstun: 9, kb: [0, 0], akb: [0, -10], stop: 4, h: 'high', fx: 'vtrRubyHit', sfx: 'vtrTing' },
      { f: 15, n: 2, box: [-40, -110, 210, 150], dmg: 24, stun: 32, bstun: 9, kb: [0, 0], akb: [0, -10], stop: 4, h: 'high', fx: 'vtrCobaltHit', sfx: 'vtrTing' },
      { f: 19, n: 4, box: [-50, -120, 230, 165], dmg: 64, stun: 36, bstun: 16, kb: [80, 1000], akb: [80, 1100], gb: true, stop: 10, h: 'high', fx: 'vtrRoseHit', sfx: 'vtrShatter', big: 2 },
    ],
    noPush: [4, 30],
    ev: [[3, 'vtrComboRupertFx'], [11, 'vtrRupertPulseFx'], [15, 'vtrRupertPulseFx'], [19, 'vtrComboRupertBurstFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 80, 620);
      if (!vtrCanHold(F, O)) return;
      if (f >= 4 && f <= 19) vtrHoldAt(O, O.x, -16, 0.4, 'vtrPinned');
      if (f === 5) { F.vtrPx0 = F.x; F.vtrPy0 = F.y; }
      // Recua elegante até a ponta da longa cauda curva da Lágrima de Rupert para triscá-la com o calcanhar no q19
      if (f >= 5 && f <= 14) {
        const u = (f - 4) / 10;
        const tailX = clamp(O.x - F.face * 86, -vtrLim(), vtrLim());
        vtrGoTo(F, lerp(F.vtrPx0, tailX, Ease.o(u)), 0);
      }
      if (f >= 15 && f <= 18) F.vx = 0;
      if (f === 19) { F.y = -4; F.vy = -940; F.vx = -F.face * 220; }
      void M;
    },
    cancel: ['X'], cw: [24, 48],
  },

  // ================= chute ↑: Vitral Alto (Oculus de Observatório) =================
  KU2: {
    name: 'Ascensão Vítrica', s: 6, a: 4, r: 18, landEnds: true, landLag: 8,
    anim: [[0, 'vtrGlassUpTop'], [2, { p: 'vtrTuck', gh: 0.3 }, 'o'], [6, { p: 'vtrAirChaseKick', gh: 0.8 }, 'snap'], [10, { p: 'vtrAirChaseKick', gh: 0.3 }], [18, { p: 'vtrFall', gh: 0 }, 'o'], [28, 'vtrFall']],
    script(M, F, O, f) { if (f === 2) leapAfter(F, O, -1140, 260); void M; },
    hits: [{ f: 6, n: 4, seg: VTR_LEG, pad: 24, dmg: 38, stun: 30, kb: [60, -760], akb: [60, -820], stop: 5, h: 'mid', fx: 'vtrTingHit', sfx: 'vtrTing' }],
    ev: [[6, 'vtrUpArcFx']],
  },
  KCU: {
    name: 'Vitral Alto', s: 3, a: 27, r: 24, multi: true, landEnds: true, landLag: 10,
    anim: [
      [0, 'vtrAirChaseKick'], [1, { p: 'vtrTuck', gh: 0.3 }, 'o'], [3, { p: 'vtrGlassUpKick', gh: 0.8 }, 'snap'],
      [6, { p: 'vtrTuck', gh: 0.4 }, 'o'], [8, { p: 'vtrHighKickA', gh: 0.9 }, 'snap'],
      [10, { p: 'vtrTuck', gh: 0.4 }, 'o'], [12, { p: 'vtrHighKickB', gh: 0.9 }, 'snap'],
      [14, { p: 'vtrTuck', gh: 0.4 }, 'o'], [16, { p: 'vtrHighKickA', gh: 0.9 }, 'snap'],
      [19, { p: 'vtrHighAxeW', gh: 0.6 }, 'o'], [24, { p: 'vtrHighAxeW', hd: -24, gh: 0.85, glow: 1 }, 'sine'],
      [26, { p: 'vtrHighAxe', gh: 1 }, 'snap'], [33, { p: 'vtrHighAxe', gh: 0.4 }],
      [42, { p: 'vtrFall', gh: 0 }, 'sine'], [53, 'vtrFall'],
    ],
    hits: [
      { f: 3, n: 3, seg: VTR_LEG_HIP, pad: 30, dmg: 24, stun: 30, kb: [20, -300], akb: [20, -300], stop: 4, h: 'mid', fx: 'vtrTingHit', sfx: 'vtrTing' },
      { f: 8, n: 2, box: [-20, -220, 200, 280], dmg: 20, stun: 30, kb: [0, 0], akb: [0, -10], stop: 3, h: 'mid', fx: 'vtrRubyHit', sfx: 'vtrTing' },
      { f: 12, n: 2, box: [-20, -220, 200, 280], dmg: 20, stun: 30, kb: [0, 0], akb: [0, -10], stop: 3, h: 'mid', fx: 'vtrCobaltHit', sfx: 'vtrTing' },
      { f: 16, n: 2, box: [-20, -220, 200, 280], dmg: 20, stun: 30, kb: [0, 0], akb: [0, -10], stop: 3, h: 'mid', fx: 'vtrAmberHit', sfx: 'vtrTing' },
      { f: 26, n: 4, box: [-40, -160, 235, 305], dmg: 58, stun: 36, kb: [120, 980], akb: [120, 1100], gb: true, stop: 10, h: 'high', fx: 'vtrRoseHit', sfx: 'vtrShatter', big: 2 },
    ],
    ev: [[3, 'vtrKickGlintFx'], [6, 'vtrComboOculusFx'], [12, 'vtrStainedShardFx'], [16, 'vtrStainedShardFx'], [26, 'vtrComboOculusBurstFx']],
    script(M, F, O, f) {
      if (!vtrCanHold(F, O)) return;
      if (vtrCarryFresh(F, f, 4, 18)) F.vtrTopY = Math.min(F.y - 260, -300);
      vtrCarry(F, O, f, 4, 18, F.vtrTopY || -300, 62, -30, 'sine');
      if (f >= 19 && f <= 24) { vtrGoTo(F, F.x, (F.vtrTopY || -300) - 30); vtrHoldAt(O, F.x + F.face * 62, F.y + 10, 0.4, 'vtrDomed'); }
      if (f >= 25 && f <= 30) vtrGoTo(F, F.x + F.face * 2, lerp((F.vtrTopY || -300) - 30, -10, Ease.i2((f - 24) / 6)));
      void M;
    },
    cancel: ['X'], cw: [31, 48],
  },

  // ================= chute ←: Fio de Sílica (Fita em Oito ∞) =================
  KB2: {
    name: 'Gancho de Latão', s: 8, a: 4, r: 18,
    anim: [[0, { p: 'ready', turn: 2 }], [3, { p: 'vtrRefractSpinW', turn: 2.5 }, 'i2'], [8, { p: 'vtrBrassHook', turn: 2, gh: 0.7 }, 'snap'], [12, { p: 'vtrBrassHook', turn: 2, gh: 0.3 }], [20, { p: 'ready', turn: 2, gh: 0 }, 'o'], [30, { p: 'ready', turn: 2 }]],
    vel: [[0, 0], [3, 640], [8, 120], [10, 0]],
    hits: [{ f: 8, n: 4, seg: [VTR_PIPE, VTR_LEG], pad: 26, dmg: 38, stun: 24, bstun: 15, kb: [0, 0], pullTo: 86, stop: 5, h: 'mid', fx: 'vtrTingHit', sfx: 'vtrTing' }],
    ev: [[8, 'vtrTipArcFx']],
  },
  KCB: {
    name: 'Fio de Sílica', s: 3, a: 31, r: 26, multi: true,
    anim: [
      [0, { p: 'ready', turn: 0 }], [1, { p: 'vtrStepKickW', gh: 0.2 }, 'o'], [3, { p: 'vtrStepKick', gh: 0.8 }, 'snap'],
      [6, { p: 'vtrSilicaHold', gh: 0.45 }, 'o'], [9, { p: 'vtrSilicaOrbit', gh: 0.75 }, 'sine'],
      [12, { p: 'vtrSilicaOrbit', hip: [-12, -84], gh: 1 }, 'sine'], [16, { p: 'vtrSilicaOrbit', gh: 0.85 }, 'sine'],
      [19, { p: 'vtrSilicaOrbit', hip: [-12, -84], gh: 1 }, 'sine'], [24, { p: 'vtrSilicaHold', gh: 0.45 }, 'o'],
      [27, { p: 'vtrRefractSpinW', turn: 0.5, gh: 0.45 }, 'i2'], [31, { p: 'vtrRefractSpin', turn: 1, gh: 1, glow: 1 }, 'snap'],
      [36, { p: 'vtrRefractSpin', turn: 1.15 }], [46, { p: 'ready', turn: 2, gh: 0 }, 'o'], [60, { p: 'ready', turn: 2 }, 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: VTR_LEG_HIP, pad: 24, dmg: 26, stun: 32, bstun: 12, kb: [0, 0], stop: 4, h: 'mid', fx: 'vtrTingHit', sfx: 'vtrTing' },
      { f: 12, n: 3, box: [-60, -200, 220, 220], dmg: 22, stun: 34, bstun: 10, kb: [0, 0], akb: [0, -10], stop: 4, h: 'mid', fx: 'vtrAmberHit', sfx: 'vtrBlow' },
      { f: 19, n: 3, box: [-60, -200, 220, 220], dmg: 22, stun: 34, bstun: 10, kb: [0, 0], akb: [0, -10], stop: 4, h: 'mid', fx: 'vtrCobaltHit', sfx: 'vtrCobalt' },
      { f: 31, n: 4, box: [-20, -200, 225, 220], dmg: 68, stun: 36, bstun: 16, kb: [1020, -300], akb: [1020, -320], wb: true, stop: 10, h: 'mid', fx: 'vtrRoseHit', sfx: 'vtrShatter', big: 2 },
    ],
    noPush: [6, 30],
    ev: [[3, 'vtrKickGlintFx'], [6, 'vtrComboInfinityFx'], [19, 'vtrInfinityCoolFx'], [31, 'vtrComboInfinityBurstFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 84, 560);
      if (!vtrCanHold(F, O)) return;
      if (f >= 4 && f <= 8) vtrPin(M, F, O, f, 4, 8, 'hitMid');
      if (f === 9) {
        const lim = vtrLim(), d = clamp(Math.abs(O.x - F.x) / 2, 56, 82);
        F.vtrCx = clamp((F.x + O.x) / 2, -lim + d, lim - d);
        F.vtrCd = d;
        F.vtrCs = sgn(F.x - O.x) || -F.face;
      }
      if (f >= 9 && f <= 26 && F.vtrCs) {
        const u = Ease.io((f - 8) / 18), a = Math.PI * u, c = Math.cos(a), h = Math.sin(a) * 68;
        vtrGoTo(F, F.vtrCx + F.vtrCs * c * F.vtrCd, -h * 0.4);
        F.noPush = 1;
        vtrHoldAt(O, F.vtrCx - F.vtrCs * c * F.vtrCd, -10 - h, 0.6, 'vtrDomed');
        if (Math.abs(O.x - F.x) > 10) vtrFaceO(F, O);
      }
      if (f >= 27 && f <= 30) { vtrFaceO(F, O); vtrHoldAt(O, F.x + F.face * 72, -40, 0.5, 'airHit'); }
    },
    cancel: ['X'], cw: [35, 54],
  },
});

// Kit completo pronto: registra Vitra em CHAR_DEFS
CHAR_DEFS.vitra = VTR_DEF;
