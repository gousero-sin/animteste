// Monge da Névoa — sequências de leve e de chute (etapa 2 e combo fluido de cada direção). Cada combo fluido usa uma peça
// que só ele tem (fx/nevoa-combo.js), dá +4 de calor por acerto e não gasta: o Orvalho e o Ciclo Completo são cena, não
// usam o estado de Vapor.
// Leve: → Garoa que Anda (a copa de escudo e a garoa que anda junto); ↓ Gotas Suspensas (as gotas da copa param em anel
// e estouram no estalo de dedos); ↑ Orvalho (evapora e condensa grudado nas costas do rival no ar, escorre e o puxa);
// ← Sombra no Papel (atrás da copa só a sombra dele, que anda para o lado errado).
// Chute: parado Pingo a Pingo (goteira que acelera, uma conta da mala acende a cada chute); → Chaleira que Apita (o jato
// do bico o empurra na voadora); ↓ Pedra no Lago (três anéis d'água); ↑ Ciclo Completo (a nuvenzinha chove no rival);
// ← Cabelo de Névoa (o cabelo vira névoa no rosto do rival e o calcanhar sai do meio dela).
'use strict';

// Gotas Suspensas: os quadros em que cada uma das seis gotas estoura (uma por quadro, depois de 5 quadros paradas no anel)
const NVO_RING_POPS = [24, 25, 26, 27, 28, 29];
// Ciclo Completo: a altura em que o rival fica preso sob a nuvenzinha (baixa o bastante para a nuvem caber abaixo do HUD)
const NVO_CYCLE_Y = -165;

// empurra o rival junto (ele anda com a copa de escudo), sem passar da parede
function nvoShove(F, O, dx) {
  const lim = nvoLim();
  O.x = clamp(O.x + F.face * dx, -lim, lim);
  O.vx = 0;
}
// o lado das costas do rival (o lado oposto ao monge) e o quadro em que ele foi medido
function nvoBackSide(F, O) { return sgn(O.x - F.x) || F.face; }

Object.assign(NVO_DEF.poses, nvoPoses({
  // ---------- etapas 2 ----------
  nvoSlide2: { hip: [32, -62], ln: 18, hd: 4, hF: [56, 2], hB: [-30, 12], fF: [78, 0], fB: [-36, -4], sa: 6, sg: 18 },
  nvoAnkle2: { hip: [16, -50], ln: 34, hd: 4, hF: [50, 34], hB: [-22, 18], fF: [60, 0], fB: [-40, 0], sa: 46, sg: 16 },
  nvoRisePalm2: { hip: [0, -94], ln: -12, hd: -18, hF: [-8, 12], hB: [44, -46], fF: [22, -40], fB: [-14, -20], sa: -126, glow: 0.4 },
  nvoHook: { hip: [-10, -74], ln: -12, hd: 10, hF: [30, -4], hB: [-22, 16], fF: [30, 0], fB: [-38, 0], sa: 176, sg: 96 },
  nvoHookPull: { hip: [-22, -72], ln: -16, hd: 12, hF: [4, 6], hB: [-26, 16], fF: [22, 0], fB: [-48, 0], sa: 176, sg: 96 },
  nvoKick2: { hip: [10, -82], ln: -18, hd: 8, hF: [20, 14], hB: [-6, 20], fF: [-18, 0], fB: [78, -44] },
  nvoTideKick2: { hip: [24, -80], ln: -16, hd: 10, hF: [-8, 20], hB: [16, 10], fF: [96, -44], fB: [-22, 0] },
  nvoScoopW: { hip: [-4, -56], ln: 20, hd: 10, hF: [8, 28], hB: [26, 26], fF: [34, 0], fB: [-40, 0], sa: 120 },
  nvoScoop: { hip: [2, -70], ln: -12, hd: 6, hF: [10, 22], hB: [-30, 6], fF: [90, -34], fB: [-24, 0], sa: 130 },
  nvoAirUpKick: { hip: [0, -92], ln: -26, hd: -10, hF: [-10, 10], hB: [-30, 0], fF: [56, -90], fB: [-8, -20] },
  nvoMule2: { hip: [6, -88], ln: 30, hd: 12, hF: [-6, 22], hB: [-12, 26], fF: [24, 0], fB: [-100, -78] },
  // ---------- combos ----------
  // garoa que anda: a copa aberta de lado, de escudo, o passo lento; depois fecha e a ponta entra no estômago
  nvoScreenWalk: { hip: [10, -76], ln: 4, hd: 10, hF: [34, 6], hB: [20, 24], fF: [40, 0], fB: [-24, 0], sa: -4, sg: 16, aux: 1 },
  nvoScreenStep: { hip: [16, -78], ln: 6, hd: 8, hF: [36, 4], hB: [22, 22], fF: [24, -10], fB: [-14, 0], sa: -2, sg: 16, aux: 1 },
  nvoGutPoke: { hip: [30, -64], ln: 22, hd: -2, hF: [60, 2], hB: [-30, 10], fF: [80, 0], fB: [-36, 0], sa: 8, sg: 12, glow: 0.6 },
  // gotas suspensas: as batidas nos tornozelos e o estalo de dedos (mão de trás alta)
  nvoSnapW: { hip: [0, -78], ln: -6, hd: 4, hF: [14, 24], hB: [30, -30], fF: [36, 0], fB: [-30, 0], sa: 100, sg: 30 },
  nvoSnap: { hip: [4, -80], ln: -10, hd: 0, hF: [14, 24], hB: [42, -46], fF: [36, 0], fB: [-30, 0], sa: 100, sg: 30, glow: 0.8 },
  // orvalho: meia-forma subindo, grudado nas costas do rival, escorrendo
  nvoDewRise: { hip: [0, -110], ln: 16, hd: 20, hF: [16, 20], hB: [10, 26], fF: [8, -66], fB: [0, -58], sa: -100, sg: 50 },
  nvoDewCling: { hip: [0, -92], ln: 30, hd: 10, hF: [40, -30], hB: [36, -10], fF: [16, -30], fB: [-10, -20], sa: -150, sg: 20 },
  nvoDewSlide: { hip: [0, -96], ln: 36, hd: 16, hF: [42, 14], hB: [34, 24], fF: [14, -44], fB: [-8, -32], sa: -150, sg: 20 },
  nvoDewPull: { hip: [0, -90], ln: 40, hd: 24, hF: [36, 50], hB: [30, 52], fF: [14, -30], fB: [-10, -40], sa: -150, sg: 20, glow: 0.6 },
  // sombra no papel: a copa aberta na frente do rival; gira atrás dela; a haste fechada nas costas
  nvoPaperW: { hip: [6, -76], ln: 0, hd: 8, hF: [30, 4], hB: [22, 22], fF: [40, 0], fB: [-28, 0], sa: -6, sg: 18, aux: 1 },
  nvoPaperSpin: { hip: [0, -76], ln: 6, hd: 6, hF: [36, 2], hB: [-30, 10], fF: [34, 0], fB: [-34, 0], sa: -4, sg: 18, aux: 1 },
  nvoBackStrike: { hip: [22, -70], ln: 20, hd: 2, hF: [54, 0], hB: [32, 8], fF: [56, 0], fB: [-32, 0], sa: 26, sg: 44, sb: 74, glow: 0.6 },
  // pingo a pingo: chutes baixos e o último reto
  nvoDripKickLow: { hip: [6, -76], ln: -10, hd: 10, hF: [-4, 18], hB: [22, 20], fF: [70, -12], fB: [-24, 0] },
  nvoDripKickMid: { hip: [10, -80], ln: -16, hd: 10, hF: [-6, 20], hB: [20, 16], fF: [78, -40], fB: [-24, 0] },
  nvoDripKickHigh: { hip: [12, -86], ln: -22, hd: 6, hF: [-8, 18], hB: [18, 10], fF: [70, -110], fB: [-22, 0], glow: 0.6 },
  nvoDripChamber: { hip: [0, -80], ln: -6, hd: 10, hF: [-4, 18], hB: [22, 22], fF: [26, -30], fB: [-24, 0] },
  // chaleira que apita: a voadora empurrada pelo jato
  nvoFlyKick: { hip: [10, -110], ln: -20, hd: 6, hF: [-14, 10], hB: [-30, -4], fF: [90, -60], fB: [-20, -40], glow: 1 },
  // pedra no lago: ajoelha e a ponta bate no chão
  nvoLakeKneel: { hip: [8, -44], ln: 30, hd: 16, hF: [40, 30], hB: [-10, 36], fF: [36, 0], fB: [-36, 0], sa: 86, sg: 30 },
  nvoLakeTap: { hip: [10, -42], ln: 34, hd: 18, hF: [46, 38], hB: [-8, 40], fF: [36, 0], fB: [-36, 0], sa: 84, sg: 14, glow: 0.6 },
  // ciclo completo: a palma que manda o vapor para cima; o chute em arco que recebe
  nvoCycleCall: { hip: [-2, -80], ln: -10, hd: -16, hF: [-4, 18], hB: [34, -50], fF: [32, 0], fB: [-30, 0], glow: 0.8 },
  nvoArcKick: { hip: [6, -86], ln: -26, hd: 6, hF: [-12, 14], hB: [-30, -4], fF: [72, -86], fB: [-18, 0], glow: 0.4 },
  // cabelo de névoa: o coice de costas e o calcanhar que sai da névoa
  nvoMistHide: { hip: [-6, -64], ln: 26, hd: 30, hF: [12, 26], hB: [6, 30], fF: [32, 0], fB: [-32, 0] },
}));

Object.assign(MOVES.nevoa, {
  // ================= leve → =================
  LF2: {
    name: 'Escorre Mais', s: 6, a: 3, r: 14,
    anim: [[0, 'nvoSlide'], [2, { p: 'nvoSlideW', gh: 0.3 }, 'o'], [6, { p: 'nvoSlide2', gh: 0.8 }, 'snap'], [9, { p: 'nvoSlide2', gh: 0.3 }], [15, { p: 'nvoSlideEnd', gh: 0 }, 'o'], [23, 'ready', 'sine']],
    vel: [[0, 0], [2, 660], [7, 240], [10, 0]],
    hits: [{ f: 6, n: 3, seg: NVO_TIP, pad: 20, dmg: 30, stun: 21, bstun: 11, kb: [200, 0], stop: 4, h: 'mid', fx: 'nvoTap', sfx: 'nvoTap' }],
    ev: [[2, 'nvoSlideFx'], [6, 'nvoTipFx']],
  },
  // garoa que anda: o escudo de papel na frente e a garoa que cai num retângulo à frente dele, andando junto; fecha a copa
  // e a ponta entra no estômago
  LCF: {
    name: 'Garoa que Anda', s: 3, a: 31, r: 22, multi: true,
    anim: [
      [0, 'nvoSlide2'], [2, { p: 'nvoScreenWalk', gh: 0.3 }, 'o'], [3, { p: 'nvoScreenWalk', hip: [16, -76] }, 'snap'], [8, 'nvoScreenStep', 'sine'], [14, 'nvoScreenWalk', 'sine'],
      [20, 'nvoScreenStep', 'sine'], [26, 'nvoScreenWalk', 'sine'], [29, { p: 'nvoShut', gh: 0.4 }, 'o'], [32, { p: 'nvoGutPoke', gh: 1 }, 'snap'], [38, 'nvoGutPoke'], [46, { p: 'nvoLungeEnd', gh: 0 }, 'o'], [56, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, box: [10, -200, 120, 200], dmg: 20, stun: 30, bstun: 10, kb: [40, 0], stop: 3, h: 'mid', fx: 'nvoSplash', sfx: 'nvoOpen' },
      { f: 8, n: 2, box: [30, -240, 140, 240], dmg: 12, stun: 30, bstun: 9, kb: [0, 0], stop: 2, h: 'high', fx: 'nvoRain', sfx: 'nvoDrip' },
      { f: 14, n: 2, box: [30, -240, 140, 240], dmg: 12, stun: 30, bstun: 9, kb: [0, 0], stop: 2, h: 'high', fx: 'nvoRain', sfx: 'nvoDrip' },
      { f: 20, n: 2, box: [30, -240, 140, 240], dmg: 12, stun: 30, bstun: 9, kb: [0, 0], stop: 2, h: 'high', fx: 'nvoRain', sfx: 'nvoDrip' },
      { f: 26, n: 2, box: [30, -240, 140, 240], dmg: 12, stun: 30, bstun: 9, kb: [0, 0], stop: 2, h: 'high', fx: 'nvoRain', sfx: 'nvoDrip' },
      { f: 32, n: 3, seg: NVO_TIP, pad: 30, dmg: 52, stun: 36, bstun: 16, kb: [980, -220], akb: [980, -260], wb: true, stop: 9, h: 'mid', fx: 'nvoHeavy', sfx: 'nvoStaff', big: 1 },
    ],
    noPush: [4, 31],
    ev: [[3, 'nvoDrizzleWalk'], [29, 'nvoShutFx'], [32, 'nvoTipFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 80, 560);
      if (!nvoCanHold(F, O)) return;
      // o passo lento, o rival levado na frente do papel
      if (f >= 4 && f <= 28) { nvoShove(F, O, 2.4); nvoPin(M, F, O, f, 4, 28, 'hitMid'); chaseTo(F, O, 84, 150); }
      if (f >= 29 && f <= 32) F.vx = F.face * 260;
    },
    cancel: ['X'], cw: [34, 52],
  },

  // ================= leve ↓ =================
  LD2: {
    name: 'Segundo Respingo', s: 5, a: 2, r: 12,
    anim: [[0, 'nvoAnkle'], [3, { p: 'nvoAnkleW', gh: 0.3 }, 'o'], [5, { p: 'nvoAnkle2', gh: 0.8 }, 'snap'], [7, 'nvoAnkle2'], [12, { p: 'nvoAnkleW', gh: 0 }, 'o'], [19, 'ready', 'sine']],
    vel: [[0, 0], [2, 300], [6, 0]],
    hits: [{ f: 5, n: 2, seg: NVO_TIP, pad: 22, dmg: 28, stun: 21, bstun: 11, kb: [140, 0], stop: 4, h: 'low', fx: 'nvoTap', sfx: 'nvoTap' }],
    ev: [[5, 'nvoAnkleFx']],
  },
  // gotas suspensas: duas batidas da ponta nos tornozelos; as seis gotas da copa param no ar em anel em volta das pernas
  // do rival; ele estala os dedos e todas estouram juntas: o rival senta
  LCD: {
    name: 'Gotas Suspensas', s: 3, a: 27, r: 22, multi: true,
    anim: [
      [0, 'nvoAnkle2'], [1, { p: 'nvoAnkleW', gh: 0.3 }, 'o'], [3, { p: 'nvoAnkle', gh: 0.8 }, 'snap'], [5, 'nvoAnkleW', 'o'], [8, { p: 'nvoAnkle2', gh: 0.8 }, 'snap'],
      [12, { p: 'nvoShakeEnd', aux: 1, gh: 0.3 }, 'o'], [16, { p: 'nvoShake', aux: 1 }, 'snap'], [19, { p: 'nvoSnapW', aux: 0.3 }, 'o'], [23, { p: 'nvoSnap', gh: 0.5 }, 'snap'],
      [30, 'nvoSnap'], [40, { p: 'nvoSnapW', gh: 0 }, 'o'], [52, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 2, seg: NVO_TIP, pad: 26, dmg: 22, stun: 30, bstun: 10, kb: [30, 0], stop: 3, h: 'low', fx: 'nvoTap', sfx: 'nvoTap' },
      { f: 8, n: 2, seg: NVO_TIP, pad: 26, dmg: 22, stun: 30, bstun: 10, kb: [0, 0], stop: 3, h: 'low', fx: 'nvoTap', sfx: 'nvoTap' },
      // as seis gotas estouram em cadeia, uma por quadro (6 × 12); a última senta o rival. O calor vem uma vez (na última)
      ...NVO_RING_POPS.map((f, i) => (i < NVO_RING_POPS.length - 1
        ? { f, n: 1, box: [10, -170, 200, 170], dmg: 12, stun: 24, bstun: 6, kb: [0, 0], stop: 2, h: 'low', fx: 'nvoRain', sfx: 'nvoDrip', nvoNoHeat: 1 }
        : { f, n: 1, box: [10, -170, 200, 170], dmg: 12, stun: 36, bstun: 14, kb: [120, -160], kd: true, stop: 10, h: 'low', fx: 'nvoBurst', sfx: 'nvoSpray', big: 2 })),
    ],
    noPush: [4, 30],
    ev: [[3, 'nvoAnkleFx'], [8, 'nvoAnkleFx'], [14, 'nvoDropsRing'], [23, 'nvoSnapFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 74, 560);
      if (!nvoCanHold(F, O)) return;
      nvoPin(M, F, O, f, 4, NVO_RING_POPS[NVO_RING_POPS.length - 2], 'hitLow');
      if (f >= 4 && f <= 22) chaseTo(F, O, 96, 200);
    },
    cancel: ['X'], cw: [32, 50],
  },

  // ================= leve ↑ =================
  LU2: {
    name: 'Sobe o Vapor', s: 6, a: 3, r: 18, landEnds: true, landLag: 6,
    anim: [[0, 'nvoRisePalmTop'], [2, { p: 'nvoCrouch', gh: 0.2 }, 'o'], [4, { p: 'nvoTuck', gh: 0.6 }, 'o'], [6, { p: 'nvoRisePalm2', gh: 0.8 }, 'snap'], [9, { p: 'nvoRisePalm2', gh: 0.3 }], [18, { p: 'nvoFall', gh: 0 }, 'sine'], [27, 'nvoFall']],
    script(M, F, O, f) {
      if (f === 2) leapAfter(F, O, -820, 440);
      if (f >= 2 && f <= 9) chaseTo(F, O, 58, 520);
    },
    hits: [{ f: 6, n: 3, seg: NVO_PALM_B, pad: 26, dmg: 34, stun: 26, bstun: 12, kb: [60, -760], akb: [50, -780], stop: 4, h: 'high', fx: 'nvoSteam', sfx: 'nvoHiss' }],
    ev: [[2, 'nvoSteamPuff']],
  },
  // orvalho: a palma lança; ele evapora para cima e condensa grudado nas costas do rival no ar, como orvalho na folha;
  // escorre pelo corpo dele (ombro, quadril) e no tornozelo o puxa para o chão
  LCU: {
    name: 'Orvalho', s: 3, a: 25, r: 24, multi: true, landEnds: true, landLag: 10,
    anim: [
      [0, 'nvoRisePalm2'], [1, { p: 'nvoRisePalmW', gh: 0.3 }, 'o'], [3, { p: 'nvoRisePalm', gh: 0.8 }, 'snap'], [6, { p: 'nvoDewRise', vis: 0.5, gh: 1 }, 'o'],
      [12, { p: 'nvoDewRise', vis: 0.35, gh: 1 }, 'sine'], [14, { p: 'nvoDewCling', vis: 1, gh: 0.4 }, 'snap'], [16, { p: 'nvoDewCling', gh: 0.2 }], [20, { p: 'nvoDewSlide', gh: 0.3 }, 'sine'],
      [24, { p: 'nvoDewSlide', ln: 44 }, 'sine'], [28, { p: 'nvoDewPull', gh: 1 }, 'snap'], [34, 'nvoDewPull'], [42, { p: 'nvoFall', gh: 0 }, 'sine'], [52, 'nvoFall'],
    ],
    hits: [
      { f: 3, n: 3, seg: NVO_PALM_B, pad: 30, dmg: 24, stun: 32, kb: [20, -520], akb: [20, -520], stop: 3, h: 'high', fx: 'nvoSteam', sfx: 'nvoHiss' },
      { f: 16, n: 2, box: [-30, -260, 150, 260], dmg: 16, stun: 32, kb: [0, 0], akb: [0, -10], stop: 3, h: 'high', fx: 'nvoDew', sfx: 'nvoDrip' },
      { f: 21, n: 2, box: [-30, -260, 150, 300], dmg: 16, stun: 32, kb: [0, 0], akb: [0, -10], stop: 3, h: 'mid', fx: 'nvoDew', sfx: 'nvoDrip' },
      { f: 28, n: 3, box: [-40, -220, 170, 340], dmg: 62, stun: 36, kb: [40, 1000], akb: [40, 1120], gb: true, stop: 10, h: 'high', fx: 'nvoHeavy', sfx: 'nvoGutter', big: 2 },
    ],
    ev: [[3, 'nvoSteamPuff'], [6, 'nvoDewVanish'], [14, 'nvoDewCondense'], [28, 'nvoDewPullFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 64, 520);
      if (!nvoCanHold(F, O)) return;
      // o rival fica no alto, preso no orvalho
      if (f === 4) { F.nvoSide = nvoBackSide(F, O); F.nvoDewY = Math.min(-160, O.y - 120); }
      const side = F.nvoSide || F.face, top = F.nvoDewY || -200;
      if (f >= 4 && f <= 27) nvoHoldAt(O, O.x, lerp(O.y, top, f < 12 ? 0.35 : 0.6), 0.6, 'airHit');
      // meia-forma: some subindo (intangível) e condensa nas costas dele
      if (f >= 5 && f <= 12) { F.inv = Math.max(F.inv, 1); F.noPush = 1; const u = Ease.io((f - 4) / 8); nvoGoTo(F, lerp(F.x, O.x + side * 46, u), lerp(F.y, O.y - 30, u)); }
      if (f >= 13 && f <= 27) {
        F.noPush = 1; F.face = -side;
        // escorre: do ombro ao tornozelo dele
        nvoGoTo(F, O.x + side * 44, O.y - 30 + Ease.sine((f - 13) / 14) * 90);
      }
      if (f === 28) { F.vy = -200; F.vx = 0; F.noPush = 0; }
    },
    cancel: ['X'], cw: [31, 48],
  },

  // ================= leve ← =================
  LB2: {
    name: 'Puxa pela Haste', s: 7, a: 3, r: 16,
    anim: [[0, 'nvoTwirlBack'], [3, { p: 'nvoHook', gh: 0.3 }, 'o'], [7, { p: 'nvoHook', hF: [40, -6], gh: 0.8 }, 'snap'], [10, { p: 'nvoHookPull', gh: 0.4 }, 'o'], [16, { p: 'nvoHookPull', gh: 0 }], [26, 'ready', 'sine']],
    vel: [[0, 0], [3, 480], [7, 120], [9, 0], [12, -140], [16, 0]],
    hits: [{ f: 7, n: 3, seg: [['hF', 'butt'], NVO_HAND], pad: 24, dmg: 32, stun: 26, bstun: 12, kb: [0, 0], pullTo: 70, stop: 4, h: 'mid', fx: 'nvoTap', sfx: 'nvoStaff' }],
    ev: [[7, 'nvoHookFx']],
  },
  // sombra no papel: abre a copa na frente do rival e gira; atrás do papel só se vê a sombra dele, que anda para o lado
  // errado; ele sai do outro lado e a haste fechada bate nas costas
  LCB: {
    name: 'Sombra no Papel', s: 3, a: 23, r: 26, multi: true,
    anim: [
      [0, 'nvoHookPull'], [1, { p: 'nvoPaperW', gh: 0.3 }, 'o'], [3, { p: 'nvoPaperW', hip: [16, -76], gh: 0.6 }, 'snap'], [6, { p: 'nvoPaperSpin', turn: 0.5, vis: 0.6 }, 'o'],
      [10, { p: 'nvoPaperSpin', turn: 1, vis: 0.25 }, 'l'], [15, { p: 'nvoPaperSpin', turn: 1.5, vis: 0.25 }, 'l'], [18, { p: 'nvoShut', turn: 2, vis: 1, gh: 1 }, 'o'],
      [21, { p: 'nvoSwingW', turn: 2, gh: 0.6 }, 'o'], [24, { p: 'nvoBackStrike', turn: 2, gh: 1 }, 'snap'], [30, { p: 'nvoBackStrike', turn: 2 }], [40, { p: 'nvoSwingEnd', turn: 2, gh: 0 }, 'o'], [52, { p: 'ready', turn: 2 }, 'sine'],
    ],
    hits: [
      { f: 3, n: 3, box: [10, -200, 130, 200], dmg: 20, stun: 30, bstun: 10, kb: [0, 0], stop: 3, h: 'mid', fx: 'nvoSplash', sfx: 'nvoOpen' },
      { f: 9, n: 2, box: [-110, -210, 230, 210], dmg: 18, stun: 30, bstun: 10, kb: [0, 0], stop: 3, h: 'mid', fx: 'nvoSplash', sfx: 'nvoMist' },
      { f: 15, n: 2, box: [-110, -210, 230, 210], dmg: 18, stun: 30, bstun: 10, kb: [0, 0], stop: 3, h: 'mid', fx: 'nvoSplash', sfx: 'nvoMist' },
      { f: 24, n: 4, seg: [NVO_HASTE, NVO_HAND], pad: 30, dmg: 62, stun: 36, bstun: 16, kb: [960, -260], akb: [960, -280], wb: true, stop: 10, h: 'mid', fx: 'nvoHeavy', sfx: 'nvoStaff', big: 2 },
    ],
    noPush: [4, 23],
    ev: [[3, 'nvoOpenFx'], [6, 'nvoShadowPlay'], [18, 'nvoShutFx'], [24, 'nvoSwingFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 76, 560);
      if (!nvoCanHold(F, O)) return;
      nvoPin(M, F, O, f, 4, 23, 'hitMid');
      if (f >= 4 && f <= 16) chaseTo(F, O, 70, 220);
      if (f === 17) crossUp(M, F, O, 72, 'nvoCross');
      if (f >= 18 && f <= 23) { nvoFaceO(F, O); if (f >= 21) F.vx = F.face * 150; }
    },
    cancel: ['X'], cw: [28, 50],
  },

  // ================= chute parado =================
  K2: {
    name: 'Pé de Riacho Duplo', s: 6, a: 3, r: 14,
    anim: [[0, 'nvoKick'], [3, { p: 'nvoKickW', fB: [20, -30], fF: [30, 0] }, 'o'], [6, { p: 'nvoKick2', gh: 0.7 }, 'snap'], [9, { p: 'nvoKick2', gh: 0.3 }], [15, { p: 'nvoKickW', gh: 0 }, 'o'], [23, 'ready', 'sine']],
    vel: [[0, 0], [3, 320], [7, 120], [10, 0]],
    hits: [{ f: 6, n: 3, seg: NVO_HEEL_HIP, pad: 22, dmg: 40, stun: 23, bstun: 13, kb: [320, 0], stop: 5, h: 'mid', fx: 'nvoSplash', sfx: 'nvoKickHit' }],
    ev: [[6, 'nvoKickArc']],
  },
  // pingo a pingo: quatro chutes no ritmo de goteira que acelera (pinga… pinga… pinga-pinga), baixo, baixo, médio, alto;
  // a cada um uma conta da mala acende; o último empurra reto
  KC: {
    name: 'Pingo a Pingo', s: 3, a: 24, r: 24, multi: true,
    anim: [
      [0, 'nvoKick2'], [1, { p: 'nvoDripChamber', gh: 0.2 }, 'o'], [3, { p: 'nvoDripKickLow', gh: 0.7 }, 'snap'], [7, 'nvoDripChamber', 'o'], [10, 'nvoDripChamber'],
      [13, { p: 'nvoDripKickLow', gh: 0.7 }, 'snap'], [16, 'nvoDripChamber', 'o'], [19, { p: 'nvoDripKickMid', gh: 0.8 }, 'snap'], [21, 'nvoDripChamber', 'o'],
      [23, { p: 'nvoDripKickHigh', gh: 1 }, 'snap'], [29, 'nvoDripKickHigh'], [38, { p: 'nvoKickEnd', gh: 0 }, 'o'], [51, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 2, seg: NVO_LEG, pad: 26, dmg: 24, stun: 30, bstun: 10, kb: [30, 0], stop: 3, h: 'low', fx: 'nvoBead', sfx: 'nvoBeads' },
      { f: 13, n: 2, seg: NVO_LEG, pad: 26, dmg: 24, stun: 30, bstun: 10, kb: [0, 0], stop: 3, h: 'low', fx: 'nvoBead', sfx: 'nvoBeads' },
      { f: 19, n: 2, seg: NVO_LEG_HIP, pad: 26, dmg: 26, stun: 30, bstun: 10, kb: [0, 0], stop: 3, h: 'mid', fx: 'nvoBead', sfx: 'nvoBeads' },
      { f: 23, n: 4, seg: NVO_LEG_HIP, pad: 30, dmg: 60, stun: 36, bstun: 16, kb: [960, 0], akb: [960, -300], wb: true, stop: 10, h: 'high', fx: 'nvoHeavy', sfx: 'nvoKickHit', big: 2 },
    ],
    noPush: [4, 24],
    ev: [[3, 'nvoBeadFx'], [13, 'nvoBeadFx'], [19, 'nvoBeadFx'], [23, 'nvoBeadFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 82, 560);
      if (!nvoCanHold(F, O)) return;
      nvoPin(M, F, O, f, 4, 24, 'hitLow');
      if (f >= 4 && f <= 21) chaseTo(F, O, 80, 240);
      if (f >= 21 && f <= 24) F.vx = F.face * 240;
    },
    cancel: ['X'], cw: [28, 48],
  },

  // ================= chute → =================
  KF2: {
    name: 'Maré que Avança', s: 8, a: 3, r: 16,
    anim: [[0, 'nvoTideKick'], [3, { p: 'nvoTideKickW', gh: 0.3 }, 'o'], [8, { p: 'nvoTideKick2', gh: 0.8 }, 'snap'], [11, { p: 'nvoTideKick2', gh: 0.3 }], [18, { p: 'nvoTideKickEnd', gh: 0 }, 'o'], [27, 'ready', 'sine']],
    vel: [[0, 0], [3, 760], [9, 420], [13, 0]],
    hits: [{ f: 8, n: 3, seg: NVO_LEG_HIP, pad: 22, dmg: 42, stun: 22, bstun: 13, kb: [380, 0], stop: 5, h: 'mid', fx: 'nvoSplash', sfx: 'nvoKickHit' }],
    ev: [[3, 'nvoSlideFx'], [8, 'nvoKickArc']],
  },
  // chaleira que apita: três chutes avançando e a chaleira chia cada vez mais agudo; no quarto ela apita e o jato de
  // vapor do bico o empurra numa voadora
  KCF: {
    name: 'Chaleira que Apita', s: 3, a: 25, r: 24, multi: true, landEnds: true, landLag: 10,
    anim: [
      [0, 'nvoTideKick2'], [1, { p: 'nvoTideKickW', gh: 0.3 }, 'o'], [3, { p: 'nvoTideKick', gh: 0.8 }, 'snap'], [6, { p: 'nvoTideKickW', gh: 0.3 }, 'o'],
      [9, { p: 'nvoTideKick2', gh: 0.8 }, 'snap'], [12, { p: 'nvoTideKickW', gh: 0.3 }, 'o'], [15, { p: 'nvoTideKick', gh: 0.8, glow: 0.4 }, 'snap'],
      [19, { p: 'nvoDripChamber', glow: 0.8 }, 'o'], [22, { p: 'nvoFlyKick', gh: 1, glow: 1 }, 'snap'], [28, 'nvoFlyKick'], [36, { p: 'nvoFall', gh: 0, glow: 0 }, 'o'], [52, 'nvoFall'],
    ],
    hits: [
      { f: 3, n: 3, seg: NVO_LEG_HIP, pad: 28, dmg: 24, stun: 32, bstun: 10, kb: [40, 0], stop: 3, h: 'mid', fx: 'nvoSplash', sfx: 'nvoKickHit' },
      { f: 9, n: 3, box: [0, -180, 180, 180], dmg: 24, stun: 32, bstun: 10, kb: [0, 0], stop: 3, h: 'mid', fx: 'nvoSplash', sfx: 'nvoKickHit' },
      { f: 15, n: 3, box: [0, -180, 180, 180], dmg: 26, stun: 32, bstun: 10, kb: [0, 0], stop: 3, h: 'mid', fx: 'nvoSteam', sfx: 'nvoKickHit' },
      { f: 24, n: 4, box: [-10, -220, 220, 220], dmg: 64, stun: 36, bstun: 16, kb: [1040, -280], akb: [1040, -300], wb: true, stop: 10, h: 'mid', fx: 'nvoSteam', sfx: 'nvoKettle', big: 2 },
    ],
    noPush: [4, 24],
    impulse: [[21, -520]],
    ev: [[3, 'nvoKettleHiss'], [9, 'nvoKettleHiss'], [15, 'nvoKettleHiss'], [21, 'nvoKettleJet']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 84, 620);
      if (!nvoCanHold(F, O)) return;
      if (f >= 4 && f <= 20) { nvoShove(F, O, 2.6); nvoPin(M, F, O, f, 4, 20, 'hitMid'); chaseTo(F, O, 82, 280); }
      // o jato do bico empurra a voadora
      if (f >= 21 && f <= 24) F.vx = F.face * 520;
      if (f > 24) F.vx *= 0.85;
    },
    cancel: ['X'], cw: [27, 48],
  },

  // ================= chute ↓ =================
  KD2: {
    name: 'Enxurrada Rasa', s: 7, a: 3, r: 16,
    anim: [[0, 'nvoSweep'], [3, { p: 'nvoScoopW', gh: 0.2 }, 'o'], [7, { p: 'nvoScoop', gh: 0.8 }, 'snap'], [10, { p: 'nvoScoop', gh: 0.3 }], [17, { p: 'nvoScoopW', gh: 0 }, 'o'], [26, 'ready', 'sine']],
    vel: [[0, 0], [2, 360], [7, 60], [9, 0]],
    hits: [{ f: 7, n: 3, seg: NVO_LEG, pad: 26, dmg: 40, stun: 26, bstun: 12, kb: [80, -460], akb: [70, -440], stop: 5, h: 'low', fx: 'nvoSplash', sfx: 'nvoSweep' }],
    ev: [[7, 'nvoKickArc']],
  },
  // pedra no lago: ajoelha e bate a ponta da haste no chão; três anéis d'água se abrem do ponto, cada um maior, cada um
  // acerta baixo; o terceiro senta o rival
  KCD: {
    name: 'Pedra no Lago', s: 3, a: 26, r: 24, multi: true,
    anim: [
      [0, 'nvoScoop'], [1, { p: 'nvoSweepW', gh: 0.3 }, 'o'], [3, { p: 'nvoSweep', gh: 0.8 }, 'snap'], [6, { p: 'nvoLakeKneel', gh: 0.3 }, 'o'], [9, { p: 'nvoLakeTap', gh: 0.6 }, 'snap'],
      [12, 'nvoLakeKneel', 'o'], [16, { p: 'nvoLakeTap', gh: 0.4 }, 'snap'], [19, 'nvoLakeKneel', 'o'], [24, { p: 'nvoLakeTap', gh: 0.8, glow: 1 }, 'snap'], [32, 'nvoLakeTap'],
      [42, { p: 'nvoLakeKneel', glow: 0 }, 'o'], [53, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: NVO_LEG, pad: 28, dmg: 24, stun: 34, bstun: 10, kb: [20, 0], stop: 3, h: 'low', fx: 'nvoSplash', sfx: 'nvoSweep' },
      { f: 10, n: 2, box: [20, -70, 160, 70], dmg: 28, stun: 34, bstun: 10, kb: [0, 0], stop: 4, h: 'low', fx: 'nvoRing', sfx: 'nvoRipple' },
      { f: 17, n: 2, box: [0, -80, 220, 80], dmg: 30, stun: 34, bstun: 10, kb: [0, 0], stop: 4, h: 'low', fx: 'nvoRing', sfx: 'nvoRipple' },
      { f: 25, n: 3, box: [-30, -90, 290, 90], dmg: 58, stun: 36, bstun: 16, kb: [260, 0], kd: true, stop: 10, h: 'low', fx: 'nvoRingBig', sfx: 'nvoRipple', big: 2 },
    ],
    noPush: [4, 28],
    ev: [[3, 'nvoSweepFx'], [9, 'nvoStoneTap'], [10, 'nvoLakeRing'], [16, 'nvoStoneTap'], [17, 'nvoLakeRing'], [24, 'nvoStoneTap'], [25, 'nvoLakeRing']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 80, 620);
      if (!nvoCanHold(F, O)) return;
      nvoPin(M, F, O, f, 4, 26, 'hitLow');
      if (f >= 4 && f <= 8) chaseTo(F, O, 96, 220);
      if (f >= 9) F.vx = 0;
    },
    cancel: ['X'], cw: [30, 50],
  },

  // ================= chute ↑ =================
  KU2: {
    name: 'Bruma Alta', s: 7, a: 3, r: 18, landEnds: true, landLag: 8,
    anim: [[0, 'nvoMistKickTop'], [2, { p: 'nvoTuck', gh: 0.3 }, 'o'], [7, { p: 'nvoAirUpKick', gh: 0.8 }, 'snap'], [10, { p: 'nvoAirUpKick', gh: 0.3 }], [18, { p: 'nvoFall', gh: 0 }, 'o'], [28, 'nvoFall']],
    script(M, F, O, f) { if (f === 2) leapAfter(F, O, -1080, 300); },
    hits: [{ f: 7, n: 3, seg: NVO_LEG, pad: 30, dmg: 44, stun: 30, kb: [60, -760], akb: [60, -820], stop: 5, h: 'high', fx: 'nvoSteam', sfx: 'nvoKickHit' }],
    ev: [[2, 'nvoSteamPuff']],
  },
  // ciclo completo: o chute lança; ele NÃO sobe: o vapor sai do corpo dele e forma uma nuvenzinha acima do rival, que
  // chove três gotas grossas nele; o rival cai e ele o recebe com um chute em arco. O ciclo acontece no rival
  KCU: {
    name: 'Ciclo Completo', s: 3, a: 27, r: 24, multi: true,
    anim: [
      [0, 'nvoAirUpKick'], [1, { p: 'nvoMistKickW', gh: 0.3 }, 'o'], [3, { p: 'nvoMistKick', gh: 0.8 }, 'snap'], [6, { p: 'nvoMistKickTop', gh: 0.3 }], [9, { p: 'nvoCycleCall', gh: 0.4 }, 'o'],
      [14, { p: 'nvoCycleCall', hd: -20 }, 'sine'], [20, { p: 'nvoCycleCall', hd: -12 }, 'sine'], [24, { p: 'nvoKickW', gh: 0.4 }, 'o'], [28, { p: 'nvoArcKick', gh: 1 }, 'snap'], [34, 'nvoArcKick'],
      [42, { p: 'nvoKickEnd', gh: 0 }, 'o'], [54, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: NVO_LEG_HIP, pad: 28, dmg: 26, stun: 34, kb: [20, -620], akb: [20, -620], stop: 3, h: 'high', fx: 'nvoSteam', sfx: 'nvoKickHit' },
      ...[12, 16, 20].map(f => ({ f, n: 2, box: [20, -380, 190, 380], dmg: 18, stun: 34, kb: [0, 0], akb: [0, 40], stop: 3, h: 'high', fx: 'nvoRain', sfx: 'nvoDrop' })),
      { f: 28, n: 3, box: [0, -260, 190, 260], dmg: 60, stun: 36, bstun: 16, kb: [780, -520], akb: [780, -560], stop: 10, h: 'mid', fx: 'nvoHeavy', sfx: 'nvoKickHit', big: 2 },
    ],
    noPush: [4, 28],
    ev: [[3, 'nvoSteamPuff'], [8, 'nvoCycleCloud'], [12, 'nvoCycleDrop'], [16, 'nvoCycleDrop'], [20, 'nvoCycleDrop']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 70, 520);
      if (!nvoCanHold(F, O)) return;
      // no alto, debaixo da nuvenzinha; depois cai para o chute em arco
      if (f >= 4 && f <= 21) nvoHoldAt(O, F.x + F.face * 96, lerp(O.y, NVO_CYCLE_Y, 0.3), 0.5, 'airHit');
      if (f >= 22 && f <= 27) nvoHoldAt(O, F.x + F.face * 90, lerp(NVO_CYCLE_Y, -70, Ease.i2((f - 21) / 6)), 0.7, 'airHit');
      if (f >= 4 && f <= 27) F.vx = 0;
    },
    cancel: ['X'], cw: [31, 50],
  },

  // ================= chute ← =================
  KB2: {
    name: 'Remanso de Volta', s: 8, a: 3, r: 18,
    anim: [[0, { p: 'ready', turn: 2 }], [3, { p: 'nvoMuleW', turn: 2.5 }, 'i2'], [8, { p: 'nvoMule2', turn: 3, gh: 0.7 }, 'snap'], [11, { p: 'nvoMule2', turn: 3.1, gh: 0.3 }], [19, { p: 'ready', turn: 4, gh: 0 }, 'o'], [29, { p: 'ready', turn: 4 }]],
    vel: [[0, 0], [3, 620], [8, 120], [10, 0]],
    hits: [{ f: 8, n: 3, seg: [NVO_LEG, NVO_HEEL], pad: 26, dmg: 44, stun: 24, bstun: 15, kb: [0, 0], pullTo: 86, stop: 5, h: 'mid', fx: 'nvoSplash', sfx: 'nvoKickHit' }],
    ev: [[8, 'nvoKickArc']],
  },
  // cabelo de névoa: coice de costas; o cabelo prata se desfaz numa nuvem no rosto do rival (ele esfrega os olhos) e,
  // escondido nela, ele passa para o outro lado; do meio da névoa sai o calcanhar que o manda embora
  KCB: {
    name: 'Cabelo de Névoa', s: 3, a: 26, r: 26, multi: true,
    anim: [
      [0, { p: 'ready', turn: 0 }], [1, { p: 'nvoMuleW', turn: 0.5, gh: 0.2 }, 'i2'], [3, { p: 'nvoMule', turn: 1, gh: 0.8 }, 'snap'], [6, { p: 'nvoMuleW', turn: 1.2 }, 'o'],
      [9, { p: 'nvoMistHide', turn: 1.6, gh: 0.6 }, 'o'], [13, { p: 'nvoMistHide', turn: 2, vis: 0.35, gh: 1 }, 'sine'], [19, { p: 'nvoMistHide', turn: 2, vis: 0.35 }],
      [22, { p: 'nvoMuleW', turn: 2.5, vis: 1, gh: 0.6 }, 'i2'], [26, { p: 'nvoMule2', turn: 3, gh: 1 }, 'snap'], [32, { p: 'nvoMule2', turn: 3.1 }], [42, { p: 'ready', turn: 4, gh: 0 }, 'o'], [55, { p: 'ready', turn: 4 }, 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: NVO_HEEL_HIP, pad: 26, dmg: 28, stun: 34, bstun: 12, kb: [0, 0], stop: 4, h: 'mid', fx: 'nvoSplash', sfx: 'nvoKickHit' },
      { f: 10, n: 2, box: [-60, -260, 240, 140], dmg: 16, stun: 36, bstun: 10, kb: [0, 0], stop: 3, h: 'high', fx: 'nvoHairMist', sfx: 'nvoMist' },
      { f: 16, n: 2, box: [-120, -260, 280, 140], dmg: 16, stun: 36, bstun: 10, kb: [0, 0], stop: 3, h: 'high', fx: 'nvoHairMist', sfx: 'nvoMist' },
      { f: 26, n: 4, seg: [NVO_HEEL, NVO_HEEL_HIP], pad: 32, dmg: 70, stun: 36, bstun: 16, kb: [1020, -300], akb: [1020, -320], wb: true, stop: 10, h: 'mid', fx: 'nvoHeavy', sfx: 'nvoKickHit', big: 2 },
    ],
    noPush: [4, 26],
    ev: [[3, 'nvoKickArc'], [9, 'nvoHairCloud'], [26, 'nvoHeelOut']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 80, 560);
      if (!nvoCanHold(F, O)) return;
      nvoPin(M, F, O, f, 4, 25, 'nvoBlind');
      if (f >= 4 && f <= 12) chaseTo(F, O, 76, 220);
      // escondido na névoa, passa para o outro lado
      if (f === 15) crossUp(M, F, O, 74, 'nvoCross');
      if (f >= 16 && f <= 25) { nvoFaceO(F, O); F.vx = 0; }
    },
    cancel: ['X'], cw: [30, 52],
  },
});
