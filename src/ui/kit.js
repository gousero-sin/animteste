// Kit da interface 4.5 (Edição Crisol): painéis chanfrados de laca e ouro, teclas desenhadas,
// barras segmentadas, chaves pílula, menu com mola suave e hover de mouse, e opções salvas.
'use strict';

const Settings = {
  data: { music: 'auto', musicVol: 0.55, sfxVol: 1, ai: 'aggressive', level: AI_LEVEL_DEFAULT, shake: 1, fps: false, rumble: true, som3d: true, p1: 'ice', p2: 'storm', stage: 'temple' },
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
    if (Sound.setSpace) Sound.setSpace(this.data.som3d !== false); // som 3D: estéreo por posição + acústica do cenário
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

  // folha de papel de arroz com filete de nanquim (o.fill troca o papel por uma cor chapada, ex.: nanquim)
  panel(ctx, x, y, w, h, o = {}) {
    const N = NEO.C, line = o.lineW || Math.max(1, 1.5 * this.U);
    ctx.save();
    if (o.shadow !== false) { ctx.fillStyle = 'rgba(21,18,15,0.30)'; ctx.fillRect(x + 4 * this.U, y + 6 * this.U, w, h); }
    if (o.fill) { ctx.fillStyle = o.fill; ctx.fillRect(x, y, w, h); }
    else NEO.paperRect(ctx, x, y, w, h);
    if (o.accent) {
      ctx.fillStyle = o.accent;
      if (o.sideBar) ctx.fillRect(x, y, Math.max(3, o.barW || 5 * this.U), h);
      else ctx.fillRect(x, y, w, Math.max(3, o.barW || 4 * this.U));
    }
    ctx.strokeStyle = o.border || (o.fill ? 'rgba(201,154,60,0.45)' : N.ink);
    ctx.lineWidth = line;
    ctx.strokeRect(x + line / 2, y + line / 2, w - line, h - line);
    ctx.restore();
  },

  // botão "voltar" padrão: tecla Esc + rótulo sublinhado a pincel; devolve a largura
  back(ctx, x, y, h, fn, o = {}) {
    const N = NEO.C, ink = o.light ? N.onInk : N.ink, fs = h * 0.5;
    const kw = NEO.key(ctx, NEO.keyLabel({ key: 'Esc', pad: 'B', ps: '○' }), x, y + h * 0.16, h * 0.68, o.light ? { bg: N.paper, fg: N.ink } : {});
    const lx = x + kw + h * 0.24;
    const lw = NEO.measure(ctx, 'VOLTAR', fs, 'cond', '800', 0.08);
    const hov = this.over(x, y, kw + lw + h * 0.4, h);
    NEO.text(ctx, 'VOLTAR', lx, y + h * 0.52, fs, hov ? N.cinnabar : ink, { fam: 'cond', weight: '800', track: 0.08 });
    NEO.brush(ctx, lx, y + h * 0.82, lw, Math.max(2, h * 0.08), hov ? N.cinnabar : ink, { seed: 4, tail: 0.85, bands: 2 });
    this.hit(x, y, kw + lw + h * 0.4, h, fn);
    return kw + lw + h * 0.3;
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
    // sem a largura máxima do fillText (no WebKit o texto comprimido por ela some): escala horizontal
    const w = o.maxW ? ctx.measureText(str).width : 0, squash = w > o.maxW ? o.maxW / w : 1;
    if (squash < 1) { ctx.save(); ctx.translate(x, y); ctx.scale(squash, 1); x = 0; y = 0; }
    if (o.stroke) {
      ctx.lineJoin = 'round';
      ctx.lineWidth = o.strokeW || size * 0.14;
      ctx.strokeStyle = o.stroke;
      ctx.strokeText(str, x, y);
    }
    ctx.fillStyle = color;
    ctx.fillText(str, x, y);
    if (squash < 1) ctx.restore();
  },

  // título de tela: serifada Song em nanquim com pincelada de cinábrio por baixo (centrado em x)
  title(ctx, str, x, y, size, accent = NEO.C.cinnabar) {
    const maxSpan = typeof Display !== 'undefined' && Display.W ? Display.W * 0.84 : 9999;
    const w = Math.min(maxSpan, NEO.measure(ctx, str, size, 'song', '900', 0.01));
    NEO.brush(ctx, x - w * 0.42, y + size * 0.22, w * 0.84, Math.max(3, size * 0.16), accent, { seed: str.length, tail: 0.7 });
    NEO.text(ctx, str, x, y, size, NEO.C.ink, { fam: 'song', weight: '900', align: 'center', track: 0.01, maxW: maxSpan });
  },

  // etiqueta retangular compacta; devolve a largura ocupada
  pill(ctx, label, x, y, h, bg, fg = NEO.C.onInk, o = {}) {
    const fs = h * (o.fontK || 0.6);
    const padX = o.padX ?? h * 0.42;
    const w = o.w || Math.ceil(NEO.measure(ctx, label, fs, 'cond', o.weight || '700', 0.04) + padX * 2);
    ctx.save();
    ctx.fillStyle = bg;
    ctx.fillRect(x, y, w, h);
    if (o.border) { ctx.strokeStyle = o.border; ctx.lineWidth = Math.max(1, 1.2 * this.U); ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1); }
    NEO.text(ctx, label, x + w / 2, y + h * 0.54, fs, fg, { fam: 'cond', weight: o.weight || '700', align: 'center', track: 0.04, maxW: w - 4 });
    ctx.restore();
    return w;
  },

  // tecla desenhada (nanquim com letra de papel); devolve a largura
  keycap(ctx, label, x, y, h, o = {}) {
    return NEO.key(ctx, label, x, y, h, o);
  },

  // contas segmentadas (volume, medidores da IA): quadradinhos de tinta, acesos em cinábrio
  segmentedBar(ctx, x, y, w, h, v, color = NEO.C.cinnabar, segs = 10, track = 'rgba(21,18,15,0.16)') {
    const val = clamp(v, 0, 1);
    const gap = Math.max(2, w * 0.022);
    const sw = (w - gap * (segs - 1)) / segs;
    const lit = val * segs;
    ctx.save();
    for (let i = 0; i < segs; i++) {
      const sx = x + i * (sw + gap), frac = clamp(lit - i, 0, 1);
      ctx.fillStyle = track;
      ctx.fillRect(sx, y, sw, h);
      if (frac > 0.01) { ctx.fillStyle = color; ctx.fillRect(sx, y, sw * frac, h); }
    }
    ctx.restore();
  },

  // chave ligado/desligado: selo de cinábrio quando ligada, moldura de nanquim quando desligada
  togglePill(ctx, x, y, w, h, on, textOn = 'SIM', textOff = 'NÃO', accent = NEO.C.cinnabar) {
    const N = NEO.C, line = Math.max(1.5, 1.6 * this.U);
    ctx.save();
    if (on) { ctx.fillStyle = accent; ctx.fillRect(x, y, w, h); } else {
      ctx.strokeStyle = N.ink; ctx.lineWidth = line; ctx.strokeRect(x + line / 2, y + line / 2, w - line, h - line);
    }
    const kw = h * 0.62, pad = h * 0.19;
    ctx.fillStyle = on ? N.paperHi : N.inkSoft;
    ctx.fillRect(on ? x + w - kw - pad : x + pad, y + pad, kw, h - pad * 2);
    const tx = on ? x + (w - kw - pad) * 0.5 : x + kw + pad + (w - kw - pad) * 0.5;
    NEO.text(ctx, on ? textOn : textOff, tx, y + h * 0.54, h * 0.52, on ? N.paperHi : N.ink, { fam: 'cond', weight: '800', align: 'center', track: 0.06, maxW: w - kw - pad * 3 });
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

  // botão retangular chapado (nanquim por padrão, cinábrio no foco do mouse) com área de toque
  button(ctx, label, x, y, w, h, color, fn, o = {}) {
    const N = NEO.C, hov = this.over(x, y, w, h);
    ctx.save();
    ctx.fillStyle = hov ? N.cinnabar : (color || N.ink);
    ctx.fillRect(x, y, w, h);
    if (o.border) { ctx.strokeStyle = o.border; ctx.lineWidth = Math.max(1, 1.4 * this.U); ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1); }
    let fg = o.ink;
    if (!fg && typeof color === 'string' && /^#[0-9a-f]{6}$/i.test(color)) {
      const r = parseInt(color.slice(1, 3), 16), g = parseInt(color.slice(3, 5), 16), b = parseInt(color.slice(5, 7), 16);
      fg = (0.299 * r + 0.587 * g + 0.114 * b) > 165 ? N.ink : N.paperHi;
    }
    NEO.text(ctx, label, x + w / 2, y + h * 0.54, h * (o.size || 0.5), hov ? N.paperHi : (fg || N.paperHi), { fam: 'cond', weight: '800', align: 'center', track: 0.06, maxW: w - 10 });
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

  // desenha sobre papel: linhas finas de nanquim entre itens e uma pincelada de tinta (com mola) atrás do foco
  draw(ctx, x, y, w, ih, align = 'center') {
    const U = UI.U || UI.K, N = NEO.C;
    const step = ih * (this.o.step || 1.15);
    const xx0 = align === 'center' ? x - w / 2 : x;

    for (let i = 1; i < this.items.length; i++) {
      ctx.fillStyle = 'rgba(21,18,15,0.16)';
      ctx.fillRect(xx0 + ih * 0.2, y + i * step - (step - ih) / 2 - 0.5, w - ih * 0.4, Math.max(1, U));
    }
    // o corpo cheio da pincelada cobre a linha inteira; só as cerdas da cauda passam da borda
    const cy = y + this.selY * step, bw = w + ih * 1.5;
    NEO.brush(ctx, xx0 - ih * 0.06, cy + ih * 0.02, bw, ih * 0.96, N.ink, { seed: 17, tail: (w + ih * 0.15) / bw, wobble: 0.05 });

    this.items.forEach((item, i) => {
      const sel = i === this.sel;
      const yy = y + i * step;
      const slide = sel ? Math.max(2, 5 * U) : 0;
      const xx = xx0;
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
    const N = NEO.C, pad = Math.max(10, ih * 0.3);
    const ink = sel ? N.onInk : N.ink, soft = sel ? N.onInkSoft : N.inkMid;
    const hasVal = !!item.value;
    // subOnFocus: a explicação só aparece no item em foco (o herói mostra sempre o seu valor)
    const subText = item.hero && item.value ? item.value() : (this.o.subOnFocus && !sel ? null : item.sub);

    if (hasVal && !item.hero) {
      // opção ajustável: rótulo à esquerda, controle à direita
      const lfs = Math.min(ih * 0.46, Math.max(14 * U, w * 0.045));
      NEO.text(ctx, item.label, x + pad, y + (item.sub ? ih * 0.37 : ih * 0.53), lfs, ink, { fam: 'cond', weight: '800', track: 0.05, maxW: w * 0.5 });
      if (item.sub) NEO.text(ctx, item.sub, x + pad, y + ih * 0.76, Math.max(12 * U, ih * 0.26), soft, { fam: 'body', weight: '500', maxW: w * 0.5 });
      const rx = x + w - pad;
      if (item.meter) {
        const valStr = item.value(), tw = ih * 1.25, bw = Math.min(w * 0.28, ih * 3.6), bh = Math.max(7, ih * 0.28);
        NEO.text(ctx, valStr, rx, y + ih * 0.54, ih * 0.42, ink, { fam: 'cond', weight: '800', align: 'right' });
        UI.segmentedBar(ctx, rx - tw - bw, y + (ih - bh) / 2, bw, bh, item.meter(), sel ? N.cinnabarHi : N.cinnabar, 10, sel ? 'rgba(243,235,216,0.22)' : undefined);
      } else if (item.bool) {
        const on = !!item.bool(), txt = item.value();
        const pw = Math.min(w * 0.3, Math.max(ih * 2.4, txt.length * ih * 0.26 + ih * 1.1)), ph = ih * 0.6;
        if (sel && !on) { ctx.fillStyle = N.paper; ctx.fillRect(rx - pw, y + (ih - ph) / 2, pw, ph); }
        UI.togglePill(ctx, rx - pw, y + (ih - ph) / 2, pw, ph, on, txt, txt);
      } else {
        const vStr = item.value(), txt = sel && item.change ? `‹  ${vStr}  ›` : vStr;
        NEO.text(ctx, txt, rx, y + ih * 0.54, Math.min(ih * 0.42, Math.max(14 * U, w * 0.04)), sel ? N.goldHi : N.ink2, { fam: 'cond', weight: '700', align: 'right', track: 0.04, maxW: w * 0.44 });
      }
      return;
    }

    // modo / ação: selo do item, rótulo e (no foco ou no item herói) a linha de explicação
    let lx = x + pad;
    if (item.seal) {
      const ss = ih * (subText ? 0.62 : 0.56);
      NEO.seal(ctx, lx + ss / 2, y + ih / 2, ss, item.seal, sel ? {} : { style: 'zhu', fill: item.hero ? N.cinnabar : N.inkSoft });
      lx += ss + ih * 0.26;
    }
    const badgeH = ih * 0.36, badgeW = item.badge ? NEO.measure(ctx, item.badge, badgeH * 0.62, 'cond', '800', 0.06) + badgeH * 0.9 : 0;
    const textMaxW = Math.max(40, w - (lx - x) - pad - (badgeW ? badgeW + 8 * U : 0));
    const center = this.o.textAlign === 'center' && !item.seal;
    if (subText) {
      NEO.text(ctx, item.label, lx, y + ih * 0.36, ih * (item.hero ? 0.44 : 0.4), ink, { fam: 'cond', weight: '800', track: 0.05, maxW: textMaxW });
      NEO.text(ctx, subText, lx, y + ih * 0.73, Math.max(12 * U, ih * 0.25), item.hero && !sel ? N.cinnabar : soft, { fam: 'body', weight: '600', maxW: textMaxW });
    } else {
      NEO.text(ctx, item.label, center ? x + w / 2 : lx, y + ih * 0.54, ih * 0.46, ink, { fam: 'cond', weight: '800', track: 0.05, align: center ? 'center' : 'left', maxW: center ? w - pad * 2 : textMaxW });
    }
    if (item.badge) UI.pill(ctx, item.badge, x + w - pad - badgeW, y + (ih - badgeH) / 2, badgeH, N.cinnabar, N.paperHi, { w: badgeW, weight: '800' });
  }
}

// escolha do nível: grade 3 × 3, do jade calmo ao cinábrio, numerais em selo e medidores de tinta
const LEVEL_MENU_COLS = 3;
const LEVEL_MENU_RAMP = ['#2f6b5a', '#3d7660', '#57804f', '#7a8340', '#9a7a32', '#ad642a', '#b44a24', '#b3261e', '#86160f'];
const LEVEL_MENU_NUM = ['一', '二', '三', '四', '五', '六', '七', '八', '九'];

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
    const portrait = D.portrait, U = UI.U || K, S = this.o.styles;
    const gap = portrait ? 8 * U : 12 * K;
    const W = portrait ? D.W * 0.9 : Math.min(D.W * 0.62, 900 * K);
    const cw = (W - gap * (LEVEL_MENU_COLS - 1)) / LEVEL_MENU_COLS;
    const ch = portrait ? D.W * 0.15 : 84 * K;
    const fs = portrait ? 13 * U : Math.max(14, 24 * K);
    const sh = S ? (portrait ? 34 * U : 50 * K) : 0;
    const pad = portrait ? 16 * U : 26 * K;
    const infoH = fs * 4.7 + (S ? fs * 1.6 : 0);
    const totalH = (S ? sh + gap * 2 : 0) + 3 * ch + 2 * gap + gap * 1.6 + infoH;
    const x0 = (D.W - W) / 2, y0 = Math.max(D.H * (portrait ? 0.15 : 0.2), (D.H - totalH) * 0.55);
    const gy = y0 + (S ? sh + gap * 2 : 0);
    UI.panel(ctx, x0 - pad, y0 - pad, W + pad * 2, totalH + pad * 2, { shadow: true });
    if (S) this.drawStyles(ctx, S, x0, y0, W, sh, gap, U);
    this.items.forEach((item, i) => this.drawCell(ctx, item, i, x0 + (i % LEVEL_MENU_COLS) * (cw + gap), gy + Math.floor(i / LEVEL_MENU_COLS) * (ch + gap), cw, ch, U));
    this.drawInfo(ctx, x0, gy + 3 * (ch + gap) + gap * 0.6, W, U, fs);
  }

  drawStyles(ctx, S, x, y, w, h, gap, U) {
    const N = NEO.C, ids = S.ids, cw = (w - gap * (ids.length - 1)) / ids.length, focus = this.row === 'style';
    ids.forEach((id, i) => {
      const on = id === S.get(), cx = x + i * (cw + gap);
      if (on) NEO.brush(ctx, cx - h * 0.05, y, cw + h * 0.2, h, focus ? N.cinnabar : N.ink, { seed: 30 + i, tail: 0.85 });
      else { ctx.strokeStyle = 'rgba(21,18,15,0.45)'; ctx.lineWidth = Math.max(1, 1.2 * U); ctx.strokeRect(cx + 0.5, y + 0.5, cw - 1, h - 1); }
      NEO.text(ctx, `CPU ${AI_STYLES[id].name.toUpperCase()}`, cx + cw / 2, y + h * 0.54, Math.min(h * 0.46, cw * 0.1), on ? N.paperHi : N.ink, { fam: 'cond', weight: '800', align: 'center', track: 0.06, maxW: cw - 10 });
      UI.hover(cx, y, cw, h, () => { this.row = 'style'; });
      UI.hit(cx, y, cw, h, () => { if (!on) { S.set(id); Sound.sfx('uiMove', 1); } this.row = 'style'; });
    });
  }

  drawCell(ctx, item, i, x, y, w, h, U) {
    const N = NEO.C, sel = i === this.sel, col = LEVEL_MENU_RAMP[i], focus = sel && this.row === 'grid';
    ctx.save();
    if (sel) { ctx.fillStyle = col; ctx.fillRect(x, y, w, h); }
    else { ctx.fillStyle = 'rgba(245,238,221,0.65)'; ctx.fillRect(x, y, w, h); ctx.fillStyle = col; ctx.fillRect(x, y, Math.max(4, 5 * U), h); }
    ctx.strokeStyle = focus ? N.ink : 'rgba(21,18,15,0.3)';
    ctx.lineWidth = focus ? Math.max(2.5, 3 * U) : Math.max(1, 1.2 * U);
    ctx.strokeRect(x + ctx.lineWidth / 2, y + ctx.lineWidth / 2, w - ctx.lineWidth, h - ctx.lineWidth);
    const ss = h * 0.62;
    NEO.seal(ctx, x + h * 0.5, y + h / 2, ss, LEVEL_MENU_NUM[i] || String(item.st), sel ? { fill: N.paperHi, ink: col } : { fill: col });
    NEO.text(ctx, item.label, x + h * 0.92, y + h * 0.42, Math.min(h * 0.32, w * 0.1), sel ? N.paperHi : N.ink, { fam: 'cond', weight: '800', track: 0.05, maxW: w - h * 1.05 });
    NEO.text(ctx, `NÍVEL ${item.st}`, x + h * 0.92, y + h * 0.72, Math.max(11 * U, h * 0.19), sel ? 'rgba(245,238,221,0.85)' : N.inkMid, { fam: 'cond', weight: '700', track: 0.12 });
    ctx.restore();
    UI.hover(x, y, w, h, () => { if (this.sel !== i || this.row !== 'grid') { this.row = 'grid'; this.sel = i; Sound.sfx('uiMove', 0.45); } });
    UI.hit(x, y, w, h, () => {
      this.row = 'grid';
      if (this.sel === i) { Sound.sfx('uiOk', 1); item.action(); } else { this.sel = i; Sound.sfx('uiMove', 1); }
    });
  }

  drawInfo(ctx, x, y, w, U, fs) {
    const N = NEO.C, st = this.items[this.sel].st, L = AI_LEVELS[st], col = LEVEL_MENU_RAMP[this.sel];
    ctx.font = NEO.font('body', '600', fs * 0.9);
    const info = String(AI_LEVEL_INFO[st] || '');
    const lines = UI.wrap(ctx, info.charAt(0).toUpperCase() + info.slice(1), w).slice(0, 2);
    lines.forEach((line, k) => NEO.text(ctx, line, x + w / 2, y + fs * 0.55 + k * fs * 1.28, fs * 0.9, N.ink2, { fam: 'body', weight: '600', align: 'center' }));
    const top = AI_LEVELS[AI_LEVEL_ORDER[0]].react, span = top - AI_LEVELS[AI_LEVEL_ORDER[AI_LEVEL_ORDER.length - 1]].react;
    const bars = [['REAÇÃO', (top - L.react) / span], ['DEFESA', L.def / AI_LEVELS[9].def], ['LEITURA', L.iq]];
    const by = y + fs * 3.0, bh = Math.max(8, fs * 0.55), gx = 18 * U, bw = (w - 2 * gx) / 3;
    bars.forEach(([name, v], i) => {
      const bx = x + i * (bw + gx);
      NEO.text(ctx, name, bx, by, fs * 0.76, N.ink, { fam: 'cond', weight: '800', track: 0.1 });
      NEO.text(ctx, `${Math.round(clamp(v, 0, 1) * 100)}`, bx + bw, by, fs * 0.76, N.ink, { fam: 'cond', weight: '800', align: 'right' });
      NEO.meter(ctx, bx, by + fs * 0.5, bw, bh, Math.max(0.06, v), col, 'rgba(21,18,15,0.14)', 40 + i);
    });
    const S = this.o.styles;
    if (!S) return;
    const keys = typeof Touch !== 'undefined' && Touch.isTouchDevice() ? '' : '  ·  ↑ troca o estilo';
    const sy = by + fs * 1.9;
    ctx.font = NEO.font('body', '500', fs * 0.78);
    const line = UI.wrap(ctx, `Estilo ${AI_STYLES[S.get()].name}: ${AI_INFO[S.get()]}${keys}`, w)[0];
    NEO.text(ctx, line, x + w / 2, sy, fs * 0.78, N.inkMid, { fam: 'body', weight: '500', align: 'center', maxW: w });
  }
}
