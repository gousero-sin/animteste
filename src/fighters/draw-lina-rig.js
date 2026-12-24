// Lina: aparelho físico (só apresentação; nada aqui toca a simulação).
//  - PIPA: a armação amarela vive nas costas, dobrada num losango estreito ao longo da coluna. A abertura é uma mola
//    (ex.open, de 0 a 1, com ultrapassagem: as varetas abrem de estalo e assentam). O alvo vem do canal `aux` da pose
//    (a rasante, o vento de partida, a entrada); com a viagem viva a armação já folga um pouco a cada limiar (0,1 na
//    faixa curta, 0,2 na longa), o mesmo estado que o losango do HUD mostra. Cada estalo de limiar chuta a mola das
//    varetas (ex.rib). Com as duas mãos acima da cabeça e a pipa aberta, a armação sai das costas e vai para as mãos
//    (ex.grip, mola própria): ela pende da barra transversal.
//  - RABIOLA: PhysRope de 10 nós e 112 u presa na ponta de baixo da pipa, com três laços (nós 3, 6 e 9). O arrasto do ar
//    empurra a rabiola contra o movimento; ao frear, a inércia a joga por cima do ombro. Cada nó fica a no máximo
//    seg × 1,1 do anterior.
//  - TRANÇAS: duas PhysRope curtas (4 nós, 22 u) presas atrás da cabeça, com a fita na ponta.
//  - BOLSA: mola de ângulo da bolsa a tiracolo (balança com a aceleração do quadril, pula no pouso).
//  - Teleporte (início de round, cinemática que reposiciona): as cordas reassentam sem contar como falha. A rede de
//    segurança (valor não finito, nó longe demais da âncora) reassenta e conta em ex.resets.
'use strict';

const LNA_TAIL_N = 10, LNA_TAIL_LEN = 112, LNA_BRAID_N = 4, LNA_BRAID_LEN = 22, LNA_TAIL_DRAG = 0, LNA_ROPE_ITERS = 48;
const LNA_TAIL_BOWS = [3, 6, 9];
const LNA_TELEPORT = 160;
const LNA_INK = '#1c1510';

// referencial do tronco: u (do quadril ao pescoço), n (para a frente do rosto); fa achata de perfil no giro
function lnaFrame(S) {
  const f = Math.sign(S.face) || 1, fa = Math.max(0.35, Math.abs(S.face));
  let ux = S.neck[0] - S.hip[0], uy = S.neck[1] - S.hip[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  return { f, fa, ux, uy, nx: -uy * f, ny: ux * f, T: d };
}
const lnaAt = (S, fr, a, b) => [S.hip[0] + fr.ux * a + fr.nx * b * fr.fa, S.hip[1] + fr.uy * a + fr.ny * b * fr.fa];
const lnaMix = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
// referencial da cabeça (u do pescoço para o alto da cabeça)
function lnaHeadFrame(S) {
  const f = Math.sign(S.face) || 1, fa = Math.max(0.5, Math.abs(S.face));
  let ux = S.head[0] - S.neck[0], uy = S.head[1] - S.neck[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  return { f, fa, ux, uy, nx: -uy * f, ny: ux * f };
}
// ponto da cabeça em unidades do raio: lx para o rosto, ly para baixo
function lnaHeadPt(S, H, lx, ly) {
  const hr = S.R.hr;
  return [S.head[0] + H.nx * lx * hr * H.fa - H.ux * ly * hr, S.head[1] + H.ny * lx * hr * H.fa - H.uy * ly * hr];
}
// de costas (giro entre 0,5 e 1,5): o rosto some
const lnaTurned = S => { const t = ((S.P[PX.turn] % 2) + 2) % 2; return t > 0.5 && t < 1.5; };

// a geometria da pipa: nas costas (dobrada ou aberta) ou nas mãos (pendurada da barra)
function lnaKiteGeo(S, fr, ex) {
  const s = S.R.s, T = fr.T, tw = S.R.tw, o = clamp(ex.open, -0.05, 1.12), rib = ex.rib;
  // nas costas: o centro atrás das omoplatas
  // dobrada, ela sai um palmo do contorno das costas e o bico passa do ombro (a silhueta da mensageira); aberta, o
  // centro volta para trás das omoplatas e as asas crescem para os dois lados
  const oc = clamp(o, 0, 1), cb = -tw * (1.32 - 0.37 * oc), wing = tw * (0.9 + 1.74 * o) + rib * 5 * s;
  const back = {
    top: lnaAt(S, fr, T * (1.4 + 0.18 * o), cb + tw * 0.12 * (1 - oc)),
    bot: lnaAt(S, fr, T * (0.1 - 0.06 * o), cb - tw * 0.08 * (1 - oc)),
    wB: lnaAt(S, fr, T * (0.92 + 0.18 * o), cb - wing),
    wF: lnaAt(S, fr, T * (0.92 + 0.18 * o), cb + wing * 0.94),
  };
  if (ex.grip < 0.01) return back;
  // nas mãos: a barra transversal entre as mãos, o bico para cima e um pouco à frente (ela pende da armação)
  const m = lnaMix(S.hF, S.hB, 0.5), f = fr.f, H = 92 * s, W = (58 + 26 * o) * s + rib * 4 * s;
  // (x para a frente, y para baixo, giradas de `tilt` com o bico para a frente)
  const ca = Math.cos(0.32), sa = Math.sin(0.32);
  const rot = (x, y) => [m[0] + f * (x * ca - y * sa), m[1] + x * sa + y * ca];
  const held = { top: rot(14 * s, -H * 0.62), bot: rot(-6 * s, H * 0.38), wB: rot(-W, -H * 0.08), wF: rot(W, -H * 0.08) };
  const g = ex.grip;
  return { top: lnaMix(back.top, held.top, g), bot: lnaMix(back.bot, held.bot, g), wB: lnaMix(back.wB, held.wB, g), wF: lnaMix(back.wF, held.wF, g) };
}

// âncoras das tranças: atrás da cabeça, uma mais alta (a de cá) e outra mais baixa (a de lá)
function lnaBraidAnchors(S) {
  const H = lnaHeadFrame(S);
  return [lnaHeadPt(S, H, -0.86, 0.12), lnaHeadPt(S, H, -0.62, 0.46)];
}
// a trança não cruza o rosto: na faixa da cabeça (do alto ao queixo e um pouco abaixo), nó que passa da linha atrás
// do centro (LNA_BRAID_FACE raios, no eixo do rosto da própria cabeça) volta para ela; pts e old andam juntos (não
// vira velocidade). Depois, os segmentos voltam ao comprimento máximo a partir da âncora.
const LNA_BRAID_FACE = -0.55, LNA_BRAID_BAND = 1.5;
function lnaBraidClear(R, S) {
  if (!R.ready) return;
  const H = lnaHeadFrame(S), hr = S.R.hr, lim = LNA_BRAID_FACE * hr;
  for (let i = 1; i < R.n; i++) {
    const p = R.pts[i], dx = p[0] - S.head[0], dy = p[1] - S.head[1];
    if (Math.abs(dx * H.ux + dy * H.uy) > LNA_BRAID_BAND * hr) continue;
    const fw = (dx * H.nx + dy * H.ny) / H.fa - lim;
    if (fw <= 0) continue;
    const mx = H.nx * fw * H.fa, my = H.ny * fw * H.fa;
    p[0] -= mx; p[1] -= my; R.old[i][0] -= mx; R.old[i][1] -= my;
  }
  for (let i = 1; i < R.n; i++) {
    const a = R.pts[i - 1], p = R.pts[i], d = Math.hypot(p[0] - a[0], p[1] - a[1]);
    if (d > R.seg) { const k = R.seg / d; p[0] = a[0] + (p[0] - a[0]) * k; p[1] = a[1] + (p[1] - a[1]) * k; }
  }
}

// corda: reassenta em teleporte, segue a âncora; o arrasto e o vento entram como ACELERAÇÃO (somados à posição antes
// do passo verlet, viram velocidade que a gravidade e o amortecimento equilibram: a cauda pende, não vira vara).
// R.raw guarda a maior esticada de segmento ANTES do corte de segurança em seg × 1,25 (é o que os testes medem);
// devolve false se disparou
function lnaRopeStep(R, a, live, drag, wind, ph = 0) {
  if (R.ready && Math.hypot(R.pts[0][0] - a[0], R.pts[0][1] - a[1]) > LNA_TELEPORT) R.ready = false;
  if (live && R.ready) for (let i = 1; i < R.n; i++) { const k = i / (R.n - 1); R.pts[i][0] += (drag + wind * Math.sin(i * 0.9 + ph)) * k; }
  // salto grande da âncora (giro do corpo, reposição do round): a parte do salto acima de um segmento arrasta a corda
  // junto, mais na raiz que na ponta, sem somar velocidade (o resto a física resolve)
  if (R.ready) {
    const jx = a[0] - R.pts[0][0], jy = a[1] - R.pts[0][1], j = Math.hypot(jx, jy), ex = j - R.seg;
    if (ex > 0) for (let i = 1; i < R.n; i++) {
      const w = ex / j * (1 - 0.5 * i / (R.n - 1));
      R.pts[i][0] += jx * w; R.pts[i][1] += jy * w; R.old[i][0] += jx * w; R.old[i][1] += jy * w;
    }
  }
  R.step(a, null, live);
  const P = R.pts, seg = R.seg;
  // passes extras de distância até a corda assentar (a do motor faz 5; num giro ou arranque a âncora anda dezenas
  // de u por quadro e a rabiola longa precisa de mais): para quando nenhum segmento passa de 1,06×, no máximo 48
  for (let it = 0, worst = 9; it < LNA_ROPE_ITERS && worst > 1.06; it++) {
    P[0][0] = a[0]; P[0][1] = a[1]; worst = 0;
    for (let i = 1; i < R.n; i++) {
      const dx = P[i][0] - P[i - 1][0], dy = P[i][1] - P[i - 1][1], d = Math.hypot(dx, dy) || 1e-6, k = (d - seg) / d;
      worst = Math.max(worst, d / seg);
      if (i === 1) { P[i][0] -= dx * k; P[i][1] -= dy * k; } else { P[i][0] -= dx * k * 0.5; P[i][1] -= dy * k * 0.5; P[i - 1][0] += dx * k * 0.5; P[i - 1][1] += dy * k * 0.5; }
    }
  }
  R.raw = 0;
  for (let i = 1; i < R.n; i++) {
    const dx = P[i][0] - P[i - 1][0], dy = P[i][1] - P[i - 1][1], d = Math.hypot(dx, dy);
    R.raw = Math.max(R.raw, d / seg);
    if (d > seg * 1.25) { P[i][0] = P[i - 1][0] + dx / d * seg * 1.25; P[i][1] = P[i - 1][1] + dy / d * seg * 1.25; }
  }
  for (const p of P) if (!Number.isFinite(p[0]) || !Number.isFinite(p[1]) || Math.hypot(p[0] - a[0], p[1] - a[1]) > seg * (R.n - 1) * 1.6) return false;
  return true;
}
// o maior segmento em relação ao comprimento de repouso
function lnaRopeStretch(R) {
  if (!R.ready) return 1;
  let m = 0;
  for (let i = 1; i < R.n; i++) m = Math.max(m, Math.hypot(R.pts[i][0] - R.pts[i - 1][0], R.pts[i][1] - R.pts[i - 1][1]) / R.seg);
  return m;
}

// a abertura que a pose pede, somada à folga da viagem viva (o mesmo estado do HUD)
function lnaOpenTarget(F, S) {
  let o = clamp(S.P[PX.aux], 0, 1);
  if (F && F.lnaTrip === 1 && typeof lnaTier === 'function') o = Math.max(o, [0, 0.1, 0.2][lnaTier(F)]);
  return o;
}

function lnaLookAttach(view) {
  const ex = {
    F: null, S: null, t: 0, open: 0, openV: 0, rib: 0, ribV: 0, grip: 0, bag: 0, bagV: 0, lastHipX: null, lastVx: 0,
    tierWas: 0, crumple: 0, resets: 0, kite: null,
    tail: new PhysRope(LNA_TAIL_N, LNA_TAIL_LEN, { grav: 900, damp: 0.972, floor: -1 }),
    braid: [new PhysRope(LNA_BRAID_N, LNA_BRAID_LEN, { grav: 1300, damp: 0.9, floor: -1 }), new PhysRope(LNA_BRAID_N, LNA_BRAID_LEN * 0.9, { grav: 1300, damp: 0.9, floor: -1 })],
  };
  ex.step = (F, T, S, live) => {
    ex.F = F; ex.S = S;
    const fr = lnaFrame(S), f = fr.f;
    if (live) ex.t++;
    // a mola da abertura (com ultrapassagem) e a das varetas
    const tgt = lnaOpenTarget(F, S);
    if (live) {
      ex.openV = (ex.openV + (tgt - ex.open) * 0.3) * 0.64;
      ex.open = clamp(ex.open + ex.openV, -0.05, 1.12);
      ex.ribV = (ex.ribV - ex.rib * 0.34) * 0.8;
      ex.rib = clamp(ex.rib + ex.ribV, -1.5, 1.5);
      ex.crumple = Math.max(0, ex.crumple - 0.04);
    }
    const tier = F && F.lnaTrip === 1 && typeof lnaTier === 'function' ? lnaTier(F) : 0;
    if (tier !== ex.tierWas) { ex.ribV += tier > ex.tierWas ? 0.9 : -0.6; ex.tierWas = tier; }
    // a pipa vai para as mãos quando as duas estão acima da cabeça e a armação está aberta
    const up = S.hF[1] < S.head[1] - 4 && S.hB[1] < S.head[1] - 4, gt = up && ex.open > 0.45 ? 1 : 0;
    if (live) ex.grip += (gt - ex.grip) * (gt ? 0.4 : 0.22);
    // a bolsa: balança contra a aceleração do quadril
    const hx = S.hip[0], vx = ex.lastHipX === null ? 0 : (hx - ex.lastHipX) * 60;
    if (ex.lastHipX !== null && Math.abs(hx - ex.lastHipX) > LNA_TELEPORT) ex.lastVx = vx;
    const acc = clamp((vx - ex.lastVx) / 60, -40, 40);
    if (live) { ex.bagV = (ex.bagV - acc * 0.012 * f - ex.bag * 0.16) * 0.86; ex.bag = clamp(ex.bag + ex.bagV, -0.9, 0.9); }
    ex.lastHipX = hx; ex.lastVx = vx;
    // a pipa e a rabiola: o arrasto do ar contra o movimento; um pouco de vento sempre
    ex.kite = lnaKiteGeo(S, fr, ex);
    // (por quadro, em u: 0,1 u ≈ 360 u/s² de empurrão; contra 900 de gravidade, ~22° andando e ~45° correndo)
    const drag = clamp(-vx * LNA_TAIL_DRAG, -0.55, 0.55), wind = 0.05 + ex.open * 0.08, ph = ex.t * 0.12;
    if (!lnaRopeStep(ex.tail, ex.kite.bot, live, drag - f * 0.03, wind, ph)) { ex.tail.ready = false; ex.resets++; }
    const ba = lnaBraidAnchors(S);
    for (let i = 0; i < 2; i++) if (!lnaRopeStep(ex.braid[i], ba[i], live, drag * 0.5 - f * 0.03, 0.02, ph + i)) { ex.braid[i].ready = false; ex.resets++; }
    lnaBraidClear(ex.braid[0], S);
  };
  ex.hit = (e, dmg) => {
    const d = e.dir || 1, m = 220 + Math.min(dmg, 140) * 5;
    ex.ribV += 0.5 + dmg / 120;
    ex.bagV += d * (0.08 + dmg / 900);
    if (ex.tail.ready) ex.tail.kick(ex.tail.pts[0][0], ex.tail.pts[0][1], d * m, -m * 0.4, 160);
    for (const b of ex.braid) if (b.ready) b.kick(b.pts[0][0], b.pts[0][1], d * m * 0.7, -m * 0.5, 60);
  };
  ex.recoil = () => { ex.ribV += 0.25; };
  ex.land = v => {
    const k = Math.min(1, v / 1600);
    ex.bagV -= 0.12 * k; ex.ribV -= 0.4 * k;
    if (ex.tail.ready) ex.tail.kick(ex.tail.pts[0][0], ex.tail.pts[0][1], 0, 320 * k, 200);
    for (const b of ex.braid) if (b.ready) b.kick(b.pts[0][0], b.pts[0][1], 0, -260 * k, 60);
  };
  // o papel amassado do pouso da rasante (o desenho mostra as dobras por um instante)
  ex.crush = () => { ex.crumple = 1; ex.ribV -= 0.8; };
  ex.snap = () => { ex.ribV += 1; };
  ex.tailStretch = () => lnaRopeStretch(ex.tail);
  // esticada antes do corte (o teste mede esta, que pode falhar de verdade)
  ex.tailRaw = () => (ex.tail.ready ? ex.tail.raw || 0 : 0);
  ex.braidRaw = () => Math.max(ex.braid[0].ready ? ex.braid[0].raw || 0 : 0, ex.braid[1].ready ? ex.braid[1].raw || 0 : 0);
  ex.braidStretch = () => Math.max(lnaRopeStretch(ex.braid[0]), lnaRopeStretch(ex.braid[1]));
  return ex;
}
