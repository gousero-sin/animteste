// Velho do Jarro — golpes por direção, o combo fluido neutro e a IA. Passos trôpegos, o brinde que sobe pelo queixo, a mão no
// joelho, o soluço que dá um tranco para trás. ↓ pesado é Cao Guojiu Desaba (cai de propósito, com as castanholas de jade, e a
// queda acerta); ← pesado é He Xiangu Rebola (a cabaça dá a volta inteira na cintura dele enquanto o quadril rebola). O combo
// neutro são as Oito Taças: quatro taças de ângulos tortos, um gole da taça que não existe e a cabaça na cabeça.
'use strict';

Object.assign(CHAR_DEFS.zui.poses, jarPoses({
  // passo trôpego: o pé da frente escorrega e o ombro chega antes
  jarStepW: { hip: [-12, -78], ln: -6, hd: 8, hF: [10, -6], hB: [-28, -10], fF: [28, -6], fB: [-48, 0], aux: 1, nk: 1 },
  jarStep: { hip: [24, -70], ln: 34, hd: 2, hF: [62, -2], hB: [-36, -14], fF: [66, 0], fB: [-46, 0], aux: 5, nk: 1 },
  // brinde para cima: a taça sobe pelo queixo como quem ergue o copo
  jarToastUpW: { hip: [-4, -60], ln: 24, hd: 8, hF: [20, 30], hB: [-18, 10], fF: [42, 0], fB: [-40, 0], aux: 1, nk: 1 },
  jarToastUp: { hip: [14, -82], ln: 4, hd: -16, hF: [60, -28], hB: [-22, 8], fF: [44, 0], fB: [-36, 0], aux: 1, nk: 1 },
  jarToastTop: { hip: [10, -88], ln: -10, hd: -22, hF: [34, -60], hB: [-24, 10], fF: [42, 0], fB: [-34, 0], aux: 1, nk: 1 },
  // mão no joelho: abaixa o corpo inteiro e a taça bate na canela
  jarKneeW: { hip: [-8, -56], ln: 28, hd: 6, hF: [6, 30], hB: [-24, 10], fF: [40, 0], fB: [-46, 0], aux: 1, nk: 1 },
  jarKnee: { hip: [14, -46], ln: 38, hd: -6, hF: [64, 30], hB: [-32, 14], fF: [58, 0], fB: [-52, 0], aux: 1, nk: 1 },
  // soluço: o tapa sai, o soluço sacode o corpo inteiro e ele vai para trás aos pulinhos
  jarHicW: { hip: [-4, -82], ln: 2, hd: 6, hF: [24, -22], hB: [-22, 10], fF: [36, 0], fB: [-38, 0], aux: 1, nk: 1 },
  jarHicHit: { hip: [-2, -78], ln: 16, hd: 4, hF: [62, -18], hB: [-30, 12], fF: [36, 0], fB: [-46, 0], aux: 5, nk: 1 },
  jarHicJolt: { hip: [-24, -90], ln: -24, hd: -24, hF: [40, -30], hB: [-30, -24], fF: [16, -18], fB: [-40, -10], aux: 5, nk: 5 },
  // Cao Guojiu desaba: ergue as mãos com as castanholas e cai de frente como uma árvore cortada
  jarCaoW: { hip: [-6, -90], ln: -14, hd: -12, hF: [20, -60], hB: [-16, -58], fF: [28, 0], fB: [-32, 0], aux: 2, nk: 2, glow: 0.6 },
  jarCaoFall: { hip: [34, -56], ln: 60, hd: -10, hF: [74, -10], hB: [64, -18], fF: [18, -4], fB: [-30, -16], aux: 2, nk: 2, glow: 1 },
  // He Xiangu rebola: a cabaça dá a volta na cintura enquanto o quadril vai de um lado ao outro
  jarHipA: { hip: [-18, -78], ln: 10, hd: 10, hF: [10, 16], hB: [16, 18], fF: [34, 0], fB: [-40, 0], aux: 4, pl: 104, pa: 180, nk: 5, glow: 0.4 },
  jarHipB: { hip: [-6, -80], ln: -4, hd: 0, hF: [12, -10], hB: [-24, 16], fF: [34, 0], fB: [-40, 0], aux: 4, pl: 120, pa: 270, nk: 5, glow: 0.7 },
  jarHipC: { hip: [18, -74], ln: 20, hd: -6, hF: [52, 6], hB: [-30, 14], fF: [50, 0], fB: [-40, 0], aux: 4, pl: 136, pa: 360, nk: 5, glow: 1 },
  jarHipD: { hip: [6, -78], ln: 8, hd: 4, hF: [30, 26], hB: [-24, 8], fF: [42, 0], fB: [-40, 0], aux: 4, pl: 116, pa: 450, nk: 5, glow: 0.7 },
  jarHipE: { hip: [-16, -80], ln: -10, hd: 8, hF: [-6, 10], hB: [20, 14], fF: [36, 0], fB: [-42, 0], aux: 4, pl: 124, pa: 540, nk: 5, glow: 0.8 },
  jarHipF: { hip: [-8, -84], ln: -14, hd: -6, hF: [14, -30], hB: [-20, 18], fF: [34, 0], fB: [-42, 0], aux: 4, pl: 136, pa: 630, nk: 5, glow: 0.9 },
  jarHipG: { hip: [28, -70], ln: 26, hd: -8, hF: [62, -8], hB: [-34, 16], fF: [62, 0], fB: [-46, 0], aux: 4, pl: 156, pa: 720, nk: 5, glow: 1 },
  // chutes
  jarChamber: { hip: [-4, -88], ln: -6, hd: 0, hF: [26, -16], hB: [-30, -4], fF: [30, -50], fB: [-10, 0], aux: 1, nk: 1 },
  jarTipKick: { hip: [12, -86], ln: -36, hd: 16, hF: [-4, 2], hB: [-36, -2], fF: [104, -64], fB: [-16, -6], aux: 5, nk: 5 },
  jarToeUpW: { hip: [-2, -68], ln: 14, hd: 0, hF: [28, 10], hB: [-14, 22], fF: [36, 0], fB: [-36, 0], aux: 1, nk: 1 },
  jarToeUp: { hip: [6, -92], ln: -26, hd: -12, hF: [10, 8], hB: [-26, 6], fF: [86, -88], fB: [-10, -10], aux: 5, nk: 5 },
  jarToeTop: { hip: [6, -92], ln: -26, hd: -12, hF: [10, 8], hB: [-26, 6], fF: [40, -156], fB: [-10, -10], aux: 5, nk: 5 },
  jarMule: { hip: [6, -86], ln: 28, hd: 12, hF: [18, 24], hB: [-4, 28], fF: [24, 0], fB: [-100, -80], aux: 5, nk: 5 },
  // ---- Oito Taças ----
  jarLcA: { hip: [10, -78], ln: 14, hd: -6, hF: [58, -42], hB: [-20, 10], fF: [46, 0], fB: [-38, 0], aux: 1, nk: 1, glow: 0.6 },
  jarLcB: { hip: [14, -70], ln: 30, hd: 6, hF: [-10, 20], hB: [60, 4], fF: [50, 0], fB: [-38, 0], aux: 1, nk: 1, glow: 0.7 },
  jarLcC: { hip: [8, -80], ln: -8, hd: -4, hF: [62, -12], hB: [-24, -10], fF: [46, 0], fB: [-40, 0], aux: 1, nk: 1, glow: 0.8 },
  jarLcD: { hip: [12, -74], ln: 22, hd: -14, hF: [-12, 14], hB: [56, -40], fF: [48, 0], fB: [-38, 0], aux: 1, nk: 1, glow: 0.9 },
  jarLcSip: { hip: [-4, -82], ln: -14, hd: -32, hF: [20, -6], hB: [8, -30], fF: [40, 0], fB: [-38, 0], aux: 2, nk: 1, glow: 0.5 },
}));

Object.assign(MOVES.zui, {
  LF: {
    name: 'Passo Trôpego', s: 6, a: 3, r: 13,
    anim: [[0, 'ready'], [3, 'jarStepW', 'o'], [6, { p: 'jarStep', gh: 0.7 }, 'snap'], [9, { p: 'jarStep', gh: 0.3 }], [15, { p: 'jarStep', hip: [12, -74], hF: [48, 6], gh: 0 }, 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 560], [8, 210], [11, 0]],
    hits: [{ f: 6, n: 3, seg: JAR_PALM, pad: 18, dmg: 36, stun: 19, bstun: 11, kb: [230, 0], stop: 4, h: 'mid', fx: 'jarCupHit', sfx: 'jarSlap' }],
    ev: [[3, 'jarStagger']],
  },
  LU: {
    name: 'Brinde para Cima', s: 6, a: 4, r: 14,
    anim: [[0, 'ready'], [3, 'jarToastUpW', 'o'], [6, { p: 'jarToastUp', gh: 0.7 }, 'snap'], [9, { p: 'jarToastTop', gh: 0.6 }], [14, { p: 'jarToastTop', gh: 0 }], [24, 'ready', 'sine']],
    vel: [[0, 0], [3, 170], [7, 0]],
    hits: [{ f: 6, n: 4, seg: JAR_PALM, pad: 23, dmg: 36, stun: 22, bstun: 11, kb: [60, -560], akb: [60, -640], stop: 4, h: 'high', fx: 'jarCupHit', sfx: 'jarClink' }],
    ev: [[6, 'jarToastFx']],
  },
  LD: {
    name: 'Mão no Joelho', s: 6, a: 3, r: 13,
    anim: [[0, 'ready'], [3, 'jarKneeW', 'o'], [6, { p: 'jarKnee', gh: 0.7 }, 'snap'], [9, 'jarKnee'], [15, 'jarKneeW', 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 200], [7, 0]],
    hits: [{ f: 6, n: 3, seg: JAR_PALM, pad: 18, dmg: 34, stun: 18, bstun: 11, kb: [170, 0], stop: 4, h: 'low', fx: 'jarCupHit', sfx: 'jarSlap' }],
    ev: [[6, 'jarDust']],
  },
  LB: {
    name: 'Soluço', s: 5, a: 4, r: 15,
    anim: [[0, 'ready'], [2, 'jarHicW', 'o'], [5, { p: 'jarHicHit', gh: 0.8 }, 'snap'], [9, { p: 'jarHicHit', gh: 0.3 }], [11, { p: 'jarHicJolt', gh: 0.6 }, 'snap'], [16, { p: 'jarHicJolt', gh: 0 }], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 340], [5, 120], [6, -80], [9, -440], [14, -120], [17, 0]],
    hits: [{ f: 5, n: 4, seg: JAR_PALM, pad: 20, dmg: 32, stun: 18, bstun: 12, kb: [280, 0], stop: 4, h: 'high', fx: 'jarCupHit', sfx: 'jarSlap' }],
    ev: [[5, 'jarFlick'], [11, 'jarHicFx']],
  },
  // Cao Guojiu desaba: as castanholas estalam no alto e ele cai de frente, com o corpo inteiro. A queda é o golpe
  HD: {
    name: 'Cao Guojiu Desaba', s: 15, a: 4, r: 25,
    desc: 'Estala as castanholas de jade e cai de frente de propósito: a queda é o golpe, baixo, e derruba. Fica um tempo no chão.',
    anim: [[0, 'ready'], [6, { p: 'jarCaoW', gh: 0.2 }, 'o'], [10, { p: 'jarCaoW', hip: [-8, -92], hd: -16 }], [13, { p: 'jarCaoFall', gh: 0.8 }, 'i2'], [15, { p: 'jarFlat', gh: 1 }, 'snap'], [19, 'jarFlat'], [30, { p: 'jarFlat', hd: -24 }, 'sine'], [37, 'jarPushUp', 'o'], [44, 'ready', 'sine']],
    vel: [[0, 0], [10, 0], [12, 360], [16, 60], [18, 0]],
    hits: [{ f: 15, n: 4, seg: [JAR_BODY, JAR_PALM], pad: 28, dmg: 74, stun: 24, bstun: 14, kb: [260, -300], kd: true, stop: 8, h: 'low', fx: 'jarThud', sfx: 'jarFlop', big: 1, g: 30, chip: 4 }],
    ev: [[6, 'jarCastanets'], [15, 'jarFlopFx']],
  },
  // He Xiangu rebola: a cabaça dá duas voltas na cintura; a primeira bate de leve, a segunda manda longe
  HB: {
    name: 'He Xiangu Rebola', s: 13, a: 16, r: 18,
    desc: 'O quadril rebola e a cabaça dá duas voltas inteiras em volta da cintura: a primeira prende, a segunda arremessa na parede.',
    anim: [
      [0, 'ready'], [5, { p: 'jarHipA', gh: 0.2 }, 'o'], [9, { p: 'jarHipB', gh: 0.5 }, 'l'], [13, { p: 'jarHipC', gh: 0.9 }, 'l'], [17, { p: 'jarHipD', gh: 0.6 }, 'l'],
      [21, { p: 'jarHipE', gh: 0.6 }, 'l'], [25, { p: 'jarHipF', gh: 0.8 }, 'l'], [28, { p: 'jarHipG', gh: 1 }, 'l'], [34, { p: 'jarHipG', gh: 0.3 }], [47, 'ready', 'sine'],
    ],
    vel: [[0, 0], [9, 120], [14, 40], [24, 80], [28, 220], [31, 0]],
    hits: [
      { f: 13, n: 3, seg: JAR_CORD, pad: 24, dmg: 38, stun: 30, bstun: 12, kb: [60, 0], stop: 4, h: 'mid', fx: 'jarGourdHit', sfx: 'jarGourdBonk' },
      { f: 26, n: 3, seg: JAR_CORD, pad: 26, dmg: 54, stun: 26, bstun: 16, kb: [760, -240], wb: true, stop: 9, h: 'mid', fx: 'jarGourdHit', sfx: 'jarGourdBonk', big: 1, chip: 3 },
    ],
    ev: [[5, 'jarWhirl'], [9, 'jarHipFx'], [21, 'jarHipFx'], [26, 'jarCordArc']],
  },
  KF: {
    name: 'Chute Desequilibrado', s: 7, a: 6, r: 17,
    anim: [[0, 'ready'], [3, 'jarChamber', 'o'], [7, { p: 'jarTipKick', gh: 0.8 }, 'snap'], [13, { p: 'jarTipKick', gh: 0.3 }], [21, { p: 'jarChamber', gh: 0 }, 'o'], [30, 'ready', 'sine']],
    vel: [[0, 0], [3, 100], [6, 380], [12, 160], [16, 0]],
    hits: [{ f: 7, n: 6, seg: JAR_LEG_HIP, pad: 20, dmg: 58, stun: 24, bstun: 14, kb: [560, 0], stop: 6, h: 'mid', fx: 'jarSandal', sfx: 'jarSandal', big: 1 }],
    ev: [[7, 'jarFootArc']],
  },
  KU: {
    name: 'Ponta do Pé no Queixo', s: 8, a: 5, r: 22, landEnds: true, landLag: 8,
    anim: [[0, 'ready'], [4, 'jarToeUpW', 'o'], [8, { p: 'jarToeUp', gh: 0.8 }, 'snap'], [12, { p: 'jarToeTop', gh: 0.4 }], [20, { p: 'jarFall', gh: 0 }, 'o'], [35, 'ready', 'sine']],
    vel: [[0, 0], [3, 240], [8, 60]],
    impulse: [[8, -740, 60]],
    hits: [{ f: 8, n: 5, seg: JAR_LEG, pad: 22, dmg: 54, stun: 30, kb: [70, -1120], akb: [70, -1060], stop: 6, h: 'mid', fx: 'jarSandal', sfx: 'jarSandal', big: 1 }],
    ev: [[8, 'jarFootArc']],
    jc: true, cw: [8, 26],
  },
  KB: {
    name: 'Coice de Jumento', s: 9, a: 5, r: 19,
    anim: [[0, 'ready'], [5, { p: 'jarChamber', turn: 0.5 }, 'i2'], [9, { p: 'jarMule', turn: 1, gh: 0.7 }, 'snap'], [14, { p: 'jarMule', turn: 1.15, gh: 0.3 }], [21, { p: 'ready', turn: 2, gh: 0 }, 'o'], [33, { p: 'ready', turn: 2 }, 'sine']],
    hits: [{ f: 9, n: 5, seg: JAR_HEEL, pad: 20, dmg: 58, stun: 24, bstun: 15, kb: [560, 0], stop: 6, h: 'high', fx: 'jarSandal', sfx: 'jarSandal', big: 1 }],
    ev: [[9, 'jarFootArc']],
  },
  // Oito Taças: quatro taças, cada uma de um ângulo torto; ele bebe da taça que não existe e desce a cabaça na cabeça
  LC: {
    name: 'Oito Taças', s: 3, a: 31, r: 22, multi: true,
    anim: [
      [0, 'jarCup2'], [1, { p: 'jarCupW', gh: 0.2 }, 'o'], [3, { p: 'jarLcA', gh: 0.7 }, 'snap'], [6, { p: 'jarLcA', hF: [40, -30] }],
      [8, { p: 'jarLcB', gh: 0.7 }, 'snap'], [11, { p: 'jarLcB', hB: [40, 10] }], [13, { p: 'jarLcC', gh: 0.7 }, 'snap'], [16, 'jarLcC'],
      [18, { p: 'jarLcD', gh: 0.8 }, 'snap'], [21, 'jarLcD'], [24, { p: 'jarLcSip', gh: 0.2 }, 'o'], [27, { p: 'jarSwingUp', gh: 0.4 }, 'o'],
      [31, { p: 'jarSwingUp', pa: -70 }], [33, { p: 'jarSwingHit', gh: 1 }, 'snap'], [38, 'jarSwingHit'], [45, { p: 'jarSwingEnd', gh: 0.2 }, 'o'], [56, 'ready', 'sine'],
    ],
    vel: [[0, 0], [1, 140], [4, 40], [8, 110], [11, 30], [13, 90], [16, 0], [18, 80], [20, 0], [31, 0], [32, 360], [36, 120], [38, 0]],
    hits: [
      { f: 3, n: 3, seg: JAR_PALM, pad: 20, dmg: 16, stun: 22, bstun: 9, kb: [50, 0], stop: 3, h: 'high', fx: 'jarCupHit', sfx: 'jarClink' },
      { f: 8, n: 3, seg: JAR_BACK, pad: 20, dmg: 16, stun: 22, bstun: 9, kb: [50, 0], stop: 3, h: 'mid', fx: 'jarCupHit', sfx: 'jarClink' },
      { f: 13, n: 3, seg: JAR_PALM, pad: 20, dmg: 18, stun: 24, bstun: 9, kb: [40, 0], stop: 3, h: 'mid', fx: 'jarCupHit', sfx: 'jarClink' },
      { f: 18, n: 3, seg: JAR_BACK, pad: 22, dmg: 18, stun: 34, bstun: 10, kb: [10, 0], stop: 4, h: 'mid', fx: 'jarCupHit', sfx: 'jarClink' },
      { f: 33, n: 4, seg: JAR_CORD, pad: 28, dmg: 64, stun: 36, bstun: 16, kb: [840, -360], akb: [840, -380], wb: true, stop: 10, h: 'mid', fx: 'jarHuge', sfx: 'jarGourdHuge', big: 2 },
    ],
    ev: [[3, 'jarCupSpark'], [8, 'jarCupSpark'], [13, 'jarCupSpark'], [18, 'jarCupSpark'], [24, 'jarLcSipFx'], [27, 'jarWhirl'], [33, 'jarLcSmash']],
    script(M, F, O, f) { jarGrip(M, F, O, f, 18, 31, { joint: 'hB', dx: 50, k: 0.3, ground: true, anim: 'jarDizzy' }); },
    cancel: ['X', 'TB'], cw: [34, 50],
  },
});

// ---------- IA ----------
// bebe quando está sóbrio e longe; cospe para baixar quando passou do ponto; cambaleia contra quem ataca de perto; joga a
// cabaça de meia distância e pune quem ficou tonto
function jarAiHook(AI, M, F, O, dist) {
  if (F.jarRound !== M.round) return undefined;
  const R = () => aiRand(AI), d = F.jarDrunk, free = aiFree(F);
  if (!free) return undefined;
  // o golpe dele vem de perto: cai por baixo e chuta do chão
  if (O.st === 'attack' && O.mv && !(F.cd.SB > 0) && dist < 170) {
    const om = charOf(O).moves[O.mv];
    if (om && !om.air && O.mf < om.s - 1 && !om.hits.every(h => h.unblock) && R() < 0.08 + AI.cfg.parry * 0.2) return aiPress(AI, F, 'SB');
  }
  // sóbrio: vai beber, de preferência longe
  if (d < JAR_TIPSY + 6 && dist > 230 && R() < 0.12) return aiPress(AI, F, 'SD');
  if (d < JAR_DRUNK - 4 && dist > 320 && R() < 0.07) return aiPress(AI, F, 'SD');
  // passou muito do ponto: cospe para baixar
  if (d >= JAR_GONE + 4 && dist < 300 && R() < 0.05) return aiPress(AI, F, 'SN');
  // supremo cedo quando está bem bêbado (o que ele bebeu vira dano)
  if (F.meter >= 100 && d >= JAR_DRUNK && dist < 300 && R() < 0.05) return IN.SUPER;
  // meia distância: a cabaça no cordão, e a névoa se ele ainda tem embriaguez para gastar
  if (dist > 200 && dist < 380 && R() < 0.05) return aiPress(AI, F, 'SF');
  if (dist > 150 && dist < 300 && d >= JAR_TIPSY + JAR_SPIT_COST && !(O.jarDizzyT > 0) && R() < 0.035) return aiPress(AI, F, 'SN');
  return undefined;
}

AI_PLUS.zui = {
  plan: 'poke', range: 190, keep: 270,
  poke: ['L1', 'LF', 'LD', 'K', 'KD', 'KF', 'HF'], far: ['SF', 'SN', 'SD'], mid: ['SF', 'HF', 'SN'], approach: ['HF', 'LF', 'KF'],
  antiAir: ['SU', 'HU', 'LU', 'KU'],
  combos: [['L1', 'L2', 'LC', 'L3'], ['LF', 'LF2', 'LCF', 'LF'], ['LD', 'LD2', 'LCD'], ['L1', 'L2', 'L3', 'SF'], ['L1', 'L2', 'SN'], ['K', 'K2', 'KC', 'K'], ['KF', 'KF2', 'KCF'], ['KD', 'KD2', 'KCD', 'KD'],
    ['K', 'KU', 'J', 'JL', 'JK'], ['KB', 'KB2', 'KCB'], ['LB', 'LB2', 'LCB'], ['HD'], ['HB'], ['L1', 'K', 'H'], ['L1', 'L2', 'HU', 'J', 'JS', 'JSD']],
  punish: [['L1', 'L2', 'LC', 'L3'], ['L1', 'L2', 'L3', 'SF'], ['HF'], ['K', 'K2', 'KC'], ['L1', 'L2', 'HU', 'J', 'JL', 'JK', 'JH']],
  aiHook: jarAiHook,
};
