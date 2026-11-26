// Azougue, o Alquimista Líquido — sequências de leve e de chute (etapa 2 e os 9 combos fluidos direcionais) e cadastro
// final em CHAR_DEFS.merc. Cada um dos 10 combos fluidos tem escultura sólida única em merc-combo.js!
'use strict';

function mrcShove(F, O, dx) {
  const lim = mrcLim();
  O.x = clamp(O.x + F.face * dx, -lim, lim);
  O.vx = 0;
}

function mrcThrough(M, F, O, f, f0, f1, gap) {
  if (f < f0 || f > f1) return;
  const fresh = f === f0 || (F.mrcThF !== f - 1 && F.mrcThF !== f);
  F.mrcThF = f;
  if (fresh) {
    const side = sgn(O.x - F.x) || F.face, lim = mrcLim();
    F.mrcPx0 = F.x;
    F.mrcPx1 = clamp(O.x + side * gap, -lim, lim);
  }
  const u = Ease.io((f - f0 + 1) / (f1 - f0 + 1));
  mrcGoTo(F, lerp(F.mrcPx0, F.mrcPx1, u), 0);
  F.noPush = 1;
  if (f === f1) { F.vx = 0; F.noPush = 0; }
  void M;
}

function mrcCarryFresh(F, f, f0, f1) {
  return f >= f0 && f <= f1 && (f === f0 || (F.mrcCf !== f - 1 && F.mrcCf !== f));
}
function mrcCarry(F, O, f, f0, f1, y1, dx, dy, ease) {
  if (f < f0 || f > f1) return;
  if (mrcCarryFresh(F, f, f0, f1)) { F.mrcCy0 = F.y; F.mrcCx0 = F.x; }
  F.mrcCf = f;
  const u = (Ease[ease || 'o'])((f - f0 + 1) / (f1 - f0 + 1));
  mrcGoTo(F, F.mrcCx0, lerp(F.mrcCy0, y1, u));
  mrcHoldAt(O, F.x + F.face * dx, F.y + dy, 0.6, 'mrcSuspended');
}

Object.assign(MRC_DEF.poses, mrcPoses({
  // ---------- etapas 2 ----------
  mrcLunge2: { hip: [28, -62], ln: 32, hd: -14, hF: [-30, 12], hB: [56, -4], fF: [72, 0], fB: [-36, -8], pl: 40, pa: 0, aux: 0.55, glow: 0.55 },
  mrcLowCut2: { hip: [18, -46], ln: 44, hd: -14, hF: [50, 34], hB: [-26, 14], fF: [66, 0], fB: [-44, 0], pl: 50, pa: 14, aux: 0.2, glow: 0.55 },
  mrcUpCut2: { hip: [0, -92], ln: -10, hd: -18, hF: [48, -40], hB: [-30, -8], fF: [22, -40], fB: [-14, -20], pl: 52, pa: -56, aux: 0.6, glow: 0.65 },
  mrcPullCut: { hip: [16, -68], ln: 20, hd: -10, hF: [54, -10], hB: [-28, 12], fF: [52, 0], fB: [-36, -4], pl: 52, pa: -4, aux: 0.55, glow: 0.55 },
  mrcKick2: { hip: [14, -84], ln: -4, hd: -6, hF: [30, -14], hB: [-30, 4], fF: [-18, 0], fB: [58, -36], glow: 0.4 },
  mrcHopKick: { hip: [10, -94], ln: -24, hd: 6, hF: [-4, 14], hB: [-36, -2], fF: [92, -60], fB: [34, -38], glow: 0.5 },
  mrcScoopW: { hip: [-6, -58], ln: 22, hd: -6, hF: [34, 22], hB: [-20, 18], fF: [34, 0], fB: [-44, 0] },
  mrcScoop: { hip: [2, -70], ln: -14, hd: -6, hF: [12, 18], hB: [-36, 4], fF: [90, -34], fB: [-24, 0], glow: 0.5 },
  mrcAirUpKick: { hip: [0, -92], ln: -26, hd: -12, hF: [12, -20], hB: [-30, 10], fF: [64, -84], fB: [-8, -20], glow: 0.55 },
  mrcBackKick2: { hip: [6, -86], ln: 28, hd: 12, hF: [14, 12], hB: [-14, 18], fF: [24, 0], fB: [-100, -76], glow: 0.55 },
  // ---------- combos fluidos ----------
  // LCF: Maré de Cromo (surfa/empurra a Onda Tsunami eriçada de agulhas)
  mrcTidePush: { hip: [14, -60], ln: 28, hd: -12, hF: [52, -4], hB: [42, 8], fF: [54, -6], fB: [-42, -4], pl: 42, pa: -2, aux: 0.2, glow: 0.6 },
  mrcTideA: { hip: [22, -62], ln: 34, hd: -16, hF: [60, -10], hB: [48, 2], fF: [62, -6], fB: [-38, -6], pl: 62, pa: -6, aux: 0.2, glow: 0.8 },
  mrcTideB: { hip: [24, -62], ln: 34, hd: -16, hF: [60, 4], hB: [46, 12], fF: [62, -4], fB: [-38, -6], pl: 68, pa: 6, aux: 0.6, glow: 0.85 },
  mrcTideCrash: { hip: [30, -58], ln: 44, hd: -18, hF: [62, -4], hB: [52, 6], fF: [76, 0], fB: [-42, -8], pl: 86, pa: 0, aux: 1, glow: 1 },
  // LCD: Poça Espelhada -> Balança Alquímica Gigante de Hermes
  mrcScaleSweep: { hip: [12, -32], ln: 66, hd: -24, hF: [56, 20], hB: [-26, 20], fF: [-60, -4], fB: [-72, -10], pl: 56, pa: 10, aux: 0.2, glow: 0.7 },
  mrcScaleLift: { hip: [0, -86], ln: -10, hd: -18, hF: [52, -40], hB: [-48, -36], fF: [36, 0], fB: [-36, 0], pl: 58, pa: -48, aux: 0.6, glow: 0.9 },
  mrcScaleJudge: { hip: [-4, -88], ln: -16, hd: -10, hF: [38, -54], hB: [-44, -22], fF: [34, 0], fB: [-38, 0], pl: 52, pa: -75, aux: 1, glow: 0.95 },
  mrcScaleSlam: { hip: [18, -52], ln: 48, hd: -8, hF: [58, 30], hB: [40, 36], fF: [64, 0], fB: [-42, -4], pl: 76, pa: 32, aux: 1, glow: 1 },
  // LCU: Termômetro Vivo (ferve mercúrio até 100° e estoura o bulbo superior)
  mrcThermUp: { hip: [0, -94], ln: -4, hd: -26, hF: [30, -56], hB: [-22, -50], fF: [8, -26], fB: [-8, -14], pl: 68, pa: -88, aux: 0.6, glow: 0.95 },
  mrcThermDive: { hip: [0, -86], ln: 68, hd: -24, hF: [54, 18], hB: [-32, 12], fF: [-48, -44], fB: [-62, -32], pl: 82, pa: 56, aux: 0.6, glow: 1 },
  // LCB: Passagem Líquida (mergulha literalmente dentro do Espelho Oval Vertical e estilhaça por trás!)
  mrcMirrorRaise: { hip: [-4, -76], ln: 6, hd: -6, hF: [52, -18], hB: [-26, -24], fF: [36, 0], fB: [-42, 0], pl: 44, pa: -12, aux: 0.2, glow: 0.85 },
  mrcMirrorDive: { hip: [16, -64], ln: 46, hd: -16, hF: [56, 8], hB: [42, 14], fF: [-28, -14], fB: [-44, -8], pl: 36, pa: 6, aux: 0.6, glow: 1 },
  mrcFlowBurst: { hip: [20, -66], ln: 26, hd: -14, hF: [60, -14], hB: [-38, 12], fF: [58, 0], fB: [-40, -4], pl: 86, pa: -10, aux: 0.6, glow: 1 },
  // KC, KCF, KCD, KCU, KCB
  mrcSpinKickA: { hip: [4, -82], ln: -24, hd: 2, hF: [18, 6], hB: [-38, -4], fF: [90, -58], fB: [-24, 0], glow: 0.6 },
  mrcSpinKickB: { hip: [4, -82], ln: -24, hd: 2, hF: [-22, 8], hB: [28, -8], fF: [-24, 0], fB: [90, -58], glow: 0.6 },
  mrcHeavyKick: { hip: [14, -84], ln: -30, hd: 4, hF: [22, 4], hB: [-44, -10], fF: [98, -72], fB: [-26, 0], glow: 1 },
  mrcCoilPump: { hip: [12, -74], ln: 20, hd: -8, hF: [56, -10], hB: [48, 2], fF: [52, 0], fB: [-42, 0], pl: 50, pa: -4, aux: 0.6, glow: 0.85 },
  mrcAnvilLeap: { hip: [0, -92], ln: -16, hd: -10, hF: [28, -36], hB: [-26, -30], fF: [22, -46], fB: [-12, -32], glow: 0.75 },
  mrcAnvilDrop: { hip: [0, -78], ln: 32, hd: 12, hF: [42, 18], hB: [-34, 12], fF: [36, 0], fB: [-18, -28], pl: 52, pa: 35, aux: 1, glow: 1 },
  mrcSubKickA: { hip: [0, -92], ln: -24, hd: -10, hF: [18, -16], hB: [-30, 10], fF: [72, -74], fB: [-10, -20], glow: 0.7 },
  mrcSubKickB: { hip: [0, -92], ln: -24, hd: -10, hF: [-20, -20], hB: [26, 10], fF: [-10, -20], fB: [72, -74], glow: 0.7 },
  mrcCaduceusApex: { hip: [0, -96], ln: -24, hd: -20, hF: [48, -42], hB: [-46, -40], fF: [32, -148], fB: [-10, -22], pl: 40, pa: -45, aux: 0.2, glow: 1 },
  mrcAxe: { hip: [0, -88], ln: 26, hd: 8, hF: [28, 18], hB: [-26, 6], fF: [64, -8], fB: [-14, -28], glow: 1 },
  mrcCloneSplit: { hip: [-4, -76], ln: 8, hd: -8, hF: [56, -18], hB: [-42, -16], fF: [44, 0], fB: [-42, 0], pl: 46, pa: -10, aux: 0.5, glow: 0.75 },
  mrcCloneSlide: { hip: [8, -44], ln: -28, hd: 10, hF: [52, -12], hB: [-34, 18], fF: [78, -12], fB: [-24, -4], pl: 50, pa: -8, aux: 0.2, glow: 0.9 },
}));

Object.assign(MOVES.merc, {
  // ================= leve → : Maré de Cromo (Onda Tsunami eriçada de agulhas) =================
  LF2: {
    name: 'Segunda Vazão', s: 6, a: 3, r: 15,
    anim: [[0, 'mrcLungeOver'], [2, { p: 'mrcLungeW', gh: 0.3 }, 'o'], [6, { p: 'mrcLunge2', gh: 0.8 }, 'snap'], [9, { p: 'mrcLunge2', gh: 0.3 }], [16, { p: 'mrcLungeEnd', gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 660], [7, 260], [10, 0]],
    hits: [{ f: 6, n: 3, seg: [MRC_BLADE, MRC_BACK_ARM], pad: 20, dmg: 30, stun: 21, bstun: 11, kb: [200, 0], stop: 4, h: 'mid', fx: 'mrcSlash', sfx: 'mrcSlash' }],
    ev: [[2, 'mrcDashFx'], [6, 'mrcSlashFx']],
  },
  LCF: {
    name: 'Maré de Cromo', s: 3, a: 25, r: 24, multi: true,
    anim: [
      [0, 'mrcLunge2'], [1, { p: 'mrcTidePush', gh: 0.35 }, 'o'], [3, { p: 'mrcTideA', gh: 0.75 }, 'snap'],
      [6, 'mrcTidePush', 'sine'], [8, { p: 'mrcTideB', gh: 0.75 }, 'snap'],
      [11, 'mrcTidePush', 'sine'], [13, { p: 'mrcTideA', gh: 0.75 }, 'snap'],
      [16, 'mrcTidePush', 'sine'], [18, { p: 'mrcTideB', gh: 0.8 }, 'snap'],
      [21, { p: 'mrcRamW', gh: 0.55 }, 'o'], [24, { p: 'mrcTideCrash', gh: 1 }, 'snap'], [30, { p: 'mrcRamOver', gh: 0.4 }, 'o'],
      [39, { p: 'mrcRamEnd', gh: 0 }, 'sine'], [52, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: MRC_BLADE, pad: 24, dmg: 22, stun: 28, bstun: 10, kb: [40, 0], stop: 3, h: 'mid', fx: 'mrcSlash', sfx: 'mrcSlash' },
      { f: 8, n: 2, box: [0, -170, 170, 170], dmg: 18, stun: 26, bstun: 9, kb: [0, 0], stop: 3, h: 'mid', fx: 'mrcNeedle', sfx: 'mrcWhip' },
      { f: 13, n: 2, box: [0, -170, 170, 170], dmg: 18, stun: 26, bstun: 9, kb: [0, 0], stop: 3, h: 'mid', fx: 'mrcSlash', sfx: 'mrcSlash' },
      { f: 18, n: 2, box: [0, -170, 170, 170], dmg: 18, stun: 28, bstun: 9, kb: [0, 0], stop: 3, h: 'mid', fx: 'mrcNeedle', sfx: 'mrcWhip' },
      { f: 24, n: 4, box: [-10, -180, 210, 180], dmg: 50, stun: 36, bstun: 16, kb: [960, -300], akb: [960, -320], wb: true, stop: 10, h: 'mid', fx: 'mrcHeavy', sfx: 'mrcHeavy', big: 2 },
    ],
    noPush: [4, 26],
    ev: [[1, 'mrcLCFFx'], [3, 'mrcTideStepFx'], [24, 'mrcTideCrashFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 78, 560);
      if (!mrcCanHold(F, O)) return;
      if (f >= 4 && f <= 22) { mrcShove(F, O, 4.2); mrcPin(M, F, O, f, 4, 22, 'hitMid'); chaseTo(F, O, 74, 420); }
    },
    cancel: ['X'], cw: [28, 46],
  },

  // ================= leve ↓ : Poça Espelhada (Balança Alquímica Gigante de Hermes) =================
  LD2: {
    name: 'Corte Viscoso', s: 6, a: 3, r: 15,
    anim: [[0, 'mrcLowCutOver'], [3, { p: 'mrcLowCutW', gh: 0.3 }, 'o'], [6, { p: 'mrcLowCut2', gh: 0.8 }, 'snap'], [9, 'mrcLowCut2'], [16, { p: 'mrcLowCutW', gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 310], [7, 0]],
    hits: [{ f: 6, n: 3, seg: MRC_BLADE, pad: 22, dmg: 28, stun: 21, bstun: 11, kb: [140, 0], stop: 4, h: 'low', fx: 'mrcSlash', sfx: 'mrcSlash' }],
    ev: [[6, 'mrcSlashFx']],
  },
  LCD: {
    name: 'Poça Espelhada', s: 3, a: 31, r: 22, multi: true,
    anim: [
      [0, 'mrcLowCut2'], [1, { p: 'mrcSweepW', gh: 0.3 }, 'o'], [3, { p: 'mrcScaleSweep', gh: 0.9 }, 'snap'],
      [8, { p: 'mrcScaleSweep', gh: 0.65 }], [10, { p: 'mrcScaleSweep', gh: 0.9, pl: 68 }, 'snap'],
      [15, { p: 'mrcCrouch', gh: 0.4 }, 'o'], [18, { p: 'mrcScaleLift', gh: 0.9 }, 'snap'],
      [25, { p: 'mrcScaleJudge', gh: 0.6 }, 'sine'],
      [31, { p: 'mrcScaleSlam', gh: 1 }, 'snap'], [37, { p: 'mrcMaceOver', gh: 0.3 }, 'o'],
      [45, { p: 'mrcLand', gh: 0 }, 'sine'], [56, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 4, box: [0, -84, 190, 84], dmg: 24, stun: 28, bstun: 10, kb: [0, 0], stop: 4, h: 'low', fx: 'mrcSlash', sfx: 'mrcWhip' },
      { f: 10, n: 3, box: [-40, -84, 200, 84], dmg: 24, stun: 28, bstun: 10, kb: [0, 0], stop: 4, h: 'low', fx: 'mrcSlash', sfx: 'mrcWhip' },
      { f: 18, n: 3, box: [-60, -240, 220, 240], dmg: 22, stun: 32, bstun: 10, kb: [0, -620], akb: [0, -620], stop: 4, h: 'mid', fx: 'mrcNeedle', sfx: 'mrcWhip' },
      { f: 31, n: 4, box: [-60, -340, 240, 340], dmg: 54, stun: 36, bstun: 16, kb: [100, 950], akb: [120, 1100], gb: true, stop: 10, h: 'high', fx: 'mrcHeavy', sfx: 'mrcHeavy', big: 2 },
    ],
    noPush: [2, 30],
    ev: [[1, 'mrcLCDFx'], [3, 'mrcWaveFx'], [18, 'mrcMirrorSpikesFx'], [31, 'mrcAnvilCrushFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 70, 560);
      if (!mrcCanHold(F, O)) return;
      if (f >= 3 && f <= 12) chaseTo(F, O, 38, 520);
      if (f >= 4 && f <= 17) mrcPin(M, F, O, f, 4, 17, 'hitLow');
      if (f >= 19 && f <= 30) mrcHoldAt(O, F.x + F.face * 68, lerp(-60, -220, Ease.o(Math.min(1, (f - 18) / 7))), 0.5, 'mrcSuspended');
      if (f >= 13 && f <= 30) F.vx = 0;
    },
    cancel: ['X'], cw: [35, 52],
  },

  // ================= leve ↑ : Termômetro Vivo (Tubo Barométrico que ferve até 100° e estoura) =================
  LU2: {
    name: 'Agulha que Sobe', s: 7, a: 4, r: 19, landEnds: true, landLag: 6,
    anim: [[0, 'mrcUpTop'], [2, { p: 'mrcCrouch', gh: 0.2 }, 'o'], [4, { p: 'mrcTuck', gh: 0.6 }, 'o'], [7, { p: 'mrcUpCut2', gh: 0.8 }, 'snap'], [11, { p: 'mrcUpCut2', gh: 0.3 }], [20, { p: 'mrcFall', gh: 0 }, 'sine'], [30, 'mrcFall']],
    script(M, F, O, f) {
      if (f === 3) leapAfter(F, O, -800, 440);
      if (f >= 3 && f <= 10) chaseTo(F, O, 60, 520);
    },
    hits: [{ f: 7, n: 4, seg: MRC_BLADE, pad: 26, dmg: 30, stun: 26, bstun: 12, kb: [60, -760], akb: [50, -780], stop: 4, h: 'mid', fx: 'mrcNeedle', sfx: 'mrcSlash' }],
    ev: [[7, 'mrcSlashFx']],
  },
  LCU: {
    name: 'Termômetro Vivo', s: 3, a: 25, r: 24, multi: true, landEnds: true, landLag: 10,
    anim: [
      [0, 'mrcUpCut2'], [1, { p: 'mrcAirCutW', gh: 0.3 }, 'o'], [3, { p: 'mrcAirCut', gh: 0.8 }, 'snap'],
      [5, { p: 'mrcThermUp', gh: 0.85 }, 'o'], [13, { p: 'mrcThermUp', gh: 1, ln: -8 }, 'sine'],
      [17, { p: 'mrcTuck', rot: 120, gh: 0.6 }, 'o'], [22, { p: 'mrcThermDive', rot: 210, gh: 0.9 }, 'o'],
      [28, { p: 'mrcThermDive', rot: 250, gh: 1 }, 'snap'], [34, { p: 'mrcThermDive', rot: 270, gh: 0.4 }],
      [42, { p: 'mrcFall', rot: 360, gh: 0 }, 'sine'], [52, { p: 'mrcFall', rot: 360 }],
    ],
    hits: [
      { f: 3, n: 3, seg: MRC_BLADE, pad: 30, dmg: 22, stun: 30, kb: [20, -300], akb: [20, -300], stop: 3, h: 'mid', fx: 'mrcSlash', sfx: 'mrcSlash' },
      { f: 8, n: 3, box: [-40, -200, 200, 260], dmg: 18, stun: 30, kb: [0, 0], akb: [0, -10], stop: 3, h: 'mid', fx: 'mrcNeedle', sfx: 'mrcBrew' },
      { f: 13, n: 3, box: [-40, -200, 200, 260], dmg: 20, stun: 30, kb: [0, 0], akb: [0, -10], stop: 3, h: 'mid', fx: 'mrcNeedle', sfx: 'mrcBrew' },
      { f: 28, n: 4, box: [-60, -180, 240, 300], dmg: 62, stun: 36, kb: [120, 950], akb: [120, 1100], gb: true, stop: 10, h: 'high', fx: 'mrcHeavy', sfx: 'mrcHeavy', big: 2 },
    ],
    ev: [[1, 'mrcLCUFx'], [3, 'mrcSlashFx'], [28, 'mrcThermBurstFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 60, 520);
      if (!mrcCanHold(F, O)) return;
      if (mrcCarryFresh(F, f, 4, 14)) F.mrcTopY = Math.min(F.y - 300, -340);
      mrcCarry(F, O, f, 4, 14, F.mrcTopY || -340, 58, -50, 'o');
      if (f >= 15 && f <= 22) { mrcGoTo(F, F.x, (F.mrcTopY || -340) - 40 * Math.sin(Math.PI * (f - 14) / 8)); mrcHoldAt(O, O.x, O.y, 0.3, 'mrcSuspended'); }
      if (f >= 23 && f <= 30) {
        const u = (f - 22) / 8;
        mrcGoTo(F, F.x + F.face * 4, lerp((F.mrcTopY || -340) - 20, -10, Ease.i2(u)));
        if (f <= 27) mrcHoldAt(O, F.x + F.face * 56, Math.min(-2, F.y + 60), 0.5, 'airHit');
      }
    },
    cancel: ['X'], cw: [31, 48],
  },

  // ================= leve ← : Passagem Líquida (mergulha no Espelho Oval e estilhaça por trás!) =================
  LB2: {
    name: 'Puxada de Azougue', s: 8, a: 4, r: 17,
    anim: [[0, 'mrcBackStep'], [3, { p: 'mrcBackCutW', gh: 0.2 }, 'o'], [8, { p: 'mrcPullCut', gh: 0.8 }, 'snap'], [11, { p: 'mrcPullCut', gh: 0.3 }], [17, { p: 'mrcBackStep', gh: 0.2 }, 'o'], [29, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [3, 560], [8, 160], [10, 0], [14, -110], [18, 0]],
    hits: [{ f: 8, n: 4, seg: [MRC_BLADE, MRC_BACK_ARM], pad: 22, dmg: 28, stun: 26, bstun: 12, kb: [0, 0], pullTo: 84, stop: 4, h: 'mid', fx: 'mrcSlash', sfx: 'mrcSlash' }],
    ev: [[8, 'mrcSlashFx']],
  },
  LCB: {
    name: 'Passagem Líquida', s: 3, a: 25, r: 26, multi: true,
    anim: [
      [0, 'mrcPullCut'], [1, { p: 'mrcMirrorRaise', gh: 0.25 }, 'o'], [3, { p: 'mrcMirrorRaise', pl: 58, gh: 0.7 }, 'snap'],
      [6, { p: 'mrcMirrorDive', gh: 0.9, vis: 0.6 }, 'o'],
      [9, { p: 'mrcMirrorDive', gh: 1, vis: 0.14 }, 'l'],
      [13, { p: 'mrcMirrorDive', gh: 1, vis: 0.14 }, 'l'],
      [16, { p: 'mrcMirrorDive', turn: 1, gh: 0.85, vis: 0.75 }, 'o'],
      [20, { p: 'mrcForm3W', turn: 1, gh: 0.45, vis: 1 }, 'o'],
      [24, { p: 'mrcFlowBurst', turn: 1, gh: 1 }, 'snap'], [30, { p: 'mrcFlowBurst', turn: 1, pl: 54, gh: 0.3 }, 'o'],
      [40, { p: 'mrcCutEnd', turn: 1, gh: 0 }, 'sine'], [54, { p: 'ready', turn: 1 }, 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: MRC_BLADE, pad: 24, dmg: 22, stun: 30, bstun: 10, kb: [0, 0], stop: 3, h: 'mid', fx: 'mrcSlash', sfx: 'mrcSlash' },
      { f: 8, n: 3, box: [-130, -200, 260, 200], dmg: 18, stun: 30, bstun: 10, kb: [0, 0], stop: 3, h: 'mid', fx: 'mrcNeedle', sfx: 'mrcMirror' },
      { f: 14, n: 3, box: [-130, -200, 260, 200], dmg: 20, stun: 30, bstun: 10, kb: [0, 0], stop: 3, h: 'mid', fx: 'mrcNeedle', sfx: 'mrcMirror' },
      { f: 24, n: 4, box: [-20, -210, 230, 210], dmg: 64, stun: 36, bstun: 16, kb: [940, -260], akb: [940, -280], wb: true, stop: 10, h: 'mid', fx: 'mrcNeedleBurst', sfx: 'mrcHeavy', big: 2 },
    ],
    noPush: [4, 23],
    ev: [[1, 'mrcLCBFx'], [3, 'mrcSlashFx'], [24, 'mrcMirrorShatterFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 80, 560);
      if (!mrcCanHold(F, O)) return;
      mrcPin(M, F, O, f, 4, 23, 'hitMid');
      mrcThrough(M, F, O, f, 6, 16, 96);
      if (f >= 17 && f <= 20) mrcFaceO(F, O);
      if (f >= 21 && f <= 24) F.vx = F.face * 160;
    },
    cancel: ['X'], cw: [28, 50],
  },

  // ================= chute parado : Chutes de Amálgama (Serpente Ouroboros de Cromo e Cinábrio) =================
  K2: {
    name: 'Duplo Cromo', s: 7, a: 4, r: 17,
    anim: [[0, 'mrcKickOver'], [3, { p: 'mrcKickW', fB: [20, -30], fF: [30, 0] }, 'o'], [7, { p: 'mrcKick2', gh: 0.7 }, 'snap'], [11, { p: 'mrcKick2', gh: 0.3 }], [18, { p: 'mrcKickW', gh: 0 }, 'o'], [28, 'ready', 'sine']],
    vel: [[0, 0], [3, 320], [8, 140], [11, 0]],
    hits: [{ f: 7, n: 4, seg: MRC_HEEL_HIP, pad: 22, dmg: 40, stun: 23, bstun: 13, kb: [330, 0], stop: 5, h: 'mid', fx: 'mrcSlash', sfx: 'mrcWhip' }],
    ev: [[7, 'mrcKickArc']],
  },
  KC: {
    name: 'Chutes de Amálgama', s: 3, a: 27, r: 22, multi: true,
    anim: [
      [0, 'mrcKick2'], [1, { p: 'mrcSideKickW', turn: 0, gh: 0.2 }, 'o'], [3, { p: 'mrcSpinKickA', turn: 0, gh: 0.8 }, 'snap'],
      [6, { p: 'mrcSideKickW', turn: 0.6, gh: 0.5 }, 'o'], [8, { p: 'mrcSpinKickB', turn: 1, gh: 0.8 }, 'snap'],
      [11, { p: 'mrcSideKickW', turn: 1.6, gh: 0.5 }, 'o'], [13, { p: 'mrcSpinKickA', turn: 2, gh: 0.8 }, 'snap'],
      [16, { p: 'mrcSideKickW', turn: 2.6, gh: 0.5 }, 'o'], [18, { p: 'mrcSpinKickB', turn: 3, gh: 0.85 }, 'snap'],
      [22, { p: 'mrcSideKickW', turn: 3.5, hip: [-10, -84], gh: 0.45 }, 'o'],
      [26, { p: 'mrcHeavyKick', turn: 4, gh: 1 }, 'snap'], [31, { p: 'mrcHeavyKick', turn: 4, gh: 0.35 }],
      [39, { p: 'mrcSideKickEnd', turn: 4, gh: 0 }, 'sine'], [52, { p: 'ready', turn: 4 }, 'sine'],
    ],
    hits: [
      { f: 3, n: 2, seg: MRC_LEG, pad: 24, dmg: 20, stun: 24, bstun: 10, kb: [40, 0], stop: 3, h: 'mid', fx: 'mrcSlash', sfx: 'mrcWhip' },
      { f: 8, n: 2, box: [-20, -170, 180, 170], dmg: 18, stun: 24, bstun: 9, kb: [0, 0], stop: 3, h: 'mid', fx: 'mrcSlash', sfx: 'mrcWhip' },
      { f: 13, n: 2, box: [-20, -170, 180, 170], dmg: 18, stun: 24, bstun: 9, kb: [0, 0], stop: 3, h: 'mid', fx: 'mrcSlash', sfx: 'mrcWhip' },
      { f: 18, n: 2, box: [-20, -170, 180, 170], dmg: 20, stun: 26, bstun: 9, kb: [0, 0], stop: 3, h: 'mid', fx: 'mrcSlash', sfx: 'mrcWhip' },
      { f: 26, n: 4, seg: MRC_LEG_HIP, pad: 30, dmg: 60, stun: 36, bstun: 16, kb: [920, -360], akb: [920, -380], wb: true, stop: 10, h: 'mid', fx: 'mrcHeavy', sfx: 'mrcHeavy', big: 2 },
    ],
    noPush: [4, 25],
    ev: [[1, 'mrcKCFx'], [3, 'mrcSpurFanFx'], [13, 'mrcSpurFanFx'], [26, 'mrcTideCrashFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 84, 560);
      if (!mrcCanHold(F, O)) return;
      mrcPin(M, F, O, f, 4, 25, 'cineSpin');
      if (f >= 4 && f <= 22) chaseTo(F, O, 80, 240);
      if (f >= 24 && f <= 27) F.vx = F.face * 280;
    },
    cancel: ['X'], cw: [30, 48],
  },

  // ================= chute → : Mercúrio Lançado (Serpentina de Destilação pressurizada) =================
  KF2: {
    name: 'Salto de Amálgama', s: 7, a: 5, r: 18,
    anim: [[0, 'mrcSideKickOver'], [3, { p: 'mrcSideKickW', gh: 0.3 }, 'o'], [7, { p: 'mrcHopKick', gh: 0.8 }, 'snap'], [12, { p: 'mrcHopKick', gh: 0.3 }], [19, { p: 'mrcLand', gh: 0 }, 'o'], [30, 'ready', 'sine']],
    vel: [[0, 0], [3, 780], [10, 520], [14, 0]],
    impulse: [[4, -420]],
    hits: [{ f: 7, n: 5, seg: [MRC_LEG, MRC_HEEL], pad: 22, dmg: 40, stun: 22, bstun: 13, kb: [360, 0], akb: [360, -200], stop: 5, h: 'mid', fx: 'mrcSlash', sfx: 'mrcWhip' }],
    ev: [[3, 'mrcDashFx'], [7, 'mrcKickArc']],
  },
  KCF: {
    name: 'Mercúrio Lançado', s: 3, a: 26, r: 24, multi: true,
    anim: [
      [0, 'mrcHopKick'], [1, { p: 'mrcSideKickW', gh: 0.3 }, 'o'], [3, { p: 'mrcSideKick', gh: 0.8 }, 'snap'],
      [7, { p: 'mrcCoilPump', gh: 0.45 }, 'o'], [12, { p: 'mrcCoilPump', pl: 68, gh: 0.85 }, 'snap'],
      [16, { p: 'mrcSideKickW', gh: 0.45, hd: -16 }, 'o'], [19, { p: 'mrcSideKickW', hip: [-16, -72], gh: 0.65, glow: 0.9 }, 'sine'],
      [22, { p: 'mrcHeavyKick', gh: 1 }, 'snap'], [28, { p: 'mrcHeavyKick', gh: 0.35 }], [38, { p: 'mrcSideKickEnd', gh: 0 }, 'sine'], [52, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: MRC_LEG_HIP, pad: 28, dmg: 28, stun: 32, bstun: 10, kb: [40, 0], stop: 4, h: 'mid', fx: 'mrcSlash', sfx: 'mrcWhip' },
      { f: 12, n: 3, box: [0, -180, 190, 180], dmg: 30, stun: 32, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'mrcChem', sfx: 'mrcBrew' },
      { f: 22, n: 4, box: [-10, -200, 220, 200], dmg: 80, stun: 36, bstun: 16, kb: [1000, -280], akb: [1000, -300], wb: true, stop: 10, h: 'mid', fx: 'mrcHeavy', sfx: 'mrcHeavy', big: 2 },
    ],
    noPush: [4, 24],
    ev: [[1, 'mrcKCFFx'], [3, 'mrcKickArc'], [12, 'mrcBrewFx'], [22, 'mrcTideCrashFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 84, 620);
      if (!mrcCanHold(F, O)) return;
      if (f >= 4 && f <= 21) { mrcShove(F, O, 2.4); mrcPin(M, F, O, f, 4, 21, 'hitMid'); chaseTo(F, O, 82, 260); }
      if (f >= 20 && f <= 23) F.vx = F.face * 360;
    },
    cancel: ['X'], cw: [27, 48],
  },

  // ================= chute ↓ : Bigorna de Chumbo (Sarcófago/Dentes de Chumbo Alquímico) =================
  KD2: {
    name: 'Gancho Salino', s: 5, a: 4, r: 17,
    anim: [[0, 'mrcSweepOver'], [2, { p: 'mrcScoopW', gh: 0.2 }, 'o'], [5, { p: 'mrcScoop', gh: 0.8 }, 'snap'], [9, { p: 'mrcScoop', gh: 0.3 }], [16, { p: 'mrcScoopW', gh: 0 }, 'o'], [26, 'ready', 'sine']],
    vel: [[0, 0], [2, 340], [6, 60], [8, 0]],
    hits: [{ f: 5, n: 4, seg: MRC_LEG_HIP, pad: 24, dmg: 38, stun: 26, bstun: 12, kb: [80, -460], akb: [70, -440], stop: 5, h: 'low', fx: 'mrcSlash', sfx: 'mrcWhip' }],
    ev: [[5, 'mrcKickArc']],
  },
  KCD: {
    name: 'Bigorna de Chumbo', s: 3, a: 25, r: 26, multi: true, landEnds: true, landLag: 10,
    anim: [
      [0, 'mrcScoop'], [1, { p: 'mrcSweepW', gh: 0.3 }, 'o'], [3, { p: 'mrcSweep', gh: 0.8 }, 'snap'],
      [6, { p: 'mrcAnvilLeap', gh: 0.5 }, 'o'], [11, { p: 'mrcAnvilDrop', gh: 0.85 }, 'snap'],
      [13, 'mrcAnvilLeap', 'o'], [15, { p: 'mrcAnvilDrop', gh: 0.85 }, 'snap'],
      [17, { p: 'mrcSphere', gh: 0.65 }, 'o'], [19, { p: 'mrcAnvilDrop', sq: 0.84, gh: 1 }, 'snap'],
      [26, { p: 'mrcApex', gh: 0.4 }, 'o'], [36, { p: 'mrcFall', gh: 0 }, 'sine'], [54, 'mrcFall'],
    ],
    hits: [
      { f: 3, n: 3, box: [0, -90, 190, 90], dmg: 24, stun: 32, bstun: 10, kb: [0, 0], akb: [0, -100], stop: 4, h: 'low', fx: 'mrcSlash', sfx: 'mrcWhip' },
      { f: 11, n: 2, box: [-70, -70, 140, 120], dmg: 22, stun: 32, bstun: 9, kb: [0, 0], akb: [0, -10], stop: 4, h: 'high', fx: 'mrcHeavy', sfx: 'mrcHeavy' },
      { f: 15, n: 2, box: [-70, -70, 140, 120], dmg: 24, stun: 32, bstun: 9, kb: [0, 0], akb: [0, -10], stop: 4, h: 'high', fx: 'mrcHeavy', sfx: 'mrcHeavy' },
      { f: 19, n: 4, box: [-90, -90, 180, 150], dmg: 66, stun: 36, bstun: 16, kb: [80, 1000], akb: [80, 1100], gb: true, stop: 10, h: 'high', fx: 'mrcHeavy', sfx: 'mrcHeavy', big: 2 },
    ],
    noPush: [4, 30],
    ev: [[1, 'mrcKCDFx'], [3, 'mrcSweepFx'], [11, 'mrcAnvilStampFx'], [19, 'mrcAnvilCrushFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 80, 620);
      if (!mrcCanHold(F, O)) return;
      if (f >= 4 && f <= 19) mrcHoldAt(O, O.x, -16, 0.4, 'mrcAmalgam');
      if (mrcCarryFresh(F, f, 5, 9)) { F.mrcPx0 = F.x; F.mrcPy0 = F.y; }
      if (f >= 5 && f <= 9) { const u = (f - 4) / 5; mrcGoTo(F, lerp(F.mrcPx0, O.x, Ease.sine(u)), lerp(F.mrcPy0, -64, u) - Math.sin(Math.PI * u) * 72); }
      if (f >= 10 && f <= 18) mrcGoTo(F, O.x, f === 11 || f === 15 ? -46 : -66);
      if (f === 19) { F.vy = -960; F.vx = -F.face * 250; }
    },
    cancel: ['X'], cw: [24, 48],
  },

  // ================= chute ↑ : Sublimação (Caduceu Alado de Mercúrio) =================
  KU2: {
    name: 'Impulso Prateado', s: 6, a: 4, r: 18, landEnds: true, landLag: 8,
    anim: [[0, 'mrcKneeTop'], [2, { p: 'mrcTuck', gh: 0.3 }, 'o'], [6, { p: 'mrcAirUpKick', gh: 0.8 }, 'snap'], [10, { p: 'mrcAirUpKick', gh: 0.3 }], [18, { p: 'mrcFall', gh: 0 }, 'o'], [28, 'mrcFall']],
    script(M, F, O, f) { if (f === 2) leapAfter(F, O, -1150, 260); },
    hits: [{ f: 6, n: 4, seg: MRC_LEG_HIP, pad: 24, dmg: 38, stun: 30, kb: [60, -760], akb: [60, -820], stop: 5, h: 'mid', fx: 'mrcSlash', sfx: 'mrcWhip' }],
    ev: [[6, 'mrcKickArc']],
  },
  KCU: {
    name: 'Sublimação', s: 3, a: 27, r: 24, multi: true, landEnds: true, landLag: 10,
    anim: [
      [0, 'mrcAirUpKick'], [1, { p: 'mrcTuck', gh: 0.3 }, 'o'], [3, { p: 'mrcKneeUp', gh: 0.8 }, 'snap'],
      [6, { p: 'mrcTuck', gh: 0.4 }, 'o'], [8, { p: 'mrcSubKickA', gh: 0.9 }, 'snap'],
      [10, { p: 'mrcTuck', gh: 0.4 }, 'o'], [12, { p: 'mrcSubKickB', gh: 0.9 }, 'snap'],
      [14, { p: 'mrcTuck', gh: 0.4 }, 'o'], [16, { p: 'mrcSubKickA', gh: 0.9 }, 'snap'],
      [19, { p: 'mrcCaduceusApex', gh: 0.7 }, 'o'], [24, { p: 'mrcCaduceusApex', hd: -26, gh: 0.9, glow: 1 }, 'sine'],
      [26, { p: 'mrcAxe', gh: 1 }, 'snap'], [33, { p: 'mrcAxe', gh: 0.4 }], [42, { p: 'mrcFall', gh: 0 }, 'sine'], [53, 'mrcFall'],
    ],
    hits: [
      { f: 3, n: 3, seg: MRC_LEG_HIP, pad: 30, dmg: 22, stun: 30, kb: [20, -300], akb: [20, -300], stop: 4, h: 'mid', fx: 'mrcSlash', sfx: 'mrcWhip' },
      { f: 8, n: 2, box: [-20, -220, 200, 280], dmg: 18, stun: 30, kb: [0, 0], akb: [0, -10], stop: 3, h: 'mid', fx: 'mrcNeedle', sfx: 'mrcDrop' },
      { f: 12, n: 2, box: [-20, -220, 200, 280], dmg: 18, stun: 30, kb: [0, 0], akb: [0, -10], stop: 3, h: 'mid', fx: 'mrcNeedle', sfx: 'mrcDrop' },
      { f: 16, n: 2, box: [-20, -220, 200, 280], dmg: 18, stun: 30, kb: [0, 0], akb: [0, -10], stop: 3, h: 'mid', fx: 'mrcNeedle', sfx: 'mrcDrop' },
      { f: 26, n: 4, box: [-40, -160, 230, 300], dmg: 60, stun: 36, kb: [120, 980], akb: [120, 1100], gb: true, stop: 10, h: 'high', fx: 'mrcHeavy', sfx: 'mrcHeavy', big: 2 },
    ],
    ev: [[1, 'mrcKCUFx'], [3, 'mrcKickArc'], [19, 'mrcSublimeFx'], [26, 'mrcAnvilCrushFx']],
    script(M, F, O, f) {
      if (!mrcCanHold(F, O)) return;
      if (mrcCarryFresh(F, f, 4, 18)) F.mrcTopY = Math.min(F.y - 260, -300);
      mrcCarry(F, O, f, 4, 18, F.mrcTopY || -300, 62, -30, 'sine');
      if (f >= 19 && f <= 24) { mrcGoTo(F, F.x, (F.mrcTopY || -300) - 30); mrcHoldAt(O, F.x + F.face * 62, F.y + 10, 0.4, 'mrcSuspended'); }
      if (f >= 25 && f <= 30) mrcGoTo(F, F.x + F.face * 2, lerp((F.mrcTopY || -300) - 30, -10, Ease.i2((f - 24) / 6)));
    },
    cancel: ['X'], cw: [31, 48],
  },

  // ================= chute ← : Inversão do Espelho (Fissão de Homúnculo em pinça + troca de lado!) =================
  KB2: {
    name: 'Giro de Prata', s: 8, a: 4, r: 18,
    anim: [[0, { p: 'ready', turn: 2 }], [3, { p: 'mrcBackKickW', turn: 2.5 }, 'i2'], [8, { p: 'mrcBackKick2', turn: 3, gh: 0.7 }, 'snap'], [12, { p: 'mrcBackKick2', turn: 3.1, gh: 0.3 }], [20, { p: 'ready', turn: 4, gh: 0 }, 'o'], [30, { p: 'ready', turn: 4 }]],
    vel: [[0, 0], [3, 640], [8, 120], [10, 0]],
    hits: [{ f: 8, n: 4, seg: [MRC_LEG, MRC_HEEL], pad: 26, dmg: 38, stun: 24, bstun: 15, kb: [0, 0], pullTo: 86, stop: 5, h: 'mid', fx: 'mrcSlash', sfx: 'mrcWhip' }],
    ev: [[8, 'mrcKickArc']],
  },
  KCB: {
    name: 'Inversão do Espelho', s: 3, a: 31, r: 26, multi: true,
    anim: [
      [0, { p: 'ready', turn: 0 }], [1, { p: 'mrcKickW', gh: 0.2 }, 'o'], [3, { p: 'mrcKick', gh: 0.8 }, 'snap'],
      [6, { p: 'mrcCloneSplit', gh: 0.45 }, 'o'],
      [10, { p: 'mrcCloneSlide', gh: 0.85 }, 'sine'],
      [12, { p: 'mrcLunge', gh: 1, pl: 62 }, 'snap'],
      [16, { p: 'mrcCloneSlide', gh: 0.85 }, 'sine'],
      [19, { p: 'mrcLunge2', gh: 1, pl: 64 }, 'snap'],
      [24, { p: 'mrcCloneSplit', gh: 0.45 }, 'o'],
      [27, { p: 'mrcBackKickW', turn: 0.5, gh: 0.45 }, 'i2'],
      [31, { p: 'mrcBackKick', turn: 1, gh: 1, glow: 1 }, 'snap'],
      [36, { p: 'mrcBackKick', turn: 1.15, gh: 0.3 }], [46, { p: 'ready', turn: 2, gh: 0 }, 'sine'], [60, { p: 'ready', turn: 2 }, 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: MRC_LEG_HIP, pad: 24, dmg: 24, stun: 32, bstun: 12, kb: [0, 0], stop: 4, h: 'mid', fx: 'mrcSlash', sfx: 'mrcWhip' },
      { f: 12, n: 3, box: [-120, -210, 280, 220], dmg: 20, stun: 34, bstun: 10, kb: [0, 0], akb: [0, -10], stop: 4, h: 'mid', fx: 'mrcNeedle', sfx: 'mrcWhip' },
      { f: 19, n: 3, box: [-120, -210, 280, 220], dmg: 22, stun: 34, bstun: 10, kb: [0, 0], akb: [0, -10], stop: 4, h: 'mid', fx: 'mrcNeedle', sfx: 'mrcWhip' },
      { f: 31, n: 4, box: [-20, -200, 220, 220], dmg: 72, stun: 36, bstun: 16, kb: [1020, -300], akb: [1020, -320], wb: true, stop: 10, h: 'mid', fx: 'mrcHeavy', sfx: 'mrcHeavy', big: 2 },
    ],
    noPush: [6, 30],
    ev: [[1, 'mrcKCBFx'], [3, 'mrcKickArc'], [12, 'mrcSlashFx'], [19, 'mrcSlashFx'], [31, 'mrcOrbBurstFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 84, 560);
      if (!mrcCanHold(F, O)) return;
      if (f >= 4 && f <= 8) mrcPin(M, F, O, f, 4, 8, 'hitMid');
      if (mrcCarryFresh(F, f, 9, 26)) {
        const lim = mrcLim(), d = clamp(Math.abs(O.x - F.x) / 2, 56, 80);
        F.mrcCx = clamp((F.x + O.x) / 2, -lim + d, lim - d);
        F.mrcCd = d;
        F.mrcCs = sgn(F.x - O.x) || -F.face;
      }
      if (f >= 9 && f <= 26 && F.mrcCs) {
        const u = Ease.io((f - 8) / 18), a = Math.PI * u, c = Math.cos(a), h = Math.sin(a) * 58;
        mrcGoTo(F, F.mrcCx + F.mrcCs * c * F.mrcCd, -h * 0.25);
        F.noPush = 1;
        mrcHoldAt(O, F.mrcCx - F.mrcCs * c * F.mrcCd * 0.35, -16 - h * 0.7, 0.6, 'mrcSuspended');
        if (Math.abs(O.x - F.x) > 10) mrcFaceO(F, O);
      }
      if (f >= 27 && f <= 30) { mrcFaceO(F, O); mrcHoldAt(O, F.x + F.face * 70, -40, 0.5, 'airHit'); }
    },
    cancel: ['X'], cw: [35, 54],
  },
});

// kit completo de 49 golpes pronto: registra Azougue em CHAR_DEFS
CHAR_DEFS.merc = MRC_DEF;
