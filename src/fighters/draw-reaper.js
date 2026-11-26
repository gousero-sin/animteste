// Traje do Ceifador de Sangue (ganchos do desenho genérico: look.drawBack / drawBody / drawFront, mais a HUD).
// O corpo continua o traço do boneco; por cima vão as veias rubras que acendem com o Cálice, as ataduras de antebraço e canela,
// o cinto com a fivela de caveira, a bandoleira de vértebras, a sobrecapa esfarrapada dos ombros, a ombreira de osso, o capuz
// fundo com a máscara de osso e os olhos em brasa, e a foice com a corrente (draw-reaper-rig.js).
// A foice genérica do desenho é trocada pela daqui: drawBody desenha a nossa e esconde `S.tip` até o drawFront devolver
// (assim o desenho genérico pula a foice dele sem mexer em draw.js).
'use strict';

// ---------- peças do corpo ----------
function cfVein(ctx, pts, s, k, t, ph) {
  const c = cfLook();
  const pulse = 0.5 + 0.5 * Math.sin(t * 0.09 + ph);
  ctx.strokeStyle = mixHex(c.vein, c.veinHot, clamp(k * pulse, 0, 1));
  ctx.globalAlpha = 0.55 + 0.45 * k;
  ctx.lineWidth = (1.7 + k * 1.1) * s;
  poly(ctx, pts); ctx.stroke();
  ctx.globalAlpha = 1;
}
// atadura em volta de um osso, entre as frações u0 e u1: faixa, voltas diagonais e a ponta presa
function cfWrap(ctx, a, b, u0, u1, w, s) {
  const c = cfLook();
  const p = u => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
  ctx.lineCap = 'butt';
  ctx.strokeStyle = c.wrapInk; ctx.lineWidth = w + 3 * s; poly(ctx, [p(u0), p(u1)]); ctx.stroke();
  ctx.strokeStyle = c.wrap; ctx.lineWidth = w; poly(ctx, [p(u0 + 0.01), p(u1 - 0.01)]); ctx.stroke();
  ctx.lineWidth = 1.3 * s;
  const n = Math.max(3, Math.round((u1 - u0) * L / (5.4 * s)));
  for (let i = 0; i <= n; i++) {
    const u = lerp(u0, u1, i / n), q = p(u), h = w / 2;
    ctx.strokeStyle = i % 2 ? c.wrapInk : c.wrapHi;
    ctx.beginPath(); ctx.moveTo(q[0] - nx * h - dx / L * 2.4 * s, q[1] - ny * h - dy / L * 2.4 * s); ctx.lineTo(q[0] + nx * h + dx / L * 2.4 * s, q[1] + ny * h + dy / L * 2.4 * s); ctx.stroke();
  }
  ctx.lineCap = 'round';
}

// cinto, fivela de caveira, bandoleira de vértebras
function cfBelt(ctx, S, B, s) {
  const c = cfLook(), P = (a, b) => cfBodyPt(S, B, a * s, b * s);
  ctx.fillStyle = c.belt; ctx.strokeStyle = c.wrapInk; ctx.lineWidth = 1.6 * s;
  poly(ctx, [P(6, -12), P(6, 12), P(-5, 13), P(-5, -13)]); ctx.closePath(); ctx.fill(); ctx.stroke();
  // corda da cintura atravessada
  ctx.strokeStyle = c.wrapHi; ctx.lineWidth = 1.4 * s; poly(ctx, [P(3, -12), P(-2, 12)]); ctx.stroke();
  // fivela: caveira pequena
  const k = P(1, 9 + 2 * B.fa);
  ctx.fillStyle = c.buckle; ctx.strokeStyle = c.boneInk; ctx.lineWidth = 1.3 * s;
  circle(ctx, k[0], k[1], 5.6 * s); ctx.fill(); ctx.stroke();
  ctx.fillStyle = c.boneInk;
  circle(ctx, k[0] - 2 * s, k[1] - 0.6 * s, 1.4 * s); ctx.fill();
  circle(ctx, k[0] + 2 * s, k[1] - 0.6 * s, 1.4 * s); ctx.fill();
  ctx.fillRect(k[0] - 1.6 * s, k[1] + 2.4 * s, 3.2 * s, 1.2 * s);
  // bandoleira: do ombro da frente à anca de trás, com vértebras
  const top = P(B.d / s - 4, 11), bot = P(5, -12);
  ctx.strokeStyle = c.wrapInk; ctx.lineWidth = 5.4 * s; poly(ctx, [top, bot]); ctx.stroke();
  ctx.strokeStyle = c.belt; ctx.lineWidth = 3.4 * s; poly(ctx, [top, bot]); ctx.stroke();
  const ang = Math.atan2(bot[1] - top[1], bot[0] - top[0]);
  for (let i = 1; i <= 3; i++) {
    const q = [lerp(top[0], bot[0], i * 0.24), lerp(top[1], bot[1], i * 0.24)];
    ctx.fillStyle = c.bone; ctx.strokeStyle = c.boneInk; ctx.lineWidth = 1.2 * s;
    ctx.beginPath(); ctx.ellipse(q[0], q[1], 4.6 * s, 3 * s, ang + Math.PI / 2, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.fillStyle = c.boneShade; ctx.beginPath(); ctx.ellipse(q[0], q[1], 1.6 * s, 1.2 * s, ang, 0, TAU); ctx.fill();
  }
}

// sobrecapa esfarrapada sobre os ombros (por cima do tronco, abaixo do capuz)
function cfMantle(ctx, S, B, s, t) {
  const c = cfLook(), d = B.d / s, P = (a, b) => cfBodyPt(S, B, a * s, b * s);
  const sway = Math.sin(t * 0.07) * 1.6;
  const pts = [P(d + 7, -9), P(d + 6, 9), P(d - 2, 17), P(d - 18, 19 + sway), P(d - 13, 12), P(d - 27, 8 + sway), P(d - 19, 1),
    P(d - 32, -5 + sway), P(d - 21, -10), P(d - 30, -19 + sway), P(d - 12, -20), P(d - 2, -16)];
  ctx.fillStyle = c.hood; ctx.strokeStyle = c.boneInk; ctx.lineWidth = 2 * s;
  poly(ctx, pts); ctx.closePath(); ctx.fill(); ctx.stroke();
  // barra rubra rasgada
  ctx.strokeStyle = c.hoodRim; ctx.lineWidth = 2 * s;
  poly(ctx, pts.slice(2, 11)); ctx.stroke();
  // dobras
  ctx.strokeStyle = c.hoodIn; ctx.lineWidth = 1.4 * s;
  poly(ctx, [P(d + 2, 2), P(d - 16, 6)]); ctx.stroke();
  poly(ctx, [P(d + 1, -8), P(d - 20, -12)]); ctx.stroke();
}

// capuz fundo, máscara de osso e olhos em brasa
function cfHood(ctx, S, s, t, heat, view) {
  const c = cfLook(), H = cfHeadFrame(S), P = (x, y) => cfHeadPt(S, H, x, y);
  // casca do capuz
  const shell = [P(1.02, -0.78), P(1.26, 0.12), P(1.24, 0.86), P(0.78, 1.38), P(0.02, 1.56), P(-0.8, 1.32), P(-1.5, 0.62),
    P(-1.32, -0.22), P(-0.96, -0.94), P(-0.12, -1.28), P(0.66, -1.18)];
  ctx.fillStyle = c.hood; ctx.strokeStyle = '#050102'; ctx.lineWidth = 2.3 * s;
  poly(ctx, shell); ctx.closePath(); ctx.fill(); ctx.stroke();
  // costura e dobra do capuz
  ctx.strokeStyle = c.hoodIn; ctx.lineWidth = 1.5 * s;
  poly(ctx, [P(0.2, 1.42), P(-0.5, 0.6), P(-0.6, -0.7)]); ctx.stroke();
  // boca do capuz: o escuro de dentro
  const mouth = [P(1.1, -0.62), P(1.17, 0.22), P(1.1, 0.76), P(0.74, 0.86), P(0.4, 0.5), P(0.32, -0.08), P(0.52, -0.66)];
  ctx.fillStyle = '#070103'; poly(ctx, mouth); ctx.closePath(); ctx.fill();
  // aba da frente com a barra rubra
  ctx.strokeStyle = c.hoodRim; ctx.lineWidth = 2.4 * s;
  poly(ctx, [P(1.08, -0.72), P(1.24, 0.12), P(1.2, 0.84), P(0.8, 1.3)]); ctx.stroke();
  // máscara de osso (meia caveira: testa, malar e os dentes de cima)
  const mask = [P(1.05, 0.56), P(1.12, 0.12), P(1.02, -0.26), P(0.8, -0.44), P(0.56, -0.36), P(0.46, 0.1), P(0.6, 0.58)];
  ctx.fillStyle = c.bone; ctx.strokeStyle = c.boneInk; ctx.lineWidth = 1.5 * s;
  poly(ctx, mask); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = c.boneShade;
  poly(ctx, [P(0.62, 0.5), P(0.5, 0.06), P(0.58, -0.3), P(0.7, -0.1), P(0.7, 0.4)]); ctx.closePath(); ctx.fill();
  // rachadura e dentes
  ctx.strokeStyle = c.boneInk; ctx.lineWidth = 1 * s;
  poly(ctx, [P(0.98, 0.5), P(0.9, 0.36), P(0.95, 0.24)]); ctx.stroke();
  for (let i = 0; i < 4; i++) { const a = P(1.0 - i * 0.11, -0.2), b = P(0.98 - i * 0.11, -0.4); poly(ctx, [a, b]); ctx.stroke(); }
  // olho: fenda funda com a brasa dentro (mais quente com o Cálice e no golpe)
  const e0 = P(0.94, 0.26), e1 = P(0.66, 0.22);
  const ang = Math.atan2(e1[1] - e0[1], e1[0] - e0[0]);
  const ex = (e0[0] + e1[0]) / 2, ey = (e0[1] + e1[1]) / 2;
  const glow = clamp(0.45 + heat * 0.55 + Math.sin(t * 0.17) * 0.08, 0, 1);
  ctx.fillStyle = '#0a0103'; ctx.beginPath(); ctx.ellipse(ex, ey, 5.6 * s * Math.max(0.5, H.fa), 2.6 * s, ang, 0, TAU); ctx.fill();
  ctx.fillStyle = `rgba(255,30,60,${0.22 * glow})`; ctx.beginPath(); ctx.ellipse(ex, ey, 12 * s, 7 * s, ang, 0, TAU); ctx.fill();
  ctx.fillStyle = c.eye; ctx.beginPath(); ctx.ellipse(ex, ey, 4 * s * Math.max(0.5, H.fa), 1.5 * s, ang, 0, TAU); ctx.fill();
  ctx.fillStyle = c.eyeHot; ctx.beginPath(); ctx.ellipse(ex + H.nx * s, ey + H.ny * s, 1.6 * s, 0.8 * s, ang, 0, TAU); ctx.fill();
  // rastro do olho no golpe rápido
  if (view && view.hist && view.hist[3] && heat > 0.4) {
    const back = view.hist[3], d = [back.head[0] - S.head[0], back.head[1] - S.head[1]];
    if (Math.hypot(d[0], d[1]) > 6 * s) {
      ctx.strokeStyle = `rgba(255,40,70,${0.6 * heat})`; ctx.lineWidth = 2.2 * s; ctx.lineCap = 'round';
      poly(ctx, [[ex, ey], [ex + d[0] * 0.9, ey + d[1] * 0.9]]); ctx.stroke();
    }
  }
}

// ombreira de osso no ombro da frente: três placas e um espigão
function cfPauldron(ctx, S, s) {
  const c = cfLook(), a = S.sh, b = S.eF;
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
  const ang = Math.atan2(dy, dx);
  for (let i = 2; i >= 0; i--) {
    const k = 3 + i * 7;
    const x = a[0] + ux * k * s, y = a[1] + uy * k * s;
    ctx.fillStyle = i === 0 ? c.bone : mixHex(c.bone, c.boneShade, 0.35 * i);
    ctx.strokeStyle = c.boneInk; ctx.lineWidth = 1.4 * s;
    ctx.beginPath(); ctx.ellipse(x, y, (9 - i) * s, (6.6 - i * 0.8) * s, ang + Math.PI / 2, 0, TAU); ctx.fill(); ctx.stroke();
  }
  // espigão para cima e para trás
  const f = Math.sign(S.face) || 1;
  ctx.fillStyle = c.bone; ctx.strokeStyle = c.boneInk; ctx.lineWidth = 1.3 * s;
  ctx.beginPath(); ctx.moveTo(a[0] - f * 4 * s, a[1] - 3 * s); ctx.lineTo(a[0] - f * 10 * s, a[1] - 17 * s); ctx.lineTo(a[0] + f * 3 * s, a[1] - 5 * s); ctx.closePath(); ctx.fill(); ctx.stroke();
}

// pulso de trás com a corrente enrolada
function cfWristChain(ctx, S, s) {
  const c = cfLook(), a = S.eB, b = S.hB;
  for (const u of [0.74, 0.84]) {
    const x = lerp(a[0], b[0], u), y = lerp(a[1], b[1], u), ang = Math.atan2(b[1] - a[1], b[0] - a[0]) + Math.PI / 2;
    ctx.fillStyle = c.chainInk; ctx.beginPath(); ctx.ellipse(x, y, 7.6 * s, 2.6 * s, ang, 0, TAU); ctx.fill();
    ctx.strokeStyle = c.chainHi; ctx.lineWidth = 1.3 * s; ctx.beginPath(); ctx.ellipse(x, y, 6 * s, 1.6 * s, ang, 0, TAU); ctx.stroke();
  }
}

function cfHeatOf(F) {
  if (!F) return 0;
  const k = cfBloodOf(F) / 100;
  return clamp(k * 0.7 + (F.st === 'attack' || F.st === 'cine' ? 0.35 : 0), 0, 1);
}

Object.assign(CHAR_DEFS.reaper.look, {
  attach: cfAttach,
  // atrás do corpo: o leque da lâmina, a ponta do capuz, a atadura de trás e as gotas de trás
  drawBack(ctx, S, view) {
    const ex = view.extra, s = S.R.s;
    if (!ex) return;
    const vis = S.P[PX.vis];
    ctx.save(); ctx.globalAlpha = vis;
    if (S.tip) cfDrawArc(ctx, ex, s);
    const c = cfLook();
    cfDrawTail(ctx, ex.hoodTail, 13 * s, 3 * s, c.hood, '#050102');
    cfDrawTail(ctx, ex.wrapB, 5 * s, 1.6 * s, c.wrap, c.wrapInk);
    cfDrawOrbit(ctx, ex, ex.F, s, false);
    ctx.restore();
  },
  // sobre o corpo: veias, ataduras, cinto, sobrecapa, capuz, a foice e a corrente
  drawBody(ctx, S, view) {
    const ex = view.extra, s = S.R.s, F = ex && ex.F, t = view.t || 0;
    const vis = S.P[PX.vis];
    if (vis < 0.05) return;
    const k = clamp(cfBloodOf(F) / 100, 0, 1), heat = cfHeatOf(F);
    ctx.save(); ctx.globalAlpha = vis; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    // veias rubras dentro do traço (o "boneco vermelho"): pernas, braço de trás e tronco
    cfVein(ctx, [S.hip, S.kB, S.fB], s, k * 0.8, t, 1.3);
    cfVein(ctx, [S.hip, S.kF, S.fF], s, k, t, 0.2);
    cfVein(ctx, [S.sh, S.eB, S.hB], s, k * 0.8, t, 2.1);
    cfVein(ctx, [S.hip, [lerp(S.hip[0], S.neck[0], 0.95), lerp(S.hip[1], S.neck[1], 0.95)]], s * 1.25, k, t, 0.7);
    ctx.globalAlpha = vis;
    // ataduras das canelas e do antebraço de trás
    cfWrap(ctx, S.kB, S.fB, 0.42, 0.92, 15 * s, s);
    cfWrap(ctx, S.kF, S.fF, 0.42, 0.92, 15 * s, s);
    cfWrap(ctx, S.eB, S.hB, 0.3, 0.9, 13.5 * s, s);
    cfWristChain(ctx, S, s);
    const B = cfBodyFrame(S);
    cfBelt(ctx, S, B, s);
    cfMantle(ctx, S, B, s, t);
    cfHood(ctx, S, s, t, heat, view);
    // a foice e a corrente de descanso
    if (ex && ex.chain.ready && S.tip) cfDrawChain(ctx, catmullPts(ex.chain.pts.map(p => [p[0], p[1]]), 2), s);
    if (S.tip && S.butt) {
      ex && (ex.blade = cfDrawScythe(ctx, S, { blood: cfBloodOf(F), t, wet: ex ? ex.wet : view.weaponBlood }));
      if (!ex) cfDrawScythe(ctx, S, { blood: 0, t });
      // o desenho genérico pula a foice dele: a ponta volta no drawFront
      S.cfTip = S.tip; S.tip = null;
    }
    if (ex) cfDrawOrbit(ctx, ex, F, s, true);
    ctx.restore();
  },
  // na frente: ombreira, braço da frente com atadura e veia, ponta da atadura e a corrente que voa com a foice
  drawFront(ctx, S, view) {
    if (S.cfTip) { S.tip = S.cfTip; S.cfTip = null; }
    const ex = view.extra, s = S.R.s, F = ex && ex.F, t = view.t || 0;
    const vis = S.P[PX.vis];
    if (vis < 0.05) return;
    ctx.save(); ctx.globalAlpha = vis; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    cfVein(ctx, [S.sh, S.eF, S.hF], s, clamp(cfBloodOf(F) / 100, 0, 1), t, 0.9);
    ctx.globalAlpha = vis;
    cfWrap(ctx, S.eF, S.hF, 0.3, 0.9, 13.5 * s, s);
    cfPauldron(ctx, S, s);
    if (ex) {
      const c = cfLook();
      cfDrawTail(ctx, ex.wrapF, 5.4 * s, 1.6 * s, c.wrap, c.wrapInk);
      if (ex.thrownOn && !S.tip && ex.thrown.ready) cfDrawChain(ctx, catmullPts(ex.thrown.pts.map(p => [p[0], p[1]]), 1), s, clamp(cfBloodOf(F) / 100, 0, 1) * 0.6);
    }
    ctx.restore();
  },
  // rótulo: o Cálice e a sangria aberta no oponente
  hudLabel(M, F, O) {
    if (F.cfBlood === undefined) return null;
    const n = Math.round(F.cfBlood), b = O && O.cfBleed ? Math.round(O.cfBleed) : 0, tier = cfTierOf(F);
    if (tier >= 3) return { text: `FOICE SACIADA · SANGRIA ${b}`, color: '#ff8a96' };
    return { text: `CÁLICE ${n} · SANGRIA ${b}`, color: b >= 40 ? '#ffb0b8' : '#ff6a7a' };
  },
  // o Cálice abaixo do medidor: sangue que ondula, as três marcas dos níveis e, ao lado, a gota da sangria do oponente
  hudDraw(ctx, M, F, Bx) {
    if (F.cfBlood === undefined) return;
    const K = Bx.K, w = Bx.w, h = 9 * K, y = Bx.y + Bx.h + 7 * K, x = Bx.x, left = Bx.side === 0, t = M.frame * 0.08;
    const O = M.fighters[1 - F.slot], bleed = (O && O.cfBleed) || 0;
    const fw = w * clamp(F.cfBlood / 100, 0, 1);
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.82)'; ctx.fillRect(x - 3 * K, y - 3 * K, w + 6 * K, h + 6 * K);
    ctx.fillStyle = 'rgba(120,10,24,0.25)'; ctx.fillRect(x, y, w, h);
    const x0 = left ? x : x + w, sg = left ? 1 : -1, tip = x0 + sg * fw;
    ctx.fillStyle = cfTierOf(F) >= 3 ? '#e8283e' : '#a00c22';
    ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(tip + Math.sin(t) * 2 * K, y);
    for (let i = 1; i <= 4; i++) ctx.lineTo(tip + Math.sin(t + i * 1.4) * 2.2 * K, y + h * i / 4);
    ctx.lineTo(x0, y + h); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,170,180,0.5)'; ctx.fillRect(Math.min(x0, tip), y + 1 * K, Math.abs(tip - x0), 1.5 * K);
    // marcas dos três níveis
    for (let i = 1; i <= 2; i++) {
      const mx = x0 + sg * w * i / 3;
      ctx.fillStyle = '#000'; ctx.fillRect(mx - 1 * K, y - 2 * K, 2 * K, h + 4 * K);
    }
    // três gotas: os níveis acesos
    const tier = cfTierOf(F);
    for (let i = 0; i < 3; i++) {
      const gx = x0 + sg * (w * (i + 1) / 3 - w / 6), gy = y + h + 9 * K;
      ctx.fillStyle = '#000'; ctx.beginPath(); ctx.moveTo(gx, gy - 7 * K); ctx.quadraticCurveTo(gx + 6 * K, gy + 2 * K, gx, gy + 4 * K); ctx.quadraticCurveTo(gx - 6 * K, gy + 2 * K, gx, gy - 7 * K); ctx.fill();
      ctx.fillStyle = i < tier ? '#ff3048' : '#3a0a12';
      ctx.beginPath(); ctx.moveTo(gx, gy - 5 * K); ctx.quadraticCurveTo(gx + 4.2 * K, gy + 1.5 * K, gx, gy + 2.8 * K); ctx.quadraticCurveTo(gx - 4.2 * K, gy + 1.5 * K, gx, gy - 5 * K); ctx.fill();
    }
    // sangria do oponente: gota maior que enche, depois da barra
    if (bleed > 0.5) {
      const gx = left ? x + w + 16 * K : x - 16 * K, gy = y + h / 2;
      ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(gx, gy, 8 * K, 0, TAU); ctx.fill();
      ctx.save(); ctx.beginPath(); ctx.arc(gx, gy, 6.5 * K, 0, TAU); ctx.clip();
      ctx.fillStyle = '#e8283e'; const lv = 13 * K * clamp(bleed / 100, 0, 1);
      ctx.fillRect(gx - 7 * K, gy + 6.5 * K - lv, 14 * K, lv);
      ctx.restore();
    }
    ctx.restore();
  },
});
