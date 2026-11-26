// Desenho da Faísca: patins de quatro rodas (bota alta, cadarço, chapa, toe-stop e rodas com cubo que gira), joelheiras e
// cotoveleiras de plástico com tira, legging escura, regata e jaqueta curta aberta com a listra turquesa (a barra e as costas são
// tecido com física), munhequeira, capacete aberto com adesivos e aberturas, fones sobre o capacete, tranças curtas e o lenço muito
// longo. Laranja-queimado e turquesa sobre tinta. Também a HUD: conta-giros com ponteiro e faixa vermelha, e as oito manobras.
'use strict';

function fscFill(ctx, pts, fill, edge, w = 1.5) {
  poly(ctx, pts); ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = w; ctx.stroke(); }
}
function fscSide(a, b, w) { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; return [-dy / L * w, dx / L * w]; }

// ---------- patins ----------
// uma roda: pneu, cubo que gira e o aro de quem está aceso. O ângulo é o deslocamento real do pé
function fscWheel(ctx, x, y, r, a, W, heat, back) {
  ctx.fillStyle = back ? W.dark : W.base; ctx.strokeStyle = W.edge; ctx.lineWidth = 1.5;
  circle(ctx, x, y, r); ctx.fill(); ctx.stroke();
  if (heat > 0.05) { ctx.strokeStyle = `rgba(255,244,190,${heat})`; ctx.lineWidth = 1.4; circle(ctx, x, y, r - 1.2); ctx.stroke(); }
  ctx.fillStyle = W.hub; ctx.strokeStyle = W.edge; ctx.lineWidth = 1;
  circle(ctx, x, y, r * 0.48); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = W.edge; ctx.lineWidth = 1.2;
  for (let i = 0; i < 3; i++) {
    const q = a + i * TAU / 3;
    poly(ctx, [[x, y], [x + Math.cos(q) * r * 0.46, y + Math.sin(q) * r * 0.46]]); ctx.stroke();
  }
}
function fscSkateShoe(ctx, k, foot, s, f, look, back, wheel, heat) {
  const B = look.boot, W = look.wheel;
  // reto no chão; no ar, o patim acompanha a canela
  const dx = foot[0] - k[0], dy = foot[1] - k[1];
  const up = foot[1] < -5 ? Math.atan2(dy, dx) - f * Math.PI / 2 : 0;
  ctx.save();
  ctx.translate(foot[0], Math.min(foot[1], 0));
  ctx.rotate(up);
  ctx.scale(f * s * 1.04, s * 1.04);
  // rodas de trás do par, mais escuras
  fscWheel(ctx, -7, -6.2, FSC_WHEEL_R, wheel.a * 0.96 * f, W, 0, true);
  fscWheel(ctx, 17, -6.2, FSC_WHEEL_R, wheel.a * 0.96 * f, W, 0, true);
  // chapa e toe-stop
  fscFill(ctx, [[-16, -14], [24, -14], [25, -10], [-15, -10]], B.plate, B.edge, 1.3);
  ctx.fillStyle = B.stop; ctx.strokeStyle = B.edge; ctx.lineWidth = 1.3;
  ctx.beginPath(); ctx.roundRect(21, -12, 9, 9, 3); ctx.fill(); ctx.stroke();
  // bota alta, de cano até a canela
  fscFill(ctx, [[-14, -14], [-16, -30], [-13, -44], [5, -44], [6, -32], [15, -27], [25, -22], [27, -15], [25, -13], [-14, -13]], back ? B.shade : B.base, B.edge, 1.6);
  // sola e reforço do bico
  fscFill(ctx, [[-14, -17], [26, -17], [26, -13], [-14, -13]], B.sole, B.edge, 1);
  ctx.fillStyle = back ? '#8d8676' : B.shade;
  poly(ctx, [[-15, -30], [-13, -44], [-7, -44], [-8, -18], [-14, -18]]); ctx.closePath(); ctx.fill();
  // cadarço em zigue-zague no peito do pé
  ctx.strokeStyle = B.lace; ctx.lineWidth = 1.8; ctx.lineCap = 'round';
  poly(ctx, [[3, -41], [-3, -37], [4, -33], [0, -29], [8, -28], [5, -24], [14, -24]]); ctx.stroke();
  // rodas da frente do par, acesas conforme a velocidade
  fscWheel(ctx, -10, -6.2, FSC_WHEEL_R, wheel.a * f, W, heat, false);
  fscWheel(ctx, 14, -6.2, FSC_WHEEL_R, wheel.a * f, W, heat, false);
  ctx.restore();
}

// ---------- pernas ----------
function fscLegTube(ctx, hip, knee, foot, look, R, back) {
  const L = look.legs, w0 = R.lw * 0.86, w1 = R.lw * 0.68, w2 = R.lw * 0.5;
  const n0 = fscSide(hip, knee, w0), n1 = fscSide(hip, knee, w1), n2 = fscSide(knee, foot, w1), n3 = fscSide(knee, foot, w2);
  const ank = [lerp(knee[0], foot[0], 0.72), lerp(knee[1], foot[1], 0.72)];
  const pts = [[hip[0] + n0[0], hip[1] + n0[1]], [knee[0] + n1[0], knee[1] + n1[1]], [knee[0] + n2[0], knee[1] + n2[1]], [ank[0] + n3[0], ank[1] + n3[1]], [ank[0] - n3[0], ank[1] - n3[1]], [knee[0] - n2[0], knee[1] - n2[1]], [knee[0] - n1[0], knee[1] - n1[1]], [hip[0] - n0[0], hip[1] - n0[1]]];
  fscFill(ctx, pts, back ? L.fold : L.base, '#050506', 1.4);
  ctx.strokeStyle = back ? 'rgba(70,74,84,0.4)' : L.hi; ctx.lineWidth = 1.2; ctx.lineCap = 'round';
  poly(ctx, [[lerp(hip[0], knee[0], 0.2), lerp(hip[1], knee[1], 0.2)], [lerp(hip[0], knee[0], 0.8), lerp(hip[1], knee[1], 0.8)]]); ctx.stroke();
}
// joelheira: casca de plástico que acompanha a dobra, com duas tiras
function fscKneePad(ctx, hip, knee, foot, s, f, look, back) {
  const P = look.pad;
  const a = Math.atan2(foot[1] - hip[1], foot[0] - hip[0]);
  ctx.save();
  ctx.translate(knee[0], knee[1]); ctx.rotate(a);
  ctx.scale(s, s * (Math.cos(a) >= 0 ? -f : f));
  ctx.strokeStyle = P.strap; ctx.lineWidth = 2.6; ctx.lineCap = 'butt';
  poly(ctx, [[-9, -6], [-9, 6]]); ctx.stroke(); poly(ctx, [[9, -6], [9, 6]]); ctx.stroke();
  fscFill(ctx, catmullPts([[-11, 3], [-10, -5], [-4, -10.5], [5, -11], [10, -5], [11, 3]], 2), back ? P.shade : P.base, P.edge, 1.6);
  if (!back) {
    ctx.strokeStyle = P.hi; ctx.lineWidth = 1.7; ctx.lineCap = 'round';
    poly(ctx, [[-5, -7], [4, -8]]); ctx.stroke();
    ctx.fillStyle = look.jacket.base; ctx.strokeStyle = P.edge; ctx.lineWidth = 0.9;
    circle(ctx, 0, -2, 2.2); ctx.fill(); ctx.stroke();
  }
  ctx.restore();
}
// meia de cano alto saindo da bota
function fscSock(ctx, knee, foot, look, R) {
  const L = look.legs, a = [lerp(knee[0], foot[0], 0.44), lerp(knee[1], foot[1], 0.44)], b = [lerp(knee[0], foot[0], 0.62), lerp(knee[1], foot[1], 0.62)];
  const n = fscSide(knee, foot, R.lw * 0.54);
  fscFill(ctx, [[a[0] + n[0], a[1] + n[1]], [b[0] + n[0], b[1] + n[1]], [b[0] - n[0], b[1] - n[1]], [a[0] - n[0], a[1] - n[1]]], L.sock, '#17110f', 1.1);
  ctx.strokeStyle = L.sockBand; ctx.lineWidth = 2.6; ctx.lineCap = 'butt';
  const m = [lerp(a[0], b[0], 0.3), lerp(a[1], b[1], 0.3)];
  poly(ctx, [[m[0] + n[0] * 0.9, m[1] + n[1] * 0.9], [m[0] - n[0] * 0.9, m[1] - n[1] * 0.9]]); ctx.stroke();
}
function fscLeg(ctx, hip, knee, foot, s, f, look, R, back, wheel, heat) {
  fscLegTube(ctx, hip, knee, foot, look, R, back);
  fscSock(ctx, knee, foot, look, R);
  fscSkateShoe(ctx, knee, foot, s, f, look, back, wheel, heat);
  fscKneePad(ctx, hip, knee, foot, s, f, look, back);
}

// ---------- tronco e jaqueta ----------
function fscTorso(ctx, S, look, Fr) {
  const R = S.R, s = R.s, tw = R.tw, J = look.jacket, Tp = look.top, T = R.torso, ka = Math.max(0.5, Fr.fa);
  const at = (a, b) => fscAt(S, Fr, a, b * ka);
  // regata escura, justa
  fscFill(ctx, [at(T * 0.96, -tw * 0.56), at(T * 0.5, -tw * 0.66), at(-2 * s, -tw * 0.7), at(-6 * s, tw * 0.68), at(T * 0.5, tw * 0.64), at(T * 0.96, tw * 0.5)], Tp.base, '#050506', 1.6);
  // marca turquesa no peito
  fscFill(ctx, [at(T * 0.7, tw * 0.1), at(T * 0.7, tw * 0.56), at(T * 0.46, tw * 0.6), at(T * 0.42, tw * 0.2)], Tp.mark, '#0b1415', 1);
  ctx.fillStyle = Tp.base; const dot = at(T * 0.57, tw * 0.36); circle(ctx, dot[0], dot[1], 3 * s); ctx.fill();
  // cinto do short, com a fivela de rodinha
  ctx.lineCap = 'butt';
  ctx.strokeStyle = '#050506'; ctx.lineWidth = 8 * s; poly(ctx, [at(0, -tw * 0.76), at(0, tw * 0.72)]); ctx.stroke();
  ctx.strokeStyle = J.dark; ctx.lineWidth = 5.4 * s; poly(ctx, [at(0, -tw * 0.76), at(0, tw * 0.72)]); ctx.stroke();
  const bk = at(0, tw * 0.28); ctx.fillStyle = look.wheel.base; ctx.strokeStyle = '#050506'; ctx.lineWidth = 1.2; circle(ctx, bk[0], bk[1], 3.6 * s); ctx.fill(); ctx.stroke();
  // jaqueta curta e aberta: o painel das costas e o painel da frente deixam a regata à vista
  fscFill(ctx, [at(T * 1.04, -tw * 0.5), at(T * 0.9, -tw * 0.94), at(T * 0.42, -tw * 1.02), at(6 * s, -tw * 1.0), at(2 * s, -tw * 0.16), at(T * 0.5, -tw * 0.08), at(T * 0.94, -tw * 0.08)], J.base, J.edge, 2);
  fscFill(ctx, [at(T * 0.86, -tw * 0.86), at(T * 0.42, -tw * 0.96), at(7 * s, -tw * 0.94), at(5 * s, -tw * 0.56), at(T * 0.44, -tw * 0.52), at(T * 0.84, -tw * 0.46)], J.shade, null);
  // a listra turquesa corre pelo painel, da gola à barra
  fscFill(ctx, [at(T * 0.96, -tw * 0.34), at(T * 0.5, -tw * 0.34), at(4 * s, -tw * 0.42), at(4 * s, -tw * 0.22), at(T * 0.5, -tw * 0.14), at(T * 0.96, -tw * 0.14)], J.stripe, J.edge, 1);
  // o lado da frente da jaqueta, abanando aberto
  fscFill(ctx, [at(T * 1.0, tw * 0.56), at(T * 0.8, tw * 0.92), at(T * 0.36, tw * 0.98), at(10 * s, tw * 1.04), at(14 * s, tw * 0.66), at(T * 0.5, tw * 0.56), at(T * 0.86, tw * 0.46)], J.base, J.edge, 1.8);
  // gola alta com o lenço enrolado por cima
  fscFill(ctx, [at(T * 1.12, -tw * 0.44), at(T * 0.92, -tw * 0.56), at(T * 0.84, tw * 0.1), at(T * 1.06, tw * 0.28)], J.hi, J.edge, 1.5);
  // dragona de reflexivo no ombro
  ctx.strokeStyle = J.hi; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
  poly(ctx, [at(T * 0.9, -tw * 0.84), at(T * 0.5, -tw * 0.92)]); ctx.stroke();
}
// a parte do lenço enrolada no pescoço
function fscScarfWrap(ctx, S, look, Fr) {
  const C = look.scarf, R = S.R, T = R.torso, tw = R.tw, s = R.s, ka = Math.max(0.5, Fr.fa);
  const at = (a, b) => fscAt(S, Fr, a, b * ka);
  fscFill(ctx, [at(T * 1.18, -tw * 0.5), at(T * 1.0, -tw * 0.56), at(T * 0.9, tw * 0.28), at(T * 1.08, tw * 0.48)], C.base, C.edge, 1.7);
  ctx.strokeStyle = C.shade; ctx.lineWidth = 2.2 * s; ctx.lineCap = 'round';
  poly(ctx, [at(T * 1.08, -tw * 0.44), at(T * 0.98, tw * 0.3)]); ctx.stroke();
  ctx.strokeStyle = C.hi; ctx.lineWidth = 1.4 * s;
  poly(ctx, [at(T * 1.14, -tw * 0.34), at(T * 1.04, tw * 0.38)]); ctx.stroke();
}

// ---------- braços ----------
function fscArm(ctx, sh, e, h, s, R, look, back) {
  const J = look.jacket, SK = look.skin, P = look.pad, w0 = R.lw * 0.76, w1 = R.lw * 0.6, w2 = R.lw * 0.42;
  const n0 = fscSide(sh, e, w0), n1 = fscSide(sh, e, w1), n2 = fscSide(e, h, w1 * 0.85), n3 = fscSide(e, h, w2);
  // antebraço de fora, de pele
  fscFill(ctx, [[e[0] + n2[0], e[1] + n2[1]], [h[0] + n3[0], h[1] + n3[1]], [h[0] - n3[0], h[1] - n3[1]], [e[0] - n2[0], e[1] - n2[1]]], back ? SK.shade : SK.base, SK.line, 1.5);
  // munhequeira turquesa
  const m = [lerp(e[0], h[0], 0.8), lerp(e[1], h[1], 0.8)];
  ctx.lineCap = 'butt';
  ctx.strokeStyle = P.edge; ctx.lineWidth = 8 * s; poly(ctx, [[m[0] + n3[0] * 1.2, m[1] + n3[1] * 1.2], [m[0] - n3[0] * 1.2, m[1] - n3[1] * 1.2]]); ctx.stroke();
  ctx.strokeStyle = back ? P.shade : P.base; ctx.lineWidth = 5.6 * s; poly(ctx, [[m[0] + n3[0], m[1] + n3[1]], [m[0] - n3[0], m[1] - n3[1]]]); ctx.stroke();
  // manga da jaqueta até o cotovelo, arregaçada
  fscFill(ctx, [[sh[0] + n0[0], sh[1] + n0[1]], [e[0] + n1[0], e[1] + n1[1]], [e[0] - n1[0], e[1] - n1[1]], [sh[0] - n0[0], sh[1] - n0[1]]], back ? J.shade : J.base, J.edge, 1.8);
  if (!back) {
    ctx.strokeStyle = J.stripe; ctx.lineWidth = 2.8; ctx.lineCap = 'round';
    poly(ctx, [[lerp(sh[0], e[0], 0.1) + n0[0] * 0.3, lerp(sh[1], e[1], 0.1) + n0[1] * 0.3], [lerp(sh[0], e[0], 0.82) + n1[0] * 0.3, lerp(sh[1], e[1], 0.82) + n1[1] * 0.3]]); ctx.stroke();
  }
  // cotoveleira
  const a = Math.atan2(h[1] - sh[1], h[0] - sh[0]);
  ctx.save();
  ctx.translate(e[0], e[1]); ctx.rotate(a); ctx.scale(s, s);
  ctx.strokeStyle = P.strap; ctx.lineWidth = 2.2; ctx.lineCap = 'butt';
  poly(ctx, [[-6.5, -6], [-6.5, 6]]); ctx.stroke(); poly(ctx, [[6.5, -6], [6.5, 6]]); ctx.stroke();
  fscFill(ctx, catmullPts([[-8, -2], [-5, -7.6], [3, -8], [8, -3], [8, 3], [3, 8], [-5, 7.6], [-8, 2]], 2), back ? P.shade : P.base, P.edge, 1.4);
  if (!back) { ctx.strokeStyle = P.hi; ctx.lineWidth = 1.4; ctx.lineCap = 'round'; poly(ctx, [[-3, -4.5], [3, -4.5]]); ctx.stroke(); }
  ctx.restore();
  // punho: luva sem dedos
  const ha = Math.atan2(h[1] - e[1], h[0] - e[0]);
  ctx.save();
  ctx.translate(h[0], h[1]); ctx.rotate(ha); ctx.scale(s, s);
  ctx.fillStyle = back ? SK.shade : SK.base; ctx.strokeStyle = SK.line; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.roundRect(-3, -7.4, 14, 14.8, 5); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#17110f';
  ctx.beginPath(); ctx.roundRect(-3, -7.4, 8, 14.8, 3); ctx.fill();
  ctx.strokeStyle = SK.line; ctx.lineWidth = 1;
  for (let i = 0; i < 3; i++) { poly(ctx, [[6, -3.6 + i * 3.6], [11, -3.6 + i * 3.6]]); ctx.stroke(); }
  ctx.restore();
}

// ---------- cabeça ----------
function fscHead(ctx, S, look, view, env) {
  const R = S.R, hr = R.hr, H = fscHeadFrame(S), SK = look.skin, Hm = look.helmet, Ph = look.phones;
  ctx.save();
  const k = Math.max(0.5, H.fa);
  ctx.transform(H.nx * k, H.ny * k, -H.ux, -H.uy, S.head[0], S.head[1]);
  const P = (x, y) => [x * hr, y * hr];
  // rosto: queixo curto e decidido, sem pose de ninja: dá para ver que ela se diverte
  fscFill(ctx, [P(-0.62, -0.1), P(0.2, -0.4), P(0.78, -0.3), P(1.02, 0.02), P(1.08, 0.14), P(0.92, 0.22), P(0.86, 0.56), P(0.56, 0.9), P(0.1, 0.92), P(-0.3, 0.66), P(-0.58, 0.3)], SK.base, SK.line, 1.8);
  fscFill(ctx, [P(-0.56, 0.24), P(-0.3, 0.62), P(0.08, 0.88), P(0.26, 0.88), P(0.08, 0.5), P(-0.1, 0.1), P(-0.56, -0.02)], SK.shade, null);
  // olho grande e sobrancelha decidida; pisca de vez em quando
  const blink = Math.sin(env.time * 0.7 + 1.4) > 0.986 ? 0.2 : 1;
  ctx.fillStyle = '#f4eee0';
  ctx.beginPath(); ctx.ellipse(0.56 * hr, 0.06 * hr, 4.8, 3.2 * blink, 0.05, 0, TAU); ctx.fill();
  ctx.strokeStyle = SK.line; ctx.lineWidth = 1.2; ctx.stroke();
  ctx.fillStyle = '#17110f';
  circle(ctx, 0.66 * hr, 0.07 * hr, 2 * blink); ctx.fill();
  ctx.strokeStyle = SK.line; ctx.lineWidth = 3; ctx.lineCap = 'round';
  poly(ctx, [P(0.26, -0.12), P(0.56, -0.2), P(0.88, -0.08)]); ctx.stroke();
  // curativo na bochecha, sorriso torto
  ctx.fillStyle = '#ece6d6'; ctx.strokeStyle = SK.line; ctx.lineWidth = 1;
  ctx.save(); ctx.translate(0.26 * hr, 0.38 * hr); ctx.rotate(-0.3); ctx.fillRect(-5, -2, 10, 4); ctx.strokeRect(-5, -2, 10, 4); ctx.restore();
  ctx.strokeStyle = SK.line; ctx.lineWidth = 1.8;
  poly(ctx, [P(0.4, 0.62), P(0.66, 0.66), P(0.84, 0.5)]); ctx.stroke();
  // capacete aberto: domo alto, aba curta, as aberturas e os adesivos
  fscFill(ctx, catmullPts([P(1.0, -0.16), P(0.92, -0.62), P(0.5, -1.12), P(-0.2, -1.26), P(-0.84, -0.98), P(-1.12, -0.42), P(-1.04, 0.1), P(-0.62, 0.14), P(-0.46, -0.1), P(0.2, -0.32), P(0.72, -0.26)], 2), Hm.base, Hm.edge, 2.2);
  fscFill(ctx, [P(-1.08, -0.42), P(-1.0, 0.08), P(-0.62, 0.12), P(-0.46, -0.12), P(-0.3, -0.46), P(-0.72, -0.74), P(-0.96, -0.72)], Hm.shade, null);
  ctx.strokeStyle = Hm.hi; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
  poly(ctx, [P(0.62, -0.78), P(0.2, -1.04), P(-0.2, -1.12)]); ctx.stroke();
  // aberturas
  ctx.fillStyle = Hm.vent;
  for (const [x, y, a] of [[0.5, -0.74, -0.75], [0.1, -0.98, -0.15]]) { ctx.beginPath(); ctx.ellipse(x * hr, y * hr, 3.6, 1.3, a, 0, TAU); ctx.fill(); }
  // adesivos: a roda, a estrela e o retângulo rasgado da loja de patins
  const wx = -0.56 * hr, wy = -0.5 * hr;
  ctx.fillStyle = look.wheel.hub; ctx.strokeStyle = Hm.edge; ctx.lineWidth = 1.1;
  ctx.save(); ctx.translate(wx, wy); ctx.rotate(0.3); ctx.fillRect(-7, -4.6, 14, 9.2); ctx.strokeRect(-7, -4.6, 14, 9.2);
  ctx.fillStyle = Ph.base; circle(ctx, -3, 1, 2.2); ctx.fill(); circle(ctx, 3.4, 1, 2.2); ctx.fill(); ctx.restore();
  ctx.save(); ctx.translate(0.46 * hr, -0.36 * hr); ctx.rotate(-0.4);
  ctx.fillStyle = Ph.base; ctx.strokeStyle = Hm.edge; ctx.lineWidth = 1;
  ctx.beginPath(); for (let i = 0; i < 10; i++) { const q = i * Math.PI / 5 - Math.PI / 2, r = i % 2 ? 2 : 4.6; ctx[i ? 'lineTo' : 'moveTo'](Math.cos(q) * r, Math.sin(q) * r); } ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore();
  // tira do queixo
  ctx.strokeStyle = Hm.strap; ctx.lineWidth = 1.8;
  poly(ctx, [P(-0.34, 0.1), P(-0.1, 0.56), P(0.34, 0.86)]); ctx.stroke();
  // fones: o arco por cima do capacete e a concha grande sobre a orelha
  ctx.strokeStyle = Ph.dark; ctx.lineWidth = 5.4;
  poly(ctx, catmullPts([P(-0.2, -0.04), P(-0.2, -0.7), P(-0.08, -1.3)], 3)); ctx.stroke();
  ctx.strokeStyle = Ph.base; ctx.lineWidth = 3;
  poly(ctx, catmullPts([P(-0.2, -0.04), P(-0.2, -0.7), P(-0.08, -1.3)], 3)); ctx.stroke();
  fscFill(ctx, [P(-0.56, -0.26), P(-0.1, -0.3), P(0.08, 0.02), P(-0.1, 0.32), P(-0.56, 0.3), P(-0.68, 0.02)], Ph.base, Ph.dark, 2);
  ctx.fillStyle = Ph.dark; circle(ctx, -0.28 * hr, 0.01 * hr, 4.2); ctx.fill();
  ctx.fillStyle = Ph.hi; circle(ctx, -0.28 * hr, 0.01 * hr, 1.8); ctx.fill();
  ctx.restore();
}
// tranças curtas com as miçangas
function fscBraids(ctx, ex, look, s) {
  if (!ex) return;
  const Hr = look.hair;
  for (const r of [ex.braidB, ex.braidA]) {
    if (!r.ready) continue;
    const pts = catmullPts(r.pts.map(p => [p[0], p[1]]), 2);
    ctx.fillStyle = '#0d0806'; taper(ctx, pts, 6 * s, 3.6 * s); ctx.fill();
    ctx.fillStyle = Hr.base; taper(ctx, pts, 4.4 * s, 2.4 * s); ctx.fill();
    ctx.strokeStyle = Hr.hi; ctx.lineWidth = 1;
    for (let i = 1; i < pts.length - 1; i += 2) { const a = pts[i], b = pts[i + 1], d = Math.atan2(b[1] - a[1], b[0] - a[0]) + 1.1; poly(ctx, [[a[0] - Math.cos(d) * 3 * s, a[1] - Math.sin(d) * 3 * s], [a[0] + Math.cos(d) * 3 * s, a[1] + Math.sin(d) * 3 * s]]); ctx.stroke(); }
    const e = pts[pts.length - 1];
    ctx.fillStyle = Hr.bead; ctx.strokeStyle = '#17110f'; ctx.lineWidth = 1.2;
    circle(ctx, e[0], e[1], 3.4 * s); ctx.fill(); ctx.stroke();
  }
}
function fscCord(ctx, ex, look) {
  if (!ex || !ex.cord.ready) return;
  ctx.strokeStyle = look.phones.cord; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
  poly(ctx, catmullPts(ex.cord.pts.map(p => [p[0], p[1]]), 2)); ctx.stroke();
}
// o lenço: fita larga, opaca, com contorno e listras, a ponta em laranja. Ele é o que desenha a velocidade
function fscScarfTail(ctx, rope, look, s, w0, w1) {
  if (!rope.ready) return;
  const C = look.scarf, pts = catmullPts(rope.pts.map(p => [p[0], p[1]]), 3), n = pts.length;
  // largura que respira ao longo da fita: é pano torcendo, não um tubo
  const band = (a, b, wf, col) => {
    const L = [], Rr = [];
    for (let i = a; i < b; i++) {
      const P0 = pts[Math.max(0, i - 1)], P1 = pts[Math.min(n - 1, i + 1)], dx = P1[0] - P0[0], dy = P1[1] - P0[1], d = Math.hypot(dx, dy) || 1;
      const u = i / (n - 1), twist = 0.62 + 0.38 * Math.cos(u * 15 + rope.pts[n > 40 ? 3 : 1][0] * 0.008), W = lerp(w0, w1, u) * s * wf * twist;
      L.push([pts[i][0] - dy / d * W, pts[i][1] + dx / d * W]); Rr.push([pts[i][0] + dy / d * W, pts[i][1] - dx / d * W]);
    }
    poly(ctx, L.concat(Rr.reverse())); ctx.closePath(); ctx.fillStyle = col; ctx.fill();
  };
  const tipAt = Math.floor(n * 0.82);
  band(0, n, 1.3, C.edge);
  band(0, tipAt + 1, 1, C.base);
  band(tipAt, n, 1, C.tip);
  // um lado na sombra e as duas listras finas da ponta
  band(0, tipAt, 0.36, C.shade);
  ctx.strokeStyle = C.hi; ctx.lineWidth = 2; ctx.lineCap = 'butt';
  for (const q of [0.72, 0.77]) {
    const i = Math.floor(n * q), a = pts[i], b = pts[i + 1], d = Math.atan2(b[1] - a[1], b[0] - a[0]) + Math.PI / 2, W = lerp(w0, w1, q) * s * 0.8;
    poly(ctx, [[a[0] - Math.cos(d) * W, a[1] - Math.sin(d) * W], [a[0] + Math.cos(d) * W, a[1] + Math.sin(d) * W]]); ctx.stroke();
  }
  // franja na ponta
  const e = pts[n - 1], e0 = pts[n - 3], a = Math.atan2(e[1] - e0[1], e[0] - e0[0]);
  ctx.strokeStyle = C.edge; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
  for (const k of [-0.5, 0, 0.5]) { poly(ctx, [e, [e[0] + Math.cos(a + k) * 13 * s, e[1] + Math.sin(a + k) * 13 * s]]); ctx.stroke(); }
  ctx.strokeStyle = C.tip; ctx.lineWidth = 1.3;
  for (const k of [-0.5, 0, 0.5]) { poly(ctx, [e, [e[0] + Math.cos(a + k) * 12 * s, e[1] + Math.sin(a + k) * 12 * s]]); ctx.stroke(); }
}

Object.assign(CHAR_DEFS.spark.look, {
  attach: fscAttach,
  // rótulo ao lado do medidor: o que importa agora
  hudLabel(M, F, O) {
    if (F.fscRoll === undefined) return null;
    void O;
    if (F.fscZoneT > 0) return { text: `NA ZONA ${Math.ceil(F.fscZoneT / 60)}s`, color: '#ffd27a' };
    if (F.fscRoll >= FSC_TRAIL_ON) return { text: `RISCANDO ${Math.round(F.fscRoll)}`, color: '#ff9a4a' };
    return { text: `EMBALO ${Math.round(F.fscRoll)}`, color: Math.abs(F.vx) < FSC_ROLL_STOP_V ? '#b9b4a8' : '#79f3df' };
  },
  // conta-giros ao lado do medidor (ponteiro e faixa vermelha) e, embaixo do medidor, as oito últimas manobras e a pontuação
  hudDraw(ctx, M, F, B) {
    if (F.fscRoll === undefined) return;
    const K = B.K, left = B.side === 0, r = 36 * K, cx = left ? B.x + B.w + r + 14 * K : B.x - r - 14 * K, cy = B.y + B.h * 0.5 - 8 * K;
    const a0 = Math.PI * 0.82, a1 = Math.PI * 2.18, at = u => a0 + (a1 - a0) * u;
    const zone = F.fscZoneT > 0, val = F.fscRoll / FSC_ROLL_MAX;
    ctx.save();
    // caixa do mostrador
    ctx.fillStyle = '#100d0c'; ctx.strokeStyle = zone ? '#ffb02e' : '#3b3733'; ctx.lineWidth = 3 * K;
    ctx.beginPath(); ctx.arc(cx, cy, r + 3 * K, 0, TAU); ctx.fill(); ctx.stroke();
    // faixa vermelha, a partir de onde as rodas riscam o chão
    ctx.lineCap = 'butt';
    ctx.strokeStyle = '#e02a18'; ctx.lineWidth = 6 * K;
    ctx.beginPath(); ctx.arc(cx, cy, r - 5 * K, at(FSC_TRAIL_ON / FSC_ROLL_MAX), a1); ctx.stroke();
    // arco aceso e marcas
    ctx.strokeStyle = '#1fb7b0'; ctx.lineWidth = 3 * K;
    ctx.beginPath(); ctx.arc(cx, cy, r - 5 * K, a0, at(Math.min(val, FSC_TRAIL_ON / FSC_ROLL_MAX))); ctx.stroke();
    for (let i = 0; i <= 10; i++) {
      const q = at(i / 10), big = i % 5 === 0, r0 = r - (big ? 14 : 10) * K, r1 = r - 3 * K;
      ctx.strokeStyle = i / 10 >= FSC_TRAIL_ON / FSC_ROLL_MAX ? '#ffb7a0' : '#ece6d6'; ctx.lineWidth = (big ? 2.4 : 1.2) * K;
      ctx.beginPath(); ctx.moveTo(cx + Math.cos(q) * r0, cy + Math.sin(q) * r0); ctx.lineTo(cx + Math.cos(q) * r1, cy + Math.sin(q) * r1); ctx.stroke();
    }
    // número e ponteiro (com a tremida de quem está no limite)
    ctx.fillStyle = zone ? '#ffd27a' : '#ece6d6';
    ctx.font = `${Math.round(15 * K)}px ${FONT_DISPLAY}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(`${Math.round(F.fscRoll)}`, cx, cy + r * 0.48);
    const shake = val > 0.9 ? Math.sin(M.frame * 1.7) * 0.03 : 0, q = at(clamp(val + shake, 0, 1.01));
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#000'; ctx.lineWidth = 5 * K;
    ctx.beginPath(); ctx.moveTo(cx - Math.cos(q) * 6 * K, cy - Math.sin(q) * 6 * K); ctx.lineTo(cx + Math.cos(q) * (r - 8 * K), cy + Math.sin(q) * (r - 8 * K)); ctx.stroke();
    ctx.strokeStyle = zone ? '#ffd27a' : '#ff5a2e'; ctx.lineWidth = 2.6 * K;
    ctx.beginPath(); ctx.moveTo(cx - Math.cos(q) * 6 * K, cy - Math.sin(q) * 6 * K); ctx.lineTo(cx + Math.cos(q) * (r - 8 * K), cy + Math.sin(q) * (r - 8 * K)); ctx.stroke();
    ctx.fillStyle = '#ece6d6'; ctx.strokeStyle = '#000'; ctx.lineWidth = 1.4 * K;
    ctx.beginPath(); ctx.arc(cx, cy, 4 * K, 0, TAU); ctx.fill(); ctx.stroke();
    // as oito últimas manobras: cada golpe diferente acende uma casa
    const y = B.y + B.h + 7 * K, cell = B.w / FSC_HISTORY, last = F.fscLast || [];
    ctx.fillStyle = 'rgba(0,0,0,0.78)'; ctx.fillRect(B.x - 3 * K, y - 3 * K, B.w + 6 * K, 13 * K);
    last.forEach((id, i) => {
      const repeated = last.indexOf(id) !== i, x = left ? B.x + i * cell : B.x + B.w - (i + 1) * cell;
      ctx.fillStyle = repeated ? '#6a5f55' : i % 2 ? '#1fb7b0' : '#d9561b';
      ctx.fillRect(x + 1.5 * K, y, cell - 3 * K, 7 * K);
    });
    // a pontuação e a variedade, acima do medidor, entre os dois rótulos (some em tela estreita)
    if (B.w >= 240 * K) {
      ctx.textAlign = 'center'; ctx.textBaseline = 'bottom';
      ctx.font = `${Math.round(19 * K)}px ${FONT_DISPLAY}`;
      const label = `${(F.fscScore || 0).toLocaleString('pt-BR')} PTS  ×${fscVariety(F)}`, tx = B.x + B.w * (left ? 0.5 : 0.5);
      ctx.lineWidth = 4 * K; ctx.strokeStyle = '#000'; ctx.strokeText(label, tx, B.y - 8 * K);
      ctx.fillStyle = '#ffd27a'; ctx.fillText(label, tx, B.y - 8 * K);
    }
    ctx.restore();
  },
  // atrás do corpo: lenço, tranças, a manga de trás
  drawBack(ctx, S, view) {
    const ex = view.extra;
    if (!ex) return;
    const s = S.R.s;
    ctx.save();
    ctx.globalAlpha = S.P[PX.vis];
    fscScarfTail(ctx, ex.scarf2, this, s, 8, 5);
    fscScarfTail(ctx, ex.scarf, this, s, 11, 7);
    fscBraids(ctx, ex, this, s);
    ctx.restore();
  },
  // sobre o corpo: braço e perna de trás, a outra perna, tronco e jaqueta, a barra da frente, gola e cabeça
  drawBody(ctx, S, view, env) {
    const R = S.R, s = R.s, f = Math.sign(S.face) || 1, Fr = fscFrame(S), ex = view.extra;
    const F = ex && ex.F, heat = F ? clamp((Math.abs(F.vx) - 500) / 700, 0, 1) : 0;
    const wheels = ex ? ex.wheels : [{ a: 0 }, { a: 0 }];
    ctx.save();
    ctx.globalAlpha = S.P[PX.vis];
    fscArm(ctx, S.sh, S.eB, S.hB, s, R, this, true);
    fscLeg(ctx, S.hip, S.kB, S.fB, s, f, this, R, true, wheels[1], heat);
    fscLeg(ctx, S.hip, S.kF, S.fF, s, f, this, R, false, wheels[0], heat);
    fscTorso(ctx, S, this, Fr);
    ctx.restore();
    for (const cl of view.cloths) if (cl.cfg.layer === 'front') drawCloth(ctx, cl, view.shakeX || 0, S.P[PX.vis]);
    ctx.save();
    ctx.globalAlpha = S.P[PX.vis];
    fscScarfWrap(ctx, S, this, Fr);
    fscCord(ctx, ex, this);
    fscHead(ctx, S, this, view, env);
    ctx.restore();
  },
  // na frente: o braço da frente e as faíscas
  drawFront(ctx, S, view) {
    const R = S.R, s = R.s;
    ctx.save();
    ctx.globalAlpha = S.P[PX.vis];
    fscArm(ctx, S.sh, S.eF, S.hF, s, R, this, false);
    ctx.restore();
    if (view.extra) fscSparkDraw(ctx, view.extra);
  },
});
