// Mar da Serenidade, a pintura: céu preto com estrelas firmes e a Terra em fase, montanhas baixas e claras no horizonte,
// a planície de regolito subindo até elas (o fundo claro da faixa da luta), o módulo de pouso com a folha dourada, o
// jipe e o refletor no meio, a bandeira lisa, o chão com pegadas e marcas de queda e pedras escuras e baixas na frente.
// O sol vem baixo da esquerda: sombras longas para a direita. O que é parado vai em folhas do Biombo; o que se move
// (estrelas, Terra girando, estação, bandeira, antenas, poeira, pedras, pegadas, meteoros) é desenhado por cima.
'use strict';

const LUN_INK = 'rgb(58,58,64)';
const LUN_SPACE = 'rgb(5,6,10)';
const LUN_DUST = 'rgba(244,242,234,0.95)';
const LUN_RAD = Math.PI / 180;
// folhas, nas unidades de cada camada ([x, y, w, h]; y = 0 é sempre a linha do chão)
const LUN_BOX = {
  hills: [-2700, -880, 5400, 180],
  plain: [-2700, LUN_HORIZON - 4, 5400, 44 - LUN_HORIZON],   // até pouco abaixo da linha do chão: dali o chão da luta cobre
  earth: [-LUN_EARTH.R * 1.4, -LUN_EARTH.R * 1.4, LUN_EARTH.R * 2.8, LUN_EARTH.R * 2.8],
  lander: [-190, -330, 470, 350],
  rover: [-180, -150, 430, 170],
  reflector: [-60, -64, 210, 74],
  floor: [-1800, -40, 3600, 270],   // da fusão com a planície até abaixo da tela no plano mais aberto
};
const LUN_REFLECTOR = { x: -240, base: -138 };

// estrelas firmes: posição e tamanho sorteados uma vez (camada do céu)
const LUN_STARS = (() => {
  const rr = rng(LUN_SEED + 11), out = [[], [], []];
  for (let i = 0; i < 200; i++) {
    const x = -2700 + rr() * 5400, y = -1900 + rr() * (1900 + LUN_HORIZON - 30), b = rr();
    out[b < 0.62 ? 0 : b < 0.92 ? 1 : 2].push(x, y);
  }
  return out;
})();

// continentes (longitude, latitude em graus) e faixas de nuvem (latitude, longitude inicial, comprimento)
const LUN_LANDS = [
  [[-100, 50], [-80, 60], [-60, 50], [-80, 30], [-95, 18], [-80, 8], [-60, 5], [-40, -5], [-38, -20], [-55, -35], [-70, -52], [-75, -20], [-80, 0], [-105, 20], [-120, 35], [-125, 50]],
  [[-15, 35], [0, 50], [20, 55], [40, 45], [35, 30], [50, 12], [42, -12], [35, -34], [18, -34], [10, -5], [-15, 10], [-17, 22]],
  [[40, 45], [60, 60], [100, 72], [140, 65], [150, 50], [120, 25], [105, 10], [80, 8], [70, 22], [55, 25]],
  [[115, -20], [130, -12], [145, -15], [152, -28], [140, -38], [118, -33]],
];
const LUN_CLOUDS = [[48, -150, 110], [30, 10, 80], [-8, -60, 140], [-42, 60, 120], [12, 120, 90], [58, 40, 100]];

// ---------- céu ----------
function lunSkySheet(ctx, cam, V, p, key, box, paint, o) {
  const f = lunSkyFrame(cam, V, p), mini = typeof Display !== 'undefined' && Display.view && V !== Display.view ? '@mini' : '';
  ctx.setTransform(f.sc, 0, 0, f.sc, f.gx, f.gy);
  Biombo.sprite(ctx, key + mini, box, f.sc, paint, 0, 0, 1, o || {});
  return f;
}

function lunDrawStars(ctx, f) {
  const px = 1 / f.sc;
  ['rgba(200,204,220,0.55)', 'rgba(236,238,248,0.85)', 'rgb(255,255,255)'].forEach((col, k) => {
    const L = LUN_STARS[k], s = px * (1.3 + k * 0.9);
    ctx.fillStyle = col;
    ctx.beginPath();
    for (let i = 0; i < L.length; i += 2) ctx.rect(L[i], L[i + 1], s, s);
    ctx.fill();
  });
}

// estação: um ponto firme que cruza o céu, com os painéis num traço fino
function lunDrawStation(ctx, f, W) {
  const P = lunStation(W);
  if (!P) return;
  const px = 1 / f.sc;
  ctx.fillStyle = 'rgba(255,252,240,0.95)';
  ctx.fillRect(P[0] - px * 1.5, P[1] - px * 1.5, px * 3, px * 3);
  ctx.fillStyle = 'rgba(220,226,255,0.6)';
  ctx.fillRect(P[0] - px * 5, P[1] - px * 0.5, px * 10, px);
}

// ---------- Terra ----------
function lunPaintEarth(c) {
  const R = LUN_EARTH.R;
  const halo = c.createRadialGradient(0, 0, R * 0.96, 0, 0, R * 1.36);
  halo.addColorStop(0, 'rgba(120,180,255,0.42)'); halo.addColorStop(1, 'rgba(120,180,255,0)');
  c.fillStyle = halo;
  c.fillRect(-R * 1.4, -R * 1.4, R * 2.8, R * 2.8);
  const sea = c.createRadialGradient(-R * 0.38, -R * 0.3, R * 0.1, 0, 0, R);
  sea.addColorStop(0, 'rgb(104,166,236)'); sea.addColorStop(0.6, 'rgb(44,96,184)'); sea.addColorStop(1, 'rgb(22,50,118)');
  c.fillStyle = sea;
  c.beginPath(); c.arc(0, 0, R, 0, TAU); c.fill();
}

// lado da noite (o sol está à esquerda): entre a borda da direita e o terminador
function lunPaintNight(c) {
  const R = LUN_EARTH.R;
  for (const [w, a] of [[0.5, 0.45], [0.36, 0.9]]) {
    c.fillStyle = `rgba(4,6,16,${a})`;
    c.beginPath();
    c.arc(0, 0, R + 0.5, -Math.PI / 2, Math.PI / 2);
    c.ellipse(0, 0, R * w, R + 0.5, 0, Math.PI / 2, -Math.PI / 2, true);
    c.closePath(); c.fill();
  }
  c.strokeStyle = 'rgba(214,236,255,0.7)'; c.lineWidth = R * 0.03;
  c.beginPath(); c.arc(0, 0, R * 0.99, Math.PI * 0.55, Math.PI * 1.45); c.stroke();
}

function lunGlobe(R, lon, lat, rot, out) {
  const d = lon * LUN_RAD - rot, cl = Math.cos(lat * LUN_RAD);
  const front = Math.cos(d) >= 0;
  out[0] = front ? R * cl * Math.sin(d) : R * cl * Math.sign(Math.sin(d) || 1);
  out[1] = -R * Math.sin(lat * LUN_RAD);
  return front;
}

// continentes e nuvens giram por cima da folha do mar (só o que está do lado de cá)
function lunDrawEarthSurface(ctx, rot) {
  const R = LUN_EARTH.R, P = [0, 0];
  ctx.save();
  ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.clip();
  ctx.fillStyle = 'rgb(126,150,92)';
  for (const land of LUN_LANDS) {
    let seen = false;
    ctx.beginPath();
    land.forEach(([lon, lat], i) => {
      seen = lunGlobe(R, lon, lat, rot, P) || seen;
      if (i) ctx.lineTo(P[0], P[1]); else ctx.moveTo(P[0], P[1]);
    });
    if (seen) ctx.fill();
  }
  ctx.fillStyle = 'rgba(250,252,255,0.92)';
  ctx.beginPath(); ctx.ellipse(0, -R * 0.97, R * 0.42, R * 0.1, 0, 0, TAU); ctx.ellipse(0, R * 0.97, R * 0.5, R * 0.12, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.72)'; ctx.lineWidth = R * 0.07; ctx.lineCap = 'round';
  ctx.beginPath();
  for (const [lat, lon0, len] of LUN_CLOUDS) {
    let open = false;
    for (let k = 0; k <= 8; k++) {
      if (!lunGlobe(R, lon0 + (len * k) / 8 + rot * 20, lat + Math.sin(k) * 4, rot, P)) { open = false; continue; }
      if (open) ctx.lineTo(P[0], P[1]); else ctx.moveTo(P[0], P[1]);
      open = true;
    }
  }
  ctx.stroke();
  ctx.restore();
}

// a Terra nunca sobe para trás da barra de vida: no plano fechado ela desce e nasce por trás das montanhas
const LUN_HUD_CLEAR = 0.115;

function lunDrawEarth(ctx, f, V, W, mini) {
  const E = LUN_EARTH, top = f.gy + (E.y - E.R) * f.sc, min = V.y + V.h * LUN_HUD_CLEAR;
  const y = E.y + Math.max(0, (min - top) / f.sc);
  Biombo.sprite(ctx, 'lun:terra' + mini, LUN_BOX.earth, f.sc, lunPaintEarth, E.x, y);
  ctx.save();
  ctx.translate(E.x, y);
  lunDrawEarthSurface(ctx, W.earth);
  ctx.restore();
  Biombo.sprite(ctx, 'lun:terra-noite' + mini, LUN_BOX.earth, f.sc, lunPaintNight, E.x, y);
}

// ---------- montanhas e planície (folhas) ----------
// cada serra é pintada duas vezes: escura e, um pouco à esquerda e acima, clara (a sombra fica no lado direito)
function lunPaintHills(c) {
  const B = LUN_BOX.hills;
  for (const [seed, top, low, dark, lit] of [[31, -850, -770, 200, 226], [47, -800, -724, 178, 210]]) {
    c.fillStyle = `rgb(${dark},${dark},${dark + 3})`;
    ridge(c, seed, B[0], B[0] + B[2], 22, top, low, false); c.fill();
    c.save(); c.translate(-16, -3);
    c.fillStyle = `rgb(${lit},${lit},${lit + 1})`;
    ridge(c, seed, B[0], B[0] + B[2], 22, top, low, false); c.fill();
    c.restore();
  }
}

function lunCrater(c, x, y, r, flat) {
  const ry = r * flat;
  c.fillStyle = 'rgba(232,231,226,0.32)';
  c.beginPath(); c.ellipse(x + r * 0.15, y, r * 1.6, ry * 1.6, 0, 0, TAU); c.fill();
  c.fillStyle = 'rgb(146,145,142)';
  c.beginPath(); c.ellipse(x, y, r, ry, 0, 0, TAU); c.fill();
  c.fillStyle = 'rgb(184,182,178)';
  c.beginPath(); c.ellipse(x + r * 0.24, y + ry * 0.1, r * 0.74, ry * 0.78, 0, 0, TAU); c.fill();
  c.strokeStyle = 'rgba(244,243,238,0.85)'; c.lineWidth = Math.max(1, r * 0.08);
  c.beginPath(); c.ellipse(x, y, r, ry, 0, -Math.PI * 0.45, Math.PI * 0.45); c.stroke();
}

function lunPaintPlain(c) {
  const B = LUN_BOX.plain, H = LUN_HORIZON, y1 = B[1] + B[3];
  const g = c.createLinearGradient(0, H, 0, y1);
  const at = y => clamp((y - H) / (y1 - H), 0, 1);
  g.addColorStop(0, 'rgb(170,169,166)'); g.addColorStop(at(-420), 'rgb(192,191,187)');
  g.addColorStop(at(0), 'rgb(214,212,207)'); g.addColorStop(1, 'rgb(212,210,205)');
  c.fillStyle = g;
  c.fillRect(B[0], H, B[2], y1 - H);
  const rr = rng(LUN_SEED + 23);
  // crateras: mais achatadas e menores perto do horizonte
  for (let i = 0; i < 70; i++) {
    const u = Math.pow(rr(), 0.8), y = lerp(H + 14, -30, u), r = lerp(10, 64, u) * (0.5 + rr() * 0.8);
    lunCrater(c, B[0] + rr() * B[2], y, r, lerp(0.09, 0.26, u));
  }
  // pedrinhas com a sombra longa para a direita
  for (let i = 0; i < 460; i++) {
    const u = rr(), y = lerp(H + 6, 40, u), s = lerp(1.4, 5, u) * (0.6 + rr() * 0.8), x = B[0] + rr() * B[2];
    c.fillStyle = 'rgba(120,119,116,0.45)';
    c.fillRect(x, y - s * 0.2, s * 3, s * 0.4);
    c.fillStyle = rr() < 0.5 ? 'rgb(150,149,146)' : 'rgb(230,229,224)';
    c.fillRect(x - s / 2, y - s / 2, s, s * 0.7);
  }
}

// ---------- meio: módulo de pouso, jipe, refletor ----------
function lunShadow(c, x0, x1, y, h) {
  c.fillStyle = 'rgba(70,70,76,0.32)';
  c.beginPath(); c.moveTo(x0, y); c.lineTo(x1, y - h * 0.3); c.lineTo(x1 + 20, y + h * 0.5); c.lineTo(x0, y + h); c.closePath(); c.fill();
}

function lunPaintLander(c) {
  lunShadow(c, -60, 270, -4, 18);
  c.lineCap = 'round'; c.lineJoin = 'round';
  // pernas de trás, mais escuras
  c.strokeStyle = 'rgb(120,118,112)'; c.lineWidth = 7;
  c.beginPath(); c.moveTo(-52, -120); c.lineTo(-108, -10); c.moveTo(52, -120); c.lineTo(108, -10); c.stroke();
  // estágio de descida: caixa com folha dourada amassada
  c.fillStyle = 'rgb(206,160,72)';
  c.strokeStyle = LUN_INK; c.lineWidth = 3;
  c.beginPath(); c.moveTo(-86, -196); c.lineTo(86, -196); c.lineTo(96, -112); c.lineTo(-96, -112); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = 'rgb(236,198,108)';
  c.beginPath(); c.moveTo(-86, -196); c.lineTo(-10, -196); c.lineTo(-22, -112); c.lineTo(-96, -112); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(120,84,30,0.55)'; c.lineWidth = 1.6;
  const rr = rng(LUN_SEED + 61);
  c.beginPath();
  for (let i = 0; i < 16; i++) { const x = -80 + rr() * 160, y = -190 + rr() * 72; c.moveTo(x, y); c.lineTo(x + (rr() - 0.5) * 30, y + 8 + rr() * 14); }
  c.stroke();
  // plataforma de cima (o estágio de subida já partiu) e a escada
  c.fillStyle = 'rgb(188,188,184)'; c.strokeStyle = LUN_INK; c.lineWidth = 3;
  c.fillRect(-70, -212, 140, 16); c.strokeRect(-70, -212, 140, 16);
  c.strokeStyle = 'rgb(214,214,210)'; c.lineWidth = 3;
  c.beginPath(); c.moveTo(-34, -112); c.lineTo(-58, -14); c.moveTo(-18, -112); c.lineTo(-42, -14);
  for (let k = 1; k < 7; k++) { const y = -112 + k * 14; c.moveTo(-34 - k * 3.4, y); c.lineTo(-18 - k * 3.4, y); }
  c.stroke();
  // pernas da frente abertas, com sapatas
  for (const s of [-1, 1]) {
    c.strokeStyle = LUN_INK; c.lineWidth = 9;
    c.beginPath(); c.moveTo(s * 90, -150); c.lineTo(s * 158, -16); c.moveTo(s * 94, -116); c.lineTo(s * 150, -40); c.stroke();
    c.strokeStyle = 'rgb(214,212,206)'; c.lineWidth = 5;
    c.beginPath(); c.moveTo(s * 90, -150); c.lineTo(s * 158, -16); c.moveTo(s * 94, -116); c.lineTo(s * 150, -40); c.stroke();
    c.fillStyle = 'rgb(196,194,188)'; c.strokeStyle = LUN_INK; c.lineWidth = 2.4;
    c.beginPath(); c.ellipse(s * 160, -10, 26, 8, 0, 0, TAU); c.fill(); c.stroke();
  }
}

function lunPaintRover(c) {
  lunShadow(c, -120, 240, -4, 14);
  c.lineCap = 'round'; c.lineJoin = 'round';
  // chassi e para-lamas
  c.fillStyle = 'rgb(180,180,176)'; c.strokeStyle = LUN_INK; c.lineWidth = 3;
  c.fillRect(-140, -66, 280, 14); c.strokeRect(-140, -66, 280, 14);
  for (const x of [-96, 96]) {
    c.fillStyle = 'rgb(206,170,96)';
    c.beginPath(); c.arc(x, -40, 40, Math.PI, TAU); c.closePath(); c.fill(); c.stroke();
  }
  // bancos e o console
  c.fillStyle = 'rgb(150,150,148)';
  c.fillRect(-60, -100, 40, 34); c.fillRect(0, -100, 40, 34); c.strokeRect(-60, -100, 40, 34); c.strokeRect(0, -100, 40, 34);
  c.fillRect(70, -112, 30, 46); c.strokeRect(70, -112, 30, 46);
  // rodas de malha de arame
  for (const x of [-96, 96]) {
    c.fillStyle = 'rgb(96,96,98)';
    c.beginPath(); c.arc(x, -30, 30, 0, TAU); c.fill(); c.stroke();
    c.strokeStyle = 'rgba(200,200,196,0.75)'; c.lineWidth = 1.4;
    c.beginPath();
    for (let k = 0; k < 8; k++) { const a = (k / 8) * TAU; c.moveTo(x, -30); c.lineTo(x + Math.cos(a) * 28, -30 + Math.sin(a) * 28); }
    c.stroke();
    c.strokeStyle = LUN_INK; c.lineWidth = 3;
  }
}

function lunPaintReflector(c) {
  lunShadow(c, -20, 140, -2, 8);
  c.strokeStyle = LUN_INK; c.lineWidth = 3; c.lineCap = 'round';
  c.beginPath(); c.moveTo(-30, -24); c.lineTo(-40, 0); c.moveTo(30, -24); c.lineTo(40, 0); c.stroke();
  c.fillStyle = 'rgb(120,124,136)';
  c.beginPath(); c.moveTo(-46, -30); c.lineTo(46, -46); c.lineTo(52, -22); c.lineTo(-40, -8); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = 'rgba(220,230,255,0.75)';
  for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) c.fillRect(-36 + i * 21 + j * 2, -32 + j * 10 - i * 3.6, 14, 7);
}

// antena: mastro e prato, inclinados pelo balanço (sem ar, demora a parar)
function lunAntenna(ctx, x, y, len, a, dish) {
  const tx = x + Math.sin(a) * len, ty = y - Math.cos(a) * len;
  ctx.lineCap = 'round';
  ctx.strokeStyle = LUN_INK; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(tx, ty); ctx.stroke();
  ctx.strokeStyle = 'rgb(220,220,216)'; ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(tx, ty); ctx.stroke();
  ctx.save();
  ctx.translate(tx, ty); ctx.rotate(a - 0.5);
  ctx.fillStyle = 'rgb(238,238,232)'; ctx.strokeStyle = LUN_INK; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.ellipse(0, -dish * 0.2, dish, dish * 0.42, 0, Math.PI, TAU); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore();
}

function lunDrawMid(ctx, cam, V, W, mini) {
  const f = Biombo.frameOf(cam, V, LUN_P.mid);
  ctx.setTransform(f.sc, 0, 0, f.sc, f.gx, f.gy);
  Biombo.sprite(ctx, 'lun:jipe' + mini, LUN_BOX.rover, f.sc, lunPaintRover, LUN_ROVER.x, LUN_ROVER.base);
  lunAntenna(ctx, LUN_ROVER.x + 120, LUN_ROVER.base - 66, 70, W.dish.a, 24);
  Biombo.sprite(ctx, 'lun:refletor' + mini, LUN_BOX.reflector, f.sc, lunPaintReflector, LUN_REFLECTOR.x, LUN_REFLECTOR.base);
  Biombo.sprite(ctx, 'lun:modulo' + mini, LUN_BOX.lander, f.sc, lunPaintLander, LUN_LANDER.x, LUN_LANDER.base);
  lunAntenna(ctx, LUN_LANDER.x + 44, LUN_LANDER.base - 212, 96, W.antenna.a, 20);
}

// ---------- bandeira ----------
function lunDrawFlag(ctx, cam, V, W) {
  const f = Biombo.frameOf(cam, V, LUN_P.flag), F = LUN_FLAG, P = W.flag.rope.pts, top = F.base - F.pole;
  ctx.setTransform(f.sc, 0, 0, f.sc, f.gx, f.gy);
  ctx.fillStyle = 'rgba(70,70,76,0.3)';
  ctx.beginPath(); ctx.moveTo(F.x, F.base); ctx.lineTo(F.x + 300, F.base - 6); ctx.lineTo(F.x + 300, F.base + 2); ctx.closePath(); ctx.fill();
  // pano: da haste até a borda livre (a corda), fechando reto embaixo até o mastro
  ctx.lineJoin = 'round';
  const cloth = ctx.createLinearGradient(0, top, 0, top + F.cloth);
  cloth.addColorStop(0, 'rgb(248,247,242)'); cloth.addColorStop(1, 'rgb(222,220,212)');
  ctx.fillStyle = cloth; ctx.strokeStyle = LUN_INK; ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(F.x + 3, top);
  for (const p of P) ctx.lineTo(p[0], p[1]);
  ctx.lineTo(F.x + 3, top + F.cloth);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  // dobras: seguem a borda livre, mais marcadas quanto mais ela se afasta do lugar
  const sw = clamp(Math.abs(P[P.length - 1][0] - P[0][0]) / 30, 0, 1);
  ctx.strokeStyle = `rgba(150,148,142,${(0.06 + 0.5 * sw).toFixed(3)})`; ctx.lineWidth = 1.4;
  ctx.beginPath();
  for (const u of [0.35, 0.62, 0.84]) {
    ctx.moveTo(F.x + 3 + (F.rod - 3) * u, top + 3);
    for (let i = 1; i < P.length; i++) ctx.lineTo(lerp(F.x + 3, P[i][0], u), lerp(top, P[i][1], 1) - (1 - u) * 2);
  }
  ctx.stroke();
  // bainha da haste
  ctx.strokeStyle = 'rgba(176,174,166,0.8)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(F.x + 3, top + 4); ctx.lineTo(F.x + F.rod, top + 4); ctx.stroke();
  // mastro e haste
  ctx.lineCap = 'round';
  for (const [col, w] of [[LUN_INK, 6], ['rgb(232,232,228)', 3]]) {
    ctx.strokeStyle = col; ctx.lineWidth = w;
    ctx.beginPath(); ctx.moveTo(F.x, F.base); ctx.lineTo(F.x, top - 6); ctx.moveTo(F.x, top); ctx.lineTo(F.x + F.rod, top); ctx.stroke();
  }
}

// ---------- fundo: micrometeoritos e crateras novas ----------
function lunDrawGrains(ctx, W, p) {
  ctx.fillStyle = 'rgba(120,118,112,0.45)';
  ctx.beginPath();
  for (const g of W.grains) if (g.p === p) ctx.rect(g.x + 0.7, g.y + 0.7, g.s, g.s);
  ctx.fill();
  ctx.fillStyle = LUN_DUST;
  ctx.beginPath();
  for (const g of W.grains) if (g.p === p) ctx.rect(g.x, g.y, g.s, g.s);
  ctx.fill();
}

function lunDrawBackLayer(ctx, cam, V, W) {
  const f = Biombo.frameOf(cam, V, LUN_P.back);
  ctx.setTransform(f.sc, 0, 0, f.sc, f.gx, f.gy);
  for (const c of W.craters) {
    lunCrater(ctx, c.x, c.y, c.r, 0.24);
    if (c.age < 0.4) Biombo.glow(ctx, c.x, c.y - 4, c.r * 4, [255, 252, 236], 1 - c.age / 0.4);
  }
  ctx.lineCap = 'round';
  for (const m of W.meteors) {
    if (m.delay > 0) continue;
    const u = m.fall / LUN_METEOR_FALL, dx = -900 * m.slant, dy = -1500;
    const hx = m.x + dx * (1 - u), hy = m.y + dy * (1 - u), L = 0.16;
    ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(hx - dx * L, hy - dy * L); ctx.stroke();
    ctx.strokeStyle = 'rgba(200,214,255,0.35)'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(hx - dx * L, hy - dy * L); ctx.lineTo(hx - dx * L * 2.4, hy - dy * L * 2.4); ctx.stroke();
  }
  lunDrawGrains(ctx, W, LUN_P.back);
}

// ---------- fundo inteiro ----------
function lunDrawBack(ctx, cam, V, W) {
  const mini = typeof Display !== 'undefined' && Display.view && V !== Display.view ? '@mini' : '';
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = LUN_SPACE;
  ctx.fillRect(V.x, V.y, V.w, V.h);
  const fs = lunSkyFrame(cam, V, LUN_P.sky);
  ctx.setTransform(fs.sc, 0, 0, fs.sc, fs.gx, fs.gy);
  lunDrawStars(ctx, fs);
  lunDrawStation(ctx, fs, W);
  lunDrawEarth(ctx, fs, V, W, mini);
  lunSkySheet(ctx, cam, V, LUN_P.far, 'lun:serra', LUN_BOX.hills, lunPaintHills, { soft: 0.3 });
  lunSkySheet(ctx, cam, V, LUN_P.plain, 'lun:planicie', LUN_BOX.plain, lunPaintPlain);
  lunDrawBackLayer(ctx, cam, V, W);
  lunDrawMid(ctx, cam, V, W, mini);
  lunDrawFlag(ctx, cam, V, W);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
}

// ---------- chão da luta ----------
function lunPaintFloor(c) {
  const B = LUN_BOX.floor, y1 = B[1] + B[3], at = y => (y - B[1]) / B[3];
  const g = c.createLinearGradient(0, B[1], 0, y1);
  g.addColorStop(0, 'rgba(214,212,207,0)'); g.addColorStop(at(-14), 'rgb(214,212,207)');
  g.addColorStop(at(2), 'rgb(210,208,203)'); g.addColorStop(1, 'rgb(176,174,170)');
  c.fillStyle = g;
  c.fillRect(B[0], B[1], B[2], B[3]);
  const rr = rng(LUN_SEED + 37);
  for (let i = 0; i < 6; i++) lunCrater(c, B[0] + 200 + rr() * (B[2] - 400), 70 + rr() * 150, 40 + rr() * 60, 0.22);
  for (let i = 0; i < 520; i++) {
    const y = -12 + Math.pow(rr(), 0.7) * 250, s = 1.2 + (y + 20) / 60 * (0.6 + rr()), x = B[0] + rr() * B[2];
    c.fillStyle = rr() < 0.55 ? 'rgba(140,139,136,0.7)' : 'rgba(238,237,232,0.85)';
    c.fillRect(x, y, s, s * 0.6);
  }
  c.fillStyle = 'rgba(150,148,144,0.18)';
  c.fillRect(B[0], -1, B[2], 4);
}

function lunDrawMarks(ctx, W) {
  for (const m of W.marks) {
    ctx.fillStyle = 'rgba(132,130,126,0.42)';
    ctx.beginPath(); ctx.ellipse(m.x, 3, m.w, 6, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(244,243,238,0.7)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.ellipse(m.x, 3, m.w, 6, 0, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
  }
}

// pegada de bota: sola achatada pela perspectiva, com as ranhuras
function lunDrawPrints(ctx, W) {
  ctx.fillStyle = 'rgba(112,110,106,0.5)';
  ctx.beginPath();
  for (const p of W.prints) { const y = 1.2 + p.side * 2.4; ctx.moveTo(p.x + 11, y); ctx.ellipse(p.x, y, 11, 2.6, 0, 0, TAU); }
  ctx.fill();
  ctx.strokeStyle = 'rgba(82,80,76,0.6)'; ctx.lineWidth = 1;
  ctx.beginPath();
  for (const p of W.prints) {
    const y = 1.2 + p.side * 2.4;
    for (let k = -2; k <= 2; k++) { ctx.moveTo(p.x + k * 3.6, y - 1.8); ctx.lineTo(p.x + k * 3.6 + p.face, y + 1.8); }
  }
  ctx.stroke();
}

function lunDrawRocks(ctx, W) {
  for (const r of W.rocks) {
    const h = -r.y - r.r * 0.55;
    ctx.fillStyle = `rgba(90,90,94,${(0.35 * clamp(1 - h / 260, 0.2, 1)).toFixed(3)})`;
    ctx.beginPath(); ctx.ellipse(r.x + r.r * 0.8, 1, r.r * 1.6, r.r * 0.3, 0, 0, TAU); ctx.fill();
    ctx.save();
    ctx.translate(r.x, r.y); ctx.rotate(r.rot);
    ctx.beginPath();
    for (let i = 0; i < r.pts.length; i += 2) ctx[i ? 'lineTo' : 'moveTo'](r.pts[i], r.pts[i + 1]);
    ctx.closePath();
    ctx.fillStyle = 'rgb(158,156,152)'; ctx.fill();
    ctx.strokeStyle = LUN_INK; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.restore();
    ctx.fillStyle = 'rgba(238,236,230,0.85)';
    ctx.fillRect(r.x - r.r * 0.8, r.y - r.r * 0.45, r.r * 0.5, r.r * 0.5);
  }
}

function lunDrawFloor(ctx, scale) {
  const W = LunarWorld;
  Biombo.sprite(ctx, 'lun:chao', LUN_BOX.floor, scale, lunPaintFloor);
  lunDrawMarks(ctx, W);
  lunDrawPrints(ctx, W);
  lunDrawRocks(ctx, W);
  lunDrawGrains(ctx, W, 1);
}

// ---------- paredes: encosta de cratera, o lado do sol claro ----------
function lunPaintWall(c, s, x0) {
  const X = d => x0 + s * d;
  const g = c.createLinearGradient(0, -900, 0, 30);
  g.addColorStop(0, 'rgb(190,189,185)'); g.addColorStop(1, 'rgb(150,149,146)');
  c.fillStyle = g; c.strokeStyle = LUN_INK; c.lineWidth = 3; c.lineJoin = 'round';
  const edge = [[0, 30], [0, -260], [14, -420], [44, -560], [104, -700], [200, -790], [340, -846], [720, -880]];
  c.beginPath();
  edge.forEach(([d, y], i) => c[i ? 'lineTo' : 'moveTo'](X(d), y));
  c.lineTo(X(720), 30); c.closePath(); c.fill();
  // face de dentro: o sol vem da esquerda, então a parede da direita olha para ele
  c.fillStyle = s > 0 ? 'rgb(222,221,216)' : 'rgb(120,119,116)';
  c.beginPath();
  edge.forEach(([d, y], i) => c[i ? 'lineTo' : 'moveTo'](X(d), y));
  for (let i = edge.length - 1; i >= 0; i--) c.lineTo(X(edge[i][0] + 34 + i * 6), edge[i][1] + 10);
  c.closePath(); c.fill();
  c.beginPath(); edge.forEach(([d, y], i) => c[i ? 'lineTo' : 'moveTo'](X(d), y)); c.stroke();
  // estratos e pedregulhos no pé
  const rr = rng(LUN_SEED + (s > 0 ? 71 : 73));
  c.strokeStyle = 'rgba(100,99,96,0.45)'; c.lineWidth = 2;
  c.beginPath();
  for (let k = 1; k < 9; k++) { const y = -k * 90; c.moveTo(X(60 + k * 14), y); c.lineTo(X(700), y - 20 - rr() * 30); }
  c.stroke();
  for (let i = 0; i < 7; i++) {
    const d = 30 + i * 70 + rr() * 30, r = 26 + rr() * 30;
    c.fillStyle = 'rgb(166,165,161)';
    c.beginPath(); c.ellipse(X(d), 18 - r * 0.5, r, r * 0.7, 0, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = 'rgba(232,231,226,0.8)';
    c.beginPath(); c.ellipse(X(d) - r * 0.3, 18 - r * 0.8, r * 0.4, r * 0.22, 0, 0, TAU); c.fill();
  }
}

function lunDrawWall(ctx, s, x0) {
  const scale = typeof G !== 'undefined' && G && G.cam ? G.cam.s : 1;
  const box = s > 0 ? [x0 - 10, -900, 760, 940] : [x0 - 750, -900, 760, 940];
  Biombo.sprite(ctx, 'lun:parede' + s, box, scale, c => lunPaintWall(c, s, x0));
}

// ---------- primeiro plano: pedras escuras e baixas, sempre abaixo da linha do chão ----------
// uma folha pequena por pedra: só a pedra é colada, não a faixa inteira de baixo da tela
const LUN_FORE = (() => {
  const rr = rng(LUN_SEED + 83);
  return [-1450, -1050, -660, -390, 400, 670, 1060, 1460].map(x => {
    const r = 46 + rr() * 50, top = 34 + rr() * 26;
    return { x: x + (rr() - 0.5) * 60, y: top + r * 0.72, r };
  });
})();

function lunPaintForeRock(c, r) {
  c.fillStyle = 'rgb(56,56,62)'; c.strokeStyle = 'rgb(30,30,34)'; c.lineWidth = 3;
  c.beginPath(); c.ellipse(0, 0, r * 1.4, r * 0.72, 0, 0, TAU); c.fill(); c.stroke();
  c.strokeStyle = 'rgba(176,176,180,0.75)'; c.lineWidth = 2.4;
  c.beginPath(); c.ellipse(0, 0, r * 1.36, r * 0.68, 0, Math.PI * 1.08, Math.PI * 1.55); c.stroke();
}

function lunDrawFront(ctx, cam, V) {
  const f = Biombo.frameOf(cam, V, LUN_P.fore), mini = typeof Display !== 'undefined' && Display.view && V !== Display.view ? '@mini' : '';
  const half = V.w / 2 / f.sc, cx = cam.x * LUN_P.fore;
  ctx.setTransform(f.sc, 0, 0, f.sc, f.gx, f.gy);
  LUN_FORE.forEach((k, i) => {
    if (Math.abs(k.x - cx) > half + k.r * 1.5) return;
    Biombo.sprite(ctx, 'lun:frente' + i + mini, [-k.r * 1.45, -k.r * 0.78, k.r * 2.9, k.r * 1.56], f.sc, c => lunPaintForeRock(c, k.r), k.x, k.y);
  });
  ctx.setTransform(1, 0, 0, 1, 0, 0);
}
