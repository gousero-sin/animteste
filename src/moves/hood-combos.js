// Chapeuzinho Verde — sequências de leve e de chute (etapa 2 e combo fluido de cada direção). Cada combo é uma cena do
// guia, e no fim o kit inteiro é cadastrado em CHAR_DEFS.hood.
// Leve: → Ponte de Pedras Lunares (pedras de meia-lua acendem sob cada passo; a última vira crescente e arremessa);
// ↓ Anel de Fadas (cogumelos brotam em roda e ele cai sentado); ↑ Vagalumes do Morro (os vagalumes o erguem devagar e,
// com as palmas dela, viram a constelação de três estrelas: três marcas); ← Travessura de Amora (a gata some numa fresta,
// mia atrás dele, a guarda racha em folhas e a dona entra pela frente).
// Chute: parado Botas da Floresta (cinco chutes, a capa em sino e o anel de meias-luas); → Cervo de Luar (o cervo
// espectral corre ao lado e as galhadas o levam rente ao chão); ↓ Laço do Juramento (a raiz prende o pé e ela puxa como
// corda); ↑ Salto de Amora (a gata usa o joelho da dona de trampolim e cai com as patas); ← Caminho Escondido (a Raposa
// Branca dá a volta, o anel de folhas e luar, o coice o manda para dentro e ele se perde de costas).
// Combos não geram ecos.
'use strict';

// leva o rival junto de x0 a x1 (arrasto da raiz, a ponte), de pé
function chvDrag(F, O, f, f0, f1, x1) {
  if (f < f0 || f > f1) return;
  if (f === f0 || F.chvDf !== f - 1) F.chvDx0 = O.x;
  F.chvDf = f;
  const u = Ease.io((f - f0 + 1) / (f1 - f0 + 1));
  O.x = clamp(lerp(F.chvDx0, x1, u), -chvLim(), chvLim()); O.vx = 0; O.noPush = 1;
  O.stunT = Math.max(O.stunT, O.sf + 8);
}

Object.assign(HOOD_DEF.poses, chvPoses({
  // ---------- etapas 2 ----------
  chvStoneNext: { hip: [28, -76], ln: 22, hd: -10, hF: [58, -10], hB: [-34, 12], fF: [-4, 0], fB: [62, -6], pl: 28, pa: 0, aux: 2, glow: 0.6 },
  chvSwarm: { hip: [4, -86], ln: -8, hd: -24, hF: [36, -50], hB: [18, -52], fF: [32, 0], fB: [-24, -4], pl: 30, pa: -90, aux: 0, glow: 0.9 },
  chvCapPull: { hip: [-10, -78], ln: -12, hd: 2, hF: [52, -18], hB: [-30, 10], fF: [30, 0], fB: [-34, 0], pl: 20, pa: 170, aux: 1, glow: 0.6 },
  chvKnee2: { hip: [10, -84], ln: -14, hd: -4, hF: [26, -2], hB: [-34, 4], fF: [-20, 0], fB: [78, -46] },
  chvMossSlide: { hip: [20, -40], ln: 34, hd: -10, hF: [34, 40], hB: [-30, 14], fF: [100, -6], fB: [-26, 0], glow: 0.3 },
  // ---------- combos ----------
  // a ponte: um passo por pedra, uma palma por pedra; a última fica de pé como crescente
  chvBridgeA: { hip: [22, -78], ln: 16, hd: -8, hF: [56, -6], hB: [-30, 12], fF: [52, -2], fB: [-24, 0], pl: 24, pa: 0, aux: 2, glow: 0.6 },
  chvBridgeB: { hip: [22, -78], ln: 16, hd: -8, hF: [-6, 16], hB: [54, -8], fF: [-20, 0], fB: [50, -4], glow: 0.6, aux: 4 },
  chvBridgeThrow: { hip: [26, -74], ln: 28, hd: -12, hF: [58, -24], hB: [46, -14], fF: [60, 0], fB: [-30, -4], pl: 50, pa: -20, aux: 2, glow: 1 },
  // anel de fadas: ajoelhada, os dedos tocam o chão em volta
  chvFairyA: { hip: [14, -44], ln: 40, hd: -10, hF: [48, 40], hB: [-24, 14], fF: [52, 0], fB: [-42, 0], pl: 14, pa: 70, aux: 1, glow: 0.5 },
  chvFairyB: { hip: [14, -44], ln: 40, hd: -10, hF: [-14, 26], hB: [48, 42], fF: [52, 0], fB: [-42, 0], glow: 0.5 },
  chvFairyRise: { hip: [10, -82], ln: -4, hd: -14, hF: [50, -30], hB: [40, -38], fF: [38, 0], fB: [-28, 0], aux: 1, glow: 1 },
  // vagalumes do morro: as palmas para o alto e as palmas batendo
  chvLift: { hip: [-2, -84], ln: -8, hd: -24, hF: [40, -46], hB: [22, -50], fF: [26, 0], fB: [-24, 0], pl: 30, pa: -80, aux: 0, glow: 0.8 },
  chvClapW: { hip: [-2, -84], ln: -10, hd: -26, hF: [50, -40], hB: [-40, -40], fF: [26, 0], fB: [-24, 0], glow: 0.6 },
  chvClap: { hip: [2, -86], ln: -6, hd: -28, hF: [24, -54], hB: [20, -54], fF: [26, 0], fB: [-24, 0], glow: 1 },
  // travessura: ela olha a gata, depois entra com as duas palmas
  chvWatch: { hip: [-6, -82], ln: 4, hd: 6, hF: [30, -4], hB: [-14, 20], fF: [22, 0], fB: [-24, 0], glow: 0.3 },
  chvTwinPalm: { hip: [18, -78], ln: 18, hd: -10, hF: [58, -16], hB: [50, -6], fF: [46, 0], fB: [-26, -2], pl: 30, pa: -10, aux: 0, glow: 1 },
  // botas da floresta: chutes trocando de perna com a capa girando
  chvSpinKickA: { hip: [4, -84], ln: -20, hd: 0, hF: [16, 4], hB: [-38, -6], fF: [86, -54], fB: [-24, 0] },
  chvSpinKickB: { hip: [4, -84], ln: -20, hd: 0, hF: [16, 4], hB: [-38, -6], fF: [-24, 0], fB: [86, -54] },
  chvMoonKick: { hip: [8, -90], ln: -26, hd: -14, hF: [30, -30], hB: [-36, -10], fF: [60, -136], fB: [-10, -8], glow: 1 },
  // cervo de luar: corre ao lado, chuta e se agacha enquanto as galhadas levam o rival
  chvDeerRun: { hip: [14, -80], ln: 18, hd: -8, hF: [24, 18], hB: [-40, 6], fF: [30, -10], fB: [-30, -6] },
  chvDeerSend: { hip: [20, -70], ln: 26, hd: -10, hF: [56, -8], hB: [-40, -4], fF: [52, 0], fB: [-34, 0], aux: 1, glow: 1 },
  // laço do juramento: ajoelhada, puxa a raiz como corda
  chvRopeKneel: { hip: [-6, -44], ln: 6, hd: 6, hF: [40, 6], hB: [20, 4], fF: [30, 0], fB: [-38, -4], pl: 30, pa: 10, aux: 1, glow: 0.6 },
  chvRopePull: { hip: [-16, -46], ln: -14, hd: 10, hF: [18, -4], hB: [-6, -2], fF: [30, 0], fB: [-40, -4], pl: 40, pa: 0, aux: 1, glow: 1 },
  // salto de amora: o joelho de trampolim
  chvTramp: { hip: [0, -70], ln: 12, hd: -18, hF: [40, -30], hB: [-30, -20], fF: [26, -30], fB: [-30, 0], glow: 0.6 },
  chvPointUp: { hip: [4, -86], ln: -6, hd: -26, hF: [36, -52], hB: [-30, 0], fF: [26, 0], fB: [-26, 0], pl: 20, pa: -80, aux: 0, glow: 0.8 },
  // caminho escondido: aponta o caminho à raposa
  chvGuide: { hip: [-2, -84], ln: 2, hd: -6, hF: [52, -20], hB: [-26, 18], fF: [22, 0], fB: [-24, 0], pl: 20, pa: -30, aux: 4, glow: 0.6 },
}));

Object.assign(MOVES.hood, {
  // ================= leve → =================
  LF2: {
    name: 'Pedra Seguinte', s: 6, a: 3, r: 15,
    anim: [[0, 'chvStone2'], [2, { p: 'chvStoneW', gh: 0.3 }, 'o'], [6, { p: 'chvStoneNext', gh: 0.7 }, 'snap'], [9, { p: 'chvStoneNext', gh: 0.2 }], [16, { p: 'chvPalmEnd', gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 600], [7, 220], [10, 0]],
    hits: [{ f: 6, n: 3, seg: [CHV_HAND, CHV_SPELL], pad: 20, dmg: 24, stun: 21, bstun: 11, kb: [170, 0], stop: 4, h: 'mid', fx: 'chvMoon', sfx: 'chvLeaf' }],
    ev: [[2, 'chvStoneFx'], [6, 'chvBladeFx']],
  },
  LCF: {
    name: 'Ponte de Pedras Lunares', s: 3, a: 23, r: 24, multi: true,
    anim: [
      [0, 'chvStoneNext'], [1, { p: 'chvStoneW', gh: 0.3 }, 'o'], [3, { p: 'chvBridgeA', gh: 0.6 }, 'snap'], [6, 'chvStoneW', 'o'], [8, { p: 'chvBridgeB', gh: 0.6 }, 'snap'],
      [11, 'chvStoneW', 'o'], [13, { p: 'chvBridgeA', gh: 0.6 }, 'snap'], [17, { p: 'chvRuneW', gh: 0.3 }, 'o'], [22, { p: 'chvBridgeThrow', gh: 1 }, 'snap'],
      [28, { p: 'chvBridgeThrow', gh: 0.4 }], [36, { p: 'chvPalmEnd', gh: 0 }, 'o'], [50, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, box: [0, -170, 160, 170], dmg: 16, stun: 28, bstun: 10, kb: [40, 0], stop: 3, h: 'mid', fx: 'chvMoon', sfx: 'chvLeaf' },
      { f: 8, n: 3, box: [0, -170, 160, 170], dmg: 16, stun: 26, bstun: 9, kb: [0, 0], stop: 3, h: 'mid', fx: 'chvLily', sfx: 'chvLily' },
      { f: 13, n: 3, box: [0, -170, 160, 170], dmg: 18, stun: 28, bstun: 9, kb: [0, 0], stop: 3, h: 'mid', fx: 'chvMoon', sfx: 'chvLeaf' },
      { f: 22, n: 4, box: [-10, -190, 210, 190], dmg: 60, stun: 36, bstun: 16, kb: [940, -300], akb: [940, -320], wb: true, stop: 10, h: 'mid', fx: 'chvMoon', sfx: 'chvBlade', big: 2 },
    ],
    noPush: [4, 24],
    ev: [[1, 'chvBridgeStone', { n: 0 }], [6, 'chvBridgeStone', { n: 1 }], [11, 'chvBridgeStone', { n: 2 }], [17, 'chvBridgeRise'], [22, 'chvBridgeThrowFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 80, 560);
      if (!chvCanHold(F, O)) return;
      if (f >= 4 && f <= 20) { chvShove(F, O, 4); chvPin(M, F, O, f, 4, 20, 'hitMid'); chaseTo(F, O, 80, 420); }
    },
    cancel: ['X'], cw: [27, 46],
  },

  // ================= leve ↓ =================
  LD2: {
    name: 'Chapéu de Cogumelo', s: 6, a: 3, r: 15,
    anim: [[0, 'chvShroom'], [3, { p: 'chvShroomW', gh: 0.3 }, 'o'], [6, { p: 'chvShroom2', gh: 0.7 }, 'snap'], [9, 'chvShroom2'], [16, { p: 'chvShroomW', gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 280], [7, 0]],
    hits: [{ f: 6, n: 3, seg: CHV_BACKH, pad: 22, dmg: 26, stun: 21, bstun: 11, kb: [130, 0], stop: 4, h: 'low', fx: 'chvLeaf', sfx: 'chvLeaf' }],
    ev: [[6, 'chvShroomFx']],
  },
  LCD: {
    name: 'Anel de Fadas', s: 3, a: 25, r: 24, multi: true,
    anim: [
      [0, 'chvShroom2'], [1, { p: 'chvShroomW', gh: 0.3 }, 'o'], [3, { p: 'chvFairyA', gh: 0.6 }, 'snap'], [6, 'chvShroomW', 'o'], [9, { p: 'chvFairyB', gh: 0.6 }, 'snap'],
      [12, 'chvShroomW', 'o'], [15, { p: 'chvFairyA', gh: 0.6 }, 'snap'], [19, { p: 'chvFairyB', gh: 0.3 }, 'o'], [24, { p: 'chvFairyRise', gh: 1 }, 'snap'],
      [30, 'chvFairyRise'], [38, { p: 'chvReady', gh: 0 }, 'o'], [52, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, box: [0, -110, 170, 110], dmg: 14, stun: 28, bstun: 10, kb: [20, 0], stop: 3, h: 'low', fx: 'chvLeaf', sfx: 'chvLeaf' },
      { f: 9, n: 3, box: [0, -110, 170, 110], dmg: 14, stun: 28, bstun: 10, kb: [0, 0], stop: 3, h: 'low', fx: 'chvLeaf', sfx: 'chvLeaf' },
      { f: 15, n: 3, box: [0, -110, 170, 110], dmg: 16, stun: 28, bstun: 10, kb: [0, 0], stop: 3, h: 'low', fx: 'chvLily', sfx: 'chvLily' },
      { f: 24, n: 4, box: [0, -190, 190, 190], dmg: 52, stun: 34, bstun: 16, kb: [160, 0], akb: [160, -300], kd: true, stop: 10, h: 'low', fx: 'chvShroom', sfx: 'chvBloom', big: 2 },
    ],
    noPush: [3, 26],
    ev: [[3, 'chvFairyShroom', { n: 0 }], [9, 'chvFairyShroom', { n: 1 }], [15, 'chvFairyShroom', { n: 2 }], [19, 'chvFairyRing'], [24, 'chvFairyTrip']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 76, 560);
      if (!chvCanHold(F, O)) return;
      chvPin(M, F, O, f, 4, 23, 'hitLow');
      if (f >= 4 && f <= 23) chaseTo(F, O, 76, 260);
    },
    cancel: ['X'], cw: [28, 48],
  },

  // ================= leve ↑ =================
  LU2: {
    name: 'Enxame de Vagalumes', s: 6, a: 5, r: 15,
    anim: [[0, 'chvFly'], [2, { p: 'chvFlyW', gh: 0.2 }, 'o'], [6, { p: 'chvSwarm', gh: 0.7 }, 'snap'], [11, 'chvSwarm'], [16, { p: 'chvSwarm', gh: 0 }], [26, 'ready', 'sine']],
    vel: [[0, 0], [2, 200], [6, 0]],
    hits: [{ f: 6, n: 5, box: [0, -330, 150, 300], dmg: 28, stun: 26, bstun: 12, kb: [40, -620], akb: [40, -560], stop: 4, h: 'high', fx: 'chvStar', sfx: 'chvLeaf' }],
    ev: [[6, 'chvFirefly', { n: 2 }]],
  },
  LCU: {
    name: 'Vagalumes do Morro', s: 3, a: 27, r: 22, multi: true,
    anim: [
      [0, 'chvSwarm'], [1, { p: 'chvFlyW', gh: 0.2 }, 'o'], [3, { p: 'chvLift', gh: 0.6 }, 'snap'], [9, 'chvLift', 'sine'], [10, { p: 'chvLift', hF: [44, -54] }, 'snap'],
      [16, 'chvLift', 'sine'], [17, { p: 'chvLift', hB: [30, -56] }, 'snap'], [21, { p: 'chvClapW', gh: 0.4 }, 'o'], [26, { p: 'chvClap', gh: 1 }, 'snap'],
      [32, 'chvClap'], [40, { p: 'chvReady', gh: 0 }, 'o'], [52, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 4, box: [-10, -360, 200, 360], dmg: 18, stun: 30, kb: [0, -300], akb: [0, -300], stop: 3, h: 'mid', fx: 'chvStar', sfx: 'chvLeaf' },
      { f: 10, n: 3, box: [-10, -420, 200, 420], dmg: 14, stun: 30, kb: [0, 0], akb: [0, -10], stop: 3, h: 'mid', fx: 'chvStar', sfx: 'chvLeaf' },
      { f: 17, n: 3, box: [-10, -420, 200, 420], dmg: 14, stun: 30, kb: [0, 0], akb: [0, -10], stop: 3, h: 'mid', fx: 'chvStar', sfx: 'chvLeaf' },
      { f: 26, n: 4, box: [-20, -460, 230, 460], dmg: 58, stun: 36, kb: [60, 200], akb: [60, 160], stop: 10, h: 'high', fx: 'chvConstellation', sfx: 'chvRune', big: 2, chvMark: 3 },
    ],
    ev: [[3, 'chvFireflyLift'], [21, 'chvClapFx'], [26, 'chvConstellationFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 80, 520);
      if (F.y < -2 && f >= 3) chvGoTo(F, F.x, lerp(F.y, 0, 0.35));
      if (!chvCanHold(F, O)) return;
      // os vagalumes o erguem devagar à frente dela
      if (f >= 4 && f <= 27) chvHoldAt(O, F.x + F.face * 96, lerp(-40, -230, Ease.o(Math.min(1, (f - 4) / 20))), 0.3, 'airHit');
    },
    cancel: ['X'], cw: [30, 48],
  },

  // ================= leve ← =================
  LB2: {
    name: 'Puxão de Capuz', s: 8, a: 4, r: 17,
    anim: [[0, 'chvTurnBack'], [3, { p: 'chvTurnW', gh: 0.2 }, 'o'], [8, { p: 'chvCapPull', gh: 0.7 }, 'snap'], [12, 'chvCapPull'], [18, 'chvReady', 'o'], [29, 'ready', 'sine']],
    vel: [[0, 0], [3, 200], [8, 0]],
    hits: [{ f: 8, n: 4, seg: [CHV_HAND, CHV_SPELL], pad: 24, dmg: 24, stun: 24, bstun: 12, kb: [0, 0], pullTo: 70, stop: 5, h: 'mid', fx: 'chvRoot', sfx: 'chvRoot' }],
    ev: [[8, 'chvVineWhip']],
  },
  LCB: {
    name: 'Travessura de Amora', s: 3, a: 26, r: 24, multi: true,
    anim: [
      [0, 'chvCapPull'], [2, { p: 'chvWatch', gh: 0.2 }, 'o'], [6, { p: 'chvWatch', hd: 14 }, 'sine'], [10, { p: 'chvWatch', hd: -4 }, 'sine'],
      [14, { p: 'chvRuneW', gh: 0.3 }, 'o'], [18, { p: 'chvTwinPalm', gh: 0.8 }, 'snap'], [21, { p: 'chvRuneW' }, 'o'], [24, { p: 'chvTwinPalm', gh: 1, hip: [24, -78] }, 'snap'],
      [31, 'chvTwinPalm'], [40, { p: 'chvPalmEnd', gh: 0 }, 'o'], [53, 'ready', 'sine'],
    ],
    hits: [
      { f: 6, n: 4, box: [0, -190, 220, 190], dmg: 20, stun: 30, bstun: 12, kb: [0, 0], g: 60, stop: 4, h: 'mid', fx: 'chvCat', sfx: 'chvMeow' },
      { f: 18, n: 3, box: [0, -180, 170, 180], dmg: 30, stun: 30, bstun: 12, kb: [0, 0], stop: 4, h: 'mid', fx: 'chvLeaf', sfx: 'chvLily' },
      { f: 24, n: 4, box: [0, -190, 190, 190], dmg: 50, stun: 34, bstun: 16, kb: [320, 0], stop: 10, h: 'mid', fx: 'chvMoon', sfx: 'chvBlade', big: 2 },
    ],
    noPush: [6, 26],
    ev: [[2, 'chvAmoraSlip'], [6, 'chvAmoraPounce'], [10, 'chvGuardLeaves'], [18, 'chvBladeFx'], [24, 'chvBladeFx']],
    script(M, F, O, f) {
      if (f <= 5 && !(F.hitMask & 1)) chaseTo(F, O, 92, 560);
      if (!chvCanHold(F, O)) return;
      // ele se vira para a gata que miou atrás dele; depois volta a encarar a dona
      if (f >= 7 && f <= 17) O.face = sgn(O.x - F.x) || -F.face;
      if (f === 18) O.face = sgn(F.x - O.x) || -F.face;
      chvPin(M, F, O, f, 7, 23, 'hitHigh');
      if (f >= 7 && f <= 23) chaseTo(F, O, 88, 240);
    },
    cancel: ['X'], cw: [29, 49],
  },

  // ================= chute parado =================
  K2: {
    name: 'Bota Trocada', s: 7, a: 4, r: 17,
    anim: [[0, 'chvBoot'], [3, { p: 'chvBootW', gh: 0.2 }, 'o'], [7, { p: 'chvKnee2', gh: 0.6 }, 'snap'], [11, 'chvKnee2'], [18, { p: 'chvBootEnd', gh: 0 }, 'o'], [28, 'ready', 'sine']],
    vel: [[0, 0], [3, 280], [8, 0]],
    hits: [{ f: 7, n: 4, seg: ['hip', 'kB', 'fB'], pad: 20, dmg: 30, stun: 21, bstun: 12, kb: [200, 0], stop: 5, h: 'mid', fx: 'chvLeaf', sfx: 'chvBoot' }],
    ev: [[7, 'chvBootArc']],
  },
  KC: {
    name: 'Botas da Floresta', s: 3, a: 27, r: 22, multi: true,
    anim: [
      [0, 'chvKnee2'], [1, { p: 'chvBootW', gh: 0.2 }, 'o'], [3, { p: 'chvSpinKickA', gh: 0.6, turn: 0 }, 'snap'], [6, { p: 'chvBellW', turn: 0.5 }, 'o'],
      [8, { p: 'chvSpinKickB', gh: 0.6, turn: 1 }, 'snap'], [11, { p: 'chvBellW', turn: 1.5 }, 'o'], [13, { p: 'chvSpinKickA', gh: 0.6, turn: 2 }, 'snap'],
      [16, { p: 'chvBellW', turn: 2.5 }, 'o'], [18, { p: 'chvSpinKickB', gh: 0.6, turn: 3 }, 'snap'], [22, { p: 'chvHeelUpW', turn: 4 }, 'o'],
      [26, { p: 'chvMoonKick', gh: 1, turn: 4 }, 'snap'], [33, { p: 'chvHeelTop', turn: 4 }], [40, { p: 'chvReady', gh: 0, turn: 4 }, 'o'], [52, { p: 'ready', turn: 4 }, 'sine'],
    ],
    hits: [
      { f: 3, n: 3, box: [0, -170, 160, 170], dmg: 16, stun: 28, bstun: 10, kb: [30, 0], stop: 3, h: 'mid', fx: 'chvLeaf', sfx: 'chvBoot' },
      { f: 8, n: 3, box: [0, -170, 160, 170], dmg: 16, stun: 28, bstun: 10, kb: [0, 0], stop: 3, h: 'mid', fx: 'chvLeaf', sfx: 'chvBoot' },
      { f: 13, n: 3, box: [0, -170, 160, 170], dmg: 18, stun: 28, bstun: 10, kb: [0, 0], stop: 3, h: 'mid', fx: 'chvLeaf', sfx: 'chvBoot' },
      { f: 18, n: 3, box: [0, -170, 160, 170], dmg: 20, stun: 28, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'chvLeaf', sfx: 'chvBoot' },
      { f: 26, n: 4, box: [-10, -260, 190, 260], dmg: 48, stun: 34, kb: [100, -1040], akb: [100, -1000], stop: 10, h: 'mid', fx: 'chvMoon', sfx: 'chvBoot', big: 2 },
    ],
    noPush: [3, 25],
    ev: [[3, 'chvBellSpin'], [8, 'chvBellSpin'], [13, 'chvBellSpin'], [18, 'chvBellSpin'], [26, 'chvMoonRing']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 80, 560);
      if (!chvCanHold(F, O)) return;
      chvPin(M, F, O, f, 4, 25, 'hitMid');
      if (f >= 4 && f <= 25) chaseTo(F, O, 80, 260);
    },
    cancel: ['X'], cw: [30, 48],
  },

  // ================= chute → =================
  KF2: {
    name: 'Respingo de Riacho', s: 7, a: 5, r: 18,
    anim: [[0, 'chvStepKick'], [3, { p: 'chvStepKickW', gh: 0.2 }, 'o'], [7, { p: 'chvStepKick2', gh: 0.6 }, 'snap'], [12, 'chvStepKick2'], [20, { p: 'chvBootEnd', gh: 0 }, 'o'], [30, 'ready', 'sine']],
    vel: [[0, 0], [3, 500], [8, 160], [11, 0]],
    hits: [{ f: 7, n: 5, seg: ['hip', 'kB', 'fB'], pad: 20, dmg: 32, stun: 23, bstun: 13, kb: [260, 0], stop: 5, h: 'mid', fx: 'chvLeaf', sfx: 'chvBoot' }],
    ev: [[3, 'chvStoneFx'], [7, 'chvBootArc']],
  },
  KCF: {
    name: 'Cervo de Luar', s: 3, a: 23, r: 26, multi: true,
    anim: [
      [0, 'chvStepKick2'], [1, { p: 'chvDeerRun', gh: 0.3 }, 'o'], [3, { p: 'chvStepKick', gh: 0.6 }, 'snap'], [7, { p: 'chvDeerRun', gh: 0.3 }, 'o'],
      [10, { p: 'chvStepKick2', gh: 0.6 }, 'snap'], [14, { p: 'chvDeerRun', gh: 0.4 }, 'o'], [20, { p: 'chvDeerSend', gh: 1 }, 'snap'], [28, 'chvDeerSend'],
      [38, { p: 'chvReady', gh: 0 }, 'o'], [52, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, box: [0, -170, 160, 170], dmg: 24, stun: 28, bstun: 10, kb: [40, 0], stop: 4, h: 'mid', fx: 'chvLeaf', sfx: 'chvBoot' },
      { f: 10, n: 3, box: [0, -170, 160, 170], dmg: 26, stun: 28, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'chvLeaf', sfx: 'chvBoot' },
      { f: 20, n: 4, box: [-20, -190, 230, 190], dmg: 62, stun: 36, bstun: 16, kb: [1000, 0], akb: [900, -200], kd: true, stop: 10, h: 'low', fx: 'chvDeer', sfx: 'chvXSpirit', big: 2 },
    ],
    noPush: [3, 23],
    ev: [[1, 'chvDeerCall'], [3, 'chvBootArc'], [10, 'chvBootArc'], [18, 'chvDeerCharge']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 80, 560);
      if (!chvCanHold(F, O)) return;
      if (f >= 4 && f <= 19) { chvShove(F, O, 3); chvPin(M, F, O, f, 4, 19, 'hitMid'); chaseTo(F, O, 80, 380); }
    },
    cancel: ['X'], cw: [27, 48],
  },

  // ================= chute ↓ =================
  KD2: {
    name: 'Musgo que Escorrega', s: 5, a: 5, r: 17,
    anim: [[0, 'chvSweep'], [2, { p: 'chvSweepW', gh: 0.2 }, 'o'], [5, { p: 'chvMossSlide', gh: 0.6 }, 'snap'], [10, 'chvMossSlide'], [18, { p: 'chvSweepW', gh: 0 }, 'o'], [27, 'ready', 'sine']],
    vel: [[0, 0], [2, 460], [8, 120], [10, 0]],
    hits: [{ f: 5, n: 5, seg: CHV_LEG, pad: 22, dmg: 28, stun: 22, bstun: 12, kb: [120, 0], stop: 5, h: 'low', fx: 'chvLeaf', sfx: 'chvBoot' }],
    ev: [[5, 'chvMossFx']],
  },
  KCD: {
    name: 'Laço do Juramento', s: 3, a: 25, r: 24, multi: true,
    anim: [
      [0, 'chvMossSlide'], [1, { p: 'chvSweepW', gh: 0.2 }, 'o'], [3, { p: 'chvSweep', gh: 0.6 }, 'snap'], [8, { p: 'chvRopeKneel', gh: 0.2 }, 'o'], [12, { p: 'chvRopeKneel', glow: 1 }, 'snap'],
      [16, 'chvRopePull', 'o'], [20, 'chvRopeKneel', 'o'], [24, { p: 'chvRopePull', gh: 0.6 }, 'snap'], [30, 'chvRopePull'], [40, { p: 'chvReady', gh: 0 }, 'o'], [52, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, box: [0, -100, 170, 100], dmg: 24, stun: 30, bstun: 10, kb: [30, 0], stop: 4, h: 'low', fx: 'chvLeaf', sfx: 'chvBoot' },
      { f: 12, n: 3, box: [0, -100, 220, 100], dmg: 20, stun: 30, bstun: 10, kb: [0, 0], stop: 4, h: 'low', fx: 'chvRoot', sfx: 'chvRoot' },
      { f: 24, n: 4, box: [0, -180, 220, 180], dmg: 54, stun: 40, bstun: 16, kb: [0, 0], pullTo: 70, stop: 10, h: 'low', fx: 'chvRoot', sfx: 'chvRoot', big: 2,
        onHit(M, A, D) { chvRoot(M, A, D, 40, false); if (D.st === 'hitstun') playAnim(D, 'chvRooted'); } },
    ],
    noPush: [3, 26],
    ev: [[3, 'chvMossFx'], [12, 'chvRootLasso'], [16, 'chvRootTug'], [24, 'chvRootTug']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 80, 560);
      if (!chvCanHold(F, O)) return;
      chvPin(M, F, O, f, 4, 23, 'hitLow');
      if (f >= 4 && f <= 11) chaseTo(F, O, 120, 240);
      if (f >= 13) F.vx = 0;
      // a raiz o arrasta de volta até ela
      chvDrag(F, O, f, 14, 23, F.x + F.face * 76);
    },
    cancel: ['X'], cw: [28, 48],
  },

  // ================= chute ↑ =================
  KU2: {
    name: 'Segunda Lua', s: 6, a: 4, r: 18, landEnds: true, landLag: 8,
    anim: [[0, 'chvHeelTop'], [2, { p: 'chvHeelUpW', gh: 0.2 }, 'o'], [6, { p: 'chvHeelUp2', gh: 0.7 }, 'snap'], [10, 'chvHeelUp2'], [18, { p: 'chvFall', gh: 0 }, 'sine'], [28, 'chvFall']],
    script(M, F, O, f) {
      if (f === 3) leapAfter(F, O, -760, 440);
      if (f >= 3 && f <= 9) chaseTo(F, O, 60, 520);
    },
    hits: [{ f: 6, n: 4, seg: ['hip', 'kB', 'fB'], pad: 24, dmg: 34, stun: 26, bstun: 12, kb: [60, -760], akb: [50, -780], stop: 4, h: 'mid', fx: 'chvMoon', sfx: 'chvBoot' }],
    ev: [[3, 'chvGroundTouch'], [6, 'chvHeelMoon']],
  },
  KCU: {
    name: 'Salto de Amora', s: 3, a: 23, r: 24, multi: true,
    anim: [
      [0, 'chvHeelUp2'], [1, { p: 'chvHeelUpW', gh: 0.2 }, 'o'], [3, { p: 'chvHeelUp', gh: 0.7 }, 'snap'], [8, { p: 'chvTramp', gh: 0.2 }, 'o'], [12, { p: 'chvTramp', hip: [0, -64], glow: 1 }, 'snap'],
      [16, { p: 'chvPointUp', gh: 0.3 }, 'o'], [22, { p: 'chvPointUp', gh: 0.8, glow: 1 }, 'snap'], [30, 'chvPointUp'], [40, { p: 'chvReady', gh: 0 }, 'o'], [50, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 4, box: [-10, -260, 190, 260], dmg: 28, stun: 30, kb: [20, -500], akb: [20, -500], stop: 4, h: 'mid', fx: 'chvMoon', sfx: 'chvBoot' },
      { f: 12, n: 4, box: [-10, -420, 220, 420], dmg: 20, stun: 30, kb: [0, 0], akb: [0, -10], stop: 4, h: 'mid', fx: 'chvCat', sfx: 'chvMeow' },
      { f: 22, n: 4, box: [-20, -460, 240, 460], dmg: 68, stun: 36, kb: [80, 900], akb: [80, 1050], gb: true, stop: 10, h: 'high', fx: 'chvCat', sfx: 'chvHiss', big: 2 },
    ],
    ev: [[3, 'chvHeelMoon'], [8, 'chvAmoraHop'], [12, 'chvAmoraLeap'], [22, 'chvAmoraPaws']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 70, 520);
      if (F.y < -2 && f >= 3) chvGoTo(F, F.x, lerp(F.y, 0, 0.3));
      if (!chvCanHold(F, O)) return;
      if (f >= 4 && f <= 21) chvHoldAt(O, F.x + F.face * 84, lerp(-80, -200, Ease.o(Math.min(1, (f - 4) / 10))), 0.4, 'airHit');
    },
    cancel: ['X'], cw: [27, 46],
  },

  // ================= chute ← =================
  KB2: {
    name: 'Coice de Volta', s: 8, a: 4, r: 18,
    anim: [[0, { p: 'chvMule', turn: 1 }], [3, { p: 'chvMuleW', turn: 0.6 }, 'i2'], [8, { p: 'chvMule2', turn: 1, gh: 0.6 }, 'snap'], [12, { p: 'chvMule2', turn: 1.1 }], [20, { p: 'ready', turn: 2 }, 'o'], [30, { p: 'ready', turn: 2 }, 'sine']],
    vel: [[0, 0], [3, 440], [8, 120], [10, 0]],
    hits: [{ f: 8, n: 4, seg: CHV_HEEL_HIP, pad: 22, dmg: 40, stun: 24, bstun: 14, kb: [380, 0], stop: 6, h: 'high', fx: 'chvLeaf', sfx: 'chvBoot', big: 1 }],
    ev: [[8, 'chvBootArc']],
  },
  KCB: {
    name: 'Caminho Escondido', s: 4, a: 30, r: 22, multi: true,
    anim: [
      [0, { p: 'chvMule2', turn: 0 }], [2, { p: 'chvMuleW', turn: 0.5 }, 'i2'], [4, { p: 'chvMule', turn: 1, gh: 0.6 }, 'snap'], [8, { p: 'chvGuide', turn: 2 }, 'o'],
      [12, { p: 'chvGuide', hd: -12, turn: 2 }, 'sine'], [20, { p: 'chvGuide', hd: 4, turn: 2 }, 'sine'], [26, { p: 'chvMuleW', turn: 2.5 }, 'i2'],
      [30, { p: 'chvMule2', turn: 3, gh: 1 }, 'snap'], [36, { p: 'chvMule2', turn: 3.1 }], [44, { p: 'ready', turn: 4, gh: 0 }, 'o'], [56, { p: 'ready', turn: 4 }, 'sine'],
    ],
    hits: [
      { f: 4, n: 3, box: [-10, -170, 170, 170], dmg: 20, stun: 32, bstun: 12, kb: [20, 0], stop: 4, h: 'mid', fx: 'chvLeaf', sfx: 'chvBoot' },
      { f: 12, n: 3, box: [-20, -200, 240, 200], dmg: 18, stun: 32, bstun: 10, kb: [0, 0], stop: 3, h: 'mid', fx: 'chvFox', sfx: 'chvXSpirit' },
      { f: 20, n: 3, box: [-20, -200, 240, 200], dmg: 18, stun: 32, bstun: 10, kb: [0, 0], stop: 3, h: 'mid', fx: 'chvFox', sfx: 'chvXSpirit' },
      { f: 30, n: 4, box: [-10, -190, 210, 190], dmg: 48, stun: 34, bstun: 16, kb: [300, 0], stop: 10, h: 'high', fx: 'chvLeaf', sfx: 'chvBoot', big: 2,
        onHit(M, A, D) { D.face = -D.face; D.noTurnT = 18; if (D.st === 'hitstun') playAnim(D, 'chvLost'); emit(M, 'chvFoxLost', A, { target: D.slot, px: D.x }); } },
    ],
    noPush: [4, 30],
    ev: [[4, 'chvBootArc'], [8, 'chvFoxCall'], [26, 'chvFoxRing'], [30, 'chvBootArc']],
    script(M, F, O, f) {
      if (f <= 3 && !(F.hitMask & 1)) chaseTo(F, O, 84, 560);
      if (!chvCanHold(F, O)) return;
      chvPin(M, F, O, f, 5, 29, 'hitMid');
      if (f >= 5 && f <= 29) chaseTo(F, O, 84, 240);
    },
    cancel: ['X'], cw: [34, 52],
  },
});

// ---------- cadastro ----------
// o kit inteiro está pronto: só agora a Chapeuzinho entra no elenco compilado (buildRoster)
CHAR_DEFS.hood = HOOD_DEF;
