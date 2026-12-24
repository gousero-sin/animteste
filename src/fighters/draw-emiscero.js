// Emiscero: desenho do corpo. Um colosso sereno visto de três quartos: ombros largos, tronco nu azul-acinzentado com a
// ESPIRAL DE CICATRIZ clara girando em volta do OLHO ABERTO NO PEITO (âmbar, pálpebras de verdade); antebraços enrolados em
// corda, um bracelete de bronze; mãos abertas, com os quatro dedos e o polegar; saiote de tiras de couro com placas de
// bronze; canelas enfaixadas e pés descalços. Manto de nuvem num ombro só (o de trás). Cabelo branco comprido atrás da
// cabeça. Rosto calmo, quase triste: olho sem pupila, meio fechado, que clareia com o furacão; barba curta.
// Tinta: contorno #0b1016 grosso, três tons chapados por material, luz só no olho do peito e na espiral.
// A física dos panos fica em draw-emiscero-rig.js; o furacão, em fx/emiscero.js.
'use strict';

const EMS_C = EMS_DEF.look.ems;
const EMS_HALO_INK = 7, EMS_HALO_LIGHT = 11.5;

function emsDFill(ctx, pts, fill, edge, w = 2) {
  poly(ctx, pts); ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = w; ctx.lineJoin = 'round'; ctx.stroke(); }
}
function emsDLine(ctx, pts, col, w) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; poly(ctx, pts); ctx.stroke(); }
function emsDSide(a, b, w) { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; return [-dy / L * w, dx / L * w]; }
// faixa ao longo de uma polilinha com a largura de cada ponto (contorno pronto)
function emsDRibbon(pts, W) {
  const n = pts.length, L = [], R = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], nn = emsDSide(a, b, (typeof W === 'function' ? W(n > 1 ? i / (n - 1) : 0) : W[i]) / 2);
    L.push([pts[i][0] + nn[0], pts[i][1] + nn[1]]); R.push([pts[i][0] - nn[0], pts[i][1] - nn[1]]);
  }
  return { L, R, outline: L.concat(R.slice().reverse()) };
}
function emsDGlow(ctx, p, r, a, rgb = EMS_LIGHT_RGB) {
  if (a < 0.02 || !p) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(p[0], p[1], r * 0.08, p[0], p[1], r);
  g.addColorStop(0, `rgba(${rgb},${0.55 * a})`); g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g; circle(ctx, p[0], p[1], r); ctx.fill();
  ctx.restore();
}
// a luz do lado de cima e de fora: a borda do ribbon que olha para o céu
const emsDTopEdge = rb => { const m = rb.L.length >> 1; return rb.L[m][1] + (rb.L[m][0] - rb.R[m][0]) * 0.001 < rb.R[m][1] ? rb.L : rb.R; };

// ---------- nuvem de tinta: círculos unidos, três tons, e o caracol desenhado por cima ----------
function emsDCloud(ctx, C, curls, ex, flip) {
  ctx.fillStyle = EMS_INK; for (const c of C) { circle(ctx, c[0], c[1], c[2] + 2.6); ctx.fill(); }
  ctx.fillStyle = EMS_C.cloudDeep; for (const c of C) { circle(ctx, c[0], c[1], c[2]); ctx.fill(); }
  ctx.fillStyle = EMS_C.cloud; for (const c of C) { circle(ctx, c[0] - flip * 1.2, c[1] - 2.8, c[2] * 0.88); ctx.fill(); }
  ctx.fillStyle = EMS_C.cloudHi; for (const c of C) { circle(ctx, c[0] - flip * 2, c[1] - c[2] * 0.42, c[2] * 0.46); ctx.fill(); }
  // o caracol de tinta clara (a nuvem de pincel)
  for (const q of curls) {
    const pts = [], sg = q[3] || 1;
    for (let k = 0; k <= 16; k++) { const a = q[4] + sg * k * 0.42, r = q[2] * (1 - k / 19); pts.push([q[0] + Math.cos(a) * r, q[1] + Math.sin(a) * r]); }
    emsDLine(ctx, pts, EMS_INK, 3.4); emsDLine(ctx, pts, EMS_C.wind, 1.5);
  }
  void ex;
}
const EMS_CAPE_R = [13, 15, 15.5, 14, 11.5, 8];
// a parte que desce pelas costas
function emsDCape(ctx, S, ex, fr) {
  const R = ex.cape, s = S.R.s; if (!R.ready) return;
  const C = [], n = R.n;
  for (let i = 0; i < n; i++) {
    const p = R.pts[i], r = EMS_CAPE_R[i] * s, q = i < n - 1 ? R.pts[i + 1] : R.pts[i - 1], w = emsDSide(p, q, 1), sg = w[0] * fr.nx + w[1] * fr.ny > 0 ? -1 : 1;
    C.push([p[0], p[1], r]);
    if (i > 0) C.push([p[0] + w[0] * sg * r * 0.62, p[1] + w[1] * sg * r * 0.62, r * 0.66]);
  }
  const a = R.pts[2], b = R.pts[4], w = R.pts[5];
  emsDCloud(ctx, C, [[a[0] - fr.f * 5 * s, a[1], 9 * s, -fr.f, 0.4], [b[0] - fr.f * 2 * s, b[1], 7 * s, fr.f, 2.4], [w[0], w[1] - 1, 4.4 * s, -fr.f, 0]], ex, fr.f);
}
// a parte que cobre o ombro de trás, na frente do tronco
function emsDMantle(ctx, S, fr, ex) {
  const s = S.R.s, T = fr.T, tw = S.R.tw, b = Math.sin(ex.t * 0.035) * 0.8 * s;
  const C = [[T * 0.74, -tw * 1.08, 11], [T * 0.92, -tw * 0.92, 13], [T * 1.07, -tw * 0.58, 11.5], [T * 1.08, -tw * 0.18, 8.5], [T * 0.92, -tw * 0.46, 11], [T * 0.7, -tw * 0.76, 9.5]]
    .map(([a, n, r]) => { const p = emsDAt(S.hip, fr, a + b, n); return [p[0], p[1], r * s]; });
  const q = emsDAt(S.hip, fr, T * 0.93 + b, -tw * 0.78), q2 = emsDAt(S.hip, fr, T * 1.03 + b, -tw * 0.32);
  emsDCloud(ctx, C, [[q[0], q[1], 9.5 * s, -fr.f, 1.2], [q2[0], q2[1], 5.4 * s, fr.f, 0.2]], ex, fr.f);
}

// ---------- cabelo ----------
function emsDHair(ctx, S, ex) {
  const s = S.R.s;
  for (let i = 1; i >= 0; i--) {
    const R = ex.hair[i]; if (!R.ready) continue;
    const pts = catmullPts(R.pts.map(p => [p[0], p[1]]), 3), W = u => (i ? 15 : 20) * s * (u < 0.35 ? 0.8 + u * 0.7 : 1.05 * (1 - (u - 0.35) / 0.65) + 0.1);
    const rb = emsDRibbon(pts, W);
    emsDFill(ctx, rb.outline, i ? EMS_C.hairDeep : EMS_C.hair, EMS_INK, 2.6);
    // as mechas: fios de tinta que seguem a corda e uma ponta solta
    for (const u of i ? [0.5] : [0.28, 0.52, 0.76]) emsDLine(ctx, pts.map((p, k) => emsDMix(rb.L[k], rb.R[k], u)).slice(2, -2), i ? 'rgba(11,16,22,0.5)' : EMS_C.hairDeep, 1.6 * s);
    const n = pts.length, k = Math.floor(n * 0.62), d = emsDSide(pts[k - 1], pts[k + 1], 1), len = 15 * s, sg = i ? -1 : 1;
    const a = emsDMix(rb.L[k], rb.R[k], i ? 0.95 : 0.05), dir = [d[1], -d[0]];
    const tip = [a[0] + dir[0] * len + d[0] * sg * 8 * s, a[1] + dir[1] * len + d[1] * sg * 8 * s];
    emsDFill(ctx, [emsDMix(rb.L[k - 3], rb.R[k - 3], i ? 0.95 : 0.05), tip, a], i ? EMS_C.hairDeep : EMS_C.hair, EMS_INK, 1.8);
  }
}

// ---------- silhueta: um contorno só, atrás de tudo ----------
function emsDTorsoPts(S, fr) {
  const s = S.R.s, T = fr.T, tw = S.R.tw, at = (a, b) => emsDAt(S.hip, fr, a, b);
  return catmullPts([at(T * 1.05, -tw * 0.4), at(T * 0.99, -tw * 0.98), at(T * 0.8, -tw * 1.12), at(T * 0.52, -tw * 0.88), at(T * 0.2, -tw * 0.68), at(-9 * s, -tw * 0.74),
    at(-10 * s, tw * 0.72), at(T * 0.18, tw * 0.7), at(T * 0.46, tw * 0.84), at(T * 0.7, tw * 1.08), at(T * 0.92, tw * 1.0), at(T * 1.04, tw * 0.46)], 2);
}
function emsDHaloPass(ctx, S, fr, w, style) {
  const s = S.R.s, bone = (pts, width) => { ctx.lineWidth = width + w; poly(ctx, pts); ctx.stroke(); };
  ctx.strokeStyle = style; ctx.fillStyle = style; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const [k, f] of [[S.kB, S.fB], [S.kF, S.fF]]) { bone([S.hip, k], 29 * s); bone([k, emsDMix(k, f, 0.86)], 20 * s); bone([emsDMix(k, f, 0.86), [f[0], Math.min(f[1], -1) - 4 * s]], 14 * s); }
  ctx.lineWidth = w; poly(ctx, emsDTorsoPts(S, fr)); ctx.closePath(); ctx.fill(); ctx.stroke();
  bone([S.sh, S.eB, S.hB], 19 * s); bone([S.sh, S.eF, S.hF], 19 * s);
  ctx.lineWidth = w; ctx.beginPath(); ctx.ellipse(S.head[0], S.head[1], 22 * s, 22 * s, 0, 0, TAU); ctx.fill(); ctx.stroke();
}

// ---------- pernas ----------
function emsDLeg(ctx, S, knee, foot, s, back, ex) {
  const hip = S.hip, f = Math.sign(S.face) || 1, ank = emsDMix(knee, foot, 0.88);
  const skin = back ? EMS_C.skinDeep : EMS_C.skin;
  // a coxa (músculo largo) e a canela
  const th = emsDRibbon([hip, emsDMix(hip, knee, 0.45), knee], [33 * s, 31 * s, 21 * s]);
  const ca = emsDRibbon([knee, emsDMix(knee, ank, 0.35), emsDMix(knee, ank, 0.75), ank], [20 * s, 22 * s, 15 * s, 13 * s]);
  emsDFill(ctx, ca.outline, skin, EMS_INK, 2.2); emsDFill(ctx, th.outline, skin, EMS_INK, 2.2);
  const front = (th.L[1][0] - th.R[1][0]) * f > 0 ? 'L' : 'R', rear = front === 'L' ? 'R' : 'L';
  if (!back) {
    emsDFill(ctx, [th[front][0], th[front][1], th[front][2], emsDMix(th[front][2], th[rear][2], 0.25), emsDMix(th[front][1], th[rear][1], 0.34)], EMS_C.skinHi, null);
    emsDFill(ctx, [th[rear][0], th[rear][1], th[rear][2], emsDMix(th[rear][2], th[front][2], 0.2), emsDMix(th[rear][1], th[front][1], 0.3)], EMS_C.skinDeep, null);
    poly(ctx, th.outline); ctx.closePath(); ctx.strokeStyle = EMS_INK; ctx.lineWidth = 2.2; ctx.stroke();
  }
  // a dobra do joelho
  const kw = emsDSide(hip, knee, 6 * s * (front === 'L' ? 1 : -1));
  emsDLine(ctx, [[knee[0] + kw[0], knee[1] + kw[1] - 3 * s], [knee[0] + kw[0] * 0.2, knee[1] + kw[1] * 0.2 + 3 * s]], 'rgba(11,16,22,0.6)', 1.5);
  // a canela enfaixada: a corda dá quatro voltas, com a placa de bronze na frente
  for (let i = 0; i < 4; i++) {
    const u = 0.42 + i * 0.135, p = emsDMix(knee, ank, u), q = emsDMix(knee, ank, u + 0.07), w = emsDSide(knee, ank, (10.4 - i * 1.0) * s);
    const a = [p[0] + w[0], p[1] + w[1]], b = [q[0] - w[0], q[1] - w[1]];
    emsDLine(ctx, [a, b], EMS_INK, 6.4 * s); emsDLine(ctx, [a, b], back ? EMS_C.leather : EMS_C.rope, 3.8 * s);
  }
  // o pé descalço: calcanhar, peito do pé e dedos
  const up = foot[1] < -4 ? Math.atan2(foot[1] - knee[1], foot[0] - knee[0]) - f * Math.PI / 2 : 0;
  ctx.save(); ctx.translate(foot[0], Math.min(foot[1], -1)); ctx.rotate(up); ctx.scale(f * s, s);
  emsDFill(ctx, [[-7, -13], [-10, -4], [-7, 1], [20, 1], [24, -2], [22.5, -6], [12, -8.5], [5, -14]], skin, EMS_INK, 2);
  if (!back) emsDFill(ctx, [[-4, -11.5], [4, -12], [12, -7.4], [20, -5], [12, -5], [2, -8]], EMS_C.skinHi, null);
  for (const x of [14.5, 17.6, 20.6]) emsDLine(ctx, [[x, 0.6], [x - 0.6, -4]], EMS_INK, 1.1);
  ctx.restore();
}

// ---------- o saiote ----------
function emsDStrip(ctx, R, s, i, back) {
  if (!R.ready) return;
  const pts = R.pts.map(p => [p[0], p[1]]), rb = emsDRibbon(pts, u => (13.5 + 3.5 * u) * s), n = pts.length;
  const e = pts[n - 1], d = pts[n - 2], L = Math.hypot(e[0] - d[0], e[1] - d[1]) || 1, ux = (e[0] - d[0]) / L, uy = (e[1] - d[1]) / L;
  const tip = [e[0] + ux * 8 * s, e[1] + uy * 8 * s];
  emsDFill(ctx, rb.L.concat([tip], rb.R.slice().reverse()), back ? EMS_C.leatherDeep : EMS_C.leather, EMS_INK, 2.4);
  if (!back) emsDLine(ctx, rb.L.map((p, k) => emsDMix(p, rb.R[k], 0.18)), EMS_C.leatherHi, 2 * s);
  // a placa de bronze na ponta e o cravo no meio
  const a = n - 2, bronze = back ? EMS_C.bronzeDeep : EMS_C.bronze;
  const q0 = emsDMix(rb.L[a], rb.L[a + 1], 0.35), q1 = emsDMix(rb.R[a], rb.R[a + 1], 0.35);
  emsDFill(ctx, [q0, rb.L[n - 1], tip, rb.R[n - 1], q1], bronze, EMS_INK, 2);
  if (!back) { emsDFill(ctx, [emsDMix(q0, q1, 0.12), emsDMix(rb.L[n - 1], rb.R[n - 1], 0.12), emsDMix(rb.L[n - 1], tip, 0.6), emsDMix(rb.L[n - 1], rb.R[n - 1], 0.36), emsDMix(q0, q1, 0.36)], EMS_C.bronzeHi, null); }
  const m = emsDMix(pts[0], pts[1], 0.85);
  ctx.fillStyle = EMS_INK; circle(ctx, m[0], m[1], 3.5 * s); ctx.fill(); ctx.fillStyle = back ? EMS_C.bronzeDeep : EMS_C.bronzeHi; circle(ctx, m[0], m[1], 2.1 * s); ctx.fill();
  void i;
}
function emsDBelt(ctx, S, fr) {
  const s = S.R.s, tw = S.R.tw, at = (a, b) => emsDAt(S.hip, fr, a, b);
  const top = [], bot = [];
  for (let k = 0; k <= 6; k++) { const b = -0.88 + k * 0.29, sag = -(1 - (b / 0.9) * (b / 0.9)) * 4 * s; top.push(at(12 * s + sag, b * tw)); bot.push(at(-3 * s + sag, b * tw)); }
  emsDFill(ctx, top.concat(bot.slice().reverse()), EMS_C.leather, EMS_INK, 2.4);
  emsDLine(ctx, top.map((p, k) => emsDMix(p, bot[k], 0.2)), EMS_C.leatherHi, 1.8 * s);
  // o nó de corda que dá a volta (a corda de amarrar barco) e a fivela redonda em espiral
  emsDLine(ctx, top.map((p, k) => emsDMix(p, bot[k], 0.62)), EMS_INK, 6 * s); emsDLine(ctx, top.map((p, k) => emsDMix(p, bot[k], 0.62)), EMS_C.rope, 3.6 * s);
  if (emsDBack(S)) return;
  const c = at(3 * s, tw * 0.34);
  ctx.fillStyle = EMS_INK; circle(ctx, c[0], c[1], 9.6 * s); ctx.fill(); ctx.fillStyle = EMS_C.bronze; circle(ctx, c[0], c[1], 7.6 * s); ctx.fill();
  const sp = []; for (let k = 0; k < 15; k++) { const a = k * 0.62 * fr.f, r = (6.4 - k * 0.4) * s; sp.push([c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r]); }
  emsDLine(ctx, sp, EMS_C.bronzeDeep, 2 * s); emsDLine(ctx, sp.map(p => [p[0] - 0.7, p[1] - 0.8]), EMS_C.bronzeHi, 1);
}

// ---------- o tronco, a espiral e o olho ----------
function emsDSpiral(ctx, c, fr, s, ex, r0, r1, turns, col, w) {
  for (let arm = 0; arm < 2; arm++) {
    const pts = [];
    for (let k = 0; k <= 30; k++) {
      const u = k / 30, a = -ex.spin * fr.f + arm * Math.PI + u * turns * TAU * fr.f, r = lerp(r0, r1, u * (0.6 + 0.4 * u)) * s;
      // achatada: o peito é visto de três quartos
      pts.push(emsDAt(c, fr, Math.sin(a) * r * 1.05, Math.cos(a) * r * 0.86));
    }
    emsDLine(ctx, pts, col, w);
  }
}
function emsDChestEye(ctx, c, fr, s, ex) {
  const open = emsEyeOpen(ex), W = 13.5 * s, H = 8.6 * s * open, at = (a, b) => emsDAt(c, fr, a, b);
  const lid = (sg, h) => { const o = []; for (let k = 0; k <= 10; k++) { const u = k / 10 * 2 - 1; o.push(at(sg * h * (1 - u * u) + u * 1.2 * s, u * W)); } return o; };
  const up = lid(1, H), dn = lid(-1, H * 0.8);
  // a cova escura em volta, para o olho ler de longe
  emsDFill(ctx, lid(1, 12.5 * s).concat(lid(-1, 10.5 * s).reverse()), EMS_C.skinDeep, null);
  if (open > 0.08) {
    emsDGlow(ctx, c, 26 * s, 0.35 + 0.65 * Math.max(ex.glow, ex.flash), EMS_LIGHT_RGB);
    const eye = up.concat(dn.slice().reverse());
    emsDFill(ctx, eye, EMS_C.eyeWhite, null);
    ctx.save(); poly(ctx, eye); ctx.closePath(); ctx.clip();
    const look = clamp(ex.wind * 4, -3, 3) * s * fr.f, i = at(0.4 * s, look), r = 6.8 * s;
    ctx.fillStyle = EMS_INK; circle(ctx, i[0], i[1], r + 1.4 * s); ctx.fill();
    ctx.fillStyle = mixHex(EMS_C.iris, '#ffffff', clamp(ex.glow * 0.5 + ex.flash * 0.4, 0, 0.8)); circle(ctx, i[0], i[1], r); ctx.fill();
    ctx.fillStyle = EMS_INK; circle(ctx, i[0], i[1], (2.9 - ex.glow * 0.9) * s); ctx.fill();
    ctx.fillStyle = '#ffffff'; circle(ctx, i[0] - 2.4 * s, i[1] - 2.8 * s, 1.5 * s); ctx.fill();
    // a sombra da pálpebra de cima
    emsDLine(ctx, up.map(p => [p[0], p[1] + 1.6 * s]), 'rgba(38,48,63,0.5)', 2.6 * s);
    ctx.restore();
  }
  emsDLine(ctx, dn, EMS_INK, 2 * s); emsDLine(ctx, up, EMS_INK, 3.4 * s);
  // a dobra da pálpebra
  emsDLine(ctx, lid(1, H + 4.4 * s).slice(2, 9), 'rgba(11,16,22,0.65)', 1.3 * s);
}
function emsDTorso(ctx, S, fr, ex) {
  const s = S.R.s, T = fr.T, tw = S.R.tw, back = emsDBack(S), at = (a, b) => emsDAt(S.hip, fr, a, b), body = emsDTorsoPts(S, fr);
  emsDFill(ctx, body, EMS_C.skin, null);
  ctx.save(); poly(ctx, body); ctx.closePath(); ctx.clip();
  // três tons chapados: a sombra das costas em curva, a luz do peito e do ombro da frente
  emsDFill(ctx, catmullPts([at(T * 1.15, -tw * 0.3), at(T * 0.8, -tw * 0.5), at(T * 0.45, -tw * 0.34), at(-12 * s, -tw * 0.42), at(-12 * s, -tw * 1.4), at(T * 1.15, -tw * 1.4)], 2), EMS_C.skinDeep, null);
  if (!back) {
    emsDFill(ctx, catmullPts([at(T * 1.02, tw * 0.55), at(T * 0.92, tw * 1.15), at(T * 0.7, tw * 1.2), at(T * 0.56, tw * 0.9), at(T * 0.78, tw * 0.72)], 2), EMS_C.skinHi, null);
    // o peitoral (duas curvas), as costelas e o abdome
    const pec = b => catmullPts([at(T * 0.62, b - tw * 0.52), at(T * 0.48, b - tw * 0.2), at(T * 0.49, b + tw * 0.22), at(T * 0.62, b + tw * 0.5)], 3);
    emsDLine(ctx, pec(tw * 0.68), EMS_INK, 2.2 * s); emsDLine(ctx, pec(-tw * 0.4), 'rgba(11,16,22,0.75)', 1.8 * s);
    emsDLine(ctx, [at(T * 0.4, tw * 0.2), at(T * 0.08, tw * 0.18)], 'rgba(11,16,22,0.7)', 1.7 * s);
    for (const a of [0.34, 0.2]) { emsDLine(ctx, [at(T * a, tw * 0.26), at(T * (a - 0.015), tw * 0.56)], 'rgba(11,16,22,0.6)', 1.5 * s); emsDLine(ctx, [at(T * a, tw * 0.1), at(T * (a - 0.015), -tw * 0.18)], 'rgba(11,16,22,0.5)', 1.4 * s); }
    emsDLine(ctx, [at(T * 0.44, tw * 0.62), at(T * 0.1, tw * 0.54)], 'rgba(134,165,186,0.8)', 1.6 * s);
    const c = at(T * 0.64, tw * 0.02), k = clamp(0.55 + ex.glow * 0.45 + ex.flash * 0.4, 0, 1) * (1 - ex.ko * 0.7);
    emsDSpiral(ctx, c, fr, s, ex, 14, 47, 1.05, EMS_C.skinDeep, 5.6 * s);
    if (ex.glow > 0.1) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; emsDSpiral(ctx, c, fr, s, ex, 14, 47, 1.05, `rgba(${EMS_LIGHT_RGB},${0.4 * ex.glow})`, 8 * s); ctx.restore(); }
    emsDSpiral(ctx, c, fr, s, ex, 14, 47, 1.05, `rgba(${EMS_PALE_RGB},${k})`, 2.8 * s);
  } else {
    // de costas: a coluna, as omoplatas e a cicatriz que dá a volta
    emsDLine(ctx, [at(T * 0.95, 0), at(T * 0.08, 0)], 'rgba(11,16,22,0.7)', 2 * s);
    for (const g of [-1, 1]) emsDLine(ctx, catmullPts([at(T * 0.86, g * tw * 0.3), at(T * 0.7, g * tw * 0.62), at(T * 0.54, g * tw * 0.34)], 3), 'rgba(11,16,22,0.7)', 1.8 * s);
    emsDSpiral(ctx, at(T * 0.5, 0), fr, s, ex, 4, 44, 0.9, `rgba(${EMS_PALE_RGB},0.6)`, 2.6 * s);
  }
  ctx.restore();
  poly(ctx, body); ctx.closePath(); ctx.strokeStyle = EMS_INK; ctx.lineWidth = 2.6; ctx.lineJoin = 'round'; ctx.stroke();
  if (!back) emsDChestEye(ctx, at(T * 0.64, tw * 0.02), fr, s, ex);
}

// ---------- braço e mão ----------
// a mão no referencial do antebraço (x = para a ponta). open 1 = palma aberta, os quatro dedos e o polegar; 0 = punho
function emsDHand(ctx, wrist, fist, s, o) {
  const ang = Math.atan2(fist[1] - wrist[1], fist[0] - wrist[0]), skin = o.back ? EMS_C.skinDeep : EMS_C.skin, hi = o.back ? EMS_C.skin : EMS_C.skinHi;
  ctx.save(); ctx.translate(wrist[0], wrist[1]); ctx.rotate(ang); ctx.scale(s * 1.12, s * 1.12 * (o.f || 1)); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (o.open < 0.45) {
    emsDFill(ctx, [[-3, -8], [8, -9.5], [14, -6], [15, 4], [10.5, 9], [-2, 8]], skin, EMS_INK, 2.4);
    for (const y of [-4.6, -0.4, 3.8]) emsDLine(ctx, [[8.5, y], [14, y + 0.5]], 'rgba(11,16,22,0.8)', 1.4);
    emsDFill(ctx, [[-1, -8], [7, -11.5], [11, -8], [4, -5]], hi, EMS_INK, 1.8);
    ctx.restore(); return;
  }
  // a palma empurra: quanto mais esticado o braço, mais os dedos sobem (o golpe é da base da mão)
  const lift = lerp(-0.3, -1.12, o.ext), P = [[0, -7], [7, -9], [11, -6], [11, 5], [6, 8.5], [-1, 7.5]];
  const finger = (x, y, a, L) => [[x, y], [x + Math.cos(a) * L * 0.55, y + Math.sin(a) * L * 0.55], [x + Math.cos(a + 0.22) * L, y + Math.sin(a + 0.22) * L]];
  const F = [finger(9.5, 3.6, lift + 0.5, 12), finger(10.4, 0.2, lift + 0.24, 14.5), finger(9.6, -3.4, lift, 15), finger(7, -6.4, lift - 0.26, 13)], th = finger(4, 6.4, lift + 1.35, 11.5);
  for (const g of [...F, th]) emsDLine(ctx, g, EMS_INK, 8.2);
  emsDFill(ctx, P, skin, EMS_INK, 3);
  for (const g of F) emsDLine(ctx, g, skin, 5);
  emsDLine(ctx, F[3], hi, 5); emsDLine(ctx, th, hi, 5);
  emsDFill(ctx, P, skin, null);
  // a linha da palma e a espiral na mão
  emsDLine(ctx, [[2.5, 5], [6.5, 1.5], [6.5, -4]], 'rgba(11,16,22,0.55)', 1.4);
  ctx.restore();
}
function emsDArm(ctx, start, elbow, wrist, fist, s, o) {
  const back = o.back, skin = back ? EMS_C.skinDeep : EMS_C.skin;
  const up = emsDRibbon([start, emsDMix(start, elbow, 0.4), elbow], [23 * s, 25 * s, 17 * s]);
  const fo = emsDRibbon([elbow, emsDMix(elbow, wrist, 0.35), wrist], [17 * s, 19.5 * s, 12.5 * s]);
  emsDFill(ctx, fo.outline, skin, EMS_INK, 2.4);
  emsDFill(ctx, up.outline, skin, EMS_INK, 2.4);
  if (!back) {
    const e = emsDTopEdge(up), b = e === up.L ? up.R : up.L;
    emsDFill(ctx, [e[0], e[1], e[2], emsDMix(e[2], b[2], 0.2), emsDMix(e[1], b[1], 0.36), emsDMix(e[0], b[0], 0.3)], EMS_C.skinHi, null);
    emsDFill(ctx, [b[0], b[1], b[2], emsDMix(b[2], e[2], 0.16), emsDMix(b[1], e[1], 0.24)], EMS_C.skinDeep, null);
    poly(ctx, up.outline); ctx.closePath(); ctx.strokeStyle = EMS_INK; ctx.lineWidth = 2.4; ctx.stroke();
  }
  // o ombro redondo por cima da emenda
  if (!back) { ctx.fillStyle = EMS_INK; circle(ctx, start[0], start[1], 13.2 * s); ctx.fill(); ctx.fillStyle = skin; circle(ctx, start[0], start[1], 11.6 * s); ctx.fill(); emsDFill(ctx, emsDRibbon([start, emsDMix(start, elbow, 0.45)], [20 * s, 21 * s]).outline, skin, null); ctx.fillStyle = EMS_C.skinHi; circle(ctx, start[0] + 1.2 * s, start[1] - 3.6 * s, 6.6 * s); ctx.fill(); }
  // o bracelete de bronze no alto do braço
  const a0 = emsDMix(start, elbow, 0.5), a1 = emsDMix(start, elbow, 0.68), w0 = emsDSide(a0, a1, 13.4 * s), w1 = emsDSide(a0, a1, 12 * s);
  const ring = [[a0[0] + w0[0], a0[1] + w0[1]], [a1[0] + w1[0], a1[1] + w1[1]], [a1[0] - w1[0], a1[1] - w1[1]], [a0[0] - w0[0], a0[1] - w0[1]]];
  emsDFill(ctx, ring, back ? EMS_C.bronzeDeep : EMS_C.bronze, EMS_INK, 2);
  if (!back) emsDLine(ctx, [emsDMix(ring[0], ring[1], 0.4), emsDMix(ring[3], ring[2], 0.4)], EMS_C.bronzeHi, 2 * s);
  // o antebraço enrolado em corda
  for (let i = 0; i < 5; i++) {
    const u = 0.3 + i * 0.125, p = emsDMix(elbow, wrist, u), q = emsDMix(elbow, wrist, u + 0.08), w = emsDSide(elbow, wrist, (9.8 - i * 0.7) * s);
    const a = [p[0] + w[0], p[1] + w[1]], b = [q[0] - w[0], q[1] - w[1]];
    emsDLine(ctx, [a, b], EMS_INK, 6 * s); emsDLine(ctx, [a, b], back ? EMS_C.leatherHi : EMS_C.rope, 3.6 * s);
  }
  const ext = clamp((Math.hypot(wrist[0] - start[0], wrist[1] - start[1]) / s - 38) / 22, 0, 1);
  emsDHand(ctx, wrist, fist, s, { back, f: o.f, open: 1 - o.zap, ext });
}

// ---------- a cabeça ----------
function emsDHead(ctx, c, up, f, s, o) {
  const hr = 21.5 * s, ux = up[0], uy = up[1], nx = -uy * f, ny = ux * f, rot = Math.atan2(uy, ux), ex = o.ex;
  const at = (a, b) => [c[0] + ux * a * hr + nx * b * hr, c[1] + uy * a * hr + ny * b * hr];
  const cat = (P, k = 3) => catmullPts(P.map(p => at(p[0], p[1])), k);
  // o crânio e o rosto num contorno só: testa alta, nariz reto, boca fechada, queixo quadrado
  const face = cat([[0.98, 0.1], [0.8, 0.7], [0.5, 0.9], [0.32, 0.9], [0.14, 1.02], [-0.08, 1.2], [-0.16, 1.02], [-0.28, 1.0], [-0.36, 1.04], [-0.46, 0.96], [-0.62, 1.0], [-0.86, 0.8], [-0.94, 0.42], [-0.74, 0.0], [-0.34, -0.4], [0.4, -0.6], [0.86, -0.42]]);
  const skull = () => { ctx.beginPath(); ctx.ellipse(c[0], c[1], hr * 1.02, hr * 1.0, rot, 0, TAU); };
  ctx.strokeStyle = EMS_INK; ctx.lineWidth = 5; ctx.lineJoin = 'round';
  skull(); ctx.stroke(); poly(ctx, face); ctx.closePath(); ctx.stroke();
  ctx.fillStyle = o.back ? EMS_C.hair : EMS_C.skin; skull(); ctx.fill(); ctx.fillStyle = EMS_C.skin; poly(ctx, face); ctx.closePath(); ctx.fill();
  if (o.back) {
    // de costas: só o cabelo
    ctx.fillStyle = EMS_C.hair; skull(); ctx.fill();
    for (const b of [-0.5, 0, 0.5]) emsDLine(ctx, cat([[0.85, b * 0.6], [0.2, b], [-0.7, b * 0.8]]), EMS_C.hairDeep, 1.8 * s);
    return;
  }
  ctx.save(); poly(ctx, face); ctx.closePath(); ctx.clip();
  // planos chapados: a sombra da lateral e de baixo da maçã; a luz da testa, do nariz e da maçã
  emsDFill(ctx, cat([[0.9, 0.0], [0.3, 0.16], [0.02, 0.3], [-0.2, 0.52], [-0.5, 0.5], [-1.2, 0.3], [-1.2, -1], [0.9, -1]], 2), EMS_C.skinDeep, null);
  emsDFill(ctx, cat([[0.86, 0.44], [0.7, 0.74], [0.46, 0.84], [0.5, 0.42], [0.7, 0.28]], 2), EMS_C.skinHi, null);
  emsDFill(ctx, [at(0.3, 0.86), at(-0.06, 1.16), at(-0.1, 0.98), at(0.2, 0.8)], EMS_C.skinHi, null);
  emsDFill(ctx, cat([[0.0, 0.42], [-0.02, 0.72], [-0.12, 0.7], [-0.14, 0.44]], 2), EMS_C.skinHi, null);
  ctx.restore();
  // a barba curta: uma massa só, com a borda serrilhada, e o bigode que cai no canto da boca
  const beard = [at(-0.02, -0.02), at(-0.26, 0.26), at(-0.4, 0.56), at(-0.34, 0.8), at(-0.5, 0.86), at(-0.5, 1.02), at(-0.7, 1.06), at(-0.88, 1.1), at(-0.94, 0.9), at(-1.16, 0.88), at(-1.08, 0.66), at(-1.26, 0.52), at(-1.06, 0.36), at(-1.12, 0.12), at(-0.86, 0.06), at(-0.78, -0.16), at(-0.5, -0.24)];
  emsDFill(ctx, beard, EMS_C.hair, EMS_INK, 2.2);
  emsDFill(ctx, [at(-0.1, -0.02), at(-0.42, 0.3), at(-0.7, 0.4), at(-1.0, 0.36), at(-1.06, 0.14), at(-0.86, 0.06), at(-0.76, -0.14), at(-0.5, -0.2)], EMS_C.hairMid, null);
  emsDLine(ctx, [at(-0.56, 0.6), at(-0.86, 0.68)], EMS_C.hairDeep, 1.5 * s); emsDLine(ctx, [at(-0.44, 0.34), at(-0.78, 0.4)], EMS_C.hairDeep, 1.5 * s);
  emsDFill(ctx, [at(-0.16, 1.02), at(-0.2, 0.74), at(-0.42, 0.6), at(-0.32, 0.8), at(-0.3, 1.02)], EMS_C.hair, EMS_INK, 1.7);
  emsDLine(ctx, [at(-0.36, 1.02), at(-0.37, 0.84), at(-0.42, 0.76)], EMS_INK, 2 * s);           // a boca, o canto para baixo
  // a asa do nariz
  emsDLine(ctx, [at(-0.04, 0.96), at(-0.12, 0.9), at(-0.14, 1.0)], 'rgba(11,16,22,0.8)', 1.4 * s);
  // o olho: comprido, meio fechado, sem pupila; clareia com o furacão. A pálpebra pesa no canto de fora
  const ek = clamp(0.35 + ex.lvl * 0.13 + ex.glow * 0.4 + ex.flash * 0.3, 0, 1) * (1 - ex.ko), shut = Math.max(ex.ko, ex.blink * 0.9);
  const lid = lerp(0.3, 0.16, shut), eye = cat([[0.13, 0.36], [lid, 0.5], [lid + 0.01, 0.7], [0.17, 0.86], [0.11, 0.7], [0.09, 0.5]], 3);
  emsDFill(ctx, cat([[0.4, 0.34], [0.4, 0.9], [0.06, 0.88], [0.02, 0.42]], 2), EMS_C.skinDeep, null);
  if (shut < 0.7) { emsDFill(ctx, eye, mixHex(EMS_C.scar, '#ffffff', ek), null); emsDGlow(ctx, at(0.18, 0.62), 15 * s, ek * 0.9); }
  emsDLine(ctx, cat([[0.1, 0.3], [lid + 0.01, 0.48], [lid + 0.02, 0.72], [0.18, 0.9]]), EMS_INK, 2.7 * s);
  emsDLine(ctx, cat([[0.06, 0.46], [0.05, 0.62], [0.1, 0.8]]), 'rgba(11,16,22,0.7)', 1.2 * s);
  emsDLine(ctx, cat([[-0.02, 0.44], [-0.06, 0.6], [-0.03, 0.74]]), 'rgba(11,16,22,0.45)', 1.2 * s);  // a olheira
  // a sobrancelha: sobe para o meio da testa (a tristeza está aqui)
  emsDFill(ctx, cat([[0.24, 0.16], [0.42, 0.36], [0.54, 0.64], [0.62, 0.9], [0.48, 0.9], [0.4, 0.64], [0.32, 0.38]], 3), EMS_C.hair, EMS_INK, 1.7);
  // a orelha
  const ear = at(0.02, -0.12);
  ctx.save(); ctx.translate(ear[0], ear[1]); ctx.rotate(rot); ctx.fillStyle = EMS_INK; ctx.beginPath(); ctx.ellipse(0, 0, hr * 0.27, hr * 0.17, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = EMS_C.skin; ctx.beginPath(); ctx.ellipse(0, 0, hr * 0.2, hr * 0.105, 0, 0, TAU); ctx.fill(); ctx.restore();
  // o cabelo puxado pelo vento: mechas pontudas que saem da nuca e do alto (nunca uma touca lisa), a massa com a linha da
  // testa em bico, e os fios soltos na testa e na têmpora. As pontas balançam com o vento dele
  const gust = Math.sin(ex.t * 0.07) * 0.07, tuft = (b0, tip, b1, c1, c2) => emsDFill(ctx, cat([b0, c1, [tip[0] + gust, tip[1] - gust], c2, b1], 3), EMS_C.hair, EMS_INK, 2.4);
  tuft([1.02, 0.3], [1.5, -0.72], [1.04, -0.42], [1.36, -0.1], [1.26, -0.5]);
  tuft([0.98, -0.36], [1.16, -1.5], [0.6, -0.9], [1.24, -0.86], [0.86, -1.1]);
  tuft([0.62, -0.82], [0.56, -1.78], [0.0, -1.0], [0.8, -1.3], [0.3, -1.24]);
  const cap = [...cat([[0.6, 0.86], [0.86, 0.72], [1.12, 0.36], [1.18, -0.1], [1.06, -0.56], [0.72, -0.98], [0.14, -1.12], [-0.42, -0.98], [-0.56, -0.6], [-0.2, -0.42], [0.2, -0.3], [0.3, -0.02]], 3), at(0.52, 0.12), at(0.46, 0.3), at(0.68, 0.42), at(0.6, 0.62)];
  emsDFill(ctx, cap, EMS_C.hair, EMS_INK, 2.6);
  emsDFill(ctx, cat([[0.5, -0.4], [0.4, -0.86], [0.0, -1.08], [-0.42, -0.94], [-0.52, -0.62], [-0.18, -0.5], [0.16, -0.46]], 3), EMS_C.hairMid, null);
  // os fios: saem da testa em leque e se juntam na nuca, com peso de pincel (grossos no meio)
  for (const [P, w] of [[[[0.82, 0.6], [1.0, 0.2], [1.0, -0.3], [0.74, -0.76]], 2.6], [[[0.64, 0.4], [0.8, 0.0], [0.62, -0.52], [0.26, -0.94]], 3], [[[0.5, 0.14], [0.52, -0.2], [0.24, -0.6], [-0.18, -0.92]], 2.4]]) {
    const L = cat(P), n = L.length - 1; for (let i = 0; i < n; i++) emsDLine(ctx, [L[i], L[i + 1]], EMS_C.hairDeep, w * s * Math.sin(Math.PI * (i + 0.6) / (n + 0.2)));
  }
  emsDFill(ctx, cat([[0.66, 0.66], [0.72 + gust, 1.06], [0.5 + gust, 1.3], [0.56, 1.04], [0.5, 0.74]], 3), EMS_C.hair, EMS_INK, 1.7);
  emsDFill(ctx, cat([[0.62, 0.3], [0.3, 0.12], [-0.1, 0.1], [-0.52, 0.0], [-0.12, -0.04], [0.26, -0.06]], 3), EMS_C.hair, EMS_INK, 1.7);
}

const emsDFist = (S, f) => (f ? S.fistF || [S.hF[0] + (S.hF[0] - S.eF[0]) * 0.3, S.hF[1] + (S.hF[1] - S.eF[1]) * 0.3] : S.fistB || [S.hB[0] + (S.hB[0] - S.eB[0]) * 0.3, S.hB[1] + (S.hB[1] - S.eB[1]) * 0.3]);
// o ombro de cada braço: o da frente sai da borda do peito, o de trás some no manto (o corpo largo)
// (braço recolhido para trás: o ombro volta para o meio, senão o braço atravessaria o peito esticado)
const emsDShoulder = (S, fr, front) => {
  if (!front) return emsDMix(S.sh, emsDAt(S.hip, fr, fr.T * 0.86, -S.R.tw * 0.66), 0.75);
  const fwd = ((S.eF[0] - S.sh[0]) * fr.nx + (S.eF[1] - S.sh[1]) * fr.ny) / (S.R.s * 26), k = clamp(0.62 + fwd * 0.5, 0.1, 1);
  return emsDAt(S.hip, fr, fr.T * 0.84, S.R.tw * lerp(0.3, 0.98, k));
};

Object.assign(EMS_DEF.look, {
  attach: emsLookAttach,
  // atrás: o cabelo comprido, o manto que desce pelas costas e o contorno de silhueta
  drawBack(ctx, S, view) {
    const vis = S.P[PX.vis], ex = view.extra;
    if (!ex || !ex.F) return;
    const fr = emsDFrame(S);
    ctx.save(); ctx.globalAlpha *= vis;
    emsDHaloPass(ctx, S, fr, EMS_HALO_LIGHT, `rgba(${EMS_PALE_RGB},${0.3 + 0.25 * ex.glow})`);
    emsDHaloPass(ctx, S, fr, EMS_HALO_INK, EMS_INK);
    emsDCape(ctx, S, ex, fr);
    emsDHair(ctx, S, ex);
    ctx.restore();
  },
  drawBody(ctx, S, view) {
    const vis = S.P[PX.vis], ex = view.extra;
    if (!ex || !ex.F) return;
    const s = S.R.s, fr = emsDFrame(S), f = fr.f;
    ctx.save(); ctx.globalAlpha = vis;
    emsDArm(ctx, emsDShoulder(S, fr, false), S.eB, S.hB, emsDFist(S, false), s, { back: true, f, zap: ex.zap });
    for (const i of [0, 1, 2]) emsDStrip(ctx, ex.strip[i], s, i, true);
    emsDLeg(ctx, S, S.kB, S.fB, s, true, ex);
    emsDLeg(ctx, S, S.kF, S.fF, s, false, ex);
    ctx.restore();
  },
  // o tronco e a cabeça ficam aqui, por cima do braço de tinta que o motor desenha a partir do pescoço: o ombro dele é
  // mais para fora e o olho do peito tem de aparecer
  drawFront(ctx, S, view) {
    const vis = S.P[PX.vis], ex = view.extra;
    if (!ex || !ex.F) return;
    const s = S.R.s, fr = emsDFrame(S), f = fr.f;
    ctx.save(); ctx.globalAlpha = vis;
    // o pescoço grosso, antes do tronco
    const hc = S.head, nk = S.neck, nb = emsDMix(nk, S.hip, 0.16), nt = emsDMix(nk, hc, 0.55);
    emsDLine(ctx, [nb, nt], EMS_INK, 24 * s); emsDLine(ctx, [nb, nt], EMS_C.skinDeep, 19.5 * s);
    emsDTorso(ctx, S, fr, ex);
    for (const i of [3, 6, 5, 4]) emsDStrip(ctx, ex.strip[i], s, i, false);
    emsDBelt(ctx, S, fr);
    emsDMantle(ctx, S, fr, ex);
    const ux = hc[0] - nk[0], uy = hc[1] - nk[1], d = Math.hypot(ux, uy) || 1;
    emsDHead(ctx, hc, [ux / d, uy / d], f, s, { back: emsDBack(S), ex });
    emsDArm(ctx, emsDShoulder(S, fr, true), S.eF, S.hF, emsDFist(S, true), s, { back: false, f: fr.f, zap: ex.zap });
    ctx.restore();
  },
});
