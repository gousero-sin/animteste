// Marcas no chão que se acumulam durante a luta: manchas de sangue, rachaduras, queimados,
// arranhões e geada. Desenhadas uma vez num canvas fora da tela, alinhado ao mundo.
'use strict';

const Decals = {
  cv: null, ctx: null,
  x0: -1120, x1: 1120, y0: -70, y1: 36, res: 2,

  init() {
    this.cv = document.createElement('canvas');
    this.cv.width = (this.x1 - this.x0) * this.res;
    this.cv.height = (this.y1 - this.y0) * this.res;
    this.ctx = this.cv.getContext('2d');
    this.clear();
  },
  clear() {
    this.ctx.setTransform(1, 0, 0, 1, 0, 0);
    this.ctx.clearRect(0, 0, this.cv.width, this.cv.height);
  },
  // esmaece as marcas antigas (entre rounds)
  fade(amount) {
    const c = this.ctx;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalCompositeOperation = 'destination-out';
    c.fillStyle = `rgba(0,0,0,${amount})`;
    c.fillRect(0, 0, this.cv.width, this.cv.height);
    c.globalCompositeOperation = 'source-over';
  },
  begin() {
    const c = this.ctx;
    c.setTransform(this.res, 0, 0, this.res, -this.x0 * this.res, -this.y0 * this.res);
    return c;
  },
  draw(ctx) {
    ctx.drawImage(this.cv, this.x0, this.y0, this.x1 - this.x0, this.y1 - this.y0);
  },

  // mancha de uma gota que caiu: mais rasante = mais alongada, com respingos à frente
  blood(x, size, vx = 0, vy = 500, r = 160) {
    const c = this.begin();
    const dir = Math.sign(vx) || (Math.random() < 0.5 ? -1 : 1);
    const slide = clamp(Math.abs(vx) / Math.max(250, Math.abs(vy)), 0, 2.5);
    const L = size * (1.3 + slide * 1.5 + Math.random() * 0.7), H = size * 0.36 + 0.6;
    const col = `rgba(${Math.max(90, r - 30)},3,14,${0.84 + Math.random() * 0.14})`;
    c.fillStyle = col;
    c.beginPath(); c.ellipse(x + dir * L * 0.3, 1.6, L, H, 0, 0, TAU); c.fill();
    const n = Math.round(slide * 2 + Math.random() * 2.4);
    for (let i = 0; i < n; i++) {
      const dd = L * (1.2 + Math.random() * (1.4 + slide));
      const rr = size * (0.12 + Math.random() * 0.28);
      c.beginPath(); c.ellipse(x + dir * dd, 1.6 + (Math.random() - 0.5) * 1.6, rr * (1.4 + slide * 0.4), rr * 0.45 + 0.3, 0, 0, TAU); c.fill();
    }
    if (size > 4.5) {
      c.fillStyle = 'rgba(255,120,130,0.14)';
      c.beginPath(); c.ellipse(x + dir * L * 0.2, 1.1, L * 0.45, H * 0.35, 0, 0, TAU); c.fill();
    }
  },

  // poça sob um corpo caído (desenhada aos poucos pelo efeito bloodPool e gravada no fim)
  pool(x, w) {
    const c = this.begin();
    c.fillStyle = 'rgba(105,2,12,0.92)';
    c.beginPath(); c.ellipse(x, 2, w, w * 0.07 + 2, 0, 0, TAU); c.fill();
    c.fillStyle = 'rgba(150,8,22,0.9)';
    c.beginPath(); c.ellipse(x - w * 0.08, 1.6, w * 0.78, w * 0.05 + 1.4, 0, 0, TAU); c.fill();
    c.fillStyle = 'rgba(255,140,150,0.16)';
    c.beginPath(); c.ellipse(x - w * 0.25, 1.1, w * 0.3, w * 0.015 + 0.6, 0, 0, TAU); c.fill();
  },

  // rastro de quem desliza sangrando pelo chão
  smear(x, vx) {
    const c = this.begin();
    const L = clamp(Math.abs(vx) * 0.05, 6, 26);
    c.strokeStyle = `rgba(${120 + (Math.random() * 30) | 0},4,16,0.55)`;
    c.lineCap = 'round';
    c.lineWidth = 1.5 + Math.random() * 2.2;
    c.beginPath(); c.moveTo(x, 1.5 + (Math.random() - 0.5) * 2); c.lineTo(x - Math.sign(vx) * L, 1.5 + (Math.random() - 0.5) * 2); c.stroke();
  },

  crack(x, size, n = 7, rocks = 0) {
    const c = this.begin();
    const rr = rng((Math.random() * 1e6) | 0);
    c.strokeStyle = 'rgba(70,70,74,0.85)';
    c.lineCap = 'round';
    for (let i = 0; i < n; i++) {
      const ang = (i / n) * TAU + rr() * 0.6;
      const L = size * (0.5 + rr() * 0.7);
      c.lineWidth = 2.6;
      c.beginPath(); c.moveTo(x, 2);
      for (let j = 1; j <= 4; j++) {
        const u = j / 4, a2 = ang + (rr() - 0.5) * 0.8;
        c.lineTo(x + Math.cos(a2) * L * u, 2 + Math.sin(a2) * L * u * 0.16);
      }
      c.stroke();
    }
    c.fillStyle = 'rgba(80,80,84,0.9)';
    for (let i = 0; i < rocks; i++) {
      const px = x + (rr() * 2 - 1) * size, s = 3 + rr() * 5;
      c.beginPath(); c.moveTo(px - s, 3); c.lineTo(px - s * 0.4, 3 - s * 0.9); c.lineTo(px + s * 0.6, 3 - s * 0.5); c.lineTo(px + s, 3); c.closePath(); c.fill();
    }
  },

  scorch(x, w, rgb = '40,38,48', a = 0.5) {
    const c = this.begin();
    const g = c.createRadialGradient(x, 2, 0, x, 2, w);
    g.addColorStop(0, `rgba(${rgb},${a})`);
    g.addColorStop(1, `rgba(${rgb},0)`);
    c.fillStyle = g;
    c.save(); c.translate(x, 2); c.scale(1, 0.14); c.translate(-x, -2);
    c.beginPath(); c.arc(x, 2, w, 0, TAU); c.fill();
    c.restore();
  },

  skid(x, len, dir) {
    const c = this.begin();
    c.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      const oy = 1.5 + (Math.random() - 0.5) * 6;
      const L = len * (0.6 + Math.random() * 0.4);
      const x0 = x + (Math.random() - 0.5) * 16;
      c.strokeStyle = 'rgba(70,70,75,0.45)';
      c.lineWidth = 1.2 + Math.random() * 1.8;
      c.beginPath(); c.moveTo(x0, oy); c.lineTo(x0 + dir * L, oy + (Math.random() - 0.5) * 3); c.stroke();
    }
  },

  frost(x, w) {
    const c = this.begin();
    const g = c.createRadialGradient(x, 2, 0, x, 2, w);
    g.addColorStop(0, 'rgba(235,250,255,0.75)');
    g.addColorStop(0.6, 'rgba(160,225,250,0.4)');
    g.addColorStop(1, 'rgba(160,225,250,0)');
    c.fillStyle = g;
    c.save(); c.translate(x, 2); c.scale(1, 0.12); c.translate(-x, -2);
    c.beginPath(); c.arc(x, 2, w, 0, TAU); c.fill();
    c.restore();
  },
};
