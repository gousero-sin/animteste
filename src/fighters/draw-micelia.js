// Micélia: desenho do corpo. Rainha de um corpo que vive debaixo da terra: pele de papel pardo claro, rosto comprido de
// pálpebras pesadas e íris de esporo luminoso, boca coral, cabelo vinho preso na nuca. Chapéu largo e inclinado, vinho com
// as manchas marfim de um Gray-Scott vivo, um lábio coral na borda e lamelas por baixo que abrem e fecham. Da aba até o
// quadril cai o véu de rede (o indúsio do véu-de-noiva), com furos de verdade. Vestido vinho de cintura fina; por um lado só,
// das canelas ao ombro, sobem em degraus as prateleiras de orelha-de-pau. Pés descalços com raízes finas. Contorno de
// tinta e um contorno de silhueta mais grosso atrás de tudo. Aparelho em draw-micelia-rig.js; HUD em draw-micelia-extra.js.
'use strict';

const MCL_C = MCL_DEF.look.mcl;

function mclFill(ctx, pts, fill, edge, w = 2) {
  poly(ctx, pts); ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = w; ctx.stroke(); }
}
function mclLine(ctx, pts, color, w) { ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; poly(ctx, pts); ctx.stroke(); }
function mclPerp(a, b, w) { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; return [-dy / L * w, dx / L * w]; }
// contorno de um membro: larguras por ponto (a musculatura vem das larguras do meio)
function mclLimb(pts, ws) {
  const n = pts.length, L = [], R = [];
  for (let i = 0; i < n; i++) {
    const nn = mclPerp(pts[Math.max(0, i - 1)], pts[Math.min(n - 1, i + 1)], ws[i] / 2);
    L.push([pts[i][0] + nn[0], pts[i][1] + nn[1]]); R.push([pts[i][0] - nn[0], pts[i][1] - nn[1]]);
  }
  return { L: catmullPts(L, 3), R: catmullPts(R, 3) };
}
const mclOutline = q => q.L.concat(q.R.slice().reverse());

// ---------- a textura viva dentro de um recorte ----------
function mclSpots(ctx, ex, o, ax, ay, size, alpha) {
  const cv = ex.tex && ex.tex.canvas();
  if (!cv) return;
  ctx.save(); ctx.globalAlpha *= alpha;
  ctx.transform(ax[0], ax[1], ay[0], ay[1], o[0], o[1]);
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(cv, -size, -size, size * 2, size * 2);
  ctx.restore();
}

// ---------- orelha-de-pau: uma prateleira ----------
// p: a raiz; dir: ângulo para fora; r: o raio. Bandas de crescimento de dentro (vinho) para a borda (marfim)
function mclBracket(ctx, p, dir, r, flip, back) {
  ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(dir); ctx.scale(1, flip);
  const edge = (k, yk) => [[-r * 0.24, -r * 0.1 * yk], [r * 0.12 * k, -r * 0.42 * k * yk], [r * 0.56 * k, -r * 0.47 * k * yk], [r * 0.9 * k, -r * 0.26 * k * yk], [r * k, r * 0.02], [r * 0.86 * k, r * 0.17 * k], [r * 0.4 * k, r * 0.2 * k], [-r * 0.2, r * 0.14]];
  // o lado de baixo, claro e poroso
  mclFill(ctx, catmullPts([[-r * 0.2, r * 0.02], [r * 0.4, r * 0.4], [r * 0.86, r * 0.24], [r, 0], [r * 0.4, 0]], 3), back ? MCL_C.ivoryShade : MCL_C.ivoryDeep, MCL_INK, 1.5);
  const top = catmullPts(edge(1, 1), 3);
  mclFill(ctx, top, back ? MCL_C.ivoryDeep : MCL_C.ivory, null);
  mclFill(ctx, catmullPts(edge(0.84, 1), 3), back ? MCL_C.coralDeep : MCL_C.coral, null);
  mclFill(ctx, catmullPts(edge(0.62, 1), 3), back ? MCL_C.wine : MCL_C.wineHi, null);
  mclFill(ctx, catmullPts(edge(0.4, 1), 3), back ? MCL_C.wineDeep : MCL_C.wine, null);
  mclLine(ctx, catmullPts(edge(0.73, 1).slice(1, 6), 3), 'rgba(255,228,206,0.45)', 0.9);
  mclLine(ctx, catmullPts(edge(0.51, 1).slice(1, 6), 3), 'rgba(255,200,176,0.35)', 0.9);
  ctx.lineJoin = 'round'; mclFill(ctx, top, null, MCL_INK, 1.8);
  mclLine(ctx, [[r * 0.2, -r * 0.4], [r * 0.56, -r * 0.42], [r * 0.82, -r * 0.27]], 'rgba(255,250,236,0.8)', 1.1);
  ctx.restore();
}

// ---------- pernas e pés descalços ----------
function mclLeg(ctx, S, knee, foot, back) {
  const s = S.R.s, hip = S.hip, f = Math.sign(S.face) || 1, ank = mclMix(knee, foot, 0.88);
  const base = back ? MCL_C.skinDeep : MCL_C.skin;
  const th = mclLimb([hip, mclMix(hip, knee, 0.45), knee], [21 * s, 18.5 * s, 12.5 * s]);
  const ca = mclLimb([knee, mclMix(knee, ank, 0.32), mclMix(knee, ank, 0.7), ank], [12.5 * s, 14 * s, 9.5 * s, 7 * s]);
  mclFill(ctx, mclOutline(th), base, MCL_INK, 2);
  mclFill(ctx, mclOutline(ca), base, MCL_INK, 2);
  ctx.fillStyle = base; circle(ctx, knee[0], knee[1], 5.6 * s); ctx.fill();
  // sombra da panturrilha, luz da canela, a dobra do joelho
  const lit = f > 0 ? ca.R : ca.L, shade = f > 0 ? ca.L : ca.R;
  mclLine(ctx, shade.slice(1, -1).map((p, i) => mclMix(p, lit[i + 1], 0.2)), back ? 'rgba(70,36,36,0.45)' : 'rgba(170,112,92,0.6)', 2.6 * s);
  if (!back) mclLine(ctx, lit.slice(1, -2).map((p, i) => mclMix(p, shade[i + 1], 0.16)), 'rgba(255,248,236,0.75)', 1.4);
  mclLine(ctx, [[knee[0] - f * 2 * s, knee[1] + 2 * s], [knee[0] + f * 3 * s, knee[1] + 3.4 * s]], 'rgba(90,36,48,0.55)', 1.2);
  // o micélio sob a pele: fios vinho que sobem do tornozelo
  const at = (u, k) => { const m = mclMix(ank, knee, u), n = mclPerp(ank, knee, k * s); return [m[0] + n[0], m[1] + n[1]]; };
  const vein = back ? 'rgba(74,28,40,0.7)' : 'rgba(110,44,58,0.75)';
  mclLine(ctx, catmullPts([at(-0.02, 1), at(0.2, -2), at(0.42, 1.4), at(0.66, -1)], 3), vein, 1.3);
  mclLine(ctx, [at(0.2, -2), at(0.34, -4)], vein, 1); mclLine(ctx, [at(0.42, 1.4), at(0.56, 3.6)], vein, 1);
  mclFoot(ctx, S, knee, foot, back, f, s, base);
}
function mclFoot(ctx, S, knee, foot, back, f, s, base) {
  const air = foot[1] < -4, up = air ? Math.atan2(foot[1] - knee[1], foot[0] - knee[0]) - f * Math.PI / 2 : 0;
  ctx.save(); ctx.translate(foot[0], Math.min(foot[1], -1)); ctx.rotate(clamp(up, -2, 2)); ctx.scale(f * s, s);
  // raízes finas: do calcanhar e dos dedos para a terra (no ar, pendem)
  ctx.lineCap = 'round';
  const roots = [[-7, -2, -15, 1, -21, air ? 7 : -0.5], [-6, -1, -11, 2, -14, air ? 10 : 0.6], [13, -1, 21, 0.5, 27, air ? 6 : -0.6], [9, 0, 16, 2, 20, air ? 9 : 0.8], [-8, -7, -13, -6, -16, air ? -1 : -2]];
  for (const pass of [0, 1]) for (const [x0, y0, x1, y1, x2, y2] of roots) {
    ctx.strokeStyle = pass ? (back ? MCL_C.rootDeep : MCL_C.root) : MCL_INK; ctx.lineWidth = pass ? 1.4 : 3;
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(x1, y1, x2, y2); ctx.stroke();
  }
  // o pé: calcanhar, arco e os dedos
  mclFill(ctx, catmullPts([[-4, -14], [-8, -6], [-8, -0.4], [-4, 2], [3, 1.8], [7, 0.4], [11, 1.4], [17, 0.6], [17, -3.6], [10, -6.4], [5, -10], [4, -15]], 3), base, MCL_INK, 1.8);
  mclFill(ctx, [[14, -4.6], [19, -4.4], [20.4, -1.6], [18.6, 0.6], [13.6, 0.6]], base, MCL_INK, 1.4);
  ctx.strokeStyle = 'rgba(90,36,48,0.6)'; ctx.lineWidth = 0.9;
  for (const x of [11.4, 13.6, 15.6]) { ctx.beginPath(); ctx.moveTo(x, -3.4); ctx.lineTo(x + 0.6, 0); ctx.stroke(); }
  if (!back) { ctx.strokeStyle = 'rgba(255,248,236,0.8)'; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.moveTo(5, -8.6); ctx.quadraticCurveTo(10, -5.4, 15, -3.6); ctx.stroke(); }
  // a tornozeleira de fios
  ctx.strokeStyle = MCL_INK; ctx.lineWidth = 3.6; ctx.beginPath(); ctx.moveTo(-5.4, -12.4); ctx.lineTo(4.8, -13); ctx.stroke();
  ctx.strokeStyle = back ? MCL_C.coralDeep : MCL_C.coral; ctx.lineWidth = 1.9; ctx.stroke();
  ctx.restore();
}

// ---------- o vestido ----------
function mclPanel(ctx, fold, S, fr, ex, back) {
  const s = S.R.s, nr = fold.nr, L = fold.col(0), R = fold.col(fold.nc - 1), hem = fold.row(nr);
  // a barra ondulada
  const wave = catmullPts(hem, 6).map((p, i) => [p[0], p[1] + Math.abs(Math.sin(i * Math.PI / 6)) * 3.4 * s]);
  const out = catmullPts(L, 3).concat(wave, catmullPts(R, 3).reverse());
  mclFill(ctx, out, back ? MCL_C.wine : '#6b2c39', MCL_INK, 2.2);
  ctx.save(); poly(ctx, out); ctx.closePath(); ctx.clip();
  // sombra do lado de dentro, luz do lado de fora
  const m = fold.col(1);
  mclFill(ctx, catmullPts(L, 3).concat(catmullPts(m, 3).reverse()), 'rgba(40,12,22,0.5)', null);
  const o = fold.at(1, 2), d = 1.02 * s;
  mclSpots(ctx, ex, o, [d, 0], [0, d], 34, back ? 0.62 : 0.78);
  // as dobras: uma por coluna, mais funda na barra
  for (let c = 1; c < fold.nc; c++) {
    const q = fold.col(c), p = fold.col(c - 1).map((a, r) => mclMix(a, q[r], 0.62));
    mclLine(ctx, catmullPts(p.slice(1), 3), 'rgba(27,15,20,0.5)', 1.7);
    mclLine(ctx, catmullPts(p.slice(1).map(a => [a[0] + fr.f * 1.8, a[1]]), 3), 'rgba(255,190,170,0.24)', 1.1);
  }
  // a barra coral com o fio marfim
  mclLine(ctx, wave.map(p => [p[0], p[1] - 1.8 * s]), MCL_C.coral, 3.8 * s);
  mclLine(ctx, wave.map(p => [p[0], p[1] - 5 * s]), 'rgba(241,228,203,0.8)', 1.1);
  ctx.restore();
  mclFill(ctx, out, null, MCL_INK, 2);
}
function mclBodicePts(S, fr) {
  const T = fr.T, tw = S.R.tw, s = S.R.s, at = (a, b) => mclAt(S, fr, a, b);
  return catmullPts([at(T * 1.0, -tw * 0.34), at(T * 0.9, -tw * 0.68), at(T * 0.66, -tw * 0.62), at(T * 0.3, -tw * 0.42), at(6 * s, -tw * 0.6), at(-6 * s, -tw * 0.74), at(-9 * s, 0),
    at(-6 * s, tw * 0.72), at(6 * s, tw * 0.56), at(T * 0.3, tw * 0.42), at(T * 0.56, tw * 0.66), at(T * 0.74, tw * 0.74), at(T * 0.9, tw * 0.44), at(T * 1.02, tw * 0.24)], 3);
}
function mclBodice(ctx, S, fr, ex) {
  const s = S.R.s, T = fr.T, tw = S.R.tw, at = (a, b) => mclAt(S, fr, a, b), body = mclBodicePts(S, fr);
  mclFill(ctx, body, MCL_C.wine, null);
  ctx.save(); poly(ctx, body); ctx.closePath(); ctx.clip();
  mclFill(ctx, [at(T * 1.1, -tw), at(T * 1.1, -tw * 0.2), at(T * 0.5, -tw * 0.08), at(-12 * s, -tw * 0.2), at(-12 * s, -tw * 1.1)], MCL_C.wineDeep, null);
  mclSpots(ctx, ex, at(T * 0.4, 0), [fr.nx * fr.fa * s, fr.ny * fr.fa * s], [-fr.ux * s, -fr.uy * s], 34, 0.5);
  // o painel do peito: lamelas verticais marfim e coral, como o avesso de um chapéu
  const pan = catmullPts([at(T * 0.94, tw * 0.02), at(T * 0.94, tw * 0.34), at(T * 0.7, tw * 0.6), at(T * 0.36, tw * 0.3), at(T * 0.18, tw * 0.22), at(T * 0.4, tw * 0.06)], 3);
  mclFill(ctx, pan, MCL_C.ivory, MCL_INK, 1.3);
  for (let i = 0; i < 5; i++) mclLine(ctx, [at(T * (0.9 - i * 0.02), tw * (0.06 + i * 0.075)), at(T * (0.4 - i * 0.03), tw * (0.1 + i * 0.045))], i % 2 ? 'rgba(125,62,60,0.55)' : 'rgba(229,138,116,0.8)', 1.2);
  mclLine(ctx, [at(T * 0.84, tw * 0.56), at(T * 0.7, tw * 0.66), at(T * 0.5, tw * 0.5)], 'rgba(255,170,150,0.6)', 1.6);
  ctx.restore();
  ctx.lineJoin = 'round'; mclFill(ctx, body, null, MCL_INK, 2.2);
  // a cintura: o anel da haste, em três voltas
  for (const [a, col, w] of [[5, MCL_INK, 8], [5, MCL_C.coralDeep, 5.6], [6, MCL_C.coral, 2.6]]) { ctx.lineCap = 'butt'; ctx.strokeStyle = col; ctx.lineWidth = w * s; poly(ctx, [at(a * s, -tw * 0.62), at((a - 2) * s, 0), at(a * s, tw * 0.58)]); ctx.stroke(); }
  // a volva no colo: a gola rasgada
  const g = catmullPts([at(T * 1.08, -tw * 0.42), at(T * 0.96, -tw * 0.72), at(T * 0.9, -tw * 0.3), at(T * 0.84, tw * 0.04), at(T * 0.88, tw * 0.36), at(T * 0.98, tw * 0.56), at(T * 1.1, tw * 0.3), at(T * 1.12, -tw * 0.06)], 3);
  mclFill(ctx, g, MCL_C.ivory, MCL_INK, 1.7);
  mclLine(ctx, [at(T * 0.96, -tw * 0.4), at(T * 0.92, 0), at(T * 0.97, tw * 0.36)], 'rgba(167,141,110,0.8)', 1.3);
}
// as prateleiras em degraus, só do lado das costas: da barra da aba de trás ao ombro
function mclTiers(S, fr, ex) {
  const s = S.R.s, T = fr.T, tw = S.R.tw, b = ex.back, c = b.nc - 1, out = [];
  const put = (p, d, r) => out.push({ p, dir: Math.atan2(d[1], d[0]), r: r * s });
  for (const [r, R] of [[5, 21], [3.4, 20], [1.8, 18]]) {
    const i = Math.min(b.nr - 1, Math.floor(r)), k = r - i, p = mclMix(b.at(c, i), b.at(c, i + 1), Math.min(1, k)), q = b.at(c - 1, Math.min(b.nr, i + 1));
    const dx = p[0] - q[0], dy = p[1] - q[1], L = Math.hypot(dx, dy) || 1;
    put(p, [dx / L * 0.4 - fr.f * 0.8, dy / L * 0.3 - 0.2], R);
  }
  const od = [-fr.nx - fr.ux * -0.25, -fr.ny + fr.uy * 0.25];
  put(mclAt(S, fr, 4 * s, -tw * 0.62), od, 16.5);
  put(mclAt(S, fr, T * 0.4, -tw * 0.44), od, 15);
  put(mclAt(S, fr, T * 0.72, -tw * 0.6), od, 13.5);
  return out;
}
function mclDrawTiers(ctx, S, fr, ex) {
  const flip = fr.f > 0 ? -1 : 1;
  for (const t of mclTiers(S, fr, ex)) mclBracket(ctx, t.p, t.dir, t.r, flip, false);
}

// ---------- braços e mãos ----------
function mclArm(ctx, S, e, h, back, ex) {
  const s = S.R.s, f = Math.sign(S.face) || 1, wrist = mclMix(e, h, 0.84);
  const fa = mclLimb([e, mclMix(e, wrist, 0.35), wrist], [10 * s, 10.4 * s, 6.6 * s]), skin = back ? MCL_C.skinDeep : MCL_C.skin;
  mclFill(ctx, mclOutline(fa), skin, MCL_INK, 1.9);
  if (!back) mclLine(ctx, (f > 0 ? fa.L : fa.R).slice(1, -1).map((p, i) => mclMix(p, (f > 0 ? fa.R : fa.L)[i + 1], 0.2)), 'rgba(255,248,236,0.7)', 1.2);
  const at = (u, k) => { const m = mclMix(e, wrist, u), n = mclPerp(e, wrist, k * s); return [m[0] + n[0], m[1] + n[1]]; };
  mclLine(ctx, catmullPts([at(1, 0.6), at(0.74, -1.6), at(0.48, 1.2)], 3), 'rgba(110,44,58,0.7)', 1.1);
  mclLine(ctx, [at(0.74, -1.6), at(0.6, -3.2)], 'rgba(110,44,58,0.6)', 0.9);
  // a manga vinho com o punho de lamelas abrindo em sino
  const st = mclMix(S.sh, e, -0.12), up = mclLimb([st, mclMix(S.sh, e, 0.12), mclMix(S.sh, e, 0.42), mclMix(S.sh, e, 0.72), e], [8 * s, 16 * s, 17.5 * s, 13.4 * s, 10.5 * s]);
  const c0 = mclMix(S.sh, e, 0.86), c1 = mclMix(e, h, 0.26), n = mclPerp(c0, c1, 1);
  const bell = [[c0[0] + n[0] * 6 * s, c0[1] + n[1] * 6 * s], [c1[0] + n[0] * 11 * s, c1[1] + n[1] * 11 * s], [c1[0] + n[0] * 4 * s + (c1[0] - c0[0]) * 0.16, c1[1] + n[1] * 4 * s + (c1[1] - c0[1]) * 0.16],
    [c1[0] - n[0] * 4 * s + (c1[0] - c0[0]) * 0.16, c1[1] - n[1] * 4 * s + (c1[1] - c0[1]) * 0.16], [c1[0] - n[0] * 11 * s, c1[1] - n[1] * 11 * s], [c0[0] - n[0] * 6 * s, c0[1] - n[1] * 6 * s]];
  mclFill(ctx, bell, back ? MCL_C.gillDeep : MCL_C.gill, MCL_INK, 1.7);
  for (const k of [-0.7, -0.35, 0, 0.35, 0.7]) mclLine(ctx, [[c0[0] + n[0] * 5 * k * s, c0[1] + n[1] * 5 * k * s], [c1[0] + n[0] * 10 * k * s, c1[1] + n[1] * 10 * k * s]], back ? 'rgba(27,15,20,0.5)' : 'rgba(125,62,60,0.75)', 1.1);
  const sl = mclOutline(up);
  mclFill(ctx, sl, back ? MCL_C.wineDeep : MCL_C.wine, null);
  ctx.save(); poly(ctx, sl); ctx.closePath(); ctx.clip();
  const lit = f > 0 ? up.L : up.R, dark = f > 0 ? up.R : up.L, mid = mclMix(S.sh, e, 0.45), dx = (e[0] - S.sh[0]) / 34, dy = (e[1] - S.sh[1]) / 34;
  mclFill(ctx, dark.concat(dark.map((p, i) => mclMix(p, lit[i], 0.36)).reverse()), 'rgba(40,12,22,0.55)', null);
  if (ex) mclSpots(ctx, ex, mid, [-dy * 0.8, dx * 0.8], [dx * 0.8, dy * 0.8], 34, back ? 0.35 : 0.8);
  // pregas que nascem do ombro e se fecham no punho
  for (const k of [0.34, 0.62]) mclLine(ctx, lit.slice(2, -1).map((p, i) => mclMix(p, dark[i + 2], k)), 'rgba(27,15,20,0.42)', 1.4);
  if (!back) mclLine(ctx, lit.slice(2, -2).map((p, i) => mclMix(p, dark[i + 2], 0.14)), 'rgba(255,186,166,0.7)', 1.8);
  ctx.restore();
  mclFill(ctx, sl, null, MCL_INK, 2);
  // o ombro: um chapeuzinho marfim assentado sobre a manga
  const oa = Math.atan2(S.sh[1] - S.neck[1] + (S.neck[1] - S.hip[1]) * 0.2, 1), cx = S.sh[0], cy = S.sh[1] - 3 * s;
  if (!back) {
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(clamp(oa, -0.4, 0.4) * 0.4 * f); ctx.scale(f * s, s);
    mclFill(ctx, catmullPts([[-11, 4], [-9, -4], [-2, -8.4], [6, -7], [11, 0], [11.4, 4], [5, 3], [0, 5], [-6, 3.2]], 3), MCL_C.ivory, MCL_INK, 1.8);
    mclLine(ctx, [[-10, 2.6], [-5, 1.6], [0, 3.2], [5, 1.4], [10, 2.4]], MCL_C.coral, 1.8);
    mclLine(ctx, [[-5, -4.6], [0, -6], [5, -4.8]], 'rgba(255,255,248,0.9)', 1.4);
    ctx.restore();
  }
  mclHand(ctx, S, e, wrist, h, s, f, back, ex);
}
// o quanto os dedos se alongam em fio (golpes de hifa) e a mão aberta ou em repouso
const MCL_LONG = { 'mv.LF': [8, 14], 'mv.LF2': [5, 11], 'mv.LCF': [6, 11], 'mv.SF': [12, 28], 'mv.HD': [11, 24] };
function mclFingers(ex, reach, back) {
  const F = ex && ex.F, a = F ? F.anim || '' : '', w = MCL_LONG[a], af = F ? F.af || 0 : 0;
  const long = w && af >= w[0] - 1 && af <= w[1] && (a !== 'mv.LF2' || back) && ((a !== 'mv.LF' && a !== 'mv.SF') || !back) ? 1 : a === 'mv.LCF' && af >= 30 && af < 38 ? 1 : 0;
  return { long, open: long ? 1 : clamp((reach - 0.62) * 3, 0.15, 1) };
}
function mclHand(ctx, S, e, wrist, h, s, f, back, ex) {
  const ang = Math.atan2(h[1] - wrist[1], h[0] - wrist[0]), reach = Math.hypot(h[0] - S.sh[0], h[1] - S.sh[1]) / (MCL_ARM_MAX * s), q = mclFingers(ex, reach, back);
  const skin = back ? MCL_C.skinDeep : MCL_C.skin;
  ctx.save(); ctx.translate(wrist[0], wrist[1]); ctx.rotate(ang); ctx.scale(s, s * (Math.cos(ang) >= 0 ? f : -f));
  // os dedos: três segmentos, curvos no repouso e estendidos no golpe; o polegar à parte
  const tips = [], fan = [-0.42, -0.14, 0.12, 0.38];
  for (const pass of [0, 1]) fan.forEach((a0, i) => {
    const a = a0 * (0.45 + 0.75 * q.open), curl = (1 - q.open) * 0.75, L = [5.4, 6, 5.6, 4.6][i];
    let x = 7.4, y = -3.4 + i * 2.3, t = a;
    ctx.strokeStyle = pass ? skin : MCL_INK; ctx.lineWidth = pass ? 2.7 : 4.9; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(x, y);
    for (let k = 0; k < 2; k++) { x += Math.cos(t) * L; y += Math.sin(t) * L; ctx.lineTo(x, y); t += curl; }
    ctx.stroke();
    if (pass) tips.push([x, y, t]);
  });
  mclFill(ctx, catmullPts([[-2, -3.6], [4, -5.4], [8.6, -4.6], [9, 1], [8, 4.8], [2, 5], [-2, 3.4]], 2), skin, MCL_INK, 1.6);
  ctx.strokeStyle = skin; ctx.lineWidth = 2.5;
  fan.forEach((a0, i) => { ctx.beginPath(); ctx.moveTo(6, -3 + i * 2.1); ctx.lineTo(9.4, -3.4 + i * 2.3); ctx.stroke(); });
  const th = q.open > 0.6 ? [[2, -4], [6, -9], [9.4, -11]] : [[2, -4], [6.4, -7.4], [10, -6.6]];
  mclLine(ctx, th, MCL_INK, 4.8); mclLine(ctx, th, back ? MCL_C.skinDeep : MCL_C.skinHi, 2.6);
  // unhas de tinta coral e os fios que continuam os dedos
  ctx.fillStyle = back ? MCL_C.coralDeep : MCL_C.coral;
  for (const [x, y] of tips) { circle(ctx, x, y, 1.25); ctx.fill(); }
  if (q.long) for (const [x, y, t] of tips) {
    const pts = catmullPts([[x, y], [x + 16, y + Math.sin(t) * 14 + 2], [x + 34, y + Math.sin(t) * 22 - 2], [x + 50, y + Math.sin(t) * 34]], 3);
    ctx.fillStyle = MCL_INK; taper(ctx, pts, 4.4, 1.6); ctx.fill(); ctx.fillStyle = MCL_C.ivory; taper(ctx, pts, 2.4, 0.6); ctx.fill();
  }
  ctx.restore();
}
// Orelha-de-Pau: três prateleiras brotam do antebraço
function mclArmShelf(ctx, S, ex) {
  const k = ex.shelf;
  if (k < 0.05) return;
  const s = S.R.s, f = Math.sign(S.face) || 1, ang = Math.atan2(S.hF[1] - S.eF[1], S.hF[0] - S.eF[0]), side = Math.cos(ang) >= 0 ? 1 : -1;
  for (const [u, r, o] of [[-0.1, 24, 0.95], [0.4, 33, 0.62], [0.95, 42, 0.24]]) mclBracket(ctx, mclMix(S.eF, S.hF, u), ang + o * side * f * (f > 0 ? 1 : 1), r * k * s, side, false);
}

// ---------- cabeça ----------
const MCL_HURT_RE = /^hit|airHit|launch|cineHit|wallSplat|knock|stagger|crumple/;
function mclHead(ctx, S, view, env) {
  const hr = S.R.hr, H = mclHeadFrame(S), ex = view.extra, F = ex && ex.F, an = F ? F.anim || '' : '', back = mclTurned(S);
  const hit = view.flash > 0.2 || MCL_HURT_RE.test(an), fierce = F && F.st === 'attack', calm = an === 'victory' || an === 'intro' || /^fid/.test(an);
  const P = (x, y) => [x * hr, y * hr];
  ctx.save();
  ctx.transform(H.nx * H.fa, H.ny * H.fa, -H.ux, -H.uy, S.head[0], S.head[1]);
  // o cabelo de trás: um coque baixo atravessado por uma raiz
  const bun = catmullPts([P(-0.6, 0.0), P(-1.12, -0.06), P(-1.42, 0.3), P(-1.3, 0.72), P(-0.86, 0.84), P(-0.5, 0.56)], 3);
  mclFill(ctx, bun, MCL_C.hair, MCL_INK, 2);
  mclLine(ctx, catmullPts([P(-0.74, 0.12), P(-1.12, 0.2), P(-1.16, 0.56), P(-0.84, 0.62)], 3), MCL_C.hairHi, 1.3);
  mclLine(ctx, [P(-1.5, 0.02), P(-0.7, 0.66)], MCL_INK, 3.6); mclLine(ctx, [P(-1.5, 0.02), P(-0.7, 0.66)], MCL_C.root, 1.9);
  if (back) {
    mclFill(ctx, catmullPts([P(0.8, -0.6), P(0, -1), P(-0.84, -0.7), P(-0.9, 0.2), P(-0.4, 0.78), P(0.4, 0.78), P(0.84, 0.2)], 3), MCL_C.hair, MCL_INK, 2);
    for (const k of [-0.4, 0, 0.4]) mclLine(ctx, catmullPts([P(k * 1.3, -0.8), P(k, 0), P(k * 0.5, 0.6)], 3), MCL_C.hairHi, 1.2);
    ctx.restore();
    return;
  }
  // o rosto: testa sob a aba, nariz reto e fino, lábios cheios, queixo pequeno, pescoço longo
  const face = catmullPts([P(-0.6, -0.8), P(0.1, -0.98), P(0.66, -0.8), P(0.86, -0.42), P(0.86, -0.14), P(1.1, 0.2), P(1.0, 0.3), P(0.9, 0.34), P(1.02, 0.48), P(0.95, 0.58), P(1.0, 0.68), P(0.86, 0.8), P(0.82, 0.98), P(0.5, 1.1), P(0.1, 0.94), P(-0.32, 0.56), P(-0.66, 0.2)], 2);
  mclFill(ctx, face, MCL_C.skin, MCL_INK, 1.9);
  ctx.save(); poly(ctx, face); ctx.closePath(); ctx.clip();
  // sombra da aba na testa e a do maxilar
  ctx.fillStyle = 'rgba(120,62,58,0.42)'; ctx.fillRect(-1.2 * hr, -1.1 * hr, 2.6 * hr, 0.62 * hr);
  mclFill(ctx, catmullPts([P(-0.7, 0.1), P(-0.1, 0.42), P(0.3, 0.8), P(0.8, 0.94), P(0.5, 1.2), P(-0.4, 0.9)], 3), 'rgba(184,147,127,0.8)', null);
  ctx.fillStyle = 'rgba(229,138,116,0.4)'; ctx.beginPath(); ctx.ellipse(0.52 * hr, 0.3 * hr, 0.24 * hr, 0.13 * hr, -0.25, 0, TAU); ctx.fill();
  // três manchas claras na maçã do rosto, como as do chapéu
  ctx.fillStyle = 'rgba(255,250,238,0.95)';
  for (const [x, y, r] of [[0.3, 0.22, 1.5], [0.18, 0.36, 1.1], [0.42, 0.42, 0.9]]) { circle(ctx, x * hr, y * hr, r); ctx.fill(); }
  mclLine(ctx, [P(0.84, -0.3), P(0.88, -0.1), P(1.06, 0.18)], 'rgba(255,250,240,0.85)', 1.3);
  ctx.restore();
  mclEye(ctx, P, hr, hit, fierce, calm, env.time || 0, ex ? ex.glow : 0);
  // o nariz e a boca
  mclLine(ctx, [P(0.98, 0.27), P(0.88, 0.24)], 'rgba(120,62,58,0.8)', 1.2);
  if (hit) { ctx.fillStyle = '#4a141c'; ctx.beginPath(); ctx.ellipse(0.84 * hr, 0.62 * hr, 3.2, 3, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = MCL_C.coralDeep; ctx.lineWidth = 1.3; ctx.stroke(); } else {
    mclFill(ctx, catmullPts([P(0.66, 0.6), P(0.86, 0.5), P(1.0, 0.52), P(0.94, 0.6), P(0.98, 0.7), P(0.84, 0.75)], 2), '#c9604f', null);
    mclLine(ctx, calm ? [P(0.6, 0.55), P(0.78, 0.63), P(0.95, 0.6)] : [P(0.64, 0.61), P(0.95, 0.6)], MCL_INK, 1.2);
    mclLine(ctx, [P(0.86, 0.69), P(0.93, 0.68)], 'rgba(255,215,200,0.8)', 1);
  }
  // o cabelo da frente: a risca sob a aba e duas mechas que descem pela têmpora
  const cap = catmullPts([P(0.7, -0.74), P(0.3, -1), P(-0.5, -0.98), P(-0.9, -0.5), P(-0.92, 0.1), P(-0.62, 0.5), P(-0.36, 0.42), P(-0.24, 0.0), P(-0.04, -0.36), P(0.34, -0.6)], 3);
  mclFill(ctx, cap, MCL_C.hair, MCL_INK, 1.9);
  mclLine(ctx, catmullPts([P(-0.1, -0.56), P(-0.42, -0.2), P(-0.52, 0.26)], 3), MCL_C.hairHi, 1.3);
  mclLine(ctx, catmullPts([P(-0.36, -0.66), P(-0.7, -0.24), P(-0.74, 0.16)], 3), MCL_C.hairHi, 1.1);
  const sway = Math.sin((env.time || 0) * 1.6) * 0.04, lock = catmullPts([P(-0.02, -0.5), P(-0.02, 0.0), P(-0.14 + sway, 0.5), P(0.0 + sway * 2, 0.98)], 3);
  ctx.fillStyle = MCL_INK; taper(ctx, lock, 6.6, 2.2); ctx.fill(); ctx.fillStyle = MCL_C.hair; taper(ctx, lock, 4.2, 0.9); ctx.fill();
  ctx.restore();
}
function mclEye(ctx, P, hr, hit, fierce, calm, t, glow) {
  if (hit) {
    mclLine(ctx, [P(0.4, -0.12), P(0.6, 0), P(0.8, -0.1)], MCL_INK, 2.2);
    mclLine(ctx, [P(0.34, -0.36), P(0.6, -0.34), P(0.82, -0.46)], MCL_C.hair, 2.4);
    return;
  }
  const lid = Math.sin(t * 0.8 + 1.1) > 0.985 ? 0.1 : fierce ? 1 : calm ? 0.42 : 0.66;
  const x = 0.6 * hr, y = -0.06 * hr;
  ctx.save();
  ctx.beginPath(); ctx.ellipse(x, y, 5.6, 4.1, 0.05, 0, TAU); ctx.clip();
  ctx.fillStyle = '#fffaf0'; ctx.fillRect(x - 7, y - 6, 14, 12);
  ctx.fillStyle = '#3f7a5c'; circle(ctx, x + 1.5, y + 0.2, 3.2); ctx.fill();
  ctx.fillStyle = MCL_C.spore; circle(ctx, x + 1.7, y + 0.6, 2.2); ctx.fill();
  ctx.fillStyle = MCL_INK; circle(ctx, x + 1.9, y + 0.2, 1.3); ctx.fill();
  ctx.fillStyle = '#ffffff'; circle(ctx, x + 0.8, y - 1, 0.9); ctx.fill();
  // a pálpebra pesada, sombreada de vinho
  ctx.fillStyle = '#c08a7e'; ctx.fillRect(x - 7, y - 6, 14, 6 - 4.1 * (lid * 2 - 1));
  ctx.restore();
  const ly = y - 4.1 * (lid * 2 - 1);
  mclLine(ctx, [[x - 5.8, y + 0.8], [x - 3, ly - 0.2], [x + 2, ly - 0.4], [x + 5.8, ly + 1.2], [x + 7.4, ly - 0.4]], MCL_INK, 1.9);
  mclLine(ctx, [[x - 4, y + 3.4], [x + 1, y + 4.3], [x + 4.6, y + 2.8]], 'rgba(90,36,48,0.8)', 1);
  mclLine(ctx, fierce ? [P(0.32, -0.4), P(0.6, -0.42), P(0.88, -0.28)] : [P(0.3, -0.36), P(0.56, -0.5), P(0.86, -0.42)], MCL_C.hair, 2.1);
  if (glow > 0.05) { ctx.fillStyle = `rgba(191,232,197,${0.4 * glow})`; circle(ctx, x + 1, y, 8); ctx.fill(); }
}

// ---------- o chapéu ----------
function mclDomePts(K, ex) {
  const d = ex.rim, p = (x, y) => mclHatPt(K, x, y);
  return catmullPts([p(-1.02, -0.12 + d), p(-0.98, 0.14 + d * 0.7), p(-0.78, 0.52), p(-0.42, 0.93), p(-0.06, 1.1), p(0.28, 0.98), p(0.66, 0.62), p(0.93, 0.18 + d * 0.7), p(1.03, -0.14 + d), p(0.86, -0.08 + d * 0.6),
    p(0.62, 0.06), p(0.3, 0.03), p(0, 0.12), p(-0.3, 0.04), p(-0.62, 0.08), p(-0.86, -0.06 + d * 0.6)], 3);
}
// o avesso: as lamelas em leque, da haste à borda
function mclGills(ctx, K, ex) {
  const g = clamp(ex.gill, 0, 1.1), d = ex.rim, dep = 0.14 + 0.44 * g, rim = [], N = 26;
  for (let i = 0; i <= N; i++) { const a = Math.PI * i / N, x = -Math.cos(a); rim.push(mclHatPt(K, x, -0.1 + d * Math.abs(x) - Math.sin(a) * dep)); }
  const up = [0.7, 0.35, 0, -0.35, -0.7].map(x => mclHatPt(K, x, 0.1));
  mclFill(ctx, rim.concat(up), MCL_C.gill, MCL_INK, 2);
  ctx.save(); poly(ctx, rim.concat(up)); ctx.closePath(); ctx.clip();
  const c = mclHatPt(K, -0.06, 0.1);
  for (let i = 1; i < N; i++) mclLine(ctx, [mclMix(c, rim[i], 0.24), rim[i]], i % 2 ? MCL_C.gillDeep : 'rgba(255,224,204,0.75)', i % 2 ? 1.7 : 1);
  if (ex.glow > 0.03 || g > 0.7) { const a = Math.max(ex.glow * 0.7, (g - 0.7) * 0.9), q = ctx.createRadialGradient(c[0], c[1], 2, c[0], c[1], K.w); q.addColorStop(0, `rgba(191,232,197,${a})`); q.addColorStop(1, 'rgba(191,232,197,0)'); ctx.fillStyle = q; ctx.fill(); }
  ctx.restore();
  mclFill(ctx, rim.concat(up), null, MCL_INK, 1.8);
}
function mclDome(ctx, K, ex) {
  const out = mclDomePts(K, ex), p = (x, y) => mclHatPt(K, x, y);
  const t = p(0.3, 1.1), b = p(-0.3, -0.2), g = ctx.createLinearGradient(t[0], t[1], b[0], b[1]);
  g.addColorStop(0, '#9c4450'); g.addColorStop(0.45, '#74303d'); g.addColorStop(1, '#431724');
  mclFill(ctx, out, g, null);
  ctx.save(); poly(ctx, out); ctx.closePath(); ctx.clip();
  mclSpots(ctx, ex, p(0, 0.4), [K.a[0] * K.w / 34, K.a[1] * K.w / 34], [-K.b[0] * K.h / 21, -K.b[1] * K.h / 21], 36, 0.96);
  // o volume: a sombra de trás e o brilho úmido da frente
  mclFill(ctx, catmullPts([p(-1.1, -0.2), p(-0.9, 0.6), p(-0.4, 1.12), p(-0.62, 0.6), p(-0.56, 0.16), p(-0.7, -0.1)], 3), 'rgba(40,10,20,0.42)', null);
  mclLine(ctx, catmullPts([p(0.12, 0.92), p(0.46, 0.72), p(0.7, 0.42)], 3), 'rgba(255,240,226,0.7)', 3.2);
  mclLine(ctx, catmullPts([p(0.76, 0.3), p(0.83, 0.18)], 3), 'rgba(255,240,226,0.6)', 2.4);
  // o lábio coral da borda
  mclLine(ctx, out.slice(-22).concat([out[0]]), MCL_C.coral, 5);
  mclLine(ctx, out.slice(-22), MCL_C.coralHi, 1.4);
  ctx.restore();
  ctx.lineJoin = 'round'; mclFill(ctx, out, null, MCL_INK, 2.4);
}

// ---------- o véu de rede ----------
// O indúsio do véu-de-noiva: uma renda mole de furos ovais desencontrados, miúdos perto da aba e largos na barra.
function mclVeilDraw(ctx, ex, s, c0, c1, front) {
  const V = ex.veil;
  if (!V.ready) return;
  const at = (c, r) => { const ci = Math.min(V.nc - 2, Math.floor(c)), ri = Math.min(V.nr - 1, Math.floor(r)), u = c - ci, v = r - ri; return mclMix(mclMix(V.at(ci, ri), V.at(ci + 1, ri), u), mclMix(V.at(ci, ri + 1), V.at(ci + 1, ri + 1), u), v); };
  const side = c => { const q = []; for (let r = 0; r <= V.nr * 2; r++) q.push(at(c, r / 2)); return q; };
  const hem = []; for (let i = 0; i <= (c1 - c0) * 6; i++) { const p = at(c0 + i / 6, V.nr); hem.push([p[0], p[1] + Math.abs(Math.sin(i * Math.PI / 6)) * 4 * s]); }
  const out = side(c0).concat(hem, side(c1).reverse()), rows = 11;
  ctx.save();
  // o pano com os furos recortados (regra par-ímpar); na frente do corpo a renda se desfaz para dentro
  const cloth = grow => {
    poly(ctx, out); ctx.closePath();
    for (let j = 0; j < rows; j++) {
      const r = (j + 0.55) * V.nr / rows, hr = (0.3 + 0.1 * j / rows) * V.nr / rows - grow * 0.03;
      for (let c = c0 + (j % 2 ? 0.25 : 0.5); c < c1 - 0.1; c += 0.5) {
        const hc = Math.max(0.05, 0.185 - grow * 0.03);
        const a = at(clamp(c - hc, c0, c1), r), b = at(clamp(c + hc, c0, c1), r), t = at(c, Math.max(0, r - hr)), d = at(c, Math.min(V.nr, r + hr));
        ctx.moveTo(a[0], a[1]);
        ctx.quadraticCurveTo(a[0] + t[0] - (a[0] + b[0]) / 2, a[1] + t[1] - (a[1] + b[1]) / 2, t[0], t[1]);
        ctx.quadraticCurveTo(b[0] + t[0] - (a[0] + b[0]) / 2, b[1] + t[1] - (a[1] + b[1]) / 2, b[0], b[1]);
        ctx.quadraticCurveTo(b[0] + d[0] - (a[0] + b[0]) / 2, b[1] + d[1] - (a[1] + b[1]) / 2, d[0], d[1]);
        ctx.quadraticCurveTo(a[0] + d[0] - (a[0] + b[0]) / 2, a[1] + d[1] - (a[1] + b[1]) / 2, a[0], a[1]);
      }
    }
  };
  let fill = MCL_C.net;
  if (front) { const a = at(c0, 3), b = at(c1, 3), g = ctx.createLinearGradient(a[0], a[1], b[0], b[1]); g.addColorStop(0, 'rgba(250,238,216,0.95)'); g.addColorStop(0.55, 'rgba(250,238,216,0.8)'); g.addColorStop(1, 'rgba(250,238,216,0)'); fill = g; }
  cloth(0);
  if (!front) { ctx.strokeStyle = 'rgba(58,24,34,0.85)'; ctx.lineWidth = 1.5; ctx.stroke(); }
  ctx.fillStyle = fill; ctx.fill('evenodd');
  // as dobras: sombra e luz ao longo das colunas
  for (let c = Math.ceil(c0); c <= c1 - (front ? 1 : 0); c++) { mclLine(ctx, side(c), 'rgba(150,112,96,0.32)', 3 * s); mclLine(ctx, side(c).map(p => [p[0] + 1.8, p[1]]), 'rgba(255,252,242,0.5)', 1.2); }
  mclLine(ctx, side(c0), MCL_INK, 1.5);
  if (!front) {
    mclLine(ctx, hem, MCL_INK, 5 * s); mclLine(ctx, hem, MCL_C.net, 3 * s);
    ctx.fillStyle = ex.glow > 0.1 ? MCL_C.sporeHi : MCL_C.ivoryHi;
    for (let i = 3; i < hem.length; i += 6) { circle(ctx, hem[i][0], hem[i][1] + 1.6 * s, 1.9 * s); ctx.fill(); }
  }
  ctx.restore();
}

// ---------- contorno de silhueta (atrás de tudo) ----------
function mclHaloPass(ctx, S, view, w, style) {
  const s = S.R.s, fr = mclFrame(S), ex = view.extra;
  ctx.strokeStyle = style; ctx.fillStyle = style; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const bone = (pts, width) => { ctx.lineWidth = width + w; poly(ctx, pts); ctx.stroke(); };
  const solid = pts => { ctx.lineWidth = w; poly(ctx, pts); ctx.closePath(); ctx.fill(); ctx.stroke(); };
  for (const [k, f] of [[S.kB, S.fB], [S.kF, S.fF]]) { bone([S.hip, k], 18 * s); bone([k, mclMix(k, f, 0.8)], 9 * s); }
  solid(mclBodicePts(S, fr));
  for (const c of [ex.back, ex.front]) if (c.ready) solid(c.col(0).concat(c.row(c.nr), c.col(c.nc - 1).reverse()));
  for (const t of mclTiers(S, fr, ex)) { const c = [t.p[0] + Math.cos(t.dir) * t.r * 0.5, t.p[1] + Math.sin(t.dir) * t.r * 0.5]; ctx.lineWidth = w; ctx.beginPath(); ctx.ellipse(c[0], c[1], t.r * 0.52, t.r * 0.34, t.dir, 0, TAU); ctx.fill(); ctx.stroke(); }
  for (const [e, h] of [[S.eB, S.hB], [S.eF, S.hF]]) { bone([S.sh, e], 13 * s); bone([e, h], 9 * s); }
  ctx.lineWidth = w; ctx.beginPath(); ctx.arc(S.head[0], S.head[1], S.R.hr * 0.98, 0, TAU); ctx.fill(); ctx.stroke();
  if (ex.hat) solid(mclDomePts(ex.hat, ex));
}
function mclHalo(ctx, S, view, vis) {
  if (!view.extra || !view.extra.hat || vis < 0.05) return;
  ctx.save(); ctx.globalAlpha *= vis;
  mclHaloPass(ctx, S, view, 11, 'rgba(255,240,220,0.38)');
  mclHaloPass(ctx, S, view, 6, MCL_INK);
  ctx.restore();
}

function mclNeck(ctx, S) {
  const s = S.R.s, nb = mclMix(S.neck, S.hip, 0.08), nt = mclMix(S.neck, S.head, 0.55);
  ctx.lineCap = 'round'; ctx.strokeStyle = MCL_INK; ctx.lineWidth = 11 * s; poly(ctx, [nb, nt]); ctx.stroke();
  ctx.strokeStyle = MCL_C.skinDeep; ctx.lineWidth = 7.8 * s; ctx.stroke();
}

// o assento da vitória: um cogumelo cresce debaixo dela e a ergue do agachamento
function mclSeat(ctx, S, ex) {
  const F = ex.F, af = F && F.anim === 'victory' ? F.af || 0 : 0;
  if (af < 14 || typeof mclShroom !== 'function') return;
  const s = S.R.s, k = Ease.back(clamp((af - 14) / 22, 0, 1)), f = Math.sign(S.face) || 1, x = S.hip[0] - f * 2 * s;
  mclShroom(ctx, x - f * 46 * s, 1, 34 * s * k, { tone: 1, lean: -f * 0.2 }); mclShroom(ctx, x + f * 62 * s, 1, 24 * s * k, { tone: 2, lean: f * 0.24 });
  mclShroom(ctx, x - f * 6 * s, 1, 60 * s * k, { w: 62 * s, ch: 30 * s, sw: 15 * s, ink: 2.4, tone: 2 });
}

Object.assign(MCL_DEF.look, {
  attach: mclLookAttach,
  // atrás do corpo: o contorno de silhueta e o véu inteiro
  drawBack(ctx, S, view) {
    const vis = S.P[PX.vis], ex = view.extra;
    if (!ex || !ex.hat) return;
    mclHalo(ctx, S, view, vis);
    ctx.save(); ctx.globalAlpha = vis;
    mclSeat(ctx, S, ex);
    mclVeilDraw(ctx, ex, S.R.s, 0, 6, false);
    ctx.restore();
  },
  drawBody(ctx, S, view, env) {
    const vis = S.P[PX.vis], ex = view.extra;
    if (!ex || !ex.hat) return;
    const fr = mclFrame(S), turned = mclTurned(S);
    ctx.save(); ctx.globalAlpha = vis;
    mclArm(ctx, S, S.eB, S.hB, true, ex);
    mclLeg(ctx, S, S.kB, S.fB, true);
    if (!ex.slitF) mclLeg(ctx, S, S.kF, S.fF, false);
    mclPanel(ctx, ex.back, S, fr, ex, true);
    mclPanel(ctx, ex.front, S, fr, ex, false);
    if (ex.slitF) mclLeg(ctx, S, S.kF, S.fF, false);
    mclDrawTiers(ctx, S, fr, ex);
    mclBodice(ctx, S, fr, ex);
    if (ex.hatOff < 0.5) mclGills(ctx, ex.hat, ex);
    mclNeck(ctx, S);
    mclHead(ctx, S, view, env || {});
    if (ex.hatOff < 0.5) mclDome(ctx, ex.hat, ex);
    // o lado de cá do véu passa por cima das costas
    if (!turned) mclVeilDraw(ctx, ex, S.R.s, 0, 2.2, true);
    ctx.restore();
  },
  // na frente: o braço da frente, as prateleiras do antebraço e o chapéu girando na mão
  drawFront(ctx, S, view) {
    const vis = S.P[PX.vis], ex = view.extra;
    if (!ex || !ex.hat) return;
    ctx.save(); ctx.globalAlpha = vis;
    mclArmShelf(ctx, S, ex);
    mclArm(ctx, S, S.eF, S.hF, false, ex);
    if (ex.hatOff >= 0.5) { mclGills(ctx, ex.hat, ex); mclDome(ctx, ex.hat, ex); }
    ctx.restore();
  },
});
