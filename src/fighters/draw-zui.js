// Desenho do Velho do Jarro: velho magro e encurvado, careca com coque pequeno e grampo de madeira, coroa de cabelo branco atrás,
// orelha de lóbulo comprido, sobrancelha grossa e branca que cai na frente do olho, nariz de batata que fica vermelho com a bebida,
// bochechas coradas, barba e bigode ralos em fios. Túnica gasta de cor de palha, aberta no peito (as costelas aparecem), costas em
// corcunda, remendos costurados no ombro, no cotovelo e no quadril, mangas largas com o forro escuro, faixa vermelha com nó e
// pontas soltas. Calça larga de algodão escuro, faixas nos tornozelos e sandálias de palha trançada.
// O olho mostra a faixa da Embriaguez: aberto (sóbrio), fechado de riso (alegre), pálpebra caída (bêbado), rodando (passou do
// ponto). HUD: a barra da Embriaguez com as quatro faixas, a cabacinha e o rótulo da faixa.
'use strict';

function jarFill(ctx, pts, fill, edge, w = 1.5) {
  poly(ctx, pts); ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = w; ctx.lineJoin = 'round'; ctx.stroke(); }
}
function jarSide(a, b, w) { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; return [-dy / L * w, dx / L * w]; }
const jarAdd = (p, n, k = 1) => [p[0] + n[0] * k, p[1] + n[1] * k];
const jarMix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];

// ---------- pernas: calça larga, faixa no tornozelo, sandália de palha ----------
function jarSandal(ctx, knee, foot, s, f, look, back) {
  const K = look.skin, W = look.straw;
  const up = foot[1] < -4 ? Math.atan2(foot[1] - knee[1], foot[0] - knee[0]) - f * Math.PI / 2 : 0;
  ctx.save();
  ctx.translate(foot[0], Math.min(foot[1], -1));
  ctx.rotate(up);
  ctx.scale(f * s, s);
  // sola de palha trançada
  jarFill(ctx, [[-11, -1], [-12, 2.6], [-8, 4], [21, 4], [25, 1.6], [23, -1]], back ? W.shade : W.base, W.line, 1.4);
  ctx.strokeStyle = W.line; ctx.lineWidth = 0.7;
  for (let x = -8; x < 22; x += 3.4) { poly(ctx, [[x, -0.6], [x + 1.8, 3.4]]); ctx.stroke(); }
  // o pé: calcanhar ossudo, peito do pé, dedão separado
  jarFill(ctx, [[-9, -9], [-10, -2], [-6, -1], [17, -1], [21, -2.6], [19, -6], [9, -8.6], [1, -12]], back ? K.shade : K.base, K.line, 1.4);
  ctx.fillStyle = back ? K.shade : K.base; ctx.strokeStyle = K.line; ctx.lineWidth = 1.1;
  ctx.beginPath(); ctx.ellipse(19.6, -3.6, 3, 2.4, 0.1, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.lineWidth = 0.8;
  for (let i = 0; i < 3; i++) { poly(ctx, [[12 + i * 2.2, -4 + i * 0.4], [13 + i * 2.2, -1.2]]); ctx.stroke(); }
  // tiras de palha: uma no peito do pé, outra cruzando até o tornozelo
  ctx.strokeStyle = W.line; ctx.lineWidth = 3.2; ctx.lineCap = 'round';
  poly(ctx, [[4, -1], [8, -9]]); ctx.stroke(); poly(ctx, [[14, -1], [3, -11]]); ctx.stroke();
  ctx.strokeStyle = W.cord; ctx.lineWidth = 1.8;
  poly(ctx, [[4, -1], [8, -9]]); ctx.stroke(); poly(ctx, [[14, -1], [3, -11]]); ctx.stroke();
  ctx.restore();
}
function jarLeg(ctx, hip, knee, foot, s, f, look, R, back) {
  const Pn = look.pants, W = R.lw;
  const ank = jarMix(knee, foot, 0.8), calf = jarMix(knee, foot, 0.42), thigh = jarMix(hip, knee, 0.5);
  const n0 = jarSide(hip, knee, W * 0.95), n1 = jarSide(hip, knee, W * 0.98), n2 = jarSide(knee, foot, W * 1.12), n3 = jarSide(knee, foot, W * 0.42);
  // o balão da calça: a frente da canela estufa mais que a de trás
  const pts = catmullPts([jarAdd(hip, n0), jarAdd(thigh, n1, 1.04), jarAdd(knee, n1), jarAdd(calf, n2, 1.08), jarAdd(ank, n3), jarAdd(ank, n3, -1), jarAdd(calf, n2, -1.02), jarAdd(knee, n1, -1), jarAdd(thigh, n1, -1.02), jarAdd(hip, n0, -1)], 2);
  // canela nua e a faixa enrolada até o pé
  const shin = jarSide(ank, foot, W * 0.34);
  jarFill(ctx, [jarAdd(ank, shin), jarAdd(foot, shin, 0.9), jarAdd(foot, shin, -0.9), jarAdd(ank, shin, -1)], back ? look.skin.shade : look.skin.base, look.skin.line, 1.6);
  const wrapA = jarMix(ank, foot, 0.0), wrapB = jarMix(ank, foot, 0.55), wn = jarSide(ank, foot, W * 0.46);
  jarFill(ctx, [jarAdd(wrapA, wn), jarAdd(wrapB, wn, 0.8), jarAdd(wrapB, wn, -0.8), jarAdd(wrapA, wn, -1)], back ? '#b8a67f' : Pn.wrap, Pn.edge, 1.3);
  ctx.strokeStyle = 'rgba(60,40,20,0.55)'; ctx.lineWidth = 0.9;
  for (let i = 1; i < 4; i++) { const u = i / 4, c = jarMix(wrapA, wrapB, u); poly(ctx, [jarAdd(c, wn, 0.9), jarAdd(jarMix(wrapA, wrapB, u + 0.12), wn, -0.9)]); ctx.stroke(); }
  jarSandal(ctx, knee, foot, s, f, look, back);
  poly(ctx, pts); ctx.closePath();
  ctx.fillStyle = back ? Pn.shade : Pn.base; ctx.fill();
  ctx.strokeStyle = Pn.edge; ctx.lineWidth = 2.2; ctx.lineJoin = 'round'; ctx.stroke();
  // pregas: do joelho para a canela e o franzido na barra presa
  ctx.strokeStyle = back ? 'rgba(0,0,0,0.35)' : Pn.shade; ctx.lineWidth = 1.5; ctx.lineCap = 'round';
  poly(ctx, catmullPts([jarAdd(knee, n1, -0.5), jarAdd(jarMix(knee, calf, 0.5), n2, 0.1), jarAdd(calf, n2, 0.5)], 2)); ctx.stroke();
  poly(ctx, catmullPts([jarAdd(thigh, n1, 0.5), jarAdd(jarMix(thigh, knee, 0.6), n1, -0.2), jarAdd(knee, n1, -0.4)], 2)); ctx.stroke();
  for (let i = -1; i <= 1; i++) { poly(ctx, [jarAdd(ank, n3, i * 0.6), jarAdd(jarMix(calf, ank, 0.6), n2, i * 0.5)]); ctx.stroke(); }
  if (!back) {
    ctx.strokeStyle = Pn.hi; ctx.lineWidth = 1.8;
    poly(ctx, catmullPts([jarAdd(jarMix(hip, knee, 0.15), n0, 0.55), jarAdd(thigh, n1, 0.7), jarAdd(jarMix(thigh, knee, 0.8), n1, 0.6)], 2)); ctx.stroke();
    poly(ctx, [jarAdd(jarMix(knee, calf, 0.3), n2, 0.75), jarAdd(jarMix(knee, calf, 0.9), n2, 0.82)]); ctx.stroke();
  }
}

// ---------- a túnica: corcunda, peito aberto, remendos, faixa ----------
function jarPatch(ctx, c, w, h, a, col, look) {
  ctx.save(); ctx.translate(c[0], c[1]); ctx.rotate(a);
  jarFill(ctx, [[-w, -h], [w * 1.05, -h * 0.9], [w * 0.95, h], [-w * 1.04, h * 0.94]], col, look.robe.edge, 1.3);
  ctx.strokeStyle = look.robe.stitch; ctx.lineWidth = 0.9;
  for (let i = 0; i < 4; i++) {
    const u = -w + (i + 0.5) * (w * 2 / 4);
    poly(ctx, [[u - 1.4, -h - 1.6], [u + 1.4, -h + 1.6]]); ctx.stroke();
    poly(ctx, [[u - 1.4, h - 1.6], [u + 1.4, h + 1.6]]); ctx.stroke();
  }
  ctx.restore();
}
function jarTunic(ctx, S, look, Fr, ex) {
  const R = S.R, s = R.s, tw = R.tw, T = R.torso, ka = Math.max(0.5, Fr.fa), Rb = look.robe, K = look.skin;
  const at = (a, b) => jarBodyAt(S, Fr, a, b * ka);
  const ang = Math.atan2(Fr.uy, Fr.ux) + Math.PI / 2;
  // o corpo da túnica: a frente desce reta, as costas fazem a corcunda logo abaixo da nuca
  const front = [at(T * 0.98, tw * 0.22), at(T * 0.86, tw * 0.74), at(T * 0.56, tw * 0.7), at(T * 0.22, tw * 0.78), at(-4 * s, tw * 0.9), at(-20 * s, tw * 0.96)];
  const backSide = [at(-20 * s, -tw * 0.96), at(-4 * s, -tw * 0.84), at(T * 0.3, -tw * 0.84), at(T * 0.64, -tw * 1.08), at(T * 0.88, -tw * 0.98), at(T * 1.02, -tw * 0.42)];
  const body = catmullPts(front.concat(backSide), 2);
  jarFill(ctx, body, Rb.base, Rb.edge, 2.4);
  // sombra das costas e da corcunda
  jarFill(ctx, catmullPts([at(T * 0.98, -tw * 0.4), at(T * 0.86, -tw * 0.94), at(T * 0.62, -tw * 1.04), at(T * 0.3, -tw * 0.82), at(-4 * s, -tw * 0.82), at(-19 * s, -tw * 0.92), at(-19 * s, -tw * 0.24), at(T * 0.3, -tw * 0.16), at(T * 0.7, -tw * 0.3)], 2), Rb.shade, null);
  // pregas da túnica velha: caem da corcunda até a barra, e a luz pega a dobra das costas
  ctx.strokeStyle = Rb.shade; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
  poly(ctx, catmullPts([at(T * 0.8, -tw * 0.7), at(T * 0.4, -tw * 0.5), at(-6 * s, -tw * 0.56), at(-18 * s, -tw * 0.62)], 2)); ctx.stroke();
  poly(ctx, catmullPts([at(T * 0.56, -tw * 0.2), at(T * 0.2, -tw * 0.12), at(-14 * s, -tw * 0.2)], 2)); ctx.stroke();
  ctx.strokeStyle = Rb.hi; ctx.lineWidth = 2;
  poly(ctx, catmullPts([at(T * 0.9, -tw * 0.86), at(T * 0.66, -tw * 0.94), at(T * 0.4, -tw * 0.78)], 2)); ctx.stroke();
  // o peito aberto: pele entre a frente e a gola cruzada, as costelas marcadas
  const chest = [at(T * 0.98, tw * 0.22), at(T * 0.86, tw * 0.74), at(T * 0.56, tw * 0.7), at(T * 0.3, tw * 0.72), at(8 * s, tw * 0.62), at(T * 0.36, tw * 0.3), at(T * 0.7, tw * 0.02), at(T * 0.96, -tw * 0.1)];
  jarFill(ctx, catmullPts(chest, 1), K.base, null);
  jarFill(ctx, catmullPts([at(T * 0.56, tw * 0.66), at(T * 0.3, tw * 0.68), at(10 * s, tw * 0.58), at(T * 0.3, tw * 0.44), at(T * 0.5, tw * 0.42)], 1), K.shade, null);
  ctx.strokeStyle = K.vein; ctx.lineWidth = 1.3; ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) { const a = T * (0.66 - i * 0.13); poly(ctx, catmullPts([at(a, tw * 0.66), at(a - 4 * s, tw * 0.5), at(a - 3 * s, tw * 0.38)], 2)); ctx.stroke(); }
  ctx.strokeStyle = K.line; ctx.lineWidth = 1.2;
  poly(ctx, catmullPts([at(T * 0.9, tw * 0.62), at(T * 0.86, tw * 0.36), at(T * 0.9, tw * 0.12)], 2)); ctx.stroke();   // clavícula
  // pelos brancos ralos do peito
  ctx.strokeStyle = look.hair.base; ctx.lineWidth = 1;
  for (let i = 0; i < 4; i++) { const c = at(T * (0.72 - i * 0.07), tw * (0.6 - (i % 2) * 0.08)); ctx.beginPath(); ctx.arc(c[0], c[1], 1.8, 0.4, 3.6); ctx.stroke(); }
  // a gola cruzada, larga, da nuca até a faixa, com o forro escuro
  const lap = catmullPts([at(T * 1.0, -tw * 0.3), at(T * 0.9, -tw * 0.02), at(T * 0.62, tw * 0.18), at(T * 0.3, tw * 0.42), at(6 * s, tw * 0.66)], 2);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = Rb.edge; ctx.lineWidth = 9 * s; poly(ctx, lap); ctx.stroke();
  ctx.strokeStyle = Rb.lining; ctx.lineWidth = 6 * s; poly(ctx, lap); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,220,180,0.25)'; ctx.lineWidth = 1.4; poly(ctx, lap.map(p => [p[0] + Fr.nx * 2, p[1] + Fr.ny * 2])); ctx.stroke();
  // a frente da túnica que sobra sobre a barriga, gasta
  jarFill(ctx, catmullPts([at(T * 0.32, tw * 0.38), at(6 * s, tw * 0.62), at(-4 * s, tw * 0.9), at(-20 * s, tw * 0.96), at(-20 * s, tw * 0.1), at(T * 0.1, tw * 0.1)], 1), Rb.base, null);
  ctx.strokeStyle = Rb.hi; ctx.lineWidth = 1.6;
  poly(ctx, catmullPts([at(T * 0.18, tw * 0.3), at(-2 * s, tw * 0.4), at(-16 * s, tw * 0.5)], 2)); ctx.stroke();
  // remendos: no ombro de trás (anil) e no quadril (vermelho)
  jarPatch(ctx, at(T * 0.7, -tw * 0.6), 6.4 * s, 5.6 * s, ang + 0.15, Rb.patchA, look);
  jarPatch(ctx, at(-12 * s, tw * 0.34), 5 * s, 4.4 * s, ang - 0.2, Rb.patchB, look);
  // a faixa da cintura, larga, com o nó na frente
  const Sh = look.sash, c0 = at(5 * s, -tw * 0.92), c1 = at(5 * s, tw * 0.9), d0 = at(-4 * s, -tw * 0.92), d1 = at(-4 * s, tw * 0.9);
  jarFill(ctx, [at(9 * s, -tw * 0.86), at(9 * s, tw * 0.86), d1, d0], Sh.base, Sh.edge, 1.8);
  ctx.strokeStyle = Sh.shade; ctx.lineWidth = 1.2;
  for (let i = 0; i < 3; i++) { const u = (i + 1) / 4; poly(ctx, [jarMix(c0, d0, u), jarMix(c1, d1, u)]); ctx.stroke(); }
  ctx.strokeStyle = Sh.hi; ctx.lineWidth = 1.2; poly(ctx, [jarMix(c0, c1, 0.1), jarMix(c0, c1, 0.6)]); ctx.stroke();
  const knot = at(3 * s, tw * 0.66);
  ctx.fillStyle = Sh.base; ctx.strokeStyle = Sh.edge; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.ellipse(knot[0], knot[1], 5.4 * s, 4.4 * s, ang, 0, TAU); ctx.fill(); ctx.stroke();
  void ex;
}
function jarSashTails(ctx, ex, look, s) {
  if (!ex) return;
  const Sh = look.sash;
  for (const [r, w] of [[ex.sash[1], 6.4], [ex.sash[0], 7.6]]) {
    if (!r.ready) continue;
    const P = catmullPts(r.pts.map(p => [p[0], p[1]]), 2);
    ctx.fillStyle = Sh.edge; taper(ctx, P, (w + 2.2) * s, (w * 0.8 + 2) * s); ctx.fill();
    ctx.fillStyle = Sh.base; taper(ctx, P, w * s, w * 0.8 * s); ctx.fill();
    ctx.fillStyle = Sh.shade; taper(ctx, P.slice(Math.floor(P.length * 0.4)), w * 0.36 * s, w * 0.3 * s); ctx.fill();
    // franja na ponta
    const e = P[P.length - 1], q = P[P.length - 2], a = Math.atan2(e[1] - q[1], e[0] - q[0]);
    ctx.strokeStyle = Sh.edge; ctx.lineWidth = 1.2;
    for (let i = -2; i <= 2; i++) { const nx = -Math.sin(a) * i * w * 0.2 * s, ny = Math.cos(a) * i * w * 0.2 * s; poly(ctx, [[e[0] + nx, e[1] + ny], [e[0] + nx + Math.cos(a) * 5 * s, e[1] + ny + Math.sin(a) * 5 * s]]); ctx.stroke(); }
  }
}

// ---------- braços: manga larga com forro e o antebraço magro ----------
function jarArm(ctx, sh, e, h, s, R, look, back, patch) {
  const K = look.skin, Rb = look.robe, W = R.lw;
  const wrist = jarMix(e, h, 0.9), cuff = jarMix(e, h, 0.42);
  // antebraço nu, ossudo
  const a = jarSide(e, wrist, W * 0.36), b = jarSide(e, wrist, W * 0.28);
  jarFill(ctx, [jarAdd(cuff, a), jarAdd(wrist, b), jarAdd(wrist, b, -1), jarAdd(cuff, a, -1)], back ? K.shade : K.base, K.line, 1.8);
  if (!back) { ctx.strokeStyle = K.vein; ctx.lineWidth = 1.1; poly(ctx, [jarAdd(jarMix(cuff, wrist, 0.2), b, 0.3), jarAdd(jarMix(cuff, wrist, 0.85), b, -0.2)]); ctx.stroke(); }
  // a manga: estreita no ombro, larga no punho, e a boca pende para baixo com o peso do pano
  const u0 = jarSide(sh, e, W * 0.6), u1 = jarSide(sh, e, W * 0.7), c1 = jarSide(e, cuff, W * 0.98);
  const sag = 6 * s, down = (p, k) => [p[0], p[1] + sag * k];
  const top = jarAdd(cuff, c1), bot = jarAdd(cuff, c1, -1), lowSide = top[1] > bot[1] ? 'top' : 'bot';
  const cuffTop = lowSide === 'top' ? down(top, 1) : top, cuffBot = lowSide === 'bot' ? down(bot, 1) : bot;
  const sleeve = catmullPts([jarAdd(sh, u0), jarAdd(e, u1), cuffTop, cuffBot, jarAdd(e, u1, -1), jarAdd(sh, u0, -1)], 2);
  jarFill(ctx, sleeve, back ? Rb.shade : Rb.base, Rb.edge, 2.2);
  // o lado de baixo da manga na sombra (o pano pende), e o V da prega no cotovelo
  ctx.save(); poly(ctx, sleeve); ctx.closePath(); ctx.clip();
  const lowN = u1[1] > 0 ? 1 : -1;
  jarFill(ctx, [jarAdd(sh, u0, lowN), jarAdd(jarMix(sh, e, 0.5), u1, lowN * 0.2), jarAdd(e, u1, lowN * 0.1), jarAdd(cuff, c1, lowN * 0.1), down(jarAdd(cuff, c1, lowN * 1.4), 1.4), jarAdd(e, u1, lowN * 1.4)], back ? 'rgba(0,0,0,0.18)' : Rb.shade, null);
  ctx.restore();
  ctx.strokeStyle = Rb.edge; ctx.lineWidth = 1.3; ctx.lineCap = 'round';
  poly(ctx, [jarAdd(jarMix(sh, e, 0.82), u1, -0.6), jarAdd(e, u1, 0.05), jarAdd(jarMix(e, cuff, 0.4), c1, -0.5)]); ctx.stroke();
  // a boca da manga: o forro aparece
  ctx.save();
  ctx.fillStyle = Rb.lining; ctx.strokeStyle = Rb.edge; ctx.lineWidth = 1.4;
  const mid = jarMix(cuffTop, cuffBot, 0.5), ca = Math.atan2(cuffBot[1] - cuffTop[1], cuffBot[0] - cuffTop[0]), cl = Math.hypot(cuffBot[0] - cuffTop[0], cuffBot[1] - cuffTop[1]);
  ctx.beginPath(); ctx.ellipse(mid[0], mid[1], cl * 0.5, 3.2 * s, ca, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.restore();
  // pregas da manga
  ctx.strokeStyle = back ? 'rgba(0,0,0,0.3)' : Rb.shade; ctx.lineWidth = 1.4; ctx.lineCap = 'round';
  poly(ctx, catmullPts([jarAdd(jarMix(sh, e, 0.5), u0, 0.3), jarAdd(e, u1, -0.2), jarAdd(jarMix(e, cuff, 0.6), c1, 0.3)], 2)); ctx.stroke();
  if (!back) {
    ctx.strokeStyle = Rb.hi; ctx.lineWidth = 1.5;
    poly(ctx, [jarAdd(jarMix(sh, e, 0.2), u0, 0.6), jarAdd(jarMix(sh, e, 0.8), u1, 0.6)]); ctx.stroke();
  }
  if (patch) jarPatch(ctx, jarMix(e, cuff, 0.2), 4.4 * s, 3.8 * s, Math.atan2(e[1] - sh[1], e[0] - sh[0]), Rb.patchB, look);
}

// ---------- mãos ----------
function jarFinger(ctx, pts, w, col, ink) {
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = ink; ctx.lineWidth = w + 2; poly(ctx, pts); ctx.stroke();
  ctx.strokeStyle = col; ctx.lineWidth = w; poly(ctx, pts); ctx.stroke();
}
// forma: 0 solta (dedos caídos), 1 taça (polegar e indicador em concha, mindinho de fora), 2 punho, 3 e 4 seguram (gargalo, cordão), 5 palma
function jarHand(ctx, e, h, shape, s, f, look, back) {
  const K = look.skin, col = back ? K.shade : K.base, ink = K.line;
  const a = Math.atan2(h[1] - e[1], h[0] - e[0]);
  ctx.save();
  ctx.translate(h[0], h[1]); ctx.rotate(a);
  ctx.scale(s, s * (Math.cos(a) * f >= 0 ? 1 : -1));
  if (shape === 5) {
    ctx.fillStyle = col; ctx.strokeStyle = ink; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.roundRect(-3, -5.5, 12, 11, 3.5); ctx.fill(); ctx.stroke();
    for (let i = 0; i < 4; i++) jarFinger(ctx, [[8, -4 + i * 2.7], [21 - Math.abs(i - 1.5) * 1.6, -4.4 + i * 2.8]], 2.4, col, ink);
    jarFinger(ctx, [[2, -5.5], [7, -11]], 2.8, col, ink);
  } else if (shape === 0) {
    ctx.fillStyle = col; ctx.strokeStyle = ink; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.roundRect(-3, -5, 11, 10, 3.5); ctx.fill(); ctx.stroke();
    for (let i = 0; i < 4; i++) jarFinger(ctx, [[7, -3 + i * 2.4], [12, -2 + i * 2.6], [14, 3 + i * 2.2]], 2.3, col, ink);
    jarFinger(ctx, [[2, -5], [7, -9]], 2.6, col, ink);
  } else {
    // punho: os nós dos dedos ossudos
    ctx.fillStyle = col; ctx.strokeStyle = ink; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.roundRect(-3, -6, 14, 12, 4.5); ctx.fill(); ctx.stroke();
    ctx.lineWidth = 0.9;
    for (let i = 0; i < 3; i++) { poly(ctx, [[8, -3.4 + i * 3.4], [11, -3.4 + i * 3.4]]); ctx.stroke(); }
    if (shape === 1) {
      // a taça: o polegar e o indicador fecham um anel por cima, o mindinho fica de fora
      ctx.strokeStyle = ink; ctx.lineWidth = 4.2; ctx.beginPath(); ctx.arc(11.5, -6, 3.2, 0, TAU); ctx.stroke();
      ctx.strokeStyle = col; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.arc(11.5, -6, 3.2, 0, TAU); ctx.stroke();
    } else {
      jarFinger(ctx, [[3, -6], [9, -8], [11, -5]], 2.8, col, ink);
    }
  }
  ctx.restore();
}

// ---------- a cabeça ----------
function jarEye(ctx, P, hr, band, look, t, hurt, blink) {
  const K = look.skin, ex = 0.6 * hr, ey = -0.2 * hr;
  ctx.lineCap = 'round';
  if (hurt || band === 0) {
    // aberto: pequeno, um pouco espantado
    ctx.fillStyle = '#f5ecd9'; ctx.beginPath(); ctx.ellipse(ex, ey, 4.4, (hurt ? 3.4 : 2.6) * blink, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#1c120a'; circle(ctx, ex + 1.2, ey, (hurt ? 1.3 : 1.7) * blink); ctx.fill();
    ctx.strokeStyle = K.line; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(ex, ey, 4.6, 2.8 * blink, 0, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
    return;
  }
  if (band === 1) {
    // fechado de riso, com os pés de galinha
    ctx.strokeStyle = K.line; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(ex, ey + 2, 4.4, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
    ctx.lineWidth = 1;
    for (let i = 0; i < 3; i++) { poly(ctx, [[ex - 5.4, ey + (i - 1) * 2.2], [ex - 8.4, ey + (i - 1) * 3.2]]); ctx.stroke(); }
    return;
  }
  if (band === 2) {
    // pálpebra pesada: metade do olho, vermelho no branco
    ctx.fillStyle = '#f3d8c8'; ctx.beginPath(); ctx.ellipse(ex, ey + 0.6, 4.4, 2.4, 0, 0, Math.PI); ctx.fill();
    ctx.fillStyle = '#1c120a'; circle(ctx, ex + 1, ey + 1.4, 1.4); ctx.fill();
    ctx.strokeStyle = K.line; ctx.lineWidth = 2.2; poly(ctx, [[ex - 4.8, ey + 0.4], [ex + 4.8, ey]]); ctx.stroke();
    ctx.strokeStyle = 'rgba(200,60,50,0.6)'; ctx.lineWidth = 0.8; poly(ctx, [[ex - 3, ey + 1.6], [ex - 1, ey + 1.2]]); ctx.stroke();
    ctx.strokeStyle = K.shade; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(ex, ey + 1, 5.2, 0.2, Math.PI - 0.2); ctx.stroke();
    return;
  }
  // passou do ponto: o olho roda
  ctx.strokeStyle = K.line; ctx.lineWidth = 1.5; ctx.beginPath();
  for (let i = 0; i <= 22; i++) { const a = t * 6 + i * 0.5, r = i * 0.24; const x = ex + Math.cos(a) * r, y = ey + Math.sin(a) * r * 0.8; if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); }
  ctx.stroke();
}
function jarHead(ctx, S, look, view, env) {
  const R = S.R, hr = R.hr, H = jarHeadFrame(S), K = look.skin, ex = view.extra, t = env.time;
  const F = ex && ex.F, drunk = ex ? ex.drunk : 42, band = ex ? ex.band : 1;
  const hurt = F && (F.st === 'hitstun' || F.st === 'juggle' || F.st === 'cineVictim' || F.st === 'gbreak');
  const mv = F && F.st === 'attack' ? F.mv : null;
  const puff = mv && (mv === 'SN' || mv === 'JS' || mv === 'X') && F.mf >= 7 && F.mf < (mv === 'X' ? 40 : mv === 'JS' ? 9 : 14);
  const drinking = Math.round(S.P[PX.aux]) === 3 && ex && ex.g.mode === 'hand' && Math.hypot(ex.g.x - S.head[0], ex.g.y - S.head[1]) < hr * 2.1;
  const k = Math.max(0.5, H.fa);
  ctx.save();
  ctx.transform(H.nx * k, H.ny * k, -H.ux, -H.uy, S.head[0], S.head[1]);
  const P = (x, y) => [x * hr, y * hr];
  // pescoço magro com o tendão
  jarFill(ctx, [P(-0.42, 0.5), P(0.22, 0.7), P(0.16, 1.3), P(-0.4, 1.28)], K.base, K.line, 1.6);
  ctx.strokeStyle = K.shade; ctx.lineWidth = 1.2; poly(ctx, [P(0.02, 0.76), P(-0.12, 1.24)]); ctx.stroke();
  // crânio careca grande, testa alta, o queixo para dentro (boca sem dentes)
  const skull = catmullPts([P(-0.98, 0.06), P(-0.86, -0.6), P(-0.36, -1.06), P(0.3, -1.1), P(0.74, -0.8), P(0.96, -0.36), P(0.98, -0.1), P(1.0, 0.24), P(0.92, 0.48), P(0.98, 0.7), P(0.78, 0.92), P(0.36, 0.98), P(-0.1, 0.78), P(-0.6, 0.5)], 2);
  jarFill(ctx, skull, K.base, K.line, 2);
  jarFill(ctx, catmullPts([P(-0.96, 0.08), P(-0.6, 0.5), P(-0.1, 0.76), P(0.2, 0.9), P(0.12, 0.5), P(-0.22, 0.16), P(-0.5, -0.3), P(-0.86, -0.5)], 1), K.shade, null);
  // brilho da careca
  ctx.fillStyle = K.hi; ctx.beginPath(); ctx.ellipse(-0.06 * hr, -0.84 * hr, 0.36 * hr, 0.14 * hr, -0.2, 0, TAU); ctx.fill();
  ctx.fillStyle = 'rgba(255,250,235,0.7)'; ctx.beginPath(); ctx.ellipse(-0.14 * hr, -0.88 * hr, 0.12 * hr, 0.05 * hr, -0.2, 0, TAU); ctx.fill();
  // rugas da testa
  ctx.strokeStyle = K.shade; ctx.lineWidth = 1.3; ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(0.28 * hr, (-0.2 - i * 0.16) * hr, (0.5 + i * 0.05) * hr, -1.25, -0.55); ctx.stroke(); }
  // coroa de cabelo branco atrás, do lado da orelha até a nuca
  const fringe = [];
  for (let i = 0; i <= 8; i++) { const u = i / 8, a = lerp(-2.1, -3.9, u), r = (i % 2 ? 1.0 : 1.12) * hr; fringe.push([Math.cos(a) * r * 0.98, Math.sin(a) * r * -0.92 + 0.08 * hr]); }
  const inner = [P(-0.4, -0.5), P(-0.62, -0.32), P(-0.74, 0.04), P(-0.62, 0.46)];
  jarFill(ctx, fringe.concat(inner), look.hair.base, look.hair.line, 1.4);
  ctx.strokeStyle = look.hair.shade; ctx.lineWidth = 1;
  for (let i = 1; i < 7; i++) { const q = fringe[i]; poly(ctx, [q, [q[0] * 0.78, q[1] * 0.78]]); ctx.stroke(); }
  // orelha grande de lóbulo comprido
  jarFill(ctx, catmullPts([P(-0.1, -0.22), P(-0.36, -0.28), P(-0.46, 0.06), P(-0.38, 0.44), P(-0.18, 0.56), P(-0.06, 0.4), P(-0.02, 0.1)], 2), K.base, K.line, 1.5);
  ctx.strokeStyle = K.shade; ctx.lineWidth = 1.1; poly(ctx, catmullPts([P(-0.14, -0.1), P(-0.3, 0.02), P(-0.24, 0.3)], 2)); ctx.stroke();
  // bochecha corada: cresce e esquenta com a bebida (e enche quando ele vai cuspir)
  const flush = clamp(0.18 + drunk / 100 * 0.62, 0, 0.82);
  ctx.fillStyle = hexA(K.cheek, flush);
  ctx.beginPath(); ctx.ellipse(0.5 * hr, 0.24 * hr, (puff ? 0.42 : 0.26) * hr, (puff ? 0.32 : 0.18) * hr, 0, 0, TAU); ctx.fill();
  if (puff) {
    // a bochecha estufa para fora do rosto, cheia de aguardente
    ctx.fillStyle = K.base; ctx.strokeStyle = K.line; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.ellipse(0.72 * hr, 0.3 * hr, 0.34 * hr, 0.28 * hr, 0, -1.3, 1.6); ctx.fill(); ctx.stroke();
    ctx.fillStyle = hexA(K.cheek, flush + 0.1); ctx.beginPath(); ctx.ellipse(0.74 * hr, 0.3 * hr, 0.2 * hr, 0.16 * hr, 0, 0, TAU); ctx.fill();
  }
  // olho e sobrancelha grossa
  const blink = Math.sin(t * 0.8 + 2.3) > 0.985 ? 0.15 : 1;
  jarEye(ctx, P, hr, band, look, t, hurt, blink);
  jarFill(ctx, catmullPts([P(0.32, -0.36), P(0.5, -0.56), P(0.86, -0.54), P(1.02, -0.4), P(0.86, -0.36), P(0.56, -0.34)], 2), look.hair.base, look.hair.line, 1.3);
  ctx.strokeStyle = look.hair.shade; ctx.lineWidth = 0.9;
  for (let i = 0; i < 4; i++) { poly(ctx, [P(0.42 + i * 0.13, -0.38), P(0.5 + i * 0.13, -0.52)]); ctx.stroke(); }
  // nariz de batata: fica vermelho com a bebida
  const nose = mixHex(K.base, K.nose, clamp(drunk / 85, 0.1, 1));
  ctx.fillStyle = nose; ctx.strokeStyle = K.line; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.ellipse(1.06 * hr, 0.06 * hr, 0.22 * hr, 0.19 * hr, 0.3, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(255,240,220,0.65)'; ctx.beginPath(); ctx.ellipse(1.0 * hr, 0.0, 0.07 * hr, 0.05 * hr, 0.3, 0, TAU); ctx.fill();
  ctx.fillStyle = K.line; circle(ctx, 0.98 * hr, 0.2 * hr, 1.1); ctx.fill();
  // boca: sorriso de gengiva, aberta quando bebe ou apanha
  ctx.strokeStyle = K.line; ctx.lineWidth = 1.6;
  if (drinking || hurt) { ctx.fillStyle = K.lip; ctx.beginPath(); ctx.ellipse(0.86 * hr, 0.56 * hr, 0.14 * hr, (drinking ? 0.12 : 0.1) * hr, 0, 0, TAU); ctx.fill(); ctx.stroke(); }
  else if (puff) { poly(ctx, [P(0.8, 0.56), P(0.98, 0.54)]); ctx.stroke(); }
  else {
    ctx.beginPath(); ctx.arc(0.78 * hr, 0.38 * hr, 0.22 * hr, 0.5, 1.6); ctx.stroke();
    ctx.fillStyle = '#f2ead6'; ctx.fillRect(0.74 * hr, 0.55 * hr, 2, 2.2);   // o único dente
  }
  // o vinco do riso
  ctx.strokeStyle = K.shade; ctx.lineWidth = 1.2; poly(ctx, catmullPts([P(0.86, 0.22), P(0.72, 0.42), P(0.74, 0.62)], 2)); ctx.stroke();
  // o tufo da barba (ralo, comprido) e o bigode que cai pelos cantos da boca
  const Hc = look.hair;
  jarFill(ctx, catmullPts([P(0.36, 0.82), P(0.62, 0.92), P(0.96, 0.8), P(0.86, 1.1), P(0.74, 1.42), P(0.62, 1.46), P(0.52, 1.2), P(0.42, 1.0)], 2), Hc.base, Hc.line, 1.5);
  ctx.strokeStyle = Hc.shade; ctx.lineWidth = 1;
  for (let i = 0; i < 4; i++) { poly(ctx, catmullPts([P(0.48 + i * 0.12, 0.9), P(0.52 + i * 0.1, 1.12), P(0.6 + i * 0.04, 1.34)], 2)); ctx.stroke(); }
  if (!puff) {
    jarFill(ctx, catmullPts([P(1.0, 0.3), P(0.88, 0.36), P(0.72, 0.5), P(0.66, 0.7), P(0.72, 0.88), P(0.78, 0.7), P(0.86, 0.5), P(1.02, 0.42)], 2), Hc.base, Hc.line, 1.3);
  }
  // coque pequeno no alto, com grampo de madeira
  ctx.fillStyle = look.hair.base; ctx.strokeStyle = look.hair.line; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.ellipse(-0.2 * hr, -1.12 * hr, 0.3 * hr, 0.24 * hr, -0.2, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = look.hair.shade; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.arc(-0.2 * hr, -1.12 * hr, 0.16 * hr, 0.4, 3.4); ctx.stroke();
  ctx.strokeStyle = JAR_INK; ctx.lineWidth = 3.4; poly(ctx, [P(-0.62, -1.02), P(0.24, -1.28)]); ctx.stroke();
  ctx.strokeStyle = look.gourd.cork; ctx.lineWidth = 2; poly(ctx, [P(-0.62, -1.02), P(0.24, -1.28)]); ctx.stroke();
  ctx.restore();
}
// fios de barba, bigode e a ponta da sobrancelha (no mundo, por cima do rosto)
function jarFacialHair(ctx, ex, look, s) {
  if (!ex) return;
  ex.beard.forEach((r, i) => jarDrawStrand(ctx, r, (i ? 2.6 : 4) * s, look, 0.5));
  ex.stache.forEach((r, i) => jarDrawStrand(ctx, r, (i ? 1.8 : 2.4) * s, look, 0.4));
  jarDrawStrand(ctx, ex.brow, 2.8 * s, look, 0.8);
}
function jarRibbons(ctx, ex, look, s) {
  if (!ex) return;
  for (const r of ex.knot) {
    if (!r.ready) continue;
    const P = catmullPts(r.pts.map(p => [p[0], p[1]]), 2);
    ctx.fillStyle = look.sash.edge; taper(ctx, P, 4.6 * s, 3.6 * s); ctx.fill();
    ctx.fillStyle = look.gourd.tassel; taper(ctx, P, 2.8 * s, 2 * s); ctx.fill();
  }
}

// ---------- a cabaça no lugar dela ----------
function jarGourdPiece(ctx, ex, S, look, front) {
  if (!ex) return;
  const g = ex.g, s = S.R.s, glow = clamp(S.P[PX.glow], 0, 1);
  const inFront = g.mode === 'swing' || g.mode === 'flight' || g.mode === 'hand';
  if (inFront !== front) return;
  if (g.mode !== 'flight') {
    jarDrawCord(ctx, ex.hang.pts, look, 2.2 * s);
  }
  if (g.cordOn) jarDrawCord(ctx, ex.cord.pts, look, 2.8 * s);
  // na viagem a cabaça é desenhada pelo projétil (fx/zui.js), aqui só o cordão
  if (g.mode === 'flight') return;
  jarDrawTassel(ctx, ex.tassel, look, s);
  // no banquete a cabaça cresce enquanto gira acima da cabeça
  const M = typeof G !== 'undefined' && G && G.M, c = M && M.cine, big = c && c.id === 'jarBanquet' && ex.F && ex.F.st === 'cine' ? clamp((c.f - 248) / 12, 0, 1) * clamp((304 - c.f) / 10, 0, 1) : 0;
  jarDrawGourd(ctx, g.x, g.y, g.a, s, look, 1 + big * 1.6, glow);
}

Object.assign(CHAR_DEFS.zui.look, {
  attach: jarAttach,
  // a faixa da embriaguez no rótulo, com o número
  hudLabel(M, F) {
    if (F.jarDrunk === undefined) return null;
    const b = jarBand(F), n = Math.round(F.jarDrunk);
    const col = ['#cfe3c4', '#ffd27a', '#ff8a5c', '#e58cff'][b];
    if (b === 3 && Math.sin(M.frame * 0.3) < 0) return { text: 'PASSOU DO PONTO!', color: '#ffffff' };
    return { text: `${JAR_BAND_NAMES[b]} ${n}`, color: col };
  },
  // a barra da embriaguez abaixo do medidor: quatro faixas, o nível com bolhas e a cabacinha na ponta
  hudDraw(ctx, M, F, B) {
    if (F.jarDrunk === undefined) return;
    const K = B.K, w = B.w, h = 10 * K, y = B.y + B.h + 7 * K, x = B.x, left = B.side === 0, d = clamp(F.jarDrunk / JAR_MAX, 0, 1), band = jarBand(F);
    ctx.fillStyle = 'rgba(0,0,0,0.82)'; ctx.fillRect(x - 3 * K, y - 3 * K, w + 6 * K, h + 6 * K);
    const zones = [[0, JAR_TIPSY, 'rgba(120,150,110,0.32)'], [JAR_TIPSY, JAR_DRUNK, 'rgba(210,150,50,0.3)'], [JAR_DRUNK, JAR_GONE, 'rgba(210,80,50,0.32)'], [JAR_GONE, JAR_MAX, 'rgba(170,60,190,0.36)']];
    const X = v => (left ? x + w * v / JAR_MAX : x + w - w * v / JAR_MAX);
    for (const [a, b, c] of zones) { ctx.fillStyle = c; const x0 = X(a), x1 = X(b); ctx.fillRect(Math.min(x0, x1), y, Math.abs(x1 - x0), h); }
    // o líquido: cor da faixa, a boca ondulando
    const fill = ['#9fbf8a', '#e8a33c', '#e0603c', '#c45ad8'][band], t = M.frame * 0.1, x0 = left ? x : x + w, tip = left ? x + w * d : x + w - w * d;
    ctx.fillStyle = fill;
    ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(tip + Math.sin(t) * 1.6 * K, y);
    for (let i = 1; i <= 4; i++) ctx.lineTo(tip + Math.sin(t + i * 1.4) * 2 * K, y + h * i / 4);
    ctx.lineTo(x0, y + h); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,240,200,0.55)'; ctx.fillRect(Math.min(x0, tip), y, Math.abs(tip - x0), h * 0.24);
    // bolhas subindo no líquido
    ctx.fillStyle = 'rgba(255,248,220,0.8)';
    for (let i = 0; i < 5; i++) { const u = ((M.frame * 0.013 + i * 0.37) % 1) * d, bx = left ? x + w * u : x + w - w * u, by = y + h * (0.8 - ((M.frame * 0.05 + i * 0.6) % 1) * 0.6); circle(ctx, bx, by, 1.2 * K); ctx.fill(); }
    // marcas das faixas
    ctx.fillStyle = '#000';
    for (const v of [JAR_TIPSY, JAR_DRUNK, JAR_GONE]) ctx.fillRect(X(v) - 1 * K, y, 2 * K, h);
    // a cabacinha no começo da barra
    const gx = left ? x - 10 * K : x + w + 10 * K, gy = y + h * 0.5;
    ctx.save(); ctx.translate(gx, gy); ctx.scale(K * 0.62, K * 0.62);
    ctx.fillStyle = '#3a1c06'; circle(ctx, 0, 4, 8.4); ctx.fill(); circle(ctx, 0, -7, 5.8); ctx.fill();
    ctx.fillStyle = '#c9772a'; circle(ctx, 0, 4, 6.6); ctx.fill(); circle(ctx, 0, -7, 4.2); ctx.fill();
    ctx.fillStyle = '#b8282a'; ctx.fillRect(-4, -2.6, 8, 2.4);
    ctx.fillStyle = '#f2b45c'; circle(ctx, -2.4, 2, 2); ctx.fill();
    ctx.restore();
    // passou do ponto: o quadro pisca
    if (band === 3 && Math.sin(M.frame * 0.3) > 0) { ctx.strokeStyle = '#e58cff'; ctx.lineWidth = 2 * K; ctx.strokeRect(x - 1 * K, y - 1 * K, w + 2 * K, h + 2 * K); }
  },
  // atrás do corpo: as fitas do coque, a ponta de trás da faixa
  drawBack(ctx, S, view) {
    const ex = view.extra;
    if (!ex) return;
    ctx.save();
    ctx.globalAlpha = S.P[PX.vis];
    jarRibbons(ctx, ex, this, S.R.s);
    ctx.restore();
  },
  // sobre o corpo: braço de trás, pernas, túnica, a aba da frente, a cabaça pendurada, a cabeça e os fios
  drawBody(ctx, S, view, env) {
    const R = S.R, s = R.s, f = Math.sign(S.face) || 1, Fr = jarFrame(S), vis = S.P[PX.vis], ex = view.extra;
    ctx.save();
    ctx.globalAlpha = vis;
    jarArm(ctx, S.sh, S.eB, S.hB, s, R, this, true, false);
    jarHand(ctx, S.eB, S.hB, Math.round(S.P[PX.nk]), s, f, this, true);
    jarLeg(ctx, S.hip, S.kB, S.fB, s, f, this, R, true);
    jarLeg(ctx, S.hip, S.kF, S.fF, s, f, this, R, false);
    jarTunic(ctx, S, this, Fr, ex);
    ctx.restore();
    for (const cl of view.cloths) if (cl.cfg.layer === 'front') drawCloth(ctx, cl, view.shakeX || 0, vis);
    ctx.save();
    ctx.globalAlpha = vis;
    jarSashTails(ctx, ex, this, s);
    jarGourdPiece(ctx, ex, S, this, false);
    jarHead(ctx, S, this, view, env);
    jarFacialHair(ctx, ex, this, s);
    ctx.restore();
  },
  // na frente: o braço e a mão da frente, e a cabaça quando está na mão ou no cordão
  drawFront(ctx, S, view) {
    const R = S.R, s = R.s, f = Math.sign(S.face) || 1, vis = S.P[PX.vis], ex = view.extra, shape = Math.round(S.P[PX.aux]);
    ctx.save();
    ctx.globalAlpha = vis;
    jarArm(ctx, S.sh, S.eF, S.hF, s, R, this, false, true);
    jarGourdPiece(ctx, ex, S, this, true);
    jarHand(ctx, S.eF, S.hF, shape, s, f, this, false);
    ctx.restore();
  },
});
