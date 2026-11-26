// The Ocean Dawn — Sargaça, a Floresta que Anda: desenho do corpo, da fita, da cabeleira, do manto, das bolsas e o HUD.
// Tudo nela é KELP: lâminas chatas que torcem (o verso é mais escuro: verde-garrafa contra verde-oliva), com nervura clara
// e borda franzida. Sem rosto: a cabeça é um nó de hastes enroladas, com uma bolsa âmbar no alto, de onde saem as onze
// fitas da cabeleira (que sobem pelo empuxo). O tronco são três hastes trançadas com vãos; os ombros são largos pelas folhas
// do manto; braços de haste torcida com a mão em leque de folíolos; pernas de duas hastes e pés de RAIZ abertos em dedos que
// agarram o chão. Contorno de tinta em tudo e um fio de espuma por fora (lê no fundo claro e na noite).
// HUD: um bonequinho com as três regiões do rival (pernas, braços, tronco) e as voltas de cada uma.
'use strict';

function algFill(ctx, pts, fill, edge, w = 1.6) {
  poly(ctx, pts); ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = w; ctx.stroke(); }
}
function algNorm(a, b) { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; return [-dy / L, dx / L]; }
function algGlow(ctx, p, r, a, rgb = ALG_GLOW_RGB) {
  if (a < 0.02 || !(r > 0)) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(p[0], p[1], r * 0.2, p[0], p[1], r);
  g.addColorStop(0, `rgba(${rgb},${0.5 * a})`); g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g; circle(ctx, p[0], p[1], r); ctx.fill();
  ctx.restore();
}
// ponto ao longo de uma polilinha (u de 0 a 1 pelo comprimento)
function algAlong(pts, u) {
  let L = 0;
  const seg = [];
  for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); L += d; }
  let want = u * L;
  for (let i = 0; i < seg.length; i++) {
    if (want <= seg[i] || i === seg.length - 1) { const k = seg[i] ? clamp(want / seg[i], 0, 1) : 0; return [lerp(pts[i][0], pts[i + 1][0], k), lerp(pts[i][1], pts[i + 1][1], k)]; }
    want -= seg[i];
  }
  return pts[pts.length - 1];
}

// ---------- a lâmina de kelp: chata, torcida, franzida, com nervura ----------
// o: { w (meia largura máxima), base (fração da largura na base), peak (onde é mais larga), twist (meias voltas ao longo),
//      ph (fase), top, under, ink, vein, ruffle, rim, lw }
function algBlade(ctx, pts, o) {
  const n = pts.length;
  if (n < 2) return;
  const L = [], R = [], tw = [];
  const peak = o.peak !== undefined ? o.peak : 0.55, base = o.base !== undefined ? o.base : 0.35;
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], nn = algNorm(a, b), u = i / (n - 1);
    const prof = u < peak ? lerp(base, 1, Math.sin(u / peak * Math.PI / 2)) : Math.cos((u - peak) / (1 - peak) * Math.PI / 2);
    const t = Math.cos(u * (o.twist || 0) * Math.PI + (o.ph || 0));
    const ruf = 1 + Math.sin(u * 37 + (o.ph || 0) * 3) * (o.ruffle || 0) * u;
    const w = o.w * Math.max(0, prof) * (0.28 + 0.72 * Math.abs(t)) * ruf;
    L.push([pts[i][0] + nn[0] * w, pts[i][1] + nn[1] * w]); R.push([pts[i][0] - nn[0] * w, pts[i][1] - nn[1] * w]);
    tw.push(t);
  }
  const out = L.concat(R.slice().reverse());
  if (o.rim) { ctx.strokeStyle = o.rim; ctx.lineWidth = (o.lw || 1.6) + 3; poly(ctx, out); ctx.closePath(); ctx.stroke(); }
  algFill(ctx, out, o.top, null);
  // o verso aparece onde a lâmina torce (mais escuro)
  if (o.under) {
    ctx.fillStyle = o.under;
    for (let i = 0; i < n - 1; i++) {
      if (tw[i] >= 0 && tw[i + 1] >= 0) continue;
      poly(ctx, [L[i], L[i + 1], R[i + 1], R[i]]); ctx.closePath(); ctx.fill();
    }
  }
  ctx.strokeStyle = o.ink || ALG_INK; ctx.lineWidth = o.lw || 1.6; ctx.lineJoin = 'round';
  poly(ctx, out); ctx.closePath(); ctx.stroke();
  if (o.vein) {
    ctx.strokeStyle = o.vein; ctx.lineWidth = Math.max(0.8, (o.lw || 1.6) * 0.6); ctx.lineCap = 'round';
    poly(ctx, pts.slice(0, Math.max(2, Math.ceil(n * 0.82)))); ctx.stroke();
  }
}
// uma haste: faixa de largura w0 → w1 ao longo de uma polilinha, com contorno
function algStalk(ctx, pts, w0, w1, fill, ink = ALG_INK, lw = 1.4) {
  const n = pts.length;
  if (n < 2) return;
  const L = [], R = [];
  for (let i = 0; i < n; i++) {
    const nn = algNorm(pts[Math.max(0, i - 1)], pts[Math.min(n - 1, i + 1)]), w = lerp(w0, w1, i / (n - 1));
    L.push([pts[i][0] + nn[0] * w, pts[i][1] + nn[1] * w]); R.push([pts[i][0] - nn[0] * w, pts[i][1] - nn[1] * w]);
  }
  algFill(ctx, L.concat(R.reverse()), fill, ink, lw);
}
// duas hastes torcidas uma na outra entre a e b (passando por m, se houver)
function algTwist(ctx, a, m, b, s, turns, ph, back) {
  const pts = [];
  const base = m ? [a, m, b] : [a, b];
  const N = 14;
  for (let i = 0; i <= N; i++) pts.push(algAlong(base, i / N));
  const off = (sgn) => pts.map((p, i) => {
    const nn = algNorm(pts[Math.max(0, i - 1)], pts[Math.min(N, i + 1)]), o = Math.sin(i / N * turns * TAU + ph) * 2.6 * s * sgn;
    return [p[0] + nn[0] * o, p[1] + nn[1] * o];
  });
  const A = off(1), B = off(-1);
  algStalk(ctx, B, 3.4 * s, 2.6 * s, back ? '#16301f' : ALG_BOTTLE);
  algStalk(ctx, A, 3.6 * s, 2.8 * s, back ? '#2f4a20' : ALG_OLIVE);
  // nós da haste
  ctx.strokeStyle = 'rgba(169,199,106,0.3)'; ctx.lineWidth = 1;
  for (let i = 3; i < N; i += 4) { const nn = algNorm(pts[i - 1], pts[i + 1]); poly(ctx, [[pts[i][0] + nn[0] * 4 * s, pts[i][1] + nn[1] * 4 * s], [pts[i][0] - nn[0] * 4 * s, pts[i][1] - nn[1] * 4 * s]]); ctx.stroke(); }
}

// ---------- pés de raiz ----------
// cinco dedos de raiz abertos no chão (agarram); no ar, pendem
function algRootFoot(ctx, knee, foot, s, f, back) {
  const air = foot[1] < -6, col = back ? '#2a4320' : ALG_OLIVE, sh = back ? '#13281a' : ALG_BOTTLE;
  const ank = [lerp(knee[0], foot[0], 0.86), lerp(knee[1], foot[1], 0.86)];
  // o bulbo do calcanhar (fixador)
  ctx.save();
  ctx.fillStyle = sh; ctx.strokeStyle = ALG_INK; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.ellipse(foot[0] - f * 2 * s, Math.min(foot[1], -1) - 5 * s, 8 * s, 6.4 * s, 0, 0, TAU); ctx.fill(); ctx.stroke();
  for (let i = 0; i < 5; i++) {
    const k = i / 4 - 0.5, len = (15 + (2 - Math.abs(i - 2)) * 4) * s;
    let ex, ey, cx, cy;
    if (air) {
      const a = Math.atan2(foot[1] - knee[1], foot[0] - knee[0]) + k * 1.1;
      ex = foot[0] + Math.cos(a) * len; ey = foot[1] + Math.sin(a) * len;
      cx = foot[0] + Math.cos(a) * len * 0.5 + k * 6 * s; cy = foot[1] + Math.sin(a) * len * 0.5;
    } else {
      // abertos em leque no chão, curvos, a ponta cravada
      const dx = f * (k * 2.2 + 0.45) * len;
      ex = foot[0] + dx; ey = 0; cx = foot[0] + dx * 0.5; cy = -6 * s - Math.abs(k) * 3 * s;
    }
    ctx.lineCap = 'round';
    ctx.strokeStyle = ALG_INK; ctx.lineWidth = 4.6 * s;
    ctx.beginPath(); ctx.moveTo(foot[0], Math.min(foot[1], -1) - 4 * s); ctx.quadraticCurveTo(cx, cy, ex, ey); ctx.stroke();
    ctx.strokeStyle = i % 2 ? col : sh; ctx.lineWidth = 2.6 * s; ctx.stroke();
  }
  ctx.restore();
  void ank;
}
// mão em leque: quatro folíolos curtos saindo do pulso
function algHand(ctx, elbow, hand, s, back) {
  const a = Math.atan2(hand[1] - elbow[1], hand[0] - elbow[0]);
  for (let i = 0; i < 4; i++) {
    const k = i / 3 - 0.5, aa = a + k * 0.9, L = (11 + (i === 1 || i === 2 ? 4 : 0)) * s;
    const tip = [hand[0] + Math.cos(aa) * L, hand[1] + Math.sin(aa) * L], mid = [hand[0] + Math.cos(aa) * L * 0.5, hand[1] + Math.sin(aa) * L * 0.5];
    algBlade(ctx, [hand, mid, tip], { w: 2.6 * s, base: 0.5, peak: 0.45, top: back ? '#2f4a20' : ALG_HI, under: ALG_BOTTLE, lw: 1.1 });
  }
}

// ---------- tronco de hastes trançadas, ombros de folha, cintura de raízes ----------
function algTrunkFrame(S) {
  const f = Math.sign(S.face) || 1, ka = Math.max(0.45, Math.abs(S.face));
  let ux = S.neck[0] - S.hip[0], uy = S.neck[1] - S.hip[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  return { f, ka, ux, uy, nx: -uy * f, ny: ux * f, d };
}
function algTorso(ctx, S, ex, rim) {
  const s = S.R.s, T = algTrunkFrame(S), tw = S.R.tw, t = ex ? ex.t : 0;
  const at = (a, b) => [S.hip[0] + T.ux * a + T.nx * b * T.ka, S.hip[1] + T.uy * a + T.ny * b * T.ka];
  // a silhueta: mais larga nos ombros (o corpo de alga afina na cintura)
  const sil = [at(T.d * 0.98, -tw * 0.56), at(T.d * 0.82, -tw * 1.08), at(T.d * 0.45, -tw * 0.62), at(T.d * 0.1, -tw * 0.46), at(-6 * s, -tw * 0.58),
    at(-6 * s, tw * 0.58), at(T.d * 0.1, tw * 0.46), at(T.d * 0.45, tw * 0.62), at(T.d * 0.82, tw * 1.08), at(T.d * 0.98, tw * 0.56)];
  if (rim) { ctx.strokeStyle = rim; ctx.lineWidth = 5; poly(ctx, sil); ctx.closePath(); ctx.stroke(); }
  // os vãos: o miolo é translúcido (vê-se o fundo entre as hastes), só a borda tem tinta
  ctx.save(); ctx.globalAlpha *= 0.55; algFill(ctx, sil, '#1a3322', null); ctx.restore();
  algFill(ctx, sil, null, ALG_INK, 1.8);
  // três hastes trançadas, do quadril ao pescoço; as de trás primeiro (vãos escuros entre elas)
  const N = 12, strands = [];
  for (let j = 0; j < 3; j++) {
    const pts = [], dep = [];
    for (let i = 0; i <= N; i++) {
      const u = i / N, ph = u * 2.4 * TAU + j * TAU / 3, wid = lerp(0.46, 0.8, Math.sin(u * Math.PI * 0.9));
      pts.push(at(lerp(-4 * s, T.d * 0.96, u), Math.sin(ph) * tw * wid));
      dep.push(Math.cos(ph));
    }
    strands.push({ pts, dep, j });
  }
  // por segmento, do fundo para a frente
  const segs = [];
  for (const st of strands) for (let i = 0; i < N; i++) segs.push({ a: st.pts[i], b: st.pts[i + 1], d: (st.dep[i] + st.dep[i + 1]) / 2, j: st.j });
  segs.sort((p, q) => p.d - q.d);
  ctx.lineCap = 'round';
  for (const g of segs) {
    const w = (4.6 + g.d * 1.4) * s, light = g.d > 0.3;
    ctx.strokeStyle = ALG_INK; ctx.lineWidth = w + 2.4; poly(ctx, [g.a, g.b]); ctx.stroke();
    ctx.strokeStyle = light ? (g.j === 1 ? ALG_HI : ALG_OLIVE) : ALG_BOTTLE; ctx.lineWidth = w; poly(ctx, [g.a, g.b]); ctx.stroke();
    if (g.d > 0.8) { ctx.strokeStyle = 'rgba(169,199,106,0.35)'; ctx.lineWidth = 1; poly(ctx, [g.a, g.b]); ctx.stroke(); }
  }
  // a cintura: um nó de raízes (o fixador de onde ela soltou do fundo)
  const w0 = at(2 * s, -tw * 0.5), w1 = at(2 * s, tw * 0.5);
  ctx.strokeStyle = ALG_INK; ctx.lineWidth = 6 * s; poly(ctx, [w0, w1]); ctx.stroke();
  ctx.strokeStyle = '#4a3a1e'; ctx.lineWidth = 3.6 * s; poly(ctx, [w0, w1]); ctx.stroke();
  for (let i = 0; i < 3; i++) {
    const p = at(2 * s, (i - 1) * tw * 0.36), q = at(-12 * s - i * 2 * s, (i - 1) * tw * 0.5 + Math.sin(t * 0.05 + i) * 2);
    ctx.strokeStyle = ALG_INK; ctx.lineWidth = 3 * s; poly(ctx, [p, q]); ctx.stroke();
    ctx.strokeStyle = '#6a5428'; ctx.lineWidth = 1.6 * s; poly(ctx, [p, q]); ctx.stroke();
  }
  algCrust(ctx, at, T, tw, s);
}
// o que grudou nela no fundo: três cracas no ombro e no quadril e um caramujo subindo pela haste
function algCrust(ctx, at, T, tw, s) {
  ctx.save(); ctx.lineWidth = 1.1; ctx.strokeStyle = ALG_INK;
  for (const [a, b, r] of [[0.72, -0.5, 3.2], [0.78, -0.28, 2.4], [0.18, 0.42, 2.8]]) {
    const p = at(T.d * a, tw * b), rr = r * s;
    ctx.fillStyle = '#cfcab4'; ctx.beginPath();
    for (let i = 0; i < 6; i++) { const q = i / 6 * TAU, k = i % 2 ? 0.72 : 1; ctx.lineTo(p[0] + Math.cos(q) * rr * k, p[1] + Math.sin(q) * rr * k); }
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#3a3a30'; circle(ctx, p[0], p[1], rr * 0.32); ctx.fill();
  }
  // o caramujo: uma espiral âmbar escura
  const c = at(T.d * 0.5, tw * 0.3), r = 3.6 * s;
  ctx.fillStyle = ALG_AMBER_DEEP; circle(ctx, c[0], c[1], r); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = ALG_AMBER_HI; ctx.lineWidth = 0.9; ctx.beginPath();
  for (let i = 0; i <= 16; i++) { const q = i / 16 * TAU * 1.6, k = r * (1 - i / 20); ctx.lineTo(c[0] + Math.cos(q) * k * 0.8, c[1] + Math.sin(q) * k * 0.8); }
  ctx.stroke(); ctx.restore();
}
// a franja da cintura: cinco frondes curtas penduradas no nó de raízes, balançando com a corrente e o passo
function algFringe(ctx, S, ex, back) {
  const s = S.R.s, T = algTrunkFrame(S), tw = S.R.tw, tt = ex ? ex.t / 60 : 0, vx = ex ? ex.vx : 0;
  for (let i = 0; i < 5; i++) {
    if ((i % 2 === 0) !== back) continue;
    const k = i / 4 - 0.5, root = [S.hip[0] + T.nx * k * tw * 1.1 * T.ka + T.ux * 2 * s, S.hip[1] + T.ny * k * tw * 1.1 * T.ka + T.uy * 2 * s];
    const L = (30 + (2 - Math.abs(i - 2)) * 7) * s, sw = Math.sin(tt * 1.4 + i * 1.1) * 6 * s - clamp(vx / 600, -1.2, 1.2) * 10 * s;
    const pts = [root, [root[0] + sw * 0.3 + k * 4 * s, root[1] + L * 0.4], [root[0] + sw * 0.7 + k * 8 * s, root[1] + L * 0.75], [root[0] + sw + k * 10 * s, Math.min(-2, root[1] + L)]];
    algBlade(ctx, catmullPts(pts, 2), { w: 6.4 * s, base: 0.7, peak: 0.45, twist: 1, ph: i * 1.7, top: back ? '#2b4522' : '#4a6a30', under: ALG_BOTTLE, lw: 1.3 });
  }
}
// os ombros largos: um leque de três folhas em cada ombro, caindo para trás
function algShoulders(ctx, S, ex, front) {
  const s = S.R.s, T = algTrunkFrame(S), tw = S.R.tw, tt = ex ? ex.t / 60 : 0;
  const side = front ? 1 : -1;
  const root = [S.sh[0] + T.nx * tw * 0.55 * side * T.ka, S.sh[1] + T.ny * tw * 0.55 * side * T.ka];
  for (let i = 0; i < 3; i++) {
    const sw = Math.sin(tt * 1.1 + i * 0.9 + (front ? 0 : 1.7)) * 0.12;
    const a = Math.atan2(T.uy, T.ux) + Math.PI + (i - 1) * 0.42 * T.f + side * 0.5 * T.f + sw;
    const L = (34 + i * 5) * s, c = Math.cos(a), sn = Math.sin(a);
    const pts = [root, [root[0] + c * L * 0.35 - T.nx * 6 * s * side, root[1] + sn * L * 0.35], [root[0] + c * L * 0.7 + T.nx * 4 * s, root[1] + sn * L * 0.7 + 3 * s], [root[0] + c * L, root[1] + sn * L + 6 * s]];
    algBlade(ctx, pts, { w: 8.5 * s, base: 0.6, peak: 0.4, twist: 0.6, ph: i, top: front ? ALG_OLIVE : '#2f4a20', under: ALG_BOTTLE, vein: 'rgba(169,199,106,0.4)', ruffle: 0.12, lw: 1.5, rim: front ? `rgba(${ALG_FOAM_RGB},0.35)` : null });
  }
}
// a cabeça: um nó de hastes enroladas (sem rosto), com a bolsa âmbar no alto
function algHead(ctx, S, ex, heat) {
  const hr = S.R.hr, c = S.head, H = algHeadFrame(S), s = S.R.s, jolt = ex ? ex.jolt : 0;
  algGlow(ctx, c, hr * (1.6 + heat * 1.2), 0.25 + heat * 0.6);
  // a base escura do nó, com o fio de espuma por fora
  ctx.fillStyle = '#12261a'; ctx.strokeStyle = `rgba(${ALG_FOAM_RGB},0.45)`; ctx.lineWidth = 4;
  circle(ctx, c[0], c[1], hr * 1.02); ctx.stroke(); ctx.fill();
  ctx.strokeStyle = ALG_INK; ctx.lineWidth = 2.2; circle(ctx, c[0], c[1], hr * 1.02); ctx.stroke();
  // as voltas do nó: cinco hastes curvas que se cruzam
  const ang = Math.atan2(H.uy, H.ux);
  for (let i = 0; i < 5; i++) {
    const a0 = ang + i * 1.26 + jolt * 0.3, r = hr * (0.55 + (i % 3) * 0.14);
    ctx.lineCap = 'round';
    ctx.strokeStyle = ALG_INK; ctx.lineWidth = 6 * s;
    ctx.beginPath(); ctx.arc(c[0] + Math.cos(a0) * hr * 0.2, c[1] + Math.sin(a0) * hr * 0.2, r, a0, a0 + 2.2); ctx.stroke();
    ctx.strokeStyle = i % 2 ? ALG_OLIVE : ALG_HI; ctx.lineWidth = 3.6 * s; ctx.stroke();
  }
  // a bolsa âmbar no alto do nó (a "testa" dela): pulsa com o golpe
  const top = [c[0] + H.ux * hr * 0.62 + H.nx * hr * 0.3, c[1] + H.uy * hr * 0.62 + H.ny * hr * 0.3], br = (4.6 + heat * 1.8) * s;
  algGlow(ctx, top, br * 3.2, 0.4 + heat * 0.6, ALG_AMBER_RGB);
  ctx.fillStyle = ALG_AMBER; ctx.strokeStyle = ALG_INK; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.ellipse(top[0], top[1], br * 1.15, br, ang, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.fillStyle = ALG_AMBER_HI; circle(ctx, top[0] - br * 0.35, top[1] - br * 0.35, br * 0.35); ctx.fill();
}

// ---------- a cabeleira, a fita, as bolsas, as gotas ----------
function algHairDraw(ctx, ex, s, front, vis) {
  if (!ex) return;
  ctx.save(); ctx.globalAlpha = vis;
  for (let j = 0; j < ALG_HAIR_N; j++) {
    const H = ALG_HAIR[j], R = ex.hair[j];
    if (!R.ready || H.front !== front) continue;
    const pts = catmullPts(R.pts.map(p => [p[0], p[1]]), 3);
    algBlade(ctx, pts, { w: H.w * 0.85 * s, base: 0.4, peak: 0.62, twist: 1 + (j % 3) * 0.4, ph: H.ph + ex.t * 0.03, top: j % 2 ? '#56783a' : '#46672d', under: ALG_BOTTLE, vein: j % 3 === 0 ? 'rgba(169,199,106,0.5)' : null, ruffle: 0.12, lw: 1.2, rim: front ? null : `rgba(${ALG_FOAM_RGB},0.2)` });
    // uma bolsa de ar pequena na base de algumas fitas (é o empuxo)
    if (j % 3 === 1) {
      const p = R.pts[Math.min(2, R.n - 1)];
      ctx.fillStyle = ALG_AMBER; ctx.strokeStyle = ALG_INK; ctx.lineWidth = 1.2;
      circle(ctx, p[0], p[1], 3 * s); ctx.fill(); ctx.stroke();
    }
  }
  ctx.restore();
}
function algRibbonDraw(ctx, ex, s, heat, vis) {
  if (!ex || !ex.rib.ready) return;
  const pts = catmullPts(ex.rib.pts.map(p => [p[0], p[1]]), 2);
  ctx.save(); ctx.globalAlpha = vis;
  if (heat > 0.2) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.strokeStyle = `rgba(${ALG_GLOW_RGB},${0.3 * heat})`; ctx.lineWidth = 18 * s; poly(ctx, pts); ctx.stroke();
    ctx.restore();
  }
  algBlade(ctx, pts, { w: (8.5 + ex.tense * 2) * s, base: 0.3, peak: 0.62, twist: 2.2, ph: ex.t * 0.05, top: '#7fa844', under: '#2c4824', vein: ALG_FOAM, ruffle: 0.24 * (1 - ex.tense * 0.6), lw: 1.6, rim: `rgba(${ALG_FOAM_RGB},0.45)` });
  // esticada, a fita mostra as estrias da borracha; chicoteando rápido, a ponta solta um borrifo
  if (ex.tense > 0.5) {
    ctx.strokeStyle = `rgba(${ALG_FOAM_RGB},${0.5 * ex.tense})`; ctx.lineWidth = 1;
    for (let i = 2; i < pts.length - 2; i += 2) {
      const nn = algNorm(pts[i - 1], pts[i + 1]), w = 3.4 * s;
      poly(ctx, [[pts[i][0] + nn[0] * w, pts[i][1] + nn[1] * w], [pts[i + 1][0] - nn[0] * w, pts[i + 1][1] - nn[1] * w]]); ctx.stroke();
    }
    const R = ex.rib, a = R.pts[R.n - 1], b = R.old[R.n - 1], sp = Math.hypot(a[0] - b[0], a[1] - b[1]);
    if (sp > 14) {
      const ux = (a[0] - b[0]) / sp, uy = (a[1] - b[1]) / sp;
      ctx.fillStyle = `rgba(${ALG_FOAM_RGB},0.85)`;
      for (let i = 0; i < 5; i++) { const k = (i + 1) * 5 * s, j = (i - 2) * 2.4 * s; circle(ctx, a[0] - ux * k - uy * j, a[1] - uy * k + ux * j, (2.2 - i * 0.3) * s); ctx.fill(); }
    }
  }
  // o rival emaranhado: a fita pulsa em âmbar (a mecânica aparece no corpo dela também)
  if (ex.F && ex.F.algTangled) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.strokeStyle = `rgba(${ALG_AMBER_RGB},${0.25 + 0.2 * Math.sin(ex.t * 0.2)})`; ctx.lineWidth = 6 * s; poly(ctx, pts); ctx.stroke();
    ctx.restore();
  }
  // os flutuadores da fita (bolsinhas na base de cada trecho, como no kelp de verdade)
  for (let i = 3; i < ex.rib.n - 1; i += 4) {
    const p = ex.rib.pts[i];
    ctx.fillStyle = ALG_AMBER; ctx.strokeStyle = ALG_INK; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.ellipse(p[0], p[1], 3.4 * s, 2.6 * s, 0, 0, TAU); ctx.fill(); ctx.stroke();
  }
  ctx.restore();
}
function algBudsDraw(ctx, ex, S, front, vis) {
  if (!ex || !ex.buds.ready) return;
  const s = S.R.s, c = ex.budC || S.neck;
  ctx.save(); ctx.globalAlpha = vis;
  for (const q of ex.buds.items) {
    if ((q.depth >= 0) !== front) continue;
    const pop = ex.popT[q.i], grow = pop > 0 ? clamp(1 - pop / 150, 0, 1) : 1;
    // o fio curto que a prende nas costas
    ctx.strokeStyle = 'rgba(15,26,18,0.8)'; ctx.lineWidth = 1.2;
    poly(ctx, [[lerp(c[0], q.x, 0.25), lerp(c[1], q.y, 0.25)], [q.x, q.y]]); ctx.stroke();
    if (pop > 120) {
      // a pele murcha do estouro
      ctx.strokeStyle = ALG_AMBER_DEEP; ctx.lineWidth = 1.4;
      poly(ctx, [[q.x - 3 * s, q.y + 2 * s], [q.x, q.y - 2 * s], [q.x + 3 * s, q.y + 1.5 * s]]); ctx.stroke();
      continue;
    }
    if (grow < 0.15) continue;
    const r = q.size * s * (front ? 1 : 0.85) * grow, hot = ex.F && ex.F.algTangled ? 0.45 + 0.3 * Math.sin(ex.t * 0.2 + q.i) : 0;
    algGlow(ctx, [q.x, q.y], r * (2.4 + hot * 2), 0.25 + ex.heat * 0.5 + hot, ALG_AMBER_RGB);
    ctx.fillStyle = front ? ALG_AMBER : '#b38633'; ctx.strokeStyle = ALG_INK; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.ellipse(q.x, q.y, r * 1.12, r, q.a * 0.3, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(243,212,138,0.9)'; circle(ctx, q.x - r * 0.35, q.y - r * 0.35, r * 0.32); ctx.fill();
  }
  ctx.restore();
}
function algDripsDraw(ctx, ex) {
  if (!ex || !ex.drip.length) return;
  ctx.save();
  for (const d of ex.drip) {
    ctx.globalAlpha = clamp(d.life / 20, 0, 0.85);
    ctx.fillStyle = 'rgba(200,232,220,0.9)'; ctx.strokeStyle = 'rgba(15,26,18,0.6)'; ctx.lineWidth = 0.8;
    ctx.beginPath(); ctx.ellipse(d.x, d.y, 1.6, 2.6 + Math.min(3, d.vy / 300), 0, 0, TAU); ctx.fill(); ctx.stroke();
  }
  ctx.restore();
}
// a ponta da fita esticada abre num fixador: quatro dedinhos de raiz que agarram (é o que prende a volta)
function algRibbonClaw(ctx, ex, s) {
  const R = ex.rib;
  if (ex.tense < 0.5 || R.n < 3) return;
  const a = R.pts[R.n - 2], b = R.pts[R.n - 1], ang = Math.atan2(b[1] - a[1], b[0] - a[0]), open = 0.4 + 0.5 * ex.tense;
  ctx.save(); ctx.lineCap = 'round'; ctx.globalAlpha *= clamp((ex.tense - 0.5) * 3, 0, 1);
  for (let i = 0; i < 4; i++) {
    const q = ang + (i / 3 - 0.5) * 1.6 * open, L = (9 + (i % 3) * 2) * s;
    const m = [b[0] + Math.cos(q) * L * 0.6, b[1] + Math.sin(q) * L * 0.6], e = [b[0] + Math.cos(q + 0.5 * (i < 2 ? -1 : 1)) * L, b[1] + Math.sin(q + 0.5 * (i < 2 ? -1 : 1)) * L];
    ctx.strokeStyle = ALG_INK; ctx.lineWidth = 3.4 * s; ctx.beginPath(); ctx.moveTo(b[0], b[1]); ctx.quadraticCurveTo(m[0], m[1], e[0], e[1]); ctx.stroke();
    ctx.strokeStyle = i % 2 ? '#6a5428' : '#8a7038'; ctx.lineWidth = 1.8 * s; ctx.stroke();
  }
  ctx.restore();
}
function algBubblesDraw(ctx, ex) {
  if (!ex || !ex.bub.length) return;
  ctx.save(); ctx.lineWidth = 1;
  for (const b of ex.bub) {
    const a = clamp(b.life / 25, 0, 0.8), r = b.r * (1 + (1 - clamp(b.life / 60, 0, 1)) * 0.4);
    ctx.globalAlpha = a; ctx.strokeStyle = 'rgba(232,242,216,0.95)'; ctx.fillStyle = 'rgba(190,230,140,0.12)';
    circle(ctx, b.x, b.y, r); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.9)'; circle(ctx, b.x - r * 0.35, b.y - r * 0.35, r * 0.28); ctx.fill();
  }
  ctx.restore();
}
// as folhas do manto: uma lâmina larga por coluna do pano (o pano é a física; a folha é o desenho)
function algMantleDraw(ctx, view, idx, s, vis, front, far) {
  const cl = (view.cloths || [])[idx];
  if (!cl || !cl.ready) return;
  ctx.save(); ctx.globalAlpha = vis;
  for (let c = 0; c < cl.cols; c++) {
    const col = catmullPts(cl.column(c, view.shakeX || 0), 2);
    if (col.length < 2) continue;
    algBlade(ctx, col, { w: (far ? 7 : 9 + (c % 2) * 1.5) * s, base: 0.55, peak: 0.42, twist: 0.8 + c * 0.3, ph: c * 1.3, top: far ? '#22391c' : (c % 2 ? '#35502a' : '#2c4824'), under: far ? '#0f2116' : ALG_BOTTLE, vein: far ? null : 'rgba(169,199,106,0.55)', ruffle: 0.14, lw: 1.5, rim: `rgba(${ALG_FOAM_RGB},${far ? 0.15 : 0.28})` });
  }
  ctx.restore();
}

// luz de fundo: um halo de espuma atrás do corpo, para a silhueta verde-garrafa ler sobre fundo verde (no supremo, dentro
// da floresta e do grade verde; na seleção, no cartão verde-limão). Só apresentação
function algBacklightK(ex) {
  const F = ex && ex.F;
  if (!F) return 0;
  if (F.hp === undefined) return 1.5;   // o boneco da seleção (sem estado de luta): o oval claro (k > 1)
  const M = typeof G !== 'undefined' && G ? G.M : null;
  if (!M || !M.cine || M.cine.id !== 'algForest' || M.cine.a !== F.slot) return 0;
  const f = M.cine.f;
  return clamp((f - 40) / 24, 0, 1) * (1 - clamp((f - 262) / 24, 0, 1));
}
function algBacklight(ctx, S, ex) {
  const k = algBacklightK(ex);
  if (k <= 0.01) return;
  const s = S.R.s, c = [lerp(S.hip[0], S.neck[0], 0.5), lerp(S.hip[1], S.neck[1], 0.5)], r = 165 * s;
  const g = ctx.createRadialGradient(c[0], c[1], r * 0.1, c[0], c[1], r);
  if (k > 1) {
    // no cartão: um oval de espuma quase branco atrás dela (verde-garrafa sobre o verde-limão do cartão não recorta)
    g.addColorStop(0, `rgba(${ALG_FOAM_RGB},0.97)`); g.addColorStop(0.55, `rgba(${ALG_FOAM_RGB},0.88)`); g.addColorStop(0.82, `rgba(${ALG_FOAM_RGB},0.4)`); g.addColorStop(1, `rgba(${ALG_FOAM_RGB},0)`);
  } else { g.addColorStop(0, `rgba(${ALG_FOAM_RGB},${0.78 * k})`); g.addColorStop(0.5, `rgba(214,236,180,${0.42 * k})`); g.addColorStop(1, 'rgba(214,236,180,0)'); }
  ctx.save(); ctx.fillStyle = g;
  ctx.beginPath(); ctx.ellipse(c[0], c[1] - 14 * s, r * 0.72, r, 0, 0, TAU); ctx.fill();
  ctx.restore();
}

// ---------- HUD ----------
// cores das regiões (as mesmas no boneco e nos gomos): pernas verde, braços azul-mar, tronco espuma; âmbar emaranhado
const ALG_HUD_COL = ['#8fbf4a', '#5fc7b0', '#e8f2d8'];
// o boneco do rival, de corpo inteiro, num selo alto na margem ao lado do medidor (onde o Chama-Maré põe a casca): os anéis
// grossos nos tornozelos, nos pulsos e na cintura, um por volta, na cor da região. Em 720p ele tem uns 16 × 44 px
function algHudFigure(ctx, cx, top, bot, K, F, amber) {
  const u = (bot - top) / 20, y = v => top + v * u;
  const head = [cx, y(2.3)], neck = [cx, y(4.4)], sh = [cx, y(5.4)], hip = [cx, y(11.6)];
  const hands = [[cx - 2.9 * u, y(10.4)], [cx + 2.9 * u, y(10.4)]], feet = [[cx - 2.3 * u, y(19.2)], [cx + 2.3 * u, y(19.2)]];
  const limbs = () => { poly(ctx, [hands[0], sh, hands[1]]); ctx.stroke(); poly(ctx, [neck, hip]); ctx.stroke(); poly(ctx, [feet[0], hip, feet[1]]); ctx.stroke(); };
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = '#0b130d'; ctx.lineWidth = 1.9 * u; limbs(); circle(ctx, head[0], head[1], 1.9 * u); ctx.stroke();
  ctx.strokeStyle = 'rgba(232,242,216,0.72)'; ctx.lineWidth = 0.95 * u; limbs();
  ctx.fillStyle = 'rgba(232,242,216,0.72)'; circle(ctx, head[0], head[1], 1.7 * u); ctx.fill();
  // os anéis: faixas largas com contorno de tinta, empilhadas subindo pelo membro
  const ring = (p, dx, dy, i, col) => {
    const x = p[0] + dx * i, yy = p[1] + dy * i, hw = 1.7 * u, hh = 0.62 * u;
    ctx.fillStyle = col; ctx.strokeStyle = '#0b130d'; ctx.lineWidth = 0.4 * u;
    ctx.beginPath(); ctx.ellipse(x, yy, hw, hh, 0, 0, TAU); ctx.fill(); ctx.stroke();
  };
  for (let r = 0; r < 3; r++) {
    const n = F.algWrap[r], col = amber ? ALG_AMBER : ALG_HUD_COL[r];
    for (let i = 0; i < n; i++) {
      if (r === 0) for (const p of feet) ring(p, (hip[0] - p[0]) * 0.1, -1.3 * u, i + 0.5, col);
      else if (r === 1) for (const p of hands) ring(p, (sh[0] - p[0]) * 0.12, -1.2 * u, i + 0.3, col);
      else ring(hip, 0, -1.3 * u, i, col);
    }
  }
}

Object.assign(CHAR_DEFS.alga.look, {
  attach: algAttach,
  hudLabel(M, F) {
    if (!F.algWrap) return null;
    if (F.algHarvT > 0) return { text: 'COLHEITA', color: '#f3d48a' };
    if (algIsTangled(F)) return { text: 'EMARANHADO', color: '#d9a441' };
    const n = algTotal(F);
    return { text: `ENROSCO ${n}`, color: n ? '#c9e08a' : 'rgba(232,242,216,0.7)' };
  },
  // o Enrosco no HUD, em duas peças. Na margem ao lado do medidor (de cima do rótulo ESPECIAL até perto da borda de baixo),
  // um selo alto com o boneco do rival e os anéis em cada parte presa. Abaixo do medidor, uma faixa de três grupos de três
  // gomos (pernas, braços, tronco: cada grupo com a cor da região, a mesma dos anéis), cada volta um gomo que esvazia com
  // a vida dela. Sem texto miúdo (em 720p não lê); a palavra fica no hudLabel (ENROSCO n / EMARANHADO / COLHEITA)
  hudDraw(ctx, M, F, B) {
    if (!F.algWrap) return;
    const K = B.K, left = B.side === 0, w = B.w, fr = M ? M.frame : 0;
    const tangled = algIsTangled(F), harv = F.algHarvT > 0, amber = tangled || harv;
    const pulse = `rgba(${ALG_AMBER_RGB},${0.65 + 0.35 * Math.sin(fr * 0.2)})`;
    ctx.save();
    // o selo do boneco
    const pw = 28 * K, px = left ? B.x - 5 * K - pw : B.x + B.w + 5 * K, top = B.y - 34 * K, bot = B.y + B.h + 21 * K;
    ctx.fillStyle = 'rgba(8,16,10,0.86)'; ctx.fillRect(px, top, pw, bot - top);
    ctx.strokeStyle = amber ? pulse : 'rgba(143,191,74,0.55)'; ctx.lineWidth = (amber ? 2 : 1.2) * K;
    ctx.strokeRect(px + 0.6 * K, top + 0.6 * K, pw - 1.2 * K, bot - top - 1.2 * K);
    algHudFigure(ctx, px + pw / 2, top + 4 * K, bot - 3 * K, K, F, amber);
    // a faixa dos gomos
    const h = 14 * K, x0 = B.x, y0 = B.y + B.h + 7 * K, cy = y0 + h / 2, bw = w / 3, gap = 3 * K, tab = 5 * K;
    const gw = (bw - tab - 6 * K - 3 * gap) / 3;
    ctx.fillStyle = 'rgba(8,16,10,0.86)'; ctx.fillRect(x0, y0, w, h);
    if (amber) { ctx.strokeStyle = pulse; ctx.lineWidth = 2 * K; ctx.strokeRect(x0 + K, y0 + K, w - 2 * K, h - 2 * K); }
    for (let r = 0; r < 3; r++) {
      const bx = x0 + r * bw + 3 * K, col = amber ? ALG_AMBER : ALG_HUD_COL[r];
      ctx.fillStyle = col; ctx.fillRect(bx, y0 + 3 * K, tab - 1.5 * K, h - 6 * K);
      for (let i = 0; i < ALG_MAX; i++) {
        const v = F.algT[r * ALG_MAX + i], gx = bx + tab + gap + i * (gw + gap), gy = cy - 4 * K;
        ctx.fillStyle = 'rgba(232,242,216,0.16)'; ctx.fillRect(gx, gy, gw, 8 * K);
        if (v > 0) { ctx.fillStyle = col; ctx.fillRect(gx, gy, gw * clamp(v / ALG_LIFE, 0.1, 1), 8 * K); }
      }
    }
    ctx.restore();
  },
  // atrás do corpo: a cabeleira de trás, as folhas do manto (o pano), as bolsas que passam atrás
  drawBack(ctx, S, view) {
    const vis = S.P[PX.vis], ex = view.extra, s = S.R.s;
    algBacklight(ctx, S, ex);
    algMantleDraw(ctx, view, 1, s, vis, false, true);
    algHairDraw(ctx, ex, s, false, vis);
    algMantleDraw(ctx, view, 0, s, vis, false);
    algBudsDraw(ctx, ex, S, false, vis);
  },
  // o corpo (já sobre o traço base): perna e braço de trás, as folhas do ombro de trás, o tronco trançado, a perna da
  // frente e a cabeça de nó
  drawBody(ctx, S, view) {
    const s = S.R.s, f = Math.sign(S.face) || 1, heat = clamp(S.P[PX.glow], 0, 1), vis = S.P[PX.vis], ex = view.extra;
    ctx.save(); ctx.globalAlpha = vis;
    algTwist(ctx, S.hip, S.kB, S.fB, s, 1.4, 1.1, true);
    algRootFoot(ctx, S.kB, S.fB, s, f, true);
    algTwist(ctx, S.sh, S.eB, S.hB, s * 0.9, 1.2, 2.3, true);
    algHand(ctx, S.eB, S.hB, s, true);
    algShoulders(ctx, S, ex, false);
    algFringe(ctx, S, ex, true);
    algTorso(ctx, S, ex, `rgba(${ALG_FOAM_RGB},0.4)`);
    algFringe(ctx, S, ex, false);
    algTwist(ctx, S.hip, S.kF, S.fF, s, 1.4, 0.2, false);
    algRootFoot(ctx, S.kF, S.fF, s, f, false);
    algHead(ctx, S, ex, heat);
    ctx.restore();
  },
  // na frente: o braço da frente, a folha do ombro, a fita, as fitas da frente, as bolsas da frente e as gotas
  drawFront(ctx, S, view) {
    const s = S.R.s, vis = S.P[PX.vis], ex = view.extra, heat = clamp(S.P[PX.glow], 0, 1);
    ctx.save(); ctx.globalAlpha = vis;
    algTwist(ctx, S.sh, S.eF, S.hF, s * 0.95, 1.2, 0.7, false);
    algShoulders(ctx, S, ex, true);
    algRibbonDraw(ctx, ex, s, heat, 1);
    if (ex) algRibbonClaw(ctx, ex, s);
    algHand(ctx, S.eF, S.hF, s, false);
    ctx.restore();
    algHairDraw(ctx, ex, s, true, vis);
    algBudsDraw(ctx, ex, S, true, vis);
    algDripsDraw(ctx, ex);
    algBubblesDraw(ctx, ex);
    if (heat > 0.3) algGlow(ctx, S.hF, 20 + heat * 12, heat * 0.6);
  },
});

// na seleção (o boneco sem estado de luta, sobre o cartão verde-limão): além do halo de espuma atrás, um contorno de tinta
// mais grosso (sombra curta em volta de cada peça), para a silhueta verde-garrafa recortar no cartão. Na luta nada muda
const algIsPuppet = view => !!(view && view.extra && view.extra.F && view.extra.F.hp === undefined);
for (const k of ['drawBack', 'drawBody', 'drawFront']) {
  const inner = CHAR_DEFS.alga.look[k];
  CHAR_DEFS.alga.look[k] = function (ctx, S, view) {
    if (!algIsPuppet(view)) return inner.call(this, ctx, S, view);
    ctx.save(); ctx.shadowColor = 'rgba(6,14,8,0.95)'; ctx.shadowBlur = 2.5;
    try { return inner.call(this, ctx, S, view); } finally { ctx.restore(); }
  };
}
