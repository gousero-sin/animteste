// The Ember Crucible — Vitra, a Sopradora de Vidro: desenho do corpo, capa-vitral com chumbo, óculos duplos de vidreira,
// cana de sopro de latão com gota luminosa, pêndulo de cristal, as 3 ampolas em órbita e o HUD.
'use strict';

function vtrFill(ctx, pts, fill, edge, w = 1.6) {
  poly(ctx, pts);
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = w; ctx.stroke(); }
}
function vtrSide(a, b, w) {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
  return [-dy / L * w, dx / L * w];
}
const vtrMix = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];

function vtrGlow(ctx, p, r, a, rgb = '140,210,255') {
  if (a < 0.02) return;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(p[0], p[1], r * 0.16, p[0], p[1], r);
  g.addColorStop(0, `rgba(${rgb},${0.58 * a})`);
  g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g;
  circle(ctx, p[0], p[1], r);
  ctx.fill();
  ctx.restore();
}

function vtrRibbon(pts, w0, w1, bulge = 0) {
  const n = pts.length, L = [], R = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], k = n > 1 ? i / (n - 1) : 0;
    const w = lerp(w0, w1, k) + bulge * Math.sin(Math.PI * k), nn = vtrSide(a, b, w / 2);
    L.push([pts[i][0] + nn[0], pts[i][1] + nn[1]]);
    R.push([pts[i][0] - nn[0], pts[i][1] - nn[1]]);
  }
  return { L, R, outline: L.concat(R.slice().reverse()) };
}

// ---------- capa-vitral assimétrica: vidro colorido translúcido cortado por chumbo preto ----------
const VTR_CAPE_STYLE = {
  ruby: { idx: 1, c0: 'rgba(230,59,96,0.86)', c1: 'rgba(255,118,148,0.62)', rgb: '230,59,96' },
  cobalt: { idx: 2, c0: 'rgba(58,136,245,0.86)', c1: 'rgba(130,192,255,0.62)', rgb: '58,136,245' },
  amber: { idx: 3, c0: 'rgba(255,173,51,0.88)', c1: 'rgba(255,224,130,0.64)', rgb: '255,173,51' },
};

function vtrDrawCapeStrip(ctx, view, cl, s, vis, look, activeSet) {
  if (!cl || !cl.ready) return;
  const sx = view.shakeX || 0;
  const first = cl.column(0, sx), last = cl.column(cl.cols - 1, sx), mid = cl.column((cl.cols - 1) >> 1, sx);
  if (first.length < 2 || last.length < 2) return;
  const A = catmullPts(first, 2), B = catmullPts(last, 2), Cm = catmullPts(mid, 2);
  const n = Math.min(A.length, B.length, Cm.length);
  // Termina em ponta ogival de vitral gótico
  const tipA = A[n - 1], tipB = B[n - 1], tipM = Cm[n - 1];
  const dx = tipM[0] - Cm[Math.max(0, n - 3)][0], dy = tipM[1] - Cm[Math.max(0, n - 3)][1];
  const dl = Math.hypot(dx, dy) || 1;
  const apex = [vtrMix(tipA, tipB, 0.5)[0] + dx / dl * 11 * s, vtrMix(tipA, tipB, 0.5)[1] + dy / dl * 11 * s];
  const outline = A.slice(0, n).concat([apex], B.slice(0, n).reverse());

  const st = VTR_CAPE_STYLE[cl.cfg.vtr] || VTR_CAPE_STYLE.cobalt;
  const lit = activeSet.has(st.idx) ? 1 : 0;
  const root = vtrMix(A[0], B[0], 0.5);

  ctx.save();
  ctx.globalAlpha = vis * (0.86 + lit * 0.14);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const g = ctx.createLinearGradient(root[0], root[1], apex[0], apex[1]);
  g.addColorStop(0, st.c0);
  g.addColorStop(0.68, st.c1);
  g.addColorStop(1, `rgba(${st.rgb},${0.45 + lit * 0.25})`);
  poly(ctx, outline);
  ctx.closePath();
  ctx.fillStyle = g;
  ctx.fill();

  // Reflexos diagonais de vidro e malha interna de chumbo preto (caixilhos de vitral)
  ctx.save();
  ctx.clip();
  ctx.strokeStyle = `rgba(255,255,255,${0.32 + lit * 0.22})`;
  ctx.lineWidth = 3.2 * s;
  for (const u of [0.24, 0.56, 0.8]) {
    const i = Math.min(n - 1, Math.round(u * (n - 1)));
    const i2 = Math.min(n - 1, i + 2);
    poly(ctx, [vtrMix(A[i], B[i], 0.15), vtrMix(A[i2], B[i2], 0.85)]);
    ctx.stroke();
  }
  // Nervura central e losangos de chumbo
  ctx.strokeStyle = look.vtr.lead;
  ctx.lineWidth = 1.9 * s;
  poly(ctx, Cm.slice(0, n).concat([apex]));
  ctx.stroke();
  for (const u of [0.28, 0.54, 0.78]) {
    const i = Math.min(n - 1, Math.round(u * (n - 1)));
    const iP = Math.max(0, i - 2), iN = Math.min(n - 1, i + 2);
    poly(ctx, [A[i], Cm[iP], B[i], Cm[iN], A[i]]);
    ctx.stroke();
    // Pingo de solda de latão no encontro do chumbo
    ctx.fillStyle = look.vtr.brass;
    circle(ctx, Cm[iP][0], Cm[iP][1], 1.5 * s);
    ctx.fill();
  }
  ctx.restore();

  // Borda grossa de chumbo escuro + filete interno luminoso para leitura em fundo escuro
  ctx.strokeStyle = `rgba(255,255,255,${0.38 + lit * 0.28})`;
  ctx.lineWidth = 3.2 * s;
  poly(ctx, outline);
  ctx.closePath();
  ctx.stroke();

  ctx.strokeStyle = look.vtr.ink;
  ctx.lineWidth = 2.2 * s;
  poly(ctx, outline);
  ctx.closePath();
  ctx.stroke();
  ctx.restore();
}

// ---------- pernas esguias e botas de artesã com ponteira de latão ----------
function vtrLeg(ctx, S, knee, foot, s, back, look) {
  const V = look.vtr, hip = S.hip;
  const bootTop = vtrMix(knee, foot, 0.22), ank = vtrMix(knee, foot, 0.92);
  const thigh = vtrRibbon([hip, vtrMix(hip, knee, 0.5), knee, bootTop], 18 * s, 11.5 * s, 2 * s);
  vtrFill(ctx, thigh.outline, back ? V.vestShade : V.vest, V.ink, 1.6);
  // Fio de luz na coxa da frente para separar no escuro
  if (!back) {
    ctx.strokeStyle = V.vestHi;
    ctx.lineWidth = 1.2 * s;
    poly(ctx, thigh.R.slice(0, -1));
    ctx.stroke();
  }
  // Cano da bota com vira de latão no joelho
  const shin = vtrRibbon([bootTop, vtrMix(bootTop, ank, 0.5), ank], 13 * s, 9.2 * s, 1.2 * s);
  vtrFill(ctx, shin.outline, back ? '#141724' : '#23283d', V.ink, 1.6);
  const cuff = vtrSide(knee, foot, 7.2 * s);
  ctx.strokeStyle = V.ink; ctx.lineWidth = 4 * s;
  poly(ctx, [[bootTop[0] + cuff[0], bootTop[1] + cuff[1]], [bootTop[0] - cuff[0], bootTop[1] - cuff[1]]]); ctx.stroke();
  ctx.strokeStyle = back ? V.brassShade : V.brass; ctx.lineWidth = 2.2 * s;
  poly(ctx, [[bootTop[0] + cuff[0], bootTop[1] + cuff[1]], [bootTop[0] - cuff[0], bootTop[1] - cuff[1]]]); ctx.stroke();

  // Pé com biqueira e salto de latão
  const f = Math.sign(S.face) || 1;
  const up = foot[1] < -4 ? Math.atan2(foot[1] - knee[1], foot[0] - knee[0]) - f * Math.PI / 2 : 0;
  ctx.save();
  ctx.translate(foot[0], Math.min(foot[1], -1));
  ctx.rotate(up);
  ctx.scale(f * s, s);
  vtrFill(ctx, [[-8, -10], [-9, -1], [-3, 1], [17, 1], [21, -2.5], [13, -7], [3, -10]], back ? '#141724' : '#23283d', V.ink, 1.5);
  vtrFill(ctx, [[13, -6.5], [21, -2.5], [16, 1], [11, 1]], back ? V.brassShade : V.brass, V.ink, 1.1);
  ctx.fillStyle = back ? V.brassShade : V.brass;
  ctx.fillRect(-8.5, -3, 4.5, 3.8);
  ctx.restore();
}

// ---------- tronco: colete escuro debruado a latão sobre camisa clara de vidreira ----------
function vtrTorso(ctx, S, fr, look) {
  const s = S.R.s, T = fr.T, tw = S.R.tw * 1.02, ka = fr.fa, V = look.vtr;
  const at = (a, b) => [S.hip[0] + fr.ux * a + fr.nx * b * ka, S.hip[1] + fr.uy * a + fr.ny * b * ka];

  const body = [
    at(T * 1.0, -tw * 0.46), at(T * 0.84, -tw * 0.68), at(T * 0.44, -tw * 0.52), at(-6 * s, -tw * 0.64),
    at(-8 * s, tw * 0.64), at(T * 0.42, tw * 0.5), at(T * 0.78, tw * 0.68), at(T * 1.0, tw * 0.38),
  ];
  vtrFill(ctx, body, V.vest, V.ink, 1.8);

  // Peitilho claro em V no alto do peito e gola alta
  const plastron = [at(T * 1.02, -tw * 0.14), at(T * 1.02, tw * 0.36), at(T * 0.58, tw * 0.22)];
  vtrFill(ctx, plastron, V.sleeve, V.ink, 1.2);

  // Debrum de latão vivo ao longo das lapelas e da barra do colete (garante leitura nítida em fundo escuro!)
  ctx.lineCap = 'round';
  ctx.strokeStyle = V.brass;
  ctx.lineWidth = 2.1 * s;
  poly(ctx, [at(T * 0.98, -tw * 0.42), at(T * 0.56, tw * 0.18), at(-5 * s, tw * 0.58)]);
  ctx.stroke();
  poly(ctx, [at(-5 * s, -tw * 0.6), at(-7 * s, tw * 0.6)]);
  ctx.stroke();

  // Botões de latão e broche de vitral no peito
  ctx.fillStyle = V.brassHi;
  for (const u of [0.22, 0.4, 0.56]) {
    const p = at(T * u, tw * 0.38);
    circle(ctx, p[0], p[1], 1.7 * s);
    ctx.fill();
  }
  const brooch = at(T * 0.76, tw * 0.24);
  vtrFill(ctx, [
    [brooch[0], brooch[1] - 4.2 * s], [brooch[0] + 3.4 * s, brooch[1]],
    [brooch[0], brooch[1] + 4.2 * s], [brooch[0] - 3.4 * s, brooch[1]],
  ], V.cobalt, V.brass, 1.2);

  // Cinto de latão com fivela na cintura
  const b0 = at(3 * s, -tw * 0.66), b1 = at(3 * s, tw * 0.66);
  ctx.strokeStyle = V.ink; ctx.lineWidth = 5.4 * s; poly(ctx, [b0, b1]); ctx.stroke();
  ctx.strokeStyle = V.brass; ctx.lineWidth = 3.0 * s; poly(ctx, [b0, b1]); ctx.stroke();
  const buckle = at(3 * s, tw * 0.46);
  ctx.fillStyle = V.brassHi;
  circle(ctx, buckle[0], buckle[1], 3.3 * s);
  ctx.fill();
  ctx.strokeStyle = V.ink; ctx.lineWidth = 1.2; circle(ctx, buckle[0], buckle[1], 3.3 * s); ctx.stroke();
}

// ---------- braços: manga clara de artesã + braçadeira longa de couro e latão ----------
function vtrArm(ctx, sh, el, hand, s, back, look) {
  const V = look.vtr;
  const cuff0 = vtrMix(el, hand, 0.22);
  // Manga clara do ombro até o começo do antebraço
  const slv = vtrRibbon([sh, vtrMix(sh, el, 0.55), el, cuff0], 14 * s, 10.5 * s, 3.2 * s);
  vtrFill(ctx, slv.outline, back ? V.sleeveShade : V.sleeve, V.ink, 1.5);
  // Braçadeira de vidreira protegendo o punho do calor
  const bracer = vtrRibbon([cuff0, hand], 10 * s, 7.6 * s, 0);
  vtrFill(ctx, bracer.outline, back ? V.vestShade : V.vest, V.ink, 1.5);
  const ring = vtrSide(el, hand, 5.4 * s);
  ctx.strokeStyle = back ? V.brassShade : V.brass;
  ctx.lineWidth = 2.0 * s;
  poly(ctx, [[cuff0[0] + ring[0], cuff0[1] + ring[1]], [cuff0[0] - ring[0], cuff0[1] - ring[1]]]);
  ctx.stroke();
  // Luva fina escura com junta de latão
  ctx.fillStyle = back ? V.vestShade : '#2a314a';
  circle(ctx, hand[0], hand[1], 4.8 * s);
  ctx.fill();
  ctx.strokeStyle = V.ink;
  ctx.lineWidth = 1.4;
  circle(ctx, hand[0], hand[1], 4.8 * s);
  ctx.stroke();
}

// ---------- cabeça: coque preso com vareta de vidro e óculos redondos duplos de vidreira na testa ----------
function vtrHead(ctx, S, ex, look) {
  const hr = S.R.hr, c = S.head, f = Math.sign(S.face) || 1, s = S.R.s;
  const sk = look.skin, V = look.vtr;
  let ux = c[0] - S.neck[0], uy = c[1] - S.neck[1];
  const d = Math.hypot(ux, uy) || 1;
  ux /= d; uy /= d;
  const nx = -uy * f, ny = ux * f;
  const at = (a, b) => [c[0] + ux * a * hr + nx * b * hr, c[1] + uy * a * hr + ny * b * hr];

  // Pescoço e gola alta clara
  ctx.lineCap = 'round';
  ctx.strokeStyle = V.ink; ctx.lineWidth = 9.5 * s; poly(ctx, [S.neck, vtrMix(S.neck, c, 0.55)]); ctx.stroke();
  ctx.strokeStyle = V.sleeve; ctx.lineWidth = 6.5 * s; poly(ctx, [S.neck, vtrMix(S.neck, c, 0.42)]); ctx.stroke();

  // Rosto
  ctx.fillStyle = sk.base; circle(ctx, c[0], c[1], hr); ctx.fill();
  ctx.strokeStyle = V.ink; ctx.lineWidth = 2.1; circle(ctx, c[0], c[1], hr); ctx.stroke();

  // Cabelo azul-noite preso num coque elegante na nuca com pino de vidro rubi
  const hair = [
    at(0.46, 0.78), at(0.84, 0.52), at(1.08, 0.04), at(0.98, -0.58),
    at(0.48, -1.04), at(-0.24, -1.02), at(-0.56, -0.66), at(-0.22, -0.36), at(0.24, -0.14), at(0.42, 0.34),
  ];
  vtrFill(ctx, hair, '#14192b', V.ink, 1.5);
  ctx.strokeStyle = 'rgba(120,185,255,0.38)';
  ctx.lineWidth = 1.2 * s;
  poly(ctx, [at(0.68, 0.36), at(0.92, -0.2), at(0.76, -0.66)]);
  ctx.stroke();

  const bun = at(0.32, -1.16);
  ctx.fillStyle = '#14192b';
  circle(ctx, bun[0], bun[1], hr * 0.38);
  ctx.fill();
  ctx.strokeStyle = V.ink; ctx.lineWidth = 1.5; circle(ctx, bun[0], bun[1], hr * 0.38); ctx.stroke();
  // Vareta de latão e gota rubi atravessando o coque
  ctx.strokeStyle = V.brass; ctx.lineWidth = 2.0 * s;
  poly(ctx, [at(0.72, -0.9), at(-0.08, -1.42)]); ctx.stroke();
  const pinTip = at(0.76, -0.86);
  ctx.fillStyle = V.ruby; circle(ctx, pinTip[0], pinTip[1], 2.8 * s); ctx.fill();
  ctx.strokeStyle = V.ink; ctx.lineWidth = 1.1; circle(ctx, pinTip[0], pinTip[1], 2.8 * s); ctx.stroke();

  // Tira de couro e ÓCULOS REDONDOS DUPLOS DE VIDREIRA na testa (uma lente Cobalto, uma Rubi!)
  ctx.strokeStyle = V.ink; ctx.lineWidth = 3.8 * s;
  poly(ctx, [at(0.32, -0.94), at(0.48, 0.84)]); ctx.stroke();
  ctx.strokeStyle = '#5c3c24'; ctx.lineWidth = 2.2 * s;
  poly(ctx, [at(0.32, -0.94), at(0.48, 0.84)]); ctx.stroke();

  const gBack = at(0.54, 0.86), gFront = at(0.46, 0.42);
  for (const [gp, gr, col] of [[gBack, hr * 0.25, V.ruby], [gFront, hr * 0.29, V.cobalt]]) {
    ctx.fillStyle = V.brass; circle(ctx, gp[0], gp[1], gr * 1.24); ctx.fill();
    ctx.strokeStyle = V.ink; ctx.lineWidth = 1.5; circle(ctx, gp[0], gp[1], gr * 1.24); ctx.stroke();
    ctx.fillStyle = col; circle(ctx, gp[0], gp[1], gr * 0.86); ctx.fill();
    ctx.fillStyle = '#ffffff'; circle(ctx, gp[0] + ux * gr * 0.28 + nx * gr * 0.2, gp[1] + uy * gr * 0.28 + ny * gr * 0.2, gr * 0.28); ctx.fill();
  }

  // Olho expressivo, sobrancelha fina e perfil delicado
  const eye = at(0.02, 0.62);
  vtrFill(ctx, [
    [eye[0] - nx * hr * 0.18, eye[1] - ny * hr * 0.18],
    [eye[0] + ux * hr * 0.09, eye[1] + uy * hr * 0.09],
    [eye[0] + nx * hr * 0.26, eye[1] + ny * hr * 0.26],
    [eye[0] - ux * hr * 0.08, eye[1] - uy * hr * 0.08],
  ], V.ink, null);
  ctx.fillStyle = ex && ex.heat > 0.4 ? '#ffffff' : V.cobaltHi;
  circle(ctx, eye[0] + nx * hr * 0.06, eye[1] + ny * hr * 0.06, 1.5 * s);
  ctx.fill();
  ctx.strokeStyle = V.ink; ctx.lineWidth = 1.4;
  poly(ctx, [at(0.22, 0.34), at(0.26, 0.82)]); ctx.stroke();
  ctx.lineWidth = 1.1;
  poly(ctx, [at(-0.44, 0.62), at(-0.41, 0.86)]); ctx.stroke();
}

// ---------- cordão de pêndulo de cristal no cinto ----------
function vtrDrawCord(ctx, ex, F, s, vis, look) {
  if (!ex || !ex.cord.ready) return;
  const P = ex.cord.pts, n = P.length, V = look.vtr;
  if (n < 2) return;
  const colIdx = vtrNextColor(F);
  ctx.save();
  ctx.globalAlpha *= vis;
  ctx.lineCap = 'round';
  ctx.strokeStyle = V.ink; ctx.lineWidth = 3.4 * s; poly(ctx, P); ctx.stroke();
  ctx.strokeStyle = V.brass; ctx.lineWidth = 1.8 * s; poly(ctx, P); ctx.stroke();
  const a = P[n - 2], b = P[n - 1], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
  const ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
  const tip = [b[0] + ux * 10 * s, b[1] + uy * 10 * s];
  const midL = [b[0] + ux * 4 * s + nx * 4.4 * s, b[1] + uy * 4 * s + ny * 4.4 * s];
  const midR = [b[0] + ux * 4 * s - nx * 4.4 * s, b[1] + uy * 4 * s - ny * 4.4 * s];
  vtrFill(ctx, [b, midL, tip, midR], VTR_COL_HEX[colIdx], V.ink, 1.4);
  ctx.fillStyle = '#ffffff'; circle(ctx, b[0] + ux * 3.5 * s + nx * 1.2 * s, b[1] + uy * 3.5 * s + ny * 1.2 * s, 1.3 * s); ctx.fill();
  ctx.fillStyle = V.brass; circle(ctx, b[0], b[1], 2.2 * s); ctx.fill();
  ctx.restore();
}

// ---------- longa cana de sopro de latão polido com bocal e gota luminosa de vidro soprado ----------
function vtrDrawSpear(ctx, S, view, env) {
  if (!S.tip || !S.butt) return;
  const s = S.R.s, a = S.butt, b = S.tip, vis = S.P[PX.vis], ex = view.extra;
  const F = ex ? ex.F : null, V = VTR_DEF.look.vtr;
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
  const ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
  const colIdx = vtrNextColor(F), colHex = VTR_COL_HEX[colIdx], colHi = VTR_COL_HI[colIdx], colRgb = VTR_COL_RGB[colIdx];
  const heat = Math.max(clamp(S.P[PX.glow], 0, 1), ex ? ex.heat : 0);

  ctx.save();
  ctx.globalAlpha *= vis;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Tubo longo de latão afinando suavemente até a ponteira
  const shaftEnd = [b[0] - ux * 11 * s, b[1] - uy * 11 * s];
  ctx.strokeStyle = V.ink; ctx.lineWidth = 7.4 * s; poly(ctx, [a, shaftEnd]); ctx.stroke();
  ctx.strokeStyle = V.brass; ctx.lineWidth = 4.4 * s; poly(ctx, [a, shaftEnd]); ctx.stroke();
  ctx.strokeStyle = V.brassHi; ctx.lineWidth = 1.4 * s;
  poly(ctx, [[a[0] - nx * 0.9 * s, a[1] - ny * 0.9 * s], [shaftEnd[0] - nx * 0.9 * s, shaftEnd[1] - ny * 0.9 * s]]);
  ctx.stroke();

  // Luvas recartilhadas de isolamento onde as mãos seguram + anéis de latão
  for (const [u0, u1] of [[0.08, 0.18], [0.28, 0.4]]) {
    const p0 = vtrMix(a, b, u0), p1 = vtrMix(a, b, u1);
    ctx.strokeStyle = V.ink; ctx.lineWidth = 8.4 * s; poly(ctx, [p0, p1]); ctx.stroke();
    ctx.strokeStyle = '#2d2433'; ctx.lineWidth = 5.4 * s; poly(ctx, [p0, p1]); ctx.stroke();
    for (const p of [p0, p1]) {
      ctx.strokeStyle = V.brassHi; ctx.lineWidth = 2.0 * s;
      poly(ctx, [[p[0] + nx * 3.8 * s, p[1] + ny * 3.8 * s], [p[0] - nx * 3.8 * s, p[1] - ny * 3.8 * s]]);
      ctx.stroke();
    }
  }

  // Bocal cônico de sopro na extremidade de trás (S.butt)
  const mp = [a[0] - ux * 5 * s, a[1] - uy * 5 * s];
  vtrFill(ctx, [
    [a[0] + ux * 4 * s + nx * 2.4 * s, a[1] + uy * 4 * s + ny * 2.4 * s],
    [mp[0] + nx * 4.6 * s, mp[1] + ny * 4.6 * s],
    [mp[0] - nx * 4.6 * s, mp[1] - ny * 4.6 * s],
    [a[0] + ux * 4 * s - nx * 2.4 * s, a[1] + uy * 4 * s - ny * 2.4 * s],
  ], V.brassHi, V.ink, 1.5);

  // Gota oca luminosa de vidro soprado na ponta (S.tip), brilhando na cor da próxima ampola!
  const gatherC = [b[0] - ux * 2 * s, b[1] - uy * 2 * s];
  const pulse = 1 + 0.08 * Math.sin(((env && env.frame) || (ex ? ex.t : 0)) * 0.14) + heat * 0.18;
  vtrGlow(ctx, gatherC, (24 + heat * 16) * s, 0.58 + heat * 0.38, colRgb);

  const neckP = [b[0] - ux * 12 * s, b[1] - uy * 12 * s];
  const tipApex = [b[0] + ux * 7 * s * pulse, b[1] + uy * 7 * s * pulse];
  const rG = 7.4 * s * pulse;
  const dropPts = [
    [neckP[0] + nx * 2.6 * s, neckP[1] + ny * 2.6 * s],
    [gatherC[0] - ux * 3 * s + nx * rG * 0.85, gatherC[1] - uy * 3 * s + ny * rG * 0.85],
    [gatherC[0] + ux * 2 * s + nx * rG, gatherC[1] + uy * 2 * s + ny * rG],
    tipApex,
    [gatherC[0] + ux * 2 * s - nx * rG, gatherC[1] + uy * 2 * s - ny * rG],
    [gatherC[0] - ux * 3 * s - nx * rG * 0.85, gatherC[1] - uy * 3 * s - ny * rG * 0.85],
    [neckP[0] - nx * 2.6 * s, neckP[1] - ny * 2.6 * s],
  ];
  const gg = ctx.createRadialGradient(gatherC[0] + ux * 2 * s, gatherC[1] + uy * 2 * s, rG * 0.15, gatherC[0], gatherC[1], rG * 1.25);
  gg.addColorStop(0, '#ffffff');
  gg.addColorStop(0.45, colHi);
  gg.addColorStop(1, colHex);
  vtrFill(ctx, dropPts, gg, V.ink, 1.8);
  // Arco de refração interna da gota oca
  ctx.strokeStyle = 'rgba(255,255,255,0.9)';
  ctx.lineWidth = 1.5 * s;
  ctx.beginPath();
  ctx.arc(gatherC[0], gatherC[1], rG * 0.55, Math.atan2(uy, ux) - 1.2, Math.atan2(uy, ux) + 0.5);
  ctx.stroke();
  // Colarinho de latão prendendo o vidro à cana
  ctx.strokeStyle = V.brassHi; ctx.lineWidth = 2.4 * s;
  poly(ctx, [[neckP[0] + nx * 3.8 * s, neckP[1] + ny * 3.8 * s], [neckP[0] - nx * 3.8 * s, neckP[1] - ny * 3.8 * s]]);
  ctx.stroke();

  // Escultura de vidro incandescente que infla na ponta durante carga (H, HF, HD, SN)
  if (typeof vtrDrawChargeTip === 'function' && F && F.st === 'attack' && F.chargeT > 0 && !F.chargeDone) {
    vtrDrawChargeTip(ctx, S, F, s, env);
  }

  ctx.restore();
}

// ---------- as 3 Ampolas de Vidro Soprado em órbita ----------
function vtrDrawAmpoule(ctx, x, y, s, color, alpha, t, look) {
  const V = look.vtr, col = VTR_COL_HEX[color], hi = VTR_COL_HI[color], rgb = VTR_COL_RGB[color];
  const r = 8.4 * s, bob = Math.sin(t * 0.1 + color * 2.1) * 2.2 * s;
  const cy = y + bob;
  vtrGlow(ctx, [x, cy], 21 * s, 0.52 * alpha, rgb);
  ctx.save();
  ctx.translate(x, cy);
  ctx.rotate(Math.sin(t * 0.06 + color) * 0.16);
  ctx.globalAlpha *= alpha;
  // Corpo de ampola em gota facetada com aro de chumbo e gargalo de latão
  const pts = [[0, -r * 1.45], [r * 0.65, -r * 0.65], [r, 0.15 * r], [r * 0.55, r * 0.95], [0, r * 1.18], [-r * 0.55, r * 0.95], [-r, 0.15 * r], [-r * 0.65, -r * 0.65]];
  const g = ctx.createRadialGradient(-r * 0.25, -r * 0.2, r * 0.1, 0, 0, r * 1.2);
  g.addColorStop(0, '#ffffff');
  g.addColorStop(0.45, hi);
  g.addColorStop(1, col);
  vtrFill(ctx, pts, g, V.ink, 1.7);
  // Linha de chumbo cruzando a ampola + brilho especular
  ctx.strokeStyle = V.lead; ctx.lineWidth = 1.1 * s;
  poly(ctx, [[-r * 0.92, 0.12 * r], [r * 0.92, 0.12 * r]]); ctx.stroke();
  ctx.fillStyle = '#ffffff';
  circle(ctx, -r * 0.32, -r * 0.28, 2.0 * s); ctx.fill();
  // Gargalo de latão no topo
  vtrFill(ctx, [[-3.2 * s, -r * 1.2], [3.2 * s, -r * 1.2], [2.4 * s, -r * 1.6], [-2.4 * s, -r * 1.6]], V.brassHi, V.ink, 1.2);
  ctx.restore();
}

function vtrDrawAmps(ctx, ex, F, env, front, s, vis, look) {
  if (!ex || !ex.amps.ready) return;
  const { list, showcase } = vtrAmpsOf(F, env);
  for (let i = 0; i < ex.amps.items.length; i++) {
    const q = ex.amps.items[i];
    if ((q.depth >= 0) !== front) continue;
    const color = list[i] || 0;
    if (color > 0) {
      const tr = ex.trails[i], rgb = VTR_COL_RGB[color];
      const baseA = (showcase ? 0.82 : 0.96) * (front ? 1 : 0.8);
      ctx.save();
      ctx.globalAlpha = vis * baseA;
      for (let k = 0; k < tr.length - 1; k += 2) {
        ctx.fillStyle = `rgba(${rgb},${(k / tr.length) * 0.42})`;
        circle(ctx, tr[k][0], tr[k][1], (1.2 + k * 0.24) * s);
        ctx.fill();
      }
      ctx.restore();
      vtrDrawAmpoule(ctx, q.x, q.y, s * (front ? 1 : 0.86), color, vis * baseA, ex.t, look);
    } else {
      // Engaste oco apagado indicando estação vazia
      ctx.save();
      ctx.globalAlpha = vis * 0.24;
      ctx.strokeStyle = look.vtr.brass;
      ctx.lineWidth = 1.2 * s;
      circle(ctx, q.x, q.y, 4.2 * s);
      ctx.stroke();
      ctx.restore();
    }
  }
}

// ---------- HUD: 3 engastes góticos de chumbo com as ampolas acesas e a conta do próximo sopro ----------
function vtrHudGem(ctx, x, y, r, color, look) {
  const V = look.vtr;
  const pts = [[x, y - r * 1.25], [x + r * 0.95, y], [x, y + r * 1.25], [x - r * 0.95, y]];
  if (color > 0) {
    vtrGlow(ctx, [x, y], r * 2.1, 0.65, VTR_COL_RGB[color]);
    vtrFill(ctx, pts, VTR_COL_HEX[color], V.brassHi, 1.4);
    ctx.fillStyle = '#ffffff';
    circle(ctx, x - r * 0.24, y - r * 0.28, r * 0.26);
    ctx.fill();
  } else {
    vtrFill(ctx, pts, 'rgba(21,23,34,0.85)', 'rgba(212,168,79,0.45)', 1.2);
  }
}

const vtrClothOf = (view, name) => (view.cloths || []).find(c => c.cfg.vtr === name);

Object.assign(VTR_DEF.look, {
  attach: vtrAttach,
  drawSpear: vtrDrawSpear,
  hudLabel(M, F) {
    if (!F || !Array.isArray(F.vtrAmp)) return null;
    if (F.vtrShatT > 0) return { text: 'ESTILHAÇO!', color: '#eef8ff' };
    if (F.vtrAmp.length >= 3) return { text: 'VITRAL COMPLETO', color: '#ffe38f' };
    if (F.vtrAmp.length > 0) return { text: 'AMPOLA ×' + F.vtrAmp.length, color: VTR_COL_HI[F.vtrAmp[0]] };
    void M;
    return { text: 'SEM VIDRO', color: '#b8c8dc' };
  },
  hudDraw(ctx, M, F, B) {
    if (!F || !Array.isArray(F.vtrAmp)) return;
    const K = B.K, left = B.side === 0, look = VTR_DEF.look;
    const panelW = 114 * K, panelH = 18 * K;
    const x0 = left ? B.x : B.x + B.w - panelW, y0 = B.y + B.h + 5 * K, cy = y0 + panelH / 2;
    ctx.save();
    ctx.fillStyle = 'rgba(12,14,22,0.85)';
    ctx.fillRect(x0, y0, panelW, panelH);
    ctx.strokeStyle = 'rgba(212,168,79,0.65)';
    ctx.lineWidth = 1.1 * K;
    ctx.strokeRect(x0 + 0.5, y0 + 0.5, panelW - 1, panelH - 1);

    for (let i = 0; i < 3; i++) {
      const idx = left ? i : 2 - i;
      const gx = x0 + (20 + i * 27) * K;
      vtrHudGem(ctx, gx, cy, 5.8 * K, F.vtrAmp[idx] || 0, look);
    }
    const nextCol = ((F.vtrSeq || 0) % 3) + 1;
    const nx = left ? x0 + 99 * K : x0 + 15 * K;
    ctx.fillStyle = VTR_COL_HEX[nextCol];
    circle(ctx, nx, cy, 3.2 * K);
    ctx.fill();
    ctx.strokeStyle = look.vtr.brassHi;
    ctx.lineWidth = 1 * K;
    circle(ctx, nx, cy, 3.2 * K);
    ctx.stroke();
    ctx.restore();
    void M;
  },
  drawBack(ctx, S, view, env) {
    const vis = S.P[PX.vis], ex = view.extra, s = S.R.s, look = VTR_DEF.look;
    const F = ex ? ex.F : null;
    const { list } = vtrAmpsOf(F, env);
    const activeSet = new Set(list);
    vtrDrawCapeStrip(ctx, view, vtrClothOf(view, 'cobalt'), s, vis, look, activeSet);
    vtrDrawCapeStrip(ctx, view, vtrClothOf(view, 'ruby'), s, vis, look, activeSet);
    vtrDrawCapeStrip(ctx, view, vtrClothOf(view, 'amber'), s, vis, look, activeSet);
    vtrDrawAmps(ctx, ex, F, env, false, s, vis, look);
  },
  drawBody(ctx, S, view) {
    const vis = S.P[PX.vis], ex = view.extra, s = S.R.s, look = VTR_DEF.look, fr = vtrFrame(S);
    const F = ex ? ex.F : null;
    ctx.save();
    ctx.globalAlpha = vis;
    vtrArm(ctx, S.sh, S.eB, S.hB, s, true, look);
    vtrLeg(ctx, S, S.kB, S.fB, s, true, look);
    vtrTorso(ctx, S, fr, look);
    vtrLeg(ctx, S, S.kF, S.fF, s, false, look);
    vtrDrawCord(ctx, ex, F, s, 1, look);
    vtrHead(ctx, S, ex, look);
    ctx.restore();
  },
  drawFront(ctx, S, view, env) {
    const vis = S.P[PX.vis], ex = view.extra, s = S.R.s, look = VTR_DEF.look;
    const F = ex ? ex.F : null;
    ctx.save();
    ctx.globalAlpha = vis;
    vtrArm(ctx, S.sh, S.eF, S.hF, s, false, look);
    vtrDrawAmps(ctx, ex, F, env, true, s, 1, look);
    ctx.restore();
  },
});
