// Tela: canvas em tela cheia com resolução adaptativa, faixa de jogo em 16:9 ou retrato (celular).
'use strict';

const Display = {
  canvas: null, ctx: null,
  W: 0, H: 0, cssW: 0, cssH: 0,
  dpr: 1, quality: 1,
  portrait: false,
  view: { x: 0, y: 0, w: 1, h: 1 },
  pad: { x: 0, y: 0, w: 0, h: 0 }, // área de controles de toque (retrato)
  maxPixels: 2400000,

  init(canvas) {
    this.canvas = canvas;
    // no modo de captura automática o canvas fica na CPU (leitura confiável dos quadros)
    const manual = typeof location !== 'undefined' && /[?&]manual/.test(location.search);
    this.ctx = canvas.getContext('2d', manual ? { alpha: false, willReadFrequently: true } : { alpha: false });
    addEventListener('resize', () => this.resize());
    this.resize();
  },

  resize() {
    const cssW = Math.max(1, innerWidth), cssH = Math.max(1, innerHeight);
    this.cssW = cssW; this.cssH = cssH;
    this.dpr = Math.min(devicePixelRatio || 1, 2);
    // primeiro o teto de pixels, depois a qualidade: na ordem inversa, numa tela Retina baixar a qualidade não mudaria nada
    const full = cssW * cssH * this.dpr * this.dpr;
    const k = this.dpr * Math.min(1, Math.sqrt(this.maxPixels / full)) * this.quality;
    const W = Math.round(cssW * k), H = Math.round(cssH * k);
    const was = { w: this.view.w, h: this.view.h, W: this.W, H: this.H };
    if (W !== this.canvas.width || H !== this.canvas.height) {
      this.canvas.width = W; this.canvas.height = H;
    }
    this.W = W; this.H = H;
    this.portrait = H > W * 1.12;
    if (this.portrait) {
      const bandH = Math.round(clamp(W * 1.18, H * 0.46, H * 0.62));
      this.view = { x: 0, y: 0, w: W, h: bandH };
      this.pad = { x: 0, y: bandH, w: W, h: H - bandH };
    } else {
      this.view = { x: 0, y: 0, w: W, h: H };
      this.pad = { x: 0, y: H, w: W, h: 0 };
    }
    if (typeof onDisplayResize === 'function') onDisplayResize(was);
  },

  // numa tela Retina com placa folgada (ver Kairos.copyCost): metade a mais de pixels. O Ritmo baixa onde não couber
  sharpen() {
    this.maxPixels = 3600000;
    this.resize();
  },

  // nova resolução pedida pelo Ritmo (src/engine/ritmo.js), sem mexer no enquadramento
  setQuality(q) {
    if (q === this.quality) return;
    this.quality = q;
    this.resize();
  },
};
