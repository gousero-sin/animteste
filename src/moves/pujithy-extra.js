// Pujithy, o Eremita — a IA (planta a luz para disputar a borda, responde aproximações já visíveis, recolhe quando
// precisa perseguir), a câmera que enquadra a lanterna no chão e o cadastro no elenco.
'use strict';

// vontades por quadro livre, medidas no equilíbrio (out/travessia/pujithy/equilibrio.mjs)
//  - place: pousar a luz quando o rival está a um passo da faixa que ela faria; recall: recolher para perseguir
//  - watch: a Vigília contra um golpe já visto que chega dentro da janela que sairia agora
//  - read: a Vigília longa contra um compromisso visível (o rival correndo ou no dash para dentro do alcance, com os
//    dois na luz); andar ou parar não é compromisso (revisão de 15/12/2026: ler o andar custava duas pancadas por
//    resposta)
//  - home: voltar para dentro da própria faixa; edge: folga de leitura da borda
//  - hop: o pulo duplo (pedido do usuário, 15/12/2026) para passar por cima de quem está na meia distância
const PJT_AI = { place: 0.01, recall: 0.05, watch: 0.8, read: 0.08, home: 0.16, edge: 40, hop: 0.006 };
const PJT_AI_COMMIT = new Set(['run', 'dash']);

// o rival como a IA o enxerga: o quadro anterior completo, ou mais antigo pelo atraso de reação do nível (nunca o
// quadro presente). Devolve a foto e quantos quadros ela tem.
function pjtAiSeen(AI) {
  const n = AI.seen.length;
  if (n < 2) return null;
  const age = Math.min(n - 1, Math.max(1, AI.cfg.react | 0));
  return { s: AI.seen[n - 1 - age], age };
}
// quantos quadros faltam, a partir de agora, para o próximo acerto corpo a corpo defensável do golpe visto na foto
// (null se não há): o quadro do golpe na foto mais a idade da foto
function pjtAiIncoming(O, V) {
  const s = V && V.s;
  if (!s || s.st !== 'attack' || !s.mv) return null;
  const mv = charOf(O).moves[s.mv], mf = s.mf + V.age;
  if (!mv || mv.proj) return null;
  for (const h of mv.hits) {
    if (h.f + h.n <= mf) continue;
    if (h.unblock || h.grab) return null;
    return Math.max(0, h.f - mf);
  }
  return null;
}
// nível alto lê melhor (a configuração do nível chega pronta; o `level` dela é o número de 1 a 9)
const pjtAiSkill = cfg => (cfg.level >= 8 ? 1.5 : cfg.level >= 6 ? 1.25 : cfg.level >= 4 ? 1 : 0.6);
// a Vigília: contra o golpe já visto, ou contra a corrida/dash visível com os dois na luz (janela longa). A janela
// abre no quadro 5 da Vigília, que começa no quadro seguinte ao aperto: o golpe tem de chegar de 6 em diante.
function pjtAiWatch(AI, M, F, O, dist, sk) {
  const R = () => aiRand(AI), V = pjtAiSeen(AI), long = pjtWindowFor(M, F, O);
  if (!V) return undefined;
  const inc = pjtAiIncoming(O, V);
  if (inc !== null && dist < 260) {
    const close = long ? 12 : 7;
    if (inc >= 6 && inc <= close + 1 && R() < Math.min(0.95, PJT_AI.watch * sk * (long ? 1.6 : 0.7))) return aiPress(AI, F, 'SB');
    return undefined;
  }
  if (!long || !PJT_AI_COMMIT.has(V.s.st)) return undefined;
  const reach = moveReach(charOf(O), 'L1') + 90, toward = sgn(F.x - V.s.x) * (O.x - V.s.x) >= 0;
  if (dist < reach && toward && R() < PJT_AI.read * sk) return aiPress(AI, F, 'SB');
  return undefined;
}
// o rival está atacando (pela foto vista): nenhum plano de andar ou parar começa por cima de um golpe
const pjtAiThreat = AI => { const V = pjtAiSeen(AI); return !V || V.s.st === 'attack'; };
function pjtAiHook(AI, M, F, O, dist) {
  if (!aiFree(F) || F.pjtRound !== M.round) return undefined;
  const R = () => aiRand(AI), sk = pjtAiSkill(AI.cfg);
  if (F.meter >= 100 && dist < 250 && R() < 0.05) return IN.SUPER;
  const watch = pjtAiWatch(AI, M, F, O, dist, sk);
  if (watch !== undefined) return watch;
  if (pjtAiThreat(AI)) return undefined;
  // o pulo duplo por cima de quem está na meia distância: cai do outro lado com o chute aéreo (ou só passa)
  if (dist > 200 && dist < 380 && R() < PJT_AI.hop) {
    const fwd = O.x > F.x ? IN.RIGHT : IN.LEFT;
    AI.plan = [{ bits: IN.UP | fwd, n: 2 }, { bits: fwd, n: 10 }, { bits: IN.UP | fwd, n: 2 }, { bits: fwd, n: 7 },
      { bits: (F2, O2) => (Math.abs(O2.x - F2.x) < 120 && O2.y - F2.y > 40 ? IN.KICK : 0), n: 2 }];
    return 0;
  }
  if (F.pjtMode === PJT_HAND) {
    // planta para disputar a borda: o rival a um passo de entrar na faixa que a luz no chão faria
    if (dist > 150 && dist < PJT_R_FIXED + 260 && R() < PJT_AI.place) return aiPress(AI, F, 'SD');
    return undefined;
  }
  const inMine = Math.abs(F.x - F.pjtCx) <= PJT_R_FIXED, foeIn = Math.abs(O.x - F.pjtCx) <= PJT_R_FIXED + PJT_AI.edge;
  // obrigado a perseguir: o rival saiu longe da luz e ele teria de andar devagar fora dela
  if (!foeIn && Math.abs(O.x - F.pjtCx) > PJT_R_FIXED + 220 && dist > 240 && F.pjtAge < 200 && R() < PJT_AI.recall) return aiPress(AI, F, 'SD');
  // fora da própria faixa com o rival perto da luz: volta para dentro dela
  if (!inMine && foeIn && dist > 160 && R() < PJT_AI.home) {
    const toward = F.pjtCx > F.x ? IN.RIGHT : IN.LEFT;
    AI.plan = [{ bits: toward, n: 8 }];
    return toward;
  }
  // dentro da luz com o rival rondando a borda: espera nela em vez de sair andando atrás
  if (inMine && foeIn && dist > 200 && R() < PJT_AI.home * 0.5) { AI.plan = [{ bits: 0, n: 6 }]; return 0; }
  return undefined;
}

AI_PLUS.pujithy = {
  // o cajado alcança longe: fica perto da ponta dele e cutuca com o que chega lá (LD, HF, SN, HD); os cutucões de
  // ~110 u (L1, K, LF) ficam para os combos de perto. Pousar a luz é decisão do gancho, não sorteio de longe.
  plan: 'poke', range: 230, keep: 250,
  poke: ['LD', 'HF', 'SN', 'LD', 'HD'], far: ['SN'], mid: ['LD', 'SN', 'HF', 'HD'], approach: ['LF', 'LD', 'KF'],
  antiAir: ['SU', 'HU'],
  combos: [['LD', 'LD2', 'LCD'], ['LD', 'LD2', 'LCD'], ['HF'], ['LB', 'LB2', 'LCB'], ['L1', 'L2', 'LC'], ['K', 'K2', 'KC'],
    ['LF', 'LF2', 'LCF'], ['KD', 'KD2', 'KCD']],
  punish: [['L1', 'L2', 'LC'], ['K', 'K2', 'KC'], ['KB', 'KB2', 'KCB'], ['HF'], ['L1', 'L2', 'H'], ['LF', 'LF2', 'LCF']],
  aiHook: pjtAiHook,
};

// ---------- câmera ----------
// a lanterna no chão entra no enquadramento (src/engine/camera.js conta até 420 u do Pujithy); só leitura do estado
const PJT_CAM = [[0, -40]];
PJT_DEF.cameraPoints = F => {
  if (F.pjtMode !== PJT_FLOOR) return null;
  PJT_CAM[0][0] = F.pjtCx;
  return PJT_CAM;
};

// ---------- cadastro ----------
CHAR_DEFS.pujithy = PJT_DEF;
