// Dinâmica de segunda ordem (f = frequência, z = amortecimento, r = resposta inicial).
// Usada só na apresentação: dá atraso, ultrapassagem e "follow-through" aos membros.
'use strict';

class Spring2 {
  constructor(f, z, r) {
    this.set(f, z, r);
    this.y = 0; this.yd = 0; this.xp = 0; this.ready = false;
  }
  set(f, z, r) {
    const w = TAU * f;
    this.k1 = z / (Math.PI * f);
    this.k2 = 1 / (w * w);
    this.k3 = (r * z) / w;
  }
  reset(x) { this.y = x; this.xp = x; this.yd = 0; this.ready = true; }
  step(T, x) {
    if (!this.ready) { this.reset(x); return x; }
    const xd = (x - this.xp) / T;
    this.xp = x;
    const k2 = Math.max(this.k2, 1.1 * (T * T / 4 + T * this.k1 / 2)); // estabilidade
    this.y += T * this.yd;
    this.yd += (T * (x + this.k3 * xd - this.y - this.k1 * this.yd)) / k2;
    return this.y;
  }
}
