// Desenho da Cultivadora das Espadas Voadoras: hanfu em camadas (túnica interna branca de gola cruzada, a sobreveste azul-celeste
// aberta na frente com debrum azul-escuro e fio de ouro, faixa larga na cintura com pingente de jade e borla), mangas largas que
// pendem do antebraço (o fundo é corda com física), calças brancas folgadas e sapatos de nuvem de bico virado. Rosto de perfil
// fino, com a marca vermelha na testa; cabelo preto longo, coque alto com coroa de jade e grampo de ouro com borla, fitas
// celestes. O pibo flutua em arco atrás dos ombros e cai dos cotovelos. As cinco espadas giram em volta dela (draw-jian-rig.js).
// HUD: as cinco espadas abaixo do medidor, acesas em órbita; cravadas mostram o relógio da volta.
'use strict';

function feiFill(ctx, pts, fill, edge, w = 1.6) {
  poly(ctx, pts); ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = w; ctx.lineJoin = 'round'; ctx.stroke(); }
}
function feiSegSide(a, b, w) { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; return [-dy / L * w, dx / L * w]; }
const feiAt = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];

// ---------- pernas: calça branca folgada e sapato de nuvem ----------
function feiShoe(ctx, k, foot, s, f, look, back) {
  const Hn = look.han;
  const up = foot[1] < -4 ? Math.atan2(foot[1] - k[1], foot[0] - k[0]) - f * Math.PI / 2 : 0;
  ctx.save();
  ctx.translate(foot[0], Math.min(foot[1], -1));
  ctx.rotate(up);
  ctx.scale(f * s, s);
  // sola clara, corpo azul, bico que sobe em voluta
  feiFill(ctx, [[-9, -12], [-11, -3], [-8, 1], [16, 1], [21, -1], [24, -6], [22, -10], [18, -7], [10, -9], [2, -13]], back ? Hn.deep : Hn.boot, FEI_INK, 1.6);
  ctx.strokeStyle = '#f2f4f8'; ctx.lineWidth = 1.6;
  poly(ctx, [[-9, 0], [17, 0]]); ctx.stroke();
  ctx.strokeStyle = Hn.bootHi; ctx.lineWidth = 1.2;
  poly(ctx, catmullPts([[20, -6], [22.6, -8.4], [21, -9.6], [19.4, -8]], 2)); ctx.stroke();
  ctx.strokeStyle = Hn.gold; ctx.lineWidth = 1;
  poly(ctx, [[-7, -9], [10, -6.4]]); ctx.stroke();
  ctx.restore();
}
function feiLeg(ctx, hip, knee, foot, s, f, look, R, back) {
  const Hn = look.han, w0 = R.lw * 0.8, w1 = R.lw * 0.62, w2 = R.lw * 0.72, w3 = R.lw * 0.42;
  const calf = feiAt(knee, foot, 0.55), ank = feiAt(knee, foot, 0.9);
  const n0 = feiSegSide(hip, knee, w0), n1 = feiSegSide(hip, knee, w1), n2 = feiSegSide(knee, foot, w2), n3 = feiSegSide(knee, foot, w3), nk = feiSegSide(knee, foot, w1);
  const pts = catmullPts([[hip[0] + n0[0], hip[1] + n0[1]], [knee[0] + n1[0], knee[1] + n1[1]], [calf[0] + n2[0], calf[1] + n2[1]], [ank[0] + n3[0], ank[1] + n3[1]]], 2)
    .concat(catmullPts([[ank[0] - n3[0], ank[1] - n3[1]], [calf[0] - n2[0], calf[1] - n2[1]], [knee[0] - nk[0], knee[1] - nk[1]], [hip[0] - n0[0], hip[1] - n0[1]]], 2));
  const col = back ? Hn.innerShade : Hn.pants;
  feiFill(ctx, pts, FEI_INK, FEI_INK, 3);
  ctx.fillStyle = FEI_INK; circle(ctx, knee[0], knee[1], w1 + 1.4); ctx.fill();
  feiFill(ctx, pts, col, null);
  ctx.fillStyle = col; circle(ctx, knee[0], knee[1], w1); ctx.fill();
  // dobras do pano na panturrilha e a sombra do lado de trás
  ctx.strokeStyle = back ? 'rgba(40,60,90,0.35)' : 'rgba(70,100,140,0.4)'; ctx.lineWidth = 1.3; ctx.lineCap = 'round';
  poly(ctx, catmullPts([feiAt(knee, foot, 0.2).map((v, i) => v + n2[i] * 0.3), feiAt(knee, foot, 0.5).map((v, i) => v - n2[i] * 0.1), feiAt(knee, foot, 0.78).map((v, i) => v + n2[i] * 0.4)], 2)); ctx.stroke();
  poly(ctx, [feiAt(hip, knee, 0.55).map((v, i) => v - n1[i] * 0.4), feiAt(hip, knee, 0.85).map((v, i) => v - n1[i] * 0.1)]); ctx.stroke();
  // faixa do tornozelo
  ctx.strokeStyle = FEI_INK; ctx.lineWidth = 5.2 * s; poly(ctx, [[ank[0] + n3[0] * 1.2, ank[1] + n3[1] * 1.2], [ank[0] - n3[0] * 1.2, ank[1] - n3[1] * 1.2]]); ctx.stroke();
  ctx.strokeStyle = back ? Hn.deep : Hn.deepHi; ctx.lineWidth = 3.2 * s; ctx.stroke();
  feiShoe(ctx, knee, foot, s, f, look, back);
}

// ---------- túnica, sobreveste e faixa ----------
function feiRobe(ctx, S, look, Fr) {
  const R = S.R, s = R.s, tw = R.tw, Hn = look.han, T = R.torso, ka = Math.max(0.5, Fr.fa);
  const at = (a, b) => feiBodyAt(S, Fr, a, b * ka);
  // túnica interna: branca, ombro fino, cintura marcada, desce até onde a saia começa
  const body = [at(T * 0.96, -tw * 0.62), at(T * 0.62, -tw * 0.7), at(T * 0.3, -tw * 0.56), at(0, -tw * 0.76), at(-24 * s, -tw * 0.98), at(-24 * s, tw * 0.98), at(0, tw * 0.8), at(T * 0.3, tw * 0.62), at(T * 0.62, tw * 0.84), at(T * 0.9, tw * 0.6), at(T * 0.99, tw * 0.12)];
  feiFill(ctx, body, Hn.inner, FEI_INK, 2.4);
  // sobreveste celeste: cobre as costas e os lados; aberta na frente, onde aparece a túnica
  const outer = [at(T * 0.97, -tw * 0.66), at(T * 0.64, -tw * 0.76), at(T * 0.3, -tw * 0.62), at(0, -tw * 0.82), at(-25 * s, -tw * 1.04), at(-25 * s, tw * 0.22), at(0, tw * 0.18), at(T * 0.36, tw * 0.22), at(T * 0.7, tw * 0.3), at(T * 0.94, tw * 0.22)];
  feiFill(ctx, outer, Hn.outer, FEI_INK, 2.2);
  feiFill(ctx, [at(T * 0.95, -tw * 0.64), at(T * 0.62, -tw * 0.74), at(T * 0.3, -tw * 0.6), at(0, -tw * 0.8), at(-24 * s, -tw * 1.0), at(-24 * s, -tw * 0.36), at(0, -tw * 0.3), at(T * 0.4, -tw * 0.22), at(T * 0.9, -tw * 0.3)], Hn.outerShade, null);
  // nuvens bordadas nas costas da sobreveste
  ctx.strokeStyle = Hn.outerHi; ctx.lineWidth = 1.3; ctx.lineCap = 'round';
  for (const [a, b] of [[T * 0.52, -tw * 0.32], [T * 0.2, -tw * 0.42]]) {
    const c = at(a, b);
    ctx.beginPath(); ctx.arc(c[0], c[1], 3.2 * s, Math.PI * 0.9, Math.PI * 2.2); ctx.stroke();
    ctx.beginPath(); ctx.arc(c[0] + 4.6 * s, c[1] - 1, 2.4 * s, Math.PI * 1.1, Math.PI * 2.3); ctx.stroke();
  }
  // debrum da abertura: azul-escuro com o fio de ouro, do ombro até a barra
  const trim = [at(T * 0.97, tw * 0.16), at(T * 0.7, tw * 0.26), at(T * 0.36, tw * 0.18), at(0, tw * 0.14), at(-24 * s, tw * 0.18)];
  ctx.lineJoin = 'round';
  ctx.strokeStyle = FEI_INK; ctx.lineWidth = 6.2 * s; poly(ctx, trim); ctx.stroke();
  ctx.strokeStyle = Hn.deep; ctx.lineWidth = 4.2 * s; poly(ctx, trim); ctx.stroke();
  ctx.strokeStyle = Hn.gold; ctx.lineWidth = 1; poly(ctx, trim.map(p => [p[0] + Fr.nx * 1.6, p[1] + Fr.ny * 1.6])); ctx.stroke();
  // gola cruzada da túnica: branca com debrum azul, a da direita sobre a da esquerda
  const nk = at(T * 1.0, tw * 0.1), c1 = at(T * 0.56, tw * 0.62), c2 = at(T * 0.72, tw * 0.22);
  ctx.strokeStyle = FEI_INK; ctx.lineWidth = 5 * s; poly(ctx, [nk, c1]); ctx.stroke();
  ctx.strokeStyle = Hn.deepHi; ctx.lineWidth = 3 * s; poly(ctx, [nk, c1]); ctx.stroke();
  ctx.strokeStyle = 'rgba(40,70,110,0.55)'; ctx.lineWidth = 1.2; poly(ctx, [c2, at(T * 0.5, tw * 0.36)]); ctx.stroke();
  // peito: dobra do pano
  ctx.strokeStyle = Hn.innerShade; ctx.lineWidth = 1.6;
  poly(ctx, catmullPts([at(T * 0.48, tw * 0.74), at(T * 0.4, tw * 0.6), at(T * 0.28, tw * 0.58)], 2)); ctx.stroke();
  // faixa larga da cintura, com o fio de ouro em cima e embaixo
  const b0 = at(14 * s, -tw * 0.86), b1 = at(14 * s, tw * 0.84), b2 = at(1 * s, tw * 0.86), b3 = at(1 * s, -tw * 0.9);
  feiFill(ctx, [b0, b1, b2, b3], Hn.deep, FEI_INK, 2);
  ctx.strokeStyle = Hn.gold; ctx.lineWidth = 1.2;
  poly(ctx, [feiAt(b0, b3, 0.18), feiAt(b1, b2, 0.18)]); ctx.stroke();
  poly(ctx, [feiAt(b0, b3, 0.82), feiAt(b1, b2, 0.82)]); ctx.stroke();
  ctx.fillStyle = Hn.deepHi;
  const kn = at(7.5 * s, -tw * 0.3); ctx.beginPath(); ctx.ellipse(kn[0], kn[1], 4 * s, 3 * s, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = FEI_INK; ctx.lineWidth = 1.2; ctx.stroke();
}
// pontas da faixa (atrás) e o pingente de jade com a borla (na frente)
function feiSashTails(ctx, ex, look, s) {
  if (!ex) return;
  for (const r of [ex.sashB, ex.sashA]) {
    if (!r.ready) continue;
    feiRibbon(ctx, catmullPts(r.pts.map(p => [p[0], p[1]]), 2), 6.4 * s, 4.4 * s, look.han.deep, FEI_INK, look.han.deepHi);
  }
}
function feiJade(ctx, ex, look, s) {
  if (!ex || !ex.jade.ready) return;
  const P = ex.jade.pts, Hr = look.hair, B = look.blade;
  ctx.strokeStyle = B.tasselDark; ctx.lineWidth = 1.4; ctx.lineCap = 'round';
  poly(ctx, P.slice(0, 3).map(p => [p[0], p[1]])); ctx.stroke();
  const c = P[2];
  // o disco de jade (bi) com o furo
  ctx.fillStyle = Hr.jade; ctx.strokeStyle = FEI_INK; ctx.lineWidth = 1.3;
  circle(ctx, c[0], c[1] + 4 * s, 6 * s); ctx.fill(); ctx.stroke();
  ctx.fillStyle = Hr.jadeHi; ctx.beginPath(); ctx.ellipse(c[0] - 1.6 * s, c[1] + 2 * s, 2.2 * s, 1.2 * s, -0.6, 0, TAU); ctx.fill();
  ctx.fillStyle = look.han.inner; circle(ctx, c[0], c[1] + 4 * s, 1.8 * s); ctx.fill(); ctx.stroke();
  feiTassel(ctx, [[c[0], c[1] + 9 * s], P[3]], B, s * 0.9);
}

// ---------- braços e mangas largas ----------
// a manga: tubo celeste do ombro ao punho e a bolsa que pende do antebraço (fundo em corda), com o forro branco aparecendo no punho
function feiSleeve(ctx, sh, e, h, rope, s, R, look, back) {
  const Hn = look.han, w0 = R.lw * 0.72, w1 = R.lw * 0.86, w2 = R.lw * 1.02;
  const wr = feiAt(e, h, 0.86);
  const a = feiSegSide(sh, e, w0), b = feiSegSide(sh, e, w1), c = feiSegSide(e, wr, w1), d = feiSegSide(e, wr, w2);
  const col = back ? Hn.outerShade : Hn.outer;
  // a bolsa: do punho, pela corda, até o cotovelo
  if (rope && rope.ready) {
    const bag = [e, wr].concat(catmullPts(rope.pts.map(p => [p[0], p[1]]), 2));
    feiFill(ctx, bag, col, FEI_INK, 2.2);
    ctx.strokeStyle = back ? 'rgba(20,40,70,0.35)' : 'rgba(40,90,150,0.45)'; ctx.lineWidth = 1.4; ctx.lineCap = 'round';
    const m = rope.pts[Math.floor(rope.pts.length / 2)];
    poly(ctx, catmullPts([feiAt(e, wr, 0.35), [lerp(e[0], m[0], 0.6), lerp(e[1], m[1], 0.6)], m], 2)); ctx.stroke();
    // barra da manga: o debrum branco que corre pela borda de baixo
    ctx.strokeStyle = Hn.inner; ctx.lineWidth = 2.2 * s;
    poly(ctx, catmullPts(rope.pts.slice(0, -1).map(p => [p[0], p[1]]), 2)); ctx.stroke();
  }
  // o tubo do braço
  const tube = [[sh[0] + a[0], sh[1] + a[1]], [e[0] + b[0], e[1] + b[1]], [wr[0] + d[0], wr[1] + d[1]], [wr[0] - d[0], wr[1] - d[1]], [e[0] - c[0], e[1] - c[1]], [sh[0] - a[0], sh[1] - a[1]]];
  feiFill(ctx, catmullPts(tube.concat([tube[0]]), 2), col, FEI_INK, 2.2);
  ctx.fillStyle = col; circle(ctx, e[0], e[1], w1 * 0.9); ctx.fill();
  if (!back) {
    ctx.strokeStyle = Hn.outerHi; ctx.lineWidth = 1.8; ctx.lineCap = 'round';
    poly(ctx, [[lerp(sh[0], e[0], 0.15) + a[0] * 0.5, lerp(sh[1], e[1], 0.15) + a[1] * 0.5], [lerp(sh[0], e[0], 0.85) + b[0] * 0.5, lerp(sh[1], e[1], 0.85) + b[1] * 0.5]]); ctx.stroke();
  }
  // punho: debrum azul-escuro e o forro branco na boca da manga
  const ang = Math.atan2(h[1] - e[1], h[0] - e[0]);
  ctx.save(); ctx.translate(wr[0], wr[1]); ctx.rotate(ang);
  ctx.fillStyle = Hn.inner; ctx.strokeStyle = FEI_INK; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.ellipse(0, 0, 3.4 * s, w2 * 1.04, 0, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.fillStyle = Hn.innerShade; ctx.beginPath(); ctx.ellipse(0.8 * s, 0, 1.8 * s, w2 * 0.7, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = Hn.deep; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(-2 * s, 0, 2.2 * s, w2 * 1.0, 0, Math.PI * 0.5, Math.PI * 1.5); ctx.stroke();
  ctx.restore();
}
function feiFinger(ctx, x0, y0, x1, y1, w, col, ink) {
  ctx.lineCap = 'round';
  ctx.strokeStyle = ink; ctx.lineWidth = w + 2; poly(ctx, [[x0, y0], [x1, y1]]); ctx.stroke();
  ctx.strokeStyle = col; ctx.lineWidth = w; poly(ctx, [[x0, y0], [x1, y1]]); ctx.stroke();
}
// mão: 0 aberta, 1 dedo-espada, 2 punho fechado no cabo, 3 palma de qi aberta
function feiHandSkin(ctx, K, shape) {
  ctx.fillStyle = K.base; ctx.strokeStyle = K.line; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.roundRect(-3, -5.4, 11.5, 10.8, 4); ctx.fill(); ctx.stroke();
  if (shape === 1) {
    // indicador e médio retos, juntos; anelar e mínimo dobrados sob o polegar
    feiFinger(ctx, 7, -2.8, 21, -3.4, 2.5, K.base, K.line);
    feiFinger(ctx, 7, -0.2, 22, -0.6, 2.5, K.base, K.line);
    ctx.fillStyle = K.base; ctx.beginPath(); ctx.ellipse(8.6, 3.2, 3.2, 2.4, 0, 0, TAU); ctx.fill(); ctx.stroke();
    feiFinger(ctx, 1, -5, 7, -1.6, 2.6, K.base, K.line);
    return;
  }
  if (shape === 2) {
    // punho: os nós dos dedos por cima do cabo
    ctx.fillStyle = K.base; ctx.beginPath(); ctx.roundRect(4, -6, 8.4, 12, 3.6); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = K.shade; ctx.lineWidth = 0.9;
    for (const y of [-2.6, 0.4, 3.2]) { poly(ctx, [[6.4, y], [11.6, y]]); ctx.stroke(); }
    feiFinger(ctx, 2, -5.4, 8, -5.6, 2.6, K.base, K.line);
    return;
  }
  const L = shape === 3 ? 1.05 : 0.9, sp = shape === 3 ? 1.4 : 1;
  feiFinger(ctx, 7, -4, 7 + 12 * L, -6 * L * sp, 2.4, K.base, K.line);
  feiFinger(ctx, 8, -1.4, 8 + 14 * L, -1.8 * L * sp, 2.4, K.base, K.line);
  feiFinger(ctx, 8, 1.4, 8 + 13 * L, 2.4 * L * sp, 2.4, K.base, K.line);
  feiFinger(ctx, 7, 4, 7 + 10 * L, 6.4 * L * sp, 2.2, K.base, K.line);
  feiFinger(ctx, 1.5, -5.4, 6, -11 * L, 2.6, K.base, K.line);
}
function feiHand(ctx, e, h, shape, s, f, look, heat, t) {
  const a = Math.atan2(h[1] - e[1], h[0] - e[0]);
  ctx.save();
  ctx.translate(h[0], h[1]); ctx.rotate(a);
  ctx.scale(s, s * (Math.cos(a) * f >= 0 ? 1 : -1));
  feiHandSkin(ctx, look.skin, shape);
  ctx.restore();
  // qi na ponta do dedo-espada ou na palma
  if ((shape === 1 || shape === 3) && heat > 0.3) {
    const L = (shape === 1 ? 22 : 16) * s, tip = [h[0] + Math.cos(a) * L, h[1] + Math.sin(a) * L], r = (shape === 1 ? 3.4 : 7) * s * (0.7 + heat * 0.5) + Math.sin(t * 18) * 0.6;
    ctx.save(); ctx.globalAlpha *= clamp(heat, 0, 1);
    ctx.fillStyle = 'rgba(30,70,120,0.85)'; circle(ctx, tip[0], tip[1], r + 1.6); ctx.fill();
    ctx.fillStyle = look.blade.qi; circle(ctx, tip[0], tip[1], r); ctx.fill();
    ctx.fillStyle = '#ffffff'; circle(ctx, tip[0] - r * 0.25, tip[1] - r * 0.25, r * 0.4); ctx.fill();
    ctx.restore();
  }
}
// a espada na mão: o pomo fica atrás do punho, a ponta vai até a junta `sigil` (ou segue o antebraço)
function feiHandSword(ctx, S, e, h, look, s, qi, heat) {
  let a = Math.atan2(h[1] - e[1], h[0] - e[0]), L = FEI_SW_L * s;
  if (S.sigil) { a = Math.atan2(S.sigil[1] - h[1], S.sigil[0] - h[0]); L = Math.hypot(S.sigil[0] - h[0], S.sigil[1] - h[1]) + 12 * s; }
  const pom = [h[0] - Math.cos(a) * 12 * s, h[1] - Math.sin(a) * 12 * s];
  if (!qi) feiTassel(ctx, [pom, [pom[0] - Math.cos(a) * 6 + 2, pom[1] + 10], [pom[0] - Math.cos(a) * 9 + 4, pom[1] + 20]], look.blade, s);
  feiSword(ctx, pom[0], pom[1], a, L, look.blade, { qi, glow: heat });
}
// a espada sob os pés, deitada, inclinada `ca`
function feiRideSword(ctx, S, look, s, f, qi, heat) {
  const ca = S.P[PX.ca] * DEG, a = f > 0 ? ca : Math.PI - ca, L = FEI_SW_L * s * 1.1;
  const cx = (S.fF[0] + S.fB[0]) / 2, cy = Math.max(S.fF[1], S.fB[1]) + 5 * s;
  const pom = [cx - Math.cos(a) * L * 0.5, cy - Math.sin(a) * L * 0.5];
  // rastro de qi atrás da lâmina
  ctx.save(); ctx.globalAlpha *= 0.85;
  feiRibbon(ctx, [pom, [pom[0] - Math.cos(a) * 40 * s, pom[1] - Math.sin(a) * 40 * s + 3], [pom[0] - Math.cos(a) * 80 * s, pom[1] - Math.sin(a) * 80 * s + 8]], 4 * s, 0.5, look.blade.qi, 'rgba(30,70,120,0.7)');
  ctx.restore();
  if (!qi) feiTassel(ctx, [pom, [pom[0] - Math.cos(a) * 8, pom[1] + 8], [pom[0] - Math.cos(a) * 16, pom[1] + 16]], look.blade, s);
  feiSword(ctx, pom[0], pom[1], a, L, look.blade, { qi, glow: 0.4 + heat * 0.6 });
}

// ---------- cabeça ----------
function feiHead(ctx, S, look, view, env) {
  const R = S.R, hr = R.hr, H = feiHeadFrame(S), K = look.skin, Hr = look.hair, t = env.time;
  const k = Math.max(0.5, H.fa), heat = clamp(S.P[PX.glow], 0, 1);
  ctx.save();
  ctx.transform(H.nx * k, H.ny * k, -H.ux, -H.uy, S.head[0], S.head[1]);
  const P = (x, y) => [x * hr, y * hr];
  // pescoço e rosto fino de perfil: testa alta, nariz pequeno, lábios, queixo delicado
  feiFill(ctx, [P(-0.42, 0.7), P(-0.3, 1.32), P(0.26, 1.36), P(0.3, 0.86)], K.shade, K.line, 1.6);
  feiFill(ctx, catmullPts([P(-0.78, -0.3), P(-0.56, -0.86), P(0.08, -1.02), P(0.6, -0.78), P(0.84, -0.36), P(0.92, -0.08), P(1.06, 0.14), P(0.94, 0.26), P(0.98, 0.4), P(0.9, 0.52), P(0.94, 0.62), P(0.76, 0.88), P(0.38, 0.98), P(-0.14, 0.74), P(-0.62, 0.4), P(-0.8, 0.06), P(-0.78, -0.3)], 2), K.base, K.line, 1.7);
  feiFill(ctx, [P(-0.78, 0.06), P(-0.62, 0.42), P(-0.14, 0.74), P(0.26, 0.92), P(0.3, 0.7), P(0.02, 0.44), P(-0.18, 0.06), P(-0.6, -0.2)], K.shade, null);
  // rubor e a marca vermelha da testa (três pétalas)
  ctx.fillStyle = K.blush; ctx.globalAlpha *= 0.55; ctx.beginPath(); ctx.ellipse(0.5 * hr, 0.34 * hr, 3.8, 2.2, 0, 0, TAU); ctx.fill(); ctx.globalAlpha /= 0.55;
  ctx.fillStyle = K.mark;
  const mk = P(0.66, -0.56);
  for (let i = 0; i < 3; i++) { const a = -Math.PI / 2 + (i - 1) * 0.7; ctx.beginPath(); ctx.ellipse(mk[0] + Math.cos(a) * 1.6, mk[1] + Math.sin(a) * 1.6, 1.5, 0.9, a, 0, TAU); ctx.fill(); }
  // olho amendoado, cílio longo, sobrancelha fina; a íris acende celeste quando ela usa qi
  const blink = Math.sin(t * 0.8 + 2.3) > 0.985 ? 0.15 : 1;
  ctx.fillStyle = '#fbf8f2'; ctx.beginPath(); ctx.ellipse(0.52 * hr, -0.16 * hr, 5.2, 2.7 * blink, -0.08, 0, TAU); ctx.fill();
  ctx.fillStyle = heat > 0.3 ? '#5fb8f0' : '#2a1a14'; circle(ctx, 0.6 * hr, -0.15 * hr, 2.3 * blink); ctx.fill();
  ctx.fillStyle = '#0b0705'; circle(ctx, 0.62 * hr, -0.15 * hr, 1.1 * blink); ctx.fill();
  ctx.strokeStyle = Hr.line; ctx.lineWidth = 2; ctx.lineCap = 'round';
  poly(ctx, catmullPts([P(0.24, -0.22), P(0.48, -0.34), P(0.8, -0.24), P(0.98, -0.34)], 2)); ctx.stroke();
  ctx.lineWidth = 1.4; poly(ctx, catmullPts([P(0.28, -0.52), P(0.56, -0.6), P(0.84, -0.5)], 2)); ctx.stroke();
  // boca
  ctx.fillStyle = K.lip; ctx.beginPath(); ctx.ellipse(0.88 * hr, 0.54 * hr, 2.8, 1.6, 0.1, 0, TAU); ctx.fill();
  ctx.strokeStyle = K.line; ctx.lineWidth = 0.9; poly(ctx, [P(0.76, 0.55), P(0.98, 0.5)]); ctx.stroke();
  // ---- cabelo: a touca preta lisa, o coque alto, a coroa de jade e o grampo ----
  const cap = catmullPts([P(0.66, -0.66), P(0.4, -1.04), P(-0.24, -1.18), P(-0.9, -0.84), P(-1.1, -0.18), P(-0.96, 0.4), P(-0.66, 0.62), P(-0.36, 0.3), P(-0.14, -0.1), P(0.14, -0.42), P(0.46, -0.6)], 3);
  feiFill(ctx, cap, Hr.base, Hr.line, 2.2);
  ctx.strokeStyle = Hr.hi; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
  poly(ctx, catmullPts([P(0.36, -0.9), P(-0.1, -1.08), P(-0.6, -0.96)], 2)); ctx.stroke();
  ctx.lineWidth = 1.2; poly(ctx, catmullPts([P(-0.78, -0.62), P(-0.92, -0.1), P(-0.82, 0.3)], 2)); ctx.stroke();
  // mecha solta na frente da orelha, até a linha do queixo
  const lock = catmullPts([P(0.16, -0.5), P(0.02, 0.0), P(0.1, 0.5), P(0.04, 0.92)], 2);
  ctx.fillStyle = Hr.line; taper(ctx, lock, 5.2, 1.6); ctx.fill();
  ctx.fillStyle = Hr.base; taper(ctx, lock, 3.4, 0.8); ctx.fill();
  // o coque: alto, atrás do topo, com uma volta
  feiFill(ctx, catmullPts([P(-0.86, -1.08), P(-0.86, -1.5), P(-0.42, -1.74), P(0.02, -1.56), P(0.1, -1.18), P(-0.3, -1.02), P(-0.86, -1.08)], 2), Hr.base, Hr.line, 2.2);
  ctx.strokeStyle = Hr.hi; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.ellipse(-0.4 * hr, -1.4 * hr, 0.3 * hr, 0.18 * hr, -0.3, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
  // coroa de jade: barco de ouro com a pedra verde e duas pontas
  const cr = [P(-0.66, -1.62), P(-0.58, -1.94), P(-0.34, -2.0), P(-0.1, -1.92), P(-0.02, -1.62)];
  feiFill(ctx, cr, Hr.jade, Hr.line, 1.7);
  ctx.fillStyle = Hr.jadeHi; ctx.beginPath(); ctx.ellipse(-0.38 * hr, -1.84 * hr, 0.12 * hr, 0.07 * hr, -0.3, 0, TAU); ctx.fill();
  ctx.strokeStyle = Hr.pin; ctx.lineWidth = 2; poly(ctx, [P(-0.7, -1.6), P(0.02, -1.6)]); ctx.stroke();
  ctx.fillStyle = Hr.jadeDark; circle(ctx, -0.34 * hr, -1.74 * hr, 1.6); ctx.fill();
  // grampo de ouro atravessando o coque, com a pérola na ponta de trás
  ctx.strokeStyle = Hr.line; ctx.lineWidth = 3.4; poly(ctx, [P(-1.16, -1.16), P(0.46, -1.46)]); ctx.stroke();
  ctx.strokeStyle = Hr.pin; ctx.lineWidth = 2; poly(ctx, [P(-1.16, -1.16), P(0.46, -1.46)]); ctx.stroke();
  ctx.fillStyle = '#fbf6ea'; ctx.strokeStyle = Hr.line; ctx.lineWidth = 1.1; circle(ctx, -1.18 * hr, -1.15 * hr, 2.4); ctx.fill(); ctx.stroke();
  ctx.restore();
  // a borla do grampo, com física
  const ex = view.extra;
  if (ex && ex.pin.ready) feiTassel(ctx, ex.pin.pts, look.blade, S.R.s * 0.7);
}

// ---------- cabelo longo, fitas e pibo ----------
function feiHair(ctx, ex, look, s) {
  const Hr = look.hair;
  ex.hair.forEach((r, i) => {
    if (!r.ready) return;
    const pts = catmullPts(r.pts.map(p => [p[0], p[1]]), 2), w = (13 - i * 1.8) * s;
    ctx.fillStyle = Hr.line; taper(ctx, pts, w + 2.4, 2.4); ctx.fill();
    ctx.fillStyle = Hr.base; taper(ctx, pts, w, 1.2); ctx.fill();
    const n = pts.length;
    ctx.fillStyle = Hr.hi; taper(ctx, pts.slice(Math.floor(n * 0.12), Math.floor(n * 0.6)), w * 0.24, 0.6); ctx.fill();
  });
}
function feiRibbons(ctx, ex, look, s) {
  const Hr = look.hair;
  ex.ribbons.forEach((r, i) => {
    if (!r.ready) return;
    feiRibbon(ctx, catmullPts(r.pts.map(p => [p[0], p[1]]), 2), (5.4 - i) * s, 3.4 * s, i ? Hr.ribbonDark : Hr.ribbon, FEI_INK, i ? null : '#e6f7ff');
  });
}
// pibo: faixa celeste pálida com bolinhas de ouro
function feiPiboStrip(ctx, pts, w0, w1, look) {
  const Hn = look.han;
  feiRibbon(ctx, pts, w0, w1, '#d6f1fc', FEI_INK, '#ffffff');
  ctx.fillStyle = Hn.gold;
  for (let i = 2; i < pts.length - 1; i += 3) circle(ctx, pts[i][0], pts[i][1], 1.1), ctx.fill();
  ctx.strokeStyle = 'rgba(61,127,184,0.6)'; ctx.lineWidth = 1;
  poly(ctx, pts.slice(1, -2)); ctx.stroke();
}
function feiPibo(ctx, ex, look, s, which) {
  if (which === 'loop' && ex.piboLoop.ready) feiPiboStrip(ctx, catmullPts(ex.piboLoop.pts.map(p => [p[0], p[1]]), 2), 7 * s, 7 * s, look);
  if (which === 'back' && ex.piboB.ready) feiPiboStrip(ctx, catmullPts(ex.piboB.pts.map(p => [p[0], p[1]]), 2), 7 * s, 3 * s, look);
  if (which === 'front' && ex.piboF.ready) feiPiboStrip(ctx, catmullPts(ex.piboF.pts.map(p => [p[0], p[1]]), 2), 7.4 * s, 3 * s, look);
}

// ícone grosso da jian para a HUD: lâmina em diagonal, guarda, cabo e a borla; legível pequeno
function feiHudSword(ctx, cx, cy, W, H, left, Bl, K, a) {
  const d = left ? 1 : -1, L = Math.hypot(W, H) * 0.92, ang = Math.atan2(-H * 0.7, W * d);
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(cx, cy); ctx.rotate(ang);
  const hl = L / 2, bw = 2.1 * K;
  poly(ctx, [[-hl * 0.42, -bw], [hl * 0.8, -bw * 0.9], [hl, 0], [hl * 0.8, bw * 0.9], [-hl * 0.42, bw]]); ctx.closePath();
  ctx.fillStyle = Bl.steel; ctx.fill(); ctx.strokeStyle = '#000'; ctx.lineWidth = 1.4 * K; ctx.stroke();
  ctx.fillStyle = Bl.guard; ctx.fillRect(-hl * 0.5, -bw * 2.4, 2.4 * K, bw * 4.8); ctx.strokeRect(-hl * 0.5, -bw * 2.4, 2.4 * K, bw * 4.8);
  ctx.fillStyle = Bl.grip; ctx.fillRect(-hl * 0.92, -bw * 0.8, hl * 0.42, bw * 1.6);
  ctx.fillStyle = Bl.tassel; circle(ctx, -hl * 0.98, bw * 1.6, 2.2 * K); ctx.fill();
  ctx.restore();
}

Object.assign(CHAR_DEFS.jian.look, {
  attach: feiAttach,
  // o rótulo muda com a formação: cheia, com o círculo, sem espadas
  hudLabel(M, F) {
    if (!F.feiSw) return null;
    const n = feiAvail(F);
    if (F.feiRing) return { text: `CÍRCULO · ${n} ESPADAS`, color: '#bfe8ff' };
    if (n === 0) return { text: 'SEM ESPADAS! ↓ + PESADO CHAMA', color: '#ffb36a' };
    return { text: n === FEI_N ? 'FORMAÇÃO COMPLETA' : `FORMAÇÃO ${n}/${FEI_N}`, color: '#bfe8ff' };
  },
  // as cinco espadas abaixo do medidor: acesas em órbita, apagadas voando, cravadas com o relógio da volta
  hudDraw(ctx, M, F, B) {
    if (!F.feiSw) return;
    const K = B.K, w = B.w, y = B.y + B.h + 5 * K, left = B.side === 0, Bl = CHAR_DEFS.jian.look.blade;
    const cw = Math.min(w / FEI_N, 40 * K), h = 13 * K, x0all = left ? B.x : B.x + w - cw * FEI_N;
    ctx.fillStyle = 'rgba(0,0,0,0.8)';
    ctx.fillRect(x0all - 3 * K, y - 3 * K, cw * FEI_N + 6 * K, h + 6 * K);
    for (let i = 0; i < FEI_N; i++) {
      const s0 = F.feiSw[i], x0 = left ? B.x + i * cw : B.x + w - (i + 1) * cw, on = s0.st === 'orbit';
      if (on) { ctx.fillStyle = F.feiRing ? 'rgba(150,215,255,0.55)' : 'rgba(90,160,220,0.38)'; ctx.fillRect(x0 + 1.5 * K, y, cw - 3 * K, h); }
      feiHudSword(ctx, x0 + cw / 2, y + h / 2, cw * 0.9, h, left, Bl, K, on ? 1 : 0.3);
      if (s0.st === 'stuck') {
        const u = clamp(s0.t / FEI_STUCK, 0, 1);
        ctx.fillStyle = '#ffb36a'; ctx.fillRect(x0 + 2 * K, y + h - 2.4 * K, (cw - 4 * K) * (1 - u), 2.4 * K);
      } else if (!on) {
        ctx.fillStyle = s0.st === 'back' ? '#9fe3ff' : '#ffffff';
        ctx.fillRect(x0 + 2 * K, y + h - 3 * K, cw - 4 * K, 3 * K);
      }
    }
    if (feiAvail(F) === 0 && Math.sin(M.frame * 0.25) > 0) { ctx.strokeStyle = '#ffb36a'; ctx.lineWidth = 2 * K; ctx.strokeRect(x0all - 1 * K, y - 1 * K, cw * FEI_N + 2 * K, h + 2 * K); }
  },
  // atrás do corpo: as espadas de trás, o arco do pibo, o cabelo longo, as fitas, a ponta de trás do pibo e as da faixa
  drawBack(ctx, S, view, env) {
    const ex = view.extra;
    if (!ex) return;
    const s = S.R.s;
    ctx.save();
    ctx.globalAlpha = S.P[PX.vis];
    feiDrawSwarm(ctx, ex, this, s, false);
    feiPibo(ctx, ex, this, s, 'loop');
    feiRibbons(ctx, ex, this, s);
    feiHair(ctx, ex, this, s);
    feiPibo(ctx, ex, this, s, 'back');
    feiSashTails(ctx, ex, this, s);
    ctx.restore();
  },
  // sobre o corpo: a espada sob os pés, o braço de trás com a manga, as pernas, a túnica, o painel da frente, o jade e a cabeça
  drawBody(ctx, S, view, env) {
    const R = S.R, s = R.s, f = Math.sign(S.face) || 1, Fr = feiFrame(S), heat = clamp(S.P[PX.glow], 0, 1), vis = S.P[PX.vis], t = env.time, ex = view.extra;
    ctx.save();
    ctx.globalAlpha = vis;
    if (S.P[PX.cl] >= 0.5) feiRideSword(ctx, S, this, s, f, ex ? ex.rideQi : false, heat);
    const nk = Math.round(S.P[PX.nk]);
    feiSleeve(ctx, S.sh, S.eB, S.hB, ex ? ex.sleeveB : null, s, R, this, true);
    if (nk === 2) feiHandSword(ctx, S, S.eB, S.hB, this, s, false, heat);
    if (nk !== 3) feiHand(ctx, S.eB, S.hB, nk === 2 ? 2 : nk === 1 ? 1 : 0, s, f, this, heat, t);
    feiLeg(ctx, S.hip, S.kB, S.fB, s, f, this, R, true);
    feiLeg(ctx, S.hip, S.kF, S.fF, s, f, this, R, false);
    feiRobe(ctx, S, this, Fr);
    ctx.restore();
    for (const cl of view.cloths) if (cl.cfg.layer === 'front') drawCloth(ctx, cl, view.shakeX || 0, vis);
    ctx.save();
    ctx.globalAlpha = vis;
    feiJade(ctx, ex, this, s);
    feiHead(ctx, S, this, view, env);
    ctx.restore();
  },
  // na frente: o braço da frente com a manga, a espada na mão, a mão, as espadas da frente e a ponta do pibo
  drawFront(ctx, S, view, env) {
    const R = S.R, s = R.s, f = Math.sign(S.face) || 1, heat = clamp(S.P[PX.glow], 0, 1), vis = S.P[PX.vis], ex = view.extra, t = env.time, shape = Math.round(S.P[PX.aux]);
    ctx.save();
    ctx.globalAlpha = vis;
    feiSleeve(ctx, S.sh, S.eF, S.hF, ex ? ex.sleeveF : null, s, R, this, false);
    if (shape === 2) feiHandSword(ctx, S, S.eF, S.hF, this, s, ex ? ex.handQi : false, heat);
    feiHand(ctx, S.eF, S.hF, shape, s, f, this, heat, t);
    if (ex) { feiDrawSwarm(ctx, ex, this, s, true); feiPibo(ctx, ex, this, s, 'front'); }
    ctx.restore();
  },
});
