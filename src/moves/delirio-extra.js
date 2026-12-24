// Delírio — o TENTÁCULO e a CAUDA como corpos físicos do MoveGo dentro da simulação, o gerente que os anda depois dos
// dois slots, o eco do Delírio, o radar que deixa a IA rival enxergar a ponta perigosa, as versões de forma dos golpes
// (`~T`, `~P`, `~C`) e o cadastro em CHAR_DEFS.
//
// O MUNDO: um MoveGoWorld por Delírio, 12 corpos e 10 juntas — o tentáculo (corpos 0 a 6, sete elos que afinam; o elo 0
// é o antebraço, preso no cotovelo da pose) e a cauda (7 a 11, cinco elos de escamas; o 7 preso no sacro). O elo preso é
// cinemático (massa inversa zero, posto a cada quadro na pose); os outros são soltos e guiados por um servo de
// velocidade: na guarda o ganho é baixo e a gravidade manda (o tentáculo pende e balança, a cauda arrasta no chão); no
// golpe o ganho sobe e o alvo vira o chicote (a ponta atrasa e acompanha). O estado inteiro é o Float64Array F.dlrW;
// MoveGoWorld.adopt volta a operar sobre ele a cada quadro. Só mg-math.js no mundo e nos acertos.
//
// O GERENTE (PROJ.dlrMestre): UM por partida, entidade sem corpo (sólida, em x = 1e6, invisível para a IA rival). Anda
// em projStep, depois dos dois slots, sempre na ordem dos slots: (1) os mundos de cada Delírio dão o passo; (2) as
// cápsulas da ponta testam as hurtboxes do rival na janela do golpe (applyContact com o radar; respeita a
// invulnerabilidade a projétil e o giro defensivo do rival) e os ecos do Delírio acertam; (3) os radares.
'use strict';

const DLR_NB = 12, DLR_NJ = 10, DLR_T0 = 0, DLR_TN = 7, DLR_C0 = 7, DLR_CN = 5;
const DLR_T_SEG = 18, DLR_C_SEG = 28, DLR_GRAV = 2200, DLR_WALL_PAD = 12;
const DLR_OFF = 1e6, DLR_FAR = -9000, DLR_PI = 3.141592653589793;
const DLR_PA = new Float64Array(2), DLR_PB = new Float64Array(2);
const dlrSmooth = u => u * u * (3 - 2 * u);

// ---------- o mundo ----------
function dlrWorldMake(R) {
  const W = new MoveGoWorld(DLR_NB, DLR_NJ, { substeps: 8, gravity: DLR_GRAV, floor: 0, wall: ARENA.half - DLR_WALL_PAD, mu: 0.6, rest: 0.15, restMin: 220, linDamp: 0.06 });
  const s = R.s, tl = DLR_T_SEG * s, cl = DLR_C_SEG * s;
  for (let i = 0; i < DLR_TN; i++) W.addBody({ m: 0.6 - i * 0.05, half: tl / 2, rad: (7.4 - i * 0.75) * s });
  for (let i = 0; i < DLR_CN; i++) W.addBody({ m: 0.9 - i * 0.12, half: cl / 2, rad: (9 - i * 1.3) * s, root: i === 0 });
  for (let i = 1; i < DLR_TN; i++) W.addJoint({ parent: i - 1, child: i, pa: [tl / 2, 0], ca: [-tl / 2, 0], lo: -0.95, hi: 0.95, damp: 2 });
  for (let i = 1; i < DLR_CN; i++) W.addJoint({ parent: DLR_C0 + i - 1, child: DLR_C0 + i, pa: [cl / 2, 0], ca: [-cl / 2, 0], lo: -0.8, hi: 0.8, damp: 2 });
  for (let b = 0; b < DLR_NB; b++) dlrPinBody(W, b, true);
  return W.st;
}
const DLR_WORLDS = new WeakMap();
function dlrWorld(F) {
  let W = DLR_WORLDS.get(F.dlrW);
  if (!W) { W = MoveGoWorld.adopt(F.dlrW, DLR_NB, DLR_NJ); DLR_WORLDS.set(F.dlrW, W); }
  return W;
}
function dlrPinBody(W, b, pinned) {
  const st = W.st, k = W.bo(b);
  st[k + MG_B_IM] = pinned ? 0 : 1 / st[k + MG_B_M];
  st[k + MG_B_II] = pinned ? 0 : 1 / st[k + MG_B_I];
  st[k + MG_B_VX] = st[k + MG_B_VY] = st[k + MG_B_W] = 0;
  st[k + MG_B_GRAV] = 1;
}
// a pose de agora do Delírio (o elo preso sai de onde o desenho o mostra)
function dlrPoseSkel(F) {
  const C = charOf(F), A = C.anims[F.anim], P = new Float32Array(NP);
  if (A) sampleAnim(A, F.af, P); else P.set(C.seed);
  return solvePose(P, C.R, F.x, F.y, F.face);
}
// põe o corpo b no centro (x, y) com o ângulo a do referencial do lutador (espelhado à mão: f = ±1)
function dlrSetBody(W, b, x, y, a, f, keepV) {
  const st = W.st, k = W.bo(b);
  if (!keepV) { st[k + MG_B_PX] = x; st[k + MG_B_PY] = y; st[k + MG_B_PC] = mgCos(a) * f; st[k + MG_B_PS] = mgSin(a); st[k + MG_B_VX] = st[k + MG_B_VY] = st[k + MG_B_W] = 0; }
  st[k + MG_B_X] = x; st[k + MG_B_Y] = y; st[k + MG_B_C] = mgCos(a) * f; st[k + MG_B_S] = mgSin(a);
}
const dlrChainBodies = ch => (ch ? [7, 8, 9, 10, 11] : [0, 1, 2, 3, 4, 5, 6]);
// a âncora da corrente e o ângulo do elo preso (referencial do lutador): o tentáculo no cotovelo, ao longo do
// antebraço; a cauda no sacro, para trás e para baixo
function dlrAnchor(F, ch, S, f, out) {
  if (!ch) {
    out[0] = S.eF[0]; out[1] = S.eF[1];
    return mgAtan2(S.hF[1] - S.eF[1], (S.hF[0] - S.eF[0]) * f);
  }
  const s = charOf(F).R.s, ux = S.neck[0] - S.hip[0], uy = S.neck[1] - S.hip[1], d = MG_SQRT(ux * ux + uy * uy) || 1;
  out[0] = S.hip[0] + ux / d * 6 * s - f * 8 * s; out[1] = S.hip[1] + uy / d * 6 * s;
  return DLR_PI - 0.95;
}
// o alvo de cada elo: o modo do servo e o progresso u (0 a 1) na janela
function dlrModeAngle(ch, mode, i, a0, u, prm, t) {
  const sw = mgSin(t * 0.07 + i * 0.8) * 0.14;
  if (mode === DLR_M_COIL) return a0 - 0.55 * i - 0.2;
  if (mode === DLR_M_WHIP) { const lag = clamp(u * 2.5 - i * 0.08, 0, 1); return lerp(a0 - 0.6, prm, lag) + mgSin(i * 1.3 + u * 6) * 0.05 * (1 - u); }
  if (mode === DLR_M_RAISE) return -DLR_PI / 2 - 0.15 * i + sw * 0.5;
  if (mode === DLR_M_SWEEP) { const v = clamp(u * 1.2 - i * 0.05, 0, 1); return lerp(DLR_PI - 0.25, 0.3, dlrSmooth(v)) + i * 0.03; }
  if (mode === DLR_M_OVER) { const v = clamp(u * 1.15 - i * 0.04, 0, 1); return lerp(DLR_PI + 0.1, 2 * DLR_PI + 0.5, dlrSmooth(v)); }
  // guarda: o tentáculo pende e enrola a ponta; a cauda desce e a ponta sobe
  return ch ? a0 + 0.2 * i + sw : a0 + 0.26 * i + sw;
}
// o servo da corrente neste quadro
function dlrServo(W, F, O, ch, S, f, t) {
  const st = W.st, bs = dlrChainBodies(ch), n = bs.length, len = W.bget(bs[0], MG_B_HALF) * 2;
  const A = DLR_PA, sv = dlrServoNow(F, ch);
  let a0 = dlrAnchor(F, ch, S, f, A);
  const mode = sv ? sv[3] : DLR_M_REST, u = sv ? clamp((F.mf - sv[0]) / Math.max(1, sv[1] - sv[0]), 0, 1) : 0, prm = sv && sv[4] !== undefined ? sv[4] : 0;
  if (!ch && mode === DLR_M_WHIP) a0 = lerp(a0, prm, clamp(u * 2, 0, 1));
  dlrSetBody(W, bs[0], A[0] + mgCos(a0) * f * len / 2, A[1] + mgSin(a0) * len / 2, a0, f, true);
  let px = A[0] + mgCos(a0) * f * len, py = A[1] + mgSin(a0) * len;
  const gain = mode === DLR_M_REST ? 0.09 : mode === DLR_M_COIL ? 0.35 : 0.6;
  // enlaçar: os elos seguem um arco em volta do peito do rival (a posição do fim do quadro anterior)
  let cx = 0, cy = 0, th = 0;
  if (mode === DLR_M_WRAP) { const Q = dlrFoe(O); cx = Q.x; cy = Q.y - 96; th = mgAtan2(py - cy, (px - cx) * f); }
  for (let i = 1; i < n; i++) {
    let tx, ty;
    if (mode === DLR_M_WRAP) {
      const r = len * 1.64, ti = th + i * 0.62;
      tx = cx + mgCos(ti) * f * r; ty = cy + mgSin(ti) * r;
    } else {
      const ai = dlrModeAngle(ch, mode, i, a0, u, prm, t);
      tx = px + mgCos(ai) * f * len / 2; ty = py + mgSin(ai) * len / 2;
      px += mgCos(ai) * f * len; py += mgSin(ai) * len;
    }
    const k = W.bo(bs[i]), g = gain * (1 - i * 0.045);
    st[k + MG_B_VX] += ((tx - st[k + MG_B_X]) / DT * 0.5 - st[k + MG_B_VX]) * g;
    st[k + MG_B_VY] += ((ty - st[k + MG_B_Y]) / DT * 0.5 - st[k + MG_B_VY]) * g;
    st[k + MG_B_W] *= 0.9;
  }
}
// a janela de servo do golpe de agora: [f0, f1, corrente, modo, parâmetro]
function dlrServoNow(F, ch) {
  if (F.st !== 'attack') return null;
  const mv = moveOf(F);
  if (!mv || !mv.dlrServo) return null;
  for (const sv of mv.dlrServo) if (sv[2] === ch && F.mf >= sv[0] && F.mf <= sv[1]) return sv;
  return null;
}
// põe a corrente inteira no alvo da guarda, parada (quando a forma nasce)
function dlrChainPlace(W, F, ch, S, f) {
  const bs = dlrChainBodies(ch), len = W.bget(bs[0], MG_B_HALF) * 2, A = DLR_PB;
  const a0 = dlrAnchor(F, ch, S, f, A);
  let px = A[0], py = A[1];
  for (let i = 0; i < bs.length; i++) {
    const ai = i ? dlrModeAngle(ch, DLR_M_REST, i, a0, 0, 0, 0) : a0;
    dlrSetBody(W, bs[i], px + mgCos(ai) * f * len / 2, py + mgSin(ai) * len / 2, ai, f, false);
    px += mgCos(ai) * f * len; py += mgSin(ai) * len;
    dlrPinBody(W, bs[i], i === 0);
  }
}
// rede de segurança: valor não finito ou elo longe da âncora → a corrente volta ao lugar
function dlrChainSane(W, ch, ax, ay) {
  for (const b of dlrChainBodies(ch)) {
    const x = W.bget(b, MG_B_X), y = W.bget(b, MG_B_Y), dx = x - ax, dy = y - ay;
    if (!(x === x && y === y) || dx * dx + dy * dy > 240 * 240) return false;
  }
  return true;
}
// a forma mudou: as correntes serão postas de novo no próximo passo
function dlrChainArm(M, F) { if (F.dlrChainOn) { F.dlrChainOn[0] = 0; F.dlrChainOn[1] = 0; } }
function dlrChainWanted(F, ch) {
  const c = dlrCmbOf(F);
  return ch ? F.dlrBack === DLR_CAUDA || c === DLR_CAUDA : F.dlrArm === DLR_TENT || c === DLR_TENT;
}
// fase 1: o mundo de um Delírio anda (só com tentáculo ou cauda no corpo); devolve se andou
function dlrStepWorld(M, F, O) {
  dlrInit(M, F);
  if (!F.dlrW) return false;
  const on = [dlrChainWanted(F, 0), dlrChainWanted(F, 1)];
  if (!on[0] && !on[1]) {
    if (F.dlrChainOn[0] || F.dlrChainOn[1]) { const W = dlrWorld(F); for (let b = 0; b < DLR_NB; b++) dlrPinBody(W, b, true); }
    F.dlrChainOn[0] = F.dlrChainOn[1] = 0;
    return false;
  }
  const W = dlrWorld(F), S = dlrPoseSkel(F), f = F.face < 0 ? -1 : 1;
  for (let ch = 0; ch < 2; ch++) {
    if (!on[ch]) {
      if (F.dlrChainOn[ch]) for (const b of dlrChainBodies(ch)) dlrPinBody(W, b, true);
      F.dlrChainOn[ch] = 0;
      continue;
    }
    dlrAnchor(F, ch, S, f, DLR_PA);
    if (!F.dlrChainOn[ch] || !dlrChainSane(W, ch, DLR_PA[0], DLR_PA[1])) { dlrChainPlace(W, F, ch, S, f); F.dlrChainOn[ch] = 1; }
    dlrServo(W, F, O, ch, S, f, M.frame);
  }
  W.step(DT);
  return true;
}

// ---------- acertos ----------
// os elos que acertam: a metade de fora do tentáculo, a cauda toda menos o sacro
function dlrChainTouch(W, ch, boxes) {
  const bs = ch ? [8, 9, 10, 11] : [2, 3, 4, 5, 6];
  for (let i = bs.length - 1; i >= 0; i--) {
    const b = bs[i], p = capsuleBoxHit(W.endPoint(b, -1, DLR_PA), W.endPoint(b, 1, DLR_PB), W.bget(b, MG_B_RAD) + 4, boxes);
    if (p) return p;
  }
  return null;
}
// a ponta da corrente (o que o radar, a IA e os efeitos leem)
function dlrTipOf(W, ch, out) {
  const b = ch ? 11 : 6;
  return W.endPoint(b, 1, out);
}
const DLR_HIT_CACHE = new WeakMap();
function dlrLashHit(L, dir) {
  let base = DLR_HIT_CACHE.get(L);
  if (!base) { base = Object.assign({}, HIT_DEFAULTS, L.hit, { idx: L.idx }); if (base.g === undefined || base.g === null) base.g = Math.round(base.dmg * 0.4); if (!base.akb) base.akb = [base.kb[0], Math.min(base.kb[1], -380)]; DLR_HIT_CACHE.set(L, base); }
  return Object.assign({}, base, { dir });
}
// fase 2: as pontas na janela do golpe (uma vez por acerto; o acerto de caixa do mesmo índice fica desligado).
// Como o combate do motor, primeiro os dois procuram o contato e só depois os dois aplicam (troca justa).
function dlrLashFind(M, F, O) {
  if (F.st !== 'attack' || !F.dlrChainOn) return null;
  const mv = moveOf(F);
  if (!mv || !mv.dlrLash) return null;
  const W = dlrWorld(F), out = [];
  for (const L of mv.dlrLash) {
    if (F.mf < L.f0 || F.mf > L.f1 || (F.hitMask & (1 << L.idx)) || !F.dlrChainOn[L.chain]) continue;
    const hb = hurtboxes(O);
    if (!hb.length) break;
    const wall = wallTouched(M, O, bs => dlrChainTouch(W, L.chain, bs));
    if (wall) { out.push({ L, wall }); continue; }
    const rb = reflectBoxOf(O);
    if (rb && dlrChainTouch(W, L.chain, [rb])) { out.push({ L, rb: 1 }); continue; }
    if (O.pinv || O.inv > 0) continue;
    const p = dlrChainTouch(W, L.chain, hb);
    if (p) out.push({ L, p: p.slice(), dir: dlrSide(O.x - F.x, F.face), echo: dlrEchoes(F) });
  }
  return out.length ? out : null;
}
function dlrLashApply(M, F, O, list) {
  for (const c of list) {
    const L = c.L;
    F.hitMask |= 1 << L.idx;
    if (c.wall) { F.connected = true; damageWall(M, c.wall, L.hit.dmg, F); continue; }
    if (c.rb) { emit(M, 'reflect', O, { px: O.x, py: O.y - 100 }); emit(M, 'dlrRebound', F, { chain: L.chain }); continue; }
    const p = c.p, P = dlrRadar(M, F, O, p[0], p[1]);
    const r = applyContact(M, F, O, dlrLashHit(L, c.dir), p, P);
    if (r === 'hit') F.dlrLashHits++;
    if (c.echo) dlrEchoMark(M, F, r, p); // visto na busca: numa troca, quem aplica depois já está atordoado
    emit(M, 'dlrLash', F, { r, chain: L.chain, px: p[0], py: p[1], dir: c.dir });
  }
}
// o eco do Delírio: a cópia violeta repete o golpe no ponto do acerto, seis quadros depois
function dlrEchoStep(M, F, O) {
  if (F.dlrEchoAt < 0 || M.frame < F.dlrEchoAt) return; // o congelamento do acerto passa o quadro marcado
  F.dlrEchoAt = -1;
  const x = F.dlrEchoX, y = F.dlrEchoY, box = [x - 44, y - 44, 88, 88];
  emit(M, 'dlrEcho', F, { px: x, py: y });
  if (O.pinv || O.inv > 0 || O.hp <= 0) return;
  for (const hu of hurtboxes(O)) {
    const p = overlapBox(box, hu);
    if (!p) continue;
    const dir = dlrSide(O.x - x, F.face);
    const h = Object.assign({}, HIT_DEFAULTS, { dmg: DLR_ECHO_DMG, stun: 14, bstun: 8, kb: [110, 0], akb: [100, -260], stop: 3, h: 'mid', fx: 'dlrEcho', sfx: 'dlrEcho', g: 3, idx: 0, dir, dlrEcho: 1 });
    const P = dlrRadar(M, F, O, p[0], p[1]);
    const r = applyContact(M, F, O, h, p, P);
    if (r === 'hit') F.dlrEchoes++;
    return;
  }
}

// ---------- o radar: deixa a IA rival (e quem varre projéteis) enxergar a ponta perigosa ----------
function dlrRadarOf(M, F) {
  if (!F.dlrR) return null;
  for (const P of M.projectiles) if (P.id === F.dlrR && !P.dead && P.type === 'dlrRadar' && P.owner === F.slot) return P;
  return null;
}
function dlrRadar(M, F, O, x, y) {
  let P = dlrRadarOf(M, F);
  if (!P) { P = spawnProjectile(M, F, O, 'dlrRadar', {}); F.dlrR = P.id; }
  P.x = x; P.y = y; P.vx = F.face * 400; P.vy = 0; P.face = F.face; P.t = 1;
  return P;
}
// enquanto a ponta está numa janela de acerto, o radar fica nela; fora disso, some
function dlrRadarSync(M, F, O) {
  let live = false;
  if (F.st === 'attack' && F.dlrChainOn) {
    const mv = moveOf(F);
    if (mv && mv.dlrLash) for (const L of mv.dlrLash) if (F.mf >= L.f0 - 4 && F.mf <= L.f1 && !(F.hitMask & (1 << L.idx)) && F.dlrChainOn[L.chain]) {
      const q = dlrTipOf(dlrWorld(F), L.chain, DLR_PA);
      dlrRadar(M, F, O, q[0], q[1]); live = true; break;
    }
  }
  if (live) return;
  const P = dlrRadarOf(M, F);
  if (P) killProj(M, P, 'dlrRest');
  F.dlrR = 0;
}
PROJ.dlrRadar = {
  life: 1e9, hits: 99, noClash: true, noReflect: true, pierce: true,
  hit: { dmg: 1, stun: 1, kb: [0, 0] },
  init(M, P, F) { P.x = F.x; P.y = F.y - 100; P.face = F.face; },
  step(M, P) { P.t = 1; },
  active() { return false; },
  box(P) { return [P.x - 22, P.y - 22, 44, 44]; },
  draw() {},
};
PROJ.dlrMestre = {
  life: 1e9, hits: 1, solid: true, noClash: true, noReflect: true,
  hit: { dmg: 1, stun: 1, kb: [0, 0] },
  init(M, P) { P.x = DLR_OFF; P.y = DLR_FAR; P.t = 1000; },
  active() { return false; },
  box: () => [DLR_OFF, DLR_FAR, 1, 1],
  draw() {},
  step(M, P) {
    P.x = DLR_OFF; P.y = DLR_FAR; P.t = 1000;
    const A = M.fighters[0], B = M.fighters[1];
    for (const [F, O] of [[A, B], [B, A]]) if (F.dlrMeltGo) { if (F.st === 'attack' && F.mvAt === F.dlrMeltGo) dlrMeltCross(M, F, O); F.dlrMeltGo = 0; }
    const a = !!A.dlrQ && dlrStepWorld(M, A, B), b = !!B.dlrQ && dlrStepWorld(M, B, A);
    const la = a && dlrLashFind(M, A, B), lb = b && dlrLashFind(M, B, A);
    if (la) dlrLashApply(M, A, B, la);
    if (lb) dlrLashApply(M, B, A, lb);
    if (A.dlrQ) dlrEchoStep(M, A, B);
    if (B.dlrQ) dlrEchoStep(M, B, A);
    if (A.dlrQ) dlrRadarSync(M, A, B);
    if (B.dlrQ) dlrRadarSync(M, B, A);
  },
};
function dlrEnsureMestre(M, F, O) {
  for (const P of M.projectiles) if (!P.dead && P.type === 'dlrMestre') return;
  const P = spawnProjectile(M, F, O, 'dlrMestre', {});
  P.owner = 1 - F.slot; P.x = DLR_OFF; P.y = DLR_FAR; P.vx = 0; P.vy = 0;
  M.projectiles.splice(M.projectiles.indexOf(P), 1); M.projectiles.unshift(P);
}

// ---------- versões de forma dos golpes ----------
// atrasa em `off` quadros tudo o que acontece do quadro 1 em diante (a partida fica mais longa)
const dlrShiftK = (keys, off) => keys.map(k => (k[0] >= 1 ? [k[0] + off].concat(k.slice(1)) : k.slice()));
const dlrShiftW = (w, off) => (w ? [w[0] + off, w[1] + off] : w);
function dlrShifted(d, off) {
  const out = Object.assign({}, d, { s: d.s + off, anim: dlrShiftK(d.anim, off) });
  if (d.vel) out.vel = dlrShiftK(d.vel, off);
  if (d.impulse) out.impulse = dlrShiftK(d.impulse, off);
  if (d.ev) out.ev = dlrShiftK(d.ev, off);
  if (d.proj) out.proj = dlrShiftK(d.proj, off);
  for (const w of ['cw', 'noPush', 'inv', 'pinv', 'armor', 'reflect']) if (d[w]) out[w] = dlrShiftW(d[w], off);
  out.hits = (d.hits || []).map(h => Object.assign({}, h, { f: h.f + off }));
  if (d.script) { const fn = d.script; out.script = (M, F, O, f) => { if (f >= off) fn(M, F, O, f - off); }; }
  return out;
}
// o acerto da ponta (sem caixa nem juntas: quem toca é a cápsula)
function dlrLashOf(h, mul, chain, extra) {
  const hit = Object.assign({}, h, { dmg: Math.max(1, Math.round(h.dmg * mul)) }, extra || {});
  delete hit.seg; delete hit.j; delete hit.box; delete hit.pad; delete hit.f; delete hit.n;
  return hit;
}
// o ângulo do chicote de cada golpe de leve (referencial do lutador; negativo sobe)
const DLR_WHIP_ANG = { L1: -0.1, L2: -0.04, LF: -0.06, LF2: 0, LD: 0.62, LD2: 0.7, LU: -1.05, LU2: -0.85, LB: -0.12, LB2: -0.04, JL: 0.6, JLD: 1.05 };
const DLR_TENT_ANIM = { L2: 'L1', LD2: 'LD' };
const DLR_TENT_OFF = 3, DLR_TENT_DMG = 0.9;
const DLR_TAIL_SLIDE = 520;
const DLR_PINCA_OFF = 4, DLR_PINCA_DMG = 1.25, DLR_PINCA_G = 25;
function dlrTentOf(id, d) {
  // a segunda batida é do braço de trás: com o Tentáculo quem repete é o da frente, a pose do primeiro golpe
  const a = DLR_TENT_ANIM[id], src = a ? Object.assign({}, d, { anim: MOVES.delirio[a].anim.map(k => [k[0] ? k[0] + d.s - MOVES.delirio[a].s : 0, ...k.slice(1)]), hits: d.hits.map(h => Object.assign({}, h, { seg: DLR_ARM_F })) }) : d;
  const out = dlrShifted(src, DLR_TENT_OFF), h0 = out.hits[0];
  out.hits = out.hits.map(h => Object.assign({}, h, { dmg: Math.max(1, Math.round(h.dmg * DLR_TENT_DMG)), fx: 'dlrWhip', sfx: 'dlrWhip' }));
  const s = out.s, end = h0.f + h0.n + 1;
  out.dlrServo = [[1, s - 4, 0, DLR_M_COIL], [s - 3, end + 3, 0, DLR_M_WHIP, DLR_WHIP_ANG[id] || 0]];
  out.dlrLash = [{ f0: h0.f, f1: end + 4, chain: 0, idx: 0, hit: dlrLashOf(d.hits[0], DLR_TENT_DMG, 0, { fx: 'dlrWhip', sfx: 'dlrWhip', stop: (d.hits[0].stop || 5) + 1 }) }];
  out.ev = (out.ev || []).filter(e => e[0] < s).concat([[s - 2, 'dlrCoilFx'], [s, 'dlrWhipFx']]);
  return out;
}
function dlrPincaOf(id, d) {
  const out = dlrShifted(d, DLR_PINCA_OFF);
  out.hits = out.hits.map(h => {
    const dmg = Math.max(1, Math.round(h.dmg * DLR_PINCA_DMG));
    return Object.assign({}, h, { dmg, g: Math.round(dmg * 0.4) + DLR_PINCA_G, stop: (h.stop || 6) + 3, fx: 'dlrCrush', sfx: 'dlrClack' });
  });
  out.ev = (out.ev || []).concat([[out.s - 3, 'dlrPincaOpenFx']]);
  return out;
}
function dlrCaudaOf(id, d) {
  const out = Object.assign({}, d, { hits: d.hits.map(h => Object.assign({}, h)) }), h0 = d.hits[0], end = h0.f + h0.n + 2;
  out.dlrServo = [[Math.max(1, d.s - 4), end + 6, 1, DLR_M_SWEEP]];
  // a rasteira longa: o corpo desliza junto com a varrida
  out.vel = [[0, 0], [Math.max(1, h0.f - 4), 120], [h0.f, DLR_TAIL_SLIDE], [h0.f + h0.n, 0]];
  out.dlrLash = [{ f0: h0.f, f1: end, chain: 1, idx: 0, hit: dlrLashOf(h0, 1, 1, { fx: 'dlrTail', sfx: 'dlrWhip' }) }];
  out.ev = (out.ev || []).concat([[h0.f, 'dlrTailFx']]);
  return out;
}
const DLR_TENT_IDS = ['L1', 'L2', 'LF', 'LF2', 'LD', 'LD2', 'LU', 'LU2', 'LB', 'LB2', 'JL', 'JLD'];
const DLR_PINCA_IDS = ['H', 'HF', 'HU'];
const DLR_CAUDA_IDS = ['KD', 'KD2'];
function dlrMakeForms() {
  const defs = MOVES.delirio;
  const add = (id, key, d) => {
    d.hidden = true; d.dlrForm = key; d.dlrBase = id;
    if (!d.chain && STRING_NEXT[id]) d.chain = { [id]: STRING_NEXT[id] };
    defs[id + '~' + key] = d;
  };
  for (const id of DLR_TENT_IDS) if (defs[id]) add(id, 'T', dlrTentOf(id, defs[id]));
  for (const id of DLR_PINCA_IDS) if (defs[id]) add(id, 'P', dlrPincaOf(id, defs[id]));
  for (const id of DLR_CAUDA_IDS) if (defs[id]) add(id, 'C', dlrCaudaOf(id, defs[id]));
  for (const id of ['KB~C', 'JS~A', 'SU~A']) if (defs[id]) { defs[id].hidden = true; defs[id].dlrBase = id.split('~')[0]; defs[id].dlrForm = id.split('~')[1]; }
}

// ---------- cadastro ----------
// o kit inteiro está pronto: as versões de forma saem das de base e só agora o Delírio entra no elenco compilado
dlrMakeForms();
CHAR_DEFS.delirio = DLR_DEF;
