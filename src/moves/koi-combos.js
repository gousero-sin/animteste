// Koi, a Carpa que Sobe a Cachoeira — sequências de leve e de chute (etapa 2 e combo fluido de cada direção). Cada
// combo é uma cena de rio, e no fim o kit inteiro é cadastrado em CHAR_DEFS.koi.
// Leve: → Cardume (avança com as duas carpas na frente: quatro toques e a rabanada que arremessa); ↓ Lodo do Fundo
// (escorrega de barriga, dois acertos baixos, a cauda levanta o rival e o deixa cair); ↑ Salto da Queda-d'Água (sobe com
// o rival dentro de um jato, vira no topo e desce de cabeça); ← Duas Cores (as carpas fecham um círculo em volta do rival,
// ele sai pelo outro lado no meio do giro e o círculo estoura).
// Chute: parado Rabanadas (cinco chutes de cauda trocando de lado, respingo em leque); → Rio Acima (três chutes avançando
// contra uma corrente que vem de frente; o último rompe a corrente); ↓ Pedra do Fundo (rasteira, pisa no rival caído e
// salta de cima dele); ↑ Escama por Escama (joelho que lança, quatro chutes subindo soltando escamas de luz e o último
// crava); ← Volta das Duas Carpas (gira com o rival entre as carpas, troca de lado e solta o coice).
'use strict';

// empurra o rival junto (a carpa avança com ele na frente), sem passar da parede
function koiShove(F, O, dx) {
  const lim = koiLim();
  O.x = clamp(O.x + F.face * dx, -lim, lim);
  O.vx = 0;
}
// corre rente ao chão de onde está até `gap` do outro lado do oponente (atravessa: é uma passagem, não um salto)
function koiThrough(M, F, O, f, f0, f1, gap) {
  if (f < f0 || f > f1) return;
  // começa no primeiro quadro da janela em que é chamada (o golpe só chama segurando o rival, que pode vir depois de f0);
  // sem isso a origem ficava indefinida ou a de outro golpe (integração, 17/11/2026)
  const fresh = f === f0 || (F.koiThF !== f - 1 && F.koiThF !== f);
  F.koiThF = f;
  if (fresh) {
    const side = sgn(O.x - F.x) || F.face, lim = koiLim();
    F.koiPx0 = F.x; F.koiPx1 = clamp(O.x + side * gap, -lim, lim);
  }
  const u = Ease.io((f - f0 + 1) / (f1 - f0 + 1));
  koiGoTo(F, lerp(F.koiPx0, F.koiPx1, u), 0);
  F.noPush = 1;
  if (f === f1) { F.vx = 0; F.noPush = 0; }
}
// sobe (ou desce) carregando o rival na frente: o Koi vai de (x0, y0) a (x1, y1) e o rival fica a `dx` à frente
// O carregamento começa no primeiro quadro em que o Koi segura o rival dentro da janela (f0..f1), não só em f0: o acerto
// que abre pode entrar um quadro depois de f0, e aí a origem ficava indefinida e o Koi ia a NaN (integração, 17/11/2026).
function koiCarryFresh(F, f, f0, f1) { return f >= f0 && f <= f1 && (f === f0 || (F.koiCf !== f - 1 && F.koiCf !== f)); }
function koiCarry(F, O, f, f0, f1, y1, dx, dy, ease) {
  if (f < f0 || f > f1) return;
  if (koiCarryFresh(F, f, f0, f1)) { F.koiCy0 = F.y; F.koiCx0 = F.x; }
  F.koiCf = f;
  const u = (Ease[ease || 'o'])((f - f0 + 1) / (f1 - f0 + 1));
  koiGoTo(F, F.koiCx0, lerp(F.koiCy0, y1, u));
  koiHoldAt(O, F.x + F.face * dx, F.y + dy, 0.6, 'koiSwept');
}

Object.assign(KOI_DEF.poses, koiPoses({
  // ---------- etapas 2 ----------
  koiCrawl2: { hip: [30, -62], ln: 34, hd: -16, hF: [-34, 10], hB: [58, -2], fF: [74, 0], fB: [-36, -8], aux: 1 },
  koiBarbel2: { hip: [18, -44], ln: 46, hd: -16, hF: [-20, 30], hB: [44, 46], fF: [66, 0], fB: [-46, 0], aux: 0.8 },
  koiFinUp2: { hip: [0, -92], ln: -12, hd: -18, hF: [48, -40], hB: [-30, -8], fF: [22, -40], fB: [-14, -20], aux: 1 },
  koiTurn2: { hip: [16, -68], ln: 22, hd: -10, hF: [-24, 14], hB: [58, -12], fF: [52, 0], fB: [-36, -4], aux: 1 },
  koiKnee2: { hip: [14, -86], ln: -2, hd: -8, hF: [30, -14], hB: [-30, 4], fF: [-18, 0], fB: [56, -36], aux: 0.6 },
  koiFlyTail: { hip: [10, -96], ln: -28, hd: 6, hF: [-4, 14], hB: [-36, -2], fF: [94, -62], fB: [36, -40], aux: 1 },
  koiScoopW: { hip: [-6, -58], ln: 22, hd: -6, hF: [34, 22], hB: [-20, 18], fF: [34, 0], fB: [-44, 0] },
  koiScoop: { hip: [2, -70], ln: -14, hd: -6, hF: [10, 18], hB: [-36, 4], fF: [90, -34], fB: [-24, 0], aux: 0.8 },
  koiAirUp: { hip: [0, -92], ln: -28, hd: -12, hF: [10, -20], hB: [-30, 10], fF: [62, -86], fB: [-8, -20], aux: 1 },
  koiMule2: { hip: [6, -88], ln: 30, hd: 12, hF: [14, 12], hB: [-14, 18], fF: [24, 0], fB: [-100, -80], aux: 1 },
  // ---------- combos ----------
  // cardume: as duas mãos baixas na frente, alternando os toques; a rabanada final é o corpo inteiro girando
  koiSchoolPush: { hip: [18, -64], ln: 30, hd: -14, hF: [52, 10], hB: [40, 18], fF: [58, 0], fB: [-40, -6], aux: 0.7 },
  koiTouchA: { hip: [22, -64], ln: 32, hd: -14, hF: [60, -4], hB: [30, 22], fF: [62, 0], fB: [-38, -6], aux: 1 },
  koiTouchB: { hip: [22, -64], ln: 32, hd: -14, hF: [26, 22], hB: [58, -2], fF: [62, 0], fB: [-38, -6], aux: 1 },
  koiTailSlap: { hip: [6, -80], ln: 30, hd: 12, hF: [20, 28], hB: [-8, 30], fF: [30, 0], fB: [-96, -56], glow: 1, aux: 1 },
  // lodo do fundo: deitado de barriga, deslizando; depois a cauda (as pernas) sobe por cima, como escorpião
  koiBellySlide: { hip: [10, -24], ln: 82, hd: -36, hF: [56, 18], hB: [44, 22], fF: [-70, -6], fB: [-80, -12], aux: 1 },
  koiBellyUp: { hip: [0, -44], ln: 64, hd: -20, hF: [44, 40], hB: [30, 44], fF: [-40, -40], fB: [-30, -70], aux: 0.8 },
  koiScorpion: { hip: [-6, -56], ln: 70, hd: -10, hF: [40, 50], hB: [22, 54], fF: [-10, -100], fB: [20, -130], glow: 1, aux: 1 },
  // salto da queda-d'água: subindo dentro do jato, virando no topo e descendo de cabeça
  koiJetUp: { hip: [0, -94], ln: 2, hd: -22, hF: [30, -50], hB: [14, -54], fF: [6, -26], fB: [-8, -14], glow: 0.8, aux: 1, pl: 40, pa: -90 },
  koiFlipTop: { hip: [0, -90], ln: 36, hd: 10, hF: [30, 20], hB: [16, 26], fF: [24, -50], fB: [4, -40], aux: 0.7 },
  // duas cores: girando baixo (de costas sob turn 1), as mãos abertas como nadadeiras
  koiSpinLow: { hip: [0, -58], ln: 30, hd: -10, hF: [44, -4], hB: [-44, -2], fF: [40, 0], fB: [-44, -8], glow: 0.6, aux: 1 },
  koiBurst: { hip: [16, -70], ln: 18, hd: -10, hF: [60, -18], hB: [50, -26], fF: [52, 0], fB: [-40, -4], glow: 1, aux: 1, pl: 50, pa: -20 },
  // rabanadas: o chute de cauda de cada lado
  koiWhipKick: { hip: [4, -82], ln: -24, hd: 2, hF: [16, 6], hB: [-40, -4], fF: [90, -58], fB: [-24, 0], aux: 1 },
  koiWhipKickB: { hip: [4, -82], ln: -24, hd: 2, hF: [16, 6], hB: [-40, -4], fF: [-24, 0], fB: [90, -58], aux: 1 },
  // rio acima: a perna corta a corrente de frente
  koiUpstream: { hip: [10, -80], ln: -16, hd: -4, hF: [26, -8], hB: [-38, 6], fF: [86, -40], fB: [-26, 0], aux: 1 },
  koiUpstreamW: { hip: [-10, -74], ln: 22, hd: -12, hF: [30, 12], hB: [-34, -6], fF: [30, -10], fB: [-40, 0], aux: 0.6 },
  koiBreakKick: { hip: [12, -84], ln: -28, hd: 2, hF: [20, 4], hB: [-42, -10], fF: [96, -70], fB: [-26, 0], glow: 1, aux: 1 },
  // pedra do fundo: em pé em cima do rival, pisando; o salto de cima dele
  koiStandOn: { hip: [0, -84], ln: 8, hd: 12, hF: [30, -20], hB: [-30, -16], fF: [10, -26], fB: [-16, 0], aux: 0.6 },
  koiStampDown: { hip: [0, -78], ln: 4, hd: 16, hF: [34, -30], hB: [-34, -26], fF: [8, 0], fB: [-20, -30], aux: 0.8 },
  koiPushOff: { hip: [0, -94], ln: -20, hd: -14, hF: [30, -48], hB: [-26, -40], fF: [20, -6], fB: [-10, -40], glow: 1, aux: 1 },
  // escama por escama: chutes subindo, um de cada perna; o último crava de cima
  koiRiseKickA: { hip: [0, -92], ln: -24, hd: -10, hF: [16, -16], hB: [-30, 10], fF: [70, -74], fB: [-10, -20], aux: 1 },
  koiRiseKickB: { hip: [0, -92], ln: -24, hd: -10, hF: [-20, -20], hB: [26, 10], fF: [-10, -20], fB: [70, -74], aux: 1 },
  koiAxeW: { hip: [0, -94], ln: -20, hd: -16, hF: [26, -30], hB: [-24, -20], fF: [30, -150], fB: [-10, -20], aux: 0.8 },
  koiAxe: { hip: [0, -88], ln: 24, hd: 6, hF: [28, 18], hB: [-26, 6], fF: [60, -10], fB: [-14, -28], glow: 1, aux: 1 },
  // volta das duas carpas: segura o rival pelo ombro e os dois giram entre as carpas
  koiGrab: { hip: [6, -76], ln: 10, hd: -8, hF: [58, -16], hB: [-26, 10], fF: [46, 0], fB: [-40, 0], aux: 0.6 },
  koiSwing: { hip: [-8, -80], ln: -26, hd: 10, hF: [56, -24], hB: [52, -16], fF: [40, -20], fB: [-30, 0], glow: 0.8, aux: 1 },
}));

Object.assign(MOVES.koi, {
  // ================= leve → =================
  LF2: {
    name: 'Segunda Braçada', s: 6, a: 3, r: 15,
    anim: [[0, 'koiCrawl'], [2, { p: 'koiCrawlW', hF: [24, 10], hB: [-12, -52], gh: 0.3 }, 'o'], [6, { p: 'koiCrawl2', gh: 0.8 }, 'snap'], [9, { p: 'koiCrawl2', gh: 0.3 }], [16, { p: 'koiCrawlEnd', gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 660], [7, 260], [10, 0]],
    hits: [{ f: 6, n: 3, seg: KOI_ELB, pad: 20, dmg: 30, stun: 21, bstun: 11, kb: [200, 0], stop: 4, h: 'mid', fx: 'koiSlap', sfx: 'koiSlap' }],
    ev: [[2, 'koiRunStart'], [6, 'koiStrokeFx']],
  },
  // cardume: avança com as duas carpas na frente — quatro toques empurrando o rival e a rabanada que arremessa
  LCF: {
    name: 'Cardume', s: 3, a: 25, r: 24, multi: true,
    anim: [
      [0, 'koiCrawl2'], [1, { p: 'koiSchoolPush', gh: 0.3 }, 'o'], [3, { p: 'koiTouchA', gh: 0.6 }, 'snap'], [6, 'koiSchoolPush', 'o'], [8, { p: 'koiTouchB', gh: 0.6 }, 'snap'],
      [11, 'koiSchoolPush', 'o'], [13, { p: 'koiTouchA', gh: 0.6 }, 'snap'], [16, 'koiSchoolPush', 'o'], [18, { p: 'koiTouchB', gh: 0.6 }, 'snap'],
      [21, { p: 'koiTailKickW', turn: 0.4, gh: 0.4 }, 'o'], [24, { p: 'koiTailSlap', turn: 1, gh: 1 }, 'snap'], [30, { p: 'koiTailSlap', turn: 1.2, gh: 0.4 }], [38, { p: 'ready', turn: 2, gh: 0 }, 'o'], [52, { p: 'ready', turn: 2 }, 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: KOI_HAND, pad: 24, dmg: 22, stun: 28, bstun: 10, kb: [40, 0], stop: 3, h: 'mid', fx: 'koiSlap', sfx: 'koiSlap' },
      { f: 8, n: 2, box: [0, -170, 160, 170], dmg: 16, stun: 26, bstun: 9, kb: [0, 0], stop: 3, h: 'mid', fx: 'koiCarpHit', sfx: 'koiSlap' },
      { f: 13, n: 2, box: [0, -170, 160, 170], dmg: 16, stun: 26, bstun: 9, kb: [0, 0], stop: 3, h: 'mid', fx: 'koiCarpHit', sfx: 'koiSlap' },
      { f: 18, n: 2, box: [0, -170, 160, 170], dmg: 18, stun: 28, bstun: 9, kb: [0, 0], stop: 3, h: 'mid', fx: 'koiCarpHit', sfx: 'koiSlap' },
      { f: 24, n: 4, box: [-10, -180, 200, 180], dmg: 62, stun: 36, bstun: 16, kb: [960, -300], akb: [960, -320], wb: true, stop: 10, h: 'mid', fx: 'koiTail', sfx: 'koiHeavy', big: 2 },
    ],
    noPush: [4, 26],
    ev: [[1, 'koiSchoolFx'], [3, 'koiCarpDart'], [8, 'koiCarpDart'], [13, 'koiCarpDart'], [18, 'koiCarpDart'], [24, 'koiTailSlapFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 78, 560);
      if (!koiCanHold(F, O)) return;
      if (f >= 4 && f <= 22) { koiShove(F, O, 4.2); koiPin(M, F, O, f, 4, 22, 'hitMid'); chaseTo(F, O, 74, 420); }
    },
    cancel: ['X'], cw: [28, 46],
  },

  // ================= leve ↓ =================
  LD2: {
    name: 'Bigode Raso', s: 6, a: 3, r: 15,
    anim: [[0, 'koiBarbel'], [3, { p: 'koiBarbelW', gh: 0.3 }, 'o'], [6, { p: 'koiBarbel2', gh: 0.8 }, 'snap'], [9, 'koiBarbel2'], [16, { p: 'koiBarbelW', gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 300], [7, 0]],
    hits: [{ f: 6, n: 3, seg: KOI_ELB, pad: 22, dmg: 28, stun: 21, bstun: 11, kb: [140, 0], stop: 4, h: 'low', fx: 'koiSlap', sfx: 'koiSlap' }],
    ev: [[6, 'koiBarbelFx']],
  },
  // lodo do fundo: escorrega de barriga, dois acertos baixos; a cauda levanta o rival e o deixa cair
  LCD: {
    name: 'Lodo do Fundo', s: 3, a: 31, r: 22, multi: true,
    anim: [
      [0, 'koiBarbel2'], [1, { p: 'koiSweepW', gh: 0.3 }, 'o'], [3, { p: 'koiBellySlide', gh: 1 }, 'snap'], [8, { p: 'koiBellySlide', gh: 0.7 }], [10, { p: 'koiBellySlide', gh: 1, hd: -40 }, 'snap'],
      [14, { p: 'koiBellyUp', gh: 0.4 }, 'o'], [18, { p: 'koiScorpion', gh: 0.9 }, 'snap'], [22, { p: 'koiScorpion', gh: 0.4 }], [26, { p: 'koiCrouch', gh: 0.3 }, 'o'],
      [28, { p: 'koiAxeW', gh: 0.6 }, 'o'], [31, { p: 'koiAxe', gh: 1 }, 'snap'], [37, 'koiAxe'], [44, { p: 'koiLand', gh: 0 }, 'o'], [56, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 4, box: [0, -80, 190, 80], dmg: 24, stun: 28, bstun: 10, kb: [0, 0], stop: 4, h: 'low', fx: 'koiTail', sfx: 'koiSweep' },
      { f: 10, n: 3, box: [-40, -80, 200, 80], dmg: 26, stun: 28, bstun: 10, kb: [0, 0], stop: 4, h: 'low', fx: 'koiTail', sfx: 'koiSweep' },
      { f: 18, n: 3, box: [-80, -240, 220, 240], dmg: 22, stun: 32, bstun: 10, kb: [0, -620], akb: [0, -620], stop: 4, h: 'mid', fx: 'koiTail', sfx: 'koiTail' },
      { f: 31, n: 4, box: [-80, -340, 240, 340], dmg: 58, stun: 36, bstun: 16, kb: [100, 950], akb: [120, 1100], gb: true, stop: 10, h: 'high', fx: 'koiHeavy', sfx: 'koiHeavy', big: 2 },
    ],
    noPush: [2, 30],
    ev: [[3, 'koiSlideFx'], [10, 'koiSweepFx'], [18, 'koiTailUpFx'], [31, 'koiSplashFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 70, 560);
      if (!koiCanHold(F, O)) return;
      // desliza até debaixo dele
      if (f >= 3 && f <= 12) chaseTo(F, O, 36, 520);
      if (f >= 4 && f <= 17) koiPin(M, F, O, f, 4, 17, 'hitLow');
      // a cauda o leva para o alto e ele fica lá um instante; depois cai na batida
      if (f >= 19 && f <= 30) koiHoldAt(O, F.x + F.face * 50, lerp(-60, -230, Ease.o(Math.min(1, (f - 18) / 7))), 0.5, 'koiSwept');
      if (f >= 13 && f <= 30) F.vx = 0;
    },
    cancel: ['X'], cw: [35, 52],
  },

  // ================= leve ↑ =================
  LU2: {
    name: 'Barbatana que Persegue', s: 7, a: 4, r: 19, landEnds: true, landLag: 6,
    anim: [[0, 'koiFinTop'], [2, { p: 'koiCrouch', gh: 0.2 }, 'o'], [4, { p: 'koiTuck', gh: 0.6 }, 'o'], [7, { p: 'koiFinUp2', gh: 0.8 }, 'snap'], [11, { p: 'koiFinUp2', gh: 0.3 }], [20, { p: 'koiFall', gh: 0 }, 'sine'], [30, 'koiFall']],
    script(M, F, O, f) {
      if (f === 3) leapAfter(F, O, -800, 440);
      if (f >= 3 && f <= 10) chaseTo(F, O, 60, 520);
    },
    hits: [{ f: 7, n: 4, seg: KOI_HAND, pad: 26, dmg: 30, stun: 26, bstun: 12, kb: [60, -760], akb: [50, -780], stop: 4, h: 'mid', fx: 'koiSlap', sfx: 'koiSlap' }],
    ev: [[3, 'koiFloorTouch']],
  },
  // salto da queda-d'água: sobe com o rival dentro de um jato vertical, vira no topo e desce de cabeça
  LCU: {
    name: 'Salto da Queda-d\'Água', s: 3, a: 25, r: 24, multi: true, landEnds: true, landLag: 10,
    anim: [
      [0, 'koiFinUp2'], [1, { p: 'koiAirPalmW', gh: 0.3 }, 'o'], [3, { p: 'koiAirPalm', gh: 0.8 }, 'snap'], [5, { p: 'koiJetUp', gh: 0.8 }, 'o'], [13, { p: 'koiJetUp', gh: 1, ln: -8 }, 'sine'],
      [16, { p: 'koiFlipTop', rot: 90, gh: 0.6 }, 'o'], [20, { p: 'koiFlipTop', rot: 180, gh: 0.5 }, 'sine'], [24, { p: 'koiDive', rot: 210, gh: 1, glow: 1 }, 'o'],
      [28, { p: 'koiDive', rot: 250, gh: 1 }, 'snap'], [34, { p: 'koiDive', rot: 270, gh: 0.4 }], [42, { p: 'koiFall', rot: 360, gh: 0 }, 'sine'], [52, { p: 'koiFall', rot: 360 }],
    ],
    hits: [
      { f: 3, n: 3, seg: KOI_HAND, pad: 30, dmg: 22, stun: 30, kb: [20, -300], akb: [20, -300], stop: 3, h: 'mid', fx: 'koiSlap', sfx: 'koiSlap' },
      { f: 8, n: 3, box: [-40, -200, 200, 260], dmg: 18, stun: 30, kb: [0, 0], akb: [0, -10], stop: 3, h: 'mid', fx: 'koiSplash', sfx: 'koiSplash' },
      { f: 13, n: 3, box: [-40, -200, 200, 260], dmg: 18, stun: 30, kb: [0, 0], akb: [0, -10], stop: 3, h: 'mid', fx: 'koiSplash', sfx: 'koiSplash' },
      { f: 28, n: 4, box: [-60, -180, 240, 300], dmg: 62, stun: 36, kb: [120, 950], akb: [120, 1100], gb: true, stop: 10, h: 'high', fx: 'koiHeavy', sfx: 'koiHeavy', big: 2 },
    ],
    ev: [[3, 'koiStrokeFx'], [5, 'koiJetColumn'], [16, 'koiFlipFx'], [28, 'koiPlungeFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 60, 520);
      if (!koiCanHold(F, O)) return;
      if (koiCarryFresh(F, f, 4, 14)) F.koiTopY = Math.min(F.y - 300, -340);
      koiCarry(F, O, f, 4, 14, F.koiTopY || -340, 58, -50, 'o');
      if (f >= 15 && f <= 22) { koiGoTo(F, F.x, (F.koiTopY || -340) - 40 * Math.sin(Math.PI * (f - 14) / 8)); koiHoldAt(O, O.x, O.y, 0.3, 'koiSwept'); }
      if (f >= 23 && f <= 30) {
        const u = (f - 22) / 8;
        koiGoTo(F, F.x + F.face * 4, lerp((F.koiTopY || -340) - 20, -10, Ease.i2(u)));
        if (f <= 27) koiHoldAt(O, F.x + F.face * 56, Math.min(-2, F.y + 60), 0.5, 'airHit');
      }
    },
    cancel: ['X'], cw: [31, 48],
  },

  // ================= leve ← =================
  LB2: {
    name: 'Puxada de Remanso', s: 8, a: 4, r: 17,
    anim: [[0, 'koiTurnBack'], [3, { p: 'koiTurnW', gh: 0.2 }, 'o'], [8, { p: 'koiTurn2', gh: 0.8 }, 'snap'], [11, { p: 'koiTurn2', gh: 0.3 }], [17, { p: 'koiTurnBack', gh: 0.2 }, 'o'], [29, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [3, 560], [8, 160], [10, 0], [14, -120], [18, 0]],
    hits: [{ f: 8, n: 4, seg: KOI_ELB, pad: 22, dmg: 28, stun: 26, bstun: 12, kb: [0, 0], pullTo: 84, stop: 4, h: 'mid', fx: 'koiSlap', sfx: 'koiSlap' }],
    ev: [[3, 'koiStrokeFx']],
  },
  // duas cores: as duas carpas fecham um círculo em volta do rival; ele atravessa pelo meio girando e sai do outro lado,
  // e o círculo estoura
  LCB: {
    name: 'Duas Cores', s: 3, a: 25, r: 26, multi: true,
    anim: [
      [0, 'koiTurn2'], [1, { p: 'koiSlapW', gh: 0.2 }, 'o'], [3, { p: 'koiSlap', gh: 0.8 }, 'snap'], [5, { p: 'koiSpinLow', turn: 0.4, gh: 0.6 }, 'o'],
      [8, { p: 'koiSpinLow', turn: 1, gh: 1 }, 'l'], [11, { p: 'koiSpinLow', turn: 1.6, gh: 1 }, 'l'], [14, { p: 'koiSpinLow', turn: 2.2, gh: 1 }, 'l'], [17, { p: 'koiSpinLow', turn: 3, gh: 0.6 }, 'o'],
      [20, { p: 'koiDeepW', turn: 3, gh: 0.4 }, 'o'], [24, { p: 'koiBurst', turn: 3, gh: 1 }, 'snap'], [30, { p: 'koiBurst', turn: 3 }], [40, { p: 'koiSlapEnd', turn: 3, gh: 0 }, 'o'], [54, { p: 'ready', turn: 3 }, 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: KOI_HAND, pad: 24, dmg: 22, stun: 30, bstun: 10, kb: [0, 0], stop: 3, h: 'mid', fx: 'koiSlap', sfx: 'koiSlap' },
      { f: 8, n: 3, box: [-130, -200, 260, 200], dmg: 18, stun: 30, bstun: 10, kb: [0, 0], stop: 3, h: 'mid', fx: 'koiCarpHit', sfx: 'koiSplash' },
      { f: 14, n: 3, box: [-130, -200, 260, 200], dmg: 18, stun: 30, bstun: 10, kb: [0, 0], stop: 3, h: 'mid', fx: 'koiCarpHit', sfx: 'koiSplash' },
      { f: 24, n: 4, box: [-20, -210, 230, 210], dmg: 64, stun: 36, bstun: 16, kb: [940, -260], akb: [940, -280], wb: true, stop: 10, h: 'mid', fx: 'koiCarpBurst', sfx: 'koiHeavy', big: 2 },
    ],
    noPush: [4, 23],
    ev: [[3, 'koiStrokeFx'], [5, 'koiRingFx'], [24, 'koiRingBurst']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 80, 560);
      if (!koiCanHold(F, O)) return;
      koiPin(M, F, O, f, 4, 23, 'cineSpin');
      koiThrough(M, F, O, f, 6, 16, 96);
      if (f >= 17 && f <= 20) koiFaceO(F, O);
      if (f >= 21 && f <= 24) F.vx = F.face * 160;
    },
    cancel: ['X'], cw: [28, 50],
  },

  // ================= chute parado =================
  K2: {
    name: 'Joelho Duplo', s: 7, a: 4, r: 17,
    anim: [[0, 'koiKnee'], [3, { p: 'koiKneeW', fB: [20, -30], fF: [30, 0] }, 'o'], [7, { p: 'koiKnee2', gh: 0.7 }, 'snap'], [11, { p: 'koiKnee2', gh: 0.3 }], [18, { p: 'koiKneeW', gh: 0 }, 'o'], [28, 'ready', 'sine']],
    vel: [[0, 0], [3, 320], [8, 140], [11, 0]],
    hits: [{ f: 7, n: 4, seg: KOI_HEEL_HIP, pad: 22, dmg: 40, stun: 23, bstun: 13, kb: [340, 0], stop: 5, h: 'mid', fx: 'koiSlap', sfx: 'koiSlap' }],
    ev: [[7, 'koiKickArc']],
  },
  // rabanadas: cinco chutes de cauda, um de cada lado, girando; o respingo abre em leque a cada batida
  KC: {
    name: 'Rabanadas', s: 3, a: 27, r: 22, multi: true,
    anim: [
      [0, 'koiKnee2'], [1, { p: 'koiTailKickW', turn: 0, gh: 0.2 }, 'o'], [3, { p: 'koiWhipKick', turn: 0, gh: 0.8 }, 'snap'], [6, { p: 'koiTailKickW', turn: 0.6, gh: 0.5 }, 'o'],
      [8, { p: 'koiWhipKickB', turn: 1, gh: 0.8 }, 'snap'], [11, { p: 'koiTailKickW', turn: 1.6, gh: 0.5 }, 'o'], [13, { p: 'koiWhipKick', turn: 2, gh: 0.8 }, 'snap'],
      [16, { p: 'koiTailKickW', turn: 2.6, gh: 0.5 }, 'o'], [18, { p: 'koiWhipKickB', turn: 3, gh: 0.8 }, 'snap'], [22, { p: 'koiTailKickW', turn: 3.5, hip: [-10, -84], gh: 0.4 }, 'o'],
      [26, { p: 'koiBreakKick', turn: 4, gh: 1 }, 'snap'], [31, { p: 'koiBreakKick', turn: 4 }], [39, { p: 'koiTailKickEnd', turn: 4, gh: 0 }, 'o'], [52, { p: 'ready', turn: 4 }, 'sine'],
    ],
    hits: [
      { f: 3, n: 2, seg: KOI_LEG, pad: 24, dmg: 20, stun: 24, bstun: 10, kb: [40, 0], stop: 3, h: 'mid', fx: 'koiTail', sfx: 'koiTail' },
      { f: 8, n: 2, box: [-20, -170, 180, 170], dmg: 18, stun: 24, bstun: 9, kb: [0, 0], stop: 3, h: 'mid', fx: 'koiTail', sfx: 'koiTail' },
      { f: 13, n: 2, box: [-20, -170, 180, 170], dmg: 18, stun: 24, bstun: 9, kb: [0, 0], stop: 3, h: 'mid', fx: 'koiTail', sfx: 'koiTail' },
      { f: 18, n: 2, box: [-20, -170, 180, 170], dmg: 18, stun: 26, bstun: 9, kb: [0, 0], stop: 3, h: 'mid', fx: 'koiTail', sfx: 'koiTail' },
      { f: 26, n: 4, seg: KOI_LEG_HIP, pad: 30, dmg: 60, stun: 36, bstun: 16, kb: [920, -360], akb: [920, -380], wb: true, stop: 10, h: 'mid', fx: 'koiTail', sfx: 'koiHeavy', big: 2 },
    ],
    noPush: [4, 25],
    ev: [[3, 'koiFanFx'], [8, 'koiFanFx'], [13, 'koiFanFx'], [18, 'koiFanFx'], [26, 'koiTailSlapFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 84, 560);
      if (!koiCanHold(F, O)) return;
      koiPin(M, F, O, f, 4, 25, 'hitMid');
      if (f >= 4 && f <= 22) chaseTo(F, O, 80, 240);
      if (f >= 24 && f <= 27) F.vx = F.face * 280;
    },
    cancel: ['X'], cw: [30, 48],
  },

  // ================= chute → =================
  KF2: {
    name: 'Cauda Avante', s: 7, a: 5, r: 18,
    anim: [[0, 'koiTailKick'], [3, { p: 'koiTailKickW', gh: 0.3 }, 'o'], [7, { p: 'koiFlyTail', gh: 0.8 }, 'snap'], [12, { p: 'koiFlyTail', gh: 0.3 }], [19, { p: 'koiLand', gh: 0 }, 'o'], [30, 'ready', 'sine']],
    vel: [[0, 0], [3, 780], [10, 520], [14, 0]],
    impulse: [[4, -420]],
    hits: [{ f: 7, n: 5, seg: [KOI_LEG, KOI_HEEL], pad: 22, dmg: 40, stun: 22, bstun: 13, kb: [380, 0], akb: [380, -200], stop: 5, h: 'mid', fx: 'koiTail', sfx: 'koiTail' }],
    ev: [[3, 'koiRunStart'], [7, 'koiKickArc']],
  },
  // rio acima: três chutes avançando contra uma corrente que vem de frente; o último rompe a corrente
  KCF: {
    name: 'Rio Acima', s: 3, a: 26, r: 24, multi: true,
    anim: [
      [0, 'koiFlyTail'], [1, { p: 'koiUpstreamW', gh: 0.3 }, 'o'], [3, { p: 'koiUpstream', gh: 0.8 }, 'snap'], [7, { p: 'koiUpstreamW', gh: 0.3 }, 'o'],
      [12, { p: 'koiUpstream', gh: 0.8, hip: [14, -80] }, 'snap'], [16, { p: 'koiUpstreamW', gh: 0.3, hd: -18 }, 'o'], [19, { p: 'koiUpstreamW', hip: [-14, -72], gh: 0.6, glow: 0.8 }, 'sine'],
      [22, { p: 'koiBreakKick', gh: 1 }, 'snap'], [28, 'koiBreakKick'], [38, { p: 'koiTailKickEnd', gh: 0 }, 'o'], [52, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: KOI_LEG_HIP, pad: 28, dmg: 26, stun: 32, bstun: 10, kb: [40, 0], stop: 4, h: 'mid', fx: 'koiTail', sfx: 'koiTail' },
      { f: 12, n: 3, box: [0, -180, 190, 180], dmg: 28, stun: 32, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'koiTail', sfx: 'koiTail' },
      { f: 22, n: 4, box: [-10, -200, 220, 200], dmg: 74, stun: 36, bstun: 16, kb: [1000, -280], akb: [1000, -300], wb: true, stop: 10, h: 'mid', fx: 'koiHeavy', sfx: 'koiHeavy', big: 2 },
    ],
    noPush: [4, 24],
    ev: [[1, 'koiCurrentFx'], [3, 'koiKickArc'], [12, 'koiKickArc'], [22, 'koiCurrentBreak']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 84, 620);
      if (!koiCanHold(F, O)) return;
      if (f >= 4 && f <= 21) { koiShove(F, O, 2.4); koiPin(M, F, O, f, 4, 21, 'hitMid'); chaseTo(F, O, 82, 260); }
      if (f >= 20 && f <= 23) F.vx = F.face * 360;
    },
    cancel: ['X'], cw: [27, 48],
  },

  // ================= chute ↓ =================
  KD2: {
    name: 'Lodo que Ergue', s: 5, a: 4, r: 17,
    anim: [[0, 'koiSweep'], [2, { p: 'koiScoopW', gh: 0.2 }, 'o'], [5, { p: 'koiScoop', gh: 0.8 }, 'snap'], [9, { p: 'koiScoop', gh: 0.3 }], [16, { p: 'koiScoopW', gh: 0 }, 'o'], [26, 'ready', 'sine']],
    vel: [[0, 0], [2, 340], [6, 60], [8, 0]],
    hits: [{ f: 5, n: 4, seg: KOI_LEG, pad: 24, dmg: 38, stun: 26, bstun: 12, kb: [80, -460], akb: [70, -440], stop: 5, h: 'low', fx: 'koiTail', sfx: 'koiSweep' }],
    ev: [[5, 'koiKickArc']],
  },
  // pedra do fundo: a rasteira derruba e segura; ele pisa duas vezes no rival caído e salta de cima dele, cravando
  KCD: {
    name: 'Pedra do Fundo', s: 3, a: 25, r: 26, multi: true, landEnds: true, landLag: 10,
    anim: [
      [0, 'koiScoop'], [1, { p: 'koiSweepW', gh: 0.3 }, 'o'], [3, { p: 'koiSweep', gh: 0.8 }, 'snap'], [6, { p: 'koiTuck', gh: 0.4 }, 'o'], [9, { p: 'koiStandOn', gh: 0.5 }, 'sine'],
      [11, { p: 'koiStampDown', gh: 0.8 }, 'snap'], [13, 'koiStandOn', 'o'], [15, { p: 'koiStampDown', gh: 0.8 }, 'snap'], [17, { p: 'koiCrouch', gh: 0.4 }, 'o'],
      [19, { p: 'koiPushOff', gh: 1 }, 'snap'], [26, { p: 'koiApex', gh: 0.4 }, 'o'], [36, { p: 'koiFall', gh: 0 }, 'sine'], [54, 'koiFall'],
    ],
    hits: [
      { f: 3, n: 3, box: [0, -90, 190, 90], dmg: 24, stun: 32, bstun: 10, kb: [0, 0], akb: [0, -100], stop: 4, h: 'low', fx: 'koiTail', sfx: 'koiSweep' },
      { f: 11, n: 2, box: [-70, -60, 140, 110], dmg: 22, stun: 32, bstun: 9, kb: [0, 0], akb: [0, -10], stop: 4, h: 'high', fx: 'koiHeavy', sfx: 'koiSlap' },
      { f: 15, n: 2, box: [-70, -60, 140, 110], dmg: 22, stun: 32, bstun: 9, kb: [0, 0], akb: [0, -10], stop: 4, h: 'high', fx: 'koiHeavy', sfx: 'koiSlap' },
      { f: 19, n: 4, box: [-90, -80, 180, 140], dmg: 64, stun: 36, bstun: 16, kb: [80, 1000], akb: [80, 1100], gb: true, stop: 10, h: 'high', fx: 'koiStone', sfx: 'koiHeavy', big: 2 },
    ],
    noPush: [4, 30],
    ev: [[3, 'koiSweepFx'], [11, 'koiStampFx'], [15, 'koiStampFx'], [19, 'koiPushOffFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 80, 620);
      if (!koiCanHold(F, O)) return;
      // o rival fica deitado e preso no fundo
      if (f >= 4 && f <= 19) koiHoldAt(O, O.x, -16, 0.4, 'koiPinned');
      // sobe em cima dele num pulinho e fica de pé ali
      if (f === 5) { F.koiPx0 = F.x; F.koiPy0 = F.y; }
      if (f >= 5 && f <= 9) { const u = (f - 4) / 5; koiGoTo(F, lerp(F.koiPx0, O.x, Ease.sine(u)), lerp(F.koiPy0, -64, u) - Math.sin(Math.PI * u) * 70); }
      if (f >= 10 && f <= 18) koiGoTo(F, O.x, f === 11 || f === 15 ? -48 : -64);
      // salta de cima dele: o empurrão o crava e o Koi sobe para trás
      if (f === 19) { F.vy = -980; F.vx = -F.face * 260; }
    },
    cancel: ['X'], cw: [24, 48],
  },

  // ================= chute ↑ =================
  KU2: {
    name: 'Salto da Carpa', s: 6, a: 4, r: 18, landEnds: true, landLag: 8,
    anim: [[0, 'koiLeapKneeTop'], [2, { p: 'koiTuck', gh: 0.3 }, 'o'], [6, { p: 'koiAirUp', gh: 0.8 }, 'snap'], [10, { p: 'koiAirUp', gh: 0.3 }], [18, { p: 'koiFall', gh: 0 }, 'o'], [28, 'koiFall']],
    script(M, F, O, f) { if (f === 2) leapAfter(F, O, -1150, 260); },
    hits: [{ f: 6, n: 4, seg: KOI_LEG, pad: 24, dmg: 38, stun: 30, kb: [60, -760], akb: [60, -820], stop: 5, h: 'mid', fx: 'koiTail', sfx: 'koiTail' }],
    ev: [[2, 'koiTailUpFx']],
  },
  // escama por escama: o joelho lança; quatro chutes subindo, cada um solta escamas de luz, e o último crava
  KCU: {
    name: 'Escama por Escama', s: 3, a: 27, r: 24, multi: true, landEnds: true, landLag: 10,
    anim: [
      [0, 'koiAirUp'], [1, { p: 'koiTuck', gh: 0.3 }, 'o'], [3, { p: 'koiLeapKnee', gh: 0.8 }, 'snap'], [6, { p: 'koiTuck', gh: 0.4 }, 'o'], [8, { p: 'koiRiseKickA', gh: 0.9 }, 'snap'],
      [10, { p: 'koiTuck', gh: 0.4 }, 'o'], [12, { p: 'koiRiseKickB', gh: 0.9 }, 'snap'], [14, { p: 'koiTuck', gh: 0.4 }, 'o'], [16, { p: 'koiRiseKickA', gh: 0.9 }, 'snap'],
      [19, { p: 'koiAxeW', gh: 0.6 }, 'o'], [24, { p: 'koiAxeW', hd: -24, gh: 0.8, glow: 1 }, 'sine'], [26, { p: 'koiAxe', gh: 1 }, 'snap'], [33, { p: 'koiAxe', gh: 0.4 }], [42, { p: 'koiFall', gh: 0 }, 'sine'], [53, 'koiFall'],
    ],
    hits: [
      { f: 3, n: 3, seg: KOI_LEG_HIP, pad: 30, dmg: 22, stun: 30, kb: [20, -300], akb: [20, -300], stop: 4, h: 'mid', fx: 'koiTail', sfx: 'koiTail' },
      { f: 8, n: 2, box: [-20, -220, 200, 280], dmg: 18, stun: 30, kb: [0, 0], akb: [0, -10], stop: 3, h: 'mid', fx: 'koiScale', sfx: 'koiTail' },
      { f: 12, n: 2, box: [-20, -220, 200, 280], dmg: 18, stun: 30, kb: [0, 0], akb: [0, -10], stop: 3, h: 'mid', fx: 'koiScale', sfx: 'koiTail' },
      { f: 16, n: 2, box: [-20, -220, 200, 280], dmg: 18, stun: 30, kb: [0, 0], akb: [0, -10], stop: 3, h: 'mid', fx: 'koiScale', sfx: 'koiTail' },
      { f: 26, n: 4, box: [-40, -160, 230, 300], dmg: 60, stun: 36, kb: [120, 980], akb: [120, 1100], gb: true, stop: 10, h: 'high', fx: 'koiStone', sfx: 'koiHeavy', big: 2 },
    ],
    ev: [[3, 'koiKickArc'], [8, 'koiScaleFx'], [12, 'koiScaleFx'], [16, 'koiScaleFx'], [26, 'koiSplashFx']],
    script(M, F, O, f) {
      if (!koiCanHold(F, O)) return;
      if (koiCarryFresh(F, f, 4, 18)) F.koiTopY = Math.min(F.y - 260, -300);
      koiCarry(F, O, f, 4, 18, F.koiTopY || -300, 62, -30, 'sine');
      if (f >= 19 && f <= 24) { koiGoTo(F, F.x, (F.koiTopY || -300) - 30); koiHoldAt(O, F.x + F.face * 62, F.y + 10, 0.4, 'koiSwept'); }
      if (f >= 25 && f <= 30) koiGoTo(F, F.x + F.face * 2, lerp((F.koiTopY || -300) - 30, -10, Ease.i2((f - 24) / 6)));
    },
    cancel: ['X'], cw: [31, 48],
  },

  // ================= chute ← =================
  KB2: {
    name: 'Coice de Volta', s: 8, a: 4, r: 18,
    anim: [[0, { p: 'ready', turn: 2 }], [3, { p: 'koiMuleW', turn: 2.5 }, 'i2'], [8, { p: 'koiMule2', turn: 3, gh: 0.7 }, 'snap'], [12, { p: 'koiMule2', turn: 3.1, gh: 0.3 }], [20, { p: 'ready', turn: 4, gh: 0 }, 'o'], [30, { p: 'ready', turn: 4 }]],
    vel: [[0, 0], [3, 640], [8, 120], [10, 0]],
    hits: [{ f: 8, n: 4, seg: [KOI_LEG, KOI_HEEL], pad: 26, dmg: 36, stun: 24, bstun: 15, kb: [0, 0], pullTo: 86, stop: 5, h: 'mid', fx: 'koiScale', sfx: 'koiTail' }],
    ev: [[8, 'koiScaleFx']],
  },
  // volta das duas carpas: segura o rival e os dois giram entre as carpas; trocam de lado e sai o coice
  KCB: {
    name: 'Volta das Duas Carpas', s: 3, a: 31, r: 26, multi: true,
    anim: [
      [0, { p: 'ready', turn: 0 }], [1, { p: 'koiKneeW', gh: 0.2 }, 'o'], [3, { p: 'koiKnee', gh: 0.8 }, 'snap'], [6, { p: 'koiGrab', gh: 0.4 }, 'o'], [9, { p: 'koiSwing', gh: 0.7 }, 'sine'],
      [12, { p: 'koiSwing', hip: [-12, -84], gh: 1 }, 'sine'], [16, { p: 'koiSwing', gh: 0.8 }, 'sine'], [19, { p: 'koiSwing', hip: [-12, -84], gh: 1 }, 'sine'], [24, { p: 'koiGrab', gh: 0.4 }, 'o'],
      [27, { p: 'koiMuleW', turn: 0.5, gh: 0.4 }, 'i2'], [31, { p: 'koiMule', turn: 1, gh: 1, glow: 1 }, 'snap'], [36, { p: 'koiMule', turn: 1.1 }], [46, { p: 'ready', turn: 2, gh: 0 }, 'o'], [60, { p: 'ready', turn: 2 }, 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: KOI_LEG_HIP, pad: 24, dmg: 24, stun: 32, bstun: 12, kb: [0, 0], stop: 4, h: 'mid', fx: 'koiSlap', sfx: 'koiSlap' },
      { f: 12, n: 3, box: [-60, -200, 220, 220], dmg: 18, stun: 34, bstun: 10, kb: [0, 0], akb: [0, -10], stop: 4, h: 'mid', fx: 'koiCarpHit', sfx: 'koiSplash' },
      { f: 19, n: 3, box: [-60, -200, 220, 220], dmg: 18, stun: 34, bstun: 10, kb: [0, 0], akb: [0, -10], stop: 4, h: 'mid', fx: 'koiCarpHit', sfx: 'koiSplash' },
      { f: 31, n: 4, box: [-20, -200, 220, 220], dmg: 66, stun: 36, bstun: 16, kb: [1020, -300], akb: [1020, -320], wb: true, stop: 10, h: 'mid', fx: 'koiScale', sfx: 'koiHeavy', big: 2 },
    ],
    noPush: [6, 30],
    ev: [[3, 'koiKickArc'], [6, 'koiRingFx'], [12, 'koiCarpDart'], [19, 'koiCarpDart'], [31, 'koiScaleFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 84, 560);
      if (!koiCanHold(F, O)) return;
      if (f >= 4 && f <= 8) koiPin(M, F, O, f, 4, 8, 'hitMid');
      if (f === 9) {
        const lim = koiLim(), d = clamp(Math.abs(O.x - F.x) / 2, 56, 80);
        F.koiCx = clamp((F.x + O.x) / 2, -lim + d, lim - d); F.koiCd = d; F.koiCs = sgn(F.x - O.x) || -F.face;
      }
      if (f >= 9 && f <= 26 && F.koiCs) {
        // meia volta dos dois em volta do ponto do meio: ele vai para o lugar do rival e o rival para o dele
        const u = Ease.io((f - 8) / 18), a = Math.PI * u, c = Math.cos(a), h = Math.sin(a) * 70;
        koiGoTo(F, F.koiCx + F.koiCs * c * F.koiCd, -h * 0.4);
        F.noPush = 1;
        koiHoldAt(O, F.koiCx - F.koiCs * c * F.koiCd, -10 - h, 0.6, 'koiSwept');
        if (Math.abs(O.x - F.x) > 10) koiFaceO(F, O);
      }
      if (f >= 27 && f <= 30) { koiFaceO(F, O); koiHoldAt(O, F.x + F.face * 70, -40, 0.5, 'airHit'); }
    },
    cancel: ['X'], cw: [35, 54],
  },
});

// ---------- cadastro ----------
// o kit inteiro está pronto: só agora o Koi entra no elenco compilado (buildRoster)
CHAR_DEFS.koi = KOI_DEF;
