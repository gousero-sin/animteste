// Atmosfera visual do Menu 4.5 (The Ember Crucible): fundo de laca e forja, brasas leves,
// insígnia do Crisol, cabeçalhos, rodapés com teclas e corte de transição incandescente.
'use strict';

const MenuFX = {
  t: 0,
  sparks: null,
  P: {
    bg0: '#0a0a10',
    bg1: '#12111a',
    bg2: '#1a1318',
    panel: 'rgba(15,14,22,0.92)',
    panelSoft: 'rgba(18,17,26,0.82)',
    gold: '#f2b84b',
    goldHi: '#ffe294',
    ember: '#ff6229',
    crimson: '#d42a3a',
    ivory: '#f4f1ea',
    muted: '#a8a6b6',
  },

  initSparks() {
    if (this.sparks) return;
    let s = 45017;
    const rnd = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
    this.sparks = Array.from({ length: 40 }, (_, i) => ({
      x: rnd(),
      y: rnd(),
      vy: 0.032 + rnd() * 0.065,
      vx: (rnd() - 0.5) * 0.024,
      amp: 0.006 + rnd() * 0.016,
      freq: 0.9 + rnd() * 1.8,
      ph: rnd() * Math.PI * 2,
      sz: 1.4 + rnd() * 2.8,
      kind: i % 4 === 0 ? 'ash' : i % 3 === 0 ? 'gold' : 'ember',
    }));
  },

  step(dt) {
    if (!Number.isFinite(dt) || dt <= 0) return;
    this.t += Math.min(dt, 0.1);
  },

  // fundo de laca escura com calor de fornalha na base, geometria alquímica sutil e brasas
  backdrop(ctx, D, o = {}) {
    this.initSparks();
    const W = D.W, H = D.H, accent = o.accent || this.P.ember;
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, this.P.bg0);
    g.addColorStop(0.58, this.P.bg1);
    g.addColorStop(1, this.P.bg2);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    // clarão baixo da forja (muito contido para preservar contraste máximo)
    const rg = ctx.createRadialGradient(W * 0.5, H * 1.05, H * 0.04, W * 0.5, H * 1.02, Math.max(W, H) * 0.72);
    rg.addColorStop(0, typeof hexA === 'function' && accent[0] === '#' ? hexA(accent, 0.18) : 'rgba(255,98,41,0.18)');
    rg.addColorStop(0.5, 'rgba(212,42,58,0.06)');
    rg.addColorStop(1, 'rgba(10,10,16,0)');
    ctx.fillStyle = rg;
    ctx.fillRect(0, 0, W, H);

    // anéis finos de crisol e linhas oblíquas de nanquim
    const cx = W * (o.ringX ?? 0.5), cy = H * (o.ringY ?? 0.52), r = Math.min(W, H) * 0.42;
    ctx.strokeStyle = 'rgba(242,184,75,0.055)';
    ctx.lineWidth = Math.max(1, Math.min(W, H) * 0.0018);
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy, r * 0.76, 0, Math.PI * 2); ctx.stroke();

    UI.stroke(ctx, -W * 0.08, H * 0.68, W * 0.65, H * 0.075, 'rgba(255,98,41,0.055)', 0.55);
    UI.stroke(ctx, W * 0.45, H * 0.12, W * 0.65, H * 0.045, 'rgba(242,184,75,0.035)', 0.55);

    if (o.embers !== false) this.embers(ctx, 0, 0, W, H, o.emberAlpha ?? 0.75);
    ctx.restore();
  },

  // fagulhas determinísticas em função de this.t (zero mutação por quadro, funciona até em captura parada)
  embers(ctx, x0, y0, w, h, alpha = 0.8) {
    this.initSparks();
    const t = this.t, scale = Math.max(0.7, Math.min(w, h) / 720);
    ctx.save();
    for (const p of this.sparks) {
      const u = ((p.y - t * p.vy) % 1 + 1) % 1;
      const sway = Math.sin(t * p.freq + p.ph) * p.amp;
      const x = x0 + (((p.x + t * p.vx + sway) % 1 + 1) % 1) * w;
      const y = y0 + u * h;
      const fade = Math.sin(u * Math.PI);
      const a = alpha * fade * (p.kind === 'ash' ? 0.32 : 0.78);
      if (a < 0.03) continue;
      const sz = p.sz * scale;
      ctx.globalAlpha = a;
      if (p.kind === 'ash') {
        ctx.fillStyle = '#b9b5c4';
        ctx.fillRect(x - sz * 0.5, y - sz * 0.5, sz, sz);
      } else {
        ctx.fillStyle = p.kind === 'gold' ? this.P.goldHi : this.P.ember;
        ctx.beginPath();
        ctx.moveTo(x, y - sz * 1.6);
        ctx.lineTo(x + sz * 0.85, y);
        ctx.lineTo(x, y + sz * 1.3);
        ctx.lineTo(x - sz * 0.85, y);
        ctx.closePath();
        ctx.fill();
      }
    }
    ctx.restore();
  },

  // insígnia forjada do Crisol: chama tripla + bigorna geométrica + filetes de ouro/brasa
  emblem(ctx, cx, y, size, t = 0, label = '') {
    ctx.save();
    const flk = 1 + 0.06 * Math.sin(t * 5.2);
    ctx.font = `800 ${Math.round(size)}px ${FONT_UI}`;
    const tw = label ? ctx.measureText(label).width : 0;
    const half = (tw ? tw / 2 + size * 1.55 : size * 1.2);
    const wing = Math.max(size * 2.4, half * 0.42);

    // filetes laterais que somem nas pontas
    for (const dir of [-1, 1]) {
      const xA = cx + dir * half, xB = xA + dir * wing;
      const lg = ctx.createLinearGradient(xA, y, xB, y);
      lg.addColorStop(0, this.P.ember);
      lg.addColorStop(0.45, this.P.gold);
      lg.addColorStop(1, 'rgba(242,184,75,0)');
      ctx.strokeStyle = lg;
      ctx.lineWidth = Math.max(1.5, size * 0.13);
      ctx.beginPath(); ctx.moveTo(xA, y); ctx.lineTo(xB, y); ctx.stroke();
      ctx.fillStyle = this.P.goldHi;
      ctx.beginPath();
      ctx.moveTo(xA, y - size * 0.22);
      ctx.lineTo(xA + dir * size * 0.28, y);
      ctx.lineTo(xA, y + size * 0.22);
      ctx.lineTo(xA - dir * size * 0.18, y);
      ctx.closePath();
      ctx.fill();
    }

    // ícone central de chama/crisol acima se houver rótulo, ou no próprio ponto
    const iy = label ? y - size * 1.15 : y;
    const s = size * 0.62;
    // base de bigorna/crisol em ouro
    ctx.fillStyle = this.P.gold;
    ctx.beginPath();
    ctx.moveTo(cx - s * 1.05, iy + s * 0.35);
    ctx.lineTo(cx + s * 1.05, iy + s * 0.35);
    ctx.lineTo(cx + s * 0.62, iy + s * 0.78);
    ctx.lineTo(cx - s * 0.62, iy + s * 0.78);
    ctx.closePath();
    ctx.fill();
    // língua de brasa central
    ctx.fillStyle = this.P.ember;
    ctx.beginPath();
    ctx.moveTo(cx, iy - s * 1.15 * flk);
    ctx.quadraticCurveTo(cx + s * 0.72, iy - s * 0.15, cx + s * 0.36, iy + s * 0.28);
    ctx.lineTo(cx - s * 0.36, iy + s * 0.28);
    ctx.quadraticCurveTo(cx - s * 0.72, iy - s * 0.15, cx, iy - s * 1.15 * flk);
    ctx.fill();
    ctx.fillStyle = this.P.goldHi;
    ctx.beginPath();
    ctx.moveTo(cx, iy - s * 0.62 * flk);
    ctx.quadraticCurveTo(cx + s * 0.32, iy - s * 0.02, cx + s * 0.16, iy + s * 0.26);
    ctx.lineTo(cx - s * 0.16, iy + s * 0.26);
    ctx.quadraticCurveTo(cx - s * 0.32, iy - s * 0.02, cx, iy - s * 0.62 * flk);
    ctx.fill();

    if (label) {
      UI.text(ctx, label, cx, y, size, this.P.goldHi, {
        align: 'center', font: FONT_UI, weight: '800', stroke: 'rgba(10,8,14,0.92)', strokeW: size * 0.28,
      });
    }
    ctx.restore();
  },

  // barra de rodapé com dicas de atalhos super legíveis em paisagem e retrato
  footer(ctx, D, pairs, textTouch) {
    const U = UI.U || 1, h = D.portrait ? 34 * U : Math.max(30, 42 * UI.K);
    const y = D.H - h;
    ctx.save();
    ctx.fillStyle = 'rgba(10,10,16,0.86)';
    ctx.fillRect(0, y, D.W, h);
    ctx.fillStyle = 'rgba(242,184,75,0.28)';
    ctx.fillRect(0, y, D.W, Math.max(1, 1.5 * U));
    const fs = D.portrait ? 11.5 * U : Math.max(12, 16 * UI.K);
    if (typeof Touch !== 'undefined' && Touch.isTouchDevice() && textTouch) {
      UI.text(ctx, textTouch, D.W / 2, y + h * 0.52, fs, this.P.ivory, { align: 'center', font: FONT_UI, weight: '600' });
      ctx.restore();
      return;
    }
    ctx.font = `700 ${Math.round(fs * 0.9)}px ${FONT_UI}`;
    const gap = fs * 1.35, padK = fs * 0.55;
    const widths = pairs.map(([k, lab]) => {
      ctx.font = `800 ${Math.round(fs * 0.84)}px ${FONT_UI}`;
      const kw = ctx.measureText(k).width + padK * 2;
      ctx.font = `600 ${Math.round(fs * 0.92)}px ${FONT_UI}`;
      const lw = ctx.measureText(lab).width;
      return { k, lab, kw, lw, w: kw + fs * 0.45 + lw };
    });
    const total = widths.reduce((a, b) => a + b.w, 0) + gap * Math.max(0, widths.length - 1);
    if (total > D.W * 0.94) {
      const flat = pairs.map(([k, lab]) => `${k} ${lab}`).join('  ·  ');
      UI.text(ctx, flat, D.W / 2, y + h * 0.52, Math.min(fs, D.W * 0.92 / (flat.length * 0.52)), this.P.ivory, { align: 'center', font: FONT_UI, weight: '600' });
      ctx.restore();
      return;
    }
    let x = (D.W - total) / 2;
    const cy = y + h * 0.52, kh = fs * 1.38;
    for (const it of widths) {
      UI.keycap(ctx, it.k, x, cy - kh / 2, kh, { w: it.kw });
      UI.text(ctx, it.lab, x + it.kw + fs * 0.42, cy, fs * 0.92, '#dedce8', { font: FONT_UI, weight: '600' });
      x += it.w + gap;
    }
    ctx.restore();
  },

  // transição entre telas: lâmina dupla de nanquim cortada por fio incandescente de ouro/brasa
  drawTransition(ctx, D, tr) {
    const enter = tr.t < tr.dur;
    const u = enter ? Ease.i2(tr.t / tr.dur) : Ease.o2((tr.t - tr.dur) / tr.dur);
    const k = enter ? u : 1 - u;
    const W = D.W, H = D.H, sl = H * 0.34;
    const span = (W + sl * 1.4) * k;
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#0c0c12';
    ctx.beginPath();
    if (enter) {
      ctx.moveTo(-sl, 0); ctx.lineTo(span, 0); ctx.lineTo(span - sl, H); ctx.lineTo(-sl, H);
    } else {
      const xL = W + sl - span;
      ctx.moveTo(xL, 0); ctx.lineTo(W + sl, 0); ctx.lineTo(W + sl, H); ctx.lineTo(xL - sl, H);
    }
    ctx.closePath();
    ctx.fill();

    // fio de aço incandescente na borda viva do corte
    const exTop = enter ? span : W + sl - span;
    const exBot = exTop - sl;
    const lg = ctx.createLinearGradient(exTop, 0, exBot, H);
    lg.addColorStop(0, this.P.ember);
    lg.addColorStop(0.5, this.P.goldHi);
    lg.addColorStop(1, this.P.crimson);
    ctx.strokeStyle = lg;
    ctx.lineWidth = Math.max(3, Math.min(W, H) * 0.006);
    ctx.beginPath(); ctx.moveTo(exTop, 0); ctx.lineTo(exBot, H); ctx.stroke();
    ctx.restore();
  },
};
