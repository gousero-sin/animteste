// Ikra — os CACOS como corpos físicos do MoveGo dentro da simulação, o gerente que os anda depois dos dois slots (e que
// também faz o Reflexo golpear, conta os impactos do rival no plano e corta o rastro da Travessia), as entidades que
// levam esses acertos e o cadastro em CHAR_DEFS.
//
// O MUNDO: um MoveGoWorld por lutador, 4 corpos sem juntas — cápsulas de 26 × 9 u, cada uma raiz própria. Caco fora (ou
// cravado no chão) fica parado (massa inversa zero); o estado inteiro é o Float64Array F.ikrW, e a cada quadro
// MoveGoWorld.adopt volta a operar sobre ele. Só mg-math.js aqui dentro. Chão y = 0; paredes em |x| = ARENA.half − 12.
//
// O GERENTE (PROJ.ikrMestre): UM por partida, entidade sem corpo no molde do `yngMestre` (sólida, em x = 1e6, dono = o
// rival da primeira Ikra, P.t = 1000: a IA rival não o vê como projétil). Anda em projStep, depois dos dois slots, em
// cinco fases, sempre na ordem dos slots: (0) a Travessia marcada no quadro troca de lugar e vira para o rival; (1) cada
// mundo `ikr` guia os Cacos chamados, dá o passo da física e troca os estados; (2) com tudo no lugar, tira a FOTO do
// quadro de cada Ikra: as caixas do Reflexo (o golpe dela um quadro antes, espelhado no plano), o golpe do rival que
// cruza o plano e o rastro da Travessia; (3) aplica a foto e os cortes dos Cacos, respeitando a invulnerabilidade a
// projétil e o reflexo do rival; (4) os radares. A troca depois dos dois slots e a foto antes de aplicar são o que faz a
// Ikra dar o mesmo resultado nos dois slots (contra qualquer rival e contra a Ikra).
'use strict';

const IKR_NB = 4, IKR_NJ = 0;
const IKR_C_GRAV = 2600, IKR_C_WALL_PAD = 12, IKR_C_PARK_Y = -4000;
const IKR_C_REST_V = 90, IKR_C_REST_N = 4, IKR_C_HOME_D = 32, IKR_C_CALL_MAX = 130, IKR_C_FLY_MAX = 300;
const IKR_OFF = 1e6, IKR_FAR = -9000;
const IKR_PA = new Float64Array(2), IKR_PB = new Float64Array(2), IKR_TMP = new Float64Array(3);
// as alturas dos 4 Cacos no plano (de baixo para cima) e as saídas de cada modo: [vx, vy, giro] no referencial da Ikra
const IKR_C_H = [40, 95, 150, 205];
const IKR_C_DIR = [[1, -0.4], [0.6, -1], [-0.6, -1], [-1, -0.4]];
const IKR_C_OUT = {
  hd: [[700, -420, 18], [520, -700, -14], [-520, -640, 16], [-700, -380, -18]],
  break: [[150, -160, 6], [60, -240, -5], [-70, -220, 5], [-160, -150, -6]],
  combo: [[260, -300, 8], [120, -420, -7], [-120, -380, 7], [-260, -280, -8]],
};
const IKR_C_HIT = { stun: 18, bstun: 10, kb: [200, 0], akb: [180, -300], stop: 5, h: 'mid', fx: 'ikrCaco', sfx: 'ikrCaco', chip: 3 };

// ---------- o mundo ----------
function ikrWorldMake(R) {
  const W = new MoveGoWorld(IKR_NB, IKR_NJ, { substeps: 8, gravity: IKR_C_GRAV, floor: 0, wall: ARENA.half - IKR_C_WALL_PAD, mu: 0.55, rest: 0.38, restMin: 220, linDamp: 0.03 });
  for (let b = 0; b < IKR_NB; b++) {
    W.addBody({ m: 0.4, half: 13 * R.s, rad: 4.5 * R.s, root: true, mu: 0.8 });
    ikrParkBody(W, b);
  }
  return W.st;
}
// o invólucro do mundo sobre o estado F.ikrW (um por estado: o replay, que copia o Float64Array, ganha o dele)
const IKR_WORLDS = new WeakMap();
function ikrWorld(F) {
  let W = IKR_WORLDS.get(F.ikrW);
  if (!W) { W = MoveGoWorld.adopt(F.ikrW, IKR_NB, IKR_NJ); IKR_WORLDS.set(F.ikrW, W); }
  return W;
}
// parado (massa inversa zero: nem gravidade nem contato) ou solto (a massa de verdade)
function ikrPinBody(W, b, pinned) {
  const st = W.st, k = W.bo(b);
  st[k + MG_B_IM] = pinned ? 0 : 1 / st[k + MG_B_M];
  st[k + MG_B_II] = pinned ? 0 : 1 / st[k + MG_B_I];
  st[k + MG_B_VX] = st[k + MG_B_VY] = st[k + MG_B_W] = 0;
  st[k + MG_B_GRAV] = 1;
}
function ikrParkBody(W, b) {
  ikrPinBody(W, b, true);
  ikrSetBody(W, b, 0, IKR_C_PARK_Y, 1, 0, 1);
}
// põe o corpo b no centro (x, y) com a direção (dx, dy) do mundo; o ângulo sai no referencial da Ikra (f = ±1) e é
// espelhado à mão: no slot espelhado o par cos/sin sai exatamente espelhado (mgSin é ímpar, mgCos é par)
function ikrSetBody(W, b, x, y, dx, dy, f) {
  const a = mgAtan2(dy, dx * f), st = W.st, k = W.bo(b);
  st[k + MG_B_X] = st[k + MG_B_PX] = x; st[k + MG_B_Y] = st[k + MG_B_PY] = y;
  st[k + MG_B_C] = st[k + MG_B_PC] = mgCos(a) * f; st[k + MG_B_S] = st[k + MG_B_PS] = mgSin(a);
  st[k + MG_B_VX] = st[k + MG_B_VY] = st[k + MG_B_W] = 0;
}
// velocidade do caco: IKR_TMP = [vx, vy, velocidade]
function ikrCVel(W, b) {
  const vx = W.bget(b, MG_B_VX), vy = W.bget(b, MG_B_VY);
  IKR_TMP[0] = vx; IKR_TMP[1] = vy; IKR_TMP[2] = MG_SQRT(vx * vx + vy * vy);
  return IKR_TMP;
}
// o centro de um caco (o que a IA, o HUD e os efeitos leem)
function ikrCacoAt(W, b, out) { out[0] = W.bget(b, MG_B_X); out[1] = W.bget(b, MG_B_Y); return out; }

// ---------- nascer, cravar, chamar ----------
// a vaga de um caco novo: um fora; senão o cravado há mais tempo; -1 se os 4 estão no ar
function ikrCacoSlot(F) {
  let best = -1, bt = -1;
  for (let i = 0; i < IKR_NC; i++) if (F.ikrCS[i] === IKR_C_OFF) return i;
  for (let i = 0; i < IKR_NC; i++) if (F.ikrCS[i] === IKR_C_REST && F.ikrCT[i] > bt) { bt = F.ikrCT[i]; best = i; }
  return best;
}
// solta um caco em (x, y) com a direção (ldx, ldy), a velocidade (lvx, lvy) e o giro lw, tudo no referencial da Ikra
function ikrCacoSpawn(M, F, x, y, ldx, ldy, lvx, lvy, lw, edge) {
  ikrInit(M, F);
  if (!F.ikrW) return -1;
  const i = ikrCacoSlot(F);
  if (i < 0) return -1;
  const W = ikrWorld(F), f = F.face < 0 ? -1 : 1, lim = ARENA.half - IKR_C_WALL_PAD - 16;
  ikrSetBody(W, i, clamp(x, -lim, lim), Math.min(-12, y), f * ldx, ldy, f);
  ikrPinBody(W, i, false);
  W.bset(i, MG_B_VX, f * lvx); W.bset(i, MG_B_VY, lvy); W.bset(i, MG_B_W, f * lw);
  F.ikrCS[i] = IKR_C_FLY; F.ikrCT[i] = 0; F.ikrCH[i] = edge ? 0 : 1; F.ikrCE[i] = edge ? 1 : 0; F.ikrCRest[i] = 0;
  F.ikrCSer[i] = ++F.ikrSer;
  emit(M, 'ikrCacoOut', F, { i, px: W.bget(i, MG_B_X), py: W.bget(i, MG_B_Y), edge: F.ikrCE[i] });
  return i;
}
// o espelho partido: 4 cacos a partir do plano
function ikrCacosFromAxis(M, F, ax, mode) {
  const out = IKR_C_OUT[mode] || IKR_C_OUT.combo, s = charOf(F).R.s, edge = mode === 'hd' ? 1 : 0;
  for (let k = 0; k < IKR_NC; k++) {
    const d = IKR_C_DIR[k], v = out[k];
    ikrCacoSpawn(M, F, ax, -IKR_C_H[k] * s, d[0], d[1], v[0], v[1], v[2], edge);
  }
}
// cacos com gume a partir de um ponto (o espelho da palma do Estilhaçar sem Eixo, a Queda Espelhada): list = [[vx, vy, giro]]
function ikrCacoBurst(M, F, x, y, list) {
  for (const v of list) ikrCacoSpawn(M, F, x, y, v[0] >= 0 ? 1 : -1, -0.5, v[0], v[1], v[2], 1);
}
// um caco cravado no chão, inclinado para o lado dir (o Espelho Líquido, a Travessia sem Eixo): munição parada
function ikrCacoPlant(M, F, x, dir) {
  ikrInit(M, F);
  if (!F.ikrW) return -1;
  const i = ikrCacoSlot(F);
  if (i < 0) return -1;
  const W = ikrWorld(F), s = charOf(F).R.s, lim = ARENA.half - IKR_C_WALL_PAD - 16, f = F.face < 0 ? -1 : 1;
  // a direção no mundo: em pé, tombada 25° para o lado dir
  ikrSetBody(W, i, clamp(x, -lim, lim), -11 * s, dir * 0.42, -0.9, f);
  ikrPinBody(W, i, true);
  F.ikrCS[i] = IKR_C_REST; F.ikrCT[i] = 0; F.ikrCH[i] = 1; F.ikrCE[i] = 0; F.ikrCRest[i] = 0; F.ikrCSer[i] = ++F.ikrSer;
  emit(M, 'ikrCacoPlant', F, { i, px: W.bget(i, MG_B_X), py: W.bget(i, MG_B_Y) });
  return i;
}
// o chamado (Traçar o Espelho, Crescente Ascendente): todos os cacos soltos voltam voando para o crescente das costas,
// cortando quem estiver no caminho
function ikrCallCacos(M, F) {
  ikrInit(M, F);
  if (!F.ikrW) return 0;
  const W = ikrWorld(F);
  let n = 0;
  for (let i = 0; i < IKR_NC; i++) {
    const s = F.ikrCS[i];
    if (s !== IKR_C_FLY && s !== IKR_C_REST) continue;
    if (s === IKR_C_REST) ikrPinBody(W, i, false);
    W.bset(i, MG_B_GRAV, 0);
    F.ikrCS[i] = IKR_C_CALL; F.ikrCT[i] = 0; F.ikrCH[i] = 0; F.ikrCE[i] = 1;
    n++;
  }
  if (n) { F.ikrCalls++; emit(M, 'ikrCall', F, { n }); }
  return n;
}
function ikrCacoCount(F, st) {
  if (!F.ikrCS) return 0;
  let n = 0;
  for (let i = 0; i < IKR_NC; i++) if (st === undefined ? F.ikrCS[i] !== IKR_C_OFF : F.ikrCS[i] === st) n++;
  return n;
}
// o supremo e a troca de round: o espelho fecha quieto e os cacos somem
function ikrCalm(M, F) {
  if (!F.ikrCS) return;
  ikrAxisClose(M, F, 'calm');
  if (F.ikrW) { const W = ikrWorld(F); for (let i = 0; i < IKR_NC; i++) if (F.ikrCS[i] !== IKR_C_OFF) { ikrParkBody(W, i); F.ikrCS[i] = IKR_C_OFF; } }
  for (const P of M.projectiles) if (P.type === 'ikrCaco' && P.owner === F.slot && !P.dead) killProj(M, P, 'ikrCalm');
  F.ikrCR = [0, 0, 0, 0];
}

// ---------- fase 1: o mundo anda ----------
// o crescente das costas: para onde os cacos chamados voltam
function ikrHome(F, out) {
  const s = charOf(F).R.s;
  out[0] = F.x - F.face * 26 * s; out[1] = F.y - 150 * s;
  return out;
}
function ikrStepWorld(M, F) {
  if (!F.ikrW) return;
  const W = ikrWorld(F), H = ikrHome(F, IKR_PB);
  let moving = 0;
  for (let i = 0; i < IKR_NC; i++) {
    const s = F.ikrCS[i];
    if (s === IKR_C_OFF) continue;
    F.ikrCT[i]++;
    if (s === IKR_C_CALL) {
      // guiado: vai reto ao crescente a até 1100 u/s, girando
      const dx = H[0] - W.bget(i, MG_B_X), dy = H[1] - W.bget(i, MG_B_Y), d = MG_SQRT(dx * dx + dy * dy) || 1e-6;
      const sp = Math.min(IKR_C_CALL_V, d * 60);
      W.bset(i, MG_B_VX, dx / d * sp); W.bset(i, MG_B_VY, dy / d * sp); W.bset(i, MG_B_W, F.face * 24);
      moving++;
    } else if (s === IKR_C_FLY) moving++;
  }
  if (moving) W.step(1 / 60);
  for (let i = 0; i < IKR_NC; i++) {
    const s = F.ikrCS[i];
    if (s === IKR_C_CALL) {
      const dx = H[0] - W.bget(i, MG_B_X), dy = H[1] - W.bget(i, MG_B_Y);
      if (dx * dx + dy * dy < IKR_C_HOME_D * IKR_C_HOME_D || F.ikrCT[i] > IKR_C_CALL_MAX) {
        const p = ikrCacoAt(W, i, IKR_PA);
        ikrParkBody(W, i); F.ikrCS[i] = IKR_C_OFF;
        emit(M, 'ikrCacoHome', F, { i, px: p[0], py: p[1] });
      }
    } else if (s === IKR_C_FLY) {
      const v = ikrCVel(W, i)[2], touch = W.bget(i, MG_B_CONTACT) > 0;
      F.ikrCRest[i] = v < IKR_C_REST_V && touch ? F.ikrCRest[i] + 1 : 0;
      if (F.ikrCRest[i] >= IKR_C_REST_N || F.ikrCT[i] > IKR_C_FLY_MAX) {
        // assentou: fica cravado (parado) reluzindo até 300 quadros
        ikrPinBody(W, i, true);
        F.ikrCS[i] = IKR_C_REST; F.ikrCT[i] = 0; F.ikrCH[i] = 1;
        const p = ikrCacoAt(W, i, IKR_PA);
        emit(M, 'ikrCacoRest', F, { i, px: p[0], py: p[1] });
      }
    } else if (s === IKR_C_REST && F.ikrCT[i] >= IKR_C_REST_T) {
      const p = ikrCacoAt(W, i, IKR_PA);
      ikrParkBody(W, i); F.ikrCS[i] = IKR_C_OFF;
      emit(M, 'ikrCacoFade', F, { i, px: p[0], py: p[1] });
    }
  }
}

// ---------- fase 2: a foto do quadro ----------
// as caixas do golpe da Ikra num quadro do golpe (null fora do ativo); só os acertos que ainda não tocaram (mask)
function ikrBoxesAt(A, mv, fr, mask) {
  const out = [];
  for (const h of mv.hits) {
    const k = fr - h.f;
    if (k < 0 || k >= h.n || !h.boxes[k] || (mask & (1 << h.idx))) continue;
    out.push({ h, boxes: h.boxes[k].map(b => worldBox(A, b)) });
  }
  return out;
}
// o Reflexo: o golpe espelhável dela no quadro anterior, espelhado no plano (relativo ao x do Reflexo, que fica preso na
// arena)
function ikrRefSnap(M, F) {
  if (!F.ikrAxT || F.st !== 'attack' || !F.mv || M.phase !== 'fight') return null;
  const mv = moveOf(F);
  // o golpe inteiro (mv.ikrR) ou só os toques marcados (h.ikrR: o fecho dos combos)
  if (!mv || !(mv.ikrR || mv.ikrRHit)) return null;
  if (F.ikrRefMv !== F.mvAt) { F.ikrRefMv = F.mvAt; F.ikrRefMask = 0; }
  const list = ikrBoxesAt(F, mv, F.mf - 1, F.ikrRefMask).filter(e => mv.ikrR || e.h.ikrR);
  if (!list.length) return null;
  const rx = ikrRefX(F);
  for (const e of list) e.boxes = e.boxes.map(b => [rx - (b[0] + b[2] - F.x), b[1], b[2], b[3]]);
  return { list, rx, ry: F.y, key: F.mvAt };
}
// o golpe corpo a corpo forte do rival que cruza a linha do plano (uma vez por golpe)
function ikrCrossSnap(F, O) {
  if (!F.ikrAxT || O.st !== 'attack' || !O.mv || O.mvAt === F.ikrAxHitMv) return false;
  const mv = moveOf(O);
  if (!mv || !mv.hits) return false;
  const ax = F.ikrAxX;
  for (const e of ikrBoxesAt(O, mv, O.mf, 0)) {
    if ((e.h.dmg || 0) < IKR_AX_BREAK_DMG) continue;
    for (const b of e.boxes) if (b[0] < ax && b[0] + b[2] > ax) return true;
  }
  return false;
}
function ikrSnap(M, F, O) {
  const s = { ref: ikrRefSnap(M, F), cross: ikrCrossSnap(F, O), trail: null };
  if (F.ikrSwapMv >= 0) {
    s.trail = { x0: F.ikrSwapX0, x1: F.ikrSwapX1, y: F.y };
    F.ikrSwapMv = -1;
  }
  return s;
}

// ---------- fase 3: aplicar ----------
// a caixa de reflexo do rival na janela do giro defensivo dele (null fora dela): a mesma regra do projétil comum
function ikrReflectBox(O) {
  if (O.st !== 'attack') return null;
  const mv = moveOf(O);
  if (!mv || !mv.reflect || O.mf < mv.reflect[0] || O.mf > mv.reflect[1]) return null;
  return worldBox(O, mv.reflectBox || [-20, -200, 150, 200]);
}
function ikrTouchBoxes(boxes, hb) {
  for (const b of boxes) for (const h of hb) { const p = overlapBox(b, h); if (p) return p; }
  return null;
}
// a entidade que leva o acerto à distância (o Reflexo, o rastro): nasce, acerta e some no mesmo quadro (a IA nunca a vê)
function ikrEcoHit(M, F, O, h, p, x, y, face) {
  const P = spawnProjectile(M, F, O, 'ikrEco', { x, y, face });
  const r = applyContact(M, F, O, h, p, P);
  killProj(M, P, 'ikrEco');
  return r;
}
function ikrApplyRef(M, F, O, snap) {
  const rb = ikrReflectBox(O), hb = O.pinv ? [] : hurtboxes(O);
  for (const e of snap.list) {
    // o toque do Reflexo vale uma vez por acerto do golpe (a máscara só marca o que tocou)
    if (rb) { const q = ikrTouchBoxes(e.boxes, [rb]); if (q) { F.ikrRefMask |= 1 << e.h.idx; emit(M, 'reflect', O, { px: q[0], py: q[1] }); emit(M, 'ikrRefBlocked', F, { px: q[0], py: q[1] }); continue; } }
    const p = ikrTouchBoxes(e.boxes, hb);
    if (!p) continue;
    F.ikrRefMask |= 1 << e.h.idx;
    const h = e.h, dir = ikrSide(O.x - snap.rx, -F.face);
    const hit = Object.assign({}, h, {
      dmg: Math.max(1, Math.round(h.dmg * IKR_REF_K)), chip: Math.round((h.chip || 0) * IKR_REF_K), g: Math.round((h.g || 0) * IKR_REF_K),
      dir, ikrRef: 1, ikrKey: snap.key, ikrBase: h.dmg, onHit: null, cine: null, big: 0, fx: 'ikrReflex', sfx: 'ikrReflex',
    });
    const r = ikrEcoHit(M, F, O, hit, p, snap.rx + dir * 40, snap.ry - 100, dir);
    emit(M, 'ikrRefHit', F, { px: p[0], py: p[1], r, refx: snap.rx, target: O.slot });
  }
}
// o rastro de mercúrio da Travessia: corta quem estiver entre o lugar de onde ela saiu e onde chegou
function ikrApplyTrail(M, F, O, t) {
  if (O.pinv || O.hp <= 0) return;
  const x0 = Math.min(t.x0, t.x1) - 12, x1 = Math.max(t.x0, t.x1) + 12;
  const p = ikrTouchBoxes([[x0, t.y - 175, x1 - x0, 175]], hurtboxes(O));
  if (!p) return;
  const dir = ikrSide(O.x - F.x, F.face);
  const hit = Object.assign({}, HIT_DEFAULTS, { idx: 0, dmg: IKR_SB_TRAIL, stun: 24, bstun: 12, kb: [180, 0], akb: [160, -320], stop: 6, h: 'mid', fx: 'ikrTrail', sfx: 'ikrSwap', chip: 4, dir, g: 16 });
  const r = ikrEcoHit(M, F, O, hit, p, O.x, O.y - 90, dir);
  if (r === 'hit') { F.ikrTrailHits++; if (O.hp > 0 && (O.st === 'hitstun' || O.st === 'juggle')) playAnim(O, 'ikrCrossed'); }
  emit(M, 'ikrTrailHit', F, { px: p[0], py: p[1], r, target: O.slot });
}
// cápsula (pontas a e b, raio r) contra caixas: o ponto de contato (dentro da caixa) ou null
function ikrCapsuleHit(a, b, r, boxes) {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = MG_SQRT(dx * dx + dy * dy), n = Math.max(1, Math.ceil(L / 6));
  for (let i = 0; i <= n; i++) {
    const x = a[0] + dx * i / n, y = a[1] + dy * i / n;
    for (const bx of boxes) {
      if (x > bx[0] - r && x < bx[0] + bx[2] + r && y > bx[1] - r && y < bx[1] + bx[3] + r) return [clamp(x, bx[0], bx[0] + bx[2]), clamp(y, bx[1], bx[1] + bx[3])];
    }
  }
  return null;
}
const ikrCacoTouch = (W, i, boxes) => ikrCapsuleHit(W.endPoint(i, -1, IKR_PA), W.endPoint(i, 1, IKR_PB), W.bget(i, MG_B_RAD), boxes);
// o caco corta: voando com gume acima de 360 u/s (uma vez por voo) ou voltando chamado (uma vez por chamado)
function ikrCacoLive(F, W, i) {
  const s = F.ikrCS[i];
  if (F.ikrCH[i]) return false;
  if (s === IKR_C_CALL) return true;
  return s === IKR_C_FLY && F.ikrCE[i] && ikrCVel(W, i)[2] >= IKR_C_CUT_V;
}
function ikrApplyCacos(M, F, O) {
  if (!F.ikrW) return;
  const W = ikrWorld(F), rb = ikrReflectBox(O), hb = hurtboxes(O);
  for (let i = 0; i < IKR_NC; i++) {
    if (!ikrCacoLive(F, W, i)) continue;
    if (rb) { const q = ikrCacoTouch(W, i, [rb]); if (q) { ikrCacoReflect(M, F, O, W, i, q); continue; } }
    if (O.pinv || !hb.length) continue;
    const p = ikrCacoTouch(W, i, hb);
    if (!p) continue;
    const v = ikrCVel(W, i), call = F.ikrCS[i] === IKR_C_CALL, dir = ikrSide(v[0], F.face);
    const h = Object.assign({}, HIT_DEFAULTS, IKR_C_HIT, { idx: 0, dmg: IKR_C_DMG, dir, g: Math.round(IKR_C_DMG * 0.4) });
    const P = ikrRadar(M, F, O, W, i);
    F.ikrCH[i] = 1;
    const r = applyContact(M, F, O, h, p, P);
    if (P && !P.dead && P.hits < 50) P.hits = 99;
    // quem voa quica no rival; quem volta chamado atravessa
    if (!call) { W.bset(i, MG_B_VX, v[0] * -0.3); W.bset(i, MG_B_VY, Math.min(v[1], 0) * 0.4 - 220); W.bset(i, MG_B_W, W.bget(i, MG_B_W) * -0.5); }
    emit(M, 'ikrCacoCut', F, { i, r, px: p[0], py: p[1], dir, call, target: O.slot });
  }
}
// rebatido pelo giro defensivo do rival: volta para fora dele, perde o gume e cai
function ikrCacoReflect(M, F, O, W, i, q) {
  const d = ikrSide(q[0] - O.x, O.face), v = ikrCVel(W, i), sp = clamp(Math.abs(v[0]) * 1.1, 300, 900);
  W.bset(i, MG_B_VX, d * sp); W.bset(i, MG_B_VY, Math.min(v[1], 0) * 0.5 - 240); W.bset(i, MG_B_W, -W.bget(i, MG_B_W)); W.bset(i, MG_B_GRAV, 1);
  F.ikrCS[i] = IKR_C_FLY; F.ikrCH[i] = 1; F.ikrCE[i] = 0; F.ikrCRest[i] = 0; F.ikrCT[i] = 0;
  emit(M, 'reflect', O, { px: q[0], py: q[1] });
}
function ikrApply(M, F, O, s) {
  if (M.phase === 'fight') {
    if (s.ref) ikrApplyRef(M, F, O, s.ref);
    if (s.trail) ikrApplyTrail(M, F, O, s.trail);
  }
  if (s.cross && F.ikrAxT) {
    F.ikrAxHitMv = O.mvAt; F.ikrAxHits++;
    emit(M, 'ikrAxisCrack', F, { ax: F.ikrAxX, n: F.ikrAxHits, by: O.slot });
    if (F.ikrAxHits >= IKR_AX_BREAK_N) ikrShatter(M, F, 'break');
  }
  if (M.phase === 'fight') ikrApplyCacos(M, F, O);
}

// ---------- fase 4: os radares ----------
// o projétil que deixa a IA rival (e os kits que varrem projéteis) enxergar o caco perigoso
function ikrRadarOf(M, F, i) {
  const id = F.ikrCR[i];
  if (!id) return null;
  for (const P of M.projectiles) if (P.id === id && !P.dead && P.type === 'ikrCaco' && P.owner === F.slot) return P;
  return null;
}
function ikrRadar(M, F, O, W, i) {
  let P = ikrRadarOf(M, F, i);
  if (!P) { P = spawnProjectile(M, F, O, 'ikrCaco', { i }); F.ikrCR[i] = P.id; }
  const q = ikrCacoAt(W, i, IKR_PB), v = ikrCVel(W, i);
  P.x = q[0]; P.y = q[1]; P.vx = v[0]; P.vy = v[1]; P.face = ikrSide(v[0], F.face); P.t = 1;
  return P;
}
function ikrRadarSync(M, F, O) {
  if (!F.ikrW) return;
  const W = ikrWorld(F);
  for (let i = 0; i < IKR_NC; i++) {
    // o radar que outro kit comeu leva o gume do caco junto
    if (F.ikrCR[i] && !ikrRadarOf(M, F, i)) { F.ikrCR[i] = 0; F.ikrCH[i] = 1; }
    if (ikrCacoLive(F, W, i)) { ikrRadar(M, F, O, W, i); continue; }
    const P = ikrRadarOf(M, F, i);
    if (P) killProj(M, P, 'ikrRest');
    F.ikrCR[i] = 0;
  }
}

PROJ.ikrCaco = {
  life: 1e9, hits: 99, noClash: true, noReflect: true, pierce: true,
  hit: { dmg: 1, stun: 1, kb: [0, 0] },
  init(M, P, F, O, o) { P.x = F.x; P.y = F.y - 120; P.ikrI = o.i; P.face = F.face; },
  // nunca acerta sozinho (quem acerta é a cápsula, no gerente); "novo" para a IA rival enxergar
  step(M, P) { P.t = 1; },
  active() { return false; },
  box(P) { return [P.x - 20, P.y - 20, 40, 40]; },
};
PROJ.ikrEco = {
  life: 2, hits: 99, noClash: true, noReflect: true, pierce: true, worldOut: true,
  hit: { dmg: 1, stun: 1, kb: [0, 0] },
  init(M, P, F, O, o) { P.x = o.x; P.y = o.y; P.face = o.face; P.vx = 0; P.vy = 0; },
  step(M, P) { killProj(M, P, 'ikrEco'); },
  active() { return false; },
  box(P) { return [P.x - 4, P.y - 4, 8, 8]; },
};
// fase 0: a Travessia marcada no passo dela (SB ou combo) troca de lugar aqui, depois dos dois slots. Os dois destinos
// saem das posições antes de qualquer troca e o lado de cada uma sai das posições depois das duas (Ikra contra Ikra que
// trocam no mesmo quadro dão o mesmo resultado em qualquer slot); o rival já andou o quadro dele com ela no lugar antigo
function ikrSwapTarget(F) {
  if (!F.ikrSwapPend) return null;
  if (!ikrAxOn(F)) { F.ikrSwapPend = 0; F.ikrSwapMv = -1; return null; }
  return ikrRefX(F);
}
function ikrSwapMove(M, F, x1) {
  const x0 = F.x, combo = F.ikrSwapPend === 2;
  F.ikrSwapPend = 0;
  F.x = x1; F.vx = 0;
  F.ikrSwaps++;
  if (combo) { F.ikrSwapMv = -1; emit(M, 'ikrSwap', F, { x0, x1, ax: F.ikrAxX, combo: 1 }); return; }
  F.ikrSwapX0 = x0; F.ikrSwapX1 = x1;
  emit(M, 'ikrSwap', F, { x0, x1, ax: F.ikrAxX });
}
function ikrSwapRun(M, A, B, a, b) {
  const xa = a ? ikrSwapTarget(A) : null, xb = b ? ikrSwapTarget(B) : null;
  if (xa !== null) ikrSwapMove(M, A, xa);
  if (xb !== null) ikrSwapMove(M, B, xb);
  if (xa !== null) A.face = ikrSide(B.x - A.x, -A.face);
  if (xb !== null) B.face = ikrSide(A.x - B.x, -B.face);
}
PROJ.ikrMestre = {
  life: 1e9, hits: 1, solid: true, noClash: true, noReflect: true,
  hit: { dmg: 1, stun: 1, kb: [0, 0] },
  init(M, P) { P.x = IKR_OFF; P.y = IKR_FAR; P.t = 1000; },
  active() { return false; },
  box: () => [IKR_OFF, IKR_FAR, 1, 1],
  step(M, P) {
    P.x = IKR_OFF; P.y = IKR_FAR; P.t = 1000;
    const A = M.fighters[0], B = M.fighters[1], a = ikrIsIkra(A), b = ikrIsIkra(B);
    ikrSwapRun(M, A, B, a, b);
    if (a) ikrStepWorld(M, A);
    if (b) ikrStepWorld(M, B);
    const sa = a ? ikrSnap(M, A, B) : null, sb = b ? ikrSnap(M, B, A) : null;
    if (sa) ikrApply(M, A, B, sa);
    if (sb) ikrApply(M, B, A, sb);
    if (a) ikrRadarSync(M, A, B);
    if (b) ikrRadarSync(M, B, A);
  },
};
// um gerente por partida, no começo da lista: anda a física antes de qualquer projétil
function ikrEnsureMestre(M, F, O) {
  for (const P of M.projectiles) if (!P.dead && P.type === 'ikrMestre') return;
  const P = spawnProjectile(M, F, O, 'ikrMestre', {});
  P.owner = 1 - F.slot; P.x = IKR_OFF; P.y = IKR_FAR; P.vx = 0; P.vy = 0;
  M.projectiles.splice(M.projectiles.indexOf(P), 1); M.projectiles.unshift(P);
}

// ---------- câmera ----------
// o Reflexo e os cacos soltos que a câmera tenta enquadrar (src/engine/camera.js conta até 420 u da Ikra); só leitura
const IKR_CAM = [[0, 0], [0, 0], [0, 0], [0, 0], [0, 0]], IKR_CAM_OUT = [];
IKR_DEF.cameraPoints = F => {
  if (!F.ikrCS) return null;
  IKR_CAM_OUT.length = 0;
  if (F.ikrAxT) { const o = IKR_CAM[4]; o[0] = ikrRefX(F); o[1] = F.y - 100; IKR_CAM_OUT.push(o); }
  if (F.ikrW) {
    let W = null;
    for (let i = 0; i < IKR_NC; i++) {
      if (F.ikrCS[i] === IKR_C_OFF) continue;
      W = W || ikrWorld(F);
      const q = ikrCacoAt(W, i, IKR_PB), o = IKR_CAM[i];
      o[0] = q[0]; o[1] = q[1];
      IKR_CAM_OUT.push(o);
    }
  }
  return IKR_CAM_OUT.length ? IKR_CAM_OUT : null;
};

// ---------- cadastro ----------
// o kit inteiro está pronto: só agora a Ikra entra no elenco compilado
CHAR_DEFS.ikra = IKR_DEF;
