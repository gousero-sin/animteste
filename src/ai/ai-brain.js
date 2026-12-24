// Cérebro da CPU nos níveis altos (iq > 0). Só lê o que um jogador enxerga: o estado da luta,
// a tabela de quadros dos golpes e o histórico do próprio oponente. Nunca lê a entrada dele.
// Determinístico: todo sorteio passa pelo gerador da IA.
//
// O que ele acrescenta às probabilidades do estilo (ai.js):
// - modelo do oponente: pulos, guarda, o que faz depois de bloquear e ao levantar, golpe favorito;
// - punição pelo tempo que falta de recuperação, escolhendo a rota de mais dano que cabe;
// - fuga do que não se bloqueia, projéteis com hora marcada, anti-aéreo no tempo da queda;
// - distância: fica na ponta do próprio alcance e pune quem erra;
// - pressão: quebra de guarda, armadilha de quadros, agarrão em quem só bloqueia;
// - quem cai: chega junto e bate na hora certa de levantar, ou espera se ele costuma revidar;
// - supremo guardado para fechar a luta e relógio (segura vantagem, corre atrás no fim).
'use strict';

const AI_POKE_IDS = ['L1', 'LF', 'LD', 'LU', 'LB', 'K', 'KF', 'KD', 'KU', 'KB', 'H', 'HF', 'HD', 'HB', 'HU', 'SF', 'SD', 'SN', 'SB', 'SU'];
const AI_NEUTRAL_ST = new Set(['idle', 'walk', 'run', 'land', 'brake', 'block']);
const AI_MODEL_DECAY_T = 900; // a cada 15 s o passado pesa menos: hábito novo aparece logo
const AI_MODEL_DECAY = 0.75;
const AI_FAV_SHARE = 0.34;    // fração dos golpes do oponente a partir da qual um deles é hábito
const AI_FAV_MIN = 4;
const AI_SUPER_DMG = 260;     // dano típico de um supremo (a cinemática não está nos acertos)
const AI_LOW_GUARD = 32;      // estamina a partir da qual vale insistir na guarda dele
const AI_CLOCK_LATE = 60 * 15;
const AI_RATE_FADE = 0.985;    // ritmo de ataque de perto: cai à metade em cerca de 45 quadros
const AI_RATE_HOT = 1.1;       // a partir daqui ele está numa sequência: a CPU sobe a guarda
const AI_CLOSE = 190;          // "de perto", para contar o ritmo
const AI_WARY_PARRY = 0.28;    // fração de golpes aparados a partir da qual a CPU para de abrir

function aiNewModel() {
  return {
    oSt: 'idle', fSt: 'idle', oAt: -1, atk: {}, atkN: 0, groundT: 0, decayT: 0,
    jump: 0, ground: 0, blocked: 0, taken: 0, parried: 0, mash: 0, hold: 0, wakeAtk: 0, wakeBlock: 0,
    sinceBlock: -1, sinceWake: -1, rate: 0,
  };
}

// chance estimada, com o começo neutro (sem dado nenhum dá 50%)
function aiLikely(a, b) { return (a + 1) / (a + b + 2); }

function aiDecayModel(m) {
  for (const k of ['jump', 'ground', 'blocked', 'taken', 'parried', 'mash', 'hold', 'wakeAtk', 'wakeBlock']) m[k] *= AI_MODEL_DECAY;
  for (const id in m.atk) m.atk[id] *= AI_MODEL_DECAY;
  m.atkN *= AI_MODEL_DECAY;
}

// anota o que o oponente acabou de fazer (sem sorteio, para o resto da decisão não mudar)
function aiObserve(AI, F, O) {
  const m = AI.model, st = O.st, prev = m.oSt;
  if (st !== prev) {
    if (st === 'blockstun') m.blocked++;
    if ((st === 'hitstun' || st === 'juggle') && prev !== 'hitstun' && prev !== 'juggle') m.taken++;
    if (prev === 'blockstun') m.sinceBlock = AI.t;
    if ((prev === 'getup' || prev === 'tech') && st !== 'getup' && st !== 'tech') m.sinceWake = AI.t;
    if ((st === 'prejump' || st === 'air') && AI_NEUTRAL_ST.has(prev)) m.jump++;
    m.oSt = st;
  }
  if (F.st === 'parried' && m.fSt !== 'parried') m.parried++;
  m.fSt = F.st;
  if (AI_NEUTRAL_ST.has(st) && ++m.groundT >= 90) { m.groundT = 0; m.ground++; }
  m.rate *= AI_RATE_FADE;
  if (st === 'attack' && O.mv && O.mvAt !== m.oAt) {
    m.oAt = O.mvAt;
    m.atk[O.mv] = (m.atk[O.mv] || 0) + 1;
    m.atkN++;
    if (Math.abs(O.x - F.x) < AI_CLOSE) m.rate += 1;
    if (m.sinceBlock >= 0) { m.mash++; m.sinceBlock = -1; }
    if (m.sinceWake >= 0) { m.wakeAtk++; m.sinceWake = -1; }
  }
  // saiu do atordoamento e não atacou logo: conta como quem segura a guarda
  if (m.sinceBlock >= 0 && (st === 'block' || AI.t - m.sinceBlock > 16)) { m.hold++; m.sinceBlock = -1; }
  if (m.sinceWake >= 0 && (st === 'block' || AI.t - m.sinceWake > 18)) { m.wakeBlock++; m.sinceWake = -1; }
  if (++m.decayT >= AI_MODEL_DECAY_T) { m.decayT = 0; aiDecayModel(m); }
}

// o oponente repete este golpe? A leitura encurta a reação, como o jogador que já espera
function aiIsHabit(AI, id) {
  const m = AI.model;
  return AI.cfg.iq >= 0.7 && !!id && (m.atk[id] || 0) >= AI_FAV_MIN && m.atk[id] / m.atkN >= AI_FAV_SHARE;
}

// ficha de quadros dos golpes de chão de um personagem (uma vez por personagem)
function aiMoveTable(C, F) {
  // gancho opcional: o lutador com versões do golpe por estado (o Bento em Cabo) devolve a tabela da versão em curso
  if (F && C.aiMoveTable) { const t = C.aiMoveTable(F, C); if (t) return t; }
  if (C._aiTable) return C._aiTable;
  const list = [];
  for (const id of AI_POKE_IDS) {
    const mv = C.moves[id];
    if (!mv || mv.air || (!mv.hits.length && !mv.proj)) continue;
    const start = mv.hits.length ? mv.hits[0].f : mv.proj[0][0];
    let dmg = 0, guard = 0, crush = false;
    for (const h of mv.hits) { dmg += h.dmg; guard += h.g || 0; if (h.unblock || h.grab || h.gbreak) crush = true; }
    list.push({ id, s: start, total: mv.total, reach: moveReach(C, id), dmg, guard, crush, proj: !!mv.proj, special: !!mv.special, adv: frameAdvantage(mv) });
  }
  C._aiTable = list;
  return list;
}

function aiCanUse(M, F, C, e) {
  if (F.cd && F.cd[e.id] > 0) return false;
  if (edtAiVeto(M, F, e.id)) return false;
  if (e.special && (F.sealT > 0 || F.lockHandT > 0)) return false;
  return !C.canStart || C.canStart(M, F, e.id, C.moves[e.id]) !== false;
}

function aiFindMove(M, F, C, id) {
  const e = aiMoveTable(C, F).find(x => x.id === id);
  return e && aiCanUse(M, F, C, e) ? e : null;
}

// quantos quadros ainda faltam para o oponente poder agir (0 = pode agora). `Od` é o que a CPU já viu
function aiOppLeft(O, Od) {
  switch (O.st) {
    case 'parried': case 'gbreak': case 'thaw': return Math.max(0, O.stunT - O.sf);
    case 'frozen': return O.frozenT + 10;
    case 'hitstun': return Math.max(0, O.stunT - O.sf);
    case 'attack': {
      const mv = O.mv ? moveOf(O) : null;
      if (!mv || mv.hits.length === 0) return 0;
      const last = mv.hits[mv.hits.length - 1].f;
      // só conta depois de a CPU ter visto o fim do golpe (a reação continua valendo)
      if (O.mf <= last + 2 || Od.mv !== O.mv || Od.mf <= last) return 0;
      return mv.total - O.mf;
    }
    default: return 0;
  }
}

// rota de mais dano que cabe no tempo e no alcance
function aiPunishRoute(AI, M, F, C, data, left, dist) {
  const score = route => routeDamage(C, route) * aiStarterOdds(AI, route[0]);
  let best = null, bestScore = -1;
  const tryRoutes = routes => {
    for (const route of routes || []) {
      const e = aiFindMove(M, F, C, route[0]);
      if (!e || e.s + 1 > left || e.reach + 8 < dist) continue;
      const v = score(route);
      if (v > bestScore) { bestScore = v; best = route; }
    }
  };
  tryRoutes(data.punish);
  tryRoutes(data.combos);
  if (best) return best;
  // nenhuma rota cabe: o golpe sozinho de mais dano que ainda acerta
  for (const e of aiMoveTable(C, F)) {
    if (e.s + 1 > left || e.reach + 8 < dist || !aiCanUse(M, F, C, e)) continue;
    if (e.dmg > bestScore) { bestScore = e.dmg; best = [e.id]; }
  }
  return best;
}

function aiSmartPunish(AI, M, F, O, data, dist, Od) {
  const left = aiOppLeft(O, Od);
  if (left <= 2) return undefined;
  if (aiRand(AI) > AI.cfg.punish * 0.7) return undefined;
  const route = aiPunishRoute(AI, M, F, charOf(F), data, left, dist);
  if (route) return aiStartCombo(AI, M, F, O, route);
  // longe demais para punir com golpe: pelo menos encurta a distância
  if (left > 16 && dist > 120) { AI.plan = [{ bits: fwdBit(F), n: 2 }, { bits: 0, n: 2 }, { bits: fwdBit(F), n: 2 }]; return 0; }
  return undefined;
}

// o que não se bloqueia: sai do caminho (para trás pulando, que também escapa de agarrão)
function aiDodgeUnblockable(AI, F, toActive) {
  const back = backBit(F);
  if (toActive <= 2) return undefined;
  if (toActive > 12 && aiRand(AI) < 0.5) { AI.plan = [{ bits: back, n: 2 }, { bits: 0, n: 2 }, { bits: back, n: 2 }]; return 0; }
  AI.plan = [{ bits: IN.UP | back, n: 3 }, { bits: back, n: 10 }];
  return 0;
}

// projétil vindo: decide uma vez só por projétil, com a hora de chegada na mão
function aiSmartProjectile(AI, M, F, O, data, P, dist) {
  if (AI.projRef === P) return undefined;
  const speed = Math.abs(P.vx || 0);
  if (speed < 30) return undefined;
  AI.projRef = P;
  const eta = Math.abs(P.x - F.x) / speed * 60;
  if (eta < AI.cfg.react) return undefined; // chegou antes de a CPU reagir: fica para a defesa comum
  const C = charOf(F), R = aiRand(AI), fwd = fwdBit(F);
  if (data.reflect && C.moves[data.reflect] && !(F.cd[data.reflect] > 0) && (!data.reflectIf || data.reflectIf(P)) && R < (data.reflectK || 0.35)) {
    const wait = Math.max(0, Math.round(eta) - (C.moves[data.reflect].s || 4) - 2);
    AI.plan = [{ bits: 0, n: wait + 1 }, { bits: slotBits(F, data.reflect), n: 2 }];
    return 0;
  }
  // de longe, pula por cima e aproveita para chegar
  if (dist > 300 && eta > 24 && AI.cfg.iq >= 0.5 && R < 0.6) {
    AI.plan = [{ bits: 0, n: Math.max(1, Math.round(eta) - 16) }, { bits: IN.UP | fwd, n: 3 }, { bits: fwd, n: 16 }];
    return 0;
  }
  if (R < 0.6 + AI.cfg.parry) { AI.parryAt = M.frame + Math.max(0, Math.round(eta) - 3); return 0; }
  AI.blockUntil = M.frame + Math.round(eta) + 10;
  return IN.BLOCK;
}

// supremo: fecha a luta ou pune; fora disso, guarda (o nível 4 solta assim que dá)
function aiSmartSuper(AI, F, O, C, dist, Od) {
  if (F.meter < 100 || !C.moves.X) return false;
  const reach = moveReach(C, 'X');
  const open = aiOppLeft(O, Od) > 6 || O.st === 'parried' || O.st === 'gbreak';
  const lethal = O.hp <= AI_SUPER_DMG;
  if (open && dist < reach * 0.9) return aiRand(AI) < (lethal ? 0.9 : AI.cfg.superUse * 0.5);
  // nada para perder: já perdendo no fim do round, arrisca de perto
  return lethal && dist < reach * 0.6 && aiRand(AI) < 0.012;
}

// anti-aéreo no tempo da queda, sem esperar o sorteio por quadro
function aiSmartAntiAir(AI, M, F, O, data, dist) {
  const C = charOf(F), cfg = AI.cfg;
  if (O.y < -40 && O.vy > -220 && dist < 340) {
    for (const id of data.antiAir || []) {
      const e = aiFindMove(M, F, C, id);
      if (!e) continue;
      const fall = Math.max(0, -O.y - 60) / Math.max(120, O.vy) * 60; // quadros até ficar na altura do golpe
      if (fall <= e.s + 3 && dist < e.reach + 50 && aiRand(AI) < cfg.antiAir * 0.45) return aiPress(AI, F, id);
    }
    // sem golpe que alcance: guarda para a queda
    if (dist < 150 && O.vy > 60 && O.y > -190 && aiRand(AI) < cfg.block) { AI.blockUntil = M.frame + 16; return IN.BLOCK; }
  }
  // o oponente pula sempre que chega nesta distância: sai antes
  if (cfg.iq >= 0.7 && O.y >= -2 && dist > 110 && dist < 300 && aiLikely(AI.model.jump, AI.model.ground) > 0.55 && aiRand(AI) < 0.012) {
    const id = aiPick(AI, data.antiAir || []);
    if (id && aiFindMove(M, F, C, id)) return aiPress(AI, F, id);
  }
  return undefined;
}

// quem caiu: chega na ponta do alcance e bate quando ele acaba de levantar. Quem costuma revidar ao
// levantar leva a guarda (e a punição); quem costuma bloquear leva o que quebra guarda.
function aiOki(AI, M, F, O, data, dist) {
  const C = charOf(F), m = AI.model, fwd = fwdBit(F);
  const untilFree = O.st === 'down' ? 34 - O.sf + 24 : O.st === 'getup' ? 24 - O.sf : 22 - O.sf;
  const choice = AI.okiMove && aiFindMove(M, F, C, AI.okiMove) ? aiFindMove(M, F, C, AI.okiMove) : aiOkiChoice(AI, M, F, C);
  if (!choice) return undefined;
  AI.okiMove = choice.id;
  if (O.st === 'tech') return dist > choice.reach ? fwd : 0; // rolando: segue, sem bater em invulnerável
  if (dist > choice.reach - 8) return fwd;
  const wakeHits = aiLikely(m.wakeAtk, m.wakeBlock);
  // ele vai revidar: espera na guarda e a punição sai do bloqueio
  if (wakeHits > 0.55 && AI.cfg.iq >= 0.5 && untilFree <= 8) { AI.blockUntil = M.frame + untilFree + 22; return IN.BLOCK; }
  // o golpe tem que estar ativo no primeiro quadro em que ele já pode apanhar
  const hitAt = O.st === 'getup' ? 18 - O.sf : untilFree - 6;
  if (hitAt <= choice.s + 1 && hitAt >= choice.s - 2) { AI.okiMove = null; return aiPress(AI, F, choice.id); }
  return 0;
}

function aiOkiChoice(AI, M, F, C) {
  const blocks = aiLikely(AI.model.wakeBlock, AI.model.wakeAtk) > 0.6;
  const list = aiMoveTable(C, F).filter(e => !e.proj && e.s <= 16 && e.dmg > 0 && aiCanUse(M, F, C, e));
  if (!list.length) return null;
  if (blocks) { const crush = list.find(e => e.crush); if (crush) return crush; }
  return list.reduce((a, b) => (b.s < a.s || (b.s === a.s && b.dmg > a.dmg) ? b : a), list[0]);
}

// pressão na guarda: é aqui que o nível alto incomoda quem só segura o bloqueio
function aiPressure(AI, M, F, O, dist) {
  const C = charOf(F), m = AI.model, R = () => aiRand(AI), cfg = AI.cfg;
  const left = O.st === 'blockstun' ? Math.max(0, O.stunT - O.sf) : 0;
  const table = aiMoveTable(C, F).filter(e => !e.proj && e.reach + 6 >= dist && aiCanUse(M, F, C, e));
  if (!table.length) return R() < 0.4 ? fwdBit(F) : undefined;
  // guarda quase quebrando: o golpe que mais gasta estamina
  if (O.stamina < AI_LOW_GUARD && R() < 0.5) {
    const heavy = table.reduce((a, b) => (b.guard + b.dmg * 0.01 > a.guard + a.dmg * 0.01 ? b : a), table[0]);
    return aiPress(AI, F, heavy.id);
  }
  const mashes = aiLikely(m.mash, m.hold), blocks = aiLikely(m.hold + m.blocked * 0.15, m.mash + m.taken * 0.15);
  // ele aperta botão assim que sai do bloqueio: segura e pune o que vier
  if (cfg.iq >= 0.6 && mashes > 0.55 && left > 0 && R() < 0.3) {
    AI.blockUntil = M.frame + left + 12;
    return IN.BLOCK;
  }
  // ele só bloqueia: agarrão ou golpe que não se bloqueia, assim que o agarrão puder pegar
  if (blocks > 0.55 && R() < 0.1 + cfg.iq * 0.14) {
    const crush = table.find(e => e.crush && e.s >= left);
    if (crush) return aiPress(AI, F, crush.id);
  }
  // armadilha: um golpe rápido logo depois do bloqueio pega quem tenta sair
  if (left > 0 && R() < 0.14) {
    const trap = table.filter(e => e.s <= left + 3).sort((a, b) => a.s - b.s)[0];
    if (trap) return aiPress(AI, F, trap.id);
  }
  return undefined;
}

// pé no chão: fica na ponta do próprio alcance, fora do alcance do outro, e cutuca quem entra
function aiFootsie(AI, M, F, O, data, dist) {
  const C = charOf(F), OC = charOf(O), cfg = AI.cfg, R = () => aiRand(AI);
  const fwd = fwdBit(F), back = backBit(F);
  const mine = aiMoveTable(C, F).filter(e => !e.proj && e.s <= 14 && e.dmg > 0 && aiCanUse(M, F, C, e));
  if (!mine.length) return undefined;
  const poke = mine.reduce((a, b) => (b.reach > a.reach ? b : a), mine[0]);
  const theirs = aiMoveTable(OC, O).filter(e => !e.proj && e.s <= 14);
  const threat = theirs.length ? Math.max(...theirs.map(e => e.reach)) : 120;
  if (dist > poke.reach + 180 || dist < 60) return undefined;

  const comingIn = O.st === 'walk' || O.st === 'run' ? sgn(O.vx) === sgn(F.x - O.x) : false;
  // ele entrou no alcance ou está parado na ponta: cutuca
  if (dist <= poke.reach + 4) {
    if (R() < (comingIn ? 0.22 : 0.05) * (0.5 + cfg.aggr)) return aiPress(AI, F, poke.id);
  }
  // no alcance dele e sem vantagem: um passo atrás (salvo encurralado)
  const lim = ARENA.half - ARENA.wallPad, cornered = Math.abs(F.x) > lim - 90 && sgn(F.x) === -F.face;
  if (!cornered && dist < threat + 10 && dist > poke.reach && R() < 0.1) { AI.plan = [{ bits: back, n: 6 + Math.floor(R() * 8) }]; return back; }
  // dança na borda: entra e sai sem se comprometer
  if (dist > poke.reach && dist < poke.reach + 90 && R() < 0.08) {
    const out = R() < 0.3 && !cornered;
    AI.plan = [{ bits: out ? back : fwd, n: 4 + Math.floor(R() * 7) }];
    return out ? back : fwd;
  }
  return undefined;
}

// relógio e vida: quem está na frente segura, quem está atrás corre
function aiClock(AI, M, F, O, dist) {
  if (M.timer > AI_CLOCK_LATE || M.training) return undefined;
  const lead = F.hp / F.hpMax - O.hp / O.hpMax, R = aiRand(AI);
  if (lead > 0.08) {
    if (dist < 240 && R < 0.05) { AI.plan = [{ bits: backBit(F), n: 12 }]; return backBit(F); }
    if (dist > 300 && R < 0.5) return 0;
  } else if (lead < -0.04 && dist > 160 && R < 0.5) return fwdBit(F);
  return undefined;
}

// a camada acima do neutro: devolve os botões, ou undefined para seguir o plano do estilo
function aiBrain(AI, M, F, O, data, dist) {
  const cfg = AI.cfg;
  // o juízo liga e desliga por trechos: quanto menor o iq, mais a CPU cai no automático
  if (--AI.focusT <= 0) { AI.focusT = 24 + Math.floor(aiRand(AI) * 24); AI.focused = aiRand(AI) < cfg.iq + 0.05; }
  if (!AI.focused) return undefined;

  const guard = aiGuardUp(AI, M, F, O, dist);
  if (guard !== undefined) return guard;

  if (O.st === 'down' || O.st === 'getup' || O.st === 'tech') {
    const bits = aiOki(AI, M, F, O, data, dist);
    if (bits !== undefined) return bits;
  } else AI.okiMove = null;

  const air = aiSmartAntiAir(AI, M, F, O, data, dist);
  if (air !== undefined) return air;

  if ((O.st === 'blockstun' || O.st === 'block') && dist < data.range + 70) {
    const bits = aiPressure(AI, M, F, O, dist);
    if (bits !== undefined) return bits;
  }

  const wary = aiWary(AI, M, F, O, dist, data);
  if (wary !== undefined) return wary;

  const clock = aiClock(AI, M, F, O, dist);
  if (clock !== undefined) return clock;

  if (cfg.iq >= 0.3 && O.y >= -2) {
    const bits = aiFootsie(AI, M, F, O, data, dist);
    if (bits !== undefined) return bits;
  }
  return undefined;
}

// sob uma sequência de golpes: guarda alta e sai no buraco. Bater de volta no meio dela só troca golpe
// por golpe; a punição sai do bloqueio assim que ele estiver mesmo se recuperando (ver aiInput).
function aiGuardUp(AI, M, F, O, dist) {
  const m = AI.model, cfg = AI.cfg;
  if (m.rate < AI_RATE_HOT || O.y < -2 || dist > AI_CLOSE + 40) return undefined;
  // guarda no limite: não fica parado esperando quebrar
  if (F.stamina < AI_LOW_GUARD) {
    const out = aiReversal(AI, M, F, O, dist);
    if (out !== undefined) return out;
  }
  if (aiRand(AI) > Math.min(0.95, cfg.iq * (0.45 + m.rate * 0.3))) return undefined;
  AI.blockUntil = M.frame + 12 + Math.floor(aiRand(AI) * 10);
  return IN.BLOCK;
}

// golpe com invulnerabilidade no começo, para romper pressão
function aiReversal(AI, M, F, O, dist) {
  const C = charOf(F);
  if (aiRand(AI) > 0.2) return undefined;
  for (const e of aiMoveTable(C)) {
    const mv = C.moves[e.id];
    if (mv.inv && e.reach + 10 >= dist && aiCanUse(M, F, C, e)) return aiPress(AI, F, e.id);
  }
  return undefined;
}

// ele vem aparando o que a CPU abre: nada de apertar à toa com ele livre. Ou vai o que não se apara
// (agarrão, sem bloqueio), ou espera ele se comprometer.
function aiWary(AI, M, F, O, dist, data) {
  const m = AI.model, hits = m.blocked + m.taken + m.parried;
  if (AI.cfg.iq < 0.5 || hits < 3 || m.parried / hits < AI_WARY_PARRY || dist > data.range + 80) return undefined;
  if (O.st === 'attack' || O.st === 'hitstun' || O.st === 'juggle') return undefined;
  const C = charOf(F);
  if (aiRand(AI) < 0.06) {
    const crush = aiMoveTable(C, F).find(e => e.crush && !e.proj && e.reach + 6 >= dist && aiCanUse(M, F, C, e));
    if (crush) return aiPress(AI, F, crush.id);
  }
  return aiRand(AI) < 0.7 ? 0 : undefined;
}

// quanto vale começar por este golpe contra este oponente (aprende com o round)
function aiStarterOdds(AI, id) {
  const s = AI.starters && AI.starters[id];
  return s ? aiLikely(s.hit, s.stop) : 0.5;
}

// anota o resultado da última rota: acertou, ou parou na guarda/no aparo?
function aiScoreStarter(AI, F) {
  const K = AI.lastStart;
  if (!K || K.done || F.st !== 'attack') return;
  if (K.at < 0 && (F.mv === K.id || (charOf(F).aiBaseId && charOf(F).aiBaseId(F.mv) === K.id))) K.at = F.mvAt;
  if (F.mvAt !== K.at) return;
  if (F.confirmed || F.connected) {
    const s = AI.starters[K.id] || (AI.starters[K.id] = { hit: 0, stop: 0 });
    if (F.confirmed) s.hit++; else s.stop++;
    K.done = true;
  }
}

// o Novato e o Aprendiz às vezes apertam qualquer coisa
function aiFlail(AI, F) {
  return aiPress(AI, F, aiPick(AI, ['L1', 'K', 'H', 'SN']));
}

// ---- The Ocean Dawn (níveis 6 a 9): regra de palco e agarrador ----
// Só lê o que o jogador vê: o aviso da regra (aiHint, o mesmo tempo que o cenário desenha) e o golpe do rival.
// Sem regra (M.ruleId nulo) e abaixo do nível 6 nada aqui roda: as partidas de antes não mudam.
const AI_RULE_LEVEL = 6;
const AI_BREAK_LEAD = 36;   // quadros antes de a frente da onda chegar em que a CPU para de atacar e se prepara
const AI_BREAK_JUMP = 0.3;  // fração das ondas em que ela pula em vez de defender
const AI_BREAK_JUMP_AT = 12; // o pulo sai com a onda a esta distância (em quadros), para estar no alto quando ela passar
const AI_RAIL_NEAR = 330;   // distância da amurada quebrada que a CPU evita
const AI_TIDE_HIGH = 0.5;   // maré acima disso: prefere o banco de areia do centro
const AI_TIDE_EDGE = 460;
const AI_GRAB_WARY = 0.12;  // chance por quadro de largar a guarda parada perto de um agarrador

function aiRuleOf(M) {
  return M.ruleId && M.ruleS && typeof STAGE_RULES !== 'undefined' ? STAGE_RULES[M.ruleId] || null : null;
}

// quadros até a frente da Arrebentação alcançar F (Infinity: já passou por ele nesta onda)
function aiBreakEta(S, F, wait) {
  const v = PVV_BREAK.speed * DT;
  if (S.front !== null) return S.hit[F.slot] ? Infinity : Math.max(0, (F.x - S.front) / v);
  return wait + Math.max(0, F.x - PVV_BREAK.from) / v;
}

// a onda chegando: decide uma vez por onda (um sorteio só) e para de começar golpe; livre, defende ou pula
function aiBreakDodge(AI, M, F, S, hint) {
  if (typeof PVV_BREAK === 'undefined' || F.y < -2) return undefined;
  const eta = aiBreakEta(S, F, hint.wait);
  if (eta > AI_BREAK_LEAD) return undefined;
  const wave = (M.round || 0) * 1000 + S.n + (S.front !== null ? 0 : 1);
  if (AI.breakWave !== wave) {
    AI.breakWave = wave;
    AI.breakGo = aiRand(AI) < 0.25 + AI.cfg.iq * 0.7 ? (aiRand(AI) < AI_BREAK_JUMP ? 'jump' : 'block') : null;
  }
  if (!AI.breakGo) return undefined;
  AI.combo = null;
  if (!aiFree(F)) return undefined; // no meio de um golpe ou do pulo: termina este e não emenda outro
  AI.plan.length = 0;
  if (AI.breakGo === 'jump' && eta <= AI_BREAK_JUMP_AT && eta >= 5) { AI.plan = [{ bits: IN.UP, n: 2 }, { bits: 0, n: 14 }]; return IN.UP; }
  AI.blockUntil = M.frame + (AI.breakGo === 'jump' && eta > AI_BREAK_JUMP_AT ? Math.ceil(eta) - AI_BREAK_JUMP_AT : Math.ceil(eta) + 8);
  return IN.BLOCK;
}

// fora do urgente: sai do lado da amurada quebrada (Balanço) e da água funda das pontas (Maré)
function aiRulePlace(AI, M, F, O, dist, R, S) {
  const lim = ARENA.half - ARENA.wallPad;
  if (R.id === 'pvvList') {
    const safe = R.aiHint(M, S, F).safe;
    if (!safe || -safe * F.x < lim - AI_RAIL_NEAR || aiRand(AI) > 0.08) return undefined;
    const bit = safe > 0 ? IN.RIGHT : IN.LEFT;
    // o rival no caminho: passa por cima dele
    if (sgn(O.x - F.x) === safe && dist < 160) { AI.plan = [{ bits: IN.UP | bit, n: 3 }, { bits: bit, n: 14 }]; return 0; }
    AI.plan = [{ bits: bit, n: 10 + Math.floor(aiRand(AI) * 8) }];
    return bit;
  }
  if (R.id === 'pvvTide') {
    if (S.level < AI_TIDE_HIGH || Math.abs(F.x) < AI_TIDE_EDGE || aiRand(AI) > 0.06) return undefined;
    const safe = F.x > 0 ? -1 : 1, bit = safe > 0 ? IN.RIGHT : IN.LEFT;
    // o rival entre ela e o banco de areia: passa por cima dele
    if (sgn(O.x - F.x) === safe && dist < 160) { AI.plan = [{ bits: IN.UP | bit, n: 3 }, { bits: bit, n: 14 }]; return 0; }
    AI.plan = [{ bits: bit, n: 10 + Math.floor(aiRand(AI) * 8) }];
    return bit;
  }
  return undefined;
}

// urgent: chamado antes dos planos em andamento (só a onda); senão, no neutro
function aiStageRule(AI, M, F, O, dist, urgent) {
  if (AI.cfg.level < AI_RULE_LEVEL) return undefined;
  const R = aiRuleOf(M);
  if (!R) return undefined;
  const S = M.ruleS;
  if (R.id === 'pvvBreak') return aiBreakDodge(AI, M, F, S, R.aiHint(M, S, F));
  return urgent ? undefined : aiRulePlace(AI, M, F, O, dist, R, S);
}

// elementos fixos (src/engine/fixos.js): com o perigo a até AI_FIX_LEAD quadros e ela dentro da área, decide uma vez por
// perigo (um sorteio só, pela inteligência) e anda para a saída mais perto; pula por cima do rival se ele estiver no caminho.
// Sem elemento fixo (M.fixS nulo) nada aqui roda nem sorteia: as outras partidas não mudam.
const AI_FIX_LEAD = 60;
const AI_FIX_JUMP = 17;
// elementos que ela usa (src/engine/fixos-novos.js, fxnAiUse): canhão ou alavanca entre ela e o rival, ela colada nele.
// Um sorteio por oportunidade (pela inteligência); o golpe forte sai para a frente, que é onde está a peça.
function aiFixtureUse(AI, M, F, O) {
  if (AI.cfg.level < AI_RULE_LEVEL || typeof fxnAiUse !== 'function' || F.y < -2 || !aiFree(F)) return undefined;
  const u = fxnAiUse(M, F, O);
  if (!u) return undefined;
  if (AI.fixUseKey !== u.key) { AI.fixUseKey = u.key; AI.fixUseGo = aiRand(AI) < 0.25 + AI.cfg.iq * 0.6; }
  if (!AI.fixUseGo) return undefined;
  AI.combo = null; AI.plan = [];
  return IN.HEAVY;
}
function aiFixtureDodge(AI, M, F, O, dist) {
  if (AI.cfg.level < AI_RULE_LEVEL || typeof fixturesHint !== 'function' || F.y < -2) return undefined;
  const h = fixturesHint(M, F);
  if (!h || h.wait > AI_FIX_LEAD || F.x < h.x0 - 20 || F.x > h.x1 + 20) return undefined;
  // `key` próprio: perigo sem hora marcada (areia movediça) ou que anda (bala do canhão) decide uma vez só
  const key = h.key !== undefined ? h.key : M.frame - h.wait;
  if (AI.fixKey !== key) { AI.fixKey = key; AI.fixGo = aiRand(AI) < 0.3 + AI.cfg.iq * 0.65; }
  if (!AI.fixGo || !aiFree(F)) return undefined;
  // bala do canhão: a linha toda é perigo, então pula na hora certa em vez de andar
  if (h.jump) {
    AI.combo = null;
    // perto da hora fica livre (sem começar golpe) para o pulo sair a tempo
    if (h.wait > AI_FIX_JUMP) { AI.plan = []; return 0; }
    AI.plan = [{ bits: IN.UP, n: 3 }];
    return IN.UP;
  }
  const lim = ARENA.half - ARENA.wallPad - 20;
  let dir = F.x - h.x0 < h.x1 - F.x ? -1 : 1;
  if ((dir < 0 && h.x0 - 40 < -lim) || (dir > 0 && h.x1 + 40 > lim)) dir = -dir;
  const bit = dir > 0 ? IN.RIGHT : IN.LEFT;
  AI.combo = null;
  if (sgn(O.x - F.x) === dir && dist < 160) { AI.plan = [{ bits: IN.UP | bit, n: 3 }, { bits: bit, n: 12 }]; return 0; }
  AI.plan = [{ bits: bit, n: 8 }];
  return bit;
}

// o rival agarra (plano 'grappler': Ipupiara, e também lava e smeu): perto dele, guarda parada é o que ele quer.
// O agarrão já saindo leva pulo para trás; com ele solto na frente, a CPU larga a guarda em vez de esperar.
function aiGrabWary(AI, M, F, O, dist) {
  if (AI.cfg.level < AI_RULE_LEVEL || O.y < -2) return undefined;
  const od = AI_DATA[O.char];
  if (!od || od.plan !== 'grappler' || dist > (od.range || 130) + 50) return undefined;
  if (F.st !== 'block' && !aiFree(F)) return undefined;
  const back = backBit(F);
  if (O.st === 'attack' && O.mv) {
    const mv = moveOf(O), grab = mv && mv.hits.find(h => (h.grab || h.unblock) && h.f >= O.mf);
    if (grab) return aiDodgeUnblockable(AI, F, grab.f - O.mf);
    return undefined;
  }
  if (F.st === 'block' && AI_NEUTRAL_ST.has(O.st) && aiRand(AI) < AI_GRAB_WARY * AI.cfg.iq) {
    AI.plan = aiRand(AI) < 0.5 ? [{ bits: IN.UP | back, n: 3 }, { bits: back, n: 10 }] : [{ bits: back, n: 2 }, { bits: 0, n: 2 }, { bits: back, n: 2 }];
    return 0;
  }
  return undefined;
}

// Magistrada dos Éditos: com uma lei em vigor, a CPU evita a categoria proibida conforme o nível (1-3 nunca, 4-6 às vezes,
// 7-9 quase sempre), salvo para fechar o round. O sorteio só acontece quando há lei, então as outras lutas não mudam.
let EDT_AI_CUR = null;
const EDT_AI_OBEY = [0, 0, 0, 0, 0.6, 0.6, 0.6, 0.9, 0.9, 0.9];
function edtAiVeto(M, F, id) {
  if (!EDT_AI_CUR || EDT_AI_CUR.slot !== F.slot || typeof edtForbids !== 'function') return false;
  const O = M.fighters[1 - F.slot], cat = edtCatOf(id);
  if (!cat || (O && O.hp <= 80) || !edtForbids(M, F, cat)) return false;
  const obey = EDT_AI_OBEY[EDT_AI_CUR.cfg.level] || 0;
  return obey > 0 && aiRand(EDT_AI_CUR) < obey;
}
const edtAiInputBase = aiInput;
aiInput = function (AI, M) { EDT_AI_CUR = AI; try { return edtAiInputBase(AI, M); } finally { EDT_AI_CUR = null; } };
