// Monge Exorcista — sequências de leve e de chute (etapa 2 e combo fluido de cada direção). Cada combo fluido usa uma peça
// que só ele tem, e o último golpe de todos arranca a alma do selado (`xrcExpel`). Papéis de cena (os que caem da fieira na
// Romaria, os degraus da Escada, o painel) são desenho e não contam como papel no palco. No fim, o kit inteiro é
// cadastrado em CHAR_DEFS.exorcist.
// Leve: → Romaria (três passos, uma ponteira por passo, os papéis caem em fila e as argolas varrem a fila para cima dele);
// ↓ Varal (a fieira esticada rente ao chão: ele tropeça e senta); ↑ Escada de Papel (sobe pisando em três papéis colados
// no ar e desce as argolas com as duas mãos); ← Reverência (escorrega por baixo do braço, sai atrás e o cesto grande
// demais bate no rosto dele; ainda curvado, a ponteira sobe de trás).
// Chute: parado Sandálias (as sandálias de palha chutadas na cara, uma a uma, e calçadas de volta num pulinho); →
// Painel de Papel (quatro papéis num painel entre os dois e os dois pés atravessando); ↓ Cilindro de Oração (de joelho, o
// bastão deitado gira rente ao chão, as tiras fazendo roda); ↑ Cesto (tira o tengai, enfia na cabeça dele no ar, chuta o
// cesto e o cesto volta quicando); ← Seis Voltas (as seis argolas rolam pelo chão entre as pernas dele, voltam e sobem
// pela haste; a sexta chega com a pancada).
'use strict';

Object.assign(XRC_DEF.poses, xrcPoses({
  // ---------- etapas 2 ----------
  xrcPoke2: { hip: [18, -74], ln: 22, hd: 6, hF: [52, -6], hB: [22, -2], fF: [54, 0], fB: [-26, 0], sa: 182, sg: 66, sb: 120, glow: 0.3 },
  xrcKnee: { hip: [8, -62], ln: 30, hd: 20, hF: [40, 26], hB: [16, 18], fF: [44, 0], fB: [-34, 0], sa: -156, sg: 100, sb: 150 },
  xrcChin2: { hip: [0, -90], ln: -4, hd: -8, hF: [40, -10], hB: [4, -20], fF: [20, -36], fB: [-14, -20], sa: -30, sg: 100, glow: 0.6 },
  xrcGrab: { hip: [10, -78], ln: 12, hd: 6, hF: [24, 8], hB: [56, -16], fF: [34, 0], fB: [-26, 0], sa: -86, sg: 126 },
  xrcGrabPull: { hip: [-10, -80], ln: -8, hd: 8, hF: [26, 4], hB: [-4, -10], fF: [28, 0], fB: [-30, 0], sa: -92, sg: 126 },
  xrcKick2: { hip: [-4, -84], ln: -14, hd: 14, hF: [22, 0], hB: [8, -18], fF: [-10, 0], fB: [80, -58], sa: -94, sg: 122 },
  xrcStep2: { hip: [10, -84], ln: -18, hd: 16, hF: [18, -4], hB: [2, -22], fF: [90, -56], fB: [-10, 0], sa: -104, sg: 116 },
  xrcLowSweep: { hip: [-2, -40], ln: 24, hd: 16, hF: [30, 32], hB: [-8, 36], fF: [-24, 0], fB: [84, -6], sa: -84, sg: 72 },
  xrcAirKickHi: { hip: [0, -90], ln: -26, hd: 20, hF: [20, -10], hB: [-6, -26], fF: [48, -96], fB: [-12, -30], sa: -100, sg: 112 },
  xrcWheel: { hip: [0, -84], ln: -14, hd: 14, hF: [20, 6], hB: [4, -10], fF: [82, -56], fB: [-12, 0], sa: -90, sg: 120 },
  // ---------- combos ----------
  // Romaria: o passo medido com a ponteira; a meia volta e as argolas varrendo rente ao chão para cima
  xrcRomaW: { hip: [-4, -78], ln: 4, hd: 12, hF: [20, 4], hB: [6, -4], fF: [30, -6], fB: [-26, 0], sa: 188, sg: 62, sb: 120 },
  xrcRoma: { hip: [12, -76], ln: 16, hd: 10, hF: [48, -4], hB: [22, 0], fF: [44, 0], fB: [-26, 0], sa: 184, sg: 64, sb: 120, glow: 0.3 },
  xrcRomaGiro: { hip: [0, -78], ln: 6, hd: 10, hF: [30, 10], hB: [14, 8], fF: [24, 0], fB: [-28, 0], sa: 90, sg: 60, sb: 30 },
  xrcRomaVarre: { hip: [12, -68], ln: 22, hd: 10, hF: [52, 8], hB: [32, 10], fF: [44, 0], fB: [-36, 0], sa: -24, sg: 64, sb: 36, glow: 1 },
  // Varal: de cócoras, a ponteira nos tornozelos; a fieira esticada entre a ponteira e a mão de trás, e ele levanta
  xrcVaral: { hip: [4, -52], ln: 30, hd: 22, hF: [40, 26], hB: [12, 26], fF: [40, 0], fB: [-34, 0], sa: -152, sg: 96, sb: 150 },
  xrcVaralEstica: { hip: [-6, -44], ln: 26, hd: 22, hF: [50, 40], hB: [-30, 46], fF: [36, 0], fB: [-40, 0], sa: 10, sg: 30, aux: 4 },
  xrcVaralSobe: { hip: [6, -84], ln: -10, hd: -4, hF: [52, -20], hB: [-10, -30], fF: [32, 0], fB: [-30, 0], sa: -16, sg: 30, aux: 4, glow: 1 },
  // Escada de Papel: um degrau (o joelho alto, o pé de trás no papel); lá em cima as duas mãos erguem e descem as argolas
  xrcDegrau: { hip: [0, -88], ln: 8, hd: 10, hF: [28, -10], hB: [10, -36], fF: [24, -50], fB: [-10, 0], sa: -80, sg: 110 },
  xrcTopo: { hip: [0, -92], ln: -16, hd: -6, hF: [10, -58], hB: [-8, -52], fF: [18, -30], fB: [-14, -16], sa: -150, sg: 110, sb: 60 },
  xrcDesce: { hip: [0, -88], ln: 26, hd: 14, hF: [44, 18], hB: [26, 16], fF: [14, -36], fB: [-14, -22], sa: 60, sg: 80, sb: 40, glow: 1 },
  // Reverência: escorrega rente ao chão; a reverência funda (o cesto vai na cara); a ponteira sobe por cima das costas
  xrcDesliza: { hip: [8, -36], ln: 48, hd: 22, hF: [30, 34], hB: [-20, 40], fF: [54, 0], fB: [-40, 0], sa: 176, sg: 70 },
  xrcCurva: { hip: [-6, -70], ln: 68, hd: 30, hF: [-10, 36], hB: [-18, 30], fF: [26, 0], fB: [-20, 0], sa: -94, sg: 90 },
  xrcCurvaPonteira: { hip: [-6, -70], ln: 64, hd: 28, hF: [-24, 4], hB: [-16, 14], fF: [26, 0], fB: [-20, 0], sa: 158, sg: 150, glow: 1 },
  // Sandálias: o pé chicoteia e a sandália voa; o pulinho para calçar; a sola no peito
  xrcFlick: { hip: [-6, -86], ln: -12, hd: 14, hF: [24, -2], hB: [10, -20], fF: [60, -74], fB: [-20, 0], sa: -94, sg: 122 },
  xrcFlick2: { hip: [-6, -86], ln: -12, hd: 14, hF: [24, -2], hB: [10, -20], fF: [-12, 0], fB: [58, -76], sa: -94, sg: 122 },
  xrcHop: { hip: [0, -84], ln: 6, hd: 12, hF: [26, 10], hB: [10, -10], fF: [14, -20], fB: [-12, -18], sa: -90, sg: 120 },
  xrcSole: { hip: [-10, -84], ln: -22, hd: 16, hF: [20, -4], hB: [4, -24], fF: [92, -66], fB: [-22, 0], sa: -98, sg: 120, glow: 1 },
  // Painel de Papel: as duas mãos espalmam quatro papéis no ar; os dois pés atravessam o painel
  xrcLeque: { hip: [-6, -82], ln: 0, hd: 6, hF: [40, -30], hB: [56, -6], fF: [26, 0], fB: [-28, 0], sa: -60, sg: 100, aux: 1 },
  xrcVoa: { hip: [0, -92], ln: -34, hd: 22, hF: [10, -20], hB: [-20, -30], fF: [86, -40], fB: [76, -20], sa: -120, sg: 110, glow: 1 },
  // Cilindro de Oração: de joelho, o bastão deitado rente ao chão (o giro vem do canal turn)
  xrcRoda: { hip: [-2, -46], ln: 18, hd: 18, hF: [44, 40], hB: [24, 42], fF: [34, 0], fB: [-44, 0], sa: 2, sg: 88, sb: 64 },
  // Cesto: o chute que sobe; de costas, a mão de trás tira o tengai; enfia na cabeça do rival; o chute no cesto
  xrcCestoTira: { hip: [0, -90], ln: 4, hd: 6, hF: [24, -6], hB: [6, -60], fF: [18, -34], fB: [-14, -20], sa: -90, sg: 120, aux: 3 },
  xrcCestoEnfia: { hip: [0, -90], ln: 12, hd: 4, hF: [22, -4], hB: [58, -44], fF: [18, -34], fB: [-14, -20], sa: -90, sg: 120, aux: 3 },
  xrcCestoChuta: { hip: [0, -90], ln: -28, hd: 18, hF: [18, -8], hB: [-8, -30], fF: [60, -110], fB: [-14, -26], sa: -100, sg: 112, glow: 1 },
  // Seis Voltas: o coice de costas; o bastão de pé e as argolas rolando; a cabeça vazia que volta a se encher e bate
  xrcCoice: { hip: [8, -80], ln: 24, hd: 18, hF: [22, 20], hB: [10, -2], fF: [12, 0], fB: [-86, -42], sa: -96, sg: 116 },
  xrcAros: { hip: [-4, -84], ln: -2, hd: 18, hF: [28, -16], hB: [16, -6], fF: [24, 0], fB: [-28, 0], sa: -90, sg: 140, glow: 0.5 },
  xrcArosFecha: { hip: [14, -70], ln: 24, hd: 10, hF: [52, -8], hB: [34, 2], fF: [44, 0], fB: [-34, 0], sa: -10, sg: 90, sb: 50, glow: 1 },
}));

Object.assign(MOVES.exorcist, {
  // ================= leve → =================
  LF2: {
    name: 'Ponteira Adiante', s: 6, a: 3, r: 15,
    anim: [[0, 'xrcPoke'], [3, 'xrcPokeW', 'o'], [6, { p: 'xrcPoke2', gh: 0.5 }, 'snap'], [9, 'xrcPoke2'], [16, 'xrcPokeEnd', 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 420], [7, 120], [9, 0]],
    hits: [{ f: 6, n: 3, seg: XRC_FERRULE_LONG, pad: 18, dmg: 30, stun: 21, bstun: 11, kb: [200, 0], stop: 4, h: 'mid', fx: 'xrcPonteira', sfx: 'xrcTap' }],
    ev: [[2, 'xrcPassoFx'], [6, 'xrcPonteiraFx']],
  },
  // Romaria: três passos medidos, uma ponteira por passo; a cada passo um papel cai da fieira e gruda no chão atrás dele,
  // em fila; no fim ele gira e as argolas varrem a fila inteira para cima do rival
  LCF: {
    name: 'Romaria', s: 3, a: 28, r: 22, multi: true,
    anim: [
      [0, 'xrcPokeEnd'], [1, 'xrcRomaW', 'o'], [3, { p: 'xrcRoma', gh: 0.4 }, 'snap'], [7, 'xrcRomaW', 'o'], [10, { p: 'xrcRoma', gh: 0.4 }, 'snap'], [14, 'xrcRomaW', 'o'], [17, { p: 'xrcRoma', gh: 0.5 }, 'snap'],
      [21, { p: 'xrcRomaGiro', turn: 0.6 }, 'o'], [24, { p: 'xrcRomaGiro', turn: 1.4, gh: 0.6 }, 'l'], [27, { p: 'xrcRomaVarre', turn: 2, gh: 1 }, 'snap'], [32, { p: 'xrcRomaVarre', turn: 2 }], [42, { p: 'xrcSlamEnd', turn: 2 }, 'o'], [53, { p: 'ready', turn: 2 }, 'sine'],
    ],
    hits: [
      { f: 3, n: 2, seg: XRC_FERRULE, pad: 18, dmg: 18, stun: 30, bstun: 9, kb: [0, 0], stop: 3, h: 'mid', fx: 'xrcPonteira', sfx: 'xrcTap' },
      { f: 10, n: 2, seg: XRC_FERRULE, pad: 18, dmg: 18, stun: 30, bstun: 9, kb: [0, 0], stop: 3, h: 'mid', fx: 'xrcPonteira', sfx: 'xrcTap' },
      { f: 17, n: 2, seg: XRC_FERRULE, pad: 18, dmg: 20, stun: 30, bstun: 9, kb: [0, 0], stop: 3, h: 'mid', fx: 'xrcPonteira', sfx: 'xrcTap' },
      { f: 27, n: 4, seg: XRC_RING, pad: 28, dmg: 54, stun: 36, bstun: 16, kb: [620, -520], akb: [620, -540], stop: 10, h: 'mid', fx: 'xrcRomariaHit', sfx: 'xrcRingBig', big: 1, xrcExpel: true },
    ],
    noPush: [2, 28],
    ev: [[1, 'xrcPassoFx'], [5, 'xrcRomariaPapel'], [8, 'xrcPassoFx'], [12, 'xrcRomariaPapel'], [15, 'xrcPassoFx'], [19, 'xrcRomariaPapel'], [27, 'xrcRomariaVarre']],
    script(M, F, O, f) {
      if (f <= 2 && !F.connected) chaseTo(F, xrcPast(O), 80, 560);
      if (!xrcCanHold(F)) return;
      xrcPin(M, F, O, f, 3, 26, 'hitMid');
      if (f >= 3 && f <= 20) { if (F.xrcHoldQ && F.xrcHoldQ.at === M.frame) F.xrcHoldQ.push = F.face * 3; xrcClose(F, xrcPast(O), 84, 0.35); }
      if (f >= 21) F.vx = 0;
    },
    cancel: ['X'], cw: [31, 48],
  },

  // ================= leve ↓ =================
  LD2: {
    name: 'Ponteira no Joelho', s: 6, a: 3, r: 15,
    anim: [[0, 'xrcFoot'], [3, { p: 'xrcFootW', hip: [-6, -66] }, 'o'], [6, { p: 'xrcKnee', gh: 0.5 }, 'snap'], [9, 'xrcKnee'], [16, { p: 'xrcFoot', gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 240], [7, 0]],
    hits: [{ f: 6, n: 3, seg: XRC_FERRULE, pad: 18, dmg: 28, stun: 22, bstun: 11, kb: [140, 0], stop: 4, h: 'low', fx: 'xrcPonteira', sfx: 'xrcTap' }],
    ev: [[6, 'xrcPonteiraChao']],
  },
  // Varal: duas ponteiras nos tornozelos; a fieira de papéis esticada entre a ponteira e a mão, rente ao chão; ele levanta e
  // o rival tropeça no varal e senta
  LCD: {
    name: 'Varal', s: 3, a: 21, r: 24, multi: true,
    anim: [
      [0, 'xrcKnee'], [1, { p: 'xrcVaral', hip: [-2, -56] }, 'o'], [3, { p: 'xrcVaral', gh: 0.5 }, 'snap'], [6, { p: 'xrcVaral', hip: [-2, -56] }, 'o'], [8, { p: 'xrcVaral', hF: [44, 30], gh: 0.5 }, 'snap'],
      [12, { p: 'xrcVaralEstica', gh: 0.2 }, 'o'], [17, 'xrcVaralEstica'], [20, { p: 'xrcVaralSobe', gh: 0.8 }, 'snap'], [26, 'xrcVaralSobe'], [36, { p: 'xrcTapEnd', aux: 0 }, 'o'], [48, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 2, seg: XRC_FERRULE, pad: 18, dmg: 20, stun: 30, bstun: 10, kb: [0, 0], stop: 3, h: 'low', fx: 'xrcPonteira', sfx: 'xrcTap' },
      { f: 8, n: 2, seg: XRC_FERRULE, pad: 18, dmg: 20, stun: 30, bstun: 10, kb: [0, 0], stop: 3, h: 'low', fx: 'xrcPonteira', sfx: 'xrcTap' },
      { f: 20, n: 4, box: [0, -80, 190, 84], dmg: 54, stun: 36, bstun: 16, kb: [220, -440], akb: [220, -440], kd: true, stop: 10, h: 'low', fx: 'xrcVaralHit', sfx: 'xrcEstica', big: 1, xrcExpel: true },
    ],
    noPush: [2, 22],
    ev: [[3, 'xrcPonteiraChao'], [8, 'xrcPonteiraChao'], [12, 'xrcVaralFx'], [20, 'xrcVaralSobeFx']],
    script(M, F, O, f) {
      if (f <= 2 && !F.connected) chaseTo(F, xrcPast(O), 90, 560);
      if (!xrcCanHold(F)) return;
      xrcPin(M, F, O, f, 3, 19, 'hitLow');
      if (f >= 3 && f <= 18) xrcClose(F, xrcPast(O), 96, 0.3);
      if (f >= 19) F.vx = 0;
    },
    cancel: ['X'], cw: [24, 44],
  },

  // ================= leve ↑ =================
  LU2: {
    name: 'Argolas Atrás do Queixo', s: 7, a: 4, r: 19, landEnds: true, landLag: 6, xrcRing: true,
    anim: [[0, 'xrcChin'], [2, { p: 'xrcChinW', gh: 0.2 }, 'o'], [4, { p: 'xrcRise', gh: 0.5 }, 'o'], [7, { p: 'xrcChin2', gh: 0.6 }, 'snap'], [14, { p: 'xrcChin2', gh: 0.3 }], [22, 'xrcFall', 'sine'], [30, 'xrcFall']],
    script(M, F, O, f) { if (f === 3) leapAfter(F, xrcPast(O), -860, 560); },
    hits: [{ f: 7, n: 4, seg: XRC_RING, pad: 24, dmg: 30, stun: 30, bstun: 11, kb: [40, -760], akb: [40, -760], stop: 5, h: 'high', fx: 'xrcTinir', sfx: 'xrcRing', jp: 0 }],
    ev: [[3, 'xrcSobeFx'], [7, 'xrcTinidoFx']],
  },
  // Escada de Papel: o toque que lança; três papéis colam no ar, um acima do outro, e ele sobe pisando neles (cada degrau
  // queima quando o pé sai); lá em cima desce as argolas com as duas mãos
  LCU: {
    name: 'Escada de Papel', s: 3, a: 27, r: 22, multi: true, landEnds: true, landLag: 8,
    anim: [
      [0, 'xrcChin2'], [1, { p: 'xrcChinW', gh: 0.2 }, 'o'], [3, { p: 'xrcChin2', gh: 0.6 }, 'snap'], [7, 'xrcDegrau', 'o'], [9, { p: 'xrcDegrau', fF: [10, -20], fB: [-6, -40] }, 'snap'], [13, 'xrcDegrau', 'o'],
      [15, { p: 'xrcDegrau', fF: [10, -20], fB: [-6, -40] }, 'snap'], [19, 'xrcDegrau', 'o'], [21, { p: 'xrcTopo', gh: 0.4 }, 'o'], [24, 'xrcTopo'], [26, { p: 'xrcDesce', gh: 1 }, 'snap'], [31, 'xrcDesce'], [40, 'xrcFall', 'sine'], [52, 'xrcFall'],
    ],
    hits: [
      { f: 3, n: 3, seg: XRC_RING, pad: 24, dmg: 20, stun: 34, bstun: 10, kb: [0, -300], akb: [0, -300], stop: 3, h: 'high', fx: 'xrcTinir', sfx: 'xrcRing' },
      { f: 12, n: 2, seg: [XRC_LEG, XRC_RING], pad: 22, dmg: 18, stun: 34, bstun: 10, kb: [0, 0], akb: [0, -40], stop: 3, h: 'mid', fx: 'xrcSola', sfx: 'xrcSola' },
      { f: 18, n: 2, seg: [XRC_LEG, XRC_RING], pad: 22, dmg: 18, stun: 34, bstun: 10, kb: [0, 0], akb: [0, -40], stop: 3, h: 'mid', fx: 'xrcSola', sfx: 'xrcSola' },
      { f: 26, n: 4, seg: XRC_RING, pad: 28, dmg: 56, stun: 36, bstun: 16, kb: [200, -200], akb: [160, 900], gb: true, stop: 10, h: 'high', fx: 'xrcEscadaHit', sfx: 'xrcRingBig', big: 2, xrcExpel: true },
    ],
    noPush: [2, 26],
    ev: [[3, 'xrcTinidoFx'], [8, 'xrcDegrauFx'], [14, 'xrcDegrauFx'], [20, 'xrcDegrauFx'], [26, 'xrcSeisFx']],
    script(M, F, O, f) {
      if (f <= 2 && !F.connected) chaseTo(F, xrcPast(O), 70, 520);
      // um degrau a cada 6 quadros: o papel cola sob o pé e ele sobe
      if (f === 8 || f === 14 || f === 20) { F.vy = -620; F.vx = clamp((xrcPast(O).x - F.face * 70 - F.x) * 4, -420, 420); }
      if (!xrcCanHold(F)) return;
      if (f >= 4 && f <= 25) xrcHoldAt(M, F, F.x + F.face * 70, Math.min(-60, F.y - 90), 0.35, 'airHit', f === 25);
    },
    cancel: ['X'], cw: [30, 46],
  },

  // ================= leve ← =================
  LB2: {
    name: 'Agarra a Manga', s: 8, a: 4, r: 17,
    anim: [[0, 'xrcSlap'], [4, { p: 'xrcSlapW', aux: 0 }, 'o'], [8, { p: 'xrcGrab', gh: 0.5 }, 'snap'], [12, 'xrcGrab'], [18, 'xrcGrabPull', 'snap'], [29, 'ready', 'sine']],
    vel: [[0, 0], [4, 220], [9, 0]],
    hits: [{ f: 8, n: 4, seg: XRC_PALM, pad: 22, dmg: 30, stun: 24, bstun: 12, kb: [0, 0], pull: 140, stop: 5, h: 'mid', fx: 'xrcDedos', sfx: 'xrcPano' }],
    ev: [[8, 'xrcMangaFx']],
  },
  // Reverência: escorrega por baixo do braço do rival e sai atrás dele; o rival vira e ele faz a reverência funda — o cesto
  // grande demais bate em cheio no rosto; ainda curvado, a ponteira sobe de trás e fecha
  LCB: {
    name: 'Reverência', s: 3, a: 25, r: 22, multi: true,
    anim: [
      [0, 'xrcGrab'], [1, { p: 'xrcDesliza', gh: 0.6 }, 'o'], [7, { p: 'xrcDesliza', gh: 0.6 }], [9, { p: 'xrcStand', gh: 0.3 }, 'o'], [12, { p: 'xrcCurva', ln: 50, gh: 0.2 }, 'o'],
      [14, { p: 'xrcCurva', gh: 0.8 }, 'snap'], [18, 'xrcCurva'], [22, { p: 'xrcCurvaPonteira', sa: 190, sg: 120 }, 'o'], [24, { p: 'xrcCurvaPonteira', gh: 1 }, 'snap'], [30, 'xrcCurvaPonteira'], [38, 'xrcBow', 'o'], [50, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: XRC_LEG, pad: 22, dmg: 18, stun: 32, bstun: 10, kb: [0, 0], stop: 3, h: 'low', fx: 'xrcSola', sfx: 'xrcRapa' },
      { f: 14, n: 3, seg: ['neck', 'head'], pad: 34, dmg: 24, stun: 32, bstun: 10, kb: [0, 0], stop: 6, h: 'high', fx: 'xrcCestada', sfx: 'xrcCesto' },
      { f: 24, n: 4, seg: XRC_FERRULE, pad: 26, dmg: 52, stun: 36, bstun: 16, kb: [640, -560], akb: [640, -580], stop: 10, h: 'high', fx: 'xrcLacreHit', sfx: 'xrcPonteira', big: 2, xrcExpel: true },
    ],
    noPush: [2, 26],
    ev: [[1, 'xrcDeslizaFx'], [14, 'xrcCestadaFx'], [24, 'xrcPonteiraFx']],
    script(M, F, O, f) {
      if (f <= 2 && !F.connected) chaseTo(F, xrcPast(O), 70, 520);
      if (!xrcCanHold(F)) return;
      xrcPin(M, F, O, f, 3, 23, f >= 9 ? 'hitHigh' : 'hitMid');
      if (f >= 3 && f <= 7) F.vx = F.face * 300;
      if (f === 8) { crossUp(M, F, xrcPast(O), 56, 'xrcCruza'); O.face = xrcLado(F.x, xrcPast(O).x, O.face); }
      if (f >= 9 && f <= 23) xrcClose(F, xrcPast(O), 60, 0.4);
    },
    cancel: ['X'], cw: [28, 44],
  },

  // ================= chute parado =================
  K2: {
    name: 'Sola Dupla', s: 7, a: 4, r: 17,
    anim: [[0, 'xrcKick'], [3, { p: 'xrcKickW', fF: [10, 0], fB: [10, -40] }, 'o'], [7, { p: 'xrcKick2', gh: 0.5 }, 'snap'], [11, 'xrcKick2'], [18, 'xrcKickEnd', 'o'], [28, 'ready', 'sine']],
    vel: [[0, 0], [3, 220], [8, 0]],
    hits: [{ f: 7, n: 4, seg: XRC_HEEL, pad: 20, dmg: 40, stun: 22, bstun: 12, kb: [200, 0], stop: 5, h: 'mid', fx: 'xrcSola', sfx: 'xrcSola' }],
    ev: [[7, 'xrcChuteFx']],
  },
  // Sandálias: dois chutes; as sandálias de palha saem dos pés e são chutadas uma a uma na cara dele; calça as duas de
  // volta num pulinho e fecha com a sola no peito
  KC: {
    name: 'Sandálias', s: 3, a: 29, r: 22, multi: true,
    anim: [
      [0, 'xrcKick2'], [1, 'xrcKickW', 'o'], [3, { p: 'xrcKick', gh: 0.4 }, 'snap'], [6, { p: 'xrcKickW', fF: [10, 0], fB: [10, -40] }, 'o'], [8, { p: 'xrcKick2', gh: 0.4 }, 'snap'],
      [11, 'xrcKickW', 'o'], [13, { p: 'xrcFlick', gh: 0.5 }, 'snap'], [16, { p: 'xrcKickW', fF: [10, 0] }, 'o'], [18, { p: 'xrcFlick2', gh: 0.5 }, 'snap'], [22, 'xrcHop', 'o'], [24, { p: 'xrcHop', sq: 0.94 }, 'snap'],
      [26, 'xrcKickW', 'o'], [28, { p: 'xrcSole', gh: 1 }, 'snap'], [33, 'xrcSole'], [42, 'xrcKickEnd', 'o'], [54, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 2, seg: XRC_LEG, pad: 20, dmg: 18, stun: 30, bstun: 9, kb: [0, 0], stop: 3, h: 'mid', fx: 'xrcSola', sfx: 'xrcSola' },
      { f: 8, n: 2, seg: XRC_HEEL, pad: 20, dmg: 18, stun: 30, bstun: 9, kb: [0, 0], stop: 3, h: 'mid', fx: 'xrcSola', sfx: 'xrcSola' },
      { f: 13, n: 3, box: [50, -200, 150, 80], dmg: 20, stun: 30, bstun: 9, kb: [0, 0], stop: 4, h: 'high', fx: 'xrcSandaliaHit', sfx: 'xrcSandalia' },
      { f: 18, n: 3, box: [50, -200, 150, 80], dmg: 20, stun: 30, bstun: 9, kb: [0, 0], stop: 4, h: 'high', fx: 'xrcSandaliaHit', sfx: 'xrcSandalia' },
      { f: 28, n: 4, seg: XRC_LEG_HIP, pad: 24, dmg: 58, stun: 36, bstun: 16, kb: [860, -260], akb: [860, -280], wb: true, stop: 10, h: 'mid', fx: 'xrcSolaHit', sfx: 'xrcSola', big: 2, xrcExpel: true },
    ],
    noPush: [2, 28],
    ev: [[3, 'xrcChuteFx'], [8, 'xrcChuteFx'], [13, 'xrcSandaliaFx'], [18, 'xrcSandaliaFx'], [24, 'xrcCalcaFx'], [28, 'xrcChuteFx']],
    script(M, F, O, f) {
      if (f <= 2 && !F.connected) chaseTo(F, xrcPast(O), 90, 520);
      if (!xrcCanHold(F)) return;
      xrcPin(M, F, O, f, 3, 27, f >= 13 && f <= 20 ? 'hitHigh' : 'hitMid');
      if (f >= 3 && f <= 26) xrcClose(F, xrcPast(O), f >= 11 && f <= 20 ? 130 : 96, 0.3);
      if (f === 22) F.vy = -260;
    },
    cancel: ['X'], cw: [32, 48],
  },

  // ================= chute → =================
  KF2: {
    name: 'Passo Inteiro', s: 7, a: 5, r: 18,
    anim: [[0, 'xrcSide'], [3, { p: 'xrcSideW', fF: [-6, 0], fB: [20, -30] }, 'o'], [7, { p: 'xrcStep2', gh: 0.6 }, 'snap'], [12, 'xrcStep2'], [19, 'xrcKickEnd', 'o'], [30, 'ready', 'sine']],
    vel: [[0, 0], [2, 480], [8, 140], [11, 0]],
    hits: [{ f: 7, n: 5, seg: XRC_LEG_HIP, pad: 22, dmg: 42, stun: 22, bstun: 12, kb: [260, 0], stop: 5, h: 'mid', fx: 'xrcSola', sfx: 'xrcSola' }],
    ev: [[2, 'xrcPassoFx'], [7, 'xrcChuteFx']],
  },
  // Painel de Papel: dois chutes avançando; ele espalma quatro papéis no ar, que colam lado a lado como um painel entre os
  // dois, e atravessa o painel com os dois pés: o rival leva o chute sem ver de onde veio, no meio do papel rasgado
  KCF: {
    name: 'Painel de Papel', s: 3, a: 23, r: 24, multi: true,
    anim: [
      [0, 'xrcStep2'], [1, 'xrcSideW', 'o'], [3, { p: 'xrcSide', gh: 0.5 }, 'snap'], [6, { p: 'xrcSideW', fF: [-6, 0], fB: [20, -30] }, 'o'], [9, { p: 'xrcStep2', gh: 0.5 }, 'snap'],
      [12, { p: 'xrcLeque', gh: 0.2 }, 'o'], [15, { p: 'xrcLeque', hB: [60, -30], hF: [44, -40] }, 'snap'], [18, { p: 'xrcCrouch', aux: 0 }, 'o'], [20, { p: 'xrcHop', gh: 0.6 }, 'o'], [22, { p: 'xrcVoa', gh: 1 }, 'snap'], [27, 'xrcVoa'],
      [36, 'xrcFall', 'sine'], [50, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 2, seg: XRC_LEG_HIP, pad: 22, dmg: 20, stun: 32, bstun: 9, kb: [0, 0], stop: 3, h: 'mid', fx: 'xrcSola', sfx: 'xrcSola' },
      { f: 9, n: 2, seg: XRC_LEG_HIP, pad: 22, dmg: 20, stun: 32, bstun: 9, kb: [0, 0], stop: 3, h: 'mid', fx: 'xrcSola', sfx: 'xrcSola' },
      { f: 21, n: 6, seg: [XRC_LEG, XRC_HEEL], pad: 26, dmg: 58, stun: 36, bstun: 16, kb: [980, -260], akb: [980, -280], wb: true, stop: 10, h: 'mid', fx: 'xrcPainelHit', sfx: 'xrcRasga', big: 2, xrcExpel: true },
    ],
    noPush: [2, 24],
    ev: [[1, 'xrcPassoFx'], [6, 'xrcPassoFx'], [12, 'xrcTiraPapel'], [15, 'xrcPainelFx'], [22, 'xrcPainelRasga']],
    script(M, F, O, f) {
      if (f <= 2 && !F.connected) chaseTo(F, xrcPast(O), 100, 560);
      if (f === 19) { F.vy = -440; F.vx = F.face * 320; }
      if (!xrcCanHold(F)) return;
      xrcPin(M, F, O, f, 3, 21, 'hitMid');
      if (f >= 3 && f <= 10) { if (F.xrcHoldQ && F.xrcHoldQ.at === M.frame) F.xrcHoldQ.push = F.face * 3; xrcClose(F, xrcPast(O), 96, 0.35); }
      if (f >= 11 && f <= 18) xrcClose(F, xrcPast(O), 112, 0.3);
    },
    cancel: ['X'], cw: [26, 44],
  },

  // ================= chute ↓ =================
  KD2: {
    name: 'Palha Rasa', s: 5, a: 4, r: 17,
    anim: [[0, 'xrcSweep'], [2, { p: 'xrcSweepW', fF: [-10, 0] }, 'o'], [5, { p: 'xrcLowSweep', gh: 0.5 }, 'snap'], [9, 'xrcLowSweep'], [16, 'xrcSweepW', 'o'], [26, 'ready', 'sine']],
    vel: [[0, 0], [2, 300], [6, 0]],
    // pega o rival ainda no ar, antes de ele cair da rapa
    hits: [{ f: 5, n: 4, seg: XRC_HEEL, pad: 24, dmg: 38, stun: 24, bstun: 12, kb: [120, -200], akb: [120, -260], stop: 5, h: 'low', fx: 'xrcSola', sfx: 'xrcRapa' }],
    ev: [[5, 'xrcRapaFx']],
  },
  // Cilindro de Oração: ajoelha e gira o bastão deitado rente ao chão, as tiras de papel fazendo uma roda; três voltas,
  // três acertos baixos; a terceira senta o rival
  KCD: {
    name: 'Cilindro de Oração', s: 4, a: 20, r: 24, multi: true,
    anim: [
      [0, 'xrcLowSweep'], [2, { p: 'xrcRoda', turn: 0, gh: 0.4 }, 'o'], [4, { p: 'xrcRoda', turn: 0.2, gh: 0.6 }, 'snap'], [8, { p: 'xrcRoda', turn: 1.1 }, 'l'], [12, { p: 'xrcRoda', turn: 2.2, gh: 0.6 }, 'l'],
      [16, { p: 'xrcRoda', turn: 3.1 }, 'l'], [20, { p: 'xrcRoda', turn: 4.1, gh: 1, glow: 1 }, 'l'], [24, { p: 'xrcRoda', turn: 4.6 }, 'o'], [34, { p: 'xrcSweepW', turn: 6 }, 'o'], [48, { p: 'ready', turn: 6 }, 'sine'],
    ],
    hits: [
      { f: 4, n: 3, box: [-60, -70, 230, 74], dmg: 20, stun: 30, bstun: 10, kb: [0, 0], akb: [0, -60], stop: 3, h: 'low', fx: 'xrcRodaHit', sfx: 'xrcGiro' },
      { f: 12, n: 3, box: [-60, -70, 230, 74], dmg: 20, stun: 30, bstun: 10, kb: [0, 0], akb: [0, -60], stop: 3, h: 'low', fx: 'xrcRodaHit', sfx: 'xrcGiro' },
      { f: 20, n: 4, box: [-60, -80, 240, 84], dmg: 54, stun: 36, bstun: 16, kb: [260, -460], akb: [260, -460], kd: true, stop: 10, h: 'low', fx: 'xrcRodaFim', sfx: 'xrcRingBig', big: 1, xrcExpel: true },
    ],
    noPush: [2, 22],
    ev: [[2, 'xrcRodaFx'], [12, 'xrcRodaFx'], [20, 'xrcRodaFim']],
    script(M, F, O, f) {
      if (f <= 3 && !F.connected) chaseTo(F, xrcPast(O), 110, 520);
      if (!xrcCanHold(F)) return;
      xrcPin(M, F, O, f, 4, 19, 'hitLow');
      if (f >= 4 && f <= 19) xrcClose(F, xrcPast(O), 112, 0.25);
    },
    cancel: ['X'], cw: [24, 44],
  },

  // ================= chute ↑ =================
  KU2: {
    name: 'Pé mais Alto', s: 6, a: 4, r: 18, landEnds: true, landLag: 6,
    anim: [[0, 'xrcHigh'], [2, { p: 'xrcCrouch', gh: 0.2 }, 'o'], [4, { p: 'xrcRise', gh: 0.4 }, 'o'], [6, { p: 'xrcAirKickHi', gh: 0.6 }, 'snap'], [10, 'xrcAirKickHi'], [20, 'xrcFall', 'sine'], [28, 'xrcFall']],
    script(M, F, O, f) { if (f === 3) leapAfter(F, xrcPast(O), -880, 560); },
    hits: [{ f: 6, n: 4, seg: XRC_LEG, pad: 22, dmg: 40, stun: 26, bstun: 12, kb: [40, -520], akb: [40, -560], stop: 5, h: 'high', fx: 'xrcSola', sfx: 'xrcSola', jp: 0 }],
    ev: [[3, 'xrcSobeFx'], [6, 'xrcChuteFx']],
  },
  // Cesto (a assinatura): o chute que lança; de costas para a câmera, ele tira o tengai (só a nuca raspada aparece) e o
  // enfia na cabeça do rival no ar — às cegas por 16 quadros —, chuta o cesto em diagonal e o cesto volta quicando para a
  // cabeça dele
  KCU: {
    name: 'Cesto', s: 3, a: 27, r: 22, multi: true, landEnds: true, landLag: 8,
    anim: [
      [0, 'xrcAirKickHi'], [1, { p: 'xrcHop', gh: 0.2 }, 'o'], [3, { p: 'xrcAirKickHi', gh: 0.6 }, 'snap'], [7, { p: 'xrcCestoTira', turn: 0.6 }, 'o'], [10, { p: 'xrcCestoTira', turn: 1 }, 'o'],
      [14, { p: 'xrcCestoEnfia', turn: 1, gh: 0.4 }, 'snap'], [18, { p: 'xrcCestoEnfia', turn: 1, aux: 0 }], [24, { p: 'xrcHop', turn: 1.5 }, 'o'], [30, { p: 'xrcCestoChuta', turn: 2, gh: 1 }, 'snap'], [35, { p: 'xrcCestoChuta', turn: 2 }],
      [44, { p: 'xrcFall', turn: 2 }, 'sine'], [52, { p: 'xrcFall', turn: 2 }],
    ],
    hits: [
      { f: 3, n: 3, seg: XRC_LEG, pad: 22, dmg: 20, stun: 36, bstun: 10, kb: [0, -260], akb: [0, -260], stop: 3, h: 'high', fx: 'xrcSola', sfx: 'xrcSola' },
      { f: 14, n: 3, box: [20, -240, 160, 150], dmg: 22, stun: 36, bstun: 10, kb: [0, 0], akb: [0, -30], stop: 6, h: 'high', fx: 'xrcCestada', sfx: 'xrcCesto' },
      { f: 30, n: 4, seg: XRC_LEG, pad: 28, dmg: 56, stun: 36, bstun: 16, kb: [720, -640], akb: [720, -660], stop: 10, h: 'high', fx: 'xrcCestoHit', sfx: 'xrcCesto', big: 2, xrcExpel: true },
    ],
    noPush: [2, 30],
    ev: [[3, 'xrcChuteFx'], [7, 'xrcCestoTiraFx'], [14, 'xrcCestoEnfiaFx'], [30, 'xrcCestoChutaFx']],
    script(M, F, O, f) {
      if (f <= 2 && !F.connected) chaseTo(F, xrcPast(O), 70, 520);
      if (f === 4) { F.vy = Math.min(F.vy, -520); F.vx = clamp((xrcPast(O).x - F.face * 80 - F.x) * 4, -300, 300); }
      if (f === 22) F.vy = Math.min(F.vy, -380);
      if (!xrcCanHold(F)) return;
      if (f >= 4 && f <= 29) xrcHoldAt(M, F, F.x + F.face * 82, Math.min(-70, F.y - 80), 0.3, f >= 14 ? 'xrcCesto' : 'airHit', f === 29);
    },
    cancel: ['X'], cw: [30, 46],
  },

  // ================= chute ← =================
  KB2: {
    name: 'Volta Inteira', s: 6, a: 4, r: 18,
    anim: [[0, { p: 'xrcHeel', turn: 1 }], [3, { p: 'xrcSpinW', turn: 1.5 }, 'o'], [6, { p: 'xrcWheel', turn: 2, gh: 0.6 }, 'snap'], [10, { p: 'xrcWheel', turn: 2 }], [17, { p: 'xrcKickEnd', turn: 2 }, 'o'], [28, { p: 'ready', turn: 2 }, 'sine']],
    vel: [[0, 0], [3, 180], [7, 0]],
    hits: [{ f: 6, n: 4, seg: XRC_LEG_HIP, pad: 22, dmg: 40, stun: 22, bstun: 12, kb: [220, 0], stop: 5, h: 'mid', fx: 'xrcSola', sfx: 'xrcSola' }],
    ev: [[3, 'xrcGiroFx'], [6, 'xrcChuteFx']],
  },
  // Seis Voltas: coice de costas; as seis argolas saem do bastão e rolam pelo chão como aros, passam entre as pernas do
  // rival, voltam e sobem pela haste uma a uma; a sexta chega junto com a pancada que o manda embora
  KCB: {
    name: 'Seis Voltas', s: 3, a: 31, r: 22, multi: true,
    anim: [
      [0, { p: 'xrcWheel', turn: 0 }], [1, { p: 'xrcSpinW', turn: 0.5 }, 'o'], [3, { p: 'xrcCoice', turn: 1, gh: 0.6 }, 'snap'], [7, { p: 'xrcCoice', turn: 1 }], [10, { p: 'xrcAros', turn: 1.6 }, 'o'], [14, { p: 'xrcAros', turn: 2 }, 'o'],
      [22, { p: 'xrcAros', turn: 2, hF: [30, -26] }, 'sine'], [27, { p: 'xrcSlamW', turn: 2, glow: 0.8 }, 'o'], [30, { p: 'xrcArosFecha', turn: 2, gh: 1 }, 'snap'], [35, { p: 'xrcArosFecha', turn: 2 }], [44, { p: 'xrcSlamEnd', turn: 2 }, 'o'], [56, { p: 'ready', turn: 2 }, 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: XRC_HEEL_HIP, pad: 22, dmg: 22, stun: 34, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'xrcSola', sfx: 'xrcSola' },
      { f: 12, n: 3, box: [50, -54, 170, 56], dmg: 18, stun: 34, bstun: 9, kb: [0, 0], stop: 3, h: 'low', fx: 'xrcAroHit', sfx: 'xrcAro' },
      { f: 18, n: 3, box: [50, -54, 170, 56], dmg: 18, stun: 34, bstun: 9, kb: [0, 0], stop: 3, h: 'low', fx: 'xrcAroHit', sfx: 'xrcAro' },
      { f: 30, n: 4, seg: XRC_RING, pad: 28, dmg: 60, stun: 36, bstun: 16, kb: [900, -220], akb: [900, -240], wb: true, stop: 10, h: 'mid', fx: 'xrcSeisHit', sfx: 'xrcRingBig', big: 2, xrcExpel: true },
    ],
    noPush: [2, 30],
    ev: [[3, 'xrcChuteFx'], [8, 'xrcArosSaem'], [20, 'xrcArosVoltam'], [30, 'xrcSeisFx']],
    script(M, F, O, f) {
      if (f <= 2 && !F.connected) chaseTo(F, xrcPast(O), 80, 520);
      if (!xrcCanHold(F)) return;
      xrcPin(M, F, O, f, 3, 29, f >= 10 && f <= 20 ? 'hitLow' : 'hitMid');
      if (f >= 3 && f <= 28) xrcClose(F, xrcPast(O), 96, 0.3);
    },
    cancel: ['X'], cw: [34, 50],
  },
});

// ---------- fecho ----------
// o kit inteiro está pronto: só agora o Monge Exorcista entra no elenco compilado (buildRoster)
CHAR_DEFS.exorcist = XRC_DEF;
