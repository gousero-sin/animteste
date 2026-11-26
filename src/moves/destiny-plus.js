// Destiny — golpes por direção. Com leve é a ankh e a serpente de areia: avança como um escriba, sobe, corre rente ao chão e
// laça. Com pesado é o templo: o Olho Sagrado, que encara e deixa lento, e a Praga de Escaravelhos. Com chute é o corpo: a
// voadora do falcão, o bico que lança e o calcanhar que traz de volta. No ar: a ankh que desce, a garra e o martelo.
'use strict';

const DTN_EYE_LIFE = 240;       // quatro segundos sob o olhar

Object.assign(CHAR_DEFS.destiny.poses, dtnPoses({
  // passo de escriba: desliza e a ankh corta à frente
  dtnStepW: { hip: [-14, -81], ln: -6, hd: 0, hF: [12, -36], hB: [-8, 4], fF: [34, 0], fB: [-46, 0], pl: 36, pa: -122, aux: 2 },
  dtnStep: { hip: [18, -75], ln: 20, hd: -8, hF: [58, -16], hB: [-26, 14], fF: [64, 0], fB: [-44, 0], pl: 70, pa: 2, aux: 2, glow: 0.5 },
  // ankh que sobe
  dtnUpW: { hip: [-4, -67], ln: 18, hd: 0, hF: [30, 18], hB: [0, 20], fF: [40, 0], fB: [-38, 0], pl: 48, pa: 70, aux: 2 },
  dtnUpMid: { hip: [6, -81], ln: 6, hd: -10, hF: [50, -20], hB: [-16, 16], fF: [44, 0], fB: [-38, 0], pl: 76, pa: -32, aux: 2, glow: 0.5 },
  dtnUpHigh: { hip: [8, -87], ln: -6, hd: -18, hF: [34, -52], hB: [-18, 12], fF: [42, 0], fB: [-34, 0], pl: 92, pa: -78, aux: 2, glow: 0.6 },
  // a serpente rasteira
  dtnLowW: { hip: [-8, -61], ln: 20, hd: 2, hF: [20, 16], hB: [-4, 24], fF: [40, 0], fB: [-44, 0], pl: 44, pa: 120, aux: 1 },
  dtnLow: { hip: [10, -51], ln: 32, hd: -8, hF: [56, 22], hB: [-8, 26], fF: [58, 0], fB: [-52, 0], pl: 104, pa: 20, aux: 1, glow: 0.4 },
  // laço: a serpente pega à frente e o corpo recua
  dtnLassoW: { hip: [-4, -85], ln: -6, hd: -2, hF: [28, -38], hB: [6, 2], fF: [36, 0], fB: [-36, 0], pl: 44, pa: -30, aux: 1 },
  dtnLasso: { hip: [-6, -81], ln: 6, hd: -6, hF: [56, -22], hB: [-14, 10], fF: [36, 0], fB: [-44, 0], pl: 108, pa: -2, aux: 1, glow: 0.5 },
  dtnLassoPull: { hip: [-24, -85], ln: -14, hd: 4, hF: [24, -30], hB: [-24, 4], fF: [20, -10], fB: [-44, -8], pl: 62, pa: -6, aux: 1, glow: 0.3 },
  // olho sagrado: cobre o rosto com a mão aberta e a abre à frente: o olho encara
  dtnEyeW: { hip: [-6, -84], ln: 4, hd: 8, hF: [20, -56], hB: [-16, 6], fF: [34, 0], fB: [-40, 0], glow: 0.6 },
  dtnEye: { hip: [12, -70], ln: 22, hd: -2, hF: [62, -8], hB: [-30, 16], fF: [50, 0], fB: [-40, 0], pl: 96, pa: 12, aux: 3, glow: 1 },
  dtnEyeUp: { hip: [2, -82], ln: 8, hd: 2, hF: [46, -14], hB: [-18, 14], fF: [42, 0], fB: [-36, 0], pl: 30, pa: -40, aux: 0, glow: 0.5 },
  // praga: a ankh dá a volta por cima e os escaravelhos saem do chão
  dtnArcW: { hip: [-12, -80], ln: -10, hd: 4, hF: [-30, -18], hB: [18, 4], fF: [34, 0], fB: [-48, 0], pl: 96, pa: 176, aux: 2, glow: 0.5 },
  dtnArcTop: { hip: [0, -87], ln: -6, hd: -10, hF: [8, -60], hB: [2, 10], fF: [34, 0], fB: [-40, 0], pl: 120, pa: -92, aux: 2, glow: 0.8 },
  dtnArc: { hip: [22, -74], ln: 22, hd: -6, hF: [60, -14], hB: [-28, 14], fF: [62, 0], fB: [-46, 0], pl: 130, pa: 8, aux: 2, glow: 1 },
  // voadora do falcão: encolhe, sobe e chega de perna esticada, com a capa aberta como asa
  dtnFlyPre: { hip: [-6, -62], ln: 20, hd: 6, hF: [12, 18], hB: [-32, 16], fF: [30, 0], fB: [-38, 0], sq: 0.94 },
  dtnFlyW: { hip: [-10, -78], ln: 10, hd: -2, hF: [-24, 4], hB: [-44, 8], fF: [30, -8], fB: [-40, 0], glow: 0.4 },
  dtnFly: { hip: [18, -94], ln: -22, hd: 10, hF: [-32, -2], hB: [-46, -8], fF: [114, -74], fB: [-24, -22], glow: 0.7 },
  // bico que lança
  dtnBeakW: { hip: [-4, -64], ln: 22, hd: 4, hF: [34, 8], hB: [-20, 20], fF: [38, 0], fB: [-38, 0], sq: 0.94 },
  dtnBeakTop: { hip: [2, -97], ln: -36, hd: -18, hF: [14, -28], hB: [-42, -16], fF: [26, -140], fB: [-10, -4], glow: 0.4 },
  dtnBeak: { hip: [6, -92], ln: -26, hd: -12, hF: [26, -24], hB: [-32, -8], fF: [74, -118], fB: [-10, -8], glow: 0.5 },
  // calcanhar de Anúbis
  dtnHeelPose: { hip: [6, -87], ln: 26, hd: 10, hF: [22, -8], hB: [-8, 20], fF: [24, 0], fB: [-106, -84], glow: 0.3 },
  dtnChamber: { hip: [-4, -89], ln: -6, hd: 0, hF: [32, -18], hB: [-14, 12], fF: [30, -48], fB: [-10, 0] },
  // no ar
  dtnAirLowW: { hip: [0, -89], ln: -8, hd: -2, hF: [20, -32], hB: [-18, 4], fF: [16, -28], fB: [-16, -16], pl: 34, pa: -70, aux: 2 },
  dtnAirLow: { hip: [0, -89], ln: 18, hd: 8, hF: [38, 20], hB: [-16, 10], fF: [16, -32], fB: [-20, -14], pl: 68, pa: 72, aux: 2, glow: 0.4 },
  dtnStompW: { hip: [0, -92], ln: 4, hd: 6, hF: [30, -32], hB: [-28, -26], fF: [18, -58], fB: [-16, -40] },
  dtnStomp: { hip: [0, -87], ln: 14, hd: 12, hF: [32, -38], hB: [-34, -34], fF: [24, 0], fB: [-14, -38], glow: 0.3 },
  dtnDropW: { hip: [0, -91], ln: -14, hd: -12, hF: [16, -56], hB: [-20, 2], fF: [14, -36], fB: [-14, -18], pl: 92, pa: -90, aux: 2, glow: 0.7 },
  dtnDrop: { hip: [0, -87], ln: 30, hd: 10, hF: [32, 26], hB: [-14, 14], fF: [20, -44], fB: [-24, -14], pl: 112, pa: 84, aux: 2, glow: 1 },
}));

Object.assign(MOVES.destiny, {
  LF: {
    name: 'Passo do Escriba', s: 7, a: 3, r: 13,
    anim: [[0, 'ready'], [4, 'dtnStepW', 'o'], [7, { p: 'dtnStep', gh: 0.7 }, 'snap'], [10, { p: 'dtnStep', gh: 0.3 }], [16, { p: 'dtnStep', hip: [12, -77], pl: 40, gh: 0 }, 'o'], [23, 'ready', 'sine']],
    vel: [[0, 0], [4, 520], [9, 180], [12, 0]],
    hits: [{ f: 7, n: 3, seg: DTN_REACH, pad: 26, dmg: 38, stun: 19, bstun: 11, kb: [230, 0], stop: 4, h: 'mid', fx: 'dtnAnkhFx', sfx: 'dtnAnkhS', spell: 1 }],
    ev: [[4, 'dtnPrint'], [5, 'dtnSwish']],
  },
  LU: {
    name: 'Ankh Ascendente', s: 6, a: 4, r: 14,
    anim: [[0, 'ready'], [3, 'dtnUpW', 'o'], [6, { p: 'dtnUpMid', gh: 0.7 }, 'snap'], [9, { p: 'dtnUpHigh', gh: 0.6 }], [14, { p: 'dtnUpHigh', gh: 0 }], [24, 'ready', 'sine']],
    vel: [[0, 0], [3, 150], [7, 0]],
    hits: [{ f: 6, n: 4, seg: DTN_REACH, pad: 30, dmg: 36, stun: 22, bstun: 11, kb: [60, -560], akb: [60, -660], stop: 4, h: 'high', fx: 'dtnAnkhFx', sfx: 'dtnAnkhS', spell: 1 }],
    ev: [[3, 'dtnSwish']],
  },
  LD: {
    name: 'Serpente de Areia', s: 6, a: 3, r: 13,
    anim: [[0, 'ready'], [3, 'dtnLowW', 'o'], [6, { p: 'dtnLow', gh: 0.7 }, 'snap'], [9, 'dtnLow'], [15, { p: 'dtnLowW', pl: 50, pa: 60 }, 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 200], [7, 0]],
    hits: [{ f: 6, n: 3, seg: DTN_REACH, pad: 24, dmg: 34, stun: 18, bstun: 11, kb: [150, 0], stop: 4, h: 'low', fx: 'dtnSandFx', sfx: 'dtnSandS', spell: 1 }],
    ev: [[6, 'dtnSandSweep']],
  },
  LB: {
    name: 'Laço da Uraeus', s: 6, a: 4, r: 14,
    anim: [[0, 'ready'], [3, 'dtnLassoW', 'o'], [6, { p: 'dtnLasso', gh: 0.8 }, 'snap'], [10, { p: 'dtnLasso', gh: 0.3 }], [15, { p: 'dtnLassoPull', gh: 0.2 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [8, -40], [11, -260], [15, -100], [18, 0]],
    hits: [{ f: 6, n: 4, seg: DTN_REACH, pad: 26, dmg: 34, stun: 20, bstun: 12, kb: [0, 0], pullTo: 92, stop: 4, h: 'high', fx: 'dtnSandFx', sfx: 'dtnSandS', spell: 1 }],
    ev: [[3, 'dtnSwish']],
  },
  // Olho Sagrado: quem o encara fica lento por quatro segundos
  HD: {
    name: 'Olho Sagrado', s: 14, a: 4, r: 22,
    desc: 'O olho abre à frente da mão e encara: quem é pego fica lento por quatro segundos.',
    anim: [[0, 'ready'], [8, 'dtnEyeW', 'o'], [14, { p: 'dtnEye', gh: 0.5 }, 'snap'], [20, { p: 'dtnEye', gh: 0.2 }], [30, 'dtnEyeUp', 'sine'], [40, 'ready', 'sine']],
    vel: [[0, 0], [8, 90], [14, 0]],
    hits: [{ f: 14, n: 4, seg: DTN_REACH, pad: 36, dmg: 58, stun: 24, bstun: 14, kb: [260, -300], kd: true, stop: 7, h: 'mid', fx: 'dtnEyeFx', sfx: 'dtnAnkhB', big: 1, g: 26, spell: 2, eye: DTN_EYE_LIFE }],
    ev: [[6, 'dtnGather'], [14, 'dtnEyeOpen']],
    cancel: ['S', 'X'], cw: [14, 28],
  },
  // Praga de Escaravelhos: a ankh dá a volta por cima e, onde bate, sai o enxame
  HB: {
    name: 'Praga de Escaravelhos', s: 14, a: 4, r: 20,
    desc: 'A ankh dá a volta por cima e quica o oponente na parede; onde ela bate, sai um enxame que corre pelo chão.',
    anim: [[0, 'ready'], [5, { p: 'dtnArcW', turn: 0.6 }, 'o'], [10, { p: 'dtnArcTop', turn: 1.4, gh: 0.7 }, 'sine'], [14, { p: 'dtnArc', turn: 2, gh: 1 }, 'snap'], [18, { p: 'dtnArc', turn: 2, pa: 22, gh: 0.3 }, 'o'], [28, { p: 'dtnArc', pl: 70, pa: 40, turn: 2, gh: 0 }, 'sine'], [38, { p: 'ready', turn: 2 }, 'sine']],
    vel: [[0, 0], [8, 160], [15, 0]],
    hits: [{ f: 14, n: 4, seg: DTN_REACH, pad: 28, dmg: 62, stun: 26, bstun: 15, kb: [640, -120], wb: true, stop: 7, h: 'high', fx: 'dtnAnkhBig', sfx: 'dtnAnkhB', big: 1, g: 28, spell: 2 }],
    script(M, F, O, f) { if (f === 14) spawnProjectile(M, F, O, 'dtnScarabs', {}); },
    ev: [[8, 'dtnSwish'], [14, 'dtnScarabBurst']],
    cancel: ['S', 'X'], cw: [14, 26],
  },
  KF: {
    name: 'Voadora do Falcão', s: 9, a: 4, r: 15,
    anim: [[0, 'ready'], [3, 'dtnFlyPre', 'o'], [6, 'dtnFlyW', 'sine'], [9, { p: 'dtnFly', gh: 0.9 }, 'snap'], [13, { p: 'dtnFly', fF: [120, -62], gh: 0.3 }, 'o'], [20, 'dtnKickEnd', 'sine'], [28, 'ready', 'sine']],
    vel: [[0, 0], [5, 620], [10, 240], [13, 0]],
    hits: [{ f: 9, n: 4, seg: DTN_LEG, pad: 20, dmg: 54, stun: 20, bstun: 13, kb: [300, 0], stop: 6, h: 'mid', fx: 'dtnBootFx', sfx: 'dtnKickS' }],
    ev: [[5, 'dtnPrint'], [9, 'dtnCapeSnap']],
  },
  KU: {
    name: 'Bico de Hórus', s: 8, a: 5, r: 18,
    anim: [[0, 'ready'], [4, 'dtnBeakW', 'o'], [8, { p: 'dtnBeak', gh: 0.8 }, 'snap'], [12, { p: 'dtnBeakTop', gh: 0.5 }, 'o'], [20, 'dtnKickEnd', 'sine'], [31, 'ready', 'sine']],
    vel: [[0, 0], [4, 170], [8, 0]],
    jc: true,
    hits: [{ f: 8, n: 5, seg: DTN_LEG, pad: 24, dmg: 50, stun: 28, bstun: 12, kb: [70, -720], akb: [70, -760], stop: 5, h: 'mid', fx: 'dtnBootFx', sfx: 'dtnKickS' }],
    ev: [[5, 'dtnSwish'], [8, 'dtnFeathers']],
  },
  KB: {
    name: 'Calcanhar de Anúbis', s: 9, a: 5, r: 18,
    anim: [[0, 'ready'], [5, { p: 'dtnChamber', turn: 0.5 }, 'i2'], [9, { p: 'dtnHeelPose', turn: 1, gh: 0.7 }, 'snap'], [14, { p: 'dtnHeelPose', turn: 1.15, gh: 0.3 }], [21, { p: 'ready', turn: 2, gh: 0 }, 'o'], [32, { p: 'ready', turn: 2 }]],
    hits: [{ f: 9, n: 5, seg: DTN_HEEL, pad: 22, dmg: 52, stun: 24, bstun: 15, kb: [0, 0], pullTo: 86, stop: 6, h: 'high', fx: 'dtnBootFx', sfx: 'dtnKickS' }],
    ev: [[9, 'dtnCapeSnap']],
  },

  // ---------- aéreos ↓ ----------
  JLD: {
    name: 'Ankh que Desce', s: 5, a: 4, r: 11, air: true, landLag: 5,
    anim: [[0, 'dtnFallAir'], [3, 'dtnAirLowW', 'o'], [5, { p: 'dtnAirLow', gh: 0.5 }, 'snap'], [9, 'dtnAirLow'], [20, 'dtnFallAir', 'sine']],
    hits: [{ f: 5, n: 4, seg: DTN_REACH, pad: 26, dmg: 34, stun: 18, kb: [120, -80], akb: [100, 620], stop: 4, h: 'high', fx: 'dtnAnkhFx', sfx: 'dtnAnkhS', spell: 1 }],
    cancel: ['JK', 'JH', 'JS', 'JSD'], cw: [5, 16],
  },
  JKD: {
    name: 'Garra do Falcão', s: 7, a: 6, r: 12, air: true, landLag: 7,
    anim: [[0, 'dtnFallAir'], [4, 'dtnStompW', 'o'], [7, { p: 'dtnStomp', gh: 0.6 }, 'snap'], [13, 'dtnStomp'], [25, 'dtnFallAir', 'sine']],
    impulse: [[7, 640]],
    hits: [{ f: 7, n: 6, seg: DTN_LEG, pad: 22, dmg: 46, stun: 22, kb: [120, -120], akb: [80, 760], stop: 6, h: 'high', fx: 'dtnBootFx', sfx: 'dtnKickS' }],
    cancel: ['JS', 'JSD'], cw: [7, 18],
  },
  JHD: {
    name: 'Martelo de Ptah', s: 10, a: 5, r: 16, air: true, landLag: 9,
    anim: [[0, 'dtnFallAir'], [6, 'dtnDropW', 'o'], [10, { p: 'dtnDrop', gh: 0.8 }, 'snap'], [15, 'dtnDrop'], [31, 'dtnFallAir', 'sine']],
    hits: [{ f: 10, n: 5, seg: DTN_REACH, pad: 30, dmg: 62, stun: 26, kb: [100, -200], akb: [70, 980], gb: true, stop: 8, h: 'high', fx: 'dtnAnkhBig', sfx: 'dtnAnkhB', big: 1, spell: 2 }],
    ev: [[5, 'dtnGather'], [10, 'dtnMonSlam']],
    cancel: ['JS'], cw: [10, 22],
  },
});

// IA: no ouro, mantém distância, lança ankh e coluna para juntar ouro; com a barra cheia, transforma de preferência quando
// o oponente fica exposto. No sangue, gasta feitiço atrás de feitiço para somar stacks (sem desperdiçar a última vida) e,
// com os stacks cheios, solta a Fúria na primeira brecha. Pagando o preço, fica longe e se defende.
function dtnAiHook(AI, M, F, O, dist) {
  if (F.dtnRedT === undefined) return undefined;
  const R = () => aiRand(AI);
  const red = F.dtnRedT > 0;
  if (!DTN_FREE_ST.has(F.st)) return undefined;
  const lost = O.st === 'hitstun' || O.st === 'blockstun' || O.st === 'down' || O.st === 'getup';
  if (red && F.dtnStacks >= DTN_STACK_MAX) {
    if (!(O.st === 'down' || O.st === 'getup' || O.inv > 0) && R() < 0.2) return IN.SUPER;
    return undefined;
  }
  if (!red && F.meter >= 100 && !(F.dtnPriceT > 0)) {
    // transforma com ouro guardado ou com o oponente exposto
    if ((F.dtnAnkh >= 4 || lost || oppRecovering(O)) && dist < 340 && R() < 0.14) return IN.SUPER;
    if (R() < 0.006) return IN.SUPER;
  }
  const canCast = id => !(F.cd[id] > 0);
  const shot = M.projectiles.find(P => P.owner === O.slot && !PROJ[P.type].solid && !PROJ[P.type].noReflect && Math.abs(P.x - F.x) < 280 && sgn(F.x - P.x) === sgn(P.vx));
  if (shot && !F.dtnScale && canCast('SB') && R() < 0.14) return aiPress(AI, F, 'SB');
  if (red) {
    // a vida é o que paga: com pouca, só feitiço que vai pegar
    const safe = F.hp > DTN_BLOOD_COST * 3 || O.dtnPinT > 0;
    if (safe && O.dtnPinT > 0 && canCast('SN') && R() < 0.3) return aiPress(AI, F, 'SN');
    if (safe && canCast('SD') && O.y > -20 && dist > 150 && dist < 660 && R() < 0.06) return aiPress(AI, F, 'SD');
    if (safe && canCast('SN') && dist > 170 && dist < 800 && R() < 0.09) return aiPress(AI, F, 'SN');
    if (safe && canCast('SF') && dist > 200 && dist < 460 && R() < 0.05) return aiPress(AI, F, 'SF');
    if (safe && canCast('SU') && O.y < -70 && dist < 460 && R() < 0.12) return aiPress(AI, F, 'SU');
    return undefined;
  }
  if (F.dtnPriceT > 0) {
    if (canCast('SB') && dist < 180 && R() < 0.02) return aiPress(AI, F, 'SB');
    return undefined;
  }
  if (O.dtnPinT > 0 && dist < 220 && R() < 0.25) return aiPress(AI, F, 'H');
  if (O.dtnPinT > 0 && dist >= 220 && canCast('SN') && R() < 0.2) return aiPress(AI, F, 'SN');
  if (canCast('SD') && O.y > -20 && dist > 170 && dist < 620 && R() < 0.022) return aiPress(AI, F, 'SD');
  if (canCast('SN') && dist > 190 && dist < 780 && R() < 0.036) return aiPress(AI, F, 'SN');
  if (canCast('SU') && O.y < -80 && dist < 420 && R() < 0.07) return aiPress(AI, F, 'SU');
  if (canCast('SF') && dist < 150 && Math.abs(F.x) > dtnLim() - 130 && R() < 0.06) return aiPress(AI, F, 'SF');
  if (canCast('SB') && !F.dtnScale && dist < 170 && F.hp < F.hpMax * 0.7 && R() < 0.02) return aiPress(AI, F, 'SB');
  return undefined;
}

AI_PLUS.destiny = {
  plan: 'poke', range: 170, keep: 300,
  poke: ['L1', 'LF', 'K', 'L1', 'KD', 'HF'], far: ['SN', 'SD'], mid: ['HF', 'SN', 'SD', 'HB', 'HD'], approach: ['SF', 'HF'],
  antiAir: ['SU', 'HU', 'LU'],
  aiHook: dtnAiHook,
  combos: [['L1', 'L2', 'LC'], ['LF', 'LF2', 'LCF'], ['K', 'K2', 'KC'], ['KF', 'KF2', 'KCF'], ['L1', 'L2', 'H'], ['K', 'SN'], ['LD', 'LD2', 'LCD'], ['L1', 'L2', 'HU', 'J', 'JL', 'JK', 'JH'], ['KD', 'KD2', 'KCD'], ['LB', 'LB2', 'LCB'], ['KU', 'KU2', 'KCU'], ['HB'], ['KB', 'KB2', 'KCB'], ['LU', 'LU2', 'LCU'], ['L1', 'HD']],
  punish: [['L1', 'L2', 'LC'], ['K', 'K2', 'KC'], ['HF'], ['L1', 'L2', 'HU', 'J', 'JL', 'JK', 'JH']],
};
