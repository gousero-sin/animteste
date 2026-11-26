// Efeitos do Mestre do Traço. A folha: os traços gravados na simulação são desenhados aqui, atrás dos lutadores, com o gesto real,
// halo de papel para ler em palco escuro e a tinta secando (cinza = já não mancha). Impactos de pincel molhado (nada de faísca de
// lâmina): mancha opaca, gotas 3D que viram mancha no chão, um respingo em leque. Os caracteres são desenhados traço por traço, sem
// depender de fonte. As peças dos combos fluidos, a marca preta em quem foi manchado, a escrita da fila e os gestos dos golpes.
'use strict';

const TRC_INK_RGB = [14, 12, 13], TRC_PAPER_RGB = [236, 229, 210];
const TRC_HALO = 'rgba(236,229,210,0.72)';
const TRC_KIND_KEY = ['h', 'v', 'd', 'p'];

Kairos.defineKind('trcScrap', T => { const g = new T.PlaneGeometry(1.5, 1.1, 2, 1); const p = g.attributes.position; p.setZ(1, 0.3); p.setZ(4, 0.3); g.computeVertexNormals(); return g; });
Kairos.defineKind('trcSlab', T => new T.BoxGeometry(1.4, 0.9, 0.5));

Object.assign(PROJ_SFX, { trcBlot: 'trcFizzle', trcFlood: 'trcWater' });
Object.assign(MVFX_SFX, {
  trcWind: ['whoosh', 0.7], trcFlick: ['trcFling', 0.9], trcSlap: ['trcWetBig', 0.5], trcDrag: ['trcStrokeH', 0.9], trcHem: ['whoosh', 0.5], trcStep: ['dash', 0.4], trcDunk: ['trcDunk', 1], trcShake: ['trcShake', 1],
  trcSealUp: ['whoosh', 0.5], trcFloorSplash: ['trcWetHuge', 0.8], trcDotFloor: ['trcDab', 0.7], trcSleeves: ['whoosh', 0.7], trcEnsoFx: ['trcLongStroke', 0.8], trcPlant: ['trcWood', 1], trcRainFx: ['trcWater', 0.6], trcStoneOff: ['trcWood', 0.8], trcStampFx: ['trcStamp', 0.6],
  trcXGatherFx: ['trcGrind', 1], trcXSlash: ['trcLongStroke', 1],
});
Object.assign(ELEMENT_SFX, { trcHuge: 'trcWetHuge' });

// ---------- os caracteres, traço por traço (coordenadas de -1 a 1, na ordem da escrita) ----------
const TRC_ART = {
  h: [[[-0.8, 0.02], [0.8, -0.04]]],
  v: [[[0, -0.84], [0, 0.84]]],
  d: [[[0.52, -0.8], [0.16, -0.18], [-0.56, 0.8]]],
  p: [[[-0.2, -0.26], [0.22, 0.28]]],
  fire: [[[-0.56, -0.36], [-0.3, -0.04]], [[0.56, -0.42], [0.3, -0.04]], [[0.04, -0.86], [-0.04, -0.1], [-0.72, 0.86]], [[0.02, -0.2], [0.24, 0.34], [0.82, 0.86]]],
  mount: [[[0, -0.86], [0, 0.62]], [[-0.7, -0.32], [-0.7, 0.64], [0.7, 0.64]], [[0.7, -0.32], [0.7, 0.86]]],
  water: [[[0.02, -0.86], [0.02, 0.7], [-0.2, 0.54]], [[-0.72, -0.36], [-0.22, -0.36], [-0.78, 0.6]], [[0.62, -0.52], [0.18, -0.12]], [[0.12, -0.16], [0.4, 0.36], [0.82, 0.76]]],
  wood: [[[-0.82, -0.34], [0.82, -0.4]], [[0, -0.9], [0, 0.9]], [[-0.02, -0.34], [-0.36, 0.26], [-0.82, 0.7]], [[0.02, -0.34], [0.36, 0.26], [0.82, 0.7]]],
  thunder: [[[-0.5, -0.92], [0.5, -0.92]], [[-0.72, -0.62], [-0.72, -0.2]], [[-0.72, -0.66], [0.72, -0.66], [0.72, -0.22]], [[0, -0.9], [0, -0.26]], [[-0.4, -0.52], [-0.2, -0.42]], [[-0.4, -0.34], [-0.2, -0.24]], [[0.2, -0.52], [0.4, -0.42]], [[0.2, -0.34], [0.4, -0.24]], [[-0.6, 0], [-0.6, 0.9]], [[-0.6, 0], [0.6, 0], [0.6, 0.9]], [[-0.6, 0.45], [0.6, 0.45]], [[0, 0], [0, 0.9]], [[-0.6, 0.9], [0.6, 0.9]]],
  moon: [[[-0.46, -0.86], [-0.46, 0.3], [-0.78, 0.86]], [[-0.46, -0.86], [0.56, -0.86], [0.56, 0.7], [0.3, 0.86]], [[-0.46, -0.3], [0.56, -0.3]], [[-0.46, 0.2], [0.56, 0.2]]],
  gate: [[[-0.76, -0.86], [-0.76, 0.92]], [[-0.76, -0.86], [-0.14, -0.86], [-0.14, -0.2], [-0.76, -0.2]], [[-0.76, -0.52], [-0.14, -0.52]], [[0.14, -0.86], [0.76, -0.86], [0.76, 0.92]], [[0.14, -0.86], [0.14, -0.2], [0.76, -0.2]], [[0.14, -0.52], [0.76, -0.52]]],
  ghost: [[[0.02, -0.96], [-0.26, -0.7]], [[-0.56, -0.66], [-0.56, 0]], [[-0.56, -0.66], [0.52, -0.66], [0.52, 0]], [[-0.56, -0.33], [0.52, -0.33]], [[-0.02, -0.66], [-0.02, 0]], [[-0.56, 0], [0.52, 0]], [[-0.2, 0], [-0.36, 0.6], [-0.78, 0.86]], [[0.16, 0], [0.16, 0.7], [0.82, 0.8], [0.82, 0.54]], [[-0.06, 0.24], [-0.3, 0.56], [0.06, 0.5]], [[0, 0.3], [0.26, 0.56]]],
  stone: [[[-0.82, -0.72], [0.82, -0.72]], [[-0.1, -0.72], [-0.36, -0.1], [-0.88, 0.62]], [[-0.36, -0.06], [-0.36, 0.82]], [[-0.36, -0.06], [0.62, -0.06], [0.62, 0.82]], [[-0.36, 0.82], [0.62, 0.82]]],
  ink: [[[-0.6, -0.86], [-0.6, -0.26]], [[-0.6, -0.86], [0.6, -0.86], [0.6, -0.26]], [[0, -0.86], [0, -0.26]], [[-0.6, -0.56], [0.6, -0.56]], [[-0.6, -0.26], [0.6, -0.26]], [[-0.78, -0.06], [0.78, -0.06]], [[-0.6, 0.1], [-0.52, 0.22]], [[-0.2, 0.1], [-0.14, 0.22]], [[0.2, 0.1], [0.14, 0.22]], [[0.6, 0.1], [0.52, 0.22]], [[-0.5, 0.46], [0.5, 0.46]], [[0, 0.3], [0, 0.88]], [[-0.82, 0.88], [0.82, 0.88]]],
};
// desenha um caractere a pincel. o: { col, w, seed, dry, upto (0..1: quanto já foi escrito), halo }
function trcDrawGlyph(ctx, key, x, y, size, o = {}) {
  const art = TRC_ART[key];
  if (!art) return;
  const n = art.length, upto = o.upto === undefined ? 1 : o.upto, w = o.w || size * 0.2;
  for (let i = 0; i < n; i++) {
    const q = clamp(upto * n - i, 0, 1);
    if (q <= 0) break;
    const pts = art[i].map(p => [x + p[0] * size, y + p[1] * size]);
    const dot = art[i].length === 2 && Math.hypot(art[i][1][0] - art[i][0][0], art[i][1][1] - art[i][0][1]) < 0.7;
    trcBrush(ctx, pts, { w, col: o.col || TRC_INK, dry: o.dry || 0, seed: (o.seed || 5) + i * 7, start: dot ? 0.5 : 0.85, end: dot ? 0.9 : 0.34, peak: dot ? 0.6 : 0.12, strips: o.strips || 4, step: Math.max(3, size * 0.09), upto: q, halo: o.halo, haloCol: o.haloCol });
  }
}

// ---------- a folha: os traços do mundo ----------
function trcStrokeStyle(St) {
  const k = St.t / St.life, end = St.life - TRC_WET_END;
  const a = St.t > St.life - 30 ? clamp((St.life - St.t) / 30, 0, 1) : 1;
  // secando: fresco é preto brilhante; passado do ponto, fica cinza e não mancha mais
  const col = St.t > end ? mixHex(TRC_INK, '#6a6661', clamp((St.t - end) / 26, 0, 1)) : TRC_INK;
  return { a, col, dry: St.dry ? 0.82 : 0.08 + k * 0.14 };
}
function trcFootprint(ctx, x, y, dir, seed, col) {
  ctx.save();
  ctx.translate(x, y); ctx.scale(dir, 0.3);
  trcBlot(ctx, 4, 0, 14, seed, col, 1.5, 1);
  trcBlot(ctx, -20, 0, 8, seed + 2, col, 1, 1);
  ctx.restore();
}
function trcDrawSealPrint(ctx, x, y, size, a, seed) {
  // carimbo vermelho: quadrado irregular, com o caractere em negativo cor de papel
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha *= a;
  ctx.fillStyle = TRC_RED;
  ctx.beginPath();
  const n = 20;
  for (let i = 0; i < n; i++) {
    const u = i / n * 4, side = Math.floor(u), v = u - side, j = (trcHash(i, 3, seed) - 0.5) * size * 0.05;
    const cx = [[-1, -1], [1, -1], [1, 1], [-1, 1]][side], cy = [[1, -1], [1, 1], [-1, 1], [-1, -1]][side];
    const px = cx[0] * size + (cy[0] - cx[0]) * size * v + j, py = cx[1] * size + (cy[1] - cx[1]) * size * v + j;
    if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py);
  }
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = TRC_RED_DARK; ctx.lineWidth = Math.max(1.5, size * 0.04); ctx.stroke();
  trcDrawGlyph(ctx, 'ink', 0, 0, size * 0.8, { col: TRC_PAPER, w: size * 0.09, seed, strips: 3 });
  // falhas da tinta do carimbo
  ctx.fillStyle = 'rgba(236,229,210,0.55)';
  for (let i = 0; i < 16; i++) { circle(ctx, (trcHash(i, 8, seed) - 0.5) * size * 1.9, (trcHash(i, 9, seed) - 0.5) * size * 1.9, size * (0.012 + trcHash(i, 10, seed) * 0.03)); ctx.fill(); }
  ctx.restore();
}
function trcDrawPiece(ctx, St, sty) {
  const { pts, w, seed } = St, col = sty.col, o = St.o || {};
  const grow = o.reveal ? clamp(St.t / o.reveal, 0, 1) : 1;
  switch (St.shape) {
    case 'dotsline': {
      for (let i = 0; i < 3 && i < pts.length; i++) { const p = pts[i]; ctx.fillStyle = TRC_HALO; circle(ctx, p[0], p[1], 21); ctx.fill(); trcBlot(ctx, p[0], p[1], 17, seed + i, col); }
      if (pts.length >= 5) trcBrush(ctx, pts.slice(3), { w: 26, col, dry: sty.dry + 0.2, seed, start: 0.8, end: 0.3, peak: 0.2, strips: 7, halo: 3, haloCol: TRC_HALO, step: 9 });
      break;
    }
    case 'fan':
      pts.forEach((p, i) => {
        const r = 19 + (2 - Math.abs(i - 2)) * 7;
        ctx.save(); ctx.translate(p[0], -3); ctx.scale(1, 0.3);
        ctx.fillStyle = TRC_HALO; circle(ctx, 0, 0, r * 1.3); ctx.fill();
        trcBlot(ctx, 0, 0, r, seed + i * 3, col, 1.2, 1);
        ctx.restore();
        // cada mancha respingou para o alto, em leque
        trcBrush(ctx, [[p[0], -6], [p[0] + (i - 2) * 22, -40 - (2 - Math.abs(i - 2)) * 26]], { w: 12, col, dry: 0.5, seed: seed + i, start: 1, end: 0.15, peak: 0.1, strips: 3, step: 8 });
      });
      break;
    case 'ring':
      pts.forEach((p, i) => {
        const r = 7 + (i % 3) * 4;
        ctx.save(); ctx.translate(p[0], p[1]); ctx.scale(1, 0.46);
        ctx.fillStyle = TRC_HALO; circle(ctx, 0, 0, r * 1.5); ctx.fill();
        trcBlot(ctx, 0, 0, r, seed + i, col);
        ctx.restore();
      });
      break;
    case 'prints':
      pts.forEach((p, i) => { ctx.save(); ctx.fillStyle = TRC_HALO; ctx.translate(p[0], -3); ctx.scale(1, 0.3); circle(ctx, 0, 0, 22); ctx.fill(); ctx.restore(); trcFootprint(ctx, p[0], -3, o.dir || 1, seed + i, col); });
      break;
    case 'rain':
      for (let i = 0; i + 1 < pts.length; i += 2) {
        const a = pts[i], b = pts[i + 1], g = clamp(St.t / (10 + (i % 5) * 4), 0, 1), y = lerp(a[1], b[1], g);
        trcBrush(ctx, [a, [b[0], y]], { w: w + (i % 3), col, dry: 0.4, seed: seed + i, start: 0.35, end: 1, peak: 0.8, strips: 2, halo: 1.6, haloCol: TRC_HALO, step: 9 });
        if (g >= 1) { ctx.save(); ctx.translate(b[0], -3); ctx.scale(1, 0.28); trcBlot(ctx, 0, 0, 11 + i % 7, seed + i * 2, col); ctx.restore(); }
      }
      break;
    case 'kanji': {
      const size = (o.size || 90), x = o.x;
      trcDrawGlyph(ctx, o.ch, x, -size - 3, size, { col, w: size * 0.24, seed, dry: sty.dry, upto: clamp(St.t / 12, 0, 1), halo: 3, haloCol: TRC_HALO, strips: 5 });
      break;
    }
    case 'seal':
      ctx.save(); ctx.translate(o.x, -2); ctx.scale(1, 0.38);
      trcDrawSealPrint(ctx, 0, 0, 46, 1, seed);
      ctx.restore();
      break;
    case 'door': {
      const x = pts[0][0], top = pts[pts.length - 1][1];
      trcBrush(ctx, [[x - 60, -3], [x - 60, top - 2]], { w: 18, col, dry: sty.dry, seed, start: 1, end: 0.8, peak: 0.1, strips: 4, halo: 3, haloCol: TRC_HALO, step: 10 });
      trcBrush(ctx, [[x + 60, -3], [x + 60, top - 2]], { w: 18, col, dry: sty.dry, seed: seed + 2, start: 1, end: 0.8, peak: 0.1, strips: 4, halo: 3, haloCol: TRC_HALO, step: 10 });
      trcBrush(ctx, [[x - 84, top], [x + 84, top - 6]], { w: 22, col, dry: sty.dry, seed: seed + 3, start: 0.6, end: 0.4, peak: 0.3, strips: 5, halo: 3, haloCol: TRC_HALO, step: 10 });
      trcBrush(ctx, [[x - 62, top + 34], [x + 62, top + 30]], { w: 11, col, dry: sty.dry, seed: seed + 4, start: 0.7, end: 0.5, peak: 0.3, strips: 3, halo: 2, haloCol: TRC_HALO, step: 10 });
      ctx.save(); ctx.globalAlpha *= 0.32; ctx.fillStyle = TRC_INK; ctx.fillRect(x - 52, top + 40, 104, -top - 44); ctx.restore();
      break;
    }
    case 'jet':
      trcBrush(ctx, pts, { w, col, dry: sty.dry + 0.08, seed, start: 1, end: 0.34, peak: 0.06, strips: 9, halo: 3, haloCol: TRC_HALO, step: 12, upto: clamp(St.t / 8, 0.1, 1) });
      break;
    case 'enso':
      trcBrush(ctx, pts, { w, col, dry: sty.dry + 0.24, seed, start: 0.6, end: 0.16, peak: 0.14, strips: 9, halo: 3, haloCol: TRC_HALO, step: 10, upto: grow });
      break;
    default:
      trcBrush(ctx, pts, { w, col, dry: sty.dry + (St.shape === 'wave' ? 0.14 : 0.04), seed, start: 0.5, end: 0.24, peak: 0.2, strips: 8, halo: 3, haloCol: TRC_HALO, step: 9 });
  }
}
function trcPaintStroke(ctx, St, sty) {
  if (St.shape) trcDrawPiece(ctx, St, sty);
  else if (St.kind === TRC_P) {
    const p = St.pts[St.pts.length >> 1], low = p[1] > -30;
    if (St.pts.length > 2) trcBrush(ctx, St.pts, { w: St.w * 0.9, col: sty.col, dry: sty.dry + 0.1, seed: St.seed, start: 0.5, end: 1, peak: 0.8, strips: 5, step: 7, halo: 3, haloCol: TRC_HALO });
    ctx.save(); ctx.translate(p[0], low ? -3 : p[1]); if (low) ctx.scale(1, 0.34);
    ctx.fillStyle = TRC_HALO; circle(ctx, 0, 0, St.w * 1.1); ctx.fill();
    trcBlot(ctx, 0, 0, St.w * 0.8 * (St.dry ? 0.7 : 1), St.seed, sty.col, low ? 1.3 : 1, 1);
    ctx.restore();
  } else {
    trcBrush(ctx, St.pts, { w: St.w, col: sty.col, dry: sty.dry, seed: St.seed, start: 0.62, end: St.dry ? 0.2 : 0.3, peak: 0.14, strips: St.w > 26 ? 9 : 7, step: 8, halo: 3, haloCol: TRC_HALO });
    // o 一 que dá para pisar: um filete de papel por cima, para o jogador ver o chão novo
    if (St.plat) {
      ctx.strokeStyle = 'rgba(255,250,235,0.9)'; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
      ctx.beginPath();
      St.pts.forEach((p, i) => { if (i) ctx.lineTo(p[0], p[1] - St.w * 0.5); else ctx.moveTo(p[0], p[1] - St.w * 0.5); });
      ctx.stroke();
    }
  }
}
// traço pronto vira imagem: redesenhar nove cerdas de cada um dos seis traços a cada quadro custaria caro à toa
const TRC_SPRITES = new WeakMap(), TRC_SPRITE_K = 1.5, TRC_SPRITE_PAD = 70, TRC_PIECE_SETTLE = 30;
function trcStrokeSprite(St, sty, wetPhase) {
  let c = TRC_SPRITES.get(St);
  if (c && c.wet === wetPhase) return c;
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const p of St.pts) { x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]); x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]); }
  // as peças podem desenhar além dos pontos (kanji, porta, respingos do leque)
  const o = St.o || {}, extra = St.shape === 'kanji' ? (o.size || 90) * 2 : St.shape === 'fan' || St.shape === 'door' ? 110 : 0;
  x0 -= TRC_SPRITE_PAD + St.w + extra; y0 -= TRC_SPRITE_PAD + St.w + extra; x1 += TRC_SPRITE_PAD + St.w + extra; y1 += TRC_SPRITE_PAD + St.w;
  const cv = document.createElement('canvas');
  cv.width = Math.max(4, Math.ceil((x1 - x0) * TRC_SPRITE_K)); cv.height = Math.max(4, Math.ceil((y1 - y0) * TRC_SPRITE_K));
  const g = cv.getContext('2d');
  g.scale(TRC_SPRITE_K, TRC_SPRITE_K); g.translate(-x0, -y0);
  // a peça "pronta" (cresce só nos primeiros quadros): pinta com o t já assentado
  trcPaintStroke(g, Object.assign({}, St, { t: Math.max(St.t, TRC_PIECE_SETTLE) }), sty);
  c = { cv, x0, y0, w: x1 - x0, h: y1 - y0, wet: wetPhase };
  TRC_SPRITES.set(St, c);
  return c;
}
function trcDrawStroke(ctx, St) {
  const sty = trcStrokeStyle(St);
  if (sty.a <= 0 || !St.pts.length) return;
  ctx.save();
  ctx.globalAlpha = sty.a;
  const settled = St.done && St.t >= TRC_PIECE_SETTLE && St.shape !== 'trail', end = St.life - TRC_WET_END;
  if (settled && !(St.t > end && St.t < end + 26)) {
    const wet = St.t <= end;
    const c = trcStrokeSprite(St, { a: 1, col: wet ? TRC_INK : '#6a6661', dry: St.dry ? 0.82 : 0.14 }, wet);
    ctx.drawImage(c.cv, c.x0, c.y0, c.w, c.h);
  } else trcPaintStroke(ctx, St, sty);
  ctx.restore();
}
FXD.trcSheet = {
  layer: 'back', life: 1e9,
  step(e, age, env) {
    const F = env.M.fighters[e.slot];
    if (!F || F.char !== 'ink') { e.life = 0; return; }
    if (env.M.cine && env.M.cine.id === 'trcObra') return;
    // a tinta fresca goteja por conta própria
    if (F.trcStrokes && Math.random() < 0.05 && F.trcStrokes.length) {
      const St = F.trcStrokes[Math.floor(Math.random() * F.trcStrokes.length)], p = St.pts[Math.floor(Math.random() * St.pts.length)];
      if (p && p[1] < -24 && !St.dry && trcFresh(St) && St.shape !== 'seal' && St.shape !== 'prints') trcDrip(p[0], p[1] + St.w * 0.4, 0, 20, 3);
    }
  },
  draw(ctx, e, age, env) {
    const F = env.M.fighters[e.slot];
    if (!F || !F.trcStrokes) return;
    for (const St of F.trcStrokes) trcDrawStroke(ctx, St);
  },
};
// os traços que viraram ideograma: acendem em vermelho e se soltam
FXD.trcStrokeFlare = {
  layer: 'back', life: 0.5,
  draw(ctx, e, age) {
    const k = age / e.life;
    ctx.globalAlpha = 1 - k;
    for (const St of e.strokes) {
      if (St.pts.length < 2) continue;
      trcBrush(ctx, St.pts.map(p => [p[0], p[1] - k * 26]), { w: St.w * (1 + k * 0.5), col: k < 0.3 ? TRC_RED : TRC_INK, dry: 0.3 + k * 0.6, seed: St.seed, start: 0.6, end: 0.3, peak: 0.14, strips: 7, step: 9, halo: 2, haloCol: TRC_HALO });
    }
  },
};
// o ideograma escrito no ar, em vermelho, com o halo de papel: é o que diz ao jogador o que acabou de sair
FXD.trcGlyphCast = {
  life: 1.0,
  draw(ctx, e, age) {
    const k = age / e.life;
    ctx.globalAlpha = k > 0.72 ? (1 - k) / 0.28 : 1;
    const s = e.size * (1 + Ease.o(Math.min(1, k * 3)) * 0.12);
    trcDrawGlyph(ctx, e.key, e.x, e.y - k * 18, s, { col: TRC_RED, w: s * 0.2, seed: 11, upto: clamp(k * 3.4, 0, 1), halo: 4, haloCol: 'rgba(236,229,210,0.95)', strips: 5 });
  },
};
// o tipo de traço, subindo da mão: ensina a escrita
FXD.trcKindPop = {
  life: 0.7,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env);
    ctx.globalAlpha = k > 0.6 ? (1 - k) / 0.4 : 1;
    ctx.fillStyle = 'rgba(236,229,210,0.9)'; ctx.strokeStyle = TRC_INK; ctx.lineWidth = 2;
    const r = 18;
    ctx.beginPath(); ctx.roundRect(x - r, y - r - k * 26, r * 2, r * 2, 3); ctx.fill(); ctx.stroke();
    trcDrawGlyph(ctx, e.key, x, y - k * 26, r * 0.68, { col: e.ready ? TRC_RED : TRC_INK, w: 6, seed: 3, strips: 2 });
  },
};
// texto a pincel
FXD.trcTag = {
  life: 0.9,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env);
    ctx.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : 1;
    ctx.font = `700 ${e.size || 24}px "Bebas Neue", Impact, sans-serif`;
    ctx.textAlign = 'center';
    ctx.lineWidth = 6; ctx.strokeStyle = TRC_PAPER; ctx.lineJoin = 'round';
    ctx.strokeText(e.text, x, y - k * 30);
    ctx.fillStyle = e.color || TRC_INK;
    ctx.fillText(e.text, x, y - k * 30);
  },
};
// mancha que abre rápido e fica um instante: o impacto de um pincel molhado. Opaca, sempre com a borda de papel
FXD.trcSplat = {
  life: 0.3,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), rr = rng(e.seed), R = e.size * (0.42 + Ease.o(Math.min(1, k * 3.2)) * 0.62);
    ctx.globalAlpha = k > 0.55 ? (1 - k) / 0.45 : 1;
    const n = e.spikes || 9, dir = e.dir === undefined ? null : e.dir, lobes = [];
    for (let i = 0; i < n; i++) {
      const a = i / n * TAU + (rr() - 0.5) * 0.3;
      const along = dir === null ? 1 : 1 + Math.max(0, Math.cos(a) * dir) * 0.55;
      lobes.push([a, R * (0.62 + rr() * 0.46) * along]);
    }
    // bolha com lóbulos arredondados, como tinta que bate e espalha; nunca uma estrela
    const blob = K => {
      ctx.beginPath();
      for (let i = 0; i <= n; i++) {
        const [a, d] = lobes[i % n], [a2] = lobes[(i + 1) % n], mid = (a + (a2 < a ? a2 + TAU : a2)) / 2, q = R * 0.5 * K;
        const px = x + Math.cos(a) * d * K, py = y + Math.sin(a) * d * K;
        if (!i) ctx.moveTo(px, py);
        const [, d2] = lobes[(i + 1) % n];
        ctx.quadraticCurveTo(x + Math.cos(mid) * q, y + Math.sin(mid) * q, x + Math.cos(a2) * d2 * K, y + Math.sin(a2) * d2 * K);
      }
      ctx.closePath();
    };
    blob(1.14); ctx.fillStyle = e.halo || TRC_PAPER; ctx.fill();
    blob(1); ctx.fillStyle = e.color || TRC_INK; ctx.fill();
    if (e.core) { blob(0.34); ctx.fillStyle = e.core; ctx.fill(); }
    // gotas que saem da mancha, opacas, caindo
    ctx.fillStyle = e.color || TRC_INK;
    for (let i = 0; i < (e.drops || 8); i++) {
      const a = rr() * TAU, d = R * (1.1 + rr() * 1.2) * (0.7 + k * 0.8);
      circle(ctx, x + Math.cos(a) * d, y + Math.sin(a) * d + k * k * 34, R * (0.03 + rr() * 0.07) * (1 - k * 0.5)); ctx.fill();
    }
  },
};
// a marca do carimbo, quadrada: aparece de uma vez e some aos poucos
FXD.trcSealFlash = {
  life: 0.4,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env);
    ctx.translate(x, y);
    if (e.flat) ctx.scale(1, 0.4);
    trcDrawSealPrint(ctx, 0, 0, e.size * (1 + (1 - Math.min(1, k * 5)) * 0.25), k > 0.5 ? (1 - k) / 0.5 : 1, e.seed);
  },
};
// fiapos de tinta que passam pela tela: o traço largo do fim de combo
FXD.trcSwash = {
  life: 0.32,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env);
    ctx.globalAlpha = k > 0.5 ? (1 - k) / 0.5 : 1;
    const d = e.dir || 1, L = e.len || 420, a = e.ang || 0, ca = Math.cos(a), sa = Math.sin(a);
    const p0 = [x - d * ca * L * 0.5, y - sa * L * 0.5], p1 = [x + d * ca * L * 0.5, y + sa * L * 0.5], mid = [(p0[0] + p1[0]) / 2 + sa * 22, (p0[1] + p1[1]) / 2 - ca * 22];
    trcBrush(ctx, catmullPts([p0, mid, p1], 5), { w: e.w || 46, col: TRC_INK, dry: 0.5, seed: e.seed, start: 0.5, end: 0.12, peak: 0.2, strips: 11, step: 16, upto: Ease.o(Math.min(1, k * 2.6)), halo: 4, haloCol: TRC_HALO });
  },
};
// a marca preta em quem foi manchado: acompanha o corpo, escorre e deixa pingos; é a leitura de jogo no corpo do oponente
FXD.trcStainMark = {
  life: 1e9,
  step(e, age, env) {
    const D = env.M.fighters[e.target];
    if (!D || !(D.trcStain > 0)) { e.life = 0; const v = trcView(e.target); if (v) v.trcStainFx = null; return; }
    if (D.st === 'walk' || D.st === 'run') { if (env.frame % 11 === 0) { const v = trcView(e.target); if (v && v.S) Decals.scorch(v.S.fF[0], 7 + Math.random() * 6, '14,12,13', 0.7); } }
    if (env.frame % 26 === 0) { const v = trcView(e.target); if (v && v.S) trcDrip(v.S.hip[0], v.S.hip[1] + 16, 0, 40, 3); }
  },
  draw(ctx, e, age, env) {
    const D = env.M.fighters[e.target], v = trcView(e.target);
    if (!D || !v || !v.S || !(D.trcStain > 0)) return;
    const S = v.S, on = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
    const k = clamp(D.trcStain / 60, 0.4, 1);
    const spots = [[on(S.hip, S.neck, 0.55), 15], [on(S.hip, S.kF, 0.6), 10], [on(S.sh, S.eF, 0.7), 7], [on(S.kB, S.fB, 0.5), 7]];
    ctx.globalAlpha = k;
    spots.forEach(([p, r], i) => {
      trcBlot(ctx, p[0], p[1], r * 1.16, 13 + i * 5, TRC_PAPER);
      trcBlot(ctx, p[0], p[1], r, 13 + i * 5, TRC_INK);
      // o que escorre da mancha
      const L = 8 + (i * 7) % 12 + Math.sin(env.time * 2 + i) * 2;
      ctx.strokeStyle = TRC_INK; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
      poly(ctx, [[p[0] + 2, p[1] + r * 0.6], [p[0] + 2, p[1] + r * 0.6 + L]]); ctx.stroke();
    });
    // o rótulo curtinho, no começo
    if (age < 0.8) { ctx.globalAlpha = age > 0.55 ? (0.8 - age) / 0.25 : 1; ctx.font = '700 22px "Bebas Neue", Impact, sans-serif'; ctx.textAlign = 'center'; ctx.lineWidth = 5; ctx.strokeStyle = TRC_PAPER; ctx.lineJoin = 'round'; ctx.strokeText('MANCHADO', S.head[0], S.head[1] - 42); ctx.fillStyle = TRC_INK; ctx.fillText('MANCHADO', S.head[0], S.head[1] - 42); }
  },
};
function trcView(slot) { return typeof G !== 'undefined' && G && G.views ? G.views[slot] : null; }

// ---------- gotas ----------
// gotas de canvas, baratas; a marca no chão sai de uma parte delas. As peças 3D ficam para as assinaturas: gota 3D pingando o tempo
// todo manteria o Kairos desenhando em quase todo quadro da luta
function trcBurst(x, y, n, dir, speed = 520, spread = 110) {
  Particles.burst(PT.DEBRIS, x, y, n, { dir: dir > 0 ? -22 : 202, spread, speed, size: 4, life: 0.8, drag: 0.4, grav: 1600, rgb: TRC_INK_RGB });
  const marks = Math.min(3, n >> 2);
  for (let i = 0; i < marks; i++) Decals.scorch(x + dir * (40 + Math.random() * speed * 0.3), 8 + Math.random() * 12, '14,12,13', 0.8);
}

// ---------- impactos ----------
Object.assign(FXP.hitTypes, {
  // o cabo: seco, um estalo de bambu sem tinta nenhuma
  trcWood: (x, y, dir, big) => {
    Effects.spawn('trcSplat', { p: [x, y], size: 26 + big * 8, spikes: 6, color: '#4a3b2a', halo: TRC_PAPER, drops: 0, life: 0.14 });
    sparks(x, y, 3, [236, 229, 210], dir, 380);
  },
  trcWet: (x, y, dir, big, dmg) => {
    Effects.spawn('trcSplat', { p: [x, y], size: 30 + big * 8, spikes: 8, dir: dir, drops: 7 });
    trcBurst(x, y, Math.max(2, Math.round(dmg / 14)), dir, 440);
  },
  trcWetBig: (x, y, dir, big, dmg) => {
    Effects.spawn('trcSplat', { p: [x, y], size: 44 + big * 10, spikes: 10, dir: dir, drops: 12, life: 0.32 });
    Effects.spawn('trcSwash', { p: [x, y], dir, len: 240, w: 26, ang: (Math.random() - 0.5) * 0.9, life: 0.22 });
    Kairos.wave(x, y, { amp: 8 + big * 4, r: 180, life: 0.22 });
    trcBurst(x, y, Math.round(4 + dmg / 12), dir, 560);
  },
  trcKick: (x, y, dir, big) => {
    Effects.spawn('trcSplat', { p: [x, y], size: 34 + big * 12, spikes: 7, color: '#2b2826', halo: TRC_PAPER, drops: 2, life: 0.18 });
    Particles.burst(PT.DUST, x, y, 5, { dir: dir > 0 ? 0 : 180, spread: 70, speed: 240, size: 12, life: 0.42, alpha: 0.32, grow: 1.5, drag: 4, rgb: DUST_RGB });
  },
  // o fim do combo: papel e nanquim, um rasgo de tinta atravessando tudo
  trcHuge: (x, y, dir, big, dmg) => {
    Kairos.impactFrame(3, { ink: TRC_INK_RGB, paper: TRC_PAPER_RGB });
    Kairos.grade('ash', 0.5, 0.7);
    Effects.spawn('trcSplat', { p: [x, y], size: 84, spikes: 13, dir, drops: 22, core: TRC_RED, life: 0.42 });
    Effects.spawn('trcSwash', { p: [x, y], dir, len: 470, w: 38, ang: -0.28, life: 0.3 });
    Kairos.wave(x, y, { amp: 24, r: 340, life: 0.36 });
    Particles.burst(PT.SHARD, x, y, 8, { spread: 240, dir: -90, speed: 620, size: 8, life: 0.8, drag: 0.8, grav: 900, spin: 16, rgb: TRC_PAPER_RGB });
    trcBurst(x, y, Math.round(8 + dmg / 8), dir, 780, 130);
    Decals.scorch(x, 58, '14,12,13', 0.85);
    Camera.shake(12, 0.34);
  },
  trcStampHit: (x, y) => {
    Effects.spawn('trcSealFlash', { p: [x, y], size: 38, life: 0.3 });
    Kairos.wave(x, y, { amp: 12, r: 160, life: 0.24 });
    Camera.shake(7, 0.2);
  },
  trcFireHit: (x, y, dir, big, dmg) => {
    Effects.spawn('trcSplat', { p: [x, y], size: 74, spikes: 12, dir: 0, core: TRC_RED, drops: 12, life: 0.34 });
    Particles.burst(PT.EMBER, x, y, 14, { dir: -80, spread: 120, speed: 460, size: 3.6, life: 0.7, drag: 2, grav: 200, alpha: 1, rgb: [200, 40, 30] });
    trcBurst(x, y, Math.round(dmg / 12), dir, 500);
  },
  trcWaterHit: (x, y, dir, big, dmg) => {
    Effects.spawn('trcSplat', { p: [x, y], size: 62, spikes: 11, dir, drops: 22, life: 0.32 });
    trcBurst(x, y - 10, Math.round(6 + dmg / 8), dir, 660, 150);
  },
  trcRootHit: (x, y, dir, big, dmg) => {
    Effects.spawn('trcSplat', { p: [x, Math.min(y, -30)], size: 56, spikes: 9, color: '#27211c', drops: 4, life: 0.24 });
    Particles.burst(PT.DEBRIS, x, -4, 7, { dir: -90, spread: 120, speed: 420, size: 7, life: 0.9, drag: 0.4, grav: 1500, spin: 12, rgb: [39, 33, 28] });
    Decals.crack(x, 44, 6, 1);
    Camera.shake(6, 0.2);
    void dmg; void dir;
  },
  trcBoltHit: (x, y, dir, big, dmg) => {
    Effects.spawn('trcSplat', { p: [x, y], size: 72, spikes: 13, core: TRC_RED, drops: 6, life: 0.26 });
    Kairos.wave(x, y, { amp: 14, r: 220, life: 0.26 });
    Kairos.chroma(0.5, 0.18);
    void dmg; void dir;
  },
  trcMoonHit: (x, y, dir, big, dmg) => {
    Effects.spawn('trcSplat', { p: [x, y], size: 56, spikes: 8, color: TRC_INK, dir, drops: 10, life: 0.26 });
    Effects.spawn('trcSwash', { p: [x, y], dir, len: 300, w: 22, ang: 0.6, life: 0.22 });
    trcBurst(x, y, Math.round(dmg / 14), dir, 480);
  },
  trcGhostHit: (x, y, dir, big, dmg) => {
    Effects.spawn('trcSplat', { p: [x, y], size: 88, spikes: 12, dir, drops: 18, life: 0.38 });
    Kairos.wave(x, y, { amp: 16, r: 240, life: 0.3 });
    Kairos.grade('void', 0.35, 0.6);
    trcBurst(x, y, Math.round(6 + dmg / 10), dir, 540, 180);
  },
  trcDragonHit: (x, y, dir, big, dmg) => {
    Effects.spawn('trcSplat', { p: [x, y], size: 112, spikes: 14, dir, drops: 24, life: 0.4 });
    Effects.spawn('trcSwash', { p: [x, y], dir, len: 560, w: 62, ang: (Math.random() - 0.5) * 0.6, life: 0.3 });
    Kairos.wave(x, y, { amp: 20, r: 320, life: 0.3 });
    trcBurst(x, y, Math.round(8 + dmg / 6), dir, 760, 150);
  },
});

// ---------- golpes ----------
Object.assign(FXP.moves, {
  // a folha, sempre presente; sons da entrada e da vitória
  'frame.ink'(F, view) {
    if (!view.trcSheetFx || !Effects.list.includes(view.trcSheetFx)) view.trcSheetFx = Effects.spawn('trcSheet', { slot: F.slot, life: 1e9 });
    if (F.anim === 'intro') {
      if (F.af === 8 || F.af === 36) Sound.sfx('trcGrind', 0.9);
      if (F.af === 74) Sound.sfx('trcDunk', 0.9);
      if (F.af === 112) Sound.sfx('trcFlickStroke', 0.9);
      if (F.af === 124) Sound.sfx('trcStrokeH', 0.8);
    }
    if (F.anim === 'victory') {
      if (F.af === 50) Sound.sfx('trcFlickStroke', 0.5);
    }
    const O = G && G.M ? G.M.fighters[1 - F.slot] : null;
    if (O && O.trcStain > 0) {
      const dv = G.views[O.slot];
      if (dv && !dv.trcStainFx) dv.trcStainFx = Effects.spawn('trcStainMark', { target: O.slot, layer: 'mid' + O.slot });
    }
  },
  'land.ink'(F) { Particles.burst(PT.DUST, F.x, -3, 4, { dir: -90, spread: 170, speed: 100, size: 11, flat: 0.3, life: 0.4, alpha: 0.26, grow: 1.5, drag: 3, rgb: DUST_RGB }); },
  'jump.ink'(F, view, e) { if (e.n > 1 && view.extra) { clothGust(view.extra.sleeveF, -F.vx * 0.6, 600); clothGust(view.extra.sleeveB, -F.vx * 0.6, 600); trcBurst(F.x, F.y - 10, 2, F.face, 180, 160); } },
  'dash.ink'(F, view) { if (view.extra && view.extra.sleeveF) { clothGust(view.extra.sleeveF, F.face * -700, -200); clothGust(view.extra.sleeveB, F.face * -700, -200); } },

  trcWind(F, view) { if (view.extra && view.extra.sleeveF) { clothGust(view.extra.sleeveF, -F.face * 500, -500); clothGust(view.extra.sleeveB, -F.face * 400, -400); } },
  trcSleeves(F, view) {
    const ex = view.extra;
    if (ex && ex.sleeveF) { clothGust(ex.sleeveF, -F.face * 1000, -900); clothGust(ex.sleeveB, -F.face * 1000, -900); }
    for (const cl of trcAllCloth(view)) clothGust(cl, -F.face * 700, -300);
  },
  trcHem(F, view) { for (const cl of trcAllCloth(view)) clothGust(cl, -F.face * 900, -360); },
  trcFlick(F, view) {
    const S = view.S, p = S.tip || S.hF;
    trcBurst(p[0], p[1], F.chargeLv ? 8 : 5, F.face, 560, 60);
    Particles.burst(PT.DEBRIS, p[0], p[1], 6, { dir: F.face > 0 ? -8 : 188, spread: 40, speed: 760, size: 3, life: 0.5, drag: 0.8, grav: 1100, rgb: TRC_INK_RGB });
  },
  trcSlap(F, view) { const p = view.S.tip || view.S.hF; Effects.spawn('trcSplat', { p: [p[0], Math.min(p[1], -6)], size: 46, spikes: 9, drops: 10, life: 0.24 }); Kairos.wave(p[0], p[1], { amp: 8, r: 140, life: 0.2 }); },
  trcDrag(F, view) { const p = view.S.tip || view.S.hF; trcBurst(p[0], p[1], 3, F.face, 300, 90); Kairos.gust(p[0], 420, 180); },
  trcDotFloor(F, view) {
    const p = view.S.tip || view.S.hF;
    Effects.spawn('trcSplat', { p: [p[0], Math.min(p[1], -6)], size: 30, spikes: 8, drops: 8, life: 0.2 });
    trcBurst(p[0], -6, 2, F.face, 200, 150);
  },
  trcStep(F, view) {
    const S = view.S, x = (S.fF[0] + S.fB[0]) / 2;
    Particles.burst(PT.DUST, x, -2, 5, { dir: F.face > 0 ? 180 : 0, spread: 40, speed: 240, size: 10, flat: 0.25, rise: 10, life: 0.42, alpha: 0.28, grow: 1.5, drag: 3.5, rgb: DUST_RGB });
  },
  trcDunk(F, view) {
    const p = view.S.hB;
    Effects.spawn('trcSplat', { p: p.slice(), size: 18, spikes: 7, drops: 5, life: 0.18 });
    if (view.extra) view.extra.dripT = 0;
  },
  trcShake(F, view) { const p = view.S.tip || view.S.hF; trcBurst(p[0], p[1], 6, F.face, 340, 180); },
  trcSealUp(F, view) {
    // o carimbo sobe aceso em vermelho: o jogador vê o que vai sair antes de bater
    const g = trcFormed(F.trcQueue);
    Effects.spawn('trcKindPop', { follow: () => [view.S.hB[0], view.S.hB[1] - 26], key: g ? g.key : 'p', ready: !!g, life: 0.32 });
  },
  trcStampFx(F, view) {
    const p = view.S.hB;
    Effects.spawn('trcSealFlash', { p: [p[0], Math.min(p[1], -6)], size: 28, life: 0.3, flat: true });
    Camera.shake(5, 0.16);
  },
  trcFloorSplash(F, view) {
    const S = view.S, x = S.tip && S.tip[1] > -60 ? S.tip[0] : F.x + F.face * 50;
    Decals.scorch(x, 70, '14,12,13', 0.85);
    Effects.spawn('trcSplat', { p: [x, -6], size: 70, spikes: 12, drops: 18, life: 0.3 });
    Effects.spawn('ring', { p: [x, -4], r0: 10, r1: 170, squash: 0.2, w: 6, color: '14,12,13', life: 0.3 });
    trcBurst(x, -6, 12, F.face, 560, 170);
    Camera.shake(8, 0.26);
    Kairos.wave(x, -6, { amp: 12, r: 240, life: 0.3 });
  },
  trcEnsoFx(F) { Effects.spawn('speedlines', { dir: F.face, life: 0.24, alpha: 0.35 }); },
  trcPlant(F, view) { const p = view.S.tip || view.S.hF; Decals.crack(p[0], 18, 3, 0); trcBurst(p[0], -6, 3, F.face, 220, 150); },
  trcRainFx(F, view) {
    const ex = view.extra, S = view.S;
    if (ex && ex.sleeveF) { clothGust(ex.sleeveF, F.face * 900, -1100); clothGust(ex.sleeveB, -F.face * 900, -1100); }
    for (const h of [S.hF, S.hB]) trcBurst(h[0], h[1], 8, h === S.hF ? F.face : -F.face, 460, 120);
  },
  trcStoneOff(F, view) { const p = view.S.hB; Effects.spawn('trcSplat', { p: p.slice(), size: 16, spikes: 6, drops: 3, life: 0.14 }); },
  trcXGatherFx(F, view) { Effects.spawn('trcKindPop', { follow: () => [view.S.head[0], view.S.head[1] - 60], key: 'ink', ready: true, life: 0.7 }); Kairos.grade('ash', 0.9, 0.6); },
  trcXSlash(F) {
    Effects.spawn('trcSwash', { p: [F.x + F.face * 220, -80], dir: F.face, len: 540, w: 66, ang: 0.08, life: 0.42 });
    Kairos.wave(F.x + F.face * 220, -60, { amp: 18, r: 300, life: 0.3 });
    Decals.scorch(F.x + F.face * 220, 90, '14,12,13', 0.85);
  },
});

// ---------- eventos da mecânica ----------
Object.assign(FXP.events, {
  // cada golpe de pincel tem som de pincel, nunca de espada
  trcStroke(e) {
    const heavy = /^H|^JH|^S|^JS/.test(e.mv);
    Sound.sfx(e.dry ? 'trcStrokeDry' : heavy ? 'trcStrokeH' : 'trcStrokeL', 0.8);
  },
  // o traço entrou na fila: aparece acima dele, o que falta acende na HUD
  trcWrite(e, G) {
    const v = G.views[e.slot];
    if (!v || !v.S) return;
    Effects.spawn('trcKindPop', { follow: () => [v.S.head[0], v.S.head[1] - 56], key: TRC_KIND_KEY[e.kind], ready: !!e.glyph, life: 0.6 });
    if (e.glyph) {
      const g = TRC_GLYPHS.find(q => q.key === e.glyph), F = G.M.fighters[e.slot];
      Sound.sfx('trcReady', 0.9);
      Effects.spawn('trcTag', { p: [F.x, F.y - 248], text: `${g.name.toUpperCase()}: CARIMBE`, color: TRC_RED, size: 26 });
    }
  },
  trcQueueGone(e, G) { const F = G.M.fighters[e.slot]; Effects.spawn('trcTag', { p: [F.x, F.y - 230], text: 'A FILA SECOU', color: '#6a6661', size: 20 }); },
  trcPiece(e) { if (e.shape === 'enso') Kairos.gust(e.px, 600, 260); },
  trcStained(e, G) {
    const D = G.M.fighters[e.target], dv = G.views[e.target];
    if (dv && dv.S) trcBurst(D.x, D.y - 90, 3, 1, 240, 200);
    if (!e.hit) Sound.sfx('trcDab', 0.7);
  },
  trcPerchLand(e) {
    Effects.spawn('trcSplat', { p: [e.px, e.py], size: 22, spikes: 7, drops: 5, life: 0.18 });
    trcBurst(e.px, e.py, 3, 1, 180, 170);
    Sound.sfx('trcWet', 0.5);
  },
  trcSpill(e, G) {
    const F = G.M.fighters[e.slot];
    Effects.spawn('trcTag', { p: [F.x, F.y - 220], text: 'A TINTA DERRAMOU', color: TRC_INK, size: 24 });
    Decals.scorch(F.x, 60, '14,12,13', 0.85);
    trcBurst(F.x, F.y - 60, 14, F.face, 520, 180);
    Sound.sfx('trcSpill', 1);
  },
  trcFizzle(e) {
    Effects.spawn('trcSplat', { p: [e.px, e.py], size: 42, spikes: 7, color: '#3c3a3b', drops: 4, life: 0.26 });
    Effects.spawn('trcTag', { p: [e.px, -170], text: 'SEM FÓRMULA', color: '#3c3a3b', size: 22 });
    Decals.scorch(e.px, 30, '40,38,40', 0.6);
    Sound.sfx('trcFizzle', 1);
  },
  // o carimbo acertou a fórmula: o ideograma aparece e toda a tinta do palco se mexe
  trcCast(e, G) {
    const F = G.M.fighters[e.slot];
    Effects.spawn('trcSealFlash', { p: [e.px, e.py], size: 34, life: 0.5 });
    Effects.spawn('trcGlyphCast', { key: e.key, x: F.x + F.face * 40, y: F.y - 250, size: 58, life: 1 });
    Effects.spawn('trcStrokeFlare', { strokes: e.strokes, life: 0.45 });
    Kairos.wave(e.px, e.py, { amp: 18, r: 300, life: 0.34 });
    Kairos.impactFrame(1, { ink: TRC_INK_RGB, paper: TRC_PAPER_RGB });
    Camera.shake(7, 0.2);
    Sound.sfx('trcCast', 1);
    if (e.key === 'mount' || e.key === 'gate') return;
    for (const St of e.strokes) trcBurst(St.mid[0], St.mid[1], 3, F.face, 260, 200);
  },
  trcDiveIn(e) {
    Effects.spawn('trcSplat', { p: [e.px, -6], size: 34, spikes: 10, drops: 10, life: 0.28 });
    Sound.sfx('trcDunk', 0.9);
  },
  trcDiveOut(e) {
    Effects.spawn('trcSplat', { p: [e.px, Math.min(e.py - 60, -40)], size: 40, spikes: 11, drops: 14, life: 0.26 });
    trcBurst(e.px, e.py - 60, 6, 1, 400, 200);
    Sound.sfx('trcWetBig', 0.7);
  },
  trcBlotFloor(e) { Decals.scorch(e.px, 26, '14,12,13', 0.8); Effects.spawn('trcSplat', { p: [e.px, -6], size: 26, spikes: 7, drops: 5, life: 0.18 }); },
  trcObraInk(e, G) {
    if (e.n <= 0) return;
    const D = G.M.fighters[e.target];
    Effects.spawn('trcTag', { p: [D.x, D.y - 260], text: `TINTA: ${e.n}`, color: TRC_INK, size: 32, life: 1.4 });
  },
});
