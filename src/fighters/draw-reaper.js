// Desenho do Ceifador de Sangue (motor 4.5): o corpo, a foice e o HUD (ganchos look.drawBack / drawBody / drawFront).
// Um ceifeiro de campo: manto vinho quase preto com forro rubro, a sobrecapa curta, a saia longa em farrapos que cobre
// os pés (ele boia um palmo), mangas largas, mãos enfaixadas em linho cru, o cinto de corda de palha com três espigas
// secas e a pedra de amolar; o capuz fundo de ponta longa com debrum rubro e a máscara de osso lisa — os dois pontos
// rubros só aparecem quando ele ergue a cabeça. A FOICE: cabo de freixo escuro em S leve, dois punhos de madeira, conto
// de ferro; a lâmina em crescente de aço frio (dorso escuro, fio de luz) e, molhada, a lâmina de sangue que continua o
// crescente além da ponta (draw-reaper-rig.js, cefLaminaGeo). Contorno de tinta em tudo e fio de luz rubro no escuro.
// A foice genérica do desenho é trocada pela daqui: drawBody a desenha e esconde `S.tip` até o drawFront devolver.
// HUD: o arco do crescente sob o medidor (enche do cabo para a ponta, marcas em 20, 40 e 80) e a vida fora do corpo.
'use strict';

const CEF_PAL = {
  ink: '#14151b', tinta: '#0b0205', manto: '#2a070f', mantoHi: '#4a0f1d', forro: '#7a0a18', capuz: '#160307', debrum: '#b5122e',
  osso: '#e7ddd2', ossoSombra: '#a99c90', linho: '#b9ab93', linhoSombra: '#8a7d68', palha: '#c9a45a', palhaHi: '#ecd08a', palhaLo: '#8a6c30',
  freixo: '#2a1410', freixoHi: '#5a3324', ferro: '#4a4d58', aco: '#c9ccd4', acoHi: '#f4f6fa', dorso: '#5d6170', pedra: '#6f6c66', pedraHi: '#a19d94',
  sangue: '#8e0717', sangueHi: '#e8283e', sangueInk: '#1c0105', olho: '#ff2a44', calca: '#160307',
};
const cefMix = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
function cefFill(ctx, pts, fill, edge, w = 1.6) {
  poly(ctx, pts); ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = w; ctx.stroke(); }
}
// traço com contorno de tinta (membros, mangas, cabo)
function cefTraco(ctx, pts, w, fill, edge = CEF_PAL.ink, ew = 3) {
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = edge; ctx.lineWidth = w + ew; poly(ctx, pts); ctx.stroke();
  ctx.strokeStyle = fill; ctx.lineWidth = w; poly(ctx, pts); ctx.stroke();
}
// referencial da cabeça: H centro, u do pescoço para o alto da cabeça, n para a frente do rosto
function cefCabecaFr(S) {
  const f = Math.sign(S.face) || 1, fa = Math.max(0.3, Math.abs(S.face));
  let ux = S.head[0] - S.neck[0], uy = S.head[1] - S.neck[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  const r = S.R.hr, H = S.head, nx = -uy * f, ny = ux * f;
  return { f, fa, r, H, ux, uy, nx, ny, P: (x, y) => [H[0] + nx * x * r * fa + ux * y * r, H[1] + ny * x * r * fa + uy * y * r] };
}
// referencial do tronco
function cefTroncoFr(S) {
  const f = Math.sign(S.face) || 1;
  let ux = S.neck[0] - S.hip[0], uy = S.neck[1] - S.hip[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  return { f, ux, uy, nx: -uy * f, ny: ux * f, T: d, P: (a, b) => [S.hip[0] + ux * a + (-uy * f) * b, S.hip[1] + uy * a + (ux * f) * b] };
}

// ---------- a foice ----------
// o cabo: freixo escuro em S leve (desenho fixo, não verga), dois punhos de madeira e o conto de ferro
function cefCabo(ctx, S, o = {}) {
  const P = CEF_PAL, s = S.R.s, B = S.butt, T = S.tip, f = Math.sign(S.face) || 1;
  const dx = T[0] - B[0], dy = T[1] - B[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, nx = -uy * f, ny = ux * f;
  const at = (t, k) => [B[0] + dx * t + nx * k * s, B[1] + dy * t + ny * k * s];
  const curva = [];
  for (let i = 0; i <= 8; i++) { const t = i / 8; curva.push(at(t, 4 * Math.sin(TAU * t) * (1 - t * 0.3))); }
  cefTraco(ctx, curva, 6 * s, P.freixo, P.ink, 3);
  ctx.strokeStyle = P.freixoHi; ctx.lineWidth = 1.2 * s; poly(ctx, curva.slice(1, 7).map(p => [p[0] - nx * 1.4 * s, p[1] - ny * 1.4 * s])); ctx.stroke();
  // fio de luz rubro no escuro (lê no palco escuro)
  ctx.strokeStyle = 'rgba(181,18,46,0.55)'; ctx.lineWidth = 0.9 * s; poly(ctx, curva.slice(2, 8).map(p => [p[0] + nx * 3 * s, p[1] + ny * 3 * s])); ctx.stroke();
  // os dois punhos (do lado da lâmina)
  const tw = 1 - 2 * clamp(S.P ? S.P[PX.aux] : 0, 0, 1);
  for (const t of [0.42, 0.72]) {
    const a = at(t, 0), b = [a[0] + nx * 15 * s * tw - ux * 3 * s, a[1] + ny * 15 * s * tw - uy * 3 * s];
    cefTraco(ctx, [a, b], 4.4 * s, P.freixoHi, P.ink, 2.6);
  }
  // o conto de ferro: a ponteira de baixo
  const c0 = at(0, 0), c1 = at(0.07, 0);
  cefTraco(ctx, [c0, c1], 7.4 * s, P.ferro, P.ink, 2.4);
  ctx.fillStyle = P.ink; circle(ctx, c0[0] - ux * 2 * s, c0[1] - uy * 2 * s, 2.6 * s); ctx.fill();
  // a virola onde a lâmina encaixa
  const v0 = at(0.95, 0);
  cefTraco(ctx, [v0, T], 8 * s, P.ferro, P.ink, 2.2);
  void o;
}
// a lâmina de aço e a de sangue (geometria de cefLaminaGeo)
function cefLamina(ctx, G, ex, t) {
  const P = CEF_PAL, s = G.s;
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const contorno = G.lombo.concat(G.fio.slice(0, 10).reverse());
  if (Math.abs(G.tw) <= 0.15) {
    // de fio (torcendo): só a linha da lâmina
    cefTraco(ctx, G.fio, 3 * s, P.aco, P.ink, 2.4);
  } else {
    cefFill(ctx, contorno, P.aco, P.ink, 2.6);
    // o dorso escuro, junto do lombo
    const dorso = G.lombo.slice(0, 10).concat(G.lombo.slice(0, 10).reverse().map((p, i) => cefMix(p, G.fio[9 - i], 0.34)));
    cefFill(ctx, dorso, P.dorso, null);
    // o fio de luz no gume
    ctx.strokeStyle = P.acoHi; ctx.lineWidth = 1.5 * s; poly(ctx, G.fio.slice(1, 10).map((p, i) => cefMix(p, G.lombo[i + 1], 0.12))); ctx.stroke();
    // o sulco de sangue: risca vermelha que enche com o Gume
    const k = ex ? clamp(ex.g / 120, 0, 1) : 0;
    if (k > 0.02) {
      const sulco = G.lombo.slice(1, 9).map((p, i) => cefMix(p, G.fio[i + 1], 0.42));
      ctx.strokeStyle = P.sangueInk; ctx.lineWidth = 2.6 * s; poly(ctx, sulco); ctx.stroke();
      ctx.strokeStyle = P.sangueHi; ctx.lineWidth = 1.4 * s; poly(ctx, sulco.slice(0, Math.max(2, Math.round(sulco.length * k)))); ctx.stroke();
    }
    ctx.strokeStyle = P.ink; ctx.lineWidth = 2.2 * s; poly(ctx, contorno); ctx.closePath(); ctx.stroke();
  }
  if (G.sangue) cefLaminaSangue(ctx, G, ex, t);
}
// a lâmina de sangue: miolo escuro, borda viva de 2 px, contorno de tinta; a superfície líquida ondula (5 molas)
function cefLaminaSangue(ctx, G, ex, t) {
  const P = CEF_PAL, Sg = G.sangue, borda = Sg.borda.map(p => p.slice());
  if (ex && ex.liq) {
    const n = borda.length;
    for (let i = 0; i < 5; i++) {
      const j = Math.min(n - 2, 1 + Math.round(i * (n - 3) / 4)), a = borda[j - 1], b = borda[j + 1];
      let px = -(b[1] - a[1]), py = b[0] - a[0];
      const l = Math.hypot(px, py) || 1; px /= l; py /= l;
      const w = ex.liq.x[i] + Math.sin(t * 0.16 + i * 1.7) * 0.8;
      borda[j][0] += px * w; borda[j][1] += py * w;
    }
  }
  const todos = borda.concat(Sg.dentro);
  cefFill(ctx, todos, P.sangue, P.sangueInk, 3.2);
  ctx.strokeStyle = P.sangueHi; ctx.lineWidth = 2; ctx.lineCap = 'round'; poly(ctx, borda); ctx.stroke();
  // um brilho úmido curto (tinta, não brilho chapado)
  ctx.strokeStyle = 'rgba(255,170,180,0.55)'; ctx.lineWidth = 1; poly(ctx, borda.slice(2, Math.max(3, borda.length - 2)).map(p => [p[0], p[1] + 2.5])); ctx.stroke();
}
// os fios de sangue e as gotas
function cefFiosDraw(ctx, ex, s) {
  const P = CEF_PAL;
  for (const r of ex.fios) {
    if (!r.ready || r.seg * (r.n - 1) < 4 * s) continue;
    const pts = catmullPts(r.pts.map(p => [p[0], p[1]]), 2);
    ctx.fillStyle = P.sangueInk; taper(ctx, pts, 4.2 * s, 1.6 * s); ctx.fill();
    ctx.fillStyle = P.sangue; taper(ctx, pts, 2.6 * s, 0.8 * s); ctx.fill();
    const e = r.pts[r.n - 1];
    ctx.fillStyle = P.sangueHi; circle(ctx, e[0], e[1] + 1, 1.8 * s); ctx.fill();
  }
  for (const d of ex.gotas) {
    ctx.fillStyle = P.sangueInk; ctx.beginPath(); ctx.ellipse(d.x, d.y, d.r + 1, d.r * 1.6 + 1, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = P.sangue; ctx.beginPath(); ctx.ellipse(d.x, d.y, d.r, d.r * 1.6, 0, 0, TAU); ctx.fill();
  }
}
// a foice inteira (na mão, ou largada/fincada pelo aparelho)
function cefFoice(ctx, S, ex, t) {
  cefCabo(ctx, S);
  const G = ex && ex.geo && ex.S === S ? ex.geo : cefLaminaGeo(S, ex ? ex.ext : 0, 0);
  if (G) cefLamina(ctx, G, ex, t);
  if (ex) cefFiosDraw(ctx, ex, S.R.s);
}
// a foice fora da mão: o esqueleto mínimo para o cabo e a lâmina
function cefFoiceSolta(ctx, so, R, ex, t) {
  const P = new Float32Array(NP);
  const S = { butt: so.butt, tip: so.tip, face: so.face, R, P };
  cefCabo(ctx, S);
  const G = cefLaminaGeo(S, 0, 0);
  if (G) cefLamina(ctx, G, null, t);
  void ex;
}

// ---------- o corpo ----------
// manga larga do ombro ao pulso, com a barra em farrapo, e a mão enfaixada em linho cru
function cefBraco(ctx, S, e, h, tras) {
  const P = CEF_PAL, s = S.R.s, sh = S.sh, E = S[e], Hd = S[h];
  cefTraco(ctx, [sh, E, cefMix(E, Hd, 0.62)], 13 * s, tras ? P.capuz : P.manto, P.tinta, 3);
  // a barra da manga: três pontas
  const m = cefMix(E, Hd, 0.62), ax = Hd[0] - E[0], ay = Hd[1] - E[1], al = Math.hypot(ax, ay) || 1, px = -ay / al, py = ax / al;
  cefFill(ctx, [[m[0] + px * 8 * s, m[1] + py * 8 * s], [m[0] + ax / al * 7 * s + px * 5 * s, m[1] + ay / al * 7 * s + py * 5 * s], [m[0] + ax / al * 3 * s, m[1] + ay / al * 3 * s],
    [m[0] + ax / al * 8 * s - px * 4 * s, m[1] + ay / al * 8 * s - py * 4 * s], [m[0] - px * 8 * s, m[1] - py * 8 * s]], tras ? P.capuz : P.manto, P.tinta, 1.6);
  if (!tras) { ctx.strokeStyle = 'rgba(181,18,46,0.6)'; ctx.lineWidth = 1 * s; poly(ctx, [cefMix(sh, E, 0.1), cefMix(E, Hd, 0.5)]); ctx.stroke(); }
  // a mão enfaixada: o linho em voltas diagonais
  cefTraco(ctx, [cefMix(E, Hd, 0.7), Hd], 8.4 * s, P.linho, P.ink, 2.6);
  ctx.strokeStyle = P.linhoSombra; ctx.lineWidth = 1 * s;
  for (const u of [0.76, 0.86, 0.95]) { const q = cefMix(E, Hd, u); poly(ctx, [[q[0] + px * 4 * s, q[1] + py * 4 * s], [q[0] - px * 4 * s + ax / al * 3 * s, q[1] - py * 4 * s + ay / al * 3 * s]]); ctx.stroke(); }
  ctx.fillStyle = P.linho; ctx.strokeStyle = P.ink; ctx.lineWidth = 2; circle(ctx, Hd[0], Hd[1], 5.4 * s); ctx.fill(); ctx.stroke();
}
// pernas enfaixadas escuras sob a saia; o pé de ponta quando ele boia
function cefPerna(ctx, S, kn, ft, tras, boia) {
  const P = CEF_PAL, s = S.R.s, K = S[kn], Fp = S[ft], f = Math.sign(S.face) || 1;
  cefTraco(ctx, [S.hip, K, Fp], 10 * s, tras ? '#0d0204' : P.calca, P.tinta, 2.8);
  ctx.strokeStyle = 'rgba(185,171,147,0.35)'; ctx.lineWidth = 1 * s;
  for (const u of [0.45, 0.65, 0.85]) { const q = cefMix(K, Fp, u); poly(ctx, [[q[0] - 5 * s, q[1] - 2 * s], [q[0] + 5 * s, q[1] + 2 * s]]); ctx.stroke(); }
  // o pé: de ponta (boiando: o dedão é o ponto mais baixo, na altura da junta) ou chato (pisando)
  const pe = boia > 0.3 ? [[Fp[0] - f * 5 * s, Fp[1] - 9 * s], [Fp[0] + f * 3 * s, Fp[1] - 7 * s], [Fp[0] + f * 4 * s, Fp[1]], [Fp[0] - f * 1 * s, Fp[1] - 2 * s]] : [[Fp[0] - f * 4 * s, Fp[1] - 5 * s], [Fp[0] + f * 13 * s, Fp[1] - 1 * s], [Fp[0] + f * 12 * s, Fp[1] + 1 * s], [Fp[0] - f * 5 * s, Fp[1] + 1 * s]];
  cefFill(ctx, pe, P.linhoSombra, P.ink, 1.8);
}
// o manto no tronco: largo, com a abertura do peito mostrando o forro rubro
function cefManto(ctx, S, Fr) {
  const P = CEF_PAL, s = S.R.s, T = Fr.T;
  const pts = [Fr.P(-4, -15 * s), Fr.P(T * 0.55, -16 * s), Fr.P(T * 1.02, -12 * s), Fr.P(T * 1.04, 10 * s), Fr.P(T * 0.6, 15 * s), Fr.P(-4, 16 * s)];
  cefFill(ctx, pts, P.manto, P.tinta, 2.6);
  // a abertura do peito: o forro rubro em V
  cefFill(ctx, [Fr.P(T * 1.0, 6 * s), Fr.P(T * 0.62, 10 * s), Fr.P(T * 0.98, 12 * s)], P.forro, P.tinta, 1.2);
  // dobras e o fio de luz rubro nas costas
  ctx.strokeStyle = 'rgba(0,0,0,0.45)'; ctx.lineWidth = 1.6 * s; poly(ctx, [Fr.P(T * 0.9, -6 * s), Fr.P(T * 0.3, -9 * s)]); ctx.stroke();
  ctx.strokeStyle = 'rgba(181,18,46,0.5)'; ctx.lineWidth = 1.2 * s; poly(ctx, [Fr.P(T * 0.15, -14 * s), Fr.P(T * 0.95, -13 * s)]); ctx.stroke();
}
// o cinto de corda de palha: torcido, com o nó na frente; as espigas e a pedra penduradas (aparelho)
function cefCinto(ctx, S, Fr, ex) {
  const P = CEF_PAL, s = S.R.s;
  const a = Fr.P(6 * s, -15 * s), b = Fr.P(6 * s, 15 * s);
  cefTraco(ctx, [a, b], 6.4 * s, P.palha, P.ink, 2.4);
  ctx.strokeStyle = P.palhaLo; ctx.lineWidth = 1.1 * s;
  for (let i = 1; i < 7; i++) { const q = cefMix(a, b, i / 7); poly(ctx, [[q[0] - 2 * s, q[1] - 3 * s], [q[0] + 2 * s, q[1] + 3 * s]]); ctx.stroke(); }
  if (!ex) return;
  // as espigas secas (uma pode ter caído) e a pedra de amolar
  ex.espigas.forEach((r, i) => {
    if (!r.ready || i === ex.espigaFora) return;
    const pts = r.pts;
    cefTraco(ctx, [pts[0], pts[1]], 1.6 * s, P.palhaLo, P.ink, 1.2);
    const e = pts[2], d = pts[1], ang = Math.atan2(e[1] - d[1], e[0] - d[0]);
    ctx.fillStyle = P.palha; ctx.strokeStyle = P.ink; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.ellipse(e[0], e[1], 7 * s, 2.8 * s, ang, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = P.palhaHi; ctx.lineWidth = 0.8;
    for (const k of [-0.5, 0, 0.5]) { poly(ctx, [[e[0] + Math.cos(ang) * k * 9 * s, e[1] + Math.sin(ang) * k * 9 * s], [e[0] + Math.cos(ang + 0.5) * (k * 9 + 5) * s, e[1] + Math.sin(ang + 0.5) * (k * 9 + 5) * s]]); ctx.stroke(); }
  });
  // a espiga que se soltou: cai girando e vira pó de palha (pó próprio do desenho, some em 24 quadros)
  const q = ex.espigaQueda;
  if (q && !q.po) {
    ctx.fillStyle = P.palha; ctx.strokeStyle = P.ink; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.ellipse(q.x, q.y, 7 * s, 2.8 * s, q.a, 0, TAU); ctx.fill(); ctx.stroke();
  } else if (q && q.po) {
    const k = q.po.t / 24, rr = rng(31);
    for (let i = 0; i < 9; i++) {
      const a = rr() * TAU, d = (4 + rr() * 18) * (0.4 + k), r = (2 + rr() * 3) * (1 - k * 0.6) * s;
      ctx.fillStyle = `rgba(201,164,90,${0.75 * (1 - k)})`; circle(ctx, q.po.x + Math.cos(a) * d, q.po.y - Math.abs(Math.sin(a)) * d * 0.8 - k * 12, r); ctx.fill();
    }
  }
  if (ex.pedra.ready) {
    const pp = ex.pedra.pts;
    ctx.strokeStyle = P.palhaLo; ctx.lineWidth = 1.2 * s; poly(ctx, pp.slice(0, 3)); ctx.stroke();
    const e = pp[3], d = pp[2], ang = Math.atan2(e[1] - d[1], e[0] - d[0]);
    ctx.fillStyle = P.pedra; ctx.strokeStyle = P.ink; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.ellipse(e[0], e[1], 9 * s, 3.6 * s, ang, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = P.pedraHi; ctx.lineWidth = 0.8; poly(ctx, [[e[0] - 5 * s, e[1] - 1 * s], [e[0] + 4 * s, e[1] - 1.6 * s]]); ctx.stroke();
  }
}
// o capuz fundo de ponta longa, a boca escura e a máscara de osso lisa; os pontos rubros só com a cabeça erguida
function cefCapuz(ctx, S, ex, heat) {
  const P = CEF_PAL, C = cefCabecaFr(S), s = S.R.s, p = C.P;
  // a cabeça erguida: tronco + cabeça abaixo de uns 20° (na guarda ela pende a 32°)
  const ang = S.P ? S.P[PX.ln] + S.P[PX.hd] : 30, ergue = clamp((24 - ang) / 16, 0, 1);
  const casca = [p(1.12, 0.62), p(1.26, -0.2), p(1.12, -0.9), p(0.4, -1.28), p(-0.5, -1.14), p(-1.24, -0.42), p(-1.36, 0.5), p(-0.96, 1.22), p(-0.2, 1.48), p(0.62, 1.32)];
  cefFill(ctx, casca, P.capuz, P.tinta, 2.6);
  // a dobra de trás e o fio de luz rubro
  ctx.strokeStyle = 'rgba(181,18,46,0.5)'; ctx.lineWidth = 1.2 * s; poly(ctx, [p(-1.2, 0.4), p(-0.8, 1.1), p(-0.1, 1.38)]); ctx.stroke();
  // a boca do capuz: o escuro de dentro
  const boca = [p(1.16, 0.56), p(1.22, -0.16), p(1.06, -0.82), p(0.56, -0.92), p(0.26, -0.3), p(0.34, 0.5), p(0.74, 0.86)];
  cefFill(ctx, boca, '#050102', null);
  // a máscara de osso, lisa: só um sulco no meio e a sombra de baixo
  const masc = [p(1.08, 0.44), p(1.14, -0.12), p(1.0, -0.66), p(0.7, -0.8), p(0.5, -0.4), p(0.52, 0.2), p(0.72, 0.6)];
  cefFill(ctx, masc, P.osso, P.ink, 1.6);
  cefFill(ctx, [p(0.56, 0.16), p(0.54, -0.36), p(0.72, -0.76), p(0.66, -0.2)], P.ossoSombra, null);
  ctx.strokeStyle = P.ossoSombra; ctx.lineWidth = 1 * s; poly(ctx, [p(1.1, -0.1), p(0.96, -0.12)]); ctx.stroke();
  // os pontos rubros: só quando ele ergue a cabeça (ou no golpe quente)
  const k = Math.max(ergue, heat * 0.8);
  if (k > 0.05) {
    for (const [x, y] of [[0.98, 0.12], [0.8, 0.14]]) {
      const e = p(x, y);
      ctx.fillStyle = `rgba(255,42,68,${0.25 * k})`; circle(ctx, e[0], e[1], 5 * s); ctx.fill();
      ctx.fillStyle = `rgba(255,42,68,${k})`; circle(ctx, e[0], e[1], 1.9 * s); ctx.fill();
    }
  }
  // o debrum rubro na borda da boca do capuz
  ctx.strokeStyle = P.debrum; ctx.lineWidth = 2.2 * s; ctx.lineCap = 'round'; poly(ctx, [p(1.12, 0.62), p(1.26, -0.2), p(1.12, -0.9), p(0.4, -1.28)]); ctx.stroke();
  // a ponta do capuz (corda): longa, caída para trás e para a frente quando a cabeça pende
  if (ex && ex.capuz.ready) {
    const pts = catmullPts([p(-0.2, 1.3)].concat(ex.capuz.pts.slice(1).map(q => [q[0], q[1]])), 2);
    ctx.fillStyle = P.tinta; taper(ctx, pts, 15 * s, 2.4 * s); ctx.fill();
    ctx.fillStyle = P.capuz; taper(ctx, pts, 11.5 * s, 1 * s); ctx.fill();
    ctx.strokeStyle = 'rgba(181,18,46,0.45)'; ctx.lineWidth = 1 * s; poly(ctx, pts.slice(1, Math.max(2, pts.length - 3))); ctx.stroke();
  }
}
// a atadura solta da palma (a da frente fica rubra depois de abrir a veia)
function cefAtadura(ctx, r, s, rubra) {
  if (!r.ready) return;
  const pts = catmullPts(r.pts.map(p => [p[0], p[1]]), 2);
  ctx.fillStyle = CEF_PAL.ink; taper(ctx, pts, 6 * s, 2.4 * s); ctx.fill();
  ctx.fillStyle = rubra > 0.05 ? mixHex(CEF_PAL.linho, CEF_PAL.sangue, clamp(rubra, 0, 1)) : CEF_PAL.linho; taper(ctx, pts, 4 * s, 1.2 * s); ctx.fill();
}
// o forro rubro aparece quando o manto abre (o vão entre as duas primeiras colunas)
function cefForro(ctx, view, S) {
  const cl = (view.cloths || []).find(c => c.ready && c.cfg && c.cfg.cef === 'manto');
  if (!cl) return;
  const r1 = cl.rows - 1, b0 = [cl.x[cl.idx(0, r1)], cl.y[cl.idx(0, r1)]], aberto = Math.abs(b0[0] - S.hip[0]) / (cl.len * 0.6);
  const k = clamp(aberto - 0.3, 0, 1);
  if (k < 0.05) return;
  const pts = cl.column(0).concat(cl.column(1).reverse());
  ctx.save(); ctx.globalAlpha *= 0.85 * k;
  cefFill(ctx, catmullPts(pts, 1), CEF_PAL.forro, CEF_PAL.tinta, 1.4);
  ctx.restore();
}

// ---------- HUD ----------
// o arco do crescente sob o medidor: enche do cabo para a ponta (Gume / 120), marcas em 20, 40 e 80; ao lado, a vida
// que está fora do corpo
function cefHud(ctx, M, F, B) {
  if (F.cefGume === undefined) return;
  const P = CEF_PAL, K = B.K, esq = B.side === 0, d = esq ? 1 : -1, t = M ? M.frame : 0;
  const w = B.w * 0.62, x0 = esq ? B.x : B.x + B.w, y0 = B.y + B.h + 8 * K, h = 12 * K;
  const g = clamp(F.cefGume, 0, 120), k = g / 120;
  // a curva do crescente: o lombo sobe no meio, a ponta cai
  const lombo = u => [x0 + d * w * u, y0 + h * 0.15 - Math.sin(Math.PI * u * 0.9) * h * 0.55 + u * u * h * 0.7];
  const fio = u => [x0 + d * w * u, y0 + h - Math.sin(Math.PI * u) * h * 0.35 + u * u * h * 0.05];
  const N = 24, cont = [];
  for (let i = 0; i <= N; i++) cont.push(lombo(i / N));
  for (let i = N; i >= 0; i--) cont.push(fio(i / N));
  ctx.save();
  ctx.lineJoin = 'round';
  cefFill(ctx, cont, 'rgba(28,1,5,0.88)', P.ink, 3 * K);
  if (k > 0.004) {
    const cheio = [];
    const n = Math.max(1, Math.round(N * k));
    for (let i = 0; i <= n; i++) { const u = k * i / n, a = lombo(u), b = fio(u); cheio.push([a[0], lerp(a[1], b[1], 0.12)]); }
    for (let i = n; i >= 0; i--) { const u = k * i / n, a = lombo(u), b = fio(u); cheio.push([b[0], lerp(a[1], b[1], 0.88) + Math.sin(t * 0.12 + i) * 0.6 * K]); }
    cefFill(ctx, cheio, g >= 80 ? P.sangueHi : P.sangue, null);
    if (n > 2) { ctx.strokeStyle = 'rgba(255,170,180,0.6)'; ctx.lineWidth = 1.2 * K; poly(ctx, cheio.slice(1, n).map(p => [p[0], p[1] + 2 * K])); ctx.stroke(); }
  }
  // marcas em 20, 40 e 80
  for (const m of [20, 40, 80]) {
    const u = m / 120, a = lombo(u), b = fio(u);
    ctx.strokeStyle = g >= m ? '#ffd0d6' : '#000'; ctx.lineWidth = 2 * K; poly(ctx, [[a[0], a[1] - 1 * K], [b[0], b[1] + 1 * K]]); ctx.stroke();
  }
  // o cabo: um toco de freixo no começo do arco
  cefTraco(ctx, [[x0 - d * 2 * K, y0 - 4 * K], [x0 + d * 3 * K, y0 + h + 2 * K]], 3 * K, P.freixo, P.ink, 2 * K);
  // a vida fora do corpo
  const ponta = lombo(1), tx = ponta[0] + d * 12 * K;
  ctx.font = `${Math.round(17 * K)}px ${typeof FONT_DISPLAY !== 'undefined' ? FONT_DISPLAY : 'sans-serif'}`;
  ctx.textAlign = esq ? 'left' : 'right'; ctx.textBaseline = 'middle';
  const txt = String(Math.round(g));
  ctx.lineWidth = 3.4 * K; ctx.strokeStyle = P.ink; ctx.strokeText(txt, tx + d * 11 * K, y0 + h * 0.5);
  ctx.fillStyle = g >= 1 ? '#ff8a96' : '#7a5a60'; ctx.fillText(txt, tx + d * 11 * K, y0 + h * 0.5);
  // a gota ao lado do número
  ctx.fillStyle = g >= 1 ? P.sangueHi : '#4a1a22'; ctx.strokeStyle = P.ink; ctx.lineWidth = 1.4 * K;
  ctx.beginPath(); ctx.moveTo(tx, y0 - 2 * K); ctx.quadraticCurveTo(tx + 5 * K, y0 + h * 0.6, tx, y0 + h * 0.8); ctx.quadraticCurveTo(tx - 5 * K, y0 + h * 0.6, tx, y0 - 2 * K); ctx.fill(); ctx.stroke();
  ctx.restore();
}
function cefRotulo(M, F) {
  if (F.cefGume === undefined) return null;
  if (F.cefDerrT > 0) return { text: `DERRAMOU −${F.cefDerrN}`, color: '#ff6a7a' };
  if (F.cefColheT > 0) return { text: `COLHEU +${F.cefColheN}`, color: '#ffd0a0' };
  if (F.hp < 200) return { text: 'EXANGUE', color: '#b89aa0' };
  if (F.cefSecoT > 300 && F.cefGume > 0) return { text: 'COALHANDO', color: '#a35a62' };
  const g = Math.round(F.cefGume);
  if (g >= 80) return { text: `FARTO ${g}`, color: '#ff3048' };
  if (g >= 1) return { text: `GUME ${g}`, color: '#ff8a96' };
  return { text: 'GUME SECO', color: '#9aa0ae' };
}

Object.assign(CEF_DEF.look, {
  attach: cefAttach,
  hudDraw: cefHud,
  hudLabel: cefRotulo,
  // atrás do corpo: a ponta do capuz, o forro que aparece quando o manto abre, a atadura de trás e a foice fora da mão
  drawBack(ctx, S, view) {
    const ex = cefExDe(view), vis = S.P[PX.vis];
    if (ex && ex.soltaFoice) cefFoiceSolta(ctx, ex.soltaFoice, S.R, ex, ex.t);
    if (vis <= 0.01) return;
    ctx.save(); ctx.globalAlpha *= vis;
    cefForro(ctx, view, S);
    if (ex) cefAtadura(ctx, ex.atad[1], S.R.s, 0);
    ctx.restore();
  },
  // sobre o corpo: braço de trás, pernas, saia por cima delas, manto, cinto, capuz e a foice
  drawBody(ctx, S, view) {
    const vis = S.P[PX.vis];
    if (vis <= 0.01) return;
    const ex = cefExDe(view), Fr = cefTroncoFr(S), heat = clamp(S.P[PX.glow], 0, 1), boia = view && view.cefM ? view.cefM.boia / 9 : 0;
    ctx.save(); ctx.globalAlpha *= vis;
    cefBraco(ctx, S, 'eB', 'hB', true);
    cefPerna(ctx, S, 'kB', 'fB', true, boia);
    cefPerna(ctx, S, 'kF', 'fF', false, boia);
    // a saia longa por cima das pernas (o motor já a desenhou atrás; aqui ela cobre os pés)
    const saia = (view.cloths || []).find(c => c.ready && c.cfg && c.cfg.cef === 'saia');
    if (saia && typeof drawCloth === 'function') drawCloth(ctx, saia, 0, 1);
    cefManto(ctx, S, Fr);
    cefCinto(ctx, S, Fr, ex);
    cefCapuz(ctx, S, ex, heat);
    if (S.tip && S.butt) {
      cefFoice(ctx, S, ex, ex ? ex.t : 0);
      // o desenho genérico pula a foice dele: a ponta volta no drawFront
      S.cefTip = S.tip; S.tip = null;
    }
    ctx.restore();
  },
  // na frente: o braço da frente (manga e mão enfaixada no cabo) e a atadura solta
  drawFront(ctx, S, view) {
    if (S.cefTip) { S.tip = S.cefTip; S.cefTip = null; }
    const vis = S.P[PX.vis];
    if (vis <= 0.01) return;
    const ex = cefExDe(view);
    ctx.save(); ctx.globalAlpha *= vis;
    cefBraco(ctx, S, 'eF', 'hF', false);
    if (ex) cefAtadura(ctx, ex.atad[0], S.R.s, ex.veia);
    ctx.restore();
  },
});
