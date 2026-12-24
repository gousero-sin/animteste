// Monge Feiticeiro da Névoa — a IA (AI_PLUS e o aiHook que usa os bancos) e o cadastro em CHAR_DEFS.
// O aiHook decide com o que a simulação já sabe: F.crrIn (ele num banco), F.crrFoeIn (o rival num banco) e F.crrFoeLost
// (o rival Perdido), todos decididos pelo gerente no projStep, iguais com ele no slot 0 ou no 1.
//   sem névoa perto do rival, a média distância: Exalar a Cerração (SD); longe e fora da névoa: Incensar o Chão (HD)
//   rival num banco: a Mão da Cerração (SN) e A Mão que Puxa (HB)
//   rival Perdido e ele num banco: Desfazer na Cerração (SB) e o pesado nas costas ao reaparecer
//   longe: a Serpente de Névoa (SF); anti-aéreo: Voo da Garça (SU); no ar, de vez em quando, Cair em Névoa (JSD)
'use strict';

const CRR_AI_TP_WAIT = CRR_SB_IN - 1;
function crrAiTeleport(AI, F, follow) {
  const bits = slotBits(F, 'SB');
  AI.plan = [{ bits, n: 2 }, { bits: 0, n: CRR_AI_TP_WAIT }, { bits: follow, n: 2 }, { bits: 0, n: 4 }];
  return bits;
}
function crrAiHook(AI, M, F, O, dist) {
  if (F.crrRound !== M.round) return undefined;
  const R = () => aiRand(AI);
  // no ar: às vezes vira névoa e cai (foge do anti-aéreo e deixa um banco)
  if (F.st === 'air' && F.vy > 0 && F.y < -140 && dist < 260 && R() < 0.04) return slotBits(F, 'JSD');
  if (!aiFree(F)) return undefined;
  const banks = F.crrBanks.length;
  if (F.meter >= 100 && dist < 240 && R() < 0.05) return IN.SUPER;
  if (O.y < -90 && O.vy < 300 && dist < 200 && R() < 0.14) return aiPress(AI, F, 'SU');
  // o rival perdido na névoa e ele dentro dela: some e reaparece nas costas com o pêndulo
  if (F.crrFoeLost > 0 && F.crrIn >= 0 && dist < 560 && R() < 0.12) return crrAiTeleport(AI, F, R() < 0.6 ? IN.HEAVY : IN.LIGHT);
  // ele num banco e o rival vindo: some para a ponta mais longe (e emenda a serpente)
  if (F.crrIn >= 0 && F.crrFoeIn < 0 && dist < 170 && O.st === 'attack' && R() < 0.08) return crrAiTeleport(AI, F, slotBits(F, 'SF'));
  // o rival na névoa: as mãos de névoa
  if (F.crrFoeIn >= 0 && dist > 140 && dist < 560 && R() < 0.07) return aiPress(AI, F, 'SN');
  if (F.crrFoeIn >= 0 && dist > 150 && dist < 300 && R() < 0.04) return aiPress(AI, F, 'HB');
  // pôr névoa: um banco na frente, onde o rival está ou vai estar
  if (F.crrFoeIn < 0 && dist >= 170 && dist <= 430 && R() < (banks ? 0.035 : 0.07)) return aiPress(AI, F, 'SD');
  if (F.crrIn < 0 && dist > 300 && R() < (banks ? 0.015 : 0.04)) return aiPress(AI, F, 'HD');
  if (dist > 280 && dist < 720 && R() < 0.025) return aiPress(AI, F, 'SF');
  if (dist > 220 && dist < 520 && R() < 0.015) return aiPress(AI, F, 'SN');
  return undefined;
}

AI_PLUS.cerracao = {
  plan: 'poke', range: 150, keep: 230,
  poke: ['L1', 'LF', 'LD', 'K', 'KD', 'KF'], far: ['SF', 'SN', 'SD'], mid: ['HF', 'SN', 'HB', 'SF'], approach: ['HF', 'LF', 'KF'],
  antiAir: ['SU', 'HU', 'LU', 'KU'],
  combos: [['L1', 'L2', 'LC'], ['LF', 'LF2', 'LCF'], ['LD', 'LD2', 'LCD'], ['LU', 'LU2', 'LCU'], ['LB', 'LB2', 'LCB'], ['K', 'K2', 'KC'], ['KF', 'KF2', 'KCF'], ['KD', 'KD2', 'KCD'], ['KU', 'KU2', 'KCU'], ['KB', 'KB2', 'KCB'],
    ['L1', 'L2', 'H'], ['L1', 'L2', 'SN'], ['L1', 'L2', 'HU', 'J', 'JL', 'JK', 'JH'], ['K', 'HF'], ['HB', 'H']],
  punish: [['L1', 'L2', 'LC'], ['K', 'K2', 'KC'], ['HF'], ['L1', 'L2', 'H'], ['KB', 'KB2', 'KCB'], ['L1', 'L2', 'HU', 'J', 'JL', 'JK', 'JH']],
  aiHook: crrAiHook,
};

// ---------- cadastro ----------
// o kit inteiro está pronto: só agora o Monge Feiticeiro da Névoa entra no elenco compilado (buildRoster)
CHAR_DEFS.cerracao = CRR_DEF;
