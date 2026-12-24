// IA das plataformas de mão única e da beirada (src/engine/plataformas.js). Chamada por aiInput (src/ai/ai.js) só quando
// a partida tem M.pltS (chave Regras de palco num cenário com plataforma): as outras lutas não sorteiam nada a mais.
//  - pendurada na beirada (qualquer nível): espera um pouco e sobe; nos níveis 6 a 9, com o rival em cima perto da
//    borda, escolhe entre saltar golpeando (ataque aéreo saindo da beirada) e largar para o chão;
//  - nos níveis 6 a 9, livre:
//    * rival em cima e ela embaixo: vai para baixo do topo e sobe com o pulo duplo (persegue);
//    * ela em cima e o rival embaixo, quase debaixo dela: desce pelo topo (↓ + pulo) e ataca caindo; com pouca vida e o
//      rival longe, fica lá em cima (foge, o rival que suba);
//    * caindo do lado de fora perto da borda: segura a direção da borda para a mão alcançar.
// Uma decisão (um sorteio) por oportunidade, pela inteligência do nível.
'use strict';

const PLT_AI = {
  level: 6, every: 50, under: 70, near: 46, chaseMax: 520, dropDx: 150, fleeHp: 0.3, fleeDist: 260,
  hangWait: [14, 40], edgeFoe: 120, airReach: 120,
};

// x de onde subir: debaixo do topo, perto do rival, longe da borda
function pltAiUnder(p, O) { return clamp(O.x, p.x0 + PLT_AI.under, p.x1 - PLT_AI.under); }

// pendurada: sobe, salta golpeando ou larga
function pltAiLedge(AI, M, F, O) {
  const S = M.pltS, h = S.hang[F.slot];
  if (h < 0) return 0;
  const p = S.list[h >> 1], side = h & 1 ? 1 : -1, ex = side > 0 ? p.x1 : p.x0;
  const key = M.frame - F.sf;
  if (AI.pltHangKey !== key) {
    AI.pltHangKey = key;
    const r = aiRand(AI);
    const foeEdge = Math.abs(O.y - p.y) < 4 && Math.abs(O.x - ex) < PLT_AI.edgeFoe;
    AI.pltHangMode = !AI.cfg.iq || AI.cfg.level < PLT_AI.level || !foeEdge ? 'climb' : r < 0.55 ? 'jumpAtk' : 'drop';
    AI.pltHangWait = PLT_AI.hangWait[0] + Math.floor(aiRand(AI) * (PLT_AI.hangWait[1] - PLT_AI.hangWait[0]));
  }
  if (F.sf < AI.pltHangWait) return 0;
  const inB = fwdBit(F);
  if (AI.pltHangMode === 'drop') return IN.DOWN;
  // salta (↑ sem a direção da borda) e já golpeia: o ST.ledge aceita o golpe aéreo saindo dela
  if (AI.pltHangMode === 'jumpAtk') return (M.frame & 1) ? IN.KICK : 0;
  return inB;
}

// rival lá em cima: vai para baixo e sobe com o pulo duplo
function pltAiChase(AI, M, F, O, i) {
  const p = M.pltS.list[i];
  if (Math.abs(O.x - F.x) > PLT_AI.chaseMax) return undefined;
  const tx = pltAiUnder(p, O);
  const key = Math.floor(M.frame / PLT_AI.every) * 8 + i;
  if (AI.pltChaseKey !== key) { AI.pltChaseKey = key; AI.pltChaseGo = aiRand(AI) < 0.2 + AI.cfg.iq * 0.5; }
  if (!AI.pltChaseGo) return undefined;
  if (Math.abs(F.x - tx) > PLT_AI.near) return tx > F.x ? IN.RIGHT : IN.LEFT;
  AI.combo = null;
  const tw = Ff => (Math.abs(tx - Ff.x) > 12 ? (tx > Ff.x ? IN.RIGHT : IN.LEFT) : 0);
  // pulo, solta, segundo pulo no alto do primeiro, e segura para dentro até pousar
  AI.plan = [{ bits: IN.UP, n: 3 }, { bits: 0, n: 13 }, { bits: Ff => IN.UP | tw(Ff), n: 3 }, { bits: tw, n: 24 }];
  return IN.UP;
}

// ela em cima: desce em cima do rival ou fica (foge)
function pltAiTop(AI, M, F, O, i) {
  const p = M.pltS.list[i];
  const dx = Math.abs(O.x - F.x);
  const key = Math.floor(M.frame / PLT_AI.every) * 8 + i;
  if (AI.pltTopKey !== key) { AI.pltTopKey = key; AI.pltTopR = aiRand(AI); }
  // pouca vida e o rival longe lá embaixo: fica no topo (anda para o meio dele)
  if (F.hp < F.hpMax * PLT_AI.fleeHp && dx > PLT_AI.fleeDist && AI.pltTopR < 0.7) {
    const mid = (p.x0 + p.x1) / 2;
    return Math.abs(F.x - mid) > 30 ? (mid > F.x ? IN.RIGHT : IN.LEFT) : 0;
  }
  if (dx < PLT_AI.dropDx && O.y > p.y + 100 && AI.pltTopR < 0.25 + AI.cfg.iq * 0.5) {
    AI.combo = null;
    const atk = charOf(F).moves.JKD ? IN.KICK | IN.DOWN : IN.KICK;
    AI.plan = [{ bits: 0, n: 1 }, { bits: 0, n: 8 }, { bits: atk, n: 2 }, { bits: 0, n: 16 }];
    return IN.DOWN | IN.JUMP;
  }
  return undefined;
}

function pltAi(AI, M, F, O, dist) {
  const S = M.pltS;
  if (!S) return undefined;
  if (F.st === 'ledge') { AI.plan = []; AI.combo = null; return pltAiLedge(AI, M, F, O); }
  if (F.st === 'ledgeUp') { AI.plan = []; AI.combo = null; return 0; }
  if (AI.cfg.level < PLT_AI.level || !AI.cfg.iq) return undefined;
  // caindo do lado de fora, perto de uma borda: a direção dela faz a mão alcançar (e não larga com ↓)
  if (F.st === 'air' && F.vy > 0 && !AI.plan.length) {
    for (const p of S.list) {
      for (const ex of [p.x0, p.x1]) {
        const out = (F.x - ex) * (ex === p.x1 ? 1 : -1);
        if (out > 0 && out < PLT_AI.airReach && F.y > p.y - 40 && F.y < p.y + 240) return ex > F.x ? IN.RIGHT : IN.LEFT;
      }
    }
  }
  if (!aiFree(F) || AI.combo || AI.plan.length) return undefined;
  const fi = S.on[F.slot], oi = S.on[O.slot];
  if (fi < 0 && oi >= 0 && F.y >= -2) return pltAiChase(AI, M, F, O, oi);
  if (fi >= 0 && oi !== fi) return pltAiTop(AI, M, F, O, fi);
  void dist;
  return undefined;
}
