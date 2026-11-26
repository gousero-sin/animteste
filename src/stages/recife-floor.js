// The Ocean Dawn · Recife na Maré Baixa, o chão e a frente (irmão de recife-art.js): o banco de areia molhada da luta
// (ondulações, conchas, estrelas-do-mar, ouriços nas beiradas e as tocas dos caranguejos, numa folha só que leva a luz
// do momento por cima), e por cima dela, ao vivo, as pegadas, os caranguejos, os peixes debaixo d'água, o aviso da maré
// (a areia escurece onde a água chega no próximo segundo e meio; a ondulação de antes da marca), o Espelho, as lascas de
// craca e a areia levantada. Na frente: a água sobre as canelas, o Molhado e a régua de maré da HUD do cenário.
'use strict';

// ---------- chão da luta: banco de areia molhada ----------
// tamanho pela perspectiva: o que está mais à frente (y maior) é maior
const rcfNear = y => 0.75 + clamp(y, 0, 260) / 260 * 0.75;

function rcfPaintSand(c) {
  const B = RCF_BOX.floor, y1 = B[1] + B[3], at = y => (y - B[1]) / B[3];
  const g = c.createLinearGradient(0, B[1], 0, y1);
  g.addColorStop(0, 'rgba(232,216,184,0)'); g.addColorStop(at(-14), 'rgb(234,218,186)');
  g.addColorStop(at(2), 'rgb(228,210,176)'); g.addColorStop(1, 'rgb(206,184,148)');
  c.fillStyle = g; c.fillRect(B[0], B[1], B[2], B[3]);
  // as pontas, mais perto da água, são mais escuras e lisas
  const h = c.createLinearGradient(B[0], 0, B[0] + B[2], 0), e = 'rgba(150,132,104,0.38)', n = 'rgba(150,132,104,0)';
  h.addColorStop(0, e); h.addColorStop(0.3, n); h.addColorStop(0.7, n); h.addColorStop(1, e);
  c.fillStyle = h; c.fillRect(B[0], -12, B[2], y1 + 12);
}

// ondulações da areia: cristas claras e cavas escuras, em fileiras que abrem para a frente
function rcfPaintRipples(c, rr) {
  const B = RCF_BOX.floor;
  c.lineCap = 'round';
  for (let y = 3; y < B[1] + B[3]; y += 5 + y * 0.06) {
    for (let x = B[0] + rr() * 60; x < B[0] + B[2];) {
      const L = 40 + rr() * 140 * rcfNear(y), w = rcfNear(y), ph = rr() * TAU;
      const pts = [];
      for (let u = 0; u <= 1.001; u += 0.2) pts.push([x + u * L, y + Math.sin(u * 3 + ph) * 1.4 * w]);
      for (const [dy, col, lw] of [[w * 1.3, 'rgba(176,152,116,0.32)', 1.3 * w], [0, 'rgba(252,244,224,0.6)', 1.1 * w]]) {
        c.strokeStyle = col; c.lineWidth = lw;
        c.beginPath(); pts.forEach(([px, py], i) => c[i ? 'lineTo' : 'moveTo'](px, py + dy)); c.stroke();
      }
      x += L + 10 + rr() * 60;
    }
  }
}

function rcfShell(c, x, y, s, rr) {
  const col = [[250, 236, 222], [246, 206, 196], [240, 220, 180], [232, 232, 240]][(rr() * 4) | 0];
  c.fillStyle = 'rgba(120,100,70,0.3)'; c.beginPath(); c.ellipse(x + s * 0.4, y + s * 0.5, s * 1.1, s * 0.35, 0, 0, TAU); c.fill();
  if (rr() < 0.6) { // leque (vieira)
    c.fillStyle = rcfRgb(col); c.beginPath(); c.moveTo(x, y + s * 0.4); c.arc(x, y + s * 0.4, s, Math.PI * 1.08, Math.PI * 1.92); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(170,130,110,0.6)'; c.lineWidth = 0.7;
    c.beginPath(); for (let k = 1; k < 6; k++) { const a = Math.PI * (1.08 + k * 0.14); c.moveTo(x, y + s * 0.4); c.lineTo(x + Math.cos(a) * s, y + s * 0.4 + Math.sin(a) * s); } c.stroke();
  } else { // caramujo
    c.fillStyle = rcfRgb(col); c.beginPath(); c.ellipse(x, y, s * 0.9, s * 0.45, -0.3, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(150,110,90,0.7)'; c.lineWidth = 0.8;
    c.beginPath(); c.arc(x - s * 0.3, y, s * 0.35, 0, Math.PI * 1.6); c.stroke();
  }
}

function rcfStar(c, x, y, s, rr) {
  const col = [[236, 116, 64], [214, 76, 64], [244, 160, 90]][(rr() * 3) | 0], rot = rr() * TAU;
  c.fillStyle = 'rgba(120,96,64,0.3)'; c.beginPath(); c.ellipse(x + 2, y + s * 0.3, s * 1.1, s * 0.35, 0, 0, TAU); c.fill();
  c.save(); c.translate(x, y); c.scale(1, 0.55); c.rotate(rot);
  c.fillStyle = rcfRgb(col); c.strokeStyle = 'rgba(110,44,30,0.8)'; c.lineWidth = 1;
  c.beginPath();
  for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU, r = i % 2 ? s * 0.38 : s; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
  c.closePath(); c.fill(); c.stroke();
  c.fillStyle = 'rgba(255,232,190,0.8)';
  for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU; for (const u of [0.35, 0.62]) c.fillRect(Math.cos(a) * s * u - 0.8, Math.sin(a) * s * u - 0.8, 1.6, 1.6); }
  c.restore();
}

function rcfPaintFloor(c) {
  const B = RCF_BOX.floor, rr = rng(RCF_SEED + 37);
  rcfPaintSand(c);
  rcfPaintRipples(c, rr);
  // manchas de areia escura molhada, pedrinhas e pedaços de coral
  for (let i = 0; i < 26; i++) { const y = 10 + rr() * 230, w = (40 + rr() * 120) * rcfNear(y); c.fillStyle = 'rgba(160,140,108,0.16)'; c.beginPath(); c.ellipse(B[0] + rr() * B[2], y, w, w * 0.12, 0, 0, TAU); c.fill(); }
  for (let i = 0; i < 18; i++) { const y = 6 + rr() * 200, w = (60 + rr() * 160) * rcfNear(y); c.fillStyle = 'rgba(250,240,214,0.35)'; c.beginPath(); c.ellipse(B[0] + rr() * B[2], y, w, w * 0.1, 0, 0, TAU); c.fill(); }
  for (let i = 0; i < 7; i++) {
    const x0 = (rr() < 0.5 ? -1 : 1) * (380 + rr() * 1200), y0 = 10 + rr() * 150, L = 120 + rr() * 260, s = rcfNear(y0);
    c.strokeStyle = 'rgba(150,196,196,0.45)'; c.lineWidth = 2.6 * s; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x0, y0); c.bezierCurveTo(x0 + L * 0.3, y0 + 10 * s, x0 + L * 0.6, y0 - 8 * s, x0 + L, y0 + 4 * s); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.5)'; c.lineWidth = 0.9 * s;
    c.beginPath(); c.moveTo(x0, y0 - 1.2 * s); c.bezierCurveTo(x0 + L * 0.3, y0 + 8.8 * s, x0 + L * 0.6, y0 - 9.2 * s, x0 + L, y0 + 2.8 * s); c.stroke();
  }
  for (let i = 0; i < 90; i++) { const y = -6 + rr() * 250, s = (1 + rr() * 2.2) * rcfNear(y); c.fillStyle = rr() < 0.5 ? 'rgba(250,246,236,0.9)' : 'rgba(150,130,100,0.6)'; c.fillRect(B[0] + rr() * B[2], y, s * 1.6, s); }
  for (let i = 0; i < 70; i++) { const y = 4 + Math.pow(rr(), 1.6) * 240; rcfShell(c, B[0] + 60 + rr() * (B[2] - 120), y, (4.5 + rr() * 3.5) * rcfNear(y), rr); }
  for (let i = 0; i < 16; i++) { const y = 14 + Math.pow(rr(), 1.5) * 200, x = -1600 + rr() * 3200; if (Math.abs(x) < 90) continue; rcfStar(c, x, y, (11 + rr() * 8) * rcfNear(y), rr); }
  // ouriços só nas beiradas, perto dos blocos de recife
  for (let i = 0; i < 18; i++) { const y = 6 + Math.pow(rr(), 1.5) * 200, side = i % 2 ? 1 : -1; rcfUrchin(c, side * (640 + rr() * 1000), y, (6 + rr() * 5) * rcfNear(y), rr); }
  // tufos de alga trazidos pela maré
  c.strokeStyle = 'rgba(86,128,72,0.75)'; c.lineCap = 'round';
  for (let i = 0; i < 16; i++) {
    const y = 8 + rr() * 200, x = (rr() < 0.5 ? -1 : 1) * (500 + rr() * 1100), s = rcfNear(y);
    c.lineWidth = 1.6 * s; c.beginPath();
    for (let k = 0; k < 4; k++) { c.moveTo(x + k * 3 * s, y); c.quadraticCurveTo(x + (k * 3 + 6) * s, y - 4 * s, x + (k * 3 + 2) * s, y - (8 + rr() * 6) * s); }
    c.stroke();
  }
  // tocas dos caranguejos
  for (const [x, y] of RCF_CRABS) {
    const s = rcfNear(y);
    c.fillStyle = 'rgba(246,234,206,0.9)'; c.beginPath(); c.ellipse(x, y - 1, 11 * s, 4 * s, 0, 0, TAU); c.fill();
    c.fillStyle = 'rgb(84,66,46)'; c.beginPath(); c.ellipse(x, y, 7 * s, 2.6 * s, 0, 0, TAU); c.fill();
    c.fillStyle = 'rgba(232,214,180,0.95)';
    for (let k = 0; k < 6; k++) { c.beginPath(); c.arc(x + (rr() - 0.5) * 40 * s, y + (rr() - 0.3) * 10 * s, 1.4 * s, 0, TAU); c.fill(); }
  }
}

// ---------- chão ao vivo ----------
function rcfDrawPrints(ctx, W) {
  for (const p of W.prints) {
    const y = 12 + p.side * 7, a = 1 - p.wash, s = rcfNear(y);
    ctx.fillStyle = rcfRgb([150, 128, 96], 0.45 * a);
    ctx.beginPath(); ctx.ellipse(p.x, y, 9 * s, 2.8 * s, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = rcfRgb([196, 222, 226], 0.35 * a); // um pouco de água no fundo da pegada
    ctx.beginPath(); ctx.ellipse(p.x - p.face * 1.5, y + 0.5, 5 * s, 1.4 * s, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = rcfRgb([252, 244, 226], 0.6 * a); ctx.lineWidth = 1;
    ctx.beginPath(); ctx.ellipse(p.x, y - 0.6, 9.5 * s, 3 * s, 0, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
  }
}

function rcfDrawCrab(ctx, c) {
  if (c.st === 'in') {
    if (c.t > 1.1) return; // espia antes de sair: só os olhos
    const s = rcfNear(c.hy) * c.size * 1.5;
    ctx.fillStyle = RCF_INK;
    for (const dx of [-3, 3]) ctx.fillRect(c.hx + dx * s - 1, c.hy - 6 * s, 2, 5 * s);
    return;
  }
  const s = rcfNear(c.y) * c.size * 1.5, x = c.x, y = c.y, col = [[226, 112, 66], [236, 196, 120], [204, 86, 70]][c.tint];
  ctx.fillStyle = 'rgba(110,90,60,0.3)'; ctx.beginPath(); ctx.ellipse(x, y + 1, 11 * s, 2.4 * s, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = RCF_INK; ctx.lineWidth = 1.4 * s; ctx.lineCap = 'round';
  ctx.beginPath();
  for (const side of [-1, 1]) for (let k = 0; k < 3; k++) {
    const sw = Math.sin(c.leg + k * 1.3 + side) * 2 * s, bx = x + side * (4 + k * 2.6) * s;
    ctx.moveTo(bx, y - 5 * s); ctx.lineTo(bx + side * 5 * s, y - 7 * s + sw); ctx.lineTo(bx + side * 7 * s, y + sw * 0.4);
  }
  ctx.stroke();
  ctx.fillStyle = rcfRgb(col);
  ctx.beginPath(); ctx.ellipse(x, y - 6 * s, 8 * s, 5 * s, 0, Math.PI, TAU); ctx.lineTo(x + 8 * s, y - 5 * s); ctx.closePath(); ctx.fill(); ctx.stroke();
  for (const side of [-1, 1]) { ctx.beginPath(); ctx.ellipse(x + side * 10 * s, y - 9 * s, 3.2 * s, 2.2 * s, side * 0.5, 0, TAU); ctx.fill(); ctx.stroke(); }
  ctx.fillStyle = RCF_INK;
  for (const dx of [-2.5, 2.5]) ctx.fillRect(x + dx * s - 0.8, y - 13 * s, 1.6, 3 * s);
}

// peixinhos de costas prateadas, com a sombra na areia (debaixo d'água, então antes do Espelho)
function rcfDrawFish(ctx, W) {
  const A = W.agua;
  for (const f of W.fish) {
    const S = W.schools[f.s], a = S.seen * (A ? clamp((A.depth(f.x) - RCF_FISH_SEE) / 0.08, 0, 1) : 0);
    if (a <= 0.02) continue;
    const s = f.size * rcfNear(f.y), sw = Math.sin(f.ph) * 0.25;
    ctx.fillStyle = rcfRgb([60, 80, 70], 0.18 * a);
    ctx.beginPath(); ctx.ellipse(f.x + 4, f.y + 6, s * 1.4, s * 0.35, 0, 0, TAU); ctx.fill();
    ctx.save(); ctx.translate(f.x, f.y); ctx.scale(f.face, 1);
    ctx.fillStyle = rcfRgb([70, 104, 120], 0.85 * a);
    ctx.beginPath(); ctx.ellipse(0, 0, s * 1.5, s * 0.5, 0, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-s * 1.3, 0); ctx.lineTo(-s * 2.3, -s * (0.6 + sw)); ctx.lineTo(-s * 2.3, s * (0.6 - sw)); ctx.closePath(); ctx.fill();
    ctx.fillStyle = rcfRgb([226, 240, 236], 0.8 * a);
    ctx.fillRect(-s * 0.9, -s * 0.12, s * 1.9, s * 0.24);
    ctx.restore();
  }
}

// aviso da maré no chão: a areia escurece e brilha onde a água chega no próximo segundo e meio, e a ondulação de aviso
// corre das pontas até a beira. Só com a regra ligada
function rcfDrawPreview(ctx, W, t) {
  if (!W.ruled) return;
  W.drawn.preview++;
  const ahead = rcfEdge(Math.min(1, W.target + (RCF_AHEAD * 60) / rcfTideConst().full)), edge = W.edge;
  if (edge > 2 && ahead < edge) {
    // a mancha é a água prevista (mesma linha de praia do Espelho, que corre na diagonal para a frente da tela); o
    // Espelho é desenhado por cima e cobre a parte que já é água: sobra a faixa onde ela vai chegar
    const A = W.agua, Lw = Math.min(1, W.target + (RCF_AHEAD * 60) / rcfTideConst().full), near = A ? A.near : 420;
    const bot = x => near * sstep(0, 0.22, rcfDepth(Lw, x)) + 4;
    for (const s of [-1, 1]) {
      const x0 = s * ahead, x1 = s * Math.min(edge + 260, 1000);
      ctx.fillStyle = 'rgba(126,102,70,0.3)';
      ctx.beginPath(); ctx.moveTo(x0, -3);
      for (let i = 0; i <= 16; i++) { const x = lerp(x0, x1, i / 16); ctx.lineTo(x, bot(x)); }
      ctx.lineTo(x1, -3); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,250,0.85)';
      for (let i = 0; i < 18; i++) {
        const u = Math.abs((Math.sin(i * 12.9898 + s) * 43758.5453) % 1), fl = Math.sin(t * 4 + i * 2.3);
        if (fl < 0.35) continue;
        const x = lerp(x0, s * edge, u), y = bot(x) * (0.2 + 0.7 * Math.abs((Math.sin(i * 7.1) * 99.7) % 1));
        ctx.globalAlpha = fl * 0.75;
        ctx.fillRect(x, y, 5 * rcfNear(y), 1.3);
      }
      ctx.globalAlpha = 1;
    }
  }
}

// a crista da ondulação (aviso antes da marca, e a onda mansa que volta depois do KO): por cima da água
function rcfDrawSwell(ctx, W, t) {
  const edge = W.edge;
  const sw = W.swell || (W.ebb && W.ebb.back ? { t: (W.ebb.t - RCF_EBB.out - RCF_EBB.hold) / RCF_EBB.back * 1.2 } : null);
  if (sw && sw.t < 1.2) {
    const u = sw.t / 1.2, wall = (typeof WALL_FACE !== 'undefined' ? WALL_FACE : 986), x = lerp(wall + 60, Math.max(edge - 30, 0), u);
    for (const s of [-1, 1]) {
      ctx.fillStyle = rcfRgb([255, 255, 255], 0.75 * (1 - u * 0.45));
      const yb = (W.agua ? W.agua.near : 420) * sstep(0, 0.22, rcfDepth(W.level, s * x)) + 6;
      for (let y = -2; y < yb; y += 7) { const r = (2.4 + y * 0.03) * (1 + 0.4 * Math.sin(y * 0.7 + t * 9)) * (1 - 0.5 * y / yb); ctx.beginPath(); ctx.ellipse(s * (x + Math.sin(y * 0.3 + t * 5) * 7 - y * 0.08), y, r * 2.4, r * 0.7, 0, 0, TAU); ctx.fill(); }
    }
  }
}

// areia levantada e lascas de craca no plano da luta, com a luz do momento (como a craca pintada na parede: cone
// creme com a boca escura)
function rcfDrawBits(ctx, W) {
  const k = rcfK(), sand = rcfLit([232, 214, 178], k), shell = rcfLit([222, 214, 198], k), mouth = rcfLit([96, 86, 76], k);
  ctx.fillStyle = rcfRgb(sand, 0.95);
  for (const g of W.grains) ctx.fillRect(g.x, g.y + g.z * 0.2, g.s, g.s);
  for (const c of W.chips) {
    const a = c.rest ? clamp(1 - (c.rest - 2), 0, 1) : 1;
    ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(c.rot);
    ctx.fillStyle = rcfRgb(shell, a);
    ctx.beginPath(); ctx.moveTo(-c.s, c.s * 0.6); ctx.lineTo(-c.s * 0.45, -c.s * 0.7); ctx.lineTo(c.s * 0.45, -c.s * 0.7); ctx.lineTo(c.s, c.s * 0.6); ctx.closePath(); ctx.fill();
    ctx.fillStyle = rcfRgb(mouth, a * 0.85); ctx.fillRect(-c.s * 0.3, -c.s * 0.7, c.s * 0.6, c.s * 0.4);
    ctx.restore();
  }
}

function rcfDrawFloorSheet(ctx, scale, V) {
  Biombo.sprite(ctx, 'rcf:chao' + rcfMini(V), RCF_BOX.floor, scale, rcfPaintFloor, 0, 0, 1, { res: 0.85 });
}

function rcfDrawFloor(ctx, time, cam, V) {
  const W = RecifeWorld, k = rcfK(), half = V.w / 2 / cam.s + 40;
  rcfDrawFloorSheet(ctx, cam.s, V);
  rcfTintPath(ctx, k, 0.42, c => c.rect(cam.x - half, -40, half * 2, 640));
  rcfDrawPrints(ctx, W);
  for (const c of W.crabs) rcfDrawCrab(ctx, c);
  rcfDrawFish(ctx, W);
  rcfDrawPreview(ctx, W, time);
  if (W.agua) W.agua.drawBack(ctx, cam, V, time);
  rcfDrawSwell(ctx, W, time);
  rcfDrawBits(ctx, W);
}

// ---------- primeiro plano ----------
// régua de maré (HUD do cenário, em tela, abaixo do relógio): o nível, as quatro marcas e a seta de onde ela vai chegar
function rcfDrawRuler(ctx, W, V, t) {
  const S = W.G && rcfTide(W.G);
  if (!S) return;
  W.drawn.ruler++;
  const u = V.h / 1080, h = 150 * u, w = 30 * u, x = V.x + V.w / 2 - w / 2, y = V.y + 128 * u, font = typeof FONT_UI !== 'undefined' ? FONT_UI : 'sans-serif';
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.save();
  ctx.globalAlpha = 0.92;
  if (W.flash > 0) Biombo.glow(ctx, x + w / 2, y + h / 2, h * 0.9, [120, 230, 255], 0.6 * W.flash);
  ctx.fillStyle = 'rgb(250,246,236)'; ctx.strokeStyle = 'rgb(26,24,30)'; ctx.lineWidth = 3 * u;
  ctx.beginPath(); ctx.rect(x, y, w, h); ctx.fill(); ctx.stroke();
  // marcas em E (como nas réguas de verdade) e as quatro marcas da maré com o número
  ctx.fillStyle = 'rgb(26,24,30)';
  for (let i = 0; i < 16; i++) if (i % 2 === 0) ctx.fillRect(x + 2 * u, y + h - (i + 1) * h / 16, w * (i % 4 === 0 ? 0.55 : 0.32), h / 16);
  ctx.font = `700 ${Math.round(11 * u)}px ${font}`; ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
  for (let m = 1; m <= 4; m++) { const my = y + h - (m / 4) * h; ctx.fillStyle = m <= S.mark ? 'rgb(28,110,140)' : 'rgb(196,40,48)'; ctx.fillRect(x + w * 0.62, my - 1.5 * u, w * 0.38, 3 * u); ctx.fillText(String(m), x + w - 2 * u, my + 7 * u); }
  // a água na régua: sobe com o nível, ondinha em cima
  const wy = y + h - W.level * h;
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  ctx.fillStyle = 'rgba(64,190,200,0.5)';
  ctx.beginPath(); ctx.moveTo(x, y + h);
  for (let i = 0; i <= 6; i++) ctx.lineTo(x + (i / 6) * w, wy + Math.sin(t * 4 + i) * 2 * u);
  ctx.lineTo(x + w, y + h); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 2 * u;
  ctx.beginPath(); for (let i = 0; i <= 6; i++) ctx.lineTo(x + (i / 6) * w, wy + Math.sin(t * 4 + i) * 2 * u); ctx.stroke();
  ctx.restore();
  // seta da próxima marca; pisca e cresce no segundo antes dela
  const next = S.mark + 1;
  if (next <= 4) {
    const ny = y + h - (next / 4) * h, p = W.warn > 0 ? 1 + 0.35 * Math.abs(Math.sin(t * 12)) : 1, s = 9 * u * p;
    ctx.fillStyle = W.warn > 0 ? 'rgb(255,214,64)' : 'rgb(255,150,60)'; ctx.strokeStyle = 'rgb(26,24,30)'; ctx.lineWidth = 2 * u;
    ctx.beginPath(); ctx.moveTo(x + w + 4 * u, ny); ctx.lineTo(x + w + 4 * u + s * 1.6, ny - s); ctx.lineTo(x + w + 4 * u + s * 1.6, ny + s); ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  ctx.textAlign = 'center'; ctx.textBaseline = 'bottom'; ctx.font = `800 ${Math.round(15 * u)}px ${font}`;
  const label = S.mark >= 4 ? 'CHEIA' : 'MARÉ';
  ctx.lineWidth = 4 * u; ctx.strokeStyle = 'rgb(26,24,30)'; ctx.strokeText(label, x + w / 2, y - 4 * u);
  ctx.fillStyle = W.flash > 0.3 ? 'rgb(150,240,255)' : 'rgb(255,255,255)'; ctx.fillText(label, x + w / 2, y - 4 * u);
  ctx.restore();
}

function rcfDrawFront(ctx, time, cam, V, env) {
  const W = RecifeWorld;
  if (W.agua) W.agua.drawFront(ctx, cam, V, time, env && env.alpha);
  if (typeof Molhado !== 'undefined') Molhado.draw(ctx);
  rcfDrawRuler(ctx, W, V, time);
}
