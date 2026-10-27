// Efeitos com forma (de src/fx.js, agora em tempo real): clarões de impacto, anéis de choque,
// relâmpagos, cristais de gelo, cortes em arco, redemoinhos, energia convergindo, glifos e prisão de gelo.
// Cada efeito vive numa lista curta com idade em segundos de jogo (respeita câmera lenta).
'use strict';

const FXD = {};

const Effects = {
  list: [],
  cap: 220,
  time: 0,
  spawn(type, o = {}) {
    const def = FXD[type];
    if (!def) return null;
    const e = Object.assign({ type, t0: this.time, life: def.life || 0.5, seed: (Math.random() * 1e6) | 0 }, o);
    e.layer = o.layer || def.layer || 'front';
    if (this.list.length >= this.cap) this.list.shift();
    this.list.push(e);
    return e;
  },
  clear() { this.list.length = 0; },
  step(dt, env) {
    this.time += dt;
    const t = this.time;
    // efeitos com estado próprio avançam no passo da simulação (não por quadro desenhado)
    if (env) for (const e of this.list) { const d = FXD[e.type]; if (d.step) d.step(e, t - e.t0, env); }
    this.list = this.list.filter(e => t - e.t0 <= e.life);
  },
  draw(ctx, layer, env) {
    for (const e of this.list) {
      if (e.layer !== layer) continue;
      const age = this.time - e.t0;
      if (age < 0) continue;
      ctx.save();
      FXD[e.type].draw(ctx, e, age, env);
      ctx.restore();
    }
  },
};

const fxPos = (e, env) => (e.follow ? e.follow(env) : e.p);

// ---------- clarão de impacto (estrela de espinhos + brilho) ----------
FXD.impact = {
  life: 0.22,
  draw(ctx, e, age, env) {
    const k = age / e.life;
    const rr = rng(e.seed);
    const [x, y] = fxPos(e, env);
    const R = (e.size || 50) * (0.5 + 0.7 * Ease.o(Math.min(1, k * 2.5)));
    const col = e.color || '255,255,255';
    ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(x, y, 0, x, y, R * 1.4);
    g.addColorStop(0, `rgba(255,255,250,${0.95 * (1 - k)})`);
    g.addColorStop(0.3, `rgba(${col},${0.6 * (1 - k)})`);
    g.addColorStop(1, `rgba(${col},0)`);
    ctx.fillStyle = g;
    circle(ctx, x, y, R * 1.4); ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
    const n = e.spikes || 9;
    const base = (e.dir !== undefined ? e.dir : 0) * DEG;
    ctx.fillStyle = `rgba(${e.spikeColor || '255,255,255'},${1 - k})`;
    for (let i = 0; i < n; i++) {
      const ang = e.dir !== undefined ? base + (rr() * 2 - 1) * (e.spread || 100) * DEG / 2 : rr() * TAU;
      const len = R * (1.1 + rr() * 2.2) * (1 - k * 0.3);
      const w = R * (0.06 + rr() * 0.07) * (1 - k);
      const c = Math.cos(ang), s = Math.sin(ang);
      ctx.beginPath();
      ctx.moveTo(x - s * w, y + c * w);
      ctx.lineTo(x + c * len, y + s * len);
      ctx.lineTo(x + s * w, y - c * w);
      ctx.closePath(); ctx.fill();
    }
  },
};

// ---------- anel de choque ----------
FXD.ring = {
  life: 0.4,
  draw(ctx, e, age, env) {
    const k = age / e.life;
    const [x, y] = fxPos(e, env);
    const R = lerp(e.r0 || 10, e.r1 || 140, Ease.o(k));
    ctx.strokeStyle = `rgba(${e.color || '255,255,255'},${(e.alpha || 0.9) * (1 - k)})`;
    ctx.lineWidth = (e.w || 6) * (1 - k * 0.8);
    ctx.beginPath();
    ctx.ellipse(x, y, R, R * (e.squash || 1), (e.rot || 0) * DEG, 0, TAU);
    ctx.stroke();
  },
};

// ---------- corte em arco (meia-lua branca) ----------
FXD.slash = {
  life: 0.18,
  draw(ctx, e, age, env) {
    const k = age / e.life;
    const [x, y] = fxPos(e, env);
    const R = e.r || 90;
    const a0 = (e.a0 !== undefined ? e.a0 : -60) * DEG, a1 = (e.a1 !== undefined ? e.a1 : 60) * DEG;
    const sweep = Ease.o(Math.min(1, k * 2.2));
    const end = a0 + (a1 - a0) * sweep;
    const start = a0 + (a1 - a0) * Math.max(0, sweep - 0.75 - k * 0.3);
    const flip = e.face || 1;
    ctx.translate(x, y);
    ctx.scale(flip, 1);
    ctx.fillStyle = `rgba(${e.color || '255,255,255'},${(1 - k) * 0.92})`;
    ctx.beginPath();
    ctx.arc(0, 0, R, start, end);
    ctx.arc(R * 0.12, 0, R * 0.86, end, start, true);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = `rgba(255,255,255,${1 - k})`;
    ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(0, 0, R, start, end); ctx.stroke();
  },
};

// ---------- relâmpagos ----------
function boltPath(a, b, rr, disp, depth) {
  let pts = [a, b];
  let d = disp;
  for (let it = 0; it < depth; it++) {
    const np = [pts[0]];
    for (let i = 1; i < pts.length; i++) {
      const p = pts[i - 1], q = pts[i];
      const dx = q[0] - p[0], dy = q[1] - p[1];
      const L = Math.hypot(dx, dy) || 1;
      const off = (rr() * 2 - 1) * d;
      np.push([(p[0] + q[0]) / 2 - dy / L * off, (p[1] + q[1]) / 2 + dx / L * off]);
      np.push(q);
    }
    pts = np;
    d *= 0.55;
  }
  return pts;
}

function drawBolt(ctx, a, b, seed, alpha, width, opts = {}) {
  const rr = rng(seed);
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const pts = boltPath(a, b, rr, L * (opts.jag || 0.22), opts.depth || 5);
  ctx.save();
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (opts.glow !== false) {
    ctx.strokeStyle = `rgba(${opts.glowColor || '160,120,255'},${0.3 * alpha})`;
    ctx.lineWidth = 16 * width;
    poly(ctx, pts); ctx.stroke();
  }
  ctx.strokeStyle = `rgba(${opts.color || '255,226,90'},${alpha})`;
  ctx.lineWidth = 5 * width;
  poly(ctx, pts); ctx.stroke();
  ctx.strokeStyle = `rgba(255,255,250,${alpha})`;
  ctx.lineWidth = 2 * width;
  poly(ctx, pts); ctx.stroke();
  const nb = opts.branches !== undefined ? opts.branches : 3;
  for (let i = 0; i < nb; i++) {
    const idx = 2 + Math.floor(rr() * Math.max(1, pts.length - 4));
    const p = pts[Math.min(idx, pts.length - 1)];
    const dir = Math.atan2(b[1] - a[1], b[0] - a[0]) + (rr() < 0.5 ? -1 : 1) * (0.4 + rr() * 0.7);
    const bl = L * (0.12 + rr() * 0.22);
    const q = [p[0] + Math.cos(dir) * bl, p[1] + Math.sin(dir) * bl];
    const bp = boltPath(p, q, rr, bl * 0.3, 3);
    ctx.strokeStyle = `rgba(${opts.color || '255,226,90'},${alpha * 0.8})`;
    ctx.lineWidth = 2.5 * width;
    poly(ctx, bp); ctx.stroke();
    ctx.strokeStyle = `rgba(255,255,250,${alpha * 0.8})`;
    ctx.lineWidth = 1 * width;
    poly(ctx, bp); ctx.stroke();
  }
  ctx.restore();
}

FXD.bolt = {
  life: 0.3,
  draw(ctx, e, age, env) {
    const a = e.fa ? e.fa(env) : e.a;
    let b = e.fb ? e.fb(env) : e.b;
    if (e.grow) {
      const g = Ease.o(Math.min(1, age / e.grow));
      b = [lerp(a[0], b[0], g), lerp(a[1], b[1], g)];
    }
    const k = age / e.life;
    const flick = 0.75 + 0.25 * hash(env.frame * 3 + e.seed);
    const alpha = (e.fade === false ? 1 : 1 - k * k) * flick;
    drawBolt(ctx, a, b, e.seed + Math.floor(env.frame / (e.rate || 2)) * 7, alpha, e.w || 1, e);
    if (e.glowEnd) {
      ctx.globalCompositeOperation = 'lighter';
      const R = 60 * (e.w || 1);
      const g = ctx.createRadialGradient(b[0], b[1], 0, b[0], b[1], R);
      g.addColorStop(0, `rgba(255,250,200,${0.8 * alpha})`);
      g.addColorStop(1, 'rgba(160,120,255,0)');
      ctx.fillStyle = g; circle(ctx, b[0], b[1], R); ctx.fill();
    }
  },
};

// raio que desce do alto da tela até o ponto
FXD.skybolt = {
  life: 0.35,
  draw(ctx, e, age, env) {
    const b = fxPos(e, env);
    const cam = env.cam, V = env.V || Display.view;
    const top = cam.y - V.h / 2 / cam.s - 60;
    const rr = rng(e.seed);
    const a = [b[0] + (rr() - 0.5) * 160, top];
    const k = age / e.life;
    const g = Ease.o(Math.min(1, age / 0.04));
    const bb = [lerp(a[0], b[0], g), lerp(a[1], b[1], g)];
    const alpha = (1 - k * k) * (0.7 + 0.3 * hash(env.frame + e.seed));
    drawBolt(ctx, a, bb, e.seed + Math.floor(env.frame / 2) * 3, alpha, e.w || 1.8, { jag: 0.12, depth: 6, branches: 5 });
    ctx.globalCompositeOperation = 'lighter';
    const R = 120 * (e.w || 1.8) / 1.8;
    const gr = ctx.createRadialGradient(b[0], b[1], 0, b[0], b[1], R);
    gr.addColorStop(0, `rgba(255,250,210,${alpha})`);
    gr.addColorStop(0.4, `rgba(200,170,255,${0.4 * alpha})`);
    gr.addColorStop(1, 'rgba(150,110,255,0)');
    ctx.fillStyle = gr; circle(ctx, b[0], b[1], R); ctx.fill();
  },
};

// ---------- cristais de gelo ----------
function drawCrystal(ctx, x, y, h, w, lean, alpha, opt = {}) {
  if (h < 1) return;
  const tip = [x + lean, y - h];
  const L = [x - w, y], R = [x + w, y];
  const midL = [x - w * 0.72 + lean * 0.35, y - h * 0.38];
  const midR = [x + w * 0.7 + lean * 0.35, y - h * 0.34];
  ctx.globalAlpha = alpha;
  const g = ctx.createLinearGradient(x, y, tip[0], tip[1]);
  g.addColorStop(0, opt.c0 || '#5fc0ec');
  g.addColorStop(0.55, opt.c1 || '#a9e7ff');
  g.addColorStop(1, opt.c2 || '#f4feff');
  ctx.fillStyle = g;
  poly(ctx, [L, midL, tip, midR, R]); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = opt.edge || '#2b86b8'; ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  poly(ctx, [[x - w * 0.15, y], midL, tip, [x + w * 0.1 + lean * 0.2, y - h * 0.3]]); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 1.2;
  poly(ctx, [[x + w * 0.1, y], tip]); ctx.stroke();
  ctx.globalAlpha = 1;
}

// prisão de cristal que segue o lutador congelado
FXD.encase = {
  layer: 'front', life: 3,
  draw(ctx, e, age, env) {
    const rr = rng(e.seed);
    const base = fxPos(e, env);
    const x0 = base[0];
    ctx.translate(0, base[1]);
    const H = e.h || 190;
    const grow = Ease.back(Math.min(1, age / 0.14));
    const end = e.alive ? e.alive() : true;
    if (!end) { e.life = Math.min(e.life, age + 0.01); return; }
    const w = (e.w || 84) * 0.62, Hh = H * grow;
    const blk = [[x0 - w, 4], [x0 - w - 10, -Hh * 0.5], [x0 - w * 0.45, -Hh * 0.98], [x0 + w * 0.35, -Hh * 1.04], [x0 + w + 8, -Hh * 0.62], [x0 + w, 4]];
    const g = ctx.createLinearGradient(x0 - w, -Hh, x0 + w, 0);
    g.addColorStop(0, 'rgba(215,246,255,0.55)');
    g.addColorStop(1, 'rgba(110,196,238,0.45)');
    ctx.fillStyle = g;
    poly(ctx, blk); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#2f8fc4'; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 2;
    poly(ctx, [[x0 - w * 0.6, -Hh * 0.2], [x0 - w * 0.2, -Hh * 0.85]]); ctx.stroke();
    poly(ctx, [[x0 + w * 0.5, -Hh * 0.3], [x0 + w * 0.7, -Hh * 0.55]]); ctx.stroke();
    const n = 6, cr = [];
    for (let i = 0; i < n; i++) {
      const u = i / (n - 1);
      cr.push({ x: x0 + (u - 0.5) * (e.w || 84) + (rr() - 0.5) * 14, h: H * (0.3 + rr() * 0.3), w: 12 + rr() * 10, lean: (u - 0.5) * 40 + (rr() - 0.5) * 20 });
    }
    for (const c of cr) drawCrystal(ctx, c.x, 4, c.h * grow, c.w, c.lean, 0.85, { c0: 'rgba(95,192,236,0.85)', c1: 'rgba(169,231,255,0.8)', c2: 'rgba(244,254,255,0.9)' });
  },
};

// ---------- redemoinho de vento ----------
FXD.wind = {
  life: 0.6,
  draw(ctx, e, age, env) {
    const [x, y] = fxPos(e, env);
    const k = age / e.life;
    const rr = rng(e.seed);
    const R = (e.r || 80);
    ctx.lineCap = 'round';
    for (let i = 0; i < (e.n || 5); i++) {
      const r0 = R * (0.55 + rr() * 0.6) * (0.8 + k * 0.4);
      const a0 = rr() * TAU + age * (e.spin || 14) * (e.cw === false ? -1 : 1);
      const span = 0.9 + rr() * 1.3;
      const al = (1 - k) * Math.min(1, age / 0.06) * (e.alpha || 0.8);
      ctx.strokeStyle = `rgba(${e.color || '255,255,255'},${al})`;
      ctx.lineWidth = (e.w || 3) * (0.6 + rr());
      ctx.beginPath();
      ctx.ellipse(x, y, r0, r0 * (e.squash || 0.45), (e.tilt || 0) * DEG, a0, a0 + span);
      ctx.stroke();
    }
  },
};

// ---------- energia convergindo (carregando) ----------
FXD.charge = {
  life: 1.0,
  draw(ctx, e, age, env) {
    const [x, y] = fxPos(e, env);
    const rr = rng(e.seed);
    const n = e.n || 26;
    const col = e.color || '200,245,255';
    ctx.lineCap = 'round';
    const env0 = Math.min(1, age / 0.15) * Math.min(1, (e.life - age) / 0.15);
    for (let i = 0; i < n; i++) {
      const ang = rr() * TAU;
      const R0 = (e.r || 160) * (0.6 + rr() * 0.6);
      const ph = rr();
      const rate = 1.6 + rr() * 1.2;
      const f = (age * rate + ph) % 1;
      const rad = R0 * Math.pow(1 - f, 1.4);
      const px = x + Math.cos(ang) * rad, py = y + Math.sin(ang) * rad * (e.squash || 1);
      const L = 6 + 22 * (1 - f);
      ctx.strokeStyle = `rgba(${col},${env0 * Math.min(1, f * 4) * 0.9})`;
      ctx.lineWidth = (e.w || 2.4);
      ctx.beginPath(); ctx.moveTo(px, py);
      ctx.lineTo(px + Math.cos(ang) * L, py + Math.sin(ang) * L * (e.squash || 1)); ctx.stroke();
    }
  },
};

// ---------- ideograma gigante atrás do personagem ----------
const GLYPH_FONT = '"Kaiti SC","STKaiti","KaiTi","BiauKai","Hiragino Mincho ProN","PingFang SC","Microsoft YaHei","Noto Serif CJK SC","Noto Sans CJK SC","WenQuanYi Zen Hei",serif';
FXD.glyph = {
  layer: 'back', life: 1.4,
  draw(ctx, e, age, env) {
    const [x, y] = fxPos(e, env);
    const al = Math.min(1, age / 0.1) * Math.min(1, (e.life - age) / 0.35) * (e.alpha || 0.55);
    const sc = 1.3 - 0.3 * Ease.o(Math.min(1, age / 0.3));
    ctx.translate(x, y);
    ctx.scale(sc, sc);
    ctx.font = `${e.size || 300}px ${GLYPH_FONT}`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = `rgba(${e.color || '120,210,245'},${al})`;
    ctx.fillText(e.ch, 0, 0);
    ctx.lineWidth = 4;
    ctx.strokeStyle = `rgba(255,255,255,${al})`;
    ctx.strokeText(e.ch, 0, 0);
  },
};

// ---------- selo octogonal no chão (bagua) ----------
const TRIGRAMS = [[1, 1, 1], [0, 1, 1], [1, 0, 1], [0, 0, 1], [1, 1, 0], [0, 1, 0], [1, 0, 0], [0, 0, 0]];
FXD.seal = {
  layer: 'back', life: 3,
  draw(ctx, e, age, env) {
    const [x, y] = fxPos(e, env);
    const g0 = Ease.back(Math.min(1, age / 0.35));
    const fade = Math.min(1, (e.life - age) / 0.4);
    const R = (e.r || 150) * g0;
    const sq = e.squash || 0.2;
    const rot = age * (e.spin || 0.9);
    const col = e.color || '40,150,210';
    const g = ctx.createRadialGradient(x, y, 0, x, y, R * 1.1);
    g.addColorStop(0, `rgba(220,248,255,${0.6 * fade})`);
    g.addColorStop(1, 'rgba(120,210,250,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.ellipse(x, y, R * 1.1, R * 1.1 * sq, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = `rgba(${col},${0.9 * fade})`;
    for (const [rf, lw] of [[1, 3], [0.86, 1.6], [0.5, 2]]) {
      ctx.lineWidth = lw;
      ctx.beginPath(); ctx.ellipse(x, y, R * rf, R * rf * sq, 0, 0, TAU); ctx.stroke();
    }
    for (let i = 0; i < 8; i++) {
      const a = rot + i / 8 * TAU;
      const tri = TRIGRAMS[i];
      for (let j = 0; j < 3; j++) {
        const rr0 = R * (0.6 + j * 0.075), half = 0.16;
        const segs = tri[j] ? [[-half, half]] : [[-half, -0.03], [0.03, half]];
        for (const [s0, s1] of segs) {
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(x + Math.cos(a + s0) * rr0, y + Math.sin(a + s0) * rr0 * sq);
          ctx.lineTo(x + Math.cos(a + s1) * rr0, y + Math.sin(a + s1) * rr0 * sq);
          ctx.stroke();
        }
      }
    }
    ctx.fillStyle = `rgba(235,252,255,${0.9 * fade})`;
    ctx.beginPath(); ctx.ellipse(x, y, R * 0.3, R * 0.3 * sq, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = `rgba(${col},${0.9 * fade})`;
    ctx.beginPath(); ctx.ellipse(x, y, R * 0.3, R * 0.3 * sq, 0, rot * 2, rot * 2 + Math.PI); ctx.fill();
  },
};

// ---------- texto curto no mundo (APARO!, CONTRA!) ----------
FXD.popText = {
  layer: 'front', life: 0.9,
  draw(ctx, e, age, env) {
    const [x, y] = fxPos(e, env);
    const k = age / e.life;
    const s = (e.size || 34) * (1 + 0.5 * (1 - Ease.o(Math.min(1, age / 0.12))));
    const al = Math.min(1, (1 - k) * 3);
    ctx.translate(x, y - 30 * Ease.o(k));
    ctx.rotate((e.tilt || -6) * DEG);
    ctx.font = `900 ${s}px Impact, "Arial Black", "Helvetica Neue", sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.lineWidth = s * 0.2;
    ctx.strokeStyle = `rgba(15,15,18,${al})`;
    ctx.strokeText(e.text, 0, 0);
    ctx.fillStyle = `rgba(${e.color || '255,255,255'},${al})`;
    ctx.fillText(e.text, 0, 0);
  },
};

// ---------- linhas de velocidade (tela) ----------
FXD.speedlines = {
  layer: 'screen', life: 0.4,
  draw(ctx, e, age, env) {
    const V = (env && env.V) || Display.view, K = V.h / 1080;
    const rr = rng(e.seed + Math.floor(age * 30));
    const k = age / e.life;
    const al = Math.sin(k * Math.PI) * (e.alpha || 0.5);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.strokeStyle = `rgba(255,255,255,${al})`;
    ctx.lineCap = 'round';
    for (let i = 0; i < (e.n || 18); i++) {
      const y = V.y + rr() * V.h;
      const x = V.x + rr() * V.w;
      const L = (160 + rr() * 380) * K;
      ctx.lineWidth = (1.5 + rr() * 3) * K;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + (e.dir || 1) * L, y); ctx.stroke();
    }
  },
};
