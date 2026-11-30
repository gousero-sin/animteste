// Carcereiro do Inferno — desenho do corpo e das peças. Paleta: FERRO PRETO, FERRUGEM e LATÃO; nada nele é laranja.
// A silhueta que se lê a 30%: a GAIOLA QUADRADA na cabeça, o OMBRO DE TRÁS ALTO com a LANTERNA pendurada e a BOLA DE
// FERRO arrastada no chão atrás dele. Corpo alto e curvado: gibão de couro queimado com arreio de ferro, avental de couro
// até a canela (pano com física: o couro é desenhado aqui), saiote de tiras com ponteira de ferro, calça escura, botas de
// ponta de ferro, manilhas nos pulsos e tornozelos com tocos de corrente, a gargalheira do pescoço ao cinturão. No
// quadril da frente, o MOLHO: um aro de latão com três chaves grandes (a única cor viva). Todo ferro tem contorno de
// tinta e um fio de luz: lê em fundo claro e escuro. Carvão aceso (#d8432c) só nos olhos, no pavio e no cadeado.
// O HUD, o grilhão e as marcas no rival ficam em draw-infernal-extra.js.
'use strict';

function crcFill(ctx, pts, fill, edge, w = 1.6) {
  poly(ctx, pts); ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = w; ctx.stroke(); }
}
function crcSide(a, b, w) { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; return [-dy / L * w, dx / L * w]; }
const crcMix = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
// faixa ao longo de uma polilinha (lados L e R) com largura que varia e barriga no meio
function crcRibbon(pts, w0, w1, bulge = 0) {
  const n = pts.length, L = [], R = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], k = n > 1 ? i / (n - 1) : 0;
    const w = lerp(w0, w1, k) + bulge * Math.sin(Math.PI * k), nn = crcSide(a, b, w / 2);
    L.push([pts[i][0] + nn[0], pts[i][1] + nn[1]]); R.push([pts[i][0] - nn[0], pts[i][1] - nn[1]]);
  }
  return { L, R, outline: L.concat(R.slice().reverse()) };
}
function crcGlow(ctx, p, r, a, rgb = CRC_GLASS_RGB) {
  if (a < 0.02 || r < 1) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(p[0], p[1], r * 0.15, p[0], p[1], r);
  g.addColorStop(0, `rgba(${rgb},${0.55 * a})`); g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g; circle(ctx, p[0], p[1], r); ctx.fill();
  ctx.restore();
}
// luz de borda: um halo largo e fraco e o fio claro por cima (o lado de trás e de cima do corpo, de onde vem a luz)
function crcRim(ctx, pts, s, rgb = CRC_RIM_RGB, k = 1) {
  if (!pts || pts.length < 2) return;
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = `rgba(${rgb},0.28)`; ctx.lineWidth = 5 * s * k; poly(ctx, pts); ctx.stroke();
  ctx.strokeStyle = `rgba(${rgb},0.95)`; ctx.lineWidth = 2 * s * k; poly(ctx, pts); ctx.stroke();
  ctx.restore();
}
// rebite: ponto de ferro com um brilho
function crcRivet(ctx, p, r) {
  ctx.fillStyle = CRC_INK; circle(ctx, p[0], p[1], r * 1.5); ctx.fill();
  ctx.fillStyle = CRC_IRON_HI; circle(ctx, p[0] - r * 0.3, p[1] - r * 0.3, r * 0.7); ctx.fill();
}
// peça de ferro em faixa (bracelete, caneleira, aro): tinta, ferro e o fio de luz de um lado
function crcIronBand(ctx, a, b, w, hiSide = 1) {
  ctx.lineCap = 'butt';
  ctx.strokeStyle = CRC_INK; ctx.lineWidth = w + 3; poly(ctx, [a, b]); ctx.stroke();
  ctx.strokeStyle = CRC_IRON; ctx.lineWidth = w; poly(ctx, [a, b]); ctx.stroke();
  const n = crcSide(a, b, w * 0.3 * hiSide);
  ctx.strokeStyle = CRC_RIM; ctx.lineWidth = 1.8; poly(ctx, [[a[0] + n[0], a[1] + n[1]], [b[0] + n[0], b[1] + n[1]]]); ctx.stroke();
  ctx.lineCap = 'round';
}

// ---------- correntes ----------
// pontos a cada `step` ao longo de uma polilinha (os elos têm tamanho fixo, quaisquer que sejam os nós da física)
function crcResample(pts, step) {
  const out = [[pts[0][0], pts[0][1]]];
  let need = step;
  for (let i = 1; i < pts.length; i++) {
    let ax = pts[i - 1][0], ay = pts[i - 1][1];
    const bx = pts[i][0], by = pts[i][1];
    let d = Math.hypot(bx - ax, by - ay);
    while (d >= need && out.length < 90) {
      const u = need / d;
      ax += (bx - ax) * u; ay += (by - ay) * u;
      out.push([ax, ay]);
      d -= need; need = step;
    }
    need -= d;
  }
  const e = pts[pts.length - 1], l = out[out.length - 1];
  if (Math.hypot(e[0] - l[0], e[1] - l[1]) > step * 0.35) out.push([e[0], e[1]]);
  return out;
}
// corrente de elos: um de frente (oval), um de perfil (traço), tinta por fora e o fio de luz por cima
function crcLinks(ctx, pts, s, o = {}) {
  if (!pts || pts.length < 2 || !Number.isFinite(pts[0][0])) return null;
  const L = (o.link || 9) * s, P = crcResample(pts, L), shake = o.shake || 0, t = o.t || 0;
  if (P.length < 2) return P;
  if (shake > 0.01) for (let i = 1; i < P.length - 1; i++) { P[i][0] += Math.sin(t * 2.1 + i * 2.3) * 2.2 * shake * s; P[i][1] += Math.cos(t * 2.7 + i * 1.7) * 2.6 * shake * s; }
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (o.alpha !== undefined) ctx.globalAlpha *= o.alpha;
  const thick = (o.w || 3.2) * s;
  for (const [col, w, pass] of [[CRC_INK, thick + 2.6, 0], [o.color || CRC_IRON_MID, thick, 1], [o.hi || CRC_RIM, 1.5, 2]]) {
    ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath();
    for (let i = 0; i < P.length - 1; i++) {
      const a = P[i], b = P[i + 1], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, ang = Math.atan2(b[1] - a[1], b[0] - a[0]), d = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (i % 2 === 0) {
        const rx = d * 0.66, ry = 3.3 * s;
        if (pass === 2) { ctx.moveTo(mx + Math.cos(ang + Math.PI) * rx * 0.6 - Math.sin(ang) * -ry, my + Math.sin(ang + Math.PI) * rx * 0.6 + Math.cos(ang) * -ry); ctx.lineTo(mx + Math.cos(ang) * rx * 0.3 - Math.sin(ang) * -ry, my + Math.sin(ang) * rx * 0.3 + Math.cos(ang) * -ry); continue; }
        ctx.moveTo(mx + Math.cos(ang) * rx, my + Math.sin(ang) * rx);
        ctx.ellipse(mx, my, rx, ry, ang, 0, TAU);
      } else if (pass < 2) {
        ctx.moveTo(mx - Math.cos(ang) * d * 0.5, my - Math.sin(ang) * d * 0.5); ctx.lineTo(mx + Math.cos(ang) * d * 0.5, my + Math.sin(ang) * d * 0.5);
      }
    }
    ctx.stroke();
  }
  ctx.restore();
  return P;
}
// o gancho de açougue na ponta da corrente: haste, curva larga e a ponta afiada
function crcHookShape(ctx, p, ux, uy, s, f) {
  const nx = -uy * f, ny = ux * f, R = 10.5 * s, c = [p[0] + ux * 12 * s + nx * R, p[1] + uy * 12 * s + ny * R], pts = [[p[0], p[1]], [p[0] + ux * 12 * s, p[1] + uy * 12 * s]];
  const a0 = Math.atan2(-ny, -nx);
  for (let k = 1; k <= 9; k++) { const a = a0 - f * (k / 9) * 3.7; pts.push([c[0] + Math.cos(a) * R, c[1] + Math.sin(a) * R]); }
  const e = pts[pts.length - 1], d = pts[pts.length - 2], tx = e[0] - d[0], ty = e[1] - d[1], tl = Math.hypot(tx, ty) || 1;
  pts.push([e[0] + tx / tl * 6 * s, e[1] + ty / tl * 6 * s]);
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = CRC_INK; ctx.lineWidth = 7.4 * s; poly(ctx, pts); ctx.stroke();
  ctx.strokeStyle = CRC_IRON; ctx.lineWidth = 4.6 * s; poly(ctx, pts); ctx.stroke();
  ctx.strokeStyle = CRC_IRON_HI; ctx.lineWidth = 1.3 * s; poly(ctx, pts.slice(2, 8).map(q => [q[0] + (q[0] - c[0]) / R * 1.2 * s, q[1] + (q[1] - c[1]) / R * 1.2 * s])); ctx.stroke();
  // o olhal onde a corrente prende
  ctx.strokeStyle = CRC_INK; ctx.lineWidth = 4.6 * s; circle(ctx, p[0], p[1], 3.6 * s); ctx.stroke();
  ctx.strokeStyle = CRC_IRON_HI; ctx.lineWidth = 1.6 * s; circle(ctx, p[0], p[1], 3.6 * s); ctx.stroke();
  ctx.restore();
}
function crcChainEnd(P) {
  const n = P.length, b = P[n - 1], a = P[Math.max(0, n - 2)];
  let ux = b[0] - a[0], uy = b[1] - a[1];
  const d = Math.hypot(ux, uy);
  if (d < 0.5) { ux = 0; uy = 1; } else { ux /= d; uy /= d; }
  return [b, ux, uy];
}
function crcHookChain(ctx, S, s, ex) {
  const P = crcLinks(ctx, S.chainF, s, { link: 8.5, t: ex ? ex.t : 0 });
  if (!P) return;
  const [b, ux, uy] = crcChainEnd(P);
  crcHookShape(ctx, b, ux, uy, s, Math.sign(S.face) || 1);
}
// a bola de ferro: esfera pesada com cinta, rebites e ferrugem; no chão ela assenta (não afunda)
function crcBallShape(ctx, S, s, ex) {
  const P = crcLinks(ctx, S.chainB, s, { link: 9, w: 3.6, t: ex ? ex.t : 0 });
  if (!P) return;
  const [b] = crcChainEnd(P), r = 14.5 * s, cx = b[0], cy = Math.min(b[1], -r * 0.94), onFloor = b[1] > -r * 1.2;
  ctx.save();
  if (onFloor) { ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(cx, 1, r * 1.25, r * 0.22, 0, 0, TAU); ctx.fill(); }
  const g = ctx.createRadialGradient(cx - r * 0.35, cy - r * 0.4, r * 0.1, cx, cy, r);
  g.addColorStop(0, '#4a4b54'); g.addColorStop(0.55, CRC_IRON); g.addColorStop(1, '#101014');
  ctx.fillStyle = g; circle(ctx, cx, cy, r); ctx.fill();
  ctx.strokeStyle = CRC_INK; ctx.lineWidth = 2.4; circle(ctx, cx, cy, r); ctx.stroke();
  // ferrugem e a cinta com rebites
  ctx.fillStyle = 'rgba(122,59,30,0.75)';
  ctx.beginPath(); ctx.ellipse(cx + r * 0.32, cy + r * 0.42, r * 0.34, r * 0.2, 0.5, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.ellipse(cx - r * 0.5, cy + r * 0.2, r * 0.18, r * 0.12, -0.4, 0, TAU); ctx.fill();
  ctx.strokeStyle = CRC_INK; ctx.lineWidth = 3.4 * s; ctx.beginPath(); ctx.ellipse(cx, cy, r * 0.98, r * 0.3, -0.25, 0, Math.PI); ctx.stroke();
  ctx.strokeStyle = CRC_IRON_MID; ctx.lineWidth = 1.8 * s; ctx.stroke();
  for (const a of [0.5, 1.57, 2.64]) crcRivet(ctx, [cx + Math.cos(a - 0.25) * r * 0.9 * Math.cos(0.25) , cy + Math.sin(a) * r * 0.3 + Math.cos(a) * r * 0.2], 1.4 * s);
  ctx.strokeStyle = CRC_RIM; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.arc(cx, cy, r * 0.8, Math.PI * 1.08, Math.PI * 1.5); ctx.stroke();
  // o olhal da corrente
  const a = P[Math.max(0, P.length - 2)], dx = a[0] - cx, dy = a[1] - cy, dl = Math.hypot(dx, dy) || 1, e = [cx + dx / dl * r, cy + dy / dl * r];
  ctx.strokeStyle = CRC_INK; ctx.lineWidth = 4.4 * s; circle(ctx, e[0], e[1], 3.4 * s); ctx.stroke();
  ctx.strokeStyle = CRC_IRON_HI; ctx.lineWidth = 1.4 * s; circle(ctx, e[0], e[1], 3.4 * s); ctx.stroke();
  ctx.restore();
}
// toco de corrente pendurado numa manilha
function crcStub(ctx, rope, s) {
  if (!rope || !rope.ready) return;
  crcLinks(ctx, rope.pts, s, { link: 6.5, w: 2.6 });
}

// ---------- perna: calça de couro escuro, joelheira, bota de cano alto com ponta de ferro e a manilha do tornozelo ----------
function crcLeg(ctx, S, knee, foot, s, back, ex, stub) {
  const hip = S.hip, f = Math.sign(S.face) || 1;
  const boot = crcMix(knee, foot, 0.46), ank = crcMix(knee, foot, 0.9);
  const rb = crcRibbon([hip, crcMix(hip, knee, 0.5), knee, boot], 24 * s, 19 * s, 3 * s);
  crcFill(ctx, rb.outline, back ? CRC_LEATHER_DEEP : '#2c1610', CRC_INK, 1.8);
  const rimSide = r => (f > 0 ? r.L : r.R);
  crcRim(ctx, rimSide(rb).slice(1).map((p, i, a) => crcMix(p, (f > 0 ? rb.R : rb.L)[i + 1], 0.14)), s, CRC_LEATHER_RIM_RGB, back ? 0.6 : 1);
  // dobra da coxa e a joelheira de ferro
  ctx.strokeStyle = back ? 'rgba(0,0,0,0.4)' : 'rgba(90,47,31,0.9)'; ctx.lineWidth = 1.2;
  poly(ctx, [crcMix(rb.L[1], rb.R[1], 0.25), crcMix(rb.L[2], rb.R[2], 0.5)]); ctx.stroke();
  const kn = crcSide(hip, knee, 1), kf = [knee[0] + kn[0] * f * 0 , knee[1]];
  if (!back) {
    ctx.fillStyle = CRC_IRON; ctx.strokeStyle = CRC_INK; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.ellipse(kf[0], kf[1], 9.5 * s, 8 * s, Math.atan2(knee[1] - hip[1], knee[0] - hip[0]), 0, TAU); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = CRC_IRON_HI; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.arc(kf[0], kf[1], 6.4 * s, Math.PI * 1.1, Math.PI * 1.7); ctx.stroke();
    crcRivet(ctx, kf, 1.3 * s);
  }
  // a bota: cano de couro grosso com duas fivelas, e o pé com biqueira de ferro
  const shaft = crcRibbon([boot, crcMix(boot, ank, 0.5), ank], 20 * s, 18 * s, 1.5 * s);
  crcFill(ctx, shaft.outline, back ? '#1a0d08' : CRC_LEATHER, CRC_INK, 1.8);
  crcRim(ctx, rimSide(shaft).map((p, i) => crcMix(p, (f > 0 ? shaft.R : shaft.L)[i], 0.14)), s, CRC_LEATHER_RIM_RGB, back ? 0.6 : 1);
  if (!back) {
    ctx.strokeStyle = CRC_LEATHER_HI; ctx.lineWidth = 1.2; poly(ctx, [crcMix(shaft.L[0], shaft.R[0], 0.2), crcMix(shaft.L[2], shaft.R[2], 0.2)]); ctx.stroke();
    for (const u of [0.25, 0.62]) {
      const m = crcMix(boot, ank, u), w = crcSide(boot, ank, 9.4 * s);
      ctx.strokeStyle = CRC_INK; ctx.lineWidth = 3.4 * s; poly(ctx, [[m[0] + w[0], m[1] + w[1]], [m[0] - w[0], m[1] - w[1]]]); ctx.stroke();
      ctx.strokeStyle = CRC_IRON_MID; ctx.lineWidth = 1.8 * s; ctx.stroke();
      ctx.fillStyle = CRC_BRASS_DEEP; circle(ctx, m[0] + w[0] * 0.5, m[1] + w[1] * 0.5, 1.5 * s); ctx.fill();
    }
  }
  // a manilha do tornozelo
  const m0 = crcMix(knee, foot, 0.8), m1 = crcMix(knee, foot, 0.9), mw = crcSide(m0, m1, 10.6 * s);
  crcFill(ctx, [[m0[0] + mw[0], m0[1] + mw[1]], [m1[0] + mw[0], m1[1] + mw[1]], [m1[0] - mw[0], m1[1] - mw[1]], [m0[0] - mw[0], m0[1] - mw[1]]], back ? '#141418' : CRC_IRON, CRC_INK, 1.6);
  if (!back) { ctx.strokeStyle = CRC_IRON_HI; ctx.lineWidth = 1; poly(ctx, [[m0[0] + mw[0] * 0.8, m0[1] + mw[1] * 0.8], [m0[0] - mw[0] * 0.5, m0[1] - mw[1] * 0.5]]); ctx.stroke(); }
  crcStub(ctx, stub, s);
  // o pé
  const up = foot[1] < -4 ? Math.atan2(foot[1] - knee[1], foot[0] - knee[0]) - f * Math.PI / 2 : 0;
  ctx.save();
  ctx.translate(foot[0], Math.min(foot[1], -1)); ctx.rotate(up); ctx.scale(f * s, s);
  crcFill(ctx, [[-10, -13], [-12, -3], [-10, 1], [22, 1], [26, -3], [22, -9], [10, -13]], back ? '#1a0d08' : CRC_LEATHER, CRC_INK, 1.9);
  // sola e a biqueira de ferro com o fio de luz
  ctx.fillStyle = CRC_INK; ctx.fillRect(-12, -1.5, 37, 3.4);
  crcFill(ctx, [[11, -12.4], [22, -9], [26, -3], [25, 0], [10, 0]], back ? '#141418' : CRC_IRON, CRC_INK, 1.5);
  if (!back) { ctx.strokeStyle = CRC_RIM; ctx.lineWidth = 1.8; poly(ctx, [[13, -10.6], [21, -7.6], [23.6, -3.6]]); ctx.stroke(); }
  ctx.restore();
}

// as três voltas da corrente no antebraço: elo de frente (oval) no meio de cada volta, com tinta, ferro e fio de luz
function crcArmCoils(ctx, el, hand, s) {
  const L = Math.hypot(hand[0] - el[0], hand[1] - el[1]) || 1, ux = (hand[0] - el[0]) / L, uy = (hand[1] - el[1]) / L;
  const w = crcSide(el, hand, 9.2 * s), slant = 4.2 * s;
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const u of [0.22, 0.44, 0.66]) {
    const m = crcMix(el, hand, u), a = [m[0] + w[0] - ux * slant, m[1] + w[1] - uy * slant], b = [m[0] - w[0] + ux * slant, m[1] - w[1] + uy * slant];
    const ang = Math.atan2(b[1] - a[1], b[0] - a[0]), half = Math.hypot(b[0] - a[0], b[1] - a[1]) / 2;
    // os dois elos de perfil nas bordas e o elo de frente no meio
    for (const [col, lw] of [[CRC_INK, 6 * s], [CRC_IRON_MID, 3.4 * s]]) {
      ctx.strokeStyle = col; ctx.lineWidth = lw;
      poly(ctx, [a, crcMix(a, b, 0.24)]); ctx.stroke();
      poly(ctx, [crcMix(a, b, 0.76), b]); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(m[0], m[1], half * 0.42, 3.6 * s, ang, 0, TAU); ctx.stroke();
    }
    ctx.strokeStyle = CRC_RIM; ctx.lineWidth = 1.4 * s;
    ctx.beginPath(); ctx.ellipse(m[0], m[1], half * 0.42, 3.6 * s, ang, Math.PI * 1.05, Math.PI * 1.75); ctx.stroke();
    poly(ctx, [[a[0] - w[0] * 0.1, a[1] - w[1] * 0.1 - 1.2 * s], crcMix(a, b, 0.2)]); ctx.stroke();
  }
  ctx.restore();
}

// ---------- braço: pele de cinza no alto, bracelete de ferro no antebraço, manilha e a luva ----------
function crcArm(ctx, sh, el, hand, s, back, front, ex, stub) {
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = CRC_INK; ctx.lineWidth = 16 * s; poly(ctx, [sh, el, hand]); ctx.stroke();
  ctx.strokeStyle = back ? '#35312f' : CRC_SKIN; ctx.lineWidth = 11.4 * s; poly(ctx, [crcMix(sh, el, 0.45), el]); ctx.stroke();
  // cicatriz de queimado no pedaço de braço à mostra
  if (!back) { ctx.strokeStyle = 'rgba(40,34,32,0.6)'; ctx.lineWidth = 1.3; const a = crcMix(sh, el, 0.66), b = crcMix(sh, el, 0.92), w = crcSide(sh, el, 3 * s); poly(ctx, [[a[0] + w[0], a[1] + w[1]], [b[0] - w[0], b[1] - w[1]]]); ctx.stroke(); }
  // a manga curta de couro grosso, do ombro ao meio do braço, com a barra pespontada
  const sl = crcRibbon([sh, crcMix(sh, el, back ? 0.4 : 0.3), crcMix(sh, el, back ? 0.8 : 0.6)], 17.5 * s, 15.5 * s, 1.2 * s);
  crcFill(ctx, sl.outline, back ? CRC_LEATHER_DEEP : CRC_LEATHER, CRC_INK, 1.6);
  if (!back) {
    crcRim(ctx, [crcMix(sl.L[0], sl.R[0], 0.16), crcMix(sl.L[1], sl.R[1], 0.16), crcMix(sl.L[2], sl.R[2], 0.16)], s, CRC_LEATHER_RIM_RGB, 0.9);
    ctx.strokeStyle = 'rgba(199,154,58,0.5)'; ctx.lineWidth = 1; ctx.setLineDash([2.4 * s, 2.4 * s]); poly(ctx, [crcMix(sl.L[2], sl.L[1], 0.2), crcMix(sl.R[2], sl.R[1], 0.2)]); ctx.stroke(); ctx.setLineDash([]);
  }
  const f0 = crcMix(el, hand, 0.08), f1 = crcMix(el, hand, 0.8);
  const br = crcRibbon([f0, crcMix(f0, f1, 0.5), f1], 15 * s, 13 * s, 1.6 * s);
  crcFill(ctx, br.outline, back ? '#141418' : CRC_IRON, CRC_INK, 1.7);
  if (!back) {
    crcRim(ctx, [crcMix(br.L[0], br.R[0], 0.16), crcMix(br.L[2], br.R[2], 0.16)], s, CRC_RIM_RGB, 0.9);
    ctx.strokeStyle = 'rgba(122,59,30,0.8)'; ctx.lineWidth = 2; poly(ctx, [crcMix(br.L[1], br.R[1], 0.7), crcMix(br.L[2], br.R[2], 0.8)]); ctx.stroke();
  }
  // braço da frente: a corrente do gancho dá três voltas no antebraço. Cada volta é uma faixa inclinada de elos grandes
  // que atravessa o bracelete (a parte de trás da volta fica escondida), com folga entre uma e outra
  if (front) crcArmCoils(ctx, el, hand, s);
  // a manilha do pulso (mais grossa que o bracelete) e a luva
  const m0 = crcMix(el, hand, 0.8), m1 = crcMix(el, hand, 0.94), mw = crcSide(el, hand, 9.4 * s);
  crcFill(ctx, [[m0[0] + mw[0], m0[1] + mw[1]], [m1[0] + mw[0], m1[1] + mw[1]], [m1[0] - mw[0], m1[1] - mw[1]], [m0[0] - mw[0], m0[1] - mw[1]]], back ? '#18181c' : CRC_IRON_MID, CRC_INK, 1.6);
  if (!back) { ctx.strokeStyle = CRC_IRON_HI; ctx.lineWidth = 1.1; poly(ctx, [[m0[0] + mw[0] * 0.75, m0[1] + mw[1] * 0.75], [m1[0] + mw[0] * 0.75, m1[1] + mw[1] * 0.75]]); ctx.stroke(); crcRivet(ctx, crcMix(m0, m1, 0.5), 1.2 * s); }
  crcStub(ctx, stub, s);
  const hx = hand[0] - el[0], hy = hand[1] - el[1], hl = Math.hypot(hx, hy) || 1;
  ctx.fillStyle = back ? '#1a0d08' : '#2c1610'; circle(ctx, hand[0] + hx / hl * 2.5 * s, hand[1] + hy / hl * 2.5 * s, 6.4 * s); ctx.fill();
  ctx.strokeStyle = CRC_INK; ctx.lineWidth = 1.7; ctx.stroke();
  if (!back) { ctx.strokeStyle = 'rgba(11,10,12,0.6)'; ctx.lineWidth = 1; const w = crcSide(el, hand, 3.4 * s); for (const k of [-1, 0, 1]) { const c = [hand[0] + hx / hl * 5 * s + w[0] * k, hand[1] + hy / hl * 5 * s + w[1] * k]; poly(ctx, [c, [c[0] + hx / hl * 3.6 * s, c[1] + hy / hl * 3.6 * s]]); ctx.stroke(); } }
}

// ---------- tiras de couro (pano com física): saiote, correias do arreio e o avental ----------
const crcCloth = (view, kind) => (view.cloths || []).find(c => c.cfg.crc === kind);
function crcStraps(ctx, view, cl, s, tip) {
  if (!cl || !cl.ready) return;
  const sx = view.shakeX || 0;
  for (let c = 0; c < cl.cols; c++) {
    const pts = catmullPts(cl.column(c, sx), 2);
    if (pts.length < 2) continue;
    const rb = crcRibbon(pts, (tip ? 9.5 : 6.5) * s, (tip ? 8 : 5.5) * s);
    crcFill(ctx, rb.outline, c % 2 ? CRC_LEATHER_DEEP : CRC_LEATHER, CRC_INK, 1.5);
    ctx.strokeStyle = 'rgba(90,47,31,0.9)'; ctx.lineWidth = 1; poly(ctx, rb.L.slice(1, -1)); ctx.stroke();
    const e = pts[pts.length - 1], d = pts[pts.length - 2];
    if (tip) {
      // ponteira de ferro em cada tira do saiote
      const w = crcSide(d, e, 4.6 * s), ux = (e[0] - d[0]), uy = (e[1] - d[1]), ul = Math.hypot(ux, uy) || 1;
      crcFill(ctx, [[d[0] + w[0], d[1] + w[1]], [e[0] + w[0], e[1] + w[1]], [e[0] + ux / ul * 5 * s, e[1] + uy / ul * 5 * s], [e[0] - w[0], e[1] - w[1]], [d[0] - w[0], d[1] - w[1]]], CRC_IRON, CRC_INK, 1.3);
      ctx.strokeStyle = CRC_IRON_HI; ctx.lineWidth = 0.9; poly(ctx, [[d[0] + w[0] * 0.6, d[1] + w[1] * 0.6], [e[0] + w[0] * 0.6, e[1] + w[1] * 0.6]]); ctx.stroke();
    } else { ctx.fillStyle = CRC_IRON_HI; circle(ctx, e[0], e[1], 1.8 * s); ctx.fill(); ctx.strokeStyle = CRC_INK; ctx.lineWidth = 1.1; ctx.stroke(); }
  }
}
function crcApron(ctx, view, cl, s) {
  if (!cl || !cl.ready) return;
  const sx = view.shakeX || 0, A = catmullPts(cl.column(0, sx), 2), B = catmullPts(cl.column(cl.cols - 1, sx), 2), Cm = catmullPts(cl.column((cl.cols - 1) >> 1, sx), 2);
  if (A.length < 2 || B.length < 2) return;
  const top = crcMix(A[0], B[0], 0.5), hem = Cm[Cm.length - 1];
  const g = ctx.createLinearGradient(top[0], top[1], hem[0], hem[1]);
  g.addColorStop(0, CRC_LEATHER_HI); g.addColorStop(0.3, CRC_LEATHER); g.addColorStop(1, CRC_LEATHER_DEEP);
  // a barra é roída: o meio fica mais comprido
  const outline = A.concat([[lerp(A[A.length - 1][0], hem[0], 0.5), lerp(A[A.length - 1][1], hem[1], 0.5) + 3 * s], [hem[0], hem[1] + 2 * s], [lerp(B[B.length - 1][0], hem[0], 0.5), lerp(B[B.length - 1][1], hem[1], 0.5) + 4 * s]], B.slice().reverse());
  ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  crcFill(ctx, outline, g, CRC_INK, 2);
  ctx.save(); poly(ctx, outline); ctx.closePath(); ctx.clip();
  // marcas de queimado e a dobra do meio
  ctx.fillStyle = 'rgba(11,10,12,0.42)';
  for (const [u, k] of [[0.42, 0.34], [0.78, 0.5]]) { const i = Math.round(u * (Cm.length - 1)), p = Cm[i]; ctx.beginPath(); ctx.ellipse(p[0] + (k - 0.4) * 8 * s, p[1], 7 * s, 4.6 * s, 0.5, 0, TAU); ctx.fill(); }
  ctx.strokeStyle = 'rgba(11,10,12,0.5)'; ctx.lineWidth = 1.3; poly(ctx, Cm.slice(1)); ctx.stroke();
  ctx.restore();
  // o pesponto dos dois lados e o fio de luz do lado da frente
  ctx.setLineDash([3 * s, 3 * s]); ctx.strokeStyle = 'rgba(199,154,58,0.5)'; ctx.lineWidth = 1;
  for (const side of [A, B]) { poly(ctx, side.map((p, i) => crcMix(p, Cm[Math.min(i, Cm.length - 1)], 0.2))); ctx.stroke(); }
  ctx.setLineDash([]);
  crcRim(ctx, B.slice(0, Math.ceil(B.length * 0.85)).map((p, i) => crcMix(p, Cm[Math.min(i, Cm.length - 1)], 0.1)), s, CRC_LEATHER_RIM_RGB, 1);
  crcRim(ctx, A.slice(0, Math.ceil(A.length * 0.7)).map((p, i) => crcMix(p, Cm[Math.min(i, Cm.length - 1)], 0.1)), s, CRC_LEATHER_RIM_RGB, 0.6);
  ctx.restore();
}

// ---------- tronco: gibão de couro queimado, peitilho do avental, arreio de ferro com rebites e o cinturão ----------
function crcTorso(ctx, S, fr, ex) {
  const s = S.R.s, T = fr.T, tw = S.R.tw * 1.06, ka = fr.fa;
  const at = (a, b) => [S.hip[0] + fr.ux * a + fr.nx * b * ka, S.hip[1] + fr.uy * a + fr.ny * b * ka];
  // corcunda nas costas, peito fundo
  const body = [at(T * 1.04, -tw * 0.5), at(T * 0.98, -tw * 0.92), at(T * 0.72, -tw * 1.04), at(T * 0.4, -tw * 0.86), at(T * 0.12, -tw * 0.7), at(-6 * s, -tw * 0.72),
    at(-6 * s, tw * 0.68), at(T * 0.2, tw * 0.62), at(T * 0.56, tw * 0.74), at(T * 0.86, tw * 0.68), at(T * 1.04, tw * 0.36)];
  crcFill(ctx, body, CRC_LEATHER_DEEP, null);
  ctx.save(); poly(ctx, body); ctx.closePath(); ctx.clip();
  // as costas mais claras (a luz vem de trás e de cima) e o peitilho do avental
  crcFill(ctx, [at(T * 1.1, -tw * 1.2), at(T * 1.1, -tw * 0.3), at(T * 0.3, -tw * 0.42), at(T * 0.1, -tw * 1.2)], '#30170f', null);
  crcFill(ctx, [at(T * 0.94, tw * 0.1), at(T * 0.9, tw * 0.9), at(-8 * s, tw * 0.9), at(-8 * s, tw * 0.06)], CRC_LEATHER, null);
  ctx.strokeStyle = 'rgba(199,154,58,0.45)'; ctx.lineWidth = 1; ctx.setLineDash([3 * s, 3 * s]); poly(ctx, [at(T * 0.9, tw * 0.2), at(0, tw * 0.16)]); ctx.stroke(); ctx.setLineDash([]);
  // queimado no couro
  ctx.fillStyle = 'rgba(11,10,12,0.4)';
  for (const [a, b, r] of [[0.55, 0.44, 7], [0.28, -0.3, 6]]) { const p = at(T * a, tw * b); ctx.beginPath(); ctx.ellipse(p[0], p[1], r * s, r * 0.6 * s, 0.6, 0, TAU); ctx.fill(); }
  ctx.restore();
  crcFill(ctx, body, null, CRC_INK, 2);
  // o arreio: duas correias de ferro em X, da ombreira ao cinturão, com rebites
  for (const [p0, p1] of [[at(T * 0.98, -tw * 0.7), at(8 * s, tw * 0.56)], [at(T * 0.94, tw * 0.5), at(8 * s, -tw * 0.56)]]) {
    crcIronBand(ctx, p0, p1, 5.4 * s, 1);
    for (const u of [0.25, 0.5, 0.75]) crcRivet(ctx, crcMix(p0, p1, u), 1.1 * s);
  }
  // o fio de luz das costas
  crcRim(ctx, [at(T * 0.98, -tw * 0.58), at(T * 0.94, -tw * 0.84), at(T * 0.72, -tw * 0.95), at(T * 0.42, -tw * 0.78), at(T * 0.14, -tw * 0.62)], s, CRC_LEATHER_RIM_RGB, 1.1);
  // cinturão: ferro largo com a chapa da fechadura e a argola de onde sai o grilhão
  const belt = [at(13 * s, -tw * 0.78), at(13 * s, tw * 0.74), at(-3 * s, tw * 0.72), at(-3 * s, -tw * 0.76)];
  crcFill(ctx, belt, CRC_IRON, CRC_INK, 1.8);
  ctx.strokeStyle = CRC_RIM; ctx.lineWidth = 1.8; poly(ctx, [at(11 * s, -tw * 0.7), at(11 * s, tw * 0.66)]); ctx.stroke();
  ctx.fillStyle = 'rgba(122,59,30,0.8)'; const ru = at(3 * s, -tw * 0.3); ctx.beginPath(); ctx.ellipse(ru[0], ru[1], 5 * s, 2.6 * s, 0.2, 0, TAU); ctx.fill();
  for (const b of [-0.56, -0.1, 0.36]) crcRivet(ctx, at(5 * s, tw * b), 1.2 * s);
  const plate = at(5 * s, tw * 0.5);
  crcFill(ctx, [at(11 * s, tw * 0.3), at(11 * s, tw * 0.7), at(-1 * s, tw * 0.7), at(-1 * s, tw * 0.3)], CRC_IRON_MID, CRC_INK, 1.2);
  // o buraco da fechadura (carvão aceso se a prisão está trancada)
  const lock = ex && ex.F && ex.F.crcLock;
  ctx.fillStyle = lock ? CRC_EMBER : CRC_INK; circle(ctx, plate[0], plate[1] - 1 * s, 1.9 * s); ctx.fill();
  ctx.fillRect(plate[0] - 0.8 * s, plate[1], 1.6 * s, 3.4 * s);
  if (lock) crcGlow(ctx, plate, 14 * s, 0.8, CRC_EMBER_RGB);
}
// a argola do cinturão (fica por cima do avental)
function crcRingDraw(ctx, ex, s, on) {
  if (!ex || !ex.ring) return;
  const p = ex.ring;
  ctx.strokeStyle = CRC_INK; ctx.lineWidth = 5.2 * s; circle(ctx, p[0], p[1] + 4 * s, 5.4 * s); ctx.stroke();
  ctx.strokeStyle = on ? CRC_IRON_HI : CRC_IRON_MID; ctx.lineWidth = 2.6 * s; ctx.stroke();
}

// ---------- ombreira-dobradiça (portão de cela), pescoço de ganso e a lanterna de ronda ----------
function crcPad(ctx, S, fr, s) {
  const p = crcPadAt(S, fr), ang = Math.atan2(fr.ny, fr.nx) * 1 + (fr.f > 0 ? 0 : Math.PI);
  ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(ang * 0 + Math.atan2(fr.uy, fr.ux) + Math.PI / 2); ctx.scale(fr.f * s, s);
  // a folha da dobradiça: chapa comprida com três gomos e o pino
  crcFill(ctx, [[-17, -7], [12, -9], [15, -2], [12, 6], [-17, 5], [-20, -1]], CRC_IRON, CRC_INK, 2);
  ctx.strokeStyle = CRC_RIM; ctx.lineWidth = 2; poly(ctx, [[-15, -5], [10, -7]]); ctx.stroke();
  for (const x of [-12, -3, 6]) { crcFill(ctx, [[x - 3.4, -11], [x + 3.4, -11], [x + 3.4, -5], [x - 3.4, -5]], CRC_IRON_MID, CRC_INK, 1.3); }
  ctx.strokeStyle = CRC_INK; ctx.lineWidth = 2.2; poly(ctx, [[-17, -8.4], [11, -8.4]]); ctx.stroke();
  ctx.fillStyle = 'rgba(122,59,30,0.85)'; ctx.beginPath(); ctx.ellipse(4, 1, 6, 2.6, 0.2, 0, TAU); ctx.fill();
  for (const x of [-13, -4, 8]) crcRivet(ctx, [x, 1], 1.3);
  ctx.restore();
}
function crcLantern(ctx, S, fr, ex, s) {
  if (!ex || !ex.lampAt || !ex.gooseTip) return;
  const base = crcPadAt(S, fr), tip = ex.gooseTip, door = ex.door, t = ex.t;
  // o pescoço de ganso: sobe da ombreira e dobra para trás, com o ganchinho na ponta
  const c1 = [base[0] - fr.f * 2 * s, base[1] - 34 * s], c2 = [tip[0] + fr.f * 14 * s, tip[1] - 18 * s];
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const [col, w] of [[CRC_INK, 7.4 * s], [CRC_IRON, 4.4 * s]]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(base[0], base[1]); ctx.bezierCurveTo(c1[0], c1[1], c2[0], c2[1], tip[0], tip[1]); ctx.stroke(); }
  ctx.strokeStyle = CRC_RIM; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(base[0] - fr.f * 1.4 * s, base[1] - 6 * s); ctx.quadraticCurveTo(c1[0] - fr.f * 1.6 * s, c1[1] + 6 * s, lerp(c1[0], c2[0], 0.5) - fr.f * 1.4 * s, lerp(c1[1], c2[1], 0.5) - 3 * s); ctx.stroke();
  crcLinks(ctx, ex.lamp.pts, s, { link: 5.6, w: 2.4 });
  // o corpo da lanterna: gira com o balanço da correntinha
  const pts = ex.lamp.pts, a = pts[CRC_LAMP_N - 2], b = pts[CRC_LAMP_N - 1], ang = Math.atan2(b[1] - a[1], b[0] - a[0]) - Math.PI / 2;
  const cx = ex.lampAt[0], cy = ex.lampAt[1];
  crcGlow(ctx, [cx, cy], (30 + door * 46) * s, 0.5 + door * 0.5);
  ctx.translate(b[0], b[1]); ctx.rotate(clamp(ang, -0.7, 0.7)); ctx.scale(fr.f * s, s);
  // argola, tampa em telhado, o vidro fumê, as quatro hastes e o fundo
  ctx.strokeStyle = CRC_INK; ctx.lineWidth = 3; circle(ctx, 0, 2, 3); ctx.stroke();
  crcFill(ctx, [[-4, 4], [4, 4], [11, 10], [-11, 10]], CRC_IRON, CRC_INK, 1.6);
  ctx.strokeStyle = CRC_IRON_HI; ctx.lineWidth = 1; poly(ctx, [[-3, 5.4], [-9, 9]]); ctx.stroke();
  const g = ctx.createLinearGradient(-9, 10, 9, 30);
  g.addColorStop(0, `rgba(${CRC_GLASS_RGB},${0.5 + door * 0.4})`); g.addColorStop(1, `rgba(120,96,60,${0.62 + door * 0.3})`);
  crcFill(ctx, [[-9, 10], [9, 10], [8, 30], [-8, 30]], g, CRC_INK, 1.6);
  // o pavio de carvão e a chama pálida, deitada para o lado do rival
  const lean = ex.flame.a * 7 * fr.f, fl = 1 + Math.sin(t * 0.5) * 0.12 + door * 0.5;
  ctx.fillStyle = `rgba(255,240,200,${0.85})`; ctx.beginPath(); ctx.moveTo(-3, 27); ctx.quadraticCurveTo(-4 + lean * 0.4, 20, lean, 27 - 12 * fl); ctx.quadraticCurveTo(4 + lean * 0.4, 20, 3, 27); ctx.closePath(); ctx.fill();
  ctx.fillStyle = CRC_EMBER; ctx.beginPath(); ctx.ellipse(0, 27.4, 2.6, 1.6, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = CRC_INK; ctx.lineWidth = 1.5; for (const x of [-9, -3, 3, 9]) { poly(ctx, [[x, 10], [x * 0.9, 30]]); ctx.stroke(); }
  crcFill(ctx, [[-10, 30], [10, 30], [7, 34.5], [-7, 34.5]], CRC_IRON, CRC_INK, 1.6);
  ctx.strokeStyle = CRC_IRON_HI; ctx.lineWidth = 1; poly(ctx, [[-8, 31.4], [6, 31.4]]); ctx.stroke();
  // a portinhola (do lado do rosto): fechada, uma chapa; aberta, gira para fora e a luz sai
  const da = door * 1.5;
  ctx.save(); ctx.translate(9, 11); ctx.rotate(-da);
  crcFill(ctx, [[0, 0], [2.4, 0], [2.4, 18], [0, 18]], CRC_IRON_MID, CRC_INK, 1.2);
  ctx.fillStyle = CRC_BRASS; circle(ctx, 1.2, 9, 1.1); ctx.fill();
  ctx.restore();
  if (door > 0.08) { ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(${CRC_GLASS_RGB},${0.35 * door})`; ctx.beginPath(); ctx.moveTo(9, 12); ctx.lineTo(60, 2 - door * 14); ctx.lineTo(60, 38 + door * 14); ctx.lineTo(9, 29); ctx.closePath(); ctx.fill(); }
  ctx.restore();
}

// ---------- a cabeça dentro da gaiola-capacete ----------
function crcHead(ctx, S, ex) {
  const hr = S.R.hr, c = S.head, f = Math.sign(S.face) || 1, s = S.R.s;
  let ux = c[0] - S.neck[0], uy = c[1] - S.neck[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  // a gaiola atrasa nas viradas e chacoalha quando ele apanha
  const lag = ex ? clamp(ex.cage.a * 0.1, -0.22, 0.22) : 0, ca = Math.cos(lag), sa = Math.sin(lag);
  const gx = ux * ca - uy * sa, gy = ux * sa + uy * ca, nx = -uy * f, ny = ux * f, gnx = -gy * f, gny = gx * f;
  const at = (a, b) => [c[0] + ux * a * hr + nx * b * hr, c[1] + uy * a * hr + ny * b * hr];
  const cg = (a, b) => [c[0] + gx * a * hr + gnx * b * hr, c[1] + gy * a * hr + gny * b * hr];
  const W = 1.06, TOP = 1.18, BOT = -1.0;
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  // o fundo da gaiola (as barras de trás, na sombra)
  crcFill(ctx, [cg(TOP, -W), cg(TOP, W), cg(BOT, W), cg(BOT, -W)], 'rgba(11,10,12,0.5)', null);
  ctx.strokeStyle = '#111114'; ctx.lineWidth = 2.6 * s;
  for (const b of [-0.72, -0.24, 0.24, 0.72]) { poly(ctx, [cg(BOT, b * W), cg(TOP, b * W)]); ctx.stroke(); }
  // o pescoço e o rosto queimado: pele de cinza com manchas de carvão e a boca costurada
  ctx.strokeStyle = CRC_INK; ctx.lineWidth = 11 * s; poly(ctx, [S.neck, crcMix(S.neck, c, 0.5)]); ctx.stroke();
  ctx.strokeStyle = CRC_SKIN_DEEP; ctx.lineWidth = 7.4 * s; poly(ctx, [S.neck, crcMix(S.neck, c, 0.5)]); ctx.stroke();
  ctx.fillStyle = CRC_SKIN; circle(ctx, c[0], c[1], hr * 0.84); ctx.fill();
  ctx.strokeStyle = CRC_INK; ctx.lineWidth = 1.8; ctx.stroke();
  ctx.save(); circle(ctx, c[0], c[1], hr * 0.84); ctx.clip();
  ctx.fillStyle = CRC_SKIN_DEEP;
  const sh0 = at(0.1, -0.6); ctx.beginPath(); ctx.ellipse(sh0[0], sh0[1], hr * 0.6, hr * 0.9, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = 'rgba(30,24,22,0.75)';
  for (const [a, b, r] of [[0.5, 0.2, 0.3], [-0.42, 0.5, 0.26], [0.0, -0.1, 0.2]]) { const p = at(a, b); circle(ctx, p[0], p[1], hr * r); ctx.fill(); }
  ctx.restore();
  // os dois olhos acesos (carvão) sob a sombra da testa, e a boca costurada
  const e1 = at(0.12, 0.3), e2 = at(0.12, 0.66);
  ctx.fillStyle = CRC_INK; for (const e of [e1, e2]) { ctx.beginPath(); ctx.ellipse(e[0], e[1], hr * 0.2, hr * 0.15, Math.atan2(ny, nx), 0, TAU); ctx.fill(); }
  const heat = ex ? 0.75 + 0.25 * Math.sin(ex.t * 0.11) : 1;
  ctx.fillStyle = CRC_EMBER; for (const e of [e1, e2]) { circle(ctx, e[0], e[1], hr * 0.105); ctx.fill(); }
  ctx.fillStyle = '#ffd9a8'; for (const e of [e1, e2]) { circle(ctx, e[0] + nx * hr * 0.03, e[1] + ny * hr * 0.03, hr * 0.04); ctx.fill(); }
  crcGlow(ctx, crcMix(e1, e2, 0.5), hr * 0.62, 0.7 * heat, CRC_EMBER_RGB);
  ctx.strokeStyle = CRC_INK; ctx.lineWidth = 1.5; poly(ctx, [at(-0.42, 0.34), at(-0.4, 0.78)]); ctx.stroke();
  ctx.lineWidth = 1; for (const b of [0.44, 0.58, 0.7]) { poly(ctx, [at(-0.34, b), at(-0.5, b)]); ctx.stroke(); }
  // as barras da frente: cinco, de ferro, com tinta e fio de luz; uma cinta na altura do queixo
  const bars = [-1, -0.5, 0, 0.5, 1];
  for (const [col, w] of [[CRC_INK, 5 * s], [CRC_IRON, 3 * s]]) {
    ctx.strokeStyle = col; ctx.lineWidth = w;
    for (const b of bars) { poly(ctx, [cg(BOT, b * W), cg(TOP, b * W)]); ctx.stroke(); }
    poly(ctx, [cg(-0.52, -W), cg(-0.52, W)]); ctx.stroke();
  }
  ctx.strokeStyle = CRC_RIM; ctx.lineWidth = 1.3;
  for (const b of bars) { poly(ctx, [cg(-0.3, b * W - 0.035), cg(TOP - 0.1, b * W - 0.035)]); ctx.stroke(); }
  // topo chato (chapa grossa com rebites e a alça) e a base
  crcFill(ctx, [cg(TOP + 0.22, -W - 0.14), cg(TOP + 0.22, W + 0.14), cg(TOP - 0.04, W + 0.14), cg(TOP - 0.04, -W - 0.14)], CRC_IRON, CRC_INK, 2);
  crcRim(ctx, [cg(TOP + 0.17, -W - 0.06), cg(TOP + 0.17, W * 0.8)], s, CRC_RIM_RGB, 0.9);
  for (const b of [-0.8, 0, 0.8]) crcRivet(ctx, cg(TOP + 0.08, b * W), 1.2 * s);
  const h0 = cg(TOP + 0.22, -0.3), h1 = cg(TOP + 0.56, 0), h2 = cg(TOP + 0.22, 0.3);
  ctx.strokeStyle = CRC_INK; ctx.lineWidth = 4.4 * s; ctx.beginPath(); ctx.moveTo(h0[0], h0[1]); ctx.quadraticCurveTo(h1[0], h1[1], h2[0], h2[1]); ctx.stroke();
  ctx.strokeStyle = CRC_IRON_MID; ctx.lineWidth = 2 * s; ctx.stroke();
  crcFill(ctx, [cg(BOT + 0.06, -W - 0.1), cg(BOT + 0.06, W + 0.1), cg(BOT - 0.16, W + 0.1), cg(BOT - 0.16, -W - 0.1)], CRC_IRON, CRC_INK, 1.8);
  ctx.fillStyle = 'rgba(122,59,30,0.85)'; const r0 = cg(BOT - 0.05, -0.5); ctx.beginPath(); ctx.ellipse(r0[0], r0[1], hr * 0.3, hr * 0.07, Math.atan2(gny, gnx), 0, TAU); ctx.fill();
  // o cadeadinho da gaiola, na nuca
  const lk = cg(-0.2, -W - 0.16);
  crcFill(ctx, [[lk[0] - 3.6 * s, lk[1] - 2 * s], [lk[0] + 3.6 * s, lk[1] - 2 * s], [lk[0] + 3.6 * s, lk[1] + 5 * s], [lk[0] - 3.6 * s, lk[1] + 5 * s]], CRC_BRASS_DEEP, CRC_INK, 1.2);
  ctx.strokeStyle = CRC_INK; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(lk[0], lk[1] - 2 * s, 2.4 * s, Math.PI, 0); ctx.stroke();
  ctx.restore();
}

// ---------- o molho de chaves: aro de latão e três chaves grandes ----------
function crcKeyShape(ctx, len, s, tilt) {
  // desenhada para baixo a partir do aro: argola, haste e o palhetão de dois dentes
  ctx.rotate(tilt);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const [col, w] of [[CRC_INK, 5.2 * s], [CRC_BRASS, 2.8 * s]]) {
    ctx.strokeStyle = col; ctx.lineWidth = w;
    circle(ctx, 0, 4.6 * s, 4.2 * s); ctx.stroke();
    poly(ctx, [[0, 8.8 * s], [0, len]]); ctx.stroke();
    poly(ctx, [[0, len - 7 * s], [5.4 * s, len - 7 * s], [5.4 * s, len - 4.2 * s]]); ctx.stroke();
    poly(ctx, [[0, len - 1.4 * s], [6.4 * s, len - 1.4 * s]]); ctx.stroke();
  }
  ctx.strokeStyle = CRC_BRASS_HI; ctx.lineWidth = 1; poly(ctx, [[-0.9 * s, 10 * s], [-0.9 * s, len - 3 * s]]); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 4.6 * s, 4.2 * s, Math.PI * 1.1, Math.PI * 1.6); ctx.stroke();
}
function crcKeyRing(ctx, S, fr, ex, s) {
  if (!ex || !ex.keyring.ready || ex.keysOut > 0) return;
  const F = ex.F, pts = ex.keyring.pts, top = pts[0], c = pts[CRC_KEYRING_N - 1], n = F && F.crcKeys !== undefined ? clamp(F.crcKeys, 0, 3) : 3, R = 11 * s;
  if (!Number.isFinite(c[0]) || !Number.isFinite(c[1])) return;
  ctx.save(); ctx.lineCap = 'round';
  // a alça de couro do cinto ao aro
  ctx.strokeStyle = CRC_INK; ctx.lineWidth = 4.6 * s; poly(ctx, pts.map(p => [p[0], p[1]])); ctx.stroke();
  ctx.strokeStyle = CRC_LEATHER_HI; ctx.lineWidth = 2.2 * s; ctx.stroke();
  const rc = [c[0], Math.min(-R - 1, c[1] + R * 0.8)];
  // as chaves pendem da parte de baixo do aro (a do meio na frente)
  for (const i of [0, 2, 1]) {
    if (i >= n) continue;
    const a = Math.PI / 2 + (i - 1) * 0.55, p = [rc[0] + Math.cos(a) * R, rc[1] + Math.sin(a) * R];
    ctx.save(); ctx.translate(p[0], p[1]);
    crcKeyShape(ctx, (24 + (i === 1 ? 3 : 0)) * s, s, clamp(ex.keys[i].a, -1.3, 1.3) + (i - 1) * 0.16);
    ctx.restore();
  }
  ctx.strokeStyle = CRC_INK; ctx.lineWidth = 5.6 * s; circle(ctx, rc[0], rc[1], R); ctx.stroke();
  ctx.strokeStyle = CRC_BRASS; ctx.lineWidth = 3 * s; ctx.stroke();
  ctx.strokeStyle = CRC_BRASS_HI; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.arc(rc[0], rc[1], R + 0.6 * s, Math.PI * 1.05, Math.PI * 1.55); ctx.stroke();
  ctx.strokeStyle = CRC_BRASS_DEEP; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(rc[0], rc[1], R - 0.8 * s, Math.PI * 0.1, Math.PI * 0.6); ctx.stroke();
  ctx.restore();
}

// ---------- mariposas de cinza ----------
function crcMoths(ctx, ex, front, s, vis) {
  if (!ex || !ex.moths.ready) return;
  for (const q of ex.moths.items) {
    if ((q.depth >= 0) !== front || !Number.isFinite(q.x) || !Number.isFinite(q.y)) continue;
    const flap = Math.sin(ex.t * 0.9 + q.i * 2.1), w = (5.4 + q.i % 2) * s * (front ? 1 : 0.8), h = w * (0.35 + 0.65 * Math.abs(flap));
    ctx.save(); ctx.globalAlpha = vis * (front ? 1 : 0.7); ctx.translate(q.x, Math.min(-3, q.y)); ctx.rotate(clamp(q.vx * 0.002, -0.6, 0.6));
    crcFill(ctx, [[0, 0], [-w, -h], [-w * 1.1, h * 0.3], [0, 1.4 * s]], `rgba(${CRC_ASH_RGB},0.95)`, CRC_INK, 0.9);
    crcFill(ctx, [[0, 0], [w, -h], [w * 1.1, h * 0.3], [0, 1.4 * s]], 'rgba(176,172,166,0.95)', CRC_INK, 0.9);
    ctx.fillStyle = CRC_INK; ctx.fillRect(-0.7 * s, -1.6 * s, 1.4 * s, 4 * s);
    ctx.restore();
  }
}

// ---------- o leque da bola: setor curvo em volta da mão de trás, cinza de ferro, com um fio frio na borda ----------
function crcFanDraw(ctx, ex, vis, rgb) {
  const q = ex && ex.fan;
  if (!q || q.k <= 0.02) return;
  const N = 14, at = (a, r) => [q.c[0] + Math.cos(a) * r * q.f, q.c[1] + Math.sin(a) * r];
  ctx.save(); ctx.globalAlpha = vis;
  for (let i = 0; i < N; i++) {
    const u0 = i / N, u1 = (i + 1) / N, a = lerp(q.a0, q.a1, u0), b = lerp(q.a0, q.a1, u1), w = u1 * u1 * q.k;
    ctx.fillStyle = `rgba(${rgb},${0.75 * w})`;
    poly(ctx, [at(a, q.r * 0.42), at(a, q.r * 1.06), at(b, q.r * 1.06), at(b, q.r * 0.42)]); ctx.closePath(); ctx.fill();
  }
  ctx.lineCap = 'round';
  for (const [col, w, r] of [[`rgba(${rgb},${0.7 * q.k})`, 8, 0.98], [`rgba(${CRC_COLD_RGB},${0.85 * q.k})`, 3, 1.02]]) {
    ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath();
    for (let i = 0; i <= N; i++) { const u = lerp(0.35, 1, i / N), p = at(lerp(q.a0, q.a1, u), q.r * r); if (i) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); }
    ctx.stroke();
  }
  ctx.restore();
}

// ---------- o sulco da bola no chão (marca de palco: tinta com borda de latão) ----------
function crcGrooveDraw(ctx, ex, vis) {
  if (!ex || !ex.groove.length) return;
  ctx.save(); ctx.lineCap = 'round';
  for (const g of ex.groove) {
    const k = clamp(1 - g.t / CRC_GROOVE_LIFE, 0, 1);
    ctx.globalAlpha = vis * k;
    ctx.strokeStyle = CRC_INK; ctx.lineWidth = 4.6; poly(ctx, [[g.a, 2], [g.b, 2]]); ctx.stroke();
    ctx.strokeStyle = `rgba(${CRC_BRASS_RGB},0.55)`; ctx.lineWidth = 1; poly(ctx, [[g.a, 4.6], [g.b, 4.6]]); ctx.stroke();
  }
  ctx.restore();
}

Object.assign(CRC_DEF.look, {
  attach: crcAttach,
  // atrás do corpo: o sulco, as correias do arreio, o saiote, a lanterna no pescoço de ganso, a bola e as mariposas de trás
  drawBack(ctx, S, view) {
    const vis = S.P[PX.vis], ex = view.extra, s = S.R.s, fr = crcFrame(S);
    crcGrooveDraw(ctx, ex, vis);
    crcFanDraw(ctx, ex, vis, CRC_FAN_RGB);
    ctx.save(); ctx.globalAlpha = vis;
    crcStraps(ctx, view, crcCloth(view, 'strapA'), s, false);
    crcStraps(ctx, view, crcCloth(view, 'strapB'), s, false);
    crcMoths(ctx, ex, false, s, 1);
    crcLantern(ctx, S, fr, ex, s);
    crcBallShape(ctx, S, s, ex);
    ctx.restore();
  },
  // o corpo: braço e perna de trás, saiote, tronco, perna da frente, avental, gargalheira, ombreira e a cabeça na gaiola
  drawBody(ctx, S, view) {
    const vis = S.P[PX.vis], ex = view.extra, s = S.R.s, fr = crcFrame(S);
    ctx.save(); ctx.globalAlpha = vis;
    crcArm(ctx, S.sh, S.eB, S.hB, s, true, false, ex, ex ? ex.stubs[1] : null);
    crcLeg(ctx, S, S.kB, S.fB, s, true, ex, ex ? ex.stubs[3] : null);
    crcStraps(ctx, view, crcCloth(view, 'skirt'), s, true);
    crcTorso(ctx, S, fr, ex);
    crcLeg(ctx, S, S.kF, S.fF, s, false, ex, ex ? ex.stubs[2] : null);
    crcApron(ctx, view, crcCloth(view, 'apron'), s);
    if (ex && ex.collar.ready) crcLinks(ctx, ex.collar.pts, s, { link: 7, w: 2.8 });
    crcRingDraw(ctx, ex, s, ex && ex.bound > 0.5);
    crcPad(ctx, S, fr, s);
    crcHead(ctx, S, ex);
    ctx.restore();
  },
  // na frente: o braço da frente com a corrente enrolada, o gancho, o molho, o grilhão e as mariposas da frente
  drawFront(ctx, S, view, env) {
    const vis = S.P[PX.vis], ex = view.extra, s = S.R.s, fr = crcFrame(S), heat = clamp(S.P[PX.glow], 0, 1);
    ctx.save(); ctx.globalAlpha = vis;
    crcKeyRing(ctx, S, fr, ex, s);
    crcArm(ctx, S.sh, S.eF, S.hF, s, false, true, ex, null);
    crcHookChain(ctx, S, s, ex);
    if (typeof crcShackle === 'function') crcShackle(ctx, S, view, env, s);
    if (heat > 0.3) crcGlow(ctx, S.hF, (16 + heat * 10) * s, heat * 0.4, CRC_COLD_RGB);
    crcMoths(ctx, ex, true, s, 1);
    ctx.restore();
  },
});
