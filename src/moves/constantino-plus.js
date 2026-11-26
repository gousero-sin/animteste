// Constantino — golpes por direção e o combo fluido neutro. Briga de rua: passo torto com jab, gancho sujo, soco no rim, o
// recuo que joga cinza nos olhos; a mão do porão que sai do chão, o tapa de costas com o sobretudo aberto; chutes de
// sapato. O combo fluido neutro é Três Sinais e um Soco: cada dedo desenha um sinal no ar, o terceiro prende, e o soco
// atravessa os três de uma vez.
'use strict';

Object.assign(CHAR_DEFS.constantino.poses, ctnPoses({
  // passo torto: desliza meio caído e o jab sai de baixo
  ctnStepW: { hip: [-12, -72], ln: -2, hd: 8, hF: [10, 6], hB: [18, 16], fF: [32, 0], fB: [-48, 0], aux: 1, nk: 1 },
  ctnStep: { hip: [20, -68], ln: 26, hd: -2, hF: [62, -12], hB: [-14, 24], fF: [64, 0], fB: [-44, 0], aux: 1, nk: 1 },
  // gancho sujo: curto, por baixo do queixo
  ctnHookW: { hip: [-4, -62], ln: 22, hd: 4, hF: [22, 26], hB: [18, 8], fF: [42, 0], fB: [-40, 0], aux: 1, nk: 1 },
  ctnHook: { hip: [8, -80], ln: 2, hd: -14, hF: [54, -28], hB: [8, 10], fF: [44, 0], fB: [-36, 0], aux: 1, nk: 1 },
  ctnHookTop: { hip: [8, -84], ln: -6, hd: -16, hF: [36, -50], hB: [4, 12], fF: [42, 0], fB: [-34, 0], aux: 1, nk: 1 },
  // soco no rim: abaixa o corpo inteiro
  ctnRibW: { hip: [-8, -58], ln: 24, hd: 4, hF: [8, 28], hB: [10, 24], fF: [40, 0], fB: [-46, 0], aux: 1, nk: 1 },
  ctnRib: { hip: [12, -48], ln: 34, hd: -8, hF: [62, 24], hB: [-8, 34], fF: [58, 0], fB: [-52, 0], aux: 1, nk: 1 },
  // cinza nos olhos: um tapa curto e o salto para trás
  ctnAshW: { hip: [-4, -80], ln: 2, hd: 4, hF: [20, -22], hB: [-4, 24], fF: [38, 0], fB: [-38, 0], aux: 2 },
  ctnAsh: { hip: [-6, -76], ln: 14, hd: 0, hF: [60, -16], hB: [-10, 28], fF: [36, 0], fB: [-46, 0], aux: 3 },
  ctnAshHop: { hip: [-24, -84], ln: -14, hd: 6, hF: [36, 8], hB: [-14, 22], fF: [20, -14], fB: [-40, -10], aux: 2 },
  // chutes
  ctnChamber: { hip: [-4, -88], ln: -6, hd: 0, hF: [26, 14], hB: [-12, 24], fF: [30, -50], fB: [-10, 0], aux: 1 },
  ctnCrane: { hip: [-6, -84], ln: -6, hd: 0, hF: [18, 26], hB: [-14, 24], fF: [26, -44], fB: [-14, 0], aux: 1 },
  ctnSide: { hip: [10, -88], ln: -34, hd: 14, hF: [-6, 26], hB: [-24, 14], fF: [102, -72], fB: [-16, -6], aux: 1 },
  ctnRiseKickW: { hip: [-2, -70], ln: 14, hd: 0, hF: [26, 24], hB: [-6, 30], fF: [36, 0], fB: [-36, 0], aux: 1 },
  ctnChin: { hip: [6, -92], ln: -26, hd: -12, hF: [14, 20], hB: [-16, 18], fF: [88, -86], fB: [-10, -10], aux: 1 },
  ctnChinTop: { hip: [6, -92], ln: -26, hd: -12, hF: [14, 20], hB: [-16, 18], fF: [40, -158], fB: [-10, -10], aux: 1 },
  ctnMule: { hip: [6, -86], ln: 26, hd: 10, hF: [16, 26], hB: [-8, 30], fF: [24, 0], fB: [-100, -82], aux: 1 },
  // ---- três sinais e um soco ----
  ctnSignA: { hip: [6, -80], ln: 10, hd: -2, hF: [60, -30], hB: [-10, 16], fF: [42, 0], fB: [-36, 0], aux: 2, nk: 0, pl: 52, pa: -30, glow: 0.7 },
  ctnSignB: { hip: [10, -78], ln: 14, hd: 0, hF: [62, -8], hB: [-10, 18], fF: [46, 0], fB: [-36, 0], aux: 2, pl: 56, pa: 10, glow: 0.9 },
  ctnSignC: { hip: [8, -80], ln: 8, hd: -4, hF: [58, -24], hB: [24, -8], fF: [42, 0], fB: [-38, 0], aux: 3, nk: 2, pl: 56, pa: -14, glow: 1 },
  ctnFistBack: { hip: [-14, -72], ln: -8, hd: 6, hF: [-16, 12], hB: [32, -8], fF: [36, 0], fB: [-50, 0], aux: 1, nk: 3, glow: 1 },
  ctnFistGo: { hip: [28, -68], ln: 30, hd: -8, hF: [62, -8], hB: [-24, 24], fF: [76, 0], fB: [-54, 0], aux: 1, nk: 3, glow: 1 },
}));

Object.assign(MOVES.constantino, {
  LF: {
    name: 'Passo Torto', s: 6, a: 3, r: 13,
    anim: [[0, 'ready'], [3, 'ctnStepW', 'o'], [6, { p: 'ctnStep', gh: 0.7 }, 'snap'], [9, { p: 'ctnStep', gh: 0.3 }], [15, { p: 'ctnStep', hip: [12, -70], hF: [50, 8], gh: 0 }, 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 540], [8, 200], [11, 0]],
    hits: [{ f: 6, n: 3, seg: CTN_ARM, pad: 16, dmg: 38, stun: 19, bstun: 11, kb: [230, 0], stop: 4, h: 'mid', fx: 'ctnPunch', sfx: 'ctnPunch' }],
    ev: [[3, 'ctnScuff']],
  },
  LU: {
    name: 'Gancho Sujo', s: 6, a: 4, r: 14,
    anim: [[0, 'ready'], [3, 'ctnHookW', 'o'], [6, { p: 'ctnHook', gh: 0.7 }, 'snap'], [9, { p: 'ctnHookTop', gh: 0.6 }], [14, { p: 'ctnHookTop', gh: 0 }], [24, 'ready', 'sine']],
    vel: [[0, 0], [3, 170], [7, 0]],
    hits: [{ f: 6, n: 4, seg: CTN_ARM, pad: 18, dmg: 38, stun: 22, bstun: 11, kb: [60, -560], akb: [60, -640], stop: 4, h: 'high', fx: 'ctnPunch', sfx: 'ctnPunch' }],
  },
  LD: {
    name: 'Soco no Rim', s: 6, a: 3, r: 13,
    anim: [[0, 'ready'], [3, 'ctnRibW', 'o'], [6, { p: 'ctnRib', gh: 0.7 }, 'snap'], [9, 'ctnRib'], [15, 'ctnRibW', 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 200], [7, 0]],
    hits: [{ f: 6, n: 3, seg: CTN_ARM, pad: 18, dmg: 36, stun: 18, bstun: 11, kb: [170, 0], stop: 4, h: 'low', fx: 'ctnPunch', sfx: 'ctnPunch' }],
  },
  // um tapa com cinza nos olhos e só depois o salto para trás
  LB: {
    name: 'Cinza nos Olhos', s: 5, a: 4, r: 15,
    anim: [[0, 'ready'], [2, 'ctnAshW', 'o'], [5, { p: 'ctnAsh', gh: 0.8 }, 'snap'], [9, { p: 'ctnAsh', gh: 0.3 }], [14, { p: 'ctnAshHop', gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 340], [5, 120], [6, -80], [9, -420], [14, -120], [17, 0]],
    hits: [{ f: 5, n: 4, seg: CTN_ARM, pad: 20, dmg: 34, stun: 18, bstun: 12, kb: [280, 0], stop: 4, h: 'high', fx: 'ctnBurn', sfx: 'ctnPunch' }],
    ev: [[5, 'ctnAshFx']],
  },
  // a palma bate no chão e uma mão de sombra sobe à frente: alcança longe, derruba quem está ali
  HD: {
    name: 'Mão do Porão', s: 14, a: 4, r: 22,
    anim: [[0, 'ready'], [7, { p: 'ctnSlamW', gh: 0.2 }, 'o'], [11, { p: 'ctnSlamW', hip: [-4, -96], glow: 1 }], [14, { p: 'ctnSlam', gh: 1 }, 'snap'], [18, { p: 'ctnSlam', gh: 0.3 }], [28, { p: 'ctnSlam', hip: [6, -48], glow: 0.3 }], [40, 'ready', 'sine']],
    hits: [{ f: 14, n: 4, box: [0, -100, 150, 100], dmg: 88, stun: 24, bstun: 14, kb: [260, -300], kd: true, stop: 8, h: 'low', fx: 'ctnHands', sfx: 'ctnClaim', big: 1, g: 30, chip: 4 }],
    proj: [[14, 'ctnCellar']],
    ev: [[14, 'ctnFloorCrack']],
  },
  // tapa de costas com o sobretudo aberto: joga na parede
  HB: {
    name: 'Bituca na Cara', s: 15, a: 5, r: 18,
    anim: [
      [0, 'ready'], [6, { p: 'ctnSpinW', turn: 0, gh: 0.2 }, 'o'], [10, { p: 'ctnSpinBack', turn: 0.6, gh: 0.4 }, 'i2'], [13, { p: 'ctnSpin', turn: 1.3, gh: 0.8 }],
      [15, { p: 'ctnSpin', turn: 2, gh: 1 }, 'o'], [20, { p: 'ctnSpin', turn: 2, gh: 0.4 }], [38, { p: 'ready', turn: 2 }, 'sine'],
    ],
    vel: [[0, 0], [8, 160], [17, 80], [21, 0]],
    hits: [{ f: 15, n: 5, seg: CTN_ARM, pad: 24, dmg: 92, stun: 26, bstun: 16, kb: [740, -260], wb: true, stop: 9, h: 'mid', fx: 'ctnBurn', sfx: 'ctnPunchBig', big: 1, chip: 3 }],
    ev: [[10, 'ctnCoatSnap'], [15, 'ctnAshFx']],
  },
  KF: {
    name: 'Chute na Porta', s: 7, a: 6, r: 17,
    anim: [[0, 'ready'], [3, 'ctnCrane', 'o'], [7, { p: 'ctnSide', gh: 0.8 }, 'snap'], [13, { p: 'ctnSide', gh: 0.3 }], [21, { p: 'ctnCrane', gh: 0 }, 'o'], [30, 'ready', 'sine']],
    vel: [[0, 0], [3, 100], [6, 380], [12, 160], [16, 0]],
    hits: [{ f: 7, n: 6, seg: CTN_LEG_HIP, pad: 20, dmg: 60, stun: 24, bstun: 14, kb: [560, 0], stop: 6, h: 'mid', fx: 'ctnKick', sfx: 'ctnKick', big: 1 }],
    ev: [[7, 'ctnCoatSnap']],
  },
  KU: {
    name: 'Chute no Queixo', s: 8, a: 5, r: 22, landEnds: true, landLag: 8,
    anim: [[0, 'ready'], [4, 'ctnRiseKickW', 'o'], [8, { p: 'ctnChin', gh: 0.8 }, 'snap'], [12, { p: 'ctnChinTop', gh: 0.4 }], [20, { p: 'ctnFall', gh: 0 }, 'o'], [35, 'ready', 'sine']],
    vel: [[0, 0], [3, 240], [8, 60]],
    impulse: [[8, -740, 60]],
    hits: [{ f: 8, n: 5, seg: CTN_LEG, pad: 22, dmg: 56, stun: 30, kb: [70, -1120], akb: [70, -1060], stop: 6, h: 'mid', fx: 'ctnKick', sfx: 'ctnKick', big: 1 }],
    jc: true, cw: [8, 26],
  },
  KB: {
    name: 'Coice de Bêbado', s: 9, a: 5, r: 19,
    anim: [[0, 'ready'], [5, { p: 'ctnChamber', turn: 0.5 }, 'i2'], [9, { p: 'ctnMule', turn: 1, gh: 0.7 }, 'snap'], [14, { p: 'ctnMule', turn: 1.15, gh: 0.3 }], [21, { p: 'ready', turn: 2, gh: 0 }, 'o'], [33, { p: 'ready', turn: 2 }, 'sine']],
    hits: [{ f: 9, n: 5, seg: CTN_HEEL, pad: 20, dmg: 60, stun: 24, bstun: 15, kb: [560, 0], stop: 6, h: 'high', fx: 'ctnKick', sfx: 'ctnKick', big: 1 }],
    ev: [[9, 'ctnCoatSnap']],
  },
  // três sinais e um soco: dois dedos riscam um sinal no ar, o segundo, a palma do terceiro segura o oponente no lugar;
  // ele recolhe o punho sem pressa e atravessa os três sinais de uma vez
  LC: {
    name: 'Três Sinais e um Soco', s: 3, a: 31, r: 22, multi: true,
    anim: [
      [0, 'ctnCross'], [1, { p: 'ctnSignA', pl: 20 }, 'o'], [3, { p: 'ctnSignA', gh: 0.7 }, 'snap'], [7, { p: 'ctnSignA', hF: [52, -18] }],
      [10, { p: 'ctnSignB', gh: 0.7 }, 'snap'], [14, { p: 'ctnSignB', hF: [54, -2] }],
      [17, { p: 'ctnSignC', gh: 0.7 }, 'snap'], [24, { p: 'ctnSignC', hip: [4, -82] }],
      [28, { p: 'ctnFistBack', gh: 0.3 }, 'o'], [31, { p: 'ctnFistBack', hip: [-18, -70] }], [33, { p: 'ctnFistGo', gh: 1 }, 'snap'], [38, 'ctnFistGo'], [45, { p: 'ctnStep', gh: 0.2 }, 'o'], [56, 'ready', 'sine'],
    ],
    vel: [[0, 0], [1, 120], [4, 40], [8, 110], [11, 30], [15, 90], [18, 0], [31, 0], [32, 640], [36, 200], [38, 0]],
    hits: [
      { f: 3, n: 3, seg: CTN_SIGN, pad: 22, dmg: 18, stun: 22, bstun: 9, kb: [60, 0], stop: 3, h: 'mid', fx: 'ctnInk', sfx: 'ctnInk' },
      { f: 10, n: 3, seg: CTN_SIGN, pad: 22, dmg: 18, stun: 22, bstun: 9, kb: [60, 0], stop: 3, h: 'mid', fx: 'ctnInk', sfx: 'ctnInk' },
      { f: 17, n: 3, seg: CTN_SIGN, pad: 22, dmg: 22, stun: 34, bstun: 10, kb: [20, 0], stop: 4, h: 'mid', fx: 'ctnInk', sfx: 'ctnInk' },
      { f: 33, n: 4, seg: CTN_ARM, pad: 24, dmg: 66, stun: 36, bstun: 16, kb: [840, -360], akb: [840, -380], wb: true, stop: 10, h: 'mid', fx: 'ctnHuge', sfx: 'ctnPunchBig', big: 2, pay: 12 },
    ],
    ev: [[3, 'ctnAirSign'], [10, 'ctnAirSign'], [17, 'ctnAirSign'], [28, 'ctnSignCast'], [33, 'ctnSignBreak']],
    script(M, F, O, f) { ctnGrip(M, F, O, f, 17, 27, { joint: 'hF', dx: 34, k: 0.35, ground: true }); },
    cancel: ['X'], cw: [34, 50],
  },
});

// rotas novas da IA (as sequências entram sozinhas); o plano e o alcance continuam os da base
AI_PLUS.constantino = {
  poke: ['L1', 'LF', 'LD', 'K', 'KD', 'KF', 'HF', 'SN'], antiAir: ['SU', 'HU', 'LU', 'KU'],
  combos: [['L1', 'L2', 'LC'], ['LF', 'L2', 'LC'], ['L1', 'L2', 'L3', 'SF'], ['L1', 'L2', 'SN'], ['L1', 'L2', 'SF'], ['L1', 'L2', 'SU'], ['K', 'KU', 'J', 'JL', 'JK'], ['LB', 'SN'], ['HD'], ['HB'], ['L1', 'K', 'H'], ['L1', 'L2', 'HU', 'J', 'JS', 'JSD']],
};
