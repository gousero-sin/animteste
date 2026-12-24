// Filó — os dez combos fluidos. Cada um é um PONTO DE RENDA com três tempos e um desenho próprio:
// Leve: parado Meio-Ponto (três patas furam na mesma casa, de baixo para cima · empurra); → Costura Reta (três passadas que
// atravessam o palco, a última com as duas patas · parede); ↓ Ponto Cruz (risca um X rente ao chão e crava no meio · derruba);
// ↑ Renda no Ar (ergue o rival nas patas da frente, passa-o de uma para a outra e lança); ← Avesso (engancha, passa por cima
// pendurada num fio e crava pelas costas · troca de lado).
// Chute: parado Roda de Tamancos (gira presa nas patas de trás e dá três voltas de tamanco · empurra); → Trem da Feira
// (tamanco, joelho, voadora com as patas empurrando · parede); ↓ Pé de Valsa (pisa, varre, pisa de novo · derruba);
// ↑ Carrossel (chuta para cima, sobe junto pelas próprias patas e bate de cima · quica); ← Passo Atrás (pisa no ombro,
// salta e dá o coice na volta · troca de lado).
'use strict';

Object.assign(FIL_DEF.poses, filPoses({
  filStepA: { hip: [18, -90], ln: 30, hd: -14, hF: [56, 6], hB: [-20, 24], fF: [24, -14], fB: [-34, -26], aux: 2 },
  filStepB: { hip: [20, -88], ln: 34, hd: -16, hF: [-18, 24], hB: [56, 0], fF: [-34, -24], fB: [22, -14], aux: 2 },
  filCrossW: { hip: [-4, -70], ln: 26, hd: -6, hF: [36, -12], hB: [30, -20], fF: [10, -6], fB: [-12, -8], aux: 2 },
  filCross: { hip: [6, -58], ln: 42, hd: -18, hF: [-8, 40], hB: [48, 34], fF: [6, -4], fB: [-20, -8], aux: 2 },
  filNail: { hip: [10, -78], ln: 40, hd: -20, hF: [44, 40], hB: [36, 46], fF: [-10, -18], fB: [-28, -24], aux: 2 },
  filCarryA: { hip: [-2, -108], ln: -16, hd: -22, hF: [34, -50], hB: [12, -58], fF: [8, -22], fB: [-8, -28], aux: 0 },
  filCarryB: { hip: [2, -112], ln: -20, hd: -24, hF: [14, -60], hB: [36, -46], fF: [10, -28], fB: [-10, -34], aux: 0 },
  filOver: { hip: [0, -100], ln: 28, hd: 14, hF: [12, -58], hB: [-20, 10], fF: [22, -52], fB: [4, -46], aux: 1 },
  filWheelA: { hip: [6, -100], ln: 60, hd: -20, hF: [30, 20], hB: [-20, 26], fF: [-60, -120], fB: [-70, -96], aux: 1 },
  filWheelB: { hip: [10, -100], ln: -50, hd: 22, hF: [-10, 24], hB: [-40, 10], fF: [92, -112], fB: [84, -88], aux: 1 },
  filWheelC: { hip: [14, -96], ln: -28, hd: 14, hF: [6, 24], hB: [-36, 8], fF: [100, -60], fB: [92, -40], aux: 1 },
  filKnee: { hip: [18, -96], ln: 10, hd: -6, hF: [38, -16], hB: [-24, 10], fF: [34, -56], fB: [-20, -26], aux: 1 },
  filFlyKick: { hip: [14, -104], ln: -46, hd: 26, hF: [-20, 16], hB: [-48, -4], fF: [100, -92], fB: [90, -78], aux: 1 },
  filCarousel: { hip: [0, -112], ln: -20, hd: -10, hF: [30, -40], hB: [-32, -34], fF: [40, -150], fB: [10, -90], aux: 1 },
  filSmash: { hip: [10, -96], ln: 34, hd: -10, hF: [30, -10], hB: [-34, -8], fF: [70, -30], fB: [56, -22], aux: 1 },
}));

const FIL_CBOX = [0, -160, 150, 134], FIL_CLOW = [0, -56, 158, 56], FIL_CHIGH = [-6, -250, 150, 220], FIL_CFIN = [-10, -170, 176, 150];
const filCut = (f, box, dmg, o) => Object.assign({ f, n: 3, box, dmg, stun: 30, bstun: 14, kb: [40, 0], stop: 6, h: 'mid', fx: 'filPrick', sfx: 'filTap' }, o);
const filEnd = (f, box, dmg, kb, o) => Object.assign({ f, n: 4, box, dmg, stun: 32, bstun: 18, kb, stop: 11, h: 'mid', fx: 'filStab', sfx: 'filStab', big: 2 }, o);
// segura o rival (de pé, ou baixo no ar se ele já vinha levantado), a `gap` dela, de f0 a f1 (as pausas entre os tempos)
function filKeep(F, O, f, f0, f1, gap, k) { if (f < f0 || f > f1) return; filHold(F, O, gap, -24, k || 0.35); if (f === f1) filFree(O); }

Object.assign(MOVES.filo, {
  LC: {
    name: 'Meio-Ponto', multi: true, s: 6, a: 26, r: 18,
    anim: [[0, 'filJab2'], [3, 'filPluckW', 'o'], [6, { p: 'filHem', gh: 0.4 }, 'snap'], [11, 'filJabW', 'o'], [16, { p: 'filJab', gh: 0.5 }, 'snap'], [22, { p: 'filStabW', glow: 0.4 }, 'o'], [28, { p: 'filStab', gh: 1 }, 'snap'], [34, 'filStab'], [50, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [3, 260], [7, 0], [24, 0], [25, 420], [29, 0]],
    pat: [[0, 2, 6, 11, 112, -44], [3, 11, 16, 21, 120, -100], [0, 20, 28, 36, 158, -128], [3, 22, 28, 36, 162, -92], [1, 23, 29, 36, 140, -62]],
    hits: [filCut(6, FIL_CBOX, 32), filCut(16, FIL_CBOX, 34), filEnd(28, FIL_CFIN, 58, [560, 0])],
    ev: [[6, 'filStitchFx', { x: 112, y: -44, k: 0 }], [16, 'filStitchFx', { x: 120, y: -100, k: 1 }], [28, 'filStitchFx', { x: 156, y: -110, k: 2 }]], cancel: ['X'], cw: [28, 40],
    script(M, F, O, f) { filKeep(F, O, f, 7, 27, 104); },
  },
  LCF: {
    name: 'Costura Reta', multi: true, s: 7, a: 33, r: 19,
    anim: [[0, 'filReach'], [4, 'filReachW', 'o'], [7, { p: 'filStepA', gh: 0.7 }, 'snap'], [14, 'filStepA'], [20, { p: 'filStepB', gh: 0.7 }, 'snap'], [27, 'filStepB'], [31, { p: 'filStabW', glow: 0.5 }, 'o'], [36, { p: 'filStab', gh: 1 }, 'snap'], [42, 'filStab'], [59, { p: 'ready', gh: 0 }, 'sine']],
    pat: [[0, 3, 7, 13, 134, -92], [3, 15, 20, 26, 138, -110], [0, 28, 36, 44, 168, -100], [3, 29, 36, 44, 164, -120]],
    hits: [filCut(7, FIL_CBOX, 31), filCut(20, FIL_CBOX, 33), filEnd(36, FIL_CFIN, 60, [860, -120], { wb: true })],
    ev: [[7, 'filSeamFx', { k: 0 }], [20, 'filSeamFx', { k: 1 }], [36, 'filSeamFx', { k: 2 }]], cancel: ['X'], cw: [36, 48],
    script(M, F, O, f) {
      F.vx = F.face * (f < 4 ? 0 : f < 9 ? 520 : f < 16 ? 210 : f < 22 ? 520 : f < 32 ? 150 : f < 38 ? 640 : 0);
      filKeep(F, O, f, 8, 35, 104, 0.6);
    },
  },
  LCD: {
    name: 'Ponto Cruz', multi: true, s: 7, a: 28, r: 20,
    anim: [[0, 'filHem2'], [4, 'filCrossW', 'o'], [7, { p: 'filCross', gh: 0.5 }, 'snap'], [13, 'filCrossW', 'o'], [17, { p: 'filCross', gh: 0.5, hF: [48, 34], hB: [-8, 40] }, 'snap'], [25, { p: 'filLiftW', hip: [-4, -86], glow: 0.5 }, 'o'], [31, { p: 'filNail', gh: 1 }, 'snap'], [37, 'filNail'], [55, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [3, 240], [8, 0]],
    pat: [[0, 2, 7, 12, 134, -8], [3, 12, 17, 22, 128, -12], [0, 22, 31, 40, 110, 0], [3, 23, 31, 40, 124, -2], [1, 23, 32, 40, 92, -2]],
    hits: [filCut(7, FIL_CLOW, 31, { h: 'low', sfx: 'filSweep' }), filCut(17, FIL_CLOW, 32, { h: 'low', sfx: 'filSweep' }), filEnd(31, [-4, -140, 158, 140], 56, [180, 0], { kd: true, h: 'low' })],
    ev: [[7, 'filCrossFx', { k: 0 }], [17, 'filCrossFx', { k: 1 }], [31, 'filCrossFx', { k: 2 }]], cancel: ['X'], cw: [31, 42],
    script(M, F, O, f) { filKeep(F, O, f, 8, 30, 100); },
  },
  LCU: {
    name: 'Renda no Ar', multi: true, s: 7, a: 38, r: 22,
    anim: [[0, 'filPluckUp2'], [4, 'filLiftW', 'o'], [7, { p: 'filLift', gh: 0.5 }, 'snap'], [16, 'filCarryA', 'o'], [24, { p: 'filCarryB', gh: 0.4 }, 'snap'], [34, 'filLiftW', 'o'], [41, { p: 'filHigh', gh: 1, glow: 0.5 }, 'snap'], [48, 'filHigh'], [67, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [3, 300], [8, 0]],
    pat: [[0, 2, 7, 24, 96, -168], [3, 6, 11, 30, 58, -182], [0, 26, 41, 52, 74, -236], [3, 32, 41, 52, 104, -226], [4, 33, 42, 52, 40, -238]],
    hits: [filCut(7, [0, -230, 140, 200], 32, { kb: [40, -460], akb: [40, -420], stun: 46 }), filCut(24, FIL_CHIGH, 30, { kb: [20, -260], akb: [20, -260], stun: 46 }), filEnd(41, [-20, -300, 180, 270], 54, [120, -1080], { akb: [110, -1040] })],
    ev: [[7, 'filStitchFx', { x: 90, y: -168, k: 0 }], [24, 'filStitchFx', { x: 70, y: -190, k: 1 }], [41, 'filLaceUpFx']], cancel: ['X'], cw: [41, 54], jc: true,
    // passa o rival de uma pata para a outra: ele sobe, cruza por cima dela e é lançado
    script(M, F, O, f) {
      if (f < 9 || f > 40) return;
      const u = clamp((f - 9) / 16, 0, 1);
      filHold(F, O, 92 - 36 * Ease.sine(u), -84 - 40 * Ease.sine(u) - 10 * mgSin((f - 9) * 0.32), 0.4);
      if (f === 40) filFree(O);
    },
  },
  LCB: {
    name: 'Avesso', multi: true, s: 7, a: 39, r: 19,
    anim: [[0, 'filHook'], [4, 'filHookW', 'o'], [7, { p: 'filHook', gh: 0.5 }, 'snap'], [13, 'filCrouch', 'o'], [18, { p: 'filOver', gh: 0.5 }, 'o'], [29, { p: 'filOver', ln: 40, gh: 0.5 }, 'sine'], [34, 'filLand', 'i2'], [38, { p: 'filStabW', glow: 0.4 }, 'o'], [43, { p: 'filStab', gh: 1 }, 'snap'], [49, 'filStab'], [65, { p: 'ready', gh: 0 }, 'sine']],
    pat: [[0, 1, 7, 13, 128, -112], [3, 2, 7, 13, 122, -84], [1, 18, 24, 29, 20, 24], [0, 36, 43, 51, 160, -92], [3, 37, 43, 51, 164, -118]],
    hits: [filCut(7, FIL_CBOX, 32, { fx: 'filLace', stun: 40 }), filCut(24, [-90, -60, 180, 150], 30, { stun: 34 }), filEnd(43, FIL_CFIN, 60, [520, 0])],
    ev: [[7, 'filStitchFx', { x: 124, y: -98, k: 0 }], [15, 'filSwingFx'], [43, 'filStitchFx', { x: 158, y: -104, k: 2 }]], cancel: ['X'], cw: [43, 54], noPush: [14, 34],
    script(M, F, O, f) {
      if (f < 14) F.vx = 0;
      if (filCanHold(F, O) && f >= 14 && f <= 33) filVault(M, F, O, f, 14, 33, 104, 190);
      if (f > 33) F.vx = 0;
      if (filCanHold(F, O) && f >= 8 && f <= 42) { O.vx = 0; O.x = filFoe(O).x; O.noPush = 1; O.stunT = Math.max(O.stunT, O.sf + 8); if (f === 42) filFree(O); }
    },
  },
  KC: {
    name: 'Roda de Tamancos', multi: true, s: 8, a: 32, r: 18,
    anim: [[0, 'filToeA'], [4, { p: 'filWheelA', gh: 0.4 }, 'o'], [8, { p: 'filWheelB', gh: 0.7 }, 'snap'], [15, { p: 'filWheelA', gh: 0.6 }, 'sine'], [20, { p: 'filWheelC', gh: 0.7 }, 'snap'], [28, { p: 'filWheelA', ln: 70, gh: 0.7, glow: 0.4 }, 'sine'], [36, { p: 'filSwing', gh: 1 }, 'snap'], [42, 'filSwing'], [58, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [3, 260], [9, 40], [32, 40], [33, 380], [38, 0]],
    hits: [filCut(8, FIL_CBOX, 38, { fx: 'filClog', sfx: 'filClog' }), filCut(20, FIL_CBOX, 38, { fx: 'filClog', sfx: 'filClog' }), filEnd(36, FIL_CFIN, 64, [620, -160], { fx: 'filClog', sfx: 'filClogBig' })],
    ev: [[8, 'filWheelFx', { k: 0 }], [20, 'filWheelFx', { k: 1 }], [36, 'filWheelFx', { k: 2 }]], cancel: ['X'], cw: [36, 48],
    script(M, F, O, f) { filKeep(F, O, f, 9, 35, 96); },
  },
  KCF: {
    name: 'Trem da Feira', multi: true, s: 8, a: 35, r: 21,
    anim: [[0, 'filToeB'], [4, 'filSwingW', 'o'], [8, { p: 'filToeA', gh: 0.7 }, 'snap'], [15, 'filClogW', 'o'], [20, { p: 'filKnee', gh: 0.7 }, 'snap'], [27, 'filKnee'], [33, { p: 'filSwingW', hip: [-24, -92], glow: 0.5 }, 'o'], [39, { p: 'filFlyKick', gh: 1 }, 'snap'], [46, 'filFlyKick'], [64, { p: 'ready', gh: 0 }, 'sine']],
    hits: [filCut(8, FIL_CBOX, 38, { fx: 'filClog', sfx: 'filClog' }), filCut(20, FIL_CBOX, 38, { fx: 'filClog', sfx: 'filClog' }), filEnd(39, FIL_CFIN, 68, [920, -140], { wb: true, fx: 'filClog', sfx: 'filClogBig' })],
    ev: [[8, 'filClogFx'], [20, 'filClogFx'], [36, 'filDustFx', { big: 1 }], [39, 'filClogFx', { big: 1 }]], cancel: ['X'], cw: [39, 50],
    script(M, F, O, f) {
      F.vx = F.face * (f < 4 ? 0 : f < 10 ? 460 : f < 16 ? 160 : f < 22 ? 480 : f < 34 ? 70 : f < 42 ? 760 : 0);
      filKeep(F, O, f, 9, 38, 92, 0.6);
    },
  },
  KCD: {
    name: 'Pé de Valsa', multi: true, s: 7, a: 33, r: 20,
    anim: [[0, 'filSweep'], [3, 'filStampW', 'o'], [7, { p: 'filStampDn', gh: 0.5 }, 'snap'], [14, 'filSweepW', 'o'], [20, { p: 'filSweep', gh: 0.6 }, 'snap'], [26, 'filStampW', 'o'], [32, { p: 'filStampW', hip: [6, -122], glow: 0.5 }, 'sine'], [36, { p: 'filStampDn', gh: 1 }, 'snap'], [42, { p: 'filStampDn', sq: 0.95 }], [60, { p: 'ready', gh: 0, sq: 1 }, 'sine']],
    vel: [[0, 0], [3, 300], [8, 0], [30, 0], [31, 300], [36, 0]], pat: [[0, 14, 20, 26, 142, -10], [3, 15, 21, 26, 120, -8]],
    hits: [filCut(7, FIL_CBOX, 38, { fx: 'filClog', sfx: 'filClog' }), filCut(20, FIL_CLOW, 36, { h: 'low', fx: 'filClog', sfx: 'filSweep' }), filEnd(36, [-6, -130, 150, 130], 62, [200, 0], { kd: true, fx: 'filClog', sfx: 'filClogBig' })],
    ev: [[7, 'filDustFx'], [20, 'filSweepFx', { x: 142 }], [36, 'filStompFx']], cancel: ['X'], cw: [36, 48],
    script(M, F, O, f) { filKeep(F, O, f, 8, 35, 86); },
  },
  KCU: {
    name: 'Carrossel', multi: true, s: 8, a: 40, r: 22,
    anim: [[0, 'filHeelUpW'], [4, 'filHeelUpW', 'o'], [8, { p: 'filHeelUp', gh: 0.7 }, 'snap'], [16, { p: 'filCarousel', gh: 0.4 }, 'o'], [25, { p: 'filHeelUp', gh: 0.7 }, 'snap'], [34, { p: 'filStampW', glow: 0.5, gh: 0.5 }, 'o'], [44, { p: 'filSmash', gh: 1 }, 'snap'], [51, { p: 'filLand', gh: 0 }, 'o'], [70, 'ready', 'sine']],
    hits: [filCut(8, FIL_CHIGH, 38, { kb: [40, -520], akb: [40, -480], stun: 50, fx: 'filClog', sfx: 'filClog' }), filCut(25, FIL_CHIGH, 36, { kb: [20, -240], akb: [20, -240], stun: 50, fx: 'filClog', sfx: 'filClog' }), filEnd(44, [-20, -200, 180, 230], 62, [180, 900], { akb: [180, 900], gb: true, fx: 'filClog', sfx: 'filClogBig' })],
    ev: [[8, 'filClogFx'], [25, 'filClogFx'], [44, 'filClogFx', { big: 1 }]], cancel: ['X'], cw: [44, 56],
    // sobe pelas próprias patas (elas esticam até o chão) com o rival na frente dos tamancos
    script(M, F, O, f) {
      if (f < 8) { F.vx = F.face * 240 * (f >= 3 ? 1 : 0); return; }
      if (f > 47) { F.vx = 0; return; }
      if (!filCanHold(F, O)) { F.vx = 0; return; }
      const up = f <= 32 ? Ease.sine(clamp((f - 8) / 22, 0, 1)) : 1 - 0.5 * clamp((f - 42) / 5, 0, 1), y = -88 * up;
      filGo(F, F.x, y);
      if (f >= 10 && f <= 43) { filHold(F, O, 66, y - 80, 0.4); if (f === 43) filFree(O); }
    },
  },
  KCB: {
    name: 'Passo Atrás', multi: true, s: 7, a: 39, r: 19,
    anim: [[0, 'filStampDn'], [3, 'filStampW', 'o'], [7, { p: 'filStampDn', gh: 0.5 }, 'snap'], [13, 'filCrouch', 'o'], [22, { p: 'filAirStomp', gh: 0.6 }, 'o'], [30, { p: 'filOver', gh: 0.4 }, 'sine'], [34, 'filLand', 'i2'], [38, { p: 'filBackW', glow: 0.4 }, 'o'], [43, { p: 'filSwing', gh: 1 }, 'snap'], [49, 'filSwing'], [65, { p: 'ready', gh: 0 }, 'sine']],
    hits: [filCut(7, FIL_CBOX, 38, { stun: 40, fx: 'filClog', sfx: 'filClog' }), filCut(22, [-90, -60, 180, 170], 36, { stun: 36, fx: 'filClog', sfx: 'filClog' }), filEnd(43, FIL_CFIN, 66, [660, -160], { fx: 'filClog', sfx: 'filClogBig' })],
    ev: [[7, 'filClogFx'], [22, 'filStompFx', { air: 1 }], [43, 'filClogFx', { big: 1 }]], cancel: ['X'], cw: [43, 54], noPush: [14, 34],
    script(M, F, O, f) {
      F.vx = f >= 3 && f < 8 ? F.face * 260 : 0;
      if (filCanHold(F, O) && f >= 14 && f <= 33) filVault(M, F, O, f, 14, 33, 98, 176);
      if (filCanHold(F, O) && f >= 8 && f <= 42) { O.vx = 0; O.x = filFoe(O).x; O.noPush = 1; O.stunT = Math.max(O.stunT, O.sf + 8); if (f === 42) filFree(O); }
    },
  },
});
