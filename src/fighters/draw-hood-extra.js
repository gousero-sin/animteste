// Chapeuzinho Verde: a Amora (gata preta de olhos âmbar, coleira com meia-lua e aro de luz âmbar nas costas), o halo do
// eclipse da Herdeira (disco negro de anel esmeralda e o anel de fases da lua; fumaça verde-negra no chão), a cúpula da
// Custódia (vidro verde com vinhas e meias-luas gravadas, rachando em três estágios — arte 8), a constelação das marcas
// sobre a cabeça do rival e o HUD (o medalhão com as cinco contas, as luas negras, os três frascos e o anel das Treze Luas).
'use strict';

// ---------- Amora ----------
function chvDrawCat(ctx, ex, s, vis, env) {
  if (!ex || ex.cat.x === null || !Number.isFinite(ex.cat.x)) return;
  const c = ex.cat, K = chvPal(), a = vis * (1 - c.away) * (1 - c.hide * 0.55);
  if (a < 0.03) return;
  const k = s * (1 - c.hide * 0.3), f = c.face || 1, x = c.x, walk = c.mode === 'walk', t = ex.t, arch = c.arch;
  ctx.save(); ctx.globalAlpha = a; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  // a cauda (física)
  if (c.tail.ready) {
    const pts = catmullPts(c.tail.pts.map(p => [p[0], p[1]]), 2), band = chvBand(pts, 6 * k * (1 + arch * 0.6), 3 * k);
    chvShape(ctx, band.outline, K.cat, CHV_INK, 1.4);
  }
  ctx.translate(x, 0); ctx.scale(f * k, k);
  const leg = (bx, ph) => { const sw = walk ? Math.sin(c.walk + ph) * 6 : 0; chvShape(ctx, [[bx - 2, -10], [bx + 2, -10], [bx + 2 + sw, 0], [bx - 2 + sw, 0]], K.cat, CHV_INK, 1.2); };
  if (walk) {
    leg(-10, 0); leg(10, Math.PI);
    chvShape(ctx, [[-16, -10], [-14, -22 - arch * 6], [6, -24 - arch * 8], [16, -18], [14, -8], [-12, -8]], K.cat, CHV_INK, 1.6);
    leg(-6, Math.PI); leg(14, 0);
  } else {
    // sentada: o corpo em gota, as patas da frente retas
    chvShape(ctx, [[-14, 0], [-16, -12], [-10, -24 - arch * 8], [2, -30 - arch * 6], [8, -24], [8, -6], [12, 0]], K.cat, CHV_INK, 1.6);
    chvShape(ctx, [[4, -16], [8, -16], [9, 0], [3, 0]], K.cat, CHV_INK, 1.2);
  }
  // o aro de luz âmbar nas costas (lê no palco escuro)
  ctx.strokeStyle = `rgba(255,190,90,0.8)`; ctx.lineWidth = 1.4;
  ctx.beginPath(); if (walk) { ctx.moveTo(-14, -23 - arch * 6); ctx.quadraticCurveTo(-4, -27 - arch * 8, 8, -25); } else { ctx.moveTo(-15, -13); ctx.quadraticCurveTo(-12, -26 - arch * 8, 0, -31 - arch * 6); } ctx.stroke();
  // a cabeça: orelhas, olhos âmbar, focinho; a coleira com a meia-lua
  const hx = walk ? 18 : 8, hy = walk ? -26 - arch * 6 : -34 - arch * 6;
  chvShape(ctx, [[hx - 8, hy + 5], [hx - 8, hy - 3], [hx - 7, hy - 11], [hx - 3, hy - 6], [hx + 3, hy - 6], [hx + 6, hy - 12], [hx + 8, hy - 2], [hx + 9, hy + 3], [hx + 4, hy + 8], [hx - 4, hy + 8]], K.cat, CHV_INK, 1.5);
  ctx.fillStyle = K.catEye; ctx.beginPath(); ctx.ellipse(hx + 3, hy, 2.2, 1.6 - arch * 0.6, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#100808'; ctx.fillRect(hx + 2.6, hy - 1.4, 0.9, 2.8);
  ctx.strokeStyle = 'rgba(255,207,122,0.7)'; ctx.lineWidth = 0.6; poly(ctx, [[hx + 8, hy + 3], [hx + 14, hy + 2]]); ctx.stroke(); poly(ctx, [[hx + 8, hy + 4], [hx + 14, hy + 6]]); ctx.stroke();
  if (arch > 0.5) { ctx.strokeStyle = '#d8d0c8'; ctx.lineWidth = 0.8; poly(ctx, [[hx + 6, hy + 5], [hx + 7, hy + 7]]); ctx.stroke(); }
  ctx.strokeStyle = '#8a2a2a'; ctx.lineWidth = 2; poly(ctx, [[hx - 6, hy + 7], [hx + 3, hy + 8]]); ctx.stroke();
  chvCrescent(ctx, hx - 1, hy + 11, 2.2, Math.PI * 0.5, K.silver, null);
  ctx.restore();
}

// ---------- halo do eclipse (Herdeira) ----------
function chvHeirHalo(ctx, S, ex, s, vis) {
  if (!ex || ex.heirW < 0.03) return;
  const k = ex.heirW * vis, c = [S.neck[0] - (Math.sign(S.face) || 1) * 8 * s, S.neck[1] - 30 * s], t = ex.t;
  ctx.save(); ctx.globalAlpha = k;
  // fumaça verde-negra no chão
  for (let i = 0; i < 7; i++) {
    const u = ((t * 0.01 + i / 7) % 1), x = S.hip[0] + (i - 3) * 16 * s, r = (16 + u * 18) * s;
    ctx.fillStyle = i % 2 ? `rgba(10,30,18,${0.5 * (1 - u)})` : `rgba(40,120,70,${0.35 * (1 - u)})`;
    ctx.beginPath(); ctx.ellipse(x, -6 - u * 30, r, r * 0.45, 0, 0, TAU); ctx.fill();
  }
  // o disco negro e o anel esmeralda
  const R = 34 * s;
  ctx.fillStyle = '#04070a'; circle(ctx, c[0], c[1], R); ctx.fill();
  ctx.strokeStyle = `rgba(${CHV_EMERALD_RGB},0.95)`; ctx.lineWidth = 4 * s; circle(ctx, c[0], c[1], R); ctx.stroke();
  ctx.strokeStyle = CHV_LIGHT; ctx.lineWidth = 1; circle(ctx, c[0], c[1], R + 3 * s); ctx.stroke();
  // o anel das fases da lua
  for (let i = 0; i < 8; i++) {
    const a = t * 0.008 + i * TAU / 8, p = [c[0] + Math.cos(a) * 54 * s, c[1] + Math.sin(a) * 54 * s], r = 4.4 * s;
    ctx.fillStyle = '#dfe6d2'; circle(ctx, p[0], p[1], r); ctx.fill();
    ctx.fillStyle = '#05160c'; circle(ctx, p[0] + Math.cos(i * TAU / 8) * r * 0.9, p[1], r * 0.9); ctx.fill();
    ctx.strokeStyle = CHV_INK; ctx.lineWidth = 0.8; circle(ctx, p[0], p[1], r); ctx.stroke();
  }
  ctx.restore();
}

// ---------- a cúpula da Custódia ----------
function chvDrawDome(ctx, ex, env, front) {
  const F = ex && ex.F, D = env && env.M && F ? F.chvDome : null;
  if (!D || D.hp <= 0) return;
  const R = 74, x = D.x, k = clamp(D.t / 12, 0, 1), stage = D.hp / D.max > 0.66 ? 0 : D.hp / D.max > 0.33 ? 1 : 2, t = ex.t;
  ctx.save(); ctx.globalAlpha = k; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  if (!front) {
    const g = ctx.createRadialGradient(x, -30, 10, x, -40, R);
    g.addColorStop(0, 'rgba(120,230,150,0.10)'); g.addColorStop(1, 'rgba(40,150,80,0.32)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, 0, R, Math.PI, TAU); ctx.closePath(); ctx.fill();
    ctx.restore(); return;
  }
  // a casca: contorno de tinta, vidro verde, o fio de luz, as vinhas e as meias-luas gravadas
  ctx.beginPath(); ctx.arc(x, 0, R, Math.PI, TAU);
  ctx.strokeStyle = CHV_INK; ctx.lineWidth = 4; ctx.stroke();
  ctx.strokeStyle = 'rgba(110,220,140,0.95)'; ctx.lineWidth = 2.4; ctx.stroke();
  ctx.strokeStyle = CHV_LIGHT; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(x, 0, R - 4, Math.PI * 1.1, Math.PI * 1.6); ctx.stroke();
  ctx.strokeStyle = 'rgba(70,170,90,0.85)'; ctx.lineWidth = 1.3;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    for (let j = 0; j <= 12; j++) { const a = Math.PI + (j / 12) * Math.PI, r = R * (0.45 + i * 0.18) + Math.sin(j * 1.3 + i + t * 0.03) * 3; const px = x + Math.cos(a) * r, py = Math.sin(a) * r; if (j) ctx.lineTo(px, py); else ctx.moveTo(px, py); }
    ctx.stroke();
  }
  for (let i = 0; i < 5; i++) { const a = Math.PI * (1.15 + i * 0.175); chvCrescent(ctx, x + Math.cos(a) * R * 0.8, Math.sin(a) * R * 0.8, 4, a, 'rgba(230,255,236,0.85)', CHV_INK); }
  // as rachaduras: três estágios (arte 8)
  if (stage > 0) {
    ctx.strokeStyle = 'rgba(240,255,244,0.95)'; ctx.lineWidth = 1.4;
    const cracks = stage === 1 ? 2 : 5;
    for (let i = 0; i < cracks; i++) {
      const a = Math.PI * (1.2 + i * 0.13), p0 = [x + Math.cos(a) * R, Math.sin(a) * R];
      poly(ctx, [p0, [p0[0] - Math.cos(a) * 16 + 6, p0[1] - Math.sin(a) * 14], [p0[0] - Math.cos(a) * 28 - 4, p0[1] - Math.sin(a) * 30 + 6]]); ctx.stroke();
    }
    if (stage === 2) { ctx.strokeStyle = CHV_INK; ctx.lineWidth = 0.8; for (let i = 0; i < 4; i++) { const a = Math.PI * (1.3 + i * 0.12); poly(ctx, [[x + Math.cos(a) * R * 0.9, Math.sin(a) * R * 0.9], [x + Math.cos(a) * R * 0.6, Math.sin(a) * R * 0.5]]); ctx.stroke(); } }
  }
  ctx.restore();
}

// ---------- a constelação das marcas sobre a cabeça do rival ----------
function chvDrawMarks(ctx, ex, env) {
  const F = ex && ex.F, M = env && env.M;
  if (!F || !M || !M.fighters || !(F.chvMarks > 0)) return;
  const O = M.fighters[1 - F.slot];
  if (!O) return;
  const n = F.chvMarks, t = ex.t, cx = O.x, cy = O.y - 196, pts = [];
  for (let i = 0; i < n; i++) pts.push([cx + (i - (n - 1) / 2) * 22 + Math.sin(t * 0.05 + i) * 2, cy - (i === 1 ? 12 : 0) + Math.cos(t * 0.06 + i) * 2]);
  ctx.save(); ctx.lineCap = 'round';
  if (pts.length > 1) { ctx.strokeStyle = CHV_INK; ctx.lineWidth = 3; poly(ctx, pts); ctx.stroke(); ctx.strokeStyle = CHV_LIGHT; ctx.lineWidth = 1.2; poly(ctx, pts); ctx.stroke(); }
  for (const p of pts) chvStar(ctx, p[0], p[1], 6 + Math.sin(t * 0.2) * 0.6, F.chvHeir > 0 ? '#9ff0b8' : '#eef4e4');
  ctx.restore();
}
function chvStar(ctx, x, y, r, fill) {
  const pts = [];
  for (let i = 0; i < 8; i++) { const a = -Math.PI / 2 + i * Math.PI / 4, rr = i % 2 ? r * 0.4 : r; pts.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr]); }
  chvShape(ctx, pts, fill, CHV_INK, 1.2);
}

// ---------- HUD ----------
function chvHudMedal(ctx, x, y, K, F, M) {
  const P = chvPal(), frag = F.chvFrag || 0, lost = F.chvLost || 0, heir = (F.chvHeir || 0) > 0;
  // o anel das Treze Luas: escurecem uma a uma na Herdeira
  const dark = heir ? Math.ceil(13 * (1 - F.chvHeir / 480)) : 0;
  for (let i = 0; i < 13; i++) { const a = -Math.PI / 2 + i * TAU / 13; ctx.fillStyle = i < dark ? '#123020' : '#cfd8c4'; circle(ctx, x + Math.cos(a) * 15 * K, y + Math.sin(a) * 15 * K, 1.3 * K); ctx.fill(); }
  chvCrescent(ctx, x, y, 9 * K, -Math.PI * 0.5 - 0.6, P.silver, CHV_INK);
  for (let i = 0; i < lost; i++) { ctx.fillStyle = '#05080a'; circle(ctx, x - 3 * K + i * 6 * K, y + 7 * K, 2 * K); ctx.fill(); ctx.strokeStyle = `rgba(${CHV_EMERALD_RGB},1)`; ctx.lineWidth = 1; ctx.stroke(); }
  // as cinco contas em arco: dourada = fragmento; a que pulsa é um eco vivo, com o arco do tempo
  const echoes = M && M.projectiles ? M.projectiles.filter(P2 => !P2.dead && P2.owner === F.slot && P2.type === 'chvEcho') : [];
  for (let i = 0; i < 5; i++) {
    const a = Math.PI * (0.85 - i * 0.175), bx = x + 22 * K + Math.cos(a) * 0 + i * 9 * K, by = y + Math.sin(a) * 2 * K;
    ctx.fillStyle = i < frag ? '#f0d98c' : 'rgba(0,0,0,0.5)'; circle(ctx, bx, by, 3.2 * K); ctx.fill();
    ctx.strokeStyle = i < frag ? '#7d6226' : 'rgba(223,230,210,0.7)'; ctx.lineWidth = 1; circle(ctx, bx, by, 3.2 * K); ctx.stroke();
    const e = echoes[i - frag];
    if (i >= frag && e) {
      ctx.fillStyle = `rgba(240,217,140,${0.4 + 0.3 * Math.sin(e.t * 0.3)})`; circle(ctx, bx, by, 3.2 * K); ctx.fill();
      ctx.strokeStyle = '#f0d98c'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(bx, by, 5 * K, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(e.t / e.keep, 0, 1)); ctx.stroke();
    }
  }
}
function chvHudVials(ctx, x, y, K, F) {
  const P = chvPal(), fam = [['SN', 'JS'], ['SD', 'HD', 'JSD'], ['SB', 'SU', 'SF']], base = [72, 250, 360];
  for (let i = 0; i < 3; i++) {
    let lvl = 1;
    for (const id of fam[i]) { const v = (F.cd && F.cd[id]) || 0; if (v > 0) lvl = Math.min(lvl, 1 - v / (base[i] * (1 + 0.15 * (F.chvLost || 0)))); }
    const bx = x + i * 8 * K, h = 12 * K, w = 5 * K;
    ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(bx, y - h / 2, w, h);
    ctx.fillStyle = P.vial[i]; ctx.fillRect(bx, y - h / 2 + h * (1 - clamp(lvl, 0, 1)), w, h * clamp(lvl, 0, 1));
    ctx.strokeStyle = CHV_LIGHT; ctx.lineWidth = 0.8; ctx.strokeRect(bx, y - h / 2, w, h);
  }
}
Object.assign(HOOD_DEF.look, {
  hudLabel(M, F) {
    if (F.chvFrag === undefined) return null;
    if (F.chvHeir > 0) return { text: 'HERDEIRA DO ECLIPSE', color: '#7ff0a6' };
    if (F.chvUnstable > 0) return { text: 'MEDALHÃO INSTÁVEL', color: '#ff9a8a' };
    if (F.chvFrag >= 5) return { text: 'FLORAÇÃO', color: '#f0d98c' };
    return { text: `LEMBRANÇAS ${F.chvFrag}/5`, color: '#cfe8d4' };
  },
  hudDraw(ctx, M, F, B) {
    if (F.chvFrag === undefined) return;
    const K = B.K, left = B.side === 0, w = 118 * K, x0 = left ? B.x + 6 * K : B.x + B.w - 6 * K - w, y = B.y + B.h + 16 * K;
    ctx.save();
    ctx.fillStyle = 'rgba(5,14,8,0.82)'; ctx.fillRect(x0, y - 13 * K, w, 26 * K);
    ctx.strokeStyle = 'rgba(207,232,212,0.35)'; ctx.lineWidth = 1; ctx.strokeRect(x0, y - 13 * K, w, 26 * K);
    chvHudMedal(ctx, x0 + 18 * K, y, K, F, M);
    chvHudVials(ctx, x0 + 92 * K, y, K, F);
    ctx.restore();
  },
});
