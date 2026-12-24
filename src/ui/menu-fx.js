// Atmosfera dos menus no tema "Papel de arroz e selo": folha de papel com montanhas em aguada,
// pétalas de cinábrio e pó de tinta à deriva, emblema em selo, rodapé de teclas e a transição
// entre telas (pincelada de nanquim que cobre a tela e um selo carimbado no meio do corte).
'use strict';

const MENU_FX_TRANSITION_SEAL = '墨';

const MenuFX = {
  t: 0,
  sparks: null,
  P: {
    paper: '#ece3cf',
    ink: '#15120f',
    cinnabar: '#b3261e',
    gold: '#c99a3c',
    jade: '#2f6b5a',
    muted: '#6b6052',
  },

  initSparks() {
    if (this.sparks) return;
    let s = 45017;
    const rnd = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
    this.sparks = Array.from({ length: 40 }, (_, i) => ({
      x: rnd(),
      y: rnd(),
      vy: 0.018 + rnd() * 0.04,
      vx: 0.006 + rnd() * 0.02,
      amp: 0.008 + rnd() * 0.02,
      freq: 0.6 + rnd() * 1.4,
      ph: rnd() * Math.PI * 2,
      sz: 2.2 + rnd() * 3.2,
      kind: i % 3 === 0 ? 'ink' : 'petal',
    }));
  },

  step(dt) {
    if (!Number.isFinite(dt) || dt <= 0) return;
    this.t += Math.min(dt, 0.1);
  },

  // folha de papel (textura em cache) + lavagem leve na cor do mestre em foco + pétalas
  backdrop(ctx, D, o = {}) {
    this.initSparks();
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    NEO.paperBG(ctx, D, { hills: o.hills });
    if (o.accent && typeof hexA === 'function' && o.accent[0] === '#') {
      const rg = ctx.createRadialGradient(D.W * 0.18, D.H * 0.2, 0, D.W * 0.18, D.H * 0.2, Math.max(D.W, D.H) * 0.6);
      rg.addColorStop(0, hexA(o.accent, 0.1));
      rg.addColorStop(1, hexA(o.accent, 0));
      ctx.fillStyle = rg;
      ctx.fillRect(0, 0, D.W, D.H);
    }
    if (o.embers !== false) this.embers(ctx, 0, 0, D.W, D.H, o.emberAlpha ?? 0.7);
    ctx.restore();
  },

  // pétalas e pó de tinta em função de this.t (determinístico; funciona em captura parada)
  embers(ctx, x0, y0, w, h, alpha = 0.8) {
    this.initSparks();
    const t = this.t, scale = Math.max(0.7, Math.min(w, h) / 720);
    ctx.save();
    for (const p of this.sparks) {
      const u = ((p.y + t * p.vy) % 1 + 1) % 1;
      const sway = Math.sin(t * p.freq + p.ph) * p.amp;
      const x = x0 + (((p.x + t * p.vx + sway) % 1 + 1) % 1) * w;
      const y = y0 + u * h;
      const a = alpha * Math.sin(u * Math.PI) * (p.kind === 'ink' ? 0.35 : 0.7);
      if (a < 0.03) continue;
      const sz = p.sz * scale;
      ctx.globalAlpha = a;
      if (p.kind === 'ink') {
        ctx.fillStyle = this.P.ink;
        ctx.beginPath(); ctx.arc(x, y, sz * 0.32, 0, Math.PI * 2); ctx.fill();
      } else {
        const rot = t * p.freq * 0.9 + p.ph;
        ctx.fillStyle = this.P.cinnabar;
        ctx.beginPath();
        ctx.ellipse(x, y, sz, sz * 0.45, rot, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  },

  // emblema da edição: selo pequeno + rótulo em versalete entre filetes de ouro
  emblem(ctx, cx, y, size, t = 0, label = '') {
    const N = NEO.C;
    const tw = label ? NEO.measure(ctx, label, size, 'cond', '700', 0.24) : 0;
    const half = tw / 2 + size * 0.9, wing = size * 3.2;
    ctx.save();
    ctx.fillStyle = N.gold;
    for (const dir of [-1, 1]) ctx.fillRect(dir < 0 ? cx - half - wing : cx + half, y - Math.max(0.75, size * 0.05), wing, Math.max(1.5, size * 0.1));
    if (label) NEO.text(ctx, label, cx, y, size, N.inkMid, { fam: 'cond', weight: '700', align: 'center', track: 0.24 });
    void t;
    ctx.restore();
  },

  footer(ctx, D, pairs, textTouch) {
    NEO.footer(ctx, D, pairs, textTouch);
  },

  // transição: pincelada de nanquim varre da esquerda, um selo é carimbado e a tinta sai pela direita
  drawTransition(ctx, D, tr) {
    const enter = tr.t < tr.dur;
    const u = enter ? Ease.i2(tr.t / tr.dur) : Ease.o2((tr.t - tr.dur) / tr.dur);
    const W = D.W, H = D.H, band = H * 1.5;
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.translate(W / 2, H / 2);
    ctx.rotate(-0.06);
    const span = (W * 1.5) * u, left = -W * 0.8;
    if (enter) NEO.brush(ctx, left, -band / 2, span + band * 0.05, band, this.P.ink, { seed: 77, tail: 0.9, bands: 7, wobble: 0.02 });
    else {
      const x = left + span;
      ctx.fillStyle = this.P.ink;
      ctx.fillRect(x, -band / 2, W * 1.6, band);
      NEO.brush(ctx, x - band * 0.12, -band / 2, band * 0.4, band, this.P.ink, { seed: 78, tail: 0.6, bands: 7, wobble: 0.04 });
    }
    ctx.restore();
    // selo no instante do corte (some junto com a tinta)
    const k = enter ? Math.max(0, (u - 0.7) / 0.3) : 1 - u;
    if (k > 0.02) {
      const s = Math.min(W, H) * 0.16;
      NEO.seal(ctx, W / 2, H / 2, s, MENU_FX_TRANSITION_SEAL, { alpha: Math.min(1, k * 1.4), rot: -0.08 });
    }
  },
};
