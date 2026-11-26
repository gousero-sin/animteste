// Mestre do Traço — golpes por direção, o combo fluido neutro e a IA. Cada direção tem o traço dela:
// → 一 (o corpo corre com o pincel parado: a ponta risca reto), ↑ 丨 (a mão sobe de baixo para cima), ← e ↓ pesado 丿 (de cima para a
// frente e para baixo), ↓ leve 丶 (crava um ponto no chão). Chutes não pintam: sandália de velho, a barra da túnica levantada.
// O combo fluido neutro é Três Pontos e um Risco: três pingos à frente do oponente e a linha que atravessa os três.
'use strict';

Object.assign(CHAR_DEFS.ink.poses, trcPoses({
  // 一 risco curto: o braço estica e o corpo vai junto, o pincel reto
  trcLineW: { hip: [-8, -76], ln: 4, hd: 6, hF: [-14, -8], hB: [-16, 24], fF: [32, 0], fB: [-44, 0], sa: 3, sg: 130 },
  trcLine: { hip: [20, -70], ln: 24, hd: -2, hF: [50, -14], hB: [-20, 26], fF: [64, 0], fB: [-44, 0], sa: -3, sg: 130, glow: 0.4 },
  trcLineEnd: { hip: [14, -72], ln: 18, hd: 2, hF: [46, -4], hB: [-16, 28], fF: [56, 0], fB: [-44, 0], sa: 8, sg: 130 },
  // 丨 traço que sobe, curto: a mão vem de baixo com o pincel de pé
  trcLiftW: { hip: [0, -58], ln: 24, hd: 6, hF: [48, 28], hB: [-8, 26], fF: [42, 0], fB: [-40, 0], sa: -84, sg: 196 },
  trcLift: { hip: [12, -84], ln: 4, hd: -14, hF: [52, -30], hB: [-12, 16], fF: [46, 0], fB: [-34, 0], sa: -84, sg: 170, glow: 0.4 },
  trcLiftTop: { hip: [12, -88], ln: -4, hd: -16, hF: [40, -60], hB: [-10, 16], fF: [42, 0], fB: [-32, 0], sa: -86, sg: 150 },
  // 丶 o ponto: crava as cerdas no chão à frente
  trcPokeW: { hip: [-6, -66], ln: 16, hd: 6, hF: [22, -22], hB: [-12, 28], fF: [38, 0], fB: [-44, 0], sa: 78, sg: 140 },
  trcPoke: { hip: [16, -54], ln: 36, hd: 2, hF: [54, 26], hB: [-12, 34], fF: [60, 0], fB: [-50, 0], sa: 58, sg: 140, glow: 0.4 },
  // 丿 diagonal curta: do alto da frente para baixo; só depois o salto para trás
  trcDiagW: { hip: [-2, -80], ln: 2, hd: -2, hF: [34, -54], hB: [-8, 22], fF: [36, 0], fB: [-38, 0], sa: -56, sg: 130 },
  trcDiag: { hip: [12, -70], ln: 22, hd: 0, hF: [52, -2], hB: [-14, 28], fF: [46, 0], fB: [-44, 0], sa: 28, sg: 130, glow: 0.4 },
  trcDiagHop: { hip: [-24, -84], ln: -14, hd: 6, hF: [36, 4], hB: [-14, 22], fF: [18, -14], fB: [-40, -10], sa: 12, sg: 130 },
  // 丿 queda de bambu: de trás da cabeça até o chão à frente, derruba
  trcFellW: { hip: [-14, -86], ln: -18, hd: -4, hF: [-20, -56], hB: [-30, -42], fF: [32, 0], fB: [-46, 0], sa: -134, sg: 66, sb: 24, sbw: 1, nk: 2, glow: 0.4 },
  trcFell: { hip: [26, -48], ln: 40, hd: 8, hF: [54, 28], hB: [36, 36], fF: [70, 0], fB: [-54, 0], sa: 26, sg: 66, sb: 24, sbw: 1, nk: 2, glow: 1 },
  trcFellEnd: { hip: [24, -46], ln: 44, hd: 12, hF: [48, 34], hB: [30, 40], fF: [68, 0], fB: [-54, 0], sa: 36, sg: 66, sb: 24, sbw: 1, nk: 2 },
  // 丿 volta inteira: gira, as mangas abrem, o pincel desce de costas para a frente
  trcSpinW: { hip: [-10, -80], ln: -6, hd: 4, hF: [-4, -30], hB: [14, 18], fF: [34, 0], fB: [-44, 0], sa: -60, sg: 70 },
  trcSpinBack: { hip: [2, -80], ln: 6, hd: -2, hF: [-46, -30], hB: [10, 22], fF: [42, 0], fB: [-40, 0], sa: -144, sg: 70 },
  trcSpin: { hip: [18, -68], ln: 22, hd: -4, hF: [52, 0], hB: [-14, 24], fF: [58, 0], fB: [-46, 0], sa: 22, sg: 70, glow: 1 },
  // chutes
  trcChamber: { hip: [-4, -88], ln: -6, hd: 0, hF: [28, 2], hB: [-12, 24], fF: [30, -50], fB: [-10, 0], sa: -74, sg: 118 },
  trcCrane: { hip: [-6, -84], ln: -6, hd: 0, hF: [28, 10], hB: [-14, 24], fF: [26, -44], fB: [-14, 0], sa: -70, sg: 118 },
  trcSide: { hip: [10, -88], ln: -34, hd: 14, hF: [4, 14], hB: [-24, 14], fF: [102, -72], fB: [-16, -6], sa: -112, sg: 118 },
  trcHeelW: { hip: [-2, -70], ln: 14, hd: 0, hF: [32, 12], hB: [-6, 30], fF: [36, 0], fB: [-36, 0], sa: -60, sg: 118 },
  trcChin: { hip: [6, -92], ln: -26, hd: -12, hF: [22, 8], hB: [-16, 18], fF: [88, -86], fB: [-10, -10], sa: -100, sg: 118 },
  trcChinTop: { hip: [6, -92], ln: -26, hd: -12, hF: [22, 8], hB: [-16, 18], fF: [40, -158], fB: [-10, -10], sa: -100, sg: 118 },
  trcMule: { hip: [6, -86], ln: 26, hd: 10, hF: [24, 16], hB: [-8, 30], fF: [24, 0], fB: [-100, -82], sa: -40, sg: 118 },
  // ---- três pontos e um risco ----
  trcPtA: { hip: [10, -78], ln: 14, hd: -2, hF: [56, -26], hB: [-14, 22], fF: [48, 0], fB: [-36, 0], sa: -14, sg: 124, glow: 0.5 },
  trcPtB: { hip: [12, -74], ln: 18, hd: 0, hF: [56, -10], hB: [-14, 24], fF: [50, 0], fB: [-36, 0], sa: 6, sg: 124, glow: 0.5 },
  trcPtC: { hip: [14, -68], ln: 22, hd: 2, hF: [54, 4], hB: [-14, 26], fF: [52, 0], fB: [-38, 0], sa: 24, sg: 124, glow: 0.7 },
  trcPtBack: { hip: [-18, -70], ln: -10, hd: 6, hF: [-20, -10], hB: [-30, 2], fF: [36, 0], fB: [-54, 0], sa: -2, sg: 66, sb: 22, sbw: 1, nk: 2, glow: 0.8 },
  trcPtGo: { hip: [30, -66], ln: 30, hd: -8, hF: [52, -14], hB: [34, -2], fF: [84, 0], fB: [-56, 0], sa: -3, sg: 66, sb: 22, sbw: 1, nk: 2, glow: 1 },
}));

Object.assign(MOVES.ink, {
  LF: {
    name: 'Risco Curto', s: 6, a: 4, r: 13,
    anim: [[0, 'ready'], [3, 'trcLineW', 'o'], [6, { p: 'trcLine', gh: 0.7 }, 'snap'], [10, { p: 'trcLine', gh: 0.3 }], [15, { p: 'trcLineEnd', gh: 0 }, 'o'], [23, 'ready', 'sine']],
    vel: [[0, 0], [3, 620], [8, 260], [11, 0]],
    trcW: [3, 10],
    hits: [{ f: 6, n: 4, seg: TRC_TIP, pad: 16, dmg: 38, stun: 19, bstun: 11, kb: [230, 0], stop: 4, h: 'mid', fx: 'trcWet', sfx: 'trcWet', stain: 70 }],
  },
  LU: {
    name: 'Risco que Sobe', s: 6, a: 5, r: 14,
    anim: [[0, 'ready'], [3, 'trcLiftW', 'o'], [6, { p: 'trcLift', gh: 0.7 }, 'snap'], [9, { p: 'trcLiftTop', gh: 0.6 }], [15, { p: 'trcLiftTop', gh: 0 }], [25, 'ready', 'sine']],
    vel: [[0, 0], [3, 280], [7, 0]],
    trcW: [3, 13],
    hits: [{ f: 6, n: 5, seg: TRC_TIP, pad: 20, dmg: 38, stun: 22, bstun: 11, kb: [60, -560], akb: [60, -640], stop: 4, h: 'mid', fx: 'trcWet', sfx: 'trcWet', stain: 70 }],
  },
  LD: {
    name: 'Ponto no Chão', s: 6, a: 3, r: 13,
    anim: [[0, 'ready'], [3, 'trcPokeW', 'o'], [6, { p: 'trcPoke', gh: 0.7 }, 'snap'], [9, 'trcPoke'], [15, 'trcPokeW', 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 220], [7, 0]],
    trcW: [5, 10],
    hits: [{ f: 6, n: 3, seg: TRC_TIP, pad: 18, dmg: 36, stun: 18, bstun: 11, kb: [170, 0], stop: 4, h: 'low', fx: 'trcWet', sfx: 'trcWet', stain: 80 }],
    ev: [[6, 'trcDotFloor']],
  },
  // ← o golpe sai primeiro; o salto para trás, só depois
  LB: {
    name: 'Diagonal de Recuo', s: 5, a: 4, r: 15,
    anim: [[0, 'ready'], [2, 'trcDiagW', 'o'], [5, { p: 'trcDiag', gh: 0.8 }, 'snap'], [9, { p: 'trcDiag', gh: 0.3 }], [14, { p: 'trcDiagHop', gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 340], [5, 120], [6, -80], [9, -420], [14, -120], [17, 0]],
    trcW: [2, 9],
    hits: [{ f: 5, n: 4, seg: TRC_TIP, pad: 20, dmg: 34, stun: 18, bstun: 12, kb: [280, 0], stop: 4, h: 'high', fx: 'trcWet', sfx: 'trcWet', stain: 60 }],
  },
  // 丿 queda de bambu: alcance longo, baixo, derruba
  HD: {
    name: 'Queda de Bambu', s: 14, a: 5, r: 22,
    anim: [[0, 'ready'], [7, { p: 'trcFellW', gh: 0.2 }, 'o'], [12, { p: 'trcFellW', hip: [-16, -90], glow: 1 }], [14, { p: 'trcFell', gh: 1 }, 'snap'], [19, { p: 'trcFell', gh: 0.3 }], [28, 'trcFellEnd', 'o'], [41, 'ready', 'sine']],
    vel: [[0, 0], [10, 0], [13, 360], [18, 0]],
    trcW: [11, 22],
    hits: [{ f: 14, n: 5, seg: TRC_TIP, pad: 22, dmg: 86, stun: 24, bstun: 14, kb: [260, -300], kd: true, stop: 8, h: 'low', fx: 'trcWetBig', sfx: 'trcWetBig', big: 1, g: 30, chip: 4, stain: 130 }],
    ev: [[7, 'trcWind'], [14, 'trcSlap']],
  },
  // 丿 volta inteira: joga na parede
  HB: {
    name: 'Volta do Mestre', s: 15, a: 5, r: 18,
    anim: [
      [0, 'ready'], [6, { p: 'trcSpinW', turn: 0, gh: 0.2 }, 'o'], [10, { p: 'trcSpinBack', turn: 0.6, gh: 0.4 }, 'i2'], [13, { p: 'trcSpinBack', turn: 1.3, sa: -60, gh: 0.8 }],
      [15, { p: 'trcSpin', turn: 2, gh: 1 }, 'o'], [20, { p: 'trcSpin', turn: 2, gh: 0.4 }], [38, { p: 'ready', turn: 2 }, 'sine'],
    ],
    vel: [[0, 0], [8, 160], [17, 80], [21, 0]],
    trcW: [13, 21],
    hits: [{ f: 15, n: 5, seg: TRC_TIP, pad: 24, dmg: 90, stun: 26, bstun: 16, kb: [740, -260], wb: true, stop: 9, h: 'mid', fx: 'trcWetBig', sfx: 'trcWetBig', big: 1, chip: 3, stain: 130 }],
    ev: [[10, 'trcSleeves'], [15, 'trcSlap']],
  },
  KF: {
    name: 'Sola de Palha', s: 7, a: 6, r: 17,
    anim: [[0, 'ready'], [3, 'trcCrane', 'o'], [7, { p: 'trcSide', gh: 0.8 }, 'snap'], [13, { p: 'trcSide', gh: 0.3 }], [21, { p: 'trcCrane', gh: 0 }, 'o'], [30, 'ready', 'sine']],
    vel: [[0, 0], [3, 100], [6, 380], [12, 160], [16, 0]],
    hits: [{ f: 7, n: 6, seg: TRC_LEG_HIP, pad: 20, dmg: 58, stun: 24, bstun: 14, kb: [560, 0], stop: 6, h: 'mid', fx: 'trcKick', sfx: 'trcKick', big: 1 }],
    ev: [[7, 'trcHem']],
  },
  KU: {
    name: 'Calcanhar no Queixo', s: 8, a: 5, r: 22, landEnds: true, landLag: 8,
    anim: [[0, 'ready'], [4, 'trcHeelW', 'o'], [8, { p: 'trcChin', gh: 0.8 }, 'snap'], [12, { p: 'trcChinTop', gh: 0.4 }], [20, { p: 'trcFall', gh: 0 }, 'o'], [35, 'trcFall']],
    vel: [[0, 0], [3, 240], [8, 60]],
    impulse: [[8, -740, 60]],
    hits: [{ f: 8, n: 5, seg: TRC_LEG, pad: 22, dmg: 54, stun: 30, kb: [70, -1120], akb: [70, -1060], stop: 6, h: 'mid', fx: 'trcKick', sfx: 'trcKick', big: 1 }],
    ev: [[8, 'trcHem']],
    jc: true, cw: [8, 26],
  },
  KB: {
    name: 'Coice de Mula Velha', s: 9, a: 5, r: 19,
    anim: [[0, 'ready'], [5, { p: 'trcChamber', turn: 0.5 }, 'i2'], [9, { p: 'trcMule', turn: 1, gh: 0.7 }, 'snap'], [14, { p: 'trcMule', turn: 1.15, gh: 0.3 }], [21, { p: 'ready', turn: 2, gh: 0 }, 'o'], [33, { p: 'ready', turn: 2 }, 'sine']],
    hits: [{ f: 9, n: 5, seg: TRC_HEEL, pad: 20, dmg: 58, stun: 24, bstun: 15, kb: [560, 0], stop: 6, h: 'high', fx: 'trcKick', sfx: 'trcKick', big: 1 }],
    ev: [[9, 'trcHem']],
  },
  // três pingos à frente, uma pausa de quem escolhe onde pôr a linha, e o corpo corre atravessando os três
  LC: {
    name: 'Três Pontos e um Risco', s: 3, a: 33, r: 22, multi: true,
    anim: [
      [0, 'trcJab2'], [1, { p: 'trcPtA', sa: -40 }, 'o'], [3, { p: 'trcPtA', gh: 0.7 }, 'snap'], [8, { p: 'trcPtA', hF: [46, -36] }, 'o'],
      [10, { p: 'trcPtB', gh: 0.7 }, 'snap'], [15, { p: 'trcPtB', hF: [46, -20] }, 'o'], [17, { p: 'trcPtC', gh: 0.7 }, 'snap'], [24, { p: 'trcPtC', hip: [10, -70] }],
      [29, { p: 'trcPtBack', gh: 0.3 }, 'o'], [32, { p: 'trcPtBack', hip: [-22, -68] }], [34, { p: 'trcPtGo', gh: 1 }, 'snap'], [40, 'trcPtGo'], [47, { p: 'trcSweepEnd', gh: 0.2 }, 'o'], [58, 'ready', 'sine'],
    ],
    vel: [[0, 0], [1, 120], [4, 40], [8, 110], [11, 30], [15, 90], [18, 0], [31, 0], [33, 900], [38, 300], [40, 0]],
    hits: [
      { f: 3, n: 3, seg: TRC_TIP, pad: 22, dmg: 18, stun: 22, bstun: 9, kb: [50, 0], stop: 3, h: 'mid', fx: 'trcWet', sfx: 'trcDab', stain: 60 },
      { f: 10, n: 3, seg: TRC_TIP, pad: 22, dmg: 18, stun: 22, bstun: 9, kb: [50, 0], stop: 3, h: 'mid', fx: 'trcWet', sfx: 'trcDab' },
      { f: 17, n: 3, seg: TRC_TIP, pad: 22, dmg: 22, stun: 36, bstun: 10, kb: [20, 0], stop: 4, h: 'mid', fx: 'trcWet', sfx: 'trcDab' },
      { f: 34, n: 4, seg: TRC_TIP, pad: 24, dmg: 66, stun: 36, bstun: 16, kb: [860, -340], akb: [860, -360], wb: true, stop: 10, h: 'mid', fx: 'trcHuge', sfx: 'trcWetHuge', big: 2, stain: 170 },
    ],
    ev: [[29, 'trcWind'], [34, 'trcDrag']],
    script(M, F, O, f) {
      trcGrip(M, F, O, f, 17, 28, { joint: 'tip', dx: 34, k: 0.3, ground: true });
      if (f === 3 || f === 10 || f === 17) F.trcLc = (f === 3 ? [] : F.trcLc).concat([trcJointWorld(F, f, 'tip')]);
      if (f === 34) F.trcTraceA = trcJointWorld(F, 32, 'tip');
      if (f === 38) trcFinPiece(M, F, 'LC', F.trcLc.concat([F.trcTraceA, trcJointWorld(F, f, 'tip')]), 'dotsline');
    },
    cancel: ['X'], cw: [36, 52],
  },
});

// a peça do combo fluido: vira terreno e, nos de leve, escreve o traço na fila
function trcFinPiece(M, F, id, pts, shape, o = {}) {
  const lim = ARENA.half + 30;
  const clean = pts.filter(Boolean).map(p => [clamp(p[0], -lim, lim), Math.min(-3, p[1])]);
  const St = trcPiece(M, F, shape, clean, o);
  trcSpend(F, o.cost !== undefined ? o.cost : 8);
  if (TRC_FIN_KIND[id] !== undefined) trcWrite(M, F, TRC_FIN_KIND[id]);
  return St;
}

// ---------- IA ----------
// o que apertar para cada tipo de traço
const TRC_AI_KIND = [['LF', 'LF', 'HF'], ['LU', 'LU', 'H'], ['LB', 'LB', 'HD'], ['LD', 'LD', 'L3']];
const TRC_AI_HOLD = 44;   // quadros segurando para molhar

// escolhe o ideograma pelo que convém agora
function trcAiChoose(AI, M, F, O, dist) {
  const R = () => aiRand(AI);
  const hurt = F.hp < F.hpMax * 0.4;
  if (dist < 210) {
    if (hurt && R() < 0.5) return 'gate';    // sair daqui
    if (O.y < -60) return R() < 0.6 ? 'fire' : 'thunder';
    return R() < 0.5 ? 'wood' : R() < 0.5 ? 'mount' : 'fire';
  }
  if (dist < 460) return R() < 0.34 ? 'thunder' : R() < 0.5 ? 'moon' : R() < 0.5 ? 'wood' : 'water';
  return R() < 0.5 ? 'ghost' : R() < 0.5 ? 'thunder' : 'water';
}

function trcAiHook(AI, M, F, O, dist) {
  if (F.trcInk === undefined) return undefined;
  const R = () => aiRand(AI);
  if (F.st !== 'idle' && F.st !== 'walk' && F.st !== 'land' && F.st !== 'run') return undefined;
  // supremo com a pedra cheia rende mais
  if (F.meter >= 100 && dist < 340 && (O.st === 'hitstun' || O.st === 'blockstun' || F.trcInk > 60) && R() < 0.05) return IN.SUPER;
  // fila pronta: carimba quando há tinta na folha
  const g = trcFormed(F.trcQueue);
  if (g && F.trcStrokes.some(St => St.pts.length) && R() < 0.34) {
    AI.trcGoal = null;
    return aiPress(AI, F, 'SD');
  }
  // pedra seca: molha de longe, se puder
  if (F.trcInk < 30 && dist > 260 && !(F.cd.SN > 0) && R() < 0.12) {
    AI.plan = [{ bits: IN.SPECIAL, n: TRC_AI_HOLD }, { bits: 0, n: 4 }];
    return IN.SPECIAL;
  }
  if (F.trcInk < 12) return undefined;
  // passo na folha para fugir de quem aperta
  if (dist < 120 && O.st === 'attack' && !(F.cd.SB > 0) && F.trcStrokes.length && R() < 0.05) return aiPress(AI, F, 'SB');
  // escreve o ideograma escolhido, um traço de cada vez
  if (!AI.trcGoal || M.frame > AI.trcGoalEnd) {
    if (R() > 0.03) return undefined;
    AI.trcGoal = trcAiChoose(AI, M, F, O, dist);
    AI.trcGoalEnd = M.frame + 600;
  }
  const G = TRC_GLYPHS.find(q => q.key === AI.trcGoal);
  if (!G) return undefined;
  if (R() < (dist > 170 ? 0.075 : 0.035)) {
    const k = trcProgress(F.trcQueue, G);
    if (k >= 3) return undefined;
    const opts = TRC_AI_KIND[G.seq[k]];
    return aiPress(AI, F, opts[Math.floor(R() * opts.length)]);
  }
  return undefined;
}

AI_PLUS.ink = {
  plan: 'poke', range: 210, keep: 300,
  poke: ['L1', 'LF', 'LD', 'K', 'KD', 'KF', 'HF', 'SF'], far: ['SF', 'SF', 'HF'], mid: ['SF', 'HF', 'HD', 'LF', 'KF'], approach: ['HF', 'LF', 'KF'],
  antiAir: ['SU', 'HU', 'LU', 'KU'],
  combos: [['L1', 'L2', 'LC'], ['LF', 'L2', 'LC'], ['L1', 'L2', 'L3', 'SF'], ['L1', 'L2', 'SF'], ['L1', 'L2', 'SU'], ['K', 'KU', 'J', 'JL', 'JK'], ['LB', 'SF'], ['HD'], ['HB'], ['L1', 'K', 'H'], ['L1', 'L2', 'HU', 'J', 'JS', 'JSD'], ['K', 'HF'], ['L1', 'L2', 'L3']],
  punish: [['L1', 'L2', 'HU', 'J', 'JL', 'JK', 'JH'], ['HF'], ['L1', 'L2', 'L3', 'SF'], ['L1', 'L2', 'LC']],
  aiHook: trcAiHook,
};
