// Yǒng — sequências de leve e de chute (etapa 2 e combo fluido de cada direção). Cada combo fluido é uma MANOBRA DO
// EXÉRCITO DE BARRO; quatro usam as peças de verdade (a física do MoveGo decide onde elas caem; o acerto é da cápsula):
// Leve: parado Três Fileiras (yong-plus.js); → Vanguarda (o braço vai por cima do rival, ele avança de toco e chama: o
// braço volta pelas costas do rival; a ombrada arremessa · parede); ↓ Cova Rasa (dois socos baixos, a cabeçada e o
// pisão que racha o chão · quique); ↑ Morteiro no Toco (o gancho ergue, o braço de trás sobe reto, ele segura o rival no
// ar com o toco e o braço cai em cima · quique); ← Cordão de Seda (o braço vai por cima do rival e o cordão puxa o Yǒng
// para o outro lado; a ombrada de lá manda o rival embora).
// Chute: parado Tambores de Guerra (quatro chutes no ritmo do zhangu e o giratório); → Carga do Carro (chutes como rodas e
// o voador · parede); ↓ Rasteira do Fosso (duas rasteiras e o machado · quique); ↑ Escada de Cerco (o joelho e os chutes
// subindo, o pisão que crava · quique); ← Cabeça e Salto (a cabeça rola no pé do rival, ele salta por cima e o coice do
// outro lado o manda embora; a cabeça volta).
'use strict';

// tipos de voo das peças dos combos (o que elas fazem quando acertam: yong.js, YNG_KINDS)
const YNG_K_LCF_OUT = 10, YNG_K_LCF_RET = 11, YNG_K_LCU_UP = 12, YNG_K_LCB_OUT = 13, YNG_K_KCB_ROLL = 14;
Object.assign(YNG_KINDS, {
  // o braço que passa por cima do rival e cai atrás dele (não acerta na ida; pesado, cai rápido)
  [YNG_K_LCF_OUT]: { dmg: 0, grav: 3 },
  [YNG_K_LCB_OUT]: { dmg: 0, grav: 2 },
  // a volta pelas costas na Vanguarda: o combo segura o rival (sem puxão), não se defende
  [YNG_K_LCF_RET]: { dmg: 26, flat: true, back: true, hit: { stun: 40, bstun: 16, kb: [40, 0], akb: [40, -200], stop: 5, h: 'mid', fx: 'yngCall', sfx: 'yngCord', chip: 3 } },
  // o morteiro que sobe reto e cai em cima do rival seguro no toco: só acerta descendo; crava
  [YNG_K_LCU_UP]: { dmg: 50, flat: true, grav: 2.5, down: true, hit: { stun: 36, bstun: 16, kb: [60, 900], akb: [60, 1000], gb: true, stop: 10, h: 'high', fx: 'yngShatter', sfx: 'yngMortar', big: 2, chip: 6 } },
  // a cabeça que rola no pé do rival e passa: ele tropeça
  [YNG_K_KCB_ROLL]: { dmg: 24, flat: true, pass: true, hit: { stun: 36, bstun: 14, kb: [20, 0], akb: [20, -240], stop: 5, h: 'low', fx: 'yngRoll', sfx: 'yngHeadRoll' } },
});

// as peças soltas do combo voltam mansas (sem dano)
function yngComboHome(M, F) {
  for (let pc = 0; pc < YNG_PCS; pc++) if (F.yngS && (F.yngS[pc] === YNG_FLY || F.yngS[pc] === YNG_GROUND)) yngGoHome(M, F, pc, 'combo');
}
// a peça deste golpe já acertou com o tipo `kind`
const yngStruck = (F, kind) => F.yngStrikeK === kind && F.yngStrikeAt >= F.mvAt;
// lança a peça do combo; com ela no ar, o acerto de reserva `idx` (o mesmo golpe sem a peça) fica desligado
function yngComboThrow(M, F, pref, vx, vy, w, kind, idx) {
  const pc = yngThrowAny(M, F, pref, vx, vy, w, kind);
  if (pc >= 0 && idx >= 0) F.hitMask |= 1 << idx;
  if (pc >= 0) emit(M, 'mvfx', F, { name: 'yngThrowFx', o: { pc }, mv: F.mv });
  return pc;
}
// salta por cima do rival num arco (o cordão puxa): de f0 a f1, até `gap` do outro lado; na chegada vira para ele
function yngVault(M, F, O, f, f0, f1, gap, peak) {
  if (f < f0 || f > f1) return;
  if (f === f0 || F.yngVf !== f - 1) {
    F.yngVx0 = F.x;
    const Q = yngFoe(O);
    F.yngVtx = clamp(Q.x + yngSide(Q.x - F.x, F.face) * gap, -yngLim(), yngLim());
    emit(M, 'mvfx', F, { name: 'yngVaultFx', o: { x0: F.x, x1: F.yngVtx }, mv: F.mv });
  }
  F.yngVf = f;
  const u = (f - f0 + 1) / (f1 - f0 + 1);
  yngGoTo(F, lerp(F.yngVx0, F.yngVtx, Ease.sine(u)), -peak * 4 * u * (1 - u));
  if (f === f1) F.face = yngSide(yngFoe(O).x - F.x, -F.face);
}

Object.assign(YNG_DEF.poses, yngPoses({
  // ---------- etapas 2 ----------
  yngStep2: { hip: [32, -64], ln: 28, hd: -12, hF: [-28, 10], hB: [64, -10], fF: [78, 0], fB: [-36, -8] },
  yngLow2: { hip: [18, -42], ln: 44, hd: -16, hF: [-16, 30], hB: [52, 42], fF: [66, 0], fB: [-46, 0] },
  yngUpper2: { hip: [0, -92], ln: -12, hd: -18, hF: [40, -50], hB: [-24, -6], fF: [22, -40], fB: [-14, -20], glow: 1 },
  yngBack2: { hip: [14, -70], ln: 20, hd: -10, hF: [-20, 10], hB: [58, -16], fF: [52, 0], fB: [-36, -4] },
  yngKick2: { hip: [10, -84], ln: -18, hd: 2, hF: [26, -16], hB: [-34, 4], fF: [-18, 0], fB: [86, -60] },
  yngKneeRun: { hip: [26, -84], ln: 10, hd: -8, hF: [30, -20], hB: [-30, 4], fF: [50, -50], fB: [-30, 0] },
  yngSweep2: { hip: [10, -40], ln: 34, hd: -10, hF: [30, 30], hB: [-28, 16], fF: [-28, 0], fB: [96, -10] },
  yngMule2: { hip: [6, -86], ln: 30, hd: 12, hF: [14, 12], hB: [-14, 18], fF: [24, 0], fB: [-100, -78] },
  // ---------- combos ----------
  // o lance por cima: o braço da frente vai atrás da cabeça e sai por cima do rival
  yngLobW: { hip: [-10, -80], ln: -10, hd: 2, hF: [-20, -30], hB: [20, 10], fF: [36, 0], fB: [-46, 0], glow: 0.4 },
  yngLob: { hip: [10, -84], ln: 4, hd: -14, hF: [34, -58], hB: [-20, 16], fF: [44, 0], fB: [-36, -4], glow: 1 },
  // o salto por cima, puxado pelo cordão
  yngVaultUp: { hip: [0, -92], ln: 30, hd: 10, hF: [30, -30], hB: [-20, -40], fF: [10, -46], fB: [-20, -36] },
  yngVaultKnee: { hip: [0, -90], ln: 20, hd: 4, hF: [24, -34], hB: [-26, -30], fF: [40, -50], fB: [-16, -30] },
  yngHeelDrop: { hip: [0, -90], ln: -14, hd: 8, hF: [20, -40], hB: [-26, -30], fF: [60, -20], fB: [-10, -40] },
  yngLandElbow: { hip: [10, -60], ln: 30, hd: -6, hF: [20, 10], hB: [40, 30], fF: [40, 0], fB: [-40, 0] },
  yngLowKick: { hip: [-4, -60], ln: 10, hd: -6, hF: [30, 8], hB: [-26, 10], fF: [84, -8], fB: [-34, 0] },
  // cova rasa: o pulo curto e o pisão que racha o chão
  yngStompJump: { hip: [0, -96], ln: 4, hd: -6, hF: [30, -20], hB: [-28, -12], fF: [30, -50], fB: [-20, -10] },
  yngStompDown: { hip: [8, -70], ln: 16, hd: 10, hF: [36, -4], hB: [-30, -10], fF: [44, 0], fB: [-34, -20], glow: 1 },
  // tambores de guerra: os chutes alternados no ritmo do zhangu e o giratório
  yngDrumA: { hip: [8, -84], ln: -14, hd: 0, hF: [30, -16], hB: [-34, 0], fF: [80, -50], fB: [-26, 0] },
  yngDrumB: { hip: [8, -84], ln: -14, hd: 0, hF: [-20, -6], hB: [30, -16], fF: [-26, 0], fB: [80, -50] },
  yngSpinW: { hip: [-4, -82], ln: 6, hd: -4, hF: [30, -20], hB: [-30, -10], fF: [24, -20], fB: [-30, 0] },
  yngRoundhouse: { hip: [4, -86], ln: -20, hd: 4, hF: [20, -20], hB: [-40, -10], fF: [94, -56], fB: [-24, 0], glow: 0.8 },
  // carga do carro: o voador de duas pernas
  yngChariotW: { hip: [-8, -64], ln: 20, hd: -8, hF: [30, 10], hB: [-30, 10], fF: [30, 0], fB: [-46, 0] },
  yngChariotKick: { hip: [0, -96], ln: -30, hd: 6, hF: [10, -20], hB: [-30, -30], fF: [86, -30], fB: [70, -40], glow: 1 },
  // rasteira do fosso: o machado de calcanhar
  yngAxeUp: { hip: [-4, -88], ln: -10, hd: 4, hF: [30, -10], hB: [-30, -6], fF: [30, -120], fB: [-24, 0] },
  yngAxeDown: { hip: [10, -74], ln: 20, hd: 8, hF: [36, -4], hB: [-30, -10], fF: [70, -10], fB: [-30, 0], glow: 1 },
  // escada de cerco: os chutes subindo
  yngRiseKickW: { hip: [0, -90], ln: 10, hd: -6, hF: [26, -20], hB: [-26, -10], fF: [10, -44], fB: [-14, -30] },
  yngRiseKickA: { hip: [0, -92], ln: -24, hd: -10, hF: [16, -16], hB: [-30, 10], fF: [70, -74], fB: [-10, -20] },
  yngRiseKickB: { hip: [0, -92], ln: -24, hd: -10, hF: [-20, -20], hB: [26, 10], fF: [-10, -20], fB: [70, -74] },
}));

const YNG_BOX = [0, -170, 170, 170];
const YNG_BOX_LOW = [0, -80, 180, 80];
const YNG_BOX_FIN = [-10, -190, 210, 190];

Object.assign(MOVES.yong, {
  // ================= leve → =================
  LF2: {
    name: 'Segundo Passo', s: 6, a: 3, r: 15,
    anim: [[0, 'yngStep'], [2, { p: 'yngStepW', hB: [20, -10], gh: 0.3 }, 'o'], [6, { p: 'yngStep2', gh: 0.7 }, 'snap'], [9, { p: 'yngStep2', gh: 0.3 }], [16, { p: 'yngStepEnd', gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 640], [7, 240], [10, 0]],
    hits: [{ f: 6, n: 3, seg: YNG_ARM_B, pad: 20, dmg: 30, stun: 21, bstun: 11, kb: [200, 0], stop: 5, h: 'mid', fx: 'yngClay', sfx: 'yngCeramic' }],
    ev: [[2, 'yngMarchFx'], [6, 'yngPunchFx']],
  },
  // vanguarda: o braço vai por cima e cai atrás do rival; dois socos de toco avançando; o Chamado traz o braço pelas
  // costas dele; a ombrada final arremessa (parede)
  LCF: {
    name: 'Vanguarda', s: 3, a: 43, r: 22, multi: true,
    anim: [
      [0, 'yngStep2'], [1, { p: 'yngJabW', gh: 0.2 }, 'o'], [3, { p: 'yngJab', gh: 0.6 }, 'snap'], [5, { p: 'yngLobW', gh: 0.3 }, 'o'], [7, { p: 'yngLob', gh: 0.9 }, 'snap'],
      [11, { p: 'yngJabW', gh: 0.2 }, 'o'], [14, { p: 'yngJab', gh: 0.6 }, 'snap'], [18, { p: 'yngJabW', gh: 0.2 }, 'o'], [22, { p: 'yngJab', gh: 0.6 }, 'snap'],
      [27, { p: 'yngCallW', gh: 0.3 }, 'o'], [30, { p: 'yngCallStomp', gh: 0.6 }, 'snap'], [34, 'yngCallHaul', 'o'], [38, { p: 'yngShoulderW', gh: 0.3 }, 'o'],
      [42, { p: 'yngShoulder', gh: 1 }, 'snap'], [48, 'yngShoulder'], [56, { p: 'yngShoulderEnd', gh: 0 }, 'o'], [68, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 260], [28, 220], [30, 0], [40, 0], [42, 520], [46, 0]],
    hits: [
      { f: 3, n: 3, arm: 1, box: YNG_BOX, dmg: 20, stun: 30, bstun: 10, kb: [40, 0], stop: 4, h: 'mid', fx: 'yngClay', sfx: 'yngCeramic' },
      { f: 14, n: 3, box: YNG_BOX, dmg: 18, stun: 30, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'yngClay', sfx: 'yngCeramic' },
      { f: 22, n: 3, box: YNG_BOX, dmg: 18, stun: 30, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'yngClay', sfx: 'yngCeramic' },
      // reserva da volta pelas costas (sem peça para lançar)
      { f: 34, n: 3, box: YNG_BOX, dmg: 26, stun: 34, bstun: 12, kb: [0, 0], stop: 5, h: 'mid', fx: 'yngCall', sfx: 'yngCord' },
      { f: 42, n: 4, box: YNG_BOX_FIN, dmg: 46, stun: 36, bstun: 16, kb: [940, -300], akb: [940, -320], wb: true, stop: 10, h: 'mid', fx: 'yngRam', sfx: 'yngPlates', big: 2 },
    ],
    noPush: [4, 41],
    ev: [[3, 'yngPunchFx'], [14, 'yngTocoFx'], [22, 'yngTocoFx'], [30, 'yngCallFx'], [38, 'yngPlateUpFx'], [42, 'yngRamFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, yngFoe(O), 84, 520);
      if (f === 7) F.yngComboPc = yngComboThrow(M, F, [YNG_PC_F, YNG_PC_B, YNG_PC_H], 620, -900, 8, YNG_K_LCF_OUT, 3);
      if (f === 30) yngCallAll(M, F, YNG_K_LCF_RET);
      if (!yngCanHold(F, O)) return;
      if (f >= 4 && f <= 41) { yngPin(M, F, O, f, 4, 41, 'hitMid'); yngCarryAhead(F, O, 86, 0.4); }
    },
    cancel: ['X'], cw: [46, 62],
  },

  // ================= leve ↓ =================
  LD2: {
    name: 'Canela de Barro', s: 6, a: 3, r: 15,
    anim: [[0, 'yngLow'], [3, { p: 'yngLowW', gh: 0.3 }, 'o'], [6, { p: 'yngLow2', gh: 0.7 }, 'snap'], [9, 'yngLow2'], [16, { p: 'yngLowW', gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 300], [7, 0]],
    hits: [{ f: 6, n: 3, seg: [YNG_ARM_B, YNG_LEG], pad: 22, dmg: 28, stun: 21, bstun: 11, kb: [140, 0], stop: 5, h: 'low', fx: 'yngClay', sfx: 'yngCeramic' }],
    ev: [[6, 'yngDustFx']],
  },
  // cova rasa: dois socos baixos, a cabeçada e o pisão que racha o chão (quique)
  LCD: {
    name: 'Cova Rasa', s: 3, a: 24, r: 24, multi: true,
    anim: [
      [0, 'yngLow2'], [1, { p: 'yngLowW', gh: 0.3 }, 'o'], [3, { p: 'yngLow', gh: 0.7 }, 'snap'], [6, { p: 'yngLowW', gh: 0.3 }, 'o'], [9, { p: 'yngLow2', gh: 0.7 }, 'snap'],
      [12, { p: 'yngHeadW', gh: 0.3 }, 'o'], [15, { p: 'yngHeadOut', gh: 0.8 }, 'snap'], [19, { p: 'yngCrouch', gh: 0.2 }, 'o'], [22, { p: 'yngStompJump', gh: 0.5 }, 'o'],
      [26, { p: 'yngStompDown', gh: 1 }, 'snap'], [32, 'yngStompDown'], [40, { p: 'yngLand', gh: 0 }, 'o'], [51, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 320], [14, 260], [18, 0]],
    hits: [
      { f: 3, n: 3, arm: 1, box: YNG_BOX_LOW, dmg: 22, stun: 30, bstun: 10, kb: [0, 0], stop: 4, h: 'low', fx: 'yngClay', sfx: 'yngCeramic' },
      { f: 9, n: 3, arm: 2, box: YNG_BOX_LOW, dmg: 22, stun: 30, bstun: 10, kb: [0, 0], stop: 4, h: 'low', fx: 'yngClay', sfx: 'yngCeramic' },
      { f: 15, n: 3, box: YNG_BOX, dmg: 24, stun: 30, bstun: 11, kb: [0, 0], stop: 5, h: 'mid', fx: 'yngHeavy', sfx: 'yngHeavy' },
      { f: 26, n: 4, box: [-20, -140, 210, 140], dmg: 54, stun: 36, bstun: 16, kb: [260, -520], akb: [260, -560], kd: true, gb: true, stop: 10, h: 'mid', fx: 'yngQuake', sfx: 'yngStomp', big: 2 },
    ],
    noPush: [2, 25],
    ev: [[3, 'yngDustFx'], [9, 'yngDustFx'], [15, 'yngHeadbuttFx'], [26, 'yngGraveFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, yngFoe(O), 70, 520);
      if (f >= 20 && f <= 26) yngGoTo(F, F.x + F.face * 2, f < 23 ? -26 * (f - 19) / 3 : -26 * (26 - f) / 3);
      if (!yngCanHold(F, O)) return;
      if (f >= 4 && f <= 25) { yngPin(M, F, O, f, 4, 25, f < 12 ? 'hitLow' : 'hitMid'); yngCarryAhead(F, O, 72, 0.4); }
    },
    cancel: ['X'], cw: [30, 48],
  },

  // ================= leve ↑ =================
  LU2: {
    name: 'Subida do Gancho', s: 7, a: 4, r: 19, landEnds: true, landLag: 6,
    anim: [[0, 'yngSkyTop'], [2, { p: 'yngCrouch', gh: 0.2 }, 'o'], [4, { p: 'yngVaultUp', gh: 0.5 }, 'o'], [7, { p: 'yngUpper2', gh: 0.8 }, 'snap'], [11, { p: 'yngUpper2', gh: 0.3 }], [20, { p: 'yngFall', gh: 0 }, 'sine'], [30, 'yngFall']],
    script(M, F, O, f) {
      if (f === 3) leapAfter(F, yngFoe(O), -800, 440);
      if (f >= 3 && f <= 10) chaseTo(F, yngFoe(O), 60, 520);
    },
    hits: [{ f: 7, n: 4, seg: [YNG_ARM_F, ['hip', 'kF', 'fF']], pad: 26, dmg: 30, stun: 26, bstun: 12, kb: [60, -760], akb: [50, -780], stop: 5, h: 'mid', fx: 'yngUp', sfx: 'yngEmber' }],
    ev: [[3, 'yngDustFx'], [7, 'yngUpperFx']],
  },
  // morteiro no toco: o gancho ergue o rival; o braço de trás sobe reto; ele segura o rival no ar com três socos de toco;
  // o braço cai em cima e crava (quique)
  LCU: {
    name: 'Morteiro no Toco', s: 3, a: 37, r: 22, multi: true,
    anim: [
      [0, 'yngUpper2'], [1, { p: 'yngUpperW', gh: 0.3 }, 'o'], [3, { p: 'yngUpper', gh: 0.8 }, 'snap'], [6, { p: 'yngMortarW', gh: 0.3 }, 'o'], [9, { p: 'yngMortarOut', hB: [10, -64], gh: 0.9 }, 'snap'],
      [13, { p: 'yngJabW', gh: 0.2 }, 'o'], [15, { p: 'yngJab', hF: [52, -42], gh: 0.6 }, 'snap'], [19, { p: 'yngJabW', gh: 0.2 }, 'o'], [21, { p: 'yngJab', hF: [52, -46], gh: 0.6 }, 'snap'],
      [25, { p: 'yngJabW', gh: 0.2 }, 'o'], [27, { p: 'yngJab', hF: [52, -48], gh: 0.6 }, 'snap'], [31, { p: 'yngGuard', gh: 0 }, 'o'], [36, { p: 'yngXCommand', hF: [30, -40] }, 'o'],
      [44, 'yngCallHaul', 'sine'], [62, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, arm: 1, box: [0, -200, 170, 200], dmg: 22, stun: 34, bstun: 10, kb: [20, -520], akb: [20, -520], stop: 4, h: 'mid', fx: 'yngUp', sfx: 'yngEmber' },
      { f: 15, n: 3, arm: 1, box: [-20, -330, 200, 330], dmg: 18, stun: 30, bstun: 10, kb: [0, 0], akb: [0, -10], stop: 4, h: 'mid', fx: 'yngClay', sfx: 'yngCeramic' },
      { f: 21, n: 3, arm: 1, box: [-20, -330, 200, 330], dmg: 18, stun: 30, bstun: 10, kb: [0, 0], akb: [0, -10], stop: 4, h: 'mid', fx: 'yngClay', sfx: 'yngCeramic' },
      { f: 27, n: 3, arm: 1, box: [-20, -330, 200, 330], dmg: 18, stun: 30, bstun: 10, kb: [0, 0], akb: [0, -10], stop: 4, h: 'mid', fx: 'yngClay', sfx: 'yngCeramic' },
      // reserva do braço que cai (sem peça para lançar)
      { f: 34, n: 4, box: [-60, -360, 260, 360], dmg: 50, stun: 36, bstun: 16, kb: [60, 900], akb: [60, 1000], gb: true, stop: 10, h: 'high', fx: 'yngShatter', sfx: 'yngMortar', big: 2 },
    ],
    noPush: [4, 34],
    ev: [[3, 'yngUpperFx'], [9, 'yngThrowUpFx'], [15, 'yngTocoFx'], [21, 'yngTocoFx'], [27, 'yngTocoFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, yngFoe(O), 70, 520);
      if (f === 9) yngComboThrow(M, F, [YNG_PC_B, YNG_PC_F, YNG_PC_H], 50, -1500, 4, YNG_K_LCU_UP, 4);
      if (f === 44) yngComboHome(M, F);
      F.vx = 0;
      if (!yngCanHold(F, O) || yngStruck(F, YNG_K_LCU_UP) || f > 36) return;
      if (f >= 4) yngHoldAt(O, F.x + F.face * 70, -150, 0.5, 'yngHeldUp');
    },
    cancel: ['X'], cw: [40, 58],
  },

  // ================= leve ← =================
  LB2: {
    name: 'Revés que Puxa', s: 6, a: 4, r: 16,
    anim: [[0, 'yngBackRet'], [3, { p: 'yngBackW', gh: 0.3 }, 'o'], [6, { p: 'yngBack2', gh: 0.7 }, 'snap'], [10, 'yngBack2'], [17, { p: 'yngElbowEnd', gh: 0 }, 'o'], [26, 'ready', 'sine']],
    vel: [[0, 0], [2, 300], [6, 80], [8, 0]],
    hits: [{ f: 6, n: 4, seg: YNG_ARM_B, pad: 24, dmg: 30, stun: 22, bstun: 12, kb: [-150, 0], stop: 5, h: 'mid', fx: 'yngClay', sfx: 'yngCeramic' }],
    ev: [[6, 'yngPunchFx']],
  },
  // cordão de seda: o revés segura; o braço vai por cima e cai atrás do rival; o cordão estica e puxa o Yǒng por cima
  // dele (joelhada na passagem, cotovelada na chegada); do outro lado, a ombrada manda o rival embora
  LCB: {
    name: 'Cordão de Seda', s: 3, a: 34, r: 22, multi: true,
    anim: [
      [0, 'yngBack2'], [1, { p: 'yngBackW', gh: 0.3 }, 'o'], [3, { p: 'yngBack', gh: 0.7 }, 'snap'], [6, { p: 'yngLobW', gh: 0.3 }, 'o'], [8, { p: 'yngLob', gh: 0.9 }, 'snap'],
      [12, { p: 'yngCrouch', gh: 0.3 }, 'o'], [15, { p: 'yngVaultUp', gh: 0.7 }, 'o'], [18, { p: 'yngVaultKnee', gh: 1 }, 'snap'], [22, { p: 'yngVaultUp', gh: 0.6 }, 'o'],
      [25, { p: 'yngLandElbow', gh: 0.9 }, 'snap'], [28, { p: 'yngCrouch', gh: 0.3 }, 'o'], [30, { p: 'yngShoulderW', gh: 0.3 }, 'o'], [33, { p: 'yngShoulder', gh: 1 }, 'snap'],
      [40, 'yngShoulder'], [48, { p: 'yngShoulderEnd', gh: 0 }, 'o'], [59, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 280], [5, 0], [31, 0], [33, 480], [36, 0]],
    hits: [
      { f: 3, n: 3, arm: 2, box: YNG_BOX, dmg: 22, stun: 32, bstun: 10, kb: [-60, 0], stop: 4, h: 'mid', fx: 'yngClay', sfx: 'yngCeramic' },
      { f: 18, n: 3, box: [-130, -110, 260, 320], dmg: 24, stun: 32, bstun: 10, kb: [0, 0], akb: [0, -10], stop: 4, h: 'high', fx: 'yngKick', sfx: 'yngBoot' },
      { f: 25, n: 3, arm: 2, box: [-60, -180, 210, 180], dmg: 26, stun: 32, bstun: 11, kb: [0, 0], akb: [0, -10], stop: 5, h: 'mid', fx: 'yngHeavy', sfx: 'yngHeavy' },
      { f: 33, n: 4, box: YNG_BOX_FIN, dmg: 52, stun: 36, bstun: 16, kb: [920, -300], akb: [920, -320], wb: true, stop: 10, h: 'mid', fx: 'yngRam', sfx: 'yngPlates', big: 2 },
    ],
    noPush: [4, 32],
    ev: [[3, 'yngPunchFx'], [12, 'yngCordFx'], [25, 'yngDustFx'], [30, 'yngPlateUpFx'], [33, 'yngRamFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, yngFoe(O), 84, 520);
      if (f === 8) yngComboThrow(M, F, [YNG_PC_F, YNG_PC_B, YNG_PC_H], 640, -800, 6, YNG_K_LCB_OUT, -1);
      if (!yngCanHold(F, O)) return;
      if (f >= 4 && f <= 32) yngPin(M, F, O, f, 4, 32, 'hitMid');
      yngVault(M, F, O, f, 12, 24, 80, 210);
      if (f === 25) yngComboHome(M, F);
    },
    cancel: ['X'], cw: [37, 54],
  },

  // ================= chute parado =================
  K2: {
    name: 'Bota Dupla', s: 6, a: 4, r: 15,
    anim: [[0, 'yngKick'], [3, { p: 'yngKickW', gh: 0.2 }, 'o'], [6, { p: 'yngKick2', gh: 0.6 }, 'snap'], [10, 'yngKick2'], [16, { p: 'yngKickEnd', gh: 0 }, 'o'], [25, 'ready', 'sine']],
    vel: [[0, 0], [2, 300], [7, 0]],
    hits: [{ f: 6, n: 4, seg: YNG_HEEL_HIP, pad: 22, dmg: 40, stun: 22, bstun: 12, kb: [360, 0], stop: 6, h: 'mid', fx: 'yngKick', sfx: 'yngBoot' }],
    ev: [[6, 'yngBootFx']],
  },
  // tambores de guerra: quatro chutes alternados no ritmo do zhangu (cada um bate o pé de apoio como tambor) e o giratório
  KC: {
    name: 'Tambores de Guerra', s: 3, a: 31, r: 22, multi: true,
    anim: [
      [0, 'yngKick2'], [1, { p: 'yngKickW', gh: 0.2 }, 'o'], [3, { p: 'yngDrumA', gh: 0.6 }, 'snap'], [6, { p: 'yngKickW', gh: 0.2 }, 'o'], [9, { p: 'yngDrumB', gh: 0.6 }, 'snap'],
      [12, { p: 'yngKickW', gh: 0.2 }, 'o'], [15, { p: 'yngDrumA', gh: 0.6 }, 'snap'], [18, { p: 'yngKickW', gh: 0.2 }, 'o'], [21, { p: 'yngDrumB', gh: 0.6 }, 'snap'],
      [25, { p: 'yngSpinW', turn: 0.6, gh: 0.4 }, 'o'], [30, { p: 'yngRoundhouse', turn: 1, gh: 1 }, 'snap'], [36, { p: 'yngRoundhouse', turn: 1.3 }], [44, { p: 'ready', turn: 1.8, gh: 0 }, 'o'],
      [53, { p: 'ready', turn: 2 }, 'sine'], [54, { p: 'ready', turn: 0 }, 'h'],
    ],
    vel: [[0, 0], [2, 240], [24, 200], [28, 0]],
    hits: [
      { f: 3, n: 3, box: YNG_BOX, dmg: 22, stun: 28, bstun: 10, kb: [40, 0], stop: 4, h: 'mid', fx: 'yngKick', sfx: 'yngDrum' },
      { f: 9, n: 3, box: YNG_BOX, dmg: 22, stun: 28, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'yngKick', sfx: 'yngDrum' },
      { f: 15, n: 3, box: YNG_BOX, dmg: 22, stun: 28, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'yngKick', sfx: 'yngDrum' },
      { f: 21, n: 3, box: YNG_BOX, dmg: 22, stun: 28, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'yngKick', sfx: 'yngDrum' },
      { f: 30, n: 4, box: YNG_BOX_FIN, dmg: 52, stun: 36, bstun: 16, kb: [820, -300], akb: [820, -320], stop: 10, h: 'mid', fx: 'yngHeavy', sfx: 'yngHeavy', big: 2 },
    ],
    noPush: [4, 30],
    ev: [[3, 'yngDrumFx'], [9, 'yngDrumFx'], [15, 'yngDrumFx'], [21, 'yngDrumFx'], [30, 'yngSpinFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, yngFoe(O), 84, 520);
      if (!yngCanHold(F, O)) return;
      if (f >= 4 && f <= 29) { yngPin(M, F, O, f, 4, 29, 'hitMid'); yngCarryAhead(F, O, 86, 0.4); }
    },
    cancel: ['X'], cw: [35, 50],
  },

  // ================= chute → =================
  KF2: {
    name: 'Marcha Dobrada', s: 7, a: 4, r: 16,
    anim: [[0, 'yngMarch'], [3, { p: 'yngMarchW', gh: 0.2 }, 'o'], [7, { p: 'yngKneeRun', gh: 0.6 }, 'snap'], [11, 'yngKneeRun'], [18, { p: 'yngMarchEnd', gh: 0 }, 'o'], [27, 'ready', 'sine']],
    vel: [[0, 0], [2, 600], [8, 200], [11, 0]],
    hits: [{ f: 7, n: 4, seg: [YNG_KNEE, YNG_LEG], pad: 26, dmg: 40, stun: 22, bstun: 12, kb: [380, 0], stop: 6, h: 'mid', fx: 'yngKick', sfx: 'yngBoot' }],
    ev: [[2, 'yngMarchFx'], [7, 'yngBootFx']],
  },
  // carga do carro: três chutes avançando como as rodas do carro e o voador de duas pernas que arremessa (parede)
  KCF: {
    name: 'Carga do Carro', s: 3, a: 25, r: 22, multi: true,
    anim: [
      [0, 'yngKneeRun'], [1, { p: 'yngMarchW', gh: 0.2 }, 'o'], [3, { p: 'yngMarch', gh: 0.7 }, 'snap'], [6, { p: 'yngMarchW', gh: 0.2 }, 'o'], [9, { p: 'yngKneeRun', gh: 0.7 }, 'snap'],
      [12, { p: 'yngMarchW', gh: 0.2 }, 'o'], [15, { p: 'yngMarch', gh: 0.7 }, 'snap'], [19, { p: 'yngChariotW', gh: 0.4 }, 'o'], [24, { p: 'yngChariotKick', gh: 1 }, 'snap'],
      [30, 'yngChariotKick'], [38, { p: 'yngLand', gh: 0 }, 'o'], [50, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 560], [18, 520], [20, 0], [22, 700], [26, 200], [30, 0]],
    hits: [
      { f: 3, n: 3, box: YNG_BOX, dmg: 24, stun: 28, bstun: 10, kb: [40, 0], stop: 4, h: 'mid', fx: 'yngKick', sfx: 'yngBoot' },
      { f: 9, n: 3, box: YNG_BOX, dmg: 24, stun: 28, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'yngKick', sfx: 'yngBoot' },
      { f: 15, n: 3, box: YNG_BOX, dmg: 24, stun: 28, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'yngKick', sfx: 'yngBoot' },
      { f: 24, n: 4, box: [-10, -210, 220, 210], dmg: 70, stun: 36, bstun: 16, kb: [960, -320], akb: [960, -340], wb: true, stop: 10, h: 'mid', fx: 'yngChariot', sfx: 'yngHeavy', big: 2 },
    ],
    noPush: [4, 24],
    ev: [[3, 'yngWheelFx'], [9, 'yngWheelFx'], [15, 'yngWheelFx'], [24, 'yngChariotFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, yngFoe(O), 86, 560);
      if (f >= 21 && f <= 27) yngGoTo(F, F.x + F.face * 10, f < 24 ? -30 * (f - 20) / 4 : -30 * (28 - f) / 4);
      if (!yngCanHold(F, O)) return;
      if (f >= 4 && f <= 23) { yngPin(M, F, O, f, 4, 23, 'hitMid'); yngCarryAhead(F, O, 90, 0.5); }
    },
    cancel: ['X'], cw: [30, 46],
  },

  // ================= chute ↓ =================
  KD2: {
    name: 'Caneleira Baixa', s: 6, a: 4, r: 16,
    anim: [[0, 'yngSweep'], [3, { p: 'yngSweepW', gh: 0.2 }, 'o'], [6, { p: 'yngSweep2', gh: 0.6 }, 'snap'], [10, 'yngSweep2'], [17, { p: 'yngSweepW', gh: 0 }, 'o'], [26, 'ready', 'sine']],
    vel: [[0, 0], [2, 420], [7, 0]],
    hits: [{ f: 6, n: 4, seg: [['kB', 'fB']], pad: 30, dmg: 38, stun: 22, bstun: 12, kb: [260, 0], akb: [240, -300], stop: 6, h: 'low', fx: 'yngKick', sfx: 'yngSweep' }],
    ev: [[6, 'yngSweepFx']],
  },
  // rasteira do fosso: duas rasteiras e o machado de calcanhar que crava (quique)
  KCD: {
    name: 'Rasteira do Fosso', s: 3, a: 23, r: 22, multi: true,
    anim: [
      [0, 'yngSweep2'], [1, { p: 'yngSweepW', gh: 0.2 }, 'o'], [3, { p: 'yngSweep', gh: 0.7 }, 'snap'], [7, { p: 'yngSweepW', gh: 0.2 }, 'o'], [10, { p: 'yngSweep2', gh: 0.7 }, 'snap'],
      [14, { p: 'yngCrouch', gh: 0.2 }, 'o'], [18, { p: 'yngAxeUp', gh: 0.6 }, 'o'], [22, { p: 'yngAxeDown', gh: 1 }, 'snap'], [28, 'yngAxeDown'], [36, { p: 'yngLand', gh: 0 }, 'o'], [48, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 300], [12, 240], [16, 0]],
    hits: [
      { f: 3, n: 3, box: YNG_BOX_LOW, dmg: 26, stun: 30, bstun: 10, kb: [0, 0], stop: 4, h: 'low', fx: 'yngKick', sfx: 'yngSweep' },
      { f: 10, n: 3, box: YNG_BOX_LOW, dmg: 26, stun: 30, bstun: 10, kb: [0, 0], stop: 4, h: 'low', fx: 'yngKick', sfx: 'yngSweep' },
      { f: 22, n: 4, box: [0, -210, 190, 210], dmg: 84, stun: 36, bstun: 16, kb: [240, -480], akb: [240, -520], kd: true, gb: true, stop: 10, h: 'high', fx: 'yngQuake', sfx: 'yngHeavy', big: 2 },
    ],
    noPush: [2, 21],
    ev: [[3, 'yngSweepFx'], [10, 'yngSweepFx'], [18, 'yngEmberFx'], [22, 'yngGraveFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, yngFoe(O), 76, 520);
      if (!yngCanHold(F, O)) return;
      if (f >= 4 && f <= 21) { yngPin(M, F, O, f, 4, 21, 'hitLow'); yngCarryAhead(F, O, 78, 0.4); }
    },
    cancel: ['X'], cw: [27, 44],
  },

  // ================= chute ↑ =================
  KU2: {
    name: 'Joelho no Ar', s: 7, a: 4, r: 19, landEnds: true, landLag: 6,
    anim: [[0, 'yngTowerTop'], [2, { p: 'yngCrouch', gh: 0.2 }, 'o'], [4, { p: 'yngVaultUp', gh: 0.5 }, 'o'], [7, { p: 'yngAirKnee', gh: 0.8 }, 'snap'], [11, { p: 'yngAirKnee', gh: 0.3 }], [20, { p: 'yngFall', gh: 0 }, 'sine'], [30, 'yngFall']],
    script(M, F, O, f) {
      if (f === 3) leapAfter(F, yngFoe(O), -820, 440);
      if (f >= 3 && f <= 10) chaseTo(F, yngFoe(O), 56, 520);
    },
    hits: [{ f: 7, n: 4, seg: [YNG_KNEE, YNG_LEG], pad: 26, dmg: 40, stun: 26, bstun: 12, kb: [60, -700], akb: [50, -760], stop: 6, h: 'mid', fx: 'yngKick', sfx: 'yngBoot' }],
    ev: [[3, 'yngDustFx'], [7, 'yngBootFx']],
  },
  // escada de cerco: o joelho ergue, dois chutes subindo carregam o rival e o pisão de cima crava (quique)
  KCU: {
    name: 'Escada de Cerco', s: 3, a: 27, r: 20, multi: true, landEnds: true, landLag: 10,
    anim: [
      [0, 'yngAirKnee'], [1, { p: 'yngTowerW', gh: 0.2 }, 'o'], [3, { p: 'yngTower', gh: 0.7 }, 'snap'], [6, { p: 'yngRiseKickW', gh: 0.3 }, 'o'], [9, { p: 'yngRiseKickA', gh: 0.8 }, 'snap'],
      [12, { p: 'yngRiseKickW', gh: 0.3 }, 'o'], [15, { p: 'yngRiseKickB', gh: 0.8 }, 'snap'], [19, { p: 'yngStompAirW', gh: 0.4 }, 'o'], [26, { p: 'yngStompAir', gh: 1 }, 'snap'],
      [32, 'yngStompAir'], [40, { p: 'yngFall', gh: 0 }, 'sine'], [50, 'yngFall'],
    ],
    hits: [
      { f: 3, n: 3, box: [0, -200, 170, 200], dmg: 24, stun: 32, bstun: 10, kb: [20, -500], akb: [20, -500], stop: 4, h: 'mid', fx: 'yngUp', sfx: 'yngBoot' },
      { f: 9, n: 3, box: [-40, -320, 220, 320], dmg: 22, stun: 32, bstun: 10, kb: [0, 0], akb: [0, -10], stop: 4, h: 'mid', fx: 'yngKick', sfx: 'yngBoot' },
      { f: 15, n: 3, box: [-40, -320, 220, 320], dmg: 22, stun: 32, bstun: 10, kb: [0, 0], akb: [0, -10], stop: 4, h: 'mid', fx: 'yngKick', sfx: 'yngBoot' },
      { f: 26, n: 4, box: [-60, -140, 250, 280], dmg: 74, stun: 36, bstun: 16, kb: [100, 1000], akb: [100, 1000], gb: true, stop: 10, h: 'high', fx: 'yngQuake', sfx: 'yngHeavy', big: 2 },
    ],
    noPush: [4, 26],
    ev: [[3, 'yngUpperFx'], [9, 'yngBootFx'], [15, 'yngBootFx'], [19, 'yngEmberFx'], [26, 'yngGraveFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, yngFoe(O), 70, 520);
      if (f === 4) { F.yngCy0 = F.y; F.yngCx0 = F.x; }
      if (f >= 4 && f <= 25) yngGoTo(F, F.yngCx0 + F.face * (f - 4) * 1.5, lerp(F.yngCy0, -210, Ease.o(Math.min(1, (f - 3) / 14))));
      if (f >= 27) F.vy = Math.max(F.vy, 900);
      if (!yngCanHold(F, O) || f > 25) return;
      if (f >= 4) yngHoldAt(O, F.x + F.face * 72, F.y - 90, 0.6, 'airHit');
    },
    cancel: ['X'], cw: [32, 46],
  },

  // ================= chute ← =================
  KB2: {
    name: 'Coice Duplo', s: 7, a: 4, r: 16,
    anim: [[0, { p: 'yngMule', turn: 1 }], [3, { p: 'yngMuleW', turn: 1, gh: 0.3 }, 'o'], [7, { p: 'yngMule2', turn: 1, gh: 0.7 }, 'snap'], [11, { p: 'yngMule2', turn: 1 }], [18, { p: 'ready', turn: 0.5, gh: 0 }, 'o'], [27, { p: 'ready', turn: 0 }, 'sine']],
    vel: [[0, 0], [3, 280], [8, 80], [10, 0]],
    hits: [{ f: 7, n: 4, seg: [YNG_HEEL_HIP], pad: 26, dmg: 40, stun: 24, bstun: 15, kb: [-180, 0], stop: 6, h: 'mid', fx: 'yngKick', sfx: 'yngBoot' }],
    ev: [[7, 'yngBootFx']],
  },
  // cabeça e salto: chute baixo; a cabeça rola no pé do rival e ele tropeça; o Yǒng salta por cima (o calcanhar desce na
  // passagem) e, do outro lado, o coice o manda embora; a cabeça volta
  KCB: {
    name: 'Cabeça e Salto', s: 3, a: 32, r: 22, multi: true,
    anim: [
      [0, { p: 'yngMule2', turn: 0 }], [1, { p: 'yngSweepW', gh: 0.2 }, 'o'], [3, { p: 'yngLowKick', gh: 0.6 }, 'snap'], [6, { p: 'yngBowlW', gh: 0.3 }, 'o'], [9, { p: 'yngBowl', gh: 0.8 }, 'snap'],
      [13, { p: 'yngCrouch', gh: 0.3 }, 'o'], [16, { p: 'yngVaultUp', gh: 0.7 }, 'o'], [19, { p: 'yngHeelDrop', gh: 1 }, 'snap'], [24, { p: 'yngLand', gh: 0.4 }, 'o'],
      [27, { p: 'yngMuleW', turn: 0.5, gh: 0.3 }, 'i2'], [31, { p: 'yngMule', turn: 1, gh: 1 }, 'snap'], [38, { p: 'yngMule', turn: 1.1 }], [46, { p: 'ready', turn: 0.4, gh: 0 }, 'o'], [57, { p: 'ready', turn: 0 }, 'sine'],
    ],
    vel: [[0, 0], [2, 260], [5, 0]],
    hits: [
      { f: 3, n: 3, box: YNG_BOX_LOW, dmg: 22, stun: 32, bstun: 10, kb: [0, 0], stop: 4, h: 'low', fx: 'yngKick', sfx: 'yngSweep' },
      // reserva da cabeça que rola (sem peça)
      { f: 11, n: 4, box: YNG_BOX_LOW, dmg: 24, stun: 34, bstun: 10, kb: [0, 0], stop: 4, h: 'low', fx: 'yngRoll', sfx: 'yngHeadRoll' },
      { f: 19, n: 3, box: [-130, -120, 260, 330], dmg: 30, stun: 32, bstun: 10, kb: [0, 0], akb: [0, -10], stop: 5, h: 'high', fx: 'yngKick', sfx: 'yngBoot' },
      { f: 31, n: 4, seg: [YNG_HEEL_HIP], pad: 34, dmg: 64, stun: 36, bstun: 16, kb: [980, -320], akb: [980, -340], wb: true, stop: 10, h: 'mid', fx: 'yngHeavy', sfx: 'yngBoot', big: 2 },
    ],
    noPush: [4, 30],
    ev: [[3, 'yngSweepFx'], [6, 'yngNeckFx'], [19, 'yngBootFx'], [31, 'yngMuleFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, yngFoe(O), 76, 520);
      if (f === 9) yngComboThrow(M, F, [YNG_PC_H, YNG_PC_F, YNG_PC_B], 640, 220, 32, YNG_K_KCB_ROLL, 1);
      if (!yngCanHold(F, O)) return;
      if (f >= 4 && f <= 30) {
        if (f >= 12) yngHoldAt(O, yngFoe(O).x, f < 26 ? -30 : -12, 0.5, 'yngTripped');
        else yngPin(M, F, O, f, 4, 11, 'hitLow');
      }
      yngVault(M, F, O, f, 13, 25, 70, 220);
      if (f === 26) yngComboHome(M, F);
    },
    cancel: ['X'], cw: [36, 54],
  },
});
