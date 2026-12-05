// Desenho do Ninja da Sombra (motor 4.5): o corpo, as peças, a kunai, a SOMBRA e o HUD.
// O corpo continua de traço escuro por baixo; por cima vão a calça preta com PERNEIRAS de atadura cruzada e o TABI de
// dedo separado, o COLETE CURTO verde-escuro com a gola alta, a FAIXA DA CINTURA (com a segunda kunai enfiada atrás),
// os braços com ATADURAS, e a cabeça no ZUKIN fechado: só a faixa dos olhos aparece, com um olho em risco jade; o nó
// fica atrás (as pontas são pano físico). O CACHECOL de 170 u é a peça principal: fita que torce, jade na gola,
// escurecendo até virar breu, e se desfaz em fiapos nos três últimos nós. A KUNAI em empunhadura invertida, com a
// argola e a fita jade. Tudo opaco e com contorno de tinta (#050908); o fio de luz jade corre no que é escuro.
// A SOMBRA: o esqueleto projetado no piso (draw-ninja-rig.js), breu chapado a 85%, contorno de tinta, borda jade de 2 px
// e dois olhos #9dffe0. Na luta ela é desenhada atrás dos dois lutadores (fx/ninja.js, FXD.kgeSombra); no Puppet da
// seleção, pelo drawBack.
// HUD: uma faixa de chão com os dois olhos andando nela (a posição é o Breu); o olho vira prego ou pegada.
'use strict';

const KGE_PAL = {
  ink: '#050908', breu: '#07100e', corpo: '#0b1513', corpoHi: '#1a3631', colete: '#0f2b27', coleteHi: '#1f4d44', coleteLo: '#08201c',
  faixa: '#16584b', faixaHi: '#2b8a74', atadura: '#c9c2ae', ataduraLo: '#8f8a78', jade: '#16c79a', jadeHi: '#8affdf', jadeLo: '#0b5e4a',
  olho: '#9dffe0', lamina: '#dfe9e6', laminaLo: '#7f9a94', cabo: '#202826', pele: '#b99a7c', peleLo: '#8a6f55', tabi: '#18211f', sola: '#2c3633',
};
const KGE_BREU_RGB = '7,16,14', KGE_JADE_RGB = '22,199,154', KGE_OLHO_RGB = '157,255,224';

const kgeMix = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
function kgeFill(ctx, pts, fill, edge, w = 1.6) {
  poly(ctx, pts); ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = w; ctx.stroke(); }
}
// traço com contorno de tinta (membros, faixas)
function kgeTraco(ctx, pts, w, fill, edge = KGE_PAL.ink, ew = 3) {
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = edge; ctx.lineWidth = w + ew; poly(ctx, pts); ctx.stroke();
  ctx.strokeStyle = fill; ctx.lineWidth = w; poly(ctx, pts); ctx.stroke();
}
// faixa atravessada num segmento (ataduras, frisos)
function kgeAnel(ctx, a, b, u, w, color, lw = 2, tilt = 0) {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, nx = -uy * w / 2, ny = ux * w / 2, p = kgeMix(a, b, u);
  ctx.lineCap = 'butt'; ctx.strokeStyle = color; ctx.lineWidth = lw;
  poly(ctx, [[p[0] + nx - ux * tilt, p[1] + ny - uy * tilt], [p[0] - nx + ux * tilt, p[1] - ny + uy * tilt]]); ctx.stroke();
}
function kgeLuz(ctx, p, R, a, rgb = KGE_JADE_RGB) {
  if (a < 0.02) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(p[0], p[1], 0, p[0], p[1], R);
  g.addColorStop(0, `rgba(${rgb},${0.5 * a})`); g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g; circle(ctx, p[0], p[1], R); ctx.fill();
  ctx.restore();
}
const kgeExDe = view => (view && view.extra && view.extra.kge ? view.extra : null);

// ---------- a kunai ----------
// a lâmina em folha, o cabo enfaixado e a argola. b = onde a mão segura; (ux, uy) para a ponta; L o comprimento. o.anel
// (desenha a argola), o.brilho (o fio jade acende), o.escala
function kgeKunai(ctx, b, ux, uy, L, s, o = {}) {
  const nx = -uy, ny = ux, P = (t, k) => [b[0] + ux * t + nx * k, b[1] + uy * t + ny * k];
  const cabo = 13 * s, ponta = L;
  ctx.lineJoin = 'round';
  // cabo: do outro lado da mão até a guarda curta
  kgeTraco(ctx, [P(-cabo, 0), P(2 * s, 0)], 4.2 * s, KGE_PAL.cabo, KGE_PAL.ink, 2.2 * s);
  ctx.strokeStyle = KGE_PAL.jadeLo; ctx.lineWidth = 1.1 * s;
  for (let t = -cabo + 2 * s; t < 0; t += 3.4 * s) { poly(ctx, [P(t, -2.2 * s), P(t + 2.2 * s, 2.2 * s)]); ctx.stroke(); }
  // a folha: losango alongado, com o fio claro de um lado
  const folha = [P(2 * s, 3.6 * s), P(ponta * 0.42, 6.8 * s), P(ponta, 0), P(ponta * 0.42, -6.8 * s), P(2 * s, -3.6 * s)];
  kgeFill(ctx, folha, KGE_PAL.laminaLo, KGE_PAL.ink, 2.6 * s);
  kgeFill(ctx, [P(2 * s, 3.4 * s), P(ponta * 0.42, 6.4 * s), P(ponta, 0), P(2 * s, 0)], KGE_PAL.lamina, null);
  ctx.strokeStyle = o.brilho ? KGE_PAL.jadeHi : 'rgba(22,199,154,0.7)'; ctx.lineWidth = 1.2 * s; ctx.lineCap = 'round';
  poly(ctx, [P(ponta * 0.42, 6.2 * s), P(ponta - 1.5 * s, 0.6 * s)]); ctx.stroke();
  // a argola
  if (o.anel !== false) {
    const r = P(-cabo - 2.6 * s, 0);
    ctx.lineWidth = 3.4 * s; ctx.strokeStyle = KGE_PAL.ink; circle(ctx, r[0], r[1], 2.6 * s); ctx.stroke();
    ctx.lineWidth = 1.4 * s; ctx.strokeStyle = KGE_PAL.laminaLo; circle(ctx, r[0], r[1], 2.6 * s); ctx.stroke();
  }
}
// a kunai da mão, por cima da adaga genérica (a caixa de acerto continua a de swBase/swTip)
function kgeKunaiDaMao(ctx, S, view) {
  if (!S.swTip || !S.swBase) return;
  const dx = S.swTip[0] - S.swBase[0], dy = S.swTip[1] - S.swBase[1], L = Math.hypot(dx, dy);
  if (L < 4) return;
  kgeKunai(ctx, S.swBase, dx / L, dy / L, L, S.R.s * 1.08, { brilho: S.P[PX.glow] > 0.3 });
  // o punho fechado no cabo
  ctx.fillStyle = KGE_PAL.corpo; ctx.strokeStyle = KGE_PAL.ink; ctx.lineWidth = 2; circle(ctx, S.hF[0], S.hF[1], S.R.lw * 0.52); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = KGE_PAL.atadura; ctx.lineWidth = 1.4; circle(ctx, S.hF[0], S.hF[1], S.R.lw * 0.3); ctx.stroke();
  void view;
}

// ---------- cordas ----------
// fita que torce: largura que oscila ao longo do comprimento (a face e o fio aparecem alternados)
function kgeFitaTorce(ctx, pts, w0, w1, cor, borda, t) {
  if (pts.length < 2) return;
  const L = [], R = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1;
    const u = i / (pts.length - 1), torce = 0.35 + 0.65 * Math.abs(Math.cos(u * 7 + t * 0.06)), w = lerp(w0, w1, u) * torce / 2;
    L.push([pts[i][0] - dy / d * w, pts[i][1] + dx / d * w]); R.push([pts[i][0] + dy / d * w, pts[i][1] - dx / d * w]);
  }
  kgeFill(ctx, L.concat(R.reverse()), cor, borda, 2.2);
}
// o cachecol: jade na gola, escurece até virar breu e se desfaz em fiapos nos três últimos nós. `corte`: recorta abaixo
// da linha do chão (ele dentro da sombra)
function kgeCachecolDraw(ctx, ex, s, corte) {
  const r = ex.cachecol;
  if (!r.ready) return;
  const pts = catmullPts(r.pts, 2), n = pts.length, fiapo = Math.floor(n * (r.n - 3) / r.n);
  ctx.save();
  if (corte) { ctx.beginPath(); ctx.rect(-5000, -5000, 10000, 5000); ctx.clip(); }
  const corpo = pts.slice(0, fiapo + 1);
  // três trechos de cor: jade, verde-breu e breu (a fita escurece)
  const tre = [[0, 0.34, KGE_PAL.jade], [0.3, 0.7, '#0e6a55'], [0.66, 1, '#0b2a24']];
  for (const [u0, u1, cor] of tre) {
    const a = Math.floor(u0 * (corpo.length - 1)), b = Math.ceil(u1 * (corpo.length - 1));
    kgeFitaTorce(ctx, corpo.slice(a, b + 1), lerp(15, 7, u0) * s, lerp(15, 7, u1) * s, cor, KGE_PAL.ink, ex.t + a * 3);
  }
  // o fio de luz na borda da gola
  ctx.strokeStyle = 'rgba(138,255,223,0.55)'; ctx.lineWidth = 1.1 * s; ctx.lineCap = 'round'; poly(ctx, corpo.slice(0, Math.max(2, Math.floor(corpo.length * 0.3)))); ctx.stroke();
  // fiapos: o pano se desfaz em fios de breu
  const ult = pts.slice(fiapo);
  for (let k = -1; k <= 1; k++) {
    const fio = ult.map((p, i) => [p[0] + k * (2 + i * 0.8) * s, p[1] + Math.abs(k) * i * 0.6 * s]);
    ctx.strokeStyle = KGE_PAL.ink; ctx.lineWidth = 3 * s; poly(ctx, fio); ctx.stroke();
    ctx.strokeStyle = '#123a33'; ctx.lineWidth = 1.3 * s; poly(ctx, fio); ctx.stroke();
  }
  ctx.restore();
}
function kgeFitaDraw(ctx, r, w, cor, s) {
  if (!r.ready) return;
  const pts = catmullPts(r.pts, 2);
  ctx.fillStyle = KGE_PAL.ink; taper(ctx, pts, (w + 2.4) * s, 2.2 * s); ctx.fill();
  ctx.fillStyle = cor; taper(ctx, pts, w * s, 0.8 * s); ctx.fill();
}

// ---------- o corpo ----------
// perna: calça preta, perneira de atadura cruzada da canela ao tornozelo e o tabi de dedo separado
function kgePerna(ctx, S, kn, ft, tras) {
  const P = KGE_PAL, s = S.R.s, lw = S.R.lw, k = S[kn], f = S[ft];
  kgeTraco(ctx, [S.hip, k, kgeMix(k, f, 0.3)], lw + 1 * s, tras ? '#081110' : P.corpo, P.ink, 2.6);
  kgeTraco(ctx, [kgeMix(k, f, 0.26), kgeMix(k, f, 0.86)], lw - 0.6 * s, tras ? P.ataduraLo : P.atadura, P.ink, 2.6);
  for (let i = 0; i < 5; i++) kgeAnel(ctx, k, f, 0.32 + i * 0.12, lw + 0.6 * s, tras ? '#5f5b4f' : P.ataduraLo, 1.2 * s, (i % 2 ? 1 : -1) * 3 * s);
  // o joelho dobrado ganha um fio de luz
  if (!tras) { ctx.strokeStyle = 'rgba(22,199,154,0.5)'; ctx.lineWidth = 1; ctx.lineCap = 'round'; poly(ctx, [kgeMix(S.hip, k, 0.55), k]); ctx.stroke(); }
  // tabi: o pé fino, o dedão separado
  const fc = Math.sign(S.face) || 1, rot = f[1] < -4 ? Math.atan2(f[1] - k[1], f[0] - k[0]) - fc * Math.PI / 2 : 0;
  ctx.save(); ctx.translate(f[0], Math.min(f[1], -1)); ctx.rotate(rot); ctx.scale(fc * s, s);
  kgeFill(ctx, [[-8, -9], [-9, -2], [10, -1], [14, -3], [12, -7], [3, -9]], tras ? '#0d1413' : P.tabi, P.ink, 1.6);
  kgeFill(ctx, [[12, -7], [17, -6], [18, -2], [14, -1]], tras ? '#0d1413' : P.tabi, P.ink, 1.4);
  ctx.strokeStyle = P.ink; ctx.lineWidth = 1.2; poly(ctx, [[12.5, -6.5], [12.5, -1.5]]); ctx.stroke();
  ctx.fillStyle = P.sola; ctx.fillRect(-9, -1.6, 27, 1.6);
  ctx.restore();
}
// braço: manga preta, antebraço enfaixado e a mão enrolada
function kgeBraco(ctx, S, e, h, tras, glow) {
  const P = KGE_PAL, s = S.R.s, lw = S.R.lw, a = S[e], b = S[h];
  kgeTraco(ctx, [S.sh, a, kgeMix(a, b, 0.2)], lw - 1 * s, tras ? '#081110' : P.corpo, P.ink, 2.6);
  kgeTraco(ctx, [kgeMix(a, b, 0.18), kgeMix(a, b, 0.9)], lw - 1.6 * s, tras ? P.ataduraLo : P.atadura, P.ink, 2.6);
  for (let i = 0; i < 4; i++) kgeAnel(ctx, a, b, 0.26 + i * 0.17, lw - 0.6 * s, tras ? '#5f5b4f' : P.ataduraLo, 1.1 * s, (i % 2 ? 1 : -1) * 2.4 * s);
  ctx.fillStyle = tras ? '#0d1413' : P.corpo; ctx.strokeStyle = P.ink; ctx.lineWidth = 1.8; circle(ctx, b[0], b[1], lw * 0.5); ctx.fill(); ctx.stroke();
  // o selo: a mão de trás acende jade (dois dedos em pé)
  if (glow > 0.05 && tras) {
    kgeLuz(ctx, b, 26 * s, glow);
    ctx.strokeStyle = KGE_PAL.jadeHi; ctx.lineWidth = 2 * s; ctx.lineCap = 'round';
    poly(ctx, [[b[0], b[1] - 2 * s], [b[0] + 1 * s, b[1] - 11 * s * glow]]); ctx.stroke();
  }
}
// referencial do tronco: u do quadril ao pescoço, n para a frente do rosto
function kgeTronco(S) {
  const f = Math.sign(S.face) || 1, fa = Math.max(0.3, Math.abs(S.face));
  let ux = S.neck[0] - S.hip[0], uy = S.neck[1] - S.hip[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  return { f, fa, ux, uy, nx: -uy * f, ny: ux * f, T: d };
}
// o colete curto com a gola alta, a faixa da cintura e a segunda kunai enfiada atrás (aux > 0.5: já está na mão)
function kgeColete(ctx, S, Fr, aux) {
  const P = KGE_PAL, s = S.R.s, w = S.R.tw * 0.72;
  const U = (u, k) => { const p = kgeMix(S.hip, S.neck, u); return [p[0] + Fr.nx * w * k * Fr.fa, p[1] + Fr.ny * w * k * Fr.fa]; };
  ctx.lineJoin = 'round';
  // a camisa preta por baixo
  kgeFill(ctx, [U(0, -1.0), U(1.02, -0.9), U(1.02, 0.9), U(0, 1.04)], P.corpo, P.ink, 2.4);
  // o colete: curto, cruzado, sem mangas
  const forma = [U(0.28, -1.12), U(0.96, -1.1), U(1.04, -0.5), U(0.7, 0.2), U(1.04, 0.62), U(0.98, 1.08), U(0.28, 1.12)];
  kgeFill(ctx, forma, P.colete, P.ink, 3.2);
  kgeFill(ctx, [U(0.3, -1.06), U(0.94, -1.04), U(1.0, -0.56), U(0.66, 0.12), U(0.3, 0.1)], P.coleteLo, null);
  ctx.strokeStyle = P.coleteHi; ctx.lineWidth = 1.3; ctx.lineCap = 'round'; poly(ctx, [U(1.03, -0.48), U(0.7, 0.2), U(0.32, 0.22)]); ctx.stroke();
  // pesponto jade na borda
  ctx.strokeStyle = 'rgba(22,199,154,0.6)'; ctx.lineWidth = 1; ctx.setLineDash([2.4, 2.2]); poly(ctx, forma); ctx.closePath(); ctx.stroke(); ctx.setLineDash([]);
  // a gola alta (o cachecol sai daqui)
  kgeTraco(ctx, [U(0.92, -0.8), U(1.06, 0)], 7 * s, P.colete, P.ink, 2.6);
  // a faixa da cintura: verde-breu com o nó do lado e o fio de luz
  kgeTraco(ctx, [U(0.12, -1.22), U(0.12, 1.22)], 8.4 * s, P.faixa, P.ink, 3);
  ctx.strokeStyle = P.faixaHi; ctx.lineWidth = 1.2 * s; poly(ctx, [U(0.16, -1.1), U(0.16, 1.1)]); ctx.stroke();
  const no = U(0.12, -0.7);
  kgeFill(ctx, [[no[0] - 4 * s, no[1] - 4 * s], [no[0] + 4 * s, no[1] - 4 * s], [no[0] + 4 * s, no[1] + 4 * s], [no[0] - 4 * s, no[1] + 4 * s]], P.faixa, P.ink, 2);
  // a segunda kunai, enfiada atrás na faixa (o cabo e a argola para fora)
  if (aux < 0.5) {
    const a = U(0.1, -1.0), d = [Fr.ux * 0.6 - Fr.nx * 0.8, Fr.uy * 0.6 - Fr.ny * 0.8], L = Math.hypot(d[0], d[1]) || 1;
    kgeKunai(ctx, a, -d[0] / L, -d[1] / L, 26 * s, s * 0.9, { anel: true });
  }
}
// a cabeça no zukin: tudo fechado, só a faixa dos olhos; um olho é um risco jade; o nó atrás
function kgeCabeca(ctx, S, glow, alerta) {
  const P = KGE_PAL, s = S.R.s, hr = S.R.hr, H = S.head, f = Math.sign(S.face) || 1, fa = Math.max(0.25, Math.abs(S.face));
  let ux = H[0] - S.neck[0], uy = H[1] - S.neck[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  const fx = -uy * f, fy = ux * f, At = (x, y) => [H[0] + fx * x * hr + ux * y * hr, H[1] + fy * x * hr + uy * y * hr];
  // pescoço coberto
  kgeTraco(ctx, [S.neck, kgeMix(S.neck, H, 0.55)], 7 * s, P.corpo, P.ink, 2.6);
  // o capuz fechado: um pouco maior que a cabeça, com o bico para trás
  kgeFill(ctx, [At(0.98, 0.1), At(0.86, 0.68), At(0.3, 1.06), At(-0.5, 1.02), At(-1.04, 0.5), At(-1.22, -0.1), At(-0.96, -0.72), At(-0.3, -1.06), At(0.5, -0.94), At(0.96, -0.46)], P.corpo, P.ink, 2.6);
  ctx.strokeStyle = 'rgba(22,199,154,0.45)'; ctx.lineWidth = 1.1; ctx.lineCap = 'round'; poly(ctx, [At(0.2, 1.0), At(-0.5, 0.94), At(-0.98, 0.46)]); ctx.stroke();
  // dobras do pano
  ctx.strokeStyle = P.corpoHi; ctx.lineWidth = 1.2; poly(ctx, [At(-0.2, -0.9), At(-0.5, -0.3)]); ctx.stroke(); poly(ctx, [At(0.3, -0.92), At(0.1, -0.5)]); ctx.stroke();
  // o nó atrás (as pontas são pano)
  const no = At(-1.08, 0.22);
  kgeFill(ctx, [[no[0] - 3.4 * s, no[1] - 3 * s], [no[0] + 2 * s, no[1] - 4 * s], [no[0] + 3 * s, no[1] + 3 * s], [no[0] - 3 * s, no[1] + 3.4 * s]], P.colete, P.ink, 1.8);
  // a faixa dos olhos: pele numa fresta, de frente para trás
  kgeFill(ctx, [At(0.96, 0.26), At(0.98 * fa, 0.02), At(-0.1, -0.04), At(-0.2, 0.2), At(0.2, 0.32)], P.pele, P.ink, 1.4);
  ctx.fillStyle = P.peleLo; poly(ctx, [At(0.2, 0.06), At(-0.15, 0.04), At(-0.18, 0.18)]); ctx.closePath(); ctx.fill();
  // o olho: um risco jade (acende com o selo e no alerta)
  const E0 = At(0.42 * fa, 0.14), E1 = At(0.86 * fa, 0.17), luz = Math.max(glow, alerta * 0.6);
  ctx.lineCap = 'round'; ctx.strokeStyle = P.ink; ctx.lineWidth = 3.4 * s; poly(ctx, [E0, E1]); ctx.stroke();
  ctx.strokeStyle = luz > 0.3 ? P.jadeHi : P.jade; ctx.lineWidth = 1.8 * s; poly(ctx, [E0, E1]); ctx.stroke();
  if (luz > 0.3) kgeLuz(ctx, kgeMix(E0, E1, 0.5), hr * 0.6, luz);
  // a sobrancelha (um corte de tinta acima do risco)
  ctx.strokeStyle = P.ink; ctx.lineWidth = 1.8 * s; poly(ctx, [At(0.38 * fa, 0.34), At(0.9 * fa, 0.3)]); ctx.stroke();
}

// a gola do cachecol: duas voltas de pano jade em volta do pescoço, por cima do colete (a ponta longa é a corda)
function kgeGolaDraw(ctx, S, Fr) {
  const P = KGE_PAL, s = S.R.s, a = kgeMix(S.neck, S.head, 0.1), b = kgeMix(S.neck, S.hip, 0.06);
  kgeTraco(ctx, [a, b], S.R.tw * 0.9, P.jade, P.ink, 2.6);
  const m = kgeMix(a, b, 0.5);
  ctx.strokeStyle = P.jadeLo; ctx.lineWidth = 1.6 * s; ctx.lineCap = 'round';
  for (const o of [-0.45, 0.3]) { const p = [m[0] + Fr.ux * o * 4 * s, m[1] + Fr.uy * o * 4 * s]; poly(ctx, [[p[0] - Fr.nx * 5 * s, p[1] - Fr.ny * 5 * s], [p[0] + Fr.nx * 6 * s + Fr.ux * 1.5 * s, p[1] + Fr.ny * 6 * s + Fr.uy * 1.5 * s]]); ctx.stroke(); }
  ctx.strokeStyle = P.jadeHi; ctx.lineWidth = 1.1 * s; poly(ctx, [[a[0] + Fr.nx * 6 * s, a[1] + Fr.ny * 6 * s], [m[0] + Fr.nx * 6.5 * s, m[1] + Fr.ny * 6.5 * s]]); ctx.stroke();
}

// ---------- a SOMBRA ----------
// o desenho no piso: membros chapados de breu, borda jade, cabeça achatada com os dois olhos. a: força (pisada apaga)
function kgeSombraDraw(ctx, view, aIn) {
  const ex = kgeExDe(view);
  if (!ex || !ex.som.pts || !ex.S) return;
  const so = ex.som, p = so.pts, J = i => [p[i * 2], p[i * 2 + 1]], s = ex.S.R.s, F = ex.F || {};
  const pisada = so.mode === 'pisada', pregada = so.mode === 'pregada', breu = F.kgeBreu === undefined ? 50 : F.kgeBreu;
  const a = (aIn === undefined ? 1 : aIn) * (pisada ? 0.45 : 1);
  if (a <= 0.01) return;
  const cheia = breu >= 70 && !pisada, w = 9 * s * (1 + so.breath * 0.6);
  const membros = [[0, 1, 4], [2, 3, 4], [4, 5], [5, 7, 6], [5, 9, 8]];
  ctx.save(); ctx.globalAlpha *= a; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (pregada) {
    // a mancha solta no ponto, sem linha até os pés
    const c = [so.S, 6 + 4 * Math.sin(ex.t * 0.1)];
    ctx.fillStyle = KGE_PAL.ink; ctx.beginPath(); ctx.ellipse(c[0], c[1], 48 * s, 11 * s, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = `rgba(${KGE_BREU_RGB},0.9)`; ctx.beginPath(); ctx.ellipse(c[0], c[1], 44 * s, 8.6 * s, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = `rgba(${KGE_JADE_RGB},0.85)`; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(c[0], c[1], 44 * s, 8.6 * s, 0, 0, TAU); ctx.stroke();
    kgeSombraOlhos(ctx, so, [so.S - so.dir * 12 * s, c[1] - 1], s);
    ctx.restore();
    return;
  }
  // tinta por baixo, breu chapado, a borda jade
  for (const [cor, lw] of [[KGE_PAL.ink, w + 4], [`rgba(${KGE_BREU_RGB},0.85)`, w], [null, 0]]) {
    if (!cor) break;
    ctx.strokeStyle = cor; ctx.lineWidth = lw;
    for (const m of membros) { poly(ctx, m.map(J)); ctx.stroke(); }
    ctx.fillStyle = cor; const H = J(10); ctx.beginPath(); ctx.ellipse(H[0], H[1], (16 + (lw - w) * 0.5) * s, (6 + (lw - w) * 0.4) * s, 0, 0, TAU); ctx.fill();
  }
  ctx.strokeStyle = `rgba(${KGE_JADE_RGB},${cheia ? 0.95 : 0.7})`; ctx.lineWidth = cheia ? 2.4 : 2;
  for (const m of membros) { const q = m.map(J).map(([x, y]) => [x, y + w * 0.5]); poly(ctx, q); ctx.stroke(); }
  // o dedo que estica à frente e recolhe
  if (so.dedo > 0.02) {
    const h = J(8), d = so.dir * 18 * s * so.dedo;
    ctx.strokeStyle = KGE_PAL.ink; ctx.lineWidth = 4; poly(ctx, [h, [h[0] + d, h[1] + 1]]); ctx.stroke();
    ctx.strokeStyle = `rgba(${KGE_JADE_RGB},0.8)`; ctx.lineWidth = 1.4; poly(ctx, [h, [h[0] + d, h[1] + 1]]); ctx.stroke();
  }
  // Sombra Cheia: fiapos de breu subindo da borda
  if (cheia) {
    for (let i = 0; i < 4; i++) {
      const q = J(4 + (i % 3) * 2), k = ((ex.t + i * 17) % 40) / 40;
      ctx.strokeStyle = `rgba(${KGE_BREU_RGB},${0.7 * (1 - k)})`; ctx.lineWidth = 3;
      poly(ctx, [[q[0] + i * 4, q[1] - 2], [q[0] + i * 4 + Math.sin(ex.t * 0.2 + i) * 4, q[1] - 6 - k * 20]]); ctx.stroke();
    }
  }
  kgeSombraOlhos(ctx, so, J(10), s);
  ctx.restore();
}
// os dois olhos: abrem no alerta e no golpe, piscam fora de fase com ele e olham para o rival antes dele
function kgeSombraOlhos(ctx, so, H, s) {
  const fecha = so.piscaT > 0, olhar = so.olhos * 3 * s, k = so.olho;
  for (const o of [-5, 5]) {
    const x = H[0] + o * s + olhar, y = H[1] - 1;
    if (fecha) { ctx.strokeStyle = `rgba(${KGE_OLHO_RGB},0.9)`; ctx.lineWidth = 1.4; poly(ctx, [[x - 2.6 * s, y], [x + 2.6 * s, y]]); ctx.stroke(); continue; }
    ctx.fillStyle = KGE_PAL.ink; ctx.beginPath(); ctx.ellipse(x, y, 3.8 * s, 2.6 * s * k + 0.8, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = KGE_PAL.olho; ctx.beginPath(); ctx.ellipse(x, y, 2.7 * s, 1.7 * s * k + 0.4, 0, 0, TAU); ctx.fill();
  }
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(${KGE_OLHO_RGB},0.25)`; circle(ctx, H[0] + olhar, H[1] - 1, 9 * s); ctx.fill(); ctx.restore();
}
// dentro da sombra: o lombo dele (meio corpo abaixo da linha do chão), um olho jade, e o cachecol recortado no piso
function kgeDentroDraw(ctx, S, ex, a) {
  const s = S.R.s, f = Math.sign(S.face) || 1, x = S.hip[0] + f * 26 * s;
  ctx.save(); ctx.globalAlpha *= a;
  ctx.beginPath(); ctx.rect(-5000, -5000, 10000, 5000); ctx.clip();
  ctx.fillStyle = KGE_PAL.ink; ctx.beginPath(); ctx.ellipse(x, 2, 50 * s, 20 * s, 0, Math.PI, TAU); ctx.fill();
  ctx.fillStyle = KGE_PAL.breu; ctx.beginPath(); ctx.ellipse(x, 2, 46 * s, 17 * s, 0, Math.PI, TAU); ctx.fill();
  ctx.strokeStyle = `rgba(${KGE_JADE_RGB},0.8)`; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(x, 2, 46 * s, 17 * s, 0, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
  const e = [x + f * 30 * s, -9 * s];
  ctx.strokeStyle = KGE_PAL.ink; ctx.lineWidth = 3.4; ctx.lineCap = 'round'; poly(ctx, [[e[0] - f * 3 * s, e[1]], [e[0] + f * 5 * s, e[1] + 0.5]]); ctx.stroke();
  ctx.strokeStyle = KGE_PAL.jadeHi; ctx.lineWidth = 1.8; ctx.stroke();
  ctx.restore();
  if (ex) kgeCachecolDraw(ctx, ex, s, true);
}

// ---------- HUD ----------
// a faixa de chão sob o medidor: a sombra (breu) cresce do lado de dentro e os dois olhos andam na ponta dela. Entalhes
// nos custos (14, 18, 24, 28), no teto da volta sozinha (40) e na Sombra Cheia (70). Pregada, o olho é a kunai cravada;
// pisada, uma pegada clara
function kgeHud(ctx, M, F, B) {
  if (F.kgeBreu === undefined) return;
  const P = KGE_PAL, K = B.K, w = B.w, h = 12 * K, y = B.y + B.h + 7 * K, x = B.x, esq = B.side === 0, t = M ? M.frame : 0;
  const b = clamp(F.kgeBreu, 0, 100), x0 = esq ? x : x + w, sg = esq ? 1 : -1, ponta = x0 + sg * w * b / 100;
  ctx.save();
  ctx.fillStyle = 'rgba(2,6,5,0.86)'; ctx.fillRect(x - 3 * K, y - 3 * K, w + 6 * K, h + 8 * K);
  // o piso: linha de chão clara com a sombra deitada nela
  ctx.fillStyle = 'rgba(201,194,174,0.16)'; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = `rgba(${KGE_BREU_RGB},0.95)`;
  ctx.beginPath(); ctx.moveTo(x0, y + h); ctx.lineTo(x0, y + 2 * K);
  for (let i = 1; i <= 8; i++) { const u = i / 8; ctx.lineTo(lerp(x0, ponta, u), y + h * (0.15 + 0.45 * u) + Math.sin(t * 0.08 + i) * 0.6 * K); }
  ctx.lineTo(ponta, y + h); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = b >= 70 ? P.jadeHi : P.jade; ctx.lineWidth = 1.6 * K; ctx.stroke();
  for (const v of [14, 18, 24, 28, 40, 70]) {
    const mx = x0 + sg * w * v / 100;
    ctx.fillStyle = v === 40 ? 'rgba(201,194,174,0.7)' : v === 70 ? P.jadeHi : 'rgba(5,9,8,0.9)';
    ctx.fillRect(mx - 0.8 * K, y + (v >= 40 ? 0 : h * 0.5), 1.6 * K, v >= 40 ? h : h * 0.5);
  }
  const ey = y + h * 0.42;
  if (F.kgeSt === 'pregada') {
    // a kunai cravada no lugar do olho
    ctx.strokeStyle = P.ink; ctx.lineWidth = 4 * K; ctx.lineCap = 'round'; poly(ctx, [[ponta, ey - 9 * K], [ponta, ey + 6 * K]]); ctx.stroke();
    ctx.strokeStyle = P.lamina; ctx.lineWidth = 2 * K; poly(ctx, [[ponta, ey - 9 * K], [ponta, ey + 6 * K]]); ctx.stroke();
    ctx.strokeStyle = P.jade; ctx.lineWidth = 1.6 * K; circle(ctx, ponta, ey - 11 * K, 2.6 * K); ctx.stroke();
  } else if (F.kgeStompT > 0) {
    // a pegada clara
    ctx.fillStyle = 'rgba(230,224,206,0.9)'; ctx.beginPath(); ctx.ellipse(ponta, ey, 6 * K, 3 * K, 0, 0, TAU); ctx.fill();
    for (let i = -1; i <= 1; i++) { circle(ctx, ponta + sg * 7 * K + i * 0.5 * K, ey + i * 2.6 * K, 1.2 * K); ctx.fill(); }
  } else {
    const fecha = (t + F.slot * 37) % 170 < 6;
    for (const o of [-3.2, 3.2]) {
      const ex2 = ponta - sg * 3 * K + o * K;
      if (fecha) { ctx.fillStyle = P.olho; ctx.fillRect(ex2 - 2 * K, ey, 4 * K, 1 * K); continue; }
      ctx.fillStyle = P.ink; ctx.beginPath(); ctx.ellipse(ex2, ey, 2.8 * K, 2.2 * K, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = P.olho; ctx.beginPath(); ctx.ellipse(ex2, ey, 2 * K, 1.4 * K, 0, 0, TAU); ctx.fill();
    }
  }
  ctx.restore();
}

Object.assign(KGE_DEF.look, {
  attach: kgeAttach,
  hudDraw: kgeHud,
  hudLabel(M, F) {
    if (F.kgeBreu === undefined) return null;
    if (F.kgeStompT > 0) return { text: 'PISADA', color: '#e6e0ce' };
    if (F.kgeSt === 'dentro') return { text: 'DENTRO', color: KGE_PAL.jadeHi };
    if (F.kgeSt === 'pregada') return { text: 'PREGADA', color: KGE_PAL.lamina };
    if (F.kgeSt === 'solta' && typeof kgePoint === 'function') return { text: 'SOLTA ' + Math.round(Math.abs(kgePoint(F) - F.x)), color: KGE_PAL.olho };
    if (F.kgeBreu < 12) return { text: 'SEM BREU', color: '#8f8a78' };
    return { text: 'BREU ' + Math.round(F.kgeBreu), color: F.kgeBreu >= 70 ? KGE_PAL.jadeHi : KGE_PAL.jade };
  },
  // atrás do corpo: o cachecol (e, no Puppet da seleção, a sombra no piso; na luta ela vem do fx/ninja.js, atrás dos dois)
  drawBack(ctx, S, view, env) {
    const ex = kgeExDe(view), vis = S.P[PX.vis];
    if (!ex) return;
    if (!env || !env.M) kgeSombraDraw(ctx, view, 1);
    if (vis < 0.5) {
      // dentro da sombra (e a entrada, subindo dela): o lombo e o cachecol recortado; na vitória ele só some andando
      const F = ex.F || {};
      if (F.anim !== 'victory') kgeDentroDraw(ctx, S, ex, 1 - vis);
      return;
    }
    ctx.save(); ctx.globalAlpha *= vis;
    kgeCachecolDraw(ctx, ex, S.R.s, false);
    ctx.restore();
  },
  // sobre o corpo (o braço de trás já está desenhado): pernas, braço de trás, colete, faixa e cabeça
  drawBody(ctx, S, view) {
    const vis = S.P[PX.vis];
    if (vis < 0.5) return;
    const Fr = kgeTronco(S), glow = clamp(S.P[PX.glow], 0, 1), aux = S.P[PX.aux];
    const alerta = view && view.m45Idle ? view.m45Idle.alert || 0 : 0;
    ctx.save(); ctx.globalAlpha *= vis;
    kgePerna(ctx, S, 'kB', 'fB', true);
    kgeBraco(ctx, S, 'eB', 'hB', true, glow);
    // a segunda kunai sacada (meio caminho no alerta, inteira nos combos em X)
    if (aux > 0.2) {
      const h = S.hB, d = [S.hB[0] - S.eB[0], S.hB[1] - S.eB[1]], L = Math.hypot(d[0], d[1]) || 1;
      kgeKunai(ctx, h, d[0] / L, d[1] / L, 38 * S.R.s * clamp(aux * 1.4, 0.4, 1), S.R.s, { brilho: glow > 0.3 });
    }
    kgePerna(ctx, S, 'kF', 'fF', false);
    kgeColete(ctx, S, Fr, aux);
    kgeCabeca(ctx, S, glow, alerta);
    kgeGolaDraw(ctx, S, Fr);
    ctx.restore();
  },
  // na frente do braço da frente: antebraço enfaixado, a ponta solta da atadura, a kunai e a fita jade
  drawFront(ctx, S, view) {
    const vis = S.P[PX.vis];
    if (vis < 0.5) return;
    const ex = kgeExDe(view), s = S.R.s;
    ctx.save(); ctx.globalAlpha *= vis;
    kgeBraco(ctx, S, 'eF', 'hF', false, 0);
    if (ex) kgeFitaDraw(ctx, ex.atadura, 3.4, KGE_PAL.atadura, s);
    kgeKunaiDaMao(ctx, S, view);
    if (ex) kgeFitaDraw(ctx, ex.fita, 2.8, KGE_PAL.jade, s);
    ctx.restore();
  },
});
