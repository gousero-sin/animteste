// Desenho da Raposa de Nove Caudas: hanfu vermelho-escuro em camadas (gola cruzada branca por dentro, a gola dourada por
// cima, o robe vermelho de bordas douradas, a faixa larga da cintura com o laço, o pingente de jade e a saia longa de pano
// físico), mangas largas de pano, calça clara e sapatilha bordada de bico virado. Rosto de perfil com o olho de raposa
// (íris âmbar, pupila em fenda, delineado vermelho puxado), a marca vermelha na testa (huadian), dois riscos finos na
// bochecha e os lábios vermelhos. Orelhas altas de raposa com mola, cabelo branco-prateado com grampo de ouro e borla.
// As NOVE CAUDAS de pelo âmbar com a ponta clara, atrás de tudo; a cauda gasta é um tufo curto e apagado.
// As mesmas peças desenham o eco (fx/huli.js) com a paleta de fogo-de-raposa: o eco é ela, feita de fogo.
// HUD: as nove caudas em leque abaixo do medidor; a que está crescendo enche aos poucos.
'use strict';

function hulFill(ctx, pts, fill, edge, w = 1.5) {
  poly(ctx, pts); ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = w; ctx.lineJoin = 'round'; ctx.stroke(); }
}
function hulSide(a, b, w) { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; return [-dy / L * w, dx / L * w]; }

// paleta do eco: tudo vira fogo-de-raposa opaco, com contorno de tinta
const HUL_FIRE_LOOK = {
  skin: { base: '#b9f4ea', shade: '#7fd9cb', line: HUL_FIRE_INK, blush: '#9ee8dc', lip: '#ffffff', mark: '#ffffff' },
  hanfu: { base: '#5fcfbf', shade: '#2f9e92', hi: '#a8f2e6', gold: '#e9fffb', goldHi: '#ffffff', goldLo: '#7fe3d2', ink: HUL_FIRE_INK, white: '#e6fffb', whiteShade: '#9fe9dd', inner: '#1f8f86', jade: '#ffffff' },
  hair: { base: '#e6fffb', shade: '#a8f2e6', deep: '#5fcfbf', line: HUL_FIRE_INK, hi: '#ffffff' },
  fur: { root: '#2f9e92', base: '#7fe3d2', shade: '#3fb3a4', hi: '#c9fbf1', tip: '#ffffff', tipShade: '#c9fbf1', line: HUL_FIRE_INK, dark: '#1f8f86' },
  fire: { ink: HUL_FIRE_INK, deep: HUL_FIRE_DEEP, base: HUL_FIRE, pale: HUL_FIRE_PALE, core: HUL_FIRE_CORE },
};

// ---------- as caudas ----------
// largura da cauda ao longo dela (u de 0 na raiz a 1 na ponta): estreita na raiz, cheia e fofa no meio, ponta de pincel
const hulTailW = u => (0.34 + 0.66 * Math.pow(Math.sin(Math.PI * clamp(u * 0.8 + 0.08, 0, 1)), 0.6)) * (u > 0.8 ? 1 - (u - 0.8) * 3 : 1);
// recorta a polilinha até a fração `k` do comprimento
function hulCut(pts, k) {
  if (k >= 0.999) return pts;
  let L = 0;
  const seg = [];
  for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); L += d; }
  const want = L * Math.max(0.05, k), out = [pts[0]];
  let acc = 0;
  for (let i = 1; i < pts.length; i++) {
    if (acc + seg[i - 1] >= want) { const u = (want - acc) / (seg[i - 1] || 1); out.push([lerp(pts[i - 1][0], pts[i][0], u), lerp(pts[i - 1][1], pts[i][1], u)]); break; }
    acc += seg[i - 1]; out.push(pts[i]);
  }
  return out;
}
// normais da polilinha (unitárias), para os dois lados
function hulNormals(pts) {
  const n = pts.length, out = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
    const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1;
    out.push([-dy / d, dx / d, dx / d, dy / d]);
  }
  return out;
}
// contorno de pelo macio: os dois lados em tufos arredondados (arcos), a ponta em três mechas de pincel
function hulTailPath(ctx, pts, W, seed, fluff = 1) {
  const n = pts.length, N = hulNormals(pts), L = [], R = [];
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1), w = W * hulTailW(u) / 2;
    L.push([pts[i][0] + N[i][0] * w, pts[i][1] + N[i][1] * w]);
    R.push([pts[i][0] - N[i][0] * w, pts[i][1] - N[i][1] * w]);
  }
  const tip = pts[n - 1], tn = N[n - 1], tw = W * hulTailW(1) / 2;
  ctx.beginPath();
  ctx.moveTo(R[0][0], R[0][1]);
  ctx.lineTo(L[0][0], L[0][1]);
  // lado de cá: cada par de pontos é um tufo que estufa para fora
  for (let i = 1; i < n; i++) {
    const p = L[i - 1], q = L[i], m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], k = W * 0.09 * fluff * (0.7 + 0.5 * Math.sin(seed + i * 1.7)) * (i < n - 2 ? 1 : 0.4);
    ctx.quadraticCurveTo(m[0] + N[i][0] * k, m[1] + N[i][1] * k, q[0], q[1]);
  }
  // a ponta de pincel: três mechas curtas e redondas
  const T = (a, b) => [tip[0] + tn[2] * tw * a + tn[0] * tw * b, tip[1] + tn[3] * tw * a + tn[1] * tw * b];
  for (const [a, b] of [[0.9, 0.85], [0.5, 0.36], [1.5, 0], [0.5, -0.36], [0.9, -0.85]]) { const q = T(a, b); ctx.lineTo(q[0], q[1]); }
  // lado de lá, de volta à raiz
  for (let i = n - 1; i > 0; i--) {
    const p = R[i], q = R[i - 1], m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], k = W * 0.09 * fluff * (0.7 + 0.5 * Math.cos(seed + i * 2.3)) * (i < n - 2 ? 1 : 0.4);
    ctx.quadraticCurveTo(m[0] - N[i][0] * k, m[1] - N[i][1] * k, q[0], q[1]);
  }
  ctx.closePath();
  return N;
}
// uma cauda: pelo âmbar com a raiz escura, sombra embaixo, brilho em cima, fios de pelo e a ponta clara de pincel
function hulDrawTail(ctx, raw, W, life, L, seed, t) {
  const fur = L.fur;
  if (life < 0.02) {
    // gasta: um tufo curto, apagado, que pende
    const pts = hulCut(catmullPts(raw, 2), 0.3);
    if (pts.length < 2) return;
    ctx.save(); ctx.globalAlpha *= 0.6;
    hulTailPath(ctx, pts, W * 0.5, seed, 0.5);
    ctx.fillStyle = '#9a8a7a'; ctx.fill();
    ctx.strokeStyle = fur.line; ctx.lineWidth = 1.6; ctx.lineJoin = 'round'; ctx.stroke();
    ctx.restore();
    return;
  }
  const pts = hulCut(catmullPts(raw, 3), lerp(0.3, 1, life)), n = pts.length;
  if (n < 3) return;
  const w = W * lerp(0.55, 1, life);
  ctx.save();
  const N = hulTailPath(ctx, pts, w, seed, 1);
  ctx.fillStyle = fur.base; ctx.fill();
  ctx.clip();
  // raiz escura, passando ao âmbar
  const k0 = Math.max(2, Math.round(n * 0.24));
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = fur.root; ctx.lineWidth = w * 1.6; poly(ctx, pts.slice(0, k0)); ctx.stroke();
  ctx.strokeStyle = fur.shade; ctx.lineWidth = w * 1.2; poly(ctx, pts.slice(Math.max(0, k0 - 2), k0 + 2)); ctx.stroke();
  // sombra do lado de baixo (o lado de lá da normal)
  const under = pts.map((p, i) => [p[0] - N[i][0] * w * 0.42, p[1] - N[i][1] * w * 0.42]);
  ctx.strokeStyle = fur.shade; ctx.lineWidth = w * 0.42; poly(ctx, under); ctx.stroke();
  // brilho do lado de cima
  const over = pts.map((p, i) => [p[0] + N[i][0] * w * 0.2, p[1] + N[i][1] * w * 0.2]).slice(Math.round(n * 0.15), Math.round(n * 0.72));
  ctx.strokeStyle = fur.hi; ctx.lineWidth = w * 0.18; if (over.length > 1) { poly(ctx, over); ctx.stroke(); }
  // a ponta clara: corte em três dentes, como pincel molhado em tinta branca
  if (life > 0.35) {
    const k1 = Math.round(n * 0.7), c = pts[k1], cn = N[k1];
    const edge = [];
    for (let i = -3; i <= 3; i++) { const o = i * w * 0.34, back = (i % 2 ? -1 : 1) * w * 0.22; edge.push([c[0] + cn[0] * o - cn[2] * back, c[1] + cn[1] * o - cn[3] * back]); }
    const far = [pts[n - 1][0] + cn[2] * w * 3, pts[n - 1][1] + cn[3] * w * 3];
    ctx.beginPath(); ctx.moveTo(edge[0][0], edge[0][1]);
    for (const p of edge) ctx.lineTo(p[0], p[1]);
    ctx.lineTo(far[0] - cn[0] * w * 3, far[1] - cn[1] * w * 3); ctx.lineTo(far[0] + cn[0] * w * 3, far[1] + cn[1] * w * 3);
    ctx.lineTo(edge[0][0] + cn[2] * w * 3, edge[0][1] + cn[3] * w * 3);
    ctx.closePath(); ctx.fillStyle = fur.tip; ctx.fill();
    ctx.strokeStyle = fur.tipShade; ctx.lineWidth = w * 0.16;
    poly(ctx, pts.slice(k1).map((p, i) => [p[0] - N[k1 + i][0] * w * 0.3, p[1] - N[k1 + i][1] * w * 0.3])); ctx.stroke();
  }
  // fios de pelo: traços curtos, inclinados no sentido da cauda
  ctx.strokeStyle = fur.shade; ctx.lineWidth = 1.1; ctx.lineCap = 'round';
  for (let i = 2; i < n - 3; i += 2) {
    const p = pts[i], d = N[i], side = (i % 4 ? 1 : -1) * w * 0.22, wob = Math.sin(seed * 3 + i + t * 2) * 1.5;
    const x = p[0] + d[0] * side, y = p[1] + d[1] * side;
    poly(ctx, [[x, y], [x + d[2] * w * 0.4 + d[0] * wob, y + d[3] * w * 0.4 + d[1] * wob]]); ctx.stroke();
  }
  ctx.restore();
  // o contorno de tinta por cima de tudo
  hulTailPath(ctx, pts, w, seed, 1);
  ctx.strokeStyle = fur.line; ctx.lineWidth = 2.4; ctx.lineJoin = 'round'; ctx.stroke();
}
// as nove, da física; sem aparelho (eco, cinemática) o leque é desenhado pelo alvo, sem física
function hulDrawTails(ctx, S, ex, L, n, grow, t, scale = 1) {
  const W = 34 * S.R.s * scale;
  const Fr = hulFrame(S), s = S.R.s, f = Fr.f;
  // as de baixo/de trás primeiro: o leque se fecha sobre o corpo de cima para baixo
  const order = [8, 7, 0, 6, 1, 5, 2, 4, 3];
  for (const j of order) {
    let raw;
    if (ex) raw = ex.tails[j].ready ? ex.tails[j].pts.map(p => [p[0], p[1]]) : null;
    else {
      raw = Array.from({ length: HUL_TAIL_SEG }, () => [0, 0]);
      const root = hulBodyAt(S, Fr, 4 * s, -S.R.tw * 0.58 * Math.max(0.55, Fr.fa));
      hulTailTarget(root, Fr, j, HUL_TAIL_LEN[j] * s * scale, hulTailLife(n, grow, j), t, 0, 0, raw);
    }
    if (!raw) continue;
    const life = ex ? ex.life[j] : hulTailLife(n, grow, j);
    hulDrawTail(ctx, raw, W * (0.84 + (4 - Math.abs(j - 4)) * 0.05), life, j % 2 && L.furAlt ? Object.assign({}, L, { fur: L.furAlt }) : L, j * 5.3 + 1, t);
  }
  void f;
}

// ---------- cabelo ----------
function hulStrand(ctx, rope, w, L, i, t = 0) {
  if (!rope.ready) return;
  const raw = rope.pts.map((p, k) => [p[0] + Math.sin(t * 2 + i * 1.3 + k * 0.7) * k * 0.5, p[1]]);
  const pts = catmullPts(raw, 3), H = L.hair, n = pts.length;
  ctx.fillStyle = H.line; taper(ctx, pts, w + 3, 2.4); ctx.fill();
  ctx.fillStyle = i % 2 ? H.shade : H.base; taper(ctx, pts, w, 0.8); ctx.fill();
  // o brilho de seda corre por um trecho e uma mecha mais escura por dentro
  ctx.fillStyle = H.hi; taper(ctx, pts.slice(Math.floor(n * 0.06), Math.floor(n * 0.5)), w * 0.3, 0.6); ctx.fill();
  ctx.strokeStyle = H.deep; ctx.lineWidth = 1; ctx.lineCap = 'round';
  poly(ctx, pts.slice(Math.floor(n * 0.3), Math.floor(n * 0.8)).map(p => [p[0] + w * 0.18, p[1]])); ctx.stroke();
}
// pibo: fita de seda chata, com a barra dourada e o avesso mais escuro onde vira
function hulPibo(ctx, ex, L, s) {
  if (!ex || !ex.pibo.ready) return;
  const pts = catmullPts(ex.pibo.pts.map(p => [p[0], p[1]]), 2);
  ctx.fillStyle = L.hanfu.goldLo; taper(ctx, pts, 11 * s, 11 * s); ctx.fill();
  ctx.fillStyle = '#efe1c4'; taper(ctx, pts, 8.4 * s, 8.4 * s); ctx.fill();
  ctx.fillStyle = 'rgba(196,60,70,0.55)';
  for (let i = 4; i < pts.length - 4; i += 6) { circle(ctx, pts[i][0], pts[i][1], 1.8 * s); ctx.fill(); }
}

// ---------- pernas: calça clara e sapatilha bordada ----------
function hulShoe(ctx, k, foot, s, f, L, back) {
  const up = foot[1] < -4 ? Math.atan2(foot[1] - k[1], foot[0] - k[0]) - f * Math.PI / 2 : 0;
  ctx.save();
  ctx.translate(foot[0], Math.min(foot[1], -1));
  ctx.rotate(up);
  ctx.scale(f * s, s);
  const H = L.hanfu;
  hulFill(ctx, [[-9, -9], [-10, -1], [-6, 1], [16, 1], [22, -2], [25, -8], [20, -4], [10, -7], [0, -10]], back ? H.shade : H.base, H.ink, 1.5);
  ctx.strokeStyle = H.gold; ctx.lineWidth = 1.2;
  poly(ctx, [[-8, -6], [6, -6], [16, -3]]); ctx.stroke();
  ctx.fillStyle = H.gold; circle(ctx, 9, -4, 1.4); ctx.fill();
  ctx.restore();
}
function hulLeg(ctx, hip, knee, foot, s, f, L, R, back) {
  const H = L.hanfu, w0 = R.lw * 0.74, w1 = R.lw * 0.52, w2 = R.lw * 0.42;
  const n0 = hulSide(hip, knee, w0), n1 = hulSide(hip, knee, w1), n2 = hulSide(knee, foot, w1), n3 = hulSide(knee, foot, w2);
  const ank = [lerp(knee[0], foot[0], 0.93), lerp(knee[1], foot[1], 0.93)];
  const pts = [[hip[0] + n0[0], hip[1] + n0[1]], [knee[0] + n1[0], knee[1] + n1[1]], [knee[0] + n2[0], knee[1] + n2[1]], [ank[0] + n3[0], ank[1] + n3[1]], [ank[0] - n3[0], ank[1] - n3[1]], [knee[0] - n2[0], knee[1] - n2[1]], [knee[0] - n1[0], knee[1] - n1[1]], [hip[0] - n0[0], hip[1] - n0[1]]];
  const col = back ? H.whiteShade : H.white;
  hulFill(ctx, pts, H.ink, H.ink, 2.6);
  ctx.fillStyle = H.ink; circle(ctx, knee[0], knee[1], w1 + 1.3); ctx.fill();
  hulFill(ctx, pts, col, null);
  ctx.fillStyle = col; circle(ctx, knee[0], knee[1], w1); ctx.fill();
  // dobras da calça de seda e a faixa do tornozelo
  ctx.strokeStyle = back ? 'rgba(80,60,40,0.4)' : H.whiteShade; ctx.lineWidth = 1.3; ctx.lineCap = 'round';
  for (const u of [0.35, 0.62]) { const p = [lerp(knee[0], foot[0], u), lerp(knee[1], foot[1], u)]; poly(ctx, [[p[0] + n2[0] * 0.8, p[1] + n2[1] * 0.8], [p[0] - n2[0] * 0.4, p[1] - n2[1] * 0.4 + 3]]); ctx.stroke(); }
  ctx.strokeStyle = H.base; ctx.lineWidth = 3.2 * s;
  poly(ctx, [[ank[0] + n3[0] * 1.1, ank[1] + n3[1] * 1.1], [ank[0] - n3[0] * 1.1, ank[1] - n3[1] * 1.1]]); ctx.stroke();
  hulShoe(ctx, knee, foot, s, f, L, back);
}

// ---------- braços: a manga do robe até o cotovelo, o antebraço claro com o bracelete, a mão de garras ----------
function hulArm(ctx, sh, e, h, s, R, L, back) {
  const H = L.hanfu, K = L.skin, w0 = R.lw * 0.66, w1 = R.lw * 0.5, w2 = R.lw * 0.34;
  const wrist = [lerp(e[0], h[0], 0.9), lerp(e[1], h[1], 0.9)];
  const a = hulSide(sh, e, w0), b = hulSide(sh, e, w1), c = hulSide(e, wrist, w2 * 1.15), d = hulSide(e, wrist, w2);
  const upper = [[sh[0] + a[0], sh[1] + a[1]], [e[0] + b[0], e[1] + b[1]], [e[0] - b[0], e[1] - b[1]], [sh[0] - a[0], sh[1] - a[1]]];
  const fore = [[e[0] + c[0], e[1] + c[1]], [wrist[0] + d[0], wrist[1] + d[1]], [wrist[0] - d[0], wrist[1] - d[1]], [e[0] - c[0], e[1] - c[1]]];
  // antebraço de pele
  hulFill(ctx, fore, back ? K.shade : K.base, K.line, 1.8);
  // a manga cobre o braço até passar do cotovelo
  const cuff = [lerp(e[0], wrist[0], 0.32), lerp(e[1], wrist[1], 0.32)], cw = hulSide(e, wrist, w1 * 1.25);
  const sleeve = [upper[0], upper[1], [cuff[0] + cw[0], cuff[1] + cw[1]], [cuff[0] - cw[0], cuff[1] - cw[1]], upper[2], upper[3]];
  hulFill(ctx, sleeve, back ? H.shade : H.base, H.ink, 2.2);
  ctx.fillStyle = H.ink; circle(ctx, sh[0], sh[1], w0 + 1.2); ctx.fill();
  ctx.fillStyle = back ? H.shade : H.base; circle(ctx, sh[0], sh[1], w0); ctx.fill();
  // barra dourada da manga
  ctx.strokeStyle = H.gold; ctx.lineWidth = 2.4 * s; ctx.lineCap = 'butt';
  poly(ctx, [[cuff[0] + cw[0], cuff[1] + cw[1]], [cuff[0] - cw[0], cuff[1] - cw[1]]]); ctx.stroke();
  if (!back) {
    ctx.strokeStyle = H.hi; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
    poly(ctx, [[lerp(sh[0], e[0], 0.2) + a[0] * 0.5, lerp(sh[1], e[1], 0.2) + a[1] * 0.5], [lerp(sh[0], e[0], 0.85) + b[0] * 0.5, lerp(sh[1], e[1], 0.85) + b[1] * 0.5]]); ctx.stroke();
  }
  // bracelete de ouro com conta de jade
  const bx = lerp(e[0], h[0], 0.78), by = lerp(e[1], h[1], 0.78), ang = Math.atan2(h[1] - e[1], h[0] - e[0]);
  ctx.save(); ctx.translate(bx, by); ctx.rotate(ang); ctx.scale(s, s);
  ctx.fillStyle = H.gold; ctx.strokeStyle = H.ink; ctx.lineWidth = 1.1;
  ctx.beginPath(); ctx.roundRect(-2.6, -5.6, 5.2, 11.2, 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = H.jade; circle(ctx, 0, 0, 1.9); ctx.fill();
  ctx.restore();
}
// uma garra: dedo fino que acaba numa unha comprida e curva, vermelho-escura (acende com o fogo-de-raposa)
function hulFinger(ctx, x0, y0, x1, y1, w, K, nail, curl, heat) {
  ctx.lineCap = 'round';
  ctx.strokeStyle = K.line; ctx.lineWidth = w + 1.8; poly(ctx, [[x0, y0], [x1, y1]]); ctx.stroke();
  ctx.strokeStyle = K.base; ctx.lineWidth = w; poly(ctx, [[x0, y0], [x1, y1]]); ctx.stroke();
  const a = Math.atan2(y1 - y0, x1 - x0) + curl, L = 7.5;
  const tx = x1 + Math.cos(a) * L, ty = y1 + Math.sin(a) * L;
  ctx.fillStyle = heat > 0.5 ? HUL_FIRE_PALE : nail; ctx.strokeStyle = K.line; ctx.lineWidth = 0.9;
  ctx.beginPath(); ctx.moveTo(x1 - Math.sin(a) * 1.4, y1 + Math.cos(a) * 1.4); ctx.quadraticCurveTo(x1 + Math.cos(a) * L * 0.6 + Math.sin(a) * 1.6, y1 + Math.sin(a) * L * 0.6 - Math.cos(a) * 1.6, tx, ty);
  ctx.lineTo(x1 + Math.sin(a) * 1.4, y1 - Math.cos(a) * 1.4); ctx.closePath(); ctx.fill(); ctx.stroke();
}
// forma: 0 garra aberta, 1 fogo na palma, 2 garras estendidas, 3 sinal de dois dedos, 4 selo de fogo, 5 palma
function hulHandShape(ctx, shape, K, nail, heat) {
  ctx.fillStyle = K.base; ctx.strokeStyle = K.line; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.roundRect(-3, -5.6, 12, 11.2, 4); ctx.fill(); ctx.stroke();
  const F = (y, L, ang, curl, w = 2.4) => hulFinger(ctx, 8, y, 8 + Math.cos(ang) * L, y + Math.sin(ang) * L, w, K, nail, curl, heat);
  if (shape === 3) {
    F(-3.4, 14, -0.18, 0); F(-0.6, 15, -0.08, 0);
    ctx.fillStyle = K.base; ctx.strokeStyle = K.line; ctx.lineWidth = 1.1;
    circle(ctx, 10, 2.6, 2.6); ctx.fill(); ctx.stroke(); circle(ctx, 9.4, 5, 2.2); ctx.fill(); ctx.stroke();
  } else if (shape === 2) {
    F(-4.2, 13, -0.16, 0.1); F(-1.4, 15, -0.04, 0.1); F(1.6, 14, 0.06, 0.1); F(4.2, 11, 0.16, 0.12);
  } else if (shape === 5 || shape === 4 || shape === 1) {
    F(-4.2, 12, -0.3, -0.2); F(-1.4, 14, -0.1, -0.2); F(1.6, 13, 0.08, -0.2); F(4.2, 10, 0.26, -0.2);
  } else {
    // garra aberta: dedos curvos, unhas para baixo
    F(-4.2, 9, -0.5, 0.9); F(-1.4, 11, -0.2, 0.9); F(1.6, 10, 0.1, 0.9); F(4.2, 8, 0.4, 0.9);
  }
  hulFinger(ctx, 2, -5, 6, -12, 2.6, K, nail, shape === 0 ? 0.8 : 0.2, heat);
}
// chama de fogo-de-raposa (kitsunebi): base redonda, três línguas que lambem para cima e tremem, contorno de tinta,
// corpo verde-água pálido, miolo claro e um núcleo branco. `up` é a direção da chama (rad)
function hulFlame(ctx, x, y, r, t, seed, up = -Math.PI / 2) {
  const ax = Math.cos(up), ay = Math.sin(up), px = -ay, py = ax;
  const P = (a, b) => [x + ax * a * r + px * b * r, y + ay * a * r + py * b * r];
  const w1 = Math.sin(t * 11 + seed) * 0.22, w2 = Math.sin(t * 13 + seed * 1.7) * 0.25, w3 = Math.sin(t * 9 + seed * 2.3) * 0.2;
  const hC = 2.3 + Math.sin(t * 7 + seed) * 0.25, hL = 1.5 + Math.sin(t * 8 + seed * 3) * 0.2, hR = 1.6 + Math.sin(t * 10 + seed * 5) * 0.2;
  const out = catmullPts([
    P(-0.95, 0), P(-0.7, 0.72), P(0.1, 0.98), P(hL * 0.7, 0.86 + w1 * 0.5), P(hL, 0.62 + w1), P(0.95, 0.42), P(hC * 0.62, 0.26 + w2 * 0.4), P(hC, 0.06 + w2),
    P(1.0, -0.3), P(hR * 0.7, -0.5 + w3 * 0.4), P(hR, -0.66 + w3), P(0.3, -0.98), P(-0.7, -0.72), P(-0.95, 0),
  ], 2);
  hulFill(ctx, out, HUL_FIRE, HUL_FIRE_INK, Math.max(1.4, r * 0.2));
  const inner = out.map(p => [lerp(x - ax * r * 0.3, p[0], 0.6), lerp(y - ay * r * 0.3, p[1], 0.6)]);
  hulFill(ctx, inner, HUL_FIRE_PALE, null);
  ctx.fillStyle = HUL_FIRE_CORE; ctx.beginPath(); ctx.ellipse(x - ax * r * 0.15, y - ay * r * 0.15, r * 0.36, r * 0.5, Math.atan2(ay, ax), 0, TAU); ctx.fill();
}
// selo de fogo: disco com o ideograma 狐 e o anel de traços
function hulSeal(ctx, x, y, r, t) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(t * 1.6);
  ctx.fillStyle = HUL_FIRE_INK; circle(ctx, 0, 0, r + 2.4); ctx.fill();
  ctx.fillStyle = HUL_FIRE; circle(ctx, 0, 0, r); ctx.fill();
  ctx.strokeStyle = HUL_FIRE_INK; ctx.lineWidth = 1.4;
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; poly(ctx, [[Math.cos(a) * r * 0.72, Math.sin(a) * r * 0.72], [Math.cos(a) * r * 0.92, Math.sin(a) * r * 0.92]]); ctx.stroke(); }
  ctx.rotate(-t * 1.6);
  ctx.fillStyle = HUL_FIRE_INK; ctx.font = `700 ${Math.round(r * 1.1)}px serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('狐', 0, 1);
  ctx.restore();
}
function hulHand(ctx, e, h, shape, s, f, L, heat, t, tip) {
  const a = Math.atan2(h[1] - e[1], h[0] - e[0]), K = L.skin, nail = '#5a0d16';
  ctx.save();
  ctx.translate(h[0], h[1]); ctx.rotate(a);
  ctx.scale(s, s * (Math.cos(a) * f >= 0 ? 1 : -1));
  hulHandShape(ctx, shape, K, nail, heat);
  ctx.restore();
  if (shape === 1) hulFlame(ctx, h[0] + Math.cos(a) * 9 * s, h[1] + Math.sin(a) * 9 * s - 8 * s, (7 + heat * 3) * s, t, 2);
  else if (shape === 4) hulSeal(ctx, tip ? tip[0] : h[0] + Math.cos(a) * 26 * s, tip ? tip[1] : h[1] + Math.sin(a) * 26 * s, (14 + heat * 4) * s, t);
  else if (shape === 2 && heat > 0.3 && tip) {
    // garras estendidas acesas: três riscos de fogo saindo da ponta
    ctx.save(); ctx.globalAlpha *= clamp(heat, 0, 1);
    ctx.strokeStyle = HUL_FIRE_INK; ctx.lineWidth = 4; ctx.lineCap = 'round';
    for (let i = -1; i <= 1; i++) poly(ctx, [[h[0] + i * 3, h[1] + i * 3], [tip[0] + i * 4, tip[1] + i * 4]]), ctx.stroke();
    ctx.strokeStyle = HUL_FIRE_PALE; ctx.lineWidth = 1.8;
    for (let i = -1; i <= 1; i++) poly(ctx, [[h[0] + i * 3, h[1] + i * 3], [tip[0] + i * 4, tip[1] + i * 4]]), ctx.stroke();
    ctx.restore();
  }
}

// ---------- o hanfu ----------
function hulRobe(ctx, S, L, Fr) {
  const R = S.R, s = R.s, tw = R.tw, H = L.hanfu, T = R.torso, ka = Math.max(0.5, Fr.fa);
  const at = (a, b) => hulBodyAt(S, Fr, a, b * ka);
  // o corpo do robe: ombros, cintura alta, e desce até cobrir o quadril
  const body = [at(T * 0.98, -tw * 0.7), at(T * 0.64, -tw * 0.8), at(T * 0.3, -tw * 0.66), at(0, -tw * 0.86), at(-20 * s, -tw * 1.0), at(-20 * s, tw * 1.0), at(0, tw * 0.86), at(T * 0.3, tw * 0.74), at(T * 0.62, tw * 0.92), at(T * 0.92, tw * 0.62), at(T * 1.0, tw * 0.12)];
  hulFill(ctx, body, H.base, H.ink, 2.4);
  // costas mais escuras
  hulFill(ctx, [at(T * 0.96, -tw * 0.66), at(T * 0.64, -tw * 0.76), at(T * 0.3, -tw * 0.62), at(0, -tw * 0.82), at(-19 * s, -tw * 0.96), at(-19 * s, -tw * 0.2), at(0, -tw * 0.12), at(T * 0.3, -tw * 0.04), at(T * 0.62, -tw * 0.1), at(T * 0.94, -tw * 0.22)], H.shade, null);
  // a gola cruzada: a branca por dentro e a dourada por cima, do pescoço até o lado do peito
  const n0 = at(T * 1.02, tw * 0.18), n1 = at(T * 0.98, -tw * 0.32), c0 = at(T * 0.5, tw * 0.86), c1 = at(T * 0.36, tw * 0.5);
  hulFill(ctx, [n0, at(T * 0.7, tw * 0.6), c0, c1, at(T * 0.7, tw * 0.1), n1], H.white, H.ink, 1.5);
  hulFill(ctx, [at(T * 0.98, tw * 0.05), at(T * 0.7, tw * 0.42), c1, at(T * 0.32, tw * 0.3), at(T * 0.68, -tw * 0.1), at(T * 0.96, -tw * 0.42)], H.gold, H.ink, 1.3);
  // o bordado: nuvens douradas no peito e na barra do robe
  ctx.strokeStyle = H.gold; ctx.lineWidth = 1.3; ctx.lineCap = 'round';
  const cl = at(T * 0.62, -tw * 0.36);
  for (const [dx, dy, r] of [[0, 0, 4.2], [6, 2, 3], [-5, 3, 2.6]]) { ctx.beginPath(); ctx.arc(cl[0] + dx * s, cl[1] + dy * s, r * s, Math.PI * 0.9, Math.PI * 2.2); ctx.stroke(); }
  // a faixa larga da cintura, com as bordas douradas e o nó
  const b0 = at(10 * s, -tw * 0.92), b1 = at(10 * s, tw * 0.9), b2 = at(22 * s, tw * 0.86), b3 = at(22 * s, -tw * 0.88);
  hulFill(ctx, [b0, b1, b2, b3], H.inner, H.ink, 1.6);
  ctx.strokeStyle = H.gold; ctx.lineWidth = 1.6 * s;
  poly(ctx, [at(11.6 * s, -tw * 0.9), at(11.6 * s, tw * 0.88)]); ctx.stroke();
  poly(ctx, [at(20.4 * s, -tw * 0.86), at(20.4 * s, tw * 0.84)]); ctx.stroke();
  ctx.fillStyle = H.gold;
  for (let i = 0; i < 4; i++) { const p = at(16 * s, lerp(-tw * 0.7, tw * 0.6, (i + 0.5) / 4)); ctx.beginPath(); ctx.moveTo(p[0], p[1] - 2.4 * s); ctx.lineTo(p[0] + 2.4 * s, p[1]); ctx.lineTo(p[0], p[1] + 2.4 * s); ctx.lineTo(p[0] - 2.4 * s, p[1]); ctx.fill(); }
}
// o laço da faixa e o pingente de jade: pendem do nó, com física
function hulSashTies(ctx, ex, L, s) {
  if (!ex) return;
  const H = L.hanfu;
  for (const r of [ex.sashB, ex.sash]) {
    if (!r.ready) continue;
    const pts = catmullPts(r.pts.map(p => [p[0], p[1]]), 2);
    ctx.fillStyle = H.ink; taper(ctx, pts, 7.4 * s, 5.6 * s); ctx.fill();
    ctx.fillStyle = r === ex.sash ? H.inner : H.base; taper(ctx, pts, 5.2 * s, 3.6 * s); ctx.fill();
  }
  if (ex.sash.ready) {
    const p = ex.sash.pts[ex.sash.pts.length - 1], q = ex.sash.pts[2];
    // jade: um disco furado (bi) e a borla vermelha embaixo
    ctx.fillStyle = H.ink; circle(ctx, q[0], q[1] + 4 * s, 6.2 * s); ctx.fill();
    ctx.fillStyle = H.jade; circle(ctx, q[0], q[1] + 4 * s, 5 * s); ctx.fill();
    ctx.fillStyle = H.inner; circle(ctx, q[0], q[1] + 4 * s, 1.8 * s); ctx.fill();
    ctx.strokeStyle = '#c22a30'; ctx.lineWidth = 1.4; ctx.lineCap = 'round';
    for (let i = -2; i <= 2; i++) { poly(ctx, [[p[0] + i * 1.2, p[1]], [p[0] + i * 1.6, p[1] + 9 * s]]); ctx.stroke(); }
  }
}

// ---------- cabeça ----------
// orelha de raposa: alta, pelo âmbar por fora, tufo claro por dentro, ponta escura. `a` é o tremor da mola
function hulEar(ctx, P, hr, x, y, tilt, a, L, front) {
  const fur = L.fur, h = 1.18 * hr, w = 0.46 * hr;
  ctx.save();
  ctx.translate(P(x, y)[0], P(x, y)[1]);
  ctx.rotate(tilt + a);
  const out = [[-w, 0], [-w * 0.8, -h * 0.5], [-w * 0.18, -h * 0.98], [0, -h], [w * 0.3, -h * 0.84], [w * 0.9, -h * 0.4], [w, 0]];
  hulFill(ctx, catmullPts(out, 2), front ? fur.base : fur.shade, fur.line, 2);
  // ponta escura
  hulFill(ctx, catmullPts([[-w * 0.36, -h * 0.74], [-w * 0.18, -h * 0.98], [0, -h], [w * 0.3, -h * 0.84], [w * 0.44, -h * 0.66], [0, -h * 0.72]], 2), fur.dark, null);
  if (front) {
    hulFill(ctx, catmullPts([[-w * 0.52, -h * 0.06], [-w * 0.4, -h * 0.5], [-w * 0.06, -h * 0.74], [w * 0.36, -h * 0.5], [w * 0.5, -h * 0.06]], 2), fur.tip, null);
    ctx.strokeStyle = fur.tipShade; ctx.lineWidth = 1;
    for (let i = -1; i <= 1; i++) { poly(ctx, [[i * w * 0.24, -h * 0.08], [i * w * 0.14, -h * 0.44]]); ctx.stroke(); }
  }
  ctx.restore();
}
function hulHead(ctx, S, L, ex, env) {
  const R = S.R, hr = R.hr, H = hulHeadFrame(S), K = L.skin, HR = L.hair, t = env.time;
  const k = Math.max(0.5, H.fa), P = (x, y) => [x * hr, y * hr];
  ctx.save();
  ctx.transform(H.nx * k, H.ny * k, -H.ux, -H.uy, S.head[0], S.head[1]);
  // orelha de trás (atrás do cabelo)
  hulEar(ctx, P, hr, -0.36, -0.82, -0.36, ex ? ex.earB.a : 0, L, false);
  // massa do cabelo atrás da cabeça e da nuca
  hulFill(ctx, catmullPts([P(0.3, -0.98), P(-0.3, -1.08), P(-0.92, -0.78), P(-1.12, -0.12), P(-1.06, 0.6), P(-0.74, 1.0), P(-0.36, 0.7), P(-0.2, 0.1)], 2), HR.base, HR.line, 2.2);
  // rosto de perfil: testa reta, nariz pequeno, queixo fino
  hulFill(ctx, [P(-0.7, -0.4), P(-0.5, -0.86), P(0.1, -0.98), P(0.66, -0.74), P(0.86, -0.3), P(0.98, 0.0), P(1.1, 0.2), P(0.94, 0.3), P(0.98, 0.44), P(0.92, 0.6), P(0.94, 0.7), P(0.66, 0.96), P(0.3, 0.98), P(-0.12, 0.74), P(-0.56, 0.4), P(-0.72, 0.06)], K.base, K.line, 1.7);
  hulFill(ctx, [P(-0.72, 0.06), P(-0.56, 0.4), P(-0.12, 0.74), P(0.24, 0.94), P(0.3, 0.72), P(0.02, 0.44), P(-0.14, 0.06), P(-0.56, -0.2)], K.shade, null);
  // rubor e os dois riscos finos na bochecha (as marcas da raposa)
  ctx.fillStyle = K.blush; ctx.globalAlpha *= 0.55; ctx.beginPath(); ctx.ellipse(0.5 * hr, 0.36 * hr, 4.2, 2.6, 0, 0, TAU); ctx.fill(); ctx.globalAlpha /= 0.55;
  ctx.strokeStyle = K.mark; ctx.lineWidth = 1.1; ctx.lineCap = 'round';
  poly(ctx, [P(0.3, 0.3), P(0.64, 0.24)]); ctx.stroke();
  poly(ctx, [P(0.32, 0.42), P(0.62, 0.38)]); ctx.stroke();
  // olho de raposa: amêndoa puxada, íris âmbar (acende em fogo), pupila em fenda; o delineado vermelho sobe até a têmpora
  const blink = Math.sin(t * 0.8 + 2.1) > 0.988 ? 0.12 : 1, heat = clamp(S.P[PX.glow], 0, 1);
  ctx.fillStyle = K.mark; ctx.globalAlpha *= 0.85;
  hulFill(ctx, [P(0.24, -0.12), P(0.5, -0.3), P(0.82, -0.2), P(0.5, -0.06)], K.mark, null);
  ctx.globalAlpha /= 0.85;
  ctx.fillStyle = '#fbf6ec'; ctx.beginPath(); ctx.ellipse(0.6 * hr, -0.12 * hr, 6.4, 3.4 * blink, -0.18, 0, TAU); ctx.fill();
  ctx.fillStyle = heat > 0.25 ? HUL_FIRE : '#d99a2b'; circle(ctx, 0.68 * hr, -0.12 * hr, 3.1 * blink); ctx.fill();
  ctx.fillStyle = '#140806'; ctx.beginPath(); ctx.ellipse(0.69 * hr, -0.12 * hr, 0.9, 2.8 * blink, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#ffffff'; circle(ctx, 0.62 * hr, -0.2 * hr, 0.9); ctx.fill();
  ctx.strokeStyle = K.line; ctx.lineWidth = 1.8;
  poly(ctx, [P(0.34, -0.18), P(0.56, -0.28), P(0.84, -0.2)]); ctx.stroke();
  ctx.strokeStyle = K.mark; ctx.lineWidth = 1.7;
  poly(ctx, [P(0.34, -0.17), P(0.14, -0.3), P(-0.04, -0.4)]); ctx.stroke();
  // sobrancelha fina e alta
  ctx.strokeStyle = HR.deep; ctx.lineWidth = 1.4;
  poly(ctx, [P(0.3, -0.48), P(0.56, -0.56), P(0.8, -0.48)]); ctx.stroke();
  // huadian: a marca vermelha na testa, uma chama de três pétalas
  ctx.fillStyle = K.mark;
  const hx = 0.78 * hr, hy = -0.62 * hr;
  ctx.beginPath(); ctx.moveTo(hx, hy - 3.2); ctx.quadraticCurveTo(hx + 1.6, hy, hx, hy + 2.2); ctx.quadraticCurveTo(hx - 1.6, hy, hx, hy - 3.2); ctx.fill();
  circle(ctx, hx - 0.4, hy + 3.6, 0.9); ctx.fill();
  // boca vermelha
  ctx.fillStyle = K.lip; ctx.beginPath(); ctx.ellipse(0.9 * hr, 0.54 * hr, 3, 1.6, 0.12, 0, TAU); ctx.fill();
  ctx.strokeStyle = K.line; ctx.lineWidth = 0.9; poly(ctx, [P(0.76, 0.55), P(1.02, 0.5)]); ctx.stroke();
  // franja e o topo do cabelo, por cima da testa
  hulFill(ctx, catmullPts([P(0.7, -0.72), P(0.5, -1.04), P(0.0, -1.16), P(-0.6, -1.02), P(-0.98, -0.6), P(-0.66, -0.38), P(-0.36, -0.6), P(0.0, -0.66), P(0.3, -0.62), P(0.5, -0.76), P(0.62, -0.58)], 3), HR.base, HR.line, 2.2);
  ctx.strokeStyle = HR.shade; ctx.lineWidth = 1.4;
  poly(ctx, catmullPts([P(0.3, -0.96), P(-0.1, -0.86), P(-0.5, -0.66)], 2)); ctx.stroke();
  ctx.strokeStyle = HR.hi; ctx.lineWidth = 2.4;
  poly(ctx, catmullPts([P(0.4, -0.92), P(0.0, -1.06), P(-0.42, -0.98)], 2)); ctx.stroke();
  // o coque alto com o grampo de ouro
  hulFill(ctx, catmullPts([P(-0.6, -0.86), P(-0.86, -1.24), P(-0.5, -1.46), P(-0.14, -1.3), P(-0.2, -0.98)], 2), HR.base, HR.line, 2);
  ctx.strokeStyle = HR.shade; ctx.lineWidth = 1.2;
  poly(ctx, catmullPts([P(-0.74, -1.16), P(-0.46, -1.34), P(-0.22, -1.22)], 2)); ctx.stroke();
  ctx.strokeStyle = L.hanfu.ink; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
  poly(ctx, [P(-1.04, -1.38), P(0.06, -1.04)]); ctx.stroke();
  ctx.strokeStyle = L.hanfu.gold; ctx.lineWidth = 2; poly(ctx, [P(-1.04, -1.38), P(0.06, -1.04)]); ctx.stroke();
  ctx.fillStyle = L.hanfu.gold; ctx.strokeStyle = L.hanfu.ink; ctx.lineWidth = 1; circle(ctx, 0.08 * hr, -1.04 * hr, 2.6); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#c22a30'; circle(ctx, 0.08 * hr, -1.04 * hr, 1.2); ctx.fill();
  // a mecha lateral que emoldura o rosto, da têmpora até o queixo
  const lock = catmullPts([P(-0.06, -0.62), P(-0.16, -0.1), P(-0.06, 0.42), P(0.06, 0.86)], 3);
  ctx.fillStyle = HR.line; taper(ctx, lock, 0.34 * hr + 2.4, 2); ctx.fill();
  ctx.fillStyle = HR.base; taper(ctx, lock, 0.34 * hr, 0.8); ctx.fill();
  ctx.fillStyle = HR.hi; taper(ctx, lock.slice(1, Math.floor(lock.length * 0.6)), 0.1 * hr, 0.4); ctx.fill();
  // orelha da frente, por cima do cabelo
  hulEar(ctx, P, hr, 0.06, -0.92, 0.12, ex ? ex.earF.a : 0, L, true);
  ctx.restore();
  // a mecha da frente que cai diante da orelha, e a borla do grampo (física)
  if (ex) {
  }
}

// os fogos-fátuos que andam com ela, atrás ou na frente do corpo
function hulDrawWisps(ctx, ex, front, n, t) {
  const k = n >= 9 ? 3 : n >= 5 ? 2 : n >= 1 ? 1 : 0;
  for (let i = 0; i < k; i++) {
    const q = ex.wisps.items[i];
    if ((q.depth >= 0) !== front) continue;
    hulFlame(ctx, q.x, q.y, (n >= 9 ? 7.4 : 5.6) * (front ? 1 : 0.86), t, q.seed);
  }
}

// ---------- o corpo inteiro, em camadas (também usado pelo eco) ----------
function hulDrawBackLayer(ctx, S, L, ex, n, grow, t) {
  if (ex) hulDrawWisps(ctx, ex, false, n, t);
  if (ex) hulPibo(ctx, ex, L, S.R.s);
  hulDrawTails(ctx, S, ex, L, n, grow, t);
  if (ex) {
    ex.hair.forEach((r, i) => { if (i % 2 === 0) hulStrand(ctx, r, (19 - i * 0.7) * S.R.s, L, i, t); });
    ex.hair.forEach((r, i) => { if (i % 2 === 1) hulStrand(ctx, r, (15 - i * 0.5) * S.R.s, L, i, t); });
    // a borla do grampo pende atrás da cabeça
    if (ex.tassel.ready) {
      const q = ex.tassel.pts;
      ctx.strokeStyle = L.hanfu.gold; ctx.lineWidth = 1.4; poly(ctx, q.slice(0, 3).map(p => [p[0], p[1]])); ctx.stroke();
      ctx.fillStyle = L.hanfu.ink; circle(ctx, q[2][0], q[2][1], 3.2); ctx.fill();
      ctx.fillStyle = L.hanfu.jade; circle(ctx, q[2][0], q[2][1], 2.2); ctx.fill();
      ctx.strokeStyle = '#c22a30'; ctx.lineWidth = 1.8;
      for (let i = -1; i <= 1; i++) { poly(ctx, [[q[2][0] + i, q[2][1]], [q[4][0] + i * 2.4, q[4][1]]]); ctx.stroke(); }
    }
  } else {
    // sem física (eco): o cabelo cai reto pelas costas
    const H = hulHeadFrame(S), f = Math.sign(S.face) || 1;
    for (let i = 0; i < 4; i++) {
      const a = hulHeadPt(S, H, -0.3 - i * 0.22, -0.4 + i * 0.25);
      const pts = catmullPts([a, [a[0] - f * (10 + i * 4), a[1] + 50], [a[0] - f * (14 + i * 6), a[1] + 110 - i * 10]], 3);
      ctx.fillStyle = L.hair.line; taper(ctx, pts, 14, 2); ctx.fill();
      ctx.fillStyle = i % 2 ? L.hair.shade : L.hair.base; taper(ctx, pts, 11, 0.8); ctx.fill();
    }
  }
}
function hulDrawBodyLayer(ctx, S, L, ex, view, env, vis) {
  const R = S.R, s = R.s, f = Math.sign(S.face) || 1, Fr = hulFrame(S), heat = clamp(S.P[PX.glow], 0, 1), t = env.time;
  hulArm(ctx, S.sh, S.eB, S.hB, s, R, L, true);
  hulHand(ctx, S.eB, S.hB, Math.round(S.P[PX.nk]), s, f, L, heat, t, null);
  if (ex && ex.sleeveB) drawCloth(ctx, ex.sleeveB, view ? view.shakeX || 0 : 0, vis);
  hulLeg(ctx, S.hip, S.kB, S.fB, s, f, L, R, true);
  hulLeg(ctx, S.hip, S.kF, S.fF, s, f, L, R, false);
  hulRobe(ctx, S, L, Fr);
  if (view) for (const cl of view.cloths) drawCloth(ctx, cl, view.shakeX || 0, vis);
  else hulEchoSkirt(ctx, S, L, Fr);
  // a faixa de novo por cima da saia
  hulBelt(ctx, S, L, Fr);
  hulSashTies(ctx, ex, L, s);
  hulHead(ctx, S, L, ex, env);
}
// sem pano físico (eco): a saia é um sino que abre até os tornozelos
function hulEchoSkirt(ctx, S, L, Fr) {
  const s = S.R.s, tw = S.R.tw, f = Fr.f, w = hulBodyAt(S, Fr, 8 * s, 0);
  const ank = [(S.fF[0] + S.fB[0]) / 2, Math.max(S.fF[1], S.fB[1]) - 14];
  const half = Math.max(tw * 1.1, Math.abs(S.fF[0] - S.fB[0]) * 0.55 + 10);
  hulFill(ctx, [[w[0] - tw * 0.9, w[1]], [w[0] + tw * 0.9, w[1]], [ank[0] + half, ank[1]], [ank[0] - half, ank[1]]], L.hanfu.shade, L.hanfu.ink, 2.2);
  void f;
}
function hulBelt(ctx, S, L, Fr) {
  const R = S.R, s = R.s, tw = R.tw, H = L.hanfu, ka = Math.max(0.5, Fr.fa);
  const at = (a, b) => hulBodyAt(S, Fr, a, b * ka);
  hulFill(ctx, [at(10 * s, -tw * 0.94), at(10 * s, tw * 0.92), at(22 * s, tw * 0.88), at(22 * s, -tw * 0.9)], H.inner, H.ink, 1.6);
  ctx.strokeStyle = H.gold; ctx.lineWidth = 1.6 * s; ctx.lineCap = 'butt';
  poly(ctx, [at(11.6 * s, -tw * 0.92), at(11.6 * s, tw * 0.9)]); ctx.stroke();
  poly(ctx, [at(20.4 * s, -tw * 0.88), at(20.4 * s, tw * 0.86)]); ctx.stroke();
  // o nó do laço
  const k = at(15 * s, tw * 0.62);
  hulFill(ctx, [[k[0] - 4 * s, k[1] - 5 * s], [k[0] + 5 * s, k[1] - 4 * s], [k[0] + 4 * s, k[1] + 5 * s], [k[0] - 5 * s, k[1] + 4 * s]], H.base, H.ink, 1.3);
}
function hulDrawFrontLayer(ctx, S, L, ex, view, env, vis, n) {
  const R = S.R, s = R.s, f = Math.sign(S.face) || 1, heat = clamp(S.P[PX.glow], 0, 1), t = env.time, shape = Math.round(S.P[PX.aux]);
  hulArm(ctx, S.sh, S.eF, S.hF, s, R, L, false);
  hulHand(ctx, S.eF, S.hF, shape, s, f, L, heat, t, S.sigil || null);
  if (ex && ex.sleeveF) drawCloth(ctx, ex.sleeveF, view ? view.shakeX || 0 : 0, vis);
  if (ex) hulDrawWisps(ctx, ex, true, n, t);
}

Object.assign(CHAR_DEFS.huli.look, {
  attach: hulAttach,
  // o rótulo diz as caudas, o supremo pronto ou o que falta
  hudLabel(M, F) {
    if (F.hulTails === undefined) return null;
    const n = F.hulTails;
    if (n >= HUL_MAX && F.meter >= 100) return { text: 'NOVE CAUDAS: A RAPOSA ACORDA', color: '#c9fbf1' };
    if (n === 0) return { text: 'SEM CAUDAS: ESPERE CRESCER', color: '#ffb36a' };
    const echoes = M.projectiles.filter(P => !P.dead && P.owner === F.slot && P.type === 'hulEcho').length;
    return { text: `CAUDAS ${n}/9${echoes ? ` · ECO ${echoes}` : ''}`, color: '#f4d47f' };
  },
  // as nove caudas em leque abaixo do medidor: cheias em âmbar, a que cresce enchendo, as gastas só no contorno
  hudDraw(ctx, M, F, B) {
    if (F.hulTails === undefined) return;
    const K = B.K, w = B.w, y = B.y + B.h + 6 * K, x = B.x, left = B.side === 0, n = F.hulTails, g = F.hulGrow || 0, t = M.frame * 0.08;
    const step = Math.min(w / 9, 26 * K), h = 18 * K;
    ctx.fillStyle = 'rgba(0,0,0,0.78)'; ctx.fillRect(left ? x - 3 * K : x + w - step * 9 - 3 * K, y - 3 * K, step * 9 + 6 * K, h + 6 * K);
    for (let i = 0; i < 9; i++) {
      const cx = left ? x + step * (i + 0.5) : x + w - step * (i + 0.5), full = i < n, k = full ? 1 : i === n ? g : 0;
      const sway = Math.sin(t + i * 0.7) * 1.2 * K;
      const tail = [[cx - 3 * K, y + h], [cx - step * 0.36 + sway, y + h * 0.46], [cx + sway * 0.4, y], [cx + step * 0.36 + sway, y + h * 0.5], [cx + 3 * K, y + h]];
      poly(ctx, catmullPts(tail, 2)); ctx.closePath();
      ctx.strokeStyle = full ? '#2a1206' : 'rgba(240,220,190,0.5)'; ctx.lineWidth = 1.6 * K; ctx.stroke();
      if (k > 0) {
        ctx.save(); ctx.clip();
        ctx.fillStyle = full ? '#cf8a3e' : '#9b5a25'; ctx.fillRect(cx - step, y + h * (1 - k), step * 2, h * k);
        if (full) { ctx.fillStyle = '#fbf4e6'; ctx.fillRect(cx - step, y, step * 2, h * 0.3); }
        ctx.restore();
      }
    }
    // nove abertas e barra cheia: o leque pulsa em fogo
    if (n >= 9 && F.meter >= 100 && Math.sin(M.frame * 0.25) > 0) { ctx.strokeStyle = HUL_FIRE; ctx.lineWidth = 2 * K; ctx.strokeRect(left ? x - 2 * K : x + w - step * 9 - 2 * K, y - 2 * K, step * 9 + 4 * K, h + 4 * K); }
  },
  drawBack(ctx, S, view, env) {
    const ex = view.extra, F = ex && ex.F, st = hulTailState(F);
    ctx.save();
    ctx.globalAlpha = S.P[PX.vis];
    hulDrawBackLayer(ctx, S, this, ex, st.n, st.grow, env.time);
    ctx.restore();
  },
  drawBody(ctx, S, view, env) {
    const vis = S.P[PX.vis];
    ctx.save();
    ctx.globalAlpha = vis;
    hulDrawBodyLayer(ctx, S, this, view.extra, view, env, vis);
    ctx.restore();
  },
  drawFront(ctx, S, view, env) {
    const vis = S.P[PX.vis], ex = view.extra, st = hulTailState(ex && ex.F);
    ctx.save();
    ctx.globalAlpha = vis;
    hulDrawFrontLayer(ctx, S, this, ex, view, env, vis, st.n);
    ctx.restore();
  },
});
// o pano da saia e o painel da frente são desenhados aqui, na ordem certa (depois das pernas e do robe)
for (const c of CHAR_DEFS.huli.look.cloth) c.layer = 'front';
