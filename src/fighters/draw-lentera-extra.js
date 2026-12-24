// Lentera: o boneco de couro vazado, a Folha do Cosmo, a lamparina de latão e o HUD da luz.
// O boneco tem três partes (corpo com cabeça de perfil, e os dois braços compridos), presas por argolas; o couro é âmbar
// e os recortes deixam passar a cor da chama quando ela está acesa. São figuras inventadas para o jogo.
'use strict';

// ---------- o boneco ----------
// contornos no referencial do boneco: [para cima, para a frente do rosto dele]
const LTR_PUP_BODY = [[16, 3], [15, 9], [8, 11], [1, 5], [-7, 9], [-17, 15], [-29, 18], [-31, 7], [-28, -3], [-31, -13], [-18, -11], [-7, -8], [1, -5], [8, -9], [14, -8]];
const LTR_PUP_HEAD = [[14, 3], [18, 6], [19, 10], [22, 9], [24, 19], [27, 11], [31, 10], [35, 6], [38, 9], [42, 5], [42, -3], [47, -9], [43, -17], [36, -17], [38, -11], [33, -9], [27, -10], [20, -7], [15, -4]];
const LTR_PUP_CUTS = [
  [[-11, 9], [-24, 12], [-25, 9], [-12, 6.6]], [[-11, 3], [-25, 4.5], [-25, 1.5], [-11, 0.4]], [[-11, -3.4], [-24, -8.6], [-25, -5.4], [-12, -0.8]],
  [[8, 1], [5, 4], [2, 1], [5, -2]], [[31, -2], [36, 0], [35, -7], [31, -8]], [[41, -9], [43, -13], [39, -14.5]],
];
function ltrPupGlow(ex) {
  const g = ex.glow, pale = ex.lamp && ex.lamp.pale;
  return g > 0.5 ? (pale ? LTR_C.pale : LTR_C.flame) : '#5a3a1c';
}
function ltrDPupArm(ctx, ex, Q, R, back) {
  const [a, m, h] = R.pts, k = Q.k, hide = back ? LTR_C.hideDeep : LTR_C.hide;
  for (const [p, q, w0, w1] of [[a, m, 7, 5], [m, h, 5.6, 3]]) {
    const rb = ltrDRibbon([p, ltrVMix(p, q, 0.45), q], w0 * k, w1 * k, 1.4 * k);
    ltrDFill(ctx, rb.outline, hide, LTR_INK, 1.5);
    ltrDLine(ctx, [ltrVMix(p, q, 0.28), ltrVMix(p, q, 0.72)], ltrPupGlow(ex), 1.5 * k);
  }
  // a mão de dedos compridos recortada
  const [ux, uy] = ltrVUnit(m, h);
  for (const d of [-0.5, 0, 0.5]) { const c = Math.cos(d), n = Math.sin(d), e = [h[0] + (ux * c - uy * n) * 7 * k, h[1] + (ux * n + uy * c) * 7 * k]; ltrDLine(ctx, [h, e], LTR_INK, 3.2 * k); ltrDLine(ctx, [h, e], hide, 1.7 * k); }
  for (const p of [a, m]) { ctx.fillStyle = LTR_C.brass; circle(ctx, p[0], p[1], 1.7 * k); ctx.fill(); ctx.strokeStyle = LTR_INK; ctx.lineWidth = 0.9; ctx.stroke(); }
}
function ltrDPuppet(ctx, S, ex) {
  const Q = ltrPupAt(ex, S), k = Q.k, hand = Q.hand, cut = ltrPupGlow(ex);
  // as varetas finas dos braços voltam para a mão
  for (const R of ex.arms) { const h = R.pts[2], c = ltrVMix(h, hand, 0.5); ltrDCurve(ctx, h, [c[0], c[1] + 5], hand, LTR_INK, 2.6); ltrDCurve(ctx, h, [c[0], c[1] + 5], hand, LTR_C.hornDeep, 1.2); }
  ltrDPupArm(ctx, ex, Q, ex.arms[1], true);
  // a vareta central de chifre: do cabo abaixo da mão até a nuca do boneco
  const butt = [hand[0] - Q.dx * 17 * S.R.s, hand[1] - Q.dy * 17 * S.R.s], top = Q.at(22, 0);
  ltrDLine(ctx, [butt, hand, Q.tip, top], LTR_INK, 5.4 * S.R.s); ltrDLine(ctx, [butt, hand, Q.tip, top], LTR_C.horn, 3 * S.R.s);
  ltrDLine(ctx, [butt, ltrVMix(butt, hand, 0.5)], LTR_C.saffron, 3.2 * S.R.s);
  // o couro
  const body = LTR_PUP_BODY.map(p => Q.at(p[0], p[1])), head = LTR_PUP_HEAD.map(p => Q.at(p[0], p[1]));
  ltrDFill(ctx, body, LTR_C.hide, LTR_INK, 1.9);
  ltrDFill(ctx, [Q.at(1, -5), Q.at(8, -9), Q.at(14, -8), Q.at(16, -1), Q.at(1, -1), Q.at(-8, -3), Q.at(-30, -8), Q.at(-31, -13), Q.at(-18, -11), Q.at(-7, -8)], 'rgba(156,93,36,0.7)', null);
  ltrDFill(ctx, head, LTR_C.hide, LTR_INK, 1.9);
  // os recortes acesos
  for (const c of LTR_PUP_CUTS) ltrDFill(ctx, c.map(p => Q.at(p[0], p[1])), cut, 'rgba(60,28,10,0.8)', 0.9);
  for (const b of [-6, -2, 2, 6]) { const p = Q.at(11.5, b); ctx.fillStyle = cut; circle(ctx, p[0], p[1], 1.1 * k); ctx.fill(); }
  // cinto, tiara e olho pintados
  ltrDLine(ctx, [Q.at(0, -5), Q.at(0, 5)], LTR_C.indigo, 3 * k); ltrDLine(ctx, [Q.at(-28, -11), Q.at(-26, -3), Q.at(-28.5, 7), Q.at(-26.5, 15.5)], '#8f2f22', 2 * k);
  ltrDLine(ctx, [Q.at(31.5, 9.4), Q.at(33, -8)], '#8f2f22', 2.2 * k);
  ltrDCurve(ctx, Q.at(27.5, 3), Q.at(29.4, 7), Q.at(26.6, 9.6), LTR_INK, 1.7 * k);
  ltrDCurve(ctx, Q.at(20.5, 8.6), Q.at(21.6, 5.6), Q.at(22.6, 3.4), LTR_INK, 1.2 * k);
  ltrDLit(ctx, body, ex, 0.9, 1.5); ltrDLit(ctx, head, ex, 0.9, 1.5);
  ltrDPupArm(ctx, ex, Q, ex.arms[0], false);
}
function ltrDPuppetHalo(ctx, S, ex, w) {
  const Q = ltrPupAt(ex, S);
  ctx.lineWidth = w * 0.8;
  for (const set of [LTR_PUP_BODY, LTR_PUP_HEAD]) { poly(ctx, set.map(p => Q.at(p[0], p[1]))); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  for (const R of ex.arms) { ctx.lineWidth = 6 * Q.k + w * 0.7; poly(ctx, R.pts); ctx.stroke(); }
}

// ---------- a Folha do Cosmo ----------
// uma folha de couro em pé sobre a mão da frente, com a árvore recortada. grow 0 a 1 = quanto ela já abriu
const LTR_LEAF_SHAPE = [[4, 0], [10, 14], [26, 25], [44, 22], [62, 11], [82, 0], [62, -11], [44, -22], [26, -25], [10, -14]];
function ltrDLeafAt(ctx, base, ux, uy, k, glow, pale) {
  const at = (a, b) => [base[0] + (ux * a - uy * b) * k, base[1] + (uy * a + ux * b) * k];
  const hole = glow > 0.5 ? (pale ? LTR_C.pale : LTR_C.flame) : '#5a3a1c';
  ltrDLine(ctx, [at(-12, 0), at(8, 0)], LTR_INK, 5 * k); ltrDLine(ctx, [at(-12, 0), at(8, 0)], LTR_C.horn, 2.8 * k);
  ltrDSoft(ctx, LTR_LEAF_SHAPE.map(p => at(p[0], p[1])), LTR_C.hide, LTR_INK, 2.4);
  ltrDSoft(ctx, LTR_LEAF_SHAPE.map(p => at(6 + p[0] * 0.86, p[1] * 0.84)), null, LTR_C.saffronDeep, 2 * k);
  // o tronco e os galhos em recorte
  ltrDFill(ctx, [at(12, -2.4), at(12, 2.4), at(56, 0.8), at(56, -0.8)], hole, 'rgba(60,28,10,0.7)', 0.8);
  for (const [a, b, up] of [[20, 13, 7], [31, 15, 8], [42, 11, 8], [52, 6.5, 7]]) for (const d of [-1, 1]) {
    ltrDCurve(ctx, at(a, d * 1.5), at(a + 1, d * b * 0.7), at(a + up, d * b), 'rgba(60,28,10,0.8)', 4.2 * k); ltrDCurve(ctx, at(a, d * 1.5), at(a + 1, d * b * 0.7), at(a + up, d * b), hole, 2.6 * k);
  }
  for (const d of [-1, 1]) { const p = at(16, d * 11); ctx.fillStyle = hole; circle(ctx, p[0], p[1], 2.2 * k); ctx.fill(); }
}
function ltrDLeaf(ctx, S, ex) {
  if (ex.aux < 0.06) return;
  const f = Math.sign(S.face) || 1, k = S.R.s * (0.3 + 0.78 * ex.aux);
  ltrDLeafAt(ctx, S.hF, 0.1 * f, -0.995, k, ex.glow, ex.lamp && ex.lamp.pale);
}

// ---------- a lamparina ----------
// (x, y) é a chama; sway o ângulo do balanço; lit 0 a 1; pale: a segunda forma, de chama azul
function ltrDLamp(ctx, x, y, o) {
  const { t, sway, lit, pale } = o, brass = pale ? '#9fb0c4' : LTR_C.brass, deep = pale ? '#4b5a70' : LTR_C.brassDeep;
  ctx.save();
  ctx.translate(x, y - 70); ctx.rotate(sway); ctx.translate(0, 70);
  // as três correntes sobem até um ponto que não existe
  for (const b of [-13, 0, 13]) for (let i = 0; i < 7; i++) {
    const k0 = i / 7, k1 = (i + 0.62) / 7;
    ctx.strokeStyle = `rgba(${pale ? '159,176,196' : '199,154,63'},${0.95 * (1 - k0 * 0.85)})`; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(lerp(b, 0, k0), lerp(8, -70, k0)); ctx.lineTo(lerp(b, 0, k1), lerp(8, -70, k1)); ctx.stroke();
  }
  if (pale) {
    // a segunda forma: uma caixa alta de seis lados com janelas em estrela
    ltrDFill(ctx, [[-12, 8], [12, 8], [15, 24], [8, 33], [-8, 33], [-15, 24]], brass, LTR_INK, 2);
    for (const c of [-7, 1, 9]) ltrDFill(ctx, [[c - 1, 13], [c + 1.5, 18], [c - 1, 25], [c - 3.5, 18]], lit > 0.5 ? LTR_C.pale : deep, null);
    ltrDLine(ctx, [[-14, 25], [14, 25]], deep, 1.8);
  } else {
    // a cuia de latão de dois bicos, com a barra gravada e o pingente
    ltrDSoft(ctx, [[-24, 7], [-13, 9], [0, 10], [13, 9], [24, 7], [19, 17], [9, 25], [0, 27], [-9, 25], [-19, 17]], brass, LTR_INK, 2.2);
    ltrDCurve(ctx, [-17, 13.5], [0, 19], [17, 13.5], deep, 2.2); ltrDCurve(ctx, [-12, 11.5], [-2, 14], [6, 13.4], 'rgba(255,244,205,0.9)', 1.5);
    ltrDSoft(ctx, [[-3, 26], [3, 26], [2.4, 33], [0, 38], [-2.4, 33]], brass, LTR_INK, 1.6);
  }
  ltrDLine(ctx, [[0, 9], [0, 3]], LTR_INK, 3);
  if (lit > 0.05) {
    const fl = 1 + 0.12 * Math.sin(t * 0.61) + 0.08 * Math.sin(t * 1.37), h = 25 * fl * lit, w = 7.5 * lit, lean = Math.sin(t * 0.23) * 2 - sway * 30;
    const tear = (kh, kw, fill) => { ctx.fillStyle = fill; ctx.beginPath(); ctx.moveTo(lean, 6 - h * kh); ctx.bezierCurveTo(w * kw * 1.1, 6 - h * kh * 0.45, w * kw, 7, 0, 7); ctx.bezierCurveTo(-w * kw, 7, -w * kw * 1.1, 6 - h * kh * 0.45, lean, 6 - h * kh); ctx.fill(); };
    tear(1, 1.25, pale ? '#4f8fd8' : '#e8791f'); tear(0.8, 0.95, pale ? LTR_C.pale : LTR_C.flame); tear(0.46, 0.55, '#fffdf2');
  } else {
    // apagada: o pavio em brasa e o fio de fumaça
    ctx.fillStyle = '#c4421c'; circle(ctx, 0, 3, 1.8); ctx.fill();
    ctx.strokeStyle = 'rgba(190,190,205,0.55)'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(0, 0);
    for (let i = 1; i <= 7; i++) ctx.lineTo(Math.sin(t * 0.07 + i * 0.8) * i * 1.3, -i * 6);
    ctx.stroke();
  }
  ctx.restore();
}

// ---------- HUD ----------
const LTR_HUD_NAMES = ['CHAMA RASTEIRA', 'CHAMA MÉDIA', 'CHAMA ALTA'], LTR_HUD_BG = 'rgba(13,15,26,0.86)';
Object.assign(LTR_DEF.look, {
  hudLabel(M, F) {
    if (!F || !F.ltrSh) return null;
    if (!F.ltrLit) return { text: `CHAMA APAGADA · ${Math.ceil(F.ltrOff / 60)}`, color: '#b9bccb' };
    return { text: LTR_HUD_NAMES[F.ltrLv], color: ltrPale(F) ? LTR_C.pale : LTR_C.flame };
  },
  // um fio com três nós (as alturas) e a lamparina no nó de agora; apagada, a barra do pavio enche
  hudDraw(ctx, M, F, B) {
    if (!F || !F.ltrSh) return;
    const K = B.K, left = B.side === 0, cx = left ? B.x + 26 * K : B.x + B.w - 26 * K, top = B.y - 44 * K, gap = 15 * K, pale = ltrPale(F), t = M ? M.frame : 0;
    ctx.save();
    ctx.fillStyle = LTR_HUD_BG; ctx.beginPath(); ctx.rect(cx - 17 * K, top - 9 * K, 34 * K, gap * 2 + 24 * K); ctx.fill();
    ctx.strokeStyle = pale ? 'rgba(191,224,255,0.65)' : 'rgba(201,118,43,0.9)'; ctx.lineWidth = 1.5 * K; ctx.stroke();
    ltrDLine(ctx, [[cx, top - 9 * K], [cx, top + gap * 2 + 8 * K]], 'rgba(233,220,184,0.5)', 1.2 * K);
    for (let i = 0; i < 3; i++) { ctx.fillStyle = 'rgba(233,220,184,0.75)'; circle(ctx, cx, top + gap * i + 3 * K, 1.8 * K); ctx.fill(); }
    // a lamparina desce o fio junto com a do palco
    const span = LTR_LEVELS[2] - LTR_LEVELS[0], y = top + gap * 2 * (1 - clamp((F.ltrLy - LTR_LEVELS[0]) / span, 0, 1));
    ctx.translate(cx, y); ctx.scale(0.42 * K, 0.42 * K);
    if (F.ltrLit) { ctx.fillStyle = pale ? 'rgba(191,224,255,0.28)' : 'rgba(255,190,90,0.3)'; circle(ctx, 0, 0, 30 + 2 * Math.sin(t * 0.2)); ctx.fill(); }
    ltrDLamp(ctx, 0, 0, { t, sway: 0, lit: F.ltrLit ? 1 : 0, pale });
    ctx.restore();
    if (F.ltrLit) return;
    const w = 58 * K, x = left ? cx + 22 * K : cx - 22 * K - w, by = B.y - 12 * K, k = 1 - F.ltrOff / LTR_RELIGHT;
    ctx.fillStyle = LTR_HUD_BG; ctx.fillRect(x - K, by - K, w + 2 * K, 7 * K);
    ctx.fillStyle = pale ? LTR_C.pale : LTR_C.saffron; ctx.fillRect(left ? x : x + w * (1 - k), by, w * k, 5 * K);
  },
});
