// Traje de Lux, Rosto do Diabo e asas articuladas de Lucifer Morningstar.
'use strict';

function smlFill(ctx, pts, fill, edge, w = 1.7) {
  poly(ctx, pts);
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = w; ctx.stroke(); }
}

function smlSide(a, b, w) {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
  return [-dy / L * w, dx / L * w];
}

const smlMix = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];

function smlLimb(a, b, wa, wb) {
  const n0 = smlSide(a, b, wa), n1 = smlSide(a, b, wb);
  return [
    [a[0] + n0[0], a[1] + n0[1]], [b[0] + n1[0], b[1] + n1[1]],
    [b[0] - n1[0], b[1] - n1[1]], [a[0] - n0[0], a[1] - n0[1]],
  ];
}

function smlGlow(ctx, x, y, r, rgb, a) {
  if (a < 0.02 || r <= 0.5) return;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(x, y, r * 0.08, x, y, r);
  g.addColorStop(0, `rgba(${rgb},${clamp(a, 0, 1)})`);
  g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g;
  circle(ctx, x, y, r);
  ctx.fill();
  ctx.restore();
}

// ---------- pena angelical esculpida (usada nas asas, no enxame e na HUD) ----------
function smlDrawFeatherShape(ctx, x, y, len, wid, ang, pal, hi, rim) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ang);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(len * 0.28, -wid * 0.88, len * 0.72, -wid * 0.68, len, 0);
  ctx.bezierCurveTo(len * 0.72, wid * 0.72, len * 0.28, wid * 0.92, 0, 0);
  ctx.closePath();
  ctx.fillStyle = hi || pal.wingHi;
  ctx.fill();
  ctx.strokeStyle = rim || pal.ink;
  ctx.lineWidth = Math.max(1.1, wid * 0.14);
  ctx.stroke();
  // Haste central delicada (raque)
  ctx.strokeStyle = pal.wingShaft;
  ctx.lineWidth = Math.max(0.8, wid * 0.09);
  ctx.beginPath();
  ctx.moveTo(len * 0.06, 0);
  ctx.quadraticCurveTo(len * 0.5, -wid * 0.06, len * 0.9, 0);
  ctx.stroke();
  ctx.restore();
}

// ---------- estrela da manhã / chama de 8 pontas ----------
function smlDrawStar(ctx, x, y, r, rot, fill, edge, core) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4, b = a + Math.PI / 8;
    const rad = i % 2 === 0 ? r : r * 0.68;
    ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
    ctx.lineTo(Math.cos(b) * r * 0.28, Math.sin(b) * r * 0.28);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = Math.max(1.1, r * 0.1); ctx.stroke(); }
  if (core) {
    ctx.fillStyle = core;
    circle(ctx, 0, 0, r * 0.26);
    ctx.fill();
  }
  ctx.restore();
}

// ==================== SHOWPIECE: ASAS COM FÍSICA REAL (BRANCAS ANGELICAIS -> FOGO DEMONÍACO) ====================
function smlDrawWingSmear(ctx, chain, pal, dW, s) {
  const h = chain && chain.hist;
  if (!h || h.length < 2) return;
  const outer = [], inner = [];
  for (let i = 0; i < h.length; i++) {
    outer.push([h[i].x3, h[i].y3]);
    inner.push([h[i].x2, h[i].y2]);
  }
  const polyPts = outer.concat(inner.reverse());
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const a = clamp(chain.strike * 0.65, 0, 0.7);
  const g = ctx.createLinearGradient(h[0].x3, h[0].y3, h[h.length - 1].x3, h[h.length - 1].y3);
  g.addColorStop(0, dW > 0.45 ? `rgba(255,120,40,${a})` : `rgba(255,248,210,${a})`);
  g.addColorStop(0.55, dW > 0.45 ? `rgba(214,26,34,${a * 0.55})` : `rgba(255,222,130,${a * 0.5})`);
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  poly(ctx, polyPts);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = dW > 0.45 ? `rgba(255,220,120,${a})` : `rgba(255,255,255,${a})`;
  ctx.lineWidth = 2.6 * s;
  poly(ctx, outer);
  ctx.stroke();
  ctx.restore();
}

function smlDrawSingleWing(ctx, root, side, s, t, ex, pal, isBackWing, chain) {
  const dW = ex ? ex.demonW : 0;
  const beat = (ex ? ex.wingBeat : 0) * 0.25 + Math.sin(t * (2.2 + dW * 1.4) + (isBackWing ? 0.55 : 0)) * (0.045 + dW * 0.025);
  const usePhys = !!(chain && chain.ready);

  let p0, p1, p2, p3, span;
  if (usePhys) {
    p0 = [chain.x[0], chain.y[0]];
    p1 = [chain.x[1], chain.y[1]];
    p2 = [chain.x[2], chain.y[2]];
    p3 = [chain.x[3], chain.y[3]];
    span = chain.span || 180 * s;
  } else {
    const spread = (ex ? ex.wingSpread : 0.85) * (isBackWing ? 0.9 : 1.0);
    const lift = (ex ? ex.wingLift : 0.08) + (isBackWing ? 0.08 : 0);
    span = (158 + spread * 38 + dW * 24) * s;
    const archY = (-74 - spread * 46 - lift * 36 + beat * 54) * s;
    p0 = [root[0] + side * 6 * s, root[1] + 4 * s];
    p1 = [p0[0] + side * span * 0.38, p0[1] + archY * 0.92];
    p2 = [p0[0] + side * span * 0.78, p0[1] + archY * 1.08 + beat * 16 * s];
    p3 = [p0[0] + side * span * 1.04, p0[1] + archY * 0.56 + beat * 34 * s];
  }

  // Direção real atual da asa (acompanha quando chicoteia para a frente no ataque!)
  const wdx = p3[0] - p0[0], wdy = p3[1] - p0[1];
  const wSide = Math.abs(wdx) > 8 ? Math.sign(wdx) : side;
  const wingHeading = Math.atan2(wdy, wdx);
  const strikeW = chain ? chain.strike : 0;

  const evalArch = u => {
    const m = 1 - u;
    return [
      m * m * m * p0[0] + 3 * m * m * u * p1[0] + 3 * m * u * u * p2[0] + u * u * u * p3[0],
      m * m * m * p0[1] + 3 * m * m * u * p1[1] + 3 * m * u * u * p2[1] + u * u * u * p3[1],
    ];
  };
  // Direção física secundária das penas (puxadas pela cadeia de arrasto tx/ty)
  const evalTrail = u => {
    if (!usePhys) return null;
    const m = 1 - u;
    return [
      m * m * m * chain.tx[0] + 3 * m * m * u * chain.tx[1] + 3 * m * u * u * chain.tx[2] + u * u * u * chain.tx[3],
      m * m * m * chain.ty[0] + 3 * m * m * u * chain.ty[1] + 3 * m * u * u * chain.ty[2] + u * u * u * chain.ty[3],
    ];
  };
  const featherAngle = (u, base, defA, blend) => {
    const tr = evalTrail(u);
    if (!tr) return defA;
    const physA = Math.atan2(tr[1] - base[1], tr[0] - base[0]);
    const diff = Math.atan2(Math.sin(physA - defA), Math.cos(physA - defA));
    return defA + diff * blend;
  };

  ctx.save();
  // Rastro luminoso de corte durante golpes com as asas!
  if (usePhys && chain.hist && chain.hist.length >= 2) smlDrawWingSmear(ctx, chain, pal, dW, s);

  // Halo luminoso atrás da asa (dourado celestial na Forma 1, fogo infernal na Forma 2)
  const midA = evalArch(0.54);
  smlGlow(ctx, midA[0], midA[1] + 18 * s, span * 0.72, pal.rgb, (0.08 + (ex ? ex.glowW : 0.2) * 0.14 + strikeW * 0.24) * (isBackWing ? 0.65 : 1));

  // ---------- FORMA 1 (ou transição): ASAS BRANCAS ENORMES COM FÍSICA ----------
  if (dW < 0.96) {
    ctx.save();
    ctx.globalAlpha *= clamp(1 - (dW - 0.12) / 0.84, 0, 1);
    const inkA = isBackWing ? '#3d3646' : '#1b1624';
    const rimCol = pal.wingRim;

    // Camada 1: 11 Rêmiges Primárias longas dobrando com a física da cadeia
    const nPrim = 11;
    for (let i = nPrim - 1; i >= 0; i--) {
      const k = i / (nPrim - 1);
      const u = 0.22 + k * 0.78;
      const base = evalArch(u);
      const baseFan = wSide > 0
        ? lerp(1.36, -0.32, k) + beat * 0.22
        : Math.PI - lerp(1.36, -0.32, k) - beat * 0.22;
      // Em golpe de asa, as pontas alinham como lâminas na direção do corte!
      const strikeA = wingHeading + (wSide > 0 ? 1 : -1) * lerp(0.55, -0.06, k);
      const diffS = Math.atan2(Math.sin(strikeA - baseFan), Math.cos(strikeA - baseFan));
      const fanA = featherAngle(u, base, baseFan + diffS * strikeW * 0.72, 0.34 * (1 - strikeW * 0.5));
      const fLen = span * lerp(0.52, 0.86, Math.sin(Math.pow(k, 0.75) * Math.PI * 0.78 + 0.18)) * (1 + strikeW * 0.08);
      const fWid = (13.5 + (i > 6 ? 2.5 : 0)) * s;
      const tipX = base[0] + Math.cos(fanA) * fLen, tipY = base[1] + Math.sin(fanA) * fLen;
      const g = ctx.createLinearGradient(base[0], base[1], tipX, tipY);
      g.addColorStop(0, isBackWing ? pal.wingLo : pal.wingMid);
      g.addColorStop(0.58, isBackWing ? pal.wingMid : pal.wingHi);
      g.addColorStop(1, '#ffffff');
      smlDrawFeatherShape(ctx, base[0], base[1], fLen, fWid, fanA, pal, g, inkA);
      if (!isBackWing && i >= 6) {
        ctx.strokeStyle = rimCol;
        ctx.lineWidth = (1.35 + strikeW * 1.1) * s;
        ctx.beginPath();
        ctx.moveTo(base[0] + Math.cos(fanA) * fLen * 0.45, base[1] + Math.sin(fanA) * fLen * 0.45);
        ctx.lineTo(tipX, tipY);
        ctx.stroke();
      }
    }

    // Camada 2: 9 Coberturas Secundárias volumosas
    const nSec = 9;
    for (let i = nSec - 1; i >= 0; i--) {
      const k = i / (nSec - 1);
      const u = 0.1 + k * 0.72;
      const base = evalArch(u);
      const baseFan = wSide > 0
        ? lerp(1.42, -0.08, k) + beat * 0.18
        : Math.PI - lerp(1.42, -0.08, k) - beat * 0.18;
      const fanA = featherAngle(u, base, baseFan, 0.28);
      const fLen = span * lerp(0.32, 0.56, k);
      const fWid = 12.2 * s;
      const g = ctx.createLinearGradient(base[0], base[1], base[0] + Math.cos(fanA) * fLen, base[1] + Math.sin(fanA) * fLen);
      g.addColorStop(0, isBackWing ? '#9b94a9' : pal.wingLo);
      g.addColorStop(0.5, isBackWing ? pal.wingMid : pal.wingHi);
      g.addColorStop(1, '#fffdf7');
      smlDrawFeatherShape(ctx, base[0], base[1], fLen, fWid, fanA, pal, g, inkA);
    }

    // Camada 3: 7 Plumas de Ombro em arco elegante
    const nTop = 7;
    for (let i = nTop - 1; i >= 0; i--) {
      const k = i / (nTop - 1);
      const u = 0.02 + k * 0.52;
      const base = evalArch(u);
      const baseFan = wSide > 0
        ? lerp(1.28, 0.18, k) + beat * 0.14
        : Math.PI - lerp(1.28, 0.18, k) - beat * 0.14;
      const fanA = featherAngle(u, base, baseFan, 0.22);
      const fLen = span * lerp(0.22, 0.36, k);
      smlDrawFeatherShape(ctx, base[0], base[1], fLen, 10.4 * s, fanA, pal, isBackWing ? pal.wingMid : '#ffffff', inkA);
    }

    // Fio de luz celeste percorrendo a crista física da asa
    ctx.strokeStyle = rimCol;
    ctx.lineWidth = (isBackWing ? 1.8 : 2.8 + strikeW * 1.4) * s;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(p0[0], p0[1]);
    ctx.bezierCurveTo(p1[0], p1[1], p2[0], p2[1], p3[0], p3[1]);
    ctx.stroke();
    ctx.restore();
  }

  // Membranas escuras da manifestação demoníaca.
  if (dW > 0.08) {
    ctx.save();
    ctx.globalAlpha *= clamp((dW - 0.06) / 0.72, 0, 1);
    const tr1 = evalTrail(0.35), tr2 = evalTrail(0.72), tr3 = evalTrail(1);
    const claw = [p2[0] + wSide * 14 * s, p2[1] - 24 * s];
    const tips = [
      [p3[0] + wSide * 26 * s, p3[1] - 10 * s],
      tr3 ? [lerp(p2[0] + wSide * span * 0.36, tr3[0], 0.45), lerp(p2[1] + span * 0.42, tr3[1] + 24 * s, 0.45)] : [p2[0] + wSide * span * 0.36, p2[1] + span * 0.42],
      tr2 ? [lerp(p2[0] + wSide * span * 0.12, tr2[0], 0.5), lerp(p2[1] + span * 0.62, tr2[1] + 38 * s, 0.5)] : [p2[0] + wSide * span * 0.12, p2[1] + span * 0.62],
      tr1 ? [lerp(p1[0] + wSide * span * 0.06, tr1[0], 0.5), lerp(p1[1] + span * 0.68, tr1[1] + 42 * s, 0.5)] : [p1[0] + wSide * span * 0.06, p1[1] + span * 0.68],
      [p0[0] + wSide * span * 0.08, p0[1] + span * 0.56],
    ];

    for (let i = 0; i < tips.length - 1; i++) {
      const a = tips[i], b = tips[i + 1];
      const anchor = i < 2 ? p2 : p1;
      const scallop = [
        lerp(a[0], b[0], 0.5) - wSide * 14 * s,
        lerp(a[1], b[1], 0.5) - 18 * s + Math.sin(t * 5 + i * 1.9) * 2 * s,
      ];
      const mg = ctx.createLinearGradient(anchor[0], anchor[1], scallop[0], scallop[1]);
      mg.addColorStop(0, pal.wingShaft);
      mg.addColorStop(0.55, isBackWing ? pal.wingLo : pal.wingMid);
      mg.addColorStop(1, pal.wingHi);
      ctx.beginPath();
      ctx.moveTo(anchor[0], anchor[1]);
      ctx.lineTo(a[0], a[1]);
      ctx.quadraticCurveTo(scallop[0], scallop[1], b[0], b[1]);
      ctx.closePath();
      ctx.fillStyle = mg;
      ctx.fill();
      ctx.strokeStyle = '#140306';
      ctx.lineWidth = 2.4 * s;
      ctx.stroke();


    }

    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (let i = 0; i < tips.length; i++) {
      const anchor = i < 2 ? p2 : p1;
      ctx.strokeStyle = '#120306'; ctx.lineWidth = 5.4 * s;
      poly(ctx, [anchor, tips[i]]); ctx.stroke();
      ctx.strokeStyle = pal.wingHi; ctx.lineWidth = 1.6 * s;
      poly(ctx, [anchor, tips[i]]); ctx.stroke();
    }
    ctx.strokeStyle = '#120306'; ctx.lineWidth = 9.5 * s;
    poly(ctx, [p0, p1, p2, p3]); ctx.stroke();
    ctx.strokeStyle = pal.wingLo; ctx.lineWidth = 5.6 * s;
    poly(ctx, [p0, p1, p2, p3]); ctx.stroke();
    ctx.strokeStyle = pal.wingRim; ctx.lineWidth = 1.8 * s;
    poly(ctx, [p0, p1, p2, p3]); ctx.stroke();
    smlFill(ctx, [[p2[0] - wSide * 5 * s, p2[1]], claw, [p2[0] + wSide * 6 * s, p2[1] + 5 * s]], '#1a0408', pal.wingHi, 1.4 * s);
    ctx.restore();
  }

  ctx.restore();
}

function smlDrawWingsLayer(ctx, S, ex, t, frontPass) {
  const visible = ex ? ex.wingVisible : 0;
  if (visible < 0.02) return;
  ctx.globalAlpha *= visible;
  const f = Math.sign(S.face) || 1, s = S.R.s;
  const root = smlMix(S.hip, S.neck, 0.78);
  const pal = smlPal(ex ? ex.demonW : 0);
  const wB = ex && ex.wingB, wF = ex && ex.wingF;
  const bFront = !!(wB && wB.frontW > 0.45);
  const fFront = !!(wF && wF.frontW > 0.35);
  if (bFront === frontPass) {
    smlDrawSingleWing(ctx, [root[0] + f * 6 * s, root[1] - 4 * s], f, s, t, ex, pal, true, wB);
  }
  if (fFront === frontPass) {
    smlDrawSingleWing(ctx, [root[0] - f * 8 * s, root[1]], -f, s, t, ex, pal, false, wF);
  }
}

// Abas curtas do paletó.
function smlDrawJacketHem(ctx, view, kind, s, vis, pal) {
  const cloth = (view.cloths || []).find(c => c.cfg && c.cfg.sml === kind);
  if (!cloth || !cloth.ready) return;
  const column = cloth.column((cloth.cols - 1) >> 1, view.shakeX || 0);
  if (column.length < 2) return;
  const first = column[0], last = column[column.length - 1];
  ctx.save();
  ctx.globalAlpha = vis;
  smlFill(ctx, smlLimb(first, last, 9 * s, 10 * s), kind === 'tailB' ? pal.suitLo : pal.suit, pal.ink, 1.6);
  ctx.restore();
}

function smlDrawLeg(ctx, hip, knee, foot, s, f, R, pal, back) {
  const w0 = R.lw * 0.64, w1 = R.lw * 0.52, w2 = R.lw * 0.44;
  const col = back ? pal.suitLo : pal.suit;
  smlFill(ctx, smlLimb(hip, knee, w0, w1), col, pal.ink, 2);
  ctx.fillStyle = col; circle(ctx, knee[0], knee[1], w1 * 0.92); ctx.fill();
  smlFill(ctx, smlLimb(knee, foot, w1 * 0.94, w2), col, pal.ink, 1.9);

  if (!back) {
    const n = smlSide(hip, knee, w0 * 0.44);
    const from = smlMix(hip, knee, 0.16), to = smlMix(hip, knee, 0.86);
    ctx.strokeStyle = pal.suitHi;
    ctx.lineWidth = 1.3 * s;
    poly(ctx, [[from[0] + n[0], from[1] + n[1]], [to[0] + n[0], to[1] + n[1]]]);
    ctx.stroke();
  }

  const up = foot[1] < -4 ? Math.atan2(foot[1] - knee[1], foot[0] - knee[0]) - f * Math.PI / 2 : 0;
  ctx.save();
  ctx.translate(foot[0], Math.min(foot[1], -1));
  ctx.rotate(up);
  ctx.scale(f * s, s);
  smlFill(ctx, [[-8, -9], [-9, 1], [20, 1], [23, -3], [14, -8], [4, -9]], pal.shoe, pal.ink, 1.8);
  ctx.strokeStyle = pal.suitHi;
  ctx.lineWidth = 1.4;
  poly(ctx, [[7, -6], [17, -4]]); ctx.stroke();
  ctx.restore();
}

function smlDrawTorso(ctx, S, fr, pal) {
  const s = S.R.s, T = fr.T, tw = S.R.tw * 1.06;
  const at = (a, b) => [
    S.hip[0] + fr.ux * T * a + fr.nx * tw * b * fr.fa,
    S.hip[1] + fr.uy * T * a + fr.ny * tw * b * fr.fa,
  ];

  const light = at(1, 0.8), dark = at(0, -0.8);
  const g = ctx.createLinearGradient(light[0], light[1], dark[0], dark[1]);
  g.addColorStop(0, pal.suitHi); g.addColorStop(0.56, pal.suit); g.addColorStop(1, pal.suitLo);
  smlFill(ctx, [
    at(1.01, -0.55), at(0.85, -0.85), at(0.38, -0.61), at(0, -0.63),
    at(0, 0.65), at(0.4, 0.58), at(0.88, 0.82), at(1.02, 0.55),
  ], g, pal.ink, 2);
  // Camisa de colarinho aberto e lapelas estreitas.
  smlFill(ctx, [at(1.01, -0.22), at(1.01, 0.52), at(0.45, 0.24)], pal.shirt, pal.ink, 1.2);
  smlFill(ctx, [at(1.01, -0.07), at(1.01, 0.34), at(0.81, 0.19)], pal.skinSh, pal.ink, 0.8);
  smlFill(ctx, [at(0.98, -0.27), at(0.78, -0.43), at(0.46, 0.18), at(0.73, 0.03)], pal.lapelSh, pal.ink, 1.2);
  smlFill(ctx, [at(0.96, 0.49), at(0.77, 0.67), at(0.46, 0.18), at(0.72, 0.44)], pal.lapel, pal.ink, 1.2);
  const pocket = at(0.68, -0.48), pocketEnd = at(0.7, -0.26);
  ctx.strokeStyle = pal.shirt; ctx.lineWidth = 1.8 * s;
  poly(ctx, [pocket, pocketEnd]); ctx.stroke();
  const button = at(0.25, 0.2);
  ctx.fillStyle = pal.ink; circle(ctx, button[0], button[1], 1.7 * s); ctx.fill();
}

function smlDrawArm(ctx, sh, el, hand, s, f, R, pal, back) {
  const w0 = R.lw * 0.56, w1 = R.lw * 0.48, w2 = R.lw * 0.42;
  const sleeve = back ? pal.suitLo : pal.suit;
  const wrist = smlMix(el, hand, 0.84);
  smlFill(ctx, smlLimb(sh, el, w0, w1), sleeve, pal.ink, 1.9);
  ctx.fillStyle = sleeve; circle(ctx, sh[0], sh[1], w0 * 0.9); ctx.fill();
  circle(ctx, el[0], el[1], w1 * 0.88); ctx.fill();
  smlFill(ctx, smlLimb(el, wrist, w1 * 0.96, w2 * 0.98), sleeve, pal.ink, 1.9);
  smlFill(ctx, smlLimb(wrist, hand, w2 * 1.06, w2 * 0.94), pal.shirt, pal.ink, 1.4);

  const ha = Math.atan2(hand[1] - el[1], hand[0] - el[0]);
  ctx.save();
  ctx.translate(hand[0], hand[1]);
  ctx.rotate(ha);
  ctx.scale(s, s * f);
  const skin = back ? SML_PAL_ANGEL.skinSh : SML_PAL_ANGEL.skin;
  smlFill(ctx, [[-2, -4.8], [7, -5.2], [11, -1.5], [10, 4], [4, 5.4], [-2, 4.6]], skin, pal.ink, 1.5);
  ctx.restore();
}

function smlDrawHead(ctx, S, pal, dW) {
  const { p, hr } = smlHeadFrame(S), s = S.R.s;
  const c = S.head;
  ctx.strokeStyle = pal.ink; ctx.lineWidth = 9.5 * s; ctx.lineCap = 'round';
  poly(ctx, [S.neck, smlMix(S.neck, c, 0.58)]); ctx.stroke();
  ctx.strokeStyle = pal.skinSh; ctx.lineWidth = 6.4 * s;
  ctx.stroke();

  const light = p(0.35, 0.25);
  const fg = ctx.createRadialGradient(light[0], light[1], hr * 0.1, c[0], c[1], hr * 1.15);
  fg.addColorStop(0, pal.skinHi); fg.addColorStop(0.55, pal.skin); fg.addColorStop(1, pal.skinSh);
  smlFill(ctx, [
    p(-0.77, 0.62), p(-0.31, 0.94), p(0.35, 0.91), p(0.73, 0.58), p(0.81, 0.12),
    p(1.02, -0.13), p(0.8, -0.25), p(0.69, -0.67), p(0.36, -0.9), p(-0.3, -0.81), p(-0.75, -0.45),
  ], fg, pal.ink, 2);

  if (dW < 0.98) {
    ctx.save();
    ctx.globalAlpha *= 1 - dW;
    smlFill(ctx, [
      p(-0.85, -0.39), p(-1.02, 0.32), p(-0.78, 0.86), p(-0.38, 1.03), p(0.28, 1.14),
      p(0.65, 1.05), p(0.91, 0.72), p(0.61, 0.61), p(0.28, 0.78), p(-0.35, 0.59), p(-0.51, 0.02),
    ], pal.hair, pal.ink, 1.6);
    ctx.strokeStyle = pal.hairHi; ctx.lineWidth = 1.5 * s;
    poly(ctx, [p(0.59, 0.95), p(0.15, 0.98), p(-0.57, 0.71)]); ctx.stroke();
    smlFill(ctx, [p(-0.48, -0.32), p(0.02, -0.57), p(0.72, -0.5), p(0.65, -0.69), p(0.36, -0.86), p(-0.27, -0.73)], pal.hairHi, null);
    ctx.restore();
  }

  if (dW > 0.02) {
    ctx.save();
    ctx.globalAlpha *= dW;
    ctx.strokeStyle = pal.skinSh; ctx.lineWidth = 1.4 * s;
    for (const scar of [
      [p(-0.39, 0.81), p(-0.19, 0.52), p(-0.3, 0.19)],
      [p(0.42, 0.85), p(0.24, 0.54), p(0.42, 0.32)],
      [p(-0.54, -0.12), p(-0.19, -0.26), p(-0.14, -0.65)],
      [p(0.51, -0.18), p(0.28, -0.35), p(0.3, -0.57)],
    ]) {
      poly(ctx, scar); ctx.stroke();
    }
    ctx.restore();
  }

  smlFill(ctx, [p(0.28, 0.08), p(0.77, 0.12), p(0.59, -0.04), p(0.35, -0.04)], pal.ink, null);
  const eye = p(0.58, 0.055);
  if (dW > 0.15) smlGlow(ctx, eye[0], eye[1], 12 * s, '255,63,73', dW * 0.65);
  ctx.fillStyle = pal.eye; circle(ctx, eye[0], eye[1], (1.6 + dW) * s); ctx.fill();
  ctx.strokeStyle = pal.ink; ctx.lineWidth = 1.5 * s;
  poly(ctx, [p(0.25, 0.28), p(0.76, 0.22)]); ctx.stroke();
  poly(ctx, [p(0.35, -0.48), p(0.62, -0.49), p(0.76, -0.39)]); ctx.stroke();
}

function smlOutfit(dW, view, env) {
  const cine = env?.M?.cine;
  return smlPal(dW, cine?.id === 'smlInferno' && cine.a === view.extra?.F?.slot);
}

// ---------- sigilo na mão (poder angelical de luz / fogo infernal de Lúcifer) ----------
function smlDrawSigil(ctx, S, ex, env) {
  if (!S.sigil || ex.sAlpha < 0.03) return;
  const pal = smlPal(ex.demonW), t = env.time, s = S.R.s, heat = ex.glowW, a = S.hF, b = S.sigil;
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy);
  ctx.save();
  ctx.globalAlpha = ex.sAlpha * S.P[PX.vis];

  if (ex.aux === 0 || L < 26) {
    // Orbe da Estrela da Manhã / Bola de Fogo Infernal na palma
    const r = (10 + heat * 7 + ex.demonW * 4) * s;
    smlGlow(ctx, b[0], b[1], r * 2.8, pal.rgb, 0.48 + heat * 0.34);
    smlDrawStar(ctx, b[0], b[1], r, t * (1.8 + ex.demonW * 2.5), pal.spell, pal.ink, pal.spellHi);
  } else if (ex.aux === 1 || ex.aux === 4) {
    // Lança de Luz Celestial / Lança de Fogo do Abismo
    const nx = -dy / L, ny = dx / L, w0 = (ex.aux === 4 ? 10 : 6) * s, w1 = (ex.aux === 4 ? 18 : 11) * s;
    smlGlow(ctx, b[0], b[1], (34 + heat * 20) * s, pal.rgb, 0.55);
    smlFill(ctx, [
      [a[0] + nx * w0, a[1] + ny * w0], [b[0] + nx * w1 * 0.4, b[1] + ny * w1 * 0.4],
      [b[0] + (dx / L) * 24 * s, b[1] + (dy / L) * 24 * s],
      [b[0] - nx * w1 * 0.4, b[1] - ny * w1 * 0.4], [a[0] - nx * w0, a[1] - ny * w0],
    ], pal.spell, pal.ink, 2.0);
    ctx.strokeStyle = pal.spellHi; ctx.lineWidth = (ex.aux === 4 ? 4.4 : 2.6) * s;
    poly(ctx, [a, [b[0] + (dx / L) * 16 * s, b[1] + (dy / L) * 16 * s]]); ctx.stroke();
    smlDrawStar(ctx, a[0], a[1], 10 * s, t * 3, pal.spellHi, pal.ink);
  } else if (ex.aux === 2) {
    // Lâmina de Pluma Luminosa / Garra Flamejante
    const ang = Math.atan2(dy, dx);
    smlGlow(ctx, b[0], b[1], 36 * s, pal.rgb, 0.46);
    smlDrawFeatherShape(ctx, a[0], a[1], Math.max(L, 48 * s), (15 + heat * 5) * s, ang, pal, pal.spell, pal.ink);
    smlDrawFeatherShape(ctx, a[0], a[1], Math.max(L * 0.72, 34 * s), 7 * s, ang, pal, pal.spellHi, null);
  } else if (ex.aux === 3) {
    // Halo Celestial / Anel de Enxofre
    const r = (22 + heat * 12) * s;
    smlGlow(ctx, b[0], b[1], r * 2.2, pal.rgb, 0.48);
    ctx.strokeStyle = pal.ink; ctx.lineWidth = 6 * s; circle(ctx, b[0], b[1], r); ctx.stroke();
    ctx.strokeStyle = pal.spell; ctx.lineWidth = 3.2 * s; circle(ctx, b[0], b[1], r); ctx.stroke();
    smlDrawStar(ctx, b[0], b[1], r * 0.65, t * 2.4, pal.spellHi, pal.ink);
  }
  ctx.restore();
}

// ---------- enxame de plumas brancas / brasas + orbes de Graça / Chamas ----------
function smlDrawOrbit(ctx, ex, pal, front, s, vis) {
  if (!ex) return;
  const dW = ex.demonW;
  ctx.save();
  ctx.globalAlpha = vis;

  // Fragmentos surgem junto com as asas.
  if (ex.feathers.ready && ex.wingVisible > 0.08) {
    ctx.globalAlpha = vis * ex.wingVisible;
    for (let i = 0; i < ex.feathers.items.length; i++) {
      const q = ex.feathers.items[i];
      if ((q.depth >= 0) !== front) continue;
      const k = 0.72 + 0.32 * q.depth;
      const yOff = Math.sin(ex.t * 0.06 + i * 1.4) * 6 * s;
      if (dW < 0.5) {
        smlDrawFeatherShape(ctx, q.x, q.y + yOff, 14 * k * q.sz * s, 4.4 * k * s, q.a * 0.6 + Math.sin(ex.t * 0.05 + i) * 0.4, pal, '#ffffff', '#3d3646');
      } else {
        const r = 4.6 * k * q.sz * s;
        ctx.save();
        ctx.translate(q.x, q.y + yOff);
        ctx.rotate(ex.t * 0.12 + i);
        smlFill(ctx, [[0, -r * 1.7], [r * 0.9, 0], [0, r * 1.4], [-r * 0.9, 0]], i % 2 ? '#ff6220' : '#fff0a6', '#1b0408', 1.0);
        ctx.restore();
      }
    }
  }

  ctx.globalAlpha = vis;
  // Orbes de Graça (estrelas douradas) ou Chamas do Abismo (chamas carmesim)
  if (ex.orbit.ready && ex.lit > 0) {
    for (let i = 0; i < ex.lit && i < SML_ORBIT_N; i++) {
      const q = ex.orbit.items[i];
      if ((q.depth >= 0) !== front) continue;
      const k = 0.8 + 0.26 * q.depth, pop = i === ex.lit - 1 ? 1 + ex.litPop * 0.85 : 1;
      smlDrawStar(ctx, q.x, q.y, 8.5 * k * pop * s, ex.t * 0.06 + i, pal.spell, pal.ink, pal.spellHi);
    }
  }
  ctx.restore();
}

// ---------- escudo SB: Manto de Plumas (Forma 1) / Anel de Enxofre (Forma 2) ----------
function smlDrawShield(ctx, ex, S, t) {
  const k = Ease.back(clamp(ex.shieldW, 0, 1));
  if (k < 0.04) return;
  const pal = smlPal(ex.demonW), cx = S.hip[0], cy = S.hip[1] - 32 * S.R.s, rx = 104 * k, ry = 122 * k;
  ctx.save();
  ctx.globalAlpha = Math.min(1, ex.shieldW * 1.4);
  smlGlow(ctx, cx, cy, rx * 1.35, pal.rgb, 0.24 + ex.shieldHit * 0.35);
  ctx.strokeStyle = pal.ink; ctx.lineWidth = 6 + ex.shieldHit * 4;
  ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, TAU); ctx.stroke();
  ctx.strokeStyle = pal.spell; ctx.lineWidth = 3 + ex.shieldHit * 2.5;
  ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, TAU); ctx.stroke();
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * TAU + t * (ex.demonW > 0.5 ? 2.4 : 1.1);
    const px = cx + Math.cos(a) * rx, py = cy + Math.sin(a) * ry;
    if (ex.demonW < 0.5) smlDrawFeatherShape(ctx, px, py, 18 * k, 5.5 * k, a + Math.PI / 2, pal, '#ffffff', pal.ink);
    else smlDrawStar(ctx, px, py, 9 * k, a, '#ff521c', '#180306', '#fff0a6');
  }
  ctx.restore();
}

// ==================== LIGAÇÃO COM CHAR_DEFS.samael.look & HUD ====================
Object.assign(CHAR_DEFS.samael.look, {
  attach: smlAttach,

  hudLabel(M, F) {
    if (!F || F.smlGrace === undefined) return null;
    if (F.smlDemonT > 0) {
      if (F.smlStacks >= 6 && !F.smlEndPending) return { text: 'ALÉM DA CRIAÇÃO PRONTO!', color: '#ffe478' };
      return { text: `ROSTO DO DIABO ${Math.ceil(F.smlDemonT / 60)}s`, color: '#ff5238' };
    }
    if (F.smlPriceT > 0) return { text: 'CINZAS DA ALVA', color: '#b5a29c' };
    return { text: `SAMAEL · GRAÇA ${F.smlGrace}/6`, color: '#fff0ba' };
  },

  hudDraw(ctx, M, F, B) {
    if (!F || F.smlGrace === undefined) return;
    const K = B.K, demon = F.smlDemonT > 0;
    const n = demon ? (F.smlStacks || 0) : (F.smlGrace || 0), max = 6;
    const pal = smlPal(demon ? 1 : 0);
    const gap = 28 * K, y = B.y - 54 * K;
    const totalW = gap * max + 14 * K;
    const bx = B.side === 0 ? B.x - 4 * K : B.x + B.w - totalW + 4 * K;

    ctx.save();
    ctx.fillStyle = demon ? 'rgba(32,4,8,0.82)' : 'rgba(14,14,22,0.78)';
    ctx.fillRect(bx, y - 15 * K, totalW, 30 * K);
    ctx.strokeStyle = demon ? (n >= max ? '#ffe478' : '#e62828') : '#d4b054';
    ctx.lineWidth = 1.5 * K;
    ctx.strokeRect(bx, y - 15 * K, totalW, 30 * K);

    for (let i = 0; i < max; i++) {
      const x = B.side === 0 ? B.x + 3 * K + gap * (i + 0.5) : B.x + B.w - 3 * K - gap * (i + 0.5);
      if (i < n) {
        const pulse = demon && n >= max ? 1 + 0.16 * Math.sin(((M && M.frame) || 0) * 0.25 + i) : 1;
        smlDrawStar(ctx, x, y, 10.5 * K * pulse, demon ? 0.2 : 0, pal.spell, pal.ink, pal.spellHi);
      } else {
        smlDrawStar(ctx, x, y, 8.5 * K, 0, 'rgba(255,255,255,0.1)', 'rgba(255,255,255,0.22)');
      }
    }

    // Barra de duração da Forma Lúcifer (ou recuperação em cinzas)
    if (demon || F.smlPriceT > 0) {
      const frac = demon ? clamp(F.smlDemonT / SML_DEMON_LIFE, 0, 1) : clamp(F.smlPriceT / SML_PRICE_LIFE, 0, 1);
      const fw = B.w * frac, h = 7 * K, ty = B.y + B.h + 7 * K;
      ctx.fillStyle = 'rgba(0,0,0,0.76)';
      ctx.fillRect(B.x - 3 * K, ty - 3 * K, B.w + 6 * K, h + 6 * K);
      const barCol = demon ? (n >= max ? '#ffb830' : '#e62228') : '#756666';
      ctx.fillStyle = barCol;
      if (B.side === 0) ctx.fillRect(B.x, ty, fw, h);
      else ctx.fillRect(B.x + B.w - fw, ty, fw, h);
    }
    ctx.restore();
  },

  drawBack(ctx, S, view, env) {
    const ex = view.extra, vis = S.P[PX.vis], s = S.R.s, dW = ex ? ex.demonW : 0;
    const pal = smlOutfit(dW, view, env), t = (env && env.time) || 0;
    ctx.save();
    ctx.globalAlpha = vis;
    smlDrawWingsLayer(ctx, S, ex, t, false);
    ctx.restore();
    smlDrawJacketHem(ctx, view, 'tailB', s, vis, pal);
    smlDrawJacketHem(ctx, view, 'tailF', s, vis, pal);
    if (ex) smlDrawOrbit(ctx, ex, pal, false, s, vis);
  },

  drawBody(ctx, S, view, env) {
    const s = S.R.s, f = Math.sign(S.face) || 1, R = S.R, ex = view.extra;
    const dW = ex ? ex.demonW : 0, pal = smlOutfit(dW, view, env), fr = smlBodyFrame(S);
    ctx.save();
    ctx.globalAlpha = S.P[PX.vis];
    smlDrawLeg(ctx, S.hip, S.kB, S.fB, s, f, R, pal, true);
    smlDrawArm(ctx, S.sh, S.eB, S.hB, s, f, R, pal, true);
    smlDrawLeg(ctx, S.hip, S.kF, S.fF, s, f, R, pal, false);
    smlDrawTorso(ctx, S, fr, pal);
    smlDrawHead(ctx, S, pal, dW);
    ctx.restore();
  },

  drawFront(ctx, S, view, env) {
    const s = S.R.s, f = Math.sign(S.face) || 1, R = S.R, ex = view.extra;
    const dW = ex ? ex.demonW : 0, pal = smlOutfit(dW, view, env), vis = S.P[PX.vis];
    const t = (env && env.time) || 0;
    ctx.save();
    ctx.globalAlpha = vis;
    smlDrawArm(ctx, S.sh, S.eF, S.hF, s, f, R, pal, false);
    smlDrawWingsLayer(ctx, S, ex, t, true);
    ctx.restore();
    if (ex) {
      smlDrawOrbit(ctx, ex, pal, true, s, vis);
      if (ex.shieldW > 0.02) smlDrawShield(ctx, ex, S, t);
      smlDrawSigil(ctx, S, ex, env || { time: t });
    }
  },
});
