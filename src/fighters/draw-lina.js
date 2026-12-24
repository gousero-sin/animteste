// Lina: desenho do corpo, da pipa e da bolsa. Mensageira leve das margens alagadas: pele morena (#c98a62), tranças curtas
// com fita coral, jaqueta coral #FA6046 de gola marfim (ziper, punhos dobrados, cinto azul-marinho), calça ardósia,
// joelheiras azul-marinho #183452 com o losango da pipa costurado, botas de cano curto com cadarço. A bolsa de cartas de
// couro vai a tiracolo, lacrada com cera vermelha; cartas marfim aparecem pela aba. Nas costas, a pipa amarela #FFDA53:
// dobrada, um losango estreito ao longo da coluna; aberta, as varetas cruzam e duas asas de papel marfim #FFF3CC sobem
// acima dos ombros; a rabiola de três laços (coral, amarelo, azul) segue atrás. Rosto de perfil: olho grande e atento,
// sobrancelha decidida, sardas, nariz pequeno. Contorno de tinta #1c1510 e um contorno de silhueta mais grosso atrás de
// tudo (a 30% do tamanho ela continua lendo como uma figura recortada). Aparelho físico em draw-lina-rig.js; HUD em
// draw-lina-extra.js; perfil de movimento em draw-lina-motion.js.
'use strict';

const LNA_C = LNA_DEF.look.lna;

function lnaFill(ctx, pts, fill, edge, w = 2) {
  poly(ctx, pts); ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = w; ctx.stroke(); }
}
function lnaPerp(a, b, w) { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; return [-dy / L * w, dx / L * w]; }
// faixa afinada ao longo de uma polilinha (contorno pronto)
function lnaRibbon(pts, w0, w1, bulge = 0) {
  const n = pts.length, L = [], R = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], k = n > 1 ? i / (n - 1) : 0;
    const w = lerp(w0, w1, k) + bulge * Math.sin(Math.PI * k), nn = lnaPerp(a, b, w / 2);
    L.push([pts[i][0] + nn[0], pts[i][1] + nn[1]]); R.push([pts[i][0] - nn[0], pts[i][1] - nn[1]]);
  }
  return { L, R, outline: L.concat(R.slice().reverse()) };
}
// o fio de luz por dentro do contorno (lê em fundo escuro)
function lnaRim(ctx, pts, a = 0.5, w = 1.3, rgb = '255,236,214') {
  ctx.strokeStyle = `rgba(${rgb},${a})`; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  poly(ctx, pts); ctx.stroke();
}
// o losango da pipa (emblema): costurado na joelheira, no carimbo, no prendedor do cabelo
function lnaDiamond(ctx, c, r, ang, fill, edge, w = 1.2) {
  const ca = Math.cos(ang), sa = Math.sin(ang), at = (x, y) => [c[0] + x * ca - y * sa, c[1] + x * sa + y * ca];
  lnaFill(ctx, [at(0, -r), at(r * 0.72, -r * 0.1), at(0, r * 0.9), at(-r * 0.72, -r * 0.1)], fill, edge, w);
}

// ---------- pernas: calça ardósia, joelheira azul-marinho e bota de cadarço ----------
function lnaLeg(ctx, S, knee, foot, back) {
  const s = S.R.s, hip = S.hip, f = Math.sign(S.face) || 1;
  const ank = lnaMix(knee, foot, 0.9), th = lnaMix(hip, knee, 0.5), sh = lnaMix(knee, ank, 0.5);
  const rb = lnaRibbon([hip, th, knee, sh, ank], 21 * s, 12 * s, 2.5 * s);
  lnaFill(ctx, rb.outline, back ? LNA_C.trouserDeep : LNA_C.trouser, LNA_INK, 2);
  // a dobra da calça atrás do joelho e a costura lateral
  ctx.strokeStyle = back ? 'rgba(0,0,0,0.35)' : 'rgba(20,28,40,0.6)'; ctx.lineWidth = 1.2; ctx.lineCap = 'round';
  poly(ctx, [lnaMix(rb.R[1], rb.L[1], 0.3), lnaMix(rb.R[2], rb.L[2], 0.45), lnaMix(rb.R[3], rb.L[3], 0.3)]); ctx.stroke();
  if (!back) lnaRim(ctx, rb.L.slice(0, 3), 0.32);
  // a barra da calça dentro da bota
  // a joelheira: escudo arredondado preso por uma tira, com o losango costurado
  const ang = Math.atan2(ank[1] - knee[1], ank[0] - knee[0]), c = lnaMix(knee, ank, 0.08), n = lnaPerp(knee, ank, 1);
  const pc = [c[0] + n[0] * f * 3 * s, c[1] + n[1] * f * 3 * s];
  ctx.save(); ctx.translate(pc[0], pc[1]); ctx.rotate(ang - Math.PI / 2); ctx.scale(s, s);
  lnaFill(ctx, [[-9, -9], [-4, -13], [5, -13], [10, -8], [10, 7], [4, 12], [-4, 12], [-9, 7]], back ? LNA_C.navyDeep : LNA_C.navy, LNA_INK, 1.8);
  ctx.strokeStyle = back ? 'rgba(80,110,150,0.4)' : LNA_C.navyHi; ctx.lineWidth = 1; ctx.setLineDash([2, 2]);
  poly(ctx, [[-6, -8], [-2, -10.5], [4, -10.5], [7, -6.5], [7, 5.5]]); ctx.stroke(); ctx.setLineDash([]);
  ctx.fillStyle = back ? '#1f2a3a' : '#0d1d30'; ctx.fillRect(-11, 3, 22, 3.4);
  ctx.restore();
  lnaDiamond(ctx, pc, 4.6 * s, ang - Math.PI / 2, back ? LNA_C.kiteDeep : LNA_C.kite, LNA_INK, 1);
  // a bota de cano curto, bico redondo, sola grossa; os cadarços cruzados
  const up = foot[1] < -4 ? Math.atan2(foot[1] - knee[1], foot[0] - knee[0]) - f * Math.PI / 2 : 0;
  ctx.save(); ctx.translate(foot[0], Math.min(foot[1], -1)); ctx.rotate(up); ctx.scale(f * s, s);
  lnaFill(ctx, [[-8, -17], [-10, -4], [-8, 1], [17, 1], [21, -2], [20, -7], [12, -9], [5, -11], [4, -18]], back ? '#1c140e' : LNA_C.boot, LNA_INK, 1.8);
  ctx.fillStyle = back ? '#3a2e24' : '#5a4636'; ctx.fillRect(-9, -2, 29, 3);
  ctx.strokeStyle = LNA_INK; ctx.lineWidth = 1; poly(ctx, [[-9, -2], [20, -2]]); ctx.stroke();
  if (!back) {
    ctx.strokeStyle = LNA_C.paper; ctx.lineWidth = 1;
    for (const y of [-14, -10.5, -7]) { poly(ctx, [[1, y], [7, y + 2.6]]); ctx.stroke(); poly(ctx, [[1, y + 2.6], [7, y]]); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(255,236,214,0.35)'; ctx.lineWidth = 1.2; poly(ctx, [[-7, -15], [-8, -5]]); ctx.stroke();
  }
  ctx.restore();
}

// ---------- o tronco: jaqueta coral, gola marfim, zíper, cinto; a alça da bolsa cruzando o peito ----------
function lnaJacketPts(S, fr) {
  const s = S.R.s, T = fr.T, tw = S.R.tw;
  const at = (a, b) => lnaAt(S, fr, a, b);
  return [at(T * 0.98, -tw * 0.55), at(T * 0.9, -tw * 0.86), at(T * 0.62, -tw * 0.78), at(T * 0.3, -tw * 0.62), at(0, -tw * 0.74), at(-13 * s, -tw * 0.8),
    at(-15 * s, tw * 0.74), at(0, tw * 0.66), at(T * 0.3, tw * 0.66), at(T * 0.58, tw * 0.84), at(T * 0.86, tw * 0.7), at(T * 0.98, tw * 0.3)];
}
function lnaJacket(ctx, S, fr, ex) {
  const s = S.R.s, T = fr.T, tw = S.R.tw;
  const at = (a, b) => lnaAt(S, fr, a, b);
  const body = lnaJacketPts(S, fr);
  lnaFill(ctx, body, LNA_C.coral, null);
  ctx.save(); poly(ctx, body); ctx.closePath(); ctx.clip();
  // o lado das costas na sombra e a luz no peito
  lnaFill(ctx, [at(T * 1.1, -tw * 1.2), at(T * 1.1, -tw * 0.12), at(T * 0.5, -tw * 0.04), at(0, -tw * 0.2), at(-20 * s, -tw * 0.16), at(-20 * s, -tw * 1.2)], LNA_C.coralDeep, null);
  ctx.fillStyle = 'rgba(255,146,120,0.75)'; const lt = at(T * 0.6, tw * 0.42);
  ctx.beginPath(); ctx.ellipse(lt[0], lt[1], 6 * s, 11 * s, Math.atan2(fr.uy, fr.ux), 0, TAU); ctx.fill();
  // a barra da jaqueta: faixa canelada
  lnaFill(ctx, [at(-6 * s, -tw * 1.2), at(-6 * s, tw * 1.2), at(-20 * s, tw * 1.2), at(-20 * s, -tw * 1.2)], LNA_C.coralDeep, null);
  ctx.strokeStyle = 'rgba(28,21,16,0.35)'; ctx.lineWidth = 1;
  for (let i = -4; i <= 4; i++) { poly(ctx, [at(-7 * s, tw * 0.18 * i), at(-15 * s, tw * 0.18 * i)]); ctx.stroke(); }
  // o zíper (de lado, perto da frente) e o bolso de peito com a lapela
  ctx.strokeStyle = LNA_INK; ctx.lineWidth = 1.4;
  poly(ctx, [at(T * 0.94, tw * 0.5), at(T * 0.5, tw * 0.58), at(0, tw * 0.5), at(-14 * s, tw * 0.56)]); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,243,204,0.7)'; ctx.lineWidth = 0.9; ctx.setLineDash([1.5, 2]);
  poly(ctx, [at(T * 0.92, tw * 0.44), at(T * 0.5, tw * 0.52), at(0, tw * 0.44)]); ctx.stroke(); ctx.setLineDash([]);
  lnaFill(ctx, [at(T * 0.62, tw * 0.02), at(T * 0.62, tw * 0.38), at(T * 0.42, tw * 0.36), at(T * 0.42, tw * 0.04)], null, 'rgba(28,21,16,0.55)', 1.1);
  lnaFill(ctx, [at(T * 0.64, tw * 0.0), at(T * 0.64, tw * 0.4), at(T * 0.56, tw * 0.38), at(T * 0.56, tw * 0.02)], LNA_C.coralDeep, LNA_INK, 1);
  ctx.restore();
  ctx.strokeStyle = LNA_INK; ctx.lineWidth = 2.2; ctx.lineJoin = 'round'; poly(ctx, body); ctx.closePath(); ctx.stroke();
  lnaRim(ctx, body.slice(7, 11), 0.38);
  // o cinto azul-marinho com a fivela
  const b0 = at(-2 * s, -tw * 0.76), b1 = at(-3 * s, tw * 0.7);
  ctx.lineCap = 'butt'; ctx.strokeStyle = LNA_INK; ctx.lineWidth = 7 * s; poly(ctx, [b0, b1]); ctx.stroke();
  ctx.strokeStyle = LNA_C.navy; ctx.lineWidth = 4.6 * s; ctx.stroke();
  const bk = at(-2.5 * s, tw * 0.36);
  ctx.fillStyle = LNA_C.kiteDeep; ctx.strokeStyle = LNA_INK; ctx.lineWidth = 1; ctx.fillRect(bk[0] - 3 * s, bk[1] - 3 * s, 6 * s, 6 * s); ctx.strokeRect(bk[0] - 3 * s, bk[1] - 3 * s, 6 * s, 6 * s);
  // a gola marfim dobrada
  const n0 = at(T * 1.04, -tw * 0.42), n1 = at(T * 1.08, tw * 0.28);
  lnaFill(ctx, [n0, at(T * 0.86, -tw * 0.5), at(T * 0.78, tw * 0.1), at(T * 0.84, tw * 0.48), n1, at(T * 1.12, -tw * 0.05)], LNA_C.paper, LNA_INK, 1.6);
  lnaFill(ctx, [at(T * 0.98, tw * 0.02), at(T * 0.8, tw * 0.12), at(T * 0.86, tw * 0.44), at(T * 1.02, tw * 0.3)], LNA_C.paperDeep, null);
  // a alça da bolsa: do ombro da frente até o quadril de trás, couro com pesponto
  const st0 = at(T * 0.96, tw * 0.12), st1 = at(T * 0.4, tw * 0.1), st2 = at(-2 * s, -tw * 0.86);
  ctx.lineCap = 'round'; ctx.strokeStyle = LNA_INK; ctx.lineWidth = 7.4 * s; poly(ctx, [st0, st1, st2]); ctx.stroke();
  ctx.strokeStyle = LNA_C.bag; ctx.lineWidth = 5 * s; ctx.stroke();
  ctx.strokeStyle = 'rgba(255,220,170,0.55)'; ctx.lineWidth = 0.8; ctx.setLineDash([2, 2]); ctx.stroke(); ctx.setLineDash([]);
  ctx.fillStyle = LNA_C.kiteDeep; circle(ctx, st1[0], st1[1], 2.2 * s); ctx.fill(); ctx.strokeStyle = LNA_INK; ctx.lineWidth = 1; ctx.stroke();
  void ex;
}

// ---------- a bolsa de cartas lacrada (balança na alça) ----------
function lnaBag(ctx, S, fr, ex, back) {
  const s = S.R.s, tw = S.R.tw, f = fr.f, c = lnaAt(S, fr, -6 * s, -tw * 0.92);
  const ang = (ex ? ex.bag : 0) + Math.atan2(fr.uy, fr.ux) + Math.PI / 2;
  ctx.save(); ctx.translate(c[0], c[1]); ctx.rotate(ang); ctx.scale(f * s, s);
  // o corpo de couro, a aba, as cartas aparecendo
  lnaFill(ctx, [[-15, 2], [15, 2], [16, 22], [12, 26], [-12, 26], [-16, 22]], back ? LNA_C.bagDeep : LNA_C.bag, LNA_INK, 1.8);
  lnaFill(ctx, [[-11, 2], [-9, -4], [6, -5], [10, 2]], LNA_C.paper, LNA_INK, 1.1);
  lnaFill(ctx, [[-6, 2], [-3, -7], [12, -6], [11, 2]], LNA_C.paperDeep, LNA_INK, 1);
  lnaFill(ctx, [[-16, 1], [16, 1], [15, 13], [3, 17], [-15, 13]], back ? '#4a3018' : LNA_C.bagHi, LNA_INK, 1.8);
  ctx.strokeStyle = 'rgba(255,220,170,0.6)'; ctx.lineWidth = 0.8; ctx.setLineDash([2, 2]);
  poly(ctx, [[-13, 3.5], [13, 3.5], [12.5, 11], [3, 14.5], [-12.5, 11]]); ctx.stroke(); ctx.setLineDash([]);
  // o lacre de cera vermelha: a gota irregular e o losango em relevo
  ctx.fillStyle = LNA_C.seal; ctx.beginPath();
  for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, r = 5.6 + (i % 2) * 1.1; ctx.lineTo(3 + Math.cos(a) * r, 15 + Math.sin(a) * r); }
  ctx.closePath(); ctx.fill(); ctx.strokeStyle = LNA_INK; ctx.lineWidth = 1.1; ctx.stroke();
  lnaDiamond(ctx, [3, 15], 3.2, 0, LNA_C.sealHi, '#7a1018', 0.9);
  ctx.restore();
}

// ---------- braços: manga coral com o punho marfim dobrado, antebraço de pele e a mão ----------
function lnaArm(ctx, S, e, h, back) {
  const s = S.R.s, sh = S.sh, f = Math.sign(S.face) || 1;
  const wrist = lnaMix(e, h, 0.86), cuff = lnaMix(e, h, 0.08);
  const up = lnaRibbon([sh, lnaMix(sh, e, 0.5), e, cuff], 17 * s, 14 * s, 1.5 * s);
  lnaFill(ctx, up.outline, back ? LNA_C.coralDeep : LNA_C.coral, LNA_INK, 2);
  if (!back) lnaRim(ctx, up.L.slice(0, 3), 0.4);
  // o punho dobrado marfim
  const c0 = lnaMix(e, h, 0.0), c1 = lnaMix(e, h, 0.16), cw = lnaPerp(c0, c1, 8 * s);
  lnaFill(ctx, [[c0[0] + cw[0], c0[1] + cw[1]], [c1[0] + cw[0] * 0.92, c1[1] + cw[1] * 0.92], [c1[0] - cw[0] * 0.92, c1[1] - cw[1] * 0.92], [c0[0] - cw[0], c0[1] - cw[1]]], back ? LNA_C.paperDeep : LNA_C.paper, LNA_INK, 1.4);
  // o antebraço de pele
  const fa = lnaRibbon([c1, lnaMix(c1, wrist, 0.5), wrist], 11 * s, 8.5 * s, 1 * s);
  lnaFill(ctx, fa.outline, back ? LNA_C.skinDeep : LNA_C.skin, LNA_INK, 1.8);
  if (!back) lnaRim(ctx, fa.L, 0.35, 1.1, '255,220,190');
  // a munhequeira azul
  const w0 = lnaMix(c1, wrist, 0.82), wn = lnaPerp(c1, wrist, 5.4 * s);
  ctx.strokeStyle = LNA_INK; ctx.lineWidth = 4.4 * s; ctx.lineCap = 'butt'; poly(ctx, [[w0[0] + wn[0], w0[1] + wn[1]], [w0[0] - wn[0], w0[1] - wn[1]]]); ctx.stroke();
  ctx.strokeStyle = back ? LNA_C.navyDeep : LNA_C.navy; ctx.lineWidth = 3 * s; ctx.stroke();
  lnaHand(ctx, wrist, h, s, f, back);
}
// a mão: palma com o polegar (mitene de tinta), alinhada ao antebraço
function lnaHand(ctx, wrist, h, s, f, back) {
  const ang = Math.atan2(h[1] - wrist[1], h[0] - wrist[0]), m = lnaMix(wrist, h, 0.5);
  ctx.save(); ctx.translate(m[0], m[1]); ctx.rotate(ang); ctx.scale(s, s * (Math.cos(ang) >= 0 ? f : -f));
  lnaFill(ctx, [[-5, -5], [3, -6.5], [8, -4.5], [9, 0], [8, 4.5], [2, 5.5], [-5, 4.5]], back ? LNA_C.skinDeep : LNA_C.skin, LNA_INK, 1.6);
  lnaFill(ctx, [[-1, -5.5], [4, -9], [7, -8], [4, -4]], back ? LNA_C.skinDeep : LNA_C.skinHi, LNA_INK, 1.2);
  ctx.strokeStyle = 'rgba(28,21,16,0.55)'; ctx.lineWidth = 0.9;
  for (const y of [-2.2, 0.6, 3]) { ctx.beginPath(); ctx.moveTo(5, y); ctx.lineTo(8.4, y); ctx.stroke(); }
  ctx.restore();
}

// ---------- cabeça: rosto de perfil, cabelo com franja, prendedor de pipa ----------
function lnaHead(ctx, S, view, env) {
  const hr = S.R.hr, H = lnaHeadFrame(S), t = env.time || 0, back = lnaTurned(S);
  const hit = view.flash > 0.2 || (ex => ex && ex.F && /^hit|airHit|launch|cineHit/.test(ex.F.anim || ''))(view.extra);
  ctx.save();
  ctx.transform(H.nx * H.fa, H.ny * H.fa, -H.ux, -H.uy, S.head[0], S.head[1]);
  const P = (x, y) => [x * hr, y * hr];
  // o cabelo de trás (por baixo do crânio)
  lnaFill(ctx, catmullPts([P(-0.1, -1.08), P(-0.78, -0.86), P(-1.1, -0.2), P(-1.0, 0.42), P(-0.66, 0.66), P(-0.3, 0.3)], 2), LNA_C.hair, LNA_INK, 2);
  if (back) {
    // de costas: só a nuca, a cabeleira e a orelha de trás
    lnaFill(ctx, catmullPts([P(0.7, -0.6), P(0.1, -1.08), P(-0.8, -0.8), P(-1.0, 0.1), P(-0.5, 0.7), P(0.4, 0.8), P(0.8, 0.2)], 2), LNA_C.hair, LNA_INK, 2.2);
    ctx.strokeStyle = LNA_C.hairHi; ctx.lineWidth = 1.2;
    for (const k of [-0.4, 0, 0.4]) { poly(ctx, catmullPts([P(k, -0.9), P(k - 0.2, -0.3), P(k - 0.1, 0.4)], 2)); ctx.stroke(); }
    ctx.restore();
    return;
  }
  // o crânio e o rosto: testa alta, nariz pequeno arrebitado, lábios, queixo curto
  const face = [P(-0.86, -0.2), P(-0.62, -0.82), P(0.08, -1.0), P(0.66, -0.78), P(0.9, -0.36), P(0.98, -0.02), P(1.12, 0.16), P(1.0, 0.28), P(1.02, 0.44), P(0.94, 0.58), P(0.96, 0.7), P(0.72, 0.94), P(0.3, 0.98), P(-0.16, 0.76), P(-0.66, 0.4)];
  lnaFill(ctx, face, LNA_C.skin, LNA_INK, 1.9);
  lnaFill(ctx, [P(-0.84, 0.0), P(-0.66, 0.4), P(-0.16, 0.76), P(0.28, 0.96), P(0.3, 0.72), P(0.0, 0.44), P(-0.2, 0.04), P(-0.6, -0.2)], LNA_C.skinDeep, null);
  // a bochecha corada e as sardas
  ctx.fillStyle = 'rgba(232,96,80,0.35)'; ctx.beginPath(); ctx.ellipse(0.58 * hr, 0.3 * hr, 0.2 * hr, 0.12 * hr, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#7a4a30';
  for (const [x, y] of [[0.5, 0.18], [0.62, 0.22], [0.72, 0.14], [0.56, 0.3]]) { circle(ctx, x * hr, y * hr, 0.75); ctx.fill(); }
  // a orelha
  ctx.fillStyle = LNA_C.skin; ctx.beginPath(); ctx.ellipse(-0.1 * hr, 0.1 * hr, 0.16 * hr, 0.24 * hr, 0.1, 0, TAU); ctx.fill();
  ctx.strokeStyle = LNA_INK; ctx.lineWidth = 1.4; ctx.stroke();
  ctx.strokeStyle = LNA_C.skinDeep; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(-0.1 * hr, 0.1 * hr, 0.07 * hr, 0.13 * hr, 0.1, -1, 2); ctx.stroke();
  // o olho grande e atento (fecha no golpe recebido), a íris castanha com brilho; a sobrancelha decidida
  const blink = Math.sin(t * 0.85 + 2.3) > 0.985 ? 0.12 : 1;
  if (hit) {
    ctx.strokeStyle = LNA_INK; ctx.lineWidth = 2; ctx.lineCap = 'round';
    poly(ctx, [P(0.4, -0.2), P(0.6, -0.12), P(0.78, -0.2)]); ctx.stroke();
  } else {
    ctx.fillStyle = '#fbf4e6'; ctx.beginPath(); ctx.ellipse(0.56 * hr, -0.13 * hr, 5.4, 3.6 * blink, -0.05, 0, TAU); ctx.fill();
    ctx.fillStyle = '#5a3418'; circle(ctx, 0.64 * hr, -0.12 * hr, 2.7 * blink); ctx.fill();
    ctx.fillStyle = '#140c08'; circle(ctx, 0.66 * hr, -0.12 * hr, 1.4 * blink); ctx.fill();
    ctx.fillStyle = '#ffffff'; circle(ctx, 0.62 * hr, -0.16 * hr, 0.8 * blink); ctx.fill();
    ctx.strokeStyle = LNA_INK; ctx.lineWidth = 1.8; ctx.lineCap = 'round';
    poly(ctx, [P(0.3, -0.2), P(0.52, -0.31), P(0.84, -0.22), P(0.94, -0.3)]); ctx.stroke();
  }
  ctx.strokeStyle = LNA_C.hair; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
  poly(ctx, [P(0.32, -0.46), P(0.56, -0.56), P(0.86, -0.46)]); ctx.stroke();
  // o nariz e a boca (aberta no grito do golpe recebido)
  ctx.strokeStyle = LNA_C.skinDeep; ctx.lineWidth = 1.1; poly(ctx, [P(1.02, 0.2), P(0.9, 0.26)]); ctx.stroke();
  if (hit) { ctx.fillStyle = '#5e1c16'; ctx.beginPath(); ctx.ellipse(0.86 * hr, 0.56 * hr, 3, 2.6, 0, 0, TAU); ctx.fill(); }
  else { ctx.strokeStyle = '#8a3a2a'; ctx.lineWidth = 1.5; poly(ctx, [P(0.74, 0.56), P(0.86, 0.6), P(0.97, 0.54)]); ctx.stroke(); }
  // o cabelo: a calota escura, a franja curta varrida para a frente e o prendedor de pipa amarelo
  const cap = catmullPts([P(0.86, -0.4), P(0.6, -0.96), P(-0.1, -1.18), P(-0.8, -0.92), P(-1.08, -0.3), P(-0.98, 0.24), P(-0.66, 0.36), P(-0.42, 0.02), P(-0.26, -0.28), P(0.2, -0.5), P(0.5, -0.52), P(0.7, -0.34)], 3);
  lnaFill(ctx, cap, LNA_C.hair, LNA_INK, 2.2);
  ctx.strokeStyle = LNA_C.hairHi; ctx.lineWidth = 1.4; ctx.lineCap = 'round';
  poly(ctx, catmullPts([P(0.4, -0.84), P(-0.1, -1.02), P(-0.62, -0.84)], 2)); ctx.stroke();
  poly(ctx, catmullPts([P(0.1, -0.72), P(-0.4, -0.78), P(-0.8, -0.5)], 2)); ctx.stroke();
  const bang = catmullPts([P(0.66, -0.7), P(0.9, -0.46), P(0.82, -0.26)], 2);
  ctx.fillStyle = LNA_INK; taper(ctx, bang, 6, 1.5); ctx.fill();
  ctx.fillStyle = LNA_C.hair; taper(ctx, bang, 4, 0.8); ctx.fill();
  lnaDiamond(ctx, P(-0.32, -0.74), 4.2, -0.4, LNA_C.kite, LNA_INK, 1.1);
  ctx.restore();
}

// ---------- tranças curtas (cordas do aparelho) ----------
function lnaBraid(ctx, R, s, back) {
  if (!R || !R.ready) return;
  const pts = catmullPts(R.pts.map(p => [p[0], p[1]]), 3);
  ctx.fillStyle = LNA_INK; taper(ctx, pts, 8.4 * s, 4.6 * s); ctx.fill();
  ctx.fillStyle = back ? '#1a100c' : LNA_C.hair; taper(ctx, pts, 6.2 * s, 3 * s); ctx.fill();
  // os gomos da trança
  ctx.strokeStyle = back ? 'rgba(90,58,42,0.5)' : LNA_C.hairHi; ctx.lineWidth = 1.1; ctx.lineCap = 'round';
  for (let i = 2; i < pts.length - 2; i += 2) {
    const a = pts[i - 1], b = pts[i + 1], n = lnaPerp(a, b, 2.6 * s), c = pts[i];
    ctx.beginPath(); ctx.moveTo(c[0] + n[0], c[1] + n[1]); ctx.quadraticCurveTo(c[0] + (b[0] - a[0]) * 0.4, c[1] + (b[1] - a[1]) * 0.4, c[0] - n[0], c[1] - n[1]); ctx.stroke();
  }
  // a fita coral na ponta e o tufo
  const e = R.pts[R.n - 1], q = R.pts[R.n - 2], ang = Math.atan2(e[1] - q[1], e[0] - q[0]);
  ctx.save(); ctx.translate(e[0], e[1]); ctx.rotate(ang); ctx.scale(s, s);
  lnaFill(ctx, [[-3, -4], [3, -3], [3, 3], [-3, 4]], back ? LNA_C.coralDeep : LNA_C.coral, LNA_INK, 1.1);
  lnaFill(ctx, [[3, -2.5], [9, -3.4], [8, 0], [9, 3.4], [3, 2.5]], back ? '#1a100c' : LNA_C.hair, LNA_INK, 1);
  ctx.restore();
}

// ---------- a pipa e a rabiola ----------
function lnaTail(ctx, ex, s) {
  const R = ex.tail;
  if (!R.ready) return;
  const pts = catmullPts(R.pts.map(p => [p[0], p[1]]), 2);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = LNA_INK; ctx.lineWidth = 3.2; poly(ctx, pts); ctx.stroke();
  ctx.strokeStyle = LNA_C.paper; ctx.lineWidth = 1.5; ctx.stroke();
  // os três laços: gravatinhas de papel de seda atravessadas na linha
  LNA_TAIL_BOWS.forEach((i, k) => {
    if (i >= R.n) return;
    const p = R.pts[i], a = R.pts[i - 1], ang = Math.atan2(p[1] - a[1], p[0] - a[0]) + Math.PI / 2, w = (9 - k) * s, flap = Math.sin(ex.t * 0.3 + k * 1.7) * 0.25;
    ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(ang);
    lnaFill(ctx, [[0, 0], [-w, -w * (0.55 + flap)], [-w * 0.9, w * (0.5 - flap)]], LNA_C.tail[k], LNA_INK, 1.3);
    lnaFill(ctx, [[0, 0], [w, -w * (0.5 + flap)], [w * 0.9, w * (0.55 - flap)]], LNA_C.tail[k], LNA_INK, 1.3);
    ctx.fillStyle = LNA_INK; circle(ctx, 0, 0, 1.8); ctx.fill();
    ctx.restore();
  });
}
function lnaKite(ctx, S, ex) {
  const K = ex.kite;
  if (!K) return;
  const s = S.R.s, o = clamp(ex.open, 0, 1.1), c = lnaMix(lnaMix(K.wB, K.wF, 0.5), lnaMix(K.top, K.bot, 0.5), 0.5);
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  // as asas de papel marfim acima dos ombros: nascem das bordas de cima e crescem com a abertura
  if (o > 0.12) {
    const k = clamp((o - 0.12) / 0.88, 0, 1.15);
    for (const w of [K.wB, K.wF]) {
      const dx = w[0] - c[0], dy = w[1] - c[1], ux = K.top[0] - c[0], uy = K.top[1] - c[1];
      const tip = [w[0] + dx * 0.34 * k + ux * 0.5 * k, w[1] + dy * 0.34 * k + uy * 0.5 * k];
      const mid = lnaMix(K.top, w, 0.55);
      lnaFill(ctx, [K.top, tip, w, mid], LNA_C.paper, LNA_INK, 1.8);
      ctx.strokeStyle = 'rgba(160,140,100,0.7)'; ctx.lineWidth = 1; poly(ctx, [lnaMix(K.top, w, 0.15), lnaMix(tip, w, 0.4)]); ctx.stroke();
    }
  }
  // o losango amarelo com os quatro painéis (um mais claro, um na sombra)
  lnaFill(ctx, [K.top, K.wF, K.bot, K.wB], LNA_C.kite, LNA_INK, 2.2);
  lnaFill(ctx, [K.top, K.wF, c], LNA_C.kiteHi, null);
  lnaFill(ctx, [K.bot, K.wB, c], LNA_C.kiteDeep, null);
  // o amassado do pouso: vincos em zigue-zague
  if (ex.crumple > 0.05) {
    ctx.strokeStyle = `rgba(120,90,20,${0.8 * ex.crumple})`; ctx.lineWidth = 1.2;
    poly(ctx, [lnaMix(K.wB, K.top, 0.4), lnaMix(c, K.top, 0.3), lnaMix(K.wF, K.top, 0.5), c, lnaMix(K.wB, K.bot, 0.5), lnaMix(c, K.bot, 0.5)]); ctx.stroke();
  }
  // as varetas: a coluna e a travessa (a travessa só aparece aberta); o vinco do papel dobrado
  ctx.strokeStyle = LNA_INK; ctx.lineWidth = 4 * s; poly(ctx, [K.top, K.bot]); ctx.stroke();
  ctx.strokeStyle = LNA_C.rod; ctx.lineWidth = 2.2 * s; ctx.stroke();
  if (o > 0.2) {
    ctx.strokeStyle = LNA_INK; ctx.lineWidth = 4 * s; poly(ctx, [K.wB, K.wF]); ctx.stroke();
    ctx.strokeStyle = LNA_C.rodHi; ctx.lineWidth = 2.2 * s; ctx.stroke();
  } else {
    ctx.strokeStyle = 'rgba(120,90,20,0.7)'; ctx.lineWidth = 1; poly(ctx, [lnaMix(K.top, K.wF, 0.5), lnaMix(K.bot, K.wF, 0.5)]); ctx.stroke();
  }
  ctx.strokeStyle = LNA_INK; ctx.lineWidth = 2.2; poly(ctx, [K.top, K.wF, K.bot, K.wB]); ctx.closePath(); ctx.stroke();
  // o selo do correio no centro: o losango coral
  lnaDiamond(ctx, c, (4 + 4 * Math.min(1, o)) * s, Math.atan2(K.top[1] - K.bot[1], K.top[0] - K.bot[0]) + Math.PI / 2, LNA_C.coral, LNA_INK, 1.2);
}

// ---------- o que ela segura: a vareta, a pipa dobrada como lâmina, o envelope ----------
function lnaRod(ctx, S, s) {
  const d = [S.hF[0] - S.eF[0], S.hF[1] - S.eF[1]], L = Math.hypot(d[0], d[1]) || 1, u = [d[0] / L, d[1] / L];
  const a = [S.hF[0] - u[0] * 10 * s, S.hF[1] - u[1] * 10 * s], b = [S.hF[0] + u[0] * 62 * s, S.hF[1] + u[1] * 62 * s];
  ctx.lineCap = 'round'; ctx.strokeStyle = LNA_INK; ctx.lineWidth = 5 * s; poly(ctx, [a, b]); ctx.stroke();
  ctx.strokeStyle = LNA_C.rodHi; ctx.lineWidth = 2.8 * s; ctx.stroke();
  ctx.strokeStyle = LNA_C.seal; ctx.lineWidth = 3.4 * s; poly(ctx, [lnaMix(a, b, 0.86), b]); ctx.stroke();
}
function lnaBladeKite(ctx, S, s) {
  const d = [S.hF[0] - S.eF[0], S.hF[1] - S.eF[1]], L = Math.hypot(d[0], d[1]) || 1, u = [d[0] / L, d[1] / L], n = [-u[1] * 9 * s, u[0] * 9 * s];
  const a = S.hF, b = [a[0] + u[0] * 78 * s, a[1] + u[1] * 78 * s], m = lnaMix(a, b, 0.38);
  lnaFill(ctx, [a, [m[0] + n[0], m[1] + n[1]], b, [m[0] - n[0], m[1] - n[1]]], LNA_C.kite, LNA_INK, 2);
  lnaFill(ctx, [a, [m[0] + n[0], m[1] + n[1]], b], LNA_C.kiteHi, null);
  ctx.strokeStyle = LNA_C.rod; ctx.lineWidth = 1.6 * s; poly(ctx, [a, b]); ctx.stroke();
}
function lnaEnvelope(ctx, p, ang, s, open) {
  ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(ang); ctx.scale(s, s);
  lnaFill(ctx, [[-13, -8], [13, -8], [13, 8], [-13, 8]], LNA_C.paper, LNA_INK, 1.6);
  ctx.strokeStyle = 'rgba(28,21,16,0.55)'; ctx.lineWidth = 1; poly(ctx, [[-13, 8], [0, -1], [13, 8]]); ctx.stroke();
  lnaFill(ctx, open ? [[-13, -8], [0, -18], [13, -8]] : [[-13, -8], [0, 2], [13, -8]], LNA_C.paperDeep, LNA_INK, 1.3);
  ctx.fillStyle = LNA_C.seal; circle(ctx, 0, open ? -9 : 1, 3.4); ctx.fill(); ctx.strokeStyle = LNA_INK; ctx.lineWidth = 0.9; ctx.stroke();
  ctx.restore();
}
// a carta na mão, nas cenas: conferir (entrada), o gesto parado, a carta lançada e a vitória
function lnaHeldLetter(ctx, S, F, s) {
  const a = F.anim, af = F.af || 0, mid = lnaMix(S.hF, S.hB, 0.5), ang = Math.atan2(S.hF[1] - S.eF[1], S.hF[0] - S.eF[0]) * 0.3;
  if ((a === 'intro' && af >= 86 && af < 122) || (a === 'fid.lnaLetter' && af >= 6 && af < 26)) lnaEnvelope(ctx, mid, ang, s, false);
  else if (a === 'mv.SN' && af >= 5 && af < 11) lnaEnvelope(ctx, S.hF, ang, s * 0.9, false);
  else if (a === 'victory' && af >= 30) lnaEnvelope(ctx, [S.hF[0], S.hF[1] - 6 * s], -0.3 * (Math.sign(S.face) || 1), s * 1.1, false);
  else if (a === 'victory' && af >= 8) {
    // a carta escapa da bolsa e sobe girando; ela a agarra no quadro 30
    const u = (af - 8) / 22, from = lnaAt(S, lnaFrame(S), -6 * s, -S.R.tw), to = [S.hF[0], S.hF[1] - 6 * s];
    const p = [lerp(from[0], to[0], u), lerp(from[1], to[1], u) - Math.sin(u * Math.PI) * 70 * s];
    lnaEnvelope(ctx, p, u * 7, s, false);
  }
}

// ---------- contorno de silhueta (atrás de tudo) ----------
const LNA_HALO_INK = 6, LNA_HALO_LIGHT = 11;
function lnaHaloPass(ctx, S, view, w, style) {
  const s = S.R.s, fr = lnaFrame(S);
  ctx.strokeStyle = style; ctx.fillStyle = style; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const bone = (pts, width) => { ctx.lineWidth = width + w; poly(ctx, pts); ctx.stroke(); };
  for (const [k, f] of [[S.kB, S.fB], [S.kF, S.fF]]) { bone([S.hip, k], 20 * s); bone([k, [f[0], Math.min(f[1], -1) - 7 * s]], 15 * s); }
  ctx.lineWidth = w; poly(ctx, lnaJacketPts(S, fr)); ctx.closePath(); ctx.fill(); ctx.stroke();
  for (const [e, h] of [[S.eB, S.hB], [S.eF, S.hF]]) { bone([S.sh, e], 15 * s); bone([e, h], 11 * s); }
  ctx.lineWidth = w; ctx.beginPath(); ctx.arc(S.head[0], S.head[1], S.R.hr * 1.12, 0, TAU); ctx.fill(); ctx.stroke();
  const K = view.extra && view.extra.kite;
  if (K) { ctx.lineWidth = w; poly(ctx, [K.top, K.wF, K.bot, K.wB]); ctx.closePath(); ctx.fill(); ctx.stroke(); }
}
function lnaHalo(ctx, S, view, vis) {
  if (!view.extra || vis < 0.05) return;
  ctx.save(); ctx.globalAlpha *= vis;
  lnaHaloPass(ctx, S, view, LNA_HALO_LIGHT, 'rgba(255,236,214,0.4)');
  lnaHaloPass(ctx, S, view, LNA_HALO_INK, LNA_INK);
  ctx.restore();
}

Object.assign(LNA_DEF.look, {
  attach: lnaLookAttach,
  // atrás do corpo: o contorno de silhueta, a rabiola, a pipa, a trança de lá e o braço de trás
  drawBack(ctx, S, view) {
    const vis = S.P[PX.vis], ex = view.extra;
    if (!ex) return;
    lnaHalo(ctx, S, view, vis);
    ctx.save(); ctx.globalAlpha = vis;
    lnaTail(ctx, ex, S.R.s);
    lnaKite(ctx, S, ex);
    lnaBraid(ctx, ex.braid[1], S.R.s, true);
    ctx.restore();
  },
  // o corpo: braço de trás, pernas, bolsa, jaqueta, cabeça e a trança de cá
  drawBody(ctx, S, view, env) {
    const vis = S.P[PX.vis], ex = view.extra;
    if (!ex) return;
    const fr = lnaFrame(S);
    ctx.save(); ctx.globalAlpha = vis;
    lnaArm(ctx, S, S.eB, S.hB, true);
    lnaLeg(ctx, S, S.kB, S.fB, true);
    lnaLeg(ctx, S, S.kF, S.fF, false);
    lnaJacket(ctx, S, fr, ex);
    lnaBag(ctx, S, fr, ex, lnaTurned(S));
    // o pescoço
    const nb = lnaMix(S.neck, S.hip, 0.06), nt = lnaMix(S.neck, S.head, 0.5);
    ctx.lineCap = 'round'; ctx.strokeStyle = LNA_INK; ctx.lineWidth = 11 * S.R.s; poly(ctx, [nb, nt]); ctx.stroke();
    ctx.strokeStyle = LNA_C.skinDeep; ctx.lineWidth = 8 * S.R.s; ctx.stroke();
    lnaHead(ctx, S, view, env || {});
    lnaBraid(ctx, ex.braid[0], S.R.s, false);
    ctx.restore();
  },
  // na frente: o braço da frente, o que a mão segura e a carta das cenas
  drawFront(ctx, S, view) {
    const vis = S.P[PX.vis], ex = view.extra;
    if (!ex) return;
    const s = S.R.s;
    ctx.save(); ctx.globalAlpha = vis;
    if (S.P[PX.nk] > 0.5) lnaRod(ctx, S, s);
    if (S.P[PX.pl] > 0.5) lnaBladeKite(ctx, S, s);
    lnaArm(ctx, S, S.eF, S.hF, false);
    if (ex.F) lnaHeldLetter(ctx, S, ex.F, s);
    ctx.restore();
  },
});
