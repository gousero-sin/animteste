// The Ocean Dawn · Quebra-Mar, a pintura. Céu do Relógio com névoa de sal; à esquerda o mar aberto até o horizonte,
// com o sol nascendo nele e as ondulações vindo em fila; à direita o porto, a vila na encosta e os barcos amarrados.
// Tetrápodes de concreto empilhados contra o paredão do lado do mar; na frente, a mureta curva de pedra clara (o fundo
// da faixa da luta) com os postes e a boia salva-vidas; o topo do paredão é o chão, de pedra lavada com argolas e
// poças. As paredes são um bloco de tetrápodes (mar) e a base do farol apagado (terra).
// O que é parado vai em folhas do Biombo, cada uma em três (noite, aurora, dia) coladas pelo Relógio da Alvorada; o que
// se move (ondulações, barcos, luzes, boia) é desenhado por cima. O desenho vivo da onda e da faixa da luta (poças,
// lençol, aviso, primeiro plano) fica em quebramar.js, junto do registro.
'use strict';

// paletas dos três momentos: noite (lua azul, pedra ainda clara), aurora (rosa e laranja), dia (branco morno)
const QBM_PAL = [
  {
    seaH: [116, 128, 168], seaM: [52, 66, 106], seaN: [30, 42, 76], harH: [104, 116, 154], harN: [50, 64, 98],
    hill: [46, 54, 84], hill2: [62, 70, 100], house: [156, 160, 184], roof: [96, 88, 110], win: [40, 44, 66],
    stone: [160, 166, 188], stoneLit: [192, 198, 218], stoneDk: [108, 114, 140], joint: [86, 90, 116], wet: [126, 134, 162],
    conc: [136, 142, 166], concLit: [172, 178, 200], concDk: [78, 84, 108], algae: [72, 96, 104], iron: [50, 54, 72],
    white: [188, 194, 216], red: [122, 74, 92], rust: [100, 82, 90], ink: [34, 38, 56], glass: [40, 52, 84], rope: [120, 112, 110],
    hull: [[188, 192, 212], [150, 82, 96], [96, 120, 168]], salt: [214, 222, 242],
    wDeep: [14, 22, 46], wBody: [34, 56, 92], wLit: [92, 132, 168],
  },
  {
    seaH: [255, 206, 170], seaM: [150, 120, 150], seaN: [70, 76, 116], harH: [236, 180, 160], harN: [96, 96, 130],
    hill: [112, 92, 128], hill2: [134, 106, 128], house: [244, 210, 196], roof: [194, 112, 96], win: [96, 76, 96],
    stone: [222, 196, 184], stoneLit: [250, 222, 200], stoneDk: [160, 132, 136], joint: [132, 106, 114], wet: [186, 160, 160],
    conc: [200, 176, 172], concLit: [242, 212, 196], concDk: [126, 104, 116], algae: [108, 116, 104], iron: [72, 60, 72],
    white: [250, 228, 214], red: [204, 92, 84], rust: [150, 100, 90], ink: [52, 40, 58], glass: [90, 80, 112], rope: [176, 146, 120],
    hull: [[250, 236, 226], [214, 96, 84], [104, 124, 176]], salt: [255, 236, 222],
    wDeep: [30, 48, 82], wBody: [58, 104, 128], wLit: [150, 212, 196],
  },
  {
    seaH: [214, 232, 236], seaM: [98, 168, 190], seaN: [40, 112, 146], harH: [196, 226, 226], harN: [76, 150, 160],
    hill: [120, 150, 132], hill2: [92, 132, 104], house: [246, 242, 232], roof: [204, 104, 74], win: [70, 84, 100],
    stone: [224, 220, 208], stoneLit: [246, 244, 236], stoneDk: [164, 158, 146], joint: [130, 124, 116], wet: [188, 186, 178],
    conc: [204, 202, 194], concLit: [238, 236, 228], concDk: [134, 132, 126], algae: [96, 130, 96], iron: [64, 60, 64],
    white: [248, 246, 240], red: [210, 72, 60], rust: [160, 104, 80], ink: [48, 44, 48], glass: [110, 150, 176], rope: [196, 170, 130],
    hull: [[250, 250, 246], [214, 70, 58], [64, 116, 176]], salt: [255, 255, 255],
    wDeep: [18, 72, 100], wBody: [40, 128, 150], wLit: [150, 228, 214],
  },
];
// céus em tela (a névoa de sal clareia a base dos três)
const QBM_SKY = [
  [[0, [10, 16, 40]], [0.42, [30, 44, 86]], [0.66, [84, 98, 142]], [1, [132, 144, 182]]],
  [[0, [46, 54, 108]], [0.34, [128, 100, 158]], [0.56, [242, 156, 128]], [0.74, [255, 208, 160]], [1, [255, 234, 204]]],
  [[0, [96, 158, 220]], [0.48, [162, 204, 236]], [0.74, [228, 238, 242]], [1, [248, 246, 238]]],
];

const QBM_BOX = {
  far: [-2700, -680, 5400, 760],
  tetra: [-2000, -300, 1990, 320],   // a pilha chega a -275; a caixa ia a -460 só por causa dos grãos de sal
  parapet: [-1500, -300, 3000, 330],
  floor: [-1350, -30, 2700, 300],
  boat: [-80, -110, 170, 130],
};

const qbmRgb = (c, a) => (a === undefined ? `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})` : `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`);
const qbmLerpC = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const qbmShade = (c, k) => [c[0] * k, c[1] * k, c[2] * k];
// cor viva do momento: mistura as três paletas pelos pesos do Relógio
function qbmCol(name, k, i) {
  const w = typeof Alvorada !== 'undefined' ? Alvorada.weights(k) : [0, 1, 0], out = [0, 0, 0];
  for (let j = 0; j < 3; j++) { const c = i === undefined ? QBM_PAL[j][name] : QBM_PAL[j][name][i]; out[0] += c[0] * w[j]; out[1] += c[1] * w[j]; out[2] += c[2] * w[j]; }
  return out;
}

// três pinturas (noite, aurora, dia) por chave, criadas uma vez
const QBM_PAINTS = new Map();
function qbmPaints(key, fn) {
  let p = QBM_PAINTS.get(key);
  if (!p) { p = QBM_PAL.map(P => c => fn(c, P)); QBM_PAINTS.set(key, p); }
  return p;
}
const qbmMini = V => (typeof Display !== 'undefined' && Display.view && V !== Display.view ? '@mini' : '');

// ---------- a troca de momento numa folha só ----------
// Colar duas folhas por camada (a de baixo inteira e a de cima com a fração do Relógio) dobrava o custo do fundo em
// quase toda a luta: o k anda o tempo todo e quase nunca está num dos três momentos exatos. Aqui a mistura é feita UMA
// vez numa folha própria do Biombo (chave key:mix: duas cópias de folha para folha, na GPU) e colada inteira; ela só é
// refeita quando a fração anda um degrau (1/32: 3% de alpha, de poucos em poucos segundos), no máximo uma por quadro
// (as outras esperam a vez e continuam com o degrau anterior). Nos três momentos exatos a folha do momento vai direto.
// Sem DOM (testes) o desenho é o de antes: as duas folhas desenhadas por cima uma da outra.
const QBM_MIX_STEPS = 32;
const QBM_MIX = new Map();   // chave → { base, step, paint }
let qbmMixFrame = -1;        // quadro do Biombo da última mistura refeita

function qbmMixPaint(c, key, m) {
  const a = Biombo.cache.get(`${key}:${m.base}`), b = Biombo.cache.get(`${key}:${m.base + 1}`);
  if (!a || !b || !a.cv || !b.cv) return;
  const W = c.canvas.width, H = c.canvas.height;
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
  c.drawImage(a.cv, 0, 0, W, H);
  c.globalAlpha = m.step / QBM_MIX_STEPS; c.drawImage(b.cv, 0, 0, W, H);
  c.restore();
}

// Biombo.draw com um corte embaixo (o.cut, em unidades da caixa): só a parte da folha acima da linha é colada. Serve às
// camadas de trás cuja parte de baixo fica sempre coberta pela pedra opaca da mureta (ver qbmDrawBack)
function qbmPaste(ctx, key, box, need, paint, o) {
  if (o.cut === undefined || !Biombo.hasDom) { Biombo.draw(ctx, key, box, need, paint, o); return; }
  const e = Biombo.want(key, box, need, paint, o), a = o.alpha === undefined ? 1 : o.alpha;
  if (a <= 0.003 || !e || !e.cv) return;
  const h = Math.min(box[3], o.cut - box[1]);
  if (h <= 0) return;
  const prevA = ctx.globalAlpha;
  if (a !== 1) ctx.globalAlpha = prevA * a;
  ctx.drawImage(e.cv, 0, 0, e.cv.width, e.cv.height * h / box[3], box[0], box[1], box[2], h);
  ctx.globalAlpha = prevA;
}

// desenha a camada `key` (folhas key:0, key:1, key:2 pintadas por paints) no transform atual, em box, no momento k;
// need = pixels de folha por unidade (o mesmo cálculo de Biombo.layer/sprite)
function qbmMixDraw(ctx, key, box, need, paints, k, o) {
  const t = clamp(k, 0, 1), base = t <= 0.5 ? 0 : 1, u = t <= 0.5 ? t * 2 : t * 2 - 1;
  const step = Math.round(u * QBM_MIX_STEPS);
  const one = i => qbmPaste(ctx, `${key}:${i}`, box, need, paints[i], o);
  if (step <= 0) { one(base); return; }
  if (step >= QBM_MIX_STEPS) { one(base + 1); return; }
  if (!Biombo.hasDom) { one(base); Biombo.draw(ctx, `${key}:${base + 1}`, box, need, paints[base + 1], Object.assign({}, o, { alpha: u })); return; }
  // as duas folhas do meio continuam pedidas (vivas no cache e na resolução certa), mas não são desenhadas
  Biombo.want(`${key}:${base}`, box, need, paints[base], o);
  Biombo.want(`${key}:${base + 1}`, box, need, paints[base + 1], o);
  const mk = `${key}:mix`, om = { res: o.res, soft: o.soft };
  let m = QBM_MIX.get(key);
  if (!m) { m = { base, step, paint: null }; m.paint = c => qbmMixPaint(c, key, m); QBM_MIX.set(key, m); }
  const e = Biombo.cache.get(mk);
  if (!e) { m.base = base; m.step = step; }
  else if (m.base !== base || m.step !== step) {
    if (qbmMixFrame !== Biombo.frame) {
      qbmMixFrame = Biombo.frame; m.base = base; m.step = step;
      Biombo.paint(mk, box, e.res, m.paint, om);
    } else if (m.base !== base) {
      // trocou de par (passou da aurora) e não é a vez desta folha: neste quadro, as duas folhas como antes
      one(base); qbmPaste(ctx, `${key}:${base + 1}`, box, need, paints[base + 1], Object.assign({}, o, { alpha: u }));
      return;
    }
  }
  qbmPaste(ctx, mk, box, need, m.paint, o.cut === undefined ? om : Object.assign({ cut: o.cut }, om));
}

// o.cutY: linha da tela abaixo da qual a camada não é colada (em unidades da tela; vira o.cut na caixa)
function qbmLayer(ctx, cam, V, p, key, box, fn, k, o = {}) {
  const f = Biombo.frameOf(cam, V, p);
  ctx.setTransform(f.sc, 0, 0, f.sc, f.gx, f.gy);
  if (o.cutY !== undefined) o = Object.assign({}, o, { cut: (o.cutY - f.gy) / f.sc });
  qbmMixDraw(ctx, key, box, f.sc * (o.res || 1) * (1 - (typeof BIOMBO_SOFT !== 'undefined' ? BIOMBO_SOFT : 0.5) * (o.soft || 0)), qbmPaints(key, fn), k, o);
}

// folha avulsa em três momentos, no transform atual (paredes, chão, barcos)
function qbmSprite3(ctx, key, box, scale, fn, k, x, y, res) {
  if (x || y) { ctx.save(); ctx.translate(x || 0, y || 0); }
  qbmMixDraw(ctx, key, box, scale * (res || 1), qbmPaints(key, fn), k, { res: res || 1 });
  if (x || y) ctx.restore();
}

// ---------- longe: mar aberto, encosta com a vila, o porto ----------
function qbmPaintFar(c, P) {
  const B = QBM_BOX.far, H = QBM_HORIZON, y1 = B[1] + B[3], at = y => (y - H) / (y1 - H);
  // mar inteiro (o porto pinta por cima à direita)
  const g = c.createLinearGradient(0, H, 0, y1);
  g.addColorStop(0, qbmRgb(P.seaH)); g.addColorStop(at(H + 16), qbmRgb(qbmLerpC(P.seaH, P.seaM, 0.55)));
  g.addColorStop(at(H + 70), qbmRgb(P.seaM)); g.addColorStop(at(H + 220), qbmRgb(P.seaN)); g.addColorStop(1, qbmRgb(P.seaN));
  c.fillStyle = g; c.fillRect(B[0], H, B[2], y1 - H);
  const rr = rng(QBM_SEED + 11);
  // reflexos do céu em riscos horizontais, finos e juntos perto do horizonte
  for (let i = 0; i < 420; i++) {
    const u = Math.pow(rr(), 1.7), y = lerp(H + 2, y1 - 4, u), len = lerp(14, 150, u) * (0.5 + rr());
    c.fillStyle = rr() < 0.55 ? qbmRgb(P.seaH, 0.35 + 0.3 * (1 - u)) : qbmRgb(qbmShade(P.seaN, 0.8), 0.25);
    c.fillRect(B[0] + rr() * B[2], y, len, lerp(0.8, 3, u));
  }
  // encosta da vila, à direita, acima do horizonte
  c.fillStyle = qbmRgb(P.hill); ridge(c, 61, 40, 2700, 26, -610, -490, false); c.fill();
  c.fillStyle = qbmRgb(P.hill2); ridge(c, 73, 160, 2700, 20, -542, -468, false); c.fill();
  // porto: água mansa à direita, separada do mar aberto pelo molhe de fora (com o farolete vermelho)
  const hg = c.createLinearGradient(0, H, 0, y1);
  hg.addColorStop(0, qbmRgb(P.harH)); hg.addColorStop(1, qbmRgb(P.harN));
  c.fillStyle = hg;
  c.beginPath(); c.moveTo(70, H + 8); c.lineTo(2700, H + 8); c.lineTo(2700, y1); c.lineTo(-40, y1); c.closePath(); c.fill();
  for (let i = 0; i < 160; i++) {
    const u = Math.pow(rr(), 1.4), y = lerp(H + 12, y1 - 4, u);
    c.fillStyle = qbmRgb(P.harH, 0.25 + 0.2 * (1 - u));
    c.fillRect(60 + rr() * 2640, y, lerp(20, 90, u), 1 + u * 1.6);
  }
  c.fillStyle = qbmRgb(P.stoneDk); c.fillRect(60, H - 6, 520, 12);
  c.fillStyle = qbmRgb(P.stoneLit); c.fillRect(60, H - 6, 520, 3);
  qbmPaintFarLighthouse(c, P, 58, H - 6);
  qbmPaintTown(c, P, rr);
}

// farol baixo na ponta do molhe de fora (o do porto, apagado): pedras, torre branca de duas faixas vermelhas,
// galeria de ferro, lanterna escura e a cúpula vermelha
function qbmPaintFarLighthouse(c, P, x, y) {
  c.lineJoin = 'round'; c.strokeStyle = qbmRgb(P.ink); c.lineWidth = 2.2;
  c.fillStyle = qbmRgb(P.stoneDk); c.beginPath(); c.ellipse(x, y + 3, 36, 9, 0, 0, TAU); c.fill();
  const tower = () => { c.beginPath(); c.moveTo(x - 14, y); c.lineTo(x - 9, y - 84); c.lineTo(x + 9, y - 84); c.lineTo(x + 14, y); c.closePath(); };
  const g = c.createLinearGradient(x - 14, 0, x + 14, 0);
  g.addColorStop(0, qbmRgb(qbmShade(P.white, 0.8))); g.addColorStop(0.35, qbmRgb(P.white)); g.addColorStop(1, qbmRgb(qbmShade(P.white, 0.7)));
  c.fillStyle = g; tower(); c.fill();
  c.save(); tower(); c.clip();
  c.fillStyle = qbmRgb(P.red); c.fillRect(x - 16, y - 30, 32, 16); c.fillRect(x - 16, y - 62, 32, 15);
  c.restore();
  tower(); c.stroke();
  c.fillStyle = qbmRgb(P.iron); c.fillRect(x - 15, y - 90, 30, 6); c.strokeRect(x - 15, y - 90, 30, 6);
  c.fillStyle = qbmRgb(P.glass); c.fillRect(x - 8, y - 106, 16, 16); c.strokeRect(x - 8, y - 106, 16, 16);
  c.fillStyle = qbmRgb(P.red); c.beginPath(); c.moveTo(x - 11, y - 106); c.quadraticCurveTo(x, y - 122, x + 11, y - 106); c.closePath(); c.fill(); c.stroke();
}

// vila: casas brancas de telhado de barro subindo a encosta, uma torre de igreja, o cais
function qbmPaintTown(c, P, rr) {
  const H = QBM_HORIZON;
  c.fillStyle = qbmRgb(P.stoneDk); c.fillRect(580, H + 4, 2120, 10);
  for (let i = 0; i < 70; i++) {
    const x = 620 + rr() * 2000, lift = Math.pow(rr(), 1.6) * 90 * (0.4 + (x - 620) / 2000), w = 18 + rr() * 22, h = 12 + rr() * 14;
    const y = H + 4 - lift;
    c.fillStyle = qbmRgb(qbmShade(P.house, 0.88 + rr() * 0.12)); c.fillRect(x, y - h, w, h);
    c.fillStyle = qbmRgb(qbmShade(P.house, 0.72)); c.fillRect(x + w * 0.7, y - h, w * 0.3, h);
    c.fillStyle = qbmRgb(P.roof);
    c.beginPath(); c.moveTo(x - 2, y - h); c.lineTo(x + w / 2, y - h - 7 - rr() * 4); c.lineTo(x + w + 2, y - h); c.closePath(); c.fill();
    c.fillStyle = qbmRgb(P.win); c.fillRect(x + w * 0.25, y - h * 0.65, 3, 4);
  }
  const tx = 1310, ty = H - 36;
  c.fillStyle = qbmRgb(P.house); c.fillRect(tx, ty - 70, 22, 70);
  c.fillStyle = qbmRgb(P.roof); c.beginPath(); c.moveTo(tx - 3, ty - 70); c.lineTo(tx + 11, ty - 100); c.lineTo(tx + 25, ty - 70); c.closePath(); c.fill();
  c.fillStyle = qbmRgb(P.win); c.fillRect(tx + 8, ty - 58, 6, 10);
}

// janelas da vila acesas de noite (e o reflexo delas no porto), apagando com a manhã
const QBM_WINDOWS = (() => {
  const rr = rng(QBM_SEED + 29), out = [];
  for (let i = 0; i < 26; i++) out.push([640 + rr() * 1900, QBM_HORIZON - 4 - Math.pow(rr(), 1.6) * 80, 0.6 + rr() * 0.4]);
  return out;
})();

// as janelas acesas não mudam: pintadas uma vez numa folha e coladas com o alpha da noite (uma cópia em vez de 78 desenhos)
function qbmPaintTownLights(c) {
  for (const [x, y, s] of QBM_WINDOWS) {
    Biombo.glow(c, x, y, 14 * s, [255, 200, 120], 0.55);
    c.fillStyle = 'rgba(255,224,160,0.9)'; c.fillRect(x - 1.5, y - 2, 3, 3);
    c.fillStyle = `rgba(255,206,130,${(0.22 * s).toFixed(3)})`; c.fillRect(x - 1, QBM_HORIZON + 14, 2, 26 + s * 20);
  }
}

function qbmDrawTownLights(ctx, cam, V, k) {
  const a = clamp(1 - k / 0.6, 0, 1);
  if (a <= 0.01) return;
  Biombo.layer(ctx, cam, V, QBM_P.far, 'qbm:janelas', [600, QBM_HORIZON - 110, 2000, 180], qbmPaintTownLights, { alpha: a });
}

// ---------- tetrápodes ----------
// concreto de quatro pernas: três pernas no plano e a quarta vindo para a tela (o círculo do meio)
function qbmTetra(c, x, y, r, rot, P, wet) {
  c.lineJoin = 'round';
  const legs = [rot - Math.PI / 2, rot + Math.PI / 6, rot + Math.PI * 5 / 6];
  for (const a of legs) {
    const ca = Math.cos(a), sa = Math.sin(a), nx = -sa, ny = ca, L = r * 1.05, w0 = r * 0.34, w1 = r * 0.24;
    const ex = x + ca * L, ey = y + sa * L, lit = sa < 0.2;
    c.fillStyle = qbmRgb(lit ? P.conc : P.concDk);
    c.strokeStyle = qbmRgb(P.ink); c.lineWidth = 2;
    c.beginPath();
    c.moveTo(x + nx * w0, y + ny * w0); c.lineTo(ex + nx * w1, ey + ny * w1);
    c.arc(ex, ey, w1, a + Math.PI / 2, a - Math.PI / 2, true);
    c.lineTo(x - nx * w0, y - ny * w0); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = qbmRgb(P.concLit, 0.8); c.lineWidth = 1.6;
    c.beginPath(); c.moveTo(x + nx * w0 * 0.7 + ca * r * 0.2, y + ny * w0 * 0.7 + sa * r * 0.2); c.lineTo(ex + nx * w1 * 0.7, ey + ny * w1 * 0.7); c.stroke();
  }
  c.fillStyle = qbmRgb(P.concLit); c.strokeStyle = qbmRgb(P.ink); c.lineWidth = 2;
  c.beginPath(); c.arc(x, y, r * 0.3, 0, TAU); c.fill(); c.stroke();
  c.fillStyle = qbmRgb(P.concDk, 0.45); c.beginPath(); c.arc(x + r * 0.07, y + r * 0.07, r * 0.2, 0, TAU); c.fill();
  if (wet) { c.fillStyle = qbmRgb(P.algae, 0.35); c.beginPath(); c.ellipse(x, y + r * 0.5, r * 0.8, r * 0.3, 0, 0, TAU); c.fill(); }
}

// a pilha contra o paredão: mais alta longe da luta, baixando até a mureta
const QBM_TETRAS = (() => {
  const rr = rng(QBM_SEED + 41), out = [];
  for (let row = 0; row < 3; row++) {
    for (let x = -1960 + row * 40; x < -60; x += 112 + rr() * 30) {
      const u = (x + 1960) / 1900, top = lerp(-230, -130, u), y = top + row * 52 + 26 + (rr() - 0.5) * 14;
      if (y > -40) continue;
      out.push([x, y, 40 + rr() * 8, rr() * TAU, row >= 2]);
    }
  }
  return out.sort((a, b) => a[1] - b[1]);
})();

function qbmPaintTetras(c, P) {
  // a base molhada da pilha, escura, e a linha do mar batendo
  c.fillStyle = qbmRgb(qbmShade(P.concDk, 0.7));
  c.beginPath(); c.moveTo(-2000, 20); c.lineTo(-2000, -190); c.lineTo(-80, -90); c.lineTo(-40, 20); c.closePath(); c.fill();
  for (const [x, y, r, rot, wet] of QBM_TETRAS) qbmTetra(c, x, y, r, rot, P, wet);
  const rr = rng(QBM_SEED + 43);
  c.fillStyle = qbmRgb(P.salt, 0.5);
  // grãos de sal na pilha (antes iam até -400, soltos no ar acima dela e esticando a folha para cima)
  for (let i = 0; i < 90; i++) c.fillRect(-1980 + rr() * 1800, -290 + rr() * 270, 2, 2);
}

// ---------- mureta (fundo da faixa da luta) ----------
function qbmPaintParapet(c, P) {
  const rr = rng(QBM_SEED + 51), top = -92;
  // muro do mar: pedra clara em fiadas, com o lábio curvo que devolve a onda
  const g = c.createLinearGradient(0, top - 20, 0, 10);
  g.addColorStop(0, qbmRgb(P.stoneLit)); g.addColorStop(0.7, qbmRgb(P.stone)); g.addColorStop(1, qbmRgb(P.wet));
  c.fillStyle = g; c.strokeStyle = qbmRgb(P.ink); c.lineWidth = 3; c.lineJoin = 'round';
  c.beginPath(); c.moveTo(-2600, 10); c.lineTo(-2600, top); c.lineTo(-90, top);
  c.quadraticCurveTo(-46, top - 4, -42, top + 26); c.lineTo(-40, 10); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = qbmRgb(P.stoneDk, 0.6);
  c.beginPath(); c.moveTo(-2600, top); c.lineTo(-90, top); c.quadraticCurveTo(-46, top - 4, -42, top + 26); c.lineTo(-2600, top + 22); c.closePath(); c.fill();
  c.fillStyle = qbmRgb(P.stoneLit); c.fillRect(-2600, top - 8, 2510, 9);
  c.strokeStyle = qbmRgb(P.joint, 0.7); c.lineWidth = 1.6;
  for (let r = 0; r < 3; r++) {
    const y0 = top + 24 + r * 24;
    c.beginPath(); c.moveTo(-2600, y0); c.lineTo(-42, y0);
    for (let x = -2600 + (r % 2) * 70 + rr() * 40; x < -60; x += 110 + rr() * 50) { c.moveTo(x, y0); c.lineTo(x, y0 + 24); }
    c.stroke();
    for (let i = 0; i < 18; i++) { c.fillStyle = qbmRgb(rr() < 0.5 ? P.stoneDk : P.stoneLit, 0.18); c.fillRect(-2600 + rr() * 2500, y0 + 2, 60 + rr() * 80, 20); }
  }
  // furos de escoamento com a mancha escorrida, degraus de ferro e algas no pé
  for (let x = -2440; x < -100; x += 330) {
    c.fillStyle = qbmRgb(P.ink, 0.8); c.beginPath(); c.ellipse(x, -18, 12, 8, 0, 0, TAU); c.fill();
    c.fillStyle = qbmRgb(P.algae, 0.35); c.fillRect(x - 8, -10, 16, 20);
  }
  c.strokeStyle = qbmRgb(P.iron); c.lineWidth = 4;
  for (const x of [-1300, -620]) for (let k = 0; k < 3; k++) { c.beginPath(); c.moveTo(x - 12, top + 26 + k * 22); c.lineTo(x - 12, top + 34 + k * 22); c.lineTo(x + 12, top + 34 + k * 22); c.lineTo(x + 12, top + 26 + k * 22); c.stroke(); }
  c.fillStyle = qbmRgb(P.algae, 0.5); c.fillRect(-2600, -14, 2560, 24);
  qbmPaintQuay(c, P, rr);
  for (const L of QBM_LAMPS) qbmPaintLampPost(c, P, L);
  qbmPaintParapetAir(c, P);
}

// a névoa de sal pintada na própria folha da mureta (antes era uma cópia translúcida da largura da tela por cima, a cada
// quadro), em cada uma das três folhas com a cor e a força daquele momento; a troca de folhas do Relógio faz a
// passagem. Ela cobre a faixa de -300 a 20 da camada, que é a caixa da mureta e a faixa que ela cobria na tela (a câmera
// nunca mostra a mureta além de x ±1010: medido nos dois cantos e no plano aberto). A conta de compor é a mesma: névoa
// por cima da pedra e do vazio, colada por cima do fundo. Só a luz dos postes, desenhada depois, passa a ficar por cima
// da névoa (o halo deles passa do alto da caixa e por isso não pode ir para a folha)
function qbmPaintParapetAir(c, P) {
  const k = Math.max(0, QBM_PAL.indexOf(P)) * 0.5;
  const m = qbmMistTone(k), s = `${m.col[0] | 0},${m.col[1] | 0},${m.col[2] | 0}`, B = QBM_BOX.parapet;
  const g = c.createLinearGradient(0, -300, 0, 20);
  g.addColorStop(0, `rgba(${s},0)`); g.addColorStop(0.45, `rgba(${s},${0.55 * m.a})`); g.addColorStop(0.8, `rgba(${s},${m.a})`); g.addColorStop(1, `rgba(${s},${0.5 * m.a})`);
  c.fillStyle = g; c.fillRect(B[0], -300, B[2], 320);
}

// cor e força da névoa de sal num momento (degraus de 1/16 de k)
function qbmMistTone(k) {
  const q = Math.round(k * 16) / 16, L = typeof Alvorada !== 'undefined' ? Alvorada.tint(q) : [255, 220, 180];
  const base = qbmLerpC(QBM_PAL[q < 0.5 ? 0 : 2].salt, L, 0.35);
  return { col: qbmLerpC(base, [255, 255, 255], 0.25), a: 0.12 + 0.16 * (1 - q), q };
}

// lado do porto: degraus, meio-fio baixo com cabeços de amarração, argolas e um rolo de cabo
function qbmPaintQuay(c, P, rr) {
  c.strokeStyle = qbmRgb(P.ink); c.lineWidth = 3;
  c.fillStyle = qbmRgb(P.stone);
  c.beginPath(); c.moveTo(-40, 10); c.lineTo(-40, -70); c.lineTo(-10, -70); c.lineTo(-10, -52); c.lineTo(22, -52); c.lineTo(22, -36); c.lineTo(2600, -36); c.lineTo(2600, 10); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = qbmRgb(P.stoneLit); c.fillRect(22, -36, 2578, 6); c.fillRect(-40, -70, 30, 5); c.fillRect(-10, -52, 32, 5);
  c.strokeStyle = qbmRgb(P.joint, 0.6); c.lineWidth = 1.4;
  c.beginPath(); for (let x = 60 + rr() * 40; x < 2600; x += 140 + rr() * 60) { c.moveTo(x, -30); c.lineTo(x, 10); } c.stroke();
  for (const x of [120, 470, 860, 1300]) {
    c.fillStyle = qbmRgb(P.iron); c.strokeStyle = qbmRgb(P.ink); c.lineWidth = 2.4;
    c.beginPath(); c.moveTo(x - 16, -36); c.lineTo(x - 13, -78); c.lineTo(x + 13, -78); c.lineTo(x + 16, -36); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.ellipse(x, -80, 22, 7, 0, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = qbmRgb(P.white, 0.35); c.fillRect(x - 10, -74, 4, 34);
  }
  c.strokeStyle = qbmRgb(P.rope); c.lineWidth = 5;
  for (let i = 0; i < 4; i++) { c.beginPath(); c.ellipse(560, -44 + i * 2, 38 - i * 6, 10 - i, 0, 0, TAU); c.stroke(); }
  c.strokeStyle = qbmRgb(P.iron); c.lineWidth = 3;
  for (const x of [300, 700, 1080]) { c.beginPath(); c.arc(x, -20, 9, 0, TAU); c.stroke(); }
}

function qbmPaintLampPost(c, P, L) {
  const x = L.x, top = -L.h;
  c.strokeStyle = qbmRgb(P.ink); c.lineWidth = 9; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x, L.base); c.lineTo(x, top + 20); c.stroke();
  c.strokeStyle = qbmRgb(P.iron); c.lineWidth = 5;
  c.beginPath(); c.moveTo(x, L.base); c.lineTo(x, top + 20); c.moveTo(x, top + 34); c.quadraticCurveTo(x + 4, top - 6, x + 34, top + 2); c.stroke();
  c.fillStyle = qbmRgb(P.iron); c.fillRect(x - 12, L.base - 18, 24, 18);
  // lanterna pendurada: armação e vidro (a luz é viva)
  c.fillStyle = qbmRgb(P.glass); c.strokeStyle = qbmRgb(P.ink); c.lineWidth = 2;
  c.beginPath(); c.moveTo(x + 24, top + 8); c.lineTo(x + 44, top + 8); c.lineTo(x + 48, top + 34); c.lineTo(x + 20, top + 34); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = qbmRgb(P.iron); c.beginPath(); c.moveTo(x + 18, top + 8); c.lineTo(x + 34, top - 2); c.lineTo(x + 50, top + 8); c.closePath(); c.fill();
}

// ---------- chão da luta: topo do paredão ----------
function qbmPaintFloor(c, P) {
  const B = QBM_BOX.floor, y1 = B[1] + B[3], at = y => (y - B[1]) / B[3], edge = 212;
  const g = c.createLinearGradient(0, B[1], 0, y1);
  g.addColorStop(0, qbmRgb(P.stone, 0)); g.addColorStop(at(-12), qbmRgb(P.wet)); g.addColorStop(at(10), qbmRgb(P.stone));
  g.addColorStop(at(edge - 4), qbmRgb(qbmLerpC(P.stone, P.stoneDk, 0.3))); g.addColorStop(at(edge), qbmRgb(P.stoneDk)); g.addColorStop(1, qbmRgb(qbmShade(P.stoneDk, 0.6)));
  c.fillStyle = g; c.fillRect(B[0], B[1], B[2], B[3]);
  const rr = rng(QBM_SEED + 61);
  // juntas das lajes em perspectiva (as verticais abrem para a frente da tela)
  c.strokeStyle = qbmRgb(P.joint, 0.55); c.lineWidth = 1.6;
  const rows = [0, 14, 34, 64, 104, 154, edge];
  c.beginPath();
  for (let r = 0; r < rows.length - 1; r++) {
    const y0 = rows[r], y2 = rows[r + 1], sp = 1 + y0 / 260;
    c.moveTo(B[0], y2); c.lineTo(B[0] + B[2], y2);
    for (let x = B[0] + (r % 2) * 90 + rr() * 40; x < B[0] + B[2]; x += 180 + rr() * 30) { c.moveTo(x * sp, y0); c.lineTo(x * (1 + y2 / 260), y2); }
  }
  c.stroke();
  for (let i = 0; i < 140; i++) {
    const y = 2 + Math.pow(rr(), 0.8) * 200, x = B[0] + rr() * B[2], w = 30 + rr() * 140;
    c.fillStyle = qbmRgb(rr() < 0.5 ? P.stoneDk : P.stoneLit, 0.12 + rr() * 0.12);
    c.beginPath(); c.ellipse(x, y, w, w * 0.12 * (1 + y / 200), 0, 0, TAU); c.fill();
  }
  // lado do mar mais verde e molhado; crosta de sal em pontinhos
  const sea = c.createLinearGradient(B[0], 0, -500, 0);
  sea.addColorStop(0, qbmRgb(P.algae, 0.45)); sea.addColorStop(1, qbmRgb(P.algae, 0));
  c.fillStyle = sea; c.fillRect(B[0], -6, 1300, edge + 6);
  c.fillStyle = qbmRgb(P.salt, 0.55);
  for (let i = 0; i < 260; i++) { const y = rr() * edge; c.fillRect(B[0] + rr() * B[2], y, 1.5 + y / 120, 1.2); }
  qbmPaintFloorThings(c, P, rr, edge);
}

// argolas de ferro, o cabo de amarração atravessado, a grade do ralo e a face molhada com cracas
function qbmPaintFloorThings(c, P, rr, edge) {
  for (const [x, y] of [[-520, 46], [260, 74], [900, 40]]) {
    c.fillStyle = qbmRgb(P.iron); c.fillRect(x - 16, y - 4, 32, 8);
    c.strokeStyle = qbmRgb(P.rust); c.lineWidth = 5;
    c.beginPath(); c.ellipse(x + 2, y + 6, 20, 7, 0, 0, TAU); c.stroke();
    c.strokeStyle = qbmRgb(P.rust, 0.4); c.lineWidth = 2; c.beginPath(); c.moveTo(x, y + 8); c.lineTo(x + 30, y + 26); c.stroke();
  }
  c.lineCap = 'round';
  for (const [col, w] of [[P.ink, 14], [P.rope, 10]]) {
    c.strokeStyle = qbmRgb(col); c.lineWidth = w;
    c.beginPath(); c.moveTo(-1800, 176); c.bezierCurveTo(-1400, 120, -1100, 196, -760, 150); c.bezierCurveTo(-640, 134, -560, 150, -520, 54); c.stroke();
  }
  c.strokeStyle = qbmRgb(P.ink, 0.35); c.lineWidth = 2;
  c.beginPath();
  for (let u = 0; u < 1; u += 0.025) { const x = lerp(-1800, -760, u), y = 176 - 40 * Math.sin(u * Math.PI) + 10 * u; c.moveTo(x - 4, y - 4); c.lineTo(x + 4, y + 4); }
  c.stroke();
  c.fillStyle = qbmRgb(P.ink, 0.7); c.fillRect(620, 22, 70, 16);
  c.strokeStyle = qbmRgb(P.iron); c.lineWidth = 2;
  c.beginPath(); for (let x = 626; x < 690; x += 8) { c.moveTo(x, 22); c.lineTo(x, 38); } c.stroke();
  for (let i = 0; i < 140; i++) {
    const x = -1800 + rr() * 3600, y = edge + 8 + rr() * 76;
    c.fillStyle = qbmRgb(rr() < 0.5 ? P.salt : P.concDk, 0.5); c.beginPath(); c.arc(x, y, 2 + rr() * 3, 0, TAU); c.fill();
  }
  c.strokeStyle = qbmRgb(P.joint, 0.5); c.lineWidth = 2;
  c.beginPath(); for (let x = -1800; x < 1800; x += 210) { c.moveTo(x, edge); c.lineTo(x + 16, 300); } c.stroke();
}

// ---------- paredes ----------
// mar: bloco de tetrápodes empilhados; terra: a base do farol (tambor de pedra) e a torre branca, apagada
function qbmPaintTetraWall(c, P, x0) {
  c.fillStyle = qbmRgb(qbmShade(P.concDk, 0.75));
  c.beginPath(); c.moveTo(x0 + 10, 30); c.lineTo(x0 - 40, -560); c.lineTo(x0 - 760, -720); c.lineTo(x0 - 760, 30); c.closePath(); c.fill();
  const rr = rng(QBM_SEED + 71), list = [];
  for (let row = 0; row < 9; row++) {
    for (let k = 0; k < 7; k++) {
      const y = 10 - row * 72 - rr() * 20, slope = (y + 560) / 560;
      const x = x0 - 50 - slope * 20 - k * 104 - (row % 2) * 50 - rr() * 20;
      if (y < -560 - (x0 - x) * 0.2) continue;
      list.push([x, y, 52 + rr() * 10, rr() * TAU, row < 2]);
    }
  }
  list.sort((a, b) => a[1] - b[1]).forEach(t => qbmTetra(c, t[0], t[1], t[2], t[3], P, t[4]));
}

// a base do farol, parede da terra. Na luta só aparece a faixa da esquerda (uns 80 de largura, do chão até ~ −330), então
// é ali que ele tem de ler como farol: o tambor é REDONDO (borda escura que vira, luz logo depois, juntas que se
// apertam perto da borda e fiadas curvas), com cornija e grade de ferro no alto, a porta de ferro em arco, e a torre
// branca de faixas vermelhas nasce logo acima, com a sua borda esquerda dentro da tela. No plano aberto aparece inteira,
// com a galeria, a lanterna apagada e a cúpula
function qbmPaintLighthouse(c, P, x0) {
  c.lineJoin = 'round';
  const R = 360, dc = x0 + R - 6, top = -170, xs = th => dc - R * Math.cos(th);   // x de um ângulo no tambor
  const sag = x => 10 * (1 - ((x - dc) / R) ** 2);                                 // fiadas curvas (vistas de cima)
  // tambor
  const g = c.createLinearGradient(x0 - 6, 0, x0 + 720, 0);
  g.addColorStop(0, qbmRgb(qbmShade(P.stoneDk, 0.85))); g.addColorStop(0.03, qbmRgb(P.stoneDk)); g.addColorStop(0.1, qbmRgb(P.stone));
  g.addColorStop(0.2, qbmRgb(P.stoneLit)); g.addColorStop(0.55, qbmRgb(P.stone)); g.addColorStop(1, qbmRgb(qbmShade(P.stoneDk, 0.9)));
  c.fillStyle = g; c.strokeStyle = qbmRgb(P.ink); c.lineWidth = 3;
  const drum = () => { c.beginPath(); c.moveTo(x0 - 6, 30); c.lineTo(x0 + 2, top); c.quadraticCurveTo(dc, top + 22, x0 + 724, top); c.lineTo(x0 + 724, 30); c.closePath(); };
  drum(); c.fill(); c.stroke();
  c.save(); drum(); c.clip();
  c.strokeStyle = qbmRgb(P.joint, 0.65); c.lineWidth = 1.6;
  c.beginPath();
  for (let r = 0; r < 6; r++) {
    const y0 = -r * 30;
    c.moveTo(x0 - 6, y0); for (let x = x0; x <= x0 + 720; x += 24) c.lineTo(x, y0 + sag(x));
    // juntas verticais por ângulo: apertadas na borda, abertas no meio (é isso que faz o tambor ler redondo)
    for (let th = 0.16 + (r % 2) * 0.09; th < Math.PI / 2 + 0.6; th += 0.18) { const x = xs(th); c.moveTo(x, y0 + sag(x)); c.lineTo(x, y0 - 30 + sag(x)); }
  }
  c.stroke();
  // sombra da borda que vira, e o brilho do sal escorrido
  const e = c.createLinearGradient(x0 - 6, 0, x0 + 46, 0);
  e.addColorStop(0, qbmRgb(P.ink, 0.42)); e.addColorStop(1, qbmRgb(P.ink, 0));
  c.fillStyle = e; c.fillRect(x0 - 6, top - 10, 52, 50 - top);
  c.fillStyle = qbmRgb(P.algae, 0.5); c.fillRect(x0 - 8, -26, 740, 44);
  c.restore();
  // porta de ferro em arco, com moldura de pedra e rebites (dentro da faixa que aparece na luta)
  c.fillStyle = qbmRgb(P.stoneLit); c.strokeStyle = qbmRgb(P.ink); c.lineWidth = 2.6;
  c.beginPath(); c.moveTo(x0 + 26, -2); c.lineTo(x0 + 26, -104); c.arc(x0 + 62, -104, 36, Math.PI, 0); c.lineTo(x0 + 98, -2); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = qbmRgb(P.rust);
  c.beginPath(); c.moveTo(x0 + 36, -2); c.lineTo(x0 + 36, -104); c.arc(x0 + 62, -104, 26, Math.PI, 0); c.lineTo(x0 + 88, -2); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = qbmRgb(P.ink, 0.6);
  for (let i = 0; i < 4; i++) for (const dx of [42, 82]) { c.beginPath(); c.arc(x0 + dx, -20 - i * 26, 2.2, 0, TAU); c.fill(); }
  c.strokeStyle = qbmRgb(P.iron); c.lineWidth = 3; c.beginPath(); c.moveTo(x0 + 78, -60); c.lineTo(x0 + 78, -46); c.stroke();
  // cornija e a grade de ferro em volta do alto do tambor
  c.fillStyle = qbmRgb(P.stoneLit); c.strokeStyle = qbmRgb(P.ink); c.lineWidth = 2.6;
  c.beginPath(); c.moveTo(x0 - 14, top + 2); c.lineTo(x0 - 10, top - 14); c.quadraticCurveTo(dc, top + 8, x0 + 730, top - 14); c.lineTo(x0 + 730, top + 2); c.quadraticCurveTo(dc, top + 24, x0 - 14, top + 2); c.closePath(); c.fill(); c.stroke();
  const rail = top - 58;
  c.strokeStyle = qbmRgb(P.iron); c.lineWidth = 3.2;
  c.beginPath();
  for (let th = 0.05; th < Math.PI / 2 + 0.7; th += 0.13) { const x = xs(th); c.moveTo(x, top - 12 + sag(x) * 0.5); c.lineTo(x, rail + sag(x) * 0.5); }
  c.moveTo(x0 - 8, rail); for (let x = x0; x <= x0 + 720; x += 24) c.lineTo(x, rail + sag(x) * 0.5);
  c.moveTo(x0 - 8, rail + 22); for (let x = x0; x <= x0 + 720; x += 24) c.lineTo(x, rail + 22 + sag(x) * 0.5);
  c.stroke();
  // torre: branca, faixas vermelhas, borda esquerda logo depois da parede
  const cx = x0 + 128, b0 = top - 14, tH = -830, wb = 106, wt = 66;
  const tower = () => { c.beginPath(); c.moveTo(cx - wb, b0); c.lineTo(cx - wt, tH); c.lineTo(cx + wt, tH); c.lineTo(cx + wb, b0); c.closePath(); };
  const t = c.createLinearGradient(cx - wb, 0, cx + wb, 0);
  t.addColorStop(0, qbmRgb(qbmShade(P.white, 0.72))); t.addColorStop(0.1, qbmRgb(qbmShade(P.white, 0.9))); t.addColorStop(0.3, qbmRgb(P.white)); t.addColorStop(1, qbmRgb(qbmShade(P.white, 0.7)));
  c.fillStyle = t; tower(); c.fill();
  c.save(); tower(); c.clip();
  const r = c.createLinearGradient(cx - wb, 0, cx + wb, 0);
  r.addColorStop(0, qbmRgb(qbmShade(P.red, 0.7))); r.addColorStop(0.3, qbmRgb(P.red)); r.addColorStop(1, qbmRgb(qbmShade(P.red, 0.68)));
  c.fillStyle = r; c.strokeStyle = qbmRgb(P.ink, 0.5); c.lineWidth = 2;
  for (let y = b0 - 86; y > tH; y -= 180) {
    c.beginPath(); c.moveTo(cx - wb - 4, y); c.quadraticCurveTo(cx, y + 14, cx + wb + 4, y); c.lineTo(cx + wb + 4, y - 90); c.quadraticCurveTo(cx, y - 76, cx - wb - 4, y - 90); c.closePath(); c.fill(); c.stroke();
  }
  // janela em arco na faixa branca de baixo, e a sombra da borda que vira
  c.fillStyle = qbmRgb(P.glass); c.strokeStyle = qbmRgb(P.ink); c.lineWidth = 2.4;
  c.beginPath(); c.moveTo(cx - 64, b0 - 22); c.lineTo(cx - 64, b0 - 52); c.arc(cx - 52, b0 - 52, 12, Math.PI, 0); c.lineTo(cx - 40, b0 - 22); c.closePath(); c.fill(); c.stroke();
  const e2 = c.createLinearGradient(cx - wb, 0, cx - wb + 40, 0);
  e2.addColorStop(0, qbmRgb(P.ink, 0.3)); e2.addColorStop(1, qbmRgb(P.ink, 0));
  c.fillStyle = e2; c.fillRect(cx - wb - 4, tH, 44, b0 - tH);
  c.strokeStyle = qbmRgb(P.rust, 0.4); c.lineWidth = 4;
  c.beginPath(); for (const dx of [-30, 26, 58]) { c.moveTo(cx + dx, -620 + dx); c.lineTo(cx + dx * 1.05, b0 - 60); } c.stroke();
  c.restore();
  c.strokeStyle = qbmRgb(P.ink); c.lineWidth = 3; tower(); c.stroke();
  // galeria, lanterna escura (apagada) e cúpula
  c.fillStyle = qbmRgb(P.iron);
  c.fillRect(cx - 98, tH - 16, 196, 16); c.strokeRect(cx - 98, tH - 16, 196, 16);
  c.lineWidth = 2.4; c.beginPath(); for (let x = cx - 94; x <= cx + 94; x += 23.5) { c.moveTo(x, tH - 16); c.lineTo(x, tH - 52); } c.moveTo(cx - 98, tH - 52); c.lineTo(cx + 98, tH - 52); c.stroke();
  c.fillStyle = qbmRgb(P.glass); c.fillRect(cx - 52, tH - 110, 104, 94); c.strokeRect(cx - 52, tH - 110, 104, 94);
  c.strokeStyle = qbmRgb(P.iron); c.beginPath(); for (const dx of [-18, 18]) { c.moveTo(cx + dx, tH - 110); c.lineTo(cx + dx, tH - 16); } c.stroke();
  c.fillStyle = qbmRgb(P.white, 0.25); c.fillRect(cx - 46, tH - 104, 22, 80);
  c.fillStyle = qbmRgb(P.red); c.strokeStyle = qbmRgb(P.ink); c.lineWidth = 3;
  c.beginPath(); c.moveTo(cx - 62, tH - 110); c.quadraticCurveTo(cx, tH - 190, cx + 62, tH - 110); c.closePath(); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(cx, tH - 165); c.lineTo(cx, tH - 220); c.stroke();
}

// ---------- barcos do porto ----------
function qbmPaintBoat(c, P, i) {
  const hull = P.hull[i % 3];
  c.lineJoin = 'round'; c.strokeStyle = qbmRgb(P.ink); c.lineWidth = 2.4;
  c.fillStyle = qbmRgb(hull);
  c.beginPath(); c.moveTo(-74, -30); c.lineTo(78, -34); c.quadraticCurveTo(70, -6, 50, 0); c.lineTo(-56, 0); c.quadraticCurveTo(-72, -12, -74, -30); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = qbmRgb(i === 0 ? P.red : P.white); c.fillRect(-70, -26, 144, 5);
  c.fillStyle = qbmRgb(P.white); c.strokeStyle = qbmRgb(P.ink);
  c.fillRect(-30, -62, 44, 30); c.strokeRect(-30, -62, 44, 30);
  c.fillStyle = qbmRgb(P.glass); c.fillRect(-24, -56, 14, 10); c.fillRect(-4, -56, 12, 10);
  c.lineWidth = 3; c.beginPath(); c.moveTo(28, -34); c.lineTo(28, -104); c.moveTo(28, -98); c.lineTo(66, -36); c.stroke();
}

function qbmDrawBoats(ctx, cam, V, W, k) {
  const f = Biombo.frameOf(cam, V, QBM_P.boats), mini = qbmMini(V);
  ctx.setTransform(f.sc, 0, 0, f.sc, f.gx, f.gy);
  QBM_BOATS.forEach((B, i) => {
    // no aviso a água do porto também é puxada para o mar: os barcos descem e adernam na amarra
    const b = W.boats[i], y = B.base + b.y * 0.6 + 16 * W.ebb;
    ctx.save(); ctx.translate(B.x, y); ctx.rotate(b.a * 0.25); ctx.scale(B.k, B.k);
    qbmSprite3(ctx, 'qbm:barco' + i + mini, QBM_BOX.boat, f.sc * B.k, (c, P) => qbmPaintBoat(c, P, i), k);
    ctx.restore();
    // reflexo e a linha d'água mexendo
    ctx.fillStyle = qbmRgb(qbmCol('harH', k), 0.45);
    ctx.fillRect(B.x - 60 * B.k, y + 2, 120 * B.k, 2.5);
    ctx.fillStyle = qbmRgb(qbmCol('hull', k, i), 0.18);
    ctx.fillRect(B.x - 54 * B.k, y + 6, 108 * B.k, 12 * B.k);
  });
}

// ---------- tudo do fundo ----------
// Na luta, a pedra da mureta é opaca de ponta a ponta da tela de y = QBM_PARAPET_SOLID para baixo (na camada dela; o
// lado do porto é o mais baixo, -36) e o chão vem por baixo dela: o que as camadas de longe e dos tetrápodes têm abaixo
// dessa linha nunca aparece. Elas são coladas só até ali (terceira checagem, 17/11: a folha de longe ia até o pé da tela
// e era a cópia mais cara do fundo nos quadros da onda). Fora da luta (carrossel) a câmera é outra: cola inteiro
const QBM_PARAPET_SOLID = -30;
function qbmDrawBack(ctx, cam, V, W, k, inFight = false) {
  const mini = qbmMini(V);
  const ff = Biombo.frameOf(cam, V, QBM_P.far);
  let cutY;
  if (inFight) { const fp = Biombo.frameOf(cam, V, QBM_P.parapet); cutY = fp.gy + QBM_PARAPET_SOLID * fp.sc; }
  qbmDrawSky(ctx, V, k, W.t, ff.gy + QBM_HORIZON * ff.sc);
  ctx.setTransform(ff.sc, 0, 0, ff.sc, ff.gx, ff.gy);
  Alvorada.drawMoon(ctx, 620, -690, 30, k);
  const sunY = qbmDrawSunLow(ctx, -560, QBM_HORIZON, 44, k, 250);
  qbmLayer(ctx, cam, V, QBM_P.far, 'qbm:longe' + mini, QBM_BOX.far, qbmPaintFar, k, { soft: 0.9, cutY });
  ctx.setTransform(ff.sc, 0, 0, ff.sc, ff.gx, ff.gy);
  qbmDrawSunPath(ctx, W, k, sunY);
  qbmDrawTownLights(ctx, cam, V, k);
  qbmDrawSwells(ctx, W, k);
  Alvorada.horizon(ctx, V, ff.gy + QBM_HORIZON * ff.sc, k, 180);
  qbmDrawBoats(ctx, cam, V, W, k);
  qbmDrawBigWave(ctx, cam, V, W, k);
  qbmDrawWave(ctx, cam, V, W, k);
  qbmLayer(ctx, cam, V, QBM_P.tetra, 'qbm:tetra' + mini, QBM_BOX.tetra, qbmPaintTetras, k, { res: 0.7, cutY });
  qbmDrawCrash(ctx, cam, V, W, k);
  qbmDrawParts(ctx, cam, V, W, k, QBM_P.tetra);
  qbmLayer(ctx, cam, V, QBM_P.parapet, 'qbm:mureta' + mini, QBM_BOX.parapet, qbmPaintParapet, k, { res: 0.75 });
  qbmDrawLamps(ctx, cam, V, W, k);
  if (W.ruled) qbmDrawSpume(ctx, cam, V, W, k);
  qbmDrawMist(ctx, cam, V, W, k);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
}

// céu: o mesmo gradiente de três momentos do Alvorada.sky, mas numa lavagem só (a mistura dos dois céus do momento
// em degraus de 1/32, numa folha de 2 px cada) e só até o horizonte: abaixo dele o mar da folha de longe é opaco e
// cobria tudo de novo. As estrelas ficam no mesmo recorte
const QBM_SKY_MIX = new Map();
function qbmSkyAt(list, pos) {
  for (let i = 1; i < list.length; i++) {
    if (pos <= list[i][0]) { const [p0, c0] = list[i - 1], [p1, c1] = list[i]; return qbmLerpC(c0, c1, (pos - p0) / Math.max(1e-6, p1 - p0)); }
  }
  return list[list.length - 1][1];
}
function qbmSkyStops(base, step) {
  const key = base * 100 + step;
  let s = QBM_SKY_MIX.get(key);
  if (!s) {
    const A = QBM_SKY[base], B = QBM_SKY[Math.min(2, base + 1)], u = step / QBM_MIX_STEPS;
    const pos = [...new Set([...A.map(x => x[0]), ...B.map(x => x[0])])].sort((a, b) => a - b);
    s = pos.map(p => [p, qbmLerpC(qbmSkyAt(A, p), qbmSkyAt(B, p), u)]);
    QBM_SKY_MIX.set(key, s);
  }
  return s;
}
function qbmDrawSky(ctx, V, k, time, hy) {
  const t = clamp(k, 0, 1), base = t <= 0.5 ? 0 : 1, u = t <= 0.5 ? t * 2 : t * 2 - 1, step = Math.round(u * QBM_MIX_STEPS);
  const cut = clamp(hy + 6 - V.y, 0, V.h);
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (cut < V.h) { ctx.beginPath(); ctx.rect(V.x, V.y, V.w, cut); ctx.clip(); }
  Biombo.wash(ctx, V, `alv:qbm:${base}:${step}`, qbmSkyStops(base, step));
  Alvorada.stars(ctx, V, t, time, 1);
  ctx.restore();
}

// sol: o do Alvorada.drawSun, mas antes de nascer (centro e disco inteiros abaixo do horizonte, cobertos pelo mar) só o
// halo que passa do horizonte é desenhado; o resto ia para baixo da folha do mar
function qbmDrawSunLow(ctx, x, yH, r, k, rise) {
  const h = Alvorada.sun(k), cy = yH - h * rise, lowK = clamp(1 - h * 1.4, 0, 1), R = r * (5 + 3 * lowK);
  if (cy - r * 1.9 < yH + 2) return Alvorada.drawSun(ctx, x, yH, r, k, { rise });
  if (cy - R < yH - 2) {
    const steps = typeof ALV_SUN_STEPS !== 'undefined' ? ALV_SUN_STEPS : 16, q = Math.round(clamp(k, 0, 1) * steps) / steps;
    Biombo.glow(ctx, x, cy, R, Alvorada.tint(q), 0.38 + 0.25 * lowK);
  }
  return cy;
}

// trilha do sol no mar aberto: riscos que piscam embaixo dele, abrindo para a frente
function qbmDrawSunPath(ctx, W, k, sunY) {
  const a = clamp((k - 0.3) / 0.3, 0, 1) * (1 - 0.5 * clamp((k - 0.8) / 0.2, 0, 1)) * (1 - 0.7 * W.ebb);
  if (a <= 0.01) return;
  ctx.fillStyle = qbmRgb(Alvorada.tint(Math.round(k * 16) / 16));
  for (let g = 0; g < 40; g++) {
    const row = g % 20, h = qbmFrac(Math.sin(g * 12.9898) * 43758.5453), flick = Math.sin(W.t * (4 + h * 4) + g * 2.3);
    if (flick < 0.1) continue;
    const y = QBM_HORIZON + 4 + row * row * 0.9, spread = 10 + row * 12, w = 8 + row * 2.4;
    ctx.globalAlpha = a * flick * (1 - row / 22);
    ctx.fillRect(-560 + (h - 0.5) * 2 * spread - w / 2, y, w, 1.4 + row * 0.15);
  }
  ctx.globalAlpha = 1;
  void sunY;
}

// ondulações em fila, do horizonte até os tetrápodes: faixa escura embaixo da crista e a crista clara
function qbmDrawSwells(ctx, W, k) {
  const back = 1 - 0.85 * W.ebb;
  if (back < 0.35) return;   // o mar recuou: as ondulações afundaram (e a parede d'água é o que se vê)
  const dark = qbmRgb(qbmShade(qbmCol('seaN', k), 0.7), 0.75), lite = qbmLerpC(qbmCol('seaH', k), [255, 255, 255], 0.5);
  ctx.lineCap = 'round';
  for (let j = 0; j < QBM_SWELLS; j++) {
    const z = qbmFrac(W.t / QBM_SWELL_T + j / QBM_SWELLS), y = QBM_HORIZON + 5 + Math.pow(z, 1.4) * 240 * back;
    const amp = (2 + z * 12) * back, x0 = -2600, x1 = 60 - z * 40;
    ctx.strokeStyle = dark; ctx.lineWidth = 1.5 + z * 9;
    ctx.beginPath();
    for (let x = x0; x <= x1; x += 56) ctx.lineTo(x, y + amp * 0.6 + Math.sin(x * 0.01 + j * 2 + W.t * 0.8) * amp * 0.4);
    ctx.stroke();
    ctx.strokeStyle = qbmRgb(lite, 0.55 + 0.45 * z); ctx.lineWidth = 1.2 + z * 4;
    ctx.beginPath();
    for (let x = x0; x <= x1; x += 56) {
      const yy = y - amp * 0.4 + Math.sin(x * 0.01 + j * 2 + W.t * 0.8) * amp * 0.4;
      if (Math.sin(x * 0.023 + j * 5) > 0.75 - z) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
}

// postes acesos de noite (apagam quando o dia passa de 0,6) e a boia salva-vidas balançando na corda
function qbmDrawLamps(ctx, cam, V, W, k) {
  const f = Biombo.frameOf(cam, V, QBM_P.parapet), a = clamp(1 - k / 0.6, 0, 1);
  // o halo grande some junto com a poça de luz no chão (k 0,45, qbmDrawLampPools), e não em 0,6 como a lanterna: de
  // 0,36 a 0,45 ele já tinha menos de 8% e era uma cópia de 600 × 600 por poste nos quadros da onda (terceira checagem)
  const halo = 0.32 * a * clamp((a - 0.25) / 0.15, 0, 1);
  ctx.setTransform(f.sc, 0, 0, f.sc, f.gx, f.gy);
  for (const L of QBM_LAMPS) {
    if (a <= 0.01) break;
    const x = L.x + 34, y = -L.h + 22;
    if (halo > 0.003) Biombo.glow(ctx, x, y + 60, 300, [255, 196, 120], halo, 'screen');
    Biombo.glow(ctx, x, y, 70, [255, 220, 150], 0.9 * a);
    ctx.fillStyle = `rgba(255,236,180,${(0.95 * a).toFixed(3)})`; ctx.fillRect(x - 8, y - 9, 16, 18);
  }
  const B = W.buoy;
  if (!B.rope) return;
  const P = B.rope.pts, end = P[P.length - 1], ink = qbmRgb(qbmCol('ink', k));
  ctx.strokeStyle = qbmRgb(qbmCol('rope', k)); ctx.lineWidth = 3;
  ctx.beginPath(); P.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.stroke();
  const ang = Math.atan2(end[0] - P[P.length - 2][0], P[P.length - 2][1] - end[1]) * -1;
  ctx.save(); ctx.translate(end[0], end[1] + 20); ctx.rotate(ang);
  ctx.lineWidth = 11; ctx.strokeStyle = ink; ctx.beginPath(); ctx.arc(0, 0, 20, 0, TAU); ctx.stroke();
  ctx.lineWidth = 8; ctx.strokeStyle = qbmRgb(qbmCol('white', k)); ctx.beginPath(); ctx.arc(0, 0, 20, 0, TAU); ctx.stroke();
  ctx.strokeStyle = qbmRgb(qbmCol('red', k)); ctx.lineWidth = 8;
  ctx.beginPath();
  for (let q = 0; q < 4; q++) { const a0 = q * Math.PI / 2; ctx.moveTo(Math.cos(a0) * 20, Math.sin(a0) * 20); ctx.arc(0, 0, 20, a0, a0 + 0.6); }
  ctx.stroke();
  ctx.restore();
}

// o aviso visto de qualquer ponto do paredão (só com a regra): enquanto a parede d'água sobe, o vento arranca dela
// borrifo que cruza o céu por cima da mureta, do mar para o porto, na altura das cabeças e acima. Gotas de água do mar
// (escuras por baixo, com a luz em cima), para ler contra o céu claro; seguem enquanto a frente cruza o chão
function qbmDrawSpume(ctx, cam, V, W, k) {
  // (como os riscos do chão, some enquanto a frente entra na tela: dali em diante quem avisa é ela)
  const f1 = Biombo.frameOf(cam, V, 1), viewL = (V.x - f1.gx) / f1.sc;
  const r = W.front !== null ? clamp((viewL - W.front) / 240, 0, 1) : qbmRise(W);
  if (r <= 0) return;
  const f = Biombo.frameOf(cam, V, QBM_P.parapet), wa = r < 0.25 ? r / 0.25 : 1;
  ctx.setTransform(f.sc, 0, 0, f.sc, f.gx, f.gy);
  const dark = qbmShade(qbmCol('wBody', k), 0.85), foam = qbmLerpC(QBM_FOAM, qbmCol('salt', k), 0.3);
  ctx.lineCap = 'round';
  for (let pass = 0; pass < 2; pass++) {
    ctx.strokeStyle = pass ? qbmRgb(foam, 0.95 * wa) : qbmRgb(dark, 0.7 * wa);
    ctx.lineWidth = pass ? 2.2 : 5;
    ctx.beginPath();
    for (let i = 0; i < 60; i++) {
      const h1 = qbmFrac(Math.sin(i * 45.17) * 24634.6), h2 = qbmFrac(Math.sin(i * 91.31) * 8871.3);
      // nascem na esquerda (o lado do mar) e atravessam; quanto mais a onda sobe, mais longe chegam
      const reach = 800 + 2500 * wa, x = -1700 + ((h1 * reach + W.t * 1100 * (0.7 + 0.6 * h2)) % reach), y = -330 + h2 * 200 + Math.sin(W.t * 3 + i) * 10;
      const len = 26 + 50 * h2, dy = len * 0.12;
      if (pass) { ctx.moveTo(x - len * 0.2, y - 1.5); ctx.lineTo(x + len * 0.3, y - 1.5 + dy * 0.5); }
      else { ctx.moveTo(x - len * 0.5, y - dy); ctx.lineTo(x + len * 0.5, y + dy); }
    }
    ctx.stroke();
  }
}

// névoa de sal: a de sempre está pintada na folha da mureta (qbmPaintParapetAir); aqui só o que o aviso da onda
// acrescenta (o mar recuando levanta mais sal), na mesma faixa e na mesma cor
function qbmDrawMist(ctx, cam, V, W, k) {
  const a = 0.1 * W.ebb;
  if (a <= 0.005) return;
  const m = qbmMistTone(k), col = m.col, f = Biombo.frameOf(cam, V, QBM_P.parapet);
  const y0 = f.gy - 300 * f.sc, h = 320 * f.sc;
  ctx.setTransform(V.w / 2, 0, 0, h / 2, V.x, y0 + h / 2);
  Biombo.sprite(ctx, `qbm:nevoa:${m.q}`, [0, -1, 2, 2], 1, c => {
    const g = c.createLinearGradient(0, -1, 0, 1), s = `${col[0] | 0},${col[1] | 0},${col[2] | 0}`;
    g.addColorStop(0, `rgba(${s},0)`); g.addColorStop(0.45, `rgba(${s},0.55)`); g.addColorStop(0.8, `rgba(${s},1)`); g.addColorStop(1, `rgba(${s},0.5)`);
    c.fillStyle = g; c.fillRect(0, -1, 2, 2);
  }, 0, 0, 1, { fixed: 128, alpha: a });
  ctx.setTransform(1, 0, 0, 1, 0, 0);
}

// ---------- paredes e chão (no plano da luta, câmera aplicada) ----------
function qbmDrawWall(ctx, s, x0, k) {
  const scale = typeof G !== 'undefined' && G && G.cam ? G.cam.s : 1, W = QuebramarWorld;
  if (s < 0) {
    qbmSprite3(ctx, 'qbm:paredeMar', [x0 - 770, -740, 800, 780], scale, (c, P) => qbmPaintTetraWall(c, P, x0), k, 0, 0, 0.6);
    // o tetrápode solto da face: escorrega um degrau a cada baque, girando
    // (numa folha pequena por paleta, giro em degraus de 0,05 rad e molhado: parado, é uma cópia em vez de doze traços)
    const u = W.slip.u, pi = k < 0.33 ? 0 : k < 0.75 ? 1 : 2, rot = Math.round((0.4 + u * 0.9) / 0.05) * 0.05, wet = u > 2;
    Biombo.sprite(ctx, `qbm:tetraSolto:${pi}:${rot.toFixed(2)}:${wet ? 1 : 0}`, [-70, -70, 140, 140], scale, c => qbmTetra(c, 0, 0, 50, rot, QBM_PAL[pi], wet), x0 - 70 + u * 14, -520 + u * 150, 1, { res: 0.8 });
    return;
  }
  qbmSprite3(ctx, 'qbm:farol', [x0 - 20, -1060, 740, 1100], scale, (c, P) => qbmPaintLighthouse(c, P, x0), k, 0, 0, 0.6);
  // reboco caído: manchas de tijolo à mostra no tambor
  for (const sc of W.scars) {
    ctx.fillStyle = qbmRgb(qbmCol('rust', k)); ctx.strokeStyle = qbmRgb(qbmCol('ink', k), 0.6); ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.ellipse(x0 + 30 + sc.r * 0.6, sc.y, sc.r, sc.r * 0.6, (sc.seed % 7) * 0.1, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = qbmRgb(qbmCol('ink', k), 0.35);
    ctx.beginPath(); for (let j = -1; j <= 1; j++) { ctx.moveTo(x0 + 30, sc.y + j * 10); ctx.lineTo(x0 + 30 + sc.r * 1.2, sc.y + j * 10); } ctx.stroke();
  }
}

function qbmDrawFloorSheet(ctx, cam, k) {
  qbmSprite3(ctx, 'qbm:chao', QBM_BOX.floor, cam.s, qbmPaintFloor, k, 0, 0, 0.6);
}
