// Paredes vivas: materiais minerais (pedra, rocha, tijolo, telha vitrificada). Só apresentação.
// Cada ficha pinta em coordenadas da parede: u = 0 na face, u > 0 para fora da arena, y = 0 no chão (negativo para
// cima). A face de dentro (u de 0 a -T) recua subindo, como o chão do fundo. Ver src/scene/paredes.js.
'use strict';

// bloco com chanfro, bisel (luz em cima e à esquerda, sombra embaixo e à direita) e traço leve
function parBevel(c, u0, y1, u1, y0, fill, P, o = {}) {
  const k = o.cut === undefined ? 2.4 : o.cut;
  const pts = [[u0 + k, y1], [u1 - k, y1], [u1, y1 + k], [u1, y0 - k], [u1 - k, y0], [u0 + k, y0], [u0, y0 - k], [u0, y1 + k]];
  parPoly(c, pts);
  c.fillStyle = parRgb(fill); c.fill();
  c.lineCap = 'round';
  c.strokeStyle = parRgb(P.hi, o.hiA === undefined ? 0.75 : o.hiA); c.lineWidth = o.w || 1.8;
  c.beginPath(); c.moveTo(u0 + 1, y0 - k - 1); c.lineTo(u0 + 1, y1 + k); c.lineTo(u0 + k, y1 + 1); c.lineTo(u1 - k, y1 + 1); c.stroke();
  c.strokeStyle = parRgb(P.lo, o.loA === undefined ? 0.85 : o.loA);
  c.beginPath(); c.moveTo(u1 - 1, y1 + k); c.lineTo(u1 - 1, y0 - k); c.lineTo(u1 - k, y0 - 1); c.lineTo(u0 + k, y0 - 1); c.stroke();
  if (o.ink !== false) { parPoly(c, pts); c.strokeStyle = parRgb(P.line, o.inkA === undefined ? 0.4 : o.inkA); c.lineWidth = 1.2; c.stroke(); }
}

// pontinhos e riscos de cinzel
function parSpeckle(c, rr, u0, y1, u1, y0, n, col, a) {
  c.fillStyle = parRgb(col, a);
  for (let i = 0; i < n; i++) {
    const r = 0.7 + rr() * 1.3;
    c.beginPath(); c.arc(u0 + 3 + rr() * (u1 - u0 - 6), y1 + 3 + rr() * (y0 - y1 - 6), r, 0, TAU); c.fill();
  }
}

// face retangular de u = 0 até a borda da folha
function parFaceClip(c) { c.beginPath(); c.rect(0, PAR_TOP, PAR_FACE_U + 4, -PAR_TOP + 2); c.clip(); }

// fiadas de altura h0..h0+dh, do chão para cima
function parRows(rr, h0, dh) {
  const rows = [];
  let y = 0;
  while (y > PAR_TOP - 80) { const h = h0 + rr() * dh; rows.push({ y0: y, y1: y - h, off: rr() }); y -= h; }
  return rows;
}

// ---------------------------------------------------------------- pedra lavrada
defineParede('stone', {
  tone: [152, 150, 144], blend: 0.5, opts: ['snow'],
  sound: 'prpBreakStone',
  palette(P, st) {
    P.joint = parMix(P.face, PAR_INK, 0.42);
    P.snow = parMix([248, 250, 255], st.sky[1], 0.12);
    P.snowLo = parMix(P.snow, st.sky[0], 0.45);
    return P;
  },
  layout(K) {
    const rr = K.rr(1);
    K.rows = parRows(rr, 52, 18);
    K.blocks = [];
    K.rows.forEach((r, i) => {
      let u = -(i % 2 ? 44 : 8) - r.off * 22;
      while (u < PAR_FACE_U) { const w = 62 + rr() * 44; K.blocks.push({ u0: u, u1: u + w, y0: r.y0, y1: r.y1, t: rr(), row: i, chisel: rr() < 0.4 }); u += w; }
    });
  },
  paint(c, K) {
    const P = K.P, T = K.T, R = PAR_RISE, rr = K.rr(2);
    // face de dentro: as mesmas fiadas, com as juntas recuando na diagonal
    parSidePath(c, K); c.fillStyle = parRgb(P.side); c.fill();
    c.save(); parSidePath(c, K); c.clip();
    K.rows.forEach((r, i) => {
      const t = rr();
      c.fillStyle = parRgb(parMix(P.side, t < 0.5 ? P.lo : P.hi, 0.08 + 0.14 * rr()));
      parPoly(c, [[0, r.y0 - 1.5], [0, r.y1 + 1.5], [-T, r.y1 + 1.5 - T * R], [-T, r.y0 - 1.5 - T * R]]); c.fill();
      c.strokeStyle = parRgb(P.joint, 0.75); c.lineWidth = 2.2; parSideJoint(c, K, r.y0);
      c.strokeStyle = parRgb(P.hi, 0.3); c.lineWidth = 1.2; parSideJoint(c, K, r.y1 + 2.5);
      if (i % 2) {
        const u = -T * 0.52;
        c.strokeStyle = parRgb(P.joint, 0.7); c.lineWidth = 2;
        c.beginPath(); c.moveTo(u, r.y0 + u * R); c.lineTo(u, r.y1 + u * R); c.stroke();
      }
    });
    c.restore();
    // face: argamassa e blocos
    c.save(); parFaceClip(c);
    c.fillStyle = parRgb(P.joint); c.fillRect(0, PAR_TOP, PAR_FACE_U + 4, -PAR_TOP);
    for (const b of K.blocks) {
      const tone = parMix(P.face, b.t < 0.5 ? P.lo : P.hi, Math.abs(b.t - 0.5) * 0.55);
      parBevel(c, b.u0 + 1.6, b.y1 + 1.6, b.u1 - 1.6, b.y0 - 1.6, tone, P);
      // desgaste: a base do bloco um pouco mais escura, pontinhos e riscos de cinzel
      const g = c.createLinearGradient(0, b.y0, 0, b.y1);
      g.addColorStop(0, parRgb(P.lo, 0.22)); g.addColorStop(0.5, parRgb(P.lo, 0));
      c.fillStyle = g; c.fillRect(b.u0 + 3, b.y1 + 3, b.u1 - b.u0 - 6, b.y0 - b.y1 - 6);
      parSpeckle(c, rr, b.u0, b.y1, b.u1, b.y0, 5, P.lo, 0.45);
      if (b.chisel) {
        c.strokeStyle = parRgb(P.lo, 0.32); c.lineWidth = 1;
        const cu = b.u0 + 10 + rr() * (b.u1 - b.u0 - 30), cy = b.y1 + 10 + rr() * 20;
        for (let k = 0; k < 4; k++) { c.beginPath(); c.moveTo(cu + k * 4, cy + 12); c.lineTo(cu + k * 4 + 7, cy); c.stroke(); }
      }
    }
    c.restore();
    parShade(c, K);
    if (K.o.snow) parStoneSnow(c, K, rr);
    parEdges(c, K);
    if (K.o.snow) parSnowDrift(c, K, rr);
  },
  damage(c, K, n) {
    const P = K.P, T = K.T, R = PAR_RISE, r1 = K.rr(11);
    // nível 1: rachadura saindo da quina na altura dos baques, lascas na quina e mancha de pó
    const stain = c.createRadialGradient(16, -205, 0, 16, -205, 56);
    stain.addColorStop(0, parRgb(P.lo, 0.2)); stain.addColorStop(1, parRgb(P.lo, 0));
    c.fillStyle = stain; c.fillRect(-40, -270, 120, 130);
    const cracks = [
      ...parCrackTree(r1, 1, -206, -0.25, 128, 2, 3.2),
      ...parCrackTree(r1, 2, -150, 0.55, 78, 1, 2.4),
      { pts: parCrackPts(r1, 0, -206, Math.PI + 0.42, T * 1.15), w: 2.6 },
    ];
    for (const y of [-128, -268, -322]) parHole(c, [[1, y - 7], [7, y - 3], [4, y + 6], [-5, y + 4], [-3, y - 4]], P, { w: 1.8 });
    parCracks(c, cracks, P);
    if (n < 2) return;
    const r2 = K.rr(23);
    // nível 2: um naco arrancado da quina, rede de rachaduras, bloco partido e entulho no pé
    const hole = [[-T * 0.85, -268 - T * 0.85 * R], [-6, -276], [16, -266], [34, -248], [40, -224], [28, -204], [36, -188], [12, -182], [-4, -190], [-T * 0.7, -186 - T * 0.7 * R]];
    parHole(c, hole, P, { w: 3, fill: parMix(P.face, PAR_INK, 0.55), crater: { floor: parMix(P.face, P.hi, 0.2), dx: 6, dy: 8 } });
    const more = [
      ...parCrackTree(r2, 38, -230, -0.1, 96, 2, 2.8),
      ...parCrackTree(r2, 2, -92, -0.15, 104, 2, 3),
      ...parCrackTree(r2, 2, -356, -0.4, 112, 2, 3),
      ...parCrackTree(r2, 26, -270, -1.2, 70, 1, 2.2),
      { pts: parCrackPts(r2, 0, -92, Math.PI + 0.4, T * 1.1), w: 2.4 },
      { pts: parCrackPts(r2, 0, -356, Math.PI + 0.45, T * 1.1), w: 2.4 },
    ];
    parCracks(c, more, P);
    parRubble(c, r2, P, 11, -T - 34, 60, [P.face, P.hi, P.lo]);
  },
  mark(rr, u, y, k) { return parMarkStar(rr, u, y, k); },
  burst(x, y, dir, k, K) {
    const P = K.P;
    parBurst('DEBRIS', x, y, 7 * k, { dir, spread: 90, speed: 520 * k, size: 4.5, life: 1.3, drag: 0.4, grav: 1500, vr: 14, rgb: P.face });
    parBurst('DEBRIS', x, y, 4 * k, { dir, spread: 70, speed: 420 * k, size: 3, life: 1.2, drag: 0.4, grav: 1500, vr: 14, rgb: P.lo });
    parBurst('DUST', x, y, 8 * k, { dir, spread: 120, speed: 240, size: 18, life: 0.8, alpha: 0.36, grow: 1.7, drag: 3, rgb: P.dust });
    parDebris3d(K, 'rock', x, y, 3 * k, { dir, spread: 70, speed: 480, size: 9, life: 1.4, colors: [parHex(P.face), parHex(P.hi)] });
  },
});

// neve parada nas juntas e no pé da parede (Templo Nevado)
function parStoneSnow(c, K, rr) {
  const P = K.P;
  for (const b of K.blocks) {
    if (rr() > 0.45 || b.u1 < 4 || b.y1 < -720) continue;
    const u0 = Math.max(3, b.u0 + 4 + rr() * 10), u1 = Math.min(PAR_FACE_U, b.u1 - 4 - rr() * 14);
    if (u1 - u0 < 12) continue;
    const y = b.y1 + 1.5, h = 2.2 + rr() * 2.4;
    c.beginPath(); c.moveTo(u0, y + 1);
    c.quadraticCurveTo(u0 + 3, y - h, u0 + (u1 - u0) * 0.4, y - h * 0.8);
    c.quadraticCurveTo(u1 - 4, y - h * 1.1, u1, y + 1);
    c.closePath();
    c.fillStyle = parRgb(P.snow, 0.95); c.fill();
    c.strokeStyle = parRgb(P.snowLo, 0.7); c.lineWidth = 1; c.beginPath(); c.moveTo(u0 + 2, y + 1.6); c.lineTo(u1 - 2, y + 1.6); c.stroke();
  }
}

function parSnowDrift(c, K, rr) {
  const P = K.P, T = K.T, pts = [];
  for (let u = -T - 46; u <= PAR_FACE_U + 4; u += 8) {
    const pile = u < 0 ? 15 * clamp(1 - (-u - T) / 46, 0, 1) : 15 * Math.exp(-u / 50);
    pts.push([u, -4 - pile - rr() * 2.5 + (u < -T ? 0 : 0)]);
  }
  c.beginPath(); c.moveTo(-T - 46, 6);
  for (const p of pts) c.lineTo(p[0], p[1]);
  c.lineTo(PAR_FACE_U + 4, 6); c.closePath();
  const g = c.createLinearGradient(0, -22, 0, 6);
  g.addColorStop(0, parRgb(P.snow)); g.addColorStop(1, parRgb(P.snowLo));
  c.fillStyle = g; c.fill();
  c.strokeStyle = parRgb(P.line, 0.55); c.lineWidth = 1.6;
  c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
  for (const p of pts) c.lineTo(p[0], p[1]);
  c.stroke();
}

// cor [r, g, b] para o número que o Kairos aceita
function parHex(c) { return ((c[0] | 0) << 16) | ((c[1] | 0) << 8) | (c[2] | 0); }

// ---------------------------------------------------------------- rocha bruta
defineParede('rock', {
  tone: [128, 122, 116], blend: 0.55, opts: ['wet', 'glow'],
  sound: 'prpBreakStone',
  palette(P, st, o) {
    P.fresh = parMix(P.face, P.hi, 0.6);
    if (o.glow) { P.ember = o.glow.rgb || [255, 120, 40]; P.dust = parMix(P.face, [120, 90, 80], 0.4); }
    return P;
  },
  layout(K) {
    const rr = K.rr(1), T = K.T;
    // silhueta de dentro: borda irregular de rocha (saliências e reentrâncias)
    K.edge = [];
    for (let y = 0; y > PAR_TOP - 60; y -= 34 + rr() * 40) K.edge.push([-T + (rr() - 0.5) * 16 - (y > -40 ? 10 : 0), y - T * PAR_RISE]);
    // estratos: camadas quase horizontais, com um mergulho leve
    K.strata = [];
    let y = -26 - rr() * 30;
    while (y > PAR_TOP + 40) {
      const dip = (rr() - 0.5) * 0.16, pts = [];
      for (let u = -T - 18; u <= PAR_FACE_U + 12; u += 14 + rr() * 10) pts.push([u, y + dip * u + (rr() - 0.5) * 7 + (u < 0 ? u * PAR_RISE : 0)]);
      K.strata.push(pts);
      y -= 64 + rr() * 70;
    }
    // fraturas: quebram cada camada em facetas
    K.cuts = [];
    for (let i = 0; i < K.strata.length - 1; i++) {
      const nCut = 1 + ((rr() * 2.6) | 0);
      for (let k = 0; k < nCut; k++) K.cuts.push({ i, u: 6 + rr() * (PAR_FACE_U - 10), lean: (rr() - 0.5) * 14 });
    }
    // veias (lava): sobem pela face
    K.veins = [];
    for (let i = 0; i < 8; i++) {
      let u = 8 + rr() * 120, yy = -20 - rr() * 470;
      const pts = [[u, yy]];
      for (let k = 0; k < 5; k++) { u = clamp(u + (rr() - 0.4) * 40, 4, PAR_FACE_U); yy -= 26 + rr() * 46; pts.push([u, yy]); }
      K.veins.push(pts);
    }
  },
  paint(c, K) {
    const P = K.P, T = K.T, rr = K.rr(2);
    const yAt = (pts, u) => { for (let i = 1; i < pts.length; i++) if (pts[i][0] >= u) { const a = pts[i - 1], b = pts[i]; return a[1] + (b[1] - a[1]) * (u - a[0]) / (b[0] - a[0] || 1); } return pts[pts.length - 1][1]; };
    // corpo inteiro (silhueta irregular)
    c.beginPath(); c.moveTo(PAR_FACE_U + 4, 2); c.lineTo(K.edge[0][0], 2);
    for (const p of K.edge) c.lineTo(p[0], p[1]);
    c.lineTo(PAR_FACE_U + 4, PAR_TOP - 60); c.closePath();
    c.fillStyle = parRgb(P.face); c.fill();
    c.save(); c.clip();
    // camadas: tons alternados, a de cima faz beiral (luz em cima, sombra embaixo)
    for (let i = 0; i <= K.strata.length; i++) {
      const lo = i ? K.strata[i - 1] : [[-T - 30, 6], [PAR_FACE_U + 12, 6]], hi = K.strata[i] || [[-T - 30, PAR_TOP - 80], [PAR_FACE_U + 12, PAR_TOP - 80]];
      c.beginPath(); c.moveTo(lo[0][0], lo[0][1]);
      for (const p of lo) c.lineTo(p[0], p[1]);
      for (let k = hi.length - 1; k >= 0; k--) c.lineTo(hi[k][0], hi[k][1]);
      c.closePath();
      const t = rr();
      c.fillStyle = parRgb(parMix(P.face, t < 0.5 ? P.lo : P.hi, 0.18 + 0.3 * rr())); c.fill();
    }
    // facetas: cada fratura deixa um lado na sombra
    for (const f of K.cuts) {
      const lo = K.strata[f.i], hi = K.strata[f.i + 1];
      if (!hi) continue;
      const ya = yAt(lo, f.u), yb = yAt(hi, f.u + f.lean), w = 5 + rr() * 9;
      parPoly(c, [[f.u, ya], [f.u + f.lean, yb], [f.u + f.lean + w, yb + 3], [f.u + w * 0.6, ya]]);
      c.fillStyle = parRgb(P.lo, 0.42); c.fill();
      parPoly(c, [[f.u - 18 - rr() * 16, ya], [f.u + f.lean * 0.5 - 6, (ya + yb) / 2], [f.u, ya]]);
      c.fillStyle = parRgb(P.hi, 0.25); c.fill();
      c.strokeStyle = parRgb(P.line, 0.6); c.lineWidth = 1.8;
      c.beginPath(); c.moveTo(f.u, ya); c.lineTo(f.u + f.lean * 0.5 + (rr() - 0.5) * 5, (ya + yb) / 2); c.lineTo(f.u + f.lean, yb); c.stroke();
    }
    for (const pts of K.strata) {
      c.fillStyle = parRgb(P.shadow, 0.24);
      c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
      for (const p of pts) c.lineTo(p[0], p[1]);
      for (let k = pts.length - 1; k >= 0; k--) c.lineTo(pts[k][0], pts[k][1] + 8);
      c.closePath(); c.fill();
      c.strokeStyle = parRgb(P.hi, 0.6); c.lineWidth = 1.6;
      c.save(); c.translate(0, -2); parLine(c, pts); c.stroke(); c.restore();
      c.strokeStyle = parRgb(P.line, 0.82); c.lineWidth = 2.6; parLine(c, pts); c.stroke();
    }
    // textura: grão de pedra e fissuras curtas
    for (let i = 0; i < 260; i++) {
      const u = -T + rr() * (PAR_FACE_U + T), y = -rr() * 980;
      c.fillStyle = parRgb(rr() < 0.5 ? P.lo : P.hi, 0.35 + rr() * 0.25);
      c.beginPath(); c.arc(u, y, 0.8 + rr() * 1.6, 0, TAU); c.fill();
    }
    c.lineCap = 'round';
    for (let i = 0; i < 46; i++) {
      const u = rr() * PAR_FACE_U, y = -20 - rr() * 940, L = 8 + rr() * 18, a = (rr() - 0.5) * 1.2 + (rr() < 0.5 ? Math.PI / 2 : 0);
      c.strokeStyle = parRgb(P.line, 0.3); c.lineWidth = 1.1;
      c.beginPath(); c.moveTo(u, y); c.lineTo(u + Math.cos(a) * L * 0.5, y + Math.sin(a) * L * 0.5 + 2); c.lineTo(u + Math.cos(a) * L, y + Math.sin(a) * L); c.stroke();
    }
    // face de dentro: a faixa entre a borda e a crista fica à sombra
    c.beginPath(); c.moveTo(K.edge[0][0] - 20, 4);
    for (const p of K.edge) c.lineTo(p[0], p[1]);
    for (let y = PAR_TOP - 40; y <= 4; y += 40) c.lineTo(Math.sin(y * 0.031) * 3, y);
    c.closePath();
    c.fillStyle = parRgb(P.side, 0.55); c.fill();
    if (K.o.wet) {
      for (const pts of K.strata) for (let k = 0; k < 5; k++) {
        const u = 6 + rr() * (PAR_FACE_U - 10), y0 = yAt(pts, u) + 6, L = 26 + rr() * 70;
        c.strokeStyle = parRgb(P.lo, 0.3); c.lineWidth = 2 + rr() * 2;
        c.beginPath(); c.moveTo(u, y0); c.lineTo(u + (rr() - 0.5) * 4, y0 + L); c.stroke();
        c.strokeStyle = parRgb(P.rim, 0.32); c.lineWidth = 1;
        c.beginPath(); c.moveTo(u - 2, y0 + 3); c.lineTo(u - 2.6, y0 + L * 0.6); c.stroke();
      }
    }
    if (K.o.glow) {
      c.lineCap = 'round'; c.lineJoin = 'round';
      for (const v of K.veins) { c.strokeStyle = parRgb(P.deep, 0.95); c.lineWidth = 5; parLine(c, v); c.stroke(); c.strokeStyle = parRgb(parMix(P.deep, P.ember, 0.4)); c.lineWidth = 1.8; parLine(c, v); c.stroke(); }
    }
    c.restore();
    parShade(c, K);
    // contorno irregular e crista da quina
    c.lineCap = 'round'; c.lineJoin = 'round';
    c.strokeStyle = parRgb(P.rim, 0.62); c.lineWidth = 2.2;
    c.save(); c.translate(3, -1); c.beginPath(); c.moveTo(K.edge[0][0], K.edge[0][1]); for (const p of K.edge) c.lineTo(p[0], p[1]); c.stroke(); c.restore();
    c.strokeStyle = parRgb(P.line, 0.92); c.lineWidth = 3.4;
    c.beginPath(); c.moveTo(PAR_FACE_U + 4, 0); c.lineTo(0, 0); c.lineTo(K.edge[0][0], K.edge[0][1]);
    for (const p of K.edge) c.lineTo(p[0], p[1]);
    c.stroke();
    c.strokeStyle = parRgb(P.line, 0.45); c.lineWidth = 1.6;
    c.beginPath(); for (let y = 0; y >= PAR_TOP; y -= 40) c.lineTo(Math.sin(y * 0.031) * 3, y); c.stroke();
  },
  glow(c, K) {
    const P = K.P;
    c.lineCap = 'round'; c.lineJoin = 'round';
    c.shadowColor = parRgb(P.ember, 0.9); c.shadowBlur = 14;
    for (const v of K.veins) { c.strokeStyle = parRgb(P.ember, 0.85); c.lineWidth = 3.2; parLine(c, v); c.stroke(); }
    c.shadowBlur = 0;
    for (const v of K.veins) { c.strokeStyle = parRgb(parMix(P.ember, PAR_WHITE, 0.55)); c.lineWidth = 1.2; parLine(c, v); c.stroke(); }
  },
  damage(c, K, n) {
    const P = K.P, T = K.T, R = PAR_RISE, r1 = K.rr(11);
    // lasca solta: rocha nova (mais clara) com facetas e contorno
    // lasca arrancada: cratera com o fundo de rocha nova
    const spall = pts => parHole(c, pts, P, { w: 2.4, fill: parMix(P.face, PAR_INK, 0.5), crater: { floor: P.fresh, dx: 3, dy: 4 } });
    spall(parBlob(r1, 22, -178, 13, 7, 0.8, 0.5));
    spall(parBlob(r1, 9, -292, 9, 6, 0.8, 0.5));
    parCracks(c, [
      ...parCrackTree(r1, 1, -204, -0.15, 124, 2, 3.2),
      ...parCrackTree(r1, 30, -186, 0.7, 60, 1, 2.2),
      { pts: parCrackPts(r1, 0, -204, Math.PI + 0.45, T * 1.2), w: 2.6 },
    ], P);
    if (n < 2) return;
    const r2 = K.rr(23);
    spall([[-T - 6, -170 - T * R], [-2, -164], [26, -176], [34, -214], [18, -252], [-6, -262], [-T - 4, -258 - T * R]]);
    spall(parBlob(r2, 44, -330, 15, 7, 0.7, 0.5));
    parCracks(c, [
      ...parCrackTree(r2, 34, -214, -0.2, 100, 2, 3),
      ...parCrackTree(r2, 1, -96, -0.05, 110, 2, 3),
      ...parCrackTree(r2, 1, -380, -0.35, 100, 2, 2.8),
      { pts: parCrackPts(r2, 0, -96, Math.PI + 0.4, T * 1.2), w: 2.4 },
    ], P);
    parRubble(c, r2, P, 12, -T - 40, 54, [P.face, P.fresh, P.lo]);
  },
  mark(rr, u, y, k) { return parMarkStar(rr, u, y, k); },
  burst(x, y, dir, k, K) {
    const P = K.P;
    parBurst('DEBRIS', x, y, 8 * k, { dir, spread: 100, speed: 540 * k, size: 5, life: 1.3, drag: 0.4, grav: 1500, vr: 14, rgb: P.face });
    parBurst('DEBRIS', x, y, 4 * k, { dir, spread: 80, speed: 420 * k, size: 3, life: 1.2, drag: 0.4, grav: 1500, vr: 14, rgb: P.fresh });
    parBurst('DUST', x, y, 9 * k, { dir, spread: 130, speed: 250, size: 20, life: 0.8, alpha: 0.36, grow: 1.7, drag: 3, rgb: P.dust });
    if (K.o.glow) parBurst('EMBER', x, y, 10 * k, { dir, spread: 110, speed: 380, size: 5, life: 0.8, drag: 1.6, grav: 200, alpha: 1, rgb: P.ember });
    parDebris3d(K, 'rock', x, y, 4 * k, { dir, spread: 80, speed: 520, size: 10, life: 1.5, colors: [parHex(P.face), parHex(P.fresh)] });
  },
});

// ---------------------------------------------------------------- tijolo
const P_BRICKS = 5; // tons de tijolo na paleta
defineParede('brick', {
  tone: [150, 80, 62], blend: 0.22, opts: ['bw', 'bh'], // bw × bh: tamanho do tijolo (para casar com a parede mantida)
  sound: 'prpBreakStone',
  palette(P, st) {
    P.mortar = parMix(parMix([196, 186, 168], st.sky[1], 0.25), P.face, 0.18);
    P.bricks = [P.face, parMix(P.face, [170, 70, 52], 0.3), parMix(P.face, P.hi, 0.25), parMix(P.face, PAR_INK, 0.22), parMix(P.face, [120, 96, 80], 0.35)];
    P.dust = parMix(P.face, [210, 180, 160], 0.4);
    P.crack = parMix(PAR_INK, P.face, 0.15);
    return P;
  },
  layout(K) {
    const rr = K.rr(1);
    K.bh = K.o.bh || 21; K.bw = K.o.bw || 46;
    const bw = K.bw;
    K.bricks = [];
    let row = 0;
    for (let y = 0; y > PAR_TOP - 30; y -= K.bh, row++) {
      let u = row % 2 ? -bw / 2 : 0;
      while (u < PAR_FACE_U) { K.bricks.push({ u0: u, u1: u + bw, y0: y, y1: y - K.bh, t: (rr() * P_BRICKS) | 0, chip: rr() < 0.12, row }); u += bw; }
    }
  },
  paint(c, K) {
    const P = K.P, T = K.T, R = PAR_RISE, rr = K.rr(2), bh = K.bh;
    parSidePath(c, K); c.fillStyle = parRgb(parMix(P.mortar, PAR_INK, 0.2)); c.fill();
    c.save(); parSidePath(c, K); c.clip();
    for (let y = 0, row = 0; y > PAR_TOP - 30; y -= bh, row++) {
      const cuts = row % 2 ? [0, -T * 0.5, -T] : [0, -T];
      for (let k = 0; k < cuts.length - 1; k++) {
        const a = cuts[k] - (k ? 1.2 : 0), b = cuts[k + 1] + 1.2;
        const col = parMix(P.bricks[(rr() * P_BRICKS) | 0], PAR_INK, 0.18);
        parPoly(c, [[a, y - 1.3 + a * R], [a, y - bh + 1.3 + a * R], [b, y - bh + 1.3 + b * R], [b, y - 1.3 + b * R]]);
        c.fillStyle = parRgb(col); c.fill();
      }
    }
    c.restore();
    c.save(); parFaceClip(c);
    c.fillStyle = parRgb(P.mortar); c.fillRect(0, PAR_TOP, PAR_FACE_U + 4, -PAR_TOP);
    for (const b of K.bricks) {
      parBevel(c, b.u0 + 1.3, b.y1 + 1.3, b.u1 - 1.3, b.y0 - 1.3, P.bricks[b.t], P, { cut: 1.4, w: 1.2, hiA: 0.5, loA: 0.6, inkA: 0.32 });
      parSpeckle(c, rr, b.u0, b.y1, b.u1, b.y0, 3, rr() < 0.5 ? P.hi : P.lo, 0.35);
      if (b.chip) { parPoly(c, [[b.u1 - 1.3, b.y1 + 1.3], [b.u1 - 8, b.y1 + 1.3], [b.u1 - 1.3, b.y1 + 7]]); c.fillStyle = parRgb(P.mortar); c.fill(); }
    }
    // eflorescência: manchas claras de sal nas fiadas de baixo
    for (let i = 0; i < 4; i++) {
      const u = 10 + rr() * 120, y = -20 - rr() * 120, g = c.createRadialGradient(u, y, 0, u, y, 26);
      g.addColorStop(0, parRgb(P.mortar, 0.28)); g.addColorStop(1, parRgb(P.mortar, 0));
      c.fillStyle = g; c.fillRect(u - 26, y - 26, 52, 52);
    }
    c.restore();
    parShade(c, K);
    parEdges(c, K);
  },
  damage(c, K, n) {
    const P = K.P, T = K.T, R = PAR_RISE, r1 = K.rr(11), bh = K.bh, bw = K.bw;
    // rachadura em escada pelas juntas, saindo da quina
    const stair = (rr, y0, dir, steps) => {
      const pts = [[0, y0]];
      let u = 0, y = y0;
      for (let i = 0; i < steps; i++) {
        const row = Math.round(-y / bh), off = row % 2 ? bw / 2 : 0;
        const next = Math.ceil((u + 4 + off) / bw) * bw - off + bw * ((rr() * 1.4) | 0);
        u = next; pts.push([u + (rr() - 0.5) * 2, y]);
        y += dir * bh; pts.push([u + (rr() - 0.5) * 2, y]);
      }
      return { pts, w: 2.6 };
    };
    const yRow = y => -Math.round(-y / bh) * bh;
    parCracks(c, [
      stair(r1, yRow(-210), -1, 5), stair(r1, yRow(-210), 1, 3),
      { pts: parCrackPts(r1, 0, yRow(-210), Math.PI + 0.42, T * 1.1), w: 2.4 },
    ], P);
    // tijolos trincados e quinas lascadas perto do baque
    for (const b of K.bricks) {
      if (b.u0 > 70 || b.y0 < -330 || b.y1 > -120 || r1() > 0.3) continue;
      parCracks(c, [{ pts: parCrackPts(r1, b.u0 + 8 + r1() * 20, b.y0 - 2, -Math.PI / 2 + (r1() - 0.5) * 0.8, bh * 0.9, 0.8), w: 1.6 }], P);
      if (r1() < 0.5) parHole(c, [[b.u0 + 1.3, b.y1 + 1.3], [b.u0 + 9, b.y1 + 1.3], [b.u0 + 1.3, b.y1 + 8]], P, { w: 1.2, fill: P.mortar });
    }
    if (n < 2) return;
    const r2 = K.rr(23);
    // tijolos arrancados em volta do baque, com a fiada de trás aparecendo
    const gone = K.bricks.filter(b => { const cu = (b.u0 + b.u1) / 2, cy = (b.y0 + b.y1) / 2; return ((cu - 20) / 44) ** 2 + ((cy + 226) / 52) ** 2 < 1 && r2() < 0.85; });
    for (const b of gone) {
      const u0 = Math.max(b.u0, -T * 0.4), j = () => (r2() - 0.5) * 3;
      parHole(c, [[u0 + 1 + j(), b.y1 + 1], [b.u1 - 1 + j(), b.y1 + 1 + j()], [b.u1 - 1, b.y0 - 1], [u0 + 1, b.y0 - 1 + j()]], P, { w: 1.8, fill: parMix(P.deep, P.face, 0.2) });
      c.fillStyle = parRgb(parMix(P.deep, P.face, 0.42));
      c.fillRect(u0 + 6, b.y1 + 5, Math.max(4, b.u1 - u0 - 22), bh - 9);
    }
    // um tijolo meio solto, para fora
    const loose = K.bricks.find(b => b.u0 >= 20 && b.y0 <= -290 && b.y0 > -320);
    if (loose) {
      c.fillStyle = parRgb(PAR_INK, 0.45); c.fillRect(loose.u0 + 1, loose.y1 + 1, bw, bh);
      parBevel(c, loose.u0 - 3, loose.y1 + 3, loose.u1 - 5, loose.y0 + 3, P.bricks[1], P, { cut: 1.4, w: 1.2, inkA: 0.9 });
    }
    parCracks(c, [stair(r2, yRow(-110), -1, 4), stair(r2, yRow(-330), -1, 5), stair(r2, yRow(-330), 1, 2)], P);
    parRubble(c, r2, P, 12, -T - 36, 56, P.bricks);
  },
  mark(rr, u, y, k, K) { const m = parMarkStar(rr, u, y, k * 0.85); m.pitCol = K.P.mortar; return m; },
  burst(x, y, dir, k, K) {
    const P = K.P;
    for (let i = 0; i < 3; i++) parBurst('DEBRIS', x, y, 4 * k, { dir, spread: 90, speed: 500 * k, size: 4.2, life: 1.3, drag: 0.4, grav: 1500, vr: 14, rgb: P.bricks[i] });
    parBurst('DUST', x, y, 9 * k, { dir, spread: 120, speed: 240, size: 18, life: 0.8, alpha: 0.38, grow: 1.7, drag: 3, rgb: P.dust });
    parDebris3d(K, 'tile', x, y, 3 * k, { dir, spread: 70, speed: 480, size: 10, life: 1.5, colors: P.bricks.slice(0, 3).map(parHex) });
  },
});

// ---------------------------------------------------------------- telha vitrificada
// contorno de uma escama: reto em cima (escondido pela fiada de cima), meia-lua embaixo, base em yb
function parTilePts(u, yb, tw, th) {
  const r = tw / 2, pts = [[u, yb - th * 2], [u + tw, yb - th * 2], [u + tw, yb - r]];
  for (let i = 1; i < 10; i++) { const a = (i / 10) * Math.PI; pts.push([u + r + Math.cos(a) * r, yb - r + Math.sin(a) * r]); }
  pts.push([u, yb - r]);
  return pts;
}
defineParede('tile', {
  tone: [204, 160, 54], blend: 0.16, opts: [],
  T: 26,
  sound: 'prpBreakCeramic', hitSound: 'prpBreakCeramic',
  palette(P, st) {
    P.glaze = P.face;
    P.glazeHi = parMix(P.face, PAR_WHITE, 0.6);
    P.glazeLo = parMix(P.face, PAR_INK, 0.42);
    P.body = parMix([176, 96, 66], st.ink, 0.15);
    P.batten = parMix([92, 62, 44], st.ink, 0.2);
    P.side = parMix(P.body, PAR_INK, 0.28);
    P.dust = parMix(P.body, [220, 200, 180], 0.4);
    return P;
  },
  // telhas penduradas em escama, fiada sobre fiada (a de cima cobre o alto da de baixo), sobre um rodapé de barro
  layout(K) {
    const rr = K.rr(1);
    K.tw = 26; K.th = 17; K.base = 26;
    K.tiles = [];
    let row = 0;
    for (let yb = -K.base; yb > PAR_TOP - 40; yb -= K.th, row++) {
      for (let u = row % 2 ? -K.tw / 2 : 0; u < PAR_FACE_U; u += K.tw) K.tiles.push({ u, yb, row, t: rr() });
    }
  },
  paint(c, K) {
    const P = K.P, T = K.T, R = PAR_RISE, tw = K.tw, th = K.th, rr = K.rr(2);
    // face de dentro: as pontas das fiadas, uma escadinha de escamas recuando
    parSidePath(c, K); c.fillStyle = parRgb(P.side); c.fill();
    c.save(); parSidePath(c, K); c.clip();
    for (let yb = -K.base; yb > PAR_TOP - 40; yb -= th) {
      c.fillStyle = parRgb(P.glazeLo, 0.9);
      parPoly(c, [[0, yb], [0, yb - 5], [-T, yb - 5 - T * R], [-T, yb - T * R]]); c.fill();
      c.strokeStyle = parRgb(PAR_INK, 0.35); c.lineWidth = 1; parSideJoint(c, K, yb);
    }
    c.restore();
    c.save(); parFaceClip(c);
    c.fillStyle = parRgb(parMix(P.body, PAR_INK, 0.35)); c.fillRect(0, PAR_TOP, PAR_FACE_U + 4, -PAR_TOP);
    for (const t of K.tiles) {
      const pts = parTilePts(t.u, t.yb, tw, th);
      // sombra que esta escama joga na fiada de baixo
      c.fillStyle = parRgb(PAR_INK, 0.38);
      parPoly(c, pts.map(p => [p[0] + 1.5, p[1] + 3.5])); c.fill();
      const tone = parMix(P.glaze, t.t < 0.5 ? P.glazeLo : P.glazeHi, Math.abs(t.t - 0.5) * 0.5);
      const g = c.createLinearGradient(t.u, t.yb - th * 2, t.u + tw * 0.7, t.yb);
      g.addColorStop(0, parRgb(parMix(tone, PAR_INK, 0.3))); g.addColorStop(0.45, parRgb(tone)); g.addColorStop(0.8, parRgb(parMix(tone, P.glazeHi, 0.25))); g.addColorStop(1, parRgb(parMix(tone, PAR_INK, 0.25)));
      parPoly(c, pts); c.fillStyle = g; c.fill();
      c.strokeStyle = parRgb(P.line, 0.55); c.lineWidth = 1.2; c.stroke();
      // esmalte: o reflexo em crescente na barriga da escama e o lábio claro
      c.strokeStyle = parRgb(PAR_WHITE, 0.62); c.lineWidth = 1.5; c.lineCap = 'round';
      c.beginPath(); c.arc(t.u + tw / 2, t.yb - tw / 2 + 1, tw / 2 - 4, Math.PI * 0.62, Math.PI * 0.9); c.stroke();
      c.fillStyle = parRgb(PAR_WHITE, 0.5);
      c.beginPath(); c.arc(t.u + tw * 0.32, t.yb - th * 0.95, 1.6, 0, TAU); c.fill();
    }
    // rodapé de barro com friso
    parBevel(c, -2, -K.base, PAR_FACE_U + 6, 0, P.body, P, { cut: 0, w: 1.4, inkA: 0.8 });
    c.strokeStyle = parRgb(P.glazeLo, 0.9); c.lineWidth = 3; c.beginPath(); c.moveTo(0, -K.base + 5); c.lineTo(PAR_FACE_U + 6, -K.base + 5); c.stroke();
    c.restore();
    parShade(c, K);
    parEdges(c, K);
    void rr;
  },
  damage(c, K, n) {
    const P = K.P, T = K.T, tw = K.tw, th = K.th, r1 = K.rr(11);
    const near = (cu, cy, ru, ry, p) => K.tiles.filter(t => ((t.u + tw / 2 - cu) / ru) ** 2 + ((t.yb - th / 2 - cy) / ry) ** 2 < 1 && r1() < p);
    // esmalte lascado (aparece o barro) e escamas trincadas
    for (const t of near(22, -206, 46, 70, 0.4)) parHole(c, parBlob(r1, t.u + tw * (0.3 + r1() * 0.4), t.yb - th * (0.4 + r1() * 0.6), 2.5 + r1() * 3.5, 6, 0.8, 0.6), P, { fill: P.body, w: 1.1, lip: P.glazeHi });
    const cr = [];
    for (const t of near(20, -200, 50, 90, 0.35)) cr.push({ pts: parCrackPts(r1, t.u + 4 + r1() * (tw - 8), t.yb - th * 1.6, Math.PI / 2 + (r1() - 0.5) * 0.9, th * 1.4, 0.7), w: 1.5 });
    cr.push({ pts: parCrackPts(r1, 0, -206, Math.PI + 0.45, T * 1.1), w: 2.2 });
    parCracks(c, cr, P);
    if (n < 2) return;
    const r2 = K.rr(23);
    // escamas que caíram: o barro e o sarrafo aparecem; uma ficou pendurada torta
    const gone = near(24, -214, 36, 52, 0.8);
    for (const t of gone) {
      const pts = parTilePts(t.u, t.yb, tw, th);
      parHole(c, pts, P, { w: 1.6, fill: parMix(P.body, PAR_INK, 0.2) });
      c.fillStyle = parRgb(P.batten); c.fillRect(t.u + 1, t.yb - th * 1.5, tw - 2, 4);
      c.strokeStyle = parRgb(PAR_INK, 0.55); c.lineWidth = 1; c.strokeRect(t.u + 1, t.yb - th * 1.5, tw - 2, 4);
      c.fillStyle = parRgb(PAR_INK, 0.8); c.beginPath(); c.arc(t.u + tw / 2, t.yb - th * 1.5 + 2, 1.4, 0, TAU); c.fill();
    }
    c.save(); c.translate(52, -170); c.rotate(0.5);
    const hang = parTilePts(-tw / 2, th, tw, th);
    c.fillStyle = parRgb(PAR_INK, 0.35); parPoly(c, hang.map(p => [p[0] + 3, p[1] + 3])); c.fill();
    parPoly(c, hang); c.fillStyle = parRgb(P.glaze); c.fill();
    c.strokeStyle = parRgb(P.line, 0.9); c.lineWidth = 1.5; c.stroke();
    c.strokeStyle = parRgb(PAR_WHITE, 0.6); c.beginPath(); c.arc(0, th - tw / 2 + 1, tw / 2 - 4, Math.PI * 0.62, Math.PI * 0.9); c.stroke();
    c.restore();
    parCracks(c, [{ pts: parCrackPts(r2, 0, -110, -0.2, 60, 0.5), w: 2 }, { pts: parCrackPts(r2, 0, -320, -0.35, 70, 0.5), w: 2 }], P);
    parRubble(c, r2, P, 12, -T - 34, 50, [P.glaze, P.glazeLo, P.body]);
  },
  mark(rr, u, y, k, K) { const m = parMarkStar(rr, u, y, k * 0.8); m.pitCol = K.P.body; return m; },
  burst(x, y, dir, k, K) {
    const P = K.P;
    parBurst('DEBRIS', x, y, 6 * k, { dir, spread: 90, speed: 540 * k, size: 4, life: 1.3, drag: 0.4, grav: 1500, vr: 16, rgb: P.glaze });
    parBurst('DEBRIS', x, y, 4 * k, { dir, spread: 80, speed: 440 * k, size: 3.4, life: 1.2, drag: 0.4, grav: 1500, vr: 16, rgb: P.body });
    parBurst('SPARK', x, y, 5 * k, { dir, spread: 80, speed: 520, size: 1.6, life: 0.3, drag: 3, rgb: P.glazeHi });
    parBurst('DUST', x, y, 6 * k, { dir, spread: 120, speed: 220, size: 16, life: 0.7, alpha: 0.32, grow: 1.6, drag: 3, rgb: P.dust });
    parDebris3d(K, 'tile', x, y, 4 * k, { dir, spread: 80, speed: 500, size: 9, life: 1.5, colors: [parHex(P.glaze), parHex(P.glazeLo), parHex(P.body)] });
  },
});
