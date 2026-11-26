// Feiticeira do Caos — especiais, ↓ e ← pesados, aéreos com especial, o supremo e a IA. Os especiais NUNCA leem a
// mesa, menos os dois que mexem nela: Jogar os Dados (o lance) e o Avesso (vira os dois dados).
//   especial      Ficha de Sangue      peteleco de polegar: a ficha carmesim e ouro voa de chapa, reta (860 u/s), 34
//   → especial    Embaralhar           avança 170 num rio de cartas que passa pelo rival: três cortes (16, 16, 22)
//   ↓ especial    Jogar os Dados       agacha e joga os dois dados por baixo, como no jogo de rua; a mesa decide
//   ↑ especial    Roda da Fortuna      anti-aéreo: a saia vira disco e ela sobe girando; quatro acertos, lança
//   ← especial    Avesso               bate a palma no ar como numa mesa: os dois dados viram (7 − face). Recarga 300
//   ↓ pesado      A Casa Sempre Ganha  bate o salto; o aro de ouro da roleta sobe do chão: dois acertos, derruba e quica
//   ← pesado      Rapa da Mesa         o rodo de luz dourada o engancha e ele cai sentado na frente dela
//   no ar         Carta Cravada        uma carta grande desce em diagonal, acerta e crava no chão como lâmina
//   no ar ↓       Ficha Caída          desce de salto agulha; ao pousar, uma ficha rola 160 à frente e acerta baixo
//   supremo       Roleta Carmesim      CINE.fcxRoulette: ela tira a venda, o chão vira roleta e o rival é a bola
'use strict';

const FCX_CHIP_V = 860;
const FCX_X_OPEN = 12, FCX_X_BOUNCE = 13, FCX_X_FINAL_DMG = 160, FCX_X_PER_PIP = 4, FCX_X_HOT = 30;
const FCX_X_LEN = 300, FCX_X_FINAL = 236, FCX_X_SUM_F = 228;
// as sete batidas da bola, de casa em casa, cada vez mais espaçadas (a bola freando)
const FCX_X_HOPS = [70, 82, 96, 112, 130, 150, 172];
const FCX_X_RIM = 340, FCX_X_RIM_Y = 52, FCX_X_HOLD_DX = 112;

Object.assign(FCX_DEF.poses, fcxPoses({
  // ficha de sangue: a ficha no polegar, junto ao quadril, e o peteleco com o braço inteiro
  fcxFlickW: { hip: [-4, -84], ln: 2, hd: -4, hF: [18, 22], hB: [-12, 40], fF: [22, 0], fB: [-18, 0], aux: 0 },
  fcxFlick: { hip: [10, -82], ln: 10, hd: -8, hF: [58, -18], hB: [-24, 30], fF: [36, 0], fB: [-22, 0], aux: 0, glow: 0.5 },
  fcxFlickEnd: { hip: [8, -82], ln: 6, hd: -6, hF: [46, -6], hB: [-20, 34], fF: [34, 0], fB: [-22, 0], aux: 0.2, pa: -60 },
  // embaralhar: as duas mãos na frente, o rio de cartas passando entre elas
  fcxShuffleW: { hip: [-8, -80], ln: 4, hd: -2, hF: [20, -4], hB: [12, 6], fF: [24, 0], fB: [-26, 0], aux: 0.6, pa: 0 },
  fcxShuffle: { hip: [18, -74], ln: 20, hd: -10, hF: [54, -10], hB: [44, 10], fF: [50, 0], fB: [-30, -4], aux: 1, pa: 0, glow: 0.4 },
  fcxShuffleB: { hip: [20, -74], ln: 22, hd: -10, hF: [42, 10], hB: [56, -12], fF: [52, 0], fB: [-30, -4], aux: 1, pa: 20, glow: 0.4 },
  // jogar os dados: agacha e o braço vem de trás, por baixo, como no jogo de rua
  fcxThrowW: { hip: [-8, -52], ln: 30, hd: -14, hF: [-34, 34], hB: [24, 26], fF: [30, 0], fB: [-36, 0], aux: 0 },
  fcxThrow: { hip: [12, -48], ln: 34, hd: -16, hF: [54, 40], hB: [-26, 12], fF: [44, 0], fB: [-36, 0], aux: 0, glow: 0.4 },
  fcxThrowEnd: { hip: [10, -56], ln: 22, hd: -12, hF: [50, 16], hB: [-24, 20], fF: [42, 0], fB: [-36, 0], aux: 0 },
  // avesso: a palma bate no ar como numa mesa
  fcxTableW: { hip: [-4, -86], ln: -4, hd: -8, hF: [26, -48], hB: [-16, 36], fF: [22, 0], fB: [-18, 0], aux: 0.4, pa: -90 },
  fcxTable: { hip: [10, -76], ln: 22, hd: 4, hF: [54, 22], hB: [-20, 30], fF: [36, 0], fB: [-22, 0], aux: 0.4, pa: 90, glow: 0.7 },
  // a casa sempre ganha: o joelho sobe e o salto agulha bate no chão
  fcxStampW: { hip: [-4, -88], ln: -6, hd: -6, hF: [30, -26], hB: [-30, -14], fF: [20, -54], fB: [-14, 0], aux: 0.5, pa: -90 },
  fcxStamp: { hip: [6, -76], ln: 10, hd: 4, hF: [44, -4], hB: [-40, -8], fF: [34, 0], fB: [-20, 0], aux: 0.5, pa: -30, glow: 0.6 },
  // rapa da mesa: o braço varre rente, como o rodo do crupiê, e puxa
  fcxRakeW: { hip: [6, -60], ln: 34, hd: -14, hF: [58, 34], hB: [-24, 20], fF: [46, 0], fB: [-34, 0], aux: 0 },
  fcxRake: { hip: [-14, -62], ln: 20, hd: -8, hF: [6, 40], hB: [-30, 16], fF: [34, 0], fB: [-44, 0], aux: 0, glow: 0.5 },
  // carta cravada: o braço solta a carta grande para baixo, em diagonal
  fcxAirThrowW: { hip: [0, -90], ln: -10, hd: -6, hF: [-6, -46], hB: [-26, 4], fF: [16, -34], fB: [-8, -22], aux: 1, pa: -150 },
  fcxAirThrow: { hip: [0, -88], ln: 26, hd: -10, hF: [50, 28], hB: [-30, 2], fF: [20, -32], fB: [-10, -14], aux: 0, glow: 0.4 },
  // ficha caída: desce em diagonal de salto agulha, as pernas juntas
  fcxDiveHeelW: { hip: [0, -92], ln: -4, hd: -8, hF: [26, -40], hB: [-24, -30], fF: [18, -40], fB: [4, -36], aux: 0.3, pa: -90 },
  fcxDiveHeel: { hip: [0, -86], ln: -26, hd: 6, hF: [10, -30], hB: [-30, -16], fF: [56, 14], fB: [48, 4], aux: 0.3, pa: -90 },
  // supremo: o estalo de dedos; na cena, o eixo da roleta e o braço que manda a bola
  fcxSnapW: { hip: [-4, -84], ln: 0, hd: -6, hF: [22, -20], hB: [-12, 40], fF: [24, 0], fB: [-18, 0], aux: 0 },
  fcxSnap: { hip: [14, -80], ln: 12, hd: -10, hF: [56, -24], hB: [-20, 34], fF: [42, 0], fB: [-22, 0], aux: 0, glow: 1 },
  fcxSend: { hip: [6, -88], ln: 8, hd: -8, hF: [56, 6], hB: [-44, -18], fF: [16, 0], fB: [-14, 0], aux: 0, cl: 1, nk: 1, glow: 0.6 },
  fcxPoint: { hip: [0, -90], ln: -6, hd: -16, hF: [30, -58], hB: [-30, -8], fF: [14, 0], fB: [-14, 0], aux: 1, pa: -90, cl: 1, nk: 1, glow: 1 },
}));

// a Roda da Fortuna leva o rival junto enquanto sobe
function fcxWheelScript(M, F, O, f) {
  if (f === 4) { F.vy = -1260; F.vx = F.face * 70; }
  if (f >= 6 && f <= 21 && fcxCanHold(F, O)) fcxHoldAt(O, F.x + F.face * 64, F.y - 30, 0.5, 'airHit');
}
// Jogar os Dados: os dois dados são lidos no quadro do arremesso
function fcxThrowDice(M, F, O) {
  fcxInit(M, F);
  if (F.fcxAway > 0) return;
  const kind = fcxLanceOf(F), faces = F.fcxDie.slice(), cold = fcxPair(F) && !fcxHot(F);
  F.fcxLance = kind;
  F.fcxAway = F.fcxAwayT = kind === 'seven' ? FCX_SEVEN_AWAY : FCX_AWAY_T;
  if (kind === 'snake') F.fcxJinx = FCX_JINX_T;
  emit(M, 'fcxLance', F, { kind, faces, cold, name: FCX_LANCE_NAME[kind] });
  for (let i = 0; i < 2; i++) spawnProjectile(M, F, O, 'fcxDie', { i, face: faces[i], kind });
}

Object.assign(MOVES.hex, {
  SN: {
    name: 'Ficha de Sangue', s: 12, a: 4, r: 22, special: true,
    desc: 'Peteleco de polegar: uma ficha de cassino carmesim e ouro voa girando de chapa, reta, na meia altura.',
    anim: [[0, 'ready'], [6, { p: 'fcxFlickW', gh: 0.1 }, 'o'], [10, { p: 'fcxFlickW', hF: [16, 26] }], [12, { p: 'fcxFlick', gh: 0.5 }, 'snap'], [16, 'fcxFlick'], [24, 'fcxFlickEnd', 'o'], [38, 'ready', 'sine']],
    proj: [[12, 'fcxChip']],
    ev: [[6, 'fcxChipLoad'], [12, 'fcxChipFlick']],
    cancel: ['X'], cw: [12, 26],
  },
  SF: {
    name: 'Embaralhar', s: 10, a: 20, r: 22, special: true,
    desc: 'Avança num rio de cartas que passa pelo rival: três cortes, e o último empurra.',
    anim: [[0, 'ready'], [5, { p: 'fcxShuffleW', gh: 0.2 }, 'o'], [10, { p: 'fcxShuffle', gh: 0.9 }, 'snap'], [16, { p: 'fcxShuffleB', gh: 0.9 }, 'snap'], [23, { p: 'fcxShuffle', gh: 1, glow: 0.8 }, 'snap'],
      [30, { p: 'fcxShuffle', gh: 0.4 }], [38, { p: 'fcxSlashEnd', gh: 0 }, 'o'], [52, 'ready', 'sine']],
    vel: [[0, 0], [9, 0], [10, 560], [22, 380], [29, 120], [31, 0]],
    hits: [
      { f: 10, n: 4, box: [-10, -170, 160, 170], dmg: 16, stun: 22, bstun: 10, kb: [60, 0], stop: 3, h: 'mid', fx: 'fcxCut', sfx: 'fcxRiffle' },
      { f: 16, n: 4, box: [-10, -170, 160, 170], dmg: 16, stun: 22, bstun: 10, kb: [60, 0], stop: 3, h: 'mid', fx: 'fcxCut', sfx: 'fcxRiffle' },
      { f: 23, n: 5, box: [-10, -170, 170, 170], dmg: 22, stun: 24, bstun: 14, kb: [480, 0], stop: 7, h: 'mid', fx: 'fcxCards', sfx: 'fcxFlick', big: 1, chip: 3 },
    ],
    ev: [[5, 'fcxRiffleFx'], [10, 'fcxRiver'], [16, 'fcxRiver'], [23, 'fcxRiver']],
    cancel: ['X'], cw: [14, 34],
  },
  SD: {
    name: 'Jogar os Dados', s: 14, a: 6, r: 26, special: true,
    desc: 'Agacha e joga os dois dados por baixo, como no jogo de rua. Sem dupla: Lance Simples. Soma 7: Sete da Sorte. Dupla com duas fichas: o par da face do Negro.',
    anim: [[0, 'ready'], [6, { p: 'fcxThrowW', gh: 0.1 }, 'o'], [12, { p: 'fcxThrowW', hF: [-38, 30] }, 'sine'], [14, { p: 'fcxThrow', gh: 0.7 }, 'snap'], [20, 'fcxThrow'], [30, 'fcxThrowEnd', 'o'], [46, 'ready', 'sine']],
    vel: [[0, 0], [12, 60], [15, 0]],
    script(M, F, O, f) { if (f === 14) fcxThrowDice(M, F, O); },
    ev: [[6, 'fcxShake'], [14, 'fcxThrowFx']],
    cancel: ['X'], cw: [14, 30],
  },
  SU: {
    name: 'Roda da Fortuna', s: 4, a: 22, r: 26, special: true, landEnds: true, landLag: 9,
    desc: 'Anti-aéreo: a saia abre em disco e ela sobe girando como a roleta, invulnerável no começo. Quatro acertos e lança.',
    anim: [
      [0, 'ready'], [3, { p: 'fcxCrouch', gh: 0.2 }, 'o'], [5, { p: 'fcxWheel', gh: 1 }, 'snap'], [10, { p: 'fcxWheel', turn: 1, gh: 0.9 }, 'l'], [15, { p: 'fcxWheel', turn: 2, gh: 0.9 }, 'l'],
      [21, { p: 'fcxWheel', turn: 3, gh: 0.9, glow: 1 }, 'l'], [26, { p: 'fcxWheel', turn: 4, gh: 0.5 }, 'o'], [34, { p: 'fcxFall', turn: 4, gh: 0 }, 'sine'], [52, { p: 'fcxFall', turn: 4 }],
    ],
    inv: [1, 6],
    hits: [
      { f: 5, n: 3, box: [-80, -150, 170, 120], dmg: 12, stun: 30, bstun: 12, kb: [40, -760], akb: [40, -760], stop: 4, h: 'mid', fx: 'fcxWheelHit', sfx: 'fcxWheel' },
      { f: 10, n: 3, box: [-80, -150, 170, 120], dmg: 12, stun: 30, bstun: 10, kb: [30, -700], akb: [30, -700], stop: 4, h: 'mid', fx: 'fcxWheelHit', sfx: 'fcxChip' },
      { f: 15, n: 3, box: [-80, -150, 170, 120], dmg: 14, stun: 30, bstun: 10, kb: [30, -700], akb: [30, -700], stop: 4, h: 'mid', fx: 'fcxWheelHit', sfx: 'fcxChip' },
      { f: 22, n: 4, box: [-80, -160, 180, 140], dmg: 22, stun: 34, bstun: 14, kb: [240, -900], akb: [260, -900], stop: 8, h: 'mid', fx: 'fcxGold', sfx: 'fcxWheel', big: 1 },
    ],
    script: fcxWheelScript,
    ev: [[3, 'fcxHeelFx'], [5, 'fcxWheelFx'], [10, 'fcxWheelSpin'], [15, 'fcxWheelSpin'], [22, 'fcxWheelSpin']],
    cancel: ['X'], cw: [8, 34],
  },
  SB: {
    name: 'Avesso', s: 8, a: 6, r: 18, special: true, cd: FCX_FLIP_CD,
    desc: 'Bate a palma no ar como numa mesa: os dois dados viram para a face oposta (7 − face). Inverte a conta e mantém o Sete. Recarga longa.',
    anim: [[0, 'ready'], [5, { p: 'fcxTableW', gh: 0.2 }, 'o'], [8, { p: 'fcxTable', gh: 0.7 }, 'snap'], [12, 'fcxTable'], [20, { p: 'fcxTable', glow: 0, gh: 0 }, 'o'], [32, 'ready', 'sine']],
    script(M, F, O, f) { if (f === 8 && !(F.fcxAway > 0)) fcxFlip(M, F); },
    hits: [{ f: 8, n: 6, box: [20, -150, 120, 150], dmg: 10, stun: 16, bstun: 10, kb: [260, 0], stop: 4, h: 'mid', fx: 'fcxFlipHit', sfx: 'fcxFlip' }],
    ev: [[8, 'fcxFlipFx']],
    cancel: ['X'], cw: [8, 22],
  },
  // a casa sempre ganha: bate o salto e o aro de ouro da roleta sobe do chão à frente
  HD: {
    name: 'A Casa Sempre Ganha', s: 16, a: 10, r: 24,
    desc: 'Bate o salto agulha no chão: o aro de ouro da roleta sobe à frente. Dois acertos, o primeiro baixo; derruba e quica.',
    anim: [[0, 'ready'], [8, { p: 'fcxStampW', gh: 0.1 }, 'o'], [14, { p: 'fcxStampW', fF: [22, -60] }, 'sine'], [16, { p: 'fcxStamp', gh: 0.6 }, 'snap'], [22, { p: 'fcxStamp', hF: [48, -26], glow: 1 }, 'o'], [30, 'fcxStamp'], [40, 'ready', 'sine']],
    vel: [[0, 0], [8, 40], [15, 0]],
    hits: [
      { f: 16, n: 3, box: [50, -60, 150, 60], dmg: 20, stun: 26, bstun: 12, kb: [0, 0], stop: 4, h: 'low', fx: 'fcxGold', sfx: 'fcxHeel' },
      { f: 22, n: 4, box: [50, -210, 150, 210], dmg: 44, stun: 30, bstun: 15, kb: [140, -820], akb: [160, 760], kd: true, gb: true, stop: 9, h: 'mid', fx: 'fcxGold', sfx: 'fcxWheel', big: 1, chip: 3 },
    ],
    ev: [[16, 'fcxHeelStamp'], [16, 'fcxRingRise']],
    cancel: ['S', 'X'], cw: [22, 34],
  },
  // rapa da mesa: o rodo de luz dourada engancha o rival e o traz para a frente dela (não troca de lado)
  HB: {
    name: 'Rapa da Mesa', s: 12, a: 14, r: 24,
    desc: 'Varre baixo com o braço como o rodo do crupiê: um rodo de luz dourada o engancha e ele cai sentado na frente dela.',
    anim: [[0, 'ready'], [6, { p: 'fcxRakeW', hF: [40, 10], gh: 0.1 }, 'o'], [12, { p: 'fcxRakeW', gh: 0.8, glow: 0.8 }, 'snap'], [18, { p: 'fcxRake', gh: 0.6 }, 'sine'], [26, 'fcxRake'], [36, 'ready', 'sine']],
    vel: [[0, 0], [6, 120], [12, 0], [18, -60], [24, 0]],
    hits: [{ f: 12, n: 10, box: [30, -100, 250, 100], dmg: 52, stun: 30, bstun: 16, kb: [0, -690], kd: true, pullTo: 90, stop: 8, h: 'low', fx: 'fcxGold', sfx: 'fcxRake', big: 1, chip: 3 }],
    ev: [[12, 'fcxRakeFx']],
    cancel: ['S', 'X'], cw: [14, 32],
  },
  // ---------- no ar ----------
  JS: {
    name: 'Carta Cravada', s: 8, a: 4, r: 16, air: true, special: true, landLag: 6,
    desc: 'No ar, uma carta grande desce em diagonal, acerta e crava no chão: fica ali um instante como lâmina e corta baixo uma vez.',
    anim: [[0, 'fcxFall'], [4, { p: 'fcxAirThrowW', gh: 0.2 }, 'o'], [8, { p: 'fcxAirThrow', gh: 0.6 }, 'snap'], [12, 'fcxAirThrow'], [28, { p: 'fcxFall', gh: 0 }, 'sine']],
    proj: [[8, 'fcxCard']],
    ev: [[8, 'fcxCardThrow']],
  },
  JSD: {
    name: 'Ficha Caída', s: 6, a: 16, r: 14, air: true, special: true, landEnds: true, landLag: 14,
    desc: 'Desce em diagonal de salto agulha, as pernas juntas, por cima. Ao pousar, uma ficha rola à frente e corta baixo.',
    anim: [[0, 'fcxFall'], [4, { p: 'fcxDiveHeelW', gh: 0.3 }, 'o'], [6, { p: 'fcxDiveHeel', gh: 1 }, 'snap'], [22, { p: 'fcxDiveHeel', gh: 0.6 }], [36, { p: 'fcxFall', gh: 0 }, 'sine']],
    impulse: [[6, 1320, 560]],
    hits: [{ f: 6, n: 16, seg: [FCX_LEG, FCX_HEEL], pad: 22, dmg: 24, stun: 22, bstun: 13, kb: [200, -120], akb: [160, 520], stop: 6, h: 'high', fx: 'fcxHeel', sfx: 'fcxHeel', big: 1 }],
    ev: [[4, 'fcxHeelFx'], [6, 'fcxDiveFx']],
    onLand(M, F) {
      spawnProjectile(M, F, M.fighters[1 - F.slot], 'fcxChipRoll', {});
      emit(M, 'mvfx', F, { name: 'fcxChipDrop', o: {}, mv: 'JSD' });
    },
  },
  // ---------- supremo ----------
  X: {
    name: 'Roleta Carmesim', super: true, special: true, freeze: 20,
    desc: 'Estala os dedos de perto e tira a venda pela primeira vez: o chão vira uma roleta enorme e o rival é a bola. Sete batidas de casa em casa; ele cai na casa da soma dos dados (dados fora: o zero) e a casa explode.',
    s: 18, a: 8, r: 24,
    anim: [[0, 'ready'], [8, { p: 'fcxSnapW', gh: 0.2 }, 'o'], [16, { p: 'fcxSnapW', hF: [18, -26] }], [18, { p: 'fcxSnap', gh: 0.8 }, 'snap'], [26, 'fcxSnap'], [38, { p: 'fcxSnap', glow: 0 }, 'o'], [50, 'ready', 'sine']],
    // estala de perto: ainda com o tempo parado ela chega rente ao rival
    script(M, F, O, f) {
      if (f < 8) F.vx = 0;
      else if (f <= 20) chaseTo(F, O, 64, 1300);
      else F.vx *= 0.7;
    },
    hits: [{ f: 18, n: 8, seg: FCX_HAND, pad: 30, dmg: FCX_X_OPEN, stun: 40, bstun: 26, kb: [60, -200], stop: 10, h: 'mid', fx: 'fcxSnapHit', sfx: 'fcxXClick', chip: 24, g: 60, big: 2, cine: 'fcxRoulette' }],
    ev: [[2, 'fcxXCall'], [18, 'fcxSnapFx']],
  },
});

// ---------- projéteis ----------
// ficha de sangue: voa de chapa, girando, reta
PROJ.fcxChip = {
  life: 52, hits: 1, w: 34, h: 30,
  hit: { dmg: 34, stun: 20, bstun: 11, kb: [260, 0], akb: [240, -320], stop: 5, h: 'mid', fx: 'fcxChip', sfx: 'fcxChip', chip: 3 },
  init(M, P, F) { P.fcxAt = F.mvAt; P.face = F.face; P.x = F.x + F.face * 60; P.y = F.y - 116; P.vx = F.face * FCX_CHIP_V; },
};
// os dados do lance: saem rolando por baixo e quicam duas vezes. No Lance Simples os dois batem (8 + 4 × face cada);
// no resto o Negro (o segundo dado) põe o resultado na mesa no segundo quique ou ao chegar no rival
PROJ.fcxDie = {
  life: 40, hits: 1, w: 36, h: 36, noReflect: true, noClash: true,
  hit: { dmg: 24, stun: 20, bstun: 12, kb: [300, 0], akb: [260, -360], stop: 5, h: 'mid', fx: 'fcxDieHit', sfx: 'fcxBounce' },
  init(M, P, F, O, o) {
    P.i = o.i; P.pip = o.face; P.kind = o.kind; P.fcxAt = F.mvAt; P.face = F.face; P.bounce = 0; P.spin = 0;
    P.x = F.x + F.face * (34 + o.i * 10); P.y = F.y - 30; P.vx = F.face * (840 - o.i * 70); P.vy = -420 - o.i * 70;
    if (o.kind === 'simple') P.hitOverride = Object.assign({}, projHit(P), { dmg: 8 + 4 * o.face });
  },
  active(P) { return P.kind === 'simple'; },
  step(M, P) {
    P.vy += 2600 * DT; P.x += P.vx * DT; P.y += P.vy * DT; P.spin += P.vx * DT * 0.03;
    if (P.y >= -18) {
      P.y = -18;
      if (P.vy > 120) { P.vy = -P.vy * 0.5; P.vx *= 0.8; P.bounce++; emit(M, 'fcxDieBounce', M.fighters[P.owner], { px: P.x, py: 0, i: P.i, pip: P.pip, n: P.bounce }); }
      else { P.vy = 0; P.vx *= 0.9; }
    }
    if (P.kind === 'simple' || P.i !== 1 || P.done) return;
    const F = M.fighters[P.owner], O = M.fighters[1 - P.owner];
    if (P.bounce >= 2 || Math.abs(O.x - P.x) < 70 || P.t >= 30) {
      P.done = 1;
      fcxResult(M, F, O, P.kind, P.x);
      for (const Q of M.projectiles) if (Q.type === 'fcxDie' && Q.owner === P.owner && !Q.dead) killProj(M, Q, 'lance');
    }
  },
};
// carta cravada: desce em diagonal (acerta 20); no chão crava e fica como lâmina, que corta baixo uma vez (16)
PROJ.fcxCard = {
  life: 60, hits: 2, rehit: 2, w: 60, h: 46, noReflect: true,
  hit: { dmg: 20, stun: 20, bstun: 11, kb: [220, -120], akb: [200, -300], stop: 5, h: 'high', fx: 'fcxCut', sfx: 'fcxFlick' },
  init(M, P, F) { P.fcxAt = F.mvAt; P.face = F.face; P.x = F.x + F.face * 40; P.y = F.y - 96; P.vx = F.face * 720; P.vy = 780; P.stuck = 0; },
  active(P) { return !P.flown || P.stuck > 0; },
  step(M, P) {
    if (P.stuck > 0) { if (--P.stuck === 0) killProj(M, P, 'fade'); return; }
    P.x += P.vx * DT; P.y += P.vy * DT;
    if (P.y >= -22) {
      P.y = -22; P.vx = 0; P.vy = 0; P.stuck = 30; P.life = P.t + 31; P.hitCD = 0;
      P.hitOverride = Object.assign({}, projHit(P), { dmg: 16, h: 'low', kb: [160, 0], fx: 'fcxCut', sfx: 'fcxFlick' });
      emit(M, 'fcxCardStick', M.fighters[P.owner], { px: P.x, py: 0, face: P.face });
    }
  },
  onContact(M, P) { if (!P.stuck) P.flown = 1; else killProj(M, P, 'cut'); },
};
// ficha caída: rola 160 à frente rente ao chão e corta baixo
PROJ.fcxChipRoll = {
  life: 18, hits: 1, w: 40, h: 36, noReflect: true,
  hit: { dmg: 18, stun: 18, bstun: 10, kb: [200, 0], akb: [200, -320], stop: 4, h: 'low', fx: 'fcxChip', sfx: 'fcxChip' },
  init(M, P, F) { P.fcxAt = F.mvAt; P.face = F.face; P.x = F.x + F.face * 24; P.y = -20; P.vx = F.face * 560; },
};

// ---------- cinemática do supremo: Roleta Carmesim ----------
// a bola anda pela borda da roleta (elipse em perspectiva no chão): ângulo → posição no mundo
function fcxRimAt(cx, f, th, r = FCX_X_RIM) { return [cx + f * Math.cos(th) * r, -14 - Math.sin(th) * FCX_X_RIM_Y * (r / FCX_X_RIM)]; }
// chaves da bola: depois do estalo ela o segura a um passo, já encolhido, flutuando baixo na frente dela (sem voo alto:
// o rosto dela aparece enquanto tira a venda); no quadro 50 o braço varre e a bola rola até a borda da roleta (56);
// dali as sete batidas (quiques cada vez mais baixos) e a espiral até a casa
function fcxBallKeys(cx, f, D) {
  const hx = cx - f * 30 + f * FCX_X_HOLD_DX;
  const out = [[0, D.x, D.y], [12, hx, -40, 'o'], [24, hx, -52, 'sine'], [36, hx, -44, 'sine'], [48, hx + f * 10, -40, 'sine'], [56, ...fcxRimAt(cx, f, -0.2), 'o']];
  let prev = 56, th = -0.2;
  FCX_X_HOPS.forEach((hf, k) => {
    const nth = th + 0.9 - k * 0.07, mid = (prev + hf) / 2, hop = 150 - k * 18, a = fcxRimAt(cx, f, (th + nth) / 2), b = fcxRimAt(cx, f, nth);
    out.push([Math.round(mid), a[0], a[1] - hop, 'o'], [hf, b[0], b[1], 'i2']);
    prev = hf; th = nth;
  });
  // a espiral: a bola corre cada vez mais para dentro, até a casa (raio 220)
  for (let k = 1; k <= 9; k++) {
    const u = k / 9, r = lerp(FCX_X_RIM, 220, u), p = fcxRimAt(cx, f, th + u * 2.4, r);
    out.push([176 + Math.round(u * 50), p[0], p[1] - (k === 9 ? 0 : 10), 'sine']);
  }
  return out;
}

FCX_DEF.anims['cine.fcxRoulette'] = {
  k: [
    [0, { p: 'fcxSnap', glow: 1 }], [10, { p: 'fcxStand', gh: 0.3 }, 'o'],
    // levanta a venda pela primeira vez; a saia abre em disco
    [24, { p: 'fcxUnveil', nk: 0.4 }, 'o'], [40, { p: 'fcxUnveil', nk: 1, cl: 0.6 }, 'sine'], [50, { p: 'fcxSend', hF: [20, -10], cl: 1 }, 'o'],
    // manda a bola: o braço varre e ela gira devagar como o eixo da roleta
    [56, { p: 'fcxSend', gh: 0.8 }, 'snap'], [80, { p: 'fcxSend', turn: 0.5 }, 'sine'], [110, { p: 'fcxSend', turn: 1 }, 'sine'], [140, { p: 'fcxSend', turn: 1.5 }, 'sine'],
    [172, { p: 'fcxSend', turn: 2 }, 'sine'], [200, { p: 'fcxSend', turn: 2, hF: [40, -20] }, 'sine'], [226, { p: 'fcxPoint', turn: 2, gh: 0.4 }, 'o'], [236, { p: 'fcxPoint', turn: 2, glow: 1 }, 'snap'],
    // a venda volta ao lugar e fecha a cena
    [262, { p: 'fcxUnveil', turn: 2, cl: 0.4, nk: 1 }, 'o'], [282, { p: 'fcxUnveil', turn: 2, nk: 0, cl: 0 }, 'sine'], [FCX_X_LEN, { p: 'ready', turn: 2 }, 'sine'],
  ],
  blend: 2,
};

CINE.fcxRoulette = {
  len: FCX_X_LEN, aAnim: 'cine.fcxRoulette',
  vAnim: [[0, 'cineHit'], [10, 'fcxBall'], [FCX_X_SUM_F, 'cineHeld'], [FCX_X_FINAL - 1, 'airHit']],
  setup(M, A, D) {
    fcxInit(M, A);
    const f = A.face, lim = fcxLim() - 40;
    const cx = clamp((A.x + D.x) / 2, -lim + FCX_X_RIM, lim - FCX_X_RIM);
    // a casa: a soma dos dados (fora da mão: o zero); a dupla quente soma mais
    A.fcxXSum = A.fcxAway > 0 ? 0 : A.fcxDie[0] + A.fcxDie[1];
    A.fcxXHot = A.fcxAway > 0 ? 0 : fcxHot(A) ? 1 : 0;
    emit(M, 'fcxXSetup', A, { target: D.slot, cx, side: f, sum: A.fcxXSum, hot: A.fcxXHot, faces: A.fcxDie.slice() });
    const keys = fcxBallKeys(cx, f, D);
    const last = keys[keys.length - 1];
    keys.push([FCX_X_FINAL - 1, last[1], last[2]]);
    return {
      a: [[0, A.x, 0], [16, cx - f * 30, 0, 'o'], [FCX_X_LEN, cx - f * 30, 0]],
      v: keys,
    };
  },
  events: [
    [6, 'fcxXGrade'], [24, 'fcxXVeil'], [40, 'fcxXFloor'], [56, 'fcxXLaunch'],
    ...FCX_X_HOPS.map(f => [f, 'dmg', { dmg: FCX_X_BOUNCE, fx: 'fcxXClick', sfx: 'fcxXClick', big: 0 }]),
    [176, 'fcxXSpiral'], [FCX_X_SUM_F, 'fcxXDrop'], [FCX_X_FINAL - 4, 'fcxXBlastIn'], [270, 'fcxXVeilBack'], [292, 'fcxXSettle'],
  ],
  // no quadro 228 a casa cobra: 4 por ponto da soma e mais 30 com dupla quente (aí os dados voltam a [1, 4])
  step(M, A, D, f) {
    if (f !== FCX_X_SUM_F) return;
    const dmg = FCX_X_PER_PIP * (A.fcxXSum || 0) + (A.fcxXHot ? FCX_X_HOT : 0);
    if (dmg > 0 && D.hp > 1) {
      const before = D.hp;
      D.hp = Math.max(1, D.hp - dmg);
      D.comboHits++; D.comboDmg += before - D.hp;
      emit(M, 'cineHit', A, { target: D.slot, px: D.x, py: D.y - 110, dmg: before - D.hp, fx: 'fcxXHouse', sfx: 'fcxXDrop', big: 1, combo: D.comboHits, dir: M.cine.face, ls: 0 });
    }
    emit(M, 'fcxXHouse', A, { target: D.slot, sum: A.fcxXSum || 0, hot: A.fcxXHot || 0, dmg, px: D.x, py: D.y });
    if (A.fcxXHot) fcxReturn(M, A);
  },
  final: { f: FCX_X_FINAL, hit: { dmg: FCX_X_FINAL_DMG, stun: 44, kb: [520, -980], akb: [520, -980], wb: true, stop: 20, h: 'mid', fx: 'fcxXBlast', sfx: 'fcxXBlast', big: 2 } },
  cam: [[0, 'mid', 1.05], [20, 'mid', 0.82], [56, 'victim', 0.86], [120, 'mid', 0.8], [176, 'victim', 0.95], [FCX_X_SUM_F, 'victim', 1.2], [FCX_X_FINAL + 4, 'mid', 0.82], [FCX_X_LEN, 'mid', 1.0]],
};

// ---------- IA ----------
// joga os dados com dupla quente; o Sete só quando nenhuma dupla está perto (faltam 3 ou mais) ou com o rival longe —
// o [3, 4] fica no caminho das Quadras e jogar ali desperdiçaria a dupla; usa o Avesso quando ele deixa "faltam 1 ou
// 2"; na mesa nova [1, 4] vira os dados em cerca de metade das mesas ([6, 3]: Ternos em vez de Quadras — os dois caminhos de três
// acertos da ficha; sem isso as Quadras saíam em um terço dos lances); com "faltam 1 ou 2" prefere golpes isolados (a
// conta anda um por golpe); com "faltam 3 ou mais" e o rival perto,
// abre um combo fluido (muitos acertos fazem a conta andar depressa); com os dados fora fica longe com a Ficha de Sangue
const FCX_AI_FLIP_FRESH = 0.5;
const FCX_AI_FLUID = [['K', 'K2', 'KC'], ['L1', 'L2', 'LC'], ['LF', 'LF2', 'LCF'], ['KD', 'KD2', 'KCD'], ['LD', 'LD2', 'LCD'], ['KF', 'KF2', 'KCF']];
function fcxAiSeven(F, need, dist) {
  if (dist <= 90 || dist >= 560) return 0;
  if (need <= 2) return F.fcxBet >= FCX_BET_MAX ? 0.001 : 0.004;
  return dist > 380 ? 0.06 : 0.03;
}
function fcxAiHook(AI, M, F, O, dist) {
  if (F.fcxRound !== M.round || !aiFree(F)) return undefined;
  const R = () => aiRand(AI);
  if (F.meter >= 100 && dist < 200 && R() < 0.05) return IN.SUPER;
  if (O.y < -90 && O.vy < 300 && dist < 190 && R() < 0.13) return aiPress(AI, F, 'SU');
  if (F.fcxAway > 0) {
    if (dist < 230 && R() < 0.05) { AI.plan = [{ bits: fwdBit(F) === IN.RIGHT ? IN.LEFT : IN.RIGHT, n: 8 }]; return AI.plan[0].bits; }
    if (dist > 260 && dist < 700 && R() < 0.05) return aiPress(AI, F, 'SN');
    return undefined;
  }
  const kind = fcxLanceOf(F), need = fcxNeed(F);
  if (kind === 'seven') { if (R() < fcxAiSeven(F, need, dist)) return aiPress(AI, F, 'SD'); }
  else if (kind !== 'simple' && dist < 560 && R() < (dist > 90 ? 0.3 : 0.12)) return aiPress(AI, F, 'SD');
  if (kind === 'simple' && !fcxPair(F) && need >= 3 && dist > 260 && dist < 460 && R() < 0.006) return aiPress(AI, F, 'SD');
  if (!fcxPair(F) && (need === 4 || need === 5) && !(F.cd.SB > 0) && dist > 170 && R() < 0.05) return aiPress(AI, F, 'SB');
  if (need === 3 && F.fcxDie[1] === FCX_START[1] && !(F.cd.SB > 0) && dist > 170 && R() < FCX_AI_FLIP_FRESH) return aiPress(AI, F, 'SB');
  if (need > 0 && need <= 2 && dist < 130 && R() < 0.1) return aiPress(AI, F, R() < 0.5 ? 'HF' : 'K');
  if (need >= 3 && dist < 140 && O.st !== 'block' && R() < 0.07) return aiStartCombo(AI, M, F, O, FCX_AI_FLUID[Math.floor(R() * FCX_AI_FLUID.length)]);
  if (dist > 300 && dist < 650 && R() < 0.022) return aiPress(AI, F, 'SN');
  if (dist > 150 && dist < 280 && R() < 0.012) return aiPress(AI, F, 'HB');
  return undefined;
}

AI_PLUS.hex = {
  plan: 'poke', range: 150, keep: 240,
  poke: ['L1', 'LF', 'LD', 'K', 'KD', 'KF', 'HF'], far: ['SN', 'SF'], mid: ['SF', 'HF', 'SN', 'HB'], approach: ['SF', 'LF', 'KF'],
  antiAir: ['SU', 'HU', 'LU', 'KU'],
  combos: [['L1', 'L2', 'LC'], ['LF', 'LF2', 'LCF'], ['LD', 'LD2', 'LCD'], ['LU', 'LU2', 'LCU'], ['LB', 'LB2', 'LCB'], ['K', 'K2', 'KC'], ['KF', 'KF2', 'KCF'], ['KD', 'KD2', 'KCD'], ['KU', 'KU2', 'KCU'], ['KB', 'KB2', 'KCB'], ['L1', 'L2', 'H'], ['L1', 'L2', 'SF'], ['L1', 'L2', 'HU', 'J', 'JL', 'JK', 'JH'], ['K', 'HF'], ['HD'], ['HB']],
  punish: [['L1', 'L2', 'LC'], ['K', 'K2', 'KC'], ['HF'], ['L1', 'L2', 'H'], ['L1', 'L2', 'SF'], ['L1', 'L2', 'HU', 'J', 'JL', 'JK', 'JH']],
  aiHook: fcxAiHook,
};
