// Cultivadora das Espadas Voadoras — golpes por direção, o combo fluido neutro e a IA. Leveza de quem anda sobre a brisa: desliza
// com a palma, o dedo-espada sobe pelo queixo, a manga varre a canela, recua numa nuvem. ↓ pesado (Chamado da Formação) chama de
// volta todas as espadas que estão fora, e a volta corta quem estiver no caminho; ← pesado (Giro do Grou) gira de costas e corta.
// O combo neutro é a Dança das Cinco Lâminas: ela rege, e cada espada da órbita corta de um lado; no fim as cinco convergem.
'use strict';

Object.assign(CHAR_DEFS.jian.poses, feiPoses({
  // passo da brisa: o pé da frente desliza, a palma entra por baixo
  feiBreezeW: { hip: [-12, -72], ln: 2, hd: 8, hF: [8, 12], hB: [-16, 34], fF: [34, 0], fB: [-50, 0], aux: 3, nk: 3 },
  feiBreeze: { hip: [22, -68], ln: 28, hd: -2, hF: [62, -8], hB: [-18, 30], fF: [68, 0], fB: [-46, 0], aux: 3, nk: 3, glow: 0.6 },
  // dedo que sobe: recolhe no quadril e o dedo-espada sobe pelo queixo
  feiFlickW: { hip: [-4, -60], ln: 24, hd: 4, hF: [18, 32], hB: [-20, 8], fF: [42, 0], fB: [-40, 0], aux: 1, nk: 1 },
  feiFlick: { hip: [10, -84], ln: 0, hd: -14, hF: [54, -34], hB: [-22, 6], fF: [44, 0], fB: [-36, 0], aux: 1, nk: 1, glow: 0.8 },
  feiFlickTop: { hip: [10, -88], ln: -8, hd: -18, hF: [34, -56], hB: [-24, 8], fF: [42, 0], fB: [-34, 0], aux: 1, nk: 1, glow: 0.4 },
  // manga rasteira: abaixa o corpo e a manga varre o joelho
  feiLowW: { hip: [-8, -56], ln: 26, hd: 4, hF: [4, 30], hB: [-26, 8], fF: [40, 0], fB: [-46, 0], aux: 0, nk: 1 },
  feiLow: { hip: [14, -46], ln: 36, hd: -8, hF: [64, 28], hB: [-34, 16], fF: [58, 0], fB: [-52, 0], aux: 0, nk: 1 },
  // recuo da nuvem: um toque e vai embora no vento
  feiEbbW: { hip: [-4, -84], ln: 0, hd: 4, hF: [22, -24], hB: [-16, 34], fF: [38, 0], fB: [-38, 0], aux: 1, nk: 3 },
  feiEbb: { hip: [-4, -80], ln: 16, hd: 0, hF: [62, -18], hB: [-16, 30], fF: [36, 0], fB: [-46, 0], aux: 1, nk: 3, glow: 0.6 },
  feiEbbHop: { hip: [-24, -88], ln: -14, hd: 6, hF: [38, 0], hB: [-16, 30], fF: [20, -14], fB: [-40, -10], aux: 1, nk: 3 },
  // chamado da formação: as duas mãos descem, a palma de qi varre rente e as espadas vêm
  feiCallW: { hip: [-2, -92], ln: -8, hd: -6, hF: [36, -50], hB: [-34, -46], fF: [30, 0], fB: [-34, 0], aux: 1, nk: 1, glow: 0.8 },
  feiCall: { hip: [10, -42], ln: 50, hd: 10, hF: [58, 44], hB: [-10, 40], fF: [42, 0], fB: [-46, 0], aux: 3, nk: 1, glow: 1 },
  feiCallPull: { hip: [2, -66], ln: 18, hd: 2, hF: [26, -6], hB: [-20, 10], fF: [40, 0], fB: [-46, 0], aux: 1, nk: 1, glow: 0.8 },
  // giro do grou: gira de costas e a lâmina desenha o arco
  feiSpinW: { hip: [-10, -78], ln: -6, hd: 4, hF: [-14, 8], hB: [18, 14], fF: [34, 0], fB: [-44, 0], aux: 2, pl: 88, pa: 160, nk: 1 },
  feiSpinBack: { hip: [2, -78], ln: 8, hd: -2, hF: [-56, -10], hB: [14, 18], fF: [42, 0], fB: [-40, 0], aux: 2, pl: 90, pa: 190, nk: 1 },
  feiSpin: { hip: [14, -72], ln: 16, hd: -4, hF: [62, -24], hB: [-16, 16], fF: [54, 0], fB: [-44, 0], aux: 2, pl: 94, pa: -26, nk: 1, glow: 1 },
  // chutes
  feiChamber: { hip: [-4, -88], ln: -6, hd: 0, hF: [26, 4], hB: [-30, -4], fF: [30, -50], fB: [-10, 0], aux: 1 },
  feiCrane: { hip: [-6, -86], ln: -6, hd: 0, hF: [24, -10], hB: [-30, -8], fF: [26, -44], fB: [-14, 0], aux: 1 },
  feiSide: { hip: [10, -88], ln: -34, hd: 14, hF: [-4, 16], hB: [-38, 0], fF: [104, -70], fB: [-16, -6], aux: 1 },
  feiRiseKickW: { hip: [-2, -68], ln: 14, hd: 0, hF: [28, 18], hB: [-14, 22], fF: [36, 0], fB: [-36, 0], aux: 1 },
  feiChin: { hip: [6, -92], ln: -26, hd: -12, hF: [10, 12], hB: [-30, 2], fF: [88, -86], fB: [-10, -10], aux: 1 },
  feiChinTop: { hip: [6, -92], ln: -26, hd: -12, hF: [10, 12], hB: [-30, 2], fF: [40, -158], fB: [-10, -10], aux: 1 },
  feiMule: { hip: [6, -86], ln: 26, hd: 10, hF: [18, 22], hB: [-6, 26], fF: [24, 0], fB: [-100, -82], aux: 1 },
  // ---- dança das cinco lâminas: ela rege, as espadas cortam de cinco lados ----
  feiBatonA: { hip: [6, -82], ln: 6, hd: -8, hF: [52, -48], hB: [-18, 32], fF: [42, 0], fB: [-36, 0], aux: 1, nk: 3, glow: 0.9 },
  feiBatonB: { hip: [8, -78], ln: 14, hd: 2, hF: [58, 6], hB: [-18, 30], fF: [44, 0], fB: [-36, 0], aux: 1, nk: 3, glow: 0.9 },
  feiBatonC: { hip: [4, -84], ln: -2, hd: -12, hF: [26, -62], hB: [-18, 32], fF: [40, 0], fB: [-38, 0], aux: 1, nk: 3, glow: 1 },
  feiBatonD: { hip: [10, -76], ln: 16, hd: 6, hF: [56, 24], hB: [-18, 30], fF: [46, 0], fB: [-36, 0], aux: 1, nk: 3, glow: 1 },
  feiBatonE: { hip: [2, -84], ln: -4, hd: -6, hF: [44, -30], hB: [-46, -26], fF: [40, 0], fB: [-38, 0], aux: 1, nk: 1, glow: 1 },
  feiConvergeW: { hip: [-10, -84], ln: -12, hd: -4, hF: [14, -28], hB: [8, -20], fF: [32, 0], fB: [-46, 0], aux: 1, nk: 1, glow: 1 },
  feiConverge: { hip: [24, -74], ln: 22, hd: -6, hF: [66, -18], hB: [56, -8], fF: [66, 0], fB: [-50, 0], aux: 1, nk: 1, glow: 1 },
}));

Object.assign(MOVES.jian, {
  LF: {
    name: 'Passo da Brisa', s: 6, a: 3, r: 13,
    anim: [[0, 'ready'], [3, 'feiBreezeW', 'o'], [6, { p: 'feiBreeze', gh: 0.7 }, 'snap'], [9, { p: 'feiBreeze', gh: 0.3 }], [15, { p: 'feiBreeze', hip: [12, -72], hF: [50, 4], gh: 0 }, 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 560], [8, 210], [11, 0]],
    hits: [{ f: 6, n: 3, seg: FEI_PALM, pad: 17, dmg: 34, stun: 19, bstun: 11, kb: [230, 0], stop: 4, h: 'mid', fx: 'feiQiHit', sfx: 'feiTap' }],
    ev: [[3, 'feiBreezeFx']],
  },
  LU: {
    name: 'Dedo que Sobe', s: 6, a: 4, r: 14,
    anim: [[0, 'ready'], [3, 'feiFlickW', 'o'], [6, { p: 'feiFlick', gh: 0.7 }, 'snap'], [9, { p: 'feiFlickTop', gh: 0.6 }], [14, { p: 'feiFlickTop', gh: 0 }], [24, 'ready', 'sine']],
    vel: [[0, 0], [3, 170], [7, 0]],
    hits: [{ f: 6, n: 4, seg: FEI_PALM, pad: 20, dmg: 34, stun: 22, bstun: 11, kb: [60, -560], akb: [60, -640], stop: 4, h: 'high', fx: 'feiQiHit', sfx: 'feiTap' }],
    ev: [[6, 'feiFingerFx']],
  },
  LD: {
    name: 'Manga Rasteira', s: 6, a: 3, r: 13,
    anim: [[0, 'ready'], [3, 'feiLowW', 'o'], [6, { p: 'feiLow', gh: 0.7 }, 'snap'], [9, 'feiLow'], [15, 'feiLowW', 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 200], [7, 0]],
    hits: [{ f: 6, n: 3, seg: FEI_PALM, pad: 19, dmg: 32, stun: 18, bstun: 11, kb: [170, 0], stop: 4, h: 'low', fx: 'feiSleeveHit', sfx: 'feiSleeve' }],
    ev: [[6, 'feiSweepFx']],
  },
  LB: {
    name: 'Recuo da Nuvem', s: 5, a: 4, r: 15,
    anim: [[0, 'ready'], [2, 'feiEbbW', 'o'], [5, { p: 'feiEbb', gh: 0.8 }, 'snap'], [9, { p: 'feiEbb', gh: 0.3 }], [14, { p: 'feiEbbHop', gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 340], [5, 120], [6, -80], [9, -420], [14, -120], [17, 0]],
    hits: [{ f: 5, n: 4, seg: FEI_PALM, pad: 20, dmg: 30, stun: 18, bstun: 12, kb: [280, 0], stop: 4, h: 'high', fx: 'feiQiHit', sfx: 'feiTap' }],
    ev: [[5, 'feiFingerFx'], [9, 'feiBreezeFx']],
  },
  // chama de volta todas as espadas que estão fora (a volta corta quem estiver no caminho); a palma de qi varre rente
  HD: {
    name: 'Chamado da Formação', s: 13, a: 5, r: 20,
    desc: 'Chama de volta todas as espadas que estão fora, de onde estiverem. A volta atravessa e puxa quem estiver no caminho; a palma varre rente.',
    anim: [[0, 'ready'], [6, { p: 'feiCallW', gh: 0.2 }, 'o'], [10, { p: 'feiCallW', hip: [-4, -96], glow: 1 }], [13, { p: 'feiCall', gh: 1 }, 'snap'], [18, { p: 'feiCall', gh: 0.3 }], [26, 'feiCallPull', 'o'], [38, 'ready', 'sine']],
    hits: [{ f: 13, n: 5, box: [0, -96, 156, 96], dmg: 46, stun: 24, bstun: 14, kb: [240, 0], stop: 7, h: 'low', fx: 'feiQiHitBig', sfx: 'feiCallHit', big: 1, g: 22, chip: 3 }],
    ev: [[6, 'feiCallFx'], [13, 'feiCallSlam']],
    script(M, F, O, f) { if (f === 10) feiRecallAll(M, F, O, 'call'); },
  },
  HB: {
    name: 'Giro do Grou', s: 15, a: 5, r: 18,
    anim: [
      [0, 'ready'], [6, { p: 'feiSpinW', turn: 0, gh: 0.2 }, 'o'], [10, { p: 'feiSpinBack', turn: 0.6, gh: 0.4 }, 'i2'], [13, { p: 'feiSpin', turn: 1.3, gh: 0.8 }],
      [15, { p: 'feiSpin', turn: 2, gh: 1 }, 'o'], [20, { p: 'feiSpin', turn: 2, gh: 0.4 }], [38, { p: 'ready', turn: 2 }, 'sine'],
    ],
    vel: [[0, 0], [8, 160], [17, 80], [21, 0]],
    hits: [{ f: 15, n: 5, seg: FEI_BLADE, pad: 22, dmg: 84, stun: 26, bstun: 16, kb: [740, -260], wb: true, stop: 9, h: 'mid', fx: 'feiCutBig', sfx: 'feiSlashBig', big: 1, chip: 3 }],
    ev: [[6, 'feiSummon'], [10, 'feiArcSpin']],
  },
  KF: {
    name: 'Chute da Andorinha', s: 7, a: 6, r: 17,
    anim: [[0, 'ready'], [3, 'feiCrane', 'o'], [7, { p: 'feiSide', gh: 0.8 }, 'snap'], [13, { p: 'feiSide', gh: 0.3 }], [21, { p: 'feiCrane', gh: 0 }, 'o'], [30, 'ready', 'sine']],
    vel: [[0, 0], [3, 100], [6, 380], [12, 160], [16, 0]],
    hits: [{ f: 7, n: 6, seg: FEI_LEG_HIP, pad: 20, dmg: 56, stun: 24, bstun: 14, kb: [560, 0], stop: 6, h: 'mid', fx: 'feiKickHit', sfx: 'feiKick', big: 1 }],
    ev: [[7, 'feiFootArc']],
  },
  KU: {
    name: 'Chute da Lua', s: 8, a: 5, r: 22, landEnds: true, landLag: 8,
    anim: [[0, 'ready'], [4, 'feiRiseKickW', 'o'], [8, { p: 'feiChin', gh: 0.8 }, 'snap'], [12, { p: 'feiChinTop', gh: 0.4 }], [20, { p: 'feiFall', gh: 0 }, 'o'], [35, 'ready', 'sine']],
    vel: [[0, 0], [3, 240], [8, 60]],
    impulse: [[8, -740, 60]],
    hits: [{ f: 8, n: 5, seg: FEI_LEG, pad: 22, dmg: 54, stun: 30, kb: [70, -1120], akb: [70, -1060], stop: 6, h: 'mid', fx: 'feiKickHit', sfx: 'feiKick', big: 1 }],
    ev: [[8, 'feiMoonKickFx']],
    jc: true, cw: [8, 26],
  },
  KB: {
    name: 'Coice do Grou', s: 9, a: 5, r: 19,
    anim: [[0, 'ready'], [5, { p: 'feiChamber', turn: 0.5 }, 'i2'], [9, { p: 'feiMule', turn: 1, gh: 0.7 }, 'snap'], [14, { p: 'feiMule', turn: 1.15, gh: 0.3 }], [21, { p: 'ready', turn: 2, gh: 0 }, 'o'], [33, { p: 'ready', turn: 2 }, 'sine']],
    hits: [{ f: 9, n: 5, seg: FEI_HEEL, pad: 20, dmg: 56, stun: 24, bstun: 15, kb: [560, 0], stop: 6, h: 'high', fx: 'feiKickHit', sfx: 'feiKick', big: 1 }],
    ev: [[9, 'feiFootArc']],
  },
  // Dança das Cinco Lâminas: ela rege com o dedo-espada; cada gesto manda uma espada cortar de um lado (cima, frente, alto,
  // baixo, trás) e a roda prende o oponente no lugar; no fim as cinco convergem nele de uma vez
  LC: {
    name: 'Dança das Cinco Lâminas', s: 3, a: 32, r: 22, multi: true,
    anim: [
      [0, 'feiSleeve'], [1, { p: 'feiBatonA', gh: 0.2 }, 'o'], [3, { p: 'feiBatonA', gh: 0.6 }, 'snap'], [8, { p: 'feiBatonB', gh: 0.6 }, 'snap'],
      [13, { p: 'feiBatonC', gh: 0.6 }, 'snap'], [18, { p: 'feiBatonD', gh: 0.6 }, 'snap'], [23, { p: 'feiBatonE', gh: 0.6 }, 'snap'],
      [29, { p: 'feiConvergeW', gh: 0.3 }, 'o'], [32, { p: 'feiConvergeW', hip: [-12, -86] }], [34, { p: 'feiConverge', gh: 1 }, 'snap'], [40, 'feiConverge'], [47, { p: 'feiCastRest', gh: 0.2 }, 'o'], [57, 'ready', 'sine'],
    ],
    vel: [[0, 0], [1, 120], [4, 30], [8, 0], [32, 0], [33, 420], [37, 120], [39, 0]],
    hits: [
      { f: 3, n: 3, box: [30, -210, 170, 210], dmg: 16, stun: 22, bstun: 9, kb: [40, 0], stop: 3, h: 'mid', fx: 'feiDanceHit', sfx: 'feiSlash' },
      { f: 8, n: 3, box: [30, -210, 170, 210], dmg: 16, stun: 22, bstun: 9, kb: [30, 0], stop: 3, h: 'mid', fx: 'feiDanceHit', sfx: 'feiSlash' },
      { f: 13, n: 3, box: [30, -210, 170, 210], dmg: 18, stun: 24, bstun: 9, kb: [30, 0], stop: 3, h: 'mid', fx: 'feiDanceHit', sfx: 'feiSlash' },
      { f: 18, n: 3, box: [30, -210, 170, 210], dmg: 18, stun: 24, bstun: 9, kb: [20, 0], stop: 3, h: 'mid', fx: 'feiDanceHit', sfx: 'feiSlash' },
      { f: 23, n: 3, box: [30, -210, 170, 210], dmg: 18, stun: 30, bstun: 10, kb: [10, 0], stop: 4, h: 'mid', fx: 'feiDanceHit', sfx: 'feiSlash' },
      { f: 34, n: 4, box: [20, -220, 200, 220], dmg: 46, stun: 36, bstun: 16, kb: [860, -360], akb: [860, -380], wb: true, stop: 10, h: 'mid', fx: 'feiConvergeHit', sfx: 'feiSlashBig', big: 2 },
    ],
    ev: [[3, 'feiDance0'], [8, 'feiDance1'], [13, 'feiDance2'], [18, 'feiDance3'], [23, 'feiDance4'], [29, 'feiGatherFx'], [34, 'feiConvergeFx']],
    script(M, F, O, f) { feiGrip(M, F, O, f, 3, 32, { joint: 'hF', dx: 64, k: 0.3, ground: true }); },
    cancel: ['X'], cw: [35, 52],
  },
});

// ---------- IA ----------
// zona com as espadas: manda reta, em leque ou em linha de longe; sem espadas, chama de volta (de preferência com o oponente no
// caminho da volta); rebate projétil com o Círculo; guarda o supremo para quando as cinco estão em órbita
function feiOppOnPath(F, O) {
  for (const s of F.feiSw) {
    if (s.st !== 'stuck') continue;
    const dO = O.x - F.x, dS = s.x - F.x;
    if (sgn(dO) === sgn(dS) && Math.abs(dS) > Math.abs(dO) + 40 && O.y > -160) return true;
  }
  return false;
}
function feiAiHook(AI, M, F, O, dist) {
  if (F.feiRound !== M.round || !aiFree(F)) return undefined;
  const R = () => aiRand(AI), n = feiAvail(F), out = FEI_N - n;
  // supremo com as cinco em órbita
  if (F.meter >= 100 && n >= 4 && dist < 380 && R() < 0.06) return IN.SUPER;
  // projétil vindo: fecha o Círculo
  if (n >= 2 && !(F.cd.SB > 0)) {
    const threat = M.projectiles.some(P => !P.dead && P.owner !== F.slot && !PROJ[P.type].solid && Math.abs(P.x - F.x) < 300 && (P.vx === 0 || sgn(F.x - P.x) === sgn(P.vx)));
    if (threat && R() < 0.35) return aiPress(AI, F, 'SB');
  }
  // o oponente está entre ela e uma espada cravada: a volta corta pelas costas
  if (out > 0 && feiOppOnPath(F, O) && R() < 0.06) return aiPress(AI, F, 'HD');
  // sem espadas: chama de volta (longe, sem pressa; perto, a palma também bate)
  if (n === 0 && R() < (dist > 160 ? 0.2 : 0.06)) return aiPress(AI, F, 'HD');
  if (n <= 1 && out >= 3 && dist > 240 && R() < 0.05) return aiPress(AI, F, 'HD');
  // zona: de longe manda espadas; oponente no chão leva a linha rasteira
  if (n >= 1 && dist > 280 && dist < 900) {
    const r = R();
    if (r < 0.022) return aiPress(AI, F, 'SN');
    if (r < 0.04 && n >= 3) return aiPress(AI, F, 'SF');
    if (r < 0.052 && O.y > -10) return aiPress(AI, F, 'SD');
  }
  // sem espadas e colada: sai de perto
  if (n === 0 && dist < 150 && R() < 0.05) {
    const back = F.face > 0 ? IN.LEFT : IN.RIGHT;
    AI.plan = [{ bits: back, n: 2 }, { bits: 0, n: 2 }, { bits: back, n: 2 }];
    return back;
  }
  return undefined;
}

AI_PLUS.jian = {
  plan: 'poke', range: 190, keep: 300,
  poke: ['L1', 'LF', 'LD', 'K', 'KD', 'KF', 'HF'], far: ['SN', 'SF', 'SN'], mid: ['SN', 'HF', 'SF', 'SD'], approach: ['HF', 'LF', 'KF'],
  antiAir: ['SU', 'HU', 'LU', 'KU'],
  combos: [['L1', 'L2', 'LC'], ['LF', 'LF2', 'LCF'], ['LD', 'LD2', 'LCD'], ['L1', 'L2', 'L3', 'SF'], ['L1', 'L2', 'SN'], ['L1', 'L2', 'SU'], ['K', 'K2', 'KC'], ['KF', 'KF2', 'KCF'], ['KD', 'KD2', 'KCD'], ['K', 'KU', 'J', 'JL', 'JK'], ['LB', 'SN'], ['HD'], ['HB'], ['L1', 'K', 'H'], ['L1', 'L2', 'HU', 'J', 'JS', 'JSD']],
  punish: [['L1', 'L2', 'LC'], ['L1', 'L2', 'L3', 'SF'], ['HF'], ['K', 'K2', 'KC'], ['L1', 'L2', 'HU', 'J', 'JL', 'JK', 'JH']],
  aiHook: feiAiHook,
};
