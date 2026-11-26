// Pós-processamento em tela: clarão, impact frame (imagem invertida), escurecimento do supremo,
// faixas de cinema e vinheta.
'use strict';

const ScreenFX = {
  flash: 0, flashRGB: '255,255,255',
  invertT: 0,
  dark: 0, darkTarget: 0,
  bars: 0, barsTarget: 0,
  tintRGB: null, tint: 0,

  reset() { this.flash = 0; this.invertT = 0; this.dark = 0; this.darkTarget = 0; this.bars = 0; this.barsTarget = 0; this.tint = 0; },
  doFlash(a, rgb) { if (a >= this.flash) { this.flash = Math.min(1, a); this.flashRGB = rgb || '255,255,255'; } },
  doInvert(frames) { this.invertT = Math.max(this.invertT, frames); },

  // passo em tempo real (não desacelera com a câmera lenta: o clarão é instantâneo)
  step(dtReal) {
    this.flash *= Math.exp(-11 * dtReal);
    this.dark += (this.darkTarget - this.dark) * (1 - Math.exp(-10 * dtReal));
    this.bars += (this.barsTarget - this.bars) * (1 - Math.exp(-8 * dtReal));
    this.tint *= Math.exp(-3 * dtReal);
  },
  // o impact frame conta quadros desenhados
  frameTick() { if (this.invertT > 0) this.invertT--; },

  drawDarken(ctx, V) {
    if (this.dark < 0.01) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = `rgba(14,14,24,${this.dark * 0.62})`;
    ctx.fillRect(V.x, V.y, V.w, V.h);
  },

  draw(ctx, V, env) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (typeof Effects !== 'undefined') Effects.draw(ctx, 'screen', env);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (this.invertT > 0) {
      ctx.globalCompositeOperation = 'difference';
      ctx.fillStyle = '#fff';
      ctx.fillRect(V.x, V.y, V.w, V.h);
      ctx.globalCompositeOperation = 'saturation';
      ctx.fillStyle = '#000';
      ctx.fillRect(V.x, V.y, V.w, V.h);
      ctx.globalCompositeOperation = 'source-over';
    }
    if (this.tint > 0.01 && this.tintRGB) {
      ctx.fillStyle = `rgba(${this.tintRGB},${this.tint * 0.25})`;
      ctx.fillRect(V.x, V.y, V.w, V.h);
    }
    // no quadro de impacto do Kairos o clarão clarearia tudo e as silhuetas sumiriam no limiar de duas cores
    const impactNow = typeof Kairos !== 'undefined' && Kairos.impactT > 0;
    if (this.flash > 0.004 && !impactNow) {
      ctx.fillStyle = `rgba(${this.flashRGB},${this.flash})`;
      ctx.fillRect(V.x, V.y, V.w, V.h);
    }
    // vinheta leve
    if (!this._vig || this._vigW !== V.w || this._vigH !== V.h) {
      const g = ctx.createRadialGradient(V.x + V.w / 2, V.y + V.h / 2, V.h * 0.45, V.x + V.w / 2, V.y + V.h / 2, Math.max(V.w, V.h) * 0.75);
      g.addColorStop(0, 'rgba(0,0,0,0)');
      g.addColorStop(1, 'rgba(0,0,0,0.16)');
      this._vig = g; this._vigW = V.w; this._vigH = V.h;
    }
    ctx.fillStyle = this._vig;
    ctx.fillRect(V.x, V.y, V.w, V.h);
    if (this.bars > 0.005) {
      const h = V.h * 0.11 * this.bars;
      ctx.fillStyle = '#0c0c10';
      ctx.fillRect(V.x, V.y, V.w, h);
      ctx.fillRect(V.x, V.y + V.h - h, V.w, h);
    }
  },
};
