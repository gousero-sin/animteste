// Golpes do Monge Feiticeiro da Névoa (dados) — a mecânica (o BANCO DE NÉVOA), os golpes de base do turíbulo e os
// projéteis de névoa (a mão, a serpente, a garça, o sopro do pouso e o gerente dos bancos). Os outros ficam em
// cerracao-special.js (especiais, Incensar o Chão, A Mão que Puxa, aéreos de especial, supremo), cerracao-plus.js
// (direções, aéreos de ↓ e o combo neutro), cerracao-combos.js (sequências) e cerracao-extra.js (a IA e o cadastro).
//
// MECÂNICA DE ASSINATURA — O BANCO DE NÉVOA. Tudo é estado da simulação (determinístico, igual nos slots 0 e 1), com o
// prefixo `crr`:
//  - BANCOS (F.crrBanks, até 3): { x, w, d } — centro, meia-largura (70 a 230) e densidade (0 a 100). O quarto
//    substitui o mais ralo; banco novo que encosta em outro se junta a ele.
//  - FAZER NÉVOA: Exalar a Cerração (SD), Incensar o Chão (HD), Cair em Névoa (JSD), os pesados do turíbulo que acertam
//    (crrPuff), o fim dos combos fluidos (crrFin) e o supremo.
//  - DESFAZER: −1 a cada 24 quadros (não com ele dentro); o rival dispersa com contato (−10), projétil (−0,8/quadro),
//    golpe ativo (−1,2/quadro) e corrida (−0,3/quadro) dentro do banco; vento e fogo dispersam ×2,5.
//  - PERDIDO: rival com os pés num banco de densidade >= 30: não se vira sozinho (noTurnT, mais 12 quadros depois de
//    sair) e não defende o que vem pelas costas (crrModHit: o golpe ou a criatura de névoa que vem do lado de trás dele
//    vira `unblock`). Sempre tem saída: o primeiro golpe pelas costas ACORDA o rival (ele se vira e fica 90 quadros sem
//    se perder de novo), cada perdição dura no máximo 60 quadros (depois, 120 sem se perder) e quem segura a direção do
//    monge por 15 quadros ACHA O RUMO (90 sem se perder).
//  - PASSO VELADO: dentro do próprio banco (>= 20), o dash e o recuo dele são intangíveis do começo ao fim.
// Tudo que olha os dois lutadores ao mesmo tempo roda no GERENTE (PROJ.crrMgr), no projStep, depois dos dois: o que ele
// decide vale igual com o monge no slot 0 ou no 1. Nos golpes, a posição do rival é a do fim do quadro anterior
// (crrFoe: histAt), a mesma para os dois lados. O gerente é uma entidade sem corpo (sólida, em x 1e6, com o rival como
// dono e o slot do monge em P.crr): nenhuma IA nem kit o lê como tiro.
'use strict';

const CRR_BANKS = 3, CRR_DMAX = 100, CRR_WMIN = 70, CRR_WMAX = 230, CRR_DGONE = 3;
const CRR_LOST_D = 30, CRR_STEP_D = 20, CRR_LOST_TAIL = 12, CRR_LOST_TOP = -170, CRR_BACK_EPS = 8;
// a saída do Perdido: o teto de cada perdição, a imunidade depois dele, a do golpe pelas costas e a de achar o rumo
const CRR_LOST_MAX = 60, CRR_LOST_IMM = 120, CRR_WAKE_IMM = 90, CRR_FIND_T = 24;
const CRR_DECAY_T = 24, CRR_CUT_HIT = 10, CRR_CUT_PROJ = 0.8, CRR_CUT_SWING = 1.2, CRR_CUT_RUN = 0.3, CRR_HOT_K = 2.5;
const CRR_PUFF = 10, CRR_PUFF_NEW = 25, CRR_PUFF_W = 80, CRR_FIN = 20, CRR_FIN_NEW = 40, CRR_FIN_W = 110;
// vento e fogo do rival dispersam mais
const CRR_HOT = new Set(['wind', 'vendaval', 'storm', 'lava', 'pirra', 'infernal', 'pavio', 'huli', 'dormam', 'samael', 'nevoa']);
const CRR_RUN_ST = new Set(['run', 'dash', 'backdash', 'airdash']);
const CRR_FIND_ST = new Set(['idle', 'walk', 'block', 'brake', 'run', 'dash', 'backdash', 'land']);
const CRR_GHOST_X = 1e6, CRR_GHOST_Y = -9000;

const CRR_HAND = ['sh', 'eF', 'hF'];
const CRR_CENSER = ['sh', 'eF', 'hF', 'sigil'];
const CRR_CENSER_ARM = ['sh', 'eF', 'hF', 'sigil'];
const CRR_PALM_B = ['sh', 'eB', 'hB'];
const CRR_LEG = ['kF', 'fF'];
const CRR_LEG_HIP = ['hip', 'kF', 'fF'];
const CRR_HEEL = ['kB', 'fB'];
const CRR_HEEL_HIP = ['hip', 'kB', 'fB'];

const crrLim = () => ARENA.half - ARENA.wallPad;

// ---------- estado ----------
function crrInit(M, F) {
  if (F.crrRound === M.round) return;
  F.crrRound = M.round;
  F.crrBanks = []; F.crrSeq = 0; F.crrMade = 0; F.crrCast = 0;
  F.crrFoeLost = 0; F.crrIn = -1; F.crrFoeIn = -1; F.crrTpX = 0; F.crrSbMode = 0; F.crrHbFog = 0; F.crrAim = null;
  F.crrLostT = 0; F.crrLostImm = 0; F.crrFind = 0;
}
// o lado de dx (±1); colado (|dx| < 1), o lado anterior: o sgn(0) do motor vale 1 e daria o mesmo lado nos dois slots
const crrLado = (dx, prev) => (Math.abs(dx) < 1 ? (prev < 0 ? -1 : 1) : dx > 0 ? 1 : -1);
const crrLive = M => M.phase === 'fight' && !M.cine;
// o rival como estava no fim do quadro anterior (igual com o monge no slot 0 ou no 1)
function crrFoe(O) {
  const h = O && O.hist && O.hist.length ? O.hist[O.hist.length - 1] : null;
  return h ? { x: h.x, y: h.y, face: h.face } : { x: O ? O.x : 0, y: O ? O.y : 0, face: O ? O.face : 1 };
}
// o banco que contém x (o mais denso), com densidade mínima
function crrBankAt(F, x, minD = 0) {
  let best = -1, bd = -1;
  const B = F.crrBanks || [];
  for (let i = 0; i < B.length; i++) {
    const b = B[i];
    if (b.d >= minD && Math.abs(x - b.x) <= b.w && b.d > bd) { best = i; bd = b.d; }
  }
  return best;
}
// o ponto de névoa mais perto de x (dentro de um banco, ou na borda mais perto); null sem bancos
function crrNest(F, x, minD = CRR_DGONE) {
  let out = null;
  for (const b of F.crrBanks || []) {
    if (b.d < minD) continue;
    const px = clamp(x, b.x - b.w, b.x + b.w), d = Math.abs(px - x);
    if (!out || d < out.dist) out = { x: px, dist: d, inside: d === 0, b };
  }
  return out;
}
const crrFogSum = F => (F.crrBanks || []).reduce((s, b) => s + b.d, 0);
// altura do banco (a caixa que dispersa e o desenho): mais denso, mais alto
const crrBankH = b => 70 + b.d * 1.3;

// põe névoa em x: junta com o banco que encosta, ou abre um novo (o quarto substitui o mais ralo)
function crrAddFog(M, F, x, d, w, why) {
  crrInit(M, F);
  const lim = crrLim();
  x = clamp(x, -lim, lim);
  const B = F.crrBanks;
  let i = -1;
  for (let k = 0; k < B.length; k++) if (Math.abs(x - B[k].x) <= B[k].w + w * 0.5 && (i < 0 || B[k].d > B[i].d)) i = k;
  let made = 0;
  if (i >= 0) {
    const b = B[i], l = Math.min(b.x - b.w, x - w), r = Math.max(b.x + b.w, x + w);
    let nx = (l + r) / 2, nw = (r - l) / 2;
    if (nw > CRR_WMAX) { nw = CRR_WMAX; nx = lerp(b.x, x, d / (b.d + d)); }
    B[i] = { x: clamp(nx, -lim, lim), w: nw, d: Math.min(CRR_DMAX, b.d + d), id: b.id, k: 0 };
  } else {
    const nb = { x, w: clamp(w, CRR_WMIN, CRR_WMAX), d: Math.min(CRR_DMAX, d), id: ++F.crrSeq, k: 0 };
    if (B.length >= CRR_BANKS) {
      let lo = 0;
      for (let k = 1; k < B.length; k++) if (B[k].d < B[lo].d) lo = k;
      emit(M, 'crrGone', F, { px: B[lo].x, w: B[lo].w, id: B[lo].id, why: 'replace' });
      B.splice(lo, 1);
    }
    B.push(nb); i = B.length - 1; made = 1;
  }
  F.crrMade++;
  const b = B[i];
  emit(M, 'crrFog', F, { px: b.x, w: b.w, d: Math.round(b.d), id: b.id, made, why: why || '', at: x });
  return i;
}
// tira densidade de um banco; a zero ele some
function crrCut(M, F, i, amt, why) {
  const b = F.crrBanks[i];
  if (!b || amt <= 0) return;
  b.d -= amt;
  if (b.d < CRR_DGONE) {
    emit(M, 'crrGone', F, { px: b.x, w: b.w, id: b.id, why: why || '' });
    F.crrBanks.splice(i, 1);
  }
}
// sopro do turíbulo no ponto do acerto: engrossa o banco que está ali, ou abre um ralo
function crrPuffAt(M, F, x, add, d0, w0, why) {
  const i = crrBankAt(F, x);
  if (i >= 0) crrAddFog(M, F, x, add, F.crrBanks[i].w * 0.5, why);
  else crrAddFog(M, F, x, d0, w0, why);
}

// ---------- o gerente (projStep, depois dos dois lutadores) ----------
const crrInside = (b, x, y, top = CRR_LOST_TOP) => Math.abs(x - b.x) <= b.w && y > top;
function crrBankBox(b) { const h = crrBankH(b); return [b.x - b.w, -h, b.w * 2, h + 4]; }
function crrMgrStep(M, F, O) {
  crrInit(M, F);
  if (!O || M.cine) return;
  crrApplyReq(M, F, O);
  const B = F.crrBanks, live = M.phase === 'fight';
  // o monge dentro do próprio banco (Passo Velado, o teleporte, a IA)
  F.crrIn = F.y > CRR_LOST_TOP ? crrBankAt(F, F.x, CRR_STEP_D) : -1;
  if (live) {
    const k = CRR_HOT.has(O.char) ? CRR_HOT_K : 1;
    for (let i = B.length - 1; i >= 0; i--) {
      const b = B[i];
      if (!b) continue;
      // o tempo desfaz a névoa (não com ele dentro: o turíbulo alimenta)
      if (i !== F.crrIn && ++b.k >= CRR_DECAY_T) { b.k = 0; crrCut(M, F, i, 1, 'tempo'); if (!B[i] || B[i] !== b) continue; }
      let cut = 0;
      const box = crrBankBox(b);
      // projéteis do rival que atravessam o banco
      for (const P of M.projectiles) {
        if (P.dead || P.hold || P.owner !== O.slot) continue;
        const pd = PROJ[P.type];
        if (!pd || pd.solid || (pd.active && !pd.active(P))) continue;
        if (overlapBox(projBox(P), box)) cut += CRR_CUT_PROJ;
      }
      // o golpe ativo do rival que corta o banco (o golpe que erra também dispersa)
      if (O.st === 'attack') {
        const mv = moveOf(O);
        if (mv) for (const h of mv.hits) {
          const kk = O.mf - h.f;
          if (kk < 0 || kk >= h.n || !h.boxes[kk]) continue;
          if (h.boxes[kk].some(bx => overlapBox(worldBox(O, bx), box))) { cut += CRR_CUT_SWING; break; }
        }
      }
      if (CRR_RUN_ST.has(O.st) && crrInside(b, O.x, O.y)) cut += CRR_CUT_RUN;
      if (cut > 0) crrCut(M, F, i, cut * k, 'rival');
    }
  }
  // Perdido: os pés do rival num banco denso (fora da imunidade)
  if (F.crrLostImm > 0) F.crrLostImm--;
  const inFog = live && O.hp > 0 && O.y > CRR_LOST_TOP && crrBankAt(F, O.x, CRR_LOST_D) >= 0;
  F.crrFoeIn = O.y > CRR_LOST_TOP ? crrBankAt(F, O.x, CRR_STEP_D) : -1;
  if (inFog && !(F.crrLostImm > 0)) {
    if (!F.crrFoeLost) { emit(M, 'crrLostOn', F, { target: O.slot, px: O.x, py: O.y }); F.crrLostT = 0; F.crrFind = 0; }
    F.crrFoeLost = CRR_LOST_TAIL;
    O.noTurnT = Math.max(O.noTurnT || 0, CRR_LOST_TAIL + 1);
  } else if (F.crrFoeLost > 0 && --F.crrFoeLost === 0) { O.noTurnT = 0; emit(M, 'crrLostOff', F, { target: O.slot, px: O.x, py: O.y, why: 'saiu' }); }
  if (F.crrFoeLost > 0) {
    // achar o rumo: segurar a direção do monge (no mesmo x, o lado de trás dele) 24 quadros; recomeça quando ele some
    // e quando reaparece do Desfazer, para o golpe que emenda nas costas ainda morder. Só conta com o rival livre (em atordoamento ou golpe, a contagem espera)
    if (CRR_FIND_ST.has(O.st)) F.crrFind = held(O, crrLado(F.x - O.x, -F.face) > 0 ? IN.RIGHT : IN.LEFT) ? F.crrFind + 1 : 0;
    if (F.crrFind >= CRR_FIND_T) crrWake(M, F, O, CRR_WAKE_IMM, 'rumo');
    else if (++F.crrLostT >= CRR_LOST_MAX) crrWake(M, F, O, CRR_LOST_IMM, 'tempo');
  }
}
// o rival se acha: vira de novo sozinho e fica um tempo sem se perder
function crrWake(M, F, O, imm, why) {
  if (!O) return;
  const was = F.crrFoeLost > 0;
  F.crrFoeLost = 0; F.crrLostT = 0; F.crrFind = 0; F.crrLostImm = Math.max(F.crrLostImm || 0, imm);
  O.noTurnT = 0;
  if (was) emit(M, 'crrLostOff', F, { target: O.slot, px: O.x, py: O.y, why });
}
PROJ.crrMgr = {
  life: 1e9, hits: 1, solid: true, noClash: true, noReflect: true,
  hit: { dmg: 999, stun: 1, kb: [0, 0] },
  init(M, P, F) { P.crr = F.slot; P.owner = 1 - F.slot; P.x = CRR_GHOST_X; P.y = CRR_GHOST_Y; P.t = 1000; },
  active() { return false; },
  box: () => [CRR_GHOST_X, CRR_GHOST_Y, 1, 1],
  step(M, P) {
    P.x = CRR_GHOST_X; P.y = CRR_GHOST_Y; P.vx = 0; P.vy = 0;
    const F = M.fighters[P.crr];
    if (!F || F.char !== 'cerracao') { killProj(M, P, 'fim'); return; }
    crrMgrStep(M, F, M.fighters[1 - P.crr]);
  },
};
function crrHasMgr(M, F) { return M.projectiles.some(P => !P.dead && P.type === 'crrMgr' && P.crr === F.slot); }

// ---------- ganchos ----------
function crrOnTick(M, F, O) {
  crrInit(M, F);
  if (O && !crrHasMgr(M, F)) spawnProjectile(M, F, O, 'crrMgr', {});
}
// Passo Velado: no próprio banco, dash e recuo atravessam golpes do começo ao fim
function crrAfterState(M, F) {
  crrInit(M, F);
  if ((F.st === 'dash' || F.st === 'backdash') && F.crrIn >= 0 && crrLive(M)) F.inv = Math.max(F.inv, 1);
}
// pelas costas, na névoa: o rival perdido não defende o que vem do lado de trás dele
function crrModHit(M, A, D, h, p, P) {
  // colado no mesmo x (reaparecer na parede): o empurrão vai pela face dele, não pelo sgn(0) = 1 do motor
  if (!P && !h.dir && Math.abs(D.x - A.x) < 1) h = Object.assign({}, h, { dir: A.face });
  if (!(A.crrFoeLost > 0) || h.cine || h.unblock) return h;
  const src = P ? (Number.isFinite(P.srcX) ? P.srcX : P.x) : A.x;
  if ((src - D.x) * D.face >= -CRR_BACK_EPS) return h;
  return Object.assign({}, h, { unblock: true, crrBack: 1 });
}
function crrOnContact(M, A, D, r, h, p, P) {
  crrInit(M, A);
  if (r !== 'hit' || !crrLive(M)) return;
  // o golpe pelas costas acorda o rival: ele se vira e não se perde de novo por 90 quadros
  if (h.crrBack) { emit(M, 'crrBackHit', A, { target: D.slot, px: p[0], py: p[1] }); crrWake(M, A, D, CRR_WAKE_IMM, 'costas'); }
  // a criatura que segura (serpente, mãos): o rival continua na reação dela, sem voltar ao susto genérico a cada aperto
  if (h.crrAnim && (D.st === 'hitstun' || D.st === 'juggle') && D.hp > 0) playAnim(D, h.crrAnim);
  // o turíbulo pesado deixa névoa onde bate; o fim do combo fluido, no rival
  if (h.crrPuff) crrPuffAt(M, A, p[0], CRR_PUFF, CRR_PUFF_NEW, CRR_PUFF_W, 'turíbulo');
  if (h.crrFin) crrPuffAt(M, A, D.x, CRR_FIN, CRR_FIN_NEW, CRR_FIN_W, 'combo');
}
// o contato do rival (acerto ou defesa) dentro de um banco do monge dispersa a névoa ali
function crrOnDefend(M, D, A, r, h, p) {
  crrInit(M, D);
  if ((r !== 'hit' && r !== 'block') || !crrLive(M) || !p) return;
  const i = crrBankAt(D, p[0]);
  if (i >= 0) crrCut(M, D, i, CRR_CUT_HIT * (CRR_HOT.has(A.char) ? CRR_HOT_K : 1), 'contato');
}
// no começo do golpe: a mira (posição do rival no quadro anterior) e a versão de quem depende da névoa
function crrOnStart(M, F, O, id, mv) {
  crrInit(M, F);
  F.crrAim = O ? crrFoe(O) : null;
  F.crrSbMode = id === 'SB' && F.crrIn >= 0 ? 1 : 0;
  F.crrHbFog = id === 'HB' && F.crrFoeIn >= 0 ? 1 : 0;
  if (mv.special && mv.crrCast !== false) F.crrCast++;
  for (const h of mv.hits) if ((h.crrFog && !F.crrHbFog) || (h.crrChain && F.crrHbFog) || (h.crrTp && !F.crrSbMode)) F.hitMask |= 1 << h.idx;
}
Object.assign(CRR_DEF, {
  onTick: crrOnTick, afterState: crrAfterState, modHit: crrModHit, onContact: crrOnContact, onDefend: crrOnDefend, onStart: crrOnStart,
});

// ---------- ajudas dos roteiros ----------
function crrGoTo(F, tx, ty) {
  const lim = crrLim();
  tx = clamp(tx, -lim, lim); ty = Math.min(0, ty);
  F.vx = (tx - F.x) / DT;
  F.vy = (ty - F.y) / DT - statsOf(F).gravity * F.grav * DT;
}
// os roteiros dos combos não mexem no rival no meio do quadro: deixam um PEDIDO que o gerente cumpre no projStep (depois
// dos dois lutadores) e leem o rival como ele estava no fim do quadro anterior (crrFoe). Assim o combo é o mesmo com o
// monge no slot 0 ou no 1 (o rival anda no passo dele antes ou depois do monge, e isso não muda nada)
const CRR_HELD_ST = new Set(['hitstun', 'juggle']);
const crrCanHold = (F, O) => (F.hitMask & 1) && CRR_HELD_ST.has(O.st) && O.hp > 0 && F.connected && F.confirmed;
function crrReq(M, F) {
  if (!F.crrReq || F.crrReq.f !== M.frame) F.crrReq = { f: M.frame, pin: null, hold: null, shove: 0, tp: null };
  return F.crrReq;
}
// segura o rival num ponto do mundo (atordoado, sem deslizar)
function crrHoldAt(M, F, x, y, k, anim) { crrReq(M, F).hold = { x, y, k, anim }; }
// empurra o rival junto (ele anda com a serpente enrolada)
function crrShove(M, F, dx) { crrReq(M, F).shove += F.face * dx; }
// segura o rival de pé onde está (no ar, parado no ar) enquanto ele trabalha em volta
function crrPin(M, F, O, f, f0, f1, anim) {
  if (f < f0 || f > f1 || !crrCanHold(F, O)) return false;
  crrReq(M, F).pin = { anim, release: f === f1 };
  return true;
}
function crrApplyReq(M, F, O) {
  const q = F.crrReq;
  F.crrReq = null;
  if (q && q.f === M.frame && Number.isFinite(q.tp)) {
    const from = F.x;
    F.x = q.tp;
    if (O) F.face = crrLado(O.x - F.x, F.face);
    F.crrFind = 0;
    emit(M, 'crrReappear', F, { px: F.x, from });
  }
  if (!q || q.f !== M.frame || !O || O.hp <= 0 || !CRR_HELD_ST.has(O.st)) return;
  const lim = crrLim();
  if (q.shove) { O.x = clamp(O.x + q.shove, -lim, lim); O.vx = 0; }
  const hold = q.hold || (q.pin && O.y < -2 ? { x: O.x, y: O.y, k: 1, anim: 'airHit' } : null);
  if (hold) {
    if (O.st === 'hitstun') { setState(O, 'juggle'); O.stunT = 12; }
    O.x = lerp(O.x, clamp(hold.x, -lim, lim), hold.k); O.y = Math.min(-2, lerp(O.y, hold.y, hold.k));
    O.vx = 0; O.vy = 0; O.grav = 1; O.noPush = 1;
    O.stunT = Math.max(O.stunT, O.sf + 8);
    if (hold.anim && O.anim !== hold.anim) playAnim(O, hold.anim);
  } else if (q.pin) {
    O.vx = 0; O.noPush = 1;
    O.stunT = Math.max(O.stunT, O.sf + 8);
    if (q.pin.anim && O.anim !== q.pin.anim) playAnim(O, q.pin.anim);
  }
  if (q.pin && q.pin.release) O.noPush = 0;
}
// perseguir, saltar atrás e passar para o outro lado, com o rival do fim do quadro anterior
function crrChase(F, O, gap, maxV) {
  const d = (crrFoe(O).x - F.x) * F.face - gap;
  F.vx = F.face * clamp(d * 14, -maxV * 0.3, maxV);
}
function crrLeap(F, O, vy, maxVx) { F.vy = vy; F.vx = clamp((crrFoe(O).x - F.x) * 3, -maxVx, maxVx); }
function crrCross(M, F, O, gap, ev) {
  const lim = crrLim(), ox = crrFoe(O).x, side = crrLado(ox - F.x, F.face), x0 = F.x;
  let x = ox + side * gap;
  if (Math.abs(x) > lim) x = ox - side * gap;
  F.x = clamp(x, -lim, lim);
  F.face = crrLado(ox - F.x, -F.face);
  if (ev) emit(M, ev, F, { x0, x1: F.x });
}
const crrFaceO = (F, O) => { F.face = crrLado(crrFoe(O).x - F.x, F.face); };

// ---------- poses de base (o turíbulo: pl = corrente esticada, pa = ângulo) ----------
Object.assign(CRR_DEF.poses, crrPoses({
  // brasa: a mão recolhe ao quadril e o turíbulo pica na corrente curta
  crrFlickW: { hip: [2, -78], ln: -8, hd: 10, hF: [8, 20], hB: [14, 6], fF: [32, 0], fB: [-26, 0], pl: 30, pa: 150 },
  crrFlick: { hip: [16, -74], ln: 8, hd: 4, hF: [46, -8], hB: [-14, 14], fF: [46, 0], fB: [-28, 0], pl: 58, pa: -4, aux: 0.4 },
  crrFlickEnd: { hip: [12, -76], ln: 4, hd: 6, hF: [36, 2], hB: [-8, 14], fF: [44, 0], fB: [-28, 0], pl: 44, pa: 30 },
  crrFlick2W: { hip: [8, -76], ln: 0, hd: 8, hF: [20, 12], hB: [-10, 12], fF: [42, 0], fB: [-28, 0], pl: 34, pa: 120 },
  crrFlick2: { hip: [20, -72], ln: 14, hd: 2, hF: [50, -2], hB: [-20, 14], fF: [52, 0], fB: [-28, -2], pl: 60, pa: -16, aux: 0.4 },
  // pêndulo: o turíbulo sobe atrás da cabeça e desce em arco pesado, por baixo, na corrente longa
  crrPendW: { hip: [-8, -80], ln: -16, hd: 6, hF: [-4, -40], hB: [16, -4], fF: [32, 0], fB: [-32, 0], pl: 80, pa: -150, aux: 0.5 },
  crrPend: { hip: [18, -70], ln: 20, hd: 2, hF: [46, 10], hB: [-20, 8], fF: [52, 0], fB: [-32, -2], pl: 92, pa: 12, aux: 1, glow: 0.4 },
  crrPendEnd: { hip: [14, -72], ln: 12, hd: 6, hF: [40, -18], hB: [-14, 12], fF: [50, 0], fB: [-32, 0], pl: 80, pa: -50, aux: 0.6 },
  // corrente lançada: a mão recolhe o turíbulo atrás e o solta reto, na corrente toda
  crrThrowW: { hip: [-14, -72], ln: -8, hd: 8, hF: [-6, 10], hB: [22, 0], fF: [30, 0], fB: [-36, 0], pl: 26, pa: 172 },
  crrThrow: { hip: [28, -64], ln: 20, hd: -4, hF: [56, -6], hB: [-30, 10], fF: [80, 0], fB: [-36, 0], pl: 128, pa: -2, aux: 0.8, glow: 0.3 },
  crrThrowEnd: { hip: [22, -66], ln: 14, hd: 2, hF: [46, 4], hB: [-26, 14], fF: [76, 0], fB: [-36, 0], pl: 96, pa: 14 },
  // coluna de incenso: agacha, o turíbulo varre o chão e sobe reto na frente, levando a fumaça
  crrColumnW: { hip: [-2, -54], ln: 22, hd: 10, hF: [30, 34], hB: [8, 18], fF: [30, 0], fB: [-32, 0], pl: 30, pa: 100, aux: 0.6 },
  crrColumn: { hip: [14, -94], ln: -8, hd: -16, hF: [34, -40], hB: [-22, 6], fF: [30, 0], fB: [-18, -12], pl: 72, pa: -78, aux: 1, glow: 0.5 },
  crrColumnTop: { hip: [4, -96], ln: -14, hd: -18, hF: [18, -54], hB: [-24, 2], fF: [26, 0], fB: [-16, -16], pl: 56, pa: -96, aux: 0.7 },
  // pé de cerração: o pé enfaixado escorre à frente com a fumaça
  crrKickW: { hip: [-4, -80], ln: -10, hd: 8, hF: [16, 24], hB: [14, 4], fF: [24, -26], fB: [-24, 0] },
  crrKick: { hip: [10, -82], ln: -18, hd: 8, hF: [10, 26], hB: [12, 0], fF: [80, -38], fB: [-24, 0] },
  crrKickEnd: { hip: [12, -80], ln: -10, hd: 8, hF: [14, 24], hB: [14, 6], fF: [52, -14], fB: [-24, 0] },
  // rasteira de bruma: rente, a perna varre como fumaça no chão
  crrSweepW: { hip: [-4, -56], ln: 20, hd: 10, hF: [20, 30], hB: [22, 18], fF: [34, 0], fB: [-36, 0] },
  crrSweep: { hip: [6, -36], ln: 34, hd: 2, hF: [12, 40], hB: [-22, 22], fF: [102, -4], fB: [-30, 0], aux: 0.5 },
  // no ar
  crrAirFlickW: { hip: [0, -92], ln: 0, hd: 6, hF: [8, 4], hB: [-22, 10], fF: [16, -40], fB: [-12, -22], pl: 30, pa: 160 },
  crrAirFlick: { hip: [0, -90], ln: 22, hd: 4, hF: [46, 14], hB: [-28, 6], fF: [20, -38], fB: [-14, -16], pl: 56, pa: 34, aux: 0.4 },
  crrAirKickW: { hip: [0, -92], ln: 20, hd: 6, hF: [10, 14], hB: [-22, 4], fF: [-4, -50], fB: [-20, -40] },
  crrAirKick: { hip: [0, -88], ln: -20, hd: 8, hF: [-8, 16], hB: [-30, 2], fF: [78, -18], fB: [-10, -40] },
  crrAirSmashW: { hip: [0, -94], ln: -16, hd: 4, hF: [2, -46], hB: [-14, -20], fF: [16, -38], fB: [-12, -24], pl: 64, pa: -120, aux: 0.5 },
  crrAirSmash: { hip: [0, -88], ln: 28, hd: 6, hF: [40, 20], hB: [-20, 14], fF: [22, -38], fB: [-14, -18], pl: 80, pa: 96, aux: 1, glow: 0.3 },
}));

MOVES.cerracao = {
  L1: {
    name: 'Brasa do Turíbulo', s: 4, a: 2, r: 9,
    anim: [[0, 'ready'], [2, 'crrFlickW', 'o'], [4, { p: 'crrFlick', gh: 0.4 }, 'snap'], [6, 'crrFlick'], [9, 'crrFlickEnd', 'o'], [12, 'ready', 'sine']],
    vel: [[0, 0], [2, 220], [5, 0]],
    hits: [{ f: 4, n: 2, seg: CRR_CENSER, pad: 19, dmg: 30, stun: 17, bstun: 10, kb: [180, 0], stop: 4, h: 'high', fx: 'crrEmber', sfx: 'crrClink' }],
    ev: [[4, 'crrCenserFx']],
    cancel: ['L2', 'K', 'HF', 'HU', 'S', 'X'], cw: [4, 13],
  },
  L2: {
    name: 'Segunda Brasa', s: 5, a: 2, r: 10,
    anim: [[0, 'crrFlick'], [3, { p: 'crrFlick2W', gh: 0.2 }, 'o'], [5, { p: 'crrFlick2', gh: 0.5 }, 'snap'], [7, 'crrFlick2'], [11, 'crrFlickEnd', 'o'], [17, 'ready', 'sine']],
    vel: [[0, 0], [3, 260], [6, 0]],
    hits: [{ f: 5, n: 2, seg: CRR_CENSER, pad: 20, dmg: 32, stun: 20, bstun: 11, kb: [220, 0], stop: 5, h: 'high', fx: 'crrEmber', sfx: 'crrClink' }],
    ev: [[5, 'crrCenserFx']],
    cancel: ['H', 'HF', 'HU', 'K', 'S', 'X'], cw: [5, 15],
  },
  // o pêndulo: o turíbulo desce por trás e sobe por baixo na corrente longa; onde bate, deixa névoa
  H: {
    name: 'Pêndulo do Turíbulo', s: 11, a: 4, r: 19,
    anim: [[0, 'ready'], [5, { p: 'crrPendW', gh: 0.1 }, 'o'], [9, { p: 'crrPendW', hip: [-10, -82] }, 'sine'], [11, { p: 'crrPend', gh: 0.9 }, 'snap'], [15, 'crrPend'], [23, 'crrPendEnd', 'o'], [34, 'ready', 'sine']],
    vel: [[0, 0], [8, -40], [10, 360], [14, 100], [16, 0]],
    hits: [{ f: 11, n: 4, seg: [CRR_CENSER, CRR_HAND], pad: 24, dmg: 64, stun: 25, bstun: 16, kb: [420, 0], stop: 8, h: 'mid', fx: 'crrHeavy', sfx: 'crrSwing', big: 1, crrPuff: 1 }],
    ev: [[5, 'crrChainFx'], [11, 'crrArcFx']],
    cancel: ['S', 'X'], cw: [11, 28],
  },
  // a corrente lançada: o turíbulo sai reto na corrente toda
  HF: {
    name: 'Corrente Lançada', s: 12, a: 3, r: 20, lateHits: 3,
    anim: [[0, 'ready'], [6, { p: 'crrThrowW', gh: 0.2 }, 'o'], [10, { p: 'crrThrowW', hip: [-16, -70] }], [12, { p: 'crrThrow', gh: 1 }, 'snap'], [17, 'crrThrow'], [24, 'crrThrowEnd', 'o'], [35, 'ready', 'sine']],
    vel: [[0, 0], [9, 0], [11, 620], [15, 220], [19, 0]],
    hits: [{ f: 12, n: 5, seg: CRR_CENSER, pad: 22, dmg: 62, stun: 26, bstun: 15, kb: [700, -120], stop: 8, wb: true, h: 'mid', fx: 'crrHeavy', sfx: 'crrSwing', big: 1, chip: 3, crrPuff: 1 }],
    ev: [[10, 'crrChainFx'], [12, 'crrCenserFx']],
    cancel: ['S', 'X'], cw: [12, 28],
  },
  // coluna de incenso: o turíbulo varre o chão e sobe; a fumaça leva o rival para o alto
  HU: {
    name: 'Coluna de Incenso', s: 9, a: 4, r: 22,
    anim: [[0, 'ready'], [5, { p: 'crrColumnW', gh: 0.2 }, 'o'], [9, { p: 'crrColumn', gh: 0.9 }, 'snap'], [13, 'crrColumnTop'], [18, { p: 'crrColumnTop', gh: 0.2 }], [26, { p: 'crrFall', gh: 0 }, 'o'], [35, 'ready', 'sine']],
    vel: [[0, 0], [4, 420], [9, 80], [11, 0]],
    hits: [{ f: 9, n: 4, seg: [CRR_CENSER, ['hip', 'neck']], pad: 24, dmg: 56, stun: 34, bstun: 14, kb: [50, -1060], stop: 7, h: 'mid', fx: 'crrSmoke', sfx: 'crrColumn', big: 1, jp: 0 }],
    ev: [[5, 'crrFloorFx'], [9, 'crrColumnFx']],
    jc: true, cancel: ['S', 'X'], cw: [9, 26],
  },
  K: {
    name: 'Pé de Cerração', s: 7, a: 3, r: 12,
    anim: [[0, 'ready'], [4, 'crrKickW', 'o'], [7, { p: 'crrKick', gh: 0.5 }, 'snap'], [10, 'crrKick'], [14, { p: 'crrKickEnd', gh: 0 }, 'o'], [18, 'ready', 'sine']],
    vel: [[0, 0], [3, 360], [8, 100], [10, 0]],
    hits: [{ f: 7, n: 3, seg: CRR_LEG_HIP, pad: 22, dmg: 46, stun: 18, bstun: 13, kb: [360, 0], stop: 6, h: 'mid', fx: 'crrWisp', sfx: 'crrKickHit' }],
    ev: [[7, 'crrKickArc']],
    cancel: ['H', 'HF', 'HU', 'S', 'X'], cw: [7, 18],
  },
  KD: {
    name: 'Rasteira de Bruma', s: 8, a: 3, r: 16,
    anim: [[0, 'ready'], [4, 'crrSweepW', 'o'], [8, { p: 'crrSweep', gh: 0.6 }, 'snap'], [11, 'crrSweep'], [18, 'crrSweepW', 'o'], [27, 'ready', 'sine']],
    vel: [[0, 0], [4, 160], [9, 0]],
    hits: [{ f: 8, n: 3, seg: CRR_LEG, pad: 21, dmg: 50, stun: 20, bstun: 12, kb: [190, 0], kd: true, stop: 6, h: 'low', fx: 'crrWisp', sfx: 'crrSweep' }],
    ev: [[8, 'crrSweepFx']],
    cancel: ['S', 'X'], cw: [8, 19],
  },
  JL: {
    name: 'Brasa no Ar', s: 5, a: 3, r: 11, air: true, landLag: 4,
    anim: [[0, 'crrFall'], [3, 'crrAirFlickW', 'o'], [5, { p: 'crrAirFlick', gh: 0.6 }, 'snap'], [8, { p: 'crrAirFlick', gh: 0.3 }], [19, { p: 'crrFall', gh: 0 }, 'sine']],
    hits: [{ f: 5, n: 3, seg: CRR_CENSER, pad: 22, dmg: 34, stun: 18, kb: [220, -160], akb: [200, -320], stop: 4, h: 'high', fx: 'crrEmber', sfx: 'crrClink' }],
    ev: [[5, 'crrCenserFx']],
    cancel: ['JK', 'JH', 'JS'], cw: [5, 15],
  },
  JK: {
    name: 'Pé de Garça', s: 6, a: 4, r: 11, air: true, landLag: 5,
    anim: [[0, 'crrFall'], [3, 'crrAirKickW', 'o'], [6, { p: 'crrAirKick', gh: 0.6 }, 'snap'], [10, { p: 'crrAirKick', gh: 0.3 }], [21, { p: 'crrFall', gh: 0 }, 'sine']],
    hits: [{ f: 6, n: 4, seg: CRR_LEG_HIP, pad: 22, dmg: 42, stun: 20, kb: [300, -120], akb: [280, -320], stop: 5, h: 'mid', fx: 'crrWisp', sfx: 'crrKickHit' }],
    ev: [[6, 'crrKickArc']],
    cancel: ['JH', 'JS'], cw: [6, 16],
  },
  // de cima, o turíbulo desce na corrente e crava; onde bate, névoa
  JH: {
    name: 'Turíbulo que Cai', s: 9, a: 4, r: 13, air: true, landLag: 9,
    anim: [[0, 'crrFall'], [4, { p: 'crrAirSmashW', gh: 0.2 }, 'o'], [9, { p: 'crrAirSmash', gh: 0.9 }, 'snap'], [13, { p: 'crrAirSmash', gh: 0.4 }], [26, { p: 'crrFall', gh: 0 }, 'sine']],
    hits: [{ f: 9, n: 4, seg: [CRR_CENSER, CRR_HAND], pad: 26, dmg: 58, stun: 22, kb: [260, -200], akb: [180, 860], gb: true, stop: 8, h: 'high', fx: 'crrHeavy', sfx: 'crrSwing', big: 1, crrPuff: 1 }],
    ev: [[4, 'crrChainFx'], [9, 'crrArcFx']],
  },
};

// ---------- projéteis de névoa ----------
// a mão da cerração: o chão de névoa ondula (aviso), a mão sobe e agarra, depois se desfaz. Sai do ponto de névoa mais
// perto do rival (nas costas dele, se ele está num banco); sem banco, do turíbulo, mais fraca
const CRR_HAND_WARN = 14, CRR_HAND_WEAK_WARN = 10, CRR_HAND_UP = 10, CRR_HAND_BACK = 28, CRR_HAND_REACH = 420;
// a criatura acerta uma vez e continua viva até o fim (a mão segura, a garça atravessa): hits 2 com recarga maior que a
// vida, e `pierce` para a defesa não a apagar
PROJ.crrHand = {
  life: CRR_HAND_WARN + CRR_HAND_UP + 10, hits: 2, rehit: 99, pierce: true, w: 74, h: 200, worldOut: true, noReflect: true, noClash: true,
  hit: { dmg: 40, stun: 28, bstun: 14, kb: [60, -760], akb: [60, -760], stop: 6, h: 'mid', chip: 2, fx: 'crrGrasp', sfx: 'crrGrasp', big: 1 },
  box: P => [P.x - 37, -205, 74, 205],
  init(M, P, F, O) {
    crrInit(M, F);
    const foe = crrFoe(O), nest = crrNest(F, foe.x);
    P.face = F.face; P.vx = 0; P.vy = 0; P.y = 0;
    if (nest && nest.dist <= CRR_HAND_REACH) {
      // dentro do banco: atrás do rival (do lado das costas dele); fora: na borda do banco, estendida até ele
      const behind = nest.inside ? foe.x - (foe.face || 1) * CRR_HAND_BACK : nest.x + crrLado(foe.x - nest.x, F.face) * Math.min(60, nest.dist);
      P.x = clamp(behind, nest.b.x - nest.b.w - 60, nest.b.x + nest.b.w + 60);
      P.warn = CRR_HAND_WARN; P.fog = 1;
    } else {
      P.x = F.x + F.face * 150; P.warn = CRR_HAND_WEAK_WARN; P.fog = 0;
      P.hitOverride = Object.assign({}, projHit(P), { dmg: 30, kb: [80, -600], akb: [80, -600] });
      P.t = CRR_HAND_WARN - CRR_HAND_WEAK_WARN;
    }
    P.x = clamp(P.x, -crrLim(), crrLim()); P.srcX = P.x;
  },
  active: P => P.t >= CRR_HAND_WARN && P.t < CRR_HAND_WARN + CRR_HAND_UP,
  step(M, P) { if (P.t === CRR_HAND_WARN) emit(M, 'crrHandUp', M.fighters[P.owner], { px: P.x, fog: P.fog }); },
};
// a serpente de névoa: a cabeça sai do chão de névoa (aviso) e corre rente; dentro da névoa do dono nada mais rápido, e
// se nadou 40 nela chega mais forte
const CRR_SNAKE_RISE = 8, CRR_SNAKE_V = 600, CRR_SNAKE_FOG_V = 940, CRR_SNAKE_SWIM = 40, CRR_SNAKE_BONUS = 14, CRR_SNAKE_GAP = 130;
PROJ.crrSerpent = {
  life: 92, hits: 1, w: 84, h: 46, worldOut: true, noReflect: true,
  hit: { dmg: 36, stun: 22, bstun: 12, kb: [320, 0], akb: [300, -380], stop: 5, h: 'low', chip: 2, fx: 'crrCoil', sfx: 'crrHiss' },
  box: P => [P.x - 42, -54, 84, 50],
  init(M, P, F, O) {
    crrInit(M, F);
    const foe = crrFoe(O), nest = crrNest(F, foe.x);
    let x = F.x + F.face * 70;
    if (nest && nest.dist <= CRR_HAND_REACH) {
      // nasce do ponto de névoa mais perto do rival, a pelo menos 130 dele, do lado do monge
      const side = crrLado(F.x - foe.x, -F.face);
      x = nest.dist >= CRR_SNAKE_GAP ? nest.x : foe.x + side * CRR_SNAKE_GAP;
      if ((x - F.x) * F.face < 0 && Math.abs(x - F.x) > 30) x = F.x + F.face * 70;
    }
    P.x = clamp(x, -crrLim(), crrLim()); P.y = -24; P.srcX = P.x;
    P.dir = crrLado(foe.x - P.x, F.face); P.face = P.dir; P.vx = 0; P.vy = 0; P.swim = 0; P.fed = 0;
  },
  active: P => P.t >= CRR_SNAKE_RISE,
  step(M, P) {
    if (P.t < CRR_SNAKE_RISE) { P.vx = 0; return; }
    const F = M.fighters[P.owner], inFog = F && F.crrBanks ? crrBankAt(F, P.x, CRR_DGONE) >= 0 : false;
    P.vx = P.dir * (inFog ? CRR_SNAKE_FOG_V : CRR_SNAKE_V);
    P.x += P.vx * DT; P.srcX = P.x - P.dir * 30;
    if (inFog) P.swim += Math.abs(P.vx) * DT;
    if (!P.fed && P.swim >= CRR_SNAKE_SWIM) {
      P.fed = 1;
      const base = projHit(P);
      P.hitOverride = Object.assign({}, base, { dmg: base.dmg + CRR_SNAKE_BONUS, stop: base.stop + 2, big: 1 });
      emit(M, 'crrSnakeFed', F, { px: P.x, py: P.y });
    }
  },
};
// a garça de névoa: sobe do banco sob o rival (Voo da Garça) ou mergulha em diagonal (Garça que Mergulha)
PROJ.crrHeron = {
  life: 40, hits: 2, rehit: 99, pierce: true, w: 70, h: 64, worldOut: true, noReflect: true,
  hit: { dmg: 24, stun: 26, bstun: 12, kb: [80, -700], akb: [80, -700], stop: 5, h: 'mid', chip: 2, fx: 'crrFeather', sfx: 'crrWing' },
  init(M, P, F, O, o) {
    crrInit(M, F);
    P.mode = o.mode || 'up';
    if (P.mode === 'up') {
      const foe = crrFoe(O);
      P.x = clamp(foe.x, -crrLim(), crrLim()); P.y = -10; P.vx = 0; P.vy = 0; P.face = F.face; P.warn = 6;
    } else {
      P.x = F.x + F.face * 40; P.y = F.y - 70; P.vx = F.face * 720; P.vy = 640; P.face = F.face; P.warn = 2;
      P.hitOverride = Object.assign({}, projHit(P), { dmg: 32, kb: [260, -120], akb: [240, 520], stun: 20, h: 'high' });
    }
    P.srcX = P.x;
  },
  active: P => P.t >= P.warn,
  step(M, P) {
    if (P.t < P.warn) return;
    if (P.mode === 'up') P.vy = -1300;
    P.x += P.vx * DT; P.y += P.vy * DT; P.srcX = P.x - P.face * 20;
    if (P.mode !== 'up' && P.y >= -8) { emit(M, 'crrFeatherDrop', M.fighters[P.owner], { px: P.x }); killProj(M, P, 'ground'); }
  },
};
// o sopro do pouso (Cair em Névoa): a névoa que bate no chão e espalha
PROJ.crrPuff = {
  life: 8, hits: 1, w: 200, h: 120, worldOut: true, noReflect: true, noClash: true,
  hit: { dmg: 22, stun: 20, bstun: 12, kb: [300, -300], akb: [300, -420], stop: 5, h: 'mid', chip: 1, fx: 'crrSmoke', sfx: 'crrExhale' },
  box: P => [P.x - 100, -120, 200, 122],
  init(M, P, F) { P.x = F.x; P.y = -40; P.vx = 0; P.vy = 0; P.face = F.face; P.srcX = F.x; },
  step() {},
};
