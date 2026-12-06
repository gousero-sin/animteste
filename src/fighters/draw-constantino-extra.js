// Constantino (motor 4.5): os três fantasmas (28%), a PALAVRA NO AR (giz-ouro de 32 u que queima como pavio; com matéria,
// as três setas com o ícone de cada frase) e o HUD (o maço com o cigarro de pé, a palavra com o pavio, o caderninho com a
// frase que acertou).
'use strict';

const TRQ_WORD_RGB = { IGNIS: '255,150,70', SAL: '232,236,240', FUMUS: '207,198,180', AQUA: '170,220,240', VADE: '243,210,123', SURGE: '243,210,123', RETRO: '243,210,123' };
const trqFont = () => (typeof FONT_DISPLAY !== 'undefined' ? FONT_DISPLAY : 'sans-serif');
// as setas de cada matéria: para a frente VADE, para cima SURGE, para trás RETRO (e o ícone da frase que sai)
const TRQ_ARROWS = [['VADE', 1, 0], ['SURGE', 0, -1], ['RETRO', -1, 0]];

// ---------- os três fantasmas ----------
function trqDrawGhost(ctx, x, y, s, f, kind, a, t, ink = 0) {
  if (a <= 0.005) return;
  const H = kind === 0 ? 176 : kind === 1 ? 138 : 158, W = kind === 0 ? 26 : kind === 1 ? 40 : 30;
  const top = y - H * s, sway = Math.sin(t * 2 + kind) * 3 * s, hx = x + f * 3 * s, hy = top + 17 * s;
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  // o corpo: névoa que afina e se desfaz embaixo, em fiapos (sem pernas, sem rosto)
  const body = catmullPts([[x - W * 0.45 * s, top + 32 * s], [x - W * 0.56 * s, top + H * 0.5 * s], [x - W * 0.34 * s + sway, top + H * 0.78 * s], [x - W * 0.1 * s + sway * 1.6, y - 16 * s],
    [x + W * 0.06 * s + sway, top + H * 0.8 * s], [x + W * 0.2 * s + sway * 1.3, y - 6 * s], [x + W * 0.36 * s + sway, top + H * 0.74 * s], [x + W * 0.56 * s, top + H * 0.5 * s], [x + W * 0.45 * s, top + 32 * s]], 3);
  // o miolo azul-acinzentado médio lê no palco claro; o contorno claro, no escuro
  ctx.fillStyle = `rgba(118,138,158,${a * 0.7})`;
  poly(ctx, body); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.ellipse(hx, hy, (kind === 1 ? 14 : 12) * s, 15 * s, 0, 0, TAU); ctx.fill();
  if (kind === 2) { poly(ctx, catmullPts([[hx - f * 6 * s, hy - 12 * s], [hx - f * 16 * s, hy + 4 * s], [hx - f * 18 * s + sway, hy + 40 * s], [hx - f * 6 * s, hy + 34 * s]], 3)); ctx.closePath(); ctx.fill(); }
  // correndo (HB, KCB): contorno de tinta inteiro, para ler no beco claro
  if (ink > 0.02) { ctx.strokeStyle = `rgba(21,17,12,${0.3 * ink})`; ctx.lineWidth = 2.4 * s; poly(ctx, body); ctx.stroke(); ctx.beginPath(); ctx.ellipse(hx, hy, (kind === 1 ? 14 : 12) * s, 15 * s, 0, 0, TAU); ctx.stroke(); }
  // o contorno fino, só por cima (some embaixo) e os ombros caídos
  ctx.strokeStyle = `rgba(${TRQ_GHOST_RGB},${Math.min(1, a * 2.2)})`; ctx.lineWidth = 1.6;
  poly(ctx, body.slice(0, Math.floor(body.length * 0.3))); ctx.stroke();
  poly(ctx, body.slice(Math.floor(body.length * 0.7))); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(hx, hy, (kind === 1 ? 14 : 12) * s, 15 * s, 0, 0, TAU); ctx.stroke();
  ctx.restore();
}
// parados a 28%; correndo (Os Que Ficaram, Tropeço dos Mortos) a cerca de 50%, com contorno e um rastro de fumaça atrás
function trqDrawGhosts(ctx, S, ex, env) {
  const run = ex.ghostRun || 0, a = TRQ_GHOST_A * ex.ghostA * (1 + 0.85 * run);
  if (a < 0.01) return;
  const f = Math.sign(S.face) || 1, s = S.R.s, t = (env && env.time) || ex.t / 60;
  for (let i = ex.ghosts.length - 1; i >= 0; i--) {
    const g = ex.ghosts[i], ai = a * (1 - i * 0.12);
    if (run > 0.05) for (let k = 2; k >= 1; k--) trqDrawGhost(ctx, g.x - f * k * 30 * s, g.y, s, f, i, ai * run * (0.45 - k * 0.15), t);
    trqDrawGhost(ctx, g.x, g.y, s, f, i, ai, t, run);
  }
}

// ---------- ícones das frases (o que cada seta faria) ----------
function trqIcon(ctx, id, x, y, r, rgb) {
  ctx.save(); ctx.translate(x, y);
  ctx.strokeStyle = `rgba(${rgb},0.95)`; ctx.fillStyle = `rgba(${rgb},0.9)`; ctx.lineWidth = Math.max(1, r * 0.22); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const L = pts => { poly(ctx, pts.map(p => [p[0] * r, p[1] * r])); ctx.stroke(); };
  switch (id) {
    case 'SIV': for (const k of [-0.6, 0, 0.6]) L([[k - 0.2, 0.6], [k, -0.2], [k + 0.2, 0.6]]); L([[-1, 0.7], [1, 0.7]]); break;          // três línguas em fila
    case 'SIS': L([[-0.6, 0.8], [0.6, 0.8]]); L([[-0.3, 0.8], [0, -0.9], [0.3, 0.8]]); break;                                            // fogo que sobe
    case 'SIR': ctx.beginPath(); ctx.arc(0, 0, r * 0.62, 0, TAU); ctx.stroke(); for (let k = 0; k < 6; k++) { const a = k * TAU / 6; L([[Math.cos(a) * 0.62, Math.sin(a) * 0.62], [Math.cos(a) * 0.95, Math.sin(a) * 0.95]]); } break;
    case 'SSV': L([[-1, 0.6], [1, 0.6]]); for (const k of [-0.6, 0, 0.6]) { ctx.fillRect((k - 0.08) * r, 0.2 * r, 0.16 * r, 0.16 * r); } break;
    case 'SSS': L([[-0.7, 0.8], [-0.4, -0.3], [-0.1, 0.8]]); L([[0, 0.8], [0.3, -0.6], [0.6, 0.8]]); break;                              // cristais
    case 'SSR': ctx.beginPath(); ctx.arc(0, 0.6 * r, 0.8 * r, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); L([[-0.8, 0.8], [0.8, 0.8]]); break;
    case 'SFV': ctx.beginPath(); ctx.ellipse(0, 0.2 * r, 0.55 * r, 0.7 * r, 0, 0, TAU); ctx.stroke(); L([[-1, 0.9], [1, 0.9]]); break;    // o anel de pé, rolando
    case 'SFS': ctx.beginPath(); ctx.ellipse(0, -0.2 * r, 0.8 * r, 0.3 * r, 0, 0, TAU); ctx.stroke(); L([[0, 0.1], [0, 0.9]]); break;       // o anel na gola
    case 'SFR': ctx.beginPath(); ctx.ellipse(-0.3 * r, 0, 0.45 * r, 0.6 * r, 0, 0, TAU); ctx.stroke(); ctx.beginPath(); ctx.ellipse(0.35 * r, 0, 0.45 * r, 0.6 * r, 0, 0, TAU); ctx.stroke(); break;
    case 'SAV': L([[-1, 0.6], [-0.5, -0.1], [0, 0.4], [0.5, -0.4], [1, 0.6]]); break;                                                    // a onda
    case 'SAS': L([[-0.3, 0.9], [-0.2, -0.8]]); L([[0.3, 0.9], [0.2, -0.8]]); L([[-0.5, -0.8], [0, -1], [0.5, -0.8]]); break;              // o gêiser
    case 'SAR': for (const [px, py] of [[-0.5, 0.2], [0, -0.4], [0.5, 0.2]]) { ctx.beginPath(); ctx.arc(px * r, py * r, 0.2 * r, 0, TAU); ctx.fill(); } break;
    case 'SVR': L([[-0.4, 0.8], [-0.4, -0.2], [-0.6, -0.8]]); L([[-0.4, -0.2], [-0.1, -0.9]]); L([[-0.4, -0.2], [0.25, -0.8]]); L([[-0.4, 0], [0.5, -0.4]]); break; // a palma
    default: break;
  }
  ctx.restore();
}

// ---------- a palavra no ar ----------
function trqDrawWord(ctx, S, ex, env) {
  const F = ex.F;
  if (!F || F.trqRound === undefined) return;
  const s = S.R.s, f = Math.sign(S.face) || 1;
  // a palavra que acabou vira cinza (some em 90 quadros)
  if (F.trqWord && F.trqWordAt !== ex.wordShown) { ex.wordShown = F.trqWordAt; ex.wordT0 = Math.max(1, F.trqWordT || 80); }
  if (!F.trqWord && ex.wordShownWord) { ex.ashWord = ex.wordShownWord; ex.ashAt = ex.t; ex.wordShownWord = ''; }
  if (F.trqWord) ex.wordShownWord = F.trqWord;
  const cx = S.head[0], cy = S.head[1] - 74 * s;
  ctx.save();
  ctx.font = `${Math.round(32 * s)}px ${trqFont()}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  if (!F.trqWord) {
    const k = ex.ashWord ? 1 - (ex.t - ex.ashAt) / 90 : 0;
    if (k > 0) { ctx.globalAlpha *= k * 0.8; ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(21,17,12,0.6)'; ctx.strokeText(ex.ashWord, cx, cy - (1 - k) * 18 * s); ctx.fillStyle = TRQ_ASH; ctx.fillText(ex.ashWord, cx, cy - (1 - k) * 18 * s); }
    ctx.restore();
    return;
  }
  const w = F.trqWord, burnt = clamp(1 - (F.trqWordT || 0) / ex.wordT0, 0, 1), tw = ctx.measureText(w).width;
  const x0 = cx - tw / 2, cut = x0 + tw * burnt;
  // contorno de tinta, depois o giz (a parte viva) e a cinza (a parte que já queimou)
  ctx.lineWidth = 8; ctx.strokeStyle = TRQ_INK; ctx.strokeText(w, cx, cy);
  ctx.save(); ctx.beginPath(); ctx.rect(cut, cy - 28 * s, tw + 8, 56 * s); ctx.clip();
  ctx.fillStyle = TRQ_CHALK; ctx.fillText(w, cx, cy);
  ctx.fillStyle = `rgba(${TRQ_WORD_RGB[w] || TRQ_CHALK_RGB},0.45)`; ctx.fillText(w, cx, cy - 1);
  ctx.restore();
  ctx.save(); ctx.beginPath(); ctx.rect(x0 - 8, cy - 28 * s, Math.max(0, cut - x0 + 8), 56 * s); ctx.clip();
  ctx.fillStyle = TRQ_ASH; ctx.fillText(w, cx, cy);
  ctx.restore();
  // a brasa do pavio, na emenda
  const flick = 0.7 + 0.3 * Math.sin(ex.t * 0.9);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(${TRQ_EMBER_RGB},${0.35 * flick})`; circle(ctx, cut, cy + 9 * s, 9 * s); ctx.fill(); ctx.restore();
  ctx.fillStyle = TRQ_EMBER_HI; circle(ctx, cut, cy + 9 * s, 2.4 * s); ctx.fill();
  // as setinhas (com matéria: as três ordens; com VADE: só o RETRO) e os ícones do que sairia
  const table = TRQ_FRASES[w];
  if (table) {
    const rgb = TRQ_WORD_RGB[w] || TRQ_CHALK_RGB;
    for (const [ord, ax, ay] of TRQ_ARROWS) {
      const pid = table[ord];
      if (!pid) continue;
      const ready = !(F.cd && F.cd[pid] > 0);
      const px = cx + ax * f * (tw / 2 + 30 * s), py = cy + ay * 34 * s;
      ctx.globalAlpha = ready ? 1 : 0.35;
      trqArrow(ctx, px, py, ax * f, ay, 12 * s);
      trqIcon(ctx, pid, px + ax * f * 25 * s, py + ay * 22 * s, 10 * s, rgb);
      ctx.globalAlpha = 1;
    }
  }
  ctx.restore();
}
function trqArrow(ctx, x, y, dx, dy, r) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(Math.atan2(dy, dx));
  const pts = [[-r, -r * 0.25], [r * 0.2, -r * 0.25], [r * 0.2, -r * 0.6], [r, 0], [r * 0.2, r * 0.6], [r * 0.2, r * 0.25], [-r, r * 0.25]];
  trqFill(ctx, pts, TRQ_CHALK, TRQ_INK, 1.4);
  ctx.restore();
}

// ---------- HUD ----------
function trqHudLabel(M, F, O) {
  if (F.trqLabelT > 0 && F.trqLabel) return { text: F.trqLabel, color: TRQ_CHALK };
  if (!F.trqLit) return { text: 'APAGADO', color: '#9a907e' };
  if (F.trqWord) return { text: F.trqWord + '…', color: TRQ_CHALK };
  if (O && O.trqVoltaT > 0) return { text: 'MARCADO', color: '#ff9a6a' };
  if (F.trqCig < 20) return { text: 'BITUCA', color: '#ffb36a' };
  return { text: 'CIGARRO ' + Math.round(F.trqCig), color: '#e6dfcc' };
}
// a régua do tamanho da da Iara (B.w × 10 K, logo abaixo do medidor): o maço na base e o cigarro deitado, que encolhe com o
// fumo, a brasa na ponta e as marcas de 18 (a frase) e 26 (matéria e frase); embaixo, o pavio da palavra no ar; a frase
// que acerta abre o caderninho por cima
function trqHud(ctx, M, F, B) {
  const K = B.K, left = B.side === 0, x0 = B.x, w = B.w, y = B.y + B.h + 7 * K, h = 10 * K, t = M ? M.frame : 0, L = trqL();
  const sg = left ? 1 : -1, a = left ? x0 : x0 + w, X = d => a + sg * d, R = (d0, d1, y0, hh, c) => { ctx.fillStyle = c; ctx.fillRect(Math.min(X(d0), X(d1)), y0, Math.abs(d1 - d0), hh); };
  const cig = clamp((F.trqCig || 0) / 100, 0, 1), pk = 16 * K, fl = 0.1 * w, run = w - pk - fl, tip = pk + fl + run * cig, low = (F.trqCig || 0) < 26;
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.8)'; ctx.fillRect(x0 - 3 * K, y - 3 * K, w + 6 * K, h + 10 * K);
  R(0, w, y, h, 'rgba(120,100,70,0.18)');
  R(0, pk, y, h, '#6e1d1d'); R(3 * K, pk - 3 * K, y + 2 * K, 2 * K, L.paper);
  R(pk, pk + fl, y + 1 * K, h - 2 * K, '#c9a46a');
  R(pk + fl, tip, y + 1 * K, h - 2 * K, L.paper);
  if (F.trqLit) {
    R(tip - 4 * K, tip, y + 1 * K, h - 2 * K, '#8a8276');
    ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(${TRQ_EMBER_RGB},${0.3 + 0.15 * Math.sin(t * 0.3)})`; circle(ctx, X(tip), y + h / 2, 8 * K); ctx.fill(); ctx.globalCompositeOperation = 'source-over';
    R(tip - 1.5 * K, tip + 1.5 * K, y + 1 * K, h - 2 * K, (t >> 3) % 2 ? TRQ_EMBER : TRQ_EMBER_HI);
  } else R(tip - 3 * K, tip, y + 1 * K, h - 2 * K, TRQ_ASH);
  for (const v of [18, 26]) R(pk + fl + run * v / 100 - 1 * K, pk + fl + run * v / 100 + 1 * K, y, h, '#000');
  // o pavio da palavra no ar (o que resta do prazo)
  if (F.trqWord) {
    const k = clamp((F.trqWordT || 0) / (F.trqWordFree ? 100 : 80), 0, 1);
    R(0, w * k, y + h + 1.5 * K, 2.4 * K, TRQ_CHALK); R(w * k - 2 * K, w * k + 2 * K, y + h + 1 * K, 3.4 * K, TRQ_EMBER_HI);
  }
  if (low && F.trqLit && Math.sin(t * 0.25) > 0) { ctx.strokeStyle = '#ffb36a'; ctx.lineWidth = 2 * K; ctx.strokeRect(x0 - 1 * K, y - 1 * K, w + 2 * K, h + 2 * K); }
  // o caderninho de recibos: a frase que acertou, a giz, por 45 quadros
  if (F.trqLabelT > 0 && F.trqLabel) {
    const nw = Math.min(150 * K, w * 0.6);
    ctx.globalAlpha = clamp(F.trqLabelT / 8, 0, 1);
    R(w - nw, w, y - 5 * K, h + 10 * K, '#3a2a20'); R(w - nw + 2 * K, w - 2 * K, y - 3 * K, h + 6 * K, L.paper);
    ctx.fillStyle = '#3a2a20'; ctx.font = `${Math.round(11 * K)}px ${trqFont()}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(F.trqLabel, X(w - nw / 2), y + h / 2, nw - 8 * K);
  }
  ctx.restore();
}
