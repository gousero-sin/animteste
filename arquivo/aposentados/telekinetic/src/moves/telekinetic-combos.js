// Telecinético — sequências de leve e de chute (etapa 2 e combo fluido de cada direção). Nos combos fluidos
// a Mão Invisível SEGURA o oponente de verdade (tkGrip): o primeiro toque agarra, e para onde a mão vai, ele
// vai. Cada um usa a pegada de um jeito:
// Leve: parado é a Prensa — agarra, aperta duas vezes sacudindo e arremessa de palma; → é o Arrasto — corre
// com ele raspando no palco e o solta contra a parede; ↓ é o Martelo — sobe e desce três vezes, batendo o
// oponente no chão; ↑ é a Espiral — sobe com ele girando à frente até soltar lá no alto; ← é a Passagem — leva
// o oponente por cima da cabeça, bate atrás dele, vira e o manda embora do outro lado.
// Chute: parado é o Alvo Preso — a mão segura e ele chuta três vezes, o último girando; → é o Corredor —
// corre com a mão à frente, joelhada, chute e voadora; ↓ é a Prensa de Calcanhar — a palma mantém o oponente
// no chão, duas caneladas e o machado que quica; ↑ é a Escada no Ar — sobe empurrado pela mão atrás dele,
// dois chutes no alto e crava para baixo; ← é a Roda por Baixo — a mão passa o oponente rente ao chão por
// entre as pernas dele, vira e o coice o manda embora.
'use strict';

Object.assign(CHAR_DEFS.telekinetic.poses, tkPoses({
  // etapas 2
  tkStep2W: { hip: [6, -78], ln: 8, hd: -2, hF: [14, -26], hB: [-8, 8], fF: [52, 0], fB: [-36, 0], pl: 52, pa: 150, aux: 1 },
  tkStep2: { hip: [28, -72], ln: 22, hd: -8, hF: [58, -14], hB: [-24, 20], fF: [78, 0], fB: [-44, 0], pl: 128, pa: 0, aux: 1, glow: 0.5 },
  tkLow2W: { hip: [2, -52], ln: 28, hd: -2, hF: [8, 26], hB: [4, 32], fF: [44, 0], fB: [-48, 0], pl: 56, pa: 150, aux: 4 },
  tkLow2: { hip: [18, -46], ln: 36, hd: -10, hF: [54, 26], hB: [-6, 30], fF: [66, 0], fB: [-50, 0], pl: 112, pa: 16, aux: 2, glow: 0.5 },
  tkUp2: { hip: [10, -88], ln: -10, hd: -22, hF: [38, -50], hB: [-12, 10], fF: [46, 0], fB: [-32, 0], pl: 136, pa: -66, aux: 1, glow: 0.7 },
  tkBack2W: { hip: [-14, -84], ln: -10, hd: 2, hF: [30, -34], hB: [-6, 4], fF: [28, 0], fB: [-44, 0], pl: 66, pa: -30, aux: 0 },
  tkBack2: { hip: [-12, -80], ln: 4, hd: -8, hF: [56, -20], hB: [-14, 12], fF: [30, 0], fB: [-46, 0], pl: 118, pa: 0, aux: 2, glow: 0.6 },
  tkKick2W: { hip: [2, -84], ln: 6, hd: 0, hF: [40, -14], hB: [-10, 10], fF: [24, 0], fB: [-20, -40] },
  tkKick2: { hip: [10, -88], ln: -22, hd: 10, hF: [30, -26], hB: [-26, 4], fF: [20, 0], fB: [102, -84], glow: 0.4 },
  tkFly2W: { hip: [8, -82], ln: 10, hd: -2, hF: [-30, -10], hB: [10, 10], fF: [44, -6], fB: [-34, 0], pl: 50, pa: 176, aux: 4, glow: 0.5 },
  tkFly2: { hip: [26, -88], ln: -18, hd: 8, hF: [-40, -4], hB: [-4, 10], fF: [116, -60], fB: [-16, -14], pl: 58, pa: 180, aux: 4, glow: 0.7 },
  tkScoopW: { hip: [0, -54], ln: 24, hd: 2, hF: [36, 22], hB: [2, 28], fF: [34, 0], fB: [-36, 0], pl: 60, pa: 44, aux: 2 },
  tkScoop: { hip: [8, -62], ln: 18, hd: -14, hF: [52, 2], hB: [-4, 24], fF: [84, -52], fB: [-42, 0], pl: 104, pa: -14, aux: 2, glow: 0.6 },
  tkAirUpKick: { hip: [0, -86], ln: -30, hd: -14, hF: [28, -30], hB: [-16, -8], fF: [56, -152], fB: [-8, -40], glow: 0.5 },
  tkHeelBack: { hip: [-8, -86], ln: 24, hd: 10, hF: [34, -26], hB: [-8, 16], fF: [22, 0], fB: [-100, -70], glow: 0.3 },

  // ---------- leve parado: a Prensa ----------
  tkGrab: { hip: [10, -80], ln: 12, hd: -8, hF: [56, -22], hB: [-14, 12], fF: [44, 0], fB: [-36, 0], pl: 118, pa: -2, aux: 2, glow: 0.8 },
  tkSqueezeA: { hip: [2, -84], ln: 2, hd: -12, hF: [42, -36], hB: [-16, 10], fF: [40, 0], fB: [-36, 0], pl: 96, pa: -20, aux: 1, glow: 1 },
  tkSqueezeB: { hip: [8, -76], ln: 14, hd: -2, hF: [54, -10], hB: [-6, 6], fF: [44, 0], fB: [-36, 0], pl: 104, pa: 8, aux: 1, glow: 1 },
  tkPalmW: { hip: [-6, -82], ln: -6, hd: -6, hF: [32, -30], hB: [8, -2], fF: [36, 0], fB: [-42, 0], pl: 82, pa: -8, aux: 2, glow: 0.8 },
  tkPalm: { hip: [24, -72], ln: 24, hd: -8, hF: [58, -14], hB: [20, -6], fF: [76, 0], fB: [-48, 0], pl: 150, pa: 0, aux: 4, glow: 1 },

  // ---------- leve →: o Arrasto ----------
  tkDragA: { hip: [18, -72], ln: 22, hd: -6, hF: [56, -4], hB: [-30, 14], fF: [66, 0], fB: [-44, -4], pl: 92, pa: 30, aux: 2, glow: 0.8 },
  tkDragB: { hip: [20, -74], ln: 20, hd: -8, hF: [56, -6], hB: [-26, 8], fF: [20, -14], fB: [-30, 0], pl: 96, pa: 28, aux: 2, glow: 0.9 },
  tkDragThrowW: { hip: [6, -78], ln: 4, hd: -4, hF: [14, -20], hB: [4, 4], fF: [50, 0], fB: [-46, 0], pl: 80, pa: 40, aux: 2, glow: 0.9 },
  tkDragThrow: { hip: [28, -70], ln: 26, hd: -10, hF: [58, -16], hB: [-28, 18], fF: [84, 0], fB: [-48, 0], pl: 172, pa: -6, aux: 4, glow: 1 },

  // ---------- leve ↓: o Martelo ----------
  tkBashUp: { hip: [-2, -90], ln: -8, hd: -16, hF: [30, -56], hB: [-16, 6], fF: [32, 0], fB: [-36, 0], pl: 104, pa: -66, aux: 2, glow: 0.8 },
  tkBashDown: { hip: [10, -58], ln: 30, hd: 8, hF: [50, 24], hB: [-8, 28], fF: [52, 0], fB: [-42, 0], pl: 96, pa: 44, aux: 2, glow: 1 },

  // ---------- leve ↑: a Espiral ----------
  tkSpiralA: { hip: [4, -82], ln: 2, hd: -14, hF: [50, -34], hB: [-14, 10], fF: [34, 0], fB: [-36, 0], pl: 108, pa: -40, aux: 2, glow: 0.8 },
  tkSpiralB: { hip: [0, -88], ln: -6, hd: -20, hF: [28, -54], hB: [-22, 2], fF: [32, 0], fB: [-34, 0], pl: 160, pa: -62, aux: 2, glow: 0.9 },
  tkSpiralC: { hip: [-2, -92], ln: -12, hd: -26, hF: [14, -60], hB: [-14, -30], fF: [28, -4], fB: [-30, 0], pl: 196, pa: -84, aux: 2, glow: 1 },
  tkSpiralEnd: { hip: [0, -94], ln: -16, hd: -30, hF: [24, -58], hB: [-20, -50], fF: [24, -8], fB: [-26, 0], pl: 240, pa: -80, aux: 4, glow: 1 },

  // ---------- leve ←: a Passagem ----------
  tkPassA: { hip: [2, -84], ln: 0, hd: -14, hF: [42, -42], hB: [-10, 8], fF: [38, 0], fB: [-38, 0], pl: 118, pa: -52, aux: 2, glow: 0.9 },
  tkPassTop: { hip: [-2, -92], ln: -10, hd: -28, hF: [4, -60], hB: [-8, -30], fF: [28, -2], fB: [-28, 0], pl: 150, pa: -96, aux: 2, glow: 1 },
  tkPassB: { hip: [-10, -82], ln: -22, hd: -8, hF: [-34, -40], hB: [-8, -6], fF: [34, 0], fB: [-40, 0], pl: 126, pa: -148, aux: 2, glow: 1 },
  tkPassSlam: { hip: [-16, -62], ln: -22, hd: 8, hF: [-46, -4], hB: [10, 10], fF: [40, 0], fB: [-44, 0], pl: 108, pa: 148, aux: 2, glow: 1 },
  tkPassTurn: { hip: [6, -66], ln: 18, hd: -2, hF: [48, -4], hB: [-14, 14], fF: [44, 0], fB: [-40, 0], pl: 104, pa: 30, aux: 2, glow: 1 },
  tkPassThrow: { hip: [24, -72], ln: 24, hd: -8, hF: [58, -14], hB: [-22, 18], fF: [74, 0], fB: [-48, 0], pl: 158, pa: -2, aux: 4, glow: 1 },

  // ---------- chute parado: o Alvo Preso ----------
  tkHoldClose: { hip: [-2, -84], ln: -4, hd: -6, hF: [50, -32], hB: [-14, 8], fF: [28, 0], fB: [-30, 0], pl: 70, pa: -8, aux: 2, glow: 0.8 },
  tkHoldKickA: { hip: [-10, -86], ln: -24, hd: 10, hF: [40, -36], hB: [-26, 6], fF: [86, -74], fB: [-12, 0], pl: 84, pa: -4, aux: 2, glow: 0.9 },
  tkHoldKickB: { hip: [-6, -88], ln: -26, hd: 12, hF: [38, -36], hB: [-28, 8], fF: [14, 0], fB: [90, -96], pl: 86, pa: -6, aux: 2, glow: 0.9 },
  tkKcSpinW: { hip: [-4, -84], ln: 8, hd: 2, hF: [18, -10], hB: [-6, 14], fF: [28, 0], fB: [-30, -24], glow: 0.8 },
  tkKcSpin: { hip: [6, -88], ln: 24, hd: 10, hF: [18, -8], hB: [-8, 20], fF: [24, 0], fB: [-106, -72], glow: 1 },

  // ---------- chute →: o Corredor ----------
  tkRunHold: { hip: [14, -80], ln: 20, hd: -8, hF: [52, -22], hB: [-30, 14], fF: [40, 0], fB: [-40, -6], pl: 80, pa: -2, aux: 2, glow: 0.8 },
  tkRunKnee: { hip: [18, -84], ln: 6, hd: -6, hF: [48, -30], hB: [-26, 12], fF: [52, -58], fB: [-30, 0], pl: 78, pa: -4, aux: 2, glow: 0.9 },
  tkRunKick: { hip: [12, -88], ln: -20, hd: 8, hF: [44, -30], hB: [-28, 6], fF: [100, -64], fB: [-20, 0], pl: 82, pa: -2, aux: 2, glow: 0.9 },
  tkRunFlyW: { hip: [8, -70], ln: 16, hd: -4, hF: [-32, -8], hB: [4, 12], fF: [36, 0], fB: [-36, 0], pl: 52, pa: 176, aux: 4, glow: 1 },
  tkRunFly: { hip: [26, -104], ln: -26, hd: 12, hF: [-46, -4], hB: [-16, 12], fF: [116, -86], fB: [86, -74], pl: 64, pa: 180, aux: 4, glow: 1 },

  // ---------- chute ↓: a Prensa de Calcanhar ----------
  tkPressHold: { hip: [2, -66], ln: 22, hd: 8, hF: [50, 16], hB: [-8, 24], fF: [38, 0], fB: [-40, 0], pl: 104, pa: 40, aux: 4, glow: 0.9 },
  tkPressKickA: { hip: [-4, -60], ln: 6, hd: 6, hF: [44, 18], hB: [-22, 24], fF: [92, -22], fB: [-30, 0], pl: 104, pa: 36, aux: 4, glow: 0.9 },
  tkPressKickB: { hip: [-2, -58], ln: 8, hd: 8, hF: [44, 20], hB: [-22, 24], fF: [20, 0], fB: [88, -18], pl: 104, pa: 36, aux: 4, glow: 0.9 },
  tkAxeUp: { hip: [-4, -92], ln: -22, hd: -6, hF: [30, -14], hB: [-20, 4], fF: [72, -148], fB: [-14, 0], glow: 1 },
  tkAxeDown: { hip: [10, -70], ln: 26, hd: 10, hF: [16, 20], hB: [-12, 24], fF: [92, -16], fB: [-30, 0], glow: 1 },

  // ---------- chute ↑: a Escada no Ar ----------
  tkClimbGrab: { hip: [4, -74], ln: 8, hd: -12, hF: [50, -30], hB: [-10, 14], fF: [38, 0], fB: [-36, 0], pl: 84, pa: -36, aux: 2, glow: 0.8 },
  tkClimbA: { hip: [0, -88], ln: -18, hd: -6, hF: [40, -38], hB: [-24, 6], fF: [82, -86], fB: [-12, -30], pl: 84, pa: -16, aux: 2, glow: 0.9 },
  tkClimbB: { hip: [0, -88], ln: -22, hd: -8, hF: [40, -38], hB: [-24, 6], fF: [-6, -34], fB: [84, -100], pl: 84, pa: -16, aux: 2, glow: 0.9 },
  tkClimbAxeW: { hip: [0, -92], ln: -26, hd: -14, hF: [34, -30], hB: [-20, -8], fF: [58, -160], fB: [-8, -36], glow: 1 },
  tkClimbAxe: { hip: [4, -84], ln: 24, hd: 12, hF: [22, 8], hB: [-14, 14], fF: [86, -30], fB: [-14, -30], glow: 1 },

  // ---------- chute ←: a Roda por Baixo ----------
  tkWheelA: { hip: [2, -70], ln: 18, hd: 2, hF: [44, 8], hB: [-10, 20], fF: [38, 0], fB: [-40, 0], pl: 92, pa: 42, aux: 2, glow: 0.8 },
  tkWheelB: { hip: [0, -80], ln: 16, hd: 12, hF: [12, 34], hB: [-8, 22], fF: [46, 0], fB: [-46, 0], pl: 74, pa: 94, aux: 2, glow: 1 },
  tkWheelC: { hip: [-6, -70], ln: 8, hd: 8, hF: [-34, 14], hB: [10, 16], fF: [40, 0], fB: [-44, 0], pl: 88, pa: 146, aux: 2, glow: 1 },
  tkWheelKick: { hip: [10, -86], ln: -24, hd: 10, hF: [34, -26], hB: [-24, 8], fF: [100, -66], fB: [-14, 0], glow: 1 },
}));

// chaves de cancelamento comuns dos combos fluidos: emenda só no supremo, no fim
const TK_FIN = { multi: true, cancel: ['X'] };

Object.assign(MOVES.telekinetic, {
  // ---------- etapas 2 ----------
  // segunda palma: chega atrás do empurrão, de punho fechado
  LF2: {
    name: 'Punho Avançado', s: 6, a: 3, r: 14,
    anim: [[0, 'tkStep'], [3, 'tkStep2W', 'o'], [6, { p: 'tkStep2', gh: 0.8 }, 'snap'], [9, { p: 'tkStep2', gh: 0.3 }], [15, { p: 'tkStep2', pl: 70, aux: 0, gh: 0 }, 'o'], [23, 'ready', 'sine']],
    vel: [[0, 0], [3, 420], [7, 200], [10, 0]],
    hits: [{ f: 6, n: 3, seg: TK_REACH, pad: 24, dmg: 34, stun: 20, bstun: 11, kb: [200, 0], stop: 4, h: 'mid', fx: 'tele', sfx: 'tele' }],
    ev: [[3, 'tkDust'], [6, 'tkTouch']],
  },
  // segunda rasteira: a garra raspa as canelas
  LD2: {
    name: 'Garra nas Canelas', s: 6, a: 3, r: 15,
    anim: [[0, 'tkLow'], [3, 'tkLow2W', 'o'], [6, { p: 'tkLow2', gh: 0.7 }, 'snap'], [9, 'tkLow2'], [16, { p: 'tkLowW', pl: 60, pa: 60, aux: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [3, 280], [7, 0]],
    hits: [{ f: 6, n: 3, seg: TK_REACH, pad: 24, dmg: 32, stun: 20, bstun: 11, kb: [120, 0], stop: 4, h: 'low', fx: 'tele', sfx: 'tele' }],
    ev: [[6, 'tkDust']],
  },
  // segunda garra: alcança quem subiu
  LU2: {
    name: 'Segunda Garra', s: 5, a: 5, r: 15,
    anim: [[0, 'tkUpHigh'], [2, { p: 'tkUpMid', pl: 80, gh: 0.3 }, 'o'], [5, { p: 'tkUp2', gh: 0.8 }, 'snap'], [10, { p: 'tkUp2', gh: 0.2 }], [25, 'ready', 'sine']],
    vel: [[0, 0], [3, 170], [7, 0]],
    hits: [{ f: 5, n: 5, seg: TK_REACH, pad: 32, dmg: 30, stun: 22, bstun: 11, kb: [40, -520], akb: [40, -620], stop: 4, h: 'high', fx: 'teleLift', sfx: 'teleLift' }],
  },
  // segundo puxão: a mão pega de novo e traz para perto
  LB2: {
    name: 'Segundo Puxão', s: 5, a: 4, r: 15,
    anim: [[0, 'tkBackPull'], [2, 'tkBack2W', 'o'], [5, { p: 'tkBack2', gh: 0.8 }, 'snap'], [9, { p: 'tkBack2', gh: 0.3 }], [14, { p: 'tkBackPull', gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [8, -30], [11, -200], [15, 0]],
    hits: [{ f: 5, n: 4, seg: TK_REACH, pad: 26, dmg: 30, stun: 20, bstun: 12, kb: [0, 0], pullTo: 92, stop: 4, h: 'mid', fx: 'tele', sfx: 'tkGrip' }],
  },
  // segundo chute: a outra perna, entrando
  K2: {
    name: 'Segundo Chute', s: 6, a: 4, r: 15,
    anim: [[0, 'tkKickEnd'], [3, 'tkKick2W', 'o'], [6, { p: 'tkKick2', gh: 0.6 }, 'snap'], [10, 'tkKick2'], [16, { p: 'tkKickEnd', gh: 0 }, 'o'], [25, 'ready', 'sine']],
    vel: [[0, 0], [3, 300], [7, 0]],
    hits: [{ f: 6, n: 4, seg: ['hip', 'kB', 'fB'], pad: 24, dmg: 42, stun: 22, bstun: 13, kb: [220, 0], stop: 5, h: 'mid', fx: 'teleKick', sfx: 'K' }],
    ev: [[6, 'tkKickWave']],
  },
  // segundo chute lançado: a mão empurra de novo
  KF2: {
    name: 'Chute Relançado', s: 6, a: 4, r: 16,
    anim: [[0, 'tkFlyKick'], [3, 'tkFly2W', 'o'], [6, { p: 'tkFly2', gh: 0.9 }, 'snap'], [10, 'tkFly2'], [17, 'tkKickEnd', 'o'], [26, 'ready', 'sine']],
    vel: [[0, 0], [3, 620], [7, 260], [10, 0]],
    hits: [{ f: 6, n: 4, seg: TK_LEG, pad: 22, dmg: 44, stun: 22, bstun: 13, kb: [240, 0], stop: 5, h: 'mid', fx: 'teleKick', sfx: 'K' }],
    ev: [[3, 'tkShove'], [6, 'tkKickWave']],
  },
  // a mão pega o oponente antes de ele cair da rasteira e a perna o varre
  KD2: {
    name: 'Pá Invisível', s: 5, a: 4, r: 17,
    anim: [[0, 'tkSweep'], [2, { p: 'tkScoopW', gh: 0.2 }, 'o'], [5, { p: 'tkScoop', gh: 0.8 }, 'snap'], [9, { p: 'tkScoop', gh: 0.3 }], [16, { p: 'tkScoopW', gh: 0 }, 'o'], [26, 'ready', 'sine']],
    vel: [[0, 0], [2, 300], [6, 60], [8, 0]],
    hits: [{ f: 5, n: 4, seg: [TK_LEG, TK_REACH], pad: 24, dmg: 40, stun: 26, bstun: 12, kb: [70, -460], akb: [60, -440], stop: 5, h: 'low', fx: 'teleKick', sfx: 'K' }],
    ev: [[5, 'tkDust']],
  },
  // sobe atrás do oponente lançado e chuta lá em cima
  KU2: {
    name: 'Subida Empurrada', s: 6, a: 4, r: 18, landEnds: true, landLag: 8,
    anim: [[0, 'tkCrescent'], [2, { p: 'tkTuck', gh: 0.3 }, 'o'], [6, { p: 'tkAirUpKick', gh: 0.8 }, 'snap'], [10, { p: 'tkAirUpKick', gh: 0.3 }], [18, { p: 'tkFallAir', gh: 0 }, 'o'], [28, 'tkFallAir']],
    script(M, F, O, f) { if (f === 2) leapAfter(F, O, -1150, 280); },
    hits: [{ f: 6, n: 4, seg: TK_LEG, pad: 26, dmg: 42, stun: 30, kb: [60, -760], akb: [60, -820], stop: 5, h: 'mid', fx: 'teleKick', sfx: 'K' }],
    ev: [[2, 'tkPushFloor']],
  },
  // segundo coice, de frente: o calcanhar de trás e a mão puxa de novo
  KB2: {
    name: 'Calcanhar de Retorno', s: 6, a: 4, r: 18,
    anim: [[0, { p: 'ready', turn: 2 }], [3, { p: 'tkChamber', turn: 2.5 }, 'i2'], [6, { p: 'tkBackKick', turn: 3, gh: 0.7 }, 'snap'], [10, { p: 'tkBackKick', turn: 3.1, gh: 0.3 }], [18, { p: 'ready', turn: 4, gh: 0 }, 'o'], [28, { p: 'ready', turn: 4 }]],
    vel: [[0, 0], [3, 200], [7, 0]],
    hits: [{ f: 6, n: 4, seg: TK_HEEL, pad: 24, dmg: 40, stun: 24, bstun: 13, kb: [0, 0], pullTo: 86, stop: 5, h: 'mid', fx: 'teleKick', sfx: 'K' }],
    ev: [[6, 'tkKickWave']],
  },

  // ---------- combos fluidos de leve ----------
  // a Prensa: agarra pelo peito, aperta duas vezes sacudindo e arremessa de palma aberta
  LC: Object.assign({
    name: 'Prensa em Três Tempos', s: 3, a: 34, r: 18,
    anim: [[0, 'tkJab'], [3, { p: 'tkGrab', gh: 0.7 }, 'snap'], [8, 'tkGrab'], [12, { p: 'tkSqueezeA', gh: 0.4 }, 'snap'], [17, 'tkSqueezeA'], [21, { p: 'tkSqueezeB', gh: 0.5 }, 'snap'], [26, 'tkSqueezeB'], [31, 'tkPalmW', 'o'], [34, { p: 'tkPalm', gh: 1 }, 'snap'], [38, 'tkPalm'], [46, { p: 'tkPalm', pl: 80, aux: 0, gh: 0 }, 'o'], [55, 'ready', 'sine']],
    vel: [[0, 0], [31, 0], [34, 300], [38, 0]],
    hits: [
      { f: 3, n: 4, seg: TK_REACH, pad: 30, dmg: 22, stun: 24, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'tele', sfx: 'tkGrip' },
      { f: 12, n: 3, seg: TK_PALM, pad: 44, dmg: 24, stun: 24, kb: [0, -120], akb: [0, -120], stop: 5, h: 'mid', fx: 'teleSqueeze', sfx: 'tkSqueeze' },
      { f: 21, n: 3, seg: TK_PALM, pad: 44, dmg: 28, stun: 24, kb: [0, -120], akb: [0, -120], stop: 6, h: 'mid', fx: 'teleSqueeze', sfx: 'tkSqueeze' },
      { f: 34, n: 3, seg: TK_REACH, pad: 40, dmg: 46, stun: 30, kb: [780, -180], akb: [780, -220], wb: true, stop: 10, h: 'mid', fx: 'teleHuge', sfx: 'teleHit', big: 2, g: 26 },
    ],
    script(M, F, O, f) { tkGrip(M, F, O, f, 4, 33); },
    ev: [[3, 'tkShove'], [34, 'tkShove']],
    cw: [34, 50],
  }, TK_FIN),
  // o Arrasto: corre com o oponente raspando no palco e o solta contra a parede
  LCF: Object.assign({
    name: 'Arrasto no Palco', s: 3, a: 33, r: 16,
    anim: [[0, 'tkStep2'], [3, { p: 'tkDragA', gh: 0.8 }, 'snap'], [10, { p: 'tkDragB', gh: 0.8 }, 'sine'], [18, { p: 'tkDragA', gh: 0.8 }, 'sine'], [26, { p: 'tkDragB', gh: 0.8 }, 'sine'], [30, { p: 'tkDragThrowW', gh: 0.5 }, 'o'], [34, { p: 'tkDragThrow', gh: 1 }, 'snap'], [38, 'tkDragThrow'], [44, { p: 'tkDragThrow', pl: 80, aux: 0, gh: 0 }, 'o'], [52, 'ready', 'sine']],
    vel: [[0, 0], [2, 300], [6, 620], [28, 620], [32, 200], [36, 120], [40, 0]],
    hits: [
      { f: 3, n: 4, seg: TK_REACH, pad: 32, dmg: 22, stun: 24, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'tele', sfx: 'tkGrip' },
      { f: 12, n: 3, seg: TK_PALM, pad: 46, dmg: 24, stun: 24, kb: [0, 0], akb: [0, -60], stop: 3, h: 'low', fx: 'teleDrag', sfx: 'tkScrape' },
      { f: 21, n: 3, seg: TK_PALM, pad: 46, dmg: 26, stun: 24, kb: [0, 0], akb: [0, -60], stop: 3, h: 'low', fx: 'teleDrag', sfx: 'tkScrape' },
      { f: 34, n: 3, seg: TK_REACH, pad: 42, dmg: 50, stun: 30, kb: [1000, -220], akb: [1000, -240], wb: true, stop: 10, h: 'mid', fx: 'teleHuge', sfx: 'teleHit', big: 2, g: 26 },
    ],
    script(M, F, O, f) { tkGrip(M, F, O, f, 4, 33, 0.5); if (f >= 6 && f <= 28 && f % 5 === 0 && F.hitMask & 1) emit(M, 'tkScrape', F, { px: O.x }); },
    ev: [[3, 'tkShove'], [34, 'tkShove']],
    cw: [34, 48],
  }, TK_FIN),
  // o Martelo: sobe e desce três vezes, batendo o oponente no chão
  LCD: Object.assign({
    name: 'Martelo de Três Quedas', s: 3, a: 42, r: 18,
    anim: [[0, 'tkLow2'], [3, { p: 'tkLow', pl: 112, aux: 2, gh: 0.6 }, 'snap'], [9, { p: 'tkBashUp', gh: 0.5 }, 'o'], [14, { p: 'tkBashDown', gh: 0.9 }, 'snap'], [19, 'tkBashDown'], [25, { p: 'tkBashUp', gh: 0.5 }, 'o'], [30, { p: 'tkBashDown', gh: 0.9 }, 'snap'], [34, 'tkBashDown'], [39, { p: 'tkBashUp', pl: 124, gh: 0.5 }, 'o'], [44, { p: 'tkBashDown', pl: 104, gh: 1 }, 'snap'], [50, 'tkBashDown'], [63, 'ready', 'sine']],
    hits: [
      { f: 3, n: 4, seg: TK_REACH, pad: 30, dmg: 20, stun: 24, bstun: 10, kb: [0, 0], stop: 3, h: 'low', fx: 'tele', sfx: 'tkGrip' },
      { f: 14, n: 3, seg: TK_PALM, pad: 50, dmg: 24, stun: 26, kb: [0, 0], akb: [0, -80], stop: 5, h: 'low', fx: 'teleCrush', sfx: 'tkCrush' },
      { f: 30, n: 3, seg: TK_PALM, pad: 50, dmg: 26, stun: 26, kb: [0, 0], akb: [0, -80], stop: 6, h: 'low', fx: 'teleCrush', sfx: 'tkCrush' },
      { f: 44, n: 3, seg: TK_PALM, pad: 54, dmg: 46, stun: 34, kb: [120, 800], akb: [120, 800], gb: true, stop: 10, h: 'low', fx: 'teleHuge', sfx: 'tkCrush', big: 2, g: 26 },
    ],
    script(M, F, O, f) { tkGrip(M, F, O, f, 4, 43, 0.62); },
    ev: [[14, 'tkPressFx'], [30, 'tkPressFx'], [44, 'tkPressFx']],
    cw: [44, 58],
  }, TK_FIN),
  // a Espiral: sobe com ele girando à frente e solta lá em cima
  LCU: Object.assign({
    name: 'Espiral Ascendente', s: 3, a: 33, r: 20,
    anim: [[0, 'tkUp2'], [3, { p: 'tkSpiralA', gh: 0.7 }, 'snap'], [12, { p: 'tkSpiralB', gh: 0.6 }, 'sine'], [22, { p: 'tkSpiralC', gh: 0.6 }, 'sine'], [32, { p: 'tkSpiralC', pa: -96, gh: 0.6 }, 'sine'], [36, { p: 'tkSpiralEnd', gh: 1 }, 'snap'], [42, 'tkSpiralEnd'], [56, 'ready', 'sine']],
    hits: [
      { f: 3, n: 4, seg: TK_REACH, pad: 36, dmg: 22, stun: 24, bstun: 10, kb: [0, -300], akb: [0, -300], stop: 3, h: 'high', fx: 'teleLift', sfx: 'tkGrip' },
      { f: 13, n: 3, seg: TK_PALM, pad: 48, dmg: 24, stun: 24, kb: [0, -120], akb: [0, -120], stop: 4, h: 'high', fx: 'teleSqueeze', sfx: 'tkSqueeze' },
      { f: 23, n: 3, seg: TK_PALM, pad: 48, dmg: 26, stun: 24, kb: [0, -120], akb: [0, -120], stop: 4, h: 'high', fx: 'teleSqueeze', sfx: 'tkSqueeze' },
      { f: 36, n: 3, seg: TK_PALM, pad: 58, dmg: 46, stun: 34, kb: [70, -1240], akb: [70, -1240], stop: 10, h: 'high', fx: 'teleHuge', sfx: 'teleLift', big: 2, g: 20 },
    ],
    script(M, F, O, f) { tkGrip(M, F, O, f, 4, 35, 0.5); },
    ev: [[3, 'tkLiftDust'], [36, 'tkShove']],
    cw: [36, 50],
  }, TK_FIN),
  // a Passagem: leva o oponente por cima da cabeça, bate atrás, vira e o manda embora do novo lado
  LCB: Object.assign({
    name: 'Passagem por Cima', s: 3, a: 37, r: 18,
    anim: [[0, 'tkBack2'], [3, { p: 'tkGrab', pl: 112, gh: 0.7 }, 'snap'], [8, { p: 'tkPassA', gh: 0.6 }, 'o'], [14, { p: 'tkPassTop', gh: 0.8 }, 'sine'], [21, { p: 'tkPassB', gh: 0.9 }, 'sine'], [25, { p: 'tkPassSlam', gh: 1 }, 'snap'], [29, 'tkPassSlam'], [30, { p: 'tkPassTurn', gh: 0.6 }, 'h'], [34, 'tkPalmW', 'o'], [37, { p: 'tkPassThrow', gh: 1 }, 'snap'], [41, 'tkPassThrow'], [58, 'ready', 'sine']],
    hits: [
      { f: 3, n: 4, seg: TK_REACH, pad: 30, dmg: 20, stun: 24, bstun: 10, kb: [0, 0], stop: 3, h: 'mid', fx: 'tele', sfx: 'tkGrip' },
      { f: 14, n: 3, seg: TK_PALM, pad: 48, dmg: 24, stun: 24, kb: [0, -100], akb: [0, -100], stop: 4, h: 'high', fx: 'teleSqueeze', sfx: 'tkSqueeze' },
      { f: 25, n: 3, seg: TK_PALM, pad: 54, dmg: 30, stun: 26, kb: [0, 0], akb: [0, -80], stop: 6, h: 'low', fx: 'teleCrush', sfx: 'tkCrush' },
      { f: 37, n: 3, seg: TK_REACH, pad: 44, dmg: 48, stun: 30, kb: [840, -180], akb: [840, -220], wb: true, stop: 10, h: 'mid', fx: 'teleHuge', sfx: 'teleHit', big: 2, g: 26 },
    ],
    script(M, F, O, f) {
      if (f === 30 && TK_HELD_ST.has(O.st)) F.face = sgn(O.x - F.x) || -F.face; // o oponente ficou atrás: vira para ele
      tkGrip(M, F, O, f, 4, 36, 0.55);
    },
    ev: [[14, 'tkShove'], [25, 'tkPressFx'], [37, 'tkShove']],
    cw: [37, 52],
  }, TK_FIN),

  // ---------- combos fluidos de chute ----------
  // o Alvo Preso: a mão segura na frente e ele chuta três vezes; o último, girando, arremessa
  KC: Object.assign({
    name: 'Alvo Preso', s: 3, a: 39, r: 18,
    anim: [[0, 'tkKick2'], [3, { p: 'tkGrab', pl: 66, gh: 0.5 }, 'snap'], [7, 'tkHoldClose', 'o'], [12, { p: 'tkHoldKickA', gh: 0.6 }, 'snap'], [17, 'tkHoldClose', 'o'], [22, { p: 'tkHoldKickB', gh: 0.6 }, 'snap'], [27, { p: 'tkHoldClose', gh: 0.2 }, 'o'], [32, { p: 'tkKcSpinW', turn: 0.5, gh: 0.3 }, 'i2'], [37, { p: 'tkKcSpin', turn: 1, gh: 1 }, 'snap'], [42, { p: 'tkKcSpin', turn: 1.1 }], [50, { p: 'ready', turn: 2, gh: 0 }, 'o'], [60, { p: 'ready', turn: 2 }]],
    vel: [[0, 0], [33, 0], [36, 240], [39, 0]],
    hits: [
      { f: 3, n: 4, seg: TK_REACH, pad: 32, dmg: 20, stun: 24, bstun: 10, kb: [0, 0], stop: 3, h: 'mid', fx: 'tele', sfx: 'tkGrip' },
      { f: 12, n: 3, seg: TK_LEG, pad: 40, dmg: 32, stun: 24, kb: [0, 0], akb: [0, -80], stop: 5, h: 'mid', fx: 'teleKick', sfx: 'K' },
      { f: 22, n: 3, seg: ['hip', 'kB', 'fB'], pad: 40, dmg: 34, stun: 24, kb: [0, 0], akb: [0, -80], stop: 5, h: 'high', fx: 'teleKick', sfx: 'K' },
      { f: 37, n: 4, seg: TK_HEEL, pad: 44, dmg: 56, stun: 30, kb: [840, -200], akb: [840, -220], wb: true, stop: 10, h: 'mid', fx: 'teleHuge', sfx: 'teleHit', big: 2, g: 26 },
    ],
    script(M, F, O, f) { tkGrip(M, F, O, f, 4, 28, 0.55); },
    ev: [[12, 'tkKickWave'], [22, 'tkKickWave'], [37, 'tkKickWave']],
    cw: [37, 52],
  }, TK_FIN),
  // o Corredor: corre levando o oponente preso à frente, joelhada, chute e voadora
  KCF: Object.assign({
    name: 'Corredor de Força', s: 3, a: 37, r: 18,
    anim: [[0, 'tkFly2'], [3, { p: 'tkRunHold', gh: 0.9 }, 'snap'], [10, 'tkRunHold'], [13, { p: 'tkRunKnee', gh: 0.8 }, 'snap'], [18, 'tkRunHold', 'o'], [22, { p: 'tkRunKick', gh: 0.8 }, 'snap'], [27, 'tkRunHold', 'o'], [32, { p: 'tkRunFlyW', gh: 0.6 }, 'o'], [37, { p: 'tkRunFly', gh: 1 }, 'snap'], [42, 'tkRunFly'], [48, { p: 'tkKickEnd', gh: 0 }, 'o'], [58, 'ready', 'sine']],
    vel: [[0, 0], [3, 520], [28, 520], [32, 160], [37, 680], [42, 200], [46, 0]],
    hits: [
      { f: 3, n: 4, seg: TK_REACH, pad: 32, dmg: 20, stun: 24, bstun: 10, kb: [0, 0], stop: 3, h: 'mid', fx: 'tele', sfx: 'tkGrip' },
      { f: 13, n: 3, seg: ['hip', 'kF', 'fF'], pad: 42, dmg: 30, stun: 24, kb: [0, 0], akb: [0, -80], stop: 5, h: 'mid', fx: 'teleKick', sfx: 'K' },
      { f: 22, n: 3, seg: TK_LEG, pad: 42, dmg: 34, stun: 24, kb: [0, 0], akb: [0, -80], stop: 5, h: 'mid', fx: 'teleKick', sfx: 'K' },
      { f: 37, n: 4, seg: TK_LEG, pad: 46, dmg: 56, stun: 30, kb: [1060, -220], akb: [1060, -240], wb: true, stop: 10, h: 'mid', fx: 'teleHuge', sfx: 'teleHit', big: 2, g: 26 },
    ],
    script(M, F, O, f) { tkGrip(M, F, O, f, 4, 27, 0.6); if (f === 28 && TK_HELD_ST.has(O.st)) { O.noPush = 0; O.vy = -420; } },
    ev: [[13, 'tkKickWave'], [22, 'tkKickWave'], [33, 'tkShove'], [37, 'tkKickWave']],
    cw: [37, 52],
  }, TK_FIN),
  // a Prensa de Calcanhar: a palma mantém o oponente no chão, duas caneladas e o machado que quica
  KCD: Object.assign({
    name: 'Prensa de Calcanhar', s: 3, a: 39, r: 20,
    anim: [[0, 'tkScoop'], [3, { p: 'tkPressHold', gh: 0.7 }, 'snap'], [10, 'tkPressHold'], [13, { p: 'tkPressKickA', gh: 0.6 }, 'snap'], [18, 'tkPressHold', 'o'], [23, { p: 'tkPressKickB', gh: 0.6 }, 'snap'], [28, 'tkPressHold', 'o'], [36, { p: 'tkAxeUp', gh: 0.6 }, 'o'], [40, { p: 'tkAxeDown', gh: 1 }, 'snap'], [46, 'tkAxeDown'], [62, 'ready', 'sine']],
    vel: [[0, 0], [33, 0], [38, 120], [41, 0]],
    hits: [
      { f: 3, n: 4, seg: TK_REACH, pad: 32, dmg: 20, stun: 24, bstun: 10, kb: [0, 0], stop: 3, h: 'low', fx: 'teleCrush', sfx: 'tkGrip' },
      { f: 13, n: 3, seg: TK_LEG, pad: 44, dmg: 30, stun: 24, kb: [0, 0], akb: [0, -40], stop: 5, h: 'low', fx: 'teleKick', sfx: 'K' },
      { f: 23, n: 3, seg: ['hip', 'kB', 'fB'], pad: 44, dmg: 32, stun: 24, kb: [0, 0], akb: [0, -40], stop: 5, h: 'low', fx: 'teleKick', sfx: 'K' },
      { f: 40, n: 4, seg: TK_LEG, pad: 48, dmg: 58, stun: 34, kb: [120, 800], akb: [120, 800], gb: true, stop: 10, h: 'high', fx: 'teleHuge', sfx: 'tkCrush', big: 2, g: 26 },
    ],
    script(M, F, O, f) { tkGrip(M, F, O, f, 4, 32, 0.6); if (f === 33 && TK_HELD_ST.has(O.st)) { O.y = Math.min(O.y, -30); O.vy = -640; O.stunT = Math.max(O.stunT, O.sf + 24); } },
    ev: [[3, 'tkPressFx'], [13, 'tkDust'], [23, 'tkDust'], [40, 'tkPressFx']],
    cw: [40, 56],
  }, TK_FIN),
  // a Escada no Ar: sobe empurrado pela mão, dois chutes lá no alto e crava para baixo
  KCU: Object.assign({
    name: 'Escada no Ar', s: 3, a: 37, r: 16, landEnds: true, landLag: 12,
    anim: [[0, 'tkAirUpKick'], [3, { p: 'tkClimbGrab', gh: 0.6 }, 'snap'], [8, 'tkClimbGrab'], [13, { p: 'tkClimbA', gh: 0.7 }, 'snap'], [18, 'tkClimbGrab', 'o'], [23, { p: 'tkClimbB', gh: 0.7 }, 'snap'], [28, 'tkClimbGrab', 'o'], [34, { p: 'tkClimbAxeW', gh: 0.6 }, 'o'], [38, { p: 'tkClimbAxe', gh: 1 }, 'snap'], [46, 'tkClimbAxe'], [56, 'tkFallAir', 'sine']],
    impulse: [[5, -780, 40], [14, -300], [24, -320], [38, 240, 0]],
    hits: [
      { f: 3, n: 4, seg: TK_REACH, pad: 36, dmg: 20, stun: 24, bstun: 10, kb: [0, -240], akb: [0, -240], stop: 3, h: 'high', fx: 'teleLift', sfx: 'tkGrip' },
      { f: 13, n: 3, seg: TK_LEG, pad: 46, dmg: 30, stun: 24, kb: [0, -80], akb: [0, -80], stop: 5, h: 'high', fx: 'teleKick', sfx: 'K' },
      { f: 23, n: 3, seg: ['hip', 'kB', 'fB'], pad: 46, dmg: 32, stun: 24, kb: [0, -80], akb: [0, -80], stop: 5, h: 'high', fx: 'teleKick', sfx: 'K' },
      { f: 38, n: 4, seg: TK_LEG, pad: 50, dmg: 56, stun: 34, kb: [120, 900], akb: [120, 900], gb: true, stop: 10, h: 'high', fx: 'teleHuge', sfx: 'tkCrush', big: 2, g: 26 },
    ],
    script(M, F, O, f) {
      tkGrip(M, F, O, f, 4, 34, 0.55);
      if (f === 5) emit(M, 'tkPushFloorEv', F, { px: F.x });
    },
    ev: [[13, 'tkKickWave'], [23, 'tkKickWave'], [38, 'tkKickWave']],
    cw: [38, 50],
  }, TK_FIN),
  // a Roda por Baixo: a mão passa o oponente rente ao chão por entre as pernas, vira e o chute o manda embora
  KCB: Object.assign({
    name: 'Roda por Baixo', s: 3, a: 37, r: 20,
    anim: [[0, { p: 'tkBackKick', turn: 3 }], [3, { p: 'tkWheelA', turn: 4, gh: 0.7 }, 'snap'], [10, { p: 'tkWheelA', turn: 4 }], [18, { p: 'tkWheelB', turn: 4, gh: 0.8 }, 'sine'], [27, { p: 'tkWheelC', turn: 4, gh: 0.9 }, 'sine'], [31, { p: 'tkWheelC', turn: 4 }], [32, { p: 'tkPassTurn', turn: 4, pl: 88, gh: 0.5 }, 'h'], [37, { p: 'tkKickW', turn: 4, gh: 0.5 }, 'o'], [40, { p: 'tkWheelKick', turn: 4, gh: 1 }, 'snap'], [45, { p: 'tkWheelKick', turn: 4 }], [60, { p: 'ready', turn: 4, gh: 0 }, 'sine']],
    hits: [
      { f: 3, n: 4, seg: TK_REACH, pad: 32, dmg: 22, stun: 24, bstun: 10, kb: [0, 0], stop: 3, h: 'low', fx: 'tele', sfx: 'tkGrip' },
      { f: 14, n: 3, seg: TK_PALM, pad: 52, dmg: 28, stun: 24, kb: [0, 0], akb: [0, -40], stop: 4, h: 'low', fx: 'teleDrag', sfx: 'tkScrape' },
      { f: 25, n: 3, seg: TK_PALM, pad: 52, dmg: 32, stun: 24, kb: [0, 0], akb: [0, -40], stop: 5, h: 'low', fx: 'teleDrag', sfx: 'tkScrape' },
      { f: 40, n: 4, seg: TK_LEG, pad: 50, dmg: 58, stun: 30, kb: [880, -200], akb: [880, -220], wb: true, stop: 10, h: 'mid', fx: 'teleHuge', sfx: 'teleHit', big: 2, g: 26 },
    ],
    script(M, F, O, f) {
      if (f === 32 && TK_HELD_ST.has(O.st)) F.face = sgn(O.x - F.x) || -F.face;
      tkGrip(M, F, O, f, 4, 37, 0.5);
    },
    ev: [[14, 'tkDust'], [25, 'tkDust'], [40, 'tkKickWave']],
    cw: [40, 54],
  }, TK_FIN),
});
