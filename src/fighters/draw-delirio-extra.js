// Delírio: a CABEÇA (rosto de febre, olhos de cores trocadas) e o HUD: o TERMÔMETRO, as duas formas do corpo com o tempo
// que resta e a RODA DA FEBRE com as duas próximas.
'use strict';

// ---------- a cabeça ----------
// Em raios da cabeça: x para a frente do rosto (encolhe no giro), y para baixo. Sem brilho aditivo na pele.
const DLR_FACE = [[0.45, -0.88], [0.74, -0.66], [0.9, -0.38], [0.92, -0.2], [0.99, -0.05], [1.17, 0.15], [1.09, 0.22], [0.99, 0.24], [1.0, 0.33],
  [0.95, 0.39], [0.99, 0.46], [0.93, 0.55], [0.92, 0.7], [0.83, 0.86], [0.56, 0.93], [0.3, 0.86]];
const DLR_HAIR_CAP = [[0.62, -0.72], [0.44, -0.98], [0.1, -1.12], [-0.3, -1.08], [-0.7, -0.9], [-1.02, -0.5], [-1.12, -0.06], [-1.06, 0.36], [-0.86, 0.64],
  [-0.6, 0.56], [-0.38, 0.4], [-0.1, 0.16], [0.08, -0.12], [0.24, -0.3], [0.38, -0.36], [0.52, -0.5]];
// a franja torta: três mechas caem na testa, uma passa do olho
const DLR_FRINGE = [[[0.6, -0.78], [0.82, -0.5], [0.78, -0.2], [0.7, -0.42], [0.5, -0.6]], [[0.4, -0.86], [0.6, -0.5], [0.58, -0.08], [0.5, -0.36], [0.3, -0.62]],
  [[0.2, -0.9], [0.32, -0.6], [0.24, -0.3], [0.16, -0.52], [0.06, -0.7]]];
function dlrHSkin(ctx, lw, o) {
  ctx.strokeStyle = DLR_INK; ctx.lineWidth = 4.4 * lw; ctx.lineJoin = 'round';
  circle(ctx, 0, 0, 1); ctx.stroke(); poly(ctx, DLR_FACE); ctx.closePath(); ctx.stroke();
  ctx.fillStyle = DLR_C.skin; circle(ctx, 0, 0, 1); ctx.fill(); poly(ctx, DLR_FACE); ctx.closePath(); ctx.fill();
  // o plano de sombra sob o queixo, a face de trás e a têmpora; a orelha
  ctx.save(); poly(ctx, DLR_FACE); ctx.closePath(); circle(ctx, 0, 0, 1.0); ctx.clip();
  dlrDFill(ctx, [[0.86, 0.8], [0.5, 0.86], [0.14, 0.66], [-0.3, 0.42], [-0.6, 1.2], [0.9, 1.2]], DLR_C.skinShade, null);
  dlrDFill(ctx, [[0.22, -0.5], [0.42, -0.2], [0.36, 0.24], [0.5, 0.58], [0.1, 0.72], [-0.2, 0.1]], 'rgba(201,154,148,0.5)', null);
  ctx.restore();
  dlrDFill(ctx, [[0.02, -0.06], [0.14, -0.14], [0.2, 0.06], [0.14, 0.26], [0.0, 0.22]], DLR_C.skinShade, DLR_INK, 1.4 * lw);
  ctx.strokeStyle = 'rgba(158,106,114,0.8)'; ctx.lineWidth = 1 * lw; poly(ctx, [[0.06, 0.0], [0.12, 0.1], [0.08, 0.18]]); ctx.stroke();
  ctx.strokeStyle = 'rgba(20,10,20,0.75)'; ctx.lineWidth = 1.5 * lw; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0.86, 0.8); ctx.quadraticCurveTo(0.48, 0.84, 0.16, 0.62); ctx.stroke();
  // a maçã: a cava embaixo, a luz em cima e o rubor de febre (mais forte com a Febre)
  dlrDFill(ctx, [[0.44, 0.22], [0.74, 0.28], [0.68, 0.46], [0.42, 0.52], [0.32, 0.34]], 'rgba(158,106,114,0.35)', null);
  const blush = 0.32 + 0.4 * o.fever + 0.2 * o.del;
  ctx.fillStyle = `rgba(232,115,127,${blush})`; ctx.beginPath(); ctx.ellipse(0.62, 0.22, 0.2, 0.12, 0.2, 0, TAU); ctx.fill();
  ctx.fillStyle = `rgba(255,77,109,${0.35 + 0.4 * o.fever})`; ctx.beginPath(); ctx.ellipse(1.1, 0.16, 0.07, 0.06, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = 'rgba(255,248,240,0.55)'; ctx.lineWidth = 1.2 * lw; poly(ctx, [[0.54, 0.12], [0.72, 0.15]]); ctx.stroke();
  ctx.lineWidth = 1.1 * lw; poly(ctx, [[0.86, -0.58], [0.92, -0.38]]); ctx.stroke(); poly(ctx, [[1.0, 0.0], [1.1, 0.1]]); ctx.stroke();
}
// o olho de perto (âmbar), a olheira lilás e o de lá (ciano) atrás da ponte do nariz
function dlrHEyes(ctx, lw, o) {
  dlrDFill(ctx, [[0.46, -0.02], [0.6, 0.06], [0.8, 0.04], [0.88, -0.04], [0.78, 0.0], [0.58, 0.0]], `rgba(169,130,200,${0.6 + 0.3 * o.fever})`, null);
  ctx.strokeStyle = 'rgba(141,92,174,0.7)'; ctx.lineWidth = 1 * lw; poly(ctx, [[0.5, 0.06], [0.66, 0.1], [0.8, 0.07]]); ctx.stroke();
  const spiral = o.ko > 0.5 || o.dizzy;
  if (spiral) {
    ctx.strokeStyle = DLR_INK; ctx.lineWidth = 1.6 * lw; ctx.beginPath();
    for (let i = 0; i <= 24; i++) { const a = i / 24 * 3 * TAU + o.t * 0.2, r = 0.012 + i * 0.0042; const x = 0.68 + Math.cos(a) * r, y = -0.12 + Math.sin(a) * r * 0.8; if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); }
    ctx.stroke();
  } else if (o.blink || o.hurt) {
    ctx.strokeStyle = DLR_INK; ctx.lineWidth = 2.4 * lw;
    ctx.beginPath(); ctx.moveTo(0.48, -0.1); ctx.quadraticCurveTo(0.68, o.hurt ? -0.2 : -0.02, 0.87, -0.12); ctx.stroke();
  } else {
    const eye = [[0.48, -0.1], [0.58, -0.21], [0.74, -0.23], [0.88, -0.13], [0.76, -0.03], [0.58, -0.02]];
    dlrDFill(ctx, eye, '#fff6ec', null);
    ctx.save(); poly(ctx, eye); ctx.closePath(); ctx.clip();
    const lx = 0.73 + o.look * 0.04;
    ctx.fillStyle = DLR_C.amber; circle(ctx, lx, -0.12, 0.1); ctx.fill();
    ctx.lineWidth = 0.9 * lw; ctx.strokeStyle = '#7a3c00'; ctx.stroke();
    ctx.fillStyle = DLR_INK; circle(ctx, lx + 0.01, -0.12, o.del > 0.4 ? 0.025 : 0.045); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.9)'; circle(ctx, lx - 0.03, -0.16, 0.022); ctx.fill();
    // as veias vermelhas de quem não dorme
    ctx.strokeStyle = `rgba(232,115,127,${0.4 + 0.4 * o.fever})`; ctx.lineWidth = 0.8 * lw; poly(ctx, [[0.52, -0.08], [0.6, -0.1], [0.62, -0.14]]); ctx.stroke();
    ctx.restore();
    ctx.strokeStyle = DLR_INK; ctx.lineWidth = 2.4 * lw; ctx.lineCap = 'round';
    poly(ctx, [[0.46, -0.09], [0.58, -0.22], [0.74, -0.24], [0.89, -0.15]]); ctx.stroke();
    ctx.lineWidth = 1 * lw; poly(ctx, [[0.58, -0.02], [0.76, -0.03], [0.86, -0.11]]); ctx.stroke();
  }
  // o olho de lá: a ponta ciano que aparece além da ponte do nariz
  if (!spiral && !o.blink) {
    ctx.fillStyle = '#fff6ec'; ctx.beginPath(); ctx.ellipse(0.965, -0.14, 0.035, 0.06, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = DLR_C.cyan; circle(ctx, 0.975, -0.135, 0.032); ctx.fill();
  }
  ctx.strokeStyle = DLR_INK; ctx.lineWidth = 1.6 * lw; poly(ctx, [[0.93, -0.16], [1.0, -0.21]]); ctx.stroke();
}
// as sobrancelhas que não combinam (a de cá arqueia lá em cima) e a boca torta
function dlrHMouth(ctx, lw, o) {
  ctx.strokeStyle = DLR_C.hair; ctx.lineWidth = 2.6 * lw; ctx.lineCap = 'round';
  const up = o.hurt ? 0.08 : o.laugh ? -0.06 : 0;
  ctx.beginPath(); ctx.moveTo(0.44, -0.3 + up); ctx.quadraticCurveTo(0.6, -0.52 + up, 0.86, -0.38 + up * 0.5); ctx.stroke();
  ctx.lineWidth = 1.8 * lw; poly(ctx, [[0.92, -0.3], [1.0, -0.34]]); ctx.stroke();
  ctx.strokeStyle = 'rgba(20,10,20,0.8)'; ctx.lineWidth = 1.2 * lw; ctx.beginPath(); ctx.moveTo(0.96, 0.16); ctx.quadraticCurveTo(1.0, 0.22, 1.06, 0.2); ctx.stroke();
  if (o.hurt) {
    dlrDFill(ctx, [[0.8, 0.33], [0.98, 0.32], [0.99, 0.44], [0.86, 0.5], [0.78, 0.42]], '#3a0e22', DLR_INK, 1.4 * lw);
    return;
  }
  if (o.laugh) {
    // a gargalhada: a boca aberta torta, os dentes de cima e a língua
    dlrDFill(ctx, [[0.72, 0.28], [0.99, 0.3], [0.98, 0.42], [0.88, 0.52], [0.76, 0.42]], '#3a0e22', DLR_INK, 1.4 * lw);
    dlrDFill(ctx, [[0.76, 0.3], [0.97, 0.31], [0.96, 0.35], [0.78, 0.35]], '#fff6ec', null);
    dlrDFill(ctx, [[0.8, 0.45], [0.9, 0.42], [0.94, 0.47], [0.86, 0.5]], DLR_C.blush, null);
    return;
  }
  // o sorriso torto: o lábio de cima fino, o de baixo cheio, o canto de trás sobe
  dlrDFill(ctx, [[0.82, 0.31], [0.93, 0.29], [1.0, 0.32], [0.95, 0.36], [0.8, 0.355]], DLR_C.lip, null);
  dlrDFill(ctx, [[0.81, 0.37], [0.95, 0.37], [0.99, 0.43], [0.92, 0.48], [0.83, 0.44]], '#c95f72', null);
  ctx.strokeStyle = DLR_INK; ctx.lineWidth = 1.5 * lw; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0.98, 0.36); ctx.quadraticCurveTo(0.84, 0.38, 0.72, 0.28); ctx.stroke();
  ctx.lineWidth = 1 * lw; poly(ctx, [[0.72, 0.28], [0.7, 0.24]]); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,248,240,0.6)'; ctx.lineWidth = 1 * lw; poly(ctx, [[0.87, 0.41], [0.94, 0.41]]); ctx.stroke();
}
// o cabelo: a calota desgrenhada sobre o crânio, os fios de luz e a franja torta por cima da testa
function dlrHHair(ctx, lw, t) {
  dlrDFill(ctx, DLR_HAIR_CAP, DLR_C.hair, DLR_INK, 2.4 * lw);
  ctx.save(); poly(ctx, DLR_HAIR_CAP); ctx.closePath(); ctx.clip();
  dlrDFill(ctx, [[-1.2, 0.0], [-0.4, 0.16], [0.2, -0.2], [0.8, -0.6], [0.8, 1.2], [-1.2, 1.2]], DLR_C.hairMid, null);
  ctx.strokeStyle = DLR_C.hairHi; ctx.lineWidth = 1.2 * lw; ctx.lineCap = 'round';
  for (const [x0, y0, cx, cy, ex, ey] of [[0.3, -1.0, -0.3, -0.9, -0.8, -0.4], [0.1, -0.96, -0.5, -0.6, -0.9, 0.1], [-0.2, -1.0, -0.8, -0.7, -1.0, -0.2], [0.4, -0.8, 0.0, -0.5, -0.5, 0.3]]) {
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(cx, cy, ex, ey); ctx.stroke();
  }
  ctx.restore();
  // os tufos desgrenhados do topo: mechas curvas que caem para trás (mexem um pouco, como num travesseiro)
  for (const [x, y, a, l] of [[0.1, -1.08, -2.3, 0.34], [-0.36, -1.02, -2.7, 0.4], [-0.78, -0.78, -3.0, 0.36]]) {
    const w = Math.sin(t * 0.05 + x * 3) * 0.1, tx = x + Math.cos(a + w) * l, ty = y + Math.sin(a + w) * l + 0.12;
    ctx.fillStyle = DLR_C.hair; ctx.strokeStyle = DLR_INK; ctx.lineWidth = 1.4 * lw;
    ctx.beginPath(); ctx.moveTo(x + 0.1, y + 0.06); ctx.quadraticCurveTo(x - 0.02, y - 0.16, tx, ty); ctx.quadraticCurveTo(x - 0.1, y + 0.02, x - 0.14, y + 0.12); ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  DLR_FRINGE.forEach((fr, i) => {
    dlrDFill(ctx, fr, i === 1 ? DLR_C.hairMid : DLR_C.hair, DLR_INK, 1.6 * lw);
    ctx.strokeStyle = DLR_C.hairHi; ctx.lineWidth = 0.9 * lw; poly(ctx, [fr[0], fr[1]]); ctx.stroke();
  });
}
// de costas: a calota inteira e a nuca
function dlrHBackHair(ctx, lw) {
  const full = Array.from({ length: 20 }, (_, i) => [Math.cos(i / 20 * TAU) * 1.04, Math.sin(i / 20 * TAU) * 1.04 + (Math.sin(i / 20 * TAU) > 0.6 ? 0.12 : 0)]);
  dlrDFill(ctx, full, DLR_C.hair, DLR_INK, 4 * lw);
  ctx.strokeStyle = DLR_C.hairMid; ctx.lineWidth = 1.4 * lw;
  for (const x of [-0.5, -0.1, 0.3, 0.6]) { ctx.beginPath(); ctx.moveTo(x * 0.4, -0.95); ctx.quadraticCurveTo(x, 0, x * 1.1, 0.95); ctx.stroke(); }
}
function dlrDHead(ctx, S, ex, back) {
  const hr = S.R.hr, f = Math.sign(S.face) || 1, k = Math.max(0.5, Math.abs(S.face));
  let ux = S.head[0] - S.neck[0], uy = S.head[1] - S.neck[1];
  let d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  // de pé, o eixo puxa para a vertical (a cabeça inclinada da guarda continua, sem virar olhar para o chão)
  const up = Math.max(0, 1 - Math.acos(clamp(-uy, -1, 1)) / (60 * DEG)) * 0.35;
  ux *= 1 - up; uy = uy * (1 - up) - up; d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  const nx = -uy * f, ny = ux * f, lw = 1 / hr, F = ex.F;
  const hurt = !!F && (F.st === 'hitstun' || F.st === 'juggle') && F.anim !== 'dlrDizzy';
  const o = {
    t: ex.t, ko: ex.ko, blink: ex.blink, hurt, fever: ex.fever, del: ex.del, dizzy: !!F && F.anim === 'dlrDizzy',
    laugh: !hurt && S.P[PX.glow] > 0.55 && !!F && (F.st !== 'attack' || /^(SU|X|SN)/.test(F.mv || '')),
    look: Math.sin(ex.t * 0.031) * (0.5 + ex.del),
  };
  ctx.save();
  if (k < 0.98) { ctx.save(); ctx.transform(nx * hr, ny * hr, -ux * hr, -uy * hr, S.head[0], S.head[1]); dlrHBackHair(ctx, lw); ctx.restore(); }
  ctx.transform(nx * k * hr, ny * k * hr, -ux * hr, -uy * hr, S.head[0], S.head[1]);
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  if (back) { dlrHBackHair(ctx, lw); ctx.restore(); return; }
  dlrHSkin(ctx, lw, o);
  dlrHEyes(ctx, lw, o);
  dlrHMouth(ctx, lw, o);
  dlrHHair(ctx, lw, ex.t);
  ctx.restore();
  // no Delírio os olhos acendem (âmbar de cá, ciano de lá)
  if (ex.del > 0.1 && !o.blink && !o.hurt) {
    const P = (x, y) => [S.head[0] + (nx * k * x - ux * y) * hr, S.head[1] + (ny * k * x - uy * y) * hr];
    dlrDGlow(ctx, P(0.73, -0.12), 7 * S.R.s, ex.del * 0.45, DLR_AMBER_RGB);
    dlrDGlow(ctx, P(0.97, -0.14), 5 * S.R.s, ex.del * 0.45, DLR_CYAN_RGB);
  }
}

// ---------- o HUD ----------
const DLR_HUD_DIM = 'rgba(243,230,200,0.22)';
// o ícone de cada forma (vetor pequeno), aceso ou apagado
function dlrHudIcon(ctx, form, cx, cy, r, K, lit) {
  ctx.save(); ctx.globalAlpha *= lit ? 1 : 0.4; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const P = (x, y) => [cx + x * r, cy + y * r];
  if (form === DLR_TENT) {
    const pts = []; for (let i = 0; i <= 16; i++) { const a = i / 16 * 4.2, rr = 0.85 - i * 0.045; pts.push(P(Math.cos(a + 2.4) * rr, Math.sin(a + 2.4) * rr)); }
    ctx.strokeStyle = DLR_INK; ctx.lineWidth = 5 * K; poly(ctx, pts); ctx.stroke();
    ctx.strokeStyle = DLR_C.lilac; ctx.lineWidth = 3 * K; ctx.stroke();
    ctx.fillStyle = DLR_C.lilacDeep; for (const i of [3, 7, 11]) { circle(ctx, pts[i][0], pts[i][1], 1.1 * K); ctx.fill(); }
  } else if (form === DLR_PINCA) {
    dlrDFill(ctx, [P(-0.8, 0.5), P(-0.2, -0.2), P(0.5, -0.75), P(0.85, -0.5), P(0.2, -0.05), P(0.1, 0.3)], DLR_C.coral, DLR_INK, 1.4 * K);
    dlrDFill(ctx, [P(-0.8, 0.5), P(0.0, 0.25), P(0.75, 0.2), P(0.85, 0.45), P(0.0, 0.7)], DLR_C.coralDeep, DLR_INK, 1.4 * K);
  } else if (form === DLR_ASAS) {
    for (const sx of [-1, 1]) {
      dlrDFill(ctx, [P(0, 0), P(0.9 * sx, -0.8), P(0.95 * sx, -0.1), P(0.6 * sx, 0.7), P(0.15 * sx, 0.3)], DLR_C.moth, DLR_INK, 1.4 * K);
      ctx.fillStyle = DLR_C.cyan; const e = P(0.6 * sx, -0.3); circle(ctx, e[0], e[1], 0.17 * r); ctx.fill();
    }
  } else if (form === DLR_CAUDA) {
    const pts = []; for (let i = 0; i <= 12; i++) { const u = i / 12; pts.push(P(-0.8 + u * 1.5, 0.6 - Math.sin(u * 2.6) * 0.9 + u * u * 0.2)); }
    const rib = dlrDRibbon(pts, 0.5 * r, 0.1 * r);
    dlrDFill(ctx, rib.outline, DLR_C.scaleHi, DLR_INK, 1.4 * K);
  } else {
    ctx.strokeStyle = DLR_HUD_DIM; ctx.lineWidth = 1.4 * K; circle(ctx, cx, cy, r * 0.55); ctx.stroke();
  }
  ctx.restore();
}
// o lugar: o anel do tempo que resta e o ícone dentro
function dlrHudSlot(ctx, form, left, cx, cy, r, K, t) {
  ctx.fillStyle = 'rgba(20,10,20,0.9)'; circle(ctx, cx, cy, r); ctx.fill();
  ctx.strokeStyle = DLR_HUD_DIM; ctx.lineWidth = 2 * K; circle(ctx, cx, cy, r); ctx.stroke();
  if (form && left > 0) {
    ctx.strokeStyle = left < 0.2 && t % 16 < 8 ? '#ffffff' : DLR_C.fever; ctx.lineWidth = 2.6 * K;
    ctx.beginPath(); ctx.arc(cx, cy, r - 1.4 * K, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(left, 0, 1)); ctx.stroke();
  }
  dlrHudIcon(ctx, form, cx, cy, r * 0.62, K, !!form);
}
// o termômetro deitado: o bulbo de um lado, as marcas dos quartos, o líquido da Febre (violeta no Delírio)
function dlrHudThermo(ctx, x, y, w, h, K, fv, del, left, t) {
  const bulb = left ? [x + h * 0.5, y + h / 2] : [x + w - h * 0.5, y + h / 2], tx0 = left ? x + h * 0.8 : x, tx1 = left ? x + w : x + w - h * 0.8;
  ctx.fillStyle = 'rgba(232,246,255,0.18)'; ctx.fillRect(tx0, y + h * 0.3, tx1 - tx0, h * 0.4);
  ctx.strokeStyle = 'rgba(232,246,255,0.7)'; ctx.lineWidth = 1.2 * K; ctx.strokeRect(tx0, y + h * 0.3, tx1 - tx0, h * 0.4);
  const k = del > 0 ? del / DLR_DEL_T : fv / DLR_FV_MAX, col = del > 0 ? DLR_C.violet : DLR_C.fever;
  const fw = (tx1 - tx0) * clamp(k, 0, 1);
  ctx.fillStyle = col; ctx.fillRect(left ? tx0 : tx1 - fw, y + h * 0.36, fw, h * 0.28);
  ctx.fillStyle = col; circle(ctx, bulb[0], bulb[1], h * 0.42); ctx.fill();
  ctx.strokeStyle = 'rgba(232,246,255,0.8)'; ctx.lineWidth = 1.2 * K; circle(ctx, bulb[0], bulb[1], h * 0.42); ctx.stroke();
  ctx.strokeStyle = 'rgba(20,10,20,0.8)'; ctx.lineWidth = 1 * K;
  for (let q = 1; q < 4; q++) { const xx = left ? tx0 + (tx1 - tx0) * q / 4 : tx1 - (tx1 - tx0) * q / 4; poly(ctx, [[xx, y + h * 0.3], [xx, y + h * 0.5]]); ctx.stroke(); }
  if (del > 0) { ctx.save(); ctx.shadowColor = 'rgba(155,92,255,1)'; ctx.shadowBlur = (8 + Math.sin(t * 0.3) * 4) * K; ctx.strokeStyle = 'rgba(155,92,255,0.8)'; ctx.strokeRect(tx0, y + h * 0.3, tx1 - tx0, h * 0.4); ctx.restore(); }
}

Object.assign(DLR_DEF.look, {
  hudLabel(M, F) {
    if (!F.dlrQ || F.dlrRound !== M.round) return null;
    if (F.dlrDel > 0) return { text: 'DELIRANDO', color: '#9b5cff' };
    if (F.dlrWake > 0 || F.anim === 'dlrDizzy') return { text: 'DESPERTAR', color: '#c79be0' };
    const names = [F.dlrArm, F.dlrBack].filter(Boolean).map(x => DLR_FORM_NAME[x]);
    if (names.length) return { text: names.join(' · '), color: '#ff4d6d' };
    return { text: `FEBRE ${Math.round(F.dlrFv / 10)}%`, color: '#f3e6c8' };
  },
  // acima do medidor: o termômetro, os dois lugares (braço e costas) e a Roda com as duas próximas (do lado de dentro)
  hudDraw(ctx, M, F, B) {
    if (!F.dlrQ || (M && F.dlrRound !== M.round)) return;
    const K = B.K, left = B.side === 0, w = clamp(B.w - 130 * K, Math.min(B.w, 150 * K), 300 * K), x0 = left ? B.x : B.x + B.w - w;
    const h = 40 * K, y = B.y - 9 * K - h, t = M ? M.frame : 0, r = h * 0.4;
    ctx.save();
    ctx.fillStyle = 'rgba(20,10,20,0.88)'; ctx.fillRect(x0 - 4 * K, y - 4 * K, w + 8 * K, h + 8 * K);
    ctx.strokeStyle = F.dlrDel > 0 ? 'rgba(155,92,255,0.7)' : 'rgba(255,77,109,0.35)'; ctx.lineWidth = 1 * K; ctx.strokeRect(x0 - 4 * K, y - 4 * K, w + 8 * K, h + 8 * K);
    const slots = 2 * (r * 2 + 4 * K), wheel = r * 2.6, tw = w - slots - wheel - 10 * K;
    const tx = left ? x0 : x0 + w - tw;
    dlrHudThermo(ctx, tx, y + h * 0.15, tw, h * 0.7, K, F.dlrFv || 0, F.dlrDel || 0, left, t);
    const dir = left ? 1 : -1;
    let cx = left ? tx + tw + 6 * K + r : tx - 6 * K - r;
    const T = DLR_FORM_T;
    dlrHudSlot(ctx, F.dlrArm, (F.dlrArmT || 0) / T, cx, y + h / 2, r, K, t); cx += dir * (r * 2 + 4 * K);
    dlrHudSlot(ctx, F.dlrBack, (F.dlrBackT || 0) / T, cx, y + h / 2, r, K, t); cx += dir * (r + 6 * K);
    // a Roda: a seta e as duas próximas, a primeira maior
    ctx.fillStyle = 'rgba(243,230,200,0.6)'; ctx.font = `${Math.round(12 * K)}px sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(left ? '›' : '‹', cx, y + h / 2);
    const q = F.dlrQ;
    dlrHudIcon(ctx, q[0], cx + dir * r * 0.9, y + h * 0.42, r * 0.55, K, true);
    dlrHudIcon(ctx, q[1], cx + dir * r * 1.9, y + h * 0.58, r * 0.4, K, false);
    ctx.restore();
  },
});
