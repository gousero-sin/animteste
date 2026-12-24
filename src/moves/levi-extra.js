// Tiamara: a IA e o cadastro. Fica por último: só entra no elenco quando tudo o que ela usa já carregou.
'use strict';

// acorda duas cabeças cedo, monta a fila conforme a distância, solta a ninhada com três e o rival perto, responde ao salto
// com o Trovão e se fecha no Colo quando está sob pressão
function lvtAiHook(AI, M, F, O, dist) {
  if (!F.lvtQ || !aiFree(F) || F.y < pisoY(F) || M.phase !== 'fight') return undefined;
  const R = aiRand(AI), n = F.lvtQ.length, ground = O.y > pisoY(O) - 10, down = O.st === 'down' || O.st === 'getup';
  const near = dist < 130, has = k => lvtIsAwake(F, k);
  if (n === LVT_MAX && near && ground && !down && R < 0.10) return aiPress(AI, F, 'HD');
  if (n && near && O.st === 'attack' && O.mv && O.mf < moveOf(O).s && R < 0.07) return aiPress(AI, F, 'HB');
  if (!ground && O.vy > 0 && dist < 150 && O.y < -90 && R < 0.14) return aiPress(AI, F, 'SU');
  // espaço livre: monta a fila
  if (n < 2 && (dist > 210 || down)) {
    if (R < 0.10) return aiPress(AI, F, !has(LVT_SAL) ? 'SN' : !has(LVT_VENENO) ? 'SB' : 'SD');
  }
  if (n < LVT_MAX && dist > 190 && dist < 420 && ground && !has(LVT_ABISMO) && R < 0.05) return aiPress(AI, F, 'SD');
  if (n < LVT_MAX && dist > 160 && dist < 280 && !has(LVT_CORAL) && R < 0.03) return aiPress(AI, F, 'SF');
  return undefined;
}
AI_PLUS.levi = {
  plan: 'poke', range: 140, keep: 250,
  poke: ['L1', 'LF', 'K', 'KF', 'KD'], far: ['SN', 'SD', 'SB'], mid: ['SD', 'HF', 'KF', 'KD'], approach: ['HF', 'KF', 'K'],
  antiAir: ['SU', 'HU', 'LU', 'KU'], counter: 'HB',
  combos: [['L1', 'L2', 'LC'], ['LF', 'LF2', 'LCF'], ['LD', 'LD2', 'LCD'], ['LU', 'LU2', 'LCU'], ['LB', 'LB2', 'LCB'], ['K', 'K2', 'KC'], ['KF', 'KF2', 'KCF'], ['KD', 'KD2', 'KCD'], ['KU', 'KU2', 'KCU'], ['KB', 'KB2', 'KCB'], ['L1', 'L2', 'H'], ['L1', 'L2', 'SF'], ['L1', 'L2', 'HU', 'J', 'JL', 'JK']],
  punish: [['L1', 'L2', 'LC'], ['K', 'K2', 'KC'], ['H'], ['L1', 'L2', 'H'], ['LF', 'LF2', 'LCF']],
  aiHook: lvtAiHook,
};

CHAR_DEFS.levi = LVT_DEF;
