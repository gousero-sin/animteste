// Monge Exorcista (porte 4.5): desenho do corpo, do shakujō, das peças e do HUD.
// O noviço comprido e fino da Ordem do Templo Nevado. TÚNICA roxo-ameixa cruzada no peito (gola de baixo creme), a KESA
// de ouro atravessada do ombro ao quadril, a FAIXA de cintura ouro com a fieira de talismãs e as duas pontas soltas,
// mangas largas presas por faixas brancas no antebraço, perneiras enfaixadas e SANDÁLIAS DE PALHA, o MALA no pulso de trás
// e o VAJRA de bronze atrás do quadril. A cabeça some inteira dentro do TENGAI, colmeia de palha clara de trama escura
// com a janela gradeada no escuro (o rosto nunca aparece). Nas costas, a aba curta com o selo 封 em vermelhão.
// O SHAKUJŌ: haste de madeira escura, ponteira de ferro, colar de bronze com duas tiras de papel e o aro de ferro em ponta
// de chama com as seis argolas. No Corpo de Luz a túnica clareia com contorno de ouro, o tengai vira lanterna (a luz sai
// pelas frestas da trama) e a haste fica nua: as argolas giram num halo atrás do cesto.
// HUD: seis aros em meia-lua (como a cabeça do shakujō), dois papéis de pé ao lado e, com a alma fora, uma veste pequena
// com o arco do tempo e os pontos de toque.
'use strict';

const xrcL = () => XRC_DEF.look.xrc;
function xrcFill(ctx, pts, fill, edge, w = 1.6) {
  poly(ctx, pts); ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = w; ctx.stroke(); }
}
function xrcSide(a, b, w) { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; return [-dy / L * w, dx / L * w]; }
// tubo com contorno de tinta (mangas, pernas, antebraços, a haste)
function xrcTube(ctx, pts, w, fill, ink = XRC_INK, edge = 3) {
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = ink; ctx.lineWidth = w + edge; poly(ctx, pts); ctx.stroke();
  ctx.strokeStyle = fill; ctx.lineWidth = w; poly(ctx, pts); ctx.stroke();
}
function xrcQuad(a, b, w0, w1) {
  const n0 = xrcSide(a, b, w0), n1 = xrcSide(a, b, w1);
  return [[a[0] + n0[0], a[1] + n0[1]], [b[0] + n1[0], b[1] + n1[1]], [b[0] - n1[0], b[1] - n1[1]], [a[0] - n0[0], a[1] - n0[1]]];
}
// a tinta do contorno: no Corpo de Luz vira fio de ouro
const xrcInkOf = ex => (ex && ex.lightK > 0.5 ? '#8a6a1c' : XRC_INK);
const xrcRobeOf = (ex, base, hi) => (ex && ex.lightK > 0.02 ? mixHex(base, hi, clamp(ex.lightK, 0, 1) * 0.55) : base);
const xrcCloth = (view, kind) => (view.cloths || []).find(c => c.cfg.xrc === kind);
function xrcDrawCloth(ctx, view, cl, fill, edge, folds, hem) {
  if (!cl || !cl.ready) return null;
  const sx = view.shakeX || 0, out = catmullPts(cl.outline(sx), 2);
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  xrcFill(ctx, out, fill, edge, 1.8);
  ctx.strokeStyle = folds; ctx.lineWidth = 1.5;
  for (let c = 1; c < cl.cols - 1; c++) { poly(ctx, catmullPts(cl.column(c, sx), 2).slice(1)); ctx.stroke(); }
  if (hem) {
    const bar = [];
    for (let c = 0; c < cl.cols; c++) bar.push([cl.x[cl.idx(c, cl.rows - 1)] + sx, cl.y[cl.idx(c, cl.rows - 1)] - 2]);
    ctx.strokeStyle = hem; ctx.lineWidth = 1.6; poly(ctx, catmullPts(bar, 2)); ctx.stroke();
  }
  return out;
}

// ---------- o selo 封 (traço de pincel simplificado: o radical de terra duplo à esquerda e a mão à direita) ----------
function xrcGlyph(ctx, x, y, r, ang, color, w) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(r / 10, r / 10);
  ctx.strokeStyle = color; ctx.lineWidth = w * 10 / r; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const L = segs => { ctx.beginPath(); for (const s of segs) { ctx.moveTo(s[0], s[1]); ctx.lineTo(s[2], s[3]); } ctx.stroke(); };
  L([[-8, -6, -1, -6], [-4.5, -9, -4.5, -2], [-8.5, -1.5, -0.5, -1.5], [-8, 3, -1, 3], [-4.5, 0, -4.5, 7], [-9, 8, 0, 7.5]]);
  L([[1, -4, 9, -4], [6, -9, 6, 8], [6, 8, 4, 6.5], [2, 1, 3.2, 3]]);
  ctx.restore();
}

// ---------- perna: perneira escura, as faixas brancas da canela e a sandália de palha ----------
function xrcDrawLeg(ctx, S, knee, foot, s, back, L, ex, bare) {
  const hip = S.hip, f = Math.sign(S.face) || 1, ink = xrcInkOf(ex);
  const ank = xrcMix(knee, foot, 0.8);
  xrcTube(ctx, [hip, knee], 11.5 * s, back ? L.robeDark : xrcRobeOf(ex, L.robe, L.robeHi), ink);
  xrcTube(ctx, [knee, ank], 8.4 * s, back ? L.bandageDark : L.bandage, ink, 2.6);
  // as voltas da faixa na canela (diagonais)
  ctx.strokeStyle = back ? 'rgba(80,72,60,0.8)' : 'rgba(120,110,92,0.9)'; ctx.lineWidth = 1;
  for (let k = 1; k <= 4; k++) {
    const p = xrcMix(knee, ank, k / 5), n = xrcSide(knee, ank, 4.2 * s), d = xrcMix(knee, ank, k / 5 + 0.08);
    poly(ctx, [[p[0] + n[0], p[1] + n[1]], [d[0] - n[0], d[1] - n[1]]]); ctx.stroke();
  }
  // o pé enfaixado na sandália: a sola de palha, os cordões cruzados no peito do pé
  const up = foot[1] < -4 ? Math.atan2(foot[1] - knee[1], foot[0] - knee[0]) - f * Math.PI / 2 : 0;
  ctx.save();
  ctx.translate(foot[0], Math.min(foot[1], -1)); ctx.rotate(up); ctx.scale(f * s, s);
  xrcFill(ctx, [[-7, -11], [-8, -3], [-4, 0], [13, 0], [15, -3], [11, -8], [3, -11]], back ? L.bandageDark : L.bandage, ink, 1.5);
  if (!bare) {
    xrcFill(ctx, [[-9, -1], [-9, 2.6], [16, 2.6], [17, -1]], back ? '#8a6a3c' : L.straw, ink, 1.3);
    ctx.strokeStyle = back ? '#5a4220' : L.weave; ctx.lineWidth = 0.8;
    for (let x = -6; x <= 14; x += 4) { poly(ctx, [[x, -0.6], [x + 1.5, 2.2]]); ctx.stroke(); }
    ctx.strokeStyle = back ? '#7a3a1a' : L.vermilion; ctx.lineWidth = 1.4;
    poly(ctx, [[-2, -1], [6, -9], [12, -1]]); ctx.stroke(); poly(ctx, [[2, -1], [-4, -9]]); ctx.stroke();
  }
  ctx.restore();
}
// as abas da túnica sobre a coxa (a da frente vai por cima da perna da frente)
function xrcDrawSkirt(ctx, S, knee, s, back, L, ex) {
  const hem = xrcMix(S.hip, knee, 1.08), q = xrcQuad(xrcMix(S.hip, knee, -0.1), hem, 12 * s, 15 * s);
  xrcFill(ctx, q, back ? L.robeDark : xrcRobeOf(ex, L.robe, L.robeHi), xrcInkOf(ex), 1.7);
  ctx.strokeStyle = back ? 'rgba(70,48,95,0.7)' : L.robeHi; ctx.lineWidth = 1.4;
  poly(ctx, [xrcMix(q[1], q[2], 0.08), xrcMix(q[1], q[2], 0.92)]); ctx.stroke();
}

// ---------- braço: manga larga, a faixa que a prende, antebraço enfaixado e a mão ----------
function xrcDrawArm(ctx, sh, el, hand, s, back, L, ex, o) {
  const ink = xrcInkOf(ex), band = xrcMix(el, hand, 0.25);
  xrcTube(ctx, [band, hand], 7.2 * s, back ? L.bandageDark : L.bandage, ink, 2.6);
  // a manga: larga no ombro, presa na faixa logo depois do cotovelo
  const q = xrcQuad(sh, el, 9.5 * s, 11 * s), q2 = xrcQuad(el, band, 11 * s, 6.5 * s);
  const robe = back ? L.robeDark : xrcRobeOf(ex, L.robe, L.robeHi);
  xrcFill(ctx, [q[0], q[1], q2[1], q2[2], q[2], q[3]], robe, ink, 1.7);
  ctx.strokeStyle = back ? 'rgba(70,48,95,0.8)' : L.robeHi; ctx.lineWidth = 1.2;
  poly(ctx, [xrcMix(q[0], q[1], 0.2), xrcMix(q[0], q[1], 0.9)]); ctx.stroke();
  // a faixa branca (tasuki) e o nó
  const n = xrcSide(el, hand, 7 * s);
  ctx.lineCap = 'round';
  ctx.strokeStyle = ink; ctx.lineWidth = 5.4 * s; poly(ctx, [[band[0] + n[0], band[1] + n[1]], [band[0] - n[0], band[1] - n[1]]]); ctx.stroke();
  ctx.strokeStyle = back ? L.bandageDark : '#f6f1e2'; ctx.lineWidth = 3.4 * s; ctx.stroke();
  // a mão: punho fechado quando segura o bastão, dois dedos esticados quando o golpe é de dedos
  const dx = hand[0] - el[0], dy = hand[1] - el[1], d = Math.hypot(dx, dy) || 1, ang = Math.atan2(dy, dx);
  ctx.save(); ctx.translate(hand[0] + dx / d * 2 * s, hand[1] + dy / d * 2 * s); ctx.rotate(ang);
  ctx.fillStyle = back ? '#a5825f' : L.skin; ctx.strokeStyle = '#3a2416'; ctx.lineWidth = 1.3;
  ctx.beginPath(); ctx.ellipse(0, 0, (o.grip ? 5.2 : 6.2) * s, (o.grip ? 5 : 4.2) * s, 0, 0, TAU); ctx.fill(); ctx.stroke();
  if (o.fingers) { ctx.lineWidth = 2.4 * s; ctx.strokeStyle = '#3a2416'; poly(ctx, [[4 * s, -1 * s], [12 * s, -2 * s]]); ctx.stroke(); poly(ctx, [[4 * s, 1.6 * s], [12 * s, 1.4 * s]]); ctx.stroke(); ctx.lineWidth = 1.2 * s; ctx.strokeStyle = L.skin; poly(ctx, [[4 * s, -1 * s], [11.4 * s, -2 * s]]); ctx.stroke(); poly(ctx, [[4 * s, 1.6 * s], [11.4 * s, 1.4 * s]]); ctx.stroke(); }
  if (o.grip) { ctx.lineWidth = 0.9; poly(ctx, [[-1 * s, -4 * s], [-1 * s, 4 * s]]); ctx.stroke(); poly(ctx, [[2 * s, -3.6 * s], [2 * s, 3.6 * s]]); ctx.stroke(); }
  ctx.restore();
}
// o que a mão de trás leva: um papel entre dois dedos (aux 1) ou o vajra (aux 2)
function xrcDrawHandItem(ctx, S, s, L) {
  const aux = Math.round(S.P[PX.aux]), h = S.hB, ang = Math.atan2(h[1] - S.eB[1], h[0] - S.eB[0]);
  if (aux === 1) {
    ctx.save(); ctx.translate(h[0], h[1]); ctx.rotate(ang - 0.3);
    xrcFill(ctx, [[6 * s, -4 * s], [26 * s, -6 * s], [27 * s, 4 * s], [7 * s, 6 * s]], XRC_PAPER, XRC_INK, 1.2);
    ctx.strokeStyle = XRC_VERMILION; ctx.lineWidth = 1.6 * s; poly(ctx, [[10 * s, 0], [24 * s, -1 * s]]); ctx.stroke();
    ctx.restore();
  } else if (aux === 2) xrcDrawVajra(ctx, h[0], h[1], ang + Math.PI / 2, s, L, 1);
}
function xrcDrawVajra(ctx, x, y, ang, s, L, glow) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
  if (glow) { ctx.fillStyle = `rgba(${XRC_LIGHT_RGB},0.25)`; circle(ctx, 0, 0, 16 * s); ctx.fill(); }
  ctx.lineCap = 'round';
  for (const sd of [-1, 1]) {
    // as pontas: três dentes fechados em gota
    xrcFill(ctx, [[0, sd * 4 * s], [-4.6 * s, sd * 8 * s], [-3 * s, sd * 12 * s], [0, sd * 13.5 * s], [3 * s, sd * 12 * s], [4.6 * s, sd * 8 * s]], L.bronze, XRC_INK, 1.2);
    ctx.strokeStyle = L.goldDark; ctx.lineWidth = 0.9; poly(ctx, [[0, sd * 5 * s], [0, sd * 12.5 * s]]); ctx.stroke();
  }
  ctx.fillStyle = L.bronzeHi; ctx.strokeStyle = XRC_INK; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.ellipse(0, 0, 3.6 * s, 4.4 * s, 0, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.restore();
}

// ---------- tronco: túnica cruzada, a kesa de ouro, a faixa de cintura e a fieira de talismãs ----------
function xrcDrawTorso(ctx, S, fr, L, ex) {
  const s = S.R.s, T = fr.T, tw = S.R.tw, at = (a, b) => xrcRigAt(S, fr, a, b * tw), ink = xrcInkOf(ex);
  const robe = xrcRobeOf(ex, L.robe, L.robeHi);
  // o corpo da túnica: largo nos ombros (o noviço é fino, mas a túnica do mestre sobra)
  const body = [at(T * 1.02, -0.5), at(T * 0.9, -1.05), at(T * 0.5, -0.92), at(T * 0.12, -0.9), at(-8 * s, -1.0), at(-8 * s, 0.86), at(T * 0.2, 0.78), at(T * 0.6, 0.8), at(T * 0.9, 0.8), at(T * 1.02, 0.36)];
  xrcFill(ctx, body, robe, null);
  // as costas na sombra (o lado de trás do tronco, voltado para a câmera)
  xrcFill(ctx, [at(T * 1.0, -0.5), at(T * 0.9, -1.05), at(T * 0.5, -0.92), at(T * 0.12, -0.9), at(-8 * s, -1.0), at(-8 * s, -0.4), at(T * 0.9, -0.3)], L.robeDark, null);
  xrcFill(ctx, body, null, ink, 1.9);
  // dobras da túnica (fio de luz nas costas)
  ctx.strokeStyle = L.robeHi; ctx.lineWidth = 1.2; ctx.lineCap = 'round';
  poly(ctx, [at(T * 0.86, -0.82), at(T * 0.3, -0.72), at(-4 * s, -0.8)]); ctx.stroke();
  // a gola cruzada: a de baixo creme e a de cima roxa, descendo do pescoço ao quadril do lado da frente
  xrcFill(ctx, [at(T * 1.02, -0.18), at(T * 1.04, 0.3), at(T * 0.5, 0.78), at(T * 0.42, 0.56)], L.paper, ink, 1.3);
  xrcFill(ctx, [at(T * 1.02, 0.36), at(T * 0.98, -0.1), at(T * 0.62, 0.38), at(T * 0.36, 0.8), at(T * 0.44, 0.84)], robe, ink, 1.4);
  ctx.strokeStyle = L.robeHi; ctx.lineWidth = 1.1; poly(ctx, [at(T * 0.96, -0.04), at(T * 0.6, 0.42)]); ctx.stroke();
  // a kesa: faixa de ouro do ombro de trás ao quadril da frente, com as costuras em retalho
  const kesa = [at(T * 1.0, -0.86), at(T * 0.94, -0.5), at(T * 0.3, 0.88), at(T * 0.14, 0.82), at(T * 0.22, 0.36)];
  xrcFill(ctx, kesa, L.gold, ink, 1.5);
  ctx.strokeStyle = L.goldDark; ctx.lineWidth = 1;
  for (const u of [0.3, 0.55, 0.8]) { const a = xrcMix(kesa[0], kesa[4], u), b = xrcMix(kesa[1], kesa[2], u); poly(ctx, [a, b]); ctx.stroke(); }
  // a faixa de cintura (ouro) com o nó à frente
  const sash = [at(T * 0.22, -1.02), at(T * 0.22, 0.9), at(T * 0.04, 0.92), at(T * 0.04, -1.04)];
  xrcFill(ctx, sash, L.gold, ink, 1.6);
  ctx.strokeStyle = L.goldHi; ctx.lineWidth = 1.2; poly(ctx, [at(T * 0.18, -0.9), at(T * 0.18, 0.8)]); ctx.stroke();
  const knot = at(T * 0.13, 0.82);
  ctx.fillStyle = L.gold; ctx.strokeStyle = ink; ctx.lineWidth = 1.3; circle(ctx, knot[0], knot[1], 4.2 * s); ctx.fill(); ctx.stroke();
}
// a fieira: os cinco papéis entre os nós (o que saiu volta em 40 quadros)
function xrcDrawFieira(ctx, ex, s, L) {
  const R = ex.fieira;
  if (!R.ready) return;
  const P = R.pts;
  ctx.strokeStyle = XRC_INK; ctx.lineWidth = 2.6 * s; poly(ctx, P); ctx.stroke();
  ctx.strokeStyle = L.goldDark; ctx.lineWidth = 1.3 * s; poly(ctx, P); ctx.stroke();
  for (let i = 0; i < XRC_PAPER_N; i++) {
    const out = ex.paperOut[i] / XRC_PAPER_BACK;
    if (out > 0.75) continue;
    const a = P[i + 1], b = P[Math.min(i + 2, P.length - 1)], k = 1 - clamp(out / 0.75, 0, 1);
    const h = 21 * s * k, sw = Math.sin(ex.t * 0.07 + i) * 2 * s;
    const quad = [a, xrcMix(a, b, 0.86), [b[0] + sw * 0.3, b[1] + h * 0.98], [a[0] + sw, a[1] + h]];
    xrcFill(ctx, quad, i % 2 ? XRC_PAPER : L.paperDark, XRC_INK, 1.1);
    ctx.strokeStyle = XRC_VERMILION; ctx.lineWidth = 1.3 * s;
    poly(ctx, [xrcMix(quad[0], quad[3], 0.2), xrcMix(quad[0], quad[3], 0.85)].map(p => [p[0] + (quad[1][0] - quad[0][0]) * 0.45, p[1] + (quad[1][1] - quad[0][1]) * 0.45])); ctx.stroke();
  }
}
// o mala: duas voltas no antebraço e a volta solta com a borla
function xrcDrawMala(ctx, S, ex, s, L, back) {
  const el = S.eB, hd = S.hB, R = ex.mala;
  for (const u of [0.78, 0.88]) {
    const c = xrcMix(el, hd, u), ang = Math.atan2(hd[1] - el[1], hd[0] - el[0]);
    ctx.save(); ctx.translate(c[0], c[1]); ctx.rotate(ang);
    ctx.strokeStyle = XRC_INK; ctx.lineWidth = 3.6 * s; ctx.beginPath(); ctx.ellipse(0, 0, 2.4 * s, 6.4 * s, 0, 0, TAU); ctx.stroke();
    ctx.strokeStyle = back ? '#4a1c14' : L.bead; ctx.lineWidth = 2.2 * s; ctx.stroke();
    ctx.restore();
  }
  if (!R.ready || (ex.F && ex.F.st === 'attack' && ex.F.mv === 'SF' && ex.F.mf >= 10 && ex.F.mf <= 28)) return;
  ctx.fillStyle = back ? '#4a1c14' : L.bead; ctx.strokeStyle = XRC_INK; ctx.lineWidth = 0.9;
  for (let i = 1; i < R.n - 1; i++) { const p = R.pts[i]; circle(ctx, p[0], p[1], 2.5 * s); ctx.fill(); ctx.stroke(); }
  const t = R.pts[Math.floor(R.n / 2)];
  xrcFill(ctx, [[t[0] - 2 * s, t[1]], [t[0] + 2 * s, t[1]], [t[0] + 3.6 * s, t[1] + 10 * s], [t[0] - 3.6 * s, t[1] + 10 * s]], L.tassel, XRC_INK, 1);
}
// o vajra atrás do quadril (quando não está na mão)
function xrcDrawHipVajra(ctx, S, ex, s, L) {
  if (xrcVajraInHand(S) || !ex.vajra.ready) return;
  const P = ex.vajra.pts, a = P[P.length - 2], b = P[P.length - 1];
  ctx.strokeStyle = XRC_INK; ctx.lineWidth = 2.4 * s; poly(ctx, P); ctx.stroke();
  ctx.strokeStyle = L.bead; ctx.lineWidth = 1.2 * s; poly(ctx, P); ctx.stroke();
  xrcDrawVajra(ctx, b[0], b[1] + 8 * s, Math.atan2(b[1] - a[1], b[0] - a[0]) - Math.PI / 2, s, L, 0);
}

// ---------- o tengai: colmeia de palha clara, trama escura, a janela gradeada no escuro ----------
function xrcDrawHat(ctx, S, ex, L) {
  const s = S.R.s, R = XRC_HAT_R * s;
  if (!ex || !ex.hatC) return;
  const c = ex.hatC, F = ex.hatF, at = (a, b) => [c[0] + F.ux * a * R + F.nx * b * R, c[1] + F.uy * a * R + F.ny * b * R];
  const ink = xrcInkOf(ex), lit = clamp(ex.lightK, 0, 1);
  // a forma: cúpula alta, ombros largos e a boca um pouco aberta, que desce até os ombros dele
  const shape = [at(1.02, 0.0), at(0.95, 0.42), at(0.72, 0.8), at(0.3, 0.98), at(-0.2, 1.0), at(-0.62, 0.96), at(-0.76, 0.84), at(-0.78, -0.84), at(-0.6, -0.96), at(-0.2, -1.0), at(0.3, -0.98), at(0.72, -0.8), at(0.95, -0.42)];
  const pts = catmullPts(shape.concat([shape[0]]), 3);
  xrcFill(ctx, pts, L.straw, null);
  // sombra do lado de trás e da boca
  xrcFill(ctx, [at(0.3, -0.98), at(0.72, -0.8), at(0.95, -0.42), at(0.6, -0.5), at(0.0, -0.66), at(-0.6, -0.7), at(-0.78, -0.84), at(-0.6, -0.96), at(-0.2, -1.0)], '#8f6e3a', null);
  // a trama: anéis horizontais e as varetas
  ctx.save(); poly(ctx, pts); ctx.closePath(); ctx.clip();
  ctx.lineCap = 'round';
  for (let k = 0; k < 7; k++) {
    const a = 0.9 - k * 0.27;
    ctx.strokeStyle = lit > 0.05 ? `rgba(${XRC_LIGHT_RGB},${0.35 + lit * 0.65})` : L.weave; ctx.lineWidth = (lit > 0.05 ? 1.6 + lit * 1.6 : 1.3) * s;
    poly(ctx, catmullPts([at(a, -1.1), at(a + 0.06, -0.5), at(a + 0.08, 0), at(a + 0.06, 0.5), at(a, 1.1)], 2)); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(74,50,22,0.55)'; ctx.lineWidth = 0.9 * s;
  for (let k = -4; k <= 4; k++) { poly(ctx, [at(1.1, k * 0.12), at(-0.8, k * 0.24)]); ctx.stroke(); }
  ctx.strokeStyle = L.strawHi; ctx.lineWidth = 1.4 * s; poly(ctx, catmullPts([at(0.86, 0.3), at(0.5, 0.7), at(0.0, 0.86)], 2)); ctx.stroke();
  ctx.restore();
  // a janela gradeada (o rosto nunca aparece): escuro, com o gradil de palha; na luz, a luz sai por ela
  const win = [at(0.28, 0.5), at(0.3, 0.98), at(-0.18, 1.0), at(-0.2, 0.56)];
  xrcFill(ctx, win, lit > 0.05 ? mixHex('#1a1026', '#fff0b8', lit) : '#160e1c', ink, 1.1);
  ctx.strokeStyle = L.straw; ctx.lineWidth = 1.2 * s;
  for (const u of [0.25, 0.5, 0.75]) { poly(ctx, [xrcMix(win[0], win[3], u), xrcMix(win[1], win[2], u)]); ctx.stroke(); }
  poly(ctx, [xrcMix(win[0], win[1], 0.5), xrcMix(win[3], win[2], 0.5)]); ctx.stroke();
  xrcFill(ctx, pts, null, ink, 2.1);
  // a borda de baixo (aro de bambu)
  ctx.strokeStyle = ink; ctx.lineWidth = 4 * s; poly(ctx, [at(-0.74, -0.86), at(-0.78, 0.0), at(-0.74, 0.86)]); ctx.stroke();
  ctx.strokeStyle = L.strawHi; ctx.lineWidth = 2 * s; ctx.stroke();
  if (lit > 0.05) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(c[0], c[1], 2, c[0], c[1], R * 1.45);
    g.addColorStop(0, `rgba(${XRC_LIGHT_RGB},${0.2 * lit})`); g.addColorStop(1, `rgba(${XRC_LIGHT_RGB},0)`);
    ctx.fillStyle = g; circle(ctx, c[0], c[1], R * 1.45); ctx.fill(); ctx.restore();
  }
  // os cordões de queixo
  ctx.strokeStyle = '#3a2416'; ctx.lineWidth = 1.3 * s;
  for (const cd of ex.cords) if (cd.ready) { poly(ctx, catmullPts(cd.pts.map(p => [p[0], p[1]]), 2)); ctx.stroke(); }
}
// sem o tengai (combo do Cesto, de costas): só a nuca raspada
function xrcDrawBareHead(ctx, S, L) {
  const s = S.R.s, hr = S.R.hr, c = S.head;
  ctx.fillStyle = L.skin; ctx.strokeStyle = '#3a2416'; ctx.lineWidth = 2; circle(ctx, c[0], c[1], hr); ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(58,36,22,0.35)'; ctx.beginPath(); ctx.arc(c[0], c[1], hr * 0.92, Math.PI * 1.05, Math.PI * 1.95); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 1.4 * s; ctx.beginPath(); ctx.arc(c[0], c[1], hr * 0.7, Math.PI * 1.25, Math.PI * 1.5); ctx.stroke();
}

// ---------- o shakujō ----------
function xrcDrawRing(ctx, x, y, r, lit, s, spin = 0) {
  const k = clamp(lit, 0, 1);
  if (k > 0.05) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(${XRC_LIGHT_RGB},${0.22 * k})`; circle(ctx, x, y, r * 2.2); ctx.fill(); ctx.restore(); }
  ctx.strokeStyle = XRC_INK; ctx.lineWidth = 4.6 * s; ctx.beginPath(); ctx.ellipse(x, y, r, r * (1 - Math.abs(Math.sin(spin)) * 0.6), 0, 0, TAU); ctx.stroke();
  ctx.strokeStyle = k > 0.5 ? XRC_GOLD : XRC_IRON; ctx.lineWidth = 2.6 * s; ctx.stroke();
  // apagada: o fio de luz no ferro; acesa: o brilho
  ctx.strokeStyle = k > 0.5 ? XRC_GOLD_HI : XRC_IRON_HI; ctx.lineWidth = 1 * s;
  ctx.beginPath(); ctx.ellipse(x, y, r, r * (1 - Math.abs(Math.sin(spin)) * 0.6), 0, Math.PI * 1.1, Math.PI * 1.6); ctx.stroke();
}
function xrcDrawShakujo(ctx, S, view) {
  const ex = view.extra, L = xrcL();
  if (!S.tip || S.P[PX.vis] < 0.3) return;
  if (ex && ex.behind) return;
  xrcShakujoShape(ctx, S, ex, L);
}
function xrcShakujoShape(ctx, S, ex, L) {
  const H = xrcStaffHead(S), s = S.R.s, ink = XRC_INK;
  if (!H) return;
  const butt = S.butt, ferr = [butt[0] + H.ux * 16 * s, butt[1] + H.uy * 16 * s];
  // a haste de madeira escura com o fio de luz, a ponteira de ferro e o colar de bronze
  xrcTube(ctx, [butt, H.collar], 5.2 * s, L.wood, ink, 2.8);
  ctx.strokeStyle = L.woodHi; ctx.lineWidth = 1.2 * s; poly(ctx, [xrcMix(ferr, H.collar, 0.05), xrcMix(ferr, H.collar, 0.95)].map(p => [p[0] + H.nx * 1.3 * s, p[1] + H.ny * 1.3 * s])); ctx.stroke();
  xrcTube(ctx, [butt, ferr], 6 * s, L.iron, ink, 2.4);
  ctx.strokeStyle = L.ironHi; ctx.lineWidth = 1 * s; poly(ctx, [xrcMix(butt, ferr, 0.15), xrcMix(butt, ferr, 0.85)]); ctx.stroke();
  // as tiras de papel do colar
  if (ex) for (const st of ex.strips) if (st.ready) { const pts = catmullPts(st.pts.map(p => [p[0], p[1]]), 2); ctx.fillStyle = XRC_INK; taper(ctx, pts, 6.4 * s, 4.4 * s); ctx.fill(); ctx.fillStyle = XRC_PAPER; taper(ctx, pts, 4.4 * s, 2.8 * s); ctx.fill(); }
  xrcTube(ctx, [H.collar, [H.collar[0] + H.ux * 8 * s, H.collar[1] + H.uy * 8 * s]], 8 * s, L.bronze, ink, 2.4);
  // o aro de ferro em ponta de chama; aceso, o fio de ouro
  const at = (a, b) => [H.c[0] + H.ux * a * s + H.nx * b * s, H.c[1] + H.uy * a * s + H.ny * b * s];
  const loop = catmullPts([at(-22, 0), at(-16, 12), at(-2, 15), at(12, 12), at(22, 4), at(30, 0), at(22, -4), at(12, -12), at(-2, -15), at(-16, -12), at(-22, 0)], 3);
  ctx.strokeStyle = ink; ctx.lineWidth = 6.2 * s; ctx.lineJoin = 'round'; poly(ctx, loop); ctx.stroke();
  ctx.strokeStyle = L.iron; ctx.lineWidth = 3.6 * s; poly(ctx, loop); ctx.stroke();
  const lit = ex ? clamp(ex.lit / XRC_RING_N, 0, 1) : 0.5;
  ctx.strokeStyle = lit > 0.01 ? L.gold : L.ironHi; ctx.lineWidth = (0.8 + lit * 1.2) * s; poly(ctx, loop); ctx.stroke();
  // o eixo do aro e a pérola no alto
  xrcTube(ctx, [at(-12, 0), at(24, 0)], 2.6 * s, L.iron, ink, 2);
  ctx.fillStyle = L.bronzeHi; ctx.strokeStyle = ink; ctx.lineWidth = 1.2; circle(ctx, at(33, 0)[0], at(33, 0)[1], 3.6 * s); ctx.fill(); ctx.stroke();
  // as argolas que estão no bastão (as do halo e do chão são desenhadas atrás do corpo)
  // (nas Seis Voltas elas estão rolando no chão: o efeito do combo as desenha)
  const rolling = ex && ex.F && ex.F.st === 'attack' && ex.F.mv === 'KCB' && ex.F.mf >= 8 && ex.F.mf < 30;
  if (ex && ex.haloK < 0.5 && !(ex.darkT > 0) && !rolling) for (const r of ex.rings) xrcDrawRing(ctx, r.x, r.y, XRC_RING_R * s, r.lit, s, 0);
}
// o bastão vai atrás do corpo quando a haste está do lado das costas (corrida, freada, a luz nas costas)
function xrcStaffBehind(S) {
  if (!S.tip || !S.butt) return false;
  const f = Math.sign(S.face) || 1, mx = (S.tip[0] + S.butt[0]) / 2;
  return (mx - S.hip[0]) * f < -20;
}
// argolas fora do bastão: no halo (de pé, atrás do cesto) e no chão (Bastão Nu)
function xrcDrawLooseRings(ctx, ex, s) {
  if (!ex) return;
  const halo = ex.haloK >= 0.5, ground = ex.darkT > 0;
  if (!halo && !ground) return;
  if (halo) {
    const c = ex.halo.items.reduce((a, q) => [a[0] + q.x / XRC_RING_N, a[1] + q.y / XRC_RING_N], [0, 0]);
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(c[0], c[1], 4, c[0], c[1], 60 * s);
    g.addColorStop(0, `rgba(${XRC_LIGHT_RGB},${0.4 * ex.haloK})`); g.addColorStop(1, `rgba(${XRC_LIGHT_RGB},0)`);
    ctx.fillStyle = g; circle(ctx, c[0], c[1], 60 * s); ctx.fill(); ctx.restore();
  }
  const next = Math.max(0, ex.lit - 1), blink = ex.luz && (ex.t >> 3) % 2;
  ex.rings.forEach((r, i) => xrcDrawRing(ctx, r.x, r.y, XRC_RING_R * s, halo && i === next && blink ? r.lit * 0.4 : r.lit, s, r.spin || 0));
}

Object.assign(XRC_DEF.look, {
  attach: xrcAttach,
  drawSpear: xrcDrawShakujo,
  hudLabel(M, F, O) {
    if (F.xrcRings === undefined) return null;
    if (F.xrcDarkT > 0) return { text: 'BASTÃO NU', color: '#b9b2c8' };
    if (F.xrcLuz && F.xrcHold === 'halo') return { text: 'ALMA NO HALO', color: '#fff0b8' };
    if (F.xrcLuz) return { text: 'CORPO DE LUZ', color: '#ffe08a' };
    if (F.xrcHold === 'papel') return { text: 'ALMA NO PAPEL', color: '#efe4c4' };
    if (F.xrcHold === 'solta') return { text: 'ALMA SOLTA', color: '#d8d0ec' };
    if (O && O.sealT > 0) return { text: 'SELADO', color: '#ff8a7a' };
    return { text: 'ARGOLAS ' + F.xrcRings, color: '#e3b341' };
  },
  hudDraw(ctx, M, F, B) { if (F.xrcRings !== undefined) xrcHud(ctx, M, F, B); },
  // atrás do corpo: o halo e as argolas fora do bastão, a aba do selo, a saia de trás, as pontas da faixa, a manga de trás
  drawBack(ctx, S, view) {
    const ex = view.extra, L = xrcL(), s = S.R.s, vis = S.P[PX.vis];
    if (vis < 0.3 || !ex) return;
    ctx.save(); ctx.globalAlpha = vis;
    xrcDrawLooseRings(ctx, ex, s);
    const robe = xrcRobeOf(ex, L.robe, L.robeHi), ink = xrcInkOf(ex);
    xrcDrawCloth(ctx, view, xrcCloth(view, 'saia'), L.robeDark, ink, 'rgba(70,48,95,0.8)', L.goldDark);
    const fa = xrcCloth(view, 'faixa');
    if (fa && fa.ready) xrcDrawCloth(ctx, view, fa, L.gold, ink, 'rgba(138,106,28,0.8)', null);
    xrcDrawCloth(ctx, view, xrcCloth(view, 'mangaB'), L.robeDark, ink, 'rgba(70,48,95,0.8)', null);
    const aba = xrcDrawCloth(ctx, view, xrcCloth(view, 'aba'), robe, ink, 'rgba(26,16,38,0.6)', L.gold);
    // o selo 封 na aba das costas: disco vermelhão e o traço de tinta
    const cl = xrcCloth(view, 'aba');
    if (aba && cl && cl.ready) {
      const p = [(cl.x[cl.idx(1, 2)] + cl.x[cl.idx(2, 2)]) / 2 + (view.shakeX || 0), (cl.y[cl.idx(1, 2)] + cl.y[cl.idx(2, 2)]) / 2];
      ctx.fillStyle = L.vermilion; ctx.strokeStyle = ink; ctx.lineWidth = 1.4; circle(ctx, p[0], p[1], 10 * s); ctx.fill(); ctx.stroke();
      xrcGlyph(ctx, p[0], p[1], 7.4 * s, 0, L.paper, 1.8 * s);
    }
    ex.behind = xrcStaffBehind(S);
    ctx.restore();
  },
  // o corpo: braço de trás e o mala, pernas, abas da túnica, tronco, a fieira, o vajra, o bastão (quando está atrás) e o
  // tengai por cima de tudo
  drawBody(ctx, S, view) {
    const ex = view.extra, L = xrcL(), s = S.R.s, vis = S.P[PX.vis], fr = xrcRigFrame(S), F = ex ? ex.F : null;
    if (vis < 0.3) return;
    ctx.save(); ctx.globalAlpha = vis; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const behind = ex && ex.behind;
    if (behind) xrcShakujoShape(ctx, S, ex, L);
    const fingers = F && F.st === 'attack' && /^(L1|JL|LC)$/.test(F.mv || '');
    xrcDrawArm(ctx, S.sh, S.eB, S.hB, s, true, L, ex, { grip: S.P[PX.sbw] > 0.5, fingers });
    xrcDrawHandItem(ctx, S, s, L);
    if (ex) xrcDrawMala(ctx, S, ex, s, L, true);
    const bare = F && F.st === 'attack' && F.mv === 'KC' && F.mf >= 13 && F.mf < 24;
    xrcDrawLeg(ctx, S, S.kB, S.fB, s, true, L, ex, bare);
    xrcDrawSkirt(ctx, S, S.kB, s, true, L, ex);
    xrcDrawLeg(ctx, S, S.kF, S.fF, s, false, L, ex, bare);
    xrcDrawSkirt(ctx, S, S.kF, s, false, L, ex);
    xrcDrawTorso(ctx, S, fr, L, ex);
    if (ex) { xrcDrawFieira(ctx, ex, s, L); xrcDrawHipVajra(ctx, S, ex, s, L); }
    if (ex && ex.hatOff > 0.5) xrcDrawBareHead(ctx, S, L);
    else xrcDrawHat(ctx, S, ex, L);
    ctx.restore();
  },
  // na frente: a manga solta e o braço da frente, a mão fechada na haste
  drawFront(ctx, S, view) {
    const ex = view.extra, L = xrcL(), s = S.R.s, vis = S.P[PX.vis];
    if (vis < 0.3) return;
    ctx.save(); ctx.globalAlpha = vis;
    xrcDrawCloth(ctx, view, xrcCloth(view, 'mangaF'), xrcRobeOf(ex, L.robe, L.robeHi), xrcInkOf(ex), 'rgba(70,48,95,0.8)', null);
    xrcDrawArm(ctx, S.sh, S.eF, S.hF, s, false, L, ex, { grip: !!S.tip });
    ctx.restore();
  },
});

// ---------- HUD ----------
// seis aros em meia-lua (acesos em ouro, apagados em ferro; na luz o da vez esvazia), dois papéis de pé ao lado e, com
// a alma fora, a veste pequena com o arco do tempo e os pontos de toque
function xrcHudRing(ctx, x, y, r, k, K) {
  ctx.strokeStyle = '#000'; ctx.lineWidth = 4.6 * K; circle(ctx, x, y, r); ctx.stroke();
  ctx.strokeStyle = k > 0.99 ? XRC_GOLD : XRC_IRON; ctx.lineWidth = 2.6 * K; circle(ctx, x, y, r); ctx.stroke();
  if (k > 0.01 && k < 0.99) { ctx.strokeStyle = XRC_GOLD; ctx.beginPath(); ctx.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + TAU * k); ctx.stroke(); }
  if (k > 0.99) { ctx.strokeStyle = XRC_GOLD_HI; ctx.lineWidth = 1 * K; ctx.beginPath(); ctx.arc(x, y, r, Math.PI * 1.1, Math.PI * 1.6); ctx.stroke(); }
}
function xrcHud(ctx, M, F, B) {
  const K = B.K, left = B.side === 0, x0 = B.x, w = B.w, y = B.y + B.h + 5 * K, h = 12 * K, t = M.frame;
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.72)'; ctx.fillRect(x0 - 3 * K, y - 3 * K, w + 6 * K, h + 6 * K);
  // a meia-lua das argolas, encostada no lado de dentro da barra
  const cx = left ? x0 + 44 * K : x0 + w - 44 * K, cy = y + h + 1 * K, R = 34 * K;
  ctx.strokeStyle = XRC_IRON; ctx.lineWidth = 1.6 * K; ctx.beginPath(); ctx.ellipse(cx, cy, R, R * 0.32, 0, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
  const drain = F.xrcLuz ? ((F.xrcLuzT || 0) % XRC_LUZ_DRAIN) / XRC_LUZ_DRAIN : 0;
  for (let i = 0; i < XRC_RINGS_MAX; i++) {
    const a = Math.PI * (1.12 + i * 0.152), x = cx + Math.cos(a) * R, yy = cy + Math.sin(a) * R * 0.32;
    const on = i < F.xrcRings;
    let k = on ? 1 : 0;
    if (on && F.xrcLuz && i === F.xrcRings - 1) k = 1 - drain;
    if (F.xrcDarkT > 0) k = 0;
    xrcHudRing(ctx, x, yy, 4.2 * K, k, K);
  }
  // os papéis no palco: dois papéis de pé, cheios os que estão colados
  const papers = M.projectiles ? M.projectiles.filter(P => !P.dead && P.type === 'xrcPapel' && P.xrc === F.slot).length : 0;
  for (let i = 0; i < XRC_PAPER_MAX; i++) {
    const px = left ? x0 + 90 * K + i * 11 * K : x0 + w - 90 * K - i * 11 * K, on = i < papers;
    ctx.fillStyle = on ? XRC_PAPER : 'rgba(239,228,196,0.12)'; ctx.strokeStyle = '#000'; ctx.lineWidth = 1.6 * K;
    ctx.fillRect(px - 3.5 * K, y + 1 * K, 7 * K, 11 * K); ctx.strokeRect(px - 3.5 * K, y + 1 * K, 7 * K, 11 * K);
    if (on) { ctx.fillStyle = XRC_VERMILION; ctx.fillRect(px - 0.8 * K, y + 3 * K, 1.6 * K, 7 * K); }
  }
  // a alma fora: uma veste vazia pequena, o arco do tempo e os pontos de toque
  if (F.xrcHold && F.xrcHold !== 'nada') {
    const sx = left ? x0 + 128 * K : x0 + w - 128 * K, sy = y + h / 2;
    const tmax = F.xrcHold === 'solta' ? XRC_FREE_T : XRC_SOUL_T, k = F.xrcHold === 'halo' ? 1 : clamp((F.xrcSoulT || 0) / tmax, 0, 1);
    ctx.strokeStyle = 'rgba(216,208,236,0.25)'; ctx.lineWidth = 2.4 * K; circle(ctx, sx, sy, 6.5 * K); ctx.stroke();
    ctx.strokeStyle = F.xrcHold === 'halo' ? XRC_GOLD : '#d8e6ff'; ctx.beginPath(); ctx.arc(sx, sy, 6.5 * K, -Math.PI / 2, -Math.PI / 2 + TAU * k); ctx.stroke();
    xrcFill(ctx, [[sx - 2.6 * K, sy - 3.4 * K], [sx + 2.6 * K, sy - 3.4 * K], [sx + 3.6 * K, sy + 3.4 * K], [sx - 3.6 * K, sy + 3.4 * K]], '#e8f0ff', '#000', 1 * K);
    for (let i = 0; i < 3; i++) { ctx.fillStyle = i < (F.xrcToll || 0) ? XRC_GOLD : 'rgba(255,255,255,0.2)'; circle(ctx, sx + (left ? 1 : -1) * (12 + i * 5.5) * K, sy, 1.9 * K); ctx.fill(); }
    if (k < 0.3 && (t >> 3) % 2) { ctx.strokeStyle = '#ff8a7a'; ctx.lineWidth = 1.4 * K; circle(ctx, sx, sy, 8.5 * K); ctx.stroke(); }
  }
  ctx.restore();
}
