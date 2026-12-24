// Lina — os dez combos fluidos (o terceiro tempo de cada sequência, depois da etapa 2). Cada um é uma ENTREGA de três
// tempos, com o rival seguro de pé entre os acertos (a posição é a do fim do quadro anterior: igual nos dois slots):
// Leve: parado Dobradura (duas palmas dobram a folha e o cotovelo marca o vinco · empurra); → Entrega Rápida (tapa na
// bolsa, passo de ombro, carta à queima-roupa · parede); ↓ Papel de Chão (toca o pulso, desce com ele e varre com a
// armação fechada · derruba); ↑ Pipa Sobe (cotovelo por baixo, joelho alto, asa de papel abrindo para o céu · lança);
// ← Endereço Errado (cede um passo, puxa a alça, salta por cima e devolve a bolsa num arco · troca de lado).
// Chute: parado Dois Selos (a ponta de cada pé e o calcanhar carimbando o centro · derruba); → Ponte Suspensa (dois
// passos longos sobre a guarda e a voadora de lado · parede); ↓ Rabiola (toca a canela, gira no joelho e varre com a
// outra perna · derruba); ↑ Céu Aberto (joelho em mola, meia-lua ascendente e a bicada de cima · quica no chão);
// ← Volta do Correio (corta o avanço, recolhe o pé, passa por cima e estala o coice na volta · troca de lado).
'use strict';

// caixas dos acertos dos combos (x à frente, y para cima negativo): meio do corpo, baixo e o final largo
const LNA_CB = [2, -150, 112, 122];
const LNA_CB_LOW = [6, -62, 120, 62];
const LNA_CB_HIGH = [0, -230, 116, 196];
const LNA_CB_FIN = [-4, -160, 132, 140];

Object.assign(LNA_DEF.poses, lnaPoses({
  // o cotovelo que marca o vinco: o antebraço dobrado, o cotovelo na frente do peito
  lnaElbowFwdW: { hip: [-8, -75], ln: -6, hd: 2, hF: [6, -34], hB: [12, 16], fF: [34, 0], fB: [-40, 0] },
  lnaElbowFwd: { hip: [18, -70], ln: 26, hd: -10, hF: [22, -34], hB: [-16, 18], fF: [60, 0], fB: [-32, -4] },
  // o tapa na bolsa: a mão de trás empurra a bolsa contra o rival
  lnaBagSlap: { hip: [12, -73], ln: 18, hd: -6, hF: [20, 2], hB: [54, 6], fF: [50, 0], fB: [-34, 0] },
  // a carta à queima-roupa: as duas mãos à frente, a carta aberta entre os dedos
  lnaLetterW: { hip: [-4, -76], ln: -4, hd: 4, hF: [10, -14], hB: [4, -10], fF: [36, 0], fB: [-38, 0] },
  lnaLetter: { hip: [16, -72], ln: 20, hd: -8, hF: [64, -24], hB: [52, -16], fF: [58, 0], fB: [-32, -4] },
  // o pulso tocado e a descida junto
  lnaWrist: { hip: [6, -70], ln: 14, hd: -4, hF: [58, -2], hB: [20, 6], fF: [44, 0], fB: [-36, 0] },
  lnaPalmLow: { hip: [8, -50], ln: 34, hd: -8, hF: [56, 30], hB: [-12, 22], fF: [44, 0], fB: [-36, 0] },
  // o joelho alto da pipa que sobe
  lnaKneeHigh: { hip: [10, -88], ln: -8, hd: -4, hF: [26, -26], hB: [-28, -6], fF: [32, -74], fB: [-24, 0] },
  // os selos: a ponta do pé de trás e o calcanhar que sobe e desce no centro
  lnaToeB: { hip: [14, -80], ln: -14, hd: 4, hF: [22, -18], hB: [-34, -2], fF: [-18, 0], fB: [86, -32] },
  lnaAxeUp: { hip: [0, -84], ln: -14, hd: 6, hF: [24, -30], hB: [-30, -16], fF: [34, -124], fB: [-26, 0] },
  lnaAxeDown: { hip: [10, -62], ln: 24, hd: -6, hF: [34, -6], hB: [-28, 6], fF: [62, 0], fB: [-32, 0] },
  // a voadora de lado: a perna da frente esticada, a de trás recolhida, os braços abertos como asas
  lnaFlyW: { hip: [-6, -66], ln: 14, hd: -2, hF: [24, -2], hB: [-24, 4], fF: [30, 0], fB: [-44, 0] },
  lnaFly: { hip: [6, -96], ln: -30, hd: 8, hF: [-10, -44], hB: [-40, -26], fF: [94, -40], fB: [-12, -40] },
  // a rabiola: toca a canela, gira no joelho e a outra perna varre
  lnaSpinKnee: { hip: [0, -38], ln: 30, hd: -6, hF: [28, 24], hB: [-26, 18], fF: [-6, 0], fB: [-44, 0], turn: 0.5 },
  lnaSweepB: { hip: [6, -34], ln: 36, hd: -10, hF: [34, 26], hB: [-30, 12], fF: [-36, 0], fB: [102, -4], turn: 0 },
  // a bicada de cima: no alto, o calcanhar desce sobre o rival
  lnaPeckUp: { hip: [0, -96], ln: 4, hd: -8, hF: [24, -40], hB: [-28, -30], fF: [40, -96], fB: [-16, -30] },
  lnaPeck: { hip: [6, -92], ln: 30, hd: -10, hF: [30, -6], hB: [-30, -10], fF: [62, -22], fB: [-20, -36] },
  // cortar o avanço: o pé da frente para o rival na canela
  lnaCut: { hip: [-4, -78], ln: -12, hd: 4, hF: [26, -16], hB: [-28, 4], fF: [76, -18], fB: [-30, 0] },
  // por cima do rival: o salto encolhido
  lnaVaultUp: { hip: [0, -96], ln: 24, hd: 6, hF: [30, -26], hB: [-22, -36], fF: [16, -52], fB: [-18, -44] },
  lnaVaultLand: { hip: [4, -60], ln: 16, hd: -2, hF: [30, 4], hB: [-24, 14], fF: [36, 0], fB: [-36, 0] },
}));

Object.assign(MOVES.lina, {
  LC: {
    name: 'Dobradura', s: 6, a: 26, r: 16, multi: true,
    anim: [
      [0, 'lnaJab2'], [3, { p: 'lnaJabW', gh: 0.2 }, 'o'], [6, { p: 'lnaJab', gh: 0.5 }, 'snap'], [9, 'lnaJabEnd', 'o'],
      [13, { p: 'lnaJab2W', gh: 0.2 }, 'o'], [16, { p: 'lnaJab2', gh: 0.5 }, 'snap'], [19, 'lnaJab2End', 'o'],
      [24, { p: 'lnaElbowFwdW', gh: 0.2 }, 'o'], [28, { p: 'lnaElbowFwd', gh: 1 }, 'snap'], [33, 'lnaElbowFwd'], [40, { p: 'lnaJabEnd', gh: 0 }, 'o'], [48, 'ready', 'sine'],
    ],
    vel: [[0, 0], [3, 240], [7, 0], [13, 200], [17, 0], [25, 380], [30, 0]],
    hits: [
      { f: 6, n: 3, box: LNA_CB, dmg: 30, stun: 30, bstun: 10, kb: [40, 0], stop: 4, h: 'mid', fx: 'lnaStamp', sfx: 'lnaPalm' },
      { f: 16, n: 3, box: LNA_CB, dmg: 30, stun: 30, bstun: 10, kb: [40, 0], stop: 4, h: 'mid', fx: 'lnaStamp', sfx: 'lnaPalm' },
      { f: 28, n: 4, box: LNA_CB_FIN, dmg: 55, stun: 30, bstun: 16, kb: [760, -160], akb: [760, -300], stop: 10, h: 'mid', fx: 'lnaSeal', sfx: 'lnaElbow', big: 2 },
    ],
    noPush: [4, 27],
    ev: [[6, 'lnaPalmFx'], [16, 'lnaPalmFx'], [28, 'lnaCreaseFx']],
    script(M, F, O, f) {
      if (f <= 3 && !(F.hitMask & 1)) lnaChase(F, O, 78, 480);
      if (lnaPin(F, O, f, 4, 27, 'hitMid')) lnaCarry(F, O, 80, 0.4);
    },
    cancel: ['X'], cw: [32, 44],
  },
  LCF: {
    name: 'Entrega Rápida', s: 6, a: 28, r: 16, multi: true,
    anim: [
      [0, 'lnaPoke2'], [3, { p: 'lnaJab2W', gh: 0.2 }, 'o'], [6, { p: 'lnaBagSlap', gh: 0.5 }, 'snap'], [10, 'lnaJab2End', 'o'],
      [14, { p: 'lnaShoulderW', gh: 0.2 }, 'o'], [18, { p: 'lnaShoulder', gh: 1 }, 'snap'], [22, 'lnaShoulderEnd', 'o'],
      [26, { p: 'lnaLetterW', gh: 0.2 }, 'o'], [30, { p: 'lnaLetter', gh: 1 }, 'snap'], [36, 'lnaLetter'], [42, { p: 'lnaPokeEnd', gh: 0 }, 'o'], [50, 'ready', 'sine'],
    ],
    vel: [[0, 0], [3, 260], [7, 0], [15, 520], [20, 0], [27, 300], [31, 0]],
    hits: [
      { f: 6, n: 3, box: LNA_CB, dmg: 28, stun: 30, bstun: 10, kb: [40, 0], stop: 4, h: 'mid', fx: 'lnaBag', sfx: 'lnaBag' },
      { f: 18, n: 3, box: LNA_CB, dmg: 32, stun: 30, bstun: 10, kb: [40, 0], stop: 5, h: 'mid', fx: 'lnaShoulder', sfx: 'lnaBag' },
      { f: 30, n: 4, box: LNA_CB_FIN, dmg: 60, stun: 34, bstun: 16, kb: [1000, -260], akb: [1000, -300], wb: true, stop: 10, h: 'mid', fx: 'lnaLetter', sfx: 'lnaLetterBlast', big: 2 },
    ],
    noPush: [4, 29],
    ev: [[6, 'lnaBagFx'], [15, 'lnaRushFx'], [18, 'lnaBagFx'], [30, 'lnaLetterBlastFx']],
    script(M, F, O, f) {
      if (f <= 3 && !(F.hitMask & 1)) lnaChase(F, O, 80, 520);
      if (lnaPin(F, O, f, 4, 29, 'hitMid')) lnaCarry(F, O, 82, 0.4);
    },
    cancel: ['X'], cw: [34, 46],
  },
  LCD: {
    name: 'Papel de Chão', s: 6, a: 28, r: 16, multi: true,
    anim: [
      [0, 'lnaLow2'], [3, { p: 'lnaJabW', gh: 0.2 }, 'o'], [6, { p: 'lnaWrist', gh: 0.4 }, 'snap'], [10, 'lnaWrist'],
      [14, { p: 'lnaLowW', gh: 0.2 }, 'o'], [18, { p: 'lnaPalmLow', gh: 0.5 }, 'snap'], [22, 'lnaPalmLow'],
      [26, { p: 'lnaFoldW', gh: 0.3 }, 'o'], [30, { p: 'lnaFoldSweep', gh: 1 }, 'snap'], [36, 'lnaFoldSweep'], [42, { p: 'lnaFoldEnd', gh: 0 }, 'o'], [50, 'ready', 'sine'],
    ],
    vel: [[0, 0], [3, 220], [7, 0], [15, 200], [19, 0], [27, 260], [31, 0]],
    hits: [
      { f: 6, n: 3, box: LNA_CB, dmg: 28, stun: 30, bstun: 10, kb: [40, 0], stop: 4, h: 'mid', fx: 'lnaStamp', sfx: 'lnaPaper' },
      { f: 18, n: 3, box: LNA_CB_LOW, dmg: 30, stun: 30, bstun: 10, kb: [40, 0], stop: 4, h: 'low', fx: 'lnaStamp', sfx: 'lnaPalm' },
      { f: 30, n: 4, box: LNA_CB_LOW, dmg: 58, stun: 30, bstun: 16, kb: [380, 0], akb: [380, -200], kd: true, stop: 9, h: 'low', fx: 'lnaRod', sfx: 'lnaRodLow', big: 2 },
    ],
    noPush: [4, 29],
    ev: [[6, 'lnaPalmFx'], [18, 'lnaSweepFx'], [26, 'lnaFoldFx'], [30, 'lnaRodLowFx']],
    script(M, F, O, f) {
      if (f <= 3 && !(F.hitMask & 1)) lnaChase(F, O, 78, 480);
      if (lnaPin(F, O, f, 4, 29, f < 16 ? 'hitMid' : 'hitLow')) lnaCarry(F, O, 80, 0.4);
    },
    cancel: ['X'], cw: [34, 46],
  },
  LCU: {
    name: 'Pipa Sobe', s: 6, a: 28, r: 18, multi: true,
    anim: [
      [0, 'lnaPalmUp2'], [3, { p: 'lnaElbowUpW', gh: 0.2 }, 'o'], [6, { p: 'lnaElbowUp', gh: 0.5 }, 'snap'], [10, 'lnaElbowTop'],
      [14, { p: 'lnaCrouch', gh: 0.2 }, 'o'], [18, { p: 'lnaKneeHigh', gh: 0.6 }, 'snap'], [22, 'lnaKneeHigh'],
      [26, { p: 'lnaWindW', gh: 0.3 }, 'o'], [30, { p: 'lnaWind', gh: 1 }, 'snap'], [36, 'lnaWindTop'], [44, { p: 'lnaWindTop', aux: 0.4, gh: 0 }, 'sine'], [52, { p: 'ready', aux: 0 }, 'sine'],
    ],
    vel: [[0, 0], [3, 260], [7, 0], [15, 220], [19, 0], [27, 200], [31, 0]],
    hits: [
      { f: 6, n: 3, box: LNA_CB, dmg: 30, stun: 30, bstun: 10, kb: [40, 0], stop: 4, h: 'mid', fx: 'lnaSeal', sfx: 'lnaElbow' },
      { f: 18, n: 3, box: LNA_CB, dmg: 34, stun: 30, bstun: 10, kb: [40, 0], stop: 5, h: 'mid', fx: 'lnaKick', sfx: 'lnaKnee' },
      { f: 30, n: 4, box: LNA_CB_HIGH, dmg: 58, stun: 34, bstun: 16, kb: [120, -1120], akb: [120, -1080], stop: 10, h: 'mid', fx: 'lnaWind', sfx: 'lnaWindHit', big: 2 },
    ],
    noPush: [4, 29],
    ev: [[6, 'lnaElbowFx'], [18, 'lnaKickFx'], [26, 'lnaWindUpFx'], [30, 'lnaWindFx']],
    script(M, F, O, f) {
      if (f <= 3 && !(F.hitMask & 1)) lnaChase(F, O, 76, 480);
      if (lnaPin(F, O, f, 4, 29, f < 16 ? 'hitHigh' : 'hitMid')) lnaCarry(F, O, 78, 0.4);
    },
    cancel: ['X'], cw: [34, 48],
  },
  // endereço errado: o revés recuando, a alça que puxa o rival, o salto por cima e a bolsa que volta num arco
  LCB: {
    name: 'Endereço Errado', s: 6, a: 30, r: 16, multi: true,
    anim: [
      [0, 'lnaStrapPull'], [3, { p: 'lnaBackW', gh: 0.2 }, 'o'], [6, { p: 'lnaBack', gh: 0.5 }, 'snap'], [10, 'lnaBackRet', 'o'],
      [13, { p: 'lnaBackW', gh: 0.2 }, 'o'], [16, { p: 'lnaStrapPull', gh: 0.5 }, 'snap'],
      [19, { p: 'lnaCrouch', gh: 0.3 }, 'o'], [23, { p: 'lnaVaultUp', gh: 0.8 }, 'o'], [28, { p: 'lnaVaultLand', gh: 0.4 }, 'i2'],
      [30, { p: 'lnaBagW', gh: 0.2 }, 'o'], [33, { p: 'lnaBagSwing', gh: 1 }, 'snap'], [38, 'lnaBagSwing'], [44, { p: 'lnaBagEnd', gh: 0 }, 'o'], [52, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, -200], [8, 0], [14, 160], [18, 0]],
    hits: [
      { f: 6, n: 3, box: LNA_CB, dmg: 28, stun: 30, bstun: 10, kb: [30, 0], stop: 4, h: 'mid', fx: 'lnaStamp', sfx: 'lnaSlap' },
      { f: 16, n: 3, box: LNA_CB, dmg: 30, stun: 34, bstun: 10, kb: [0, 0], stop: 5, h: 'mid', fx: 'lnaBag', sfx: 'lnaBag' },
      { f: 33, n: 3, box: LNA_CB_FIN, dmg: 60, stun: 30, bstun: 16, kb: [820, -180], akb: [820, -300], stop: 10, h: 'mid', fx: 'lnaBag', sfx: 'lnaBagHeavy', big: 2 },
    ],
    noPush: [4, 32],
    ev: [[6, 'lnaPalmFx'], [16, 'lnaBagFx'], [19, 'lnaHopFx'], [33, 'lnaBagFx']],
    script(M, F, O, f) {
      if (f <= 3 && !(F.hitMask & 1)) lnaChase(F, O, 74, 480);
      if (!lnaCanHold(F, O)) return;
      lnaPin(F, O, f, 4, 32, 'hitMid');
      if (f < 19) lnaCarry(F, O, 76, 0.4);
      lnaVault(M, F, O, f, 19, 29, 72, 132);
    },
    cancel: ['X'], cw: [36, 48],
  },
  KC: {
    name: 'Dois Selos', s: 7, a: 28, r: 16, multi: true,
    anim: [
      [0, 'lnaToe'], [3, { p: 'lnaKickW', gh: 0.2 }, 'o'], [7, { p: 'lnaToe', gh: 0.5 }, 'snap'], [11, 'lnaKickEnd', 'o'],
      [15, { p: 'lnaKickW', gh: 0.2 }, 'o'], [18, { p: 'lnaToeB', gh: 0.5 }, 'snap'], [22, { p: 'lnaToeB', fB: [60, -16] }, 'o'],
      [26, { p: 'lnaAxeUp', gh: 0.6 }, 'o'], [30, { p: 'lnaAxeDown', gh: 1, sq: 0.94 }, 'snap'], [35, { p: 'lnaAxeDown', sq: 1 }], [42, { p: 'lnaLand', gh: 0 }, 'o'], [51, 'ready', 'sine'],
    ],
    vel: [[0, 0], [3, 260], [8, 0], [15, 220], [19, 0], [26, 160], [31, 0]],
    hits: [
      { f: 7, n: 3, box: LNA_CB, dmg: 32, stun: 30, bstun: 10, kb: [40, 0], stop: 5, h: 'mid', fx: 'lnaKick', sfx: 'lnaKick' },
      { f: 18, n: 3, box: LNA_CB, dmg: 32, stun: 30, bstun: 10, kb: [40, 0], stop: 5, h: 'mid', fx: 'lnaKick', sfx: 'lnaKick' },
      { f: 30, n: 4, box: LNA_CB_FIN, dmg: 66, stun: 30, bstun: 16, kb: [320, 0], akb: [320, -200], kd: true, stop: 11, h: 'mid', fx: 'lnaSeal', sfx: 'lnaStampHeavy', big: 2 },
    ],
    noPush: [4, 29],
    ev: [[7, 'lnaKickFx'], [18, 'lnaKickFx'], [26, 'lnaKneeUpFx'], [30, 'lnaSealGroundFx']],
    script(M, F, O, f) {
      if (f <= 4 && !(F.hitMask & 1)) lnaChase(F, O, 84, 520);
      if (lnaPin(F, O, f, 4, 29, 'hitMid')) lnaCarry(F, O, 86, 0.4);
    },
    cancel: ['X'], cw: [34, 46],
  },
  // ponte suspensa: dois passos longos sobre a guarda e a voadora de lado no terceiro tempo
  KCF: {
    name: 'Ponte Suspensa', s: 7, a: 30, r: 18, multi: true,
    anim: [
      [0, 'lnaSide2'], [3, { p: 'lnaSideW', gh: 0.2 }, 'o'], [7, { p: 'lnaSide', gh: 0.6 }, 'snap'], [11, 'lnaSideEnd', 'o'],
      [15, { p: 'lnaSideW', gh: 0.2 }, 'o'], [19, { p: 'lnaSide2', gh: 0.6 }, 'snap'], [23, 'lnaSideEnd', 'o'],
      [26, { p: 'lnaFlyW', gh: 0.3 }, 'o'], [31, { p: 'lnaFly', gh: 1 }, 'snap'], [37, 'lnaFly'], [43, { p: 'lnaLand', gh: 0, sq: 0.94 }, 'i2'], [47, { p: 'lnaLand', sq: 1 }, 'o'], [55, 'ready', 'sine'],
    ],
    vel: [[0, 0], [3, 360], [8, 0], [15, 360], [20, 0], [27, 0], [29, 560], [37, 80], [40, 0]],
    hits: [
      { f: 7, n: 3, box: LNA_CB, dmg: 34, stun: 30, bstun: 10, kb: [40, 0], stop: 5, h: 'mid', fx: 'lnaKick', sfx: 'lnaKick' },
      { f: 19, n: 3, box: LNA_CB, dmg: 36, stun: 30, bstun: 10, kb: [40, 0], stop: 5, h: 'mid', fx: 'lnaKick', sfx: 'lnaKick' },
      { f: 31, n: 5, box: LNA_CB_FIN, dmg: 68, stun: 34, bstun: 16, kb: [1040, -260], akb: [1040, -300], wb: true, stop: 11, h: 'mid', fx: 'lnaKick', sfx: 'lnaFlyKick', big: 2 },
    ],
    noPush: [4, 36],
    ev: [[7, 'lnaKickFx'], [19, 'lnaKickFx'], [28, 'lnaHopFx'], [31, 'lnaFlyKickFx']],
    script(M, F, O, f) {
      if (f <= 4 && !(F.hitMask & 1)) lnaChase(F, O, 86, 520);
      // a voadora: um salto curto (de 28 a 38) que volta ao chão antes do fim
      if (f >= 28 && f <= 38) {
        const u = (f - 27) / 11, ty = -46 * 4 * u * (1 - u);
        F.vy = (ty - F.y) / DT - statsOf(F).gravity * F.grav * DT;
      }
      if (lnaPin(F, O, f, 4, 30, 'hitMid')) lnaCarry(F, O, 88, 0.4);
    },
    cancel: ['X'], cw: [38, 50],
  },
  KCD: {
    name: 'Rabiola', s: 7, a: 28, r: 18, multi: true,
    anim: [
      [0, { p: 'lnaSweep', fF: [-20, 0], fB: [98, -4] }], [3, { p: 'lnaLowW', gh: 0.2 }, 'o'], [7, { p: 'lnaLow', gh: 0.5 }, 'snap'], [11, 'lnaLowW', 'o'],
      [15, { p: 'lnaSpinKnee', gh: 0.4 }, 'o'], [19, { p: 'lnaSweep', gh: 0.7 }, 'snap'], [23, 'lnaSweep'],
      [27, { p: 'lnaSpinKnee', gh: 0.4, turn: 1 }, 'o'], [31, { p: 'lnaSweepB', gh: 1 }, 'snap'], [36, 'lnaSweepB'], [44, { p: 'lnaSweepW', gh: 0 }, 'o'], [53, 'ready', 'sine'],
    ],
    vel: [[0, 0], [3, 220], [8, 0], [16, 160], [20, 0], [28, 200], [32, 0]],
    hits: [
      { f: 7, n: 3, box: LNA_CB_LOW, dmg: 32, stun: 30, bstun: 10, kb: [40, 0], stop: 5, h: 'low', fx: 'lnaKick', sfx: 'lnaKnee' },
      { f: 19, n: 3, box: LNA_CB_LOW, dmg: 34, stun: 30, bstun: 10, kb: [40, 0], stop: 5, h: 'low', fx: 'lnaKick', sfx: 'lnaSweep' },
      { f: 31, n: 4, box: LNA_CB_LOW, dmg: 66, stun: 30, bstun: 16, kb: [360, 0], akb: [360, -200], kd: true, stop: 10, h: 'low', fx: 'lnaKick', sfx: 'lnaSweepHeavy', big: 2 },
    ],
    noPush: [4, 30],
    ev: [[7, 'lnaSweepFx'], [19, 'lnaSweepFx'], [27, 'lnaTailSpinFx'], [31, 'lnaSweepFx']],
    script(M, F, O, f) {
      if (f <= 4 && !(F.hitMask & 1)) lnaChase(F, O, 84, 480);
      if (lnaPin(F, O, f, 4, 30, 'hitLow')) lnaCarry(F, O, 86, 0.4);
    },
    cancel: ['X'], cw: [35, 48],
  },
  // céu aberto: o joelho, a meia-lua que sobe com ela e a bicada que desce e crava o rival (quica)
  KCU: {
    name: 'Céu Aberto', s: 7, a: 30, r: 18, multi: true,
    anim: [
      [0, 'lnaKneeSpring'], [3, { p: 'lnaCrouch', gh: 0.2 }, 'o'], [7, { p: 'lnaKneeSpring', gh: 0.6 }, 'snap'], [11, 'lnaCrescEnd', 'o'],
      [15, { p: 'lnaCrescW', gh: 0.2 }, 'o'], [19, { p: 'lnaCresc', gh: 0.8 }, 'snap'], [24, { p: 'lnaPeckUp', gh: 0.4 }, 'o'],
      [30, { p: 'lnaPeckUp', gh: 0.6 }, 'sine'], [32, { p: 'lnaPeck', gh: 1 }, 'snap'], [37, 'lnaPeck'], [43, { p: 'lnaLand', gh: 0, sq: 0.92 }, 'i2'], [47, { p: 'lnaLand', sq: 1 }, 'o'], [55, 'ready', 'sine'],
    ],
    vel: [[0, 0], [3, 240], [8, 0], [15, 160], [20, 0]],
    hits: [
      { f: 7, n: 3, box: LNA_CB, dmg: 34, stun: 30, bstun: 10, kb: [40, 0], stop: 5, h: 'mid', fx: 'lnaKick', sfx: 'lnaKnee' },
      { f: 19, n: 3, box: LNA_CB_HIGH, dmg: 38, stun: 30, bstun: 10, kb: [40, 0], stop: 5, h: 'mid', fx: 'lnaKick', sfx: 'lnaWhoosh' },
      { f: 32, n: 4, box: LNA_CB_FIN, dmg: 68, stun: 30, bstun: 16, kb: [180, 600], akb: [180, 900], kd: true, gb: true, stop: 11, h: 'high', fx: 'lnaSeal', sfx: 'lnaStampHeavy', big: 2 },
    ],
    noPush: [4, 36],
    ev: [[7, 'lnaKickFx'], [19, 'lnaCrescFx'], [24, 'lnaHopFx'], [32, 'lnaStampFx']],
    script(M, F, O, f) {
      if (f <= 4 && !(F.hitMask & 1)) lnaChase(F, O, 80, 480);
      // sobe com a meia-lua (de 21 a 31) e desce com a bicada (de 32 a 40)
      if (f >= 21 && f <= 40) {
        const ty = f <= 31 ? -72 * Ease.sine((f - 20) / 11) : -72 * (1 - Ease.sine((f - 31) / 9));
        F.vy = (Math.min(0, ty) - F.y) / DT - statsOf(F).gravity * F.grav * DT;
      }
      if (lnaPin(F, O, f, 4, 31, f < 16 ? 'hitMid' : 'hitHigh')) lnaCarry(F, O, 82, 0.4);
    },
    cancel: ['X'], cw: [38, 50],
  },
  // volta do correio: corta o avanço, recolhe o pé, passa por cima do rival e estala o coice na volta
  KCB: {
    name: 'Volta do Correio', s: 7, a: 30, r: 18, multi: true,
    anim: [
      [0, 'lnaToe'], [3, { p: 'lnaKickW', gh: 0.2 }, 'o'], [7, { p: 'lnaCut', gh: 0.5 }, 'snap'], [11, 'lnaKickEnd', 'o'],
      [14, { p: 'lnaKickW', gh: 0.2 }, 'o'], [17, { p: 'lnaToe', gh: 0.5 }, 'snap'],
      [20, { p: 'lnaCrouch', gh: 0.3 }, 'o'], [24, { p: 'lnaVaultUp', gh: 0.8 }, 'o'], [29, { p: 'lnaVaultLand', gh: 0.4 }, 'i2'],
      [31, { p: 'lnaMuleW', turn: 0.6, gh: 0.2 }, 'o'], [34, { p: 'lnaMule', turn: 1, gh: 1 }, 'snap'], [38, { p: 'lnaMule', turn: 1 }], [45, { p: 'lnaMuleEnd', turn: 1.6, gh: 0 }, 'o'],
      [54, { p: 'ready', turn: 2 }, 'sine'], [55, { p: 'ready', turn: 0 }, 'h'],
    ],
    vel: [[0, 0], [3, 200], [8, 0], [14, 140], [18, 0]],
    hits: [
      { f: 7, n: 3, box: LNA_CB, dmg: 34, stun: 30, bstun: 10, kb: [30, 0], stop: 5, h: 'mid', fx: 'lnaKick', sfx: 'lnaKick' },
      { f: 17, n: 3, box: LNA_CB, dmg: 36, stun: 34, bstun: 10, kb: [0, 0], stop: 5, h: 'mid', fx: 'lnaKick', sfx: 'lnaKick' },
      { f: 34, n: 3, box: LNA_CB_FIN, dmg: 70, stun: 30, bstun: 16, kb: [900, -220], akb: [900, -300], stop: 11, h: 'mid', fx: 'lnaKick', sfx: 'lnaHeel', big: 2 },
    ],
    noPush: [4, 33],
    ev: [[7, 'lnaKickFx'], [17, 'lnaKickFx'], [20, 'lnaHopFx'], [34, 'lnaHeelFx']],
    script(M, F, O, f) {
      if (f <= 4 && !(F.hitMask & 1)) lnaChase(F, O, 80, 480);
      if (!lnaCanHold(F, O)) return;
      lnaPin(F, O, f, 4, 33, 'hitMid');
      if (f < 20) lnaCarry(F, O, 82, 0.4);
      lnaVault(M, F, O, f, 20, 30, 74, 136);
    },
    cancel: ['X'], cw: [38, 50],
  },
});
