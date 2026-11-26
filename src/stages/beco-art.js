// Beco do Pacto: fundo em nanquim. Lua de sangue, igreja no fim da rua, fileiras de casas de tijolo, a faixa de neblina
// clara onde a luta acontece, a rua molhada e a parede de tijolos com cartazes rasgados.
'use strict';

const BECO_NIGHT = [28, 23, 31];
const BECO_FOG_RGB = [200, 196, 194];
const BECO_MOON = { x: 300, y: -700, r: 178 };  // na camada mais funda: cai no terço de cima da tela em qualquer zoom
const BECO_MOON_P = 0.04;
const BECO_MOON_HALO = 2.2;     // raio do halo em raios da lua
const BECO_CHURCH_SCALE = 1.1;
const BECO_CHURCH_BOTTOM = -340; // abaixo disso a neblina opaca cobre tudo: não precisa pintar
const BECO_ROW_TOP = -900, BECO_ROW_BOTTOM = -300, BECO_ROW_REACH = 1500, BECO_ROW_RES = 1;
const BECO_BACK_RES = 0.5;      // resolução do fundo macio
const BECO_BUFFER_MAX = 6;
const BECO_FOG_OPAQUE = -230;   // daqui para baixo a faixa é tinta chapada
const BECO_DUSK_H = 0.3;       // fração da tela que escurece no alto, em qualquer zoom
const BECO_WATCHERS = [{ x: -345, h: 150 }, { x: -240, h: 172 }, { x: 165, h: 164 }, { x: 330, h: 142 }];
const BECO_WATCH_FROM = 0.08;  // a partir de quanta rachadura elas aparecem
const BECO_CHURCH_X = -40;
const BECO_LIT_RGB = '226,170,92';

// camada que não muda: pintada uma vez numa tela própria e só copiada depois. Sem DOM (testes), pinta direto.
const BECO_SPRITES = {};
function becoSprite(ctx, name, x, y, w, h, res, paint) {
  if (typeof document === 'undefined') { paint(ctx); return; }
  let c = BECO_SPRITES[name];
  if (!c) {
    c = BECO_SPRITES[name] = document.createElement('canvas');
    c.width = Math.ceil(w * res); c.height = Math.ceil(h * res);
    const g = c.getContext('2d');
    g.setTransform(res, 0, 0, res, -x * res, -y * res);
    paint(g);
  }
  ctx.drawImage(c, x, y, w, h);
}

// arco ogival: a forma que diz "igreja" em qualquer distância
function becoArchPath(ctx, x, base, w, h) {
  const spring = base - h + w * 0.86;
  ctx.moveTo(x - w / 2, base);
  ctx.lineTo(x - w / 2, spring);
  ctx.quadraticCurveTo(x - w / 2, base - h + w * 0.2, x, base - h);
  ctx.quadraticCurveTo(x + w / 2, base - h + w * 0.2, x + w / 2, spring);
  ctx.lineTo(x + w / 2, base);
  ctx.closePath();
}

// parte fixa da lua, assada uma vez: halo, disco e mares
function becoPaintMoon(ctx) {
  const M = BECO_MOON, R = M.r * BECO_MOON_HALO, halo = ctx.createRadialGradient(M.x, M.y, M.r * 0.7, M.x, M.y, R);
  halo.addColorStop(0, 'rgba(150,34,30,0.62)');
  halo.addColorStop(0.42, 'rgba(112,28,32,0.26)');
  halo.addColorStop(1, 'rgba(70,20,30,0)');
  ctx.fillStyle = halo;
  ctx.beginPath(); ctx.arc(M.x, M.y, R, 0, TAU); ctx.fill();
  const disc = ctx.createRadialGradient(M.x - M.r * 0.25, M.y - M.r * 0.3, M.r * 0.1, M.x, M.y, M.r);
  disc.addColorStop(0, '#d1483a');
  disc.addColorStop(0.68, '#9c2526');
  disc.addColorStop(1, '#6d1820');
  ctx.fillStyle = disc;
  ctx.beginPath(); ctx.arc(M.x, M.y, M.r, 0, TAU); ctx.fill();
  const rr = rng(1347);
  ctx.fillStyle = 'rgba(70,14,22,0.3)';
  for (let i = 0; i < 6; i++) {
    const a = rr() * TAU, d = rr() * M.r * 0.72, s = M.r * (0.1 + rr() * 0.2);
    ctx.beginPath(); ctx.ellipse(M.x + Math.cos(a) * d, M.y + Math.sin(a) * d, s, s * 0.7, a, 0, TAU); ctx.fill();
  }
}

function becoDrawMoon(ctx, time) {
  const M = BECO_MOON, R = M.r * BECO_MOON_HALO;
  becoSprite(ctx, 'moon', M.x - R, M.y - R, R * 2, R * 2, 1, becoPaintMoon);
  // nuvens rasgadas passando na frente
  const rr = rng(2207);
  ctx.fillStyle = 'rgba(32,24,34,0.72)';
  ctx.beginPath();
  for (let i = 0; i < 7; i++) {
    const w = 170 + rr() * 300, y = M.y - 140 + rr() * 300, sp = 3 + rr() * 8;
    const x = -760 + (((rr() * 1700 + time * sp) % 1700) + 1700) % 1700, h = 7 + rr() * 14;
    ctx.moveTo(x + w, y); ctx.ellipse(x, y, w, h, 0, 0, TAU);
  }
  ctx.fill();
}

function becoChurchBody(ctx, x) {
  ctx.beginPath();
  // nave com empena
  ctx.moveTo(x - 300, BECO_CHURCH_BOTTOM); ctx.lineTo(x - 300, -420); ctx.lineTo(x - 262, -420); ctx.lineTo(x - 250, -480); ctx.lineTo(x - 238, -420);
  ctx.lineTo(x - 170, -430); ctx.lineTo(x, -590); ctx.lineTo(x + 170, -430); ctx.lineTo(x + 238, -420); ctx.lineTo(x + 250, -480);
  ctx.lineTo(x + 262, -420); ctx.lineTo(x + 300, -420); ctx.lineTo(x + 300, BECO_CHURCH_BOTTOM); ctx.closePath();
  // torre central com pináculos e agulha
  const T = 104;
  ctx.moveTo(x - T, -300); ctx.lineTo(x - T, -780); ctx.lineTo(x - T - 16, -780); ctx.lineTo(x - T + 4, -880); ctx.lineTo(x - T + 22, -790);
  ctx.lineTo(x - 54, -790); ctx.lineTo(x, -1290); ctx.lineTo(x + 54, -790); ctx.lineTo(x + T - 22, -790); ctx.lineTo(x + T - 4, -880);
  ctx.lineTo(x + T + 16, -780); ctx.lineTo(x + T, -780); ctx.lineTo(x + T, -300); ctx.closePath();
  // contrafortes
  for (const s of [-1, 1]) {
    ctx.moveTo(x + s * 300, BECO_CHURCH_BOTTOM); ctx.lineTo(x + s * 300, -420); ctx.lineTo(x + s * 340, BECO_CHURCH_BOTTOM); ctx.closePath();
  }
  // cruz torta no alto da agulha
  ctx.rect(x - 4, -1356, 8, 76);
  ctx.save(); ctx.translate(x, -1332); ctx.rotate(0.12); ctx.rect(-24, -4, 48, 8); ctx.restore();
}

// parte fixa da igreja, assada uma vez: corpo, janelas e o traçado da rosácea
function becoPaintChurch(ctx) {
  const x = BECO_CHURCH_X;
  ctx.fillStyle = fadeFill(ctx, [38, 31, 40], 0.98, -1000, BECO_CHURCH_BOTTOM);
  becoChurchBody(ctx, x);
  ctx.fill();
  ctx.fillStyle = `rgba(${BECO_LIT_RGB},0.3)`;
  ctx.beginPath();
  for (const s of [-1, 1]) { becoArchPath(ctx, x + s * 200, -270, 40, 130); becoArchPath(ctx, x + s * 34, -640, 26, 90); }
  ctx.fill();
}

// rosácea: uma luz vermelha lá dentro, respirando
function becoDrawRose(ctx, time) {
  const breathe = 0.72 + 0.28 * Math.sin(time * 0.9) * Math.sin(time * 2.3 + 1);
  const rx = BECO_CHURCH_X, ry = -490, R = 74;
  const g = ctx.createRadialGradient(rx, ry, 4, rx, ry, R * 2.2);
  g.addColorStop(0, `rgba(240,110,60,${0.6 * breathe})`);
  g.addColorStop(1, 'rgba(180,40,30,0)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(rx, ry, R * 2.2, 0, TAU); ctx.fill();
  ctx.fillStyle = `rgba(232,104,62,${0.5 + 0.4 * breathe})`;
  ctx.beginPath(); ctx.arc(rx, ry, R, 0, TAU); ctx.fill();
  ctx.strokeStyle = '#1c161f'; ctx.lineWidth = 7;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; ctx.moveTo(rx, ry); ctx.lineTo(rx + Math.cos(a) * R, ry + Math.sin(a) * R); }
  ctx.stroke();
  ctx.lineWidth = 9; ctx.beginPath(); ctx.arc(rx, ry, R, 0, TAU); ctx.stroke();
  ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(rx, ry, R * 0.42, 0, TAU); ctx.stroke();
}

function becoDrawChurch(ctx, time) {
  const x = BECO_CHURCH_X - 400;
  becoSprite(ctx, 'church', x, -1370, 800, 1370 + BECO_CHURCH_BOTTOM, 1, becoPaintChurch);
  becoDrawRose(ctx, time);
}

// casas de tijolo em fileira: telhados, chaminés e janelas, geradas uma vez só
function becoMakeRow(seed, x0, x1) {
  const rr = rng(seed), blocks = [];
  let x = x0;
  while (x < x1) {
    const w = 170 + rr() * 170;
    blocks.push({ x, w, h: 460 + rr() * 300, gable: rr() < 0.55, chim: rr(), windows: becoMakeWindows(rr, w) });
    x += w;
  }
  return blocks;
}

function becoMakeWindows(rr, w) {
  const list = [], cols = Math.max(2, Math.floor(w / 76));
  for (let r = 0; r < 6; r++) {
    for (let c = 0; c < cols; c++) {
      if (rr() < 0.14) continue;
      list.push({ c: (c + 0.5) / cols, r, lit: rr() < 0.11, broken: rr() < 0.08 });
    }
  }
  return list;
}

const BECO_ROWS = [becoMakeRow(41, -2000, -300), becoMakeRow(77, 330, 2000)];

function becoRowPath(ctx, blocks) {
  ctx.beginPath();
  const first = blocks[0];
  ctx.moveTo(first.x, BECO_ROW_BOTTOM);
  for (const b of blocks) {
    ctx.lineTo(b.x, -b.h);
    if (b.gable) ctx.lineTo(b.x + b.w / 2, -b.h - 78);
    // chaminé com potes de barro
    const cx = b.x + b.w * (0.2 + b.chim * 0.6);
    if (!b.gable) { ctx.lineTo(cx - 22, -b.h); ctx.lineTo(cx - 22, -b.h - 70); ctx.lineTo(cx - 12, -b.h - 70); ctx.lineTo(cx - 12, -b.h - 92); ctx.lineTo(cx + 12, -b.h - 92); ctx.lineTo(cx + 12, -b.h - 70); ctx.lineTo(cx + 22, -b.h - 70); ctx.lineTo(cx + 22, -b.h); }
    ctx.lineTo(b.x + b.w, -b.h);
  }
  ctx.lineTo(blocks[blocks.length - 1].x + blocks[blocks.length - 1].w, BECO_ROW_BOTTOM);
  ctx.closePath();
}

// janelas apagadas vão na parte assada; as acesas tremulam e são desenhadas a cada quadro
function becoPaintWindows(ctx, b) {
  for (const W of b.windows) {
    const wx = b.x + W.c * b.w - 15, wy = -b.h + 44 + W.r * 66, wh = 42;
    if (wy > BECO_ROW_BOTTOM) continue;
    if (!W.lit) { ctx.fillStyle = W.broken ? 'rgba(10,8,12,0.9)' : 'rgba(62,56,66,0.55)'; ctx.fillRect(wx, wy, 30, wh); }
    ctx.fillStyle = 'rgba(14,11,15,0.85)';
    ctx.fillRect(wx + 14, wy, 2.5, wh); ctx.fillRect(wx, wy + 19, 30, 2.5);
  }
}

function becoDrawLitWindows(ctx, blocks, time) {
  for (const b of blocks) {
    for (const W of b.windows) {
      const wy = -b.h + 44 + W.r * 66;
      if (!W.lit || wy > BECO_ROW_BOTTOM) continue;
      const flick = 0.7 + 0.3 * Math.sin(time * 5 + W.c * 40) * Math.sin(time * 1.7 + W.r);
      ctx.fillStyle = `rgba(${BECO_LIT_RGB},${0.62 * flick})`;
      const wx = b.x + W.c * b.w - 15;
      ctx.fillRect(wx, wy, 14, 19); ctx.fillRect(wx + 16.5, wy, 13.5, 19);
      ctx.fillRect(wx, wy + 21.5, 14, 20.5); ctx.fillRect(wx + 16.5, wy + 21.5, 13.5, 20.5);
    }
  }
}

function becoPaintRow(ctx, blocks) {
  ctx.fillStyle = fadeFill(ctx, [24, 19, 26], 1, -780, BECO_ROW_BOTTOM);
  becoRowPath(ctx, blocks);
  ctx.fill();
  // fiadas de tijolo, só no alto, onde não disputam com a luta
  ctx.strokeStyle = 'rgba(112,72,62,0.2)'; ctx.lineWidth = 1.5;
  ctx.beginPath();
  for (const b of blocks) {
    for (let y = -b.h + 12; y < BECO_ROW_BOTTOM; y += 22) { ctx.moveTo(b.x + 4, y); ctx.lineTo(b.x + b.w - 4, y); }
  }
  ctx.stroke();
  for (const b of blocks) becoPaintWindows(ctx, b);
}

function becoDrawRows(ctx, time) {
  BECO_ROWS.forEach((blocks, i) => {
    const first = blocks[0].x, last = blocks[blocks.length - 1].x + blocks[blocks.length - 1].w, x0 = Math.max(first, -BECO_ROW_REACH), x1 = Math.min(last, BECO_ROW_REACH);
    becoSprite(ctx, 'row' + i, x0, BECO_ROW_TOP, x1 - x0, BECO_ROW_BOTTOM - BECO_ROW_TOP, BECO_ROW_RES, c => becoPaintRow(c, blocks));
    becoDrawLitWindows(ctx, blocks, time);
  });
}

// a faixa da luta: neblina clara que engole tudo do meio da tela para baixo
function becoDrawFogBand(ctx) {
  const g = ctx.createLinearGradient(0, -600, 0, BECO_FOG_OPAQUE);
  g.addColorStop(0, rgbStr(BECO_FOG_RGB, 0));
  g.addColorStop(0.44, rgbStr(BECO_FOG_RGB, 0.08));
  g.addColorStop(0.73, rgbStr(BECO_FOG_RGB, 0.62));
  g.addColorStop(1, rgbStr(BECO_FOG_RGB, 1));
  ctx.fillStyle = g;
  ctx.fillRect(-4000, -600, 8000, 600 + BECO_FOG_OPAQUE);
  ctx.fillStyle = rgbStr(BECO_FOG_RGB);
  ctx.fillRect(-4000, BECO_FOG_OPAQUE, 8000, 10 - BECO_FOG_OPAQUE);
}

// rua de pedras molhadas: clara na linha da neblina, escura perto da câmera
function becoDrawStreet(ctx, cam, V) {
  const g = ctx.createLinearGradient(0, 0, 0, 230);
  g.addColorStop(0, '#9a9698');
  g.addColorStop(0.12, '#6c686c');
  g.addColorStop(0.55, '#3c383e');
  g.addColorStop(1, '#201c22');
  ctx.fillStyle = g;
  ctx.fillRect(-4000, 0, 8000, 600);
  const half = V.w / 2 / cam.s + 60;
  const x0 = cam.x - half, x1 = cam.x + half;
  ctx.strokeStyle = 'rgba(16,13,18,0.42)'; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
  ctx.beginPath();
  let y = 7, h = 8, row = 0;
  while (y < 260) {
    const w = h * 3.1, off = (row % 2) * w * 0.5;
    ctx.moveTo(x0, y); ctx.lineTo(x1, y);
    for (let x = Math.floor((x0 - off) / w) * w + off; x < x1; x += w) { ctx.moveTo(x, y); ctx.lineTo(x + h * 0.32, y + h); }
    y += h; h *= 1.3; row++;
  }
  ctx.stroke();
}

// a lua tinge a própria neblina: um resto de vermelho por cima da faixa clara
function becoDrawMoonTint(ctx) {
  const M = BECO_MOON, g = ctx.createRadialGradient(M.x, M.y, M.r * 0.4, M.x, M.y, M.r * 1.9);
  g.addColorStop(0, 'rgba(176,44,38,0.5)');
  g.addColorStop(0.5, 'rgba(150,40,40,0.16)');
  g.addColorStop(1, 'rgba(120,30,34,0)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(M.x, M.y, M.r * 1.9, 0, TAU); ctx.fill();
  // o disco vaza pela neblina: mantém a forma mesmo com a faixa clara por cima
  ctx.fillStyle = 'rgba(158,34,32,0.42)';
  ctx.beginPath(); ctx.arc(M.x, M.y, M.r, 0, TAU); ctx.fill();
}

// fachadas fantasma na neblina, em tom médio: dão arquitetura à faixa da luta sem disputar com os bonecos pretos
function becoStreetFront(ctx, x, w, doorAt) {
  const g = ctx.createLinearGradient(0, -470, 0, -6);
  g.addColorStop(0, 'rgba(92,80,82,0.62)');
  g.addColorStop(0.55, 'rgba(112,100,100,0.46)');
  g.addColorStop(1, 'rgba(136,130,130,0)');
  ctx.fillStyle = g;
  ctx.fillRect(x, -470, w, 470);
  ctx.strokeStyle = 'rgba(58,44,44,0.2)'; ctx.lineWidth = 1.4;
  ctx.beginPath();
  for (let y = -462; y < -60; y += 20) { ctx.moveTo(x, y); ctx.lineTo(x + w, y); }
  ctx.stroke();
  ctx.fillStyle = 'rgba(50,42,46,0.42)';
  ctx.beginPath();
  becoArchPath(ctx, x + w * doorAt, 0, 74, 214);
  for (const u of [0.2, 0.5, 0.8]) { ctx.rect(x + w * u - 26, -420, 52, 92); ctx.rect(x + w * u - 26, -290, 52, 92); }
  ctx.fill();
}

// figuras encapuzadas ao longe: só aparecem depois que a fenda racha, e não se mexem
function becoDrawWatchers(ctx, time) {
  const crack = typeof Beco !== 'undefined' ? Beco.crack : 0;
  if (crack < BECO_WATCH_FROM) return;
  const a = clamp((crack - BECO_WATCH_FROM) / 0.5, 0, 1);
  ctx.fillStyle = `rgba(30,24,30,${a * 0.62})`;
  ctx.beginPath();
  for (const W of BECO_WATCHERS) becoWatcherPath(ctx, W.x + Math.sin(time * 0.4 + W.x) * 1.5, W.h);
  ctx.fill();
  // olhos: dois pontos vermelhos, só com a fenda bem aberta
  if (crack < 0.5) return;
  ctx.fillStyle = `rgba(226,44,28,${clamp((crack - 0.5) * 3, 0, 1) * (0.7 + 0.3 * Math.sin(time * 1.3))})`;
  for (const W of BECO_WATCHERS) {
    for (const s of [-1, 1]) ctx.fillRect(W.x + s * W.h * 0.028 - 2, -W.h * 0.87, 4, 3);
  }
}

// capuz em ponta, ombros caídos e manto que alarga e se perde na neblina
function becoWatcherPath(ctx, x, h) {
  ctx.moveTo(x - h * 0.2, 0);
  ctx.quadraticCurveTo(x - h * 0.17, -h * 0.4, x - h * 0.14, -h * 0.7);
  ctx.quadraticCurveTo(x - h * 0.12, -h * 0.78, x - h * 0.06, -h * 0.8);
  ctx.quadraticCurveTo(x - h * 0.07, -h * 0.94, x + h * 0.01, -h);
  ctx.quadraticCurveTo(x + h * 0.07, -h * 0.92, x + h * 0.06, -h * 0.8);
  ctx.quadraticCurveTo(x + h * 0.12, -h * 0.78, x + h * 0.14, -h * 0.7);
  ctx.quadraticCurveTo(x + h * 0.17, -h * 0.4, x + h * 0.2, 0);
  ctx.closePath();
}

function becoDrawDusk(ctx, V) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const g = ctx.createLinearGradient(0, V.y, 0, V.y + V.h * BECO_DUSK_H);
  g.addColorStop(0, 'rgba(14,9,16,0.82)');
  g.addColorStop(0.55, 'rgba(18,12,20,0.34)');
  g.addColorStop(1, 'rgba(18,12,20,0)');
  ctx.fillStyle = g;
  ctx.fillRect(V.x, V.y, V.w, V.h * BECO_DUSK_H);
}

// tudo que é macio: céu, lua, igreja, casas, neblina e luzes no ar
function becoPaintBackdrop(ctx, cam, V, time) {
  parallaxLayer(ctx, cam, V, BECO_MOON_P, () => becoDrawMoon(ctx, time));
  parallaxLayer(ctx, cam, V, 0.22, () => {
    ctx.save();
    ctx.scale(BECO_CHURCH_SCALE, BECO_CHURCH_SCALE);
    becoDrawChurch(ctx, time);
    ctx.restore();
  });
  parallaxLayer(ctx, cam, V, 0.55, () => becoDrawRows(ctx, time));
  parallaxLayer(ctx, cam, V, 1, () => becoDrawFogBand(ctx));
  parallaxLayer(ctx, cam, V, BECO_MOON_P, () => becoDrawMoonTint(ctx));
  parallaxLayer(ctx, cam, V, 0.22, () => {
    ctx.fillStyle = 'rgba(70,62,68,0.3)';
    ctx.beginPath(); becoArchPath(ctx, BECO_CHURCH_X, -30, 130, 360); ctx.fill();
  });
  parallaxLayer(ctx, cam, V, 0.5, () => becoDrawWatchers(ctx, time));
  parallaxLayer(ctx, cam, V, 0.74, () => { becoStreetFront(ctx, -1400, 780, 0.72); becoStreetFront(ctx, 610, 790, 0.3); });
  parallaxLayer(ctx, cam, V, 1, () => becoDrawAirLight(ctx, time, cam, V));
  becoDrawDusk(ctx, V);
}

// um buffer por tamanho de vista (a seleção de cenário desenha vários cartões no mesmo quadro)
const BECO_BUFFERS = new Map();
function becoBuffer(w, h) {
  const key = w + 'x' + h;
  let b = BECO_BUFFERS.get(key);
  if (!b) {
    if (BECO_BUFFERS.size >= BECO_BUFFER_MAX) BECO_BUFFERS.clear();
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    b = { c, ctx: c.getContext('2d', { alpha: false }) };
    BECO_BUFFERS.set(key, b);
  }
  return b;
}

// O fundo é só névoa e silhueta: em meia resolução fica igual (até ganha profundidade de campo) e custa um quarto.
function becoArt(ctx, cam, V, time, st) {
  if (typeof document === 'undefined') {
    becoPaintBackdrop(ctx, cam, V, time);
  } else {
    const k = BECO_BACK_RES, w = Math.ceil(V.w * k), h = Math.ceil(V.h * k), b = becoBuffer(w, h), c = b.ctx;
    const camK = { x: cam.x, y: cam.y, s: cam.s * k, ox: cam.ox * k, oy: cam.oy * k, rot: 0 }, Vk = { x: 0, y: 0, w, h };
    const flash = typeof StageFX !== 'undefined' ? StageFX.flash : 0;
    const sky = c.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, rgbStr(st.sky[0].map(v => clamp(v + flash * 90, 0, 255))));
    sky.addColorStop(1, rgbStr(st.sky[1].map(v => clamp(v + flash * 40, 0, 255))));
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.fillStyle = sky;
    c.fillRect(0, 0, w, h);
    becoPaintBackdrop(c, camK, Vk, time);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(b.c, V.x, V.y, V.w, V.h);
  }
  parallaxLayer(ctx, cam, V, 1, () => becoDrawStreet(ctx, cam, V));
}

// ---------- parede: tijolos, cano e cartazes rasgados (só os 90 primeiros de largura aparecem na tela) ----------
const BECO_WALL_W = 340;
const BECO_POSTERS = [
  { dx: 12, y: -262, w: 64, h: 92, tone: '#b7ad94', seed: 3, rot: -0.03 },
  { dx: 34, y: -150, w: 58, h: 74, tone: '#a39a86', seed: 7, rot: 0.05 },
  { dx: 8, y: -420, w: 72, h: 96, tone: '#c2b79e', seed: 11, rot: 0.02 },
];

function becoDrawBricks(ctx, s, x0) {
  const g = ctx.createLinearGradient(0, -980, 0, 0);
  g.addColorStop(0, 'rgba(40,28,32,0)');
  g.addColorStop(0.35, 'rgba(58,38,38,0.82)');
  g.addColorStop(0.8, 'rgba(118,82,72,0.98)');
  g.addColorStop(1, 'rgba(138,110,100,1)');
  ctx.fillStyle = g;
  ctx.fillRect(Math.min(x0, x0 + s * BECO_WALL_W), -980, BECO_WALL_W, 982);
  // tijolos soltos, um pouco mais escuros ou mais claros que a massa
  const rr = rng(s > 0 ? 901 : 902), bw = 44, bh = 20;
  for (let i = 0; i < 26; i++) {
    const r = (rr() * 34) | 0, c = (rr() * 5) | 0, dark = rr() < 0.6;
    ctx.fillStyle = dark ? 'rgba(52,30,28,0.34)' : 'rgba(186,146,126,0.24)';
    ctx.fillRect(s > 0 ? x0 + c * bw + (r % 2) * bw / 2 : x0 - (c + 1) * bw - (r % 2) * bw / 2, -(r + 1) * bh, bw - 2, bh - 2);
  }
  ctx.strokeStyle = 'rgba(30,20,22,0.5)'; ctx.lineWidth = 1.8;
  ctx.beginPath();
  for (let r = 0; r < 44; r++) {
    const y = -r * bh;
    ctx.moveTo(x0, y); ctx.lineTo(x0 + s * BECO_WALL_W, y);
    for (let c = 0; c < 8; c++) { const x = x0 + s * (c * bw + (r % 2) * bw / 2); ctx.moveTo(x, y); ctx.lineTo(x, y - bh); }
  }
  ctx.stroke();
}

// cartaz com a borda de baixo rasgada e um canto solto que bate quando a parede leva um baque
function becoDrawPoster(ctx, s, x0, P, flap, ink) {
  const rr = rng(P.seed);
  ctx.save();
  ctx.translate(x0 + s * P.dx, P.y);
  ctx.rotate(P.rot * s);
  ctx.scale(s, 1);
  const corner = clamp(flap, -1.4, 1.4) * 14;
  const path = () => {
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(P.w, 2);
    ctx.lineTo(P.w + corner * 0.3, P.h * 0.55);
    let x = P.w + corner;
    for (let i = 0; x > 2; i++) { x -= 6 + rr() * 11; ctx.lineTo(Math.max(0, x), P.h - (i % 2 ? 2 : 6 + rr() * 16)); }
    ctx.closePath();
  };
  path(); ctx.fillStyle = 'rgba(14,10,12,0.35)'; ctx.save(); ctx.translate(2, 3); ctx.fill(); ctx.restore();
  ctx.fillStyle = P.tone; ctx.fill();
  ctx.strokeStyle = 'rgba(30,24,24,0.7)'; ctx.lineWidth = 1.4; ctx.stroke();
  // "letreiro" e silhueta impressos, sem fonte: linhas grossas e um rosto apagado
  ctx.fillStyle = ink;
  ctx.fillRect(P.w * 0.14, 8, P.w * 0.72, 7);
  ctx.fillRect(P.w * 0.24, 19, P.w * 0.52, 3);
  ctx.beginPath(); ctx.arc(P.w * 0.5, P.h * 0.46, P.w * 0.17, 0, TAU); ctx.fill();
  ctx.fillRect(P.w * 0.24, P.h * 0.62, P.w * 0.52, 3);
  ctx.restore();
}

function becoWall(ctx, s, x0, time, ink) {
  becoDrawBricks(ctx, s, x0);
  // cano de ferro escorrendo
  ctx.fillStyle = 'rgba(22,18,22,0.85)';
  ctx.fillRect(s > 0 ? x0 + 62 : x0 - 69, -700, 7, 702);
  const flap = typeof Beco !== 'undefined' ? Beco.flap[s > 0 ? 1 : 0] : 0;
  for (const P of BECO_POSTERS) becoDrawPoster(ctx, s, x0, P, flap, 'rgba(30,20,22,0.82)');
  void time; void ink;
}
