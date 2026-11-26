// Feiticeira do Caos — sequências de leve e de chute (etapa 2 e combo fluido de cada direção). Cada combo fluido é uma
// cena de mesa de jogo; cartas e saia batem por caixa presa ao corpo dela, o rival fica a 90–140 dela nos que o seguram
// (nunca encostado na mão), e só o KCB troca de lado. No fim o kit inteiro é cadastrado em CHAR_DEFS.hex.
// Leve: → Sequência Real (10, valete, dama, rei e ás numa linha; o ás é a lâmina que leva à parede); ↓ Puxar o Pano
// (as cartas deslizam sob os pés dele como toalha; ela puxa, ele gira de cabeça para baixo e bate no chão); ↑ Castelo de
// Cartas (o castelo cresce sob ele andar por andar; ela sobe pela lateral, corta de cima e o castelo desaba); ← A Carta
// Escolhida (mostra a carta, some na manga e a tira do chão sob o pé dele: alçapão, ele cai sentado à frente dela).
// Chute: parado Dança do Salto (tique, tique, tique-tique, TAC: o TAC pisa o pé dele e o deixa tonto); → Carta na Manga
// (três coices avançando e a carta que sai da luva cresce e corta de baixo para cima); ↓ Ficha que Gira (ele roda de pé
// como ficha, cada vez mais deitado, e o chute na hora em que tomba); ↑ Lance Alto (o joelho lança, o dado de luz sobe,
// dois chutes no dado e a aposta na diagonal); ← Roda Viva (a saia vira disco e ele dá a volta nela como a bola).
'use strict';

// empurra o rival junto (ela avança com ele na frente), sem passar da parede
function fcxShove(F, O, dx) {
  const lim = fcxLim();
  O.x = clamp(O.x + F.face * dx, -lim, lim);
  O.vx = 0;
}
// sobe carregando o rival na frente (o carregamento começa no primeiro quadro em que ela o segura dentro da janela)
function fcxCarryFresh(F, f, f0, f1) { return f >= f0 && f <= f1 && (f === f0 || (F.fcxCf !== f - 1 && F.fcxCf !== f)); }
function fcxCarry(F, O, f, f0, f1, y1, dx, dy, anim) {
  if (f < f0 || f > f1) return;
  if (fcxCarryFresh(F, f, f0, f1)) { F.fcxCy0 = F.y; F.fcxCx0 = F.x; }
  F.fcxCf = f;
  const u = Ease.sine((f - f0 + 1) / (f1 - f0 + 1));
  fcxGoTo(F, F.fcxCx0, lerp(F.fcxCy0, y1, u));
  fcxHoldAt(O, F.x + F.face * dx, F.y + dy, 0.6, anim || 'airHit');
}
// a ficha que gira: o rival fica de pé NO CHÃO (desce se a etapa anterior o tirou do chão), parado a um passo dela; a
// pose fcxSpun anda com o quadro do golpe, então um acerto no meio não a reinicia (a inclinação só cresce)
function fcxSpinPin(M, F, O, f, f0, f1) {
  if (f < f0 || f > f1 || !fcxCanHold(F, O)) return;
  O.y = O.y < -6 ? lerp(O.y, 0, 0.5) : 0;
  O.vx = 0; O.vy = 0; O.noPush = 1; O.grav = 1;
  if (O.y === 0 && O.st === 'juggle') setState(O, 'hitstun');
  if (O.anim !== 'fcxSpun') playAnim(O, 'fcxSpun');
  // no atordoamento o quadro da pose segue o quadro do estado: os dois andam com o golpe dela
  if (O.st === 'hitstun') O.sf = f - f0;
  O.af = f - f0;
  O.stunT = Math.max(O.stunT, O.sf + 8);
  if (f === f1) O.noPush = 0;
}
// os toques no meio da Ficha que Gira não o endireitam: a reação ao acerto continua a pose de onde estava
function fcxSpinKeep(M, A, D) {
  if (D.st !== 'hitstun') return;
  const k = Math.max(0, A.mf - 4);
  playAnim(D, 'fcxSpun');
  D.stunT += k; D.sf = k; D.af = k;
}
// o golpe final pode deixar o rival tonto em pé (Dança do Salto)
function fcxDizzy(M, A, D) { if (D.hp > 0 && D.st === 'hitstun') playAnim(D, 'dizzy'); }
// Carta ao Alto: o salto não passa por cima de quem sobe pouco (rivais baixos e pesados, como o monge e o gelo). A
// carta alcança FCX_UP_REACH acima dos pés dela; até o corte entrar, o teto do salto acompanha o alto da caixa de corpo
// do rival. Quando o corte entra, ela retoma a velocidade do salto inteiro (o Castelo de Cartas começa no ar)
const FCX_UP_REACH = 154, FCX_UP_VY = -800;
function fcxLeapCeil(F, O) {
  const hb = hurtboxes(O);
  if (!hb.length) return;
  let top = Infinity;
  for (const b of hb) top = Math.min(top, b[1]);
  const ceil = top + FCX_UP_REACH, g = statsOf(F).gravity * F.grav * DT;
  if (F.y + (F.vy + g) * DT >= ceil) return;
  F.vy = (ceil - F.y) / DT - g;
  F.fcxUpCut = 1;
}
function fcxLeapResume(F, f) {
  if (!F.fcxUpCut || !(F.hitMask & 1)) return;
  F.fcxUpCut = 0;
  F.vy = Math.min(F.vy, FCX_UP_VY + (f - 3) * statsOf(F).gravity * F.grav * DT);
}

Object.assign(FCX_DEF.poses, fcxPoses({
  // ---------- etapas 2 ----------
  fcxDeal2: { hip: [30, -72], ln: 18, hd: -8, hF: [-10, 20], hB: [58, -6], fF: [66, 0], fB: [-12, 0], aux: 0.6, pa: 40 },
  fcxAnkle2: { hip: [16, -44], ln: 42, hd: -14, hF: [-18, 30], hB: [52, 44], fF: [58, 0], fB: [-42, 0], aux: 0.4, pa: 30 },
  fcxUp2: { hip: [0, -94], ln: -12, hd: -18, hF: [44, -44], hB: [-30, -6], fF: [22, -40], fB: [-12, -22], aux: 1, pa: -60 },
  fcxDeckSwing: { hip: [-10, -80], ln: -10, hd: 4, hF: [-36, -4], hB: [-30, 16], fF: [22, 0], fB: [-36, 0], aux: 0, glow: 0.4 },
  fcxHeel2: { hip: [-4, -86], ln: -22, hd: 6, hF: [24, -14], hB: [-36, 20], fF: [-16, 0], fB: [86, -48], aux: 0.4, pa: -70 },
  fcxTango: { hip: [24, -70], ln: 6, hd: -14, hF: [50, -30], hB: [-40, -20], fF: [86, -22], fB: [-26, 0], aux: 0.8, pa: -40, glow: 0.3 },
  fcxScoop: { hip: [2, -72], ln: -14, hd: -6, hF: [16, 10], hB: [-36, 2], fF: [88, -36], fB: [-24, 0], aux: 0.3, pa: -40 },
  fcxAirUp: { hip: [0, -94], ln: -26, hd: -12, hF: [10, -20], hB: [-30, 8], fF: [60, -86], fB: [-8, -20], aux: 0.3, pa: -60 },
  fcxHalfTurn: { hip: [6, -86], ln: 28, hd: 12, hF: [16, 12], hB: [-12, 18], fF: [24, 0], fB: [-98, -76], aux: 0.3, pa: -60 },
  // ---------- combos ----------
  // sequência real: o ás é a lâmina grande, o braço inteiro
  fcxAceBig: { hip: [34, -64], ln: 20, hd: -10, hF: [62, -10], hB: [-44, -24], fF: [86, 0], fB: [-28, 0], glow: 1, aux: 1, pa: -2 },
  // puxar o pano: as duas mãos pegam a ponta da toalha rente ao chão e puxam para trás
  fcxClothGrab: { hip: [10, -46], ln: 44, hd: -12, hF: [60, 44], hB: [50, 46], fF: [52, 0], fB: [-40, 0], aux: 0 },
  fcxClothPull: { hip: [-24, -66], ln: -18, hd: 4, hF: [10, 30], hB: [4, 32], fF: [30, 0], fB: [-52, 0], aux: 0, glow: 0.6 },
  fcxSlamCard: { hip: [10, -70], ln: 32, hd: -10, hF: [56, 30], hB: [-26, 10], fF: [46, 0], fB: [-30, 0], glow: 1, aux: 1, pa: 80 },
  // castelo de cartas: a mão ergue os andares; ela sobe pela lateral e corta de cima
  fcxBuild: { hip: [0, -84], ln: -4, hd: -12, hF: [44, -30], hB: [30, -24], fF: [26, 0], fB: [-24, 0], aux: 0, glow: 0.5 },
  fcxClimb: { hip: [0, -88], ln: 10, hd: -14, hF: [40, -50], hB: [20, -30], fF: [20, -40], fB: [-10, -10], aux: 0.6, pa: -80 },
  fcxTopCut: { hip: [0, -86], ln: 30, hd: -8, hF: [52, 30], hB: [-28, 4], fF: [20, -36], fB: [-12, -16], glow: 1, aux: 1, pa: 70 },
  // a carta escolhida: mostra a carta na altura do rosto dele; some na manga; tira do chão
  fcxShow: { hip: [10, -84], ln: 6, hd: -6, hF: [58, -30], hB: [-16, 32], fF: [34, 0], fB: [-20, 0], aux: 1, pa: -90 },
  fcxSleeve: { hip: [2, -86], ln: -4, hd: -2, hF: [10, -8], hB: [16, -4], fF: [26, 0], fB: [-20, 0], aux: 0 },
  fcxFromFloor: { hip: [12, -58], ln: 36, hd: -14, hF: [60, 40], hB: [-24, 20], fF: [46, 0], fB: [-34, 0], aux: 1, pa: -70, glow: 0.6 },
  fcxTrapdoor: { hip: [8, -80], ln: 4, hd: 6, hF: [50, 24], hB: [-30, -20], fF: [36, 0], fB: [-24, 0], aux: 1, pa: 60, glow: 1 },
  // dança do salto: chutes curtos no ritmo da bola da roleta; o TAC é o pisão
  fcxTickA: { hip: [2, -86], ln: -10, hd: -4, hF: [30, -26], hB: [-24, 20], fF: [66, -40], fB: [-14, 0], aux: 0.5, pa: -80 },
  fcxTickB: { hip: [2, -86], ln: -10, hd: -4, hF: [30, -26], hB: [-24, 20], fF: [-14, 0], fB: [66, -50], aux: 0.5, pa: -80 },
  fcxTickW: { hip: [0, -84], ln: 0, hd: -4, hF: [28, -26], hB: [-20, 26], fF: [18, -20], fB: [-14, 0], aux: 0.5, pa: -80 },
  fcxTacW: { hip: [0, -90], ln: -6, hd: -8, hF: [30, -40], hB: [-30, -20], fF: [40, -64], fB: [-12, 0], aux: 0.5, pa: -90 },
  fcxTac: { hip: [16, -70], ln: 16, hd: 4, hF: [44, -10], hB: [-40, -8], fF: [62, 0], fB: [-22, 0], aux: 0.5, pa: -30, glow: 1 },
  // carta na manga: a carta sai da luva e cresce, de baixo para cima
  fcxSleeveCutW: { hip: [-2, -60], ln: 24, hd: -10, hF: [36, 40], hB: [-26, 16], fF: [36, 0], fB: [-30, 0], aux: 0.3, pa: 80 },
  fcxSleeveCut: { hip: [12, -96], ln: -14, hd: -20, hF: [40, -56], hB: [-30, 6], fF: [36, 0], fB: [-18, -14], aux: 1, pa: -80, glow: 1 },
  // ficha que gira: a perna de trás bate de leve e mantém o giro; o chute final de lado
  fcxSpinTap: { hip: [-4, -78], ln: 4, hd: -4, hF: [26, -20], hB: [-30, 10], fF: [70, -12], fB: [-20, 0], aux: 0.4, pa: -60 },
  // lance alto: o dado jogado para cima e os chutes no ar
  fcxDieToss: { hip: [0, -90], ln: -10, hd: -20, hF: [24, -56], hB: [-30, 4], fF: [30, -40], fB: [-12, -20], aux: 0 },
  fcxBetKick: { hip: [0, -86], ln: -36, hd: 10, hF: [10, -20], hB: [-40, -4], fF: [92, 26], fB: [-18, -36], glow: 1, aux: 0.4, pa: -60 },
}));

Object.assign(MOVES.hex, {
  // ================= leve → =================
  LF2: {
    name: 'Segunda Carta', s: 6, a: 3, r: 15,
    anim: [[0, 'fcxDealStep'], [2, { p: 'fcxDealStepW', hB: [26, -30], gh: 0.3 }, 'o'], [6, { p: 'fcxDeal2', gh: 0.8 }, 'snap'], [9, { p: 'fcxDeal2', gh: 0.3 }], [16, { p: 'fcxDealStepEnd', gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 620], [7, 240], [10, 0]],
    hits: [{ f: 6, n: 3, seg: FCX_BACKHAND, pad: 20, dmg: 30, stun: 21, bstun: 11, kb: [200, 0], stop: 4, h: 'mid', fx: 'fcxSlap', sfx: 'fcxFlick' }],
    ev: [[2, 'fcxHeelFx'], [6, 'fcxGloveFx']],
  },
  // sequência real: avança dando 10, valete, dama, rei e ás numa linha; o ás é a lâmina grande e leva à parede
  LCF: {
    name: 'Sequência Real', s: 3, a: 25, r: 24, multi: true,
    anim: [
      [0, 'fcxDeal2'], [1, { p: 'fcxDealStepW', gh: 0.3 }, 'o'], [3, { p: 'fcxDealA', gh: 0.6 }, 'snap'], [6, 'fcxDealStepW', 'o'], [8, { p: 'fcxDealB', gh: 0.6 }, 'snap'],
      [11, 'fcxDealStepW', 'o'], [13, { p: 'fcxDealA', gh: 0.6 }, 'snap'], [16, 'fcxDealStepW', 'o'], [18, { p: 'fcxDealB', gh: 0.6 }, 'snap'],
      [21, { p: 'fcxLungeW', gh: 0.4 }, 'o'], [25, { p: 'fcxAceBig', gh: 1 }, 'snap'], [31, { p: 'fcxAceBig', gh: 0.4 }], [40, { p: 'fcxLungeEnd', gh: 0 }, 'o'], [52, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: FCX_CARD, pad: 22, dmg: 18, stun: 28, bstun: 10, kb: [40, 0], stop: 3, h: 'mid', fx: 'fcxCut', sfx: 'fcxFlick' },
      { f: 8, n: 2, box: [10, -170, 150, 170], dmg: 18, stun: 26, bstun: 9, kb: [0, 0], stop: 3, h: 'mid', fx: 'fcxDealt', sfx: 'fcxFlick' },
      { f: 13, n: 2, box: [10, -170, 150, 170], dmg: 18, stun: 26, bstun: 9, kb: [0, 0], stop: 3, h: 'mid', fx: 'fcxDealt', sfx: 'fcxFlick' },
      { f: 18, n: 2, box: [10, -170, 150, 170], dmg: 18, stun: 28, bstun: 9, kb: [0, 0], stop: 3, h: 'mid', fx: 'fcxDealt', sfx: 'fcxFlick' },
      { f: 25, n: 4, box: [0, -190, 220, 190], dmg: 56, stun: 36, bstun: 16, kb: [980, -300], akb: [980, -320], wb: true, stop: 10, h: 'mid', fx: 'fcxAce', sfx: 'fcxXBlast', big: 2 },
    ],
    noPush: [4, 26],
    ev: [[3, 'fcxRoyal'], [8, 'fcxRoyal'], [13, 'fcxRoyal'], [18, 'fcxRoyal'], [25, 'fcxAceBlade']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 90, 560);
      if (!fcxCanHold(F, O)) return;
      if (f >= 4 && f <= 22) { fcxShove(F, O, 4.2); fcxPin(M, F, O, f, 4, 22, 'hitMid'); chaseTo(F, O, 96, 420); }
    },
    cancel: ['X'], cw: [28, 46],
  },

  // ================= leve ↓ =================
  LD2: {
    name: 'Ficha Rasteira', s: 6, a: 3, r: 15,
    anim: [[0, 'fcxAnkle'], [3, { p: 'fcxAnkleW', gh: 0.3 }, 'o'], [6, { p: 'fcxAnkle2', gh: 0.8 }, 'snap'], [9, 'fcxAnkle2'], [16, { p: 'fcxAnkleW', gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 300], [7, 0]],
    hits: [{ f: 6, n: 3, seg: FCX_BACKHAND, pad: 22, dmg: 28, stun: 21, bstun: 11, kb: [140, 0], stop: 4, h: 'low', fx: 'fcxChip', sfx: 'fcxChip' }],
    ev: [[6, 'fcxAnkleChip']],
  },
  // puxar o pano: as cartas deslizam sob os pés dele como toalha; ela puxa, ele gira de cabeça para baixo e cai
  LCD: {
    name: 'Puxar o Pano', s: 3, a: 31, r: 22, multi: true,
    anim: [
      [0, 'fcxAnkle2'], [1, { p: 'fcxAnkleW', gh: 0.3 }, 'o'], [3, { p: 'fcxAnkle', gh: 0.8 }, 'snap'], [6, { p: 'fcxClothGrab', gh: 0.5 }, 'o'], [9, { p: 'fcxClothGrab', gh: 0.8, hF: [64, 46] }, 'snap'],
      [13, { p: 'fcxClothGrab', gh: 0.3 }], [16, { p: 'fcxClothPull', gh: 1 }, 'snap'], [22, { p: 'fcxClothPull', gh: 0.4 }], [26, { p: 'fcxHammerW', gh: 0.6, aux: 1, pa: -100 }, 'o'],
      [31, { p: 'fcxSlamCard', gh: 1 }, 'snap'], [37, 'fcxSlamCard'], [44, { p: 'fcxLand', gh: 0 }, 'o'], [56, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 4, box: [0, -80, 200, 80], dmg: 20, stun: 28, bstun: 10, kb: [0, 0], stop: 4, h: 'low', fx: 'fcxCards', sfx: 'fcxRiffle' },
      { f: 9, n: 3, box: [0, -80, 200, 80], dmg: 22, stun: 28, bstun: 10, kb: [0, 0], stop: 4, h: 'low', fx: 'fcxCards', sfx: 'fcxRiffle' },
      { f: 16, n: 3, box: [-60, -260, 260, 260], dmg: 24, stun: 32, bstun: 10, kb: [0, -620], akb: [0, -620], stop: 5, h: 'mid', fx: 'fcxCards', sfx: 'fcxRake' },
      { f: 31, n: 4, box: [-80, -340, 260, 340], dmg: 52, stun: 36, bstun: 16, kb: [100, 950], akb: [120, 1100], gb: true, stop: 10, h: 'high', fx: 'fcxBurst', sfx: 'fcxDeck', big: 2 },
    ],
    noPush: [2, 30],
    ev: [[3, 'fcxTablecloth'], [16, 'fcxClothYank'], [31, 'fcxSlamFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 100, 560);
      if (!fcxCanHold(F, O)) return;
      if (f >= 3 && f <= 12) chaseTo(F, O, 110, 300);
      if (f >= 4 && f <= 15) fcxPin(M, F, O, f, 4, 15, 'hitLow');
      // o pano sai e ele gira de cabeça para baixo no ar, à frente dela; depois cai na batida da carta
      if (f >= 17 && f <= 30) fcxHoldAt(O, F.x + F.face * 112, lerp(-40, -210, Ease.o(Math.min(1, (f - 16) / 7))), 0.5, 'fcxFlipped');
      if (f >= 13 && f <= 22) F.vx = -F.face * 90;
      if (f > 22 && f <= 30) F.vx = 0;
    },
    cancel: ['X'], cw: [35, 52],
  },

  // ================= leve ↑ =================
  LU2: {
    name: 'Carta ao Alto', s: 7, a: 4, r: 19, landEnds: true, landLag: 6,
    anim: [[0, 'fcxUpCutTop'], [2, { p: 'fcxCrouch', gh: 0.2 }, 'o'], [4, { p: 'fcxTuck', gh: 0.6 }, 'o'], [7, { p: 'fcxUp2', gh: 0.8 }, 'snap'], [11, { p: 'fcxUp2', gh: 0.3 }], [20, { p: 'fcxFall', gh: 0 }, 'sine'], [30, 'fcxFall']],
    script(M, F, O, f) {
      if (f === 3) { leapAfter(F, O, FCX_UP_VY, 440); F.fcxUpCut = 0; }
      if (f >= 3 && f <= 10) chaseTo(F, O, 70, 520);
      if (f >= 3 && f <= 10 && !(F.hitMask & 1)) fcxLeapCeil(F, O);
      fcxLeapResume(F, f);
    },
    hits: [{ f: 7, n: 4, seg: FCX_CARD, pad: 22, dmg: 30, stun: 26, bstun: 12, kb: [60, -760], akb: [50, -780], stop: 4, h: 'mid', fx: 'fcxCut', sfx: 'fcxFlick' }],
    ev: [[3, 'fcxHeelFx'], [7, 'fcxFlipArc']],
  },
  // castelo de cartas: o castelo cresce sob ele andar por andar; ela sobe pela lateral e corta de cima; o castelo desaba
  LCU: {
    name: 'Castelo de Cartas', s: 3, a: 31, r: 24, multi: true, landEnds: true, landLag: 10,
    anim: [
      [0, 'fcxUp2'], [1, { p: 'fcxUpCutW', gh: 0.3 }, 'o'], [3, { p: 'fcxUpCut', gh: 0.8 }, 'snap'], [6, { p: 'fcxBuild', gh: 0.5 }, 'o'], [9, { p: 'fcxBuild', hF: [48, -44], gh: 0.8 }, 'snap'],
      [12, 'fcxBuild', 'o'], [15, { p: 'fcxBuild', hF: [48, -54], gh: 0.8 }, 'snap'], [18, { p: 'fcxClimb', gh: 0.6 }, 'o'], [22, { p: 'fcxClimb', hF: [50, -20], gh: 0.9, glow: 0.8 }, 'snap'],
      [26, { p: 'fcxAirCardW', gh: 0.6 }, 'o'], [31, { p: 'fcxTopCut', gh: 1 }, 'snap'], [37, { p: 'fcxTopCut', gh: 0.4 }], [44, { p: 'fcxFall', gh: 0 }, 'sine'], [58, 'fcxFall'],
    ],
    hits: [
      { f: 3, n: 3, seg: FCX_CARD, pad: 26, dmg: 18, stun: 30, kb: [20, -300], akb: [20, -300], stop: 3, h: 'mid', fx: 'fcxCut', sfx: 'fcxFlick' },
      { f: 9, n: 3, box: [40, -320, 170, 320], dmg: 18, stun: 30, kb: [0, 0], akb: [0, -10], stop: 3, h: 'mid', fx: 'fcxCards', sfx: 'fcxRiffle' },
      { f: 15, n: 3, box: [40, -380, 170, 380], dmg: 18, stun: 30, kb: [0, 0], akb: [0, -10], stop: 3, h: 'mid', fx: 'fcxCards', sfx: 'fcxRiffle' },
      { f: 22, n: 3, box: [-20, -200, 200, 280], dmg: 20, stun: 32, kb: [0, 0], akb: [0, -10], stop: 4, h: 'mid', fx: 'fcxCut', sfx: 'fcxFlick' },
      { f: 31, n: 4, box: [-60, -200, 260, 360], dmg: 56, stun: 36, kb: [120, 950], akb: [120, 1100], gb: true, stop: 10, h: 'high', fx: 'fcxBurst', sfx: 'fcxXBlast', big: 2 },
    ],
    noPush: [2, 34],
    ev: [[3, 'fcxFlipArc'], [6, 'fcxCastle'], [22, 'fcxCardArc'], [31, 'fcxCastleFall']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 96, 520);
      if (!fcxCanHold(F, O)) return;
      // o castelo ergue o rival andar por andar (degraus, não rampa)
      if (f >= 4 && f <= 30) {
        if (f === 4) { F.fcxCxO = O.x; F.fcxCyO = Math.min(O.y, -40); }
        const floor = Math.min(3, Math.floor((f - 4) / 6) + 1), y = F.fcxCyO - floor * 70;
        fcxHoldAt(O, F.fcxCxO, y, 0.45, 'airHit');
      }
      // ela sobe pela lateral do castelo
      if (f >= 16 && f <= 27) { const u = Ease.io((f - 15) / 12); fcxGoTo(F, lerp(F.x, O.x - F.face * 100, 0.3), lerp(0, O.y - 40, u)); }
      if (f >= 28 && f <= 30) fcxGoTo(F, O.x - F.face * 70, O.y - 70);
    },
    cancel: ['X'], cw: [35, 54],
  },

  // ================= leve ← =================
  LB2: {
    name: 'Volta do Maço', s: 8, a: 4, r: 18,
    anim: [[0, 'fcxBackSlide'], [3, { p: 'fcxBackW', turn: 0.4 }, 'i2'], [8, { p: 'fcxDeckSwing', turn: 1, gh: 0.7 }, 'snap'], [12, { p: 'fcxDeckSwing', turn: 1.1, gh: 0.3 }], [20, { p: 'ready', turn: 2, gh: 0 }, 'o'], [30, { p: 'ready', turn: 2 }]],
    vel: [[0, 0], [3, 600], [8, 120], [10, 0]],
    hits: [{ f: 8, n: 4, seg: [FCX_HAND, FCX_BACKHAND], pad: 26, dmg: 32, stun: 24, bstun: 15, kb: [0, 0], pullTo: 92, stop: 5, h: 'mid', fx: 'fcxDeckHit', sfx: 'fcxDeck' }],
    ev: [[3, 'fcxRiffleFx']],
  },
  // a carta escolhida: mostra a carta, ele olha; some na manga e sai do chão sob o pé dele — alçapão
  LCB: {
    name: 'A Carta Escolhida', s: 3, a: 31, r: 22, multi: true,
    anim: [
      [0, 'fcxDeckSwing'], [1, { p: 'fcxSleeve', gh: 0.2 }, 'o'], [3, { p: 'fcxShow', gh: 0.6 }, 'snap'], [8, { p: 'fcxShow', hd: -10 }, 'sine'], [11, { p: 'fcxSleeve', gh: 0.4 }, 'o'],
      [14, { p: 'fcxSleeve', hF: [6, -14], glow: 0.6 }, 'sine'], [16, { p: 'fcxFromFloor', gh: 0.8 }, 'snap'], [20, 'fcxFromFloor'], [22, { p: 'fcxTrapdoor', gh: 0.8 }, 'snap'],
      [26, { p: 'fcxTrapdoor', gh: 0.3 }], [29, { p: 'fcxTableW', gh: 0.4 }, 'o'], [31, { p: 'fcxTable', gh: 1, glow: 1 }, 'snap'], [38, 'fcxTable'], [50, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: FCX_CARD, pad: 26, dmg: 14, stun: 30, bstun: 10, kb: [0, 0], stop: 3, h: 'mid', fx: 'fcxDealt', sfx: 'fcxFlick' },
      { f: 16, n: 3, box: [60, -110, 160, 110], dmg: 20, stun: 32, bstun: 10, kb: [0, -520], akb: [0, -520], stop: 4, h: 'low', fx: 'fcxCut', sfx: 'fcxFlick' },
      { f: 22, n: 3, box: [40, -260, 200, 260], dmg: 30, stun: 32, bstun: 10, kb: [0, 0], akb: [0, -10], stop: 5, h: 'mid', fx: 'fcxCards', sfx: 'fcxRiffle' },
      { f: 31, n: 4, box: [20, -260, 220, 260], dmg: 60, stun: 36, bstun: 16, kb: [0, -300], akb: [0, 600], kd: true, pullTo: 96, stop: 10, h: 'high', fx: 'fcxBurst', sfx: 'fcxDeck', big: 2 },
    ],
    noPush: [2, 30],
    ev: [[3, 'fcxShowCard'], [11, 'fcxVanish'], [16, 'fcxTrapCard'], [22, 'fcxTrapOpen'], [31, 'fcxSlamFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 104, 560);
      if (!fcxCanHold(F, O)) return;
      if (f >= 4 && f <= 15) fcxPin(M, F, O, f, 4, 15, 'hitHigh');
      if (f >= 4 && f <= 15) chaseTo(F, O, 112, 200);
      // o alçapão: a carta o ergue, ele gira no ar sobre a abertura e cai na batida
      if (f >= 17 && f <= 30) fcxHoldAt(O, F.x + F.face * 120, lerp(-70, -150, Ease.o(Math.min(1, (f - 16) / 6))) + (f >= 23 ? (f - 22) * 10 : 0), 0.45, 'airHit');
    },
    cancel: ['X'], cw: [35, 50],
  },

  // ================= chute parado =================
  K2: {
    name: 'Salto Duplo', s: 6, a: 4, r: 15,
    anim: [[0, 'fcxStab'], [2, { p: 'fcxStabW', fB: [-12, -40], fF: [24, 0], gh: 0.3 }, 'o'], [6, { p: 'fcxHeel2', gh: 0.7 }, 'snap'], [10, { p: 'fcxHeel2', gh: 0.3 }], [16, { p: 'fcxStabEnd', gh: 0 }, 'o'], [25, 'ready', 'sine']],
    vel: [[0, 0], [2, 380], [7, 80], [9, 0]],
    hits: [{ f: 6, n: 4, seg: [FCX_HEEL, ['hip', 'kB']], pad: 22, dmg: 40, stun: 22, bstun: 13, kb: [300, 0], stop: 5, h: 'mid', fx: 'fcxHeel', sfx: 'fcxHeel' }],
    ev: [[6, 'fcxHeelArc']],
  },
  // dança do salto: cinco chutes no ritmo da bola da roleta (tique, tique, tique-tique, TAC); o TAC pisa o pé dele
  KC: {
    name: 'Dança do Salto', s: 3, a: 27, r: 22, multi: true,
    anim: [
      [0, 'fcxHeel2'], [1, { p: 'fcxTickW', gh: 0.2 }, 'o'], [3, { p: 'fcxTickA', gh: 0.6 }, 'snap'], [6, 'fcxTickW', 'o'], [9, { p: 'fcxTickB', gh: 0.6 }, 'snap'], [12, 'fcxTickW', 'o'],
      [15, { p: 'fcxTickA', gh: 0.6 }, 'snap'], [16, 'fcxTickW', 'o'], [18, { p: 'fcxTickB', gh: 0.6 }, 'snap'], [21, { p: 'fcxTacW', gh: 0.4 }, 'o'], [24, { p: 'fcxTacW', fF: [44, -70] }, 'sine'],
      [26, { p: 'fcxTac', gh: 1 }, 'snap'], [32, { p: 'fcxTac', gh: 0.4 }], [40, { p: 'fcxReady', gh: 0 }, 'o'], [52, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 2, seg: FCX_LEG_HIP, pad: 24, dmg: 20, stun: 28, bstun: 10, kb: [30, 0], stop: 3, h: 'mid', fx: 'fcxHeel', sfx: 'fcxHeel' },
      { f: 9, n: 2, seg: [FCX_HEEL, ['hip', 'kB']], pad: 24, dmg: 20, stun: 28, bstun: 10, kb: [30, 0], stop: 3, h: 'mid', fx: 'fcxHeel', sfx: 'fcxHeel' },
      { f: 15, n: 1, box: [20, -170, 150, 170], dmg: 18, stun: 28, bstun: 9, kb: [0, 0], stop: 2, h: 'mid', fx: 'fcxHeel', sfx: 'fcxHeel' },
      { f: 18, n: 2, box: [20, -170, 150, 170], dmg: 18, stun: 28, bstun: 9, kb: [0, 0], stop: 2, h: 'mid', fx: 'fcxHeel', sfx: 'fcxHeel' },
      { f: 26, n: 4, box: [10, -120, 170, 120], dmg: 64, stun: 40, bstun: 16, kb: [120, 0], akb: [200, -400], stop: 10, h: 'mid', fx: 'fcxTac', sfx: 'fcxXClick', big: 2, onHit: fcxDizzy },
    ],
    noPush: [4, 28],
    ev: [[3, 'fcxTickFx'], [9, 'fcxTickFx'], [15, 'fcxTickFx'], [18, 'fcxTickFx'], [26, 'fcxTacFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 90, 560);
      if (!fcxCanHold(F, O)) return;
      fcxPin(M, F, O, f, 4, 25, 'hitMid');
      if (f >= 4 && f <= 24) chaseTo(F, O, 94, 260);
    },
    cancel: ['X'], cw: [29, 46],
  },

  // ================= chute → =================
  KF2: {
    name: 'Passo de Tango', s: 6, a: 4, r: 16,
    anim: [[0, 'fcxSide'], [2, { p: 'fcxSideW', gh: 0.3 }, 'o'], [6, { p: 'fcxTango', gh: 0.8 }, 'snap'], [10, { p: 'fcxTango', gh: 0.3 }], [17, { p: 'fcxSideEnd', gh: 0 }, 'o'], [26, 'ready', 'sine']],
    vel: [[0, 0], [2, 640], [7, 200], [10, 0]],
    hits: [{ f: 6, n: 4, seg: FCX_LEG_HIP, pad: 22, dmg: 40, stun: 23, bstun: 13, kb: [380, 0], stop: 5, h: 'mid', fx: 'fcxHeel', sfx: 'fcxHeel' }],
    ev: [[2, 'fcxHeelFx'], [6, 'fcxHeelArc']],
  },
  // carta na manga: três coices avançando; no quarto a carta sai da luva, cresce e corta de baixo para cima
  KCF: {
    name: 'Carta na Manga', s: 3, a: 27, r: 24, multi: true,
    anim: [
      [0, 'fcxTango'], [1, { p: 'fcxSideW', gh: 0.3 }, 'o'], [3, { p: 'fcxSide', gh: 0.7 }, 'snap'], [6, { p: 'fcxSideW', gh: 0.3 }, 'o'], [9, { p: 'fcxSide', gh: 0.7 }, 'snap'],
      [12, { p: 'fcxSideW', gh: 0.3 }, 'o'], [15, { p: 'fcxSide', gh: 0.7 }, 'snap'], [18, { p: 'fcxSleeveCutW', gh: 0.4 }, 'o'], [22, { p: 'fcxSleeveCutW', glow: 0.8 }, 'sine'],
      [24, { p: 'fcxSleeveCut', gh: 1 }, 'snap'], [30, { p: 'fcxSleeveCut', gh: 0.4 }], [40, { p: 'fcxFall', gh: 0 }, 'o'], [54, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: FCX_LEG_HIP, pad: 24, dmg: 22, stun: 28, bstun: 10, kb: [40, 0], stop: 3, h: 'mid', fx: 'fcxHeel', sfx: 'fcxHeel' },
      { f: 9, n: 3, box: [10, -150, 170, 150], dmg: 22, stun: 28, bstun: 10, kb: [0, 0], stop: 3, h: 'mid', fx: 'fcxHeel', sfx: 'fcxHeel' },
      { f: 15, n: 3, box: [10, -150, 170, 150], dmg: 24, stun: 30, bstun: 10, kb: [0, 0], stop: 3, h: 'mid', fx: 'fcxHeel', sfx: 'fcxHeel' },
      { f: 24, n: 4, box: [10, -260, 170, 260], dmg: 68, stun: 40, bstun: 16, kb: [80, -1250], akb: [80, -1250], stop: 10, h: 'mid', fx: 'fcxBigCard', sfx: 'fcxXBlast', big: 2 },
    ],
    noPush: [4, 24],
    ev: [[3, 'fcxHeelArc'], [9, 'fcxHeelArc'], [15, 'fcxHeelArc'], [18, 'fcxSleeveFx'], [24, 'fcxBigCardFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 96, 560);
      if (!fcxCanHold(F, O)) return;
      if (f >= 4 && f <= 21) { fcxShove(F, O, 3.6); fcxPin(M, F, O, f, 4, 21, 'hitMid'); chaseTo(F, O, 100, 420); }
      if (f >= 22) F.vx = 0;
    },
    cancel: ['X'], cw: [28, 48],
  },

  // ================= chute ↓ =================
  KD2: {
    // a barra da saia pega o tornozelo e o desequilibra NO CHÃO (sem lançar): a Ficha que Gira começa com ele de pé
    name: 'Pega da Saia', s: 5, a: 4, r: 17,
    anim: [[0, 'fcxSweep'], [2, { p: 'fcxSweepW', gh: 0.2 }, 'o'], [5, { p: 'fcxScoop', gh: 0.8 }, 'snap'], [9, { p: 'fcxScoop', gh: 0.3 }], [16, { p: 'fcxSweepW', gh: 0 }, 'o'], [26, 'ready', 'sine']],
    vel: [[0, 0], [2, 340], [6, 60], [8, 0]],
    hits: [{ f: 5, n: 4, seg: FCX_LEG, pad: 24, dmg: 38, stun: 28, bstun: 12, kb: [80, 0], akb: [70, -440], stop: 5, h: 'low', fx: 'fcxHeel', sfx: 'fcxWheel' }],
    ev: [[5, 'fcxSkirtSweep']],
  },
  // ficha que gira: a rasteira o põe a rodar de pé como ficha, cada vez mais deitado; o chute na hora em que tomba
  KCD: {
    name: 'Ficha que Gira', s: 3, a: 27, r: 24, multi: true,
    anim: [
      [0, 'fcxScoop'], [1, { p: 'fcxSweepW', gh: 0.3 }, 'o'], [3, { p: 'fcxSweep', gh: 0.8 }, 'snap'], [7, { p: 'fcxSweepW', gh: 0.2 }, 'o'], [10, { p: 'fcxSpinTap', gh: 0.6 }, 'snap'],
      [13, { p: 'fcxReady', gh: 0.2 }, 'o'], [17, { p: 'fcxSpinTap', gh: 0.6 }, 'snap'], [20, { p: 'fcxSideW', gh: 0.3 }, 'o'], [24, { p: 'fcxSideW', glow: 0.8 }, 'sine'],
      [26, { p: 'fcxSide', gh: 1, glow: 1 }, 'snap'], [32, { p: 'fcxSide', gh: 0.4 }], [40, { p: 'fcxSideEnd', gh: 0 }, 'o'], [54, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: FCX_LEG, pad: 26, dmg: 24, stun: 30, bstun: 10, kb: [0, 0], stop: 4, h: 'low', fx: 'fcxHeel', sfx: 'fcxWheel' },
      { f: 10, n: 2, box: [20, -150, 160, 150], dmg: 22, stun: 30, bstun: 10, kb: [0, 0], stop: 3, h: 'mid', fx: 'fcxChip', sfx: 'fcxChip', onHit: fcxSpinKeep },
      { f: 17, n: 2, box: [20, -150, 160, 150], dmg: 22, stun: 30, bstun: 10, kb: [0, 0], stop: 3, h: 'mid', fx: 'fcxChip', sfx: 'fcxChip', onHit: fcxSpinKeep },
      { f: 26, n: 4, box: [10, -160, 190, 160], dmg: 64, stun: 36, bstun: 16, kb: [1050, -200], akb: [1050, -220], kd: true, stop: 10, h: 'mid', fx: 'fcxChipBig', sfx: 'fcxXBlast', big: 2 },
    ],
    noPush: [4, 26],
    ev: [[3, 'fcxSkirtSweep'], [4, 'fcxSpinStart'], [10, 'fcxChipSpin'], [12, 'fcxSpinStart'], [17, 'fcxChipSpin'], [19, 'fcxSpinStart'], [26, 'fcxHeelArc']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 92, 600);
      // se algo o tirou do chão antes, a rasteira o puxa de volta para a altura do tornozelo antes de varrer
      if (f <= 3 && !(F.hitMask & 1) && FCX_HELD_ST.has(O.st) && O.hp > 0 && Math.abs(O.x - F.x) < 240) {
        O.y = O.y < -6 ? lerp(O.y, 0, 0.6) : 0; O.vy = 0; O.vx = 0;
        if (O.y === 0 && O.st === 'juggle') { setState(O, 'hitstun'); O.stunT = 14; playAnim(O, 'hitLow'); }
      }
      if (!fcxCanHold(F, O)) return;
      // o rival roda de pé no chão, cada vez mais deitado (a pose é do elenco inteiro: fcxSpun); ela fica a 112 dele
      fcxSpinPin(M, F, O, f, 4, 25);
      if (f >= 4 && f <= 24) chaseTo(F, O, 112, 240);
    },
    cancel: ['X'], cw: [29, 50],
  },

  // ================= chute ↑ =================
  KU2: {
    name: 'Valete Sobe', s: 6, a: 4, r: 18, landEnds: true, landLag: 8,
    anim: [[0, 'fcxKneeTop'], [2, { p: 'fcxTuck', gh: 0.3 }, 'o'], [6, { p: 'fcxAirUp', gh: 0.8 }, 'snap'], [10, { p: 'fcxAirUp', gh: 0.3 }], [18, { p: 'fcxFall', gh: 0 }, 'o'], [28, 'fcxFall']],
    script(M, F, O, f) { if (f === 2) leapAfter(F, O, -1150, 260); },
    hits: [{ f: 6, n: 4, seg: FCX_LEG, pad: 24, dmg: 38, stun: 30, kb: [60, -760], akb: [60, -820], stop: 5, h: 'mid', fx: 'fcxHeel', sfx: 'fcxHeel' }],
    ev: [[2, 'fcxHeelFx'], [6, 'fcxHeelArc']],
  },
  // lance alto: o joelho lança; o dado de luz sobe, dois chutes nele no ar e a aposta: o rival vai na diagonal
  KCU: {
    name: 'Lance Alto', s: 3, a: 31, r: 24, multi: true, landEnds: true, landLag: 10,
    anim: [
      [0, 'fcxAirUp'], [1, { p: 'fcxTuck', gh: 0.3 }, 'o'], [3, { p: 'fcxKneeUp', gh: 0.8 }, 'snap'], [6, { p: 'fcxDieToss', gh: 0.4 }, 'o'], [10, { p: 'fcxAirUp', gh: 0.9 }, 'snap'],
      [13, { p: 'fcxTuck', gh: 0.4 }, 'o'], [16, { p: 'fcxAirUp', gh: 0.9, fF: [70, -70] }, 'snap'], [19, { p: 'fcxTuck', gh: 0.4 }, 'o'], [22, { p: 'fcxAirHeel', gh: 0.9 }, 'snap'],
      [25, { p: 'fcxAirHeelW', gh: 0.5 }, 'o'], [30, { p: 'fcxBetKick', gh: 1 }, 'snap'], [36, { p: 'fcxBetKick', gh: 0.4 }], [44, { p: 'fcxFall', gh: 0 }, 'sine'], [58, 'fcxFall'],
    ],
    hits: [
      { f: 3, n: 3, seg: FCX_LEG_HIP, pad: 30, dmg: 26, stun: 30, kb: [20, -300], akb: [20, -300], stop: 4, h: 'mid', fx: 'fcxHeel', sfx: 'fcxHeel' },
      { f: 10, n: 2, box: [-20, -240, 210, 300], dmg: 18, stun: 30, kb: [0, 0], akb: [0, -10], stop: 3, h: 'mid', fx: 'fcxDieHit', sfx: 'fcxBounce' },
      { f: 16, n: 2, box: [-20, -240, 210, 300], dmg: 18, stun: 30, kb: [0, 0], akb: [0, -10], stop: 3, h: 'mid', fx: 'fcxDieHit', sfx: 'fcxBounce' },
      { f: 22, n: 2, box: [-20, -240, 210, 300], dmg: 20, stun: 32, kb: [0, 0], akb: [0, -10], stop: 4, h: 'mid', fx: 'fcxHeel', sfx: 'fcxHeel' },
      { f: 30, n: 4, box: [-20, -220, 240, 320], dmg: 64, stun: 36, kb: [1050, -420], akb: [1050, -420], wb: true, stop: 10, h: 'mid', fx: 'fcxBet', sfx: 'fcxXBlast', big: 2 },
    ],
    noPush: [2, 34],
    ev: [[3, 'fcxHeelArc'], [6, 'fcxDieUp'], [10, 'fcxDieKick'], [16, 'fcxDieKick'], [22, 'fcxHeelArc'], [30, 'fcxBetFx']],
    script(M, F, O, f) {
      if (!fcxCanHold(F, O)) return;
      if (fcxCarryFresh(F, f, 4, 22)) F.fcxTopY = Math.min(F.y - 260, -300);
      fcxCarry(F, O, f, 4, 22, F.fcxTopY || -300, 96, -30);
      if (f >= 23 && f <= 29) { fcxGoTo(F, F.x, (F.fcxTopY || -300) - 20); fcxHoldAt(O, F.x + F.face * 96, F.y - 10, 0.4, 'airHit'); }
    },
    cancel: ['X'], cw: [35, 54],
  },

  // ================= chute ← =================
  KB2: {
    name: 'Meia-Volta', s: 8, a: 4, r: 18,
    anim: [[0, { p: 'ready', turn: 2 }], [3, { p: 'fcxSpinW', turn: 2.5 }, 'i2'], [8, { p: 'fcxHalfTurn', turn: 3, gh: 0.7 }, 'snap'], [12, { p: 'fcxHalfTurn', turn: 3.1, gh: 0.3 }], [20, { p: 'ready', turn: 4, gh: 0 }, 'o'], [30, { p: 'ready', turn: 4 }]],
    vel: [[0, 0], [3, 620], [8, 120], [10, 0]],
    hits: [{ f: 8, n: 4, seg: [FCX_LEG, FCX_HEEL], pad: 26, dmg: 36, stun: 24, bstun: 15, kb: [0, 0], pullTo: 88, stop: 5, h: 'mid', fx: 'fcxHeel', sfx: 'fcxHeel' }],
    ev: [[3, 'fcxSkirtSweep'], [8, 'fcxHeelArc']],
  },
  // roda viva: a saia abre em disco e o pega como a bola na borda; ele dá a volta inteira nela e sai do outro lado
  KCB: {
    name: 'Roda Viva', s: 3, a: 33, r: 24, multi: true,
    anim: [
      [0, { p: 'ready', turn: 0 }], [1, { p: 'fcxSpinW', gh: 0.2 }, 'o'], [3, { p: 'fcxSpin', turn: 1, gh: 0.8 }, 'snap'], [6, { p: 'fcxWheel', turn: 1.5, gh: 0.6 }, 'o'],
      [10, { p: 'fcxWheel', turn: 2, gh: 0.9 }, 'l'], [17, { p: 'fcxWheel', turn: 3, gh: 0.9 }, 'l'], [24, { p: 'fcxWheel', turn: 4, gh: 0.9 }, 'l'], [28, { p: 'fcxWheel', turn: 4.5, glow: 1 }, 'l'],
      [30, { p: 'fcxSpinW', turn: 4.6, gh: 0.4 }, 'o'], [33, { p: 'fcxSide', turn: 6, gh: 1, glow: 1 }, 'snap'], [38, { p: 'fcxSide', turn: 6 }], [46, { p: 'ready', turn: 6, gh: 0 }, 'o'], [60, { p: 'ready', turn: 6 }, 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: [FCX_HEEL, ['hip', 'kB']], pad: 26, dmg: 22, stun: 32, bstun: 12, kb: [0, 0], stop: 4, h: 'mid', fx: 'fcxHeel', sfx: 'fcxWheel' },
      { f: 10, n: 2, box: [-180, -200, 360, 200], dmg: 20, stun: 34, bstun: 10, kb: [0, 0], akb: [0, -10], stop: 3, h: 'mid', fx: 'fcxWheelHit', sfx: 'fcxChip' },
      { f: 17, n: 2, box: [-180, -200, 360, 200], dmg: 20, stun: 34, bstun: 10, kb: [0, 0], akb: [0, -10], stop: 3, h: 'mid', fx: 'fcxWheelHit', sfx: 'fcxChip' },
      { f: 24, n: 2, box: [-180, -200, 360, 200], dmg: 20, stun: 34, bstun: 10, kb: [0, 0], akb: [0, -10], stop: 3, h: 'mid', fx: 'fcxWheelHit', sfx: 'fcxChip' },
      { f: 33, n: 4, box: [-10, -200, 220, 200], dmg: 56, stun: 36, bstun: 16, kb: [1000, -300], akb: [1000, -320], wb: true, stop: 10, h: 'mid', fx: 'fcxGold', sfx: 'fcxXBlast', big: 2 },
    ],
    noPush: [4, 32],
    ev: [[3, 'fcxSkirtSweep'], [6, 'fcxWheelFx'], [10, 'fcxWheelSpin'], [17, 'fcxWheelSpin'], [24, 'fcxWheelSpin'], [33, 'fcxHeelArc']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 96, 560);
      if (!fcxCanHold(F, O)) return;
      if (f >= 4 && f <= 6) fcxPin(M, F, O, f, 4, 6, 'hitMid');
      // a volta inteira e meia: ele corre a borda do disco em volta dela (frente, atrás, frente) e sai do outro lado
      if (f === 7) {
        const lim = fcxLim(), R = 116;
        F.fcxCx = clamp(F.x, -lim + R + 10, lim - R - 10); F.fcxCs = sgn(O.x - F.x) || F.face;
      }
      if (f >= 7 && f <= 30 && F.fcxCs) {
        const u = Ease.io((f - 6) / 24), a = Math.PI * 3 * u;
        fcxGoTo(F, F.fcxCx, 0); F.noPush = 1;
        fcxHoldAt(O, F.fcxCx + F.fcxCs * Math.cos(a) * 116, -60 - Math.sin(a) * 40, 0.7, 'fcxBall');
      }
      if (f >= 31 && f <= 33) { fcxFaceO(F, O); fcxHoldAt(O, F.x + F.face * 110, -50, 0.5, 'airHit'); }
    },
    cancel: ['X'], cw: [37, 58],
  },
});

// ---------- cadastro ----------
// o kit inteiro está pronto: só agora a Feiticeira entra no elenco compilado (buildRoster)
CHAR_DEFS.hex = FCX_DEF;
