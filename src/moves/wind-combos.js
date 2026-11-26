// Monge do Vento — sequências de leve e de chute (etapa 2 e combo fluido de cada direção). Cada combo fluido é uma
// MANOBRA DE VELA, e no fim o kit inteiro é cadastrado em CHAR_DEFS.wind. Entre parênteses, o sopro do último acerto.
// Leve: → Vela Cheia (o vento o leva 260 e quatro cortes; o último arremessa · empurra); ↓ Quilha Rasante (desliza de
// joelho como um casco, dois baixos e o calcanhar que sobe · empurra); ↑ Pipa (o rival preso num fio de vento, dois
// puxões e o corte de cima · ergue); ← Barlavento (bordeja contra o vento: três revezes recuando, a sucção traz o rival ·
// puxa: deixa o rumo para o monge).
// Chute: parado Nove Lâminas (cinco chutes riscam lâminas açafrão que viram um tessen gigante · empurra); → Bolha de
// Pressão (três chutes comprimem uma bolha de ar e o quarto a estoura · empurra); ↓ Lâmina Rasa (o tessen deitado levanta
// uma folha de ar e o pisão crava · empurra); ↑ Rajada de Través (joelho, dois chutes subindo e o voador horizontal ·
// empurra); ← Esteira de Popa (dois giros de costas sugam o rival até 70 sem cruzar e o coice o devolve · a virada dentro
// do combo).
'use strict';

// leva o rival junto, à frente, a `gap` (a vela empurra os dois), sem passar da parede
function vntCarryAhead(F, O, gap, k) {
  const lim = vntLim();
  O.x = lerp(O.x, clamp(F.x + F.face * gap, -lim, lim), k);
  O.vx = 0; O.noPush = 1;
  O.stunT = Math.max(O.stunT, O.sf + 8);
}
// sobe (ou desce) carregando o rival na frente: começa no primeiro quadro em que segura (o acerto que abre pode entrar um
// quadro depois de f0), para a origem nunca ficar indefinida
const vntFresh = (F, f, f0, f1, key) => f >= f0 && f <= f1 && (f === f0 || (F[key] !== f - 1 && F[key] !== f));
function vntCarryUp(F, O, f, f0, f1, y1, dx, dy, ease, anim) {
  if (f < f0 || f > f1) return;
  if (vntFresh(F, f, f0, f1, 'vntCf')) { F.vntCy0 = F.y; F.vntCx0 = F.x; }
  F.vntCf = f;
  const u = (Ease[ease || 'o'])((f - f0 + 1) / (f1 - f0 + 1));
  vntGoTo(F, F.vntCx0, lerp(F.vntCy0, y1, u));
  vntHoldAt(O, F.x + F.face * dx, F.y + dy, 0.6, anim || 'airHit');
}

Object.assign(VNT_DEF.poses, vntPoses({
  // ---------- etapas 2 ----------
  vntStep2: { hip: [32, -62], ln: 34, hd: -14, hF: [-30, 10], hB: [60, -8], fF: [78, 0], fB: [-36, -8], pa: 160 },
  vntLow2: { hip: [18, -42], ln: 46, hd: -16, hF: [-18, 30], hB: [50, 40], fF: [66, 0], fB: [-46, 0], pa: 150 },
  vntSleeveUp2: { hip: [0, -92], ln: -12, hd: -18, hF: [24, -20], hB: [46, -44], fF: [22, -40], fB: [-14, -20], pa: -70 },
  vntWrap2: { hip: [14, -70], ln: 20, hd: -10, hF: [60, -14], hB: [-24, 12], fF: [52, 0], fB: [-36, -4], pa: 160, aux: 0.6 },
  vntKick2: { hip: [10, -84], ln: -18, hd: 2, hF: [26, -16], hB: [-34, 4], fF: [-18, 0], fB: [86, -60], pa: -60 },
  vntHeel2: { hip: [10, -94], ln: -26, hd: 4, hF: [-4, 12], hB: [-36, -2], fF: [92, -60], fB: [36, -40], pa: -40, aux: 0.5 },
  vntScoopW: { hip: [-6, -56], ln: 22, hd: -6, hF: [34, 20], hB: [-20, 16], fF: [34, 0], fB: [-44, 0], pa: 30 },
  vntScoop: { hip: [2, -66], ln: -12, hd: -6, hF: [12, 16], hB: [-36, 4], fF: [92, -30], fB: [-24, 0], pa: 40 },
  vntAirKnee: { hip: [0, -92], ln: -24, hd: -12, hF: [10, -24], hB: [-30, 8], fF: [40, -66], fB: [-8, -20], pa: -80 },
  vntMule2: { hip: [6, -86], ln: 30, hd: 12, hF: [14, 12], hB: [-14, 18], fF: [24, 0], fB: [-100, -78], pa: 90 },
  // ---------- combos ----------
  // vela cheia: as mangas cheias, o corpo deitado no vento, os pés riscando
  vntSailRide: { hip: [14, -66], ln: 26, hd: -14, hF: [44, -8], hB: [-40, -24], fF: [46, 0], fB: [-40, -4], pa: -20, aux: 0.3 },
  vntSailCutA: { hip: [20, -66], ln: 30, hd: -14, hF: [60, -18], hB: [-40, -20], fF: [52, 0], fB: [-40, -4], pa: 10, aux: 0.5 },
  vntSailCutB: { hip: [20, -66], ln: 30, hd: -14, hF: [52, 16], hB: [-40, -22], fF: [52, 0], fB: [-40, -4], pa: 70, aux: 0.5 },
  vntSailThrow: { hip: [24, -68], ln: 22, hd: -10, hF: [62, -20], hB: [-44, -10], fF: [60, 0], fB: [-44, -6], pa: -20, aux: 1, glow: 1 },
  // quilha rasante: de joelho, deslizando como casco; o calcanhar que sobe
  vntKeel: { hip: [6, -34], ln: 34, hd: -14, hF: [58, 30], hB: [-34, 4], fF: [40, 0], fB: [-50, -2], pa: 6 },
  vntKeelB: { hip: [10, -32], ln: 38, hd: -16, hF: [58, 38], hB: [-34, 6], fF: [42, 0], fB: [-52, -2], pa: 20 },
  vntKeelRise: { hip: [4, -74], ln: -24, hd: -10, hF: [30, -10], hB: [-36, 4], fF: [72, -120], fB: [-20, 0], pa: -60, glow: 0.8 },
  // pipa: a mão do tessen erguida segura o fio; os puxões; o corte de cima
  vntKiteHold: { hip: [0, -82], ln: -6, hd: -24, hF: [36, -56], hB: [-20, -10], fF: [40, 0], fB: [-40, 0], pa: -70, aux: 0.5, glow: 0.4 },
  vntKiteTug: { hip: [-8, -70], ln: 10, hd: -18, hF: [16, -26], hB: [-24, 0], fF: [44, 0], fB: [-46, 0], pa: -50, aux: 0.5, glow: 0.6 },
  vntKiteCutW: { hip: [0, -94], ln: -20, hd: -16, hF: [6, -62], hB: [-26, -30], fF: [16, -36], fB: [-12, -22], pa: -120, aux: 1 },
  vntKiteCut: { hip: [0, -86], ln: 50, hd: -18, hF: [52, 26], hB: [-28, 20], fF: [-30, -46], fB: [-44, -32], pa: 60, aux: 1, glow: 1 },
  // barlavento: o revés que recua, o corpo em diagonal
  vntTackBack: { hip: [-4, -82], ln: -8, hd: 0, hF: [60, -16], hB: [-30, -6], fF: [30, 0], fB: [-46, -6], pa: 24, aux: 1, glow: 0.4 },
  vntTackBackB: { hip: [-4, -82], ln: -10, hd: 2, hF: [60, 4], hB: [-30, 8], fF: [30, 0], fB: [-48, -6], pa: 56, aux: 1, glow: 0.6 },
  vntTackRecoil: { hip: [-18, -88], ln: -16, hd: 4, hF: [30, -26], hB: [-32, 2], fF: [18, -6], fB: [-52, -12], pa: 150, aux: 0.8 },
  // nove lâminas: chutes em arco trocando de perna
  vntBladeKickA: { hip: [6, -84], ln: -22, hd: 2, hF: [18, 4], hB: [-40, -6], fF: [88, -64], fB: [-26, 0], pa: -40 },
  vntBladeKickB: { hip: [6, -84], ln: -22, hd: 2, hF: [18, 4], hB: [-40, -6], fF: [-26, 0], fB: [88, -64], pa: -40 },
  vntBladeTop: { hip: [4, -86], ln: -28, hd: 4, hF: [-20, -30], hB: [-46, -20], fF: [70, -110], fB: [-20, 0], pa: -140, aux: 1, glow: 1 },
  vntBladeDrop: { hip: [10, -64], ln: 30, hd: -10, hF: [52, 10], hB: [-40, -24], fF: [76, 0], fB: [-40, 0], pa: 20, aux: 1, glow: 1 },
  // bolha de pressão: os chutes curtos empurrando o ar
  vntPressKick: { hip: [12, -82], ln: -14, hd: -2, hF: [30, -12], hB: [-36, 0], fF: [76, -40], fB: [-30, 0], pa: -40 },
  vntPressW: { hip: [-6, -80], ln: 10, hd: -6, hF: [30, -10], hB: [-30, 6], fF: [20, -36], fB: [-34, 0], pa: -50 },
  vntPressBurst: { hip: [18, -84], ln: -22, hd: 0, hF: [26, -20], hB: [-40, -10], fF: [96, -56], fB: [-32, 0], pa: -60, glow: 1 },
  // lâmina rasa: o tessen deitado rente; o pisão de cima
  vntFlatFan: { hip: [8, -40], ln: 44, hd: -12, hF: [62, 40], hB: [-30, 10], fF: [60, 0], fB: [-46, 0], pa: 0, aux: 1, glow: 0.6 },
  vntStampW: { hip: [8, -96], ln: -6, hd: 8, hF: [30, -30], hB: [-30, -24], fF: [30, -52], fB: [-20, 0], pa: -60 },
  vntStamp: { hip: [12, -80], ln: 16, hd: 14, hF: [34, -6], hB: [-34, -20], fF: [44, 0], fB: [-24, -24], pa: -20, glow: 1 },
  // rajada de través: os chutes subindo e o voador horizontal, as mangas como velas
  vntRiseKickA: { hip: [0, -92], ln: -24, hd: -10, hF: [16, -16], hB: [-30, 10], fF: [70, -74], fB: [-10, -20], pa: -60 },
  vntRiseKickB: { hip: [0, -92], ln: -24, hd: -10, hF: [-20, -20], hB: [26, 10], fF: [-10, -20], fB: [70, -74], pa: -60 },
  vntFlyKick: { hip: [0, -86], ln: 60, hd: -26, hF: [20, -50], hB: [-40, -44], fF: [94, -18], fB: [-30, -40], pa: -90, aux: 0.6, glow: 1 },
  // esteira de popa: girando de costas, as mangas abertas; as mãos no chão e o coice de mula
  vntWakeSpin: { hip: [0, -78], ln: -6, hd: -8, hF: [50, -20], hB: [-50, -14], fF: [36, 0], fB: [-36, 0], pa: 0, aux: 1, glow: 0.5 },
  vntHandsDown: { hip: [6, -70], ln: 70, hd: 10, hF: [40, 54], hB: [30, 56], fF: [-8, 0], fB: [-30, -6], pa: 160 },
  vntDonkey: { hip: [4, -76], ln: 80, hd: 18, hF: [44, 58], hB: [34, 60], fF: [-60, -70], fB: [-90, -82], pa: 160, glow: 1 },
}));

Object.assign(MOVES.wind, {
  // ================= leve → =================
  LF2: {
    name: 'Rajada que Alcança', s: 6, a: 3, r: 15,
    anim: [[0, 'vntStep'], [2, { p: 'vntStepW', hB: [24, -10], gh: 0.3 }, 'o'], [6, { p: 'vntStep2', gh: 0.8 }, 'snap'], [9, { p: 'vntStep2', gh: 0.3 }], [16, { p: 'vntStepEnd', gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 640], [7, 240], [10, 0]],
    hits: [{ f: 6, n: 3, seg: [VNT_SLEEVE, VNT_FAN], pad: 20, dmg: 30, stun: 21, bstun: 11, kb: [200, 0], stop: 4, h: 'mid', fx: 'vntSleeve', sfx: 'vntSail' }],
    ev: [[2, 'vntSailFx'], [6, 'vntSleeveFx']],
  },
  // vela cheia: o vento o leva 260 com o rival na frente; quatro cortes e o último, aberto, arremessa
  LCF: {
    name: 'Vela Cheia', s: 3, a: 25, r: 24, multi: true,
    anim: [
      [0, 'vntStep2'], [2, { p: 'vntSailRide', gh: 0.4 }, 'o'], [5, { p: 'vntSailCutA', gh: 0.7 }, 'snap'], [8, 'vntSailRide', 'o'], [11, { p: 'vntSailCutB', gh: 0.7 }, 'snap'],
      [14, 'vntSailRide', 'o'], [17, { p: 'vntSailCutA', gh: 0.7 }, 'snap'], [21, { p: 'vntGustW', gh: 0.5 }, 'o'], [25, { p: 'vntSailThrow', gh: 1 }, 'snap'], [32, 'vntSailThrow'], [40, { p: 'vntGustEnd', gh: 0 }, 'o'], [52, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 700], [22, 620], [27, 0]],
    hits: [
      { f: 5, n: 3, seg: VNT_ARM, pad: 26, dmg: 24, stun: 28, bstun: 10, kb: [40, 0], stop: 3, h: 'mid', fx: 'vntTap', sfx: 'vntSnap' },
      { f: 11, n: 3, box: [0, -170, 170, 170], dmg: 22, stun: 26, bstun: 9, kb: [0, 0], stop: 3, h: 'mid', fx: 'vntTap', sfx: 'vntSnap' },
      { f: 17, n: 3, box: [0, -170, 170, 170], dmg: 22, stun: 26, bstun: 9, kb: [0, 0], stop: 3, h: 'mid', fx: 'vntTap', sfx: 'vntSnap' },
      { f: 25, n: 4, box: [-10, -190, 210, 190], dmg: 64, stun: 36, bstun: 16, kb: [940, -300], akb: [940, -320], wb: true, stop: 10, h: 'mid', fx: 'vntBurst', sfx: 'vntHeavy', big: 2 },
    ],
    noPush: [4, 26],
    ev: [[2, 'vntSailFx'], [5, 'vntTapFx'], [11, 'vntTapFx'], [17, 'vntTapFx'], [21, 'vntFanOpenFx'], [25, 'vntSailBurstFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 84, 560);
      if (!vntCanHold(F, O)) return;
      if (f >= 6 && f <= 24) { vntCarryAhead(F, O, 92, 0.5); vntPin(M, F, O, f, 6, 24, 'hitMid'); }
    },
    cancel: ['X'], cw: [29, 48],
  },

  // ================= leve ↓ =================
  LD2: {
    name: 'Tessen no Tornozelo', s: 6, a: 3, r: 15,
    anim: [[0, 'vntLow'], [3, { p: 'vntLowW', gh: 0.3 }, 'o'], [6, { p: 'vntLow2', gh: 0.8 }, 'snap'], [9, 'vntLow2'], [16, { p: 'vntLowW', gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 300], [7, 0]],
    hits: [{ f: 6, n: 3, seg: [VNT_SLEEVE, VNT_FAN], pad: 22, dmg: 28, stun: 21, bstun: 11, kb: [140, 0], stop: 4, h: 'low', fx: 'vntTap', sfx: 'vntSnap' }],
    ev: [[6, 'vntFloorFx']],
  },
  // quilha rasante: desliza de joelho como um casco cortando água, dois baixos; do fim do deslize o calcanhar sobe
  LCD: {
    name: 'Quilha Rasante', s: 3, a: 25, r: 24, multi: true,
    anim: [
      [0, 'vntLow2'], [1, { p: 'vntSweepW', gh: 0.3 }, 'o'], [3, { p: 'vntKeel', gh: 1 }, 'snap'], [8, { p: 'vntKeel', gh: 0.7 }], [11, { p: 'vntKeelB', gh: 1 }, 'snap'],
      [16, { p: 'vntKeelB', gh: 0.6 }], [21, { p: 'vntSweepW', gh: 0.5 }, 'o'], [25, { p: 'vntKeelRise', gh: 1 }, 'snap'], [31, 'vntKeelRise'], [40, { p: 'vntLand', gh: 0 }, 'o'], [52, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 760], [12, 520], [18, 0]],
    hits: [
      { f: 3, n: 4, box: [0, -80, 190, 80], dmg: 26, stun: 28, bstun: 10, kb: [0, 0], stop: 4, h: 'low', fx: 'vntKick', sfx: 'vntSweep' },
      { f: 11, n: 4, box: [-20, -80, 200, 80], dmg: 26, stun: 28, bstun: 10, kb: [0, 0], stop: 4, h: 'low', fx: 'vntKick', sfx: 'vntSweep' },
      { f: 25, n: 4, box: [0, -240, 180, 240], dmg: 64, stun: 36, bstun: 16, kb: [320, -640], akb: [320, -680], kd: true, stop: 10, h: 'mid', fx: 'vntHeavy', sfx: 'vntHeavy', big: 2 },
    ],
    noPush: [2, 24],
    ev: [[3, 'vntKeelFx'], [11, 'vntKeelFx'], [25, 'vntCrescentFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 70, 560);
      if (!vntCanHold(F, O)) return;
      if (f >= 4 && f <= 24) { vntCarryAhead(F, O, 70, 0.4); vntPin(M, F, O, f, 4, 24, 'hitLow'); }
    },
    cancel: ['X'], cw: [29, 48],
  },

  // ================= leve ↑ =================
  LU2: {
    name: 'Subida da Manga', s: 7, a: 4, r: 19, landEnds: true, landLag: 6,
    anim: [[0, 'vntSleeveTop'], [2, { p: 'vntCrouch', gh: 0.2 }, 'o'], [4, { p: 'vntTuck', gh: 0.6 }, 'o'], [7, { p: 'vntSleeveUp2', gh: 0.8 }, 'snap'], [11, { p: 'vntSleeveUp2', gh: 0.3 }], [20, { p: 'vntFall', gh: 0 }, 'sine'], [30, 'vntFall']],
    script(M, F, O, f) {
      if (f === 3) leapAfter(F, O, -800, 440);
      if (f >= 3 && f <= 10) chaseTo(F, O, 60, 520);
    },
    hits: [{ f: 7, n: 4, seg: [VNT_SLEEVE, VNT_FAN, ['hip', 'kF', 'fF']], pad: 26, dmg: 30, stun: 26, bstun: 12, kb: [60, -760], akb: [50, -780], stop: 4, h: 'mid', fx: 'vntSleeve', sfx: 'vntSail', vnt: 'up' }],
    ev: [[3, 'vntFloorFx']],
  },
  // pipa: o rival sobe preso num fio de vento que sai da ponta do tessen; dois puxões (sobe, desce) e o corte de cima
  LCU: {
    name: 'Pipa', s: 3, a: 31, r: 22, multi: true, landEnds: true, landLag: 10,
    anim: [
      [0, 'vntSleeveUp2'], [1, { p: 'vntLiftW', gh: 0.3 }, 'o'], [3, { p: 'vntLift', gh: 0.8 }, 'snap'], [7, { p: 'vntKiteHold', gh: 0.4 }, 'o'],
      [11, { p: 'vntKiteTug', gh: 0.6 }, 'snap'], [15, 'vntKiteHold', 'sine'], [19, { p: 'vntKiteTug', hF: [24, 0], gh: 0.6 }, 'snap'], [22, { p: 'vntCrouch', gh: 0.3 }, 'o'],
      [26, { p: 'vntKiteCutW', gh: 0.6 }, 'o'], [31, { p: 'vntKiteCut', gh: 1 }, 'snap'], [38, { p: 'vntKiteCut', gh: 0.4 }], [46, { p: 'vntFall', gh: 0 }, 'sine'], [56, 'vntFall'],
    ],
    hits: [
      { f: 3, n: 3, seg: VNT_ARM, pad: 30, dmg: 22, stun: 30, kb: [20, -520], akb: [20, -520], stop: 3, h: 'mid', fx: 'vntUp', sfx: 'vntSnap', vnt: 'up' },
      { f: 11, n: 3, box: [-80, -420, 300, 420], dmg: 18, stun: 30, kb: [0, 0], akb: [0, -10], stop: 3, h: 'mid', fx: 'vntWrap', sfx: 'vntSail', vnt: 'up' },
      { f: 19, n: 3, box: [-80, -420, 300, 420], dmg: 18, stun: 30, kb: [0, 0], akb: [0, -10], stop: 3, h: 'mid', fx: 'vntWrap', sfx: 'vntSail', vnt: 'up' },
      { f: 31, n: 4, box: [-80, -200, 260, 320], dmg: 62, stun: 36, kb: [120, 950], akb: [120, 1100], gb: true, stop: 10, h: 'high', fx: 'vntHeavy', sfx: 'vntHeavy', big: 2, vnt: 'up' },
    ],
    ev: [[3, 'vntCrescentFx'], [7, 'vntKiteFx'], [11, 'vntKiteTugFx'], [19, 'vntKiteTugFx'], [26, 'vntFanOpenFx'], [31, 'vntKiteCutFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 64, 520);
      if (!vntCanHold(F, O)) return;
      // a pipa no fio: à frente e acima; o primeiro puxão a leva mais alto, o segundo a traz mais baixo
      const ky = f < 11 ? lerp(-140, -260, Ease.o((f - 3) / 8)) : f < 19 ? lerp(-260, -330, Ease.o((f - 10) / 4)) : f < 26 ? lerp(-330, -230, Ease.o((f - 18) / 4)) : -230;
      if (f >= 4 && f <= 30) {
        vntHoldAt(O, F.x + F.face * 110, ky, 0.5, 'vntKite');
        if (f <= 24) F.vx = 0;
      }
      // salta e corta o fio de cima
      if (vntFresh(F, f, 25, 30, 'vntKf')) { F.vntKx0 = F.x; F.vntKy0 = F.y; }
      if (f >= 25 && f <= 30) { F.vntKf = f; const u = Ease.o((f - 24) / 6); vntGoTo(F, lerp(F.vntKx0, O.x - F.face * 40, u), lerp(F.vntKy0, ky - 90, u)); }
      if (f >= 31 && f <= 36) vntGoTo(F, F.x + F.face * 2, lerp(ky - 90, -10, Ease.i2((f - 30) / 6)));
    },
    cancel: ['X'], cw: [35, 52],
  },

  // ================= leve ← =================
  LB2: {
    name: 'Revés de Sotavento', s: 6, a: 4, r: 16,
    anim: [[0, 'vntWrapBack'], [3, { p: 'vntTackW', gh: 0.3 }, 'o'], [6, { p: 'vntWrap2', gh: 0.8 }, 'snap'], [10, 'vntWrap2'], [17, { p: 'vntTackEnd', gh: 0 }, 'o'], [26, 'ready', 'sine']],
    vel: [[0, 0], [2, 300], [6, 80], [8, 0]],
    hits: [{ f: 6, n: 4, seg: VNT_ARM, pad: 24, dmg: 30, stun: 22, bstun: 12, kb: [-150, 0], stop: 5, h: 'mid', fx: 'vntPull', sfx: 'vntTurn' }],
    ev: [[6, 'vntPullFx']],
  },
  // barlavento: bordeja contra o vento — três revezes, e a cada um recua 50 em diagonal; a sucção do tessen traz o rival
  // junto (o último com pullTo 70, nunca cruza). Termina puxando: deixa o rumo para o monge
  LCB: {
    name: 'Barlavento', s: 3, a: 23, r: 24, multi: true,
    anim: [
      [0, 'vntWrap2'], [1, { p: 'vntTackW', gh: 0.3 }, 'o'], [3, { p: 'vntTackBack', gh: 0.8 }, 'snap'], [7, { p: 'vntTackRecoil', gh: 0.4 }, 'sine'],
      [9, { p: 'vntTackW', gh: 0.3 }, 'o'], [11, { p: 'vntTackBackB', gh: 0.8 }, 'snap'], [15, { p: 'vntTackRecoil', gh: 0.4 }, 'sine'],
      [18, { p: 'vntTackW', gh: 0.4 }, 'o'], [22, { p: 'vntTackBack', gh: 1, glow: 1 }, 'snap'], [28, 'vntTackBack'], [38, { p: 'vntTackEnd', gh: 0 }, 'o'], [50, 'ready', 'sine'],
    ],
    vel: [[0, 0], [3, 0], [4, -760], [8, -360], [10, 0], [11, 0], [12, -760], [16, -360], [19, 0], [22, 0], [23, -640], [27, -240], [30, 0]],
    hits: [
      { f: 3, n: 3, seg: VNT_ARM, pad: 28, dmg: 28, stun: 28, bstun: 10, kb: [-300, 0], stop: 4, h: 'mid', fx: 'vntPull', sfx: 'vntTurn' },
      { f: 11, n: 3, seg: VNT_ARM, pad: 30, dmg: 28, stun: 28, bstun: 10, kb: [-320, 0], stop: 4, h: 'mid', fx: 'vntPull', sfx: 'vntTurn' },
      { f: 22, n: 4, seg: VNT_ARM, pad: 32, dmg: 62, stun: 36, bstun: 16, kb: [0, 0], pullTo: 70, stop: 10, h: 'mid', fx: 'vntPull', sfx: 'vntHeavy', big: 2 },
    ],
    noPush: [2, 26],
    ev: [[3, 'vntPullFx'], [11, 'vntPullFx'], [18, 'vntFanOpenFx'], [22, 'vntSuctionFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 90, 520);
      if (!vntCanHold(F, O)) return;
      // a sucção: o rival vem junto, sempre do lado de cá, nunca mais perto que 70
      if (f >= 4 && f <= 21) {
        const d = Math.max(70, Math.abs(O.x - F.x)), side = sgn(O.x - F.x) || F.face;
        O.x = lerp(O.x, F.x + side * Math.max(70, Math.min(d, 96)), 0.35); O.vx = 0;
        O.stunT = Math.max(O.stunT, O.sf + 8);
      }
    },
    cancel: ['X'], cw: [27, 46],
  },

  // ================= chute parado =================
  K2: {
    name: 'Segunda Vela', s: 6, a: 4, r: 16,
    anim: [[0, 'vntKick'], [3, { p: 'vntKickW', gh: 0.3 }, 'o'], [6, { p: 'vntKick2', gh: 0.8 }, 'snap'], [10, { p: 'vntKick2', gh: 0.3 }], [17, { p: 'vntKickEnd', gh: 0 }, 'o'], [26, 'ready', 'sine']],
    vel: [[0, 0], [2, 300], [7, 0]],
    hits: [{ f: 6, n: 4, seg: VNT_HEEL_HIP, pad: 22, dmg: 40, stun: 22, bstun: 13, kb: [300, 0], stop: 5, h: 'mid', fx: 'vntKick', sfx: 'vntGust' }],
    ev: [[6, 'vntKickArc']],
  },
  // nove lâminas: cinco chutes em arco, cada um risca uma lâmina açafrão; no quinto elas se juntam num tessen gigante
  // aberto atrás dele e somem num estalo — empurra
  KC: {
    name: 'Nove Lâminas', s: 3, a: 27, r: 22, multi: true,
    anim: [
      [0, 'vntKick2'], [1, { p: 'vntKickW', gh: 0.2 }, 'o'], [3, { p: 'vntBladeKickA', gh: 0.8 }, 'snap'], [6, { p: 'vntKickW', gh: 0.3 }, 'o'],
      [8, { p: 'vntBladeKickB', gh: 0.8 }, 'snap'], [11, { p: 'vntKickW', gh: 0.3 }, 'o'], [13, { p: 'vntBladeKickA', gh: 0.8 }, 'snap'], [16, { p: 'vntKickW', gh: 0.3 }, 'o'],
      [18, { p: 'vntBladeKickB', gh: 0.8 }, 'snap'], [22, { p: 'vntBladeTop', gh: 0.6 }, 'o'], [27, { p: 'vntBladeDrop', gh: 1 }, 'snap'], [34, 'vntBladeDrop'], [42, { p: 'vntGustEnd', gh: 0 }, 'o'], [52, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: VNT_LEG_HIP, pad: 24, dmg: 22, stun: 28, bstun: 10, kb: [30, 0], stop: 3, h: 'mid', fx: 'vntBlade', sfx: 'vntGust' },
      { f: 8, n: 3, seg: VNT_HEEL_HIP, pad: 24, dmg: 22, stun: 28, bstun: 10, kb: [0, 0], stop: 3, h: 'mid', fx: 'vntBlade', sfx: 'vntGust' },
      { f: 13, n: 3, seg: VNT_LEG_HIP, pad: 24, dmg: 22, stun: 28, bstun: 10, kb: [0, 0], stop: 3, h: 'mid', fx: 'vntBlade', sfx: 'vntGust' },
      { f: 18, n: 3, seg: VNT_HEEL_HIP, pad: 24, dmg: 22, stun: 28, bstun: 10, kb: [0, 0], stop: 3, h: 'mid', fx: 'vntBlade', sfx: 'vntGust' },
      { f: 27, n: 4, box: [-10, -200, 210, 200], dmg: 50, stun: 36, bstun: 16, kb: [900, -320], akb: [900, -340], wb: true, stop: 10, h: 'mid', fx: 'vntClap', sfx: 'vntHeavy', big: 2 },
    ],
    noPush: [3, 30],
    ev: [[3, 'vntBladeFx'], [8, 'vntBladeFx'], [13, 'vntBladeFx'], [18, 'vntBladeFx'], [22, 'vntBladeFanFx'], [27, 'vntClapFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 86, 560);
      if (!vntCanHold(F, O)) return;
      vntPin(M, F, O, f, 4, 26, 'hitMid');
      if (f >= 4 && f <= 24) chaseTo(F, O, 84, 260);
    },
    cancel: ['X'], cw: [31, 48],
  },

  // ================= chute → =================
  KF2: {
    name: 'Calcanhar que Persegue', s: 6, a: 4, r: 18,
    anim: [[0, 'vntHeel'], [2, { p: 'vntHeelW', gh: 0.3 }, 'o'], [6, { p: 'vntHeel2', gh: 0.8 }, 'snap'], [10, { p: 'vntHeel2', gh: 0.3 }], [18, { p: 'vntHeelEnd', gh: 0 }, 'o'], [28, 'ready', 'sine']],
    vel: [[0, 0], [2, 640], [8, 200], [11, 0]],
    hits: [{ f: 6, n: 4, seg: VNT_LEG_HIP, pad: 24, dmg: 40, stun: 24, bstun: 13, kb: [340, 0], stop: 5, h: 'mid', fx: 'vntKick', sfx: 'vntGust' }],
    ev: [[2, 'vntSailFx'], [6, 'vntKickArc']],
  },
  // bolha de pressão: três chutes avançando comprimem uma bolha de ar entre o pé e o rival; o quarto a estoura
  KCF: {
    name: 'Bolha de Pressão', s: 3, a: 26, r: 23, multi: true,
    anim: [
      [0, 'vntHeel2'], [1, { p: 'vntPressW', gh: 0.2 }, 'o'], [3, { p: 'vntPressKick', gh: 0.8 }, 'snap'], [6, { p: 'vntPressW', gh: 0.3 }, 'o'],
      [9, { p: 'vntPressKick', gh: 0.8 }, 'snap'], [12, { p: 'vntPressW', gh: 0.3 }, 'o'], [15, { p: 'vntPressKick', gh: 0.8 }, 'snap'], [19, { p: 'vntPressW', hip: [-10, -78], gh: 0.4 }, 'o'],
      [26, { p: 'vntPressBurst', gh: 1 }, 'snap'], [33, 'vntPressBurst'], [42, { p: 'vntKickEnd', gh: 0 }, 'o'], [52, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 300], [18, 300], [20, 0], [25, 0], [26, 420], [29, 0]],
    hits: [
      { f: 3, n: 3, seg: VNT_LEG_HIP, pad: 24, dmg: 24, stun: 28, bstun: 10, kb: [60, 0], stop: 3, h: 'mid', fx: 'vntKick', sfx: 'vntGust' },
      { f: 9, n: 3, seg: VNT_LEG_HIP, pad: 24, dmg: 24, stun: 28, bstun: 10, kb: [60, 0], stop: 3, h: 'mid', fx: 'vntKick', sfx: 'vntGust' },
      { f: 15, n: 3, seg: VNT_LEG_HIP, pad: 24, dmg: 26, stun: 28, bstun: 10, kb: [60, 0], stop: 3, h: 'mid', fx: 'vntKick', sfx: 'vntGust' },
      { f: 26, n: 4, box: [0, -200, 220, 200], dmg: 64, stun: 36, bstun: 16, kb: [1000, -300], akb: [1000, -320], wb: true, stop: 10, h: 'mid', fx: 'vntBubble', sfx: 'vntHeavy', big: 2 },
    ],
    noPush: [3, 28],
    ev: [[3, 'vntBubbleFx'], [9, 'vntBubbleFx'], [15, 'vntBubbleFx'], [26, 'vntBubbleBurst']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 90, 560);
      if (!vntCanHold(F, O)) return;
      if (f >= 4 && f <= 25) { vntCarryAhead(F, O, 96, 0.4); vntPin(M, F, O, f, 4, 25, 'hitMid'); }
    },
    cancel: ['X'], cw: [30, 48],
  },

  // ================= chute ↓ =================
  KD2: {
    name: 'Varrida que Pega', s: 6, a: 4, r: 18,
    anim: [[0, 'vntSweep'], [3, { p: 'vntScoopW', gh: 0.3 }, 'o'], [6, { p: 'vntScoop', gh: 0.8 }, 'snap'], [10, { p: 'vntScoop', gh: 0.3 }], [18, { p: 'vntSweepW', gh: 0 }, 'o'], [28, 'ready', 'sine']],
    vel: [[0, 0], [2, 320], [7, 0]],
    hits: [{ f: 6, n: 4, seg: VNT_LEG_HIP, pad: 22, dmg: 38, stun: 24, bstun: 13, kb: [180, 0], stop: 5, h: 'low', fx: 'vntKick', sfx: 'vntSweep' }],
    ev: [[6, 'vntSweepFx']],
  },
  // lâmina rasa: o tessen abre deitado rente ao chão e levanta uma folha de ar que tira os pés do rival (ele fica deitado no
  // ar a 30); um pisão de calcanhar o crava de volta
  KCD: {
    name: 'Lâmina Rasa', s: 3, a: 26, r: 25, multi: true,
    anim: [
      [0, 'vntScoop'], [1, { p: 'vntSweepW', gh: 0.3 }, 'o'], [3, { p: 'vntSweep', gh: 0.8 }, 'snap'], [7, { p: 'vntRakeW', gh: 0.3 }, 'o'], [11, { p: 'vntFlatFan', gh: 1 }, 'snap'],
      [16, 'vntFlatFan'], [20, { p: 'vntStampW', gh: 0.5 }, 'o'], [26, { p: 'vntStamp', gh: 1 }, 'snap'], [33, 'vntStamp'], [42, { p: 'vntLand', gh: 0 }, 'o'], [54, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 4, seg: VNT_LEG, pad: 24, dmg: 28, stun: 30, bstun: 12, kb: [0, 0], stop: 4, h: 'low', fx: 'vntKick', sfx: 'vntSweep' },
      { f: 11, n: 4, box: [-20, -90, 220, 90], dmg: 26, stun: 32, bstun: 12, kb: [0, 0], akb: [0, -10], stop: 4, h: 'low', fx: 'vntGust', sfx: 'vntFan' },
      { f: 26, n: 4, box: [-60, -160, 220, 160], dmg: 80, stun: 36, bstun: 16, kb: [100, 900], akb: [100, 1050], gb: true, stop: 10, h: 'high', fx: 'vntHeavy', sfx: 'vntHeavy', big: 2 },
    ],
    noPush: [3, 30],
    ev: [[3, 'vntSweepFx'], [11, 'vntSheetFx'], [26, 'vntGroundFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 80, 560);
      if (!vntCanHold(F, O)) return;
      if (f >= 4 && f <= 10) vntPin(M, F, O, f, 4, 10, 'hitLow');
      // deitado no ar sobre a folha de ar, a 30 do chão
      if (f >= 12 && f <= 27) vntHoldAt(O, F.x + F.face * 96, -30 - 18 * Math.sin(Math.PI * clamp((f - 11) / 10, 0, 1)), 0.5, 'vntFloat');
      if (f >= 12 && f <= 26) F.vx = 0;
    },
    cancel: ['X'], cw: [31, 50],
  },

  // ================= chute ↑ =================
  KU2: {
    name: 'Joelho de Gávea', s: 7, a: 4, r: 19, landEnds: true, landLag: 6,
    anim: [[0, 'vntMastTop'], [2, { p: 'vntCrouch', gh: 0.2 }, 'o'], [4, { p: 'vntTuck', gh: 0.6 }, 'o'], [7, { p: 'vntAirKnee', gh: 0.8 }, 'snap'], [11, { p: 'vntAirKnee', gh: 0.3 }], [20, { p: 'vntFall', gh: 0 }, 'sine'], [30, 'vntFall']],
    script(M, F, O, f) {
      if (f === 3) leapAfter(F, O, -820, 460);
      if (f >= 3 && f <= 10) chaseTo(F, O, 56, 520);
    },
    hits: [{ f: 7, n: 4, seg: VNT_LEG_HIP, pad: 26, dmg: 40, stun: 28, bstun: 12, kb: [60, -760], akb: [50, -780], stop: 5, h: 'mid', fx: 'vntUp', sfx: 'vntGust', vnt: 'up' }],
    ev: [[3, 'vntFloorFx']],
  },
  // rajada de través: o joelho lança, dois chutes subindo atrás dele e, no alto, o voador horizontal na direção em que
  // olha, as mangas como velas (a Vela soma se o rumo for o da face) — quica na parede
  KCU: {
    name: 'Rajada de Través', s: 3, a: 27, r: 22, multi: true, landEnds: true, landLag: 10,
    anim: [
      [0, 'vntAirKnee'], [1, { p: 'vntMastW', gh: 0.2 }, 'o'], [3, { p: 'vntMast', gh: 0.8 }, 'snap'], [7, { p: 'vntRiseKickA', gh: 0.7 }, 'o'], [10, { p: 'vntRiseKickA', gh: 0.9 }, 'snap'],
      [13, { p: 'vntRiseKickB', gh: 0.7 }, 'o'], [16, { p: 'vntRiseKickB', gh: 0.9 }, 'snap'], [20, { p: 'vntTuck', gh: 0.5 }, 'o'], [24, { p: 'vntFlyKick', gh: 1 }, 'snap'], [32, 'vntFlyKick'], [42, { p: 'vntFall', gh: 0 }, 'sine'], [52, 'vntFall'],
    ],
    vel: [[0, 0], [23, 0], [24, 980], [30, 760], [33, 0]],
    hits: [
      { f: 3, n: 3, seg: VNT_LEG_HIP, pad: 26, dmg: 26, stun: 30, kb: [20, -600], akb: [20, -600], stop: 3, h: 'mid', fx: 'vntUp', sfx: 'vntGust', vnt: 'up' },
      { f: 10, n: 3, box: [-40, -230, 200, 260], dmg: 22, stun: 30, kb: [0, 0], akb: [0, -10], stop: 3, h: 'mid', fx: 'vntKick', sfx: 'vntGust', vnt: 'up' },
      { f: 16, n: 3, box: [-40, -230, 200, 260], dmg: 22, stun: 30, kb: [0, 0], akb: [0, -10], stop: 3, h: 'mid', fx: 'vntKick', sfx: 'vntGust', vnt: 'up' },
      { f: 25, n: 5, box: [-10, -200, 220, 200], dmg: 68, stun: 36, kb: [1000, -200], akb: [1000, -220], wb: true, stop: 10, h: 'mid', fx: 'vntBurst', sfx: 'vntHeavy', big: 2 },
    ],
    ev: [[3, 'vntCrescentFx'], [10, 'vntKickArc'], [16, 'vntKickArc'], [24, 'vntSailBurstFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 64, 520);
      if (!vntCanHold(F, O)) return;
      if (vntFresh(F, f, 4, 19, 'vntCf')) F.vntTopY = Math.min(F.y - 260, -300);
      vntCarryUp(F, O, f, 4, 19, F.vntTopY || -300, 62, -30, 'sine', 'vntSpun');
      if (f >= 20 && f <= 23) { vntGoTo(F, F.x - F.face * 4, (F.vntTopY || -300) - 20); vntHoldAt(O, F.x + F.face * 84, F.y + 10, 0.5, 'airHit'); }
      // o voador: o vx é o do golpe (vel, a Vela soma); só a altura é segura
      if (f >= 24 && f <= 30) { F.vy = -statsOf(F).gravity * F.grav * DT; if (f <= 25) vntHoldAt(O, F.x + F.face * 84, F.y + 10, 0.4, 'airHit'); }
    },
    cancel: ['X'], cw: [31, 50],
  },

  // ================= chute ← =================
  KB2: {
    name: 'Coice de Retorno', s: 8, a: 4, r: 18,
    anim: [[0, { p: 'vntMule', turn: 1 }], [3, { p: 'vntMuleW', turn: 1.4 }, 'i2'], [8, { p: 'vntMule2', turn: 1, gh: 0.7 }, 'snap'], [12, { p: 'vntMule2', turn: 1, gh: 0.3 }], [20, { p: 'ready', turn: 0.4, gh: 0 }, 'o'], [30, { p: 'ready', turn: 0 }]],
    vel: [[0, 0], [3, 280], [8, 80], [10, 0]],
    hits: [{ f: 8, n: 4, seg: [VNT_HEEL_HIP], pad: 26, dmg: 38, stun: 24, bstun: 15, kb: [-180, 0], stop: 5, h: 'mid', fx: 'vntPull', sfx: 'vntGust' }],
    ev: [[8, 'vntKickArc']],
  },
  // esteira de popa: dois giros de costas — a esteira de ar atrás do corpo suga o rival até 70 à frente, sem cruzar (puxa,
  // o segundo com pullTo 70); de costas, as mãos no chão, o coice de mula o devolve pelo mesmo lado (empurra). É a virada
  // dentro do combo: os dois sopros têm sinais opostos no mundo
  KCB: {
    name: 'Esteira de Popa', s: 3, a: 31, r: 24, multi: true,
    anim: [
      [0, { p: 'vntMule2', turn: 1 }], [1, { p: 'vntWakeSpin', turn: 1.2, gh: 0.3 }, 'o'], [3, { p: 'vntWakeSpin', turn: 1.6, gh: 0.8 }, 'snap'], [8, { p: 'vntWakeSpin', turn: 2.4, gh: 0.6 }, 'l'],
      [12, { p: 'vntWakeSpin', turn: 2.8, gh: 0.9 }, 'snap'], [18, { p: 'vntWakeSpin', turn: 3.4, gh: 0.6 }, 'l'], [24, { p: 'vntHandsDown', turn: 3, gh: 0.4 }, 'o'],
      [31, { p: 'vntDonkey', turn: 3, gh: 1 }, 'snap'], [37, { p: 'vntDonkey', turn: 3 }], [46, { p: 'ready', turn: 2.4, gh: 0 }, 'o'], [56, { p: 'ready', turn: 2 }, 'sine'], [57, { p: 'ready', turn: 0 }, 'h'],
    ],
    hits: [
      { f: 3, n: 4, box: [-60, -200, 230, 200], dmg: 26, stun: 32, bstun: 12, kb: [-120, 0], stop: 4, h: 'mid', fx: 'vntPull', sfx: 'vntSail', vnt: 'in' },
      { f: 12, n: 4, box: [-60, -200, 230, 200], dmg: 28, stun: 34, bstun: 12, kb: [0, 0], pullTo: 70, stop: 4, h: 'mid', fx: 'vntPull', sfx: 'vntSail', vnt: 'in' },
      { f: 31, n: 4, seg: [VNT_HEEL_HIP, VNT_LEG_HIP], pad: 30, dmg: 80, stun: 36, bstun: 16, kb: [1020, -300], akb: [1020, -320], wb: true, stop: 10, h: 'mid', fx: 'vntHeavy', sfx: 'vntHeavy', big: 2, vnt: 'out' },
    ],
    noPush: [3, 30],
    ev: [[3, 'vntWakeFx'], [12, 'vntWakeFx'], [24, 'vntFloorFx'], [31, 'vntGroundFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 96, 560);
      if (!vntCanHold(F, O)) return;
      F.vx = 0;
      // a sucção nunca cruza: o rival fica do lado de cá, a 70 ou mais
      if (f >= 4 && f <= 30) {
        const side = sgn(O.x - F.x) || F.face, d = Math.max(70, Math.abs(O.x - F.x));
        O.x = lerp(O.x, F.x + side * (f < 12 ? d : Math.max(70, Math.min(d, 74))), 0.4); O.vx = 0;
        O.noPush = 1; O.stunT = Math.max(O.stunT, O.sf + 8);
        if (O.anim !== 'hitMid' && O.y >= -2) playAnim(O, 'hitMid');
      }
    },
    cancel: ['X'], cw: [35, 54],
  },
});

// ---------- cadastro ----------
// o kit inteiro está pronto: só agora o Monge do Vento entra no elenco compilado (buildRoster)
CHAR_DEFS.wind = VNT_DEF;
