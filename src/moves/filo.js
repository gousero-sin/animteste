// Golpes da Filó (dados) — a mecânica A RENDA e a base do kit. Os outros ficam em filo-special.js (especiais, HD, HB, a
// cinemática e a IA), filo-plus.js (direções e etapa 2), filo-combos.js (os dez combos) e filo-extra.js (cadastro).
//
// MECÂNICA DE ASSINATURA — A RENDA. Tudo é estado da simulação (determinístico), no lutador, com o prefixo `fil`:
//  - F.filW: um Float64Array com 5 cordas de 10 nós (posição e velocidade): 0 a 2 são os FIOS do palco, 3 é a Laçada
//    (HB) e 4 é o fio de onde ela se pendura (JS). O desenho lê esta memória; nunca escreve nela.
//  - CORDA: XPBD de passos curtos (8 subpassos, uma varredura cada, indo e voltando), só distância e gravidade, como no
//    MoveGo; no fim do quadro um limite de esticamento (FIL_STRAIN) garante menos de 8%.
//  - FIO: `SN` finca o alfinete a 260 u, 40 u do chão; `SU` a 260 u, 260 u de altura; a outra ponta fica aos pés dela. No
//    máximo 3 (o quarto toma a vaga do mais velho), 900 quadros vivos.
//  - RIVAL ENCOSTA: o ponto cede (até 26 u), a corda leva um tranco e a onda corre; ele anda a 82%; ela ganha FIO TENSO
//    (40 quadros). Somados 26 quadros encostado, ou com um golpe dele que toque o fio, arrebenta. A invulnerabilidade do
//    dash passa pelo fio sem encostar. Quem está em combo (atordoado, no ar por golpe) não encosta nem gasta o fio.
//  - CORRIDA (`SF`): onStart só registra a intenção; afterState troca uma vez por ação para SF~R (com fio), SF~T (tenso)
//    ou SF~RT (os dois). Ela anda pela curva real da corda até o alfinete da frente.
//  - Um gerente só (PROJ.filMestre), também no espelho: anda as cordas dos dois, depois testa os contatos dos dois.
'use strict';

const FIL_N = 10, FIL_HEAD = 16, FIL_STRIDE = FIL_HEAD + FIL_N * 4, FIL_MAX = 3, FIL_LEASH = 3, FIL_HANG = 4, FIL_ROPES = 5;
// cabeçalho de cada corda
const FIL_LIVE = 0, FIL_AGE = 1, FIL_KIND = 2, FIL_REST = 3, FIL_WORN = 4, FIL_VIB = 5, FIL_ON = 6, FIL_SER = 7;
const FIL_AX = 8, FIL_AY = 9, FIL_BX = 10, FIL_BY = 11, FIL_FLY = 12, FIL_TX = 13, FIL_TY = 14;
const FIL_REACH = 260, FIL_LOW = 40, FIL_HIGH = 260, FIL_LIFE = 900, FIL_WEAR = 26, FIL_TENSE = 40, FIL_SLOW = 0.82;
const FIL_FLYN = 9, FIL_HAND_X = 40, FIL_HAND_Y = 96;
const FIL_SUB = 8, FIL_G = 1500, FIL_DAMP = 2.4, FIL_COMP = 2e-7, FIL_STRAIN = 1.03, FIL_SLACK = 1.004;
const FIL_CEDE = 26, FIL_WEIGHT = 14, FIL_PLUCK = 520;
const FIL_PICK = 90, FIL_RUN_MIN = 60, FIL_RUN_V = 1080, FIL_RUN_N = 22;
const FIL_LEASH_T = 80, FIL_LEASH_L = 240, FIL_LEASH_K = 5, FIL_LEASH_MAX = 0.4;
const FIL_NET_BASE = 60, FIL_NET_STEP = 14, FIL_NET_PAD = 30, FIL_HANG_T = 20, FIL_HANG_L = 300;
const FIL_NOTOUCH = new Set(['down', 'getup', 'tech', 'ko', 'koDown', 'cine', 'cineVictim', 'grabbed', 'intro', 'victory', 'timeLose', 'hitstun', 'juggle', 'airRecover']);
const FIL_NOPULL = new Set(['down', 'ko', 'koDown', 'cine', 'cineVictim', 'grabbed', 'juggle', 'intro', 'victory', 'timeLose']);
const filPrev = new Float64Array(FIL_N * 2); // rascunho de um subpasso (não é estado: reescrito antes de cada uso)

const filLim = () => ARENA.half - ARENA.wallPad;
const filFoe = O => histAt(O, 0) || O;
const filSide = (d, fb) => (d > 0 ? 1 : d < 0 ? -1 : fb);

// ---------- leitura do estado ----------
const filAt = (i, k) => i * FIL_STRIDE + k;
const filLive = (F, i) => !!F.filW && F.filW[filAt(i, FIL_LIVE)] > 0;
const filAge = (F, i) => F.filW[filAt(i, FIL_AGE)];
const filNodeX = (F, i, k) => F.filW[filAt(i, FIL_HEAD + k * 4)];
const filNodeY = (F, i, k) => F.filW[filAt(i, FIL_HEAD + k * 4 + 1)];
const filPins = (F, i) => [F.filW[filAt(i, FIL_AX)], F.filW[filAt(i, FIL_AY)], F.filW[filAt(i, FIL_TX)], F.filW[filAt(i, FIL_TY)]];
function filCount(F) { let n = 0; for (let i = 0; i < FIL_MAX; i++) if (filLive(F, i)) n++; return n; }
function filStretch(F, i) {
  const r = F.filW[filAt(i, FIL_REST)]; let m = 0;
  for (let k = 1; k < FIL_N; k++) {
    const dx = filNodeX(F, i, k) - filNodeX(F, i, k - 1), dy = filNodeY(F, i, k) - filNodeY(F, i, k - 1);
    m = Math.max(m, MG_SQRT(dx * dx + dy * dy) / r);
  }
  return m;
}
// altura da corda no x (fora dela, a da ponta mais perto)
function filYAt(F, i, x) {
  const a = filNodeX(F, i, 0), b = filNodeX(F, i, FIL_N - 1), s = b >= a ? 1 : -1;
  if ((x - a) * s <= 0) return filNodeY(F, i, 0);
  for (let k = 1; k < FIL_N; k++) {
    const x1 = filNodeX(F, i, k);
    if ((x1 - x) * s < 0) continue;
    const x0 = filNodeX(F, i, k - 1), y0 = filNodeY(F, i, k - 1), d = x1 - x0;
    return Math.abs(d) < 1e-6 ? y0 : y0 + (filNodeY(F, i, k) - y0) * ((x - x0) / d);
  }
  return filNodeY(F, i, FIL_N - 1);
}

// ---------- estado ----------
function filInit(M, F) {
  if (F.filW && F.filRound === M.round) return;
  F.filRound = M.round;
  F.filW = new Float64Array(FIL_ROPES * FIL_STRIDE);
  F.filSer = 0; F.filTense = 0; F.filRun = -1; F.filRunDir = F.face || 1; F.filIntent = -1; F.filHot = 0; F.filSwapAt = -1;
  F.filLeash = 0; F.filNet = 0; F.filHung = 0; F.filDrop = 0; F.filVf = -9; F.filVx0 = 0; F.filVtx = 0;
  // contagens da partida inteira (IA, HUD e equilíbrio)
  if (!F.filCnt) F.filCnt = { thread: 0, vib: 0, run: 0, runHit: 0, sig: 0, net: 0, netHit: 0, leash: 0, cut: 0 };
}
// comprimento de repouso de um elo. Com o bilro no ar o fio vai sendo solto: vale a distância até ele
const filRestOf = (dx, dy) => Math.max(40, MG_SQRT(dx * dx + dy * dy)) * FIL_SLACK / (FIL_N - 1);
// estica a corda i entre dois pontos; com `fly`, a ponta B sai da mão e chega ao alvo em FIL_FLYN quadros
function filLay(F, i, kind, ax, ay, tx, ty, bx, by, fly) {
  const W = F.filW, o = filAt(i, 0);
  for (let k = 0; k < FIL_STRIDE; k++) W[o + k] = 0;
  W[o + FIL_LIVE] = 1; W[o + FIL_KIND] = kind; W[o + FIL_SER] = ++F.filSer;
  W[o + FIL_REST] = filRestOf(bx - ax, by - ay);
  W[o + FIL_AX] = ax; W[o + FIL_AY] = ay; W[o + FIL_TX] = tx; W[o + FIL_TY] = ty; W[o + FIL_BX] = bx; W[o + FIL_BY] = by; W[o + FIL_FLY] = fly;
  for (let k = 0; k < FIL_N; k++) {
    const u = k / (FIL_N - 1), n = o + FIL_HEAD + k * 4;
    W[n] = ax + (bx - ax) * u; W[n + 1] = Math.min(0, ay + (by - ay) * u);
  }
}
function filMakeThread(M, F, kind) {
  filInit(M, F);
  let i = -1, old = 0;
  for (let k = 0; k < FIL_MAX; k++) {
    if (!filLive(F, k)) { i = k; break; }
    if (F.filW[filAt(k, FIL_SER)] < F.filW[filAt(old, FIL_SER)]) old = k;
  }
  if (i < 0) { filSnap(M, F, old, 'swap'); i = old; }
  const base = pisoY(F), lim = ARENA.half, ax = clamp(F.x, -lim, lim), tx = clamp(F.x + F.face * FIL_REACH, -lim, lim);
  const ty = base - (kind ? FIL_HIGH : FIL_LOW), hx = clamp(F.x + F.face * FIL_HAND_X, -lim, lim);
  filLay(F, i, kind, ax, base, tx, ty, hx, base - FIL_HAND_Y, FIL_FLYN);
  F.filCnt.thread++;
  emit(M, 'filThread', F, { i, kind, ax, ay: base, px: tx, py: ty });
  return i;
}
// arrebenta (ou recolhe) uma corda; o evento leva a forma dela, para o desenho dos pedaços
function filSnap(M, F, i, why) {
  if (!filLive(F, i)) return;
  const o = filAt(i, 0), pts = [];
  for (let k = 0; k < FIL_N; k++) pts.push(filNodeX(F, i, k), filNodeY(F, i, k));
  const kind = F.filW[o + FIL_KIND];
  F.filW[o + FIL_LIVE] = 0; F.filW[o + FIL_VIB] = 0; F.filW[o + FIL_ON] = 0;
  if (F.filRun === i) F.filRun = -1;
  if (i === FIL_LEASH) F.filLeash = 0;
  if (why === 'cut' && F.filCnt) F.filCnt.cut++;
  emit(M, 'filSnap', F, { i, kind, why, pts, px: pts[FIL_N], py: pts[FIL_N + 1] });
}
function filOldest(F) {
  let old = -1;
  for (let k = 0; k < FIL_MAX; k++) if (filLive(F, k) && (old < 0 || F.filW[filAt(k, FIL_SER)] < F.filW[filAt(old, FIL_SER)])) old = k;
  return old;
}

// ---------- a corda: um quadro de XPBD ----------
// press: [x, topo, pés, cede, meia largura] de quem pesa no fio, ou null
function filRopeStep(F, i, p1, p2) {
  const W = F.filW, o = filAt(i, 0), b = o + FIL_HEAD, e = b + (FIL_N - 1) * 4, h = DT / FIL_SUB;
  if (W[o + FIL_FLY] > 0) {
    const f = W[o + FIL_FLY];
    W[o + FIL_BX] += (W[o + FIL_TX] - W[o + FIL_BX]) / f; W[o + FIL_BY] += (W[o + FIL_TY] - W[o + FIL_BY]) / f;
    W[o + FIL_FLY] = f - 1;
    W[o + FIL_REST] = filRestOf(W[o + FIL_BX] - W[o + FIL_AX], W[o + FIL_BY] - W[o + FIL_AY]);
  }
  const ax = W[o + FIL_AX], ay = W[o + FIL_AY], bx = W[o + FIL_BX], by = W[o + FIL_BY], al = FIL_COMP / (h * h), rest = W[o + FIL_REST];
  for (let s = 0; s < FIL_SUB; s++) {
    for (let k = 1; k < FIL_N - 1; k++) {
      const n = b + k * 4;
      filPrev[k * 2] = W[n]; filPrev[k * 2 + 1] = W[n + 1];
      const d = 1 - FIL_DAMP * h;
      W[n + 2] *= d; W[n + 3] = (W[n + 3] + FIL_G * h) * d;
      W[n] += W[n + 2] * h; W[n + 1] += W[n + 3] * h;
    }
    W[b] = ax; W[b + 1] = ay; W[e] = bx; W[e + 1] = by;
    if (p1) filPress(W, b, p1, ax, ay, bx, by);
    if (p2) filPress(W, b, p2, ax, ay, bx, by);
    for (let q = 1; q < FIL_N; q++) filLink(W, b, s % 2 ? FIL_N - q : q, rest, al);
    for (let k = 1; k < FIL_N - 1; k++) {
      const n = b + k * 4;
      if (W[n + 1] > 0) W[n + 1] = 0;
      W[n + 2] = (W[n] - filPrev[k * 2]) / h; W[n + 3] = (W[n + 1] - filPrev[k * 2 + 1]) / h;
    }
  }
  // limite de esticamento, em idas e voltas (cada passada segura a partir de uma das pontas): para quando todos cabem
  // (fio curtíssimo e quase reto demora a convergir: nas últimas voltas os nós também andam para a reta das pontas)
  for (let it = 0; it < 40; it++) {
    let over = 0;
    for (let q = 1; q < FIL_N; q++) over += filLimit(W, b, it % 2 ? FIL_N - q : q, W[o + FIL_REST] * FIL_STRAIN, it % 2);
    if (!over) break;
    if (it < 24) continue;
    for (let k = 1; k < FIL_N - 1; k++) { const n = b + k * 4, u = k / (FIL_N - 1); W[n] += (ax + (bx - ax) * u - W[n]) * 0.35; W[n + 1] += (ay + (by - ay) * u - W[n + 1]) * 0.35; }
  }
  if (W[o + FIL_VIB] > 0) W[o + FIL_VIB]--;
}
// elo k-1 → k: distância com complacência; corda só puxa (não empurra)
function filLink(W, b, k, rest, al) {
  const p = b + (k - 1) * 4, q = b + k * 4, dx = W[q] - W[p], dy = W[q + 1] - W[p + 1], L = MG_SQRT(dx * dx + dy * dy);
  if (L <= rest) return;
  const wp = k - 1 === 0 ? 0 : 1, wq = k === FIL_N - 1 ? 0 : 1, m = (L - rest) / (wp + wq + al) / L;
  W[p] += dx * m * wp; W[p + 1] += dy * m * wp; W[q] -= dx * m * wq; W[q + 1] -= dy * m * wq;
}
// elo comprido demais: traz o nó de fora para o limite (`back`: a varredura vem da ponta B); 1 se ainda passava
function filLimit(W, b, k, max, back) {
  const i = back ? k : k - 1, j = back ? k - 1 : k, p = b + i * 4, q = b + j * 4;
  const dx = W[q] - W[p], dy = W[q + 1] - W[p + 1], L = MG_SQRT(dx * dx + dy * dy);
  if (L <= max * 1.0002) return 0;
  if (j > 0 && j < FIL_N - 1) { const m = max / L; W[q] = W[p] + dx * m; W[q + 1] = W[p + 1] + dy * m; }
  return 1;
}
// o peso de um corpo empurra a corda para baixo, no máximo `cede` além da reta entre as pontas e nunca abaixo dos pés
function filPress(W, b, p, ax, ay, bx, by) {
  const d = bx - ax;
  for (let k = 1; k < FIL_N - 1; k++) {
    const n = b + k * 4;
    if (Math.abs(W[n] - p[0]) > p[4] || W[n + 1] < p[1]) continue;
    const u = Math.abs(d) < 1 ? 0.5 : clamp((W[n] - ax) / d, 0, 1), t = Math.min(ay + (by - ay) * u + p[3], p[2]);
    if (W[n + 1] < t) W[n + 1] += (t - W[n + 1]) * 0.25;
  }
}

// ---------- contatos ----------
// a corda passa por dentro da caixa [x, y, w, h]? (nós e dois pontos por elo: passo de no máximo 15 u)
function filCross(F, i, x, y, w, h) {
  let px = filNodeX(F, i, 0), py = filNodeY(F, i, 0);
  if (px >= x && px <= x + w && py >= y && py <= y + h) return 1;
  for (let k = 1; k < FIL_N; k++) {
    const qx = filNodeX(F, i, k), qy = filNodeY(F, i, k);
    for (let j = 1; j <= 3; j++) {
      const u = j / 3, cx = px + (qx - px) * u, cy = py + (qy - py) * u;
      if (cx >= x && cx <= x + w && cy >= y && cy <= y + h) return k - 1 + u;
    }
    px = qx; py = qy;
  }
  return -1;
}
const filBodyS = O => charOf(O).R.s * sizeOf(O);
function filTouchAt(F, i, O, pad) {
  const s = filBodyS(O), w = 22 * s + pad;
  return filCross(F, i, O.x - w, O.y - 158 * s - pad, w * 2, 160 * s + pad);
}
function filCutBy(F, i, O) {
  if (O.st !== 'attack' || !O.mv) return false;
  for (const h of moveOf(O).hits) {
    const k = O.mf - h.f;
    if (k < 0 || k >= h.n) continue;
    for (const bx of h.boxes[k]) { const w = worldBox(O, bx); if (filCross(F, i, w[0], w[1], w[2], w[3]) >= 0) return true; }
  }
  return false;
}
// o rival encostou agora: tranco para baixo em volta dele (a onda sai daqui para as duas pontas)
function filPluck(M, F, i, O) {
  const W = F.filW, o = filAt(i, 0);
  for (let k = 1; k < FIL_N - 1; k++) {
    const n = o + FIL_HEAD + k * 4, d = Math.abs(W[n] - O.x);
    if (d < 60) W[n + 3] += FIL_PLUCK * (1 - d / 60);
  }
  F.filCnt.vib++;
  emit(M, 'filVib', F, { i, px: O.x, py: filYAt(F, i, O.x), target: O.slot });
}
function filThreadContacts(M, F, O) {
  const W = F.filW, fight = M.phase === 'fight', can = fight && !FIL_NOTOUCH.has(O.st) && !(O.inv > 0);
  for (let i = 0; i < FIL_MAX; i++) {
    if (!filLive(F, i)) continue;
    const o = filAt(i, 0);
    if (++W[o + FIL_AGE] >= FIL_LIFE) { filSnap(M, F, i, 'life'); continue; }
    if (fight && filCutBy(F, i, O)) { filSnap(M, F, i, 'cut'); continue; }
    if (!can || filTouchAt(F, i, O, 0) < 0) { W[o + FIL_ON] = 0; continue; }
    if (!W[o + FIL_ON]) filPluck(M, F, i, O);
    W[o + FIL_ON] = 1; W[o + FIL_VIB] = FIL_TENSE; F.filTense = FIL_TENSE;
    O.moveK = O.moveT > 0 ? Math.min(O.moveK, FIL_SLOW) : FIL_SLOW; O.moveT = Math.max(O.moveT, 3);
    if (O.st === 'air') { const m = statsOf(O).airMax * FIL_SLOW; O.vx = clamp(O.vx, -m, m); }
    if (++W[o + FIL_WORN] >= FIL_WEAR && F.filRun !== i) filSnap(M, F, i, 'worn');
  }
}
// a Rede: todos os fios de uma vez, um acerto só
function filNetStep(M, F, O) {
  if (!F.filNet) return;
  F.filNet = 0;
  const n = filCount(F);
  if (!n) return;
  let hit = -1;
  for (let i = 0; i < FIL_MAX && hit < 0; i++) if (filLive(F, i) && filTouchAt(F, i, O, FIL_NET_PAD) >= 0) hit = i;
  let r = null;
  if (hit >= 0 && !(F.hitMask & 1) && !O.pinv && !isInvulnerable(O) && M.phase === 'fight') {
    const dir = filSide(O.x - F.x, F.face), p = [O.x, O.y - 90 * filBodyS(O)];
    const h = Object.assign({}, HIT_DEFAULTS, { idx: 0, dir, dmg: FIL_NET_BASE + FIL_NET_STEP * n, g: 26 + 6 * n, stun: 34, bstun: 20, kb: [60, -640], akb: [40, -620], stop: 11, big: 2, h: 'mid', fx: 'filNet', sfx: 'filNet' });
    const P = { id: 0, type: 'filRede', owner: F.slot, x: p[0], y: p[1], vx: dir, vy: 0, face: dir, t: 1, life: 2, hits: 1, hitCD: 0, dead: false, hp: 0, o: {} };
    r = applyContact(M, F, O, h, p, P);
    F.hitMask |= 1;
    if (r === 'hit') F.filCnt.netHit++;
  }
  F.filCnt.net++;
  emit(M, 'filNet', F, { n, r, px: O.x, py: O.y - 90 });
  for (let i = 0; i < FIL_MAX; i++) filSnap(M, F, i, 'net');
}
// a Laçada: a corda 3 vai do corpo dele (ponta A) ao alfinete (ponta B)
function filLeashOn(M, F, O) {
  let px = clamp(F.x, -ARENA.half, ARENA.half), py = pisoY(F), best = Infinity;
  for (let i = 0; i < FIL_MAX; i++) {
    if (!filLive(F, i)) continue;
    const q = filPins(F, i);
    for (let k = 0; k < 4; k += 2) { const d = Math.abs(q[k] - O.x); if (d < best) { best = d; px = q[k]; py = q[k + 1]; } }
  }
  filSnap(M, F, FIL_LEASH, 'swap');
  const y = O.y - 92 * filBodyS(O);
  filLay(F, FIL_LEASH, 2, O.x, y, px, py, px, py, 0);
  F.filW[filAt(FIL_LEASH, FIL_REST)] = FIL_LEASH_L / (FIL_N - 1);
  F.filLeash = FIL_LEASH_T; F.filCnt.leash++;
  emit(M, 'filLeash', F, { target: O.slot, px, py });
}
function filLeashStep(M, F, O) {
  if (!F.filLeash) return;
  const mv = O.st === 'attack' ? moveOf(O) : null;
  if (O.st === 'ko' || O.st === 'koDown' || M.phase !== 'fight') { filSnap(M, F, FIL_LEASH, 'end'); return; }
  if (mv && O.mf >= mv.s && O.mf < mv.s + mv.a) { filSnap(M, F, FIL_LEASH, 'free'); return; }
  if (--F.filLeash <= 0) { filSnap(M, F, FIL_LEASH, 'end'); return; }
  const W = F.filW, o = filAt(FIL_LEASH, 0), dx = W[o + FIL_BX] - O.x, d = Math.abs(dx);
  if (d > FIL_LEASH_L && !FIL_NOPULL.has(O.st)) {
    const v = Math.min(statsOf(O).walkF * FIL_LEASH_MAX, (d - FIL_LEASH_L) * FIL_LEASH_K);
    O.x += (dx > 0 ? 1 : -1) * v * DT;
    if (F.filLeash % 12 === 0) emit(M, 'filTaut', F, { target: O.slot, px: O.x, py: O.y - 92 });
  }
  const y = Math.min(0, O.y - 92 * filBodyS(O)), ex = W[o + FIL_BX] - O.x, ey = W[o + FIL_BY] - y;
  W[o + FIL_AX] = O.x; W[o + FIL_AY] = y;
  W[o + FIL_REST] = Math.max(FIL_LEASH_L, MG_SQRT(ex * ex + ey * ey)) * FIL_SLACK / (FIL_N - 1);
}
function filWorldStep(M, F, O) {
  const s = filBodyS(O);
  for (let i = 0; i < FIL_ROPES; i++) {
    if (!filLive(F, i)) continue;
    const on = i < FIL_MAX && F.filW[filAt(i, FIL_ON)] > 0, run = F.filRun === i;
    filRopeStep(F, i, on ? [O.x, O.y - 158 * s, O.y, FIL_CEDE, 34 * s] : null, run ? [F.x, F.y - 60, 0, FIL_WEIGHT, 40] : null);
  }
}

// ---------- o gerente ----------
// não é um projétil: fica fora do palco, sem caixa ativa, e só dá o lugar certo no quadro (depois dos dois lutadores)
function filMestreStep(M) {
  const [A, B] = M.fighters, a = A.char === 'filo' && !!A.filW, b = B.char === 'filo' && !!B.filW;
  if (a) filLeashStep(M, A, B);
  if (b) filLeashStep(M, B, A);
  if (a) filWorldStep(M, A, B);
  if (b) filWorldStep(M, B, A);
  if (a) filThreadContacts(M, A, B);
  if (b) filThreadContacts(M, B, A);
  if (a) filNetStep(M, A, B);
  if (b) filNetStep(M, B, A);
}
PROJ.filMestre = {
  life: 1e9, hits: 1, solid: true, noClash: true, noReflect: true, hit: { dmg: 1, stun: 1, kb: [0, 0] },
  init(M, P) { P.x = 1e6; P.y = -9000; P.t = 1000; },
  active() { return false; }, box: () => [1e6, -9000, 1, 1],
  step(M, P) { P.x = 1e6; P.y = -9000; P.t = 1000; filMestreStep(M); },
};
// só uma etiqueta: o acerto da Rede chega ao rival como projétil (o aparo dele não desequilibra a Filó de longe)
PROJ.filRede = { life: 2, hits: 1, noClash: true, noReflect: true, hit: { dmg: 74, stun: 34, kb: [60, -640] }, init() {}, active() { return false; } };
// o bilro lançado do Alfinete: golpe na ponta; rebatido, leva o fio embora
PROJ.filBilro = {
  life: FIL_FLYN + 1, hits: 1, w: 46, h: 40,
  hit: { dmg: 44, stun: 20, bstun: 14, kb: [190, 0], stop: 6, h: 'mid', fx: 'filPin', sfx: 'filPin' },
  init(M, P, F) {
    filMakeThread(M, F, 0); // o bilro lançado É a ponta do fio: os dois nascem no mesmo quadro
    P.x = F.x + F.face * FIL_HAND_X; P.y = F.y - FIL_HAND_Y;
    P.vx = F.face * (FIL_REACH - FIL_HAND_X) / (FIL_FLYN * DT); P.vy = (FIL_HAND_Y - FIL_LOW) / (FIL_FLYN * DT);
    P.filOwner = F.slot; P.filSer = F.filSer;
  },
  step(M, P) {
    P.x += P.vx * DT; P.y += P.vy * DT;
    if (P.owner === P.filOwner) return;
    const F = M.fighters[P.filOwner];
    for (let i = 0; i < FIL_MAX; i++) if (filLive(F, i) && F.filW[filAt(i, FIL_SER)] === P.filSer) filSnap(M, F, i, 'cut');
  },
};
function filEnsureMestre(M, F, O) {
  for (const P of M.projectiles) if (P.type === 'filMestre' && !P.dead) return;
  const P = spawnProjectile(M, F, O, 'filMestre', {});
  P.owner = 1 - F.slot;
  M.projectiles.splice(M.projectiles.indexOf(P), 1);
  M.projectiles.unshift(P);
}

// ---------- passo por quadro ----------
// o fio em que ela pode correr agora: a até 90 u e com 60 u ou mais até o alfinete da frente
function filPick(F) {
  if (!F.filW || F.y < pisoY(F) - 2) return -1;
  let best = -1, bd = FIL_PICK;
  for (let i = 0; i < FIL_MAX; i++) {
    if (!filLive(F, i) || F.filW[filAt(i, FIL_FLY)] > 0) continue;
    const q = filPins(F, i), far = Math.max((q[0] - F.x) * F.face, (q[2] - F.x) * F.face);
    if (far < FIL_RUN_MIN) continue;
    for (let k = 0; k < FIL_N; k++) {
      const dx = filNodeX(F, i, k) - F.x, dy = filNodeY(F, i, k) - F.y, d = MG_SQRT(dx * dx + dy * dy);
      if (d < bd - 1e-9) { bd = d; best = i; }
    }
  }
  return best;
}
function filOnTick(M, F, O) {
  filInit(M, F);
  filEnsureMestre(M, F, O);
  if (F.filTense > 0) F.filTense--;
  if (F.y >= pisoY(F)) F.filHung = 0;
  const mv = F.st === 'attack' ? moveOf(F) : null;
  if (F.filRun >= 0 && !(mv && mv.filRunner)) filSnap(M, F, F.filRun, 'run');
  if (filLive(F, FIL_HANG) && !(mv && mv.id === 'JS')) filSnap(M, F, FIL_HANG, 'end');
}
function filOnStart(M, F, O, id) {
  filInit(M, F);
  if (id !== 'SF') return;
  F.filIntent = filPick(F); F.filHot = F.filTense > 0 ? 1 : 0;
}
function filAfterState(M, F) {
  if (F.st !== 'attack' || !F.mv || F.filSwapAt === F.mvAt) return;
  F.filSwapAt = F.mvAt;
  if (F.mv !== 'SF') return;
  let i = F.filIntent;
  if (i >= 0 && !filLive(F, i)) i = -1;
  const id = i >= 0 ? (F.filHot ? 'SF~RT' : 'SF~R') : F.filHot ? 'SF~T' : 'SF';
  if (id !== 'SF') { F.mv = id; playAnim(F, moveOf(F).animId); }
  if (i >= 0) { F.filRun = i; F.filRunDir = F.face; F.filCnt.run++; emit(M, 'filRun', F, { i, dir: F.face, hot: F.filHot }); }
  F.filTense = 0;
}
const filCanStart = (M, F, id) => id !== 'JS' || !F.filHung;
function filOnContact(M, A, D, r, h, p, P) {
  if (!A.filCnt || P || r !== 'hit') return;
  if (h.filLeash && D.hp > 0) filLeashOn(M, A, D);
  // (a marca vem do acerto, não de A.mv: numa troca de golpes o segundo já perdeu o golpe quando o acerto dele conta)
  if (h.filRunner) { A.filCnt.runHit++; if (A.filHot) { A.filCnt.sig++; emit(M, 'filSig', A, { target: D.slot, px: p[0], py: p[1] }); } }
}
Object.assign(FIL_DEF, {
  onTick: filOnTick, onStart: filOnStart, afterState: filAfterState, canStart: filCanStart, onContact: filOnContact,
  cameraPoints(F) {
    if (F.filRun < 0 || !filLive(F, F.filRun)) return null;
    const q = filPins(F, F.filRun);
    return [[q[2], q[3]]];
  },
});

// ---------- ajudas dos roteiros ----------
const FIL_HELD = new Set(['hitstun', 'juggle']);
const filCanHold = (F, O) => (F.hitMask & 1) && FIL_HELD.has(O.st) && O.hp > 0 && F.connected && F.confirmed;
const filFloat = O => (O.slot === 1 ? -statsOf(O).gravity * O.grav * (O.st === 'juggle' ? 0.92 + O.juggle * 0.045 : 1) * DT : 0);
// corre até ficar a `gap` do rival (posição do fim do quadro anterior)
function filChase(F, O, gap, maxV) { F.vx = F.face * clamp(((filFoe(O).x - F.x) * F.face - gap) * 14, -maxV * 0.3, maxV); }
// segura o rival numa posição relativa a ela (dx à frente, y do mundo ou null para deixar a altura dele)
function filHold(F, O, dx, y, k) {
  if (!filCanHold(F, O)) return false;
  const Q = filFoe(O), lim = filLim();
  O.x = Q.x + (clamp(F.x + F.face * dx, -lim, lim) - Q.x) * k; O.vx = 0; O.noPush = 1;
  O.stunT = Math.max(O.stunT, O.sf + 8);
  if (y !== null && O.st === 'juggle') { O.y = Math.min(pisoY(O) - 3, Q.y + (y - Q.y) * k); O.vy = filFloat(O); }
  return true;
}
const filFree = O => { O.noPush = 0; };
// leva o corpo dela a (x, y) no fim do quadro (a gravidade que o integrate soma já sai descontada)
function filGo(F, x, y) {
  F.vx = (x - F.x) / DT;
  F.vy = (Math.min(0, y) - F.y) / DT - (y < 0 || F.y < 0 ? statsOf(F).gravity * F.grav * DT : 0);
}
// passa por cima do rival num arco, de f0 a f1, e termina a `gap` do outro lado, já virada; na parede fica do lado de cá
function filVault(M, F, O, f, f0, f1, gap, peak) {
  if (f < f0 || f > f1) return;
  const lim = filLim();
  if (f === f0 || F.filVf !== f - 1) {
    const Q = filFoe(O), side = filSide(Q.x - F.x, F.face);
    let tx = Q.x + side * gap;
    if (Math.abs(tx) > lim) tx = Q.x - side * gap;
    F.filVx0 = F.x; F.filVtx = clamp(tx, -lim, lim);
  }
  F.filVf = f;
  const u = (f - f0 + 1) / (f1 - f0 + 1);
  filGo(F, F.filVx0 + (F.filVtx - F.filVx0) * u, -peak * 4 * u * (1 - u));
  if (f === f1) F.face = filSide(filFoe(O).x - F.x, -F.face);
}

// ---------- juntas e base ----------
// `pat`: o que as patas fazem no golpe (só a vista lê): [pata, sai no quadro, chega, solta, x, y] no referencial do corpo.
// Patas: 0 frente, 1 meio, 2 trás (lado de cá) · 3 frente, 4 meio, 5 trás (lado de lá). As que não aparecem sustentam.
const FIL_LEG_F = ['hip', 'kF', 'fF'], FIL_LEG_B = ['hip', 'kB', 'fB'], FIL_CLOGS = [FIL_LEG_F, FIL_LEG_B], FIL_ARM_F = ['sh', 'eF', 'hF'];

Object.assign(FIL_DEF.poses, filPoses({
  // ponto: a pata da frente fura; ela só aponta com o bilro
  filJabW: { hip: [-8, -95], ln: 2, hd: 4, hF: [14, -6], hB: [22, 18], fF: [4, -12], fB: [-12, -18], aux: 2 },
  filJab: { hip: [8, -92], ln: 16, hd: -4, hF: [50, -2], hB: [18, 22], fF: [2, -14], fB: [-14, -22], aux: 2 },
  filJab2W: { hip: [-4, -96], ln: 8, hd: 2, hF: [26, 16], hB: [2, -18], fF: [6, -10], fB: [-8, -16], aux: 2 },
  filJab2: { hip: [10, -94], ln: 18, hd: -6, hF: [16, 22], hB: [52, -14], fF: [-2, -16], fB: [-16, -24], aux: 2 },
  filStabW: { hip: [-18, -92], ln: -12, hd: 10, hF: [-6, -34], hB: [-14, -26], fF: [16, -18], fB: [2, -26], aux: 2 },
  filStab: { hip: [16, -86], ln: 28, hd: -14, hF: [58, 12], hB: [50, 22], fF: [-18, -22], fB: [-32, -28], aux: 2 },
  filLungeW: { hip: [-20, -80], ln: 18, hd: 0, hF: [4, 20], hB: [-10, 24], fF: [-6, -10], fB: [-24, -14], aux: 1 },
  filLunge: { hip: [28, -84], ln: 44, hd: -26, hF: [62, 4], hB: [-22, 30], fF: [-30, -34], fB: [-46, -40], aux: 1 },
  filLiftW: { hip: [-4, -66], ln: 28, hd: -8, hF: [22, 34], hB: [10, 38], fF: [10, -4], fB: [-12, -4], aux: 2 },
  filLift: { hip: [6, -108], ln: -10, hd: -22, hF: [28, -54], hB: [8, -60], fF: [6, -24], fB: [-14, -30], aux: 2 },
  filClogW: { hip: [-12, -92], ln: 4, hd: 4, hF: [22, 10], hB: [-12, 20], fF: [-34, -26], fB: [-44, -36], aux: 1 },
  filClog: { hip: [16, -96], ln: -26, hd: 14, hF: [12, 22], hB: [-30, 20], fF: [90, -58], fB: [78, -44], aux: 1 },
  filSweepW: { hip: [-10, -74], ln: 20, hd: -4, hF: [30, 18], hB: [-16, 20], fF: [4, -10], fB: [-16, -10], aux: 1 },
  filSweep: { hip: [4, -66], ln: 34, hd: -12, hF: [40, 26], hB: [-30, 12], fF: [-14, -8], fB: [-32, -14], aux: 1 },
  // no ar
  filAirJab: { hip: [0, -94], ln: 24, hd: -8, hF: [54, 16], hB: [-14, 26], fF: [-6, -34], fB: [-20, -42], aux: 1 },
  filAirClogW: { hip: [0, -96], ln: 14, hd: -2, hF: [26, 12], hB: [-20, 14], fF: [-16, -40], fB: [-28, -46], aux: 1 },
  filAirClog: { hip: [0, -94], ln: -22, hd: 12, hF: [14, 20], hB: [-34, 6], fF: [72, -52], fB: [60, -36], aux: 1 },
  filAirCutW: { hip: [0, -96], ln: -18, hd: 10, hF: [4, -52], hB: [-14, -48], fF: [16, -34], fB: [0, -40], aux: 2 },
  filAirCut: { hip: [0, -92], ln: 38, hd: -14, hF: [48, 34], hB: [38, 42], fF: [-24, -38], fB: [-38, -44], aux: 2 },
  filAirLow: { hip: [0, -96], ln: 46, hd: -10, hF: [30, 52], hB: [-20, 26], fF: [-26, -52], fB: [-38, -58], aux: 1 },
  filAirStomp: { hip: [0, -98], ln: -4, hd: 14, hF: [30, -28], hB: [-32, -26], fF: [10, -12], fB: [-4, -14], aux: 1 },
}));

MOVES.filo = {
  L1: {
    name: 'Ponto Miúdo', s: 5, a: 3, r: 9,
    anim: [[0, 'ready'], [2, 'filJabW', 'o'], [5, 'filJab', 'snap'], [8, 'filJab'], [17, 'ready', 'sine']],
    vel: [[0, 0], [2, 70], [6, 0]], pat: [[0, 1, 5, 9, 122, -112]],
    hits: [{ f: 5, n: 3, box: [12, -146, 116, 70], dmg: 33, stun: 17, bstun: 11, kb: [190, 0], stop: 5, h: 'mid', fx: 'filPrick', sfx: 'filTap' }],
    ev: [[5, 'filPokeFx', { x: 122, y: -112 }]], cancel: ['S', 'X'], cw: [5, 14],
  },
  L2: {
    name: 'Contraponto', s: 5, a: 3, r: 11,
    anim: [[0, 'filJab'], [2, 'filJab2W', 'o'], [5, 'filJab2', 'snap'], [8, 'filJab2'], [19, 'ready', 'sine']],
    vel: [[0, 0], [2, 90], [6, 0]], pat: [[3, 1, 5, 9, 126, -134]],
    hits: [{ f: 5, n: 3, box: [12, -164, 122, 78], dmg: 34, stun: 20, bstun: 12, kb: [220, 0], stop: 5, h: 'mid', fx: 'filPrick', sfx: 'filTap' }],
    ev: [[5, 'filPokeFx', { x: 126, y: -134 }]], cancel: ['S', 'X'], cw: [5, 15],
  },
  H: {
    name: 'Agulhada Dupla', s: 10, a: 4, r: 18,
    anim: [[0, 'ready'], [6, 'filStabW', 'o'], [10, { p: 'filStab', gh: 0.5 }, 'snap'], [14, 'filStab'], [32, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [6, -30], [9, 180], [12, 0]], pat: [[0, 2, 10, 17, 172, -104], [3, 3, 10, 16, 166, -128]],
    hits: [{ f: 10, n: 4, box: [10, -160, 166, 92], dmg: 78, stun: 26, bstun: 17, kb: [470, 0], stop: 9, h: 'mid', fx: 'filStab', sfx: 'filStab', big: 1, chip: 5 }],
    ev: [[10, 'filPokeFx', { x: 170, y: -116, big: 1 }]], cancel: ['S', 'X'], cw: [10, 26],
  },
  HF: {
    name: 'Bilro de Arremesso', s: 11, a: 5, r: 18,
    anim: [[0, 'ready'], [7, 'filLungeW', 'o'], [11, { p: 'filLunge', gh: 0.8 }, 'snap'], [16, 'filLunge'], [34, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [6, 0], [7, 820], [12, 640], [16, 0]], pat: [[0, 5, 11, 18, 152, -76], [3, 6, 11, 18, 146, -112]],
    hits: [{ f: 11, n: 5, box: [6, -150, 152, 116], dmg: 74, stun: 26, bstun: 16, kb: [600, 0], stop: 9, h: 'mid', fx: 'filStab', sfx: 'filStab', big: 1, chip: 5 }],
    ev: [[7, 'filDustFx'], [11, 'filPokeFx', { x: 150, y: -96, big: 1 }]], cancel: ['S', 'X'], cw: [11, 27],
  },
  HU: {
    name: 'Alinhavo para Cima', s: 7, a: 5, r: 20,
    anim: [[0, 'ready'], [4, 'filLiftW', 'o'], [7, { p: 'filLift', gh: 0.5 }, 'snap'], [13, 'filLift'], [32, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [3, 260], [8, 0]], pat: [[0, 1, 7, 14, 92, -208], [3, 2, 7, 13, 58, -226]],
    hits: [{ f: 7, n: 5, box: [2, -236, 112, 170], dmg: 62, stun: 34, bstun: 14, kb: [70, -1030], akb: [60, -980], stop: 8, h: 'mid', fx: 'filStab', sfx: 'filStab', big: 1 }],
    ev: [[7, 'filRiseFx']], jc: true, cancel: ['S', 'X'], cw: [7, 22],
  },
  K: {
    name: 'Par de Tamancos', s: 7, a: 4, r: 13,
    anim: [[0, 'ready'], [4, 'filClogW', 'o'], [7, { p: 'filClog', gh: 0.3 }, 'snap'], [11, 'filClog'], [24, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [3, 240], [8, 60], [10, 0]],
    hits: [{ f: 7, n: 4, seg: FIL_CLOGS, pad: 22, dmg: 50, stun: 19, bstun: 13, kb: [370, 0], stop: 6, h: 'mid', fx: 'filClog', sfx: 'filClog' }],
    ev: [[7, 'filClogFx']], cancel: ['S', 'X'], cw: [7, 18],
  },
  KD: {
    name: 'Rasteira de Bainha', s: 8, a: 4, r: 16,
    anim: [[0, 'ready'], [4, 'filSweepW', 'o'], [8, { p: 'filSweep', gh: 0.3 }, 'snap'], [12, 'filSweep'], [28, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [4, 300], [8, 0]], pat: [[0, 2, 8, 14, 150, -12], [3, 3, 9, 14, 128, -10]],
    hits: [{ f: 8, n: 4, box: [6, -46, 152, 46], dmg: 47, stun: 20, bstun: 12, kb: [190, 0], kd: true, stop: 6, h: 'low', fx: 'filClog', sfx: 'filSweep' }],
    ev: [[8, 'filSweepFx', { x: 150 }]], cancel: ['S', 'X'], cw: [8, 20],
  },
  // ---- aéreos: as patas recolhidas dão o golpe; as outras seguem encolhidas ----
  JL: {
    name: 'Dedal', s: 4, a: 4, r: 10, air: true, landLag: 5,
    anim: [[0, 'filFall'], [2, 'filApex', 'o'], [4, 'filAirJab', 'snap'], [8, 'filAirJab'], [18, 'filFall', 'sine']],
    pat: [[0, 0, 4, 9, 116, -74]],
    hits: [{ f: 4, n: 4, box: [6, -132, 116, 82], dmg: 34, stun: 18, kb: [220, -160], akb: [200, -330], stop: 5, h: 'high', fx: 'filPrick', sfx: 'filTap' }],
    ev: [[4, 'filPokeFx', { x: 114, y: -76 }]], cancel: ['S', 'X'], cw: [4, 12],
  },
  JK: {
    name: 'Tamancada', s: 5, a: 5, r: 12, air: true, landLag: 6,
    anim: [[0, 'filFall'], [3, 'filAirClogW', 'o'], [5, { p: 'filAirClog', gh: 0.4 }, 'snap'], [10, 'filAirClog'], [22, { p: 'filFall', gh: 0 }, 'sine']],
    hits: [{ f: 5, n: 5, seg: FIL_CLOGS, pad: 24, dmg: 46, stun: 20, kb: [320, -120], akb: [300, -320], stop: 6, h: 'high', fx: 'filClog', sfx: 'filClog' }],
    ev: [[5, 'filClogFx']], cancel: ['S', 'X'], cw: [5, 14],
  },
  JH: {
    name: 'Tesoura de Patas', s: 7, a: 4, r: 14, air: true, landLag: 8,
    anim: [[0, 'filFall'], [4, 'filAirCutW', 'o'], [7, { p: 'filAirCut', gh: 0.6 }, 'snap'], [11, 'filAirCut'], [25, { p: 'filFall', gh: 0 }, 'sine']],
    pat: [[0, 1, 7, 12, 134, -46], [3, 1, 7, 12, 120, -128]],
    hits: [{ f: 7, n: 4, box: [4, -156, 136, 132], dmg: 62, stun: 22, kb: [300, -160], akb: [260, -300], stop: 8, h: 'high', fx: 'filStab', sfx: 'filStab', big: 1 }],
    ev: [[7, 'filPokeFx', { x: 126, y: -88, big: 1 }]], cancel: ['S', 'X'], cw: [7, 16],
  },
  JLD: {
    name: 'Ponto Baixo', s: 6, a: 14, r: 4, air: true, landLag: 8,
    anim: [[0, 'filFall'], [4, 'filApex', 'o'], [6, { p: 'filAirLow', gh: 0.5 }, 'snap'], [20, 'filAirLow'], [24, { p: 'filAirLow', gh: 0 }]],
    impulse: [[6, 880, 150]], pat: [[0, 0, 6, 22, 66, 26], [3, 0, 6, 22, 40, 34]],
    hits: [{ f: 6, n: 14, box: [-4, -80, 88, 114], dmg: 44, stun: 18, kb: [200, 0], akb: [160, 300], stop: 5, h: 'high', fx: 'filPrick', sfx: 'filTap' }],
    ev: [[6, 'filDiveFx']],
  },
  JHD: {
    name: 'Bate-Bilro', s: 8, a: 6, r: 14, air: true, landLag: 9,
    anim: [[0, 'filFall'], [5, { p: 'filAirCutW', ln: -24 }, 'o'], [8, { p: 'filAirCut', gh: 0.8, ln: 46 }, 'snap'], [14, 'filAirCut'], [28, { p: 'filFall', gh: 0 }, 'sine']],
    impulse: [[8, 620, 120]], pat: [[0, 1, 8, 15, 92, 4], [3, 1, 8, 15, 76, 14], [1, 2, 8, 15, 50, 20]],
    hits: [{ f: 8, n: 6, box: [-4, -130, 118, 154], dmg: 66, stun: 22, kb: [240, -200], akb: [200, 820], gb: true, stop: 8, h: 'high', fx: 'filStab', sfx: 'filStab', big: 1 }],
    ev: [[8, 'filDiveFx', { big: 1 }]],
  },
  JKD: {
    name: 'Pisa-Renda', s: 6, a: 6, r: 14, air: true, landLag: 6, hitBounce: [200, 760],
    anim: [[0, 'filFall'], [3, 'filAirClogW', 'o'], [6, { p: 'filAirStomp', gh: 0.5 }, 'snap'], [12, 'filAirStomp'], [26, { p: 'filFall', gh: 0 }, 'sine']],
    impulse: [[6, 540, 60]],
    hits: [{ f: 6, n: 6, seg: FIL_CLOGS, pad: 24, dmg: 48, stun: 20, kb: [160, -120], akb: [140, 380], stop: 6, h: 'high', fx: 'filClog', sfx: 'filClog' }],
    ev: [[6, 'filClogFx']],
  },
};
