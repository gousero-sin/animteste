// Desenho do Mestre do Compasso: o ARCO de seis tamborzinhos nas costas (tubo laqueado de vermelhão, encaixes de
// latão, tambores com pele creme, tachas e o tomoe pintado, cordas de amarração), preso ao corpo por mola: balança
// com os golpes, salta a cada batida e cada tambor aceso é um nível do Compasso; em Transe os seis acendem e um
// anel de som fecha o círculo. As duas BAQUETAS (madeira afilada, ponta clara, punho enfaixado), os braços nus
// e enormes com faixas de punho, o peito com os anéis pintados que batem junto, o HAPPI índigo sem mangas aberto,
// o OBI vermelhão, a calça larga amarrada na panturrilha, os TABI de dedo separado, o HACHIMAKI com o sol
// lima e o coque preto. Nos pés, o anel que fecha até a batida: a leitura do jogo no próprio corpo.
'use strict';

const DC_ARC_R = 66, DC_ARC_A0 = -210, DC_ARC_A1 = 30, DC_DRUM_R = 16;  // o arco: raio, de onde a onde (graus), tambor
const DC_DRUMS = 6;
const DC_LIT = [0, 1, 2, 3, 6];   // tambores acesos por nível: em Transe, todos
const DC_RGB = '230,255,74';

// referencial do tronco: u (do quadril ao pescoço), n (para a frente do rosto), f = lado
function dcFrame(S) {
  const f = Math.sign(S.face) || 1, fa = Math.abs(S.face);
  let ux = S.neck[0] - S.hip[0], uy = S.neck[1] - S.hip[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  return { f, fa, ux, uy, nx: -uy * f, ny: ux * f, d };
}
const dcAt = (S, F, t, side) => [S.hip[0] + F.ux * F.d * t + F.nx * side, S.hip[1] + F.uy * F.d * t + F.ny * side];
const dcSide = (a, b, w) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; return [-dy / L * w, dx / L * w]; };
function dcClipFloor(ctx) { ctx.beginPath(); ctx.rect(-1e5, -1e5, 2e5, 1e5 + 1.5); ctx.clip(); }

// ---------- tambor ----------
// tambor visto de frente: anel de madeira, tachas de latão, pele, tomoe de duas vírgulas e o brilho quando aceso
function dcDrumFace(ctx, x, y, r, look, lit, hitK, rot, far = 0) {
  ctx.save();
  ctx.translate(x, y);
  const s = 1 + hitK * 0.2;
  ctx.scale(s, s);
  // sombra no arco
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  circle(ctx, 1.6, 2.2, r * 1.04); ctx.fill();
  // corpo de madeira
  const G = ctx.createRadialGradient(-r * 0.3, -r * 0.4, r * 0.1, 0, 0, r * 1.05);
  G.addColorStop(0, look.woodHi); G.addColorStop(0.7, look.wood); G.addColorStop(1, look.woodLo);
  ctx.fillStyle = G; circle(ctx, 0, 0, r); ctx.fill();
  ctx.strokeStyle = look.ink; ctx.lineWidth = 1.5; ctx.stroke();
  // pele
  const H = ctx.createRadialGradient(-r * 0.25, -r * 0.3, r * 0.05, 0, 0, r * 0.82);
  if (lit > 0.01) {
    H.addColorStop(0, '#fbffd8'); H.addColorStop(0.6, lit > 0.5 ? '#ecfb86' : look.hideHi); H.addColorStop(1, look.hide);
  } else {
    H.addColorStop(0, far ? look.hideLo : look.hide); H.addColorStop(1, look.hideLo);
  }
  ctx.fillStyle = H; circle(ctx, 0, 0, r * 0.78); ctx.fill();
  ctx.strokeStyle = 'rgba(40,24,10,0.65)'; ctx.lineWidth = 1; ctx.stroke();
  // tachas em volta
  ctx.fillStyle = look.brassHi;
  const n = 11;
  for (let i = 0; i < n; i++) {
    const a = rot + i / n * TAU;
    circle(ctx, Math.cos(a) * r * 0.89, Math.sin(a) * r * 0.89, Math.max(0.8, r * 0.055)); ctx.fill();
  }
  // o tomoe: duas vírgulas que giram
  ctx.save();
  ctx.rotate(rot * 2);
  ctx.fillStyle = lit > 0.5 ? '#3b2a06' : look.vermilion;
  for (let i = 0; i < 2; i++) {
    ctx.rotate(Math.PI);
    ctx.beginPath();
    ctx.arc(r * 0.26, 0, r * 0.26, 0, TAU);
    ctx.moveTo(r * 0.5, -r * 0.02);
    ctx.quadraticCurveTo(r * 0.5, r * 0.46, 0, r * 0.52);
    ctx.quadraticCurveTo(r * 0.28, r * 0.28, r * 0.05, 0);
    ctx.fill();
  }
  ctx.restore();
  if (lit > 0.01 || hitK > 0.01) {
    ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(0, 0, r * 0.2, 0, 0, r * 1.9);
    g.addColorStop(0, `rgba(${DC_RGB},${0.3 * lit + 0.55 * hitK})`); g.addColorStop(1, 'rgba(230,255,74,0)');
    ctx.fillStyle = g; circle(ctx, 0, 0, r * 1.9); ctx.fill();
  }
  ctx.restore();
}

// ---------- o arco de tambores ----------
function dcArcCenter(S, F, rig) {
  const s = S.R.s;
  const aux = rig ? rig.auxK : 0;
  // atrás da cabeça, um pouco para trás; com aux desce para a frente do peito (o golpe é no tambor)
  const a = dcAt(S, F, 0.98, -18 * s * Math.max(0.4, F.fa)), b = dcAt(S, F, 0.42, 42 * s * Math.max(0.4, F.fa));
  const ox = rig ? rig.bx : 0, oy = rig ? rig.by : 0;
  return [lerp(a[0], b[0], aux) + ox, lerp(a[1], b[1], aux) + oy];
}
function drawDrumArc(ctx, S, view, look, env) {
  const rig = view.extra, F = dcFrame(S), s = S.R.s;
  const c = dcArcCenter(S, F, rig);
  const lv = rig ? rig.lv : 0, trance = rig ? rig.tranceK : 0;
  const swing = rig ? rig.ang : 0, t = view.t / 60;
  const beat = rig ? rig.beatK : 0;
  const auxK = rig ? rig.auxK : 0;
  const scale = (1 + beat * 0.06 + trance * 0.08 + (rig ? rig.growK : 0) * 0.55) * lerp(1, 0.72, auxK);
  ctx.save();
  ctx.globalAlpha = S.P[PX.vis];
  ctx.translate(c[0], c[1]);
  // o arco achata com o giro do corpo e acompanha metade da inclinação do tronco
  ctx.scale(Math.max(0.3, F.fa) * F.f, 1);
  ctx.rotate((Math.atan2(F.uy, F.ux) + Math.PI / 2) * F.f * 0.5 + swing);
  ctx.scale(scale, scale);
  const R = DC_ARC_R * s, a0 = DC_ARC_A0 * DEG, a1 = DC_ARC_A1 * DEG;
  // anel de som completando o círculo, no Transe
  if (trance > 0.02) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = `rgba(${DC_RGB},${0.3 * trance + 0.5 * beat * trance})`; ctx.lineWidth = 7 * s;
    circle(ctx, 0, 0, R); ctx.stroke();
    ctx.strokeStyle = `rgba(255,255,230,${0.5 * trance})`; ctx.lineWidth = 1.6 * s;
    circle(ctx, 0, 0, R + Math.sin(t * 18) * 1.5); ctx.stroke();
    for (let k = 0; k < 3; k++) {
      const u = ((t * 1.6 + k / 3) % 1);
      ctx.strokeStyle = `rgba(${DC_RGB},${(1 - u) * 0.3 * trance})`; ctx.lineWidth = 2 * s;
      circle(ctx, 0, 0, R * (1 + u * 0.6)); ctx.stroke();
    }
    ctx.restore();
  }
  // o tubo laqueado
  ctx.lineCap = 'round';
  ctx.strokeStyle = look.ink; ctx.lineWidth = 11.5 * s;
  ctx.beginPath(); ctx.arc(0, 0, R, a0, a1); ctx.stroke();
  ctx.strokeStyle = look.vermLo; ctx.lineWidth = 8.8 * s;
  ctx.beginPath(); ctx.arc(0, 0, R, a0, a1); ctx.stroke();
  ctx.strokeStyle = look.vermilion; ctx.lineWidth = 6 * s;
  ctx.beginPath(); ctx.arc(0, 0, R - 1 * s, a0, a1); ctx.stroke();
  ctx.strokeStyle = look.vermHi; ctx.lineWidth = 1.5 * s;
  ctx.beginPath(); ctx.arc(0, 0, R - 2.6 * s, a0, a1); ctx.stroke();
  // pontas de latão
  for (const a of [a0, a1]) {
    const x = Math.cos(a) * R, y = Math.sin(a) * R;
    ctx.fillStyle = look.brass; ctx.strokeStyle = look.ink; ctx.lineWidth = 1.2;
    circle(ctx, x, y, 7.4 * s); ctx.fill(); ctx.stroke();
    ctx.fillStyle = look.brassHi; circle(ctx, x - 1.4 * s, y - 1.6 * s, 2.6 * s); ctx.fill();
    // borla vermelha
    ctx.strokeStyle = look.vermilion; ctx.lineWidth = 2.2 * s;
    const sway = Math.sin(t * 3 + a) * 3 * s;
    poly(ctx, [[x, y + 6 * s], [x + sway, y + 22 * s]]); ctx.stroke();
    ctx.strokeStyle = look.brassHi; ctx.lineWidth = 1.2 * s;
    poly(ctx, [[x + sway - 2.6 * s, y + 20 * s], [x + sway + 2.6 * s, y + 20 * s]]); ctx.stroke();
  }
  // a armação que liga o arco às costas (duas varetas e um eixo)
  ctx.strokeStyle = look.woodLo; ctx.lineWidth = 4.2 * s; ctx.lineCap = 'butt';
  poly(ctx, [[Math.cos(-30 * DEG) * R, Math.sin(-30 * DEG) * R], [0, 10 * s]]); ctx.stroke();
  poly(ctx, [[Math.cos(-150 * DEG) * R, Math.sin(-150 * DEG) * R], [0, 10 * s]]); ctx.stroke();
  ctx.strokeStyle = look.wood; ctx.lineWidth = 2 * s;
  poly(ctx, [[Math.cos(-30 * DEG) * R, Math.sin(-30 * DEG) * R], [0, 10 * s]]); ctx.stroke();
  poly(ctx, [[Math.cos(-150 * DEG) * R, Math.sin(-150 * DEG) * R], [0, 10 * s]]); ctx.stroke();
  ctx.fillStyle = look.brass; ctx.strokeStyle = look.ink; ctx.lineWidth = 1;
  circle(ctx, 0, 10 * s, 6 * s); ctx.fill(); ctx.stroke();
  // os seis tambores
  const lit = DC_LIT[Math.min(lv, 4)];
  for (let i = 0; i < DC_DRUMS; i++) {
    const a = lerp(a0, a1, (i + 0.5) / DC_DRUMS);
    const x = Math.cos(a) * R, y = Math.sin(a) * R;
    // amarração: cordas cruzadas entre o tubo e o tambor
    ctx.strokeStyle = 'rgba(240,227,192,0.75)'; ctx.lineWidth = 1 * s;
    for (const q of [-0.32, 0.32]) {
      const b = a + q;
      poly(ctx, [[Math.cos(b) * (R - 5 * s), Math.sin(b) * (R - 5 * s)], [x + Math.cos(a - q * 2.6) * 15 * s, y + Math.sin(a - q * 2.6) * 15 * s]]); ctx.stroke();
    }
    const on = i < lit ? 1 : 0, hit = rig ? rig.drumK[i] : 0;
    dcDrumFace(ctx, x, y, DC_DRUM_R * s, look, on * (0.75 + 0.25 * beat), hit + (on ? beat * 0.25 : 0), t * (0.6 + lv * 0.4));
  }
  ctx.restore();
  void env;
}

// ---------- as baquetas ----------
function dcStick(ctx, a, b, s, look, glow, far) {
  if (!a || !b) return;
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
  const tail = [a[0] - ux * 13 * s, a[1] - uy * 13 * s];
  const T = (u, w) => [tail[0] + ux * (L + 13 * s) * u + nx * w * s, tail[1] + uy * (L + 13 * s) * u + ny * w * s];
  ctx.save();
  dcClipFloor(ctx);
  if (glow > 0.05) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';
    ctx.strokeStyle = `rgba(${DC_RGB},${0.26 * glow})`; ctx.lineWidth = 15 * s * glow + 4;
    poly(ctx, [a, b]); ctx.stroke();
    ctx.restore();
  }
  // madeira afilada: grossa no punho, fina até a ponta
  const pts = [T(0, 3.8), T(0.5, 3.8), T(0.92, 2.7), T(1, 2), T(1, -2), T(0.92, -2.7), T(0.5, -3.8), T(0, -3.8)];
  const G = ctx.createLinearGradient(tail[0] + nx * 4 * s, tail[1] + ny * 4 * s, tail[0] - nx * 4 * s, tail[1] - ny * 4 * s);
  G.addColorStop(0, far ? look.woodLo : look.wood); G.addColorStop(0.4, far ? look.wood : look.woodHi); G.addColorStop(1, look.woodLo);
  ctx.fillStyle = G; poly(ctx, pts); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = look.ink; ctx.lineWidth = 1.2; ctx.lineJoin = 'round'; ctx.stroke();
  // ponta redonda clara (a que bate no couro)
  const tip = T(1, 0);
  ctx.fillStyle = far ? look.hideLo : look.hide; ctx.strokeStyle = look.ink; ctx.lineWidth = 1.1;
  circle(ctx, tip[0], tip[1], 3.8 * s); ctx.fill(); ctx.stroke();
  // duas faixas vermelhas perto da ponta e o punho enfaixado
  ctx.lineCap = 'butt'; ctx.strokeStyle = look.vermilion; ctx.lineWidth = 2.1 * s;
  for (const u of [0.72, 0.8]) { const p0 = T(u, 3.5), p1 = T(u, -3.5); poly(ctx, [p0, p1]); ctx.stroke(); }
  ctx.strokeStyle = look.hide; ctx.lineWidth = 1.6 * s;
  for (let i = 0; i < 4; i++) { const u = 0.03 + i * 0.05; const p0 = T(u, 3.9), p1 = T(u + 0.03, -3.9); poly(ctx, [p0, p1]); ctx.stroke(); }
  // reflexo
  ctx.strokeStyle = 'rgba(255,236,190,0.5)'; ctx.lineWidth = 0.9;
  poly(ctx, [T(0.26, -1.3), T(0.68, -0.9)]); ctx.stroke();
  ctx.restore();
}

// ---------- pernas ----------
// calça larga de índigo, amarrada na panturrilha, canela enfaixada e o tabi de dedo separado
function drawDrumLeg(ctx, S, F, k, fKey, far, look) {
  const R = S.R, s = R.s, knee = S[k], foot = S[fKey];
  const top = dcAt(S, F, 0.06, far ? -6 * s : 6 * s);
  const tie = [lerp(knee[0], foot[0], 0.56), lerp(knee[1], foot[1], 0.56)];
  const n1 = dcSide(top, knee, R.lw * 1.12), n2 = dcSide(top, knee, R.lw * 1.06), n3 = dcSide(knee, tie, R.lw * 0.94), n4 = dcSide(knee, tie, R.lw * 0.46);
  const fill = far ? look.indigoLo : look.indigo;
  // canela (por baixo do pano) e o enfaixado
  const n5 = dcSide(tie, foot, R.lw * 0.42);
  ctx.fillStyle = far ? look.tabiLo : look.tabi;
  poly(ctx, [[tie[0] + n5[0], tie[1] + n5[1]], [foot[0] + n5[0], foot[1] + n5[1]], [foot[0] - n5[0], foot[1] - n5[1]], [tie[0] - n5[0], tie[1] - n5[1]]]);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = look.ink; ctx.lineWidth = 1.2; ctx.stroke();
  ctx.strokeStyle = 'rgba(40,30,20,0.45)'; ctx.lineWidth = 1;
  for (let i = 1; i < 4; i++) {
    const u = i / 4, p = [lerp(tie[0], foot[0], u), lerp(tie[1], foot[1], u)], q = [lerp(tie[0], foot[0], u - 0.1), lerp(tie[1], foot[1], u - 0.1)];
    poly(ctx, [[p[0] + n5[0], p[1] + n5[1]], [q[0] - n5[0], q[1] - n5[1]]]); ctx.stroke();
  }
  // o pano: coxa cheia, bufa no joelho, fecha na amarra
  const pts = [[top[0] + n1[0], top[1] + n1[1]], [knee[0] + n2[0], knee[1] + n2[1]], [lerp(knee[0], tie[0], 0.6) + n3[0], lerp(knee[1], tie[1], 0.6) + n3[1]], [tie[0] + n4[0], tie[1] + n4[1]],
    [tie[0] - n4[0], tie[1] - n4[1]], [lerp(knee[0], tie[0], 0.6) - n3[0], lerp(knee[1], tie[1], 0.6) - n3[1]], [knee[0] - n2[0], knee[1] - n2[1]], [top[0] - n1[0], top[1] - n1[1]]];
  ctx.fillStyle = fill; ctx.strokeStyle = look.ink; ctx.lineWidth = 1.3; ctx.lineJoin = 'round';
  poly(ctx, pts); ctx.closePath(); ctx.fill(); ctx.stroke();
  // vincos
  ctx.strokeStyle = far ? 'rgba(90,110,200,0.14)' : 'rgba(120,140,240,0.3)'; ctx.lineWidth = 1.4;
  poly(ctx, [[lerp(top[0], knee[0], 0.15) + n1[0] * 0.4, lerp(top[1], knee[1], 0.15) + n1[1] * 0.4], [knee[0] + n2[0] * 0.45, knee[1] + n2[1] * 0.45], [lerp(knee[0], tie[0], 0.6) + n3[0] * 0.3, lerp(knee[1], tie[1], 0.6) + n3[1] * 0.3]]); ctx.stroke();
  ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = 1.2;
  poly(ctx, [[lerp(top[0], knee[0], 0.4) - n1[0] * 0.3, lerp(top[1], knee[1], 0.4) - n1[1] * 0.3], [knee[0] - n2[0] * 0.2, knee[1] - n2[1] * 0.2]]); ctx.stroke();
  poly(ctx, [[knee[0] + n2[0] * 0.2, knee[1] + n2[1] * 0.2], [lerp(knee[0], tie[0], 0.7), lerp(knee[1], tie[1], 0.7)]]); ctx.stroke();
  // a amarra: corda creme com o nó
  ctx.lineCap = 'butt'; ctx.strokeStyle = far ? look.hideLo : look.hide; ctx.lineWidth = 3.4 * s;
  poly(ctx, [[tie[0] + n4[0] * 1.2, tie[1] + n4[1] * 1.2], [tie[0] - n4[0] * 1.2, tie[1] - n4[1] * 1.2]]); ctx.stroke();
  ctx.strokeStyle = 'rgba(40,30,20,0.6)'; ctx.lineWidth = 0.9;
  poly(ctx, [[tie[0] + n4[0] * 1.2 + 1.5, tie[1] + n4[1] * 1.2 + 1.5], [tie[0] - n4[0] * 1.2 + 1.5, tie[1] - n4[1] * 1.2 + 1.5]]); ctx.stroke();
  // o tabi: a ponta para a frente do corpo
  const px = -(foot[1] - tie[1]), py = foot[0] - tie[0], pL = Math.hypot(px, py) || 1;
  const fwd = (px / pL) * F.f > 0 ? [px / pL, py / pL] : [-px / pL, -py / pL];
  const heel = [foot[0] - fwd[0] * 6 * s, foot[1] - fwd[1] * 6 * s], toe = [foot[0] + fwd[0] * 15 * s, foot[1] + fwd[1] * 15 * s];
  ctx.save();
  ctx.lineCap = 'round';
  ctx.strokeStyle = look.ink; ctx.lineWidth = R.lw * 0.86;
  poly(ctx, [heel, toe]); ctx.stroke();
  ctx.strokeStyle = far ? look.tabiLo : look.tabi; ctx.lineWidth = R.lw * 0.7;
  poly(ctx, [heel, toe]); ctx.stroke();
  // o dedo separado e a sola escura
  ctx.strokeStyle = look.ink; ctx.lineWidth = 1.5;
  poly(ctx, [[toe[0] - fwd[0] * 5 * s, toe[1] - fwd[1] * 5 * s - R.lw * 0.06], [toe[0] + fwd[0] * 4 * s, toe[1] + fwd[1] * 4 * s - R.lw * 0.1]]); ctx.stroke();
  ctx.strokeStyle = 'rgba(20,16,12,0.8)'; ctx.lineWidth = 2.2;
  poly(ctx, [[heel[0], heel[1] + R.lw * 0.3], [toe[0], toe[1] + R.lw * 0.3]]); ctx.stroke();
  ctx.restore();
}

// ---------- tronco ----------
// peito nu e largo, com os anéis pintados que batem junto, o happi índigo aberto e o obi vermelhão
function drawDrumTorso(ctx, S, F, look, rig, t) {
  const R = S.R, s = R.s, w = R.tw * 1.06, fa = Math.max(0.34, F.fa);
  const side = (u, k) => dcAt(S, F, u, k * w);
  // costas do happi (atrás de tudo)
  ctx.save();
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ctx.fillStyle = look.indigoLo;
  poly(ctx, [side(1.06, -1.1), side(0.5, -1.14), side(-0.1, -1.2), side(-0.1, 0.2), side(1.06, 0.1)]); ctx.closePath(); ctx.fill();
  // peito: mais largo em cima, afina na cintura
  const pts = [side(-0.02, -0.82), side(0.36, -0.9), side(0.86, -1.24), side(1.05, -1.02), side(1.05, 1.02), side(0.86, 1.24), side(0.36, 0.9), side(-0.02, 0.82)];
  const a = side(0.5, -1.2), b = side(0.5, 1.2);
  const g = ctx.createLinearGradient(a[0], a[1], b[0], b[1]);
  g.addColorStop(0, look.skinLo); g.addColorStop(0.5, look.skin); g.addColorStop(0.82, look.skinHi); g.addColorStop(1, look.skin);
  ctx.fillStyle = g;
  poly(ctx, pts); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = look.ink; ctx.lineWidth = 1.6; ctx.stroke();
  // peitorais e abdômen (traços de nanquim)
  ctx.strokeStyle = 'rgba(30,14,6,0.55)'; ctx.lineWidth = 1.5;
  const cn = side(0.68, 0.34 * fa);
  ctx.beginPath(); { const p0 = side(0.78, -0.3 * fa), p1 = side(0.64, 0.1 * fa); ctx.moveTo(p0[0], p0[1]); ctx.quadraticCurveTo(p1[0], p1[1], cn[0], cn[1]); } ctx.stroke();
  ctx.beginPath(); { const p0 = side(0.78, 0.98 * fa), p1 = side(0.62, 0.66 * fa); ctx.moveTo(p0[0], p0[1]); ctx.quadraticCurveTo(p1[0], p1[1], cn[0], cn[1]); } ctx.stroke();
  poly(ctx, [cn, side(0.2, 0.34 * fa)]); ctx.stroke();
  ctx.lineWidth = 1;
  for (const u of [0.46, 0.34]) { poly(ctx, [side(u, 0.06 * fa), side(u - 0.02, 0.62 * fa)]); ctx.stroke(); }
  // os anéis pintados no peito: batem com o Compasso
  const beat = rig ? rig.beatK : 0, lv = rig ? rig.lv : 0, ctr = side(0.68, 0.44 * fa);
  ctx.save();
  ctx.translate(ctr[0], ctr[1]);
  ctx.scale(fa, 1);
  for (let i = 0; i < 3; i++) {
    const rr = (6.5 + i * 5.2) * s * (1 + beat * 0.08);
    const on = i < Math.max(1, lv);
    ctx.strokeStyle = on ? `rgba(${DC_RGB},${0.75 + 0.25 * beat})` : 'rgba(240,227,192,0.5)';
    ctx.lineWidth = (2.2 - i * 0.3) * s;
    ctx.beginPath();
    ctx.arc(0, 0, rr, -2.5 - i * 0.2, 1.5 + i * 0.2);
    ctx.stroke();
  }
  ctx.fillStyle = lv > 0 ? look.lime : look.hide;
  circle(ctx, 0, 0, 2.6 * s * (1 + beat * 0.4)); ctx.fill();
  if (beat > 0.05 && lv > 0) {
    ctx.globalCompositeOperation = 'lighter';
    const gl = ctx.createRadialGradient(0, 0, 0, 0, 0, 26 * s);
    gl.addColorStop(0, `rgba(${DC_RGB},${0.45 * beat})`); gl.addColorStop(1, 'rgba(230,255,74,0)');
    ctx.fillStyle = gl; circle(ctx, 0, 0, 26 * s); ctx.fill();
  }
  ctx.restore();
  // a aba de trás do happi: sobre o ombro, descendo até a cintura
  ctx.fillStyle = look.indigo;
  poly(ctx, [side(1.08, -1.04), side(1.08, -0.2), side(0.5, -0.5), side(-0.06, -0.56), side(-0.06, -1.1), side(0.5, -1.16)]);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = look.ink; ctx.lineWidth = 1.3; ctx.stroke();
  // padrão de ondas na aba
  ctx.strokeStyle = 'rgba(120,140,240,0.3)'; ctx.lineWidth = 1.2;
  for (const u of [0.26, 0.5, 0.74]) {
    ctx.beginPath();
    const p0 = side(u, -1.04), p1 = side(u + 0.06, -0.86), p2 = side(u, -0.66);
    ctx.moveTo(p0[0], p0[1]); ctx.quadraticCurveTo(p1[0], p1[1], p2[0], p2[1]); ctx.stroke();
  }
  // gola creme do happi, descendo pelo peito
  ctx.strokeStyle = look.hide; ctx.lineWidth = 4.6 * s; ctx.lineCap = 'butt';
  poly(ctx, [side(1.08, -0.2), side(0.5, -0.5), side(0.02, -0.56)]); ctx.stroke();
  ctx.strokeStyle = 'rgba(60,40,20,0.7)'; ctx.lineWidth = 0.9;
  poly(ctx, [side(1.06, -0.09), side(0.5, -0.38), side(0.02, -0.44)]); ctx.stroke();
  // a aba da frente, estreita, atrás do peito
  ctx.fillStyle = look.indigoHi;
  poly(ctx, [side(1.06, 1.02), side(0.86, 1.26), side(0.42, 1.04), side(-0.05, 0.98), side(-0.05, 0.84), side(0.36, 0.88), side(0.8, 1.1)]); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = look.ink; ctx.lineWidth = 1.1; ctx.stroke();
  // obi: faixa larga vermelhão com as listras de latão e o nó
  const bl = side(0.08, -1.14), br = side(0.08, 1.14);
  ctx.lineCap = 'butt';
  ctx.strokeStyle = look.ink; ctx.lineWidth = 15 * s;
  poly(ctx, [bl, br]); ctx.stroke();
  ctx.strokeStyle = look.obi; ctx.lineWidth = 12.4 * s;
  poly(ctx, [bl, br]); ctx.stroke();
  ctx.strokeStyle = look.brassHi; ctx.lineWidth = 1.3;
  poly(ctx, [side(0.16, -1.14), side(0.16, 1.14)]); ctx.stroke();
  poly(ctx, [side(0, -1.14), side(0, 1.14)]); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,190,150,0.5)'; ctx.lineWidth = 2;
  poly(ctx, [side(0.09, -0.6), side(0.09, 0.4)]); ctx.stroke();
  const kn = side(0.08, 0.36 * fa);
  ctx.fillStyle = look.obiHi; ctx.strokeStyle = look.ink; ctx.lineWidth = 1.2;
  poly(ctx, [[kn[0] - 6 * s, kn[1] - 6 * s], [kn[0] + 6 * s, kn[1] - 6 * s], [kn[0] + 6 * s, kn[1] + 6 * s], [kn[0] - 6 * s, kn[1] + 6 * s]]); ctx.closePath(); ctx.fill(); ctx.stroke();
  // saco de latão com as baquetas de reserva, nas costas da cintura
  const qb = side(0.32, -1.14);
  ctx.strokeStyle = look.woodLo; ctx.lineWidth = 3.6 * s; ctx.lineCap = 'round';
  poly(ctx, [qb, [qb[0] + F.ux * 30 * s - F.f * 10 * s, qb[1] + F.uy * 30 * s]]); ctx.stroke();
  ctx.restore();
  void t;
}

// ---------- braços ----------
// braço nu enorme: ombro redondo, bíceps que estufa, antebraço, faixa de punho creme e a mão fechada na baqueta
function drawDrumArm(ctx, S, e, h, far, look) {
  const R = S.R, s = R.s, sh = S.sh, el = S[e], ha = S[h];
  const col = far ? look.skinLo : look.skin, hi = far ? look.skin : look.skinHi;
  const nU = dcSide(sh, el, 1), nF = dcSide(el, ha, 1);
  const mid = [lerp(sh[0], el[0], 0.5), lerp(sh[1], el[1], 0.5)];
  const fmid = [lerp(el[0], ha[0], 0.38), lerp(el[1], ha[1], 0.38)];
  const w0 = R.lw * 0.66, w1 = R.lw * 0.84, w2 = R.lw * 0.54, w3 = R.lw * 0.62, w4 = R.lw * 0.42;
  ctx.save();
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const pts = [
    [sh[0] + nU[0] * w0, sh[1] + nU[1] * w0], [mid[0] + nU[0] * w1, mid[1] + nU[1] * w1], [el[0] + nU[0] * w2, el[1] + nU[1] * w2], [fmid[0] + nF[0] * w3, fmid[1] + nF[1] * w3], [ha[0] + nF[0] * w4, ha[1] + nF[1] * w4],
    [ha[0] - nF[0] * w4, ha[1] - nF[1] * w4], [fmid[0] - nF[0] * w3, fmid[1] - nF[1] * w3], [el[0] - nU[0] * w2, el[1] - nU[1] * w2], [mid[0] - nU[0] * w1 * 0.8, mid[1] - nU[1] * w1 * 0.8], [sh[0] - nU[0] * w0, sh[1] - nU[1] * w0],
  ];
  ctx.fillStyle = col; ctx.strokeStyle = look.ink; ctx.lineWidth = 1.4;
  poly(ctx, pts); ctx.closePath(); ctx.fill(); ctx.stroke();
  // o ombro
  ctx.fillStyle = col;
  circle(ctx, sh[0], sh[1], R.lw * 0.76); ctx.fill(); ctx.stroke();
  // luz nos músculos
  ctx.strokeStyle = hi; ctx.lineWidth = 2.2 * s;
  poly(ctx, [[lerp(sh[0], mid[0], 0.3) + nU[0] * w1 * 0.4, lerp(sh[1], mid[1], 0.3) + nU[1] * w1 * 0.4], [mid[0] + nU[0] * w1 * 0.5, mid[1] + nU[1] * w1 * 0.5]]); ctx.stroke();
  poly(ctx, [[el[0] + nF[0] * w2 * 0.4, el[1] + nF[1] * w2 * 0.4], [fmid[0] + nF[0] * w3 * 0.5, fmid[1] + nF[1] * w3 * 0.5]]); ctx.stroke();
  // sulco do bíceps e o cotovelo
  ctx.strokeStyle = 'rgba(30,14,6,0.5)'; ctx.lineWidth = 1.1;
  poly(ctx, [[lerp(sh[0], el[0], 0.35), lerp(sh[1], el[1], 0.35)], [lerp(sh[0], el[0], 0.8) - nU[0] * 3 * s, lerp(sh[1], el[1], 0.8) - nU[1] * 3 * s]]); ctx.stroke();
  // faixa de punho
  const a0 = [lerp(el[0], ha[0], 0.68), lerp(el[1], ha[1], 0.68)];
  ctx.lineCap = 'butt';
  ctx.strokeStyle = look.ink; ctx.lineWidth = (R.lw * 0.5 + 2) ;
  poly(ctx, [a0, [lerp(el[0], ha[0], 0.92), lerp(el[1], ha[1], 0.92)]]); ctx.stroke();
  ctx.strokeStyle = far ? look.hideLo : look.hide; ctx.lineWidth = R.lw * 0.5;
  poly(ctx, [a0, [lerp(el[0], ha[0], 0.92), lerp(el[1], ha[1], 0.92)]]); ctx.stroke();
  ctx.strokeStyle = look.vermilion; ctx.lineWidth = 1.6;
  poly(ctx, [[a0[0] + nF[0] * R.lw * 0.42, a0[1] + nF[1] * R.lw * 0.42], [a0[0] - nF[0] * R.lw * 0.42, a0[1] - nF[1] * R.lw * 0.42]]); ctx.stroke();
  // a mão fechada
  ctx.fillStyle = col; ctx.strokeStyle = look.ink; ctx.lineWidth = 1.3;
  circle(ctx, ha[0], ha[1], R.lw * 0.5); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(30,14,6,0.6)'; ctx.lineWidth = 0.9;
  const fL = R.lw * 0.32, ux = (ha[0] - el[0]) / (Math.hypot(ha[0] - el[0], ha[1] - el[1]) || 1), uy = (ha[1] - el[1]) / (Math.hypot(ha[0] - el[0], ha[1] - el[1]) || 1);
  for (const q of [-0.45, 0, 0.45]) { const m = [ha[0] + ux * fL * 0.3 + nF[0] * q * R.lw * 0.5, ha[1] + uy * fL * 0.3 + nF[1] * q * R.lw * 0.5]; poly(ctx, [m, [m[0] + ux * fL, m[1] + uy * fL]]); ctx.stroke(); }
  ctx.restore();
}

// ---------- cabeça ----------
// rosto bronzeado de sobrancelha grossa e barba rente, coque preto, hachimaki com o sol lima
function drawDrumHead(ctx, S, look, t, rig, F) {
  const R = S.R, hr = R.hr, H = S.head, f = Math.sign(S.face) || 1, fa = Math.abs(S.face);
  let ux = H[0] - S.neck[0], uy = H[1] - S.neck[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  const nx = -uy * f, ny = ux * f;
  const P = (u, n) => [H[0] + ux * u * hr + nx * n * hr, H[1] + uy * u * hr + ny * n * hr];
  const trance = rig ? rig.tranceK : 0, glow = S.P[PX.glow];
  const shout = clamp(Math.max(glow * 0.9, trance * 0.6), 0, 1);
  ctx.save();
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  // pescoço largo
  ctx.strokeStyle = look.ink; ctx.lineWidth = R.lw * 1.1 + 2;
  poly(ctx, [S.neck, [lerp(S.neck[0], H[0], 0.55), lerp(S.neck[1], H[1], 0.55)]]); ctx.stroke();
  ctx.strokeStyle = look.skinLo; ctx.lineWidth = R.lw * 1.1;
  poly(ctx, [S.neck, [lerp(S.neck[0], H[0], 0.55), lerp(S.neck[1], H[1], 0.55)]]); ctx.stroke();
  // crânio
  const G = ctx.createRadialGradient(P(0.2, 0.3)[0], P(0.2, 0.3)[1], hr * 0.1, H[0], H[1], hr * 1.05);
  G.addColorStop(0, look.skinHi); G.addColorStop(0.7, look.skin); G.addColorStop(1, look.skinLo);
  ctx.fillStyle = G; circle(ctx, H[0], H[1], hr * 0.98); ctx.fill();
  ctx.strokeStyle = look.ink; ctx.lineWidth = 1.5; ctx.stroke();
  // cabelo: casquete raspado dos lados
  ctx.fillStyle = look.hair;
  ctx.beginPath();
  { const a = P(0.34, 0.78), b = P(1.22, 0.3), c = P(1.14, -0.66), e = P(0.3, -1.08), g = P(-0.2, -0.96), h = P(0.18, -0.34), i = P(0.5, 0.2); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(b[0], b[1], c[0], c[1]); ctx.quadraticCurveTo(e[0], e[1], g[0], g[1]); ctx.quadraticCurveTo(h[0], h[1], i[0], i[1]); ctx.closePath(); ctx.fill(); }
  // o coque, alto, com a fita vermelha
  const k0 = P(1.0, -0.5), k1 = P(1.56, -0.86), kn = P(1.72, -1.04);
  ctx.strokeStyle = look.hair; ctx.lineWidth = hr * 0.44;
  poly(ctx, [k0, k1]); ctx.stroke();
  ctx.fillStyle = look.hair; circle(ctx, kn[0], kn[1], hr * 0.32); ctx.fill();
  ctx.strokeStyle = look.vermilion; ctx.lineWidth = hr * 0.17; ctx.lineCap = 'butt';
  { const q = P(1.34, -0.74), n2 = [nx * hr * 0.25 + ux * hr * 0.1, ny * hr * 0.25 + uy * hr * 0.1]; poly(ctx, [[q[0] - n2[0], q[1] - n2[1]], [q[0] + n2[0], q[1] + n2[1]]]); ctx.stroke(); }
  ctx.lineCap = 'round';
  if (fa > 0.2) {
    // barba rente, do queixo às têmporas
    ctx.fillStyle = look.hair;
    poly(ctx, [P(-0.18, 0.9), P(-0.62, 0.96), P(-1.12, 0.4), P(-1.02, -0.2), P(-0.5, -0.44), P(-0.56, 0.2), P(-0.34, 0.5)]); ctx.closePath(); ctx.fill();
    // boca: grita quando bate
    const m = P(-0.46, 0.68);
    ctx.fillStyle = shout > 0.25 ? '#3a0c0a' : look.ink;
    ctx.beginPath(); ctx.ellipse(m[0], m[1], hr * (0.2 + 0.08 * shout), hr * (0.05 + 0.2 * shout), Math.atan2(uy, ux) + Math.PI / 2, 0, TAU); ctx.fill();
    if (shout > 0.25) { ctx.strokeStyle = look.hideHi; ctx.lineWidth = 1; poly(ctx, [P(-0.34, 0.5), P(-0.34, 0.86)]); ctx.stroke(); }
    // nariz
    ctx.strokeStyle = 'rgba(30,14,6,0.65)'; ctx.lineWidth = 1.5;
    poly(ctx, [P(0.0, 1.0), P(-0.24, 1.05), P(-0.27, 0.8)]); ctx.stroke();
    // sobrancelha grossa e o olho
    ctx.strokeStyle = look.hair; ctx.lineWidth = hr * 0.17;
    poly(ctx, [P(0.3, 0.22), P(0.16, 0.92)]); ctx.stroke();
    const E = P(0.06, 0.6), ER = hr * 0.17;
    if (trance > 0.5) {
      // em Transe o olho vira lima
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const gl = ctx.createRadialGradient(E[0], E[1], 0, E[0], E[1], ER * 4);
      gl.addColorStop(0, `rgba(${DC_RGB},0.8)`); gl.addColorStop(1, 'rgba(230,255,74,0)');
      ctx.fillStyle = gl; circle(ctx, E[0], E[1], ER * 4); ctx.fill();
      ctx.restore();
      ctx.fillStyle = '#f8ffb0'; circle(ctx, E[0], E[1], ER); ctx.fill();
    } else {
      ctx.fillStyle = look.hideHi; circle(ctx, E[0], E[1], ER); ctx.fill();
      ctx.strokeStyle = look.ink; ctx.lineWidth = 0.9; ctx.stroke();
      ctx.fillStyle = look.ink; circle(ctx, E[0] + nx * ER * 0.35, E[1] + ny * ER * 0.35, ER * 0.55); ctx.fill();
    }
  }
  // hachimaki: a faixa em volta da testa, com o sol
  ctx.lineCap = 'butt';
  const b0 = P(0.48, -1.0), b1 = P(0.62, 0.92);
  ctx.strokeStyle = look.ink; ctx.lineWidth = hr * 0.44;
  poly(ctx, [b0, b1]); ctx.stroke();
  ctx.strokeStyle = look.vermilion; ctx.lineWidth = hr * 0.36;
  poly(ctx, [b0, b1]); ctx.stroke();
  ctx.strokeStyle = look.vermHi; ctx.lineWidth = 1;
  poly(ctx, [P(0.6, -1), P(0.74, 0.9)]); ctx.stroke();
  if (fa > 0.2) {
    const sun = P(0.57, 0.56);
    ctx.fillStyle = look.lime; ctx.strokeStyle = look.ink; ctx.lineWidth = 1;
    circle(ctx, sun[0], sun[1], hr * 0.15); ctx.fill(); ctx.stroke();
  }
  // o nó atrás, de onde saem as pontas (o pano é físico)
  const kN = P(0.5, -1.02);
  ctx.fillStyle = look.vermilion; ctx.strokeStyle = look.ink; ctx.lineWidth = 1;
  circle(ctx, kN[0], kN[1], hr * 0.18); ctx.fill(); ctx.stroke();
  ctx.restore();
  void t; void F;
}

// ---------- o anel que fecha nos pés até a batida ----------
function drawDrumMetronome(ctx, S, view, look) {
  const rig = view.extra;
  if (!rig || !rig.F || !rig.showRing) return;
  const F = rig.F, p = F.dcP || 30, ph = (F.dcT % p) / p;
  const win = (F.dcVirT > 0 ? 5 : 6) / p;
  const near = Math.min(ph, 1 - ph) <= win;
  const x = F.x, y = -1;
  const r = lerp(118, 40, ph);
  ctx.save();
  const a = (0.18 + 0.5 * ph * ph) * (F.y < -40 ? 0.45 : 1);
  // o alvo: o anel fixo onde a batida cai
  ctx.strokeStyle = near ? `rgba(${DC_RGB},0.95)` : 'rgba(240,227,192,0.42)'; ctx.lineWidth = near ? 3.4 : 1.8;
  ctx.beginPath(); ctx.ellipse(x, y, 40, 8, 0, 0, TAU); ctx.stroke();
  // o anel que fecha
  ctx.strokeStyle = `rgba(${DC_RGB},${a})`; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.2, 0, 0, TAU); ctx.stroke();
  // pontos do nível, um de cada lado
  for (let i = 0; i < 4; i++) {
    const on = i < rig.lv;
    const q = (i + 1) * 13;
    ctx.fillStyle = on ? look.lime : 'rgba(240,227,192,0.25)';
    ctx.beginPath(); ctx.ellipse(x - 52 - q, y, 4, 1.8, 0, 0, TAU); ctx.fill();
  }
  ctx.restore();
}

// ---------- o aparelho físico ----------
class DrumRig {
  constructor(look, view) {
    this.look = look; this.view = view;
    this.bx = 0; this.by = 0; this.vx = 0; this.vy = 0; this.ang = 0; this.angV = 0; this.prevN = null;
    this.beatK = 0; this.beatSide = 1; this.lastN = -1;
    this.drumK = new Float32Array(DC_DRUMS);
    this.lv = 0; this.tranceK = 0; this.auxK = 0; this.growK = 0; this.growTo = 0;
    this.F = null; this.showRing = false; this.stepN = 0;
  }
  step(F, T, S, live, shakeX) {
    this.stepN++;
    this.F = F;
    // a baqueta de trás nasce da mão física (como as correntes)
    if (T.tip && T.butt) { S.butt = S.hB; S.tip = [S.hB[0] + T.tip[0] - T.butt[0], S.hB[1] + T.tip[1] - T.butt[1]]; } else { S.butt = null; S.tip = null; }
    this.lv = F.dcLv || 0;
    this.tranceK = approach(this.tranceK, this.lv >= 4 ? 1 : 0, 0.07);
    this.auxK = approach(this.auxK, S.P[PX.aux] > 0.5 ? 1 : 0, 0.22);
    this.growK = approach(this.growK, this.growTo, 0.06);
    this.showRing = F.st !== 'cine' && F.st !== 'cineVictim' && F.st !== 'ko' && F.st !== 'koDown' && F.st !== 'intro' && F.st !== 'victory' && F.st !== 'timeLose';
    // a batida: pulso, um tambor salta, a passo e o arco dá um pulinho
    if (F.dcN !== undefined && F.dcN !== this.lastN && live) {
      this.lastN = F.dcN;
      this.beatK = 1; this.beatSide = -this.beatSide;
      this.drumK[F.dcN % DC_DRUMS] = 1;
      this.vy -= 90 + 40 * this.lv;
      this.angV += this.beatSide * (0.5 + this.lv * 0.25);
      if (this.lv >= 2 && typeof Particles !== 'undefined' && F.y >= -1 && (F.st === 'idle' || F.st === 'walk')) {
        const foot = this.beatSide > 0 ? S.fF : S.fB;
        Particles.burst(PT.DUST, foot[0], -3, 2 + this.lv, { dir: -90, spread: 110, speed: 90, size: 6, life: 0.3, alpha: 0.4, grow: 1.3, drag: 3, rgb: [180, 170, 130] });
      }
    }
    this.beatK = Math.max(0, this.beatK - 0.09);
    for (let i = 0; i < DC_DRUMS; i++) this.drumK[i] = Math.max(0, this.drumK[i] - 0.08);
    // mola do arco: reage ao movimento do corpo
    if (live) {
      const Fr = dcFrame(S);
      const A = dcAt(S, Fr, 0.98, 0);
      if (this.prev) {
        const ax = (A[0] - this.prev[0]) * 60, ay = (A[1] - this.prev[1]) * 60;
        const dax = ax - (this.pv ? this.pv[0] : ax), day = ay - (this.pv ? this.pv[1] : ay);
        this.pv = [ax, ay];
        this.vx += (-this.bx * 180 - this.vx * 16 - dax * 0.9) * DT;
        this.vy += (-this.by * 180 - this.vy * 16 - day * 0.9) * DT;
        this.bx = clamp(this.bx + this.vx * DT, -22, 22);
        this.by = clamp(this.by + this.vy * DT, -22, 22);
        this.angV += (-this.ang * 56 - this.angV * 7.5 - dax * 0.0012) * DT;
        this.ang = clamp(this.ang + this.angV * DT, -0.5, 0.5);
      }
      this.prev = A;
    }
    void shakeX;
  }
  hit(e, dmg) {
    this.angV += (e.dir || 1) * (2 + dmg * 0.05);
    this.vx += (e.dir || 1) * dmg * 3;
    this.drumK[(this.stepN | 0) % DC_DRUMS] = 1;
  }
  recoil(e) { this.vx -= (e.dir || 1) * 60; this.beatK = Math.max(this.beatK, 0.5); }
}

// a leitura do nível no HUD
function dcHudLabel(M, F) {
  const lv = F.dcLv || 0;
  if (F.dcVirT > 0) return { text: `VIRADA ${lv}/4`, color: '#ffb36b' };
  if (lv >= 4) return { text: 'TRANSE 4/4', color: '#e6ff4a' };
  return { text: `COMPASSO ${lv}/4`, color: lv >= 2 ? '#d7f06a' : '#f0e3c0' };
}

Object.assign(CHAR_DEFS.drum.look, {
  attach(view) { return new DrumRig(this, view); },
  hudLabel: dcHudLabel,
  // atrás de tudo: o anel dos pés, o arco, as pontas do hachimaki e da barra do happi
  drawBack(ctx, S, view, env) {
    const vis = S.P[PX.vis];
    if (vis > 0.3) drawDrumMetronome(ctx, S, view, this);
    const ex = view.extra;
    if (vis > 0.3 && !(ex && ex.auxK > 0.5)) drawDrumArc(ctx, S, view, this, env);
  },
  // sobre o corpo: perna de trás, braço de trás com a baqueta, pano, perna da frente, tronco e cabeça
  drawBody(ctx, S, view, env) {
    if (S.P[PX.vis] < 0.3) return;
    const F = dcFrame(S), t = env.time, ex = view.extra, g = S.P[PX.glow];
    ctx.save();
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    drawDrumLeg(ctx, S, F, 'kB', 'fB', true, this);
    dcStick(ctx, S.butt, S.tip, S.R.s, this, g, true);
    drawDrumArm(ctx, S, 'eB', 'hB', true, this);
    drawDrumLeg(ctx, S, F, 'kF', 'fF', false, this);
    drawDrumTorso(ctx, S, F, this, ex, t);
    drawDrumHead(ctx, S, this, t, ex, F);
    ctx.restore();
  },
  // na frente: o braço da frente, a baqueta e, com aux, o arco na frente do peito
  drawFront(ctx, S, view, env) {
    if (S.P[PX.vis] < 0.3) return;
    const ex = view.extra, g = S.P[PX.glow];
    if (ex && ex.auxK > 0.5) drawDrumArc(ctx, S, view, this, env);
    dcStick(ctx, S.swBase || S.hF, S.swTip, S.R.s, this, g, false);
    drawDrumArm(ctx, S, 'eF', 'hF', false, this);
  },
});
