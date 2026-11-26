// Desenho do Chama-Maré: um caranguejo do tamanho de gente, de frente em três quartos. Carapaça larga laranja-queimada com
// pintas e espinhos na borda, juntas em azul-mangue; quatro pares de patas (as duas da simulação e mais três de enfeite que
// andam por fase); a garra GIGANTE no braço da frente (palma laranja, dedos creme com dentes e ponta escura; `aux` abre) e a
// pequena no de trás (`nk`); dois olhos em hastes compridas que olham cada um para um lado; a boca com as placas que
// mastigam e as bolhas. Nas costas, a casca da vez: búzio espiralado (alto, creme com faixas marrons, boca rosada),
// capacete enferrujado (cúpula de ferro com aba, rebites e ferrugem) ou concha chata (leque de costelas, madrepérola). A casca
// racha conforme perde vida. Sem casca, aparece a barriga mole enrolada, rosada. Da casca pendem fiapos de alga e uma linha
// de pesca com boia. HUD: ícone da casca com a vida dela e a seta da próxima. A casca no chão (com a onda pequena que a
// traz) é desenhada por crbDrawDrop, que fx/crab.js chama por quadro.
'use strict';

function crbPoly(ctx, pts, fill, edge, w = 2) {
  poly(ctx, pts); ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = w; ctx.stroke(); }
}
const crbMix = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
function crbNorm(a, b, w) { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; return [-dy / L * w, dx / L * w]; }
// segmento de pata/braço: casco afinando, contorno de tinta e um risco de brilho
function crbSeg(ctx, a, b, w0, w1, col, hi, ink) {
  const n0 = crbNorm(a, b, w0), n1 = crbNorm(a, b, w1);
  const pts = [[a[0] + n0[0], a[1] + n0[1]], [b[0] + n1[0], b[1] + n1[1]], [b[0] - n1[0], b[1] - n1[1]], [a[0] - n0[0], a[1] - n0[1]]];
  ctx.fillStyle = ink; circle(ctx, a[0], a[1], w0 + 1.8); ctx.fill(); circle(ctx, b[0], b[1], w1 + 1.8); ctx.fill();
  crbPoly(ctx, pts, null, ink, 3.4);
  ctx.fillStyle = col; circle(ctx, a[0], a[1], w0); ctx.fill(); circle(ctx, b[0], b[1], w1); ctx.fill();
  crbPoly(ctx, pts, col, null);
  if (hi) {
    ctx.strokeStyle = hi; ctx.lineWidth = Math.max(1.2, w1 * 0.45); ctx.lineCap = 'round';
    const p = crbMix(a, b, 0.2), q = crbMix(a, b, 0.75);
    poly(ctx, [[p[0] - n0[0] * 0.45, p[1] - n0[1] * 0.45], [q[0] - n1[0] * 0.45, q[1] - n1[1] * 0.45]]); ctx.stroke();
  }
}
function crbJoint(ctx, p, r, L) {
  ctx.fillStyle = L.ink; circle(ctx, p[0], p[1], r + 1.8); ctx.fill();
  ctx.fillStyle = L.joint.base; circle(ctx, p[0], p[1], r); ctx.fill();
  ctx.fillStyle = L.joint.hi; circle(ctx, p[0] - r * 0.3, p[1] - r * 0.3, r * 0.35); ctx.fill();
}
// espinhos curtos ao longo de um segmento (patas e braço)
function crbSpines(ctx, a, b, n, len, side, ink) {
  ctx.strokeStyle = ink; ctx.lineWidth = 2; ctx.lineCap = 'round';
  const nv = crbNorm(a, b, 1);
  for (let i = 1; i <= n; i++) {
    const p = crbMix(a, b, i / (n + 1)), q = [p[0] + nv[0] * side * len + (b[0] - a[0]) * 0.06, p[1] + nv[1] * side * len + (b[1] - a[1]) * 0.06];
    poly(ctx, [p, q]); ctx.stroke();
  }
}

// ---------- pata: coxa grossa, junta azul, canela que afina até a ponta escura ----------
function crbLegDraw(ctx, hip, knee, foot, s, L, back) {
  const C = back ? L.shell.shade : L.shell.base, hi = back ? null : L.shell.hi;
  const ankle = crbMix(knee, foot, 0.72);
  crbSeg(ctx, hip, knee, 10.5 * s, 8.4 * s, C, hi, L.ink);
  crbSeg(ctx, knee, ankle, 8 * s, 5.4 * s, C, hi, L.ink);
  // a ponta (dáctilo): um espinho escuro
  const n = crbNorm(ankle, foot, 4.2 * s);
  crbPoly(ctx, [[ankle[0] + n[0], ankle[1] + n[1]], [foot[0], foot[1]], [ankle[0] - n[0], ankle[1] - n[1]]], L.claw.tip, L.ink, 2);
  crbSpines(ctx, knee, ankle, 2, 6 * s, -1, L.ink);
  crbJoint(ctx, knee, 5.2 * s, L);
}
// as patas de enfeite: três a mais, que andam de banda por fase (no ar, encolhem)
function crbExtraLegs(ctx, S, Fr, ex, L, front) {
  const s = S.R.s, T = S.R.torso, tw = S.R.tw, f = Fr.f;
  const air = clamp(-Math.max(S.fF[1], S.fB[1]) / 30, 0, 1), ph = ex ? ex.walkPh : 0, nerv = ex ? ex.nervous : 0;
  const set = front ? [[0.16, 1.05, 54, 0], [0.32, 0.9, 30, 2.1]] : [[0.24, -1.0, -40, 4.2]];
  for (const [a, b, dx, off] of set) {
    const root = crbBodyAt(S, Fr, T * a, tw * b);
    const lift = Math.max(0, Math.sin(ph + off)) * (14 + nerv * 8) * s, shift = Math.cos(ph + off) * 9 * s;
    const ground = [S.hip[0] + f * (dx * s + shift), -lift];
    const tuck = [root[0] + f * (dx > 0 ? 24 : -20) * s, root[1] + 22 * s];
    const tip = crbMix(ground, tuck, air);
    const knee = [lerp(root[0], tip[0], 0.45) + f * (dx > 0 ? 10 : -10) * s, Math.min(root[1], tip[1]) - (20 - air * 10) * s];
    crbLegDraw(ctx, root, knee, tip, s * 0.8, L, !front);
  }
}

// ---------- garra: palma, dedo fixo, dedo que abre (`open`), dentes, ponta escura ----------
function crbSmooth(ctx, pts, fill, edge, w) { crbPoly(ctx, catmullPts(pts.concat([pts[0]]), 3), fill, edge, w); }
function crbClawDraw(ctx, wrist, tip, open, f, L, small, t) {
  const dx = tip[0] - wrist[0], dy = tip[1] - wrist[1], len = Math.hypot(dx, dy);
  if (len < 4) return;
  const ink = L.ink, lw = small ? 2.4 : 3.6;
  ctx.save();
  ctx.translate(wrist[0], wrist[1]); ctx.rotate(Math.atan2(dy, dx)); ctx.scale(1, f);
  const P = len, H = small ? P * 0.4 : P * 0.46;
  // dedo fixo (de baixo): longo, curvo para cima na ponta, com dentes
  const fixed = [[P * 0.56, -H * 0.12], [P * 0.84, -H * 0.06], [P * 1.02, -H * 0.16], [P * 1.0, H * 0.06], [P * 0.84, H * 0.36], [P * 0.56, H * 0.6]];
  crbSmooth(ctx, fixed, L.claw.base, ink, lw * 0.8);
  crbPoly(ctx, [[P * 0.9, -H * 0.06], [P * 1.02, -H * 0.16], [P * 0.98, H * 0.08]], L.claw.tip, null);
  // palma (própodo): grande e redonda, laranja por cima, creme por baixo
  const palm = [[-P * 0.08, -H * 0.5], [P * 0.16, -H * 0.98], [P * 0.46, -H * 1.04], [P * 0.66, -H * 0.62], [P * 0.68, H * 0.3], [P * 0.46, H * 0.86], [P * 0.12, H * 0.82], [-P * 0.1, H * 0.4]];
  crbSmooth(ctx, palm, small ? L.shell.shade : L.shell.base, ink, lw);
  ctx.save(); poly(ctx, catmullPts(palm.concat([palm[0]]), 3)); ctx.closePath(); ctx.clip();
  ctx.fillStyle = L.claw.base; ctx.beginPath(); ctx.ellipse(P * 0.3, H * 0.75, P * 0.5, H * 0.62, 0, 0, TAU); ctx.fill();
  if (!small) {
    ctx.fillStyle = L.shell.dot;
    for (const [u, v, r] of [[0.18, -0.5, 0.07], [0.36, -0.72, 0.055], [0.5, -0.36, 0.065], [0.3, -0.24, 0.045], [0.08, -0.12, 0.04]]) { circle(ctx, P * u, H * v, P * r); ctx.fill(); }
    ctx.strokeStyle = L.shell.hi; ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(P * 0.3, -H * 0.05, H * 0.72, -2.7, -1.7); ctx.stroke();
  }
  ctx.restore();
  // dedo móvel (de cima): gira na junta de cima da palma e fecha sobre o fixo
  const ang = -clamp(open, 0, 1) * (small ? 0.8 : 0.7);
  ctx.save();
  ctx.translate(P * 0.58, -H * 0.5); ctx.rotate(ang);
  const mv = [[0, -H * 0.3], [P * 0.22, -H * 0.36], [P * 0.4, -H * 0.12], [P * 0.46, H * 0.16], [P * 0.36, H * 0.22], [P * 0.18, H * 0.2], [0, H * 0.3]];
  crbSmooth(ctx, mv, L.claw.base, ink, lw * 0.8);
  crbPoly(ctx, [[P * 0.38, -H * 0.06], [P * 0.46, H * 0.16], [P * 0.34, H * 0.16]], L.claw.tip, null);
  if (!small) {
    ctx.fillStyle = ink;
    for (let i = 1; i <= 4; i++) crbPoly(ctx, [[P * 0.07 * i - 2, H * 0.2], [P * 0.07 * i, H * 0.32], [P * 0.07 * i + 2, H * 0.2]], ink, null);
    ctx.strokeStyle = L.claw.hi; ctx.lineWidth = 1.8; poly(ctx, [[P * 0.06, -H * 0.18], [P * 0.3, -H * 0.2]]); ctx.stroke();
  }
  ctx.restore();
  // dentes do dedo fixo
  if (!small) {
    ctx.fillStyle = ink;
    for (let i = 0; i < 5; i++) { const x = P * 0.6 + (P * 0.32) * (i + 0.5) / 5; crbPoly(ctx, [[x - 2.4, -H * 0.04], [x, -H * 0.18], [x + 2.4, -H * 0.04]], ink, null); }
    ctx.strokeStyle = L.claw.hi; ctx.lineWidth = 2; ctx.lineCap = 'round';
    poly(ctx, [[P * 0.66, H * 0.4], [P * 0.88, H * 0.18]]); ctx.stroke();
  }
  ctx.restore();
  void t;
}
// braço: dois segmentos laranja e a junta azul; a garra na ponta
function crbArmDraw(ctx, S, e, h, tip, open, L, small, t) {
  const s = S.R.s, f = Math.sign(S.face) || 1, C = small ? L.shell.shade : L.shell.base;
  crbSeg(ctx, S.sh, e, (small ? 6 : 8.4) * s, (small ? 5 : 7.4) * s, C, small ? null : L.shell.hi, L.ink);
  crbSeg(ctx, e, h, (small ? 5 : 7.6) * s, (small ? 4.4 : 7) * s, C, small ? null : L.shell.hi, L.ink);
  if (!small) crbSpines(ctx, e, h, 3, 6 * s, -1, L.ink);
  crbJoint(ctx, e, (small ? 4 : 5.6) * s, L);
  crbClawDraw(ctx, h, tip, open, f, L, small, t);
}

// ---------- carapaça: escudo largo de frente em três quartos (cobre a cabeça: os olhos saem da borda de cima) ----------
function crbCarapace(ctx, S, Fr, L, ex) {
  const T = S.R.torso, tw = S.R.tw, s = S.R.s, hr = S.R.hr;
  const at = (a, b) => crbBodyAt(S, Fr, a, b);
  const ac = T * 0.74, ra = T * 0.62 + hr * 0.8, bc = tw * 0.18, rb = tw * 2.05;
  // borda: elipse achatada, mais reta embaixo, com os dentes laterais da frente
  const rim = [];
  for (let i = 0; i < 28; i++) {
    const th = i / 28 * TAU, c = Math.cos(th), sn = Math.sin(th);
    const flat = sn < 0 ? 0.78 : 1, tooth = sn > 0.05 && Math.abs(c) > 0.55 && i % 2 === 0 ? 1.08 : 1;
    rim.push(at(ac + ra * sn * flat, bc + rb * c * tooth));
  }
  const sm = catmullPts(rim.concat([rim[0]]), 2);
  crbPoly(ctx, sm, L.shell.base, L.ink, 3.8);
  // sombra de baixo e das costas
  ctx.save(); poly(ctx, sm); ctx.closePath(); ctx.clip();
  const sh = [];
  for (let i = 0; i <= 14; i++) { const th = Math.PI + i / 14 * Math.PI; sh.push(at(ac + ra * Math.sin(th) * 0.78 + T * 0.1, bc + rb * Math.cos(th) * 1.1)); }
  crbPoly(ctx, sh.concat([at(ac - ra * 0.2, bc - rb * 1.2)]), L.shell.shade, null);
  crbPoly(ctx, [at(ac + ra, bc - rb * 1.1), at(ac - ra, bc - rb * 1.1), at(ac - ra, bc - rb * 0.62), at(ac + ra, bc - rb * 0.72)], L.shell.shade, null);
  ctx.restore();
  // os sulcos (o H dos caranguejos) e as pintas
  ctx.strokeStyle = L.shell.rust; ctx.lineWidth = 2.4 * s; ctx.lineCap = 'round';
  poly(ctx, catmullPts([at(ac + ra * 0.5, bc - rb * 0.35), at(ac + ra * 0.1, bc - rb * 0.15), at(ac - ra * 0.45, bc - rb * 0.3)], 3)); ctx.stroke();
  poly(ctx, catmullPts([at(ac + ra * 0.5, bc + rb * 0.35), at(ac + ra * 0.1, bc + rb * 0.15), at(ac - ra * 0.45, bc + rb * 0.3)], 3)); ctx.stroke();
  poly(ctx, [at(ac + ra * 0.1, bc - rb * 0.15), at(ac + ra * 0.1, bc + rb * 0.15)]); ctx.stroke();
  ctx.fillStyle = L.shell.dot;
  for (const [a, b, r] of [[0.4, 0.6, 3.4], [0.2, 0.9, 2.4], [-0.1, 0.7, 3], [-0.3, 0.3, 2.2], [0.3, -0.6, 2.4], [-0.2, -0.7, 2.8], [0.55, -0.2, 2]]) { const p = at(ac + ra * a, bc + rb * b); circle(ctx, p[0], p[1], r * s); ctx.fill(); }
  // brilho da borda de cima
  ctx.strokeStyle = L.shell.hi; ctx.lineWidth = 3.4 * s;
  poly(ctx, catmullPts([at(ac + ra * 0.8, bc + rb * 0.1), at(ac + ra * 0.62, bc + rb * 0.62), at(ac + ra * 0.3, bc + rb * 0.92)], 3)); ctx.stroke();
  void ex;
}
// cabeça: a frente da carapaça, no alto: as órbitas dos olhos, as antenas e as peças da boca que mastigam o ar
function crbHeadDraw(ctx, S, Fr, L, ex, t) {
  const H = S.head, hr = S.R.hr, s = S.R.s, f = Fr.f;
  const mx = H[0] + f * hr * 0.55, my = H[1] + hr * 0.75;
  // a placa da boca
  crbPoly(ctx, [[mx - f * 10 * s, my - 8 * s], [mx + f * 9 * s, my - 8 * s], [mx + f * 8 * s, my + 9 * s], [mx - f * 8 * s, my + 9 * s]], L.shell.shade, L.ink, 2);
  const chew = Math.sin(t * 9 + (ex ? ex.t * 0.2 : 0)) * 0.5 + 0.5;
  for (const side of [-1, 1]) {
    const ox = side * (2 + chew * 2.4) * s;
    crbPoly(ctx, [[mx + ox, my - 6 * s], [mx + ox + side * 6 * s, my - 3 * s], [mx + ox + side * 5 * s, my + 8 * s], [mx + ox, my + 9 * s]], L.claw.base, L.ink, 1.6);
  }
  ctx.strokeStyle = L.ink; ctx.lineWidth = 1.3; ctx.lineCap = 'round';
  for (let i = 0; i < 5; i++) { poly(ctx, [[mx - 5 + i * 2.5, my + 9 * s], [mx - 6 + i * 3 + f * 2, my + 15 * s]]); ctx.stroke(); }
  // antenas curtas entre os olhos
  ctx.lineWidth = 1.8;
  for (const k of [-0.1, 0.2]) { const r = [H[0] + f * hr * 0.3, H[1]]; poly(ctx, [r, [r[0] + f * hr * (1 + k), r[1] - hr * (0.5 - k)]]); ctx.stroke(); }
}
// hastes e olhos: hastes creme grossas; olho branco grande com a pupila preta olhando para um lado
function crbStalksDraw(ctx, ex, S, L) {
  if (!ex || !ex.stalks[0].ready) return;
  const s = S.R.s;
  for (let i = 0; i < 2; i++) {
    const pts = ex.stalks[i].pts.map(p => [p[0], p[1]]), sm = catmullPts(pts, 3);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.strokeStyle = L.ink; ctx.lineWidth = 9.4 * s; poly(ctx, sm); ctx.stroke();
    ctx.strokeStyle = i ? L.claw.base : L.claw.shade; ctx.lineWidth = 5.8 * s; poly(ctx, sm); ctx.stroke();
    // anéis na haste
    ctx.strokeStyle = L.shell.base; ctx.lineWidth = 2;
    for (const u of [0.3, 0.6]) { const p = crbMix(pts[0], pts[pts.length - 1], u); circle(ctx, p[0], p[1], 2.8 * s); ctx.stroke(); }
    const e = pts[pts.length - 1], r = 9 * s, bl = 1 - (ex.blink || 0) * 0.85;
    ctx.fillStyle = L.ink; ctx.beginPath(); ctx.ellipse(e[0], e[1], r + 2.2, (r + 2.2) * Math.max(0.3, bl), 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#fbf6e8'; ctx.beginPath(); ctx.ellipse(e[0], e[1], r, r * Math.max(0.2, bl), 0, 0, TAU); ctx.fill();
    if (bl > 0.5) {
      const a = ex.look[i], px = e[0] + Math.cos(a) * r * 0.42, py = e[1] + Math.sin(a) * r * 0.42;
      ctx.fillStyle = '#14100c'; circle(ctx, px, py, r * 0.52); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.95)'; circle(ctx, px - r * 0.18, py - r * 0.2, r * 0.17); ctx.fill();
    } else { ctx.strokeStyle = L.ink; ctx.lineWidth = 2; poly(ctx, [[e[0] - r, e[1]], [e[0] + r, e[1]]]); ctx.stroke(); }
  }
}
// bolhas da boca: só as que estão na frente do rosto
function crbBubblesDraw(ctx, ex, s) {
  if (!ex || !ex.bubbles.ready) return;
  for (const q of ex.bubbles.items) {
    if (q.depth < -0.2) continue;
    const r = (2.4 + (q.i % 3) * 1.2) * s;
    ctx.strokeStyle = 'rgba(29,15,8,0.8)'; ctx.lineWidth = 1.4; circle(ctx, q.x, q.y - (q.i * 3), r + 0.6); ctx.stroke();
    ctx.fillStyle = 'rgba(220,240,250,0.55)'; circle(ctx, q.x, q.y - (q.i * 3), r); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.9)'; circle(ctx, q.x - r * 0.35, q.y - (q.i * 3) - r * 0.35, r * 0.3); ctx.fill();
  }
}

// ---------- as cascas ----------
// local: x para as costas, y para baixo (0,0 encostado nas costas); `sc` escala; hpK racha
function crbShellPath(ctx, kind, sc, L, hpK, t) {
  const ink = L.ink, P = L.pearl;
  if (kind === 1) {
    // búzio: um cone em espiral (a volta grande embaixo, as voltas afinando até a ponta), faixas marrons, nós no ombro de
    // cada volta e a boca rosada de lábio largo virada para o corpo
    const out = [[2, 18], [26, 22], [46, 12], [56, -8], [54, -30], [48, -50], [42, -68], [37, -84], [34, -96], [29, -86], [22, -72], [12, -54], [0, -34], [-8, -14], [-6, 6]];
    const pts = catmullPts(out.map(([x, y]) => [x * sc, y * sc]).concat([[out[0][0] * sc, out[0][1] * sc]]), 3);
    crbPoly(ctx, pts, '#efe2c6', ink, 3.4);
    ctx.save(); poly(ctx, pts); ctx.closePath(); ctx.clip();
    // sombra do lado de baixo das voltas
    ctx.fillStyle = 'rgba(140,100,60,0.35)';
    ctx.beginPath(); ctx.ellipse(40 * sc, 6 * sc, 26 * sc, 18 * sc, -0.3, 0, TAU); ctx.fill();
    // as costuras da espiral e as faixas marrons entre elas
    const sut = [[[-4, -30], [24, -24], [56, -32]], [[8, -52], [30, -46], [50, -52]], [[19, -70], [32, -66], [44, -70]], [[27, -84], [34, -82], [39, -85]]];
    for (let i = 0; i < sut.length; i++) {
      const c = catmullPts(sut[i].map(([x, y]) => [x * sc, y * sc]), 4);
      ctx.strokeStyle = '#8a5a3a'; ctx.lineWidth = Math.max(2, (5 - i) * sc * 0.9);
      ctx.setLineDash([6 * sc, 5 * sc]); poly(ctx, c.map(p => [p[0], p[1] + 8 * sc * (1 - i * 0.18)])); ctx.stroke(); ctx.setLineDash([]);
      ctx.strokeStyle = ink; ctx.lineWidth = 2.4; poly(ctx, c); ctx.stroke();
    }
    ctx.strokeStyle = '#8a5a3a'; ctx.lineWidth = Math.max(2, 5 * sc);
    ctx.setLineDash([7 * sc, 6 * sc]); ctx.beginPath(); ctx.moveTo(-2 * sc, -6 * sc); ctx.quadraticCurveTo(30 * sc, 4 * sc, 54 * sc, -10 * sc); ctx.stroke(); ctx.setLineDash([]);
    ctx.restore();
    // nós no ombro de cada volta
    for (const [x, y, r] of [[8, -36, 4], [22, -30, 4.6], [38, -30, 4.6], [52, -36, 4], [16, -56, 3.2], [30, -50, 3.4], [44, -56, 3]]) {
      ctx.fillStyle = ink; circle(ctx, x * sc, y * sc, r * sc + 1.6); ctx.fill();
      ctx.fillStyle = P.base; circle(ctx, x * sc, y * sc, r * sc); ctx.fill();
    }
    // a boca: lábio creme largo e o fundo rosado, virada para as costas dele
    ctx.fillStyle = ink; ctx.beginPath(); ctx.ellipse(10 * sc, 4 * sc, 16 * sc, 20 * sc, 0.35, 0, TAU); ctx.fill();
    ctx.fillStyle = P.base; ctx.beginPath(); ctx.ellipse(10 * sc, 4 * sc, 13.5 * sc, 17.5 * sc, 0.35, 0, TAU); ctx.fill();
    ctx.fillStyle = P.pink; ctx.beginPath(); ctx.ellipse(9 * sc, 5 * sc, 9.5 * sc, 13 * sc, 0.35, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(150,50,50,0.35)'; ctx.beginPath(); ctx.ellipse(7 * sc, 7 * sc, 4.5 * sc, 8 * sc, 0.35, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(34 * sc, -6 * sc); ctx.quadraticCurveTo(46 * sc, -20 * sc, 46 * sc, -40 * sc); ctx.stroke();
  } else if (kind === 2) {
    // capacete: cúpula de ferro com aba larga, rebites, um amassado e ferrugem
    const I = L.iron;
    ctx.fillStyle = ink; ctx.beginPath(); ctx.ellipse(26 * sc, -2 * sc, 40 * sc + 2.4, 9 * sc + 2.4, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = I.shade; ctx.beginPath(); ctx.ellipse(26 * sc, -2 * sc, 40 * sc, 9 * sc, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = ink; ctx.beginPath(); ctx.ellipse(26 * sc, -6 * sc, 31 * sc + 2.6, 34 * sc + 2.6, 0, Math.PI, TAU); ctx.closePath(); ctx.fill();
    const g = ctx.createLinearGradient(0, -40 * sc, 50 * sc, 0);
    g.addColorStop(0, I.hi); g.addColorStop(0.5, I.base); g.addColorStop(1, I.shade);
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(26 * sc, -6 * sc, 31 * sc, 34 * sc, 0, Math.PI, TAU); ctx.closePath(); ctx.fill();
    // ferrugem em manchas e o amassado
    ctx.fillStyle = I.rust;
    for (const [x, y, r] of [[12, -18, 7], [36, -30, 5], [42, -12, 6], [24, -34, 3.5]]) { ctx.beginPath(); ctx.ellipse(x * sc, y * sc, r * sc, r * 0.7 * sc, 0.4, 0, TAU); ctx.fill(); }
    ctx.strokeStyle = I.shade; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(30 * sc, -24 * sc, 6 * sc, 0.2, 2.6); ctx.stroke();
    // faixa com rebites
    ctx.strokeStyle = ink; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(26 * sc, -6 * sc, 31 * sc, 12 * sc, 0, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
    ctx.fillStyle = I.rivet;
    for (let k = 0; k < 6; k++) { const a = Math.PI * (1.12 + k * 0.15); circle(ctx, 26 * sc + Math.cos(a) * 31 * sc, -6 * sc + Math.sin(a) * 12 * sc, 2.2 * sc); ctx.fill(); }
    ctx.strokeStyle = 'rgba(255,230,200,0.55)'; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.arc(26 * sc, -6 * sc, 26 * sc, -2.6, -2.0); ctx.stroke();
    // a jugular solta (alça de couro)
    ctx.strokeStyle = ink; ctx.lineWidth = 3.4; ctx.beginPath(); ctx.moveTo(-6 * sc, 0); ctx.quadraticCurveTo(-2 * sc, 16 * sc + Math.sin(t * 3) * 2, 10 * sc, 8 * sc); ctx.stroke();
    ctx.strokeStyle = '#6a4a2a'; ctx.lineWidth = 1.8; ctx.stroke();
  } else if (kind === 3) {
    // concha: leque chato de costelas, madrepérola, borda em ondas, as duas orelhas na dobradiça
    const cx = 6 * sc, cy = 0, R = 42 * sc, a0 = -2.7, a1 = -0.35, n = 9;
    const edge = [];
    for (let i = 0; i <= n * 4; i++) { const u = i / (n * 4), a = lerp(a0, a1, u), r = R * (0.96 + 0.05 * Math.cos(u * n * TAU)); edge.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.62]); }
    crbPoly(ctx, [[cx, cy]].concat(edge), P.base, ink, 3);
    crbPoly(ctx, [[cx, cy]].concat(edge.slice(0, n * 2)), P.pink, null);
    ctx.strokeStyle = 'rgba(60,53,48,0.55)'; ctx.lineWidth = 1.8;
    for (let i = 0; i <= n; i++) { const a = lerp(a0, a1, i / n); poly(ctx, [[cx, cy], [cx + Math.cos(a) * R * 0.94, cy + Math.sin(a) * R * 0.58]]); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.ellipse(cx, cy, R * 0.7, R * 0.42, 0, -2.4, -1.5); ctx.stroke();
    crbPoly(ctx, [[cx - 9 * sc, cy], [cx - 4 * sc, cy - 7 * sc], [cx + 8 * sc, cy - 7 * sc], [cx + 12 * sc, cy]], P.shade, ink, 2);
  }
  if (kind) crbCracksDraw(ctx, kind, sc, L, hpK);
}
// rachaduras: na parte da casca que o corpo não cobre (as costas e o alto). Abaixo de 85% da vida, a primeira, longa;
// abaixo de 60%, mais duas com galhos; abaixo de 35%, todas, e lascas que faltam na borda (o fundo escuro aparece).
const CRB_CRACKS = {
  1: [
    [[55, -12], [47, -21], [50, -30], [41, -37], [45, -47], [38, -55], [41, -64]],
    [[47, -40], [53, -44]],
    [[36, -88], [38, -78], [31, -71], [35, -62], [29, -55]],
    [[24, -27], [32, -35], [28, -44], [34, -50]],
    [[31, -71], [24, -68]],
    [[52, -58], [46, -66], [48, -74]],
  ],
  2: [
    [[55, -6], [47, -14], [51, -22], [42, -29], [44, -36]],
    [[47, -14], [40, -10]],
    [[30, -39], [34, -30], [27, -23], [31, -14]],
    [[14, -30], [20, -24], [16, -16]],
    [[34, -30], [41, -33]],
    [[56, -12], [50, -2]],
  ],
  3: [
    [[44, -8], [34, -12], [30, -19], [20, -22]],
    [[34, -12], [36, -20]],
    [[12, -25], [12, -16], [6, -10]],
    [[-24, -18], [-14, -15], [-10, -6]],
    [[-6, -24], [-2, -16]],
    [[26, -24], [22, -14]],
  ],
};
const CRB_CHIPS = {
  1: [[[56, -2], [52, -12], [58, -14]], [[44, -72], [48, -64], [52, -70]], [[30, -90], [34, -92], [33, -84]]],
  2: [[[57, -4], [53, -10], [58, -10]], [[38, -37], [44, -32], [44, -38]]],
  3: [[[44, -6], [40, -14], [47, -12]], [[-30, -14], [-24, -20], [-22, -12]]],
};
function crbCracksDraw(ctx, kind, sc, L, hpK) {
  if (hpK >= 0.85) return;
  const set = CRB_CRACKS[kind], n = hpK < 0.35 ? set.length : hpK < 0.6 ? 3 : 2;
  const P = (pts, ox = 0, oy = 0) => pts.map(([x, y]) => [x * sc + ox, y * sc + oy]);
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  // lascas que faltam: o oco escuro da casca, com a borda clara de quebra
  if (hpK < 0.35) for (const c of CRB_CHIPS[kind]) {
    crbPoly(ctx, P(c), '#2a160c', L.ink, 2);
    ctx.strokeStyle = 'rgba(255,248,232,0.85)'; ctx.lineWidth = 1.6; poly(ctx, P(c.slice(0, 2), 1, 1)); ctx.stroke();
  }
  const w = Math.max(2.4, 3.2 * sc);
  for (let i = 0; i < n; i++) {
    // a borda lascada (clara, ao lado) e a fenda (escura, grossa no começo)
    ctx.strokeStyle = 'rgba(255,250,236,0.9)'; ctx.lineWidth = w * 0.7; poly(ctx, P(set[i], 1.4 * sc, 1.4 * sc)); ctx.stroke();
    ctx.strokeStyle = L.ink; ctx.lineWidth = i % 2 ? w * 0.75 : w; poly(ctx, P(set[i])); ctx.stroke();
  }
  ctx.restore();
}
// a casca no mundo: x,y = raiz; ang = ângulo do "para cima" das costas; dir = lado das costas (±1)
function crbShellDraw(ctx, kind, x, y, sc, ux, uy, bx, by, L, hpK, t, alpha = 1) {
  if (!kind) return;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.transform(bx, by, -ux, -uy, x, y);
  crbShellPath(ctx, kind, sc, L, hpK, t);
  ctx.restore();
}

// ---------- sem casca: a barriga mole enrolada ----------
// o abdome do ermitão: um tubo mole e rosado que sai das costas e se enrola numa espiral (é o que a casca escondia).
// Muda a silhueta de propósito: sem casca, atrás dele fica um caracol pálido e trêmulo, baixo, em vez da casca alta.
function crbSoftTail(ctx, S, Fr, L, ex, t) {
  const root = crbShellRoot(S, Fr), s = S.R.s, nerv = ex ? 0.5 + ex.nervous : 1, w = Math.sin(t * 7) * 2.4 * nerv;
  const back = [-Fr.nx * Math.max(0.6, Fr.fa), -Fr.ny * Math.max(0.6, Fr.fa)], up = [Fr.ux, Fr.uy];
  const at = (a, b) => [root[0] + up[0] * a * s + back[0] * b * s, root[1] + up[1] * a * s + back[1] * b * s];
  // linha do meio: sai rente às costas, desce, passa por baixo e enrola para cima, afinando
  const N = 22, c = [-4, 34], mid = [], wid = [];
  for (let i = 0; i <= N; i++) {
    const u = i / N, th = 2.85 + u * 5.1 + Math.sin(t * 6 + u * 4) * 0.05 * nerv, r = 32 * (1 - 0.66 * u);
    mid.push(at(c[0] + Math.sin(th) * r + (u < 0.15 ? w * 0.3 : w * u), c[1] + Math.cos(th) * r));
    wid.push((17 - 12 * u) * s);
  }
  const side = (k) => mid.map((p, i) => {
    const q = mid[Math.min(N, i + 1)], o = mid[Math.max(0, i - 1)], dx = q[0] - o[0], dy = q[1] - o[1], d = Math.hypot(dx, dy) || 1;
    return [p[0] - dy / d * wid[i] * k, p[1] + dx / d * wid[i] * k];
  });
  const A = side(1), B = side(-1), outline = A.concat(B.slice().reverse());
  crbPoly(ctx, outline, L.soft.base, L.ink, 3.4);
  // o lado de baixo mais escuro e os anéis do abdome
  ctx.save(); poly(ctx, outline); ctx.closePath(); ctx.clip();
  ctx.strokeStyle = L.soft.shade; ctx.lineWidth = 7 * s; poly(ctx, side(-0.7)); ctx.stroke();
  ctx.lineWidth = 2;
  for (let i = 2; i < N; i += 2) { poly(ctx, [A[i], B[i]]); ctx.stroke(); }
  ctx.restore();
  ctx.strokeStyle = L.soft.hi; ctx.lineWidth = 2.6 * s; ctx.lineCap = 'round'; poly(ctx, side(0.45).slice(1, Math.round(N * 0.6))); ctx.stroke();
  // a ponta: dois uropódios minúsculos que se agarram ao nada
  const e = mid[N];
  ctx.fillStyle = L.soft.shade; circle(ctx, e[0], e[1], 4.4 * s); ctx.fill();
  ctx.strokeStyle = L.ink; ctx.lineWidth = 1.6; circle(ctx, e[0], e[1], 4.4 * s); ctx.stroke();
}
// alga e linha de pesca com boia
function crbHangersDraw(ctx, ex, L, s, alpha) {
  if (!ex || alpha < 0.05) return;
  ctx.save(); ctx.globalAlpha *= alpha; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const w of ex.weeds) {
    if (!w.ready) continue;
    const pts = catmullPts(w.pts.map(p => [p[0], p[1]]), 3);
    ctx.strokeStyle = L.ink; ctx.lineWidth = 6.4 * s; poly(ctx, pts); ctx.stroke();
    ctx.strokeStyle = L.weed.base; ctx.lineWidth = 4 * s; poly(ctx, pts); ctx.stroke();
    ctx.strokeStyle = L.weed.hi; ctx.lineWidth = 1.4; poly(ctx, pts.slice(0, Math.ceil(pts.length * 0.6))); ctx.stroke();
  }
  if (ex.line.ready) {
    const pts = ex.line.pts.map(p => [p[0], p[1]]);
    ctx.strokeStyle = 'rgba(29,15,8,0.9)'; ctx.lineWidth = 2.4; poly(ctx, catmullPts(pts, 2)); ctx.stroke();
    ctx.strokeStyle = 'rgba(240,240,230,0.9)'; ctx.lineWidth = 1; poly(ctx, catmullPts(pts, 2)); ctx.stroke();
    // a boia: vermelha em cima, branca embaixo, com a antena
    const b = pts[pts.length - 1], r = 6.5 * s;
    ctx.fillStyle = L.ink; circle(ctx, b[0], b[1], r + 2); ctx.fill();
    ctx.fillStyle = '#f4f0e6'; circle(ctx, b[0], b[1], r); ctx.fill();
    ctx.fillStyle = '#e0402a'; ctx.beginPath(); ctx.arc(b[0], b[1], r, Math.PI, TAU); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = L.ink; ctx.lineWidth = 2; poly(ctx, [[b[0], b[1] - r], [b[0], b[1] - r - 6 * s]]); ctx.stroke();
    // anzol pendurado embaixo
    ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(b[0] + 2, b[1] + r + 5, 3.2, 0, Math.PI); ctx.stroke();
  }
  ctx.restore();
}

// ---------- a casca no chão (fx/crab.js chama por quadro) ----------
function crbDrawDrop(ctx, D, L, t, vis) {
  if (!D) return;
  const x = D.x, warn = D.warn || 0;
  if (warn > 0) {
    // aviso: a sombra no chão cresce e a onda pequena vem do lado do mar (de fora para dentro)
    const k = 1 - warn / CRB_DROP_WARN, side = Math.sign(x) || 1;
    ctx.fillStyle = `rgba(30,40,50,${0.12 + 0.28 * k})`; ctx.beginPath(); ctx.ellipse(x, -2, 30 + 30 * k, 7 + 3 * k, 0, 0, TAU); ctx.fill();
    const wx = x + side * lerp(260, 0, Ease.o(k)), h = 26 + 18 * Math.sin(k * Math.PI);
    ctx.save();
    ctx.fillStyle = 'rgba(29,15,8,0.8)';
    ctx.beginPath(); ctx.moveTo(wx + side * 80, 0); ctx.quadraticCurveTo(wx + side * 30, -h - 6, wx - side * 6, -h * 0.7 - 4); ctx.quadraticCurveTo(wx - side * 30, -10, wx - side * 60, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(120,190,215,0.92)';
    ctx.beginPath(); ctx.moveTo(wx + side * 76, 0); ctx.quadraticCurveTo(wx + side * 30, -h, wx - side * 4, -h * 0.7); ctx.quadraticCurveTo(wx - side * 28, -8, wx - side * 56, 0); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(wx + side * 30, -h + 2); ctx.quadraticCurveTo(wx + side * 6, -h * 0.9, wx - side * 4, -h * 0.7); ctx.stroke();
    // a casca rolando na crista
    crbShellDraw(ctx, D.kind, wx, -h * 0.55, 0.62, 0, -1, -side, 0, L, 1, t, clamp(k * 3, 0, 1));
    ctx.restore();
    return;
  }
  // na areia: balança de leve; o rival em cima faz tremer; nos últimos 60 quadros, pisca
  const life = D.t || 0, end = CRB_DROP_LIFE - life;
  if (end < 60 && Math.floor(life / 5) % 2) return;
  const shake = (D.kick || 0) / CRB_KICK_T, wob = Math.sin(t * 2.4) * 0.04 + Math.sin(t * 40) * shake * 0.12;
  ctx.fillStyle = 'rgba(30,40,50,0.32)'; ctx.beginPath(); ctx.ellipse(x, -1, 46, 8, 0, 0, TAU); ctx.fill();
  const ux = Math.sin(wob), uy = -Math.cos(wob);
  crbShellDraw(ctx, D.kind, x - 18, -4, 0.85, ux, uy, Math.cos(wob), Math.sin(wob), L, 1, t, vis);
  // o brilho que chama ("passe por cima")
  const g = 0.5 + 0.5 * Math.sin(t * 5);
  ctx.strokeStyle = `rgba(255,240,200,${0.5 * g})`; ctx.lineWidth = 2.4;
  for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + t; poly(ctx, [[x + Math.cos(a) * 30, -50 + Math.sin(a) * 30], [x + Math.cos(a) * 40, -50 + Math.sin(a) * 40]]); ctx.stroke(); }
  if (shake > 0.05) {
    ctx.strokeStyle = `rgba(255,90,60,${0.4 + 0.5 * shake})`; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(x, -40, 52, -Math.PI / 2, -Math.PI / 2 + TAU * shake); ctx.stroke();
  }
}

// a ponta da garra gigante: do pulso desenhado, no ângulo `pa` da pose (o corpo físico não tem a junta `sigil`)
function crbClawTip(S) {
  const P = S.P, a = (P[PX.pa] + P[PX.rot]) * DEG, len = (P[PX.pl] || CRB_CLAW_LEN) * S.R.s;
  return [S.hF[0] + Math.cos(a) * len * S.face, S.hF[1] + Math.sin(a) * len];
}

// ---------- HUD ----------
function crbHudIcon(ctx, kind, cx, cy, K, L, hpK) {
  ctx.save(); ctx.translate(cx, cy);
  // um desenho próprio, simples, de traço fino (a casca do corpo, reduzida, vira borrão de tinta a esta escala)
  const lw = Math.max(1, 1.3 * K);
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  if (kind === 1) {
    // búzio: cone em espiral com faixas e a boca rosada
    crbPoly(ctx, [[-2 * K, 9 * K], [-9 * K, 4 * K], [-6 * K, -3 * K], [0, -12 * K], [6 * K, -3 * K], [9 * K, 4 * K], [3 * K, 9 * K]], '#efe2c6', L.ink, lw);
    ctx.strokeStyle = '#8a5a3a'; ctx.lineWidth = lw;
    for (const y of [-5, 0, 5]) poly(ctx, [[-7 * K + Math.abs(y) * 0.1 * K, y * K], [7 * K, (y - 2) * K]]), ctx.stroke();
    ctx.fillStyle = L.pearl.pink; ctx.beginPath(); ctx.ellipse(-2 * K, 5.5 * K, 3.2 * K, 2.6 * K, 0.3, 0, TAU); ctx.fill();
  } else if (kind === 2) {
    // capacete: cúpula de ferro com aba e rebites
    ctx.fillStyle = L.iron.base; ctx.strokeStyle = L.ink; ctx.lineWidth = lw;
    ctx.beginPath(); ctx.ellipse(0, 3 * K, 9 * K, 10 * K, 0, Math.PI, TAU); ctx.closePath(); ctx.fill(); ctx.stroke();
    crbPoly(ctx, [[-12 * K, 3 * K], [12 * K, 3 * K], [11 * K, 6 * K], [-11 * K, 6 * K]], L.iron.shade, L.ink, lw);
    ctx.fillStyle = L.iron.rivet; for (const x of [-5, 0, 5]) { circle(ctx, x * K, 0, 1.1 * K); ctx.fill(); }
    ctx.strokeStyle = L.iron.hi; ctx.beginPath(); ctx.arc(0, 3 * K, 6 * K, -2.6, -2.0); ctx.stroke();
  } else if (kind === 3) {
    // concha: leque com as costelas
    const R = 11 * K;
    crbPoly(ctx, [[0, 6 * K]].concat(Array.from({ length: 9 }, (_, i) => { const a = lerp(-2.75, -0.39, i / 8); return [Math.cos(a) * R, 6 * K + Math.sin(a) * R]; })), L.pearl.base, L.ink, lw);
    ctx.strokeStyle = L.pearl.shade; ctx.lineWidth = lw * 0.8;
    for (let i = 1; i < 6; i++) { const a = lerp(-2.75, -0.39, i / 6); poly(ctx, [[0, 6 * K], [Math.cos(a) * R * 0.9, 6 * K + Math.sin(a) * R * 0.9]]); ctx.stroke(); }
  }
  // a casca rachada: um risco escuro abaixo de 60%, dois abaixo de 35%
  if (kind && hpK < 0.6) {
    ctx.strokeStyle = L.ink; ctx.lineWidth = lw * 1.3;
    poly(ctx, [[4 * K, -6 * K], [1 * K, -2 * K], [4 * K, 1 * K], [1 * K, 4 * K]]); ctx.stroke();
    if (hpK < 0.35) { poly(ctx, [[-6 * K, -1 * K], [-3 * K, 1 * K], [-5 * K, 4 * K]]); ctx.stroke(); }
  }
  if (!kind) {
    // sem casca: a barriga mole, tremendo
    ctx.fillStyle = L.ink; ctx.beginPath(); ctx.ellipse(0, 2 * K, 11 * K, 9 * K, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = L.soft.base; ctx.beginPath(); ctx.ellipse(0, 2 * K, 9 * K, 7 * K, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = L.soft.shade; ctx.lineWidth = 1.4 * K; for (let k = -1; k <= 1; k++) poly(ctx, [[k * 4 * K, -3 * K], [k * 4 * K, 7 * K]]), ctx.stroke();
  }
  ctx.restore();
}

Object.assign(CHAR_DEFS.crab.look, {
  attach: crbAttach,
  hudLabel(M, F) {
    if (F.crbShell === undefined) return null;
    if (!F.crbShell) return F.crbDrop ? { text: 'CASCA À VISTA', color: '#ffe0a0' } : { text: 'SEM CASCA', color: '#ff8a6a' };
    const sh = CRB_SHELLS[F.crbShell];
    return { text: `${sh.name} ${Math.ceil(F.crbShellHp)}`, color: F.crbShell === 2 ? '#e0a070' : F.crbShell === 3 ? '#f6d6cc' : '#f0e0c0' };
  },
  // ícone da casca, a vida dela e a seta com a contagem para a próxima
  // O ícone fica na margem ao lado da barra de especial (cabe inteiro na tela); a vida da casca e a seta, numa faixa baixa
  // logo embaixo da barra, que termina antes da borda do canvas.
  hudDraw(ctx, M, F, B) {
    if (F.crbShell === undefined) return;
    const K = B.K, left = B.side === 0, h = 14 * K, w = Math.min(B.w * 0.62, 196 * K), y = B.y + B.h + 5 * K;
    const x = left ? B.x : B.x + B.w - w;
    const kind = F.crbShell, hpK = kind ? clamp(F.crbShellHp / CRB_SHELLS[kind].hp, 0, 1) : 0;
    // o ícone: um selo escuro redondo na margem, com a casca (ou a barriga mole) dentro
    const ix = left ? B.x - 17 * K : B.x + B.w + 17 * K, iy = B.y + B.h / 2;
    ctx.fillStyle = kind ? 'rgba(42,111,143,0.92)' : 'rgba(60,20,16,0.9)'; circle(ctx, ix, iy, 15 * K); ctx.fill();
    ctx.strokeStyle = kind ? '#f08a3c' : '#ff8a6a'; ctx.lineWidth = 1.6 * K; circle(ctx, ix, iy, 15 * K); ctx.stroke();
    ctx.save(); circle(ctx, ix, iy, 14 * K); ctx.clip();
    crbHudIcon(ctx, kind, ix, iy, K, this, hpK);
    ctx.restore();
    ctx.fillStyle = 'rgba(0,0,0,0.78)'; ctx.fillRect(x - 3 * K, y - 3 * K, w + 6 * K, h + 6 * K);
    const cy = y + h / 2;
    // vida da casca
    const bw = w * 0.56, bx = left ? x + 4 * K : x + w - 4 * K - bw;
    ctx.fillStyle = '#2a2420'; ctx.fillRect(bx, cy - 4 * K, bw, 8 * K);
    ctx.fillStyle = kind === 2 ? '#c48a5a' : kind === 3 ? '#f2c8c0' : '#efe2c6';
    if (left) ctx.fillRect(bx, cy - 4 * K, bw * hpK, 8 * K); else ctx.fillRect(bx + bw * (1 - hpK), cy - 4 * K, bw * hpK, 8 * K);
    ctx.strokeStyle = '#f08a3c'; ctx.lineWidth = 1.2 * K; ctx.strokeRect(bx, cy - 4 * K, bw, 8 * K);
    // a seta da próxima: enche até a casca chegar; na areia, pisca
    const ax = left ? bx + bw + 10 * K : bx - 10 * K - 34 * K, D = F.crbDrop;
    const k = D ? 1 : clamp(1 - (F.crbNext || 0) / CRB_DROP_EVERY, 0, 1), dir = D ? Math.sign(D.x) || 1 : 1;
    ctx.save(); ctx.translate(ax + 17 * K, cy); ctx.scale(dir * (left ? 1 : 1), 1);
    crbPoly(ctx, [[-16 * K, -4 * K], [6 * K, -4 * K], [6 * K, -9 * K], [16 * K, 0], [6 * K, 9 * K], [6 * K, 4 * K], [-16 * K, 4 * K]], '#3a3430', '#1d0f08', 1.4 * K);
    ctx.beginPath(); ctx.rect(-16 * K, -9 * K, 32 * K * k, 18 * K); ctx.clip();
    const on = D && !D.warn ? Math.sin(M.frame * 0.3) > 0 : true;
    crbPoly(ctx, [[-16 * K, -4 * K], [6 * K, -4 * K], [6 * K, -9 * K], [16 * K, 0], [6 * K, 9 * K], [6 * K, 4 * K], [-16 * K, 4 * K]], on ? '#7fd0e8' : '#2a6f8f', null);
    ctx.restore();
  },
  // atrás: alga e linha, a casca (ou a barriga mole) e a pata de enfeite do lado de trás
  drawBack(ctx, S, view, env) {
    const ex = view.extra, Fr = crbFrame(S), s = S.R.s, t = env.time;
    ctx.save();
    ctx.globalAlpha = S.P[PX.vis];
    const kind = ex ? ex.shell.kind : crbShownShell(null);
    crbHangersDraw(ctx, ex, this, s, kind ? 1 : 0);
    if (kind) {
      const root = crbShellRoot(S, Fr), sh = ex ? ex.shell : { x: 0, y: 0, a: 0, pop: 0, hpK: 1 };
      const a = sh.a * Fr.f, ca = Math.cos(a), sa = Math.sin(a);
      const ux = Fr.ux * ca - Fr.uy * sa, uy = Fr.ux * sa + Fr.uy * ca, bx = -Fr.nx * ca + Fr.ny * sa, by = -Fr.nx * sa - Fr.ny * ca;
      const sc = s * (kind === 1 ? 1.08 : kind === 2 ? 1.04 : 1.3) * (1 + sh.pop * 0.35);
      crbShellDraw(ctx, kind, root[0] + sh.x, root[1] + sh.y, sc, ux, uy, bx * Math.max(0.6, Fr.fa), by * Math.max(0.6, Fr.fa), this, sh.hpK, t);
    } else crbSoftTail(ctx, S, Fr, this, ex, t);
    crbExtraLegs(ctx, S, Fr, ex, this, false);
    ctx.restore();
  },
  // o corpo: braço pequeno, patas, carapaça, cabeça, hastes e bolhas
  drawBody(ctx, S, view, env) {
    const ex = view.extra, Fr = crbFrame(S), s = S.R.s, t = env.time, P = S.P;
    ctx.save();
    ctx.globalAlpha = P[PX.vis];
    // a pequena: a ponta segue o antebraço
    const dB = Math.hypot(S.hB[0] - S.eB[0], S.hB[1] - S.eB[1]) || 1, tipB = [S.hB[0] + (S.hB[0] - S.eB[0]) / dB * 22 * s, S.hB[1] + (S.hB[1] - S.eB[1]) / dB * 22 * s];
    crbArmDraw(ctx, S, S.eB, S.hB, tipB, clamp(P[PX.nk], 0, 1), this, true, t);
    crbLegDraw(ctx, S.hip, S.kB, S.fB, s, this, true);
    crbExtraLegs(ctx, S, Fr, ex, this, true);
    crbLegDraw(ctx, S.hip, S.kF, S.fF, s, this, false);
    crbCarapace(ctx, S, Fr, this, ex);
    crbHeadDraw(ctx, S, Fr, this, ex, t);
    crbStalksDraw(ctx, ex, S, this);
    crbBubblesDraw(ctx, ex, s);
    ctx.restore();
  },
  // na frente: o braço da frente e a garra gigante
  drawFront(ctx, S, view, env) {
    const P = S.P, s = S.R.s;
    ctx.save();
    ctx.globalAlpha = P[PX.vis];
    const tip = crbClawTip(S);
    crbArmDraw(ctx, S, S.eF, S.hF, tip, clamp(P[PX.aux], 0, 1), this, false, env.time);
    ctx.restore();
  },
});
