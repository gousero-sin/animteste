// Chapeuzinho Verde: aparelho físico (só apresentação; a simulação nunca lê nada daqui).
//  - CAPA EM SINO (look.cloth 'cape' 6×12, flare alto): depois de cada passo do pano, cada coluna fica num cone em volta
//    do seu ângulo de sino (a da frente abre para a frente, a de trás para trás): nunca vira bandeira nem tábua. O cone
//    abre só no giro e no dash. A capa que "sobe sozinha" (+0,2 parada, +0,5 na Herdeira) e o tremor ao apanhar são um
//    deslocamento pequeno no desenho, sem velocidade acumulada. O desenho é do draw-hood.js.
//  - SEIS CACHOS (PhysRope de 7 a 9 nós) escapando dos dois lados do capuz e a TRANÇA curta (5 nós) com três contas e uma
//    folha na ponta, do lado do rosto (arte 2). Os cachos de cada lado andam juntos (uma massa só), cada segmento tem
//    limite de dobra e de ângulo em relação ao chão (nada de galho espetado para cima) e nada passa na frente do rosto.
//  - TRÊS FRASCOS no cinto (PhysRope de 3 nós): o líquido é a recarga de cada família de feitiço.
//  - O MEDALHÃO de meia-lua numa corrente (PhysRope de 4 nós).
//  - AMORA, a gata preta: anda no calcanhar, senta ao lado, senta junto do eco vivo e arrepia para o rival, corre para baixo
//    da cúpula e se esconde na barra da capa quando a dona apanha forte. A cauda é uma PhysRope de 6 nós. Não é
//    invocação: não tem caixa nem é alvo.
'use strict';

const CHV_CURL_N = 6, CHV_CURL_LEN = [70, 82, 92, 74, 86, 64], CHV_CURL_NODES = [8, 9, 9, 7, 8, 7];
const CHV_BRAID_N = 5, CHV_BRAID_LEN = 40, CHV_VIAL_N = 3, CHV_MEDAL_N = 4, CHV_TAIL_N = 6;
// cada cacho: [ponto no crânio (u para cima, n para o rosto, em raios de cabeça), lado: 0 atrás do corpo, 1 na frente]
const CHV_CURL_ROOT = [[0.1, -0.9, 0], [-0.3, -0.85, 0], [-0.55, -0.6, 0], [0.25, 0.3, 1], [-0.3, 0.22, 1], [-0.8, 0.1, 1]];
const CHV_INK = '#0b1a10', CHV_LIGHT = '#cfe8d4', CHV_LIGHT_RGB = '207,232,212', CHV_EMERALD_RGB = '63,224,122', CHV_GOLD_RGB = '214,186,104';
// golpes em que a Amora sai do chão em forma espectral (o efeito a desenha; a gata de verdade some)
const CHV_CAT_AWAY = { LCB: [2, 30], KCU: [6, 30] };
// o sino: ângulo de repouso da coluna da ponta (rad, a partir da vertical), quanto cada coluna pode sair dele (parada e
// andando; no giro e no dash) e quanto da correção vira perda de velocidade
const CHV_CAPE_BELL = 0.36, CHV_CAPE_DEV = 0.3, CHV_CAPE_DEV_SPIN = 1.15, CHV_CAPE_KILL = 0.6;
const CHV_CAPE_SPIN = { HB: 1, KC: 1, KF: 1, KB: 1 };
// cachos: dobra máxima entre segmentos, ângulo máximo em relação à vertical (no chão; no ar e apanhando) e coesão
const CHV_CURL_BEND = 0.55, CHV_CURL_ANG = 0.8, CHV_CURL_ANG_AIR = 1.0, CHV_CURL_COHERE = 0.16;

// referencial da cabeça e do tronco
function chvHeadFrame(S) {
  const f = Math.sign(S.face) || 1;
  let ux = S.head[0] - S.neck[0], uy = S.head[1] - S.neck[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  return { f, ux, uy, nx: -uy * f, ny: ux * f, c: S.head, hr: S.R.hr };
}
function chvTorsoFrame(S) {
  const f = Math.sign(S.face) || 1, fa = Math.max(0.35, Math.abs(S.face));
  let ux = S.neck[0] - S.hip[0], uy = S.neck[1] - S.hip[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  return { f, fa, ux, uy, nx: -uy * f, ny: ux * f, T: d };
}
const chvHeadAt = (H, a, b) => [H.c[0] + H.ux * a * H.hr + H.nx * b * H.hr, H.c[1] + H.uy * a * H.hr + H.ny * b * H.hr];
const chvTorsoAt = (S, Tf, a, b) => [S.hip[0] + Tf.ux * a + Tf.nx * b * Tf.fa, S.hip[1] + Tf.uy * a + Tf.ny * b * Tf.fa];
// a luta (ou nada, no Puppet da seleção)
const chvMatchOf = () => (typeof G !== 'undefined' && G && G.M ? G.M : null);

function chvAttach(view) {
  const ex = {
    F: null, S: null, t: 0, heat: 0, jolt: 0, lift: 0.2, hoodBack: 0, hide: 0, bloomEye: 0, heirW: 0, unstable: 0,
    curls: CHV_CURL_ROOT.map((r, i) => new PhysRope(CHV_CURL_NODES[i], CHV_CURL_LEN[i], { grav: 1300, damp: 0.93, floor: -2 })),
    braid: new PhysRope(CHV_BRAID_N, CHV_BRAID_LEN, { grav: 1400, damp: 0.94, floor: -2 }),
    vials: Array.from({ length: CHV_VIAL_N }, () => new PhysRope(3, 14, { grav: 1600, damp: 0.9, floor: -2 })),
    medal: new PhysRope(CHV_MEDAL_N, 22, { grav: 1500, damp: 0.9 }),
    cat: { x: null, y: 0, vx: 0, face: 1, mode: 'sit', walk: 0, arch: 0, hide: 0, away: 0, purr: 0, tail: new PhysRope(CHV_TAIL_N, 46, { grav: 600, damp: 0.92, floor: -1 }) },
    fragSpin: 0, clothResets: 0, meowT: 0,
  };
  ex.step = (F, T, S, live) => chvRigStep(view, ex, F, S, live);
  ex.hit = (e, dmg) => {
    const m = 240 + Math.min(dmg, 140) * 6, d = e.dir || 1, H = ex.S ? chvHeadFrame(ex.S) : null;
    // os cachos sentem o golpe, mas pouco (o volume é pesado e nunca vai para o rosto)
    for (const r of ex.curls) if (r.ready && H) r.kick(H.c[0], H.c[1], d * m * 0.32, -m * 0.08, 160);
    if (H && ex.braid.ready) ex.braid.kick(H.c[0], H.c[1], d * m * 0.4, -m * 0.12, 120);
    for (const v of ex.vials) if (v.ready && ex.S) v.kick(ex.S.hip[0], ex.S.hip[1], d * m * 0.7, -m * 0.6, 80);
    for (const cl of view.cloths || []) if (cl.ready) clothGust(cl, d * m * 0.8, -m * 0.3);
    ex.jolt = Math.min(1.4, ex.jolt + 0.4 + dmg / 90);
    ex.hairHit = 1;
    ex.hoodBack = Math.min(1, ex.hoodBack + 0.6 + dmg / 120);
    if (dmg >= 40) ex.cat.hide = 1;
  };
  // o pano da capa: depois de cada passo da física, o sino (ver chvShapeCape)
  for (const cl of view.cloths || []) {
    if (cl.cfg.chv !== 'cape' || cl.chvBell) continue;
    const base = cl.step;
    cl.step = function (S, F, live, t) { base.call(this, S, F, live, t); if (live && this.ready) chvShapeCape(this, S, F); };
    cl.chvBell = true;
  }
  ex.land = (v) => {
    for (const vl of ex.vials) if (vl.ready && ex.S) vl.kick(ex.S.hip[0], ex.S.hip[1], 0, v * 0.4, 80);
    if (ex.S) ex.braid.kick(ex.S.head[0], ex.S.head[1], 0, v * 0.3, 100);
  };
  return ex;
}

function chvRigStep(view, ex, F, S, live) {
  ex.F = F; ex.S = S;
  const s = S.R.s, M = chvMatchOf(), heir = (F.chvHeir || 0) > 0 ? 1 : 0;
  if (live) {
    ex.t++; ex.jolt *= 0.9; ex.hoodBack *= 0.9; ex.fragSpin += 0.05;
    ex.heirW += (heir - ex.heirW) * 0.08;
    ex.unstable += (((F.chvUnstable || 0) > 0 ? 1 : 0) - ex.unstable) * 0.1;
    ex.bloomEye += (((F.chvFrag || 0) >= 5 || heir ? 1 : 0) - ex.bloomEye) * 0.08;
    if (ex.meowT > 0) ex.meowT--;
    // o painel da frente da capa abre para o lado nos chutes (a bota aparece inteira)
    const kick = F.st === 'attack' && /^(K|JK)/.test(F.mv || '');
    ex.drape = (ex.drape || 0) + ((kick ? 1 : 0) - (ex.drape || 0)) * 0.3;
    ex.sway = (ex.sway || 0) + (clamp(-(F.vx || 0) / 900, -0.6, 0.6) - (ex.sway || 0)) * 0.12;
  }
  ex.heat += (clamp(S.P[PX.glow], 0, 1) - ex.heat) * 0.2;
  // a capa sobe sozinha: 0,2 parada, 0,5 na Herdeira; treme ao apanhar (só no desenho: um deslocamento de poucos px)
  ex.lift += ((0.2 + 0.3 * ex.heirW) - ex.lift) * 0.1;
  if (live) ex.hairHit = (ex.hairHit || 0) * 0.94;
  chvStepHair(ex, F, S, s, live);
  chvStepGear(ex, S, s, live);
  chvStepCat(view, ex, F, S, M, live);
  for (const cl of view.cloths || []) if (cl.ready && !chvClothSane(cl)) { cl.ready = false; ex.clothResets++; }
  for (const r of [...ex.curls, ex.braid, ex.medal, ex.cat.tail, ...ex.vials]) if (r.ready && !chvRopeSane(r)) r.ready = false;
}

// cachos: presos no crânio, as raízes duras e as pontas soltas; depois as regras da massa de cabelo
function chvStepHair(ex, F, S, s, live) {
  const H = chvHeadFrame(S);
  ex.curls.forEach((r, i) => {
    const [a, b] = CHV_CURL_ROOT[i], root = chvHeadAt(H, a, b);
    r.step(root, null, live);
    if (!live) return;
    const P = r.pts, n = r.n, seg = r.seg;
    // a raiz desce rente à bochecha e ao pescoço (dentro do capuz) antes de cair solta
    const side = CHV_CURL_ROOT[i][2] ? -0.4 : -1;
    for (let k = 1; k < Math.min(3, n); k++) {
      const tx = root[0] + H.nx * side * 3 * k * s - H.ux * seg * k, ty = root[1] + H.ny * side * 3 * k * s - H.uy * seg * k;
      P[k][0] += (tx - P[k][0]) * 0.35; P[k][1] += (Math.min(-2, ty) - P[k][1]) * 0.35;
    }
  });
  if (live) {
    const air = (F && (F.y < -6 || F.st === 'hitstun' || F.st === 'juggle' || F.st === 'air' || F.st === 'down')) || (ex.hairHit || 0) > 0.2;
    for (const front of [0, 1]) chvCohere(ex, front);
    ex.curls.forEach((r, i) => { chvLimitRope(r, air ? CHV_CURL_ANG_AIR : CHV_CURL_ANG); chvGuardFace(r, H, CHV_CURL_ROOT[i][2]); });
  }
  const broot = chvHeadAt(H, 0.05, 0.32);
  ex.braid.step(broot, null, live);
  if (live) { chvLimitRope(ex.braid, CHV_CURL_ANG_AIR); chvGuardFace(ex.braid, H, 1); }
}
// os cachos de um lado andam juntos: cada nó puxa de leve para a média do lado (mais na ponta que na raiz)
function chvCohere(ex, front) {
  const R = ex.curls.filter((r, i) => r.ready && CHV_CURL_ROOT[i][2] === front);
  if (R.length < 2) return;
  const N = Math.max(...R.map(r => r.n));
  for (let k = 2; k < N; k++) {
    let mx = 0, my = 0;
    for (const r of R) { const q = r.pts[Math.min(k, r.n - 1)], o = r.pts[0]; mx += q[0] - o[0]; my += q[1] - o[1]; }
    mx /= R.length; my /= R.length;
    for (const r of R) {
      if (k >= r.n) continue;
      const q = r.pts[k], o = r.pts[0], w = CHV_CURL_COHERE * (k / (N - 1));
      q[0] += (o[0] + mx - q[0]) * w; q[1] += (o[1] + my - q[1]) * w;
    }
  }
}
// cada segmento: do tamanho dele (sem esticar), no máximo `maxA` da vertical (para baixo) e CHV_CURL_BEND de dobra em relação ao anterior; a correção
// tira velocidade (o volume não chicoteia)
function chvLimitRope(r, maxA) {
  if (!r.ready) return;
  const P = r.pts, O = r.old;
  let prev = null;
  for (let k = 1; k < r.n; k++) {
    const a = P[k - 1], b = P[k], dx = b[0] - a[0], dy = b[1] - a[1], L0 = Math.hypot(dx, dy) || r.seg, L = Math.min(L0, r.seg * 1.04);
    let ang = Math.atan2(dx, dy);
    const lo = prev === null ? -maxA : Math.max(-maxA, prev - CHV_CURL_BEND), hi = prev === null ? maxA : Math.min(maxA, prev + CHV_CURL_BEND);
    const c = clamp(ang, lo, hi);
    // nunca estica (segue o líder: o nó fica a no máximo um segmento do anterior)
    if (c !== ang || L < L0) {
      const nx = a[0] + Math.sin(c) * L, ny = a[1] + Math.cos(c) * L;
      O[k][0] += (nx - b[0]) * 0.5; O[k][1] += (ny - b[1]) * 0.5;
      b[0] = nx; b[1] = ny; ang = c;
    }
    prev = ang;
  }
}
// nada do cabelo passa na frente do rosto: acima do queixo, o nó fica atrás da bochecha (os cachos da frente) ou atrás
// da nuca (os de trás); abaixo do queixo, os da frente caem sobre o peito, os de trás ficam atrás do ombro
function chvGuardFace(r, H, front) {
  if (!r.ready) return;
  for (let k = 1; k < r.n; k++) {
    const p = r.pts[k], dx = p[0] - H.c[0], dy = p[1] - H.c[1];
    const a = (dx * H.ux + dy * H.uy) / H.hr, b = (dx * H.nx + dy * H.ny) / H.hr;
    const bmax = a > -1.15 ? (front ? 0.3 : -0.25) : (front ? 1.0 : 0.15);
    if (b <= bmax) continue;
    const push = (b - bmax) * H.hr;
    p[0] -= H.nx * push; p[1] -= H.ny * push;
    r.old[k][0] -= H.nx * push; r.old[k][1] -= H.ny * push;
  }
}
// frascos no cinto e a corrente do medalhão
function chvStepGear(ex, S, s, live) {
  const Tf = chvTorsoFrame(S), tw = S.R.tw;
  for (let i = 0; i < CHV_VIAL_N; i++) ex.vials[i].step(chvTorsoAt(S, Tf, 6 * s, tw * (0.5 - i * 0.32)), null, live);
  ex.medal.step(chvTorsoAt(S, Tf, Tf.T * 0.98, tw * 0.25), null, live);
}

// o sino: cada coluna da capa fica num cone em volta do seu ângulo de repouso (a coluna da frente abre para a frente, a de
// trás para trás, como uma saia em volta das pernas) e nenhum segmento estica além do seu tamanho (no pulo o pano não
// vira uma tira até o chão). Fora do giro e do dash o cone é estreito: andando, caindo ou
// apanhando, a capa pende; nunca vira bandeira na horizontal nem tábua apontada para cima. Roda depois do passo do pano.
function chvShapeCape(cl, S, F) {
  const f = Math.sign(S.face) || 1, spin = F && (F.st === 'dash' || F.st === 'backdash' || (F.st === 'attack' && CHV_CAPE_SPIN[F.mv]));
  const dev = spin ? CHV_CAPE_DEV_SPIN : CHV_CAPE_DEV, cols = cl.cols, Lmax = cl.segH * (cl.k || 1) * 1.06;
  for (let c = 0; c < cols; c++) {
    const kc = cols > 1 ? c / (cols - 1) - 0.5 : 0, a0 = kc * 2 * CHV_CAPE_BELL - f * 0.06;
    for (let r = 1; r < cl.rows; r++) {
      const i0 = cl.idx(c, r - 1), i1 = cl.idx(c, r), dx = cl.x[i1] - cl.x[i0], dy = cl.y[i1] - cl.y[i0];
      const L0 = Math.hypot(dx, dy), L = Math.min(L0, Lmax);
      if (L0 < 1e-6) continue;
      const ang = Math.atan2(dx, dy), d = ang - a0, cd = clamp(d, -dev, dev);
      if (cd === d && L === L0) continue;
      const nx = cl.x[i0] + Math.sin(a0 + cd) * L, ny = Math.min(-2, cl.y[i0] + Math.cos(a0 + cd) * L);
      const ddx = nx - cl.x[i1], ddy = ny - cl.y[i1];
      cl.x[i1] = nx; cl.y[i1] = ny;
      cl.px[i1] += ddx * (1 - CHV_CAPE_KILL); cl.py[i1] += ddy * (1 - CHV_CAPE_KILL);
    }
  }
}
// o deslocamento do desenho: a capa sobe um pouco (lift) e treme ao apanhar; nunca entra na física
function chvCapeOffset(ex, S, kr, c) {
  if (!ex) return [0, 0];
  const f = Math.sign(S.face) || 1, tr = ex.jolt > 0.05 ? Math.sin(ex.t * 1.7 + c * 2 + kr * 9) * ex.jolt * 3 * kr : 0;
  return [-f * ex.lift * 8 * kr + tr, -ex.lift * 10 * kr * kr];
}

// Amora: decide onde ficar e anda até lá; a cauda é física
function chvCatTarget(ex, F, S, M) {
  const c = ex.cat, f = Math.sign(S.face) || F.face || 1;
  let x = F.x - f * 52, mode = 'sit', arch = 0;
  const live = M && M.fighters && F.slot !== undefined;
  if (live) {
    const O = M.fighters[1 - F.slot];
    const echo = M.projectiles.find(P => !P.dead && P.owner === F.slot && P.type === 'chvEcho');
    if (echo) { x = echo.x - f * 26; mode = 'echo'; arch = 1; }
    if (F.chvDome && F.chvDome.hp > 0 && Math.abs(F.x - F.chvDome.x) <= 74) { x = F.chvDome.x - f * 18; mode = 'dome'; }
    if (O && arch) c.face = Math.sign(O.x - x) || f; else c.face = f;
  } else c.face = f;
  if (F.anim === 'intro' && F.af < 46) { x = F.x - f * 40; mode = 'walk'; }
  if (F.anim === 'victory') { x = F.x - f * 26; mode = 'lean'; }
  if (F.st === 'run' || F.st === 'walk' || F.st === 'dash' || F.st === 'backdash') mode = 'walk';
  return { x, mode, arch };
}
function chvStepCat(view, ex, F, S, M, live) {
  const c = ex.cat, tg = chvCatTarget(ex, F, S, M);
  if (c.x === null || !Number.isFinite(c.x)) c.x = tg.x;
  const away = CHV_CAT_AWAY[F.mv];
  const gone = F.st === 'attack' && away && F.mf >= away[0] && F.mf <= away[1];
  if (live) {
    c.away += ((gone ? 1 : 0) - c.away) * 0.35;
    c.hide = Math.max(0, c.hide - 0.012);
    const want = c.hide > 0.3 ? F.x - (Math.sign(S.face) || 1) * 18 : tg.x;
    const dx = want - c.x;
    c.vx += (clamp(dx * 9, -720, 720) - c.vx) * 0.25;
    c.x += c.vx * DT;
    c.walk += Math.abs(c.vx) * DT * 0.09;
    c.arch += (tg.arch - c.arch) * 0.12;
    c.mode = Math.abs(c.vx) > 60 ? 'walk' : tg.mode;
    if (c.mode === 'echo' && ex.meowT === 0 && c.arch > 0.8) ex.meowT = 240;
  }
  // a cauda: presa na garupa, sobe em gancho quando ela está sentada, arrepiada perto do eco
  const base = [c.x - c.face * 13, -16];
  c.tail.step(base, null, live);
  if (live) {
    const P = c.tail.pts, sit = c.mode !== 'walk';
    for (let k = 1; k < CHV_TAIL_N; k++) {
      const u = k / (CHV_TAIL_N - 1), sway = Math.sin(ex.t * 0.06 + k * 0.7) * 4 * u;
      const tx = base[0] - c.face * (sit ? 10 + 22 * u : 18 * u) + sway, ty = base[1] - (sit ? 6 + 28 * u * u : 14 * u + 10 * u * u) - c.arch * 14 * u;
      P[k][0] += (tx - P[k][0]) * 0.18; P[k][1] += (Math.min(-1, ty) - P[k][1]) * 0.18;
    }
  }
}

// redes de segurança: tecido e cordas com valor não finito ou longe demais voltam ao lugar
function chvClothSane(cl) {
  const lim = (cl.len + cl.w) * 3 + 200;
  for (let i = 0; i < cl.x.length; i++) {
    const x = cl.x[i], y = cl.y[i];
    if (!Number.isFinite(x) || !Number.isFinite(y) || Math.abs(x - cl.ax) > lim || Math.abs(y - cl.ay) > lim) return false;
  }
  return true;
}
function chvRopeSane(r) {
  const p0 = r.pts[0], lim = r.seg * r.n * 3 + 120;
  for (const p of r.pts) if (!Number.isFinite(p[0]) || !Number.isFinite(p[1]) || Math.abs(p[0] - p0[0]) > lim || Math.abs(p[1] - p0[1]) > lim) return false;
  return true;
}
