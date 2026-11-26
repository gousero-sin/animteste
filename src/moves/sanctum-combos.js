// Sanctum — etapas 2 e os 9 combos fluidos restantes (totalizando 50 golpes no elenco completo!).
// Os 10 combos fluidos (cada um com peça FXD única em src/fx/sanctum-combo.js):
//   LC  Mandala Tripla (sncTripleMandala)       · LCF Corredor de Portais (sncPortalCorridor)
//   LCD Selo Astral (sncAstralSeal)             · LCU Vórtice do Manto (sncCloakVortex)
//   LCB Dobra do Espelho (sncMirrorFold)        · KC  Órbita de Anéis (sncOrbitRings)
//   KCF Trilho Dimensional (sncDimensionalRail) · KCD Poço Gravitacional (sncGravityWell)
//   KCU Torre de Levitação (sncLevitationSpire) · KCB Portão Gêmeo (sncTwinRiftGate)
'use strict';

function sncThrough(M, F, O, f, f0, f1, gap) {
  if (f < f0 || f > f1) return;
  const fresh = f === f0 || (F.sncThF !== f - 1 && F.sncThF !== f);
  F.sncThF = f;
  if (fresh) {
    const side = sgn(O.x - F.x) || F.face, lim = sncLim();
    F.sncPx0 = F.x;
    F.sncPx1 = clamp(O.x + side * gap, -lim, lim);
  }
  const u = Ease.io((f - f0 + 1) / (f1 - f0 + 1));
  sncGoTo(F, lerp(F.sncPx0, F.sncPx1, u), 0);
  F.noPush = 1;
  if (f === f1) { F.vx = 0; F.noPush = 0; }
  void M;
}

function sncCarryFresh(F, f, f0, f1) {
  return f >= f0 && f <= f1 && (f === f0 || (F.sncCf !== f - 1 && F.sncCf !== f));
}

function sncCarry(F, O, f, f0, f1, y1, dx, dy, ease) {
  if (f < f0 || f > f1) return;
  if (sncCarryFresh(F, f, f0, f1)) { F.sncCy0 = F.y; F.sncCx0 = F.x; }
  F.sncCf = f;
  const u = (Ease[ease || 'o'])((f - f0 + 1) / (f1 - f0 + 1));
  sncGoTo(F, F.sncCx0, lerp(F.sncCy0, y1, u));
  sncHoldAt(O, F.x + F.face * dx, F.y + dy, 0.58, 'sncHeld');
}

Object.assign(CHAR_DEFS.sanctum.poses, sncPoses({
  // Etapas 2
  sncStepSigil2: { hip: [26, -70], ln: 30, hd: -12, hF: [62, -10], hB: [-34, 10], fF: [66, 0], fB: [-38, -6], pl: 86, pa: 0, aux: 2, glow: 0.65 },
  sncLowWhip2: { hip: [20, -48], ln: 42, hd: -10, hF: [56, 20], hB: [-26, 26], fF: [64, 0], fB: [-42, 0], pl: 108, pa: 14, aux: 1, glow: 0.65 },
  sncAirChase: { hip: [0, -94], ln: -10, hd: -18, hF: [48, -40], hB: [-24, -18], fF: [22, -38], fB: [-14, -20], pl: 74, pa: -60, aux: 2, glow: 0.65 },
  sncPullLash: { hip: [16, -78], ln: 20, hd: -8, hF: [56, -12], hB: [-26, 10], fF: [52, 0], fB: [-36, -4], pl: 108, pa: -6, aux: 1, glow: 0.65 },
  sncKick2: { hip: [14, -86], ln: -10, hd: -4, hF: [30, -14], hB: [-26, 10], fF: [-18, 0], fB: [82, -46], pl: 28, pa: -50, aux: 0 },
  sncHopKick: { hip: [12, -96], ln: -24, hd: 6, hF: [24, -10], hB: [-32, 6], fF: [92, -58], fB: [32, -38] },
  sncScoopKick: { hip: [6, -76], ln: -14, hd: -6, hF: [28, -10], hB: [-28, 12], fF: [90, -34], fB: [-24, 0] },
  sncAirKickUp: { hip: [0, -94], ln: -24, hd: -10, hF: [24, -18], hB: [-26, 6], fF: [68, -84], fB: [-8, -20] },
  sncSpinHeel2: { hip: [8, -88], ln: 28, hd: 10, hF: [24, 12], hB: [-16, 16], fF: [24, 0], fB: [-100, -72] },
  // Combos fluidos
  sncCorridorA: { hip: [22, -72], ln: 26, hd: -10, hF: [58, -12], hB: [-32, 12], fF: [60, 0], fB: [-40, -6], pl: 120, pa: -4, aux: 1, glow: 0.85 },
  sncCorridorB: { hip: [26, -70], ln: 32, hd: -12, hF: [62, -16], hB: [-38, 6], fF: [66, 0], fB: [-38, -6], pl: 164, pa: -2, aux: 4, glow: 1 },
  sncSealPin: { hip: [8, -64], ln: 28, hd: 10, hF: [48, 24], hB: [-24, -36], fF: [48, 0], fB: [-38, 0], pl: 74, pa: 48, aux: 3, glow: 0.9 },
  sncVortexUp: { hip: [0, -98], ln: -8, hd: -22, hF: [40, -56], hB: [-36, -48], fF: [14, -28], fB: [-12, -16], pl: 66, pa: -84, aux: 3, glow: 0.95 },
  sncVortexDrop: { hip: [0, -86], ln: 42, hd: 14, hF: [52, 28], hB: [-24, 24], fF: [-22, -38], fB: [-38, -26], pl: 112, pa: 56, aux: 4, glow: 1 },
  sncMirrorVault: { hip: [-4, -94], ln: -14, hd: 8, hF: [44, -26], hB: [-30, -14], fF: [26, -34], fB: [-20, -20], pl: 64, pa: -28, aux: 3, glow: 0.95 },
  sncOrbitA: { hip: [6, -82], ln: -14, hd: 4, hF: [30, -18], hB: [-28, 8], fF: [82, -30], fB: [-24, 0], pl: 42, pa: -36, aux: 0, glow: 0.65 },
  sncOrbitB: { hip: [8, -82], ln: -16, hd: 4, hF: [28, -14], hB: [-30, 8], fF: [-22, 0], fB: [84, -34], pl: 50, pa: -44, aux: 0, glow: 0.8 },
  sncRailDash: { hip: [28, -68], ln: 36, hd: -8, hF: [58, -14], hB: [-40, 12], fF: [68, 0], fB: [-38, -8], pl: 132, pa: 0, aux: 4, glow: 1 },
  sncWellStomp: { hip: [16, -64], ln: 28, hd: 12, hF: [36, 12], hB: [-26, 16], fF: [62, 0], fB: [-34, 0], pl: 64, pa: 56, aux: 3, glow: 0.95 },
  sncSpireDrop: { hip: [0, -88], ln: 32, hd: 14, hF: [36, -14], hB: [-26, -8], fF: [56, 22], fB: [38, 18], pl: 86, pa: 64, aux: 4, glow: 1 },
  sncGateSpin: { hip: [0, -72], ln: 24, hd: -8, hF: [44, -10], hB: [-34, 12], fF: [40, 0], fB: [-40, -6], pl: 74, pa: 4, aux: 3, glow: 0.8 },
}));

Object.assign(MOVES.sanctum, {
  // ================= leve → : Corredor de Portais (FXD.sncPortalCorridor) =================
  LF2: {
    name: 'Segunda Estocada Arcana', s: 6, a: 3, r: 15,
    anim: [[0, 'sncStepSigil'], [2, 'sncStepSigilW', 'o'], [6, { p: 'sncStepSigil2', gh: 0.75 }, 'snap'], [9, 'sncStepSigilOver', 'o'], [16, 'sncPalmEnd', 'sine'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 600], [7, 220], [10, 0]],
    hits: [{ f: 6, n: 3, seg: SNC_REACH, pad: 22, dmg: 30, stun: 21, bstun: 11, kb: [195, 0], stop: 4, h: 'mid', fx: 'sncGold', sfx: 'sncMandala', spell: 1 }],
    ev: [[6, 'sncArcFx']],
    cancel: ['LCF', 'S', 'X'], cw: [6, 16],
  },
  LCF: {
    name: 'Corredor de Portais', s: 3, a: 24, r: 22, multi: true,
    anim: [
      [0, 'sncStepSigil2'], [1, 'sncStepSigilW', 'o'], [3, { p: 'sncCorridorA', gh: 0.8 }, 'snap'],
      [7, 'sncStepSigilW', 'o'], [10, { p: 'sncCorridorA', gh: 0.85 }, 'snap'],
      [15, 'sncWhipW', 'o'], [21, { p: 'sncCorridorB', gh: 1 }, 'snap'], [27, { p: 'sncCorridorB', gh: 0.3 }],
      [38, 'sncPalmEnd', 'sine'], [49, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: SNC_REACH, pad: 24, dmg: 22, stun: 26, bstun: 10, kb: [40, 0], stop: 4, h: 'mid', fx: 'sncPortalFx', sfx: 'sncWhip', spell: 1 },
      { f: 10, n: 3, box: [0, -180, 210, 180], dmg: 26, stun: 28, bstun: 11, kb: [40, 0], stop: 5, h: 'mid', fx: 'sncPortalFx', sfx: 'sncWhip', spell: 2 },
      { f: 21, n: 4, box: [0, -195, 240, 195], dmg: 64, stun: 36, bstun: 16, kb: [960, -260], akb: [960, -300], wb: true, stop: 10, h: 'mid', fx: 'sncGoldBig', sfx: 'sncHeavy', big: 2, spell: 2 },
    ],
    ev: [[2, 'sncComboLCF'], [10, 'sncWhipFx'], [21, 'sncPortalCastFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 86, 560);
      if (!sncCanHold(F, O)) return;
      sncPin(M, F, O, f, 4, 20, 'sncHeld', 102);
      if (f >= 4 && f <= 18) F.vx = F.face * 210;
    },
    cancel: ['X'], cw: [26, 45],
  },

  // ================= leve ↓ : Selo Astral (FXD.sncAstralSeal) =================
  LD2: {
    name: 'Chicote Rasteiro', s: 6, a: 3, r: 15,
    anim: [[0, 'sncLowWhip'], [2, 'sncLowWhipW', 'o'], [6, { p: 'sncLowWhip2', gh: 0.7 }, 'snap'], [9, 'sncLowWhip'], [16, 'sncLowWhipW', 'sine'], [24, 'ready', 'sine']],
    vel: [[0, 0], [3, 280], [7, 0]],
    hits: [{ f: 6, n: 3, seg: SNC_REACH, pad: 22, dmg: 30, stun: 21, bstun: 11, kb: [160, 0], stop: 4, h: 'low', fx: 'sncGold', sfx: 'sncWhip', spell: 1 }],
    ev: [[6, 'sncWhipFx']],
    cancel: ['LCD', 'S', 'X'], cw: [6, 16],
  },
  LCD: {
    name: 'Selo Astral', s: 3, a: 24, r: 22, multi: true,
    anim: [
      [0, 'sncLowWhip2'], [1, 'sncLowWhipW', 'o'], [3, { p: 'sncSealPin', gh: 0.75 }, 'snap'],
      [10, 'sncAbyssW', 'o'], [13, { p: 'sncSealPin', gh: 0.85 }, 'snap'],
      [18, 'sncAbyssW', 'o'], [23, { p: 'sncAbyssSlam', gh: 1 }, 'snap'], [29, { p: 'sncAbyssSlam', gh: 0.3 }],
      [39, 'sncPalmEnd', 'sine'], [49, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: SNC_REACH, pad: 24, dmg: 22, stun: 26, bstun: 10, kb: [0, 0], stop: 4, h: 'low', fx: 'sncGold', sfx: 'sncMandala', spell: 1 },
      { f: 13, n: 3, box: [0, -170, 210, 170], dmg: 26, stun: 28, bstun: 11, kb: [0, 0], stop: 5, h: 'low', fx: 'sncGold', sfx: 'sncMandala', spell: 2 },
      { f: 23, n: 4, box: [0, -210, 230, 210], dmg: 64, stun: 36, bstun: 16, kb: [240, -520], akb: [220, 960], gb: true, kd: true, stop: 10, h: 'low', fx: 'sncGoldBig', sfx: 'sncHeavy', big: 2, spell: 2 },
    ],
    ev: [[2, 'sncComboLCD'], [13, 'sncShieldFx'], [23, 'sncAbyssFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 84, 540);
      if (!sncCanHold(F, O)) return;
      sncPin(M, F, O, f, 4, 22, 'sncHeld', 98);
    },
    cancel: ['X'], cw: [27, 45],
  },

  // ================= leve ↑ : Vórtice do Manto (FXD.sncCloakVortex) =================
  LU2: {
    name: 'Salto de Sigilo', s: 6, a: 4, r: 16, landEnds: true, landLag: 7,
    anim: [[0, 'sncArcUpTop'], [2, 'sncArcUpW', 'o'], [6, { p: 'sncAirChase', gh: 0.75 }, 'snap'], [12, 'sncApex', 'o'], [20, 'sncFall', 'sine']],
    impulse: [[6, -680, 90]],
    hits: [{ f: 6, n: 4, seg: SNC_REACH, pad: 24, dmg: 32, stun: 24, bstun: 11, kb: [60, -780], akb: [60, -760], stop: 5, h: 'high', fx: 'sncGold', sfx: 'sncMandala', spell: 1 }],
    ev: [[6, 'sncLiftFx']],
    cancel: ['LCU', 'JS', 'JSD', 'X'], cw: [6, 17],
  },
  LCU: {
    name: 'Vórtice do Manto', s: 4, a: 26, r: 22, multi: true, landEnds: false,
    anim: [
      [0, 'sncAirChase'], [4, { p: 'sncVortexUp', gh: 0.85 }, 'snap'], [12, { p: 'sncVortexUp', rot: 180, gh: 0.9 }, 'l'],
      [18, { p: 'sncVortexUp', rot: 360, gh: 0.95 }, 'o'], [24, { p: 'sncVortexDrop', gh: 1 }, 'snap'],
      [32, { p: 'sncVortexDrop', gh: 0.4 }], [42, 'sncFall', 'sine'], [52, 'ready', 'sine'],
    ],
    hits: [
      { f: 4, n: 3, box: [-30, -210, 210, 240], dmg: 22, stun: 30, kb: [0, 0], akb: [0, -10], stop: 4, h: 'mid', fx: 'sncGold', sfx: 'sncMandala', spell: 1 },
      { f: 14, n: 3, box: [-30, -220, 215, 250], dmg: 26, stun: 30, kb: [0, 0], akb: [0, -10], stop: 4, h: 'mid', fx: 'sncPortalFx', sfx: 'sncWhip', spell: 2 },
      { f: 24, n: 4, box: [-40, -190, 235, 290], dmg: 66, stun: 36, kb: [160, 960], akb: [160, 1080], gb: true, stop: 10, h: 'high', fx: 'sncGoldBig', sfx: 'sncHeavy', big: 2, spell: 2 },
    ],
    ev: [[2, 'sncComboLCU'], [14, 'sncLiftFx'], [24, 'sncAbyssFx']],
    script(M, F, O, f) {
      if (!sncCanHold(F, O)) return;
      if (sncCarryFresh(F, f, 4, 18)) F.sncTopY = Math.min(F.y - 250, -290);
      sncCarry(F, O, f, 4, 18, F.sncTopY || -290, 68, -26, 'sine');
      if (f >= 19 && f <= 23) {
        sncGoTo(F, F.x, (F.sncTopY || -290) - 22);
        sncHoldAt(O, F.x + F.face * 68, F.y + 10, 0.42, 'sncHeld');
      }
      if (f >= 24 && f <= 30) sncGoTo(F, F.x + F.face * 2, lerp((F.sncTopY || -290) - 22, -10, Ease.i2((f - 23) / 7)));
    },
    cancel: ['X'], cw: [29, 47],
  },

  // ================= leve ← : Dobra do Espelho (FXD.sncMirrorFold) =================
  LB2: {
    name: 'Puxão de Chicote', s: 6, a: 4, r: 16,
    anim: [[0, 'sncRetreat'], [3, 'sncWhipW', 'o'], [6, { p: 'sncPullLash', gh: 0.75 }, 'snap'], [10, 'sncPullLash'], [18, 'sncPalmEnd', 'sine'], [26, 'ready', 'sine']],
    vel: [[0, 0], [3, 240], [7, 0]],
    hits: [{ f: 6, n: 4, seg: SNC_REACH, pad: 26, dmg: 32, stun: 24, bstun: 12, kb: [0, 0], pullTo: 88, stop: 5, h: 'mid', fx: 'sncGold', sfx: 'sncWhip', spell: 1 }],
    ev: [[6, 'sncWhipFx']],
    cancel: ['LCB', 'S', 'X'], cw: [6, 17],
  },
  LCB: {
    name: 'Dobra do Espelho', s: 3, a: 25, r: 23, multi: true,
    anim: [
      [0, 'sncPullLash'], [3, { p: 'sncBackWard', gh: 0.8 }, 'snap'],
      [7, { p: 'sncMirrorVault', turn: 0.5, gh: 0.85 }, 'o'], [14, { p: 'sncMirrorVault', turn: 1.5, gh: 0.9 }, 'l'],
      [19, { p: 'sncWhipW', turn: 2, gh: 0.6 }, 'o'], [23, { p: 'sncWhip', turn: 2, gh: 1 }, 'snap'],
      [30, { p: 'sncWhipOver', turn: 2, gh: 0.3 }], [40, { p: 'ready', turn: 2 }, 'sine'], [51, { p: 'ready', turn: 2 }],
    ],
    hits: [
      { f: 3, n: 3, seg: SNC_REACH, pad: 24, dmg: 22, stun: 28, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'sncGold', sfx: 'sncMandala', spell: 1 },
      { f: 12, n: 3, box: [-130, -200, 260, 200], dmg: 24, stun: 30, bstun: 11, kb: [0, 0], stop: 4, h: 'mid', fx: 'sncPortalFx', sfx: 'sncMandala', spell: 2 },
      { f: 23, n: 4, box: [-20, -200, 230, 200], dmg: 66, stun: 36, bstun: 16, kb: [960, -280], akb: [960, -300], wb: true, stop: 10, h: 'mid', fx: 'sncGoldBig', sfx: 'sncHeavy', big: 2, spell: 2 },
    ],
    noPush: [4, 22],
    ev: [[2, 'sncComboLCB'], [12, 'sncPortalCastFx'], [23, 'sncWhipFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 84, 540);
      if (!sncCanHold(F, O)) return;
      sncPin(M, F, O, f, 4, 22, 'sncPortalSpin', 88);
      sncThrough(M, F, O, f, 6, 17, 94);
      if (f >= 18 && f <= 22) sncFaceO(F, O);
    },
    cancel: ['X'], cw: [27, 47],
  },

  // ================= chute neutro : Órbita de Anéis (FXD.sncOrbitRings) =================
  K2: {
    name: 'Chute Cruzado', s: 6, a: 4, r: 16,
    anim: [[0, 'sncKickOver'], [2, 'sncKickW', 'o'], [6, { p: 'sncKick2', gh: 0.7 }, 'snap'], [10, 'sncKick2'], [18, 'sncKickEnd', 'sine'], [26, 'ready', 'sine']],
    vel: [[0, 0], [3, 260], [7, 0]],
    hits: [{ f: 6, n: 4, seg: SNC_HEEL, pad: 24, dmg: 38, stun: 22, bstun: 12, kb: [240, 0], stop: 5, h: 'mid', fx: 'sncCloak', sfx: 'sncCloak' }],
    ev: [[6, 'sncCloakSnapFx']],
    cancel: ['KC', 'S', 'X'], cw: [6, 17],
  },
  KC: {
    name: 'Órbita de Anéis', s: 3, a: 24, r: 22, multi: true,
    anim: [
      [0, 'sncKick2'], [3, { p: 'sncOrbitA', gh: 0.75 }, 'snap'], [8, { p: 'sncOrbitB', gh: 0.8 }, 'snap'],
      [13, { p: 'sncOrbitA', gh: 0.85 }, 'snap'], [18, 'sncTri3W', 'o'], [23, { p: 'sncTri3', gh: 1 }, 'snap'],
      [29, { p: 'sncTri3', gh: 0.3 }], [39, 'sncPalmEnd', 'sine'], [49, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 2, seg: SNC_LEG, pad: 24, dmg: 18, stun: 26, bstun: 9, kb: [0, 0], stop: 3, h: 'mid', fx: 'sncCloak', sfx: 'sncCloak' },
      { f: 8, n: 2, seg: SNC_HEEL, pad: 24, dmg: 18, stun: 26, bstun: 9, kb: [0, 0], stop: 3, h: 'mid', fx: 'sncGold', sfx: 'sncMandala', spell: 1 },
      { f: 13, n: 2, seg: SNC_LEG, pad: 24, dmg: 18, stun: 28, bstun: 10, kb: [0, 0], stop: 3, h: 'mid', fx: 'sncGold', sfx: 'sncMandala', spell: 1 },
      { f: 23, n: 4, box: [-10, -195, 220, 195], dmg: 60, stun: 36, bstun: 16, kb: [520, -240], akb: [520, -280], kd: true, stop: 10, h: 'high', fx: 'sncGoldBig', sfx: 'sncHeavy', big: 2, spell: 2 },
    ],
    ev: [[2, 'sncComboKC'], [8, 'sncArcFx'], [23, 'sncShieldFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 82, 540);
      if (!sncCanHold(F, O)) return;
      sncPin(M, F, O, f, 4, 22, 'sncHeld', 94);
    },
    cancel: ['X'], cw: [27, 45],
  },

  // ================= chute → : Trilho Dimensional (FXD.sncDimensionalRail) =================
  KF2: {
    name: 'Salto em Ponta', s: 6, a: 4, r: 16,
    anim: [[0, 'sncFrontKick'], [3, 'sncFrontKickW', 'o'], [6, { p: 'sncHopKick', gh: 0.75 }, 'snap'], [11, 'sncHopKick'], [19, 'sncKickEnd', 'sine'], [26, 'ready', 'sine']],
    vel: [[0, 0], [3, 560], [8, 180], [11, 0]],
    hits: [{ f: 6, n: 4, seg: SNC_LEG, pad: 24, dmg: 38, stun: 22, bstun: 12, kb: [260, 0], stop: 5, h: 'mid', fx: 'sncCloak', sfx: 'sncCloak' }],
    ev: [[6, 'sncCloakSnapFx']],
    cancel: ['KCF', 'S', 'X'], cw: [6, 17],
  },
  KCF: {
    name: 'Trilho Dimensional', s: 3, a: 24, r: 22, multi: true,
    anim: [
      [0, 'sncHopKick'], [3, { p: 'sncFrontKick', gh: 0.8 }, 'snap'], [9, { p: 'sncStepSigil2', gh: 0.85 }, 'snap'],
      [16, 'sncLanceW', 'o'], [22, { p: 'sncRailDash', gh: 1 }, 'snap'], [28, { p: 'sncRailDash', gh: 0.35 }],
      [39, 'sncPalmEnd', 'sine'], [49, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: SNC_LEG, pad: 24, dmg: 22, stun: 26, bstun: 10, kb: [40, 0], stop: 4, h: 'mid', fx: 'sncCloak', sfx: 'sncCloak' },
      { f: 9, n: 3, box: [0, -185, 205, 185], dmg: 26, stun: 28, bstun: 11, kb: [40, 0], stop: 5, h: 'mid', fx: 'sncPortalFx', sfx: 'sncWhip', spell: 1 },
      { f: 22, n: 4, box: [0, -195, 240, 195], dmg: 64, stun: 36, bstun: 16, kb: [960, -260], akb: [960, -300], wb: true, stop: 10, h: 'mid', fx: 'sncGoldBig', sfx: 'sncHeavy', big: 2, spell: 2 },
    ],
    ev: [[2, 'sncComboKCF'], [9, 'sncPortalCastFx'], [22, 'sncWhipFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 84, 560);
      if (!sncCanHold(F, O)) return;
      sncPin(M, F, O, f, 4, 21, 'sncHeld', 98);
      if (f >= 4 && f <= 20) F.vx = F.face * 240;
    },
    cancel: ['X'], cw: [26, 45],
  },

  // ================= chute ↓ : Poço Gravitacional (FXD.sncGravityWell) =================
  KD2: {
    name: 'Chute em Gancho', s: 6, a: 4, r: 16,
    anim: [[0, 'sncSweep'], [3, 'sncSweepW', 'o'], [6, { p: 'sncScoopKick', gh: 0.7 }, 'snap'], [10, 'sncScoopKick'], [18, 'sncKickEnd', 'sine'], [26, 'ready', 'sine']],
    vel: [[0, 0], [3, 240], [7, 0]],
    hits: [{ f: 6, n: 4, seg: SNC_LEG, pad: 24, dmg: 36, stun: 22, bstun: 12, kb: [160, -180], stop: 5, h: 'low', fx: 'sncCloak', sfx: 'sncCloak' }],
    ev: [[6, 'sncCloakSnapFx']],
    cancel: ['KCD', 'S', 'X'], cw: [6, 17],
  },
  KCD: {
    name: 'Poço Gravitacional', s: 3, a: 24, r: 22, multi: true,
    anim: [
      [0, 'sncScoopKick'], [3, { p: 'sncSweep', gh: 0.8 }, 'snap'], [10, { p: 'sncUpArc2', gh: 0.85 }, 'snap'],
      [17, 'sncAirStompW', 'o'], [23, { p: 'sncWellStomp', gh: 1 }, 'snap'], [29, { p: 'sncWellStomp', gh: 0.3 }],
      [39, 'sncPalmEnd', 'sine'], [49, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: SNC_LEG, pad: 24, dmg: 22, stun: 26, bstun: 10, kb: [0, 0], stop: 4, h: 'low', fx: 'sncCloak', sfx: 'sncCloak' },
      { f: 10, n: 3, box: [0, -185, 200, 185], dmg: 26, stun: 28, bstun: 11, kb: [0, -120], stop: 5, h: 'mid', fx: 'sncGold', sfx: 'sncMandala', spell: 1 },
      { f: 23, n: 4, box: [0, -200, 225, 200], dmg: 64, stun: 36, bstun: 16, kb: [240, -520], akb: [220, 980], gb: true, kd: true, stop: 10, h: 'low', fx: 'sncGoldBig', sfx: 'sncHeavy', big: 2, spell: 2 },
    ],
    ev: [[2, 'sncComboKCD'], [10, 'sncLiftFx'], [23, 'sncAbyssFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 82, 540);
      if (!sncCanHold(F, O)) return;
      sncPin(M, F, O, f, 4, 22, 'sncHeld', 96);
    },
    cancel: ['X'], cw: [27, 45],
  },

  // ================= chute ↑ : Torre de Levitação (FXD.sncLevitationSpire) =================
  KU2: {
    name: 'Chute Ascendente', s: 6, a: 4, r: 16, landEnds: true, landLag: 7,
    anim: [[0, 'sncKneeLift'], [2, 'sncAirKickW', 'o'], [6, { p: 'sncAirKickUp', gh: 0.75 }, 'snap'], [12, 'sncApex', 'o'], [20, 'sncFall', 'sine']],
    impulse: [[6, -680, 80]],
    hits: [{ f: 6, n: 4, seg: SNC_LEG, pad: 24, dmg: 36, stun: 24, bstun: 11, kb: [60, -820], akb: [60, -780], stop: 5, h: 'high', fx: 'sncCloak', sfx: 'sncCloak' }],
    ev: [[6, 'sncLiftFx']],
    cancel: ['KCU', 'JS', 'JSD', 'X'], cw: [6, 17],
  },
  KCU: {
    name: 'Torre de Levitação', s: 4, a: 26, r: 22, multi: true, landEnds: false,
    anim: [
      [0, 'sncAirKickUp'], [4, { p: 'sncAirKick', gh: 0.8 }, 'snap'], [10, { p: 'sncVortexUp', gh: 0.85 }, 'snap'],
      [17, { p: 'sncAirWhip', gh: 0.9 }, 'snap'], [25, { p: 'sncSpireDrop', gh: 1 }, 'snap'],
      [32, { p: 'sncSpireDrop', gh: 0.4 }], [42, 'sncFall', 'sine'], [52, 'ready', 'sine'],
    ],
    hits: [
      { f: 4, n: 3, box: [-20, -210, 200, 240], dmg: 22, stun: 30, kb: [0, 0], akb: [0, -10], stop: 4, h: 'mid', fx: 'sncCloak', sfx: 'sncCloak' },
      { f: 17, n: 3, box: [-20, -220, 210, 260], dmg: 24, stun: 30, kb: [0, 0], akb: [0, -10], stop: 4, h: 'mid', fx: 'sncGold', sfx: 'sncMandala', spell: 1 },
      { f: 25, n: 4, box: [-40, -185, 235, 295], dmg: 68, stun: 36, kb: [140, 980], akb: [140, 1100], gb: true, stop: 10, h: 'high', fx: 'sncGoldBig', sfx: 'sncHeavy', big: 2, spell: 2 },
    ],
    ev: [[2, 'sncComboKCU'], [17, 'sncPortalCastFx'], [25, 'sncAbyssFx']],
    script(M, F, O, f) {
      if (!sncCanHold(F, O)) return;
      if (sncCarryFresh(F, f, 4, 18)) F.sncTopY = Math.min(F.y - 260, -300);
      sncCarry(F, O, f, 4, 18, F.sncTopY || -300, 66, -28, 'sine');
      if (f >= 19 && f <= 24) {
        sncGoTo(F, F.x, (F.sncTopY || -300) - 22);
        sncHoldAt(O, F.x + F.face * 66, F.y + 12, 0.42, 'sncHeld');
      }
      if (f >= 25 && f <= 30) sncGoTo(F, F.x + F.face * 2, lerp((F.sncTopY || -300) - 22, -10, Ease.i2((f - 24) / 6)));
    },
    cancel: ['X'], cw: [30, 47],
  },

  // ================= chute ← : Portão Gêmeo (FXD.sncTwinRiftGate) =================
  KB2: {
    name: 'Retorno de Calcanhar', s: 8, a: 4, r: 18,
    anim: [[0, { p: 'ready', turn: 2 }], [3, { p: 'sncSpinHeelW', turn: 2.5 }, 'i2'], [8, { p: 'sncSpinHeel2', turn: 3, gh: 0.75 }, 'snap'], [12, { p: 'sncSpinHeel2', turn: 3.1 }], [20, { p: 'ready', turn: 4, gh: 0 }, 'o'], [30, { p: 'ready', turn: 4 }]],
    vel: [[0, 0], [3, 580], [8, 120], [10, 0]],
    hits: [{ f: 8, n: 4, seg: [SNC_LEG, SNC_HEEL], pad: 26, dmg: 36, stun: 24, bstun: 15, kb: [0, 0], pullTo: 86, stop: 5, h: 'mid', fx: 'sncCloak', sfx: 'sncCloak' }],
    ev: [[8, 'sncCloakSnapFx']],
    cancel: ['KCB', 'S', 'X'], cw: [8, 19],
  },
  KCB: {
    name: 'Portão Gêmeo', s: 3, a: 25, r: 24, multi: true,
    anim: [
      [0, { p: 'ready', turn: 0 }], [1, 'sncKickW', 'o'], [3, { p: 'sncKick', gh: 0.8 }, 'snap'],
      [6, { p: 'sncGateSpin', turn: 0.4, gh: 0.65 }, 'o'], [10, { p: 'sncGateSpin', turn: 1.0, gh: 0.9 }, 'l'],
      [14, { p: 'sncGateSpin', turn: 1.6, gh: 0.9 }, 'l'], [18, { p: 'sncGateSpin', turn: 2.2, gh: 0.7 }, 'o'],
      [21, { p: 'sncSpinHeelW', turn: 2.5, gh: 0.5 }, 'i2'], [24, { p: 'sncSpinHeel', turn: 3, gh: 1, glow: 1 }, 'snap'],
      [30, { p: 'sncSpinHeel', turn: 3.1 }], [40, { p: 'ready', turn: 4, gh: 0 }, 'o'], [52, { p: 'ready', turn: 4 }, 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: SNC_LEG, pad: 24, dmg: 22, stun: 30, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'sncCloak', sfx: 'sncCloak' },
      { f: 9, n: 3, box: [-130, -200, 260, 200], dmg: 22, stun: 30, bstun: 10, kb: [0, 0], stop: 3, h: 'mid', fx: 'sncPortalFx', sfx: 'sncPortal', spell: 1 },
      { f: 15, n: 3, box: [-130, -200, 260, 200], dmg: 22, stun: 30, bstun: 10, kb: [0, 0], stop: 3, h: 'mid', fx: 'sncPortalFx', sfx: 'sncMandala', spell: 1 },
      { f: 24, n: 4, box: [-20, -205, 230, 205], dmg: 68, stun: 36, bstun: 16, kb: [980, -290], akb: [980, -310], wb: true, stop: 10, h: 'mid', fx: 'sncGoldBig', sfx: 'sncHeavy', big: 2, spell: 2 },
    ],
    noPush: [4, 23],
    ev: [[2, 'sncComboKCB'], [9, 'sncPortalCastFx'], [24, 'sncWhipFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 82, 560);
      if (!sncCanHold(F, O)) return;
      sncPin(M, F, O, f, 4, 23, 'sncPortalSpin', 88);
      sncThrough(M, F, O, f, 6, 17, 94);
      if (f >= 18 && f <= 23) sncFaceO(F, O);
      if (f >= 21 && f <= 24) F.vx = F.face * 150;
    },
    cancel: ['X'], cw: [28, 48],
  },
});
