// Kit da interface 4.5 (Edição Crisol): painéis chanfrados de laca e ouro, teclas desenhadas,
// barras segmentadas, chaves pílula, menu com mola suave e hover de mouse, e opções salvas.
'use strict';

const Settings = {
  data: { music: 'auto', musicVol: 0.55, sfxVol: 1, ai: 'aggressive', level: AI_LEVEL_DEFAULT, shake: 1, fps: false, rumble: true, p1: 'ice', p2: 'storm', stage: 'temple' },
  load() {
    try {
      const raw = localStorage.getItem('tracos-de-furia');
      if (raw) Object.assign(this.data, JSON.parse(raw));
      this.data.level = aiLevelKey(this.data.level, AI_LEVEL_DEFAULT);
    } catch (err) { /* armazenamento indisponível: segue com o padrão */ }
    this.apply();
  },
  save() {
    try { localStorage.setItem('tracos-de-furia', JSON.stringify(this.data)); } catch (err) { /* ignora */ }
    this.apply();
  },
  apply() {
    Music.style = this.data.music;
    Input.rumbleOn = this.data.rumble !== false;
    Sound.vol.music = this.data.musicVol;
    Sound.vol.sfx = this.data.sfxVol;
    if (Sound.ready) { Sound.setVolume('music', this.data.musicVol); Sound.setVolume('sfx', this.data.sfxVol); }
    G.debug = !!this.data.fps || (typeof location !== 'undefined' && /[?&]debug/.test(location.search));
  },
};

const UI = {
  K: 1,
  U: 1, // px de canvas equivalente a ~1 px de layout base (corrige DPR=2 no retrato)
  rects: [],
  hovers: [],
  mouse: { x: -1, y: -1, moved: false, active: false },

  scale(V) {
    this.K = Math.min(V.h / 1080, V.w / 1500);
    this.U = typeof Display !== 'undefined' && Display.portrait ? Display.W / 390 : this.K;
    return this.K;
  },

  beginFrame() {
    this.rects = [];
    this.hovers = [];
    if (typeof Display !== 'undefined' && Display.view) this.scale(Display.view);
  },

  finishFrame() {
    if (!this.mouse.moved) return;
    this.mouse.moved = false;
    const mx = this.mouse.x, my = this.mouse.y;
    for (let i = this.hovers.length - 1; i >= 0; i--) {
      const r = this.hovers[i];
      if (mx >= r.x && mx <= r.x + r.w && my >= r.y && my <= r.y + r.h) { r.fn(); break; }
    }
  },

  over(x, y, w, h) {
    return this.mouse.active && this.mouse.x >= x && this.mouse.x <= x + w && this.mouse.y >= y && this.mouse.y <= y + h;
  },

  hover(x, y, w, h, fn) { this.hovers.push({ x, y, w, h, fn }); },

  // caminho de retângulo chanfrado nos cantos opostos (identidade de lâmina/forja)
  chamfer(ctx, x, y, w, h, cut = 8) {
    const c = Math.min(cut, w * 0.25, h * 0.45);
    ctx.beginPath();
    ctx.moveTo(x + c, y);
    ctx.lineTo(x + w, y);
    ctx.lineTo(x + w, y + h - c);
    ctx.lineTo(x + w - c, y + h);
    ctx.lineTo(x, y + h);
    ctx.lineTo(x, y + c);
    ctx.closePath();
  },

  // painel chanfrado de laca escura com borda metálica e filete de destaque opcional
  panel(ctx, x, y, w, h, o = {}) {
    const cut = o.cut ?? Math.max(6, Math.min(w, h) * 0.045);
    ctx.save();
    if (o.shadow !== false) {
      ctx.fillStyle = 'rgba(0,0,0,0.42)';
      this.chamfer(ctx, x + 3, y + 5, w, h, cut);
      ctx.fill();
    }
    this.chamfer(ctx, x, y, w, h, cut);
    if (o.fill) {
      ctx.fillStyle = o.fill;
    } else {
      const g = ctx.createLinearGradient(x, y, x, y + h);
      g.addColorStop(0, 'rgba(24,22,34,0.94)');
      g.addColorStop(1, 'rgba(13,12,20,0.96)');
      ctx.fillStyle = g;
    }
    ctx.fill();
    if (o.accent) {
      ctx.save();
      ctx.clip();
      ctx.fillStyle = o.accent;
      if (o.sideBar) ctx.fillRect(x, y, Math.max(3, o.barW || 5), h);
      else ctx.fillRect(x, y, w, Math.max(3, o.barW || 4));
      ctx.restore();
      this.chamfer(ctx, x, y, w, h, cut);
    }
    ctx.lineWidth = o.lineW || Math.max(1, 1.4 * this.U);
    ctx.strokeStyle = o.border || 'rgba(242,184,75,0.26)';
    ctx.stroke();
    ctx.restore();
  },

  // pincelada inclinada (faixa de nanquim)
  stroke(ctx, x, y, w, h, color, slant = 0.25, rough = 0) {
    const s = h * slant;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x + s, y + (rough ? rough * 0.4 : 0));
    ctx.lineTo(x + w, y);
    ctx.lineTo(x + w - s, y + h - (rough ? rough * 0.3 : 0));
    ctx.lineTo(x, y + h);
    ctx.closePath();
    ctx.fill();
  },

  text(ctx, str, x, y, size, color, o = {}) {
    ctx.font = `${o.weight || ''} ${Math.max(1, Math.round(size))}px ${o.font || FONT_DISPLAY}`;
    ctx.textAlign = o.align || 'left';
    ctx.textBaseline = o.base || 'middle';
    if (o.stroke) {
      ctx.lineJoin = 'round';
      ctx.lineWidth = o.strokeW || size * 0.14;
      ctx.strokeStyle = o.stroke;
      if (o.maxW) ctx.strokeText(str, x, y, o.maxW); else ctx.strokeText(str, x, y);
    }
    ctx.fillStyle = color;
    if (o.maxW) ctx.fillText(str, x, y, o.maxW); else ctx.fillText(str, x, y);
  },

  // título monumental com pincelada chanfrada e filete dourado de forja
  title(ctx, str, x, y, size, accent = '#d42a3a') {
    const maxSpan = typeof Display !== 'undefined' && Display.W ? Display.W * 0.88 : 9999;
    ctx.font = `${Math.round(size)}px ${FONT_DISPLAY}`;
    const rawW = ctx.measureText(str).width || 1;
    const fit = Math.min(1, maxSpan / (rawW + size * 0.8));
    const s = size * fit, w = rawW * fit;
    this.stroke(ctx, x - w / 2 - s * 0.44 + 3, y - s * 0.30 + 4, w + s * 0.88, s * 0.64, 'rgba(8,8,12,0.72)', 0.38);
    this.stroke(ctx, x - w / 2 - s * 0.44, y - s * 0.32, w + s * 0.88, s * 0.62, accent, 0.38);
    this.stroke(ctx, x - w / 2 - s * 0.22, y + s * 0.28, w * 0.72, Math.max(2, s * 0.075), '#f2b84b', 0.5);
    this.text(ctx, str, x, y, s, '#ffffff', { align: 'center', stroke: INK, strokeW: s * 0.11 });
  },

  // etiqueta chanfrada compacta; devolve a largura ocupada
  pill(ctx, label, x, y, h, bg, fg = '#ffffff', o = {}) {
    const fs = h * (o.fontK || 0.58);
    ctx.font = `${o.weight || '700'} ${Math.max(1, Math.round(fs))}px ${o.font || FONT_UI}`;
    const padX = o.padX ?? h * 0.48;
    const w = o.w || Math.ceil(ctx.measureText(label).width + padX * 2);
    ctx.save();
    this.chamfer(ctx, x, y, w, h, Math.min(6, h * 0.28));
    ctx.fillStyle = bg;
    ctx.fill();
    if (o.border) { ctx.strokeStyle = o.border; ctx.lineWidth = Math.max(1, 1.2 * this.U); ctx.stroke(); }
    this.text(ctx, label, x + w / 2, y + h * 0.53, fs, fg, { align: 'center', font: o.font || FONT_UI, weight: o.weight || '700', maxW: w - 6 });
    ctx.restore();
    return w;
  },

  // tecla desenhada estilo keycap físico; devolve a largura
  keycap(ctx, label, x, y, h, o = {}) {
    const fs = h * 0.56;
    ctx.font = `800 ${Math.max(1, Math.round(fs))}px ${FONT_UI}`;
    const w = o.w || Math.max(h * 1.05, Math.ceil(ctx.measureText(label).width + h * 0.62));
    const r = Math.min(5, h * 0.22);
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    this.chamfer(ctx, x, y + Math.max(1.5, h * 0.1), w, h, r);
    ctx.fill();
    ctx.fillStyle = o.bg || '#252434';
    this.chamfer(ctx, x, y, w, h - Math.max(1, h * 0.06), r);
    ctx.fill();
    ctx.strokeStyle = o.border || 'rgba(242,184,75,0.48)';
    ctx.lineWidth = Math.max(1, 1.1 * this.U);
    ctx.stroke();
    this.text(ctx, label, x + w / 2, y + h * 0.49, fs, o.fg || '#ffe8ad', { align: 'center', font: FONT_UI, weight: '800' });
    ctx.restore();
    return w;
  },

  // barra segmentada oblíqua para volumes, atributos e medidores da IA
  segmentedBar(ctx, x, y, w, h, v, color = '#ff6229', segs = 10) {
    const val = clamp(v, 0, 1);
    const gap = Math.max(2, w * 0.018);
    const sw = (w - gap * (segs - 1)) / segs;
    const lit = val * segs;
    ctx.save();
    for (let i = 0; i < segs; i++) {
      const sx = x + i * (sw + gap);
      const frac = clamp(lit - i, 0, 1);
      this.stroke(ctx, sx, y, sw, h, 'rgba(255,255,255,0.11)', 0.22);
      if (frac > 0.01) {
        this.stroke(ctx, sx, y, sw * frac, h, i === Math.floor(lit) && frac < 1 ? '#ffe294' : color, 0.22);
      }
    }
    ctx.restore();
  },

  // chave pílula ligada/desligada para opções booleanas
  togglePill(ctx, x, y, w, h, on, textOn = 'SIM', textOff = 'NÃO', accent = '#ff6229') {
    const cut = Math.min(7, h * 0.32);
    ctx.save();
    this.chamfer(ctx, x, y, w, h, cut);
    ctx.fillStyle = on ? accent : 'rgba(28,27,38,0.95)';
    ctx.fill();
    ctx.strokeStyle = on ? '#ffe294' : 'rgba(255,255,255,0.22)';
    ctx.lineWidth = Math.max(1, 1.3 * this.U);
    ctx.stroke();
    const kw = h * 0.72, pad = h * 0.14;
    const kx = on ? x + w - kw - pad : x + pad;
    this.chamfer(ctx, kx, y + pad, kw, h - pad * 2, Math.min(4, cut * 0.7));
    ctx.fillStyle = on ? '#ffffff' : 'rgba(180,178,194,0.55)';
    ctx.fill();
    const tx = on ? x + (w - kw - pad) * 0.52 : x + kw + pad + (w - kw - pad) * 0.48;
    this.text(ctx, on ? textOn : textOff, tx, y + h * 0.53, h * 0.48, on ? '#ffffff' : '#b8b6c6', { align: 'center', font: FONT_UI, weight: '800' });
    ctx.restore();
  },

  hit(x, y, w, h, fn) { this.rects.push({ x, y, w, h, fn }); },

  // quebra o texto em linhas que cabem na largura (usa a fonte já definida no contexto)
  wrap(ctx, str, maxW) {
    const out = [];
    let line = '';
    for (const word of String(str || '').split(/\s+/)) {
      if (!word) continue;
      const test = line ? `${line} ${word}` : word;
      if (line && ctx.measureText(test).width > maxW) { out.push(line); line = word; } else line = test;
    }
    if (line) out.push(line);
    return out;
  },

  // botão chanfrado com borda metálica, realce de hover e área de toque
  button(ctx, label, x, y, w, h, color, fn, o = {}) {
    const hov = this.over(x, y, w, h);
    const cut = Math.min(8, h * 0.28);
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.38)';
    this.chamfer(ctx, x + 2, y + 3, w, h, cut);
    ctx.fill();
    this.chamfer(ctx, x, y, w, h, cut);
    ctx.fillStyle = color;
    ctx.fill();
    if (hov) { ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fill(); }
    ctx.strokeStyle = hov ? '#ffe294' : (o.border || 'rgba(242,184,75,0.42)');
    ctx.lineWidth = Math.max(1, (hov ? 1.8 : 1.2) * this.U);
    ctx.stroke();
    let fg = o.ink;
    if (!fg && typeof color === 'string' && /^#[0-9a-f]{6}$/i.test(color)) {
      const r = parseInt(color.slice(1, 3), 16), g = parseInt(color.slice(3, 5), 16), b = parseInt(color.slice(5, 7), 16);
      fg = (0.299 * r + 0.587 * g + 0.114 * b) > 175 ? '#121118' : '#ffffff';
    }
    this.text(ctx, label, x + w / 2, y + h * 0.53, h * (o.size || 0.48), fg || '#ffffff', {
      align: 'center', font: o.font || FONT_DISPLAY, weight: o.weight || '', maxW: w - 10,
      stroke: (fg || '#ffffff') === '#ffffff' ? 'rgba(12,12,18,0.65)' : undefined, strokeW: h * 0.06,
    });
    ctx.restore();
    this.hit(x, y, w, h, fn);
  },

  handleTaps(taps) {
    let used = false;
    for (const t of taps) {
      if (t.type !== 'up') continue;
      for (let i = this.rects.length - 1; i >= 0; i--) {
        const r = this.rects[i];
        if (t.x >= r.x && t.x <= r.x + r.w && t.y >= r.y && t.y <= r.y + r.h) { r.fn(); used = true; break; }
      }
    }
    return used;
  },
};

if (typeof addEventListener === 'function') {
  addEventListener('pointermove', e => {
    if (e.pointerType === 'touch') return;
    const cv = typeof Display !== 'undefined' && Display.canvas;
    if (!cv || !cv.getBoundingClientRect) return;
    const r = cv.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const nx = (e.clientX - r.left) * (cv.width / r.width);
    const ny = (e.clientY - r.top) * (cv.height / r.height);
    if (Math.hypot(nx - UI.mouse.x, ny - UI.mouse.y) > 1.5) UI.mouse.moved = true;
    UI.mouse.x = nx; UI.mouse.y = ny; UI.mouse.active = true;
  }, { passive: true });
}

// menu vertical com cursor em mola suave, hover de mouse, barras segmentadas e chaves pílula
class Menu {
  constructor(items, o = {}) {
    this.items = items;
    this.sel = 0;
    this.selY = 0;
    this.o = o;
    this.t = 0;
  }

  update(nav, dt) {
    this.t += dt;
    const it = this.items;
    if (nav.up) { this.sel = (this.sel + it.length - 1) % it.length; Sound.sfx('uiMove', 1); }
    if (nav.down) { this.sel = (this.sel + 1) % it.length; Sound.sfx('uiMove', 1); }
    const cur = it[this.sel];
    if ((nav.left || nav.right) && cur.change) { cur.change(nav.right ? 1 : -1); Sound.sfx('uiMove', 1); }
    if (nav.ok && (cur.action || cur.change)) {
      Sound.sfx('uiOk', 1);
      if (cur.action) cur.action(); else cur.change(1);
    }
    if (nav.back && this.o.back) { Sound.sfx('uiBack', 1); this.o.back(); }
    const k = 1 - Math.exp(-24 * Math.min(0.1, dt || 0.016));
    this.selY += (this.sel - this.selY) * k;
    if (Math.abs(this.sel - this.selY) < 0.005) this.selY = this.sel;
  }

  draw(ctx, x, y, w, ih, align = 'center') {
    const U = UI.U || UI.K, accent = this.o.accent || '#d42a3a';
    const step = ih * (this.o.step || 1.15);
    const xx0 = align === 'center' ? x - w / 2 : x;

    // cursor flutuante com mola suave por trás do item focado
    const cy = y + this.selY * step;
    const cut = Math.min(9, ih * 0.26);
    ctx.save();
    const cg = ctx.createLinearGradient(xx0, cy, xx0 + w, cy);
    cg.addColorStop(0, accent);
    cg.addColorStop(0.55, 'rgba(180,38,44,0.88)');
    cg.addColorStop(1, 'rgba(38,24,34,0.94)');
    UI.chamfer(ctx, xx0, cy, w, ih, cut);
    ctx.fillStyle = cg;
    ctx.fill();
    ctx.strokeStyle = '#ffe294';
    ctx.lineWidth = Math.max(1.5, 2 * U);
    ctx.stroke();
    // barra lateral incandescente
    ctx.fillStyle = '#ffe294';
    ctx.fillRect(xx0, cy + ih * 0.14, Math.max(4, 5 * U), ih * 0.72);
    ctx.restore();

    this.items.forEach((item, i) => {
      const sel = i === this.sel;
      const yy = y + i * step;
      const slide = sel ? Math.max(2, 4 * U) : 0;
      const xx = xx0;

      if (!sel) {
        ctx.save();
        UI.chamfer(ctx, xx, yy, w, ih, cut);
        ctx.fillStyle = item.hero ? 'rgba(36,24,28,0.92)' : 'rgba(18,17,26,0.84)';
        ctx.fill();
        ctx.strokeStyle = item.hero ? 'rgba(242,184,75,0.48)' : 'rgba(255,255,255,0.10)';
        ctx.lineWidth = Math.max(1, 1.1 * U);
        ctx.stroke();
        if (item.hero) {
          ctx.fillStyle = '#f2b84b';
          ctx.fillRect(xx, yy + ih * 0.16, Math.max(3, 4 * U), ih * 0.68);
        }
        ctx.restore();
      }

      this.drawItemContent(ctx, item, sel, xx + slide, yy, w - slide, ih, U);

      UI.hover(xx, yy, w, ih, () => {
        if (this.sel !== i) { this.sel = i; Sound.sfx('uiMove', 0.45); }
      });
      if (item.change && item.value && !item.action) {
        UI.hit(xx, yy, w * 0.68, ih, () => {
          if (this.sel === i) { item.change(-1); Sound.sfx('uiMove', 1); }
          else { this.sel = i; Sound.sfx('uiMove', 1); }
        });
        UI.hit(xx + w * 0.68, yy, w * 0.32, ih, () => {
          if (this.sel === i) { item.change(1); Sound.sfx('uiMove', 1); }
          else { this.sel = i; Sound.sfx('uiMove', 1); }
        });
      } else {
        UI.hit(xx, yy, w, ih, () => {
          if (this.sel === i) {
            if (item.action) { Sound.sfx('uiOk', 1); item.action(); }
            else if (item.change) { item.change(1); Sound.sfx('uiMove', 1); }
          } else { this.sel = i; Sound.sfx('uiMove', 1); }
        });
      }
    });
  }

  drawItemContent(ctx, item, sel, x, y, w, ih, U) {
    const pad = Math.max(10, ih * 0.34);
    const hasVal = !!item.value;
    const hasSub = !!item.sub;

    if (hasVal && !item.hero) {
      // layout dividido: rótulo à esquerda, controle visual à direita
      const lfs = Math.min(ih * 0.44, w * 0.048);
      UI.text(ctx, item.label, x + pad, y + (hasSub ? ih * 0.36 : ih * 0.52), lfs, sel ? '#ffffff' : '#e8e6f0', {
        font: FONT_DISPLAY, maxW: w * 0.52,
      });
      if (hasSub) {
        UI.text(ctx, item.sub, x + pad, y + ih * 0.76, ih * 0.25, sel ? '#ffe294' : '#9c9aac', { font: FONT_UI, weight: '600', maxW: w * 0.52 });
      }
      const rx = x + w - pad;
      if (item.meter) {
        const valStr = item.value();
        const tw = ih * 1.15, bw = Math.min(w * 0.26, ih * 3.4), bh = Math.max(6, ih * 0.26);
        UI.text(ctx, sel ? `${valStr} ▶` : valStr, rx, y + ih * 0.53, ih * 0.36, sel ? '#ffe294' : '#dedce8', { align: 'right', font: FONT_UI, weight: '800' });
        UI.segmentedBar(ctx, rx - tw - bw - 6 * U, y + (ih - bh) / 2, bw, bh, item.meter(), sel ? '#ffe294' : '#ff6229', 10);
      } else if (item.bool) {
        const on = !!item.bool(), txt = item.value();
        const pw = Math.min(w * 0.30, Math.max(ih * 2.35, txt.length * ih * 0.25 + ih * 0.9)), ph = ih * 0.58;
        UI.togglePill(ctx, rx - pw, y + (ih - ph) / 2, pw, ph, on, txt, txt, '#ff6229');
      } else {
        const vStr = item.value();
        const txt = sel && item.change ? `◀  ${vStr}  ▶` : vStr;
        UI.text(ctx, txt, rx, y + ih * 0.53, Math.min(ih * 0.38, w * 0.042), sel ? '#ffe294' : '#d8d6e4', {
          align: 'right', font: FONT_UI, weight: '700', maxW: w * 0.44,
        });
      }
      return;
    }

    // item de modo / ação (com suporte a ícone, subtítulo e pílula lateral opcional)
    let lx = x + pad;
    if (item.icon) {
      const is = ih * 0.44;
      UI.text(ctx, item.icon, lx + is * 0.45, y + ih * 0.52, is, sel ? '#ffe294' : (item.hero ? '#f2b84b' : '#ff7847'), {
        align: 'center', font: item.glyphFont ? GLYPH_FONT : FONT_UI, weight: '800',
      });
      lx += is * 1.28;
    }
    if (hasSub || item.hero) {
      const subText = item.value ? item.value() : item.sub;
      const bh = ih * 0.42;
      const badgeReserve = item.badge ? bh * 2.85 + 8 * U : 0;
      const textMaxW = Math.max(40, w - (lx - x) - pad - badgeReserve);
      UI.text(ctx, item.label, lx, y + ih * 0.36, ih * 0.42, '#ffffff', { maxW: textMaxW });
      if (subText) {
        UI.text(ctx, subText, lx, y + ih * 0.74, ih * 0.255, sel ? '#ffe8a3' : (item.hero ? '#f2b84b' : '#aba8ba'), {
          font: FONT_UI, weight: '700', maxW: textMaxW,
        });
      }
      if (item.badge) {
        UI.pill(ctx, item.badge, x + w - pad - bh * 2.7, y + (ih - bh) / 2, bh, sel ? 'rgba(14,12,20,0.65)' : 'rgba(242,184,75,0.18)', '#ffe294', { w: bh * 2.7, border: 'rgba(242,184,75,0.45)' });
      }
    } else if (this.o.textAlign === 'left') {
      UI.text(ctx, item.label, lx, y + ih * 0.53, ih * 0.5, sel ? '#ffffff' : '#e6e6ea', { maxW: w - (lx - x) - pad });
    } else {
      UI.text(ctx, item.label, x + w / 2, y + ih * 0.53, ih * 0.52, sel ? '#ffffff' : '#e6e6ea', { align: 'center', maxW: w - pad * 2 });
    }
  }
}

// escolha do nível: grade 3 × 3, do azul-frio ao rubro incandescente, com medidores táticos
const LEVEL_MENU_COLS = 3;
const LEVEL_MENU_BACK = 'rgba(12,12,18,0.96)';
const LEVEL_MENU_RAMP = ['#2f6f8f', '#2f7f7a', '#3f8a5a', '#7a8a35', '#a8862c', '#bd6a26', '#c74e26', '#cf3128', '#a3123a'];

class LevelMenu extends Menu {
  constructor(items, o = {}) { super(items, o); this.row = 'grid'; }

  update(nav, dt) {
    this.t += dt;
    const S = this.o.styles;
    if (S && this.row === 'style') { this.updateStyles(nav, S); return; }
    const n = this.items.length, c = LEVEL_MENU_COLS;
    if (S && nav.up && this.sel < c) { this.row = 'style'; Sound.sfx('uiMove', 1); return; }
    const before = this.sel;
    if (nav.left) this.sel = (this.sel + n - 1) % n;
    if (nav.right) this.sel = (this.sel + 1) % n;
    if (nav.up) this.sel = (this.sel + n - c) % n;
    if (nav.down) this.sel = (this.sel + c) % n;
    if (this.sel !== before) Sound.sfx('uiMove', 1);
    const cur = this.items[this.sel];
    if (nav.ok && cur.action) { Sound.sfx('uiOk', 1); cur.action(); }
    if (nav.back && this.o.back) { Sound.sfx('uiBack', 1); this.o.back(); }
  }

  updateStyles(nav, S) {
    if (nav.left || nav.right) {
      const ids = S.ids, i = Math.max(0, ids.indexOf(S.get()));
      S.set(ids[(i + (nav.right ? 1 : -1) + ids.length) % ids.length]);
      Sound.sfx('uiMove', 1);
    }
    if (nav.down || nav.ok) { this.row = 'grid'; Sound.sfx('uiMove', 1); }
    if (nav.back && this.o.back) { Sound.sfx('uiBack', 1); this.o.back(); }
  }

  drawPanel(ctx, D, K) {
    const portrait = D.portrait, U = UI.U || K;
    const gap = portrait ? 8 * U : 10 * K, S = this.o.styles;
    const W = portrait ? D.W * 0.9 : Math.min(D.W * 0.66, 860 * K);
    const cw = (W - gap * (LEVEL_MENU_COLS - 1)) / LEVEL_MENU_COLS;
    const ch = portrait ? D.W * 0.145 : 78 * K;
    const fs = portrait ? D.W / 27 : Math.max(14, 22 * K);
    const sh = S ? ch * 0.66 : 0;
    const pad = portrait ? 16 * U : 22 * K;
    const infoH = fs * 5.6 + (S ? fs * 1.6 : 0);
    const totalH = (S ? sh + gap * 1.8 : 0) + 3 * ch + 2 * gap + gap * 1.4 + infoH;
    const x0 = (D.W - W) / 2, y0 = Math.max(D.H * (portrait ? 0.16 : 0.21), (D.H - totalH) * 0.52);
    const gy = y0 + (S ? sh + gap * 1.8 : 0);

    UI.panel(ctx, x0 - pad, y0 - pad, W + pad * 2, totalH + pad * 2, {
      fill: LEVEL_MENU_BACK, accent: LEVEL_MENU_RAMP[this.sel], border: 'rgba(242,184,75,0.38)', cut: 14 * U,
    });
    if (S) this.drawStyles(ctx, S, x0, y0, W, sh, gap, U);
    this.items.forEach((item, i) => this.drawCell(ctx, item, i, x0 + (i % LEVEL_MENU_COLS) * (cw + gap), gy + Math.floor(i / LEVEL_MENU_COLS) * (ch + gap), cw, ch, U));
    this.drawInfo(ctx, x0, gy + 3 * (ch + gap) + gap * 0.4, W, U, fs);
  }

  drawStyles(ctx, S, x, y, w, h, gap, U) {
    const ids = S.ids, cw = (w - gap * (ids.length - 1)) / ids.length, focus = this.row === 'style';
    ids.forEach((id, i) => {
      const on = id === S.get(), cx = x + i * (cw + gap);
      ctx.save();
      UI.chamfer(ctx, cx, y, cw, h, Math.min(8, h * 0.28));
      ctx.fillStyle = on ? (focus ? '#ff6229' : '#8f2930') : 'rgba(24,23,34,0.9)';
      ctx.fill();
      ctx.strokeStyle = on ? '#ffe294' : 'rgba(255,255,255,0.14)';
      ctx.lineWidth = Math.max(1, (on && focus ? 2 : 1.1) * U);
      ctx.stroke();
      UI.text(ctx, `CPU ${AI_STYLES[id].name.toUpperCase()}`, cx + cw / 2, y + h * 0.53, Math.min(h * 0.44, cw * 0.098), on ? '#ffffff' : '#b2b0c0', { align: 'center', maxW: cw - 10 });
      ctx.restore();
      UI.hover(cx, y, cw, h, () => { this.row = 'style'; });
      UI.hit(cx, y, cw, h, () => { if (!on) { S.set(id); Sound.sfx('uiMove', 1); } this.row = 'style'; });
    });
  }

  drawCell(ctx, item, i, x, y, w, h, U) {
    const sel = i === this.sel, col = LEVEL_MENU_RAMP[i];
    ctx.save();
    UI.chamfer(ctx, x, y, w, h, Math.min(8, h * 0.24));
    ctx.fillStyle = sel ? col : 'rgba(22,21,31,0.92)';
    ctx.fill();
    if (!sel) {
      ctx.fillStyle = col;
      ctx.fillRect(x, y + h * 0.15, Math.max(3, 4 * U), h * 0.7);
    }
    ctx.strokeStyle = sel ? '#ffe294' : 'rgba(255,255,255,0.12)';
    ctx.lineWidth = Math.max(1, (sel && this.row === 'grid' ? 2.2 : 1.1) * U);
    ctx.stroke();
    UI.text(ctx, String(item.st), x + h * 0.44, y + h * 0.52, h * 0.58, sel ? '#ffffff' : col, { align: 'center' });
    UI.text(ctx, item.label, x + h * 0.82 + (w - h * 0.88) / 2, y + h * 0.52, Math.min(h * 0.31, w * 0.09), sel ? '#ffffff' : '#e6e6ea', { align: 'center', maxW: w - h * 0.9 });
    ctx.restore();
    UI.hover(x, y, w, h, () => { if (this.sel !== i || this.row !== 'grid') { this.row = 'grid'; this.sel = i; Sound.sfx('uiMove', 0.45); } });
    UI.hit(x, y, w, h, () => {
      this.row = 'grid';
      if (this.sel === i) { Sound.sfx('uiOk', 1); item.action(); } else { this.sel = i; Sound.sfx('uiMove', 1); }
    });
  }

  drawInfo(ctx, x, y, w, U, fs) {
    const st = this.items[this.sel].st, L = AI_LEVELS[st], col = LEVEL_MENU_RAMP[this.sel];
    ctx.font = `600 ${Math.round(fs * 0.92)}px ${FONT_UI}`;
    const lines = UI.wrap(ctx, AI_LEVEL_INFO[st], w).slice(0, 2);
    lines.forEach((line, k) => UI.text(ctx, line, x + w / 2, y + fs * 0.55 + k * fs * 1.25, fs * 0.92, '#ffe294', { align: 'center', font: FONT_UI, weight: '600' }));
    const top = AI_LEVELS[AI_LEVEL_ORDER[0]].react, span = top - AI_LEVELS[AI_LEVEL_ORDER[AI_LEVEL_ORDER.length - 1]].react;
    const bars = [['REAÇÃO', (top - L.react) / span], ['DEFESA', L.def / AI_LEVELS[9].def], ['LEITURA', L.iq]];
    const by = y + fs * 2.95, bh = Math.max(6, fs * 0.48), bw = (w - 2 * 16 * U) / 3;
    bars.forEach(([name, v], i) => {
      const bx = x + i * (bw + 16 * U);
      UI.text(ctx, name, bx, by, fs * 0.72, '#d4d2e0', { font: FONT_UI, weight: '700' });
      UI.text(ctx, `${Math.round(clamp(v, 0, 1) * 100)}%`, bx + bw, by, fs * 0.7, '#ffe294', { align: 'right', font: FONT_UI, weight: '700' });
      UI.segmentedBar(ctx, bx, by + fs * 0.55, bw, bh, Math.max(0.06, v), col, 8);
    });
    const S = this.o.styles;
    if (!S) return;
    const keys = typeof Touch !== 'undefined' && Touch.isTouchDevice() ? '' : '  ·  ↑ alterna estilo';
    const sy = by + fs * 1.75;
    ctx.font = `600 ${Math.round(fs * 0.74)}px ${FONT_UI}`;
    const line = UI.wrap(ctx, `Estilo ${AI_STYLES[S.get()].name}: ${AI_INFO[S.get()]}${keys}`, w)[0];
    UI.text(ctx, line, x + w / 2, sy, fs * 0.74, '#bdbbc9', { align: 'center', font: FONT_UI, weight: '600', maxW: w });
  }
}
