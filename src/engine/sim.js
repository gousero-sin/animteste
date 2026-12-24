// Partida: passo fixo determinístico — rounds (melhor de 3), relógio, KO, colisão entre corpos,
// projéteis, combate e eventos para a apresentação (efeitos, som, interface).
'use strict';

const ARENA = { half: 1000, wallPad: 34, maxSep: 960 };
const INTRO_FRAMES = 150;
const ROUND_TIME = 99 * 60;
const START_X = 230;
const VOLUNTARY = new Set(['idle', 'walk', 'run', 'dash', 'backdash', 'air', 'airdash', 'wall', 'brake', 'land', 'prejump', 'block']);

// Palco Vivo (The Ocean Dawn): regras de palco dentro da simulação, em src/rules/. A partida guarda só o id da
// regra (M.ruleId) e o estado dela (M.ruleS, só números), nunca a regra: o replay copia M com structuredClone.
// Sem opts.rule, nada disto roda. Cada regra: init(M), post(M, S, x0, x1), tick(M, S) e aiHint(M, S, F).
const STAGE_RULES = {};
function defineStageRule(def) { STAGE_RULES[def.id] = def; return def; }

function createMatch(opts) {
  const M = {
    frame: 0, pid: 0,
    rs: { s: (opts.seed || 1234567) | 0 },
    fighters: [createFighter(0, opts.p1, -START_X, 1), createFighter(1, opts.p2, START_X, -1)],
    projectiles: [], hitstop: 0, events: [],
    phase: 'intro', phaseT: 0, round: 1, wins: [0, 0], timer: ROUND_TIME,
    roundWinner: -1, winner: -1, perfect: false, history: [], cine: null, freeze: null,
    training: !!opts.training, winsNeeded: opts.winsNeeded || 2,
    skipIntro: !!opts.skipIntro,
    opts,
  };
  M.ruleId = STAGE_RULES[opts.rule] ? opts.rule : null;
  M.ruleS = null;
  startRound(M);
  return M;
}

function startRound(M) {
  M.fighters.forEach((F, i) => {
    const keepMeter = F.meter;
    const fresh = createFighter(F.slot, mxBaseChar(F), i === 0 ? -START_X : START_X, i === 0 ? 1 : -1);
    Object.assign(F, fresh);
    if (M.round > 1) F.meter = keepMeter;
    go(F, 'intro');
  });
  M.projectiles = [];
  M.hitstop = 0;
  M.cine = null;
  M.freeze = null;
  M.timer = ROUND_TIME;
  M.phase = 'intro';
  M.phaseT = 0;
  M.roundWinner = -1;
  M.perfect = false;
  M.ruleS = M.ruleId ? STAGE_RULES[M.ruleId].init(M) : null;
  if (typeof propsInit === 'function') propsInit(M);
  if (typeof fixturesInit === 'function') fixturesInit(M);
  if (typeof obsInit === 'function') obsInit(M);   // obstáculos sólidos e paredes com efeito (src/engine/obstaculos.js)
  if (M.skipIntro) beginFight(M);
  else M.events.push({ type: 'roundStart', slot: 0, round: M.round, x: 0, y: 0 });
}

function beginFight(M) {
  M.phase = 'fight';
  M.phaseT = 0;
  const [A, B] = M.fighters;
  toNeutral(A, B);
  toNeutral(B, A);
  M.events.push({ type: 'fight', slot: 0, x: 0, y: 0, round: M.round });
}

// empurra os corpos para não se sobreporem (dá para pular por cima)
function resolvePush(M) {
  const [A, B] = M.fighters;
  const skip = F => F.noPush || F.st === 'koDown' || F.st === 'ko' || F.st === 'down' || F.st === 'cine' || F.st === 'cineVictim' || F.st === 'grabbed';
  if (!skip(A) && !skip(B)) {
    const wA = 28 * charOf(A).R.s * sizeOf(A), wB = 28 * charOf(B).R.s * sizeOf(B);
    const overlapY = A.y > pisoY(A) - 130 && B.y > pisoY(B) - 130 && pisoY(A) === pisoY(B);
    const dx = B.x - A.x;
    const minD = wA + wB;
    if (overlapY && Math.abs(dx) < minD) {
      const side = dx === 0 ? (A.face > 0 ? 1 : -1) : sgn(dx);
      const push = (minD - Math.abs(dx)) / 2;
      A.x -= side * push;
      B.x += side * push;
      const lim = ARENA.half - ARENA.wallPad;
      // contra a parede, o outro é que cede
      if (Math.abs(A.x) > lim) { const e = Math.abs(A.x) - lim; A.x = sgn(A.x) * lim; B.x += side * e; }
      if (Math.abs(B.x) > lim) { const e = Math.abs(B.x) - lim; B.x = sgn(B.x) * lim; A.x -= side * e; }
    }
  }
  // distância máxima: só corrige quem está se afastando por vontade própria
  const d = B.x - A.x;
  if (Math.abs(d) > ARENA.maxSep) {
    const e = Math.abs(d) - ARENA.maxSep;
    const va = VOLUNTARY.has(A.st), vb = VOLUNTARY.has(B.st);
    if (va && vb) { A.x += sgn(d) * e / 2; B.x -= sgn(d) * e / 2; }
    else if (va) A.x += sgn(d) * e;
    else if (vb) B.x -= sgn(d) * e;
  }
}

// grilhão: preso na corrente, o lutador não se afasta de quem o prendeu além do comprimento dela
// (e é arrastado se quem prendeu recuar). A corrente se solta quando o tempo acaba, quando quem
// prendeu é atingido ou quando o preso cai nocauteado.
const BIND_BREAK = new Set(['hitstun', 'juggle', 'ko', 'koDown', 'down', 'gbreak', 'parried', 'frozen', 'cineVictim', 'grabbed']);
function chainTether(M) {
  for (const F of M.fighters) {
    if (F.boundT <= 0) continue;
    const A = M.fighters[F.boundBy];
    if (!A || A === F || BIND_BREAK.has(A.st) || F.st === 'ko' || F.st === 'koDown') {
      F.boundT = 0;
      emit(M, 'unbind', F, { by: F.boundBy });
      continue;
    }
    const d = F.x - A.x;
    if (Math.abs(d) <= F.boundLen) continue;
    const side = sgn(d);
    F.x = A.x + side * F.boundLen;
    const C = charOf(A);
    if (C.onTaut && C.onTaut(M, A, F, side)) continue;   // quem prendeu pode reagir ao tranco (ricochete)
    if (F.vx * side > 0) F.vx = 0;
  }
}

// lutador com tempo próprio (campo gravitacional desacelera quem está dentro)
function stepFighterTimed(M, F, O) {
  if (F.slowT > 0) {
    F.slowT--;
    F.tacc += F.slowK;
    while (F.tacc >= 1) { F.tacc -= 1; fighterStep(M, F, O); }
    return;
  }
  F.tacc = 0;
  fighterStep(M, F, O);
}

function checkRoundEnd(M) {
  const [A, B] = M.fighters;
  if (A.hp <= 0 || B.hp <= 0) {
    M.phase = 'ko';
    M.phaseT = 0;
    M.roundWinner = A.hp <= 0 && B.hp <= 0 ? -1 : A.hp <= 0 ? 1 : 0;
    const W = M.fighters[M.roundWinner];
    M.perfect = !!W && W.hp === W.hpMax;
    M.events.push({ type: 'roundKO', slot: Math.max(0, M.roundWinner), winner: M.roundWinner, perfect: M.perfect, x: 0, y: 0 });
  } else if (M.timer <= 0) {
    M.phase = 'timeup';
    M.phaseT = 0;
    const ra = A.hp / A.hpMax, rb = B.hp / B.hpMax;
    M.roundWinner = Math.abs(ra - rb) < 1e-6 ? -1 : ra > rb ? 0 : 1;
    M.events.push({ type: 'timeUp', slot: Math.max(0, M.roundWinner), winner: M.roundWinner, x: 0, y: 0 });
  }
}

function roundOutro(M) {
  const w = M.roundWinner;
  if (M.phaseT === 70 && M.phase === 'timeup') {
    M.fighters.forEach((F, i) => {
      if (i === w) return;
      F.mv = null; F.vx = 0;
      if (F.y >= pisoY(F)) go(F, 'timeLose');
    });
  }
  if (w >= 0 && !M.victoryShown && M.phaseT >= 80) {
    const W = M.fighters[w];
    if (['idle', 'walk', 'land', 'block', 'brake'].includes(W.st) || M.phaseT > 170) {
      if (W.y >= pisoY(W)) {
        W.mv = null; W.vx = 0;
        faceOpponent(W, M.fighters[1 - w]);
        go(W, 'victory');
        M.victoryShown = true;
        M.events.push({ type: 'victory', slot: w, x: W.x, y: W.y, char: mxBaseChar(W) });
      }
    }
  }
  if (M.phaseT >= 230) {
    M.victoryShown = false;
    M.history.push({ round: M.round, winner: w, perfect: M.perfect, how: M.phase });
    if (w >= 0) M.wins[w]++;
    const champion = M.wins.findIndex(n => n >= M.winsNeeded);
    if (champion >= 0 || M.round >= 5) {
      M.phase = 'matchEnd';
      M.phaseT = 0;
      M.winner = champion >= 0 ? champion : (M.wins[0] === M.wins[1] ? -1 : M.wins[0] > M.wins[1] ? 0 : 1);
      M.events.push({ type: 'matchEnd', slot: Math.max(0, M.winner), winner: M.winner, x: 0, y: 0 });
    } else {
      M.round++;
      M.events.push({ type: 'roundEnd', slot: Math.max(0, w), winner: w, x: 0, y: 0 });
      startRound(M);
    }
  }
}

function stepMatch(M, inputs) {
  M.events.length = 0;
  M.frame++;
  M.phaseT++;
  const [A, B] = M.fighters;
  const live = M.phase === 'fight';
  pushInput(A, live ? delayInput(A, inputs[0] | 0) : 0);
  pushInput(B, live ? delayInput(B, inputs[1] | 0) : 0);
  if (M.phase === 'intro' && M.phaseT >= INTRO_FRAMES) beginFight(M);
  if (M.hitstop > 0) { M.hitstop--; return; }
  // cinemática do supremo: só o roteiro anda
  if (M.cine) { cineStep(M); if (M.training) trainingRefill(M); return; }
  // super flash: o tempo para para todos menos quem ativou
  if (M.freeze) {
    const F = M.fighters[M.freeze.slot];
    fighterStep(M, F, M.fighters[1 - F.slot]);
    if (++M.freeze.t >= M.freeze.dur) M.freeze = null;
    return;
  }
  // regra de palco: só na luta, e nunca em hitstop, cinemática ou super flash (as saídas acima)
  const R = M.ruleId && M.phase === 'fight' ? STAGE_RULES[M.ruleId] : null;
  const x0 = A.x, x1 = B.x;
  stepFighterTimed(M, A, B);
  stepFighterTimed(M, B, A);
  if (R) R.post(M, M.ruleS, x0, x1);
  resolvePush(M);
  chainTether(M);
  solidPush(M);
  if (typeof obsStep === 'function') obsStep(M);
  projStep(M);
  combatStep(M);
  if (typeof propsStep === 'function') propsStep(M);
  if (typeof fixturesStep === 'function') fixturesStep(M);
  if (R) R.tick(M, M.ruleS);
  if (typeof obsSettle === 'function') obsSettle(M);
  for (const F of M.fighters) histPush(F);
  if (M.phase === 'fight') {
    if (!M.training) M.timer = Math.max(0, M.timer - 1);
    checkRoundEnd(M);
  } else if (M.phase === 'ko' || M.phase === 'timeup') {
    roundOutro(M);
  }
  if (M.training) trainingRefill(M);
}

// modo treino: vida e estamina voltam quando o combo termina
function trainingRefill(M) {
  for (const F of M.fighters) {
    const neutral = ['idle', 'walk', 'block', 'run', 'air', 'land'].includes(F.st);
    if (neutral && F.sf > 40) {
      F.hp = Math.min(F.hpMax, F.hp + F.hpMax * 0.02);
      F.stamina = Math.min(100, F.stamina + 1);
    }
    if (M.opts.infiniteMeter) F.meter = 100;
    if (F.hp <= 0) F.hp = 1;
  }
}
