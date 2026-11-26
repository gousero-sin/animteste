// Nauta — golpes por direção, os aéreos ↓ e o combo fluido neutro. Tudo com o peso do traje: o passo travado estala a
// bota antes da luva, a luva para cima sobe com o joelho, o toque de bota é rente. ↓ pesado (Martelo de Inércia) tem duas
// caras: travada, os dois punhos de cima; à deriva, ela gira o corpo inteiro e bate com as botas, e o recuo a joga longe.
// ← pesado (Cotovelo de Mochila) gira e bate com a mochila. O combo neutro é Um, Dois, Recuo: dois socos travada; no
// terceiro ela solta as botas, o soco a joga para trás, e o cabo a traz de volta com os dois pés.
'use strict';

Object.assign(CHAR_DEFS.nauta.poses, nauPoses({
  // passo travado: a bota descola, voa um palmo e estala; a luva sai no estalo
  nauStepW: { hip: [-12, -70], ln: -2, hd: 8, hF: [12, 10], hB: [-26, -8], fF: [30, -18], fB: [-46, 0], aux: 1, nk: 1 },
  nauStep: { hip: [22, -58], ln: 26, hd: -2, hF: [62, -8], hB: [-32, 8], fF: [72, 0], fB: [-44, 0], aux: 1, nk: 1 },
  nauStepEnd: { hip: [18, -56], ln: 26, hd: 4, hF: [52, 4], hB: [-28, 14], fF: [70, 0], fB: [-46, 0], aux: 1, nk: 1 },
  // luva para cima: desce e a luva sobe por baixo do queixo, o joelho junto
  nauUpW: { hip: [-4, -54], ln: 24, hd: 8, hF: [22, 30], hB: [-18, 10], fF: [42, 0], fB: [-40, 0], aux: 1, nk: 1 },
  nauUp: { hip: [16, -78], ln: 2, hd: -14, hF: [52, -32], hB: [-22, 6], fF: [46, 0], fB: [-36, 0], aux: 1, nk: 1 },
  nauUpTop: { hip: [10, -84], ln: -8, hd: -18, hF: [34, -54], hB: [-24, 8], fF: [42, 0], fB: [-34, 0], aux: 1, nk: 1 },
  // toque de bota: a bota da frente desliza rente e bate no tornozelo
  nauTapW: { hip: [-10, -60], ln: 12, hd: 6, hF: [30, 10], hB: [-28, 4], fF: [36, -8], fB: [-44, 0], aux: 1, nk: 0 },
  nauTap: { hip: [-6, -56], ln: 4, hd: 6, hF: [34, 6], hB: [-32, -2], fF: [96, -2], fB: [-36, 0], aux: 1, nk: 0 },
  // costas da luva: tapa de costas e ela escorrega para trás
  nauBackW: { hip: [-4, -70], ln: 2, hd: 4, hF: [-6, -24], hB: [-24, 4], fF: [38, 0], fB: [-38, 0], aux: 0 },
  nauBackhand: { hip: [-2, -68], ln: 16, hd: 0, hF: [62, -16], hB: [-30, 10], fF: [38, 0], fB: [-46, 0], aux: 0 },
  nauSlideBack: { hip: [-22, -64], ln: -10, hd: 8, hF: [40, -6], hB: [-36, -14], fF: [26, 0], fB: [-50, 0], aux: 0 },
  // martelo de inércia, travada: os dois punhos sobem e caem juntos
  nauHammerW: { hip: [-6, -84], ln: -14, hd: -10, hF: [18, -60], hB: [2, -58], fF: [36, 0], fB: [-42, 0], aux: 1, nk: 1 },
  nauHammer: { hip: [20, -50], ln: 40, hd: 8, hF: [58, 24], hB: [46, 30], fF: [62, 0], fB: [-50, 0], aux: 1, nk: 1 },
  nauHammerEnd: { hip: [14, -46], ln: 36, hd: 12, hF: [48, 36], hB: [34, 40], fF: [60, 0], fB: [-50, 0], aux: 1, nk: 1 },
  // martelo à deriva: encolhe, gira o corpo inteiro e as duas botas batem para a frente
  nauSpinW: { hip: [0, -92], ln: 30, hd: 12, hF: [26, 16], hB: [12, 20], fF: [24, -46], fB: [6, -40], aux: 1, nk: 1 },
  nauSpinBoots: { hip: [0, -90], ln: -36, hd: 14, hF: [-10, -30], hB: [-30, -20], fF: [86, -48], fB: [80, -36], aux: 1, nk: 1 },
  // cotovelo de mochila: vira de costas e a mochila entra com o cotovelo
  nauPackW: { hip: [-6, -68], ln: -6, hd: 4, hF: [24, -18], hB: [-20, -22], fF: [36, 0], fB: [-42, 0], aux: 1, nk: 1 },
  nauPack: { hip: [-16, -64], ln: -24, hd: 10, hF: [-30, -6], hB: [-36, -14], fF: [30, 0], fB: [-56, 0], aux: 1, nk: 1 },
  // bota dupla: deita para trás e as duas solas empurram
  nauDoubleW: { hip: [-8, -84], ln: -10, hd: 6, hF: [28, -10], hB: [-30, -4], fF: [30, -46], fB: [10, -38], aux: 1, nk: 1 },
  nauDouble: { hip: [-6, -86], ln: -30, hd: 14, hF: [-2, 10], hB: [-36, 2], fF: [92, -54], fB: [84, -38], aux: 1, nk: 1 },
  // joelho de traje
  nauKneeW: { hip: [-2, -62], ln: 16, hd: 0, hF: [28, 18], hB: [-14, 22], fF: [36, 0], fB: [-36, 0], aux: 1, nk: 1 },
  nauKnee: { hip: [8, -92], ln: -20, hd: -10, hF: [20, -36], hB: [-28, 6], fF: [54, -62], fB: [-10, -6], aux: 1, nk: 1 },
  nauKneeTop: { hip: [8, -96], ln: -26, hd: -14, hF: [10, -50], hB: [-30, 2], fF: [46, -84], fB: [-10, -10], aux: 1, nk: 1 },
  // coice de mochila: vira e o calcanhar sai reto para trás
  nauMuleW: { hip: [-4, -82], ln: -6, hd: 0, hF: [26, 4], hB: [-30, -4], fF: [30, -46], fB: [-10, 0] },
  nauMule: { hip: [6, -80], ln: 26, hd: 10, hF: [18, 22], hB: [-6, 26], fF: [24, 0], fB: [-98, -78], aux: 1, nk: 1 },
  // no ar ↓
  nauAirDownW: { hip: [0, -92], ln: -10, hd: 0, hF: [20, -30], hB: [-24, 0], fF: [20, -36], fB: [-12, -22] },
  nauAirDown: { hip: [0, -88], ln: 26, hd: 10, hF: [54, 30], hB: [-30, 10], fF: [22, -34], fB: [-14, -16], aux: 1 },
  nauDropW: { hip: [0, -94], ln: -6, hd: -10, hF: [26, -54], hB: [-24, -52], fF: [20, -42], fB: [-10, -30], aux: 1, nk: 1 },
  nauDrop: { hip: [0, -84], ln: 20, hd: 16, hF: [40, 26], hB: [-28, 30], fF: [20, -6], fB: [-16, -8], aux: 1, nk: 1 },
  nauTip: { hip: [0, -88], ln: -26, hd: 14, hF: [-6, -30], hB: [-40, -14], fF: [62, 16], fB: [-16, -36], aux: 1, nk: 1 },
  // ---- um, dois, recuo ----
  nauOne: { hip: [12, -60], ln: 18, hd: -2, hF: [62, -12], hB: [-18, 14], fF: [58, 0], fB: [-44, 0], aux: 1, nk: 1 },
  nauTwo: { hip: [14, -60], ln: 22, hd: 0, hF: [-6, 16], hB: [60, -10], fF: [58, 0], fB: [-44, 0], aux: 1, nk: 1 },
  nauThree: { hip: [22, -62], ln: 26, hd: -4, hF: [62, -18], hB: [-30, 16], fF: [60, -10], fB: [-36, -6], aux: 1, nk: 1 },
  nauFlyBack: { hip: [-10, -90], ln: -24, hd: 14, hF: [44, -26], hB: [-36, -30], fF: [30, -34], fB: [6, -30], aux: 0, nk: 0 },
  nauDropKickW: { hip: [0, -92], ln: 30, hd: 10, hF: [20, 14], hB: [8, 18], fF: [30, -48], fB: [14, -42], aux: 1, nk: 1 },
  nauDropKick: { hip: [0, -86], ln: -40, hd: 16, hF: [-14, -30], hB: [-34, -20], fF: [92, -42], fB: [86, -28], aux: 1, nk: 1 },
}));

// o oponente fica onde está (sem empurrão) enquanto a coreografia dela acontece
function nauPin(F, O, f, f0, f1) {
  if (f < f0 || f > f1 || !(F.hitMask & 1) || O.st !== 'hitstun' || O.hp <= 0) return;
  O.vx = 0; O.stunT = Math.max(O.stunT, O.sf + 8);
}

Object.assign(MOVES.nauta, {
  LF: {
    name: 'Passo Travado', s: 7, a: 3, r: 13,
    anim: [[0, 'ready'], [3, 'nauStepW', 'o'], [7, { p: 'nauStep', gh: 0.6, sq: 0.9 }, 'snap'], [10, { p: 'nauStep', gh: 0.3 }], [16, { p: 'nauStepEnd', gh: 0 }, 'o'], [23, 'ready', 'sine']],
    vel: [[0, 0], [3, 520], [8, 180], [11, 0]],
    hits: [{ f: 7, n: 3, seg: NAU_ARM, pad: 18, dmg: 36, stun: 19, bstun: 11, kb: [230, 0], stop: 4, h: 'mid', fx: 'nauGlove', sfx: 'nauClunk' }],
    ev: [[7, 'nauStepClunk']],
  },
  LU: {
    name: 'Luva para Cima', s: 6, a: 4, r: 14,
    anim: [[0, 'ready'], [3, 'nauUpW', 'o'], [6, { p: 'nauUp', gh: 0.6 }, 'snap'], [9, { p: 'nauUpTop', gh: 0.5 }], [14, { p: 'nauUpTop', gh: 0 }], [24, 'ready', 'sine']],
    vel: [[0, 0], [3, 250], [7, 40], [9, 0]],
    hits: [{ f: 6, n: 4, seg: NAU_ARM, pad: 20, dmg: 34, stun: 22, bstun: 11, kb: [60, -560], akb: [60, -640], stop: 4, h: 'high', fx: 'nauGlove', sfx: 'nauGlove' }],
    ev: [[6, 'nauGloveFx']],
  },
  LD: {
    name: 'Toque de Bota', s: 6, a: 3, r: 13,
    anim: [[0, 'ready'], [3, 'nauTapW', 'o'], [6, { p: 'nauTap', gh: 0.5 }, 'snap'], [9, 'nauTap'], [15, 'nauTapW', 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 180], [7, 0]],
    hits: [{ f: 6, n: 3, seg: NAU_LEG, pad: 18, dmg: 32, stun: 18, bstun: 11, kb: [170, 0], stop: 4, h: 'low', fx: 'nauBoot', sfx: 'nauBoot' }],
    ev: [[6, 'nauSweepFx']],
  },
  LB: {
    name: 'Costas da Luva', s: 5, a: 4, r: 15,
    anim: [[0, 'ready'], [2, 'nauBackW', 'o'], [5, { p: 'nauBackhand', gh: 0.7 }, 'snap'], [9, { p: 'nauBackhand', gh: 0.3 }], [14, { p: 'nauSlideBack', gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 320], [5, 120], [6, -80], [9, -380], [14, -100], [17, 0]],
    hits: [{ f: 5, n: 4, seg: NAU_ARM, pad: 20, dmg: 32, stun: 18, bstun: 12, kb: [280, 0], stop: 4, h: 'high', fx: 'nauGlove', sfx: 'nauGlove' }],
    ev: [[9, 'nauSlideFx']],
  },
  // martelo de inércia: travada, os dois punhos de cima; à deriva (no ar), gira e bate com as botas
  HD: {
    name: 'Martelo de Inércia', s: 14, a: 5, r: 22,
    desc: 'Travada: os dois punhos sobem e caem juntos e derrubam. À deriva: ela gira o corpo inteiro e bate com as duas botas; o recuo do pesado a joga longe.',
    anim: [[0, 'ready'], [7, { p: 'nauHammerW', gh: 0.2 }, 'o'], [11, { p: 'nauHammerW', hip: [-4, -88] }], [14, { p: 'nauHammer', gh: 1 }, 'snap'], [19, { p: 'nauHammer', gh: 0.3 }], [28, 'nauHammerEnd', 'o'], [41, 'ready', 'sine']],
    hits: [{ f: 14, n: 5, box: [10, -130, 160, 130], dmg: 72, stun: 24, bstun: 14, kb: [280, -300], kd: true, stop: 8, h: 'high', fx: 'nauHeavy', sfx: 'nauHeavy', big: 1, g: 28, chip: 4 }],
    ev: [[7, 'nauSuitCreak'], [14, 'nauHammerFx']],
    script: nauHdScript,
  },
  HB: {
    name: 'Cotovelo de Mochila', s: 13, a: 5, r: 20,
    anim: [
      [0, 'ready'], [5, { p: 'nauPackW', turn: 0, gh: 0.2 }, 'o'], [10, { p: 'nauPackW', turn: 0.7, gh: 0.4 }, 'i2'], [13, { p: 'nauPack', turn: 1, gh: 1 }, 'snap'],
      [18, { p: 'nauPack', turn: 1.05, gh: 0.4 }], [26, { p: 'nauPackW', turn: 1.6 }, 'o'], [38, { p: 'ready', turn: 2 }, 'sine'],
    ],
    vel: [[0, 0], [8, 180], [15, 60], [19, 0]],
    hits: [{ f: 13, n: 5, box: [0, -150, 120, 100], dmg: 80, stun: 26, bstun: 16, kb: [720, -240], wb: true, stop: 9, h: 'mid', fx: 'nauHeavy', sfx: 'nauHeavy', big: 1, chip: 3 }],
    ev: [[10, 'nauPackSwing']],
  },
  KF: {
    name: 'Bota Dupla', s: 8, a: 5, r: 18,
    anim: [[0, 'ready'], [3, 'nauDoubleW', 'o'], [8, { p: 'nauDouble', gh: 0.7 }, 'snap'], [13, { p: 'nauDouble', gh: 0.3 }], [21, { p: 'nauDoubleW', gh: 0 }, 'o'], [31, 'ready', 'sine']],
    vel: [[0, 0], [3, 120], [6, 380], [12, 140], [16, 0]],
    hits: [{ f: 8, n: 5, seg: NAU_FEET, pad: 20, dmg: 56, stun: 24, bstun: 14, kb: [560, 0], stop: 6, h: 'mid', fx: 'nauBoot', sfx: 'nauBoot', big: 1 }],
    ev: [[8, 'nauBootArc']],
  },
  KU: {
    name: 'Joelho de Traje', s: 8, a: 5, r: 22, landEnds: true, landLag: 8,
    anim: [[0, 'ready'], [4, 'nauKneeW', 'o'], [8, { p: 'nauKnee', gh: 0.7 }, 'snap'], [12, { p: 'nauKneeTop', gh: 0.4 }], [20, { p: 'nauFall', gh: 0 }, 'o'], [35, 'ready', 'sine']],
    vel: [[0, 0], [3, 240], [8, 60]],
    impulse: [[8, -720, 60]],
    hits: [{ f: 8, n: 5, seg: NAU_LEG_HIP, pad: 22, dmg: 52, stun: 30, kb: [70, -1120], akb: [70, -1060], stop: 6, h: 'mid', fx: 'nauBoot', sfx: 'nauBoot', big: 1 }],
    ev: [[8, 'nauBootArc']],
    jc: true, cw: [8, 26],
  },
  KB: {
    name: 'Coice de Mochila', s: 9, a: 5, r: 19,
    anim: [[0, 'ready'], [5, { p: 'nauMuleW', turn: 0.5 }, 'i2'], [9, { p: 'nauMule', turn: 1, gh: 0.7 }, 'snap'], [14, { p: 'nauMule', turn: 1.15, gh: 0.3 }], [21, { p: 'ready', turn: 2, gh: 0 }, 'o'], [33, { p: 'ready', turn: 2 }, 'sine']],
    hits: [{ f: 9, n: 5, seg: NAU_HEEL, pad: 20, dmg: 56, stun: 24, bstun: 15, kb: [560, 0], stop: 6, h: 'high', fx: 'nauBoot', sfx: 'nauBoot', big: 1 }],
    ev: [[9, 'nauBootArc']],
  },
  // ---------- no ar ↓ ----------
  JLD: {
    name: 'Luva que Desce', s: 5, a: 4, r: 11, air: true, landLag: 5,
    anim: [[0, 'nauFall'], [3, 'nauAirDownW', 'o'], [5, { p: 'nauAirDown', gh: 0.5 }, 'snap'], [9, 'nauAirDown'], [20, 'nauFall', 'sine']],
    hits: [{ f: 5, n: 4, seg: NAU_ARM, pad: 20, dmg: 32, stun: 18, kb: [150, -100], akb: [150, 320], stop: 4, h: 'high', fx: 'nauGlove', sfx: 'nauGlove' }],
    cancel: ['JK', 'JH', 'JS', 'JKD', 'JHD', 'JSD'], cw: [5, 16],
  },
  JHD: {
    name: 'Queda de Traje', s: 8, a: 14, r: 12, air: true, landEnds: true, landLag: 12,
    anim: [[0, 'nauFall'], [5, { p: 'nauDropW', gh: 0.3 }, 'o'], [8, { p: 'nauDrop', gh: 1 }, 'snap'], [22, { p: 'nauDrop', gh: 0.5 }], [34, { p: 'nauFall', gh: 0 }, 'sine']],
    impulse: [[8, 1600, 60]],
    hits: [{ f: 8, n: 14, seg: [NAU_ARM, NAU_LEG], pad: 22, dmg: 60, stun: 24, bstun: 16, kb: [200, -300], akb: [120, 1050], gb: true, stop: 8, h: 'high', fx: 'nauHeavy', sfx: 'nauHeavy', big: 1 }],
    onLand(M, F, O) { spawnProjectile(M, F, O, 'nauQuake', { r: 80 }); emit(M, 'mvfx', F, { name: 'nauBootsLand', o: {}, mv: 'JHD' }); },
  },
  JKD: {
    name: 'Bota de Ponta', s: 6, a: 16, r: 10, air: true, landEnds: true, landLag: 8,
    anim: [[0, 'nauFall'], [4, { p: 'nauTuck' }, 'o'], [6, { p: 'nauTip', gh: 0.7 }, 'snap'], [22, { p: 'nauTip', gh: 0.4 }], [32, 'nauFall', 'sine']],
    impulse: [[6, 1100, 820]],
    hitBounce: [240, 760],
    hits: [{ f: 6, n: 16, seg: NAU_LEG, pad: 22, dmg: 44, stun: 22, bstun: 14, kb: [300, -160], akb: [260, 600], stop: 5, h: 'high', fx: 'nauBoot', sfx: 'nauBoot' }],
  },
  // ---------- combo fluido neutro: Um, Dois, Recuo ----------
  LC: {
    name: 'Um, Dois, Recuo', s: 3, a: 31, r: 24, multi: true,
    anim: [
      [0, 'nauFore'], [1, { p: 'nauJabW', gh: 0.2 }, 'o'], [3, { p: 'nauOne', gh: 0.7 }, 'snap'], [6, 'nauOne'],
      [8, { p: 'nauForeW', gh: 0.2 }, 'o'], [10, { p: 'nauTwo', gh: 0.7 }, 'snap'], [13, 'nauTwo'],
      [15, { p: 'nauPunchW', gh: 0.3 }, 'o'], [17, { p: 'nauThree', gh: 1 }, 'snap'], [21, { p: 'nauFlyBack', gh: 0.4 }, 'o'], [27, { p: 'nauFlyBack', rot: -16 }, 'sine'],
      [30, { p: 'nauDropKickW', gh: 0.3 }, 'o'], [33, { p: 'nauDropKick', gh: 1 }, 'snap'], [38, 'nauDropKick'], [45, { p: 'nauLand', gh: 0, sq: 0.86 }, 'o'], [50, { p: 'nauClunk', sq: 1 }, 'o'], [58, 'ready', 'sine'],
    ],
    vel: [[0, 0], [1, 120], [4, 40], [8, 110], [11, 30], [15, 60], [18, -560], [24, -320], [28, 0], [29, 720], [34, 300], [37, 0]],
    impulse: [[18, -420, -560], [29, -120, 720]],
    hits: [
      { f: 3, n: 3, seg: NAU_ARM, pad: 20, dmg: 18, stun: 24, bstun: 9, kb: [40, 0], stop: 3, h: 'mid', fx: 'nauGlove', sfx: 'nauGlove' },
      { f: 10, n: 3, seg: NAU_BACK, pad: 20, dmg: 18, stun: 24, bstun: 9, kb: [40, 0], stop: 3, h: 'mid', fx: 'nauGlove', sfx: 'nauGlove' },
      { f: 17, n: 3, seg: NAU_ARM, pad: 24, dmg: 24, stun: 34, bstun: 10, kb: [20, 0], stop: 4, h: 'mid', fx: 'nauHeavy', sfx: 'nauUnlock' },
      { f: 33, n: 4, seg: NAU_FEET, pad: 30, dmg: 62, stun: 36, bstun: 16, kb: [900, -340], akb: [900, -360], wb: true, stop: 10, h: 'mid', fx: 'nauHuge', sfx: 'nauTaut', big: 2 },
    ],
    ev: [[3, 'nauGloveFx'], [17, 'nauRecoilBurst'], [27, 'nauCableSnap'], [33, 'nauDropKickFx']],
    script(M, F, O, f) { nauPin(F, O, f, 3, 34); },
    cancel: ['X'], cw: [34, 50],
  },
});

// martelo à deriva: encolhe, o corpo inteiro gira devagar (rot) e as duas botas batem; depois boia e se endireita
CHAR_DEFS.nauta.anims.nauHammerDrift = {
  k: [
    [0, 'nauDrift'], [6, { p: 'nauSpinW', rot: -40 }, 'o'], [11, { p: 'nauSpinW', rot: -70, gh: 0.3 }, 'i2'], [14, { p: 'nauSpinBoots', rot: -100, gh: 1 }, 'snap'],
    [19, { p: 'nauSpinBoots', rot: -112, gh: 0.4 }], [28, { p: 'nauDrift', rot: -60 }, 'o'], [41, { p: 'nauDrift', rot: 0 }, 'sine'],
  ],
  blend: 2,
};
