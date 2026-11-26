// Desenho da Magistrada dos Éditos: toga preta reta com gola cruzada branca, o quadro dourado do xiezhi no peito, cinto rígido
// de placas de jade que fica afastado do corpo, botas pretas de sola branca grossa, o tubo de talas no quadril e o selo de jade
// pendurado. Cabeça: rosto sério, sobrancelha reta, o chapéu preto de asas longas (das cordas do aparelho) e o chifre curto do
// xiezhi na frente. A vara: o motor desenha a metade preta; aqui vai a metade vermelha, as ponteiras de latão e a fita.
// A mão de trás segura `aux`: 1 tala de comando, 2 bloco de espanto, 3 leque de talas. Atrás do oponente: os Autos (talas
// cravadas no chão). HUD: os dois nichos de lei com o tempo que falta e o flagrante do oponente.
'use strict';

function edtFill(ctx, pts, fill, edge, w = 1.6) {
  poly(ctx, pts); ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = w; ctx.stroke(); }
}
function edtSide(a, b, w) { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; return [-dy / L * w, dx / L * w]; }
// faixa grossa entre dois pontos (membros, varas)
function edtBand(ctx, a, b, w0, w1, fill, edge, lw = 2.4) {
  const n0 = edtSide(a, b, w0), n1 = edtSide(a, b, w1);
  edtFill(ctx, [[a[0] + n0[0], a[1] + n0[1]], [b[0] + n1[0], b[1] + n1[1]], [b[0] - n1[0], b[1] - n1[1]], [a[0] - n0[0], a[1] - n0[1]]], fill, edge, lw);
}

// ---------- uma tala: tira de bambu clara com a ponta de cinábrio ----------
function edtSlipDraw(ctx, x, y, ang, len, w, alpha = 1) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.globalAlpha *= alpha;
  edtFill(ctx, [[0, -w / 2], [len, -w / 2], [len + w * 0.6, 0], [len, w / 2], [0, w / 2]], EDT_PAPER, EDT_LINE, 1.2);
  ctx.fillStyle = EDT_RED; ctx.fillRect(len * 0.66, -w / 2 + 0.6, len * 0.34, w - 1.2);
  ctx.strokeStyle = 'rgba(23,22,26,0.55)'; ctx.lineWidth = 0.9;
  for (let i = 0; i < 3; i++) { const x0 = len * (0.14 + i * 0.15); poly(ctx, [[x0, -w * 0.2], [x0 + len * 0.06, -w * 0.2]]); ctx.stroke(); }
  ctx.restore();
}

// ---------- pernas: calça preta quase toda escondida pela toga, bota preta de sola branca ----------
function edtBoot(ctx, k, foot, s, f, back) {
  const up = foot[1] < -4 ? Math.atan2(foot[1] - k[1], foot[0] - k[0]) - f * Math.PI / 2 : 0;
  ctx.save();
  ctx.translate(foot[0], Math.min(foot[1], -1)); ctx.rotate(up); ctx.scale(f * s, s);
  edtFill(ctx, [[-10, -22], [6, -22], [8, -9], [22, -7], [25, -3], [22, 0], [-11, 0]], back ? '#0c0b0e' : EDT_INK, EDT_LINE, 1.6);
  edtFill(ctx, [[-12, -1], [24, -1], [26, 3], [-12, 3]], back ? '#bdb6a6' : EDT_PAPER, EDT_LINE, 1.3);
  ctx.strokeStyle = 'rgba(239,233,218,0.25)'; ctx.lineWidth = 1.2;
  poly(ctx, [[-6, -18], [4, -18]]); ctx.stroke();
  ctx.restore();
}
function edtLeg(ctx, hip, knee, foot, s, f, R, back) {
  const w0 = R.lw * 0.74, w1 = R.lw * 0.6, w2 = R.lw * 0.5, col = back ? '#0e0d10' : '#232127';
  const ank = [lerp(knee[0], foot[0], 0.88), lerp(knee[1], foot[1], 0.88)];
  edtBand(ctx, knee, ank, w1, w2, col, EDT_LINE, 2.4);
  edtBand(ctx, hip, knee, w0, w1, col, EDT_LINE, 2.4);
  ctx.fillStyle = col; circle(ctx, knee[0], knee[1], w1); ctx.fill();
  edtBoot(ctx, knee, foot, s, f, back);
}

// ---------- braço: a manga larga da toga, o punho branco e a mão ----------
function edtArm(ctx, sh, e, h, s, R, L, back) {
  const col = back ? '#0d0c0f' : EDT_INK, w0 = R.lw * 0.86, w1 = R.lw * 0.82, w2 = R.lw * 1.05;
  const wrist = [lerp(e[0], h[0], 0.86), lerp(e[1], h[1], 0.86)];
  edtBand(ctx, sh, e, w0, w1, col, EDT_LINE, 2.6);
  edtBand(ctx, e, wrist, w1, w2, col, EDT_LINE, 2.6);
  ctx.fillStyle = col; circle(ctx, e[0], e[1], w1); ctx.fill(); circle(ctx, sh[0], sh[1], w0); ctx.fill();
  // o punho branco da roupa de baixo
  const c = edtSide(e, wrist, w2 * 0.92), p0 = [lerp(e[0], wrist[0], 0.9), lerp(e[1], wrist[1], 0.9)];
  edtFill(ctx, [[p0[0] + c[0], p0[1] + c[1]], [wrist[0] + c[0], wrist[1] + c[1]], [wrist[0] - c[0], wrist[1] - c[1]], [p0[0] - c[0], p0[1] - c[1]]], back ? '#bdb6a6' : EDT_PAPER, EDT_LINE, 1.4);
  if (!back) {
    ctx.strokeStyle = 'rgba(239,233,218,0.2)'; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
    poly(ctx, [[lerp(sh[0], e[0], 0.2), lerp(sh[1], e[1], 0.2)], [lerp(sh[0], e[0], 0.85), lerp(sh[1], e[1], 0.85)]]); ctx.stroke();
  }
}
// mão: punho fechado (na vara) ou segurando o objeto de `aux`
function edtHand(ctx, e, h, aux, s, f, L, back, t) {
  const K = L.skin, a = Math.atan2(h[1] - e[1], h[0] - e[0]);
  ctx.save();
  ctx.translate(h[0], h[1]); ctx.rotate(a); ctx.scale(s, s * f);
  if (aux === 1) {
    // a tala de comando entre os dedos, ponta para fora
    edtSlipDraw(ctx, -2, 0, -0.5, 34, 5);
  } else if (aux === 2) {
    // o bloco de espanto: madeira escura com o veio e a face dourada
    edtFill(ctx, [[0, -9], [20, -9], [20, 9], [0, 9]], '#5a2f1c', EDT_LINE, 1.6);
    ctx.fillStyle = '#7a4227'; ctx.fillRect(2, -7, 16, 4);
    ctx.strokeStyle = EDT_GOLD; ctx.lineWidth = 1.2; ctx.strokeRect(3, -6, 14, 12);
  } else if (aux === 3) {
    // o leque de talas aberto
    for (let i = 0; i < 6; i++) edtSlipDraw(ctx, 0, 0, -0.9 + i * 0.32, 30, 4.4);
  }
  edtFill(ctx, [[-4, -6], [7, -7], [10, -2], [10, 5], [5, 7], [-4, 6]], back ? K.shade : K.base, K.line, 1.6);
  ctx.strokeStyle = K.line; ctx.lineWidth = 0.9;
  for (let i = 0; i < 3; i++) { poly(ctx, [[6, -4 + i * 3.4], [10, -4 + i * 3.4]]); ctx.stroke(); }
  ctx.restore();
  void t;
}

// ---------- tronco: toga, gola cruzada, quadro do xiezhi, cinto de jade ----------
function edtTorso(ctx, S, L, Fr, heat) {
  const R = S.R, s = R.s, tw = R.tw, T = R.torso, ka = Math.max(0.5, Fr.fa);
  const at = (a, b) => edtBodyAt(S, Fr, a, b * ka);
  const robe = [at(T * 1.04, -tw * 0.62), at(T * 0.7, -tw * 0.86), at(T * 0.3, -tw * 0.88), at(-6 * s, -tw * 0.96), at(-6 * s, tw * 0.96), at(T * 0.3, tw * 0.9), at(T * 0.72, tw * 0.9), at(T * 1.04, tw * 0.6)];
  edtFill(ctx, robe, EDT_INK, EDT_LINE, 2.8);
  edtFill(ctx, [at(T * 1.02, -tw * 0.6), at(T * 0.7, -tw * 0.84), at(-5 * s, -tw * 0.94), at(-5 * s, -tw * 0.3), at(T * 0.9, -tw * 0.2)], '#0b0a0d', null);
  // gola cruzada branca: do pescoço desce em diagonal até o lado da frente
  ctx.lineCap = 'round';
  ctx.strokeStyle = EDT_LINE; ctx.lineWidth = 8 * s;
  poly(ctx, [at(T * 1.04, -tw * 0.2), at(T * 0.78, tw * 0.3), at(T * 0.6, tw * 0.62)]); ctx.stroke();
  ctx.strokeStyle = EDT_PAPER; ctx.lineWidth = 5.4 * s;
  poly(ctx, [at(T * 1.04, -tw * 0.2), at(T * 0.78, tw * 0.3), at(T * 0.6, tw * 0.62)]); ctx.stroke();
  ctx.strokeStyle = EDT_PAPER; ctx.lineWidth = 3.4 * s;
  poly(ctx, [at(T * 1.05, tw * 0.4), at(T * 0.9, tw * 0.1)]); ctx.stroke();
  // o quadro dourado do xiezhi no peito (bordado: um chifre e a juba)
  const c = at(T * 0.56, tw * 0.12 * (ka > 0.7 ? 1 : 0.5)), q = 9 * s * ka, qh = 9 * s;
  const ux = Fr.ux, uy = Fr.uy, nx = Fr.nx * ka, ny = Fr.ny * ka;
  const sq = [[c[0] + (nx - ux) * q, c[1] + (ny - uy) * q], [c[0] + (nx + ux) * q, c[1] + (ny + uy) * q], [c[0] + (-nx + ux) * q, c[1] + (-ny + uy) * q], [c[0] + (-nx - ux) * q, c[1] + (-ny - uy) * q]];
  void qh;
  edtFill(ctx, sq, '#2a2318', EDT_GOLD, 1.8);
  ctx.strokeStyle = heat > 0.3 ? '#ffe7a6' : EDT_GOLD; ctx.lineWidth = 1.4;
  poly(ctx, [[c[0] - nx * q * 0.5 - ux * q * 0.3, c[1] - ny * q * 0.5 - uy * q * 0.3], [c[0] + nx * q * 0.2, c[1] + ny * q * 0.2], [c[0] + nx * q * 0.55 + ux * q * 0.6, c[1] + ny * q * 0.55 + uy * q * 0.6]]); ctx.stroke();
  ctx.fillStyle = EDT_RED; circle(ctx, c[0] - ux * q * 0.4, c[1] - uy * q * 0.4, 1.6 * s); ctx.fill();
}
// cinto rígido de jade: um aro que fica afastado do corpo, com placas quadradas; caído na frente
function edtBelt(ctx, S, Fr, s) {
  const tw = S.R.tw, ka = Math.max(0.5, Fr.fa);
  const at = (a, b) => edtBodyAt(S, Fr, a, b * ka);
  const a0 = at(4 * s, -tw * 1.18), a1 = at(-2 * s, tw * 1.28);
  ctx.lineCap = 'butt';
  ctx.strokeStyle = EDT_LINE; ctx.lineWidth = 8.4 * s; poly(ctx, [a0, a1]); ctx.stroke();
  ctx.strokeStyle = '#3a1416'; ctx.lineWidth = 6 * s; poly(ctx, [a0, a1]); ctx.stroke();
  for (let i = 0; i < 5; i++) {
    const u = (i + 0.5) / 5, p = [lerp(a0[0], a1[0], u), lerp(a0[1], a1[1], u)], r = 3.4 * s;
    edtFill(ctx, [[p[0] - r, p[1] - r], [p[0] + r, p[1] - r], [p[0] + r, p[1] + r], [p[0] - r, p[1] + r]], i === 2 ? '#4f9a80' : EDT_JADE, EDT_LINE, 1.1);
  }
}
// tubo de talas no quadril de trás, com as talas que chacoalham nas molas
function edtTube(ctx, S, Fr, ex, s) {
  const tw = S.R.tw, ka = Math.max(0.5, Fr.fa), b = edtBodyAt(S, Fr, -2 * s, -tw * 1.0 * ka), top = edtBodyAt(S, Fr, 22 * s, -tw * 1.3 * ka);
  const ang = Math.atan2(top[1] - b[1], top[0] - b[0]);
  if (ex) ex.tube.forEach((q, i) => edtSlipDraw(ctx, lerp(b[0], top[0], 0.6), lerp(b[1], top[1], 0.6), ang + (i - 2) * 0.14 + q.a * 0.5, q.len * s, 4 * s));
  edtBand(ctx, b, top, 7.4 * s, 8.2 * s, '#4a2a1a', EDT_LINE, 2);
  ctx.strokeStyle = EDT_GOLD; ctx.lineWidth = 1.6 * s;
  for (const u of [0.2, 0.85]) { const p = [lerp(b[0], top[0], u), lerp(b[1], top[1], u)], n = edtSide(b, top, 7.6 * s); poly(ctx, [[p[0] + n[0], p[1] + n[1]], [p[0] - n[0], p[1] - n[1]]]); ctx.stroke(); }
}
function edtSeal(ctx, ex, s) {
  if (!ex || !ex.seal.ready) return;
  const P = ex.seal.pts;
  ctx.strokeStyle = EDT_RED; ctx.lineWidth = 1.6 * s; ctx.lineCap = 'round';
  poly(ctx, P); ctx.stroke();
  const q = P[P.length - 1], r = 5 * s;
  edtFill(ctx, [[q[0] - r, q[1]], [q[0] + r, q[1]], [q[0] + r, q[1] + r * 1.7], [q[0] - r, q[1] + r * 1.7]], EDT_JADE, EDT_LINE, 1.3);
  ctx.fillStyle = '#7cc4a6'; ctx.fillRect(q[0] - r * 0.6, q[1] + r * 0.3, r * 0.5, r * 0.7);
  // a borla de seda
  ctx.strokeStyle = EDT_RED; ctx.lineWidth = 1.2;
  for (let i = -1; i <= 1; i++) { poly(ctx, [[q[0] + i * 2, q[1] + r * 1.7], [q[0] + i * 3, q[1] + r * 2.8]]); ctx.stroke(); }
}

// ---------- cabeça e chapéu ----------
function edtWing(ctx, rope, s, back) {
  if (!rope || !rope.ready) return;
  const P = rope.pts, n = P.length, w = 5.6 * s, top = [], bot = [];
  for (let i = 0; i < n; i++) {
    const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)], nn = edtSide(a, b, w * (i === n - 1 ? 1.25 : 0.55 + 0.45 * i / (n - 1)));
    top.push([P[i][0] + nn[0], P[i][1] + nn[1]]); bot.push([P[i][0] - nn[0], P[i][1] - nn[1]]);
  }
  edtFill(ctx, top.concat(bot.reverse()), back ? '#0b0a0d' : EDT_INK, EDT_LINE, 1.6);
  ctx.strokeStyle = 'rgba(201,162,74,0.55)'; ctx.lineWidth = 1;
  poly(ctx, P.slice(1)); ctx.stroke();
}
function edtHead(ctx, S, L, ex, heat) {
  const hr = S.R.hr, H = edtHeadFrame(S), K = L.skin, k = Math.max(0.5, H.fa);
  if (ex) edtWing(ctx, ex.wingB, S.R.s, true);
  ctx.save();
  ctx.transform(H.nx * k, H.ny * k, -H.ux, -H.uy, S.head[0], S.head[1]);
  const P = (x, y) => [x * hr, y * hr];
  // rosto: queixo firme, maçã alta
  edtFill(ctx, [P(-0.86, -0.3), P(-0.4, -0.86), P(0.4, -0.9), P(0.88, -0.46), P(0.96, -0.08), P(1.08, 0.14), P(0.96, 0.3), P(1.0, 0.46), P(0.92, 0.66), P(0.62, 0.96), P(0.16, 0.98), P(-0.36, 0.74), P(-0.82, 0.3)], K.base, K.line, 2);
  edtFill(ctx, [P(-0.82, 0.3), P(-0.36, 0.74), P(0.16, 0.98), P(0.2, 0.74), P(-0.2, 0.4), P(-0.5, 0)], K.shade, null);
  // cabelo preso, a nuca escura
  edtFill(ctx, [P(-0.9, -0.34), P(-0.98, 0.1), P(-0.8, 0.46), P(-0.5, 0.3), P(-0.4, -0.3)], EDT_INK, EDT_LINE, 1.4);
  // sobrancelha reta, olho estreito e frio; brilha dourado na lei
  ctx.strokeStyle = EDT_INK; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
  poly(ctx, [P(0.38, -0.28), P(0.9, -0.3)]); ctx.stroke();
  ctx.strokeStyle = K.line; ctx.lineWidth = 1.8;
  poly(ctx, [P(0.5, -0.1), P(0.86, -0.12)]); ctx.stroke();
  if (heat > 0.3) { ctx.fillStyle = `rgba(255,220,140,${heat})`; circle(ctx, 0.74 * hr, -0.11 * hr, 1.8); ctx.fill(); }
  // a pinta de cinábrio entre as sobrancelhas e a boca fechada
  ctx.fillStyle = EDT_RED; circle(ctx, 0.94 * hr, -0.44 * hr, 1.6); ctx.fill();
  ctx.strokeStyle = '#7a2a22'; ctx.lineWidth = 1.6;
  poly(ctx, [P(0.7, 0.62), P(0.94, 0.6)]); ctx.stroke();
  // chapéu de gaze preta: copa redonda na frente e o degrau alto atrás, a fita de borda
  edtFill(ctx, [P(-0.98, -0.46), P(-0.98, -1.5), P(-0.7, -1.78), P(-0.28, -1.78), P(-0.12, -1.44), P(0.5, -1.44), P(0.86, -1.18), P(1.0, -0.74), P(1.0, -0.5)], EDT_INK, EDT_LINE, 2);
  ctx.strokeStyle = 'rgba(239,233,218,0.18)'; ctx.lineWidth = 1.4;
  poly(ctx, [P(-0.84, -1.5), P(-0.4, -1.66)]); ctx.stroke();
  edtFill(ctx, [P(-1.0, -0.62), P(1.02, -0.62), P(1.02, -0.44), P(-1.0, -0.44)], '#2a2620', EDT_LINE, 1.2);
  // o chifre do xiezhi: curto, curvo, dourado, na testa do chapéu
  edtFill(ctx, [P(0.72, -1.22), P(1.02, -1.62), P(1.2, -1.92), P(1.12, -1.6), P(0.9, -1.14)], heat > 0.3 ? '#ffe2a0' : EDT_GOLD, EDT_LINE, 1.4);
  ctx.restore();
  if (ex) edtWing(ctx, ex.wingF, S.R.s, false);
}

// ---------- vara: a metade vermelha, as ponteiras e a fita ----------
function edtStaffFront(ctx, S, s) {
  if (!S.tip || !S.butt) return;
  const raw = S.staffPts || [S.butt, S.tip], pts = raw.length > 2 ? catmullPts(raw, 3) : raw, n = pts.length;
  const half = pts.slice(Math.floor(n / 2));
  if (half.length < 2) return;
  const w = 7 * s;
  ctx.lineCap = 'butt'; ctx.lineJoin = 'round';
  ctx.strokeStyle = EDT_LINE; ctx.lineWidth = w + 3; poly(ctx, half); ctx.stroke();
  ctx.strokeStyle = EDT_RED; ctx.lineWidth = w; poly(ctx, half); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,190,170,0.4)'; ctx.lineWidth = 1.6; poly(ctx, half); ctx.stroke();
  // a emenda dourada e as duas ponteiras de latão
  const m = half[0];
  ctx.fillStyle = EDT_GOLD; circle(ctx, m[0], m[1], w * 0.7); ctx.fill();
  for (const [p, q] of [[pts[n - 1], pts[n - 2]], [pts[0], pts[1]]]) {
    const u = [p[0] - q[0], p[1] - q[1]], L = Math.hypot(u[0], u[1]) || 1, c = [p[0] - u[0] / L * 8 * s, p[1] - u[1] / L * 8 * s];
    ctx.strokeStyle = EDT_LINE; ctx.lineWidth = w + 4; poly(ctx, [c, p]); ctx.stroke();
    ctx.strokeStyle = EDT_GOLD; ctx.lineWidth = w + 1; poly(ctx, [c, p]); ctx.stroke();
  }
}

// ---------- os Autos do oponente: talas de cinábrio cravadas no chão atrás dele ----------
function edtDrawAutos(ctx, M, F) {
  if (!M || !F) return;
  const O = M.fighters[1 - F.slot], n = edtAutosOf(O);
  if (!n) return;
  const d = Math.sign(O.x - F.x) || 1;
  for (let i = 0; i < n; i++) {
    const x = O.x + d * (34 + i * 16), lean = -Math.PI / 2 + d * (0.16 + i * 0.05);
    edtSlipDraw(ctx, x, 2, lean, 44 + i * 4, 6.4, 0.95);
  }
  if (n >= EDT_AUTOS_MAX && Math.sin(M.frame * 0.3) > 0) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = 'rgba(194,53,43,0.35)'; ctx.beginPath(); ctx.ellipse(O.x + d * 50, 0, 50, 8, 0, 0, TAU); ctx.fill();
    ctx.restore();
  }
}

const EDT_HUD_NAME = { PULO: 'PULO', DASH: 'DASH', GUARDA: 'GUARDA', LEVE: 'LEVE', CHUTE: 'CHUTE', PESADO: 'PESADO', ESPECIAL: 'ESPECIAL' };

Object.assign(CHAR_DEFS.edict.look, {
  attach: edtAttach,
  hudLabel(M, F, O) {
    if (F.edtLaws === undefined) return null;
    const n = edtAutosOf(O);
    if (n >= EDT_AUTOS_MAX) return { text: 'PENA MÁXIMA · ↓ PESADO', color: '#ff7a5c' };
    const act = edtLastAct(M, F, 1 - F.slot);
    if (F.edtLaws.length) return { text: `${F.edtLaws.length} ÉDITO${F.edtLaws.length > 1 ? 'S' : ''} · AUTOS ${n}`, color: '#e9cd8c' };
    if (!act) return { text: 'SEM FLAGRANTE', color: '#bdb6a6' };
    return { text: `FLAGRANTE: ${act.cat}`, color: '#e9cd8c' };
  },
  // dois nichos de lei com o tempo que falta, os Autos dele e o flagrante
  hudDraw(ctx, M, F, B) {
    if (F.edtLaws === undefined) return;
    const K = B.K, w = B.w, x = B.x, y = B.y + B.h + 6 * K, left = B.side === 0;
    const nw = Math.min(w * 0.36, 120 * K), nh = 15 * K, gap = 5 * K;
    const O = M.fighters[1 - F.slot], autos = edtAutosOf(O);
    ctx.save();
    ctx.font = `bold ${Math.round(9 * K)}px sans-serif`; ctx.textBaseline = 'middle';
    for (let i = 0; i < EDT_MAX; i++) {
      const law = F.edtLaws[i], bx = left ? x + i * (nw + gap) : x + w - (i + 1) * nw - i * gap;
      ctx.fillStyle = 'rgba(0,0,0,0.8)'; ctx.fillRect(bx - 2 * K, y - 2 * K, nw + 4 * K, nh + 4 * K);
      ctx.strokeStyle = law ? EDT_GOLD : 'rgba(201,162,74,0.35)'; ctx.lineWidth = 1.4 * K; ctx.strokeRect(bx, y, nw, nh);
      if (!law) continue;
      const u = clamp(edtLeft(M, law) / EDT_TIME, 0, 1), au = clamp(law.auth / EDT_AUTH, 0, 1);
      ctx.fillStyle = 'rgba(194,53,43,0.55)'; ctx.fillRect(bx + 1, y + 1, (nw - 2) * u, nh - 2);
      ctx.fillStyle = EDT_GOLD; ctx.fillRect(bx + 1, y + nh - 3 * K, (nw - 2) * au, 2 * K);
      ctx.fillStyle = EDT_PAPER; ctx.textAlign = 'center';
      ctx.fillText(`禁 ${EDT_HUD_NAME[law.cat] || law.cat}`, bx + nw / 2, y + nh * 0.45);
    }
    // os Autos: três talas pequenas
    const ax = left ? x + EDT_MAX * (nw + gap) + 4 * K : x + w - EDT_MAX * (nw + gap) - 4 * K;
    for (let i = 0; i < EDT_AUTOS_MAX; i++) {
      const sx = ax + (left ? 1 : -1) * i * 7 * K;
      ctx.fillStyle = i < autos ? EDT_RED : 'rgba(239,233,218,0.25)'; ctx.fillRect(sx - 2 * K, y, 4 * K, nh);
    }
    const act = edtLastAct(M, F, 1 - F.slot);
    ctx.textAlign = left ? 'left' : 'right';
    ctx.fillStyle = act ? '#e9cd8c' : 'rgba(239,233,218,0.45)';
    ctx.fillText(act ? `FLAGRANTE: ${act.cat}` : 'SEM FLAGRANTE', left ? x : x + w, y + nh + 9 * K);
    if (autos >= EDT_AUTOS_MAX && Math.sin(M.frame * 0.25) > 0) { ctx.strokeStyle = '#ff7a5c'; ctx.lineWidth = 2 * K; ctx.strokeRect(left ? x - 3 * K : x + w - 2 * (nw + gap) - 3 * K, y - 3 * K, 2 * (nw + gap) + 6 * K, nh + 6 * K); }
    ctx.restore();
  },
  // atrás: os Autos cravados atrás do oponente
  drawBack(ctx, S, view, env) {
    const ex = view.extra;
    ctx.save();
    ctx.globalAlpha = S.P[PX.vis];
    if (ex && ex.F) edtDrawAutos(ctx, env.M, ex.F);
    ctx.restore();
  },
  // o corpo: braço de trás com o objeto, pernas, toga, cinto, pano da frente, tubo, selo e cabeça
  drawBody(ctx, S, view, env) {
    const R = S.R, s = R.s, f = Math.sign(S.face) || 1, Fr = edtFrame(S), heat = clamp(S.P[PX.glow], 0, 1), vis = S.P[PX.vis], ex = view.extra;
    const aux = Math.round(S.P[PX.aux]), sbw = S.P[PX.sbw];
    ctx.save();
    ctx.globalAlpha = vis;
    edtTube(ctx, S, Fr, ex, s);
    edtArm(ctx, S.sh, S.eB, S.hB, s, R, this, true);
    edtHand(ctx, S.eB, S.hB, sbw > 0.5 ? 0 : aux, s, f, this, true, env.time);
    edtLeg(ctx, S.hip, S.kB, S.fB, s, f, R, true);
    edtLeg(ctx, S.hip, S.kF, S.fF, s, f, R, false);
    edtTorso(ctx, S, this, Fr, heat);
    ctx.restore();
    for (const cl of view.cloths) if (cl.cfg.layer === 'front') drawCloth(ctx, cl, view.shakeX || 0, vis);
    ctx.save();
    ctx.globalAlpha = vis;
    edtBelt(ctx, S, Fr, s);
    edtSeal(ctx, ex, s);
    edtHead(ctx, S, this, ex, heat);
    ctx.restore();
  },
  // na frente: a metade vermelha da vara e o braço e a mão da frente
  drawFront(ctx, S, view, env) {
    const R = S.R, s = R.s, f = Math.sign(S.face) || 1, vis = S.P[PX.vis];
    ctx.save();
    ctx.globalAlpha = vis;
    if (S.P[PX.spear] > 0.5) edtStaffFront(ctx, S, s);
    edtArm(ctx, S.sh, S.eF, S.hF, s, R, this, false);
    edtHand(ctx, S.eF, S.hF, 0, s, f, this, false, env.time);
    ctx.restore();
  },
});
