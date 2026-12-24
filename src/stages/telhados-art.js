// Telhados da Cidade Proibida: as folhas do Biombo (pintadas uma vez). Nada aqui depende de `time` nem do entardecer:
// o sol, as nuvens, as andorinhas, as bandeiras, o gongo e o crepúsculo ficam em telhados-vivo.js e telhados.js.
// Ficha: docs/cenarios-update/fichas/telhados.md. O horizonte fica na altura dos olhos de quem luta na cumeeira:
// y ≈ −160 no plano da luta, que vira −160 / (0,45 + 0,55·p) em cada camada.
'use strict';

const TEL_INK = '#2a1610';
const TEL_TILE = [226, 164, 40], TEL_TILE_HI = [252, 214, 96], TEL_TILE_SH = [150, 92, 24], TEL_TILE_DEEP = [98, 58, 20];
const TEL_RED = [168, 46, 36], TEL_RED_SH = [110, 30, 26];
const TEL_TEAL = [44, 110, 112], TEL_GREEN = [62, 140, 92], TEL_GOLD = [230, 190, 90], TEL_MARBLE = [236, 226, 210];
const TEL_EYE = 160;
const telHorizon = p => -TEL_EYE / (0.45 + 0.55 * p);

function telStroke(c, w, color) { c.strokeStyle = color || TEL_INK; c.lineWidth = w; c.lineJoin = 'round'; c.lineCap = 'round'; }
function telMix(a, b, t) { return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]; }

// ---------- peças de arquitetura (servem a todas as distâncias; `fog` puxa a cor para a névoa da camada) ----------
// telhado de beiral curvo com telhas-canal: roof() do stage.js como contorno, gradiente de telha vidrada e canais
function telRoof(c, cx, y, w, h, curl, o = {}) {
  const fog = o.fog || 0, hazeRgb = o.haze || [236, 178, 140];
  const col = k => rgbStr(telMix(k, hazeRgb, fog));
  const top = y - h * 0.55;
  const g = c.createLinearGradient(0, top, 0, y);
  g.addColorStop(0, col(TEL_TILE_HI)); g.addColorStop(0.55, col(TEL_TILE)); g.addColorStop(1, col(TEL_TILE_SH));
  c.fillStyle = g;
  roof(c, cx, y, w, h, curl); c.fill();
  if (o.step) {
    c.save();
    roof(c, cx, y, w, h, curl); c.clip();
    c.strokeStyle = col(TEL_TILE_SH); c.lineWidth = o.step * 0.32;
    c.beginPath();
    for (let x = cx - w / 2 - curl; x <= cx + w / 2 + curl; x += o.step) { c.moveTo(x, top); c.lineTo(x + (x - cx) * 0.08, y + 6); }
    c.stroke();
    c.strokeStyle = col(TEL_TILE_HI); c.lineWidth = o.step * 0.12;
    c.beginPath();
    for (let x = cx - w / 2 - curl + o.step * 0.45; x <= cx + w / 2 + curl; x += o.step) { c.moveTo(x, top); c.lineTo(x + (x - cx) * 0.08, y + 6); }
    c.stroke();
    c.restore();
  }
  if (o.lw) { telStroke(c, o.lw, o.ink); roof(c, cx, y, w, h, curl); c.stroke(); }
  // cumeeira e os dois chiwen nas pontas
  c.fillStyle = col(TEL_TILE_DEEP);
  const rw = w * 0.6, rh = Math.max(2, h * 0.1);
  c.fillRect(cx - rw / 2, top - rh, rw, rh * 1.4);
  if (o.beasts !== false && h > 14) {
    for (const s of [-1, 1]) {
      const ex = cx + s * rw / 2;
      c.beginPath(); c.moveTo(ex, top + rh * 0.4); c.lineTo(ex, top - rh * 2.6); c.quadraticCurveTo(ex - s * rh * 1.6, top - rh * 2.4, ex - s * rh * 1.2, top - rh * 0.4); c.closePath(); c.fill();
    }
  }
}

// salão de mármore, colunas vermelhas, vigas pintadas e um ou dois beirais
function telHall(c, cx, base, w, H, o = {}) {
  const fog = o.fog || 0, hz = o.haze || [236, 178, 140], col = k => rgbStr(telMix(k, hz, fog));
  const lw = o.lw || 0, terr = H * 0.12, eave = base - H * 0.5;
  // terraço de mármore com balaústre
  c.fillStyle = col(TEL_MARBLE);
  c.fillRect(cx - w * 0.62, base - terr, w * 1.24, terr + 40);
  c.fillStyle = col([200, 186, 168]); c.fillRect(cx - w * 0.62, base - terr * 0.45, w * 1.24, terr * 0.12);
  if (lw) {
    telStroke(c, lw * 0.6, col([150, 136, 120]));
    c.beginPath();
    for (let x = cx - w * 0.6; x <= cx + w * 0.6; x += Math.max(8, w * 0.04)) { c.moveTo(x, base - terr); c.lineTo(x, base - terr - H * 0.035); }
    c.moveTo(cx - w * 0.62, base - terr - H * 0.035); c.lineTo(cx + w * 0.62, base - terr - H * 0.035);
    c.stroke();
  }
  // corpo vermelho: colunas e portas de treliça dourada
  c.fillStyle = col(TEL_RED); c.fillRect(cx - w * 0.45, eave, w * 0.9, base - terr - eave);
  const nc = o.cols || 8, cw = (w * 0.9) / nc;
  for (let i = 0; i <= nc; i++) { c.fillStyle = col(TEL_RED_SH); c.fillRect(cx - w * 0.45 + i * cw - cw * 0.07, eave, cw * 0.14, base - terr - eave); }
  if (H > 120) {
    c.strokeStyle = col(TEL_GOLD); c.lineWidth = Math.max(1, cw * 0.03);
    c.beginPath();
    for (let i = 1; i < nc - 1; i++) {
      const x0 = cx - w * 0.45 + i * cw + cw * 0.12, x1 = x0 + cw * 0.76, y0 = eave + (base - terr - eave) * 0.2, y1 = base - terr - 2;
      for (let y = y0; y < y1; y += cw * 0.16) { c.moveTo(x0, y); c.lineTo(x1, y); }
      for (let x = x0; x <= x1; x += cw * 0.19) { c.moveTo(x, y0); c.lineTo(x, y1); }
    }
    c.stroke();
  }
  // faixa de mísulas pintadas (dougong): verde-azulado com pontos de ouro
  const db = H * 0.06;
  c.fillStyle = col(TEL_TEAL); c.fillRect(cx - w * 0.5, eave - db, w, db);
  c.fillStyle = col(TEL_GREEN); c.fillRect(cx - w * 0.5, eave - db * 0.45, w, db * 0.25);
  c.fillStyle = col(TEL_GOLD);
  for (let x = cx - w * 0.48; x < cx + w * 0.48; x += Math.max(6, w * 0.03)) c.fillRect(x, eave - db * 0.8, Math.max(1.5, db * 0.18), Math.max(1.5, db * 0.18));
  // beiral de baixo e, nos grandes, o segundo andar com o beiral de cima
  const curl = H * 0.07, step = o.step || 0;
  if (o.double) {
    const band = eave - db - H * 0.2;
    telRoof(c, cx, eave - db + H * 0.02, w * 1.16, H * 0.18, curl, { fog, haze: hz, step, lw, beasts: false });
    c.fillStyle = col(TEL_RED); c.fillRect(cx - w * 0.36, band, w * 0.72, H * 0.12);
    c.fillStyle = col(TEL_TEAL); c.fillRect(cx - w * 0.4, band - db, w * 0.8, db);
    c.fillStyle = col(TEL_GOLD);
    for (let x = cx - w * 0.38; x < cx + w * 0.38; x += Math.max(6, w * 0.03)) c.fillRect(x, band - db * 0.8, Math.max(1.5, db * 0.18), Math.max(1.5, db * 0.18));
    telRoof(c, cx, band - db + H * 0.02, w * 1.04, H * 0.42, curl * 1.2, { fog, haze: hz, step, lw });
    if (o.ridgeBeasts) telRidgeBeasts(c, cx, band - db + H * 0.02, w * 1.04, H * 0.42, curl * 1.2, col);
  } else {
    telRoof(c, cx, eave - db + H * 0.02, w * 1.12, H * 0.42, curl, { fog, haze: hz, step, lw });
  }
}

// procissão de bichos de cumeeira na aresta de cada beiral: o imortal na ponta e os animais atrás, sentados na curva
// do próprio contorno do roof() (stage.js), da ponta do beiral subindo para a cumeeira
function telRidgeBeasts(c, cx, y, w, h, curl, col) {
  c.fillStyle = col([120, 78, 30]);
  for (const s of [-1, 1]) {
    const p0 = [cx + s * (w / 2 + curl), y - curl * 0.8], q = [cx + s * (w / 2 - w * 0.12), y + h * 0.1], p2 = [cx + s * w * 0.3, y - h * 0.55];
    for (let i = 0; i < 7; i++) {
      const t = 0.1 + i * 0.07, u = 1 - t;
      const x = u * u * p0[0] + 2 * u * t * q[0] + t * t * p2[0], yy = u * u * p0[1] + 2 * u * t * q[1] + t * t * p2[1];
      const r = h * (i === 0 ? 0.045 : 0.035);
      c.beginPath(); c.ellipse(x, yy - r * 0.9, r * 0.7, r, 0, 0, TAU); c.fill();
      c.beginPath(); c.arc(x + s * r * 0.5, yy - r * 2, r * 0.5, 0, TAU); c.fill();
    }
  }
}

// ---------- p 0.05: Montanhas do Oeste e a planície dourada ----------
function telPaintHills(c) {
  const hz = telHorizon(0.05);
  const plain = c.createLinearGradient(0, hz - 10, 0, 40);
  plain.addColorStop(0, 'rgb(240,186,138)'); plain.addColorStop(0.5, 'rgb(214,150,110)'); plain.addColorStop(1, 'rgb(190,126,96)');
  c.fillStyle = 'rgb(176,128,150)';
  ridge(c, 41, -2700, 2700, 40, hz - 250, hz - 60, true); c.fill();
  c.fillStyle = 'rgb(150,104,134)';
  ridge(c, 42, -2700, 2700, 30, hz - 150, hz - 30, false); c.fill();
  // torre de Foxiang no morro da direita, só silhueta
  c.fillStyle = 'rgb(140,96,124)';
  c.beginPath(); c.moveTo(1180, hz); c.quadraticCurveTo(1420, hz - 170, 1680, hz); c.fill();
  drawPagoda(c, 1430, hz - 150, 0.62, 'rgb(130,88,116)', null);
  c.fillStyle = plain; c.fillRect(-2700, hz - 2, 5400, 42 - hz + 2);
}

// ---------- p 0.12: mar de telhados dourados, o morro de Jingshan e o Dagoba Branco ----------
function telPaintCity(c) {
  const hz = telHorizon(0.12), rr = rng(1212), haze = [240, 190, 150];
  // morro de Jingshan com os cinco pavilhões; Dagoba Branco à esquerda
  c.fillStyle = 'rgb(118,112,82)';
  c.beginPath(); c.moveTo(80, hz + 30); c.bezierCurveTo(300, hz - 120, 760, hz - 120, 980, hz + 30); c.fill();
  [[200, 0.5], [360, 0.7], [530, 1], [700, 0.7], [860, 0.5]].forEach(([x, k]) => {
    const top = hz - 40 - k * 60;
    c.fillStyle = 'rgb(150,40,36)'; c.fillRect(x - 14 * k, top, 28 * k, 22 * k);
    telRoof(c, x, top + 4, 70 * k, 34 * k, 6 * k, { fog: 0.35, haze });
    if (k === 1) telRoof(c, x, top - 16, 52, 26, 5, { fog: 0.35, haze });
  });
  c.fillStyle = 'rgb(126,118,90)';
  c.beginPath(); c.moveTo(-1500, hz + 30); c.bezierCurveTo(-1400, hz - 70, -1100, hz - 70, -1000, hz + 30); c.fill();
  c.fillStyle = 'rgb(244,238,226)';
  c.beginPath(); c.moveTo(-1290, hz - 52); c.quadraticCurveTo(-1290, hz - 112, -1250, hz - 118); c.quadraticCurveTo(-1210, hz - 112, -1210, hz - 52); c.closePath(); c.fill();
  c.fillRect(-1300, hz - 56, 100, 10);
  c.fillRect(-1258, hz - 168, 16, 52);
  c.fillStyle = 'rgb(220,190,110)'; c.beginPath(); c.arc(-1250, hz - 172, 8, 0, TAU); c.fill();
  // fileiras de telhados descendo do horizonte até perto (cada fileira maior e mais quente)
  for (let r = 0; r < 6; r++) {
    const k = 0.3 + r * 0.16, y = hz + 18 + r * r * 9 + r * 18, fog = 0.55 - r * 0.08;
    // muro vermelho com chapéu de telha atrás da fileira
    c.fillStyle = rgbStr(telMix(TEL_RED, haze, fog)); c.fillRect(-2600, y - 26 * k, 5200, 14 * k);
    c.fillStyle = rgbStr(telMix(TEL_TILE, haze, fog)); c.fillRect(-2600, y - 30 * k, 5200, 5 * k);
    for (let x = -2600 + rr() * 200; x < 2600;) {
      const w = (150 + rr() * 220) * k, big = rr() < 0.25;
      c.fillStyle = rgbStr(telMix(TEL_RED, haze, fog));
      c.fillRect(x - w * 0.4, y - 24 * k, w * 0.8, 30 * k);
      telRoof(c, x, y - 22 * k, w, (big ? 62 : 44) * k, 8 * k, { fog, haze, step: r > 2 ? 10 * k : 0 });
      x += w + (30 + rr() * 140) * k;
    }
  }
  // névoa dourada na base, que junta as fileiras
  const g = c.createLinearGradient(0, hz - 20, 0, 40);
  g.addColorStop(0, 'rgba(250,206,160,0.5)'); g.addColorStop(0.5, 'rgba(250,206,160,0.12)'); g.addColorStop(1, 'rgba(250,206,160,0.3)');
  c.fillStyle = g; c.fillRect(-2600, hz - 20, 5200, 60 - hz);
}

// ---------- p 0.24: pátios, portões, muros vermelhos e terraços de mármore ----------
function telPaintCourts(c) {
  const hz = telHorizon(0.24), haze = [244, 196, 156];
  // dois portões grandes atrás do muro
  telHall(c, -620, hz + 70, 520, 300, { fog: 0.25, haze, double: true, step: 9, cols: 9 });
  telHall(c, 980, hz + 90, 420, 250, { fog: 0.28, haze, step: 8, cols: 7 });
  telHall(c, 2000, hz + 80, 380, 230, { fog: 0.3, haze, step: 8, cols: 6 });
  telHall(c, -1820, hz + 80, 440, 260, { fog: 0.3, haze, double: true, step: 8, cols: 7 });
  // muro comprido com chapéu de telha
  const wy = -128;
  c.fillStyle = rgbStr(TEL_RED); c.fillRect(-2500, wy, 5000, 70);
  c.fillStyle = 'rgba(90,20,20,0.35)'; c.fillRect(-2500, wy + 50, 5000, 20);
  telRoof(c, 0, wy + 2, 5100, 30, 0, { step: 9, beasts: false });
  // pátio de pedra clara e terraço com balaústre branco
  const g = c.createLinearGradient(0, wy + 70, 0, 40);
  g.addColorStop(0, 'rgb(232,206,178)'); g.addColorStop(1, 'rgb(214,184,156)');
  c.fillStyle = g; c.fillRect(-2500, wy + 70, 5000, 110);
  c.fillStyle = rgbStr(TEL_MARBLE); c.fillRect(-2500, -26, 5000, 70);
  telStroke(c, 3, 'rgb(170,154,136)');
  c.beginPath();
  for (let x = -2500; x <= 2500; x += 46) { c.moveTo(x, -26); c.lineTo(x, -54); }
  c.moveTo(-2500, -54); c.lineTo(2500, -54); c.moveTo(-2500, -40); c.lineTo(2500, -40);
  c.stroke();
  // ciprestes antigos (formas escuras que quebram a régua dos telhados)
  const rr = rng(2424);
  for (const x of [-1240, -150, 420, 1560, 2200]) {
    c.fillStyle = 'rgb(70,92,64)';
    for (let k = 0; k < 4; k++) { c.beginPath(); c.ellipse(x + (rr() - 0.5) * 50, -130 - k * 34, 54 - k * 8, 36, 0, 0, TAU); c.fill(); }
    c.fillStyle = 'rgb(80,54,38)'; c.fillRect(x - 6, -110, 12, 50);
  }
}

// ---------- p 0.45: o salão vizinho (esquerda) e o pavilhão (direita) ----------
function telPaintHall(c) {
  telHall(c, -1050, 30, 1120, 860, { double: true, step: 16, lw: 3, cols: 9, ridgeBeasts: true });
}

function telPaintPavilion(c) {
  const x = 1150, base = 30;
  c.fillStyle = rgbStr(TEL_MARBLE); c.fillRect(x - 260, base - 50, 520, 80);
  telStroke(c, 3); c.strokeRect(x - 260, base - 50, 520, 80);
  for (const s of [-1, -0.33, 0.33, 1]) { c.fillStyle = rgbStr(TEL_RED); c.fillRect(x + s * 170 - 12, base - 330, 24, 280); telStroke(c, 2.4); c.strokeRect(x + s * 170 - 12, base - 330, 24, 280); }
  c.fillStyle = rgbStr(TEL_TEAL); c.fillRect(x - 210, base - 350, 420, 26);
  c.fillStyle = rgbStr(TEL_GOLD); for (let k = -200; k < 200; k += 16) c.fillRect(x + k, base - 342, 5, 5);
  telRoof(c, x, base - 340, 560, 120, 36, { step: 14, lw: 3, beasts: false });
  telRoof(c, x, base - 430, 360, 110, 28, { step: 12, lw: 3, beasts: false });
  // remate dourado do telhado de pirâmide
  c.fillStyle = 'rgb(236,196,90)'; c.beginPath(); c.arc(x, base - 520, 18, 0, TAU); c.fill(); telStroke(c, 2.4); c.stroke();
  c.fillRect(x - 4, base - 560, 8, 40); c.strokeRect(x - 4, base - 560, 8, 40);
}

// ---------- p 1: a cumeeira onde se luta e a água de telhas descendo para a câmera ----------
const TEL_RIDGE_H = 46;

function telPaintRidgeFace(c) {
  // tampa arredondada da cumeeira
  const cap = c.createLinearGradient(0, -8, 0, 12);
  cap.addColorStop(0, 'rgb(255,226,120)'); cap.addColorStop(0.5, 'rgb(226,164,40)'); cap.addColorStop(1, 'rgb(150,92,24)');
  c.fillStyle = cap; c.fillRect(-1260, -6, 2520, 18);
  // face com a grega (回纹) em relevo: espiral quadrada que corre a cumeeira inteira, com brilho embaixo de cada traço
  const face = c.createLinearGradient(0, 10, 0, TEL_RIDGE_H);
  face.addColorStop(0, 'rgb(214,150,38)'); face.addColorStop(1, 'rgb(170,108,26)');
  c.fillStyle = face; c.fillRect(-1260, 10, 2520, TEL_RIDGE_H - 10);
  const fret = (dy, color, lw) => {
    telStroke(c, lw, color);
    c.lineCap = 'square'; c.lineJoin = 'miter';
    c.beginPath();
    for (let x = -1260; x < 1270; x += 36) {
      const y = 16 + dy;
      c.moveTo(x, y + 20); c.lineTo(x, y); c.lineTo(x + 24, y); c.lineTo(x + 24, y + 14); c.lineTo(x + 8, y + 14); c.lineTo(x + 8, y + 7); c.lineTo(x + 16, y + 7);
      c.moveTo(x, y + 20); c.lineTo(x + 36, y + 20);
    }
    c.stroke();
  };
  fret(1.5, 'rgba(255,226,130,0.6)', 2.4);
  fret(0, 'rgba(110,62,14,0.85)', 2.6);
  c.fillStyle = 'rgba(255,234,150,0.55)'; c.fillRect(-1260, -2, 2520, 3);
  c.fillStyle = 'rgb(98,58,20)'; c.fillRect(-1260, TEL_RIDGE_H - 4, 2520, 6);
  telStroke(c, 2.4); c.beginPath(); c.moveTo(-1260, -6); c.lineTo(1260, -6); c.stroke();
}

function telPaintSlope(c) {
  const y0 = TEL_RIDGE_H + 2, y1 = 440;
  const g = c.createLinearGradient(0, y0, 0, y1);
  g.addColorStop(0, 'rgb(236,178,52)'); g.addColorStop(0.25, 'rgb(214,148,36)'); g.addColorStop(1, 'rgb(120,70,20)');
  c.fillStyle = g; c.fillRect(-1260, y0, 2520, y1 - y0);
  // canais: telhas-cano (redondas, com brilho) e telhas-calha (côncavas, escuras) abrindo em leque para a câmera
  const step = 40, spread = 0.0016;
  const xAt = (xr, y) => xr * (1 + (y - y0) * spread);
  for (let xr = -1280; xr <= 1280; xr += step) {
    c.fillStyle = 'rgba(96,52,12,0.55)';
    c.beginPath();
    c.moveTo(xAt(xr - step * 0.18, y0), y0); c.lineTo(xAt(xr + step * 0.18, y0), y0);
    c.lineTo(xAt(xr + step * 0.18, y1), y1); c.lineTo(xAt(xr - step * 0.18, y1), y1); c.closePath(); c.fill();
    const xm = xr + step / 2;
    c.fillStyle = 'rgba(255,226,120,0.55)';
    c.beginPath();
    c.moveTo(xAt(xm - step * 0.12, y0), y0); c.lineTo(xAt(xm - step * 0.02, y0), y0);
    c.lineTo(xAt(xm - step * 0.02, y1), y1); c.lineTo(xAt(xm - step * 0.12, y1), y1); c.closePath(); c.fill();
  }
  // juntas das fiadas, mais espaçadas perto da câmera
  telStroke(c, 2, 'rgba(90,48,12,0.6)');
  c.beginPath();
  for (let y = y0 + 16, h = 16; y < y1; h *= 1.22, y += h) { c.moveTo(-1300, y); c.lineTo(1300, y); }
  c.stroke();
  // telhas rachadas e faltando na zona `telhasSoltas` (x 200…420): buracos seguindo os canais, com a ripa de madeira
  // aparecendo, e telhas tortas por cima
  const rr = rng(77);
  for (const [xr, y, len] of [[240, 54, 30], [320, 66, 40], [400, 52, 26], [280, 108, 46]]) {
    const xa = xAt(xr, y), xb = xAt(xr, y + len), hw = step * 0.3;
    c.fillStyle = 'rgb(62,34,18)';
    c.beginPath(); c.moveTo(xa - hw, y); c.lineTo(xa - hw * 0.4, y - 3); c.lineTo(xa + hw, y + 2); c.lineTo(xb + hw * 1.1, y + len); c.lineTo(xb - hw * 0.2, y + len + 4); c.lineTo(xb - hw * 1.1, y + len); c.closePath(); c.fill();
    c.fillStyle = 'rgb(128,84,44)'; c.fillRect(lerp(xa, xb, 0.45) - hw, y + len * 0.45, hw * 2, 4);
    telStroke(c, 1.8); c.stroke();
  }
  telStroke(c, 1.6, 'rgba(70,34,10,0.85)');
  c.beginPath();
  for (let i = 0; i < 12; i++) { const x = 196 + rr() * 228, y = 50 + rr() * 80; c.moveTo(x, y); c.lineTo(x + (rr() - 0.5) * 18, y + 8 + rr() * 10); c.lineTo(x + (rr() - 0.5) * 22, y + 20 + rr() * 12); }
  c.stroke();
  // brilho do sol baixo escorrendo na diagonal
  const sh = c.createLinearGradient(-600, y0, 400, y1);
  sh.addColorStop(0, 'rgba(255,236,170,0)'); sh.addColorStop(0.45, 'rgba(255,236,170,0.22)'); sh.addColorStop(0.6, 'rgba(255,236,170,0)');
  c.fillStyle = sh; c.fillRect(-1260, y0, 2520, y1 - y0);
}

function telPaintRoofTop(c) {
  telPaintSlope(c);
  telPaintRidgeFace(c);
}

// chiwen (鸱吻): dragão-peixe que morde a ponta da cumeeira, de cara para dentro (desenhado virado para a direita)
function telPaintChiwen(c) {
  const g = c.createLinearGradient(-60, -170, 40, 0);
  g.addColorStop(0, 'rgb(255,222,110)'); g.addColorStop(0.5, 'rgb(222,158,38)'); g.addColorStop(1, 'rgb(150,90,22)');
  c.fillStyle = g;
  c.beginPath();
  c.moveTo(-46, 8); c.lineTo(-48, -60);
  c.bezierCurveTo(-58, -110, -86, -132, -70, -168);      // cauda que sobe e enrola para fora
  c.bezierCurveTo(-60, -186, -30, -176, -36, -150);
  c.bezierCurveTo(-40, -132, -20, -118, -6, -112);
  c.bezierCurveTo(18, -104, 34, -84, 36, -56);           // cabeça
  c.lineTo(52, -40); c.lineTo(36, -30);                  // focinho e a boca aberta mordendo a cumeeira
  c.lineTo(48, -8); c.lineTo(30, 8); c.closePath();
  c.fill();
  telStroke(c, 3); c.stroke();
  telStroke(c, 2, 'rgba(110,62,14,0.85)');
  c.beginPath();
  c.moveTo(-40, -40); c.quadraticCurveTo(-20, -60, 0, -50);
  c.moveTo(-40, -20); c.quadraticCurveTo(-16, -36, 10, -28);
  c.moveTo(-62, -150); c.quadraticCurveTo(-52, -160, -44, -152);
  c.stroke();
  c.fillStyle = TEL_INK; c.beginPath(); c.arc(18, -66, 4.5, 0, TAU); c.fill();
  c.fillStyle = 'rgba(255,246,200,0.8)'; c.beginPath(); c.arc(17, -67, 1.6, 0, TAU); c.fill();
  // espada espetada no dorso (o detalhe que todo chiwen da Cidade Proibida tem)
  c.fillStyle = 'rgb(70,90,110)'; c.fillRect(-30, -150, 8, 46); telStroke(c, 2); c.strokeRect(-30, -150, 8, 46);
  c.fillStyle = 'rgb(226,180,70)'; c.fillRect(-34, -158, 16, 10); c.strokeRect(-34, -158, 16, 10);
}
