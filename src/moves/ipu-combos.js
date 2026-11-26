// Ipupiara, o Afogador da Costa — sequências de leve e de chute (etapa 2 e combo fluido de cada direção). Ele não
// arremessa ninguém para longe: o rival sempre termina perto, ao alcance do próximo abraço. Só o Arrasto arremessa.
// Leve: → Arrasto (pega pelo braço, anda três passos arrastando o rival no chão atrás de si e o gira por cima para a
// frente, contra a parede); ↓ Puxão nos Pés (puxa os tornozelos, o rival cai sentado e leva duas palmas de cima);
// ↑ Boia (joga o rival para cima dentro de um globo d'água que sobe devagar e o apara com o ombro); ← Abraço por Trás
// (passa por baixo do braço, abraça pelas costas, aperta duas vezes e solta para o outro lado, com a bolha).
// Chute: parado Foca Batendo (cinco patadas de lado, cada uma com respingo); → Onda de Corpo (barrigada que empurra,
// dois passos de barriga e o coice); ↓ Fundo de Areia (rasteira; senta em cima do rival e levanta devagar); ↑ Salto de
// Foca (joelho que lança, salto desajeitado, abraço no ar e a descida com o rival por baixo); ← Rolo (rola pelo chão
// com o rival preso, uma volta inteira, e fica do outro lado).
'use strict';

Object.assign(CHAR_DEFS.ipu.poses, ipuPoses({
  // ---------- etapas 2 ----------
  ipuStep2: { hip: [30, -62], ln: 30, hd: -14, hF: [-20, 40], hB: [58, -4], fF: [70, 0], fB: [-36, -6] },
  ipuFloor2: { hip: [16, -40], ln: 56, hd: -18, hF: [-10, 40], hB: [50, 54], fF: [62, 0], fB: [-46, 0] },
  ipuScoop2: { hip: [0, -86], ln: -12, hd: -20, hF: [46, -40], hB: [-30, -6], fF: [22, -36], fB: [-14, -18] },
  ipuElbow2: { hip: [16, -64], ln: 28, hd: -12, hF: [50, -12], hB: [-10, 30], fF: [52, 0], fB: [-34, -2] },
  ipuKnee2: { hip: [8, -74], ln: -6, hd: -8, hF: [40, 30], hB: [-30, 34], fF: [20, 0], fB: [52, -50] },
  ipuFlat2: { hip: [10, -80], ln: -26, hd: 6, hF: [10, 20], hB: [-34, 10], fF: [88, -50], fB: [30, -34] },
  ipuScoopKick: { hip: [2, -68], ln: -14, hd: -6, hF: [20, 30], hB: [-34, 26], fF: [90, -36], fB: [-24, 0] },
  ipuAirKnee: { hip: [0, -90], ln: -20, hd: -12, hF: [30, -20], hB: [-30, 6], fF: [50, -60], fB: [-8, -24] },
  // ---------- combos ----------
  // arrasto: segura o braço do rival atrás de si e caminha curvado para a frente
  ipuDrag: { hip: [12, -60], ln: 40, hd: -10, hF: [30, 40], hB: [-46, 24], fF: [40, 0], fB: [-40, -6] },
  ipuDragStep: { hip: [24, -62], ln: 44, hd: -14, hF: [34, 34], hB: [-50, 20], fF: [60, 0], fB: [-30, -10] },
  ipuHurl: { hip: [18, -70], ln: 10, hd: -20, hF: [56, -40], hB: [40, -30], fF: [56, 0], fB: [-40, -4], glow: 0.8 },
  // puxão nos pés: agachado, as mãos nos tornozelos; as palmas de cima
  ipuAnkles: { hip: [4, -40], ln: 50, hd: -20, hF: [50, 40], hB: [40, 44], fF: [40, 0], fB: [-44, 0] },
  ipuPalmTop: { hip: [10, -62], ln: 30, hd: -10, hF: [50, -30], hB: [-20, 36], fF: [44, 0], fB: [-36, 0] },
  ipuPalmDown: { hip: [16, -50], ln: 50, hd: -14, hF: [60, 34], hB: [-14, 40], fF: [52, 0], fB: [-38, 0], glow: 0.5 },
  // boia: o globo sobe; ele espera de braços abertos e apara com o ombro
  ipuToss: { hip: [6, -78], ln: -4, hd: -26, hF: [40, -54], hB: [26, -50], fF: [36, 0], fB: [-32, -6], glow: 0.6 },
  ipuWait: { hip: [-4, -70], ln: -6, hd: -30, hF: [52, -20], hB: [-44, -16], fF: [32, 0], fB: [-36, 0] },
  ipuCatch: { hip: [14, -76], ln: -18, hd: -26, hF: [40, -40], hB: [-36, -10], fF: [44, 0], fB: [-34, -6], glow: 0.8 },
  // abraço por trás: passa abaixado por baixo do braço
  ipuDuck: { hip: [8, -42], ln: 60, hd: -24, hF: [40, 34], hB: [-24, 30], fF: [40, 0], fB: [-40, -6] },
  ipuBackHug: { hip: [6, -74], ln: 10, hd: -12, hF: [40, 6], hB: [30, 12], fF: [30, 0], fB: [-34, 0] },
  ipuBackSqueeze: { hip: [0, -80], ln: -8, hd: -22, hF: [28, 2], hB: [20, 6], fF: [28, 0], fB: [-34, 0], glow: 0.6 },
  ipuRelease: { hip: [16, -66], ln: 26, hd: -14, hF: [60, -10], hB: [50, -2], fF: [52, 0], fB: [-34, -4], glow: 0.8 },
  // foca batendo: de lado, as nadadeiras dos pés batendo como foca na pedra
  ipuFlipA: { hip: [4, -70], ln: -24, hd: 6, hF: [34, 20], hB: [-36, 30], fF: [84, -40], fB: [-26, 0] },
  ipuFlipB: { hip: [6, -66], ln: -16, hd: 4, hF: [30, 30], hB: [-30, 34], fF: [40, -8], fB: [80, -30] },
  ipuFlipW: { hip: [-2, -72], ln: 10, hd: -4, hF: [30, 30], hB: [-26, 36], fF: [30, -30], fB: [-30, 0] },
  // onda de corpo: a barriga de chapa, o passo de barriga
  ipuBellyBump: { hip: [26, -62], ln: -10, hd: -14, hF: [10, 40], hB: [-30, 40], fF: [56, 0], fB: [-30, -6], glow: 0.4 },
  // fundo de areia: sentado em cima do rival
  ipuSitOn: { hip: [0, -48], ln: -8, hd: -8, hF: [40, 10], hB: [-34, 14], fF: [40, -10], fB: [-40, -6], glow: 0.3 },
  ipuSitHop: { hip: [0, -86], ln: -14, hd: -6, hF: [36, -40], hB: [-30, -36], fF: [30, -40], fB: [-26, -34] },
  // salto de foca: o abraço no ar, desajeitado
  ipuAirHug: { hip: [0, -84], ln: 16, hd: -12, hF: [44, 16], hB: [36, 20], fF: [16, -44], fB: [-16, -30], glow: 0.4 },
  ipuAirSlam: { hip: [0, -70], ln: 50, hd: -8, hF: [50, 40], hB: [40, 44], fF: [-10, -40], fB: [-30, -24], glow: 1 },
  // rolo: encolhido, abraçado ao rival
  ipuRoll: { hip: [0, -60], ln: 50, hd: 30, hF: [30, 26], hB: [20, 30], fF: [20, -40], fB: [-4, -32], glow: 0.3 },
}));

// fase de um passo de arrasto (de f0 a f1, uma passada inteira para a frente)
function ipuDragStep(F, f, f0, f1, v) { if (f >= f0 && f <= f1) F.vx = F.face * v * Math.sin(Math.PI * (f - f0 + 1) / (f1 - f0 + 2)); }

Object.assign(MOVES.ipu, {
  // ================= leve → =================
  LF2: {
    name: 'Segundo Passo', s: 7, a: 3, r: 15,
    anim: [[0, 'ipuStep'], [2, { p: 'ipuStepW', hF: [30, 20], hB: [0, 20], gh: 0.2 }, 'o'], [7, { p: 'ipuStep2', gh: 0.6 }, 'snap'], [10, { p: 'ipuStep2', gh: 0.2 }], [17, { p: 'ipuStepEnd', gh: 0 }, 'o'], [25, 'ready', 'sine']],
    vel: [[0, 0], [2, 600], [8, 240], [11, 0]],
    hits: [{ f: 7, n: 3, seg: IPU_BACKHAND, pad: 24, dmg: 34, stun: 22, bstun: 11, kb: [200, 0], stop: 5, h: 'mid', fx: 'ipuSlap', sfx: 'ipuSlap' }],
    ev: [[2, 'ipuWaddle'], [7, 'ipuSlapFx']],
  },
  // arrasto: pega pelo braço, anda três passos arrastando-o no chão atrás de si e o gira por cima, contra a parede
  LCF: {
    name: 'Arrasto', s: 3, a: 29, r: 26, multi: true,
    anim: [
      [0, 'ipuStep2'], [1, { p: 'ipuNapeW', gh: 0.2 }, 'o'], [3, { p: 'ipuNape', gh: 0.5 }, 'snap'], [7, { p: 'ipuDrag', gh: 0.3 }, 'o'],
      [11, { p: 'ipuDragStep', gh: 0.2 }, 'sine'], [14, 'ipuDrag', 'sine'], [18, 'ipuDragStep', 'sine'], [21, 'ipuDrag', 'sine'],
      [24, { p: 'ipuSwing', gh: 0.5 }, 'o'], [28, { p: 'ipuHurl', gh: 1 }, 'snap'], [34, 'ipuHurl'], [44, { p: 'ipuStepEnd', gh: 0 }, 'o'], [58, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: IPU_HAND, pad: 24, dmg: 18, stun: 30, bstun: 10, kb: [20, 0], stop: 3, h: 'mid', fx: 'ipuGrab', sfx: 'ipuGrab' },
      { f: 13, n: 2, box: [-200, -100, 190, 110], dmg: 16, stun: 30, bstun: 9, kb: [0, 0], akb: [0, -10], stop: 3, h: 'low', fx: 'ipuWater', sfx: 'ipuSlap' },
      { f: 20, n: 2, box: [-200, -100, 190, 110], dmg: 18, stun: 30, bstun: 9, kb: [0, 0], akb: [0, -10], stop: 3, h: 'low', fx: 'ipuWater', sfx: 'ipuSlap' },
      { f: 28, n: 4, box: [0, -260, 200, 260], dmg: 71, stun: 36, bstun: 16, kb: [980, -340], akb: [980, -360], wb: true, stop: 10, h: 'mid', fx: 'ipuWater', sfx: 'ipuHeavy', big: 2 },
    ],
    noPush: [4, 27],
    ev: [[3, 'ipuGrabFx'], [10, 'ipuDragFx'], [17, 'ipuDragFx'], [24, 'ipuArmBack'], [28, 'ipuHurlFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 86, 520);
      if (!ipuCanHold(F, O) || f > 27) { if (f > 4 && f < 28) F.vx = 0; return; }
      const back = -F.face, lim = ipuLim();
      if (f <= 9) ipuHoldAt(O, F.x + F.face * lerp(70, -80, (f - 3) / 6), -28, 0.45, 'cineHeld');
      else if (f <= 23) ipuHoldAt(O, F.x + back * 90, -16, 0.6, 'cineHeld');
      else {
        // o giro por cima: de trás, por cima da cabeça, até a frente
        const a = Math.PI * (1 - (f - 23) / 4);
        ipuHoldAt(O, clamp(F.x + Math.cos(a) * 92 * F.face, -lim, lim), -150 - Math.sin(a) * 90, 0.8, 'airHit');
      }
      F.vx = 0;
      ipuDragStep(F, f, 8, 13, 300); ipuDragStep(F, f, 15, 20, 300); ipuDragStep(F, f, 21, 24, 220);
    },
    cancel: ['X'], cw: [33, 50],
  },

  // ================= leve ↓ =================
  LD2: {
    name: 'Outra Palma', s: 6, a: 3, r: 15,
    anim: [[0, 'ipuFloor'], [3, { p: 'ipuFloorW', gh: 0.2 }, 'o'], [6, { p: 'ipuFloor2', gh: 0.6 }, 'snap'], [9, 'ipuFloor2'], [16, { p: 'ipuFloorW', gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 320], [7, 0]],
    hits: [{ f: 6, n: 3, seg: IPU_BACKHAND, pad: 24, dmg: 32, stun: 22, bstun: 11, kb: [140, 0], stop: 4, h: 'low', fx: 'ipuSlap', sfx: 'ipuSlap' }],
    ev: [[6, 'ipuHandFloor']],
  },
  // puxão nos pés: puxa os tornozelos, o rival cai sentado e leva duas palmas de cima
  LCD: {
    name: 'Puxão nos Pés', s: 3, a: 29, r: 24, multi: true,
    anim: [
      [0, 'ipuFloor2'], [1, { p: 'ipuLowReachW', gh: 0.2 }, 'o'], [3, { p: 'ipuAnkles', gh: 0.6 }, 'snap'], [9, { p: 'ipuAnkles', hip: [-14, -44] }, 'o'],
      [12, { p: 'ipuPalmTop', gh: 0.3 }, 'o'], [15, { p: 'ipuPalmDown', gh: 0.8 }, 'snap'], [19, 'ipuPalmDown'], [24, { p: 'ipuPalmTop', hip: [4, -66], gh: 0.4 }, 'o'],
      [29, { p: 'ipuPalmDown', gh: 1, sq: 0.9, glow: 1 }, 'snap'], [35, { p: 'ipuPalmDown', sq: 1 }], [44, { p: 'ipuSlapEnd', gh: 0 }, 'o'], [56, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: [IPU_PALM, ['eB', 'hB']], pad: 26, dmg: 21, stun: 30, bstun: 10, kb: [0, 0], stop: 4, h: 'low', fx: 'ipuGrab', sfx: 'ipuGrab' },
      { f: 15, n: 3, box: [10, -130, 150, 130], dmg: 28, stun: 30, bstun: 10, kb: [0, 0], akb: [0, -10], stop: 4, h: 'high', fx: 'ipuSlap', sfx: 'ipuSlap' },
      { f: 29, n: 4, box: [0, -140, 170, 140], dmg: 76, stun: 36, bstun: 16, kb: [80, 900], akb: [80, 980], kd: true, gb: true, stop: 10, h: 'high', fx: 'ipuWater', sfx: 'ipuDunk', big: 2 },
    ],
    noPush: [4, 28],
    ev: [[3, 'ipuGrabFx'], [9, 'ipuSeatFx'], [15, 'ipuSlapFx'], [29, 'ipuCauldronBig']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 80, 520);
      if (!ipuCanHold(F, O) || f > 28) return;
      F.vx = f <= 10 ? -F.face * 60 : 0;
      ipuHoldAt(O, F.x + F.face * 84, f <= 8 ? lerp(-60, -26, (f - 3) / 5) : -26, 0.5, 'ipuSeated');
    },
    cancel: ['X'], cw: [33, 50],
  },

  // ================= leve ↑ =================
  LU2: {
    name: 'Concha que Persegue', s: 7, a: 4, r: 20, landEnds: true, landLag: 7,
    anim: [[0, 'ipuScoopTop'], [2, { p: 'ipuCrouch', gh: 0.2 }, 'o'], [4, { p: 'ipuTuck', gh: 0.4 }, 'o'], [7, { p: 'ipuScoop2', gh: 0.6 }, 'snap'], [11, { p: 'ipuScoop2', gh: 0.2 }], [20, { p: 'ipuFall', gh: 0 }, 'sine'], [31, 'ipuFall']],
    script(M, F, O, f) {
      if (f === 3) leapAfter(F, O, -900, 420);
      if (f >= 3 && f <= 10) chaseTo(F, O, 58, 520);
    },
    hits: [{ f: 7, n: 4, seg: IPU_HAND, pad: 28, dmg: 34, stun: 26, bstun: 12, kb: [60, -760], akb: [50, -760], stop: 4, h: 'mid', fx: 'ipuWater', sfx: 'ipuSlap' }],
    ev: [[3, 'ipuHandFloor']],
  },
  // boia: joga o rival para cima dentro de um globo que sobe devagar; espera de braços abertos e apara com o ombro
  LCU: {
    name: 'Boia', s: 3, a: 31, r: 24, multi: true,
    anim: [
      [0, 'ipuScoop2'], [1, { p: 'ipuScoopW', gh: 0.2 }, 'o'], [3, { p: 'ipuToss', gh: 0.6 }, 'snap'], [8, { p: 'ipuToss', glow: 1 }, 'sine'],
      [11, { p: 'ipuToss', hF: [30, -60], hB: [20, -58] }, 'snap'], [15, { p: 'ipuToss', glow: 0.6 }, 'sine'], [19, { p: 'ipuToss', hF: [30, -60], hB: [20, -58] }, 'snap'],
      [23, { p: 'ipuWait', gh: 0.2 }, 'o'], [29, { p: 'ipuWait', hip: [-8, -66] }, 'sine'], [32, { p: 'ipuCatch', gh: 1 }, 'snap'], [38, 'ipuCatch'], [46, { p: 'ipuReady', gh: 0 }, 'o'], [58, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: [IPU_HAND, IPU_BACKHAND], pad: 26, dmg: 23, stun: 32, bstun: 10, kb: [10, -300], akb: [10, -300], stop: 4, h: 'mid', fx: 'ipuWater', sfx: 'ipuGlob' },
      { f: 11, n: 2, box: [0, -420, 200, 380], dmg: 18, stun: 32, bstun: 9, kb: [0, 0], akb: [0, -10], stop: 3, h: 'mid', fx: 'ipuWater', sfx: 'ipuSqueeze' },
      { f: 19, n: 2, box: [0, -420, 200, 380], dmg: 18, stun: 32, bstun: 9, kb: [0, 0], akb: [0, -10], stop: 3, h: 'mid', fx: 'ipuWater', sfx: 'ipuSqueeze' },
      { f: 32, n: 4, box: [-10, -280, 170, 200], dmg: 71, stun: 36, bstun: 16, kb: [420, -480], akb: [420, -480], stop: 10, h: 'mid', fx: 'ipuHeavy', sfx: 'ipuHeavy', big: 2 },
    ],
    noPush: [4, 31],
    ev: [[3, 'ipuGlobeFx'], [11, 'ipuGlobeSqueeze'], [19, 'ipuGlobeSqueeze'], [23, 'ipuArmsOpen'], [32, 'ipuGlobePop']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 70, 520);
      F.vx = 0;
      if (!ipuCanHold(F, O) || f > 31) return;
      const x = F.x + F.face * 78;
      if (f <= 22) ipuHoldAt(O, x, lerp(-70, -300, Ease.o((f - 3) / 19)), 0.35, 'ipuHeld');
      else ipuHoldAt(O, x, lerp(-300, -170, Ease.i2((f - 22) / 9)), 0.55, 'airHit');
    },
    cancel: ['X'], cw: [36, 52],
  },

  // ================= leve ← =================
  LB2: {
    name: 'Cotovelo que Puxa', s: 8, a: 4, r: 17,
    anim: [[0, 'ipuElbowBack'], [3, { p: 'ipuElbowW', gh: 0.2 }, 'o'], [8, { p: 'ipuElbow2', gh: 0.6 }, 'snap'], [11, { p: 'ipuElbow2', gh: 0.2 }], [17, { p: 'ipuElbowBack', gh: 0.1 }, 'o'], [29, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [3, 540], [8, 160], [10, 0], [14, -120], [18, 0]],
    hits: [{ f: 8, n: 4, seg: IPU_HAND, pad: 24, dmg: 32, stun: 26, bstun: 12, kb: [0, 0], pullTo: 86, stop: 4, h: 'mid', fx: 'ipuGrab', sfx: 'ipuGrab' }],
    ev: [[8, 'ipuGrabFx']],
  },
  // abraço por trás: passa por baixo do braço, abraça pelas costas, aperta duas vezes e solta para o outro lado
  LCB: {
    name: 'Abraço por Trás', s: 3, a: 31, r: 24, multi: true,
    anim: [
      [0, 'ipuElbow2'], [1, { p: 'ipuSlapW', gh: 0.2 }, 'o'], [3, { p: 'ipuSlap', gh: 0.5 }, 'snap'], [6, { p: 'ipuDuck', gh: 0.6 }, 'o'], [11, { p: 'ipuDuck', hip: [12, -40] }, 'sine'],
      [14, { p: 'ipuBackHug', gh: 0.3 }, 'o'], [16, { p: 'ipuBackSqueeze', gh: 0.6 }, 'snap'], [20, 'ipuBackHug', 'sine'], [24, { p: 'ipuBackSqueeze', gh: 0.6 }, 'snap'],
      [28, { p: 'ipuBackHug', hip: [-6, -72] }, 'o'], [32, { p: 'ipuRelease', gh: 1 }, 'snap'], [38, 'ipuRelease'], [46, { p: 'ipuReady', gh: 0 }, 'o'], [58, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: IPU_HAND, pad: 24, dmg: 21, stun: 32, bstun: 10, kb: [0, 0], stop: 3, h: 'mid', fx: 'ipuSlap', sfx: 'ipuSlap' },
      { f: 16, n: 2, box: [0, -170, 120, 170], dmg: 23, stun: 32, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'ipuGrab', sfx: 'ipuSqueeze' },
      { f: 24, n: 2, box: [0, -170, 120, 170], dmg: 25, stun: 32, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'ipuGrab', sfx: 'ipuSqueeze' },
      { f: 32, n: 4, box: [0, -190, 160, 190], dmg: 67, stun: 36, bstun: 16, kb: [480, -380], akb: [480, -400], stop: 10, h: 'mid', fx: 'ipuWater', sfx: 'ipuHeavy', big: 2, bub: IPU_BUB_HIT },
    ],
    noPush: [4, 31],
    ev: [[3, 'ipuSlapFx'], [6, 'ipuDuckFx'], [16, 'ipuSqueezeFx'], [24, 'ipuSqueezeFx'], [32, 'ipuReleaseFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 80, 560);
      if (!ipuCanHold(F, O) || f > 31) return;
      if (f === 4) { F.ipuSide = sgn(O.x - F.x) || F.face; F.ipuX0 = F.x; F.ipuX1 = clamp(O.x + F.ipuSide * 60, -ipuLim(), ipuLim()); }
      if (f >= 4 && f <= 13 && F.ipuSide) {
        ipuGoTo(F, lerp(F.ipuX0, F.ipuX1, Ease.io((f - 3) / 10)), 0);
        F.noPush = 1;
        ipuPin(O, 'hitMid');
      }
      if (f >= 14) {
        ipuFaceO(F, O); F.vx = 0;
        ipuPin(O, f >= 16 ? 'ipuHeld' : 'hitMid', F.x + F.face * 48);
      }
    },
    cancel: ['X'], cw: [36, 52],
  },

  // ================= chute parado =================
  K2: {
    name: 'Outro Joelho', s: 7, a: 4, r: 17,
    anim: [[0, 'ipuKnee'], [3, { p: 'ipuKneeW', fB: [20, -30], fF: [30, 0] }, 'o'], [7, { p: 'ipuKnee2', gh: 0.5 }, 'snap'], [11, { p: 'ipuKnee2', gh: 0.2 }], [18, { p: 'ipuKneeW', gh: 0 }, 'o'], [28, 'ready', 'sine']],
    vel: [[0, 0], [3, 300], [8, 140], [11, 0]],
    hits: [{ f: 7, n: 4, seg: IPU_HEEL, pad: 24, dmg: 46, stun: 23, bstun: 13, kb: [340, 0], stop: 5, h: 'mid', fx: 'ipuHeavy', sfx: 'ipuHeavy' }],
    ev: [[7, 'ipuDripFx']],
  },
  // foca batendo: cinco patadas curtas e pesadas, de lado, cada uma com respingo
  KC: {
    name: 'Foca Batendo', s: 3, a: 31, r: 22, multi: true,
    anim: [
      [0, 'ipuKnee2'], [1, { p: 'ipuFlipW', gh: 0.2 }, 'o'], [3, { p: 'ipuFlipA', gh: 0.6 }, 'snap'], [6, { p: 'ipuFlipW', rot: -6 }, 'o'], [9, { p: 'ipuFlipB', gh: 0.6, rot: -8 }, 'snap'],
      [12, { p: 'ipuFlipW', rot: 4 }, 'o'], [15, { p: 'ipuFlipA', gh: 0.6, rot: -10 }, 'snap'], [18, { p: 'ipuFlipW', rot: 0 }, 'o'], [21, { p: 'ipuFlipB', gh: 0.6, rot: -12 }, 'snap'],
      [25, { p: 'ipuFlipW', hip: [-10, -76], rot: 6 }, 'o'], [30, { p: 'ipuFlipA', gh: 1, rot: -16, glow: 1 }, 'snap'], [36, { p: 'ipuFlipA', rot: -10 }], [44, { p: 'ipuKneeEnd', gh: 0, rot: 0 }, 'o'], [56, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 2, seg: IPU_LEGS, pad: 26, dmg: 21, stun: 26, bstun: 10, kb: [30, 0], stop: 3, h: 'mid', fx: 'ipuSlap', sfx: 'ipuSlap' },
      { f: 9, n: 2, box: [10, -160, 160, 160], dmg: 18, stun: 26, bstun: 9, kb: [0, 0], stop: 3, h: 'mid', fx: 'ipuSlap', sfx: 'ipuSlap' },
      { f: 15, n: 2, box: [10, -160, 160, 160], dmg: 18, stun: 26, bstun: 9, kb: [0, 0], stop: 3, h: 'mid', fx: 'ipuSlap', sfx: 'ipuSlap' },
      { f: 21, n: 2, box: [10, -160, 160, 160], dmg: 21, stun: 28, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'ipuSlap', sfx: 'ipuSlap' },
      { f: 30, n: 4, box: [0, -170, 180, 170], dmg: 67, stun: 36, bstun: 16, kb: [460, -360], akb: [460, -380], stop: 10, h: 'mid', fx: 'ipuWater', sfx: 'ipuHeavy', big: 2 },
    ],
    noPush: [4, 29],
    ev: [[3, 'ipuSplashFoot'], [9, 'ipuSplashFoot'], [15, 'ipuSplashFoot'], [21, 'ipuSplashFoot'], [30, 'ipuSplashBig']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 86, 520);
      if (!ipuCanHold(F, O) || f > 29) return;
      F.vx = (f % 6 === 3 ? 40 : 0) * F.face;
      ipuPin(O, f % 6 < 3 ? 'hitMid' : 'hitLow', F.x + F.face * 92);
    },
    cancel: ['X'], cw: [35, 50],
  },

  // ================= chute → =================
  KF2: {
    name: 'Nadadeira de Volta', s: 7, a: 5, r: 18,
    anim: [[0, 'ipuFlat'], [3, { p: 'ipuFlatW', gh: 0.2 }, 'o'], [7, { p: 'ipuFlat2', gh: 0.6 }, 'snap'], [12, { p: 'ipuFlat2', gh: 0.2 }], [19, { p: 'ipuLand', gh: 0 }, 'o'], [30, 'ready', 'sine']],
    vel: [[0, 0], [3, 700], [10, 460], [14, 0]],
    impulse: [[4, -380]],
    hits: [{ f: 7, n: 5, seg: IPU_LEGS, pad: 24, dmg: 46, stun: 22, bstun: 13, kb: [360, 0], akb: [360, -200], stop: 5, h: 'mid', fx: 'ipuSlap', sfx: 'ipuSlap' }],
    ev: [[3, 'ipuWaddle'], [7, 'ipuSplashFoot']],
  },
  // onda de corpo: barrigada que empurra, dois passos de barriga empurrando o rival e o coice
  KCF: {
    name: 'Onda de Corpo', s: 3, a: 31, r: 24, multi: true,
    anim: [
      [0, 'ipuFlat2'], [1, { p: 'ipuChestW', gh: 0.2 }, 'o'], [3, { p: 'ipuBellyBump', gh: 0.7, sq: 0.94 }, 'snap'], [7, { p: 'ipuChestW', sq: 1 }, 'o'],
      [11, { p: 'ipuBellyBump', gh: 0.6, sq: 0.94 }, 'snap'], [15, { p: 'ipuChestW', sq: 1 }, 'o'], [19, { p: 'ipuBellyBump', gh: 0.6, sq: 0.94 }, 'snap'],
      [23, { p: 'ipuMuleW', turn: 0.5, sq: 1 }, 'i2'], [30, { p: 'ipuMule', turn: 1, gh: 1, glow: 1 }, 'snap'], [36, { p: 'ipuMule', turn: 1.1 }], [44, { p: 'ready', turn: 2, gh: 0 }, 'o'], [58, { p: 'ready', turn: 2 }, 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: [IPU_BODY, IPU_CHEST], pad: 30, dmg: 25, stun: 30, bstun: 10, kb: [60, 0], stop: 4, h: 'mid', fx: 'ipuBelly', sfx: 'ipuBelly' },
      { f: 11, n: 2, box: [0, -170, 150, 170], dmg: 18, stun: 30, bstun: 9, kb: [0, 0], stop: 3, h: 'mid', fx: 'ipuBelly', sfx: 'ipuBelly' },
      { f: 19, n: 2, box: [0, -170, 150, 170], dmg: 18, stun: 30, bstun: 9, kb: [0, 0], stop: 3, h: 'mid', fx: 'ipuBelly', sfx: 'ipuBelly' },
      { f: 30, n: 4, seg: IPU_HEEL, pad: 32, dmg: 74, stun: 36, bstun: 16, kb: [600, -320], akb: [600, -340], stop: 10, h: 'mid', fx: 'ipuHeavy', sfx: 'ipuHeavy', big: 2 },
    ],
    noPush: [4, 29],
    ev: [[3, 'ipuBellyFx'], [11, 'ipuBellyFx'], [19, 'ipuBellyFx'], [30, 'ipuSplashBig']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 80, 560);
      if (!ipuCanHold(F, O) || f > 29) return;
      F.vx = 0;
      ipuDragStep(F, f, 6, 11, 360); ipuDragStep(F, f, 14, 19, 360);
      ipuPin(O, f % 8 < 4 ? 'hitMid' : 'hitHigh', F.x + F.face * (f >= 23 ? 70 : 88));
    },
    cancel: ['X'], cw: [35, 52],
  },

  // ================= chute ↓ =================
  KD2: {
    name: 'Nadadeira que Ergue', s: 5, a: 4, r: 18,
    anim: [[0, 'ipuSlide'], [2, { p: 'ipuSlideW', gh: 0.2 }, 'o'], [5, { p: 'ipuScoopKick', gh: 0.6 }, 'snap'], [9, { p: 'ipuScoopKick', gh: 0.2 }], [16, { p: 'ipuSlideW', gh: 0 }, 'o'], [27, 'ready', 'sine']],
    vel: [[0, 0], [2, 360], [6, 60], [8, 0]],
    hits: [{ f: 5, n: 4, seg: IPU_LEG, pad: 26, dmg: 44, stun: 26, bstun: 12, kb: [80, -460], akb: [70, -440], stop: 5, h: 'low', fx: 'ipuWater', sfx: 'ipuSlap' }],
    ev: [[5, 'ipuSplashFoot']],
  },
  // fundo de areia: a rasteira derruba; ele pula, senta em cima do rival e levanta devagar
  KCD: {
    name: 'Fundo de Areia', s: 3, a: 31, r: 28, multi: true,
    anim: [
      [0, 'ipuScoopKick'], [1, { p: 'ipuSlideW', gh: 0.2 }, 'o'], [3, { p: 'ipuSlide', gh: 0.6 }, 'snap'], [6, { p: 'ipuCrouch', gh: 0.3 }, 'o'], [10, { p: 'ipuSitHop', gh: 0.5 }, 'o'],
      [13, { p: 'ipuSitOn', gh: 0.8, sq: 0.86 }, 'snap'], [16, { p: 'ipuSitOn', sq: 1 }, 'o'], [20, { p: 'ipuSitOn', hip: [4, -44], sq: 0.9 }, 'snap'], [24, { p: 'ipuSitHop', hip: [0, -70] }, 'o'],
      [30, { p: 'ipuSitOn', gh: 1, sq: 0.84, glow: 1 }, 'snap'], [36, { p: 'ipuSitOn', sq: 1 }, 'o'], [46, { p: 'ipuCrouch', gh: 0 }, 'sine'], [62, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: IPU_LEG, pad: 26, dmg: 23, stun: 34, bstun: 10, kb: [0, 0], akb: [0, -200], stop: 4, h: 'low', fx: 'ipuWater', sfx: 'ipuSlap' },
      { f: 13, n: 2, box: [-60, -120, 120, 130], dmg: 28, stun: 34, bstun: 10, kb: [0, 0], akb: [0, -10], stop: 5, h: 'high', fx: 'ipuBelly', sfx: 'ipuBelly' },
      { f: 20, n: 2, box: [-60, -120, 120, 130], dmg: 21, stun: 34, bstun: 10, kb: [0, 0], akb: [0, -10], stop: 4, h: 'high', fx: 'ipuBelly', sfx: 'ipuBelly' },
      { f: 30, n: 4, box: [-70, -130, 140, 140], dmg: 67, stun: 36, bstun: 16, kb: [60, 800], akb: [60, 900], kd: true, gb: true, stop: 10, h: 'high', fx: 'ipuBelly', sfx: 'ipuHeavy', big: 2 },
    ],
    noPush: [4, 44],
    ev: [[3, 'ipuSlideFx'], [10, 'ipuArmBack'], [13, 'ipuSeatFx'], [20, 'ipuSeatFx'], [30, 'ipuSplashBig']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 80, 620);
      if (f >= 34 && f <= 44) { F.vx = -F.face * 120; F.noPush = 1; }
      if (!ipuCanHold(F, O) || f > 29) return;
      if (f >= 4) ipuHoldAt(O, O.x, -12, 0.5, 'cineHeld');
      if (f === 6) { F.ipuX0 = F.x; F.ipuX1 = O.x; }
      if (f >= 6 && f <= 13 && F.ipuX0 !== undefined) {
        const u = (f - 5) / 8;
        ipuGoTo(F, lerp(F.ipuX0, F.ipuX1, Ease.sine(u)), -Math.sin(Math.PI * u) * 120);
      } else if (f > 13) ipuGoTo(F, O.x, f >= 23 && f <= 29 ? -Math.sin(Math.PI * (f - 22) / 8) * 60 : 0);
      F.noPush = 1;
    },
    cancel: ['X'], cw: [35, 52],
  },

  // ================= chute ↑ =================
  KU2: {
    name: 'Joelho no Ar', s: 6, a: 4, r: 19, landEnds: true, landLag: 9,
    anim: [[0, 'ipuDeepKneeTop'], [2, { p: 'ipuTuck', gh: 0.2 }, 'o'], [6, { p: 'ipuAirKnee', gh: 0.6 }, 'snap'], [10, { p: 'ipuAirKnee', gh: 0.2 }], [18, { p: 'ipuFall', gh: 0 }, 'o'], [29, 'ipuFall']],
    script(M, F, O, f) { if (f === 2) leapAfter(F, O, -1150, 280); },
    hits: [{ f: 6, n: 4, seg: [IPU_KNEE, IPU_CHEST], pad: 28, dmg: 44, stun: 30, kb: [60, -760], akb: [60, -800], stop: 5, h: 'mid', fx: 'ipuHeavy', sfx: 'ipuHeavy' }],
    ev: [[2, 'ipuLiftFx']],
  },
  // salto de foca: joelho que lança, o salto desajeitado, o abraço no ar e a descida com o rival por baixo
  KCU: {
    name: 'Salto de Foca', s: 3, a: 27, r: 26, multi: true,
    anim: [
      [0, 'ipuAirKnee'], [1, { p: 'ipuDeepKneeW', gh: 0.2 }, 'o'], [3, { p: 'ipuDeepKnee', gh: 0.6 }, 'snap'], [6, { p: 'ipuTuck', gh: 0.4, rot: -14 }, 'o'], [10, { p: 'ipuOpen', rot: 8 }, 'sine'],
      [12, { p: 'ipuAirHug', gh: 0.6, rot: 0 }, 'snap'], [16, 'ipuAirHug', 'sine'], [19, { p: 'ipuSqueeze', gh: 0.5 }, 'snap'], [22, { p: 'ipuAirHug', hip: [0, -80] }, 'o'],
      [28, { p: 'ipuAirSlam', gh: 1, sq: 0.86 }, 'snap'], [34, { p: 'ipuAirSlam', sq: 1 }, 'o'], [44, { p: 'ipuLand', gh: 0 }, 'sine'], [56, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: [IPU_KNEE, IPU_CHEST], pad: 28, dmg: 25, stun: 34, kb: [30, -900], akb: [30, -900], stop: 4, h: 'mid', fx: 'ipuHeavy', sfx: 'ipuHeavy' },
      { f: 12, n: 2, box: [-40, -230, 180, 300], dmg: 21, stun: 34, kb: [0, 0], akb: [0, -10], stop: 4, h: 'mid', fx: 'ipuGrab', sfx: 'ipuGrab' },
      { f: 19, n: 2, box: [-40, -230, 180, 300], dmg: 21, stun: 34, kb: [0, 0], akb: [0, -10], stop: 4, h: 'mid', fx: 'ipuGrab', sfx: 'ipuSqueeze' },
      { f: 28, n: 3, box: [-60, -150, 200, 170], dmg: 67, stun: 36, kb: [80, 900], akb: [80, 1000], gb: true, stop: 10, h: 'high', fx: 'ipuWater', sfx: 'ipuDunk', big: 2, bub: IPU_BUB_HIT },
    ],
    noPush: [4, 30],
    ev: [[3, 'ipuLiftFx'], [6, 'ipuWaddle'], [12, 'ipuGrabFx'], [19, 'ipuSqueezeFx'], [28, 'ipuSplashBig']],
    script(M, F, O, f) {
      if (!ipuCanHold(F, O) || f > 28) { if (f > 28 && f < 40 && F.y < -2) F.vx *= 0.5; return; }
      if (f === 4) { F.ipuX0 = F.x; F.ipuY0 = F.y; }
      if (f >= 4 && f <= 11 && F.ipuX0 !== undefined) {
        // o salto desajeitado: sobe até o rival, um pouco atrás dele
        const u = Ease.o((f - 3) / 8), tx = O.x - F.face * 46;
        ipuGoTo(F, lerp(F.ipuX0, tx, u), lerp(F.ipuY0, Math.min(O.y + 60, -120), u));
      } else if (f >= 12 && f <= 21) {
        ipuGoTo(F, F.x, Math.min(-120, F.y + 1));
        ipuHoldAt(O, F.x + F.face * 40, F.y - 30, 0.6, 'ipuHeld');
      } else if (f >= 22) {
        // a descida: o rival por baixo, os dois juntos até o chão
        const u = Ease.i2((f - 21) / 7);
        ipuGoTo(F, F.x, lerp(F.y, 0, u));
        ipuHoldAt(O, F.x + F.face * 34, Math.min(-6, F.y + 40), 0.8, 'airHit');
      }
      F.noPush = 1;
    },
    cancel: ['X'], cw: [32, 50],
  },

  // ================= chute ← =================
  KB2: {
    name: 'Coice que Puxa', s: 8, a: 4, r: 18,
    anim: [[0, { p: 'ready', turn: 2 }], [3, { p: 'ipuMuleW', turn: 2.5 }, 'i2'], [8, { p: 'ipuMule', turn: 3, gh: 0.5 }, 'snap'], [12, { p: 'ipuMule', turn: 3.1, gh: 0.2 }], [20, { p: 'ready', turn: 4, gh: 0 }, 'o'], [30, { p: 'ready', turn: 4 }]],
    vel: [[0, 0], [3, 600], [8, 120], [10, 0]],
    hits: [{ f: 8, n: 4, seg: IPU_LEGS, pad: 28, dmg: 41, stun: 24, bstun: 15, kb: [0, 0], pullTo: 88, stop: 5, h: 'mid', fx: 'ipuHeavy', sfx: 'ipuHeavy' }],
    ev: [[8, 'ipuSplashFoot']],
  },
  // rolo: rola pelo chão com o rival preso, uma volta inteira, e fica do outro lado
  KCB: {
    name: 'Rolo', s: 3, a: 31, r: 26, multi: true,
    anim: [
      [0, { p: 'ready', turn: 0 }], [1, { p: 'ipuKneeW', gh: 0.2 }, 'o'], [3, { p: 'ipuKnee', gh: 0.5 }, 'snap'], [6, { p: 'ipuHug', gh: 0.4 }, 'o'], [8, { p: 'ipuRoll', gh: 0.6 }, 'o'],
      [14, { p: 'ipuRoll', rot: 120, gh: 0.8 }, 'l'], [20, { p: 'ipuRoll', rot: 240, gh: 0.8 }, 'l'], [26, { p: 'ipuRoll', rot: 360, gh: 0.6 }, 'o'],
      [28, { p: 'ipuOpen', rot: 360 }, 'o'], [31, { p: 'ipuRelease', rot: 360, gh: 1 }, 'snap'], [37, { p: 'ipuRelease', rot: 360 }], [46, { p: 'ipuReady', rot: 360, gh: 0 }, 'o'], [58, { p: 'ready', rot: 360 }, 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: [IPU_KNEE, ['kF', 'fF']], pad: 26, dmg: 23, stun: 34, bstun: 12, kb: [0, 0], stop: 4, h: 'mid', fx: 'ipuHeavy', sfx: 'ipuHeavy' },
      { f: 13, n: 2, box: [-160, -200, 320, 220], dmg: 21, stun: 34, bstun: 10, kb: [0, 0], akb: [0, -10], stop: 3, h: 'mid', fx: 'ipuBelly', sfx: 'ipuBelly' },
      { f: 20, n: 2, box: [-160, -200, 320, 220], dmg: 21, stun: 34, bstun: 10, kb: [0, 0], akb: [0, -10], stop: 3, h: 'mid', fx: 'ipuBelly', sfx: 'ipuBelly' },
      { f: 31, n: 4, box: [-10, -200, 180, 210], dmg: 69, stun: 36, bstun: 16, kb: [520, -360], akb: [520, -380], stop: 10, h: 'mid', fx: 'ipuWater', sfx: 'ipuHeavy', big: 2 },
    ],
    noPush: [6, 30],
    ev: [[3, 'ipuDripFx'], [8, 'ipuGrabFx'], [14, 'ipuRollFx'], [20, 'ipuRollFx'], [31, 'ipuReleaseFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 84, 560);
      if (!ipuCanHold(F, O) || f > 30) return;
      if (f >= 4 && f <= 7) ipuPin(O, 'hitMid');
      if (f === 8) {
        const lim = ipuLim(), d = clamp(Math.abs(O.x - F.x) / 2, 50, 70);
        F.ipuCx = clamp((F.x + O.x) / 2, -lim + d, lim - d); F.ipuCd = d; F.ipuCs = sgn(F.x - O.x) || -F.face;
      }
      if (f >= 8 && f <= 27 && F.ipuCs) {
        // os dois rolam um por cima do outro em volta do ponto do meio: meia volta de lugar, uma volta inteira de corpo
        const u = Ease.io((f - 7) / 20), a = Math.PI * u, c = Math.cos(a), h = Math.sin(a) * 60;
        ipuGoTo(F, F.ipuCx + F.ipuCs * c * F.ipuCd, -h * 0.5);
        F.noPush = 1;
        ipuHoldAt(O, F.ipuCx - F.ipuCs * c * F.ipuCd, -10 - h, 0.6, 'cineSpin');
        if (Math.abs(O.x - F.x) > 10) ipuFaceO(F, O);
      }
      if (f >= 28 && f <= 30) { ipuFaceO(F, O); ipuHoldAt(O, F.x + F.face * 70, -30, 0.5, 'airHit'); }
    },
    cancel: ['X'], cw: [35, 52],
  },
});
