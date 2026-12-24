// Vívia — as VINHAS como corpos físicos do MoveGo dentro da simulação, o gerente que faz o jardim crescer, espetar,
// chicotear e laçar depois dos dois slots, o projétil-radar que deixa a IA rival enxergar a vinha que vem, a câmera e o
// cadastro em CHAR_DEFS.
//
// O MUNDO: um MoveGoWorld por Vívia, 24 corpos e 21 juntas, em três vagas (uma por planta). Cada vaga: a âncora presa no
// tronco da planta (a vaga 0 é o corpo 0; as outras são raízes próprias), seis elos de vinha com servo (a forma de repouso
// é um báculo enrolado para o lado da planta) e o pegador, preso e estacionado até o laço o ligar ao rival. Vaga sem planta
// fica presa e estacionada longe. O estado inteiro é o Float64Array F.vivW, retomado a cada quadro com MoveGoWorld.adopt.
// Espelho: a âncora guarda C = ±1 e S = 0 direto no estado e os alvos das juntas são o lado vezes o ângulo de referência.
//
// O GERENTE (PROJ.vivMestre): UM por partida, entidade sem corpo (sólida, em x = 1e6, dono = o rival da primeira Vívia),
// posto no começo de M.projectiles. Anda em projStep, depois dos dois slots, em duas fases na ordem dos slots: (1) cada
// jardim corre as sementes, envelhece e sobe de estágio, sofre os golpes e projéteis do rival, mira as vinhas e dá o passo
// da física; (2) espinhos, chicotes, laço e o rival preso. Assim a Vívia contra a Vívia não depende de quem é o slot 0.
'use strict';

const VIV_NB = 24, VIV_NJ = 21, VIV_SB = 8, VIV_SJ = 7, VIV_LINKS = 6;
const VIV_HALF = 11, VIV_HALF_MAX = 27, VIV_LINK_R = 4.6;
const VIV_REST0 = -MG_HALF_PI + 0.15, VIV_REST_DK = 0.34;
const VIV_ANCHOR_Y = [-10, -20, -54, -104];
const VIV_OFF = 1e6, VIV_FAR = -9000;
const VIV_FREQ_REST = 5, VIV_FREQ_WHIP = 16, VIV_FREQ_LACO = 14, VIV_ZETA = 0.55, VIV_LINK_GRAV = 0.05, VIV_STR = 4, VIV_STR_LACO = 30, VIV_STR_LACO0 = 80, VIV_ZETA_LACO = 0.85;
const VIV_WHIP_A = 6, VIV_WHIP_B = 14, VIV_WHIP_END = 22, VIV_GROW_T = 40;
const VIV_LACO_FLEE = 36, VIV_FLEE_V = 30, VIV_LACO_PULL = 3;
const VIV_WATCH_GAP = 40, VIV_LACO_SLACK = 40, VIV_LACO_HOME = 1500, VIV_LACO_HOME_K = 0.35;
const VIV_LACO_GO = 30, VIV_LACO_REST = 143, VIV_LACO_REEL = 90, VIV_LACO_DMG = 40;
const VIV_V_IDLE = 0, VIV_V_WHIP = 1, VIV_V_LACO = 2, VIV_V_BOUND = 3;
// caixas das plantas por estágio: meia largura e altura (a copa da árvore é à parte)
const VIV_PL_BOX = [[14, 14], [18, 36], [22, 90], [24, 120]];
const VIV_CANOPY = [70, -230, 130];
const VIV_PA = new Float64Array(2), VIV_PB = new Float64Array(2);
const VIV_DOWN_ST = new Set(['down', 'ko', 'koDown', 'tech', 'getup', 'cineVictim', 'intro', 'victory', 'timeLose']);
const VIV_LASH_HIT = { dmg: VIV_LASH_DMG, stun: 18, bstun: 12, kb: [180, 0], stop: 5, h: 'mid', fx: 'vivVine', sfx: 'vivWhip' };
const VIV_LACO_HIT = { dmg: VIV_LACO_DMG, stun: 34, bstun: 14, kb: [0, 0], akb: [0, -200], stop: 7, h: 'mid', fx: 'vivVine', sfx: 'vivWhip' };

// ---------- o mundo ----------
function vivWorldMake() {
  const W = new MoveGoWorld(VIV_NB, VIV_NJ, { substeps: 6, gravity: 2200, floor: 0, wall: 0, mu: 0.6, rest: 0.1, restMin: 400, linDamp: 0.8 });
  for (let s = 0; s < VIV_MAX_PL; s++) {
    W.addBody({ m: 1, half: 3, rad: 5, root: s > 0 });
    for (let k = 0; k < VIV_LINKS; k++) W.addBody({ m: 0.5, half: VIV_HALF, rad: VIV_LINK_R - k * 0.45, grav: VIV_LINK_GRAV, mu: 0.5 });
    W.addBody({ m: 2, half: 2, rad: 6, grav: 0 });
  }
  for (let s = 0; s < VIV_MAX_PL; s++) {
    const b = s * VIV_SB;
    W.addJoint({ parent: b, child: b + 1, pa: [0, 0], ca: [-VIV_HALF, 0], freq: VIV_FREQ_REST, zeta: VIV_ZETA, strength: VIV_STR });
    for (let k = 1; k < VIV_LINKS; k++) W.addJoint({ parent: b + k, child: b + k + 1, pa: [VIV_HALF, 0], ca: [-VIV_HALF, 0], lo: -1.3, hi: 1.3, freq: VIV_FREQ_REST, zeta: VIV_ZETA, strength: VIV_STR });
    W.addJoint({ parent: b + VIV_LINKS, child: b + VIV_LINKS + 1, pa: [VIV_HALF, 0], ca: [0, 0] });
    W.breakJoint(s * VIV_SJ + VIV_LINKS);
  }
  for (let s = 0; s < VIV_MAX_PL; s++) vivVineParkW(W, s);
  return W.st;
}
// o invólucro do mundo sobre o estado F.vivW (o replay, que copia o Float64Array, ganha o dele)
const VIV_WORLDS = new WeakMap();
function vivWorld(F) {
  let W = VIV_WORLDS.get(F.vivW);
  if (!W) { W = MoveGoWorld.adopt(F.vivW, VIV_NB, VIV_NJ); VIV_WORLDS.set(F.vivW, W); }
  return W;
}
// presa = parada (massa inversa zero); solta = a massa de verdade (a gravidade própria de cada corpo fica)
function vivPinBody(W, b, pinned) {
  const st = W.st, k = W.bo(b);
  st[k + MG_B_IM] = pinned ? 0 : 1 / st[k + MG_B_M];
  st[k + MG_B_II] = pinned ? 0 : 1 / st[k + MG_B_I];
  st[k + MG_B_VX] = st[k + MG_B_VY] = st[k + MG_B_W] = 0;
}
function vivSetBody(W, b, x, y, c, s) {
  const st = W.st, k = W.bo(b);
  st[k + MG_B_X] = st[k + MG_B_PX] = x; st[k + MG_B_Y] = st[k + MG_B_PY] = y;
  st[k + MG_B_C] = st[k + MG_B_PC] = c; st[k + MG_B_S] = st[k + MG_B_PS] = s;
  st[k + MG_B_VX] = st[k + MG_B_VY] = st[k + MG_B_W] = 0;
}
// o comprimento dos elos (crescer, esticar no laço): o corpo e os pontos das juntas
function vivVineHalf(W, s, h) {
  const b0 = s * VIV_SB, j0 = s * VIV_SJ;
  for (let k = 1; k <= VIV_LINKS; k++) W.bset(b0 + k, MG_B_HALF, h);
  W.jset(j0, MG_J_CAX, -h);
  for (let k = 1; k < VIV_LINKS; k++) { W.jset(j0 + k, MG_J_PAX, h); W.jset(j0 + k, MG_J_CAX, -h); }
  W.jset(j0 + VIV_LINKS, MG_J_PAX, h);
}
// os alvos dos servos: o primeiro elo no ângulo a0 (referência do lado f, −π/2 = para cima), os outros dobrando dk
function vivVineAim(W, s, f, a0, dk, freq, zeta, str = VIV_STR, str0 = str) {
  const j0 = s * VIV_SJ;
  W.setTarget(j0, f * a0);
  for (let k = 1; k < VIV_LINKS; k++) W.setTarget(j0 + k, f * dk);
  for (let k = 0; k < VIV_LINKS; k++) { W.jset(j0 + k, MG_J_FREQ, freq); W.jset(j0 + k, MG_J_ZETA, zeta); W.jset(j0 + k, MG_J_STR, k ? str : str0); }
}
// a vinha nasce em repouso, com a âncora em (x, y), enrolada para o lado f
function vivVinePlace(W, s, x, y, f, h) {
  const b0 = s * VIV_SB, j0 = s * VIV_SJ;
  vivSetBody(W, b0, x, y, f, 0);
  vivPinBody(W, b0, true);
  let px = x, py = y;
  for (let k = 0; k < VIV_LINKS; k++) {
    const a = VIV_REST0 + k * VIV_REST_DK, c = mgCos(a), sn = mgSin(a);
    vivSetBody(W, b0 + 1 + k, px + c * f * h, py + sn * h, c * f, sn);
    vivPinBody(W, b0 + 1 + k, false);
    px += 2 * c * f * h; py += 2 * sn * h;
  }
  vivSetBody(W, b0 + VIV_SB - 1, px, py, f, 0);
  vivPinBody(W, b0 + VIV_SB - 1, true);
  if (!W.broken(j0 + VIV_LINKS)) W.breakJoint(j0 + VIV_LINKS);
  vivVineHalf(W, s, h);
  vivVineAim(W, s, f, VIV_REST0, VIV_REST_DK, VIV_FREQ_REST, VIV_ZETA);
  for (let k = 0; k < VIV_LINKS; k++) W.jset(j0 + k, MG_J_TGT0, W.jget(j0 + k, MG_J_TGT));
}
function vivVineParkW(W, s) {
  const b0 = s * VIV_SB, x = VIV_OFF + s * 600;
  for (let k = 0; k < VIV_SB; k++) { vivSetBody(W, b0 + k, x + k * 30, VIV_FAR, 1, 0); vivPinBody(W, b0 + k, true); }
  if (!W.broken(s * VIV_SJ + VIV_LINKS)) W.breakJoint(s * VIV_SJ + VIV_LINKS);
}
function vivVinePark(F, s) {
  if (!F.vivW || s < 0) return;
  vivVineParkW(vivWorld(F), s);
  F.vivVm[s] = VIV_V_IDLE; F.vivVt[s] = 0; F.vivVh[s] = 0; F.vivVon[s] = 0;
}
const vivAnchorX = p => p.x + p.f * 4;
// a muda ganha a vinha; a árvore (ou a árvore derrubada) só move a âncora para a nova altura
function vivVineGrow(M, F, p) {
  if (!F.vivW || p.slot < 0) return;
  const W = vivWorld(F), y = VIV_ANCHOR_Y[p.st];
  if (!F.vivVon[p.slot]) {
    vivVinePlace(W, p.slot, vivAnchorX(p), y, p.f, VIV_HALF * 0.3);
    F.vivVon[p.slot] = 1; F.vivVm[p.slot] = VIV_V_IDLE; p.grown = 0;
    emit(M, 'vivVine', F, { px: p.x, id: p.id });
  } else vivSetBody(W, p.slot * VIV_SB, vivAnchorX(p), y, p.f, 0);
}
// vira a vinha para o lado g (a âncora gira; os servos levam os elos para o outro lado)
function vivVineFace(W, p, g) {
  if (g === p.f) return;
  p.f = g;
  const k = W.bo(p.slot * VIV_SB);
  W.st[k + MG_B_C] = W.st[k + MG_B_PC] = g;
}
// a altura do alvo: um pouco acima do meio das caixas de dano do rival (os baixos, como o caranguejo e o ninja agachado,
// escapavam por baixo de uma mira fixa no peito)
function vivFoeAimY(O) {
  const hb = hurtboxes(O);
  if (!hb.length) return O.y - 96;
  let top = Infinity, bot = -Infinity;
  for (const b of hb) { top = Math.min(top, b[1]); bot = Math.max(bot, b[1] + b[3]); }
  return top + (bot - top) * 0.45;
}
// o ângulo (referência do lado da vinha) da âncora até o corpo do rival
function vivAimAt(W, p, O) {
  const k = W.bo(p.slot * VIV_SB), ax = W.st[k + MG_B_X], ay = W.st[k + MG_B_Y];
  return clamp(mgAtan2(vivFoeAimY(O) - ay, Math.max(1, (O.x - ax) * p.f)), -1.0, 0.6);
}
function vivAnchorDist(W, s, x, y) {
  const k = W.bo(s * VIV_SB), dx = x - W.st[k + MG_B_X], dy = y - W.st[k + MG_B_Y];
  return MG_SQRT(dx * dx + dy * dy);
}

// ---------- fase 1: crescer, sofrer, mirar e andar a física ----------
function vivGardenGrow(M, F, O) {
  const live = M.phase === 'fight';
  for (let i = F.vivPl.length - 1; i >= 0; i--) {
    const p = F.vivPl[i];
    if (vivTraveling(p)) {
      const d = p.tx - p.x;
      p.x = Math.abs(d) <= VIV_SEED_V ? p.tx : p.x + (d > 0 ? VIV_SEED_V : -VIV_SEED_V);
      if (!vivTraveling(p)) emit(M, 'vivSeedLand', F, { px: p.x, id: p.id });
      continue;
    }
    if (live) p.age += Math.abs(F.x - p.x) <= VIV_CARE_R && F.hp > 0 ? VIV_CARE_K : 1;
    const ns = vivStageOf(p.age);
    if (ns > p.st) {
      p.st = ns; p.hp = VIV_PL_HP[ns];
      emit(M, 'vivStage', F, { st: ns, px: p.x, id: p.id });
      if (ns === VIV_TREE) F.vivTreesGrown++;
      if (ns >= VIV_SAPLING) vivVineGrow(M, F, p);
    }
    if (p.cd > 0) p.cd--;
    if (p.thorn > 0) p.thorn--;
    if (live) vivPlantDamage(M, F, O, p);
    if (p.hp <= 0) vivKillPlant(M, F, i, 'uproot', O);
  }
  if (!F.vivW) return;
  const W = vivWorld(F);
  let awake = false;
  for (const p of F.vivPl) if (p.slot >= 0 && F.vivVon[p.slot] && !vivTraveling(p)) { awake = true; vivVineSteer(M, F, O, W, p); }
  if (awake) W.step(DT);
}
// golpes ativos e projéteis do rival que tocam a planta; a copa da árvore segura até dois projéteis
function vivPlantDamage(M, F, O, p) {
  const bx = VIV_PL_BOX[p.st], box = [p.x - bx[0], -bx[1], bx[0] * 2, bx[1]];
  if (O.st === 'attack' && p.hitMv !== O.mvAt) {
    const mv = moveOf(O);
    if (mv && mv.hits) {
      for (const h of mv.hits) {
        const k = O.mf - h.f;
        if (k < 0 || k >= h.n || !h.boxes || !h.boxes[k]) continue;
        if (!h.boxes[k].some(b => overlapBox(worldBox(O, b), box))) continue;
        p.hp -= h.dmg; p.hitMv = O.mvAt;
        emit(M, 'vivPlantHit', F, { px: p.x, st: p.st, dmg: h.dmg, id: p.id });
        break;
      }
    }
  }
  for (const P of M.projectiles) {
    if (P.dead || P.owner !== O.slot || P.hold) continue;
    const def = PROJ[P.type];
    if (!def || def.solid || (def.active && !def.active(P))) continue;
    const pb = projBox(P);
    if (p.st === VIV_TREE && p.held < VIV_HOLD_MAX && overlapBox(pb, [p.x - VIV_CANOPY[0], VIV_CANOPY[1], VIV_CANOPY[0] * 2, VIV_CANOPY[2]])) {
      p.held++; F.vivHeld++;
      killProj(M, P, 'vivCanopy');
      emit(M, 'vivCatch', F, { px: P.x, py: P.y, id: p.id, n: p.held });
      if (p.held >= VIV_HOLD_MAX) {
        p.age = VIV_AGE[2]; p.st = VIV_SAPLING; p.hp = VIV_PL_HP[2]; p.held = 0;
        emit(M, 'vivFell', F, { px: p.x, id: p.id });
        vivVineGrow(M, F, p);
      }
      continue;
    }
    if (!overlapBox(pb, box)) continue;
    // só a árvore segura projétil; semente, broto e muda levam o dano uma vez e deixam o projétil passar
    if (p.st !== VIV_TREE) {
      if (P.vivPass && P.vivPass.includes(p.id)) continue;
      P.vivPass = P.vivPass ? [...P.vivPass, p.id] : [p.id];
    }
    const dmg = projHit(P).dmg;
    p.hp -= dmg;
    if (p.st === VIV_TREE) killProj(M, P, 'vivPlant');
    emit(M, 'vivPlantHit', F, { px: p.x, st: p.st, dmg, id: p.id });
  }
}
// os alvos de cada vinha conforme o modo (repouso, chicote, laço voando, rival preso)
function vivVineSteer(M, F, O, W, p) {
  const s = p.slot, m = F.vivVm[s];
  if (m === VIV_V_IDLE) {
    if (p.grown < VIV_GROW_T) { p.grown++; vivVineHalf(W, s, VIV_HALF * (0.3 + 0.7 * p.grown / VIV_GROW_T)); }
    return;
  }
  const t = ++F.vivVt[s];
  if (m === VIV_V_WHIP) {
    if (t <= VIV_WHIP_A - 1) vivVineAim(W, s, p.f, VIV_REST0 - 0.6, -0.16, 8, 0.6);
    else if (t <= VIV_WHIP_B) vivVineAim(W, s, p.f, vivAimAt(W, p, O), 0.1, VIV_FREQ_WHIP, 0.35);
    else if (t <= VIV_WHIP_END) vivVineAim(W, s, p.f, VIV_REST0, VIV_REST_DK, 6, 0.6);
    else { F.vivVm[s] = VIV_V_IDLE; F.vivVt[s] = 0; F.vivVh[s] = 0; vivVineAim(W, s, p.f, VIV_REST0, VIV_REST_DK, VIV_FREQ_REST, VIV_ZETA); }
    return;
  }
  if (m === VIV_V_LACO) {
    if (t > VIV_LACO_GO || F.vivVh[s]) { vivLacoEnd(F, W, p); return; }
    const need = vivAnchorDist(W, s, O.x, vivFoeAimY(O)) + VIV_LACO_SLACK, cur = W.bget(s * VIV_SB + 1, MG_B_HALF);
    vivVineHalf(W, s, cur + (clamp(need / 12, VIV_HALF, VIV_HALF_MAX) - cur) * 0.5);
    vivVineAim(W, s, p.f, vivAimAt(W, p, O), 0.04, VIV_FREQ_LACO, VIV_ZETA_LACO, VIV_STR_LACO, VIV_STR_LACO0);
    vivLacoHome(W, s, O);
    return;
  }
  if (m === VIV_V_BOUND) {
    // o pegador vai com o rival (cinemático); os elos esticam até a distância e os servos enrolam no rival
    const gx = O.x + F.vivBox, gy = O.y + F.vivBoy;
    vivSetBody(W, s * VIV_SB + VIV_SB - 1, gx, gy, p.f, 0);
    vivVineHalf(W, s, clamp(vivAnchorDist(W, s, gx, gy) / 12, VIV_HALF * 0.8, VIV_HALF_MAX * 1.3));
    vivVineAim(W, s, p.f, vivAimAt(W, p, O), 0.05, 8, 0.7);
  }
}

// a ponta do laço procura o corpo do rival: a velocidade do último elo vai se puxando para ele (sem isso o báculo, ao
// desenrolar, chicoteava a ponta por cima da cabeça de quem estava longe)
function vivLacoHome(W, s, O) {
  const b = s * VIV_SB + VIV_LINKS;
  W.endPoint(b, 1, VIV_PA);
  const dx = O.x - VIV_PA[0], dy = vivFoeAimY(O) - VIV_PA[1], d = MG_SQRT(dx * dx + dy * dy);
  if (d < 1) return;
  const k = VIV_LACO_HOME_K, v = VIV_LACO_HOME;
  W.bset(b, MG_B_VX, W.bget(b, MG_B_VX) * (1 - k) + dx / d * v * k);
  W.bset(b, MG_B_VY, W.bget(b, MG_B_VY) * (1 - k) + dy / d * v * k);
}

// ---------- fase 2: espinhos, chicote, laço e o rival preso ----------
function vivGardenHit(M, F, O) {
  if (M.phase !== 'fight' || F.hp <= 0) return;
  const W = F.vivW ? vivWorld(F) : null, down = VIV_DOWN_ST.has(O.st) || O.hp <= 0;
  for (const p of F.vivPl) {
    if (vivTraveling(p)) continue;
    if (p.st === VIV_SPROUT && !p.thorn && !down && O.y >= -2 && !isInvulnerable(O) && !isBlocking(O) && Math.abs(O.x - p.x) < VIV_THORN_R + 18) vivThorn(M, F, O, p);
    if (!W || p.slot < 0 || !F.vivVon[p.slot]) continue;
    const s = p.slot, m = F.vivVm[s], t = F.vivVt[s];
    if (m === VIV_V_IDLE) {
      // a vinha em repouso vigia o rival: quando ele passa para o outro lado da planta, ela vira devagar para lá
      if (!down && Math.abs(O.x - p.x) > VIV_WATCH_GAP) vivVineFace(W, p, vivSide(O.x - p.x, p.f));
      if (p.cd || down || p.st < VIV_SAPLING || Math.abs(O.x - p.x) >= VIV_LASH_R || O.y < -240 || !hurtboxes(O).length) continue;
      F.vivVm[s] = VIV_V_WHIP; F.vivVt[s] = 0; F.vivVh[s] = 0;
      vivVineFace(W, p, vivSide(O.x - p.x, p.f));
      emit(M, 'vivLash', F, { px: p.x, id: p.id, dir: p.f });
    } else if (m === VIV_V_WHIP && !F.vivVh[s] && t >= VIV_WHIP_A && t <= VIV_WHIP_B) vivVineStrike(M, F, O, W, p, false);
    else if (m === VIV_V_LACO && !F.vivVh[s] && t >= 3) vivVineStrike(M, F, O, W, p, true);
    else if (m === VIV_V_BOUND) vivBoundStep(M, F, O, W, p);
  }
  vivRadarSync(M, F, O, W);
}
// o broto espeta quem pisa nele sem se defender: dano que não mata e o andar mais lento
function vivThorn(M, F, O, p) {
  O.hp = Math.max(1, O.hp - VIV_THORN_DMG);
  O.moveK = VIV_THORN_SLOW; O.moveT = Math.max(O.moveT, VIV_THORN_T);
  p.thorn = VIV_THORN_CD; F.vivThorns++;
  emit(M, 'vivThorn', F, { px: p.x, target: O.slot, dmg: VIV_THORN_DMG });
}
// a cápsula dos dois últimos elos (a ponta primeiro) contra caixas
function vivCapsuleHit(a, b, r, boxes) {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = MG_SQRT(dx * dx + dy * dy), n = Math.max(1, Math.ceil(L / 6));
  for (let i = n; i >= 0; i--) {
    const x = a[0] + dx * i / n, y = a[1] + dy * i / n;
    for (const bx of boxes) {
      if (x > bx[0] - r && x < bx[0] + bx[2] + r && y > bx[1] - r && y < bx[1] + bx[3] + r) return [clamp(x, bx[0], bx[0] + bx[2]), clamp(y, bx[1], bx[1] + bx[3])];
    }
  }
  return null;
}
function vivTouch(W, s, boxes) {
  for (let k = VIV_LINKS; k >= VIV_LINKS - 1; k--) {
    const b = s * VIV_SB + k;
    const q = vivCapsuleHit(W.endPoint(b, -1, VIV_PA), W.endPoint(b, 1, VIV_PB), W.bget(b, MG_B_RAD) + 2, boxes);
    if (q) return q;
  }
  return null;
}
function vivVineStrike(M, F, O, W, p, laco) {
  const s = p.slot, rb = reflectBoxOf(O), wall = wallTouched(M, O, bs => vivTouch(W, s, bs));
  // a parede do rival segura a vinha
  if (wall) { F.vivVh[s] = 1; p.cd = VIV_LASH_CD; damageWall(M, wall, 0, F); if (laco) vivLacoEnd(F, W, p); return; }
  if (rb) {
    const q = vivTouch(W, s, [rb]);
    if (q) {
      F.vivVh[s] = 1; p.cd = VIV_LASH_CD;
      emit(M, 'reflect', O, { px: q[0], py: q[1] });
      emit(M, 'vivVineBack', F, { px: q[0], py: q[1], id: p.id });
      if (laco) vivLacoEnd(F, W, p);
      return;
    }
  }
  if (O.pinv) return;
  const hb = hurtboxes(O);
  if (!hb.length) return;
  const q = vivTouch(W, s, hb);
  if (!q) return;
  F.vivVh[s] = 1;
  // o cabelo do Laço já acertou de perto e o rival está atordoado: a vinha só amarra (um dano só por Laço)
  if (laco && vivHairTook(F, O)) {
    emit(M, 'vivLacoHit', F, { r: 'hit', px: q[0], py: q[1], id: p.id, dir: vivSide(p.x - O.x, -p.f), target: O.slot, free: 1 });
    vivBind(M, F, O, W, p, q);
    return;
  }
  const dir = laco ? vivSide(p.x - O.x, -p.f) : vivSide(O.x - p.x, p.f);
  const h = Object.assign({}, HIT_DEFAULTS, laco ? VIV_LACO_HIT : VIV_LASH_HIT, { idx: 0, dir });
  h.g = Math.round(h.dmg * 0.4);
  if (!h.akb) h.akb = [h.kb[0], Math.min(h.kb[1], -380)];
  const P = vivRadar(M, F, O, W, p);
  const r = applyContact(M, F, O, h, q, P);
  if (P && !P.dead) P.hits = 99;
  p.cd = laco ? 60 : VIV_LASH_CD;
  emit(M, laco ? 'vivLacoHit' : 'vivLashHit', F, { r, px: q[0], py: q[1], id: p.id, dir, target: O.slot });
  if (!laco) { if (r === 'hit') F.vivLashHits++; return; }
  if (r !== 'hit') { vivLacoEnd(F, W, p); return; }
  vivBind(M, F, O, W, p, q);
  // a vinha prendeu primeiro: o cabelo do mesmo Laço não acerta mais (o rival puxado para perto não leva dois danos)
  if (F.st === 'attack' && F.mv === 'HB') F.hitMask |= 1;
}
const vivHairTook = (F, O) => F.st === 'attack' && F.mv === 'HB' && F.connected && VIV_HELD_ST.has(O.st);

// ---------- o laço ----------
// o Laço da Vinha (HB, quadro 12): a muda ou árvore mais perto de onde o rival estava, a até 260 u dele, lança a vinha
function vivLacoCast(M, F, O) {
  vivInit(M, F);
  if (!F.vivW || F.vivBs >= 0) return false;
  const Q = vivFoe(O), p = vivNearestPlant(F, Q.x, VIV_SAPLING, VIV_LACO_R);
  if (!p || p.slot < 0 || !F.vivVon[p.slot]) return false;
  const s = p.slot, W = vivWorld(F);
  vivVineFace(W, p, vivSide(Q.x - p.x, p.f));
  F.vivVm[s] = VIV_V_LACO; F.vivVt[s] = 0; F.vivVh[s] = 0;
  F.vivLacos++;
  emit(M, 'vivLaco', F, { px: p.x, id: p.id, dir: p.f });
  return true;
}
function vivBind(M, F, O, W, p, q) {
  const s = p.slot;
  F.vivBs = s; F.vivBt = 0; F.vivBslip = 0; F.vivBflee = 0;
  F.vivBox = clamp(q[0] - O.x, -30, 30); F.vivBoy = clamp(q[1] - O.y, -150, -40);
  vivSetBody(W, s * VIV_SB + VIV_SB - 1, O.x + F.vivBox, O.y + F.vivBoy, p.f, 0);
  W.joinJoint(s * VIV_SJ + VIV_LINKS);
  F.vivVm[s] = VIV_V_BOUND; F.vivVt[s] = 0;
  F.vivLacoHits++; F.vivLacoAt = M.frame;
  emit(M, 'vivBind', F, { px: q[0], py: q[1], id: p.id, target: O.slot });
}
function vivBoundBreak(F, O) {
  if (F.vivBt > VIV_LACO_MAX) return 'time';
  // a Vívia levou um golpe limpo (não defendido): a vinha solta
  if (VIV_HELD_ST.has(F.st) || F.st === 'cineVictim') return 'hurt';
  if (O.hp <= 0 || VIV_DOWN_ST.has(O.st)) return 'free';
  if (O.y < -170) return 'lift';
  if (O.y < -30 && O.vy < 0 && !VIV_HELD_ST.has(O.st)) return 'jump';
  return null;
}
// o rival preso: atordoado, a vinha o recolhe até 90 u da planta; solto, ela estica e puxa de volta (até 3 u/q, menos
// que o andar de todo o elenco: quem anda para longe ganha chão devagar). Rompe (snap) quando a esticada passa de 1,35×
// por 20 quadros seguidos, ou quando ele força para longe (anda, corre ou dá backdash afastando-se da planta) por
// VIV_LACO_FLEE quadros; parar de forçar devolve a conta aos poucos. Enquanto a Vívia bate com outro golpe que já
// conectou, a vinha não recolhe (no próprio Laço, recolhe)
function vivBoundStep(M, F, O, W, p) {
  F.vivBt++;
  const why = vivBoundBreak(F, O);
  if (why) { vivUnbind(M, F, why); return; }
  const ax = W.bget(p.slot * VIV_SB, MG_B_X), d = O.x - ax, ad = Math.abs(d), sd = vivSide(d, -p.f), lim = vivLim();
  const held = VIV_HELD_ST.has(O.st);
  if (!held && O.vx * sd > (O.st === 'walk' || O.st === 'run' ? VIV_FLEE_V : 0)) F.vivBflee++; else F.vivBflee = Math.max(0, F.vivBflee - 1);
  if (F.vivBflee >= VIV_LACO_FLEE) { vivUnbind(M, F, 'snap'); return; }
  if (F.st === 'attack' && F.connected && F.mv !== 'HB') return;
  if (held) {
    if (ad > VIV_LACO_REEL) O.x = clamp(O.x - sd * Math.min(ad - VIV_LACO_REEL, 5), -lim, lim);
    return;
  }
  if (ad <= VIV_LACO_REST) { F.vivBslip = 0; return; }
  O.x = clamp(O.x - sd * Math.min((ad - VIV_LACO_REST) * 0.5, VIV_LACO_PULL), -lim, lim);
  if (ad / VIV_LACO_REST <= VIV_LACO_STRETCH) F.vivBslip = 0;
  else if (++F.vivBslip > VIV_LACO_SLIP) vivUnbind(M, F, 'snap');
}
function vivLacoEnd(F, W, p) {
  if (!p) return;
  const s = p.slot;
  F.vivVm[s] = VIV_V_IDLE; F.vivVt[s] = 0; F.vivVh[s] = 0;
  vivVineHalf(W, s, VIV_HALF);
  vivVineAim(W, s, p.f, VIV_REST0, VIV_REST_DK, VIV_FREQ_REST, VIV_ZETA);
  p.cd = Math.max(p.cd, 60);
}
function vivUnbind(M, F, why) {
  const s = F.vivBs;
  if (s < 0) return;
  F.vivBs = -1; F.vivBt = 0; F.vivBslip = 0; F.vivBflee = 0;
  if (F.vivW) {
    const W = vivWorld(F), j = s * VIV_SJ + VIV_LINKS;
    if (!W.broken(j)) W.breakJoint(j);
    vivLacoEnd(F, W, F.vivPl.find(p => p.slot === s));
  }
  emit(M, 'vivUnbind', F, { why, vine: s });
}

// ---------- o radar (a IA rival enxerga a vinha que vem) ----------
PROJ.vivVinha = {
  life: 1e9, hits: 99, noClash: true, noReflect: true, pierce: true,
  hit: { dmg: 1, stun: 1, kb: [0, 0] },
  init(M, P, F, O, o) { P.x = F.x; P.y = F.y - 100; P.face = F.face; P.vivSlot = o.slot; },
  // nunca acerta sozinho (quem acerta é a cápsula, no gerente)
  step(M, P) { P.t = 1; },
  active() { return false; },
  box(P) { return [P.x - 30, P.y - 30, 60, 60]; },
};
function vivRadarOf(M, F, s) {
  const id = F.vivVr[s];
  if (!id) return null;
  for (const P of M.projectiles) if (P.id === id && !P.dead) return P;
  return null;
}
function vivRadar(M, F, O, W, p) {
  const s = p.slot;
  let P = vivRadarOf(M, F, s);
  if (!P) { P = spawnProjectile(M, F, O, 'vivVinha', { slot: s }); F.vivVr[s] = P.id; }
  const b = s * VIV_SB + VIV_LINKS;
  W.endPoint(b, 1, VIV_PA);
  P.x = VIV_PA[0]; P.y = VIV_PA[1]; P.vx = W.bget(b, MG_B_VX); P.vy = W.bget(b, MG_B_VY); P.face = p.f; P.t = 1;
  return P;
}
function vivRadarSync(M, F, O, W) {
  for (let s = 0; s < VIV_MAX_PL; s++) {
    const m = F.vivVm[s];
    const p = W && (m === VIV_V_WHIP || m === VIV_V_LACO) && !F.vivVh[s] ? F.vivPl.find(q => q.slot === s) : null;
    if (p) { vivRadar(M, F, O, W, p); continue; }
    const P = vivRadarOf(M, F, s);
    if (P) killProj(M, P, 'vivRest');
    F.vivVr[s] = 0;
  }
}

// ---------- o gerente ----------
PROJ.vivMestre = {
  life: 1e9, hits: 1, solid: true, noClash: true, noReflect: true,
  hit: { dmg: 1, stun: 1, kb: [0, 0] },
  init(M, P) { P.x = VIV_OFF; P.y = VIV_FAR; P.t = 1000; },
  active() { return false; },
  box: () => [VIV_OFF, VIV_FAR, 1, 1],
  step(M, P) {
    P.x = VIV_OFF; P.y = VIV_FAR; P.t = 1000;
    const A = M.fighters[0], B = M.fighters[1];
    if (A.vivPl) vivGardenGrow(M, A, B);
    if (B.vivPl) vivGardenGrow(M, B, A);
    if (A.vivPl) vivGardenHit(M, A, B);
    if (B.vivPl) vivGardenHit(M, B, A);
  },
};
// um gerente por partida, no começo da lista
function vivEnsureMestre(M, F, O) {
  for (const P of M.projectiles) if (!P.dead && P.type === 'vivMestre') return;
  const P = spawnProjectile(M, F, O, 'vivMestre', {});
  P.owner = 1 - F.slot; P.x = VIV_OFF; P.y = VIV_FAR; P.vx = 0; P.vy = 0;
  M.projectiles.splice(M.projectiles.indexOf(P), 1); M.projectiles.unshift(P);
}

// ---------- câmera ----------
// as mudas e árvores que a câmera tenta enquadrar (só leitura do estado)
const VIV_CAM = [[0, 0], [0, 0], [0, 0]], VIV_CAM_OUT = [];
VIV_DEF.cameraPoints = F => {
  if (!F.vivPl || !F.vivPl.length || vivStale(F)) return null;
  VIV_CAM_OUT.length = 0;
  for (let i = 0; i < F.vivPl.length && i < 3; i++) {
    const p = F.vivPl[i];
    if (vivTraveling(p) || p.st < VIV_SAPLING) continue;
    VIV_CAM[i][0] = p.x; VIV_CAM[i][1] = p.st === VIV_TREE ? -200 : -90;
    VIV_CAM_OUT.push(VIV_CAM[i]);
  }
  return VIV_CAM_OUT.length ? VIV_CAM_OUT : null;
};

// ---------- cadastro ----------
CHAR_DEFS.vivia = VIV_DEF;
