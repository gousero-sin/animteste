// Yǒng — as PEÇAS como corpos físicos do MoveGo dentro da simulação, o gerente que as anda depois dos dois slots, o
// projétil-radar que deixa a IA rival enxergar a peça perigosa, as versões de toco dos golpes e o cadastro em CHAR_DEFS.
//
// O MUNDO: um MoveGoWorld por lutador, 7 corpos e 4 juntas — braço da frente (braço, antebraço e punho: corpos 0 a 2),
// braço de trás (3 a 5, raiz própria) e cabeça (6, raiz própria). Juntas internas soltas, sem servo (a peça cai mole e
// rola), com atrito passivo e o limite do cotovelo do lado da dobra da pose. Peça presa fica parada (massa inversa zero);
// o estado inteiro é o Float64Array F.yngW, e a cada quadro MoveGoWorld.adopt volta a operar sobre ele. Só mg-math.js.
// Chão y = 0; paredes do mundo em |x| = ARENA.half − 12 (o palco já é centrado em 0).
//
// O GERENTE (PROJ.yngMestre): UM por partida, entidade sem corpo no molde do `chrono` (sólida, em x = 1e6, dono = o
// rival do primeiro Yǒng). Anda em projStep, depois dos dois slots, em três fases, sempre na ordem dos slots: (1) cada
// mundo `yng` guia as peças que voltam, dá o passo da física e troca os estados (voando → no chão, chegou ao encaixe,
// esquecida, pega do chão); (2) com todos os mundos no lugar, as cápsulas testam as hurtboxes do rival (applyContact),
// respeitando a invulnerabilidade a projétil e o reflexo dele, e os chutes (do rival e do próprio Yǒng); (3) os radares.
// Assim o Yǒng contra o Yǒng dá o mesmo resultado com os dois em qualquer slot.
'use strict';

const YNG_NB = 7, YNG_NJ = 4;
const YNG_BODIES = [[0, 1, 2], [3, 4, 5], [6]];
const YNG_ROOTB = [0, 3, 6];
const YNG_GRAV = 2600, YNG_WALL_PAD = 12;   // paredes do mundo em |x| = ARENA.half − 12 (ARENA nasce depois, em sim.js)
const YNG_DANGER_V = 360, YNG_CALL_V = 1200, YNG_HOME_V = 560, YNG_FORGOT_V = 300, YNG_ATTACH_D = 28;
const YNG_FORGET_T = 600, YNG_REST_V = 90, YNG_REST_N = 4, YNG_PICK_D = 52, YNG_CALL_GAP = 90;
const YNG_OFF = 1e6, YNG_FAR = -9000;
const YNG_PICK_ST = new Set(['idle', 'walk', 'run', 'land', 'brake', 'dash', 'backdash', 'block']);
const YNG_TMP = new Float64Array(4), YNG_PA = new Float64Array(2), YNG_PB = new Float64Array(2);

// ---------- o mundo ----------
function yngWorldMake(R) {
  const W = new MoveGoWorld(YNG_NB, YNG_NJ, { substeps: 8, gravity: YNG_GRAV, floor: 0, wall: ARENA.half - YNG_WALL_PAD, mu: 0.7, rest: 0.32, restMin: 200, linDamp: 0.04 });
  const lw = R.lw / 2, fist = 6 * R.s;
  for (let a = 0; a < 2; a++) {
    W.addBody({ m: 1.2, half: R.ua / 2, rad: lw, root: a === 1 });
    W.addBody({ m: 1.0, half: R.fa / 2, rad: lw * 0.95 });
    W.addBody({ m: 0.5, half: fist, rad: lw * 1.05 });
  }
  W.addBody({ m: 2.0, half: 3 * R.s, rad: R.hr * 0.92, root: true, heavy: true, mu: 1.2 });
  for (let a = 0; a < 2; a++) {
    const u = a * 3;
    W.addJoint({ parent: u, child: u + 1, pa: [R.ua / 2, 0], ca: [-R.fa / 2, 0], lo: -0.1, hi: 2.9, damp: 3 });
    W.addJoint({ parent: u + 1, child: u + 2, pa: [R.fa / 2, 0], ca: [-fist, 0], lo: -0.9, hi: 0.9, damp: 3 });
  }
  for (let b = 0; b < YNG_NB; b++) yngPinBody(W, b, true);
  return W.st;
}
// o invólucro do mundo sobre o estado F.yngW (um por estado: o replay, que copia o Float64Array, ganha o dele). O
// invólucro só guarda rascunho do substep, recalculado a cada passo; o estado inteiro está no Float64Array
const YNG_WORLDS = new WeakMap();
function yngWorld(F) {
  let W = YNG_WORLDS.get(F.yngW);
  if (!W) { W = MoveGoWorld.adopt(F.yngW, YNG_NB, YNG_NJ); YNG_WORLDS.set(F.yngW, W); }
  return W;
}
// presa = parada (massa inversa zero: nem gravidade nem contato); solta = a massa de verdade
function yngPinBody(W, b, pinned) {
  const st = W.st, k = W.bo(b);
  st[k + MG_B_IM] = pinned ? 0 : 1 / st[k + MG_B_M];
  st[k + MG_B_II] = pinned ? 0 : 1 / st[k + MG_B_I];
  st[k + MG_B_VX] = st[k + MG_B_VY] = st[k + MG_B_W] = 0;
  st[k + MG_B_GRAV] = 1;
}
// a pose de agora do Yǒng no mundo (a peça sai de onde o desenho a mostra)
function yngPoseSkel(F) {
  const C = charOf(F), A = C.anims[F.anim], P = new Float32Array(NP);
  if (A) sampleAnim(A, F.af, P); else P.set(C.seed);
  return solvePose(P, C.R, F.x, F.y, F.face);
}
// põe o corpo b no centro (x, y) com a direção (dx, dy) do mundo. O ângulo sai no referencial do lutador e é espelhado
// à mão (f = ±1): no slot espelhado o par cos/sin sai exatamente espelhado, bit a bit (mgSin é ímpar, mgCos é par)
function yngSetBody(W, b, x, y, dx, dy, f) {
  const a = mgAtan2(dy, dx * f), st = W.st, k = W.bo(b);
  st[k + MG_B_X] = st[k + MG_B_PX] = x; st[k + MG_B_Y] = st[k + MG_B_PY] = y;
  st[k + MG_B_C] = st[k + MG_B_PC] = mgCos(a) * f; st[k + MG_B_S] = st[k + MG_B_PS] = mgSin(a);
  st[k + MG_B_VX] = st[k + MG_B_VY] = st[k + MG_B_W] = 0;
}
// põe a peça no lugar dela no esqueleto S (f: o lado do lutador)
function yngPlacePiece(W, pc, S, f) {
  if (pc === YNG_PC_H) {
    yngSetBody(W, 6, S.head[0], S.head[1], S.head[0] - S.neck[0], S.head[1] - S.neck[1], f);
    return;
  }
  const front = pc === YNG_PC_F, e = front ? S.eF : S.eB, h = front ? S.hF : S.hB, b0 = pc * 3;
  const seg = (b, p, q) => yngSetBody(W, b, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2, q[0] - p[0], q[1] - p[1], f);
  seg(b0, S.sh, e); seg(b0 + 1, e, h);
  const k1 = W.bo(b0 + 1), c = W.st[k1 + MG_B_C], sn = W.st[k1 + MG_B_S], half = W.bget(b0 + 2, MG_B_HALF);
  yngSetBody(W, b0 + 2, h[0] + c * half, h[1] + sn * half, c, sn, f);
  // o cotovelo só dobra para o lado da dobra da pose (no espelho, o lado espelhado)
  const j = pc * 2, rel = W.relAngle(j);
  W.jset(j, MG_J_LO, rel >= 0 ? -0.1 : -2.9); W.jset(j, MG_J_HI, rel >= 0 ? 2.9 : 0.1);
}
// a peça com a velocidade do corpo mais rápido dela: YNG_TMP = [vx, vy, velocidade]
function yngVel(W, pc) {
  let best = -1;
  for (const b of YNG_BODIES[pc]) {
    const vx = W.bget(b, MG_B_VX), vy = W.bget(b, MG_B_VY), s = vx * vx + vy * vy;
    if (s > best) { best = s; YNG_TMP[0] = vx; YNG_TMP[1] = vy; }
  }
  YNG_TMP[2] = MG_SQRT(best);
  return YNG_TMP;
}
// o centro da peça (o punho ou a cabeça): o que a IA, o HUD e os efeitos leem
function yngPieceAt(W, pc, out) {
  const b = pc === YNG_PC_H ? 6 : pc * 3 + 1;
  out[0] = W.bget(b, MG_B_X); out[1] = W.bget(b, MG_B_Y);
  return out;
}

// ---------- lançar, prender, chamar ----------
// solta a peça pc da pose de agora com a velocidade (vx, vy) e o giro w; kind diz o que ela faz quando acerta
function yngLaunch(M, F, pc, vx, vy, w, kind) {
  yngInit(M, F);
  if (!F.yngW || yngIsOff(F, pc)) return false;
  const W = yngWorld(F);
  yngPlacePiece(W, pc, yngPoseSkel(F), F.face < 0 ? -1 : 1);
  const K = YNG_KINDS[kind];
  for (const b of YNG_BODIES[pc]) {
    yngPinBody(W, b, false);
    W.bset(b, MG_B_VX, vx); W.bset(b, MG_B_VY, vy); W.bset(b, MG_B_W, w);
    if (K && K.grav) W.bset(b, MG_B_GRAV, K.grav);
  }
  F.yngS[pc] = YNG_FLY; F.yngT[pc] = 0; F.yngHit[pc] = kind === YNG_K_TORN ? 1 : 0; F.yngKind[pc] = kind;
  F.yngV0[pc] = MG_SQRT(vx * vx + vy * vy) || 1; F.yngRest[pc] = 0; F.yngRet[pc] = 0; F.yngTorn[pc] = 0;
  if (kind !== YNG_K_TORN) F.yngThrows++;
  const p = yngPieceAt(W, pc, YNG_PA);
  emit(M, 'yngLaunch', F, { pc, kind, px: p[0], py: p[1], pvx: vx, pvy: vy });
  return true;
}
// lança a primeira peça presa de uma lista de preferência (vx e w no referencial do Yǒng); -1 se nenhuma saiu
function yngThrowAny(M, F, pref, vx, vy, w, kind) {
  const pc = yngFirstOn(F, pref);
  if (pc < 0) return -1;
  return yngLaunch(M, F, pc, F.face * vx, vy, F.face * w, kind) ? pc : -1;
}
// o especial que lança: a preferência da versão do golpe
const yngThrow = (M, F, vx, vy, w, kind) => yngThrowAny(M, F, YNG_THROW_PREF[F.mv] || [YNG_PC_F, YNG_PC_B, YNG_PC_H], vx, vy, w, kind);
function yngAttach(M, F, W, pc) {
  for (const b of YNG_BODIES[pc]) yngPinBody(W, b, true);
  F.yngS[pc] = YNG_ON; F.yngT[pc] = 0; F.yngHit[pc] = 0; F.yngRet[pc] = 0;
  if (F.yngTorn[pc]) { F.yngCrack[pc] = Math.max(F.yngCrack[pc], YNG_TORN_BACK); F.yngAcc[pc] = 0; F.yngTorn[pc] = 0; }
  emit(M, 'yngJoin', F, { pc });
}
// o Chamado do Barro: todas as peças soltas voltam pelo cordão (ret: o tipo do acerto da volta, para os combos)
function yngCallAll(M, F, ret) {
  yngInit(M, F);
  let n = 0;
  for (let pc = 0; pc < YNG_PCS; pc++) {
    const s = F.yngS[pc];
    if (s === YNG_ON) continue;
    F.yngS[pc] = YNG_CALL; F.yngT[pc] = 0; F.yngHit[pc] = 0; F.yngRet[pc] = ret || 0;
    n++;
  }
  if (n) {
    F.yngCalls++;
    // a jogada assinatura (medida): o rival entre uma peça e o Yǒng na hora do chamado (posição do fim do quadro anterior)
    const O = yngFoe(M.fighters[1 - F.slot]), W = yngWorld(F), q = [0, 0];
    let between = false;
    for (let pc = 0; pc < YNG_PCS; pc++) if (F.yngS[pc] === YNG_CALL && (yngPieceAt(W, pc, q)[0] - O.x) * (F.x - O.x) < 0) between = true;
    emit(M, 'yngCall', F, { n, between });
  }
  return n;
}
// tudo volta na hora (o supremo, a troca de round): sem efeito de volta
function yngSnapAll(M, F) {
  if (!F.yngW) return;
  const W = yngWorld(F);
  for (let pc = 0; pc < YNG_PCS; pc++) if (F.yngS[pc] !== YNG_ON) yngAttach(M, F, W, pc);
  for (const P of M.projectiles) if (P.type === 'yngPeca' && P.owner === F.slot && !P.dead) killProj(M, P, 'yngSnap');
  F.yngR = [0, 0, 0];
}
// volta mansa (pegou do chão ou esquecida): sem dano
function yngGoHome(M, F, pc, why) {
  F.yngS[pc] = YNG_HOME; F.yngT[pc] = why === 'forgot' ? YNG_FORGET_T : 0; F.yngHit[pc] = 1;
  emit(M, 'yngHome', F, { pc, why });
}
// guia a peça que volta: o começo dela (ombro do braço, centro da cabeça) vai reto ao encaixe; o resto vem arrastado
function yngGuide(W, F, pc, S) {
  const st = W.st, b0 = YNG_ROOTB[pc], tgt = pc === YNG_PC_H ? S.head : S.sh;
  const p = pc === YNG_PC_H ? [W.bget(b0, MG_B_X), W.bget(b0, MG_B_Y)] : W.endPoint(b0, -1, YNG_PA);
  const dx = tgt[0] - p[0], dy = tgt[1] - p[1], d = MG_SQRT(dx * dx + dy * dy) || 1e-6;
  const V = F.yngS[pc] === YNG_CALL ? YNG_CALL_V : F.yngT[pc] >= YNG_FORGET_T ? YNG_FORGOT_V : YNG_HOME_V;
  const sp = Math.min(V, d * 60), vx = dx / d * sp, vy = dy / d * sp;
  for (const b of YNG_BODIES[pc]) {
    const k = W.bo(b), on = b === b0 ? 1 : 0.35;
    st[k + MG_B_VX] += (vx - st[k + MG_B_VX]) * on; st[k + MG_B_VY] += (vy - st[k + MG_B_VY]) * on;
    st[k + MG_B_W] *= 0.85; st[k + MG_B_GRAV] = 0;
  }
  return d;
}

// ---------- o passo do gerente ----------
// fase 1: o mundo de um Yǒng anda (só quando há peça solta); devolve se há peça solta. A pose (solvePose) só é resolvida
// quando alguma peça está voltando para o encaixe
function yngStepWorld(M, F) {
  yngInit(M, F);
  if (!F.yngW) return false;
  const W = yngWorld(F);
  let loose = 0, S = null;
  for (let pc = 0; pc < YNG_PCS; pc++) {
    const s = F.yngS[pc];
    if (s === YNG_ON) continue;
    loose++;
    F.yngT[pc]++;
    if (s === YNG_CALL || s === YNG_HOME) yngGuide(W, F, pc, S || (S = yngPoseSkel(F)));
  }
  if (!loose) return false;
  W.step(1 / 60);
  yngTransitions(M, F, W, S);
  return true;
}
// fase 2: o radar que outro kit comeu (a órbita do Monolito, o poço) leva a força da peça junto: ela perde o voo e cai
// sem dano; depois os acertos e os chutes
function yngStrikes(M, F, O) {
  const W = yngWorld(F);
  for (let pc = 0; pc < YNG_PCS; pc++) if (F.yngR[pc] && !yngRadarOf(M, F, pc)) yngEaten(M, F, W, pc);
  if (M.phase !== 'fight') return;
  yngCollide(M, F, O, W);
  yngKicks(M, F, O, W);
}
function yngEaten(M, F, W, pc) {
  F.yngR[pc] = 0;
  const s = F.yngS[pc];
  if (s !== YNG_FLY && s !== YNG_CALL) return;
  for (const b of YNG_BODIES[pc]) {
    const k = W.bo(b), st = W.st;
    st[k + MG_B_VX] *= 0.12; st[k + MG_B_VY] = Math.max(0, st[k + MG_B_VY] * 0.12); st[k + MG_B_W] *= 0.3; st[k + MG_B_GRAV] = 1;
  }
  F.yngS[pc] = YNG_FLY; F.yngHit[pc] = 1; F.yngRest[pc] = 0; F.yngT[pc] = 0;
  const q = yngPieceAt(W, pc, YNG_PA);
  emit(M, 'yngEaten', F, { pc, px: q[0], py: q[1] });
}
function yngTransitions(M, F, W, S) {
  for (let pc = 0; pc < YNG_PCS; pc++) {
    const s = F.yngS[pc];
    if (s === YNG_ON) continue;
    if (s === YNG_CALL || s === YNG_HOME) {
      const tgt = pc === YNG_PC_H ? S.head : S.sh;
      const p = pc === YNG_PC_H ? yngPieceAt(W, pc, YNG_PB) : W.endPoint(YNG_ROOTB[pc], -1, YNG_PB);
      const dx = tgt[0] - p[0], dy = tgt[1] - p[1];
      if (dx * dx + dy * dy < YNG_ATTACH_D * YNG_ATTACH_D || F.yngT[pc] > 240 + (s === YNG_HOME ? YNG_FORGET_T : 0)) yngAttach(M, F, W, pc);
      continue;
    }
    const v = yngVel(W, pc)[2];
    if (s === YNG_FLY) {
      let touch = 0;
      for (const b of YNG_BODIES[pc]) if (W.bget(b, MG_B_CONTACT) > 0) touch = 1;
      F.yngRest[pc] = v < YNG_REST_V && touch ? F.yngRest[pc] + 1 : 0;
      if (F.yngRest[pc] >= YNG_REST_N) { F.yngS[pc] = YNG_GROUND; F.yngT[pc] = 0; const q = yngPieceAt(W, pc, YNG_PA); emit(M, 'yngRest', F, { pc, px: q[0], py: q[1] }); }
      continue;
    }
    // no chão: esquecida volta sozinha; o Yǒng passando por cima (sem golpear) pega e encaixa
    if (F.yngT[pc] >= YNG_FORGET_T) { yngGoHome(M, F, pc, 'forgot'); continue; }
    if (v > YNG_REST_V * 2) { F.yngS[pc] = YNG_FLY; F.yngRest[pc] = 0; continue; }
    const q = yngPieceAt(W, pc, YNG_PA);
    if (YNG_PICK_ST.has(F.st) && F.y > -4 && Math.abs(q[0] - F.x) < YNG_PICK_D && q[1] > -60) yngGoHome(M, F, pc, 'pick');
  }
}

// ---------- acertos ----------
function yngTouch(W, pc, boxes) {
  for (const b of YNG_BODIES[pc]) {
    const p = capsuleBoxHit(W.endPoint(b, -1, YNG_PA), W.endPoint(b, 1, YNG_PB), W.bget(b, MG_B_RAD), boxes);
    if (p) return p;
  }
  return null;
}
// o golpe da peça: o tipo de voo, a velocidade e o lado
function yngHitOf(F, O, kind, sp, dir, behind) {
  const K = YNG_KINDS[kind];
  const k = K.flat ? 1 : clamp(sp / K.v, 0.5, 1.15);
  const h = Object.assign({}, HIT_DEFAULTS, K.hit, { idx: 0, dir, yngPiece: 1 });
  h.dmg = Math.max(1, Math.round(K.dmg * k));
  h.g = Math.round(h.dmg * 0.4);
  if (!h.akb) h.akb = [h.kb[0], Math.min(h.kb[1], -380)];
  if (K.kdV && sp >= K.kdV) h.kd = true;
  if (K.pull) {
    // puxa o rival até YNG_CALL_GAP do Yǒng (no chão a velocidade exata do atrito do atordoamento)
    const wt = statsOf(O).weight || 1, gap = Math.abs(O.x - F.x) - YNG_CALL_GAP, toward = dir === yngSide(F.x - O.x, dir);
    if (toward && gap > 0) {
      h.kb = [Math.min(1500, Math.sqrt(2 * GROUND_FRICTION * 0.75 * gap)) * wt, 0];
      h.akb = [Math.min(1500, gap * 2.4) * wt, -340];
    } else { h.kb = [120, 0]; h.akb = [120, -340]; }
  }
  if (behind && K.back) h.unblock = true;
  return h;
}
function yngCollide(M, F, O, W) {
  const hb = hurtboxes(O);
  if (!hb.length) return;
  const rb = reflectBoxOf(O);
  for (let pc = 0; pc < YNG_PCS; pc++) {
    const s = F.yngS[pc];
    if (F.yngHit[pc] || !(s === YNG_CALL || (s === YNG_FLY && yngVel(W, pc)[2] >= YNG_DANGER_V))) continue;
    const kind = s === YNG_CALL ? F.yngRet[pc] || YNG_K_CALL : F.yngKind[pc];
    if (!YNG_KINDS[kind] || !YNG_KINDS[kind].dmg) continue;
    if (YNG_KINDS[kind].down && yngVel(W, pc)[1] <= 0) continue;
    // a parede do rival gasta o golpe da peça (a que voa volta; a chamada segue para casa sem ferir)
    const wall = wallTouched(M, O, bs => yngTouch(W, pc, bs));
    if (wall) {
      F.yngHit[pc] = 1; damageWall(M, wall, 0, F);
      if (s === YNG_FLY) for (const b of YNG_BODIES[pc]) W.st[W.bo(b) + MG_B_VX] *= -0.3;
      continue;
    }
    // o giro defensivo do rival rebate a peça como rebate um projétil (e a invulnerabilidade a projétil a deixa passar)
    if (rb) { const q = yngTouch(W, pc, [rb]); if (q) { yngReflect(M, F, O, W, pc, q); continue; } }
    if (O.pinv) continue;
    const p = yngTouch(W, pc, hb);
    if (p) yngStrike(M, F, O, W, pc, kind, p);
  }
}
// rebatida: o impulso de volta (para fora do rival, 15% mais rápida, para cima e girando ao contrário); a peça vira
// barro solto sem dano até assentar ou ser chamada de novo
function yngReflect(M, F, O, W, pc, p) {
  const d = yngSide(p[0] - O.x, O.face), v = yngVel(W, pc), sp = clamp(Math.abs(v[0]) * 1.15, 360, 1100);
  for (const b of YNG_BODIES[pc]) {
    const k = W.bo(b), st = W.st;
    st[k + MG_B_VX] = d * sp; st[k + MG_B_VY] = Math.min(st[k + MG_B_VY], 0) * 0.5 - 260; st[k + MG_B_W] *= -1; st[k + MG_B_GRAV] = 1;
  }
  F.yngS[pc] = YNG_FLY; F.yngHit[pc] = 1; F.yngRest[pc] = 0; F.yngT[pc] = 0;
  emit(M, 'reflect', O, { px: p[0], py: p[1] });
  emit(M, 'yngReflected', F, { pc, by: O.slot, px: p[0], py: p[1], dir: d });
}
function yngStrike(M, F, O, W, pc, kind, p) {
  const v = yngVel(W, pc), vx = v[0], sp = v[2], s = F.yngS[pc];
  const dir = s === YNG_CALL ? yngSide(F.x - O.x, F.face) : yngSide(vx, F.face);
  // pelas costas: a peça vem na direção para onde o rival olha
  const behind = Math.abs(vx) > 60 && sgn(vx) === O.face;
  const h = yngHitOf(F, O, kind, sp, dir, behind);
  const P = yngRadar(M, F, O, pc, W);
  F.yngHit[pc] = 1; F.yngStrikeK = kind; F.yngStrikeAt = M.frame;
  const r = applyContact(M, F, O, h, p, P);
  if (P && !P.dead && P.hits < 50) P.hits = 99;
  if (r === 'hit' && s === YNG_CALL) { F.yngCallHits++; if (behind) F.yngBackHits++; }
  // quem voa quica no rival com a troca de impulso; quem volta atravessa
  if (s === YNG_FLY && !YNG_KINDS[kind].pass) {
    for (const b of YNG_BODIES[pc]) {
      const k = W.bo(b), st = W.st;
      st[k + MG_B_VX] *= -0.3; st[k + MG_B_VY] = Math.min(st[k + MG_B_VY], 0) * 0.4 - 220; st[k + MG_B_W] *= -0.5;
    }
  }
  emit(M, 'yngStrike', F, { pc, r, kind, px: p[0], py: p[1], behind, dir, target: O.slot });
}

// ---------- chutes: o golpe que toca a peça caída (ou lenta) a manda longe ----------
// o que um acerto usa (1 = braço da frente, 2 = braço de trás, 4 = pé), uma vez por objeto de acerto: pelas juntas do
// acerto (seg, j) ou, nos combos de caixa fixa, pela marca `arm` do próprio acerto
const YNG_HIT_BITS = new WeakMap();
function yngHitBits(h) {
  let b = YNG_HIT_BITS.get(h);
  if (b === undefined) {
    const js = (h.j || []).concat(h.seg ? [].concat(...(typeof h.seg[0] === 'string' ? [h.seg] : h.seg)) : []);
    b = (js.includes('hF') || js.includes('eF') ? 1 : 0) | (js.includes('hB') || js.includes('eB') ? 2 : 0) | (js.includes('fF') || js.includes('fB') ? 4 : 0) | ((h.arm || 0) & 3);
    YNG_HIT_BITS.set(h, b);
  }
  return b;
}
// feet: só os acertos de pé (o Yǒng chuta a própria peça com a bota, não com o soco nem com as caixas dos combos)
function yngActiveBoxes(A, feet) {
  if (A.st !== 'attack') return null;
  const mv = moveOf(A);
  if (!mv || !mv.hits.length) return null;
  const out = [];
  let kb = null;
  for (const h of mv.hits) {
    const k = A.mf - h.f;
    if (k < 0 || k >= h.n || !h.boxes[k]) continue;
    if (feet && !(yngHitBits(h) & 4)) continue;
    for (const b of h.boxes[k]) out.push(worldBox(A, b));
    if (!kb) kb = h.kb;
  }
  return out.length ? { boxes: out, kb } : null;
}
function yngKicks(M, F, O, W) {
  const byO = yngActiveBoxes(O, false), byF = yngActiveBoxes(F, true);
  if (!byO && !byF) return;
  for (let pc = 0; pc < YNG_PCS; pc++) {
    const s = F.yngS[pc];
    if (s !== YNG_GROUND && !(s === YNG_FLY && yngVel(W, pc)[2] < YNG_DANGER_V)) continue;
    const q = yngPieceAt(W, pc, YNG_PA), qx = q[0];
    if (byO && F.yngKickO[pc] !== O.mvAt && yngTouch(W, pc, byO.boxes)) {
      F.yngKickO[pc] = O.mvAt;
      const d = yngSide(qx - O.x, O.face);
      yngKickPiece(W, pc, d * clamp(380 + Math.abs(byO.kb[0]) * 0.4, 380, 900), -clamp(300 + Math.max(0, -byO.kb[1]) * 0.35, 300, 1100), d * 14);
      F.yngS[pc] = YNG_FLY; F.yngHit[pc] = 1; F.yngKind[pc] = YNG_K_RIVAL; F.yngRest[pc] = 0; F.yngT[pc] = 0;
      emit(M, 'yngKicked', F, { pc, by: O.slot, px: qx, py: q[1] });
    } else if (byF && F.yngKickF[pc] !== F.mvAt && yngTouch(W, pc, byF.boxes)) {
      F.yngKickF[pc] = F.mvAt;
      const d = yngSide(qx - F.x, F.face), vx = d * clamp(620 + Math.abs(byF.kb[0]) * 0.4, 620, 1000), vy = -clamp(280 + Math.max(0, -byF.kb[1]) * 0.3, 280, 900);
      yngKickPiece(W, pc, vx, vy, d * 16);
      F.yngS[pc] = YNG_FLY; F.yngHit[pc] = 0; F.yngKind[pc] = YNG_K_KICK; F.yngRest[pc] = 0; F.yngT[pc] = 0;
      F.yngV0[pc] = MG_SQRT(vx * vx + vy * vy);
      emit(M, 'yngKickOwn', F, { pc, px: qx, py: q[1] });
    }
  }
}
function yngKickPiece(W, pc, vx, vy, w) {
  for (const b of YNG_BODIES[pc]) { W.bset(b, MG_B_VX, vx); W.bset(b, MG_B_VY, vy); W.bset(b, MG_B_W, w); W.bset(b, MG_B_GRAV, 1); }
}

// ---------- os radares: o projétil que deixa a IA rival (e os kits que varrem projéteis) enxergar a peça perigosa ----------
function yngRadarOf(M, F, pc) {
  const id = F.yngR[pc];
  if (!id) return null;
  for (const P of M.projectiles) if (P.id === id && !P.dead && P.type === 'yngPeca' && P.owner === F.slot) return P;
  return null;
}
function yngRadar(M, F, O, pc, W) {
  let P = yngRadarOf(M, F, pc);
  if (!P) { P = spawnProjectile(M, F, O, 'yngPeca', { pc }); F.yngR[pc] = P.id; }
  const q = yngPieceAt(W, pc, YNG_PB), v = yngVel(W, pc);
  P.x = q[0]; P.y = q[1]; P.vx = v[0]; P.vy = v[1]; P.face = yngSide(v[0], F.face); P.t = 1;
  return P;
}
function yngRadarSync(M, F, O, W) {
  for (let pc = 0; pc < YNG_PCS; pc++) {
    const s = F.yngS[pc];
    const danger = !F.yngHit[pc] && (s === YNG_CALL || (s === YNG_FLY && yngVel(W, pc)[2] >= YNG_DANGER_V));
    if (danger) { yngRadar(M, F, O, pc, W); continue; }
    const P = yngRadarOf(M, F, pc);
    if (P) killProj(M, P, 'yngRest');
    F.yngR[pc] = 0;
  }
}
PROJ.yngPeca = {
  life: 1e9, hits: 99, noClash: true, noReflect: true, pierce: true,
  hit: { dmg: 1, stun: 1, kb: [0, 0] },
  init(M, P, F, O, o) { P.x = F.x; P.y = F.y - 120; P.yngPc = o.pc; P.face = F.face; },
  // nunca acerta sozinho (quem acerta é a cápsula, no gerente); "novo" para a IA rival enxergar
  step(M, P) { P.t = 1; },
  active() { return false; },
  box(P) { return [P.x - 26, P.y - 26, 52, 52]; },
};
PROJ.yngMestre = {
  life: 1e9, hits: 1, solid: true, noClash: true, noReflect: true,
  hit: { dmg: 1, stun: 1, kb: [0, 0] },
  init(M, P) { P.x = YNG_OFF; P.y = YNG_FAR; P.t = 1000; },
  active() { return false; },
  box: () => [YNG_OFF, YNG_FAR, 1, 1],
  step(M, P) {
    P.x = YNG_OFF; P.y = YNG_FAR; P.t = 1000;
    const A = M.fighters[0], B = M.fighters[1];
    const a = !!A.yngS && yngStepWorld(M, A), b = !!B.yngS && yngStepWorld(M, B);
    if (a) yngStrikes(M, A, B);
    if (b) yngStrikes(M, B, A);
    if (A.yngS && A.yngW) yngRadarSync(M, A, B, yngWorld(A));
    if (B.yngS && B.yngW) yngRadarSync(M, B, A, yngWorld(B));
  },
};
// um gerente por partida, no começo da lista: anda a física antes de qualquer projétil
function yngEnsureMestre(M, F, O) {
  for (const P of M.projectiles) if (!P.dead && P.type === 'yngMestre') return;
  const P = spawnProjectile(M, F, O, 'yngMestre', {});
  P.owner = 1 - F.slot; P.x = YNG_OFF; P.y = YNG_FAR; P.vx = 0; P.vy = 0;
  M.projectiles.splice(M.projectiles.indexOf(P), 1); M.projectiles.unshift(P);
}

// ---------- versões de toco ----------
// golpe que usa o braço da frente (F) ou o de trás (B) num acerto
function yngHitUses(h, side) {
  const js = (h.j || []).concat(h.seg ? [].concat(...(typeof h.seg[0] === 'string' ? [h.seg] : h.seg)) : []);
  return js.includes('h' + side) || js.includes('e' + side);
}
// a pose com a mão recolhida a 60% do ombro
function yngTocoSpec(spec, fF, fB, lib) {
  const s = typeof spec === 'string' ? { p: spec } : Object.assign({}, spec);
  const name = Array.isArray(s.p) ? s.p[s.p.length - 1] : s.p, base = name ? lib[name] || POSES[name] : null;
  for (const [on, k] of [[fF, 'hF'], [fB, 'hB']]) {
    const v = on ? s[k] || (base && base[k]) : null;
    if (v) s[k] = [v[0] * YNG_TOCO_REACH, v[1] * YNG_TOCO_REACH];
  }
  return s;
}
function yngTocoOf(d, id, key, lib) {
  const fF = key.includes('F'), fB = key.includes('B');
  const anim = d.anim.map(([f, spec, e]) => (e === undefined ? [f, yngTocoSpec(spec, fF, fB, lib)] : [f, yngTocoSpec(spec, fF, fB, lib), e]));
  const hits = (d.hits || []).map(h => {
    if (!((fF && yngHitUses(h, 'F')) || (fB && yngHitUses(h, 'B')))) return h;
    return Object.assign({}, h, { dmg: Math.round(h.dmg * YNG_TOCO_DMG), pad: Math.round((h.pad || 16) * 0.85) });
  });
  const out = Object.assign({}, d, { anim, hits, hidden: true, yngSkip: YNG_TOCO_SKIP, yngToco: key, yngBase: id });
  delete out.yngArms;
  if (!d.chain && STRING_NEXT[id]) out.chain = { [id]: STRING_NEXT[id] };
  return out;
}
function yngMakeTocos() {
  const defs = MOVES.yong, lib = YNG_DEF.poses;
  for (const id of Object.keys(defs)) {
    const d = defs[id];
    if (d.special || d.super || d.hidden || id.includes('~') || FIN_IDS.has(id)) continue;
    let arms = 0;
    for (const h of d.hits || []) { if (yngHitUses(h, 'F')) arms |= 1; if (yngHitUses(h, 'B')) arms |= 2; }
    if (!arms) continue;
    d.yngArms = arms;
    for (const key of ['F', 'B', 'FB']) {
      const need = (key.includes('F') ? 1 : 0) | (key.includes('B') ? 2 : 0);
      if ((need & arms) === need) defs[id + '~' + key] = yngTocoOf(d, id, key, lib);
    }
  }
}

// ---------- câmera ----------
// as peças soltas que a câmera tenta enquadrar (src/engine/camera.js conta até 420 u do Yǒng); só leitura do estado
const YNG_CAM = [[0, 0], [0, 0], [0, 0]], YNG_CAM_OUT = [];
YNG_DEF.cameraPoints = F => {
  if (!F.yngS || !F.yngW) return null;
  YNG_CAM_OUT.length = 0;
  let W = null;
  for (let pc = 0; pc < YNG_PCS; pc++) {
    if (F.yngS[pc] === YNG_ON) continue;
    W = W || yngWorld(F);
    const q = yngPieceAt(W, pc, YNG_PB), o = YNG_CAM[pc];
    o[0] = q[0]; o[1] = q[1];
    YNG_CAM_OUT.push(o);
  }
  return YNG_CAM_OUT.length ? YNG_CAM_OUT : null;
};

// ---------- cadastro ----------
// o kit inteiro está pronto: as versões de toco saem das de base e só agora o Yǒng entra no elenco compilado
yngMakeTocos();
CHAR_DEFS.yong = YNG_DEF;
