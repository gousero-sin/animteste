// Bambuzal sob Chuva: tudo o que é pintado UMA vez (folhas do Biombo). Serras na névoa, seis fileiras de colmos (cada
// uma mais escura e mais nítida), a cabana de palha, a lanterna de pedra, o chão de pedras molhadas e as folhas avulsas
// que os vivos reusam (gomo de colmo, copa, faixa de névoa, véu de chuva). Nada aqui depende de `time`.
// Ficha: docs/cenarios-update/fichas/bambuzal.md.
'use strict';

const BMB_MIST = [200, 210, 200];        // névoa da faixa da luta
const BMB_LIGHT = [164, 184, 104];       // luz verde-amarela na quina do colmo
const BMB_CUT = [214, 226, 160];         // corte fresco
const BMB_FLAME = [255, 196, 120];
const BMB_SEG_LEN = 400;                 // gomo das folhas avulsas (unidades da folha)
const BMB_SEG_W = 30;

// ---------- folha de bambu: lança curta, caída pelo peso da água ----------
function bmbLeaf(c, x, y, ang, len, wid) {
  const ca = Math.cos(ang), sa = Math.sin(ang), nx = -sa * wid, ny = ca * wid;
  const tx = x + ca * len, ty = y + sa * len, mx = x + ca * len * 0.42, my = y + sa * len * 0.42;
  c.moveTo(x, y);
  c.quadraticCurveTo(mx + nx, my + ny, tx, ty);
  c.quadraticCurveTo(mx - nx * 0.7, my - ny * 0.7, x, y);
}

// ramo que sai do nó e se abre em leque de folhas caídas; dir = -1 ou 1
function bmbSpray(c, rr, x, y, dir, k, rgb, a) {
  const bx = x + dir * (30 + rr() * 40) * k, by = y - (8 + rr() * 26) * k;
  c.strokeStyle = rgbStr(rgb.map(v => v * 0.8), a); c.lineWidth = 2 * k;
  c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + dir * 14 * k, by - 6 * k, bx, by); c.stroke();
  c.fillStyle = rgbStr(rgb, a);
  c.beginPath();
  const n = 4 + ((rr() * 5) | 0);
  for (let i = 0; i < n; i++) {
    const u = i / n, px = lerp(x + dir * 8 * k, bx, 0.35 + u * 0.65), py = lerp(y, by, 0.35 + u * 0.65);
    const ang = Math.PI / 2 + dir * (-1.15 + rr() * 0.9) + (rr() - 0.5) * 0.4; // caindo, abertas para fora
    bmbLeaf(c, px, py, ang, (34 + rr() * 30) * k, (4.2 + rr() * 2) * k);
  }
  c.fill();
}

// um colmo curvo: gomos com nós, luz na quina esquerda e sombra na direita
function bmbStalk(c, rr, x, h, w, lean, rgb, o) {
  const at = t => [x + lean * t * t, -h * t];
  const seg = (o.node || 90) * (0.85 + rr() * 0.3);
  const n = Math.max(2, Math.round(h / seg)), tone = 0.9 + rr() * 0.2;
  const body = rgb.map(v => clamp(v * tone, 0, 255)), dark = body.map(v => v * 0.62), lite = body.map((v, i) => lerp(v, BMB_LIGHT[i], 0.45));
  c.lineCap = 'butt';
  for (let i = 0; i < n; i++) {
    const t0 = i / n, t1 = (i + 1) / n - 0.004, p0 = at(t0), p1 = at(t1), ww = w * (1 - 0.3 * t0);
    c.strokeStyle = rgbStr(body); c.lineWidth = ww;
    c.beginPath(); c.moveTo(p0[0], p0[1]); c.lineTo(p1[0], p1[1]); c.stroke();
    if (o.flat) continue;
    c.strokeStyle = rgbStr(dark, 0.7); c.lineWidth = ww * 0.28;
    c.beginPath(); c.moveTo(p0[0] + ww * 0.34, p0[1]); c.lineTo(p1[0] + ww * 0.34, p1[1]); c.stroke();
    c.strokeStyle = rgbStr(lite, 0.75); c.lineWidth = ww * 0.16;
    c.beginPath(); c.moveTo(p0[0] - ww * 0.26, p0[1] - 3); c.lineTo(p1[0] - ww * 0.26, p1[1] + 3); c.stroke();
    // nó: anel escuro com o fio claro logo acima
    c.strokeStyle = rgbStr(dark, 0.95); c.lineWidth = Math.max(1.5, ww * 0.12);
    c.beginPath(); c.moveTo(p1[0] - ww * 0.62, p1[1]); c.lineTo(p1[0] + ww * 0.62, p1[1]); c.stroke();
    c.strokeStyle = rgbStr(lite, 0.6); c.lineWidth = Math.max(1, ww * 0.06);
    c.beginPath(); c.moveTo(p1[0] - ww * 0.5, p1[1] - ww * 0.14); c.lineTo(p1[0] + ww * 0.3, p1[1] - ww * 0.14); c.stroke();
  }
  if (!o.leaves) return;
  for (let i = Math.floor(n * (o.from || 0.45)); i < n; i++) {
    if (rr() > (o.dense || 0.7)) continue;
    const p = at((i + 1) / n);
    bmbSpray(c, rr, p[0], p[1], rr() < 0.5 ? -1 : 1, o.leafK || 1, o.leafRgb || body, o.leafA || 1);
  }
}

// some na névoa perto do chão: apaga a base da fileira em degradê (a faixa da luta fica clara)
function bmbFadeBase(c, x0, x1, top, keep) {
  c.save();
  c.globalCompositeOperation = 'destination-out';
  const g = c.createLinearGradient(0, top, 0, 30);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(0.55, `rgba(0,0,0,${(1 - keep) * 0.6})`);
  g.addColorStop(1, `rgba(0,0,0,${1 - keep})`);
  c.fillStyle = g;
  c.fillRect(x0, top, x1 - x0, 60 - top);
  c.restore();
}

// fileira inteira de colmos: o: { seed, x0, x1, gap, hMin, hMax, wMin, wMax, lean, rgb, node, leaves, fade, keep }
function bmbRank(o) {
  return c => {
    const rr = rng(o.seed);
    for (let x = o.x0; x < o.x1; x += o.gap * (0.55 + rr() * 0.9)) {
      if (o.skip && o.skip(x)) continue;
      const h = lerp(o.hMin, o.hMax, rr()), w = lerp(o.wMin, o.wMax, rr()), lean = (rr() - 0.5) * 2 * o.lean;
      bmbStalk(c, rr, x, h, w, lean, o.rgb, o);
    }
    if (o.extra) o.extra(c, rr);
    bmbFadeBase(c, o.x0 - 200, o.x1 + 200, -o.fade, o.keep);
  };
}

// ---------- serras na névoa (bem longe, quase brancas) ----------
function bmbMountains(rgb, a) {
  return c => {
    c.fillStyle = fadeFill(c, rgb, a * 0.7, -980, 20);
    ridge(c, 811, -2900, 2900, 30, -980, -520, true); c.fill();
    c.fillStyle = fadeFill(c, rgb.map(v => v * 0.94), a, -700, 30);
    ridge(c, 823, -2900, 2900, 30, -700, -300, true); c.fill();
  };
}

// ---------- cabana de palha com lanterna de papel (fileira do meio) ----------
const BMB_HUT = { x: -820, y: 0, lamp: [-735, -178] };

function bmbHut(c) {
  const { x } = BMB_HUT, wood = [70, 62, 52], straw = [112, 104, 78];
  c.fillStyle = rgbStr(wood);
  for (const dx of [-120, -40, 60, 130]) c.fillRect(x + dx - 7, -190, 14, 190);
  c.fillStyle = rgbStr(wood.map(v => v * 0.8), 0.9);
  c.fillRect(x - 128, -170, 262, 120);                  // parede de esteira
  c.strokeStyle = rgbStr(wood.map(v => v * 1.25), 0.5); c.lineWidth = 2;
  for (let yy = -165; yy < -55; yy += 9) { c.beginPath(); c.moveTo(x - 126, yy); c.lineTo(x + 132, yy); c.stroke(); }
  c.fillStyle = 'rgba(236,206,150,0.55)'; c.fillRect(x - 30, -150, 56, 60);   // janela de papel acesa
  // telhado de palha grosso, beiral caído pela chuva
  c.fillStyle = rgbStr(straw);
  c.beginPath();
  c.moveTo(x - 200, -168); c.quadraticCurveTo(x - 90, -232, x - 20, -300); c.lineTo(x + 30, -300);
  c.quadraticCurveTo(x + 110, -232, x + 214, -162); c.lineTo(x + 196, -150); c.lineTo(x - 186, -156); c.closePath(); c.fill();
  c.strokeStyle = rgbStr(straw.map(v => v * 0.72), 0.8); c.lineWidth = 2.2;
  const rr = rng(91);
  for (let i = 0; i < 70; i++) {
    const u = rr(), sx = lerp(x - 190, x + 205, u), sy = -160 - Math.sin(u * Math.PI) * 120 * rr();
    c.beginPath(); c.moveTo(sx, sy); c.lineTo(sx + (u - 0.5) * 30, sy + 22 + rr() * 16); c.stroke();
  }
  // lanterna de papel no beiral
  const [lx, ly] = BMB_HUT.lamp;
  c.strokeStyle = 'rgba(40,34,30,0.9)'; c.lineWidth = 2; c.beginPath(); c.moveTo(lx, -160); c.lineTo(lx, ly - 22); c.stroke();
  c.fillStyle = 'rgb(232,170,96)'; c.beginPath(); c.ellipse(lx, ly, 15, 21, 0, 0, TAU); c.fill();
  c.strokeStyle = 'rgba(120,60,36,0.8)'; c.lineWidth = 1.5;
  for (const dy of [-10, 0, 10]) { c.beginPath(); c.moveTo(lx - 14, ly + dy); c.lineTo(lx + 14, ly + dy); c.stroke(); }
}

// ---------- lanterna de pedra (tōrō) com musgo, quase no plano da luta ----------
const BMB_LANTERN = { p: 0.86, x: 470, flame: [470, -118] };

function bmbLantern(c) {
  const { x } = BMB_LANTERN, st = [104, 110, 104], dk = st.map(v => v * 0.62), moss = [92, 116, 66];
  c.fillStyle = rgbStr(dk); c.beginPath(); c.ellipse(x, 2, 70, 12, 0, 0, TAU); c.fill();
  c.fillStyle = rgbStr(st);
  c.fillRect(x - 40, -22, 80, 22);                    // base
  c.fillRect(x - 14, -84, 28, 62);                    // haste
  c.fillRect(x - 34, -96, 68, 14);                    // prato
  c.fillStyle = rgbStr(dk); c.fillRect(x - 24, -142, 48, 46);        // casa do fogo
  c.fillStyle = 'rgba(255,206,140,0.92)'; c.fillRect(x - 13, -134, 26, 30);   // janela acesa
  c.strokeStyle = rgbStr(dk); c.lineWidth = 3; c.strokeRect(x - 13, -134, 26, 30);
  c.fillStyle = rgbStr(st);
  c.beginPath(); c.moveTo(x - 64, -138); c.quadraticCurveTo(x - 20, -150, x, -182); c.quadraticCurveTo(x + 20, -150, x + 64, -138); c.lineTo(x + 54, -132); c.lineTo(x - 54, -132); c.closePath(); c.fill();
  c.fillRect(x - 6, -196, 12, 16);
  c.beginPath(); c.arc(x, -200, 9, 0, TAU); c.fill();
  // musgo e escorrido de chuva
  c.fillStyle = rgbStr(moss, 0.85);
  for (const [mx, my, rx] of [[x - 30, -138, 22], [x + 34, -136, 16], [x - 18, -92, 14], [x + 26, -20, 18], [x - 30, -16, 12]]) { c.beginPath(); c.ellipse(mx, my, rx, 5, 0, 0, TAU); c.fill(); }
  c.strokeStyle = 'rgba(230,236,232,0.35)'; c.lineWidth = 1.5;
  for (const sx of [x - 30, x - 4, x + 22]) { c.beginPath(); c.moveTo(sx, -134); c.lineTo(sx + 1, -98); c.stroke(); }
  // samambaias ao pé
  bmbFerns(c, rng(55), x - 120, x + 120, 5, 0.9, [70, 96, 64]);
}

function bmbFerns(c, rr, x0, x1, n, k, rgb) {
  c.strokeStyle = rgbStr(rgb); c.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const x = lerp(x0, x1, rr()), dir = rr() < 0.5 ? -1 : 1, L = (50 + rr() * 50) * k;
    const tx = x + dir * L, ty = -L * 0.55;
    c.lineWidth = 2.4 * k;
    c.beginPath(); c.moveTo(x, 4); c.quadraticCurveTo(x + dir * L * 0.3, -L * 0.8, tx, ty); c.stroke();
    c.lineWidth = 1.6 * k;
    c.beginPath();
    for (let j = 1; j < 9; j++) {
      const u = j / 9, px = lerp(x, tx, u) + dir * Math.sin(u * 3) * 4, py = lerp(4, ty, u) - Math.sin(u * Math.PI) * L * 0.28, f = (1 - u) * 14 * k + 3;
      c.moveTo(px, py); c.lineTo(px - dir * f * 0.3, py + f);
      c.moveTo(px, py); c.lineTo(px + dir * f * 0.6, py + f * 0.7);
    }
    c.stroke();
  }
}

// ---------- chão: trilha de pedras chatas, terra molhada, musgo, capim, folhas caídas ----------
const BMB_SHISHI = { x: -872, pivot: [-872, -30], len: 104, back: 0.36 };

function bmbStone(c, x, y, rx, ry, seed, rgb) {
  const rr = rng(seed);
  c.beginPath();
  for (let i = 0; i <= 10; i++) {
    const a = (i / 10) * TAU, k = 0.86 + rr() * 0.22;
    const px = x + Math.cos(a) * rx * k, py = y + Math.sin(a) * ry * k;
    if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
  }
  c.closePath();
  c.fillStyle = rgbStr(rgb); c.fill();
  c.strokeStyle = 'rgba(30,38,34,0.55)'; c.lineWidth = 2; c.stroke();
  // brilho de molhado na borda de cima
  c.strokeStyle = 'rgba(226,234,230,0.5)'; c.lineWidth = 1.6;
  c.beginPath(); c.ellipse(x - rx * 0.12, y - ry * 0.28, rx * 0.62, ry * 0.42, 0, Math.PI * 1.1, Math.PI * 1.75); c.stroke();
}

function bmbGround(c) {
  // a borda de cima some na névoa: o horizonte não tem linha
  const g = c.createLinearGradient(0, -8, 0, 420);
  g.addColorStop(0, 'rgba(178,188,176,0)'); g.addColorStop(0.03, rgbStr([158, 168, 154])); g.addColorStop(0.1, rgbStr([128, 138, 124]));
  g.addColorStop(0.4, rgbStr([94, 104, 90])); g.addColorStop(1, rgbStr([60, 68, 58]));
  c.fillStyle = g; c.fillRect(-1500, -8, 3000, 446);
  const rr = rng(4040);
  // terra encharcada: manchas escuras e brilhos de água rasa
  for (let i = 0; i < 70; i++) {
    const x = -1450 + rr() * 2900, y = 14 + rr() * 380, rx = 30 + rr() * 110;
    c.fillStyle = rr() < 0.6 ? `rgba(46,56,46,${0.12 + rr() * 0.16})` : `rgba(206,216,210,${0.08 + rr() * 0.1})`;
    c.beginPath(); c.ellipse(x, y, rx, rx * 0.12, 0, 0, TAU); c.fill();
  }
  // pedras chatas da trilha (perspectiva: achatadas, maiores embaixo)
  for (let i = 0; i < 46; i++) {
    const row = i % 3, y = [26, 74, 150][row] + rr() * 14, k = [0.7, 0.95, 1.3][row];
    const x = -1450 + (i / 46) * 2900 + rr() * 60;
    bmbStone(c, x, y, (36 + rr() * 26) * k, (9 + rr() * 5) * k, 900 + i, [88 + rr() * 20, 96 + rr() * 18, 92 + rr() * 16]);
  }
  // musgo entre as pedras e capim nas bordas da trilha
  c.fillStyle = 'rgba(92,118,66,0.55)';
  for (let i = 0; i < 90; i++) { const x = -1450 + rr() * 2900, y = 8 + rr() * 200; c.beginPath(); c.ellipse(x, y, 10 + rr() * 26, 3 + rr() * 3, 0, 0, TAU); c.fill(); }
  c.strokeStyle = 'rgba(66,92,56,0.85)'; c.lineCap = 'round';
  for (let i = 0; i < 260; i++) {
    const x = -1480 + rr() * 2960, y = rr() < 0.5 ? 2 + rr() * 10 : 200 + rr() * 220, h = 10 + rr() * 26, lean = (rr() - 0.5) * 16;
    c.lineWidth = 1.4 + rr() * 1.4;
    c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + lean * 0.3, y - h * 0.6, x + lean, y - h); c.stroke();
  }
  // folhas caídas amareladas e brotos de bambu
  for (let i = 0; i < 80; i++) {
    const x = -1450 + rr() * 2900, y = 6 + rr() * 300, a = rr() * TAU;
    c.fillStyle = rr() < 0.5 ? 'rgba(170,164,96,0.75)' : 'rgba(120,132,80,0.75)';
    c.beginPath(); bmbLeaf(c, x, y, a, 18 + rr() * 10, 3.2); c.fill();
  }
  for (const [x, h] of [[-1120, 44], [-300, 30], [820, 38], [1180, 52]]) {
    c.fillStyle = 'rgb(108,96,62)';
    c.beginPath(); c.moveTo(x - h * 0.28, 4); c.quadraticCurveTo(x - h * 0.2, -h * 0.6, x + 2, -h); c.quadraticCurveTo(x + h * 0.14, -h * 0.5, x + h * 0.28, 4); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(52,44,30,0.7)'; c.lineWidth = 1.4;
    for (let k = 1; k < 4; k++) { c.beginPath(); c.moveTo(x - h * 0.22 + k * 2, 4 - k * h * 0.22); c.lineTo(x + h * 0.2 - k * 2, -k * h * 0.22 - 4); c.stroke(); }
  }
  bmbShishiStones(c);
}

// pedras do shishi-odoshi: a bacia d'água e a pedra onde a bica bate; o poste e o cano que trazem a água
function bmbShishiStones(c) {
  const x = BMB_SHISHI.x;
  bmbStone(c, x + 40, 6, 70, 16, 77, [90, 98, 94]);
  c.fillStyle = 'rgba(70,90,96,0.9)'; c.beginPath(); c.ellipse(x + 40, 2, 52, 9, 0, 0, TAU); c.fill();   // água da bacia
  c.strokeStyle = 'rgba(220,230,232,0.5)'; c.lineWidth = 1.5; c.beginPath(); c.ellipse(x + 34, 0, 30, 4, 0, Math.PI, TAU); c.stroke();
  bmbStone(c, x - 52, -2, 22, 12, 78, [96, 102, 98]);            // pedra de batida
}

// forquilha, poste e cano de bambu que alimenta a bica (kakei): sobem acima da folha do chão, então vão no floor
function bmbShishiFrame(c) {
  const x = BMB_SHISHI.x;
  c.lineCap = 'round';
  c.strokeStyle = 'rgb(58,74,54)'; c.lineWidth = 7;
  c.beginPath(); c.moveTo(x - 7, 4); c.lineTo(x - 7, -34); c.moveTo(x + 7, 4); c.lineTo(x + 7, -34); c.stroke();
  c.strokeStyle = 'rgb(76,98,66)'; c.lineWidth = 12;
  c.beginPath(); c.moveTo(x + 118, 4); c.lineTo(x + 118, -128); c.stroke();
  c.lineWidth = 9; c.beginPath(); c.moveTo(x + 156, -124); c.lineTo(x + 64, -108); c.stroke();
  c.strokeStyle = 'rgba(30,44,30,0.9)'; c.lineWidth = 2;
  c.beginPath(); c.moveTo(x + 112, -80); c.lineTo(x + 124, -80); c.moveTo(x + 112, -30); c.lineTo(x + 124, -30); c.stroke();
  c.strokeStyle = 'rgba(190,206,150,0.6)'; c.lineWidth = 2.5;
  c.beginPath(); c.moveTo(x + 114, -2); c.lineTo(x + 114, -124); c.stroke();
}

// ---------- folhas avulsas para os vivos ----------
// gomo de colmo (para os colmos que balançam): base em (0, 0), sobe até -BMB_SEG_LEN. kind 0 = de baixo, 2 = com ramos
function bmbSegPaint(kind, rgb) {
  return c => {
    const rr = rng(300 + kind * 17);
    const w = BMB_SEG_W * (1 - kind * 0.12), body = rgb, dark = body.map(v => v * 0.6), lite = body.map((v, i) => lerp(v, BMB_LIGHT[i], 0.5));
    const nodes = kind === 0 ? [0.32, 0.66, 1] : kind === 1 ? [0.3, 0.62, 1] : [0.28, 0.58, 0.86, 1];
    let y0 = 0;
    c.lineCap = 'butt';
    for (const u of nodes) {
      const y1 = -BMB_SEG_LEN * u + 2;
      c.strokeStyle = rgbStr(body); c.lineWidth = w;
      c.beginPath(); c.moveTo(0, y0); c.lineTo(0, y1); c.stroke();
      c.strokeStyle = rgbStr(dark, 0.75); c.lineWidth = w * 0.3;
      c.beginPath(); c.moveTo(w * 0.34, y0); c.lineTo(w * 0.34, y1); c.stroke();
      c.strokeStyle = rgbStr(lite, 0.8); c.lineWidth = w * 0.15;
      c.beginPath(); c.moveTo(-w * 0.27, y0 - 4); c.lineTo(-w * 0.27, y1 + 4); c.stroke();
      c.strokeStyle = rgbStr(dark); c.lineWidth = 3.2;
      c.beginPath(); c.moveTo(-w * 0.62, y1); c.lineTo(w * 0.62, y1); c.stroke();
      c.strokeStyle = rgbStr(lite, 0.7); c.lineWidth = 1.4;
      c.beginPath(); c.moveTo(-w * 0.5, y1 - 4); c.lineTo(w * 0.3, y1 - 4); c.stroke();
      // ramo curto com folhas nos gomos de cima
      if (kind === 2 && u > 0.5 && rr() < 0.8) bmbSpray(c, rr, 0, y1, rr() < 0.5 ? -1 : 1, 1.2, rgb.map(v => v * 0.95), 1);
      y0 = y1 - 2;
    }
    // filetes de água escorrendo
    c.strokeStyle = 'rgba(226,236,232,0.28)'; c.lineWidth = 1.2;
    for (let i = 0; i < 3; i++) { const x = (rr() - 0.5) * w * 0.6, y = -rr() * BMB_SEG_LEN; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 30 + rr() * 40); c.stroke(); }
  };
}

// copa: um leque de folhas pendentes no topo do colmo
function bmbCrownPaint(seed, rgb) {
  return c => {
    const rr = rng(seed);
    c.strokeStyle = rgbStr(rgb.map(v => v * 0.8)); c.lineWidth = 3; c.lineCap = 'round';
    c.beginPath(); c.moveTo(0, 0); c.lineTo(rr() * 10 - 5, -70); c.stroke();
    for (let i = 0; i < 9; i++) {
      const dir = i % 2 ? 1 : -1, y = -10 - i * 7;
      bmbSpray(c, rr, 0, y, dir, 1.3 + rr() * 0.4, rgb.map(v => v * (0.85 + rr() * 0.3)), 1);
    }
  };
}

// nuvem baixa de névoa: elipses macias numa folha, repetida em x
function bmbMistPaint(c) {
  const rr = rng(3131);
  for (let i = 0; i < 10; i++) {
    const x = -560 + i * 120 + rr() * 60, w = 200 + rr() * 220, h = 30 + rr() * 34;
    const g = c.createRadialGradient(x, 0, 0, x, 0, w);
    g.addColorStop(0, 'rgba(226,232,226,0.6)'); g.addColorStop(1, 'rgba(226,232,226,0)');
    c.fillStyle = g; c.beginPath(); c.ellipse(x, 0, w, h, 0, 0, TAU); c.fill();
  }
}

// véu de chuva: traços inclinados numa folha quadrada que se repete sem emenda (o vento empurra para a esquerda)
function bmbRainPaint(n, lenMin, lenMax, wid, rgb, seed) {
  return c => {
    const rr = rng(seed);
    c.lineCap = 'round';
    for (let i = 0; i < n; i++) {
      const x = rr() * 512, y = rr() * 512, L = lerp(lenMin, lenMax, rr()), a = 0.25 + rr() * 0.55;
      c.strokeStyle = rgbStr(rgb, a); c.lineWidth = wid * (0.7 + rr() * 0.6);
      // desenha nas 4 cópias vizinhas para a emenda do ladrilho não aparecer
      for (const ox of [-512, 0, 512]) for (const oy of [-512, 0]) {
        const px = x + ox, py = y + oy;
        if (px + L < -10 || px - L > 522 || py > 522 || py + L < -10) continue;
        c.beginPath(); c.moveTo(px, py); c.lineTo(px - L * 0.2, py + L); c.stroke();
      }
    }
  };
}
