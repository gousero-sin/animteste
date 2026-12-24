// Samra — os dez especiais (o supremo e a cena estão em samra-extra.js). Todos leem ou mexem na duna (moves/samra.js):
//   SN  Punhado do Deserto   +24 a 120 u           amontoa entre os dois
//   SF  Empurrar a Duna      leva a areia          a encosta da frente fica íngreme
//   SD  Pisar a Crista       +20 e baixa o limite  a duna no limite cai para o lado do rival
//   SU  Coluna de Pó         +9 aos pés            sobe com ela, mais alto de cima da duna
//   SB  Encher o Odre        −60 em até 160 u      recua e recolhe
//   HD  Areia Movediça       pega pelos pés        fundo (20 medidas) enterra até o joelho
//   HB  Véu de Areia         apaga projétil leve
//   JS  Chuva de Areia       +24 em faixa larga
//   JSD Queda da Pedra       espalha a duna para os dois lados
'use strict';

const SMR_DEEP = 14;          // medidas sob o rival para a Areia Movediça enterrar
const SMR_LIGHT_PROJ = 70;    // o véu apaga projétil de até este dano

Object.assign(SMR_DEF.poses, smrPoses({
  // punhado: a mão de trás entra na boca do odre, o corpo gira e o braço inteiro solta o jorro
  smrScoopW: { hip: [-10, -72], ln: -6, hd: -4, hF: [30, -4], hB: [-24, -8], fF: [32, 0], fB: [-48, 0], aux: 0.4 },
  smrScoopB: { hip: [-14, -70], ln: -14, hd: -6, hF: [26, 6], hB: [-44, 16], fF: [30, -10], fB: [-50, 0], aux: 1, glow: 0.4 },
  smrThrow: { hip: [24, -64], ln: 30, hd: -10, hF: [-26, 16], hB: [62, -4], fF: [66, 0], fB: [-40, -8], aux: 1, glow: 0.9 },
  smrThrowEnd: { hip: [18, -66], ln: 26, hd: -8, hF: [-10, 22], hB: [52, 26], fF: [62, 0], fB: [-42, 0], aux: 0.5 },
  // empurrar a duna: ombro e as duas mãos rentes ao chão, como quem empurra uma carroça atolada
  smrPushW: { hip: [-18, -54], ln: 30, hd: -14, hF: [20, 32], hB: [6, 34], fF: [30, 0], fB: [-54, 0] },
  smrPush: { hip: [20, -48], ln: 56, hd: -34, hF: [44, 34], hB: [34, 42], fF: [46, 0], fB: [-54, 0], aux: 0.6 },
  smrPushB: { hip: [26, -50], ln: 54, hd: -32, hF: [46, 32], hB: [36, 40], fF: [72, 0], fB: [-34, -6], aux: 0.6 },
  smrPushEnd: { hip: [22, -56], ln: 36, hd: -16, hF: [48, 14], hB: [30, 28], fF: [70, 0], fB: [-40, 0] },
  // pisar a crista: o joelho sobe até o peito, o manto sobe junto, e a sola inteira acorda a duna
  smrStampW: { hip: [-6, -88], ln: -8, hd: 6, hF: [40, -34], hB: [-38, -26], fF: [26, -62], fB: [-22, 0] },
  smrStamp: { hip: [8, -56], ln: 22, hd: 4, hF: [46, 10], hB: [-42, 2], fF: [50, 0], fB: [-40, 0], glow: 0.6 },
  smrStampEnd: { hip: [4, -60], ln: 14, hd: -4, hF: [48, -10], hB: [-24, 14], fF: [48, 0], fB: [-40, 0] },
  // coluna de pó: gira com os braços abertos, o manto em roda
  smrWhirlW: { hip: [-2, -48], ln: 22, hd: -6, hF: [-22, 24], hB: [24, 26], fF: [36, 0], fB: [-38, 0], aux: 0.5 },
  smrWhirlA: { hip: [0, -92], ln: 4, hd: -14, hF: [48, -36], hB: [-46, -20], fF: [16, -20], fB: [-14, -34], aux: 1, glow: 0.7 },
  smrWhirlB: { hip: [0, -92], ln: 0, hd: -16, hF: [30, -54], hB: [-34, -44], fF: [12, -34], fB: [-14, -16], aux: 1, glow: 0.7 },
  // encher o odre: ajoelha para trás, a boca do odre no chão, a mão chama a areia
  smrFillW: { hip: [-12, -60], ln: 18, hd: 4, hF: [44, 14], hB: [-20, 10], fF: [34, 0], fB: [-46, 0] },
  smrFill: { hip: [-16, -44], ln: 30, hd: -4, hF: [48, 38], hB: [-28, 2], fF: [36, 0], fB: [-46, 0], aux: 1, glow: 0.3 },
  smrFillUp: { hip: [-14, -58], ln: 8, hd: -8, hF: [16, -20], hB: [-22, -4], fF: [32, 0], fB: [-46, 0], aux: 0.6 },
  // areia movediça: cai de joelho, as duas mãos entram no chão; depois arranca e joga por cima do ombro
  smrSinkW: { hip: [-4, -58], ln: 28, hd: -10, hF: [30, 20], hB: [16, 28], fF: [40, 0], fB: [-42, 0] },
  smrSink: { hip: [16, -36], ln: 54, hd: -30, hF: [50, 40], hB: [40, 48], fF: [58, 0], fB: [-44, 0], aux: 0.6 },
  smrSinkDeep: { hip: [12, -32], ln: 60, hd: -36, hF: [46, 44], hB: [36, 50], fF: [56, 0], fB: [-46, 0], aux: 1, glow: 0.5 },
  smrHeave: { hip: [0, -66], ln: 6, hd: -20, hF: [44, -20], hB: [36, -12], fF: [44, 0], fB: [-42, 0], aux: 1, glow: 0.6 },
  smrHeaveBack: { hip: [-10, -72], ln: -34, hd: -30, hF: [-6, -62], hB: [-22, -58], fF: [36, 0], fB: [-46, 0], aux: 1, glow: 1 },
  // véu de areia: o véu na mão da frente faz a roda
  smrSpinVeilW: { hip: [-6, -68], ln: 10, hd: -6, hF: [-18, -10], hB: [20, -16], fF: [32, 0], fB: [-42, 0] },
  smrSpinVeil: { hip: [2, -74], ln: 6, hd: -6, hF: [58, -26], hB: [-52, -10], fF: [36, 0], fB: [-34, -6], aux: 0.8 },
  // no ar
  smrRainW: { hip: [0, -92], ln: -10, hd: 4, hF: [16, -40], hB: [-24, -8], fF: [18, -44], fB: [-14, -32], aux: 0.4 },
  smrRain: { hip: [0, -90], ln: 22, hd: 14, hF: [44, 26], hB: [-34, 34], fF: [10, -46], fB: [-26, -34], aux: 1, glow: 0.6 },
  smrStoneW: { hip: [0, -92], ln: 24, hd: 10, hF: [18, 20], hB: [6, 26], fF: [24, -60], fB: [10, -54] },
  smrStone: { hip: [0, -84], ln: 30, hd: 8, hF: [26, 34], hB: [18, 38], fF: [16, -14], fB: [8, -46], glow: 0.7 },
  smrStoneLand: { hip: [0, -34], ln: 40, hd: -16, hF: [46, 46], hB: [-30, 44], fF: [44, 0], fB: [-40, 0], glow: 0.6 },
}));

// o véu desmancha os projéteis leves do rival que passam perto
function smrVeilWipe(M, F, O) {
  for (const P of M.projectiles) {
    if (P.dead || P.owner !== O.slot || P.hold) continue;
    const def = PROJ[P.type];
    if (def.solid || def.noReflect || projHit(P).dmg > SMR_LIGHT_PROJ) continue;
    if (!overlapBox(projBox(P), worldBox(F, [-110, -210, 230, 210]))) continue;
    killProj(M, P, 'smrVeil');
    emit(M, 'smrWipe', F, { px: P.x, py: P.y });
  }
}

Object.assign(MOVES.samra, {
  SN: {
    name: 'Punhado do Deserto', s: 12, a: 5, r: 15, special: true, cd: 24,
    desc: 'Enche a mão no odre e solta um jorro que acerta de perto e amontoa areia a meia distância. Repita: a encosta que passa do limite canta e cai.',
    anim: [[0, 'ready'], [4, 'smrScoopW', 'o'], [9, { p: 'smrScoopB', gh: 0.2 }, 'o'], [12, { p: 'smrThrow', gh: 0.8 }, 'snap'], [18, 'smrThrow'], [23, 'smrThrowEnd', 'o'], [32, 'ready', 'sine']],
    vel: [[0, 0], [10, 0], [12, 160], [16, 0]],
    hits: [{ f: 12, n: 5, box: [20, -150, 120, 130], dmg: 44, stun: 22, bstun: 14, kb: [300, 0], akb: [260, -340], stop: 6, h: 'mid', fx: 'smrSandHit', sfx: 'smrSandHit', chip: 5 }],
    ev: [[4, 'smrGatherFx'], [12, 'smrJetFx']],
    script(M, F, O, f) { if (f >= 12 && f <= 15) smrPour(M, F, F.x + F.face * 120, 8, 1); },
    cancel: ['X'], cw: [14, 28],
  },
  SF: {
    name: 'Empurrar a Duna', s: 15, a: 8, r: 18, special: true, cd: 40,
    desc: 'Entra com o ombro e leva a areia à frente. A encosta fica íngreme do lado do rival e pode desabar em cima dele.',
    anim: [[0, 'ready'], [7, { p: 'smrPushW', gh: 0.2 }, 'o'], [12, { p: 'smrPushW', hip: [-22, -50] }], [15, { p: 'smrPush', gh: 0.8 }, 'snap'], [19, { p: 'smrPushB', gh: 0.6 }, 'sine'], [23, { p: 'smrPush', gh: 0.3 }, 'sine'], [29, 'smrPushEnd', 'o'], [41, 'ready', 'sine']],
    vel: [[0, 0], [12, 0], [14, 720], [21, 420], [24, 60], [27, 0]],
    hits: [{ f: 15, n: 8, seg: [SMR_TORSO, SMR_ARM_F], pad: 28, dmg: 62, stun: 26, bstun: 16, kb: [560, 0], akb: [480, -380], stop: 8, h: 'mid', fx: 'smrShove', sfx: 'smrShoulder', big: 1, chip: 6 }],
    ev: [[7, 'smrStepFx'], [14, 'smrPushFx']],
    script(M, F, O, f) {
      if (f < 14 || f > 22 || !F.smrS) return;
      const c = smrCol(clamp(F.x + F.face * 50, -smrLim(), smrLim()), F.face), n = smrShove(F.smrS, c, F.face, 6);
      if (n && f % 3 === 0) emit(M, 'smrPlough', F, { px: smrColX(c), n, dir: F.face });
    },
    cancel: ['X'], cw: [15, 32],
  },
  SD: {
    name: 'Pisar a Crista', s: 13, a: 4, r: 20, special: true, cd: 45,
    desc: 'Bate o pé e acorda a duna: joga mais areia na crista e, por um instante, a encosta da frente cai com qualquer degrau. Repare no canto antes da queda.',
    anim: [[0, 'ready'], [7, { p: 'smrStampW', gh: 0.2 }, 'o'], [10, { p: 'smrStampW', hip: [-8, -88], hd: 8 }], [13, { p: 'smrStamp', gh: 0.9, sq: 0.94 }, 'snap'], [18, { p: 'smrStamp', sq: 1 }], [25, 'smrStampEnd', 'o'], [37, 'ready', 'sine']],
    vel: [[0, 0], [9, 120], [13, 0]],
    hits: [{ f: 13, n: 4, box: [0, -56, 125, 56], dmg: 46, stun: 24, bstun: 15, kb: [220, 0], akb: [200, -360], stop: 7, h: 'low', fx: 'smrSandHit', sfx: 'smrStamp', big: 1, chip: 4 }],
    ev: [[7, 'smrLiftFx'], [13, 'smrStampFx']],
    script(M, F, O, f) {
      const S = F.smrS;
      if (f !== 13 || !S) return;
      const lim = smrLim(), a = clamp(F.x + F.face * 40, -lim, lim), b = clamp(F.x + F.face * 280, -lim, lim), c = smrCrest(S, a, b);
      smrPour(M, F, S.h[c] >= 4 ? smrColX(c) : F.x + F.face * 95, SMR_STAMP, 1);
      if (F.face > 0) S.kR = 10; else S.kL = 10;
      S.dirty = 1;
    },
    cancel: ['X'], cw: [15, 30],
  },
  SU: {
    name: 'Coluna de Pó', s: 9, a: 14, r: 22, special: true, landEnds: true, landLag: 12, cd: 36,
    desc: 'Gira e sobe dentro de um redemoinho que pega quem vem pelo ar. De cima da duna ela sobe mais alto.',
    anim: [[0, 'ready'], [5, 'smrWhirlW', 'o'], [9, { p: 'smrWhirlA', turn: 0.6, gh: 0.7 }, 'snap'], [13, { p: 'smrWhirlB', turn: 1.6, gh: 0.7 }], [17, { p: 'smrWhirlA', turn: 2.6, gh: 0.7 }], [22, { p: 'smrWhirlB', turn: 3.6, gh: 0.5 }], [28, { p: 'smrFall', turn: 4, gh: 0 }, 'o'], [29, { p: 'smrFall', turn: 0 }, 'h'], [45, 'smrFall']],
    vel: [[0, 0], [5, 120], [9, 90], [24, 40]],
    hits: [
      { f: 9, n: 3, box: [-60, -200, 150, 210], dmg: 24, stun: 26, bstun: 10, kb: [30, -640], akb: [30, -560], stop: 3, h: 'mid', fx: 'smrSandHit', sfx: 'smrSandHit', big: 0 },
      { f: 14, n: 3, box: [-60, -210, 150, 220], dmg: 24, stun: 26, bstun: 10, kb: [30, -640], akb: [30, -520], stop: 3, h: 'mid', fx: 'smrSandHit', sfx: 'smrSandHit' },
      { f: 19, n: 4, box: [-60, -220, 160, 230], dmg: 24, stun: 32, bstun: 12, kb: [260, -760], akb: [260, -700], stop: 7, h: 'mid', fx: 'smrUp', sfx: 'smrUp', big: 1 },
    ],
    multi: true,
    ev: [[5, 'smrScoopFx'], [9, 'smrWhirlFx']],
    script(M, F, O, f) {
      if (f !== 9) return;
      F.vy = -860 * smrRamp(F);
      smrPour(M, F, F.x, 9, 1);
    },
    cancel: ['X'], cw: [20, 32],
  },
  SB: {
    name: 'Encher o Odre', s: 8, a: 16, r: 12, special: true, cd: 30,
    desc: 'Recua de joelhos e chama de volta ao odre a areia que está perto. Sem areia no odre, os golpes de despejar saem vazios.',
    anim: [[0, 'ready'], [5, 'smrFillW', 'o'], [9, 'smrFill', 'o'], [16, { p: 'smrFill', hd: -8, hF: [50, 34] }, 'sine'], [24, 'smrFill', 'sine'], [29, 'smrFillUp', 'o'], [36, 'ready', 'sine']],
    vel: [[0, 0], [2, -420], [10, -240], [18, -40], [22, 0]],
    hits: [],
    ev: [[5, 'smrStepFx'], [9, 'smrFillFx']],
    script(M, F, O, f) {
      if (f < 9 || f > 24 || f % 3 || !F.smrS) return;
      const n = smrGather(F, 10, 160);
      if (n) emit(M, 'smrFill', F, { px: F.x, n });
    },
  },
  HD: {
    name: 'Areia Movediça', s: 10, a: 3, r: 26, special: true, cd: 50,
    desc: 'Agarrão baixo, de perto, que não se defende: o chão prende os pés do rival e ela o arranca por cima do ombro. Onde a areia é funda, ele afunda até o joelho antes.',
    anim: [[0, 'ready'], [5, 'smrSinkW', 'o'], [10, { p: 'smrSink', gh: 0.5 }, 'snap'], [15, 'smrSink'], [25, { p: 'smrPushEnd', gh: 0 }, 'sine'], [39, 'ready', 'sine']],
    vel: [[0, 0], [5, 380], [10, 60], [12, 0]],
    hits: [{ f: 10, n: 3, box: [10, -76, 98, 76], dmg: 30, stun: 50, bstun: 1, kb: [0, 0], stop: 7, h: 'low', grab: true, unblock: true, fx: 'smrSandHit', sfx: 'smrGrab', big: 1 }],
    ev: [[5, 'smrStepFx'], [10, 'smrSinkFx']],
    script(M, F, O, f) {
      if (f < 11 || f > 14 || !smrCanHold(F, O)) return;
      const deep = !!F.smrS && F.smrS.h[smrCol(O.x, F.face)] >= SMR_DEEP;
      emit(M, deep ? 'smrBury' : 'smrTrap', F, { px: O.x, target: O.slot });
      startMove(M, F, deep ? 'HD~F' : 'HD~R', 0);
    },
  },
  // no chão raso: prende e já arranca
  'HD~R': {
    name: 'Areia Movediça', s: 16, a: 4, r: 20, special: true, hidden: true, multi: true,
    anim: [[0, 'smrSink'], [6, { p: 'smrSinkDeep', gh: 0.2 }, 'o'], [11, { p: 'smrHeave', gh: 0.5 }, 'o'], [16, { p: 'smrHeaveBack', gh: 1 }, 'snap'], [22, 'smrHeaveBack'], [40, 'ready', 'sine']],
    vel: [[0, 0]],
    hits: [{ f: 16, n: 4, box: [-60, -330, 250, 330], dmg: 44, stun: 34, bstun: 14, kb: [-420, -760], akb: [-420, -760], kd: true, stop: 9, h: 'high', unblock: true, fx: 'smrSandBurst', sfx: 'smrHeave', big: 1 }],
    noPush: [0, 24],
    ev: [[11, 'smrHeaveFx'], [16, 'smrHeavyFx']],
    script(M, F, O, f) { smrDrag(M, F, O, f, 16, 8); },
  },
  // na areia funda: ela afunda o rival até o joelho, deixa a areia fechar e só então arranca
  'HD~F': {
    name: 'Areia Movediça', s: 30, a: 4, r: 22, special: true, hidden: true, multi: true,
    anim: [[0, 'smrSink'], [6, { p: 'smrSinkDeep', gh: 0.2 }, 'o'], [14, { p: 'smrSinkDeep', hip: [10, -30], ln: 64 }, 'sine'], [21, { p: 'smrSinkDeep', hip: [6, -36] }, 'o'], [25, { p: 'smrHeave', gh: 0.6 }, 'o'], [30, { p: 'smrHeaveBack', gh: 1 }, 'snap'], [36, 'smrHeaveBack'], [56, 'ready', 'sine']],
    vel: [[0, 0]],
    hits: [{ f: 30, n: 4, box: [-60, -330, 250, 330], dmg: 70, stun: 40, bstun: 14, kb: [-560, -900], akb: [-560, -900], wb: true, kd: true, stop: 12, h: 'high', unblock: true, fx: 'smrSandBurst', sfx: 'smrBurst', big: 2 }],
    noPush: [0, 38],
    ev: [[6, 'smrSinkFx'], [25, 'smrHeaveFx'], [30, 'smrHeavyFx']],
    script(M, F, O, f) { smrDrag(M, F, O, f, 30, 22); },
  },
  HB: {
    name: 'Véu de Areia', s: 9, a: 14, r: 16, special: true, cd: 34,
    desc: 'Solta o véu e gira com ele: empurra quem está perto dos dois lados e desmancha projéteis leves.',
    anim: [[0, 'ready'], [5, { p: 'smrSpinVeilW', turn: 0 }, 'o'], [9, { p: 'smrSpinVeil', turn: 0.5, gh: 0.5 }, 'o'], [16, { p: 'smrSpinVeil', turn: 1.6, gh: 0.5 }], [23, { p: 'smrSpinVeil', turn: 2.6, gh: 0.3 }], [30, { p: 'ready', turn: 4, gh: 0 }, 'o'], [31, { p: 'ready', turn: 0 }, 'h'], [39, 'ready']],
    vel: [[0, 0]],
    hits: [{ f: 9, n: 14, box: [-105, -180, 215, 160], dmg: 44, stun: 22, bstun: 15, kb: [520, -80], akb: [460, -340], stop: 6, h: 'mid', fx: 'smrLash', sfx: 'smrLash', chip: 4 }],
    ev: [[5, 'smrVeilSpinFx']],
    script(M, F, O, f) { if (f >= 6 && f <= 25) smrVeilWipe(M, F, O); },
    cancel: ['X'], cw: [11, 28],
  },
  JS: {
    name: 'Chuva de Areia', s: 9, a: 12, r: 16, special: true, air: true, landLag: 8, cd: 30,
    desc: 'No ar, vira a boca do odre para baixo e faz chover areia numa faixa larga: acerta quem está embaixo e prepara a duna.',
    anim: [[0, 'smrFall'], [5, 'smrRainW', 'o'], [9, { p: 'smrRain', gh: 0.4 }, 'snap'], [15, { p: 'smrRain', hF: [36, 34], hB: [-40, 26] }, 'sine'], [21, 'smrRain', 'sine'], [37, 'smrFall', 'sine']],
    impulse: [[7, -260]],
    hits: [{ f: 9, n: 12, box: [-85, -60, 170, 210], dmg: 30, stun: 20, bstun: 12, kb: [90, -60], akb: [60, 200], stop: 4, h: 'high', fx: 'smrSandHit', sfx: 'smrSandHit', chip: 3 }],
    ev: [[5, 'smrGatherFx'], [9, 'smrRainFx']],
    script(M, F, O, f) {
      if (f >= 9 && f <= 20) F.vy = Math.min(F.vy, 90);
      const at = f === 9 ? -55 : f === 12 ? 55 : f === 15 ? -20 : f === 18 ? 20 : null;
      if (at !== null) smrPour(M, F, F.x + F.face * at, 6, 1);
    },
  },
  JSD: {
    name: 'Queda da Pedra', s: 8, a: 32, r: 14, special: true, air: true, landEnds: true, landLag: 14, cd: 40,
    desc: 'Fecha-se no manto e cai como pedra. Se houver duna embaixo, a areia corre para os dois lados.',
    anim: [[0, 'smrFall'], [5, { p: 'smrStoneW', gh: 0.3 }, 'o'], [8, { p: 'smrStone', gh: 0.9 }, 'snap'], [40, { p: 'smrStone', gh: 0.7 }], [48, { p: 'smrStoneLand', gh: 0 }, 'o'], [54, 'smrStoneLand']],
    impulse: [[5, -200, 60], [8, 1550, 240]],
    hits: [{ f: 8, n: 32, seg: [SMR_LEG_F, ['hip', 'chest']], pad: 30, dmg: 64, stun: 26, bstun: 16, kb: [300, 0], akb: [200, 760], gb: true, stop: 9, h: 'high', fx: 'smrHeavy', sfx: 'smrHeavy', big: 1, chip: 6 }],
    ev: [[5, 'smrLiftFx'], [8, 'smrDropFx']],
    onLand(M, F) {
      const S = F.smrS;
      if (S) {
        const c = smrCol(F.x, F.face);
        for (let k = 0; k < 3; k++) { smrShove(S, c + F.face * k, F.face, 8); smrShove(S, c - F.face * k, -F.face, 8); }
        S.kR = S.kL = 8; S.dirty = 1;
      }
      emit(M, 'smrStone', F, { px: F.x });
    },
  },
});

// quanto a altura da areia sob os pés aumenta um salto: até 18%, com 24 medidas ou mais
function smrRamp(F) { return F.smrS ? 1 + 0.18 * Math.min(1, smrUnder(F.smrS, F.x) / 24) : 1; }
// segura o rival na cova (0 a sink) e o ergue por cima do ombro até o quadro do arremesso
function smrDrag(M, F, O, f, at, sink) {
  if (f > at || !(O.hp > 0) || !(O.st === 'hitstun' || O.st === 'juggle')) return;
  const Q = smrFoe(O), gx = F.x + F.face * 72;
  O.stunT = Math.max(O.stunT, O.sf + 12); O.noPush = 1;
  if (f <= sink) {
    O.x = lerp(Q.x, clamp(gx, -smrLim(), smrLim()), 0.3); O.vx = 0;
    if (O.anim !== 'smrSunk') playAnim(O, 'smrSunk');
    return;
  }
  const u = (f - sink) / (at - sink);
  smrHoldAt(O, F.x + F.face * lerp(72, 6, u), -170 * u, 0.7, 'smrGeyser');
}
