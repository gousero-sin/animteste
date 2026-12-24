// Tiamara: desenho do corpo. Mulher larga e imponente, pele verde-água de quem mora no fundo: rosto maduro, bonito e severo,
// olho dourado de pupila em fenda, delineado longo, boca cheia cor de vinho, guelras no pescoço e a tatuagem de maré que
// desce do olho e volta nas coxas e nos braços. Coroa de cracas, cabelo de algas pesado e molhado, vestido de escamas aberto
// dos lados com cauda de barbatana (panos de draw-levi-rig.js), ombreira de concha, mãos nuas com garras de coral.
// Ordem: cauda e cabelo de trás (drawBack) → braço de trás, pernas, pano, corpete, cabeça (drawBody) → braço da frente e a
// mecha do ombro (drawFront). A hidra 3D é outra camada (src/fx/levi-extra.js); sem WebGL ela sai em traço daqui.
'use strict';

const LVT_C = LVT_DEF.look.lvt;

function lvtShape(ctx, pts, fill, edge, w = 2) {
  poly(ctx, pts); ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = w; ctx.lineJoin = 'round'; ctx.stroke(); }
}
function lvtSoftPath(ctx, pts) {
  const n = pts.length, m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], s = m(pts[n - 1], pts[0]);
  ctx.beginPath(); ctx.moveTo(s[0], s[1]);
  for (let i = 0; i < n; i++) { const q = m(pts[i], pts[(i + 1) % n]); ctx.quadraticCurveTo(pts[i][0], pts[i][1], q[0], q[1]); }
  ctx.closePath();
}
function lvtSoft(ctx, pts, fill, edge, w = 2) {
  lvtSoftPath(ctx, pts);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = w; ctx.lineJoin = 'round'; ctx.stroke(); }
}
function lvtLine(ctx, pts, color, w) { ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; poly(ctx, pts); ctx.stroke(); }
const lvtMix = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
function lvtBand(pts, ws) {
  const n = pts.length, L = [], R = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, w = ws[i] / 2;
    L.push([pts[i][0] - dy / d * w, pts[i][1] + dx / d * w]); R.push([pts[i][0] + dy / d * w, pts[i][1] - dx / d * w]);
  }
  return { L, R, out: L.concat(R.slice().reverse()) };
}
// curva por pontos, com larguras interpoladas: membro com carne
function lvtLimb(pts, ws, k = 5) {
  const P = [], W = [], n = pts.length;
  for (let i = 0; i + 1 < n; i++) for (let j = 0; j < k; j++) {
    const u = j / k, a = pts[Math.max(0, i - 1)], b = pts[i], c = pts[i + 1], d = pts[Math.min(n - 1, i + 2)], q = v => 0.5 * (2 * b[v] + (c[v] - a[v]) * u + (2 * a[v] - 5 * b[v] + 4 * c[v] - d[v]) * u * u + (3 * b[v] - a[v] - 3 * c[v] + d[v]) * u * u * u);
    P.push([q(0), q(1)]); W.push(ws[i] + (ws[i + 1] - ws[i]) * (u * u * (3 - 2 * u)));
  }
  P.push(pts[n - 1]); W.push(ws[n - 1]);
  return Object.assign(lvtBand(P, W), { P, W });
}
// escamas dentro de um recorte: fileiras de meias-luas ao longo de dois lados (at(u, v))
function lvtScales(ctx, at, nu, nv, size, back) {
  for (let i = nu - 1; i >= 0; i--) for (let j = 0; j <= nv; j++) {
    const p = at((i + 0.5) / nu, (j + (i % 2 ? 0.5 : 0)) / nv), q = at((i + 1.4) / nu, (j + (i % 2 ? 0.5 : 0)) / nv), a = Math.atan2(q[1] - p[1], q[0] - p[0]);
    ctx.beginPath(); ctx.arc(p[0], p[1], size, a - 1.5, a + 1.5);
    ctx.fillStyle = back ? LVT_C.scaleDeep : (i * 3 + j * 5) % 7 === 0 ? LVT_C.scaleHi : (i + j) % 3 ? LVT_C.scale : '#19707A'; ctx.fill();
    ctx.strokeStyle = back ? '#05161c' : LVT_C.scaleDeep; ctx.lineWidth = 1.5; ctx.stroke();
  }
}

// ---------- cabelo ----------
function lvtDrawLock(ctx, P, w, tone) {
  if (!P) return;
  const pts = P.map(p => [p[0], p[1]]), ws = pts.map((_, i) => { const u = i / (pts.length - 1); return w * (0.72 + 0.5 * Math.sin(Math.min(1, u * 1.5) * Math.PI * 0.72)) * (1 - 0.86 * u * u * u) * (1 + 0.1 * Math.sin(u * 9)); });
  const b = lvtLimb(pts, ws, 4);
  lvtShape(ctx, b.out, [LVT_C.hairDeep, LVT_C.hair, '#1F4D42'][tone], LVT_C.ink, 2.6);
  // brilho de alga molhada, comprido, e um veio escuro
  const n = b.P.length, side = (k, a, c) => { const o = []; for (let i = a; i < c; i++) o.push(lvtMix(b.L[i], b.R[i], k)); return o; };
  lvtLine(ctx, side(0.72, 2, Math.floor(n * 0.86)), LVT_C.hairDeep, w * 0.16);
  if (tone) lvtLine(ctx, side(0.26, 3, Math.floor(n * 0.6)), LVT_C.hairHi, w * 0.17);
}

// ---------- vestido ----------
function lvtDrawTail(ctx, ex) {
  const T = ex.tail, R = T.R - 1, C = T.C - 1, hem = catmullPts(T.row(R), 4), out = catmullPts(T.col(0), 3).reverse().concat(T.row(0).slice(1, -1), catmullPts(T.col(C), 3), hem.slice().reverse().slice(1, -1));
  // a barbatana: raios que passam da barra, com membrana entre eles
  const tip = [];
  for (let i = 0; i <= 8; i++) {
    const u = i / 8, a = lvtMix(T.at(R, Math.floor(u * C * 0.999)), T.at(R, Math.min(C, Math.floor(u * C * 0.999) + 1)), u * C - Math.floor(u * C * 0.999)), b = lvtMix(T.at(R - 1, Math.floor(u * C * 0.999)), T.at(R - 1, Math.min(C, Math.floor(u * C * 0.999) + 1)), u * C - Math.floor(u * C * 0.999));
    const d = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, l = i % 2 ? 11 : 27 - Math.abs(u - 0.4) * 14;
    tip.push([a[0] + (a[0] - b[0]) / d * l, Math.min(a[1] + (a[1] - b[1]) / d * l, pisoY(ex.F)), a, b]);
  }
  const fin = tip.map(p => [p[0], p[1]]);
  lvtShape(ctx, hem.concat(fin.slice().reverse()), LVT_C.fin, LVT_C.ink, 2.6);
  lvtShape(ctx, out, LVT_C.scale, null);
  ctx.save(); poly(ctx, out); ctx.closePath(); ctx.clip();
  lvtScales(ctx, (u, v) => { const r = u * R, i = Math.min(R - 1, Math.floor(r)), c = clamp(v, 0, 1) * C, j = Math.min(C - 1, Math.floor(c)); return lvtMix(lvtMix(T.at(i, j), T.at(i, j + 1), c - j), lvtMix(T.at(i + 1, j), T.at(i + 1, j + 1), c - j), r - i); }, 11, 5, 8.4, false);
  // o degradê para o coral na ponta e a sombra debaixo do quadril
  lvtShape(ctx, T.row(R - 1).concat(T.row(R).slice().reverse()), 'rgba(228,87,61,0.5)', null);
  lvtShape(ctx, T.col(C).concat(T.col(C - 1).map((p, r) => lvtMix(p, T.at(r, C), 0.2)).reverse()), 'rgba(4,18,26,0.45)', null);
  ctx.restore();
  for (let i = 0; i < tip.length; i += 2) { const q = tip[i]; lvtLine(ctx, [lvtMix(q[3], q[2], 0.2), [q[0], q[1]]], LVT_C.finDeep, 2.4); lvtLine(ctx, [q[2], lvtMix(q[2], q, 0.8)], LVT_C.finHi, 1.2); }
  lvtLine(ctx, catmullPts(T.col(0), 3), LVT_C.ink, 5); lvtLine(ctx, catmullPts(T.col(0), 3), LVT_C.trim, 2.4);
  lvtLine(ctx, catmullPts(T.col(C), 3), LVT_C.ink, 2.4);
}
function lvtDrawFront(ctx, ex) {
  const T = ex.front, R = T.R - 1, C = T.C - 1, hem = catmullPts(T.row(R), 4), out = catmullPts(T.col(0), 3).concat(hem.slice(1, -1), catmullPts(T.col(C), 3).reverse());
  // franja de corais na barra
  for (let i = 0; i <= 5; i++) { const p = hem[Math.round(i / 5 * (hem.length - 1))], q = T.at(R - 1, Math.min(C, Math.round(i / 5 * C))), d = Math.hypot(p[0] - q[0], p[1] - q[1]) || 1; const e = [p[0] + (p[0] - q[0]) / d * 10, Math.min(p[1] + (p[1] - q[1]) / d * 10, pisoY(ex.F))]; lvtLine(ctx, [p, e], LVT_C.ink, 6.4); lvtLine(ctx, [p, e], i % 2 ? LVT_C.coralHi : LVT_C.coral, 3.4); }
  lvtShape(ctx, out, LVT_C.scale, null);
  ctx.save(); poly(ctx, out); ctx.closePath(); ctx.clip();
  lvtScales(ctx, (u, v) => { const r = u * R, i = Math.min(R - 1, Math.floor(r)), c = clamp(v, 0, 1) * C, j = Math.min(C - 1, Math.floor(c)); return lvtMix(lvtMix(T.at(i, j), T.at(i, j + 1), c - j), lvtMix(T.at(i + 1, j), T.at(i + 1, j + 1), c - j), r - i); }, 9, 4, 7, false);
  lvtShape(ctx, T.col(0).concat(T.col(1).map((p, r) => lvtMix(p, T.at(r, 0), 0.4)).reverse()), 'rgba(4,18,26,0.4)', null);
  ctx.restore();
  lvtLine(ctx, out.concat([out[0]]), LVT_C.ink, 2.4);
  for (const c of [0, C]) { const l = catmullPts(T.col(c), 3); lvtLine(ctx, l, LVT_C.ink, 5); lvtLine(ctx, l, LVT_C.trim, 2.4); }
}

// ---------- pernas ----------
function lvtDrawLeg(ctx, S, knee, foot, back) {
  const f = Math.sign(S.face) || 1, dx = foot[0] - knee[0], dy = foot[1] - knee[1], L = Math.hypot(dx, dy) || 1, ank = [foot[0] - dx / L * 5, foot[1] - dy / L * 5];
  const out = [-(dy / L) * f * 2.4, (dx / L) * f * 2.4], calf = lvtMix(knee, ank, 0.38);
  const b = lvtLimb([S.hip, lvtMix(S.hip, knee, 0.5), knee, [calf[0] - out[0] * -1, calf[1] - out[1] * -1], ank], [26, 24, 15.5, 16.5, 8.6]);
  lvtShape(ctx, b.out, back ? LVT_C.skinDeep : LVT_C.skin, LVT_C.ink, 2.6);
  ctx.save(); poly(ctx, b.out); ctx.closePath(); ctx.clip();
  const n = b.P.length, near = f > 0 ? b.L : b.R, far = f > 0 ? b.R : b.L;
  void far;
  // sombra na parte de trás do membro, luz na frente
  lvtLine(ctx, near, back ? 'rgba(6,28,34,0.35)' : 'rgba(40,96,96,0.55)', 9);
  if (!back) {
    lvtLine(ctx, b.P.slice(2, 8).map((p, i) => lvtMix(p, (f > 0 ? b.R : b.L)[i + 2], 0.5)), LVT_C.skinHi, 3.2);
    // a tatuagem de maré: três ondas que sobem pela coxa e uma na panturrilha
    for (const i of [4, 6, 8, 13]) if (i + 1 < n) {
      const a = b.L[i], c = b.R[i], q = b.P[i + 1], w = [];
      for (let k = 0; k <= 8; k++) { const u = k / 8, p = lvtMix(a, c, u), s = Math.sin(u * TAU * 1.5) * 2.4; w.push([p[0] + (q[0] - b.P[i][0]) * s * 0.3, p[1] + (q[1] - b.P[i][1]) * s * 0.3]); }
      lvtLine(ctx, w, LVT_C.tattoo, 2.6);
    }
  }
  ctx.restore();
  // tornozeleira de ouro velho e o pé descalço, com nadadeira no calcanhar e unhas de coral
  const g = lvtBand([lvtMix(ank, knee, 0.16), lvtMix(ank, knee, 0.06)], [12, 11]);
  const ang = Math.atan2(foot[1] - knee[1], foot[0] - knee[0]) - Math.PI / 2, tilt = clamp(ang * f, -1.9, 1.9) * f * (Math.abs(ang) < 0.7 && foot[1] > (S.gy === undefined ? 1e9 : S.gy) ? 0 : 0.55);
  ctx.save(); ctx.translate(foot[0], foot[1]); ctx.rotate(tilt); ctx.scale(f, 1);
  const col = back ? LVT_C.skinDeep : LVT_C.skin;
  lvtShape(ctx, [[-5, -9], [-19, -15], [-15, -6], [-18, 0], [-6, 1]], back ? LVT_C.finDeep : LVT_C.fin, LVT_C.ink, 2);
  lvtSoft(ctx, [[-7, -10], [-9, 1], [-6, 4.4], [6, 3], [16, 4.6], [24, 3.6], [24, -1], [14, -5], [5, -12]], col, LVT_C.ink, 2.4);
  for (const x of [15, 18.6, 22]) lvtLine(ctx, [[x, 1], [x + 2.4, 3.6]], LVT_C.ink, 1.3);
  lvtShape(ctx, [[22, -0.6], [29, 3.4], [22.6, 4.2]], LVT_C.coral, LVT_C.ink, 1.4);
  ctx.restore();
  lvtShape(ctx, g.out, back ? LVT_C.trimDeep : LVT_C.gold, LVT_C.ink, 1.8);
}

// ---------- corpete ----------
function lvtDrawTorso(ctx, S, fr) {
  const T = fr.T, tw = S.R.tw, at = (a, b) => lvtPt(S, fr, a, b);
  const body = [at(T * 1.06, -tw * 0.3), at(T * 0.98, -tw * 0.76), at(T * 0.72, -tw * 0.84), at(T * 0.34, -tw * 0.56), at(T * 0.06, -tw * 0.84), at(-13, -tw * 0.86), at(-15, tw * 0.5), at(T * 0.04, tw * 0.76), at(T * 0.3, tw * 0.54), at(T * 0.5, tw * 0.86), at(T * 0.7, tw * 1.06), at(T * 0.88, tw * 0.74), at(T * 1.06, tw * 0.26)];
  lvtSoft(ctx, body, LVT_C.skin, LVT_C.ink, 2.8);
  ctx.save(); lvtSoftPath(ctx, body); ctx.clip();
  // decote de pele com a sombra do colo e o corpete de escamas em coração
  lvtShape(ctx, [at(T * 1.2, -tw * 1.4), at(T * 1.2, -tw * 0.42), at(T * 0.7, -tw * 0.4), at(T * 0.7, -tw * 1.4)], LVT_C.skinDeep, null);
  const bod = [at(T * 0.86, -tw * 1.2), at(T * 0.74, -tw * 0.3), at(T * 0.7, tw * 0.1), at(T * 0.82, tw * 0.52), at(T * 0.76, tw * 1.3), at(-20, tw * 1.3), at(-20, -tw * 1.3)];
  lvtShape(ctx, bod, LVT_C.scale, null);
  ctx.save(); poly(ctx, bod); ctx.closePath(); ctx.clip();
  lvtScales(ctx, (u, v) => at(T * 0.86 - u * (T * 0.86 + 20), tw * (-1 + 2.1 * v)), 9, 6, 7.2, false);
  // faixa clara do ventre (como a barriga das filhas) e a sombra das costas
  for (let i = 0; i < 6; i++) lvtLine(ctx, [at(T * (0.62 - i * 0.12), tw * 0.42), at(T * (0.6 - i * 0.12), tw * 1.1)], i % 2 ? LVT_C.belly : LVT_C.trim, 5.4);
  lvtShape(ctx, [at(T, -tw * 1.2), at(T * 0.8, -tw * 0.5), at(T * 0.3, -tw * 0.28), at(-18, -tw * 0.42), at(-18, -tw * 1.3)], 'rgba(5,26,36,0.42)', null);
  lvtLine(ctx, [at(T * 0.56, tw * 0.1), at(T * 0.48, tw * 0.5), at(T * 0.52, tw * 0.9)], 'rgba(5,26,36,0.55)', 2.4);
  ctx.restore();
  const edge = [at(T * 0.86, -tw * 1.1), at(T * 0.75, -tw * 0.3), at(T * 0.71, tw * 0.1), at(T * 0.82, tw * 0.52), at(T * 0.77, tw * 1.2)];
  lvtLine(ctx, catmullPts(edge, 4), LVT_C.ink, 6); lvtLine(ctx, catmullPts(edge, 4), LVT_C.gold, 3);
  lvtLine(ctx, [at(T * 0.98, tw * 0.44), at(T * 0.86, tw * 0.3)], LVT_C.skinHi, 3);
  ctx.restore();
  // colar de dentes das filhas: cinco, um da cor de cada uma
  const cols = ['#E9EDE6', '#4FF0F0', '#7FC24A', '#F3CC45', '#E4573D'];
  lvtLine(ctx, catmullPts([at(T * 1.0, -tw * 0.44), at(T * 0.9, 0), at(T * 0.94, tw * 0.62)], 5), LVT_C.ink, 3);
  for (let i = 0; i < 5; i++) { const u = i / 4, p = at(T * (0.97 - 0.09 * Math.sin(u * Math.PI)), tw * (-0.3 + u * 0.88)), q = at(T * (0.78 - 0.09 * Math.sin(u * Math.PI)), tw * (-0.26 + u * 0.88)); lvtShape(ctx, [[p[0] - 3, p[1]], [p[0] + 3, p[1]], q], cols[i], LVT_C.ink, 1.7); }
  // cinto: corda dourada com um búzio grande
  const belt = [at(4, -tw * 0.92), at(-2, -tw * 0.1), at(1, tw * 0.84)];
  lvtLine(ctx, catmullPts(belt, 4), LVT_C.ink, 11); lvtLine(ctx, catmullPts(belt, 4), LVT_C.gold, 7); lvtLine(ctx, catmullPts(belt, 4), LVT_C.goldHi, 2);
  const c = at(-1, tw * 0.42);
  ctx.save(); ctx.translate(c[0], c[1]); ctx.scale(fr.f, 1);
  lvtSoft(ctx, [[-8, -8], [3, -10], [11, -4], [11, 4], [2, 9], [-9, 7], [-13, 0]], LVT_C.shell, LVT_C.ink, 2.2);
  ctx.strokeStyle = LVT_C.shellDeep; ctx.lineWidth = 1.8; ctx.beginPath(); for (let i = 0; i <= 22; i++) { const a = i / 22 * TAU * 1.7, r = 1 + i * 0.32; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r * 0.9); } ctx.stroke();
  ctx.restore();
}

// ---------- braços e mãos ----------
// cinco dedos com garra de coral, no referencial do antebraço: 0 aberta e solta, 1 garra, 2 dedo apontado
const LVT_FINGERS = [
  [[[5, -5], [12, -7.6], [18, -7.2]], [[6, -1.8], [14.5, -2.8], [21.4, -1.2]], [[6, 1.6], [14, 2], [20, 4]], [[5, 4.8], [11, 6.8], [15.6, 9.4]]],
  [[[5, -5], [13, -9], [18.6, -4]], [[6, -1.8], [15, -4], [21, 1.4]], [[6, 1.6], [14.6, 1.6], [18.6, 7]], [[5, 4.8], [11.6, 6.6], [14, 12]]],
  [[[5, -4.6], [14, -5.4], [23.6, -5]], [[6, -1.4], [12.4, -0.4], [9.6, 4]], [[6, 1.6], [11.6, 3.2], [8, 6.6]], [[5, 4.8], [9.4, 6.8], [5.4, 9]]],
];
function lvtDrawHand(ctx, e, h, f, kind, back) {
  const skin = back ? LVT_C.skinDeep : LVT_C.skin, ang = Math.atan2(h[1] - e[1], h[0] - e[0]), sg = Math.cos(ang) * f >= 0 ? f : -f;
  ctx.save(); ctx.translate(h[0], h[1]); ctx.rotate(ang); ctx.scale(1.06, 1.06 * sg);
  const finger = (P, w) => {
    const a = P[1], b = P[2], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = (b[0] - a[0]) / d, uy = (b[1] - a[1]) / d;
    lvtShape(ctx, [[b[0] - uy * w * 0.52, b[1] + ux * w * 0.52], [b[0] + ux * 9 + uy * 1.6, b[1] + uy * 9 + ux * 1.6], [b[0] + uy * w * 0.52, b[1] - ux * w * 0.52]], back ? LVT_C.coralDeep : LVT_C.coral, LVT_C.ink, 1.9);
    lvtLine(ctx, P, LVT_C.ink, w + 3); lvtLine(ctx, P, skin, w);
  };
  const G = LVT_FINGERS[kind] || LVT_FINGERS[0];
  for (let i = 3; i >= 0; i--) finger(G[i], 4.3 - (i === 3 ? 0.7 : 0));
  lvtSoft(ctx, [[-6, -6.4], [4, -8.2], [10, -5], [10, 4.6], [4, 8], [-6, 6.2]], skin, LVT_C.ink, 2.2);
  finger(kind === 0 ? [[0, -5.6], [5.6, -11.4], [10.6, -13.4]] : kind === 1 ? [[0, -5.6], [7, -12], [13, -11]] : [[0, -5], [7, -7.6], [11, -2.4]], 4.3);
  ctx.fillStyle = skin; circle(ctx, 2.6, -0.4, 5); ctx.fill();
  if (!back) { lvtLine(ctx, [[-1, 2.6], [3, 0.4], [6.6, 2.4]], LVT_C.tattoo, 1.8); lvtLine(ctx, [[1, -4.4], [5.6, -5]], LVT_C.skinHi, 1.7); }
  ctx.restore();
}
function lvtDrawArm(ctx, S, e, h, kind, back) {
  const f = Math.sign(S.face) || 1, sh = S.sh, b = lvtLimb([sh, lvtMix(sh, e, 0.45), e, lvtMix(e, h, 0.4), h], [19, 17.5, 12.6, 14, 9]);
  lvtShape(ctx, b.out, back ? LVT_C.skinDeep : LVT_C.skin, LVT_C.ink, 2.6);
  if (!back) {
    ctx.save(); poly(ctx, b.out); ctx.closePath(); ctx.clip();
    const lo = b.L[4][1] > b.R[4][1] ? b.L : b.R, hi = lo === b.L ? b.R : b.L;
    lvtLine(ctx, lo, 'rgba(40,96,96,0.5)', 6); lvtLine(ctx, b.P.slice(2, 9).map((p, i) => lvtMix(p, hi[i + 2], 0.45)), LVT_C.skinHi, 2.4);
    for (const i of [5, 7]) { const w = []; for (let k = 0; k <= 6; k++) { const p = lvtMix(b.L[i], b.R[i], k / 6), q = Math.sin(k / 6 * TAU) * 1.8; w.push([p[0] + (e[0] - sh[0]) * 0.03 * q, p[1] + (e[1] - sh[1]) * 0.03 * q]); } lvtLine(ctx, w, LVT_C.tattoo, 2.6); }
    ctx.restore();
  }
  lvtDrawHand(ctx, e, h, f, kind, back);
  // a barbatana do antebraço e o bracelete
  const m = lvtMix(e, h, 0.3), n = lvtMix(e, h, 0.8), dx = h[0] - e[0], dy = h[1] - e[1], L = Math.hypot(dx, dy) || 1, s = (dx * f >= 0 ? 1 : -1) * f, ox = -dy / L * s, oy = dx / L * s, q = (u, o) => { const p = lvtMix(e, h, u); return [p[0] + ox * o, p[1] + oy * o]; };
  void m; void n;
  lvtShape(ctx, [q(0.72, 5), q(0.5, 12), q(0.42, 8), q(0.12, 19), q(0.14, 10), q(-0.16, 20), q(0.02, 5)], back ? LVT_C.finDeep : LVT_C.fin, LVT_C.ink, 2.2);
  if (!back) { lvtLine(ctx, [q(0.5, 6), q(0.16, 15)], LVT_C.finHi, 1.4); lvtLine(ctx, [q(0.26, 6), q(-0.1, 16)], LVT_C.finHi, 1.4); }
  const w = lvtBand([lvtMix(e, h, 0.68), lvtMix(e, h, 0.86)], [14, 12.6]);
  lvtShape(ctx, w.out, back ? LVT_C.trimDeep : LVT_C.gold, LVT_C.ink, 2); if (!back) lvtLine(ctx, [lvtMix(w.L[0], w.R[0], 0.3), lvtMix(w.L[1], w.R[1], 0.3)], LVT_C.goldHi, 1.8);
}
// ombreira: concha de vieira com cracas
function lvtDrawShell(ctx, S, back) {
  const f = Math.sign(S.face) || 1, a = Math.atan2(S.eF[1] - S.sh[1], (S.eF[0] - S.sh[0]) * f), r = 14.5;
  ctx.save(); ctx.translate(S.sh[0] - f * 8, S.sh[1] + 5); ctx.scale(f, 1); ctx.rotate(clamp((a - 1.4) * 0.35, -0.5, 0.5));
  const P = []; for (let i = 0; i <= 14; i++) { const u = i / 14, q = Math.PI * (1.02 + u * 0.98), k = r * (1 + 0.09 * Math.abs(Math.sin(u * Math.PI * 7))); P.push([Math.cos(q) * k, Math.sin(q) * k * 0.86 + 3]); }
  lvtShape(ctx, P.concat([[r * 0.7, 9], [0, 12], [-r * 0.7, 9]]), back ? LVT_C.shellDeep : LVT_C.shell, LVT_C.ink, 2.6);
  for (let i = 1; i < 6; i++) { const q = Math.PI * (1 + i / 6); lvtLine(ctx, [[0, 10], [Math.cos(q) * r * 0.92, Math.sin(q) * r * 0.8 + 3]], LVT_C.shellDeep, 1.8); }
  lvtLine(ctx, [[-r * 0.5, -r * 0.4], [-r * 0.1, -r * 0.62]], '#FFF9EA', 2.6);
  ctx.restore();
}

// ---------- a cabeça ----------
const LVT_PAIN = new Set(['hitstun', 'juggle', 'gbreak', 'cineVictim', 'ko', 'koDown', 'down', 'parried']);
function lvtMoodOf(view) {
  const F = view.extra && view.extra.F, st = F ? F.st : 'idle', mv = F && st === 'attack' && F.mv ? moveOf(F) : null;
  if (st === 'ko' || st === 'koDown' || st === 'down') return 'out';
  if (LVT_PAIN.has(st)) return 'pain';
  if (st === 'victory') return 'smile';
  if (F && /lvtHush|lvtPet/.test(F.anim || '')) return 'soft';
  if (mv && F.mf >= mv.s - 3 && F.mf <= mv.s + mv.a + 5) return mv.tier === 1 ? 'keen' : 'shout';
  if (st === 'cine') return F.sf > 220 ? 'smile' : 'shout';
  return st === 'block' || st === 'blockstun' ? 'keen' : 'calm';
}
function lvtBarnacle(ctx, x, y, r, a, hr, big) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(a);
  const h = r * (big ? 2.1 : 1.35);
  lvtShape(ctx, [[-r, 0.06], [-r * 0.86, -h * 0.5], [-r * 0.5, -h], [r * 0.5, -h], [r * 0.86, -h * 0.5], [r, 0.06]], LVT_C.shell, LVT_C.ink, 2.4 / hr);
  for (const k of [-0.42, 0.1, 0.5]) lvtLine(ctx, [[r * k * 1.4, -0.02], [r * k * 0.7, -h * 0.9]], LVT_C.shellDeep, 1.6 / hr);
  ctx.beginPath(); ctx.ellipse(0, -h, r * 0.5, r * 0.24, 0, 0, TAU); ctx.fillStyle = '#2B1D26'; ctx.fill(); ctx.strokeStyle = LVT_C.ink; ctx.lineWidth = 1.7 / hr; ctx.stroke();
  if (big) { lvtShape(ctx, [[-r * 0.3, -h], [0, -h - r * 0.7], [r * 0.3, -h]], LVT_C.gold, LVT_C.ink, 1.5 / hr); }
  ctx.restore();
}
function lvtDrawEye(ctx, mood, blink, lw) {
  const INK = LVT_C.ink;
  if (mood === 'pain' || blink || mood === 'soft') {
    lvtLine(ctx, mood === 'pain' ? [[0.42, -0.18], [0.7, -0.04], [0.44, 0.08]] : [[0.36, -0.06], [0.54, 0.05], [0.8, -0.02]], INK, lw(2.8));
    if (mood !== 'pain') lvtLine(ctx, [[0.36, -0.06], [0.2, -0.16]], INK, lw(2.4));
    return;
  }
  if (mood === 'out') { lvtLine(ctx, [[0.44, -0.16], [0.72, 0.08]], INK, lw(2.6)); lvtLine(ctx, [[0.72, -0.16], [0.44, 0.08]], INK, lw(2.6)); return; }
  // sombra de pálpebra, amêndoa grande, íris de ouro em anel e a pupila em fenda; pálpebra alta e pesada
  const top = mood === 'shout' ? -0.27 : -0.2;
  lvtSoft(ctx, [[0.16, -0.16], [0.36, -0.34], [0.66, -0.36], [0.88, -0.16], [0.6, -0.1], [0.36, -0.02]], LVT_C.tattoo, null);
  const eye = [[0.3, -0.04], [0.42, top], [0.68, top - 0.02], [0.88, -0.04], [0.7, 0.12], [0.44, 0.1]];
  lvtSoft(ctx, eye, '#FFFBE8', INK, lw(1.6));
  ctx.save(); lvtSoftPath(ctx, eye); ctx.clip();
  ctx.fillStyle = '#9A5A12'; ctx.beginPath(); ctx.ellipse(0.65, -0.04, 0.17, 0.2, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = LVT_C.gold; ctx.beginPath(); ctx.ellipse(0.65, -0.03, 0.14, 0.17, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = LVT_C.goldHi; ctx.beginPath(); ctx.ellipse(0.65, 0.05, 0.1, 0.07, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = INK; ctx.beginPath(); ctx.ellipse(0.66, -0.04, mood === 'shout' ? 0.032 : 0.046, 0.18, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#ffffff'; circle(ctx, 0.6, -0.11, 0.036); ctx.fill();
  ctx.restore();
  lvtLine(ctx, [[0.16, -0.2], [0.32, -0.08], [0.44, top + 0.05], [0.68, top + 0.02], [0.88, -0.08]], INK, lw(3.2));   // delineado que puxa para trás
  lvtLine(ctx, [[0.34, -0.1], [0.14, -0.28]], INK, lw(2.2));
  lvtLine(ctx, [[0.44, 0.13], [0.68, 0.14]], 'rgba(11,17,24,0.6)', lw(1.3));
}
function lvtDrawHead(ctx, S, view) {
  const f = Math.sign(S.face) || 1, fa = Math.max(0.7, Math.abs(S.face)), hr = S.R.hr, ex = view.extra, t = view.t || 0, mood = lvtMoodOf(view), blink = mood === 'calm' && t % 230 < 7;
  let ux = S.head[0] - S.neck[0], uy = S.head[1] - S.neck[1]; const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  const nx = -uy * f, ny = ux * f, INK = LVT_C.ink;
  // pescoço forte, com três guelras que abrem quando ela faz força
  const nk = lvtBand([lvtMix(S.neck, S.head, -0.3), lvtMix(S.neck, S.head, 0.2), lvtMix(S.neck, S.head, 0.7)], [20, 14.5, 14]);
  lvtShape(ctx, nk.out, LVT_C.skin, INK, 2.4);
  ctx.save(); poly(ctx, nk.out); ctx.closePath(); ctx.clip(); lvtLine(ctx, f > 0 ? nk.L : nk.R, 'rgba(30,84,86,0.6)', 8); ctx.restore();
  ctx.save(); ctx.transform(nx * fa * hr, ny * fa * hr, -ux * hr, -uy * hr, S.head[0], S.head[1]);
  const lw = v => v / hr, jaw = mood === 'shout' ? 0.13 : mood === 'pain' ? 0.08 : 0, gill = 0.05 + 0.06 * (ex ? ex.gill : 0) * (1 + Math.sin(t * 0.16));
  for (let i = 0; i < 3; i++) { const y = 0.92 + i * 0.17; lvtSoft(ctx, [[-0.28, y - 0.04], [0.02, y - gill], [0.2, y + 0.05], [0.02, y + gill]], LVT_C.gill, INK, lw(1.5)); }
  // cabelo por trás do crânio
  lvtSoft(ctx, [[0.5, -0.98], [0.1, -1.24], [-0.6, -1.18], [-1.16, -0.7], [-1.26, 0.1], [-0.96, 0.8], [-0.4, 0.94], [0, 0.6], [0.3, 0]], LVT_C.hair, INK, lw(2.8));
  // o rosto: testa alta, nariz reto de estátua, lábios cheios, queixo firme
  lvtSoft(ctx, [[-0.42, -0.84], [0.24, -1.0], [0.74, -0.78], [0.9, -0.42], [0.88, -0.14], [0.98, 0.06], [1.17, 0.3], [1.02, 0.4], [0.97, 0.46], [1.08, 0.56], [1.02, 0.68 + jaw * 0.6], [1.03, 0.8 + jaw], [0.92, 1.0 + jaw], [0.72, 1.12 + jaw], [0.36, 1.06 + jaw], [-0.08, 0.72], [-0.36, 0.44], [-0.6, -0.1]], LVT_C.skin, INK, lw(2.8));
  // maçã do rosto alta, cova da face, sombra do maxilar
  lvtSoft(ctx, [[-0.3, 0.34], [0.06, 0.42], [0.44, 0.58], [0.5, 0.74], [0.4, 0.98 + jaw], [0.02, 0.74], [-0.3, 0.48]], LVT_C.skinDeep, null);
  lvtLine(ctx, [[0.3, 0.26], [0.52, 0.32], [0.68, 0.26]], LVT_C.skinHi, lw(2.8)); lvtLine(ctx, [[0.9, -0.1], [1.0, 0.14], [1.09, 0.26]], LVT_C.skinHi, lw(2)); lvtLine(ctx, [[0.5, -0.82], [0.72, -0.62]], LVT_C.skinHi, lw(3));
  lvtLine(ctx, [[0.94, 0.36], [1.03, 0.33]], INK, lw(1.6));
  // tatuagem de maré: duas ondas que descem do olho pela face
  for (const [x, y, k] of [[0.34, 0.24, 1], [0.2, 0.4, 0.86]]) lvtLine(ctx, catmullPts([[x + 0.24 * k, y - 0.02], [x + 0.06, y - 0.09], [x - 0.08, y + 0.05], [x - 0.24 * k, y - 0.06], [x - 0.4 * k, y + 0.04]], 4), LVT_C.tattoo, lw(2.4));
  ctx.fillStyle = LVT_C.gold; circle(ctx, 0.62, -0.62, 0.052); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = lw(1.2); ctx.stroke();
  lvtDrawEye(ctx, mood, blink, lw);
  // sobrancelha longa e arqueada
  const brow = mood === 'pain' ? [[0.26, -0.36], [0.56, -0.5], [0.86, -0.54]] : mood === 'shout' || mood === 'keen' ? [[0.16, -0.54], [0.5, -0.52], [0.9, -0.28]] : mood === 'soft' || mood === 'smile' ? [[0.2, -0.42], [0.5, -0.62], [0.86, -0.48]] : [[0.16, -0.46], [0.5, -0.6], [0.89, -0.36]];
  lvtShape(ctx, [brow[0], lvtMix(brow[0], brow[1], 0.6).map((v, i) => v - i * 0.05), [brow[1][0], brow[1][1] - 0.05], brow[2], [brow[1][0], brow[1][1] + 0.075]], LVT_C.hairDeep, INK, lw(1.1));
  // a boca
  if (mood === 'shout' || mood === 'pain') {
    lvtSoft(ctx, [[1.07, 0.52], [0.86, 0.5], [0.62, 0.6], [0.7, 0.8 + jaw], [0.92, 0.86 + jaw], [1.03, 0.74 + jaw]], LVT_C.lip, INK, lw(1.8));
    lvtSoft(ctx, [[1.0, 0.58], [0.84, 0.57], [0.7, 0.63], [0.76, 0.74 + jaw], [0.96, 0.74 + jaw]], '#2B0A14', null);
    lvtShape(ctx, [[1.0, 0.57], [0.8, 0.58], [0.82, 0.63], [0.87, 0.62], [0.9, 0.7], [0.94, 0.62], [1.0, 0.62]], '#FFFBEA', null);
  } else {
    const s = mood === 'smile' || mood === 'soft' ? -0.07 : 0.03;
    lvtSoft(ctx, [[1.07, 0.55], [0.96, 0.49], [0.84, 0.52], [0.66, 0.62 + s], [0.82, 0.72], [0.98, 0.75], [1.06, 0.66]], LVT_C.lip, INK, lw(1.3));
    lvtLine(ctx, [[1.05, 0.61], [0.88, 0.62], [0.62, 0.63 + s]], INK, lw(1.8)); lvtLine(ctx, [[0.88, 0.69], [0.98, 0.69]], LVT_C.lipHi, lw(2));
  }
  // orelha de barbatana e brinco de pérola
  lvtShape(ctx, [[0.02, -0.12], [-0.34, -0.5], [-0.3, -0.18], [-0.66, -0.12], [-0.36, 0.08], [-0.52, 0.34], [-0.1, 0.26], [0.04, 0.1]], LVT_C.fin, INK, lw(2.2));
  for (const p of [[-0.27, -0.38], [-0.52, -0.1], [-0.4, 0.24]]) lvtLine(ctx, [[-0.02, 0.04], p], LVT_C.finHi, lw(1.5));
  ctx.fillStyle = '#FFF6E8'; circle(ctx, -0.06, 0.4, 0.1); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = lw(1.7); ctx.stroke();
  // o cabelo da frente: risca alta, duas ondas molhadas para trás
  lvtSoft(ctx, [[0.84, -0.7], [0.62, -1.08], [0.1, -1.3], [-0.5, -1.24], [-1.02, -0.86], [-1.1, -0.36], [-0.7, -0.28], [-0.3, -0.42], [0.1, -0.7], [0.46, -0.78]], '#1F4D42', INK, lw(2.6));
  for (const c of [[[0.6, -0.9], [0.1, -1.02], [-0.5, -0.8], [-0.86, -0.46]], [[0.4, -0.84], [0, -0.82], [-0.4, -0.58]]]) lvtLine(ctx, catmullPts(c, 4), LVT_C.hairDeep, lw(2));
  lvtLine(ctx, catmullPts([[0.36, -1.08], [-0.14, -1.1], [-0.62, -0.86]], 4), LVT_C.hairHi, lw(2.8));
  // a coroa de cracas: aro de ouro e sete cones de tamanhos diferentes
  ctx.save(); ctx.translate(-0.12, -1.02); ctx.rotate((ex ? ex.crown : 0) - 0.12);
  for (const [x, y, r, a, big] of [[-0.86, 0.2, 0.19, -0.9, 0], [0.8, 0.02, 0.18, 0.56, 0], [-0.62, -0.02, 0.25, -0.58, 1], [0.56, -0.1, 0.24, 0.36, 1], [-0.3, -0.14, 0.26, -0.24, 0], [0.28, -0.18, 0.24, 0.14, 0], [0, -0.16, 0.32, -0.04, 1]]) lvtBarnacle(ctx, x, y, r, a, hr, big);
  const ring = catmullPts([[-0.98, 0.3], [-0.5, 0.0], [0.05, -0.1], [0.56, -0.04], [0.92, 0.14]], 4);
  lvtLine(ctx, ring, INK, lw(7)); lvtLine(ctx, ring, LVT_C.gold, lw(4)); lvtLine(ctx, ring.slice(4, 12), LVT_C.goldHi, lw(1.4));
  ctx.restore();
  ctx.restore();
}

const lvtAux = S => Math.round(clamp(S.P[PX.aux] || 0, 0, 2));
Object.assign(LVT_DEF.look, {
  attach: lvtLookAttach,
  drawBack(ctx, S, view, env) {
    const ex = view.extra; if (!ex) return;
    ctx.save();
    if (lvtNo3D()) { ex.hydra.tick(ex.F, env && env.M, view); if (ex.hydra.ready) lvtHydra2D(ctx, ex.hydra, S, 1, false); }
    [4, 0, 1, 2, 3].forEach((i, k) => lvtDrawLock(ctx, ex.hair.L[i], LVT_LOCKS[i].w, k === 0 ? 0 : k % 2 ? 1 : 2));
    ctx.restore();
  },
  drawBody(ctx, S, view) {
    const ex = view.extra, fr = lvtFrame(S);
    ctx.save();
    lvtDrawArm(ctx, S, S.eB, S.hB, lvtAux(S), true);
    lvtDrawLeg(ctx, S, S.kB, S.fB, true);
    if (ex && ex.F) lvtDrawTail(ctx, ex);
    lvtDrawLeg(ctx, S, S.kF, S.fF, false);
    if (ex && ex.F) lvtDrawFront(ctx, ex);
    lvtDrawTorso(ctx, S, fr);
    lvtDrawHead(ctx, S, view);
    ctx.restore();
  },
  drawFront(ctx, S, view, env) {
    const ex = view.extra;
    ctx.save();
    if (ex) lvtDrawLock(ctx, ex.hair.L[5], LVT_LOCKS[5].w, 2);
    lvtDrawArm(ctx, S, S.eF, S.hF, lvtAux(S), false);
    lvtDrawShell(ctx, S, false);
    if (ex && lvtNo3D() && ex.hydra.ready) lvtHydra2D(ctx, ex.hydra, S, 1, true);
    void env;
    ctx.restore();
  },
});
