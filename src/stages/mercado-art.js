// Mercado Noturno: as folhas do Biombo (pintadas uma vez, coladas com paralaxe). Nada aqui depende de `time`: o que se
// move (lanternas, vapor, fogo, fogos de artifício) fica em mercado-vivo.js e mercado.js. Ficha:
// docs/cenarios-update/fichas/mercado.md. Unidades de cada folha = unidades da camada (o chão é y = 0).
'use strict';

const MKT_INK = '#1a1418';
const MKT_RED = [214, 46, 38];
const MKT_WARM = [255, 196, 120];
const MKT_HANZI = '"Kaiti SC", "STKaiti", "KaiTi", "Songti SC", "Noto Serif CJK SC", "Hiragino Mincho ProN", serif';

// posições que a parte viva precisa conhecer (unidades da camada das barracas, p = MKT_STALL_P)
const MKT_STALL_P = 0.58;
const MKT_STALLS = [
  { x: -1530, w: 360, kind: 'mascaras', awn: 'teal' },
  { x: -1093, w: 380, kind: 'macarrao', awn: 'red' },
  { x: -656, w: 360, kind: 'baozi', awn: 'saffron' },
  { x: -219, w: 380, kind: 'assados', awn: 'red' },
  { x: 218, w: 360, kind: 'frutas', awn: 'teal' },
  { x: 655, w: 350, kind: 'cha', awn: 'saffron' },
  { x: 1092, w: 380, kind: 'baozi', awn: 'red' },
  { x: 1529, w: 360, kind: 'macarrao', awn: 'teal' },
];
const MKT_AWN = {
  red: [[190, 52, 44], [238, 226, 204]],
  teal: [[46, 120, 124], [226, 232, 214]],
  saffron: [[226, 160, 52], [246, 232, 196]],
};
const MKT_AWN_TOP = -300, MKT_AWN_LOW = -246, MKT_COUNTER = -96;

// ---------- pincéis comuns ----------
function mktStroke(c, w, color) { c.strokeStyle = color || MKT_INK; c.lineWidth = w; c.lineJoin = 'round'; c.lineCap = 'round'; }

function mktVText(c, txt, x, y, size, fill) {
  c.font = `${size}px ${MKT_HANZI}`;
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = fill;
  [...txt].forEach((ch, i) => c.fillText(ch, x, y + i * size * 1.05));
}

// lanterna de papel: corpo em gomos, tampas escuras com friso dourado e pendão; lit = miolo aceso
function mktLantern(c, x, y, rx, ry, lit, glyph) {
  const g = c.createRadialGradient(x - rx * 0.28, y - ry * 0.22, rx * 0.08, x, y, rx * 1.08);
  g.addColorStop(0, lit ? '#ffd890' : '#f0684a');
  g.addColorStop(0.45, lit ? '#f2683e' : '#d63a2c');
  g.addColorStop(1, '#8a1a18');
  c.fillStyle = g;
  c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fill();
  mktStroke(c, Math.max(0.8, rx * 0.05), 'rgba(110,18,14,0.55)');
  c.beginPath();
  for (const k of [0.38, 0.72]) { c.moveTo(x + rx * k, y); c.ellipse(x, y, rx * k, ry, 0, 0, TAU); }
  c.moveTo(x, y - ry); c.lineTo(x, y + ry);
  c.stroke();
  if (glyph && rx > 14) {
    c.font = `${(ry * 0.95) | 0}px ${MKT_HANZI}`; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillStyle = 'rgba(40,10,8,0.75)'; c.fillText(glyph, x, y + ry * 0.04);
  }
  const capW = rx * 0.95, capH = Math.max(2, ry * 0.2);
  c.fillStyle = '#2a1812';
  c.fillRect(x - capW / 2, y - ry - capH * 0.6, capW, capH); c.fillRect(x - capW / 2, y + ry - capH * 0.4, capW, capH);
  c.fillStyle = '#d9a441';
  c.fillRect(x - capW / 2, y - ry + capH * 0.25, capW, Math.max(1, capH * 0.25)); c.fillRect(x - capW / 2, y + ry - capH * 0.55, capW, Math.max(1, capH * 0.25));
  mktStroke(c, Math.max(0.8, rx * 0.07));
  c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.stroke();
  // pendão
  c.strokeStyle = '#c8282a'; c.lineWidth = Math.max(1, rx * 0.12);
  c.beginPath(); c.moveTo(x, y + ry + capH * 0.6);
  c.lineTo(x, y + ry + ry * 0.95); c.stroke();
}

// fio com lanternas em catenária, calculado uma vez: a folha pinta e a parte viva acende nos mesmos pontos
function mktBuildGarland(x0, x1, y, sag, step, rx, seed) {
  const rr = rng(seed), lamps = [];
  for (let x = x0 + step * 0.5; x < x1; x += step) {
    const u = (x - x0) / (x1 - x0), cy = y + 4 * sag * u * (1 - u), len = rx * (1.2 + rr() * 0.9), k = 0.85 + rr() * 0.3;
    lamps.push({ x, cy, len, r: rx * k, y: cy + len + rx * 0.85 * k });
  }
  return { x0, x1, y, sag, lamps };
}

function mktGarland(c, G, lit) {
  mktStroke(c, 2.2, 'rgba(26,18,22,0.85)');
  c.beginPath(); c.moveTo(G.x0, G.y);
  c.quadraticCurveTo((G.x0 + G.x1) / 2, G.y + G.sag * 2, G.x1, G.y); c.stroke();
  for (const L of G.lamps) {
    mktStroke(c, 1.4, 'rgba(26,18,22,0.8)');
    c.beginPath(); c.moveTo(L.x, L.cy); c.lineTo(L.x, L.cy + L.len); c.stroke();
    mktLantern(c, L.x, L.y, L.r, L.r * 0.85, lit, null);
  }
}

// ---------- p 0.03: cidade ao longe, lua crescente ----------
function mktPaintFar(c) {
  const g = c.createLinearGradient(0, -900, 0, 30);
  g.addColorStop(0, 'rgb(44,30,62)'); g.addColorStop(0.6, 'rgb(76,46,84)'); g.addColorStop(1, 'rgb(150,82,92)');
  // lua crescente: disco claro recortado por outro disco
  c.fillStyle = 'rgb(252,238,206)';
  c.beginPath(); c.arc(760, -640, 46, 0, TAU); c.fill();
  c.save(); c.globalCompositeOperation = 'destination-out';
  c.beginPath(); c.arc(782, -654, 42, 0, TAU); c.fill(); c.restore();
  c.fillStyle = g;
  const rr = rng(311);
  for (let x = -2500; x < 2500;) {
    const w = 110 + rr() * 220, h = 140 + rr() * 260;
    c.fillRect(x, -h, w + 4, h + 30);
    roof(c, x + w / 2, -h, w + 40, 34 + rr() * 20, 10); c.fill();
    x += w;
  }
  // torre do tambor (esquerda) e pagode (direita)
  c.fillRect(-1640, -330, 520, 360);
  roof(c, -1380, -330, 640, 80, 26); c.fill();
  c.fillRect(-1560, -470, 360, 150);
  roof(c, -1380, -470, 470, 70, 22); c.fill();
  drawPagoda(c, 1180, -40, 2.2, g, null);
  // janelinhas acesas e o clarão da feira por baixo
  c.fillStyle = 'rgba(255,190,110,0.55)';
  for (let i = 0; i < 80; i++) c.fillRect(-2400 + rr() * 4800, -60 - rr() * 260, 5, 7);
  c.fillStyle = 'rgba(40,20,40,0.55)';
  c.beginPath(); c.arc(-1380, -200, 46, Math.PI, 0); c.lineTo(-1334, 30); c.lineTo(-1426, 30); c.closePath(); c.fill();
}

// ---------- p 0.14: telhados com caixas d'água e fios de lanterninhas ----------
function mktPaintRoofs(c) {
  const rr = rng(733), body = c.createLinearGradient(0, -640, 0, 20);
  body.addColorStop(0, 'rgb(58,36,66)'); body.addColorStop(0.7, 'rgb(96,54,76)'); body.addColorStop(1, 'rgb(150,84,88)');
  const spans = [];
  for (let x = -2200; x < 2200;) {
    const w = 180 + rr() * 200, top = -300 - rr() * 280;
    c.fillStyle = body;
    c.fillRect(x, top, w, -top + 30);
    roof(c, x + w / 2, top, w + 60, 46 + rr() * 26, 16); c.fill();
    if (rr() < 0.35) { c.fillRect(x + w * 0.2, top - 120, 40, 90); c.fillRect(x + w * 0.2 - 10, top - 126, 60, 14); }
    // janelas com treliça (algumas acesas)
    for (let fy = top + 40; fy < -40; fy += 70) for (let fx = x + 26; fx < x + w - 40; fx += 64) {
      const lit = rr() < 0.42;
      c.fillStyle = lit ? 'rgba(255,196,118,0.82)' : 'rgba(30,18,34,0.5)';
      c.fillRect(fx, fy, 30, 36);
      if (lit) { c.fillStyle = 'rgba(120,60,40,0.6)'; c.fillRect(fx + 14, fy, 2, 36); c.fillRect(fx, fy + 17, 30, 2); }
    }
    spans.push([x + w / 2, top - 30]);
    x += w + 10;
  }
  for (let i = 0; i + 1 < spans.length; i += 2) {
    const [ax, ay] = spans[i], [bx, by] = spans[i + 1];
    mktStroke(c, 1.6, 'rgba(30,16,30,0.8)');
    c.beginPath(); c.moveTo(ax, ay); c.quadraticCurveTo((ax + bx) / 2, Math.max(ay, by) + 60, bx, by); c.stroke();
    for (let u = 0.12; u < 0.95; u += 0.14) {
      const x = lerp(ax, bx, u), y = lerp(ay, by, u) + 4 * 30 * u * (1 - u) + 4;
      c.fillStyle = 'rgb(236,78,56)'; c.beginPath(); c.ellipse(x, y + 8, 7, 6, 0, 0, TAU); c.fill();
    }
  }
}

// ---------- p 0.30: sobrados de madeira com sacadas e placas ----------
const MKT_SIGNS = ['麵館', '茶', '藥鋪', '酒', '當', '燒臘', '糖', '夜市', '包子', '福'];

function mktHouse(c, x, w, top, rr, i) {
  const wood = c.createLinearGradient(0, top, 0, 0);
  wood.addColorStop(0, 'rgb(96,52,46)'); wood.addColorStop(1, 'rgb(132,74,56)');
  c.fillStyle = wood; c.fillRect(x, top, w, -top + 20);
  mktStroke(c, 3); c.strokeRect(x, top, w, -top + 20);
  // térreo: loja aberta com luz quente
  const shop = c.createLinearGradient(0, -230, 0, 0);
  shop.addColorStop(0, 'rgb(255,206,140)'); shop.addColorStop(1, 'rgb(236,150,92)');
  c.fillStyle = shop; c.fillRect(x + 18, -230, w - 36, 230);
  // sacada do andar de cima
  const by = -250;
  c.fillStyle = 'rgb(70,38,34)'; c.fillRect(x - 8, by - 10, w + 16, 16);
  mktStroke(c, 2.2);
  c.beginPath(); c.moveTo(x - 8, by - 60); c.lineTo(x + w + 8, by - 60);
  for (let bx = x; bx <= x + w; bx += 22) { c.moveTo(bx, by - 60); c.lineTo(bx, by - 8); }
  c.stroke();
  // janelas de papel com treliça
  const wy = top + 44, wh = clamp(-322 - wy, 56, 112);
  for (let fx = x + 30; fx + 70 <= x + w - 10; fx += 96) {
    const lit = rr() < 0.7;
    c.fillStyle = lit ? 'rgb(255,214,150)' : 'rgb(70,40,40)';
    c.fillRect(fx, wy, 70, wh);
    mktStroke(c, 2, lit ? 'rgba(110,52,36,0.8)' : MKT_INK);
    c.beginPath();
    for (let k = 1; k < 4; k++) { c.moveTo(fx + k * 17.5, wy); c.lineTo(fx + k * 17.5, wy + wh); }
    for (let k = 1; k * 22 < wh; k++) { c.moveTo(fx, wy + k * 22); c.lineTo(fx + 70, wy + k * 22); }
    c.stroke();
    mktStroke(c, 3); c.strokeRect(fx, wy, 70, wh);
  }
  // telhado do sobrado
  c.fillStyle = 'rgb(52,38,50)';
  roof(c, x + w / 2, top, w + 80, 56, 22); c.fill();
  mktStroke(c, 3); roof(c, x + w / 2, top, w + 80, 56, 22); c.stroke();
  // placa vertical
  const sign = MKT_SIGNS[i % MKT_SIGNS.length], red = i % 3 === 0;
  const sx = x + (i % 2 ? w - 34 : 34), sh = sign.length * 56 + 24;
  c.fillStyle = red ? 'rgb(170,34,30)' : 'rgb(30,22,24)';
  c.fillRect(sx - 26, top + 40, 52, sh);
  mktStroke(c, 3, red ? 'rgb(232,186,90)' : 'rgb(200,150,70)'); c.strokeRect(sx - 22, top + 44, 44, sh - 8);
  mktVText(c, sign, sx, top + 40 + 38, 44, red ? 'rgb(250,222,150)' : 'rgb(238,196,104)');
}

function mktPaintHouses(c) {
  const rr = rng(4141);
  let i = 0;
  for (let x = -1950; x < 1950; i++) {
    const w = 300 + rr() * 170, top = -450 - rr() * 130;
    mktHouse(c, x, w, top, rr, i);
    // roupa no varal entre sobrados
    if (rr() < 0.5) {
      mktStroke(c, 1.4, 'rgba(26,18,22,0.8)');
      const y = top + 210 + rr() * 40;
      c.beginPath(); c.moveTo(x + w - 10, y); c.quadraticCurveTo(x + w + 40, y + 30, x + w + 90, y); c.stroke();
      for (let k = 0; k < 3; k++) {
        c.fillStyle = ['rgb(200,70,60)', 'rgb(230,214,180)', 'rgb(70,110,130)'][k];
        c.fillRect(x + w + 4 + k * 26, y + 8 + k * 3, 20, 34 - k * 4);
      }
    }
    x += w + 40;
  }
}

// ---------- p 0.42: varais de lanternas ao fundo ----------
const MKT_FAR_GARLANDS = [[-1750, -250, -600, 50, 11], [-450, 1050, -640, 60, 12], [900, 1750, -580, 40, 13], [-1750, 1750, -500, 90, 14]]
  .map(([x0, x1, y, sag, seed]) => mktBuildGarland(x0, x1, y, sag, 125, 17, seed));

function mktPaintFarGarlands(c) {
  for (const G of MKT_FAR_GARLANDS) mktGarland(c, G, true);
}

// ---------- p 0.58: barracas ----------
function mktAwning(c, x, w, col) {
  const [a, b] = MKT_AWN[col], n = Math.round(w / 40), sw = (w + 40) / n;
  for (let k = 0; k < n; k++) {
    c.fillStyle = rgbStr(k % 2 ? b : a);
    const x0 = x - w / 2 - 20 + k * sw;
    c.beginPath(); c.moveTo(x0 + 6, MKT_AWN_TOP); c.lineTo(x0 + sw + 6, MKT_AWN_TOP); c.lineTo(x0 + sw, MKT_AWN_LOW); c.lineTo(x0, MKT_AWN_LOW); c.closePath(); c.fill();
    // franja em vieira
    c.beginPath(); c.arc(x0 + sw / 2, MKT_AWN_LOW, sw / 2, 0, Math.PI); c.fill();
  }
  mktStroke(c, 3);
  c.beginPath(); c.moveTo(x - w / 2 - 14, MKT_AWN_TOP); c.lineTo(x + w / 2 + 26, MKT_AWN_TOP); c.lineTo(x + w / 2 + 20, MKT_AWN_LOW);
  for (let k = n - 1; k >= 0; k--) { const x0 = x - w / 2 - 20 + k * sw; c.arc(x0 + sw / 2, MKT_AWN_LOW, sw / 2, 0, Math.PI); }
  c.closePath(); c.stroke();
}

function mktStallFrame(c, S) {
  const { x, w } = S;
  // fundo aceso (claro: os lutadores passam na frente) e postes de bambu
  const back = c.createLinearGradient(0, MKT_AWN_LOW, 0, 0);
  back.addColorStop(0, 'rgb(255,226,170)'); back.addColorStop(1, 'rgb(250,196,128)');
  c.fillStyle = back; c.fillRect(x - w / 2, MKT_AWN_LOW, w, -MKT_AWN_LOW);
  c.fillStyle = 'rgb(196,170,96)';
  for (const px of [x - w / 2 - 6, x + w / 2 - 6]) { c.fillRect(px, MKT_AWN_TOP, 12, -MKT_AWN_TOP); mktStroke(c, 2.4); c.strokeRect(px, MKT_AWN_TOP, 12, -MKT_AWN_TOP); }
  mktStroke(c, 1.6, 'rgba(90,70,30,0.7)');
  c.beginPath();
  for (const px of [x - w / 2, x + w / 2]) for (let y = -40; y > MKT_AWN_TOP; y -= 56) { c.moveTo(px - 6, y); c.lineTo(px + 6, y); }
  c.stroke();
}

function mktCounter(c, S, tone) {
  const { x, w } = S, top = MKT_COUNTER;
  c.fillStyle = tone || 'rgb(150,88,56)'; c.fillRect(x - w / 2 + 8, top, w - 16, -top);
  c.fillStyle = 'rgb(110,60,40)'; c.fillRect(x - w / 2 + 2, top - 10, w - 4, 12);
  mktStroke(c, 3); c.strokeRect(x - w / 2 + 8, top, w - 16, -top); c.strokeRect(x - w / 2 + 2, top - 10, w - 4, 12);
  // pano na frente com o nome da barraca
  c.fillStyle = 'rgb(236,226,200)'; c.fillRect(x - 70, top + 12, 140, 62);
  mktStroke(c, 2); c.strokeRect(x - 70, top + 12, 140, 62);
}

function mktLabel(c, S, txt, color) {
  c.font = `46px ${MKT_HANZI}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = color || 'rgb(170,30,28)';
  c.fillText(txt, S.x, MKT_COUNTER + 44);
}

function mktSteamers(c, x, y, n) {
  for (let k = 0; k < n; k++) {
    const yy = y - k * 26;
    c.fillStyle = k % 2 ? 'rgb(214,182,110)' : 'rgb(226,196,124)';
    c.fillRect(x - 46, yy - 26, 92, 26);
    mktStroke(c, 2.4); c.strokeRect(x - 46, yy - 26, 92, 26);
    mktStroke(c, 1.2, 'rgba(110,80,30,0.7)');
    c.beginPath(); for (let s = -36; s <= 36; s += 12) { c.moveTo(x + s, yy - 24); c.lineTo(x + s, yy - 2); } c.stroke();
  }
  c.fillStyle = 'rgb(206,170,96)';
  c.beginPath(); c.ellipse(x, y - n * 26, 50, 12, 0, Math.PI, 0); c.fill();
  mktStroke(c, 2.4); c.stroke();
}

// pato laqueado pendurado pelo pescoço no gancho: cabeça e bico no alto, corpo largo e brilhante embaixo
function mktDuck(c, x, y, s) {
  mktStroke(c, 2); c.beginPath(); c.moveTo(x, y - 30 * s); c.lineTo(x, y - 18 * s); c.arc(x - 4 * s, y - 18 * s, 4 * s, 0, Math.PI); c.stroke();
  c.fillStyle = 'rgb(122,46,20)';
  c.beginPath(); c.ellipse(x - 2 * s, y - 8 * s, 6 * s, 8 * s, 0.2, 0, TAU); c.fill(); mktStroke(c, 1.6); c.stroke();
  c.fillStyle = 'rgb(60,30,20)'; c.beginPath(); c.moveTo(x - 7 * s, y - 2 * s); c.lineTo(x - 3 * s, y + 8 * s); c.lineTo(x + 1 * s, y); c.closePath(); c.fill();
  c.strokeStyle = 'rgb(140,56,22)'; c.lineWidth = 6 * s; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 4 * s, y + 10 * s, x + 1 * s, y + 20 * s); c.stroke();
  const g = c.createLinearGradient(x - 22 * s, 0, x + 22 * s, 0);
  g.addColorStop(0, 'rgb(128,44,18)'); g.addColorStop(0.4, 'rgb(206,98,36)'); g.addColorStop(0.65, 'rgb(178,74,28)'); g.addColorStop(1, 'rgb(104,36,16)');
  c.fillStyle = g;
  c.beginPath(); c.moveTo(x, y + 16 * s);
  c.bezierCurveTo(x + 26 * s, y + 18 * s, x + 24 * s, y + 66 * s, x + 4 * s, y + 80 * s);
  c.lineTo(x - 4 * s, y + 80 * s);
  c.bezierCurveTo(x - 24 * s, y + 66 * s, x - 26 * s, y + 18 * s, x, y + 16 * s); c.fill();
  mktStroke(c, 2); c.stroke();
  mktStroke(c, 1.4, 'rgba(70,24,10,0.7)');
  c.beginPath(); c.moveTo(x - 14 * s, y + 30 * s); c.quadraticCurveTo(x - 18 * s, y + 52 * s, x - 8 * s, y + 70 * s);
  c.moveTo(x + 14 * s, y + 30 * s); c.quadraticCurveTo(x + 18 * s, y + 52 * s, x + 8 * s, y + 70 * s); c.stroke();
  c.fillStyle = 'rgba(255,226,160,0.75)'; c.beginPath(); c.ellipse(x - 7 * s, y + 34 * s, 3 * s, 11 * s, 0.15, 0, TAU); c.fill();
}

// tira de char siu (porco laqueado): vermelho escuro com a borda queimada
function mktCharSiu(c, x, y, s) {
  mktStroke(c, 1.8); c.beginPath(); c.moveTo(x, y - 30 * s); c.lineTo(x, y - 4 * s); c.stroke();
  c.fillStyle = 'rgb(176,40,34)';
  c.beginPath(); c.moveTo(x - 6 * s, y - 4 * s); c.lineTo(x + 7 * s, y - 2 * s); c.lineTo(x + 5 * s, y + 52 * s); c.lineTo(x - 7 * s, y + 50 * s); c.closePath(); c.fill();
  mktStroke(c, 1.8); c.stroke();
  c.fillStyle = 'rgba(60,14,12,0.7)'; c.fillRect(x - 7 * s, y + 40 * s, 12 * s, 10 * s);
}

function mktOrangeCrate(c, x, y, w) {
  c.fillStyle = 'rgb(196,150,90)'; c.fillRect(x - w / 2, y - 40, w, 40);
  mktStroke(c, 2.4); c.strokeRect(x - w / 2, y - 40, w, 40);
  mktStroke(c, 1.4, 'rgba(90,60,30,0.7)'); c.beginPath(); c.moveTo(x - w / 2, y - 20); c.lineTo(x + w / 2, y - 20); c.stroke();
  for (let k = 0; k < Math.floor(w / 18); k++) {
    const ox = x - w / 2 + 10 + k * 18, oy = y - 46 - (k % 2) * 6;
    c.fillStyle = k % 4 === 3 ? 'rgb(236,90,120)' : 'rgb(246,148,36)';
    c.beginPath(); c.arc(ox, oy, 10, 0, TAU); c.fill(); mktStroke(c, 1.6); c.stroke();
  }
}

const MKT_STALL_GOODS = {
  baozi(c, S) {
    mktCounter(c, S, 'rgb(162,98,60)'); mktLabel(c, S, '包子');
    mktSteamers(c, S.x - S.w * 0.26, MKT_COUNTER - 10, 4); mktSteamers(c, S.x + S.w * 0.24, MKT_COUNTER - 10, 3);
  },
  assados(c, S) {
    mktStroke(c, 3); c.beginPath(); c.moveTo(S.x - S.w / 2 + 10, MKT_AWN_LOW + 14); c.lineTo(S.x + S.w / 2 - 10, MKT_AWN_LOW + 14); c.stroke();
    for (let k = 0; k < 6; k++) {
      const hx = S.x - S.w / 2 + 40 + k * (S.w - 80) / 5;
      if (k % 3 === 1) mktCharSiu(c, hx, MKT_AWN_LOW + 44, 1); else mktDuck(c, hx, MKT_AWN_LOW + 46, 0.82);
    }
    mktCounter(c, S, 'rgb(140,40,34)'); mktLabel(c, S, '燒臘');
    c.fillStyle = 'rgba(220,240,240,0.35)'; c.fillRect(S.x - S.w / 2 + 20, MKT_COUNTER - 56, S.w - 40, 46);
    mktStroke(c, 2.4); c.strokeRect(S.x - S.w / 2 + 20, MKT_COUNTER - 56, S.w - 40, 46);
  },
  frutas(c, S) {
    mktCounter(c, S, 'rgb(170,110,62)'); mktLabel(c, S, '水果', 'rgb(40,110,60)');
    mktOrangeCrate(c, S.x - S.w * 0.24, MKT_COUNTER - 10, 120); mktOrangeCrate(c, S.x + S.w * 0.22, MKT_COUNTER - 10, 110);
    mktOrangeCrate(c, S.x - S.w * 0.02, MKT_COUNTER - 50, 90);
  },
  cha(c, S) {
    mktCounter(c, S, 'rgb(96,70,50)'); mktLabel(c, S, '茶', 'rgb(40,90,70)');
    c.fillStyle = 'rgb(236,226,196)'; c.fillRect(S.x + S.w / 2 - 70, MKT_AWN_LOW + 6, 50, 150);
    mktStroke(c, 2.4); c.strokeRect(S.x + S.w / 2 - 70, MKT_AWN_LOW + 6, 50, 150);
    mktVText(c, '茗茶', S.x + S.w / 2 - 45, MKT_AWN_LOW + 46, 40, 'rgb(40,90,70)');
    for (let k = 0; k < 3; k++) {
      const tx = S.x - S.w * 0.3 + k * 60, ty = MKT_COUNTER - 10;
      c.fillStyle = ['rgb(120,60,40)', 'rgb(60,110,110)', 'rgb(170,140,90)'][k];
      c.beginPath(); c.ellipse(tx, ty - 22, 24, 22, 0, 0, TAU); c.fill(); mktStroke(c, 2.2); c.stroke();
      c.beginPath(); c.moveTo(tx + 22, ty - 26); c.lineTo(tx + 40, ty - 40); c.stroke();
    }
  },
  macarrao(c, S) {
    mktCounter(c, S, 'rgb(120,74,50)'); mktLabel(c, S, '麵');
    c.fillStyle = 'rgb(70,58,56)'; c.fillRect(S.x - S.w * 0.36, MKT_COUNTER - 48, 120, 48);
    mktStroke(c, 2.4); c.strokeRect(S.x - S.w * 0.36, MKT_COUNTER - 48, 120, 48);
    c.fillStyle = 'rgb(38,34,38)'; c.beginPath(); c.ellipse(S.x - S.w * 0.36 + 60, MKT_COUNTER - 50, 66, 20, 0, 0, Math.PI); c.fill();
    mktStroke(c, 2.4); c.stroke();
    for (let k = 0; k < 4; k++) {
      c.fillStyle = 'rgb(240,234,220)'; c.beginPath(); c.ellipse(S.x + S.w * 0.18, MKT_COUNTER - 14 - k * 12, 34, 9, 0, 0, TAU); c.fill(); mktStroke(c, 1.8); c.stroke();
    }
    mktStroke(c, 2, 'rgb(236,214,150)');
    c.beginPath(); for (let k = 0; k < 7; k++) { const nx = S.x + S.w * 0.05 + k * 12; c.moveTo(nx, MKT_AWN_LOW + 20); c.quadraticCurveTo(nx + 4, MKT_AWN_LOW + 70, nx - 2, MKT_AWN_LOW + 110); } c.stroke();
  },
  mascaras(c, S) {
    mktCounter(c, S, 'rgb(120,40,50)'); mktLabel(c, S, '糖', 'rgb(190,40,40)');
    const faces = [['rgb(236,226,214)', 'rgb(180,30,30)'], ['rgb(200,40,36)', 'rgb(30,20,20)'], ['rgb(40,90,150)', 'rgb(240,230,200)'], ['rgb(236,190,60)', 'rgb(120,30,30)']];
    for (let k = 0; k < 4; k++) {
      const fx = S.x - S.w * 0.33 + k * S.w * 0.22, fy = MKT_AWN_LOW + 60 + (k % 2) * 30, [base, mark] = faces[k];
      c.fillStyle = base; c.beginPath(); c.ellipse(fx, fy, 22, 28, 0, 0, TAU); c.fill(); mktStroke(c, 2.2); c.stroke();
      c.fillStyle = mark;
      c.beginPath(); c.ellipse(fx - 8, fy - 4, 6, 4, -0.4, 0, TAU); c.ellipse(fx + 8, fy - 4, 6, 4, 0.4, 0, TAU); c.fill();
      c.fillRect(fx - 2, fy - 24, 4, 16);
    }
    // espetos de fruta caramelada (tanghulu) num feixe de palha
    const bx = S.x + S.w * 0.32;
    c.fillStyle = 'rgb(206,170,90)'; c.fillRect(bx - 14, MKT_COUNTER - 70, 28, 70); mktStroke(c, 2.2); c.strokeRect(bx - 14, MKT_COUNTER - 70, 28, 70);
    for (let k = -2; k <= 2; k++) {
      const sx = bx + k * 12, top = MKT_COUNTER - 140 - Math.abs(k) * 6;
      mktStroke(c, 1.6, 'rgb(120,90,50)'); c.beginPath(); c.moveTo(bx + k * 3, MKT_COUNTER - 66); c.lineTo(sx, top); c.stroke();
      for (let b = 0; b < 4; b++) { c.fillStyle = 'rgb(214,30,40)'; c.beginPath(); c.arc(sx, top + 10 + b * 13, 7, 0, TAU); c.fill(); mktStroke(c, 1.4); c.stroke(); }
    }
  },
};

// multidão em contraluz atrás das barracas: cabeças e ombros claros, só sugeridos
function mktCrowd(c) {
  const rr = rng(902);
  c.fillStyle = 'rgba(150,92,82,0.42)';
  for (let i = 0; i < 70; i++) {
    const x = -1650 + rr() * 3300, h = 150 + rr() * 40;
    c.beginPath(); c.arc(x, -h, 13, 0, TAU); c.fill();
    c.beginPath(); c.moveTo(x - 26, -h + 70); c.quadraticCurveTo(x - 24, -h + 18, x, -h + 16); c.quadraticCurveTo(x + 24, -h + 18, x + 26, -h + 70); c.fill();
  }
}

function mktPaintStalls(c) {
  mktCrowd(c);
  for (const S of MKT_STALLS) {
    mktStallFrame(c, S);
    MKT_STALL_GOODS[S.kind](c, S);
    mktAwning(c, S.x, S.w, S.awn);
    // lâmpada sob o toldo
    c.fillStyle = 'rgb(255,236,190)'; c.beginPath(); c.arc(S.x, MKT_AWN_LOW + 20, 9, 0, TAU); c.fill(); mktStroke(c, 2); c.stroke();
  }
}

// vapor e luz rasante: a faixa baixa (atrás das pernas) fica clara e quente
function mktPaintHaze(c) {
  const g = c.createLinearGradient(0, -330, 0, 10);
  g.addColorStop(0, 'rgba(255,226,186,0)');
  g.addColorStop(0.45, 'rgba(255,224,182,0.22)');
  g.addColorStop(0.82, 'rgba(255,226,188,0.62)');
  g.addColorStop(1, 'rgba(252,222,184,0.78)');
  c.fillStyle = g; c.fillRect(-1650, -330, 3300, 340);
}

// ---------- p 1: rua de pedra azul molhada ----------
function mktPaintStreet(c) {
  const g = c.createLinearGradient(0, 0, 0, 420);
  g.addColorStop(0, 'rgb(176,146,130)'); g.addColorStop(0.08, 'rgb(132,106,104)');
  g.addColorStop(0.4, 'rgb(74,60,68)'); g.addColorStop(1, 'rgb(38,30,40)');
  c.fillStyle = g; c.fillRect(-1250, -4, 2500, 424);
  // meio-fio e sarjeta
  c.fillStyle = 'rgba(60,44,50,0.55)'; c.fillRect(-1250, 6, 2500, 5);
  c.fillStyle = 'rgba(255,214,160,0.35)'; c.fillRect(-1250, 2, 2500, 3);
  // lajes em perspectiva: fileiras crescem para a câmera
  const rr = rng(57);
  mktStroke(c, 1.6, 'rgba(24,18,24,0.45)');
  c.beginPath();
  let y = 14, h = 10, row = 0;
  while (y < 420) {
    c.moveTo(-1250, y); c.lineTo(1250, y);
    const w = h * 5.2, off = (row % 2) * w * 0.5 + rr() * 20;
    for (let x = -1250 - off; x < 1250; x += w * (0.8 + rr() * 0.4)) { c.moveTo(x, y); c.lineTo(x + h * 0.25 * (x / 600), y + h); }
    y += h; h *= 1.32; row++;
  }
  c.stroke();
  // brilho de molhado e reflexo quente da feira
  for (let i = 0; i < 46; i++) {
    const x = -1200 + rr() * 2400, yy = 16 + rr() * 180, w = 30 + rr() * 120;
    c.fillStyle = `rgba(255,${(190 + rr() * 40) | 0},140,${0.08 + rr() * 0.12})`;
    c.beginPath(); c.ellipse(x, yy, w, 2 + yy * 0.02, 0, 0, TAU); c.fill();
  }
  // cascas, papéis e espetos esquecidos
  for (let i = 0; i < 26; i++) {
    const x = -1200 + rr() * 2400, yy = 20 + rr() * 200, k = 0.8 + yy / 160;
    const t = rr();
    c.fillStyle = t < 0.35 ? 'rgb(236,128,40)' : t < 0.7 ? 'rgb(204,40,36)' : 'rgb(226,212,180)';
    c.beginPath(); c.ellipse(x, yy, 7 * k, 3 * k, rr() * 3, 0, TAU); c.fill();
  }
}
