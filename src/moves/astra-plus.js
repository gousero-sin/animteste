// Astra — golpes por direção, os aéreos com ↓ e o combo fluido neutro. Precisão: a mira vem antes (a luneta no olho por
// dois ou três quadros), a ponta vai reta, e ela PARA onde mira; arcos largos só na capa e nos chutes.
// O combo neutro é Três Marias: três estocadas em linha, três estrelas ficam acesas onde a ponta bateu, e a quarta
// estocada abre os gomos e fecha a figura na distância focal (o último golpe de todo combo fluido sai nítido).
'use strict';

Object.assign(CHAR_DEFS.astra.poses, astPoses({
  // mira: um passo largo atrás da ponta, a luneta saindo do olho reta
  astAimStep: { hip: [24, -74], ln: 18, hd: -2, hF: [62, -28], hB: [-24, 4], fF: [74, 0], fB: [-44, 0], sa: -2, sg: 12, aux: 1.1 },
  astAimStepEnd: { hip: [18, -76], ln: 14, hd: 0, hF: [54, -22], hB: [-22, 8], fF: [70, 0], fB: [-44, 0], sa: 4, sg: 16, aux: 0.9 },
  // aba do chapéu: a cabeça sobe de queixo erguido, a mão de trás joga a aba e a luneta risca para cima
  astBrimW: { hip: [-6, -66], ln: 18, hd: 14, hF: [30, 14], hB: [-10, 18], fF: [40, 0], fB: [-38, 0], sa: 50, sg: 30, aux: 0.4 },
  astBrim: { hip: [8, -90], ln: -10, hd: -22, hF: [46, -44], hB: [8, -54], fF: [42, 0], fB: [-34, 0], sa: -58, sg: 24, nk: 2, aux: 0.9, glow: 0.4 },
  astBrimTop: { hip: [6, -92], ln: -14, hd: -24, hF: [36, -54], hB: [6, -56], fF: [40, -4], fB: [-32, 0], sa: -70, sg: 26, nk: 2, aux: 0.8 },
  // toque no horizonte: baixa até o chão e a ponta risca a linha do horizonte
  astLowW: { hip: [-8, -58], ln: 22, hd: 6, hF: [24, 14], hB: [-18, 18], fF: [40, 0], fB: [-44, 0], sa: 30, sg: 26, aux: 0.5 },
  astLow: { hip: [14, -46], ln: 32, hd: -8, hF: [60, 26], hB: [-30, 14], fF: [62, 0], fB: [-50, 0], sa: 14, sg: 14, aux: 1 },
  // volta de capa: gira o corpo, a capa abre em roda e o dorso da mão de trás bate; ela sai recuando
  astCapeTurnW: { hip: [-4, -82], ln: 4, hd: 6, hF: [20, 14], hB: [-24, -20], fF: [36, 0], fB: [-36, 0], sa: 70, sg: 36, aux: 0.3 },
  astCapeTurn: { hip: [4, -80], ln: 16, hd: -2, hF: [-10, 18], hB: [60, -18], fF: [42, 0], fB: [-42, 0], sa: 120, sg: 36, aux: 0.3, glow: 0.3 },
  astDrift: { hip: [-22, -86], ln: -12, hd: 6, hF: [30, -6], hB: [-28, -8], fF: [16, -14], fB: [-40, -10], sa: 20, sg: 30, aux: 0.4 },
  // chute de esquadro: a perna dobra em ângulo reto e empurra reta
  astSquareW: { hip: [-6, -86], ln: -10, hd: 4, hF: [28, -6], hB: [-28, -2], fF: [30, -54], fB: [-10, 0], sa: 40, sg: 30, aux: 0.4 },
  astSquare: { hip: [10, -86], ln: -28, hd: 12, hF: [10, 12], hB: [-36, 0], fF: [104, -62], fB: [-16, -4], sa: 70, sg: 30, aux: 0.4 },
  // joelho de azimute: afunda e o joelho estoura para cima com a luneta apontada para o alto
  astKneeW: { hip: [-2, -64], ln: 16, hd: 0, hF: [26, 18], hB: [-14, 22], fF: [36, 0], fB: [-36, 0], sa: 60, sg: 30, aux: 0.4 },
  astKnee: { hip: [8, -96], ln: -18, hd: -12, hF: [26, -40], hB: [-28, 6], fF: [54, -62], fB: [-10, -6], sa: -70, sg: 26, aux: 1 },
  astKneeTop: { hip: [8, -98], ln: -24, hd: -16, hF: [18, -52], hB: [-30, 2], fF: [46, -84], fB: [-10, -10], sa: -82, sg: 26, aux: 1 },
  // calcanhar de capa: vira de costas, a capa roda e o calcanhar sai reto para trás
  astHeelW: { hip: [-4, -88], ln: -6, hd: 0, hF: [26, 4], hB: [-30, -4], fF: [30, -50], fB: [-10, 0], sa: 50, sg: 30, aux: 0.3 },
  astHeel: { hip: [6, -86], ln: 26, hd: 10, hF: [18, 22], hB: [-6, 26], fF: [24, 0], fB: [-100, -80], sa: 100, sg: 30, aux: 0.3 },
  // no ar ↓
  astAirDownW: { hip: [0, -90], ln: -10, hd: 0, hF: [20, -30], hB: [30, -26], fF: [20, -36], fB: [-12, -22], sa: 40, sg: 24, sb: 46, sbw: 1, aux: 0.6 },
  astAirDown: { hip: [0, -88], ln: 24, hd: 12, hF: [44, 34], hB: [-30, 10], fF: [22, -34], fB: [-14, -16], sa: 64, sg: 14, aux: 1.1 },
  astPlumbW: { hip: [0, -96], ln: -6, hd: -10, hF: [24, -50], hB: [-20, -46], fF: [20, -42], fB: [-10, -30], sa: -88, sg: 30, aux: 0.6, glow: 0.4 },
  astPlumb: { hip: [0, -90], ln: 6, hd: 14, hF: [20, 40], hB: [-24, -20], fF: [10, -6], fB: [-12, -8], sa: 90, sg: 12, aux: 1.3, glow: 0.8 },
  astDive: { hip: [0, -90], ln: -24, hd: 12, hF: [-4, -26], hB: [-40, -12], fF: [62, 18], fB: [50, 10], sa: -40, sg: 30, aux: 0.3 },
  // ---- três marias ----
  astMariaA: { hip: [14, -80], ln: 12, hd: -4, hF: [62, -30], hB: [-20, 12], fF: [54, 0], fB: [-34, 0], sa: -6, sg: 12, aux: 1, glow: 0.4 },
  astMariaB: { hip: [16, -78], ln: 14, hd: -2, hF: [62, -22], hB: [-22, 14], fF: [56, 0], fB: [-36, 0], sa: 0, sg: 12, aux: 1, glow: 0.4 },
  astMariaC: { hip: [18, -76], ln: 16, hd: 0, hF: [62, -14], hB: [-22, 16], fF: [58, 0], fB: [-36, 0], sa: 6, sg: 12, aux: 1, glow: 0.4 },
  astMariaPull: { hip: [-6, -82], ln: -2, hd: 4, hF: [26, -30], hB: [32, -28], fF: [42, 0], fB: [-36, 0], sa: -2, sg: 26, sb: 48, sbw: 1, aux: 0.5, glow: 0.6 },
}));

// segura o oponente a `gap` na frente dela entre f0 e f1 (rente ao chão se ele está de pé; no ar, na altura `ay`)
function astKeep(F, O, f, f0, f1, gap, k, ay, anim) {
  if (f < f0 || f > f1 || !astHeld(F, O)) return;
  const x = F.x + F.face * gap;
  if (O.y > -30 && ay === undefined) astPinGround(O, x, k || 0.4, anim);
  else astHoldAt(O, x, ay !== undefined ? ay : O.y, k || 0.4, anim);
  if (f === f1) O.noPush = 0;
}

Object.assign(MOVES.astra, {
  LF: {
    name: 'Mira', s: 6, a: 3, r: 14,
    anim: [[0, 'ready'], [3, { p: 'astJabW', gh: 0.1 }, 'o'], [6, { p: 'astAimStep', gh: 0.6 }, 'snap'], [9, { p: 'astAimStep', gh: 0.3 }], [15, { p: 'astAimStepEnd', gh: 0 }, 'o'], [23, 'ready', 'sine']],
    vel: [[0, 0], [3, 560], [8, 200], [11, 0]],
    hits: [{ f: 6, n: 3, seg: AST_THRUST, pad: 18, dmg: 36, stun: 19, bstun: 11, kb: [220, 0], stop: 4, h: 'mid', fx: 'astTip', sfx: 'astTap' }],
    ev: [[3, 'astAim'], [6, 'astTipFx']],
  },
  LU: {
    name: 'Aba do Chapéu', s: 6, a: 4, r: 14,
    anim: [[0, 'ready'], [3, 'astBrimW', 'o'], [6, { p: 'astBrim', gh: 0.6 }, 'snap'], [9, { p: 'astBrimTop', gh: 0.5 }], [14, { p: 'astBrimTop', gh: 0 }], [24, 'ready', 'sine']],
    vel: [[0, 0], [3, 170], [7, 0]],
    hits: [{ f: 6, n: 4, seg: [AST_ARM_TUBE, ['neck', 'head']], pad: 22, dmg: 36, stun: 22, bstun: 11, kb: [60, -560], akb: [60, -640], stop: 4, h: 'high', fx: 'astUp', sfx: 'astTap' }],
    ev: [[6, 'astBrimFlip']],
  },
  LD: {
    name: 'Toque no Horizonte', s: 6, a: 3, r: 13,
    anim: [[0, 'ready'], [3, 'astLowW', 'o'], [6, { p: 'astLow', gh: 0.6 }, 'snap'], [9, 'astLow'], [15, 'astLowW', 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 200], [7, 0]],
    hits: [{ f: 6, n: 3, seg: AST_THRUST, pad: 18, dmg: 32, stun: 18, bstun: 11, kb: [170, 0], stop: 4, h: 'low', fx: 'astTip', sfx: 'astTap' }],
    ev: [[6, 'astHorizonLine']],
  },
  LB: {
    name: 'Volta de Capa', s: 5, a: 4, r: 15,
    anim: [[0, 'ready'], [2, 'astCapeTurnW', 'o'], [5, { p: 'astCapeTurn', gh: 0.7 }, 'snap'], [9, { p: 'astCapeTurn', gh: 0.3 }], [14, { p: 'astDrift', gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 340], [5, 120], [6, -80], [9, -420], [14, -120], [17, 0]],
    hits: [{ f: 5, n: 4, seg: AST_BACK, pad: 22, dmg: 32, stun: 18, bstun: 12, kb: [260, 0], stop: 4, h: 'high', fx: 'astKick', sfx: 'astCape' }],
    ev: [[2, 'astCapeSwirl']],
  },
  KF: {
    name: 'Chute de Esquadro', s: 7, a: 6, r: 17,
    anim: [[0, 'ready'], [3, 'astSquareW', 'o'], [7, { p: 'astSquare', gh: 0.7 }, 'snap'], [13, { p: 'astSquare', gh: 0.3 }], [21, { p: 'astSquareW', gh: 0 }, 'o'], [30, 'ready', 'sine']],
    vel: [[0, 0], [3, 100], [6, 380], [12, 160], [16, 0]],
    hits: [{ f: 7, n: 6, seg: AST_LEG_HIP, pad: 20, dmg: 54, stun: 24, bstun: 14, kb: [520, 0], stop: 6, h: 'mid', fx: 'astKick', sfx: 'astCape', big: 1 }],
    ev: [[7, 'astSquareFx']],
  },
  KU: {
    name: 'Joelho de Azimute', s: 8, a: 5, r: 22, landEnds: true, landLag: 8,
    anim: [[0, 'ready'], [4, 'astKneeW', 'o'], [8, { p: 'astKnee', gh: 0.7 }, 'snap'], [12, { p: 'astKneeTop', gh: 0.4 }], [20, { p: 'astFall', gh: 0 }, 'o'], [35, 'ready', 'sine']],
    vel: [[0, 0], [3, 240], [8, 60]],
    impulse: [[8, -740, 60]],
    hits: [{ f: 8, n: 5, seg: AST_LEG_HIP, pad: 22, dmg: 52, stun: 30, kb: [70, -1100], akb: [70, -1040], stop: 6, h: 'mid', fx: 'astUp', sfx: 'astCape', big: 1 }],
    ev: [[8, 'astRiseFx']],
    jc: true, cw: [8, 26],
  },
  KB: {
    name: 'Calcanhar de Capa', s: 9, a: 5, r: 19,
    anim: [[0, 'ready'], [5, { p: 'astHeelW', turn: 0.5 }, 'i2'], [9, { p: 'astHeel', turn: 1, gh: 0.7 }, 'snap'], [14, { p: 'astHeel', turn: 1.15, gh: 0.3 }], [21, { p: 'ready', turn: 2, gh: 0 }, 'o'], [33, { p: 'ready', turn: 2 }, 'sine']],
    hits: [{ f: 9, n: 5, seg: AST_HEEL_HIP, pad: 22, dmg: 56, stun: 24, bstun: 15, kb: [540, 0], stop: 6, h: 'high', fx: 'astKick', sfx: 'astCape', big: 1 }],
    ev: [[5, 'astCapeSwirl']],
  },
  // ---------- no ar ↓ ----------
  JLD: {
    name: 'Ponto Cardeal', s: 5, a: 4, r: 11, air: true, landLag: 5,
    anim: [[0, 'astFall'], [3, 'astAirDownW', 'o'], [5, { p: 'astAirDown', gh: 0.5 }, 'snap'], [9, 'astAirDown'], [20, 'astFall', 'sine']],
    hits: [{ f: 5, n: 4, seg: AST_THRUST, pad: 20, dmg: 34, stun: 18, kb: [150, -100], akb: [150, 320], stop: 4, h: 'high', fx: 'astTip', sfx: 'astTap' }],
    ev: [[5, 'astTipFx']],
    cancel: ['JK', 'JH', 'JS', 'JKD', 'JHD', 'JSD'], cw: [5, 16],
  },
  // prumo: a luneta vira fio de prumo e ela cai reta atrás dela; crava quem pega
  JHD: {
    name: 'Prumo', s: 8, a: 14, r: 12, air: true, landEnds: true, landLag: 12,
    anim: [[0, 'astFall'], [5, { p: 'astPlumbW', gh: 0.3 }, 'o'], [8, { p: 'astPlumb', gh: 1 }, 'snap'], [22, { p: 'astPlumb', gh: 0.5 }], [34, { p: 'astFall', gh: 0 }, 'sine']],
    impulse: [[8, 1600, 60]],
    hits: [{ f: 8, n: 14, seg: [AST_THRUST, AST_LEG], pad: 22, dmg: 60, stun: 24, bstun: 16, kb: [200, -300], akb: [120, 1100], gb: true, stop: 8, h: 'high', fx: 'astHeavy', sfx: 'astBrass', big: 1 }],
    ev: [[5, 'astAim']],
    onLand(M, F) { emit(M, 'mvfx', F, { name: 'astPlumbLand', o: {}, mv: 'JHD' }); },
  },
  JKD: {
    name: 'Compasso Fechado', s: 6, a: 16, r: 10, air: true, landEnds: true, landLag: 8,
    anim: [[0, 'astFall'], [4, { p: 'astTuck' }, 'o'], [6, { p: 'astDive', gh: 0.7 }, 'snap'], [22, { p: 'astDive', gh: 0.4 }], [32, 'astFall', 'sine']],
    impulse: [[6, 1150, 860]],
    hitBounce: [240, 780],
    hits: [{ f: 6, n: 16, seg: AST_LEG, pad: 22, dmg: 46, stun: 22, bstun: 14, kb: [300, -160], akb: [260, 600], stop: 5, h: 'high', fx: 'astKick', sfx: 'astCape' }],
    ev: [[6, 'astCompassFx']],
  },
  // ---------- combo fluido neutro: Três Marias ----------
  LC: {
    name: 'Três Marias', s: 3, a: 28, r: 24, multi: true,
    anim: [
      [0, 'astButt'], [1, { p: 'astJabW', gh: 0.2 }, 'o'], [3, { p: 'astMariaA', gh: 0.7 }, 'snap'], [6, 'astMariaA'],
      [8, { p: 'astJabW', gh: 0.2 }, 'o'], [10, { p: 'astMariaB', gh: 0.7 }, 'snap'], [13, 'astMariaB'],
      [15, { p: 'astJabW', gh: 0.2 }, 'o'], [17, { p: 'astMariaC', gh: 0.7 }, 'snap'], [20, 'astMariaC'],
      [23, { p: 'astMariaPull', gh: 0.2 }, 'o'], [27, { p: 'astSight', hd: 6 }], [30, { p: 'astStretch', gh: 1 }, 'snap'], [36, 'astStretch'], [44, { p: 'astStretchEnd', gh: 0 }, 'o'], [55, 'ready', 'sine'],
    ],
    vel: [[0, 0], [1, 140], [4, 40], [8, 120], [11, 30], [15, 120], [18, 0], [29, 0], [30, 300], [34, 0]],
    hits: [
      { f: 3, n: 3, seg: AST_THRUST, pad: 20, dmg: 22, stun: 22, bstun: 9, kb: [60, 0], stop: 3, h: 'high', fx: 'astTip', sfx: 'astTap' },
      { f: 10, n: 3, seg: AST_THRUST, pad: 20, dmg: 22, stun: 22, bstun: 9, kb: [60, 0], stop: 3, h: 'mid', fx: 'astTip', sfx: 'astTap' },
      { f: 17, n: 3, seg: AST_THRUST, pad: 20, dmg: 24, stun: 26, bstun: 10, kb: [40, 0], stop: 4, h: 'mid', fx: 'astTip', sfx: 'astTap' },
      { f: 30, n: 4, box: [20, -150, 280, 70], dmg: 54, stun: 34, bstun: 16, kb: [820, -320], akb: [820, -360], stop: 10, h: 'mid', fx: 'astBig', sfx: 'astSharp', big: 2, focal: 1 },
    ],
    ev: [[3, 'astMariaStar'], [10, 'astMariaStar'], [17, 'astMariaStar'], [23, 'astAim'], [30, 'astExtendFx']],
    script(M, F, O, f) { astKeep(F, O, f, 4, 29, 112, 0.4); },
    cancel: ['X'], cw: [31, 48],
  },
});
