// Pool de partículas (estrutura de arrays, sem alocação por quadro): poeira, faíscas, sangue,
// estilhaços de gelo, pedras, brasas, fumaça e brilhos. Sangue que toca o chão vira mancha.
'use strict';

const PT = { DUST: 0, SPARK: 1, BLOOD: 2, SHARD: 3, DEBRIS: 4, EMBER: 5, SMOKE: 6, GLOW: 7, STREAK: 8 };

const SpriteCache = {
  map: new Map(),
  soft(r, g, b) {
    const key = r + ',' + g + ',' + b;
    let c = this.map.get(key);
    if (c) return c;
    c = document.createElement('canvas');
    c.width = c.height = 64;
    const x = c.getContext('2d');
    const grd = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    grd.addColorStop(0, `rgba(${r},${g},${b},1)`);
    grd.addColorStop(0.5, `rgba(${r},${g},${b},0.62)`);
    grd.addColorStop(1, `rgba(${r},${g},${b},0)`);
    x.fillStyle = grd;
    x.fillRect(0, 0, 64, 64);
    this.map.set(key, c);
    return c;
  },
};

const Particles = {
  cap: 1800,
  n: 0,
  init() {
    const N = this.cap;
    const f = () => new Float32Array(N);
    Object.assign(this, {
      x: f(), y: f(), px: f(), py: f(), vx: f(), vy: f(), age: f(), life: f(),
      size: f(), grow: f(), rot: f(), vr: f(), drag: f(), grav: f(), alpha: f(),
      type: new Uint8Array(N), r: new Uint8Array(N), g: new Uint8Array(N), b: new Uint8Array(N),
      seed: new Uint16Array(N),
    });
  },
  clear() { this.n = 0; },

  spawn(type, x, y, vx, vy, o) {
    if (this.n >= this.cap) return -1;
    const i = this.n++;
    this.type[i] = type;
    this.x[i] = this.px[i] = x; this.y[i] = this.py[i] = y;
    this.vx[i] = vx; this.vy[i] = vy;
    this.age[i] = 0; this.life[i] = o.life || 0.6;
    this.size[i] = o.size || 10; this.grow[i] = o.grow || 0;
    this.rot[i] = o.rot !== undefined ? o.rot : Math.random() * TAU;
    this.vr[i] = o.vr || 0;
    this.drag[i] = o.drag !== undefined ? o.drag : 2;
    this.grav[i] = o.grav !== undefined ? o.grav : 0;
    this.alpha[i] = o.alpha !== undefined ? o.alpha : 1;
    const c = o.rgb || [255, 255, 255];
    this.r[i] = c[0]; this.g[i] = c[1]; this.b[i] = c[2];
    this.seed[i] = (Math.random() * 65535) | 0;
    return i;
  },

  kill(i) {
    const j = --this.n;
    if (i === j) return;
    for (const k of ['x', 'y', 'px', 'py', 'vx', 'vy', 'age', 'life', 'size', 'grow', 'rot', 'vr', 'drag', 'grav', 'alpha', 'type', 'r', 'g', 'b', 'seed']) this[k][i] = this[k][j];
  },

  step() {
    for (let i = 0; i < this.n; i++) {
      this.age[i] += DT;
      if (this.age[i] >= this.life[i]) { this.kill(i); i--; continue; }
      const t = this.type[i];
      this.px[i] = this.x[i]; this.py[i] = this.y[i];
      const d = Math.exp(-this.drag[i] * DT);
      this.vx[i] *= d; this.vy[i] *= d;
      this.vy[i] += this.grav[i] * DT;
      this.x[i] += this.vx[i] * DT;
      this.y[i] += this.vy[i] * DT;
      this.rot[i] += this.vr[i] * DT;
      if (this.y[i] > 0 && this.vy[i] > 0) {
        if (t === PT.BLOOD) {
          Decals.blood(this.x[i], this.size[i], this.vx[i], this.vy[i], this.r[i]);
          this.kill(i); i--; continue;
        } else if (t === PT.SHARD || t === PT.DEBRIS) {
          this.y[i] = 0;
          this.vy[i] *= -0.28; this.vx[i] *= 0.55; this.vr[i] *= 0.5;
          if (Math.abs(this.vy[i]) < 40) { this.vy[i] = 0; this.grav[i] = 0; this.drag[i] = 8; }
        } else if (t === PT.SPARK || t === PT.STREAK) {
          this.y[i] = 0; this.vy[i] *= -0.35; this.vx[i] *= 0.7;
        } else if (t === PT.DUST || t === PT.SMOKE) {
          this.y[i] = 0; this.vy[i] = 0;
        }
      }
    }
  },

  draw(ctx, alpha) {
    if (!this.n) return;
    const n = this.n;
    const X = i => this.px[i] + (this.x[i] - this.px[i]) * alpha;
    const Y = i => this.py[i] + (this.y[i] - this.py[i]) * alpha;
    // poeira e fumaça (sprites suaves)
    for (let i = 0; i < n; i++) {
      const t = this.type[i];
      if (t !== PT.DUST && t !== PT.SMOKE) continue;
      const k = this.age[i] / this.life[i];
      const s = this.size[i] * (1 + k * this.grow[i]);
      const a = this.alpha[i] * Math.pow(1 - k, 1.4) * Math.min(1, this.age[i] / 0.04);
      if (a < 0.01) continue;
      ctx.globalAlpha = a;
      ctx.drawImage(SpriteCache.soft(this.r[i], this.g[i], this.b[i]), X(i) - s, Y(i) - s, s * 2, s * 2);
    }
    ctx.globalAlpha = 1;
    // estilhaços e pedras
    for (let i = 0; i < n; i++) {
      const t = this.type[i];
      if (t !== PT.SHARD && t !== PT.DEBRIS) continue;
      const k = this.age[i] / this.life[i];
      const fade = Math.min(1, (1 - k) * 3);
      const x = X(i), y = Y(i), sz = this.size[i], c = Math.cos(this.rot[i]), s = Math.sin(this.rot[i]);
      ctx.globalAlpha = fade * this.alpha[i];
      if (t === PT.SHARD) {
        const pts = [[0, -sz * 1.5], [sz * 0.55, 0], [0, sz * 0.9], [-sz * 0.5, 0.1]];
        ctx.beginPath();
        for (let j = 0; j < 4; j++) {
          const px = x + pts[j][0] * c - pts[j][1] * s, py = y + pts[j][0] * s + pts[j][1] * c;
          if (j) ctx.lineTo(px, py); else ctx.moveTo(px, py);
        }
        ctx.closePath();
        ctx.fillStyle = (this.seed[i] & 1) ? '#c8f1ff' : '#e9fbff';
        ctx.fill();
        ctx.strokeStyle = '#3c9fd2'; ctx.lineWidth = 1.5; ctx.stroke();
      } else {
        ctx.beginPath();
        const nv = 5 + (this.seed[i] % 2);
        for (let j = 0; j < nv; j++) {
          const rad = sz * (0.65 + ((this.seed[i] >> j) & 3) * 0.15);
          const aa = this.rot[i] + j / nv * TAU;
          const px = x + Math.cos(aa) * rad, py = y + Math.sin(aa) * rad;
          if (j) ctx.lineTo(px, py); else ctx.moveTo(px, py);
        }
        ctx.closePath();
        ctx.fillStyle = `rgb(${this.r[i]},${this.g[i]},${this.b[i]})`;
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
    // sangue em voo: gota redonda na frente e rabo afinando na direção contrária à velocidade
    ctx.lineCap = 'round';
    for (let i = 0; i < n; i++) {
      if (this.type[i] !== PT.BLOOD) continue;
      const x = X(i), y = Y(i), vx = this.vx[i], vy = this.vy[i];
      const sp = Math.hypot(vx, vy) || 1, sz = this.size[i];
      const st = Math.min(30, sp * 0.024) * (0.5 + sz / 6);
      const ux = vx / sp, uy = vy / sp;
      const fade = Math.min(1, (this.life[i] - this.age[i]) / 0.25);
      ctx.globalAlpha = fade;
      ctx.fillStyle = ctx.strokeStyle = `rgb(${this.r[i]},${this.g[i]},${this.b[i]})`;
      ctx.lineWidth = sz * 0.55;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - ux * st, y - uy * st); ctx.stroke();
      ctx.beginPath(); ctx.arc(x, y, sz * 0.5, 0, TAU); ctx.fill();
    }
    ctx.globalAlpha = 1;
    // faíscas
    for (let i = 0; i < n; i++) {
      const t = this.type[i];
      if (t !== PT.SPARK && t !== PT.STREAK) continue;
      const k = 1 - this.age[i] / this.life[i];
      const x = X(i), y = Y(i);
      const len = t === PT.SPARK ? 0.028 : 0.05;
      ctx.strokeStyle = `rgba(${this.r[i]},${this.g[i]},${this.b[i]},${k * this.alpha[i]})`;
      ctx.lineWidth = this.size[i] * (0.5 + k * 0.5);
      ctx.beginPath(); ctx.moveTo(x - this.vx[i] * len, y - this.vy[i] * len); ctx.lineTo(x, y); ctx.stroke();
    }
    // brasas e brilhos (aditivo)
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < n; i++) {
      const t = this.type[i];
      if (t !== PT.EMBER && t !== PT.GLOW) continue;
      const k = this.age[i] / this.life[i];
      let a = this.alpha[i] * (1 - k);
      if (t === PT.EMBER) a *= 0.6 + 0.4 * Math.sin(this.age[i] * 18 + this.seed[i]);
      if (a < 0.01) continue;
      const s = this.size[i] * (1 + k * this.grow[i]);
      ctx.globalAlpha = Math.min(1, a);
      ctx.drawImage(SpriteCache.soft(this.r[i], this.g[i], this.b[i]), X(i) - s, Y(i) - s, s * 2, s * 2);
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
  },

  // ---------- emissores ----------
  burst(type, x, y, n, o) {
    const dir = (o.dir !== undefined ? o.dir : -90) * DEG;
    const spread = (o.spread !== undefined ? o.spread : 360) * DEG;
    for (let k = 0; k < n; k++) {
      const a = dir + (Math.random() - 0.5) * spread;
      const sp = (o.speed || 300) * (o.minSpeed !== undefined ? o.minSpeed + Math.random() * (1 - o.minSpeed) : 0.3 + Math.random() * 0.7);
      const life = (o.life || 0.6) * (0.6 + Math.random() * 0.4);
      const size = (o.size || 8) * (0.55 + Math.random() * 0.9);
      this.spawn(type, x + (Math.random() - 0.5) * (o.w || 0), y - Math.random() * (o.h || 0),
        Math.cos(a) * sp, Math.sin(a) * sp * (o.flat !== undefined ? o.flat : 1) - (o.rise || 0),
        { life, size, grow: o.grow, drag: o.drag, grav: o.grav, alpha: o.alpha, rgb: o.rgb, vr: (Math.random() - 0.5) * (o.spin || 0) });
    }
  },
};
