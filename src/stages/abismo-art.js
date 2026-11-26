// Abismo Violeta, o desenho: nanquim em lilás. Formas chapadas e opacas em perspectiva aérea (quanto mais longe, mais
// perto da cor da névoa), com a faixa da luta sempre clara para os lutadores quase pretos se destacarem.
'use strict';

// tons de cada camada: corpo, face iluminada e fio de contorno
const ABISMO_TONE = {
  far: { fill: 'rgb(186,174,216)', lit: 'rgb(198,188,224)', line: 'rgb(170,156,204)' },
  mid: { fill: 'rgb(162,147,200)', lit: 'rgb(182,169,214)', line: 'rgb(140,124,182)' },
  near: { fill: 'rgb(128,110,170)', lit: 'rgb(170,155,204)', line: 'rgb(92,76,134)' },
  rocks: { fill: 'rgb(122,104,164)', lit: 'rgb(174,160,208)', line: 'rgb(74,60,112)' },
  close: { fill: 'rgb(150,134,190)', lit: 'rgb(204,194,228)', line: 'rgb(92,76,134)' },
  fore: { fill: 'rgb(38,28,58)', lit: 'rgb(64,50,92)', line: 'rgb(22,16,36)' },
};
const ABISMO_INK = 'rgb(44,34,68)';
const ABISMO_MIST = [240, 234, 250];
// bandas de névoa: [camada, y central, largura e altura do tufo, opacidade, velocidade]. Área pintada é o que mais
// pesa neste cenário (medido com tools/perf.mjs): poucos tufos, e nenhum atrás da torre
const ABISMO_VEILS = {
  mid: [ABISMO_P.mid, -190, 980, 170, 0.46, 15],
  near: [ABISMO_P.near, -90, 900, 150, 0.46, 22],
};
const ABISMO_VEIL_N = 4, ABISMO_VEIL_SPAN = 3600;
let abismoMistSprite = null;

function abismoPath(ctx, pts) {
  ctx.beginPath();
  ctx.moveTo(pts[0], pts[1]);
  for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]);
  ctx.closePath();
}

// tufo de névoa pré-desenhado: sem criar gradiente radial por quadro (sem DOM, nos testes, fica sem névoa)
function abismoMist() {
  if (abismoMistSprite || typeof document === 'undefined') return abismoMistSprite;
  const c = document.createElement('canvas');
  c.width = 256; c.height = 128;
  const x = c.getContext('2d');
  x.setTransform(1, 0, 0, 0.5, 0, 0);
  const g = x.createRadialGradient(128, 128, 0, 128, 128, 128);
  g.addColorStop(0, rgbStr(ABISMO_MIST, 0.95));
  g.addColorStop(0.55, rgbStr(ABISMO_MIST, 0.42));
  g.addColorStop(1, rgbStr(ABISMO_MIST, 0));
  x.fillStyle = g;
  x.fillRect(0, 0, 256, 256);
  abismoMistSprite = c;
  return c;
}

function abismoDrawVeil(ctx, cfg, t) {
  const sprite = abismoMist();
  if (!sprite) return;
  const [, y, w, h, a, speed] = cfg;
  ctx.globalAlpha = a;
  for (let i = 0; i < ABISMO_VEIL_N; i++) {
    const u = (i * ABISMO_VEIL_SPAN) / ABISMO_VEIL_N + t * speed;
    const x = ((u % ABISMO_VEIL_SPAN) + ABISMO_VEIL_SPAN) % ABISMO_VEIL_SPAN - ABISMO_VEIL_SPAN / 2;
    ctx.drawImage(sprite, x - w / 2, y - h / 2 + Math.sin(i * 2.4 + t * 0.2) * 70 + (i % 2) * 90, w * (0.8 + (i % 3) * 0.2), h);
  }
  ctx.globalAlpha = 1;
}

// ---------- ilhas ----------
function abismoDrawRuin(ctx, r, tone) {
  ctx.fillStyle = tone.fill;
  if (r.kind === 'col') {
    ctx.fillRect(r.x - 11, r.y - r.h, 22, r.h + 8);
    ctx.fillRect(r.x - 17, r.y - r.h - 7, 34, 8);
    ctx.fillStyle = tone.lit;
    ctx.fillRect(r.x - 11, r.y - r.h, 6, r.h + 8);
    return;
  }
  ctx.fillRect(r.x - 52, r.y - r.h, 18, r.h + 8);
  ctx.fillRect(r.x + 34, r.y - r.h * 0.7, 18, r.h * 0.7 + 8);
  ctx.beginPath();
  ctx.moveTo(r.x - 66, r.y - r.h - 4); ctx.lineTo(r.x + 22, r.y - r.h - 10); ctx.lineTo(r.x + 16, r.y - r.h + 12); ctx.lineTo(r.x - 60, r.y - r.h + 14);
  ctx.closePath(); ctx.fill();
}

function abismoDrawIsle(ctx, b, tone) {
  ctx.save();
  ctx.translate(b.x, b.y);
  ctx.rotate(b.rot);
  if (b.ruins) for (const r of b.ruins) abismoDrawRuin(ctx, r, tone);
  ctx.fillStyle = tone.fill;
  abismoPath(ctx, b.pts);
  ctx.fill();
  // tampa iluminada: uma tira irregular logo abaixo do topo
  const T = b.top, n = T.length;
  ctx.fillStyle = tone.lit;
  ctx.beginPath();
  ctx.moveTo(T[0], T[1]);
  for (let i = 2; i < n; i += 2) ctx.lineTo(T[i], T[i + 1]);
  for (let i = n - 2; i >= 0; i -= 2) ctx.lineTo(T[i] * 0.96, T[i + 1] + b.h0 * (i % 4 ? 0.13 : 0.2));
  ctx.closePath(); ctx.fill();
  ctx.restore();
}

// ---------- rochas e cacos ----------
function abismoDrawRock(ctx, b, tone) {
  const k = 1 + b.depth * (b.oa > 30 ? 0.16 : 0.03);
  ctx.save();
  ctx.translate(b.x, b.y);
  ctx.rotate(b.rot);
  ctx.scale(k, k);
  ctx.fillStyle = tone.fill;
  ctx.strokeStyle = tone.line;
  ctx.lineWidth = 2.2;
  abismoPath(ctx, b.pts);
  ctx.fill(); ctx.stroke();
  // face iluminada: metade dos vértices, puxada para dentro
  const P = b.pts, half = (P.length >> 2) * 2;
  ctx.fillStyle = tone.lit;
  ctx.beginPath();
  ctx.moveTo(P[0] * 0.8, P[1] * 0.8);
  for (let i = 2; i <= half; i += 2) ctx.lineTo(P[i] * 0.8, P[i + 1] * 0.8);
  ctx.closePath(); ctx.fill();
  ctx.restore();
}

// caco de espelho: duas facetas, um risco de reflexo e o contorno de tinta; no clarão, fica branco e solta uma estrela
function abismoDrawShard(ctx, b) {
  const P = b.pts, f = clamp(b.flash, 0, 1);
  const idle = Math.pow(Math.abs(Math.sin(b.rot * 0.9 + b.op)), 16) * 0.45;
  const glow = Math.max(f, idle);
  const base = Math.round(lerp(214, 255, glow)), dark = [lerp(150, 255, glow), lerp(130, 255, glow), lerp(198, 255, glow)];
  ctx.save();
  ctx.translate(b.x, b.y);
  ctx.rotate(b.rot);
  ctx.fillStyle = `rgb(${base},${Math.round(lerp(206, 255, glow))},${Math.min(255, base + 24)})`;
  ctx.strokeStyle = ABISMO_INK;
  ctx.lineWidth = 2;
  abismoPath(ctx, P);
  ctx.fill();
  ctx.fillStyle = rgbStr(dark);
  ctx.beginPath();
  ctx.moveTo(P[0], P[1]); ctx.lineTo(P[4], P[5]); ctx.lineTo(P[6], P[7]);
  ctx.closePath(); ctx.fill();
  abismoPath(ctx, P);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.9)';
  ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(P[0] * 0.5 + P[2] * 0.3, P[1] * 0.55); ctx.lineTo(P[4] * 0.5, P[5] * 0.25); ctx.stroke();
  ctx.restore();
  if (glow > 0.3) abismoDrawGlint(ctx, b.x, b.y, b.r * (0.3 + glow * 1.8));
}

function abismoDrawGlint(ctx, x, y, R) {
  const r = R * 0.1;
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = ABISMO_INK;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(x, y - R); ctx.lineTo(x + r, y - r); ctx.lineTo(x + R * 0.8, y); ctx.lineTo(x + r, y + r);
  ctx.lineTo(x, y + R); ctx.lineTo(x - r, y + r); ctx.lineTo(x - R * 0.8, y); ctx.lineTo(x - r, y - r);
  ctx.closePath(); ctx.fill(); ctx.stroke();
}

function abismoDrawBodies(ctx, list, tone, cam, V) {
  for (const b of list) {
    if (!abismoInView(b, cam, V)) continue;
    if (b.kind === 'shard') abismoDrawShard(ctx, b);
    else abismoDrawRock(ctx, b, tone);
  }
}

// ---------- pontes ----------
function abismoRopeLine(ctx, P) {
  ctx.beginPath();
  ctx.moveTo(P[0][0], P[0][1]);
  for (let i = 1; i < P.length; i++) ctx.lineTo(P[i][0], P[i][1]);
  ctx.stroke();
}

function abismoDrawBridge(ctx, br, tone, weight) {
  const A = br.ropes[0].pts, B = br.ropes[1].pts;
  ctx.lineCap = 'round';
  ctx.strokeStyle = tone.fill;
  ctx.lineWidth = weight * 3.4;
  for (let i = 1; i < br.n; i++) {
    if (!br.planks[i]) continue;
    ctx.beginPath(); ctx.moveTo(A[i][0], A[i][1]); ctx.lineTo(B[i][0], B[i][1]); ctx.stroke();
  }
  // no estalo a corda fica mais grossa por um instante e o tranco solta faíscas de fibra na âncora
  const snap = clamp(br.snap, 0, 1);
  ctx.strokeStyle = tone.line;
  ctx.lineWidth = weight * (1 + snap * 1.6);
  abismoRopeLine(ctx, A); abismoRopeLine(ctx, B);
  if (snap < 0.25) return;
  const [ax, ay] = A[1];
  ctx.lineWidth = weight * 0.9;
  ctx.beginPath();
  for (let i = 0; i < 5; i++) {
    const a = br.phase + i * 1.26, R = weight * 13 * (1.4 - snap);
    ctx.moveTo(ax + Math.cos(a) * R * 0.4, ay + Math.sin(a) * R * 0.4);
    ctx.lineTo(ax + Math.cos(a) * R, ay + Math.sin(a) * R);
  }
  ctx.stroke();
}

// ---------- corvos ----------
function abismoCrowPath(ctx, c) {
  const S = c.size, d = c.dir;
  if (c.mode === 0) {
    // pousado: corpo, cabeça, bico e cauda
    ctx.moveTo(c.x - d * S * 0.8, c.y - S * 0.2);
    ctx.lineTo(c.x - d * S * 0.15, c.y - S * 0.85);
    ctx.lineTo(c.x + d * S * 0.22, c.y - S * 1.15);
    ctx.lineTo(c.x + d * S * 0.72, c.y - S * 1.02);
    ctx.lineTo(c.x + d * S * 0.36, c.y - S * 0.78);
    ctx.lineTo(c.x + d * S * 0.3, c.y - S * 0.2);
    ctx.lineTo(c.x, c.y);
    ctx.closePath();
    return;
  }
  const f = Math.sin(c.flap), wy = -f * S * 0.85, tip = S * 1.7;
  ctx.moveTo(c.x + d * S * 0.8, c.y - S * 0.06);
  ctx.quadraticCurveTo(c.x + d * S * 0.2, c.y + wy * 0.7 - S * 0.25, c.x + d * S * 0.2 - tip * 0.25, c.y + wy - S * 0.1);
  ctx.lineTo(c.x - d * S * 0.15, c.y - S * 0.05);
  ctx.quadraticCurveTo(c.x - d * S * 0.9, c.y + wy * 0.7, c.x - d * tip, c.y + wy + S * 0.05);
  ctx.lineTo(c.x - d * S * 0.5, c.y + S * 0.2);
  ctx.lineTo(c.x - d * S * 0.95, c.y + S * 0.45);
  ctx.lineTo(c.x + d * S * 0.15, c.y + S * 0.22);
  ctx.closePath();
}

function abismoDrawCrows(ctx, W) {
  ctx.fillStyle = ABISMO_INK;
  ctx.beginPath();
  for (const c of W.crows) abismoCrowPath(ctx, c);
  ctx.fill();
}

// ---------- torre invertida e disco de luz ----------
const ABISMO_TOWER = { x: 360, scale: 2.6, top: -1340, disc: -620, discR: 410 };

function abismoDrawDisc(ctx) {
  const D = ABISMO_TOWER;
  ctx.fillStyle = 'rgba(244,238,252,0.62)';
  ctx.beginPath(); ctx.arc(D.x * 0.9, D.disc, D.discR, 0, TAU); ctx.fill();
  ctx.strokeStyle = 'rgba(140,122,186,0.4)';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(D.x * 0.9, D.disc, D.discR + 44, 0, TAU); ctx.stroke();
}

function abismoDrawTower(ctx, W) {
  const D = ABISMO_TOWER, tone = 'rgb(160,144,198)';
  ctx.save();
  ctx.translate(D.x, D.top - W.lift * 60 + Math.sin(W.t * 0.13) * 14);
  ctx.rotate(Math.sin(W.t * 0.09) * 0.006);
  ctx.fillStyle = tone;
  ctx.fillRect(-190, -2000, 380, 2010);
  // anéis no fuste, para não virar uma coluna lisa nos planos muito abertos
  for (let i = 1; i <= 3; i++) ctx.fillRect(-250 - i * 8, -i * 470, 500 + i * 16, 54);
  ctx.scale(1, -1);
  drawPagoda(ctx, 0, 0, D.scale, tone, 'rgba(226,218,242,0.55)');
  ctx.restore();
}

function abismoDrawSky(ctx, V) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const top = ctx.createLinearGradient(0, V.y, 0, V.y + V.h * 0.34);
  top.addColorStop(0, 'rgba(58,42,96,0.62)');
  top.addColorStop(1, 'rgba(58,42,96,0)');
  ctx.fillStyle = top;
  ctx.fillRect(V.x, V.y, V.w, V.h * 0.34);
}

// a faixa onde os lutadores ficam é sempre clara, seja o que for que estiver atrás
function abismoDrawFightBand(ctx, V, cam) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const floorY = V.y + V.h / 2 + (0 - cam.y) * cam.s, topY = floorY - Math.min(V.h * 0.66, 520 * cam.s);
  const g = ctx.createLinearGradient(0, topY, 0, floorY);
  g.addColorStop(0, rgbStr(ABISMO_MIST, 0));
  g.addColorStop(0.7, rgbStr(ABISMO_MIST, 0.26));
  g.addColorStop(1, rgbStr(ABISMO_MIST, 0.38));
  ctx.fillStyle = g;
  ctx.fillRect(V.x, topY, V.w, floorY - topY);
}

// a peça aparece nesta tomada? Em zoom fechado, a maioria das ilhas e rochas fica fora do quadro
function abismoInView(b, cam, V) {
  const sc = cam.s * abismoQ(b.p), cx = cam.x * b.p, cy = V.h / 2 / sc, R = b.r * 1.6 + 30;
  const halfW = V.w / 2 / sc + R, floorY = cam.y * cam.s / sc;
  return Math.abs(b.x - cx) < halfW && b.y > floorY - cy - R - (b.h0 || 0) && b.y < floorY + cy + R;
}

function abismoDrawIsles(ctx, list, tone, cam, V) {
  for (const b of list) if (abismoInView(b, cam, V)) abismoDrawIsle(ctx, b, tone);
}

// fundo inteiro, de longe para perto
function abismoDrawBack(ctx, cam, V, W) {
  abismoDrawSky(ctx, V);
  parallaxLayer(ctx, cam, V, 0.03, () => abismoDrawDisc(ctx));
  parallaxLayer(ctx, cam, V, ABISMO_P.far, () => {
    abismoDrawTower(ctx, W);
    abismoDrawIsles(ctx, W.isles.far, ABISMO_TONE.far, cam, V);
  });
  parallaxLayer(ctx, cam, V, ABISMO_P.mid, () => {
    abismoDrawIsles(ctx, W.isles.mid, ABISMO_TONE.mid, cam, V);
    abismoDrawVeil(ctx, ABISMO_VEILS.mid, W.t);
  });
  parallaxLayer(ctx, cam, V, ABISMO_P.near, () => {
    for (const br of W.bridges) if (!br.front) abismoDrawBridge(ctx, br, ABISMO_TONE.near, 2);
    abismoDrawIsles(ctx, W.isles.near, ABISMO_TONE.near, cam, V);
    abismoDrawCrows(ctx, W);
    abismoDrawVeil(ctx, ABISMO_VEILS.near, W.t);
  });
  parallaxLayer(ctx, cam, V, ABISMO_P.rocks, () => abismoDrawBodies(ctx, W.rocks, ABISMO_TONE.rocks, cam, V));
  abismoDrawFightBand(ctx, V, cam);
  parallaxLayer(ctx, cam, V, ABISMO_P.close, () => abismoDrawBodies(ctx, W.close, ABISMO_TONE.close, cam, V));
}

// ---------- pilares rúnicos ----------
function abismoDrawBlock(ctx, b, s, x0, W) {
  const x = x0 + s * (Math.max(b.dx, -2) + b.ox), y = b.y0 + b.dy + Math.sin(W.t * 0.7 + b.bobP) * b.bobA;
  const f = clamp(b.flash, 0, 1);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(b.rot);
  ctx.scale(s, 1);
  ctx.fillStyle = 'rgb(88,72,128)';
  ctx.fillRect(0, -b.h / 2, b.w, b.h);
  // chanfros: fio claro na face da luta e no topo, sombra embaixo
  ctx.fillStyle = 'rgb(126,108,168)';
  ctx.fillRect(0, -b.h / 2, b.w, 9);
  ctx.fillRect(0, -b.h / 2, 12, b.h);
  ctx.fillStyle = 'rgb(62,48,96)';
  ctx.fillRect(12, b.h / 2 - 10, b.w - 12, 10);
  ctx.strokeStyle = ABISMO_INK;
  ctx.lineWidth = 3;
  ctx.strokeRect(0, -b.h / 2, b.w, b.h);
  // runas: tinta clara, viram branco quando o baque acende o bloco
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = `rgb(${Math.round(lerp(198, 255, f))},${Math.round(lerp(176, 255, f))},${Math.round(lerp(236, 255, f))})`;
  ctx.lineWidth = 3.4 + f * 2.4;
  for (const line of b.runes) {
    ctx.beginPath();
    ctx.moveTo(line[0], line[1]);
    for (let i = 2; i < line.length; i += 2) ctx.lineTo(line[i], line[i + 1]);
    ctx.stroke();
  }
  ctx.restore();
}

function abismoDrawPillar(ctx, s, x0) {
  const W = AbismoWorld, blocks = W.pillars[s > 0 ? 1 : 0];
  for (const b of blocks) abismoDrawBlock(ctx, b, s, x0, W);
}

// ---------- plataforma ----------
function abismoDrawSlab(ctx) {
  const W = AbismoWorld, L = W.lip, xs = L.xs, D = L.depth, n = xs.length;
  const FRONT = 15, BACK = -8;
  // corpo: montanha de pedra invertida, com a erosão recortando a silhueta de baixo
  const face = ctx.createLinearGradient(0, FRONT, 0, ABISMO_LIP_DEPTH + 40);
  face.addColorStop(0, 'rgb(126,108,168)');
  face.addColorStop(0.32, 'rgb(92,76,134)');
  face.addColorStop(1, 'rgb(62,48,98)');
  ctx.fillStyle = face;
  ctx.beginPath();
  ctx.moveTo(xs[0], FRONT);
  for (let i = 0; i < n; i++) ctx.lineTo(xs[i], FRONT + D[i]);
  ctx.lineTo(xs[n - 1], FRONT);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = ABISMO_INK; ctx.lineWidth = 3; ctx.lineJoin = 'round';
  ctx.stroke();
  // rachaduras
  ctx.strokeStyle = 'rgba(44,34,68,0.5)'; ctx.lineWidth = 2;
  for (const c of L.cracks) {
    const i = clamp(Math.round((c[0] + ABISMO_LIP_X) / ABISMO_LIP_STEP), 0, n - 1), d = D[i];
    ctx.beginPath(); ctx.moveTo(c[0], FRONT);
    for (let k = 2; k < c.length; k += 2) ctx.lineTo(c[k], FRONT + c[k + 1] * d);
    ctx.stroke();
  }
  // friso de runas gravado logo abaixo do tampo: acende junto com o círculo do chão
  ctx.strokeStyle = `rgba(${Math.round(lerp(190, 250, W.ring.a))},${Math.round(lerp(172, 246, W.ring.a))},${Math.round(lerp(226, 255, W.ring.a))},${0.34 + W.ring.a * 0.6})`;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  for (let i = 0; i < n; i += 3) abismoFriezeGlyph(ctx, xs[i], FRONT + 24, i);
  ctx.stroke();
  // tampo: faixa clara onde os pés pousam
  const X = xs[n - 1];
  const top = ctx.createLinearGradient(0, BACK, 0, FRONT);
  top.addColorStop(0, 'rgb(232,226,244)');
  top.addColorStop(1, 'rgb(196,184,222)');
  ctx.fillStyle = top;
  ctx.beginPath();
  ctx.moveTo(-X + 16, BACK); ctx.lineTo(X - 16, BACK); ctx.lineTo(X, FRONT); ctx.lineTo(-X, FRONT);
  ctx.closePath(); ctx.fill();
  // lajes: juntas em perspectiva, escuras e finas
  ctx.strokeStyle = 'rgba(92,76,134,0.34)'; ctx.lineWidth = 1.6;
  ctx.beginPath();
  for (let x = -X + 60; x < X; x += 118) { ctx.moveTo(x * 0.985, BACK); ctx.lineTo(x, FRONT); }
  ctx.moveTo(-X + 8, 2); ctx.lineTo(X - 8, 2);
  ctx.stroke();
  // contornos do tampo
  ctx.strokeStyle = 'rgba(70,56,104,0.8)'; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.moveTo(-X + 16, BACK); ctx.lineTo(X - 16, BACK); ctx.stroke();
  ctx.strokeStyle = 'rgb(250,246,255)'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(-X, FRONT); ctx.lineTo(X, FRONT); ctx.stroke();
  abismoDrawRing(ctx, W);
}

// um sinal do friso: variação simples pelo índice, sem sorteio no desenho
function abismoFriezeGlyph(ctx, x, y, i) {
  const k = i % 4, h = 9;
  ctx.moveTo(x - 7, y - h); ctx.lineTo(x + (k < 2 ? 7 : -7), y + h);
  ctx.moveTo(x + 7, y - h); ctx.lineTo(x - (k % 2 ? 7 : -7), k === 3 ? y : y + h);
  if (k === 0) { ctx.moveTo(x - 9, y); ctx.lineTo(x + 9, y); }
}

// círculo rúnico gravado no chão: acende e se abre com o baque do corpo
function abismoDrawRing(ctx, W) {
  const a = W.ring.a;
  ctx.strokeStyle = `rgba(92,76,134,${0.24 + a * 0.5})`;
  ctx.lineWidth = 1.8 + a * 2;
  ctx.beginPath(); ctx.ellipse(0, 3.5, 300, 9, 0, 0, TAU); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(0, 3.5, 210, 6, 0, 0, TAU); ctx.stroke();
  if (a < 0.03) return;
  ctx.strokeStyle = `rgba(250,246,255,${a})`;
  ctx.lineWidth = 2.6;
  const R = 60 + (1 - a) * 300;
  ctx.beginPath(); ctx.ellipse(W.ring.x, 3.5, R, Math.min(10, R * 0.06), 0, 0, TAU); ctx.stroke();
}

// ---------- primeiro plano ----------
function abismoDrawMotes(ctx, W, cam) {
  const span = 2600, x0 = cam.x - span / 2;
  for (let pass = 0; pass < 2; pass++) {
    ctx.fillStyle = pass ? 'rgb(74,60,112)' : 'rgb(248,244,255)';
    ctx.beginPath();
    for (const m of W.motes) {
      if (m.dark !== (pass === 1)) continue;
      const x = x0 + (((m.x - x0) % span) + span) % span;
      ctx.rect(x, m.y, m.s, m.s);
    }
    ctx.fill();
  }
}

function abismoDrawVoidWash(ctx, cam) {
  const g = ctx.createLinearGradient(0, 60, 0, 330);
  g.addColorStop(0, 'rgba(112,92,158,0)');
  g.addColorStop(1, 'rgba(84,66,130,0.78)');
  ctx.fillStyle = g;
  ctx.fillRect(cam.x - 3000, 60, 6000, 1400);
}

function abismoDrawFront(ctx, cam, V) {
  const W = AbismoWorld;
  abismoDrawVoidWash(ctx, cam);
  abismoDrawMotes(ctx, W, cam);
  parallaxLayer(ctx, cam, V, ABISMO_P.fore, () => {
    for (const b of W.fore) abismoDrawRock(ctx, b, ABISMO_TONE.fore);
    for (const br of W.bridges) if (br.front) abismoDrawBridge(ctx, br, ABISMO_TONE.fore, 4);
  });
  ctx.setTransform(1, 0, 0, 1, 0, 0);
}
