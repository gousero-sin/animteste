// Samra: o desenho. Guia de caravana: turbante alto enrolado em turquesa gasto, com duas faixas de véu que o vento leva;
// lenço no pescoço; túnica cor de areia de decote cruzado com barra terracota; faixa larga na cintura; calça bufante cor
// de noite presa abaixo do joelho; botas macias de couro com tiras; braços fortes de fora com braceletes largos de ouro
// velho e turquesa; o manto terracota pesado preso do lado de trás; e o odre de couro nas costas, que incha e murcha com a
// areia que ainda tem (F.smrS.sk). O rosto é esculpido em perfil: testa, nariz, boca e queixo, com a expressão do momento.
// Aparelho físico em draw-samra-rig.js; perfil de movimento em draw-samra-motion.js; HUD em draw-samra-extra.js.
'use strict';

const SMR_C = SMR_DEF.look.smr, SMR_INK = '#1a1420';
const SMR_HALO_RGB = ['255,226,170', '150,232,220'];

// ---------- traço ----------
function smrShape(ctx, pts, fill, edge = SMR_INK, w = 1.9) {
  poly(ctx, pts); ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = w; ctx.lineJoin = 'round'; ctx.stroke(); }
}
function smrLine(ctx, pts, color, w) { ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; poly(ctx, pts); ctx.stroke(); }
// tubo de largura variável ao longo de uma polilinha: devolve as duas bordas, a de luz (de cima) primeiro
function smrTube(pts, ws) {
  const n = pts.length, A = [], B = [];
  let up = 0;
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, w = ws[i] / 2;
    A.push([pts[i][0] + dy / L * w, pts[i][1] - dx / L * w]); B.push([pts[i][0] - dy / L * w, pts[i][1] + dx / L * w]);
    up += -dx / L * 1 + dy / L * 0.35;
  }
  return up <= 0 ? { hi: A, lo: B, out: A.concat(B.slice().reverse()) } : { hi: B, lo: A, out: B.concat(A.slice().reverse()) };
}
// preenche o tubo com sombra do lado de baixo e fio de luz no de cima
function smrLimb(ctx, pts, ws, base, deep, hi, w = 1.9) {
  const t = smrTube(pts, ws), mid = t.hi.map((p, i) => smrMix(p, t.lo[i], 0.58));
  smrShape(ctx, t.out, base, null);
  smrShape(ctx, mid.concat(t.lo.slice().reverse()), deep, null);
  if (hi) smrLine(ctx, t.hi.slice(1, -1).length > 1 ? t.hi.slice(1, -1).map((p, i) => smrMix(p, t.lo[i + 1], 0.16)) : t.hi, hi, 1.5);
  smrShape(ctx, t.out, null, SMR_INK, w);
  return t;
}
const smrBez = (a, b, c, n = 6) => { const o = []; for (let i = 0; i <= n; i++) { const u = i / n, v = 1 - u; o.push([v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]]); } return o; };
function smrGlow(ctx, p, r, a, rgb = '247,214,140') {
  if (!(a > 0.02) || !(r > 0)) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(p[0], p[1], r * 0.1, p[0], p[1], r);
  g.addColorStop(0, `rgba(${rgb},${0.45 * a})`); g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g; circle(ctx, p[0], p[1], r); ctx.fill(); ctx.restore();
}

// ---------- pernas ----------
function smrDLeg(ctx, S, knee, foot, toe, fr, back) {
  const C = SMR_C, s = S.R.s, hip = smrAt(S, fr, 0.02, (back ? -3 : 3) * s * fr.fa);
  // a bota: cano macio que sobe até o meio da canela
  const cuff = smrMix(knee, foot, 0.36), ank = smrMix(knee, foot, 0.9);
  smrLimb(ctx, [cuff, smrMix(knee, foot, 0.62), ank], [13.5 * s, 11.5 * s, 9.5 * s], back ? C.leatherDeep : C.leather, back ? '#2b170f' : C.leatherDeep, back ? null : C.leatherHi);
  smrDFoot(ctx, ank, toe || [foot[0] + fr.f * 15, foot[1]], s, back);
  // as tiras cruzadas da bota
  for (const k of [0.5, 0.66, 0.8]) {
    const c = smrMix(knee, foot, k), w = 6.2 * s, dx = foot[0] - knee[0], dy = foot[1] - knee[1], L = Math.hypot(dx, dy) || 1;
    smrLine(ctx, [[c[0] - dy / L * w, c[1] + dx / L * w], [c[0] + dy / L * w + dx / L * 2.5, c[1] - dx / L * w + dy / L * 2.5]], back ? C.goldDeep : C.gold, 1.7);
  }
  // a calça bufante: cai do quadril, incha no joelho e aperta no punho da canela
  const mid = smrMix(hip, knee, 0.5), low = smrMix(knee, foot, 0.22), base = back ? '#2a2236' : '#40355a', deep = back ? '#1c1626' : '#2a2140';
  const t = smrLimb(ctx, catmullPts([hip, mid, knee, low, cuff], 3), smrLegWs(s), base, deep, back ? null : '#7d6fa0');
  // as dobras do pano, do quadril ao punho
  const n = t.hi.length, F = (i, k) => smrMix(t.hi[Math.min(n - 1, i)], t.lo[Math.min(n - 1, i)], k);
  smrLine(ctx, [F(2, 0.35), F(5, 0.5), F(8, 0.4), F(n - 1, 0.45)], back ? 'rgba(10,6,16,0.55)' : 'rgba(20,12,34,0.7)', 1.3);
  smrLine(ctx, [F(6, 0.72), F(9, 0.68), F(n - 1, 0.7)], 'rgba(12,8,20,0.5)', 1.1);
  // o punho terracota da calça
  smrLine(ctx, [t.hi[n - 1], t.lo[n - 1]], SMR_INK, 5.4 * s); smrLine(ctx, [t.hi[n - 1], t.lo[n - 1]], back ? C.terraDeep : C.terra, 3.4 * s);
}
const smrLegWs = s => { const o = []; for (let i = 0; i <= 12; i++) { const u = i / 12; o.push(s * (19 + 7 * Math.sin(Math.PI * Math.min(1, u * 1.1)) - 6.5 * u * u * u)); } return o; };
function smrDFoot(ctx, ank, toe, s, back) {
  const C = SMR_C, dx = toe[0] - ank[0], dy = toe[1] - ank[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
  let nx = -uy, ny = ux; if (ny > 0) { nx = -nx; ny = -ny; }
  const len = Math.max(18, L * 1.05) * s, P = (a, b) => [ank[0] + ux * a + nx * b, ank[1] + uy * a + ny * b];
  smrShape(ctx, [P(-8 * s, -2), P(-7 * s, 6 * s), P(3 * s, 8 * s), P(len * 0.5, 5.5 * s), P(len * 0.9, 5 * s), P(len * 1.05, 7.5 * s), P(len * 1.02, 0), P(len * 0.8, -3.4 * s), P(-6 * s, -3.6 * s)], back ? C.leatherDeep : C.leather);
  smrLine(ctx, [P(-6 * s, -2.6 * s), P(len * 0.8, -2.4 * s)], '#24130c', 2);
  if (!back) smrLine(ctx, [P(2 * s, 5.6 * s), P(len * 0.6, 3.6 * s)], C.leatherHi, 1.4);
}

// ---------- mãos ----------
// na moldura do punho: x para onde a mão aponta. open 0 = punho fechado, 1 = palma aberta com os dedos separados
function smrDHand(ctx, w, tip, s, f, back, open) {
  const C = SMR_C, an = Math.atan2(tip[1] - w[1], tip[0] - w[0]), base = back ? C.skinDeep : C.skin, hi = back ? C.skin : C.skinHi;
  ctx.save(); ctx.translate(w[0], w[1]); ctx.rotate(an); ctx.scale(s, s * (Math.cos(an) >= 0 ? f : -f) * (Math.cos(an) >= 0 ? 1 : -1) * (Math.cos(an) >= 0 ? 1 : -1));
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (open > 0.4) {
    const sp = lerp(0.06, 0.2, open);
    for (let pass = 0; pass < 2; pass++) for (let i = 0; i < 4; i++) {
      const a = (i - 1.6) * sp - 0.05, L = [9.5, 11.5, 11, 8.5][i], y = -4.6 + i * 3.1, c = 0.16 * (i - 1.5);
      ctx.strokeStyle = pass ? (i === 0 ? hi : base) : SMR_INK; ctx.lineWidth = pass ? 3 : 5.4;
      ctx.beginPath(); ctx.moveTo(8, y); ctx.quadraticCurveTo(8 + L * 0.55, y + Math.sin(a) * L * 0.4 + c, 8 + Math.cos(a) * L, y + Math.sin(a) * L); ctx.stroke();
    }
    smrShape(ctx, [[-3, -4.4], [4, -6.6], [10, -5.8], [11.5, 0], [10, 6], [3, 6], [-3, 4.4]], base, SMR_INK, 1.6);
    ctx.fillStyle = base; ctx.fillRect(7, -4.6, 4, 9.2);
    smrLine(ctx, [[1, -5.5], [5, -10], [9.5, -11.5]], SMR_INK, 6); smrLine(ctx, [[1, -5], [5, -9.6], [9.2, -11]], hi, 3.4);
    smrLine(ctx, [[2, 1.4], [6, 2.6], [9, 1.8]], 'rgba(40,16,10,0.55)', 1);
  } else {
    smrShape(ctx, [[-3, -4.4], [3, -7], [10, -7], [13, -4], [13.4, 1.5], [12, 6], [5, 7], [-3, 4.4]], base, SMR_INK, 1.8);
    for (const y of [-3.2, 0.2, 3.5]) smrLine(ctx, [[8.4, y], [12.8, y + 0.3]], 'rgba(40,16,10,0.7)', 1.1);
    smrLine(ctx, [[3, -5.4], [9.5, -5.6]], hi, 1.5);
    smrLine(ctx, [[2, 3.6], [6.5, 5], [10, 2.6]], SMR_INK, 5); smrLine(ctx, [[2, 3.4], [6.5, 4.6], [9.6, 2.6]], back ? base : hi, 2.8);
  }
  ctx.restore();
}

// ---------- braços ----------
function smrDArm(ctx, S, fr, sh, e, h, fist, back, ex, open) {
  const C = SMR_C, s = S.R.s, skin = back ? C.skinDeep : C.skin, deep = back ? '#43241a' : C.skinDeep, hi = back ? null : C.skinHi;
  const o = smrAt(S, fr, 0.92, (back ? 5 : -1) * s * fr.fa), top = smrMix(sh, o, 0.4);
  ctx.fillStyle = SMR_INK; circle(ctx, e[0], e[1], 6.9 * s); ctx.fill(); circle(ctx, top[0], top[1], 8.6 * s); ctx.fill();
  smrLimb(ctx, [e, smrMix(e, h, 0.3), smrMix(e, h, 0.7), h], [11.5 * s, 13.6 * s, 10 * s, 7.6 * s], skin, deep, hi);
  smrLimb(ctx, [top, smrMix(top, e, 0.35), smrMix(top, e, 0.72), e], [14.5 * s, 16.4 * s, 13.8 * s, 11.6 * s], skin, deep, hi);
  ctx.fillStyle = skin; circle(ctx, e[0], e[1], 5.1 * s); ctx.fill(); circle(ctx, top[0], top[1], 6.6 * s); ctx.fill();
  // o corte do músculo
  if (!back) { const a = smrMix(top, e, 0.42), b = smrMix(top, e, 0.82); smrLine(ctx, [a, [b[0], b[1] + 1.5]], 'rgba(58,26,16,0.55)', 1.2); }
  if (back) {
    const sl = smrTube([smrMix(top, e, -0.16), smrMix(top, e, 0.14), smrMix(top, e, 0.4)], [17 * s, 19 * s, 18.4 * s]);
    smrShape(ctx, sl.out, C.sandDeep); smrLine(ctx, [sl.hi[2], sl.lo[2]], SMR_INK, 5 * s); smrLine(ctx, [sl.hi[2], sl.lo[2]], C.terraDeep, 3.2 * s);
  } else smrDDrape(ctx, S, fr, top, e);
  // o bracelete largo: ouro velho com a faixa turquesa e os rebites
  const bt = smrTube([smrMix(e, h, 0.5), smrMix(e, h, 0.72), smrMix(e, h, 0.94)], [15 * s, 13.6 * s, 12.6 * s]);
  smrShape(ctx, bt.out, back ? C.goldDeep : C.gold, SMR_INK, 2);
  smrShape(ctx, [smrMix(bt.hi[0], bt.hi[2], 0.32), smrMix(bt.hi[0], bt.hi[2], 0.68), smrMix(bt.lo[0], bt.lo[2], 0.68), smrMix(bt.lo[0], bt.lo[2], 0.32)], back ? C.turqDeep : C.turq, null);
  if (!back) {
    smrLine(ctx, [smrMix(bt.hi[0], bt.lo[0], 0.2), smrMix(bt.hi[2], bt.lo[2], 0.2)], C.goldHi, 1.8);
    const c = smrMix(smrMix(bt.hi[0], bt.hi[2], 0.5), smrMix(bt.lo[0], bt.lo[2], 0.5), 0.5);
    ctx.fillStyle = C.goldHi; circle(ctx, c[0], c[1], 2 * s); ctx.fill();
  }
  if (ex.glow > 0.05) smrGlow(ctx, fist, 30 * s, ex.glow * (back ? 0.5 : 1));
  smrDHand(ctx, h, fist, s * 1.06, fr.f, back, open);
}

// a dobra do manto sobre o ombro da frente: do pescoço até o meio do braço, com três pregas e a barra de ouro
function smrDDrape(ctx, S, fr, top, e) {
  const C = SMR_C, s = S.R.s, A = (k, n) => smrAt(S, fr, k, n * s * fr.fa);
  const dx = e[0] - top[0], dy = e[1] - top[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, o = -uy * fr.nx + ux * fr.ny > 0 ? 1 : -1;
  // q: a unidades ao longo do braço, b para fora (o lado da frente do corpo)
  const q = (a, b) => [top[0] + ux * a * s - uy * o * b * s, top[1] + uy * a * s + ux * o * b * s];
  const hem = catmullPts([q(13, 13.5), q(20, 8), q(19, 2), q(24, -4), q(16, -13)], 3);
  const out = catmullPts([A(1.05, 4), q(-9, 7), q(-2, 13), q(13, 13.5)], 3).concat(hem.slice(1), catmullPts([q(16, -13), q(2, -13.5), q(-9, -8), A(1.05, -8)], 3).slice(1));
  smrShape(ctx, out, C.terra, null);
  smrShape(ctx, catmullPts([q(16, -13), q(2, -13.5), q(-9, -8), A(1.05, -8), q(-8, -2), q(4, -5), q(22, -3)], 2), C.terraDeep, null);
  for (const [b0, b1, w] of [[5, 7, 1.6], [0, 1, 1.4]]) smrLine(ctx, smrBez(q(-8, b0 * 0.4), q(4, b0), q(18, b1)), 'rgba(84,30,18,0.75)', w);
  smrLine(ctx, smrBez(q(-8, 5), q(0, 10.5), q(12, 10.5)), C.terraHi, 2);
  smrLine(ctx, hem, SMR_INK, 5.6 * s); smrLine(ctx, hem, C.gold, 3 * s); smrLine(ctx, hem.slice(0, 5), C.goldHi, 1.1);
  smrShape(ctx, out, null, SMR_INK, 2);
}

// ---------- pano: manto e abas ----------
function smrDPanel(ctx, view, p, base, deep, hi, trim, o = {}) {
  if (!p.ready) return;
  const sx = view.shakeX || 0, Q = (c, r) => { const q = p.pt(c, r); q[0] += sx; return q; }, R = p.rows - 1, N = p.cols - 1;
  const L = [], Rr = [];
  for (let r = 0; r <= R; r++) { L.push(Q(0, r)); Rr.push(Q(N, r)); }
  // a barra em onda: cada vão desce um pouco além da última fileira
  const hem = [];
  for (let c = 0; c <= N; c++) { hem.push(Q(c, R)); if (c < N) { const a = Q(c, R), b = Q(c + 1, R), d = smrMix(Q(c, R - 1), Q(c + 1, R - 1), 0.5), m = smrMix(a, b, 0.5); const y = m[1] + (m[1] - d[1]) * 0.16; hem.push([m[0] + (m[0] - d[0]) * 0.16, Math.min(y, -1)]); } }
  const out = catmullPts(L, 2).concat(catmullPts(hem, 2).slice(1), catmullPts(Rr.slice().reverse(), 2).slice(1));
  smrShape(ctx, out, base, null);
  // as pregas: faixas de sombra e de luz alternadas, coluna a coluna
  for (let c = 0; c < N; c++) {
    const a = [], b = [];
    for (let r = 0; r <= R; r++) { const k = r / R; a.push(smrMix(Q(c, r), Q(c + 1, r), 0.46 - 0.1 * k)); b.push(smrMix(Q(c, r), Q(c + 1, r), 0.86)); }
    smrShape(ctx, catmullPts(a, 2).concat(catmullPts(b, 2).reverse()), deep, null);
    if (hi) smrLine(ctx, catmullPts(a.map((q, r) => smrMix(q, Q(c, r), 0.35)).slice(1), 2), hi, 1.4);
  }
  if (o.dust) {
    // a areia presa na barra: a faixa clara que se desfaz para cima
    const a = [], b = []; for (let c = 0; c <= N; c++) { a.push(smrMix(Q(c, R), Q(c, R - 1), 0.95)); b.push(Q(c, R)); }
    ctx.save(); ctx.globalAlpha *= 0.34; smrShape(ctx, a.concat(b.reverse()), SMR_C.sand, null); ctx.restore();
    ctx.fillStyle = 'rgba(247,226,180,0.8)';
    for (let i = 0; i < 16; i++) { const u = ((i * 37) % 97) / 97 * N, c = Math.min(N - 1, Math.floor(u)), k = ((i * 53) % 89) / 89, q = smrMix(smrMix(Q(c, R), Q(c + 1, R), u - c), smrMix(Q(c, R - 1), Q(c + 1, R - 1), u - c), k * 1.3); ctx.fillRect(q[0], q[1], 1.6, 1.6); }
  }
  if (trim) { const h = catmullPts(hem.map(q => q), 2); smrLine(ctx, h, SMR_INK, 6.4); smrLine(ctx, h, trim, 3.6); }
  smrShape(ctx, out, null, SMR_INK, 2);
}
function smrDVeil(ctx, view, v, w0, w1, back) {
  if (!v.ready) return;
  const sx = view.shakeX || 0, raw = []; for (let i = 0; i < v.n; i++) raw.push([v.x[i] + sx, v.y[i]]);
  const pts = catmullPts(raw, 4), n = pts.length, ws = pts.map((_, i) => { const u = i / (n - 1); return lerp(w0, w1, Math.min(1, u * 1.5)) * (1 + 0.16 * Math.sin(u * 11 + v.phase + (view.extra.t || 0) * 0.06)); });
  const t = smrTube(pts, ws), C = SMR_C;
  smrShape(ctx, t.out, back ? C.turqDeep : C.turq, null);
  const a = t.hi.map((p, i) => smrMix(p, t.lo[i], 0.55 + 0.18 * Math.sin(i * 0.28 + v.phase)));
  smrShape(ctx, a.concat(t.lo.slice().reverse()), back ? '#173f41' : C.turqDeep, null);
  if (!back) smrLine(ctx, t.hi.slice(1).map((p, i) => smrMix(p, t.lo[i + 1], 0.2)), C.turqHi, 1.4);
  // a barra: duas listras de areia e a franja
  for (const k of [0.84, 0.92]) { const i = Math.round((n - 1) * k); smrLine(ctx, [t.hi[i], t.lo[i]], back ? C.sandDeep : C.sand, 2.2); }
  smrShape(ctx, t.out, null, SMR_INK, 1.8);
  const e = n - 1, dx = pts[e][0] - pts[e - 1][0], dy = pts[e][1] - pts[e - 1][1], dl = Math.hypot(dx, dy) || 1;
  for (let i = 0; i < 5; i++) { const q = smrMix(t.hi[e], t.lo[e], (i + 0.5) / 5); smrLine(ctx, [q, [q[0] + dx / dl * 6, q[1] + dy / dl * 6 + 1]], C.turqDeep, 1.7); }
}

// ---------- o odre ----------
function smrDOdre(ctx, S, fr, view) {
  const ex = view.extra, od = ex.od, C = SMR_C, s = S.R.s, b = od.at || smrAt(S, fr, 0.5, -16), k = ex.fill, sx = view.shakeX || 0;
  const an = Math.atan2(fr.nx, -fr.ny) * 0 + Math.atan2(fr.ux, -fr.uy) + od.a - fr.f * 0.16;
  ctx.save(); ctx.translate(b[0] + sx * 0, b[1]); ctx.rotate(an); ctx.scale(fr.f * s * Math.max(0.6, fr.fa), s);
  // x negativo = para longe das costas; a barriga incha com a areia e murcha em dobras
  const W = lerp(7, 21, Math.sqrt(k)) * (1 + od.jig * 0.12), H = lerp(26, 31, k), sag = lerp(8, 3, k);
  const body = smrBez([4, -H + 4], [-W * 0.75, -H + 2], [-W, -4 + sag]).concat(smrBez([-W, -4 + sag], [-W * 1.02, H * 0.72], [-W * 0.25, H * 0.8]), smrBez([-W * 0.25, H * 0.8], [7, H * 0.82], [6, 2]));
  smrShape(ctx, body, C.leather, null);
  // o nível: a areia estufa o couro por baixo, com a superfície que balança
  ctx.save(); poly(ctx, body); ctx.closePath(); ctx.clip();
  const lvl = lerp(H * 0.8, -H * 0.72, k), tilt = clamp(-od.a * fr.f * 26, -9, 9);
  ctx.fillStyle = C.leatherHi; ctx.beginPath(); ctx.moveTo(-34, lvl + tilt); ctx.lineTo(16, lvl - tilt); ctx.lineTo(16, H + 6); ctx.lineTo(-34, H + 6); ctx.fill();
  smrLine(ctx, [[-34, lvl + tilt], [16, lvl - tilt]], C.sand, 2.6);
  ctx.fillStyle = 'rgba(63,36,23,0.55)'; ctx.beginPath(); ctx.ellipse(6, H * 0.4, 9, H, 0, 0, TAU); ctx.fill();
  // as dobras do couro quando murcha
  const wr = 1 - k; if (wr > 0.1) for (let i = 0; i < 4; i++) smrLine(ctx, [[-W, -12 + i * 9], [-W * 0.3, -9 + i * 9], [4, -13 + i * 9]], `rgba(36,18,10,${0.7 * wr})`, 1.5);
  ctx.restore();
  smrLine(ctx, smrBez([-W * 0.62, -H * 0.6], [-W * 0.92, -H * 0.2], [-W * 0.8, H * 0.2]), 'rgba(226,180,120,0.75)', 1.8);
  smrShape(ctx, body, null, SMR_INK, 2.1);
  // a costura, a boca amarrada e o tampão de osso
  smrLine(ctx, [[-W * 0.2, H * 0.72], [-W * 0.5, H * 0.45], [-W * 0.55, 0]], 'rgba(226,188,125,0.55)', 1.1);
  smrShape(ctx, [[-3, -H - 6], [6, -H - 6], [7, -H + 5], [-4, -H + 6]], C.leatherDeep, SMR_INK, 1.7);
  smrLine(ctx, [[-4.4, -H + 1], [7.4, -H]], C.turqHi, 2.4); smrLine(ctx, [[0, -H - 9], [4, -H - 9]], SMR_INK, 6.6); smrLine(ctx, [[0, -H - 9], [4, -H - 9]], C.cream, 4);
  ctx.restore();
}

// ---------- o tronco ----------
function smrTorsoPts(S, fr) {
  const s = S.R.s;
  return [[-0.02, 13], [0.22, 11.6], [0.46, 13.6], [0.7, 17.4], [0.88, 17], [1, 8], [1.02, -7], [0.92, -16.4], [0.66, -15], [0.36, -10.8], [0.12, -12], [-0.02, -13]].map(([k, n]) => smrAt(S, fr, k, n * s * fr.fa));
}
function smrDTorso(ctx, S, fr, back) {
  const C = SMR_C, s = S.R.s, A = (k, n) => smrAt(S, fr, k, n * s * fr.fa), T = catmullPts(smrTorsoPts(S, fr), 2);
  smrShape(ctx, T, C.sand, null);
  smrShape(ctx, [A(-0.02, -13), A(0.12, -12), A(0.36, -10.8), A(0.66, -13.6), A(0.92, -13.6), A(0.84, -7), A(0.6, -4), A(0.34, -3), A(0, -4)], C.sandDeep, null);
  // o volume do busto e as pregas que puxam para a faixa
  smrLine(ctx, smrBez(A(0.52, 14), A(0.44, 8), A(0.5, 1)), 'rgba(140,96,44,0.75)', 1.6);
  smrLine(ctx, [A(0.42, 6), A(0.24, 4)], 'rgba(140,96,44,0.55)', 1.2); smrLine(ctx, [A(0.42, 0), A(0.24, -1)], 'rgba(140,96,44,0.55)', 1.2);
  smrLine(ctx, [A(0.62, 15.2), A(0.76, 15.2)], C.sandHi, 2);
  if (!back) {
    // o decote cruzado com a barra terracota e a pele no colo
    smrShape(ctx, [A(1, 6), A(0.98, -1), A(0.78, 7), A(0.86, 14)], C.skin, null);
    const l = [A(1.02, -3), A(0.86, 5), A(0.62, 11), A(0.34, 11.6)]; smrLine(ctx, l, SMR_INK, 6 * s); smrLine(ctx, l, C.terra, 3.8 * s); smrLine(ctx, l.slice(0, 3), C.terraHi, 1.2);
    // o colar: três contas, a do meio turquesa
    for (const [k, n, r, c] of [[0.9, 5.5, 1.9, C.gold], [0.84, 9, 2.9, C.turqHi], [0.87, 12.4, 1.9, C.gold]]) { const p = A(k, n); ctx.fillStyle = SMR_INK; circle(ctx, p[0], p[1], (r + 1.1) * s); ctx.fill(); ctx.fillStyle = c; circle(ctx, p[0], p[1], r * s); ctx.fill(); }
  }
  smrShape(ctx, T, null, SMR_INK, 2);
  // a alça do odre, do ombro à cintura
  const st = back ? [A(0.96, 9), A(0.5, 0), A(0.14, -11)] : [A(0.98, -8), A(0.6, 0), A(0.16, 10)];
  smrLine(ctx, st, SMR_INK, 6.6 * s); smrLine(ctx, st, C.leather, 4.4 * s); smrLine(ctx, st, C.leatherHi, 1.2);
  const bk = smrMix(st[0], st[1], 0.7); ctx.fillStyle = SMR_INK; circle(ctx, bk[0], bk[1], 4.6 * s); ctx.fill(); ctx.fillStyle = C.gold; circle(ctx, bk[0], bk[1], 3.3 * s); ctx.fill(); ctx.fillStyle = C.goldHi; circle(ctx, bk[0] - 0.8, bk[1] - 0.9, 1.2 * s); ctx.fill();
}
function smrDSash(ctx, S, fr) {
  const C = SMR_C, s = S.R.s, A = (k, n) => smrAt(S, fr, k, n * s * fr.fa);
  smrShape(ctx, [A(0.05, -14), A(0.3, -12), A(0.3, 12.6), A(0.05, 14.4)], C.turq, SMR_INK, 1.9);
  smrShape(ctx, [A(0.05, -14), A(0.14, -13.2), A(0.12, 14), A(0.05, 14.4)], C.turqDeep, null);
  smrLine(ctx, [A(0.24, -11.6), A(0.2, 12.4)], C.turqHi, 1.4); smrLine(ctx, [A(0.17, -12.6), A(0.13, 13.4)], 'rgba(18,48,50,0.7)', 1.2);
  // o nó e as duas pontas curtas com franja
  const k0 = A(0.16, 11.5);
  for (const [dn, L, w] of [[-2, 25, 7], [4, 19, 6]]) { const e = [k0[0] + fr.nx * dn - fr.ux * 4, k0[1] + fr.ny * dn + L * s]; smrLimb(ctx, [k0, smrMix(k0, e, 0.55), e], [5 * s, w * s, (w + 1.5) * s], C.turq, C.turqDeep, null, 1.6); smrLine(ctx, [[e[0] - w * 0.55, e[1] - 4], [e[0] + w * 0.55, e[1] - 4]], C.sand, 1.8); }
  ctx.fillStyle = SMR_INK; circle(ctx, k0[0], k0[1], 6 * s); ctx.fill(); ctx.fillStyle = C.gold; circle(ctx, k0[0], k0[1], 4.6 * s); ctx.fill(); ctx.fillStyle = C.turqHi; circle(ctx, k0[0], k0[1], 2.1 * s); ctx.fill();
}
// a gola grossa do manto: um rolo de pano do peito à nuca, com o broche
function smrDCollar(ctx, S, fr) {
  const C = SMR_C, s = S.R.s, A = (k, n) => smrAt(S, fr, k, n * s * fr.fa);
  const p = catmullPts([A(0.76, 13), A(0.95, 9), A(1.04, 0), A(0.98, -10), A(0.82, -16.5)], 3);
  smrLimb(ctx, p, p.map((_, i) => (8 + 5 * Math.sin(Math.PI * i / (p.length - 1))) * s), C.terra, C.terraDeep, C.terraHi, 2);
  smrLine(ctx, [p[3], p[5]], 'rgba(70,24,14,0.7)', 1.2); smrLine(ctx, [p[7], p[9]], 'rgba(70,24,14,0.7)', 1.2);
  const b = A(0.78, 13); ctx.fillStyle = SMR_INK; circle(ctx, b[0], b[1], 5.4 * s); ctx.fill(); ctx.fillStyle = C.gold; circle(ctx, b[0], b[1], 4 * s); ctx.fill(); ctx.fillStyle = C.goldHi; circle(ctx, b[0] - 1, b[1] - 1, 1.6 * s); ctx.fill();
}

// ---------- a cabeça ----------
function smrDHead(ctx, S, fr, view) {
  const C = SMR_C, ex = view.extra, hc = S.head, nk = S.neck, s = S.R.s, r = S.R.hr * s, back = smrBackView(S);
  let ux = hc[0] - nk[0], uy = hc[1] - nk[1]; const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  // o pescoço e o lenço enrolado
  smrLimb(ctx, [smrMix(nk, S.hip, 0.06), smrMix(nk, hc, 0.7)], [12 * s, 11 * s], C.skinDeep, '#4a2718', null);
  ctx.save(); ctx.transform(-uy * fr.f * fr.fa, ux * fr.f * fr.fa, -ux, -uy, hc[0], hc[1]);
  const P = (x, y) => [x * r, y * r], pts = a => a.map(q => P(q[0], q[1]));
  smrShape(ctx, catmullPts(pts([[-0.72, 0.86], [-0.1, 0.92], [0.52, 1.02], [0.6, 1.34], [0.1, 1.5], [-0.62, 1.4], [-0.86, 1.14], [-0.72, 0.86]]), 2), C.turq, SMR_INK, 1.9);
  smrLine(ctx, pts([[-0.7, 1.1], [0, 1.2], [0.55, 1.18]]), C.turqDeep, 1.8); smrLine(ctx, pts([[-0.6, 0.98], [0, 1.04], [0.46, 1.08]]), C.turqHi, 1.2);
  if (!back) smrDFace(ctx, P, pts, ex);
  smrDTurban(ctx, P, pts, back, r);
  ctx.restore();
}
function smrDFace(ctx, P, pts, ex) {
  const C = SMR_C, m = ex.mood, shout = m === 'shout' ? 1 : m === 'pain' ? 0.7 : 0, j = shout * 0.13, shut = m === 'out' || m === 'listen' || ex.blink < 0;
  // o perfil: testa, arco da sobrancelha, nariz, lábios, queixo, mandíbula
  const prof = catmullPts(pts([[0.5, -0.62], [0.84, -0.42], [0.9, -0.24], [0.83, -0.1], [0.98, 0.08], [1.14, 0.22], [1.02, 0.31], [0.89, 0.33], [0.99, 0.43], [0.93, 0.49]]), 3)
    .concat(catmullPts(pts([[0.9, 0.52 + j], [0.97, 0.58 + j], [0.87, 0.67 + j], [0.92, 0.84 + j], [0.72, 1.02 + j], [0.3, 0.92 + j * 0.6], [-0.1, 0.62], [-0.3, 0.2], [-0.3, -0.5]]), 3));
  smrShape(ctx, prof, C.skin, null);
  // a sombra da mandíbula, da maçã e da órbita; a luz no nariz e na maçã
  smrShape(ctx, pts([[0.72, 1.02 + j], [0.3, 0.92 + j * 0.6], [-0.1, 0.62], [-0.3, 0.2], [-0.02, 0.24], [0.2, 0.6], [0.5, 0.8 + j * 0.6]]), C.skinDeep, null);
  smrShape(ctx, pts([[0.44, -0.26], [0.86, -0.24], [0.8, -0.06], [0.62, 0.02], [0.42, -0.06]]), 'rgba(78,38,24,0.55)', null);
  smrLine(ctx, pts([[0.9, -0.02], [1.04, 0.17]]), C.skinHi, 2); smrLine(ctx, pts([[0.36, 0.16], [0.56, 0.24], [0.7, 0.2]]), 'rgba(200,136,86,0.75)', 2.6);
  smrShape(ctx, prof, null, SMR_INK, 1.9);
  smrLine(ctx, pts([[0.92, 0.31], [0.86, 0.25], [0.88, 0.19]]), 'rgba(50,20,14,0.85)', 1.4);
  // a boca
  if (shout) { smrShape(ctx, catmullPts(pts([[0.95, 0.46], [0.72, 0.45], [0.62, 0.52], [0.72, 0.58 + j], [0.93, 0.55 + j]]), 2), '#3a1016', SMR_INK, 1.3); smrLine(ctx, pts([[0.74, 0.475], [0.92, 0.475]]), C.cream, 1.9); }
  else { const y = m === 'strain' ? 0.02 : -0.01; smrLine(ctx, pts([[0.93, 0.47], [0.78, 0.475], [0.66, 0.46 + y * 2]]), '#4a1a1a', 1.7); smrLine(ctx, pts([[0.95, 0.55], [0.8, 0.56]]), 'rgba(176,84,66,0.9)', 2.4); }
  // o olho: branco amendoado, íris de âmbar e o traço de kohl puxado
  const y = -0.06;
  if (shut) smrLine(ctx, smrBez(P(0.44, y), P(0.62, y + 0.1), P(0.8, y + 0.01)), SMR_INK, 2.3);
  else {
    const op = m === 'pain' ? 0.45 : m === 'shout' ? 1.15 : m === 'strain' ? 0.72 : 0.9;
    const up = smrBez(P(0.42, y + 0.02), P(0.62, y - 0.19 * op), P(0.82, y)), lo = smrBez(P(0.82, y), P(0.64, y + 0.11 * op), P(0.42, y + 0.02));
    smrShape(ctx, up.concat(lo), '#f7efdc', null);
    ctx.save(); poly(ctx, up.concat(lo)); ctx.closePath(); ctx.clip(); const i = P(0.68, y - 0.02); ctx.fillStyle = '#a5661d'; circle(ctx, i[0], i[1], 2.7); ctx.fill(); ctx.fillStyle = '#120b10'; circle(ctx, i[0] + 0.3, i[1], 1.5); ctx.fill(); ctx.fillStyle = '#fff'; ctx.fillRect(i[0] + 0.3, i[1] - 1.8, 1.2, 1.2); ctx.restore();
    smrLine(ctx, up, SMR_INK, 2.4); smrLine(ctx, lo, 'rgba(26,20,32,0.7)', 1);
  }
  smrLine(ctx, [P(0.44, y + 0.02), P(0.24, y + 0.06)], SMR_INK, 1.9);
  // a sobrancelha grossa diz o resto
  const b = { calm: [-0.3, -0.37, -0.3], listen: [-0.28, -0.4, -0.36], strain: [-0.36, -0.34, -0.2], shout: [-0.42, -0.37, -0.18], pain: [-0.24, -0.36, -0.4], out: [-0.26, -0.32, -0.3] }[m] || [-0.3, -0.37, -0.3];
  smrLine(ctx, smrBez(P(0.32, b[0]), P(0.58, b[1] - 0.04), P(0.86, b[2])), '#22130f', 3.2);
  // a orelha com a argola larga
  ctx.fillStyle = C.skinDeep; const e = P(-0.02, 0.1); ctx.beginPath(); ctx.ellipse(e[0], e[1], 3.4, 4.8, 0.2, 0, TAU); ctx.fill(); ctx.strokeStyle = SMR_INK; ctx.lineWidth = 1.4; ctx.stroke();
  const g = P(-0.02, 0.48); ctx.strokeStyle = SMR_INK; ctx.lineWidth = 4; circle(ctx, g[0], g[1], 4.6); ctx.stroke(); ctx.strokeStyle = C.gold; ctx.lineWidth = 2.2; ctx.stroke();
}
function smrDTurban(ctx, P, pts, back, r) {
  const C = SMR_C;
  const out = catmullPts(pts([[0.94, -0.36], [1.04, -0.66], [0.9, -1.06], [0.58, -1.42], [0.06, -1.6], [-0.5, -1.46], [-0.95, -1.06], [-1.14, -0.5], [-1.02, 0.02], [-0.66, 0.3], [-0.28, 0.2], [0.1, -0.1], [0.5, -0.32], [0.94, -0.36]]), 3);
  smrShape(ctx, out, C.turq, null);
  ctx.save(); poly(ctx, out); ctx.closePath(); ctx.clip();
  // a sombra da nuca e as voltas do pano, cada uma com sulco e luz
  smrShape(ctx, pts([[-0.4, 0.4], [-0.2, -0.2], [-0.62, -0.7], [-0.7, -1.5], [-1.4, -1.2], [-1.4, 0.4]]), C.turqDeep, null);
  const wraps = [[[1.1, -0.5], [0.3, -0.62], [-0.5, -0.2], [-0.8, 0.3]], [[1.1, -0.76], [0.3, -0.96], [-0.6, -0.6], [-1.15, 0]], [[1.0, -1.04], [0.24, -1.26], [-0.62, -1.02], [-1.2, -0.46]], [[-0.1, -1.64], [0.36, -1.16], [0.62, -0.7], [0.62, -0.3]]];
  for (const w of wraps) { const l = catmullPts(pts(w), 4); smrLine(ctx, l, '#1a4a4b', 3); smrLine(ctx, l.map(q => [q[0] + 0.5, q[1] + 2.6]), C.turqHi, 1.5); }
  // a volta de areia que cruza a testa
  const band = catmullPts(pts([[1.1, -0.42], [0.5, -0.46], [0.02, -0.22], [-0.44, 0.16]]), 4); smrLine(ctx, band, SMR_INK, 7.4); smrLine(ctx, band, C.sand, 4.8); smrLine(ctx, band.map(q => [q[0], q[1] - 1.2]), C.sandHi, 1.2);
  ctx.restore();
  smrShape(ctx, out, null, SMR_INK, 2.2);
  if (!back) {
    // o broche: gota de ouro com a pedra e a pluma curta de fibra
    const p = P(0.66, -0.78);
    for (const [a, L] of [[-1.9, 17], [-1.62, 20], [-1.35, 16]]) { const e = [p[0] + Math.cos(a) * L, p[1] + Math.sin(a) * L]; smrLine(ctx, [p, e], SMR_INK, 4); smrLine(ctx, [p, e], C.sandHi, 2); }
    ctx.fillStyle = SMR_INK; ctx.beginPath(); ctx.ellipse(p[0], p[1], 5.6, 7, 0.2, 0, TAU); ctx.fill(); ctx.fillStyle = C.gold; ctx.beginPath(); ctx.ellipse(p[0], p[1], 4.2, 5.6, 0.2, 0, TAU); ctx.fill();
    ctx.fillStyle = C.terra; circle(ctx, p[0], p[1] + 0.8, 2.4); ctx.fill(); ctx.fillStyle = C.goldHi; circle(ctx, p[0] - 1.2, p[1] - 2.4, 1.2); ctx.fill();
  }
}

// ---------- o contorno de fora: tinta e fio de luz (a silhueta lê a 30% em palco claro e escuro) ----------
function smrDHaloPass(ctx, S, view, fr, w, style) {
  const ex = view.extra, s = S.R.s, sx = view.shakeX || 0, bone = (p, k) => smrLine(ctx, p, style, k + w);
  ctx.fillStyle = style;
  for (const [k, f] of [[S.kB, S.fB], [S.kF, S.fF]]) { bone([S.hip, k], 22 * s); bone([k, f], 13 * s); }
  bone([S.sh, S.eB, S.hB], 13 * s); bone([S.sh, S.eF, S.hF], 13 * s);
  smrShape(ctx, smrTorsoPts(S, fr), style, style, w);
  const r = S.R.hr * s; let ux = S.head[0] - S.neck[0], uy = S.head[1] - S.neck[1]; const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  const H = (x, y) => [S.head[0] - uy * fr.f * fr.fa * x * r + ux * y * r, S.head[1] + ux * fr.f * fr.fa * x * r + uy * y * r];
  smrShape(ctx, [[0.94, 0.36], [1, 0.8], [0.6, 1.4], [0.06, 1.58], [-0.6, 1.4], [-1.08, 0.6], [-0.8, -0.2], [-0.8, -1], [0.3, -1.4], [0.86, -0.9], [1.08, -0.24]].map(q => H(q[0], q[1])), style, style, w);
  for (const p of ex.panels) if (p.ready) smrShape(ctx, p.outline().map(q => [q[0] + sx, q[1]]), style, style, w);
  for (const v of ex.veils) if (v.ready) { const l = []; for (let i = 0; i < v.n; i++) l.push([v.x[i] + sx, v.y[i]]); bone(l, 11); }
  const o = ex.od.at; if (o) { ctx.beginPath(); ctx.ellipse(o[0] - fr.nx * 8, o[1] - fr.ny * 8, (8 + 9 * ex.fill) * s + w / 2, 24 * s + w / 2, 0, 0, TAU); ctx.fill(); }
}
function smrDBodySand(ctx, ex, sx) {
  const G2 = ex.sand; ctx.fillStyle = SMR_C.sandHi;
  for (let i = 0; i < SMR_BG; i++) if (G2.l[i] > 0) { if (i === 28) ctx.fillStyle = SMR_C.sand; ctx.globalAlpha = Math.min(1, G2.l[i] * 4); ctx.fillRect(G2.x[i] + sx - 1, G2.y[i] - 1, 2.2, 2.2 + Math.min(4, Math.abs(G2.vy[i]) * 0.006)); }
}

Object.assign(SMR_DEF.look, {
  attach: smrLookAttach,
  drawBack(ctx, S, view) {
    const ex = view.extra, vis = S.P[PX.vis];
    if (!ex || !ex.F || vis < 0.03) return;
    const fr = smrFrame(S);
    ctx.save(); ctx.globalAlpha *= vis;
    smrDHaloPass(ctx, S, view, fr, 8.5, `rgba(${SMR_HALO_RGB[view.slot === 1 ? 1 : 0]},0.26)`);
    smrDHaloPass(ctx, S, view, fr, 4.6, SMR_INK);
    smrDVeil(ctx, view, ex.veils[1], 9, 15, true);
    smrDVeil(ctx, view, ex.veils[0], 10, 21, false);
    if (!smrBackView(S)) smrDPanel(ctx, view, ex.mantle, SMR_C.terra, SMR_C.terraDeep, SMR_C.terraHi, SMR_C.gold, { dust: true });
    ctx.restore();
  },
  drawBody(ctx, S, view) {
    const ex = view.extra, vis = S.P[PX.vis];
    if (!ex || !ex.F) return;
    const fr = smrFrame(S), bk = smrBackView(S), fist = ex.mood === 'strain' && ex.F.st !== 'attack';
    ctx.save(); ctx.globalAlpha *= vis;
    if (!bk) smrDOdre(ctx, S, fr, view);
    smrDArm(ctx, S, fr, S.sh, S.eB, S.hB, S.fistB || S.hB, true, ex, Math.max(ex.open, ex.mood === 'pain' ? 0.7 : 0));
    smrDLeg(ctx, S, S.kB, S.fB, S.toeB, fr, true);
    smrDPanel(ctx, view, ex.tunicB, SMR_C.sandDeep, '#94692f', null, SMR_C.terraDeep);
    smrDLeg(ctx, S, S.kF, S.fF, S.toeF, fr, false);
    smrDTorso(ctx, S, fr, bk);
    smrDPanel(ctx, view, ex.tunicF, SMR_C.sand, SMR_C.sandDeep, SMR_C.sandHi, SMR_C.terra);
    smrDSash(ctx, S, fr);
    if (bk) { smrDPanel(ctx, view, ex.mantle, SMR_C.terra, SMR_C.terraDeep, SMR_C.terraHi, SMR_C.gold, { dust: true }); smrDOdre(ctx, S, fr, view); }
    smrDCollar(ctx, S, fr);
    smrDHead(ctx, S, fr, view);
    ex.fistF = fist;
    ctx.restore();
  },
  drawFront(ctx, S, view) {
    const ex = view.extra, vis = S.P[PX.vis];
    if (!ex || !ex.F) return;
    const fr = smrFrame(S);
    ctx.save(); ctx.globalAlpha *= vis;
    smrDArm(ctx, S, fr, S.sh, S.eF, S.hF, S.fistF || S.hF, false, ex, ex.fistF ? 0 : Math.max(0.55, ex.open));
    if (ex.F && vis > 0.5) smrDBodySand(ctx, ex, view.shakeX || 0);
    ctx.restore();
  },
});
