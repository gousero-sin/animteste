// Desenho dos Punhos de Lava (motor 4.5): o corpo, as peças e o HUD.
// O corpo continua de traço preto por baixo; por cima vão as pernas enfaixadas até a canela e os pés descalços, o
// TORSO NU cor de bronze escuro (triângulo de cabeça para baixo) com cicatrizes em forma de rachadura, a TSUNA de palha
// trançada com o laço alto atrás e as cinco lascas de obsidiana na frente, os BRAÇOS DE MAGMA (antebraço do tamanho da
// coxa): em brasa é fino, laranja e pinga; encrostado é 30% mais grosso, basalto fosco em três anéis de placas com a
// fresta acesa entre elas. A cabeça raspada afunda entre os ombros; a PLACA DE CROSTA sobe do ombro de trás pela nuca e
// cobre meio rosto, com uma fresta acesa no lugar do olho. Dois tocos de basalto no ombro de trás soltam as fumarolas.
// Tudo opaco e com contorno de tinta (#0d0a09) e fio de luz laranja nas peças escuras: lê no palco escuro e no claro.
// HUD: dois punhos sob o medidor (o da frente primeiro), três placas em volta de cada miolo e o arco de esfriar.
'use strict';

const BRS_PAL = {
  ink: '#0d0a09', crust: '#2b2422', crustHi: '#4a3f3a', crustLo: '#1b1716', core: '#ff5a14', hot: '#ffb23a', white: '#ffe9a8', deep: '#8c2408',
  skin: '#8a5a3c', skinHi: '#b07a52', skinLo: '#5e3a24', straw: '#b79a62', strawLo: '#8a7246', burn: '#3a2a1c', obs: '#0c0b10', obsHi: '#5b4a7a',
  smoke: '#6b635e', wrap: '#d6c9ab', wrapLo: '#9e9076', rim: 'rgba(255,106,26,0.85)', fio: 'rgba(255,140,52,0.95)',
};

const brsMix = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
function brsFill(ctx, pts, fill, edge, w = 2) {
  poly(ctx, pts); ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = w; ctx.stroke(); }
}
// traço com contorno de tinta (membros, cordas)
function brsTraco(ctx, pts, w, fill, edge = BRS_PAL.ink, ew = 3.4) {
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = edge; ctx.lineWidth = w + ew; poly(ctx, pts); ctx.stroke();
  ctx.strokeStyle = fill; ctx.lineWidth = w; poly(ctx, pts); ctx.stroke();
}
function brsBrilho(ctx, p, R, a, rgb = '255,150,60') {
  if (a < 0.02 || R < 1) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(p[0], p[1], 0, p[0], p[1], R);
  g.addColorStop(0, `rgba(${rgb},${0.5 * a})`); g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g; circle(ctx, p[0], p[1], R); ctx.fill();
  ctx.restore();
}
// fresta acesa: risco de tinta com o miolo laranja e a luz branca no meio
function brsFresta(ctx, pts, w, a = 1) {
  if (a < 0.02) return;
  ctx.save(); ctx.globalAlpha *= a; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = BRS_PAL.ink; ctx.lineWidth = w + 2.2; poly(ctx, pts); ctx.stroke();
  ctx.strokeStyle = BRS_PAL.core; ctx.lineWidth = w; poly(ctx, pts); ctx.stroke();
  ctx.strokeStyle = BRS_PAL.white; ctx.lineWidth = Math.max(0.6, w * 0.35); poly(ctx, pts); ctx.stroke();
  ctx.restore();
}
const brsExDe = view => (view && view.extra && view.extra.brs ? view.extra : null);

// ---------- os braços de magma ----------
// placa de crosta: polígono irregular alinhado ao antebraço (A), em u, deslocada o pelo lado e pela mola
function brsPlaca(ctx, A, u, o, len, w, p, mx, my, seed, s) {
  const k = 0.45 + 0.55 * Ease.o(clamp(p, 0, 1)), c = A.P(u, o * k);
  const pts = [];
  const forma = [[-0.5, -0.36], [-0.18, -0.5], [0.3, -0.46], [0.52, -0.1], [0.44, 0.38], [0.04, 0.5], [-0.42, 0.42], [-0.56, 0.08]];
  for (let i = 0; i < forma.length; i++) {
    const j = 0.86 + 0.18 * Math.sin(seed * 3.1 + i * 1.7);
    const a = forma[i][0] * len * j * k, b = forma[i][1] * w * j * k;
    pts.push([c[0] + A.ux * a + A.nx * b + mx, c[1] + A.uy * a + A.ny * b + my]);
  }
  ctx.save(); ctx.globalAlpha *= clamp(p * 1.6, 0, 1);
  brsFill(ctx, pts, BRS_PAL.crust, BRS_PAL.ink, 2.2 * s);
  // a face que pega luz e a que fica na sombra
  poly(ctx, [pts[0], pts[1], pts[2], brsMix(pts[2], pts[6], 0.5), brsMix(pts[0], pts[4], 0.45)]); ctx.closePath(); ctx.fillStyle = BRS_PAL.crustHi; ctx.fill();
  poly(ctx, [pts[4], pts[5], pts[6], brsMix(pts[6], pts[2], 0.35)]); ctx.closePath(); ctx.fillStyle = BRS_PAL.crustLo; ctx.fill();
  // fio de luz laranja na borda de baixo (a lava atrás da placa) e uma rachadura fina
  ctx.strokeStyle = BRS_PAL.rim; ctx.lineWidth = 1.1 * s; ctx.lineCap = 'round'; poly(ctx, [pts[3], pts[4], pts[5]]); ctx.stroke();
  ctx.strokeStyle = 'rgba(13,10,9,0.8)'; ctx.lineWidth = 0.9 * s; poly(ctx, [brsMix(pts[1], pts[5], 0.2), brsMix(pts[1], pts[5], 0.55), brsMix(pts[2], pts[6], 0.6)]); ctx.stroke();
  ctx.restore();
}
// o antebraço: o miolo de magma (fino e pingando em brasa) e os três anéis de placas por cima
function brsAntebraco(ctx, S, ex, side, glow) {
  const P = BRS_PAL, s = S.R.s, lw = S.R.lw, A = brsAnte(S, side);
  const heat = ex ? ex.heat[side] : 0, tras = side === 1;
  const crustN = ex ? ex.cr[side] : 1, w = lw * (crustN ? 1.05 : 0.92) * (1 - 0.08 * heat);
  const pts = [A.P(0.02), A.P(0.5), A.P(1.02)];
  // o miolo: tinta, vermelho escuro, laranja e o branco-quente no meio
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = P.ink; ctx.lineWidth = w + 4.4 * s; poly(ctx, pts); ctx.stroke();
  ctx.strokeStyle = tras ? '#6d1c06' : P.deep; ctx.lineWidth = w; poly(ctx, pts); ctx.stroke();
  ctx.strokeStyle = P.core; ctx.lineWidth = w * 0.62; poly(ctx, pts); ctx.stroke();
  const quente = clamp(heat * 0.7 + glow * 0.6 + (ex ? ex.pulse * 0.4 : 0), 0, 1);
  ctx.strokeStyle = quente > 0.35 ? P.white : P.hot; ctx.lineWidth = w * (0.18 + 0.16 * quente); poly(ctx, [A.P(0.12), A.P(0.88)]); ctx.stroke();
  if (quente > 0.2 || heat > 0.5) brsBrilho(ctx, A.P(0.6), (34 + 30 * quente) * s, 0.4 + 0.5 * quente);
  // os anéis: pulso (camada 1), meio (2), cotovelo (3)
  if (ex) {
    for (let r = 0; r < 3; r++) {
      const p = Math.max(ex.ring[side][r], clamp(ex.cena[side] - r, 0, 1));
      if (p <= 0) continue;
      for (let k = 0; k < BRS_PLACAS; k++) {
        const i = (side * 9 + r * 3 + k) * 2, mx = ex.mola.x[i] * 0.08, my = ex.mola.x[i + 1] * 0.08;
        const o = (k - 1) * w * 0.4;
        brsPlaca(ctx, A, BRS_ANEL_U[r] + (k - 1) * 0.025, o, A.L * 0.3, w * (k === 1 ? 0.86 : 0.7), p, mx, my, side * 31 + r * 7 + k, s);
      }
    }
  } else {
    // sem aparelho (Puppet de catálogo): um anel, no pulso
    for (let k = 0; k < BRS_PLACAS; k++) brsPlaca(ctx, A, BRS_ANEL_U[0], (k - 1) * w * 0.4, A.L * 0.3, w * (k === 1 ? 0.86 : 0.7), 1, 0, 0, side * 31 + k, s);
  }
}
// o punho: basalto com rachaduras acesas (com crosta no braço) ou magma vivo (em brasa); `big` é o punho novo da Caldeira
function brsPunho(ctx, S, ex, side, glow, big) {
  const P = BRS_PAL, s = S.R.s, h = S[side === 0 ? 'hF' : 'hB'], A = brsAnte(S, side);
  // o punho novo da Caldeira (big): 2,4 vezes o de brasa, com auréola e anel de placas fumegando
  const crustN = ex ? ex.cr[side] : 1, r = S.R.lw * (crustN ? 0.74 : 0.64) * (1 + 1.4 * big);
  const c = [h[0] + A.ux * r * 0.3, h[1] + A.uy * r * 0.3];
  const knuckle = [];
  for (let i = 0; i < 9; i++) {
    const a = Math.atan2(A.uy, A.ux) + (i / 9) * TAU, j = i % 2 ? 0.9 : 1.04;
    knuckle.push([c[0] + Math.cos(a) * r * j, c[1] + Math.sin(a) * r * j * 0.92]);
  }
  ctx.lineJoin = 'round';
  if (crustN && !big) {
    brsFill(ctx, knuckle, P.crust, P.ink, 2.6 * s);
    brsFill(ctx, [knuckle[8], knuckle[0], knuckle[1], knuckle[2], c], P.crustHi, null);
    brsFresta(ctx, [knuckle[1], brsMix(c, knuckle[1], 0.3), c, brsMix(c, knuckle[5], 0.5)], 1.3 * s, 0.9);
    ctx.strokeStyle = P.rim; ctx.lineWidth = 1 * s; poly(ctx, [knuckle[3], knuckle[4], knuckle[5]]); ctx.stroke();
  } else {
    brsFill(ctx, knuckle, P.core, P.ink, 2.6 * s);
    brsFill(ctx, knuckle.map(q => brsMix(c, q, 0.55)), P.hot, null);
    circle(ctx, c[0] + A.ux * r * 0.2, c[1] + A.uy * r * 0.2, r * 0.22); ctx.fillStyle = P.white; ctx.fill();
    brsBrilho(ctx, c, r * 3.2, 0.7 + 0.3 * glow);
  }
  if (big) {
    // o punho novo fumega: anel de placas recém-saídas da lava, maiores que as do braço, e os nós dos dedos acesos
    const k = 1 + big;
    for (let i = 0; i < 7; i++) {
      const a = i / 7 * TAU + 0.4, q = [c[0] + Math.cos(a) * r * 0.92, c[1] + Math.sin(a) * r * 0.92];
      brsFill(ctx, [[q[0] - 5 * k * s, q[1] - 3 * k * s], [q[0], q[1] - 6 * k * s], [q[0] + 5 * k * s, q[1] - 2 * k * s], [q[0] + 2 * k * s, q[1] + 4 * k * s]], P.crust, P.ink, 1.8 * s);
    }
    ctx.strokeStyle = P.ink; ctx.lineWidth = 2 * s; ctx.lineCap = 'round';
    for (let i = -1; i <= 1; i++) { const a = Math.atan2(A.uy, A.ux) + i * 0.5, q = [c[0] + Math.cos(a) * r * 0.62, c[1] + Math.sin(a) * r * 0.62]; poly(ctx, [brsMix(c, q, 0.4), q]); ctx.stroke(); }
    brsBrilho(ctx, c, r * 2.2 * big, 0.9);
  }
}
// os fios de lava pendurados do punho em brasa (afinam até a gota)
function brsFiosDraw(ctx, ex, side, s) {
  if (!ex || ex.heat[side] < 0.4) return;
  for (const r of ex.fios[side]) {
    if (!r.ready) continue;
    const pts = catmullPts(r.pts, 2);
    ctx.fillStyle = BRS_PAL.ink; taper(ctx, pts, 6.2 * s, 2.2 * s); ctx.fill();
    ctx.fillStyle = BRS_PAL.core; taper(ctx, pts, 4 * s, 1 * s); ctx.fill();
    ctx.fillStyle = BRS_PAL.hot; taper(ctx, pts.slice(0, Math.max(2, pts.length >> 1)), 1.6 * s, 0.6 * s); ctx.fill();
    const tip = r.pts[r.n - 1];
    ctx.fillStyle = BRS_PAL.core; ctx.strokeStyle = BRS_PAL.ink; ctx.lineWidth = 1.4; circle(ctx, tip[0], tip[1] + 1.5 * s, 2.6 * s); ctx.fill(); ctx.stroke();
  }
}
// braço inteiro: o de cima é pele (bronze), o antebraço é magma
function brsBraco(ctx, S, ex, side, glow, big) {
  const P = BRS_PAL, s = S.R.s, e = S[side === 0 ? 'eF' : 'eB'], tras = side === 1;
  brsTraco(ctx, [S.sh, brsMix(S.sh, e, 0.55), e], S.R.lw * 0.95, tras ? P.skinLo : P.skin, P.ink, 3.2 * s);
  if (!tras) { ctx.strokeStyle = P.skinHi; ctx.lineWidth = 2 * s; ctx.lineCap = 'round'; poly(ctx, [brsMix(S.sh, e, 0.15), brsMix(S.sh, e, 0.7)]); ctx.stroke(); }
  // a crosta que sobe até o ombro (Caldeira e vitória): placas no braço de cima, do cotovelo para o ombro
  if (ex && ex.ombro > 0.03) {
    let ux = S.sh[0] - e[0], uy = S.sh[1] - e[1];
    const L = Math.hypot(ux, uy) || 1; ux /= L; uy /= L;
    const U = { e, ux, uy, nx: -uy, ny: ux, L, P: (u, o = 0) => [e[0] + ux * L * u - uy * o, e[1] + uy * L * u + ux * o] };
    for (let i = 0; i < 3; i++) {
      const p = clamp(ex.ombro * 3 - i, 0, 1);
      if (p > 0) for (let k = 0; k < 2; k++) brsPlaca(ctx, U, 0.2 + i * 0.3, (k - 0.5) * S.R.lw * 0.5, L * 0.32, S.R.lw * 0.7, p, 0, 0, side * 17 + i * 5 + k, s);
    }
  }
  brsAntebraco(ctx, S, ex, side, glow);
  brsPunho(ctx, S, ex, side, glow, big);
  brsFiosDraw(ctx, ex, side, s);
}

// ---------- o corpo ----------
// perna: coxa de bronze (quase toda sob o saiote), canela enfaixada e o pé descalço
function brsPerna(ctx, S, kn, ft, tras) {
  const P = BRS_PAL, s = S.R.s, lw = S.R.lw, k = S[kn], f = S[ft];
  brsTraco(ctx, [S.hip, k], lw + 3 * s, tras ? P.skinLo : P.skin, P.ink, 3 * s);
  brsTraco(ctx, [k, brsMix(k, f, 0.92)], lw * 0.86, tras ? P.wrapLo : P.wrap, P.ink, 3 * s);
  ctx.strokeStyle = tras ? '#6f6452' : P.wrapLo; ctx.lineWidth = 1.3 * s; ctx.lineCap = 'butt';
  const dx = f[0] - k[0], dy = f[1] - k[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, hw = lw * 0.43;
  for (let u = 0.12; u < 0.9; u += 0.13) {
    const a = brsMix(k, f, u), b = brsMix(k, f, u + 0.07);
    poly(ctx, [[a[0] + nx * hw, a[1] + ny * hw], [b[0] - nx * hw, b[1] - ny * hw]]); ctx.stroke();
  }
  ctx.fillStyle = tras ? P.skinLo : P.skin; ctx.strokeStyle = P.ink; ctx.lineWidth = 1.8; circle(ctx, k[0], k[1], lw * 0.48); ctx.fill(); ctx.stroke();
  // o pé descalço, largo, com os dedos
  const fc = Math.sign(S.face) || 1, rot = f[1] < -4 ? Math.atan2(f[1] - k[1], f[0] - k[0]) - fc * Math.PI / 2 : 0;
  ctx.save(); ctx.translate(f[0], Math.min(f[1], -1)); ctx.rotate(rot); ctx.scale(fc * s, s);
  brsFill(ctx, [[-9, -9], [-11, -2], [-6, 1], [16, 1], [21, -2], [17, -7], [6, -11]], tras ? P.skinLo : P.skin, P.ink, 1.8);
  ctx.strokeStyle = P.ink; ctx.lineWidth = 0.9; for (const x of [10, 14, 18]) { poly(ctx, [[x, 1], [x - 1, -3]]); ctx.stroke(); }
  ctx.restore();
}
// triângulo de cabeça para baixo: cintura estreita, as costas sobem num trapézio que engole a nuca e o peito estufa
function brsTorsoForma(S, Fr) {
  const T = (u, k) => brsNoTronco(S, Fr, u, k);
  return [T(0.04, -0.95), T(0.36, -1.45), T(0.72, -2.3), T(0.98, -2.45), T(1.2, -1.5), T(1.34, -0.4), T(1.28, 0.6), T(1.04, 2.15), T(0.78, 2.25), T(0.4, 1.4), T(0.04, 0.95)];
}
// o fio de luz laranja em volta do corpo (a ficha: "fio de luz laranja em toda peça escura"): um traço laranja por baixo
// do contorno de tinta, que sobra para fora dele e descola o corpo marrom do palco de lava, marrom como ele
const BRS_FIO = 2.2;
function brsFioLuz(ctx, S, Fr, heat) {
  const P = BRS_PAL, s = S.R.s, lw = S.R.lw, f = (BRS_FIO + 1.2 * heat) * s * 2;
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = P.fio;
  for (const [kn, ft] of [['kB', 'fB'], ['kF', 'fF']]) {
    const k = S[kn], p = S[ft];
    ctx.lineWidth = lw + 6 * s + f; poly(ctx, [S.hip, k]); ctx.stroke();
    ctx.lineWidth = lw * 0.86 + 3 * s + f; poly(ctx, [k, brsMix(k, p, 0.92)]); ctx.stroke();
  }
  ctx.lineWidth = 3.6 * s + f; poly(ctx, brsTorsoForma(S, Fr)); ctx.closePath(); ctx.stroke();
  ctx.lineWidth = f; circle(ctx, S.head[0], S.head[1], S.R.hr + 1.4 * s); ctx.stroke();
  ctx.restore();
}
// o torso nu: triângulo de cabeça para baixo, ombros que sobem até a cabeça (sem pescoço à vista) e as cicatrizes
function brsTorso(ctx, S, Fr, heat) {
  const P = BRS_PAL, s = S.R.s, T = (u, k) => brsNoTronco(S, Fr, u, k);
  ctx.lineJoin = 'round';
  const forma = brsTorsoForma(S, Fr);
  brsFill(ctx, forma, P.skin, P.ink, 3.6 * s);
  brsFill(ctx, [T(0.04, -0.95), T(0.36, -1.45), T(0.72, -2.3), T(0.98, -2.45), T(1.2, -1.5), T(1.3, -0.5), T(0.6, -0.55), T(0.06, -0.3)], P.skinLo, null);
  brsFill(ctx, [T(0.6, 0.5), T(0.8, 1.6), T(1.02, 1.6), T(1.0, 0.6)], P.skinHi, null);
  // peito e barriga
  ctx.strokeStyle = 'rgba(13,10,9,0.55)'; ctx.lineWidth = 1.6 * s; ctx.lineCap = 'round';
  poly(ctx, [T(0.66, 0.2), T(0.6, 1.0), T(0.72, 1.6)]); ctx.stroke();
  for (const u of [0.22, 0.34, 0.46]) { poly(ctx, [T(u, 0.55), T(u + 0.02, 1.1)]); ctx.stroke(); }
  // cicatrizes em rachadura: o que a lava deixou (acendem com o calor)
  const a = 0.45 + 0.55 * heat;
  brsFresta(ctx, [T(0.92, -1.5), T(0.8, -1.0), T(0.84, -0.6), T(0.7, -0.2)], 1.1 * s, a);
  brsFresta(ctx, [T(0.5, 1.05), T(0.42, 0.78), T(0.46, 0.62), T(0.34, 0.4)], 1 * s, a * 0.9);
  brsFresta(ctx, [T(0.98, 1.4), T(0.9, 1.05), T(0.96, 0.7)], 0.9 * s, a * 0.8);
}
// a tsuna: corda grossa de palha trançada na cintura, com chamuscados
function brsTsunaCorda(ctx, S, Fr) {
  const P = BRS_PAL, s = S.R.s, T = (u, k) => brsNoTronco(S, Fr, u, k);
  const pts = [T(0.12, -1.18), T(0.08, -0.4), T(0.06, 0.4), T(0.1, 1.2)];
  brsTraco(ctx, pts, 11 * s, P.straw, P.ink, 3.4 * s);
  ctx.strokeStyle = P.strawLo; ctx.lineWidth = 1.6 * s; ctx.lineCap = 'round';
  for (let i = 0; i < 9; i++) {
    const u = i / 8, a = T(lerp(0.12, 0.1, u) + 0.04, lerp(-1.1, 1.12, u)), b = T(lerp(0.12, 0.1, u) - 0.04, lerp(-1.1, 1.12, u) + 0.16);
    poly(ctx, [a, b]); ctx.stroke();
  }
  for (const k of [-0.6, 0.3, 0.95]) { const c = T(0.09, k); ctx.fillStyle = P.burn; circle(ctx, c[0], c[1], 2.2 * s); ctx.fill(); }
}
// as cinco lascas de obsidiana na frente da tsuna, penduradas nos cordões (batem umas nas outras)
function brsObsidianas(ctx, S, ex) {
  const P = BRS_PAL, s = S.R.s;
  if (!ex) return;
  for (let i = 0; i < ex.obs.length; i++) {
    const r = ex.obs[i];
    if (!r.ready) continue;
    const a = r.pts[0], b = r.pts[r.n - 1];
    ctx.strokeStyle = P.burn; ctx.lineWidth = 1.4 * s; ctx.lineCap = 'round'; poly(ctx, r.pts); ctx.stroke();
    let dx = b[0] - r.pts[r.n - 2][0], dy = b[1] - r.pts[r.n - 2][1];
    const L = Math.hypot(dx, dy) || 1; dx /= L; dy /= L;
    const len = (11 + (i % 2) * 3) * s, w = 3.2 * s;
    const pts = [b, [b[0] + dx * len * 0.4 - dy * w, b[1] + dy * len * 0.4 + dx * w], [b[0] + dx * len, b[1] + dy * len], [b[0] + dx * len * 0.45 + dy * w, b[1] + dy * len * 0.45 - dx * w]];
    brsFill(ctx, pts, P.obs, P.ink, 1.6 * s);
    ctx.strokeStyle = P.obsHi; ctx.lineWidth = 1 * s; poly(ctx, [pts[1], pts[2]]); ctx.stroke();
    void a;
  }
}
// o laço alto atrás do quadril e as duas pontas penduradas
function brsLaco(ctx, S, Fr, ex) {
  const P = BRS_PAL, s = S.R.s, T = (u, k) => brsNoTronco(S, Fr, u, k);
  const a = T(0.1, -0.95), top = T(0.3, -1.45), b = T(0.14, -1.15);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const [w, c] of [[13 * s, P.ink], [9 * s, P.straw]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(top[0] - Fr.nx * 16 * s, top[1], b[0], b[1]); ctx.stroke(); }
  ctx.strokeStyle = P.strawLo; ctx.lineWidth = 1.4 * s; ctx.beginPath(); ctx.moveTo(lerp(a[0], top[0], 0.3), lerp(a[1], top[1], 0.3)); ctx.quadraticCurveTo(top[0] - Fr.nx * 12 * s, top[1] + 4, lerp(b[0], top[0], 0.35), lerp(b[1], top[1], 0.35)); ctx.stroke();
  if (!ex) return;
  for (const r of ex.tsuna) {
    if (!r.ready) continue;
    const pts = catmullPts(r.pts, 2);
    ctx.fillStyle = P.ink; taper(ctx, pts, 11 * s, 6 * s); ctx.fill();
    ctx.fillStyle = P.straw; taper(ctx, pts, 7.4 * s, 3.4 * s); ctx.fill();
    const tip = r.pts[r.n - 1];
    ctx.strokeStyle = P.burn; ctx.lineWidth = 1.2 * s; for (let k = -2; k <= 2; k++) { poly(ctx, [tip, [tip[0] + k * 2.4 * s, tip[1] + 7 * s]]); ctx.stroke(); }
  }
}
// as fumarolas: dois tocos de basalto no ombro de trás e a fumaça que sobe (mais grossa com os dois braços em brasa)
function brsFumarolas(ctx, S, Fr, ex) {
  const P = BRS_PAL, s = S.R.s;
  for (let i = 0; i < 2; i++) {
    const base = brsNoTronco(S, Fr, 1.02 - i * 0.06, -0.55 - i * 0.28);
    if (ex && ex.fumo[i].ready) {
      const quente = (ex.heat[0] + ex.heat[1]) / 2, pts = catmullPts(ex.fumo[i].pts, 2);
      ctx.save();
      for (let j = 2; j < pts.length; j += 2) {
        const u = j / (pts.length - 1), r = (2.5 + u * (7 + 6 * quente + ex.sopro * 7)) * s;
        ctx.globalAlpha = (0.26 + 0.14 * quente) * (1 - u * 0.8);
        ctx.fillStyle = j % 4 ? '#8a827c' : '#a39a93'; circle(ctx, pts[j][0], pts[j][1], r); ctx.fill();
      }
      ctx.restore();
    }
    const up = [base[0] - Fr.ux * -9 * s + Fr.nx * -2 * s, base[1] - 9 * s];
    brsFill(ctx, [[base[0] - 6 * s, base[1] + 3 * s], [up[0] - 3 * s, up[1]], [up[0] + 3 * s, up[1] - 1 * s], [base[0] + 6 * s, base[1] + 3 * s]], P.crust, P.ink, 2 * s);
    brsFresta(ctx, [[up[0] - 2 * s, up[1] + 1], [up[0] + 2 * s, up[1]]], 1.2 * s, 0.9);
  }
}
// a cabeça raspada, afundada entre os ombros, e a placa de crosta da nuca até meio rosto (a fresta acesa no olho)
function brsCabeca(ctx, S, ex, heat) {
  const P = BRS_PAL, s = S.R.s, hr = S.R.hr, H = S.head, f = Math.sign(S.face) || 1, fa = Math.max(0.25, Math.abs(S.face));
  let ux = H[0] - S.neck[0], uy = H[1] - S.neck[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  const fx = -uy * f, fy = ux * f, At = (x, y) => [H[0] + fx * x * hr + ux * y * hr, H[1] + fy * x * hr + uy * y * hr];
  ctx.fillStyle = P.skin; circle(ctx, H[0], H[1], hr); ctx.fill();
  ctx.strokeStyle = P.ink; ctx.lineWidth = 2.8 * s; circle(ctx, H[0], H[1], hr); ctx.stroke();
  // o brilho do crânio raspado
  ctx.strokeStyle = P.skinHi; ctx.lineWidth = 2.2 * s; ctx.lineCap = 'round'; poly(ctx, [At(0.1 * fa, 0.86), At(0.42 * fa, 0.74), At(0.62 * fa, 0.52)]); ctx.stroke();
  // sobrancelha pesada, nariz largo, a boca fechada
  ctx.strokeStyle = P.ink; ctx.lineWidth = 2.6 * s; poly(ctx, [At(0.3 * fa, 0.18), At(0.92 * fa, 0.12)]); ctx.stroke();
  ctx.lineWidth = 1.6 * s; poly(ctx, [At(0.98 * fa, 0.06), At(1.1 * fa, -0.24), At(0.96 * fa, -0.32)]); ctx.stroke();
  ctx.lineWidth = 1.4 * s; poly(ctx, [At(0.56 * fa, -0.58), At(0.86 * fa, -0.56)]); ctx.stroke();
  // a placa de crosta: sobe do ombro de trás pela nuca e corta o rosto na diagonal até o olho (borda de rocha, em dente);
  // o alto da cabeça, a testa, o nariz e a boca ficam de fora, raspados
  const placa = [At(-1.3, -1.2), At(-1.12, -0.5), At(-1.02, -0.12), At(-0.8, -0.02), At(-0.66, -0.16), At(-0.42, 0.02), At(-0.2, -0.02),
    At(-0.02, 0.16), At(0.18 * fa, 0.1), At(0.36 * fa, 0.3), At(0.62 * fa, 0.26), At(0.8 * fa, 0.02), At(0.58 * fa, -0.28), At(0.3 * fa, -0.36),
    At(0.12 * fa, -0.6), At(-0.3, -0.95)];
  brsFill(ctx, placa, P.crust, P.ink, 2.2 * s);
  brsFill(ctx, [placa[3], placa[4], placa[5], placa[6], placa[7], At(-0.08, 0.02), At(-0.44, -0.12), At(-0.7, -0.26)], P.crustHi, null);
  ctx.strokeStyle = P.rim; ctx.lineWidth = 1.2 * s; poly(ctx, [placa[10], placa[11], placa[12]]); ctx.stroke();
  brsFresta(ctx, [At(-0.9, -0.36), At(-0.6, -0.5), At(-0.72, -0.82)], 1 * s, 0.55 + 0.45 * heat);
  brsFresta(ctx, [At(-0.12, -0.12), At(0.04, -0.38)], 0.9 * s, 0.5 + 0.4 * heat);
  // a fresta acesa no lugar do olho
  const E = At(0.42 * fa, 0.1);
  brsFresta(ctx, [[E[0] - fx * 4.5 * s, E[1] - fy * 4.5 * s + 1], [E[0] + fx * 4.5 * s, E[1] + fy * 4.5 * s - 1]], 2.2 * s, 1);
  brsBrilho(ctx, E, hr * 0.7, 0.6 + 0.4 * heat);
}

// ---------- HUD ----------
// os dois punhos sob o medidor: o miolo (pulsa em brasa), três placas em volta e o arco de esfriar
function brsHudPunho(ctx, cx, cy, K, n, grow, wait, t, quebra) {
  const P = BRS_PAL, r = 4.6 * K, R = 7.6 * K;
  const quente = n === 0, pul = quente ? 0.5 + 0.5 * Math.sin(t * 0.25) : 0;
  ctx.fillStyle = quente ? (pul > 0.5 ? P.hot : P.core) : P.deep; ctx.strokeStyle = P.ink; ctx.lineWidth = 2 * K;
  circle(ctx, cx, cy, r); ctx.fill(); ctx.stroke();
  if (quente) { ctx.fillStyle = P.white; circle(ctx, cx, cy, r * 0.38); ctx.fill(); }
  // três placas em volta (de baixo, girando): acesas as que existem
  for (let i = 0; i < 3; i++) {
    const a0 = Math.PI * 0.5 + i * TAU / 3 + 0.18, a1 = a0 + TAU / 3 - 0.36, on = i < n;
    ctx.beginPath(); ctx.arc(cx, cy, R, a0, a1); ctx.lineWidth = 5.2 * K; ctx.strokeStyle = P.ink; ctx.stroke();
    ctx.lineWidth = 3.4 * K; ctx.strokeStyle = on ? P.crustHi : 'rgba(80,70,64,0.35)'; ctx.stroke();
    if (on) { ctx.lineWidth = 1 * K; ctx.strokeStyle = P.rim; ctx.beginPath(); ctx.arc(cx, cy, R - 1.9 * K, a0, a1); ctx.stroke(); }
  }
  // o arco de esfriar (a próxima placa) ou a espera (braço quente que encostou)
  if (n < 3) {
    const k = wait > 0 ? 0 : clamp(grow / 80, 0, 1);
    if (k > 0.01) { ctx.beginPath(); ctx.arc(cx, cy, R + 3.6 * K, -Math.PI / 2, -Math.PI / 2 + TAU * k); ctx.lineWidth = 1.6 * K; ctx.strokeStyle = '#cfc4bb'; ctx.stroke(); }
    if (wait > 0) { ctx.beginPath(); ctx.arc(cx, cy, R + 3.6 * K, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(wait / 100, 0, 1)); ctx.lineWidth = 1.6 * K; ctx.strokeStyle = P.core; ctx.stroke(); }
  }
  if (quebra) { ctx.strokeStyle = `rgba(255,233,168,${quebra})`; ctx.lineWidth = 3 * K; circle(ctx, cx, cy, R + 5 * K * (1 - quebra)); ctx.stroke(); }
}

Object.assign(BRS_DEF.look, {
  attach: brsAttach,
  hudLabel(M, F) {
    if (!F.brsCr) return null;
    if (F.brsMoleT > 0) return { text: 'GUARDA MOLE', color: '#ff8f6b' };
    if (F.brsQT > 0) return { text: 'QUEBRA ×' + F.brsQN, color: BRS_PAL.white };
    const [a, b] = F.brsCr;
    if (!a && !b) return { text: 'EM BRASA', color: BRS_PAL.hot };
    if (!a) return { text: 'BRASA · CROSTA ' + b, color: '#ffcf8a' };
    if (!b) return { text: 'CROSTA ' + a + ' · BRASA', color: '#ffcf8a' };
    return { text: 'CROSTA ' + a + ' · ' + b, color: '#d9cfc8' };
  },
  hudDraw(ctx, M, F, B) {
    if (!F.brsCr) return;
    const K = B.K, esq = B.side === 0, t = M ? M.frame : 0, y = B.y + B.h + 14 * K;
    const x0 = esq ? B.x + 13 * K : B.x + B.w - 13 * K, passo = (esq ? 1 : -1) * 27 * K;
    ctx.save();
    ctx.fillStyle = 'rgba(13,10,9,0.78)';
    const px = esq ? B.x - 3 * K : B.x + B.w - 55 * K;
    ctx.fillRect(px, B.y + B.h + 3 * K, 58 * K, 22 * K);
    ctx.lineJoin = 'round';
    const q = F.brsQT > 0 ? F.brsQT / 50 : 0;
    // o da frente primeiro (à esquerda do jogador 1, à direita do jogador 2)
    for (let i = 0; i < 2; i++) brsHudPunho(ctx, x0 + passo * i, y, K, F.brsCr[i], F.brsGrow[i], F.brsWait[i], t, q);
    ctx.restore();
  },
  // atrás do corpo: as fumarolas, o laço da tsuna e as pedras de trás da órbita
  drawBack(ctx, S, view) {
    if (S.P[PX.vis] <= 0.01) return;
    const ex = brsExDe(view), Fr = brsTronco(S);
    ctx.save(); ctx.globalAlpha *= S.P[PX.vis];
    brsFumarolas(ctx, S, Fr, ex);
    brsLaco(ctx, S, Fr, ex);
    if (ex) brsOrbDraw(ctx, ex, S.R.s, false);
    ctx.restore();
  },
  // sobre o corpo (o braço de trás do traço já está desenhado): perna e braço de trás, perna da frente, torso, tsuna e cabeça
  drawBody(ctx, S, view) {
    const vis = S.P[PX.vis];
    if (vis <= 0.01) return;
    const ex = brsExDe(view), Fr = brsTronco(S), glow = clamp(S.P[PX.glow], 0, 1), heat = ex ? Math.max(ex.heat[0], ex.heat[1]) : 0;
    ctx.save(); ctx.globalAlpha *= vis;
    brsFioLuz(ctx, S, Fr, Math.max(glow, heat));
    brsPerna(ctx, S, 'kB', 'fB', true);
    brsBraco(ctx, S, ex, 1, glow, 0);
    brsPerna(ctx, S, 'kF', 'fF', false);
    brsTorso(ctx, S, Fr, Math.max(glow, heat));
    brsTsunaCorda(ctx, S, Fr);
    brsObsidianas(ctx, S, ex);
    brsCabeca(ctx, S, ex, Math.max(glow * 0.6, heat));
    ctx.restore();
  },
  // na frente do braço da frente: o braço de magma da frente, as lascas e gotas soltas, a pedra da entrada e a órbita
  drawFront(ctx, S, view) {
    const vis = S.P[PX.vis];
    if (vis <= 0.01) return;
    const ex = brsExDe(view), glow = clamp(S.P[PX.glow], 0, 1), big = clamp(S.P[PX.aux], 0, 1);
    ctx.save(); ctx.globalAlpha *= vis;
    brsBraco(ctx, S, ex, 0, glow, big);
    if (ex) {
      brsOrbDraw(ctx, ex, S.R.s, true);
      brsSoltosDraw(ctx, ex, S.R.s);
      brsRochaDraw(ctx, ex, view, S);
    }
    ctx.restore();
  },
});

// os pedregulhos em órbita (só no Assentar e no supremo): os de trás antes do corpo, os da frente depois
function brsOrbDraw(ctx, ex, s, frente) {
  if (ex.orbOn < 0.02 || !ex.orb.ready) return;
  ctx.save(); ctx.globalAlpha *= ex.orbOn;
  for (const q of ex.orb.items) {
    if ((q.depth > 0) !== frente) continue;
    const r = (5 + 2 * (q.i % 3)) * s * (0.8 + 0.2 * q.depth);
    const pts = [];
    for (let i = 0; i < 6; i++) { const a = q.a + i / 6 * TAU, j = 0.8 + 0.25 * Math.sin(q.i * 3 + i * 2); pts.push([q.x + Math.cos(a) * r * j, q.y + Math.sin(a) * r * j]); }
    brsFill(ctx, pts, q.depth > 0 ? BRS_PAL.crustHi : BRS_PAL.crust, BRS_PAL.ink, 1.8 * s);
    ctx.strokeStyle = BRS_PAL.rim; ctx.lineWidth = 1 * s; poly(ctx, [pts[2], pts[3], pts[4]]); ctx.stroke();
  }
  ctx.restore();
}
// as lascas e as gotas soltas no mundo
function brsSoltosDraw(ctx, ex, s) {
  for (const L of ex.lascas) {
    if (!L.on) continue;
    const a = clamp((L.life - L.t) / 0.25, 0, 1), r = L.s;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(L.x, L.y); ctx.rotate(L.a);
    const fill = L.kind === 1 ? BRS_PAL.obs : BRS_PAL.crust, pts = [[-r, -r * 0.5], [r * 0.2, -r * 0.8], [r, -r * 0.1], [r * 0.4, r * 0.7], [-r * 0.7, r * 0.5]];
    brsFill(ctx, pts, fill, BRS_PAL.ink, 1.4);
    poly(ctx, [pts[0], pts[1], [0, 0]]); ctx.closePath(); ctx.fillStyle = L.kind === 1 ? BRS_PAL.obsHi : BRS_PAL.crustHi; ctx.fill();
    if (L.kind !== 2 && L.t < 0.35) { ctx.strokeStyle = BRS_PAL.core; ctx.lineWidth = 1.2; poly(ctx, [pts[3], pts[4]]); ctx.stroke(); }
    ctx.restore();
  }
  for (const G of ex.gotas) {
    if (!G.on) continue;
    if (G.chao) {
      // a gota espalhada no chão, escurecendo em 20 quadros
      const k = clamp(G.t / 0.35, 0, 1), w = G.s * (2 + k * 1.6);
      ctx.fillStyle = k < 0.6 ? BRS_PAL.core : BRS_PAL.deep; ctx.strokeStyle = BRS_PAL.ink; ctx.lineWidth = 1.2;
      ctx.save(); ctx.globalAlpha *= 1 - clamp((G.t - 0.35) / 0.25, 0, 1);
      ctx.beginPath(); ctx.ellipse(G.x, -0.5, w, w * 0.28, 0, 0, TAU); ctx.fill(); ctx.stroke(); ctx.restore();
      continue;
    }
    // a gota caindo estica com a velocidade
    const st = clamp(G.vy / 900, 0, 1.6);
    ctx.fillStyle = BRS_PAL.core; ctx.strokeStyle = BRS_PAL.ink; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.ellipse(G.x, G.y, G.s * s, G.s * s * (1 + st), Math.atan2(G.vy, G.vx || 0.001) - Math.PI / 2, 0, TAU); ctx.fill(); ctx.stroke();
  }
}
// a pedra de crosta da entrada: cobre o corpo encolhido até rachar (as frestas acendem antes)
function brsRochaDraw(ctx, ex, view, S) {
  const F = ex.F;
  if (!F || F.anim !== 'intro' || F.af >= 40 || !ex.rocha) return;
  const s = S.R.s, x = ex.rocha.x, k = clamp(F.af / 38, 0, 1), R = 62 * s;
  const pts = [];
  for (let i = 0; i <= 12; i++) { const a = Math.PI + i / 12 * Math.PI, j = 0.9 + 0.12 * Math.sin(i * 2.3); pts.push([x + Math.cos(a) * R * 1.15 * j, Math.sin(a) * R * j]); }
  brsFill(ctx, pts, BRS_PAL.crust, BRS_PAL.ink, 3.4 * s);
  brsFill(ctx, pts.slice(1, 6).concat([[x - R * 0.2, -R * 0.4]]), BRS_PAL.crustHi, null);
  const a = 0.3 + 0.7 * k, treme = k > 0.7 ? Math.sin(F.af * 2.3) * 2 * s : 0;
  brsFresta(ctx, [[x - 20 * s + treme, -R * 0.95], [x - 6 * s, -R * 0.5], [x - 18 * s, -R * 0.2], [x - 4 * s, -4]], 2 * s * (0.6 + k), a);
  brsFresta(ctx, [[x + 24 * s, -R * 0.8], [x + 12 * s, -R * 0.4], [x + 26 * s, -R * 0.1]], 1.6 * s * (0.6 + k), a * 0.8);
  if (k > 0.6) brsBrilho(ctx, [x, -R * 0.5], R * 1.4, (k - 0.6) * 2);
}

// a manopla genérica de draw.js fica de fora: este lutador desenha os punhos de magma (rig.weaponCfg.lvOwn)
const brsBaseGauntlet = drawGauntlet;
drawGauntlet = function (ctx, e, h, R, glow, t, back) {
  if (R && R.weaponCfg && R.weaponCfg.lvOwn) return;
  brsBaseGauntlet(ctx, e, h, R, glow, t, back);
};
