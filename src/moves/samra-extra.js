// Samra — ganchos, supremo O Deserto Muda de Lugar, cérebro e cadastro.
//
// SUPREMO: o horizonte sobe em três camadas de dunas. Samra pede silêncio com a mão erguida; quando a abaixa, a parede de
// areia desaba em quatro ondas. Fica só o vento: o rival enterrado até o peito. Ela chega andando, ajoelha, encosta a mão
// na areia (o pedido de licença de sempre) e a duna inteira o cospe.
'use strict';

// ---------- ganchos ----------
SMR_DEF.onTick = function smrOnTick(M, F, O) {
  smrEnsure(M, F, O);
  // a rampa: o pulo do chão sai mais forte de cima da areia
  if (F.st === 'air' && F.sf === 1 && F.jumps === 1 && (F.anim === 'jump' || F.anim === 'jumpB')) {
    const k = smrRamp(F);
    if (k > 1) F.vy *= k;
  }
};
// a câmera enquadra a frente da onda enquanto ela corre
const SMR_CAM = [0, 0], SMR_CAM_OUT = [SMR_CAM];
SMR_DEF.cameraPoints = F => {
  const S = F.smrS;
  if (!S || !(S.sing > 0)) return null;
  SMR_CAM[0] = smrColX(S.sC); SMR_CAM[1] = -60;
  return SMR_CAM_OUT;
};

// ---------- supremo ----------
const SMR_X_LEN = 322, SMR_X_FINAL = 262, SMR_X_FINAL_DMG = 122;
// quadro e dano de cada onda; a altura a que ela joga o rival
const SMR_X_WAVES = [[78, 32, -120], [100, 34, -170], [122, 38, -150], [148, 48, -90]];

Object.assign(SMR_DEF.poses, smrPoses({
  smrXPressW: { hip: [-10, -80], ln: -8, hd: -16, hF: [18, -60], hB: [-22, -54], fF: [32, 0], fB: [-44, 0], aux: 0.6, glow: 0.4 },
  smrXPress: { hip: [14, -46], ln: 42, hd: -20, hF: [50, 40], hB: [40, 46], fF: [58, 0], fB: [-46, 0], aux: 1, glow: 1 },
  smrXHush: { hip: [-4, -84], ln: -4, hd: -12, hF: [34, -54], hB: [6, 22], fF: [28, 0], fB: [-34, 0], glow: 0.5 },
  smrXHushUp: { hip: [-4, -86], ln: -8, hd: -20, hF: [16, -63], hB: [2, 24], fF: [28, 0], fB: [-34, 0], glow: 0.8 },
  smrXDrop: { hip: [2, -74], ln: 14, hd: -4, hF: [56, 22], hB: [-20, 22], fF: [42, 0], fB: [-40, 0], glow: 1, aux: 1 },
  smrXWalkA: { hip: [2, -82], ln: 6, hd: -2, hF: [-8, 30], hB: [18, 26], fF: [30, 0], fB: [-32, -8] },
  smrXWalkB: { hip: [2, -82], ln: 6, hd: -2, hF: [18, 26], hB: [-10, 30], fF: [-32, -8], fB: [30, 0] },
  smrXKneel: { hip: [-26, -42], ln: 4, hd: 12, hF: [56, 26], hB: [-6, 36], fF: [22, 0], fB: [-62, 0], glow: 0.4 },
  smrXSlam: { hip: [4, -34], ln: 52, hd: -22, hF: [46, 46], hB: [-34, -22], fF: [50, 0], fB: [-46, 0], glow: 1, aux: 1 },
}));

MOVES.samra.X = {
  name: 'O Deserto Muda de Lugar', s: 16, a: 8, r: 24, super: true, special: true, freeze: 18,
  desc: 'As duas mãos no chão chamam o deserto inteiro: quatro ondas de areia desabam sobre o rival, e o que sobra dele fica enterrado até o peito.',
  anim: [[0, 'ready'], [6, { p: 'smrXPressW', gh: 0.2 }, 'o'], [13, { p: 'smrXPressW', hip: [-12, -84] }, 'sine'], [16, { p: 'smrXPress', gh: 1 }, 'snap'], [24, 'smrXPress'], [34, { p: 'smrLand', gh: 0 }, 'o'], [48, 'ready', 'sine']],
  vel: [[0, 0], [12, 0], [15, 320], [20, 0]],
  hits: [{ f: 16, n: 8, box: [-60, -190, 310, 190], dmg: 10, stun: 40, bstun: 26, kb: [60, -200], stop: 10, h: 'mid', chip: 24, g: 60, big: 2, fx: 'smrSandBurst', sfx: 'smrBurst', cine: 'smrDeserto' }],
  ev: [[2, 'smrXCall'], [16, 'smrXQuake']],
};

SMR_DEF.anims['cine.smrDeserto'] = {
  k: [
    [0, { p: 'smrXPress', gh: 0.4 }], [14, { p: 'smrLand', gh: 0 }, 'o'], [30, 'smrXHush', 'o'], [44, 'smrXHushUp', 'sine'], [66, { p: 'smrXHushUp', hd: -24 }, 'sine'],
    [74, { p: 'smrXDrop', gh: 1 }, 'snap'], [90, { p: 'smrXDrop', gh: 0, hF: [54, 14] }, 'o'], [112, { p: 'smrXDrop', hF: [58, 6], hd: -8 }, 'sine'], [140, { p: 'smrXDrop', hF: [54, 20] }, 'sine'], [168, 'smrProud', 'sine'],
    // caminha até ele, sem pressa
    [178, 'smrXWalkA', 'sine'], [188, 'smrXWalkB', 'sine'], [198, 'smrXWalkA', 'sine'], [208, 'smrXWalkB', 'sine'], [216, 'smrProud', 'sine'],
    [230, 'smrXKneel', 'sine'], [246, { p: 'smrXKneel', hd: 16 }, 'sine'], [255, { p: 'smrXKneel', hF: [20, -30], hip: [-24, -48], ln: -6, hd: 0, gh: 0.3 }, 'o'], [262, { p: 'smrXSlam', gh: 1 }, 'snap'],
    [284, { p: 'smrXSlam', gh: 0.2 }], [304, { p: 'smrLand', gh: 0 }, 'sine'], [322, 'ready', 'sine'],
  ],
  blend: 2,
};

CINE.smrDeserto = {
  len: SMR_X_LEN, aAnim: 'cine.smrDeserto',
  vAnim: [[0, 'cineHit'], [26, 'hitMid'], [78, 'airHit'], [100, 'cineSpin'], [122, 'cineHitLoop'], [148, 'airHit'], [164, 'smrSunk']],
  setup(M, A, D) {
    const f = A.face, lim = ARENA.half - ARENA.wallPad - 40;
    const vx = clamp(D.x, -lim + 320, lim - 320), ax = vx - f * 260;
    emit(M, 'smrXSetup', A, { target: D.slot, cx: vx, side: f, ax });
    return {
      a: [[0, A.x, 0], [16, ax, 0, 'o'], [168, ax, 0], [216, vx - f * 138, 0, 'sine'], [SMR_X_LEN, vx - f * 138, 0]],
      v: [[0, D.x, D.y], [20, vx, 0, 'o'], [72, vx, 0],
        ...SMR_X_WAVES.map(([g, , y], k) => [g + 5, vx + f * (14 + k * 8) * (k % 2 ? -1 : 1), y, 'o']),
        [166, vx, 0, 'i2'], [SMR_X_FINAL - 1, vx, 0]],
    };
  },
  events: [
    [4, 'smrXRise'], [30, 'smrXHush'], [74, 'smrXDrop'],
    ...SMR_X_WAVES.map(([f], k) => [f - 4, 'smrXWave', { k }]),
    ...SMR_X_WAVES.map(([f, dmg], k) => [f, 'dmg', { dmg, fx: 'smrWave', sfx: 'smrWaveHit', big: k === 3 ? 1 : 0 }]),
    [166, 'smrXBury'], [178, 'smrXStep'], [198, 'smrXStep'], [230, 'smrXAsk'], [SMR_X_FINAL, 'smrXBlast'], [SMR_X_FINAL + 34, 'smrXSettle'],
  ],
  final: { f: SMR_X_FINAL, hit: { dmg: SMR_X_FINAL_DMG, stun: 44, kb: [780, -640], akb: [780, -680], wb: true, stop: 20, h: 'high', fx: 'smrXFinal', sfx: 'smrXFinal', big: 2 } },
  cam: [[0, 'mid', 1.05], [24, 'mid', 0.74], [66, 'mid', 0.7], [80, 'mid', 0.78], [150, 'mid', 0.84], [172, 'victim', 1.12], [210, 'mid', 1.05], [246, 'mid', 1.24], [SMR_X_FINAL, 'victim', 1.16], [286, 'mid', 0.84], [SMR_X_LEN, 'mid', 1.0]],
};

// ---------- cérebro ----------
// a queda que uma pisada provocaria agora (com a areia que ela joga na crista): medidas no sentido dir
function smrAiFall(S, c, dir) {
  const Q = { h: new Float64Array(S.h), act: new Float64Array(S.act), dirty: 0 }, n = Math.min(SMR_STAMP, S.sk), each = Math.floor(n / 3);
  smrPut(Q, c + dir, each, dir); smrPut(Q, c - dir, each, -dir); smrPut(Q, c, n - each * 2, dir);
  const p = smrPredict(Q, dir > 0 ? SMR_REST : SMR_CRIT, dir > 0 ? SMR_CRIT : SMR_REST);
  return dir > 0 ? p[0] : p[1];
}
// lê a duna como um jogador: há encosta entre os dois? de que lado cai? chega nele?
function smrAiHook(AI, M, F, O, dist) {
  const S = F.smrS, R = () => aiRand(AI);
  if (!S || !aiFree(F)) return undefined;
  if (F.meter >= 100 && dist < 235 && O.y > -40 && R() < 0.07) return IN.SUPER;
  const low = O.y > -30, dir = F.face, busy = O.st === 'attack' && dist < 200, fallen = O.st === 'down' || O.st === 'juggle';
  // de perto: a cova
  if (low && dist < 112 && !(F.cd.HD > 0) && !fallen && O.st !== 'hitstun' && O.st !== 'getup') {
    const deep = S.h[smrCol(O.x, dir)] >= SMR_DEEP;
    if (R() < (O.st === 'block' || O.st === 'blockstun' ? 0.3 : deep ? 0.25 : 0.06)) return aiPress(AI, F, 'HD');
  }
  if (S.sing > 0 || busy) return undefined;
  // a encosta à frente e até onde a onda chegaria
  const lim = smrLim(), c = smrCrest(S, clamp(F.x + dir * 30, -lim, lim), clamp(F.x + dir * 280, -lim, lim)), top = S.h[c], gap = (O.x - smrColX(c)) * dir;
  if (O.hp > 0 && top >= 8 && gap > -30 && gap < 330 && dist > 80 && !(F.cd.SD > 0) && (low || fallen) && R() < 0.45) {
    const n = smrAiFall(S, c, dir);
    if (n >= SMR_AVAL && gap < top * 8 + 60 + 1.5 * n) return aiPress(AI, F, 'SD');
  }
  if (top >= 10 && gap > 0 && gap < 260 && !(F.cd.SF > 0) && Math.abs(smrColX(c) - F.x) < 130 && R() < 0.05) return aiPress(AI, F, 'SF');
  if (S.sk < 40 && dist > 200 && !(F.cd.SB > 0) && R() < 0.2) return aiPress(AI, F, 'SB');
  // despeja só com tempo: rival caído, ou longe e sem vir correndo; com duna boa já de pé, luta em vez de amontoar
  if (S.sk >= 24 && !(F.cd.SN > 0) && dist < 620) {
    const coming = (F.x - O.x) * O.vx > 0 && Math.abs(O.vx) > 260;
    const p = fallen && dist > 90 ? (top < 24 ? 0.35 : 0.1) : dist > 280 && !coming && low ? (top < 22 ? 0.1 : 0.03) : 0;
    if (p && R() < p) return aiPress(AI, F, 'SN');
  }
  return undefined;
}
AI_PLUS.samra = {
  plan: 'grappler', range: 150, keep: 170,
  poke: ['L1', 'LF', 'K', 'KD', 'LD', 'HB'], far: ['SF', 'SB'], mid: ['HF', 'SF', 'KF', 'LF'], approach: ['HF', 'LF', 'KF'],
  antiAir: ['SU', 'HU', 'LU', 'KU'],
  combos: [['L1', 'L2', 'LC'], ['LF', 'LF2', 'LCF'], ['LD', 'LD2', 'LCD'], ['LU', 'LU2', 'LCU'], ['LB', 'LB2', 'LCB'], ['K', 'K2', 'KC'], ['KF', 'KF2', 'KCF'], ['KD', 'KD2', 'KCD'], ['KU', 'KU2', 'KCU'], ['KB', 'KB2', 'KCB'], ['L1', 'L2', 'H', 'SD'], ['L1', 'K', 'HF', 'SN'], ['HU', 'J', 'JL', 'JK', 'JH']],
  punish: [['L1', 'L2', 'LC'], ['K', 'K2', 'KC'], ['KB', 'KB2', 'KCB'], ['HF'], ['L1', 'L2', 'H', 'SF'], ['LD', 'LD2', 'LCD'], ['KD', 'KD2', 'KCD']],
  aiHook: smrAiHook,
};

// ---------- cadastro ----------
CHAR_DEFS.samra = SMR_DEF;
