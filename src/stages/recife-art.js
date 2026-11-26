// The Ocean Dawn · Recife na Maré Baixa, a pintura: o céu do Relógio com nuvens baixas que pegam cor, o sol saindo do
// mar aberto à direita, a praia longe à esquerda (areia clara, coqueiros e uma vila de pescadores com três luzes que
// apagam), o mar raso verde-claro com jangadas de vela branca paradas (o fundo claro da faixa da luta), as mesas de
// arenito do recife com cracas, uma âncora velha e poças que refletem o céu, a água do meio que sobe e as cobre, os
// blocos de recife das paredes e o banco de areia da luta com ondulações, conchas, estrelas-do-mar e ouriços.
// Céu, praia, mar, nuvens e jangadas têm três folhas (noite, aurora, dia) coladas pelo Relógio; recife, paredes e chão
// têm uma folha e levam a luz do momento por cima (multiply no contorno). O que se move vai por cima, ao vivo.
'use strict';

const RCF_INK = 'rgb(74,58,44)';
const RCF_H = -760;   // horizonte, na camada do céu
const RCF_BOX = {
  beach: [-2700, RCF_H - 210, 5400, 236],
  sea: [-2700, RCF_H - 4, 5400, 44 - RCF_H],
  reef: [-2800, -200, 5600, 232],
  floor: [-1800, -40, 3600, 310],
  boat: [-70, -150, 150, 166],
};
const RCF_LIGHTS = [[-1240, RCF_H - 6], [-960, RCF_H - 60], [-700, RCF_H - 4]];
const RCF_BOATS = [{ x: -1250, y: RCF_H + 120, k: 0.62, p: 0 }, { x: -230, y: RCF_H + 230, k: 0.82, p: 1 }, { x: 1020, y: RCF_H + 330, k: 1, p: 2 }];
const RCF_CLOUDS = [[-1750, -110, 640, 0], [-650, -250, 460, 1], [150, -330, 520, 2], [1380, -130, 660, 3], [2250, -270, 560, 4]];

// paletas por momento (0 noite, 1 aurora, 2 dia)
const RCF_SEA_PAL = [
  { hor: [104, 120, 164], far: [58, 78, 122], mid: [78, 108, 142], near: [124, 152, 174], streak: [176, 196, 226], dark: [44, 62, 100], sand: [124, 150, 168], surf: [204, 216, 240] },
  { hor: [252, 190, 162], far: [156, 140, 178], mid: [112, 172, 182], near: [158, 212, 198], streak: [255, 226, 202], dark: [74, 112, 142], sand: [204, 214, 172], surf: [255, 238, 222] },
  { hor: [206, 238, 238], far: [100, 186, 202], mid: [104, 206, 198], near: [164, 232, 212], streak: [244, 255, 252], dark: [56, 142, 152], sand: [218, 234, 188], surf: [255, 255, 255] },
];
const RCF_BEACH_PAL = [
  { hill: [40, 50, 82], palm: [26, 34, 60], sand: [96, 108, 140], wall: [78, 88, 120], roof: [56, 62, 92], sail: [150, 160, 190] },
  { hill: [156, 108, 134], palm: [96, 62, 98], sand: [238, 180, 152], wall: [246, 200, 176], roof: [180, 98, 94], sail: [255, 226, 210] },
  { hill: [126, 170, 122], palm: [56, 116, 76], sand: [246, 232, 196], wall: [252, 250, 242], roof: [198, 94, 66], sail: [255, 255, 250] },
];
const RCF_CLOUD_PAL = [
  { body: [46, 56, 92], belly: [32, 40, 70], rim: [104, 118, 166] },
  { body: [190, 126, 150], belly: [140, 96, 136], rim: [255, 204, 150] },
  { body: [236, 242, 250], belly: [196, 208, 224], rim: [255, 255, 255] },
];
const RCF_HAZE = [[40, 54, 96, 0.3], [250, 194, 176, 0.32], [214, 238, 242, 0.3]];
const RCF_SAIL_PAL = [[170, 182, 210], [255, 222, 204], [255, 255, 252]];

const rcfMini = V => (typeof Display !== 'undefined' && Display.view && V !== Display.view ? '@mini' : '');
const rcfRgb = (c, a) => (a === undefined ? `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})` : `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${clamp(a, 0, 1).toFixed(3)})`);
const rcfMix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const rcfK = () => (RecifeWorld.k !== undefined ? RecifeWorld.k : 1);
// cor de uma paleta de três momentos para o k do quadro (para o que é desenhado ao vivo, nunca para chave de folha)
function rcfAt(pals, key, k) {
  const w = typeof Alvorada !== 'undefined' ? Alvorada.weights(k) : [0, 0, 1];
  const c = [0, 0, 0];
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) c[j] += pals[i][key][j] * w[i];
  return c;
}
// luz do momento por cima do que tem uma folha só: multiply com a cor da luz
function rcfLight(k, amt) {
  const L = typeof Alvorada !== 'undefined' ? Alvorada.tint(k) : [255, 255, 255], I = typeof Alvorada !== 'undefined' ? Alvorada.light(k) : 1;
  return { c: L.map(v => v * I), a: amt * Math.pow(1 - clamp(k, 0, 1), 1.1) };
}
function rcfTintPath(ctx, k, amt, path) {
  const T = rcfLight(k, amt);
  if (T.a <= 0.01) return;
  ctx.save();
  ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = T.a;
  ctx.fillStyle = rcfRgb(T.c);
  ctx.beginPath(); path(ctx); ctx.fill();
  ctx.restore();
}

// três folhas pelo Relógio (a de baixo inteira, a de cima com a fração)
function rcfBlend3(k, draw) {
  if (typeof Alvorada === 'undefined') { draw(2, 1); return; }
  Alvorada.blend(null, [a => draw(0, a), a => draw(1, a), a => draw(2, a)], k);
}

function rcfSkySheet(ctx, cam, V, p, key, box, paint, o) {
  const f = rcfSkyFrame(cam, V, p);
  ctx.setTransform(f.sc, 0, 0, f.sc, f.gx, f.gy);
  Biombo.sprite(ctx, key + rcfMini(V), box, f.sc, paint, 0, 0, 1, o || {});
  return f;
}

// ---------- nuvens ----------
function rcfPaintCloud(i, v) {
  return c => {
    // cúmulo de base reta: bolotas que crescem para o meio, luz por cima (a cor do momento) e barriga em sombra
    const P = RCF_CLOUD_PAL[v], rr = rng(RCF_SEED + 100 + i), n = 9 + ((rr() * 4) | 0), puffs = [];
    for (let j = 0; j < n; j++) {
      const u = j / (n - 1), hump = Math.sin(Math.PI * u), r = 0.07 + hump * (0.1 + rr() * 0.08);
      puffs.push([lerp(-0.44, 0.44, u) + (rr() - 0.5) * 0.05, -r * (0.55 + rr() * 0.35) - hump * 0.05, r]);
    }
    for (let j = 0; j < 4; j++) puffs.push([(rr() - 0.5) * 0.4, -0.2 - rr() * 0.12, 0.08 + rr() * 0.06]);
    const shape = () => { c.beginPath(); for (const [x, y, r] of puffs) { c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU); } };
    c.save(); c.beginPath(); c.rect(-0.6, -0.6, 1.2, 0.6); c.clip();
    const g = c.createLinearGradient(0, -0.48, 0, 0);
    g.addColorStop(0, rcfRgb(P.rim)); g.addColorStop(0.42, rcfRgb(P.body)); g.addColorStop(1, rcfRgb(P.belly));
    c.fillStyle = g; shape(); c.fill();
    // luz nas bolotas de cima, do lado do sol (direita)
    c.fillStyle = rcfRgb(P.rim, 0.3);
    for (const [x, y, r] of puffs) if (y - r < -0.3) { c.beginPath(); c.arc(x + r * 0.3, y - r * 0.32, r * 0.5, 0, TAU); c.fill(); }
    c.fillStyle = rcfRgb(P.belly, 0.5);
    c.beginPath(); c.ellipse(0, -0.012, 0.47, 0.03, 0, 0, TAU); c.fill();
    c.restore();
  };
}

function rcfDrawClouds(ctx, f, t, k, mini) {
  for (const [x0, y, w, i] of RCF_CLOUDS) {
    const x = ((x0 + t * (5 + i) + 2700) % 5400 + 5400) % 5400 - 2700;
    rcfBlend3(k, (v, a) => Biombo.sprite(ctx, `rcf:nuvem${i}:${v}${mini}`, [-0.6, -0.6, 1.2, 0.62], f.sc, rcfPaintCloud(i, v), x, RCF_H + y, w, { alpha: a * 0.92 }));
  }
}

// ---------- praia distante ----------
function rcfPalm(c, x, base, h, lean, rr) {
  const tx = x + lean * h * 0.45, ty = base - h;
  c.lineCap = 'round';
  c.lineWidth = 2.6 + h * 0.02;
  c.beginPath(); c.moveTo(x, base); c.quadraticCurveTo(x + lean * h * 0.05, base - h * 0.55, tx, ty); c.stroke();
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI / 2 + (i - 3) * 0.48 + (rr() - 0.5) * 0.2, L = h * (0.32 + rr() * 0.12);
    const mx = tx + Math.cos(a) * L * 0.6, my = ty + Math.sin(a) * L * 0.6 - L * 0.12, ex = tx + Math.cos(a) * L, ey = ty + Math.sin(a) * L * 0.7 + L * 0.28;
    c.beginPath(); c.moveTo(tx, ty); c.quadraticCurveTo(mx, my - L * 0.08, ex, ey); c.quadraticCurveTo(mx, my + L * 0.05, tx, ty); c.fill();
  }
}

function rcfPaintBeach(v) {
  return c => {
    const P = RCF_BEACH_PAL[v], H = RCF_H, rr = rng(RCF_SEED + 13);
    // morros baixos de mata atrás da praia, duas camadas
    c.fillStyle = rcfRgb(rcfMix(P.hill, RCF_SEA_PAL[v].hor, 0.35));
    ridge(c, RCF_SEED + 9, -2700, 380, 40, H - 120, H - 40, false); c.fill();
    c.fillStyle = rcfRgb(P.hill);
    ridge(c, RCF_SEED + 5, -2700, 420, 30, H - 70, H - 18, false); c.fill();
    // coqueiral: alto e cheio dos dois lados da vila, ralo na ponta de areia
    c.fillStyle = c.strokeStyle = rcfRgb(P.palm);
    for (let i = 0; i < 64; i++) {
      const x = -2660 + i * 46 + (rr() - 0.5) * 34, h = 70 + rr() * 80, lean = (rr() - 0.5) * 0.9;
      if (x > 300 || (x > -1430 && x < -560 && rr() < 0.75)) continue;
      rcfPalm(c, x, H + 6, h * (x > 0 ? 0.8 : 1), lean, rr);
    }
    rcfPaintVillage(c, P, rr, v);
    // a faixa de areia: grossa na vila, afinando numa ponta para a direita, com a beira molhada
    c.fillStyle = rcfRgb(P.sand);
    c.beginPath(); c.moveTo(-2700, H + 2);
    for (let x = -2700; x <= 520; x += 40) c.lineTo(x, H + 2 - 4 * Math.sin(x * 0.004));
    c.lineTo(600, H + 7);
    for (let x = 540; x >= -2700; x -= 40) c.lineTo(x, H + 7 + 16 * clamp((480 - x) / 900, 0, 1));
    c.closePath(); c.fill();
    c.strokeStyle = rcfRgb(rcfMix(P.sand, [255, 255, 255], 0.55), 0.9); c.lineWidth = 2;
    c.beginPath(); for (let x = -2700; x <= 540; x += 40) c.lineTo(x, H + 7 + 16 * clamp((480 - x) / 900, 0, 1)); c.stroke();
    // jangadas puxadas na areia, de vela arriada
    for (let i = 0; i < 4; i++) {
      const x = -1380 + i * 210 + rr() * 60, y = H + 12;
      c.fillStyle = rcfRgb(P.roof); c.fillRect(x - 16, y - 3, 34, 4);
      c.fillStyle = rcfRgb(rcfMix(P.sail, P.sand, 0.15));
      c.beginPath(); c.moveTo(x - 2, y - 3); c.lineTo(x + 6, y - 34); c.lineTo(x + 18, y - 4); c.closePath(); c.fill();
    }
  };
}

// a vila de pescadores: casas caiadas de telhado de barro, cores de dia, e a capelinha com a torre do sino
function rcfPaintVillage(c, P, rr, v) {
  const H = RCF_H, cols = [[252, 250, 242], [246, 214, 140], [150, 204, 228], [238, 160, 140], [206, 234, 196], [252, 250, 242]];
  for (let i = 0; i < 14; i++) {
    const x = -1420 + i * 60 + rr() * 16, w = 36 + rr() * 22, h = 22 + rr() * 14, base = H + 8;
    if (Math.abs(x + w / 2 - RCF_LIGHTS[1][0]) < 50) continue;
    const wall = v === 2 ? cols[i % cols.length] : P.wall;
    c.fillStyle = rcfRgb(wall); c.fillRect(x, base - h, w, h);
    c.fillStyle = rcfRgb(P.roof);
    c.beginPath(); c.moveTo(x - 5, base - h + 1); c.lineTo(x + w / 2, base - h - 9 - w * 0.16); c.lineTo(x + w + 5, base - h + 1); c.closePath(); c.fill();
    c.fillStyle = rcfRgb(rcfMix(P.palm, wall, 0.25), 0.8);
    c.fillRect(x + w * 0.38, base - h * 0.55, w * 0.22, h * 0.55);
    c.fillRect(x + w * 0.1, base - h * 0.75, w * 0.16, h * 0.22);
  }
  const cx = RCF_LIGHTS[1][0], b = H + 8;
  c.fillStyle = rcfRgb(P.wall); c.fillRect(cx - 26, b - 40, 52, 40); c.fillRect(cx - 9, b - 84, 18, 46);
  c.fillStyle = rcfRgb(P.roof);
  c.beginPath(); c.moveTo(cx - 31, b - 38); c.lineTo(cx, b - 58); c.lineTo(cx + 31, b - 38); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(cx - 12, b - 82); c.lineTo(cx, b - 100); c.lineTo(cx + 12, b - 82); c.closePath(); c.fill();
  c.fillStyle = rcfRgb(P.palm, 0.8); c.fillRect(cx - 7, b - 18, 14, 18); c.beginPath(); c.arc(cx, b - 74, 4, 0, TAU); c.fill();
  c.strokeStyle = rcfRgb(P.roof); c.lineWidth = 2.4;
  c.beginPath(); c.moveTo(cx, b - 100); c.lineTo(cx, b - 116); c.moveTo(cx - 6, b - 109); c.lineTo(cx + 6, b - 109); c.stroke();
}

// três luzes da vila: acesas de noite, apagam até k 0,6 (uma de cada vez)
function rcfDrawLights(ctx, k, t) {
  RCF_LIGHTS.forEach(([x, y], i) => {
    const a = clamp((0.6 - i * 0.07 - k) / 0.18, 0, 1) * (0.85 + 0.15 * Math.sin(t * 3.1 + i * 2));
    if (a <= 0.01) return;
    Biombo.glow(ctx, x, y, 60, [255, 196, 110], 0.6 * a);
    ctx.fillStyle = rcfRgb([255, 234, 170], a);
    ctx.fillRect(x - 4, y - 4, 8, 8);
  });
}

// ---------- mar raso ----------
function rcfPaintSea(v) {
  return c => {
    const P = RCF_SEA_PAL[v], B = RCF_BOX.sea, H = RCF_H, y1 = B[1] + B[3], at = y => clamp((y - B[1]) / B[3], 0, 1);
    const g = c.createLinearGradient(0, B[1], 0, y1);
    g.addColorStop(0, rcfRgb(P.hor)); g.addColorStop(at(H + 16), rcfRgb(P.far)); g.addColorStop(at(H + 220), rcfRgb(P.mid));
    g.addColorStop(at(H + 560), rcfRgb(P.near)); g.addColorStop(1, rcfRgb(P.near));
    c.fillStyle = g; c.fillRect(B[0], B[1], B[2], B[3]);
    const rr = rng(RCF_SEED + 27);
    // bancos de areia claros e manchas de capim e pedra no fundo raso
    for (let i = 0; i < 40; i++) {
      const u = Math.pow(rr(), 0.7), y = lerp(H + 140, -30, u), w = lerp(60, 380, u) * (0.6 + rr()), dark = rr() < 0.35;
      c.fillStyle = rcfRgb(dark ? P.dark : P.sand, dark ? 0.2 : 0.3);
      c.beginPath(); c.ellipse(B[0] + rr() * B[2], y, w, w * lerp(0.04, 0.12, u), 0, 0, TAU); c.fill();
    }
    // arrebentação lá fora, na beira do recife
    c.strokeStyle = rcfRgb(P.surf, 0.75); c.lineCap = 'round';
    for (let x = B[0]; x < B[0] + B[2]; x += 30 + rr() * 60) {
      c.lineWidth = 1.2 + rr() * 1.6;
      const y = H + 64 + Math.sin(x * 0.003) * 8;
      c.beginPath(); c.moveTo(x, y); c.lineTo(x + 18 + rr() * 50, y + (rr() - 0.5) * 2); c.stroke();
    }
    // riscos de onda: curtos e finos perto do horizonte, longos embaixo
    for (let i = 0; i < 520; i++) {
      const u = Math.pow(rr(), 1.25), y = lerp(H + 6, -20, u), L = lerp(8, 90, u) * (0.5 + rr()), lite = rr() < 0.7;
      c.strokeStyle = rcfRgb(lite ? P.streak : P.dark, lite ? lerp(0.25, 0.5, u) : 0.16); c.lineWidth = lerp(0.6, 2.4, u);
      const x = B[0] + rr() * B[2];
      c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + L / 2, y - lerp(0.4, 3, u), x + L, y); c.stroke();
    }
  };
}

// trilha do sol (dia) e da lua (noite) no mar de fundo: traços que piscam, abrindo para a frente
function rcfDrawPath(ctx, x, k, t, sunY) {
  const sun = clamp((k - 0.3) * 3, 0, 1), moon = clamp(1 - k / 0.5, 0, 1), warm = rcfMix([255, 186, 120], [255, 244, 214], clamp((k - 0.45) * 2, 0, 1));
  for (const [px, a, col] of [[x, sun * (sunY < RCF_H + 20 ? 1 : 0), warm], [RCF_MOON.x, moon * 0.85, [226, 234, 255]]]) {
    if (a <= 0.02) continue;
    ctx.fillStyle = rcfRgb(col);
    for (let g = 0; g < 46; g++) {
      const row = g % 23, h1 = Math.sin(g * 78.233 + px) * 43758.5453, u = h1 - Math.floor(h1);
      const fl = Math.sin(t * (2.2 + u * 3) + g * 1.7);
      if (fl < 0.1) continue;
      const y = RCF_H + 5 + row * row * 1.4, spread = 18 + row * 12, w = 12 + row * 3.8;
      ctx.globalAlpha = a * fl * (1 - row / 26) * 0.8;
      ctx.fillRect(px + (u - 0.5) * 2 * spread - w / 2, y, w, 2.6 + row * 0.3);
    }
  }
  ctx.globalAlpha = 1;
}

// ---------- jangadas ----------
function rcfPaintBoat(v) {
  return c => {
    const sail = RCF_SAIL_PAL[v], ink = v === 0 ? 'rgb(36,44,70)' : RCF_INK, wood = v === 0 ? [70, 72, 96] : v === 1 ? [150, 96, 80] : [150, 108, 70];
    c.lineJoin = 'round'; c.lineCap = 'round';
    // jangada: toras amarradas, com a borda de cima clara
    c.fillStyle = rcfRgb(wood); c.strokeStyle = ink; c.lineWidth = 2.2;
    c.beginPath(); c.moveTo(-60, -8); c.lineTo(66, -8); c.lineTo(58, 4); c.lineTo(-54, 4); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = rcfRgb(rcfMix(wood, [255, 240, 210], 0.4)); c.lineWidth = 1.4;
    c.beginPath(); c.moveTo(-56, -6); c.lineTo(62, -6); c.stroke();
    // mastro inclinado, retranca e a vela triangular cheia de vento
    c.strokeStyle = ink; c.lineWidth = 3;
    c.beginPath(); c.moveTo(-6, -8); c.lineTo(4, -144); c.moveTo(-4, -26); c.lineTo(58, -18); c.stroke();
    const g = c.createLinearGradient(-6, 0, 60, 0);
    g.addColorStop(0, rcfRgb(rcfMix(sail, [150, 150, 160], 0.18))); g.addColorStop(1, rcfRgb(sail));
    c.fillStyle = g; c.strokeStyle = ink; c.lineWidth = 2;
    c.beginPath(); c.moveTo(4, -140); c.quadraticCurveTo(48, -86, 58, -20); c.lineTo(-2, -28); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = rcfRgb([120, 120, 130], 0.35); c.lineWidth = 1.2;
    c.beginPath(); c.moveTo(3, -110); c.quadraticCurveTo(28, -72, 34, -24); c.stroke();
    // o pescador sentado, de chapéu de palha
    c.fillStyle = ink;
    c.beginPath(); c.ellipse(-34, -20, 6, 10, -0.2, 0, TAU); c.fill();
    c.beginPath(); c.arc(-33, -34, 5, 0, TAU); c.fill();
    c.fillStyle = rcfRgb(v === 0 ? [120, 120, 140] : [226, 196, 120]);
    c.beginPath(); c.ellipse(-33, -38, 10, 2.6, 0, 0, TAU); c.fill();
  };
}

function rcfDrawBoats(ctx, cam, V, k, t, mini) {
  RCF_BOATS.forEach((b, i) => {
    const f = rcfSkyFrame(cam, V, RCF_P.boat[b.p]);
    ctx.setTransform(f.sc, 0, 0, f.sc, f.gx, f.gy);
    const bob = Math.sin(t * 1.1 + i * 2.1) * 2.2 * b.k, tilt = Math.sin(t * 0.9 + i) * 0.035;
    ctx.save();
    ctx.translate(b.x, b.y + bob); ctx.rotate(tilt); ctx.scale(b.k, b.k);
    // reflexo: a vela de cabeça para baixo, fraca
    ctx.save(); ctx.scale(1, -0.45); ctx.globalAlpha = 0.16;
    Biombo.sprite(ctx, `rcf:jangada:${Math.round(k * 2)}${mini}`, RCF_BOX.boat, f.sc * b.k, rcfPaintBoat(Math.round(k * 2)));
    ctx.restore();
    rcfBlend3(k, (v, a) => Biombo.sprite(ctx, `rcf:jangada:${v}${mini}`, RCF_BOX.boat, f.sc * b.k, rcfPaintBoat(v), 0, 0, 1, { alpha: a }));
    ctx.restore();
  });
}

// ---------- recife do meio ----------
// duas fileiras: a laje baixa de arenito (longe, com poças largas que refletem o céu) e, mais perto, as mesas comidas
// pela água embaixo, com cracas e alga no pé. A água de cada fileira sobe com o nível e as cobre (a laje primeiro)
// contorno de uma pedra: mesa de arenito (mush: larga em cima e comida embaixo, de tampo calombudo) ou laje baixa
function rcfRockShape(rr, x, w, top, mush) {
  const lb = mush ? 0.1 + rr() * 0.12 : 0.02, rb = mush ? 0.1 + rr() * 0.12 : 0.03, notch = mush ? -(10 + rr() * 12) : -5, pts = [];
  const amp = mush ? -top * (0.08 + rr() * 0.1) : 3, ph = rr() * TAU, nl = 2 + rr() * 3;
  pts.push([x + lb * w, 16], [x + lb * w * 0.7, notch * 0.4], [x + lb * w * 0.3, notch], [x - 0.02 * w, top * (0.45 + rr() * 0.2)], [x + 0.01 * w, top * 0.78], [x + 0.05 * w, top * 0.95]);
  for (let u = 0.08; u <= 0.93; u += 0.05) pts.push([x + u * w, top - Math.abs(Math.sin(u * Math.PI * nl + ph)) * amp * 0.8 + (rr() - 0.5) * 3]);
  pts.push([x + 0.96 * w, top * 0.94], [x + 1.01 * w, top * 0.74], [x + 1.02 * w, top * (0.4 + rr() * 0.2)], [x + (1 - rb * 0.3) * w, notch], [x + (1 - rb * 0.7) * w, notch * 0.4], [x + (1 - rb) * w, 16]);
  return pts;
}

// pedra solta e redonda no pé das mesas
function rcfBoulder(rr, x, w, h) {
  const pts = [];
  for (let i = 0; i <= 12; i++) { const a = Math.PI + (i / 12) * Math.PI, k = 0.85 + rr() * 0.25; pts.push([x + Math.cos(a) * w * 0.5 * k, Math.sin(a) * h * k + 8]); }
  pts.push([x + w * 0.5, 16], [x - w * 0.5, 16]);
  return { x: x - w / 2, w, top: -h + 8, deck: 4, pts, pools: [], holes: [] };
}

function rcfBuildRow(seed, x0, x1, o) {
  const rr = rng(seed), out = [];
  for (let x = x0; x < x1;) {
    const w = o.w[0] + rr() * o.w[1], top = -(o.h[0] + rr() * o.h[1]), R = { x, w, top, deck: o.deck, pools: [], holes: [] };
    R.pts = rcfRockShape(rr, x, w, top, o.mush);
    const np = Math.max(o.mush ? 0 : 1, Math.floor(w / o.pool));
    for (let i = 0; i < np; i++) R.pools.push({ x: x + w * (0.16 + ((i + 0.2 + rr() * 0.6) / np) * 0.68), y: top + o.deck * 0.55, rx: o.prx[0] + rr() * o.prx[1], ry: o.pry + rr() * 1.6 });
    for (let i = 0; i < 4; i++) R.holes.push([x + w * (0.12 + rr() * 0.76), top + o.deck + (-top - o.deck) * (0.2 + rr() * 0.5), 3 + rr() * 6]);
    out.push(R);
    const gap = o.gap[0] + rr() * o.gap[1];
    if (o.mush && gap > 90) out.push(rcfBoulder(rr, x + w + gap * (0.3 + rr() * 0.4), 34 + rr() * 50, 16 + rr() * 18));
    x += w + gap;
  }
  return out;
}
const RCF_SHELF = rcfBuildRow(RCF_SEED + 43, -2800, 2800, { w: [420, 700], h: [16, 18], gap: [50, 160], pool: 130, deck: 14, prx: [34, 46], pry: 4.5, mush: false });
const RCF_REEF = rcfBuildRow(RCF_SEED + 41, -2750, 2750, { w: [110, 230], h: [58, 96], gap: [60, 300], pool: 110, deck: 12, prx: [14, 16], pry: 2.6, mush: true });
const RCF_ANCHOR = { x: -560, y: -10 };
const RCF_ROWS = [{ rows: RCF_SHELF, p: 0.2, key: 'laje', water: L => -(3 + 62 * L), deep: 0.45 }, { rows: RCF_REEF, p: 0.34, key: 'recife', water: L => -(6 + 112 * L), deep: 0.15 }];

function rcfRockPath(c, R) { R.pts.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x, y)); c.closePath(); }

function rcfPaintRock(c, R, rr) {
  c.fillStyle = 'rgb(204,170,120)'; c.beginPath(); rcfRockPath(c, R); c.fill();
  c.save(); c.beginPath(); rcfRockPath(c, R); c.clip();
  // tampo claro (visto de cima), estratos na face, buracos de erosão e a sombra do entalhe
  const top = c.createLinearGradient(0, R.top - 6, 0, R.top + R.deck);
  top.addColorStop(0, 'rgb(246,230,192)'); top.addColorStop(1, 'rgb(226,202,156)');
  c.fillStyle = top; c.fillRect(R.x - 4, R.top - 8, R.w + 8, R.deck + 8);
  c.strokeStyle = 'rgba(150,118,80,0.7)'; c.lineWidth = 1.6;
  c.beginPath(); c.moveTo(R.x, R.top + R.deck); for (let u = 0; u <= 1; u += 0.1) c.lineTo(R.x + u * R.w, R.top + R.deck + Math.sin(u * 11 + R.x) * 1.5); c.stroke();
  for (let y = R.top + R.deck + 8; y < -8; y += 7 + rr() * 8) {
    c.strokeStyle = rr() < 0.5 ? 'rgba(164,130,88,0.5)' : 'rgba(240,222,184,0.45)'; c.lineWidth = 1.2 + rr() * 1.4;
    c.beginPath(); c.moveTo(R.x, y); c.lineTo(R.x + R.w, y + (rr() - 0.5) * 5); c.stroke();
  }
  for (const [x, y, r] of R.holes) { c.fillStyle = 'rgba(112,86,58,0.6)'; c.beginPath(); c.ellipse(x, y, r * 1.3, r, 0, 0, TAU); c.fill(); }
  const g = c.createLinearGradient(0, -30, 0, 16);
  g.addColorStop(0, 'rgba(110,88,62,0)'); g.addColorStop(1, 'rgba(92,70,50,0.8)');
  c.fillStyle = g; c.fillRect(R.x, -30, R.w, 46);
  c.restore();
  // franja de alga e cracas no pé
  c.fillStyle = 'rgb(92,136,80)';
  for (let x = R.x + R.w * 0.06; x < R.x + R.w * 0.94; x += 3 + rr() * 5) { const h = 4 + rr() * 9; c.fillRect(x, -9 - h * 0.3, 2, h); }
  for (let i = 0; i < R.w / 7; i++) {
    const x = R.x + R.w * (0.08 + rr() * 0.84), y = -12 - rr() * Math.min(22, -R.top * 0.4), r = 1.3 + rr() * 2;
    c.fillStyle = 'rgb(238,234,222)'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
    c.fillStyle = 'rgba(120,108,94,0.75)'; c.beginPath(); c.arc(x, y, r * 0.42, 0, TAU); c.fill();
  }
  c.strokeStyle = RCF_INK; c.lineWidth = 2; c.lineJoin = 'round';
  c.beginPath(); rcfRockPath(c, R); c.stroke();
}

function rcfPaintAnchor(c) {
  const { x, y } = RCF_ANCHOR;
  c.save(); c.translate(x, y); c.rotate(-0.42);
  c.lineCap = 'round';
  for (const [col, w] of [[RCF_INK, 9], ['rgb(150,82,50)', 5]]) {
    c.strokeStyle = col; c.lineWidth = w;
    c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -92); c.moveTo(-20, -78); c.lineTo(20, -78);
    c.moveTo(-34, -20); c.quadraticCurveTo(-30, 8, 0, 6); c.quadraticCurveTo(30, 8, 34, -20); c.stroke();
    c.beginPath(); c.arc(0, -100, 8, 0, TAU); c.stroke();
  }
  c.fillStyle = 'rgba(196,110,62,0.7)';
  for (let i = 0; i < 8; i++) c.fillRect(-3 + (i % 2) * 2, -10 - i * 10, 3, 4);
  c.restore();
  c.strokeStyle = 'rgb(120,74,50)'; c.lineWidth = 3;
  c.beginPath();
  for (let i = 0; i < 9; i++) { const cx = x + 30 - i * 13, cy = y - 30 + i * 3.6 + Math.sin(i) * 2; c.moveTo(cx + 6, cy); c.ellipse(cx, cy, 6, 3.4, 0.3, 0, TAU); }
  c.stroke();
}

function rcfPaintRow(rows, anchor) {
  return c => {
    const rr = rng(RCF_SEED + 57 + rows.length);
    for (const R of rows) rcfPaintRock(c, R, rr);
    if (anchor) rcfPaintAnchor(c);
  };
}
const RCF_PAINT_ROW = [rcfPaintRow(RCF_SHELF, false), rcfPaintRow(RCF_REEF, true)];

// água de uma fileira: sobe com o nível visível e cobre as pedras; espuma onde ela bate nas que ainda saem
function rcfDrawRowWater(ctx, row, W, f, V, k, t) {
  const yW = row.water(W.level) + Math.sin(t * 0.7) * 1.5, half = V.w / 2 / f.sc + 60, cx = (V.x + V.w / 2 - f.gx) / f.sc;
  const x0 = cx - half, x1 = cx + half, near = rcfAt(RCF_SEA_PAL, 'near', k), mid = rcfAt(RCF_SEA_PAL, 'mid', k);
  const surf = x => yW + Math.sin(x * 0.02 + t * 1.6) * 1.6 + Math.sin(x * 0.007 - t) * 1.2;
  const g = ctx.createLinearGradient(0, yW, 0, 40);
  g.addColorStop(0, rcfRgb(rcfMix(near, mid, row.deep), 0.9)); g.addColorStop(1, rcfRgb(rcfMix(near, mid, row.deep * 0.5), 0.97));
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.moveTo(x0, 40);
  for (let x = x0; x <= x1 + 24; x += 24) ctx.lineTo(x, surf(x));
  ctx.lineTo(x1 + 24, 40); ctx.closePath(); ctx.fill();
  ctx.lineCap = 'round';
  ctx.strokeStyle = rcfRgb([255, 255, 255], 0.65 + 0.2 * Math.sin(t * 2)); ctx.lineWidth = 2.2;
  ctx.beginPath();
  for (const R of row.rows) {
    if (R.top > yW - 2 || R.x + R.w < x0 || R.x > x1) continue;
    for (let x = R.x + R.w * 0.03; x < R.x + R.w * 0.97; x += 10) { const y = surf(x) + Math.sin(x * 0.11 + t * 2.4) * 1.2; ctx.moveTo(x, y); ctx.lineTo(x + 6, y); }
  }
  ctx.stroke();
  ctx.strokeStyle = rcfRgb(rcfMix(near, [255, 255, 255], 0.6), 0.6); ctx.lineWidth = 1.2;
  ctx.beginPath(); for (let x = x0; x <= x1; x += 24) ctx.lineTo(x, surf(x)); ctx.stroke();
  return yW;
}

// poças no tampo das pedras: refletem o céu do momento; somem quando a água as cobre
function rcfDrawPools(ctx, rows, yW, k, t) {
  const sky = typeof Alvorada !== 'undefined' ? rcfMix(Alvorada.tint(k), [140, 200, 236], clamp(k * 1.4 - 0.4, 0, 0.8)) : [180, 220, 240];
  for (const R of rows) for (const P of R.pools) {
    if (R.top > yW - 3) continue;
    ctx.fillStyle = 'rgba(120,96,64,0.55)';
    ctx.beginPath(); ctx.ellipse(P.x, P.y - 0.8, P.rx + 1.5, P.ry + 1, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = rcfRgb(rcfMix(sky, [255, 255, 255], 0.2));
    ctx.beginPath(); ctx.ellipse(P.x, P.y, P.rx, P.ry, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(P.x - P.rx * 0.5 + Math.sin(t * 0.8 + P.x) * 2, P.y - P.ry * 0.2); ctx.lineTo(P.x + P.rx * 0.1 + Math.sin(t * 0.8 + P.x) * 2, P.y - P.ry * 0.2); ctx.stroke();
  }
}

function rcfDrawReef(ctx, cam, V, W, k, t, mini) {
  RCF_ROWS.forEach((row, i) => {
    const f = Biombo.frameOf(cam, V, row.p);
    ctx.setTransform(f.sc, 0, 0, f.sc, f.gx, f.gy);
    Biombo.sprite(ctx, `rcf:${row.key}${mini}`, RCF_BOX.reef, f.sc, RCF_PAINT_ROW[i], 0, 0, 1, { res: 0.85 });
    rcfTintPath(ctx, k, 0.62, c => { for (const R of row.rows) rcfRockPath(c, R); });
    rcfDrawPools(ctx, row.rows, row.water(W.level), k, t);
    rcfDrawRowWater(ctx, row, W, f, V, k, t);
  });
}

// ---------- fundo inteiro ----------
function rcfDrawBack(ctx, cam, V, W, t) {
  const k = rcfK(), mini = rcfMini(V);
  if (typeof Alvorada !== 'undefined') Alvorada.sky(ctx, V, k, { stops: RCF_SKIES, key: 'rcf', time: t });
  const fs = rcfSkyFrame(cam, V, RCF_P.sky);
  ctx.setTransform(fs.sc, 0, 0, fs.sc, fs.gx, fs.gy);
  let sunY = RCF_H + 999;
  if (typeof Alvorada !== 'undefined') {
    Alvorada.drawMoon(ctx, RCF_MOON.x, RCF_MOON.y, RCF_MOON.r, k);
    sunY = Alvorada.drawSun(ctx, RCF_SUN.x, RCF_H, RCF_SUN.r, k, { rise: RCF_SUN.rise });
  }
  rcfDrawClouds(ctx, fs, t, k, mini);
  const fb = rcfSkyFrame(cam, V, RCF_P.beach);
  rcfBlend3(k, (v, a) => { ctx.setTransform(fb.sc, 0, 0, fb.sc, fb.gx, fb.gy); Biombo.sprite(ctx, `rcf:praia:${v}${mini}`, RCF_BOX.beach, fb.sc, rcfPaintBeach(v), 0, 0, 1, { alpha: a, soft: 0.2, haze: RCF_HAZE[v] }); });
  ctx.setTransform(fb.sc, 0, 0, fb.sc, fb.gx, fb.gy);
  rcfDrawLights(ctx, k, t);
  const fm = rcfSkyFrame(cam, V, RCF_P.sea);
  rcfBlend3(k, (v, a) => { ctx.setTransform(fm.sc, 0, 0, fm.sc, fm.gx, fm.gy); Biombo.sprite(ctx, `rcf:mar:${v}${mini}`, RCF_BOX.sea, fm.sc, rcfPaintSea(v), 0, 0, 1, { alpha: a, res: 0.65 }); });
  ctx.setTransform(fm.sc, 0, 0, fm.sc, fm.gx, fm.gy);
  rcfDrawPath(ctx, RCF_SUN.x, k, t, sunY);
  if (typeof Alvorada !== 'undefined') Alvorada.horizon(ctx, V, fm.gy + RCF_H * fm.sc, k, 180);
  rcfDrawBoats(ctx, cam, V, k, t, mini);
  rcfDrawReef(ctx, cam, V, W, k, t, mini);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
}

// céu do recife: noite funda, aurora rosada, dia de céu tropical
const RCF_SKIES = [
  [[0, [8, 14, 38]], [0.45, [22, 36, 78]], [0.75, [56, 76, 124]], [1, [104, 120, 162]]],
  [[0, [48, 58, 116]], [0.35, [128, 104, 168]], [0.6, [240, 156, 136]], [0.8, [255, 202, 152]], [1, [255, 228, 192]]],
  [[0, [64, 150, 222]], [0.5, [128, 198, 238]], [0.8, [200, 232, 246]], [1, [240, 248, 244]]],
];

// ---------- paredes: blocos de recife mais altos ----------
const RCF_WALL_EDGE = [[0, 30], [-4, -40], [10, -120], [2, -200], [-8, -270], [8, -340], [20, -420], [6, -500], [26, -560], [70, -600], [130, -612], [200, -596], [320, -620], [480, -606], [720, -630]];

function rcfWallPath(c, s, x0) {
  const X = d => x0 + s * d;
  RCF_WALL_EDGE.forEach(([d, y], i) => c[i ? 'lineTo' : 'moveTo'](X(d), y));
  c.lineTo(X(720), 30); c.closePath();
}

function rcfPaintWall(c, s, x0) {
  const X = d => x0 + s * d, rr = rng(RCF_SEED + (s > 0 ? 71 : 73));
  const g = c.createLinearGradient(0, -640, 0, 30);
  g.addColorStop(0, 'rgb(234,212,168)'); g.addColorStop(0.6, 'rgb(208,178,128)'); g.addColorStop(1, 'rgb(150,120,84)');
  c.fillStyle = g; c.beginPath(); rcfWallPath(c, s, x0); c.fill();
  c.save(); c.beginPath(); rcfWallPath(c, s, x0); c.clip();
  // estratos inclinados, buracos de erosão e o tampo claro
  for (let y = -600; y < 0; y += 14 + rr() * 22) {
    c.strokeStyle = rr() < 0.55 ? 'rgba(160,126,86,0.5)' : 'rgba(246,230,196,0.5)'; c.lineWidth = 2 + rr() * 3;
    c.beginPath(); c.moveTo(X(0), y); c.lineTo(X(720), y - 26 - rr() * 20); c.stroke();
  }
  for (let i = 0; i < 18; i++) {
    const d = 30 + rr() * 600, y = -60 - rr() * 500, r = 6 + rr() * 18;
    c.fillStyle = 'rgba(110,84,56,0.6)'; c.beginPath(); c.ellipse(X(d), y, r * 1.3, r, 0, 0, TAU); c.fill();
    c.fillStyle = 'rgba(250,236,204,0.55)'; c.beginPath(); c.ellipse(X(d) - s * r * 0.3, y - r * 0.6, r * 0.9, r * 0.25, 0, 0, TAU); c.fill();
  }
  c.fillStyle = 'rgb(242,224,184)'; c.fillRect(Math.min(X(0), X(720)), -640, 720, 30);
  // pé do bloco: alga verde, faixa de cracas e ouriços nos buracos
  const ga = c.createLinearGradient(0, -70, 0, 30);
  ga.addColorStop(0, 'rgba(84,112,70,0)'); ga.addColorStop(0.5, 'rgba(84,118,72,0.7)'); ga.addColorStop(1, 'rgba(60,80,56,0.9)');
  c.fillStyle = ga; c.fillRect(Math.min(X(0), X(720)), -70, 720, 100);
  for (let i = 0; i < 160; i++) {
    const d = rr() * 300, y = -24 - Math.pow(rr(), 1.6) * 150, r = 2 + rr() * 3.4;
    c.fillStyle = 'rgb(232,226,212)'; c.beginPath(); c.moveTo(X(d) - r, y + r * 0.6); c.lineTo(X(d) - r * 0.45, y - r * 0.7); c.lineTo(X(d) + r * 0.45, y - r * 0.7); c.lineTo(X(d) + r, y + r * 0.6); c.closePath(); c.fill();
    c.fillStyle = 'rgba(96,86,76,0.8)'; c.fillRect(X(d) - r * 0.3, y - r * 0.7, r * 0.6, r * 0.4);
  }
  for (let i = 0; i < 4; i++) rcfUrchin(c, X(40 + i * 90 + rr() * 40), -30 - rr() * 60, 9 + rr() * 5, rr);
  c.restore();
  c.strokeStyle = RCF_INK; c.lineWidth = 4; c.lineJoin = 'round';
  c.beginPath(); RCF_WALL_EDGE.forEach(([d, y], i) => c[i ? 'lineTo' : 'moveTo'](X(d), y)); c.stroke();
  c.strokeStyle = 'rgba(255,244,214,0.6)'; c.lineWidth = 2;
  c.beginPath(); RCF_WALL_EDGE.forEach(([d, y], i) => c[i ? 'lineTo' : 'moveTo'](X(d + 7), y + 3)); c.stroke();
}

function rcfUrchin(c, x, y, r, rr) {
  c.strokeStyle = 'rgb(44,26,52)'; c.lineWidth = 1.3;
  c.beginPath();
  for (let i = 0; i < 18; i++) { const a = (i / 18) * TAU + rr() * 0.2, L = r * (1.5 + rr() * 0.6); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L * 0.8); }
  c.stroke();
  c.fillStyle = 'rgb(58,32,70)'; c.beginPath(); c.ellipse(x, y, r, r * 0.8, 0, 0, TAU); c.fill();
  c.fillStyle = 'rgba(170,120,200,0.5)'; c.beginPath(); c.ellipse(x - r * 0.3, y - r * 0.35, r * 0.35, r * 0.2, 0, 0, TAU); c.fill();
}

function rcfDrawWall(ctx, s, x0) {
  const W = RecifeWorld, scale = typeof G !== 'undefined' && G && G.cam ? G.cam.s : 1, k = rcfK();
  const box = s > 0 ? [x0 - 10, -660, 760, 700] : [x0 - 750, -660, 760, 700];
  Biombo.sprite(ctx, 'rcf:parede' + s, box, scale, c => rcfPaintWall(c, s, x0), 0, 0, 1, { res: 0.75 });
  rcfTintPath(ctx, k, 0.55, c => rcfWallPath(c, s, x0));
  // faixa molhada: a maré escurece o bloco até onde a água chega
  const h = 26 + 160 * W.level, x = Math.min(x0, x0 + s * 720);
  const g = ctx.createLinearGradient(0, -h - 30, 0, 0);
  g.addColorStop(0, 'rgba(70,56,40,0)'); g.addColorStop(0.3, 'rgba(70,56,40,0.32)'); g.addColorStop(1, 'rgba(56,48,36,0.42)');
  ctx.save(); ctx.beginPath(); rcfWallPath(ctx, s, x0); ctx.clip();
  ctx.fillStyle = g; ctx.fillRect(x, -h - 30, 720, h + 60);
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(x0, -h); ctx.lineTo(x0 + s * 720, -h - 12); ctx.stroke();
  // cicatrizes claras onde as cracas caíram
  for (const sc of W.scars[s]) {
    for (let j = 0; j < 4; j++) {
      const dx = s * (sc.d + (j % 2) * sc.r * 1.4), dy = sc.y + (j >> 1) * sc.r * 1.1 - sc.r * 0.5;
      ctx.fillStyle = 'rgba(248,238,216,0.8)'; ctx.beginPath(); ctx.ellipse(x0 + dx, dy, sc.r * 0.6, sc.r * 0.45, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = 'rgba(150,120,86,0.6)'; ctx.beginPath(); ctx.ellipse(x0 + dx, dy + 0.5, sc.r * 0.25, sc.r * 0.18, 0, 0, TAU); ctx.fill();
    }
  }
  ctx.restore();
}
