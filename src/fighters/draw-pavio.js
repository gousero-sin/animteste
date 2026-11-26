// The Ember Crucible — Hanabi, a Artífice da Pólvora: desenho do corpo, casaco happi, polainas, hachimaki, tubos de
// bambu nas costas, tubo-morteiro portátil (look.drawSpear), Corda de Pavio de 12 nós com a estrela de fogo caminhando
// e HUD do Pavio Aceso + Sais Metálicos. Compatível 100% com o Puppet da seleção/grimório (env.M === null).
'use strict';

function pavFill(ctx, pts, fill, edge, w = 1.7) {
  poly(ctx, pts); ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = w; ctx.stroke(); }
}
function pavSide(a, b, w) {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
  return [-dy / L * w, dx / L * w];
}
const pavMix = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];

function pavGlow(ctx, x, y, r, rgb, a) {
  if (a < 0.02 || r < 0.5) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(x, y, r * 0.12, x, y, r);
  g.addColorStop(0, `rgba(${rgb},${clamp(a, 0, 1)})`);
  g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g; circle(ctx, x, y, r); ctx.fill();
  ctx.restore();
}

function pavStar(ctx, x, y, r, spikes, innerK, fill, rot = 0) {
  ctx.beginPath();
  const n = spikes * 2;
  for (let i = 0; i < n; i++) {
    const a = rot + i * Math.PI / spikes, d = i % 2 ? r * innerK : r;
    const px = x + Math.cos(a) * d, py = y + Math.sin(a) * d;
    if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = fill; ctx.fill();
}

function pavRibbon(pts, w0, w1, bulge = 0) {
  const n = pts.length, L = [], R = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], k = n > 1 ? i / (n - 1) : 0;
    const w = lerp(w0, w1, k) + bulge * Math.sin(Math.PI * k), nn = pavSide(a, b, w / 2);
    L.push([pts[i][0] + nn[0], pts[i][1] + nn[1]]);
    R.push([pts[i][0] - nn[0], pts[i][1] - nn[1]]);
  }
  return { L, R, outline: L.concat(R.slice().reverse()) };
}

// ---------- Cartuchos de bambu de fogos nas costas ----------
function pavBackTubes(ctx, S, fr, s, look) {
  const K = look.pav, ka = Math.max(0.45, fr.fa);
  const at = (a, b) => [S.hip[0] + fr.ux * a + fr.nx * b * ka, S.hip[1] + fr.uy * a + fr.ny * b * ka];
  const base = at(fr.T * 0.62, -S.R.tw * 0.58);
  const baseAng = Math.atan2(fr.uy, fr.ux);
  for (let i = 0; i < 3; i++) {
    const ang = baseAng - fr.f * (0.34 + i * 0.16);
    const ux = Math.cos(ang), uy = Math.sin(ang), nx = -uy, ny = ux;
    const len = (28 - i * 3) * s, w = 4.2 * s;
    const p0 = [base[0] + nx * (i - 1) * 5.5 * s, base[1] + ny * (i - 1) * 5.5 * s];
    const p1 = [p0[0] + ux * len, p0[1] + uy * len];
    const polyPts = [
      [p0[0] + nx * w, p0[1] + ny * w], [p1[0] + nx * w, p1[1] + ny * w],
      [p1[0] - nx * w, p1[1] - ny * w], [p0[0] - nx * w, p0[1] - ny * w],
    ];
    pavFill(ctx, polyPts, i === 1 ? K.lacquer : '#c69a55', K.ink, 1.6);
    // Aro de latão e ponta de papel de estopim
    const m = pavMix(p0, p1, 0.72);
    ctx.strokeStyle = K.brass; ctx.lineWidth = 2.2 * s;
    poly(ctx, [[m[0] + nx * w, m[1] + ny * w], [m[0] - nx * w, m[1] - ny * w]]); ctx.stroke();
    ctx.strokeStyle = K.cream; ctx.lineWidth = 1.6 * s; ctx.lineCap = 'round';
    poly(ctx, [p1, [p1[0] + ux * 5 * s - nx * 2 * s, p1[1] + uy * 5 * s - ny * 2 * s]]); ctx.stroke();
  }
}

// ---------- Calça curta momohiki + polainas amarradas + tabi ----------
function pavLeg(ctx, S, knee, foot, s, back, look) {
  const K = look.pav, hip = S.hip;
  const calfTop = pavMix(knee, foot, 0.24), ank = pavMix(knee, foot, 0.90);
  // Calça escura bufante até logo abaixo do joelho, com fio de luz para destacar no escuro
  const pantsRb = pavRibbon([hip, pavMix(hip, knee, 0.55), knee, calfTop], 21 * s, 13 * s, 4 * s);
  pavFill(ctx, pantsRb.outline, back ? '#15141b' : K.charcoal, K.ink, 1.8);
  if (!back) {
    ctx.strokeStyle = K.charcoalRim; ctx.lineWidth = 1.3; ctx.lineCap = 'round';
    poly(ctx, pantsRb.L.slice(1, pantsRb.L.length - 1)); ctx.stroke();
  }
  // Polaina amarrada (kyahan creme com fitas vermelhas cruzadas)
  const wrapRb = pavRibbon([calfTop, pavMix(calfTop, ank, 0.5), ank], 11.5 * s, 8.2 * s, 0.8 * s);
  pavFill(ctx, wrapRb.outline, back ? K.creamShade : K.cream, K.ink, 1.6);
  ctx.strokeStyle = K.lacquer; ctx.lineWidth = 1.6 * s; ctx.lineCap = 'round';
  for (const u of [0.22, 0.55, 0.82]) {
    const c = pavMix(calfTop, ank, u), w = pavSide(calfTop, ank, lerp(5.4, 4.1, u) * s);
    poly(ctx, [[c[0] + w[0], c[1] + w[1]], [c[0] - w[0], c[1] - w[1] + 2 * s]]); ctx.stroke();
    poly(ctx, [[c[0] - w[0], c[1] - w[1]], [c[0] + w[0], c[1] + w[1] + 2 * s]]); ctx.stroke();
  }
  // Sapato tabi escuro com sola clara de palha
  const f = Math.sign(S.face) || 1;
  const up = foot[1] < -4 ? Math.atan2(foot[1] - knee[1], foot[0] - knee[0]) - f * Math.PI / 2 : 0;
  ctx.save();
  ctx.translate(foot[0], Math.min(foot[1], -1)); ctx.rotate(up); ctx.scale(f * s, s);
  pavFill(ctx, [[-8, -10], [-9, -1], [19, -1], [21, -4], [12, -8], [2, -11]], back ? '#16151d' : K.charcoal, K.ink, 1.6);
  ctx.strokeStyle = K.cream; ctx.lineWidth = 2;
  poly(ctx, [[-8, 0], [19, 0]]); ctx.stroke();
  if (!back) { ctx.strokeStyle = K.lacquerHi; ctx.lineWidth = 1.2; poly(ctx, [[14, -5], [19, -3]]); ctx.stroke(); }
  ctx.restore();
}

// ---------- Tronco: sarashi interno, casaco happi aberto, obi e tambor de sal no quadril ----------
function pavTorso(ctx, S, fr, look, ex) {
  const s = S.R.s, T = fr.T, tw = S.R.tw * 1.06, ka = Math.max(0.45, fr.fa), K = look.pav;
  const salt = pavSaltOf(ex ? ex.saltIdx : 0);
  const at = (a, b) => [S.hip[0] + fr.ux * a + fr.nx * b * ka, S.hip[1] + fr.uy * a + fr.ny * b * ka];

  // Faixa peitoral sarashi creme por baixo do happi aberto
  const core = [
    at(T * 0.96, -tw * 0.56), at(T * 0.96, tw * 0.54),
    at(T * 0.14, tw * 0.52), at(-4 * s, tw * 0.58), at(-4 * s, -tw * 0.6), at(T * 0.16, -tw * 0.54),
  ];
  pavFill(ctx, core, K.cream, K.ink, 1.8);
  ctx.strokeStyle = K.creamShade; ctx.lineWidth = 1.1;
  for (const h of [0.36, 0.58, 0.78]) { poly(ctx, [at(T * h, -tw * 0.45), at(T * (h - 0.05), tw * 0.48)]); ctx.stroke(); }

  // Casaco happi vermelho-laca cobrindo costas e laterais, aberto na frente com lapela carvão
  const coat = [
    at(T * 1.0, -tw * 0.72), at(T * 1.02, tw * 0.28), at(T * 0.52, tw * 0.34),
    at(T * 0.04, tw * 0.46), at(-8 * s, -tw * 0.1), at(-8 * s, -tw * 0.78), at(T * 0.5, -tw * 0.78),
  ];
  pavFill(ctx, coat, K.lacquer, K.ink, 1.9);
  // Luz na laca das costas
  ctx.strokeStyle = K.lacquerHi; ctx.lineWidth = 1.6 * s; ctx.lineCap = 'round';
  poly(ctx, [at(T * 0.9, -tw * 0.55), at(T * 0.25, -tw * 0.58)]); ctx.stroke();
  // Lapela escura (eri) do happi com debrum dourado
  const lapel = [at(T * 1.03, tw * 0.12), at(T * 1.03, tw * 0.36), at(T * 0.05, tw * 0.52), at(T * 0.05, tw * 0.28)];
  pavFill(ctx, lapel, K.charcoal, K.ink, 1.5);
  ctx.strokeStyle = K.brassHi; ctx.lineWidth = 1.1;
  poly(ctx, [at(T * 0.96, tw * 0.24), at(T * 0.16, tw * 0.39)]); ctx.stroke();

  // Obi largo na cintura + tambor de pólvora/sal metálico de onde sai o pavio
  const obi = [at(11 * s, -tw * 0.76), at(11 * s, tw * 0.72), at(-6 * s, tw * 0.72), at(-6 * s, -tw * 0.76)];
  pavFill(ctx, obi, K.charcoal, K.ink, 1.7);
  ctx.strokeStyle = K.brass; ctx.lineWidth = 1.8 * s;
  poly(ctx, [at(3 * s, -tw * 0.74), at(3 * s, tw * 0.7)]); ctx.stroke();

  const drum = pavBeltAnchor(S, fr);
  ctx.fillStyle = K.brass; circle(ctx, drum[0], drum[1], 6.4 * s); ctx.fill();
  ctx.strokeStyle = K.ink; ctx.lineWidth = 1.6; circle(ctx, drum[0], drum[1], 6.4 * s); ctx.stroke();
  ctx.fillStyle = salt.hex; circle(ctx, drum[0], drum[1], 3.4 * s); ctx.fill();
}

// ---------- Abas esvoaçantes do happi e cordão do cinto ----------
function pavHappiFlap(ctx, view, cl, s, vis, look) {
  if (!cl || !cl.ready) return;
  const sx = view.shakeX || 0, K = look.pav;
  if (cl.cfg.pav === 'cord') {
    const mid = catmullPts(cl.column(0, sx), 2);
    if (mid.length < 2) return;
    ctx.save(); ctx.globalAlpha = vis; ctx.lineCap = 'round';
    ctx.strokeStyle = K.ink; ctx.lineWidth = 4.6 * s; poly(ctx, mid); ctx.stroke();
    ctx.strokeStyle = K.brassHi; ctx.lineWidth = 2.4 * s; poly(ctx, mid); ctx.stroke();
    const tip = mid[mid.length - 1];
    ctx.fillStyle = K.lacquer; circle(ctx, tip[0], tip[1], 3.2 * s); ctx.fill();
    ctx.strokeStyle = K.ink; ctx.lineWidth = 1.2; circle(ctx, tip[0], tip[1], 3.2 * s); ctx.stroke();
    ctx.restore();
    return;
  }
  const first = cl.column(0, sx), last = cl.column(cl.cols - 1, sx);
  if (first.length < 2 || last.length < 2) return;
  const A = catmullPts(first, 2), B = catmullPts(last, 2);
  const outline = A.concat(B.slice().reverse());
  const back = cl.cfg.pav === 'happiB';
  ctx.save(); ctx.globalAlpha = vis; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  pavFill(ctx, outline, back ? K.lacquerDeep : K.lacquer, null);
  // Barra escura com ondas de festival (seigaiha/chama branca e dourada)
  const n = Math.min(A.length, B.length), i0 = Math.max(1, Math.floor(n * 0.65));
  const hemPoly = A.slice(i0).concat(B.slice(i0).reverse());
  if (hemPoly.length >= 3) pavFill(ctx, hemPoly, K.charcoal, null);
  const waveLine = [];
  for (let k = 0; k <= 6; k++) {
    const u = k / 6, pA = A[i0], pB = B[i0], m = pavMix(pA, pB, u);
    waveLine.push([m[0], m[1] - (k % 2 ? 3.5 * s : 0)]);
  }
  ctx.strokeStyle = K.brassHi; ctx.lineWidth = 1.5 * s; poly(ctx, waveLine); ctx.stroke();
  pavFill(ctx, outline, null, K.ink, 1.8);
  ctx.restore();
}
const pavCloth = (view, kind) => (view.cloths || []).find(c => c.cfg.pav === kind);

// ---------- Braços: meia-manga larga do happi + munhequeira de artífice ----------
function pavArm(ctx, sh, el, hand, s, back, look) {
  const sk = look.skin, K = look.pav;
  // Antebraço de pele + munhequeira escura com aro vermelho
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = K.ink; ctx.lineWidth = 10.5 * s; poly(ctx, [sh, el, hand]); ctx.stroke();
  ctx.strokeStyle = back ? sk.shade : sk.base; ctx.lineWidth = 7.4 * s; poly(ctx, [sh, el, hand]); ctx.stroke();
  const w0 = pavMix(el, hand, 0.45), w1 = pavMix(el, hand, 0.86);
  ctx.strokeStyle = K.ink; ctx.lineWidth = 11 * s; poly(ctx, [w0, w1]); ctx.stroke();
  ctx.strokeStyle = K.charcoal; ctx.lineWidth = 8 * s; poly(ctx, [w0, w1]); ctx.stroke();
  ctx.strokeStyle = K.lacquerHi; ctx.lineWidth = 2 * s;
  const wn = pavSide(w0, w1, 4.4 * s);
  poly(ctx, [[w0[0] + wn[0], w0[1] + wn[1]], [w0[0] - wn[0], w0[1] - wn[1]]]); ctx.stroke();

  // Meia-manga larga de happi no braço superior
  const slEnd = pavMix(sh, el, 0.88), sn = pavSide(sh, slEnd, 8.8 * s);
  const sleeve = [
    [sh[0] + sn[0] * 0.8, sh[1] + sn[1] * 0.8],
    [slEnd[0] + sn[0] * 1.15, slEnd[1] + sn[1] * 1.15],
    [slEnd[0] - sn[0] * 1.25, slEnd[1] - sn[1] * 1.25 + 3 * s],
    [sh[0] - sn[0] * 0.8, sh[1] - sn[1] * 0.8],
  ];
  pavFill(ctx, sleeve, back ? K.lacquerDeep : K.lacquer, K.ink, 1.7);
  ctx.strokeStyle = K.cream; ctx.lineWidth = 2 * s;
  poly(ctx, [[slEnd[0] + sn[0] * 1.05, slEnd[1] + sn[1] * 1.05], [slEnd[0] - sn[0] * 1.15, slEnd[1] - sn[1] * 1.15 + 3 * s]]); ctx.stroke();

  // Mão de luva sem dedos segurando firme
  const ang = Math.atan2(hand[1] - el[1], hand[0] - el[0]);
  ctx.save(); ctx.translate(hand[0], hand[1]); ctx.rotate(ang);
  ctx.fillStyle = back ? sk.shade : sk.base; ctx.strokeStyle = K.ink; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.ellipse(2 * s, 0, 5.8 * s, 4.6 * s, 0, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.restore();
}

// ---------- Cabeça: cabelo espetado vivo, sorriso confiante e hachimaki torcido ----------
function pavHachimakiTails(ctx, ex, s, vis, look) {
  if (!ex) return;
  const K = look.pav;
  ctx.save(); ctx.globalAlpha = vis; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const [rope, w0] of [[ex.bandB, 5.2], [ex.bandA, 6.2]]) {
    if (!rope || !rope.ready) continue;
    const pts = catmullPts(rope.pts.map(p => [p[0], p[1]]), 2);
    if (pts.length < 3) continue;
    const rb = pavRibbon(pts, w0 * s, 2.2 * s, 1.4 * s);
    pavFill(ctx, rb.outline, K.cream, K.ink, 1.4);
    ctx.strokeStyle = K.lacquer; ctx.lineWidth = 1.5 * s;
    poly(ctx, pts.slice(1, pts.length - 1)); ctx.stroke();
  }
  ctx.restore();
}

function pavHead(ctx, S, ex, look) {
  const hr = S.R.hr, c = S.head, s = S.R.s, sk = look.skin, K = look.pav;
  const H = pavHeadFrame(S), ka = Math.max(0.45, H.fa);
  const at = (a, b) => [c[0] + H.ux * a * hr + H.nx * b * hr * ka, c[1] + H.uy * a * hr + H.ny * b * hr * ka];

  // Pescoço e rosto
  ctx.strokeStyle = K.ink; ctx.lineWidth = 8.5 * s; ctx.lineCap = 'round';
  poly(ctx, [S.neck, pavMix(S.neck, c, 0.55)]); ctx.stroke();
  ctx.strokeStyle = sk.shade; ctx.lineWidth = 5.5 * s;
  poly(ctx, [S.neck, pavMix(S.neck, c, 0.55)]); ctx.stroke();

  ctx.fillStyle = sk.base; circle(ctx, c[0], c[1], hr); ctx.fill();
  ctx.strokeStyle = K.ink; ctx.lineWidth = 2.1; circle(ctx, c[0], c[1], hr); ctx.stroke();

  // Cabelo curto repicado escuro com pontas vivas e fio de luz quente
  const hair = [
    at(0.32, 0.88), at(0.86, 0.65), at(1.25, 0.15), at(1.06, -0.15), at(1.32, -0.45),
    at(0.95, -0.78), at(1.12, -1.08), at(0.45, -1.18), at(-0.15, -1.24), at(-0.55, -0.92),
    at(-0.42, -0.45), at(0.18, -0.15), at(0.38, 0.35),
  ];
  pavFill(ctx, hair, K.charcoal, K.ink, 1.7);
  ctx.strokeStyle = K.charcoalRim; ctx.lineWidth = 1.3 * s;
  poly(ctx, [at(0.75, 0.32), at(1.05, -0.25), at(0.82, -0.72)]); ctx.stroke();

  // Faixa hachimaki torcida (creme e vermelho-laca) na testa + nó atrás
  const hbA = at(0.28, -1.04), hbB = at(0.38, 1.04);
  ctx.strokeStyle = K.ink; ctx.lineWidth = 7.4 * s; poly(ctx, [hbA, hbB]); ctx.stroke();
  ctx.strokeStyle = K.cream; ctx.lineWidth = 5.0 * s; poly(ctx, [hbA, hbB]); ctx.stroke();
  ctx.strokeStyle = K.lacquer; ctx.lineWidth = 2.2 * s;
  for (let i = 0; i < 4; i++) {
    const u0 = i / 4, p0 = pavMix(hbA, hbB, u0 + 0.04), p1 = pavMix(hbA, hbB, u0 + 0.18);
    poly(ctx, [[p0[0] - H.ux * 1.6 * s, p0[1] - H.uy * 1.6 * s], [p1[0] + H.ux * 1.6 * s, p1[1] + H.uy * 1.6 * s]]);
    ctx.stroke();
  }
  const knot = pavKnotAnchor(S).p;
  ctx.fillStyle = K.cream; circle(ctx, knot[0], knot[1], 4.4 * s); ctx.fill();
  ctx.strokeStyle = K.ink; ctx.lineWidth = 1.5; circle(ctx, knot[0], knot[1], 4.4 * s); ctx.stroke();

  // Olho vivo cor de brasa e sorriso audacioso
  const eye = at(0.02, 0.58);
  ctx.fillStyle = K.ink;
  ctx.beginPath(); ctx.ellipse(eye[0], eye[1], 3.1 * s, 2.5 * s, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = K.lacquerHi; circle(ctx, eye[0], eye[1], 1.5 * s); ctx.fill();
  ctx.fillStyle = '#ffffff'; circle(ctx, eye[0] + H.nx * 0.9 * s, eye[1] - 0.8 * s, 1.0 * s); ctx.fill();
  ctx.strokeStyle = K.ink; ctx.lineWidth = 1.6 * s;
  poly(ctx, [at(0.22, 0.34), at(0.26, 0.84)]); ctx.stroke();
  // Sorriso confiante
  ctx.strokeStyle = K.ink; ctx.lineWidth = 1.4 * s;
  ctx.beginPath();
  const m0 = at(-0.42, 0.48), m1 = at(-0.34, 0.86);
  ctx.moveTo(m0[0], m0[1]); ctx.quadraticCurveTo(at(-0.5, 0.72)[0], at(-0.5, 0.72)[1], m1[0], m1[1]); ctx.stroke();
}

// ---------- Tubo-Morteiro Portátil de Laca (look.drawSpear) ----------
function pavDrawSpear(ctx, S, view, env) {
  if (!S.tip || !S.butt) return;
  const ex = view.extra, look = PAV_DEF.look, K = look.pav, s = S.R.s;
  const F = ex ? ex.F : null;
  const salt = pavSaltOf(F && F.pavSalt !== undefined ? F.pavSalt : 0);
  const lit = F && F.pavLit === 1 ? 1 : 0;
  const glow = clamp(S.P[PX.glow] + lit * 0.35, 0, 1.2);

  const [bx0, by0] = S.butt, [tx0, ty0] = S.tip;
  const chOn = F && F.st === 'attack' && F.chargeT > 0 && !F.chargeDone;
  const chK = chOn ? clamp(F.chargeT / 34, 0, 1) : 0;
  const jit = chK > 0 ? Math.sin((ex ? ex.t : 0) * 2.1) * 2.2 * chK * s : 0;
  const bx = bx0 + jit, by = by0 - jit * 0.6, tx = tx0 + jit, ty = ty0 - jit * 0.6;
  const dx = tx - bx, dy = ty - by, L = Math.hypot(dx, dy) || 1;
  const ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
  const swell = 1 + chK * (0.36 + 0.09 * Math.sin((ex ? ex.t : 0) * 1.5));
  const P = (u, off = 0) => [bx + ux * L * u + nx * off, by + uy * L * u + ny * off];

  ctx.save();
  ctx.globalAlpha = S.P[PX.vis];
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';

  // Anéis de fumaça saindo da boca do morteiro
  if (ex && ex.smokeRings.length) {
    for (const r of ex.smokeRings) {
      const k = r.age / r.life, a = (1 - k) * 0.48, rad = (5 + k * 16) * s * r.size;
      const rs = pavSaltOf(r.salt);
      ctx.save();
      ctx.translate(r.x, r.y); ctx.rotate(r.ang);
      ctx.strokeStyle = `rgba(225,220,232,${a})`; ctx.lineWidth = (3.4 - k * 1.8) * s;
      ctx.beginPath(); ctx.ellipse(0, 0, rad * 0.48, rad, 0, 0, TAU); ctx.stroke();
      ctx.strokeStyle = `rgba(${rs.rgb},${a * 0.55})`; ctx.lineWidth = 1.2 * s;
      ctx.beginPath(); ctx.ellipse(0, 0, rad * 0.42, rad * 0.88, 0, 0, TAU); ctx.stroke();
      ctx.restore();
    }
  }

  // Culatra arredondada de latão atrás (cascabel)
  const knob = P(-0.04, 0);
  ctx.fillStyle = K.brass; circle(ctx, knob[0], knob[1], 5.2 * s); ctx.fill();
  ctx.strokeStyle = K.ink; ctx.lineWidth = 1.8; circle(ctx, knob[0], knob[1], 5.2 * s); ctx.stroke();

  // Corpo troncônico de laca vermelha (abre na boca larga à frente; incha sob pressão quando carregando!)
  const wB = 7.4 * s * (1 + chK * 0.18), wM = 8.4 * s * swell, wT = 11.6 * s * (1 + chK * 0.28);
  const body = [P(0, wB), P(0.45, wM * (1 + chK * 0.12)), P(0.76, wM), P(0.98, wT), P(0.98, -wT), P(0.76, -wM), P(0.45, -wM * (1 + chK * 0.12)), P(0, -wB)];
  pavFill(ctx, body, chK > 0.5 ? mixHex(K.lacquer, '#ff7a52', (chK - 0.5) * 0.8) : K.lacquer, K.ink, 2.2);

  // Sombra inferior e reflexo especular da laca polida
  pavFill(ctx, [P(0.02, -wB * 0.35), P(0.96, -wT * 0.35), P(0.96, -wT * 0.92), P(0.02, -wB * 0.92)], K.lacquerDeep, null);
  ctx.strokeStyle = K.lacquerHi; ctx.lineWidth = 2.1 * s;
  poly(ctx, [P(0.05, wB * 0.52), P(0.92, wT * 0.48)]); ctx.stroke();

  // Corda trançada no meio (empunhadura)
  const wrap = [P(0.22, wB * 1.06), P(0.54, wM * 1.02), P(0.54, -wM * 1.02), P(0.22, -wB * 1.06)];
  pavFill(ctx, wrap, K.hemp, K.ink, 1.6);
  ctx.strokeStyle = K.hempShade; ctx.lineWidth = 1.2 * s;
  for (let i = 0; i < 6; i++) {
    const u0 = 0.24 + i * 0.048;
    poly(ctx, [P(u0, wB * 0.95), P(u0 + 0.035, -wB * 0.95)]); ctx.stroke();
  }

  // Aros reforçados de latão (culatra, frente do punho e aro largo da boca)
  for (const [u0, u1, wk] of [[0.0, 0.08, wB * 1.12], [0.54, 0.61, wM * 1.1], [0.90, 1.0, wT * 1.12]]) {
    const band = [P(u0, wk), P(u1, wk), P(u1, -wk), P(u0, -wk)];
    pavFill(ctx, band, K.brass, K.ink, 1.7);
    ctx.strokeStyle = K.brassHi; ctx.lineWidth = 1.3 * s;
    poly(ctx, [P((u0 + u1) / 2, wk * 0.75), P((u0 + u1) / 2, wk * 0.1)]); ctx.stroke();
  }

  // Boca larga oca tingida pelo brilho do Sal Metálico carregado
  const mouth = P(1.0, 0), ang = Math.atan2(uy, ux);
  ctx.save();
  ctx.translate(mouth[0], mouth[1]); ctx.rotate(ang);
  ctx.fillStyle = K.ink;
  ctx.beginPath(); ctx.ellipse(0, 0, 4.2 * s, wT * 0.95, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = salt.hex;
  ctx.globalAlpha *= 0.65 + 0.35 * Math.min(1, glow);
  ctx.beginPath(); ctx.ellipse(-0.8 * s, 0, 2.5 * s, wT * 0.62, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = K.mag;
  ctx.beginPath(); ctx.ellipse(-1.1 * s, 0, 1.3 * s, wT * 0.3, 0, 0, TAU); ctx.fill();
  ctx.restore();

  pavGlow(ctx, mouth[0], mouth[1], (20 + glow * 22) * s, salt.rgb, 0.32 + glow * 0.42);
  ctx.restore();
  void env;
}

// ---------- Corda de Pavio de 12 nós + Estrela de Fogo caminhando ----------
function pavDrawFuse(ctx, ex, s, vis, look, env) {
  if (!ex || !ex.fuse.ready) return;
  const raw = ex.fuse.pts, n = raw.length;
  if (n < 3) return;
  const F = ex.F, K = look.pav;
  const puppet = !env || env.M === null || !F || F.pavLit === undefined;
  const lit = !puppet && F.pavLit === 1;
  const salt = pavSaltOf(F && F.pavSalt !== undefined ? F.pavSalt : 0);

  // Fração restante da corda: 1.0 = nó 11 (ponta), 0.0 = nó 0 (cintura)
  const u = lit ? clamp(F.pavFuse / 150, 0, 1) : 1;
  const exactIdx = u * (n - 1);
  const i0 = Math.min(n - 2, Math.floor(exactIdx)), frac = exactIdx - i0;
  const sparkPt = [lerp(raw[i0][0], raw[i0 + 1][0], frac), lerp(raw[i0][1], raw[i0 + 1][1], frac)];

  ctx.save();
  ctx.globalAlpha = vis;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';

  // Trecho já queimado além da estrela (cinza escura fina) quando aceso
  if (lit && exactIdx < n - 1.05) {
    const burned = [sparkPt].concat(raw.slice(i0 + 1).map(p => [p[0], p[1]]));
    const smB = burned.length > 2 ? catmullPts(burned, 2) : burned;
    ctx.strokeStyle = 'rgba(35,32,42,0.5)'; ctx.lineWidth = 2.0 * s;
    poly(ctx, smB); ctx.stroke();
  }

  // Trecho íntegro de corda trançada (do cinto até a brasa/ponta)
  const intactRaw = raw.slice(0, i0 + 1).map(p => [p[0], p[1]]);
  intactRaw.push(sparkPt);
  const pts = intactRaw.length > 2 ? catmullPts(intactRaw, 2) : intactRaw;
  if (pts.length >= 2) {
    ctx.strokeStyle = K.ink; ctx.lineWidth = 6.2 * s; poly(ctx, pts); ctx.stroke();
    ctx.strokeStyle = K.hemp; ctx.lineWidth = 3.6 * s; poly(ctx, pts); ctx.stroke();
    ctx.strokeStyle = K.hempShade; ctx.lineWidth = 1.2 * s;
    for (let k = 2; k < pts.length - 1; k += 3) {
      const nrm = pavSide(pts[k - 1], pts[k + 1], 2.0 * s);
      poly(ctx, [[pts[k][0] + nrm[0], pts[k][1] + nrm[1]], [pts[k][0] - nrm[0], pts[k][1] - nrm[1]]]); ctx.stroke();
    }
  }

  if (lit) {
    // Estrela de fogo chispando viva no ponto exato de F.pavFuse!
    const urgency = 1 - u;
    const pulse = 1 + 0.25 * Math.sin(ex.t * 0.9);
    const r = (9.5 + urgency * 4.5) * s * pulse;
    pavGlow(ctx, sparkPt[0], sparkPt[1], r * 3.1, salt.rgb, 0.78);
    pavGlow(ctx, sparkPt[0], sparkPt[1], r * 1.8, K.magRGB, 0.9);
    // Fagulhas radiais chispando
    ctx.strokeStyle = K.mag; ctx.lineWidth = 1.6 * s;
    for (let i = 0; i < 6; i++) {
      const a = ex.t * 0.42 + i * (TAU / 6) + Math.sin(ex.t * 0.7 + i) * 0.35;
      const d0 = r * 0.45, d1 = r * (1.25 + ((ex.t * 0.19 + i * 0.37) % 0.85));
      poly(ctx, [[sparkPt[0] + Math.cos(a) * d0, sparkPt[1] + Math.sin(a) * d0], [sparkPt[0] + Math.cos(a) * d1, sparkPt[1] + Math.sin(a) * d1]]);
      ctx.stroke();
    }
    pavStar(ctx, sparkPt[0], sparkPt[1], r * 1.05, 8, 0.36, salt.hex, ex.t * 0.22);
    pavStar(ctx, sparkPt[0], sparkPt[1], r * 0.68, 4, 0.38, K.mag, -ex.t * 0.31);
  } else if (puppet) {
    // Na seleção / grimório (env.M === null): brasa viva suave na ponta da corda!
    const tip = raw[n - 1], pulse = 0.88 + 0.12 * Math.sin(ex.t * 0.22);
    const r = 6.2 * s * pulse;
    pavGlow(ctx, tip[0], tip[1], 18 * s * pulse, salt.rgb, 0.55);
    pavGlow(ctx, tip[0], tip[1], 10 * s * pulse, K.magRGB, 0.7);
    ctx.fillStyle = salt.hex; circle(ctx, tip[0], tip[1], 3.6 * s * pulse); ctx.fill();
    pavStar(ctx, tip[0], tip[1], r, 4, 0.34, K.mag, ex.t * 0.08);
    ctx.fillStyle = K.mag;
    for (let i = 0; i < 3; i++) {
      const a = ex.t * 0.14 + i * 2.1, d = (5.5 + ((ex.t * 0.12 + i * 0.4) % 4)) * s;
      circle(ctx, tip[0] + Math.cos(a) * d, tip[1] + Math.sin(a) * d - 1.5 * s, 1.2 * s); ctx.fill();
    }
  } else {
    // Em partida com o pavio apagado: ponteira de lacre vermelho e mecha escura pronta
    const tip = raw[n - 1];
    ctx.fillStyle = K.lacquer; circle(ctx, tip[0], tip[1], 3.4 * s); ctx.fill();
    ctx.strokeStyle = K.ink; ctx.lineWidth = 1.3; circle(ctx, tip[0], tip[1], 3.4 * s); ctx.stroke();
  }
  ctx.restore();
}

// ---------- Fagulhas de magnésio em órbita quando aceso ----------
function pavOrbitSparks(ctx, ex, front, s, vis) {
  if (!ex || !ex.sparks.ready || ex.litW < 0.04) return;
  const salt = pavSaltOf(ex.saltIdx), K = PAV_DEF.look.pav;
  ctx.save(); ctx.globalAlpha = vis * ex.litW;
  for (let i = 0; i < ex.sparks.items.length; i++) {
    const q = ex.sparks.items[i];
    if ((q.depth >= 0) !== front) continue;
    const r = (4.2 + (i % 2) * 1.6) * s * (front ? 1 : 0.82);
    pavGlow(ctx, q.x, q.y, r * 2.6, i % 2 ? salt.rgb : K.magRGB, 0.55 * ex.litW);
    pavStar(ctx, q.x, q.y, r, 4, 0.32, i % 2 ? salt.hi : K.mag, ex.t * 0.15 + q.phase);
  }
  ctx.restore();
}

// ---------- HUD: pílula dos 3 Sais Metálicos + curva do Pavio queimando ----------
Object.assign(PAV_DEF.look, {
  attach: pavAttach,
  drawSpear: pavDrawSpear,

  hudLabel(M, F) {
    if (F.pavLit === undefined) return null;
    const salt = pavSaltOf(F.pavSalt);
    if (F.pavTagT > 0 && F.pavTagKind === 1) return { text: 'CRISÂNTEMO!', color: '#fff4b8' };
    if (F.pavTagT > 0 && F.pavTagKind === 2) return { text: 'FALHA!', color: '#ff8a7a' };
    if (F.pavLit === 1) return { text: `PAVIO ACESO! · ${salt.name}`, color: salt.hi };
    return { text: salt.name, color: salt.hex };
  },

  hudDraw(ctx, M, F, B) {
    if (F.pavLit === undefined) return;
    const K = B.K, left = B.side === 0, salt = pavSaltOf(F.pavSalt), P = PAV_DEF.look.pav;
    const w = Math.min(B.w * 0.64, 196 * K), h = 20 * K;
    const x0 = left ? B.x : B.x + B.w - w, y0 = B.y + B.h + 4 * K;

    ctx.save();
    ctx.fillStyle = 'rgba(20,18,24,0.84)';
    ctx.fillRect(x0 - 2 * K, y0, w + 4 * K, h);
    ctx.strokeStyle = F.pavLit ? salt.hex : 'rgba(217,165,67,0.55)';
    ctx.lineWidth = 1.3 * K;
    ctx.strokeRect(x0 - 2 * K, y0, w + 4 * K, h);

    // 3 câmaras de Sal Metálico (Estrôncio, Cobre, Potássio)
    const drumW = 46 * K, dx0 = left ? x0 + 6 * K : x0 + w - drumW - 6 * K, cy = y0 + h / 2;
    for (let i = 0; i < 3; i++) {
      const S0 = PAV_SALTS[i], cx = dx0 + (i + 0.5) * (drumW / 3), on = F.pavSalt === i;
      ctx.fillStyle = P.ink; circle(ctx, cx, cy, (on ? 5.6 : 4.2) * K); ctx.fill();
      ctx.fillStyle = on ? S0.hex : 'rgba(120,115,135,0.35)';
      circle(ctx, cx, cy, (on ? 4.4 : 2.8) * K); ctx.fill();
      if (on) { ctx.fillStyle = '#ffffff'; circle(ctx, cx - 1.1 * K, cy - 1.1 * K, 1.2 * K); ctx.fill(); }
    }

    // Curva S do pavio no HUD
    const fxA = left ? dx0 + drumW + 10 * K : x0 + w - drumW - 16 * K;
    const fxB = left ? x0 + w - 10 * K : x0 + 10 * K;
    const segs = 18, curve = [];
    for (let i = 0; i <= segs; i++) {
      const v = i / segs;
      curve.push([lerp(fxA, fxB, v), cy + Math.sin(v * Math.PI * 1.6) * 4.2 * K]);
    }
    ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(255,255,255,0.14)'; ctx.lineWidth = 3.2 * K;
    poly(ctx, curve); ctx.stroke();

    const u = F.pavLit ? clamp(F.pavFuse / 150, 0, 1) : 1;
    const cut = Math.max(1, Math.round(u * segs));
    const liveCurve = curve.slice(0, cut + 1);
    ctx.strokeStyle = F.pavLit ? salt.hex : P.hemp; ctx.lineWidth = 3.2 * K;
    poly(ctx, liveCurve); ctx.stroke();
    ctx.strokeStyle = P.mag; ctx.lineWidth = 1.1 * K;
    poly(ctx, liveCurve); ctx.stroke();

    if (F.pavLit) {
      const tip = liveCurve[liveCurve.length - 1];
      pavStar(ctx, tip[0], tip[1], 6.5 * K, 6, 0.36, P.mag, (M ? M.frame : 0) * 0.25);
    }
    ctx.restore();
  },

  drawBack(ctx, S, view) {
    const vis = S.P[PX.vis], ex = view.extra, s = S.R.s, look = PAV_DEF.look, fr = pavFrame(S);
    pavOrbitSparks(ctx, ex, false, s, vis);
    pavHachimakiTails(ctx, ex, s, vis, look);
    ctx.save(); ctx.globalAlpha = vis;
    pavBackTubes(ctx, S, fr, s, look);
    ctx.restore();
    pavHappiFlap(ctx, view, pavCloth(view, 'happiB'), s, vis, look);
  },

  drawBody(ctx, S, view) {
    const vis = S.P[PX.vis], ex = view.extra, s = S.R.s, look = PAV_DEF.look, fr = pavFrame(S);
    ctx.save(); ctx.globalAlpha = vis;
    pavArm(ctx, S.sh, S.eB, S.hB, s, true, look);
    pavLeg(ctx, S, S.kB, S.fB, s, true, look);
    pavLeg(ctx, S, S.kF, S.fF, s, false, look);
    pavTorso(ctx, S, fr, look, ex);
    pavHead(ctx, S, ex, look);
    ctx.restore();
    pavHappiFlap(ctx, view, pavCloth(view, 'happiF'), s, vis, look);
    pavHappiFlap(ctx, view, pavCloth(view, 'cord'), s, vis, look);
  },

  drawFront(ctx, S, view, env) {
    const vis = S.P[PX.vis], ex = view.extra, s = S.R.s, look = PAV_DEF.look;
    ctx.save(); ctx.globalAlpha = vis;
    pavArm(ctx, S.sh, S.eF, S.hF, s, false, look);
    ctx.restore();
    pavDrawFuse(ctx, ex, s, vis, look, env);
    pavOrbitSparks(ctx, ex, true, s, vis);
  },
});
