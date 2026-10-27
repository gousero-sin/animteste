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
    let k = this.dpr * this.quality;
    const px = cssW * cssH * k * k;
    if (px > this.maxPixels) k *= Math.sqrt(this.maxPixels / px);
    const W = Math.round(cssW * k), H = Math.round(cssH * k);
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
    if (typeof onDisplayResize === 'function') onDisplayResize();
  },

  // ajuste de qualidade conforme o tempo de quadro (mantém 60 FPS)
  adapt(avgMs) {
    if (avgMs > 18.5 && this.quality > 0.55) { this.quality = Math.max(0.55, this.quality - 0.1); this.resize(); return true; }
    if (avgMs < 12 && this.quality < 1) { this.quality = Math.min(1, this.quality + 0.05); this.resize(); return true; }
    return false;
  },
};
