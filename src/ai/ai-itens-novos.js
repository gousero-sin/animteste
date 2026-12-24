// IA dos itens novos (níveis 6 a 9; ver src/engine/itens-novos.js). Sem estado próprio fora de AI.itn (números).
//   - usa cada item com critério: gancho na distância da corrente (alto contra quem pula), guarda-chuva para pular e
//     planar até cair em cima com o golpe descendo, bao longe do rival e com vida faltando, fumaça para sair de perto,
//     rede contra quem está no chão a meia distância, bola de longe;
//   - reage: sai da rede apertando botões, pula a rede que vem, guarda no gancho, corre para punir quem come e, com o
//     rival escondido na fumaça, mira onde o viu por último (a IA não enxerga através da fumaça).
// Carrega depois de src/ai/ai.js, ai-brain.js e src/engine/itens.js (embrulha aiInput e itmAi).
'use strict';

const ITN_AI_MASH = [IN.LIGHT, IN.KICK, IN.HEAVY, IN.SPECIAL];

function itnAiOn(AI, M) {
  return !!(M.itn && AI.cfg && AI.cfg.level >= ITM_AI_LEVEL && !AI.noItems);
}

// preso na rede: aperta botões (cada nível num ritmo; a borda de cada aperto é o que conta)
function itnAiNet(AI, M, F) {
  const every = Math.max(2, 11 - AI.cfg.level);
  const k = (AI.t / every) | 0;
  if (AI.t % every) return 0;
  return ITN_AI_MASH[k % ITN_AI_MASH.length];
}

// no ar com o guarda-chuva: segura ↑ para planar e, por cima do rival, mergulha com o Pesado
function itnAiGlide(AI, M, F, O) {
  const pr = itmHeld(M, F.slot);
  if (!pr || pr.itmUse !== 'glide' || F.st !== 'air') return undefined;
  const dx = (O.x - F.x) * F.face, h = O.y - F.y;
  if (M.itm.cd[F.slot] <= 0 && dx > -20 && dx < 170 && h > 90 && O.hp > 0 && aiRand(AI) < 0.25 + 0.08 * AI.cfg.level) return IN.HEAVY;
  if (F.vy > 0 && pr.itnGlide > 0) return IN.UP | (dx > 40 ? fwdBit(F) : 0);
  return undefined;
}

// o rival come, planeia ou joga: o que fazer contra cada uso novo
function itnAiRespect(AI, M, F, O, dist) {
  const R = () => aiRand(AI), act = M.itm.act[O.slot], fwd = fwdBit(F), back = backBit(F);
  if (O.st === 'itmUse' && act && O.sf >= Math.max(0, AI.cfg.react | 0)) {
    // comendo na frente: corre e pune antes da cura
    if (act.use === 'eat' && !act.broke && act.rel - O.sf > 6) {
      const data = AI_DATA[F.char] || AI_DATA.ice;
      if (dist < data.range + 40 && R() < 0.5 + AI.cfg.punish) return aiStartCombo(AI, M, F, O, aiRoute(AI, F, data.punish));
      if (dist < 520) return fwd;
    }
    // gancho saindo: guarda (só puxa um pouco) ou sai do alcance
    if (act.use === 'hook' && O.sf < act.a0 && dist < act.reach + 30) {
      if (F.y >= -2 && R() < AI.cfg.block + 0.25) { AI.blockUntil = M.frame + (act.a1 - O.sf) + 3; return IN.BLOCK; }
      return back;
    }
  }
  for (const pr of M.props) {
    if (pr.dead || pr.thrownBy !== O.slot || !pr.itnFly) continue;
    const coming = sgn(F.x - pr.x) === sgn(pr.vx) && Math.abs(pr.x - F.x) < 300;
    if (!coming) continue;
    // a rede não se defende: pula por cima
    if (pr.itnFly === 'net' && F.y >= -2 && aiFree(F) && R() < 0.35 + 0.08 * AI.cfg.level) { AI.plan = [{ bits: IN.UP, n: 3 }]; return IN.UP; }
  }
  return undefined;
}

function itnAiUse(AI, M, F, O, dist, pr) {
  const R = () => aiRand(AI), lv = AI.cfg.level, fwd = fwdBit(F), back = backBit(F);
  const press = (bits, tail = 6) => { AI.plan = [{ bits, n: 2 }, { bits: 0, n: tail }]; return bits; };
  const oGround = O.y > -40, oFree = O.hp > 0 && !(O.inv > 0);
  switch (pr.itmUse) {
    case 'hook': {
      if (oFree && O.y < -150 && O.y > ITN_HOOK.topH + 40 && dist > 120 && dist < ITN_HOOK.reachH - 30 && R() < 0.12 * (lv - 4)) return press(IN.HEAVY | IN.UP);
      if (oFree && oGround && dist > 170 && dist < ITN_HOOK.reachL - 30 && R() < 0.05 * (lv - 4)) return press(IN.HEAVY);
      if (dist > ITN_HOOK.reachL && dist < ITN_HOOK.reachL + 200 && R() < 0.4) return fwd;
      return undefined;
    }
    case 'glide': {
      // perto: a estocada de sempre; meia distância: pula para planar e cair em cima
      const reach = itmSwingReach(pr);
      if (oFree && dist < reach - 12 && R() < 0.2 + 0.05 * lv) return press(IN.HEAVY);
      if (dist > 260 && dist < 520 && aiFree(F) && R() < 0.02 * (lv - 4)) { AI.plan = [{ bits: IN.UP | fwd, n: 3 }]; return IN.UP | fwd; }
      return undefined;
    }
    case 'eat': {
      // não come na cara do rival: só longe, com ele sem vir e faltando vida
      const coming = Math.abs(O.vx) > 300 && sgn(O.vx) === sgn(F.x - O.x);
      const hurt = F.hpMax - F.hp >= 8, downed = O.st === 'down' || O.st === 'knockdown' || O.st === 'koDown';
      if (hurt && ((dist > 360 && !coming && aiFree(O)) || (downed && dist > 200)) && R() < 0.06 * (lv - 4)) return press(IN.HEAVY, 4);
      if (hurt && dist < 360 && R() < 0.3) return back;
      return undefined;
    }
    case 'smoke': {
      // aperto (perto e perdendo, ou encurralado): some e sai de perto
      const cornered = Math.abs(F.x) > ARENA.half - 220 && sgn(F.x) === sgn(F.x - O.x);
      const losing = F.hp / F.hpMax < O.hp / O.hpMax - 0.1;
      if (dist < 260 && (cornered || losing) && R() < 0.08 * (lv - 4)) {
        AI.plan = [{ bits: IN.HEAVY, n: 2 }, { bits: 0, n: ITN_SMOKE.len }, { bits: cornered ? fwd : back, n: 40 }];
        return IN.HEAVY;
      }
      return undefined;
    }
    case 'net': {
      if (oFree && oGround && dist > 200 && dist < 620 && aiFree(O) && R() < 0.05 * (lv - 4)) return press(dist > 420 ? IN.HEAVY | IN.UP : IN.HEAVY, 8);
      return undefined;
    }
    case 'ball': {
      if (oFree && dist > 240 && dist < 820 && R() < 0.05 * (lv - 4)) return press(dist > 520 ? IN.HEAVY | IN.UP : IN.HEAVY, 8);
      return undefined;
    }
  }
  return undefined;
}

const itnAiBase = itmAi;
itmAi = function (AI, M, F, O, dist) {
  if (itnAiOn(AI, M) && M.itm.on) {
    const r = itnAiRespect(AI, M, F, O, dist);
    if (r !== undefined) return r;
    const pr = itmHeld(M, F.slot);
    if (pr && ITN_USE_SET.has(pr.itmUse)) return itnAiUse(AI, M, F, O, dist, pr);
  }
  return itnAiBase(AI, M, F, O, dist);
};

// rede e mergulho fora do neutro; fumaça: a IA vê o rival onde ele sumiu
const itnAiInputBase = aiInput;
aiInput = function (AI, M) {
  if (!M.itn || M.phase !== 'fight' || M.cine || M.freeze) return itnAiInputBase(AI, M);
  const F = M.fighters[AI.slot], O = M.fighters[1 - AI.slot];
  if (F.st === 'itnNet') { AI.t++; AI.plan.length = 0; AI.combo = null; return itnAiNet(AI, M, F); }
  if (itnAiOn(AI, M) && !AI.plan.length) {
    const g = itnAiGlide(AI, M, F, O);
    if (g !== undefined) { AI.t++; return g; }
  }
  if (!itnHidden(M, O.slot)) return itnAiInputBase(AI, M);
  const x = O.x;
  O.x = M.itn.ghost[O.slot];
  try { return itnAiInputBase(AI, M); } finally { O.x = x; }
};
