// Arcanos — Mestre dos Portais, o Porteiro do Avesso: desenho do corpo e da Chave-Mestra.
// Alto e magro, ereto como porteiro de hotel antigo. Lê a 30% por duas formas: o QUEPE ALTO de pala dura e as DUAS
// CAUDAS LONGAS do fraque (até a panturrilha). O tronco é uma JAQUETA DE LIBRÉ CURTA, até a cintura, de gola alta, com
// duas fileiras de botões de latão (nada de sobretudo: fica longe do Constantino), dragona de franja no ombro e o cinto
// de fivela em forma de fechadura. Luvas brancas de contorno grosso, calça reta com o filete de latão, botinas
// engraxadas. O rosto é uma MÁSCARA OVAL PRETA com uma FECHADURA RECORTADA por onde sai a luz do Dia. A Chave-Mestra
// (arma `spear` curta: tip = palhetão, butt = anel) é de ferro e latão, do tamanho de um braço e meio.
// Contorno de tinta escuro em tudo e FIO DE LUZ ÂMBAR na pala, nas caudas e nas costas da libré: lê em fundo claro
// (Templo Nevado) e escuro. No espelho, o slot 1 veste a libré cor de vinho (o latão e a luz ficam).
// Camadas e HUD em draw-gate-extra.js; aparelho físico em draw-gate-rig.js; perfil de movimento em draw-gate-motion.js.
'use strict';

const prtMix = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
function prtSide(a, b, w) { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; return [-dy / L * w, dx / L * w]; }
function prtFill(ctx, pts, fill, edge, w = 1.6) {
  poly(ctx, pts); ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = w; ctx.stroke(); }
}
// faixa afinada ao longo de uma polilinha: lados L e R e o contorno
function prtRibbon(pts, w0, w1, bulge = 0) {
  const n = pts.length, L = [], R = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], k = n > 1 ? i / (n - 1) : 0;
    const w = lerp(w0, w1, k) + bulge * Math.sin(Math.PI * k), nn = prtSide(a, b, w / 2);
    L.push([pts[i][0] + nn[0], pts[i][1] + nn[1]]); R.push([pts[i][0] - nn[0], pts[i][1] - nn[1]]);
  }
  return { L, R, outline: L.concat(R.slice().reverse()) };
}
// brilho macio (aditivo)
function prtGlow(ctx, p, r, a, rgb = PRT_DAY_RGB) {
  if (a < 0.02 || !(r > 0)) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(p[0], p[1], r * 0.15, p[0], p[1], r);
  g.addColorStop(0, `rgba(${rgb},${0.55 * a})`); g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g; circle(ctx, p[0], p[1], r); ctx.fill();
  ctx.restore();
}
// a paleta do lado: o slot 1 veste vinho (o espelho gate × gate se lê de longe)
const PRT_WINE = { slate: '#2c1d2b', slateLo: '#170f17', slateHi: '#4a3048', trouser: '#1c141c' };
function prtPal(view) {
  const K = PRT_DEF.look.prt;
  if (!view || view.slot !== 1) return K;
  return view.prtPalCache || (view.prtPalCache = Object.assign({}, K, PRT_WINE));
}

// ---------- a calça reta, o filete de latão e a botina ----------
function prtLeg(ctx, S, knee, foot, s, back, K) {
  const hip = S.hip, ank = prtMix(knee, foot, 0.9);
  const rb = prtRibbon([hip, prtMix(hip, knee, 0.5), knee, prtMix(knee, ank, 0.5), ank], 16 * s, 12 * s);
  prtFill(ctx, rb.outline, back ? K.slateLo : K.trouser, K.ink, 2);
  // o filete de latão da calça de libré, pela costura de fora
  ctx.strokeStyle = back ? 'rgba(122,90,30,0.7)' : K.brass; ctx.lineWidth = 1.4 * s; ctx.lineCap = 'round';
  poly(ctx, rb.L.slice(1, rb.L.length - 1)); ctx.stroke();
  // vinco do joelho
  ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = 1.1;
  const kq = prtMix(knee, hip, 0.12), w = prtSide(hip, knee, 5 * s);
  poly(ctx, [[kq[0] + w[0], kq[1] + w[1]], [knee[0] - w[0] * 0.3, knee[1] - w[1] * 0.3]]); ctx.stroke();
  // a botina engraxada (cano curto, salto, bico), virada para onde o pé aponta
  const f = Math.sign(S.face) || 1, up = foot[1] < -4 ? Math.atan2(foot[1] - knee[1], foot[0] - knee[0]) - f * Math.PI / 2 : 0;
  ctx.save();
  ctx.translate(foot[0], Math.min(foot[1], -1)); ctx.rotate(up); ctx.scale(f * s, s);
  const boot = [[-7, -15], [-8, -4], [-8, 0], [-2, 1], [17, 1], [20, -2], [17, -6], [7, -8], [6, -15]];
  prtFill(ctx, boot, back ? '#08090d' : K.boot, K.ink, 1.8);
  ctx.fillStyle = back ? '#05060a' : '#26283a'; ctx.fillRect(-8, -1, 6, 2.2);
  ctx.strokeStyle = 'rgba(200,210,240,0.45)'; ctx.lineWidth = 1.2; poly(ctx, [[2, -6], [14, -4.5]]); ctx.stroke();
  ctx.strokeStyle = K.brassLo; ctx.lineWidth = 1; poly(ctx, [[-7, -12], [5, -12]]); ctx.stroke();
  ctx.restore();
}

// ---------- a jaqueta de libré curta ----------
function prtTorso(ctx, S, fr, K, ex) {
  const s = S.R.s, T = fr.T, tw = S.R.tw * 1.08, ka = fr.fa;
  const at = (a, b) => [S.hip[0] + fr.ux * a + fr.nx * b * ka, S.hip[1] + fr.uy * a + fr.ny * b * ka];
  // ombro largo e cintura fina: o porteiro empertigado
  const body = [at(T * 1.0, -tw * 0.5), at(T * 0.94, -tw * 0.78), at(T * 0.6, -tw * 0.62), at(T * 0.22, -tw * 0.5), at(2 * s, -tw * 0.56),
    at(2 * s, tw * 0.6), at(T * 0.2, tw * 0.52), at(T * 0.58, tw * 0.66), at(T * 0.9, tw * 0.7), at(T * 1.0, tw * 0.42)];
  prtFill(ctx, body, K.slate, null);
  // sombra nas costas e luz no peito
  prtFill(ctx, [at(T * 0.98, -tw * 0.52), at(T * 0.94, -tw * 0.78), at(T * 0.6, -tw * 0.62), at(T * 0.22, -tw * 0.5), at(2 * s, -tw * 0.56), at(2 * s, -tw * 0.2), at(T * 0.9, -tw * 0.28)], K.slateLo, null);
  prtFill(ctx, [at(T * 0.9, tw * 0.62), at(T * 0.55, tw * 0.6), at(T * 0.25, tw * 0.48), at(T * 0.3, tw * 0.36), at(T * 0.86, tw * 0.46)], K.slateHi, null);
  // o peitilho cruzado (jaquetão): a borda da frente desce da gola até a cintura, em diagonal
  ctx.strokeStyle = K.ink; ctx.lineWidth = 1.6;
  poly(ctx, [at(T * 0.96, tw * 0.1), at(T * 0.62, tw * 0.5), at(T * 0.1, tw * 0.44)]); ctx.stroke();
  ctx.strokeStyle = 'rgba(241,207,122,0.45)'; ctx.lineWidth = 1;
  poly(ctx, [at(T * 0.95, tw * 0.06), at(T * 0.62, tw * 0.44), at(T * 0.12, tw * 0.38)]); ctx.stroke();
  // duas fileiras de botões de latão (três em cada), as fileiras se aproximando na cintura
  for (let i = 0; i < 3; i++) {
    const a = T * (0.78 - i * 0.24), spread = lerp(0.36, 0.26, i / 2);
    for (const b of [0.36 - spread * 0.85, 0.36 + spread * 0.45]) {
      const p = at(a, tw * b), r = 2.4 * s;
      ctx.fillStyle = K.brass; circle(ctx, p[0], p[1], r); ctx.fill();
      ctx.strokeStyle = K.ink; ctx.lineWidth = 1; ctx.stroke();
      ctx.fillStyle = K.brassHi; circle(ctx, p[0] - r * 0.3, p[1] - r * 0.3, r * 0.4); ctx.fill();
    }
  }
  // o contorno de tinta e o fio de luz âmbar nas costas (lê no fundo escuro)
  prtFill(ctx, body, null, K.ink, 2.2);
  ctx.strokeStyle = `rgba(${PRT_AMBER_RGB},0.55)`; ctx.lineWidth = 1.2;
  poly(ctx, [at(T * 0.92, -tw * 0.7), at(T * 0.6, -tw * 0.56), at(T * 0.24, -tw * 0.45), at(5 * s, -tw * 0.5)]); ctx.stroke();
  // o cinto de couro e a fivela em forma de fechadura
  const belt = [at(7 * s, -tw * 0.6), at(7 * s, tw * 0.62), at(-3 * s, tw * 0.6), at(-3 * s, -tw * 0.58)];
  prtFill(ctx, belt, '#14110f', K.ink, 1.5);
  const bk = at(2 * s, tw * 0.48);
  ctx.save(); ctx.translate(bk[0], bk[1]); ctx.rotate(Math.atan2(fr.uy, fr.ux) + Math.PI / 2);
  ctx.fillStyle = K.brass; ctx.strokeStyle = K.ink; ctx.lineWidth = 1.1;
  ctx.beginPath(); ctx.rect(-4.6 * s, -4.4 * s, 9.2 * s, 8.8 * s); ctx.fill(); ctx.stroke();
  ctx.fillStyle = K.ink; circle(ctx, 0, -1.2 * s, 1.5 * s); ctx.fill();
  poly(ctx, [[-0.9 * s, -0.6 * s], [0.9 * s, -0.6 * s], [1.4 * s, 2.8 * s], [-1.4 * s, 2.8 * s]]); ctx.closePath(); ctx.fill();
  ctx.restore();
  // a gola alta, com o galão de latão
  const col = [at(T * 0.96, -tw * 0.44), at(T * 1.13, -tw * 0.4), at(T * 1.14, tw * 0.3), at(T * 0.97, tw * 0.4)];
  prtFill(ctx, col, K.slate, K.ink, 1.6);
  ctx.strokeStyle = K.brass; ctx.lineWidth = 1.5 * s; poly(ctx, [at(T * 1.11, -tw * 0.38), at(T * 1.12, tw * 0.28)]); ctx.stroke();
  // a insígnia da gola: uma chavinha
  const ins = at(T * 1.04, tw * 0.18);
  ctx.strokeStyle = K.brassHi; ctx.lineWidth = 1.1; circle(ctx, ins[0], ins[1], 1.7 * s); ctx.stroke();
  poly(ctx, [ins, at(T * 1.04, tw * 0.02)]); ctx.stroke();
  // a dragona de franja no ombro: latão com os fios caindo
  const sh = S.sh, ep = at(T * 0.93, -tw * 0.18);
  prtFill(ctx, [prtMix(ep, sh, -0.2), prtMix(ep, sh, 1.15), at(T * 0.88, tw * 0.3), at(T * 0.86, -tw * 0.4)], K.brass, K.ink, 1.2);
  ctx.strokeStyle = K.brassHi; ctx.lineWidth = 1;
  for (let i = 0; i < 5; i++) { const p = prtMix(at(T * 0.87, -tw * 0.36), at(T * 0.87, tw * 0.28), i / 4); poly(ctx, [p, [p[0] - fr.ux * 5 * s, p[1] - fr.uy * 5 * s]]); ctx.stroke(); }
  if (ex && ex.jolt > 0.3) { ctx.strokeStyle = `rgba(${PRT_AMBER_RGB},${0.4 * ex.jolt})`; ctx.lineWidth = 2; poly(ctx, body); ctx.closePath(); ctx.stroke(); }
}

// ---------- manga de libré e luva branca ----------
function prtArm(ctx, sh, el, hand, s, back, K, holding) {
  const wrist = prtMix(el, hand, 0.8);
  const rb = prtRibbon([sh, prtMix(sh, el, 0.5), el, prtMix(el, wrist, 0.5), wrist], 13 * s, 10 * s, 1.5 * s);
  prtFill(ctx, rb.outline, back ? K.slateLo : K.slate, K.ink, 2);
  if (!back) { ctx.strokeStyle = 'rgba(255,255,255,0.12)'; ctx.lineWidth = 1.2; poly(ctx, rb.L.slice(1, -1)); ctx.stroke(); }
  // os galões de latão do punho
  ctx.strokeStyle = back ? PRT_BRASS_LO : K.brass; ctx.lineWidth = 1.5 * s;
  for (const u of [0.62, 0.86]) {
    const p = prtMix(el, wrist, u), w = prtSide(el, wrist, 5.6 * s);
    poly(ctx, [[p[0] + w[0], p[1] + w[1]], [p[0] - w[0], p[1] - w[1]]]); ctx.stroke();
  }
  prtGlove(ctx, wrist, hand, s, back, K, holding);
}
// a luva branca: punho largo, mão fechada (segurando a chave) ou aberta; contorno grosso para ler no fundo claro
function prtGlove(ctx, wrist, hand, s, back, K, holding) {
  const dx = hand[0] - wrist[0], dy = hand[1] - wrist[1], L = Math.hypot(dx, dy) || 1, ang = Math.atan2(dy, dx);
  const base = back ? K.gloveLo : K.glove;
  ctx.save(); ctx.translate(wrist[0], wrist[1]); ctx.rotate(ang);
  // o punho da luva, alargado
  prtFill(ctx, [[-2 * s, -6.2 * s], [3 * s, -5.2 * s], [3 * s, 5.2 * s], [-2 * s, 6.2 * s]], base, K.ink, 2.4);
  ctx.translate(L + 2 * s, 0);
  if (holding) {
    ctx.beginPath(); ctx.ellipse(0, 0, 6.4 * s, 5.6 * s, 0, 0, TAU); ctx.fillStyle = base; ctx.fill();
    ctx.strokeStyle = K.ink; ctx.lineWidth = 2.6; ctx.stroke();
    ctx.strokeStyle = 'rgba(13,15,22,0.5)'; ctx.lineWidth = 0.9;
    for (const y of [-2, 0.5, 3]) { poly(ctx, [[1.5 * s, y * s], [5.5 * s, y * s]]); ctx.stroke(); }
  } else {
    ctx.beginPath(); ctx.ellipse(2 * s, 0, 8.2 * s, 4.8 * s, 0, 0, TAU); ctx.fillStyle = base; ctx.fill();
    ctx.strokeStyle = K.ink; ctx.lineWidth = 2.6; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(-1 * s, -4.4 * s, 3.4 * s, 2 * s, -0.6, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(13,15,22,0.45)'; ctx.lineWidth = 0.9;
    poly(ctx, [[4 * s, -1.4 * s], [9.5 * s, -1.2 * s]]); ctx.stroke(); poly(ctx, [[4 * s, 1.2 * s], [9.5 * s, 1.4 * s]]); ctx.stroke();
  }
  ctx.restore();
}

// ---------- a cabeça: nuca, máscara oval com a fechadura acesa, o quepe alto e a jugular ----------
function prtHead(ctx, S, ex, K) {
  const hr = S.R.hr, c = S.head, s = S.R.s, H = prtHeadFrame(S);
  const at = (a, b) => [c[0] + H.ux * a * hr + H.nx * b * hr, c[1] + H.uy * a * hr + H.ny * b * hr];
  // pescoço (a gola alta cobre quase todo)
  ctx.strokeStyle = K.ink; ctx.lineWidth = 9 * s; ctx.lineCap = 'round'; poly(ctx, [S.neck, prtMix(S.neck, c, 0.6)]); ctx.stroke();
  ctx.strokeStyle = PRT_DEF.look.skin.shade; ctx.lineWidth = 6 * s; poly(ctx, [S.neck, prtMix(S.neck, c, 0.6)]); ctx.stroke();
  // a nuca: cabelo curto escuro e a orelha
  ctx.fillStyle = '#17130f'; circle(ctx, c[0], c[1], hr); ctx.fill();
  ctx.strokeStyle = K.ink; ctx.lineWidth = 2.2; circle(ctx, c[0], c[1], hr); ctx.stroke();
  const ear = at(0.05, -0.18);
  ctx.fillStyle = PRT_DEF.look.skin.base; ctx.beginPath(); ctx.ellipse(ear[0], ear[1], hr * 0.18, hr * 0.26, Math.atan2(H.uy, H.ux), 0, TAU); ctx.fill();
  ctx.strokeStyle = K.ink; ctx.lineWidth = 1.2; ctx.stroke();
  // a máscara oval preta, do lado do rosto, com o filete de latão na borda
  const mc = at(-0.04, 0.34), rot = Math.atan2(H.uy, H.ux);
  ctx.beginPath(); ctx.ellipse(mc[0], mc[1], hr * 0.98, hr * 0.74, rot, 0, TAU);
  ctx.fillStyle = K.mask; ctx.fill(); ctx.strokeStyle = K.ink; ctx.lineWidth = 2.2; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(mc[0], mc[1], hr * 0.86, hr * 0.62, rot, -0.3, 1.9);
  ctx.strokeStyle = `rgba(${PRT_BRASS_RGB},0.8)`; ctx.lineWidth = 1.1; ctx.stroke();
  // a fechadura recortada: círculo e trapézio, e a luz do Dia que sai por ela
  const heat = ex ? ex.heat : 0, lit = 0.55 + 0.45 * heat;
  const kc = at(0.2, 0.52), k0 = at(0.08, 0.52), k1 = at(-0.34, 0.52), side = [H.nx * hr, H.ny * hr];
  const hole = () => {
    ctx.beginPath(); ctx.arc(kc[0], kc[1], hr * 0.17, 0, TAU);
    ctx.moveTo(k0[0] + side[0] * 0.07, k0[1] + side[1] * 0.07);
    ctx.lineTo(k1[0] + side[0] * 0.15, k1[1] + side[1] * 0.15);
    ctx.lineTo(k1[0] - side[0] * 0.15, k1[1] - side[1] * 0.15);
    ctx.lineTo(k0[0] - side[0] * 0.07, k0[1] - side[1] * 0.07); ctx.closePath();
  };
  prtGlow(ctx, kc, hr * (1.1 + heat), lit);
  hole(); ctx.fillStyle = PRT_DAY; ctx.fill();
  ctx.save(); hole(); ctx.clip();
  ctx.fillStyle = '#fffbe8'; circle(ctx, kc[0], kc[1], hr * 0.09); ctx.fill();
  ctx.restore();
  // o quepe (gira em volta da nuca com a mola do aparelho)
  prtCap(ctx, S, ex, K, H);
}
function prtCap(ctx, S, ex, K, H) {
  const hr = S.R.hr, c = S.head, s = S.R.s, a = ex ? ex.cap : 0, ca = Math.cos(a), sa = Math.sin(a) * H.f;
  const pv = [-0.1, -0.85];
  // ponto do quepe no referencial da cabeça, girado em volta da nuca
  const Q = (u, b) => {
    const du = u - pv[0], db = b - pv[1], ru = pv[0] + du * ca - db * sa, rb = pv[1] + du * sa + db * ca;
    return [c[0] + H.ux * ru * hr + H.nx * rb * hr, c[1] + H.uy * ru * hr + H.ny * rb * hr];
  };
  // a copa alta, que alarga um pouco em cima
  const crown = [Q(0.5, -1.0), Q(2.05, -1.12), Q(2.2, -0.7), Q(2.22, 0.75), Q(2.08, 1.08), Q(0.52, 0.92)];
  prtFill(ctx, crown, K.slate, null);
  prtFill(ctx, [Q(0.55, -0.98), Q(2.05, -1.1), Q(2.12, -0.55), Q(0.6, -0.4)], K.slateLo, null);
  // o tampo, de lado: elipse achatada
  const t0 = Q(2.2, -1.1), t1 = Q(2.2, 1.06), tm = prtMix(t0, t1, 0.5), tl = Math.hypot(t1[0] - t0[0], t1[1] - t0[1]) / 2;
  ctx.beginPath(); ctx.ellipse(tm[0], tm[1], tl, hr * 0.22, Math.atan2(t1[1] - t0[1], t1[0] - t0[0]), 0, TAU);
  ctx.fillStyle = K.slateHi; ctx.fill(); ctx.strokeStyle = K.ink; ctx.lineWidth = 2; ctx.stroke();
  prtFill(ctx, crown, null, K.ink, 2.4);
  // o galão de latão da faixa e o friso
  prtFill(ctx, [Q(0.5, -1.0), Q(0.86, -1.04), Q(0.88, 0.95), Q(0.52, 0.92)], K.brass, K.ink, 1.4);
  ctx.strokeStyle = K.brassHi; ctx.lineWidth = 1; poly(ctx, [Q(0.78, -0.98), Q(0.8, 0.92)]); ctx.stroke();
  // a insígnia na frente: a chave cruzada sobre a folha de porta
  const bd = Q(1.45, 0.82);
  ctx.save(); ctx.translate(bd[0], bd[1]); ctx.rotate(Math.atan2(H.uy, H.ux) - Math.PI / 2 + a * H.f);
  prtFill(ctx, [[-3.6 * s, -4.2 * s], [3.6 * s, -4.2 * s], [3.6 * s, 4.6 * s], [-3.6 * s, 4.6 * s]], K.brass, K.ink, 1.1);
  ctx.strokeStyle = K.ink; ctx.lineWidth = 0.9; poly(ctx, [[0, -4.2 * s], [0, 4.6 * s]]); ctx.stroke();
  ctx.fillStyle = K.brassHi; circle(ctx, 1.6 * s, 0.3 * s, 0.9 * s); ctx.fill();
  ctx.restore();
  // a pala dura, preta e lustrosa, com o fio de luz âmbar na borda (é ela que lê no escuro)
  const visor = [Q(0.5, 0.55), Q(0.6, 1.0), Q(0.46, 1.62), Q(0.28, 1.66), Q(0.36, 1.0), Q(0.32, 0.5)];
  prtFill(ctx, visor, '#07080c', K.ink, 2);
  ctx.strokeStyle = `rgba(${PRT_AMBER_RGB},0.9)`; ctx.lineWidth = 1.4; poly(ctx, [Q(0.32, 0.6), Q(0.36, 1.05), Q(0.28, 1.64)]); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.3)'; ctx.lineWidth = 1; poly(ctx, [Q(0.52, 0.7), Q(0.44, 1.4)]); ctx.stroke();
  // a jugular (aparelho): couro preto com a ponta de latão
  if (ex && ex.strap.ready) {
    const P = ex.strap.pts.map(p => [p[0], p[1]]);
    ctx.strokeStyle = K.ink; ctx.lineWidth = 3 * s; ctx.lineCap = 'round'; poly(ctx, P); ctx.stroke();
    ctx.strokeStyle = '#2b241d'; ctx.lineWidth = 1.6 * s; ctx.stroke();
    const e = P[P.length - 1]; ctx.fillStyle = K.brass; circle(ctx, e[0], e[1], 1.6 * s); ctx.fill();
  }
}

// ---------- a Chave-Mestra ----------
// eixo da arma: butt (o anel) → tip (o palhetão)
function prtKeyAxis(S) {
  if (!S.tip || !S.butt) return null;
  const bx = S.butt[0], by = S.butt[1], dx = S.tip[0] - bx, dy = S.tip[1] - by;
  const L = Math.hypot(dx, dy) || 1;
  return { bx, by, ux: dx / L, uy: dy / L, L, s: S.R.s };
}
// desenha a chave inteira com o anel em (x0, y0), ao longo de (ux, uy), comprimento L. side = de que lado do eixo o
// palhetão sai; heat = a luz do Dia nos dentes (golpe, giro). Usado pela arma e pela chave lançada (PROJ.prtKey)
function prtDrawKey(ctx, x0, y0, ux, uy, L, s, side, heat, K) {
  const nx = -uy * side, ny = ux * side, P = (t, o = 0) => [x0 + ux * t + nx * o, y0 + uy * t + ny * o];
  K = K || PRT_DEF.look.prt;
  ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  if (heat > 0.08) prtGlow(ctx, P(L - 14 * s, 9 * s), (26 + heat * 26) * s, heat);
  // a haste de ferro (o miolo), com o contorno de tinta e o brilho
  const r0 = 10.5 * s, h0 = r0 * 1.7, h1 = L - 4 * s, hw = 3.2 * s;
  prtFill(ctx, [P(h0, -hw), P(h1, -hw * 0.8), P(L, 0), P(h1, hw * 0.8), P(h0, hw)], K.iron, K.ink, 2);
  ctx.strokeStyle = K.ironHi; ctx.lineWidth = 1.1; poly(ctx, [P(h0 + 4 * s, -hw * 0.45), P(h1 - 3 * s, -hw * 0.35)]); ctx.stroke();
  // o colar de latão entre o anel e a haste, e o segundo colar no meio
  for (const [t, w] of [[r0 * 1.75, 5.4], [L * 0.52, 4.6]]) {
    prtFill(ctx, [P(t - 3 * s, -w * s), P(t + 3 * s, -w * s), P(t + 3 * s, w * s), P(t - 3 * s, w * s)], K.brass, K.ink, 1.4);
    ctx.strokeStyle = K.brassHi; ctx.lineWidth = 0.9; poly(ctx, [P(t - 1.5 * s, -w * s * 0.8), P(t - 1.5 * s, w * s * 0.8)]); ctx.stroke();
  }
  // o anel: aro de latão com o trevo de quatro folhas vazado
  const ac = P(r0 * 0.8);
  ctx.strokeStyle = K.ink; ctx.lineWidth = 7.4 * s; circle(ctx, ac[0], ac[1], r0 * 0.78); ctx.stroke();
  ctx.strokeStyle = K.brass; ctx.lineWidth = 4.6 * s; ctx.stroke();
  ctx.strokeStyle = K.brassHi; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(ac[0], ac[1], r0 * 0.86, -2.4, -0.8); ctx.stroke();
  for (let i = 0; i < 4; i++) {
    const a = i * Math.PI / 2 + Math.PI / 4, q = [ac[0] + Math.cos(a) * r0 * 0.3, ac[1] + Math.sin(a) * r0 * 0.3];
    ctx.fillStyle = K.brass; circle(ctx, q[0], q[1], r0 * 0.24); ctx.fill(); ctx.strokeStyle = K.ink; ctx.lineWidth = 1; ctx.stroke();
  }
  ctx.fillStyle = K.ink; circle(ctx, ac[0], ac[1], r0 * 0.14); ctx.fill();
  // o palhetão: a bandeira de dentes (as guardas da fechadura), de ferro com friso de latão
  const b0 = L - 30 * s, b1 = L - 7 * s, bh = 17 * s;
  const bit = [P(b0, hw * 0.6), P(b0, bh), P(b0 + 5 * s, bh), P(b0 + 5 * s, bh * 0.62), P(b0 + 10 * s, bh * 0.62), P(b0 + 10 * s, bh),
    P(b0 + 15 * s, bh), P(b0 + 15 * s, bh * 0.45), P(b0 + 19 * s, bh * 0.45), P(b0 + 19 * s, bh * 0.85), P(b1, bh * 0.85), P(b1, hw * 0.6)];
  prtFill(ctx, bit, K.iron, K.ink, 2);
  ctx.strokeStyle = K.brass; ctx.lineWidth = 1.3; poly(ctx, [P(b0 + 1.5 * s, hw * 1.4), P(b1 - 1.5 * s, hw * 1.4)]); ctx.stroke();
  if (heat > 0.05) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = `rgba(${PRT_DAY_RGB},${0.85 * heat})`; ctx.lineWidth = 1.8;
    poly(ctx, [P(b0, bh), P(b0 + 5 * s, bh), P(b0 + 5 * s, bh * 0.62), P(b0 + 10 * s, bh * 0.62), P(b0 + 10 * s, bh), P(b0 + 15 * s, bh), P(b0 + 15 * s, bh * 0.45), P(b0 + 19 * s, bh * 0.45), P(b0 + 19 * s, bh * 0.85), P(b1, bh * 0.85)]);
    ctx.stroke(); ctx.restore();
  }
  ctx.restore();
}
function prtDrawSpear(ctx, S, view) {
  const A = prtKeyAxis(S);
  if (!A) return;
  const ex = view && view.extra, heat = clamp(Math.max(S.P[PX.glow], ex ? ex.heat : 0), 0, 1);
  ctx.save(); ctx.globalAlpha *= S.P[PX.vis];
  prtDrawKey(ctx, A.bx, A.by, A.ux, A.uy, A.L, A.s, Math.sign(S.face) || 1, heat, prtPal(view));
  ctx.restore();
}

// ---------- o molho de chaves: a corrente, a argola e as sete chavinhas ----------
function prtDrawRing(ctx, ex, s, K, vis) {
  if (!ex || !ex.ring.ready) return;
  ctx.save(); ctx.globalAlpha *= vis; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  // a corrente: elos que alternam de lado
  const P = ex.ring.pts;
  for (let i = 0; i < P.length - 1; i++) {
    const a = P[i], b = P[i + 1], m = prtMix(a, b, 0.5), L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
    ctx.beginPath(); ctx.ellipse(m[0], m[1], L * 0.62, (i % 2 ? 1.6 : 2.6) * s, ang, 0, TAU);
    ctx.strokeStyle = K.ink; ctx.lineWidth = 3.2; ctx.stroke();
    ctx.strokeStyle = K.brass; ctx.lineWidth = 1.5; ctx.stroke();
  }
  // as chavinhas: anel, haste e um dente
  for (let i = 0; i < ex.charms.length; i++) {
    const r = ex.charms[i];
    if (!r.ready) continue;
    const a = r.pts[0], b = r.pts[1], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
    const tip = [a[0] + ux * L * 1.25, a[1] + uy * L * 1.25];
    ctx.strokeStyle = K.ink; ctx.lineWidth = 3.4; poly(ctx, [a, tip]); ctx.stroke();
    ctx.strokeStyle = i % 3 === 1 ? K.ironHi : K.brass; ctx.lineWidth = 1.8; ctx.stroke();
    ctx.fillStyle = i % 3 === 1 ? K.ironHi : K.brassHi; circle(ctx, a[0] + ux * 2.5 * s, a[1] + uy * 2.5 * s, 2.2 * s); ctx.fill();
    ctx.strokeStyle = K.ink; ctx.lineWidth = 0.9; ctx.stroke();
    const tooth = [tip[0] - ux * 3 * s - uy * 3.4 * s * (i % 2 ? 1 : -1), tip[1] - uy * 3 * s + ux * 3.4 * s * (i % 2 ? 1 : -1)];
    ctx.strokeStyle = K.ink; ctx.lineWidth = 2.6; poly(ctx, [prtMix(tip, a, 0.12), tooth]); ctx.stroke();
    ctx.strokeStyle = K.brass; ctx.lineWidth = 1.2; ctx.stroke();
  }
  // a argola grande
  const c = ex.knob;
  ctx.strokeStyle = K.ink; ctx.lineWidth = 4.2; circle(ctx, c[0], c[1], PRT_RING_R * s); ctx.stroke();
  ctx.strokeStyle = K.brass; ctx.lineWidth = 2.2; ctx.stroke();
  ctx.strokeStyle = K.brassHi; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(c[0], c[1], PRT_RING_R * s, -2.2 + ex.ringSpin, -1 + ex.ringSpin); ctx.stroke();
  ctx.restore();
}

// ---------- o fraque: as duas caudas longas e a aba da libré ----------
// uma cauda: faixa larga na cintura que afina até a ponta em rabo de andorinha, desenhada ao longo da corrente
// (ex.tails). O lado de fora (as costas) leva o fio de luz âmbar; o de dentro, o forro escuro
function prtTail(ctx, view, ex, t, s, vis, K) {
  const rope = ex && ex.tails ? ex.tails[t] : null;
  if (!rope || !rope.ready) return;
  const sx = view.shakeX || 0, P = catmullPts(rope.pts.map(p => [p[0] + sx, p[1]]), 3), n = P.length;
  if (n < 4 || !P.every(p => Number.isFinite(p[0]) && Number.isFinite(p[1]))) return;
  const back = t === 0, bk = ex.tailBack, out = [], inn = [];
  for (let i = 0; i < n; i++) {
    const k = i / (n - 1), w = lerp(back ? 9.5 : 10.5, 4, Math.pow(k, 0.8)) * s;
    let nn = prtSide(P[Math.max(0, i - 1)], P[Math.min(n - 1, i + 1)], 1);
    if (nn[0] * bk[0] + nn[1] * bk[1] < 0) nn = [-nn[0], -nn[1]];
    out.push([P[i][0] + nn[0] * w, P[i][1] + nn[1] * w]); inn.push([P[i][0] - nn[0] * w * 0.8, P[i][1] - nn[1] * w * 0.8]);
  }
  // a ponta em rabo de andorinha: o canto de fora desce mais, um entalhe no meio
  const tip = P[n - 1], d0 = Math.hypot(tip[0] - P[n - 2][0], tip[1] - P[n - 2][1]) || 1;
  const ux = (tip[0] - P[n - 2][0]) / d0, uy = (tip[1] - P[n - 2][1]) / d0;
  const o = out[n - 1], q = inn[n - 1];
  const shape = out.concat([[o[0] + ux * 7 * s, o[1] + uy * 7 * s], [tip[0] - ux * 3 * s, tip[1] - uy * 3 * s], [q[0] + ux * 2 * s, q[1] + uy * 2 * s]], inn.slice().reverse());
  ctx.save(); ctx.globalAlpha *= vis; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  prtFill(ctx, shape, back ? K.slateLo : K.slate, null);
  // o forro: uma faixa escura do lado de dentro e a dobra no meio
  ctx.strokeStyle = 'rgba(0,0,0,0.38)'; ctx.lineWidth = 2.4 * s; poly(ctx, inn.slice(1, n - 1)); ctx.stroke();
  ctx.strokeStyle = back ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.09)'; ctx.lineWidth = 1.4; poly(ctx, P.slice(2, n - 2)); ctx.stroke();
  prtFill(ctx, shape, null, K.ink, 2.4);
  // o fio de luz âmbar pela borda de fora, até a ponta (lê no fundo claro e no escuro)
  ctx.strokeStyle = `rgba(${PRT_AMBER_RGB},${back ? 0.55 : 0.9})`; ctx.lineWidth = 1.5;
  poly(ctx, out.slice(1).concat([[o[0] + ux * 6 * s, o[1] + uy * 6 * s]])); ctx.stroke();
  // o vivo de latão na costura da cintura e o botão das costas
  ctx.strokeStyle = back ? PRT_BRASS_LO : K.brass; ctx.lineWidth = 1.6; poly(ctx, [out[1], inn[1]]); ctx.stroke();
  if (!back) { ctx.fillStyle = K.brassHi; circle(ctx, P[1][0], P[1][1], 2.1 * s); ctx.fill(); ctx.strokeStyle = K.ink; ctx.lineWidth = 1; ctx.stroke(); }
  ctx.restore();
}
function prtFlap(ctx, view, cl, vis, K) {
  if (!cl || !cl.ready) return;
  const out = catmullPts(cl.outline(view.shakeX || 0), 2);
  ctx.save(); ctx.globalAlpha *= vis; ctx.lineJoin = 'round';
  prtFill(ctx, out, K.slateLo, K.ink, 1.8);
  const hem = catmullPts(cl.column(0, view.shakeX || 0), 2);
  ctx.strokeStyle = `rgba(${PRT_AMBER_RGB},0.5)`; ctx.lineWidth = 1.1; poly(ctx, hem); ctx.stroke();
  ctx.restore();
}
const prtCloth = (view, kind) => (view.cloths || []).find(c => c.cfg.prt === kind);
