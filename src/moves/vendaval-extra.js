// Vendaval — as CORRENTES e o REDEMOINHO como entidades da simulação. Constantes e estado em vendaval.js.
//
// ENTIDADES SEM CORPO (molde: chrono). Cada corrente e o redemoinho moram em M.projectiles só para andar no projStep,
// depois dos dois lutadores (simétrico nos slots 0 e 1). Ninguém pode lê-las como tiro: são `solid` (o motor, a IA e as
// buscas dos kits pulam), ficam em x = 1e6 e y = −9000 e o DONO é o rival (P.owner = 1 − slot); o slot do monge fica em
// P.vdv. A geometria fica nos campos próprios: x0/x1 (o vão), cx (o centro), yc (a altura da faixa), dir (o sentido) e
// kind ('faixa', 'sobe', 'desce').
//
// O QUE A CORRENTE LEVA. O corpo conta pelo centro (x, y − 90). Fora: cinemática, caído, nocauteado, levantando, preso
// por roteiro (noPush) e preso no redemoinho. Projétil livre: sem passo próprio (ou com `vdvRide`), sem caixa própria, não
// sólido, não preso.
'use strict';

const VDV_FREE_ST = new Set(['cine', 'cineVictim', 'ko', 'koDown', 'down', 'getup', 'grabbed', 'intro', 'victory', 'timeLose', 'frozen', 'thaw']);
const VDV_NO_SURF = new Set(['hitstun', 'juggle', 'blockstun', 'block', 'gbreak', 'parried']);

// ---------- entidades ----------
function vdvGhost(P, slot) {
  P.vdv = slot; P.owner = 1 - slot;
  P.x = VDV_OFF; P.y = VDV_FAR; P.vx = 0; P.vy = 0;
  return P;
}
const vdvGhostBox = () => [VDV_OFF, VDV_FAR, 1, 1];
function vdvKill(M, P, why) {
  if (P.dead) return;
  killProj(M, P, why);
  emit(M, 'vdvCurEnd', M.fighters[P.vdv], { kind: P.kind, x0: P.x0, x1: P.x1, cx: P.cx, dir: P.dir, id: P.id, why });
}
// o bastão risca uma corrente: o.a/o.b (o vão da faixa) ou o.x (o centro da coluna); o.dir (o sentido da faixa)
function vdvDraw(M, F, kind, o) {
  vdvInit(M, F);
  const O = M.fighters[1 - F.slot], cur = vdvCurrents(M, F.slot), lim = vdvLim();
  while (cur.length >= VDV_MAX) vdvKill(M, cur.shift(), 'old');
  const P = vdvGhost(spawnProjectile(M, F, O, 'vdvCorrente', {}), F.slot);
  P.kind = kind; P.dir = o.dir || F.face || 1; P.life = VDV_LIFE;
  if (kind === 'faixa') {
    P.x0 = clamp(Math.min(o.a, o.b), -lim, lim); P.x1 = clamp(Math.max(o.a, o.b), -lim, lim);
    P.cx = (P.x0 + P.x1) / 2; P.yc = VDV_BAND_Y;
  } else {
    P.cx = clamp(o.x, -lim + 40, lim - 40); P.x0 = P.cx - VDV_COL_W; P.x1 = P.cx + VDV_COL_W; P.yc = VDV_COL_TOP / 2;
  }
  F.vdvDrawn++; F.vdvLastKind = kind;
  F.vdvN = vdvCurrents(M, F.slot).length;
  emit(M, 'vdvCur', F, { kind, x0: P.x0, x1: P.x1, cx: P.cx, dir: P.dir, id: P.id, n: F.vdvN });
  return P;
}
// a corrente na frente do monge, pelos números da ficha
function vdvDrawFaixa(M, F, back) {
  const f = F.face || 1;
  return back ? vdvDraw(M, F, 'faixa', { a: F.x + f * 40, b: F.x + f * (40 + VDV_BAND_LEN), dir: -f })
    : vdvDraw(M, F, 'faixa', { a: F.x - f * 30, b: F.x + f * (VDV_BAND_LEN - 30), dir: f });
}

// ---------- o passo de uma corrente ----------
function vdvIn(P, B) {
  const by = B.y - 90;
  if (P.kind === 'faixa') return B.x >= P.x0 - 14 && B.x <= P.x1 + 14 && Math.abs(by - P.yc) <= VDV_BAND_H;
  return Math.abs(B.x - P.cx) <= VDV_COL_W + 10 && by >= VDV_COL_TOP && by <= 0;
}
const vdvTrapped = (M, B) => B.vdvTrapT > 0 && M.projectiles.some(W => !W.dead && W.id === B.vdvTrapW);
function vdvCarry(M, P, B, self) {
  if (B.y >= 0 && B.vy >= 0) B.vdvLiftT = 0;
  if (VDV_FREE_ST.has(B.st) || B.noPush || vdvTrapped(M, B) || !vdvIn(P, B)) return;
  const lim = vdvLim(), air = B.y < -2 || B.vy < 0;
  if (P.kind === 'faixa') {
    // o rival vai sempre; o monge só surfa quando já anda a favor (parado ou contra, a corrente dele não o leva)
    const v = !self ? VDV_BAND_V : B.vx * P.dir > 40 && !VDV_NO_SURF.has(B.st) ? VDV_SURF_V : 0;
    if (!v) return;
    B.x = clamp(B.x + P.dir * v * DT, -lim, lim);
    B.vdvRideF = M.frame;
  } else if (P.kind === 'sobe') {
    if (!air || B.vdvLiftF === M.frame || (B.vdvLiftT || 0) >= VDV_LIFT_T) return;
    const acc = self ? VDV_UP_ACC_SELF : VDV_UP_ACC, vmax = self ? VDV_UP_VMAX_SELF : VDV_UP_VMAX;
    if (B.vy > -vmax) B.vy = Math.max(-vmax, B.vy - acc * DT);
    B.vdvLiftF = M.frame; B.vdvLiftT = (B.vdvLiftT || 0) + 1;
  } else if (air) {
    B.vy += VDV_DOWN_ACC * DT; B.vx *= VDV_DOWN_DRAG;
  } else if (B.moveT <= 2) {
    B.moveK = Math.min(B.moveK, VDV_DOWN_WALK); B.moveT = 2;
  }
}
// projétil que a corrente leva: 1 = livre (sem passo próprio, ou com `vdvRide`): a corrente mexe na velocidade e pode
// devolvê-lo; 2 = com passo ou caixa próprios: a corrente só o desloca (não muda o dono); 0 = não é tiro de verdade e a
// corrente não toca: parado, sólido, preso, inativo (`active()` falso: gerentes, marionete, selos), permanente (vida
// acima de 600), sem dano ou marcador do motor (noReflect com noClash). Molde: gngTiroVem (capoeira)
function vdvRideKind(Q) {
  const def = PROJ[Q.type];
  if (Q.dead || Q.hold || !def || def.solid || def.aiIgnore) return 0;
  if ((def.active && !def.active(Q)) || (Q.life || def.life || 0) > VDV_SHOT_LIFE) return 0;
  const h = Q.hitOverride || def.hit;
  if (!h || !(h.dmg > 0) || (def.noReflect && def.noClash)) return 0;
  if ((!def.step || def.vdvRide) && !def.box && !def.noReflect) return 1;
  return Q.vx === 0 && Q.vy === 0 ? 0 : 2;
}
const vdvRides = Q => vdvRideKind(Q) > 0;
// o redemoinho só engole o que um choque comum de tiros também apagaria (sem noClash): o kit do dono já convive com essa
// perda; o que atravessa tudo (noClash, pierce) passa pelo redemoinho
const vdvSwallows = Q => vdvRides(Q) && !PROJ[Q.type].noClash;
function vdvCarryProj(M, P, Q) {
  const mine = Q.owner === P.vdv, kind = vdvRideKind(Q);
  if (P.kind === 'faixa') {
    if (Q.x < P.x0 || Q.x > P.x1 || Math.abs(Q.y - P.yc) > VDV_BAND_H + 20) return;
    if (kind === 2) { Q.x += P.dir * VDV_P_SHIFT; return; }
    const before = sgn(Q.vx) || Q.face || 1;
    Q.vx = clamp(Q.vx + P.dir * VDV_P_BAND, -VDV_P_VMAX, VDV_P_VMAX);
    // a corrente devolve: o tiro livre do rival que vira dentro dela passa a ser do monge
    if (!mine && Q.vx * before < 0) {
      Q.owner = P.vdv; Q.face = sgn(Q.vx) || P.dir; Q.t = Math.min(Q.t, 8); Q.hitCD = 0;
      const F = M.fighters[P.vdv];
      F.vdvTurned++;
      emit(M, 'vdvTurnback', F, { px: Q.x, py: Q.y, ptype: Q.type, dir: P.dir });
    }
    return;
  }
  if (Math.abs(Q.x - P.cx) > VDV_COL_W || Q.y < VDV_COL_TOP || Q.y > 0) return;
  if (P.kind === 'sobe') {
    if (kind === 2) Q.y -= VDV_P_SHIFT * 0.8;
    else { Q.vy = Math.max(-VDV_P_UPMAX, Q.vy - VDV_P_UP); Q.vx *= 0.985; }
    return;
  }
  // com passo próprio: só desce (o chão é dele); livre: desce e, se for do rival, morre no chão
  if (kind === 2) { Q.y = Math.min(Q.y + VDV_P_SHIFT, -2); return; }
  Q.vy = Math.min(900, Q.vy + VDV_P_DOWN);
  if (!mine && Q.y > -16) killProj(M, Q, 'vdvGround');
  else if (mine && Q.y > -30) { Q.y = -30; Q.vy = 0; }
}
function vdvCurStep(M, P) {
  P.x = VDV_OFF; P.y = VDV_FAR; P.vx = 0; P.vy = 0;
  if (!vdvLive(M)) return;
  for (const B of M.fighters) vdvCarry(M, P, B, B.slot === P.vdv);
  for (const Q of M.projectiles) if (Q !== P && vdvRides(Q)) vdvCarryProj(M, P, Q);
  vdvTryWhirl(M, M.fighters[P.vdv]);
}
PROJ.vdvCorrente = {
  life: VDV_LIFE, solid: true, worldOut: true, noClash: true, noReflect: true, aiIgnore: true,
  init() {}, box: vdvGhostBox, step: vdvCurStep,
};

// ---------- o Redemoinho ----------
// uma de cada tipo, com os três centros dentro de 520: as três se fecham na roda
function vdvTryWhirl(M, F) {
  const cur = vdvCurrents(M, F.slot);
  if (cur.length < VDV_KINDS.length) return null;
  const pick = VDV_KINDS.map(k => { for (let i = cur.length - 1; i >= 0; i--) if (cur[i].kind === k) return cur[i]; return null; });
  if (pick.some(p => !p)) return null;
  const xs = pick.map(p => p.cx);
  if (Math.max(...xs) - Math.min(...xs) > VDV_WHIRL_SPAN) return null;
  const lim = vdvLim(), cx = clamp((xs[0] + xs[1] + xs[2]) / 3, -lim + 120, lim - 120);
  for (const p of pick) vdvKill(M, p, 'whirl');
  const W = vdvGhost(spawnProjectile(M, F, M.fighters[1 - F.slot], 'vdvRedemoinho', {}), F.slot);
  W.cx = cx; W.life = VDV_WHIRL_LIFE; W.used = 0;
  F.vdvWhirls++;
  F.vdvN = vdvCurrents(M, F.slot).length;
  emit(M, 'vdvWhirl', F, { cx, id: W.id });
  return W;
}
const vdvTrappable = B => B.hp > 0 && B.inv <= 0 && !VDV_FREE_ST.has(B.st);
function vdvTrap(M, W, B, F) {
  W.used = 1;
  B.vdvTrapW = W.id; B.vdvTrapT = VDV_TRAP_T; B.vdvTrapH0 = B.comboHits;
  B.mv = null; B.wb = false; B.gb = false; B.chargeDone = false;
  setState(B, 'juggle'); B.stunT = 12; B.y = Math.min(B.y, -2);
  B.noPush = 1;
  playAnim(B, 'vdvWhirl');
  emit(M, 'vdvTrap', F, { target: B.slot, cx: W.cx });
}
function vdvRelease(M, W, B, why) {
  B.vdvTrapT = 0; B.vdvTrapW = -1; B.noPush = 0;
  if (B.st === 'juggle' && B.hp > 0 && !B.wb && !B.gb) { B.vy = Math.min(B.vy, -420); B.stunT = B.sf + 16; }
  emit(M, 'vdvFree', M.fighters[W.vdv], { target: B.slot, why, cx: W.cx });
}
// preso no olho: gira a 60 do chão (os golpes de chão alcançam), até VDV_TRAP_T quadros ou VDV_TRAP_HITS acertos; o
// quique (wb/gb) solta
function vdvTrapHold(M, W, B, broken) {
  const hits = B.comboHits - (B.vdvTrapH0 || 0), held = VDV_TRAP_T - B.vdvTrapT;
  // o golpe que fechou a roda (a Rajada que Desce crava) ainda chega nos primeiros quadros: não solta
  if (held <= VDV_TRAP_GRACE) { B.wb = false; B.gb = false; }
  if (broken || B.hp <= 0 || B.vdvTrapT <= 1 || hits >= VDV_TRAP_HITS || B.wb || B.gb || VDV_FREE_ST.has(B.st)) {
    vdvRelease(M, W, B, broken ? 'broken' : B.vdvTrapT <= 1 ? 'end' : 'hit');
    return;
  }
  B.vdvTrapT--;
  if (B.st !== 'juggle') setState(B, 'juggle');
  const ty = VDV_TRAP_Y + Math.sin(W.t * 0.18) * 10;
  B.x = lerp(B.x, W.cx, 0.3); B.y = Math.min(-2, lerp(B.y, ty, 0.3));
  B.vx = 0; B.vy = 0; B.grav = 1; B.noPush = 1;
  B.stunT = Math.max(B.stunT, B.sf + 6);
  if (B.anim !== 'vdvWhirl' && !(B.anim === 'airHit' && B.af < 10)) playAnim(B, 'vdvWhirl');
}
function vdvWhirlStep(M, W) {
  W.x = VDV_OFF; W.y = VDV_FAR; W.vx = 0; W.vy = 0;
  if (!vdvLive(M)) return;
  const F = M.fighters[W.vdv], B = M.fighters[1 - W.vdv];
  // o feitiço quebra se o monge apanhar
  const broken = F.st === 'hitstun' || F.st === 'juggle' || F.hp <= 0;
  const dx = W.cx - B.x;
  if (B.vdvTrapW === W.id && B.vdvTrapT > 0) vdvTrapHold(M, W, B, broken);
  else if (!broken && !W.used && vdvTrappable(B) && Math.abs(dx) <= VDV_WHIRL_R + 24 && B.y > -560) vdvTrap(M, W, B, F);
  else if (!broken && !VDV_FREE_ST.has(B.st) && !B.noPush && Math.abs(dx) > VDV_WHIRL_R && Math.abs(dx) <= VDV_PULL_R) {
    B.x = clamp(B.x + sgn(dx) * VDV_PULL_V, -vdvLim(), vdvLim());
  }
  // os tiros do rival que entram no redemoinho são engolidos
  for (const Q of M.projectiles) {
    if (Q !== W && vdvSwallows(Q) && Q.owner !== W.vdv && Math.abs(Q.x - W.cx) <= VDV_WHIRL_R && Q.y > -520) killProj(M, Q, 'vdvWhirl');
  }
  if (W.t >= W.life - 1 && B.vdvTrapW === W.id && B.vdvTrapT > 0) vdvRelease(M, W, B, 'end');
}
PROJ.vdvRedemoinho = {
  life: VDV_WHIRL_LIFE, solid: true, worldOut: true, noClash: true, noReflect: true, aiIgnore: true,
  init() {}, box: vdvGhostBox, step: vdvWhirlStep,
};
