// Monge Feiticeiro da Gravidade — sequências de leve e de chute (etapa 2 e combo fluido de cada direção). Cada combo é
// um feitiço de peso com coreografia própria. No fim, o kit inteiro é cadastrado em CHAR_DEFS.monolito.
// Leve: → Avalanche que Anda (palmas avançando com seixos rolando; a última empurra uma laje em pé até a parede); ↓
// Afundar o Chão (três palmas para baixo: o rival fica PESADO e afunda até os joelhos; a última o arranca do buraco); ↑
// Pena e Chumbo (ergue o rival LEVE, sobe flutuando ao lado dele e vira o peso: a QUEDA); ← O Baixo de Lado (o baixo do
// rival vira para trás do monge: ele cai de lado por cima dele e bate do outro lado).
// Chute: parado Cinco Pedras (cinco solas de pedra; a última vira laje e voa); → Surfar a Laje (montado numa laje que
// desliza rente ao chão); ↓ Rachar a Base (rasteiras que racham o chão; o rival fica PESADO e a última o crava); ↑
// Escada de Lajes (lajes pequenas viram degraus; sobe e desce num machado); ← Pêndulo (o rival pende de um fio de
// gravidade preso à palma do monge, passa por cima dele e o coice o solta do outro lado).
'use strict';

const MLT_PEND_Y = -350, MLT_PEND_L = 175;

// sobe ou desce no lugar até y1 entre f0 e f1 (o primeiro quadro guarda a origem)
function mltVert(F, f, f0, f1, y1, ease, key, dx = 0) {
  if (f < f0 || f > f1) return;
  const k = key || 'v';
  if (f === f0 || F['mltVf' + k] !== f - 1) { F['mltVy' + k] = F.y; F['mltVx' + k] = F.x; }
  F['mltVf' + k] = f;
  const u = (Ease[ease || 'io'] || Ease.io)((f - f0 + 1) / (f1 - f0 + 1));
  mltGoTo(F, F['mltVx' + k] + F.face * dx * u, lerp(F['mltVy' + k], y1, u));
}
// o rival passa num arco por cima do monge, de um lado para o outro (o baixo dele virou de lado)
function mltArcOver(F, O, f, f0, f1, h, anim) {
  if (f < f0 || f > f1) return;
  if (f === f0 || F.mltAf !== f - 1) { F.mltAcx = F.x; F.mltAs = mltDir(mltFoeX(O) - F.x, F.face); F.mltAr = clamp(Math.abs(mltFoeX(O) - F.x), 80, 130); }
  F.mltAf = f;
  const u = Ease.io((f - f0 + 1) / (f1 - f0 + 1)), a = Math.PI * u;
  mltHoldAt(F, F.mltAcx + F.mltAs * Math.cos(a) * F.mltAr, -16 - Math.sin(a) * h, 0.75, anim);
}
// o pêndulo: o ângulo segue as chaves [quadro, graus]; o pivô fica 350 acima do chão, sobre o monge (guardado no
// primeiro quadro); o fio de 175 leva o rival por cima da cabeça dele
function mltPendAt(F, O, f, keys, L, anim) {
  if (f < keys[0][0] || f > keys[keys.length - 1][0]) return;
  if (f === keys[0][0] || F.mltPf !== f - 1) { F.mltPx = F.x; F.mltPs = F.face; }
  F.mltPf = f;
  let a = keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    if (f <= keys[i][0]) { const [f0, a0] = keys[i - 1], [f1, a1] = keys[i]; a = lerp(a0, a1, Ease.io((f - f0) / Math.max(1, f1 - f0))); break; }
  }
  const r = a * DEG;
  // o puxão do chão é suave (a câmera acompanha); no balanço, o fio segura firme
  const f0 = keys[0][0];
  mltHoldAt(F, F.mltPx + F.mltPs * Math.sin(r) * L, MLT_PEND_Y + Math.cos(r) * L, f < f0 + 5 ? 0.3 : 0.8, anim, f > f0 && f < f0 + 8);
}

Object.assign(MLT_DEF.poses, mltPoses({
  // ---------- etapas 2 ----------
  mltStep2: { hip: [26, -64], ln: 6, hd: 4, hF: [12, 20], hB: [62, -2], fF: [70, 0], fB: [-30, 0], glow: 0.3 },
  mltLow2: { hip: [14, -40], ln: 18, hd: 14, hF: [20, 20], hB: [60, 34], fF: [58, 0], fB: [-40, 0], glow: 0.3 },
  mltUp2: { hip: [0, -94], ln: -8, hd: -20, hF: [30, -10], hB: [40, -52], fF: [24, -36], fB: [-12, -22], glow: 0.6 },
  mltPullSpin: { hip: [-10, -68], ln: -4, hd: 6, hF: [-20, 6], hB: [56, -16], fF: [40, 0], fB: [-46, 0], glow: 0.6 },
  mltShin2: { hip: [8, -78], ln: -8, hd: 6, hF: [-24, 10], hB: [40, 0], fF: [-30, 0], fB: [86, -38], glow: 0.3 },
  mltSole2: { hip: [14, -74], ln: -12, hd: 8, hF: [32, 8], hB: [-28, 12], fF: [-26, 0], fB: [92, -44], glow: 0.5 },
  mltHookLow: { hip: [6, -44], ln: 12, hd: 8, hF: [46, 30], hB: [-28, 28], fF: [80, -26], fB: [-32, 0], glow: 0.3 },
  mltKneeHigh: { hip: [0, -100], ln: -10, hd: -16, hF: [34, -6], hB: [-26, 10], fF: [30, -92], fB: [-10, -24], glow: 0.4 },
  mltBuck2: { hip: [10, -72], ln: -14, hd: 12, hF: [26, 26], hB: [-32, 14], fF: [96, -56], fB: [-20, 0], glow: 0.5 },
  // ---------- combos ----------
  // avalanche: palmas baixas que rolam seixos, e a laje em pé empurrada pelos dois braços
  mltRollA: { hip: [20, -64], ln: 8, hd: 6, hF: [62, 16], hB: [12, 14], fF: [62, 0], fB: [-34, 0], glow: 0.4 },
  mltRollB: { hip: [20, -64], ln: 8, hd: 6, hF: [16, 16], hB: [60, 18], fF: [62, 0], fB: [-34, 0], glow: 0.4 },
  mltShoveTwo: { hip: [30, -62], ln: 14, hd: 6, hF: [58, -18], hB: [56, 10], fF: [74, 0], fB: [-32, -4], glow: 1 },
  // afundar o chão: as palmas apertam de cima para baixo; a última arranca de baixo para cima
  mltSinkW: { hip: [6, -78], ln: -4, hd: -4, hF: [46, -34], hB: [36, -30], fF: [50, 0], fB: [-40, 0], glow: 0.4 },
  mltSink: { hip: [16, -56], ln: 14, hd: 14, hF: [58, 24], hB: [50, 28], fF: [56, 0], fB: [-40, 0], glow: 0.8 },
  mltTearUp: { hip: [12, -84], ln: -8, hd: -18, hF: [50, -44], hB: [40, -40], fF: [52, 0], fB: [-34, -4], glow: 1 },
  // pena e chumbo: flutuando de pernas cruzadas ao lado do rival, depois as duas palmas viram o peso
  mltHover: { hip: [0, -96], ln: 0, hd: 4, hF: [44, 0], hB: [22, -12], fF: [18, -52], fB: [-14, -50], glow: 0.6 },
  mltHoverPalm: { hip: [0, -94], ln: 6, hd: 8, hF: [62, -6], hB: [20, -10], fF: [18, -52], fB: [-14, -50], glow: 0.8 },
  mltFlipW: { hip: [0, -98], ln: -10, hd: -14, hF: [24, -58], hB: [16, -58], fF: [18, -48], fB: [-10, -40], glow: 1 },
  mltFlip: { hip: [0, -90], ln: 18, hd: 14, hF: [54, 30], hB: [48, 36], fF: [22, -34], fB: [-12, -22], glow: 1 },
  // o baixo de lado: a palma sobe e guia o rival por cima; vira e empurra para trás
  mltGuideUp: { hip: [-6, -78], ln: -12, hd: -24, hF: [22, -60], hB: [30, -8], fF: [42, 0], fB: [-44, 0], glow: 0.8 },
  mltGuideOver: { hip: [-10, -76], ln: -20, hd: -30, hF: [-12, -60], hB: [20, -20], fF: [40, 0], fB: [-46, 0], glow: 0.8 },
  // cinco pedras
  mltKickA: { hip: [6, -78], ln: -8, hd: 6, hF: [36, 4], hB: [-28, 12], fF: [88, -40], fB: [-30, 0], glow: 0.3 },
  mltKickB: { hip: [8, -76], ln: -10, hd: 6, hF: [-24, 8], hB: [38, 2], fF: [-30, 0], fB: [88, -46], glow: 0.3 },
  mltKickW: { hip: [0, -74], ln: -2, hd: 6, hF: [34, 6], hB: [-20, 12], fF: [30, -14], fB: [-36, 0] },
  mltKickBig: { hip: [12, -76], ln: -14, hd: 8, hF: [30, 20], hB: [-34, 6], fF: [96, -60], fB: [-28, 0], glow: 1 },
  // surfar a laje: de pé na laje, os braços abertos; chuta sem sair dela
  mltSurf: { hip: [0, -66], ln: 6, hd: 2, hF: [48, -10], hB: [-40, -6], fF: [34, 0], fB: [-34, 0], glow: 0.5 },
  mltSurfKick: { hip: [4, -74], ln: -10, hd: 6, hF: [36, -12], hB: [-40, -10], fF: [86, -44], fB: [-32, 0], glow: 0.6 },
  // rachar a base
  mltCrackW: { hip: [-2, -84], ln: -4, hd: 4, hF: [32, 4], hB: [-24, 10], fF: [36, -40], fB: [-36, 0] },
  mltCrack: { hip: [8, -52], ln: 10, hd: 10, hF: [40, 30], hB: [-30, 28], fF: [70, 0], fB: [-40, 0], glow: 0.8 },
  mltAxeUp: { hip: [0, -84], ln: -14, hd: 0, hF: [30, 0], hB: [-30, 8], fF: [40, -104], fB: [-30, 0], glow: 0.6 },
  mltAxeDown: { hip: [12, -66], ln: 10, hd: 12, hF: [34, 24], hB: [-30, 20], fF: [76, -14], fB: [-34, 0], glow: 1 },
  // escada de lajes: sobe pisando, o machado no alto
  mltStair: { hip: [0, -96], ln: -2, hd: -4, hF: [36, -10], hB: [-24, 8], fF: [20, -20], fB: [-22, -46] },
  mltAirAxe: { hip: [0, -92], ln: 12, hd: 12, hF: [30, 20], hB: [-28, 14], fF: [64, 8], fB: [-12, -30], glow: 1 },
  mltAirAxeW: { hip: [0, -96], ln: -16, hd: -4, hF: [26, -10], hB: [-30, 0], fF: [36, -106], fB: [-12, -30], glow: 0.6 },
  // pêndulo: a palma no alto segura o fio; o coice de costas solta
  mltPendHold: { hip: [0, -78], ln: -6, hd: -26, hF: [16, -62], hB: [24, -6], fF: [42, 0], fB: [-42, 0], glow: 1 },
  mltPendKick: { hip: [8, -86], ln: -16, hd: -6, hF: [26, 10], hB: [-30, 14], fF: [58, -118], fB: [-20, -30], glow: 1 },
}));

Object.assign(MOVES.monolito, {
  // ---------- etapas 2 ----------
  LF2: {
    name: 'Segundo Passo', s: 5, a: 3, r: 14,
    anim: [[0, 'mltStep'], [3, { p: 'mltStepW', gh: 0.2 }, 'o'], [5, { p: 'mltStep2', gh: 0.5 }, 'snap'], [8, 'mltStep2'], [13, 'mltPalmEnd', 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [2, 480], [6, 120], [8, 0]],
    hits: [{ f: 5, n: 3, seg: MLT_BACKPALM, pad: 22, dmg: 30, stun: 20, bstun: 11, kb: [280, 0], stop: 5, h: 'mid', fx: 'mltPebble', sfx: 'mltPalm' }],
    ev: [[5, 'mltStepFx']],
    cancel: ['K', 'H', 'S', 'X'], cw: [5, 16],
  },
  LD2: {
    name: 'Outro Seixo', s: 5, a: 3, r: 13,
    anim: [[0, 'mltLow'], [3, { p: 'mltLowW', gh: 0.2 }, 'o'], [5, { p: 'mltLow2', gh: 0.4 }, 'snap'], [8, 'mltLow2'], [13, 'mltLowW', 'o'], [21, 'ready', 'sine']],
    vel: [[0, 0], [2, 240], [6, 0]],
    hits: [{ f: 5, n: 3, seg: ['eB', 'hB'], pad: 22, dmg: 28, stun: 20, bstun: 10, kb: [160, 0], stop: 5, h: 'low', fx: 'mltGravel', sfx: 'mltPalm' }],
    ev: [[5, 'mltLowFx']],
    cancel: ['K', 'KD', 'H', 'S', 'X'], cw: [5, 16],
  },
  // sobe junto: salta atrás do rival que perdeu o peso
  LU2: {
    name: 'Sobe Junto', s: 4, a: 5, r: 16, landEnds: true, landLag: 6,
    anim: [[0, 'mltUp'], [2, { p: 'mltRise', gh: 0.3 }, 'o'], [4, { p: 'mltUp2', gh: 0.6 }, 'snap'], [9, 'mltUp2'], [16, 'mltApex', 'o'], [25, 'mltFall', 'sine']],
    script(M, F, O, f) { if (f === 3) mltLeap(F, O, -880, 300); },
    hits: [{ f: 4, n: 5, seg: MLT_BACKPALM, pad: 26, dmg: 30, stun: 24, bstun: 10, kb: [40, -700], akb: [40, -640], stop: 5, h: 'mid', fx: 'mltFeather', sfx: 'mltLight', mlt: MLT_LEVE }],
    ev: [[4, 'mltFloatFx']],
    cancel: ['S', 'X'], cw: [4, 19],
  },
  LB2: {
    name: 'Puxão que Gira', s: 6, a: 4, r: 15,
    anim: [[0, 'mltPull'], [3, { p: 'mltPullW', gh: 0.3 }, 'o'], [6, { p: 'mltPullSpin', gh: 0.6 }, 'snap'], [10, 'mltPullSpin'], [16, 'mltPull', 'o'], [25, 'ready', 'sine']],
    hits: [{ f: 6, n: 4, box: [10, -170, 140, 170], dmg: 30, stun: 22, bstun: 10, kb: [0, 0], pullTo: 60, stop: 5, h: 'mid', fx: 'mltPull', sfx: 'mltPull' }],
    ev: [[6, 'mltPullFx']],
    cancel: ['K', 'H', 'S', 'X'], cw: [6, 18],
  },
  K2: {
    name: 'Canela Outra Vez', s: 6, a: 4, r: 15,
    anim: [[0, 'mltShin'], [3, { p: 'mltShinW', gh: 0.2 }, 'o'], [6, { p: 'mltShin2', gh: 0.4 }, 'snap'], [10, 'mltShin2'], [15, 'mltShinEnd', 'o'], [25, 'ready', 'sine']],
    vel: [[0, 0], [2, 260], [7, 0]],
    hits: [{ f: 6, n: 4, seg: MLT_HEEL_HIP, pad: 22, dmg: 40, stun: 20, bstun: 12, kb: [300, 0], stop: 6, h: 'mid', fx: 'mltStoneHit', sfx: 'mltStone' }],
    ev: [[3, 'mltCrustFx'], [6, 'mltKickArc']],
    cancel: ['H', 'HF', 'S', 'X'], cw: [6, 18],
  },
  KF2: {
    name: 'Duas Lápides', s: 6, a: 4, r: 16,
    anim: [[0, 'mltSole'], [3, { p: 'mltSoleW', gh: 0.2 }, 'o'], [6, { p: 'mltSole2', gh: 0.6 }, 'snap'], [10, 'mltSole2'], [16, 'mltShinEnd', 'o'], [26, 'ready', 'sine']],
    vel: [[0, 0], [2, 460], [7, 80], [9, 0]],
    hits: [{ f: 6, n: 4, seg: MLT_HEEL_HIP, pad: 24, dmg: 42, stun: 20, bstun: 13, kb: [480, 0], stop: 6, h: 'mid', fx: 'mltStoneHit', sfx: 'mltSlabHit' }],
    ev: [[6, 'mltSoleFx']],
    cancel: ['H', 'S', 'X'], cw: [6, 19],
  },
  // cascalho que prende: pega o rival antes de ele cair do KD
  KD2: {
    name: 'Cascalho que Prende', s: 6, a: 5, r: 17,
    anim: [[0, 'mltSweep'], [3, { p: 'mltSweepW', gh: 0.2 }, 'o'], [6, { p: 'mltHookLow', gh: 0.5 }, 'snap'], [11, 'mltHookLow'], [18, 'mltSweepW', 'o'], [28, 'ready', 'sine']],
    vel: [[0, 0], [2, 220], [7, 0]],
    hits: [{ f: 6, n: 5, box: [10, -110, 140, 110], dmg: 38, stun: 26, bstun: 12, kb: [160, 0], akb: [140, -200], stop: 6, h: 'low', fx: 'mltGravel', sfx: 'mltGravel' }],
    // pega o rival antes de ele cair do KD e o assenta no chão, de pé (a sequência segue com ele no chão)
    script(M, F, O, f) { if (f >= 7 && mltCanHold(F, O)) mltHoldGround(F, 0, 'hitLow'); },
    ev: [[6, 'mltSweepFx']],
    cancel: ['S', 'X'], cw: [6, 21],
  },
  KU2: {
    name: 'Joelho no Alto', s: 5, a: 5, r: 16, landEnds: true, landLag: 6,
    anim: [[0, 'mltFloatKnee'], [2, { p: 'mltRise', gh: 0.3 }, 'o'], [5, { p: 'mltKneeHigh', gh: 0.6 }, 'snap'], [10, 'mltKneeHigh'], [16, 'mltApex', 'o'], [26, 'mltFall', 'sine']],
    script(M, F, O, f) { if (f === 3) mltLeap(F, O, -900, 300); },
    hits: [{ f: 5, n: 5, seg: MLT_LEG_HIP, pad: 26, dmg: 40, stun: 24, bstun: 11, kb: [60, -680], akb: [60, -620], stop: 6, h: 'mid', fx: 'mltStoneHit', sfx: 'mltStone' }],
    ev: [[5, 'mltFloatFx']],
    cancel: ['S', 'X'], cw: [5, 20],
  },
  KB2: {
    name: 'Volta de Rocha', s: 7, a: 4, r: 18,
    anim: [[0, 'mltBuck'], [3, { p: 'mltBuckW', gh: 0.2 }, 'o'], [7, { p: 'mltBuck2', gh: 0.6 }, 'snap'], [11, 'mltBuck2'], [18, 'mltBuckW', 'o'], [29, 'ready', 'sine']],
    hits: [{ f: 7, n: 4, box: [10, -200, 190, 200], dmg: 44, stun: 22, bstun: 13, kb: [0, 0], pullTo: 80, stop: 6, h: 'mid', fx: 'mltPull', sfx: 'mltPull' }],
    ev: [[3, 'mltCrustFx'], [7, 'mltPullFx']],
    cancel: ['S', 'X'], cw: [7, 22],
  },

  // ---------- combos fluidos de leve ----------
  // avalanche que anda: palmas avançando com seixos rolando à frente; a última ergue a laje em pé e o rival vai com ela
  LCF: {
    name: 'Avalanche que Anda', s: 3, a: 31, r: 22, multi: true,
    anim: [
      [0, 'ready'], [2, { p: 'mltRollA', gh: 0.3 }, 'o'], [3, { p: 'mltRollA', gh: 0.7 }, 'snap'], [8, 'mltRollB', 'o'], [11, { p: 'mltRollB', gh: 0.7 }, 'snap'], [16, 'mltRollA', 'o'],
      [19, { p: 'mltRollA', gh: 0.7 }, 'snap'], [24, { p: 'mltSlabW', gh: 0.4 }, 'o'], [30, { p: 'mltShoveTwo', gh: 1 }, 'snap'], [36, 'mltShoveTwo'], [46, 'mltSlabEnd', 'o'], [56, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 2, seg: MLT_PALM, pad: 22, dmg: 22, stun: 24, bstun: 8, kb: [60, 0], stop: 4, h: 'mid', fx: 'mltPebble', sfx: 'mltPalm' },
      { f: 11, n: 2, seg: MLT_BACKPALM, pad: 22, dmg: 22, stun: 24, bstun: 8, kb: [60, 0], stop: 4, h: 'mid', fx: 'mltPebble', sfx: 'mltPalm' },
      { f: 19, n: 2, seg: MLT_PALM, pad: 22, dmg: 24, stun: 24, bstun: 8, kb: [60, 0], stop: 4, h: 'mid', fx: 'mltGravel', sfx: 'mltGravel' },
      { f: 30, n: 4, box: [24, -190, 110, 190], dmg: 52, stun: 32, bstun: 16, kb: [920, -160], akb: [880, -260], wb: true, stop: 10, h: 'mid', fx: 'mltCrush', sfx: 'mltSlabHit', big: 2 },
    ],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) mltChase(F, O, 80, 500);
      if (!mltCanHold(F, O)) return;
      // a cada palma ele avança um passo e o rival vai junto, sempre a 84
      if (f >= 4 && f <= 29) { F.vx = F.face * (f % 8 < 4 ? 260 : 60); mltPin(M, F, O, f, 4, 29, 'hitMid', 84); }
    },
    ev: [[3, 'mltRollFx'], [11, 'mltRollFx'], [19, 'mltRollFx'], [24, 'mltStandSlabFx'], [30, 'mltShoveFx']],
    cancel: ['X'], cw: [34, 52],
  },
  // afundar o chão: três palmas de cima para baixo (PESADO) e o rival afunda até os joelhos; a última o arranca
  LCD: {
    name: 'Afundar o Chão', s: 3, a: 33, r: 22, multi: true,
    anim: [
      [0, 'ready'], [2, { p: 'mltSinkW', gh: 0.3 }, 'o'], [3, { p: 'mltSink', gh: 0.7, sq: 0.94 }, 'snap'], [8, { p: 'mltSinkW', sq: 1 }, 'o'], [11, { p: 'mltSink', gh: 0.7, sq: 0.94 }, 'snap'],
      [16, { p: 'mltSinkW', sq: 1 }, 'o'], [19, { p: 'mltSink', gh: 0.8, sq: 0.92 }, 'snap'], [26, { p: 'mltLiftW', sq: 1, gh: 0.3 }, 'o'], [32, { p: 'mltTearUp', gh: 1 }, 'snap'], [38, 'mltTearUp'], [46, 'mltLiftTop', 'o'], [55, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 2, box: [20, -170, 120, 170], dmg: 22, stun: 26, bstun: 8, kb: [20, 0], stop: 5, h: 'high', fx: 'mltCrush', sfx: 'mltWeight', mlt: MLT_PESADO },
      { f: 11, n: 2, box: [20, -170, 120, 170], dmg: 22, stun: 26, bstun: 8, kb: [20, 0], stop: 5, h: 'high', fx: 'mltCrush', sfx: 'mltWeight' },
      { f: 19, n: 2, box: [20, -170, 120, 170], dmg: 24, stun: 28, bstun: 8, kb: [20, 0], stop: 6, h: 'high', fx: 'mltCrush', sfx: 'mltQuake' },
      { f: 32, n: 4, box: [10, -190, 140, 190], dmg: 52, stun: 34, bstun: 16, kb: [160, -820], akb: [160, -820], gb: true, stop: 10, h: 'mid', fx: 'mltRise', sfx: 'mltRip', big: 2 },
    ],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) mltChase(F, O, 84, 420);
      if (!mltCanHold(F, O)) return;
      // no chão, travado a 86 (quem vem do ar é trazido para o chão): o chão cede embaixo dele
      if (f >= 4 && f <= 31) { F.vx = 0; mltHoldGround(F, 86, f >= 12 ? 'mltSunk' : 'mltCrushed'); }
    },
    ev: [[3, 'mltSinkPalmFx', { n: 1 }], [11, 'mltSinkPalmFx', { n: 2 }], [19, 'mltSinkPalmFx', { n: 3 }], [32, 'mltTearFx']],
    cancel: ['X'], cw: [36, 52],
  },
  // pena e chumbo: ergue o rival sem peso, sobe flutuando ao lado dele e vira o peso — a QUEDA fecha o combo
  LCU: {
    name: 'Pena e Chumbo', s: 3, a: 33, r: 22, multi: true, landEnds: true, landLag: 10,
    anim: [
      [0, 'ready'], [2, { p: 'mltUpW', gh: 0.3 }, 'o'], [3, { p: 'mltUp', gh: 0.8 }, 'snap'], [8, { p: 'mltHover', gh: 0.4 }, 'o'], [14, { p: 'mltHoverPalm', gh: 0.7 }, 'snap'],
      [18, 'mltHover', 'o'], [22, { p: 'mltHoverPalm', gh: 0.7 }, 'snap'], [26, { p: 'mltFlipW', gh: 0.5 }, 'o'], [32, { p: 'mltFlip', gh: 1 }, 'snap'], [40, 'mltFlip'], [55, 'mltFall', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: MLT_PALM, pad: 24, dmg: 24, stun: 30, bstun: 8, kb: [20, -760], akb: [20, -700], stop: 5, h: 'mid', fx: 'mltFeather', sfx: 'mltLight', mlt: MLT_LEVE },
      { f: 14, n: 2, box: [10, -170, 130, 170], dmg: 22, stun: 30, kb: [20, -200], akb: [20, -200], stop: 4, h: 'mid', fx: 'mltPebble', sfx: 'mltPalm' },
      { f: 22, n: 2, box: [10, -170, 130, 170], dmg: 22, stun: 30, kb: [20, -200], akb: [20, -200], stop: 4, h: 'mid', fx: 'mltPebble', sfx: 'mltPalm' },
      { f: 32, n: 4, box: [0, -190, 150, 230], dmg: 54, stun: 34, bstun: 16, kb: [100, 1400], akb: [100, 1600], gb: true, stop: 12, h: 'high', fx: 'mltCrush', sfx: 'mltWeight', big: 2, mlt: MLT_PESADO },
    ],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) mltChase(F, O, 80, 420);
      if (!mltCanHold(F, O)) return;
      // sobe ao lado dele, flutuando (sem peso: o caminho é desenhado), e o segura a 76, um palmo acima
      if (f >= 5 && f <= 31) {
        mltVert(F, f, 5, 20, -170, 'o', 'u');
        if (f > 20) mltGoTo(F, F.x, -170);
        mltHoldRel(F, 76, -40, f < 9 ? 0.4 : 0.8, 'mltFloat');
      }
    },
    ev: [[3, 'mltLiftFx'], [6, 'mltFloatFx'], [14, 'mltPalmRing'], [22, 'mltPalmRing'], [26, 'mltFlipCall'], [32, 'mltFlipFx']],
    cancel: ['X'], cw: [36, 52],
  },
  // o baixo de lado: o baixo do rival vira para trás do monge — ele cai de lado por cima dele e a palma o devolve
  LCB: {
    name: 'O Baixo de Lado', s: 3, a: 31, r: 22, multi: true,
    anim: [
      [0, 'ready'], [2, { p: 'mltPalmW', gh: 0.3 }, 'o'], [3, { p: 'mltPalm', gh: 0.7 }, 'snap'], [8, { p: 'mltGuideUp', gh: 0.5 }, 'o'], [14, { p: 'mltGuideOver', gh: 0.7 }, 'snap'],
      [22, { p: 'mltGuideOver', turn: 0.6, gh: 0.5 }, 'io'], [26, { p: 'mltPalmW', turn: 1, gh: 0.3 }, 'o'], [30, { p: 'mltMill', turn: 1, gh: 1 }, 'snap'], [36, { p: 'mltMill', turn: 1 }], [46, { p: 'mltMillEnd', turn: 1 }, 'o'], [53, { p: 'ready', turn: 1 }, 'sine'],
    ],
    hits: [
      { f: 3, n: 2, seg: MLT_PALM, pad: 22, dmg: 24, stun: 30, bstun: 8, kb: [30, 0], stop: 4, h: 'mid', fx: 'mltPebble', sfx: 'mltPalm' },
      { f: 14, n: 2, box: [-60, -330, 140, 210], dmg: 22, stun: 30, kb: [0, -100], akb: [0, -100], stop: 4, h: 'mid', fx: 'mltFeather', sfx: 'mltLight' },
      { f: 21, n: 2, box: [-180, -260, 170, 240], dmg: 24, stun: 30, kb: [0, -100], akb: [0, -100], stop: 4, h: 'mid', fx: 'mltPebble', sfx: 'mltPalm' },
      { f: 30, n: 4, box: [-200, -200, 200, 200], dmg: 52, stun: 32, bstun: 16, kb: [880, -240], akb: [860, -300], wb: true, stop: 10, h: 'mid', fx: 'mltMill', sfx: 'mltMill', big: 2 },
    ],
    noPush: [4, 30],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) mltChase(F, O, 80, 420);
      if (!mltCanHold(F, O)) return;
      // o arco por cima dele: de um lado para o outro, 230 de altura
      if (f >= 5 && f <= 24) { F.vx = 0; mltArcOver(F, O, f, 5, 24, 230, 'airHit'); }
      if (f >= 25 && f <= 29) mltHoldStay(F, -20, 'airHit');
    },
    ev: [[3, 'mltPebbleFx'], [8, 'mltSideDownFx'], [14, 'mltLiftFx'], [30, 'mltMillFx']],
    cancel: ['X'], cw: [34, 50],
  },

  // ---------- combos fluidos de chute ----------
  // cinco pedras: cinco solas, cada uma com uma pedra; a última vira laje e voa com o rival
  KC: {
    name: 'Cinco Pedras', s: 3, a: 35, r: 22, multi: true,
    anim: [
      [0, 'ready'], [2, { p: 'mltKickW', gh: 0.2 }, 'o'], [3, { p: 'mltKickA', gh: 0.6 }, 'snap'], [7, 'mltKickW', 'o'], [10, { p: 'mltKickB', gh: 0.6 }, 'snap'], [14, 'mltKickW', 'o'],
      [17, { p: 'mltKickA', gh: 0.6 }, 'snap'], [21, 'mltKickW', 'o'], [24, { p: 'mltKickB', gh: 0.6 }, 'snap'], [29, { p: 'mltCrackW', gh: 0.3 }, 'o'], [34, { p: 'mltKickBig', gh: 1 }, 'snap'], [40, 'mltKickBig'], [49, 'mltShinEnd', 'o'], [57, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 2, seg: MLT_LEG_HIP, pad: 22, dmg: 22, stun: 22, bstun: 8, kb: [30, 0], stop: 4, h: 'mid', fx: 'mltStoneHit', sfx: 'mltStone' },
      { f: 10, n: 2, seg: MLT_HEEL_HIP, pad: 22, dmg: 22, stun: 22, bstun: 8, kb: [30, 0], stop: 4, h: 'mid', fx: 'mltStoneHit', sfx: 'mltStone' },
      { f: 17, n: 2, seg: MLT_LEG_HIP, pad: 22, dmg: 24, stun: 22, bstun: 8, kb: [30, 0], stop: 4, h: 'mid', fx: 'mltStoneHit', sfx: 'mltStone' },
      { f: 24, n: 2, seg: MLT_HEEL_HIP, pad: 22, dmg: 24, stun: 24, bstun: 8, kb: [30, 0], stop: 4, h: 'mid', fx: 'mltStoneHit', sfx: 'mltStone' },
      { f: 34, n: 4, seg: MLT_LEG_HIP, pad: 30, dmg: 44, stun: 32, bstun: 16, kb: [780, -300], akb: [760, -340], stop: 10, h: 'mid', fx: 'mltCrush', sfx: 'mltSlabHit', big: 2 },
    ],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) mltChase(F, O, 84, 420);
      if (!mltCanHold(F, O)) return;
      if (f >= 4 && f <= 33) { F.vx = 0; mltPin(M, F, O, f, 4, 33, 'hitMid', 88); }
    },
    ev: [[3, 'mltSolePebble', { n: 1 }], [10, 'mltSolePebble', { n: 2 }], [17, 'mltSolePebble', { n: 3 }], [24, 'mltSolePebble', { n: 4 }], [34, 'mltKickSlabFx']],
    cancel: ['X'], cw: [38, 54],
  },
  // surfar a laje: monta numa laje que desliza rente ao chão e chuta sem descer dela até a parede
  KCF: {
    name: 'Surfar a Laje', s: 3, a: 33, r: 24, multi: true,
    anim: [
      [0, 'ready'], [2, { p: 'mltKickW', gh: 0.2 }, 'o'], [3, { p: 'mltKickA', gh: 0.6 }, 'snap'], [7, { p: 'mltSurf', gh: 0.6 }, 'o'], [11, { p: 'mltSurfKick', gh: 0.8 }, 'snap'], [15, 'mltSurf', 'o'],
      [19, { p: 'mltSurfKick', gh: 0.8 }, 'snap'], [24, { p: 'mltSurf', gh: 0.5 }, 'o'], [30, { p: 'mltKickBig', gh: 1 }, 'snap'], [36, 'mltKickBig'], [47, 'mltShinEnd', 'o'], [57, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 2, seg: MLT_LEG_HIP, pad: 22, dmg: 24, stun: 26, bstun: 8, kb: [40, 0], stop: 4, h: 'mid', fx: 'mltStoneHit', sfx: 'mltStone' },
      { f: 11, n: 2, seg: MLT_LEG_HIP, pad: 24, dmg: 24, stun: 26, bstun: 8, kb: [40, 0], stop: 4, h: 'mid', fx: 'mltStoneHit', sfx: 'mltStone' },
      { f: 19, n: 2, seg: MLT_LEG_HIP, pad: 24, dmg: 26, stun: 26, bstun: 8, kb: [40, 0], stop: 4, h: 'mid', fx: 'mltStoneHit', sfx: 'mltStone' },
      { f: 30, n: 4, seg: MLT_LEG_HIP, pad: 30, dmg: 60, stun: 32, bstun: 16, kb: [1000, -300], akb: [980, -320], wb: true, stop: 10, h: 'mid', fx: 'mltCrush', sfx: 'mltSlabHit', big: 2 },
    ],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) mltChase(F, O, 84, 420);
      if (!mltCanHold(F, O)) { if (f >= 6 && f <= 29 && F.y < -1) mltGoTo(F, F.x, 0); return; }
      // de pé na laje, um palmo acima do chão, deslizando; o rival vai à frente, a 92
      if (f >= 6 && f <= 29) {
        const lim = mltLim() - 140, x = clamp(F.x + F.face * 520 * DT, -lim, lim);
        mltGoTo(F, x, -18);
        mltHoldRel(F, 92, 12, 0.8, 'hitMid');
      }
      if (f === 30 && F.y < -1) mltGoTo(F, F.x, 0);
    },
    ev: [[6, 'mltSurfFx'], [11, 'mltSolePebble', { n: 1 }], [19, 'mltSolePebble', { n: 2 }], [30, 'mltSurfEnd']],
    cancel: ['X'], cw: [34, 50],
  },
  // rachar a base: duas rasteiras e o pisão racham o chão; o rival fica PESADO; o machado o crava
  KCD: {
    name: 'Rachar a Base', s: 3, a: 35, r: 22, multi: true,
    anim: [
      [0, 'ready'], [2, { p: 'mltSweepW', gh: 0.2 }, 'o'], [3, { p: 'mltSweep', gh: 0.6 }, 'snap'], [8, 'mltSweepW', 'o'], [12, { p: 'mltHookLow', gh: 0.6 }, 'snap'], [17, 'mltSweepW', 'o'],
      [19, { p: 'mltCrackW', gh: 0.3 }, 'o'], [21, { p: 'mltCrack', gh: 0.8, sq: 0.9 }, 'snap'], [26, { p: 'mltAxeUp', gh: 0.5, sq: 1 }, 'o'], [32, { p: 'mltAxeDown', gh: 1 }, 'snap'], [38, 'mltAxeDown'], [47, 'mltSweepW', 'o'], [57, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: MLT_LEG, pad: 24, dmg: 26, stun: 28, bstun: 8, kb: [30, 0], stop: 4, h: 'low', fx: 'mltGravel', sfx: 'mltGravel', mlt: MLT_PESADO },
      { f: 12, n: 3, box: [10, -110, 140, 110], dmg: 26, stun: 28, bstun: 8, kb: [30, 0], stop: 4, h: 'low', fx: 'mltGravel', sfx: 'mltGravel' },
      { f: 21, n: 3, box: [-20, -120, 180, 120], dmg: 28, stun: 30, bstun: 8, kb: [30, 0], stop: 6, h: 'low', fx: 'mltCrush', sfx: 'mltQuake' },
      { f: 32, n: 4, box: [10, -170, 150, 170], dmg: 60, stun: 34, bstun: 16, kb: [120, -360], akb: [120, 900], gb: true, stop: 10, h: 'high', fx: 'mltCrush', sfx: 'mltWeight', big: 2 },
    ],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) mltChase(F, O, 84, 420);
      if (!mltCanHold(F, O)) return;
      // as rasteiras pedem o rival no chão: quem vem do ar (KD › KD2) é trazido para baixo
      if (f >= 4 && f <= 31) { F.vx = 0; mltHoldGround(F, 88, 'mltCrushed'); }
    },
    ev: [[3, 'mltSweepFx'], [12, 'mltSweepFx'], [21, 'mltCrackFx'], [32, 'mltAxeFx']],
    cancel: ['X'], cw: [36, 52],
  },
  // escada de lajes: chuta para cima e lajes pequenas viram degraus; ele sobe neles e desce num machado
  KCU: {
    name: 'Escada de Lajes', s: 3, a: 35, r: 22, multi: true, landEnds: true, landLag: 10,
    anim: [
      [0, 'ready'], [2, { p: 'mltFloatKneeW', gh: 0.2 }, 'o'], [3, { p: 'mltFloatKnee', gh: 0.7 }, 'snap'], [8, { p: 'mltStair', gh: 0.4 }, 'o'], [12, { p: 'mltAirKnee', gh: 0.7 }, 'snap'],
      [16, 'mltStair', 'o'], [20, { p: 'mltKneeHigh', gh: 0.7 }, 'snap'], [26, { p: 'mltAirAxeW', gh: 0.6 }, 'o'], [32, { p: 'mltAirAxe', gh: 1 }, 'snap'], [38, 'mltAirAxe'], [57, 'mltFall', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: MLT_LEG_HIP, pad: 24, dmg: 24, stun: 30, bstun: 8, kb: [20, -700], akb: [20, -640], stop: 5, h: 'mid', fx: 'mltStoneHit', sfx: 'mltStone' },
      { f: 12, n: 2, box: [10, -200, 130, 200], dmg: 24, stun: 30, kb: [20, -200], akb: [20, -200], stop: 4, h: 'mid', fx: 'mltStoneHit', sfx: 'mltStone' },
      { f: 20, n: 2, box: [10, -220, 130, 220], dmg: 26, stun: 30, kb: [20, -200], akb: [20, -200], stop: 4, h: 'mid', fx: 'mltStoneHit', sfx: 'mltStone' },
      { f: 32, n: 4, box: [0, -180, 160, 250], dmg: 64, stun: 34, bstun: 16, kb: [120, 1200], akb: [120, 1300], gb: true, stop: 10, h: 'high', fx: 'mltCrush', sfx: 'mltSlabHit', big: 2 },
    ],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) mltChase(F, O, 80, 420);
      if (!mltCanHold(F, O)) return;
      // três degraus: 80, 170 e 250 de altura; o rival vai um palmo à frente e acima
      if (f >= 5 && f <= 31) {
        mltVert(F, f, 5, 10, -80, 'o', 'a', 14);
        mltVert(F, f, 13, 18, -170, 'o', 'b', 14);
        mltVert(F, f, 21, 26, -250, 'o', 'c', 10);
        if ((f > 10 && f < 13) || (f > 18 && f < 21) || f > 26) mltGoTo(F, F.x, F.y);
        mltHoldRel(F, 80, -50, f < 8 ? 0.4 : 0.8, 'airHit');
      }
    },
    ev: [[5, 'mltStairFx', { n: 1 }], [13, 'mltStairFx', { n: 2 }], [21, 'mltStairFx', { n: 3 }], [32, 'mltAxeFx']],
    cancel: ['X'], cw: [36, 52],
  },
  // pêndulo: o rival pende de um fio de gravidade preso à palma erguida, passa por cima dele, volta, e o coice saltado
  // (que atira uma laje da sola) o solta do outro lado
  KCB: {
    name: 'Pêndulo', s: 3, a: 33, r: 22, multi: true, landEnds: true, landLag: 8,
    anim: [
      [0, 'ready'], [2, { p: 'mltKickW', gh: 0.2 }, 'o'], [3, { p: 'mltKickA', gh: 0.6 }, 'snap'], [7, { p: 'mltPendHold', gh: 0.6 }, 'o'], [20, { p: 'mltPendHold', hF: [-10, -62], gh: 0.6 }, 'io'],
      [26, { p: 'mltPendHold', hF: [-20, -58], turn: 0.6 }, 'o'], [30, { p: 'mltCrackW', turn: 1, gh: 0.4 }, 'o'], [32, { p: 'mltPendKick', turn: 1, gh: 1 }, 'snap'], [38, { p: 'mltPendKick', turn: 1 }], [46, { p: 'mltApex', turn: 1 }, 'o'], [55, { p: 'mltFall', turn: 1 }, 'sine'],
    ],
    hits: [
      { f: 3, n: 2, seg: MLT_LEG_HIP, pad: 22, dmg: 24, stun: 30, bstun: 8, kb: [30, 0], stop: 4, h: 'mid', fx: 'mltStoneHit', sfx: 'mltStone' },
      { f: 16, n: 4, box: [-100, -440, 200, 280], dmg: 24, stun: 30, kb: [0, -100], akb: [0, -100], stop: 4, h: 'mid', fx: 'mltFeather', sfx: 'mltLight' },
      { f: 24, n: 2, box: [-260, -440, 210, 280], dmg: 22, stun: 30, kb: [0, -100], akb: [0, -100], stop: 4, h: 'mid', fx: 'mltPebble', sfx: 'mltPalm' },
      { f: 32, n: 4, box: [30, -440, 220, 300], dmg: 60, stun: 32, bstun: 16, kb: [900, -200], akb: [900, -260], wb: true, stop: 10, h: 'mid', fx: 'mltCrush', sfx: 'mltSlabHit', big: 2 },
    ],
    noPush: [4, 32],
    impulse: [[30, -760, 0]],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) mltChase(F, O, 84, 420);
      if (f < 30) F.vx = 0;
      if (!mltCanHold(F, O)) return;
      mltPendAt(F, O, f, [[6, 55], [13, 38], [22, -48], [27, -34], [31, -40]], MLT_PEND_L, 'mltHang');
      // vira para ele antes do coice (o rival já está do outro lado)
      if (f === 30) F.face = -F.mltPs;
    },
    ev: [[6, 'mltPendFx'], [32, 'mltPendKickFx']],
    cancel: ['X'], cw: [36, 52],
  },
});

// ---------- cadastro ----------
// o kit inteiro está pronto: só agora o feiticeiro entra no elenco compilado (buildRoster)
CHAR_DEFS.monolito = MLT_DEF;
