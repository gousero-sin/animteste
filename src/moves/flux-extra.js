// Flux: os SÓIS no MoveGo (um mundo de 3 círculos por Flux em F.flxW, readotado a cada quadro), o gerente, o radar da IA
// rival, as Fusões e o cadastro. O gerente PROJ.flxMestre (x = 1e6: a IA o ignora) anda depois dos dois slots, na ordem
// deles: mundos e fusões, acertos e rebatidas, radares. Flux contra Flux dá o mesmo nos dois slots.
'use strict';

const FLX_NB = 3;
const FLX_GRAV = 900, FLX_WALL_PAD = 14, FLX_CEIL = -700, FLX_RAD = 20, FLX_PARK_Y = -5000;
const FLX_PULL_G = 6.0e6, FLX_PULL_MIN = 90, FLX_PULL_MAX = 1400;
const FLX_CONV_A = 5600, FLX_CONV_V = 1400, FLX_CALL_ABSORB = 46;
const FLX_FUSE_PAD = 18, FLX_HYPER_D = 140, FLX_NOVA_R = 115, FLX_HYPER_R = 150;
const FLX_ZEN_HOVER = 90, FLX_COLD_DAMP = 0.985, FLX_REST_V = 60;
const FLX_OFF = 1e6, FLX_FAR = -9000;
const FLX_PA = new Float64Array(2), FLX_PB = new Float64Array(2), FLX_V = new Float64Array(3);

// ---------- o mundo ----------
function flxWorldMake() {
  const W = new MoveGoWorld(FLX_NB, 0, { substeps: 8, gravity: FLX_GRAV, floor: 0, wall: ARENA.half - FLX_WALL_PAD, mu: 0.25, rest: 0.82, restMin: 120, linDamp: 0.01 });
  for (let b = 0; b < FLX_NB; b++) W.addBody({ m: 1, half: 0, rad: FLX_RAD, x: 0, y: FLX_PARK_Y, root: true, mu: 0.3 });
  for (let b = 0; b < FLX_NB; b++) flxPark(W, b);
  return W.st;
}
// o invólucro do mundo sobre o estado F.flxW (um por estado: o replay, que copia o Float64Array, ganha o dele)
const FLX_WORLDS = new WeakMap();
function flxWorld(F) {
  let W = FLX_WORLDS.get(F.flxW);
  if (!W) { W = MoveGoWorld.adopt(F.flxW, FLX_NB, 0); FLX_WORLDS.set(F.flxW, W); }
  return W;
}
// Sol apagado: preso longe, parado
function flxPark(W, b) {
  const st = W.st, k = W.bo(b);
  st[k + MG_B_IM] = 0; st[k + MG_B_II] = 0;
  st[k + MG_B_X] = st[k + MG_B_PX] = 0; st[k + MG_B_Y] = st[k + MG_B_PY] = FLX_PARK_Y;
  st[k + MG_B_C] = st[k + MG_B_PC] = 1; st[k + MG_B_S] = st[k + MG_B_PS] = 0;
  st[k + MG_B_VX] = st[k + MG_B_VY] = st[k + MG_B_W] = 0;
  st[k + MG_B_GRAV] = 1;
}
function flxSetVel(W, b, vx, vy) { const st = W.st, k = W.bo(b); st[k + MG_B_VX] = vx; st[k + MG_B_VY] = vy; }
// acelera o Sol para (tx, ty) com a aceleração acc (u/s²), no máximo a vmax
function flxSteer(W, b, tx, ty, acc, vmax) {
  const st = W.st, k = W.bo(b), dx = tx - st[k + MG_B_X], dy = ty - st[k + MG_B_Y], d = MG_SQRT(dx * dx + dy * dy) || 1;
  let vx = st[k + MG_B_VX] + dx / d * acc * DT, vy = st[k + MG_B_VY] + dy / d * acc * DT;
  const v = MG_SQRT(vx * vx + vy * vy);
  if (v > vmax) { vx *= vmax / v; vy *= vmax / v; }
  st[k + MG_B_VX] = vx; st[k + MG_B_VY] = vy;
}
// a velocidade do Sol: FLX_V = [vx, vy, velocidade]
function flxVel(W, b) {
  const st = W.st, k = W.bo(b), vx = st[k + MG_B_VX], vy = st[k + MG_B_VY];
  FLX_V[0] = vx; FLX_V[1] = vy; FLX_V[2] = MG_SQRT(vx * vx + vy * vy);
  return FLX_V;
}
function flxAt(W, b, out) { out[0] = W.bget(b, MG_B_X); out[1] = W.bget(b, MG_B_Y); return out; }
// o tipo de voo (os dos combos inclusive)
const flxKindOf = k => FLX_KINDS[k] || FLX_COMBO_KINDS[k] || null;

// ---------- nascer, apagar ----------
// acende um Sol do tipo `kind` em (x, y) com a velocidade (vx, vy); sem vaga, o mais velho se apaga. Devolve o índice
function flxLaunch(M, F, kind, x, y, vx, vy, o) {
  flxInit(M, F);
  if (!F.flxW) return -1;
  const W = flxWorld(F);
  let b = -1;
  for (let i = 0; i < FLX_NB; i++) if (!F.flxOn[i]) { b = i; break; }
  if (b < 0) {
    b = 0;
    for (let i = 1; i < FLX_NB; i++) if (F.flxSeq[i] < F.flxSeq[b]) b = i;
    flxOff(M, F, b, 'replace');
  }
  const lim = ARENA.half - FLX_WALL_PAD - FLX_RAD - 1, st = W.st, k = W.bo(b);
  x = clamp(x, -lim, lim); y = clamp(y, FLX_CEIL + FLX_RAD, -FLX_RAD - 1);
  st[k + MG_B_X] = st[k + MG_B_PX] = x; st[k + MG_B_Y] = st[k + MG_B_PY] = y;
  st[k + MG_B_C] = st[k + MG_B_PC] = 1; st[k + MG_B_S] = st[k + MG_B_PS] = 0;
  st[k + MG_B_IM] = 1 / st[k + MG_B_M]; st[k + MG_B_II] = 1 / st[k + MG_B_I];
  st[k + MG_B_VX] = vx; st[k + MG_B_VY] = vy; st[k + MG_B_W] = (vx > 0 ? 1 : vx < 0 ? -1 : 0) * 6;
  const K = flxKindOf(kind);
  st[k + MG_B_GRAV] = K && K.grav !== undefined ? K.grav : 1;
  F.flxOn[b] = 1; F.flxK[b] = kind; F.flxT[b] = 0; F.flxHit[b] = 0; F.flxSeq[b] = ++F.flxSeqN;
  F.flxBatF[b] = o && o.bat ? -1 : F.mvAt; F.flxBatO[b] = -1; F.flxPh[b] = 0; F.flxG[b] = 0; F.flxDmg[b] = o && o.dmg || 0; F.flxCk[b] = o && o.ck || 0;
  if (o && o.goTo) { F.flxG[b] = o.goTo[2]; F.flxGx[b] = clamp(o.goTo[0], -lim, lim); F.flxGy[b] = o.goTo[1]; }
  F.flxSpawned++;
  emit(M, 'flxSunBorn', F, { i: b, kind, px: x, py: y });
  return b;
}
function flxOff(M, F, b, why) {
  if (!F.flxOn[b]) return;
  const W = flxWorld(F), q = flxAt(W, b, FLX_PA);
  emit(M, 'flxSunEnd', F, { i: b, why, px: q[0], py: q[1], kind: F.flxK[b] });
  F.flxOn[b] = 0; F.flxK[b] = 0;
  flxPark(W, b);
  const P = flxRadarOf(M, F, b);
  if (P) killProj(M, P, 'flxEnd');
  F.flxR[b] = 0;
}
// troca o tipo de voo (e a gravidade do Sol junto)
function flxSetKind(F, W, b, kind) {
  F.flxK[b] = kind; F.flxHit[b] = 0;
  const K = flxKindOf(kind);
  W.bset(b, MG_B_GRAV, K && K.grav !== undefined ? K.grav : 1);
}
// ---------- o passo do mundo ----------
function flxStepWorld(M, F) {
  if (!F.flxW || !F.flxOn) return false;
  const n = flxCount(F);
  if (!n) { F.flxConv = 0; return false; }
  const W = flxWorld(F), st = W.st;
  // (a) a atração mútua (só entre os Sóis dela, não os refletidos)
  if (n >= 2) {
    for (let a = 0; a < FLX_NB; a++) {
      if (!F.flxOn[a] || F.flxK[a] === FLX_K_REFL) continue;
      for (let c = a + 1; c < FLX_NB; c++) {
        if (!F.flxOn[c] || F.flxK[c] === FLX_K_REFL) continue;
        const ka = W.bo(a), kc = W.bo(c), dx = st[kc + MG_B_X] - st[ka + MG_B_X], dy = st[kc + MG_B_Y] - st[ka + MG_B_Y];
        const d2 = Math.max(dx * dx + dy * dy, FLX_PULL_MIN * FLX_PULL_MIN), d = MG_SQRT(d2);
        const acc = Math.min(FLX_PULL_MAX, FLX_PULL_G / d2) * DT, ux = dx / d * acc, uy = dy / d * acc;
        st[ka + MG_B_VX] += ux; st[ka + MG_B_VY] += uy; st[kc + MG_B_VX] -= ux; st[kc + MG_B_VY] -= uy;
      }
    }
  }
  // (b) a Convergência Solar: com dois ou mais, todos disparam para o centro deles; com um só, ele vira o Chamado
  if (F.flxConv > 0) {
    F.flxConv--;
    let cx = 0, cy = 0, m = 0, one = -1;
    for (let b = 0; b < FLX_NB; b++) {
      if (!F.flxOn[b] || F.flxK[b] === FLX_K_REFL || F.flxK[b] === FLX_K_CALL) continue;
      cx += st[W.bo(b) + MG_B_X]; cy += st[W.bo(b) + MG_B_Y]; m++; one = b;
    }
    if (m === 1) { flxSetKind(F, W, one, FLX_K_CALL); F.flxPh[one] = 0; F.flxG[one] = 0; F.flxConv = 0; }
    else if (m >= 2) {
      cx /= m; cy /= m;
      for (let b = 0; b < FLX_NB; b++) {
        if (!F.flxOn[b] || F.flxK[b] === FLX_K_REFL || F.flxK[b] === FLX_K_CALL) continue;
        flxSteer(W, b, cx, cy, FLX_CONV_A, FLX_CONV_V);
        F.flxG[b] = 0;
        if (F.flxK[b] === FLX_K_ZEN) F.flxPh[b] = 0;
      }
    }
  }
  // (c) o Chamado volta para a mão dela (atravessa o rival no caminho); os Sóis que vão para um lugar (o Poço subindo)
  for (let b = 0; b < FLX_NB; b++) {
    if (!F.flxOn[b]) continue;
    const k = W.bo(b);
    if (F.flxK[b] === FLX_K_CALL) { flxSteer(W, b, F.x + F.face * 40, F.y - 120, FLX_CONV_A, FLX_CONV_V); continue; }
    if (F.flxG[b] <= 0) continue;
    F.flxG[b]--;
    const dx = F.flxGx[b] - st[k + MG_B_X], dy = F.flxGy[b] - st[k + MG_B_Y], kk = F.flxG[b] > 0 ? 9 : 0;
    st[k + MG_B_VX] = clamp(dx * kk, -1100, 1100); st[k + MG_B_VY] = clamp(dy * kk, -1100, 1100);
  }
  W.step(DT);
  // (d) teto, fases e tempo de vida
  for (let b = 0; b < FLX_NB; b++) {
    if (!F.flxOn[b]) continue;
    const k = W.bo(b), kind = F.flxK[b];
    F.flxT[b]++;
    if (st[k + MG_B_Y] < FLX_CEIL + FLX_RAD) { st[k + MG_B_Y] = FLX_CEIL + FLX_RAD; if (st[k + MG_B_VY] < 0) st[k + MG_B_VY] *= -0.5; }
    if (kind === FLX_K_ZEN && F.flxPh[b] === 0 && st[k + MG_B_VY] >= 0 && F.flxConv <= 0) {
      // o Zênite chegou ao alto: para e paira; depois cai devagar (e acerta de cima se vier rápido)
      F.flxPh[b] = 1; st[k + MG_B_VX] *= 0.2; st[k + MG_B_VY] = 0; st[k + MG_B_GRAV] = 0; F.flxHit[b] = 0;
      emit(M, 'flxZenith', F, { i: b, px: st[k + MG_B_X], py: st[k + MG_B_Y] });
    } else if (kind === FLX_K_ZEN && F.flxPh[b] >= 1) {
      st[k + MG_B_VX] *= 0.9; st[k + MG_B_VY] = 0;
      if (++F.flxPh[b] > FLX_ZEN_HOVER) flxSetKind(F, W, b, FLX_K_ZENDOWN);
    } else if (kind === FLX_K_COLD) {
      st[k + MG_B_VX] *= FLX_COLD_DAMP;
    } else if (kind === FLX_K_WHITE && F.flxT[b] > 8 && flxVel(W, b)[2] < FLX_DANGER_V * 0.8) {
      flxSetKind(F, W, b, FLX_K_COLD);
    } else if (kind === FLX_K_CALL) {
      // o Chamado chega à mão: o Sol volta para dentro dela
      const dx = F.x + F.face * 40 - st[k + MG_B_X], dy = F.y - 120 - st[k + MG_B_Y];
      if ((++F.flxPh[b] > 6 && dx * dx + dy * dy < FLX_CALL_ABSORB * FLX_CALL_ABSORB) || F.flxPh[b] > 90) { flxOff(M, F, b, 'absorb'); continue; }
    }
    // o Sol de combo que não foi usado esfria logo
    const K = flxKindOf(F.flxK[b]);
    if (K && K.temp && F.flxT[b] > K.temp) flxSetKind(F, W, b, FLX_K_COLD);
    if (F.flxT[b] >= FLX_LIFE) flxOff(M, F, b, 'life');
  }
  flxFuse(M, F, W);
  return true;
}

// ---------- a Fusão: dois Sóis dela que se tocam viram Supernova; três juntos, Hipernova ----------
function flxFuse(M, F, W) {
  const st = W.st;
  for (let a = 0; a < FLX_NB; a++) {
    if (!F.flxOn[a] || F.flxK[a] === FLX_K_REFL) continue;
    for (let c = a + 1; c < FLX_NB; c++) {
      if (!F.flxOn[c] || F.flxK[c] === FLX_K_REFL) continue;
      const ka = W.bo(a), kc = W.bo(c), dx = st[kc + MG_B_X] - st[ka + MG_B_X], dy = st[kc + MG_B_Y] - st[ka + MG_B_Y];
      const lim = 2 * FLX_RAD + FLX_FUSE_PAD;
      if (dx * dx + dy * dy > lim * lim) continue;
      let x = (st[ka + MG_B_X] + st[kc + MG_B_X]) / 2, y = (st[ka + MG_B_Y] + st[kc + MG_B_Y]) / 2;
      // o terceiro perto do centro entra junto: Hipernova
      let third = -1;
      for (let e = 0; e < FLX_NB; e++) {
        if (e === a || e === c || !F.flxOn[e] || F.flxK[e] === FLX_K_REFL) continue;
        const ke = W.bo(e), ex = st[ke + MG_B_X] - x, ey = st[ke + MG_B_Y] - y;
        if (ex * ex + ey * ey <= FLX_HYPER_D * FLX_HYPER_D) third = e;
      }
      if (third >= 0) { const ke = W.bo(third); x = (x * 2 + st[ke + MG_B_X]) / 3; y = (y * 2 + st[ke + MG_B_Y]) / 3; }
      // a fusão dos Sóis de combo é a de bolso (o dano do combo)
      const ck = F.flxCk[a] || F.flxCk[c], dmg = F.flxDmg[a] || F.flxDmg[c];
      const kind = third >= 0 ? 2 : ck ? 3 : 1;
      flxOff(M, F, a, 'fuse'); flxOff(M, F, c, 'fuse');
      if (third >= 0) flxOff(M, F, third, 'fuse');
      F.flxFusions++;
      if (kind === 2) F.flxHypers++;
      flxNova(M, F, x, Math.min(y, -FLX_RAD), kind, dmg);
      return;
    }
  }
}
// a explosão: projétil de vida curta pelo caminho comum do projStep; o estrondo toca no evento flxFusion
const FLX_NOVA_HIT = {
  1: { dmg: 78, stun: 34, bstun: 18, kb: [260, -900], akb: [260, -960], stop: 12, h: 'mid', fx: 'flxNova', sfx: 'flxSunHit', chip: 8, big: 2, flxNova: 1 },
  2: { dmg: 96, stun: 40, bstun: 24, kb: [320, -1000], akb: [320, -1040], stop: 14, h: 'mid', fx: 'flxHyper', sfx: 'flxSunHit', chip: 14, g: 150, big: 2, flxNova: 2 },
  3: { dmg: 40, stun: 40, bstun: 16, kb: [0, 0], akb: [0, -10], stop: 10, h: 'mid', fx: 'flxNova', sfx: 'flxSunHit', chip: 4, big: 1, flxNova: 1 },
};
function flxNova(M, F, x, y, kind, dmg) {
  const O = M.fighters[1 - F.slot];
  const P = spawnProjectile(M, F, O, 'flxNova', { x, y, kind, dmg });
  emit(M, 'flxFusion', F, { px: x, py: y, kind, id: P.id, target: O.slot });
  return P;
}
PROJ.flxNova = {
  life: 6, hits: 1, noReflect: true, noClash: true, worldOut: true, rehit: 99,
  hit: { dmg: 78, stun: 30, kb: [260, -900] },
  init(M, P, F, O, o) {
    P.x = o.x; P.y = o.y; P.vx = 0; P.vy = 0; P.face = flxSide(O.x - o.x, F.face);
    P.flxKind = o.kind; P.flxR = o.kind === 2 ? FLX_HYPER_R : FLX_NOVA_R;
    const base = FLX_NOVA_HIT[o.kind] || FLX_NOVA_HIT[1];
    const h = Object.assign({}, HIT_DEFAULTS, base, { idx: 0, dir: P.face });
    if (o.kind === 3 && o.dmg) h.dmg = o.dmg;
    if (h.g === null) h.g = Math.round(h.dmg * 0.4);
    P.hitOverride = h;
  },
  step(M, P) { P.vx = 0; P.vy = 0; },
  box(P) { return [P.x - P.flxR, P.y - P.flxR, P.flxR * 2, P.flxR * 2]; },
};

// ---------- acertos ----------
// o círculo (centro c, raio r) toca alguma caixa? Devolve o ponto de contato (dentro da caixa) ou null
function flxCircleHit(cx, cy, r, boxes) {
  for (const bx of boxes) {
    const px = clamp(cx, bx[0], bx[0] + bx[2]), py = clamp(cy, bx[1], bx[1] + bx[3]), dx = cx - px, dy = cy - py;
    if (dx * dx + dy * dy <= r * r) return [px, py];
  }
  return null;
}
// o golpe do Sol: o tipo de voo, a velocidade e o lado
function flxHitOf(F, b, kind, sp, dir) {
  const K = flxKindOf(kind);
  const k = K.flat || K.combo ? 1 : clamp(sp / K.v, 0.6, 1.13);
  const h = Object.assign({}, HIT_DEFAULTS, K.hit, { idx: 0, dir, flxSun: 1 });
  h.dmg = Math.max(1, Math.round((K.combo ? F.flxDmg[b] || K.dmg : K.dmg) * k));
  h.g = Math.round(h.dmg * 0.4);
  if (!h.akb) h.akb = [h.kb[0], Math.min(h.kb[1], -380)];
  return h;
}
// a caixa de reflexo do rival na janela do giro defensivo dele (null fora dela): a mesma regra do projétil comum
function flxReflectBox(O) {
  if (O.st !== 'attack') return null;
  const mv = moveOf(O);
  if (!mv || !mv.reflect || O.mf < mv.reflect[0] || O.mf > mv.reflect[1]) return null;
  return worldBox(O, mv.reflectBox || [-20, -200, 150, 200]);
}
// o Sol está perigoso agora (machuca quem tocar)?
function flxDanger(F, W, b) {
  if (!F.flxOn[b] || F.flxHit[b]) return false;
  const K = flxKindOf(F.flxK[b]);
  if (!K || !K.dmg) return false;
  if (K.touch || K.combo || F.flxK[b] === FLX_K_CALL) return true;
  const v = flxVel(W, b);
  if (K.down && v[1] <= 0) return false;
  return v[2] >= FLX_DANGER_V;
}
function flxCollide(M, F, O, W) {
  const hbO = hurtboxes(O), hbF = hurtboxes(F), rb = flxReflectBox(O);
  for (let b = 0; b < FLX_NB; b++) {
    if (!flxDanger(F, W, b)) continue;
    const K = flxKindOf(F.flxK[b]), q = flxAt(W, b, FLX_PA);
    // o Sol refletido machuca a própria Flux
    if (K.self) {
      if (F.pinv || !hbF.length) continue;
      const p = flxCircleHit(q[0], q[1], FLX_RAD, hbF);
      if (p) flxStrike(M, F, F, W, b, p);
      continue;
    }
    // o giro defensivo do rival devolve o Sol contra ela (e a invulnerabilidade a projétil o deixa passar)
    if (rb && F.flxK[b] !== FLX_K_WELL && !K.combo) {
      const p = flxCircleHit(q[0], q[1], FLX_RAD, [rb]);
      if (p) { flxReflect(M, F, O, W, b, p); continue; }
    }
    if (O.pinv || !hbO.length) continue;
    const p = flxCircleHit(q[0], q[1], FLX_RAD, hbO);
    if (p) flxStrike(M, F, O, W, b, p);
  }
}
// rebatida pelo giro defensivo: o Sol volta contra a Flux, 15% mais rápido
function flxReflect(M, F, O, W, b, p) {
  const v = flxVel(W, b), d = flxSide(F.x - O.x, -O.face), sp = clamp(Math.abs(v[0]) * 1.15, 520, 1200);
  // mirado no peito dela: o arco que, com a gravidade do Refletido, chega a (F.x, F.y − 110)
  const q = flxAt(W, b, FLX_PB), t = Math.max(0.12, Math.abs(F.x - q[0]) / sp), g = FLX_GRAV * FLX_KINDS[FLX_K_REFL].grav;
  flxSetKind(F, W, b, FLX_K_REFL);
  flxSetVel(W, b, d * sp, clamp((F.y - 110 - q[1]) / t - 0.5 * g * t, -700, 500));
  F.flxPh[b] = 0; F.flxG[b] = 0;
  F.flxRefl++;
  emit(M, 'reflect', O, { px: p[0], py: p[1] });
  emit(M, 'flxReflected', F, { i: b, by: O.slot, px: p[0], py: p[1], dir: d });
}
// o Sol b da Flux F acerta `victim` (a própria Flux, se for o Sol refletido: o crédito do acerto é do rival)
function flxStrike(M, F, victim, W, b, p) {
  const v = flxVel(W, b), vx = v[0], sp = v[2], kind = F.flxK[b], K = flxKindOf(kind);
  const side = flxSide(victim.x - p[0], F.face);
  const dir = kind === FLX_K_WELL || K.combo || kind === FLX_K_CALL ? side : flxSide(vx, side);
  const h = flxHitOf(F, b, kind, sp, dir);
  const rival = M.fighters[1 - F.slot], credit = K.self ? rival : F;
  const P = flxRadar(M, F, rival, b, W);
  P.owner = credit.slot;
  F.flxHit[b] = 1;
  const r = applyContact(M, credit, victim, h, p, P);
  if (!P.dead) P.owner = F.slot;
  // quem voa quica para trás e esfria; o Chamado atravessa
  if (!K.pass) {
    const st = W.st, k = W.bo(b);
    st[k + MG_B_VX] = -st[k + MG_B_VX] * 0.3 - (kind === FLX_K_WELL || K.combo ? dir * 260 : 0);
    st[k + MG_B_VY] = Math.min(st[k + MG_B_VY], 0) * 0.4 - 240;
    flxSetKind(F, W, b, FLX_K_COLD);
    F.flxHit[b] = 1; F.flxPh[b] = 0; F.flxG[b] = 0;
  }
  emit(M, 'flxStrike', F, { i: b, r, kind, px: p[0], py: p[1], dir, target: victim.slot, dmg: h.dmg });
}

// ---------- bilhar: os golpes que tocam os Sóis ----------
// as caixas ativas do golpe (null fora do ativo) e a de rebater dos combos (flxBatBox: { f, box, v, kind })
const FLX_BOXES = [];
function flxActiveBoxes(A, own) {
  if (A.st !== 'attack') return null;
  const mv = moveOf(A);
  if (!mv) return null;
  FLX_BOXES.length = 0;
  const bb = own && mv.flxBatBox;
  if (bb) {
    if (A.mf >= bb.f[0] && A.mf <= bb.f[1]) FLX_BOXES.push(worldBox(A, bb.box));
    return FLX_BOXES.length ? { boxes: FLX_BOXES, v: bb.v, kind: bb.kind || FLX_K_WHITE, mv } : null;
  }
  if (own && !mv.flxBat) return null;
  for (const h of mv.hits || []) {
    const k = A.mf - h.f;
    if (k < 0 || k >= h.n || !h.boxes || !h.boxes[k]) continue;
    for (const bx of h.boxes[k]) FLX_BOXES.push(worldBox(A, bx));
  }
  return FLX_BOXES.length ? { boxes: FLX_BOXES, v: own ? mv.flxBat : null, kind: FLX_K_WHITE, mv } : null;
}
function flxBats(M, F, O, W) {
  const st = W.st;
  const byF = flxActiveBoxes(F, true);
  if (byF) {
    for (let b = 0; b < FLX_NB; b++) {
      if (!F.flxOn[b] || F.flxBatF[b] === F.mvAt) continue;
      const q = flxAt(W, b, FLX_PA);
      if (!flxCircleHit(q[0], q[1], FLX_RAD + 6, byF.boxes)) continue;
      F.flxBatF[b] = F.mvAt;
      const vx = F.face * byF.v[0], vy = byF.v[1];
      flxSetKind(F, W, b, byF.kind);
      st[W.bo(b) + MG_B_VX] = vx; st[W.bo(b) + MG_B_VY] = vy; st[W.bo(b) + MG_B_W] = F.face * 14;
      F.flxPh[b] = 0; F.flxG[b] = 0; F.flxT[b] = Math.min(F.flxT[b], FLX_LIFE - 120);
      F.flxBats++;
      emit(M, 'flxBat', F, { i: b, px: q[0], py: q[1], dir: F.face, kind: byF.kind });
    }
  }
  const byO = flxActiveBoxes(O, false);
  if (!byO) return;
  for (let b = 0; b < FLX_NB; b++) {
    if (!F.flxOn[b] || F.flxBatO[b] === O.mvAt || F.flxK[b] === FLX_K_REFL) continue;
    const q = flxAt(W, b, FLX_PA);
    if (!flxCircleHit(q[0], q[1], FLX_RAD, byO.boxes)) continue;
    F.flxBatO[b] = O.mvAt;
    // o rival rebate o Sol para longe dele e o esfria
    const d = flxSide(q[0] - O.x, O.face);
    flxSetKind(F, W, b, FLX_K_COLD);
    F.flxHit[b] = 1;
    st[W.bo(b) + MG_B_VX] = d * 640; st[W.bo(b) + MG_B_VY] = -320; st[W.bo(b) + MG_B_GRAV] = 0.75;
    F.flxPh[b] = 0; F.flxG[b] = 0;
    emit(M, 'flxKnocked', F, { i: b, by: O.slot, px: q[0], py: q[1], dir: d });
  }
}
// o Clarão da Alvorada: os Sóis perto dela saem empurrados para fora (acesos em Sol Branco)
function flxPulse(M, F, r, v) {
  flxInit(M, F);
  if (!F.flxW || !flxCount(F)) return 0;
  const W = flxWorld(F), st = W.st;
  let n = 0;
  for (let b = 0; b < FLX_NB; b++) {
    if (!F.flxOn[b]) continue;
    const q = flxAt(W, b, FLX_PA), dx = q[0] - F.x, dy = q[1] - (F.y - 100), d = MG_SQRT(dx * dx + dy * dy);
    if (d > r) continue;
    const ux = d > 1 ? dx / d : F.face, uy = d > 1 ? dy / d : 0;
    flxSetKind(F, W, b, FLX_K_WHITE);
    st[W.bo(b) + MG_B_VX] = ux * v; st[W.bo(b) + MG_B_VY] = Math.min(uy * v, 0) - 160;
    F.flxPh[b] = 0; F.flxG[b] = 0; F.flxBatF[b] = F.mvAt;
    n++;
    emit(M, 'flxBat', F, { i: b, px: q[0], py: q[1], dir: flxSide(dx, F.face), kind: FLX_K_WHITE });
  }
  F.flxBats += n;
  return n;
}

// ---------- os radares ----------
function flxRadarOf(M, F, b) {
  const id = F.flxR[b];
  if (!id) return null;
  for (const P of M.projectiles) if (P.id === id && !P.dead && P.type === 'flxSol') return P;
  return null;
}
function flxRadar(M, F, O, b, W) {
  let P = flxRadarOf(M, F, b);
  if (!P) { P = spawnProjectile(M, F, O, 'flxSol', { i: b }); F.flxR[b] = P.id; }
  const q = flxAt(W, b, FLX_PB), v = flxVel(W, b);
  P.x = q[0]; P.y = q[1]; P.vx = v[0]; P.vy = v[1]; P.face = flxSide(v[0], F.face); P.t = 1; P.owner = F.slot;
  return P;
}
function flxRadarSync(M, F, O, W) {
  for (let b = 0; b < FLX_NB; b++) {
    // só os Sóis rápidos (e o Zênite subindo) aparecem: o Poço pairando não trava a IA rival
    const K = F.flxOn[b] ? flxKindOf(F.flxK[b]) : null;
    const danger = K && !K.touch && !K.self && flxDanger(F, W, b);
    if (danger) { flxRadar(M, F, O, b, W); continue; }
    const P = flxRadarOf(M, F, b);
    if (P) killProj(M, P, 'flxCalm');
    F.flxR[b] = 0;
  }
}
PROJ.flxSol = {
  life: 1e9, hits: 99, noClash: true, noReflect: true, pierce: true, worldOut: true,
  hit: { dmg: 1, stun: 1, kb: [0, 0] },
  init(M, P, F, O, o) { P.x = F.x; P.y = F.y - 120; P.flxI = o.i; P.face = F.face; },
  // nunca acerta sozinho (quem acerta é o círculo, no gerente); "novo" para a IA rival enxergar
  step(M, P) { P.t = 1; },
  active() { return false; },
  box(P) { return [P.x - 28, P.y - 28, 56, 56]; },
};
PROJ.flxMestre = {
  life: 1e9, hits: 1, solid: true, noClash: true, noReflect: true, worldOut: true,
  hit: { dmg: 1, stun: 1, kb: [0, 0] },
  init(M, P) { P.x = FLX_OFF; P.y = FLX_FAR; P.t = 1000; },
  active() { return false; },
  box: () => [FLX_OFF, FLX_FAR, 1, 1],
  step(M, P) {
    P.x = FLX_OFF; P.y = FLX_FAR; P.t = 1000;
    const A = M.fighters[0], B = M.fighters[1];
    const a = !!A.flxOn && flxStepWorld(M, A), b = !!B.flxOn && flxStepWorld(M, B);
    const live = M.phase === 'fight';
    if (a && live) { const W = flxWorld(A); flxCollide(M, A, B, W); flxBats(M, A, B, W); }
    if (b && live) { const W = flxWorld(B); flxCollide(M, B, A, W); flxBats(M, B, A, W); }
    if (A.flxOn && A.flxW) flxRadarSync(M, A, B, flxWorld(A));
    if (B.flxOn && B.flxW) flxRadarSync(M, B, A, flxWorld(B));
  },
};
// um gerente por partida, no começo da lista: anda a física antes de qualquer projétil
function flxEnsureMestre(M, F, O) {
  for (const P of M.projectiles) if (!P.dead && P.type === 'flxMestre') return;
  const P = spawnProjectile(M, F, O, 'flxMestre', {});
  P.owner = 1 - F.slot; P.x = FLX_OFF; P.y = FLX_FAR; P.vx = 0; P.vy = 0;
  M.projectiles.splice(M.projectiles.indexOf(P), 1); M.projectiles.unshift(P);
}

// ---------- câmera ----------
// os Sóis acesos que a câmera tenta enquadrar (src/engine/camera.js conta até 420 u da Flux); só leitura do estado
const FLX_CAM = [[0, 0], [0, 0], [0, 0]], FLX_CAM_OUT = [];
FLX_DEF.cameraPoints = F => {
  if (!F.flxOn || !F.flxW) return null;
  FLX_CAM_OUT.length = 0;
  let W = null;
  for (let b = 0; b < FLX_NB; b++) {
    if (!F.flxOn[b]) continue;
    W = W || flxWorld(F);
    const o = FLX_CAM[b];
    o[0] = W.bget(b, MG_B_X); o[1] = W.bget(b, MG_B_Y);
    FLX_CAM_OUT.push(o);
  }
  return FLX_CAM_OUT.length ? FLX_CAM_OUT : null;
};

// ---------- cadastro ----------
CHAR_DEFS.flux = FLX_DEF;
