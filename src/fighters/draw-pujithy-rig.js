// Pujithy, o Eremita: aparelho físico (só apresentação; a simulação decide o centro da luz e nunca lê nada daqui).
//  - GANCHO E CORRENTE: o cajado de cedro termina num gancho natural (a curva da raiz) acima do capuz; dele pende uma
//    corrente de latão (PhysRope de 7 nós e 40 u) e, na ponta, a lanterna. A corrente leva parte do passo do gancho
//    (não arrasta no ar parado) e cada elo fica a no máximo 1,1 × o natural do anterior: nunca estica.
//  - A LANTERNA: na mão balança na ponta da corrente, com o próprio atraso de giro. Quando a simulação a pousa (quadro 14
//    do ↓ especial), ela desce do gancho em arco até o ponto da simulação e fica de pé ali (o desenho no chão é sempre no
//    centro que a simulação decidiu); a corrente vai junto e AFROUXA no chão, e o cajado sai livre. Recolhida (ou de
//    volta pela expiração, ou no reinício do round), sobe de novo para o gancho: as duas pontas da corrente andam pelo
//    mesmo parâmetro (a distância entre elas nunca passa do comprimento da corrente). Durante a cinemática da Sexta Luz
//    a lanterna do chão fica onde está (a cena desenha a projeção).
//  - A BARBA: cinco mechas (PhysRope de 5 nós) presas na linha do queixo, com uma mola de forma que as faz pender do
//    rosto e não atravessar o peito; nunca esticam (1,1 × por elo).
//  - A BAINHA PESADA: duas abas do manto (frente e trás), 4 colunas × 4 segmentos presos na corda da cintura; cada
//    segmento é um ângulo em volta do "para baixo" do corpo (o comprimento nunca muda: o pano não estica), com a
//    gravidade efetiva, a amarração, a dobra entre fileiras, a vizinha e a coxa que empurra a aba para fora no chute.
//  - OS CORDÕES DO CINTO e as MANGAS (a mola de balanço da boca larga da manga) e a PONTA DO CAPUZ (mola de ângulo).
//  - A FAIXA DA LUZ: as duas extremidades em x (fixa: centro ± 185; na mão: o Pujithy ± 90) e se os dois estão dentro
//    (a estrela abre as seis pontas), lidas do estado da partida quando há partida.
'use strict';

const PJT_V_INK = '#0f161a';
const PJT_V_CHAIN_N = 7, PJT_V_CHAIN_LEN = 40, PJT_V_SLACK = 1.1, PJT_V_CHAIN_RIGID = 0.5;
const PJT_V_FLY_DOWN = 9, PJT_V_FLY_SET = 6, PJT_V_FLY_UP = 11, PJT_V_FLY_BACK = 8, PJT_V_FLY_ARC = 46, PJT_V_LIE = 24;
const PJT_V_LAN_H = 26;            // da argola de cima até a base, em u do rig
const PJT_V_JUMP = 160;            // um salto de âncora maior que isso é teleporte (troca de round, cinemática): re-assenta
// as mechas da barba: onde nascem na linha do queixo (a ao longo do "para cima" da cabeça, b para a frente, em raios da
// cabeça), o comprimento e a largura na raiz
const PJT_V_BEARD = [
  { a: -0.46, b: 1.02, len: 40, w: 9.5 }, { a: -0.58, b: 0.86, len: 46, w: 11 }, { a: -0.64, b: 0.66, len: 44, w: 10.5 },
  { a: -0.6, b: 0.46, len: 36, w: 9 }, { a: -0.5, b: 0.28, len: 26, w: 7.5 },
];
const PJT_V_BEARD_N = 5, PJT_V_BEARD_RIGID = 0.72;
const PJT_V_BELT = [{ len: 26, w: 3.2 }, { len: 20, w: 2.8 }];
const PJT_V_BELT_N = 5;

// referencial do tronco: u (do quadril ao pescoço), n (para a frente do rosto)
function pjtVFrame(S) {
  const f = Math.sign(S.face) || 1, fa = Math.max(0.35, Math.abs(S.face));
  let ux = S.neck[0] - S.hip[0], uy = S.neck[1] - S.hip[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  return { f, fa, ux, uy, nx: -uy * f, ny: ux * f, T: d };
}
const pjtVMix = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
const pjtVBack = S => { const t = ((S.P[PX.turn] % 2) + 2) % 2; return t > 0.5 && t < 1.5; };
const pjtVFin = p => !!p && Number.isFinite(p[0]) && Number.isFinite(p[1]);

// o recorte da base da lanterna por slot (o espelho distingue as duas): slot 0 sextavado, slot 1 dentado. Pontos em u
// do rig a partir do centro do aro de baixo, y para baixo
const PJT_V_BASES = [
  [[-9, 0], [9, 0], [9, 1.6], [6.6, 4.8], [-6.6, 4.8], [-9, 1.6]],
  [[-9, 0], [9, 0], [9, 2.2], [7.4, 2.2], [7.4, 4.8], [4.4, 4.8], [4.4, 2.2], [1.5, 2.2], [1.5, 4.8], [-1.5, 4.8], [-1.5, 2.2],
    [-4.4, 2.2], [-4.4, 4.8], [-7.4, 4.8], [-7.4, 2.2], [-9, 2.2]],
];
function pjtVLanternBase(slot) { return PJT_V_BASES[slot ? 1 : 0].map(p => p.slice()); }
// comprimento do caminho de uma corda (a corrente, uma mecha): o teste do que não estica
function pjtVChainSpan(R) {
  const P = R.pts;
  let L = 0;
  for (let i = 1; i < P.length; i++) L += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]);
  return L;
}

// ---------- o gancho do cajado ----------
// a curva da raiz no alto do cajado: sobe um pouco, vira para a frente do rosto e desce; a corrente pende da ponta
const PJT_V_CROOK = [[0, 0], [7, 2], [11.5, 9], [9.5, 16], [3.5, 19.5], [-2.5, 17.5]];
// sem cajado (desarmado): o gancho fica na mão da frente, apontando para cima
function pjtVStaffPts(S) {
  if (S.staffPts && S.staffPts.length > 1) return S.staffPts;
  if (pjtVFin(S.butt) && pjtVFin(S.tip)) return [S.butt, S.tip];
  return [[S.hF[0], S.hF[1] + 10], [S.hF[0], S.hF[1] - 6]];
}
function pjtVHook(S, s) {
  const pts = pjtVStaffPts(S), n = pts.length, tip = pts[n - 1], prev = pts[n - 2];
  let ux = tip[0] - prev[0], uy = tip[1] - prev[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  const f = Math.sign(S.face) || 1, nx = -uy * f, ny = ux * f;
  const crook = PJT_V_CROOK.map(([a, b]) => [tip[0] + ux * a * s + nx * b * s, tip[1] + uy * a * s + ny * b * s]);
  return { crook, end: crook[crook.length - 1], ux, uy, nx, ny };
}

// ---------- cordas: levar junto, limite duro e conferência ----------
// O Verlet amortece no referencial do mundo: correndo, vira arrasto. Uma parte `rigid` do passo da âncora leva os nós
// junto (posição e anterior, sem injetar velocidade); o resto ganha de volta o que o amortecimento comeu.
function pjtVCarry(R, anchor, prev, live, rigid, pinned) {
  if (!live || !prev || !R.ready) return;
  const dx = anchor[0] - prev[0], dy = anchor[1] - prev[1];
  if (!Number.isFinite(dx) || !Number.isFinite(dy) || Math.hypot(dx, dy) > PJT_V_JUMP) return;
  const k = (1 - rigid) * (1 - R.damp);
  for (let i = 1; i < (pinned ? R.n - 1 : R.n); i++) {
    const p = R.pts[i], o = R.old[i];
    p[0] += dx * (rigid + k); p[1] += dy * (rigid + k); o[0] += dx * rigid; o[1] += dy * rigid;
  }
}
// cada nó a no máximo seg × 1,1 do anterior; com a outra ponta presa, a segunda metade mede a partir dela. O nó
// corrigido leva o `old` junto (não vira chicote)
function pjtVClamp(R, b) {
  const P = R.pts, O = R.old, n = R.n, max = R.seg * PJT_V_SLACK;
  const fix = (i, j) => {
    const dx = P[i][0] - P[j][0], dy = P[i][1] - P[j][1], d = Math.hypot(dx, dy);
    if (!(d > max)) return;
    const k = max / d, sx = P[j][0] + dx * k - P[i][0], sy = P[j][1] + dy * k - P[i][1];
    P[i][0] += sx; P[i][1] += sy; O[i][0] += sx; O[i][1] += sy;
  };
  if (!b) { for (let i = 1; i < n; i++) fix(i, i - 1); return; }
  // as duas pontas presas: idas e voltas (FABRIK com limite só de esticar) da ponta solta até a argola e de volta;
  // a distância entre as pontas nunca passa do comprimento, então sempre assenta
  for (let pass = 0; pass < 12; pass++) {
    P[n - 1][0] = b[0]; P[n - 1][1] = b[1];
    for (let i = n - 2; i >= 1; i--) fix(i, i + 1);
    for (let i = 1; i <= n - 2; i++) fix(i, i - 1);
    if (pjtVStretch(R) <= PJT_V_SLACK + 1e-3) return;
  }
}
function pjtVRopeOk(R) {
  for (const p of R.pts) if (!pjtVFin(p)) return false;
  for (const p of R.old) if (!pjtVFin(p)) return false;
  return true;
}
// maior razão entre um elo e o natural
function pjtVStretch(R) {
  let m = 0;
  for (let i = 1; i < R.n; i++) m = Math.max(m, Math.hypot(R.pts[i][0] - R.pts[i - 1][0], R.pts[i][1] - R.pts[i - 1][1]) / R.seg);
  return m;
}
function pjtVReverse(R) { R.pts.reverse(); R.old.reverse(); }
// as duas pontas presas se moveram: cada elo de dentro anda a média ponderada dos dois passos (posição e anterior)
function pjtVCarryBoth(R, a0, a1, b0, b1) {
  const da = [a1[0] - a0[0], a1[1] - a0[1]], db = [b1[0] - b0[0], b1[1] - b0[1]];
  if (!(Math.hypot(da[0], da[1]) < PJT_V_JUMP) || !(Math.hypot(db[0], db[1]) < PJT_V_JUMP)) return;
  for (let i = 1; i < R.n - 1; i++) {
    const u = i / (R.n - 1), dx = lerp(da[0], db[0], u), dy = lerp(da[1], db[1], u);
    R.pts[i][0] += dx; R.pts[i][1] += dy; R.old[i][0] += dx; R.old[i][1] += dy;
  }
}

// ---------- a lanterna e a corrente ----------
// o modo que a simulação diz (o boneco da seleção não tem estado de luta: na mão)
const pjtVFloor = F => !!F && F.pjtMode === PJT_FLOOR && Number.isFinite(F.pjtCx);
// a partida em que este lutador está (o boneco da seleção, ou um lutador de outra partida, não tem)
function pjtVPartida(F) {
  const M = typeof G !== 'undefined' && G && G.M ? G.M : null;
  return M && M.fighters && F && M.fighters[F.slot] === F ? M : null;
}
// a faixa da luz e se os dois estão dentro (só com partida; o boneco da seleção não tem rival)
function pjtVZone(ex, F) {
  const floor = pjtVFloor(F), cx = floor ? F.pjtCx : F.x, r = floor ? PJT_R_FIXED : PJT_R_HAND;
  ex.zoneEdges = [cx - r, cx + r];
  ex.zoneR = r; ex.zoneCx = cx;
  const M = pjtVPartida(F), O = M ? M.fighters[1 - F.slot] : null;
  ex.both = O && O.char !== undefined ? (Math.abs(F.x - cx) <= r && Math.abs(O.x - cx) <= r ? 1 : 0) : 0;
}
// A lanterna tem quatro estados na vista: 'hook' (pendurada no gancho), 'carry' (na mão de trás: no ↓ especial ele a tira
// do gancho no quadro 6 e a desce até o chão), 'fly' (voo curto com as duas pontas da corrente pelo mesmo parâmetro) e
// 'floor' (de pé no centro que a simulação decidiu). Com a corrente no gancho, pts[0] é a ponta do gancho e a última é a
// argola da lanterna; fora dele a ordem se inverte (pts[0] é a argola e a outra ponta fica solta).
const PJT_V_TAKE = 6;              // o quadro do ↓ especial em que a mão de trás pega a alça
const pjtVCarrying = F => !!F && F.st === 'attack' && F.mv === 'SD' && F.mf >= PJT_V_TAKE && F.pjtMode !== PJT_FLOOR;
function pjtVUnhook(ex) { if (ex.chainHook) { pjtVReverse(ex.chain); ex.chainHook = false; } }
function pjtVFly(ex, dir, n) {
  const L = ex.lantern, R = ex.chain;
  ex.flyPrev = null;
  L.from = [L.x, L.y]; L.on = 'fly'; L.dir = dir; L.k = 0; L.n = n;
  if (dir === 'down') { pjtVUnhook(ex); return; }
  L.endFrom = R.pts[R.n - 1].slice();
}
function pjtVCarry0(ex) { const L = ex.lantern; pjtVUnhook(ex); L.from = [L.x, L.y]; L.on = 'carry'; L.k = 0; L.n = 4; }
// onde a lanterna fica de pé no chão (a argola de cima, no centro da simulação) e onde a mão de trás a segura
const pjtVFloorRing = (F, s) => [F.pjtCx, -PJT_V_LAN_H * s];
const pjtVHandRing = (S, s) => [S.hB[0], S.hB[1] + 3 * s];
// as mudanças de estado (o que a simulação diz manda; a vista só escolhe o caminho)
function pjtVLanternState(ex, F) {
  const L = ex.lantern, floor = pjtVFloor(F), carry = !floor && pjtVCarrying(F), up = L.on === 'fly' && L.dir === 'up';
  if (floor) {
    if (L.on === 'hook' || up) pjtVFly(ex, 'down', PJT_V_FLY_DOWN);
    else if (L.on === 'carry') pjtVFly(ex, 'down', PJT_V_FLY_SET);
  } else if (carry) {
    if (L.on === 'hook' || up) pjtVCarry0(ex);
  } else if (L.on === 'floor' || L.on === 'carry' || (L.on === 'fly' && L.dir === 'down')) pjtVFly(ex, 'up', L.on === 'floor' ? PJT_V_FLY_UP : PJT_V_FLY_BACK);
}
// a corrente no chão: o que encosta no piso perde o deslize (atrito) e, logo depois do pouso, o resto cai para o lado de
// onde a lanterna veio (a corrente se deita ao lado dela, não atravessa o latão)
function pjtVFloorChain(ex, R, live) {
  if (!live) return;
  const lie = ex.lieT > 0 ? ex.lieT / PJT_V_LIE : 0;
  if (ex.lieT > 0) ex.lieT--;
  for (let i = 1; i < R.n; i++) {
    const p = R.pts[i], o = R.old[i];
    if (p[1] > R.floor - 1.5) o[0] = lerp(o[0], p[0], 0.75);
    else if (lie > 0) p[0] += ex.lieDir * 0.9 * lie * (i / R.n);
  }
}
function pjtVStepLantern(ex, F, S, s, live) {
  const L = ex.lantern, R = ex.chain, hook = ex.hook.end;
  // reinício do round (ou primeiro quadro, ou a rede de segurança): direto para o lugar, sem voo atravessando a arena
  const round = F.pjtRound !== undefined ? F.pjtRound : -1;
  if (round !== ex.round || !R.ready) {
    ex.round = round; R.ready = false;
    if (pjtVFloor(F)) { pjtVUnhook(ex); L.on = 'floor'; } else { if (!ex.chainHook) { pjtVReverse(R); ex.chainHook = true; } L.on = 'hook'; }
  }
  const was = L.on;
  pjtVLanternState(ex, F);
  if (L.on === 'fly' && L.dir === 'down' && was !== 'fly') ex.lieDir = Math.sign(L.from[0] - F.pjtCx) || -(Math.sign(S.face) || 1);
  // a cinemática da Sexta Luz congela o tempo da lanterna: o voo espera
  const run = live && !ex.cine;
  if ((L.on === 'fly' || L.on === 'carry') && run) L.k = Math.min(1, L.k + 1 / L.n);
  const u = L.on === 'fly' ? (L.dir === 'down' ? Ease.io(L.k) : Ease.o(L.k)) : Ease.o(L.k);
  if (L.on === 'carry') {
    const to = pjtVHandRing(S, s), p = [lerp(L.from[0], to[0], u), lerp(L.from[1], to[1], u)];
    R.step(p, null, run); pjtVClamp(R, null);
    L.x = p[0]; L.y = p[1];
  } else if (L.on === 'fly' && L.dir === 'down') {
    const to = pjtVFloorRing(F, s), d = Math.hypot(to[0] - L.from[0], to[1] - L.from[1]);
    const arc = Math.sin(Math.PI * u) * Math.min(PJT_V_FLY_ARC * s, d * 0.35), p = [lerp(L.from[0], to[0], u), lerp(L.from[1], to[1], u) - arc];
    R.step(p, null, run); pjtVClamp(R, null);
    L.x = p[0]; L.y = p[1];
    if (L.k >= 1) { L.on = 'floor'; ex.lieT = PJT_V_LIE; }
  } else if (L.on === 'fly') {
    // sobe: a lanterna vai para onde penderia do gancho e a ponta solta da corrente vai para o gancho, as duas pelo
    // mesmo u (a distância entre elas nunca passa do comprimento da corrente)
    const hang = [hook[0], hook[1] + PJT_V_CHAIN_LEN * 0.95], d = Math.hypot(hang[0] - L.from[0], hang[1] - L.from[1]);
    const up = -Math.sin(Math.PI * u) * Math.min(PJT_V_FLY_ARC * s, d * 0.35);
    const a = [lerp(L.from[0], hang[0], u), lerp(L.from[1], hang[1], u) + up], b = [lerp(L.endFrom[0], hook[0], u), lerp(L.endFrom[1], hook[1], u) + up];
    // as pontas andam junto com o corpo (apanhando, voando): os elos de dentro vão junto, sem ficar para trás
    if (run && ex.flyPrev) pjtVCarryBoth(R, ex.flyPrev[0], a, ex.flyPrev[1], b);
    ex.flyPrev = [a.slice(), b.slice()];
    R.step(a, b, run); pjtVClamp(R, b);
    L.x = a[0]; L.y = a[1];
    if (L.k >= 1) { pjtVReverse(R); ex.chainHook = true; L.on = 'hook'; }
  } else if (L.on === 'floor') {
    const ring = pjtVFloorRing(F, s);
    R.step(ring, null, run);
    pjtVFloorChain(ex, R, run);
    pjtVClamp(R, null);
    L.x = ring[0]; L.y = ring[1];
  } else {
    // pendurada no gancho
    pjtVCarry(R, hook, ex.hookPrev, live, PJT_V_CHAIN_RIGID, false);
    R.step(hook, null, live);
    pjtVClamp(R, null);
    const e = R.pts[R.n - 1];
    L.x = e[0]; L.y = e[1];
  }
  // o giro da lanterna: na corrente segue o último elo com atraso (ela pesa); de pé no chão ou na mão, reta
  let want = 0;
  if (L.on === 'hook' || (L.on === 'fly' && L.dir === 'up')) {
    const P = R.pts, i = ex.chainHook ? R.n - 1 : 0, j = ex.chainHook ? R.n - 2 : 1;
    const dx = P[i][0] - P[j][0], dy = P[i][1] - P[j][1];
    want = Math.hypot(dx, dy) > 0.5 ? Math.atan2(dy, dx) - Math.PI / 2 : L.rot;
    if (L.on === 'fly') want = lerp(0, want, u);
  }
  if (!Number.isFinite(want)) want = 0;
  while (want - L.rot > Math.PI) want -= TAU;
  while (want - L.rot < -Math.PI) want += TAU;
  if (live) L.rot += (want - L.rot) * (L.on === 'floor' ? 1 : 0.45);
  ex.hookPrev = hook.slice();
  ex.chainStretch = pjtVStretch(R);
  ex.chainSlack = pjtVSlack(R);
}
// a folga da corrente: o maior entre o quanto as pontas estão mais perto que o comprimento e a barriga da curva (o quanto
// ela se afasta da reta entre as pontas), os dois em fração do comprimento. Pendurada e esticada pelo peso: perto de 0
function pjtVSlack(R) {
  const P = R.pts, a = P[0], b = P[R.n - 1], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy), L = R.seg * (R.n - 1);
  let sag = 0;
  if (d > 1e-6) for (let i = 1; i < R.n - 1; i++) sag = Math.max(sag, Math.abs((P[i][0] - a[0]) * dy - (P[i][1] - a[1]) * dx) / d);
  return clamp(Math.max(1 - d / L, sag / L), 0, 1);
}

// ---------- a barba ----------
function pjtVHeadFrame(S) {
  const c = S.head, f = Math.sign(S.face) || 1;
  let ux = c[0] - S.neck[0], uy = c[1] - S.neck[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  return { c, f, ux, uy, nx: -uy * f, ny: ux * f, hr: S.R.hr * 1.02 };
}
const pjtVAt = (H, a, b) => [H.c[0] + H.ux * a * H.hr + H.nx * b * H.hr, H.c[1] + H.uy * a * H.hr + H.ny * b * H.hr];
function pjtVStepBeard(ex, S, live) {
  const H = pjtVHeadFrame(S), fr = pjtVFrame(S), s = S.R.s;
  // o "para baixo" de uma mecha: metade o queixo, metade a gravidade
  let dx = -H.ux * 0.55, dy = -H.uy * 0.55 + 0.45;
  const dl = Math.hypot(dx, dy) || 1; dx /= dl; dy /= dl;
  ex.beard.forEach((R, i) => {
    const cfg = PJT_V_BEARD[i], a = pjtVAt(H, cfg.a, cfg.b);
    if (!R.ready || !R.prevA || Math.hypot(a[0] - R.prevA[0], a[1] - R.prevA[1]) > PJT_V_JUMP) R.ready = false;
    pjtVCarry(R, a, R.prevA, live, PJT_V_BEARD_RIGID, false);
    R.step(a, null, live);
    const P = R.pts;
    if (live) {
      // a mola de forma: cada nó puxado para onde a mecha penderia em repouso (a barba tem corpo, não é fio)
      for (let k = 1; k < R.n; k++) {
        const tx = a[0] + dx * R.seg * k + H.nx * 1.2 * k * s, ty = a[1] + dy * R.seg * k + H.ny * 1.2 * k * s;
        P[k][0] += (tx - P[k][0]) * 0.1; P[k][1] += (ty - P[k][1]) * 0.1;
      }
      // na frente do peito: a mecha não entra no tronco
      for (let k = 1; k < R.n; k++) {
        const side = (P[k][0] - S.neck[0]) * fr.nx + (P[k][1] - S.neck[1]) * fr.ny, min = (4 + i * 0.5) * s;
        if (side < min) { P[k][0] += fr.nx * (min - side) * 0.5; P[k][1] += fr.ny * (min - side) * 0.5; }
      }
    }
    pjtVClamp(R, null);
    R.prevA = a;
  });
}

// ---------- os cordões do cinto ----------
function pjtVKnot(S, fr) { const s = S.R.s, tw = S.R.tw * 1.2; return [S.hip[0] + fr.ux * 9 * s + fr.nx * tw * 0.72 * fr.fa, S.hip[1] + fr.uy * 9 * s + fr.ny * tw * 0.72 * fr.fa]; }
function pjtVStepBelt(ex, S, live) {
  const fr = pjtVFrame(S), k = pjtVKnot(S, fr);
  ex.knot = k;
  ex.belt.forEach((R, i) => {
    if (!R.prevA || Math.hypot(k[0] - R.prevA[0], k[1] - R.prevA[1]) > PJT_V_JUMP) R.ready = false;
    pjtVCarry(R, k, R.prevA, live, 0.55, false);
    R.step(k, null, live);
    if (live) for (let j = 1; j < R.n; j++) R.pts[j][0] += fr.nx * (0.25 + i * 0.15) + Math.sin(ex.t * 0.09 + i * 1.7 + j) * 0.12;
    pjtVClamp(R, null);
    R.prevA = k;
  });
}

// ---------- molas de ângulo: as mangas e a ponta do capuz ----------
function pjtVSpring(p, want, live, k = 0.16, d = 0.2, lim = 0.7) {
  if (!live) return;
  p.v += (want - p.a) * k - p.v * d;
  p.a = clamp(p.a + p.v * 0.14, -lim, lim);
}
function pjtVStepSprings(ex, F, S, live) {
  const walk = F.st === 'walk' || F.st === 'run' ? Math.sin(ex.t * (F.st === 'run' ? 0.48 : 0.26)) * (F.st === 'run' ? 0.5 : 0.28) : 0;
  pjtVSpring(ex.sleeve[0], walk, live); pjtVSpring(ex.sleeve[1], -walk, live);
  // a ponta do capuz atrasa no giro da cabeça
  const H = pjtVHeadFrame(S), ang = Math.atan2(H.uy, H.ux), dA = ex.headA === null ? 0 : ang - ex.headA;
  ex.headA = ang;
  if (live && Number.isFinite(dA) && Math.abs(dA) < 1) ex.hood.v -= dA * 2.2;
  pjtVSpring(ex.hood, (F.vx || 0) * -0.0004 * (Math.sign(S.face) || 1), live, 0.12, 0.18, 0.5);
}

// ---------- a bainha pesada do manto ----------
// Cada aba tem 4 colunas com 4 segmentos (5 fileiras de nós) presas na corda da cintura. Cada segmento é só um ângulo em
// relação ao "para baixo" do corpo (positivo para fora da aba: a da frente para o rosto, a de trás para as costas):
// o comprimento nunca muda. O ângulo fica num cone de ±38° (a coxa que chuta abre a aba até 80°, nunca para cima). As
// molas: a gravidade efetiva (a gravidade menos a aceleração da cintura: a aba atrasa quando o corpo arranca e balança
// quando ele freia), a amarração no cinto, a dobra entre fileiras e a vizinha (colunas a no máximo 3° uma da outra:
// as fileiras nunca cruzam). No chão a fileira gira junto até a borda do cone e, se nem assim couber, encurta (encaixa).
const PJT_V_HEM_COLS = 4, PJT_V_HEM_ROWS = 5, PJT_V_HEM_SEG = 15.5, PJT_V_HEM_GRAV = 1500;
const PJT_V_HEM_CONE = 38 * DEG, PJT_V_HEM_OPEN = 80 * DEG, PJT_V_HEM_NEIGH = 3 * DEG;
const PJT_V_HEM_REST = 0.07, PJT_V_HEM_TIE = 0.022, PJT_V_HEM_BEND = 0.24, PJT_V_HEM_DAMP = 0.86;
class PJTHemFlap {
  constructor(side) {
    this.side = side; this.n = PJT_V_HEM_COLS * PJT_V_HEM_ROWS;
    this.x = new Float32Array(this.n); this.y = new Float32Array(this.n);
    const m = PJT_V_HEM_COLS * (PJT_V_HEM_ROWS - 1);
    this.rel = new Float32Array(m); this.om = new Float32Array(m); this.push = new Float32Array(PJT_V_HEM_COLS);
    this.ready = false; this.f = 0; this.du = [0, 1]; this.pp = [0, 0]; this.pv = [0, 0]; this.acc = [0, 0];
    this.kx = 0; this.ky = 0; this.fl = 0;
    this.cx = new Float32Array(PJT_V_HEM_COLS); this.cy = new Float32Array(PJT_V_HEM_COLS); this.cf = new Float32Array(PJT_V_HEM_COLS);
  }
  idx(c, r) { return r * PJT_V_HEM_COLS + c; }
  seg(c, r) { return (r - 1) * PJT_V_HEM_COLS + c; }
  at(c, r, out) { const i = this.idx(c, r); out[0] = this.x[i]; out[1] = this.y[i]; return out; }
  // o pino da coluna na corda: de um pouco atrás do eixo até 115% da meia-largura do manto para o lado da aba
  pinOff(S, fr, c) { return lerp(-0.12, 1.15, c / (PJT_V_HEM_COLS - 1)) * S.R.tw * 1.3 * fr.fa; }
  reset() { this.rel.fill(PJT_V_HEM_REST); this.om.fill(0); this.pv[0] = this.pv[1] = this.acc[0] = this.acc[1] = 0; this.ready = true; }
  kick(vx, vy) { if (this.ready) { this.kx += vx; this.ky += vy; } }
  flare(k) { if (this.ready) this.fl += k; }
  step(S, fr, live) {
    const s = S.R.s, ox = fr.nx * this.side, oy = fr.ny * this.side, dx = -fr.ux, dy = -fr.uy;
    const bx = S.hip[0] + fr.ux * 6 * s, by = S.hip[1] + fr.uy * 6 * s;
    if (!this.ready || Math.hypot(bx - this.pp[0], by - this.pp[1]) > PJT_V_JUMP) this.reset();
    else if (live) {
      // inércia: o segmento fica parado no mundo enquanto o corpo gira; na virada a aba espelha junto
      const turn = this.f === fr.f ? Math.atan2(this.du[0] * ox + this.du[1] * oy, this.du[0] * dx + this.du[1] * dy) : 0;
      const vx = bx - this.pp[0], vy = by - this.pp[1];
      this.acc[0] = lerp(this.acc[0], vx - this.pv[0], 0.5); this.acc[1] = lerp(this.acc[1], vy - this.pv[1], 0.5);
      this.pv[0] = vx; this.pv[1] = vy;
      this.dyn(S, fr, turn, ox, oy, dx, dy);
    }
    this.f = fr.f; this.du[0] = dx; this.du[1] = dy; this.pp[0] = bx; this.pp[1] = by;
    this.place(S, fr, bx, by, ox, oy, dx, dy);
  }
  dyn(S, fr, turn, ox, oy, dx, dy) {
    const gx = -this.acc[0] / (DT * DT), gy = PJT_V_HEM_GRAV - this.acc[1] / (DT * DT);
    const gEq = Math.atan2(gx * ox + gy * oy, gx * dx + gy * dy), kG = Math.min(4000, Math.hypot(gx, gy)) / 40 * DT * DT;
    const kick = (this.kx * ox + this.ky * oy) * DT / 90, fl = this.fl;
    this.kx = this.ky = this.fl = 0;
    this.thighPush(S, fr, ox, oy, dx, dy);
    for (let r = 1; r < PJT_V_HEM_ROWS; r++) for (let c = 0; c < PJT_V_HEM_COLS; c++) {
      const i = this.seg(c, r);
      let a = this.rel[i] + turn, w = this.om[i];
      // a bainha pesada: a fileira de baixo pesa mais (atrasa e balança mais devagar)
      w += kG * Math.sin(gEq - a) * (1 + r * 0.12) + (PJT_V_HEM_REST - a) * PJT_V_HEM_TIE + (kick + fl) * (0.35 + 0.25 * r);
      if (r > 1) w += (this.rel[this.seg(c, r - 1)] - a) * PJT_V_HEM_BEND;
      w *= PJT_V_HEM_DAMP; a += w;
      const hiC = Math.min(PJT_V_HEM_OPEN, Math.max(PJT_V_HEM_CONE, this.push[c]));
      let lo = -PJT_V_HEM_CONE, hi = hiC;
      if (c > 0) { const nb = this.rel[this.seg(c - 1, r)]; lo = Math.max(lo, nb - PJT_V_HEM_NEIGH); hi = Math.min(hi, nb + PJT_V_HEM_NEIGH); }
      lo = Math.max(lo, Math.min(this.push[c], hi));
      if (a < lo) { a = lo; if (w < 0) w *= -0.2; } else if (a > hi) { a = hi; if (w > 0) w *= -0.2; }
      this.rel[i] = a; this.om[i] = w;
    }
  }
  // o ângulo mínimo de cada coluna para passar por fora das coxas que estão do lado da aba (a coxa só gira a aba)
  thighPush(S, fr, ox, oy, dx, dy) {
    const P = this.push, rad = 13 * S.R.s, L = PJT_V_HEM_SEG * 2.4;
    P.fill(-PJT_V_HEM_CONE);
    for (const K of [S.kF, S.kB]) {
      const tx = K[0] - S.hip[0], ty = K[1] - S.hip[1], al = Math.atan2(tx * ox + ty * oy, tx * dx + ty * dy);
      if (!(al > 0)) continue;
      for (let c = 0; c < PJT_V_HEM_COLS; c++) {
        const need = al + Math.asin(clamp((rad - this.pinOff(S, fr, c)) * Math.cos(al) / L, -0.6, 0.6));
        if (need > P[c]) P[c] = need;
      }
    }
  }
  place(S, fr, bx, by, ox, oy, dx, dy) {
    const X = this.cx, Y = this.cy, FL = this.cf, SEG = PJT_V_HEM_SEG * S.R.s, up = oy > 0 ? -PJT_V_HEM_CONE : PJT_V_HEM_CONE;
    for (let c = 0; c < PJT_V_HEM_COLS; c++) {
      const b = this.pinOff(S, fr, c), i = this.idx(c, 0);
      X[c] = this.x[i] = bx + ox * b; Y[c] = this.y[i] = by + oy * b; FL[c] = Math.max(-1, Y[c]);
    }
    const syAt = a => (dy * Math.cos(a) + oy * Math.sin(a)) * SEG;
    for (let r = 1; r < PJT_V_HEM_ROWS; r++) {
      let k = 0;
      for (; k < 4; k++) {
        let fits = true;
        for (let c = 0; c < PJT_V_HEM_COLS && fits; c++) fits = Y[c] + syAt(lerp(this.rel[this.seg(c, r)], up, k / 4)) <= FL[c];
        if (fits) break;
      }
      if (k) for (let c = 0; c < PJT_V_HEM_COLS; c++) { const j = this.seg(c, r); this.rel[j] = lerp(this.rel[j], up, k / 4); this.om[j] = 0; }
      let t = 1;
      for (let c = 0; c < PJT_V_HEM_COLS; c++) { const sy = syAt(this.rel[this.seg(c, r)]); if (sy > 0 && Y[c] + sy > FL[c]) t = Math.min(t, Math.max(0.2, (FL[c] - Y[c]) / sy)); }
      for (let c = 0; c < PJT_V_HEM_COLS; c++) {
        const a = this.rel[this.seg(c, r)], i = this.idx(c, r);
        X[c] += (dx * Math.cos(a) + ox * Math.sin(a)) * SEG * t; Y[c] += syAt(a) * t;
        this.x[i] = X[c]; this.y[i] = Y[c];
      }
    }
  }
  // maior razão entre um elo vertical e o natural (o teste do pano que não estica)
  stretch(s) {
    let m = 0;
    for (let c = 0; c < PJT_V_HEM_COLS; c++) for (let r = 1; r < PJT_V_HEM_ROWS; r++) {
      const a = this.idx(c, r - 1), b = this.idx(c, r);
      m = Math.max(m, Math.hypot(this.x[b] - this.x[a], this.y[b] - this.y[a]) / (PJT_V_HEM_SEG * s));
    }
    return m;
  }
  sane(s) {
    for (let i = 0; i < this.n; i++) if (!Number.isFinite(this.x[i]) || !Number.isFinite(this.y[i])) return false;
    for (let i = 0; i < this.rel.length; i++) if (!Number.isFinite(this.rel[i]) || !Number.isFinite(this.om[i])) return false;
    return this.stretch(s) < 1.6;
  }
}

// ---------- o aparelho ----------
function pjtLookAttach(view) {
  const ex = {
    F: null, S: null, t: 0, round: -2, resets: 0, cine: 0, glow: 0, star: 0, both: 0, light: 1, warn: 0,
    chain: new PhysRope(PJT_V_CHAIN_N, PJT_V_CHAIN_LEN, { grav: 1700, damp: 0.95, floor: -2 }), chainHook: true,
    lantern: { on: 'hook', x: 0, y: 0, rot: 0, k: 0, n: 1, dir: 'down', from: [0, 0], endFrom: [0, 0] },
    beard: PJT_V_BEARD.map(c => Object.assign(new PhysRope(PJT_V_BEARD_N, c.len, { grav: 900, damp: 0.9, floor: -1 }), { len0: c.len, w: c.w, prevA: null })),
    belt: PJT_V_BELT.map(c => Object.assign(new PhysRope(PJT_V_BELT_N, c.len, { grav: 1100, damp: 0.92, floor: -1 }), { len0: c.len, w: c.w, prevA: null })),
    hem: [new PJTHemFlap(1), new PJTHemFlap(-1)],
    sleeve: [{ a: 0, v: 0 }, { a: 0, v: 0 }], hood: { a: 0, v: 0 }, headA: null,
    hook: null, hookPrev: null, knot: [0, 0], chainStretch: 1, chainSlack: 0, hemStretch: 1, lieDir: -1, lieT: 0, pool: null, aliveT: 0, slot: 0,
    zoneEdges: [-90, 90], zoneR: 90, zoneCx: 0,
  };
  ex.step = (F, T, S, live) => {
    ex.F = F; ex.S = S;
    const s = S.R.s, M = pjtVPartida(F);
    if (live) ex.t++;
    ex.slot = F.slot || 0;
    // o piso da luz e a lanterna no chão ficam na camada de trás dos efeitos (antes dos dois lutadores); se a lista de
    // efeitos for limpa ou cortada, o piso nasce de novo no quadro seguinte
    if (typeof Effects !== 'undefined') {
      ex.aliveT = Effects.time;
      if (M && typeof FXD !== 'undefined' && FXD.pjtPool && (!ex.pool || !Effects.list.includes(ex.pool))) ex.pool = Effects.spawn('pjtPool', { ex, slot: ex.slot, life: 1e9, layer: 'back' });
    }
    // a Sexta Luz: o tempo da lanterna fica parado durante a cena
    ex.cine = M && M.cine && M.cine.id === 'pjtSextaLuz' && M.cine.a === F.slot ? 1 : 0;
    ex.glow += (clamp(S.P[PX.glow], 0, 1) - ex.glow) * 0.25;
    ex.hook = pjtVHook(S, s);
    pjtVZone(ex, F);
    // a estrela: abre as seis pontas com os dois na luz (e no golpe que brilha); o aviso dos últimos 30 quadros pisca
    const open = Math.max(ex.both, ex.glow * 0.8);
    ex.star += (open - ex.star) * (live ? 0.2 : 0);
    ex.warn = pjtVFloor(F) && F.pjtAge >= PJT_WARN ? 1 : 0;
    ex.light = 0.82 + 0.1 * Math.sin(ex.t * 0.21) + 0.06 * Math.sin(ex.t * 0.53) - (ex.warn ? 0.35 * (Math.sin(ex.t * 0.6) > 0 ? 1 : 0) : 0);
    pjtVStepLantern(ex, F, S, s, live);
    pjtVStepBeard(ex, S, live);
    pjtVStepBelt(ex, S, live);
    pjtVStepSprings(ex, F, S, live);
    const fr = pjtVFrame(S);
    for (const h of ex.hem) h.step(S, fr, live);
    ex.hemStretch = Math.max(ex.hem[0].stretch(s), ex.hem[1].stretch(s));
    // rede de segurança: valor não finito volta ao lugar (contado: nunca deve disparar)
    for (const R of [ex.chain, ...ex.beard, ...ex.belt]) if (R.ready && !pjtVRopeOk(R)) { R.ready = false; ex.resets++; }
    for (const h of ex.hem) if (h.ready && !h.sane(s)) { h.ready = false; ex.resets++; }
    if (!pjtVFin([ex.lantern.x, ex.lantern.y]) || !Number.isFinite(ex.lantern.rot)) { ex.lantern.x = ex.hook.end[0]; ex.lantern.y = ex.hook.end[1] + PJT_V_CHAIN_LEN; ex.lantern.rot = 0; ex.resets++; }
  };
  // o segundo pulo: o corpo sobe de novo de repente e o que pende fica para trás (a lanterna desce e balança, a bainha
  // abre para baixo, a barba e o capuz batem); dir = para onde ele vai no ar
  ex.hop = dir => {
    const d = dir || 0, m = 420;
    if (ex.lantern.on === 'hook') ex.chain.kick(ex.lantern.x, ex.lantern.y, -d * m * 0.6, m, 120);
    for (const R of ex.beard) if (R.ready) R.kick(R.pts[0][0], R.pts[0][1], -d * m * 0.3, m * 0.5, 60);
    for (const R of ex.belt) if (R.ready) R.kick(R.pts[0][0], R.pts[0][1], -d * m * 0.4, m * 0.6, 50);
    for (const h of ex.hem) h.kick(-d * m * 0.5, m * 0.8);
    for (const sl of ex.sleeve) sl.v -= d * 1.2;
    ex.hood.v -= (d || 1) * 1.4;
  };
  // apanhou: a corrente dá um tranco, a barba e os cordões pulam, as abas e as mangas chicoteiam
  ex.hit = (e, dmg) => {
    const m = 240 + Math.min(dmg, 140) * 5, d = e.dir || 1;
    if (ex.lantern.on === 'hook') ex.chain.kick(ex.lantern.x, ex.lantern.y, d * m, -m * 0.4, 90);
    for (const R of ex.beard) if (R.ready) R.kick(R.pts[0][0], R.pts[0][1], d * m * 0.5, -m * 0.3, 60);
    for (const R of ex.belt) if (R.ready) R.kick(R.pts[0][0], R.pts[0][1], d * m * 0.6, -m * 0.3, 50);
    for (const h of ex.hem) h.kick(d * m * 0.7, -m * 0.3);
    for (const sl of ex.sleeve) sl.v += d * (1.5 + dmg / 40);
    ex.hood.v += d * (1 + dmg / 60);
  };
  // o próprio golpe acertou: a lanterna balança no gancho
  ex.recoil = e => { if (ex.lantern.on === 'hook') ex.chain.kick(ex.lantern.x, ex.lantern.y, -((e && e.dir) || 1) * 260, -90, 90); };
  // pouso: a lanterna pula na corrente, a bainha abre um pouco e volta
  ex.land = v => {
    if (ex.lantern.on === 'hook') ex.chain.kick(ex.lantern.x, ex.lantern.y, 0, v * 0.35, 90);
    for (const h of ex.hem) h.flare(Math.min(0.14, v / 7000));
    for (const R of ex.beard) if (R.ready) R.kick(R.pts[0][0], R.pts[0][1], 0, v * 0.2, 60);
  };
  return ex;
}
