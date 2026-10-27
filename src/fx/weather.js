// Clima de cada cenário (neve, chuva com relâmpagos distantes, brasas) desenhado em tela.
'use strict';

const Weather = {
  next: 3,
  bolt: null,

  update(stage, time) {
    StageFX.flash *= Math.exp(-6 * DT);
    if (this.bolt) { this.bolt.age += DT; if (this.bolt.age > this.bolt.life) this.bolt = null; }
    if (stage.weather === 'rain') {
      this.next -= DT;
      if (this.next <= 0) {
        this.next = 4 + Math.random() * 6;
        StageFX.flash = 0.75 + Math.random() * 0.25;
        this.bolt = { x: Math.random(), age: 0, life: 0.32, seed: (Math.random() * 1e5) | 0 };
        if (typeof Sound !== 'undefined') Sound.sfx('thunderFar', 0.55);
      }
    }
    if (stage.weather === 'embers' && Math.random() < 0.5) {
      const cx = Camera.x + (Math.random() - 0.5) * 1800;
      Particles.spawn(PT.EMBER, cx, 10, (Math.random() - 0.5) * 30, -40 - Math.random() * 80,
        { life: 2.5 + Math.random() * 2, size: 2.5 + Math.random() * 3.5, drag: 0.4, grav: -20, alpha: 0.9, rgb: [255, 140 + (Math.random() * 60) | 0, 60] });
    }
    void time;
  },

  // relâmpago distante (atrás de tudo, logo após o fundo)
  drawBack(ctx, stage, V) {
    if (!this.bolt) return;
    const b = this.bolt, k = b.age / b.life;
    const rr = rng(b.seed + Math.floor(b.age * 30));
    const x = V.x + V.w * (0.15 + b.x * 0.7);
    const pts = [[x, V.y]];
    let cx = x, cy = V.y;
    const bottom = V.y + V.h * (0.45 + rr() * 0.15);
    while (cy < bottom) { cy += 18 + rr() * 30; cx += (rr() - 0.5) * 50; pts.push([cx, cy]); }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.strokeStyle = `rgba(255,255,240,${(1 - k) * 0.8})`;
    ctx.lineWidth = 3 * V.h / 1080;
    poly(ctx, pts); ctx.stroke();
    ctx.strokeStyle = `rgba(200,180,255,${(1 - k) * 0.3})`;
    ctx.lineWidth = 12 * V.h / 1080;
    poly(ctx, pts); ctx.stroke();
  },

  drawFront(ctx, stage, cam, V, time) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const K = V.h / 1080;
    if (stage.weather === 'snow') {
      const rr = rng(4242);
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      for (let i = 0; i < 110; i++) {
        const sx = rr(), sy = rr(), sp = (34 + rr() * 56) * K, s = (1.6 + rr() * 3) * K, ph = rr() * 6.28;
        const depth = 0.4 + rr() * 0.6;
        const x = ((sx * V.w + (Math.sin(time * 1.2 + ph) * 26 - cam.x * cam.s * 0.25 * depth + time * stage.wind * 0.4) * 1) % V.w + V.w) % V.w;
        const y = V.y + (((sy * V.h + time * sp) % V.h) + V.h) % V.h;
        ctx.globalAlpha = 0.5 + depth * 0.5;
        ctx.beginPath(); ctx.arc(V.x + x, y, s * depth, 0, TAU); ctx.fill();
      }
      ctx.globalAlpha = 1;
    } else if (stage.weather === 'rain') {
      const rr = rng(777);
      ctx.strokeStyle = 'rgba(225,230,255,0.42)';
      ctx.lineWidth = 1.5 * K;
      ctx.beginPath();
      for (let i = 0; i < 150; i++) {
        const sx = rr(), sy = rr(), sp = (1500 + rr() * 700) * K;
        const x = ((sx * V.w - time * 340 * K - cam.x * cam.s * 0.3) % V.w + V.w) % V.w;
        const y = V.y + (((sy * V.h + time * sp) % V.h) + V.h) % V.h;
        ctx.moveTo(V.x + x, y); ctx.lineTo(V.x + x - 8 * K, y + 28 * K);
      }
      ctx.stroke();
    }
  },
};
