// Nauta — sequências de leve e de chute (etapa 2 e combo fluido de cada direção). Cada combo fluido conta uma história de
// ação e reação; o último golpe de todos é forte.
// Leve: → Passo Magnético (avança batendo o chão: cada bota trava com um estalo e cada estalo é um soco; o ombro fecha);
// ↓ Poeira Parada (soca o chão, a poeira sobe e FICA no ar; dois baixos por dentro dela e a luva crava); ↑ Sem Chão
// (capacetada que lança, os dois sobem sem peso, ela gira em volta do próprio centro batendo e desce de botas ligadas);
// ← Volta do Cabo (laça, dá a volta nele flutuando e puxa: ele gira e sai para o outro lado).
// Chute: parado Pedalada no Vácuo (cinco chutes; a cada um ela recua um palmo e o jato das costas a devolve); → Terceira
// Lei (os dois pés empurram: ele vai para um lado, ela para o outro até o fim do cabo, que a atira de volta num chute só);
// ↓ Âncora (rasteira, crava a âncora ao lado dele e pisa em cima); ↑ Jato Vertical (joelho, sobe no jato com dois chutes
// e desce de botas primeiro); ← Cambalhota Lenta (rasteira, cambalhota em câmera lenta por cima dele, trava atrás e coice).
'use strict';

Object.assign(CHAR_DEFS.nauta.poses, nauPoses({
  // ---------- etapas 2 ----------
  nauStep2W: { hip: [-8, -66], ln: 4, hd: 6, hF: [-6, 10], hB: [20, -12], fF: [30, -16], fB: [-48, 0], aux: 1, nk: 1 },
  nauStep2: { hip: [24, -60], ln: 26, hd: -2, hF: [-18, 14], hB: [60, -10], fF: [70, 0], fB: [-46, 0], aux: 1, nk: 1 },
  nauLow2W: { hip: [-6, -56], ln: 24, hd: 6, hF: [16, 22], hB: [-6, 4], fF: [42, 0], fB: [-46, 0], aux: 1, nk: 1 },
  nauLow2: { hip: [14, -44], ln: 38, hd: -4, hF: [-10, 26], hB: [60, 30], fF: [60, 0], fB: [-52, 0], aux: 1, nk: 1 },
  nauUp2: { hip: [0, -92], ln: -12, hd: -16, hF: [50, -40], hB: [-30, -8], fF: [22, -40], fB: [-14, -20], aux: 1, nk: 1 },
  nauPull2W: { hip: [-6, -68], ln: 2, hd: 4, hF: [50, -16], hB: [-24, 6], fF: [40, 0], fB: [-42, 0], aux: 3, nk: 0 },
  nauPull2: { hip: [-14, -64], ln: -12, hd: 6, hF: [30, -8], hB: [8, -2], fF: [34, 0], fB: [-50, 0], aux: 4, nk: 4 },
  nauSwitch: { hip: [-4, -78], ln: -22, hd: 10, hF: [18, 6], hB: [-30, -8], fF: [24, 0], fB: [90, -48], aux: 1, nk: 1 },
  nauFly2W: { hip: [-6, -76], ln: 8, hd: 4, hF: [24, 6], hB: [-30, 0], fF: [34, -30], fB: [-30, 0], aux: 1, nk: 1 },
  nauFly2: { hip: [10, -92], ln: -26, hd: 12, hF: [-4, 16], hB: [-36, -2], fF: [94, -62], fB: [40, -40], aux: 1, nk: 1 },
  nauScoopW: { hip: [-6, -56], ln: 20, hd: 6, hF: [34, 22], hB: [-20, 18], fF: [34, 0], fB: [-44, 0] },
  nauScoop: { hip: [2, -66], ln: -14, hd: 6, hF: [10, 18], hB: [-36, 4], fF: [88, -32], fB: [-24, 0], aux: 1, nk: 1 },
  nauAirUp: { hip: [0, -92], ln: -28, hd: -10, hF: [10, -20], hB: [-30, 10], fF: [62, -84], fB: [-8, -20], aux: 1, nk: 1 },
  nauHookKick: { hip: [6, -84], ln: 26, hd: 10, hF: [14, 12], hB: [-14, 18], fF: [24, 0], fB: [-100, -82], aux: 1, nk: 1 },
  // ---------- leve →: Passo Magnético ----------
  nauMagA: { hip: [18, -60], ln: 24, hd: -2, hF: [62, -10], hB: [-24, 10], fF: [62, 0], fB: [-42, 0], aux: 1, nk: 1 },
  nauMagB: { hip: [20, -60], ln: 26, hd: 0, hF: [-12, 16], hB: [60, -6], fF: [64, 0], fB: [-44, 0], aux: 1, nk: 1 },
  nauMagLift: { hip: [8, -70], ln: 10, hd: 4, hF: [30, 4], hB: [-20, 8], fF: [40, -22], fB: [-44, 0], aux: 1, nk: 1 },
  // ---------- leve ↓: Poeira Parada ----------
  nauFloorPunch: { hip: [14, -40], ln: 44, hd: 6, hF: [56, 40], hB: [-24, 18], fF: [58, 0], fB: [-50, 0], aux: 1, nk: 1 },
  nauDustLow: { hip: [10, -46], ln: 34, hd: -2, hF: [62, 22], hB: [-20, 22], fF: [56, 0], fB: [-50, 0], aux: 1, nk: 1 },
  nauDustLow2: { hip: [12, -46], ln: 36, hd: 0, hF: [-8, 26], hB: [60, 24], fF: [58, 0], fB: [-50, 0], aux: 1, nk: 1 },
  nauDustRise: { hip: [-2, -84], ln: -12, hd: -12, hF: [20, -60], hB: [2, -56], fF: [38, 0], fB: [-40, 0], aux: 1, nk: 1 },
  nauDustCrash: { hip: [22, -42], ln: 46, hd: 12, hF: [62, 36], hB: [-20, 30], fF: [62, 0], fB: [-52, 0], aux: 1, nk: 1 },
  // ---------- leve ↑: Sem Chão ----------
  nauSpinA: { hip: [6, -88], ln: 10, hd: -6, hF: [62, -16], hB: [-30, 2], fF: [24, -36], fB: [-20, -14], aux: 1, nk: 1 },
  nauSpinB: { hip: [6, -88], ln: 14, hd: -4, hF: [-10, 10], hB: [60, -18], fF: [30, -30], fB: [-18, -20], aux: 1, nk: 1 },
  nauStompDown: { hip: [0, -84], ln: 6, hd: 10, hF: [40, -36], hB: [-34, -34], fF: [24, 4], fB: [12, 0], aux: 1, nk: 1 },
  // ---------- leve ←: Volta do Cabo ----------
  nauLasso: { hip: [8, -66], ln: 10, hd: -4, hF: [58, -24], hB: [-24, 10], fF: [52, 0], fB: [-42, 0], aux: 4, nk: 0 },
  nauOver: { hip: [0, -90], ln: 30, hd: 10, hF: [30, 24], hB: [20, 28], fF: [24, -46], fB: [4, -40], aux: 4, nk: 4 },
  nauYankW: { hip: [-16, -62], ln: -12, hd: 6, hF: [40, -8], hB: [20, -6], fF: [36, 0], fB: [-54, 0], aux: 4, nk: 4 },
  nauYank: { hip: [20, -58], ln: 24, hd: -4, hF: [-20, 10], hB: [-34, 14], fF: [66, 0], fB: [-46, 0], aux: 4, nk: 4 },
  nauYankBlast: { hip: [24, -58], ln: 30, hd: -4, hF: [62, -16], hB: [56, -4], fF: [72, 0], fB: [-50, 0], aux: 1, nk: 1 },
  // ---------- chute parado: Pedalada no Vácuo ----------
  nauVacA: { hip: [-6, -80], ln: -18, hd: 8, hF: [24, 6], hB: [-32, -6], fF: [88, -36], fB: [-14, 0], aux: 1, nk: 1 },
  nauVacB: { hip: [-4, -82], ln: -22, hd: 10, hF: [20, 4], hB: [-30, -6], fF: [24, -4], fB: [90, -46], aux: 1, nk: 1 },
  nauVacPuff: { hip: [-10, -76], ln: 6, hd: 4, hF: [30, -6], hB: [-36, -10], fF: [34, -16], fB: [-30, 0], aux: 0, nk: 0 },
  // ---------- chute →: Terceira Lei ----------
  nauLawFly: { hip: [-10, -92], ln: -30, hd: 16, hF: [30, -30], hB: [-30, -34], fF: [40, -60], fB: [22, -52], aux: 0, nk: 0 },
  nauLawBack: { hip: [0, -90], ln: 36, hd: 10, hF: [20, 18], hB: [6, 22], fF: [30, -48], fB: [10, -40], aux: 1, nk: 1 },
  // ---------- chute ↓: Âncora ----------
  nauAnchorSet: { hip: [10, -44], ln: 40, hd: 8, hF: [52, 40], hB: [-20, 24], fF: [52, 0], fB: [-48, 0], aux: 4, nk: 1 },
  nauAnchorYank: { hip: [-10, -58], ln: 0, hd: 6, hF: [40, 10], hB: [16, 14], fF: [40, 0], fB: [-50, 0], aux: 4, nk: 4 },
  nauStompW: { hip: [-2, -86], ln: -6, hd: 4, hF: [36, -24], hB: [-30, -18], fF: [44, -52], fB: [-30, 0], aux: 1, nk: 1 },
  nauStomp: { hip: [10, -66], ln: 20, hd: 10, hF: [40, -6], hB: [-30, 6], fF: [62, 0], fB: [-40, 0], aux: 1, nk: 1 },
  // ---------- chute ↑: Jato Vertical ----------
  nauJetUpA: { hip: [0, -92], ln: -24, hd: -8, hF: [16, -24], hB: [-30, 8], fF: [60, -82], fB: [-8, -20], aux: 1, nk: 1 },
  nauJetUpB: { hip: [0, -92], ln: -18, hd: -6, hF: [20, -20], hB: [-30, 8], fF: [-6, -20], fB: [56, -80], aux: 1, nk: 1 },
  // ---------- chute ←: Cambalhota Lenta ----------
  nauRollKick: { hip: [-4, -42], ln: 34, hd: -6, hF: [40, 36], hB: [-24, 20], fF: [100, -4], fB: [-26, 0], aux: 0, nk: 0 },
  nauRollAir: { hip: [0, -92], ln: 30, hd: 12, hF: [26, 18], hB: [12, 22], fF: [26, -46], fB: [8, -40], aux: 1, nk: 1 },
  nauRollBack: { hip: [6, -80], ln: 26, hd: 10, hF: [18, 22], hB: [-6, 26], fF: [24, 0], fB: [-102, -78], aux: 1, nk: 1 },
}));

// segura o oponente na frente dela, no chão ou no ar (a altura é relativa a ela)
function nauHoldRel(M, F, O, f, f0, f1, dx, dy, k, anim) {
  if (f < f0 || f > f1 || !(F.hitMask & 1) || !NAU_HELD_ST.has(O.st) || O.hp <= 0) return;
  if (dy >= 0 && O.y > -4 && O.st === 'hitstun') {
    O.x = lerp(O.x, clamp(F.x + F.face * dx, -nauLim(), nauLim()), k); O.vx = 0; O.noPush = 1;
    O.stunT = Math.max(O.stunT, O.sf + 8);
    if (anim && O.anim !== anim) playAnim(O, anim);
  } else nauHoldAt(O, F.x + F.face * dx, F.y - dy, k, anim);
  if (f === f1) O.noPush = 0;
}
// arco por cima do oponente até `gap` do outro lado, sem peso; vira para ele no topo do arco
function nauVault(M, F, O, f, f0, n, gap, h) {
  if (f === f0) {
    const side = O.x >= F.x ? 1 : -1, lim = nauLim();
    let x1 = O.x + side * gap;
    if (Math.abs(x1) > lim - 4) x1 = O.x - side * gap;
    F.nauArc = { x0: F.x, x1, flipped: false };
  }
  const V = F.nauArc;
  if (!V || f < f0 || f >= f0 + n) return;
  const u = (f - f0 + 1) / n;
  const tx = lerp(V.x0, V.x1, Ease.sine(u)), ty = -Math.sin(u * Math.PI) * h;
  F.vx = (tx - F.x) / DT; F.vy = (ty - F.y) / DT;
  if (!V.flipped && u >= 0.5) { V.flipped = true; F.face = sgn(O.x - V.x1) || F.face; }
  if (f === f0 + n - 1) { F.nauArc = null; F.vy = 0; F.vx = 0; }
}

Object.assign(MOVES.nauta, {
  // ---------- leve → ----------
  LF2: {
    name: 'Estalo de Bota', s: 6, a: 3, r: 15,
    anim: [[0, 'nauStep'], [2, { p: 'nauStep2W', gh: 0.3 }, 'o'], [6, { p: 'nauStep2', gh: 0.8, sq: 0.9 }, 'snap'], [9, { p: 'nauStep2', gh: 0.3 }], [16, { p: 'nauStepEnd', gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 600], [7, 240], [10, 0]],
    hits: [{ f: 6, n: 3, seg: NAU_BACK, pad: 18, dmg: 28, stun: 21, bstun: 11, kb: [200, 0], stop: 4, h: 'mid', fx: 'nauGlove', sfx: 'nauClunk' }],
    ev: [[6, 'nauStepClunk']],
  },
  LCF: {
    name: 'Passo Magnético', s: 3, a: 31, r: 24, multi: true,
    anim: [
      [0, 'nauStep2'], [1, { p: 'nauMagLift', gh: 0.2 }, 'o'], [3, { p: 'nauMagA', gh: 0.7, sq: 0.9 }, 'snap'], [7, 'nauMagLift', 'sine'], [10, { p: 'nauMagB', gh: 0.7, sq: 0.9 }, 'snap'],
      [14, 'nauMagLift', 'sine'], [17, { p: 'nauMagA', gh: 0.7, sq: 0.9 }, 'snap'], [21, 'nauMagLift', 'sine'], [24, { p: 'nauMagB', gh: 0.7, sq: 0.9 }, 'snap'],
      [28, { p: 'nauShoulderW', gh: 0.2 }, 'o'], [31, { p: 'nauShoulderW', hip: [-20, -56] }], [33, { p: 'nauShoulder', gh: 1 }, 'snap'], [38, 'nauShoulder'], [46, { p: 'nauShoulderEnd', gh: 0 }, 'o'], [58, 'ready', 'sine'],
    ],
    vel: [[0, 0], [1, 200], [4, 240], [24, 240], [28, 0], [31, 0], [32, 520], [36, 140], [38, 0]],
    hits: [
      { f: 3, n: 3, seg: NAU_ARM, pad: 22, dmg: 16, stun: 24, bstun: 9, kb: [70, 0], stop: 3, h: 'mid', fx: 'nauGlove', sfx: 'nauClunk' },
      { f: 10, n: 2, seg: NAU_BACK, pad: 22, dmg: 16, stun: 24, bstun: 9, kb: [60, 0], stop: 3, h: 'mid', fx: 'nauGlove', sfx: 'nauClunk' },
      { f: 17, n: 2, seg: NAU_ARM, pad: 24, dmg: 18, stun: 24, bstun: 9, kb: [60, 0], stop: 3, h: 'mid', fx: 'nauGlove', sfx: 'nauClunk' },
      { f: 24, n: 2, seg: NAU_BACK, pad: 24, dmg: 20, stun: 28, bstun: 10, kb: [40, 0], stop: 4, h: 'mid', fx: 'nauGlove', sfx: 'nauClunk' },
      { f: 33, n: 4, seg: NAU_SHOULDER, pad: 28, dmg: 56, stun: 36, bstun: 16, kb: [1050, -240], akb: [1050, -260], wb: true, stop: 10, h: 'mid', fx: 'nauHuge', sfx: 'nauHeavy', big: 2 },
    ],
    ev: [[3, 'nauStepClunk'], [10, 'nauStepClunk'], [17, 'nauStepClunk'], [24, 'nauStepClunk'], [33, 'nauShoulderFx']],
    script(M, F, O, f) { nauHoldRel(M, F, O, f, 3, 28, 92, 0, 0.55, 'hitMid'); },
    cancel: ['X'], cw: [34, 52],
  },

  // ---------- leve ↓ ----------
  LD2: {
    name: 'Luva no Pó', s: 6, a: 3, r: 15,
    anim: [[0, 'nauTap'], [3, { p: 'nauLow2W', gh: 0.3 }, 'o'], [6, { p: 'nauLow2', gh: 0.8 }, 'snap'], [9, { p: 'nauLow2', gh: 0.3 }], [16, { p: 'nauLow2W', gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 260], [7, 0]],
    hits: [{ f: 6, n: 3, seg: NAU_BACK, pad: 18, dmg: 26, stun: 21, bstun: 11, kb: [140, 0], stop: 4, h: 'low', fx: 'nauGlove', sfx: 'nauGlove' }],
  },
  LCD: {
    name: 'Poeira Parada', s: 3, a: 31, r: 26, multi: true,
    anim: [
      [0, 'nauLow2'], [1, { p: 'nauLow2W', gh: 0.2 }, 'o'], [3, { p: 'nauFloorPunch', gh: 0.7, sq: 0.9 }, 'snap'], [8, { p: 'nauDustLow', gh: 0.2 }, 'sine'],
      [12, { p: 'nauDustLow', gh: 0.7 }, 'snap'], [15, 'nauLow2W', 'sine'], [18, { p: 'nauDustLow2', gh: 0.7 }, 'snap'], [22, 'nauLow2W', 'sine'],
      [27, { p: 'nauDustRise', gh: 0.3 }, 'o'], [31, { p: 'nauDustRise', hip: [0, -88] }], [33, { p: 'nauDustCrash', gh: 1 }, 'snap'], [39, 'nauDustCrash'], [50, { p: 'nauCrouch', gh: 0 }, 'o'], [60, 'ready', 'sine'],
    ],
    vel: [[0, 0], [1, 240], [5, 40], [8, 0]],
    hits: [
      { f: 3, n: 4, seg: NAU_ARM, pad: 24, dmg: 16, stun: 26, bstun: 9, kb: [40, 0], stop: 3, h: 'low', fx: 'nauDust', sfx: 'nauBoot' },
      { f: 12, n: 2, box: [20, -110, 160, 110], dmg: 20, stun: 26, bstun: 9, kb: [10, 0], stop: 4, h: 'low', fx: 'nauGlove', sfx: 'nauGlove' },
      { f: 18, n: 2, box: [20, -110, 160, 110], dmg: 22, stun: 28, bstun: 10, kb: [10, 0], stop: 4, h: 'low', fx: 'nauGlove', sfx: 'nauGlove' },
      { f: 33, n: 4, box: [10, -190, 200, 190], dmg: 60, stun: 36, bstun: 16, kb: [80, 950], akb: [80, 1050], kd: true, gb: true, stop: 10, h: 'high', fx: 'nauHuge', sfx: 'nauHeavy', big: 2 },
    ],
    ev: [[3, 'nauDustHang'], [33, 'nauDustSlam']],
    script(M, F, O, f) {
      if (f <= 6 && !(F.hitMask & 1)) chaseTo(F, O, 70, 720);
      nauHoldRel(M, F, O, f, 4, 32, 96, 0, 0.36, 'hitLow');
    },
    cancel: ['X'], cw: [34, 54],
  },

  // ---------- leve ↑ ----------
  LU2: {
    name: 'Luva sem Peso', s: 7, a: 4, r: 19, landEnds: true, landLag: 6,
    anim: [[0, 'nauUpTop'], [2, { p: 'nauCrouch', gh: 0.2 }, 'o'], [4, { p: 'nauTuck', gh: 0.6 }, 'o'], [7, { p: 'nauUp2', gh: 0.8 }, 'snap'], [11, { p: 'nauUp2', gh: 0.3 }], [20, { p: 'nauFall', gh: 0 }, 'sine'], [30, 'nauFall']],
    script(M, F, O, f) {
      if (f === 3) leapAfter(F, O, -780, 420);
      if (f >= 3 && f <= 10) chaseTo(F, O, 64, 520);
    },
    hits: [{ f: 7, n: 4, seg: NAU_ARM, pad: 24, dmg: 28, stun: 26, bstun: 12, kb: [60, -760], akb: [50, -780], stop: 4, h: 'mid', fx: 'nauGlove', sfx: 'nauGlove' }],
    ev: [[3, 'nauBootUnstick']],
  },
  LCU: {
    name: 'Sem Chão', s: 3, a: 24, r: 24, multi: true, landEnds: true, landLag: 10,
    anim: [
      [0, 'nauUp2'], [1, { p: 'nauHeadW', hip: [0, -80] }, 'o'], [3, { p: 'nauHead', gh: 0.8 }, 'snap'], [7, { p: 'nauSpinA', rot: -40 }, 'o'],
      [9, { p: 'nauSpinA', rot: -120, gh: 0.7 }, 'snap'], [12, { p: 'nauSpinB', rot: -200 }, 'l'], [14, { p: 'nauSpinB', rot: -270, gh: 0.7 }, 'snap'], [18, { p: 'nauTuck', rot: -340 }, 'l'],
      [20, { p: 'nauBootsW', rot: -360, gh: 0.2 }, 'o'], [23, { p: 'nauStompDown', rot: -360, gh: 1 }, 'snap'], [28, { p: 'nauStompDown', rot: -360 }], [36, { p: 'nauFall', rot: -360, gh: 0 }, 'o'], [51, { p: 'nauFall', rot: -360 }, 'sine'],
    ],
    impulse: [[1, -640, 40], [14, -400, 30], [24, 1150, 20]],
    hits: [
      { f: 3, n: 3, seg: [NAU_HEAD, NAU_ARM], pad: 28, dmg: 18, stun: 28, kb: [30, -500], akb: [30, -500], stop: 3, h: 'mid', fx: 'nauHelmet', sfx: 'nauHelmet' },
      { f: 9, n: 2, seg: NAU_BOTH, pad: 26, dmg: 20, stun: 28, kb: [30, -480], akb: [30, -480], stop: 3, h: 'mid', fx: 'nauGlove', sfx: 'nauGlove' },
      { f: 14, n: 2, seg: NAU_BOTH, pad: 26, dmg: 22, stun: 28, kb: [30, -460], akb: [30, -460], stop: 3, h: 'mid', fx: 'nauGlove', sfx: 'nauGlove' },
      { f: 23, n: 4, seg: NAU_FEET, pad: 32, dmg: 60, stun: 40, kb: [140, 1150], akb: [140, 1150], gb: true, stop: 10, h: 'high', fx: 'nauHuge', sfx: 'nauClunk', big: 2 },
    ],
    ev: [[3, 'nauHelmetFx'], [7, 'nauSpinPuff'], [20, 'nauMagnetOn'], [23, 'nauBootsSlam']],
    script(M, F, O, f) { nauHoldRel(M, F, O, f, 4, 22, 30, 40, 0.42, 'nauAdrift'); },
    cancel: ['X'], cw: [24, 38],
  },

  // ---------- leve ← ----------
  LB2: {
    name: 'Puxão de Cabo', s: 8, a: 4, r: 17,
    anim: [[0, 'nauSlideBack'], [3, { p: 'nauPull2W', gh: 0.2 }, 'o'], [8, { p: 'nauPull2W', gh: 0.8 }, 'snap'], [11, { p: 'nauPull2', gh: 0.3 }, 'o'], [16, { p: 'nauPull2', gh: 0.5 }], [29, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [3, 420], [8, 140], [10, 0], [14, -120], [18, 0]],
    hits: [{ f: 8, n: 4, seg: NAU_ARM, pad: 24, dmg: 28, stun: 26, bstun: 12, kb: [0, 0], pullTo: 84, stop: 4, h: 'mid', fx: 'nauCable', sfx: 'nauCable' }],
    ev: [[8, 'nauCableWhip']],
  },
  LCB: {
    name: 'Volta do Cabo', s: 3, a: 31, r: 26, multi: true,
    anim: [
      [0, 'nauPull2'], [1, { p: 'nauPull2W', gh: 0.2 }, 'o'], [3, { p: 'nauLasso', gh: 0.8 }, 'snap'], [6, { p: 'nauOver', rot: 0, gh: 0.3 }, 'o'],
      [10, { p: 'nauOver', rot: 120, gh: 0.5 }, 'l'], [14, { p: 'nauOver', rot: 240, gh: 0.5 }, 'l'], [18, { p: 'nauLand', rot: 360, gh: 0.3, sq: 0.88 }, 'o'], [21, { p: 'nauYankW', rot: 360, gh: 0.6 }, 'snap'],
      [25, { p: 'nauYank', rot: 360, gh: 0.4 }, 'o'], [30, { p: 'nauYankW', rot: 360, gh: 0.3 }, 'o'], [33, { p: 'nauYankBlast', rot: 360, gh: 1 }, 'snap'], [40, { p: 'nauYankBlast', rot: 360 }], [48, { p: 'nauShoulderEnd', rot: 360, gh: 0 }, 'o'], [60, { p: 'ready', rot: 360 }, 'sine'],
    ],
    noPush: [3, 20],
    hits: [
      { f: 3, n: 3, seg: NAU_ARM, pad: 26, dmg: 18, stun: 44, bstun: 12, kb: [0, 0], stop: 4, h: 'mid', fx: 'nauCable', sfx: 'nauCable' },
      { f: 12, n: 3, box: [-160, -240, 320, 240], dmg: 20, stun: 40, bstun: 10, kb: [0, 0], stop: 3, h: 'mid', fx: 'nauCable', sfx: 'nauTaut' },
      { f: 21, n: 3, box: [-40, -200, 220, 200], dmg: 24, stun: 36, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'nauCable', sfx: 'nauReel' },
      { f: 33, n: 4, box: [-40, -220, 240, 220], dmg: 60, stun: 34, bstun: 16, kb: [960, -240], akb: [960, -260], wb: true, stop: 10, h: 'mid', fx: 'nauHuge', sfx: 'nauHeavy', big: 2 },
    ],
    ev: [[3, 'nauLassoFx'], [6, 'nauSpinPuff'], [21, 'nauCableSnap'], [33, 'nauYankFx']],
    script(M, F, O, f) {
      if (F.hitMask & 1) nauVault(M, F, O, f, 6, 12, 80, 160);
      if (f >= 3 && f <= 32 && (F.hitMask & 1) && O.st === 'hitstun' && O.hp > 0) { O.vx = 0; O.stunT = Math.max(O.stunT, O.sf + 8); }
    },
    cancel: ['X'], cw: [34, 50],
  },

  // ---------- chute parado ----------
  K2: {
    name: 'Bota de Volta', s: 7, a: 4, r: 17,
    anim: [[0, 'nauKick'], [3, { p: 'nauKickW', fB: [20, -40], fF: [30, 0] }, 'o'], [7, { p: 'nauSwitch', gh: 0.7 }, 'snap'], [11, { p: 'nauSwitch', gh: 0.3 }], [18, { p: 'nauKickW', gh: 0 }, 'o'], [28, 'ready', 'sine']],
    vel: [[0, 0], [3, 300], [8, 140], [11, 0]],
    hits: [{ f: 7, n: 4, seg: NAU_HEEL, pad: 22, dmg: 36, stun: 23, bstun: 13, kb: [340, 0], stop: 5, h: 'mid', fx: 'nauBoot', sfx: 'nauBoot' }],
  },
  KC: {
    name: 'Pedalada no Vácuo', s: 3, a: 31, r: 22, multi: true,
    anim: [
      [0, 'nauSwitch'], [1, { p: 'nauKickW', gh: 0.2 }, 'o'], [3, { p: 'nauVacA', gh: 0.7 }, 'snap'], [6, 'nauVacPuff', 'o'], [8, { p: 'nauVacB', gh: 0.7 }, 'snap'], [11, 'nauVacPuff', 'o'],
      [13, { p: 'nauVacA', gh: 0.7 }, 'snap'], [16, 'nauVacPuff', 'o'], [18, { p: 'nauVacB', gh: 0.7 }, 'snap'], [21, 'nauVacPuff', 'o'],
      [26, { p: 'nauDoubleW', gh: 0.3 }, 'o'], [30, { p: 'nauDouble', gh: 1 }, 'snap'], [36, 'nauDouble'], [44, { p: 'nauDoubleW', gh: 0 }, 'o'], [56, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 300], [3, 0], [4, -170], [6, 210], [8, 0], [9, -170], [11, 210], [13, 0], [14, -170], [16, 210], [18, 0], [19, -170], [21, 200], [23, 0], [28, 0], [29, 420], [33, 120], [36, 0]],
    hits: [
      { f: 3, n: 2, seg: NAU_LEG, pad: 30, dmg: 14, stun: 22, bstun: 8, kb: [40, 0], stop: 3, h: 'mid', fx: 'nauBoot', sfx: 'nauBoot' },
      { f: 8, n: 2, seg: NAU_HEEL, pad: 24, dmg: 14, stun: 22, bstun: 8, kb: [40, 0], stop: 3, h: 'mid', fx: 'nauBoot', sfx: 'nauBoot' },
      { f: 13, n: 2, seg: NAU_LEG, pad: 24, dmg: 16, stun: 22, bstun: 8, kb: [40, 0], stop: 3, h: 'mid', fx: 'nauBoot', sfx: 'nauBoot' },
      { f: 18, n: 2, seg: NAU_HEEL, pad: 24, dmg: 16, stun: 26, bstun: 8, kb: [40, 0], stop: 3, h: 'mid', fx: 'nauBoot', sfx: 'nauBoot' },
      { f: 30, n: 4, seg: NAU_FEET, pad: 30, dmg: 72, stun: 34, bstun: 16, kb: [980, -260], akb: [980, -280], wb: true, stop: 10, h: 'mid', fx: 'nauHuge', sfx: 'nauJet', big: 2 },
    ],
    ev: [[6, 'nauBackPuff'], [11, 'nauBackPuff'], [16, 'nauBackPuff'], [21, 'nauBackPuff'], [29, 'nauBackJets']],
    script(M, F, O, f) { nauHoldRel(M, F, O, f, 3, 28, 100, 0, 0.5, 'hitMid'); },
    cancel: ['X'], cw: [31, 48],
  },

  // ---------- chute → ----------
  KF2: {
    name: 'Sola Dupla', s: 7, a: 5, r: 18,
    anim: [[0, 'nauDouble'], [2, { p: 'nauFly2W', gh: 0.2 }, 'o'], [7, { p: 'nauFly2', gh: 0.7 }, 'snap'], [12, { p: 'nauFly2', gh: 0.3 }], [20, { p: 'nauClunk', gh: 0 }, 'o'], [30, 'ready', 'sine']],
    vel: [[0, 0], [2, 380], [8, 160], [12, 0]],
    hits: [{ f: 7, n: 5, seg: NAU_LEG_HIP, pad: 22, dmg: 38, stun: 24, bstun: 13, kb: [300, 0], stop: 5, h: 'mid', fx: 'nauBoot', sfx: 'nauBoot' }],
  },
  KCF: {
    name: 'Terceira Lei', s: 3, a: 27, r: 28, multi: true,
    anim: [
      [0, 'nauFly2'], [1, { p: 'nauDoubleW', gh: 0.2 }, 'o'], [3, { p: 'nauDouble', gh: 0.8 }, 'snap'], [6, { p: 'nauDoubleW', gh: 0.3 }, 'o'], [8, { p: 'nauDouble', gh: 0.8 }, 'snap'],
      [11, { p: 'nauLawFly', gh: 0.4 }, 'o'], [16, { p: 'nauLawFly', rot: -12 }, 'sine'], [19, { p: 'nauLawBack', rot: 0, gh: 0.5 }, 'snap'],
      [24, { p: 'nauDropKickW', gh: 0.6 }, 'o'], [28, { p: 'nauDropKick', gh: 1 }, 'snap'], [34, 'nauDropKick'], [42, { p: 'nauLand', gh: 0, sq: 0.86 }, 'o'], [48, { p: 'nauClunk', sq: 1 }, 'o'], [58, 'ready', 'sine'],
    ],
    vel: [[0, 0], [1, 160], [4, 40], [9, -700], [16, -300], [18, 0], [19, 900], [27, 700], [30, 200], [33, 0]],
    impulse: [[9, -380, -700], [20, -200, 900]],
    hits: [
      { f: 3, n: 2, seg: NAU_FEET, pad: 26, dmg: 18, stun: 34, bstun: 9, kb: [60, 0], stop: 3, h: 'mid', fx: 'nauBoot', sfx: 'nauBoot' },
      { f: 8, n: 2, seg: NAU_FEET, pad: 26, dmg: 20, stun: 34, bstun: 9, kb: [60, 0], stop: 4, h: 'mid', fx: 'nauBoot', sfx: 'nauBoot' },
      { f: 21, n: 3, box: [-20, -170, 200, 170], dmg: 18, stun: 30, bstun: 9, kb: [40, 0], stop: 3, h: 'mid', fx: 'nauCable', sfx: 'nauTaut' },
      { f: 28, n: 4, seg: NAU_FEET, pad: 32, dmg: 74, stun: 36, bstun: 16, kb: [1100, -240], akb: [1100, -260], wb: true, stop: 10, h: 'mid', fx: 'nauHuge', sfx: 'nauHeavy', big: 2 },
    ],
    ev: [[9, 'nauRecoilBurst'], [17, 'nauCableSnap'], [28, 'nauDropKickFx']],
    script(M, F, O, f) { nauPin(F, O, f, 3, 30); },
    cancel: ['X'], cw: [29, 44],
  },

  // ---------- chute ↓ ----------
  KD2: {
    name: 'Rasteira de Volta', s: 5, a: 4, r: 17,
    anim: [[0, 'nauSweep'], [2, { p: 'nauScoopW', gh: 0.2 }, 'o'], [5, { p: 'nauScoop', gh: 0.7 }, 'snap'], [9, { p: 'nauScoop', gh: 0.3 }], [16, { p: 'nauScoopW', gh: 0 }, 'o'], [26, 'ready', 'sine']],
    vel: [[0, 0], [2, 220], [6, 0]],
    hits: [{ f: 5, n: 4, seg: NAU_LEG, pad: 22, dmg: 36, stun: 24, bstun: 12, kb: [120, 0], stop: 4, h: 'low', fx: 'nauBoot', sfx: 'nauBoot' }],
  },
  KCD: {
    name: 'Âncora', s: 3, a: 28, r: 28, multi: true,
    anim: [
      [0, 'nauScoop'], [1, { p: 'nauSweepW', gh: 0.2 }, 'o'], [3, { p: 'nauRollKick', gh: 0.8 }, 'snap'], [7, 'nauSweepW', 'o'],
      [9, { p: 'nauAnchorSet', gh: 0.3 }, 'o'], [11, { p: 'nauAnchorSet', gh: 0.9, sq: 0.9 }, 'snap'], [15, { p: 'nauAnchorYank', gh: 0.3 }, 'o'], [18, { p: 'nauAnchorYank', gh: 0.8 }, 'snap'],
      [24, { p: 'nauStompW', gh: 0.3 }, 'o'], [28, { p: 'nauStompW', hip: [-2, -90] }], [30, { p: 'nauStomp', gh: 1, sq: 0.86 }, 'snap'], [36, 'nauStomp'], [46, { p: 'nauClunk', gh: 0 }, 'o'], [58, 'ready', 'sine'],
    ],
    vel: [[0, 0], [1, 260], [5, 60], [8, 0], [27, 0], [28, 260], [31, 0]],
    hits: [
      { f: 3, n: 3, seg: NAU_LEG, pad: 24, dmg: 16, stun: 30, bstun: 9, kb: [40, 0], stop: 3, h: 'low', fx: 'nauBoot', sfx: 'nauBoot' },
      { f: 11, n: 3, box: [30, -120, 150, 120], dmg: 20, stun: 30, bstun: 9, kb: [20, 0], stop: 4, h: 'low', fx: 'nauQuake', sfx: 'nauAnchor' },
      { f: 18, n: 3, box: [20, -160, 170, 160], dmg: 22, stun: 30, bstun: 10, kb: [-40, 0], stop: 4, h: 'mid', fx: 'nauCable', sfx: 'nauTaut' },
      { f: 30, n: 4, box: [20, -180, 190, 180], dmg: 70, stun: 36, bstun: 16, kb: [120, 950], akb: [120, 1050], kd: true, gb: true, stop: 10, h: 'high', fx: 'nauHuge', sfx: 'nauClunk', big: 2 },
    ],
    ev: [[11, 'nauAnchorFx'], [18, 'nauCableSnap'], [30, 'nauBootsSlam']],
    script(M, F, O, f) {
      if (f <= 6 && !(F.hitMask & 1)) chaseTo(F, O, 76, 700);
      nauHoldRel(M, F, O, f, 4, 29, 104, 0, 0.4, 'hitLow');
    },
    cancel: ['X'], cw: [32, 48],
  },

  // ---------- chute ↑ ----------
  KU2: {
    name: 'Degrau de Jato', s: 6, a: 4, r: 18, landEnds: true, landLag: 8,
    anim: [[0, 'nauKneeTop'], [2, { p: 'nauTuck', gh: 0.3 }, 'o'], [6, { p: 'nauAirUp', gh: 0.8 }, 'snap'], [10, { p: 'nauAirUp', gh: 0.3 }], [18, { p: 'nauFall', gh: 0 }, 'o'], [28, 'nauFall']],
    script(M, F, O, f) { if (f === 2) leapAfter(F, O, -1100, 260); },
    hits: [{ f: 6, n: 4, seg: NAU_LEG, pad: 24, dmg: 36, stun: 30, kb: [60, -760], akb: [60, -820], stop: 5, h: 'mid', fx: 'nauBoot', sfx: 'nauJet' }],
    ev: [[2, 'nauLiftJets']],
  },
  KCU: {
    name: 'Jato Vertical', s: 3, a: 27, r: 22, multi: true, landEnds: true, landLag: 10,
    anim: [
      [0, 'nauAirUp'], [1, { p: 'nauKnee', hF: [34, -12] }, 'o'], [3, { p: 'nauKneeTop', gh: 0.7 }, 'snap'], [8, 'nauTuck'],
      [10, { p: 'nauJetUpA', gh: 0.7 }, 'snap'], [14, 'nauTuck', 'o'], [17, { p: 'nauJetUpB', gh: 0.7 }, 'snap'], [21, { p: 'nauTuck', gh: 0.2 }, 'o'],
      [25, { p: 'nauBootsW', gh: 0.4 }, 'o'], [28, { p: 'nauBootsW', hip: [0, -98] }], [30, { p: 'nauStompDown', gh: 1 }, 'snap'], [36, 'nauStompDown'], [44, { p: 'nauFall', gh: 0 }, 'o'], [52, 'nauFall', 'sine'],
    ],
    impulse: [[1, -700, 30], [10, -420, 10], [17, -360, 10], [24, -300, 0], [32, 1000, 0]],
    hits: [
      { f: 3, n: 3, seg: NAU_LEG_HIP, pad: 30, dmg: 22, stun: 28, kb: [20, -460], akb: [20, -460], stop: 3, h: 'mid', fx: 'nauBoot', sfx: 'nauBoot' },
      { f: 10, n: 2, seg: NAU_LEG, pad: 26, dmg: 24, stun: 28, kb: [10, -420], akb: [10, -420], stop: 4, h: 'mid', fx: 'nauBoot', sfx: 'nauJet' },
      { f: 17, n: 2, seg: NAU_HEEL, pad: 26, dmg: 26, stun: 28, kb: [10, -400], akb: [10, -400], stop: 4, h: 'mid', fx: 'nauBoot', sfx: 'nauJet' },
      { f: 30, n: 4, seg: NAU_FEET, pad: 32, dmg: 60, stun: 36, kb: [80, 950], akb: [80, 1150], gb: true, stop: 10, h: 'high', fx: 'nauHuge', sfx: 'nauClunk', big: 2 },
    ],
    ev: [[1, 'nauLiftJets'], [10, 'nauLiftJets'], [17, 'nauLiftJets'], [25, 'nauMagnetOn'], [30, 'nauBootsSlam']],
    script(M, F, O, f) { nauHoldRel(M, F, O, f, 4, 29, 30, 62, 0.5, 'nauAdrift'); },
    cancel: ['X'], cw: [31, 44],
  },

  // ---------- chute ← ----------
  KB2: {
    name: 'Calcanhar de Mochila', s: 8, a: 4, r: 18,
    anim: [[0, { p: 'ready', turn: 2 }], [3, { p: 'nauKickW', turn: 2.5 }, 'i2'], [8, { p: 'nauHookKick', turn: 3, gh: 0.7 }, 'snap'], [12, { p: 'nauHookKick', turn: 3.1, gh: 0.3 }], [20, { p: 'ready', turn: 4, gh: 0 }, 'o'], [30, { p: 'ready', turn: 4 }]],
    vel: [[0, 0], [3, 640], [8, 120], [10, 0]],
    hits: [{ f: 8, n: 4, seg: [NAU_LEG, NAU_HEEL], pad: 26, dmg: 38, stun: 24, bstun: 15, kb: [0, 0], pullTo: 86, stop: 5, h: 'mid', fx: 'nauBoot', sfx: 'nauBoot' }],
  },
  KCB: {
    name: 'Cambalhota Lenta', s: 3, a: 32, r: 26, multi: true,
    anim: [
      [0, { p: 'ready', turn: 0 }], [2, { p: 'nauSweepW', gh: 0.2 }, 'o'], [5, { p: 'nauRollKick', gh: 0.9 }, 'snap'], [8, { p: 'nauRollAir', rot: -50, gh: 0.5 }, 'o'],
      [12, { p: 'nauRollAir', rot: -170, gh: 0.5 }, 'l'], [16, { p: 'nauRollAir', rot: -290, gh: 0.4 }, 'l'], [18, { p: 'nauLand', rot: -360, gh: 0.3, sq: 0.86 }, 'o'], [21, { p: 'nauClunk', rot: -360, gh: 0.8, sq: 1 }, 'snap'],
      [25, { p: 'nauMuleW', rot: -360, turn: 0.5 }, 'i2'], [31, { p: 'nauRollBack', rot: -360, turn: 1, gh: 1 }, 'snap'], [36, { p: 'nauRollBack', rot: -360, turn: 1.15, gh: 0.3 }], [44, { p: 'ready', rot: -360, turn: 2, gh: 0 }, 'o'], [61, { p: 'ready', rot: -360, turn: 2 }, 'sine'],
    ],
    vel: [[0, 0], [30, 0], [31, 240], [35, 0]],
    noPush: [3, 20],
    script(M, F, O, f) {
      if (F.hitMask & 1) nauVault(M, F, O, f, 6, 12, 74, 170);
      if (f >= 5 && f <= 30 && (F.hitMask & 1) && O.st === 'hitstun' && O.hp > 0) { O.vx = 0; O.stunT = Math.max(O.stunT, O.sf + 8); }
    },
    hits: [
      { f: 5, n: 4, seg: NAU_LEG_HIP, pad: 24, dmg: 24, stun: 44, bstun: 12, kb: [0, 0], stop: 4, h: 'low', fx: 'nauBoot', sfx: 'nauBoot' },
      { f: 21, n: 3, seg: NAU_LEG_HIP, pad: 28, dmg: 28, stun: 34, bstun: 12, kb: [0, 0], stop: 5, h: 'mid', fx: 'nauQuake', sfx: 'nauClunk' },
      { f: 31, n: 4, seg: NAU_HEEL_HIP, pad: 30, dmg: 76, stun: 34, bstun: 16, kb: [1020, -280], akb: [1020, -300], wb: true, stop: 10, h: 'mid', fx: 'nauHuge', sfx: 'nauHeavy', big: 2 },
    ],
    ev: [[5, 'nauSpinPuff'], [18, 'nauBootsLand'], [31, 'nauHeelBlast']],
    cancel: ['X'], cw: [32, 48],
  },
});
