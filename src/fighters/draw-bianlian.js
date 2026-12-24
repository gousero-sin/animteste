// Mei, a Atriz das Cem Faces: desenho do corpo, do figurino de ópera de Sichuan e das máscaras. Manto ameixa-escuro
// #211B30 com debrum dourado #F4C35A e nuvens bordadas, a gola de nuvem (云肩) vermelha em lóbulos com pérolas, faixa
// dourada com borla, barra do manto em duas abas, calça de seda e botas pretas de sola branca grossa. As mangas-d'água
// de seda marfim #FFF0DC saem dos punhos dourados e correm por PhysRope (draw-bianlian-rig.js). Na cabeça o toucado:
// aro dourado, pompons vermelhos, fios de pérola nas têmporas e as duas plumas de faisão listradas. O rosto é a máscara
// pintada (sorriso vermelho de sobrancelha arqueada, azul de olho angular e queixo estreito, jade e marfim do supremo,
// ouro da vitória) desenhada em três quartos. Contorno de tinta #130D1C e um contorno de silhueta atrás de tudo.
'use strict';

const BLN_C = BLN_COLORS;
const BLN_MASKS = {
  red: { base: '#cf343f', deep: '#751731', paint: '#fff0dc', line: '#130d1c', accent: '#f4c35a' },
  blue: { base: '#287cc2', deep: '#163459', paint: '#f3f7ff', line: '#0c1430', accent: '#70decd' },
  jade: { base: '#318f8b', deep: '#174d4c', paint: '#e8fff6', line: '#0c2220', accent: '#f4c35a' },
  ivory: { base: '#fff0dc', deep: '#d6a8a8', paint: '#cf343f', line: '#130d1c', accent: '#875c7a' },
  gold: { base: '#f4c35a', deep: '#ab6b36', paint: '#cf343f', line: '#130d1c', accent: '#fff1b6' },
};

function blnDFill(ctx, pts, fill, edge, w = 2) {
  poly(ctx, pts); ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = w; ctx.lineJoin = 'round'; ctx.stroke(); }
}
function blnDPerp(a, b, w) { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; return [-dy / L * w, dx / L * w]; }
function blnDRibbon(pts, w0, w1, bulge = 0) {
  const n = pts.length, L = [], R = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], k = n > 1 ? i / (n - 1) : 0;
    const w = lerp(w0, w1, k) + bulge * Math.sin(Math.PI * k), q = blnDPerp(a, b, w / 2);
    L.push([pts[i][0] + q[0], pts[i][1] + q[1]]); R.push([pts[i][0] - q[0], pts[i][1] - q[1]]);
  }
  return { L, R, outline: L.concat(R.slice().reverse()) };
}
function blnDRim(ctx, pts, a = 0.45, w = 1.3, rgb = '255,241,182') {
  ctx.strokeStyle = `rgba(${rgb},${a})`; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  poly(ctx, pts); ctx.stroke();
}
function blnDLine(ctx, pts, color, w) { ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; poly(ctx, pts); ctx.stroke(); }
// a nuvem bordada (云纹): dois caracóis dourados encostados
function blnDCloud(ctx, c, ang, k, color) {
  ctx.save(); ctx.translate(c[0], c[1]); ctx.rotate(ang); ctx.scale(k, k);
  ctx.strokeStyle = color; ctx.lineWidth = 1.2 / k; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(-3, 0, 3, Math.PI * 0.2, Math.PI * 1.9); ctx.stroke();
  ctx.beginPath(); ctx.arc(3, -1, 2.4, Math.PI * 1.1, Math.PI * 2.7); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-6, 3); ctx.quadraticCurveTo(0, 5, 6, 2); ctx.stroke();
  ctx.restore();
}

// ---------- pernas: calça de seda e bota de ópera de sola branca grossa ----------
function blnDLeg(ctx, S, knee, foot, back) {
  const s = S.R.s, hip = S.hip, f = Math.sign(S.face) || 1;
  const ank = blnVMix(knee, foot, 0.86), th = blnVMix(hip, knee, 0.5), calf = blnVMix(knee, ank, 0.5);
  const silk = back ? BLN_C.shadow : BLN_C.plum;
  const tr = blnDRibbon([hip, th, knee, calf], 22 * s, 18 * s, 3 * s);
  blnDFill(ctx, tr.outline, silk, BLN_INK, 2);
  if (!back) { blnDRim(ctx, tr.L.slice(0, 3), 0.28, 1.1, '214,168,168'); blnDLine(ctx, [blnVMix(tr.L[1], tr.R[1], 0.4), blnVMix(tr.L[2], tr.R[2], 0.55)], 'rgba(19,13,28,0.5)', 1.1); }
  // a bota: cano preto com a faixa dourada, o peito do pé e a sola branca alta (o tamanco de palco)
  const air = foot[1] < -5, dn = air ? 0.4 : 0, fx = f * Math.cos(dn), fy = Math.sin(dn);
  const boot = blnDRibbon([calf, ank], 17 * s, 15 * s);
  blnDFill(ctx, boot.outline, back ? '#120c18' : '#1d1526', BLN_INK, 2);
  const band = blnDRibbon([blnVMix(calf, ank, 0.05), blnVMix(calf, ank, 0.2)], 18 * s, 17 * s);
  blnDFill(ctx, band.outline, back ? BLN_C.bronze : BLN_C.gold, BLN_INK, 1.3);
  const sole = air ? 0 : Math.min(0, foot[1] + 1) - ank[1];
  const heel = [ank[0] - f * 7 * s, ank[1] + 6 * s + sole * 0.4], toe = [ank[0] + fx * 19 * s, ank[1] + 6 * s + fy * 14 * s + sole * 0.4];
  const top = [[ank[0] - f * 8 * s, ank[1] - 3 * s], [ank[0] + fx * 8 * s, ank[1] - 2 * s + fy * 4 * s], [toe[0], toe[1] - 4 * s], toe, heel];
  blnDFill(ctx, top, back ? '#120c18' : '#1d1526', BLN_INK, 1.8);
  // a sola de palco: branca, grossa, com a linha da costura
  const so = [heel, toe, [toe[0] + fx * 1 * s, toe[1] + 5 * s], [heel[0], heel[1] + 6 * s]];
  blnDFill(ctx, so, back ? '#cdbfa9' : BLN_C.silk, BLN_INK, 1.6);
  ctx.setLineDash([1.6, 1.8]); blnDLine(ctx, [blnVMix(so[3], so[0], 0.5), blnVMix(so[2], so[1], 0.5)], 'rgba(135,92,122,0.8)', 0.9); ctx.setLineDash([]);
  if (!back) blnDLine(ctx, [[ank[0] + fx * 2 * s, ank[1] + 1 * s], [toe[0] - fx * 4 * s, toe[1] - 4 * s]], BLN_C.gold, 1.2);
}

// ---------- braço: manga do manto, punho dourado e a mão pequena ----------
function blnDArm(ctx, S, e, h, back) {
  const s = S.R.s, sh = S.sh, cuff = blnVCuff(e, h);
  const sl = blnDRibbon([sh, blnVMix(sh, e, 0.55), e, cuff], 18 * s, 15 * s, 2 * s);
  blnDFill(ctx, sl.outline, back ? '#16111f' : BLN_C.coat, BLN_INK, 2);
  if (!back) {
    blnDRim(ctx, sl.L.slice(0, 3), 0.3, 1.2, '244,195,90');
    blnDCloud(ctx, blnVMix(sh, e, 0.55), Math.atan2(e[1] - sh[1], e[0] - sh[0]), s * 0.9, 'rgba(244,195,90,0.55)');
  }
  // o punho dourado de duas voltas (de onde a manga-d'água nasce)
  const cf = blnDRibbon([blnVMix(e, h, 0.72), cuff], 17 * s, 17 * s);
  blnDFill(ctx, cf.outline, back ? BLN_C.bronze : BLN_C.gold, BLN_INK, 1.6);
  blnDLine(ctx, [blnVMix(cf.L[0], cf.L[1], 0.5), blnVMix(cf.R[0], cf.R[1], 0.5)], 'rgba(171,107,54,0.9)', 1);
  // a mão (quase sempre encoberta pela seda): dedos longos de atriz
  const [ux, uy] = blnDUnit(e, h);
  ctx.fillStyle = back ? '#b77b66' : BLN_C.skin; circle(ctx, h[0], h[1], 5.6 * s); ctx.fill();
  ctx.strokeStyle = BLN_INK; ctx.lineWidth = 1.5; ctx.stroke();
  blnDLine(ctx, [h, [h[0] + ux * 7 * s - uy * 1.5 * s, h[1] + uy * 7 * s + ux * 1.5 * s]], back ? '#b77b66' : BLN_C.skin, 3 * s);
}
const blnDUnit = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; return [dx / L, dy / L, L]; };

// ---------- a manga-d'água: seda marfim que alarga até a ponta, com dobras e o fio de luz ----------
function blnDSleeve(ctx, S, R, back, veil = 0) {
  const s = S.R.s, P = R.pts;
  const rb = blnDRibbon(P, 13 * s, 27 * s, 3 * s);
  ctx.save();
  if (back) ctx.globalAlpha *= 0.92;
  blnDFill(ctx, rb.outline, back ? BLN_C.silkFold : BLN_C.silk, BLN_INK, 1.8);
  // a sombra da dobra de dentro e duas pregas que seguem o pano
  blnDFill(ctx, rb.R.concat(P.slice().reverse()), back ? 'rgba(135,92,122,0.35)' : 'rgba(214,168,168,0.45)', null);
  for (const k of [0.3, 0.68]) blnDLine(ctx, rb.L.map((p, i) => blnVMix(p, rb.R[i], k)).slice(1), back ? 'rgba(135,92,122,0.55)' : 'rgba(214,168,168,0.8)', 1);
  if (!back) blnDRim(ctx, rb.L.slice(0, 5), 0.7, 1.3, '255,255,240');
  // a barra da manga: bainha dupla dourada na ponta
  const n = P.length, end = blnDRibbon([P[n - 2], P[n - 1]], 22 * s, 27 * s), tipL = end.L[1], tipR = end.R[1];
  blnDLine(ctx, [blnVMix(tipL, rb.L[n - 2], 0.18), blnVMix(tipR, rb.R[n - 2], 0.18)], back ? BLN_C.bronze : BLN_C.gold, 2 * s);
  // o bordado da manga da frente: a fileira de nuvens pequenas em fio de ouro a um terço da ponta, que some na dobra
  if (!back && n > 3) {
    const row = Math.max(1, n - 3), mid = blnVMix(rb.L[row], rb.R[row], 0.5), nxt = blnVMix(rb.L[row - 1], rb.R[row - 1], 0.5);
    const ang = Math.atan2(nxt[1] - mid[1], nxt[0] - mid[0]);
    for (const k of [-0.6, 0, 0.6]) {
      const q = blnVMix(rb.L[row], rb.R[row], 0.5 + k * 0.4);
      blnDCloud(ctx, q, ang, s * 0.5, 'rgba(171,107,54,0.7)');
    }
    blnDLine(ctx, [blnVMix(rb.L[row], mid, 0.1), blnVMix(rb.R[row], mid, 0.1)], 'rgba(244,195,90,0.55)', 0.9 * s);
  }
  // a franja da ponta: fios soltos que tremem com a velocidade do pano
  const tip = P[n - 1], prev = P[n - 2], dx = tip[0] - prev[0], dy = tip[1] - prev[1], dl = Math.hypot(dx, dy) || 1;
  ctx.strokeStyle = back ? 'rgba(135,92,122,0.7)' : 'rgba(255,240,220,0.9)'; ctx.lineWidth = 0.9;
  for (let i = 0; i < 5; i++) {
    const q = blnVMix(tipL, tipR, (i + 0.5) / 5), L = (4 + (i % 2) * 2) * s;
    ctx.beginPath(); ctx.moveTo(q[0], q[1]); ctx.lineTo(q[0] + dx / dl * L, q[1] + dy / dl * L); ctx.stroke();
  }
  // o véu cobre o rosto: o pano ganha o brilho do palco por trás
  if (veil > 0.5 && !back) blnDRim(ctx, rb.R.slice(1, 4), 0.5 * veil, 2.2, '255,241,182');
  ctx.restore();
}

// ---------- o manto: tronco, lapela cruzada, nuvens, gola de nuvem e faixa ----------
function blnDCoatPts(S, fr) {
  const s = S.R.s, T = fr.T, w = blnVWaist(s), at = (a, b) => blnVAt(S, fr, a, b);
  return [at(T - 1 * s, -9 * s), at(T - 9 * s, -14 * s), at(T * 0.5, -13.5 * s), at(w - 4 * s, -14 * s), at(w - 4 * s, 14 * s), at(T * 0.52, 13.5 * s), at(T - 9 * s, 14 * s), at(T - 1 * s, 8 * s)];
}
function blnDCoat(ctx, S, fr) {
  const s = S.R.s, T = fr.T, w = blnVWaist(s), at = (a, b) => blnVAt(S, fr, a, b), turned = blnVTurned(S);
  const pts = blnDCoatPts(S, fr);
  blnDFill(ctx, pts, BLN_C.coat, BLN_INK, 2.2);
  blnDFill(ctx, [pts[0], pts[1], pts[2], pts[3], at(w - 4 * s, -6 * s), at(T * 0.5, -6 * s), at(T - 6 * s, -4 * s)], 'rgba(10,6,16,0.4)', null);
  blnDRim(ctx, [pts[5], pts[6], pts[7]], 0.4, 1.2, '244,195,90');
  blnDHem(ctx, S, fr);
  if (turned) { blnDLine(ctx, [at(T - 4 * s, 0), at(w, 0)], 'rgba(244,195,90,0.6)', 1.4); blnDPhoenix(ctx, S, fr); return; }
  // a lapela cruzada (do ombro de trás até o quadril da frente) com o debrum dourado largo
  const lap = [at(T - 2 * s, -6 * s), at(T * 0.55, 6 * s), at(w + 2 * s, 12 * s)];
  blnDLine(ctx, lap, BLN_INK, 6 * s); blnDLine(ctx, lap, BLN_C.gold, 3.6 * s);
  blnDLine(ctx, lap.map(p => [p[0] + fr.nx * 1.4 * s, p[1] + fr.ny * 1.4 * s]), BLN_C.light, 0.9);
  // nuvens bordadas no peito e na barriga
  const ang = Math.atan2(fr.uy, fr.ux) + Math.PI / 2;
  blnDCloud(ctx, at(T * 0.7, -4 * s), ang, s * 1.1, 'rgba(244,195,90,0.75)');
  blnDCloud(ctx, at(T * 0.36, 2 * s), ang, s * 0.9, 'rgba(244,195,90,0.55)');
}
// a barra do casaco: as ondas listradas (o mar-e-montanha bordado das vestes de ópera) em três cores sobre a borda
// mais baixa do casaco, e o bordado redondo da fênix nas costas quando ela está virada
const BLN_HEM_COLORS = ['#cf343f', '#f4c35a', '#70decd'];
function blnDHem(ctx, S, fr) {
  const s = S.R.s, pts = blnDCoatPts(S, fr);
  let lo = 0;
  for (let i = 1; i < pts.length; i++) if (pts[i][1] > pts[lo][1]) lo = i;
  const a = pts[lo], b = pts[(lo + 1) % pts.length][1] > pts[(lo + pts.length - 1) % pts.length][1] ? pts[(lo + 1) % pts.length] : pts[(lo + pts.length - 1) % pts.length];
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = dy / L, ny = -dx / L, up = ny > 0 ? -1 : 1;
  for (let k = 0; k < 3; k++) {
    const off = (2.5 + k * 2.6) * s * up, wave = [];
    for (let i = 0; i <= 8; i++) {
      const t = i / 8, w = Math.sin(t * Math.PI * 4) * 1.1 * s;
      wave.push([a[0] + dx * t + nx * (off + w), a[1] + dy * t + ny * (off + w)]);
    }
    blnDLine(ctx, wave, BLN_HEM_COLORS[k], 1.8 * s);
  }
}
function blnDPhoenix(ctx, S, fr) {
  const s = S.R.s, c = blnVAt(S, fr, fr.T * 0.6, 0), r = 9 * s;
  ctx.strokeStyle = 'rgba(244,195,90,0.8)'; ctx.lineWidth = 1.4 * s;
  circle(ctx, c[0], c[1], r); ctx.stroke();
  // a ave em espiral: corpo, asa aberta e a cauda em três penas
  ctx.beginPath(); ctx.arc(c[0], c[1], r * 0.5, 0.4, TAU * 0.8); ctx.stroke();
  for (const k of [-1, 0, 1]) { ctx.beginPath(); ctx.moveTo(c[0], c[1] + r * 0.4); ctx.quadraticCurveTo(c[0] + k * r * 0.6, c[1] + r * 0.9, c[0] + k * r * 0.9, c[1] + r * 0.2); ctx.stroke(); }
  ctx.fillStyle = 'rgba(207,52,63,0.9)'; circle(ctx, c[0] + r * 0.45, c[1] - r * 0.4, 1.6 * s); ctx.fill();
}
// a gola de nuvem: capa curta em lóbulos vermelhos debruados, com uma pérola em cada ponta
function blnDCollar(ctx, S, fr) {
  const s = S.R.s, T = fr.T, at = (a, b) => blnVAt(S, fr, a, b), lobes = [];
  const N = 5;
  for (let i = 0; i <= N; i++) {
    const b = lerp(-15, 15, i / N) * s, a = T - (i % 2 ? 15 : 11) * s;
    lobes.push(at(a, b));
  }
  const pts = [at(T + 3 * s, -11 * s)].concat(lobes, [at(T + 3 * s, 11 * s)]);
  blnDFill(ctx, pts, BLN_C.red, BLN_INK, 1.8);
  blnDLine(ctx, lobes, BLN_C.gold, 1.6 * s);
  blnDFill(ctx, [at(T + 3 * s, -11 * s), at(T - 5 * s, -6 * s), at(T - 5 * s, 6 * s), at(T + 3 * s, 11 * s)], BLN_C.wine, null);
  for (let i = 1; i < N; i += 2) { ctx.fillStyle = BLN_C.silk; circle(ctx, lobes[i][0], lobes[i][1], 1.8 * s); ctx.fill(); ctx.strokeStyle = BLN_INK; ctx.lineWidth = 0.8; ctx.stroke(); }
}
// a faixa dourada e a borla vermelha que pende na frente
function blnDSash(ctx, S, fr, ex) {
  const s = S.R.s, w = blnVWaist(s), at = (a, b) => blnVAt(S, fr, a, b);
  const b0 = at(w + 2 * s, -15 * s), b1 = at(w + 2 * s, 15 * s);
  const bl = blnDRibbon([b0, b1], 8 * s, 8 * s);
  blnDFill(ctx, bl.outline, BLN_C.gold, BLN_INK, 1.6);
  blnDLine(ctx, [blnVMix(bl.L[0], bl.R[0], 0.5), blnVMix(bl.L[1], bl.R[1], 0.5)], BLN_C.bronze, 1);
  const P = ex.tassel.pts;
  blnDLine(ctx, P, BLN_INK, 3.6 * s); blnDLine(ctx, P, BLN_C.red, 2 * s);
  const tip = P[P.length - 1], [ux, uy] = blnDUnit(P[P.length - 2], tip);
  blnDFill(ctx, [[tip[0] - uy * 3 * s, tip[1] + ux * 3 * s], [tip[0] + uy * 3 * s, tip[1] - ux * 3 * s], [tip[0] + ux * 12 * s + uy * 5 * s, tip[1] + uy * 12 * s - ux * 5 * s], [tip[0] + ux * 12 * s - uy * 5 * s, tip[1] + uy * 12 * s + ux * 5 * s]], BLN_C.red, BLN_INK, 1.2);
  ctx.fillStyle = BLN_C.gold; circle(ctx, P[0][0], P[0][1], 3 * s); ctx.fill(); ctx.strokeStyle = BLN_INK; ctx.lineWidth = 1; ctx.stroke();
}
// a barra do manto: uma aba (a da frente com a faixa vermelha do meio)
function blnDPanel(ctx, S, ex, which) {
  const F = ex.panels[0], B = ex.panels[1], s = S.R.s;
  const pn = which > 0 ? F : B, mid = [0, 1, 2, 3].map(i => blnVMix(F.pts[i], B.pts[i], 0.5));
  const gap = clamp((pn.open - 0.2) * 0.7, 0, 0.5), inner = mid.map((p, i) => blnVMix(p, pn.pts[i], gap));
  const pts = pn.pts.slice().concat(inner.slice().reverse()), front = (which > 0) !== blnVTurned(S);
  blnDFill(ctx, pts, front ? BLN_C.coat : '#17111f', BLN_INK, 2);
  // o debrum dourado da barra e da borda
  blnDLine(ctx, [blnVMix(pn.pts[3], inner[3], 0.02), blnVMix(pn.pts[3], inner[3], 0.98)], front ? BLN_C.gold : BLN_C.bronze, 3 * s);
  blnDLine(ctx, pn.pts.slice(1), front ? 'rgba(244,195,90,0.85)' : 'rgba(171,107,54,0.7)', 1.6 * s);
  if (front) {
    const stripe = [0, 1, 2, 3].map(i => blnVMix(pn.pts[i], inner[i], 0.45));
    blnDLine(ctx, stripe.slice(1), 'rgba(207,52,63,0.85)', 3 * s);
    blnDCloud(ctx, blnVMix(pn.pts[2], inner[2], 0.4), 0, s * 0.8, 'rgba(244,195,90,0.6)');
  }
  if (gap > 0.05) blnDLine(ctx, inner, `rgba(255,240,220,${0.7 * gap / 0.5})`, 2 * s);
}

// ---------- as plumas de faisão: faixa longa afinando, listrada, com o soquete dourado ----------
function blnDPlume(ctx, S, R, back) {
  const s = S.R.s, P = R.pts, rb = blnDRibbon(P, 6.5 * s, 2 * s);
  blnDFill(ctx, rb.outline, back ? '#6e4a2a' : '#a8743f', BLN_INK, 1.5);
  // as listras: faixas claras e escuras alternadas, mais juntas na ponta
  for (let i = 1; i < P.length - 1; i++) {
    const c = P[i], q = blnDPerp(P[i - 1], P[i + 1], (6.5 - 4.5 * i / P.length) * s * 0.5);
    blnDLine(ctx, [[c[0] + q[0], c[1] + q[1]], [c[0] - q[0], c[1] - q[1]]], i % 2 ? BLN_C.light : BLN_INK, i % 2 ? 2.2 * s : 1.4 * s);
  }
  if (!back) blnDRim(ctx, rb.L.slice(0, 5), 0.5, 1, '255,241,182');
  ctx.fillStyle = BLN_C.gold; circle(ctx, P[0][0], P[0][1], 3.4 * s); ctx.fill(); ctx.strokeStyle = BLN_INK; ctx.lineWidth = 1.2; ctx.stroke();
}

// ---------- a máscara pintada ----------
function blnDMaskShape(face) {
  const chin = face === 'blue' ? [-1.08, 0.48] : face === 'ivory' ? [-0.95, 0.56] : [-0.92, 0.62];
  return [[1.0, 0.05], [0.78, 0.66], [0.42, 0.98], [0.12, 1.08], [-0.28, 0.98], [-0.6, 0.84], chin, [-0.86, 0.12], [-0.62, -0.42], [-0.05, -0.92], [0.62, -0.76]];
}
function blnDEye(ctx, at, r, a, b, k, M, face, ko, blink) {
  const s = r / 21;
  if (ko) { blnDLine(ctx, [at((a + 0.08) * r, (b - 0.1) * r), at((a - 0.08) * r, (b + 0.1) * r)], M.line, 1.8 * s); blnDLine(ctx, [at((a - 0.08) * r, (b - 0.1) * r), at((a + 0.08) * r, (b + 0.1) * r)], M.line, 1.8 * s); return; }
  // a moldura pintada em volta do olho: alongada para cima no vermelho, triangular no azul, redonda no jade
  const ring = face === 'blue' ? [[a + 0.2, b - 0.22], [a + 0.32, b + 0.18], [a - 0.1, b + 0.2], [a - 0.08, b - 0.14]]
    : face === 'jade' ? [[a + 0.16, b - 0.16], [a + 0.18, b + 0.16], [a - 0.14, b + 0.16], [a - 0.14, b - 0.16]]
      : [[a + 0.06, b - 0.24], [a + 0.28, b + 0.12], [a + 0.02, b + 0.2], [a - 0.1, b - 0.04]];
  blnDFill(ctx, ring.map(([p, q]) => at(p * r * k, q * r * k + (1 - k) * b * r)), face === 'ivory' ? 'rgba(135,92,122,0.35)' : M.line, null);
  if (blink) { blnDLine(ctx, [at(a * r, (b - 0.1) * r), at(a * r, (b + 0.12) * r)], M.paint, 1.4 * s); return; }
  const e = at(a * r, b * r);
  ctx.fillStyle = face === 'ivory' ? '#ffffff' : M.paint; ctx.beginPath(); ctx.ellipse(e[0], e[1], 2.2 * s * k, 3.4 * s * k, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#130d1c'; circle(ctx, e[0], e[1], 1.4 * s * k); ctx.fill();
}
function blnDMask(ctx, S, H, face, ko, hurt, frame) {
  const r = S.R.hr, s = S.R.s, at = H.at, M = BLN_MASKS[face] || BLN_MASKS.red;
  const shape = blnDMaskShape(face).map(([a, b]) => at(a * r, b * r));
  blnDFill(ctx, shape, M.base, BLN_INK, 2.2);
  // a sombra do lado de trás do rosto e o brilho da testa
  blnDFill(ctx, [at(0.6 * r, -0.2 * r), at(-0.7 * r, -0.3 * r), at(-0.62 * r, -0.42 * r), at(-0.05 * r, -0.92 * r), at(0.62 * r, -0.76 * r)], 'rgba(19,13,28,0.28)', null);
  const blink = frame ? frame % 197 < 4 : false, droop = hurt * 0.12;
  if (face === 'red') {
    // o losango branco da testa, as sobrancelhas arqueadas e o sorriso largo de canto erguido
    blnDFill(ctx, [at(0.92 * r, 0.42 * r), at(0.62 * r, 0.62 * r), at(0.4 * r, 0.46 * r), at(0.62 * r, 0.3 * r)], M.paint, null);
    for (const b of [0.56, 0.94]) blnDLine(ctx, [at((0.32 - droop) * r, (b - 0.2) * r), at((0.58 - droop) * r, (b - 0.02) * r), at((0.4 - droop) * r, (b + 0.16) * r)], M.line, 2.6 * s);
    blnDEye(ctx, at, r, 0.14, 0.58, 1, M, face, ko, blink); blnDEye(ctx, at, r, 0.16, 0.94, 0.7, M, face, ko, blink);
    ctx.fillStyle = M.accent; for (const [a, b] of [[-0.18, 0.45], [-0.2, 0.92]]) { const c = at(a * r, b * r); ctx.beginPath(); ctx.arc(c[0], c[1], 3 * s, 0, TAU * 0.8); ctx.strokeStyle = M.accent; ctx.lineWidth = 1.2; ctx.stroke(); }
    blnDLine(ctx, [at(-0.46 * r, 0.58 * r), at(-0.58 * r, 0.76 * r), at(-0.56 * r, 0.98 * r), at(-0.42 * r, 1.04 * r)], M.line, 2.4 * s);
    blnDLine(ctx, [at(-0.52 * r, 0.7 * r), at(-0.58 * r, 0.82 * r), at(-0.52 * r, 0.96 * r)], M.paint, 1.1 * s);
  } else if (face === 'blue') {
    // a chama verde-água na testa, as sobrancelhas em raio, o olho angular e as listras do queixo estreito
    blnDFill(ctx, [at(0.98 * r, 0.62 * r), at(0.56 * r, 0.78 * r), at(0.68 * r, 0.62 * r), at(0.46 * r, 0.5 * r), at(0.78 * r, 0.46 * r)], M.accent, M.line, 1);
    for (const b of [0.56, 0.94]) blnDLine(ctx, [at((0.3 - droop) * r, (b - 0.26) * r), at((0.46 - droop) * r, (b - 0.06) * r), at((0.38 - droop) * r, b * r), at((0.54 - droop) * r, (b + 0.16) * r)], M.paint, 2.4 * s);
    blnDEye(ctx, at, r, 0.12, 0.58, 1, M, face, ko, blink); blnDEye(ctx, at, r, 0.14, 0.94, 0.7, M, face, ko, blink);
    blnDFill(ctx, [at(-0.1 * r, 0.3 * r), at(-0.32 * r, 0.62 * r), at(-0.12 * r, 0.7 * r)], M.deep, null);
    blnDLine(ctx, [at(-0.52 * r, 0.66 * r), at(-0.5 * r, 0.98 * r)], M.line, 2 * s);
    for (const k of [0, 1, 2]) blnDLine(ctx, [at((-0.72 - k * 0.1) * r, (0.48 + k * 0.02) * r), at((-0.78 - k * 0.1) * r, (0.7 - k * 0.04) * r)], M.deep, 1.6 * s);
  } else if (face === 'jade') {
    // o círculo dourado na testa, as volutas verde-água nas faces e o olho redondo
    const c = at(0.7 * r, 0.6 * r); ctx.fillStyle = M.accent; circle(ctx, c[0], c[1], 3.6 * s); ctx.fill(); ctx.strokeStyle = M.line; ctx.lineWidth = 1; ctx.stroke();
    for (const b of [0.58, 0.94]) blnDLine(ctx, [at(0.36 * r, (b - 0.18) * r), at(0.42 * r, (b + 0.12) * r)], M.line, 2.4 * s);
    blnDEye(ctx, at, r, 0.14, 0.58, 1, M, face, ko, blink); blnDEye(ctx, at, r, 0.16, 0.94, 0.7, M, face, ko, blink);
    for (const [a, b] of [[-0.24, 0.5], [-0.22, 0.9]]) { const q = at(a * r, b * r); ctx.beginPath(); ctx.arc(q[0], q[1], 4 * s, 0.3, TAU * 0.85); ctx.strokeStyle = M.paint; ctx.lineWidth = 1.5 * s; ctx.stroke(); }
    blnDLine(ctx, [at(-0.5 * r, 0.66 * r), at(-0.55 * r, 0.82 * r), at(-0.5 * r, 0.98 * r)], M.line, 2 * s);
  } else if (face === 'ivory') {
    // o rosto nu de palco: sobrancelha fina, blush, a boca pequena vermelha
    for (const b of [0.58, 0.94]) blnDLine(ctx, [at(0.36 * r, (b - 0.16) * r), at(0.42 * r, b * r), at(0.36 * r, (b + 0.14) * r)], M.line, 1.4 * s);
    blnDEye(ctx, at, r, 0.14, 0.58, 1, M, face, ko, blink); blnDEye(ctx, at, r, 0.16, 0.94, 0.7, M, face, ko, blink);
    ctx.fillStyle = 'rgba(207,52,63,0.25)'; for (const [a, b] of [[-0.12, 0.5], [-0.12, 0.92]]) { const q = at(a * r, b * r); circle(ctx, q[0], q[1], 4.4 * s); ctx.fill(); }
    blnDFill(ctx, [at(-0.5 * r, 0.76 * r), at(-0.46 * r, 0.9 * r), at(-0.54 * r, 0.98 * r), at(-0.58 * r, 0.86 * r)], M.paint, M.line, 0.8);
  } else {
    // o ouro da vitória: volutas vermelhas e o olho sorridente
    for (const b of [0.56, 0.94]) blnDLine(ctx, [at(0.3 * r, (b - 0.2) * r), at(0.52 * r, b * r), at(0.36 * r, (b + 0.16) * r)], M.paint, 2.4 * s);
    for (const b of [0.58, 0.94]) blnDLine(ctx, [at(0.08 * r, (b - 0.12) * r), at(0.16 * r, b * r), at(0.08 * r, (b + 0.12) * r)], M.line, 1.8 * s);
    blnDLine(ctx, [at(-0.46 * r, 0.6 * r), at(-0.6 * r, 0.8 * r), at(-0.44 * r, 1.02 * r)], M.paint, 2.4 * s);
  }
  blnDRim(ctx, [shape[1], shape[2], shape[3]], 0.45, 1.2, '255,241,182');
}
// o toucado: aro dourado, pompons vermelhos em mola, a peça de fênix, os fios de pérola e o coque
function blnDCrown(ctx, S, H, ex, turned) {
  const r = S.R.hr, s = S.R.s, at = H.at;
  // o coque preto atrás (sempre visível; de costas ele é o que se vê)
  blnDFill(ctx, [at(0.55 * r, -0.95 * r), at(0.1 * r, -1.25 * r), at(-0.45 * r, -1.08 * r), at(-0.55 * r, -0.62 * r), at(0.05 * r, -0.5 * r)], '#0d0912', BLN_INK, 1.6);
  if (turned) blnDFill(ctx, blnDMaskShape('ivory').map(([a, b]) => at(a * r, -b * r * 0.9)), '#0d0912', BLN_INK, 2);
  // o aro: faixa larga sobre a testa
  const band = [at(0.62 * r, -0.85 * r), at(1.02 * r, -0.2 * r), at(1.02 * r, 0.5 * r), at(0.72 * r, 0.98 * r), at(0.56 * r, 0.86 * r), at(0.82 * r, 0.42 * r), at(0.82 * r, -0.16 * r), at(0.48 * r, -0.72 * r)];
  blnDFill(ctx, band, BLN_C.gold, BLN_INK, 1.8);
  for (const k of [0.2, 0.45, 0.7]) { const p = blnVMix(band[1], band[2], k); ctx.fillStyle = k === 0.45 ? BLN_C.red : BLN_C.aqua; circle(ctx, p[0], p[1], 2 * s); ctx.fill(); }
  // a fênix: a placa dourada do alto de onde saem as plumas
  blnDFill(ctx, [at(1.0 * r, -0.2 * r), at(1.42 * r, 0.02 * r), at(1.5 * r, 0.42 * r), at(1.08 * r, 0.52 * r)], BLN_C.gold, BLN_INK, 1.6);
  blnDLine(ctx, [at(1.12 * r, 0.04 * r), at(1.36 * r, 0.22 * r)], BLN_C.bronze, 1.2);
  // os pompons vermelhos de veludo (balançam em mola)
  for (let i = 0; i < 2; i++) {
    const p = ex ? ex.pom[i] : { x: 0, y: 0 }, c = at((1.28 - i * 0.06) * r, (i ? 0.9 : -0.42) * r);
    ctx.fillStyle = BLN_C.red; circle(ctx, c[0] + p.x * s, c[1] + p.y * s, 5.2 * s); ctx.fill(); ctx.strokeStyle = BLN_INK; ctx.lineWidth = 1.4; ctx.stroke();
    ctx.fillStyle = 'rgba(255,241,182,0.6)'; circle(ctx, c[0] + p.x * s - 1.6 * s, c[1] + p.y * s - 1.6 * s, 1.5 * s); ctx.fill();
  }
  // os fios de pérola nas têmporas
  for (const b of [-0.5, -0.25]) {
    const top = at(0.62 * r, b * r), sw = ex ? ex.pom[0].x * 0.6 * s : 0;
    for (let k = 0; k < 4; k++) { const p = [top[0] + sw * k * 0.4, top[1] + k * 5 * s]; ctx.fillStyle = BLN_C.silk; circle(ctx, p[0], p[1], 1.7 * s); ctx.fill(); ctx.strokeStyle = BLN_INK; ctx.lineWidth = 0.7; ctx.stroke(); }
  }
}
// a máscara velha escorregando do rosto nos quadros 9 a 12 da troca (o rosto novo já está por baixo): o sorriso
// desliza para trás e some, como o papel que o ator puxa com o fio escondido no toucado
const BLN_PEEL_FROM = 9, BLN_PEEL_LEN = 4;
function blnDPeel(ctx, S, H, F, env) {
  if (!F || F.mv !== BLN_BLUE_ID || F.mf < BLN_PEEL_FROM || F.mf >= BLN_PEEL_FROM + BLN_PEEL_LEN) return;
  const k = (F.mf - BLN_PEEL_FROM + (env && env.alpha || 0)) / BLN_PEEL_LEN, r = S.R.hr;
  ctx.save();
  ctx.globalAlpha = 1 - k;
  const sh = H.at(k * 0.3 * r, -k * 1.4 * r), base = H.at(0, 0);
  ctx.translate(sh[0] - base[0], sh[1] - base[1]);
  blnDMask(ctx, S, H, 'red', false, 0, 0);
  ctx.restore();
}
function blnDHead(ctx, S, view, env) {
  const ex = view.extra, F = ex && ex.F, H = blnVHead(S), turned = blnVTurned(S);
  const ko = F && (F.st === 'ko' || F.st === 'koDown'), M = env && env.M;
  const face = M && M.cine && M.cine.id === 'blnAplauso' && F ? blnFaceOf(F, M) : ex ? ex.face : 'red';
  if (!turned) blnDMask(ctx, S, H, face, ko, view.hurt || 0, env && env.frame);
  if (!turned) blnDPeel(ctx, S, H, F, env);
  blnDCrown(ctx, S, H, ex, turned);
}

// ---------- contorno de silhueta (atrás de tudo): lê a 30% como figura recortada ----------
const BLN_HALO_INK = 6, BLN_HALO_LIGHT = 11;
function blnDHaloPass(ctx, S, view, w, style) {
  const s = S.R.s, fr = blnVFrame(S), ex = view.extra;
  ctx.strokeStyle = style; ctx.fillStyle = style; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const bone = (pts, width) => { ctx.lineWidth = width + w; poly(ctx, pts); ctx.stroke(); };
  for (const [k, f] of [[S.kB, S.fB], [S.kF, S.fF]]) { bone([S.hip, k], 22 * s); bone([k, [f[0], Math.min(f[1], -1) - 6 * s]], 17 * s); }
  ctx.lineWidth = w; poly(ctx, blnDCoatPts(S, fr)); ctx.closePath(); ctx.fill(); ctx.stroke();
  if (ex) {
    for (const pn of ex.panels) bone(pn.pts, 12 * s);
    for (const R of ex.sleeves) bone(R.pts, 16 * s);
    for (const R of ex.plumes) bone(R.pts, 4 * s);
  }
  for (const [e, h] of [[S.eB, S.hB], [S.eF, S.hF]]) { bone([S.sh, e], 18 * s); bone([e, h], 15 * s); }
  ctx.lineWidth = w; ctx.beginPath(); ctx.arc(S.head[0], S.head[1], S.R.hr * 1.15, 0, TAU); ctx.fill(); ctx.stroke();
}
function blnDHalo(ctx, S, view, vis) {
  if (vis < 0.05) return;
  ctx.save(); ctx.globalAlpha *= vis;
  blnDHaloPass(ctx, S, view, BLN_HALO_LIGHT, 'rgba(244,195,90,0.3)');
  blnDHaloPass(ctx, S, view, BLN_HALO_INK, BLN_INK);
  ctx.restore();
}

Object.assign(BLN_DEF.look, {
  attach: blnLookAttach,
  // atrás do corpo: o contorno de silhueta e as plumas
  drawBack(ctx, S, view) {
    const ex = view.extra;
    if (!ex) return;
    blnDHalo(ctx, S, view, S.P[PX.vis]);
    ctx.save(); ctx.globalAlpha *= S.P[PX.vis];
    blnDPlume(ctx, S, ex.plumes[1], true);
    blnDPlume(ctx, S, ex.plumes[0], false);
    ctx.restore();
  },
  // o corpo: manga-d'água e braço de trás, pernas, barra, manto, gola, faixa, pescoço e cabeça
  drawBody(ctx, S, view, env) {
    const ex = view.extra, vis = S.P[PX.vis];
    if (!ex) return;
    const fr = blnVFrame(S);
    ctx.save(); ctx.globalAlpha = vis;
    blnDSleeve(ctx, S, ex.sleeves[1], true);
    blnDArm(ctx, S, S.eB, S.hB, true);
    blnDPanel(ctx, S, ex, -1);
    blnDLeg(ctx, S, S.kB, S.fB, true);
    blnDLeg(ctx, S, S.kF, S.fF, false);
    blnDCoat(ctx, S, fr);
    blnDPanel(ctx, S, ex, 1);
    blnDSash(ctx, S, fr, ex);
    blnDCollar(ctx, S, fr);
    const nb = blnVMix(S.neck, S.hip, 0.03), nt = blnVMix(S.neck, S.head, 0.55);
    ctx.lineCap = 'round'; ctx.strokeStyle = BLN_INK; ctx.lineWidth = 11 * S.R.s; poly(ctx, [nb, nt]); ctx.stroke();
    ctx.strokeStyle = BLN_C.skin; ctx.lineWidth = 8 * S.R.s; ctx.stroke();
    blnDHead(ctx, S, view, env || {});
    ctx.restore();
  },
  // na frente: o braço da frente e a manga-d'água (que vira véu sobre a máscara no preparo)
  drawFront(ctx, S, view) {
    const ex = view.extra, vis = S.P[PX.vis];
    if (!ex) return;
    ctx.save(); ctx.globalAlpha = vis;
    blnDArm(ctx, S, S.eF, S.hF, false);
    blnDSleeve(ctx, S, ex.sleeves[0], false, ex.veil);
    ctx.restore();
  },
});
