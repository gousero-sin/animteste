// Yǒng: desenho do corpo e das peças. Infantaria pesada de terracota: barro queimado (#a65a3a, sombra #6e3a26, luz
// #d08a62) com manchas de poeira cinza, contorno de tinta #1a0f0a e o fio de luz quente nas bordas; restos de pintura
// original lascados — cinábrio na gola e na faixa, púrpura Han nos frisos da armadura, malaquita nos punhos. Colete de
// lamelas com rebites de bronze, ombreiras de placas, a saia de placas (pano físico), calça, caneleiras e botas de bico
// virado. Rosto sereno: olho amendoado, bigode de pontas viradas, cavanhaque; coque do lado direito com fita vermelha.
// As juntas são anéis de bronze enrolados em cordão de seda vermelha; por dentro, oco, com a brasa do forno: ela aparece
// pelas rachaduras do nível 3, pelos encaixes vazios e pelo pescoço sem cabeça (chama baixa e fumaça de forno).
// A peça solta é desenhada de onde a física a deixou (yngViewPieces em draw-yong-motion.js); o HUD em draw-yong-extra.js.
'use strict';

const YNG_C = YNG_DEF.look.yng;
const YNG_THREAD_RGB = '255,206,160';

function yngDFill(ctx, pts, fill, edge, w = 2) {
  poly(ctx, pts); ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = w; ctx.stroke(); }
}
function yngDSide(a, b, w) { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; return [-dy / L * w, dx / L * w]; }
// faixa afinada ao longo de uma polilinha (contorno pronto)
function yngDRibbon(pts, w0, w1, bulge = 0) {
  const n = pts.length, L = [], R = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], k = n > 1 ? i / (n - 1) : 0;
    const w = lerp(w0, w1, k) + bulge * Math.sin(Math.PI * k), nn = yngDSide(a, b, w / 2);
    L.push([pts[i][0] + nn[0], pts[i][1] + nn[1]]); R.push([pts[i][0] - nn[0], pts[i][1] - nn[1]]);
  }
  return { L, R, outline: L.concat(R.slice().reverse()) };
}
// luz da brasa (aditiva)
function yngDGlow(ctx, p, r, a, rgb = YNG_EMBER_RGB) {
  if (a < 0.02 || !p) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(p[0], p[1], r * 0.1, p[0], p[1], r);
  g.addColorStop(0, `rgba(${rgb},${0.55 * a})`); g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g; circle(ctx, p[0], p[1], r); ctx.fill();
  ctx.restore();
}
// o fio de luz quente por dentro do contorno (lê no fundo escuro)
function yngDThread(ctx, pts, a = 0.6, w = 1.3) {
  ctx.strokeStyle = `rgba(${YNG_THREAD_RGB},${a})`; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  poly(ctx, pts); ctx.stroke();
}
// rachaduras ao longo de um osso (a → b, meia-largura w): nível 1 a 3; no 3 a fissura brilha por dentro
function yngDCracks(ctx, a, b, w, lv, ember, set) {
  if (!lv) return;
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
  const P = q => [a[0] + ux * q[0] * L + nx * q[1] * w, a[1] + uy * q[0] * L + ny * q[1] * w];
  const C = YNG_CRACKS[set % YNG_CRACKS.length];
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (let k = 0; k < Math.min(lv, 3); k++) {
    const pts = C[k].pts.map(P), br = C[k].br.map(P);
    if (lv >= 3) { ctx.strokeStyle = `rgba(${YNG_EMBER_EDGE_RGB},${0.55 * ember})`; ctx.lineWidth = 4.2; poly(ctx, pts); ctx.stroke(); }
    ctx.strokeStyle = YNG_INK; ctx.lineWidth = 1.6; poly(ctx, pts); ctx.stroke(); poly(ctx, br); ctx.stroke();
    if (lv >= 3) { ctx.strokeStyle = `rgba(255,214,140,${0.9 * ember})`; ctx.lineWidth = 0.9; poly(ctx, pts); ctx.stroke(); }
  }
  ctx.restore();
}
// mancha de poeira cinza (o barro de dois mil anos na cova)
function yngDDust(ctx, p, r, rot) {
  ctx.fillStyle = 'rgba(140,131,120,0.32)';
  ctx.beginPath(); ctx.ellipse(p[0], p[1], r, r * 0.55, rot, 0, TAU); ctx.fill();
}
// o anel de bronze da junta, enrolado em cordão de seda vermelha
function yngDRing(ctx, p, r, ang, s) {
  ctx.fillStyle = YNG_C.bronze; circle(ctx, p[0], p[1], r); ctx.fill();
  ctx.strokeStyle = YNG_INK; ctx.lineWidth = 1.5; circle(ctx, p[0], p[1], r); ctx.stroke();
  ctx.strokeStyle = YNG_C.verdigris; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(p[0], p[1], r * 0.62, ang + 0.6, ang + 2.2); ctx.stroke();
  // as voltas do cordão
  ctx.strokeStyle = YNG_C.silk; ctx.lineWidth = 2.2 * s; ctx.lineCap = 'round';
  for (const k of [-0.45, 0, 0.45]) {
    const c = Math.cos(ang), sn = Math.sin(ang), o = k * r;
    ctx.beginPath(); ctx.moveTo(p[0] + c * o - sn * r * 1.05, p[1] + sn * o + c * r * 1.05); ctx.lineTo(p[0] + c * (o + r * 0.3) + sn * r * 1.05, p[1] + sn * (o + r * 0.3) - c * r * 1.05); ctx.stroke();
  }
}
// o encaixe vazio (ombro sem braço, pescoço sem cabeça, a ponta da peça solta): o anel de bronze e a brasa dentro
function yngDSocket(ctx, p, r, ember, t) {
  yngDGlow(ctx, p, r * 3.2, ember * (0.8 + 0.2 * Math.sin(t * 0.3)));
  ctx.fillStyle = '#2a120a'; circle(ctx, p[0], p[1], r); ctx.fill();
  const g = ctx.createRadialGradient(p[0], p[1], 0, p[0], p[1], r);
  g.addColorStop(0, `rgba(255,226,150,${ember})`); g.addColorStop(0.55, `rgba(${YNG_EMBER_RGB},${ember * 0.9})`); g.addColorStop(1, `rgba(${YNG_EMBER_EDGE_RGB},${ember * 0.5})`);
  ctx.fillStyle = g; circle(ctx, p[0], p[1], r * 0.82); ctx.fill();
  ctx.strokeStyle = YNG_C.bronze; ctx.lineWidth = 2.4; circle(ctx, p[0], p[1], r); ctx.stroke();
  ctx.strokeStyle = YNG_INK; ctx.lineWidth = 1.2; circle(ctx, p[0], p[1], r + 1.4); ctx.stroke();
}

// ---------- pernas: calça de barro, joelho de bronze, caneleira de placas e bota de bico virado ----------
function yngDLeg(ctx, S, knee, foot, s, back) {
  const hip = S.hip, f = Math.sign(S.face) || 1;
  const cuff = yngDMix(knee, foot, 0.12), th = yngDMix(hip, knee, 0.5);
  const rb = yngDRibbon([hip, th, knee, cuff], 25 * s, 19 * s, 5 * s);
  yngDFill(ctx, rb.outline, back ? YNG_C.clayDeep : YNG_C.clay, YNG_INK, 2);
  // a dobra da calça e a luz do lado de fora
  ctx.strokeStyle = back ? 'rgba(26,15,10,0.45)' : 'rgba(110,58,38,0.8)'; ctx.lineWidth = 1.2; ctx.lineCap = 'round';
  const m = yngDMix(rb.L[1], rb.R[1], 0.5);
  ctx.beginPath(); ctx.moveTo(rb.L[1][0], rb.L[1][1]); ctx.quadraticCurveTo(m[0], m[1] + 4 * s, rb.R[2][0], rb.R[2][1]); ctx.stroke();
  if (!back) yngDThread(ctx, rb.L.slice(0, 3), 0.45);
  // a caneleira: placa escura com duas correias e os rebites
  const ank = yngDMix(knee, foot, 0.9), g0 = yngDMix(knee, foot, 0.14), sh = yngDSide(g0, ank, 8.5 * s), sh2 = yngDSide(g0, ank, 6.5 * s);
  const greave = [[g0[0] + sh[0], g0[1] + sh[1]], [ank[0] + sh2[0], ank[1] + sh2[1]], [ank[0] - sh2[0], ank[1] - sh2[1]], [g0[0] - sh[0], g0[1] - sh[1]]];
  yngDFill(ctx, greave, back ? '#5c3020' : '#7c4630', YNG_INK, 1.8);
  for (const u of [0.32, 0.7]) {
    const q = yngDMix(g0, ank, u), w = yngDSide(g0, ank, 8 * s);
    ctx.strokeStyle = YNG_C.clayDeep; ctx.lineWidth = 2.4 * s; poly(ctx, [[q[0] + w[0], q[1] + w[1]], [q[0] - w[0], q[1] - w[1]]]); ctx.stroke();
    ctx.fillStyle = YNG_C.bronze; circle(ctx, q[0] + w[0] * 0.2, q[1] + w[1] * 0.2, 1.6 * s); ctx.fill();
  }
  yngDRing(ctx, knee, 6.4 * s, Math.atan2(knee[1] - hip[1], knee[0] - hip[0]), s);
  // a bota de bico virado
  const up = foot[1] < -4 ? Math.atan2(foot[1] - knee[1], foot[0] - knee[0]) - f * Math.PI / 2 : 0;
  ctx.save(); ctx.translate(foot[0], Math.min(foot[1], -1)); ctx.rotate(up); ctx.scale(f * s, s);
  yngDFill(ctx, [[-9, -15], [-11, -3], [-6, 1], [16, 1], [23, -5], [26, -12], [21, -10], [15, -6], [5, -13]], back ? '#4a2618' : '#5e3020', YNG_INK, 1.8);
  ctx.strokeStyle = 'rgba(208,138,98,0.5)'; ctx.lineWidth = 1; poly(ctx, [[-8, -12], [4, -11]]); ctx.stroke();
  ctx.strokeStyle = YNG_INK; ctx.lineWidth = 1; poly(ctx, [[-7, -5], [14, -3]]); ctx.stroke();
  ctx.restore();
}

// ---------- o tronco: túnica, colete de lamelas, gola e faixa de cinábrio ----------
// o contorno do colete (o tronco e o contorno de silhueta usam o mesmo)
function yngDTorsoPts(S, fr) {
  const s = S.R.s, T = fr.T, tw = S.R.tw * 1.14, ka = fr.fa;
  const at = (a, b) => [S.hip[0] + fr.ux * a + fr.nx * b * ka, S.hip[1] + fr.uy * a + fr.ny * b * ka];
  return [at(T * 1.02, -tw * 0.72), at(T * 0.94, -tw * 1.0), at(T * 0.66, -tw * 0.8), at(T * 0.26, -tw * 0.64), at(-12 * s, -tw * 0.7),
    at(-14 * s, tw * 0.64), at(T * 0.26, tw * 0.62), at(T * 0.66, tw * 0.76), at(T * 0.94, tw * 0.96), at(T * 1.02, tw * 0.6)];
}
function yngDTorso(ctx, S, fr, ex, crack) {
  const s = S.R.s, T = fr.T, tw = S.R.tw * 1.14, ka = fr.fa;
  const at = (a, b) => [S.hip[0] + fr.ux * a + fr.nx * b * ka, S.hip[1] + fr.uy * a + fr.ny * b * ka];
  const body = yngDTorsoPts(S, fr);
  yngDFill(ctx, body, YNG_C.clay, null);
  ctx.save(); poly(ctx, body); ctx.closePath(); ctx.clip();
  // as lamelas: fileiras de plaquinhas com rebite de bronze, a de baixo por cima da de cima
  const rows = 5, cols = 6;
  for (let r = 0; r < rows; r++) {
    const a0 = lerp(T * 0.9, T * 0.18, r / rows), a1 = lerp(T * 0.9, T * 0.18, (r + 1) / rows) - 2 * s;
    for (let c = 0; c < cols; c++) {
      const b0 = lerp(-tw * 0.9, tw * 0.9, c / cols) + (r % 2 ? tw * 0.15 : 0), b1 = b0 + tw * 1.8 / cols + 1.2 * s;
      const q = [at(a0 + 1.5 * s, b0), at(a0 + 1.5 * s, b1), at(a1, b1), at(a1, b0)];
      yngDFill(ctx, q, (r + c) % 3 === 0 ? YNG_C.clayHi : (r + c) % 3 === 1 ? YNG_C.clay : '#b8694a', YNG_INK, 1.1);
      const rv = at(a0 - 1 * s, (b0 + b1) / 2);
      ctx.fillStyle = YNG_C.bronze; circle(ctx, rv[0], rv[1], 1.5 * s); ctx.fill();
    }
  }
  // o friso de púrpura Han na borda do colete (lascado: tracejado)
  ctx.setLineDash([6 * s, 3 * s]); ctx.strokeStyle = YNG_C.purple; ctx.lineWidth = 3 * s;
  poly(ctx, [at(T * 0.18, -tw * 0.9), at(T * 0.18, tw * 0.9)]); ctx.stroke();
  poly(ctx, [at(T * 0.9, -tw * 0.9), at(T * 0.9, tw * 0.9)]); ctx.stroke();
  ctx.setLineDash([]);
  // a sombra das costas e a poeira
  yngDFill(ctx, [at(T * 1.02, -tw * 0.72), at(T * 0.94, -tw * 1.0), at(T * 0.26, -tw * 0.7), at(-14 * s, -tw * 0.78), at(-14 * s, -tw * 0.3), at(T * 0.9, -tw * 0.42)], 'rgba(26,15,10,0.3)', null);
  yngDDust(ctx, at(T * 0.55, tw * 0.2), 9 * s, Math.atan2(fr.uy, fr.ux));
  yngDDust(ctx, at(T * 0.3, -tw * 0.35), 7 * s, 0.4);
  // rachaduras do tronco (só desenho): pela vida que falta
  if (crack) yngDCracks(ctx, at(T * 0.15, tw * 0.1), at(T * 0.95, -tw * 0.1), tw * 0.8, crack, ex.ember, 3);
  ctx.restore();
  yngDFill(ctx, body, null, YNG_INK, 2.4);
  yngDThread(ctx, [at(T * 0.98, -tw * 0.74), at(T * 0.9, -tw * 0.95), at(T * 0.62, -tw * 0.76)], 0.5 + ex.glow * 0.3);
  // a faixa de cinábrio na cintura, com a fivela de bronze
  const band = [at(14 * s, -tw * 0.68), at(14 * s, tw * 0.64), at(-4 * s, tw * 0.66), at(-4 * s, -tw * 0.72)];
  yngDFill(ctx, band, YNG_C.cinnabar, YNG_INK, 2);
  yngDFill(ctx, [at(4 * s, -tw * 0.7), at(4 * s, tw * 0.65), at(-4 * s, tw * 0.66), at(-4 * s, -tw * 0.72)], 'rgba(110,30,22,0.6)', null);
  const bk = at(5 * s, tw * 0.3);
  yngDFill(ctx, [[bk[0] - 4 * s, bk[1] - 5 * s], [bk[0] + 4 * s, bk[1] - 5 * s], [bk[0] + 4 * s, bk[1] + 5 * s], [bk[0] - 4 * s, bk[1] + 5 * s]], YNG_C.bronze, YNG_INK, 1.4);
  // a gola de cinábrio (o lenço enrolado no pescoço)
  const gola = [at(T * 1.06, -tw * 0.46), at(T * 1.08, tw * 0.44), at(T * 0.9, tw * 0.5), at(T * 0.88, -tw * 0.5)];
  yngDFill(ctx, gola, YNG_C.cinnabar, YNG_INK, 2);
  ctx.strokeStyle = 'rgba(255,200,170,0.35)'; ctx.lineWidth = 1.2; poly(ctx, [at(T * 1.0, -tw * 0.3), at(T * 1.01, tw * 0.3)]); ctx.stroke();
  // o lascado da tinta: a gola mostra o barro por baixo
  yngDFill(ctx, [at(T * 0.98, tw * 0.1), at(T * 1.02, tw * 0.22), at(T * 0.94, tw * 0.3)], YNG_C.clay, null);
}
// a ombreira de placas: três lamelas descendo pelo alto do braço, a partir do ombro, que balançam
function yngDPauldron(ctx, S, fr, elbow, swing, s, back) {
  const sh = S.sh, f = fr.f;
  let ax = elbow[0] - sh[0], ay = elbow[1] - sh[1];
  const L = Math.hypot(ax, ay) || 1; ax /= L; ay /= L;
  // a ombreira cai pelo lado de fora do braço, um pouco para trás (gira com o balanço)
  const sw = swing * 0.35, c = Math.cos(sw), sn = Math.sin(sw), dx = ax * c - ay * sn, dy = ax * sn + ay * c, nx = -dy * f, ny = dx * f;
  for (let k = 2; k >= 0; k--) {
    const a0 = (-6 + k * 7) * s, a1 = a0 + 13 * s, w0 = (14 - k * 1.5) * s, w1 = (15.5 - k * 1.5) * s, o = -2 * s;
    const p = (a, b) => [sh[0] + dx * a + nx * (b + o), sh[1] + dy * a + ny * (b + o)];
    const q = [p(a0, -w0), p(a0, w0 * 0.8), p(a1, w1 * 0.85), p(a1 + 2 * s, 0), p(a1, -w1)];
    yngDFill(ctx, q, back ? (k % 2 ? YNG_C.clayDeep : '#7e4430') : (k % 2 ? YNG_C.clay : YNG_C.clayHi), YNG_INK, 1.7);
    if (k === 0) { ctx.strokeStyle = back ? '#3e2b60' : YNG_C.purple; ctx.lineWidth = 1.6 * s; poly(ctx, [p(a1 - 1.5 * s, -w1 * 0.9), p(a1 + 0.5 * s, 0), p(a1 - 1.5 * s, w1 * 0.8)]); ctx.stroke(); }
    const rv = p(a0 + 3.5 * s, 0);
    ctx.fillStyle = YNG_C.bronze; circle(ctx, rv[0], rv[1], 1.8 * s); ctx.fill();
    ctx.strokeStyle = YNG_INK; ctx.lineWidth = 0.8; circle(ctx, rv[0], rv[1], 1.8 * s); ctx.stroke();
  }
}

// ---------- o braço (preso ou solto): manga de cinábrio, cotovelo de bronze, antebraço de barro e o punho ----------
function yngDArm(ctx, start, elbow, wrist, fist, s, o) {
  const back = o.back, free = o.free;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  // a manga desbotada (cinábrio sobre o barro)
  const up = yngDRibbon([start, yngDMix(start, elbow, 0.5), elbow], 16 * s, 13 * s, 2 * s);
  yngDFill(ctx, up.outline, back ? '#6e2c22' : '#93402f', YNG_INK, 2);
  yngDFill(ctx, [yngDMix(up.L[0], up.R[0], 0.3), yngDMix(up.L[1], up.R[1], 0.5), yngDMix(up.L[1], up.R[1], 0.15)], back ? 'rgba(110,58,38,0.7)' : 'rgba(166,90,58,0.85)', null);
  if (!back) yngDThread(ctx, up.L, 0.4);
  // o antebraço de barro e o punho de malaquita (a pintura que sobrou)
  const fa = yngDRibbon([elbow, yngDMix(elbow, wrist, 0.5), wrist], 13 * s, 11 * s, 1.5 * s);
  yngDFill(ctx, fa.outline, back ? YNG_C.clayDeep : YNG_C.clay, YNG_INK, 2);
  const c0 = yngDMix(elbow, wrist, 0.72), c1 = yngDMix(elbow, wrist, 0.92), cw = yngDSide(elbow, wrist, 6.2 * s);
  yngDFill(ctx, [[c0[0] + cw[0], c0[1] + cw[1]], [c1[0] + cw[0], c1[1] + cw[1]], [c1[0] - cw[0], c1[1] - cw[1]], [c0[0] - cw[0], c0[1] - cw[1]]], back ? '#2f5c44' : YNG_C.malachite, YNG_INK, 1.4);
  if (!back) yngDThread(ctx, fa.L, 0.45);
  yngDCracks(ctx, elbow, wrist, 6 * s, o.crack, o.ember, o.set);
  yngDCracks(ctx, start, elbow, 7 * s, o.crack > 1 ? o.crack - 1 : 0, o.ember, o.set + 1);
  // o punho de barro: bloco arredondado com os nós dos dedos
  const ang = Math.atan2(fist[1] - wrist[1], fist[0] - wrist[0]), m = yngDMix(wrist, fist, 0.35);
  ctx.save(); ctx.translate(m[0], m[1]); ctx.rotate(ang); ctx.scale(s, s * (o.f || 1));
  yngDFill(ctx, [[-4, -6.5], [6, -7.5], [10, -4], [10.5, 3.5], [7, 7], [-4, 6.5], [-6, 0]], back ? YNG_C.clayDeep : YNG_C.clayHi, YNG_INK, 1.8);
  ctx.strokeStyle = 'rgba(26,15,10,0.7)'; ctx.lineWidth = 1;
  for (const y of [-3.5, 0, 3.5]) { ctx.beginPath(); ctx.moveTo(5, y); ctx.lineTo(9.5, y); ctx.stroke(); }
  yngDFill(ctx, [[-2, -7], [4, -9], [5, -6]], back ? YNG_C.clayDeep : YNG_C.clay, YNG_INK, 1.1);
  ctx.restore();
  yngDRing(ctx, elbow, 6 * s, Math.atan2(elbow[1] - start[1], elbow[0] - start[0]), s);
  // solto: a ponta do ombro é um anel de bronze com a brasa dentro (oco)
  if (free) yngDSocket(ctx, start, 6.5 * s, o.ember, o.t);
}

// ---------- a cabeça (presa ou solta): rosto sereno, bigode virado, cavanhaque, coque com fita ----------
function yngDHead(ctx, c, up, f, s, o) {
  const hr = 21 * s * 1.02, ux = up[0], uy = up[1], nx = -uy * f, ny = ux * f, rot = Math.atan2(uy, ux);
  const at = (a, b) => [c[0] + ux * a * hr + nx * b * hr, c[1] + uy * a * hr + ny * b * hr];
  // o crânio
  ctx.fillStyle = o.back ? YNG_C.clayDeep : YNG_C.clay;
  ctx.beginPath(); ctx.ellipse(c[0], c[1], hr * 1.04, hr * 0.96, rot, 0, TAU); ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.ellipse(c[0], c[1], hr * 1.04, hr * 0.96, rot, 0, TAU); ctx.clip();
  // o cabelo penteado para trás e preso: a calota escura do alto e de trás, com as linhas do penteado
  yngDFill(ctx, [at(1.3, -1.3), at(1.3, 0.75), at(0.62, 0.6), at(0.42, 0.18), at(0.2, -0.1), at(-0.35, -0.3), at(-0.7, -0.75), at(-1.2, -1.3)], YNG_C.hair, null);
  ctx.strokeStyle = YNG_C.hairHi; ctx.lineWidth = 1;
  for (const k of [0.2, 0.45, 0.7]) { const p = at(0.95 - k * 0.2, 0.6 - k * 0.3), q = at(0.2 - k * 0.6, -0.95); ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke(); }
  // a sombra embaixo e a luz do rosto
  yngDFill(ctx, [at(-1.2, -1.2), at(-0.55, -1.2), at(-0.6, 1.2), at(-1.2, 1.2)], 'rgba(26,15,10,0.22)', null);
  if (!o.back) { ctx.fillStyle = 'rgba(255,214,180,0.2)'; const q = at(0.2, 0.62); ctx.beginPath(); ctx.ellipse(q[0], q[1], hr * 0.3, hr * 0.18, rot, 0, TAU); ctx.fill(); }
  yngDDust(ctx, at(0.6, -0.2), 6 * s, rot);
  yngDCracks(ctx, at(-0.9, -0.1), at(0.9, 0.3), hr * 0.8, o.crack, o.ember, 2);
  ctx.restore();
  ctx.strokeStyle = YNG_INK; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.ellipse(c[0], c[1], hr * 1.04, hr * 0.96, rot, 0, TAU); ctx.stroke();
  yngDThread(ctx, [at(0.9, -0.6), at(0.4, -1.0), at(-0.3, -0.98)], 0.45);
  // o coque do lado direito (para trás, no alto) e o laço vermelho
  const bun = at(0.62, -0.68);
  ctx.fillStyle = YNG_C.hair; circle(ctx, bun[0], bun[1], hr * 0.36); ctx.fill();
  ctx.strokeStyle = YNG_INK; ctx.lineWidth = 1.8; circle(ctx, bun[0], bun[1], hr * 0.36); ctx.stroke();
  ctx.strokeStyle = YNG_C.hairHi; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(bun[0], bun[1], hr * 0.2, rot, rot + 2.4); ctx.stroke();
  // o laço vermelho na base do coque
  ctx.lineCap = 'round'; ctx.strokeStyle = YNG_INK; ctx.lineWidth = 6.4 * s; poly(ctx, [at(0.46, -0.5), at(0.36, -0.72)]); ctx.stroke();
  ctx.strokeStyle = YNG_C.silk; ctx.lineWidth = 4 * s; ctx.stroke();
  if (o.back) {
    // de costas: a nuca e a orelha de trás
    const ear = at(0.02, 0.4);
    ctx.fillStyle = YNG_C.clayDeep; ctx.beginPath(); ctx.ellipse(ear[0], ear[1], hr * 0.18, hr * 0.28, rot, 0, TAU); ctx.fill(); ctx.strokeStyle = YNG_INK; ctx.lineWidth = 1.4; ctx.stroke();
  } else yngDFace(ctx, at, hr, rot, s);
  if (o.free) yngDSocket(ctx, at(-0.98, 0), 7 * s, o.ember, o.t);
}
function yngDFace(ctx, at, hr, rot, s) {
  // a orelha
  const ear = at(0.02, -0.12);
  ctx.fillStyle = YNG_C.clay; ctx.beginPath(); ctx.ellipse(ear[0], ear[1], hr * 0.17, hr * 0.27, rot, 0, TAU); ctx.fill();
  ctx.strokeStyle = YNG_INK; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.strokeStyle = YNG_C.clayDeep; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(ear[0], ear[1], hr * 0.08, hr * 0.15, rot, -1, 2); ctx.stroke();
  // o olho amendoado, de pálpebra pesada (sereno) e a sobrancelha reta
  const eye = at(0.22, 0.6), ex = (a, b) => [eye[0] + (at(0, 1)[0] - at(0, 0)[0]) * a + (at(1, 0)[0] - at(0, 0)[0]) * b, eye[1] + (at(0, 1)[1] - at(0, 0)[1]) * a + (at(1, 0)[1] - at(0, 0)[1]) * b];
  yngDFill(ctx, [ex(-0.24, 0), ex(-0.04, 0.07), ex(0.2, 0.01), ex(0.02, -0.05)], '#efe0cc', YNG_INK, 1.3);
  ctx.fillStyle = YNG_INK; const iris = ex(0.04, 0.01); circle(ctx, iris[0], iris[1], hr * 0.065); ctx.fill();
  ctx.strokeStyle = YNG_INK; ctx.lineWidth = 2.4; poly(ctx, [ex(-0.26, 0.16), ex(0.2, 0.13)]); ctx.stroke();
  // o nariz reto
  ctx.lineWidth = 1.6; poly(ctx, [at(0.12, 0.92), at(-0.14, 1.08), at(-0.24, 0.96)]); ctx.stroke();
  // o bigode de pontas viradas para cima (os dois lados) e o cavanhaque curto
  ctx.strokeStyle = YNG_C.hair; ctx.lineWidth = 2.8 * s; ctx.lineCap = 'round';
  const m0 = at(-0.3, 0.98);
  ctx.beginPath(); ctx.moveTo(m0[0], m0[1]); ctx.quadraticCurveTo(at(-0.42, 0.78)[0], at(-0.42, 0.78)[1], at(-0.26, 0.6)[0], at(-0.26, 0.6)[1]); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(m0[0], m0[1]); ctx.quadraticCurveTo(at(-0.42, 1.08)[0], at(-0.42, 1.08)[1], at(-0.24, 1.14)[0], at(-0.24, 1.14)[1]); ctx.stroke();
  ctx.strokeStyle = YNG_INK; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(m0[0], m0[1]); ctx.lineTo(at(-0.36, 0.7)[0], at(-0.36, 0.7)[1]); ctx.stroke();
  yngDFill(ctx, [at(-0.64, 0.86), at(-0.64, 0.66), at(-0.92, 0.72)], YNG_C.hair, YNG_INK, 1);
  // a boca firme
  ctx.strokeStyle = YNG_INK; ctx.lineWidth = 1.3; poly(ctx, [at(-0.48, 0.74), at(-0.46, 0.94)]); ctx.stroke();
}
// o pescoço sem cabeça: o anel de bronze, a chama baixa do forno e a fumaça
function yngDNeckFire(ctx, S, fr, ex, s) {
  const n = S.neck, t = ex.t, f = Math.sign(S.face) || 1;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 3; i++) {
    const h = (16 + 6 * Math.sin(t * 0.4 + i * 2.1)) * s * (0.6 + ex.ember * 0.6), w = (7 - i * 1.5) * s, sway = Math.sin(t * 0.3 + i) * 3;
    const tip = [n[0] + fr.ux * h + sway, n[1] + fr.uy * h];
    ctx.fillStyle = i === 2 ? `rgba(255,236,180,${0.8 * ex.ember})` : `rgba(${i ? YNG_EMBER_RGB : YNG_EMBER_EDGE_RGB},${0.75 * ex.ember})`;
    ctx.beginPath(); ctx.moveTo(n[0] - fr.nx * w, n[1] - fr.ny * w); ctx.quadraticCurveTo(n[0] + fr.ux * h * 0.4 - fr.nx * w, n[1] + fr.uy * h * 0.4, tip[0], tip[1]);
    ctx.quadraticCurveTo(n[0] + fr.ux * h * 0.4 + fr.nx * w, n[1] + fr.uy * h * 0.4, n[0] + fr.nx * w, n[1] + fr.ny * w); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  // a fumaça de forno: três fiapos cinza que sobem e somem
  ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    const k = ((t * 0.012 + i / 3) % 1), y = n[1] - (20 + k * 60) * s, x = n[0] + Math.sin(t * 0.05 + i * 2) * 8 * s - f * k * 14 * s;
    ctx.strokeStyle = `rgba(120,110,100,${0.4 * (1 - k)})`; ctx.lineWidth = (5 + k * 8) * s;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 6 * s, y - 10 * s, x, y - 18 * s); ctx.stroke();
  }
  yngDSocket(ctx, n, 8 * s, ex.ember, t);
}

// ---------- o contorno de silhueta (atrás de tudo) ----------
// Terracota em fundo de terra (lava, necrópole) perde a borda de longe: atrás do corpo inteiro vai um contorno de tinta
// mais grosso que o de cada peça e, por fora dele, o fio de luz quente. Segue os ossos (pernas, braços presos, tronco,
// cabeça presa) e as duas abas da saia; a 30% do tamanho o boneco continua lendo como um bloco recortado.
const YNG_HALO_INK = 7, YNG_HALO_LIGHT = 12;
function yngDHaloPass(ctx, S, view, fr, w, style) {
  const ex = view.extra, V = view.yngV, cine = V && V.cine, s = S.R.s;
  ctx.strokeStyle = style; ctx.fillStyle = style; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const bone = (pts, width) => { ctx.lineWidth = width + w; poly(ctx, pts); ctx.stroke(); };
  for (const [k, f] of [[S.kB, S.fB], [S.kF, S.fF]]) { bone([S.hip, k], 26 * s); bone([k, [f[0], Math.min(f[1], -1) - 6 * s]], 18 * s); }
  ctx.lineWidth = w; poly(ctx, yngDTorsoPts(S, fr)); ctx.closePath(); ctx.fill(); ctx.stroke();
  for (const pc of [YNG_PC_B, YNG_PC_F]) {
    if (cine || (V && V.pc[pc])) continue;
    const e = pc === YNG_PC_F ? S.eF : S.eB, h = pc === YNG_PC_F ? S.hF : S.hB;
    bone([S.sh, e], 16 * s); bone([e, h], 14 * s);
  }
  if (!cine && !(V && V.pc[YNG_PC_H])) { ctx.lineWidth = w; ctx.beginPath(); ctx.ellipse(S.head[0], S.head[1], 22.3 * s, 20.6 * s, Math.atan2(S.head[1] - S.neck[1], S.head[0] - S.neck[0]), 0, TAU); ctx.fill(); ctx.stroke(); }
  for (const sk of ex.skirt) {
    if (!sk.ready) continue;
    const pts = [], A = [0, 0], B = [0, 0];
    for (let r = 0; r < YNG_SK_ROWS; r++) pts.push(sk.at(0, r, [0, 0]).slice());
    sk.at(0, YNG_SK_ROWS - 2, A); sk.at(0, YNG_SK_ROWS - 1, B); pts.push(yngDMix(A, B, 1.2));
    sk.at(YNG_SK_COLS - 1, YNG_SK_ROWS - 2, A); sk.at(YNG_SK_COLS - 1, YNG_SK_ROWS - 1, B); pts.push(yngDMix(A, B, 1.2));
    for (let r = YNG_SK_ROWS - 1; r >= 0; r--) pts.push(sk.at(YNG_SK_COLS - 1, r, [0, 0]).slice());
    const sx = view.shakeX || 0;
    for (const p of pts) p[0] += sx;
    ctx.lineWidth = w; poly(ctx, pts); ctx.closePath(); ctx.fill(); ctx.stroke();
  }
}
function yngDHalo(ctx, S, view, vis) {
  if (!view.extra || vis < 0.05) return;
  const fr = yngDFrame(S);
  ctx.save(); ctx.globalAlpha *= vis;
  yngDHaloPass(ctx, S, view, fr, YNG_HALO_LIGHT, 'rgba(255,224,184,0.45)');
  yngDHaloPass(ctx, S, view, fr, YNG_HALO_INK, YNG_INK);
  ctx.restore();
}

// ---------- a saia de placas: lamelas em cima da malha da aba (draw-yong-rig.js) ----------
function yngDSkirt(ctx, view, flap, vis) {
  if (!flap || !flap.ready) return;
  const sx = view.shakeX || 0, back = flap.side < 0, A = [0, 0], B = [0, 0], C = [0, 0], D = [0, 0];
  const at = (c, r, o) => { flap.at(c, r, o); o[0] += sx; return o; };
  ctx.save(); ctx.globalAlpha *= vis; ctx.lineJoin = 'round';
  for (let r = 0; r < YNG_SK_ROWS - 1; r++) {
    for (let c = 0; c < YNG_SK_COLS - 1; c++) {
      at(c, r, A); at(c + 1, r, B); at(c + 1, r + 1, C); at(c, r + 1, D);
      // a placa desce um pouco além da fileira de baixo e passa um pouco das vizinhas (as lamelas se sobrepõem)
      const A2 = yngDMix(B, A, 1.1), B2 = yngDMix(A, B, 1.1), C2 = yngDMix(D, C, 1.1), D2 = yngDMix(C, D, 1.1);
      const q = [A2, B2, yngDMix(B2, C2, 1.2), yngDMix(A2, D2, 1.2)];
      const fill = back ? ((r + c) % 2 ? YNG_C.clayDeep : '#7e4430') : ((r + c) % 2 ? YNG_C.clay : YNG_C.clayHi);
      yngDFill(ctx, q, fill, YNG_INK, 1.5);
      if (!back) { ctx.strokeStyle = `rgba(${YNG_THREAD_RGB},0.4)`; ctx.lineWidth = 1; poly(ctx, [yngDMix(A, B, 0.12), yngDMix(A, B, 0.88)]); ctx.stroke(); }
      const top = yngDMix(A, B, 0.5), rv = yngDMix(top, yngDMix(D, C, 0.5), 0.22);
      ctx.fillStyle = YNG_C.bronze; circle(ctx, rv[0], rv[1], 1.7); ctx.fill();
    }
  }
  // o friso púrpura na barra da última fileira
  const bar = [];
  for (let c = 0; c < YNG_SK_COLS; c++) { at(c, YNG_SK_ROWS - 2, A); at(c, YNG_SK_ROWS - 1, D); bar.push(yngDMix(A, D, 1.08)); }
  if (!back) { ctx.strokeStyle = YNG_C.purple; ctx.lineWidth = 2.6; ctx.lineCap = 'round'; poly(ctx, bar); ctx.stroke(); }
  ctx.restore();
}

// ---------- o cordão de seda do encaixe até a peça solta ----------
function yngDCord(ctx, a, b, k, t, s) {
  const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy);
  if (d < 6) return;
  // solto: folga que cai (o cordão desenrola); voltando: reto, esticado, vibrando
  const sag = (1 - k) * Math.min(70, 20 + d * 0.18), vib = k * Math.sin(t * 1.7) * 2.5;
  const nx = -dy / d, ny = dx / d, m = [(a[0] + b[0]) / 2 + nx * vib, (a[1] + b[1]) / 2 + sag + ny * vib];
  ctx.save(); ctx.lineCap = 'round'; ctx.globalAlpha *= clamp(1.25 - d / 700, 0.35, 1);
  ctx.strokeStyle = YNG_INK; ctx.lineWidth = 2.8 * s; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(m[0], m[1], b[0], b[1]); ctx.stroke();
  ctx.strokeStyle = YNG_C.silk; ctx.lineWidth = 1.6 * s; ctx.stroke();
  ctx.restore();
}
// a fita vermelha do coque (física em draw-yong-rig.js)
function yngDRibbonTail(ctx, ex, s, vis) {
  const R = ex.rib;
  if (!R.ready) return;
  const pts = catmullPts(R.pts.map(p => [p[0], p[1]]), 2), rb = yngDRibbon(pts, 6 * s, 3 * s);
  ctx.save(); ctx.globalAlpha *= vis;
  yngDFill(ctx, rb.outline, YNG_C.silk, YNG_INK, 1.4);
  ctx.strokeStyle = 'rgba(255,170,160,0.5)'; ctx.lineWidth = 1; poly(ctx, rb.L); ctx.stroke();
  ctx.restore();
}

// a vida que falta racha o tronco (só desenho)
const yngDTorsoCrack = F => (!F.hpMax ? 0 : F.hp / F.hpMax < 0.25 ? 3 : F.hp / F.hpMax < 0.5 ? 2 : F.hp / F.hpMax < 0.75 ? 1 : 0);
const yngDCrackOf = (F, pc) => (F.yngCrack ? F.yngCrack[pc] : 0);
// pontos do braço preso (do esqueleto) ou solto (yngViewPieces)
function yngDArmPts(view, S, pc) {
  const P = view.yngV && view.yngV.pc[pc];
  if (P) return P;
  const f = pc === YNG_PC_F;
  const e = f ? S.eF : S.eB, h = f ? S.hF : S.hB, fist = f ? S.fistF : S.fistB;
  return { free: 0, start: S.sh, elbow: e, wrist: h, fist: fist || [h[0] + (h[0] - e[0]) * 0.3, h[1] + (h[1] - e[1]) * 0.3] };
}

// uma peça solta (de onde a física a deixou) e o cordão de seda do encaixe até ela
function yngDLoosePiece(ctx, S, view, ex, pc, s, f) {
  const P = view.yngV.pc[pc], F = ex.F;
  if (!P) return;
  const sock = pc === YNG_PC_H ? S.neck : S.sh, end = pc === YNG_PC_H ? [P.head[0] - P.up[0] * 21 * s, P.head[1] - P.up[1] * 21 * s] : P.start;
  if (P.src === 'sim') yngDCord(ctx, sock, end, ex.cord[pc].k, ex.t, s);
  if (pc === YNG_PC_H) yngDHead(ctx, P.head, P.up, f, s, { back: false, crack: yngDCrackOf(F, pc), ember: ex.ember, free: 1, t: ex.t });
  else yngDArm(ctx, P.start, P.elbow, P.wrist, P.fist, s, { back: pc === YNG_PC_B, crack: yngDCrackOf(F, pc), ember: ex.ember, free: 1, set: pc, t: ex.t, f: Math.sign(P.fist[0] - P.start[0]) || f });
}

Object.assign(YNG_DEF.look, {
  attach: yngLookAttach,
  // atrás do corpo: a saia de trás, a fita do coque e o braço de trás solto com o cordão (do lado de lá do tronco)
  drawBack(ctx, S, view) {
    const vis = S.P[PX.vis], ex = view.extra, V = view.yngV;
    if (!ex) return;
    yngDHalo(ctx, S, view, vis);
    yngDSkirt(ctx, view, ex.skirt[1], vis);
    if (!(V && V.cine)) yngDRibbonTail(ctx, ex, S.R.s, vis);
    if (V && !V.cine && ex.F) { ctx.save(); ctx.globalAlpha = vis; yngDLoosePiece(ctx, S, view, ex, YNG_PC_B, 1.05, yngDFrame(S).f); ctx.restore(); }
  },
  // o corpo: o braço de trás, as pernas, o tronco com as ombreiras e a cabeça (ou a brasa no pescoço)
  drawBody(ctx, S, view) {
    const vis = S.P[PX.vis], ex = view.extra, F = ex && ex.F;
    if (!ex || !F) return;
    const s = 1.05, fr = yngDFrame(S), V = view.yngV, cine = V && V.cine, f = fr.f;
    ctx.save(); ctx.globalAlpha = vis;
    const armB = yngDArmPts(view, S, YNG_PC_B);
    if (!armB.free && !cine) yngDArm(ctx, S.sh, armB.elbow, armB.wrist, armB.fist, s, { back: true, crack: yngDCrackOf(F, YNG_PC_B), ember: ex.ember, set: 1, t: ex.t, f });
    if (!armB.free && !cine) yngDPauldron(ctx, S, fr, armB.elbow, ex.pld[1].a, s, true);
    yngDLeg(ctx, S, S.kB, S.fB, s, true);
    yngDLeg(ctx, S, S.kF, S.fF, s, false);
    yngDTorso(ctx, S, fr, ex, yngDTorsoCrack(F));
    const headFree = (V && V.pc[YNG_PC_H]) || cine;
    if (headFree) yngDNeckFire(ctx, S, fr, ex, s);
    else {
      // o pescoço grosso de barro e a cabeça
      const hc = S.head, nk = S.neck;
      const nb = yngDMix(nk, S.hip, 0.12);
      ctx.lineCap = 'round'; ctx.strokeStyle = YNG_INK; ctx.lineWidth = 19 * s; poly(ctx, [nb, yngDMix(nk, hc, 0.55)]); ctx.stroke();
      ctx.strokeStyle = YNG_C.clayDeep; ctx.lineWidth = 15 * s; ctx.stroke();
      ctx.strokeStyle = 'rgba(208,138,98,0.6)'; ctx.lineWidth = 4 * s; poly(ctx, [yngDMix(nb, nk, 0.6), yngDMix(nk, hc, 0.4)]); ctx.stroke();
      yngDRing(ctx, yngDMix(nk, hc, 0.25), 6 * s, Math.atan2(hc[1] - nk[1], hc[0] - nk[0]), s);
      const ux = hc[0] - nk[0], uy = hc[1] - nk[1], d = Math.hypot(ux, uy) || 1;
      yngDHead(ctx, hc, [ux / d, uy / d], f, s, { back: yngDBack(S), crack: yngDCrackOf(F, YNG_PC_H), ember: ex.ember, free: 0, t: ex.t });
    }
    // o encaixe vazio do braço de trás
    if (armB.free || cine) yngDSocket(ctx, S.sh, 7 * s, ex.ember, ex.t);
    ctx.restore();
  },
  // na frente: o braço da frente, a ombreira da frente, a saia da frente; por cima de tudo, o braço da frente e a cabeça
  // soltos com os cordões
  drawFront(ctx, S, view) {
    const vis = S.P[PX.vis], ex = view.extra, F = ex && ex.F;
    if (!ex || !F) return;
    const s = 1.05, fr = yngDFrame(S), V = view.yngV, cine = V && V.cine, f = fr.f;
    ctx.save(); ctx.globalAlpha = vis;
    yngDSkirt(ctx, view, ex.skirt[0], 1);
    const armF = yngDArmPts(view, S, YNG_PC_F);
    if (!armF.free && !cine) yngDArm(ctx, S.sh, armF.elbow, armF.wrist, armF.fist, s, { back: false, crack: yngDCrackOf(F, YNG_PC_F), ember: ex.ember, set: 0, t: ex.t, f });
    else yngDSocket(ctx, S.sh, 7 * s, ex.ember, ex.t);
    if (!armF.free && !cine) yngDPauldron(ctx, S, fr, armF.elbow, ex.pld[0].a, s, false);
    // o braço da frente e a cabeça soltos, com o cordão (o de trás fica no drawBack)
    if (V && !cine) {
      yngDLoosePiece(ctx, S, view, ex, YNG_PC_F, s, f);
      yngDLoosePiece(ctx, S, view, ex, YNG_PC_H, s, f);
      if (V.pc[YNG_PC_H]) yngDRibbonTail(ctx, ex, s, 1);
    }
    ctx.restore();
  },
});
