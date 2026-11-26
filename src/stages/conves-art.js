// The Ocean Dawn · Convés ao Amanhecer, a pintura do fundo: céu do Relógio da Alvorada com lua e estrelas que apagam, o
// sol saindo do mar atrás da luta, nuvens baixas que pegam a cor, uma ilha com farol e um veleiro ao longe, o mar até o
// horizonte (o fundo claro da faixa da luta) com a ondulação longa no ritmo do Balanço e a trilha de luz; o mastro grande
// e o de mezena com vergas, cordame e as duas velas de pano físico; o castelo de popa com a balaustrada, as escadas, o
// timão, o sino, as janelinhas da câmara e os lampiões que apagam quando o dia chega; gaivotas no cordame; e, só com a
// regra ligada, o inclinômetro de bordo no mastro (o aviso da virada, um segundo antes).
// O que é parado vai em folhas do Biombo, três de cada (noite, aurora, dia), coladas pelo Relógio; o que se move é
// desenhado por cima. Mastros, castelo e velas giram com o navio (6 quadros antes do convés); o mar gira ao contrário.
'use strict';

// paletas de cada momento do Relógio: noite (lua), aurora, dia
const CNV_PAL = [
  { sky: 0, seaFar: [160, 176, 218], seaMid: [108, 126, 176], seaNear: [50, 66, 114], seaLine: [222, 232, 255], haze: [168, 178, 218],
    land: [58, 70, 110], landLit: [92, 106, 146], cloud: [118, 128, 172], cloudLit: [176, 188, 226], wood: [156, 154, 170], woodMid: [118, 114, 134],
    woodDark: [70, 66, 88], paint: [112, 132, 170], trim: [168, 150, 112], ink: [24, 24, 40], rope: [146, 140, 146], brass: [176, 160, 116], glass: [40, 46, 70] },
  { sky: 1, seaFar: [255, 192, 152], seaMid: [150, 108, 156], seaNear: [78, 74, 130], seaLine: [255, 232, 196], haze: [255, 200, 172],
    land: [150, 102, 132], landLit: [214, 140, 136], cloud: [214, 132, 138], cloudLit: [255, 196, 150], wood: [242, 202, 162], woodMid: [198, 146, 112],
    woodDark: [112, 72, 64], paint: [104, 160, 168], trim: [232, 178, 92], ink: [44, 26, 30], rope: [222, 178, 132], brass: [242, 192, 102], glass: [86, 66, 92] },
  { sky: 2, seaFar: [192, 228, 240], seaMid: [84, 160, 198], seaNear: [34, 102, 148], seaLine: [255, 255, 255], haze: [222, 236, 242],
    land: [112, 146, 160], landLit: [168, 196, 196], cloud: [214, 226, 240], cloudLit: [255, 255, 255], wood: [236, 218, 186], woodMid: [198, 168, 128],
    woodDark: [118, 86, 60], paint: [86, 152, 166], trim: [224, 182, 82], ink: [40, 30, 28], rope: [212, 188, 142], brass: [232, 198, 112], glass: [70, 96, 120] },
];
const CNV_CANVAS = [[168, 176, 208], [255, 226, 196], [252, 248, 236]];
const CNV_CANVAS_SH = [[92, 100, 146], [214, 150, 146], [200, 196, 196]];
const CNV_SEA_BOX = [-2800, CNV_GEO.H - 8, 5600, 400];
const CNV_SUN_X = 520, CNV_MOON = [-700, -610];

const cnvC = (c, a) => (a === undefined ? `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})` : `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a < 0 ? 0 : a > 1 ? 1 : +a.toFixed(3)})`);
const cnvMix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const cnvQ = p => 0.45 + 0.55 * p;
// cor contínua de um campo da paleta ao longo do Relógio (para o que é desenhado ao vivo)
function cnvAt(list, k) {
  const t = clamp(k, 0, 1);
  return t <= 0.5 ? cnvMix(list[0], list[1], t * 2) : cnvMix(list[1], list[2], t * 2 - 1);
}
const cnvPalAt = (field, k) => cnvAt(CNV_PAL.map(p => p[field]), k);
const cnvMini = V => (typeof Display !== 'undefined' && Display.view && V !== Display.view ? '@mini' : '');
const cnvInFight = cam => typeof G !== 'undefined' && !!G && G.cam === cam;

// enquadramento de uma camada de paralaxe (o mesmo do parallaxLayer), girada em volta do centro da vista
function cnvFrame(ctx, cam, V, p, rot) {
  const f = Biombo.frameOf(cam, V, p), px = V.x + V.w / 2 + (cam.ox || 0), py = V.y + V.h / 2 + (cam.oy || 0);
  const c = Math.cos(rot || 0), s = Math.sin(rot || 0), ox = f.gx - px, oy = f.gy - py;
  ctx.setTransform(c * f.sc, s * f.sc, -s * f.sc, c * f.sc, px + c * ox - s * oy, py + s * ox + c * oy);
  return f;
}

// três folhas (noite, aurora, dia) coladas pelo Relógio no transform atual
// o: { soft } = desfoque de distância do Biombo (menos pixels nas folhas grandes e longe)
function cnvSheet3(ctx, key, box, sc, paint, k, x, y, o) {
  const soft = o && o.soft;
  Alvorada.blend(ctx, [0, 1, 2].map(i => a => Biombo.sprite(ctx, `${key}:${i}`, box, sc, c => paint(c, CNV_PAL[i], i), x || 0, y || 0, 1, { alpha: a, soft })), k);
}

// ---------- céu, sol, lua, nuvens ----------
function cnvPaintClouds(c, P) {
  const rr = rng(CNV_SEED + 41), H = CNV_GEO.H;
  for (let b = 0; b < 7; b++) {
    const cx = -2600 + b * 820 + rr() * 300, cy = H - 120 - rr() * 260, w = 380 + rr() * 420, n = 7 + ((rr() * 5) | 0);
    c.fillStyle = cnvC(P.cloud, 0.82);
    c.beginPath();
    for (let i = 0; i < n; i++) { const u = i / (n - 1) - 0.5, r = (34 + rr() * 40) * (1 - Math.abs(u) * 0.9); c.moveTo(cx + u * w + r, cy); c.ellipse(cx + u * w, cy - r * 0.35, r * 1.5, r * 0.62, 0, 0, TAU); }
    c.fill();
    c.fillStyle = cnvC(P.cloudLit, 0.75);   // a barriga pega a luz que vem de baixo, do sol ainda no mar
    c.beginPath(); c.ellipse(cx, cy + 6, w * 0.46, 9 + rr() * 6, 0, 0, TAU); c.fill();
    c.fillStyle = cnvC(P.cloudLit, 0.5);
    c.fillRect(cx - w * 0.6, cy + 14 + rr() * 8, w * (0.5 + rr() * 0.6), 3);
  }
}

function cnvDrawSky(ctx, cam, V, k, rot, mini, time) {
  Alvorada.sky(ctx, V, k, { time, key: 'cnv' });
  const W = ConvesWorld;
  // nuvens: duas cópias da folha andando devagar com o vento
  let f = cnvFrame(ctx, cam, V, CNV_P.sky, rot);
  const box = [-3000, CNV_GEO.H - 460, 6000, 500], drift = (W.time * 7) % 6000;
  for (const off of [-drift, 6000 - drift]) cnvSheet3(ctx, 'cnv:nuvens' + mini, box, f.sc, cnvPaintClouds, k, off, 0, { soft: 0.9 });
  f = cnvFrame(ctx, cam, V, CNV_P.sea, rot);
  Alvorada.drawMoon(ctx, CNV_MOON[0], CNV_MOON[1], 30, k);
  Alvorada.drawSun(ctx, CNV_SUN_X, CNV_GEO.H, 52, k, { rise: 210 });
  return f;
}

// ---------- longe: ilha com farol e um veleiro ----------
function cnvPaintFar(c, P) {
  const H = CNV_GEO.H * cnvQ(CNV_P.sea) / cnvQ(CNV_P.far);
  c.fillStyle = cnvC(P.land);
  c.beginPath(); c.moveTo(-2350, H + 2);
  [[-2250, H - 40], [-2120, H - 66], [-1980, H - 58], [-1880, H - 92], [-1760, H - 84], [-1640, H - 40], [-1520, H - 22], [-1380, H + 2]].forEach(([x, y]) => c.lineTo(x, y));
  c.closePath(); c.fill();
  c.fillStyle = cnvC(P.landLit, 0.7);
  c.beginPath(); c.moveTo(-1880, H - 92); c.lineTo(-1760, H - 84); c.lineTo(-1640, H - 40); c.lineTo(-1700, H - 44); c.closePath(); c.fill();
  // farol no morro
  c.fillStyle = cnvC(cnvMix(P.landLit, [255, 255, 255], 0.35));
  c.fillRect(-1892, H - 140, 14, 50);
  c.fillStyle = cnvC(P.land); c.fillRect(-1895, H - 146, 20, 7);
  // veleiro ao longe
  const x = 1900, y = H;
  c.fillStyle = cnvC(P.land);
  c.beginPath(); c.moveTo(x - 46, y - 8); c.lineTo(x + 46, y - 8); c.lineTo(x + 34, y + 1); c.lineTo(x - 36, y + 1); c.closePath(); c.fill();
  c.fillRect(x - 2, y - 70, 3, 62);
  c.fillStyle = cnvC(cnvMix(P.cloudLit, P.haze, 0.3), 0.9);
  c.beginPath(); c.moveTo(x + 4, y - 66); c.quadraticCurveTo(x + 30, y - 40, x + 30, y - 12); c.lineTo(x + 4, y - 12); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(x - 4, y - 60); c.quadraticCurveTo(x - 24, y - 36, x - 26, y - 12); c.lineTo(x - 4, y - 12); c.closePath(); c.fill();
}

// o farol gira de noite: um facho fino que varre o mar e apaga com a aurora
function cnvDrawBeacon(ctx, W, k) {
  const a = clamp(1 - k / 0.45, 0, 1);
  if (a <= 0.01) return;
  const H = CNV_GEO.H * cnvQ(CNV_P.sea) / cnvQ(CNV_P.far), x = -1885, y = H - 134, ang = Math.sin(W.time * 0.9) * 1.2;
  const len = 900, dx = Math.cos(ang) * len, w = 46;
  const g = ctx.createLinearGradient(x, y, x + dx, y);
  g.addColorStop(0, cnvC([255, 240, 200], 0.42 * a)); g.addColorStop(1, cnvC([255, 240, 200], 0));
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + dx, y - w); ctx.lineTo(x + dx, y + w * 0.6); ctx.closePath(); ctx.fill();
  Biombo.glow(ctx, x, y, 22, [255, 236, 190], a);
}

// ---------- mar ----------
function cnvPaintSea(c, P) {
  const B = CNV_SEA_BOX, H = CNV_GEO.H, y1 = B[1] + B[3], at = y => clamp((y - B[1]) / B[3], 0, 1);
  const g = c.createLinearGradient(0, B[1], 0, y1);
  g.addColorStop(0, cnvC(P.haze)); g.addColorStop(at(H + 6), cnvC(P.seaFar)); g.addColorStop(at(H + 50), cnvC(cnvMix(P.seaFar, P.seaMid, 0.55)));
  g.addColorStop(at(H + 160), cnvC(P.seaMid)); g.addColorStop(1, cnvC(P.seaNear));
  c.fillStyle = g; c.fillRect(B[0], B[1], B[2], B[3]);
  const rr = rng(CNV_SEED + 17);
  // riscos de onda: mais finos e juntos perto do horizonte (perspectiva)
  for (let i = 0; i < 560; i++) {
    const u = Math.pow(rr(), 1.7), y = lerp(H + 3, y1, u), len = lerp(14, 220, u) * (0.5 + rr()), th = lerp(0.8, 3.4, u);
    const x = B[0] + rr() * B[2];
    c.fillStyle = rr() < 0.55 ? cnvC(P.seaLine, 0.14 + 0.22 * (1 - u)) : cnvC(P.seaNear, 0.16 + 0.2 * u);
    c.fillRect(x, y, len, th);
  }
  c.fillStyle = cnvC(cnvMix(P.haze, [255, 255, 255], 0.4), 0.8);
  c.fillRect(B[0], H - 1, B[2], 2);
}

// ondulação longa: cristas que vêm do horizonte para o navio no ritmo do Balanço (uma passa por bordo)
function cnvDrawSwell(ctx, cam, V, f, W, k) {
  const H = CNV_GEO.H, y1 = -180, half = V.w / 2 / f.sc + 200, cx = cam.x * CNV_P.sea;
  const col = cnvPalAt('seaLine', k), dark = cnvPalAt('seaNear', k);
  ctx.lineCap = 'round';
  for (let j = 0; j < 7; j++) {
    const u = (W.ph * 2 + j / 7) % 1, e = Math.pow(u, 1.8), y = lerp(H + 4, y1, e), amp = lerp(1, 10, e), wl = lerp(60, 420, e);
    const a = Math.sin(Math.PI * Math.min(1, u * 1.3)) * lerp(0.25, 0.55, e);
    for (const [c, off, w] of [[dark, 3 + e * 4, lerp(1, 5, e)], [col, 0, lerp(0.8, 3, e)]]) {
      ctx.strokeStyle = cnvC(c, a * (off ? 0.35 : 0.8)); ctx.lineWidth = w;
      ctx.beginPath();
      for (let x = cx - half; x <= cx + half; x += 40) {
        const yy = y + off + Math.sin(x / wl * TAU + j * 1.7 + W.time * 0.5) * amp;
        if (x === cx - half) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
      }
      ctx.stroke();
    }
  }
}

// trilha de luz embaixo do sol (de dia) ou da lua (de noite): traços que piscam e abrem para perto
function cnvDrawGlitter(ctx, W, k) {
  const sun = clamp((k - 0.32) / 0.2, 0, 1), moon = clamp(1 - k / 0.5, 0, 1);
  for (const [x0, a0, rgb] of [[CNV_SUN_X, sun, cnvAt([[255, 200, 140], [255, 214, 160], [255, 252, 236]], k)], [CNV_MOON[0], moon * 0.8, [214, 226, 255]]]) {
    if (a0 <= 0.01) continue;
    ctx.fillStyle = cnvC(rgb);
    for (let g = 0; g < 46; g++) {
      const row = g % 23, h1 = Math.sin(g * 12.9898 + x0) * 43758.5453, u = h1 - Math.floor(h1);
      const flick = Math.sin(W.time * (3 + u * 4) + g * 2.1);
      if (flick < 0.1) continue;
      const y = CNV_GEO.H + 4 + row * row * 0.62, spread = 10 + row * 7, w = 8 + row * 3;
      ctx.globalAlpha = a0 * flick * (1 - row / 26);
      ctx.fillRect(x0 + (u - 0.5) * 2 * spread - w / 2, y, w, 1.2 + row * 0.16);
    }
  }
  ctx.globalAlpha = 1;
}

function cnvDrawSea(ctx, cam, V, k, rot, mini) {
  const W = ConvesWorld;
  let f = cnvFrame(ctx, cam, V, CNV_P.far, rot);
  cnvSheet3(ctx, 'cnv:longe' + mini, [-2500, CNV_GEO.H - 170, 4600, 200], f.sc, cnvPaintFar, k, 0, 0, { soft: 0.4 });
  cnvDrawBeacon(ctx, W, k);
  f = cnvFrame(ctx, cam, V, CNV_P.sea, rot);
  cnvSheet3(ctx, 'cnv:mar' + mini, CNV_SEA_BOX, f.sc, cnvPaintSea, k, 0, 0, { soft: 0.5 });
  cnvDrawSwell(ctx, cam, V, f, W, k);
  cnvDrawGlitter(ctx, W, k);
  // reflexo do sol no mar, por cima da folha
  const sun = Alvorada.sun(k);
  if (sun > -0.4) Biombo.glow(ctx, CNV_SUN_X, CNV_GEO.H + 40, 260, Alvorada.tint(W.kq), clamp(0.5 - Math.abs(sun) * 0.4, 0.12, 0.5), 'screen');
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const hy = f.gy + CNV_GEO.H * f.sc;
  Alvorada.horizon(ctx, V, hy, k, 200);
}

// ---------- mastros ----------
// enxárcias, enfrechates e brandais (do cesto e da verga aos bordos do castelo), ao vivo, atrás do mastro: são linhas
// finas e baratas, e pintadas faziam a folha do mastro ter o dobro da largura (e o dobro da memória) só por causa delas
const CNV_MAST_O = {
  main: { foot: -140, spread: 620, chain: -230, haze: 0.3, mast: 34 },
  mizzen: { foot: -128, spread: 440, chain: -208, haze: 0, mast: 28 },
};
function cnvDrawMastRig(ctx, M, o, k) {
  const { x, yard } = M, topY = yard - 300, rope = cnvMix(cnvPalAt('rope', k), cnvPalAt('haze', k), o.haze || 0);
  ctx.strokeStyle = cnvC(rope, 0.9); ctx.lineWidth = 2.4; ctx.lineCap = 'butt';
  ctx.beginPath();
  for (const s of [-1, 1]) {
    for (let i = 0; i < 3; i++) { ctx.moveTo(x + s * 10, topY); ctx.lineTo(x + s * (o.spread + i * 40), o.chain); }
    ctx.moveTo(x + s * (M.w / 2 + 40), yard); ctx.lineTo(x + s * (o.spread + 260), o.chain + 120);
  }
  ctx.stroke();
  ctx.lineWidth = 1.2; ctx.beginPath();
  for (const s of [-1, 1]) for (let y = o.chain - 34; y > topY + 40; y -= 34) {
    const u = (y - topY) / (o.chain - topY);
    ctx.moveTo(x + s * (10 + (o.spread - 10) * u), y); ctx.lineTo(x + s * (10 + (o.spread + 70) * u), y);
  }
  ctx.stroke();
}

// mastro afinando, com braçadeiras, cesto, verga e a gávea ferrada (a folha só tem a largura da verga)
function cnvMastBox(M) { const h = M.w / 2 + 60; return [M.x - h, M.top - 40, 2 * h, M === CNV_GEO.main ? 2000 : 1630]; }
function cnvPaintMast(c, P, M, o) {
  const { x, top, yard } = M, w = o.mast, foot = o.foot, haze = o.haze || 0;
  const tone = col => cnvMix(col, P.haze, haze);
  const topY = yard - 300;
  // mastro
  const g = c.createLinearGradient(x - w, 0, x + w, 0);
  g.addColorStop(0, cnvC(tone(cnvMix(P.wood, [255, 255, 255], 0.25)))); g.addColorStop(0.45, cnvC(tone(P.woodMid))); g.addColorStop(1, cnvC(tone(P.woodDark)));
  c.fillStyle = g; c.strokeStyle = cnvC(P.ink, 0.8); c.lineWidth = 2.5;
  c.beginPath(); c.moveTo(x - w * 0.5, foot); c.lineTo(x - w * 0.32, top); c.lineTo(x + w * 0.32, top); c.lineTo(x + w * 0.5, foot); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = cnvC(tone(P.woodDark));
  for (let y = foot - 90; y > top + 60; y -= 150) c.fillRect(x - w * 0.52, y, w * 1.04, 7);
  cnvPaintYard(c, P, x, yard, M.w + 80, tone);
  cnvPaintYard(c, P, x, topY - 160, M.w * 0.66, tone);
  cnvPaintFurl(c, P, x, topY - 160, M.w * 0.6, tone);
  // cesto
  c.fillStyle = cnvC(tone(P.woodMid)); c.beginPath(); c.moveTo(x - 70, topY); c.lineTo(x + 70, topY); c.lineTo(x + 50, topY + 18); c.lineTo(x - 50, topY + 18); c.closePath(); c.fill(); c.stroke();
}

function cnvPaintYard(c, P, x, y, L, tone) {
  c.fillStyle = cnvC(tone(P.woodMid)); c.strokeStyle = cnvC(P.ink, 0.8); c.lineWidth = 2;
  c.beginPath(); c.moveTo(x - L / 2, y - 3); c.quadraticCurveTo(x, y - 9, x + L / 2, y - 3); c.lineTo(x + L / 2, y + 3); c.quadraticCurveTo(x, y + 9, x - L / 2, y + 3); c.closePath(); c.fill(); c.stroke();
  c.strokeStyle = cnvC(tone(P.rope), 0.8); c.lineWidth = 1.4;   // estribos (os cabos onde os marujos pisam)
  c.beginPath(); c.moveTo(x - L / 2 + 10, y + 4); c.quadraticCurveTo(x - L / 4, y + 40, x - 14, y + 6); c.moveTo(x + 14, y + 6); c.quadraticCurveTo(x + L / 4, y + 40, x + L / 2 - 10, y + 4); c.stroke();
}

// vela de gávea ferrada: um rolo de pano com as bossas apertando
function cnvPaintFurl(c, P, x, y, L, tone) {
  c.fillStyle = cnvC(tone(cnvMix(P.cloudLit, P.wood, 0.5))); c.strokeStyle = cnvC(P.ink, 0.6); c.lineWidth = 1.6;
  c.beginPath();
  for (let i = 0; i < 6; i++) { const u = (i + 0.5) / 6 - 0.5; c.moveTo(x + u * L + L / 12, y + 10); c.ellipse(x + u * L, y + 10, L / 12 + 3, 9, 0, 0, TAU); }
  c.fill(); c.stroke();
}

// ---------- castelo de popa ----------
function cnvPaintCastle(c, P) {
  const K = CNV_GEO.castle, h = K.half;
  cnvPaintSides(c, P, K);
  // antepara: tábuas pintadas, friso dourado e as janelinhas da câmara
  c.fillStyle = cnvC(P.paint); c.fillRect(-h, K.deck, h * 2, K.base - K.deck + 8);
  c.strokeStyle = cnvC(cnvMix(P.paint, P.ink, 0.4), 0.7); c.lineWidth = 1.5;
  c.beginPath(); for (let y = K.deck + 13; y < K.base; y += 13) { c.moveTo(-h, y); c.lineTo(h, y); } c.stroke();
  c.fillStyle = cnvC(P.trim); c.fillRect(-h, K.deck, h * 2, 6);
  for (const x of [-880, -560, -240, 240, 560, 880]) {
    c.fillStyle = cnvC(P.woodDark); c.fillRect(x - 17, K.deck + 15, 34, 26);
    c.fillStyle = cnvC(P.glass); c.fillRect(x - 13, K.deck + 18, 26, 20);
    c.strokeStyle = cnvC(P.trim, 0.8); c.lineWidth = 1.2; c.strokeRect(x - 13, K.deck + 18, 26, 20);
    c.beginPath(); c.moveTo(x, K.deck + 18); c.lineTo(x, K.deck + 38); c.stroke();
  }
  // tombadilho (a borda do piso de cima) e a balaustrada
  c.fillStyle = cnvC(P.wood); c.fillRect(-h - 10, K.deck - 8, h * 2 + 20, 10);
  c.fillStyle = cnvC(P.ink, 0.7); c.fillRect(-h - 10, K.deck + 1, h * 2 + 20, 2);
  cnvPaintBalustrade(c, P, -h, h, K.deck - 8, K.rail);
  for (const s of [-1, 1]) cnvPaintLadder(c, P, s * 760, K);
  for (const x of CNV_GEO.posts) cnvPaintPost(c, P, x);
  cnvPaintHelm(c, P);
  cnvPaintBelfry(c, P, -330, K.deck - 8);
}

// bordos do navio além do castelo: a borda falsa vindo na direção de quem olha (perspectiva)
function cnvPaintSides(c, P, K) {
  for (const s of [-1, 1]) {
    const x0 = s * K.half, x1 = s * 1900;
    c.fillStyle = cnvC(cnvMix(P.wood, P.woodMid, 0.5));
    c.beginPath(); c.moveTo(x0, K.base + 10); c.lineTo(x0, K.rail + 10); c.lineTo(x1, K.rail + 90); c.lineTo(x1, K.base + 30); c.closePath(); c.fill();
    c.strokeStyle = cnvC(P.ink, 0.6); c.lineWidth = 2;
    c.beginPath();
    for (let i = 0; i <= 8; i++) { const u = i / 8, x = lerp(x0, x1, u * u * 0.6 + u * 0.4); c.moveTo(x, lerp(K.rail + 10, K.rail + 90, u) + 4); c.lineTo(x, lerp(K.base + 10, K.base + 30, u)); }
    c.stroke();
    c.fillStyle = cnvC(P.woodMid); c.strokeStyle = cnvC(P.ink, 0.75); c.lineWidth = 2;
    c.beginPath(); c.moveTo(x0, K.rail + 2); c.lineTo(x1, K.rail + 80); c.lineTo(x1, K.rail + 96); c.lineTo(x0, K.rail + 12); c.closePath(); c.fill(); c.stroke();
  }
}

function cnvBaluster(c, x, yb, yt, w) {
  const h = yb - yt;
  c.beginPath();
  c.moveTo(x - w * 0.5, yb); c.lineTo(x - w * 0.5, yb - h * 0.12); c.quadraticCurveTo(x - w * 0.95, yb - h * 0.4, x - w * 0.3, yb - h * 0.7);
  c.lineTo(x - w * 0.42, yt + h * 0.08); c.lineTo(x - w * 0.5, yt); c.lineTo(x + w * 0.5, yt); c.lineTo(x + w * 0.42, yt + h * 0.08);
  c.lineTo(x + w * 0.3, yb - h * 0.7); c.quadraticCurveTo(x + w * 0.95, yb - h * 0.4, x + w * 0.5, yb - h * 0.12); c.lineTo(x + w * 0.5, yb); c.closePath();
}

function cnvPaintBalustrade(c, P, x0, x1, yb, yt) {
  c.fillStyle = cnvC(P.wood); c.strokeStyle = cnvC(P.ink, 0.75); c.lineWidth = 1.6;
  for (let x = x0 + 18; x < x1; x += 38) {
    if (Math.abs(Math.abs(x) - 760) < 50) continue;   // a boca das escadas
    cnvBaluster(c, x, yb, yt + 8, 15); c.fill(); c.stroke();
  }
  c.fillStyle = cnvC(cnvMix(P.wood, [255, 255, 255], 0.2)); c.fillRect(x0 - 10, yt - 2, x1 - x0 + 20, 11);
  c.fillStyle = cnvC(P.woodDark); c.fillRect(x0 - 10, yt + 8, x1 - x0 + 20, 3);
  c.strokeStyle = cnvC(P.ink, 0.8); c.strokeRect(x0 - 10, yt - 2, x1 - x0 + 20, 11);
}

function cnvPaintLadder(c, P, x, K) {
  const s = Math.sign(x), top = K.deck - 8, bot = K.base + 6;
  c.strokeStyle = cnvC(P.ink, 0.8); c.lineWidth = 2;
  for (let i = 0; i < 5; i++) {
    const u = i / 4, y = lerp(bot, top, u), xx = x + s * lerp(36, 0, u);
    c.fillStyle = cnvC(i % 2 ? P.wood : cnvMix(P.wood, P.woodMid, 0.3));
    c.fillRect(xx - 30, y - 5, 60, 7); c.strokeRect(xx - 30, y - 5, 60, 7);
  }
  c.lineWidth = 3.2; c.strokeStyle = cnvC(P.woodDark);
  for (const d of [-34, 34]) { c.beginPath(); c.moveTo(x + s * 40 + d, bot); c.lineTo(x + d, top - 50); c.stroke(); }
}

function cnvPaintPost(c, P, x) {
  const top = CNV_GEO.postTop;
  c.fillStyle = cnvC(P.woodMid); c.strokeStyle = cnvC(P.ink, 0.85); c.lineWidth = 2;
  c.fillRect(x - 6, top, 12, CNV_GEO.castle.rail - top + 4); c.strokeRect(x - 6, top, 12, CNV_GEO.castle.rail - top + 4);
  // lanterna: armação de latão, vidro e chapéu
  c.fillStyle = cnvC(P.glass, 0.85); c.fillRect(x - 13, top - 34, 26, 30);
  c.strokeStyle = cnvC(P.brass); c.lineWidth = 2.4; c.strokeRect(x - 13, top - 34, 26, 30);
  c.beginPath(); c.moveTo(x, top - 34); c.lineTo(x, top - 4); c.stroke();
  c.fillStyle = cnvC(P.brass); c.beginPath(); c.moveTo(x - 18, top - 34); c.lineTo(x, top - 50); c.lineTo(x + 18, top - 34); c.closePath(); c.fill();
  c.fillRect(x - 15, top - 6, 30, 5);
}

// pedestal do timão e a bitácula (a roda gira ao vivo, por cima)
function cnvPaintHelm(c, P) {
  const { x, y } = CNV_GEO.wheel, deck = CNV_GEO.castle.deck - 8;
  c.fillStyle = cnvC(P.woodMid); c.strokeStyle = cnvC(P.ink, 0.85); c.lineWidth = 2;
  c.beginPath(); c.moveTo(x - 16, deck); c.lineTo(x - 9, y + 6); c.lineTo(x + 9, y + 6); c.lineTo(x + 16, deck); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = cnvC(P.woodDark); c.fillRect(x - 22, deck - 6, 44, 8);
  const bx = x + 96;
  c.fillStyle = cnvC(P.wood); c.fillRect(bx - 14, deck - 46, 28, 46); c.strokeRect(bx - 14, deck - 46, 28, 46);
  c.fillStyle = cnvC(P.brass); c.beginPath(); c.ellipse(bx, deck - 50, 18, 16, 0, Math.PI, 0); c.fill(); c.stroke();
}

function cnvPaintBelfry(c, P, x, deck) {
  c.strokeStyle = cnvC(P.woodDark); c.lineWidth = 6;
  c.beginPath(); c.moveTo(x - 30, deck); c.lineTo(x - 22, deck - 100); c.lineTo(x + 22, deck - 100); c.lineTo(x + 30, deck); c.stroke();
  c.fillStyle = cnvC(P.woodMid); c.fillRect(x - 34, deck - 108, 68, 10);
  c.strokeStyle = cnvC(P.ink, 0.8); c.lineWidth = 1.6; c.strokeRect(x - 34, deck - 108, 68, 10);
}

// ---------- ao vivo no navio ----------
// vela: cada célula tingida pela inclinação da barriga (luz de um lado, sombra do outro); costuras, rizes e testa
function cnvDrawSail(ctx, S, k, sunSide, haze) {
  const hz = cnvPalAt('haze', k), B = S.o.belly || 60;
  const base = cnvMix(cnvAt(CNV_CANVAS, k), hz, haze || 0), sh = cnvMix(cnvAt(CNV_CANVAS_SH, k), hz, (haze || 0) * 1.4);
  const { C, R, x, y, z } = S;
  const X = S._X || (S._X = new Float64Array(C * R)), Y = S._Y || (S._Y = new Float64Array(C * R));
  // a barriga puxa as testas para dentro (mais no meio da altura) e arqueia a esteira
  for (let r = 0; r < R; r++) {
    const v = r / (R - 1), zr = z[r * C + (C >> 1)];
    for (let c = 0; c < C; c++) {
      const i = r * C + c, u = c / (C - 1) * 2 - 1;
      X[i] = x[i] - u * Math.sqrt(Math.abs(u)) * zr * 0.55; Y[i] = y[i] - z[i] * 0.9 * v * v - (1 - u * u) * 30 * v * v * v;
    }
  }
  for (let r = 0; r < R - 1; r++) for (let c = 0; c < C - 1; c++) {
    const i = r * C + c, slope = (z[i + 1] + z[i + 1 + C] - z[i] - z[i + C]) / (B * 0.5) * sunSide;
    const zc = (z[i] + z[i + 1] + z[i + C] + z[i + 1 + C]) / (4 * B);
    const lit = clamp(0.42 + 0.62 * zc + 0.26 * slope - 0.1 * (r / (R - 1)), 0, 1);
    ctx.fillStyle = cnvC(cnvMix(sh, base, lit));
    ctx.beginPath(); ctx.moveTo(X[i], Y[i]); ctx.lineTo(X[i + 1], Y[i + 1]); ctx.lineTo(X[i + 1 + C], Y[i + 1 + C]); ctx.lineTo(X[i + C], Y[i + C]); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = cnvC(cnvMix(sh, base, lit)); ctx.lineWidth = 1; ctx.stroke();
  }
  cnvSailLines(ctx, S, X, Y, k, sh);
}

function cnvSailLines(ctx, S, X, Y, k, sh) {
  const { C, R } = S, ink = cnvPalAt('ink', k);
  ctx.strokeStyle = cnvC(sh, 0.55); ctx.lineWidth = 1.2;   // costuras dos panos
  ctx.beginPath();
  for (let c = 1; c < C - 1; c++) for (let r = 0; r < R; r++) { const i = r * C + c; if (r) ctx.lineTo(X[i], Y[i]); else ctx.moveTo(X[i], Y[i]); }
  ctx.stroke();
  ctx.fillStyle = cnvC(sh, 0.8);                              // rizes: a fileira de cabinhos
  for (let c = 0; c < C - 1; c++) for (let h = 0; h < 3; h++) {
    const u = h / 3, i = C + c, px = lerp(X[i], X[i + 1], u), py = lerp(Y[i], Y[i + 1], u) - S.dy * 0.35;
    ctx.fillRect(px - 1, py, 2, 9);
  }
  ctx.strokeStyle = cnvC(ink, 0.8); ctx.lineWidth = 2.6;     // testa e esteira
  ctx.beginPath();
  for (let c = 0; c < C; c++) { const i = (R - 1) * C + c; if (c) ctx.lineTo(X[i], Y[i]); else ctx.moveTo(X[i], Y[i]); }
  for (let r = R - 1; r >= 0; r--) ctx.lineTo(X[r * C + C - 1], Y[r * C + C - 1]);
  ctx.moveTo(X[0], Y[0]);
  for (let r = 0; r < R; r++) ctx.lineTo(X[r * C], Y[r * C]);
  ctx.stroke();
  // escotas: dos punhos para baixo, fora da vela
  const b = (R - 1) * C, rope = cnvPalAt('rope', k);
  ctx.strokeStyle = cnvC(rope, 0.9); ctx.lineWidth = 2;
  ctx.beginPath();
  for (const [i, s] of [[b, -1], [b + C - 1, 1]]) { ctx.moveTo(X[i], Y[i]); ctx.quadraticCurveTo(X[i] + s * 60, Y[i] + 140, S.o.x + s * S.o.w * 0.75, S.o.yard + S.o.h + 300); }
  ctx.stroke();
}

function cnvDrawGull(ctx, g, k) {
  const body = cnvAt([[176, 184, 214], [255, 236, 222], [252, 252, 250]], k), wing = cnvAt([[110, 118, 150], [182, 160, 168], [168, 176, 186]], k);
  ctx.save();
  ctx.translate(g.x, g.y); ctx.scale(g.face, 1);
  ctx.strokeStyle = 'rgba(34,30,40,0.85)'; ctx.lineWidth = 1.4;
  if (g.mode === 0) {
    const bob = Math.sin(g.peck * 2.2) > 0.85 ? 3 : 0;
    ctx.fillStyle = cnvC(body); ctx.beginPath(); ctx.ellipse(0, -9, 11, 7, -0.15, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(9, -17 + bob, 5, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.fillStyle = cnvC(wing); ctx.beginPath(); ctx.ellipse(-3, -10, 10, 4.5, -0.25, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgb(30,30,36)'; ctx.fillRect(-14, -12, 5, 3);
    ctx.fillStyle = 'rgb(242,190,70)'; ctx.fillRect(13, -17 + bob, 6, 2.4);
  } else {
    const fl = Math.sin(g.flap), up = fl * 12;
    ctx.fillStyle = cnvC(wing);
    ctx.beginPath(); ctx.moveTo(-4, 0); ctx.quadraticCurveTo(-12, -6 - up, -26, -up * 1.4); ctx.quadraticCurveTo(-12, -2, -2, 3); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(4, 0); ctx.quadraticCurveTo(12, -6 - up, 26, -up * 1.4); ctx.quadraticCurveTo(12, -2, 2, 3); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = cnvC(body); ctx.beginPath(); ctx.ellipse(0, 1, 10, 4.5, 0, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(10, -1, 3.6, 0, TAU); ctx.fill();
  }
  ctx.restore();
}

// roda do leme: o timoneiro corrige o balanço; oito malaguetas passando da roda
function cnvDrawWheel(ctx, W, k) {
  const { x, y, r } = CNV_GEO.wheel, ang = -W.aBg * 1.6 + Math.sin(W.time * 0.7) * 0.05;
  const wood = cnvPalAt('woodMid', k), dark = cnvPalAt('woodDark', k), brass = cnvPalAt('brass', k), ink = cnvPalAt('ink', k);
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
  ctx.strokeStyle = cnvC(ink, 0.85); ctx.lineWidth = 7;
  ctx.beginPath(); for (let i = 0; i < 8; i++) { const a = i * TAU / 8; ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * (r + 16), Math.sin(a) * (r + 16)); } ctx.stroke();
  ctx.strokeStyle = cnvC(wood); ctx.lineWidth = 4.4; ctx.stroke();
  ctx.strokeStyle = cnvC(ink, 0.85); ctx.lineWidth = 9; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke();
  ctx.strokeStyle = cnvC(dark); ctx.lineWidth = 6; ctx.stroke();
  ctx.strokeStyle = cnvC(wood); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, r - 1.5, Math.PI * 1.1, Math.PI * 1.7); ctx.stroke();
  ctx.fillStyle = cnvC(brass); ctx.beginPath(); ctx.arc(0, 0, 10, 0, TAU); ctx.fill(); ctx.strokeStyle = cnvC(ink, 0.8); ctx.lineWidth = 1.6; ctx.stroke();
  ctx.restore();
}

// sino de bordo: balança e bate quando chega o aviso da virada
function cnvDrawBell(ctx, W, k) {
  const x = -330, y = CNV_GEO.castle.deck - 104, a = W.bell ? W.bell.a : 0, brass = cnvPalAt('brass', k), ink = cnvPalAt('ink', k);
  ctx.save(); ctx.translate(x, y); ctx.rotate(a);
  ctx.fillStyle = cnvC(brass); ctx.strokeStyle = cnvC(ink, 0.85); ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.moveTo(-6, 4); ctx.quadraticCurveTo(-12, 20, -20, 38); ctx.lineTo(20, 38); ctx.quadraticCurveTo(12, 20, 6, 4); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = cnvC(cnvMix(brass, [255, 255, 255], 0.5), 0.7); ctx.fillRect(-11, 18, 4, 16);
  ctx.restore();
}

// lampiões: chama que tremula e halo; apagam com o dia (fumacinha na hora), acendem forte no clarão do supremo
function cnvDrawLamps(ctx, W, k) {
  const lit = W.lit, warm = [255, 186, 104], glowA = lit * (0.8 + 0.12 * Math.sin(W.time * 13)) + W.flare * 0.6;
  const lamps = CNV_GEO.posts.map(x => [x, CNV_GEO.postTop - 20]);
  const h = CNV_GEO.hang, la = W.lamp.a;
  lamps.push([h.x + Math.sin(la) * h.L, h.y + Math.cos(la) * h.L]);
  cnvDrawHangLamp(ctx, W, k, h, la);
  for (const [x, y] of lamps) {
    if (glowA > 0.01) {
      Biombo.glow(ctx, x, y, 90, warm, Math.min(1, glowA * 0.55));
      ctx.fillStyle = cnvC([255, 226, 150], Math.min(1, glowA));
      ctx.beginPath(); ctx.ellipse(x, y + 2, 4, 8 + Math.sin(W.time * 17 + x) * 1.5, 0, 0, TAU); ctx.fill();
    }
    if (W.smoke > 0.01) {
      ctx.fillStyle = cnvC([200, 196, 200], W.smoke * 0.4);
      for (let i = 0; i < 3; i++) { const u = 1 - W.smoke + i * 0.2; ctx.beginPath(); ctx.arc(x + Math.sin(u * 6 + i) * 6, y - 16 - u * 60, 4 + u * 10, 0, TAU); ctx.fill(); }
    }
  }
  // janelinhas da câmara acesas de noite
  if (lit > 0.01) for (const x of [-880, -560, -240, 240, 560, 880]) Biombo.glow(ctx, x, CNV_GEO.castle.deck + 28, 40, warm, lit * 0.45);
}

function cnvDrawHangLamp(ctx, W, k, h, la) {
  const ink = cnvPalAt('ink', k), brass = cnvPalAt('brass', k), x = h.x + Math.sin(la) * h.L, y = h.y + Math.cos(la) * h.L;
  ctx.strokeStyle = cnvC(ink, 0.85); ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(h.x - 18, h.y); ctx.lineTo(h.x + 4, h.y); ctx.moveTo(h.x, h.y); ctx.lineTo(x, y - 12); ctx.stroke();
  ctx.save(); ctx.translate(x, y); ctx.rotate(-la * 0.3);
  ctx.fillStyle = cnvC(cnvPalAt('glass', k), 0.7); ctx.fillRect(-9, -11, 18, 22);
  ctx.strokeStyle = cnvC(brass); ctx.lineWidth = 2; ctx.strokeRect(-9, -11, 18, 22);
  ctx.fillStyle = cnvC(brass); ctx.beginPath(); ctx.moveTo(-12, -11); ctx.lineTo(0, -20); ctx.lineTo(12, -11); ctx.closePath(); ctx.fill();
  ctx.restore();
}

// inclinômetro de bordo (só com a regra): ponteiro de pêndulo na inclinação do convés e o lado baixo aceso em âmbar.
// No último segundo antes da virada ele muda inteiro, desde o primeiro quadro: o mostrador cresce e pulsa num halo
// vermelho, o vidro fica vermelho piscando, a seta âmbar do lado de agora apaga e do outro lado saem duas divisas
// vermelhas grandes correndo para fora (é para lá que o convés vai); um arco vermelho no aro conta o segundo que falta.
// O sino bate junto, as velas panejam e o mar bate no costado daquele lado (conves-world.js, cnvWarnStart)
const CNV_WARN_RED = [232, 50, 40], CNV_LOW_AMBER = [255, 196, 70];

function cnvDrawClino(ctx, W, k) {
  W.warnDraws++;
  const { x, y, r } = CNV_GEO.clino, brass = cnvPalAt('brass', k), ink = cnvPalAt('ink', k), MAX = 0.62, K = W.warnK || 0;
  const blink = K > 0 && Math.sin(W.time * 18) > -0.2, pulse = 1 + K * (0.18 + 0.06 * Math.sin(W.time * 12));
  ctx.save();
  ctx.translate(x, y); ctx.scale(pulse, pulse);
  if (K > 0) Biombo.glow(ctx, 0, -r * 0.3, r * 2.6, [255, 90, 60], K * (blink ? 0.75 : 0.45));
  ctx.fillStyle = cnvC(K > 0 && blink ? [255, 214, 200] : [250, 244, 226], 0.96);
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI); ctx.closePath(); ctx.fill();
  if (K > 0) { ctx.fillStyle = cnvC(CNV_WARN_RED, K * (blink ? 0.4 : 0.18)); ctx.fill(); }
  ctx.strokeStyle = cnvC(brass); ctx.lineWidth = 6; ctx.stroke();
  ctx.strokeStyle = cnvC(ink, 0.9); ctx.lineWidth = 1.6; ctx.stroke();
  ctx.beginPath();
  for (let i = -4; i <= 4; i++) { const a = Math.PI / 2 - i * MAX / 4, rr = i % 2 ? r * 0.82 : r * 0.72; ctx.moveTo(Math.cos(a) * r * 0.94, Math.sin(a) * r * 0.94); ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
  ctx.stroke();
  cnvClinoArrows(ctx, W, r, ink, K, blink);
  const na = Math.PI / 2 - clamp(W.a, -1, 1) * MAX;
  ctx.strokeStyle = cnvC([196, 46, 40]); ctx.lineWidth = 3.4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(na) * r * 0.86, Math.sin(na) * r * 0.86); ctx.stroke();
  ctx.fillStyle = cnvC(brass); ctx.beginPath(); ctx.arc(0, 0, 5, 0, TAU); ctx.fill();
  if (K > 0) {   // o segundo que falta: arco vermelho no aro, preso no lado novo, queimando até ele como um pavio
    const span = Math.PI * Math.max(0.04, 1 - W.warn);
    ctx.strokeStyle = cnvC(CNV_WARN_RED, K); ctx.lineWidth = 7; ctx.lineCap = 'butt';
    ctx.beginPath();
    if (W.warnDir > 0) ctx.arc(0, 0, r + 9, 0, span); else ctx.arc(0, 0, r + 9, Math.PI - span, Math.PI);
    ctx.stroke();
  }
  if (W.tiltFlash > 0.02) { ctx.strokeStyle = cnvC([255, 150, 80], W.tiltFlash); ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, 0, r + 9, 0, Math.PI); ctx.closePath(); ctx.stroke(); }
  ctx.restore();
}

// setas: a do lado baixo de agora em âmbar; no aviso ela apaga e o novo lado ganha duas divisas vermelhas correndo
function cnvClinoArrows(ctx, W, r, ink, K, blink) {
  const low = W.a > 0.05 ? 1 : W.a < -0.05 ? -1 : 0;
  for (const s of [-1, 1]) {
    const ax = s * (r + 20), ay = 12;
    if (K > 0 && s === W.warnDir) {
      const run = (W.time * 2.2) % 1;
      for (let j = 0; j < 2; j++) {
        const cx = ax + s * (j * 22 + run * 16), sz = 1.7 - j * 0.25;
        ctx.fillStyle = cnvC(blink ? CNV_WARN_RED : [255, 120, 70], K * (1 - j * 0.25)); ctx.strokeStyle = cnvC([255, 246, 232], K); ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.moveTo(cx + s * 16 * sz, ay); ctx.lineTo(cx - s * 2 * sz, ay - 14 * sz); ctx.lineTo(cx - s * 2 * sz, ay - 6 * sz);
        ctx.lineTo(cx - s * 8 * sz, ay - 6 * sz); ctx.lineTo(cx - s * 8 * sz, ay + 6 * sz); ctx.lineTo(cx - s * 2 * sz, ay + 6 * sz); ctx.lineTo(cx - s * 2 * sz, ay + 14 * sz); ctx.closePath();
        ctx.fill(); ctx.stroke();
      }
      continue;
    }
    const on = s === low && K <= 0, col = on ? CNV_LOW_AMBER : [160, 150, 140];
    ctx.fillStyle = cnvC(col, on ? 1 : 0.45); ctx.strokeStyle = cnvC(ink, 0.9); ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(ax + s * 14, ay); ctx.lineTo(ax - s * 4, ay - 12); ctx.lineTo(ax - s * 4, ay + 12); ctx.closePath(); ctx.fill(); ctx.stroke();
  }
}

function cnvDrawShip(ctx, cam, V, k, rot, mini) {
  const W = ConvesWorld, sunSide = 1;
  const G1 = CNV_GEO.main, G2 = CNV_GEO.mizzen;
  let f = cnvFrame(ctx, cam, V, CNV_P.main, rot);
  cnvDrawMastRig(ctx, G1, CNV_MAST_O.main, k);
  cnvSheet3(ctx, 'cnv:mestre' + mini, cnvMastBox(G1), f.sc, (c, P) => cnvPaintMast(c, P, G1, CNV_MAST_O.main), k, 0, 0, { soft: 0.7 });
  cnvDrawSail(ctx, W.sails[0], k, sunSide, 0.25);
  f = cnvFrame(ctx, cam, V, CNV_P.ship, rot);
  cnvDrawMastRig(ctx, G2, CNV_MAST_O.mizzen, k);
  cnvSheet3(ctx, 'cnv:mezena' + mini, cnvMastBox(G2), f.sc, (c, P) => cnvPaintMast(c, P, G2, CNV_MAST_O.mizzen), k, 0, 0, { soft: 0.55 });
  cnvDrawSail(ctx, W.sails[1], k, sunSide, 0);
  cnvSheet3(ctx, 'cnv:castelo' + mini, [-1960, -352, 3920, 290], f.sc, cnvPaintCastle, k);
  cnvDrawWheel(ctx, W, k);
  cnvDrawBell(ctx, W, k);
  cnvDrawLamps(ctx, W, k);
  for (const g of W.gulls) cnvDrawGull(ctx, g, k);
  if (W.rule) cnvDrawClino(ctx, W, k);
}

// o fundo inteiro; na luta, o giro do convés entra na câmera (o plano da luta desenhado gira junto)
function cnvDrawBack(ctx, cam, V, time, inFight) {
  const W = ConvesWorld, mini = cnvMini(V), k = inFight ? Alvorada.smooth(G) : Alvorada.k(null);
  const base = cam.rot || 0;
  cnvDrawSky(ctx, cam, V, k, base + W.rotSea, mini, time);
  cnvDrawSea(ctx, cam, V, k, base + W.rotSea, mini);
  cnvDrawShip(ctx, cam, V, k, base + W.rotBg, mini);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  return k;
}
