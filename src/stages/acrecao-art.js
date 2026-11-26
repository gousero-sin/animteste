// Disco de Acreção, a pintura: céu preto com estrelas curvadas pela lente, o buraco com o anel de fótons e a parte de
// trás do disco dobrada por cima, o disco em perspectiva (o fundo claro da luta), destroços e pedras em órbita, pilares
// de basalto inclinados para o buraco, a laje de vidro vulcânico e as brasas. O que é parado vai em folhas do Biombo;
// o que se move (riscos do disco, corpos, pedras, partículas) é desenhado por cima, a cada quadro.
'use strict';

const ACR_INK = 'rgb(36,20,28)';
// do branco (borda de dentro, mais quente) ao laranja (borda de fora, atrás da luta)
const ACR_DISC_STOPS = [[0, [255, 252, 244]], [0.25, [255, 236, 202]], [0.5, [255, 206, 154]], [0.75, [246, 166, 114]], [1, [222, 124, 88]]];
const ACR_RINGS = 30, ACR_SECTORS = 160;
// folhas, em unidades da camada do céu ([x, y, w, h]; y = 0 é a linha do chão)
const ACR_BOX = {
  stars: [-2600, -2600, 6000, ACR_HOLE.y + 2770],
  far: [-1500, ACR_HOLE.y - 250, 3800, 300],
  near: [-3800, ACR_HOLE.y - 70, 8400, 610 - ACR_HOLE.y],
  hole: [ACR_HOLE.x - 530, ACR_HOLE.y - 510, 1060, 1020],
};
const ACR_SLAB_X = 1500;
const ACR_LEAN = 0.04;   // os pilares tombam para dentro, na direção do buraco
// colunas de basalto, da face da parede para fora (u), com a altura do topo quebrado
const ACR_COLS = [
  { u: 0, w: 60, top: -1180, cap: 34 }, { u: 50, w: 68, top: -1330, cap: -26 }, { u: 108, w: 62, top: -1060, cap: 40 },
  { u: 160, w: 74, top: -1420, cap: 30 }, { u: 226, w: 84, top: -1260, cap: -36 },
];

// juntas das colunas e veios da laje: sorteio fixo, feito uma vez
const ACR_JOINTS = (() => {
  const rr = rng(ACR_SEED + 41);
  return ACR_COLS.map(c => {
    const out = [];
    for (let y = -120 - rr() * 120; y > c.top + 60; y -= 160 + rr() * 140) out.push(y, (rr() - 0.5) * 14);
    return out;
  });
})();
const ACR_VEINS = (() => {
  const rr = rng(ACR_SEED + 53), out = [];
  for (let i = 0; i < 18; i++) {
    let x = -ACR_SLAB_X + 80 + i * 168 + rr() * 110, y = 15;
    const pts = [x, y];
    for (let k = 0; k < 5; k++) { x += (rr() - 0.5) * 96; y += 26 + rr() * 64; pts.push(x, y); }
    out.push(pts);
  }
  return out;
})();

const acrRgb = (c, a) => (a === undefined ? `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})` : `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`);

function acrDiscColor(t, k) {
  t = clamp(t, 0, 1);
  let i = 0;
  while (i < ACR_DISC_STOPS.length - 2 && t > ACR_DISC_STOPS[i + 1][0]) i++;
  const [p0, c0] = ACR_DISC_STOPS[i], [p1, c1] = ACR_DISC_STOPS[i + 1], u = (t - p0) / (p1 - p0);
  return [0, 1, 2].map(j => Math.min(255, lerp(c0[j], c1[j], u) * k));
}

// ---------- folhas estáticas ----------
// metade do disco: far = a de trás (sin > 0, atrás do buraco), senão a da frente. Quadriláteros com um fio de sobra
// para não abrir costura entre eles; a borda de dentro e a de fora somem aos poucos.
function acrPaintDisc(c, far) {
  const D = ACR_DISC, dr = (D.rOut - D.rIn) / ACR_RINGS, dth = TAU / ACR_SECTORS, rr = rng(ACR_SEED + 31);
  const A = [0, 0, 0], B = [0, 0, 0], C = [0, 0, 0], E = [0, 0, 0];
  for (let i = 0; i < ACR_RINGS; i++) {
    const r0 = D.rIn + i * dr, r1 = r0 + dr * 1.05, t = i / (ACR_RINGS - 1);
    const band = 0.9 + rr() * 0.17, edge = Math.min(1, (i + 0.6) / 2.2, (ACR_RINGS - i) / 3.2);
    for (let j = 0; j < ACR_SECTORS; j++) {
      const a0 = -Math.PI + j * dth, a1 = a0 + dth * 1.07, mid = a0 + dth / 2;
      if ((Math.sin(mid) > 0) !== far) continue;
      acrProject(r0, a0, A); acrProject(r1, a0, B); acrProject(r1, a1, C); acrProject(r0, a1, E);
      if (Math.min(A[1], B[1], C[1], E[1]) > 520) continue;
      // a metade que vem na direção de quem olha é mais clara (o lado esquerdo)
      const col = acrDiscColor(t, band * (1 - 0.14 * Math.cos(mid)) * (far ? 0.86 : 1));
      c.fillStyle = acrRgb(col, edge.toFixed(3));
      c.beginPath();
      c.moveTo(A[0], A[1]); c.lineTo(B[0], B[1]); c.lineTo(C[0], C[1]); c.lineTo(E[0], E[1]);
      c.closePath(); c.fill();
    }
  }
}

// estrelas: cada uma é empurrada para fora do buraco e esticada num arco em volta dele (lente gravitacional)
function acrPaintStars(c) {
  const H = ACR_HOLE, b = ACR_BOX.stars, rr = rng(ACR_SEED + 11), E2 = Math.pow(H.R * 1.5, 2);
  const dots = [];
  c.lineCap = 'round';
  for (let i = 0; i < 560; i++) {
    const x = b[0] + rr() * b[2], y = b[1] + rr() * b[3], size = 1.2 + rr() * rr() * 3.4, a = 0.35 + rr() * 0.6;
    const dx = x - H.x, dy = y - H.y, rho = Math.hypot(dx, dy);
    if (rho < H.R * 1.1) continue;
    const rp = (rho + Math.sqrt(rho * rho + 4 * E2)) / 2, phi = Math.atan2(dy, dx), L = clamp((E2 / (rp * rp)) * 1.3, 0, 1.1);
    const sy = H.y + Math.sin(phi) * rp;
    if (sy > H.y + 110) continue; // embaixo é o disco
    if (L * rp < 3) { dots.push(H.x + Math.cos(phi) * rp, sy, size, a); continue; }
    c.strokeStyle = `rgba(236,232,255,${a.toFixed(3)})`;
    c.lineWidth = size;
    c.beginPath(); c.arc(H.x, H.y, rp, phi - L / 2, phi + L / 2); c.stroke();
  }
  c.fillStyle = 'rgba(232,230,255,0.8)';
  c.beginPath();
  for (let i = 0; i < dots.length; i += 4) c.rect(dots[i], dots[i + 1], dots[i + 2], dots[i + 2]);
  c.fill();
}

// o buraco: halo, a imagem de trás do disco dobrada por cima, a imagem fina por baixo, a sombra e o anel de fótons.
// lit = a folha "acesa", só luz, colada com 'lighter' no pulso do disco
function acrPaintHole(c, lit) {
  const H = ACR_HOLE, R = H.R;
  if (!lit) {
    const g = c.createRadialGradient(H.x, H.y, R * 0.9, H.x, H.y, R * 2.6);
    g.addColorStop(0, 'rgba(255,190,130,0.42)'); g.addColorStop(0.45, 'rgba(255,150,96,0.14)'); g.addColorStop(1, 'rgba(255,150,96,0)');
    c.fillStyle = g;
    c.fillRect(H.x - R * 2.6, H.y - R * 2.6, R * 5.2, R * 5.2);
  }
  const g = c.createRadialGradient(H.x, H.y, R * 1.02, H.x, H.y, R * 1.72);
  if (lit) {
    g.addColorStop(0, 'rgba(255,255,255,0.9)'); g.addColorStop(0.5, 'rgba(255,236,210,0.5)'); g.addColorStop(1, 'rgba(255,200,150,0)');
  } else {
    g.addColorStop(0, 'rgb(255,252,244)'); g.addColorStop(0.32, 'rgba(255,220,170,0.96)');
    g.addColorStop(0.72, 'rgba(244,156,104,0.62)'); g.addColorStop(1, 'rgba(210,104,74,0)');
  }
  c.fillStyle = g;
  c.beginPath();
  c.ellipse(H.x, H.y, R * 1.78, R * 1.7, 0, Math.PI, TAU);
  c.ellipse(H.x, H.y, R * 1.02, R * 1.02, 0, TAU, Math.PI, true);
  c.closePath(); c.fill();
  c.lineCap = 'round';
  c.strokeStyle = lit ? 'rgba(255,255,255,0.6)' : 'rgba(255,228,196,0.72)';
  c.lineWidth = R * 0.07;
  c.beginPath(); c.arc(H.x, H.y, R * 1.1, 0.12, Math.PI - 0.12); c.stroke();
  if (!lit) {
    c.fillStyle = '#000';
    c.beginPath(); c.arc(H.x, H.y, R, 0, TAU); c.fill();
  }
  c.strokeStyle = lit ? 'rgba(255,255,255,1)' : 'rgba(255,246,232,0.95)';
  c.lineWidth = R * 0.034;
  c.beginPath(); c.arc(H.x, H.y, R * 1.026, 0, TAU); c.stroke();
}

// ---------- coisas que se movem ----------
function acrDrawStreaks(ctx, W, far) {
  const P = [0, 0, 0], k = (0.7 + 0.5 * W.pulse) * W.light;
  ctx.lineCap = 'round';
  for (const s of W.streaks) {
    const th = s.th0 + acrOmega(s.r) * ACR_DISC_SLOW * W.discClock, mid = th - s.len / 2;
    if ((Math.sin(mid) > 0) !== far) continue;
    acrProject(s.r, mid, P);
    if (P[1] > 600) continue;
    ctx.lineWidth = s.w / P[2];
    ctx.strokeStyle = `rgba(255,250,238,${(s.a * k).toFixed(3)})`;
    ctx.beginPath();
    for (let i = 0; i <= 6; i++) {
      acrProject(s.r, th - (s.len * i) / 6, P);
      if (i) ctx.lineTo(P[0], P[1]); else ctx.moveTo(P[0], P[1]);
    }
    ctx.stroke();
  }
}

function acrPolyPath(ctx, pts) {
  ctx.beginPath();
  ctx.moveTo(pts[0], pts[1]);
  for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]);
  ctx.closePath();
}

// pedras dos pilares: projetadas no plano do disco; esquentam e somem perto do horizonte
function acrDrawStones(ctx, W, far) {
  const P = [0, 0, 0], D = ACR_DISC;
  for (const s of W.stones) {
    if ((Math.sin(s.th) > 0) !== far) continue;
    acrProject(s.r, s.th, P);
    const k = s.size / P[2], fade = clamp((s.r - D.rH) / 0.05, 0, 1), heat = clamp(1 - (s.r - D.rH) / 0.3, 0, 1);
    if (fade <= 0.01 || P[1] > 700) continue;
    ctx.save();
    ctx.globalAlpha *= fade;
    ctx.translate(P[0], P[1]); ctx.rotate(s.rot); ctx.scale(k, k);
    acrPolyPath(ctx, s.pts);
    ctx.fillStyle = `rgb(${Math.round(lerp(78, 255, heat))},${Math.round(lerp(50, 170, heat))},${Math.round(lerp(54, 110, heat))})`;
    ctx.fill();
    ctx.strokeStyle = ACR_INK; ctx.lineWidth = 2 / Math.max(0.5, k * (1 - heat * 0.6));
    ctx.stroke();
    ctx.restore();
  }
}

const ACR_TONE = {
  far: { fill: 'rgb(48,30,38)', ink: 'rgb(18,10,16)', rim: 'rgba(255,176,118,0.55)' },
  near: { fill: 'rgb(108,72,72)', ink: ACR_INK, rim: 'rgb(255,216,174)' },
};

function acrDrawColumnPiece(ctx, s) {
  const w = s * 0.34, h = s * 1.5;
  ctx.beginPath();
  ctx.moveTo(-w / 2, -h / 2 + 6); ctx.lineTo(-w / 6, -h / 2); ctx.lineTo(w / 4, -h / 2 + 10); ctx.lineTo(w / 2, -h / 2 + 3);
  ctx.lineTo(w / 2, h / 2 - 8); ctx.lineTo(w / 5, h / 2); ctx.lineTo(-w / 3, h / 2 - 12); ctx.lineTo(-w / 2, h / 2 - 4);
  ctx.closePath();
}

function acrDrawHullPiece(ctx, s) {
  ctx.beginPath();
  ctx.moveTo(-s * 0.6, -s * 0.12); ctx.quadraticCurveTo(0, -s * 0.42, s * 0.62, -s * 0.16);
  ctx.lineTo(s * 0.5, s * 0.02); ctx.lineTo(s * 0.56, s * 0.12); ctx.quadraticCurveTo(0, -s * 0.12, -s * 0.48, s * 0.1);
  ctx.lineTo(-s * 0.54, -s * 0.02);
  ctx.closePath();
}

function acrDrawBody(ctx, b, T) {
  ctx.save();
  ctx.translate(b.x, b.y);
  ctx.rotate(b.rot);
  if (b.kind === 'column') acrDrawColumnPiece(ctx, b.size);
  else if (b.kind === 'hull') acrDrawHullPiece(ctx, b.size);
  else acrPolyPath(ctx, b.pts);
  ctx.fillStyle = T.fill; ctx.fill();
  ctx.strokeStyle = T.ink; ctx.lineWidth = b.size > 40 ? 3 : 2; ctx.stroke();
  if (b.kind === 'column') {
    ctx.strokeStyle = 'rgba(30,16,22,0.5)'; ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (const f of [-0.09, 0, 0.09]) { ctx.moveTo(b.size * f, -b.size * 0.6); ctx.lineTo(b.size * f, b.size * 0.6); }
    ctx.stroke();
  } else if (b.kind === 'hull') {
    ctx.fillStyle = 'rgba(255,214,160,0.75)';
    for (let i = -3; i <= 3; i++) ctx.fillRect(b.size * i * 0.13 - 2, -b.size * 0.2 + Math.abs(i) * 3, 4, 4);
  }
  // o disco embaixo acende a borda de baixo
  ctx.rotate(-b.rot);
  ctx.strokeStyle = T.rim; ctx.lineWidth = b.size > 40 ? 3 : 1.8; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(0, 0, b.size * (b.kind === 'rock' ? 0.85 : 0.5), 0.5, Math.PI - 0.5); ctx.stroke();
  ctx.restore();
}

function acrDrawBodies(ctx, cam, V, W, far) {
  for (const band of ['far', 'near']) {
    const f = acrFrame(cam, V, ACR_P[band]);
    ctx.setTransform(f.sc, 0, 0, f.sc, f.gx, f.gy);
    for (const b of W.bodies) if (b.band === band && b.far === far) acrDrawBody(ctx, b, far ? ACR_TONE.far : ACR_TONE.near);
  }
}

// ---------- fundo inteiro ----------
function acrDrawBack(ctx, cam, V, W) {
  const f = acrFrame(cam, V, ACR_P.sky), sc = f.sc, H = ACR_HOLE;
  const mini = typeof Display !== 'undefined' && Display.view && V !== Display.view ? '@mini' : '';
  const sheet = (key, box, paint, o) => {
    ctx.setTransform(sc, 0, 0, sc, f.gx, f.gy);
    Biombo.sprite(ctx, key + mini, box, sc, paint, 0, 0, 1, o || {});
  };
  sheet('acr:estrelas', ACR_BOX.stars, c => acrPaintStars(c), { soft: 0.3 });
  sheet('acr:disco-tras', ACR_BOX.far, c => acrPaintDisc(c, true));
  acrDrawStreaks(ctx, W, true);
  acrDrawStones(ctx, W, true);
  acrDrawBodies(ctx, cam, V, W, true);
  // o buraco cresce um pouco enquanto engole
  const k = 1 + 0.07 * W.swallow;
  ctx.setTransform(sc, 0, 0, sc, f.gx, f.gy);
  Biombo.sprite(ctx, 'acr:buraco' + mini, ACR_BOX.hole, sc, c => acrPaintHole(c, false), H.x * (1 - k), H.y * (1 - k), k);
  Biombo.sprite(ctx, 'acr:buraco-aceso' + mini, ACR_BOX.hole, sc, c => acrPaintHole(c, true), H.x * (1 - k), H.y * (1 - k), k,
    { alpha: clamp(W.pulse * 0.85, 0, 1), op: 'lighter' });
  sheet('acr:disco-frente', ACR_BOX.near, c => acrPaintDisc(c, false));
  ctx.setTransform(sc, 0, 0, sc, f.gx, f.gy);
  acrDrawStreaks(ctx, W, false);
  // o pulso do golpe forte acende o miolo do disco (um halo só: barato, sem colar a folha grande outra vez)
  Biombo.glow(ctx, H.x, H.y + H.R * 0.6, H.R * (3.4 + 1.6 * W.pulse), [255, 214, 164], 0.16 + 0.45 * W.pulse, 'lighter');
  acrDrawStones(ctx, W, false);
  // engolir: a luz do disco cai e volta
  if (W.light < 0.995) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = `rgba(10,4,12,${((1 - W.light) * 0.85).toFixed(3)})`;
    ctx.fillRect(V.x, V.y, V.w, V.h);
  }
  acrDrawBodies(ctx, cam, V, W, false);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
}

// ---------- pilares de basalto ----------
function acrFacet(ctx, u0, u1, yb, yt0, yt1, fill) {
  const L = ACR_LEAN;
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.moveTo(u0 + L * yb, yb); ctx.lineTo(u1 + L * yb, yb); ctx.lineTo(u1 + L * yt1, yt1); ctx.lineTo(u0 + L * yt0, yt0);
  ctx.closePath(); ctx.fill();
}

function acrDrawColumn(ctx, c, joints, f) {
  const yb = 40, e = c.u + c.w, topAt = u => c.top + c.cap * ((u - c.u) / c.w), L = ACR_LEAN;
  const b = c.u + c.w * 0.24, d = c.u + c.w * 0.76;
  const lit = [lerp(196, 255, f), lerp(152, 236, f), lerp(138, 210, f)];
  acrFacet(ctx, c.u, b, yb, topAt(c.u), topAt(b), acrRgb(lit));
  acrFacet(ctx, b, d, yb, topAt(b), topAt(d), 'rgb(124,94,100)');
  acrFacet(ctx, d, e, yb, topAt(d), topAt(e), 'rgb(74,54,64)');
  // juntas de resfriamento
  ctx.strokeStyle = 'rgba(40,24,32,0.55)'; ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i < joints.length; i += 2) {
    const y = joints[i], tilt = joints[i + 1];
    ctx.moveTo(c.u + L * y, y); ctx.lineTo(b + L * y, y + tilt * 0.3); ctx.lineTo(e + L * (y + tilt), y + tilt);
  }
  ctx.stroke();
  ctx.strokeStyle = ACR_INK; ctx.lineWidth = 3; ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(c.u + L * yb, yb); ctx.lineTo(c.u + L * topAt(c.u), topAt(c.u)); ctx.lineTo(e + L * topAt(e), topAt(e)); ctx.lineTo(e + L * yb, yb);
  ctx.stroke();
  // fio de luz do disco na quina de dentro
  ctx.strokeStyle = `rgba(255,${Math.round(lerp(206, 250, f))},${Math.round(lerp(160, 236, f))},0.85)`; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(c.u + 3 + L * yb, yb); ctx.lineTo(c.u + 3 + L * topAt(c.u), topAt(c.u) + 4); ctx.stroke();
}

function acrDrawPillar(ctx, s, x0) {
  const W = AcrecaoWorld, P = W.pillars[s > 0 ? 1 : 0], f = clamp(P.flash, 0, 1);
  ctx.save();
  ctx.translate(x0 + Math.sin(W.t * 71) * P.shake * 5 * s, 0);
  ctx.scale(s, 1); // +x para fora da arena
  for (let i = ACR_COLS.length - 1; i >= 0; i--) acrDrawColumn(ctx, ACR_COLS[i], ACR_JOINTS[i], f);
  // rachaduras: brasa por dentro, acesa no baque
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const pass of [0, 1]) {
    ctx.strokeStyle = pass ? `rgba(255,240,214,${(0.25 + 0.75 * f).toFixed(3)})` : `rgba(255,${Math.round(120 + 80 * f)},60,${(0.6 + 0.4 * f).toFixed(3)})`;
    ctx.lineWidth = pass ? 1.2 + 1.4 * f : 3 + 3 * f;
    ctx.beginPath();
    for (const c of P.cracks) {
      ctx.moveTo(c[0] + ACR_LEAN * c[1], c[1]);
      for (let k = 2; k < c.length; k += 2) ctx.lineTo(c[k] + ACR_LEAN * c[k + 1], c[k + 1]);
    }
    ctx.stroke();
  }
  ctx.restore();
}

// ---------- laje ----------
// vidro vulcânico escuro: o tampo espelha o disco (claro, onde os pés pousam), a face cai escura com veios de brasa
function acrDrawSlab(ctx) {
  const W = AcrecaoWorld, X = ACR_SLAB_X, FRONT = 14, BACK = -9, p = clamp(W.pulse, 0, 1);
  const face = ctx.createLinearGradient(0, FRONT, 0, FRONT + 520);
  face.addColorStop(0, 'rgb(70,40,46)'); face.addColorStop(0.35, 'rgb(34,18,26)'); face.addColorStop(1, 'rgb(16,8,14)');
  ctx.fillStyle = face;
  ctx.fillRect(-X, FRONT, 2 * X, 1600);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const pass of [0, 1]) {
    ctx.strokeStyle = pass ? `rgba(255,232,190,${(0.2 + 0.6 * p).toFixed(3)})` : `rgba(255,${Math.round(118 + 70 * p)},60,${(0.45 + 0.45 * p).toFixed(3)})`;
    ctx.lineWidth = pass ? 1 : 3.2;
    ctx.beginPath();
    for (const v of ACR_VEINS) {
      ctx.moveTo(v[0], v[1]);
      for (let k = 2; k < v.length; k += 2) ctx.lineTo(v[k], v[k + 1]);
    }
    ctx.stroke();
  }
  const top = ctx.createLinearGradient(0, BACK, 0, FRONT);
  top.addColorStop(0, `rgb(${Math.round(lerp(236, 255, p))},${Math.round(lerp(198, 226, p))},${Math.round(lerp(174, 200, p))})`);
  top.addColorStop(1, 'rgb(176,124,112)');
  ctx.fillStyle = top;
  ctx.beginPath();
  ctx.moveTo(-X + 16, BACK); ctx.lineTo(X - 16, BACK); ctx.lineTo(X, FRONT); ctx.lineTo(-X, FRONT);
  ctx.closePath(); ctx.fill();
  // reflexo do disco no vidro e fissuras finas
  ctx.strokeStyle = 'rgba(255,246,228,0.55)'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(-X + 20, BACK + 4); ctx.lineTo(X - 20, BACK + 4); ctx.stroke();
  ctx.strokeStyle = 'rgba(96,56,60,0.32)'; ctx.lineWidth = 1.4;
  ctx.beginPath();
  for (let x = -X + 90; x < X; x += 146) { ctx.moveTo(x * 0.986, BACK); ctx.lineTo(x + 18, FRONT); }
  ctx.stroke();
  ctx.strokeStyle = 'rgba(90,50,56,0.8)'; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.moveTo(-X + 16, BACK); ctx.lineTo(X - 16, BACK); ctx.stroke();
  ctx.strokeStyle = 'rgb(255,222,188)'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(-X, FRONT); ctx.lineTo(X, FRONT); ctx.stroke();
}

// ---------- brasas e poeira ----------
// front = as que estão na frente da luta: só aparecem abaixo do joelho (nunca cobrem o tronco)
function acrDrawParts(ctx, W, front) {
  for (const p of W.parts) {
    if ((p.z < 0) !== front) continue;
    let a = front ? clamp((p.y + 110) / 50, 0, 1) : 1;
    if (a <= 0.01) continue;
    if (p.kind === 'ember') {
      a *= 0.9 * (1 - clamp(p.z, 0, 1) * 0.5);
      const s = front ? Math.min(3, p.size) : p.size * (1 - clamp(p.z, 0, 1) * 0.4);
      ctx.fillStyle = `rgba(255,${Math.round(150 + p.heat * 90)},${Math.round(80 + p.heat * 130)},${a.toFixed(3)})`;
      ctx.fillRect(p.x - s / 2, p.y - s / 2, s, s);
    } else {
      a *= 0.34 * (1 - p.age / p.life);
      if (a <= 0.01) continue;
      ctx.fillStyle = `rgba(${Math.round(206 + p.heat * 30)},${Math.round(164 + p.heat * 30)},150,${a.toFixed(3)})`;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, TAU); ctx.fill();
    }
  }
}

function acrDrawFront(ctx, cam, V) {
  acrDrawParts(ctx, AcrecaoWorld, true);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  void cam; void V;
}
