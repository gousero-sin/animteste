// IA do oponente: lê o estado da luta com atraso de reação e gera a mesma máscara de entrada
// que um jogador. Três estilos: agressiva (pressiona e faz combos), defensiva (apara e pune)
// e caótica (imprevisível). Cada personagem tem um plano de jogo próprio (zoneador, investida,
// agarrador) descrito em AI_DATA. Determinística: usa gerador próprio com semente.
'use strict';

const AI_STYLES = {
  aggressive: { name: 'Agressiva', react: 13, aggr: 0.9, block: 0.3, guard: 0.15, parry: 0.06, evade: 0.08, confirm: 0.85, jumpIn: 0.16, zone: 0.45, punish: 0.75, antiAir: 0.45, dash: 0.6, idle: 0.04, superUse: 0.8 },
  defensive: { name: 'Defensiva', react: 9, aggr: 0.35, block: 0.55, guard: 0.6, parry: 0.42, evade: 0.12, confirm: 0.75, jumpIn: 0.04, zone: 0.8, punish: 0.95, antiAir: 0.8, dash: 0.2, idle: 0.2, superUse: 0.6 },
  chaotic: { name: 'Caótica', react: 16, aggr: 0.65, block: 0.25, guard: 0.15, parry: 0.14, evade: 0.25, confirm: 0.5, jumpIn: 0.3, zone: 0.6, punish: 0.5, antiAir: 0.35, dash: 0.6, idle: 0.08, superUse: 0.9, random: 0.35 },
};

// plano de jogo e rotas de cada personagem
Object.assign(AI_DATA, {
  ice: {
    plan: 'zoner', range: 150, keep: 330, poke: ['L1', 'K', 'KD'], far: ['SN', 'SD'], mid: ['SD', 'SF'], approach: ['SF'], antiAir: ['HU', 'SU'],
    combos: [['L1', 'L2', 'H'], ['L1', 'L2', 'HU', 'J', 'JL', 'JK', 'JH'], ['K', 'HF'], ['L1', 'L2', 'SF'], ['L1', 'K', 'SD'], ['L1', 'L2', 'K', 'SN']],
    punish: [['L1', 'L2', 'HU', 'J', 'JL', 'JK', 'JH'], ['H'], ['L1', 'L2', 'SF']],
  },
  storm: {
    plan: 'poke', range: 220, keep: 260, poke: ['L1', 'L1', 'KD', 'K', 'HF'], far: ['SD'], mid: ['SF', 'HF', 'SD'], approach: ['SF'], antiAir: ['HU', 'SN'], reflect: 'SN',
    combos: [['L1', 'L2', 'H'], ['L1', 'L2', 'HU', 'J', 'JL', 'JK', 'JH'], ['K', 'HF'], ['L1', 'L2', 'SF'], ['L1', 'SD']],
    punish: [['L1', 'L2', 'HU', 'J', 'JL', 'JK', 'JH'], ['HF'], ['L1', 'L2', 'SF']],
  },
});

// golpes novos de cada personagem entram nas rotas da IA
for (const id in AI_PLUS) Object.assign(AI_DATA[id] || (AI_DATA[id] = {}), AI_PLUS[id]);
// sequências de leve e chute por direção (etapa 1 › etapa 2 › combo fluido) entram nas rotas de todos
for (const id in AI_DATA) {
  const strings = Object.keys(STRING_NEXT).filter(s => s !== 'L1').map(s => [s, STRING_NEXT[s], STRING_FIN[s]]);
  AI_DATA[id].combos = (AI_DATA[id].combos || []).concat(strings);
}

const AI_REACT_MIN = 4; // nem o Lendário reage antes disso: sempre sobra brecha

function aiConfig(style, level) {
  // o nível pode vir pelo nome ou como configuração própria (usado nas medições de equilíbrio)
  const S = AI_STYLES[style] || AI_STYLES.aggressive, key = aiLevelKey(level), L = (level && typeof level === 'object') ? Object.assign({}, AI_LEVELS[key], level) : AI_LEVELS[key];
  const parry = Math.min(0.5, S.parry * L.parry);
  return Object.assign({}, S, {
    level: key,
    react: Math.max(AI_REACT_MIN, S.react + L.react),
    parry,
    // acima do estilo, bloqueio + aparo + esquiva param em 95% (sempre sobra alguma brecha);
    // abaixo, o bloqueio só cai. O Normal é o próprio estilo.
    block: L.def > 1 ? Math.max(S.block, Math.min(0.95 - parry - S.evade, S.block * L.def)) : S.block * L.def,
    guard: Math.min(0.9, S.guard * L.def),
    confirm: Math.min(0.99, S.confirm * L.confirm),
    punish: Math.min(1, S.punish * L.punish),
    antiAir: Math.min(1, S.antiAir * L.antiAir),
    dash: S.dash * L.mob, jumpIn: S.jumpIn * L.mob,
    combo: L.combo, tech: L.tech, best: L.best, blockGo: L.blockGo, sharp: !!L.sharp,
    hesit: L.hesit || 0, flail: L.flail || 0, iq: L.iq || 0,
  });
}

function createAI(slot, style, seed, level) {
  return {
    slot, style, cfg: aiConfig(style, level),
    rs: { s: (seed || 99) * 7919 + slot * 31 }, t: 0,
    seen: [], plan: [], combo: null, cd: 0, parryAt: -1, blockUntil: -1, reacted: -1,
    // cérebro dos níveis altos (ai-brain.js): o que aprendeu do oponente fica de um round para o outro
    model: aiNewModel(), starters: {}, lastStart: null, focusT: 0, focused: false, okiMove: null, projRef: null,
  };
}

// dano estimado de uma rota (níveis altos escolhem a rota que mais machuca)
function routeDamage(C, route) {
  let d = 0;
  for (const id of route) { const mv = C.moves[id]; if (mv) for (const h of mv.hits) d += h.dmg; }
  return d;
}
function aiRoute(AI, F, routes) {
  if (AI.cfg.best && aiRand(AI) < AI.cfg.best) {
    const C = charOf(F);
    // com o cérebro ligado, o dano pesa junto com o quanto a abertura vem entrando neste oponente
    const worth = r => routeDamage(C, r) * (AI.cfg.iq ? aiStarterOdds(AI, r[0]) : 1);
    return routes.reduce((a, b) => (worth(b) > worth(a) ? b : a), routes[0]);
  }
  return aiPick(AI, routes);
}

function aiRand(AI) { return srand(AI.rs); }
function aiPick(AI, arr) { return arr[Math.floor(aiRand(AI) * arr.length) % arr.length]; }

// alcance horizontal aproximado de um golpe (maior extensão das hitboxes + deslocamento)
function moveReach(C, id) {
  const mv = C.moves[id];
  if (!mv) return 0;
  if (mv._reach !== undefined) return mv._reach;
  let r = 0;
  for (const h of mv.hits) for (const fr of h.boxes) for (const b of fr) r = Math.max(r, b[0] + b[2]);
  if (mv.vel) { let d = 0; for (let f = 0; f < mv.s + mv.a; f++) d += Math.max(0, velAt(mv.vel, f)) * DT; r += d; }
  if (mv.proj) r = 900;
  mv._reach = r;
  return r;
}

// botões necessários para um golpe (relativos à direção do lutador)
function slotBits(F, id) {
  const f = fwdBit(F), b = backBit(F);
  if (STRING_SLOT[id]) id = STRING_SLOT[id]; // etapa 2 e combo fluido: a mesma entrada da etapa 1
  switch (id) {
    case 'L1': case 'L2': case 'L3': case 'JL': case 'LC': return IN.LIGHT;
    case 'LF': return IN.LIGHT | f;
    case 'LB': return IN.LIGHT | b;
    case 'LU': return IN.LIGHT | IN.UP;
    case 'LD': case 'JLD': return IN.LIGHT | IN.DOWN;
    case 'HD': case 'JHD': return IN.HEAVY | IN.DOWN;
    case 'HB': return IN.HEAVY | b;
    case 'KF': return IN.KICK | f;
    case 'KB': return IN.KICK | b;
    case 'KU': return IN.KICK | IN.UP;
    case 'JKD': return IN.KICK | IN.DOWN;
    case 'JSD': return IN.SPECIAL | IN.DOWN;
    case 'H': case 'JH': return IN.HEAVY;
    case 'HF': return IN.HEAVY | f;
    case 'HU': return IN.HEAVY | IN.UP;
    case 'K': case 'JK': return IN.KICK;
    case 'KD': return IN.KICK | IN.DOWN;
    case 'SN': case 'JS': return IN.SPECIAL;
    case 'SF': return IN.SPECIAL | f;
    case 'SB': return IN.SPECIAL | b;
    case 'SD': return IN.SPECIAL | IN.DOWN;
    case 'SU': return IN.SPECIAL | IN.UP;
    case 'X': case 'JX': return IN.SUPER;
    default: return 0;
  }
}

function aiFree(F) { return ['idle', 'walk', 'run', 'land', 'block', 'brake', 'parry'].includes(F.st); }
function oppRecovering(O) {
  if (['parried', 'gbreak', 'frozen', 'thaw'].includes(O.st)) return true;
  if (O.st === 'hitstun' && O.stunT - O.sf > 14) return true;
  if (O.st === 'attack' && O.mv) { const mv = moveOf(O); return mv && O.mf > mv.s + mv.a + 2 && mv.total - O.mf > 10; }
  return false;
}
function ownProjectiles(M, slot) { return M.projectiles.some(P => P.owner === slot && !PROJ[P.type].solid); }

function aiPress(AI, F, id) {
  const bits = slotBits(F, id);
  AI.plan = [{ bits, n: 2 }, { bits: 0, n: 5 }];
  return bits;
}

function aiStartCombo(AI, M, F, O, route) {
  AI.combo = { route: route.filter(id => id === 'J' || charOf(F).moves[id]), i: 0, pressT: -99 };
  return aiComboStep(AI, M, F, O);
}

function aiInput(AI, M) {
  const F = M.fighters[AI.slot], O = M.fighters[1 - AI.slot];
  if (M.phase !== 'fight' || M.cine || M.freeze) { AI.plan.length = 0; AI.combo = null; return 0; }
  AI.t++;
  const cfg = AI.cfg, C = charOf(F), data = AI_DATA[F.char] || AI_DATA.ice;
  AI.seen.push({ st: O.st, mv: O.mv, mf: O.mf, x: O.x, y: O.y, aseq: O.aseq });
  if (AI.seen.length > 40) AI.seen.shift();
  if (cfg.iq) { aiObserve(AI, F, O); aiScoreStarter(AI, F); }
  // golpe que o oponente repete é lido com metade do atraso, como quem já esperava por ele
  const reactNow = cfg.iq && aiIsHabit(AI, O.st === 'attack' ? O.mv : null) ? Math.ceil(cfg.react / 2) : cfg.react;
  const Od = AI.seen[Math.max(0, AI.seen.length - 1 - reactNow)];
  const dist = Math.abs(O.x - F.x);
  const fwd = fwdBit(F), back = backBit(F);
  const R = () => aiRand(AI);

  // ---- ações agendadas ----
  if (AI.parryAt >= 0) {
    if (M.frame >= AI.parryAt) { AI.parryAt = -1; AI.blockUntil = M.frame + 8; return IN.BLOCK; }
    return 0;
  }
  if (AI.blockUntil > M.frame) {
    if (F.st === 'block' || F.st === 'blockstun' || aiFree(F)) {
      if (cfg.iq) {
        // dentro da guarda, só sai quando o que cabe no tempo dele acerta de verdade
        if (F.st === 'block') {
          const bits = aiSmartPunish(AI, M, F, O, data, dist, Od);
          if (bits !== undefined) { AI.blockUntil = -1; return bits; }
        }
      } else if (oppRecovering(O) && dist < data.range + 90 && R() < cfg.punish) { AI.blockUntil = -1; return aiStartCombo(AI, M, F, O, aiRoute(AI, F, data.punish)); }
      // níveis 6 a 9: guarda parada perto de agarrador é o que ele quer (ai-brain.js)
      const wary = cfg.iq ? aiGrabWary(AI, M, F, O, dist) : undefined;
      if (wary !== undefined) { AI.blockUntil = -1; return wary; }
      return IN.BLOCK;
    }
    AI.blockUntil = -1;
  }
  // regra de palco (níveis 6 a 9): a onda da Arrebentação chegando passa na frente do plano em andamento
  if (M.ruleId && cfg.iq) {
    const bits = aiStageRule(AI, M, F, O, dist, true);
    if (bits !== undefined) return bits;
  }
  // elementos fixos do cenário (níveis 6 a 9): sai de baixo do lustre caindo, do barril aceso e do gêiser que avisa
  if (M.fixS && cfg.iq) {
    const bits = aiFixtureDodge(AI, M, F, O, dist);
    if (bits !== undefined) return bits;
    // e usa o canhão e a alavanca contra o rival quando a peça está entre os dois (src/engine/fixos-novos.js)
    const use = aiFixtureUse(AI, M, F, O);
    if (use !== undefined) return use;
  }
  // cordas, tirolesa e pêndulo (src/ai/ai-cordas.js): pendurada decide sempre; no chão, só nos níveis 6 a 9
  if (M.crdS && typeof crdAi === 'function') {
    const bits = crdAi(AI, M, F, O, dist);
    if (bits !== undefined) return bits;
  }
  // plataformas e beirada (src/ai/ai-plataformas.js): pendurada decide sempre; subir, descer e fugir nos níveis 6 a 9
  if (M.pltS && typeof pltAi === 'function') {
    const bits = pltAi(AI, M, F, O, dist);
    if (bits !== undefined) return bits;
  }
  // obstáculos e paredes com efeito (níveis 6 a 9, src/engine/obstaculos.js): passa pela barricada, se esconde atrás
  // da coluna, sai de baixo dela tombando e sai da parede perigosa e do beiral rachado
  if (M.obsS && cfg.iq && typeof obsAiStep === 'function') {
    const bits = obsAiStep(AI, M, F, O, dist);
    if (bits !== undefined) return bits;
  }
  // A segunda entrada de Mei vem durante o próprio preparo; a linha de Qiu é um aviso de chão.
  if (F.char === "bianlian") {
    if (F.st === "parried" && AI.blnLastParry !== F.aseq) {
      AI.blnLastParry = F.aseq;
      AI.blnParries = (AI.blnParries || 0) + 1;
    }
    const prep = travessiaAiPrep(AI, F, O, dist);
    if (prep !== undefined) return prep;
  }
  if (O.char === "weiqi") {
    const response = wqiAiRespond(AI, F, O);
    if (response !== undefined) return response;
  }
  if (AI.combo) return aiComboStep(AI, M, F, O);
  if (AI.plan.length) {
    const step = AI.plan[0];
    if (--step.n <= 0) AI.plan.shift();
    return typeof step.bits === 'function' ? step.bits(F, O) : step.bits;
  }
  if (AI.cd > 0) { AI.cd--; return 0; }

  // ---- fora do neutro ----
  if (!aiFree(F)) {
    const toward = O.x > F.x ? IN.RIGHT : IN.LEFT;
    // na parede: pula dela (às vezes já golpeando quem vem atrás)
    if (F.st === 'wall') {
      if (dist < 180 && R() < 0.2) return aiPick(AI, [IN.KICK, IN.HEAVY]);
      return R() < 0.18 + cfg.aggr * 0.1 ? IN.UP : 0;
    }
    if (F.st === 'air') {
      if (F.wall && R() < 0.1 + cfg.random * 0.2) return IN.UP;
      // por cima do oponente: mergulho com ↓
      if (O.y - F.y > 110 && Math.abs(O.x - F.x) < 170 && R() < 0.12) {
        const id = aiPick(AI, ['JKD', 'JHD', 'JLD', 'JSD']);
        if (C.moves[id]) return slotBits(F, id);
      }
      // longe: dash no ar para chegar junto
      if (dist > 240 && F.sf > 4 && F.airDash < (C.stats.airDashes || 1) && R() < cfg.dash * 0.06) return IN.DASH | toward;
    }
    if (F.st === 'air' && dist < 170 && Math.abs((O.y - 60) - F.y) < 160 && R() < 0.35) return aiPick(AI, [IN.KICK, IN.HEAVY, IN.LIGHT]);
    if (F.st === 'juggle' && (F.sf >= F.stunT || (F.y > -60 && F.vy > 0))) return R() < cfg.tech ? IN.BLOCK : 0;
    if (F.st === 'down' && F.sf > 9 && R() < 0.08) return R() < 0.5 ? IN.LEFT : IN.RIGHT;
    return 0;
  }

  // ---- níveis baixos: hesitam e às vezes apertam qualquer coisa ----
  if (cfg.hesit && R() < cfg.hesit) return 0;
  if (cfg.flail && R() < cfg.flail) return aiFlail(AI, F);

  // ---- regra de palco e agarrador (níveis 6 a 9; sem regra e sem agarrador, nada muda) ----
  if (cfg.iq) {
    const bits = M.ruleId ? aiStageRule(AI, M, F, O, dist, false) : undefined;
    if (bits !== undefined) return bits;
    const wary = aiGrabWary(AI, M, F, O, dist);
    if (wary !== undefined) return wary;
    // itens do cenário (src/engine/itens.js, níveis 6 a 9 e só com itens ligados): pegar, usar, fugir e punir
    if (M.itm && M.itm.on) {
      const item = itmAi(AI, M, F, O, dist);
      if (item !== undefined) return item;
    }
  }

  // ---- mecânica própria: o lutador pode decidir antes do resto (undefined = segue o plano normal) ----
  if (data.aiHook) {
    const bits = data.aiHook(AI, M, F, O, dist);
    if (bits !== undefined && bits !== null) return bits;
  }

  // ---- supremo ----
  if (cfg.iq) {
    if (aiSmartSuper(AI, F, O, C, dist, Od)) return IN.SUPER;
  } else if (F.meter >= 100 && C.moves.X) {
    const good = oppRecovering(O) || (dist < moveReach(C, 'X') * 0.8 && R() < 0.02);
    if (good && R() < cfg.superUse * 0.5) return IN.SUPER;
  }

  // ---- defesa contra golpe (com atraso de reação) ----
  if (Od.st === 'attack' && Od.mv && O.st === 'attack' && AI.reacted !== O.aseq) {
    const OC = charOf(O), omv = OC.moves[O.mv];
    if (omv && dist < moveReach(OC, O.mv) + 60 && O.mf < omv.s + omv.a) {
      AI.reacted = O.aseq;
      const nextHit = omv.hits.filter(h => h.f >= O.mf).map(h => h.f)[0];
      const toActive = (nextHit !== undefined ? nextHit : omv.s) - O.mf;
      // o que não se bloqueia: de nada adianta a guarda, sai do caminho
      if (cfg.iq && omv.hits.some(h => h.unblock || h.grab)) {
        const bits = aiDodgeUnblockable(AI, F, toActive);
        if (bits !== undefined) return bits;
      }
      // guarda quase quebrando: troca bloqueio por aparo sempre que der
      const r = cfg.iq && F.stamina < AI_LOW_GUARD ? R() * 0.6 : R();
      // esquiva própria (Retrocesso): só com a recarga pronta e quando ela adianta alguma coisa
      if (data.dodge && !(F.cd[data.dodge] > 0) && (!data.dodgeIf || data.dodgeIf(F, O)) && R() < (data.dodgeK || 0.3)) return aiPress(AI, F, data.dodge);
      if (toActive > PARRY_WIN + 1) {
        // no Mestre o aparo cai sempre dentro da janela; nos outros níveis há imprecisão
        if (r < cfg.parry) { AI.parryAt = M.frame + Math.max(0, toActive - (cfg.sharp ? 2 : 3 + Math.floor(R() * 3))); return 0; }
        if (r < cfg.parry + cfg.block) { AI.blockUntil = M.frame + (omv.total - O.mf) + 4; return IN.BLOCK; }
        // armadura de super: troca o golpe pelo próprio pesado blindado
        if (data.armor && r < cfg.parry + cfg.block + 0.25) return aiPress(AI, F, aiPick(AI, data.armor));
        if (r < cfg.parry + cfg.block + cfg.evade) {
          if (R() < 0.5) { AI.plan = [{ bits: back, n: 2 }, { bits: 0, n: 2 }, { bits: back, n: 2 }]; return 0; }
          AI.plan = [{ bits: IN.UP | back, n: 3 }, { bits: back, n: 10 }];
          return 0;
        }
        if (data.counter && C.moves[data.counter] && R() < 0.3) return aiPress(AI, F, data.counter);
      } else if (r < cfg.parry * 0.6) {
        return IN.BLOCK; // reação no limite: só o aparo salva
      }
    }
  }

  // ---- projéteis vindo ----
  const threat = M.projectiles.find(P => {
    const pd = PROJ[P.type];
    if (P.owner !== O.slot || pd.solid || (pd.active && !pd.active(P) && P.t > 30)) return false;
    return Math.abs(P.x - F.x) < 340 && (P.vx === 0 || sgn(F.x - P.x) === sgn(P.vx));
  });
  if (threat && cfg.iq) {
    const bits = aiSmartProjectile(AI, M, F, O, data, threat, dist);
    if (bits !== undefined) return bits;
  } else if (threat && R() < 0.12) {
    const r = R();
    if (data.reflect && C.moves[data.reflect] && !(F.cd[data.reflect] > 0) && (!data.reflectIf || data.reflectIf(threat)) && r < (data.reflectK || 0.3)) return aiPress(AI, F, data.reflect);
    if (r < cfg.parry * 0.7) { AI.parryAt = M.frame + 1; return 0; }
    if (r < 0.55) { AI.blockUntil = M.frame + 16; return IN.BLOCK; }
    AI.plan = [{ bits: IN.UP | fwd, n: 3 }, { bits: fwd, n: 14 }, { bits: IN.KICK, n: 2 }];
    return 0;
  }

  // ---- poder 3D perto (src/matrix/mx-world.js): aparo no tempo, bloqueio ou saída para trás ----
  if (mxAll(M).length) {
    const near = mxDanger(M, F.slot);
    if (near.d < 64 && R() < 0.05 + cfg.parry * 0.2) {
      const r = R();
      if (r < cfg.parry * 0.5) { AI.parryAt = M.frame + 1; return 0; }
      if (r < 0.75) { AI.blockUntil = M.frame + 12; return IN.BLOCK; }
      AI.plan = [{ bits: IN.DASH | (near.E.x >= F.x ? IN.LEFT : IN.RIGHT), n: 2 }, { bits: 0, n: 6 }];
      return 0;
    }
  }

  // ---- punição ----
  if (cfg.iq) {
    const bits = aiSmartPunish(AI, M, F, O, data, dist, Od);
    if (bits !== undefined) return bits;
  } else if (oppRecovering(O) && dist < data.range + 90 && R() < cfg.punish * 0.5) return aiStartCombo(AI, M, F, O, aiRoute(AI, F, data.punish));

  // ---- oponente preso na corrente (Carcereiro do Inferno): puxa para perto e emenda o combo ----
  if (data.yank && O.boundT > 0 && O.boundBy === F.slot && dist > 130 && R() < 0.12) return aiStartCombo(AI, M, F, O, aiRoute(AI, F, data.yank));

  // ---- anti-aéreo ----
  if (O.y < -70 && dist < 280 && O.vy > -260 && R() < cfg.antiAir * 0.2) {
    const id = aiPick(AI, data.antiAir);
    if (C.moves[id]) return aiPress(AI, F, id);
  }
  // campo de gravidade quando o oponente pula por perto
  if (data.field && O.y < -40 && dist < 420 && !ownProjectiles(M, F.slot) && R() < 0.05) return aiPress(AI, F, data.field);

  // ---- caos ----
  if (cfg.random && R() < cfg.random * 0.04) {
    const r = R();
    if (r < 0.25) { AI.plan = [{ bits: IN.UP | (R() < 0.6 ? fwd : back), n: 3 }, { bits: 0, n: 8 + Math.floor(R() * 10) }, { bits: aiPick(AI, [IN.KICK, IN.HEAVY, IN.LIGHT, IN.SPECIAL]), n: 2 }]; return 0; }
    if (r < 0.55) return aiPress(AI, F, aiPick(AI, ['SN', 'SF', 'SD', 'SU', 'SB']));
    if (r < 0.75) { AI.plan = [{ bits: fwd, n: 2 }, { bits: 0, n: 2 }, { bits: fwd, n: 2 }]; return 0; }
    AI.cd = 10 + Math.floor(R() * 30);
    return 0;
  }

  // ---- guarda preventiva ----
  const oppReach = moveReach(charOf(O), 'L1') + 50;
  if (dist < oppReach && R() < cfg.guard * 0.025) { AI.blockUntil = M.frame + 14 + Math.floor(R() * 20); return IN.BLOCK; }

  if (cfg.iq) {
    const bits = aiBrain(AI, M, F, O, data, dist);
    if (bits !== undefined) return bits;
  }

  return aiNeutral(AI, M, F, O, data, dist, fwd, back);
}

// plano de jogo por distância e por tipo de personagem
function aiNeutral(AI, M, F, O, data, dist, fwd, back) {
  const cfg = AI.cfg, C = charOf(F);
  const R = () => aiRand(AI);
  const has = id => !!C.moves[id];
  const projOut = ownProjectiles(M, F.slot);
  const close = dist < data.range + 20;
  const mid = !close && dist < (data.keep || data.range) + 260;

  // encurralado: pula na parede e passa por cima
  const lim = ARENA.half - ARENA.wallPad;
  if (Math.abs(F.x) > lim - 160 && sgn(F.x) === -F.face && dist < 240 && R() < 0.035 + cfg.random * 0.05) {
    AI.plan = [{ bits: IN.UP | back, n: 3 }, { bits: back, n: 16 }, { bits: IN.UP, n: 2 }, { bits: fwd, n: 12 }];
    return 0;
  }
  // perto: salta por cima e mergulha, ou foge pulando para trás com dash aéreo
  if (dist < 200 && R() < cfg.jumpIn * 0.05 + cfg.random * 0.02) {
    AI.plan = [{ bits: IN.UP | fwd, n: 3 }, { bits: fwd, n: 9 }, { bits: (F2, O2) => (O2.y - F2.y > 90 ? IN.KICK | IN.DOWN : aiPick(AI, [IN.KICK, IN.HEAVY])), n: 2 }];
    return 0;
  }
  if (dist < 200 && R() < (1 - cfg.aggr) * 0.012 + cfg.random * 0.01) {
    AI.plan = [{ bits: IN.UP | back, n: 3 }, { bits: back, n: 6 }, { bits: IN.DASH | back, n: 2 }, { bits: 0, n: 10 }];
    return 0;
  }
  // aproximação aérea: pulo, dash no ar e mergulho ou golpe aéreo ao chegar
  if (dist > 170 && R() < cfg.dash * 0.04 + cfg.random * 0.03) {
    AI.plan = [{ bits: IN.UP | fwd, n: 3 }, { bits: fwd, n: 7 }, { bits: IN.DASH | fwd, n: 2 }, { bits: fwd, n: 6 },
      { bits: (F2, O2) => (Math.abs(O2.x - F2.x) < 170 ? aiPick(AI, [IN.KICK, IN.HEAVY, IN.LIGHT]) : IN.KICK | IN.DOWN), n: 2 }];
    return 0;
  }

  if (close) {
    // o próprio lutador pode segurar o ataque do neutro (o Mestre do Compasso espera a batida)
    if (data.holdAttack && data.holdAttack(AI, M, F, O)) return 0;
    // agarrador: agarra quem fica bloqueando
    if (data.grab && (O.st === 'block' || O.st === 'blockstun' || R() < 0.15) && dist < 130 && R() < 0.1) return aiPress(AI, F, data.grab);
    if (R() < cfg.aggr * 0.15 * cfg.combo) return aiStartCombo(AI, M, F, O, aiRoute(AI, F, data.combos));
    if (R() < cfg.aggr * 0.05) return aiPress(AI, F, aiPick(AI, data.poke));
    // zoneador recua para a distância preferida
    if (data.plan === 'zoner' && R() < 0.04) {
      if (R() < 0.4) { AI.plan = [{ bits: back, n: 2 }, { bits: 0, n: 2 }, { bits: back, n: 2 }]; return 0; }
      AI.plan = [{ bits: back, n: 14 + Math.floor(R() * 16) }];
      return back;
    }
    if (R() < (1 - cfg.aggr) * 0.04) { AI.plan = [{ bits: back, n: 10 + Math.floor(R() * 14) }]; return back; }
    return 0;
  }

  if (mid) {
    if (data.mid && R() < cfg.zone * (data.plan === 'zoner' ? 0.06 : 0.025)) {
      const id = aiPick(AI, data.mid);
      if (has(id) && !(projOut && C.moves[id].proj)) return aiPress(AI, F, id);
    }
    if (data.plan === 'zoner' && data.wall && has(data.wall) && R() < 0.006) return aiPress(AI, F, data.wall);
    if ((data.plan === 'rush' || data.plan === 'grappler') && data.approach && R() < cfg.aggr * 0.04) return aiPress(AI, F, aiPick(AI, data.approach));
    if (data.plan === 'zoner' && dist < (data.keep || 300) && R() < 0.03) { AI.plan = [{ bits: back, n: 12 }]; return back; }
  } else {
    // longe
    if (data.far && R() < cfg.zone * (data.plan === 'zoner' ? 0.07 : 0.03)) {
      const id = aiPick(AI, data.far);
      if (has(id) && !(projOut && C.moves[id].proj)) return aiPress(AI, F, id);
    }
    if (data.plan === 'zoner' && R() < 0.5) return R() < 0.15 ? fwd : 0;
  }
  if (dist < 420 && R() < cfg.jumpIn * 0.04) {
    AI.plan = [{ bits: IN.UP | fwd, n: 3 }, { bits: fwd, n: 12 }, { bits: (F2, O2) => (Math.abs(O2.x - F2.x) < 160 ? IN.HEAVY : 0), n: 1 }, { bits: fwd, n: 6 }, { bits: IN.KICK, n: 2 }];
    return 0;
  }
  if (dist > data.range + 120 && R() < cfg.dash * (data.plan === 'rush' ? 0.09 : data.plan === 'zoner' ? 0.02 : 0.05)) { AI.plan = [{ bits: fwd, n: 2 }, { bits: 0, n: 2 }, { bits: fwd, n: 2 }]; return 0; }
  if (R() < cfg.idle * 0.04) { AI.cd = 12 + Math.floor(R() * 20); return 0; }
  return R() < 0.45 + cfg.aggr * 0.5 ? fwd : 0;
}

// executa uma rota de combo apertando o próximo golpe na janela de cancelamento
function aiComboStep(AI, M, F, O) {
  const K = AI.combo, C = charOf(F);
  // fim da rota com a barra cheia: cancela no supremo se ele fecha a luta (ou vale o gasto)
  if (K.i >= K.route.length && AI.cfg.iq >= 0.5 && F.st === 'attack' && F.meter >= 100 && C.moves.X && F.confirmed) {
    const end = C.moves[F.mv];
    if (end && end.cancel && end.cancel.includes('X') && F.mf <= end.cw[1]) {
      if (F.mf < end.cw[0]) return 0;
      if (O.hp <= AI_SUPER_DMG || aiRand(AI) < AI.cfg.superUse * 0.4) { AI.combo = null; return IN.SUPER; }
    }
  }
  if (K.i >= K.route.length || (M.frame - K.pressT > 60 && K.i > 0)) { AI.combo = null; AI.cd = 6; return 0; }
  const id = K.route[K.i];
  const cur = F.st === 'attack' ? C.moves[F.mv] : null;
  if (id === 'J') {
    if (cur && cur.jc && F.confirmed && F.mf >= cur.cw[0]) { K.i++; K.pressT = M.frame; return IN.UP | fwdBit(F); }
    if (!cur) AI.combo = null;
    return 0;
  }
  const isAir = !!(C.moves[id] && C.moves[id].air);
  if (K.i === 0) {
    if (!aiFree(F) && !(isAir && F.st === 'air')) return 0;
    K.i++; K.pressT = M.frame;
    AI.lastStart = AI.cfg.iq ? { id, at: -1, done: false } : null;
    return slotBits(F, id);
  }
  if (isAir) {
    if (F.st === 'prejump') return fwdBit(F);
    if (F.st === 'air') {
      const near = Math.abs(O.x - F.x) < 150 && Math.abs((O.y - 40) - F.y) < 140;
      if (near || F.vy > 300) { K.i++; K.pressT = M.frame; return slotBits(F, id); }
      return O.x > F.x ? IN.RIGHT : IN.LEFT;
    }
    if (cur && cur.air) {
      if (F.connected && F.mf >= cur.cw[0] && aiRand(AI) < AI.cfg.confirm + 0.1) { K.i++; K.pressT = M.frame; return slotBits(F, id); }
      if (!F.connected && F.mf > cur.s + cur.a) AI.combo = null;
      return 0;
    }
    if (M.frame - K.pressT > 30) AI.combo = null;
    return 0;
  }
  if (!cur) { if (M.frame - K.pressT > 20) AI.combo = null; return 0; }
  // um toque por golpe: espera o próximo golpe da rota sair antes de avançar de novo
  if (K.on === F.mvAt) { if (F.mf > cur.cw[1]) AI.combo = null; return 0; }
  if (F.mf >= cur.cw[0] && F.mf <= cur.cw[1]) {
    if (!F.connected) { if (F.mf > cur.s + cur.a) AI.combo = null; return 0; }
    // guarda quase quebrando: nos níveis altos vale insistir mesmo no bloqueio
    const go = AI.cfg.iq && O.stamina < AI_LOW_GUARD ? Math.max(AI.cfg.blockGo, 0.6) : AI.cfg.blockGo;
    if (!F.confirmed && aiRand(AI) > go) { AI.combo = null; return 0; }
    if (aiRand(AI) > AI.cfg.confirm + 0.12) { AI.combo = null; return 0; }
    K.i++; K.pressT = M.frame; K.on = F.mvAt;
    return slotBits(F, id);
  }
  if (F.mf > cur.cw[1]) AI.combo = null;
  return 0;
}
