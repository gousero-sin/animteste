// Desenho do Ninja da Sombra (motor 4.0): o corpo continua o traço preto do boneco; a identidade fica nos detalhes.
// Kunai de verdade na mão (lâmina em folha com fio e nervura, cabo enrolado na fita, argola no fim), duas kunais
// enfiadas na faixa das costas e um coldre na coxa, shuriken na faixa da cintura, máscara de pano sobre a boca, faixa
// da testa com placa de aço e o nó atrás (as pontas são pano físico em ninja.js), cachecol enrolado no pescoço,
// ataduras nos antebraços (a ponta solta da frente é corda com física) e perneiras amarradas nas canelas.
// As mesmas peças desenham a kunai arremessada, a da corrente e os clones de sombra (fx/ninja.js).
'use strict';

const NJ_PAL = {
  ink: '#0b0f0e', cloth: '#0f2b27', clothHi: '#1d4a43', band: '#102824',
  accent: '#16c79a', accentHi: '#8af7d8', accentLo: '#0b6e56',
  steel: '#9aaeb0', steelHi: '#eefcf8', steelLo: '#47555a', edge: '#d4fff2',
  grip: '#0a1d1a', cord: '#18c99c', wrap: '#cfd4c8', wrapLo: '#6f756c', wrapLine: 'rgba(52,58,50,0.6)',
  shin: '#1a443d', shinLine: '#2fae8e',
};
const NJ_SHADOW_RGB = '40,230,180';
const NJ_WRAP_N = 6, NJ_WRAP_LEN = 34;   // ponta solta da atadura da frente (corda)
const NJ_TELEPORT = 140;                 // salto de posição que conta como teleporte (a corda recomeça)

const njMix = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];

// referencial do tronco (u: do quadril ao pescoço; n: para onde ele olha)
function njFrame(S) {
  const f = Math.sign(S.face) || 1, fa = Math.abs(S.face);
  let ux = S.neck[0] - S.hip[0], uy = S.neck[1] - S.hip[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  return { f, fa, ux, uy, nx: -uy * f, ny: ux * f };
}
// referencial da cabeça (u: do pescoço para o alto da cabeça)
function njHeadFrame(S) {
  const f = Math.sign(S.face) || 1, fa = Math.abs(S.face);
  let ux = S.head[0] - S.neck[0], uy = S.head[1] - S.neck[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  return { f, fa, ux, uy, nx: -uy * f, ny: ux * f };
}

// traço de pano com contorno de tinta
function njStroke(ctx, segs, fill, ink = 2.4) {
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = NJ_PAL.ink;
  for (const [pts, w] of segs) { ctx.lineWidth = w + ink; poly(ctx, pts); ctx.stroke(); }
  ctx.strokeStyle = fill;
  for (const [pts, w] of segs) { ctx.lineWidth = w; poly(ctx, pts); ctx.stroke(); }
}

// ---------- armas ----------
// kunai: (gx, gy) é o ponto da empunhadura, (ux, uy) aponta para a ponta, len vai da empunhadura à ponta.
// o.ribbon: fita amarrada na argola (kunai voando), com o tempo o.t para ondular
function njDrawKunai(ctx, gx, gy, ux, uy, len, s, o = {}) {
  const nx = -uy, ny = ux;
  const P = (a, b) => [gx + ux * a + nx * b, gy + uy * a + ny * b];
  const b0 = 7 * s, bw = (o.w || 6.8) * s, L = Math.max(len, b0 + 8 * s), sw = b0 + (L - b0) * 0.3;
  ctx.save();
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (o.ribbon) {
    const t = o.t || 0, pts = [];
    for (let i = 0; i < 7; i++) pts.push(P(-17 * s - i * 7 * s, Math.sin(t * 0.55 + i * 0.9) * (1.2 + i * 1.1) * s));
    ctx.fillStyle = NJ_PAL.accentLo; taper(ctx, pts, 5.2 * s, 1.4 * s); ctx.fill();
    ctx.fillStyle = NJ_PAL.accent; taper(ctx, pts, 3.4 * s, 0.6 * s); ctx.fill();
  }
  // argola
  const r = P(-13.5 * s, 0);
  ctx.strokeStyle = NJ_PAL.ink; ctx.lineWidth = 3.8 * s; circle(ctx, r[0], r[1], 4.4 * s); ctx.stroke();
  ctx.strokeStyle = NJ_PAL.steel; ctx.lineWidth = 1.7 * s; circle(ctx, r[0], r[1], 4.4 * s); ctx.stroke();
  // cabo enrolado na fita
  ctx.fillStyle = NJ_PAL.grip; ctx.strokeStyle = NJ_PAL.ink; ctx.lineWidth = 1.1;
  poly(ctx, [P(-9.5 * s, 2.5 * s), P(6 * s, 2.5 * s), P(6 * s, -2.5 * s), P(-9.5 * s, -2.5 * s)]); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = o.cord || NJ_PAL.cord; ctx.lineWidth = 1.35 * s;
  for (let a = -8; a <= 3; a += 3.6) { poly(ctx, [P(a * s, 2.4 * s), P((a + 2.6) * s, -2.4 * s)]); ctx.stroke(); }
  // colar
  ctx.strokeStyle = NJ_PAL.ink; ctx.lineWidth = 3.4 * s; poly(ctx, [P(6.4 * s, 4.6 * s), P(6.4 * s, -4.6 * s)]); ctx.stroke();
  ctx.strokeStyle = NJ_PAL.steelLo; ctx.lineWidth = 1.8 * s; poly(ctx, [P(6.4 * s, 4 * s), P(6.4 * s, -4 * s)]); ctx.stroke();
  if (o.sheathed) { ctx.restore(); return; }
  // lâmina em folha: lado da sombra, lado da luz, nervura e o fio brilhando
  ctx.fillStyle = NJ_PAL.steelLo; ctx.strokeStyle = NJ_PAL.ink; ctx.lineWidth = 1.4;
  poly(ctx, [P(b0, bw * 0.42), P(sw, bw), P(L, 0), P(sw, -bw), P(b0, -bw * 0.42)]); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = NJ_PAL.steel;
  poly(ctx, [P(b0, 0), P(b0, bw * 0.38), P(sw, bw * 0.9), P(L - 1 * s, 0)]); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = NJ_PAL.steelHi; ctx.lineWidth = 1 * s;
  poly(ctx, [P(b0 + 1 * s, 0), P(L - 3 * s, 0)]); ctx.stroke();
  ctx.strokeStyle = o.edge || NJ_PAL.edge; ctx.lineWidth = 1.1 * s;
  poly(ctx, [P(sw, bw * 0.92), P(L, 0)]); ctx.stroke();
  ctx.restore();
}

// shuriken de quatro pontas com o furo no meio
function njDrawShuriken(ctx, x, y, r, rot, alpha = 1) {
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(x, y); ctx.rotate(rot);
  ctx.beginPath();
  for (let i = 0; i < 4; i++) {
    const a = i * Math.PI / 2, b = a + Math.PI / 4;
    const tip = [Math.cos(a) * r, Math.sin(a) * r], mid = [Math.cos(b) * r * 0.3, Math.sin(b) * r * 0.3];
    if (i === 0) ctx.moveTo(tip[0], tip[1]); else ctx.lineTo(tip[0], tip[1]);
    ctx.lineTo(mid[0], mid[1]);
  }
  ctx.closePath();
  ctx.fillStyle = NJ_PAL.steelLo; ctx.fill();
  ctx.strokeStyle = NJ_PAL.ink; ctx.lineWidth = 1.2; ctx.lineJoin = 'round'; ctx.stroke();
  ctx.strokeStyle = NJ_PAL.steelHi; ctx.lineWidth = 0.9;
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; poly(ctx, [[Math.cos(a) * r * 0.25, Math.sin(a) * r * 0.25], [Math.cos(a) * r * 0.86, Math.sin(a) * r * 0.86]]); ctx.stroke(); }
  ctx.fillStyle = NJ_PAL.ink; circle(ctx, 0, 0, r * 0.17); ctx.fill();
  ctx.restore();
}

// ---------- roupa ----------
// atadura no antebraço: faixa clara de linho, com as voltas na diagonal
function njArmWrap(ctx, S, e, h, back) {
  const R = S.R, s = R.s, a = njMix(S[e], S[h], 0.3), b = njMix(S[e], S[h], 0.96);
  njStroke(ctx, [[[a, b], R.lw * 1.04]], back ? NJ_PAL.wrapLo : NJ_PAL.wrap, 2.2);
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, nx = -uy, ny = ux, w = R.lw * 0.5;
  ctx.lineCap = 'butt'; ctx.strokeStyle = NJ_PAL.wrapLine; ctx.lineWidth = 1.1;
  for (let i = 1; i <= 5; i++) {
    const c = njMix(a, b, i / 6);
    poly(ctx, [[c[0] + nx * w - ux * 2.6 * s, c[1] + ny * w - uy * 2.6 * s], [c[0] - nx * w + ux * 2.6 * s, c[1] - ny * w + uy * 2.6 * s]]); ctx.stroke();
  }
}

// perneira: pano verde-escuro amarrado na canela, com o laço em X
function njShin(ctx, S, kn, ft, back) {
  const R = S.R, s = R.s, a = njMix(S[kn], S[ft], 0.36), b = njMix(S[kn], S[ft], 0.9);
  njStroke(ctx, [[[a, b], R.lw * 1.02]], back ? NJ_PAL.cloth : NJ_PAL.shin, 2.2);
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, nx = -uy, ny = ux, w = R.lw * 0.44;
  ctx.lineCap = 'round'; ctx.strokeStyle = back ? NJ_PAL.accentLo : NJ_PAL.shinLine; ctx.lineWidth = 1.3 * s;
  for (let i = 0; i < 3; i++) {
    const c0 = njMix(a, b, 0.14 + i * 0.28), c1 = njMix(a, b, 0.3 + i * 0.28);
    poly(ctx, [[c0[0] + nx * w, c0[1] + ny * w], [c1[0] - nx * w, c1[1] - ny * w]]); ctx.stroke();
    poly(ctx, [[c0[0] - nx * w, c0[1] - ny * w], [c1[0] + nx * w, c1[1] + ny * w]]); ctx.stroke();
  }
  // amarração no tornozelo
  ctx.strokeStyle = NJ_PAL.ink; ctx.lineWidth = 2.6 * s; ctx.lineCap = 'butt';
  poly(ctx, [[b[0] + nx * w * 1.15, b[1] + ny * w * 1.15], [b[0] - nx * w * 1.15, b[1] - ny * w * 1.15]]); ctx.stroke();
}

// colete justo, gola cruzada e a costura de sombra nas costas
function njTorso(ctx, S) {
  const R = S.R, s = R.s, F = njFrame(S);
  const a = njMix(S.neck, S.hip, 0.1), b = njMix(S.neck, S.hip, 0.8);
  ctx.lineCap = 'round';
  ctx.strokeStyle = NJ_PAL.cloth; ctx.lineWidth = R.tw * 0.86; poly(ctx, [a, b]); ctx.stroke();
  // lado da luz (frente do peito)
  ctx.strokeStyle = NJ_PAL.clothHi; ctx.lineWidth = R.tw * 0.24;
  poly(ctx, [[a[0] + F.nx * R.tw * 0.24, a[1] + F.ny * R.tw * 0.24], [b[0] + F.nx * R.tw * 0.22, b[1] + F.ny * R.tw * 0.22]]); ctx.stroke();
  // gola cruzada (lapela em V)
  const v = njMix(S.neck, S.hip, 0.42), w = R.tw * 0.42;
  ctx.strokeStyle = NJ_PAL.accentLo; ctx.lineWidth = 2.2 * s;
  poly(ctx, [[a[0] - F.nx * w, a[1] - F.ny * w], v]); ctx.stroke();
  poly(ctx, [[a[0] + F.nx * w, a[1] + F.ny * w], [v[0] - F.nx * 1.5 * s, v[1] - F.ny * 1.5 * s]]); ctx.stroke();
  // costura de sombra nas costas
  ctx.strokeStyle = NJ_PAL.accent; ctx.lineWidth = 1.4 * s;
  poly(ctx, [[a[0] - F.nx * R.tw * 0.36 - F.ux * 6 * s, a[1] - F.ny * R.tw * 0.36 - F.uy * 6 * s], [b[0] - F.nx * R.tw * 0.36, b[1] - F.ny * R.tw * 0.36]]); ctx.stroke();
}

// faixa da cintura (obi) com a shuriken presa na frente
function njBelt(ctx, S, t) {
  const R = S.R, s = R.s, F = njFrame(S);
  const c = [S.hip[0] + F.ux * 8 * s, S.hip[1] + F.uy * 8 * s], hw = R.tw * 0.66;
  const band = [[c[0] - F.nx * hw, c[1] - F.ny * hw], [c[0] + F.nx * hw, c[1] + F.ny * hw]];
  ctx.lineCap = 'butt';
  ctx.strokeStyle = NJ_PAL.ink; ctx.lineWidth = 9.6 * s; poly(ctx, band); ctx.stroke();
  ctx.strokeStyle = NJ_PAL.band; ctx.lineWidth = 7.2 * s; poly(ctx, band); ctx.stroke();
  ctx.strokeStyle = NJ_PAL.accent; ctx.lineWidth = 1.2 * s;
  for (const k of [-2.4, 2.4]) poly(ctx, [[band[0][0] + F.ux * k * s, band[0][1] + F.uy * k * s], [band[1][0] + F.ux * k * s, band[1][1] + F.uy * k * s]]), ctx.stroke();
  if (F.fa > 0.3) {
    const sp = [c[0] + F.nx * hw * 0.4, c[1] + F.ny * hw * 0.4];
    njDrawShuriken(ctx, sp[0], sp[1], 6 * s * (0.55 + 0.45 * F.fa), 0.3 + Math.sin(t * 0.02) * 0.05);
  }
}

// coldre na coxa da frente, com dois cabos de kunai e as argolas para fora
function njHolster(ctx, S) {
  const R = S.R, s = R.s, hip = S.hip, k = S.kF, F = njFrame(S);
  const dx = k[0] - hip[0], dy = k[1] - hip[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
  let nx = -uy, ny = ux;
  if (nx * F.nx + ny * F.ny < 0) { nx = -nx; ny = -ny; }   // n aponta para a frente do corpo
  const w = R.lw * 0.62;
  ctx.lineCap = 'butt';
  for (const u of [0.34, 0.6]) {
    const c = njMix(hip, k, u);
    ctx.strokeStyle = NJ_PAL.ink; ctx.lineWidth = 4 * s;
    poly(ctx, [[c[0] + nx * w, c[1] + ny * w], [c[0] - nx * w, c[1] - ny * w]]); ctx.stroke();
    ctx.strokeStyle = NJ_PAL.clothHi; ctx.lineWidth = 2.2 * s; ctx.stroke();
  }
  // os dois cabos saindo do coldre, inclinados para trás
  for (const [j, off] of [[0, -0.15], [1, 0.25]]) {
    const base = njMix(hip, k, 0.3 + j * 0.05), ax = -ux * 0.86 - nx * (0.5 + off), ay = -uy * 0.86 - ny * (0.5 + off), al = Math.hypot(ax, ay) || 1;
    const bx = base[0] - nx * w * 0.2, by = base[1] - ny * w * 0.2;
    njDrawKunai(ctx, bx, by, -ax / al, -ay / al, 20 * s, s * 0.62, { sheathed: true });
  }
  // a bolsa por cima das lâminas
  const p0 = njMix(hip, k, 0.3), p1 = njMix(hip, k, 0.62), pw = w * 0.95;
  ctx.fillStyle = NJ_PAL.band; ctx.strokeStyle = NJ_PAL.ink; ctx.lineWidth = 1.4; ctx.lineJoin = 'round';
  poly(ctx, [[p0[0] - nx * pw * 0.2, p0[1] - ny * pw * 0.2], [p0[0] + nx * pw, p0[1] + ny * pw], [p1[0] + nx * pw * 0.8, p1[1] + ny * pw * 0.8], [p1[0] - nx * pw * 0.2, p1[1] - ny * pw * 0.2]]);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = NJ_PAL.accentLo; ctx.lineWidth = 1.2;
  poly(ctx, [njMix(p0, p1, 0.18).map((v, i) => v + (i ? ny : nx) * pw * 0.35), njMix(p0, p1, 0.85).map((v, i) => v + (i ? ny : nx) * pw * 0.3)]); ctx.stroke();
}

// cachecol enrolado no pescoço (a ponta longa é pano físico)
function njCollar(ctx, S) {
  const R = S.R, s = R.s, F = njFrame(S);
  const a = njMix(S.neck, S.head, 0.2), b = njMix(S.neck, S.hip, 0.08);
  njStroke(ctx, [[[a, b], R.tw + 7 * s]], NJ_PAL.cloth, 2.2);
  ctx.lineCap = 'round'; ctx.strokeStyle = NJ_PAL.clothHi; ctx.lineWidth = 2.6 * s;
  const w = (R.tw + 7 * s) * 0.42;
  for (const u of [0.32, 0.72]) {
    const c = njMix(a, b, u);
    poly(ctx, [[c[0] - F.nx * w + F.ux * 2 * s, c[1] - F.ny * w + F.uy * 2 * s], [c[0] + F.nx * w - F.ux * 1.5 * s, c[1] + F.ny * w - F.uy * 1.5 * s]]); ctx.stroke();
  }
  // o nó do cachecol atrás do pescoço
  const kx = S.neck[0] - F.nx * (R.tw * 0.5 + 3 * s), ky = S.neck[1] - F.ny * (R.tw * 0.5 + 3 * s);
  ctx.fillStyle = NJ_PAL.cloth; ctx.strokeStyle = NJ_PAL.ink; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.ellipse(kx, ky, 4.6 * s, 3.6 * s, Math.atan2(F.ny, F.nx), 0, TAU); ctx.fill(); ctx.stroke();
}

// cabeça: máscara de pano sobre a boca, olho estreito, faixa da testa com a placa de aço e o nó atrás
function njHead(ctx, S, t) {
  const R = S.R, s = R.s, hr = R.hr, H = njHeadFrame(S), C = S.head;
  const k = Math.max(0.22, H.fa);
  const at = (a, b) => [C[0] + H.nx * a * hr + H.ux * b * hr, C[1] + H.ny * a * hr + H.uy * b * hr];
  ctx.save();
  circle(ctx, C[0], C[1], hr + 0.6); ctx.clip();
  // máscara: da ponte do nariz para baixo, mais alta na frente
  ctx.fillStyle = NJ_PAL.accent;
  poly(ctx, [at(-1.5, -0.02), at(1.5, -0.2), at(1.5, -1.6), at(-1.5, -1.6)]); ctx.closePath(); ctx.fill();
  ctx.fillStyle = NJ_PAL.accentLo;
  poly(ctx, [at(-1.5, -0.5), at(-0.3, -0.62), at(-0.3, -1.6), at(-1.5, -1.6)]); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = NJ_PAL.accentLo; ctx.lineWidth = 1.5 * s; ctx.lineCap = 'round';
  poly(ctx, [at(0.05, -0.46), at(0.6, -0.54), at(1.3, -0.52)]); ctx.stroke();
  poly(ctx, [at(0.2, -0.74), at(1.3, -0.8)]); ctx.stroke();
  ctx.strokeStyle = NJ_PAL.accentHi; ctx.lineWidth = 1.3 * s;
  poly(ctx, [at(-0.2, -0.06), at(1.5, -0.2)]); ctx.stroke();
  // faixa da testa
  ctx.fillStyle = NJ_PAL.band;
  poly(ctx, [at(-1.5, 0.28), at(1.5, 0.24), at(1.5, 0.62), at(-1.5, 0.66)]); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = NJ_PAL.accent; ctx.lineWidth = 1.1 * s;
  poly(ctx, [at(-1.5, 0.3), at(1.5, 0.26)]); ctx.stroke();
  poly(ctx, [at(-1.5, 0.64), at(1.5, 0.6)]); ctx.stroke();
  // olho: amêndoa clara, com o canto de fora levantado (olhar de quem já escolheu o alvo)
  const blink = Math.sin(t * 0.045 + 0.7) > 0.985 ? 0.25 : 1;
  const E = at(0.5 * k, 0.06), eh = 0.12 * hr * blink, ew = 0.3 * hr * k;
  const e0 = [E[0] - H.nx * ew - H.ux * eh * 0.3, E[1] - H.ny * ew - H.uy * eh * 0.3], e1 = [E[0] + H.nx * ew + H.ux * eh * 0.9, E[1] + H.ny * ew + H.uy * eh * 0.9];
  ctx.fillStyle = `rgba(${NJ_SHADOW_RGB},0.35)`;
  ctx.beginPath(); ctx.ellipse(E[0], E[1], ew * 1.7, Math.max(1, eh * 2.4), Math.atan2(H.ny, H.nx), 0, TAU); ctx.fill();
  ctx.fillStyle = '#effff9';
  ctx.beginPath(); ctx.moveTo(e0[0], e0[1]);
  ctx.quadraticCurveTo(E[0] + H.ux * eh * 1.6, E[1] + H.uy * eh * 1.6, e1[0], e1[1]);
  ctx.quadraticCurveTo(E[0] - H.ux * eh * 1.1, E[1] - H.uy * eh * 1.1, e0[0], e0[1]);
  ctx.fill();
  if (blink > 0.5) { ctx.fillStyle = NJ_PAL.ink; circle(ctx, E[0] + H.nx * ew * 0.3, E[1] + H.ny * ew * 0.3, eh * 0.8); ctx.fill(); }
  ctx.restore();
  // placa de aço na frente da faixa (gira com a cabeça; some de costas)
  if (H.fa > 0.3) {
    const pc = at(0.66 * k, 0.45), pw = 0.36 * hr * k, ph = 0.2 * hr;
    const corner = (a, b) => [pc[0] + H.nx * a + H.ux * b, pc[1] + H.ny * a + H.uy * b];
    ctx.fillStyle = NJ_PAL.steel; ctx.strokeStyle = NJ_PAL.ink; ctx.lineWidth = 1.3; ctx.lineJoin = 'round';
    poly(ctx, [corner(-pw, ph), corner(pw, ph), corner(pw, -ph), corner(-pw, -ph)]); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = NJ_PAL.steelHi; ctx.lineWidth = 1;
    poly(ctx, [corner(-pw * 0.8, ph * 0.55), corner(pw * 0.8, ph * 0.55)]); ctx.stroke();
    // marca gravada: losango da sombra
    ctx.strokeStyle = NJ_PAL.steelLo; ctx.lineWidth = 1.2;
    poly(ctx, [corner(0, ph * 0.6), corner(pw * 0.35, 0), corner(0, -ph * 0.6), corner(-pw * 0.35, 0)]); ctx.closePath(); ctx.stroke();
    ctx.fillStyle = NJ_PAL.ink;
    for (const a of [-0.78, 0.78]) { const r = corner(pw * a, 0); circle(ctx, r[0], r[1], 0.9 * s); ctx.fill(); }
  }
  // nó atrás da cabeça (as pontas saem dele): duas abas em laço
  const kn = at(-1.02, 0.44);
  ctx.fillStyle = NJ_PAL.accent; ctx.strokeStyle = NJ_PAL.ink; ctx.lineWidth = 1.2; ctx.lineJoin = 'round';
  for (const d of [-1, 1]) {
    const tip = [kn[0] - H.nx * 5 * s + H.ux * d * 6 * s, kn[1] - H.ny * 5 * s + H.uy * d * 6 * s];
    const w = [-H.ux * d * 1.5 * s, -H.uy * d * 1.5 * s];
    poly(ctx, [kn, [tip[0] + H.nx * 2.2 * s + w[0], tip[1] + H.ny * 2.2 * s + w[1]], [tip[0] - H.nx * 2.2 * s, tip[1] - H.ny * 2.2 * s]]); ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  ctx.fillStyle = NJ_PAL.band; circle(ctx, kn[0], kn[1], 2.6 * s); ctx.fill(); ctx.stroke();
}

// kunais enfiadas na faixa das costas, com as argolas para cima (desenhadas atrás do corpo)
function njBackKunai(ctx, S) {
  const R = S.R, s = R.s, F = njFrame(S);
  const c = [S.hip[0] + F.ux * 8 * s - F.nx * R.tw * 0.5, S.hip[1] + F.uy * 8 * s - F.ny * R.tw * 0.5];
  for (const [ang, off] of [[0.55, -2], [0.85, 3]]) {
    // a lâmina desce para trás, o cabo sobe para fora da faixa
    const dx = -F.ux * Math.cos(ang) - F.nx * Math.sin(ang), dy = -F.uy * Math.cos(ang) - F.ny * Math.sin(ang);
    njDrawKunai(ctx, c[0] + F.ux * off * s - dx * 6 * s, c[1] + F.uy * off * s - dy * 6 * s, dx, dy, 24 * s, s * 0.66, { w: 5.6 });
  }
}

// a kunai da mão, por cima da adaga genérica (a hitbox continua a de swBase/swTip)
function njHandKunai(ctx, S, view) {
  if (!S.swTip || !S.swBase) return;
  const s = S.R.s, b = S.swBase, dx = S.swTip[0] - b[0], dy = S.swTip[1] - b[1], L = Math.hypot(dx, dy);
  if (L < 4) return;
  njDrawKunai(ctx, b[0], b[1], dx / L, dy / L, L, s, { w: 7.2 });
  // o punho fechado no cabo
  ctx.fillStyle = BODY_COLORS[view.slot] || NJ_PAL.ink;
  circle(ctx, b[0], b[1], S.R.lw * 0.6); ctx.fill();
}

// a ponta solta da atadura da frente (corda)
function njDrawWrapTail(ctx, view) {
  const X = view.extra;
  if (!X || !X.wrap || !X.wrap.ready) return;
  const s = view.R.s, pts = catmullPts(X.wrap.pts, 2);
  ctx.fillStyle = NJ_PAL.ink; taper(ctx, pts, 6.6 * s, 2.6 * s); ctx.fill();
  ctx.fillStyle = NJ_PAL.wrap; taper(ctx, pts, 4.4 * s, 1 * s); ctx.fill();
}

// aparelho: a atadura solta (corda). O `attach` roda antes de a vista existir por inteiro: a corda nasce no 1º passo
function njAttach() {
  let time = 0, last = null;
  const X = {
    wrap: null,
    step(F, T, S, live) {
      if (typeof PhysRope === 'undefined') return;
      if (!X.wrap) X.wrap = new PhysRope(NJ_WRAP_N, NJ_WRAP_LEN * S.R.s, { grav: 620, damp: 0.955, floor: -2 });
      if (live) time += DT;
      const a = njMix(S.eF, S.hF, 0.84), f = Math.sign(S.face) || 1;
      if (last && Math.hypot(a[0] - last[0], a[1] - last[1]) > NJ_TELEPORT) X.wrap.reset(a[0], a[1]);
      last = a;
      X.wrap.step(a, null, live);
      if (live) X.wrap.kick(a[0], a[1], -f * (60 + Math.sin(time * 6) * 50), -20 + Math.sin(time * 9) * 30, 80);
    },
    hit(e, dmg) { if (X.wrap) X.wrap.kick(e.px, e.py, (e.dir || 1) * dmg * 10, -dmg * 4, 160); },
  };
  return X;
}

// silhueta de sombra (clones, cinemática): o boneco em tinta com a borda verde, as pontas da faixa ao vento,
// a kunai na mão e os pés se desfazendo em fumaça. S vem do solvePose (sem física)
function njDrawShadowFigure(ctx, S, alpha, t) {
  if (alpha <= 0.01) return;
  const R = S.R, s = R.s, f = Math.sign(S.face) || 1;
  ctx.save();
  // borda de luz verde
  const Rr = Object.assign({}, R, { lw: R.lw + 5 * s, tw: R.tw + 5 * s, hr: R.hr + 2.4 * s });
  drawFigure(ctx, Object.assign({}, S, { R: Rr }), `rgb(${NJ_SHADOW_RGB})`, alpha * 0.32);
  drawFrontArm(ctx, Object.assign({}, S, { R: Rr }), `rgb(${NJ_SHADOW_RGB})`, alpha * 0.32);
  // pontas da faixa da testa
  const H = njHeadFrame(S), kn = [S.head[0] - H.nx * R.hr * 0.9 + H.ux * R.hr * 0.4, S.head[1] - H.ny * R.hr * 0.9 + H.uy * R.hr * 0.4];
  ctx.globalAlpha = alpha;
  for (const [len, ph, w] of [[70, 0, 6], [52, 1.7, 4.6]]) {
    const pts = [];
    for (let i = 0; i <= 6; i++) pts.push([kn[0] - f * len * s * i / 6, kn[1] + i * 3 * s + Math.sin(t * 9 + ph + i * 0.9) * i * 1.6 * s]);
    ctx.fillStyle = '#0b1513'; taper(ctx, pts, w * s, 1 * s); ctx.fill();
  }
  drawFigure(ctx, S, '#0b1513', alpha);
  drawFrontArm(ctx, S, '#0b1513', alpha);
  ctx.globalAlpha = alpha;
  if (S.swTip && S.swBase) {
    const dx = S.swTip[0] - S.swBase[0], dy = S.swTip[1] - S.swBase[1], L = Math.hypot(dx, dy) || 1;
    njDrawKunai(ctx, S.swBase[0], S.swBase[1], dx / L, dy / L, L, s, { edge: `rgb(${NJ_SHADOW_RGB})` });
  }
  // olho aceso
  const E = [S.head[0] + H.nx * R.hr * 0.45 + H.ux * R.hr * 0.1, S.head[1] + H.ny * R.hr * 0.45 + H.uy * R.hr * 0.1];
  ctx.strokeStyle = `rgba(${NJ_SHADOW_RGB},1)`; ctx.lineWidth = 2.4 * s; ctx.lineCap = 'round';
  poly(ctx, [[E[0] - H.nx * 4 * s, E[1] - H.ny * 4 * s], [E[0] + H.nx * 5 * s, E[1] + H.ny * 5 * s - 1.5 * s]]); ctx.stroke();
  // os pés se desfazem em fiapos de tinta, para trás
  for (const ft of [S.fF, S.fB]) {
    for (let i = 0; i < 4; i++) {
      const u = (t * 2.2 + i * 0.25) % 1;
      ctx.globalAlpha = alpha * (1 - u) * 0.7;
      ctx.fillStyle = '#0b1513';
      ctx.beginPath(); ctx.ellipse(ft[0] - f * (6 + u * 46) * s, ft[1] - (4 + u * 22) * s, (7 - u * 4) * s, (4 - u * 2) * s, 0, 0, TAU); ctx.fill();
    }
  }
  ctx.restore();
}

Object.assign(CHAR_DEFS.ninja.look, {
  attach: njAttach,
  drawBack(ctx, S) {
    ctx.save(); ctx.globalAlpha = S.P[PX.vis];
    njBackKunai(ctx, S);
    ctx.restore();
  },
  drawBody(ctx, S, view) {
    ctx.save(); ctx.globalAlpha = S.P[PX.vis];
    njArmWrap(ctx, S, 'eB', 'hB', true);
    njShin(ctx, S, 'kB', 'fB', true);
    njShin(ctx, S, 'kF', 'fF', false);
    njTorso(ctx, S);
    njBelt(ctx, S, view.t);
    njHolster(ctx, S);
    njCollar(ctx, S);
    njHead(ctx, S, view.t);
    ctx.restore();
  },
  drawFront(ctx, S, view) {
    ctx.save(); ctx.globalAlpha = S.P[PX.vis];
    njArmWrap(ctx, S, 'eF', 'hF', false);
    njDrawWrapTail(ctx, view);
    njHandKunai(ctx, S, view);
    ctx.restore();
  },
});
