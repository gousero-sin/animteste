// The Ocean Dawn · Molhado: o lutador que caiu na água sai pingando. Vale para o elenco inteiro sem editar nenhum
// lutador: o pano encharcado pesa (sopro para baixo com clothGust e menos balanço), pinga pelas pontas da barra e brilha;
// lutador sem pano só pinga das mãos, do queixo e do quadril. Seca em 6 s. Só apresentação.
// Plano: docs/plano-ocean-dawn.md §3.3. Uso num cenário:
//   onEvent: Molhado.wet(e.slot, 1)   (Homem ao Mar, Arrebentação, queda na água funda; o Espelho já chama sozinho
//                                      nos respingos de força 0,5 ou mais com slot)
//   step:    Molhado.step(dt, G)      front: Molhado.draw(ctx)      reset: Molhado.reset()
//   Molhado.surface = agua            (opcional: as gotas que caem na água fazem ondinha no Espelho)
'use strict';

const MLH_DRY = 6;          // segundos para secar de encharcado (1) a seco (0), em linha reta
const MLH_MAX_DROPS = 60;
const MLH_SAG = 30;         // sopro para baixo no pano encharcado (o pano anda 2 subpassos por quadro: ~3600/s² a mais)
const MLH_CLING = 0.12;     // quanto do balanço lateral do pano encharcado some por quadro
const MLH_RATE = 22;        // gotas por segundo por pano encharcado
const MLH_BODY_RATE = 14;   // gotas por segundo de quem não tem pano
const MLH_GRAV = 2000;
const MLH_SEED = 5521;
const MLH_BODY_PTS = ['hF', 'hB', 'head', 'hip', 'eF', 'eB'];

function mlhRng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

const Molhado = {
  w: [0, 0],
  acc: [0, 0],
  drops: Array.from({ length: MLH_MAX_DROPS }, () => ({ x: 0, y: 0, vx: 0, vy: 0, s: 1, age: 0, splat: 0 })),
  nd: 0,
  t: 0,
  rr: mlhRng(MLH_SEED),
  views: null,
  surface: null,
  M: null,
  DRY: MLH_DRY,
  MAX: MLH_MAX_DROPS,

  // quanto: 0 a 1 (1 = encharcado). Molhar de novo nunca seca: fica o maior dos dois
  wet(slot, quanto = 1) {
    if (slot !== 0 && slot !== 1) return;
    this.w[slot] = Math.max(this.w[slot], Math.min(1, Math.max(0, quanto)));
  },
  level(slot) { return this.w[slot] || 0; },

  reset() {
    this.w[0] = this.w[1] = 0; this.acc[0] = this.acc[1] = 0;
    this.nd = 0; this.t = 0; this.rr = mlhRng(MLH_SEED); this.M = null;
  },

  step(dt, G) {
    if (G && G.M && G.M !== this.M) { if (this.M) this.reset(); this.M = G.M; }
    if (G) this.views = G.views || null;
    if (G && G.M && G.M.hitstop > 0) return; // congela com a luta
    this.t += dt;
    for (let slot = 0; slot < 2; slot++) {
      if (this.w[slot] <= 0) continue;
      this.w[slot] = Math.max(0, this.w[slot] - dt / MLH_DRY);
      if (this.w[slot] < 1e-6) this.w[slot] = 0;
      const v = this.views && this.views[slot];
      if (v && v.S) this.soak(v, slot, dt);
    }
    this.stepDrops(dt);
  },

  // pano pesado e pingando; sem pano, pinga do corpo
  soak(v, slot, dt) {
    const w = this.w[slot], cloths = (v.cloths || []).filter(c => c && c.ready);
    for (const cl of cloths) {
      if (typeof clothGust === 'function') clothGust(cl, 0, MLH_SAG * w);
      for (let i = 0, n = cl.cols * cl.rows; i < n; i++) cl.px[i] += (cl.x[i] - cl.px[i]) * MLH_CLING * w;
    }
    this.acc[slot] += dt * w * (cloths.length ? MLH_RATE * cloths.length : MLH_BODY_RATE);
    while (this.acc[slot] >= 1) {
      this.acc[slot]--;
      if (cloths.length) this.dripCloth(cloths[(this.rr() * cloths.length) | 0]);
      else this.dripBody(v.S);
    }
  },

  dripCloth(cl) {
    const c = (this.rr() * cl.cols) | 0, i = (cl.rows - 1) * cl.cols + c;
    const vx = Math.max(-260, Math.min(260, (cl.x[i] - cl.px[i]) * 60 * 0.6));
    this.add(cl.x[i], cl.y[i] + 2, vx, 20 + this.rr() * 40);
  },

  dripBody(S) {
    const j = MLH_BODY_PTS[(this.rr() * MLH_BODY_PTS.length) | 0], p = S[j];
    if (!p) return;
    const below = j === 'head' && S.R ? S.R.hr * 0.9 : 3;
    this.add(p[0] + (this.rr() - 0.5) * 6, p[1] + below, (this.rr() - 0.5) * 30, 10 + this.rr() * 30);
  },

  add(x, y, vx, vy) {
    if (this.nd >= MLH_MAX_DROPS || !Number.isFinite(x) || !Number.isFinite(y)) return;
    const p = this.drops[this.nd++];
    p.x = x; p.y = y; p.vx = vx; p.vy = vy; p.s = 1.4 + this.rr() * 1.4; p.age = 0; p.splat = 0;
  },

  stepDrops(dt) {
    const W = this.surface;
    for (let i = this.nd - 1; i >= 0; i--) {
      const p = this.drops[i];
      p.age += dt;
      if (p.splat > 0) { p.splat -= dt; if (p.splat <= 0) this.kill(i); continue; }
      p.vy += MLH_GRAV * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      const d = W ? W.depth(p.x) : 0, floor = d > 0 ? W.surfaceYd(p.x, d) : (W ? W.y : 0);
      if (p.y < floor && p.age < 3) continue;
      if (d > 0.02) { W.kick(p.x, 0.12, 0.5); this.kill(i); continue; }
      p.y = floor; p.splat = 0.25; // chão seco: uma marquinha que some
    }
  },

  kill(i) { const p = this.drops[i]; this.drops[i] = this.drops[this.nd - 1]; this.drops[this.nd - 1] = p; this.nd--; },

  draw(ctx) {
    this.drawGleam(ctx);
    if (!this.nd) return;
    ctx.lineCap = 'round';
    for (const pass of [0, 1]) {
      ctx.strokeStyle = pass ? 'rgba(236,250,255,0.95)' : 'rgba(38,108,138,0.8)';
      ctx.lineWidth = pass ? 1.3 : 2.6;
      ctx.beginPath();
      for (let i = 0; i < this.nd; i++) {
        const p = this.drops[i];
        if (p.splat > 0) continue;
        const len = Math.max(1.5, Math.min(9, p.vy * 0.012));
        ctx.moveTo(p.x, p.y - len); ctx.lineTo(p.x, p.y);
      }
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(60,120,150,0.5)';
    for (let i = 0; i < this.nd; i++) {
      const p = this.drops[i];
      if (p.splat <= 0) continue;
      ctx.globalAlpha = p.splat / 0.25;
      ctx.beginPath(); ctx.ellipse(p.x, p.y, 3.5, 1, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  },

  // brilho de molhado: reflexo na cabeça, fio de luz nos ombros e coxas, barra do pano brilhando com fios pendurados
  drawGleam(ctx) {
    const V = this.views;
    if (!V) return;
    for (let slot = 0; slot < 2; slot++) {
      const w = this.w[slot], v = V[slot], S = v && v.S;
      if (w <= 0.02 || !S || !S.R || (S.hideK || 0) > 0.5) continue;
      this.gleamBody(ctx, S, w);
      for (const cl of v.cloths || []) if (cl && cl.ready) this.gleamHem(ctx, cl, w);
    }
  },

  gleamBody(ctx, S, w) {
    const R = S.R, H = S.head, f = Math.sign(S.face || 1) || 1;
    ctx.lineCap = 'round';
    ctx.strokeStyle = `rgba(255,255,255,${(0.85 * w).toFixed(3)})`;
    ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.arc(H[0] - f * R.hr * 0.18, H[1] - R.hr * 0.12, R.hr * 0.62, -Math.PI * 0.82, -Math.PI * 0.42); ctx.stroke();
    ctx.strokeStyle = `rgba(230,248,255,${(0.42 * w).toFixed(3)})`;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (const [a, b, k] of [['sh', 'eF', 0.5], ['hip', 'kF', 0.45], ['neck', 'hip', 0.4]]) {
      const A = S[a], B = S[b];
      if (!A || !B) continue;
      const off = (R[a === 'neck' ? 'tw' : 'lw'] || 14) * 0.38, mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2 - off;
      ctx.moveTo(mx - (B[0] - A[0]) * k * 0.5, my - (B[1] - A[1]) * k * 0.5); ctx.lineTo(mx + (B[0] - A[0]) * k * 0.5, my + (B[1] - A[1]) * k * 0.5);
    }
    ctx.stroke();
  },

  gleamHem(ctx, cl, w) {
    const r = cl.rows - 1, n = cl.cols;
    ctx.strokeStyle = `rgba(230,250,255,${(0.55 * w).toFixed(3)})`;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    for (let c = 0; c < n; c++) {
      const i = r * n + c;
      if (c === 0) ctx.moveTo(cl.x[i], cl.y[i]); else ctx.lineTo(cl.x[i], cl.y[i]);
    }
    for (let c = 0; c < n; c++) {
      const i = r * n + c, len = 3 + 7 * w * (0.5 + 0.5 * Math.sin(this.t * 3 + c * 1.7));
      ctx.moveTo(cl.x[i], cl.y[i]); ctx.lineTo(cl.x[i], cl.y[i] + len);
    }
    ctx.stroke();
  },
};
