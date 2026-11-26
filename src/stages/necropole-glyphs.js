// Necrópole Dourada: paleta, folhas pré-desenhadas (sprites) e os hieróglifos. Tudo aqui é desenho estático:
// o custo fica no primeiro quadro, depois cada peça é um único drawImage.
'use strict';

const NECRO_C = {
  sand: [236, 200, 146], sandLit: [250, 226, 178], sandMid: [216, 170, 114], sandDeep: [176, 124, 80],
  stoneLit: [238, 198, 142], stone: [212, 164, 110], stoneDark: [160, 112, 74], stoneDeep: [116, 74, 50],
  ink: [116, 70, 46], inkDeep: [62, 34, 28], carve: [92, 54, 38], bevel: [252, 228, 178],
  gold: [255, 190, 62], goldHot: [255, 236, 158], lapis: [52, 92, 132], carmine: [158, 52, 38],
  plum: [40, 20, 40], madder: [84, 30, 30], blood: [214, 84, 44],
};
const NECRO_HAS_DOM = () => typeof document !== 'undefined' && typeof document.createElement === 'function';
const NECRO_SPRITES = {};

// folha pré-desenhada em coordenadas locais: a caixa (ox, oy, w, h) vira um canvas de w*res por h*res.
// Sem DOM (testes) não há canvas: quem desenha pinta direto no contexto recebido.
function necroSprite(key, ox, oy, w, h, res, paint) {
  if (NECRO_SPRITES[key]) return NECRO_SPRITES[key];
  const S = { ox, oy, w, h, res, paint, cv: null };
  if (NECRO_HAS_DOM()) {
    const cv = document.createElement('canvas');
    cv.width = Math.ceil(w * res); cv.height = Math.ceil(h * res);
    const c = cv.getContext('2d');
    c.setTransform(res, 0, 0, res, -ox * res, -oy * res);
    paint(c);
    S.cv = cv;
  }
  NECRO_SPRITES[key] = S;
  return S;
}

function necroBlit(ctx, S, x = 0, y = 0, k = 1) {
  if (S.cv) { ctx.drawImage(S.cv, x + S.ox * k, y + S.oy * k, S.w * k, S.h * k); return; }
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k); S.paint(ctx); ctx.restore();
}

// ---------- hieróglifos: caixa unitária [-1, 1], y para baixo ----------
const NECRO_SNAKE = [[-0.95, 0.5], [-0.55, 0.1], [-0.2, 0.5], [0.15, 0.12], [0.5, 0.48], [0.85, 0.2], [0.98, -0.22]];
const NECRO_ZIG = [[-0.95, 0.12], [-0.68, -0.14], [-0.41, 0.12], [-0.14, -0.14], [0.14, 0.12], [0.41, -0.14], [0.68, 0.12], [0.95, -0.14]];
const NECRO_GLYPHS = {
  ankh: [{ o: [0, -0.52, 0.32, 0.42, 0], w: 0.2 }, { l: [[-0.62, 0.02], [0.62, 0.02]], w: 0.22 }, { l: [[0, -0.1], [0, 0.98]], w: 0.24 }],
  wedjat: [
    { l: [[-0.86, -0.56], [-0.2, -0.82], [0.72, -0.6]], w: 0.14 },
    { f: [[-0.9, -0.14], [-0.42, -0.52], [0.18, -0.54], [0.92, -0.14], [0.2, 0.18], [-0.4, 0.14]] },
    { l: [[0.86, -0.14], [0.98, 0.02]], w: 0.14 },
    { l: [[-0.14, 0.14], [-0.3, 0.86]], w: 0.15 },
    { l: [[0.16, 0.14], [0.26, 0.5], [0.62, 0.72], [0.72, 0.4]], w: 0.13 },
  ],
  sol: [{ o: [0, 0, 0.74, 0.74, 0], w: 0.2 }, { c: [0, 0, 0.2] }],
  junco: [{ f: [[-0.14, 0.96], [0.14, 0.96], [0.2, -0.1], [0.04, -0.96], [-0.2, -0.3]] }, { l: [[0.2, 0.1], [0.5, -0.14]], w: 0.12 }],
  agua: [{ l: NECRO_ZIG, w: 0.17 }, { l: NECRO_ZIG.map(p => [p[0], p[1] + 0.44]), w: 0.13 }, { l: NECRO_ZIG.map(p => [p[0], p[1] - 0.44]), w: 0.13 }],
  boca: [{ e: [0, 0, 0.92, 0.42, 0] }],
  djed: [
    { f: [[-0.28, 0.98], [0.28, 0.98], [0.26, -0.32], [-0.26, -0.32]] },
    { l: [[-0.6, -0.48], [0.6, -0.48]], w: 0.15 }, { l: [[-0.6, -0.72], [0.6, -0.72]], w: 0.15 }, { l: [[-0.56, -0.95], [0.56, -0.95]], w: 0.14 },
  ],
  escaravelho: [
    { e: [0, 0.24, 0.46, 0.66, 0] }, { c: [0, -0.56, 0.26] },
    { l: [[-0.42, -0.22], [-0.82, -0.52]], w: 0.11 }, { l: [[0.42, -0.22], [0.82, -0.52]], w: 0.11 },
    { l: [[-0.46, 0.2], [-0.92, 0.26]], w: 0.11 }, { l: [[0.46, 0.2], [0.92, 0.26]], w: 0.11 },
    { l: [[-0.4, 0.62], [-0.76, 0.94]], w: 0.11 }, { l: [[0.4, 0.62], [0.76, 0.94]], w: 0.11 },
  ],
  pena: [{ f: [[0.04, 0.98], [-0.14, 0.2], [-0.32, -0.46], [-0.08, -0.98], [0.32, -0.72], [0.28, -0.1], [0.14, 0.42]] }],
  was: [{ l: [[-0.08, -0.62], [0.04, 0.82]], w: 0.2 }, { l: [[0.04, 0.82], [-0.24, 0.98]], w: 0.14 }, { l: [[0.04, 0.82], [0.32, 0.98]], w: 0.14 }, { f: [[-0.26, -0.48], [0.1, -0.62], [0.62, -0.98], [0.44, -0.62], [0.14, -0.3]] }],
  cobra: [{ l: NECRO_SNAKE, w: 0.2 }, { f: [[0.8, -0.2], [1, -0.56], [1, -0.08]] }],
  pao: [{ f: [[-0.86, 0.46], [-0.72, -0.1], [-0.3, -0.5], [0.3, -0.5], [0.72, -0.1], [0.86, 0.46]] }],
  shen: [{ o: [0, -0.12, 0.62, 0.62, 0], w: 0.2 }, { l: [[-0.68, 0.7], [0.68, 0.7]], w: 0.22 }],
  pe: [{ f: [[-0.34, -0.96], [0.08, -0.96], [0.1, 0.3], [0.9, 0.42], [0.92, 0.82], [-0.34, 0.82]] }],
  ave: [
    { f: [[-0.6, -0.26], [-0.86, -0.42], [-0.58, -0.62], [-0.24, -0.46], [0.42, 0.08], [0.98, 0.42], [0.4, 0.42], [-0.3, 0.3], [-0.54, -0.02]] },
    { l: [[-0.12, 0.34], [-0.2, 0.94]], w: 0.09 }, { l: [[0.14, 0.38], [0.14, 0.94]], w: 0.09 },
  ],
};
const NECRO_GLYPH_NAMES = Object.keys(NECRO_GLYPHS);

function necroPrimPath(c, p) {
  c.beginPath();
  if (p.c) c.arc(p.c[0], p.c[1], p.c[2], 0, TAU);
  else if (p.e) c.ellipse(p.e[0], p.e[1], p.e[2], p.e[3], p.e[4], 0, TAU);
  else if (p.o) c.ellipse(p.o[0], p.o[1], p.o[2], p.o[3], p.o[4], 0, TAU);
  else {
    const L = p.f || p.l;
    c.moveTo(L[0][0], L[0][1]);
    for (let i = 1; i < L.length; i++) c.lineTo(L[i][0], L[i][1]);
    if (p.f) c.closePath();
  }
}

function necroPrim(c, p, color, grow) {
  necroPrimPath(c, p);
  const stroked = p.l || p.o;
  if (stroked || grow) {
    c.strokeStyle = color;
    c.lineWidth = (stroked ? p.w : 0) + grow;
    c.stroke();
  }
  if (!stroked) { c.fillStyle = color; c.fill(); }
}

// fill por cima, edge por baixo (contorno de tinta: efeito claro precisa disso em palco claro)
function necroGlyph(c, name, x, y, s, fill, edge, grow = 0.14) {
  const G = NECRO_GLYPHS[name];
  c.save(); c.translate(x, y); c.scale(s, s);
  c.lineCap = 'round'; c.lineJoin = 'round';
  if (edge) for (const p of G) necroPrim(c, p, edge, grow);
  for (const p of G) necroPrim(c, p, fill, 0);
  c.restore();
}

// baixo-relevo: um fio de luz deslocado e o entalhe escuro por cima
function necroCarve(c, list, dark = NECRO_C.carve, a = 0.86) {
  const lit = rgbStr(NECRO_C.bevel, 0.55), ink = rgbStr(dark, a);
  for (const g of list) {
    const off = g.s * 0.09;
    necroGlyph(c, g.n, g.x + off, g.y + off, g.s, lit);
    necroGlyph(c, g.n, g.x, g.y, g.s, ink);
  }
}

// coluna de hieróglifos, sem repetir vizinhos e com um ankh a cada `every`
function necroColumn(seed, x, y0, y1, size, every = 5) {
  const rr = rng(seed), out = [], gap = size * 2.7;
  let last = '', i = 0;
  for (let y = y0; y > y1; y -= gap, i++) {
    let n = i % every === 0 ? 'ankh' : NECRO_GLYPH_NAMES[(rr() * NECRO_GLYPH_NAMES.length) | 0];
    if (n === last) n = n === 'sol' ? 'pena' : 'sol';
    last = n;
    out.push({ n, x, y, s: size });
  }
  return out;
}

// versão acesa de um hieróglifo: ouro opaco com contorno de tinta e halo por baixo
function necroLitSprite(name) {
  return necroSprite('lit:' + name, -1.6, -1.6, 3.2, 3.2, 44, c => {
    const g = c.createRadialGradient(0, 0, 0.1, 0, 0, 1.6);
    g.addColorStop(0, rgbStr(NECRO_C.gold, 0.95));
    g.addColorStop(0.5, rgbStr(NECRO_C.gold, 0.55));
    g.addColorStop(1, rgbStr(NECRO_C.gold, 0));
    c.fillStyle = g;
    c.fillRect(-1.6, -1.6, 3.2, 3.2);
    necroGlyph(c, name, 0, 0, 1, rgbStr([255, 222, 104]), rgbStr(NECRO_C.inkDeep), 0.24);
  });
}

// desenha os acesos da lista com a força de `heat[i]`; devolve o contexto com alpha restaurado
function necroDrawLit(ctx, list, heat, from = 0, to = list.length) {
  for (let i = from; i < to; i++) {
    const h = heat[i];
    if (h < 0.03) continue;
    const g = list[i];
    ctx.globalAlpha = Math.min(1, h);
    necroBlit(ctx, necroLitSprite(g.n), g.x, g.y, g.s * (1 + h * 0.1));
  }
  ctx.globalAlpha = 1;
}

// mancha de poeira/fumaça: um único círculo suave por cor
function necroPuffSprite(key, rgb) {
  return necroSprite('puff:' + key, -1, -1, 2, 2, 48, c => {
    const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
    g.addColorStop(0, rgbStr(rgb, 0.9));
    g.addColorStop(0.55, rgbStr(rgb, 0.46));
    g.addColorStop(1, rgbStr(rgb, 0));
    c.fillStyle = g;
    c.fillRect(-1, -1, 2, 2);
  });
}
