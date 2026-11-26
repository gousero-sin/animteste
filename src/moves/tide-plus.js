// Iara das Marés — golpes por direção, o combo fluido neutro e a IA. Dança de beira de rio: desliza na margem, sobe a gota pelo
// queixo, puxa a perna, recua com a maré. ↓ pesado (Puxar o Fundo) bebe a água do chão enquanto derruba; ← pesado (Cortina de
// Maré) levanta uma parede que segura golpes e desaba em poça. O combo neutro é o Chicote de Três Voltas: três estalos, a água
// enrola no corpo e o puxão bate com ele no chão.
'use strict';

Object.assign(CHAR_DEFS.tide.poses, tdePoses({
  // deslize de margem: o pé da frente desliza na lâmina, a mão entra por baixo
  tdeSkimW: { hip: [-12, -70], ln: 2, hd: 8, hF: [8, 12], hB: [-30, -16], fF: [34, 0], fB: [-50, 0], aux: 1 },
  tdeSkim: { hip: [22, -66], ln: 28, hd: -2, hF: [62, -8], hB: [-36, -6], fF: [68, 0], fB: [-46, 0], aux: 5 },
  // gota que sobe: a mão recolhe no quadril e a água sobe pelo queixo
  tdeDropUpW: { hip: [-4, -60], ln: 24, hd: 4, hF: [18, 32], hB: [-20, 8], fF: [42, 0], fB: [-40, 0], aux: 1 },
  tdeDropUp: { hip: [10, -82], ln: 0, hd: -14, hF: [54, -32], hB: [-22, 6], fF: [44, 0], fB: [-36, 0], aux: 2, pl: 34, pa: -70 },
  tdeDropTop: { hip: [10, -86], ln: -8, hd: -18, hF: [34, -54], hB: [-24, 8], fF: [42, 0], fB: [-34, 0], aux: 2, pl: 40, pa: -90 },
  // puxa-perna: abaixa o corpo inteiro e bate no joelho
  tdeShinW: { hip: [-8, -56], ln: 26, hd: 4, hF: [4, 30], hB: [-26, 8], fF: [40, 0], fB: [-46, 0], aux: 1 },
  tdeShin: { hip: [14, -46], ln: 36, hd: -8, hF: [64, 28], hB: [-34, 16], fF: [58, 0], fB: [-52, 0], aux: 5 },
  // recuo de maré: um tapa e vai embora junto com a água
  tdeEbbW: { hip: [-4, -82], ln: 0, hd: 4, hF: [22, -24], hB: [-24, 4], fF: [38, 0], fB: [-38, 0], aux: 1 },
  tdeEbb: { hip: [-4, -78], ln: 16, hd: 0, hF: [62, -18], hB: [-30, 10], fF: [36, 0], fB: [-46, 0], aux: 5 },
  tdeEbbHop: { hip: [-24, -86], ln: -14, hd: 6, hF: [38, 0], hB: [-30, 4], fF: [20, -14], fB: [-40, -10], aux: 1 },
  // puxar o fundo: as duas mãos entram no chão e arrancam a água de baixo
  tdeFundoW: { hip: [-2, -92], ln: -8, hd: -6, hF: [20, -52], hB: [-18, -48], fF: [30, 0], fB: [-34, 0], aux: 5, nk: 5, glow: 0.6 },
  tdeFundo: { hip: [10, -38], ln: 56, hd: 10, hF: [48, 54], hB: [10, 48], fF: [40, 0], fB: [-46, 0], aux: 5, nk: 5, glow: 1 },
  tdeFundoPull: { hip: [2, -50], ln: 34, hd: 2, hF: [22, 26], hB: [-6, 26], fF: [40, 0], fB: [-46, 0], aux: 1, nk: 1, glow: 0.8 },
  // cortina: gira e o braço de trás desenha a parede
  tdeTurnW: { hip: [-10, -76], ln: -6, hd: 4, hF: [-14, 8], hB: [18, 14], fF: [34, 0], fB: [-44, 0], aux: 1 },
  tdeTurnBack: { hip: [2, -76], ln: 8, hd: -2, hF: [-56, -10], hB: [14, 18], fF: [42, 0], fB: [-40, 0], aux: 3, pl: 40, pa: 190 },
  tdeTurn: { hip: [14, -72], ln: 16, hd: -4, hF: [62, -24], hB: [-16, 16], fF: [54, 0], fB: [-44, 0], aux: 3, pl: 64, pa: -30, glow: 1 },
  // chutes
  tdeChamber: { hip: [-4, -88], ln: -6, hd: 0, hF: [26, 4], hB: [-30, -4], fF: [30, -50], fB: [-10, 0] },
  tdeCrane: { hip: [-6, -84], ln: -6, hd: 0, hF: [24, 10], hB: [-30, 2], fF: [26, -44], fB: [-14, 0] },
  tdeSide: { hip: [10, -88], ln: -34, hd: 14, hF: [-4, 18], hB: [-36, 2], fF: [104, -70], fB: [-16, -6] },
  tdeRiseKickW: { hip: [-2, -68], ln: 14, hd: 0, hF: [28, 18], hB: [-14, 22], fF: [36, 0], fB: [-36, 0] },
  tdeChin: { hip: [6, -92], ln: -26, hd: -12, hF: [10, 14], hB: [-26, 6], fF: [88, -86], fB: [-10, -10] },
  tdeChinTop: { hip: [6, -92], ln: -26, hd: -12, hF: [10, 14], hB: [-26, 6], fF: [40, -158], fB: [-10, -10] },
  tdeMule: { hip: [6, -86], ln: 26, hd: 10, hF: [18, 22], hB: [-6, 26], fF: [24, 0], fB: [-100, -82] },
  // ---- chicote de três voltas ----
  tdeWhipA: { hip: [10, -78], ln: 12, hd: -4, hF: [58, -36], hB: [-24, 6], fF: [46, 0], fB: [-38, 0], aux: 3, pl: 94, pa: -18, glow: 0.8 },
  tdeWhipB: { hip: [12, -76], ln: 18, hd: -2, hF: [60, -4], hB: [-26, 12], fF: [50, 0], fB: [-38, 0], aux: 3, pl: 96, pa: 12, glow: 0.9 },
  tdeWhipC: { hip: [8, -80], ln: 6, hd: -6, hF: [56, -30], hB: [-20, -8], fF: [44, 0], fB: [-40, 0], aux: 3, pl: 88, pa: -6, glow: 1 },
  tdeWrapHold: { hip: [-4, -78], ln: -10, hd: 4, hF: [28, -20], hB: [-20, 4], fF: [36, 0], fB: [-46, 0], aux: 3, pl: 80, pa: -2, glow: 1 },
  tdeYankUp: { hip: [-10, -90], ln: -18, hd: -10, hF: [-4, -58], hB: [-24, -10], fF: [34, 0], fB: [-50, 0], aux: 3, pl: 100, pa: -50, glow: 1 },
  tdeYankDown: { hip: [24, -56], ln: 40, hd: 6, hF: [64, 30], hB: [-28, 26], fF: [70, 0], fB: [-54, 0], aux: 3, pl: 92, pa: 30, glow: 1 },
}));

Object.assign(MOVES.tide, {
  LF: {
    name: 'Deslize de Margem', s: 6, a: 3, r: 13,
    anim: [[0, 'ready'], [3, 'tdeSkimW', 'o'], [6, { p: 'tdeSkim', gh: 0.7 }, 'snap'], [9, { p: 'tdeSkim', gh: 0.3 }], [15, { p: 'tdeSkim', hip: [12, -70], hF: [50, 4], gh: 0 }, 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 560], [8, 210], [11, 0]],
    hits: [{ f: 6, n: 3, seg: TDE_PALM, pad: 17, dmg: 36, stun: 19, bstun: 11, kb: [230, 0], stop: 4, h: 'mid', fx: 'tdeSlap', sfx: 'tdeSlap' }],
    ev: [[3, 'tdeSkimFx']],
  },
  LU: {
    name: 'Gota que Sobe', s: 6, a: 4, r: 14,
    anim: [[0, 'ready'], [3, 'tdeDropUpW', 'o'], [6, { p: 'tdeDropUp', gh: 0.7 }, 'snap'], [9, { p: 'tdeDropTop', gh: 0.6 }], [14, { p: 'tdeDropTop', gh: 0 }], [24, 'ready', 'sine']],
    vel: [[0, 0], [3, 170], [7, 0]],
    hits: [{ f: 6, n: 4, seg: TDE_WHIP, pad: 18, dmg: 36, stun: 22, bstun: 11, kb: [60, -560], akb: [60, -640], stop: 4, h: 'high', fx: 'tdeSplash', sfx: 'tdeSlap' }],
    ev: [[6, 'tdeRiseArc']],
  },
  LD: {
    name: 'Puxa-Perna', s: 6, a: 3, r: 13,
    anim: [[0, 'ready'], [3, 'tdeShinW', 'o'], [6, { p: 'tdeShin', gh: 0.7 }, 'snap'], [9, 'tdeShin'], [15, 'tdeShinW', 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 200], [7, 0]],
    hits: [{ f: 6, n: 3, seg: TDE_PALM, pad: 18, dmg: 34, stun: 18, bstun: 11, kb: [170, 0], stop: 4, h: 'low', fx: 'tdeSlap', sfx: 'tdeSlap' }],
    ev: [[6, 'tdeSweepFx']],
  },
  LB: {
    name: 'Recuo de Maré', s: 5, a: 4, r: 15,
    anim: [[0, 'ready'], [2, 'tdeEbbW', 'o'], [5, { p: 'tdeEbb', gh: 0.8 }, 'snap'], [9, { p: 'tdeEbb', gh: 0.3 }], [14, { p: 'tdeEbbHop', gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 340], [5, 120], [6, -80], [9, -420], [14, -120], [17, 0]],
    hits: [{ f: 5, n: 4, seg: TDE_PALM, pad: 20, dmg: 32, stun: 18, bstun: 12, kb: [280, 0], stop: 4, h: 'high', fx: 'tdeSlap', sfx: 'tdeSlap' }],
    ev: [[5, 'tdeFlick'], [9, 'tdeSkimFx']],
  },
  // as mãos entram na água e arrancam o fundo: derruba e devolve água ao reservatório (até 24)
  HD: {
    name: 'Puxar o Fundo', s: 14, a: 5, r: 22,
    anim: [[0, 'ready'], [7, { p: 'tdeFundoW', gh: 0.2 }, 'o'], [11, { p: 'tdeFundoW', hip: [-4, -96], glow: 1 }], [14, { p: 'tdeFundo', gh: 1 }, 'snap'], [19, { p: 'tdeFundo', gh: 0.3 }], [28, 'tdeFundoPull', 'o'], [41, 'ready', 'sine']],
    hits: [{ f: 14, n: 5, box: [0, -100, 160, 100], dmg: 70, stun: 24, bstun: 14, kb: [260, -300], kd: true, stop: 8, h: 'low', fx: 'tdeGeyserHit', sfx: 'tdeSplashBig', big: 1, g: 30, chip: 4 }],
    ev: [[14, 'tdeFloorSlam']],
    script(M, F, O, f) {
      if (f !== 13) return;
      const got = tdeTakeFloor(F, F.x, 6, 24);
      F.tdeHeld += got; F.tdeSuck = got;
      emit(M, 'tdeSuck', F, { n: got, px: F.x });
    },
  },
  // gira de costas e o chicote desenha uma parede d'água à frente (10 de água). Sem água, é só o tapa
  HB: {
    name: 'Cortina de Maré', s: 15, a: 5, r: 18,
    anim: [
      [0, 'ready'], [6, { p: 'tdeTurnW', turn: 0, gh: 0.2 }, 'o'], [10, { p: 'tdeTurnBack', turn: 0.6, gh: 0.4 }, 'i2'], [13, { p: 'tdeTurn', turn: 1.3, gh: 0.8 }],
      [15, { p: 'tdeTurn', turn: 2, gh: 1 }, 'o'], [20, { p: 'tdeTurn', turn: 2, gh: 0.4 }], [38, { p: 'ready', turn: 2 }, 'sine'],
    ],
    vel: [[0, 0], [8, 160], [17, 80], [21, 0]],
    hits: [{ f: 15, n: 5, seg: TDE_WHIP, pad: 22, dmg: 86, stun: 26, bstun: 16, kb: [740, -260], wb: true, stop: 9, h: 'mid', fx: 'tdeWhipHit', sfx: 'tdeCrack', big: 1, chip: 3 }],
    ev: [[10, 'tdeSwingArc']],
    script(M, F, O, f) { if (f === 16 && tdeAvail(F) >= TDE_CURTAIN_COST) spawnProjectile(M, F, O, 'tdeCurtain', {}); },
  },
  KF: {
    name: 'Canela de Corrente', s: 7, a: 6, r: 17,
    anim: [[0, 'ready'], [3, 'tdeCrane', 'o'], [7, { p: 'tdeSide', gh: 0.8 }, 'snap'], [13, { p: 'tdeSide', gh: 0.3 }], [21, { p: 'tdeCrane', gh: 0 }, 'o'], [30, 'ready', 'sine']],
    vel: [[0, 0], [3, 100], [6, 380], [12, 160], [16, 0]],
    hits: [{ f: 7, n: 6, seg: TDE_LEG_HIP, pad: 20, dmg: 58, stun: 24, bstun: 14, kb: [560, 0], stop: 6, h: 'mid', fx: 'tdeKick', sfx: 'tdeKick', big: 1 }],
    ev: [[7, 'tdeFootArc']],
  },
  KU: {
    name: 'Chute de Repuxo', s: 8, a: 5, r: 22, landEnds: true, landLag: 8,
    anim: [[0, 'ready'], [4, 'tdeRiseKickW', 'o'], [8, { p: 'tdeChin', gh: 0.8 }, 'snap'], [12, { p: 'tdeChinTop', gh: 0.4 }], [20, { p: 'tdeFall', gh: 0 }, 'o'], [35, 'ready', 'sine']],
    vel: [[0, 0], [3, 240], [8, 60]],
    impulse: [[8, -740, 60]],
    hits: [{ f: 8, n: 5, seg: TDE_LEG, pad: 22, dmg: 54, stun: 30, kb: [70, -1120], akb: [70, -1060], stop: 6, h: 'mid', fx: 'tdeKick', sfx: 'tdeKick', big: 1 }],
    ev: [[8, 'tdeFootArc']],
    jc: true, cw: [8, 26],
  },
  KB: {
    name: 'Coice de Igarapé', s: 9, a: 5, r: 19,
    anim: [[0, 'ready'], [5, { p: 'tdeChamber', turn: 0.5 }, 'i2'], [9, { p: 'tdeMule', turn: 1, gh: 0.7 }, 'snap'], [14, { p: 'tdeMule', turn: 1.15, gh: 0.3 }], [21, { p: 'ready', turn: 2, gh: 0 }, 'o'], [33, { p: 'ready', turn: 2 }, 'sine']],
    hits: [{ f: 9, n: 5, seg: TDE_HEEL, pad: 20, dmg: 58, stun: 24, bstun: 15, kb: [560, 0], stop: 6, h: 'high', fx: 'tdeKick', sfx: 'tdeKick', big: 1 }],
    ev: [[9, 'tdeFootArc']],
  },
  // Chicote de Três Voltas: estala, estala, a terceira enrola; ela puxa para cima e desce com ele no chão
  LC: {
    name: 'Chicote de Três Voltas', s: 3, a: 31, r: 22, multi: true,
    anim: [
      [0, 'tdeSwing'], [1, { p: 'tdeWhipA', pl: 30 }, 'o'], [3, { p: 'tdeWhipA', gh: 0.7 }, 'snap'], [6, { p: 'tdeWhipA', hF: [40, -44], pa: -60 }],
      [10, { p: 'tdeWhipB', gh: 0.7 }, 'snap'], [13, { p: 'tdeWhipB', hF: [36, 14], pa: 50 }],
      [17, { p: 'tdeWhipC', gh: 0.7 }, 'snap'], [24, { p: 'tdeWrapHold', gh: 0.2 }, 'o'],
      [29, { p: 'tdeYankUp', gh: 0.5 }, 'o'], [31, { p: 'tdeYankUp', hip: [-12, -92] }], [33, { p: 'tdeYankDown', gh: 1 }, 'snap'], [38, 'tdeYankDown'], [45, { p: 'tdeLashEnd', gh: 0.2 }, 'o'], [56, 'ready', 'sine'],
    ],
    vel: [[0, 0], [1, 120], [4, 40], [8, 110], [11, 30], [15, 90], [18, 0], [31, 0], [32, 460], [36, 160], [38, 0]],
    hits: [
      { f: 3, n: 3, seg: TDE_WHIP, pad: 20, dmg: 18, stun: 22, bstun: 9, kb: [60, 0], stop: 3, h: 'mid', fx: 'tdeWhipHit', sfx: 'tdeCrack' },
      { f: 10, n: 3, seg: TDE_WHIP, pad: 20, dmg: 18, stun: 22, bstun: 9, kb: [60, 0], stop: 3, h: 'mid', fx: 'tdeWhipHit', sfx: 'tdeCrack' },
      { f: 17, n: 3, seg: TDE_WHIP, pad: 20, dmg: 22, stun: 34, bstun: 10, kb: [20, 0], stop: 4, h: 'mid', fx: 'tdeWhipHit', sfx: 'tdeWhip' },
      { f: 33, n: 4, seg: TDE_WHIP, pad: 26, dmg: 64, stun: 36, bstun: 16, kb: [840, -360], akb: [840, -380], wb: true, stop: 10, h: 'mid', fx: 'tdeHuge', sfx: 'tdeSplashBig', big: 2, spill: 10 },
    ],
    ev: [[3, 'tdeWhipCrack'], [10, 'tdeWhipCrack'], [17, 'tdeWrap'], [33, 'tdeWhipSlam']],
    script(M, F, O, f) { tdeGrip(M, F, O, f, 17, 31, { joint: 'hF', dx: 62, k: 0.32, ground: true }); },
    cancel: ['X'], cw: [34, 50],
  },
});

// ---------- IA ----------
// quando secou, vai buscar: chama a Ressaca se o chão tem bastante, senão anda até a poça. Com poça atrás, empurra a Vaga; com o
// oponente na água, sobe o gêiser debaixo dele. Sem água, não adianta apertar o Jato
function tdeDeepestX(F) {
  let best = -1, bh = 0.5;
  for (let i = 0; i < TDE_CELLS; i++) if (F.tdeFloor[i] > bh) { bh = F.tdeFloor[i]; best = i; }
  return best >= 0 ? tdeCellX(best) : null;
}
function tdeAiHook(AI, M, F, O, dist) {
  if (F.tdeRound !== M.round) return undefined;
  const R = () => aiRand(AI), avail = tdeAvail(F), floor = tdeFloorSum(F);
  const free = aiFree(F);
  if (!free) return undefined;
  // supremo com o chão cheio rende mais: não espera a abertura perfeita
  if (F.meter >= 100 && floor >= 35 && dist < 340 && R() < 0.06) return IN.SUPER;
  // reservatório vazio: chama a Ressaca, ou anda até a água
  if (avail < TDE_JET_COST && floor > 20) {
    if (!(F.cd.SB > 0) && dist > 150 && R() < 0.08) return aiPress(AI, F, 'SB');
    const x = tdeDeepestX(F);
    if (x !== null && Math.abs(x - F.x) > 50 && dist > 170 && R() < 0.2) {
      const dir = x > F.x ? IN.RIGHT : IN.LEFT;
      AI.plan = [{ bits: dir, n: 14 }];
      return dir;
    }
  }
  // o oponente atolado em água rasa ou funda vem arrastado de graça
  if (!(F.cd.SB > 0) && tdeDepthAt(F, O.x) > 1 && dist > 260 && floor > 40 && R() < 0.03) return aiPress(AI, F, 'SB');
  // oponente sobre a poça: o gêiser nasce embaixo dele
  if (tdeVolumeAt(F, O.x, TDE_POOL_R) >= 8 && dist > 150 && R() < 0.07) return aiPress(AI, F, 'SD');
  // poça atrás e à volta: empurra a crista
  const c = tdeCell(F.x);
  let back = 0;
  for (let k = -TDE_VAGA_BACK; k <= TDE_VAGA_AHEAD; k++) { const i = c + F.face * k; if (i >= 0 && i < TDE_CELLS) back += F.tdeFloor[i]; }
  if (back >= 14 && dist > 170 && dist < 900 && R() < 0.06) return aiPress(AI, F, 'SF');
  // sobra água na mão: faz poça, de preferência onde o oponente está
  if (avail >= TDE_JET_COST * 2 && dist > 230 && R() < 0.03) return aiPress(AI, F, 'SN');
  return undefined;
}

AI_PLUS.tide = {
  plan: 'poke', range: 190, keep: 280,
  poke: ['L1', 'LF', 'LD', 'K', 'KD', 'KF', 'HF'], far: ['SN', 'SD', 'SN'], mid: ['SN', 'HF', 'SD', 'SF'], approach: ['HF', 'LF', 'KF'],
  antiAir: ['SU', 'HU', 'LU', 'KU'],
  combos: [['L1', 'L2', 'LC'], ['LF', 'LF2', 'LCF'], ['LD', 'LD2', 'LCD'], ['L1', 'L2', 'L3', 'SF'], ['L1', 'L2', 'SN'], ['L1', 'L2', 'SU'], ['K', 'K2', 'KC'], ['KF', 'KF2', 'KCF'], ['KD', 'KD2', 'KCD'], ['K', 'KU', 'J', 'JL', 'JK'], ['LB', 'SN'], ['HD'], ['HB'], ['L1', 'K', 'H'], ['L1', 'L2', 'HU', 'J', 'JS', 'JSD']],
  punish: [['L1', 'L2', 'LC'], ['L1', 'L2', 'L3', 'SF'], ['HF'], ['K', 'K2', 'KC'], ['L1', 'L2', 'HU', 'J', 'JL', 'JK', 'JH']],
  aiHook: tdeAiHook,
};
