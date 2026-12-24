// Tema neochinês "Papel de arroz e selo" (宣纸): paleta, fontes OFL empacotadas em assets/fonts,
// texturas pintadas uma vez em canvas fora da tela e primitivas de desenho (papel, pincel, selo,
// tecla, rodapé de atalhos). Só apresentação: nada aqui toca a simulação.
'use strict';

const NEO_C = {
  paper: '#ece3cf', paperHi: '#f5eedd', paperLo: '#dcd0b4', paperEdge: '#c4b593',
  ink: '#15120f', ink2: '#2d2720', inkMid: '#4a4137', inkSoft: '#6b6052',
  onInk: '#f3ebd8', onInkSoft: '#bfb39c',
  cinnabar: '#b3261e', cinnabarHi: '#d23a2e', cinnabarLo: '#8a1b14',
  gold: '#c99a3c', goldHi: '#e3bf6a',
  jade: '#2f6b5a', jadeHi: '#4e9c84',
  shade: 'rgba(21,18,15,0.55)',
};

const NEO_F = {
  song: '"Neo Song", "Songti SC", "Hiragino Mincho ProN", "Noto Serif JP", Georgia, serif',
  cond: '"Neo Cond", "Avenir Next Condensed", "Arial Narrow", "Roboto Condensed", sans-serif',
  body: '"Neo Body", "Avenir Next", "Segoe UI", system-ui, sans-serif',
  brush: '"Neo Brush", "Kaiti SC", "STKaiti", "KaiTi", "Hiragino Mincho ProN", "Noto Serif CJK SC", serif',
};

const NEO_FONT_FILES = [
  ['Neo Song', 'neo-song-900.woff2', '900'],
  ['Neo Cond', 'neo-cond-600.woff2', '600'],
  ['Neo Cond', 'neo-cond-700.woff2', '700'],
  ['Neo Cond', 'neo-cond-800.woff2', '800'],
  ['Neo Body', 'neo-body-500.woff2', '500'],
  ['Neo Body', 'neo-body-600.woff2', '600'],
  ['Neo Brush', 'neo-brush.woff2', '400'],
];
const NEO_FONT_DIR = 'assets/fonts/';
const NEO_SEAL_CACHE_MAX = 160;
const NEO_MEASURE_CACHE_MAX = 3000;

const NEO = {
  C: NEO_C,
  F: NEO_F,
  ready: false,   // fontes do tema carregadas (o cache de selos depende disso)
  started: false,
  sheets: new Map(),
  tile: null,
  seals: new Map(),
  widths: new Map(),

  loadFonts() {
    if (this.started || typeof FontFace === 'undefined' || typeof document === 'undefined' || !document.fonts) return;
    this.started = true;
    const loads = NEO_FONT_FILES.map(([family, file, weight]) => {
      const face = new FontFace(family, `url("${NEO_FONT_DIR}${file}") format("woff2")`, { weight, style: 'normal', display: 'swap' });
      document.fonts.add(face);
      // cada fonte que chega invalida as larguras medidas com a de reserva (e os selos, se for a de pincel)
      return face.load().then(() => { this.widths.clear(); if (family === 'Neo Brush') this.seals.clear(); }).catch(err => {
        // sem a fonte o tema cai na pilha de reserva do sistema (Songti, Avenir Next Condensed, Kaiti)
        console.warn(`[tema] fonte ${file} não carregou:`, err && err.message ? err.message : err);
      });
    });
    Promise.all(loads).then(() => { this.ready = true; this.seals.clear(); });
  },

  // gerador determinístico (mesmo traço a cada quadro, sem mutação global)
  rng(seed) {
    let s = (seed * 2654435761) >>> 0 || 1;
    return () => { s = (Math.imul(s ^ (s >>> 15), 2246822507) + 0x9e3779b9) >>> 0; return s / 4294967296; };
  },

  font(fam, weight, size) {
    return `${weight || ''} ${Math.max(1, Math.round(size))}px ${NEO_F[fam] || fam}`;
  },

  // texto com família do tema, espaçamento entre letras (quando o navegador suporta) e ajuste de largura
  text(ctx, str, x, y, size, color, o = {}) {
    const fam = o.fam || 'cond';
    const weight = o.weight || (fam === 'cond' ? '700' : fam === 'body' ? '500' : fam === 'song' ? '900' : '400');
    // nunca usa a largura máxima do fillText: no canvas principal do WebKit (Safari) o texto comprimido
    // por ela some. Reduz o corpo (inteiro, com folga) até caber; no limite, estreita com uma escala horizontal.
    let s = size, squash = 1;
    if (o.maxW) {
      const w = this.measure(ctx, str, size, fam, weight, o.track || 0);
      if (w > o.maxW) {
        const fit = Math.floor(size * (o.maxW / w) * 0.97);
        if (o.shrink !== false && fit >= size * 0.62) s = fit;
        else {
          s = o.shrink === false ? size : size * 0.62;
          squash = Math.min(1, o.maxW / Math.max(1, this.measure(ctx, str, s, fam, weight, 0)));
        }
      }
    }
    const condense = squash < 1;
    ctx.font = this.font(fam, weight, s);
    const hasTrack = 'letterSpacing' in ctx;
    if (hasTrack) ctx.letterSpacing = o.track && !condense ? `${(o.track * s).toFixed(2)}px` : '0px';
    ctx.textAlign = o.align || 'left';
    ctx.textBaseline = o.base || 'middle';
    let tx = x;
    if (condense) { ctx.save(); ctx.translate(x, y); ctx.scale(squash, 1); tx = 0; y = 0; }
    if (o.halo) {
      ctx.lineJoin = 'round';
      ctx.lineWidth = o.haloW || s * 0.22;
      ctx.strokeStyle = o.halo;
      ctx.strokeText(str, tx, y);
    }
    ctx.fillStyle = color;
    ctx.fillText(str, tx, y);
    if (condense) ctx.restore();
    if (hasTrack) ctx.letterSpacing = '0px';
    return s;
  },

  // quebra em linhas (fonte já definida no contexto) e, se passar de maxLines, corta na palavra com reticências
  clampLines(ctx, str, maxW, maxLines) {
    const all = UI.wrap(ctx, str, maxW), lines = all.slice(0, maxLines);
    if (all.length > maxLines && lines.length) {
      const words = lines[lines.length - 1].split(' ');
      while (words.length > 1 && ctx.measureText(`${words.join(' ')}…`).width > maxW) words.pop();
      lines[lines.length - 1] = `${words.join(' ').replace(/[,;:.]$/, '')}…`;
    }
    return lines;
  },

  // largura do texto, guardada em cache (medir texto a cada quadro pesa no WebKit/Safari)
  measure(ctx, str, size, fam = 'cond', weight = '700', track = 0) {
    const key = `${fam}|${weight}|${Math.round(size * 4)}|${track}|${this.ready ? 1 : 0}|${str}`;
    const hit = this.widths.get(key);
    if (hit !== undefined) return hit;
    if (this.widths.size > NEO_MEASURE_CACHE_MAX) this.widths.clear();
    const w = this.measureRaw(ctx, str, size, fam, weight, track);
    this.widths.set(key, w);
    return w;
  },

  measureRaw(ctx, str, size, fam, weight, track) {
    ctx.font = this.font(fam, weight, size);
    const hasTrack = 'letterSpacing' in ctx;
    if (hasTrack) ctx.letterSpacing = `${(track * size).toFixed(2)}px`;
    const w = ctx.measureText(str).width;
    if (hasTrack) ctx.letterSpacing = '0px';
    return w;
  },

  roundRect(ctx, x, y, w, h, r) {
    const k = Math.max(0, Math.min(r, w / 2, h / 2));
    ctx.beginPath();
    ctx.moveTo(x + k, y);
    ctx.lineTo(x + w - k, y); ctx.quadraticCurveTo(x + w, y, x + w, y + k);
    ctx.lineTo(x + w, y + h - k); ctx.quadraticCurveTo(x + w, y + h, x + w - k, y + h);
    ctx.lineTo(x + k, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - k);
    ctx.lineTo(x, y + k); ctx.quadraticCurveTo(x, y, x + k, y);
    ctx.closePath();
  },

  // ---------- papel ----------
  // ladrilho de fibra e grão pintado uma vez (256 px) e repetido como padrão
  paperTile() {
    if (this.tile || typeof document === 'undefined') return this.tile;
    const N = 256, c = document.createElement('canvas');
    c.width = N; c.height = N;
    const g = c.getContext('2d');
    g.fillStyle = NEO_C.paper; g.fillRect(0, 0, N, N);
    const img = g.getImageData(0, 0, N, N), d = img.data, r = this.rng(7);
    for (let i = 0; i < d.length; i += 4) {
      const n = (r() - 0.5) * 14;
      d[i] += n; d[i + 1] += n * 0.95; d[i + 2] += n * 0.8;
    }
    g.putImageData(img, 0, 0);
    // fibras curtas de arroz, claras e escuras
    for (let k = 0; k < 170; k++) {
      const x = r() * N, y = r() * N, len = 6 + r() * 22, a = r() * Math.PI;
      g.strokeStyle = r() < 0.55 ? 'rgba(120,100,70,0.16)' : 'rgba(255,252,240,0.5)';
      g.lineWidth = 0.6 + r() * 0.8;
      g.beginPath(); g.moveTo(x, y);
      g.quadraticCurveTo(x + Math.cos(a) * len * 0.5 + (r() - 0.5) * 4, y + Math.sin(a) * len * 0.5 + (r() - 0.5) * 4, x + Math.cos(a) * len, y + Math.sin(a) * len);
      g.stroke();
    }
    this.tile = c;
    return c;
  },

  // folha inteira (fibra + manchas + montanhas de aguada) em resolução CSS, refeita só quando a janela muda
  paperSheet(W, H, o = {}) {
    if (typeof document === 'undefined') return null;
    const scale = Math.min(1, 1600 / Math.max(W, H));
    const w = Math.max(2, Math.round(W * scale)), h = Math.max(2, Math.round(H * scale));
    // duas variantes (com e sem montanhas) convivem: as telas alternam entre elas
    const key = `${w}x${h}:${o.hills !== false}`;
    const hit = this.sheets.get(key);
    if (hit) return hit;
    if (this.sheets.size >= 2) this.sheets.clear();
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const g = c.getContext('2d');
    g.fillStyle = g.createPattern(this.paperTile(), 'repeat');
    g.fillRect(0, 0, w, h);
    const r = this.rng(11);
    for (let k = 0; k < 7; k++) {
      const x = r() * w, y = r() * h, rad = (0.08 + r() * 0.22) * Math.max(w, h);
      const rg = g.createRadialGradient(x, y, 0, x, y, rad);
      rg.addColorStop(0, `rgba(150,125,85,${0.025 + r() * 0.035})`);
      rg.addColorStop(1, 'rgba(150,125,85,0)');
      g.fillStyle = rg; g.fillRect(0, 0, w, h);
    }
    if (o.hills !== false) this.hills(g, w, h);
    // vinheta de borda de folha
    const vg = g.createRadialGradient(w * 0.5, h * 0.45, Math.min(w, h) * 0.35, w * 0.5, h * 0.5, Math.max(w, h) * 0.78);
    vg.addColorStop(0, 'rgba(90,70,40,0)');
    vg.addColorStop(1, 'rgba(90,70,40,0.16)');
    g.fillStyle = vg; g.fillRect(0, 0, w, h);
    this.sheets.set(key, c);
    return c;
  },

  // montanhas em aguada de nanquim no canto inferior direito (composição assimétrica)
  hills(g, w, h) {
    const r = this.rng(23);
    const layers = [[0.80, 0.07], [0.86, 0.10], [0.93, 0.14]];
    layers.forEach(([base, alpha], li) => {
      const y0 = h * base, x0 = w * (0.38 + li * 0.06);
      g.beginPath(); g.moveTo(x0, h);
      let x = x0;
      while (x < w + 40) {
        const peak = h * (0.10 + r() * 0.16) * (1 - li * 0.18), span = w * (0.06 + r() * 0.10);
        g.quadraticCurveTo(x + span * 0.35, y0 - peak, x + span * 0.55, y0 - peak * 0.82);
        g.quadraticCurveTo(x + span * 0.8, y0 - peak * 0.4, x + span, y0 - peak * 0.15);
        x += span;
      }
      g.lineTo(w + 40, h); g.closePath();
      const lg = g.createLinearGradient(0, y0 - h * 0.25, 0, h);
      lg.addColorStop(0, `rgba(21,18,15,${alpha})`);
      lg.addColorStop(0.6, `rgba(21,18,15,${alpha * 0.55})`);
      lg.addColorStop(1, 'rgba(21,18,15,0)');
      g.fillStyle = lg; g.fill();
    });
    // sol de cinábrio pálido atrás das montanhas
    g.globalAlpha = 0.10;
    g.fillStyle = NEO_C.cinnabar;
    g.beginPath(); g.arc(w * 0.83, h * 0.56, Math.min(w, h) * 0.13, 0, Math.PI * 2); g.fill();
    g.globalAlpha = 1;
  },

  paperBG(ctx, D, o = {}) {
    const sheet = this.paperSheet(D.W, D.H, o);
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (sheet) ctx.drawImage(sheet, 0, 0, D.W, D.H);
    else { ctx.fillStyle = NEO_C.paper; ctx.fillRect(0, 0, D.W, D.H); }
    ctx.restore();
  },

  // padrão de papel guardado por contexto (criar padrão a cada quadro pesa no Safari)
  paperPattern(ctx) {
    const tile = this.paperTile();
    if (!tile) return null;
    if (this.patCtx !== ctx || !this.pat) { this.pat = ctx.createPattern(tile, 'repeat'); this.patCtx = ctx; }
    return this.pat;
  },

  // retângulo de papel (cartões, painéis sobre a luta) com borda de nanquim opcional
  paperRect(ctx, x, y, w, h, o = {}) {
    const pat = this.paperPattern(ctx);
    ctx.save();
    if (o.shadow) { ctx.fillStyle = 'rgba(21,18,15,0.28)'; ctx.fillRect(x + o.shadow * 0.6, y + o.shadow, w, h); }
    if (pat && o.flat !== true) {
      ctx.fillStyle = pat;
      ctx.fillRect(x, y, w, h);
      if (o.tint) { ctx.fillStyle = o.tint; ctx.fillRect(x, y, w, h); }
    } else { ctx.fillStyle = o.fill || NEO_C.paperHi; ctx.fillRect(x, y, w, h); }
    if (o.border) { ctx.strokeStyle = o.border; ctx.lineWidth = o.lineW || 1.5; ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1); }
    ctx.restore();
  },

  // folha de papel com uma borda rasgada (direita ou de cima) por cima da luta ao vivo
  tornSheet(ctx, x, y, w, h, edge = 'right', seed = 13) {
    const r = this.rng(seed), tile = this.paperTile(), n = 34, amp = Math.min(w, h) * 0.018 + 6;
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, j = (r() - 0.5) * amp + Math.sin(t * 9 + seed) * amp * 0.35;
      pts.push(edge === 'right' ? [x + w + j, y + h * t] : [x + w * (1 - t), y + j]);
    }
    const path = () => {
      ctx.beginPath();
      if (edge === 'right') {
        ctx.moveTo(x, y);
        for (const [px, py] of pts) ctx.lineTo(px, py);
        ctx.lineTo(x, y + h);
      } else {
        ctx.moveTo(x + w, y + h);
        ctx.lineTo(x + w, pts[0][1]);
        for (const [px, py] of pts) ctx.lineTo(px, py);
        ctx.lineTo(x, y + h);
      }
      ctx.closePath();
    };
    ctx.save();
    ctx.translate(edge === 'right' ? amp * 0.6 : 0, edge === 'right' ? 0 : -amp * 0.4);
    path(); ctx.fillStyle = 'rgba(21,18,15,0.35)'; ctx.fill();
    ctx.restore();
    ctx.save();
    path();
    ctx.fillStyle = (tile && this.paperPattern(ctx)) || NEO_C.paper;
    ctx.fill();
    ctx.lineWidth = Math.max(1, amp * 0.12);
    ctx.strokeStyle = 'rgba(120,100,70,0.45)';
    ctx.stroke();
    ctx.restore();
  },

  // ---------- pincel ----------
  // pincelada horizontal: cabeça cega, corpo com leve ondulação e cauda seca em cerdas (飞白)
  brush(ctx, x, y, w, h, color, o = {}) {
    const r = this.rng(o.seed || 1), segs = Math.max(5, Math.min(18, Math.round(w / Math.max(4, h * 0.7))));
    const wob = h * (o.wobble ?? 0.07), tailAt = o.tail ?? 0.74;
    ctx.save();
    ctx.fillStyle = color;
    if (o.alpha !== undefined) ctx.globalAlpha *= o.alpha;
    const bodyW = w * tailAt;
    ctx.beginPath();
    ctx.moveTo(x + h * 0.16, y + h * 0.08);
    for (let i = 1; i <= segs; i++) ctx.lineTo(x + (bodyW * i) / segs, y + (r() - 0.5) * wob + h * 0.02 * (i / segs));
    ctx.lineTo(x + bodyW, y + h - (r() - 0.5) * wob);
    for (let i = segs - 1; i >= 0; i--) ctx.lineTo(x + (bodyW * i) / segs, y + h - (r() - 0.5) * wob - h * 0.03 * (i / segs));
    ctx.quadraticCurveTo(x - h * 0.08, y + h * 0.55, x + h * 0.16, y + h * 0.08);
    ctx.fill();
    // cerdas da cauda: faixas de comprimentos diferentes com frestas finas
    const bands = o.bands || 5, bh = h / bands;
    for (let b = 0; b < bands; b++) {
      const len = w * (1 - tailAt) * (0.55 + r() * 0.5) + (b === 1 || b === 2 ? w * 0.03 : 0);
      const top = y + b * bh + bh * 0.1, bot = y + (b + 1) * bh - bh * 0.12;
      const x0 = x + bodyW - h * 0.05, x1 = x0 + len;
      ctx.beginPath();
      ctx.moveTo(x0, top);
      ctx.lineTo(x1 - bh * 0.4, top + (bot - top) * 0.2);
      ctx.lineTo(x1, (top + bot) / 2);
      ctx.lineTo(x1 - bh * 0.6, bot);
      ctx.lineTo(x0, bot);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  },

  // traço vertical de pincel (filete lateral do dossiê e divisórias)
  brushV(ctx, x, y, w, h, color, seed = 3) {
    const r = this.rng(seed), n = Math.max(6, Math.round(h / Math.max(6, w * 3)));
    ctx.save();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x, y + w * 0.6);
    for (let i = 1; i <= n; i++) ctx.lineTo(x + (r() - 0.5) * w * 0.25, y + (h * i) / n);
    ctx.lineTo(x + w * 0.55, y + h + w * 0.8);
    for (let i = n; i >= 0; i--) ctx.lineTo(x + w * (1 - 0.35 * (i / n)) + (r() - 0.5) * w * 0.25, y + (h * i) / n);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  },

  // círculo zen (ensō) em traço de pincel, aberto
  enso(ctx, cx, cy, rad, color, width, o = {}) {
    const a0 = o.a0 ?? -1.25, sweep = o.sweep ?? 5.6, steps = 42, r = this.rng(o.seed || 5);
    ctx.save();
    ctx.fillStyle = color;
    if (o.alpha !== undefined) ctx.globalAlpha *= o.alpha;
    ctx.beginPath();
    for (let i = 0; i <= steps; i++) {
      const t = i / steps, a = a0 + sweep * t, wv = width * (0.35 + 0.65 * Math.sin(Math.PI * Math.min(1, t * 1.15)));
      const rr = rad + wv * 0.5 + (r() - 0.5) * width * 0.08;
      if (i === 0) ctx.moveTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); else ctx.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr);
    }
    for (let i = steps; i >= 0; i--) {
      const t = i / steps, a = a0 + sweep * t, wv = width * (0.35 + 0.65 * Math.sin(Math.PI * Math.min(1, t * 1.15)));
      const rr = rad - wv * 0.5;
      ctx.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  },

  // barra de atributo/medidor em traço seco (fundo de tinta clara, valor em tinta cheia)
  meter(ctx, x, y, w, h, v, color = NEO_C.ink, track = 'rgba(21,18,15,0.14)', seed = 9) {
    const val = Math.max(0, Math.min(1, v));
    ctx.save();
    ctx.fillStyle = track;
    ctx.fillRect(x, y + h * 0.18, w, h * 0.64);
    if (val > 0.005) this.brush(ctx, x, y, Math.max(h, w * val), h, color, { seed, tail: 0.86, bands: 3, wobble: 0.05 });
    ctx.restore();
  },

  // ---------- selo ----------
  // selo de cinábrio (朱印) em cache: quadrado de cantos gastos, filete interno e caracteres em pincel
  // o.scale amplia o selo já pintado (animações de carimbo não criam um selo novo por quadro)
  seal(ctx, cx, cy, size, text, o = {}) {
    if (!(size >= 2)) return;
    const dpr = 1;
    const key = `${text}|${Math.round(size)}|${o.fill || ''}|${o.ink || ''}|${o.style || 'bai'}|${o.round ? 1 : 0}|${this.ready ? 1 : 0}`;
    let c = this.seals.get(key);
    if (!c && typeof document !== 'undefined') {
      if (this.seals.size > NEO_SEAL_CACHE_MAX) this.seals.clear();
      c = this.paintSeal(Math.round(size * dpr), text, o);
      this.seals.set(key, c);
    }
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(o.rot ?? -0.05);
    if (o.alpha !== undefined) ctx.globalAlpha *= o.alpha;
    const k = o.scale || 1;
    if (c) ctx.drawImage(c, (-c.width / 2) * k, (-c.height / 2) * k, c.width * k, c.height * k);
    ctx.restore();
  },

  paintSeal(S, text, o) {
    const pad = Math.ceil(S * 0.08), c = document.createElement('canvas');
    c.width = S + pad * 2; c.height = S + pad * 2;
    const g = c.getContext('2d'), fill = o.fill || NEO_C.cinnabar, ink = o.ink || NEO_C.paperHi;
    const zhu = o.style === 'zhu'; // 朱文: letra vermelha sobre papel, só a moldura em tinta
    const x = pad, y = pad, r = this.rng(text.length * 31 + S);
    if (o.round) { g.beginPath(); g.arc(x + S / 2, y + S / 2, S / 2, 0, Math.PI * 2); }
    else this.roundRect(g, x, y, S, S, S * 0.07);
    if (zhu) { g.lineWidth = S * 0.075; g.strokeStyle = fill; g.stroke(); } else { g.fillStyle = fill; g.fill(); }
    // filete interno
    const ins = S * 0.11;
    g.lineWidth = Math.max(1, S * 0.03);
    g.strokeStyle = zhu ? fill : ink;
    if (o.round) { g.beginPath(); g.arc(x + S / 2, y + S / 2, S / 2 - ins, 0, Math.PI * 2); g.stroke(); }
    else g.strokeRect(x + ins, y + ins, S - ins * 2, S - ins * 2);
    // caracteres: 1 grande; 2 em coluna; 3–4 em grade 2×2 (leitura vertical, direita→esquerda)
    const chars = [...text];
    g.fillStyle = zhu ? fill : ink;
    g.textAlign = 'center'; g.textBaseline = 'middle';
    const inner = S - ins * 2.6;
    if (chars.length === 1) {
      g.font = this.font('brush', '400', inner * 0.92);
      g.fillText(chars[0], x + S / 2, y + S / 2 + S * 0.03);
    } else if (chars.length === 2) {
      g.font = this.font('brush', '400', inner * 0.5);
      chars.forEach((ch, i) => g.fillText(ch, x + S / 2, y + S / 2 + (i - 0.5) * inner * 0.5));
    } else {
      g.font = this.font('brush', '400', inner * 0.46);
      const pos = [[0.75, 0.27], [0.75, 0.73], [0.25, 0.27], [0.25, 0.73]];
      chars.slice(0, 4).forEach((ch, i) => g.fillText(ch, x + ins * 1.3 + inner * pos[i][0], y + ins * 1.3 + inner * pos[i][1] + S * 0.02));
    }
    // erosão: falhas de papel na tinta
    g.globalCompositeOperation = 'destination-out';
    for (let k = 0; k < Math.round(18 + S * 0.25); k++) {
      const edge = r() < 0.6, px = edge ? (r() < 0.5 ? x + r() * S * 0.12 : x + S - r() * S * 0.12) : x + r() * S;
      const py = edge ? y + r() * S : (r() < 0.5 ? y + r() * S * 0.1 : y + S - r() * S * 0.1);
      g.globalAlpha = 0.35 + r() * 0.55;
      g.beginPath(); g.arc(edge && r() < 0.5 ? px : x + r() * S, py, Math.max(0.6, S * (0.006 + r() * 0.014)), 0, Math.PI * 2); g.fill();
    }
    g.globalCompositeOperation = 'source-over';
    g.globalAlpha = 1;
    return c;
  },

  // ---------- teclas e rodapé ----------
  key(ctx, label, x, y, h, o = {}) {
    const fs = h * 0.62;
    const w = o.w || Math.max(h * 1.05, this.measure(ctx, label, fs, 'cond', '700', 0.02) + h * 0.62);
    ctx.save();
    this.roundRect(ctx, x, y, w, h, Math.min(4, h * 0.2));
    ctx.fillStyle = o.bg || NEO_C.ink; ctx.fill();
    if (o.border) { ctx.strokeStyle = o.border; ctx.lineWidth = Math.max(1, h * 0.06); ctx.stroke(); }
    this.text(ctx, label, x + w / 2, y + h * 0.53, fs, o.fg || NEO_C.onInk, { fam: 'cond', weight: '700', align: 'center', track: 0.02 });
    ctx.restore();
    return w;
  },

  // rótulos de atalho conforme o último dispositivo (teclado ou controle)
  padMode() { return typeof Input !== 'undefined' && Input.lastDevice === 'pad'; },
  // família do controle em uso; testa Xbox antes de PlayStation porque o id do controle Xbox
  // também contém "Wireless Controller" (o padKind do motor confunde os dois)
  padFamily() {
    let p = typeof Input !== 'undefined' ? Input.lastPad : null;
    if (!p && typeof navigator !== 'undefined' && navigator.getGamepads) {
      try { p = [...(navigator.getGamepads() || [])].find(Boolean); } catch (err) { p = null; }
    }
    const id = (p && p.id) || '';
    if (/045e|xbox|xinput/i.test(id)) return 'xbox';
    if (/054c|dualsense|dualshock|playstation|wireless controller/i.test(id)) return 'ps';
    return 'generic';
  },
  keyLabel(k) {
    if (!this.padMode()) return k.key;
    return (this.padFamily() === 'ps' ? k.ps : k.xbox) || k.pad || k.key;
  },

  // faixa de nanquim no pé da tela com teclas em papel; pares: { key, pad?, ps?, xbox?, label } ou [tecla, rótulo]
  footer(ctx, D, pairs, touchText) {
    const U = UI.U || UI.K, h = D.portrait ? 36 * U : Math.max(32, 46 * UI.K), y = D.H - h;
    const fs = D.portrait ? 12.5 * U : Math.max(13, 20 * UI.K);
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = NEO_C.ink;
    ctx.fillRect(0, y, D.W, h);
    ctx.fillStyle = 'rgba(201,154,60,0.55)';
    ctx.fillRect(0, y, D.W, Math.max(1, 1.5 * U));
    if (typeof Touch !== 'undefined' && Touch.isTouchDevice() && touchText) {
      this.text(ctx, touchText, D.W / 2, y + h * 0.52, fs, NEO_C.onInk, { fam: 'body', weight: '600', align: 'center', maxW: D.W * 0.92 });
      ctx.restore();
      return;
    }
    const items = pairs.map(p => (Array.isArray(p) ? { key: p[0], label: p[1] } : p)).map(p => ({ k: this.keyLabel(p), label: p.label }));
    const kh = fs * 1.32, gap = fs * 1.5, inner = fs * 0.45;
    const widths = items.map(it => ({ ...it, kw: Math.max(kh * 1.05, this.measure(ctx, it.k, kh * 0.62, 'cond', '700', 0.02) + kh * 0.62), lw: this.measure(ctx, it.label, fs, 'body', '600') }));
    const total = widths.reduce((a, it) => a + it.kw + inner + it.lw, 0) + gap * Math.max(0, widths.length - 1);
    let x = (D.W - Math.min(total, D.W * 0.96)) / 2;
    const k = total > D.W * 0.96 ? (D.W * 0.96) / total : 1;
    const cy = y + h * 0.52;
    for (const it of widths) {
      this.key(ctx, it.k, x, cy - kh / 2, kh, { bg: NEO_C.paper, fg: NEO_C.ink, w: it.kw });
      this.text(ctx, it.label, x + it.kw + inner, cy, fs * k, NEO_C.onInk, { fam: 'body', weight: '600' });
      x += (it.kw + inner + it.lw) * k + gap * k;
    }
    ctx.restore();
  },
};

NEO.loadFonts();
