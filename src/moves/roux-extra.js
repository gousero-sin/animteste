// Roux: a IA e o cadastro. Fica por último: só entra no elenco quando tudo o que ele usa já carregou.
'use strict';

// a máscara m alcança o rival daqui? 0 não, 1 sim, 2 sim e é a melhor hora (ele não pode reagir)
function ruxAiFits(m, dist, foe) {
  const q = ruxReach(m.c, m.mv), lo = q.near === 0 ? 0 : RUX_DIST[q.near] - 34, hi = RUX_DIST[q.far] + (q.far === RUX_DIST.length - 1 ? 120 : 20);
  if (dist < lo || dist > hi) return 0;
  const left = foe.st === 'attack' && foe.mv ? moveOf(foe).total - foe.mf : foe.st === 'hitstun' ? foe.stunT - foe.sf : 0;
  return left > q.t - 2 ? 2 : 1;
}
function ruxAiThreat(M, F, O, dist) {
  const P = M.projectiles.find(p => !p.dead && p.owner === O.slot && !projDef(p).solid && Math.abs(p.x - F.x) < 210 && (p.x - F.x) * F.face > 0);
  if (P) return true;
  const d = mxDanger(M, F.slot);
  return d.d < 90 && !!d.E && (d.E.x - F.x) * F.face > 0 && dist > 70;
}
function ruxAiHook(AI, M, F, O, dist) {
  if (!F.ruxM || !aiFree(F) || F.y < pisoY(F) || M.phase !== 'fight') return undefined;
  const R = aiRand(AI), S = aiRand(AI), n = ruxHas(F), L = F.ruxM, iq = AI.cfg.iq ? 1 : 0.6, ground = O.y > pisoY(O) - 10, busy = O.st === 'down' || O.st === 'getup' || O.st === 'tech';
  if (F.ruxPan > 0) {
    const fit = L.findIndex(m => ruxAiFits(m, dist, O) === 2), any = L.findIndex(m => ruxAiFits(m, dist, O) > 0), i = fit >= 0 ? fit : any;
    if (i >= 0 && !busy && R < (fit >= 0 ? 0.6 : 0.09) * iq) return aiPress(AI, F, ['SN', 'SF', 'SB'][i]);
    return undefined;
  }
  // a vitrine contra o que vem voando
  if (ruxAiThreat(M, F, O, dist) && R < 0.2 * iq) return aiPress(AI, F, 'SB');
  if (busy) {
    if (n >= RUX_MAX && dist > 80 && R < 0.5) return aiPress(AI, F, 'HD');
    return undefined;
  }
  if (n >= RUX_MAX && (dist > 220 || O.st === 'hitstun') && R < 0.14) return aiPress(AI, F, 'HD');
  // round sim, round não ele coleciona: guarda as máscaras e vai atrás da terceira, para abrir o Panteão
  const hoard = n < RUX_MAX && (M.round + F.slot) % 2 === 1, spare = hoard ? 0.25 : 1;
  // o Beijo: de perto, com a coleção pela metade, ou em quem se fecha na guarda
  const shut = O.st === 'block' || O.st === 'blockstun';
  if (ground && dist > 50 && dist < 170 && O.st !== 'hitstun' && O.st !== 'blockstun' && R < (n < 2 || hoard ? 0.05 : 0.015) * (shut ? 4 : 1) * iq) return aiPress(AI, F, 'SF');
  if (!ground && O.vy > 0 && dist < 130 && O.y < -90 && R < 0.12 * iq) return aiPress(AI, F, n > 1 ? 'HU' : 'SU');
  // vestir: na distância em que o golpe alcança; quando o rival não pode reagir, quase sempre
  const a = n > 0 ? ruxAiFits(L[0], dist, O) : 0, b = n > 1 ? ruxAiFits(L[1], dist, O) : 0;
  if (n > 1 && a && b && S < (a === 2 || b === 2 ? 0.5 : 0.04) * iq * spare) return aiPress(AI, F, 'SD');
  if (a && R < (a === 2 ? 0.6 : 0.01) * iq * spare) return aiPress(AI, F, 'SN');
  if (b && S < (b === 2 ? 0.6 : 0.01) * iq * spare) return aiPress(AI, F, 'SU');
  // a corrente: traz quem está longe e põe na frente a máscara que serve
  if (ground && dist > 170 && dist < 330 && R < (n > 1 && !a ? 0.012 : 0.004) * iq) return aiPress(AI, F, 'HB');
  return undefined;
}
AI_PLUS.roux = {
  plan: 'rush', range: 135, keep: 210,
  poke: ['L1', 'LF', 'K', 'KF', 'KD'], far: ['HF', 'SN'], mid: ['HF', 'KF', 'SN'], approach: ['HF', 'LF', 'KF'],
  antiAir: ['HU', 'LU', 'KU'], grab: 'SF',
  combos: [['HB', 'SN'], ['HB', 'SD'], ['KF', 'KF2', 'SD'], ['L1', 'L2', 'LC'], ['LF', 'LF2', 'LCF'], ['LD', 'LD2', 'LCD'], ['LU', 'LU2', 'LCU'], ['LB', 'LB2', 'LCB'], ['K', 'K2', 'KC'], ['KF', 'KF2', 'KCF'], ['KD', 'KD2', 'KCD'], ['KU', 'KU2', 'KCU'], ['KB', 'KB2', 'KCB'], ['L1', 'L2', 'H'], ['L1', 'L2', 'SN'], ['L1', 'L2', 'HU', 'J', 'JL', 'JK']],
  punish: [['KF', 'KF2', 'KCF'], ['L1', 'L2', 'SD'], ['L1', 'L2', 'LC'], ['K', 'K2', 'KC'], ['HF'], ['LF', 'LF2', 'LCF']],
  aiHook: ruxAiHook,
};

CHAR_DEFS.roux = RUX_DEF;
