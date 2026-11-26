// Raposa de Nove Caudas — golpes por direção, o combo fluido neutro e a IA. Raposa caçando: o passo comprido que corta, a garra
// que sobe pelo queixo, a garra rasteira, o recuo de gato. ↓ pesado (Raiz de Fogo-Fátuo) crava as garras no chão e o fogo sobe
// à frente; ← pesado (Chicote de Nove Caudas) gira de costas e as caudas estalam juntas. O combo neutro é o Leque de Garras:
// três riscos de fogo-de-raposa ficam parados no ar e a garra dupla os fecha em cima dele.
'use strict';

Object.assign(CHAR_DEFS.huli.poses, hulPoses({
  // passo de raposa: o pé da frente estica, a garra entra cortando baixo
  hulStepW: { hip: [-12, -72], ln: 4, hd: 8, hF: [6, 6], hB: [-30, -20], fF: [34, 0], fB: [-50, 0], aux: 0 },
  hulStep: { hip: [24, -64], ln: 30, hd: -2, hF: [62, -6], hB: [-36, -8], fF: [70, 0], fB: [-46, 0], aux: 2, pl: 22, pa: 0 },
  // garra que sobe: recolhe no quadril e corta pelo queixo
  hulRiseClawW: { hip: [-4, -60], ln: 24, hd: 4, hF: [18, 32], hB: [-20, 8], fF: [42, 0], fB: [-40, 0], aux: 0 },
  hulRiseClaw: { hip: [10, -82], ln: 0, hd: -14, hF: [52, -30], hB: [-22, 6], fF: [44, 0], fB: [-36, 0], aux: 2, pl: 24, pa: -70 },
  hulRiseClawTop: { hip: [10, -86], ln: -8, hd: -18, hF: [32, -54], hB: [-24, 8], fF: [42, 0], fB: [-34, 0], aux: 2, pl: 22, pa: -96 },
  // garra rasteira: abaixa o corpo inteiro e corta na canela
  hulLowW: { hip: [-8, -56], ln: 26, hd: 4, hF: [4, 28], hB: [-26, 6], fF: [40, 0], fB: [-46, 0], aux: 0 },
  hulLow: { hip: [14, -46], ln: 36, hd: -8, hF: [62, 28], hB: [-34, 16], fF: [58, 0], fB: [-52, 0], aux: 2, pl: 20, pa: 20 },
  // recuo felino: um tapa de garra e o salto de gato para trás
  hulPawW: { hip: [-4, -82], ln: 0, hd: 4, hF: [22, -26], hB: [-24, 2], fF: [38, 0], fB: [-38, 0], aux: 0 },
  hulPaw: { hip: [-4, -78], ln: 16, hd: 0, hF: [62, -16], hB: [-30, 8], fF: [36, 0], fB: [-46, 0], aux: 2, pl: 18, pa: 10 },
  hulCatHop: { hip: [-24, -88], ln: -14, hd: 6, hF: [38, -4], hB: [-30, 4], fF: [20, -16], fB: [-40, -12], aux: 0 },
  // raiz de fogo-fátuo: as duas garras entram no chão à frente
  hulRootW: { hip: [-2, -92], ln: -8, hd: -6, hF: [20, -52], hB: [-18, -48], fF: [30, 0], fB: [-34, 0], aux: 2, nk: 2, glow: 0.6 },
  hulRoot: { hip: [10, -38], ln: 56, hd: 10, hF: [50, 52], hB: [12, 48], fF: [40, 0], fB: [-46, 0], aux: 2, nk: 2, glow: 1 },
  hulRootPull: { hip: [2, -50], ln: 34, hd: 2, hF: [24, 24], hB: [-6, 26], fF: [40, 0], fB: [-46, 0], aux: 1, nk: 1, glow: 0.7 },
  // chicote de nove caudas: gira de costas, as caudas estalam à frente
  hulWhipTurnW: { hip: [-10, -76], ln: -6, hd: 4, hF: [-14, 8], hB: [18, 14], fF: [34, 0], fB: [-44, 0], aux: 0 },
  hulWhipTurn: { hip: [2, -74], ln: 22, hd: 6, hF: [-30, 10], hB: [20, 18], fF: [44, 0], fB: [-36, 0], aux: 5, nk: 5 },
  hulWhipOut: { hip: [12, -78], ln: 4, hd: -4, hF: [44, -24], hB: [-20, 10], fF: [52, 0], fB: [-44, 0], aux: 3, nk: 0, glow: 0.8 },
  // chutes
  hulChamber: { hip: [-4, -88], ln: -6, hd: 0, hF: [26, 0], hB: [-30, -6], fF: [30, -50], fB: [-10, 0] },
  hulCrane: { hip: [-6, -84], ln: -6, hd: 0, hF: [24, 6], hB: [-30, -2], fF: [26, -44], fB: [-14, 0] },
  hulSide: { hip: [10, -88], ln: -34, hd: 14, hF: [-4, 14], hB: [-36, -2], fF: [104, -70], fB: [-16, -6] },
  hulMoonKickW: { hip: [-2, -68], ln: 14, hd: 0, hF: [28, 14], hB: [-14, 18], fF: [36, 0], fB: [-36, 0] },
  hulMoonKick: { hip: [6, -92], ln: -26, hd: -12, hF: [10, 10], hB: [-26, 2], fF: [88, -86], fB: [-10, -10] },
  hulMoonKickTop: { hip: [6, -92], ln: -26, hd: -12, hF: [10, 10], hB: [-26, 2], fF: [40, -158], fB: [-10, -10] },
  hulMule: { hip: [6, -86], ln: 26, hd: 10, hF: [18, 18], hB: [-6, 22], fF: [24, 0], fB: [-100, -82] },
  // ---- leque de garras ----
  hulFanA: { hip: [12, -78], ln: 14, hd: -4, hF: [58, -34], hB: [-24, 6], fF: [46, 0], fB: [-38, 0], aux: 2, pl: 26, pa: 40, glow: 0.8 },
  hulFanB: { hip: [14, -76], ln: 18, hd: -2, hF: [-16, 4], hB: [60, -14], fF: [50, 0], fB: [-38, 0], aux: 0, nk: 2, glow: 0.9 },
  hulFanC: { hip: [8, -84], ln: 4, hd: -10, hF: [50, -50], hB: [-20, -4], fF: [44, 0], fB: [-40, 0], aux: 2, pl: 24, pa: -80, glow: 1 },
  hulFanHold: { hip: [-6, -82], ln: -8, hd: 2, hF: [26, -26], hB: [-24, -30], fF: [36, 0], fB: [-46, 0], aux: 1, nk: 1, glow: 1 },
  hulFanUp: { hip: [-10, -92], ln: -18, hd: -10, hF: [10, -62], hB: [-8, -60], fF: [34, 0], fB: [-50, 0], aux: 2, nk: 2, pl: 24, pa: -100, glow: 1 },
  hulFanDown: { hip: [26, -56], ln: 42, hd: 6, hF: [64, 28], hB: [52, 34], fF: [70, 0], fB: [-54, 0], aux: 2, nk: 2, pl: 26, pa: 60, glow: 1 },
}));

Object.assign(MOVES.huli, {
  LF: {
    name: 'Passo de Raposa', s: 6, a: 3, r: 13,
    anim: [[0, 'ready'], [3, 'hulStepW', 'o'], [6, { p: 'hulStep', gh: 0.8 }, 'snap'], [9, { p: 'hulStep', gh: 0.3 }], [15, { p: 'hulStep', hip: [12, -70], hF: [50, 4], gh: 0 }, 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 580], [8, 220], [11, 0]],
    hits: [{ f: 6, n: 3, seg: HUL_CLAW, pad: 17, dmg: 36, stun: 19, bstun: 11, kb: [230, 0], stop: 4, h: 'mid', fx: 'hulClaw', sfx: 'hulClaw' }],
    ev: [[3, 'hulStepFx']],
  },
  LU: {
    name: 'Garra que Sobe', s: 6, a: 4, r: 14,
    anim: [[0, 'ready'], [3, 'hulRiseClawW', 'o'], [6, { p: 'hulRiseClaw', gh: 0.7 }, 'snap'], [9, { p: 'hulRiseClawTop', gh: 0.6 }], [14, { p: 'hulRiseClawTop', gh: 0 }], [24, 'ready', 'sine']],
    vel: [[0, 0], [3, 170], [7, 0]],
    hits: [{ f: 6, n: 4, seg: HUL_CLAW, pad: 18, dmg: 36, stun: 22, bstun: 11, kb: [60, -560], akb: [60, -640], stop: 4, h: 'high', fx: 'hulClaw', sfx: 'hulClaw' }],
    ev: [[6, 'hulClawRise']],
  },
  LD: {
    name: 'Garra Rasteira', s: 6, a: 3, r: 13,
    anim: [[0, 'ready'], [3, 'hulLowW', 'o'], [6, { p: 'hulLow', gh: 0.7 }, 'snap'], [9, 'hulLow'], [15, 'hulLowW', 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 210], [7, 0]],
    hits: [{ f: 6, n: 3, seg: HUL_CLAW, pad: 18, dmg: 34, stun: 18, bstun: 11, kb: [170, 0], stop: 4, h: 'low', fx: 'hulClaw', sfx: 'hulClaw' }],
    ev: [[6, 'hulSweepFx']],
  },
  LB: {
    name: 'Recuo Felino', s: 5, a: 4, r: 15,
    anim: [[0, 'ready'], [2, 'hulPawW', 'o'], [5, { p: 'hulPaw', gh: 0.8 }, 'snap'], [9, { p: 'hulPaw', gh: 0.3 }], [14, { p: 'hulCatHop', gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 340], [5, 120], [6, -80], [9, -440], [14, -120], [17, 0]],
    hits: [{ f: 5, n: 4, seg: HUL_CLAW, pad: 20, dmg: 32, stun: 18, bstun: 12, kb: [280, 0], stop: 4, h: 'high', fx: 'hulClaw', sfx: 'hulClaw' }],
    ev: [[5, 'hulClawTrail'], [9, 'hulStepFx']],
  },
  // as garras entram no chão e o fogo-fátuo sobe à frente: baixo, derruba
  HD: {
    name: 'Raiz de Fogo-Fátuo', s: 14, a: 5, r: 22,
    anim: [[0, 'ready'], [7, { p: 'hulRootW', gh: 0.2 }, 'o'], [11, { p: 'hulRootW', hip: [-4, -96], glow: 1 }], [14, { p: 'hulRoot', gh: 1 }, 'snap'], [19, { p: 'hulRoot', gh: 0.3 }], [28, 'hulRootPull', 'o'], [41, 'ready', 'sine']],
    hits: [{ f: 14, n: 5, box: [0, -110, 176, 110], dmg: 72, stun: 24, bstun: 14, kb: [260, -320], kd: true, stop: 8, h: 'low', fx: 'hulRootHit', sfx: 'hulRoot', big: 1, g: 30, chip: 4 }],
    ev: [[14, 'hulRootFire']],
  },
  // gira de costas e as nove caudas estalam juntas à frente: bate com quantas caudas houver
  HB: {
    name: 'Chicote de Nove Caudas', s: 15, a: 5, r: 18,
    anim: [
      [0, 'ready'], [6, { p: 'hulWhipTurnW', turn: 0, gh: 0.2 }, 'o'], [10, { p: 'hulWhipTurn', turn: 0.7, gh: 0.4 }, 'i2'], [13, { p: 'hulWhipTurn', turn: 1.2, gh: 0.6 }],
      [15, { p: 'hulWhipOut', turn: 2, gh: 1 }, 'o'], [20, { p: 'hulWhipOut', turn: 2, gh: 0.4 }], [38, { p: 'ready', turn: 2 }, 'sine'],
    ],
    vel: [[0, 0], [8, 160], [17, 80], [21, 0]],
    hits: [{ f: 15, n: 5, box: [-6, -176, 214, 176], dmg: 88, stun: 26, bstun: 16, kb: [760, -260], wb: true, stop: 9, h: 'mid', fx: 'hulTailHit', sfx: 'hulTailCrack', big: 1, chip: 3, hulTail: true }],
    ev: [[10, 'hulTailLash']],
  },
  KF: {
    name: 'Coice Esguio', s: 7, a: 6, r: 17,
    anim: [[0, 'ready'], [3, 'hulCrane', 'o'], [7, { p: 'hulSide', gh: 0.8 }, 'snap'], [13, { p: 'hulSide', gh: 0.3 }], [21, { p: 'hulCrane', gh: 0 }, 'o'], [30, 'ready', 'sine']],
    vel: [[0, 0], [3, 100], [6, 400], [12, 160], [16, 0]],
    hits: [{ f: 7, n: 6, seg: HUL_LEG_HIP, pad: 20, dmg: 58, stun: 24, bstun: 14, kb: [560, 0], stop: 6, h: 'mid', fx: 'hulKick', sfx: 'hulKick', big: 1 }],
    ev: [[7, 'hulFootArc']],
  },
  KU: {
    name: 'Pata na Lua', s: 8, a: 5, r: 22, landEnds: true, landLag: 8,
    anim: [[0, 'ready'], [4, 'hulMoonKickW', 'o'], [8, { p: 'hulMoonKick', gh: 0.8 }, 'snap'], [12, { p: 'hulMoonKickTop', gh: 0.4 }], [20, { p: 'hulFall', gh: 0 }, 'o'], [35, 'ready', 'sine']],
    vel: [[0, 0], [3, 240], [8, 60]],
    impulse: [[8, -760, 60]],
    hits: [{ f: 8, n: 5, seg: HUL_LEG, pad: 22, dmg: 54, stun: 30, kb: [70, -1120], akb: [70, -1060], stop: 6, h: 'mid', fx: 'hulKick', sfx: 'hulKick', big: 1 }],
    ev: [[8, 'hulMoonArc']],
    jc: true, cw: [8, 26],
  },
  KB: {
    name: 'Coice de Raposa', s: 9, a: 5, r: 19,
    anim: [[0, 'ready'], [5, { p: 'hulChamber', turn: 0.5 }, 'i2'], [9, { p: 'hulMule', turn: 1, gh: 0.7 }, 'snap'], [14, { p: 'hulMule', turn: 1.15, gh: 0.3 }], [21, { p: 'ready', turn: 2, gh: 0 }, 'o'], [33, { p: 'ready', turn: 2 }, 'sine']],
    hits: [{ f: 9, n: 5, seg: HUL_HEEL, pad: 20, dmg: 58, stun: 24, bstun: 15, kb: [560, 0], stop: 6, h: 'high', fx: 'hulKick', sfx: 'hulKick', big: 1 }],
    ev: [[9, 'hulFootArc']],
  },
  // Leque de Garras: três riscos de fogo-de-raposa ficam parados no ar; ela ergue as duas garras e o leque fecha em cima dele
  LC: {
    name: 'Leque de Garras', s: 3, a: 31, r: 22, multi: true,
    anim: [
      [0, 'hulBack'], [1, { p: 'hulFanA', pl: 10 }, 'o'], [3, { p: 'hulFanA', gh: 0.7 }, 'snap'], [6, { p: 'hulFanA', hF: [44, 6], pa: 80 }],
      [10, { p: 'hulFanB', gh: 0.7 }, 'snap'], [13, { p: 'hulFanB', hB: [40, 14] }],
      [17, { p: 'hulFanC', gh: 0.8 }, 'snap'], [24, { p: 'hulFanHold', gh: 0.2 }, 'o'],
      [29, { p: 'hulFanUp', gh: 0.5 }, 'o'], [31, { p: 'hulFanUp', hip: [-12, -94] }], [33, { p: 'hulFanDown', gh: 1 }, 'snap'], [38, 'hulFanDown'], [45, { p: 'hulRakeEnd', gh: 0.2 }, 'o'], [56, 'ready', 'sine'],
    ],
    vel: [[0, 0], [1, 120], [4, 40], [8, 110], [11, 30], [15, 90], [18, 0], [31, 0], [32, 440], [36, 160], [38, 0]],
    hits: [
      { f: 3, n: 3, seg: HUL_CLAW, pad: 20, dmg: 18, stun: 22, bstun: 9, kb: [60, 0], stop: 3, h: 'mid', fx: 'hulClaw', sfx: 'hulClaw' },
      { f: 10, n: 3, seg: HUL_BACK, pad: 20, dmg: 18, stun: 22, bstun: 9, kb: [60, 0], stop: 3, h: 'mid', fx: 'hulClaw', sfx: 'hulClaw' },
      { f: 17, n: 3, seg: HUL_CLAW, pad: 20, dmg: 22, stun: 34, bstun: 10, kb: [20, 0], stop: 4, h: 'mid', fx: 'hulClaw', sfx: 'hulRake' },
      { f: 33, n: 4, seg: [HUL_CLAW, HUL_BACK], pad: 26, dmg: 62, stun: 36, bstun: 16, kb: [840, -360], akb: [840, -380], wb: true, stop: 10, h: 'mid', fx: 'hulHuge', sfx: 'hulRake', big: 2 },
    ],
    ev: [[3, 'hulMarkA'], [10, 'hulMarkB'], [17, 'hulMarkC'], [27, 'hulGatherFire'], [33, 'hulMarksClose']],
    script(M, F, O, f) { hulGrip(M, F, O, f, 17, 31, { joint: 'hF', dx: 58, k: 0.3, ground: true, anim: 'hitHigh' }); },
    cancel: ['X'], cw: [34, 50],
  },
});

// ---------- IA ----------
// usa as caudas como um jogador: deixa o eco entre os dois, troca de lugar quando o golpe vem, troca para chegar junto quando o
// eco está colado nele, solta os fogos-fátuos de longe, encanta de média distância e fecha o combo em quem ficou tonto.
// Com a barra quase cheia, guarda as nove para a Raposa Celeste
function hulAiHook(AI, M, F, O, dist) {
  if (F.hulRound !== M.round) return undefined;
  const R = () => aiRand(AI);
  if (!aiFree(F)) return undefined;
  const tails = F.hulTails, echoes = hulEchoes(M, F), toward = O.x > F.x ? IN.RIGHT : IN.LEFT;
  // com o cérebro ligado (níveis altos) o truque de longe sai menos: a punição e a distância do cérebro rendem mais
  const q = AI.cfg.iq ? 0.45 : 1;
  if (F.meter >= 100 && tails >= HUL_MAX && dist < 330 && O.y > -140 && R() < 0.07) return IN.SUPER;
  const save = F.meter >= 72 && tails >= 6;
  // tonto: corre e fecha o combo
  if (O.hulDazeT > 6 && O.y > -10) {
    if (dist > 240) { AI.plan = [{ bits: IN.DASH | toward, n: 2 }, { bits: toward, n: 6 }]; return IN.DASH | toward; }
    if (dist > 120) { AI.plan = [{ bits: toward, n: 5 }]; return toward; }
    return aiStartCombo(AI, M, F, O, aiPick(AI, [['L1', 'L2', 'LC'], ['K', 'K2', 'KC'], ['LF', 'LF2', 'LCF'], ['L1', 'L2', 'L3', 'SF']]));
  }
  // o golpe vem e há eco: troca (o golpe pega a ilusão)
  if (echoes.length && tails >= 1 && !(F.cd.SB > 0) && O.st === 'attack' && dist < 200 && !save) {
    const mv = moveOf(O);
    if (mv && O.mf < mv.s && R() < 0.3 * AI.cfg.evade / 0.12) return aiPress(AI, F, 'SB');
  }
  // o eco está colado nele e ela longe: troca para chegar junto e já bate
  const E = hulLastEcho(M, F);
  if (E && tails >= 1 && !(F.cd.SB > 0) && Math.abs(E.x - O.x) < 150 && dist > 280 && !save && R() < 0.06) {
    AI.plan = [{ bits: slotBits(F, 'SB'), n: 2 }, { bits: 0, n: 14 }, { bits: IN.LIGHT, n: 2 }, { bits: 0, n: 6 }, { bits: IN.LIGHT, n: 2 }];
    return slotBits(F, 'SB');
  }
  // eco perto dele: entra batendo, o eco repete
  if (E && !E.o.mv && E.o.reps > 0 && Math.abs(E.x - O.x) < 170 && dist < 170 && R() < 0.2) return aiStartCombo(AI, M, F, O, aiPick(AI, [['L1', 'L2', 'LC'], ['K', 'K2', 'KC'], ['LD', 'LD2', 'LCD']]));
  // ilusão de média distância
  if (!echoes.length && tails >= 3 && dist > 200 && dist < 560 && !save && R() < q * 0.035) return aiPress(AI, F, 'SN');
  // fogos-fátuos de longe
  if (tails >= 3 && !(F.cd.SF > 0) && dist > 260 && dist < 760 && !save && R() < q * 0.03) return aiPress(AI, F, 'SF');
  // encanto
  if (tails >= 4 && !(F.cd.SD > 0) && dist > 170 && dist < 430 && O.y > -10 && !save && R() < q * 0.025) return aiPress(AI, F, 'SD');
  return undefined;
}

AI_PLUS.huli = {
  plan: 'poke', range: 196, keep: 290,
  poke: ['L1', 'LF', 'LD', 'K', 'KD', 'KF', 'HF'], far: ['SF', 'SN'], mid: ['HF', 'LF', 'SD', 'KF'], approach: ['HF', 'LF', 'KF'],
  antiAir: ['SU', 'HU', 'LU', 'KU'],
  combos: [['L1', 'L2', 'LC'], ['LF', 'LF2', 'LCF'], ['LD', 'LD2', 'LCD'], ['L1', 'L2', 'L3', 'SF'], ['L1', 'L2', 'HF'], ['L1', 'L2', 'SU'], ['K', 'K2', 'KC'], ['KF', 'KF2', 'KCF'], ['KD', 'KD2', 'KCD'], ['K', 'KU', 'J', 'JL', 'JK'], ['LB', 'SF'], ['HD'], ['HB'], ['L1', 'K', 'H'], ['L1', 'L2', 'HU', 'J', 'JL', 'JK', 'JH']],
  punish: [['L1', 'L2', 'LC'], ['L1', 'L2', 'L3'], ['HF'], ['K', 'K2', 'KC'], ['L1', 'L2', 'HU', 'J', 'JL', 'JK', 'JH']],
  aiHook: hulAiHook,
};
