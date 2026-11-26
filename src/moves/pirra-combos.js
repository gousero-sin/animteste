// Pirra, a Ferreira da Têmpera — sequências de etapa 2, os 9 combos fluidos restantes (cada um com peça FXD sólida única)
// e o cadastro final em CHAR_DEFS.pirra.
// Combos fluidos:
//   LC  Três Marteladas (pirMasterAnvil)    · LCF Lingote em Brasa (pirHotRail)     · LCD Ferro na Bigorna (pirStampPress)
//   LCU Chaminé Acesa (pirBlastFurnace)     · LCB Virar na Tenaz (pirGrindWheel)    · KC  Fole Duplo (pirTwinBellows)
//   KCF Trilho Quente (pirSlagCart)         · KCD Quebra-Escória (pirCastMold)      · KCU Fagulha Alta (pirFoundryHoist)
//   KCB Meia-Volta na Forja (pirColossalTongs)
'use strict';

function pirShove(F, O, dx) {
  const lim = pirLim();
  O.x = clamp(O.x + F.face * dx, -lim, lim);
  O.vx = 0;
}

function pirThrough(M, F, O, f, f0, f1, gap) {
  if (f < f0 || f > f1) return;
  const fresh = f === f0 || (F.pirThF !== f - 1 && F.pirThF !== f);
  F.pirThF = f;
  if (fresh) {
    const side = sgn(O.x - F.x) || F.face, lim = pirLim();
    F.pirPx0 = F.x;
    F.pirPx1 = clamp(O.x + side * gap, -lim, lim);
  }
  const u = Ease.io((f - f0 + 1) / (f1 - f0 + 1));
  pirGoTo(F, lerp(F.pirPx0, F.pirPx1, u), 0);
  F.noPush = 1;
  if (f === f1) { F.vx = 0; F.noPush = 0; }
  void M;
}

function pirCarryFresh(F, f, f0, f1) {
  return f >= f0 && f <= f1 && (f === f0 || (F.pirCf !== f - 1 && F.pirCf !== f));
}

function pirCarry(F, O, f, f0, f1, y1, dx, dy, ease) {
  if (f < f0 || f > f1) return;
  if (pirCarryFresh(F, f, f0, f1)) { F.pirCy0 = F.y; F.pirCx0 = F.x; }
  F.pirCf = f;
  const u = (Ease[ease || 'o'])((f - f0 + 1) / (f1 - f0 + 1));
  pirGoTo(F, F.pirCx0, lerp(F.pirCy0, y1, u));
  pirHoldAt(O, F.x + F.face * dx, F.y + dy, 0.6, 'pirFurnaceUp');
}

Object.assign(PIR_DEF.poses, pirPoses({
  // ---------- Etapas 2 ----------
  pirStepPoke2: { hip: [28, -63], ln: 34, hd: -14, hF: [60, -4], hB: [24, 8], fF: [68, 0], fB: [-38, -6], sa: -4, sg: 28, sb: 8, sbw: 1, glow: 0.55 },
  pirScrape2: { hip: [20, -46], ln: 44, hd: -12, hF: [56, 22], hB: [22, 28], fF: [66, 0], fB: [-44, 0], sa: 12, sg: 32, sb: 10, sbw: 1, glow: 0.55 },
  pirAirChase: { hip: [0, -92], ln: -12, hd: -18, hF: [48, -38], hB: [16, -20], fF: [22, -38], fB: [-14, -20], sa: -54, sg: 32, sb: 10, sbw: 1, glow: 0.55 },
  pirPullTongs: { hip: [16, -70], ln: 22, hd: -8, hF: [56, -8], hB: [20, 6], fF: [52, 0], fB: [-36, -4], sa: -8, sg: 30, sb: 10, sbw: 1, aux: 1, glow: 0.55 },
  pirBoot2: { hip: [14, -84], ln: -10, hd: -4, hF: [26, 8], hB: [-22, 14], fF: [-18, 0], fB: [80, -44], sa: -36, sg: 46, sb: -1, sbw: 0 },
  pirHopKick: { hip: [12, -96], ln: -26, hd: 6, hF: [16, 12], hB: [-30, 8], fF: [92, -58], fB: [34, -38], sa: -48, sg: 46, sb: -1, sbw: 0 },
  pirScoopBootW: { hip: [-8, -56], ln: 24, hd: -6, hF: [30, 20], hB: [4, 26], fF: [34, 0], fB: [-44, 0], sa: 12, sg: 42, sb: 14, sbw: 1 },
  pirScoopBoot: { hip: [6, -72], ln: -14, hd: -6, hF: [22, 10], hB: [-26, 14], fF: [90, -34], fB: [-24, 0], sa: -34, sg: 46, sb: -1, sbw: 0 },
  pirAirKickUp: { hip: [0, -92], ln: -26, hd: -10, hF: [20, -14], hB: [-24, 8], fF: [66, -84], fB: [-8, -20], sa: -42, sg: 46, sb: -1, sbw: 0 },
  pirBackHeel2: { hip: [8, -86], ln: 30, hd: 10, hF: [20, 14], hB: [-12, 18], fF: [24, 0], fB: [-100, -74], sa: 14, sg: 46, sb: -1, sbw: 0 },

  // ---------- Combos fluidos ----------
  // LCF: Lingote em Brasa (empurra a viga incandescente sobre dormentes até a tesoura de fundição!)
  pirShoveA: { hip: [22, -64], ln: 32, hd: -12, hF: [56, 4], hB: [22, 14], fF: [62, 0], fB: [-40, -6], sa: -2, sg: 28, sb: 8, sbw: 1, glow: 0.75 },
  pirShoveB: { hip: [28, -60], ln: 36, hd: -14, hF: [61, -2], hB: [26, 10], fF: [68, 0], fB: [-38, -6], sa: -4, sg: 26, sb: 6, sbw: 1, glow: 0.95 },
  pirHurlW: { hip: [-12, -72], ln: -10, hd: -4, hF: [10, 12], hB: [-18, 22], fF: [36, 0], fB: [-46, 0], sa: 22, sg: 40, sb: 12, sbw: 1, aux: 0.8, glow: 0.85 },
  pirHurl: { hip: [26, -63], ln: 36, hd: -12, hF: [61, -14], hB: [26, -2], fF: [70, 0], fB: [-40, -6], sa: -18, sg: 26, sb: 6, sbw: 1, glow: 1 },
  // LCD: Ferro na Bigorna (aciona as correntes da Prensa de Estamparia e crava)
  pirSweepLow: { hip: [14, -44], ln: 44, hd: -10, hF: [52, 30], hB: [20, 34], fF: [64, 0], fB: [-44, 0], sa: 22, sg: 32, sb: 10, sbw: 1, glow: 0.65 },
  pirPinHold: { hip: [8, -56], ln: 34, hd: 10, hF: [42, 26], hB: [36, -18], fF: [48, 0], fB: [-38, 0], sa: 46, sg: 34, sb: -1, sbw: 0, nk: 1, glow: 0.85 },
  // LCU: Chaminé Acesa (ergue dentro do Alto-Forno e crava de duas mãos lá do alto)
  pirChimneyUp: { hip: [0, -94], ln: -8, hd: -24, hF: [36, -52], hB: [12, -32], fF: [12, -28], fB: [-10, -16], sa: -80, sg: 30, sb: 8, sbw: 1, glow: 0.95 },
  pirChimneyDown: { hip: [0, -84], ln: 46, hd: 14, hF: [50, 32], hB: [22, 34], fF: [-24, -38], fB: [-40, -26], sa: 58, sg: 28, sb: 8, sbw: 1, glow: 1 },
  // LCB: Virar na Tenaz (encosta rival e lâmina na Roda de Amolar gigante, salta por cima e arremessa)
  pirClampHold: { hip: [10, -72], ln: 16, hd: -6, hF: [54, -6], hB: [22, 6], fF: [48, 0], fB: [-40, 0], sa: -4, sg: 30, sb: 8, sbw: 1, aux: 1, glow: 0.8 },
  pirGrindVault: { hip: [-4, -92], ln: -16, hd: 8, hF: [42, -24], hB: [14, -12], fF: [26, -34], fB: [-20, -20], sa: -30, sg: 32, sb: 10, sbw: 1, aux: 1, glow: 0.95 },
  // KC: Fole Duplo (5 pisões comprimindo os dois foles sanfonados!) & KCF: Trilho Quente
  pirBellowStompA: { hip: [6, -78], ln: -14, hd: 4, hF: [24, 6], hB: [-24, 12], fF: [82, -28], fB: [-24, 0], sa: -40, sg: 46, sb: -1, sbw: 0, glow: 0.6 },
  pirBellowStompB: { hip: [8, -78], ln: -16, hd: 4, hF: [22, 8], hB: [-26, 12], fF: [-22, 0], fB: [84, -32], sa: -44, sg: 46, sb: -1, sbw: 0, glow: 0.75 },
  pirBargeW: { hip: [-16, -68], ln: -10, hd: 6, hF: [8, 14], hB: [-24, 18], fF: [32, 0], fB: [-48, 0], sa: -68, sg: 48, sb: 16, sbw: 1, glow: 0.65 },
  pirBarge: { hip: [30, -60], ln: 40, hd: -8, hF: [28, 20], hB: [-18, 22], fF: [70, 0], fB: [-38, -8], sa: -72, sg: 48, sb: 16, sbw: 1, glow: 1 },
  // KCD: Quebra-Escória (molde de pedra + pisão que estilhaça)
  pirHoistUp: { hip: [8, -84], ln: -12, hd: -14, hF: [48, -36], hB: [18, -18], fF: [42, 0], fB: [-34, 0], sa: -56, sg: 32, sb: 10, sbw: 1, aux: 1, glow: 0.85 },
  pirCrushBootW: { hip: [0, -92], ln: -16, hd: 4, hF: [28, -18], hB: [-16, 4], fF: [30, -68], fB: [-20, 0], sa: -44, sg: 44, sb: -1, sbw: 0, glow: 0.7 },
  pirCrushBoot: { hip: [16, -62], ln: 30, hd: 12, hF: [30, 18], hB: [-18, 18], fF: [64, 0], fB: [-34, 0], sa: -30, sg: 44, sb: -1, sbw: 0, glow: 0.95 },
  // KCU: Fagulha Alta (chute duplo descendente do topo da talha!)
  pirCraneDrop: { hip: [0, -86], ln: 34, hd: 14, hF: [26, -12], hB: [-18, -6], fF: [56, 22], fB: [38, 18], sa: -58, sg: 44, sb: -1, sbw: 0, glow: 1 },
  // KCB: Meia-Volta na Forja (passagem girando com as mandíbulas colossais de tenaz!)
  pirApronSpin: { hip: [0, -64], ln: 26, hd: -8, hF: [38, 6], hB: [-26, 12], fF: [40, 0], fB: [-42, -6], sa: 8, sg: 40, sb: -1, sbw: 0, aux: 1, glow: 0.7 },
}));

Object.assign(MOVES.pirra, {
  // ================= leve → : Lingote em Brasa (FXD.pirHotRail) =================
  LF2: {
    name: 'Segunda Estocada', s: 6, a: 3, r: 15,
    anim: [[0, 'pirStepPoke'], [2, 'pirStepPokeW', 'o'], [6, { p: 'pirStepPoke2', gh: 0.75 }, 'snap'], [9, 'pirStepPokeOver', 'o'], [16, 'pirTapEnd', 'sine'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 640], [7, 240], [10, 0]],
    hits: [{ f: 6, n: 3, seg: PIR_THRUST, pad: 20, dmg: 30, stun: 21, bstun: 11, kb: [195, 0], stop: 4, h: 'mid', fx: 'pirClang', sfx: 'pirClang', pirBlade: true }],
    ev: [[2, 'pirStepDust'], [6, 'pirThrustFx']],
  },
  LCF: {
    name: 'Lingote em Brasa', s: 3, a: 24, r: 23, multi: true,
    anim: [
      [0, 'pirStepPoke2'], [1, 'pirStepPokeW', 'o'], [3, { p: 'pirShoveA', gh: 0.75 }, 'snap'], [6, 'pirStepPokeW', 'o'],
      [9, { p: 'pirShoveB', gh: 0.85 }, 'snap'], [12, 'pirShoveA', 'o'], [15, { p: 'pirShoveB', gh: 0.9 }, 'snap'],
      [19, 'pirHurlW', 'o'], [23, { p: 'pirHurl', gh: 1 }, 'snap'], [28, { p: 'pirDriveOver', gh: 0.35 }, 'o'], [38, 'pirTapEnd', 'sine'], [50, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: PIR_THRUST, pad: 24, dmg: 22, stun: 28, bstun: 10, kb: [30, 0], stop: 3, h: 'mid', fx: 'pirClang', sfx: 'pirClang', pirBlade: true },
      { f: 9, n: 3, box: [0, -175, 195, 175], dmg: 18, stun: 28, bstun: 9, kb: [0, 0], stop: 3, h: 'mid', fx: 'pirFlame', sfx: 'pirClang', pirBlade: true },
      { f: 15, n: 3, box: [0, -175, 195, 175], dmg: 20, stun: 28, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'pirFlame', sfx: 'pirClang', pirBlade: true },
      { f: 23, n: 4, box: [-10, -185, 220, 185], dmg: 66, stun: 36, bstun: 16, kb: [960, -280], akb: [960, -300], wb: true, stop: 10, h: 'mid', fx: 'pirHeavy', sfx: 'pirHeavy', big: 2, pirBlade: true },
    ],
    noPush: [4, 25],
    ev: [[2, 'pirComboLCF'], [9, 'pirShoveSparksFx'], [15, 'pirShoveSparksFx'], [23, 'pirLCFShearFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 82, 580);
      if (!pirCanHold(F, O)) return;
      if (f >= 4 && f <= 21) { pirShove(F, O, 4.5); pirPin(M, F, O, f, 4, 21, 'hitMid'); chaseTo(F, O, 80, 440); }
    },
    cancel: ['X'], cw: [27, 45],
  },

  // ================= leve ↓ : Ferro na Bigorna (FXD.pirStampPress) =================
  LD2: {
    name: 'Brasa Rasteira', s: 6, a: 3, r: 15,
    anim: [[0, 'pirScrape'], [3, 'pirScrapeW', 'o'], [6, { p: 'pirScrape2', gh: 0.75 }, 'snap'], [9, 'pirScrapeOver', 'o'], [16, 'pirScrapeW', 'sine'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 300], [7, 0]],
    hits: [{ f: 6, n: 3, seg: PIR_THRUST, pad: 22, dmg: 28, stun: 21, bstun: 11, kb: [140, 0], stop: 4, h: 'low', fx: 'pirClang', sfx: 'pirClang', pirBlade: true }],
    ev: [[6, 'pirSweepFx']],
  },
  LCD: {
    name: 'Ferro na Bigorna', s: 3, a: 27, r: 22, multi: true,
    anim: [
      [0, 'pirScrape2'], [1, 'pirScrapeW', 'o'], [3, { p: 'pirSweepLow', gh: 0.8 }, 'snap'], [8, 'pirPinHold', 'o'],
      [11, { p: 'pirHammerHit', gh: 0.75 }, 'snap'], [15, 'pirHammerUp', 'o'], [18, { p: 'pirHammerHit', gh: 0.85 }, 'snap'],
      [21, 'pirBeat3W', 'o'], [26, { p: 'pirBeat3', gh: 1, sq: 0.88 }, 'snap'], [31, { p: 'pirBeat3Over', sq: 1, gh: 0.35 }, 'o'],
      [41, 'pirSlamEnd', 'sine'], [52, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 4, box: [0, -90, 200, 90], dmg: 24, stun: 30, bstun: 10, kb: [0, 0], stop: 4, h: 'low', fx: 'pirClang', sfx: 'pirClang', pirBlade: true },
      { f: 11, n: 3, box: [-30, -130, 210, 130], dmg: 22, stun: 30, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'pirClang', sfx: 'pirClang', pirBlade: true },
      { f: 18, n: 3, box: [-30, -130, 210, 130], dmg: 18, stun: 30, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'pirClang', sfx: 'pirClang', pirBlade: true },
      { f: 26, n: 4, box: [-30, -180, 220, 185], dmg: 60, stun: 38, bstun: 16, kb: [120, 960], akb: [120, 1100], gb: true, stop: 10, h: 'high', fx: 'pirHeavy', sfx: 'pirHeavy', big: 2, pirBlade: true },
    ],
    noPush: [3, 28],
    ev: [[2, 'pirComboLCD'], [11, 'pirLCDStep', { step: 1 }], [18, 'pirLCDStep', { step: 2 }], [26, 'pirLCDStampFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 76, 560);
      if (!pirCanHold(F, O)) return;
      if (f >= 4 && f <= 25) {
        pirHoldAt(O, F.x + F.face * 74, -22, 0.45, 'pirAnvilPin');
        F.vx = 0;
      }
    },
    cancel: ['X'], cw: [30, 48],
  },

  // ================= leve ↑ : Chaminé Acesa (FXD.pirBlastFurnace) =================
  LU2: {
    name: 'Subida da Brasa', s: 7, a: 4, r: 19, landEnds: true, landLag: 6,
    anim: [[0, 'pirCutTop'], [2, 'pirCrouch', 'o'], [4, { p: 'pirRise', gh: 0.5 }, 'o'], [7, { p: 'pirAirChase', gh: 0.8 }, 'snap'], [11, 'pirAirChase'], [20, 'pirFall', 'sine'], [30, 'pirFall']],
    script(M, F, O, f) {
      if (f === 3) leapAfter(F, O, -800, 440);
      if (f >= 3 && f <= 10) chaseTo(F, O, 64, 520);
    },
    hits: [{ f: 7, n: 4, seg: PIR_THRUST, pad: 24, dmg: 30, stun: 26, bstun: 12, kb: [60, -760], akb: [50, -780], stop: 4, h: 'mid', fx: 'pirClang', sfx: 'pirClang', pirBlade: true }],
    ev: [[7, 'pirSwingFx']],
  },
  LCU: {
    name: 'Chaminé Acesa', s: 3, a: 25, r: 24, multi: true, landEnds: true, landLag: 10,
    anim: [
      [0, 'pirAirChase'], [1, 'pirAirSlashW', 'o'], [3, { p: 'pirChimneyUp', gh: 0.85 }, 'snap'], [13, { p: 'pirChimneyUp', gh: 0.9, ln: -14 }, 'sine'],
      [18, { p: 'pirAirSlamW', gh: 0.75 }, 'o'], [24, { p: 'pirAirSlamW', hd: -20, glow: 1 }, 'sine'],
      [26, { p: 'pirChimneyDown', gh: 1 }, 'snap'], [32, 'pirChimneyDown'], [42, 'pirFall', 'sine'], [52, 'pirFall'],
    ],
    hits: [
      { f: 3, n: 3, seg: PIR_THRUST, pad: 28, dmg: 22, stun: 30, kb: [20, -300], akb: [20, -300], stop: 3, h: 'mid', fx: 'pirClang', sfx: 'pirClang', pirBlade: true },
      { f: 8, n: 3, box: [-30, -210, 200, 260], dmg: 20, stun: 30, kb: [0, 0], akb: [0, -10], stop: 3, h: 'mid', fx: 'pirFlame', sfx: 'pirBellows', pirBlade: true },
      { f: 13, n: 3, box: [-30, -210, 200, 260], dmg: 20, stun: 30, kb: [0, 0], akb: [0, -10], stop: 3, h: 'mid', fx: 'pirFlame', sfx: 'pirClang', pirBlade: true },
      { f: 26, n: 4, box: [-50, -180, 240, 300], dmg: 62, stun: 36, kb: [130, 960], akb: [130, 1120], gb: true, stop: 10, h: 'high', fx: 'pirHeavy', sfx: 'pirHeavy', big: 2, pirBlade: true },
    ],
    ev: [[2, 'pirComboLCU'], [18, 'pirGlintFx'], [26, 'pirLCUCrashFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 64, 520);
      if (!pirCanHold(F, O)) return;
      if (pirCarryFresh(F, f, 4, 15)) F.pirTopY = Math.min(F.y - 280, -320);
      pirCarry(F, O, f, 4, 15, F.pirTopY || -320, 64, -44, 'o');
      if (f >= 16 && f <= 23) {
        pirGoTo(F, F.x, (F.pirTopY || -320) - 30 * Math.sin(Math.PI * (f - 15) / 8));
        pirHoldAt(O, F.x + F.face * 64, F.y + 20, 0.35, 'pirFurnaceUp');
      }
      if (f >= 24 && f <= 30) {
        const u = (f - 23) / 7;
        pirGoTo(F, F.x + F.face * 3, lerp((F.pirTopY || -320) - 16, -10, Ease.i2(u)));
        if (f <= 25) pirHoldAt(O, F.x + F.face * 62, Math.min(-2, F.y + 54), 0.5, 'airHit');
      }
    },
    cancel: ['X'], cw: [30, 48],
  },

  // ================= leve ← : Virar na Tenaz (FXD.pirGrindWheel) =================
  LB2: {
    name: 'Pinça de Retorno', s: 8, a: 4, r: 17,
    anim: [[0, 'pirRetreat'], [3, 'pirBackCutW', 'o'], [8, { p: 'pirPullTongs', gh: 0.8 }, 'snap'], [12, 'pirPullTongs'], [18, 'pirTapEnd', 'o'], [29, 'ready', 'sine']],
    vel: [[0, 0], [3, 560], [8, 150], [10, 0], [14, -90], [18, 0]],
    hits: [{ f: 8, n: 4, seg: PIR_THRUST, pad: 22, dmg: 28, stun: 26, bstun: 12, kb: [0, 0], pullTo: 84, stop: 4, h: 'mid', fx: 'pirClang', sfx: 'pirClang', pirBlade: true }],
    ev: [[8, 'pirTongsGrabFx']],
  },
  LCB: {
    name: 'Virar na Tenaz', s: 3, a: 27, r: 24, multi: true,
    anim: [
      [0, 'pirPullTongs'], [1, 'pirBackCutW', 'o'], [3, { p: 'pirClampHold', gh: 0.85 }, 'snap'],
      [7, { p: 'pirClampHold', ln: 24, gh: 0.7 }, 'sine'], [12, { p: 'pirGrindVault', turn: 1.0, gh: 0.9 }, 'l'],
      [17, { p: 'pirGrindVault', turn: 1.65, gh: 0.9 }, 'l'], [21, { p: 'pirHurlW', turn: 2, gh: 0.5 }, 'o'],
      [25, { p: 'pirHurl', turn: 2, gh: 1 }, 'snap'], [30, { p: 'pirDriveOver', turn: 2, gh: 0.35 }, 'o'],
      [40, { p: 'pirTapEnd', turn: 2 }, 'sine'], [54, { p: 'ready', turn: 2 }, 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: PIR_THRUST, pad: 24, dmg: 22, stun: 32, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'pirClang', sfx: 'pirClang', pirBlade: true },
      { f: 10, n: 3, box: [-80, -200, 240, 210], dmg: 18, stun: 32, bstun: 10, kb: [0, 0], akb: [0, -10], stop: 3, h: 'mid', fx: 'pirClang', sfx: 'pirClang', pirBlade: true },
      { f: 17, n: 3, box: [-80, -200, 240, 210], dmg: 18, stun: 32, bstun: 10, kb: [0, 0], akb: [0, -10], stop: 3, h: 'mid', fx: 'pirFlame', sfx: 'pirClang', pirBlade: true },
      { f: 25, n: 4, box: [-20, -200, 230, 205], dmg: 64, stun: 36, bstun: 16, kb: [960, -270], akb: [960, -290], wb: true, stop: 10, h: 'mid', fx: 'pirHeavy', sfx: 'pirHeavy', big: 2, pirBlade: true },
    ],
    noPush: [4, 24],
    ev: [[2, 'pirComboLCB'], [25, 'pirHurlBurstFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 82, 560);
      if (!pirCanHold(F, O)) return;
      if (f >= 4 && f <= 6) pirPin(M, F, O, f, 4, 6, 'hitMid');
      if (f === 7) {
        const lim = pirLim(), d = clamp(Math.abs(O.x - F.x) / 2, 54, 78);
        F.pirCx = clamp((F.x + O.x) / 2, -lim + d, lim - d);
        F.pirCd = d;
        F.pirCs = sgn(F.x - O.x) || -F.face;
      }
      if (f >= 7 && f <= 20 && F.pirCs) {
        const u = Ease.io((f - 6) / 14), a = Math.PI * u, c = Math.cos(a), h = Math.sin(a) * 76;
        pirGoTo(F, F.pirCx + F.pirCs * c * F.pirCd, -h * 0.45);
        F.noPush = 1;
        pirHoldAt(O, F.pirCx - F.pirCs * c * F.pirCd, -16 - h * 0.85, 0.65, 'cineSpin');
        if (Math.abs(O.x - F.x) > 8) pirFaceO(F, O);
      }
      if (f >= 21 && f <= 24) {
        pirFaceO(F, O);
        pirHoldAt(O, F.x + F.face * 76, -34, 0.55, 'airHit');
      }
    },
    cancel: ['X'], cw: [29, 49],
  },

  // ================= chute parado : Fole Duplo (FXD.pirTwinBellows — 5 chutes!) =================
  K2: {
    name: 'Segunda Bota', s: 7, a: 4, r: 17,
    anim: [[0, 'pirBoot'], [3, 'pirBootW', 'o'], [7, { p: 'pirBoot2', gh: 0.7 }, 'snap'], [11, 'pirBootOver', 'o'], [18, 'pirBootEnd', 'sine'], [28, 'ready', 'sine']],
    vel: [[0, 0], [3, 340], [8, 140], [11, 0]],
    hits: [{ f: 7, n: 4, seg: PIR_BACK_BOOT, pad: 22, dmg: 40, stun: 23, bstun: 13, kb: [330, 0], stop: 5, h: 'mid', fx: 'pirBoot', sfx: 'pirBoot', pirBlade: false }],
    ev: [[7, 'pirBootFx']],
  },
  KC: {
    name: 'Fole Duplo', s: 3, a: 25, r: 22, multi: true,
    anim: [
      [0, 'pirBoot2'], [1, 'pirBootW', 'o'], [3, { p: 'pirBellowStompA', gh: 0.8 }, 'snap'], [6, 'pirBootW', 'o'],
      [8, { p: 'pirBellowStompB', gh: 0.8 }, 'snap'], [11, 'pirBootW', 'o'], [13, { p: 'pirBellowStompA', gh: 0.85 }, 'snap'],
      [16, 'pirBootW', 'o'], [18, { p: 'pirBellowStompB', gh: 0.9 }, 'snap'],
      [21, 'pirMarchKickW', 'o'], [24, { p: 'pirMarchKick', gh: 1, glow: 0.95 }, 'snap'], [29, { p: 'pirBootOver', gh: 0.3 }, 'o'],
      [39, 'pirBootEnd', 'sine'], [50, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: PIR_BOOT, pad: 24, dmg: 18, stun: 26, bstun: 10, kb: [20, 0], stop: 3, h: 'mid', fx: 'pirBoot', sfx: 'pirBoot', pirBlade: false },
      { f: 8, n: 3, box: [0, -175, 185, 175], dmg: 18, stun: 26, bstun: 10, kb: [0, 0], stop: 3, h: 'mid', fx: 'pirFlame', sfx: 'pirBellows', pirBlade: false },
      { f: 13, n: 3, box: [0, -175, 185, 175], dmg: 20, stun: 26, bstun: 10, kb: [0, 0], stop: 3, h: 'mid', fx: 'pirFlame', sfx: 'pirBoot', pirBlade: false },
      { f: 18, n: 3, box: [0, -175, 185, 175], dmg: 22, stun: 28, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'pirFlame', sfx: 'pirBellows', pirBlade: false },
      { f: 24, n: 4, seg: PIR_BOOT, pad: 28, dmg: 58, stun: 36, bstun: 16, kb: [940, -320], akb: [940, -340], wb: true, stop: 10, h: 'mid', fx: 'pirHeavy', sfx: 'pirHeavy', big: 2, pirBlade: false },
    ],
    noPush: [4, 23],
    ev: [[1, 'pirComboKC'], [3, 'pirKCPump', { side: 0 }], [8, 'pirKCPump', { side: 1 }], [13, 'pirKCPump', { side: 0 }], [18, 'pirKCPump', { side: 1 }], [24, 'pirKCFinalBlast']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 82, 560);
      if (!pirCanHold(F, O)) return;
      pirPin(M, F, O, f, 4, 23, 'hitMid');
      if (f >= 4 && f <= 21) chaseTo(F, O, 78, 240);
      if (f >= 22 && f <= 25) F.vx = F.face * 240;
    },
    cancel: ['X'], cw: [28, 46],
  },

  // ================= chute → : Trilho Quente (FXD.pirSlagCart) =================
  KF2: {
    name: 'Salto de Carvão', s: 7, a: 5, r: 18,
    anim: [[0, 'pirMarchKick'], [3, 'pirMarchKickW', 'o'], [7, { p: 'pirHopKick', gh: 0.8 }, 'snap'], [12, 'pirHopKick'], [19, 'pirLand', 'o'], [30, 'ready', 'sine']],
    vel: [[0, 0], [3, 740], [10, 480], [14, 0]],
    impulse: [[4, -400]],
    hits: [{ f: 7, n: 5, seg: [PIR_BOOT, PIR_BACK_BOOT], pad: 22, dmg: 40, stun: 22, bstun: 13, kb: [370, 0], akb: [370, -200], stop: 5, h: 'mid', fx: 'pirBoot', sfx: 'pirBoot', pirBlade: false }],
    ev: [[3, 'pirStepDust'], [7, 'pirBootFx']],
  },
  KCF: {
    name: 'Trilho Quente', s: 3, a: 25, r: 23, multi: true,
    anim: [
      [0, 'pirHopKick'], [1, 'pirMarchKickW', 'o'], [3, { p: 'pirBellowStompA', gh: 0.8 }, 'snap'], [7, 'pirMarchKickW', 'o'],
      [10, { p: 'pirBellowStompB', gh: 0.85 }, 'snap'], [14, 'pirMarchKickW', 'o'], [16, { p: 'pirBellowStompA', gh: 0.9 }, 'snap'],
      [19, 'pirBargeW', 'o'], [23, { p: 'pirBarge', gh: 1 }, 'snap'], [29, 'pirBarge'], [38, 'pirSlamEnd', 'sine'], [51, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: PIR_BOOT, pad: 26, dmg: 26, stun: 30, bstun: 10, kb: [30, 0], stop: 4, h: 'mid', fx: 'pirBoot', sfx: 'pirBoot', pirBlade: false },
      { f: 10, n: 3, box: [0, -180, 195, 180], dmg: 24, stun: 30, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'pirBoot', sfx: 'pirBoot', pirBlade: false },
      { f: 16, n: 3, box: [0, -180, 195, 180], dmg: 24, stun: 30, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'pirFlame', sfx: 'pirBoot', pirBlade: false },
      { f: 23, n: 4, box: [-10, -195, 220, 195], dmg: 66, stun: 36, bstun: 16, kb: [1000, -280], akb: [1000, -300], wb: true, stop: 10, h: 'mid', fx: 'pirHeavy', sfx: 'pirHeavy', big: 2, pirBlade: false },
    ],
    noPush: [4, 24],
    ev: [[2, 'pirComboKCF'], [10, 'pirRailTrackFx'], [16, 'pirRailTrackFx'], [23, 'pirKCFSpillFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 84, 620);
      if (!pirCanHold(F, O)) return;
      if (f >= 4 && f <= 21) { pirShove(F, O, 4.0); pirPin(M, F, O, f, 4, 21, 'hitMid'); chaseTo(F, O, 80, 380); }
      if (f >= 21 && f <= 24) F.vx = F.face * 340;
    },
    cancel: ['X'], cw: [27, 46],
  },

  // ================= chute ↓ : Quebra-Escória (FXD.pirCastMold) =================
  KD2: {
    name: 'Gancho de Sola', s: 5, a: 4, r: 17,
    anim: [[0, 'pirLowKick'], [2, 'pirScoopBootW', 'o'], [5, { p: 'pirScoopBoot', gh: 0.8 }, 'snap'], [9, 'pirScoopBoot'], [16, 'pirScoopBootW', 'o'], [26, 'ready', 'sine']],
    vel: [[0, 0], [2, 350], [6, 60], [8, 0]],
    hits: [{ f: 5, n: 4, seg: PIR_BOOT, pad: 24, dmg: 38, stun: 26, bstun: 12, kb: [80, -460], akb: [70, -440], stop: 5, h: 'low', fx: 'pirBoot', sfx: 'pirBoot', pirBlade: false }],
    ev: [[5, 'pirBootFx']],
  },
  KCD: {
    name: 'Quebra-Escória', s: 3, a: 24, r: 23, multi: true,
    anim: [
      [0, 'pirScoopBoot'], [1, 'pirLowKickW', 'o'], [3, { p: 'pirLowKick', gh: 0.8 }, 'snap'],
      [8, 'pirBackCutW', 'o'], [11, { p: 'pirHoistUp', gh: 0.85 }, 'snap'], [15, 'pirHoistUp'],
      [18, 'pirCrushBootW', 'o'], [22, { p: 'pirCrushBoot', gh: 1, sq: 0.88 }, 'snap'], [28, { p: 'pirCrushBoot', sq: 1 }],
      [38, 'pirBootEnd', 'sine'], [50, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, box: [0, -95, 195, 95], dmg: 26, stun: 32, bstun: 10, kb: [0, 0], akb: [0, -80], stop: 4, h: 'low', fx: 'pirBoot', sfx: 'pirBoot', pirBlade: false },
      { f: 11, n: 3, box: [-20, -180, 210, 180], dmg: 24, stun: 32, bstun: 10, kb: [0, -320], akb: [0, -320], stop: 4, h: 'mid', fx: 'pirClang', sfx: 'pirClang', pirBlade: true },
      { f: 16, n: 2, box: [-20, -210, 210, 210], dmg: 22, stun: 32, bstun: 10, kb: [0, 0], akb: [0, -10], stop: 4, h: 'mid', fx: 'pirClang', sfx: 'pirClang', pirBlade: true },
      { f: 22, n: 4, box: [-30, -210, 225, 220], dmg: 64, stun: 38, bstun: 16, kb: [100, 980], akb: [100, 1120], gb: true, stop: 10, h: 'high', fx: 'pirHeavy', sfx: 'pirHeavy', big: 2, pirBlade: false },
    ],
    noPush: [4, 26],
    ev: [[2, 'pirComboKCD'], [11, 'pirTongsGrabFx'], [22, 'pirKCDShatterFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 80, 600);
      if (!pirCanHold(F, O)) return;
      if (f >= 4 && f <= 10) pirHoldAt(O, F.x + F.face * 74, -24, 0.45, 'pirAnvilPin');
      if (f >= 11 && f <= 21) pirHoldAt(O, F.x + F.face * 72, lerp(-36, -120, Ease.o(Math.min(1, (f - 10) / 8))), 0.5, 'airHit');
      if (f >= 4 && f <= 21) F.vx = 0;
    },
    cancel: ['X'], cw: [26, 45],
  },

  // ================= chute ↑ : Fagulha Alta (FXD.pirFoundryHoist) =================
  KU2: {
    name: 'Segundo Salto da Forja', s: 6, a: 4, r: 18, landEnds: true, landLag: 8,
    anim: [[0, 'pirApex'], [2, 'pirTuck', 'o'], [6, { p: 'pirAirKickUp', gh: 0.8 }, 'snap'], [10, 'pirAirKickUp'], [18, 'pirFall', 'o'], [28, 'pirFall']],
    script(M, F, O, f) { if (f === 2) leapAfter(F, O, -1140, 260); },
    hits: [{ f: 6, n: 4, seg: PIR_BOOT, pad: 24, dmg: 38, stun: 30, kb: [60, -760], akb: [60, -820], stop: 5, h: 'mid', fx: 'pirBoot', sfx: 'pirBoot', pirBlade: false }],
    ev: [[6, 'pirBootFx']],
  },
  KCU: {
    name: 'Fagulha Alta', s: 3, a: 26, r: 23, multi: true, landEnds: true, landLag: 10,
    anim: [
      [0, 'pirAirKickUp'], [1, 'pirTuck', 'o'], [3, { p: 'pirKneeUp', gh: 0.8 }, 'snap'], [7, 'pirTuck', 'o'],
      [10, { p: 'pirAirKickUp', gh: 0.85 }, 'snap'], [14, 'pirAirSlashW', 'o'], [17, { p: 'pirAirSlash', gh: 0.9 }, 'snap'],
      [21, 'pirAirStompW', 'o'], [25, { p: 'pirCraneDrop', gh: 1 }, 'snap'], [31, 'pirCraneDrop'],
      [41, 'pirFall', 'sine'], [52, 'pirFall'],
    ],
    hits: [
      { f: 3, n: 3, seg: PIR_BOOT, pad: 28, dmg: 24, stun: 30, kb: [20, -300], akb: [20, -300], stop: 4, h: 'mid', fx: 'pirBoot', sfx: 'pirBoot', pirBlade: false },
      { f: 10, n: 3, box: [-20, -220, 200, 270], dmg: 22, stun: 30, kb: [0, 0], akb: [0, -10], stop: 3, h: 'mid', fx: 'pirBoot', sfx: 'pirBoot', pirBlade: false },
      { f: 17, n: 3, box: [-20, -220, 210, 270], dmg: 24, stun: 30, kb: [0, 0], akb: [0, -10], stop: 4, h: 'mid', fx: 'pirSlash', sfx: 'pirClang', pirBlade: true },
      { f: 25, n: 4, box: [-40, -180, 235, 300], dmg: 68, stun: 36, kb: [140, 980], akb: [140, 1120], gb: true, stop: 10, h: 'high', fx: 'pirHeavy', sfx: 'pirHeavy', big: 2, pirBlade: true },
    ],
    ev: [[2, 'pirComboKCU'], [10, 'pirBootSparksFx'], [17, 'pirSwingFx'], [25, 'pirKCUDropFx']],
    script(M, F, O, f) {
      if (!pirCanHold(F, O)) return;
      if (pirCarryFresh(F, f, 4, 18)) F.pirTopY = Math.min(F.y - 260, -300);
      pirCarry(F, O, f, 4, 18, F.pirTopY || -300, 64, -30, 'sine');
      if (f >= 19 && f <= 24) {
        pirGoTo(F, F.x, (F.pirTopY || -300) - 24);
        pirHoldAt(O, F.x + F.face * 64, F.y + 12, 0.4, 'pirFurnaceUp');
      }
      if (f >= 25 && f <= 30) pirGoTo(F, F.x + F.face * 2, lerp((F.pirTopY || -300) - 24, -10, Ease.i2((f - 24) / 6)));
    },
    cancel: ['X'], cw: [30, 47],
  },

  // ================= chute ← : Meia-Volta na Forja (FXD.pirColossalTongs) =================
  KB2: {
    name: 'Retorno de Ferradura', s: 8, a: 4, r: 18,
    anim: [[0, { p: 'ready', turn: 2 }], [3, { p: 'pirBackHeelW', turn: 2.5 }, 'i2'], [8, { p: 'pirBackHeel2', turn: 3, gh: 0.75 }, 'snap'], [12, { p: 'pirBackHeel2', turn: 3.1 }], [20, { p: 'ready', turn: 4, gh: 0 }, 'o'], [30, { p: 'ready', turn: 4 }]],
    vel: [[0, 0], [3, 620], [8, 120], [10, 0]],
    hits: [{ f: 8, n: 4, seg: [PIR_BOOT, PIR_BACK_BOOT], pad: 26, dmg: 36, stun: 24, bstun: 15, kb: [0, 0], pullTo: 86, stop: 5, h: 'mid', fx: 'pirBoot', sfx: 'pirBoot', pirBlade: false }],
    ev: [[8, 'pirBootFx']],
  },
  KCB: {
    name: 'Meia-Volta na Forja', s: 3, a: 25, r: 24, multi: true,
    anim: [
      [0, { p: 'ready', turn: 0 }], [1, 'pirBootW', 'o'], [3, { p: 'pirBoot', gh: 0.8 }, 'snap'],
      [6, { p: 'pirApronSpin', turn: 0.4, gh: 0.65 }, 'o'], [10, { p: 'pirApronSpin', turn: 1.0, gh: 0.9 }, 'l'],
      [14, { p: 'pirApronSpin', turn: 1.6, gh: 0.9 }, 'l'], [18, { p: 'pirApronSpin', turn: 2.2, gh: 0.7 }, 'o'],
      [21, { p: 'pirBackHeelW', turn: 2.5, gh: 0.5 }, 'i2'], [24, { p: 'pirBackHeel', turn: 3, gh: 1, glow: 1 }, 'snap'],
      [30, { p: 'pirBackHeel', turn: 3.1 }], [40, { p: 'ready', turn: 4, gh: 0 }, 'o'], [52, { p: 'ready', turn: 4 }, 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: PIR_BOOT, pad: 24, dmg: 24, stun: 30, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'pirBoot', sfx: 'pirBoot', pirBlade: false },
      { f: 9, n: 3, box: [-130, -200, 260, 200], dmg: 22, stun: 30, bstun: 10, kb: [0, 0], stop: 3, h: 'mid', fx: 'pirFlame', sfx: 'pirBellows', pirBlade: false },
      { f: 15, n: 3, box: [-130, -200, 260, 200], dmg: 22, stun: 30, bstun: 10, kb: [0, 0], stop: 3, h: 'mid', fx: 'pirFlame', sfx: 'pirBoot', pirBlade: false },
      { f: 24, n: 4, box: [-20, -205, 230, 205], dmg: 68, stun: 36, bstun: 16, kb: [980, -290], akb: [980, -310], wb: true, stop: 10, h: 'mid', fx: 'pirHeavy', sfx: 'pirHeavy', big: 2, pirBlade: false },
    ],
    noPush: [4, 23],
    ev: [[2, 'pirComboKCB'], [24, 'pirHurlBurstFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 82, 560);
      if (!pirCanHold(F, O)) return;
      pirPin(M, F, O, f, 4, 23, 'cineSpin');
      pirThrough(M, F, O, f, 6, 17, 94);
      if (f >= 18 && f <= 23) pirFaceO(F, O);
      if (f >= 21 && f <= 24) F.vx = F.face * 150;
    },
    cancel: ['X'], cw: [28, 48],
  },
});

// Kit completo de 49 golpes pronto: cadastra Pirra no elenco compilado
CHAR_DEFS.pirra = PIR_DEF;
