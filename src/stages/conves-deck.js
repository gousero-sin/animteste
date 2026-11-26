// The Ocean Dawn · Convés ao Amanhecer, o plano da luta: o convés de tábuas claras lavadas em perspectiva (as tábuas
// correm para a popa), escotilha de grade, argolas e rolos de cabo; a amurada de cada bordo (borda falsa, balaústres,
// corrimão e o cabeço da face), que perde um balaústre por racha e abre um vão com cabos pendurados quando quebra; as
// enxárcias subindo dos bordos (a parede de subir); barris e rolos soltos, lascas e borrifo; a onda que lava o convés;
// os cabos do Homem ao Mar; e, no primeiro plano, cabos e roldanas passando por cima, sempre acima do peito.
// Tudo aqui é desenhado em coordenadas do mundo, com a câmera (já girada pelo Balanço) aplicada.
'use strict';

const CNV_VP = -900;                       // ponto de fuga das tábuas (as tábuas correm para a popa)
const CNV_PLANK_W = 56;
const CNV_DECK_BOX = [-1500, -45, 3000, 480];
const CNV_EDGE = CNV_FACE + 30;            // borda do convés na linha da luta
const CNV_BAL_IN = [-150, -108, -66];      // os três balaústres que racham (de dentro para a face)
const CNV_BAL_OUT = [36, 78, 120, 162];
const CNV_RIG_MIN = -200;                  // nada do primeiro plano desce abaixo disto (o peito fica em ~ −130)

const cnvRay = (x0, y) => x0 * (y - CNV_VP) / -CNV_VP;
const cnvPersp = y => (y - CNV_VP) / -CNV_VP;   // quanto uma unidade do convés cresce na linha y (1 na linha da luta)

// o trapézio do convés (a folha e o que é desenhado ao vivo por cima dela ficam presos nele)
function cnvDeckPath(ctx) {
  const B = CNV_DECK_BOX, y0 = B[1], y1 = B[1] + B[3];
  ctx.beginPath(); ctx.moveTo(cnvRay(-CNV_EDGE, y0), y0); ctx.lineTo(cnvRay(CNV_EDGE, y0), y0); ctx.lineTo(cnvRay(CNV_EDGE, y1), y1); ctx.lineTo(cnvRay(-CNV_EDGE, y1), y1); ctx.closePath();
}

// ---------- convés (uma folha só, pintada com a luz do dia; o Relógio entra ao vivo em cnvDrawDeckLight) ----------
// As tábuas de cada momento eram a mesma pintura com outra cor de madeira: três folhas de 3000 × 480 (~20 MB cada) só
// para mudar a cor. Agora é uma folha, multiplicada pela cor do momento, e a luz que muda de forma (a poça dos
// lampiões, as sombras do cordame, o calor da aurora) é desenhada por cima, e segue o lampião aceso de verdade.
const CNV_DECK_MUL = [[169, 180, 233], [255, 236, 222], [255, 255, 255]];   // madeira da noite e da aurora ÷ a do dia
function cnvPaintDeck(c, P, i) {
  const B = CNV_DECK_BOX, y0 = B[1], y1 = B[1] + B[3], rr = rng(CNV_SEED + 61);
  // costado de fora (quase nunca visto: só com a câmera encostada)
  c.fillStyle = cnvC(cnvMix(P.paint, P.ink, 0.35)); c.fillRect(B[0], y0, B[2], B[3]);
  const g = c.createLinearGradient(0, y0, 0, y1);
  g.addColorStop(0, cnvC(cnvMix(P.wood, P.woodMid, 0.35))); g.addColorStop(0.12, cnvC(P.wood)); g.addColorStop(1, cnvC(cnvMix(P.wood, P.woodMid, 0.4)));
  c.fillStyle = g;
  cnvDeckPath(c); c.fill();
  c.save(); c.clip();
  cnvPaintPlanks(c, P, rr, y0, y1);
  cnvPaintHatch(c, P);
  cnvPaintDeckProps(c, P);
  cnvPaintLight(c, P, i, y0);
  c.restore();
}

function cnvPaintPlanks(c, P, rr, y0, y1) {
  const n = Math.ceil(CNV_EDGE / CNV_PLANK_W);
  for (let k = -n; k < n; k++) {
    const a = k * CNV_PLANK_W, b = a + CNV_PLANK_W, tone = rr();
    c.fillStyle = tone < 0.5 ? cnvC(P.woodDark, 0.05 + tone * 0.12) : cnvC([255, 255, 255], (tone - 0.5) * 0.18);
    c.beginPath(); c.moveTo(cnvRay(a, y0), y0); c.lineTo(cnvRay(b, y0), y0); c.lineTo(cnvRay(b, y1), y1); c.lineTo(cnvRay(a, y1), y1); c.closePath(); c.fill();
    // topos das tábuas (juntas desencontradas) com dois pregos de cada lado
    for (let j = 0, y = y0 + rr() * 140; y < y1; j++, y += 120 + rr() * 200) {
      const xa = cnvRay(a, y), xb = cnvRay(b, y), w = (y - CNV_VP) / -CNV_VP;
      c.strokeStyle = cnvC(P.ink, 0.42); c.lineWidth = 1.6 * w;
      c.beginPath(); c.moveTo(xa, y); c.lineTo(xb, y); c.stroke();
      c.fillStyle = cnvC(P.woodDark, 0.7);
      for (const u of [0.22, 0.78]) for (const dy of [-5, 5]) c.fillRect(lerp(xa, xb, u) - 1.2 * w, y + dy * w - 1.2 * w, 2.4 * w, 2.4 * w);
    }
    if (rr() < 0.4) { c.fillStyle = cnvC(P.woodDark, 0.35); const y = lerp(y0 + 20, y1 - 20, rr()); c.beginPath(); c.ellipse(cnvRay(a + CNV_PLANK_W / 2, y), y, 7, 3, 0, 0, TAU); c.fill(); }
  }
  // calafeto: o fio escuro entre as tábuas e o brilho da borda de cada uma
  for (let k = -n; k <= n; k++) {
    const a = k * CNV_PLANK_W;
    c.strokeStyle = cnvC(P.ink, 0.5); c.lineWidth = 2.2;
    c.beginPath(); c.moveTo(cnvRay(a, y0), y0); c.lineTo(cnvRay(a, y1), y1); c.stroke();
    c.strokeStyle = cnvC([255, 255, 255], 0.16); c.lineWidth = 1.4;
    c.beginPath(); c.moveTo(cnvRay(a + 3, y0), y0); c.lineTo(cnvRay(a + 3, y1), y1); c.stroke();
  }
}

// escotilha de grade na frente da luta, com braçola e argolas
function cnvPaintHatch(c, P) {
  const ya = 78, yb = 230, xa = -150, xb = 150, q = (x, y) => [cnvRay(x, y), y];
  const quad = (x0, x1, y0, y1) => { c.beginPath(); [q(x0, y0), q(x1, y0), q(x1, y1), q(x0, y1)].forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x, y)); c.closePath(); };
  c.fillStyle = cnvC(P.woodMid); quad(xa - 22, xb + 22, ya - 14, yb + 14); c.fill();
  c.strokeStyle = cnvC(P.ink, 0.8); c.lineWidth = 2.4; c.stroke();
  c.fillStyle = cnvC(cnvMix(P.wood, [255, 255, 255], 0.15)); quad(xa - 22, xb + 22, ya - 14, ya - 6); c.fill();
  c.fillStyle = cnvC(P.wood); quad(xa, xb, ya, yb); c.fill();
  c.fillStyle = cnvC(P.ink, 0.62);
  for (let r = 0; r < 4; r++) for (let k = 0; k < 6; k++) {
    const u0 = (k + 0.18) / 6, u1 = (k + 0.82) / 6, v0 = (r + 0.2) / 4, v1 = (r + 0.8) / 4;
    quad(lerp(xa, xb, u0), lerp(xa, xb, u1), lerp(ya, yb, v0), lerp(ya, yb, v1)); c.fill();
  }
  c.strokeStyle = cnvC(P.brass); c.lineWidth = 3;
  for (const [x, y] of [[xa - 50, ya + 10], [xb + 50, ya + 10], [xa - 60, yb], [xb + 60, yb]]) { c.beginPath(); c.ellipse(cnvRay(x, y), y, 9, 4, 0, 0, TAU); c.stroke(); }
}

// rolos de cabo arrumados junto aos bordos e manchas de alcatrão
function cnvPaintDeckProps(c, P) {
  for (const [x, y, r] of [[-820, 150, 46], [850, 118, 42], [-610, -26, 26]]) {
    c.fillStyle = cnvC(P.woodDark, 0.3); c.beginPath(); c.ellipse(x + 6, y + 6, r * 1.1, r * 0.4, 0, 0, TAU); c.fill();
    for (let j = 0; j < 4; j++) {
      const rj = r * (1 - j * 0.22);
      c.strokeStyle = cnvC(P.ink, 0.8); c.lineWidth = 7; c.beginPath(); c.ellipse(x, y - j * 2, rj, rj * 0.36, 0, 0, TAU); c.stroke();
      c.strokeStyle = cnvC(P.rope); c.lineWidth = 4.4; c.stroke();
    }
  }
  c.fillStyle = cnvC(P.woodDark, 0.18);
  for (const [x, y, r] of [[-300, 300, 30], [420, 260, 22], [120, -20, 18], [-520, 90, 16]]) { c.beginPath(); c.ellipse(x, y, r * 1.6, r * 0.5, 0, 0, TAU); c.fill(); }
}

// a sombra do castelo no fundo do convés (igual nos três momentos)
function cnvPaintLight(c, P, i, y0) {
  const g = c.createLinearGradient(0, y0, 0, y0 + 40);
  g.addColorStop(0, cnvC(P.ink, 0.38)); g.addColorStop(1, cnvC(P.ink, 0));
  c.fillStyle = g; c.fillRect(-1600, y0, 3200, 40);
}

// a luz do momento sobre a folha do convés: a cor da madeira (multiplicada), a poça dos lampiões acesos, as sombras do
// cordame (longas na aurora, curtas de dia) e o calor da aurora vindo do sol
function cnvDrawDeckLight(ctx, W, k) {
  const B = CNV_DECK_BOX, y0 = B[1], y1 = B[1] + B[3], w = Alvorada.weights(k), ink = cnvPalAt('ink', k);
  ctx.save();
  cnvDeckPath(ctx); ctx.clip();
  const mul = cnvAt(CNV_DECK_MUL, k);
  if (mul[0] + mul[1] + mul[2] < 762) {
    ctx.globalCompositeOperation = 'multiply';
    ctx.fillStyle = cnvC(mul); ctx.fillRect(cnvRay(-CNV_EDGE, y1) - 10, y0, cnvRay(CNV_EDGE, y1) * 2 + 20, B[3]);
    ctx.globalCompositeOperation = 'source-over';
  }
  if (W.lit > 0.01) for (const x of [-470, 470]) Biombo.glow(ctx, x, 10, 380, [255, 190, 110], 0.5 * W.lit);
  const sh = w[1] + w[2];
  if (sh > 0.01) {
    const len = (w[1] * 1 + w[2] * 0.45) / sh;
    ctx.fillStyle = cnvC(ink, 0.11 * w[1] + 0.07 * w[2]);
    ctx.beginPath();
    for (const x of [-900, -620, -360, 260, 520, 780]) { ctx.moveTo(x, y0); ctx.lineTo(x + 12, y0); ctx.lineTo(x - 520 * len + 30, y1); ctx.lineTo(x - 520 * len, y1); ctx.closePath(); }
    ctx.fill();
  }
  if (w[1] > 0.01) {
    const r = ctx.createLinearGradient(1000, 0, -1000, 0);
    r.addColorStop(0, `rgba(255,170,110,${(0.2 * w[1]).toFixed(3)})`); r.addColorStop(1, 'rgba(255,170,110,0)');
    ctx.fillStyle = r; ctx.fillRect(-1600, y0, 3200, y1 - y0);
  }
  ctx.restore();
}

// ---------- água no convés ----------
// A lâmina rasa deitada nas tábuas, em perspectiva. Junta no bordo baixo: a beira segue as tábuas (que correm para a
// popa) e ondula; fica mais funda e mais fria junto da amurada (faixas de fundura, uma sobre a outra); o céu se reflete
// em riscos que andam com a água; a beira molhada brilha aos pedaços; e há bolhas onde ela bate na borda falsa. A
// fundura é a do Espelho (cnvWaterDepth), então a onda do KO alaga o convés inteiro atrás da frente e escorre depois.
// Por cima vem o Espelho: o reflexo dos lutadores, os respingos, os anéis e a espuma nas canelas.
const CNV_WATER_N = 56, CNV_WATER_ROWS = 9;
const CNV_WATER_BANDS = [[0.006, 0], [0.03, 1], [0.1, 2], [0.2, 3]];   // [fundura, faixa]: madeira úmida e três de água
const CNV_WATER_COL = [[[46, 62, 120], [178, 150, 200], [118, 196, 214]], [[22, 32, 76], [94, 86, 150], [34, 124, 160]]];

// trechos do convés (x na linha da luta) com fundura acima de th; as bordas são interpoladas entre as colunas
function cnvWaterRuns(th) {
  const runs = [], n = CNV_WATER_N, dx = 2 * CNV_EDGE / n;
  let prev = cnvWaterDepth(-CNV_EDGE), start = prev > th ? -CNV_EDGE : null;
  for (let i = 1; i <= n; i++) {
    const x = -CNV_EDGE + i * dx, d = cnvWaterDepth(x), at = x - dx * (d - th) / (d - prev || 1e-9);
    if (start === null && d > th) start = at;
    else if (start !== null && d <= th) { runs.push([start, at]); start = null; }
    prev = d;
  }
  if (start !== null) runs.push([start, CNV_EDGE]);
  return runs;
}

// a beira molhada ondula (no chão do convés, em x da linha da luta); nas bordas do convés ela é reta
function cnvWaterEdge(x, y, W, s) {
  if (Math.abs(x) >= CNV_EDGE - 1) return x;
  return x + s * (12 * Math.sin(y * 0.043 + W.time * 1.3 + x * 0.01) + 7 * Math.sin(y * 0.11 - W.time * 2.2));
}

function cnvWaterPath(ctx, runs, W) {
  const B = CNV_DECK_BOX, y0 = B[1], y1 = B[1] + B[3], R = CNV_WATER_ROWS;
  ctx.beginPath();
  for (const [xa, xb] of runs) {
    for (let j = 0; j <= R; j++) { const y = lerp(y0, y1, j / R); ctx[j ? 'lineTo' : 'moveTo'](cnvRay(cnvWaterEdge(xa, y, W, -1), y), y); }
    for (let j = R; j >= 0; j--) { const y = lerp(y0, y1, j / R); ctx.lineTo(cnvRay(cnvWaterEdge(xb, y, W, 1), y), y); }
    ctx.closePath();
  }
}

function cnvDrawDeckWater(ctx, W, k) {
  const wet = cnvWaterRuns(CNV_WATER_BANDS[0][0]);
  if (!wet.length) return;
  W.waterDraws = (W.waterDraws || 0) + 1;
  const ink = cnvPalAt('ink', k), sky = cnvAt(CNV_WATER_COL[0], k), deep = cnvAt(CNV_WATER_COL[1], k);
  ctx.save();
  cnvDeckPath(ctx); ctx.clip();
  // madeira úmida e as três faixas de água, cada uma mais funda e mais fria
  cnvWaterPath(ctx, wet, W); ctx.fillStyle = cnvC(ink, 0.13); ctx.fill();
  let water = null;
  for (const [th, b] of CNV_WATER_BANDS.slice(1)) {
    const runs = cnvWaterRuns(th);
    if (!runs.length) break;
    if (b === 1) water = runs;
    cnvWaterPath(ctx, runs, W);
    ctx.fillStyle = cnvC(cnvMix(sky, deep, (b - 1) * 0.4), b === 1 ? 0.4 : 0.22); ctx.fill();
  }
  if (water) cnvWaterLight(ctx, W, k, water, sky);
  ctx.restore();
}

// o céu na água (riscos que andam com ela), a beira brilhando aos pedaços e as bolhas junto da borda falsa
function cnvWaterLight(ctx, W, k, runs, sky) {
  const B = CNV_DECK_BOX, y0 = B[1], y1 = B[1] + B[3], hi = cnvMix(Alvorada.tint(k), [255, 255, 255], 0.5), dir = W.slosh < 0 ? -1 : 1;
  ctx.save();
  cnvWaterPath(ctx, runs, W); ctx.clip();
  ctx.lineCap = 'round';
  for (let i = 0; i < 40; i++) {
    const h = Math.sin(i * 78.233) * 43758.5, u = h - Math.floor(h), y = lerp(y0 + 8, y1 - 10, ((i * 0.618) % 1)), q = cnvPersp(y);
    const span = 2 * CNV_EDGE, x0 = ((u * span + W.flow * 0.35 * dir + Math.sin(W.time * 0.8 + i) * 20) % span + span) % span - CNV_EDGE;
    const len = (50 + u * 120) * q, x = cnvRay(x0, y);
    ctx.strokeStyle = cnvC(i % 3 ? hi : cnvMix(sky, [255, 255, 255], 0.3), (0.62 + 0.3 * (1 - k)) * (0.6 + 0.4 * Math.sin(W.time * 2 + i * 1.7)));
    ctx.lineWidth = (1.4 + u * 1.6) * q;
    ctx.beginPath(); ctx.moveTo(x - len / 2, y); ctx.lineTo(x + len / 2, y); ctx.stroke();
  }
  ctx.restore();
  // beira molhada: brilho que acende e apaga aos pedaços ao longo da linha (nunca uma barra contínua)
  const R = CNV_WATER_ROWS * 2, flick = Math.floor(W.time * 3);
  ctx.strokeStyle = cnvC(hi, 0.7);
  for (const [xa, xb] of runs) for (const [x, s] of [[xa, -1], [xb, 1]]) {
    if (Math.abs(x) >= CNV_EDGE - 1) continue;
    for (let j = 0; j < R; j++) {
      const h = Math.sin((j + flick * 7) * 12.9898 + x) * 43758.5;
      if (h - Math.floor(h) < 0.45) continue;
      const ya = lerp(y0, y1, j / R), yb = lerp(y0, y1, (j + 0.7) / R);
      ctx.lineWidth = 1.6 * cnvPersp(ya);
      ctx.beginPath(); ctx.moveTo(cnvRay(cnvWaterEdge(x, ya, W, s), ya), ya); ctx.lineTo(cnvRay(cnvWaterEdge(x, yb, W, s), yb), yb); ctx.stroke();
    }
  }
  // bolhas e espuma onde a água bate na borda falsa
  ctx.fillStyle = cnvC([255, 255, 255], 0.62);
  for (const [xa, xb] of runs) for (const x of [xa, xb]) {
    if (Math.abs(x) < CNV_EDGE - 1) continue;
    const s = Math.sign(x);
    for (let j = 0; j < 16; j++) {
      const y = lerp(y0 + 4, y1 - 6, (j + 0.5) / 16), q = cnvPersp(y), h = Math.sin(j * 33.7 + s) * 43758.5, u = h - Math.floor(h);
      const r = (2 + 3 * u) * q * (0.7 + 0.3 * Math.sin(W.time * 5 + j));
      ctx.beginPath(); ctx.arc(cnvRay(s * (CNV_EDGE - 10 - u * 26), y), y, r, 0, TAU); ctx.fill();
    }
  }
}

// ---------- amurada (folhas por estado: 3, 2, 1 balaústre de dentro ou quebrada) ----------
function cnvPaintBulwark(c, P, s, hp) {
  const X = d => s * CNV_FACE + s * d, broken = hp === 0;
  const box = (d0, d1, y0, y1) => c.fillRect(Math.min(X(d0), X(d1)), y0, Math.abs(X(d1) - X(d0)), y1 - y0);
  // borda falsa: tábuas, friso e embornais
  c.fillStyle = cnvC(cnvMix(P.wood, P.woodMid, 0.45)); box(-190, 205, -62, 4);
  if (broken) { c.fillStyle = cnvC(P.wood); box(-165, -40, -62, -34); }
  c.strokeStyle = cnvC(P.ink, 0.5); c.lineWidth = 1.5;
  c.beginPath(); for (const y of [-40, -18]) { c.moveTo(X(-190), y); c.lineTo(X(205), y); } c.stroke();
  c.fillStyle = cnvC(P.trim); box(-190, 205, -62, -57);
  if (broken) cnvPaintTorn(c, P, X);
  c.fillStyle = cnvC(P.ink, 0.7); box(-190, 205, 0, 4);
  for (const d of [-120, 60]) { c.fillStyle = cnvC(P.ink, 0.75); c.beginPath(); c.ellipse(X(d), -6, 9, 4, 0, 0, TAU); c.fill(); }
  // balaústres: os de dentro somem um por racha (fica o toco)
  c.strokeStyle = cnvC(P.ink, 0.8); c.lineWidth = 1.6;
  CNV_BAL_IN.forEach((d, j) => {
    c.fillStyle = cnvC(P.wood);
    if (j >= CNV_RAIL - hp) { cnvBaluster(c, X(d), -60, -126, 16); c.fill(); c.stroke(); return; }
    cnvStump(c, X(d), -60, -70, 1); cnvStump(c, X(d), -124, -114, -1);
  });
  for (const d of CNV_BAL_OUT) { c.fillStyle = cnvC(P.wood); cnvBaluster(c, X(d), -60, -126, 16); c.fill(); c.stroke(); }
  cnvPaintCap(c, P, X, hp);
  cnvPaintPostFace(c, P, X, s);
  cnvPaintBuoy(c, P, X(98), -90);
}

function cnvStump(c, x, y0, y1, dir) {
  c.beginPath(); c.moveTo(x - 7, y0); c.lineTo(x + 7, y0); c.lineTo(x + 6, y1 + dir * 3); c.lineTo(x + 2, y1 - dir * 2); c.lineTo(x - 2, y1 + dir * 4); c.lineTo(x - 6, y1); c.closePath(); c.fill(); c.stroke();
}

function cnvPaintTorn(c, P, X) {
  c.fillStyle = cnvC(P.wood); c.strokeStyle = cnvC(P.ink, 0.8); c.lineWidth = 1.8;
  c.beginPath(); c.moveTo(X(-165), -34);
  [[-150, -48], [-130, -30], [-112, -44], [-92, -28], [-70, -40], [-52, -30], [-40, -34]].forEach(([d, y]) => c.lineTo(X(d), y));
  c.lineTo(X(-40), -4); c.lineTo(X(-165), -4); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = cnvC(P.ink, 0.25); c.fillRect(Math.min(X(-165), X(-40)), -34, Math.abs(X(-40) - X(-165)), 30);
}

// corrimão: inteiro, rachado (1 ou 2 balaústres a menos) ou partido, com os dois pedaços caídos
function cnvPaintCap(c, P, X, hp) {
  const top = cnvC(cnvMix(P.wood, [255, 255, 255], 0.22)), ink = cnvC(P.ink, 0.85);
  const bar = (d0, d1, y0, ang) => {
    c.save(); c.translate(X(d0), y0); c.rotate(ang);
    const L = X(d1) - X(d0);
    c.fillStyle = top; c.fillRect(Math.min(0, L), 0, Math.abs(L), 14); c.strokeStyle = ink; c.lineWidth = 2; c.strokeRect(Math.min(0, L), 0, Math.abs(L), 14);
    c.restore();
  };
  if (hp > 0) {
    bar(-195, 210, -140, 0);
    c.strokeStyle = ink; c.lineWidth = 1.6;
    if (hp <= 2) { c.beginPath(); c.moveTo(X(-100), -140); c.lineTo(X(-92), -133); c.lineTo(X(-104), -128); c.stroke(); }
    if (hp <= 1) { c.beginPath(); c.moveTo(X(-150), -140); c.lineTo(X(-140), -131); c.lineTo(X(-152), -126); c.moveTo(X(-60), -140); c.lineTo(X(-52), -128); c.stroke(); }
    return;
  }
  const s = Math.sign(X(1) - X(0));
  bar(-195, -150, -140, s * 0.32);
  bar(-30, 210, -140, 0);
  c.fillStyle = cnvC(P.wood); c.strokeStyle = ink; c.lineWidth = 1.6;
  c.beginPath(); c.moveTo(X(-30), -140); c.lineTo(X(-44), -136); c.lineTo(X(-34), -132); c.lineTo(X(-46), -127); c.lineTo(X(-30), -126); c.closePath(); c.fill(); c.stroke();
}

// cabeço da face (onde se quica): poste grosso com braçadeiras e a mesa de malaguetas
function cnvPaintPostFace(c, P, X, s) {
  const x0 = Math.min(X(-14), X(20)), w = Math.abs(X(20) - X(-14));
  const g = c.createLinearGradient(x0, 0, x0 + w, 0);
  g.addColorStop(0, cnvC(cnvMix(P.wood, [255, 255, 255], 0.2))); g.addColorStop(1, cnvC(P.woodMid));
  c.fillStyle = g; c.fillRect(x0, -176, w, 180);
  c.strokeStyle = cnvC(P.ink, 0.9); c.lineWidth = 2.4; c.strokeRect(x0, -176, w, 180);
  c.fillStyle = cnvC(P.woodMid); c.beginPath(); c.ellipse(x0 + w / 2, -180, w * 0.62, 9, 0, 0, TAU); c.fill(); c.stroke();
  c.fillStyle = cnvC(P.ink, 0.75); for (const y of [-44, -150]) c.fillRect(x0 - 2, y, w + 4, 7);
  c.fillStyle = cnvC(P.woodMid); c.fillRect(Math.min(X(-46), X(46)), -104, 92, 10); c.strokeRect(Math.min(X(-46), X(46)), -104, 92, 10);
  c.fillStyle = cnvC(P.brass);
  for (const d of [-34, 34]) { c.fillRect(X(d) - 3, -122, 6, 34); }
  c.strokeStyle = cnvC(P.rope); c.lineWidth = 4;
  c.beginPath(); c.ellipse(X(34), -82, 12, 20, s * 0.2, 0, TAU); c.stroke();
}

function cnvPaintBuoy(c, P, x, y) {
  for (let q = 0; q < 4; q++) {
    c.strokeStyle = q % 2 ? 'rgb(246,242,232)' : 'rgb(214,64,52)'; c.lineWidth = 9;
    c.beginPath(); c.arc(x, y, 20, q * Math.PI / 2, (q + 1) * Math.PI / 2); c.stroke();
  }
  c.strokeStyle = cnvC(P.ink, 0.8); c.lineWidth = 1.4;
  c.beginPath(); c.arc(x, y, 25, 0, TAU); c.moveTo(x + 15, y); c.arc(x, y, 15, 0, TAU); c.stroke();
}

function cnvBulwarkBox(s) { return s > 0 ? [CNV_FACE - 215, -200, 440, 210] : [-CNV_FACE - 225, -200, 440, 210]; }

// ---------- ao vivo ----------
function cnvDrawBulwarks(ctx, scale, k, mini) {
  const W = ConvesWorld;
  for (const s of [-1, 1]) {
    const R = W.rail[s < 0 ? 0 : 1], sh = R.shake * 3;
    cnvSheet3(ctx, `cnv:amurada:${s}:${R.hp}${mini}`, cnvBulwarkBox(s), scale, (c, P) => cnvPaintBulwark(c, P, s, R.hp), k, s * sh, 0);
    if (R.flash > 0.01) Biombo.glow(ctx, s * (CNV_FACE - 90), -96, 120, [255, 236, 200], R.flash * 0.5);
    if (R.ropes) cnvDrawRopes(ctx, R.ropes.map(r => r.pts), k, 4);
  }
}

function cnvDrawRopes(ctx, list, k, w) {
  const rope = cnvPalAt('rope', k), ink = cnvPalAt('ink', k);
  for (const [col, lw] of [[ink, w + 2.4], [rope, w]]) {
    ctx.strokeStyle = cnvC(col, 0.95); ctx.lineWidth = lw; ctx.lineCap = 'round';
    ctx.beginPath();
    for (const pts of list) pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
    ctx.stroke();
  }
}

// barril deitado (o eixo corre para a popa): tampo de frente girando, a lateral sumindo para o fundo
function cnvDrawBarrel(ctx, b, k) {
  const wood = cnvPalAt('woodMid', k), dark = cnvPalAt('woodDark', k), ink = cnvPalAt('ink', k), r = b.r, x = b.x, y = -16 - r + b.y;
  ctx.fillStyle = cnvC(ink, 0.25); ctx.beginPath(); ctx.ellipse(x + 4, -14, r * 1.1, r * 0.28, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = cnvC(dark); ctx.strokeStyle = cnvC(ink, 0.9); ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.moveTo(x - r, y); ctx.lineTo(x - r + 8, y - 14); ctx.lineTo(x + r + 8, y - 14); ctx.lineTo(x + r, y); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(x + 8, y - 14, r, Math.PI, 0); ctx.fill(); ctx.stroke();
  ctx.fillStyle = cnvC(wood); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = cnvC(dark); ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x, y, r * 0.84, 0, TAU); ctx.stroke();
  ctx.strokeStyle = cnvC(ink, 0.55); ctx.lineWidth = 1.4;
  ctx.beginPath();
  for (const u of [-0.42, 0, 0.42]) {
    const ca = Math.cos(b.ang), sa = Math.sin(b.ang), h = Math.sqrt(1 - u * u) * r * 0.8;
    ctx.moveTo(x + ca * u * r * 0.8 - sa * h, y + sa * u * r * 0.8 + ca * h); ctx.lineTo(x + ca * u * r * 0.8 + sa * h, y + sa * u * r * 0.8 - ca * h);
  }
  ctx.stroke();
  ctx.fillStyle = cnvC(ink, 0.8); ctx.beginPath(); ctx.arc(x + Math.cos(b.ang + 1) * r * 0.5, y + Math.sin(b.ang + 1) * r * 0.5, 3, 0, TAU); ctx.fill();
}

function cnvDrawCoil(ctx, b, k) {
  const rope = cnvPalAt('rope', k), ink = cnvPalAt('ink', k), x = b.x, y = -18;
  for (let j = 0; j < 3; j++) {
    const rj = b.r * (1 - j * 0.26);
    ctx.strokeStyle = cnvC(ink, 0.85); ctx.lineWidth = 6.4; ctx.beginPath(); ctx.ellipse(x, y - j * 2, rj, rj * 0.4, 0, 0, TAU); ctx.stroke();
    ctx.strokeStyle = cnvC(rope); ctx.lineWidth = 4; ctx.stroke();
  }
}

function cnvDrawParts(ctx, W, k) {
  const wood = cnvPalAt('wood', k), ink = cnvPalAt('ink', k), foam = cnvAt([[200, 214, 244], [255, 240, 226], [255, 255, 255]], k);
  for (const p of W.parts) {
    const fade = p.rest ? clamp(1 - p.age / p.life, 0, 1) : 1;
    if (p.kind === 'spray') {
      ctx.fillStyle = cnvC(foam, 0.85 * clamp(1 - p.age / p.life, 0, 1));
      ctx.beginPath(); ctx.ellipse(p.x, p.y, p.s, p.s * (1 + Math.min(2, Math.abs(p.vy) / 600)), 0, 0, TAU); ctx.fill();
      continue;
    }
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = fade;
    ctx.fillStyle = cnvC(wood); ctx.strokeStyle = cnvC(ink, 0.8); ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(-p.s, -p.s * 0.22); ctx.lineTo(p.s, -p.s * 0.3); ctx.lineTo(p.s * 0.7, p.s * 0.25); ctx.lineTo(-p.s * 0.9, p.s * 0.22); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  ctx.globalAlpha = 1;
}

// a frente da onda que lava o convés: crista de espuma enrolando, atrás dos lutadores
function cnvDrawWash(ctx, W, k) {
  const w = W.wash;
  if (!w) return;
  const foam = cnvAt([[214, 228, 252], [255, 246, 236], [255, 255, 255]], k), sea = cnvAt([[64, 104, 158], [70, 156, 168], [52, 160, 184]], k), lightSea = cnvMix(sea, foam, 0.45);
  cnvDrawGreenSea(ctx, W, w, foam, sea, lightSea);
  if (Math.abs(w.x) > CNV_FACE + 150) return;
  const x = w.x, d = w.dir, a = clamp(w.amp * 1.15, 0, 1), h = 60 + 150 * a;
  const g = ctx.createLinearGradient(0, -h, 0, 40);
  g.addColorStop(0, cnvC(lightSea, 0.94 * a)); g.addColorStop(0.55, cnvC(sea, 0.86 * a)); g.addColorStop(1, cnvC(sea, 0.5 * a));
  ctx.fillStyle = g;
  // costas baixas subindo até a crista, o lábio que enrola para a frente e a face caindo no convés
  ctx.beginPath(); ctx.moveTo(x - d * 460, 40); ctx.lineTo(x - d * 460, -6);
  ctx.bezierCurveTo(x - d * 260, -10, x - d * 130, -h * 0.55, x - d * 30, -h);
  ctx.quadraticCurveTo(x + d * 34, -h * 1.1, x + d * 66, -h * 0.76);
  ctx.quadraticCurveTo(x + d * 22, -h * 0.72, x + d * 26, -h * 0.4);
  ctx.quadraticCurveTo(x + d * 44, -h * 0.12, x + d * 48, 40); ctx.closePath(); ctx.fill();
  ctx.fillStyle = cnvC(cnvMix(sea, [0, 20, 40], 0.35), 0.55 * a);   // o tubo embaixo do lábio
  ctx.beginPath(); ctx.ellipse(x + d * 30, -h * 0.66, 18, h * 0.12, d * 0.4, 0, TAU); ctx.fill();
  ctx.strokeStyle = cnvC(foam, 0.95 * a); ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - d * 170, -h * 0.68); ctx.quadraticCurveTo(x - d * 40, -h * 1.06, x + d * 64, -h * 0.76); ctx.stroke();
  ctx.fillStyle = cnvC(foam, 0.92 * a);
  for (let i = 0; i < 9; i++) {
    const u = i / 8, j = Math.sin(i * 12.9898) * 43758.5 % 1;
    const px = x + d * lerp(60, 40, u) + d * j * 14, py = lerp(-h * 0.74, 30, u * u) + Math.sin(W.time * 8 + i) * 4;
    ctx.beginPath(); ctx.arc(px, py, (4 + 8 * (1 - u)) * (0.7 + 0.5 * Math.abs(Math.sin(i * 1.7 + W.time * 9))), 0, TAU); ctx.fill();
  }
}

// golpe de mar: a água verde sobe por cima da amurada de entrada, dobra e desaba no convés (o primeiro segundo)
function cnvDrawGreenSea(ctx, W, w, foam, sea, lightSea) {
  const e = w.age / 0.95;
  if (e >= 1) return;
  const d = w.dir, x0 = -d * (CNV_FACE + 30), up = Math.sin(Math.PI * Math.min(1, e * 1.25)), h = 360 * up, reach = 120 + 520 * e, fade = 1 - Math.max(0, e - 0.7) / 0.3;
  const g = ctx.createLinearGradient(0, -h, 0, 30);
  g.addColorStop(0, cnvC(lightSea, 0.9 * fade)); g.addColorStop(0.6, cnvC(sea, 0.85 * fade)); g.addColorStop(1, cnvC(sea, 0.6 * fade));
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.moveTo(x0 - d * 120, 30); ctx.lineTo(x0 - d * 90, -h * 0.55);
  ctx.quadraticCurveTo(x0 - d * 40, -h * 1.05, x0 + d * reach * 0.45, -h * 0.95);
  ctx.quadraticCurveTo(x0 + d * reach * 0.85, -h * 0.85, x0 + d * reach, -h * 0.35);
  ctx.quadraticCurveTo(x0 + d * reach * 0.7, -h * 0.4, x0 + d * reach * 0.8, 30); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = cnvC(foam, 0.95 * fade); ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x0 - d * 60, -h * 0.85); ctx.quadraticCurveTo(x0 + d * reach * 0.4, -h * 1.1, x0 + d * reach, -h * 0.35); ctx.stroke();
  ctx.fillStyle = cnvC(foam, 0.9 * fade);
  for (let i = 0; i < 14; i++) {
    const u = i / 13, px = lerp(x0 - d * 60, x0 + d * reach, u), py = -h * (0.85 + 0.25 * Math.sin(u * Math.PI)) + 26 * u * u;
    ctx.beginPath(); ctx.arc(px, py, 6 + 9 * Math.abs(Math.sin(i * 2.1 + W.time * 7)), 0, TAU); ctx.fill();
  }
}

// regueiros (só com a regra): fios d'água correndo pelas tábuas para o lado baixo, na velocidade do escorregão; é o
// Balanço visto nos pés de quem luta
function cnvDrawRivulets(ctx, W, k) {
  const m = Math.min(1, Math.abs(W.slosh) * 1.3);
  if (!W.rule || m < 0.04) return;
  W.warnDraws++;
  const dir = W.slosh < 0 ? -1 : 1, col = cnvAt([[214, 228, 255], [255, 244, 226], [255, 255, 255]], k), len = 18 + 34 * m;
  ctx.lineCap = 'round';
  for (let i = 0; i < 18; i++) {
    const h = Math.sin(i * 91.7) * 43758.5, u = h - Math.floor(h), y = -26 + (i % 6) * 15 + u * 6;
    const span = 2 * (CNV_FACE - 30), x = ((u * span + W.flow * (0.7 + (i % 3) * 0.25)) % span + span) % span - span / 2;
    ctx.strokeStyle = cnvC(col, 0.55 * m); ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(x - dir * len, y); ctx.lineTo(x, y); ctx.stroke();
    ctx.fillStyle = cnvC(col, 0.8 * m); ctx.beginPath(); ctx.ellipse(x, y, 3.4, 1.8, 0, 0, TAU); ctx.fill();
  }
}

function cnvDrawDeckLive(ctx, W, k) {
  cnvDrawRivulets(ctx, W, k);
  cnvDrawWash(ctx, W, k);
  for (const b of W.bodies) if (b.on) (b.kind === 'barrel' ? cnvDrawBarrel : cnvDrawCoil)(ctx, b, k);
  cnvDrawParts(ctx, W, k);
}

// o chão inteiro, já no transform do mundo (com a câmera e o giro aplicados)
function cnvDrawFloor(ctx, cam, V, time, alpha, live) {
  const W = ConvesWorld, k = W.k, mini = cnvMini(V), sc = cam.s || 1;
  Biombo.sprite(ctx, 'cnv:conves' + mini, CNV_DECK_BOX, sc, c => cnvPaintDeck(c, CNV_PAL[2], 2));
  cnvDrawDeckLight(ctx, W, k);
  cnvDrawDeckWater(ctx, W, k);
  cnvDrawBulwarks(ctx, sc, k, mini);
  if (live && W.agua) W.agua.drawBack(ctx, cam, V, time, alpha);
  cnvDrawDeckLive(ctx, W, k);
}

// ---------- paredes: as enxárcias subindo dos bordos (a parede de subir) ----------
function cnvDrawShrouds(ctx, s, x0) {
  const k = ConvesWorld.k, rope = cnvPalAt('rope', k), ink = cnvPalAt('ink', k), X = d => x0 + s * d;
  const lines = [0, 1, 2].map(i => [[X(52 + i * 44), -160], [X(-260 - i * 70), -1500]]);
  const at = (L, y) => { const u = (y - L[0][1]) / (L[1][1] - L[0][1]); return lerp(L[0][0], L[1][0], u); };
  ctx.lineCap = 'round';
  for (const [col, w] of [[ink, 5.4], [rope, 3.2]]) {
    ctx.strokeStyle = cnvC(col, 0.92); ctx.lineWidth = w;
    ctx.beginPath(); for (const L of lines) { ctx.moveTo(L[0][0], L[0][1]); ctx.lineTo(L[1][0], L[1][1]); } ctx.stroke();
  }
  for (let y = -200; y > -1300; y -= 40) {
    const a = clamp(1 + (y + 700) / 600, 0.25, 1);
    ctx.strokeStyle = cnvC(rope, 0.85 * a); ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(at(lines[0], y), y); ctx.lineTo(at(lines[2], y), y); ctx.stroke();
  }
  ctx.fillStyle = cnvC(cnvPalAt('woodDark', k)); ctx.strokeStyle = cnvC(ink, 0.9); ctx.lineWidth = 1.6;
  for (const L of lines) { ctx.beginPath(); ctx.arc(L[0][0], L[0][1], 8, 0, TAU); ctx.fill(); ctx.stroke(); }
}

// ---------- primeiro plano ----------
// cabos de laborar e roldanas passando por cima da luta (camada 1,3), balançando com o navio; nunca abaixo do peito
function cnvForeRig(W) {
  const sw = 34 * W.aBg + 6 * Math.sin(W.time * 1.1);
  const ropes = [[[-1800, -800], [300, -860], 150], [[-100, -880], [1900, -780], 160]];
  return ropes.map(([a, b, sag], j) => {
    const pts = [];
    for (let i = 0; i <= 16; i++) { const u = i / 16; pts.push([lerp(a[0], b[0], u) + sw * Math.sin(Math.PI * u), lerp(a[1], b[1], u) + sag * 4 * u * (1 - u)]); }
    const blocks = [0.34, 0.72].map(u => { const p = pts[Math.round(u * 16)]; return [p[0], p[1], sw * 0.012 + (j ? -0.1 : 0.1)]; });
    return { pts, blocks };
  });
}

function cnvDrawFore(ctx, cam, V, k) {
  const W = ConvesWorld;
  cnvFrame(ctx, cam, V, CNV_P.fore, cam.rot || 0);
  const rig = cnvForeRig(W), wood = cnvAt([[70, 66, 88], [92, 60, 52], [96, 70, 50]], k), ink = 'rgb(20,16,20)';
  cnvDrawRopes(ctx, rig.map(r => r.pts), k * 0.5, 7);
  for (const r of rig) for (const [x, y, a] of r.blocks) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(a);
    ctx.strokeStyle = ink; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 22); ctx.stroke();
    ctx.fillStyle = cnvC(wood); ctx.beginPath(); ctx.ellipse(0, 46, 18, 26, 0, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.fillStyle = cnvC(cnvMix(wood, [255, 255, 255], 0.25)); ctx.beginPath(); ctx.ellipse(-5, 40, 5, 13, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = ink; ctx.beginPath(); ctx.arc(0, 46, 5, 0, TAU); ctx.fill();
    ctx.restore();
  }
}

// cabo do Homem ao Mar: desce da verga até a mão de quem volta a bordo; depois de solto, sobe balançando
function cnvDrawClimb(ctx, W, k, views) {
  const list = [];
  W.climb.forEach((c, i) => {
    if (!c) return;
    const S = views && views[i] && views[i].S, h = S && (S.hF || S.head);
    const hx = h ? h[0] : c.side * 300, hy = h ? h[1] : -560;
    list.push([[c.ax, c.ay], [lerp(c.ax, hx, 0.5) + c.side * 14, lerp(c.ay, hy, 0.5)], [hx, hy]]);
  });
  for (const L of W.loose) list.push(L.rope.pts);
  if (list.length) cnvDrawRopes(ctx, list, k, 5);
}

function cnvDrawFront(ctx, cam, V, time, env) {
  const W = ConvesWorld, k = W.k, views = typeof G !== 'undefined' && G ? G.views : null;
  if (W.agua) W.agua.drawFront(ctx, cam, V, time, env && env.alpha);
  if (typeof Molhado !== 'undefined') Molhado.draw(ctx);
  cnvDrawClimb(ctx, W, k, views);
  cnvDrawFore(ctx, cam, V, k);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
}
