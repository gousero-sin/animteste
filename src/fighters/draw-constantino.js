// Constantino (motor 4.5): desenho do corpo e da roupa — sobretudo, terno (fio de luz), camisa, gravata, sapatos; rosto
// com barba por fazer e meio sorriso, o tufo loiro; as nove formas de mão; o cigarro e a fumaça. Contorno #15110c em tudo.
// Fantasmas, palavra no ar e HUD em draw-constantino-extra.js.
'use strict';

const trqL = () => TRQ_DEF.look.trq;
function trqFill(ctx, pts, fill, edge, w = 1.6) {
  poly(ctx, pts); ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = w; ctx.stroke(); }
}
function trqSide(a, b, w) { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; return [-dy / L * w, dx / L * w]; }
// tubo com contorno de tinta (calça, mangas, a haste do cigarro)
function trqTube(ctx, pts, w, fill, edge = 3) {
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = TRQ_INK; ctx.lineWidth = w + edge; poly(ctx, pts); ctx.stroke();
  ctx.strokeStyle = fill; ctx.lineWidth = w; poly(ctx, pts); ctx.stroke();
}
function trqQuad(a, b, w0, w1) {
  const n0 = trqSide(a, b, w0), n1 = trqSide(a, b, w1);
  return [[a[0] + n0[0], a[1] + n0[1]], [b[0] + n1[0], b[1] + n1[1]], [b[0] - n1[0], b[1] - n1[1]], [a[0] - n0[0], a[1] - n0[1]]];
}
const trqCloth = (view, kind) => (view.cloths || []).find(c => c.cfg.trq === kind);

// ---------- o pano do sobretudo (costas e abas): contorno de tinta, dobras, manchas e a barra desfiada ----------
function trqDrawCoatCloth(ctx, view, cl, fill, folds, hem, stains) {
  if (!cl || !cl.ready) return null;
  const sx = view.shakeX || 0, out = catmullPts(cl.outline(sx), 2);
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  trqFill(ctx, out, fill, null);
  ctx.save(); poly(ctx, out); ctx.closePath(); ctx.clip();
  // dobras: as colunas do meio, escuras, com o fio de luz ao lado
  for (let c = 1; c < cl.cols - 1; c++) {
    const col = catmullPts(cl.column(c, sx), 2).slice(2);
    ctx.strokeStyle = folds; ctx.lineWidth = 2.2; poly(ctx, col); ctx.stroke();
    ctx.strokeStyle = 'rgba(232,214,170,0.35)'; ctx.lineWidth = 1; poly(ctx, col.map(p => [p[0] + 2.2, p[1]])); ctx.stroke();
  }
  // manchas de beco (só nas costas)
  if (stains) {
    ctx.fillStyle = 'rgba(70,52,28,0.22)';
    for (const [c, r, rx] of [[1, 3, 7], [3, 5, 5], [2, 7, 9]]) {
      if (c >= cl.cols || r >= cl.rows) continue;
      const i = cl.idx(c, r); ctx.beginPath(); ctx.ellipse(cl.x[i] + sx, cl.y[i], rx, rx * 0.6, 0.4, 0, TAU); ctx.fill();
    }
  }
  ctx.restore();
  trqFill(ctx, out, null, TRQ_INK, 2);
  // a barra desfiada: um fiapo curto por coluna, da cor do avesso
  if (hem) {
    ctx.strokeStyle = hem; ctx.lineWidth = 1.1;
    for (let c = 1; c < cl.cols - 1; c++) {
      const i = cl.idx(c, cl.rows - 1), x = cl.x[i] + sx, y = cl.y[i];
      poly(ctx, [[x, y - 1], [x + (c % 2 ? 1.5 : -1.5), Math.min(-1, y + 4)]]); ctx.stroke();
    }
  }
  return out;
}

// ---------- pernas: calça do terno amarrotada e o sapato gasto ----------
function trqDrawLeg(ctx, S, knee, foot, s, back, L) {
  const hip = S.hip, f = Math.sign(S.face) || 1;
  const pants = back ? L.suitDark : L.suit;
  trqTube(ctx, [hip, knee, foot], 11.5 * s, pants);
  // amassados e o fio de luz da canela (a peça escura lê em fundo escuro)
  ctx.strokeStyle = back ? 'rgba(74,74,85,0.6)' : L.suitHi; ctx.lineWidth = 1.3; ctx.lineCap = 'round';
  const n = trqSide(knee, foot, 3.2 * s);
  poly(ctx, [trqMix(knee, foot, 0.12).map((v, i) => v + n[i]), trqMix(knee, foot, 0.85).map((v, i) => v + n[i])]); ctx.stroke();
  ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 1;
  for (const u of [0.35, 0.6]) { const p = trqMix(hip, knee, u), q = trqSide(hip, knee, 4 * s); poly(ctx, [[p[0] - q[0], p[1] - q[1]], [p[0] + q[0] * 0.4, p[1] + q[1] * 0.4 + 3]]); ctx.stroke(); }
  // o sapato: bico gasto, a sola gasta e um risco de luz no couro
  const up = foot[1] < -4 ? Math.atan2(foot[1] - knee[1], foot[0] - knee[0]) - f * Math.PI / 2 : 0;
  ctx.save();
  ctx.translate(foot[0], Math.min(foot[1], -1)); ctx.rotate(up); ctx.scale(f * s, s);
  trqFill(ctx, [[-9, -9], [-10, -2], [-8, 1], [14, 1], [18, -2], [16, -6], [8, -9], [2, -11], [-5, -11]], back ? '#2a1e14' : L.shoe, TRQ_INK, 1.5);
  trqFill(ctx, [[-10, -1], [-10, 2.4], [18, 2.4], [19, -1.2]], '#1c140d', TRQ_INK, 1.1);
  ctx.strokeStyle = back ? 'rgba(106,82,54,0.5)' : L.shoeHi; ctx.lineWidth = 1.1;
  poly(ctx, [[2, -9], [12, -5]]); ctx.stroke();
  ctx.strokeStyle = 'rgba(233,228,214,0.35)'; ctx.lineWidth = 0.8; poly(ctx, [[0, -10], [4, -7], [8, -9]]); ctx.stroke();
  ctx.restore();
}

// ---------- mãos ----------
// a mão no fim do antebraço: o desenho muda com o que ela segura
function trqDrawHand(ctx, S, el, hand, s, kind, back, L, ex) {
  const dx = hand[0] - el[0], dy = hand[1] - el[1], d = Math.hypot(dx, dy) || 1, ang = Math.atan2(dy, dx), f = Math.sign(S.face) || 1;
  const skin = back ? L.skinDark : L.skin;
  if (kind === 7) return; // no bolso: a manga termina na boca do bolso
  ctx.save(); ctx.translate(hand[0] + dx / d * 2 * s, hand[1] + dy / d * 2 * s); ctx.rotate(ang); ctx.scale(1, f);
  ctx.lineWidth = 1.3; ctx.strokeStyle = TRQ_INK; ctx.fillStyle = skin;
  if (kind === 1 || kind === 3 || kind === 4) {
    // punho: fechado, os nós dos dedos
    ctx.beginPath(); ctx.ellipse(1 * s, 0, 6.2 * s, 5.4 * s, 0, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(80,50,30,0.6)'; ctx.lineWidth = 0.9;
    for (const y of [-2.6, 0, 2.6]) { poly(ctx, [[4 * s, y * s], [6.4 * s, y * s]]); ctx.stroke(); }
    if (kind === 3) trqDrawLighter(ctx, s, ex, back);
    if (kind === 4) { ctx.fillStyle = L.salt; for (let i = 0; i < 4; i++) { circle(ctx, (7 + i * 2.4) * s, (Math.sin(i * 2.1 + (ex ? ex.t * 0.4 : 0)) * 2) * s, 1 * s); ctx.fill(); } }
  } else if (kind === 2) {
    // o cigarro entre o indicador e o médio: dois dedos esticados
    ctx.beginPath(); ctx.ellipse(0, 0, 5.6 * s, 4.6 * s, 0, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.lineWidth = 2.6 * s; ctx.strokeStyle = TRQ_INK; poly(ctx, [[3 * s, -1.6 * s], [9 * s, -2.4 * s]]); ctx.stroke(); poly(ctx, [[3 * s, 1.2 * s], [9 * s, 1 * s]]); ctx.stroke();
    ctx.lineWidth = 1.3 * s; ctx.strokeStyle = skin; poly(ctx, [[3 * s, -1.6 * s], [8.6 * s, -2.4 * s]]); ctx.stroke(); poly(ctx, [[3 * s, 1.2 * s], [8.6 * s, 1 * s]]); ctx.stroke();
  } else if (kind === 5) {
    // o frasco de vidro (água benta), a mão em volta do gargalo
    ctx.beginPath(); ctx.ellipse(0, 0, 5.6 * s, 5 * s, 0, 0, TAU); ctx.fill(); ctx.stroke();
    trqFill(ctx, [[5 * s, -2 * s], [9 * s, -2 * s], [11 * s, -6 * s], [22 * s, -6 * s], [22 * s, 6 * s], [11 * s, 6 * s], [9 * s, 2 * s], [5 * s, 2 * s]], 'rgba(207,232,242,0.75)', TRQ_INK, 1.2);
    ctx.fillStyle = 'rgba(120,180,210,0.55)'; ctx.fillRect(13 * s, -5 * s, 8 * s, 10 * s);
    ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 1; poly(ctx, [[13 * s, -4 * s], [20 * s, -4 * s]]); ctx.stroke();
    ctx.fillStyle = L.brass; ctx.fillRect(3.4 * s, -2.4 * s, 2 * s, 4.8 * s);
  } else if (kind === 6) {
    // palma aberta, os dedos separados
    ctx.beginPath(); ctx.ellipse(1 * s, 0, 6 * s, 5.2 * s, 0, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.lineCap = 'round';
    for (const a of [-0.5, -0.17, 0.15, 0.45]) { ctx.lineWidth = 2.6 * s; ctx.strokeStyle = TRQ_INK; poly(ctx, [[5 * s, a * 6 * s], [11 * s, a * 11 * s]]); ctx.stroke(); ctx.lineWidth = 1.4 * s; ctx.strokeStyle = skin; ctx.stroke(); }
    ctx.lineWidth = 2.6 * s; ctx.strokeStyle = TRQ_INK; poly(ctx, [[1 * s, 4 * s], [5 * s, 9 * s]]); ctx.stroke(); ctx.lineWidth = 1.4 * s; ctx.strokeStyle = skin; ctx.stroke();
  } else if (kind === 8) {
    // o caderninho de recibos aberto (na vitória, 1,6×: ele anota o rival e tem de ler como caderninho)
    ctx.beginPath(); ctx.ellipse(0, 0, 5.4 * s, 4.8 * s, 0, 0, TAU); ctx.fill(); ctx.stroke();
    const z = ex && ex.F && ex.F.anim === 'victory' ? 1.6 : 1;
    ctx.save(); ctx.scale(z, z);
    trqFill(ctx, [[2 * s, -9 * s], [16 * s, -10 * s], [16 * s, 9 * s], [2 * s, 9 * s]], '#3a2a20', TRQ_INK, 1.2);
    trqFill(ctx, [[3.5 * s, -8 * s], [9 * s, -8.5 * s], [9 * s, 8 * s], [3.5 * s, 8 * s]], L.paper, null);
    trqFill(ctx, [[9.5 * s, -8.5 * s], [15 * s, -9 * s], [15 * s, 8 * s], [9.5 * s, 8 * s]], L.paper, null);
    ctx.strokeStyle = 'rgba(60,40,30,0.55)'; ctx.lineWidth = 0.7;
    for (let k = -5; k <= 5; k += 3) { poly(ctx, [[4.5 * s, k * s], [8.4 * s, k * s]]); ctx.stroke(); poly(ctx, [[10.4 * s, k * s], [14 * s, k * s]]); ctx.stroke(); }
    ctx.restore();
  } else {
    // solta: a mão meio aberta, os dedos juntos
    ctx.beginPath(); ctx.ellipse(1.5 * s, 0, 6.6 * s, 4.4 * s, 0, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(80,50,30,0.5)'; ctx.lineWidth = 0.8; poly(ctx, [[3 * s, -1 * s], [7.6 * s, -1.2 * s]]); ctx.stroke();
  }
  ctx.restore();
}
// o isqueiro de latão com o 咒 gravado: a tampa (mola: estala, passa do ponto) e a chama
function trqDrawLighter(ctx, s, ex, back) {
  const L = trqL(), lid = ex ? ex.lidA + ex.lid.x[0] : 0;
  trqFill(ctx, [[3 * s, -5 * s], [13 * s, -5 * s], [13 * s, 5 * s], [3 * s, 5 * s]], back ? '#7a5c28' : L.brass, TRQ_INK, 1.2);
  ctx.strokeStyle = L.brassHi; ctx.lineWidth = 0.9; poly(ctx, [[4.5 * s, -3.6 * s], [4.5 * s, 3.6 * s]]); ctx.stroke();
  // o 咒 gravado (três traços que leem a 100%)
  ctx.strokeStyle = 'rgba(70,46,16,0.8)'; ctx.lineWidth = 0.7;
  poly(ctx, [[7 * s, -2.5 * s], [10 * s, -2.5 * s], [10 * s, -0.5 * s], [7 * s, -0.5 * s], [7 * s, -2.5 * s]]); ctx.stroke();
  poly(ctx, [[7 * s, 1 * s], [11 * s, 1 * s]]); ctx.stroke(); poly(ctx, [[8.6 * s, 1 * s], [7.6 * s, 3.6 * s]]); ctx.stroke(); poly(ctx, [[9.6 * s, 1 * s], [11 * s, 3.4 * s]]); ctx.stroke();
  // a tampa articulada no lado de cima
  ctx.save(); ctx.translate(13 * s, -5 * s); ctx.rotate(-clamp(lid, -0.4, 2.8));
  trqFill(ctx, [[0, 0], [0, 6 * s], [6 * s, 6 * s], [6 * s, 0]], back ? '#7a5c28' : L.brass, TRQ_INK, 1.1);
  ctx.restore();
  // a chama (quando aberta)
  const k = ex ? ex.flameK : 0;
  if (k > 0.1 && lid > 1) {
    const lean = ex ? ex.flame.x[0] * 0.6 : 0, h = (8 + 3 * Math.sin((ex ? ex.t : 0) * 0.6)) * s * k;
    trqFill(ctx, [[15 * s, -2 * s], [15 * s + h * 0.3, -2 * s - lean], [15 * s + h, -lean * 1.4], [15 * s + h * 0.3, 2 * s - lean], [15 * s, 2 * s]], TRQ_EMBER, null);
    trqFill(ctx, [[15 * s, -1 * s], [15 * s + h * 0.55, -lean * 0.8], [15 * s, 1 * s]], TRQ_EMBER_HI, null);
  }
}

// ---------- braços: a manga do sobretudo, o punho branco da camisa e a mão ----------
function trqDrawArm(ctx, S, sh, el, hand, s, back, L, ex) {
  const kind = trqHand(S, back), coat = back ? L.coatDark : L.coat;
  const wrist = trqMix(el, hand, kind === 7 ? 0.98 : 0.8);
  const q = trqQuad(sh, el, 10.5 * s, 9.2 * s), q2 = trqQuad(el, wrist, 9.6 * s, 8.2 * s);
  trqFill(ctx, [q[0], q[1], q2[1], q2[2], q[2], q[3]], coat, TRQ_INK, 1.8);
  ctx.beginPath(); ctx.arc(el[0], el[1], 9.4 * s, 0, TAU); ctx.fillStyle = coat; ctx.fill();
  // dobras do cotovelo e o fio de luz da manga
  ctx.strokeStyle = back ? 'rgba(92,75,48,0.7)' : L.coatDeep; ctx.lineWidth = 1.2; ctx.lineCap = 'round';
  const n = trqSide(el, wrist, 5 * s);
  poly(ctx, [[el[0] + n[0], el[1] + n[1]], trqMix(el, wrist, 0.3)]); ctx.stroke();
  ctx.strokeStyle = back ? 'rgba(216,197,151,0.3)' : L.coatHi; ctx.lineWidth = 1.1;
  poly(ctx, [trqMix(q[0], q[1], 0.15), trqMix(q[0], q[1], 0.85)]); ctx.stroke();
  // a boca da manga (escura), o punho da camisa e a mão
  const c = trqQuad(trqMix(el, wrist, 0.86), wrist, 8.6 * s, 8.6 * s);
  trqFill(ctx, c, back ? L.coatDeep : L.coatDark, TRQ_INK, 1.4);
  if (kind === 7) return;
  const cuff = trqMix(wrist, hand, 0.35);
  trqTube(ctx, [wrist, cuff], 6 * s, back ? L.shirtDark : L.shirt, 2);
  trqDrawHand(ctx, S, el, hand, s, kind, back, L, ex);
}

// ---------- tronco: o sobretudo aberto, o terno, a camisa e a gravata ----------
function trqDrawTorso(ctx, S, fr, L, ex) {
  const s = S.R.s, T = fr.T, tw = S.R.tw, at = (a, b) => trqRigAt(S, fr, a, b * tw);
  // o paletó escuro por baixo de tudo (o tronco inteiro)
  const body = [at(T * 1.04, -0.55), at(T * 0.94, -1.06), at(T * 0.5, -1.0), at(T * 0.1, -1.0), at(-8 * s, -1.05), at(-8 * s, 0.95), at(T * 0.2, 0.9), at(T * 0.6, 0.95), at(T * 0.94, 0.9), at(T * 1.04, 0.42)];
  trqFill(ctx, body, L.suit, null);
  // a camisa branca aberta no peito (com o V do pescoço) e a sombra do paletó
  const shirt = [at(T * 1.02, 0.02), at(T * 0.99, 0.62), at(T * 0.55, 0.78), at(T * 0.08, 0.74), at(T * 0.06, 0.28), at(T * 0.55, 0.12)];
  trqFill(ctx, shirt, L.shirt, null);
  trqFill(ctx, [at(T * 1.0, 0.3), at(T * 0.88, 0.5), at(T * 1.0, 0.62)], L.skin, null);
  ctx.strokeStyle = L.shirtDark; ctx.lineWidth = 1.1; poly(ctx, [at(T * 0.88, 0.48), at(T * 0.1, 0.52)]); ctx.stroke();
  // o paletó: as lapelas escuras dos dois lados da camisa, com o fio de luz
  trqFill(ctx, [at(T * 1.0, -0.04), at(T * 0.6, 0.16), at(T * 0.06, 0.3), at(T * 0.04, 0.12), at(T * 0.62, -0.06)], L.suitDark, null);
  trqFill(ctx, [at(T * 0.98, 0.66), at(T * 0.62, 0.8), at(T * 0.1, 0.8), at(T * 0.1, 0.96), at(T * 0.94, 0.92)], L.suitDark, null);
  ctx.strokeStyle = L.suitHi; ctx.lineWidth = 1.2; poly(ctx, [at(T * 0.95, 0.66), at(T * 0.55, 0.8), at(T * 0.12, 0.8)]); ctx.stroke();
  // a gravata frouxa e torta (corda de 6 nós) com o nó caído
  trqDrawTie(ctx, S, ex, s, L);
  // o sobretudo: as costas e o ombro largo, a frente aberta (aba da lapela), a gola levantada fica para a cabeça
  const coatBack = [at(T * 1.06, -0.4), at(T * 0.96, -1.18), at(T * 0.5, -1.12), at(T * 0.1, -1.14), at(-10 * s, -1.2), at(-10 * s, -0.12), at(T * 0.3, -0.1), at(T * 0.7, -0.18), at(T * 1.0, -0.14)];
  trqFill(ctx, coatBack, L.coat, null);
  trqFill(ctx, [at(T * 0.96, -1.18), at(T * 0.5, -1.12), at(T * 0.1, -1.14), at(-10 * s, -1.2), at(-10 * s, -0.8), at(T * 0.5, -0.72)], L.coatDark, null);
  const coatFront = [at(T * 1.06, 0.5), at(T * 0.98, 0.86), at(T * 0.62, 1.12), at(T * 0.1, 1.12), at(-10 * s, 1.16), at(-10 * s, 0.9), at(T * 0.3, 0.9), at(T * 0.7, 0.82), at(T * 0.96, 0.64)];
  trqFill(ctx, coatFront, L.coat, TRQ_INK, 1.7);
  // a lapela larga do sobretudo, virada, com o fio de luz
  trqFill(ctx, [at(T * 1.04, 0.5), at(T * 0.96, 0.66), at(T * 0.66, 0.82), at(T * 0.7, 1.0), at(T * 0.9, 0.98)], L.coatHi, TRQ_INK, 1.2);
  trqFill(ctx, coatBack, null, TRQ_INK, 1.8);
  // dobras e amassados do sobretudo, o cinto solto passado pelas presilhas das costas
  ctx.strokeStyle = L.coatDeep; ctx.lineWidth = 1.3; ctx.lineCap = 'round';
  poly(ctx, [at(T * 0.86, -0.9), at(T * 0.42, -0.84), at(-4 * s, -0.94)]); ctx.stroke();
  poly(ctx, [at(T * 0.7, 0.98), at(T * 0.36, 1.02)]); ctx.stroke();
  trqFill(ctx, [at(T * 0.27, -1.18), at(T * 0.27, -0.12), at(T * 0.15, -0.12), at(T * 0.15, -1.18)], L.coatDark, TRQ_INK, 1.2);
  trqFill(ctx, [at(T * 0.27, 0.9), at(T * 0.27, 1.14), at(T * 0.15, 1.14), at(T * 0.15, 0.9)], L.coatDark, TRQ_INK, 1.2);
  ctx.fillStyle = L.brass; const bk = at(T * 0.21, 1.02); ctx.fillRect(bk[0] - 2.4 * s, bk[1] - 2.4 * s, 4.8 * s, 4.8 * s);
  // o bolso do sobretudo e uma mancha
  trqFill(ctx, [at(T * 0.06, -0.9), at(T * 0.16, -0.5), at(T * 0.1, -0.46), at(T * 0.0, -0.86)], L.coatDeep, null);
  const st = at(T * 0.62, -0.6); ctx.fillStyle = 'rgba(70,52,28,0.2)'; ctx.beginPath(); ctx.ellipse(st[0], st[1], 6 * s, 3.6 * s, 0.6, 0, TAU); ctx.fill();
}
function trqDrawTie(ctx, S, ex, s, L) {
  if (!ex || !ex.tie.ready || !ex.knot) return;
  const pts = catmullPts([ex.knot].concat(ex.tie.pts.slice(1)), 2);
  ctx.fillStyle = TRQ_INK; taper(ctx, pts, 6.4 * s, 11.6 * s); ctx.fill();
  ctx.fillStyle = L.tie; taper(ctx, pts, 4.2 * s, 9 * s); ctx.fill();
  ctx.strokeStyle = L.tieHi; ctx.lineWidth = 1; poly(ctx, pts.slice(1, -1).map(p => [p[0] + 1.4 * s, p[1]])); ctx.stroke();
  // o nó frouxo, torto
  ctx.fillStyle = L.tie; ctx.strokeStyle = TRQ_INK; ctx.lineWidth = 1.3;
  ctx.beginPath(); ctx.ellipse(ex.knot[0], ex.knot[1], 4.6 * s, 3.6 * s, 0.5, 0, TAU); ctx.fill(); ctx.stroke();
}
// a gola levantada do sobretudo, atrás do pescoço
function trqDrawCollar(ctx, S, fr, L) {
  const s = S.R.s, T = fr.T, tw = S.R.tw, at = (a, b) => trqRigAt(S, fr, a, b * tw), H = trqRigHead(S), r = S.R.hr, c = S.head;
  const back = [c[0] - H.nx * r * 0.7 - H.ux * r * 0.2, c[1] - H.ny * r * 0.7 - H.uy * r * 0.2];
  trqFill(ctx, [at(T * 0.9, -1.12), back, [back[0] + H.ux * r * 0.3, back[1] + H.uy * r * 0.3], [c[0] - H.nx * r * 0.1 - H.ux * r * 0.55, c[1] - H.ny * r * 0.1 - H.uy * r * 0.55], at(T * 1.04, 0.3), at(T * 0.96, -0.3)], L.coat, TRQ_INK, 1.6);
  ctx.strokeStyle = L.coatDeep; ctx.lineWidth = 1.2; poly(ctx, [at(T * 0.96, -0.9), trqMix(back, at(T * 1.04, 0.3), 0.35)]); ctx.stroke();
  void s;
}

// ---------- cabeça: rosto à mostra, barba por fazer, meio sorriso, o tufo loiro ----------
function trqDrawHead(ctx, S, ex, L, F) {
  const s = S.R.s, r = S.R.hr, c = S.head, H = trqRigHead(S), at = (a, b) => [c[0] + H.ux * a * r + H.nx * b * r, c[1] + H.uy * a * r + H.ny * b * r];
  const hurt = F && (F.st === 'hitstun' || F.st === 'juggle' || F.st === 'ko' || F.st === 'koDown' || F.st === 'cineVictim');
  // o pescoço
  trqTube(ctx, [S.neck, trqMix(S.neck, c, 0.6)], 9 * s, L.skin, 2.4);
  // a cabeça: o crânio e o queixo comprido para a frente
  const skull = catmullPts([at(1, 0), at(0.72, 0.72), at(0.18, 0.98), at(-0.3, 1.0), at(-0.72, 0.84), at(-0.98, 0.42), at(-0.92, -0.1), at(-0.6, -0.72), at(0, -1), at(0.72, -0.72), at(1, 0)], 3);
  trqFill(ctx, skull, L.skin, null);
  // a barba por fazer no queixo e na bochecha
  ctx.save(); poly(ctx, skull); ctx.closePath(); ctx.clip();
  trqFill(ctx, [at(-0.18, 1.1), at(-0.3, 0.2), at(-0.56, -0.12), at(-1.1, 0.0), at(-1.1, 1.1)], L.stubble, null);
  ctx.fillStyle = 'rgba(60,44,30,0.35)';
  for (let i = 0; i < 9; i++) { const p = at(-0.48 - (i % 3) * 0.16, 0.36 + Math.floor(i / 3) * 0.18); ctx.fillRect(p[0], p[1], 1.1, 1.1); }
  // a sombra da nuca
  trqFill(ctx, [at(0.8, -0.8), at(-0.9, -0.6), at(-1.1, -1.1), at(1.1, -1.1)], 'rgba(150,110,80,0.35)', null);
  ctx.restore();
  trqFill(ctx, skull, null, TRQ_INK, 2);
  // a orelha
  ctx.fillStyle = L.skin; ctx.strokeStyle = TRQ_INK; ctx.lineWidth = 1.2;
  const ear = at(0.0, -0.22); ctx.beginPath(); ctx.ellipse(ear[0], ear[1], 3.4 * s, 5 * s, Math.atan2(H.uy, H.ux), 0, TAU); ctx.fill(); ctx.stroke();
  // a bochecha e a maçã do rosto na sombra (volume, para o rosto não ler chapado)
  ctx.save(); poly(ctx, skull); ctx.closePath(); ctx.clip();
  trqFill(ctx, [at(0.5, 0.2), at(-0.1, 0.36), at(-0.7, 0.2), at(-0.7, -0.4), at(0.5, -0.4)], 'rgba(184,147,110,0.45)', null);
  ctx.restore();
  // o olho pesado: a pálpebra grossa caída, a íris por baixo; a sobrancelha torta acima; o nariz
  const eye = at(0.14, 0.54), ea = Math.atan2(H.ny, H.nx);
  ctx.strokeStyle = TRQ_INK; ctx.lineCap = 'round';
  if (hurt) { ctx.lineWidth = 1.6; poly(ctx, [at(0.24, 0.46), at(0.04, 0.62)]); ctx.stroke(); poly(ctx, [at(0.04, 0.46), at(0.24, 0.62)]); ctx.stroke(); }
  else {
    ctx.fillStyle = '#3a4a5a'; ctx.beginPath(); ctx.ellipse(eye[0] - H.ux * 0.8 * s, eye[1] - H.uy * 0.8 * s, 1.5 * s, 1.1 * s, ea, 0, TAU); ctx.fill();
    ctx.lineWidth = 2 * s; poly(ctx, [at(0.2, 0.42), at(0.18, 0.66)]); ctx.stroke();
  }
  ctx.strokeStyle = L.hairDark; ctx.lineWidth = 1.5 * s; poly(ctx, [at(0.38, 0.34), at(0.42, 0.5), at(0.34, 0.7)]); ctx.stroke();
  ctx.strokeStyle = TRQ_INK; ctx.lineWidth = 1.3; poly(ctx, [at(0.1, 0.92), at(-0.12, 1.08), at(-0.2, 0.94)]); ctx.stroke();
  // o meio sorriso: só um canto sobe
  ctx.lineWidth = 1.5; poly(ctx, hurt ? [at(-0.5, 0.62), at(-0.44, 0.8), at(-0.5, 0.92)] : [at(-0.5, 0.58), at(-0.5, 0.78), at(-0.42, 0.9)]); ctx.stroke();
  // o tufo loiro espetado: seis mechas com mola
  trqDrawHair(ctx, S, ex, L, at, H);
}
function trqDrawHair(ctx, S, ex, L, at, H) {
  const s = S.R.s, r = S.R.hr;
  const base = [[0.86, 0.5], [0.98, 0.16], [0.94, -0.2], [0.76, -0.52], [0.5, -0.8], [0.12, -0.96]];
  const tip = [[1.55, 0.86], [1.72, 0.3], [1.66, -0.22], [1.44, -0.72], [1.06, -1.1], [0.5, -1.36]];
  const pts = [at(0.6, 0.72)];
  for (let i = 0; i < base.length; i++) {
    const sp = ex ? ex.locks[i].x : [0, 0], t = at(tip[i][0], tip[i][1]);
    pts.push(at(base[i][0], base[i][1] + 0.12));
    pts.push([t[0] + sp[0], t[1] + sp[1]]);
  }
  pts.push(at(-0.2, -1.02), at(-0.28, -0.7), at(0.4, -0.3), at(0.5, 0.4));
  trqFill(ctx, pts, L.hair, TRQ_INK, 1.8);
  // mechas mais escuras por dentro e o brilho
  ctx.strokeStyle = L.hairDark; ctx.lineWidth = 1.4 * s; ctx.lineCap = 'round';
  for (let i = 1; i < 5; i++) { const b = at(base[i][0] - 0.1, base[i][1]), t = pts[2 + i * 2]; poly(ctx, [b, trqMix(b, t, 0.7)]); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(255,240,180,0.7)'; ctx.lineWidth = 1.1 * s;
  poly(ctx, [at(0.9, 0.3), trqMix(at(0.9, 0.3), pts[4], 0.6)]); ctx.stroke();
  void r; void H;
}

// ---------- o cigarro (na boca ou entre os dedos), a brasa e a fita de fumaça ----------
function trqDrawCig(ctx, S, ex, L) {
  if (!ex || !ex.cig) return;
  const cg = ex.cig, s = S.R.s;
  trqTube(ctx, [cg.a, cg.b], 3.4 * s, L.paper, 1.8);
  // o filtro (na boca fica para dentro) e a cinza
  const fl = trqMix(cg.a, cg.b, 0.22); ctx.strokeStyle = '#c9a46a'; ctx.lineWidth = 3.4 * s; ctx.lineCap = 'butt'; poly(ctx, [cg.a, fl]); ctx.stroke(); ctx.lineCap = 'round';
  const ash = [cg.b[0] - cg.dx * 2.2 * s, cg.b[1] - cg.dy * 2.2 * s];
  ctx.strokeStyle = ex.lit ? '#8a8276' : TRQ_ASH; ctx.lineWidth = 3.4 * s; poly(ctx, [ash, cg.b]); ctx.stroke();
  if (!ex.lit) return;
  const k = clamp(0.7 + ex.ember.x[0] * 0.05, 0.5, 1.6);
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = `rgba(${TRQ_EMBER_RGB},${0.22 * k})`; circle(ctx, cg.b[0], cg.b[1], 7 * s * k); ctx.fill();
  ctx.restore();
  ctx.fillStyle = TRQ_EMBER; circle(ctx, cg.b[0], cg.b[1], 2.1 * s); ctx.fill();
  ctx.fillStyle = TRQ_EMBER_HI; circle(ctx, cg.b[0], cg.b[1], 1 * s * k); ctx.fill();
}
function trqDrawSmoke(ctx, S, ex) {
  if (!ex || !ex.smoke.ready || ex.smokeK < 0.05) return;
  const s = S.R.s, pts = catmullPts(ex.smoke.pts.map(p => [p[0], p[1]]), 2), n = pts.length;
  ctx.save(); ctx.lineCap = 'round';
  // três passadas: a fita larga e fraca, o miolo, e o fio claro
  for (let i = 1; i < n; i++) {
    const u = i / (n - 1), a = (1 - u) * 0.42 * ex.smokeK;
    ctx.strokeStyle = `rgba(${TRQ_SMOKE_RGB},${a * 0.6})`; ctx.lineWidth = (2 + u * 9) * s;
    poly(ctx, [pts[i - 1], pts[i]]); ctx.stroke();
  }
  ctx.strokeStyle = `rgba(${TRQ_SMOKE_HI_RGB},${0.4 * ex.smokeK})`; ctx.lineWidth = 1.2 * s; poly(ctx, pts.slice(0, Math.floor(n * 0.6))); ctx.stroke();
  ctx.restore();
}

Object.assign(TRQ_DEF.look, {
  attach: trqAttach, glyphInk: TRQ_INK, // o 咒 do emblema em tinta: o disco é branco de giz
  hudLabel(M, F, O) { return F.trqRound === undefined ? null : trqHudLabel(M, F, O); },
  hudDraw(ctx, M, F, B) { if (F.trqRound !== undefined) trqHud(ctx, M, F, B); },
  // atrás do corpo: os três fantasmas, as costas do sobretudo, a aba de trás, o braço de trás e o cinto
  drawBack(ctx, S, view, env) {
    const ex = view.extra, L = trqL(), s = S.R.s, vis = S.P[PX.vis];
    if (vis < 0.3) return;
    ctx.save(); ctx.globalAlpha = vis;
    if (ex) trqDrawGhosts(ctx, S, ex, env);
    trqDrawCoatCloth(ctx, view, trqCloth(view, 'costas'), L.coatDark, L.coatDeep, L.coatHi, true);
    trqDrawCoatCloth(ctx, view, trqCloth(view, 'abaB'), L.coatDeep, 'rgba(40,30,16,0.7)', L.coatDark, false);
    if (ex) for (const b of ex.belts) if (b.ready) { const p = catmullPts(b.pts.map(q => [q[0], q[1]]), 2); ctx.fillStyle = TRQ_INK; taper(ctx, p, 6 * s, 4.4 * s); ctx.fill(); ctx.fillStyle = L.coatDark; taper(ctx, p, 4.2 * s, 2.8 * s); ctx.fill(); }
    trqDrawArm(ctx, S, S.sh, S.eB, S.hB, s, true, L, ex);
    ctx.restore();
  },
  // o corpo: as pernas, a aba da frente do sobretudo, o tronco, a gola levantada, a cabeça e o cigarro da boca
  drawBody(ctx, S, view) {
    const ex = view.extra, L = trqL(), s = S.R.s, vis = S.P[PX.vis], fr = trqRigFrame(S), F = ex ? ex.F : null;
    if (vis < 0.3) return;
    ctx.save(); ctx.globalAlpha = vis; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    trqDrawLeg(ctx, S, S.kB, S.fB, s, true, L);
    trqDrawLeg(ctx, S, S.kF, S.fF, s, false, L);
    trqDrawTorso(ctx, S, fr, L, ex);
    trqDrawCoatCloth(ctx, view, trqCloth(view, 'abaF'), L.coat, L.coatDeep, L.coatDark, false);
    trqDrawCollar(ctx, S, fr, L);
    trqDrawHead(ctx, S, ex, L, F);
    if (ex && ex.cig && !ex.cig.hand) trqDrawCig(ctx, S, ex, L);
    ctx.restore();
  },
  // na frente: o braço da frente, o cigarro entre os dedos, a fumaça e a palavra no ar
  drawFront(ctx, S, view, env) {
    const ex = view.extra, L = trqL(), s = S.R.s, vis = S.P[PX.vis];
    if (vis < 0.3) return;
    ctx.save(); ctx.globalAlpha = vis;
    trqDrawArm(ctx, S, S.sh, S.eF, S.hF, s, false, L, ex);
    if (ex && ex.cig && ex.cig.hand) trqDrawCig(ctx, S, ex, L);
    trqDrawSmoke(ctx, S, ex);
    if (ex) trqDrawWord(ctx, S, ex, env);
    ctx.restore();
  },
});
