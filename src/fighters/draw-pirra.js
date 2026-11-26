// The Ember Crucible — Pirra, a Ferreira da Têmpera: desenho do corpo, avental de couro, tenaz-lingote e HUD.
// Funciona tanto em partida quanto no boneco Puppet da seleção/grimório (env.M === null, sem F.ib).
// Contorno escuro #121014 em todas as peças e fios de luz no ferro/couro para leitura nítida a 100% e a 30%.
'use strict';

function pirFill(ctx, pts, fill, edge, w = 1.7) {
  poly(ctx, pts);
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = w; ctx.stroke(); }
}

function pirSide(a, b, w) {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
  return [-dy / L * w, dx / L * w];
}

const pirMix = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];

function pirLimb(a, b, wa, wb) {
  const n0 = pirSide(a, b, wa), n1 = pirSide(a, b, wb);
  return [
    [a[0] + n0[0], a[1] + n0[1]],
    [b[0] + n1[0], b[1] + n1[1]],
    [b[0] - n1[0], b[1] - n1[1]],
    [a[0] - n0[0], a[1] - n0[1]],
  ];
}

function pirRibbon(pts, w0, w1, bulge = 0) {
  const n = pts.length, L = [], R = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], k = n > 1 ? i / (n - 1) : 0;
    const w = lerp(w0, w1, k) + bulge * Math.sin(Math.PI * k), nn = pirSide(a, b, w / 2);
    L.push([pts[i][0] + nn[0], pts[i][1] + nn[1]]);
    R.push([pts[i][0] - nn[0], pts[i][1] - nn[1]]);
  }
  return { L, R, outline: L.concat(R.slice().reverse()) };
}

function pirGlow(ctx, x, y, r, rgb, a) {
  if (a < 0.02 || r <= 0.5) return;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(x, y, r * 0.12, x, y, r);
  g.addColorStop(0, `rgba(${rgb},${clamp(a, 0, 1)})`);
  g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g;
  circle(ctx, x, y, r);
  ctx.fill();
  ctx.restore();
}

// ---------- pernas: calça grossa de forja e bota ferrada com rebites ----------
function pirLeg(ctx, hip, knee, foot, s, f, R, back) {
  const w0 = R.lw * 0.68, w1 = R.lw * 0.56, w2 = R.lw * 0.5;
  const bootTop = pirMix(knee, foot, 0.36);
  const pantsCol = back ? '#1b1820' : '#28232e';
  pirFill(ctx, pirLimb(hip, knee, w0, w1), pantsCol, PIR_INK, 2.2);
  ctx.fillStyle = pantsCol;
  circle(ctx, knee[0], knee[1], w1 * 0.95);
  ctx.fill();
  if (!back) {
    const n = pirSide(hip, knee, w0 * 0.48);
    ctx.strokeStyle = PIR_IRON_HI;
    ctx.lineWidth = 1.3;
    poly(ctx, [[lerp(hip[0], knee[0], 0.18) + n[0], lerp(hip[1], knee[1], 0.18) + n[1]], [lerp(hip[0], knee[0], 0.85) + n[0], lerp(hip[1], knee[1], 0.85) + n[1]]]);
    ctx.stroke();
  }
  pirFill(ctx, pirLimb(knee, bootTop, w1 * 0.96, w2), pantsCol, PIR_INK, 2.0);
  // Bota pesada de couro e biqueira de ferro
  const bootCol = back ? PIR_LEATHER_SH : PIR_LEATHER;
  pirFill(ctx, pirLimb(bootTop, foot, w2 * 1.18, w2 * 1.05), bootCol, PIR_INK, 2.2);
  const rim = pirSide(bootTop, foot, w2 * 1.2);
  ctx.strokeStyle = PIR_BRASS;
  ctx.lineWidth = 2.2 * s;
  poly(ctx, [[bootTop[0] + rim[0], bootTop[1] + rim[1]], [bootTop[0] - rim[0], bootTop[1] - rim[1]]]);
  ctx.stroke();

  const up = foot[1] < -4 ? Math.atan2(foot[1] - knee[1], foot[0] - knee[0]) - f * Math.PI / 2 : 0;
  ctx.save();
  ctx.translate(foot[0], Math.min(foot[1], -1));
  ctx.rotate(up);
  ctx.scale(f * s, s);
  pirFill(ctx, [[-9, -11], [-10, 1], [20, 1], [22, -4], [14, -9], [4, -11]], bootCol, PIR_INK, 2.0);
  // Biqueira e sola de ferro forjado
  pirFill(ctx, [[9, -9], [20, -5], [22, -1], [20, 1], [8, 1]], back ? PIR_IRON : PIR_IRON_HI, PIR_INK, 1.4);
  ctx.fillStyle = PIR_BRASS_HI;
  circle(ctx, 4, -6, 1.3);
  ctx.fill();
  ctx.restore();
}

// ---------- tiras físicas de couro (avental dividido e tira de ferramentas) ----------
function pirClothOf(view, kind) {
  return (view.cloths || []).find(c => c.cfg && c.cfg.pir === kind);
}

function pirApronStrip(ctx, view, cl, s, vis, front) {
  if (!cl || !cl.ready) return;
  const sx = view.shakeX || 0;
  const raw = cl.column((cl.cols - 1) >> 1, sx);
  if (raw.length < 2) return;
  const mid = catmullPts(raw, 2), n = mid.length;
  if (n < 3) return;
  const rb = pirRibbon(mid, (front ? 17 : 13) * s, (front ? 22 : 16) * s, 1.2 * s);
  const A = rb.L, B = rb.R;
  const root = mid[0], tip = mid[n - 1];
  ctx.save();
  ctx.globalAlpha = vis;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  const g = ctx.createLinearGradient(root[0], root[1], tip[0], tip[1]);
  if (front) {
    g.addColorStop(0, PIR_LEATHER);
    g.addColorStop(0.7, '#4a2716');
    g.addColorStop(1, '#221410'); // barra chamuscada pela forja
  } else {
    g.addColorStop(0, PIR_LEATHER_SH);
    g.addColorStop(1, '#1d120e');
  }
  pirFill(ctx, rb.outline, g, PIR_INK, 2.2);
  // Costura interna de latão/linho e rebites nos cantos
  if (front && n > 3) {
    ctx.strokeStyle = 'rgba(244,207,122,0.52)';
    ctx.lineWidth = 1.1 * s;
    const inL = A.map((p, i) => pirMix(p, B[i], 0.18));
    poly(ctx, inL.slice(1, -1));
    ctx.stroke();
    const cA = A[n - 2], cB = B[n - 2];
    ctx.fillStyle = PIR_INK;
    circle(ctx, lerp(cA[0], cB[0], 0.24), lerp(cA[1], cB[1], 0.24), 2.4 * s); ctx.fill();
    circle(ctx, lerp(cA[0], cB[0], 0.76), lerp(cA[1], cB[1], 0.76), 2.4 * s); ctx.fill();
    ctx.fillStyle = PIR_BRASS_HI;
    circle(ctx, lerp(cA[0], cB[0], 0.24), lerp(cA[1], cB[1], 0.24), 1.6 * s); ctx.fill();
    circle(ctx, lerp(cA[0], cB[0], 0.76), lerp(cA[1], cB[1], 0.76), 1.6 * s); ctx.fill();
  } else if (!front && n > 2) {
    // Argola de latão na tira traseira de ferramentas
    const midP = mid[Math.floor(n * 0.55)];
    ctx.strokeStyle = PIR_INK;
    ctx.lineWidth = 3.2 * s;
    circle(ctx, midP[0], midP[1], 3.8 * s);
    ctx.stroke();
    ctx.strokeStyle = PIR_BRASS_HI;
    ctx.lineWidth = 1.6 * s;
    circle(ctx, midP[0], midP[1], 3.8 * s);
    ctx.stroke();
  }
  ctx.restore();
}

// ---------- tronco: camisa escura de forja + avental pesado de couro com alças e fivelas de latão ----------
function pirTorso(ctx, S, fr, look) {
  const s = S.R.s, T = fr.T, tw = S.R.tw * 1.08, ka = fr.fa;
  const at = (a, b) => [S.hip[0] + fr.ux * a + fr.nx * b * ka, S.hip[1] + fr.uy * a + fr.ny * b * ka];
  // Camisa de fuligem de ombros fortes
  const shirt = [
    at(T * 1.0, -tw * 0.56), at(T * 0.84, -tw * 0.78), at(T * 0.45, -tw * 0.64), at(0, -tw * 0.62),
    at(0, tw * 0.62), at(T * 0.48, tw * 0.68), at(T * 0.86, tw * 0.72), at(T * 1.0, tw * 0.46),
  ];
  pirFill(ctx, shirt, PIR_IRON, PIR_INK, 2.2);
  // Fio de luz nas costas/ombro para destacar no escuro
  ctx.strokeStyle = PIR_IRON_HI;
  ctx.lineWidth = 1.5;
  poly(ctx, [at(T * 0.96, -tw * 0.52), at(T * 0.82, -tw * 0.72), at(T * 0.46, -tw * 0.6)]);
  ctx.stroke();

  // Peitoral do avental grosso de couro
  const bib = [
    at(T * 0.76, -tw * 0.34), at(T * 0.78, tw * 0.64), at(T * 0.12, tw * 0.68),
    at(-6 * s, tw * 0.66), at(-6 * s, -tw * 0.56), at(T * 0.28, -tw * 0.52),
  ];
  pirFill(ctx, bib, PIR_LEATHER, PIR_INK, 2.0);
  // Luz lateral no couro do peito
  pirFill(ctx, [at(T * 0.74, tw * 0.32), at(T * 0.76, tw * 0.6), at(T * 0.16, tw * 0.62), at(T * 0.18, tw * 0.34)], PIR_LEATHER_HI, null);

  // Alças de couro nos ombros + duas fivelas de latão
  ctx.strokeStyle = PIR_INK;
  ctx.lineWidth = 5.4 * s;
  poly(ctx, [at(T * 0.98, -tw * 0.25), at(T * 0.72, tw * 0.22)]);
  ctx.stroke();
  poly(ctx, [at(T * 0.98, tw * 0.28), at(T * 0.74, tw * 0.52)]);
  ctx.stroke();
  ctx.strokeStyle = PIR_LEATHER_SH;
  ctx.lineWidth = 3.4 * s;
  poly(ctx, [at(T * 0.98, -tw * 0.25), at(T * 0.72, tw * 0.22)]);
  ctx.stroke();
  poly(ctx, [at(T * 0.98, tw * 0.28), at(T * 0.74, tw * 0.52)]);
  ctx.stroke();

  for (const b of [0.22, 0.5]) {
    const p = at(T * 0.74, tw * b);
    ctx.fillStyle = PIR_INK;
    circle(ctx, p[0], p[1], 3.3 * s);
    ctx.fill();
    ctx.fillStyle = PIR_BRASS_HI;
    circle(ctx, p[0], p[1], 2.2 * s);
    ctx.fill();
  }

  // Cinturão largo de ferreira com fivela retangular de latão forjado
  const belt = [at(10 * s, -tw * 0.7), at(10 * s, tw * 0.72), at(-6 * s, tw * 0.7), at(-6 * s, -tw * 0.68)];
  pirFill(ctx, belt, PIR_LEATHER_SH, PIR_INK, 2.0);
  const bk = at(2 * s, tw * 0.44);
  ctx.save();
  ctx.translate(bk[0], bk[1]);
  ctx.rotate(Math.atan2(fr.uy, fr.ux));
  ctx.fillStyle = PIR_INK;
  ctx.fillRect(-5.5 * s, -6 * s, 11 * s, 12 * s);
  ctx.strokeStyle = PIR_BRASS_HI;
  ctx.lineWidth = 2.2 * s;
  ctx.strokeRect(-4 * s, -4.5 * s, 8 * s, 9 * s);
  ctx.restore();
  void look;
}

// ---------- antebraços enfaixados até os punhos + martelo auxiliar ----------
function pirMiniHammer(ctx, e, h, s, f) {
  const a = Math.atan2(h[1] - e[1], h[0] - e[0]) + f * 1.15;
  ctx.save();
  ctx.translate(h[0], h[1]);
  ctx.rotate(a);
  ctx.scale(s, s);
  // Cabo curto de nogueira
  pirFill(ctx, [[-3, -6], [3, -6], [2.5, 22], [-2.5, 22]], '#6b4226', PIR_INK, 1.6);
  // Cabeça de martelo pena-cruzada
  pirFill(ctx, [[-13, -12], [11, -12], [15, -8], [11, -4], [-13, -4]], PIR_IRON_HI, PIR_INK, 1.8);
  ctx.strokeStyle = PIR_BRASS_HI;
  ctx.lineWidth = 1.6;
  poly(ctx, [[-2, -12], [-2, -4]]);
  ctx.stroke();
  ctx.restore();
}

function pirArm(ctx, sh, el, hand, s, f, R, back, look, withHammer) {
  const sk = look.skin, skinCol = back ? sk.shade : sk.base;
  const w0 = R.lw * 0.56, w1 = R.lw * 0.48, w2 = R.lw * 0.42;
  // Ombro/braço musculoso de pele com toque de fuligem
  pirFill(ctx, pirLimb(sh, el, w0, w1), skinCol, PIR_INK, 2.2);
  ctx.fillStyle = skinCol;
  circle(ctx, sh[0], sh[1], w0 * 0.95);
  ctx.fill();
  circle(ctx, el[0], el[1], w1 * 0.92);
  ctx.fill();

  // Antebraço inteiramente enfaixado até o punho
  const wrapCol = back ? PIR_WRAP_SH : PIR_WRAP;
  const wrist = pirMix(el, hand, 0.84);
  pirFill(ctx, pirLimb(el, wrist, w1 * 1.02, w2 * 1.04), wrapCol, PIR_INK, 2.2);
  ctx.strokeStyle = PIR_INK;
  ctx.lineWidth = 1.2 * s;
  for (const u of [0.22, 0.44, 0.66, 0.84]) {
    const p = pirMix(el, wrist, u), n = pirSide(el, wrist, w1 * 0.95);
    poly(ctx, [[p[0] + n[0], p[1] + n[1] - 1], [p[0] - n[0], p[1] - n[1] + 1]]);
    ctx.stroke();
  }
  // Munhequeira de couro escuro e luva de ferreira
  pirFill(ctx, pirLimb(wrist, hand, w2 * 1.12, w2), back ? PIR_LEATHER_SH : PIR_LEATHER, PIR_INK, 1.8);
  if (withHammer) pirMiniHammer(ctx, el, hand, s, f);
  const ha = Math.atan2(hand[1] - el[1], hand[0] - el[0]);
  ctx.save();
  ctx.translate(hand[0], hand[1]);
  ctx.rotate(ha);
  ctx.scale(s, s * f);
  pirFill(ctx, [[-3, -6.5], [7, -7], [10, -2], [10, 5], [5, 7], [-3, 6]], back ? '#241812' : '#3a2216', PIR_INK, 1.8);
  ctx.restore();
}

// ---------- trança grossa de brasa (PhysRope de 9 nós) ----------
function pirDrawBraid(ctx, ex, s, vis) {
  if (!ex || !ex.braid.ready) return;
  const pts = catmullPts(ex.braid.pts.map(p => [p[0], p[1]]), 2), n = pts.length;
  if (n < 3) return;
  ctx.save();
  ctx.globalAlpha = vis;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  const rb = pirRibbon(pts, 11 * s, 5.2 * s, 2.2 * s);
  pirFill(ctx, rb.outline, '#2b1814', PIR_INK, 2.0);
  // Gomos trançados iluminados
  ctx.strokeStyle = '#5e3226';
  ctx.lineWidth = 1.6 * s;
  for (let i = 2; i < n - 3; i += 2) {
    const w = pirSide(pts[i - 1], pts[i + 1], lerp(4.2, 2.0, i / n) * s);
    poly(ctx, [[pts[i][0] + w[0], pts[i][1] + w[1]], [pts[i + 1][0] - w[0] * 0.6, pts[i + 1][1] - w[1] * 0.6]]);
    ctx.stroke();
  }
  // Ponteira de cobre e brasa viva na ponta da trança
  const a = pts[n - 2], b = pts[n - 1], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
  const ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
  pirFill(ctx, [
    [a[0] + nx * 4 * s, a[1] + ny * 4 * s],
    [b[0] + nx * 3.5 * s, b[1] + ny * 3.5 * s],
    [b[0] - nx * 3.5 * s, b[1] - ny * 3.5 * s],
    [a[0] - nx * 4 * s, a[1] - ny * 4 * s],
  ], PIR_BRASS, PIR_INK, 1.5);
  const tip = [b[0] + ux * 7 * s, b[1] + uy * 7 * s];
  const temp = ex.tempW > 0.4;
  pirFill(ctx, [
    [b[0] + nx * 3.5 * s, b[1] + ny * 3.5 * s],
    [tip[0] + nx * 2 * s, tip[1] + ny * 2 * s],
    [tip[0] + ux * 5 * s, tip[1] + uy * 5 * s],
    [tip[0] - nx * 2 * s, tip[1] - ny * 2 * s],
    [b[0] - nx * 3.5 * s, b[1] - ny * 3.5 * s],
  ], temp ? PIR_CYAN : PIR_EMBER, PIR_INK, 1.4);
  pirGlow(ctx, tip[0], tip[1], (12 + ex.heatW * 10) * s, temp ? PIR_CYAN_RGB : PIR_EMBER_RGB, 0.45 + Math.max(ex.heatW, ex.tempW) * 0.45);
  ctx.restore();
}

// ---------- cabeça e óculos de forja (na testa; abaixados nos olhos quando Temperada!) ----------
function pirHead(ctx, S, ex, look) {
  const hr = S.R.hr, c = S.head, f = Math.sign(S.face) || 1, sk = look.skin, s = S.R.s;
  let ux = c[0] - S.neck[0], uy = c[1] - S.neck[1];
  const d = Math.hypot(ux, uy) || 1;
  ux /= d; uy /= d;
  const nx = -uy * f, ny = ux * f;
  const at = (a, b) => [c[0] + ux * a * hr + nx * b * hr, c[1] + uy * a * hr + ny * b * hr];

  // Pescoço firme
  ctx.strokeStyle = PIR_INK; ctx.lineWidth = 10 * s; ctx.lineCap = 'round';
  poly(ctx, [S.neck, pirMix(S.neck, c, 0.6)]); ctx.stroke();
  ctx.strokeStyle = sk.shade; ctx.lineWidth = 6.8 * s;
  poly(ctx, [S.neck, pirMix(S.neck, c, 0.6)]); ctx.stroke();

  // Rosto com contorno #121014
  ctx.fillStyle = PIR_INK; circle(ctx, c[0], c[1], hr + 1.8); ctx.fill();
  ctx.fillStyle = sk.base; circle(ctx, c[0], c[1], hr); ctx.fill();

  // Cabelo castanho-brasa puxado para a nuca
  ctx.save();
  circle(ctx, c[0], c[1], hr);
  ctx.clip();
  pirFill(ctx, [
    at(0.38, 0.85), at(0.95, 0.55), at(1.12, -0.1), at(0.95, -0.85),
    at(0.15, -1.1), at(-0.75, -0.95), at(-0.55, -0.35), at(0.15, -0.15), at(0.35, 0.35),
  ], '#2b1814', null);
  // Mancha discreta de fuligem na maçã do rosto
  ctx.fillStyle = 'rgba(28,20,20,0.28)';
  ctx.beginPath();
  const sm = at(-0.22, 0.52);
  ctx.ellipse(sm[0], sm[1], 3.8 * s, 1.8 * s, Math.atan2(ny, nx), 0, TAU);
  ctx.fill();
  ctx.restore();

  // Olho focado (visível quando os óculos estão na testa)
  const gogW = ex ? ex.gogglesW : 0;
  const eye = at(0.06, 0.58);
  pirFill(ctx, [
    [eye[0] - nx * hr * 0.18, eye[1] - ny * hr * 0.18],
    [eye[0] + ux * hr * 0.1, eye[1] + uy * hr * 0.1],
    [eye[0] + nx * hr * 0.25, eye[1] + ny * hr * 0.25],
    [eye[0] - ux * hr * 0.08, eye[1] - ny * hr * 0.08],
  ], PIR_INK, null);
  ctx.fillStyle = ex && ex.heatW > 0.7 ? PIR_WHITE : PIR_EMBER;
  circle(ctx, eye[0] + nx * hr * 0.05, eye[1] + ny * hr * 0.05, 1.5 * s);
  ctx.fill();
  // Sobrancelha firme e boca decidida
  ctx.strokeStyle = PIR_INK; ctx.lineWidth = 1.8 * s;
  poly(ctx, [at(0.28, 0.3), at(0.24, 0.84)]); ctx.stroke();
  ctx.lineWidth = 1.3 * s;
  poly(ctx, [at(-0.44, 0.58), at(-0.4, 0.86)]); ctx.stroke();

  // ÓCULOS DE FORJA: erguidos na testa (gogW = 0) ou abaixados nos olhos na Têmpera (gogW = 1)
  const gy = lerp(0.56, 0.06, gogW), gx = lerp(0.52, 0.68, gogW);
  const strapA = at(gy - 0.12, -0.98), strapB = at(gy, gx);
  ctx.strokeStyle = PIR_INK; ctx.lineWidth = 5.4 * s;
  poly(ctx, [strapA, strapB]); ctx.stroke();
  ctx.strokeStyle = PIR_LEATHER_SH; ctx.lineWidth = 3.4 * s;
  poly(ctx, [strapA, strapB]); ctx.stroke();

  // Duas lentes redondas de latão em perspectiva 3/4
  const lensBack = at(gy + 0.03, gx + 0.22), lensFront = at(gy, gx - 0.08);
  const lensFill = gogW > 0.45 ? PIR_CYAN : '#ff9442';
  for (const [lp, rad] of [[lensBack, 4.1 * s], [lensFront, 5.0 * s]]) {
    ctx.fillStyle = PIR_INK; circle(ctx, lp[0], lp[1], rad + 1.6 * s); ctx.fill();
    ctx.fillStyle = PIR_BRASS; circle(ctx, lp[0], lp[1], rad + 0.5 * s); ctx.fill();
    ctx.fillStyle = lensFill; circle(ctx, lp[0], lp[1], rad * 0.68); ctx.fill();
    ctx.fillStyle = '#ffffff'; circle(ctx, lp[0] + nx * 1.1 * s + ux * 1.1 * s, lp[1] + ny * 1.1 * s + uy * 1.1 * s, rad * 0.24); ctx.fill();
  }
  if (gogW > 0.45) pirGlow(ctx, lensFront[0], lensFront[1], 14 * s, PIR_CYAN_RGB, gogW * 0.55);
}

// ---------- ARMA: Tenaz longa de ferro segurando o lingote-lâmina chanfrado ----------
function pirBladePalette(heatW, tempW, slagW) {
  if (tempW > 0.15) {
    return {
      c0: mixHex(PIR_IRON, PIR_CYAN_DEEP, tempW),
      c1: mixHex(PIR_IRON_HI, PIR_CYAN, tempW),
      vein: mixHex('#827a8c', '#ffffff', tempW),
      glowRGB: PIR_CYAN_RGB,
      glowA: 0.36 * tempW,
    };
  }
  if (slagW > 0.15) {
    return {
      c0: '#262225',
      c1: PIR_SLAG,
      vein: '#59342e',
      glowRGB: PIR_RUBY_RGB,
      glowA: 0.06 * slagW,
    };
  }
  if (heatW < 0.4) {
    const k = heatW / 0.4;
    return {
      c0: mixHex(PIR_IRON, '#4a1c1a', k * 0.8),
      c1: mixHex(PIR_IRON_HI, PIR_RUBY, k * 0.75),
      vein: mixHex('#7c7487', PIR_EMBER, k * 0.8),
      glowRGB: PIR_RUBY_RGB,
      glowA: k * 0.16,
    };
  }
  if (heatW < 0.8) {
    const k = (heatW - 0.4) / 0.4;
    return {
      c0: mixHex('#4a1c1a', PIR_RUBY, k),
      c1: mixHex(PIR_RUBY, PIR_EMBER, k),
      vein: mixHex(PIR_EMBER, PIR_WHITE, k * 0.75),
      glowRGB: PIR_EMBER_RGB,
      glowA: 0.18 + k * 0.18,
    };
  }
  const k = clamp((heatW - 0.8) / 0.2, 0, 1);
  return {
    c0: mixHex(PIR_RUBY, PIR_EMBER, 0.7 + k * 0.3),
    c1: mixHex(PIR_EMBER, PIR_WHITE, k * 0.85),
    vein: '#ffffff',
    glowRGB: PIR_WHITE_RGB,
    glowA: 0.34 + k * 0.16,
  };
}

function pirDrawSpear(ctx, S, view) {
  if (!S.tip || !S.butt) return;
  const s = S.R.s, vis = S.P[PX.vis], ex = view && view.extra;
  const [bx, by] = S.butt, [tx, ty] = S.tip;
  const dx = tx - bx, dy = ty - by, L = Math.hypot(dx, dy) || 1;
  const ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
  const P = (u, off = 0) => [bx + dx * u + nx * off * s, by + dy * u + ny * off * s];

  const chW = ex ? ex.chargeW || 0 : 0;
  const heatW = Math.min(1, (ex ? ex.heatW : 0.3) + chW * 0.65);
  const tempW = ex ? ex.tempW : 0;
  const slagW = ex ? ex.slagW : 0;
  const jaw = (ex ? ex.jawW : 0) * 5.5;
  const pal = pirBladePalette(heatW, tempW, slagW);

  ctx.save();
  ctx.globalAlpha *= vis;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Halo incandescente / vapor ciano rente ao lingote (cresce ao carregar golpe!)
  if (pal.glowA > 0.03 || chW > 0.05) {
    const mid = P(0.72, 0);
    pirGlow(ctx, mid[0], mid[1], (24 + pal.glowA * 24 + chW * 34) * s, pal.glowRGB, Math.min(0.85, pal.glowA + chW * 0.42));
  }

  // 1) LINGOTE-LÂMINA CHANFRADO (cresce em massa e incandescência durante carga!)
  const b0 = 0.38, bw = 8.4 * (1 + chW * 0.44), uTip = 1.02 + chW * 0.16;
  const blade = [
    P(b0, -bw * 0.68),
    P(0.45, -bw),
    P(0.86 + chW * 0.08, -bw * 0.92),
    P(uTip, 0),
    P(0.86 + chW * 0.08, bw * 0.92),
    P(0.45, bw),
    P(b0, bw * 0.68),
  ];
  const pStart = P(b0, 0), pEnd = P(uTip, 0);
  const grd = ctx.createLinearGradient(pStart[0], pStart[1], pEnd[0], pEnd[1]);
  grd.addColorStop(0, chW > 0.4 ? mixHex(pal.c0, PIR_EMBER, chW * 0.6) : pal.c0);
  grd.addColorStop(0.55, chW > 0.3 ? mixHex(pal.c1, PIR_WHITE, chW * 0.65) : pal.c1);
  grd.addColorStop(1, tempW > 0.2 ? PIR_CYAN_HI : (heatW >= 0.8 || chW > 0.5) ? '#ffffff' : pal.c1);
  pirFill(ctx, blade, grd, PIR_INK, (2.5 + chW * 0.8));

  // Chanfro interno / veio central + marcas de forja pulsando na carga
  ctx.strokeStyle = chW > 0.35 ? '#ffffff' : pal.vein;
  ctx.lineWidth = ((tempW > 0.2 || heatW > 0.6 || chW > 0.2 ? 2.6 : 1.7) + chW * 1.4) * s;
  poly(ctx, [P(0.44, 0), P(uTip - 0.07, 0)]);
  ctx.stroke();
  if (chW > 0.15) {
    ctx.strokeStyle = tempW > 0.2 ? PIR_CYAN_HI : PIR_WHITE;
    ctx.lineWidth = 1.6 * s;
    for (const u of [0.54, 0.68, 0.82]) {
      poly(ctx, [P(u, -bw * 0.55), P(u + 0.04, 0), P(u, bw * 0.55)]);
      ctx.stroke();
    }
  }
  // Fio de luz na aresta superior da lâmina
  ctx.strokeStyle = tempW > 0.2 ? '#ffffff' : 'rgba(255,245,220,0.62)';
  ctx.lineWidth = 1.3 * s;
  poly(ctx, [P(0.46, -bw * 0.76), P(0.85, -bw * 0.7), P(1.0, -0.5)]);
  ctx.stroke();

  // Escória: trincas escuras atravessando o metal passado do ponto
  if (slagW > 0.2) {
    ctx.strokeStyle = PIR_SLAG_CRACK;
    ctx.lineWidth = 1.7 * s;
    poly(ctx, [P(0.52, -bw * 0.85), P(0.57, 1.5), P(0.61, bw * 0.7)]); ctx.stroke();
    poly(ctx, [P(0.73, bw * 0.85), P(0.77, -1.8), P(0.82, -bw * 0.75)]); ctx.stroke();
  }

  // 2) TENAZ LONGA DE FERREIRO (de u = 0 até u = 0.47): duas hastes cruzadas, rebite de latão e mandíbulas
  for (const sgnN of [-1, 1]) {
    const rein = [P(0, sgnN * 4.6), P(0.22, sgnN * 3.1), P(0.38, 0), P(0.43, -sgnN * (6.2 + jaw)), P(0.49, -sgnN * (5.6 + jaw * 0.8))];
    ctx.strokeStyle = PIR_INK;
    ctx.lineWidth = 6.2 * s;
    poly(ctx, rein);
    ctx.stroke();
    ctx.strokeStyle = sgnN > 0 ? PIR_IRON_HI : PIR_IRON_MID;
    ctx.lineWidth = 3.6 * s;
    poly(ctx, rein);
    ctx.stroke();
  }
  // Pino/rebite central da articulação da tenaz em latão
  const piv = P(0.38, 0);
  ctx.fillStyle = PIR_INK;
  circle(ctx, piv[0], piv[1], 4.6 * s);
  ctx.fill();
  ctx.fillStyle = PIR_BRASS_HI;
  circle(ctx, piv[0], piv[1], 3.0 * s);
  ctx.fill();
  ctx.fillStyle = PIR_INK;
  circle(ctx, piv[0], piv[1], 1.0 * s);
  ctx.fill();

  ctx.restore();
}

// ---------- fagulhas vivas da forja (OrbitSwarm) ----------
function pirDrawSparks(ctx, ex, front, s, vis) {
  if (!ex || !ex.sparks.ready) return;
  const active = clamp(Math.max(ex.heatW * 1.15, ex.tempW, 0.28) - ex.slagW * 0.6, 0.08, 1);
  const temp = ex.tempW > 0.35;
  ctx.save();
  ctx.globalAlpha = vis;
  for (let i = 0; i < ex.sparks.items.length; i++) {
    const q = ex.sparks.items[i];
    if ((q.depth >= 0) !== front) continue;
    // As fagulhas sobem ao redor do lingote conforme o calor cresce
    const rise = ((ex.t * 0.022 + q.phase) % 1);
    const x = q.x + Math.sin(ex.t * 0.09 + i * 1.7) * 3 * s;
    const y = q.y - rise * (16 + active * 26) * s;
    const a = Math.sin(Math.PI * rise) * active * (front ? 1 : 0.72);
    if (a < 0.05) continue;
    const r = (2.0 + active * 1.8) * q.sz * s;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(ex.t * 0.08 + i);
    ctx.globalAlpha = vis * a;
    pirFill(ctx, [[0, -r * 1.5], [r * 0.85, 0], [0, r * 1.5], [-r * 0.85, 0]], temp ? PIR_CYAN_HI : ex.heatW > 0.75 ? PIR_WHITE : PIR_EMBER, PIR_INK, 0.9);
    ctx.restore();
  }
  ctx.restore();
}

// ---------- HUD: silhueta horizontal de lâmina-termômetro ----------
Object.assign(PIR_DEF.look, {
  attach: pirAttach,
  drawSpear: pirDrawSpear,

  hudLabel(M, F) {
    if (F.pirHeat === undefined) return null;
    if (F.pirSlag > 0) return { text: 'ESCÓRIA', color: '#a89fa4' };
    if (F.pirTemp > 0) return { text: 'TEMPERADA', color: PIR_CYAN };
    const n = Math.round(F.pirHeat);
    if (n >= 80) return { text: `BRANCO ${n}°`, color: PIR_WHITE };
    if (n >= 40) return { text: `RUBRO ${n}°`, color: PIR_EMBER };
    return { text: 'FRIO', color: '#c2bcc6' };
  },

  hudDraw(ctx, M, F, B) {
    if (F.pirHeat === undefined) return;
    const K = B.K, left = B.side === 0, dir = left ? 1 : -1;
    const w = Math.min(B.w * 0.62, 186 * K), h = 9 * K;
    const x0 = left ? B.x + 22 * K : B.x + B.w - 22 * K;
    const cy = B.y + B.h + 13 * K;

    ctx.save();
    // Fundo chanfrado escuro
    const boxX = left ? B.x : B.x + B.w - (w + 30 * K);
    ctx.fillStyle = 'rgba(12,10,14,0.82)';
    ctx.fillRect(boxX - 2 * K, cy - 10 * K, w + 34 * K, 20 * K);

    // Garras da tenaz no cabo do termômetro
    ctx.strokeStyle = PIR_BRASS;
    ctx.lineWidth = 2 * K;
    poly(ctx, [[x0 - dir * 16 * K, cy - 5 * K], [x0 - dir * 4 * K, cy], [x0 - dir * 16 * K, cy + 5 * K]]);
    ctx.stroke();
    ctx.fillStyle = PIR_BRASS_HI;
    circle(ctx, x0 - dir * 6 * K, cy, 2.2 * K);
    ctx.fill();

    // Silhueta de lingote-lâmina horizontal
    const bladePts = [
      [x0, cy - h * 0.55],
      [x0 + dir * w * 0.86, cy - h * 0.55],
      [x0 + dir * w, cy],
      [x0 + dir * w * 0.86, cy + h * 0.55],
      [x0, cy + h * 0.55],
    ];
    pirFill(ctx, bladePts, '#221f26', PIR_INK, 1.5 * K);

    // Preenchimento conforme estado (Calor / Temperada / Escória)
    let frac = clamp(F.pirHeat / 100, 0, 1), colA = '#6a6370', colB = '#8e8696';
    if (F.pirTemp > 0) {
      frac = clamp(F.pirTemp / Math.max(1, F.pirTempMax || 480), 0, 1);
      const pulse = 0.5 + 0.5 * Math.sin(((M && M.frame) || 0) * 0.22);
      colA = PIR_CYAN_DEEP;
      colB = pulse > 0.5 ? PIR_CYAN_HI : PIR_CYAN;
    } else if (F.pirSlag > 0) {
      frac = clamp(F.pirSlag / PIR_SLAG_DUR, 0, 1);
      colA = '#2e292c';
      colB = '#594a4d';
    } else if (F.pirHeat >= 80) {
      colA = PIR_EMBER;
      colB = PIR_WHITE;
    } else if (F.pirHeat >= 40) {
      colA = PIR_RUBY;
      colB = PIR_EMBER;
    }

    if (frac > 0.005) {
      ctx.save();
      poly(ctx, bladePts);
      ctx.closePath();
      ctx.clip();
      const fw = w * frac;
      const g = ctx.createLinearGradient(x0, cy, x0 + dir * Math.max(8 * K, fw), cy);
      g.addColorStop(0, colA);
      g.addColorStop(1, colB);
      ctx.fillStyle = g;
      ctx.fillRect(left ? x0 : x0 - fw, cy - h, fw, h * 2);
      if (F.pirTemp > 0) {
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.5 * K;
        poly(ctx, [[x0 + dir * 3 * K, cy], [x0 + dir * Math.max(4 * K, fw - 4 * K), cy]]);
        ctx.stroke();
      } else if (F.pirSlag > 0) {
        ctx.strokeStyle = PIR_INK;
        ctx.lineWidth = 1.4 * K;
        for (const u of [0.28, 0.58]) {
          const cx = x0 + dir * w * u;
          poly(ctx, [[cx - dir * 3 * K, cy - h * 0.5], [cx + dir * 3 * K, cy + h * 0.5]]);
          ctx.stroke();
        }
      }
      ctx.restore();
    }

    // Marcas de 40° (Rubro / Têmpera) e 80° (Branco)
    if (!(F.pirTemp > 0) && !(F.pirSlag > 0)) {
      ctx.fillStyle = 'rgba(255,243,196,0.8)';
      for (const mk of [0.4, 0.8]) {
        const mx = x0 + dir * w * mk;
        ctx.fillRect(mx - 0.7 * K, cy - h * 0.72, 1.4 * K, h * 1.44);
      }
    }
    ctx.restore();
  },

  drawBack(ctx, S, view) {
    const vis = S.P[PX.vis], ex = view.extra, s = S.R.s;
    pirApronStrip(ctx, view, pirClothOf(view, 'apronB'), s, vis, false);
    pirDrawBraid(ctx, ex, s, vis);
    pirDrawSparks(ctx, ex, false, s, vis);
  },

  drawBody(ctx, S, view) {
    const vis = S.P[PX.vis], ex = view.extra, s = S.R.s, R = S.R;
    const f = Math.sign(S.face) || 1, fr = pirFrame(S), look = PIR_DEF.look;
    const withHammer = Math.round(S.P[PX.nk]) === 1;
    ctx.save();
    ctx.globalAlpha = vis;
    pirArm(ctx, S.sh, S.eB, S.hB, s, f, R, true, look, withHammer);
    pirLeg(ctx, S.hip, S.kB, S.fB, s, f, R, true);
    pirTorso(ctx, S, fr, look);
    pirLeg(ctx, S.hip, S.kF, S.fF, s, f, R, false);
    ctx.restore();
    pirApronStrip(ctx, view, pirClothOf(view, 'apronF'), s, vis, true);
    ctx.save();
    ctx.globalAlpha = vis;
    pirHead(ctx, S, ex, look);
    ctx.restore();
  },

  drawFront(ctx, S, view) {
    const vis = S.P[PX.vis], ex = view.extra, s = S.R.s, R = S.R;
    const f = Math.sign(S.face) || 1, look = PIR_DEF.look;
    ctx.save();
    ctx.globalAlpha = vis;
    pirArm(ctx, S.sh, S.eF, S.hF, s, f, R, false, look, false);
    pirDrawSparks(ctx, ex, true, s, vis);
    ctx.restore();
  },
});
