// Sibila, o Oráculo dos Hábitos — a IA (sela quando a carta tem confiança e o rival está perto, gasta a Leitura na
// resposta da carta, risca o caderno quando a carta anda errando), a câmera que enquadra a carta e o cadastro no elenco.
'use strict';

// vontades por quadro livre, medidas no equilíbrio (out/fenomenos/equilibrio.mjs)
//  - seal: ↓ especial com a carta acima de `conf` e o rival até `reach`; bait: a guarda logo depois do selo
//  - spend: a resposta certa para a carta (Lente Alta no pulo, Carta Cortante no recuo, Página Virada no especial)
//  - sign: gastar a Leitura logo depois de um Previsto; erase: mudar a carta quando ela vem errando
const SBL_AI = { seal: 0.1, conf: 0.55, reach: 420, spend: 0.07, sign: 0.14, erase: 0.004 };
const sblAiSkill = cfg => (cfg.level >= 8 ? 1.5 : cfg.level >= 6 ? 1.25 : cfg.level >= 4 ? 1 : 0.6);

// o rival está no meio de um golpe na foto já vista pela reação do nível: hora de defender, não de selar
function sblAiThreat(AI) {
  const n = AI.seen.length;
  if (n < 2) return true;
  return AI.seen[Math.max(0, n - 1 - Math.max(1, AI.cfg.react | 0))].st === 'attack';
}
// o golpe que responde à carta prevista, com Leitura
function sblAiAnswer(F, O, dist) {
  if (F.sblP === SBL_PULO && dist < 170) return 'SU';
  if (F.sblP === SBL_RECUO && dist < 420) return 'SN';
  if (F.sblP === SBL_ESPECIAL && dist > 130 && dist < 260) return 'SF';
  return null;
}
function sblAiHook(AI, M, F, O, dist) {
  if (!aiFree(F) || F.sblRound !== M.round) return undefined;
  const R = () => aiRand(AI), sk = sblAiSkill(AI.cfg);
  if (F.meter >= 100 && dist < 250 && R() < 0.05) return IN.SUPER;
  if (O.koed || O.st === 'down' || O.st === 'getup') return undefined;
  if (F.sblReads > 0) {
    // assinatura: a Leitura gasta em seguida ao Previsto
    if (F.sblClk - F.sblPrevAt < SBL_SIGN && R() < SBL_AI.sign * sk) return aiPress(AI, F, dist < 130 ? 'HB' : dist < 215 ? 'SF' : 'SN');
    const a = sblAiAnswer(F, O, dist);
    if (a && R() < SBL_AI.spend * sk) return aiPress(AI, F, a);
  }
  if (sblAiThreat(AI)) return undefined;
  if (F.sblSealT > 0 || (F.cd.SD || 0) > 0) return undefined;
  if (F.sblP >= 0 && F.sblQ > SBL_AI.conf && dist > 110 && dist < SBL_AI.reach && R() < SBL_AI.seal * sk) return aiPress(AI, F, 'SD');
  if (F.sblMiss > F.sblHits + 2 && dist < 200 && R() < SBL_AI.erase * sk) return aiPress(AI, F, 'SB');
  return undefined;
}

AI_PLUS.sibila = {
  plan: 'poke', range: 190, keep: 240,
  poke: ['LF', 'K', 'L1', 'HF', 'KF'], far: ['SN'], mid: ['SF', 'SN', 'HF', 'LF'], approach: ['SF', 'LF'],
  antiAir: ['SU', 'HU'],
  combos: [['L1', 'L2', 'HU', 'J', 'JL', 'JK', 'JH'], ['K', 'KU', 'J', 'JL', 'JK'], ['L1', 'L2', 'LC'], ['LF', 'LF2', 'LCF'], ['LD', 'LD2', 'LCD'], ['LB', 'LB2', 'LCB'], ['LU', 'LU2', 'LCU'], ['K', 'K2', 'KC'], ['KF', 'KF2', 'KCF'], ['KD', 'KD2', 'KCD'], ['KB', 'KB2', 'KCB']],
  punish: [['L1', 'L2', 'HU', 'J', 'JL', 'JK', 'JH'], ['L1', 'L2', 'LC'], ['HF'], ['K', 'K2', 'KC']],
  aiHook: sblAiHook,
};

// ---------- câmera ----------
// a carta sobre a cabeça do rival entra no enquadramento enquanto existe (o gerente anota onde ele está); só leitura
const SBL_CAM = [[0, 0]];
SBL_DEF.cameraPoints = F => {
  if (!F.sblW || F.sblP < 0) return null;
  SBL_CAM[0][0] = F.sblW.x; SBL_CAM[0][1] = F.sblW.y - 290;
  return SBL_CAM;
};

// ---------- cadastro ----------
CHAR_DEFS.sibila = SBL_DEF;
