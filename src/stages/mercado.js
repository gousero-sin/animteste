// Mercado Noturno (市): rua de feira chinesa numa noite de festa, no Bastidor. Lanternas vermelhas balançam com os
// baques, o vapor das barracas se abre nos corpos, o fogareiro cospe fogo e o nocaute estoura a fieira de bombinhas.
// Folhas em mercado-art.js, física da vista em mercado-vivo.js, props em mercado-props.js, catálogo e zonas em
// src/palco/mercado.js. Tudo aqui é apresentação. Ficha: docs/cenarios-update/fichas/mercado.md.
'use strict';

// camadas: a cidade ao longe vai pela lista do Bastidor; o resto é colado em `art`, na ordem, porque os fogos de
// artifício, o brilho dos varais e o fogo das barracas ficam ENTRE as folhas (uma lista só não dá essa ordem)
const MKT_SHEETS = {
  telhados: { p: 0.14, box: [-2250, -760, 4500, 800], paint: mktPaintRoofs, o: { soft: 0.7, haze: [150, 84, 112, 0.2] } },
  sobrados: { p: 0.30, box: [-2000, -700, 4000, 730], paint: mktPaintHouses, o: { soft: 0.35, haze: [190, 110, 110, 0.12] } },
  varais: { p: 0.42, box: [-1800, -720, 3600, 330], paint: mktPaintFarGarlands, o: { soft: 0.2 } },
  barracas: { p: MKT_STALL_P, box: [-1750, -420, 3500, 440], paint: mktPaintStalls, o: { soft: 0.1 } },
  nevoa: { p: 0.62, box: [-1700, -340, 3400, 352], paint: mktPaintHaze, o: {} },
  rua: { p: 1, box: [-1250, -4, 2500, 424], paint: mktPaintStreet, o: {} },
};
// o que sai de cada barraca, por tipo: [fração da largura, deslocamento, y] (unidades da camada das barracas)
const MKT_GOODS_FX = {
  baozi: { steam: [[-0.26, 0, -222], [0.24, 0, -196]] },
  cha: { steam: [[-0.3, 40, -150]] },
  macarrao: { steam: [[-0.36, 60, -166]], fire: [-0.36, 60, -146] },
};
const MKT_GLOW = [255, 136, 72], MKT_GLOW_HOT = [255, 196, 120], MKT_FIRE_RGB = [255, 120, 40];
const MKT_STEAM_RGB = [244, 240, 238];

function mktSheet(ctx, cam, V, name) {
  const S = MKT_SHEETS[name];
  Biombo.layer(ctx, cam, V, S.p, `mercado:${name}`, S.box, S.paint, S.o);
}

function mktFrame(ctx, cam, V, p) {
  const f = Biombo.frameOf(cam, V, p);
  ctx.setTransform(f.sc, 0, 0, f.sc, f.gx, f.gy);
  return f;
}

// mancha de vapor: folha única de gradiente radial, esticada e apagada por puff
function mktPuff(ctx, x, y, r, a, flat, rgb) {
  if (a <= 0.01) return;
  ctx.save();
  ctx.translate(x, y); ctx.scale(1, flat);
  Biombo.glow(ctx, 0, 0, r, rgb || [255, 236, 214], a);
  ctx.restore();
}

// ---------- vivo atrás: fogos de artifício (p 0.03) ----------
function mktDrawShell(ctx, S) {
  const rgb = S.rgb, col = `rgb(${rgb[0]},${rgb[1]},${rgb[2]})`;
  if (S.t < S.rise) {
    const u = 1 - Math.pow(1 - S.t / S.rise, 2), y = lerp(-180, S.y, u);
    ctx.strokeStyle = 'rgba(255,230,190,0.75)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(S.x, y); ctx.lineTo(S.x - 2, y + 46); ctx.stroke();
    Biombo.glow(ctx, S.x, y, 16, [255, 230, 190], 0.9, 'lighter');
    return;
  }
  const a = S.t - S.rise, k = a / S.life, R = (S.big ? 250 : 175) * (1 - Math.pow(1 - Math.min(1, a / 0.9), 3));
  const fade = Math.pow(1 - k, 1.4), droop = 70 * a * a, n = S.big ? 44 : 30, rr = rng(S.seed);
  if (a < 0.45) Biombo.glow(ctx, S.x, S.y, R * 1.7 + 40, rgb, 0.55 * (1 - a / 0.45), 'lighter');
  ctx.strokeStyle = col; ctx.lineWidth = (S.big ? 5 : 4); ctx.lineCap = 'round';
  ctx.globalAlpha = fade;
  ctx.beginPath();
  for (let i = 0; i < n; i++) {
    const ang = (i / n) * TAU + rr() * 0.12, r = R * (0.78 + rr() * 0.22), c = Math.cos(ang), s = Math.sin(ang);
    const x1 = S.x + c * r, y1 = S.y + s * r + droop * (0.6 + rr() * 0.4), x0 = S.x + c * r * 0.82, y0 = S.y + s * r * 0.82 + droop * 0.5;
    ctx.moveTo(x0, y0); ctx.lineTo(x1, y1);
  }
  ctx.stroke();
  // pisca-pisca no fim da explosão
  if (k > 0.45) {
    ctx.fillStyle = 'rgba(255,248,220,0.9)';
    for (let i = 0; i < 14; i++) if (rr() < 0.5 + 0.5 * Math.sin(a * 40 + i)) ctx.fillRect(S.x + (rr() * 2 - 1) * R, S.y + (rr() * 2 - 1) * R * 0.8 + droop, 4, 4);
  }
  ctx.globalAlpha = 1;
}

function mktDrawFireworks(ctx, cam, V) {
  if (!Mercado.shells.length) return;
  mktFrame(ctx, cam, V, 0.03);
  const prev = ctx.globalCompositeOperation;
  ctx.globalCompositeOperation = 'lighter';
  for (const S of Mercado.shells) if (S.t >= 0) mktDrawShell(ctx, S);
  ctx.globalCompositeOperation = prev;
}

// clarão dos fogos no céu e nas fachadas: um banho de cor que dura o começo da explosão
function mktDrawSkyFlash(ctx, V) {
  for (const S of Mercado.shells) {
    const a = S.t - S.rise;
    if (a < 0 || a > 0.6) continue;
    Biombo.wash(ctx, V, `mercado:clarao${S.hue}`, [[0, S.rgb, 0.22], [0.55, S.rgb, 0.08], [1, S.rgb, 0]], (S.big ? 1 : 0.6) * (1 - a / 0.6), 'lighter');
  }
}

// ---------- vivo atrás: brilho dos varais do fundo (p 0.42) e das barracas (p 0.58) ----------
function mktVisible(f, V, x, pad) {
  const sx = f.gx + x * f.sc;
  return sx > V.x - pad && sx < V.x + V.w + pad;
}

function mktDrawGarlandGlow(ctx, cam, V, time) {
  const f = mktFrame(ctx, cam, V, 0.42);
  let i = 0;
  for (const G of MKT_FAR_GARLANDS) for (const L of G.lamps) {
    i++;
    if (!mktVisible(f, V, L.x, 80)) continue;
    const breathe = 0.78 + 0.22 * Math.sin(time * 1.7 + i * 2.3);
    Biombo.glow(ctx, L.x, L.y, L.r * 3.4, MKT_GLOW, 0.34 * breathe, 'lighter');
  }
}

function mktFlame(ctx, x, y, w, h, time, seed, a) {
  if (a <= 0.02) return;
  const rr = rng(seed);
  ctx.save();
  ctx.globalAlpha = Math.min(1, a);
  for (let k = 0; k < 3; k++) {
    const hh = h * (1 - k * 0.28) * (0.8 + 0.2 * Math.sin(time * (11 + k * 3) + rr() * 6)), ww = w * (1 - k * 0.3);
    const sway = Math.sin(time * 7 + k + rr() * 3) * ww * 0.25;
    ctx.fillStyle = ['rgb(236,72,24)', 'rgb(255,150,40)', 'rgb(255,236,160)'][k];
    ctx.beginPath();
    ctx.moveTo(x - ww / 2, y);
    ctx.quadraticCurveTo(x - ww * 0.55, y - hh * 0.5, x + sway, y - hh);
    ctx.quadraticCurveTo(x + ww * 0.55, y - hh * 0.5, x + ww / 2, y);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

function mktDrawStallLife(ctx, cam, V, time) {
  const f = mktFrame(ctx, cam, V, MKT_STALL_P);
  MKT_STALLS.forEach((S, i) => {
    if (!mktVisible(f, V, S.x, S.w * f.sc)) return;
    Biombo.glow(ctx, S.x, MKT_AWN_LOW + 22, 150, MKT_GLOW_HOT, 0.42 + 0.06 * Math.sin(time * 3 + i), 'lighter');
    const fx = MKT_GOODS_FX[S.kind];
    if (!fx) return;
    if (fx.fire) {
      const [dx, px, y] = fx.fire, x = S.x + S.w * dx + px;
      for (const s of [-1, 1]) mktFlame(ctx, x + s * 50, y + 4, 22, 34, time + i, i * 7 + s, 0.9);
      Biombo.glow(ctx, x, y, 120, MKT_FIRE_RGB, 0.45, 'lighter');
    }
    for (const [dx, px, y] of fx.steam) {
      const x = S.x + S.w * dx + px;
      for (let k = 0; k < 4; k++) {
        const u = ((time * 0.4 + k * 0.25 + i * 0.13) % 1), rise = u * 190;
        mktPuff(ctx, x + Math.sin(time * 1.3 + k * 2 + i) * 18 * u, y - rise, 30 + u * 64, 0.62 * Math.sin(u * Math.PI), 0.85, MKT_STEAM_RGB);
      }
    }
  });
}

// véu anil no alto e cantos escuros: a noite pesa em cima, a feira acende embaixo
function mktDrawAtmosphere(ctx, V) {
  Biombo.wash(ctx, V, 'mercado:veu', [[0, [14, 10, 34], 0.55], [0.3, [30, 18, 48], 0.12], [0.5, [30, 18, 48], 0]]);
  Biombo.vignette(ctx, V, 0.32, [24, 10, 20]);
}

function mercadoArt(ctx, cam, V, time) {
  Mercado.ready();
  mktDrawFireworks(ctx, cam, V);
  mktSheet(ctx, cam, V, 'telhados');
  mktDrawSkyFlash(ctx, V);
  mktSheet(ctx, cam, V, 'sobrados');
  mktSheet(ctx, cam, V, 'varais');
  mktDrawGarlandGlow(ctx, cam, V, time);
  mktSheet(ctx, cam, V, 'barracas');
  mktDrawStallLife(ctx, cam, V, time);
  mktSheet(ctx, cam, V, 'nevoa');
  mktSheet(ctx, cam, V, 'rua');
  mktDrawAtmosphere(ctx, V);
}

// ---------- plano da luta (com a câmera): chão, fogareiro, varal, bombinhas ----------
function mktFlicker(i, time) { return 0.9 + 0.1 * Math.sin(time * 9 + i * 3) * Math.sin(time * 5.3 + i); }

function mktDrawStreetLights(ctx, time) {
  for (const L of Mercado.lamps) {
    if (L.fall) continue;
    const a = (1 - L.dim) * mktFlicker(L.i, time) * (1 + L.flare * 0.6);
    // poça de luz na pedra e o reflexo comprido no molhado, que segue o balanço
    ctx.save(); ctx.translate(L.x + (L.x - L.ax) * 0.4, 26); ctx.scale(1, 0.16);
    Biombo.glow(ctx, 0, 0, 280, MKT_GLOW, 0.32 * a, 'lighter');
    ctx.restore();
    ctx.save(); ctx.translate(L.x + Math.sin(time * 2.6 + L.i) * 3, 110); ctx.scale(0.22, 1);
    Biombo.glow(ctx, 0, 0, 120, [255, 84, 56], 0.6 * a, 'lighter');
    ctx.restore();
  }
}

function mktDrawOil(ctx, time) {
  const O = MKT_OIL;
  ctx.save();
  ctx.translate(O.x, O.y);
  const g = ctx.createLinearGradient(-O.rx, 0, O.rx, 0);
  g.addColorStop(0, 'rgba(40,30,44,0.55)'); g.addColorStop(0.3, 'rgba(70,110,120,0.45)');
  g.addColorStop(0.5, 'rgba(150,80,150,0.45)'); g.addColorStop(0.7, 'rgba(190,160,70,0.45)'); g.addColorStop(1, 'rgba(40,30,44,0.55)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.ellipse(0, 0, O.rx, O.ry, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = 'rgba(255,230,190,0.35)'; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.ellipse(-12 + Math.sin(time * 0.7) * 8, -3, O.rx * 0.55, O.ry * 0.35, 0, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
  for (const R of Mercado.rings) {
    const u = R.age / R.life;
    ctx.strokeStyle = `rgba(255,226,190,${0.5 * R.amp * (1 - u)})`; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.ellipse(R.x - O.x, 0, 10 + u * 70, (10 + u * 70) * 0.13, 0, 0, TAU); ctx.stroke();
  }
  ctx.restore();
}

function mktDrawStove(ctx, time) {
  const x = MKT_FIRE_X, fire = Mercado.fire;
  Biombo.glow(ctx, x, -60, 210 + fire * 120, MKT_FIRE_RGB, 0.34 + fire * 0.35 + 0.05 * Math.sin(time * 13), 'lighter');
  // fogão de barro com a boca acesa
  prpPolyMkt(ctx, [[x - 52, 0], [x - 44, -62], [x + 44, -62], [x + 52, 0]], '#8c5236');
  ctx.fillStyle = 'rgba(60,30,20,0.5)'; ctx.fillRect(x - 46, -18, 92, 6);
  const mouth = ctx.createRadialGradient(x, -22, 2, x, -22, 26);
  mouth.addColorStop(0, '#fff0b0'); mouth.addColorStop(0.5, '#ff8a2a'); mouth.addColorStop(1, '#5a1a0c');
  ctx.fillStyle = mouth;
  ctx.beginPath(); ctx.moveTo(x - 22, -6); ctx.lineTo(x - 22, -30); ctx.quadraticCurveTo(x, -46, x + 22, -30); ctx.lineTo(x + 22, -6); ctx.closePath(); ctx.fill();
  mktStroke(ctx, 2.4); ctx.stroke();
  // labaredas em volta do wok
  for (const s of [-1, 1]) mktFlame(ctx, x + s * 40, -60, 26 + fire * 16, 30 + fire * 70, time, 31 + s, 0.85 + fire);
  // wok de ferro, cabo e a concha
  ctx.fillStyle = '#2c2a30';
  ctx.beginPath(); ctx.moveTo(x - 58, -66); ctx.quadraticCurveTo(x, -26, x + 58, -66); ctx.closePath(); ctx.fill();
  mktStroke(ctx, 2.6); ctx.stroke();
  ctx.fillStyle = '#6e4a2c'; ctx.fillRect(x + 56, -74, 46, 8); mktStroke(ctx, 2); ctx.strokeRect(x + 56, -74, 46, 8);
  ctx.fillStyle = 'rgba(255,200,120,0.55)'; ctx.fillRect(x - 40, -67, 80, 3);
  // cesto de bambu e banquinho ao lado
  prpPolyMkt(ctx, [[x - 120, 0], [x - 126, -40], [x - 78, -40], [x - 84, 0]], '#c6a860');
  ctx.strokeStyle = 'rgba(110,84,30,0.8)'; ctx.lineWidth = 1.4;
  ctx.beginPath(); for (let y = -8; y > -40; y -= 8) { ctx.moveTo(x - 124, y); ctx.lineTo(x - 80, y); } ctx.stroke();
}

function prpPolyMkt(ctx, pts, fill) {
  ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); mktStroke(ctx, 2.6); ctx.stroke();
}

function mktDrawCable(ctx) {
  const W = typeof WALL_FACE !== 'undefined' ? WALL_FACE : 986;
  mktStroke(ctx, 2.6, 'rgba(24,16,22,0.95)');
  ctx.beginPath(); ctx.moveTo(-W, MKT_CABLE_Y); ctx.quadraticCurveTo(0, MKT_CABLE_Y + MKT_CABLE_SAG * 2, W, MKT_CABLE_Y); ctx.stroke();
  // bandeirolas de papel entre as lanternas
  const cols = ['#e24a3a', '#f0c24a', '#3fa08a', '#f5ead2'];
  for (let i = 0; i < 26; i++) {
    const x = -W + 40 + i * 74, y = mktCableY(x);
    ctx.fillStyle = cols[i % 4];
    ctx.beginPath(); ctx.moveTo(x - 12, y); ctx.lineTo(x + 12, y); ctx.lineTo(x, y + 24); ctx.closePath(); ctx.fill();
  }
}

function mktDrawLamp(ctx, L, time) {
  const a = (1 - L.dim) * mktFlicker(L.i, time);
  Biombo.glow(ctx, L.x, L.y, 160 * (1 + L.flare * 0.5), MKT_GLOW, (0.42 + 0.35 * L.flare) * a, 'lighter');
  mktStroke(ctx, 1.8, 'rgba(24,16,22,0.9)');
  ctx.beginPath(); ctx.moveTo(L.ax, L.ay); ctx.lineTo(L.ax + Math.sin(L.th) * L.len, L.ay + Math.cos(L.th) * L.len); ctx.stroke();
  ctx.save();
  ctx.translate(L.x, L.y); ctx.rotate(-L.th);
  mktLantern(ctx, 0, 0, MKT_LAMP_RX, MKT_LAMP_RY, true, '福');
  if (L.dim > 0.02) {
    ctx.fillStyle = `rgba(40,8,10,${0.6 * L.dim})`;
    ctx.beginPath(); ctx.ellipse(0, 0, MKT_LAMP_RX, MKT_LAMP_RY, 0, 0, TAU); ctx.fill();
  }
  ctx.restore();
  Biombo.glow(ctx, L.x - 6, L.y - 4, 30, MKT_GLOW_HOT, (0.5 + 0.4 * L.flare) * a, 'lighter');
}

function mktDrawFallen(ctx, L, time) {
  const F = L.fall;
  ctx.save();
  ctx.translate(F.x, F.y); ctx.rotate(F.rot);
  if (F.burn < 1) mktLantern(ctx, 0, 0, MKT_LAMP_RX, MKT_LAMP_RY, false, '福');
  ctx.fillStyle = `rgba(30,18,16,${clamp(F.burn * 1.2, 0, 1)})`;
  ctx.beginPath(); ctx.ellipse(0, 0, MKT_LAMP_RX, MKT_LAMP_RY, 0, 0, TAU); ctx.fill();
  // armação de arame que sobra depois do fogo
  mktStroke(ctx, 1.6, `rgba(20,14,16,${0.4 + F.burn * 0.6})`);
  ctx.beginPath(); for (const k of [0.4, 0.75, 1]) ctx.ellipse(0, 0, MKT_LAMP_RX * k, MKT_LAMP_RY, 0, 0, TAU); ctx.stroke();
  ctx.restore();
  if (F.lit && F.burn < 0.9) {
    const k = Math.sin(Math.min(1, F.burn / 0.9) * Math.PI);
    mktFlame(ctx, F.x, F.y + MKT_LAMP_RY * 0.6, 60, 40 + 110 * k, time, 77 + L.i, 0.9);
    Biombo.glow(ctx, F.x, F.y - 30, 200, MKT_FIRE_RGB, 0.5 * k + 0.1, 'lighter');
  }
}

function mktDrawCracker(ctx, time) {
  const C = Mercado.cracker, K = MKT_CRACKER, left = K.n - C.idx;
  ctx.save();
  ctx.translate(K.x, K.top); ctx.rotate(C.sway * MKT_CRACKER_TILT);
  mktStroke(ctx, 1.6, '#3a1810');
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 30 + left * K.step); ctx.stroke();
  for (let k = 0; k < left; k++) {
    const y = 30 + k * K.step;
    for (const s of [-1, 1]) {
      ctx.save(); ctx.translate(s * 5, y); ctx.rotate(s * 0.9);
      ctx.fillStyle = '#d42a24'; ctx.fillRect(-9, -3, 18, 6);
      ctx.fillStyle = '#f0c24a'; ctx.fillRect(-9, -3, 3, 6);
      ctx.restore();
    }
  }
  // nó dourado e o losango do 福 no alto
  ctx.fillStyle = '#d42a24'; ctx.save(); ctx.translate(0, 14); ctx.rotate(Math.PI / 4); ctx.fillRect(-13, -13, 26, 26); mktStroke(ctx, 1.8, '#f0c24a'); ctx.strokeRect(-11, -11, 22, 22); ctx.restore();
  ctx.font = `20px ${MKT_HANZI}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#ffe2a0'; ctx.fillText('福', 0, 15);
  if (C.lit && left > 0) Biombo.glow(ctx, 0, 30 + left * K.step, 40, [255, 220, 140], 0.9, 'lighter');
  ctx.restore();
  for (const P of Mercado.pops) {
    const u = P.age / P.life;
    Biombo.glow(ctx, P.x, P.y, P.r * (1.6 + u), [255, 236, 170], 1 - u, 'lighter');
    ctx.strokeStyle = `rgba(255,250,220,${1 - u})`; ctx.lineWidth = 2;
    ctx.beginPath();
    for (let k = 0; k < 6; k++) { const a = k * 1.05 + P.x; ctx.moveTo(P.x, P.y); ctx.lineTo(P.x + Math.cos(a) * P.r * (0.6 + u), P.y + Math.sin(a) * P.r * (0.6 + u)); }
    ctx.stroke();
  }
  for (const S of Mercado.smoke) mktPuff(ctx, S.x, S.y - S.age * 30, 30 + S.age * 40, 0.4 * (1 - S.age / S.life), 1, [200, 190, 196]);
}

function mktDrawSparks(ctx) {
  if (!Mercado.sparks.length) return;
  const prev = ctx.globalCompositeOperation;
  ctx.globalCompositeOperation = 'lighter';
  for (const s of Mercado.sparks) {
    const u = s.age / s.life;
    ctx.fillStyle = `rgba(255,${(200 - u * 120) | 0},80,${1 - u})`;
    ctx.fillRect(s.x - s.s / 2, s.y - s.s / 2, s.s, s.s);
  }
  ctx.globalCompositeOperation = prev;
}

function mktDrawSteam(ctx, front, F) {
  for (const q of Mercado.steam) {
    if (!!q.front !== front) continue;
    let a = q.a;
    if (front && F) for (const f of F) a *= clamp((Math.hypot(q.x - f.x, (q.y + q.dy - (f.y - 80)) * 0.7) - 60) / 180, 0, 1);
    mktPuff(ctx, q.x, q.y + q.dy, q.r, a, q.flat, MKT_STEAM_RGB);
  }
}

function mercadoFloor(ctx, time) {
  Mercado.ready();
  mktDrawStreetLights(ctx, time);
  mktDrawOil(ctx, time);
  mktDrawSteam(ctx, false, null);
  mktDrawStove(ctx, time);
  mktDrawCable(ctx);
  for (const L of Mercado.lamps) if (!L.fall) mktDrawLamp(ctx, L, time);
  mktDrawCracker(ctx, time);
  for (const L of Mercado.lamps) if (L.fall) mktDrawFallen(ctx, L, time);
  mktDrawSparks(ctx);
}

// papel vermelho das bombinhas: tiras que giram e mostram o dourado do verso
function mktDrawPapers(ctx, cam) {
  for (const p of Mercado.papers) {
    const x = cam.x + (p.x - cam.x) * p.z, y = cam.y + (p.y - cam.y) * p.z, s = p.s * p.z;
    ctx.save();
    ctx.translate(x, y); ctx.rotate(p.a);
    const flip = Math.cos(p.a * 1.7 + p.ph);
    ctx.scale(s, s * (0.25 + 0.75 * Math.abs(flip)));
    ctx.fillStyle = flip > 0 ? '#d8302a' : '#f0c24a';
    ctx.fillRect(-7, -4, 14, 8);
    ctx.restore();
  }
}

function mercadoFront(ctx, time, cam, V, env) {
  Mercado.ready();
  mktDrawSteam(ctx, true, env && env.M ? env.M.fighters : null);
  mktDrawPapers(ctx, cam);
}

// ---------- sons próprios (sintetizados; o áudio gravado da ficha vem depois) ----------
if (typeof SFX !== 'undefined') {
  Object.assign(SFX, {
    // rajada de bombinhas: estalos secos em sequência irregular
    mktBombinhas(X, t, g) {
      for (let k = 0; k < 4; k++) {
        const tt = t + k * (0.03 + X.R() * 0.05);
        aNoise(X, tt, 0.05, { type: 'highpass', f: 1400 + X.R() * 1600, q: 0.8, a: 0.0005, peak: 0.42 * g, d: 0.04, pan: 0.5 + (X.R() - 0.5) * 0.3 }, X.sfx);
        aTone(X, tt, { f: 160 + X.R() * 60, f1: 60, ft: 0.04, d: 0.05, peak: 0.25 * g, a: 0.001 }, X.sfx);
      }
    },
    // fogo de artifício ao longe: assobio que sobe, baque abafado e chuvisco de estalos
    mktFogos(X, t, g) {
      aTone(X, t - 0.5, { f: 900, f1: 2400, ft: 0.45, d: 0.5, peak: 0.05 * g, a: 0.05, type: 'sine' }, X.sfx);
      aNoise(X, t, 0.6, { brown: true, type: 'lowpass', f: 420, f1: 90, ft: 0.5, q: 0.7, a: 0.004, peak: 0.6 * g, d: 0.55 }, X.sfx);
      aTone(X, t, { f: 70, f1: 38, ft: 0.4, d: 0.5, peak: 0.4 * g, a: 0.002 }, X.sfx);
      for (let k = 0; k < 6; k++) aNoise(X, t + 0.25 + k * 0.07 + X.R() * 0.05, 0.03, { type: 'highpass', f: 3000, a: 0.0005, peak: 0.12 * g, d: 0.03, pan: (X.R() - 0.5) * 0.8 }, X.sfx);
    },
    // chiado de óleo quente e brasa
    mktChiado(X, t, g) {
      aNoise(X, t, 0.7, { type: 'highpass', f: 3200, f1: 5200, ft: 0.6, q: 0.6, a: 0.01, peak: 0.3 * g, d: 0.65, pan: -0.4 }, X.sfx);
      aNoise(X, t, 0.25, { brown: true, type: 'bandpass', f: 500, q: 1, a: 0.002, peak: 0.25 * g, d: 0.2, pan: -0.4 }, X.sfx);
    },
    // a corda da lanterna arrebenta: estalo de papel e a armação batendo na pedra
    mktLanterna(X, t, g) {
      aNoise(X, t, 0.12, { type: 'bandpass', f: 2400, q: 1.4, a: 0.001, peak: 0.3 * g, d: 0.1 }, X.sfx);
      aNoise(X, t + 0.35, 0.2, { brown: true, type: 'bandpass', f: 700, q: 1.2, a: 0.001, peak: 0.4 * g, d: 0.18 }, X.sfx);
      aTone(X, t + 0.35, { f: 880, f1: 700, ft: 0.15, d: 0.2, peak: 0.08 * g, a: 0.001, type: 'triangle' }, X.sfx);
    },
  });
}

// ---------- música de reserva: feira em sol maior pentatônico (yangqin, suona quando esquenta, gongos) ----------
// Toca até o áudio gravado da ficha (tools/audio/fichas/mercado.json) entrar com o bloco `audio`.
const MKT_BPM = 136;
const MKT_G = { G3: 196, A3: 220, B3: 246.94, D4: 293.66, E4: 329.63, G4: 392, A4: 440, B4: 493.88, D5: 587.33, E5: 659.26, G5: 783.99 };

function mktSongGong(X, t, g, d) {
  for (const [m, k] of [[1, 1], [1.42, 0.6], [2.1, 0.45], [2.9, 0.3], [4.3, 0.2]]) aTone(X, t, { f: 98 * m, a: 0.003, d: 2.2 / (0.6 + m * 0.4), peak: 0.12 * g * k, pan: -0.3 }, d);
  aNoise(X, t, 1.4, { type: 'bandpass', f: 1800, f1: 900, ft: 1.2, q: 0.8, a: 0.01, peak: 0.08 * g, d: 1.3, pan: -0.3 }, d);
}

function mktSongStep(X, t, i, bar, I, d) {
  const S = SONGS.mercado, hot = I >= 2, beat = 60 / MKT_BPM;
  if (i === 0 && bar % 4 === 0) Music.drone(t, beat * 16, [MKT_G.G3 / 2, MKT_G.D4 / 2], hot ? 0.1 : 0.07);
  if (i === 0 || i === 8) don(X, t, i === 0 ? 0.8 : 0.55, i === 0 && bar % 2 === 0, d);
  if (i === 6 || i === 14) don(X, t, 0.35, false, d);
  if (i % 4 === 2) ka(X, t, hot ? 0.6 : 0.4, d);
  if (hot && i % 2 === 1) ka(X, t, 0.22, d);
  if (i === 0 && bar % 4 === 0) mktSongGong(X, t, hot ? 1 : 0.7, d);
  for (const [s, f] of S.bass) if (s === i) pluck(X, t, f, 0.2, { dur: 1.1, bright: 0.4, dest: d });
  if (I >= 1 && i % 2 === 0) {
    const ph = S.melody[bar % S.melody.length], f = ph[i / 2];
    pluck(X, t, f, 0.1, { dur: 1, bright: 0.75, pan: i % 4 ? 0.3 : -0.3, dest: d });
    if (i % 4 === 0) pluck(X, t + beat / 4, f * 2, 0.05, { dur: 0.8, bright: 0.8, pan: 0.4, dest: d });
  }
  // suona (palheta nasal) dobrando a melodia quando a luta esquenta
  if (hot && i % 4 === 0) {
    const f = S.melody[bar % S.melody.length][i / 2];
    aTone(X, t, { f, f1: f * 1.01, ft: beat, type: 'sawtooth', lp: 2200, lq: 2, a: 0.02, d: beat * 0.9, peak: 0.045, pan: 0.15 }, d);
  }
}

if (typeof SONGS !== 'undefined') {
  SONGS.mercado = {
    bpm: MKT_BPM, root: NOTE.D2,
    drone: [NOTE.D3],
    bass: [[0, MKT_G.G3], [3, MKT_G.G3], [8, MKT_G.D4 / 2], [11, MKT_G.E4 / 2]],
    don: [], ka: [], kaHot: [],
    melody: [
      [MKT_G.G4, MKT_G.A4, MKT_G.B4, MKT_G.D5, MKT_G.B4, MKT_G.A4, MKT_G.G4, MKT_G.E4],
      [MKT_G.D4, MKT_G.E4, MKT_G.G4, MKT_G.A4, MKT_G.B4, MKT_G.A4, MKT_G.G4, MKT_G.A4],
      [MKT_G.B4, MKT_G.D5, MKT_G.E5, MKT_G.D5, MKT_G.B4, MKT_G.D5, MKT_G.A4, MKT_G.B4],
      [MKT_G.G5, MKT_G.E5, MKT_G.D5, MKT_G.B4, MKT_G.A4, MKT_G.G4, MKT_G.A4, MKT_G.G4],
    ],
    voice: mktSongStep,
  };
}

defineStage2({
  id: 'mercado', name: 'Mercado Noturno', glyph: '市',
  // céu anil só no alto; perto da linha dos telhados a noite já está acesa pela feira
  sky: [[16, 12, 38], [236, 168, 120]],
  skyStops: [[0, [14, 12, 36]], [0.28, [44, 28, 66]], [0.5, [118, 62, 86]], [0.66, [206, 120, 104]], [0.8, [244, 190, 142]], [1, [214, 168, 128]]],
  ink: [104, 74, 62],     // tijolo cinza e madeira: cor das pedras do Kairos
  weather: null,
  wind: 14,
  layers: [
    { p: 0.03, key: 'longe', box: [-2550, -900, 5100, 935], paint: mktPaintFar, soft: 1, haze: [110, 60, 100, 0.25] },
  ],
  art: mercadoArt,
  // material desejado: 'brick' (青砖, tijolo cinza-azulado de sobrado, com a lanterna da ponta presa nela). Até a
  // biblioteca de materiais chegar, a placa lisa no tom do cenário.
  walls: { mat: 'brick', color: [112, 114, 120] }, // 青砖: tijolo cinza das vielas
  floor: mercadoFloor,
  front: mercadoFront,
  step: mktStep,
  onEvent: mktOnEvent,
  reset() { Mercado.reset(); },
});
