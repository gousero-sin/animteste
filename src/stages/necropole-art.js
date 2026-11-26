// Necrópole Dourada: as peças de pedra em nanquim quente. Colosso meio enterrado, obelisco, colunas de lótus,
// pilono com ankhs gravados e a parede do templo. Só pintam: quem anima e quebra é necropole-ruin.js.
'use strict';

const NECRO_OB = { h: 700, shaft: 634, base: 64, top: 40, ridge: 0.6, breakY: -432, p: 0.8, x: 345 };
const NECRO_OB_GLYPHS = necroColumn(71, -7, -62, -610, 16);
const NECRO_COL_GLYPHS = [necroColumn(83, 0, -60, -330, 13, 3), necroColumn(87, 0, -60, -190, 13, 3)];
const NECRO_WALL_GLYPHS = necroColumn(97, 47, -52, -880, 19, 4);
const NECRO_COLOSSUS = { p: 0.36, x: -405, tilt: -0.13, eyes: [[-38, -263], [38, -263]] };

function necroPoly(c, pts, close = true) {
  c.beginPath();
  c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  if (close) c.closePath();
}

// perspectiva aérea: quanto mais longe, mais a pedra se mistura ao ar quente e menos disputa com os lutadores
function necroHaze(c, x, y, w, h, a, rgb = [244, 188, 132]) {
  c.globalCompositeOperation = 'source-atop';
  c.fillStyle = rgbStr(rgb, a);
  c.fillRect(x, y, w, h);
  c.globalCompositeOperation = 'source-over';
}

// dissolve a base da peça na areia (e o topo, se pedido) sem pintar nada novo
function necroFade(c, x, y, w, h, stops) {
  const g = c.createLinearGradient(0, y, 0, y + h);
  for (const [t, a] of stops) g.addColorStop(t, `rgba(0,0,0,${a})`);
  c.globalCompositeOperation = 'destination-in';
  c.fillStyle = g;
  c.fillRect(x, y, w, h);
  c.globalCompositeOperation = 'source-over';
}

// abrasão do vento: riscos curtos e manchas que tiram a cara de vetor limpo
function necroWeather(c, seed, x, y, w, h, n, dark = NECRO_C.stoneDeep) {
  const rr = rng(seed);
  c.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const px = x + rr() * w, py = y + rr() * h, len = 3 + rr() * 18, light = rr() < 0.4;
    c.strokeStyle = rgbStr(light ? NECRO_C.bevel : dark, 0.1 + rr() * 0.16);
    c.lineWidth = 0.7 + rr() * 1.3;
    c.beginPath(); c.moveTo(px, py); c.lineTo(px + (rr() - 0.5) * 5, py + len); c.stroke();
  }
}

function necroObHW(y) { return lerp(NECRO_OB.base, NECRO_OB.top, clamp(-y / NECRO_OB.shaft, 0, 1)); }

function necroObeliskFaces(c) {
  const O = NECRO_OB, B = O.base, T = O.top, S = -O.shaft;
  const side = c.createLinearGradient(0, S, 0, 0);
  side.addColorStop(0, rgbStr(NECRO_C.stoneDark)); side.addColorStop(1, rgbStr(NECRO_C.stoneDeep));
  c.fillStyle = side;
  necroPoly(c, [[B * O.ridge, 0], [B, 0], [T, S], [T * O.ridge, S]]); c.fill();
  const face = c.createLinearGradient(-B, 0, B * O.ridge, 0);
  face.addColorStop(0, rgbStr(NECRO_C.stoneLit)); face.addColorStop(1, rgbStr(NECRO_C.stone));
  c.fillStyle = face;
  necroPoly(c, [[-B, 0], [B * O.ridge, 0], [T * O.ridge, S], [-T, S]]); c.fill();
  const low = c.createLinearGradient(0, S, 0, 0);
  low.addColorStop(0.45, rgbStr(NECRO_C.stoneDeep, 0)); low.addColorStop(1, rgbStr(NECRO_C.stoneDeep, 0.34));
  c.fillStyle = low;
  necroPoly(c, [[-B, 0], [B * O.ridge, 0], [T * O.ridge, S], [-T, S]]); c.fill();
  // pirâmide do topo, folheada
  c.fillStyle = rgbStr(NECRO_C.gold);
  necroPoly(c, [[-T, S], [T * O.ridge, S], [0, -O.h]]); c.fill();
  c.fillStyle = rgbStr(NECRO_C.carmine, 0.72);
  necroPoly(c, [[T * O.ridge, S], [T, S], [0, -O.h]]); c.fill();
}

function necroPaintObelisk(c) {
  const O = NECRO_OB, B = O.base, T = O.top, S = -O.shaft;
  necroObeliskFaces(c);
  necroWeather(c, 11, -B, S, B * 1.6, -S, 220);
  c.strokeStyle = rgbStr(NECRO_C.carve, 0.55); c.lineWidth = 1.6;
  for (const y of [-38, -600]) {
    const h = necroObHW(y);
    c.beginPath(); c.moveTo(-h, y); c.lineTo(h * O.ridge, y); c.stroke();
  }
  necroCarve(c, NECRO_OB_GLYPHS);
  // cartucho em volta de três sinais
  const mid = NECRO_OB_GLYPHS[6];
  c.strokeStyle = rgbStr(NECRO_C.carve, 0.75); c.lineWidth = 2.4;
  c.beginPath(); c.ellipse(mid.x, mid.y, 25, 72, 0, 0, TAU); c.stroke();
  // arestas em traço de pincel
  c.strokeStyle = rgbStr(NECRO_C.inkDeep, 0.72); c.lineWidth = 2.6; c.lineCap = 'round';
  for (const line of [[[-B, 0], [-T, S], [0, -O.h]], [[B, 0], [T, S], [0, -O.h]], [[B * O.ridge, 0], [T * O.ridge, S], [0, -O.h]], [[-T, S], [T, S]]]) { necroPoly(c, line, false); c.stroke(); }
  necroFade(c, -B - 4, -O.h - 8, 2 * B + 8, O.h + 12, [[0, 1], [0.93, 1], [1, 0.25]]);
}

// linha de ruptura serrilhada do obelisco: separa o toco da ponta
const NECRO_OB_BREAK = (() => {
  const rr = rng(131), hw = necroObHW(NECRO_OB.breakY), out = [];
  for (let i = 0; i <= 9; i++) out.push([-hw - 6 + (i / 9) * (2 * hw + 12), NECRO_OB.breakY + (rr() - 0.5) * 34]);
  return out;
})();

function necroObeliskPart(key, upper) {
  const O = NECRO_OB;
  return necroSprite(key, -O.base - 6, -O.h - 8, 2 * O.base + 12, O.h + 14, 2, c => {
    c.save();
    const hw = O.base + 12;
    necroPoly(c, upper ? [[-hw, -O.h - 10], [hw, -O.h - 10], ...NECRO_OB_BREAK.slice().reverse()] : [...NECRO_OB_BREAK, [hw, 10], [-hw, 10]]);
    c.clip();
    necroPaintObelisk(c);
    c.restore();
    c.strokeStyle = rgbStr(NECRO_C.inkDeep, 0.8); c.lineWidth = 2;
    necroPoly(c, NECRO_OB_BREAK, false); c.stroke();
  });
}

// ---------- colosso: cabeça e ombros de um faraó afundados na duna ----------
function necroNemes(c) {
  const out = [[-70, -432], [0, -446], [70, -432], [150, -340], [212, -262], [196, -214], [128, -190], [136, -66], [78, -40], [-78, -40], [-136, -66], [-128, -190], [-196, -214], [-212, -262], [-150, -340]];
  const g = c.createLinearGradient(-212, 0, 212, 0);
  g.addColorStop(0, rgbStr(NECRO_C.stoneLit)); g.addColorStop(0.55, rgbStr(NECRO_C.stone)); g.addColorStop(1, rgbStr(NECRO_C.stoneDark));
  c.fillStyle = g;
  necroPoly(c, out); c.fill();
  c.lineCap = 'round';
  for (let i = -9; i <= 9; i++) {
    if (i === 0) continue;
    const t = i / 9;
    c.strokeStyle = rgbStr(i % 2 ? NECRO_C.carve : NECRO_C.lapis, i % 2 ? 0.46 : 0.26);
    c.lineWidth = i % 2 ? 2.4 : 6;
    c.beginPath(); c.moveTo(t * 66, -438 + Math.abs(t) * 6);
    c.quadraticCurveTo(t * 150, -370 + Math.abs(t) * 30, t * 205, -258 + (1 - Math.abs(t)) * 60);
    c.stroke();
  }
  // caídas laterais listradas
  for (const s of [-1, 1]) for (let y = -176; y < -50; y += 15) {
    c.strokeStyle = rgbStr(NECRO_C.carve, 0.5); c.lineWidth = 3;
    c.beginPath(); c.moveTo(s * 86, y); c.lineTo(s * 132, y + 5); c.stroke();
  }
  c.strokeStyle = rgbStr(NECRO_C.inkDeep, 0.7); c.lineWidth = 3;
  necroPoly(c, out); c.stroke();
}

function necroColossusFace(c) {
  const face = [[-88, -352], [0, -368], [88, -352], [94, -272], [76, -196], [34, -150], [-34, -150], [-76, -196], [-94, -272]];
  const g = c.createLinearGradient(-94, 0, 94, 0);
  g.addColorStop(0, rgbStr(NECRO_C.stoneLit)); g.addColorStop(0.52, rgbStr(NECRO_C.stoneLit)); g.addColorStop(0.58, rgbStr(NECRO_C.stone)); g.addColorStop(1, rgbStr(NECRO_C.stoneDark));
  c.fillStyle = g;
  necroPoly(c, face); c.fill();
  c.fillStyle = rgbStr(NECRO_C.sandDeep, 0.72);
  necroPoly(c, [[-92, -352], [0, -372], [92, -352], [90, -326], [0, -342], [-90, -326]]); c.fill();
  // barba cerimonial, quebrada na ponta
  c.fillStyle = rgbStr(NECRO_C.stone);
  necroPoly(c, [[-22, -152], [22, -152], [17, -82], [6, -92], [-4, -74], [-16, -86]]); c.fill();
  c.strokeStyle = rgbStr(NECRO_C.carve, 0.6); c.lineWidth = 2;
  for (let y = -142; y < -92; y += 11) { c.beginPath(); c.moveTo(-19, y); c.lineTo(19, y + 3); c.stroke(); }
  c.strokeStyle = rgbStr(NECRO_C.inkDeep, 0.72); c.lineWidth = 3;
  necroPoly(c, face); c.stroke();
}

function necroColossusEye(c, s) {
  // órbita funda em aguada, pálpebra pesada e íris pequena: pedra, não desenho animado
  c.fillStyle = rgbStr(NECRO_C.stoneDeep, 0.46);
  necroPoly(c, [[s * 10, -272], [s * 34, -292], [s * 72, -286], [s * 92, -262], [s * 66, -246], [s * 26, -246]]); c.fill();
  c.fillStyle = rgbStr(NECRO_C.stone, 0.92);
  necroPoly(c, [[s * 18, -262], [s * 38, -273], [s * 64, -266], [s * 78, -258], [s * 56, -251], [s * 32, -251]]); c.fill();
  c.fillStyle = rgbStr(NECRO_C.inkDeep, 0.88);
  c.beginPath(); c.ellipse(s * 40, -263, 8, 9.5, 0, 0, TAU); c.fill();
  c.strokeStyle = rgbStr(NECRO_C.inkDeep, 0.82); c.lineWidth = 4;
  c.beginPath(); c.moveTo(s * 14, -262); c.quadraticCurveTo(s * 38, -282, s * 66, -268); c.lineTo(s * 94, -260); c.stroke();
  c.strokeStyle = rgbStr(NECRO_C.carve, 0.6); c.lineWidth = 2.2;
  c.beginPath(); c.moveTo(s * 20, -252); c.quadraticCurveTo(s * 42, -246, s * 72, -254); c.stroke();
  c.strokeStyle = rgbStr(NECRO_C.carve, 0.7); c.lineWidth = 5;
  c.beginPath(); c.moveTo(s * 10, -296); c.quadraticCurveTo(s * 46, -310, s * 84, -288); c.stroke();
}

function necroColossusFeatures(c) {
  c.lineCap = 'round'; c.lineJoin = 'round';
  necroColossusEye(c, -1);
  necroColossusEye(c, 1);
  // lado da sombra e bochechas em aguada
  c.fillStyle = rgbStr(NECRO_C.stoneDeep, 0.26);
  necroPoly(c, [[8, -340], [90, -344], [92, -272], [74, -198], [34, -152], [6, -152], [20, -220]]); c.fill();
  // nariz largo, com a ponta arrancada como a da Esfinge
  c.fillStyle = rgbStr(NECRO_C.stoneDeep, 0.5);
  necroPoly(c, [[6, -284], [24, -220], [14, -210], [2, -214]]); c.fill();
  const nose = [[-22, -232], [-13, -238], [-9, -250], [3, -243], [10, -249], [15, -233], [24, -224], [15, -218], [9, -208], [-2, -214], [-12, -208], [-19, -218]];
  c.fillStyle = rgbStr(NECRO_C.stoneDark, 0.62);
  necroPoly(c, nose); c.fill();
  c.strokeStyle = rgbStr(NECRO_C.inkDeep, 0.5); c.lineWidth = 2;
  necroPoly(c, nose); c.stroke();
  // lábios cheios, com a sombra embaixo
  c.fillStyle = rgbStr(NECRO_C.stoneDark, 0.8);
  necroPoly(c, [[-36, -190], [-12, -198], [0, -194], [12, -198], [36, -190], [14, -184], [-14, -184]]); c.fill();
  c.fillStyle = rgbStr(NECRO_C.stoneDeep, 0.5);
  necroPoly(c, [[-26, -182], [26, -182], [12, -170], [-12, -170]]); c.fill();
  c.strokeStyle = rgbStr(NECRO_C.inkDeep, 0.72); c.lineWidth = 2.6;
  c.beginPath(); c.moveTo(-36, -190); c.quadraticCurveTo(0, -182, 36, -190); c.stroke();
  // uraeus quebrado, da cor da pedra
  c.fillStyle = rgbStr(NECRO_C.stoneDark);
  necroPoly(c, [[-11, -350], [11, -350], [9, -384], [2, -378], [-4, -392], [-9, -380]]); c.fill();
  c.strokeStyle = rgbStr(NECRO_C.inkDeep, 0.78); c.lineWidth = 2.4;
  necroPoly(c, [[-11, -350], [11, -350], [9, -384], [2, -378], [-4, -392], [-9, -380]]); c.stroke();
}

// a erosão morde a silhueta: lascas que deixam ver o céu
function necroColossusErosion(c) {
  c.globalCompositeOperation = 'destination-out';
  c.fillStyle = '#000';
  necroPoly(c, [[150, -350], [224, -300], [224, -222], [180, -248], [158, -286], [134, -312]]); c.fill();
  necroPoly(c, [[-40, -460], [24, -460], [14, -432], [-14, -424], [-30, -436]]); c.fill();
  necroPoly(c, [[-224, -240], [-188, -256], [-170, -216], [-196, -196], [-224, -200]]); c.fill();
  c.globalCompositeOperation = 'source-over';
  c.strokeStyle = rgbStr(NECRO_C.inkDeep, 0.6); c.lineWidth = 2.2;
  for (const crack of [[[148, -338], [116, -310], [122, -270], [96, -238]], [[-168, -222], [-132, -232], [-120, -200]], [[62, -196], [84, -160], [70, -116], [92, -70]]]) { necroPoly(c, crack, false); c.stroke(); }
}

function necroPaintColossus(c) {
  const sh = c.createLinearGradient(-330, 0, 330, 0);
  sh.addColorStop(0, rgbStr(NECRO_C.stoneLit)); sh.addColorStop(0.5, rgbStr(NECRO_C.stone)); sh.addColorStop(1, rgbStr(NECRO_C.stoneDark));
  c.fillStyle = sh;
  necroPoly(c, [[-330, 20], [-316, -70], [-226, -128], [-120, -150], [120, -150], [226, -128], [316, -70], [330, 20]]); c.fill();
  c.strokeStyle = rgbStr(NECRO_C.inkDeep, 0.66); c.lineWidth = 3;
  necroPoly(c, [[-330, 20], [-316, -70], [-226, -128], [-120, -150], [120, -150], [226, -128], [316, -70], [330, 20]], false); c.stroke();
  // colar largo: faixas de lápis e ouro no peito
  for (let k = 0; k < 4; k++) {
    c.strokeStyle = rgbStr(k % 2 ? NECRO_C.stoneLit : NECRO_C.lapis, 0.26); c.lineWidth = 7;
    c.beginPath(); c.moveTo(-240 + k * 4, -112 + k * 18); c.quadraticCurveTo(0, -30 + k * 20, 240 - k * 4, -112 + k * 18); c.stroke();
  }
  necroNemes(c);
  necroColossusFace(c);
  necroColossusFeatures(c);
  necroWeather(c, 31, -320, -440, 640, 450, 340);
  necroColossusErosion(c);
  necroHaze(c, -340, -470, 680, 500, 0.3);
  necroFade(c, -340, -470, 680, 500, [[0, 1], [0.86, 1], [1, 0.3]]);
}

function necroDrawColossus(ctx) {
  const C = NECRO_COLOSSUS;
  const S = necroSprite('colosso', -420, -560, 830, 610, 1.5, c => { c.rotate(C.tilt); necroPaintColossus(c); });
  necroBlit(ctx, S, C.x, -26);
}

// no eclipse o colosso abre os olhos
function necroColossusEyes(ctx, ember) {
  const halo = necroPuffSprite('ouro', NECRO_C.gold);
  for (const [x, y] of NECRO_COLOSSUS.eyes) {
    ctx.globalAlpha = ember * 0.7;
    necroBlit(ctx, halo, x, y, 58 * (0.8 + ember * 0.4));
    ctx.globalAlpha = ember;
    ctx.fillStyle = rgbStr(NECRO_C.goldHot);
    necroPoly(ctx, [[x - 26, y + 1], [x, y - 11], [x + 26, y + 1], [x, y + 9]]); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

// ---------- coluna de lótus ----------
function necroPaintColumn(c, h, broken, glyphs) {
  const W = 34, g = c.createLinearGradient(-W, 0, W, 0);
  g.addColorStop(0, rgbStr(NECRO_C.stoneLit)); g.addColorStop(0.62, rgbStr(NECRO_C.stone)); g.addColorStop(1, rgbStr(NECRO_C.stoneDeep));
  c.fillStyle = g;
  if (broken) necroPoly(c, [[-W, 0], [W, 0], [W - 2, -h + 26], [12, -h + 6], [-8, -h + 34], [-22, -h - 6], [-W + 2, -h + 16]]);
  else necroPoly(c, [[-W, 0], [W, 0], [W - 4, -h], [-W + 4, -h]]);
  c.fill();
  c.lineCap = 'round';
  for (let k = -2; k <= 2; k++) {
    c.strokeStyle = rgbStr(NECRO_C.carve, 0.22); c.lineWidth = 1.6;
    c.beginPath(); c.moveTo(k * 13, -12); c.lineTo(k * 12, -h + (broken ? 40 : 2)); c.stroke();
  }
  for (const y of [-26, -h + (broken ? 62 : 40)]) { c.strokeStyle = rgbStr(NECRO_C.carve, 0.6); c.lineWidth = 2.5; c.beginPath(); c.moveTo(-W, y); c.lineTo(W, y); c.stroke(); }
  necroCarve(c, glyphs, NECRO_C.carve, 0.8);
  if (!broken) necroColumnCapital(c, h);
  necroWeather(c, 41 + h, -W, -h, 2 * W, h, 60);
  c.strokeStyle = rgbStr(NECRO_C.inkDeep, 0.66); c.lineWidth = 2.4;
  c.beginPath(); c.moveTo(-W, 0); c.lineTo(-W + 4, -h + (broken ? 18 : 0)); c.moveTo(W, 0); c.lineTo(W - 4, -h + (broken ? 26 : 0)); c.stroke();
}

function necroColumnCapital(c, h) {
  const top = [[-30, -h], [30, -h], [66, -h - 60], [46, -h - 70], [24, -h - 56], [0, -h - 72], [-24, -h - 56], [-46, -h - 70], [-66, -h - 60]];
  const g = c.createLinearGradient(-66, 0, 66, 0);
  g.addColorStop(0, rgbStr(NECRO_C.stoneLit)); g.addColorStop(1, rgbStr(NECRO_C.stoneDark));
  c.fillStyle = g;
  necroPoly(c, top); c.fill();
  c.fillStyle = rgbStr(NECRO_C.lapis, 0.45);
  for (const s of [-1, 0, 1]) { necroPoly(c, [[s * 24 - 8, -h - 4], [s * 24 + 8, -h - 4], [s * 38, -h - 52], [s * 28, -h - 58]]); c.fill(); }
  c.strokeStyle = rgbStr(NECRO_C.inkDeep, 0.7); c.lineWidth = 2.4;
  necroPoly(c, top); c.stroke();
}

function necroColumnSprite(i) {
  const h = i === 0 ? 372 : 214, broken = i === 1;
  return necroSprite('coluna' + i, -72, -h - 84, 144, h + 92, 1.9, c => {
    necroPaintColumn(c, h, broken, NECRO_COL_GLYPHS[i]);
    necroHaze(c, -72, -h - 84, 144, h + 92, 0.14);
    necroFade(c, -72, -h - 84, 144, h + 92, [[0, 1], [0.92, 1], [1, 0.2]]);
  });
}

// ---------- pilono do templo, com ankhs gravados ----------
function necroPylonTower(c, s) {
  const x0 = s * 120, x1 = s * 400, tx0 = s * 146, tx1 = s * 362, top = -430;
  const g = c.createLinearGradient(Math.min(x0, x1), 0, Math.max(x0, x1), 0);
  g.addColorStop(0, rgbStr(s < 0 ? NECRO_C.stoneDark : NECRO_C.stoneLit));
  g.addColorStop(1, rgbStr(s < 0 ? NECRO_C.stoneLit : NECRO_C.stoneDark));
  c.fillStyle = g;
  necroPoly(c, [[x0, 10], [x1, 10], [tx1, top], [tx0, top]]); c.fill();
  c.fillStyle = rgbStr(NECRO_C.stoneDeep, 0.9);
  necroPoly(c, [[tx0 - s * 8, top], [tx1 + s * 8, top], [tx1 + s * 12, top - 24], [tx0 - s * 12, top - 24]]); c.fill();
  c.strokeStyle = rgbStr(NECRO_C.carve, 0.26); c.lineWidth = 1.6;
  for (let y = -30; y > top; y -= 34) { c.beginPath(); c.moveTo(lerp(x0, tx0, -y / 430), y); c.lineTo(lerp(x1, tx1, -y / 430), y); c.stroke(); }
  necroGlyph(c, 'ankh', s * 256, -255, 92, rgbStr(NECRO_C.bevel, 0.5));
  necroGlyph(c, 'ankh', s * 252, -259, 92, rgbStr(NECRO_C.carve, 0.74));
  for (const x of [196, 316]) necroCarve(c, necroColumn(x + (s > 0 ? 1 : 2), s * x, -46, -150, 12, 3), NECRO_C.carve, 0.66);
  c.strokeStyle = rgbStr(NECRO_C.inkDeep, 0.6); c.lineWidth = 2.6;
  necroPoly(c, [[x0, 10], [tx0, top], [tx1, top], [x1, 10]], false); c.stroke();
}

function necroPaintPylon(c) {
  necroPylonTower(c, -1);
  necroPylonTower(c, 1);
  const g = c.createLinearGradient(0, -310, 0, 10);
  g.addColorStop(0, rgbStr(NECRO_C.stoneDeep, 0.95)); g.addColorStop(1, rgbStr(NECRO_C.stoneDeep, 0.2));
  c.fillStyle = g;
  c.fillRect(-122, -310, 244, 320);
  c.fillStyle = rgbStr(NECRO_C.stone);
  c.fillRect(-138, -344, 276, 62);
  // disco alado na verga
  c.fillStyle = rgbStr(NECRO_C.gold, 0.9);
  c.beginPath(); c.arc(0, -314, 18, 0, TAU); c.fill();
  c.strokeStyle = rgbStr(NECRO_C.carmine, 0.8); c.lineWidth = 2.4; c.stroke();
  for (const s of [-1, 1]) {
    c.fillStyle = rgbStr(NECRO_C.lapis, 0.66);
    necroPoly(c, [[s * 20, -324], [s * 118, -334], [s * 104, -316], [s * 64, -304], [s * 20, -304]]); c.fill();
  }
  c.strokeStyle = rgbStr(NECRO_C.inkDeep, 0.6); c.lineWidth = 2.4;
  c.strokeRect(-138, -344, 276, 62);
  necroWeather(c, 51, -400, -430, 800, 430, 260);
  necroHaze(c, -420, -470, 840, 490, 0.46);
  necroFade(c, -420, -470, 840, 490, [[0, 1], [0.78, 1], [0.97, 0.12], [1, 0]]);
}

// ---------- parede: só cerca de 84 unidades ficam à vista, com a câmera encostada ----------
function necroPaintWall(c) {
  const g = c.createLinearGradient(0, 0, 130, 0);
  g.addColorStop(0, rgbStr(NECRO_C.stoneLit)); g.addColorStop(0.5, rgbStr(NECRO_C.stone)); g.addColorStop(1, rgbStr(NECRO_C.stoneDark));
  c.fillStyle = g;
  c.fillRect(0, -1010, 130, 1050);
  c.lineCap = 'butt';
  c.strokeStyle = rgbStr(NECRO_C.carve, 0.3); c.lineWidth = 1.6;
  for (let r = 0; r < 20; r++) {
    const y = -r * 52;
    c.beginPath(); c.moveTo(0, y); c.lineTo(130, y); c.stroke();
    if (r % 2) { c.beginPath(); c.moveTo(92, y); c.lineTo(92, y - 52); c.stroke(); }
  }
  // moldura em toro, amarrada como um feixe de junco
  c.fillStyle = rgbStr(NECRO_C.stoneDeep, 0.85);
  c.fillRect(0, -1010, 13, 1050);
  c.strokeStyle = rgbStr(NECRO_C.bevel, 0.42); c.lineWidth = 1.8;
  for (let y = 0; y > -1000; y -= 18) { c.beginPath(); c.moveTo(0, y); c.lineTo(13, y - 7); c.stroke(); }
  // faixa da coluna de hieróglifos, com restos de pintura
  c.fillStyle = rgbStr(NECRO_C.bevel, 0.2);
  c.fillRect(24, -910, 47, 904);
  c.strokeStyle = rgbStr(NECRO_C.carve, 0.62); c.lineWidth = 2.2;
  c.strokeRect(24, -910, 47, 904);
  necroCarve(c, NECRO_WALL_GLYPHS, NECRO_C.carve, 0.86);
  necroWallFrieze(c);
  necroWeather(c, 61, 0, -900, 130, 900, 280);
  necroFade(c, 0, -1010, 130, 1050, [[0, 0], [0.36, 0.9], [0.48, 1], [1, 1]]);
}

function necroWallFrieze(c) {
  for (const [y, col, a] of [[-16, NECRO_C.lapis, 0.62], [-30, NECRO_C.gold, 0.7], [-44, NECRO_C.carmine, 0.6]]) {
    c.fillStyle = rgbStr(col, a);
    c.fillRect(13, y - 12, 117, 12);
    c.strokeStyle = rgbStr(NECRO_C.inkDeep, 0.3); c.lineWidth = 1.2;
    c.strokeRect(13, y - 12, 117, 12);
  }
}

// ---------- pano de fundo pintado a cada quadro ----------
function necroDune(ctx, seed, x0, x1, step, top, low, dx = 0, dy = 0) {
  const rr = rng(seed), F = [0, 1, 2].map(i => ({ f: (0.0026 + rr() * 0.0012) * (i * 0.9 + 1), p: rr() * TAU, a: [0.66, 0.26, 0.08][i] }));
  ctx.beginPath();
  ctx.moveTo(x0 + dx, 70);
  for (let x = x0; x <= x1 + step; x += step) {
    let k = 0;
    for (const o of F) { const s = x * o.f + o.p; k += o.a * (0.5 + 0.5 * Math.sin(s + 0.7 * Math.sin(s))); }
    ctx.lineTo(x + dx, lerp(low, top, k) + dy);
  }
  ctx.lineTo(x1 + step + dx, 70);
  ctx.closePath();
}

// duna com face iluminada e face de sotavento: a sombra aparece só atrás da crista. Cor chapada: é a maior área do
// fundo e gradiente aqui custaria caro em quem desenha por software
function necroDunePair(ctx, o, x0, x1) {
  ctx.fillStyle = rgbStr(o.dark);
  necroDune(ctx, o.seed, x0, x1, o.step, o.top, o.low);
  ctx.fill();
  ctx.fillStyle = rgbStr(o.lit);
  necroDune(ctx, o.seed, x0, x1, o.step, o.top, o.low, -o.shift, o.shift * 0.32);
  ctx.fill();
}

function necroPyramid(ctx, x, w, h, fade) {
  const y = 10, a = fade;
  ctx.fillStyle = rgbStr([224, 150, 104], a);
  necroPoly(ctx, [[x - w, y], [x + w * 0.2, y], [x, y - h]]); ctx.fill();
  ctx.fillStyle = rgbStr([170, 96, 78], a);
  necroPoly(ctx, [[x + w * 0.2, y], [x + w, y], [x, y - h]]); ctx.fill();
}
