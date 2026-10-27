// Kit da interface: pinceladas de nanquim, textos de título, menu navegável por teclado,
// gamepad, mouse e toque, e as configurações salvas do jogador.
'use strict';

const Settings = {
  data: { music: 'auto', musicVol: 0.55, sfxVol: 1, ai: 'aggressive', level: 'dificil', shake: 1, fps: false, p1: 'ice', p2: 'storm', stage: 'temple' },
  load() {
    try {
      const raw = localStorage.getItem('tracos-de-furia');
      if (raw) Object.assign(this.data, JSON.parse(raw));
    } catch (err) { /* armazenamento indisponível: segue com o padrão */ }
    this.apply();
  },
  save() {
    try { localStorage.setItem('tracos-de-furia', JSON.stringify(this.data)); } catch (err) { /* ignora */ }
    this.apply();
  },
  apply() {
    Music.style = this.data.music;
    Sound.vol.music = this.data.musicVol;
    Sound.vol.sfx = this.data.sfxVol;
    if (Sound.ready) { Sound.setVolume('music', this.data.musicVol); Sound.setVolume('sfx', this.data.sfxVol); }
    G.debug = !!this.data.fps || /[?&]debug/.test(location.search);
  },
};

const UI = {
  K: 1,
  rects: [], // regiões clicáveis do quadro atual

  scale(V) { this.K = Math.min(V.h / 1080, V.w / 1500); return this.K; },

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
    ctx.font = `${o.weight || ''} ${Math.round(size)}px ${o.font || FONT_DISPLAY}`;
    ctx.textAlign = o.align || 'left';
    ctx.textBaseline = o.base || 'middle';
    if (o.stroke) {
      ctx.lineJoin = 'round';
      ctx.lineWidth = o.strokeW || size * 0.14;
      ctx.strokeStyle = o.stroke;
      ctx.strokeText(str, x, y);
    }
    ctx.fillStyle = color;
    ctx.fillText(str, x, y);
  },

  // título com pincelada vermelha atrás
  title(ctx, str, x, y, size, accent = '#d42a3a') {
    ctx.font = `${Math.round(size)}px ${FONT_DISPLAY}`;
    const w = ctx.measureText(str).width;
    this.stroke(ctx, x - w / 2 - size * 0.4, y - size * 0.32, w + size * 0.8, size * 0.62, accent, 0.4);
    this.text(ctx, str, x, y, size, '#ffffff', { align: 'center', stroke: INK, strokeW: size * 0.1 });
  },

  hit(x, y, w, h, fn) { this.rects.push({ x, y, w, h, fn }); },

  // quebra o texto em linhas que cabem na largura (usa a fonte já definida no contexto)
  wrap(ctx, str, maxW) {
    const out = [];
    let line = '';
    for (const word of str.split(/\s+/)) {
      const test = line ? `${line} ${word}` : word;
      if (line && ctx.measureText(test).width > maxW) { out.push(line); line = word; } else line = test;
    }
    if (line) out.push(line);
    return out;
  },

  // botão em pincelada com texto; registra a região de toque
  button(ctx, label, x, y, w, h, color, fn, o = {}) {
    this.stroke(ctx, x, y, w, h, color, o.slant ?? 0.3);
    this.text(ctx, label, x + w / 2, y + h * 0.53, h * (o.size || 0.5), o.ink || '#ffffff', { align: 'center' });
    this.hit(x, y, w, h, fn);
  },

  // toques e cliques: dispara a região sob o ponteiro solto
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

// menu vertical com itens de ação e de valor (esquerda/direita mudam o valor)
class Menu {
  constructor(items, o = {}) {
    this.items = items;
    this.sel = 0;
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
    if (nav.ok && cur.action) { Sound.sfx('uiOk', 1); cur.action(); }
    if (nav.back && this.o.back) { Sound.sfx('uiBack', 1); this.o.back(); }
  }
  draw(ctx, x, y, w, ih, align = 'center') {
    const K = UI.K;
    this.items.forEach((item, i) => {
      const sel = i === this.sel;
      const yy = y + i * ih * 1.18;
      const wob = sel ? Math.sin(this.t * 6) * 3 * K : 0;
      const xx = align === 'center' ? x - w / 2 : x;
      UI.stroke(ctx, xx + wob, yy, w, ih, sel ? (this.o.accent || '#d42a3a') : 'rgba(20,20,26,0.82)', 0.35);
      const label = item.value ? `${item.label}:  ${item.value()}` : item.label;
      UI.text(ctx, sel && item.change ? `◀  ${label}  ▶` : label, xx + w / 2 + wob, yy + ih * 0.52, ih * 0.56, sel ? '#ffffff' : '#e6e6ea', { align: 'center' });
      UI.hit(xx, yy, w, ih, () => {
        if (this.sel === i) { if (item.action) { Sound.sfx('uiOk', 1); item.action(); } else if (item.change) item.change(1); }
        else { this.sel = i; Sound.sfx('uiMove', 1); }
      });
    });
  }
}
