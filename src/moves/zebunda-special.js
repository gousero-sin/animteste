// Zé Bunda — especiais, agarrão, supremo e IA. A Disparada (SF) mora em zebunda.js com a mecânica.
//   SN   Fuçada               o focinho cava e joga terra num arco curto à frente
//   SD   Breque de Barro      freia arrastando os dois cascos e espirra lama nas canelas (baixo, derruba)
//   SU   Presas ao Alto       a cabeça sobe com as presas: anti-aéreo invulnerável no começo
//   SB   Coice                dá as costas e solta os dois cascos para trás: empurra longe para correr de novo
//   HD   Quebra-Torrão        enterra o ombro à frente dos pés e racha o chão (baixo, derruba)
//   HB   Abraço de Urso       agarrão curto que pune guarda parada: CINE.zbnAbraco
//   JS   Barrigada de Feira   abre os braços no ar e disputa a passagem com a barriga
//   JSD  Banho de Lama        recolhe as pernas e cai sentado, com pouso longo
//   X    Estouro da Porteira  supremo: CINE.zbnPorteira
'use strict';

Object.assign(ZBN_DEF.poses, zbnPoses({
  // fuçada: as mãos nos joelhos, o focinho rente à terra; depois a cabeça sobe de uma vez e joga o torrão
  zbnSnoutW: { hip: [-4, -50], ln: 54, hd: 22, hF: [40, 40], hB: [28, 44], fF: [46, 0], fB: [-40, 0], aux: 0.5 },
  zbnSnoutUp: { hip: [12, -70], ln: 22, hd: -36, hF: [36, 6], hB: [8, 22], fF: [54, 0], fB: [-36, 0], glow: 0.6 },
  zbnSnoutEnd: { hip: [8, -72], ln: 16, hd: -16, hF: [36, 4], hB: [12, 18], fF: [50, 0], fB: [-38, 0] },
  // breque de barro: o corpo para trás, os dois cascos à frente arrastando no chão
  zbnBrequeW: { hip: [-6, -66], ln: 20, hd: -4, hF: [34, 8], hB: [-10, 16], fF: [40, 0], fB: [-40, 0] },
  zbnBreque: { hip: [-6, -52], ln: -16, hd: 12, hF: [44, -4], hB: [-24, -14], fF: [74, -2], fB: [40, 0], glow: 0.5 },
  // presas ao alto: agacha de focinho baixo e sobe a cabeça com as presas para cima
  zbnTuskW: { hip: [-6, -48], ln: 40, hd: 26, hF: [26, 34], hB: [-14, 30], fF: [40, 0], fB: [-40, 0], aux: 0.4 },
  zbnTusk: { hip: [8, -90], ln: -6, hd: -42, hF: [30, -26], hB: [-26, -18], fF: [36, 0], fB: [-30, -10], glow: 1 },
  zbnTuskTop: { hip: [4, -90], ln: -10, hd: -36, hF: [26, -16], hB: [-26, -6], fF: [34, 0], fB: [-28, -6], glow: 0.5 },
  // coice: vira de costas para o rival e solta os dois cascos para trás (o giro inteiro: turn 1)
  zbnMuleW: { hip: [-4, -60], ln: 30, hd: 6, hF: [36, 24], hB: [18, 30], fF: [30, 0], fB: [-40, 0], turn: 0 },
  zbnMuleSpin: { hip: [0, -58], ln: 44, hd: 10, hF: [36, 34], hB: [24, 36], fF: [26, 0], fB: [-36, 0], turn: 1 },
  zbnMule: { hip: [10, -66], ln: 58, hd: 16, hF: [34, 46], hB: [24, 48], fF: [-40, -40], fB: [-86, -54], turn: 1, glow: 1 },
  zbnMuleEnd: { hip: [6, -62], ln: 40, hd: 10, hF: [34, 36], hB: [22, 38], fF: [-10, 0], fB: [-50, -10], turn: 1 },
  // quebra-torrão: ergue o ombro e o enterra à frente dos pés
  zbnTorraoW: { hip: [-14, -80], ln: -14, hd: 6, hF: [16, -30], hB: [-20, -26], fF: [34, 0], fB: [-50, 0], glow: 0.3 },
  zbnTorrao: { hip: [24, -42], ln: 62, hd: 30, hF: [50, 48], hB: [22, 46], fF: [66, 0], fB: [-46, 0], glow: 1, aux: 0.3 },
  zbnTorraoEnd: { hip: [20, -46], ln: 50, hd: 24, hF: [46, 46], hB: [20, 44], fF: [64, 0], fB: [-44, 0] },
  // abraço de urso: os braços se abrem enormes e fecham na frente do peito
  zbnHugW: { hip: [-2, -74], ln: 10, hd: -6, hF: [46, -30], hB: [-26, -46], fF: [40, 0], fB: [-42, 0] },
  zbnHug: { hip: [14, -72], ln: 22, hd: -8, hF: [42, 6], hB: [38, 2], fF: [54, 0], fB: [-36, 0], glow: 0.6 },
  zbnHugMiss: { hip: [12, -66], ln: 30, hd: 6, hF: [40, 22], hB: [34, 20], fF: [54, 0], fB: [-36, 0] },
  zbnLift: { hip: [-6, -72], ln: -16, hd: -14, hF: [32, -20], hB: [28, -24], fF: [40, 0], fB: [-40, 0], glow: 0.8 },
  zbnSqueeze: { hip: [-6, -70], ln: -22, hd: -20, hF: [26, -14], hB: [24, -18], fF: [40, 0], fB: [-40, 0], glow: 1 },
  zbnFlopW: { hip: [8, -84], ln: 10, hd: -12, hF: [36, -30], hB: [-26, -36], fF: [30, -20], fB: [-24, -10], glow: 1 },
  zbnFlop: { hip: [30, -26], ln: 84, hd: 20, hF: [58, 10], hB: [40, 12], fF: [-30, -8], fB: [-60, -4] },
  zbnFlopUp: { hip: [10, -44], ln: 40, hd: -10, hF: [40, 36], hB: [22, 40], fF: [40, 0], fB: [-40, 0] },
  // barrigada de feira: no ar, os braços abertos e a barriga para a frente
  zbnBellyW: { hip: [0, -90], ln: -8, hd: 2, hF: [30, -40], hB: [-34, -38], fF: [24, -30], fB: [-22, -26] },
  zbnBelly: { hip: [0, -88], ln: -32, hd: 16, hF: [44, -40], hB: [-44, -36], fF: [-6, -30], fB: [-30, -18], glow: 0.8 },
  // banho de lama: recolhe os joelhos no peito e cai sentado
  zbnSitDiveW: { hip: [0, -92], ln: -6, hd: 6, hF: [34, -30], hB: [-30, -30], fF: [26, -44], fB: [-10, -40] },
  zbnSitDive: { hip: [0, -74], ln: -24, hd: 14, hF: [40, -34], hB: [-34, -36], fF: [40, -46], fB: [22, -50], glow: 0.9 },
  // supremo: o arranque, o rival nas presas, a freada sentado, o olhar para os lados e o assobio
  zbnXW: { hip: [-8, -62], ln: 42, hd: 10, hF: [30, 22], hB: [12, 30], fF: [42, 0], fB: [-58, -6], aux: 0.9, glow: 1 },
  zbnXDash: { hip: [18, -60], ln: 56, hd: 18, hF: [14, 34], hB: [-26, 28], fF: [42, 0], fB: [-44, -14], aux: 1, glow: 1 },
  zbnXCarry: { hip: [12, -64], ln: 44, hd: -16, hF: [40, -30], hB: [30, -34], fF: [40, 0], fB: [-40, -14], aux: 0.3, glow: 1 },
  zbnXCarry2: { hip: [12, -66], ln: 42, hd: -18, hF: [38, -34], hB: [32, -30], fF: [16, -18], fB: [-30, 0], aux: 0.3, glow: 1 },
  zbnXToss: { hip: [8, -80], ln: -10, hd: -40, hF: [40, -52], hB: [34, -50], fF: [46, 0], fB: [-36, 0], glow: 1 },
  zbnXSit: { hip: [-8, -30], ln: -18, hd: 16, hF: [44, 26], hB: [-20, 30], fF: [64, -6], fB: [36, -2] },
  zbnXLookL: { hip: [-6, -30], ln: -6, hd: 30, hF: [40, 30], hB: [8, 32], fF: [58, -4], fB: [32, 0] },
  zbnXLookR: { hip: [-6, -30], ln: -10, hd: -30, hF: [40, 30], hB: [8, 32], fF: [58, -4], fB: [32, 0] },
  zbnXWhistle: { hip: [-6, -30], ln: -12, hd: -18, hF: [26, -36], hB: [-14, 36], fF: [58, -4], fB: [32, 0] },
}));

const ZBN_X_GATES = [40, 66, 92, 118, 144, 170];
const ZBN_X_OPEN = 40, ZBN_X_GATE_DMG = 22, ZBN_X_FINAL = 196, ZBN_X_FINAL_DMG = 100, ZBN_X_LEN = 262;
const ZBN_H_FINAL = 56, ZBN_H_LEN = 78, ZBN_H_OPEN = 16, ZBN_H_FINAL_DMG = 80;

Object.assign(MOVES.zebunda, {
  SN: {
    name: 'Fuçada', special: true, s: 9, a: 6, r: 18,
    desc: 'Enfia o focinho na terra e ergue a cabeça de uma vez: um arco curto de terra e torrões cobre a frente e disputa a entrada de quem vem chegando.',
    anim: [[0, 'ready'], [4, { p: 'zbnSnoutW', gh: 0.2 }, 'o'], [8, { p: 'zbnSnoutW', hd: 28 }, 'sine'], [9, { p: 'zbnSnoutUp', gh: 0.9 }, 'snap'], [14, 'zbnSnoutUp'], [22, 'zbnSnoutEnd', 'o'], [33, 'ready', 'sine']],
    vel: [[0, 0], [4, 120], [8, 0]],
    hits: [{ f: 9, n: 6, box: [30, -132, 162, 116], dmg: 56, stun: 22, bstun: 14, kb: [340, 0], akb: [300, -420], stop: 7, h: 'mid', fx: 'zbnDirt', sfx: 'zbnDirt', chip: 5, big: 1 }],
    ev: [[3, 'zbnSnortFx'], [9, 'zbnDirtArcFx']],
    cancel: ['X'], cw: [9, 26],
  },
  SD: {
    name: 'Breque de Barro', special: true, s: 8, a: 8, r: 20,
    desc: 'Joga o corpo para trás e freia arrastando os dois cascos no chão: a lama espirra rente às canelas e derruba quem estava em pé na frente.',
    anim: [[0, 'ready'], [4, 'zbnBrequeW', 'o'], [8, { p: 'zbnBreque', gh: 0.7 }, 'snap'], [16, { p: 'zbnBreque', hip: [-12, -54] }], [26, 'zbnBrequeW', 'o'], [36, 'ready', 'sine']],
    vel: [[0, 0], [4, 220], [8, 160], [12, 40], [14, 0]],
    hits: [{ f: 8, n: 8, box: [10, -64, 140, 64], dmg: 54, stun: 22, bstun: 13, kb: [260, 0], kd: true, stop: 7, h: 'low', fx: 'zbnMud', sfx: 'zbnSkid', chip: 4 }],
    ev: [[5, 'zbnSkidFx'], [8, 'zbnMudFx']],
    cancel: ['X'], cw: [8, 28],
  },
  SU: {
    name: 'Presas ao Alto', special: true, s: 6, a: 6, r: 24,
    desc: 'Agacha de focinho baixo e sobe a cabeça com as duas presas para cima. Do segundo ao oitavo quadro nada o acerta: corta o salto de quem esperava a Disparada.',
    anim: [[0, 'ready'], [3, { p: 'zbnTuskW', gh: 0.3 }, 'o'], [6, { p: 'zbnTusk', gh: 1 }, 'snap'], [12, 'zbnTusk'], [18, 'zbnTuskTop', 'sine'], [27, { p: 'zbnFall', gh: 0 }, 'o'], [36, 'ready', 'sine']],
    vel: [[0, 0], [3, 180], [8, 0]],
    inv: [2, 8],
    hits: [{ f: 6, n: 6, box: [-10, -250, 130, 210], dmg: 70, stun: 34, bstun: 14, kb: [120, -980], akb: [160, -900], stop: 9, h: 'high', fx: 'zbnGore', sfx: 'zbnTusk', big: 1 }],
    ev: [[3, 'zbnHuffFx'], [6, 'zbnTuskFx']],
    cancel: ['X'], cw: [6, 26],
  },
  SB: {
    name: 'Coice', special: true, s: 10, a: 4, r: 22,
    desc: 'Dá as costas para o rival num giro curto e solta os dois cascos para trás: o coice joga o rival longe e devolve ao javali o espaço para correr de novo.',
    anim: [[0, 'ready'], [4, 'zbnMuleW', 'o'], [7, { p: 'zbnMuleSpin', gh: 0.4 }, 'o'], [10, { p: 'zbnMule', gh: 1 }, 'snap'], [14, 'zbnMule'], [22, 'zbnMuleEnd', 'o'], [30, { p: 'zbnMuleW', turn: 0 }, 'o'], [36, 'ready', 'sine']],
    vel: [[0, 0], [6, -120], [10, 80], [12, 0]],
    hits: [{ f: 10, n: 4, box: [0, -130, 132, 110], dmg: 70, stun: 26, bstun: 16, kb: [980, -60], akb: [900, -360], stop: 10, h: 'mid', fx: 'zbnKick2', sfx: 'zbnBuck', big: 2, chip: 6, push: 1.6 }],
    ev: [[4, 'zbnPushFx'], [10, 'zbnBuckFx']],
    cancel: ['X'], cw: [10, 28],
  },
  HD: {
    name: 'Quebra-Torrão', special: true, s: 16, a: 5, r: 22,
    desc: 'Ergue o ombro bem alto e o enterra à frente dos próprios pés: o chão racha numa pancada baixa e pesada que derruba quem estava parado ali.',
    anim: [[0, 'ready'], [8, { p: 'zbnTorraoW', gh: 0.2 }, 'o'], [14, { p: 'zbnTorraoW', hip: [-16, -82] }, 'sine'], [16, { p: 'zbnTorrao', gh: 1 }, 'snap'], [21, 'zbnTorrao'], [30, 'zbnTorraoEnd', 'o'], [43, 'ready', 'sine']],
    vel: [[0, 0], [13, 0], [15, 520], [19, 0]],
    hits: [{ f: 16, n: 5, box: [10, -74, 133, 74], dmg: 84, stun: 28, bstun: 16, kb: [360, 0], kd: true, stop: 10, h: 'low', fx: 'zbnQuake', sfx: 'zbnQuake', big: 2, chip: 6 }],
    ev: [[8, 'zbnHuffFx'], [16, 'zbnQuakeFx']],
    cancel: ['X'], cw: [16, 32],
  },
  HB: {
    name: 'Abraço de Urso', special: true, s: 9, a: 4, r: 26,
    desc: 'Abre os braços enormes e fecha num abraço que não se defende: ergue o rival, aperta três vezes e desaba de barriga em cima dele. Pune quem fica parado na guarda.',
    anim: [[0, 'ready'], [5, { p: 'zbnHugW', gh: 0.3 }, 'o'], [9, { p: 'zbnHug', gh: 0.8 }, 'snap'], [13, 'zbnHug'], [22, 'zbnHugMiss', 'o'], [39, 'ready', 'sine']],
    vel: [[0, 0], [5, 260], [10, 0]],
    hits: [{ f: 9, n: 4, box: [0, -150, 104, 140], grab: true, unblock: true, dmg: ZBN_H_OPEN, stun: 40, bstun: 0, kb: [0, 0], akb: [0, -380], stop: 6, h: 'mid', fx: 'zbnGrab', sfx: 'zbnGrab', cine: 'zbnAbraco' }],
    ev: [[5, 'zbnHugFx']],
  },
  JS: {
    name: 'Barrigada de Feira', special: true, s: 7, a: 10, r: 12, air: true, landLag: 8,
    desc: 'No ar, abre os braços e estufa a barriga para a frente: o corpo inteiro vira um escudo pesado que disputa a passagem aérea e empurra o rival para longe.',
    anim: [[0, 'zbnFall'], [4, { p: 'zbnBellyW', gh: 0.3 }, 'o'], [7, { p: 'zbnBelly', gh: 0.9 }, 'snap'], [17, { p: 'zbnBelly', gh: 0.5 }], [29, { p: 'zbnFall', gh: 0 }, 'sine']],
    impulse: [[6, -260, 160]],
    hits: [{ f: 7, n: 10, box: [-40, -176, 150, 156], dmg: 58, stun: 24, kb: [380, -220], akb: [380, -340], stop: 8, h: 'high', fx: 'zbnBelly', sfx: 'zbnBelly', big: 1 }],
    ev: [[4, 'zbnHuffFx'], [7, 'zbnBellyFx']],
  },
  JSD: {
    name: 'Banho de Lama', special: true, s: 8, a: 18, r: 14, air: true, landEnds: true, landLag: 24,
    desc: 'Recolhe os joelhos no peito e despenca sentado: crava quem estiver embaixo e espirra lama no pouso. Errar custa caro, porque levantar a bunda do chão demora.',
    anim: [[0, 'zbnFall'], [4, { p: 'zbnSitDiveW', gh: 0.3 }, 'o'], [8, { p: 'zbnSitDive', gh: 1 }, 'snap'], [26, { p: 'zbnSitDive', gh: 0.6 }], [40, { p: 'zbnFall', gh: 0 }, 'sine']],
    impulse: [[8, 1500, 60]],
    hits: [{ f: 8, n: 18, box: [-50, -100, 130, 110], dmg: 72, stun: 28, kb: [200, 0], akb: [160, 900], gb: true, kd: true, stop: 10, h: 'high', fx: 'zbnSplash', sfx: 'zbnSplash', big: 2 }],
    ev: [[4, 'zbnHuffFx'], [8, 'zbnDiveFx']],
    onLand(M, F) { emit(M, 'mvfx', F, { name: 'zbnSplashFx', o: {}, mv: 'JSD' }); },
  },
  // ---------- supremo ----------
  X: {
    name: 'Estouro da Porteira', super: true, special: true, freeze: 18, s: 12, a: 10, r: 30,
    desc: 'Raspa o casco, bufa e dispara: com o rival nas presas, o mercado vira um corredor de porteiras pintadas que estouram uma atrás da outra até a última se abrir em lascas de luz. Depois ele freia sentado e disfarça.',
    anim: [[0, 'ready'], [4, { p: 'zbnXW', gh: 0.4 }, 'o'], [10, { p: 'zbnXW', fB: [-30, -12] }, 'sine'], [12, { p: 'zbnXDash', gh: 1 }, 'snap'], [22, 'zbnXDash'], [30, { p: 'zbnSFStop', gh: 0 }, 'o'], [52, 'ready', 'sine']],
    vel: [[0, 0], [11, 0], [12, 900], [21, 900], [22, 0]],
    hits: [{ f: 12, n: 10, box: [0, -160, 112, 150], dmg: ZBN_X_OPEN, stun: 40, bstun: 26, kb: [60, -200], stop: 10, h: 'mid', fx: 'zbnXHit', sfx: 'zbnXHit', chip: 24, g: 60, big: 2, cine: 'zbnPorteira' }],
    ev: [[2, 'zbnXCall'], [12, 'zbnXBurst']],
  },
});

// ---------- cinemática do agarrão: Abraço de Urso ----------
ZBN_DEF.anims['cine.zbnAbraco'] = {
  k: [
    [0, { p: 'zbnHug', gh: 0.6 }], [8, { p: 'zbnLift', sq: 0.96 }, 'o'], [14, { p: 'zbnLift', sq: 1 }, 'sine'],
    [20, 'zbnSqueeze', 'snap'], [24, 'zbnLift', 'o'], [30, 'zbnSqueeze', 'snap'], [34, 'zbnLift', 'o'], [40, { p: 'zbnSqueeze', hd: -28 }, 'snap'],
    [48, { p: 'zbnFlopW', gh: 0.8 }, 'o'], [ZBN_H_FINAL, { p: 'zbnFlop', sq: 0.9 }, 'snap'], [62, { p: 'zbnFlop', sq: 1 }, 'o'], [70, 'zbnFlopUp', 'sine'], [ZBN_H_LEN, 'ready', 'sine'],
  ],
  blend: 2,
};
CINE.zbnAbraco = {
  len: ZBN_H_LEN, aAnim: 'cine.zbnAbraco',
  vAnim: [[0, 'zbnHugged'], [46, 'cineHit'], [ZBN_H_FINAL - 2, 'zbnSquashed']],
  setup(M, A, D) {
    const f = A.face, lim = ARENA.half - ARENA.wallPad - 30;
    const ax = clamp(A.x, -lim + 80, lim - 80), vx = ax + f * 54;
    emit(M, 'zbnHSetup', A, { target: D.slot, side: f });
    return {
      a: [[0, A.x, 0], [8, ax, 0, 'o'], [46, ax, 0], [ZBN_H_FINAL, ax + f * 44, 0, 'i'], [ZBN_H_LEN, ax + f * 40, 0]],
      // o rival fica apertado contra o peito (não ao lado da cabeça) e, no fim, achatado sob a barriga antes do quique
      v: [[0, D.x, D.y], [8, vx - f * 6, -10, 'o'], [20, vx - f * 6, -18, 'sine'], [24, vx - f * 6, -12, 'sine'], [30, vx - f * 6, -20, 'sine'], [34, vx - f * 6, -12, 'sine'], [40, vx - f * 6, -22, 'sine'],
        [48, vx + f * 20, -56, 'o'], [ZBN_H_FINAL - 1, vx + f * 58, 0, 'i']],
    };
  },
  events: [[8, 'zbnHLift'], [20, 'zbnHSqueeze', { k: 0 }], [30, 'zbnHSqueeze', { k: 1 }], [40, 'zbnHSqueeze', { k: 2 }], [48, 'zbnHLeap'], [ZBN_H_FINAL + 2, 'zbnHFlop']],
  final: { f: ZBN_H_FINAL, hit: { dmg: ZBN_H_FINAL_DMG, stun: 40, kb: [380, -300], akb: [420, -320], stop: 20, h: 'mid', fx: 'zbnFlop', sfx: 'zbnFlop', big: 2 } },
  cam: [[0, 'mid', 1.15], [20, 'mid', 1.25], [46, 'victim', 1.1], [ZBN_H_FINAL, 'victim', 1.3], [64, 'mid', 1.05], [ZBN_H_LEN, 'mid', 1.0]],
};

// ---------- cinemática do supremo: Estouro da Porteira ----------
ZBN_DEF.anims['cine.zbnPorteira'] = {
  k: [
    [0, { p: 'zbnXDash', gh: 1 }], [10, { p: 'zbnXCarry', sq: 0.96 }, 'o'], [16, { p: 'zbnXCarry', sq: 1 }, 'sine'],
    // galope com o rival nas presas: cada porteira estoura num tranco de cabeça
    ...ZBN_X_GATES.flatMap(g => [[g - 6, 'zbnXCarry2', 'sine'], [g, { p: 'zbnXCarry', hd: -26, sq: 0.95 }, 'snap'], [g + 6, { p: 'zbnXCarry', sq: 1 }, 'o']]),
    [ZBN_X_FINAL - 10, { p: 'zbnXCarry', hd: 6 }, 'o'], [ZBN_X_FINAL, { p: 'zbnXToss', gh: 1 }, 'snap'], [ZBN_X_FINAL + 6, 'zbnXToss'],
    // a freada sentado, o olhar para os dois lados e o assobio de quem não fez nada
    [212, { p: 'zbnXSit', sq: 0.9 }, 'o'], [218, { p: 'zbnXSit', sq: 1 }, 'o'], [226, 'zbnXLookL', 'sine'], [234, 'zbnXLookR', 'sine'], [242, 'zbnXLookL', 'sine'],
    [248, 'zbnXWhistle', 'o'], [ZBN_X_LEN, 'zbnXWhistle'],
  ],
  blend: 2,
};
CINE.zbnPorteira = {
  len: ZBN_X_LEN, aAnim: 'cine.zbnPorteira',
  vAnim: [[0, 'cineHit'], [10, 'cineHeld'], [ZBN_X_FINAL - 4, 'zbnSquashed']],
  setup(M, A, D) {
    const f = A.face, lim = ARENA.half - ARENA.wallPad - 40;
    // o corredor começa onde o Zé está e anda para a frente até 220 u; perto da parede ele encurta (nunca recua o
    // ponto de partida, que faria o arranque andar para trás): o rival, 66 u à frente, nunca sai da arena
    const ax = A.x, run = f * clamp(lim - 66 - ax * f, 0, 220);
    const sit = clamp(ax + run + f * 70, -lim, lim);
    emit(M, 'zbnXSetup', A, { target: D.slot, side: f, ax, run });
    return {
      a: [[0, A.x, 0], [12, ax, 0, 'o'], [ZBN_X_FINAL, ax + run, 0], [214, sit, 0, 'o'], [ZBN_X_LEN, sit, 0]],
      v: [[0, D.x, D.y], [12, ax + f * 62, -78, 'o'],
        ...ZBN_X_GATES.map((g, k) => [g, ax + run * g / ZBN_X_FINAL + f * 62, -(84 + (k % 2) * 10), 'sine']),
        [ZBN_X_FINAL - 1, ax + run + f * 66, -110, 'o']],
    };
  },
  events: [
    [6, 'zbnXCorridor'],
    ...ZBN_X_GATES.map((g, k) => [g - 12, 'zbnXGate', { k, n: ZBN_X_GATES.length }]),
    ...ZBN_X_GATES.map((g, k) => [g, 'dmg', { dmg: ZBN_X_GATE_DMG, fx: 'zbnSplinter', sfx: 'zbnGate', big: k === ZBN_X_GATES.length - 1 ? 1 : 0 }]),
    [ZBN_X_FINAL - 14, 'zbnXLast'], [ZBN_X_FINAL + 2, 'zbnXLight'], [212, 'zbnXSitFx'], [226, 'zbnXLook', { k: 0 }], [234, 'zbnXLook', { k: 1 }], [248, 'zbnXWhistle'],
  ],
  final: { f: ZBN_X_FINAL, hit: { dmg: ZBN_X_FINAL_DMG, stun: 44, kb: [860, -620], akb: [860, -660], wb: true, stop: 18, h: 'high', fx: 'zbnXFinal', sfx: 'zbnXFinal', big: 2 } },
  cam: [[0, 'mid', 1.05], [12, 'mid', 0.9], [40, 'victim', 0.96], [120, 'mid', 0.86], [ZBN_X_FINAL - 12, 'victim', 1.05], [ZBN_X_FINAL, 'victim', 1.2],
    [210, 'mid', 1.1], [226, 'mid', 1.22], [ZBN_X_LEN, 'mid', 1.0]],
};

// ---------- IA ----------
// a vontade de usar a Disparada e os especiais (probabilidade por decisão livre), medida no equilíbrio
// (out/travessia/zebunda/equilibrio.mjs)
const ZBN_AI = { sf: 0.22, sfWall: 0.25, seek: 0.06, su: 0.16, grab: 0.12, sn: 0.03, sb: 0.025, punish: 0.45, dj: 0.08, djFar: 0.035 };
// a borda real à frente (para onde a Disparada correria) e às costas, contadas do javali
const zbnWallAhead = F => zbnLim() - F.x * F.face;
const zbnWallBehind = F => zbnLim() + F.x * F.face;
// procura distância para o contato longo (recua da meia distância), evita disparar quando um salto do rival o mandaria
// à parede, agarra a guarda parada, corta o salto com as presas e usa a fuçada e o coice de perto
function zbnAiHook(AI, M, F, O, dist) {
  if (!aiFree(F) || F.zbnAt === undefined) return undefined;
  const R = () => aiRand(AI), air = O.y < -40 || O.st === 'prejump' || O.st === 'air';
  if (F.meter >= 100 && dist < 250 && !air && R() < 0.06) return IN.SUPER;
  // presas contra quem pula para cima dele
  if (O.y < -60 && dist < 190 && O.vy > -500 && R() < ZBN_AI.su) return aiPress(AI, F, 'SU');
  // o rival se recuperando de um golpe longe: a Disparada longa pune
  if (oppRecovering(O) && dist > 230 && dist < 400 && R() < ZBN_AI.punish) return aiPress(AI, F, 'SF');
  // distância de contato longo; com a parede perto à frente, um salto do rival vira trombada: dispara bem menos
  if (dist > 235 && dist < 400 && !air && O.st !== 'attack') {
    const k = zbnWallAhead(F) < dist + 140 ? ZBN_AI.sfWall : 1;
    if (R() < ZBN_AI.sf * k) return aiPress(AI, F, 'SF');
  }
  // meia distância: recua alguns passos para ganhar o embalo (se houver chão às costas)
  if (dist > 150 && dist < 235 && !air && O.st !== 'attack' && zbnWallBehind(F) > 160 && R() < ZBN_AI.seek) {
    const back = backBit(F);
    AI.plan = [{ bits: back, n: 12 }, { bits: 0, n: 2 }];
    return back;
  }
  // o pulo duplo: encurralado, passa por cima do rival com o segundo pulo; de longe, às vezes chega pelo alto e
  // despenca no Banho de Lama (o segundo toque de ↑ só vale depois de 4 quadros no ar)
  if (!air && dist < 170 && zbnWallBehind(F) < 140 && R() < ZBN_AI.dj) return zbnAiDouble(AI, F, fwdBit(F), 0);
  if (!air && dist > 330 && dist < 520 && R() < ZBN_AI.djFar) return zbnAiDouble(AI, F, fwdBit(F), IN.SPECIAL | IN.DOWN);
  // de perto: agarra a guarda parada, fuça ou dá o coice para ganhar espaço
  if (dist < 120 && (O.st === 'block' || O.st === 'blockstun' || O.st === 'idle') && O.y >= -2 && R() < ZBN_AI.grab * (O.st === 'idle' ? 0.25 : 1)) return aiPress(AI, F, 'HB');
  if (dist > 140 && dist < 230 && !air && R() < ZBN_AI.sn) return aiPress(AI, F, 'SN');
  if (dist < 110 && R() < ZBN_AI.sb) return aiPress(AI, F, 'SB');
  return undefined;
}

// plano do pulo duplo: sobe, solta o ↑, pula de novo perto do ápice e (se pedido) fecha com um golpe aéreo
function zbnAiDouble(AI, F, dir, finish) {
  AI.plan = [{ bits: IN.UP | dir, n: 3 }, { bits: dir, n: 9 }, { bits: 0, n: 1 }, { bits: IN.UP | dir, n: 2 }, { bits: dir, n: 10 }];
  if (finish) AI.plan.push({ bits: finish, n: 2 });
  return IN.UP | dir;
}

AI_PLUS.zebunda = {
  plan: 'grappler', range: 130, keep: 240, grab: 'HB',
  poke: ['L1', 'LF', 'K', 'KD', 'LD'], mid: ['SN', 'HF'], approach: ['HF', 'LF', 'KF'],
  antiAir: ['SU', 'HU', 'LU', 'KU'],
  combos: [['L1', 'L2', 'LC'], ['LF', 'LF2', 'LCF'], ['LD', 'LD2', 'LCD'], ['LU', 'LU2', 'LCU'], ['LB', 'LB2', 'LCB'], ['K', 'K2', 'KC'], ['KF', 'KF2', 'KCF'], ['KD', 'KD2', 'KCD'], ['KU', 'KU2', 'KCU'], ['KB', 'KB2', 'KCB'], ['L1', 'L2', 'H'], ['L1', 'L2', 'HU', 'J', 'JL', 'JK'], ['K', 'HF'], ['HB']],
  punish: [['L1', 'L2', 'LC'], ['K', 'K2', 'KC'], ['KB', 'KB2', 'KCB'], ['HF'], ['L1', 'L2', 'H'], ['HB']],
  aiHook: zbnAiHook,
};
