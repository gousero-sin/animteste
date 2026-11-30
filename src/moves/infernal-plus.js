// Carcereiro do Inferno — golpes por direção, aéreos de ↓ e o combo neutro (Revista).
//   → leve  Empurrão de Grade     ↑ leve  Gancho no Queixo (lança curto)   ↓ leve  Gancho no Calcanhar (baixo)
//   ← leve  Puxa pela Gola (traz)  → chute Pontapé de Porta                 ↑ chute Joelho de Cela (lança)
//   ← chute Calcanhar de Ronda     no ar ↓: leve Gancho a Pique · pesado Queda da Bola · chute Pisão do Carcereiro
//   leve × 3  Revista: dois toques de gancho, alto e baixo, como quem revista; fisga o pulso, torce o braço do rival
//             para as costas, fecha a manilha com um estalo e o empurra para a frente. PRENDE.
'use strict';

Object.assign(CRC_DEF.poses, crcPoses({
  // empurrão de grade: os dois antebraços de ferro juntos, como quem fecha uma grade no peito do outro
  crcShoveW: { hip: [-8, -76], ln: 2, hd: 6, hF: [16, -8], hB: [10, 4], fF: [34, 0], fB: [-40, 0] },
  crcShove: { hip: [18, -72], ln: 22, hd: 2, hF: [58, -14], hB: [54, 6], fF: [56, 0], fB: [-40, -2] },
  crcShoveEnd: { hip: [14, -74], ln: 16, hd: 4, hF: [46, 0], hB: [40, 14], fF: [54, 0], fB: [-40, 0] },
  // gancho no queixo: a ponta do gancho sobe rente ao peito do rival
  crcChinW: { hip: [-2, -62], ln: 22, hd: 6, hF: [30, 36], hB: [-18, 36], fF: [38, 0], fB: [-38, 0], cl: 30, ca: 60 },
  crcChin: { hip: [8, -84], ln: -4, hd: -8, hF: [44, -40], hB: [-22, 30], fF: [36, 0], fB: [-30, 0], cl: 40, ca: -80 },
  // gancho no calcanhar: agacha e fisga baixo
  crcHeelW: { hip: [-4, -56], ln: 26, hd: 6, hF: [22, 30], hB: [-12, 40], fF: [36, 0], fB: [-40, 0], cl: 34, ca: 140 },
  crcHeel: { hip: [8, -48], ln: 36, hd: 0, hF: [58, 42], hB: [-10, 42], fF: [56, 0], fB: [-40, 0], cl: 50, ca: 20 },
  // puxa pela gola: o gancho passa por trás do pescoço do rival e volta
  crcCollarW: { hip: [8, -76], ln: 18, hd: 2, hF: [60, -22], hB: [-18, 34], fF: [46, 0], fB: [-38, 0], cl: 60, ca: -10 },
  crcCollar: { hip: [-10, -72], ln: -4, hd: 8, hF: [26, -6], hB: [-22, 32], fF: [40, 0], fB: [-44, 0], cl: 50, ca: 0 },
  // pontapé de porta: a sola inteira, de frente, com o corpo jogado para trás
  crcDoorW: { hip: [-10, -82], ln: -10, hd: 10, hF: [28, 10], hB: [-18, 28], fF: [26, -52], fB: [-14, 0] },
  crcDoor: { hip: [0, -80], ln: -26, hd: 16, hF: [16, 20], hB: [-26, 26], fF: [92, -74], fB: [-10, 0] },
  // joelho de cela: sobe o joelho com as mãos na gola do rival
  crcKneeW: { hip: [-4, -70], ln: 10, hd: 6, hF: [40, -10], hB: [34, 0], fF: [30, 0], fB: [-36, 0] },
  crcKnee: { hip: [12, -92], ln: -2, hd: -4, hF: [36, 6], hB: [30, 14], fF: [50, -52], fB: [-16, 0] },
  // calcanhar de ronda: meia-volta e o calcanhar de trás entra reto
  crcBackKickW: { hip: [-4, -78], ln: 16, hd: 6, hF: [24, 14], hB: [-20, 22], fF: [34, 0], fB: [-30, -18] },
  crcBackKick: { hip: [-6, -80], ln: 36, hd: -10, hF: [-26, 24], hB: [-40, 10], fF: [-14, 0], fB: [88, -70] },
  // no ar, para baixo
  crcPikeW: { hip: [0, -90], ln: 10, hd: 6, hF: [14, -30], hB: [-24, 14], fF: [18, -40], fB: [-12, -22], cl: 40, ca: -80 },
  crcPike: { hip: [0, -88], ln: 26, hd: 2, hF: [40, 44], hB: [-28, 8], fF: [-6, -44], fB: [-26, -30], cl: 56, ca: 78 },
  crcDropBallW: { hip: [0, -92], ln: -16, hd: 6, hF: [28, -10], hB: [0, -62], fF: [20, -36], fB: [-14, -20], bl: 92, ba: -100 },
  crcDropBall: { hip: [0, -88], ln: 22, hd: 4, hF: [24, 10], hB: [22, 58], fF: [-10, -46], fB: [-28, -32], bl: 96, ba: 84, glow: 0.4 },
  crcTrampleW: { hip: [0, -90], ln: 6, hd: 8, hF: [26, -14], hB: [-26, 6], fF: [18, -50], fB: [-10, -44] },
  crcTrample: { hip: [0, -88], ln: -8, hd: 14, hF: [30, -26], hB: [-30, -16], fF: [14, 0], fB: [-4, -8] },
  // Revista: o toque alto, o toque baixo, a torção do braço e o empurrão
  crcFriskHi: { hip: [8, -78], ln: 16, hd: 2, hF: [58, -24], hB: [-18, 34], fF: [44, 0], fB: [-38, 0], cl: 34, ca: -20 },
  crcFriskLo: { hip: [10, -66], ln: 28, hd: 6, hF: [54, 30], hB: [-16, 36], fF: [48, 0], fB: [-40, 0], cl: 34, ca: 40 },
  crcTwistW: { hip: [14, -74], ln: 18, hd: 4, hF: [56, 4], hB: [40, 10], fF: [50, 0], fB: [-36, 0], cl: 24, ca: 0 },
  crcTwist: { hip: [10, -70], ln: 6, hd: 10, hF: [34, 30], hB: [52, -8], fF: [48, 0], fB: [-40, 0], glow: 0.5 },
}));

Object.assign(MOVES.infernal, {
  LF: {
    name: 'Empurrão de Grade', s: 8, a: 3, r: 13,
    anim: [[0, 'ready'], [5, 'crcShoveW', 'o'], [8, { p: 'crcShove', gh: 0.4 }, 'snap'], [11, 'crcShove'], [16, 'crcShoveEnd', 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [4, 360], [9, 120], [11, 0]],
    hits: [{ f: 8, n: 3, seg: [CRC_FIST, CRC_CUFF], pad: 20, dmg: 36, stun: 20, bstun: 12, kb: [330, 0], stop: 5, h: 'mid', fx: 'crcIron', sfx: 'crcRattle' }],
    ev: [[8, 'crcCuffFx']],
    cancel: ['K', 'KF', 'H', 'HF', 'S', 'X'], cw: [8, 18],
  },
  LU: {
    name: 'Gancho no Queixo', s: 7, a: 4, r: 16,
    anim: [[0, 'ready'], [4, 'crcChinW', 'o'], [7, { p: 'crcChin', gh: 0.6 }, 'snap'], [11, 'crcChin'], [18, { p: 'crcSkyEnd', cl: 40, ca: 20 }, 'o'], [27, 'ready', 'sine']],
    vel: [[0, 0], [4, 220], [8, 0]],
    hits: [{ f: 7, n: 4, seg: CRC_HOOK, pad: 20, dmg: 36, stun: 28, bstun: 12, kb: [40, -720], stop: 5, h: 'high', fx: 'crcIron', sfx: 'crcHook', jp: 0 }],
    ev: [[7, 'crcHookFx']],
    jc: true, cancel: ['K', 'KU', 'H', 'HU', 'S', 'X'], cw: [7, 19],
  },
  LD: {
    name: 'Gancho no Calcanhar', s: 6, a: 3, r: 12,
    anim: [[0, 'ready'], [3, 'crcHeelW', 'o'], [6, { p: 'crcHeel', gh: 0.4 }, 'snap'], [9, 'crcHeel'], [14, 'crcHeelW', 'o'], [21, 'ready', 'sine']],
    vel: [[0, 0], [3, 200], [7, 0]],
    hits: [{ f: 6, n: 3, seg: CRC_HOOK, pad: 16, dmg: 32, stun: 19, bstun: 11, kb: [170, 0], stop: 4, h: 'low', fx: 'crcIron', sfx: 'crcHook' }],
    ev: [[6, 'crcHookFx']],
    cancel: ['K', 'KD', 'H', 'S', 'X'], cw: [6, 15],
  },
  LB: {
    name: 'Puxa pela Gola', s: 8, a: 3, r: 15,
    anim: [[0, 'ready'], [5, { p: 'crcCollarW', gh: 0.3 }, 'o'], [8, { p: 'crcCollar', gh: 0.5 }, 'snap'], [11, 'crcCollar'], [18, { p: 'crcCollar', hF: [30, 10], cl: 44, ca: 40 }, 'o'], [26, 'ready', 'sine']],
    vel: [[0, 0], [3, 200], [6, 0], [8, -160], [12, 0]],
    hits: [{ f: 8, n: 3, seg: CRC_HOOK, pad: 24, dmg: 34, stun: 24, bstun: 12, kb: [0, 0], pullTo: 80, stop: 5, h: 'mid', fx: 'crcIron', sfx: 'crcHook' }],
    ev: [[8, 'crcHookFx']],
    cancel: ['K', 'KB', 'H', 'S', 'X'], cw: [8, 20],
  },
  KF: {
    name: 'Pontapé de Porta', s: 10, a: 4, r: 17,
    anim: [[0, 'ready'], [6, 'crcDoorW', 'o'], [10, { p: 'crcDoor', gh: 0.6 }, 'snap'], [14, 'crcDoor'], [20, { p: 'crcDoorW', gh: 0 }, 'o'], [31, 'ready', 'sine']],
    vel: [[0, 0], [5, 420], [10, 160], [13, 0]],
    hits: [{ f: 10, n: 4, seg: CRC_LEG_HIP, pad: 22, dmg: 58, stun: 22, bstun: 14, kb: [470, 0], stop: 7, h: 'mid', fx: 'crcBoot', sfx: 'crcBoot', big: 1 }],
    ev: [[5, 'crcStepFx'], [10, 'crcBootFx']],
    cancel: ['H', 'HF', 'S', 'X'], cw: [10, 22],
  },
  KU: {
    name: 'Joelho de Cela', s: 8, a: 3, r: 18,
    anim: [[0, 'ready'], [5, 'crcKneeW', 'o'], [8, { p: 'crcKnee', gh: 0.6 }, 'snap'], [11, 'crcKnee'], [18, { p: 'crcApex', gh: 0 }, 'o'], [29, 'ready', 'sine']],
    vel: [[0, 0], [4, 300], [9, 0]],
    hits: [{ f: 8, n: 3, seg: [CRC_KNEE, CRC_FIST], pad: 22, dmg: 54, stun: 30, bstun: 13, kb: [50, -1020], stop: 7, h: 'high', fx: 'crcBoot', sfx: 'crcBoot', big: 1, jp: 0 }],
    ev: [[8, 'crcBootFx']],
    jc: true, cancel: ['H', 'HU', 'S', 'X'], cw: [8, 21],
  },
  KB: {
    name: 'Calcanhar de Ronda', s: 11, a: 4, r: 19,
    anim: [[0, 'ready'], [6, { p: 'crcBackKickW', turn: 0.5 }, 'o'], [11, { p: 'crcBackKick', turn: 1, gh: 0.7 }, 'snap'], [15, { p: 'crcBackKick', turn: 1 }], [23, { p: 'crcBackKickW', turn: 1.6, gh: 0 }, 'o'], [34, { p: 'ready', turn: 2 }, 'sine']],
    vel: [[0, 0], [6, 260], [12, 0]],
    hits: [{ f: 11, n: 4, box: [10, -150, 130, 100], dmg: 60, stun: 24, bstun: 14, kb: [360, 0], stop: 7, h: 'mid', fx: 'crcBoot', sfx: 'crcBoot', big: 1 }],
    ev: [[11, 'crcBootFx']],
    cancel: ['H', 'S', 'X'], cw: [11, 24],
  },
  // ---------- no ar, para baixo ----------
  JLD: {
    name: 'Gancho a Pique', s: 6, a: 3, r: 13, air: true, landLag: 6,
    anim: [[0, 'crcApex'], [3, 'crcPikeW', 'o'], [6, { p: 'crcPike', gh: 0.6 }, 'snap'], [9, { p: 'crcPike', gh: 0.2 }], [22, { p: 'crcFall', gh: 0 }, 'sine']],
    hits: [{ f: 6, n: 3, seg: CRC_HOOK, pad: 20, dmg: 36, stun: 20, kb: [160, -160], akb: [120, 420], stop: 4, h: 'high', fx: 'crcIron', sfx: 'crcHook' }],
    ev: [[6, 'crcHookFx']],
    cancel: ['JK', 'JH', 'JS'], cw: [6, 16],
  },
  // a bola desce primeiro e ele vem atrás dela
  JHD: {
    name: 'Queda da Bola', s: 11, a: 22, r: 10, air: true, landEnds: true, landLag: 14,
    anim: [[0, 'crcApex'], [6, { p: 'crcDropBallW', gh: 0.2 }, 'o'], [11, { p: 'crcDropBall', gh: 0.9 }, 'snap'], [33, { p: 'crcDropBall', gh: 0.6 }], [43, { p: 'crcFall', gh: 0 }, 'sine']],
    impulse: [[11, 1500, 60]],
    hits: [{ f: 11, n: 22, seg: CRC_BALL, pad: 26, dmg: 62, stun: 24, bstun: 14, kb: [260, -240], akb: [200, 900], gb: true, stop: 8, h: 'high', fx: 'crcBall', sfx: 'crcBall', big: 1, chip: 4 }],
    ev: [[11, 'crcBallFx']],
    onLand(M, F) { emit(M, 'mvfx', F, { name: 'crcBallDrop', o: { r: 90 }, mv: 'JHD' }); },
  },
  JKD: {
    name: 'Pisão do Carcereiro', s: 8, a: 20, r: 8, air: true, landEnds: true, landLag: 9,
    anim: [[0, 'crcApex'], [4, { p: 'crcTrampleW', gh: 0.2 }, 'o'], [8, { p: 'crcTrample', gh: 0.8 }, 'snap'], [28, { p: 'crcTrample', gh: 0.5 }], [36, { p: 'crcFall', gh: 0 }, 'sine']],
    impulse: [[8, 1300, 120]],
    hits: [{ f: 8, n: 20, seg: [CRC_LEG_HIP, CRC_HEEL], pad: 24, dmg: 48, stun: 22, bstun: 12, kb: [220, -200], akb: [180, 700], gb: true, stop: 6, h: 'high', fx: 'crcBoot', sfx: 'crcBoot', big: 1 }],
    ev: [[8, 'crcBootFx']],
    onLand(M, F) { emit(M, 'mvfx', F, { name: 'crcStompFx', o: {}, mv: 'JKD' }); },
  },
  // ---------- leve × 3: Revista ----------
  LC: {
    name: 'Revista', s: 3, a: 30, r: 24, multi: true,
    anim: [
      [0, 'crcCuff'], [1, { p: 'crcJabW', gh: 0.2 }, 'o'], [3, { p: 'crcFriskHi', gh: 0.5 }, 'snap'], [6, 'crcFriskHi'],
      [8, { p: 'crcHeelW', gh: 0.2 }, 'o'], [10, { p: 'crcFriskLo', gh: 0.5 }, 'snap'], [13, 'crcFriskLo'],
      // fisga o pulso, torce o braço para as costas e fecha a manilha
      [16, 'crcTwistW', 'o'], [20, { p: 'crcTwist', gh: 0.4 }, 'snap'], [26, { p: 'crcTwist', hB: [54, -2] }],
      // o empurrão de grade manda o preso para a frente
      [28, 'crcShoveW', 'o'], [31, { p: 'crcShove', gh: 0.9 }, 'snap'], [37, 'crcShove'], [45, 'crcShoveEnd', 'o'], [57, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: CRC_HOOK, pad: 22, dmg: 22, stun: 28, bstun: 9, kb: [30, 0], stop: 3, h: 'high', fx: 'crcIron', sfx: 'crcHook' },
      { f: 10, n: 3, seg: CRC_HOOK, pad: 22, dmg: 24, stun: 28, bstun: 10, kb: [0, 0], stop: 3, h: 'low', fx: 'crcIron', sfx: 'crcHook' },
      { f: 20, n: 3, box: [10, -180, 130, 180], dmg: 26, stun: 30, bstun: 10, kb: [0, 0], stop: 6, h: 'mid', fx: 'crcClick', sfx: 'crcBind' },
      { f: 31, n: 3, box: [10, -180, 150, 180], dmg: 58, stun: 34, bstun: 16, kb: [560, -120], akb: [520, -300], stop: 9, h: 'mid', fx: 'crcIron', sfx: 'crcRattle', big: 1, bind: CRC_BIND_T, crcBind: true },
    ],
    ev: [[3, 'crcHookFx'], [10, 'crcHookFx'], [20, 'crcFriskFx'], [31, 'crcCuffFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 96, 520);
      if (!crcCanHold(F, O)) return;
      crcStay(M, F, O, f, 4, 30, f >= 18 ? 'hitMid' : f >= 10 ? 'hitLow' : 'hitHigh');
      if (f >= 4 && f <= 28) chaseTo(F, O, 84, 240);
      if (f >= 29 && f <= 32) F.vx = F.face * 200;
    },
    cancel: ['X'], cw: [34, 52],
  },
});
