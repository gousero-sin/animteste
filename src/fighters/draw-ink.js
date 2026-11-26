// Desenho do Mestre do Traço. O corpo não tem contorno uniforme: pernas, mangas, túnica e até o rosto são pinceladas, gordas onde
// a mão aperta, finas onde ela solta, e rasgadas pelo pincel seco. Com a tinta acabando, o próprio corpo dele fica falhado: dá para
// ler a barra olhando para o velho. Túnica cor de papel, faixa preta larga, gola cruzada, respingos de tinta na roupa, coque alto
// com grampo vermelho, sobrancelhas caídas e a barba em três mechas com física. HUD: pedra de tinta, fila de escrita e compêndio.
'use strict';

const TRC_WASH = 'rgba(60,56,50,0.24)';
const TRC_BODY_STRIPS = 4, TRC_LEG_W = 13;
const TRC_FOLD = '#6d6a66';        // dobra dentro da massa clara: nunca preta
const TRC_WASH_LINE = '#8a867c';  // o que fica atrás é aguada, não nanquim: só o que é da frente tem preto

// quanto o corpo está falhado: acompanha a tinta (molhado, quase sólido; seco, cheio de buracos)
const trcBodyDry = view => clamp(0.1 + (1 - (view.extra ? view.extra.wet : 1)) * 0.82, 0.08, 0.92);
const trcInkCol = view => (view.flash > 0.25 ? mixHex(TRC_INK, '#ffffff', clamp(view.flash, 0, 0.75)) : TRC_INK);

function trcPoly(ctx, pts, fill, edge, w = 1.6) {
  poly(ctx, pts); ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = w; ctx.stroke(); }
}

// ---------- pernas: duas pinceladas de cada vez, coxa e canela ----------
function trcLeg(ctx, hip, knee, foot, s, f, seed, dry, col, back) {
  // a coxa é pano claro, parte da massa da túnica; o preto do corpo começa no joelho (a canela é uma pincelada só)
  const dx = knee[0] - hip[0], dy = knee[1] - hip[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L * 11 * s, ny = dx / L * 11 * s;
  trcPoly(ctx, [[hip[0] + nx, hip[1] + ny], [knee[0] + nx * 0.8, knee[1] + ny * 0.8], [knee[0] - nx * 0.8, knee[1] - ny * 0.8], [hip[0] - nx, hip[1] - ny]], back ? '#dcd5c1' : TRC_PAPER, null);
  circle(ctx, knee[0], knee[1], 9 * s); ctx.fillStyle = back ? '#dcd5c1' : TRC_PAPER; ctx.fill();
  trcBrush(ctx, [[hip[0] + nx, hip[1] + ny], [knee[0] + nx * 0.8, knee[1] + ny * 0.8]], { w: 2.6 * s, col: TRC_FOLD, dry: dry * 0.5, seed, start: 0.4, end: 0.8, peak: 0.6, strips: 2, step: 12 });
  trcBrush(ctx, [[hip[0] - nx, hip[1] - ny], [knee[0] - nx * 0.8, knee[1] - ny * 0.8]], { w: 2.6 * s, col: TRC_FOLD, dry: dry * 0.5, seed: seed + 1, start: 0.4, end: 0.8, peak: 0.6, strips: 2, step: 12 });
  trcBrush(ctx, [[knee[0], knee[1]], foot], { w: TRC_LEG_W * s, col, dry, seed: seed + 2, start: 1, end: 0.55, peak: 0.12, strips: TRC_BODY_STRIPS, step: 11 });
  // sandália: palha cor de papel com a tira preta; é o que aparece embaixo da barra
  ctx.save();
  ctx.translate(foot[0], Math.min(foot[1], -1));
  const up = foot[1] < -6 ? Math.atan2(foot[1] - knee[1], foot[0] - knee[0]) - f * Math.PI / 2 : 0;
  ctx.rotate(up); ctx.scale(f * s, s);
  trcPoly(ctx, [[-10, -2], [-11, 2], [18, 2], [21, -1], [17, -4], [-4, -5]], back ? '#b9b19a' : TRC_PAPER, col, 1.6);
  ctx.strokeStyle = col; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
  poly(ctx, [[-2, -5], [6, -10]]); ctx.stroke();
  poly(ctx, [[10, -4], [6, -10]]); ctx.stroke();
  ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(1, -8, 9, 4.4, -0.1, 0, TAU); ctx.fill();
  ctx.restore();
}

// ---------- a túnica ----------
// as bordas da saia: de cada fileira, o ponto mais atrás e o mais à frente das duas peças de pano; a barra passa por todas
function trcSkirtEdges(ex, f, shift) {
  if (!ex.skirtB || !ex.skirtB.ready || !ex.skirtF.ready) return null;
  // a peça de trás é a que está mais atrás na barra; cada borda segue uma coluna só, para nunca dar nó
  const end = cl => cl.x[cl.idx(1, cl.rows - 1)];
  let A = ex.skirtB, B = ex.skirtF;
  if (end(A) * f > end(B) * f) { A = ex.skirtF; B = ex.skirtB; }
  const colOf = (cl, sign) => { const r = cl.rows - 1, x0 = cl.x[cl.idx(0, r)], x1 = cl.x[cl.idx(cl.cols - 1, r)]; return (x1 - x0) * f * sign > 0 ? cl.cols - 1 : 0; };
  const ca = colOf(A, -1), cb = colOf(B, 1), rear = [], front = [];
  for (let r = 2; r < A.rows; r++) {
    const i = A.idx(ca, r), j = B.idx(cb, r);
    rear.push([A.x[i] + shift, A.y[i]]); front.push([B.x[j] + shift, B.y[j]]);
  }
  const low = cl => { const i = cl.idx(1, cl.rows - 1); return [cl.x[i] + shift, cl.y[i]]; };
  return { rear, front, hem: [rear[rear.length - 1], low(A), low(B), front[front.length - 1]] };
}
// a massa clara: tronco e saia são uma peça só, sem emenda; o preto só onde tem intenção (gola, faixa, barra)
function trcRobe(ctx, S, view, Fr, env, col) {
  const R = S.R, s = R.s, T = R.torso, ka = Math.max(0.5, Fr.fa), tw = 21 * s, ex = view.extra, shift = view.shakeX || 0;
  const at = (a, b) => trcAt(S, Fr, a, b * ka);
  const dry = trcBodyDry(view), seed = 40;
  const E = ex ? trcSkirtEdges(ex, Fr.f, shift) : null;
  const rear = E ? E.rear : [at(-36 * s, -tw * 1.12)], front = E ? E.front : [at(-38 * s, tw * 1.1)], hem = E ? E.hem : [rear[0], front[0]];
  const backEdge = catmullPts([at(T * 1.0, -tw * 0.84), at(T * 0.5, -tw * 0.98), at(8 * s, -tw * 0.86)].concat(rear), 3);
  const frontEdge = catmullPts([at(T * 1.0, tw * 0.72), at(T * 0.5, tw * 0.9), at(8 * s, tw * 0.8)].concat(front), 3);
  poly(ctx, backEdge.concat(hem, frontEdge.slice().reverse())); ctx.closePath();
  ctx.fillStyle = TRC_PAPER; ctx.fill();
  // aguada nas costas e uma dobra longa, para dar volume sem riscar a massa
  const midH = hem[hem.length >> 1];
  poly(ctx, backEdge.concat(hem.slice(0, (hem.length >> 1) + 1), [at(8 * s, -tw * 0.2), at(T * 0.5, -tw * 0.3), at(T * 0.96, -tw * 0.3)])); ctx.closePath();
  ctx.fillStyle = TRC_WASH; ctx.fill();
  ctx.strokeStyle = 'rgba(60,56,50,0.3)'; ctx.lineWidth = 2.2 * s; ctx.lineCap = 'round';
  poly(ctx, catmullPts([at(2 * s, tw * 0.3), [lerp(S.hip[0], midH[0], 0.6) + Fr.f * 8 * s, lerp(S.hip[1], midH[1], 0.6)], [midH[0] + Fr.f * 12 * s, midH[1] - 4 * s]], 2)); ctx.stroke();
  // os respingos de quem trabalha com nanquim, poucos
  ctx.fillStyle = col;
  for (let i = 0; i < 3; i++) { const p = at(-18 * s - i * 14 * s, (i - 1) * tw * 0.42); circle(ctx, p[0], p[1], (1.1 + i * 0.5) * s); ctx.fill(); }
  // por baixo da gola, a veste escura: a barba branca e o rosto se destacam contra ela
  trcPoly(ctx, [at(T * 1.02, -tw * 0.02), at(T * 1.0, tw * 0.7), at(T * 0.62, tw * 0.86), at(T * 0.58, tw * 0.5)], col, null);
  // o contorno é aguada escura e fino: o preto de verdade fica para a gola, a faixa e as barras
  trcBrush(ctx, backEdge, { w: 3.6 * s, col: '#3c3a3b', dry: dry * 0.6, seed, start: 0.9, end: 0.7, peak: 0.25, strips: 3, step: 14 });
  trcBrush(ctx, frontEdge, { w: 3 * s, col: '#3c3a3b', dry: dry * 0.6, seed: seed + 3, start: 0.6, end: 0.7, peak: 0.25, strips: 3, step: 14 });
  // a barra: uma pincelada seca, é onde o pincel falha de propósito
  trcBrush(ctx, hem, { w: 9 * s, col, dry: Math.max(0.42, dry), seed: seed + 4, start: 0.8, end: 0.5, peak: 0.2, strips: 4, step: 11 });
  // gola cruzada: um traço largo do pescoço até a faixa, e o outro lado curto, por baixo. A barba branca lê contra ele
  trcBrush(ctx, [at(T * 1.05, -tw * 0.08), at(T * 0.78, tw * 0.3), at(T * 0.42, tw * 0.74)], { w: 9.5 * s, col, dry: dry * 0.5, seed: seed + 6, start: 0.9, end: 0.5, peak: 0.12, strips: 3, step: 10 });
  // faixa larga, preta, com a ponta caindo: o último preto do tronco
  trcBrush(ctx, [at(10 * s, -tw * 1.0), at(10 * s, tw * 0.94)], { w: 15 * s, col, dry: dry * 0.5, seed: seed + 8, start: 1, end: 1, peak: 0.1, strips: 3, step: 9 });
  if (ex) {
    if (ex.beltA.ready) trcBrush(ctx, catmullPts(ex.beltA.pts.map(p => [p[0], p[1]]), 2), { w: 6 * s, col, dry: Math.max(dry, 0.3), seed: seed + 10, start: 0.9, end: 0.6, peak: 0.1, strips: 3, step: 10 });
    trcDrawStone(ctx, ex, S);
  }
}

// ---------- braços: a manga larga é um tubo de papel, o pano físico cai dele ----------
// a parte do pano, desenhada aqui: contorno suave a pincel, e a barra mergulhada na tinta, subindo em fios
function trcSleeveCloth(ctx, cl, shift, col, dry, seed, fill, line) {
  if (!cl || !cl.ready) return;
  const left = [], right = [], hem = [];
  for (let r = 0; r < cl.rows; r++) {
    const a = cl.idx(0, r), b = cl.idx(cl.cols - 1, r);
    left.push([cl.x[a] + shift, cl.y[a]]); right.push([cl.x[b] + shift, cl.y[b]]);
  }
  for (let c = 0; c < cl.cols; c++) { const h = cl.idx(c, cl.rows - 1); hem.push([cl.x[h] + shift, cl.y[h]]); }
  const L = catmullPts(left, 2), R = catmullPts(right, 2), H = catmullPts(hem, 2);
  poly(ctx, L.concat(H.slice(1), R.slice().reverse())); ctx.closePath();
  ctx.fillStyle = fill; ctx.fill();
  trcBrush(ctx, L, { w: 3, col: line, dry: dry * 0.5, seed, start: 0.5, end: 0.9, peak: 0.5, strips: 2, step: 14 });
  trcBrush(ctx, R, { w: 3, col: line, dry: dry * 0.5, seed: seed + 1, start: 0.5, end: 0.9, peak: 0.5, strips: 2, step: 14 });
  // a barra mergulhada na tinta: larga, seca nas pontas, é a pincelada da manga
  trcBrush(ctx, H, { w: 8.5, col, dry: Math.max(0.36, dry), seed: seed + 2, start: 0.7, end: 0.6, peak: 0.3, strips: 3, step: 8 });
}
function trcArm(ctx, S, sh, e, h, Fr, s, col, dry, seed, back) {
  const fill = back ? '#dcd5c1' : TRC_PAPER, w0 = 13.5 * s, w1 = 14 * s, cuffU = 0.62;
  const c = [lerp(e[0], h[0], cuffU), lerp(e[1], h[1], cuffU)];
  const seg = (a, b, wa, wb) => {
    const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
    return [[a[0] + nx * wa, a[1] + ny * wa], [b[0] + nx * wb, b[1] + ny * wb], [b[0] - nx * wb, b[1] - ny * wb], [a[0] - nx * wa, a[1] - ny * wa]];
  };
  // pulso: a pele sai de dentro da manga, antes de tudo
  ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.lineWidth = 7.6 * s;
  poly(ctx, [c, h]); ctx.stroke();
  ctx.strokeStyle = '#e3d4b6'; ctx.lineWidth = 4.8 * s;
  poly(ctx, [c, h]); ctx.stroke();
  // o papel, com as duas bordas a pincel, finas: a manga é massa, não contorno
  const up = seg(sh, e, w0, w1), lo = seg(e, c, w1, w1 * 1.04);
  trcPoly(ctx, up, fill, null); trcPoly(ctx, lo, fill, null);
  circle(ctx, e[0], e[1], w1); ctx.fillStyle = fill; ctx.fill();
  const line = back ? TRC_WASH_LINE : TRC_FOLD;
  trcBrush(ctx, catmullPts([up[1], lo[1]], 2), { w: 3 * s, col: line, dry: dry * 0.5, seed, start: 0.6, end: 0.4, peak: 0.3, strips: 2, step: 12 });
  trcBrush(ctx, catmullPts([up[3], up[2], lo[2]], 2), { w: 3.4 * s, col: line, dry: dry * 0.5, seed: seed + 2, start: 0.4, end: 0.5, peak: 0.3, strips: 2, step: 12 });
}
function trcHand(ctx, e, h, s, col) {
  const a = Math.atan2(h[1] - e[1], h[0] - e[0]);
  ctx.save();
  ctx.translate(h[0], h[1]); ctx.rotate(a); ctx.scale(s, s);
  ctx.fillStyle = '#e3d4b6'; ctx.strokeStyle = col; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.roundRect(-5, -6, 11, 12, 4); ctx.fill(); ctx.stroke();
  ctx.lineWidth = 1.1; ctx.lineCap = 'round';
  poly(ctx, [[1.5, -5.4], [1.5, 5.4]]); ctx.stroke();
  ctx.restore();
}

// ---------- cabeça ----------
function trcHairShape(rr) {
  const out = [];
  const tips = [[0.62, -0.66], [0.36, -0.98], [-0.1, -1.1], [-0.6, -0.96], [-0.96, -0.56], [-1.1, -0.1], [-1.18, 0.34], [-0.86, 0.5], [-0.72, 0.16], [-0.46, -0.16], [-0.1, -0.42], [0.34, -0.52]];
  for (const [x, y] of tips) out.push([x + (rr() - 0.5) * 0.04, y + (rr() - 0.5) * 0.04]);
  return out;
}
const TRC_HAIR = trcHairShape(rng(19));
function trcHead(ctx, S, look, view, env, col) {
  const R = S.R, hr = R.hr, H = trcHeadFrame(S), SK = look.skinCol, HA = look.hairCol, ex = view.extra;
  const seed = 70, dry = trcBodyDry(view);
  // pescoço fino de velho
  ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.lineWidth = 11 * R.s;
  poly(ctx, [S.neck, S.head]); ctx.stroke();
  ctx.strokeStyle = SK.base; ctx.lineWidth = 7.5 * R.s;
  poly(ctx, [S.neck, S.head]); ctx.stroke();
  ctx.save();
  const k = Math.max(0.5, H.fa);
  ctx.transform(H.nx * k, H.ny * k, -H.ux, -H.uy, S.head[0], S.head[1]);
  const P = (x, y) => [x * hr, y * hr];
  // grampo atrás do coque, depois o coque alto: a silhueta que se reconhece de longe
  ctx.strokeStyle = TRC_RED; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
  poly(ctx, [P(-0.86, -1.42), P(0.62, -1.28)]); ctx.stroke();
  ctx.fillStyle = TRC_RED; circle(ctx, 0.66 * hr, -1.28 * hr, 3); ctx.fill();
  ctx.fillStyle = HA.hair; ctx.strokeStyle = col; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.ellipse(-0.14 * hr, -1.36 * hr, 0.4 * hr, 0.44 * hr, -0.1, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = HA.shade; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(-0.14 * hr, -1.36 * hr, 0.22 * hr, 0.5, 3.4); ctx.stroke();
  ctx.strokeStyle = col; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
  poly(ctx, [P(-0.54, -1.02), P(0.26, -0.98)]); ctx.stroke();
  // rosto magro, comprido
  trcPoly(ctx, [P(-0.82, -0.3), P(-0.56, -0.86), P(0.14, -0.98), P(0.72, -0.72), P(0.94, -0.22), P(1.08, 0.08), P(0.9, 0.3), P(0.82, 0.6), P(0.5, 0.96), P(0.04, 0.92), P(-0.44, 0.62), P(-0.78, 0.2)], SK.base, null);
  trcPoly(ctx, [P(-0.76, 0.14), P(-0.44, 0.58), P(-0.14, 0.8), P(-0.2, 0.3), P(-0.5, -0.1), P(-0.8, -0.2)], SK.shade, null);
  // cabelo branco, puxado para o coque
  trcPoly(ctx, TRC_HAIR.map(p => P(p[0], p[1])), HA.hair, col, 1.6);
  ctx.strokeStyle = HA.shade; ctx.lineWidth = 1.5; ctx.lineCap = 'round';
  poly(ctx, [P(0.2, -0.6), P(-0.3, -0.92)]); ctx.stroke();
  poly(ctx, [P(-0.2, -0.3), P(-0.7, -0.74)]); ctx.stroke();
  poly(ctx, [P(-0.6, 0.1), P(-0.94, -0.3)]); ctx.stroke();
  // contorno do rosto a pincel: testa, nariz grande e queixo, um gesto só
  trcBrush(ctx, [P(0.5, -0.86), P(0.78, -0.58), P(0.96, -0.2), P(1.2, 0.14), P(0.92, 0.28), P(0.86, 0.6), P(0.52, 0.98)], { w: 5, col, dry: dry * 0.5, seed, start: 0.5, end: 0.4, peak: 0.45, strips: 3, step: 3 });
  // sobrancelha branca e comprida, caindo; olho de quem aperta a vista; rugas
  ctx.strokeStyle = col; ctx.lineWidth = 2.4;
  poly(ctx, [P(0.34, -0.14), P(0.62, -0.2), P(0.84, -0.14)]); ctx.stroke();
  const blink = Math.sin(env.time * 0.7 + 1.4) > 0.985;
  if (!blink) { ctx.fillStyle = col; circle(ctx, 0.62 * hr, -0.1 * hr, 1.8); ctx.fill(); }
  ctx.strokeStyle = HA.base; ctx.lineWidth = 4.8; ctx.lineCap = 'round';
  poly(ctx, [P(0.22, -0.42), P(0.56, -0.48), P(0.92, -0.34), P(1.06, -0.1)]); ctx.stroke();
  ctx.strokeStyle = col; ctx.lineWidth = 1.2;
  poly(ctx, [P(0.2, -0.47), P(0.56, -0.54), P(0.94, -0.42), P(1.1, -0.16)]); ctx.stroke();
  poly(ctx, [P(0.3, -0.64), P(0.62, -0.7)]); ctx.stroke();
  poly(ctx, [P(0.34, 0.16), P(0.46, 0.34)]); ctx.stroke();
  // bigode caído
  ctx.strokeStyle = HA.base; ctx.lineWidth = 4.2;
  poly(ctx, [P(0.94, 0.3), P(0.62, 0.42), P(0.36, 0.72)]); ctx.stroke();
  ctx.strokeStyle = col; ctx.lineWidth = 1.1;
  poly(ctx, [P(0.96, 0.38), P(0.64, 0.5), P(0.42, 0.82)]); ctx.stroke();
  ctx.restore();
  // barba: três mechas com física, brancas com a borda em nanquim (fora do referencial da cabeça)
  if (ex) {
    for (let pass = 0; pass < 2; pass++) {
      for (const r of ex.beard) {
        if (!r.ready) continue;
        const pts = catmullPts(r.pts.map(p => [p[0], p[1]]), 2);
        ctx.fillStyle = pass ? HA.base : col;
        taper(ctx, pts, pass ? 10 : 13, pass ? 1.4 : 3); ctx.fill();
      }
    }
    for (const r of [ex.bunA, ex.bunB]) {
      if (!r.ready) continue;
      const pts = catmullPts(r.pts.map(p => [p[0], p[1]]), 2);
      ctx.fillStyle = col; taper(ctx, pts, 3, 1.4); ctx.fill();
    }
  }
}

Object.assign(CHAR_DEFS.ink.look, {
  attach: trcAttach,
  // rótulo: o que mais importa agora
  hudLabel(M, F) {
    if (F.trcInk === undefined) return null;
    const g = trcFormed(F.trcQueue);
    if (g) return { text: `${g.ch} ${g.name.toUpperCase()}: CARIMBE!`, color: '#ff8a70' };
    if (F.trcInk < TRC_DRY) return { text: 'PINCEL SECO', color: '#d8cfba' };
    return { text: `TINTA ${Math.round(F.trcInk)}`, color: '#ece5d2' };
  },
  // pedra de tinta (barra), a fila de escrita e o compêndio: cada ideograma acende conforme a fila chega perto da fórmula
  hudDraw(ctx, M, F, B) {
    if (F.trcInk === undefined) return;
    const K = B.K, w = B.w, h = 8 * K, y = B.y + B.h + 6 * K, x = B.x, left = B.side === 0;
    ctx.save();
    // a tinta: tira cor de papel logo abaixo do medidor, com a marca do pincel seco
    ctx.fillStyle = 'rgba(10,8,8,0.82)'; ctx.fillRect(x - 3 * K, y - 2 * K, w + 6 * K, h + 4 * K);
    ctx.fillStyle = 'rgba(236,229,210,0.14)'; ctx.fillRect(x, y, w, h);
    const fw = w * clamp(F.trcInk / TRC_INK_MAX, 0, 1), dry = F.trcInk < TRC_DRY;
    ctx.fillStyle = dry ? '#8a8378' : '#ece5d2';
    if (left) ctx.fillRect(x, y, fw, h); else ctx.fillRect(x + w - fw, y, fw, h);
    // falhas de pincel seco na própria barra
    if (dry) {
      ctx.fillStyle = 'rgba(10,8,8,0.9)';
      for (let i = 0; i < 9; i++) { const gx = left ? x + fw * (i + 0.5) / 9 : x + w - fw * (i + 0.5) / 9; ctx.fillRect(gx, y + (i % 3) * h * 0.3, 2 * K, h * 0.34); }
    }
    const dx = left ? x + w * TRC_DRY / TRC_INK_MAX : x + w - w * TRC_DRY / TRC_INK_MAX;
    ctx.fillStyle = TRC_RED; ctx.fillRect(dx - 1 * K, y, 2 * K, h);
    // a fila: três casas de papel com o traço escrito, acima do rótulo do medidor
    const bs = 27 * K, yq = B.y - 36 * K - bs, q = F.trcQueue;
    const X = i => (left ? x + i * (bs + 3 * K) : x + w - bs - i * (bs + 3 * K));
    const formed = trcFormed(q);
    ctx.fillStyle = 'rgba(10,8,8,0.62)';
    if (left) ctx.fillRect(x - 3 * K, yq - 3 * K, 3 * (bs + 3 * K) + 8 * (19 * K) + 12 * K, bs + 6 * K);
    else ctx.fillRect(x + w + 3 * K - (3 * (bs + 3 * K) + 8 * (19 * K) + 12 * K), yq - 3 * K, 3 * (bs + 3 * K) + 8 * (19 * K) + 12 * K, bs + 6 * K);
    for (let i = 0; i < 3; i++) {
      const bx = X(i);
      ctx.fillStyle = formed ? '#f7ddc8' : '#ece5d2'; ctx.fillRect(bx, yq, bs, bs);
      ctx.strokeStyle = formed ? TRC_RED : TRC_INK; ctx.lineWidth = 1.6 * K; ctx.strokeRect(bx, yq, bs, bs);
      if (i < q.length) trcDrawGlyph(ctx, TRC_KIND_KEY[q[i]], bx + bs / 2, yq + bs / 2, bs * 0.38, { col: TRC_INK, w: 4.6 * K, seed: 3 + i, dry: 0 });
    }
    // o compêndio: apagado, aceso conforme o progresso, vermelho quando pronto
    const gs = 19 * K, x0 = left ? x + 3 * (bs + 3 * K) + 6 * K : x + w - 3 * (bs + 3 * K) - 6 * K - gs;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = `${Math.round(gs * 0.98)}px ${GLYPH_FONT}`;
    TRC_GLYPHS.forEach((g, i) => {
      const gx = left ? x0 + i * gs : x0 - i * gs, gy = yq + bs / 2;
      const p = trcProgress(q, g);
      if (p >= 3) { ctx.fillStyle = TRC_RED; ctx.fillRect(gx, gy - gs / 2, gs - 1 * K, gs); }
      ctx.fillStyle = p >= 3 ? '#fff4d2' : p === 2 ? '#ffb48a' : p === 1 ? '#ece5d2' : 'rgba(236,229,210,0.34)';
      ctx.fillText(g.ch, gx + gs / 2 - 0.5 * K, gy + 0.5 * K);
    });
    ctx.restore();
  },
  // sobre o corpo (o boneco fino do motor fica todo coberto): o braço de trás em aguada, pernas, a túnica inteira, cabeça e o pincel
  drawBody(ctx, S, view, env) {
    const R = S.R, s = R.s, f = Math.sign(S.face) || 1, Fr = trcFrame(S), vis = S.P[PX.vis], col = trcInkCol(view), dry = trcBodyDry(view), ex = view.extra;
    ctx.save();
    ctx.globalAlpha = vis;
    if (ex && ex.sleeveB) {
      trcArm(ctx, S, S.sh, S.eB, S.hB, Fr, s, col, dry, 90, true);
      trcHand(ctx, S.eB, S.hB, s, col);
      trcSleeveCloth(ctx, ex.sleeveB, view.shakeX || 0, TRC_WASH_LINE, dry, 97, '#dcd5c1', TRC_WASH_LINE);
      if (Math.round(S.P[PX.nk]) === 1) {
        const a = Math.atan2(S.hB[1] - S.eB[1], S.hB[0] - S.eB[0]) - Math.PI / 2;
        trcDrawSeal(ctx, S.hB[0] + Math.cos(a + Math.PI / 2) * 7 * s, S.hB[1] + Math.sin(a + Math.PI / 2) * 7 * s, a, s);
      }
    }
    trcLeg(ctx, S.hip, S.kB, S.fB, s, f, 11, dry, col, true);
    trcLeg(ctx, S.hip, S.kF, S.fF, s, f, 17, dry, col, false);
    trcRobe(ctx, S, view, Fr, env, col);
    trcHead(ctx, S, this, view, env, col);
    trcDrawBrush(ctx, S, view, env);
    ctx.restore();
  },
  // na frente: a manga enorme e a mão que segura o pincel
  drawFront(ctx, S, view, env) {
    const ex = view.extra, vis = S.P[PX.vis], col = trcInkCol(view);
    if (!ex || !ex.sleeveF) return;
    const s = S.R.s, Fr = trcFrame(S), dry = trcBodyDry(view), seed = 110;
    ctx.save();
    ctx.globalAlpha = vis;
    trcArm(ctx, S, S.sh, S.eF, S.hF, Fr, s, col, dry, seed, false);
    ctx.restore();
    ctx.save();
    ctx.globalAlpha = vis;
    trcHand(ctx, S.eF, S.hF, s, col);
    trcSleeveCloth(ctx, ex.sleeveF, view.shakeX || 0, col, dry, seed + 7, TRC_PAPER, TRC_FOLD);
    ctx.restore();
  },
});
