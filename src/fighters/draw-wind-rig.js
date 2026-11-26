// Monge do Vento: aparelho físico (só apresentação). As peças dele ignoram o vento do cenário (o `temple` sopra −50): só o
// RUMO dele as move.
//  - MASTRO: peça rígida de bambu presa ao peito, com a base 10 u atrás do pescoço; o ângulo é o do tronco + 8° para trás,
//    mais 0,4° por ponto de Força para o lado do rumo (a verga verga). Caído (down, ko, koDown) deita ao lado do corpo,
//    paralelo ao chão, com o topo em y ≥ −4. Na ponta, a VERGA: um T de 46 u.
//  - CORDÃO DE BANDEIRAS (lung-ta) E SINO (fūrin): PhysRope de 14 nós e 150 u, presa só na ponta de trás da verga; a outra
//    ponta é livre e pesada (o sino de bronze com a tira de papel). Força lateral própria rumo × (60 + Força × 40): em
//    Calmaria pende atrás do ombro; com vento sai 60 a 120 u para fora da silhueta no lado do rumo e estala. É a leitura
//    da mecânica no corpo dele. O amortecimento vale para a velocidade RELATIVA à âncora (andar, correr ou dar dash não
//    vira arrasto contra o rumo), e depois da restrição cada nó fica a no máximo seg × 1,1 do anterior (nunca estica).
//  - MALA: PhysRope de 21 contas de madeira escura presa dos dois lados do pescoço (fechada), a conta-guru de bronze com a
//    borla açafrão embaixo.
//  - MANGAS E FAIXA (look.cloth): o rumo empurra; nos golpes de VNT_SAIL as mangas enchem como vela (abrem as colunas).
'use strict';

const VNT_ROPE_N = 14, VNT_ROPE_LEN = 150, VNT_MALA_N = 21, VNT_MALA_LEN = 112;
const VNT_MAST_LEN = 156, VNT_YARD = 46, VNT_ROPE_PUSH = 4.2, VNT_ROPE_SLACK = 1.1, VNT_ROPE_RIGID = 0.85, VNT_MALA_RIGID = 0.75;
const VNT_INK = '#0d0f12', VNT_SAFFRON = '#ec8a1f', VNT_SAFFRON_RGB = '236,138,31', VNT_GLOW_RGB = '255,190,110';
const VNT_DOWN_ST = new Set(['down', 'ko', 'koDown']);

// o rumo e a Força vistos pelo desenho (o boneco da seleção não tem estado de luta: rumo para a frente, Força 3)
const vntRumoOf = F => (F && F.vntRumo) || (F && F.face) || 1;
const vntForcaOf = F => (F && F.vntForca !== undefined ? F.vntForca : 3);
// referencial do tronco: u (do quadril ao pescoço), n (para a frente do rosto)
function vntFrame(S) {
  const f = Math.sign(S.face) || 1, fa = Math.max(0.35, Math.abs(S.face));
  let ux = S.neck[0] - S.hip[0], uy = S.neck[1] - S.hip[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  return { f, fa, ux, uy, nx: -uy * f, ny: ux * f, T: d };
}
const vntMix = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
// de costas? (giro vertical perto de 1: o selo e o mastro na frente)
const vntBackView = S => { const t = ((S.P[PX.turn] % 2) + 2) % 2; return t > 0.5 && t < 1.5; };

function vntAttach(view) {
  const ex = {
    F: null, S: null, t: 0, heat: 0, fan: 0, jolt: 0, sail: 0, lean: 0, forca: 3, rumo: 1, gust: 0, ring: 0,
    rope: new PhysRope(VNT_ROPE_N, VNT_ROPE_LEN, { grav: 900, damp: 0.965, floor: -2 }),
    mala: new PhysRope(VNT_MALA_N, VNT_MALA_LEN, { grav: 1300, damp: 0.9, floor: 0 }),
    mast: { base: [0, 0], top: [0, 0], ya: [0, 0], yb: [0, 0], ang: 0, down: 0 },
    bell: { free: 0, x: 0, y: 0, vx: 0, vy: 0, rot: 0 }, bellSwing: 0, clothResets: 0, ropeResets: 0, ropeA: null, malaA: null,
  };
  ex.step = (F, T, S, live) => {
    ex.F = F; ex.S = S;
    // a ponta do tessen: o corpo físico (v4) não resolve a junta `sigil`; ela vem do alvo (T), presa à mão física
    if (T && T.sigil && T.hF) S.sigil = [S.hF[0] + T.sigil[0] - T.hF[0], S.hF[1] + T.sigil[1] - T.hF[1]];
    else if (S.hF) { const a = (S.P[PX.pa] || 0) * Math.PI / 180, l = VNT_FAN_LEN * S.R.s, f = Math.sign(S.face) || 1; S.sigil = [S.hF[0] + f * Math.cos(a) * l, S.hF[1] + Math.sin(a) * l]; }
    const s = S.R.s, fr = vntFrame(S);
    if (live) { ex.t++; ex.jolt *= 0.9; ex.gust *= 0.92; ex.ring *= 0.93; }
    ex.heat += (clamp(S.P[PX.glow], 0, 1) - ex.heat) * 0.2;
    ex.fan += (clamp(S.P[PX.aux], 0, 1) - ex.fan) * 0.35;
    ex.forca += (vntForcaOf(F) - ex.forca) * 0.12;
    ex.rumo = vntRumoOf(F);
    const sailing = F.st === 'attack' && VNT_SAIL.has(F.mv) || F.vntSail;
    ex.sail += ((sailing ? 1 : 0) - ex.sail) * 0.25;
    vntStepMast(ex, F, S, s, fr);
    vntStepRope(ex, F, S, s, live);
    vntStepMala(ex, S, s, fr, live);
    vntStepBell(ex, F, live);
    if (live) vntWindCloth(view, ex, S, fr);
    // rede de segurança: pano, cordão ou mala que perdeu a forma (valor não finito ou longe demais) volta ao lugar
    for (const cl of view.cloths || []) if (cl.ready && !vntClothSane(cl)) { cl.ready = false; ex.clothResets++; }
    if (ex.rope.ready && !vntRopeSane(ex.rope, ex.mast.ya, VNT_ROPE_LEN)) { ex.rope.ready = false; ex.ropeResets++; }
    if (ex.mala.ready && !vntRopeSane(ex.mala, S.neck, VNT_MALA_LEN)) { ex.mala.ready = false; ex.ropeResets++; }
  };
  // apanhou: o cordão dá um tranco, as mangas chicoteiam, as contas pulam
  ex.hit = (e, dmg) => {
    const m = 260 + Math.min(dmg, 140) * 6, d = e.dir || 1;
    ex.rope.kick(ex.mast.ya[0], ex.mast.ya[1], d * m * 1.2, -m * 0.5, 260);
    if (ex.S) ex.mala.kick(ex.S.neck[0], ex.S.neck[1] + 30, d * m * 0.5, -m * 0.4, 80);
    for (const cl of view.cloths || []) if (cl.ready) clothGust(cl, d * m * 0.9, -m * 0.4);
    ex.jolt = Math.min(1.4, ex.jolt + 0.4 + dmg / 90);
    ex.ring = 1;
  };
  ex.recoil = () => { ex.gust = 1; };
  ex.land = v => {
    ex.rope.kick(ex.mast.ya[0], ex.mast.ya[1], 0, v * 0.4, 260);
    if (ex.S) ex.mala.kick(ex.S.neck[0], ex.S.neck[1] + 30, 0, v * 0.25, 80);
    ex.ring = Math.max(ex.ring, Math.min(1, v / 1400));
  };
  return ex;
}

// o mastro: rígido; o ângulo segue o tronco, recua 8° e verga para o rumo; caído, deita paralelo ao chão
function vntStepMast(ex, F, S, s, fr) {
  const m = ex.mast, f = fr.f;
  m.base = [S.neck[0] - fr.nx * 10 * s - fr.ux * 22 * s, S.neck[1] - fr.ny * 10 * s - fr.uy * 22 * s];
  const torso = Math.atan2(fr.uy, fr.ux);
  // +8° para trás das costas e 0,4° por ponto de Força para o lado do rumo (no mundo)
  let ang = torso - f * 8 * DEG + ex.rumo * 0.4 * ex.forca * DEG;
  // no ar o vento do salto deita o mastro uns 26° para o lado do rumo (o topo não sai do enquadramento do pulo)
  const air = F.y < -30 && !VNT_DOWN_ST.has(F.st) && F.st !== 'cine' ? 1 : 0;
  ex.air = (ex.air || 0) + (air - (ex.air || 0)) * 0.15;
  ang += ex.rumo * 26 * DEG * ex.air;
  const down = VNT_DOWN_ST.has(F.st) ? 1 : 0;
  m.down += (down - m.down) * 0.25;
  if (m.down > 0.01) ang = lerp(ang, Math.atan2(0, -f), m.down);
  m.ang = ang;
  const L = VNT_MAST_LEN * s;
  m.top = [m.base[0] + Math.cos(ang) * L, m.base[1] + Math.sin(ang) * L];
  // deitado nunca atravessa o piso
  if (m.down > 0.01) { m.base[1] = Math.min(m.base[1], -4); m.top[1] = Math.min(m.top[1], -4); }
  const px = -Math.sin(ang), py = Math.cos(ang), half = VNT_YARD * s / 2;
  // a verga: perpendicular ao mastro, no topo; ya é a ponta de trás (onde o cordão prende), yb a da frente
  const sideBack = (px * f < 0) ? 1 : -1;
  m.ya = [m.top[0] + px * half * sideBack, m.top[1] + py * half * sideBack];
  m.yb = [m.top[0] - px * half * sideBack, m.top[1] - py * half * sideBack];
}

// o cordão: preso na verga; a força do rumo o leva para fora da silhueta; o sino pesa na ponta
function vntStepRope(ex, F, S, s, live) {
  const R = ex.rope, held = F.anim === 'intro' && F.af < 70 && S.hF;
  // na entrada ele puxa o cordão como uma escota: a ponta fica nas mãos
  const hold = held ? [lerp(S.hF[0], S.hB[0], 0.5), lerp(S.hF[1], S.hB[1], 0.5)] : null;
  R.step(ex.mast.ya, hold, live);
  ex.ropeA = vntCarry(R, ex.mast.ya, ex.ropeA, live, VNT_ROPE_RIGID, !!hold);
  vntRopeClamp(R, hold);
  if (!live || held) return;
  const P = R.pts, n = VNT_ROPE_N, push = ex.rumo * (60 + ex.forca * 40) * VNT_ROPE_PUSH, flut = (0.4 + ex.forca / 12) * 2.2;
  for (let i = 1; i < n; i++) {
    const k = i / (n - 1), a = push * DT * DT * (0.5 + k);
    // o vento empurra para o lado do rumo e levanta um pouco; o tremular das bandeiras
    P[i][0] += a + Math.sin(ex.t * 0.5 + i * 0.9) * flut * k;
    P[i][1] += -Math.abs(a) * 0.35 + Math.cos(ex.t * 0.43 + i * 1.3) * flut * 0.6 * k;
  }
  // o sino: a ponta pesa mais (puxa para baixo)
  if (!ex.bell.free) P[n - 1][1] += 520 * DT * DT;
  ex.bellSwing = Math.atan2(P[n - 1][0] - P[n - 2][0], P[n - 1][1] - P[n - 2][1]);
}

// a mala: as duas pontas presas dos lados do pescoço; a conta-guru embaixo
function vntStepMala(ex, S, s, fr, live) {
  const a = [S.neck[0] - fr.nx * 7 * s * fr.fa + fr.ux * 2 * s, S.neck[1] - fr.ny * 7 * s * fr.fa + fr.uy * 2 * s];
  const b = [S.neck[0] + fr.nx * 7 * s * fr.fa + fr.ux * 2 * s, S.neck[1] + fr.ny * 7 * s * fr.fa + fr.uy * 2 * s];
  ex.mala.step(a, b, live);
  ex.malaA = vntCarry(ex.mala, S.neck, ex.malaA, live, VNT_MALA_RIGID, true);
  if (live) vntMalaFront(ex.mala, S, s, fr);
  vntRopeClamp(ex.mala, b);
}
function vntMalaFront(R, S, s, fr) {
  // o fio fica na frente do peito: as contas não entram no tronco
  const P = R.pts;
  for (let i = 1; i < VNT_MALA_N - 1; i++) {
    const dx = P[i][0] - S.neck[0], dy = P[i][1] - S.neck[1], along = dx * fr.ux + dy * fr.uy, side = dx * fr.nx + dy * fr.ny;
    if (along < -4 * s && side < 6 * s) { P[i][0] += fr.nx * (6 * s - side) * 0.3; P[i][1] += fr.ny * (6 * s - side) * 0.3; }
  }
}

// o sino da vitória: se solta e sai voando da tela, para o lado do rumo
function vntStepBell(ex, F, live) {
  const B = ex.bell, P = ex.rope.pts[VNT_ROPE_N - 1];
  const free = F.anim === 'victory' && F.af >= 58;
  if (!free) { B.free = 0; B.x = P[0]; B.y = P[1]; B.vx = 0; B.vy = 0; return; }
  if (!B.free) { B.free = 1; B.vx = ex.rumo * 420; B.vy = -760; }
  if (!live) return;
  B.vy += 240 * DT; B.x += B.vx * DT; B.y += B.vy * DT; B.rot += ex.rumo * 0.22;
}

// mangas e faixa: o rumo empurra (deslocamento de posição e anterior juntos: dá forma sem injetar velocidade); na vela,
// as mangas abrem as colunas e enchem
function vntWindCloth(view, ex, S, fr) {
  const push = ex.rumo * (0.25 + ex.forca * 0.07);
  for (const cl of view.cloths || []) {
    if (!cl.ready || cl.cols < 2) continue;
    const sleeve = cl.cfg.vnt === 'sleeveF' || cl.cfg.vnt === 'sleeveB', mid = (cl.cols - 1) / 2;
    for (let r = 1; r < cl.rows; r++) {
      const kr = r / (cl.rows - 1);
      for (let c = 0; c < cl.cols; c++) {
        const i = cl.idx(c, r), side = c - mid;
        let dx = push * kr * (sleeve ? 0.6 : 1), dy = -Math.abs(push) * 0.25 * kr;
        if (sleeve && ex.sail > 0.02) { dx += side * fr.ux * 2.4 * ex.sail * kr - fr.nx * 1.2 * ex.sail * kr; dy += side * fr.uy * 2.4 * ex.sail * kr - fr.ny * 1.2 * ex.sail * kr; }
        cl.x[i] += dx; cl.y[i] += dy; cl.px[i] += dx; cl.py[i] += dy;
      }
    }
  }
}
function vntClothSane(cl) {
  const lim = (cl.len + cl.w) * 3 + 200;
  for (let i = 0; i < cl.x.length; i++) {
    const x = cl.x[i], y = cl.y[i];
    if (!Number.isFinite(x) || !Number.isFinite(y) || Math.abs(x - cl.ax) > lim || Math.abs(y - cl.ay) > lim) return false;
  }
  return true;
}
// o Verlet do PhysRope amortece a velocidade no referencial do mundo: correndo, isso vira arrasto e o cordão fica para
// trás. Aqui (1) uma parte `rigid` do passo da âncora leva os nós junto, posição e anterior (sem injetar velocidade): pano
// leve no vento forte não tem a inércia de uma corda; (2) o resto ganha de volta o que o amortecimento comeu (damp
// relativo à âncora). Um salto de âncora grande (teleporte, troca de lado no cine) não conta como movimento.
function vntCarry(R, anchor, prev, live, rigid, pinned) {
  const cur = [anchor[0], anchor[1]];
  if (!live || !prev || !R.ready) return cur;
  const dx = anchor[0] - prev[0], dy = anchor[1] - prev[1];
  if (!Number.isFinite(dx) || !Number.isFinite(dy) || Math.hypot(dx, dy) > 160) return cur;
  const k = (1 - rigid) * (1 - R.damp);
  for (let i = 1; i < (pinned ? R.n - 1 : R.n); i++) {
    const p = R.pts[i], o = R.old[i];
    p[0] += dx * (rigid + k); p[1] += dy * (rigid + k); o[0] += dx * rigid; o[1] += dy * rigid;
  }
  return cur;
}
// limite duro de comprimento: a partir da âncora, cada nó fica a no máximo seg × 1,1 do anterior; com a outra ponta
// presa (mala, escota da entrada) a segunda metade é medida a partir dela. O nó corrigido leva o `old` junto: a correção
// não injeta velocidade (não vira chicote).
function vntRopeClamp(R, b) {
  const P = R.pts, O = R.old, n = R.n, max = R.seg * VNT_ROPE_SLACK;
  const fix = (i, j) => {
    const dx = P[i][0] - P[j][0], dy = P[i][1] - P[j][1], d = Math.hypot(dx, dy);
    if (!(d > max)) return;
    const k = max / d, sx = P[j][0] + dx * k - P[i][0], sy = P[j][1] + dy * k - P[i][1];
    P[i][0] += sx; P[i][1] += sy; O[i][0] += sx; O[i][1] += sy;
  };
  const mid = b ? (n >> 1) : n - 1;
  if (b) { P[n - 1][0] = b[0]; P[n - 1][1] = b[1]; }
  for (let pass = 0; pass < (b ? 2 : 1); pass++) {
    for (let i = 1; i <= mid; i++) fix(i, i - 1);
    if (b) for (let i = n - 2; i > mid; i--) fix(i, i + 1);
  }
  if (!b) return;
  // o elo do meio (laço fechado): os dois nós se aproximam até o limite
  const p = P[mid], q = P[mid + 1], dx = q[0] - p[0], dy = q[1] - p[1], d = Math.hypot(dx, dy);
  if (d > max) {
    const h = (d - max) / (2 * d), sx = dx * h, sy = dy * h;
    p[0] += sx; p[1] += sy; O[mid][0] += sx; O[mid][1] += sy; q[0] -= sx; q[1] -= sy; O[mid + 1][0] -= sx; O[mid + 1][1] -= sy;
  }
}
// rede de segurança: valor não finito ou nó mais longe da âncora que 1,6 × o comprimento
function vntRopeSane(R, anchor, len) {
  const lim = len * 1.6;
  for (const p of R.pts) if (!Number.isFinite(p[0]) || !Number.isFinite(p[1]) || Math.hypot(p[0] - anchor[0], p[1] - anchor[1]) > lim) return false;
  return true;
}
// comprimento do caminho (teste e diagnóstico)
function vntRopeSpan(R) {
  let L = 0;
  for (let i = 1; i < R.n; i++) L += Math.hypot(R.pts[i][0] - R.pts[i - 1][0], R.pts[i][1] - R.pts[i - 1][1]);
  return L;
}
