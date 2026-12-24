// Ann: a CABEÇA (rosto, cabelo, Coroa de Geada Partida, véu) e o HUD da mecânica: GARRA, FRAGMENTOS e selo do MAUSOLÉU.
'use strict';

// ---------- a cabeça ----------
// Em raios da cabeça: x para a frente do rosto (encolhe no giro), y para baixo. Sem brilho aditivo na pele.
const ANV_HEAD = {
  hair: '#b8c6da', hairMid: '#8c9cb8', hairLo: '#5f6e8c', hairLine: '#46546f', hairHi: '#eef5ff',
  skinShade: '#a9b5c8', lipUp: '#4a3f6e', lipLo: '#6d5f98', brow: '#3c4866', lid: '#8a97b6', sclera: '#eef6ff', iris: '#1d4f7d',
};
// os estilhaços da tiara, só da metade da frente: [posição na faixa (0 testa, 1 nuca), altura, meia largura, esporão]
const ANV_CROWN_BAND = [[0.74, -0.64], [0.52, -0.86], [0.2, -1.0], [-0.16, -1.03], [-0.48, -0.94], [-0.72, -0.72]];
const ANV_CROWN_FRONT = [[0.0, 0.34, 0.1, 0], [0.1, 0.66, 0.13, 0], [0.21, 0.98, 0.15, 0], [0.33, 0.52, 0.11, 1], [0.45, 0.76, 0.13, 0]];
const ANV_CROWN_FAR = [[0.15, 0.8, 0.11], [0.39, 0.62, 0.1]];
// o véu: fios de contas na frente da tiara [x, y de cima, y de baixo], o olho entre dois fios
const ANV_VEIL = [[0.56, -0.69, 0.0], [0.88, -0.6, 0.04], [1.07, -0.47, -0.04]];
function anvHPt(band, u) {
  const n = band.length - 1, t = clamp(u, 0, 1) * n, i = Math.min(n - 1, Math.floor(t));
  return anvDMix(band[i], band[i + 1], t - i);
}
// um estilhaço da tiara: abre em leque da faixa, base larga, ponta afiada e faceta acesa de um lado
function anvHShard(ctx, u, h, w, lit, spur, far, lw) {
  const b = anvHPt(ANV_CROWN_BAND, u), C = [0.1, 0.2], dx = b[0] - C[0], dy = b[1] - C[1], L = Math.hypot(dx, dy) || 1, vx = dx / L, vy = dy / L, px = -vy, py = vx;
  const b0 = [b[0] - px * w, b[1] - py * w], b1 = [b[0] + px * w, b[1] + py * w], tip = [b[0] + vx * h, b[1] + vy * h];
  const kink = [b[0] + vx * h * 0.55 + px * w * 0.35, b[1] + vy * h * 0.55 + py * w * 0.35];
  const shape = [b0, kink, tip, b1];
  ctx.lineJoin = 'miter'; ctx.miterLimit = 12;
  anvDFill(ctx, shape, far ? ANV_C.abyss : ANV_C.deep, ANV_INK, 1.8 * lw);
  ctx.lineJoin = 'round';
  if (far) { ctx.strokeStyle = `rgba(${ANV_CYAN_RGB},0.4)`; ctx.lineWidth = lw; poly(ctx, [anvDMix(b0, tip, 0.25), tip]); ctx.stroke(); return; }
  const ridge = anvDMix(b, tip, 0.12);
  anvDFill(ctx, lit ? [b0, kink, tip, ridge] : [b1, tip, ridge], ANV_C.facet, null);
  ctx.strokeStyle = ANV_C.edge; ctx.lineWidth = 1.1 * lw; poly(ctx, [ridge, tip]); ctx.stroke();
  if (spur) {
    const sb = anvDMix(b1, tip, 0.4), st = [sb[0] + (vx + px) * h * 0.34, sb[1] + (vy + py) * h * 0.34];
    ctx.lineJoin = 'miter';
    anvDFill(ctx, [anvDMix(b1, tip, 0.28), st, anvDMix(b1, tip, 0.52)], ANV_C.deep, ANV_INK, 1.5 * lw);
    ctx.lineJoin = 'round';
  }
}
// o halo partido atrás da tiara: três arcos finos de gelo com vãos
function anvHHalo(ctx, lw, light) {
  for (const [a0, a1] of [[-150, -122], [-110, -80], [-68, -36]]) {
    ctx.beginPath(); ctx.arc(0.12, -0.12, 1.5, a0 * DEG, a1 * DEG);
    ctx.strokeStyle = ANV_INK; ctx.lineWidth = 0.11; ctx.stroke();
    ctx.strokeStyle = ANV_C.deep; ctx.lineWidth = 0.06; ctx.stroke();
    ctx.strokeStyle = `rgba(${ANV_CYAN_RGB},${0.35 + 0.3 * light})`; ctx.lineWidth = 0.8 * lw; ctx.stroke();
  }
}
// o cabelo: prata fria um tom abaixo da pele, sombra embaixo, mechas para trás até a raiz da trança
const ANV_HAIR_BACK = [[0.42, -0.95], [-0.2, -1.08], [-0.8, -0.86], [-1.12, -0.36], [-1.16, 0.06], [-1.36, 0.36], [-1.06, 0.34], [-1.08, 0.58], [-0.84, 0.56], [-0.72, 0.76], [-0.46, 0.7], [-0.22, 0.6], [0.02, 0.5], [0.16, 0.2], [0.12, -0.14], [0.2, -0.46], [0.36, -0.64]];
function anvHHairShade(ctx, lw, shape) {
  ctx.save(); poly(ctx, shape); ctx.closePath(); ctx.clip();
  anvDFill(ctx, [[-1.3, -0.3], [-0.7, -0.12], [-0.2, 0.08], [0.3, 0.3], [0.3, 1.1], [-1.3, 1.1]], ANV_HEAD.hairMid, null);
  anvDFill(ctx, [[-1.3, 0.2], [-0.8, 0.3], [-0.3, 0.46], [0.2, 0.6], [0.2, 1.1], [-1.3, 1.1]], ANV_HEAD.hairLo, null);
  ctx.strokeStyle = ANV_HEAD.hairLine; ctx.lineWidth = 1.2 * lw; ctx.lineCap = 'round';
  // as mechas correm da testa para trás e descem para as pontas soltas da nuca (cabelo, não capacete)
  for (const [x0, y0, cx, cy, ex, ey] of [[0.3, -0.88, -0.3, -1.0, -0.86, -0.62], [-0.1, -0.72, -0.72, -0.6, -1.22, 0.3], [0.12, -0.36, -0.36, -0.3, -0.7, 0.08], [-0.42, -0.12, -0.84, 0.2, -0.98, 0.5], [0.1, 0.06, -0.2, 0.2, -0.56, 0.64]]) {
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(cx, cy, ex, ey); ctx.stroke();
  }
  // o brilho de cima: uma faixa clara curva (cabelo liso e penteado)
  ctx.strokeStyle = ANV_HEAD.hairHi; ctx.lineWidth = 2.4 * lw;
  ctx.beginPath(); ctx.moveTo(0.18, -0.9); ctx.quadraticCurveTo(-0.42, -0.94, -0.82, -0.5); ctx.stroke();
  ctx.lineWidth = 1.2 * lw; ctx.beginPath(); ctx.moveTo(0.1, -0.62); ctx.quadraticCurveTo(-0.4, -0.66, -0.7, -0.3); ctx.stroke();
  ctx.restore();
}
function anvHHair(ctx, lw) {
  anvDFill(ctx, ANV_HAIR_BACK, ANV_HEAD.hair, ANV_INK, 2.2 * lw);
  anvHHairShade(ctx, lw, ANV_HAIR_BACK);
  anvDFill(ctx, ANV_HAIR_BACK, null, ANV_INK, 2.2 * lw);
  // a raiz da trança: o fecho de gelo escuro na nuca, pequeno
  anvDFill(ctx, [[-0.42, 0.56], [-0.3, 0.66], [-0.42, 0.78], [-0.54, 0.66]], ANV_C.deep, ANV_INK, 1.4 * lw);
  ctx.fillStyle = ANV_C.edge; circle(ctx, -0.44, 0.64, 0.03); ctx.fill();
}
// o rosto de perfil: testa, arco da sobrancelha, o olho amendoado, nariz fino e reto, lábios frios, queixo marcado
const ANV_FACE = [[0.5, -0.86], [0.8, -0.6], [0.95, -0.3], [0.93, -0.17], [1.0, -0.03], [1.13, 0.13], [1.06, 0.2], [0.98, 0.22], [1.0, 0.31], [0.95, 0.37], [0.99, 0.44], [0.93, 0.53], [0.92, 0.66], [0.82, 0.8], [0.55, 0.86], [0.3, 0.84]];
function anvHSkin(ctx, lw) {
  // pele: o círculo inteiro e o perfil por cima (contorno de tinta dos dois por baixo, a pele por cima)
  ctx.strokeStyle = ANV_INK; ctx.lineWidth = 4.4 * lw; ctx.lineJoin = 'round';
  circle(ctx, 0, 0, 1); ctx.stroke(); poly(ctx, ANV_FACE); ctx.closePath(); ctx.stroke();
  ctx.fillStyle = ANV_C.skin; circle(ctx, 0, 0, 1); ctx.fill(); poly(ctx, ANV_FACE); ctx.closePath(); ctx.fill();
  // o plano de sombra: sob o queixo, a face de trás e a têmpora (a luz vem de cima e da frente)
  ctx.save(); poly(ctx, ANV_FACE); ctx.closePath(); circle(ctx, 0, 0, 1.0); ctx.clip();
  anvDFill(ctx, [[0.84, 0.78], [0.5, 0.82], [0.14, 0.62], [-0.3, 0.4], [-0.6, 1.2], [0.9, 1.2]], ANV_HEAD.skinShade, null);
  anvDFill(ctx, [[0.2, -0.5], [0.4, -0.2], [0.34, 0.24], [0.5, 0.56], [0.1, 0.7], [-0.2, 0.1]], 'rgba(132,148,176,0.45)', null);
  ctx.restore();
  ctx.strokeStyle = 'rgba(8,13,22,0.8)'; ctx.lineWidth = 1.5 * lw; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0.84, 0.76); ctx.quadraticCurveTo(0.46, 0.8, 0.14, 0.6); ctx.stroke();
  // a maçã do rosto: a cava fria embaixo e a luz em cima
  anvDFill(ctx, [[0.42, 0.18], [0.74, 0.24], [0.68, 0.42], [0.4, 0.5], [0.3, 0.32]], 'rgba(120,136,168,0.38)', null);
  ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 1.2 * lw; poly(ctx, [[0.52, 0.12], [0.7, 0.15]]); ctx.stroke();
  // a luz da ponte do nariz e da testa
  ctx.lineWidth = 1.1 * lw; poly(ctx, [[0.86, -0.56], [0.92, -0.36]]); ctx.stroke(); poly(ctx, [[1.0, 0.0], [1.08, 0.1]]); ctx.stroke();
}
function anvHFace(ctx, lw, o) {
  anvHSkin(ctx, lw);
  // a pálpebra de sombra fria, a sobrancelha arqueada e firme
  anvDFill(ctx, [[0.46, -0.12], [0.56, -0.28], [0.78, -0.3], [0.9, -0.18], [0.76, -0.2], [0.56, -0.19]], ANV_HEAD.lid, null);
  ctx.strokeStyle = ANV_HEAD.brow; ctx.lineWidth = 2.4 * lw; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0.42, -0.3); ctx.quadraticCurveTo(0.64, -0.46, 0.92, -0.35); ctx.stroke();
  // o olho: amêndoa grande, íris escura de gelo com o ponto ciano; fechado no golpe recebido, no piscar e no nocaute
  const shut = o.blink || o.hurt || o.ko > 0.5;
  if (shut) {
    ctx.strokeStyle = ANV_INK; ctx.lineWidth = 2.4 * lw;
    ctx.beginPath(); ctx.moveTo(0.46, -0.1); ctx.quadraticCurveTo(0.66, o.hurt ? -0.2 : -0.02, 0.86, -0.12); ctx.stroke();
  } else {
    const eye = [[0.47, -0.1], [0.56, -0.19], [0.72, -0.21], [0.86, -0.13], [0.74, -0.04], [0.57, -0.03]];
    anvDFill(ctx, eye, ANV_HEAD.sclera, null);
    ctx.save(); poly(ctx, eye); ctx.closePath(); ctx.clip();
    ctx.fillStyle = ANV_HEAD.iris; circle(ctx, 0.72, -0.115, 0.095); ctx.fill();
    ctx.fillStyle = ANV_C.abyss; circle(ctx, 0.735, -0.115, 0.045); ctx.fill();
    ctx.fillStyle = 'rgba(8,13,22,0.35)'; ctx.fillRect(0.4, -0.25, 0.6, 0.06);
    ctx.restore();
    // a linha de cílios de cima, grossa, com a ponta virada (o olhar de rainha), e a de baixo fina
    ctx.strokeStyle = ANV_INK; ctx.lineWidth = 2.6 * lw; ctx.lineCap = 'round';
    poly(ctx, [[0.44, -0.08], [0.56, -0.2], [0.72, -0.22], [0.87, -0.14]]); ctx.stroke();
    ctx.lineWidth = 1.6 * lw; poly(ctx, [[0.45, -0.09], [0.34, -0.2]]); ctx.stroke();
    ctx.strokeStyle = 'rgba(8,13,22,0.6)'; ctx.lineWidth = 1 * lw; poly(ctx, [[0.56, -0.03], [0.75, -0.04], [0.85, -0.12]]); ctx.stroke();
  }
  // o olho de lá: só os cílios atrás da ponte do nariz
  ctx.strokeStyle = ANV_INK; ctx.lineWidth = 1.6 * lw; poly(ctx, [[0.92, -0.14], [0.99, -0.19]]); ctx.stroke();
  // a narina, a boca (lábio de cima escuro, o de baixo cheio, o canto que desce: desdém) e a luz do lábio
  ctx.strokeStyle = 'rgba(8,13,22,0.8)'; ctx.lineWidth = 1.2 * lw; ctx.beginPath(); ctx.moveTo(0.94, 0.15); ctx.quadraticCurveTo(0.99, 0.21, 1.04, 0.19); ctx.stroke();
  anvDFill(ctx, [[0.82, 0.31], [0.93, 0.285], [1.0, 0.31], [0.96, 0.36], [0.81, 0.365]], ANV_HEAD.lipUp, null);
  anvDFill(ctx, [[0.81, 0.375], [0.96, 0.37], [0.995, 0.43], [0.92, 0.485], [0.83, 0.45]], ANV_HEAD.lipLo, null);
  ctx.strokeStyle = ANV_INK; ctx.lineWidth = 1.5 * lw;
  if (o.hurt) { ctx.fillStyle = ANV_INK; ctx.beginPath(); ctx.ellipse(0.9, 0.38, 0.07, 0.045, 0, 0, TAU); ctx.fill(); }
  else { poly(ctx, [[0.74, 0.41], [0.79, 0.37], [0.99, 0.365]]); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 1 * lw; poly(ctx, [[0.87, 0.41], [0.94, 0.41]]); ctx.stroke();
  // a covinha do queixo
  ctx.strokeStyle = 'rgba(8,13,22,0.45)'; ctx.lineWidth = 1 * lw; poly(ctx, [[0.86, 0.56], [0.9, 0.58]]); ctx.stroke();
}
// a mecha da frente: cai da tiara pela têmpora, cobre a orelha e acaba no maxilar, por cima da pele (moldura do rosto)
const ANV_LOCK = [[0.4, -0.7], [0.28, -0.34], [0.3, 0.08], [0.2, 0.46], [0.1, 0.62], [-0.02, 0.42], [0.04, 0.02], [0.08, -0.42], [0.2, -0.66]];
function anvHLock(ctx, lw) {
  anvDFill(ctx, ANV_LOCK, ANV_HEAD.hair, ANV_INK, 1.8 * lw);
  ctx.save(); poly(ctx, ANV_LOCK); ctx.closePath(); ctx.clip();
  anvDFill(ctx, [[0.0, -0.8], [0.14, -0.8], [0.14, 0.7], [0.0, 0.7]], ANV_HEAD.hairMid, null);
  ctx.restore();
  ctx.strokeStyle = ANV_HEAD.hairLine; ctx.lineWidth = 1 * lw; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0.32, -0.6); ctx.quadraticCurveTo(0.2, 0.0, 0.14, 0.5); ctx.stroke();
  ctx.strokeStyle = ANV_HEAD.hairHi; ctx.lineWidth = 1.2 * lw; ctx.beginPath(); ctx.moveTo(0.36, -0.58); ctx.quadraticCurveTo(0.27, -0.2, 0.28, 0.06); ctx.stroke();
}
// a faixa da tiara: o diadema de gelo escuro com a quina de prata e o fio ciano
function anvHBand(ctx, lw, light) {
  const rb = anvDRibbon(catmullPts(ANV_CROWN_BAND, 2), 0.15, 0.11);
  anvDFill(ctx, rb.outline, ANV_C.deep, ANV_INK, 2 * lw);
  ctx.strokeStyle = ANV_C.silver; ctx.lineWidth = 1.3 * lw; poly(ctx, rb.R); ctx.stroke();
  ctx.strokeStyle = `rgba(${ANV_CYAN_RGB},${0.4 + 0.3 * light})`; ctx.lineWidth = lw; poly(ctx, rb.L); ctx.stroke();
}
// o véu de contas de gelo: fios de prata presos à tiara, o pano quase transparente e contas pequenas, a última uma gota
function anvHVeil(ctx, lw, sway, t) {
  const ends = ANV_VEIL.map(([x, y0, y1], i) => [x + sway * (0.6 + i * 0.06) + Math.sin(t * 0.05 + i) * 0.01, y1]);
  const sheet = ANV_VEIL.map(([x, y0]) => [x, y0]).concat(ends.slice().reverse());
  anvDFill(ctx, sheet, 'rgba(40,90,140,0.08)', null);
  // o fio de prata de onde as contas pendem, curvo, saindo da tiara (não é viseira: é um fio)
  ctx.strokeStyle = 'rgba(214,226,239,0.85)'; ctx.lineWidth = 0.9 * lw;
  ctx.beginPath(); ctx.moveTo(ANV_VEIL[0][0], ANV_VEIL[0][1]); for (const [x, y0] of ANV_VEIL) ctx.lineTo(x, y0); ctx.stroke();
  for (let i = 0; i < ANV_VEIL.length; i++) {
    const [x0, y0] = ANV_VEIL[i], e = ends[i], n = 3;
    // as contas: duas pequenas no fio e a gota clara na ponta (clara, sem tinta grossa: não vira dente nem tatuagem)
    ctx.strokeStyle = 'rgba(214,226,239,0.7)'; ctx.lineWidth = 0.8 * lw; poly(ctx, [[x0, y0], e]); ctx.stroke();
    for (let j = 1; j <= n; j++) {
      const u = j / n, p = [lerp(x0, e[0], u), lerp(y0, e[1], u)];
      if (j === n) { anvDFill(ctx, [[p[0], p[1] - 0.04], [p[0] + 0.03, p[1]], [p[0], p[1] + 0.07], [p[0] - 0.03, p[1]]], ANV_C.edge, ANV_C.facet, 0.8 * lw); continue; }
      ctx.fillStyle = ANV_INK; circle(ctx, p[0], p[1], 0.04); ctx.fill();
      ctx.fillStyle = (i + j) % 2 ? ANV_C.edge : ANV_C.facet; circle(ctx, p[0], p[1], 0.027); ctx.fill();
    }
  }
}
// os dois pontos de luz que passam pelo véu (ela vê pelo gelo): pequenos, com luz própria, sem lavar a pele
function anvHGaze(ctx, o) {
  if (o.ko > 0.5 || o.hurt || o.blink) return;
  const a = 0.6 + 0.4 * o.light;
  for (const [x, y, r] of [[0.72, -0.115, 0.11], [0.97, -0.16, 0.07]]) {
    ctx.fillStyle = `rgba(${ANV_CYAN_RGB},${0.22 * a})`; circle(ctx, x, y, r); ctx.fill();
    ctx.fillStyle = `rgba(${ANV_CYAN_RGB},${0.9 * a})`; circle(ctx, x, y, r * 0.36); ctx.fill();
    ctx.fillStyle = `rgba(245,253,255,${a})`; circle(ctx, x, y, r * 0.16); ctx.fill();
  }
}
// de costas: a nuca escura por baixo e o cabelo em mechas (duas pontas soltas, não uma bola) até o nó da nuca
const ANV_HAIR_FULL = Array.from({ length: 24 }, (_, i) => [Math.cos(i / 24 * TAU) * 1.03, Math.sin(i / 24 * TAU) * 1.03]);
const ANV_HAIR_NAPE = [[0, -1.06], [0.62, -0.86], [0.98, -0.4], [1.06, 0.12], [1.24, 0.6], [0.9, 0.5], [0.7, 0.8], [0.4, 0.66], [0.16, 0.86], [-0.14, 0.86], [-0.38, 0.68], [-0.66, 0.84], [-0.88, 0.52], [-1.22, 0.64], [-1.06, 0.14], [-1.0, -0.38], [-0.66, -0.86]];
function anvHBackHair(ctx, lw, clasp = true) {
  anvDFill(ctx, ANV_HAIR_FULL, ANV_HEAD.hairLo, ANV_INK, 4.4 * lw);
  anvDFill(ctx, ANV_HAIR_NAPE, ANV_HEAD.hair, ANV_INK, 2.4 * lw);
  ctx.save(); poly(ctx, ANV_HAIR_NAPE); ctx.closePath(); ctx.clip();
  anvDFill(ctx, [[-1.3, 0.12], [-0.5, 0.26], [0, 0.4], [0.5, 0.24], [1.3, 0.1], [1.3, 1.2], [-1.3, 1.2]], ANV_HEAD.hairMid, null);
  ctx.strokeStyle = ANV_HEAD.hairLine; ctx.lineWidth = 1.2 * lw; ctx.lineCap = 'round';
  for (const [x0, y0, cx, cy, ex, ey] of [[0.04, -0.9, -0.62, -0.36, -0.08, 0.8], [0.08, -0.9, 0.6, -0.3, 0.12, 0.8], [-0.3, -0.86, -1.0, -0.1, -1.06, 0.56], [0.34, -0.84, 1.02, -0.06, 1.1, 0.54], [-0.1, -0.5, -0.5, 0.1, -0.5, 0.62], [0.2, -0.46, 0.56, 0.12, 0.6, 0.66]]) {
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(cx, cy, ex, ey); ctx.stroke();
  }
  ctx.strokeStyle = ANV_HEAD.hairHi; ctx.lineWidth = 2.4 * lw; ctx.beginPath(); ctx.moveTo(-0.6, -0.74); ctx.quadraticCurveTo(-0.1, -0.98, 0.5, -0.8); ctx.stroke();
  ctx.lineWidth = 1.2 * lw; ctx.beginPath(); ctx.moveTo(-0.7, -0.4); ctx.quadraticCurveTo(-0.6, 0.0, -0.66, 0.3); ctx.stroke();
  ctx.restore();
  // o nó da nuca: o fecho de gelo de onde a trança desce
  if (!clasp) return;
  anvDFill(ctx, [[0, 0.56], [0.2, 0.72], [0, 0.9], [-0.2, 0.72]], ANV_C.deep, ANV_INK, 1.6 * lw);
  ctx.fillStyle = ANV_C.edge; circle(ctx, -0.03, 0.68, 0.035); ctx.fill();
}
function anvDHead(ctx, S, ex, back) {
  const hr = S.R.hr, f = Math.sign(S.face) || 1, k = Math.max(0.5, Math.abs(S.face));
  let ux = S.head[0] - S.neck[0], uy = S.head[1] - S.neck[1];
  let d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  // o queixo erguido da guarda vira um olhar reto: puxa o eixo para a vertical quando ela está de pé (até 60° do prumo)
  const up = Math.max(0, 1 - Math.acos(clamp(-uy, -1, 1)) / (60 * DEG)) * 0.45;
  ux *= 1 - up; uy = uy * (1 - up) - up; d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  const nx = -uy * f, ny = ux * f, lw = 1 / hr, F = ex.F;
  const o = { light: ex.light, ko: ex.ko, blink: ex.blink, hurt: !!F && (F.st === 'hitstun' || F.st === 'juggle') };
  ctx.save();
  // no meio da virada o rosto estreita (k < 1): a nuca de cabelo fica inteira por trás dele
  if (k < 0.98) {
    ctx.save(); ctx.transform(nx * hr, ny * hr, -ux * hr, -uy * hr, S.head[0], S.head[1]);
    anvHBackHair(ctx, lw, false);
    ctx.restore();
  }
  ctx.transform(nx * k * hr, ny * k * hr, -ux * hr, -uy * hr, S.head[0], S.head[1]);
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  anvHHalo(ctx, lw, ex.light);
  if (back) {
    for (const [u, h, w] of ANV_CROWN_FAR.concat(ANV_CROWN_FRONT)) anvHShard(ctx, u, h, w, false, 0, true, lw);
    anvHBackHair(ctx, lw);
    anvHBand(ctx, lw, ex.light);
    ctx.restore();
    return;
  }
  for (const [u, h, w] of ANV_CROWN_FAR) anvHShard(ctx, u, h, w, false, 0, true, lw);
  anvHFace(ctx, lw, o);
  anvHHair(ctx, lw);
  anvHLock(ctx, lw);
  anvHBand(ctx, lw, ex.light);
  ANV_CROWN_FRONT.forEach(([u, h, w, spur], i) => anvHShard(ctx, u, h, w, i % 2 === 0, spur, false, lw));
  anvHVeil(ctx, lw, ex.veil, ex.t);
  anvHGaze(ctx, o);
  ctx.restore();
}

const ANV_HUD_ICE = '#dff8ff', ANV_HUD_DIM = 'rgba(223,248,255,0.18)';

// a Garra viva desta Ann (só leitura do estado da partida)
function anvHudGarra(M, F) {
  if (!M || !M.projectiles) return null;
  for (const P of M.projectiles) if (!P.dead && P.type === 'anvGarra' && P.o && P.o.by === F.slot && P.owner === F.slot) return P;
  return null;
}
// o ícone da garra: três unhas curvas saindo do chão
function anvHudClaw(ctx, x, y, w, h, K, lit, t) {
  ctx.save();
  if (lit) { ctx.shadowColor = 'rgba(127,227,255,0.9)'; ctx.shadowBlur = 10 * K; }
  const base = y + h * 0.86, a = lit ? 1 : 0.25;
  for (let i = 0; i < 3; i++) {
    const cx = x + w * (0.28 + i * 0.22), hh = h * (0.5 + (i === 1 ? 0.22 : 0.08)), wob = lit ? Math.sin(t * 0.2 + i) * 1.5 * K : 0;
    ctx.globalAlpha = a;
    anvDFill(ctx, [[cx - 4 * K, base], [cx + 3 * K + wob, base - hh * 0.6], [cx - 1 * K + wob, base - hh], [cx + 5 * K, base]], lit ? ANV_C.facet : ANV_HUD_DIM, ANV_INK, 1.2 * K);
  }
  ctx.globalAlpha = a; ctx.strokeStyle = lit ? ANV_HUD_ICE : ANV_HUD_DIM; ctx.lineWidth = 1.6 * K;
  poly(ctx, [[x + w * 0.12, base], [x + w * 0.88, base]]); ctx.stroke();
  ctx.restore();
}
// um cristal de fragmento (aceso = em campo; a vida que resta esvazia por baixo)
function anvHudShard(ctx, x, y, w, h, K, on, life) {
  const cx = x + w / 2, top = y + 2 * K, bot = y + h - 2 * K;
  const pts = [[cx, top], [cx + w * 0.28, y + h * 0.45], [cx, bot], [cx - w * 0.28, y + h * 0.45]];
  anvDFill(ctx, pts, on ? ANV_C.deep : 'rgba(10,25,43,0.6)', ANV_INK, 1.3 * K);
  if (!on) return;
  ctx.save(); poly(ctx, pts); ctx.closePath(); ctx.clip();
  const lv = bot - (bot - top) * clamp(life, 0, 1);
  ctx.fillStyle = ANV_C.facet; ctx.fillRect(cx - w * 0.3, lv, w * 0.6, bot - lv);
  ctx.restore();
  ctx.strokeStyle = ANV_C.edge; ctx.lineWidth = 0.9 * K; poly(ctx, [[cx, top], [cx, bot]]); ctx.stroke();
}
// o selo do Mausoléu: o monólito pequeno e o anel de recarga em volta
function anvHudSeal(ctx, cx, cy, r, K, cd, active) {
  ctx.save();
  ctx.fillStyle = 'rgba(8,13,22,0.9)'; circle(ctx, cx, cy, r); ctx.fill();
  ctx.strokeStyle = 'rgba(223,248,255,0.25)'; ctx.lineWidth = 2 * K; circle(ctx, cx, cy, r); ctx.stroke();
  const ready = cd <= 0;
  if (!ready) { ctx.strokeStyle = 'rgba(127,227,255,0.85)'; ctx.lineWidth = 2.6 * K; ctx.beginPath(); ctx.arc(cx, cy, r - 1.5 * K, -Math.PI / 2, -Math.PI / 2 + TAU * (1 - cd)); ctx.stroke(); }
  const m = [[cx, cy - r * 0.7], [cx + r * 0.35, cy - r * 0.2], [cx + r * 0.3, cy + r * 0.55], [cx - r * 0.3, cy + r * 0.55], [cx - r * 0.35, cy - r * 0.2]];
  if (active) { ctx.shadowColor = 'rgba(127,227,255,1)'; ctx.shadowBlur = 12 * K; }
  anvDFill(ctx, m, ready || active ? ANV_C.facet : ANV_C.abyss, ANV_INK, 1.2 * K);
  ctx.restore();
}

Object.assign(ANV_DEF.look, {
  hudLabel(M, F) {
    if (!F.anvFs) return null;
    if (F.st === 'attack' && F.mv === 'HD' && F.mf < 35) return { text: 'MAUSOLÉU', color: '#7fe3ff' };
    if (anvHudGarra(M, F)) return { text: '→ + ESPECIAL: EMERGIR NA GARRA', color: '#7fe3ff' };
    const n = F.anvFs.reduce((k, v) => k + (v ? 1 : 0), 0);
    if (n) return { text: `GELO VERDADEIRO ${n}/3`, color: ANV_HUD_ICE };
    return { text: 'GELO VERDADEIRO', color: '#9cb3cc' };
  },
  // acima do medidor: o ícone da Garra, os três cristais e o selo do Mausoléu (do lado de dentro)
  hudDraw(ctx, M, F, B) {
    if (!F.anvFs) return;
    const K = B.K, left = B.side === 0, w = clamp(B.w - 130 * K, Math.min(B.w, 140 * K), 300 * K), x0 = left ? B.x : B.x + B.w - w;
    const h = 40 * K, y = B.y - 9 * K - h, t = M ? M.frame : 0;
    ctx.fillStyle = 'rgba(8,13,22,0.9)'; ctx.fillRect(x0 - 4 * K, y - 4 * K, w + 8 * K, h + 8 * K);
    ctx.strokeStyle = 'rgba(127,227,255,0.35)'; ctx.lineWidth = 1 * K; ctx.strokeRect(x0 - 4 * K, y - 4 * K, w + 8 * K, h + 8 * K);
    const cw = w * 0.3, sw = (w - cw - h) / 3, seal = h * 0.42;
    const order = left ? ['claw', 0, 1, 2, 'seal'] : ['seal', 2, 1, 0, 'claw'];
    let x = x0;
    for (const it of order) {
      if (it === 'claw') { anvHudClaw(ctx, x, y, cw, h, K, !!anvHudGarra(M, F), t); x += cw; continue; }
      if (it === 'seal') {
        const cd = F.cd && F.cd.HD > 0 ? F.cd.HD / ANV_TOMB_CD : 0, act = F.st === 'attack' && F.mv === 'HD';
        anvHudSeal(ctx, x + h / 2, y + h / 2, seal, K, cd, act); x += h; continue;
      }
      const on = !!F.anvFs[it], life = on && F.anvFt ? 1 - F.anvFt[it] / ANV_FRAG_LIFE : 0;
      anvHudShard(ctx, x + 2 * K, y + 2 * K, sw - 4 * K, h - 4 * K, K, on, life);
      x += sw;
    }
  },
});
