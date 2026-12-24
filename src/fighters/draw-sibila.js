// Sibila, o Oráculo dos Hábitos: desenho. Alta e ereta, de meia-máscara de latão com três lentes; a maior aumenta o olho
// dela, e é por ali que a expressão aparece. Cabelo preto em ângulos retos, gola alta de um lado só, casaco petróleo
// comprido vestido em um ombro (o outro mostra o colete de papel e o braço nu com braçadeira de cobre), forro de páginas
// anotadas entre as abas, caderno preso no cinto com fita magenta e botas de salto. Contorno de tinta #0b1417.
// Camadas: atrás (silhueta, cartas de trás da órbita, forro e aba comprida), corpo (braço do casaco, pernas, aba curta,
// tronco, gola, cabeça) e frente (braço nu, régua de cartas e a carta entre os dedos).
'use strict';

const SBL_C = SBL_DEF.look.sbl;

function sblDFill(ctx, pts, fill, edge, w = 2) {
  poly(ctx, pts); ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = w; ctx.lineJoin = 'round'; ctx.stroke(); }
}
function sblDLine(ctx, pts, color, w) { ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; poly(ctx, pts); ctx.stroke(); }
function sblDSide(a, b, w) { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; return [-dy / L * w, dx / L * w]; }
function sblDRibbon(pts, w0, w1, bulge = 0) {
  const n = pts.length, L = [], R = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], k = n > 1 ? i / (n - 1) : 0;
    const nn = sblDSide(a, b, Math.max(0.2, lerp(w0, w1, k) + bulge * Math.sin(Math.PI * k)) / 2);
    L.push([pts[i][0] + nn[0], pts[i][1] + nn[1]]); R.push([pts[i][0] - nn[0], pts[i][1] - nn[1]]);
  }
  return { L, R, outline: L.concat(R.slice().reverse()) };
}
function sblDOval(ctx, x, y, rx, ry, rot, fill, edge, w = 1.6) {
  ctx.beginPath(); ctx.ellipse(x, y, Math.max(0.05, rx), Math.max(0.05, ry), rot, 0, TAU);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = w; ctx.stroke(); }
}

// ---------- os oito pictogramas ----------
// num quadrado de −1 a 1, em tinta cheia: punho, punho com estouro, bota, estrela, seta para cima, escudo, divisas para a
// frente e divisas para trás. `dir` é o lado para onde o dono da ação olha
const SBL_G_FIST = [[-0.95, -0.2], [-0.42, -0.26], [-0.36, -0.52], [0.2, -0.62], [0.62, -0.46], [0.72, -0.1], [0.68, 0.36], [0.42, 0.56], [-0.2, 0.52], [-0.4, 0.28], [-0.95, 0.3]];
const SBL_G_BOOT = [[-0.52, -0.86], [0.1, -0.86], [0.16, -0.08], [0.82, 0.22], [0.92, 0.56], [-0.1, 0.56], [-0.2, 0.34], [-0.3, 0.84], [-0.56, 0.84], [-0.62, 0.1]];
const SBL_G_UP = [[0, -0.92], [0.78, -0.08], [0.32, -0.08], [0.32, 0.84], [-0.32, 0.84], [-0.32, -0.08], [-0.78, -0.08]];
const SBL_G_SHIELD = [[0, -0.9], [0.74, -0.64], [0.7, 0.1], [0.42, 0.58], [0, 0.92], [-0.42, 0.58], [-0.7, 0.1], [-0.74, -0.64]];
const SBL_G_CHEV = [[-0.3, -0.78], [0.42, 0], [-0.3, 0.78], [-0.66, 0.42], [-0.26, 0], [-0.66, -0.42]];
function sblGlyphStar(ctx, x, y, r0, r1, n, rot) {
  ctx.beginPath();
  for (let i = 0; i < n * 2; i++) { const a = rot + i * Math.PI / n, r = i % 2 ? r0 : r1; if (i) ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); else ctx.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); }
  ctx.closePath();
}
function sblGlyph(ctx, sym, r, dir, ink, paper) {
  ctx.save(); ctx.scale(r * (dir < 0 ? -1 : 1), r);
  ctx.fillStyle = ink; ctx.strokeStyle = ink; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const solid = pts => { poly(ctx, pts); ctx.closePath(); ctx.fill(); };
  const fist = () => {
    solid(SBL_G_FIST);
    ctx.strokeStyle = paper; ctx.lineWidth = 0.11;
    for (const y of [-0.28, 0, 0.27]) { ctx.beginPath(); ctx.moveTo(0.26, y); ctx.lineTo(0.66, y); ctx.stroke(); }
  };
  if (sym === 0) {
    // leve: um punho e um traço de velocidade
    ctx.save(); ctx.translate(0.16, 0.06); ctx.scale(0.8, 0.8); fist(); ctx.restore();
    ctx.strokeStyle = ink; ctx.lineWidth = 0.13; ctx.beginPath(); ctx.moveTo(-0.92, -0.52); ctx.lineTo(-0.36, -0.52); ctx.stroke();
  } else if (sym === 1) {
    // pesado: o punho maior dentro do estouro
    sblGlyphStar(ctx, 0.12, 0, 0.72, 1.12, 9, 0.2); ctx.fill();
    ctx.fillStyle = paper; circle(ctx, 0.12, 0, 0.7); ctx.fill();
    ctx.fillStyle = ink; ctx.save(); ctx.translate(0.06, 0.02); ctx.scale(0.78, 0.78); fist(); ctx.restore();
  } else if (sym === 2) {
    solid(SBL_G_BOOT);
    ctx.lineWidth = 0.13; for (const [x, y] of [[0.5, -0.5], [0.72, -0.18]]) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 0.3, y - 0.16); ctx.stroke(); }
  } else if (sym === 3) {
    sblGlyphStar(ctx, 0, 0, 0.34, 1.02, 4, -Math.PI / 2); ctx.fill();
    sblGlyphStar(ctx, 0, 0, 0.2, 0.62, 4, -Math.PI / 4); ctx.fill();
  } else if (sym === 4) solid(SBL_G_UP);
  else if (sym === 5) {
    solid(SBL_G_SHIELD);
    ctx.fillStyle = paper; poly(ctx, [[0, -0.64], [0.5, -0.46], [0.47, 0.06], [0.28, 0.4], [0, 0.62]]); ctx.closePath(); ctx.fill();
  } else {
    if (sym === 7) ctx.scale(-1, 1);
    ctx.save(); ctx.translate(-0.28, 0); solid(SBL_G_CHEV); ctx.translate(0.7, 0); solid(SBL_G_CHEV); ctx.restore();
  }
  ctx.restore();
}
// a cor da faixa da carta: ataque é magenta, movimento é petróleo, guarda é cobre
const SBL_SYM_COL = [SBL_C.magenta, SBL_C.magentaDeep, SBL_C.magenta, SBL_C.magentaDeep, SBL_C.coatHi, SBL_C.copper, SBL_C.coatHi, SBL_C.coatHi];
function sblCardPath(ctx, w, h, c) {
  ctx.beginPath(); ctx.moveTo(-w / 2 + c, -h / 2); ctx.lineTo(w / 2, -h / 2); ctx.lineTo(w / 2, h / 2 - c); ctx.lineTo(w / 2 - c, h / 2); ctx.lineTo(-w / 2, h / 2); ctx.lineTo(-w / 2, -h / 2 + c); ctx.closePath();
}
// uma carta: x, y, giro, escala, o símbolo (−1 = em branco), a virada (cos negativo mostra o verso) e o lado
function sblCard(ctx, x, y, rot, k, sym, flip, dir, o = {}) {
  const c = Math.cos(flip), w = SBL_CARD_W * k * Math.max(0.12, Math.abs(c)), h = SBL_CARD_H * k;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  sblCardPath(ctx, w, h, Math.min(w * 0.22, 3.4 * k));
  ctx.lineJoin = 'round'; ctx.strokeStyle = SBL_INK; ctx.lineWidth = o.edge || 2.6; ctx.stroke();
  if (c < 0) {
    // o verso: petróleo com a lente de latão
    ctx.fillStyle = o.shade ? SBL_C.coatDeep : SBL_C.coat; ctx.fill();
    ctx.strokeStyle = SBL_C.copper; ctx.lineWidth = Math.max(0.8, 0.8 * k); sblCardPath(ctx, w * 0.78, h * 0.84, 2 * k); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, 0, w * 0.2, w * 0.2 / Math.max(0.12, Math.abs(c)), 0, 0, TAU); ctx.stroke();
  } else {
    ctx.fillStyle = o.shade ? SBL_C.paperDeep : SBL_C.paper; ctx.fill();
    if (sym >= 0) {
      ctx.fillStyle = SBL_SYM_COL[sym]; ctx.fillRect(-w / 2 + w * 0.08, h / 2 - h * 0.17, w * 0.72, h * 0.09);
      ctx.save(); ctx.translate(0, -h * 0.07); ctx.scale(Math.max(0.12, Math.abs(c)), 1);
      sblGlyph(ctx, sym, SBL_CARD_W * k * 0.37, dir, o.ink || SBL_INK, o.shade ? SBL_C.paperDeep : SBL_C.paper);
      ctx.restore();
    }
  }
  ctx.restore();
}

// ---------- silhueta: um fio de papel e o contorno de tinta por trás de tudo ----------
function sblDHaloPass(ctx, S, ex, w, style) {
  const s = S.R.s;
  ctx.strokeStyle = style; ctx.fillStyle = style; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const bone = (pts, k) => { ctx.lineWidth = k + w; poly(ctx, pts); ctx.stroke(); };
  for (const [k, f] of [[S.kB, S.fB], [S.kF, S.fF]]) { bone([S.hip, k], 17 * s); bone([k, [f[0], Math.min(f[1], -1) - 7 * s]], 13 * s); }
  if (ex.back.ready) { ctx.lineWidth = w; poly(ctx, sblDLiningPts(ex)); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  bone([S.hip, S.neck], 24 * s);
  for (const [e, h] of [[S.eB, S.hB], [S.eF, S.hF]]) { bone([S.sh, e], 11 * s); bone([e, h], 9 * s); }
  ctx.lineWidth = w; circle(ctx, S.head[0], S.head[1], S.R.hr * 1.12); ctx.fill(); ctx.stroke();
}

// ---------- o forro de páginas: da borda de trás à da frente, visto por dentro ----------
function sblDLiningPts(ex) {
  const B = ex.back, A = ex.front, C = SBL_COAT_COLS - 1, out = [];
  for (let r = 0; r < B.rows; r++) out.push(B.at(C, r));
  const e = B.at(C, B.rows - 1), i = B.at(0, B.rows - 1), f = A.at(C, A.rows - 1);
  out.push(sblVMix(e, i, 0.55), i, sblVMix(i, f, 0.55), f);
  for (let r = A.rows - 2; r >= 0; r--) out.push(A.at(C, r));
  return out;
}
// as linhas escritas das páginas: comprimentos fixos (ninguém lê, mas ninguém repete)
const SBL_D_SCRIBE = [0.8, 0.55, 0.72, 0.9, 0.4, 0.66, 0.85, 0.5];
function sblDLining(ctx, ex, s) {
  const B = ex.back, A = ex.front;
  if (!B.ready || !A.ready) return;
  const C = SBL_COAT_COLS - 1, pts = sblDLiningPts(ex);
  sblDFill(ctx, pts, SBL_C.paperDeep, SBL_INK, 2.4);
  ctx.save(); poly(ctx, pts); ctx.closePath(); ctx.clip();
  // três colunas de páginas em leque: u de trás (0) para a frente (1), v do cinto à barra
  const L = v => { const t = v * (B.rows - 1), r = Math.min(B.rows - 2, Math.floor(t)); return sblVMix(B.at(C, r), B.at(C, r + 1), t - r); };
  const R = v => { const t = v * (A.rows - 1), r = Math.min(A.rows - 2, Math.floor(t)); return sblVMix(A.at(C, r), A.at(C, r + 1), t - r); };
  const at = (u, v) => { const a = L(v), b = R(v), m = B.at(0, Math.min(B.rows - 1, Math.round(v * (B.rows - 1)))); return u < 0.5 ? sblVMix(a, m, u * 2) : sblVMix(m, b, u * 2 - 1); };
  for (let p = 0; p < 4; p++) for (let q = 0; q < 3; q++) {
    const u0 = p / 4 + 0.012, u1 = (p + 1) / 4 - 0.012, v0 = 0.1 + q * 0.32 - (p % 2) * 0.1, v1 = v0 + 0.29;
    const page = [at(u0, clamp(v0, 0, 1)), at(u1, clamp(v0, 0, 1)), at(u1, clamp(v1, 0, 1)), at(u0, clamp(v1, 0, 1))];
    sblDFill(ctx, page, (p + q) % 2 ? SBL_C.paper : '#f6eedb', 'rgba(106,93,74,0.55)', 1);
    ctx.strokeStyle = 'rgba(52,44,36,0.62)'; ctx.lineWidth = 0.9;
    for (let k = 0; k < 4; k++) {
      const v = v0 + 0.055 + k * 0.058, len = SBL_D_SCRIBE[(p * 3 + q * 5 + k) % 8];
      if (v > 1) break;
      const a = at(u0 + 0.025, v), b = at(u0 + 0.025 + (u1 - u0 - 0.05) * len, v);
      ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
    }
    if ((p + q * 2) % 4 === 1) { const m = at((u0 + u1) / 2, clamp(v0 + 0.17, 0, 1)); ctx.strokeStyle = SBL_C.magenta; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.ellipse(m[0], m[1], 5 * s, 3 * s, 0.2, 0, TAU); ctx.stroke(); }
  }
  // a sombra do corpo por cima das páginas, junto do cinto
  sblDFill(ctx, [L(0), L(0.2), at(0.5, 0.26), R(0.3), R(0)], 'rgba(11,20,23,0.4)', null);
  ctx.restore();
}
// uma aba do casaco por fora: o pano petróleo, dobras, luz na borda e o debrum de cobre
function sblDFlap(ctx, K, s, c0) {
  if (!K.ready) return;
  const C = SBL_COAT_COLS - 1, n = K.rows - 1, inner = r => (c0 ? sblVMix(K.at(0, r), K.at(C, r), lerp(c0[0], c0[1], r / n)) : K.at(0, r));
  const out = [];
  for (let r = 0; r <= n; r++) out.push(inner(r));
  out.push(sblVMix(K.at(1, n), K.at(C, n), 0.3));
  for (let r = n; r >= 0; r--) out.push(K.at(C, r));
  sblDFill(ctx, out, SBL_C.coat, null);
  ctx.save(); poly(ctx, out); ctx.closePath(); ctx.clip();
  const strip = (u0, u1, col) => { const a = [], b = []; for (let r = 0; r <= n; r++) { a.push(sblVMix(inner(r), K.at(C, r), u0)); b.push(sblVMix(inner(r), K.at(C, r), u1)); } sblDFill(ctx, a.concat(b.reverse()), col, null); };
  strip(0, 0.26, SBL_C.fold); strip(0.5, 0.68, SBL_C.coatDeep); strip(0.86, 1, SBL_C.coatHi);
  const band = [inner(n), sblVMix(K.at(1, n), K.at(C, n), 0.3), K.at(C, n)];
  sblDLine(ctx, band, SBL_C.copper, 5.4 * s); sblDLine(ctx, band.map((p, i) => sblVMix(p, i === 0 ? inner(n - 1) : K.at(C, n - 1), 0.12)), SBL_C.copperHi, 1);
  ctx.restore();
  sblDFill(ctx, out, null, SBL_INK, 2.4);
}

// ---------- as pernas: calça justa, bota alta de salto com a boca de cobre ----------
function sblDLeg(ctx, S, knee, foot, back) {
  const s = S.R.s, hip = S.hip, f = Math.sign(S.face) || 1, ink = SBL_INK;
  const ank = [foot[0], foot[1]], lift = foot[1] < -5;
  const ux = knee[0] - foot[0], uy = knee[1] - foot[1], d = Math.hypot(ux, uy) || 1;
  // o tornozelo fica um palmo acima da sola
  const an = [ank[0] + ux / d * 9 * s, Math.min(ank[1] + uy / d * 9 * s, -8 * s)];
  const th = sblDRibbon([hip, sblVMix(hip, knee, 0.5), knee], 19 * s, 12.5 * s, 2.5 * s);
  sblDFill(ctx, th.outline, back ? '#101b24' : SBL_C.trouser, ink, 2.4);
  if (!back) sblDLine(ctx, [sblVMix(th.L[0], hip, 0.35), sblVMix(th.L[1], sblVMix(hip, knee, 0.5), 0.3), sblVMix(th.L[2], knee, 0.4)], SBL_C.trouserHi, 2 * s);
  const top = sblVMix(knee, an, -0.06), sh = sblDRibbon([top, sblVMix(knee, an, 0.4), an], 14 * s, 9 * s, 3.4 * s);
  sblDFill(ctx, sh.outline, back ? '#0d0f15' : SBL_C.boot, ink, 2.4);
  if (!back) sblDLine(ctx, [sblVMix(sh.L[0], top, 0.4), sblVMix(sh.L[1], sblVMix(knee, an, 0.4), 0.34), sblVMix(sh.L[2], an, 0.4)], SBL_C.bootHi, 2 * s);
  // a boca da bota: um V de cobre com um rebite
  const cl = sh.L[0], cr = sh.R[0], cm = sblVMix(knee, an, 0.14);
  sblDLine(ctx, [cl, cm, cr], ink, 5 * s); sblDLine(ctx, [cl, cm, cr], back ? SBL_C.copperDeep : SBL_C.copper, 2.8 * s);
  // o pé: bico fino, arco e salto de cobre; no ar acompanha a canela
  const rot = lift ? Math.atan2(-ux * f, Math.abs(uy) + 0.01) * 0.75 : 0;
  ctx.save(); ctx.translate(foot[0], Math.min(foot[1], -1)); ctx.scale(f * s, s); ctx.rotate(lift ? clamp(-rot, -1.5, 1.2) : 0);
  sblDFill(ctx, [[-7, -11], [4.5, -12], [9, -7.5], [18, -3.6], [20.5, -0.6], [6, -0.2], [0, -3.6], [-4, -4.4], [-8, -5]], back ? '#0d0f15' : SBL_C.boot, ink, 2);
  sblDFill(ctx, [[-8.4, -5.2], [-3.6, -4.6], [-4.8, 0.6], [-7.6, 0.6]], back ? SBL_C.copperDeep : SBL_C.copper, ink, 1.6);
  if (!back) sblDLine(ctx, [[6, -8], [15, -3.8]], SBL_C.bootHi, 1.5);
  ctx.restore();
}

// ---------- as mãos ----------
// mode: 'pinch' (carta entre indicador e médio), 'palm' (aberta), 'fist'
function sblDHand(ctx, el, hand, s, mode, back) {
  const hx = hand[0] - el[0], hy = hand[1] - el[1], hl = Math.hypot(hx, hy) || 1, ang = Math.atan2(hy, hx);
  const skin = back ? SBL_C.skinShade : SBL_C.skin;
  ctx.save(); ctx.translate(hand[0] + hx / hl * 1.5 * s, hand[1] + hy / hl * 1.5 * s); ctx.rotate(ang);
  // sempre com o polegar para o lado de cima do gesto
  ctx.scale(s, Math.cos(ang) >= 0 ? s : -s);
  const finger = (x0, y0, x1, y1, x2, y2, w) => { sblDLine(ctx, [[x0, y0], [x1, y1], [x2, y2]], SBL_INK, w + 2.2); };
  const flesh = (x0, y0, x1, y1, x2, y2, w) => { sblDLine(ctx, [[x0, y0], [x1, y1], [x2, y2]], skin, w); };
  const F = mode === 'palm' ? [[3, -4, 9, -7, 15, -8.4, 3], [4, -1.6, 11, -2.6, 17.4, -2.4, 3], [4, 1.2, 10.6, 1.6, 16.4, 3, 3], [3, 3.6, 8.4, 5.4, 12.6, 8, 2.6], [-1, -4.6, 2.6, -9, 7, -12, 3]]
    : mode === 'pinch' ? [[3, -3, 10, -4.4, 16, -3, 3], [4, -0.4, 10.6, -0.8, 15.6, 0.6, 3], [3, 2.4, 7.4, 4.6, 4.4, 6.6, 3], [1, 4, 4.4, 6.8, 1.4, 8, 2.6], [0, -4, 5, -7.6, 9.6, -6.4, 3]]
      : [];
  for (const q of F) finger(...q);
  sblDOval(ctx, 1.4, 0, 6.4, 5.4, 0, skin, SBL_INK, 1.8);
  for (const q of F) flesh(...q);
  sblDOval(ctx, 1.4, 0, 5.3, 4.3, 0, skin, null);
  if (mode === 'fist') {
    sblDFill(ctx, [[2, -5.4], [8, -4.8], [9.6, -1], [8.8, 4.2], [3, 5.6], [-2, 4]], skin, SBL_INK, 1.8);
    for (const y of [-2.2, 0.8, 3.2]) sblDLine(ctx, [[4.6, y], [9, y + 0.2]], SBL_INK, 1);
    sblDLine(ctx, [[-1, -3.6], [4.4, -1.4], [6, 1]], SBL_INK, 4.4); sblDLine(ctx, [[-1, -3.6], [4.4, -1.4], [6, 1]], skin, 2.6);
  } else if (!back) sblDLine(ctx, [[-1.6, 1.6], [2.6, 2.4]], 'rgba(120,70,50,0.6)', 1);
  ctx.restore();
}
// o braço: `coat` é a manga do casaco (o braço de trás); sem ela, o braço nu com a braçadeira e a luva sem dedos
function sblDArm(ctx, S, el, hand, coat, mode) {
  const s = S.R.s, sh = S.sh;
  if (coat) {
    const up = sblDRibbon([sh, sblVMix(sh, el, 0.5), el], 15 * s, 12 * s, 2 * s), wr = sblVMix(el, hand, 0.84);
    const lo = sblDRibbon([el, sblVMix(el, hand, 0.45), wr], 12 * s, 14.5 * s, 0.5 * s);
    sblDFill(ctx, lo.outline, SBL_C.coatDeep, SBL_INK, 2.4); sblDFill(ctx, up.outline, SBL_C.fold, SBL_INK, 2.4);
    // o punho virado mostra o forro de papel
    const a = lo.L[2], b = lo.R[2], c = sblVMix(lo.R[2], lo.R[1], 0.45), d = sblVMix(lo.L[2], lo.L[1], 0.45);
    sblDHand(ctx, el, hand, s, mode, true);
    sblDFill(ctx, [a, b, c, d], SBL_C.paperDeep, SBL_INK, 2); sblDLine(ctx, [sblVMix(a, d, 0.5), sblVMix(b, c, 0.5)], SBL_C.pencil, 1);
    return;
  }
  const up = sblDRibbon([sh, sblVMix(sh, el, 0.45), el], 12.5 * s, 9.5 * s, 1.6 * s), wr = sblVMix(el, hand, 0.92);
  const lo = sblDRibbon([el, sblVMix(el, hand, 0.35), wr], 9.8 * s, 7 * s, 1.8 * s);
  sblDFill(ctx, up.outline, SBL_C.skin, SBL_INK, 2.4); sblDFill(ctx, lo.outline, SBL_C.skin, SBL_INK, 2.4);
  circle(ctx, el[0], el[1], 4.4 * s); ctx.fillStyle = SBL_C.skin; ctx.fill();
  const low = (rb, i) => (rb.L[i][1] > rb.R[i][1] ? rb.L[i] : rb.R[i]), hi = (rb, i) => (rb.L[i][1] > rb.R[i][1] ? rb.R[i] : rb.L[i]);
  sblDLine(ctx, [sblVMix(low(up, 0), sh, 0.3), sblVMix(low(up, 1), sblVMix(sh, el, 0.45), 0.24)], SBL_C.skinShade, 2.6 * s);
  sblDLine(ctx, [sblVMix(hi(lo, 0), el, 0.4), sblVMix(hi(lo, 1), sblVMix(el, hand, 0.35), 0.3)], SBL_C.skinHi, 1.6 * s);
  // a braçadeira de cobre acima do cotovelo
  const b0 = sblVMix(sh, el, 0.62), w0 = sblDSide(sh, el, 6 * s);
  sblDLine(ctx, [[b0[0] + w0[0], b0[1] + w0[1]], [b0[0] - w0[0], b0[1] - w0[1]]], SBL_INK, 6 * s); sblDLine(ctx, [[b0[0] + w0[0], b0[1] + w0[1]], [b0[0] - w0[0], b0[1] - w0[1]]], SBL_C.copper, 3.4 * s);
  sblDHand(ctx, el, hand, s, mode, false);
  // a luva sem dedos: do meio do antebraço ao pulso, com três ilhoses
  const g = sblDRibbon([sblVMix(el, hand, 0.5), sblVMix(el, hand, 0.75), sblVMix(el, hand, 1.02)], 11 * s, 8.6 * s);
  sblDFill(ctx, g.outline, SBL_C.coat, SBL_INK, 2.2);
  sblDLine(ctx, [sblVMix(g.L[0], g.R[0], 0.2), sblVMix(g.L[2], g.R[2], 0.2)], SBL_C.coatHi, 1.6 * s);
  for (const u of [0.58, 0.72, 0.86]) { const q = sblVMix(el, hand, u); ctx.fillStyle = SBL_C.copperHi; circle(ctx, q[0], q[1], 1.3 * s); ctx.fill(); }
}

// ---------- o tronco: colete de papel, botões, o casaco cruzando do ombro de trás ao quadril, o cinto e o caderno ----------
function sblDTorso(ctx, S, fr, ex) {
  const s = S.R.s, T = fr.T, tw = S.R.tw, ka = fr.fa, back = sblVBack(S);
  const at = (a, b) => [S.hip[0] + fr.ux * a * T + fr.nx * b * tw * ka, S.hip[1] + fr.uy * a * T + fr.ny * b * tw * ka];
  const body = [at(1.0, 0.36), at(0.92, 0.84), at(0.74, 1.02), at(0.6, 0.94), at(0.36, 0.62), at(0.1, 0.78), at(-0.1, 0.92), at(-0.12, -0.86), at(0.12, -0.72), at(0.4, -0.62), at(0.7, -0.88), at(0.92, -0.84), at(1.02, -0.4)];
  sblDFill(ctx, body, back ? SBL_C.coat : SBL_C.vest, null);
  ctx.save(); poly(ctx, body); ctx.closePath(); ctx.clip();
  if (back) {
    // de costas: o casaco inteiro, a costura do meio e a presilha de cobre
    sblDFill(ctx, [at(1.1, -1.2), at(1.1, -0.3), at(-0.2, -0.4), at(-0.2, -1.2)], SBL_C.coatDeep, null);
    sblDLine(ctx, [at(1, 0), at(-0.1, 0.05)], SBL_INK, 1.6);
    sblDLine(ctx, [at(0.2, -0.45), at(0.2, 0.45)], SBL_C.copper, 3.4 * s);
  } else {
    sblDFill(ctx, [at(0.62, 1.1), at(0.44, 0.1), at(0.1, 0.2), at(-0.2, 0.3), at(-0.2, 1.1)], SBL_C.vestShade, null);
    sblDLine(ctx, [at(0.66, 0.2), at(0.6, 0.62), at(0.64, 0.98)], 'rgba(120,100,66,0.8)', 1.6 * s);
    // a fileira de botões
    for (let i = 0; i < 4; i++) { const p = at(0.5 - i * 0.14, 0.42 + (i === 3 ? 0.1 : 0)); ctx.fillStyle = SBL_C.copperDeep; circle(ctx, p[0], p[1], 2 * s); ctx.fill(); ctx.fillStyle = SBL_C.copperHi; circle(ctx, p[0] - 0.4, p[1] - 0.5, 1.1 * s); ctx.fill(); }
    // o casaco: do ombro de trás em diagonal até o quadril da frente, com a lapela
    const lap = [at(1.12, 0.02), at(0.8, 0.02), at(0.44, 0.06), at(0.14, 0.4), at(-0.2, 0.62)];
    sblDFill(ctx, [at(1.2, -1.3), ...lap, at(-0.2, -1.3)], SBL_C.coat, null);
    sblDFill(ctx, [at(1.2, -1.3), at(1.1, -0.62), at(0.5, -0.44), at(-0.2, -0.3), at(-0.2, -1.3)], SBL_C.coatDeep, null);
    sblDFill(ctx, [lap[0], lap[1], lap[2], at(0.5, -0.34), at(0.74, -0.24), at(1.1, -0.3)], SBL_C.coatHi, SBL_INK, 1.6);
    sblDLine(ctx, lap, SBL_INK, 4.4 * s); sblDLine(ctx, lap, SBL_C.copper, 2 * s);
  }
  ctx.restore();
  sblDFill(ctx, body, null, SBL_INK, 2.6);
  // o cinto
  const b0 = [at(0.14, -0.78), at(0.14, 0.76), at(0.02, 0.84), at(0.02, -0.8)];
  sblDFill(ctx, b0, SBL_C.copperDeep, SBL_INK, 2);
  sblDLine(ctx, [at(0.11, -0.68), at(0.11, 0.66)], SBL_C.copper, 2 * s);
  if (!back) sblDFill(ctx, [at(0.17, 0.3), at(0.17, 0.66), at(-0.01, 0.68), at(-0.01, 0.32)], SBL_C.copperHi, SBL_INK, 1.8);
  sblDBook(ctx, S, fr, ex);
}
// o caderno preso no cinto: capa petróleo, miolo de papel, o lápis e a fita magenta que marca a página
function sblDBook(ctx, S, fr, ex) {
  const s = S.R.s, k = ex.knot;
  if (!k) return;
  for (const R of ex.ribbon) if (R.ready) { sblDLine(ctx, R.pts, SBL_INK, 5 * s); sblDLine(ctx, R.pts, SBL_C.magenta, 2.8 * s); }
  ctx.save(); ctx.translate(k[0], k[1]); ctx.rotate(Math.atan2(fr.uy, fr.ux) + Math.PI / 2 + 0.12 * fr.f); ctx.scale(fr.f * s, s);
  sblDFill(ctx, [[-7.5, -3], [7.5, -3], [7.5, 17], [-7.5, 17]], SBL_C.copperDeep, SBL_INK, 2.2);
  sblDFill(ctx, [[5, -1.6], [7.5, -1.6], [7.5, 15.6], [5, 15.6]], SBL_C.paper, SBL_INK, 1);
  sblDLine(ctx, [[-5, 0], [-5, 14]], SBL_C.copper, 1.4); sblGlyphStar(ctx, -0.4, 7, 1.4, 3.8, 4, 0); ctx.fillStyle = SBL_C.copperHi; ctx.fill();
  sblDLine(ctx, [[9.6, -7], [9.6, 12]], SBL_INK, 3.8); sblDLine(ctx, [[9.6, -6], [9.6, 11]], SBL_C.copperHi, 2);
  ctx.restore();
}
// a gola alta só do lado de trás: sobe atrás da nuca, com o papel por dentro
function sblDCollar(ctx, S, fr, ex) {
  const s = S.R.s, tw = S.R.tw, T = fr.T, a = ex.collar.a;
  const at = (u, b) => [S.hip[0] + fr.ux * u * T + fr.nx * b * tw * fr.fa, S.hip[1] + fr.uy * u * T + fr.ny * b * tw * fr.fa];
  const top = at(1.52, -1.32 + a), c = [at(0.86, -0.92), at(1.18, -1.2 + a * 0.4), top, at(1.3, -0.42 + a * 0.5), at(1.04, 0.12)];
  sblDFill(ctx, c, SBL_C.coat, SBL_INK, 2.4);
  sblDFill(ctx, [sblVMix(c[1], c[3], 0.36), sblVMix(top, c[3], 0.12), c[3], sblVMix(c[4], c[3], 0.4), sblVMix(c[0], c[4], 0.6)], SBL_C.paperDeep, null);
  sblDLine(ctx, [top, c[3], c[4]], SBL_C.copper, 2 * s);
  sblDLine(ctx, [c[1], top], SBL_C.coatHi, 1.8 * s);
}

// ---------- a cabeça ----------
// referencial da cabeça: a para cima, b para a frente, em raios
const SBL_D_FACE = [[0.72, 0.62], [0.5, 0.94], [0.2, 0.98], [0.02, 1.02], [-0.16, 1.2], [-0.26, 1.02], [-0.4, 0.98], [-0.52, 1.02], [-0.64, 0.96], [-0.76, 0.98], [-0.98, 0.84], [-1.02, 0.6], [-0.86, 0.26], [-0.56, -0.1], [0.1, -0.3], [0.7, 0.0]];
// cabelo: tampo reto, franja em lâmina na diagonal, a mecha da frente em ponta no maxilar e a nuca em degrau
const SBL_D_HAIR = [[0.58, 1.16], [1.0, 1.02], [1.3, 0.5], [1.36, -0.3], [1.12, -0.96], [0.62, -1.3], [0.02, -1.36], [-0.3, -1.5], [-0.98, -1.62], [-0.72, -1.02], [-1.16, -0.86], [-0.86, -0.4], [-0.62, -0.28], [-1.3, 0.34], [-0.36, 0.3], [0.16, 0.26], [0.62, 0.34], [0.78, 0.7]];
const SBL_D_HAIR_BACK = [[0.6, 0.9], [1.16, 0.6], [1.3, 0], [1.16, -0.7], [0.6, -1.12], [-0.2, -1.2], [-1.0, -1.06], [-0.74, -0.4], [-1.04, 0.1], [-0.72, 0.6], [-0.9, 0.98], [0, 1.02]];
function sblDHead(ctx, S, view, ex) {
  const H = sblVHeadFrame(S), s = S.R.s, F = ex.F || {}, at = (a, b) => sblVAt(H, a, b), P = L => L.map(([a, b]) => at(a, b));
  if (sblVBack(S)) {
    sblDFill(ctx, P(SBL_D_HAIR_BACK), SBL_C.hair, SBL_INK, 2.4);
    sblDLine(ctx, P([[1.1, -0.3], [0.5, -0.5], [-0.3, -0.44]]), SBL_C.hairHi, 2 * s);
    sblDLine(ctx, P([[0.2, -1.12], [0.12, 0], [0.2, 0.96]]), SBL_C.copper, 3 * s);
    return;
  }
  const hurt = F.st === 'hitstun' || F.st === 'juggle' || F.st === 'down' || F.st === 'cineVictim', ko = !!F.koed;
  const torn = F.sblTornT > 0, act = F.st === 'attack', face = P(SBL_D_FACE);
  sblDFill(ctx, face, SBL_C.skin, null);
  ctx.save(); poly(ctx, face); ctx.closePath(); ctx.clip();
  // a sombra do maxilar e do pescoço, a maçã do rosto
  sblDFill(ctx, P([[-0.36, -0.3], [-0.5, 0.34], [-0.82, 0.62], [-1.2, 1.0], [-1.3, 0], [-0.6, -0.5]]), SBL_C.skinShade, null);
  sblDFill(ctx, P([[-0.1, 0.52], [-0.16, 0.86], [-0.3, 0.7]]), SBL_C.skinHi, null);
  ctx.restore();
  sblDFill(ctx, face, null, SBL_INK, 2.4);
  sblDMouth(ctx, at, s, hurt || ko ? 2 : torn ? 3 : act ? 1 : 0);
  sblDHair(ctx, H, s, ex);
  sblDMask(ctx, H, S, ex, { hurt, ko, torn });
  // a corrente do monóculo
  if (ex.chain.ready) { sblDLine(ctx, ex.chain.pts, SBL_INK, 3.2); ctx.setLineDash([2.2, 1.8]); sblDLine(ctx, ex.chain.pts, SBL_C.copperHi, 1.6); ctx.setLineDash([]); }
}
// a boca: 0 calma com o canto subindo, 1 cerrada no esforço, 2 aberta, 3 torta (a carta rasgou)
function sblDMouth(ctx, at, s, m) {
  if (m === 2) {
    sblDFill(ctx, [at(-0.4, 0.98), at(-0.46, 0.66), at(-0.7, 0.7), at(-0.72, 0.94)], '#4a1526', SBL_INK, 1.6);
    sblDLine(ctx, [at(-0.44, 0.92), at(-0.47, 0.7)], SBL_C.paper, 1.8);
    return;
  }
  const c = m === 1 ? [at(-0.5, 1.0), at(-0.52, 0.8), at(-0.56, 0.6)] : m === 3 ? [at(-0.5, 1.0), at(-0.54, 0.84), at(-0.66, 0.58)] : [at(-0.5, 1.0), at(-0.55, 0.82), at(-0.47, 0.56)];
  sblDFill(ctx, [at(-0.4, 1.0), at(-0.45, 0.78), c[2], at(-0.64, 0.8), at(-0.64, 0.97)], SBL_C.lip, null);
  sblDLine(ctx, c, SBL_INK, 1.6);
}
function sblDHair(ctx, H, s, ex) {
  const at = (a, b) => sblVAt(H, a, b), hair = SBL_D_HAIR.map(([a, b]) => at(a, b));
  sblDFill(ctx, hair, SBL_C.hair, SBL_INK, 2.4);
  // facetas: o cabelo é cortado em planos, e cada plano pega a luz de um jeito
  sblDFill(ctx, [at(1.24, 0.42), at(1.27, -0.26), at(0.72, -0.12), at(0.7, 0.36)], '#3a2a43', null);
  sblDFill(ctx, [at(1.02, -0.92), at(0.6, -1.2), at(-0.2, -1.32), at(-0.06, -0.8), at(0.66, -0.5)], '#2a1e31', null);
  sblDFill(ctx, [at(0.5, 0.2), at(0.5, -0.1), at(-0.5, -0.14), at(-1.14, 0.3), at(-0.4, 0.22)], '#2f2237', null);
  // os cortes: linhas de tinta que separam a franja, a mecha da frente e a nuca
  sblDLine(ctx, [at(0.66, 0.3), at(0.62, -0.16), at(-0.62, -0.28)], SBL_INK, 1.6);
  sblDLine(ctx, [at(0.7, -0.5), at(-0.1, -0.8), at(-0.72, -1.02)], SBL_INK, 1.4);
  sblDLine(ctx, [at(1.12, 0.44), at(1.18, -0.14), at(0.98, -0.66)], SBL_C.hairHi, 2.8 * s);
  sblDLine(ctx, [at(0.34, 0.12), at(-0.44, 0.06), at(-0.92, 0.24)], SBL_C.hairHi, 1.6 * s);
  sblDLine(ctx, [at(0.3, -1.12), at(-0.28, -1.26), at(-0.76, -1.42)], SBL_C.hairHi, 1.6 * s);
  // o grampo: um lápis atravessado na nuca
  const a = at(1.02, -1.62), b = at(0.4, -0.52);
  sblDLine(ctx, [a, b], SBL_INK, 5.2 * s); sblDLine(ctx, [a, b], SBL_C.copper, 3 * s); sblDLine(ctx, [a, sblVMix(a, b, 0.14)], SBL_C.magenta, 3 * s);
}
// a meia-máscara de latão e as três lentes. A grande aumenta o olho; as duas menores giram em volta dela
function sblDMask(ctx, H, S, ex, m) {
  const s = S.R.s, at = (a, b) => sblVAt(H, a, b), hr = H.hr;
  const mask = [at(0.66, 0.3), at(0.7, 0.78), at(0.52, 1.08), at(0.14, 1.14), at(-0.04, 0.96), at(-0.1, 0.5), at(0.02, 0.06), at(0.36, -0.06)];
  sblDFill(ctx, mask, SBL_C.copper, SBL_INK, 2.2);
  sblDFill(ctx, [mask[5], mask[6], mask[7], at(0.3, 0.16), at(0.06, 0.3)], SBL_C.copperDeep, null);
  sblDLine(ctx, [at(0.6, 0.4), at(0.62, 0.76), at(0.48, 1.0)], SBL_C.copperHi, 1.6 * s);
  // a tira que segura a máscara
  sblDLine(ctx, [at(0.3, 0.02), at(0.42, -1.26)], SBL_INK, 5.4 * s); sblDLine(ctx, [at(0.3, 0.02), at(0.42, -1.26)], SBL_C.copperDeep, 3 * s);
  const c = at(0.3, 0.7), grow = 1 + ex.lens * 0.5, a0 = Math.atan2(H.ny, H.nx) + ex.lensA * H.f;
  // as duas menores, em braços do tambor: uma acima da testa e outra na têmpora, por cima do cabelo
  for (const k of [1, 2]) {
    const a = a0 + (k === 1 ? -1.45 : -2.75) * H.f, d = hr * (k === 1 ? 0.8 : 0.74) * (1 + ex.lens * 0.35), p = [c[0] + Math.cos(a) * d, c[1] + Math.sin(a) * d];
    sblDLine(ctx, [c, p], SBL_INK, 5 * s); sblDLine(ctx, [c, p], SBL_C.copper, 2.6 * s);
    sblDLens(ctx, p, hr * (k === 1 ? 0.34 : 0.27) * grow, ex, s, false);
  }
  sblDLens(ctx, c, hr * 0.44 * (1 + ex.lens * 0.22), ex, s, true, m, H);
}
function sblDLens(ctx, p, r, ex, s, big, m, H) {
  circle(ctx, p[0], p[1], r); ctx.fillStyle = SBL_C.copperDeep; ctx.fill(); ctx.strokeStyle = SBL_INK; ctx.lineWidth = 2.2; ctx.stroke();
  circle(ctx, p[0], p[1], r * 0.86); ctx.strokeStyle = SBL_C.copperHi; ctx.lineWidth = Math.max(1, r * 0.13); ctx.stroke();
  const q = r * (big ? 0.76 : 0.7);
  ctx.save(); circle(ctx, p[0], p[1], q); ctx.fillStyle = big ? '#f7f1e2' : SBL_C.lens; ctx.fill(); ctx.clip();
  if (big) {
    // o olho aumentado: íris magenta que segue o rival, pupila que fecha com o foco, a pálpebra faz a expressão
    const wide = m.torn || m.hurt, ix = p[0] + ex.look[0] * q * 0.3, iy = p[1] + ex.look[1] * q * 0.3 + (m.ko ? q * 0.2 : 0);
    circle(ctx, ix, iy, q * 0.6); ctx.fillStyle = SBL_C.magentaDeep; ctx.fill(); circle(ctx, ix, iy, q * 0.5); ctx.fillStyle = SBL_C.magenta; ctx.fill();
    circle(ctx, ix, iy, q * (wide ? 0.16 : 0.32) * ex.focus); ctx.fillStyle = SBL_INK; ctx.fill();
    const blink = ex.t % 211 < 7 ? 1 : 0, lid = m.ko ? 0.62 : m.hurt ? 0.5 : blink ? 1 : m.torn ? 0.06 : ex.sealed ? 0.42 : 0.3;
    const top = p[1] - q + q * 2 * lid, tilt = (m.hurt ? 0.5 : -0.22) * q * H.f;
    sblDFill(ctx, [[p[0] - q * 1.2, p[1] - q * 1.3], [p[0] + q * 1.2, p[1] - q * 1.3], [p[0] + q * 1.2, top - tilt], [p[0] - q * 1.2, top + tilt]], SBL_C.skinShade, SBL_INK, 1.8);
  } else if (ex.glow > 0.05) { ctx.fillStyle = `rgba(240,127,176,${clamp(ex.glow, 0, 1) * 0.7})`; ctx.fillRect(p[0] - q, p[1] - q, q * 2, q * 2); }
  // o reflexo do vidro
  ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = Math.max(1, q * 0.17); ctx.beginPath(); ctx.arc(p[0], p[1], q * 0.7, Math.PI * 1.08, Math.PI * 1.42); ctx.stroke();
  ctx.restore();
  if (ex.glow > 0.05 && big) { ctx.save(); circle(ctx, p[0], p[1], r * 1.12); ctx.strokeStyle = `rgba(196,62,123,${clamp(ex.glow, 0, 1)})`; ctx.lineWidth = 2; ctx.stroke(); ctx.restore(); }
}

// ---------- as cartas do corpo ----------
function sblDCards(ctx, ex, s, pick) {
  const dir = Math.sign(ex.S.face) || 1, list = ex.cards.filter(C => C.ready && pick(C)).sort((a, b) => a.z - b.z);
  for (const C of list) sblCard(ctx, C.x, C.y, C.r, s * (1.02 + clamp(C.z, -1, 1) * 0.1), C.sym, C.fl, dir, { shade: C.z < 0 });
}
// a carta entre os dedos da frente: mostra a previsão que está valendo (em branco quando não há)
function sblDHeld(ctx, S, ex) {
  const nk = S.P[PX.nk];
  if (nk < 0.02 || S.P[PX.aux] > 0.4) return;
  const s = S.R.s, F = ex.F || {}, ang = Math.atan2(S.hF[1] - S.eF[1], S.hF[0] - S.eF[0]), f = Math.sign(S.face) || 1;
  const p = [S.hF[0] + Math.cos(ang) * 14 * s, S.hF[1] + Math.sin(ang) * 14 * s - 7 * s];
  sblCard(ctx, p[0], p[1], ang * 0.5 + 0.16 * f + (f < 0 ? Math.PI * 0.5 * Math.sign(ang) : 0), s * 1.06, F.sblP === undefined ? 0 : F.sblP, (1 - clamp(nk, 0, 1)) * Math.PI * 0.5, f);
}
function sblDHandMode(S, ex) {
  if (S.P[PX.aux] > 0.4) return 'pinch';
  if (S.P[PX.nk] > 0.1) return 'pinch';
  return ex.F && ex.F.st === 'attack' ? 'palm' : 'palm';
}

Object.assign(SBL_DEF.look, {
  attach: sblLookAttach,
  drawBack(ctx, S, view) {
    const ex = view.extra, vis = S.P[PX.vis];
    if (!ex || !ex.S || vis < 0.03) return;
    ctx.save(); ctx.globalAlpha *= vis;
    sblDHaloPass(ctx, S, ex, 9, 'rgba(234,223,198,0.32)'); sblDHaloPass(ctx, S, ex, 4.6, SBL_INK);
    sblDCards(ctx, ex, S.R.s, C => C.z < 0);
    sblDLining(ctx, ex, S.R.s);
    sblDFlap(ctx, ex.back, S.R.s, [0.12, 0.62]);
    ctx.restore();
  },
  drawBody(ctx, S, view) {
    const ex = view.extra, s = S.R.s;
    if (!ex || !ex.S) return;
    const fr = sblVFrame(S);
    ctx.save(); ctx.globalAlpha *= S.P[PX.vis];
    sblDCollar(ctx, S, fr, ex);
    sblDArm(ctx, S, S.eB, S.hB, true, 'palm');
    sblDCards(ctx, ex, s, C => C.z >= 0 && C.z < 1);
    sblDLeg(ctx, S, S.kB, S.fB, true);
    sblDLeg(ctx, S, S.kF, S.fF, false);
    sblDFlap(ctx, ex.front, s, [0.2, 0.3]);
    sblDTorso(ctx, S, fr, ex);
    const nb = sblVMix(S.neck, S.hip, 0.05), nt = sblVMix(S.neck, S.head, 0.55);
    sblDLine(ctx, [nb, nt], SBL_INK, 11 * s); sblDLine(ctx, [nb, nt], SBL_C.skinShade, 7.6 * s);
    sblDHead(ctx, S, view, ex);
    ctx.restore();
  },
  drawFront(ctx, S, view) {
    const ex = view.extra, s = S.R.s;
    if (!ex || !ex.S) return;
    ctx.save(); ctx.globalAlpha *= S.P[PX.vis];
    sblDHeld(ctx, S, ex);
    sblDCards(ctx, ex, s, C => C.z >= 1);
    sblDArm(ctx, S, S.eF, S.hF, false, sblDHandMode(S, ex));
    ctx.restore();
  },
});
