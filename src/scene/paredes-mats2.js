// Paredes vivas: materiais de construção leve (madeira, bambu, metal, vidro, papel). Só apresentação.
// Mesmas coordenadas de src/scene/paredes-mats.js: u = 0 na face, u > 0 para fora da arena, y = 0 no chão.
'use strict';

// veio de madeira: linha ondulada de baixo para cima
function parGrain(c, rr, u, y0, y1, amp, col, a, w = 1) {
  c.strokeStyle = parRgb(col, a); c.lineWidth = w;
  const ph = rr() * TAU, f = 0.012 + rr() * 0.01;
  c.beginPath(); c.moveTo(u, y0);
  for (let y = y0; y >= y1; y -= 14) c.lineTo(u + Math.sin(y * f + ph) * amp, y);
  c.stroke();
}

// lascas de madeira nova (farpas) na borda de um buraco: dentes claros entrando no vão
function parSplinters(c, rr, pts, P, n) {
  c.fillStyle = parRgb(P.fresh); c.strokeStyle = parRgb(P.line, 0.8); c.lineWidth = 1;
  for (let i = 0; i < n; i++) {
    const a = pts[(rr() * pts.length) | 0], b = pts[(rr() * pts.length) | 0];
    const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, cx = (a[0] + b[0] + mx) / 3, cy = (a[1] + b[1] + my) / 3;
    const tip = [a[0] + (cx - a[0]) * (0.8 + rr() * 0.8), a[1] + (cy - a[1]) * (0.8 + rr() * 0.8)];
    parPoly(c, [a, tip, [a[0] + (b[0] - a[0]) * 0.25, a[1] + (b[1] - a[1]) * 0.25]]); c.fill(); c.stroke();
  }
}

// rasgo em forma de lente ao longo de uma direção (fenda de madeira, bambu aberto, papel)
function parLens(u, y, len, wid, ang = -Math.PI / 2, rr = Math.random) {
  const pts = [], n = 8, ca = Math.cos(ang), sa = Math.sin(ang);
  for (let i = 0; i <= n; i++) { const t = i / n, w = Math.sin(t * Math.PI) * wid * (0.7 + rr() * 0.6); pts.push([u + ca * (t - 0.5) * len - sa * w, y + sa * (t - 0.5) * len + ca * w]); }
  for (let i = n - 1; i > 0; i--) { const t = i / n, w = Math.sin(t * Math.PI) * wid * (0.5 + rr() * 0.6); pts.push([u + ca * (t - 0.5) * len + sa * w, y + sa * (t - 0.5) * len - ca * w]); }
  return pts;
}

function parMarkSplit(rr, u, y, k) {
  const rays = [];
  for (let i = 0; i < 3; i++) rays.push(parCrackPts(rr, u + (rr() - 0.5) * 6, y, -Math.PI / 2 + (rr() - 0.5) * 0.3 + (i === 2 ? Math.PI : 0), (16 + rr() * 22) * k, 0.25));
  return { type: 'split', pit: parLens(u, y, 14 * k, 3.5 * k, -Math.PI / 2, rr), rays };
}

// ---------------------------------------------------------------- madeira (tábuas, vigas e pilar sobre base de pedra)
defineParede('wood', {
  tone: [132, 92, 60], blend: 0.22, opts: ['lacquer', 'plinth', 'planks'], // planks: 'h' = tábuas deitadas (casco), só no dano
  sound: 'prpBreakWood',
  palette(P, st, o) {
    P.post = o.lacquer || parMix(P.face, PAR_INK, 0.3);
    P.beam = parMix(P.face, PAR_INK, 0.38);
    P.grain = parMix(P.face, PAR_INK, 0.5);
    P.fresh = parMix([226, 196, 150], P.face, 0.2);
    P.stone = parMix([150, 148, 142], st.ink, 0.4);
    P.side = parMix(P.post, PAR_INK, 0.25);
    P.dust = parMix(P.fresh, [200, 190, 170], 0.3);
    return P;
  },
  layout(K) {
    const rr = K.rr(1);
    K.post = 17;
    K.planks = [];
    for (let u = K.post; u < PAR_FACE_U; ) { const w = 24 + rr() * 9; K.planks.push({ u0: u, u1: u + w, t: rr(), knot: rr() < 0.5 ? -60 - rr() * 420 : null }); u += w; }
    K.beams = [{ y: -66, h: 22 }, { y: -428, h: 22 }, { y: -790, h: 20 }];
  },
  paint(c, K) {
    const P = K.P, T = K.T, R = PAR_RISE, rr = K.rr(2);
    // face de dentro: o lado do pilar, com veio
    parSidePath(c, K); c.fillStyle = parRgb(P.side); c.fill();
    c.save(); parSidePath(c, K); c.clip();
    for (const f of [0.25, 0.5, 0.78]) parGrain(c, rr, -T * f, 0, PAR_TOP - 20, 1.2, PAR_INK, 0.22);
    c.restore();
    c.save(); parFaceClip(c);
    // tábuas
    for (const p of K.planks) {
      c.fillStyle = parRgb(parMix(P.face, p.t < 0.5 ? P.lo : P.hi, Math.abs(p.t - 0.5) * 0.5));
      c.fillRect(p.u0, PAR_TOP, p.u1 - p.u0, -PAR_TOP);
      for (let k = 0; k < 4; k++) parGrain(c, rr, p.u0 + 4 + rr() * (p.u1 - p.u0 - 8), 0, PAR_TOP, 1.6, P.grain, 0.3);
      if (p.knot !== null) {
        const ku = p.u0 + (p.u1 - p.u0) * (0.3 + rr() * 0.4);
        c.fillStyle = parRgb(P.grain, 0.75); c.beginPath(); c.ellipse(ku, p.knot, 3, 6, 0, 0, TAU); c.fill();
        c.strokeStyle = parRgb(P.grain, 0.45); c.lineWidth = 1; c.beginPath(); c.ellipse(ku, p.knot, 5.5, 10, 0, 0, TAU); c.stroke();
      }
      c.strokeStyle = parRgb(P.line, 0.78); c.lineWidth = 2; c.beginPath(); c.moveTo(p.u0, 0); c.lineTo(p.u0, PAR_TOP); c.stroke();
      c.strokeStyle = parRgb(P.hi, 0.4); c.lineWidth = 1.2; c.beginPath(); c.moveTo(p.u0 + 2, 0); c.lineTo(p.u0 + 2, PAR_TOP); c.stroke();
    }
    // vigas: sombra nas tábuas embaixo, bisel e cavilhas
    for (const b of K.beams) {
      const g = c.createLinearGradient(0, b.y, 0, b.y + 14);
      g.addColorStop(0, parRgb(PAR_INK, 0.38)); g.addColorStop(1, parRgb(PAR_INK, 0));
      c.fillStyle = g; c.fillRect(K.post, b.y, PAR_FACE_U, 14);
      parBevel(c, K.post - 2, b.y - b.h, PAR_FACE_U + 8, b.y, P.beam, P, { cut: 0, w: 1.6, inkA: 0.75 });
      c.strokeStyle = parRgb(P.grain, 0.35); c.lineWidth = 1;
      for (let k = 0; k < 2; k++) { const y = b.y - b.h * (0.35 + k * 0.3); c.beginPath(); c.moveTo(K.post, y); c.bezierCurveTo(60, y - 2, 100, y + 2, PAR_FACE_U, y); c.stroke(); }
      for (const p of K.planks) {
        c.fillStyle = parRgb(PAR_INK, 0.7); c.beginPath(); c.arc((p.u0 + p.u1) / 2, b.y - b.h / 2, 1.8, 0, TAU); c.fill();
        c.fillStyle = parRgb(P.hi, 0.5); c.beginPath(); c.arc((p.u0 + p.u1) / 2 - 0.6, b.y - b.h / 2 - 0.6, 0.8, 0, TAU); c.fill();
      }
    }
    // pilar da quina
    const g = c.createLinearGradient(0, 0, K.post, 0);
    g.addColorStop(0, parRgb(parMix(P.post, P.hi, 0.35))); g.addColorStop(0.3, parRgb(P.post)); g.addColorStop(1, parRgb(parMix(P.post, PAR_INK, 0.3)));
    c.fillStyle = g; c.fillRect(0, PAR_TOP, K.post, -PAR_TOP);
    for (const f of [0.35, 0.7]) parGrain(c, rr, K.post * f, 0, PAR_TOP, 0.8, PAR_INK, 0.2);
    c.strokeStyle = parRgb(P.line, 0.85); c.lineWidth = 2.2; c.beginPath(); c.moveTo(K.post, 0); c.lineTo(K.post, PAR_TOP); c.stroke();
    c.restore();
    parShade(c, K);
    parEdges(c, K);
    // base de pedra do pilar (柱础): pega a face de dentro e a face
    if (K.o.plinth !== false) {
      const h = 20, top = -h;
      parPoly(c, [[-T - 3, -T * R + 1], [-T - 3, top - T * R], [0, top - 1], [K.post + 5, top - 1], [K.post + 5, 1], [0, 1]]);
      c.fillStyle = parRgb(P.stone); c.fill();
      parPoly(c, [[-T - 3, -T * R + 1], [-T - 3, top - T * R], [0, top - 1], [0, 1]]);
      c.fillStyle = parRgb(parMix(P.stone, PAR_INK, 0.25)); c.fill();
      c.strokeStyle = parRgb(P.hi, 0.6); c.lineWidth = 1.4; c.beginPath(); c.moveTo(-T - 2, top - T * R + 1.5); c.lineTo(0, top + 0.5); c.lineTo(K.post + 4, top + 0.5); c.stroke();
      c.strokeStyle = parRgb(P.line, 0.9); c.lineWidth = 2.4;
      parPoly(c, [[-T - 3, -T * R + 1], [-T - 3, top - T * R], [0, top - 1], [K.post + 5, top - 1], [K.post + 5, 1], [0, 1]]); c.stroke();
    }
  },
  damage(c, K, n) {
    if (K.o.planks === 'h') { parWoodDamageH(c, K, n); return; }
    const P = K.P, T = K.T, r1 = K.rr(11);
    // fendas ao longo do veio e uma tábua trincada em V, com farpas levantando
    const splits = [];
    for (let i = 0; i < 4; i++) { const p = K.planks[i % Math.min(3, K.planks.length)]; splits.push({ pts: parCrackPts(r1, p.u0 + 5 + r1() * (p.u1 - p.u0 - 10), -150 - r1() * 120, -Math.PI / 2 + (r1() - 0.5) * 0.12, 60 + r1() * 70, 0.18), w: 2 }); }
    splits.push({ pts: parCrackPts(r1, K.post * 0.5, -150, -Math.PI / 2, 90, 0.2), w: 2.2 });
    parCracks(c, splits, P);
    const v = parLens(K.planks[0].u0 + 12, -205, 46, 5, -Math.PI / 2 + 0.08, r1);
    parHole(c, v, P, { w: 1.8, lip: P.fresh });
    parSplinters(c, r1, v, P, 4);
    // arranhões de madeira nova
    c.strokeStyle = parRgb(P.fresh, 0.55); c.lineWidth = 1.2;
    for (let i = 0; i < 6; i++) { const u = 22 + r1() * 50, y = -170 - r1() * 80; c.beginPath(); c.moveTo(u, y); c.lineTo(u + 9 + r1() * 8, y - 4 - r1() * 6); c.stroke(); }
    if (n < 2) return;
    const r2 = K.rr(23);
    // tábua quebrada: buraco com dentes de farpa; a vizinha rachada; a viga de baixo trincada
    const p = K.planks[1] || K.planks[0];
    const hole = [[p.u0 - 1, -170], [p.u0 + 6, -162], [p.u0 + 13, -174], [p.u1 - 4, -166], [p.u1 + 1, -178], [p.u1 + 1, -246], [p.u1 - 7, -236], [p.u0 + 12, -252], [p.u0 + 4, -238], [p.u0 - 1, -244]];
    parHole(c, hole, P, { w: 2.6, lip: P.fresh });
    c.fillStyle = parRgb(parMix(P.deep, P.beam, 0.4)); c.fillRect(p.u0 + 2, -222, p.u1 - p.u0 - 4, 9);
    parSplinters(c, r2, hole, P, 7);
    parCracks(c, [
      { pts: parCrackPts(r2, (K.planks[2] || p).u0 + 9, -120, -Math.PI / 2, 180, 0.15), w: 2.4 },
      { pts: parCrackPts(r2, K.post + 2, -78, 0.05, 70, 0.3), w: 2 },
      { pts: parCrackPts(r2, 0, -300, Math.PI + 0.45, T * 1.1), w: 2.2 },
    ], P);
    // farpas e lascas no chão
    c.strokeStyle = parRgb(P.fresh); c.lineWidth = 2.2; c.lineCap = 'round';
    for (let i = 0; i < 9; i++) { const u = -T - 34 + r2() * 90, L = 6 + r2() * 12, a = (r2() - 0.5) * 0.6; c.beginPath(); c.moveTo(u, -1.5); c.lineTo(u + Math.cos(a) * L, -1.5 + Math.sin(a) * L * 0.3); c.stroke(); }
    parRubble(c, r2, P, 5, -T - 30, 40, [P.face, P.beam]);
  },
  mark(rr, u, y, k) { return parMarkSplit(rr, u, y, k); },
  burst(x, y, dir, k, K) {
    const P = K.P;
    parBurst('STREAK', x, y, 9 * k, { dir, spread: 90, speed: 560 * k, size: 2.6, life: 0.7, drag: 1.2, grav: 1300, rgb: P.fresh });
    parBurst('DEBRIS', x, y, 5 * k, { dir, spread: 90, speed: 420 * k, size: 3.4, life: 1.2, drag: 0.5, grav: 1500, vr: 16, rgb: P.face });
    parBurst('DUST', x, y, 6 * k, { dir, spread: 120, speed: 200, size: 15, life: 0.8, alpha: 0.3, grow: 1.6, drag: 3, rgb: P.dust });
    parDebris3d(K, 'plank', x, y, 4 * k, { dir, spread: 80, speed: 480, size: 9, life: 1.5, colors: [parHex(P.face), parHex(P.fresh)] });
  },
});

// dano de tábuas deitadas (casco de barco): as fendas correm na horizontal e a tábua quebra em faixa
function parWoodDamageH(c, K, n) {
  const P = K.P, T = K.T, r1 = K.rr(11);
  const splits = [];
  for (let i = 0; i < 4; i++) splits.push({ pts: parCrackPts(r1, 3 + r1() * 30, -150 - r1() * 130, (r1() - 0.5) * 0.14, 60 + r1() * 60, 0.16), w: 2 });
  parCracks(c, splits, P);
  const v = parLens(38, -206, 54, 5, (r1() - 0.5) * 0.1, r1);
  parHole(c, v, P, { w: 1.8, lip: P.fresh });
  parSplinters(c, r1, v, P, 4);
  c.strokeStyle = parRgb(P.fresh, 0.55); c.lineWidth = 1.2;
  for (let i = 0; i < 6; i++) { const u = 8 + r1() * 60, y = -170 - r1() * 80; c.beginPath(); c.moveTo(u, y); c.lineTo(u + 10 + r1() * 8, y - 2 - r1() * 4); c.stroke(); }
  if (n < 2) return;
  const r2 = K.rr(23);
  // a tábua quebrada deixa um vão com dentes de farpa; a costela de dentro aparece
  const hole = [[0, -192], [14, -188], [22, -196], [40, -189], [58, -195], [72, -190], [70, -206], [74, -224], [56, -219], [40, -226], [24, -220], [10, -227], [0, -222]];
  parHole(c, hole, P, { w: 2.6, lip: P.fresh });
  c.fillStyle = parRgb(parMix(P.deep, P.face, 0.35)); c.fillRect(34, -224, 9, 33);
  c.strokeStyle = parRgb(PAR_INK, 0.6); c.lineWidth = 1; c.strokeRect(34, -224, 9, 33);
  parSplinters(c, r2, hole, P, 8);
  parCracks(c, [
    { pts: parCrackPts(r2, 2, -150, 0.04, 120, 0.12), w: 2.2 },
    { pts: parCrackPts(r2, 2, -262, -0.05, 100, 0.12), w: 2.2 },
  ], P);
  c.strokeStyle = parRgb(P.fresh); c.lineWidth = 2.2; c.lineCap = 'round';
  for (let i = 0; i < 9; i++) { const u = -T - 34 + r2() * 90, L = 6 + r2() * 12, a = (r2() - 0.5) * 0.6; c.beginPath(); c.moveTo(u, -1.5); c.lineTo(u + Math.cos(a) * L, -1.5 + Math.sin(a) * L * 0.3); c.stroke(); }
}

// ---------------------------------------------------------------- bambu (colmos, nós e amarras)
defineParede('bamboo', {
  tone: [150, 158, 84], blend: 0.15, opts: [],
  T: 26,
  sound: 'prpBreakWood',
  palette(P, st) {
    P.aged = parMix([196, 170, 110], P.face, 0.3);
    P.fresh = parMix([236, 226, 170], P.face, 0.15);
    P.rope = parMix([120, 92, 62], st.ink, 0.2);
    P.gap = parMix(P.face, PAR_INK, 0.75);
    P.side = parMix(P.face, PAR_INK, 0.35);
    P.dust = parMix(P.fresh, [210, 210, 190], 0.3);
    return P;
  },
  layout(K) {
    const rr = K.rr(1);
    K.culms = [];
    for (let u = 0; u < PAR_FACE_U; ) {
      const w = 19 + rr() * 7, nodes = [];
      for (let y = -20 - rr() * 60; y > PAR_TOP; y -= 62 + rr() * 30) nodes.push(y);
      K.culms.push({ u0: u, u1: u + w, t: rr(), nodes });
      u += w + 1.6;
    }
    K.lash = [-70, -360, -655];
  },
  paint(c, K) {
    const P = K.P, T = K.T, R = PAR_RISE, rr = K.rr(2);
    const culm = (u0, u1, col, y0 = 0, y1 = PAR_TOP) => {
      const g = c.createLinearGradient(u0, 0, u1, 0);
      g.addColorStop(0, parRgb(parMix(col, PAR_INK, 0.35))); g.addColorStop(0.22, parRgb(parMix(col, PAR_WHITE, 0.32)));
      g.addColorStop(0.38, parRgb(col)); g.addColorStop(0.8, parRgb(parMix(col, PAR_INK, 0.12))); g.addColorStop(1, parRgb(parMix(col, PAR_INK, 0.45)));
      c.fillStyle = g; c.fillRect(u0, y1, u1 - u0, y0 - y1);
    };
    // face de dentro: a fileira de trás, à sombra
    parSidePath(c, K); c.fillStyle = parRgb(P.gap); c.fill();
    c.save(); parSidePath(c, K); c.clip();
    culm(-T * 0.98, -T * 0.5, parMix(P.side, P.face, 0.2), 0, PAR_TOP - T);
    culm(-T * 0.48, -1, P.side, 0, PAR_TOP - T);
    c.strokeStyle = parRgb(PAR_INK, 0.45); c.lineWidth = 1.4;
    for (let y = -40; y > PAR_TOP; y -= 74) parSideJoint(c, K, y);
    c.restore();
    c.save(); parFaceClip(c);
    c.fillStyle = parRgb(P.gap); c.fillRect(0, PAR_TOP, PAR_FACE_U + 4, -PAR_TOP);
    for (const k of K.culms) {
      const col = parMix(P.face, P.aged, k.t * 0.55);
      culm(k.u0, k.u1, col);
      c.strokeStyle = parRgb(PAR_INK, 0.1); c.lineWidth = 1;
      for (const f of [0.6, 0.72]) { c.beginPath(); c.moveTo(k.u0 + (k.u1 - k.u0) * f, 0); c.lineTo(k.u0 + (k.u1 - k.u0) * f, PAR_TOP); c.stroke(); }
      for (const y of k.nodes) {
        c.fillStyle = parRgb(parMix(col, PAR_INK, 0.22));
        c.beginPath(); c.ellipse((k.u0 + k.u1) / 2, y, (k.u1 - k.u0) / 2 + 1.2, 2.6, 0, 0, TAU); c.fill();
        c.strokeStyle = parRgb(P.line, 0.7); c.lineWidth = 1.5; c.beginPath(); c.moveTo(k.u0 - 0.5, y + 1); c.lineTo(k.u1 + 0.5, y + 1); c.stroke();
        c.strokeStyle = parRgb(parMix(col, PAR_WHITE, 0.5), 0.7); c.lineWidth = 1.2; c.beginPath(); c.moveTo(k.u0 + 2, y - 2.4); c.lineTo(k.u1 - 2, y - 2.4); c.stroke();
      }
      c.strokeStyle = parRgb(P.line, 0.55); c.lineWidth = 1.2; c.strokeRect(k.u0, PAR_TOP, k.u1 - k.u0, -PAR_TOP);
    }
    // amarras: vara deitada e voltas de corda em cada colmo
    for (const y of K.lash) {
      const g = c.createLinearGradient(0, y - 6, 0, y + 6);
      g.addColorStop(0, parRgb(parMix(P.aged, PAR_WHITE, 0.3))); g.addColorStop(0.5, parRgb(P.aged)); g.addColorStop(1, parRgb(parMix(P.aged, PAR_INK, 0.45)));
      c.fillStyle = parRgb(PAR_INK, 0.35); c.fillRect(0, y + 5, PAR_FACE_U + 4, 4);
      c.fillStyle = g; c.fillRect(0, y - 6, PAR_FACE_U + 4, 12);
      c.strokeStyle = parRgb(P.line, 0.8); c.lineWidth = 1.4; c.strokeRect(-1, y - 6, PAR_FACE_U + 6, 12);
      for (const k of K.culms) {
        const cu = k.u0 + 1;
        c.fillStyle = parRgb(P.rope);
        parPoly(c, [[cu - 1, y - 9], [cu + 5, y - 9], [cu + 7, y + 9], [cu + 1, y + 9]]); c.fill();
        c.strokeStyle = parRgb(PAR_INK, 0.6); c.lineWidth = 1;
        for (let j = -6; j <= 6; j += 4) { c.beginPath(); c.moveTo(cu - 1, y + j - 2); c.lineTo(cu + 7, y + j + 1); c.stroke(); }
      }
    }
    c.restore();
    parShade(c, K);
    parEdges(c, K);
  },
  damage(c, K, n) {
    const P = K.P, T = K.T, r1 = K.rr(11);
    // colmos rachados ao comprido (miolo claro na fenda) e um amassado com fibras soltas
    const cs = K.culms;
    for (let i = 0; i < 3; i++) {
      const k = cs[i % cs.length], u = k.u0 + (k.u1 - k.u0) * (0.4 + r1() * 0.3);
      const L = parLens(u, -190 - r1() * 70, 70 + r1() * 60, 2.2, -Math.PI / 2, r1);
      parHole(c, L, P, { w: 1.4, lip: P.fresh, fill: parMix(P.deep, P.fresh, 0.15) });
    }
    const d = cs[0];
    parHole(c, parBlob(r1, (d.u0 + d.u1) / 2, -206, 7, 7, 1.4, 0.5), P, { w: 1.6, lip: P.fresh });
    c.strokeStyle = parRgb(P.fresh, 0.85); c.lineWidth = 1.2;
    for (let i = 0; i < 9; i++) { const u = d.u0 + r1() * (d.u1 - d.u0), y = -206 + (r1() - 0.5) * 18; c.beginPath(); c.moveTo(u, y); c.lineTo(u + (r1() - 0.5) * 8, y + (r1() < 0.5 ? -1 : 1) * (8 + r1() * 10)); c.stroke(); }
    parCracks(c, [{ pts: parCrackPts(r1, 0, -206, Math.PI + 0.45, T * 1.1), w: 2 }], P);
    if (n < 2) return;
    const r2 = K.rr(23);
    // um colmo partido: vão escuro, pontas lascadas e a parte de cima torta
    const k = cs[1] || cs[0], u0 = k.u0, u1 = k.u1, y0 = -196, y1 = -238;
    parHole(c, [[u0, y0 + 4], [u0 + 5, y0 - 3], [u0 + 10, y0 + 2], [u1 - 6, y0 - 4], [u1, y0 + 3], [u1, y1 - 2], [u1 - 7, y1 + 6], [u0 + 9, y1 - 1], [u0 + 3, y1 + 6], [u0, y1]], P, { w: 2.2, lip: P.fresh });
    c.strokeStyle = parRgb(P.fresh); c.lineWidth = 1.6;
    for (let i = 0; i < 8; i++) { const u = u0 + 2 + r2() * (u1 - u0 - 4); c.beginPath(); c.moveTo(u, y0 - 1); c.lineTo(u + (r2() - 0.5) * 5, y0 - 8 - r2() * 8); c.stroke(); c.beginPath(); c.moveTo(u, y1 + 1); c.lineTo(u + (r2() - 0.5) * 5, y1 + 7 + r2() * 8); c.stroke(); }
    // o vizinho aberto de alto a baixo
    const k2 = cs[2] || cs[0];
    parHole(c, parLens((k2.u0 + k2.u1) / 2, -250, 170, 5.5, -Math.PI / 2, r2), P, { w: 1.8, lip: P.fresh, fill: parMix(P.deep, P.fresh, 0.1) });
    // ponta de corda solta pendurada
    c.strokeStyle = parRgb(P.rope); c.lineWidth = 3; c.lineCap = 'round';
    c.beginPath(); c.moveTo(cs[0].u0 + 4, K.lash[1] + 8); c.bezierCurveTo(cs[0].u0 - 2, K.lash[1] + 30, cs[0].u0 + 10, K.lash[1] + 44, cs[0].u0 + 2, K.lash[1] + 62); c.stroke();
    c.strokeStyle = parRgb(P.fresh); c.lineWidth = 2; c.lineCap = 'round';
    for (let i = 0; i < 10; i++) { const u = -T - 30 + r2() * 90, L = 7 + r2() * 14, a = (r2() - 0.5) * 0.7; c.beginPath(); c.moveTo(u, -1.5); c.lineTo(u + Math.cos(a) * L, -1.5 + Math.sin(a) * L * 0.3); c.stroke(); }
  },
  mark(rr, u, y, k) { return parMarkSplit(rr, u, y, k); },
  burst(x, y, dir, k, K) {
    const P = K.P;
    parBurst('STREAK', x, y, 10 * k, { dir, spread: 100, speed: 580 * k, size: 2.2, life: 0.7, drag: 1.2, grav: 1300, rgb: P.fresh });
    parBurst('DEBRIS', x, y, 4 * k, { dir, spread: 90, speed: 400 * k, size: 3, life: 1.2, drag: 0.6, grav: 1400, vr: 16, rgb: P.face });
    parBurst('DUST', x, y, 4 * k, { dir, spread: 120, speed: 180, size: 13, life: 0.7, alpha: 0.26, grow: 1.6, drag: 3, rgb: P.dust });
    parDebris3d(K, 'plank', x, y, 4 * k, { dir, spread: 80, speed: 480, size: 8, life: 1.5, colors: [parHex(P.face), parHex(P.aged), parHex(P.fresh)] });
  },
});

// ---------------------------------------------------------------- metal (chapas rebitadas e cantoneira)
defineParede('metal', {
  tone: [118, 124, 132], blend: 0.3, opts: ['rust'],
  sound: 'prpBreakMetal', hitSound: 'prpMetalHit',
  palette(P, st, o) {
    P.iron = parMix(P.face, PAR_INK, 0.35);
    P.sheen = parMix(P.face, PAR_WHITE, 0.4);
    P.rust = parMix([150, 78, 40], st.ink, 0.15);
    P.spark = [255, 226, 160];
    P.side = parMix(P.iron, PAR_INK, 0.25);
    P.crack = parMix(PAR_INK, P.face, 0.1);
    P.dust = parMix(P.face, [180, 170, 160], 0.5);
    void o;
    return P;
  },
  layout(K) {
    const rr = K.rr(1);
    K.iron = 13;
    K.plates = [];
    let row = 0;
    for (let y = 0; y > PAR_TOP - 40; row++) {
      const h = 100 + rr() * 34;
      let u = K.iron + (row % 2 ? -30 : 0);
      while (u < PAR_FACE_U) { const w = 62 + rr() * 22; K.plates.push({ u0: Math.max(K.iron, u), u1: u + w, y0: y, y1: y - h, t: rr() }); u += w; }
      y -= h;
    }
  },
  paint(c, K) {
    const P = K.P, T = K.T, R = PAR_RISE, rr = K.rr(2);
    const rivet = (u, y, r = 2.3) => {
      c.fillStyle = parRgb(PAR_INK, 0.45); c.beginPath(); c.arc(u + 0.8, y + 0.9, r, 0, TAU); c.fill();
      c.fillStyle = parRgb(P.iron); c.beginPath(); c.arc(u, y, r, 0, TAU); c.fill();
      c.fillStyle = parRgb(P.sheen, 0.85); c.beginPath(); c.arc(u - 0.7, y - 0.7, r * 0.45, 0, TAU); c.fill();
    };
    // face de dentro: a outra aba da cantoneira, com rebites
    parSidePath(c, K); c.fillStyle = parRgb(P.side); c.fill();
    c.save(); parSidePath(c, K); c.clip();
    const sg = c.createLinearGradient(0, 0, -T, 0);
    sg.addColorStop(0, parRgb(P.sheen, 0.25)); sg.addColorStop(0.4, parRgb(P.sheen, 0)); sg.addColorStop(1, parRgb(P.sheen, 0.12));
    c.fillStyle = sg; c.fillRect(-T - 2, PAR_TOP - T, T + 4, -PAR_TOP + T + 4);
    for (let y = -16; y > PAR_TOP; y -= 30) rivet(-T * 0.5, y - T * 0.5 * R, 2);
    c.restore();
    c.save(); parFaceClip(c);
    for (const p of K.plates) {
      const base = parMix(P.face, p.t < 0.5 ? P.lo : P.hi, Math.abs(p.t - 0.5) * 0.4);
      const g = c.createLinearGradient(p.u0, 0, p.u1, 0);
      g.addColorStop(0, parRgb(base)); g.addColorStop(0.32, parRgb(parMix(base, P.sheen, 0.45))); g.addColorStop(0.5, parRgb(base)); g.addColorStop(1, parRgb(parMix(base, PAR_INK, 0.12)));
      c.fillStyle = g; c.fillRect(p.u0, p.y1, p.u1 - p.u0, p.y0 - p.y1);
      c.strokeStyle = parRgb(PAR_WHITE, 0.05); c.lineWidth = 1;
      for (let k = 0; k < 6; k++) { const u = p.u0 + rr() * (p.u1 - p.u0); c.beginPath(); c.moveTo(u, p.y0); c.lineTo(u, p.y1); c.stroke(); }
      // arranhões finos
      c.strokeStyle = parRgb(P.sheen, 0.3);
      for (let k = 0; k < 2; k++) { const u = p.u0 + rr() * (p.u1 - p.u0 - 20), y = p.y1 + 10 + rr() * (p.y0 - p.y1 - 20); c.beginPath(); c.moveTo(u, y); c.lineTo(u + 10 + rr() * 14, y - 3 - rr() * 5); c.stroke(); }
      // costura: sombra, linha clara e rebites
      c.strokeStyle = parRgb(P.line, 0.85); c.lineWidth = 2.2; c.strokeRect(p.u0, p.y1, p.u1 - p.u0, p.y0 - p.y1);
      c.strokeStyle = parRgb(P.sheen, 0.45); c.lineWidth = 1.1;
      c.beginPath(); c.moveTo(p.u0 + 2, p.y0 - 2); c.lineTo(p.u0 + 2, p.y1 + 2); c.lineTo(p.u1 - 2, p.y1 + 2); c.stroke();
      for (let u = p.u0 + 7; u < p.u1 - 3; u += 14) { rivet(u, p.y1 + 6); rivet(u, p.y0 - 6); }
      for (let y = p.y0 - 20; y > p.y1 + 14; y -= 16) rivet(p.u0 + 6, y);
      if (K.o.rust) {
        for (let k = 0; k < 2; k++) {
          const u = p.u0 + rr() * (p.u1 - p.u0), y = p.y0 - 6, rg = c.createRadialGradient(u, y, 0, u, y, 16);
          rg.addColorStop(0, parRgb(P.rust, 0.35)); rg.addColorStop(1, parRgb(P.rust, 0));
          c.fillStyle = rg; c.fillRect(u - 16, y - 16, 32, 32);
          c.strokeStyle = parRgb(P.rust, 0.3); c.lineWidth = 1.4; c.beginPath(); c.moveTo(u, p.y1 + 8); c.lineTo(u + 0.5, p.y1 + 18 + rr() * 22); c.stroke();
        }
      }
    }
    // cantoneira da quina
    const ig = c.createLinearGradient(0, 0, K.iron, 0);
    ig.addColorStop(0, parRgb(P.sheen)); ig.addColorStop(0.2, parRgb(P.iron)); ig.addColorStop(1, parRgb(parMix(P.iron, PAR_INK, 0.3)));
    c.fillStyle = ig; c.fillRect(0, PAR_TOP, K.iron, -PAR_TOP);
    for (let y = -14; y > PAR_TOP; y -= 30) rivet(K.iron * 0.5, y);
    c.strokeStyle = parRgb(P.line, 0.9); c.lineWidth = 2.2; c.beginPath(); c.moveTo(K.iron, 0); c.lineTo(K.iron, PAR_TOP); c.stroke();
    c.restore();
    parShade(c, K);
    parEdges(c, K);
  },
  damage(c, K, n) {
    const P = K.P, T = K.T, r1 = K.rr(11);
    // amassados (côncavos: escuro em cima, claro embaixo) e riscos brilhantes
    const dent = (u, y, r, sy, rot) => {
      c.save(); c.translate(u, y); c.rotate(rot); c.scale(1, sy);
      const g = c.createLinearGradient(0, -r, 0, r);
      g.addColorStop(0, parRgb(PAR_INK, 0.5)); g.addColorStop(0.5, parRgb(P.face, 0)); g.addColorStop(1, parRgb(P.sheen, 0.6));
      c.fillStyle = g; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill();
      c.strokeStyle = parRgb(P.line, 0.55); c.lineWidth = 1.6; c.beginPath(); c.arc(0, 0, r, Math.PI * 1.05, Math.PI * 1.95); c.stroke();
      c.strokeStyle = parRgb(P.sheen, 0.9); c.lineWidth = 1.6; c.beginPath(); c.arc(0, 0, r * 0.9, Math.PI * 0.15, Math.PI * 0.85); c.stroke();
      c.restore();
    };
    dent(36, -206, 17, 0.75, 0.2); dent(24, -148, 11, 0.8, -0.3); dent(52, -282, 9, 0.85, 0);
    c.lineCap = 'round';
    for (let i = 0; i < 6; i++) {
      const u = 20 + r1() * 70, y = -150 - r1() * 120, L = 16 + r1() * 26, a = -0.5 + r1() * 0.5;
      c.strokeStyle = parRgb(PAR_INK, 0.4); c.lineWidth = 1.6; c.beginPath(); c.moveTo(u, y + 1); c.lineTo(u + Math.cos(a) * L, y + 1 + Math.sin(a) * L); c.stroke();
      c.strokeStyle = parRgb(PAR_WHITE, 0.75); c.lineWidth = 1; c.beginPath(); c.moveTo(u, y); c.lineTo(u + Math.cos(a) * L, y + Math.sin(a) * L); c.stroke();
    }
    if (n < 2) return;
    const r2 = K.rr(23);
    dent(28, -120, 15, 0.7, 0.1); dent(44, -336, 14, 0.75, -0.2);
    // rasgo: chapa aberta com as bordas viradas e a estrutura de dentro aparecendo
    const tear = [[16, -214], [26, -236], [24, -252], [42, -246], [56, -262], [54, -238], [66, -222], [50, -214], [58, -196], [38, -204], [28, -188], [26, -206]];
    parHole(c, tear, P, { w: 2.4, lip: P.sheen, fill: parMix(P.deep, PAR_INK, 0.3) });
    c.fillStyle = parRgb(parMix(P.iron, P.deep, 0.5)); c.fillRect(20, -232, 42, 6);
    c.fillStyle = parRgb(P.sheen, 0.9); c.strokeStyle = parRgb(P.line, 0.9); c.lineWidth = 1.2;
    for (const [a, b, d] of [[0, 1, -1], [3, 4, -1], [6, 7, 1], [9, 10, 1]]) {
      const p = tear[a], q = tear[b];
      parPoly(c, [p, q, [(p[0] + q[0]) / 2 + d * 6, (p[1] + q[1]) / 2 + d * 5]]); c.fill(); c.stroke();
    }
    // rebites que saltaram (furos)
    for (const [u, y] of [[34, -94], [48, -94], [6, -230], [6, -246]]) {
      c.fillStyle = parRgb(PAR_INK, 0.85); c.beginPath(); c.arc(u, y, 2.4, 0, TAU); c.fill();
      c.strokeStyle = parRgb(P.sheen, 0.7); c.lineWidth = 1; c.beginPath(); c.arc(u, y, 3.2, Math.PI * 0.1, Math.PI * 0.9); c.stroke();
    }
    // cantoneira dobrada para dentro da arena
    parPoly(c, [[-T, -196 - T * PAR_RISE], [-T - 7, -222 - T * PAR_RISE], [-T, -252 - T * PAR_RISE], [0, -252], [4, -222], [0, -196]]);
    c.fillStyle = parRgb(parMix(P.side, P.sheen, 0.25)); c.fill();
    c.strokeStyle = parRgb(P.line, 0.95); c.lineWidth = 2.4; c.stroke();
    c.strokeStyle = parRgb(P.sheen, 0.8); c.lineWidth = 1.4; c.beginPath(); c.moveTo(-T - 5, -222 - T * PAR_RISE); c.lineTo(2, -222); c.stroke();
    parRubble(c, r2, P, 5, -T - 30, 40, [P.iron, P.face]);
  },
  mark(rr, u, y, k) {
    const rays = [];
    for (let i = 0; i < 2; i++) { const a = -0.6 + rr() * 0.6; rays.push([[u - 8, y + 4 - i * 6], [u - 8 + Math.cos(a) * 22 * k, y + 4 - i * 6 + Math.sin(a) * 22 * k]]); }
    return { type: 'dent', u, y, r: (8 + rr() * 5) * k, sy: 0.75, rot: (rr() - 0.5) * 0.6, rays };
  },
  burst(x, y, dir, k, K) {
    const P = K.P;
    parBurst('SPARK', x, y, 16 * k, { dir, spread: 120, speed: 820 * k, size: 2.4, life: 0.45, drag: 1.4, grav: 900, rgb: P.spark });
    parBurst('GLOW', x, y, 2, { dir, spread: 30, speed: 30, size: 34 * k, life: 0.18, alpha: 0.7, rgb: P.spark });
    parBurst('DUST', x, y, 4 * k, { dir, spread: 120, speed: 160, size: 14, life: 0.6, alpha: 0.24, grow: 1.5, drag: 3, rgb: P.dust });
    parDebris3d(K, 'shard', x, y, 2 * k, { dir, spread: 70, speed: 420, size: 7, life: 1.2, colors: [parHex(P.iron), parHex(P.sheen)] });
  },
});

// ---------------------------------------------------------------- vidro (caixilho e vidraças)
defineParede('glass', {
  tone: [150, 190, 206], blend: 0.12, opts: ['frame'],
  T: 22,
  sound: 'prpBreakCrystal', hitSound: 'prpBreakCrystal',
  palette(P, st, o) {
    P.glass = parMix(P.face, st.sky[1], 0.35);
    P.frame = o.frame || parMix([46, 50, 58], st.ink, 0.25);
    P.frameHi = parMix(P.frame, PAR_WHITE, 0.35);
    P.side = parMix(P.frame, PAR_INK, 0.3);
    P.glint = PAR_WHITE;
    P.dust = parMix(P.glass, PAR_WHITE, 0.5);
    P.deep = parMix(P.glass, PAR_INK, 0.75);
    return P;
  },
  layout(K) {
    K.mull = 10; K.mid = 82;
    K.trans = [{ y: -150, h: 9 }, { y: -430, h: 9 }, { y: -720, h: 8 }];
    K.sill = 26;
  },
  paint(c, K) {
    const P = K.P, T = K.T, R = PAR_RISE;
    const frameRect = (u0, y1, u1, y0) => parBevel(c, u0, y1, u1, y0, P.frame, { hi: P.frameHi, lo: parMix(P.frame, PAR_INK, 0.4), line: P.line }, { cut: 0, w: 1.3, inkA: 0.8 });
    parSidePath(c, K); c.fillStyle = parRgb(P.side); c.fill();
    c.save(); parSidePath(c, K); c.clip();
    c.strokeStyle = parRgb(P.frameHi, 0.4); c.lineWidth = 1.4;
    for (const t of K.trans) parSideJoint(c, K, t.y - t.h);
    parSideJoint(c, K, -K.sill);
    c.restore();
    c.save(); parFaceClip(c);
    // vidraças: tom do céu, reflexo em cima, duas faixas de brilho na diagonal
    const ys = [0, -K.sill, ...K.trans.flatMap(t => [t.y, t.y - t.h]), PAR_TOP];
    for (let i = 1; i < ys.length - 1; i += 2) {
      const yb = ys[i], yt = ys[i + 1];
      for (const [u0, u1] of [[K.mull, K.mid], [K.mid + 8, PAR_FACE_U + 4]]) {
        const g = c.createLinearGradient(0, yt, 0, yb);
        g.addColorStop(0, parRgb(parMix(P.glass, PAR_WHITE, 0.3), 0.5)); g.addColorStop(1, parRgb(P.glass, 0.3));
        c.fillStyle = g; c.fillRect(u0, yt, u1 - u0, yb - yt);
        c.save(); c.beginPath(); c.rect(u0, yt, u1 - u0, yb - yt); c.clip();
        c.fillStyle = parRgb(PAR_WHITE, 0.17);
        for (const [off, w] of [[0, 16], [26, 6]]) {
          const y0 = yb - 10 - off;
          parPoly(c, [[u0, y0], [u0, y0 - w], [u1, y0 - w - (u1 - u0) * 1.6], [u1, y0 - (u1 - u0) * 1.6]]); c.fill();
        }
        c.restore();
        c.strokeStyle = parRgb(PAR_INK, 0.3); c.lineWidth = 1.2; c.strokeRect(u0 + 1, yt + 1, u1 - u0 - 2, yb - yt - 2);
      }
    }
    // caixilho: montante da quina, montante do meio, travessas e peitoril
    frameRect(0, PAR_TOP, K.mull, 0);
    frameRect(K.mid, PAR_TOP, K.mid + 8, 0);
    for (const t of K.trans) frameRect(K.mull - 1, t.y - t.h, PAR_FACE_U + 6, t.y);
    frameRect(-1, -K.sill, PAR_FACE_U + 6, 0);
    c.restore();
    parShade(c, K);
    parEdges(c, K);
  },
  damage(c, K, n) {
    const P = K.P, r1 = K.rr(11);
    const web = (rr, u, y, R0, rays) => {
      const arms = [];
      for (let i = 0; i < rays; i++) arms.push(parCrackPts(rr, u, y, (i / rays) * TAU + rr() * 0.4, R0 * (0.6 + rr() * 0.55), 0.35));
      const rings = [];
      for (const f of [0.22, 0.45, 0.7]) {
        const ring = [];
        for (const a of arms) { const p = a[Math.min(a.length - 1, Math.round(f * (a.length - 1)))]; ring.push([p[0] + (rr() - 0.5) * 3, p[1] + (rr() - 0.5) * 3]); }
        ring.push(ring[0]);
        rings.push(ring);
      }
      c.lineCap = 'round'; c.lineJoin = 'round';
      c.strokeStyle = parRgb(PAR_INK, 0.35); c.lineWidth = 1.3;
      for (const a of [...arms, ...rings]) { c.save(); c.translate(0.8, 1); parLine(c, a); c.stroke(); c.restore(); }
      c.strokeStyle = parRgb(PAR_WHITE, 0.9); c.lineWidth = 1.2;
      for (const a of [...arms, ...rings]) { parLine(c, a); c.stroke(); }
      c.fillStyle = parRgb(PAR_WHITE, 0.55); c.beginPath(); c.arc(u, y, 4, 0, TAU); c.fill();
    };
    c.save(); c.beginPath(); c.rect(K.mull, PAR_TOP, PAR_FACE_U, -PAR_TOP - K.sill); c.clip();
    web(r1, 40, -206, 70, 10);
    web(r1, 26, -112, 34, 7);
    if (n >= 2) {
      const r2 = K.rr(23);
      web(r2, 52, -320, 80, 11);
      web(r2, 104, -190, 60, 9);
      // vão onde o vidro caiu: mais escuro, com dentes de vidro na borda
      const hole = [];
      for (let i = 0; i < 14; i++) { const a = (i / 14) * TAU, r = (i % 2 ? 13 : 24) + r2() * 6; hole.push([40 + Math.cos(a) * r, -214 + Math.sin(a) * r * 1.2]); }
      parPoly(c, hole); c.fillStyle = parRgb(P.deep, 0.55); c.fill();
      c.strokeStyle = parRgb(PAR_WHITE, 0.95); c.lineWidth = 1.6; c.stroke();
      c.strokeStyle = parRgb(PAR_INK, 0.6); c.lineWidth = 1; c.save(); c.translate(1, 1.2); parPoly(c, hole); c.stroke(); c.restore();
    }
    c.restore();
    if (n >= 2) {
      const r3 = K.rr(31);
      for (let i = 0; i < 16; i++) {
        const u = -K.T - 30 + r3() * 100, s = 2 + r3() * 4;
        parPoly(c, [[u, -1], [u + s, -1 - s * 0.6], [u + s * 1.6, 0]]);
        c.fillStyle = parRgb(parMix(P.glass, PAR_WHITE, 0.6), 0.9); c.fill();
        c.strokeStyle = parRgb(PAR_INK, 0.5); c.lineWidth = 0.8; c.stroke();
      }
    }
  },
  mark(rr, u, y, k) {
    const rays = [];
    const n = 7 + ((rr() * 3) | 0);
    for (let i = 0; i < n; i++) rays.push(parCrackPts(rr, u, y, (i / n) * TAU + rr() * 0.5, (14 + rr() * 16) * k, 0.4));
    const ring = rays.map(r => r[Math.min(r.length - 1, 1)]);
    ring.push(ring[0]);
    return { type: 'web', u, y, rays, rings: [ring] };
  },
  burst(x, y, dir, k, K) {
    parBurst('SHARD', x, y, 12 * k, { dir, spread: 110, speed: 560 * k, size: 5, life: 1, drag: 0.5, grav: 1400, vr: 18 });
    parBurst('GLOW', x, y, 5 * k, { dir, spread: 140, speed: 260, size: 6, life: 0.4, alpha: 0.9, rgb: [230, 246, 255] });
    parDebris3d(K, 'shard', x, y, 6 * k, { dir, spread: 90, speed: 540, size: 8, life: 1.4, colors: [0xe6f6ff, 0xbfe4f2, parHex(K.P.glass)] });
  },
});

// ---------------------------------------------------------------- papel de arroz (biombo neochinês)
defineParede('paper', {
  tone: [238, 228, 204], blend: 0.06, opts: ['frame', 'seal', 'leaves'],
  T: 20,
  sound: 'prpBreakWood',
  palette(P, st, o) {
    P.paper = parMix(P.face, st.sky[1], 0.12);
    P.paperHi = parMix(P.paper, PAR_WHITE, 0.6);
    P.frame = o.frame || parMix([70, 40, 32], st.ink, 0.15);
    P.frameHi = parMix(P.frame, PAR_WHITE, 0.3);
    P.seal = [178, 42, 38];
    P.side = parMix(P.frame, PAR_INK, 0.3);
    P.deep = parMix(P.frame, PAR_INK, 0.6);
    P.hi = P.paperHi;
    P.lo = parMix(P.paper, PAR_INK, 0.25);
    P.dust = P.paper;
    return P;
  },
  layout(K) {
    K.post = 14; K.kick = 74;
    K.mun = []; for (let u = K.post + 30; u < PAR_FACE_U; u += 32) K.mun.push(u);
    K.rails = []; for (let y = -K.kick - 7; y > PAR_TOP; y -= 41) K.rails.push(y);
    K.heavy = [-K.kick, -320, -566, -812];
  },
  paint(c, K) {
    const P = K.P, T = K.T, rr = K.rr(2);
    const bar = (u0, y1, u1, y0) => {
      c.fillStyle = parRgb(PAR_INK, 0.12); c.fillRect(u0 + 2, y1 + 2, u1 - u0, y0 - y1);
      parBevel(c, u0, y1, u1, y0, P.frame, { hi: P.frameHi, lo: parMix(P.frame, PAR_INK, 0.4), line: P.line }, { cut: 0, w: 1, inkA: 0.6 });
    };
    parSidePath(c, K); c.fillStyle = parRgb(P.side); c.fill();
    c.save(); parSidePath(c, K); c.clip();
    parGrain(c, rr, -T * 0.4, 0, PAR_TOP, 1, PAR_INK, 0.2);
    c.strokeStyle = parRgb(P.frameHi, 0.35); c.lineWidth = 1.2;
    for (const y of K.heavy) parSideJoint(c, K, y);
    c.restore();
    c.save(); parFaceClip(c);
    // papel com luz por trás, fibras e a sombra de um ramo de bambu do outro lado
    const g = c.createRadialGradient(80, -330, 20, 80, -330, 380);
    g.addColorStop(0, parRgb(P.paperHi)); g.addColorStop(1, parRgb(P.paper));
    c.fillStyle = g; c.fillRect(0, PAR_TOP, PAR_FACE_U + 4, -PAR_TOP);
    c.strokeStyle = parRgb(P.lo, 0.12); c.lineWidth = 0.8;
    for (let i = 0; i < 90; i++) { const u = rr() * PAR_FACE_U, y = -rr() * 900, a = rr() * TAU; c.beginPath(); c.moveTo(u, y); c.quadraticCurveTo(u + Math.cos(a) * 4, y + Math.sin(a) * 4 + 2, u + Math.cos(a) * 9, y + Math.sin(a) * 9); c.stroke(); }
    if (K.o.leaves !== false) {
      c.fillStyle = parRgb(P.lo, 0.16); c.strokeStyle = parRgb(P.lo, 0.16); c.lineWidth = 2.4;
      c.beginPath(); c.moveTo(150, -560); c.bezierCurveTo(110, -480, 96, -420, 104, -330); c.stroke();
      for (let i = 0; i < 9; i++) {
        const t = i / 9, u = 150 - 46 * t + (rr() - 0.5) * 6, y = -560 + 230 * t, a = (i % 2 ? -1 : 1) * (0.5 + rr() * 0.5) + Math.PI * 0.6, L = 30 + rr() * 18;
        c.save(); c.translate(u, y); c.rotate(a);
        c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(L * 0.5, -5, L, 0); c.quadraticCurveTo(L * 0.5, 4, 0, 0); c.fill();
        c.restore();
      }
    }
    // treliça (kumiko): montantes, travessas finas e as grossas
    for (const u of K.mun) bar(u - 1.7, PAR_TOP, u + 1.7, -K.kick);
    for (const y of K.rails) bar(K.post, y - 1.7, PAR_FACE_U + 6, y + 1.7);
    for (const y of K.heavy) bar(K.post, y - 7, PAR_FACE_U + 6, y);
    // painel de madeira embaixo
    parBevel(c, K.post, -K.kick, PAR_FACE_U + 6, 0, P.frame, { hi: P.frameHi, lo: parMix(P.frame, PAR_INK, 0.4), line: P.line }, { cut: 0, w: 1.2, inkA: 0.7 });
    parBevel(c, K.post + 10, -K.kick + 12, PAR_FACE_U - 6, -12, parMix(P.frame, P.frameHi, 0.25), { hi: parMix(P.frame, PAR_INK, 0.4), lo: P.frameHi, line: P.line }, { cut: 0, w: 1.4, inkA: 0.5 });
    parGrain(c, rr, 60, -16, -K.kick + 14, 1.5, PAR_INK, 0.15);
    parGrain(c, rr, 100, -16, -K.kick + 14, 1.5, PAR_INK, 0.15);
    // selo vermelho num quadro do papel
    if (K.o.seal !== false && K.mun.length >= 2) {
      const u = K.mun[0] + 8, y = -436;
      c.fillStyle = parRgb(P.seal, 0.86); c.fillRect(u, y, 16, 16);
      c.strokeStyle = parRgb(P.paperHi, 0.85); c.lineWidth = 1.2; c.strokeRect(u + 2.5, y + 2.5, 11, 11);
      c.beginPath(); c.moveTo(u + 5, y + 6); c.lineTo(u + 11, y + 6); c.moveTo(u + 8, y + 6); c.lineTo(u + 8, y + 12); c.moveTo(u + 5, y + 11); c.lineTo(u + 11, y + 11); c.stroke();
    }
    // pilar da quina
    const pg = c.createLinearGradient(0, 0, K.post, 0);
    pg.addColorStop(0, parRgb(P.frameHi)); pg.addColorStop(0.3, parRgb(P.frame)); pg.addColorStop(1, parRgb(parMix(P.frame, PAR_INK, 0.35)));
    c.fillStyle = pg; c.fillRect(0, PAR_TOP, K.post, -PAR_TOP);
    c.strokeStyle = parRgb(P.line, 0.85); c.lineWidth = 2; c.beginPath(); c.moveTo(K.post, 0); c.lineTo(K.post, PAR_TOP); c.stroke();
    c.restore();
    parShade(c, K);
    parEdges(c, K);
  },
  damage(c, K, n) {
    const P = K.P, r1 = K.rr(11);
    // quadros de papel entre a treliça
    const pane = (u, y) => {
      const m = [K.post, ...K.mun, PAR_FACE_U + 30];
      let u0 = K.post, u1 = PAR_FACE_U;
      for (let i = 1; i < m.length; i++) if (u < m[i]) { u0 = m[i - 1] + 1.7; u1 = m[i] - 1.7; break; }
      let y0 = -K.kick - 7, y1 = PAR_TOP;
      for (const r of K.rails) { if (y > r) { y1 = r + 1.7; break; } y0 = r - 1.7; }
      return [u0, y1, u1, y0];
    };
    // rasgo com aba de papel levantada e sombra
    const tear = (rr, u, y, len, ang) => {
      const L = parLens(u, y, len, 2.6, ang, rr);
      parPoly(c, L); c.fillStyle = parRgb(P.deep); c.fill();
      c.strokeStyle = parRgb(P.line, 0.8); c.lineWidth = 1.2; c.stroke();
      const mid = L[4], end = L[0];
      const flap = [end, mid, [mid[0] + 7, mid[1] + 6]];
      c.fillStyle = parRgb(PAR_INK, 0.2); parPoly(c, flap.map(p => [p[0] + 2, p[1] + 2])); c.fill();
      c.fillStyle = parRgb(P.paperHi); parPoly(c, flap); c.fill(); c.stroke();
    };
    const holeFiber = (rr, pts) => {
      parHole(c, pts, P, { w: 1.4, lip: P.paperHi });
      c.strokeStyle = parRgb(P.paper, 0.9); c.lineWidth = 0.9;
      for (const p of pts) { const a = rr() * TAU; c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(p[0] + Math.cos(a) * 4, p[1] + Math.sin(a) * 4); c.stroke(); }
    };
    tear(r1, 34, -214, 26, -1.2); tear(r1, 56, -176, 20, -0.4); tear(r1, 28, -262, 16, -1.8);
    holeFiber(r1, parBlob(r1, 50, -232, 8, 9, 1.1, 0.5));
    c.strokeStyle = parRgb(PAR_WHITE, 0.5); c.lineWidth = 1;
    for (let i = 0; i < 4; i++) { const u = 22 + r1() * 60, y = -150 - r1() * 140; c.beginPath(); c.moveTo(u, y); c.lineTo(u + 12, y - 10 - r1() * 8); c.stroke(); }
    if (n < 2) return;
    const r2 = K.rr(23);
    // quadros arrancados: o papel fica pendurado em abas
    for (const [u, y] of [[30, -200], [62, -240], [30, -282], [94, -158]]) {
      const [u0, y1, u1, y0] = pane(u, y), j = () => (r2() - 0.5) * 4;
      const pts = [[u0 + 2 + j(), y1 + 3], [u1 - 2, y1 + 2 + j()], [u1 - 2 + j(), y0 - 6], [(u0 + u1) / 2, y0 - 2 + j()], [u0 + 2, y0 - 8 + j()]];
      holeFiber(r2, pts);
      const fl = [[u0 + 1.5, y1 + 2], [u0 + 9 + r2() * 6, y1 + 2], [u0 + 4 + r2() * 4, y1 + 12 + r2() * 10]];
      c.fillStyle = parRgb(PAR_INK, 0.22); parPoly(c, fl.map(p => [p[0] + 2, p[1] + 2])); c.fill();
      c.fillStyle = parRgb(P.paperHi); parPoly(c, fl); c.fill(); c.strokeStyle = parRgb(P.line, 0.7); c.lineWidth = 1; c.stroke();
    }
    // um montante partido, as duas pontas tortas
    const mu = K.mun[0] || 44;
    parHole(c, [[mu - 2, -246], [mu + 2, -246], [mu + 2, -232], [mu - 2, -232]], P, { w: 1, fill: P.deep });
    for (const [y, d] of [[-232, 1], [-246, -1]]) {
      c.save(); c.translate(mu, y); c.rotate(0.35 * d);
      c.fillStyle = parRgb(P.frame); c.fillRect(-1.7, d > 0 ? 0 : -14, 3.4, 14);
      c.strokeStyle = parRgb(P.line, 0.9); c.lineWidth = 1; c.strokeRect(-1.7, d > 0 ? 0 : -14, 3.4, 14);
      c.restore();
    }
    parCracks(c, [{ pts: parCrackPts(r2, K.post + 6, -40, -0.1, 90, 0.3), w: 2 }], { ...P, hi: P.frameHi });
    // papel picado no chão
    for (let i = 0; i < 14; i++) {
      const u = -K.T - 34 + r2() * 110, s = 3 + r2() * 4;
      parPoly(c, [[u, -1], [u + s, -1 - s * 0.4], [u + s * 1.3, 0.5], [u + 0.4, 1]]);
      c.fillStyle = parRgb(i % 3 ? P.paper : P.paperHi); c.fill(); c.strokeStyle = parRgb(P.line, 0.5); c.lineWidth = 0.8; c.stroke();
    }
  },
  mark(rr, u, y, k, K) {
    const pit = parBlob(rr, u, y, 5 * k, 8, 1.2, 0.6), rays = [];
    for (let i = 0; i < 3; i++) rays.push(parCrackPts(rr, u, y, rr() * TAU, (8 + rr() * 9) * k, 0.6));
    return { type: 'tear', pit, rays, flap: [pit[0], pit[2], [pit[1][0] + 6, pit[1][1] + 5]], pitCol: K.P.deep };
  },
  burst(x, y, dir, k, K) {
    const P = K.P;
    parBurst('DEBRIS', x, y, 10 * k, { dir, spread: 130, speed: 320 * k, size: 4, life: 2, drag: 2.6, grav: 240, vr: 6, rgb: P.paper });
    parBurst('DEBRIS', x, y, 5 * k, { dir, spread: 130, speed: 280 * k, size: 3, life: 2, drag: 2.6, grav: 240, vr: 6, rgb: P.paperHi });
    if (k > 0.9) parBurst('STREAK', x, y, 4 * k, { dir, spread: 80, speed: 480, size: 2, life: 0.6, drag: 1.2, grav: 1300, rgb: P.frameHi });
    parDebris3d(K, 'tile', x, y, 4 * k, { dir, spread: 100, speed: 300, size: 7, life: 2.4, grav: 260, floats: true, colors: [parHex(P.paper), parHex(P.paperHi)] });
  },
});
