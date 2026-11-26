// Constantino — feitiços, golpes aéreos e supremo. Todo feitiço tem duas versões: toque no especial e sai a de graça;
// segure durante o preparo e sai a paga com sangue (mais forte, gera dívida).
// Especiais: Bituca Maldita (a brasa em arco; paga, um rosto de sombra que atravessa e assusta), Soco Selado (a investida;
// pago, o braço do demônio vem por cima do dele e quebra a guarda), Sigilo de Nanquim (a armadilha no chão; pago, nasce sob
// o oponente), Mão que Sobe (anti-aéreo; paga, agarra no ar e crava) e Pacto de Sangue (o aperto de mão que passa a dívida).
// Supremo: O Credor. Ele corta a mão, risca o círculo e a coisa que cobra todas as dívidas sobe do chão.
'use strict';

Object.assign(CHAR_DEFS.constantino.poses, ctnPoses({
  // bituca: leva a mão à boca e dá um peteleco com o polegar
  ctnFlickHold: { hip: [-4, -82], ln: 6, hd: -2, hF: [18, -30], hB: [-16, 16], fF: [28, 0], fB: [-30, 0], nk: 3, glow: 0.5 },
  ctnFlick: { hip: [8, -80], ln: 16, hd: 0, hF: [60, -22], hB: [-20, 20], fF: [38, 0], fB: [-32, 0], aux: 2, nk: 3 },
  ctnFlickRest: { hip: [2, -80], ln: 12, hd: 4, hF: [46, -6], hB: [-12, 26], fF: [36, 0], fB: [-32, 0], aux: 2 },
  // soco selado: o punho fica para trás carregando, com a palma de trás marcando o sinal
  ctnSealW: { hip: [-16, -68], ln: 8, hd: 4, hF: [-18, 14], hB: [26, -8], fF: [32, 0], fB: [-52, 0], aux: 1, nk: 3, glow: 0.7 },
  ctnSeal: { hip: [30, -62], ln: 34, hd: -8, hF: [62, -8], hB: [-30, 22], fF: [82, 0], fB: [-56, 0], aux: 1, nk: 3, glow: 1 },
  ctnSealEnd: { hip: [24, -66], ln: 22, hd: 0, hF: [48, 6], hB: [-24, 26], fF: [74, 0], fB: [-52, 0], aux: 1, nk: 3, glow: 0.3 },
  // sigilo: ajoelha e risca o chão com dois dedos
  ctnKneelW: { hip: [-4, -60], ln: 24, hd: 6, hF: [36, 30], hB: [-10, 32], fF: [36, 0], fB: [-36, 0], aux: 2, nk: 3 },
  ctnKneel: { hip: [8, -36], ln: 50, hd: 14, hF: [46, 48], hB: [-8, 44], fF: [40, 0], fB: [-38, -2], aux: 2, nk: 3, glow: 1 },
  ctnKneelDraw: { hip: [2, -36], ln: 46, hd: 16, hF: [8, 52], hB: [-8, 44], fF: [40, 0], fB: [-38, -2], aux: 2, nk: 3, glow: 1 },
  // mão que sobe: a mão de baixo para cima, chamando
  ctnCallW: { hip: [-2, -56], ln: 18, hd: 6, hF: [32, 40], hB: [-10, 30], fF: [36, 0], fB: [-36, 0], aux: 3, glow: 0.5 },
  ctnCall: { hip: [6, -88], ln: -6, hd: -18, hF: [44, -48], hB: [-16, 12], fF: [36, 0], fB: [-30, 0], aux: 3, glow: 1 },
  ctnCallTop: { hip: [4, -90], ln: -12, hd: -22, hF: [28, -60], hB: [-14, 14], fF: [32, -4], fB: [-26, 0], aux: 3, glow: 0.6 },
  // pacto: a mão cortada estendida, como quem vai cumprimentar; depois aperta e puxa
  ctnPactW: { hip: [-6, -80], ln: 6, hd: 6, hF: [22, 6], hB: [-2, 20], fF: [30, 0], fB: [-34, 0], aux: 3 },
  ctnPact: { hip: [18, -74], ln: 20, hd: -2, hF: [60, -8], hB: [-12, 26], fF: [56, 0], fB: [-40, 0], aux: 3, glow: 1 },
  ctnPactPull: { hip: [-4, -78], ln: -4, hd: 8, hF: [34, -6], hB: [-14, 26], fF: [40, 0], fB: [-40, 0], aux: 3, glow: 1 },
  ctnPactOff: { hip: [-6, -82], ln: 2, hd: 12, hF: [52, -18], hB: [-6, 32], fF: [34, 0], fB: [-32, 0], aux: 0, glow: 0 },
  // ---- no ar ----
  ctnAirJabW: { hip: [0, -90], ln: -6, hd: 4, hF: [8, -18], hB: [18, 10], fF: [24, -30], fB: [-14, -14], aux: 1, nk: 1 },
  ctnAirJab: { hip: [0, -88], ln: 18, hd: 6, hF: [60, 8], hB: [-8, 16], fF: [20, -36], fB: [-22, -16], aux: 1, nk: 1 },
  ctnAirKnW: { hip: [0, -88], ln: 10, hd: 2, hF: [22, 12], hB: [-14, 20], fF: [26, -46], fB: [-6, -30], aux: 1 },
  ctnAirKn: { hip: [0, -88], ln: -18, hd: 4, hF: [16, 10], hB: [-20, 18], fF: [84, -26], fB: [-8, -36], aux: 1 },
  ctnAirHamW: { hip: [0, -92], ln: -12, hd: -8, hF: [6, -56], hB: [-6, -54], fF: [22, -30], fB: [-14, -16], aux: 1, nk: 1, glow: 0.4 },
  ctnAirHam: { hip: [0, -86], ln: 34, hd: 10, hF: [50, 36], hB: [38, 40], fF: [10, -36], fB: [-24, -20], aux: 1, nk: 1, glow: 1 },
  ctnAirCard: { hip: [0, -90], ln: 8, hd: 2, hF: [58, -10], hB: [-16, 10], fF: [24, -32], fB: [-14, -16], aux: 6 },
  ctnAirCardW: { hip: [0, -90], ln: -8, hd: 0, hF: [-6, -24], hB: [18, 10], fF: [22, -30], fB: [-14, -14], aux: 6, nk: 3 },
  ctnAirElbW: { hip: [0, -92], ln: -8, hd: -4, hF: [10, -42], hB: [20, -30], fF: [22, -32], fB: [-12, -18], aux: 1, nk: 1 },
  ctnAirElb: { hip: [0, -88], ln: 24, hd: 12, hF: [40, 26], hB: [18, 14], fF: [18, -38], fB: [-14, -22], aux: 1, nk: 1 },
  ctnAirDropW: { hip: [0, -94], ln: -6, hd: -10, hF: [10, -60], hB: [-10, -58], fF: [24, -34], fB: [-16, -28], aux: 3, nk: 3, glow: 0.6 },
  ctnAirDrop: { hip: [0, -92], ln: 12, hd: 14, hF: [26, 48], hB: [-14, 48], fF: [12, -30], fB: [-12, -26], aux: 3, nk: 3, glow: 1 },
  ctnAirStomp: { hip: [0, -88], ln: -30, hd: 14, hF: [-4, -22], hB: [-20, -8], fF: [60, 10], fB: [-20, -40], aux: 1 },
  ctnAirSeal: { hip: [0, -90], ln: 26, hd: 10, hF: [40, 44], hB: [-8, 30], fF: [20, -40], fB: [-16, -30], aux: 2, nk: 3, glow: 1 },
  // ---- supremo ----
  ctnXCut: { hip: [-4, -84], ln: 2, hd: 14, hF: [22, -6], hB: [18, -2], fF: [24, 0], fB: [-26, 0], aux: 3, nk: 0, glow: 0.6 },
  ctnXOffer: { hip: [2, -82], ln: 8, hd: 2, hF: [58, -14], hB: [-4, 38], fF: [30, 0], fB: [-28, 0], aux: 3, glow: 1 },
  ctnXPress: { hip: [14, -38], ln: 54, hd: 16, hF: [36, 52], hB: [-8, 40], fF: [44, 0], fB: [-44, -2], aux: 3, glow: 1 },
  ctnXRiseUp: { hip: [0, -78], ln: 14, hd: 6, hF: [26, 24], hB: [-6, 38], fF: [32, 0], fB: [-32, 0], aux: 3, glow: 0.6 },
  ctnXWatch: { hip: [-2, -84], ln: 4, hd: -10, hF: [18, -28], hB: [-6, 40], fF: [24, 0], fB: [-26, 0] },
  ctnXPoint: { hip: [4, -84], ln: 6, hd: -14, hF: [58, -30], hB: [-6, 40], fF: [30, 0], fB: [-28, 0], aux: 2, glow: 0.8 },
  ctnXWave: { hip: [0, -84], ln: 2, hd: 4, hF: [44, -10], hB: [-6, 40], fF: [24, 0], fB: [-26, 0] },
}));

const CTN_SP_AIR = 'ctnFall';

Object.assign(MOVES.constantino, {
  // bituca maldita: um peteleco e a brasa voa em arco. Paga, a bituca abre num rosto de sombra que atravessa quem encontra
  SN: {
    name: 'Bituca Maldita', s: 12, a: 3, r: 24, special: true,
    desc: 'A brasa voa em arco. Segure para pagar com sangue: um rosto de sombra atravessa o palco, acerta duas vezes e dá medo.',
    charge: ctnHolding(7),
    anim: [[0, 'ready'], [5, { p: 'ctnFlickHold', gh: 0.2 }, 'o'], [7, 'ctnFlickHold'], [12, { p: 'ctnFlick', gh: 0.8 }, 'snap'], [16, 'ctnFlick'], [26, 'ctnFlickRest', 'o'], [39, 'ready', 'sine']],
    proj: [[12, 'ctnEmber']],
    ev: [[5, 'ctnPalmCut'], [12, 'ctnFlickFx']],
    script: ctnSpell('SN'),
    cancel: ['X'], cw: [12, 28],
  },
  // soco selado: corre um passo e bate com o sinal na mão. Pago, o braço do demônio vem por cima e quebra a guarda
  SF: {
    name: 'Soco Selado', s: 13, a: 5, r: 22, special: true,
    desc: 'Investida com o punho marcado, joga na parede. Segure para pagar: o braço do demônio soca junto e quebra a guarda.',
    charge: ctnHolding(6),
    anim: [[0, 'ready'], [6, { p: 'ctnSealW', gh: 0.2 }, 'o'], [11, { p: 'ctnSealW', hip: [-20, -64] }], [13, { p: 'ctnSeal', gh: 1 }, 'snap'], [18, 'ctnSeal'], [26, { p: 'ctnSealEnd', gh: 0.2 }, 'o'], [40, 'ready', 'sine']],
    vel: [[0, 0], [10, 0], [12, 1040], [17, 620], [20, 0]],
    hits: [{
      f: 13, n: 5, seg: CTN_ARM, pad: 22, dmg: 76, stun: 28, bstun: 15, kb: [640, -180], akb: [640, -240], wb: true, stop: 9, h: 'mid', fx: 'ctnInk', sfx: 'ctnInk', big: 1, chip: 4,
      ch: { dmg: 132, gbreak: true, kb: [960, -420], akb: [960, -440], stop: 13, big: 2, fx: 'ctnHuge', sfx: 'ctnClaim', fear: 110, chip: 10 },
    }],
    ev: [[6, 'ctnPalmCut'], [12, 'ctnDash'], [13, 'ctnSealFx']],
    script: ctnSpell('SF'),
    cancel: ['X'], cw: [13, 30],
  },
  // sigilo de nanquim: risca a armadilha no chão, à frente. Pago, ela nasce embaixo do oponente e arma depressa
  SD: {
    name: 'Sigilo de Nanquim', s: 15, a: 2, r: 20, special: true,
    desc: 'Risca uma armadilha no chão (até duas): quem pisa é preso pelas mãos. De pé sobre ela, o preço cai à metade. Segure para pagar: nasce sob o oponente.',
    charge: ctnHolding(5),
    anim: [[0, 'ready'], [5, { p: 'ctnKneelW', gh: 0.2 }, 'o'], [10, { p: 'ctnKneel', gh: 0.3 }, 'o'], [15, { p: 'ctnKneelDraw', gh: 0.4 }, 'sine'], [18, 'ctnKneelDraw'], [26, 'ctnKneelW', 'o'], [37, 'ready', 'sine']],
    proj: [[15, 'ctnSigil']],
    ev: [[5, 'ctnPalmCut'], [10, 'ctnScratch']],
    script: ctnSpell('SD'),
    cancel: ['X'], cw: [15, 22],
    whiffCancel: true,
  },
  // mão que sobe: anti-aéreo. Ele chama com a palma e o braço de sombra sobe do chão. Paga, a mão agarra lá em cima e crava
  SU: {
    name: 'Mão que Sobe', s: 8, a: 5, r: 26, special: true, landEnds: true, landLag: 8,
    desc: 'Anti-aéreo: um braço de sombra sobe do chão, invulnerável no começo. Segure para pagar: nasce sob o oponente, agarra e crava no chão.',
    charge: ctnHolding(3),
    anim: [[0, 'ready'], [3, { p: 'ctnCallW', gh: 0.2 }, 'o'], [8, { p: 'ctnCall', gh: 0.9 }, 'snap'], [13, { p: 'ctnCallTop', gh: 0.5 }], [28, { p: 'ctnFall', gh: 0 }, 'o'], [39, 'ready', 'sine']],
    vel: [[0, 0], [5, 160], [9, 0]],
    inv: [1, 8],
    proj: [[8, 'ctnRiser']],
    hits: [{ f: 8, n: 5, seg: CTN_ARM, pad: 22, dmg: 38, stun: 26, bstun: 13, kb: [50, -860], akb: [50, -820], stop: 6, h: 'mid', fx: 'ctnInk', sfx: 'ctnPunchBig', chip: 2 }],
    ev: [[3, 'ctnPalmCut']],
    script: ctnSpell('SU'),
    jc: true, cancel: ['X'], cw: [8, 24],
  },
  // pacto de sangue: agarrão sem bloqueio. A palma cortada aperta a mão do oponente e toda a dívida muda de dono
  SB: {
    name: 'Pacto de Sangue', s: 8, a: 4, r: 26, special: true, cd: 150,
    desc: 'Agarrão que não se bloqueia e pega só quem está de pé e livre: passa toda a dívida para o oponente. Os demônios passam a cobrar dele, e cada cobrança devolve vida.',
    anim: [
      [0, 'ready'], [4, { p: 'ctnPactW', gh: 0.2 }, 'o'], [8, { p: 'ctnPact', gh: 0.7 }, 'snap'], [12, { p: 'ctnPact', hF: [56, -6] }], [18, 'ctnPactPull', 'o'], [24, { p: 'ctnPactPull', hd: 12 }], [30, { p: 'ctnPactOff', gh: 0.2 }, 'o'], [38, 'ready', 'sine'],
    ],
    vel: [[0, 0], [4, 300], [9, 60], [11, 0]],
    hits: [{ f: 8, n: 4, seg: CTN_ARM, pad: 26, dmg: 44, stun: 44, bstun: 0, kb: [0, 0], pullTo: 86, stop: 12, h: 'mid', fx: 'ctnBlood', sfx: 'ctnPact', big: 1, grab: true, unblock: true, g: 0, chip: 0, onHit: ctnTransfer }],
    ev: [[4, 'ctnPalmOffer']],
    cancel: ['X'], cw: [8, 34],
  },

  // ---------- no ar ----------
  JL: {
    name: 'Soco de Cima', s: 5, a: 4, r: 11, air: true, landLag: 5,
    anim: [[0, CTN_SP_AIR], [3, 'ctnAirJabW', 'o'], [5, { p: 'ctnAirJab', gh: 0.4 }, 'snap'], [9, 'ctnAirJab'], [20, CTN_SP_AIR, 'sine']],
    hits: [{ f: 5, n: 4, seg: CTN_ARM, pad: 18, dmg: 34, stun: 18, kb: [200, -180], akb: [180, -360], stop: 4, h: 'high', fx: 'ctnPunch', sfx: 'ctnPunch' }],
    cancel: ['JK', 'JH', 'JS', 'JLD', 'JKD', 'JHD', 'JSD'], cw: [5, 16],
  },
  JK: {
    name: 'Joelho no Ar', s: 6, a: 6, r: 12, air: true, landLag: 6,
    anim: [[0, CTN_SP_AIR], [4, 'ctnAirKnW', 'o'], [6, { p: 'ctnAirKn', gh: 0.5 }, 'snap'], [12, 'ctnAirKn'], [24, CTN_SP_AIR, 'sine']],
    hits: [{ f: 6, n: 6, seg: CTN_LEG_HIP, pad: 20, dmg: 48, stun: 20, kb: [320, -120], akb: [280, -340], stop: 5, h: 'high', fx: 'ctnKick', sfx: 'ctnKick' }],
    cancel: ['JH', 'JS', 'JHD', 'JSD'], cw: [6, 18],
  },
  // martelo duplo: as duas mãos fechadas descem juntas e cravam
  JH: {
    name: 'Martelo Duplo', s: 9, a: 8, r: 15, air: true, landLag: 9,
    anim: [[0, CTN_SP_AIR], [4, { p: 'ctnAirHamW', gh: 0.2 }, 'o'], [9, { p: 'ctnAirHam', gh: 1 }, 'snap'], [17, { p: 'ctnAirHam', gh: 0.3 }], [32, CTN_SP_AIR, 'sine']],
    hits: [{ f: 9, n: 8, seg: CTN_ARM, pad: 24, dmg: 64, stun: 22, kb: [240, -220], akb: [200, 900], gb: true, stop: 8, h: 'high', fx: 'ctnPunchBig', sfx: 'ctnPunchBig', big: 1 }],
    cancel: ['JS', 'JSD'], cw: [9, 24],
  },
  // carta marcada: tira uma carta do bolso e joga. Paga, três cartas em leque
  JS: {
    name: 'Carta Marcada', s: 8, a: 3, r: 17, air: true, special: true, landLag: 8,
    desc: 'Joga uma carta em diagonal. Segure para pagar: três cartas em leque, e quem é cortado fica com medo.',
    charge: ctnHolding(3, true),
    anim: [[0, CTN_SP_AIR], [3, { p: 'ctnAirCardW', gh: 0.2 }, 'o'], [8, { p: 'ctnAirCard', gh: 0.8 }, 'snap'], [11, 'ctnAirCard'], [28, CTN_SP_AIR, 'sine']],
    impulse: [[8, -120, 120]],
    proj: [[8, 'ctnCard']],
    ev: [[3, 'ctnPalmCut'], [8, 'ctnCardFx']],
    script: ctnSpell('JS', (M, F, O, f) => {
      if (f === 8 && F.chargeLv === 2) { spawnProjectile(M, F, O, 'ctnCard', { i: 1 }); spawnProjectile(M, F, O, 'ctnCard', { i: -1 }); }
    }),
  },
  JLD: {
    name: 'Cotovelo Cadente', s: 5, a: 4, r: 11, air: true, landLag: 5,
    anim: [[0, CTN_SP_AIR], [3, 'ctnAirElbW', 'o'], [5, { p: 'ctnAirElb', gh: 0.5 }, 'snap'], [9, 'ctnAirElb'], [20, CTN_SP_AIR, 'sine']],
    hits: [{ f: 5, n: 4, seg: CTN_ARM, pad: 20, dmg: 36, stun: 18, kb: [150, -100], akb: [150, 320], stop: 4, h: 'high', fx: 'ctnPunch', sfx: 'ctnPunch' }],
    cancel: ['JK', 'JH', 'JS', 'JKD', 'JHD', 'JSD'], cw: [5, 16],
  },
  // queda de bêbado: cai de mãos abertas e o pouso abre um tremor de sombra para os dois lados
  JHD: {
    name: 'Queda de Bêbado', s: 8, a: 14, r: 12, air: true, landEnds: true, landLag: 12,
    anim: [[0, CTN_SP_AIR], [5, { p: 'ctnAirDropW', gh: 0.3 }, 'o'], [8, { p: 'ctnAirDrop', gh: 1 }, 'snap'], [22, { p: 'ctnAirDrop', gh: 0.5 }], [34, { p: CTN_SP_AIR, gh: 0 }, 'sine']],
    impulse: [[8, 1650, 120]],
    hits: [{ f: 8, n: 14, seg: [CTN_ARM, CTN_LEG], pad: 22, dmg: 66, stun: 24, bstun: 16, kb: [200, -300], akb: [120, 1100], gb: true, stop: 8, h: 'high', fx: 'ctnPunchBig', sfx: 'ctnPunchBig', big: 1 }],
    onLand(M, F, O) { spawnProjectile(M, F, O, 'ctnTremor', { side: 1 }); spawnProjectile(M, F, O, 'ctnTremor', { side: -1 }); emit(M, 'mvfx', F, { name: 'ctnFloorCrack', o: {}, mv: 'JHD' }); },
  },
  // pisão do alto: desce de sola, quica no alvo
  JKD: {
    name: 'Pisão do Alto', s: 6, a: 16, r: 10, air: true, landEnds: true, landLag: 8,
    anim: [[0, CTN_SP_AIR], [4, { p: 'ctnTuck' }, 'o'], [6, { p: 'ctnAirStomp', gh: 0.7 }, 'snap'], [22, { p: 'ctnAirStomp', gh: 0.4 }], [32, CTN_SP_AIR, 'sine']],
    impulse: [[6, 1150, 860]],
    hitBounce: [240, 780],
    hits: [{ f: 6, n: 16, seg: CTN_LEG, pad: 22, dmg: 48, stun: 22, bstun: 14, kb: [300, -160], akb: [260, 600], stop: 5, h: 'high', fx: 'ctnKick', sfx: 'ctnKick' }],
  },
  // queda selada: mergulha com o sinal para baixo; no pouso as mãos saem dos dois lados. Paga, ainda deixa um sigilo no chão
  JSD: {
    name: 'Queda Selada', s: 8, a: 12, r: 12, air: true, special: true, landEnds: true, landLag: 12,
    desc: 'Mergulho com o sinal na mão: o pouso abre mãos para os dois lados. Segure para pagar: bate mais forte e deixa um sigilo armado onde caiu.',
    charge: ctnHolding(3, true),
    anim: [[0, CTN_SP_AIR], [3, { p: 'ctnAirDropW', gh: 0.2 }, 'o'], [8, { p: 'ctnAirSeal', gh: 1 }, 'snap'], [20, { p: 'ctnAirSeal', gh: 0.6 }], [32, CTN_SP_AIR, 'sine']],
    impulse: [[8, 1500, 180]],
    hits: [{
      f: 8, n: 12, seg: CTN_ARM, pad: 24, dmg: 56, stun: 24, bstun: 13, kb: [160, -240], akb: [120, 900], gb: true, stop: 7, h: 'high', fx: 'ctnInk', sfx: 'ctnInk', big: 1, chip: 3,
      ch: { dmg: 92, stop: 10, big: 2, fx: 'ctnHuge', sfx: 'ctnClaim', fear: 90 },
    }],
    ev: [[3, 'ctnPalmCut']],
    script: ctnSpell('JSD'),
    onLand(M, F, O) {
      spawnProjectile(M, F, O, 'ctnTremor', { side: 1, hands: true }); spawnProjectile(M, F, O, 'ctnTremor', { side: -1, hands: true });
      if (F.chargeLv === 2) spawnProjectile(M, F, O, 'ctnSigil', { at: F.x });
      emit(M, 'mvfx', F, { name: 'ctnFloorCrack', o: {}, mv: 'JSD' });
    },
  },

  // ---------- supremo ----------
  // ele corta a mão devagar, estende e aperta contra o chão: o que subir dali abre a cinemática
  X: {
    name: 'O Credor', super: true, special: true, freeze: 44,
    desc: 'Corta a palma e aperta contra o chão: uma mão agarra o oponente e abre o pacto. O Credor sobe e cobra. Toda a dívida, a dele e a transferida, vira dano extra.',
    s: 46, a: 8, r: 30,
    anim: [
      [0, 'ready'], [8, { p: 'ctnXCut' }, 'o'], [24, { p: 'ctnXCut', hd: 18 }, 'sine'], [34, { p: 'ctnXOffer' }, 'o'], [42, { p: 'ctnXOffer', hd: 8 }], [46, { p: 'ctnXPress', gh: 0.8 }, 'snap'], [54, 'ctnXPress'], [84, { p: 'ready', gh: 0 }, 'sine'],
    ],
    hits: [{ f: 46, n: 8, box: [-20, -220, 380, 220], dmg: 30, stun: 40, bstun: 26, kb: [60, -200], stop: 10, h: 'mid', fx: 'ctnHands', sfx: 'ctnClaim', chip: 30, g: 60, big: 2, cine: 'ctnCredor' }],
    ev: [[6, 'ctnXBlade'], [24, 'ctnXDrip'], [46, 'ctnXPressFx']],
  },
});

// ---------- projéteis ----------
// a brasa da bituca: voa em arco e estoura. Paga: o rosto de sombra, reto, atravessa e acerta de novo
PROJ.ctnEmber = {
  life: 74, hits: 1, rehit: 22,
  hit: { dmg: 46, stun: 24, bstun: 12, kb: [300, -160], akb: [300, -320], stop: 6, h: 'mid', fx: 'ctnBurn', sfx: 'ctnBurn', chip: 3, g: 14 },
  init(M, P, F) {
    P.o.paid = F.chargeLv === 2;
    P.x = F.x + F.face * 92; P.y = F.y - 128; P.face = F.face;
    if (P.o.paid) {
      P.vx = F.face * 760; P.vy = 0; P.hits = 2; P.y = F.y - 118;
      P.hitOverride = Object.assign({}, HIT_DEFAULTS, { idx: 0, dmg: 52, stun: 30, bstun: 15, kb: [260, -140], akb: [260, -360], stop: 8, h: 'mid', fx: 'ctnFaceHit', sfx: 'ctnScream', big: 1, chip: 6, g: 22, fear: 150 });
    } else { P.vx = F.face * 880; P.vy = -300; }
  },
  step(M, P) {
    P.x += P.vx * DT; P.y += P.vy * DT;
    if (P.o.paid) return;
    P.vy += 1150 * DT;
    if (P.y >= -8) { P.y = -8; emit(M, 'ctnEmberOut', M.fighters[P.owner], { px: P.x }); killProj(M, P, 'floor'); }
  },
  box(P) { return P.o.paid ? [P.x - 60, P.y - 74, 120, 148] : [P.x - 30, P.y - 30, 60, 60]; },
};
// a armadilha: nanquim no chão. Não bloqueia: pisou, as mãos pegam os tornozelos
PROJ.ctnSigil = {
  life: 540, hits: 1, limit: 2, noClash: true, noReflect: true, rehit: 99,
  hit: { dmg: 48, stun: 46, bstun: 0, kb: [0, 0], stop: 9, h: 'low', fx: 'ctnHands', sfx: 'ctnClaim', big: 1, unblock: true, g: 0, chip: 0 },
  init(M, P, F, O, o) {
    const paid = F.chargeLv === 2 && o.at === undefined, lim = ctnLim() - 40;
    P.o.paid = paid;
    P.o.r = paid ? CTN_SIGIL_R_PAID : CTN_SIGIL_R;
    P.o.arm = paid ? CTN_SIGIL_ARM_PAID : CTN_SIGIL_ARM;
    P.x = clamp(o.at !== undefined ? o.at : paid ? O.x : F.x + F.face * 168, -lim, lim); P.y = 0;
    if (paid) P.hitOverride = Object.assign({}, HIT_DEFAULTS, { idx: 0, dmg: 78, stun: 52, bstun: 0, kb: [0, 0], akb: [0, -380], stop: 11, h: 'low', fx: 'ctnHands', sfx: 'ctnClaim', big: 2, unblock: true, g: 0, chip: 0, fear: 130 });
    emit(M, 'ctnSigilNew', F, { id: P.id, px: P.x, r: P.o.r, arm: P.o.arm, paid });
  },
  active(P) { return P.t >= P.o.arm; },
  box(P) { return [P.x - P.o.r, -70, P.o.r * 2, 70]; },
  onContact(M, P, r, A, D) {
    if (r !== 'hit') return;
    if (D.st === 'hitstun') playAnim(D, 'ctnGrasped');
    emit(M, 'ctnGrasp', A, { target: D.slot, t: (P.hitOverride || PROJ.ctnSigil.hit).stun, px: P.x });
  },
};
// o braço de sombra que sobe do chão. Pago, segura lá em cima e crava
PROJ.ctnRiser = {
  life: 30, hits: 1, noClash: true, noReflect: true, rehit: 90,
  hit: { dmg: 62, stun: 30, bstun: 14, kb: [40, -1060], akb: [40, -1040], stop: 8, h: 'mid', fx: 'ctnHands', sfx: 'ctnClaim', big: 1, chip: 4, g: 20, jp: 0 },
  init(M, P, F, O) {
    const paid = F.chargeLv === 2, lim = ctnLim();
    P.o.paid = paid;
    P.x = clamp(paid ? O.x : F.x + F.face * 118, -lim, lim); P.y = 0;
    if (paid) {
      P.life = 52; P.hits = 2;
      P.hitOverride = Object.assign({}, HIT_DEFAULTS, { idx: 0, dmg: 92, stun: 40, bstun: 16, kb: [0, -760], akb: [0, -760], stop: 10, h: 'mid', fx: 'ctnHands', sfx: 'ctnClaim', big: 1, chip: 6, g: 26, jp: 0, fear: 90 });
    }
    emit(M, 'ctnRiserNew', F, { id: P.id, px: P.x, paid });
  },
  active(P) { return P.t >= 5 && P.t < 24; },
  step(M, P) {
    if (!P.o.held) return;
    const D = M.fighters[1 - P.owner];
    if (D.st !== 'juggle' || D.hp <= 0) { P.o.held = false; D.noPush = 0; return; }
    if (P.t < P.o.slam) {
      D.x = lerp(D.x, P.x, 0.3); D.y = lerp(D.y, -CTN_RISER_TOP, 0.28);
      D.vx = 0; D.vy = 0; D.noPush = 1; D.stunT = Math.max(D.stunT, D.sf + 10);
      if (D.anim !== 'ctnThroat') playAnim(D, 'ctnThroat');
      return;
    }
    P.o.held = false;
    D.noPush = 0; D.vy = 1750; D.gb = true; D.stunT = D.sf + 32;
    playAnim(D, 'airHit');
    emit(M, 'ctnRiserSlam', M.fighters[P.owner], { target: D.slot, id: P.id });
  },
  box(P) { const h = Math.min(CTN_RISER_TOP + 80, 70 + P.t * 26); return [P.x - 58, -h, 116, h]; },
  onContact(M, P, r, A, D) {
    if (r === 'hit' && P.o.paid && D.hp > 0) { P.o.held = true; P.o.slam = P.t + CTN_RISER_HOLD; }
  },
};
const CTN_RISER_TOP = 250, CTN_RISER_HOLD = 22;
// carta marcada: corta o ar em diagonal
PROJ.ctnCard = {
  life: 42, hits: 1,
  hit: { dmg: 40, stun: 22, bstun: 12, kb: [240, -120], akb: [220, -300], stop: 5, h: 'high', fx: 'ctnCut', sfx: 'ctnCard', chip: 3, g: 12 },
  init(M, P, F, O, o) {
    const i = o.i || 0, a = (22 + i * 18) * DEG;
    P.x = F.x + F.face * 70; P.y = F.y - 118; P.face = F.face;
    P.vx = F.face * Math.cos(a) * 1080; P.vy = Math.sin(a) * 1080;
    if (F.chargeLv === 2) P.hitOverride = Object.assign({}, HIT_DEFAULTS, { idx: 0, dmg: 34, stun: 24, bstun: 12, kb: [240, -120], akb: [220, -300], stop: 5, h: 'high', fx: 'ctnCut', sfx: 'ctnCard', chip: 3, g: 12, fear: 80 });
  },
  step(M, P) { P.x += P.vx * DT; P.y += P.vy * DT; if (P.y >= -6) { P.vx = 0; P.vy = 0; P.y = -6; P.t = Math.max(P.t, P.life - 14); } },
  box(P) { return [P.x - 26, P.y - 22, 52, 44]; },
};
// tremor de sombra do pouso: corre rente ao chão para um lado
PROJ.ctnTremor = {
  life: 16, hits: 1, noClash: true, noReflect: true,
  hit: { dmg: 30, stun: 20, bstun: 10, kb: [300, -420], stop: 5, h: 'low', fx: 'ctnHands', sfx: 'ctnClaim', chip: 3, g: 10 },
  init(M, P, F, O, o) { P.face = o.side || 1; P.x = F.x; P.y = 0; },
  box(P) { const r = 50 + P.t * 15; return P.face > 0 ? [P.x, -84, r, 84] : [P.x - r, -84, r, 84]; },
};
// a mão do porão: sobe à frente e derruba (o golpe ↓ pesado)
PROJ.ctnCellar = {
  life: 18, hits: 1, noClash: true, noReflect: true,
  hit: { dmg: 40, stun: 24, bstun: 12, kb: [90, -620], akb: [80, -620], stop: 6, h: 'low', fx: 'ctnHands', sfx: 'ctnClaim', big: 1, chip: 4, g: 18 },
  init(M, P, F, O, o) { P.x = clamp(F.x + F.face * (o.d || 190), -ctnLim(), ctnLim()); P.y = 0; emit(M, 'ctnRiserNew', F, { id: P.id, px: P.x, small: true }); },
  active(P) { return P.t >= 3 && P.t < 13; },
  box(P) { return [P.x - 52, -170, 104, 170]; },
};

// ---------- cinemática do supremo: O Credor ----------
CHAR_DEFS.constantino.anims['cine.ctnCredor'] = {
  k: [
    // a mão ainda no chão; levanta devagar, olha para cima, puxa o cigarro enquanto a coisa sobe
    [0, { p: 'ctnXPress', glow: 1 }], [40, { p: 'ctnXPress', hd: 10 }, 'sine'], [58, { p: 'ctnXRiseUp' }, 'o'], [84, { p: 'ctnXWatch' }, 'o'], [120, { p: 'ctnXWatch', hd: -20 }, 'sine'],
    // aponta: é aquele ali
    [150, { p: 'ctnXPoint', gh: 0.3 }, 'o'], [188, { p: 'ctnXPoint', hd: -8 }, 'sine'],
    // a mordida; ele nem olha, abana a fumaça e acende outro
    [214, { p: 'ctnXWave' }, 'o'], [232, { p: 'ctnLight' }, 'o'], [258, { p: 'ctnLight', hd: 18 }, 'sine'], [272, 'ctnExhale', 'o'], [290, { p: 'ready' }, 'sine'],
  ],
  blend: 2,
};

const CTN_X_LEN = 290, CTN_X_BITE = 208;
const CTN_X_DMG = [[132, 24], [150, 28], [168, 32], [186, 36]];

CINE.ctnCredor = {
  len: CTN_X_LEN, aAnim: 'cine.ctnCredor',
  vAnim: [[0, 'ctnGrasped'], [106, 'ctnThroat'], [CTN_X_BITE - 4, 'airHit']],
  setup(M, A, D) {
    const f = A.face, lim = ARENA.half - ARENA.wallPad - 90;
    const ax = clamp(A.x, -lim + 300, lim - 300), vx = ax + f * 250;
    // toda a dívida entra na conta: 1 de dano por ponto
    const owed = (A.ctnDebt || 0) + (D.ctnOwed || 0);
    if (owed > 0) D.hp = Math.max(1, D.hp - owed);
    D.comboDmg += owed;
    A.ctnDebt = 0; A.ctnClock = 0; D.ctnOwed = 0;
    emit(M, 'ctnCredorDebt', A, { target: D.slot, n: owed });
    return {
      a: [[0, A.x, 0], [8, ax, 0], [CTN_X_LEN, ax, 0]],
      // os tornozelos presos; depois a mão o tira do chão, aperta e o leva até a boca
      v: [[0, D.x, D.y], [14, vx, 0, 'o'], [106, vx, 0], [122, vx, -190, 'o'], [150, vx - f * 14, -220], [168, vx + f * 14, -240], [186, vx, -270], [200, vx - f * 40, -330, 'sine'], [CTN_X_BITE, vx - f * 40, -330]],
    };
  },
  events: [
    [2, 'ctnXBlack'], [14, 'ctnXWhisper'], [20, 'ctnXCircle'], [52, 'ctnXCrack'], [60, 'ctnXHands'], [84, 'ctnXRise'], [100, 'ctnXFaces'], [118, 'ctnXEyes'],
    [122, 'ctnXGrab'],
    ...CTN_X_DMG.map(([f]) => [f - 2, 'ctnXSqueeze']),
    ...CTN_X_DMG.map(([f, dmg]) => [f, 'dmg', { dmg, fx: 'ctnBlood', sfx: 'ctnBone', big: 1 }]),
    [190, 'ctnXJaw'], [CTN_X_BITE, 'ctnXBite'], [222, 'ctnXSink'], [236, 'ctnXLighter'], [268, 'ctnXFade'],
  ],
  // a mordida derruba o rival onde ele está (kb x 0): com recuo ele caía deitado sobre os pés do Constantino
  final: { f: CTN_X_BITE, hit: { dmg: 116, stun: 44, kb: [0, 1000], akb: [0, 1000], gb: true, stop: 20, h: 'high', fx: 'ctnHuge', sfx: 'ctnBite', big: 2 } },
  cam: [[0, 'victim', 1.1], [14, 'attacker', 1.5], [48, 'attacker', 1.34], [60, 'mid', 0.9], [84, 'mid', 0.68], [118, 'mid', 0.62], [150, 'mid', 0.66], [188, 'victim', 0.86], [CTN_X_BITE, 'victim', 1.05], [226, 'mid', 0.8], [240, 'attacker', 1.4], [272, 'attacker', 1.24], [290, 'mid', 1.0]],
};

// a IA de longe risca sigilos e joga a bituca, usa a mão que sobe como anti-aéreo e, nas rotas, briga sujo. Quando a dívida
// aperta, procura o pacto e sai da roda; com a vida sobrando, paga o feitiço segurando o botão
const CTN_AI_HOLD = 26;   // preparo + os quadros de pagar
function ctnAiHook(AI, M, F, O, dist) {
  const R = () => aiRand(AI);
  const hold = (id) => {
    const bits = slotBits(F, id);
    AI.plan = [{ bits, n: CTN_AI_HOLD }, { bits: 0, n: 6 }];
    return bits;
  };
  // saindo da roda: o círculo cravou embaixo dele
  const Q = M.projectiles.find(P => !P.dead && P.type === 'ctnDemand' && P.owner === F.slot && !P.o.owed && P.t > CTN_DEMAND_TRACK);
  if (Q && Math.abs(F.x - Q.x) < CTN_DEMAND_R + 20 && R() < 0.5 * AI.cfg.block + 0.3) {
    const away = Math.abs(O.x - Q.x) < CTN_DEMAND_R ? (F.x >= Q.x ? IN.RIGHT : IN.LEFT) : (O.x > Q.x ? IN.RIGHT : IN.LEFT);
    AI.plan = [{ bits: away, n: 2 }, { bits: 0, n: 2 }, { bits: away, n: 8 }];
    return away;
  }
  // pacto quando a dívida pesa e o oponente está de pé por perto
  if (F.ctnDebt >= 34 && dist < 130 && !(F.cd.SB > 0) && !CTN_HELD_ST.has(O.st) && O.y > -2 && R() < 0.16) return aiPress(AI, F, 'SB');
  // supremo com dívida rende mais: não espera a abertura perfeita
  if (F.meter >= 100 && (F.ctnDebt + (O.ctnOwed || 0)) >= 40 && dist < 300 && R() < 0.05) return IN.SUPER;
  // paga um feitiço quando sobra vida e o relógio não aperta
  if (F.hp > F.hpMax * 0.45 && F.ctnDebt < 60 && R() < 0.012) {
    if (dist > 300) return hold(R() < 0.5 ? 'SD' : 'SN');
    if (dist > 170) return hold(R() < 0.5 ? 'SF' : 'SN');
  }
  // arma um sigilo quando há espaço
  const mine = M.projectiles.filter(P => !P.dead && P.type === 'ctnSigil' && P.owner === F.slot).length;
  if (mine < 2 && dist > 240 && R() < 0.012) return aiPress(AI, F, 'SD');
  return undefined;
}

Object.assign(AI_DATA.constantino, {
  far: ['SN', 'SD', 'SN'], mid: ['SN', 'HF', 'SF', 'SD'], antiAir: ['SU', 'HU', 'LU'], approach: ['SF', 'HF'],
  aiHook: ctnAiHook,
  combos: AI_DATA.constantino.combos.concat([['L1', 'L2', 'SU'], ['K', 'SF'], ['L1', 'L2', 'L3', 'SF'], ['HF', 'SN'], ['L1', 'L2', 'HU', 'J', 'JS', 'JSD']]),
  punish: AI_DATA.constantino.punish.concat([['L1', 'L2', 'SF'], ['SF'], ['L1', 'L2', 'L3', 'SF']]),
});
