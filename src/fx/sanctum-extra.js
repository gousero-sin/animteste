// Sanctum (motor 4.5) — a linguagem visual dos feitiços, refeita em 5/12/2026 (só aparência: a simulação é a mesma).
//  - LUZ EM CAMADAS: tinta fina por baixo (leitura no cenário claro), halo aditivo largo, corpo na cor e fio quase branco.
//    Um sprite de luz guardado em cache faz brilho, poça de luz no chão e fumaça (o mesmo disco, em modo normal e escuro).
//  - GEOMETRIA QUE SE DESENHA: mandalas e portais nascem traçados (prog 0→1), com anéis girando em sentidos opostos,
//    marcas que surgem em sequência e runas que acendem uma de cada vez.
//  - OURO = traço limpo e preciso. DARKHOLD = carmesim e violeta sujos: o traço treme e quebra e há fumaça densa por baixo.
//  - Faíscas com velocidade, arrasto e estiramento, que esfriam do branco à cor e à brasa; desenhadas em lote (três
//    temperaturas, poucos traços por quadro, sem alocação: vetores fixos de rascunho).
//  Nada aqui cria gradiente por quadro: sprites e cores são feitos uma vez e reaproveitados.
'use strict';

// ---------- paletas da magia (as cores do corpo continuam em SNC_PAL_*) ----------
const SNC_MAGIC_GOLD = { shade: '#2c180a', core: '#fff7e0', main: '#ffb43c', deep: '#ff7418', ember: '#b8400e', ink: '#2a1204', rgb: '255,180,60', hot: '255,240,200', deepRgb: '255,116,24', smoke: '44,24,10' };
const SNC_MAGIC_DARK = { shade: '#12030c', core: '#ffd6c2', main: '#dc173f', deep: '#7c22d8', ember: '#5c0b1f', ink: '#0d0309', rgb: '220,23,63', hot: '255,210,188', deepRgb: '124,34,216', smoke: '16,4,12' };
const SNC_MAGIC_CLOAK = { k: 0, shade: '#24060a', core: '#ffeac4', main: '#e0303f', deep: '#ffb040', ember: '#7a0c18', ink: '#1e0408', rgb: '230,48,62', hot: '255,222,170', deepRgb: '255,170,60', smoke: '30,6,10' };
const SNC_MAGIC_VIOLET = { k: 1, shade: '#0c0416', core: '#f0dcff', main: '#a848ff', deep: '#5a1ab8', ember: '#3a0a5a', ink: '#0a0412', rgb: '168,72,255', hot: '236,212,255', deepRgb: '90,26,184', smoke: '12,4,20' };
const SNC_MAGIC_EYE = { k: 0, shade: '#062018', core: '#f2fff8', main: '#5cf2b4', deep: '#1fae78', ember: '#0f5a3c', ink: '#0a2a1c', rgb: '80,242,170', hot: '220,255,236', deepRgb: '31,174,120', smoke: '6,20,14' };
const sncMagicCache = [];

// paleta da magia para um grau de Darkhold (0 ouro … 1 Darkhold), em 21 degraus guardados
function sncMagic(k) {
  const i = Math.round(clamp(k || 0, 0, 1) * 20);
  if (sncMagicCache[i]) return sncMagicCache[i];
  const u = i / 20, out = { k: u };
  for (const key in SNC_MAGIC_GOLD) {
    const a = SNC_MAGIC_GOLD[key], b = SNC_MAGIC_DARK[key];
    if (a[0] === '#') out[key] = u === 0 ? a : u === 1 ? b : mixHex(a, b, u);
    else { const pa = a.split(','), pb = b.split(','); out[key] = pa.map((v, j) => Math.round(lerp(+v, +pb[j], u))).join(','); }
  }
  return (sncMagicCache[i] = out);
}

// paleta a partir das cores antigas em 'r,g,b' (faíscas, rótulos de impacto)
function sncMagicOf(rgb) {
  if (rgb === SNC_DARK_RGB) return sncMagic(1);
  if (rgb === SNC_VIOLET_RGB) return SNC_MAGIC_VIOLET;
  if (rgb === SNC_CLOAK_RGB) return SNC_MAGIC_CLOAK;
  return sncMagic(0);
}

// ---------- sprites guardados ----------
const SNC_LIGHT = new Map();
const SNC_VOID = {};

function sncCanvas(n) {
  const c = document.createElement('canvas');
  c.width = c.height = n;
  return c;
}

// disco de luz de queda suave (núcleo forte, borda longa): brilho, poça no chão e fumaça
function sncLightSprite(rgb) {
  let c = SNC_LIGHT.get(rgb);
  if (c) return c;
  if (SNC_LIGHT.size > 64) SNC_LIGHT.clear();
  c = sncCanvas(96);
  const x = c.getContext('2d');
  if (x) {
    const g = x.createRadialGradient(48, 48, 0, 48, 48, 48);
    g.addColorStop(0, `rgba(${rgb},1)`);
    g.addColorStop(0.18, `rgba(${rgb},0.7)`);
    g.addColorStop(0.42, `rgba(${rgb},0.27)`);
    g.addColorStop(0.72, `rgba(${rgb},0.07)`);
    g.addColorStop(1, `rgba(${rgb},0)`);
    x.fillStyle = g;
    x.fillRect(0, 0, 96, 96);
  }
  SNC_LIGHT.set(rgb, c);
  return c;
}

// o vazio dentro do portal: escuro no centro, a cor do aro na borda
function sncVoidSprite(dark) {
  const key = dark ? 'd' : 'g';
  if (SNC_VOID[key]) return SNC_VOID[key];
  const c = sncCanvas(96), x = c.getContext('2d');
  if (x) {
    const g = x.createRadialGradient(48, 48, 0, 48, 48, 48);
    g.addColorStop(0, dark ? 'rgba(4,0,4,0.96)' : 'rgba(8,6,20,0.92)');
    g.addColorStop(0.55, dark ? 'rgba(30,3,24,0.88)' : 'rgba(34,18,44,0.8)');
    g.addColorStop(0.84, dark ? 'rgba(110,8,46,0.6)' : 'rgba(168,78,18,0.5)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = g;
    x.fillRect(0, 0, 96, 96);
  }
  return (SNC_VOID[key] = c);
}

// luz (modo 'lighter') ou fumaça (modo 'source-over' com cor escura); sy achata o disco (poça no chão)
function sncLight(ctx, x, y, r, rgb, a, sy = 1, mode = 'lighter') {
  if (!(a > 0.015) || !(r > 1)) return;
  const op = ctx.globalCompositeOperation, ga = ctx.globalAlpha;
  ctx.globalCompositeOperation = mode;
  ctx.globalAlpha = ga * Math.min(1, a);
  ctx.drawImage(sncLightSprite(rgb), x - r, y - r * sy, r * 2, r * 2 * sy);
  ctx.globalCompositeOperation = op;
  ctx.globalAlpha = ga;
}

// traça o caminho atual em luz. o.ink (0 tira a tinta), o.lite (sem o halo largo), o.core (cor do fio)
// No Darkhold (m.k > 0.5) o halo largo vira sombra (fumaça em volta do traço) e o brilho aditivo fica curto: magia
// pesada e suja, não neon.
function sncLightStroke(ctx, w, m, a = 1, o) {
  if (a < 0.02) return;
  const ga = ctx.globalAlpha, op = ctx.globalCompositeOperation, dark = m.k > 0.5;
  const ink = o && o.ink !== undefined ? o.ink : 0.42;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  if (dark && !(o && o.lite)) { ctx.globalAlpha = ga * a * 0.34; ctx.strokeStyle = m.shade; ctx.lineWidth = w * 5.2; ctx.stroke(); }
  if (ink > 0) { ctx.globalAlpha = ga * a * ink; ctx.strokeStyle = m.ink; ctx.lineWidth = w * 2.1 + 1.2; ctx.stroke(); }
  ctx.globalCompositeOperation = 'lighter';
  if (!dark && !(o && o.lite)) { ctx.globalAlpha = ga * a * 0.2; ctx.strokeStyle = m.deep; ctx.lineWidth = w * 4.4; ctx.stroke(); }
  ctx.globalAlpha = ga * a * (dark ? 0.28 : 0.42); ctx.strokeStyle = m.main; ctx.lineWidth = w * 2.0; ctx.stroke();
  ctx.globalCompositeOperation = op;
  ctx.globalAlpha = ga * a;
  ctx.strokeStyle = m.main; ctx.lineWidth = w; ctx.stroke();
  ctx.strokeStyle = (o && o.core) || m.core; ctx.lineWidth = Math.max(0.6, w * 0.42); ctx.stroke();
  ctx.globalAlpha = ga;
}

// ---------- lote de riscos em três temperaturas (faíscas, aro do portal, brasas) ----------
const SNC_SEG_MAX = 480;
const SNC_SEG = { x0: new Float32Array(SNC_SEG_MAX), y0: new Float32Array(SNC_SEG_MAX), x1: new Float32Array(SNC_SEG_MAX), y1: new Float32Array(SNC_SEG_MAX), k: new Uint8Array(SNC_SEG_MAX), n: 0 };

function sncSegAdd(x0, y0, x1, y1, k) {
  const S = SNC_SEG;
  if (S.n >= SNC_SEG_MAX) return;
  S.x0[S.n] = x0; S.y0[S.n] = y0; S.x1[S.n] = x1; S.y1[S.n] = y1; S.k[S.n++] = k;
}

// risca e esvazia o lote: 0 quente (branco aditivo), 1 na cor (halo aditivo + corpo), 2 brasa (escura, sem brilho)
function sncSegFlush(ctx, m, w, a = 1) {
  const S = SNC_SEG, ga = ctx.globalAlpha, op = ctx.globalCompositeOperation;
  if (!S.n) return;
  ctx.lineCap = 'round';
  for (let k = 0; k < 3; k++) {
    ctx.beginPath();
    let any = false;
    for (let i = 0; i < S.n; i++) {
      if (S.k[i] !== k) continue;
      ctx.moveTo(S.x0[i], S.y0[i]); ctx.lineTo(S.x1[i], S.y1[i]); any = true;
    }
    if (!any) continue;
    if (k === 2) {
      ctx.globalAlpha = ga * a * 0.85; ctx.strokeStyle = m.ember; ctx.lineWidth = w * 0.7; ctx.stroke();
      continue;
    }
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = ga * a * 0.34; ctx.strokeStyle = k ? m.deep : m.main; ctx.lineWidth = w * 2.8; ctx.stroke();
    if (k === 0) { ctx.globalAlpha = ga * a; ctx.strokeStyle = m.core; ctx.lineWidth = w; ctx.stroke(); }
    ctx.globalCompositeOperation = op;
    if (k === 1) { ctx.globalAlpha = ga * a; ctx.strokeStyle = m.main; ctx.lineWidth = w * 0.85; ctx.stroke(); }
  }
  ctx.globalAlpha = ga;
  ctx.globalCompositeOperation = op;
  S.n = 0;
}

const sncFrac = v => v - Math.floor(v);

// uma faísca balística com arrasto (forma fechada): devolve o risco e a temperatura no lote
function sncSparkSeg(x0, y0, vx, vy, s, life, kd, g, stretch, floorY = -1) {
  if (s < 0 || s > life) return;
  const e = Math.exp(-kd * s), q = (1 - e) / kd;
  const x = x0 + vx * q, y = y0 + (vy + g / kd) * q - g * s / kd;
  if (y > floorY) return;
  const cvx = vx * e, cvy = (vy + g / kd) * e - g / kd;
  const sp = Math.hypot(cvx, cvy) || 1, L = Math.min(stretch, sp * 0.024 + 1.5);
  const h = 1 - s / life;
  sncSegAdd(x - cvx / sp * L, y - cvy / sp * L, x, y, h > 0.62 ? 0 : h > 0.3 ? 1 : 2);
}

// ---------- geometria arcana ----------
// anel que se traça a partir de a0 (p = fração da volta); no Darkhold o raio treme e o traço quebra
function sncRingPath(ctx, r, a0, p, dk, ph) {
  if (p <= 0) return;
  const a1 = a0 + p * TAU;
  if (dk < 0.08) { ctx.moveTo(Math.cos(a0) * r, Math.sin(a0) * r); ctx.arc(0, 0, r, a0, a1); return; }
  const n = Math.max(6, Math.ceil(44 * p));
  let pen = false;
  for (let i = 0; i <= n; i++) {
    const a = lerp(a0, a1, i / n);
    if (dk > 0.45 && Math.sin(a * 3 + ph * 1.7) > 0.93 - (dk - 0.45) * 0.36) { pen = false; continue; }
    const rr = r * (1 + dk * (0.05 * Math.sin(a * 5 + ph * 3) + 0.026 * Math.sin(a * 13 - ph * 7)));
    const x = Math.cos(a) * rr, y = Math.sin(a) * rr;
    if (pen) ctx.lineTo(x, y); else { ctx.moveTo(x, y); pen = true; }
  }
}

// quadrado inscrito no raio r, aresta por aresta (p = fração das quatro arestas)
function sncSquarePath(ctx, r, rot, p, dk, ph) {
  if (p <= 0) return;
  const edges = 4 * p;
  let px = Math.cos(rot) * r, py = Math.sin(rot) * r;
  ctx.moveTo(px, py);
  for (let i = 0; i < 4 && i < edges; i++) {
    const a = rot + (i + 1) * Math.PI / 2, f = Math.min(1, edges - i);
    const qx = Math.cos(a) * r, qy = Math.sin(a) * r;
    const j = dk > 0.08 ? dk * r * 0.045 * Math.sin(ph * 9 + i * 2.3) : 0;
    ctx.lineTo(px + (qx - px) * f + j, py + (qy - py) * f - j);
    px = qx; py = qy;
  }
}

// uma runa pequena (quatro desenhos) centrada em (x, y)
function sncGlyphPath(ctx, x, y, r, rot, kind) {
  const c = Math.cos(rot) * r, s = Math.sin(rot) * r;
  const P = (u, v) => [x + u * c - v * s, y + u * s + v * c];
  let a, b;
  switch (kind & 3) {
    case 0: // losango com haste
      a = P(0, -1.2); ctx.moveTo(a[0], a[1]); b = P(0.8, 0); ctx.lineTo(b[0], b[1]); b = P(0, 1.2); ctx.lineTo(b[0], b[1]); b = P(-0.8, 0); ctx.lineTo(b[0], b[1]); ctx.lineTo(a[0], a[1]);
      a = P(0, -0.5); ctx.moveTo(a[0], a[1]); b = P(0, 0.5); ctx.lineTo(b[0], b[1]);
      break;
    case 1: // círculo cortado
      ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, TAU);
      a = P(-1.5, 0); ctx.moveTo(a[0], a[1]); b = P(1.5, 0); ctx.lineTo(b[0], b[1]);
      break;
    case 2: // tridente
      a = P(0, 1.2); ctx.moveTo(a[0], a[1]); b = P(0, -1.2); ctx.lineTo(b[0], b[1]);
      a = P(-0.9, -0.9); ctx.moveTo(a[0], a[1]); b = P(-0.9, 0); ctx.lineTo(b[0], b[1]); b = P(0.9, 0); ctx.lineTo(b[0], b[1]); b = P(0.9, -0.9); ctx.lineTo(b[0], b[1]);
      break;
    default: // quadrado com traço
      a = P(-0.8, -0.8); ctx.moveTo(a[0], a[1]); b = P(0.8, -0.8); ctx.lineTo(b[0], b[1]); b = P(0.8, 0.8); ctx.lineTo(b[0], b[1]); b = P(-0.8, 0.8); ctx.lineTo(b[0], b[1]); ctx.lineTo(a[0], a[1]);
      a = P(-0.8, 0.8); ctx.moveTo(a[0], a[1]); b = P(0.8, -0.8); ctx.lineTo(b[0], b[1]);
  }
}

// ---------- a mandala ----------
// anel duplo traçado, marcas externas (giram ao contrário), dois quadrados entrelaçados (sentidos opostos), anel de
// contas interno (mais rápido: paralaxe), runas que acendem em sequência e o núcleo. prog desenha a peça traço a traço.
// o.shield: disco de vidro claro por trás (escudo); o.w: espessura do traço
function sncMandalaArt(ctx, x, y, R, rot, darkK, alpha = 1, prog = 1, o) {
  if (R < 2 || alpha < 0.02 || prog <= 0) return;
  const m = sncMagic(darkK), dk = m.k, small = R < 24;
  const w = (o && o.w) || (small ? clamp(R * 0.075, 1.1, 2.2) : clamp(R * 0.04, 1.3, 3.2));
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha *= alpha;
  if (dk > 0.15 && !small) sncLight(ctx, 0, 0, R * 1.55, m.smoke, 0.6 * dk, 1, 'source-over');
  sncLight(ctx, 0, 0, R * 1.7, m.rgb, (0.3 - dk * 0.08) * Math.min(1, prog * 1.5));
  if (dk > 0.3 && !small) sncLight(ctx, 0, 0, R * 1.2, m.deepRgb, 0.2 * dk);
  if (o && o.shield) {
    const op = ctx.globalCompositeOperation;
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha *= 0.1; ctx.fillStyle = m.main; circle(ctx, 0, 0, R * 0.98); ctx.fill(); ctx.globalAlpha /= 0.1;
    ctx.globalCompositeOperation = op;
  }
  const a0 = -Math.PI / 2 + rot * 0.35, pRing = clamp(prog / 0.45, 0, 1);
  ctx.beginPath();
  sncRingPath(ctx, R, a0, pRing, dk, rot);
  if (prog > 0.12) sncRingPath(ctx, R * 0.8, a0 + Math.PI, clamp((prog - 0.12) / 0.4, 0, 1), dk * 0.6, -rot);
  // marcas do lado de fora, surgindo em sequência
  const nt = small ? 8 : 12, pt = clamp((prog - 0.25) / 0.4, 0, 1) * nt;
  for (let i = 0; i < pt; i++) {
    const a = -rot * 0.5 + i * TAU / nt, r1 = R * (i % 3 ? 1.08 : 1.15);
    ctx.moveTo(Math.cos(a) * R * 1.02, Math.sin(a) * R * 1.02); ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1);
  }
  const pq = clamp((prog - 0.3) / 0.45, 0, 1);
  sncSquarePath(ctx, R * 0.76, rot, pq, dk, rot);
  sncSquarePath(ctx, R * 0.76, -rot + Math.PI / 4, pq, dk, -rot);
  if (!small && prog > 0.55) {
    const ri = R * 0.4, b = rot * -1.6;
    for (let i = 0; i < 12; i += 2) { const a = b + i * TAU / 12; ctx.moveTo(Math.cos(a) * ri, Math.sin(a) * ri); ctx.arc(0, 0, ri, a, a + 0.36); }
  }
  sncLightStroke(ctx, w, m, 1, small ? (dk > 0.5 ? SNC_STROKE_SMALL_DARK : SNC_STROKE_SMALL) : (dk > 0.5 ? SNC_STROKE_BIG_DARK : SNC_STROKE_BIG));
  if (!small && prog > 0.6) sncMandalaRunes(ctx, R, rot, m, clamp((prog - 0.6) / 0.35, 0, 1), w);
  // núcleo: ponto quente no ouro; no Darkhold, a fenda do olho
  if (prog > 0.75) {
    const c = clamp((prog - 0.75) / 0.25, 0, 1);
    if (dk < 0.5) { sncLight(ctx, 0, 0, R * 0.55, m.hot, 0.75 * c); ctx.fillStyle = m.core; circle(ctx, 0, 0, Math.max(1.2, R * 0.08) * c); ctx.fill(); }
    else {
      ctx.fillStyle = m.ink; ctx.beginPath(); ctx.ellipse(0, 0, R * 0.22 * c, R * 0.12 * c, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = m.main; ctx.beginPath(); ctx.ellipse(0, 0, R * 0.05 * c, R * 0.11 * c, 0, 0, TAU); ctx.fill();
      sncLight(ctx, 0, 0, R * 0.45, m.rgb, 0.6 * c);
    }
  }
  // a ponta da pena enquanto o anel ainda se traça
  if (pRing < 1) { const ah = a0 + pRing * TAU; sncLight(ctx, Math.cos(ah) * R, Math.sin(ah) * R, Math.max(10, R * 0.4), m.hot, 0.95); }
  ctx.restore();
}

// mandala pequena (a da palma, a da ponta do chicote): sem o halo largo, que nesse tamanho só borra
const SNC_STROKE_SMALL = { ink: 0.4, lite: true }, SNC_STROKE_SMALL_DARK = { ink: 0.6, lite: true };
const SNC_STROKE_BIG = { ink: 0.38 }, SNC_STROKE_BIG_DARK = { ink: 0.62 };

// as oito runas entre os anéis: todas fracas e uma acesa da vez, girando devagar ao contrário
function sncMandalaRunes(ctx, R, rot, m, p, w) {
  const n = 8, lit = Math.floor(Math.abs(rot) * 2.4) % n, rr = R * 0.9, gs = R * 0.055;
  ctx.beginPath();
  for (let i = 0; i < n * p; i++) {
    if (i === lit) continue;
    const a = rot * -0.25 + (i + 0.5) * TAU / n;
    sncGlyphPath(ctx, Math.cos(a) * rr, Math.sin(a) * rr, gs, a, i);
  }
  sncLightStroke(ctx, w * 0.55, m, 0.7, { ink: 0, lite: true });
  if (lit < n * p) {
    const a = rot * -0.25 + (lit + 0.5) * TAU / n, x = Math.cos(a) * rr, y = Math.sin(a) * rr;
    ctx.beginPath(); sncGlyphPath(ctx, x, y, gs * 1.25, a, lit);
    sncLightStroke(ctx, w * 0.7, m, 1, { ink: 0 });
    sncLight(ctx, x, y, gs * 5, m.hot, 0.7);
  }
}

// ---------- o portal ----------
// vazio com profundidade, dois anéis de túnel em paralaxe, aro de faíscas vivas em três temperaturas, faíscas que se
// soltam pela tangente e caem esfriando, e a poça de luz no chão. open (0..1) traça o aro e abre o vazio.
function sncPortalArt(ctx, x, y, rx, ry, t, dark, alpha = 1, open = 1) {
  if (alpha < 0.02 || open <= 0) return;
  const m = sncMagic(dark ? 1 : 0), k = Ease.o(clamp(open, 0, 1));
  const RX = rx * (0.3 + 0.7 * k), RY = ry * (0.3 + 0.7 * k);
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha *= alpha;
  const h = -y;
  if (h < 420) sncLight(ctx, 0, h, RX * 2.4, m.rgb, 0.32 * k * clamp(1 - (h - 60) / 360, 0, 1), 0.15);
  if (dark) for (let i = 0; i < 3; i++) { const a = t * 1.3 + i * 2.1; sncLight(ctx, Math.cos(a) * RX * 1.05, Math.sin(a) * RY * 1.05, RX * 0.7, m.smoke, 0.45, 1, 'source-over'); }
  // o vazio e o túnel
  const ga = ctx.globalAlpha;
  ctx.globalAlpha = ga * k;
  ctx.drawImage(sncVoidSprite(dark), -RX, -RY, RX * 2, RY * 2);
  sncLight(ctx, Math.sin(t * 0.9) * RX * 0.14, Math.cos(t * 0.7) * RY * 0.1, RX * 0.6, m.deepRgb, 0.3);
  ctx.globalAlpha = ga;
  ctx.beginPath();
  for (let j = 0; j < 2; j++) { const d = j ? 0.44 : 0.7, ox = Math.sin(t * 0.9) * RX * 0.1 * (1 - d); ctx.moveTo(ox + RX * d, 0); ctx.ellipse(ox, 0, RX * d, RY * d, 0, 0, TAU); }
  sncLightStroke(ctx, 1.2, m, 0.32 * k, { ink: 0, lite: true });
  // o aro: brilho elíptico, base contínua e as faíscas
  sncLight(ctx, 0, 0, RX * 1.6, m.rgb, 0.32, RY / RX);
  const arc = TAU * Math.min(1, open * 1.2);
  ctx.beginPath();
  ctx.moveTo(RX, 0); ctx.ellipse(0, 0, RX, RY, 0, 0, arc);
  ctx.moveTo(RX * 0.92, 0); ctx.ellipse(0, 0, RX * 0.92, RY * 0.95, 0, 0, arc);
  sncLightStroke(ctx, 2.2, m, 0.85, { ink: 0.4, lite: true });
  sncPortalSparks(ctx, RX, RY, t, m, open, dark, h - 1);
  if (open < 1) { const ah = TAU * open * 1.2; sncLight(ctx, Math.cos(ah) * RX, Math.sin(ah) * RY, 26, m.hot, 0.9); }
  ctx.restore();
}

// 40 riscos tangentes no aro (a faixa de faíscas que gira) e 16 que se soltam pela tangente, cada uma com seu ciclo
function sncPortalSparks(ctx, RX, RY, t, m, open, dark, floorY) {
  const N = 34, spin = 4.6;
  for (let i = 0; i < N; i++) {
    if (i / N > open * 1.2) break;
    const a = i * TAU / N + t * spin + 0.16 * Math.sin(i * 7.3);
    const L = (10 + 16 * (0.5 + 0.5 * Math.sin(t * 11 + i * 2.7))) * (dark ? 1 + 0.5 * Math.sin(t * 23 + i) : 1);
    const px = Math.cos(a) * RX, py = Math.sin(a) * RY;
    let tx = -Math.sin(a) * RX, ty = Math.cos(a) * RY;
    const tl = Math.hypot(tx, ty) || 1; tx /= tl; ty /= tl;
    const out = 1 + 0.07 * Math.sin(t * 17 + i * 3.1);
    sncSegAdd(px * out - tx * L, py * out - ty * L, px * out, py * out, (i * 7 + Math.floor(t * 20)) % 3 === 0 ? 0 : (i % 5 === 0 ? 2 : 1));
  }
  const M = Math.round(13 * Math.min(1, open)), life = 0.7;
  for (let i = 0; i < M; i++) {
    const v = t * 1.5 + i * 0.618, u = sncFrac(v), cyc = Math.floor(v);
    const b = i * 2.39996 + cyc * 2.1, bx = Math.cos(b) * RX, by = Math.sin(b) * RY;
    let tx = -Math.sin(b) * RX, ty = Math.cos(b) * RY;
    const tl = Math.hypot(tx, ty) || 1; tx /= tl; ty /= tl;
    const sp = 300 + (i % 3) * 70;
    // as contas são feitas a partir do centro do portal: o piso fica em floorY nessa conta
    sncSparkSeg(bx, by, tx * sp + bx / RX * 70, ty * sp + by / RY * 40, u * life, life, 2.6, 520, 16, floorY);
  }
  sncSegFlush(ctx, m, dark ? 2.1 : 1.9, 1);
}

// ---------- traços de golpe ----------
// o chicote: onda de energia com base mais grossa, contas de luz correndo até a ponta e mandalas na mão e na ponta
const SNC_PX = new Float32Array(40), SNC_PY = new Float32Array(40);
function sncWhipArt(ctx, a, b, t, s, heat, dk) {
  const m = sncMagic(dk), dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, N = 18;
  ctx.beginPath();
  for (let i = 0; i <= N; i++) {
    const u = i / N;
    let wave = Math.sin(u * Math.PI * 2.5 - t * 18) * (10 + heat * 12) * Math.sin(u * Math.PI) * s;
    if (dk > 0.1) wave += dk * Math.sin(u * 37 + t * 41) * 3.2 * s * Math.sin(u * Math.PI);
    SNC_PX[i] = lerp(a[0], b[0], u) + nx * wave; SNC_PY[i] = lerp(a[1], b[1], u) + ny * wave;
    if (i) ctx.lineTo(SNC_PX[i], SNC_PY[i]); else ctx.moveTo(SNC_PX[i], SNC_PY[i]);
  }
  sncLightStroke(ctx, (2.6 + heat * 1.4) * s, m, 1, { ink: 0.45 + dk * 0.2 });
  ctx.beginPath();
  for (let i = 0; i <= 10; i++) { if (i) ctx.lineTo(SNC_PX[i], SNC_PY[i]); else ctx.moveTo(SNC_PX[i], SNC_PY[i]); }
  sncLightStroke(ctx, (1.6 + heat) * s, m, 0.85, { ink: 0, lite: true });
  for (let j = 0; j < 3; j++) {
    const u = sncFrac(t * 2.6 + j / 3), f = u * N, i0 = Math.floor(f), i1 = Math.min(N, i0 + 1), q = f - i0;
    sncLight(ctx, lerp(SNC_PX[i0], SNC_PX[i1], q), lerp(SNC_PY[i0], SNC_PY[i1], q), (9 + heat * 6) * s, m.hot, 0.85 * Math.sin(u * Math.PI));
  }
  sncMandalaArt(ctx, a[0], a[1], 11 * s, t * 4, dk, 1, 1);
  sncMandalaArt(ctx, b[0], b[1], (14 + heat * 8) * s, -t * 5, dk, 1, 1);
}

// o leque: três lâminas finas de luz abertas a partir da mão (a do meio vai até o sigilo; as de lado ficam por dentro)
function sncFanArt(ctx, a, b, t, s, heat, dk) {
  const m = sncMagic(dk), dx = b[0] - a[0], dy = b[1] - a[1], L = Math.max(36 * s, Math.hypot(dx, dy)), ang = Math.atan2(dy, dx);
  ctx.save();
  ctx.translate(a[0], a[1]);
  ctx.rotate(ang);
  const op = ctx.globalCompositeOperation, ga = ctx.globalAlpha;
  ctx.beginPath();
  for (let q = 0; q < 3; q++) {
    const j = q === 0 ? -1 : q === 1 ? 1 : 0, off = j * 0.15, Lj = L * (j ? 0.76 : 1), wj = (j ? 6 : 10) * s, c = Math.cos(off), sn = Math.sin(off);
    const P = (u, v) => [u * c - v * sn, u * sn + v * c];
    const p0 = P(0, -2.5 * s), p1 = P(Lj * 0.42, -wj), p2 = P(Lj, 0), p3 = P(Lj * 0.42, wj), p4 = P(0, 2.5 * s);
    ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]); ctx.lineTo(p2[0], p2[1]); ctx.lineTo(p3[0], p3[1]); ctx.lineTo(p4[0], p4[1]); ctx.closePath();
  }
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = ga * (0.26 + heat * 0.12); ctx.fillStyle = m.main; ctx.fill();
  ctx.globalCompositeOperation = op; ctx.globalAlpha = ga;
  sncLightStroke(ctx, 1.4 * s, m, 1, { ink: 0.4, lite: true });
  ctx.beginPath(); ctx.moveTo(4 * s, 0); ctx.lineTo(L * 0.94, 0);
  sncLightStroke(ctx, 1.5 * s, m, 1, { ink: 0 });
  ctx.restore();
  sncMandalaArt(ctx, a[0], a[1], 14 * s, t * 3.5, dk, 1, 1);
}

// o feixe (lança astral / vórtice do Darkhold): cone aditivo, filamento quente, anéis correndo pelo eixo; no Darkhold,
// filamentos tortos e fumaça pelas bordas
function sncBeamArt(ctx, a, b, t, s, heat, dk) {
  const m = sncMagic(dk), dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
  const w0 = 6 * s, w1 = (13 + Math.sin(t * 22) * 2.5) * s, op = ctx.globalCompositeOperation, ga = ctx.globalAlpha;
  const quad = q => { ctx.beginPath(); ctx.moveTo(a[0] + nx * w0 * q, a[1] + ny * w0 * q); ctx.lineTo(b[0] + nx * w1 * q, b[1] + ny * w1 * q); ctx.lineTo(b[0] - nx * w1 * q, b[1] - ny * w1 * q); ctx.lineTo(a[0] - nx * w0 * q, a[1] - ny * w0 * q); ctx.closePath(); };
  if (dk > 0.2) for (let i = 0; i < 4; i++) { const u = sncFrac(t * 0.8 + i / 4); sncLight(ctx, lerp(a[0], b[0], u) + nx * w1 * Math.sin(i * 2.1 + t * 3), lerp(a[1], b[1], u) + ny * w1 * Math.sin(i * 2.1 + t * 3), w1 * 2.2, m.smoke, 0.5 * dk, 1, 'source-over'); }
  if (dk > 0.5) {
    // Darkhold: corpo de sombra com veio carmesim (sangue escuro, não neon)
    quad(1.6); ctx.globalAlpha = ga * 0.5; ctx.fillStyle = m.shade; ctx.fill();
    quad(0.85); ctx.globalAlpha = ga * 0.85; ctx.fillStyle = m.ember; ctx.fill();
    ctx.globalCompositeOperation = 'lighter';
    quad(0.45); ctx.globalAlpha = ga * 0.6; ctx.fillStyle = m.main; ctx.fill();
  } else {
    quad(1.25); ctx.globalAlpha = ga * 0.38; ctx.fillStyle = m.ink; ctx.fill();
    ctx.globalCompositeOperation = 'lighter';
    quad(1.5); ctx.globalAlpha = ga * 0.3; ctx.fillStyle = m.deep; ctx.fill();
    quad(0.75); ctx.globalAlpha = ga * 0.7; ctx.fillStyle = m.main; ctx.fill();
  }
  ctx.globalCompositeOperation = op; ctx.globalAlpha = ga;
  ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]);
  sncLightStroke(ctx, 2.4 * s, m, 1, { ink: 0 });
  ctx.beginPath();
  const ang = Math.atan2(dy, dx);
  for (let j = 0; j < 3; j++) {
    const u = sncFrac(t * 3.2 + j / 3), cx = lerp(a[0], b[0], u), cy = lerp(a[1], b[1], u), ww = lerp(w0, w1, u) * 1.25;
    ctx.moveTo(cx + Math.cos(ang) * ww * 0.35, cy + Math.sin(ang) * ww * 0.35);
    ctx.ellipse(cx, cy, ww * 0.35, ww, ang, 0, TAU);
  }
  sncLightStroke(ctx, 1.1 * s, m, 0.8, { ink: 0, lite: true });
  if (dk > 0.2) {
    const rr = rng(Math.floor(t * 30) + 7);
    ctx.beginPath();
    for (let f = 0; f < 2; f++) {
      const side = f ? 1 : -1;
      for (let i = 0; i <= 8; i++) {
        const u = i / 8, ww = lerp(w0, w1, u) * (0.9 + rr() * 0.6) * side;
        const px = lerp(a[0], b[0], u) + nx * ww, py = lerp(a[1], b[1], u) + ny * ww;
        if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py);
      }
    }
    sncLightStroke(ctx, 1.2 * s, SNC_MAGIC_VIOLET, dk, { ink: 0, lite: true });
  }
  sncMandalaArt(ctx, b[0], b[1], (21 + heat * 9) * s, -t * 4.5, dk, 1, 1);
}

// ---------- aura do Darkhold (atrás do corpo): mancha escura no chão, fumaça subindo e brasas carmesins ----------
function sncDarkAuraArt(ctx, ex, S, t, vis) {
  const dk = ex.darkK;
  if (dk < 0.05) return;
  const m = sncMagic(1), s = S.R.s, f = Math.sign(S.face) || 1, hx = S.hip[0], hy = S.hip[1];
  ctx.save();
  ctx.globalAlpha = vis * dk;
  const lift = clamp(1 + hy / 300, 0.25, 1);
  sncLight(ctx, hx, 0, 96 * s, m.smoke, 0.62 * lift, 0.2, 'source-over');
  sncLight(ctx, hx, 0, 110 * s, m.rgb, 0.24 * lift, 0.16);
  for (let i = 0; i < 4; i++) {
    const u = sncFrac(t * 0.42 + i / 4);
    const px = hx + Math.sin(i * 2.1 + t * 0.8) * (26 + u * 30) * s - f * u * 24 * s;
    const py = hy + 46 * s - u * 176 * s;
    sncLight(ctx, px, py, (16 + u * 30) * s, m.smoke, Math.sin(u * Math.PI) * 0.5, 1, 'source-over');
  }
  for (let i = 0; i < 3; i++) {
    const u = sncFrac(t * 0.7 + i * 0.37);
    const px = hx + Math.sin(i * 3.7 + u * 5) * 40 * s, py = hy + 30 * s - u * 150 * s;
    sncLight(ctx, px, py, (5 + (i % 2) * 2) * s, i % 3 ? m.rgb : m.deepRgb, (1 - u) * 0.9);
  }
  ctx.restore();
}

// ---------- peças novas ----------
// o impacto: clarão de três quadros, estrela de quatro pontas no eixo do golpe, onda fina, um selo que se traça e se
// parte em arcos que voam e somem; no Darkhold, fumaça que estoura e rachaduras; no manto, a fita carmesim
FXD.sncImpact = {
  layer: 'front', life: 0.42,
  draw(ctx, e, age) {
    const k = age / e.life, m = e.cloak ? SNC_MAGIC_CLOAK : sncMagic(e.dark ? 1 : 0), big = e.big || 0, d = e.dir || 1, x = e.x, y = e.y;
    const fl = clamp(1 - age / 0.07, 0, 1);
    if (fl > 0) { sncLight(ctx, x, y, 44 + big * 20, m.hot, fl); sncLight(ctx, x, y, 96 + big * 40, m.rgb, 0.5 * fl); }
    if (e.dark) {
      const rr = rng(e.seed);
      for (let i = 0; i < 5; i++) { const a = rr() * TAU, dd = (20 + rr() * 30) * Ease.o(k) * (1 + big * 0.4); sncLight(ctx, x + Math.cos(a) * dd, y + Math.sin(a) * dd, (26 + rr() * 22) * (0.7 + k), m.smoke, 0.55 * (1 - k), 1, 'source-over'); }
    }
    const sl = (44 + big * 26) * (1 - k * 0.6), sw = (2.2 + big) * (1 - k);
    ctx.beginPath();
    ctx.moveTo(x - d * sl, y); ctx.lineTo(x + d * sl * 1.4, y);
    ctx.moveTo(x, y - sl * 0.55); ctx.lineTo(x, y + sl * 0.55);
    sncLightStroke(ctx, sw, m, 1 - k, { ink: 0 });
    const r = lerp(10, 58 + big * 30, Ease.o(k));
    ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.86, 0, 0, TAU);
    sncLightStroke(ctx, (2.6 + big) * (1 - k * 0.7), m, Math.pow(1 - k, 1.4), { ink: 0.25, lite: true });
    const R = 20 + big * 10;
    if (k < 0.42) sncMandalaArt(ctx, x, y, R, age * 9 * d, m.k, 1 - k, clamp(k / 0.2, 0, 1));
    else sncShardArcs(ctx, x, y, R, (k - 0.42) / 0.58, m, e.seed, big);
    if (e.cloak) {
      ctx.beginPath(); ctx.arc(x - d * 30, y, 52 + big * 12, -0.9, 0.9, false);
      if (d < 0) { ctx.beginPath(); ctx.arc(x - d * 30, y, 52 + big * 12, Math.PI - 0.9, Math.PI + 0.9, false); }
      sncLightStroke(ctx, (4 + big) * (1 - k), SNC_MAGIC_CLOAK, 1 - k, { ink: 0.5 });
    }
  },
};

// o anel do selo partido em seis arcos que voam para fora e esfriam
function sncShardArcs(ctx, x, y, R, u, m, seed, big) {
  const rr = rng(seed + 11), dist = R + (40 + big * 26) * Ease.o(u);
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = i * TAU / 6 + rr() * 0.5, span = 0.5 + rr() * 0.3, rd = dist * (0.85 + rr() * 0.3);
    const cx = x + Math.cos(a + span / 2) * (rd - R), cy = y + Math.sin(a + span / 2) * (rd - R) + u * u * 30;
    ctx.moveTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R);
    ctx.arc(cx, cy, R, a, a + span);
  }
  sncLightStroke(ctx, 1.8 * (1 - u), m, 1 - u, { ink: 0, lite: true });
}

// o reflexo do Manto: uma meia-lua de pano carmesim com barra de ouro que estala virada para quem atacou e ondula
// (e.dir é o sentido do golpe, de quem ataca para Sanctum: a meia-lua olha para o lado contrário)
function sncWardEdge(ctx, R, age, k, sy) {
  for (let i = 0; i <= 16; i++) {
    const v = i / 16, ang = lerp(-1.1, 1.1, v), rip = Math.sin(v * 9 - age * 40) * 5 * (1 - k);
    const px = Math.cos(ang) * (R + rip), py = Math.sin(ang) * (R + rip) * sy;
    if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py);
  }
}
FXD.sncWard = {
  layer: 'front', life: 0.36,
  draw(ctx, e, age) {
    const k = age / e.life, fd = -(e.dir || 1), x = e.x, y = e.y, R = 58 + Ease.o(Math.min(1, k * 3)) * 26, a = 1 - k * k;
    const op = ctx.globalCompositeOperation;
    sncLight(ctx, x, y, 130, SNC_MAGIC_CLOAK.rgb, 0.5 * a);
    ctx.save();
    ctx.translate(x - fd * 46, y);
    ctx.scale(fd, 1);
    ctx.beginPath();
    sncWardEdge(ctx, R, age, k, 1.3);
    for (let i = 16; i >= 0; i--) { const ang = lerp(-1.1, 1.1, i / 16); ctx.lineTo(Math.cos(ang) * (R - 24), Math.sin(ang) * (R - 24) * 1.3); }
    ctx.closePath();
    const ga = ctx.globalAlpha;
    ctx.globalAlpha = ga * a * 0.9; ctx.fillStyle = '#6a0a16'; ctx.fill();
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = ga * a * 0.35; ctx.fillStyle = '#e0303f'; ctx.fill();
    ctx.globalCompositeOperation = op; ctx.globalAlpha = ga * a; ctx.strokeStyle = '#1e0408'; ctx.lineWidth = 2; ctx.stroke();
    ctx.beginPath(); sncWardEdge(ctx, R - 8, age + 0.05, k, 1.3); sncWardEdge(ctx, R - 16, age + 0.1, k, 1.3);
    ctx.globalAlpha = ga * a * 0.5; ctx.strokeStyle = '#3a0610'; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.globalAlpha = ga;
    ctx.beginPath();
    sncWardEdge(ctx, R, age, k, 1.3);
    sncLightStroke(ctx, 3, e.dark ? sncMagic(1) : SNC_MAGIC_GOLD, a, { ink: 0.4 });
    ctx.restore();
  },
};

// vigia do Manto Protetor (SB): o rebate de projétil é do motor (evento 'reflect'); esta peça sem desenho olha os
// eventos de cada passo enquanto a janela de rebate dura e põe o pano carmesim onde a centelha bateu
FXD.sncCloakGuard = {
  layer: 'front', life: 0.3,
  step(e, age, env) {
    const M = env && env.M;
    if (!M || !M.events) return;
    for (const ev of M.events) {
      if (ev.type !== 'reflect' || ev.slot !== e.slot) continue;
      const F = M.fighters[e.slot], O = M.fighters[1 - e.slot], dir = Math.sign(F.x - O.x) || -F.face;
      Effects.spawn('sncWard', { x: ev.px, y: ev.py, dir, dark: F.sncDarkT > 0, life: 0.36 });
      sncSparks(ev.px, ev.py, 12, { spread: 200, dir: dir > 0 ? 180 : 0, speed: 460, rgb: SNC_CLOAK_RGB });
    }
  },
  draw() {},
};

// a passagem pelo portal: um risco de luz rápido do portal de entrada ao de saída
FXD.sncPortalLink = {
  layer: 'front', life: 0.16,
  draw(ctx, e, age) {
    const k = age / e.life, m = sncMagic(e.dark ? 1 : 0), u0 = clamp(k * 1.6 - 0.5, 0, 1), u1 = clamp(k * 1.6, 0, 1);
    ctx.beginPath();
    ctx.moveTo(lerp(e.ax, e.bx, u0), lerp(e.ay, e.by, u0));
    ctx.lineTo(lerp(e.ax, e.bx, u1), lerp(e.ay, e.by, u1));
    sncLightStroke(ctx, 3, m, 1 - k * 0.6, { ink: 0 });
    sncLight(ctx, lerp(e.ax, e.bx, u1), lerp(e.ay, e.by, u1), 30, m.hot, 0.9 * (1 - k));
  },
};

// fumaça densa do Darkhold (chamada, fim, explosão): puffs escuros que se abrem e brasas que sobem
FXD.sncSmoke = {
  layer: 'front', life: 0.8,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), rr = rng(e.seed), n = Math.min(e.n || 10, 16), m = sncMagic(1), inw = e.inward;
    for (let i = 0; i < n; i++) {
      const a = rr() * TAU, sp = (e.r || 90) * (0.4 + rr() * 0.6), u = inw ? 1 - Ease.o(k) : Ease.o(k);
      const px = x + Math.cos(a) * sp * u, py = y + Math.sin(a) * sp * u * 0.7 - (inw ? 0 : k * 40);
      sncLight(ctx, px, py, (e.size || 34) * (0.7 + rr() * 0.6) * (inw ? 1 : 0.7 + k * 0.8), m.smoke, (e.a || 0.6) * Math.sin(Math.min(1, k * 1.2) * Math.PI), 1, 'source-over');
    }
    for (let i = 0; i < Math.min(8, n); i++) {
      const a = rr() * TAU, sp = (e.r || 90) * (0.3 + rr() * 0.8), u = inw ? 1 - k : Ease.o(k);
      sncLight(ctx, x + Math.cos(a) * sp * u, y + Math.sin(a) * sp * u * 0.7 - k * 60, 6 + rr() * 4, i % 3 ? m.rgb : m.deepRgb, (1 - k) * 0.9);
    }
  },
};
