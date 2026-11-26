// Motor 4.0 (Kairos): física de apresentação pronta para os lutadores pendurarem no corpo. Corda com peso
// (faixas, correntes, cabelo, fios de sangue), enxame em órbita com inércia (ankhs, penas, runas) e sopro no
// tecido. Nada aqui entra na simulação: as hitboxes continuam vindo da pose.
'use strict';

const K4_ROPE_ITERS = 5;

// corda verlet presa numa ponta (ou nas duas), com gravidade, chão e paredes
class PhysRope {
  constructor(n, len, o = {}) {
    this.n = n; this.seg = len / (n - 1);
    this.grav = o.grav !== undefined ? o.grav : 1500;
    this.damp = o.damp !== undefined ? o.damp : 0.985;
    this.floor = o.floor !== undefined ? o.floor : 0;
    this.pts = Array.from({ length: n }, () => [0, 0]);
    this.old = Array.from({ length: n }, () => [0, 0]);
    this.ready = false;
  }
  reset(x, y) {
    for (let i = 0; i < this.n; i++) { this.pts[i][0] = this.old[i][0] = x; this.pts[i][1] = this.old[i][1] = y + i * this.seg; }
    this.ready = true;
  }
  // a = ponta presa [x, y]; b (opcional) prende a outra ponta; live = false no hitstop
  step(a, b, live = true) {
    if (!this.ready) this.reset(a[0], a[1]);
    const P = this.pts, O = this.old, n = this.n;
    if (live) {
      const g = this.grav * DT * DT;
      for (let i = 1; i < n; i++) {
        const vx = (P[i][0] - O[i][0]) * this.damp, vy = (P[i][1] - O[i][1]) * this.damp;
        O[i][0] = P[i][0]; O[i][1] = P[i][1];
        P[i][0] += vx; P[i][1] += vy + g;
      }
    }
    for (let it = 0; it < K4_ROPE_ITERS; it++) {
      P[0][0] = a[0]; P[0][1] = a[1];
      if (b) { P[n - 1][0] = b[0]; P[n - 1][1] = b[1]; }
      for (let i = 1; i < n; i++) {
        const dx = P[i][0] - P[i - 1][0], dy = P[i][1] - P[i - 1][1], d = Math.hypot(dx, dy) || 1e-6;
        const k = (d - this.seg) / d, pin = i === 1 ? 1 : 0.5;
        P[i][0] -= dx * k * pin; P[i][1] -= dy * k * pin;
        if (i > 1) { P[i - 1][0] += dx * k * 0.5; P[i - 1][1] += dy * k * 0.5; }
      }
      for (let i = 1; i < n; i++) if (P[i][1] > this.floor) P[i][1] = this.floor;
    }
  }
  // empurrão (golpe, explosão): soma velocidade nos pontos perto de (x, y)
  kick(x, y, vx, vy, radius = 120) {
    for (let i = 1; i < this.n; i++) {
      const w = clamp(1 - Math.hypot(this.pts[i][0] - x, this.pts[i][1] - y) / radius, 0, 1);
      this.old[i][0] -= vx * w * DT; this.old[i][1] -= vy * w * DT;
    }
  }
}

// peças que orbitam uma âncora com inércia: atrasam quando o dono corre, abrem no golpe e voltam
class OrbitSwarm {
  constructor(n, o = {}) {
    this.radius = o.radius || 90; this.flat = o.flat !== undefined ? o.flat : 0.42;
    this.speed = o.speed !== undefined ? o.speed : 1.4;
    this.hz = o.hz || 2.4; this.zeta = o.zeta !== undefined ? o.zeta : 0.55;
    this.items = Array.from({ length: n }, (_, i) => ({ i, x: 0, y: 0, vx: 0, vy: 0, a: 0, va: 0, depth: 1, on: 1 }));
    this.spread = 1; this.ready = false;
  }
  step(cx, cy, t, live = true) {
    if (!this.ready) { for (const q of this.items) { q.x = cx; q.y = cy; } this.ready = true; }
    if (!live) return;
    const w = TAU * this.hz, n = this.items.length;
    this.spread += (1 - this.spread) * 0.06;
    for (const q of this.items) {
      const th = t * this.speed + (q.i / n) * TAU;
      const tx = cx + Math.cos(th) * this.radius * this.spread;
      const ty = cy + Math.sin(th) * this.radius * this.spread * this.flat;
      q.depth = Math.sin(th);
      q.vx += (w * w * (tx - q.x) - 2 * this.zeta * w * q.vx) * DT;
      q.vy += (w * w * (ty - q.y) - 2 * this.zeta * w * q.vy) * DT;
      q.x += q.vx * DT; q.y += q.vy * DT;
      q.va += (q.vx * 0.012 - q.va * 3) * DT;
      q.a += q.va;
    }
  }
  kick(x, y, power) {
    this.spread = Math.min(2.2, this.spread + power * 0.002);
    for (const q of this.items) {
      const dx = q.x - x, dy = q.y - y, d = Math.hypot(dx, dy) || 1;
      q.vx += (dx / d) * power; q.vy += (dy / d) * power;
    }
  }
}

// sopro: empurra o tecido (mais na barra que na gola), usado em golpes e explosões
function clothGust(cloth, vx, vy) {
  if (!cloth.ready) return;
  for (let i = 0, n = cloth.cols * cloth.rows; i < n; i++) {
    const k = Math.floor(i / cloth.cols) / Math.max(1, cloth.rows - 1);
    cloth.px[i] -= vx * k * DT; cloth.py[i] -= vy * k * DT;
  }
}
