// Desenho do Carcereiro do Inferno: correntes elo a elo (seguindo a física do motor 2.0), o gancho
// na ponta da corrente da frente, a bola de ferro cravejada na de trás, algemas e voltas de corrente
// nos antebraços, a gola de ferro com o elo quebrado, chifres, olhos em brasa e rachaduras
// incandescentes pelo corpo. As correntes esquentam (laranja) nos golpes de fogo e quando chicoteiam.
'use strict';

const IRON = '#3b3a40', IRON_DARK = '#18171b', IRON_HI = '#7a7882', EMBER_HOT = '255,190,110';

// cor do ferro esquentando até a brasa
function ironHeat(k) { return k > 0.02 ? mixHex(IRON_HI, '#ff7a2a', clamp(k, 0, 1)) : IRON_HI; }

// pontos ao longo de uma polilinha a cada `sp` (posição e direção de cada elo)
function chainSamples(pts, sp) {
  const out = [];
  let carry = 0;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy);
    if (L < 1e-3) continue;
    const ux = dx / L, uy = dy / L;
    let d = carry;
    while (d <= L) { out.push([a[0] + ux * d, a[1] + uy * d, ux, uy]); d += sp; }
    carry = d - L;
  }
  return out;
}

// corrente elo a elo: um elo de frente (anel) e um de lado (barra), alternados
function drawChainLinks(ctx, pts, s, heat, alpha = 1) {
  if (!pts || pts.length < 2) return;
  const sp = 6.4 * s, k = clamp(heat, 0, 1);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (k > 0.05) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = `rgba(255,110,40,${0.28 * k})`; ctx.lineWidth = 10 * s;
    poly(ctx, pts); ctx.stroke();
    ctx.restore();
  }
  ctx.strokeStyle = IRON_DARK; ctx.lineWidth = 3.4 * s;
  poly(ctx, pts); ctx.stroke();
  const col = ironHeat(k);
  const L = chainSamples(pts, sp);
  for (let i = 0; i < L.length; i++) {
    const [x, y, ux, uy] = L[i];
    if (i % 2 === 0) {
      ctx.strokeStyle = IRON_DARK; ctx.lineWidth = 3.2 * s;
      ctx.beginPath(); ctx.ellipse(x, y, sp * 0.62, sp * 0.36, Math.atan2(uy, ux), 0, TAU); ctx.stroke();
      ctx.strokeStyle = col; ctx.lineWidth = 1.5 * s;
      ctx.beginPath(); ctx.ellipse(x, y, sp * 0.62, sp * 0.36, Math.atan2(uy, ux), 0, TAU); ctx.stroke();
    } else {
      ctx.strokeStyle = col; ctx.lineWidth = 2.2 * s;
      poly(ctx, [[x - ux * sp * 0.55, y - uy * sp * 0.55], [x + ux * sp * 0.55, y + uy * sp * 0.55]]); ctx.stroke();
    }
  }
  ctx.restore();
}

// gancho: argola, haste e a curva com farpa; o fio da curva fica em brasa quando esquenta
function drawHook(ctx, x, y, ux, uy, f, s, heat) {
  const nx = -uy * f, ny = ux * f; // lado para onde a curva do gancho abre
  const P = (a, b) => [x + ux * a * s + nx * b * s, y + uy * a * s + ny * b * s];
  const k = clamp(heat, 0, 1);
  const curve = [P(2, 0), P(16, 0)];
  for (let i = 0; i <= 10; i++) { const a = -Math.PI / 2 + (i / 10) * (Math.PI * 1.35); curve.push(P(16 + Math.cos(a) * 10, 10 + Math.sin(a) * 10)); }
  const tip = curve[curve.length - 1], barb = P(4.5, 9);
  ctx.save();
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (k > 0.05) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const c = P(15, 8), g = ctx.createRadialGradient(c[0], c[1], 0, c[0], c[1], 30 * s);
    g.addColorStop(0, `rgba(255,150,60,${0.55 * k})`); g.addColorStop(1, 'rgba(255,80,20,0)');
    ctx.fillStyle = g; circle(ctx, c[0], c[1], 30 * s); ctx.fill();
    ctx.restore();
  }
  ctx.strokeStyle = IRON_DARK; ctx.lineWidth = 7 * s;
  poly(ctx, curve); ctx.stroke();
  poly(ctx, [tip, barb]); ctx.stroke();
  ctx.strokeStyle = IRON; ctx.lineWidth = 4 * s;
  poly(ctx, curve); ctx.stroke();
  poly(ctx, [tip, barb]); ctx.stroke();
  // fio interno da curva
  ctx.strokeStyle = k > 0.05 ? `rgb(255,${(150 + 90 * k) | 0},${(90 + 60 * k) | 0})` : IRON_HI;
  ctx.lineWidth = 1.4 * s;
  poly(ctx, curve.slice(2)); ctx.stroke();
  // argola
  ctx.strokeStyle = IRON_DARK; ctx.lineWidth = 3.4 * s;
  circle(ctx, x, y, 4.2 * s); ctx.stroke();
  ctx.strokeStyle = ironHeat(k); ctx.lineWidth = 1.6 * s;
  circle(ctx, x, y, 4.2 * s); ctx.stroke();
  ctx.restore();
}

// bola de ferro cravejada, com rachaduras em brasa quando esquenta
function drawIronBall(ctx, x, y, s, heat, spin) {
  const r = 12.5 * s, k = clamp(heat, 0, 1);
  ctx.save();
  if (k > 0.05) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(x, y, r * 0.5, x, y, r * 3);
    g.addColorStop(0, `rgba(255,130,50,${0.5 * k})`); g.addColorStop(1, 'rgba(255,70,20,0)');
    ctx.fillStyle = g; circle(ctx, x, y, r * 3); ctx.fill();
    ctx.restore();
  }
  // cravos
  ctx.fillStyle = IRON_DARK;
  for (let i = 0; i < 8; i++) {
    const a = spin + i * TAU / 8, ca = Math.cos(a), sa = Math.sin(a);
    poly(ctx, [[x + ca * r * 0.7 - sa * 4 * s, y + sa * r * 0.7 + ca * 4 * s], [x + ca * (r + 7.5 * s), y + sa * (r + 7.5 * s)], [x + ca * r * 0.7 + sa * 4 * s, y + sa * r * 0.7 - ca * 4 * s]]);
    ctx.closePath(); ctx.fill();
  }
  const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
  g.addColorStop(0, '#6a6872'); g.addColorStop(1, '#1c1b20');
  ctx.fillStyle = g; circle(ctx, x, y, r); ctx.fill();
  ctx.strokeStyle = IRON_DARK; ctx.lineWidth = 2; ctx.stroke();
  if (k > 0.05) {
    const rr = rng(7);
    ctx.strokeStyle = `rgba(${EMBER_HOT},${0.4 + 0.6 * k})`; ctx.lineWidth = 1.6 * s;
    for (let i = 0; i < 3; i++) {
      const a = spin * 0.7 + rr() * TAU;
      ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * r * 0.15, y + Math.sin(a) * r * 0.15);
      ctx.lineTo(x + Math.cos(a + 0.4) * r * 0.55, y + Math.sin(a + 0.4) * r * 0.55);
      ctx.lineTo(x + Math.cos(a - 0.1) * r * 0.9, y + Math.sin(a - 0.1) * r * 0.9);
      ctx.stroke();
    }
  }
  ctx.restore();
}

// antebraço: três voltas de corrente e a algema de ferro no pulso
function drawShackle(ctx, e, h, R, heat) {
  const dx = h[0] - e[0], dy = h[1] - e[1], L = Math.hypot(dx, dy) || 1;
  const ux = dx / L, uy = dy / L, nx = -uy, ny = ux, s = R.s, w = R.lw * 0.62;
  ctx.save();
  ctx.lineCap = 'round';
  // voltas de corrente em diagonal pelo antebraço (elos achatados contra o braço)
  for (const u of [0.32, 0.5]) {
    const x = e[0] + dx * u, y = e[1] + dy * u, a = Math.atan2(ny, nx) + 0.5;
    ctx.strokeStyle = IRON_DARK; ctx.lineWidth = 2.6 * s;
    ctx.beginPath(); ctx.ellipse(x, y, w + 1, 2.4 * s, a, 0, TAU); ctx.stroke();
    ctx.strokeStyle = ironHeat(heat * 0.6); ctx.lineWidth = 1.2 * s;
    ctx.beginPath(); ctx.ellipse(x, y, w + 1, 2.4 * s, a, 0, TAU); ctx.stroke();
  }
  // algema: aro de ferro pouco mais largo que o pulso, com a borda acesa quando esquenta
  const cx = e[0] + dx * 0.8, cy = e[1] + dy * 0.8, half = R.lw * 0.56, len = 3.4 * s;
  ctx.strokeStyle = IRON_DARK; ctx.lineWidth = len * 2 + 2.5;
  poly(ctx, [[cx - nx * half, cy - ny * half], [cx + nx * half, cy + ny * half]]); ctx.stroke();
  ctx.strokeStyle = IRON; ctx.lineWidth = len * 2;
  poly(ctx, [[cx - nx * half, cy - ny * half], [cx + nx * half, cy + ny * half]]); ctx.stroke();
  ctx.strokeStyle = heat > 0.05 ? `rgba(${EMBER_HOT},${0.5 + 0.5 * heat})` : IRON_HI; ctx.lineWidth = 1.1;
  poly(ctx, [[cx - nx * half + ux * len * 0.6, cy - ny * half + uy * len * 0.6], [cx + nx * half + ux * len * 0.6, cy + ny * half + uy * len * 0.6]]); ctx.stroke();
  ctx.restore();
}

// rachaduras incandescentes: linhas tortas fixas em cada osso, pulsando devagar
const IF_CRACK_BONES = [['sh', 'eF', 2], ['eF', 'hF', 1], ['kF', 'fF', 1], ['neck', 'sh', 1]];
function infernalCracks(view) {
  if (view.cracks) return view.cracks;
  const rr = rng(97 + view.slot * 13);
  view.cracks = [];
  for (const [a, b, n] of IF_CRACK_BONES) {
    for (let k = 0; k < n; k++) {
      const u0 = 0.18 + rr() * 0.3, pts = [];
      for (let i = 0; i < 5; i++) pts.push([u0 + i * (0.1 + rr() * 0.05), (rr() - 0.5) * 1.1]);
      view.cracks.push({ a, b, pts, ph: rr() * TAU });
    }
  }
  return view.cracks;
}
function drawEmberCracks(ctx, S, view, t, glow) {
  const R = S.R;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const c of infernalCracks(view)) {
    const A = S[c.a], B = S[c.b];
    if (!A || !B) continue;
    const dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
    const half = (c.a === 'hip' && c.b === 'neck' ? R.tw : R.lw) * 0.42;
    const pts = c.pts.map(([u, o]) => [A[0] + dx * u + nx * o * half, A[1] + dy * u + ny * o * half]);
    const a = clamp(0.4 + 0.3 * Math.sin(t * 2.6 + c.ph) + glow * 0.5, 0, 1);
    ctx.strokeStyle = `rgba(255,90,30,${0.55 * a})`; ctx.lineWidth = 3.4;
    poly(ctx, pts); ctx.stroke();
    ctx.strokeStyle = `rgba(${EMBER_HOT},${0.8 * a})`; ctx.lineWidth = 1.2;
    poly(ctx, pts); ctx.stroke();
  }
  ctx.restore();
}

// chifres curvos para trás, gola de ferro e olhos em brasa
function drawInfernalHead(ctx, S, look, t, glow) {
  const R = S.R, hr = R.hr, f = S.face;
  let ux = S.head[0] - S.neck[0], uy = S.head[1] - S.neck[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  const fx = -uy * f, fy = ux * f; // frente do rosto (achata no giro)
  const H = S.head;
  const horn = (back) => {
    const o = back ? -0.45 : 0.18, k = back ? 0.82 : 1;
    const root = [H[0] + ux * hr * 0.62 + fx * hr * o, H[1] + uy * hr * 0.62 + fy * hr * o];
    const ctl = [root[0] + ux * hr * 0.95 * k + fx * hr * 0.35, root[1] + uy * hr * 0.95 * k + fy * hr * 0.35];
    const tip = [root[0] + ux * hr * 1.05 * k - fx * hr * 0.75 * k, root[1] + uy * hr * 1.05 * k - fy * hr * 0.75 * k];
    const pts = [];
    for (let i = 0; i <= 8; i++) {
      const u = i / 8, a = (1 - u) * (1 - u), b = 2 * u * (1 - u), c = u * u;
      pts.push([a * root[0] + b * ctl[0] + c * tip[0], a * root[1] + b * ctl[1] + c * tip[1]]);
    }
    ctx.fillStyle = back ? '#120a09' : look.horns;
    taper(ctx, pts, 8.5 * R.s * k, 1.2); ctx.fill();
    ctx.strokeStyle = `rgba(${EMBER_HOT},${0.35 + 0.3 * glow})`; ctx.lineWidth = 1.2;
    poly(ctx, pts.slice(5)); ctx.stroke();
  };
  horn(true);
  horn(false);
  // gola de ferro: aro justo no pescoço, entre o tronco e a cabeça
  const nk = [lerp(S.neck[0], H[0], 0.14), lerp(S.neck[1], H[1], 0.14)];
  const px = -uy, py = ux, cw = R.tw * 0.5;
  ctx.lineCap = 'round';
  ctx.strokeStyle = IRON_DARK; ctx.lineWidth = 8.5 * R.s;
  poly(ctx, [[nk[0] - px * cw, nk[1] - py * cw], [nk[0] + px * cw, nk[1] + py * cw]]); ctx.stroke();
  ctx.strokeStyle = IRON; ctx.lineWidth = 6 * R.s;
  poly(ctx, [[nk[0] - px * cw, nk[1] - py * cw], [nk[0] + px * cw, nk[1] + py * cw]]); ctx.stroke();
  ctx.strokeStyle = IRON_HI; ctx.lineWidth = 1.2;
  poly(ctx, [[nk[0] - px * cw + ux * 2, nk[1] - py * cw + uy * 2], [nk[0] + px * cw + ux * 2, nk[1] + py * cw + uy * 2]]); ctx.stroke();
  // olhos em brasa (o de trás quase escondido)
  const pulse = 0.75 + 0.25 * Math.sin(t * 4.2);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const E = [H[0] + fx * hr * 0.5 + ux * hr * 0.05, H[1] + fy * hr * 0.5 + uy * hr * 0.05];
  const g = ctx.createRadialGradient(E[0], E[1], 0, E[0], E[1], 14);
  g.addColorStop(0, `rgba(255,170,70,${0.7 * pulse})`); g.addColorStop(1, 'rgba(255,80,20,0)');
  ctx.fillStyle = g; circle(ctx, E[0], E[1], 14); ctx.fill();
  ctx.strokeStyle = `rgba(255,236,170,${pulse})`; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
  poly(ctx, [[E[0] - fx * 4 + ux * 1.2, E[1] - fy * 4 + uy * 1.2], [E[0] + fx * 4.5 - ux * 1.6, E[1] + fy * 4.5 - uy * 1.6]]); ctx.stroke();
  if (Math.abs(f) > 0.3) {
    const E2 = [H[0] + fx * hr * 0.12 + ux * hr * 0.08, H[1] + fy * hr * 0.12 + uy * hr * 0.08];
    ctx.strokeStyle = `rgba(255,200,120,${0.45 * pulse})`; ctx.lineWidth = 2;
    poly(ctx, [[E2[0] - fx * 2.5, E2[1] - fy * 2.5], [E2[0] + fx * 3, E2[1] + fy * 3 - uy]]); ctx.stroke();
  }
  ctx.restore();
}

// ponta de uma corrente: posição e direção do último elo
function chainEnd(pts) {
  const n = pts.length, a = pts[n - 2], b = pts[n - 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  return [b[0], b[1], (b[0] - a[0]) / L, (b[1] - a[1]) / L];
}

Object.assign(CHAR_DEFS.infernal.look, {
  attach(view) { return new IfRig(view); },
  // o estado do grilhão, ao lado do medidor
  hudLabel(M, F, O) {
    if (!O || !(O.boundT > 0) || O.boundBy !== F.slot) return (F.ifStrain || 0) >= 1 ? { text: 'FERRO QUENTE', color: '#ffb074' } : null;
    const n = O.ifLinks || 0;
    if (n >= IF_LINK_MAX) return { text: `SENTENÇA ${Math.ceil(O.boundT / 60)}s`, color: '#ffe0a0' };
    return { text: `PRESO ${Math.ceil(O.boundT / 60)}s · ELOS ${n}/${IF_LINK_MAX}`, color: '#ffc08a' };
  },
  // os elos forjados e a tensão guardada, numa tira abaixo do medidor
  hudDraw(ctx, M, F, B) {
    const O = M.fighters[1 - F.slot], K = B.K, h = 7 * K, y = B.y + B.h + 7 * K, w = B.w * 0.62, x = B.side === 0 ? B.x : B.x + B.w - w;
    const st = clamp((F.ifStrain || 0) / IF_STRAIN_MAX, 0, 1), bound = O && O.boundT > 0 && O.boundBy === F.slot;
    if (!bound && st <= 0) return;
    ctx.fillStyle = 'rgba(0,0,0,0.75)'; ctx.fillRect(x - 3 * K, y - 3 * K, w + 6 * K, h + 6 * K);
    const fw = w * st;
    ctx.fillStyle = st >= 0.7 ? '#ff8a3a' : '#c2471a';
    if (B.side === 0) ctx.fillRect(x, y, fw, h); else ctx.fillRect(x + w - fw, y, fw, h);
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    if (B.side === 0) ctx.fillRect(x, y, fw, h * 0.34); else ctx.fillRect(x + w - fw, y, fw, h * 0.34);
    if (!bound) return;
    const n = O.ifLinks || 0, ex = B.side === 0 ? x + w + 16 * K : x - 16 * K, dir = B.side === 0 ? 1 : -1;
    for (let i = 0; i < IF_LINK_MAX; i++) {
      const cx = ex + dir * i * 19 * K, cy = y + h / 2;
      ctx.lineWidth = 5.4 * K; ctx.strokeStyle = 'rgba(0,0,0,0.8)';
      ctx.beginPath(); ctx.ellipse(cx, cy, 8.5 * K, 5.5 * K, 0, 0, TAU); ctx.stroke();
      ctx.lineWidth = 2.8 * K; ctx.strokeStyle = i < n ? '#ffa45c' : '#5b5a60';
      ctx.beginPath(); ctx.ellipse(cx, cy, 8.5 * K, 5.5 * K, 0, 0, TAU); ctx.stroke();
    }
  },
  // atrás do corpo: a corrente do grilhão, as chaves, a corrente da bola de ferro e as voltas no antebraço de trás
  drawBack(ctx, S, view) {
    const C = view.chains, s = S.R.s, heat = C ? C.heatB : 0;
    if (view.extra) { view.extra.draw(ctx, s); drawIfKeys(ctx, view.extra, s); }
    drawIfLeg(ctx, S, S.hip, S.kB, S.fB, true, s);
    drawShackle(ctx, S.eB, S.hB, S.R, heat);
    if (!S.chainB) return;
    drawChainLinks(ctx, S.chainB, s, heat);
    const [x, y] = chainEnd(S.chainB);
    drawIronBall(ctx, x, y, s, heat, (x + y) * 0.02);
  },
  // sobre o corpo: rachaduras em brasa, as correntes de enfeite, chifres, gola e olhos
  drawBody(ctx, S, view, env) {
    const glow = S.P[PX.glow], s = S.R.s;
    drawIfLeg(ctx, S, S.hip, S.kF, S.fF, false, s);
    drawIfTorso(ctx, S, s, glow, env.time);
    drawEmberCracks(ctx, S, view, env.time, glow);
    drawIfFur(ctx, S, s);
    if (S.chainX) for (const pts of S.chainX) drawChainLinks(ctx, pts, s * 0.8, glow * 0.6);
    drawInfernalHead(ctx, S, this, env.time, glow);
    drawIfMask(ctx, S, s);
  },
  // na frente: as voltas e a algema do braço da frente e a corrente do gancho
  drawFront(ctx, S, view) {
    const C = view.chains, s = S.R.s, heat = C ? C.heatF : 0;
    drawShackle(ctx, S.eF, S.hF, S.R, heat);
    drawIfPauldron(ctx, S, s, S.P[PX.glow]);
    if (!S.chainF) return;
    drawChainLinks(ctx, S.chainF, s, heat);
    const [x, y, ux, uy] = chainEnd(S.chainF);
    drawHook(ctx, x, y, ux, uy, Math.sign(S.face) || 1, s, heat);
  },
});
