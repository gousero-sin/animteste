// Desenho da Nauta, a Astronauta à Deriva: baixa e arredondada dentro de um traje branco de membros finos e juntas largas
// (cotovelo e joelho em anéis cinza, punhos e tornozelos em laranja de segurança). Capacete redondo e GRANDE com visor dourado
// que reflete o palco (um horizonte curvo e um brilho que corre), lâmpada no alto (verde travada, laranja à deriva).
// Mochila quadrada nas costas com antena em mola e dois bocais; o cabo sai da base da mochila. Painel no peito com três luzes.
// Luvas grossas em cinco formas (0 aberta, 1 punho, 2 polegar, 3 dedo, 4 fechada no cabo) e botas de sola magnética com a
// faixa de luz (verde travada, laranja solta). HUD: manômetro, luz das botas e o comprimento do cabo.
'use strict';

function nauFill(ctx, pts, fill, edge, w = 2) {
  poly(ctx, pts); ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = w; ctx.stroke(); }
}
function nauSide(a, b, w) { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; return [-dy / L * w, dx / L * w]; }
const nauMix = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
// tubo do traje de a até b: contorno de tinta, enchimento e as dobras (anéis de costura)
function nauTube(ctx, a, b, w0, w1, col, seam, ink, folds = 2) {
  const n0 = nauSide(a, b, w0), n1 = nauSide(a, b, w1);
  const pts = [[a[0] + n0[0], a[1] + n0[1]], [b[0] + n1[0], b[1] + n1[1]], [b[0] - n1[0], b[1] - n1[1]], [a[0] - n0[0], a[1] - n0[1]]];
  ctx.fillStyle = ink; circle(ctx, a[0], a[1], w0 + 1.6); ctx.fill(); circle(ctx, b[0], b[1], w1 + 1.6); ctx.fill();
  nauFill(ctx, pts, null, ink, 3.2);
  ctx.fillStyle = col; circle(ctx, a[0], a[1], w0); ctx.fill(); circle(ctx, b[0], b[1], w1); ctx.fill();
  nauFill(ctx, pts, col, null);
  ctx.strokeStyle = seam; ctx.lineWidth = 1.3; ctx.lineCap = 'round';
  for (let i = 1; i <= folds; i++) {
    const u = i / (folds + 1), p = nauMix(a, b, u), q = nauSide(a, b, lerp(w0, w1, u) * 0.95);
    ctx.beginPath(); ctx.moveTo(p[0] + q[0], p[1] + q[1]); ctx.quadraticCurveTo(p[0] + (b[0] - a[0]) * 0.06, p[1] + (b[1] - a[1]) * 0.06, p[0] - q[0], p[1] - q[1]); ctx.stroke();
  }
}
// junta larga: anel cinza (cotovelo, joelho) ou laranja (punho, tornozelo)
function nauJoint(ctx, p, r, C, ink) {
  ctx.fillStyle = ink; circle(ctx, p[0], p[1], r + 1.8); ctx.fill();
  ctx.fillStyle = C.base; circle(ctx, p[0], p[1], r); ctx.fill();
  ctx.strokeStyle = C.hi; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(p[0], p[1], r * 0.62, Math.PI * 1.05, Math.PI * 1.7); ctx.stroke();
}
function nauCuff(ctx, a, b, u, w, C, ink) {
  const p = nauMix(a, b, u), q = nauSide(a, b, w), d = [(b[0] - a[0]) * 0.07, (b[1] - a[1]) * 0.07];
  nauFill(ctx, [[p[0] + q[0] - d[0], p[1] + q[1] - d[1]], [p[0] + q[0] + d[0], p[1] + q[1] + d[1]], [p[0] - q[0] + d[0], p[1] - q[1] + d[1]], [p[0] - q[0] - d[0], p[1] - q[1] - d[1]]], C.base, ink, 2);
}

// ---------- luvas ----------
function nauDigit(ctx, x0, y0, x1, y1, w, C, ink) {
  ctx.lineCap = 'round';
  ctx.strokeStyle = ink; ctx.lineWidth = w + 2.6; poly(ctx, [[x0, y0], [x1, y1]]); ctx.stroke();
  ctx.strokeStyle = C.base; ctx.lineWidth = w; poly(ctx, [[x0, y0], [x1, y1]]); ctx.stroke();
}
function nauGlove(ctx, e, h, shape, s, f, L, back) {
  const C = back ? { base: L.gray.shade, hi: L.gray.base } : L.gray, ink = NAUD_INK, a = Math.atan2(h[1] - e[1], h[0] - e[0]);
  ctx.save();
  ctx.translate(h[0], h[1]); ctx.rotate(a); ctx.scale(s * 1.18, s * 1.18 * f);
  // punho do traje: aro laranja
  nauFill(ctx, [[-9, -9], [-1, -10], [-1, 10], [-9, 9]], back ? L.orange.shade : L.orange.base, ink, 1.8);
  if (shape === 1 || shape === 4) {
    // punho fechado: um bloco acolchoado com os nós
    nauFill(ctx, [[-2, -9], [9, -10], [14, -5], [14, 6], [8, 10], [-2, 9]], C.base, ink, 2);
    ctx.strokeStyle = ink; ctx.lineWidth = 1.1;
    for (let i = 0; i < 3; i++) { poly(ctx, [[9, -6 + i * 4.6], [14, -6 + i * 4.6]]); ctx.stroke(); }
    ctx.strokeStyle = C.hi; ctx.lineWidth = 1.6; poly(ctx, [[1, -7], [8, -8]]); ctx.stroke();
    if (shape === 4) {
      // o cabo atravessa a luva fechada
      ctx.strokeStyle = ink; ctx.lineWidth = 5.4; poly(ctx, [[4, -16], [7, 16]]); ctx.stroke();
      ctx.strokeStyle = L.cable.base; ctx.lineWidth = 3; poly(ctx, [[4, -16], [7, 16]]); ctx.stroke();
    }
  } else if (shape === 2) {
    // polegar para cima
    nauFill(ctx, [[-2, -8], [9, -8], [13, -2], [12, 8], [-2, 9]], C.base, ink, 2);
    nauDigit(ctx, 4, -8, 3, -19, 5.4, C, ink);
    ctx.strokeStyle = ink; ctx.lineWidth = 1; for (let i = 0; i < 3; i++) { poly(ctx, [[9, -3 + i * 3.6], [12.6, -3 + i * 3.6]]); ctx.stroke(); }
  } else if (shape === 3) {
    // dedo apontando
    nauFill(ctx, [[-2, -8], [9, -8], [12, 0], [10, 9], [-2, 9]], C.base, ink, 2);
    nauDigit(ctx, 9, -4, 22, -5, 5, C, ink);
  } else {
    // aberta: quatro dedos grossos e o polegar
    nauFill(ctx, [[-2, -9], [11, -10], [13, 7], [-2, 9]], C.base, ink, 2);
    for (let i = 0; i < 4; i++) { const y = -8 + i * 4.8; nauDigit(ctx, 11, y, 19, y - 1 + i * 0.7, 3.8, C, ink); }
    nauDigit(ctx, 3, 8, 9, 14, 4.2, C, ink);
  }
  ctx.restore();
}

// ---------- botas: cano alto, sola grossa magnética com a faixa de luz ----------
function nauBoot(ctx, k, foot, s, f, L, back, mag, t) {
  const up = foot[1] < -4 ? Math.atan2(foot[1] - k[1], foot[0] - k[0]) - f * Math.PI / 2 : 0, ink = NAUD_INK;
  ctx.save();
  ctx.translate(foot[0], Math.min(foot[1], -1)); ctx.rotate(up); ctx.scale(f * s, s);
  const W = back ? L.suit.shade : L.suit.base;
  // cano
  nauFill(ctx, [[-11, -24], [-12, -6], [20, -6], [18, -13], [8, -16], [7, -24]], W, ink, 2.2);
  // tira laranja
  nauFill(ctx, [[-12, -16], [8, -18], [8, -13], [-12, -11]], back ? L.orange.shade : L.orange.base, ink, 1.4);
  // sola
  nauFill(ctx, [[-14, -7], [24, -7], [26, -2], [24, 1], [-14, 1]], back ? L.gray.shade : L.gray.base, ink, 2.2);
  // a faixa do ímã: verde travada, laranja solta; acende no estalo
  const on = mag, col = `rgb(${Math.round(lerp(255, 120, on))},${Math.round(lerp(150, 240, on))},${Math.round(lerp(60, 120, on))})`;
  ctx.fillStyle = col; ctx.fillRect(-11, -3.6, 33, 2.4);
  if (!back) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.25 + 0.2 * Math.sin(t * 3);
    ctx.fillStyle = col; ctx.fillRect(-13, -6, 37, 7); ctx.restore();
  }
  ctx.restore();
}

// ---------- membros ----------
function nauArm(ctx, S, e, h, L, back) {
  const R = S.R, s = R.s, W = back ? L.suit.shade : L.suit.base, ink = NAUD_INK;
  const wrist = nauMix(e, h, 0.86);
  nauTube(ctx, S.sh, e, R.lw * 0.66, R.lw * 0.54, W, L.suit.seam, ink, 2);
  nauTube(ctx, e, wrist, R.lw * 0.54, R.lw * 0.5, W, L.suit.seam, ink, 1);
  nauJoint(ctx, e, R.lw * 0.56, back ? L.gray.shade && { base: L.gray.shade, hi: L.gray.base } : L.gray, ink);
  nauCuff(ctx, e, wrist, 0.9, R.lw * 0.6, back ? { base: L.orange.shade } : L.orange, ink);
  void s;
}
function nauLeg(ctx, S, k, foot, L, back, mag, t) {
  const R = S.R, s = R.s, f = Math.sign(S.face) || 1, W = back ? L.suit.shade : L.suit.base, ink = NAUD_INK;
  const ank = nauMix(k, foot, 0.78);
  nauTube(ctx, S.hip, k, R.lw * 0.74, R.lw * 0.58, W, L.suit.seam, ink, 2);
  nauTube(ctx, k, ank, R.lw * 0.58, R.lw * 0.52, W, L.suit.seam, ink, 1);
  nauBoot(ctx, k, foot, s * 1.05, f, L, back, mag, t);
  nauJoint(ctx, k, R.lw * 0.6, back ? { base: L.gray.shade, hi: L.gray.base } : L.gray, ink);
}

// ---------- tronco: traje redondo, faixa laranja, painel com luzes, mangueira e o carretel do cinto ----------
function nauTorso(ctx, S, L, Fr, ex) {
  const R = S.R, tw = R.tw, T = R.torso, ink = NAUD_INK, s = R.s;
  const at = (a, b) => nauBodyAt(S, Fr, a, b);
  const body = [at(T * 1.02, -tw * 0.62), at(T * 0.86, -tw * 0.98), at(T * 0.45, -tw * 1.04), at(T * 0.05, -tw * 0.9), at(-T * 0.08, -tw * 0.4),
    at(-T * 0.1, tw * 0.3), at(T * 0.06, tw * 0.92), at(T * 0.45, tw * 1.08), at(T * 0.84, tw * 0.96), at(T * 1.04, tw * 0.5)];
  nauFill(ctx, body, L.suit.base, ink, 3.2);
  // sombra das costas e o brilho da barriga
  nauFill(ctx, [at(T * 0.98, -tw * 0.6), at(T * 0.84, -tw * 0.96), at(T * 0.45, -tw * 1.02), at(T * 0.05, -tw * 0.88), at(-T * 0.06, -tw * 0.4), at(T * 0.2, -tw * 0.3), at(T * 0.7, -tw * 0.4)], L.suit.shade, null);
  ctx.strokeStyle = L.suit.hi; ctx.lineWidth = 3; ctx.lineCap = 'round';
  poly(ctx, [at(T * 0.78, tw * 0.7), at(T * 0.5, tw * 0.86), at(T * 0.22, tw * 0.78)]); ctx.stroke();
  // faixa laranja na cintura
  nauFill(ctx, [at(T * 0.16, -tw * 0.98), at(T * 0.16, tw * 1.0), at(T * 0.02, tw * 0.94), at(T * 0.02, -tw * 0.92)], L.orange.base, ink, 2);
  // fivela
  const b = at(T * 0.09, tw * 0.55);
  ctx.fillStyle = L.gray.base; ctx.strokeStyle = ink; ctx.lineWidth = 1.6; ctx.fillRect(b[0] - 4 * s, b[1] - 4 * s, 8 * s, 8 * s); ctx.strokeRect(b[0] - 4 * s, b[1] - 4 * s, 8 * s, 8 * s);
  // painel do peito: caixa cinza com três luzes (combustível, ímã, rádio)
  const p0 = at(T * 0.7, tw * 0.2), p1 = at(T * 0.7, tw * 0.95), p2 = at(T * 0.42, tw * 0.95), p3 = at(T * 0.42, tw * 0.2);
  nauFill(ctx, [p0, p1, p2, p3], L.gray.base, ink, 2);
  const fuel = ex ? ex.fuel : 100, mag = ex ? ex.mag : 1, blink = ex ? Math.sin(ex.t * 0.3) > 0 : true;
  const lights = [fuel > 25 ? '#7cf09a' : (blink ? '#ff4a2a' : '#5a1a10'), mag > 0.5 ? '#7cf09a' : '#ff9a3a', blink ? '#ffe36a' : '#6a5a20'];
  for (let i = 0; i < 3; i++) {
    const q = nauMix(nauMix(p0, p3, 0.5), nauMix(p1, p2, 0.5), 0.2 + i * 0.3);
    ctx.fillStyle = ink; circle(ctx, q[0], q[1], 3.2 * s); ctx.fill();
    ctx.fillStyle = lights[i]; circle(ctx, q[0], q[1], 2.1 * s); ctx.fill();
  }
  // mangueira do painel ao colar do capacete
  const h0 = nauMix(p0, p1, 0.3), h1 = at(T * 1.04, tw * 0.3);
  ctx.strokeStyle = ink; ctx.lineWidth = 5.4 * s; ctx.beginPath(); ctx.moveTo(h0[0], h0[1]); ctx.quadraticCurveTo(h0[0] + Fr.nx * 10 * s, h0[1] + Fr.ny * 10 * s - 6, h1[0], h1[1]); ctx.stroke();
  ctx.strokeStyle = L.gray.hi; ctx.lineWidth = 3 * s; ctx.stroke();
}
// carretel no cinto com o cabo enrolado (travada)
function nauCoil(ctx, S, L, Fr, k) {
  if (k < 0.04) return;
  const c = nauBeltPt(S, Fr), s = S.R.s, ink = NAUD_INK;
  ctx.save(); ctx.globalAlpha *= k;
  for (let i = 0; i < 3; i++) {
    ctx.strokeStyle = ink; ctx.lineWidth = 4.6; ctx.beginPath(); ctx.ellipse(c[0] - Fr.f * i * 2, c[1] + i * 1.5, 11 * s, 7 * s, 0.3 * Fr.f, 0, TAU); ctx.stroke();
    ctx.strokeStyle = i === 1 ? L.cable.stripe : L.cable.base; ctx.lineWidth = 2.4; ctx.stroke();
  }
  ctx.restore();
}

// ---------- mochila, antena, jatos ----------
function nauPack(ctx, S, L, Fr, ex) {
  const B = nauPackBox(S, Fr), ink = NAUD_INK, s = S.R.s, a = Math.atan2(Fr.uy, Fr.ux) - Math.PI / 2;
  ctx.save();
  ctx.translate(B.c[0], B.c[1]); ctx.rotate(a);
  const w = B.hw * Math.max(0.55, Fr.fa), h = B.hh;
  // corpo da mochila: caixa de cantos redondos
  ctx.beginPath(); ctx.roundRect(-w, -h, w * 2, h * 2, 6 * s); ctx.fillStyle = L.suit.shade; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = 3; ctx.stroke();
  ctx.beginPath(); ctx.roundRect(-w + 3, -h + 3, w * 2 - 6, h * 0.9, 4 * s); ctx.fillStyle = L.suit.base; ctx.fill();
  // abas laranja e o bocal duplo embaixo
  ctx.fillStyle = L.orange.base; ctx.fillRect(-w + 2, h * 0.2, w * 2 - 4, 5 * s); ctx.strokeStyle = ink; ctx.lineWidth = 1.4; ctx.strokeRect(-w + 2, h * 0.2, w * 2 - 4, 5 * s);
  for (const x of [-w * 0.5, w * 0.5]) { nauFill(ctx, [[x - 4 * s, -h], [x + 4 * s, -h], [x + 6 * s, -h - 7 * s], [x - 6 * s, -h - 7 * s]], L.gray.base, ink, 1.6); }
  ctx.restore();
  // antena: sai do alto da mochila e verga com a mola
  const top = nauBodyAt(S, Fr, S.R.torso * 1.08, -S.R.tw * 1.5), ang = Math.atan2(Fr.uy, Fr.ux) + (ex ? ex.ant.a : 0) * Fr.f;
  const L1 = 26 * s, mid = [top[0] + Math.cos(ang - 0.2 * Fr.f) * L1 * 0.5, top[1] + Math.sin(ang - 0.2 * Fr.f) * L1 * 0.5], tip = [top[0] + Math.cos(ang) * L1, top[1] + Math.sin(ang) * L1];
  ctx.strokeStyle = ink; ctx.lineWidth = 3.4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(top[0], top[1]); ctx.quadraticCurveTo(mid[0], mid[1], tip[0], tip[1]); ctx.stroke();
  ctx.strokeStyle = L.gray.hi; ctx.lineWidth = 1.6; ctx.stroke();
  const on = ex ? ex.light : 1;
  ctx.fillStyle = ink; circle(ctx, tip[0], tip[1], 3.6); ctx.fill();
  ctx.fillStyle = on > 0.5 ? '#ff4a2a' : '#7a1a10'; circle(ctx, tip[0], tip[1], 2.4); ctx.fill();
  if (on > 0.5) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(255,80,40,0.35)'; circle(ctx, tip[0], tip[1], 7); ctx.fill(); ctx.restore(); }
}
// chama de jato: cone de gás branco-azulado (frio) com núcleo branco; hot = laranja (as botas na decolagem)
function nauFlame(ctx, p, dx, dy, len, w, k, hot, L, t) {
  if (k < 0.03) return;
  const nx = -dy, ny = dx, fl = len * k * (0.85 + 0.15 * Math.sin(t * 40));
  const C = hot ? L.fire : null;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (const [m, a, col] of [[1, 0.35, C ? '255,106,31' : '150,190,230'], [0.6, 0.6, C ? '255,179,71' : '210,230,255'], [0.3, 0.9, '255,255,255']]) {
    ctx.fillStyle = `rgba(${col},${a * k})`;
    ctx.beginPath(); ctx.moveTo(p[0] + nx * w * m, p[1] + ny * w * m);
    ctx.quadraticCurveTo(p[0] + dx * fl * 0.5 + nx * w * m * 1.4, p[1] + dy * fl * 0.5 + ny * w * m * 1.4, p[0] + dx * fl * m, p[1] + dy * fl * m);
    ctx.quadraticCurveTo(p[0] + dx * fl * 0.5 - nx * w * m * 1.4, p[1] + dy * fl * 0.5 - ny * w * m * 1.4, p[0] - nx * w * m, p[1] - ny * w * m);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}
function nauJets(ctx, S, L, Fr, ex, t) {
  if (!ex) return;
  const out = nauBodyAt(S, Fr, S.R.torso * 0.24, -S.R.tw * 1.3), s = S.R.s;
  if (ex.jetBack > 0.03) {
    const d = ex.jetDir, Ld = Math.hypot(d[0], d[1]) || 1;
    nauFlame(ctx, out, d[0] / Ld, d[1] / Ld, 90 * s, 9 * s, ex.jetBack, false, L, t);
  }
  if (ex.puff > 0.03) {
    const d = ex.puffDir, Ld = Math.hypot(d[0], d[1]) || 1, p = nauBodyAt(S, Fr, S.R.torso * 0.7, -S.R.tw * 1.6);
    nauFlame(ctx, p, d[0] / Ld, d[1] / Ld, 46 * s, 6 * s, ex.puff, false, L, t);
  }
  if (ex.jetBoot > 0.03) for (const ft of [S.fF, S.fB]) nauFlame(ctx, [ft[0], ft[1] + 2], 0, 1, 110 * s, 10 * s, ex.jetBoot, true, L, t);
}

// ---------- o cabo e a âncora ----------
function nauCableDraw(ctx, ex, L, s) {
  if (!ex || ex.out < 0.04 || !ex.cable.ready) return;
  const raw = ex.cable.pts.map(p => [p[0], p[1]]), pts = ex.taut > 0.6 && ex.twang < 0.1 ? [raw[0], raw[raw.length - 1]] : catmullPts(raw, 2);
  ctx.save(); ctx.globalAlpha *= clamp(ex.out * 1.6, 0, 1);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = NAUD_INK; ctx.lineWidth = 5.2; poly(ctx, pts); ctx.stroke();
  ctx.strokeStyle = L.cable.base; ctx.lineWidth = 2.8; poly(ctx, pts); ctx.stroke();
  ctx.strokeStyle = L.cable.stripe; ctx.lineWidth = 2.8; ctx.setLineDash([5, 13]); ctx.lineDashOffset = -ex.len * 0.4; poly(ctx, pts); ctx.stroke(); ctx.setLineDash([]);
  // esticado: brilho na linha
  if (ex.taut > 0.2) { ctx.strokeStyle = `rgba(255,255,255,${0.5 * ex.taut})`; ctx.lineWidth = 1; poly(ctx, pts); ctx.stroke(); }
  // a âncora: pino cravado no chão com aro e luz
  if (ex.out > 0.7) {
    const x = ex.anchorX, k = clamp((ex.out - 0.7) / 0.3, 0, 1);
    ctx.globalAlpha *= k;
    nauFill(ctx, [[x - 9 * s, -6], [x + 9 * s, -6], [x + 3 * s, 8], [x - 3 * s, 8]], L.gray.base, NAUD_INK, 2);
    ctx.strokeStyle = NAUD_INK; ctx.lineWidth = 4.4; circle(ctx, x, -14 * s, 7 * s); ctx.stroke();
    ctx.strokeStyle = L.orange.base; ctx.lineWidth = 2.4; circle(ctx, x, -14 * s, 7 * s); ctx.stroke();
    ctx.fillStyle = Math.sin((ex.t || 0) * 0.2) > 0 ? '#ff6a1f' : '#7a2a06'; circle(ctx, x, -6, 2.4); ctx.fill();
  }
  ctx.restore();
}

// ---------- capacete ----------
function nauHelmet(ctx, S, L, ex, heat, t) {
  const R = S.R, hr = R.hr * 1.32, H = nauHeadFrame(S), ink = NAUD_INK, k = Math.max(0.5, H.fa);
  const c = [S.head[0] + H.nx * R.hr * 0.12 + H.ux * R.hr * 0.05, S.head[1] + H.ny * R.hr * 0.12 + H.uy * R.hr * 0.05];
  // colar do capacete
  const nk = nauMix(S.neck, S.head, 0.15);
  ctx.fillStyle = ink; ctx.beginPath(); ctx.ellipse(nk[0], nk[1], hr * 0.72, hr * 0.3, Math.atan2(H.uy, H.ux) + Math.PI / 2, 0, TAU); ctx.fill();
  ctx.fillStyle = L.orange.base; ctx.beginPath(); ctx.ellipse(nk[0], nk[1], hr * 0.66, hr * 0.24, Math.atan2(H.uy, H.ux) + Math.PI / 2, 0, TAU); ctx.fill();
  ctx.save();
  ctx.transform(H.nx * k, H.ny * k, H.ux, H.uy, c[0], c[1]);
  // casco
  ctx.fillStyle = ink; circle(ctx, 0, 0, hr + 2.2); ctx.fill();
  ctx.fillStyle = L.suit.base; circle(ctx, 0, 0, hr); ctx.fill();
  ctx.fillStyle = L.suit.shade; ctx.beginPath(); ctx.arc(0, 0, hr, Math.PI * 0.55, Math.PI * 1.45); ctx.arc(-hr * 0.25, 0, hr * 0.82, Math.PI * 1.4, Math.PI * 0.6, true); ctx.closePath(); ctx.fill();
  // lâmpada do alto, de lado
  const lampOn = ex ? ex.light : 1, drift = ex ? ex.mag < 0.5 : false;
  nauFill(ctx, [[-hr * 0.5, hr * 0.84], [-hr * 0.1, hr * 0.96], [-hr * 0.12, hr * 1.14], [-hr * 0.46, hr * 1.04]], L.gray.base, ink, 1.6);
  ctx.fillStyle = drift ? (lampOn > 0.5 ? '#ff8a2a' : '#6a2a08') : (lampOn > 0.5 ? '#7cf09a' : '#1f5a2a'); circle(ctx, -hr * 0.3, hr * 1.04, 2.6); ctx.fill();
  // visor dourado: a metade da frente, com a borda cinza
  const vx = hr * 0.2, vr = hr * 0.78;
  ctx.fillStyle = L.gray.base; ctx.beginPath(); ctx.ellipse(vx, -hr * 0.02, vr + 3, vr * 0.92 + 3, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = ink; ctx.lineWidth = 2; ctx.stroke();
  const g = ctx.createLinearGradient(vx - vr, vr, vx + vr, -vr);
  g.addColorStop(0, L.visor.deep); g.addColorStop(0.45, L.visor.shade); g.addColorStop(0.75, L.visor.base); g.addColorStop(1, L.visor.hi);
  ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(vx, -hr * 0.02, vr, vr * 0.92, 0, 0, TAU); ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.ellipse(vx, -hr * 0.02, vr, vr * 0.92, 0, 0, TAU); ctx.clip();
  // o reflexo do palco: um horizonte curvo e o chão escuro embaixo
  ctx.fillStyle = 'rgba(40,24,4,0.35)'; ctx.beginPath(); ctx.ellipse(vx, -vr * 1.1, vr * 1.6, vr * 0.9, 0, Math.PI * 0.05, Math.PI * 0.95); ctx.fill();
  ctx.strokeStyle = 'rgba(255,243,196,0.5)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.ellipse(vx, -vr * 1.1, vr * 1.6, vr * 0.9, 0, Math.PI * 0.12, Math.PI * 0.88); ctx.stroke();
  // o brilho que corre pelo vidro
  const gl = ex ? ex.glint : 0, gx = vx + lerp(-vr * 1.2, vr * 1.2, gl);
  ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(vx - vr * 0.1, vr * 0.05, vr * 0.72, Math.PI * 0.18, Math.PI * 0.42); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.fillRect(gx - 3, -vr, 6, vr * 2);
  ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(gx + 7, -vr, 3, vr * 2);
  // o hálito embaça o vidro por dentro
  const fog = ex ? ex.fog : 0;
  if (fog > 0.03) { ctx.fillStyle = `rgba(240,244,250,${0.45 * fog})`; ctx.beginPath(); ctx.ellipse(vx + vr * 0.3, -vr * 0.5, vr * 0.5 * (0.6 + fog * 0.4), vr * 0.3, 0, 0, TAU); ctx.fill(); }
  // o calor do supremo: o visor acende laranja
  if (heat > 0.05) { ctx.fillStyle = `rgba(255,140,40,${0.45 * heat})`; ctx.fillRect(vx - vr, -vr, vr * 2, vr * 2); }
  ctx.restore();
  ctx.restore();
  void t;
}

// ---------- HUD ----------
function nauGauge(ctx, cx, cy, r, v, K) {
  ctx.fillStyle = '#14161c'; circle(ctx, cx, cy, r + 2 * K); ctx.fill();
  ctx.fillStyle = '#eef0f2'; circle(ctx, cx, cy, r); ctx.fill();
  // faixa vermelha (reserva) e o resto
  ctx.lineWidth = 2.4 * K;
  ctx.strokeStyle = '#ff4a2a'; ctx.beginPath(); ctx.arc(cx, cy, r * 0.74, Math.PI * 0.75, Math.PI * 0.75 + Math.PI * 1.5 * 0.12); ctx.stroke();
  ctx.strokeStyle = '#8a93a0'; ctx.beginPath(); ctx.arc(cx, cy, r * 0.74, Math.PI * 0.75 + Math.PI * 1.5 * 0.12, Math.PI * 2.25); ctx.stroke();
  const a = Math.PI * 0.75 + Math.PI * 1.5 * clamp(v / 100, 0, 1);
  ctx.strokeStyle = '#ff6a1f'; ctx.lineWidth = 2 * K; ctx.lineCap = 'round';
  poly(ctx, [[cx, cy], [cx + Math.cos(a) * r * 0.82, cy + Math.sin(a) * r * 0.82]]); ctx.stroke();
  ctx.fillStyle = '#14161c'; circle(ctx, cx, cy, 2 * K); ctx.fill();
}

Object.assign(CHAR_DEFS.nauta.look, {
  attach: nauAttach,
  hudLabel(M, F) {
    if (F.nauFuel === undefined) return null;
    if (F.nauFuel < 8 && (F.nauDrift || F.nauDryT > 0)) return { text: 'SEM COMBUSTÍVEL', color: '#ff6a4a' };
    if (F.nauDrift && F.nauTaut) return { text: 'CABO NO FIM', color: '#ffd29a' };
    if (F.nauDrift) return { text: 'À DERIVA', color: '#ffb36a' };
    return { text: 'BOTAS TRAVADAS', color: '#9ff0b4' };
  },
  // manômetro do combustível, luz das botas e o comprimento do cabo, abaixo do medidor
  hudDraw(ctx, M, F, B) {
    if (F.nauFuel === undefined) return;
    const K = B.K, left = B.side === 0, h = 26 * K, w = Math.min(B.w * 0.62, 190 * K), y = B.y + B.h + 6 * K;
    const x = left ? B.x : B.x + B.w - w;
    ctx.fillStyle = 'rgba(0,0,0,0.78)'; ctx.fillRect(x - 3 * K, y - 3 * K, w + 6 * K, h + 6 * K);
    const r = h * 0.48, gx = left ? x + r + 2 * K : x + w - r - 2 * K, cy = y + h / 2;
    nauGauge(ctx, gx, cy, r, F.nauFuel, K);
    // luz das botas
    const bx = left ? gx + r + 14 * K : gx - r - 14 * K, on = !F.nauDrift;
    ctx.fillStyle = '#14161c'; circle(ctx, bx, cy, 7 * K); ctx.fill();
    ctx.fillStyle = on ? '#7cf09a' : '#ff9a3a'; circle(ctx, bx, cy, 5 * K); ctx.fill();
    if (!on && Math.sin(M.frame * 0.25) > 0) { ctx.strokeStyle = '#ffd29a'; ctx.lineWidth = 1.4 * K; circle(ctx, bx, cy, 8.5 * K); ctx.stroke(); }
    // o cabo: barra que enche com a distância até a âncora
    const cw = w - (r * 2 + 36 * K), cx = left ? bx + 12 * K : bx - 12 * K - cw;
    const len = F.nauDrift ? clamp(Math.hypot(F.x - F.nauAnchor, F.y - NAU_PACK) / NAU_CABLE, 0, 1) : 0;
    ctx.fillStyle = '#2a2d36'; ctx.fillRect(cx, cy - 3 * K, cw, 6 * K);
    ctx.fillStyle = F.nauTaut ? '#ffd29a' : '#d9dde2';
    if (left) ctx.fillRect(cx, cy - 3 * K, cw * len, 6 * K); else ctx.fillRect(cx + cw * (1 - len), cy - 3 * K, cw * len, 6 * K);
    ctx.strokeStyle = '#ff6a1f'; ctx.lineWidth = 1.2 * K; ctx.setLineDash([3 * K, 6 * K]); ctx.strokeRect(cx, cy - 3 * K, cw, 6 * K); ctx.setLineDash([]);
  },
  // atrás: o cabo, os jatos, a mochila e a antena
  drawBack(ctx, S, view, env) {
    const ex = view.extra, Fr = nauFrame(S);
    ctx.save();
    ctx.globalAlpha = S.P[PX.vis];
    nauCableDraw(ctx, ex, this, S.R.s);
    nauJets(ctx, S, this, Fr, ex, env.time);
    nauPack(ctx, S, this, Fr, ex);
    ctx.restore();
  },
  // o corpo: braço e perna de trás, perna da frente, tronco, carretel, tira da coxa e capacete
  drawBody(ctx, S, view, env) {
    const ex = view.extra, Fr = nauFrame(S), vis = S.P[PX.vis], t = env.time, mag = ex ? ex.mag : 1, f = Fr.f;
    ctx.save();
    ctx.globalAlpha = vis;
    nauArm(ctx, S, S.eB, S.hB, this, true);
    nauGlove(ctx, S.eB, S.hB, Math.round(S.P[PX.nk]), S.R.s, f, this, true);
    nauLeg(ctx, S, S.kB, S.fB, this, true, mag, t);
    nauLeg(ctx, S, S.kF, S.fF, this, false, mag, t);
    nauTorso(ctx, S, this, Fr, ex);
    nauCoil(ctx, S, this, Fr, ex ? 1 - ex.out : 1);
    ctx.restore();
    for (const cl of view.cloths) if (cl.cfg.layer === 'front' && cl.cfg.bone[0] !== 'eF') drawCloth(ctx, cl, view.shakeX || 0, vis);
    ctx.save();
    ctx.globalAlpha = vis;
    nauHelmet(ctx, S, this, ex, clamp(S.P[PX.glow], 0, 1), t);
    ctx.restore();
  },
  // na frente: o braço e a luva da frente e a tira de velcro do antebraço
  drawFront(ctx, S, view) {
    const vis = S.P[PX.vis], f = Math.sign(S.face) || 1;
    ctx.save();
    ctx.globalAlpha = vis;
    nauArm(ctx, S, S.eF, S.hF, this, false);
    ctx.restore();
    for (const cl of view.cloths) if (cl.cfg.layer === 'front' && cl.cfg.bone[0] === 'eF') drawCloth(ctx, cl, view.shakeX || 0, vis);
    ctx.save();
    ctx.globalAlpha = vis;
    nauGlove(ctx, S.eF, S.hF, Math.round(S.P[PX.aux]), S.R.s, f, this, false);
    ctx.restore();
  },
});
