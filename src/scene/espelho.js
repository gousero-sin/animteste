// The Ocean Dawn · Espelho: a superfície d'água dos cenários (só apresentação; a simulação nunca lê isto).
// Uma lâmina 1D de molas (até 96 células) no plano da luta, com respingos, espuma, anéis e o reflexo dos lutadores.
// O reflexo é barato: só a silhueta do esqueleto já calculado de cada vista (G.views[i].S), espelhada na linha d'água e
// ondulada por coluna; o lutador nunca é redesenhado. Cáusticas e raios de luz são folhas do Biombo pintadas uma vez e
// só coladas (deslizando) com alpha. A água da Iara (tdeSurface) é outra coisa e não é tocada.
// Plano: docs/plano-ocean-dawn.md §3.1. Uso típico num cenário:
//   const agua = Espelho.make({ x0: -1400, x1: 1400, cells: 96, y: 0, tension: 0.03, damp: 0.985 });
//   step(dt, G)            agua.step(dt, G)                  (molas, gotas, pés na água; congela no hitstop)
//   onEvent(e, G)          agua.onEvent(e, G)                (pouso, queda, corpo jogado, dash: respingos prontos)
//   floor(ctx, t, cam, V)  agua.drawBack(ctx, cam, V, t)     (corpo d'água, reflexo, cáusticas; atrás dos lutadores)
//   front(ctx, t, cam, V)  agua.drawFront(ctx, cam, V, t)    (linha d'água, espuma, respingos; nunca acima do joelho)
// drawBack e drawFront desenham em coordenadas do mundo: chame-os com a câmera já aplicada (é como floor e front vêm).
'use strict';

const ESP_DT = 1 / 60;
const ESP_SEED = 4243;
const ESP_MAX_CELLS = 96;     // tetos da §3.1
const ESP_MAX_DROPS = 80;
const ESP_MAX_FOAM = 64;     // a esteira de dois lutadores andando na água funda gasta ~50
const ESP_MAX_RINGS = 16;
const ESP_MAX_CROWNS = 6;      // coroas de respingo (lâminas d'água que sobem e caem)
const ESP_TRAIL_N = 22, ESP_TRAIL_DT = 1 / 20, ESP_TRAIL_LIFE = 1.3; // rastro da esteira em V: pontos por lutador
const ESP_KNEE = 40;          // nada da frente passa desta altura acima do chão (o joelho de um lutador em pé)
const ESP_DEEP_MAX = 32;      // fundura máxima desenhada no plano da luta: sobra espaço para a crista sem passar do joelho
const ESP_WET_K = 0.08;       // fundura a partir da qual a onda aparece inteira (a beira da água fica lisa)
const ESP_SHORE = 0.22;       // fundura em que a água já cobre o chão até a frente da tela
const ESP_SPREAD = 0.22, ESP_PASSES = 4;
const ESP_KICK = 9;           // empurrão de um respingo de força 1 na velocidade da superfície (unidades por quadro)
const ESP_H_MAX = 14;         // a superfície nunca passa disto para cima ou para baixo
const ESP_GRAV = 2000;
const ESP_CAUS = [0, 0, 640, 420];   // folha de cáusticas (já em perspectiva: as células achatam para a frente)
const ESP_RAYS = [0, 0, 900, 460];   // folha de raios de luz
const ESP_FEET = ['fF', 'fB'];
const ESP_BONES = [['hip', 'neck', 'tw'], ['sh', 'eB', 'lw'], ['eB', 'hB', 'lw'], ['sh', 'eF', 'lw'], ['eF', 'hF', 'lw'],
  ['hip', 'kB', 'lw'], ['kB', 'fB', 'lw'], ['hip', 'kF', 'lw'], ['kF', 'fF', 'lw']];
const ESP_REFL_JOINTS = ['hip', 'neck', 'sh', 'head', 'eF', 'hF', 'eB', 'hB', 'kF', 'fF', 'kB', 'fB', 'tip', 'butt'];
const ESP_JI = Object.fromEntries(ESP_REFL_JOINTS.map((j, i) => [j, i]));

// noite e dia; o cenário escreve agua.k (0 a 1, do Relógio da Alvorada) e agua.light (a cor da luz)
const ESP_PALETTE = {
  day: { top: [126, 214, 214], mid: [64, 170, 186], deep: [22, 104, 140], refl: [16, 40, 58], line: [240, 253, 255], foam: [255, 255, 255], drop: [52, 138, 168] },
  night: { top: [70, 98, 140], mid: [38, 62, 104], deep: [14, 26, 58], refl: [8, 12, 26], line: [196, 214, 244], foam: [214, 228, 248], drop: [96, 128, 186] },
};
const ESP_ALPHA = [0.34, 0.5, 0.7];  // corpo d'água: na linha, logo à frente e lá na frente da tela

const espMix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const espRgba = (c, a) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a < 0 ? 0 : a > 1 ? 1 : +a.toFixed(3)})`;
const espSstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const espRng = seed => (typeof rng === 'function' ? rng(seed) : (() => { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); })());
// fração entre dois passos da simulação, a mesma que o laço da luta passa ao render (main.js: G.acc / STEP_MS, também na
// câmera lenta). Sem laço (capturas com GAME.run) G.acc fica 0 e o render usa 1
const espAlpha = G => (G && G.acc > 0 && typeof STEP_MS !== 'undefined' ? Math.min(1, G.acc / STEP_MS) : 1);

// ---------- folhas do Biombo (pintadas uma vez; nada animado dentro) ----------
// cáusticas: a rede de luz do fundo é um diagrama de Voronoi feito no chão e projetado em perspectiva (as fileiras de
// cima, longe, achatam). Não é um laço por célula (isso lê como seixo ou gelo): cada aresta é um fio torto desenhado
// uma vez, com força tirada de um campo de manchas (uns trechos acesos, outros apagados, fios que somem no meio) e um
// ponto mais forte onde os fios se cruzam. Repete na horizontal
const ESP_CAUS_CELL = 50, ESP_CAUS_DEPTH = 520;

function espCausticPoints(rr, W, cell) {
  const pts = [], cols = Math.round(W / cell), rows = Math.round(ESP_CAUS_DEPTH / cell);
  for (let r = -1; r <= rows; r++) {
    for (let k = 0; k < cols; k++) pts.push([(k + 0.05 + rr() * 0.9) * (W / cols), (r + 0.05 + rr() * 0.9) * cell]);
  }
  return pts;
}

// célula de Voronoi do ponto p: recorta um quadrado pelos semiplanos dos vizinhos (Sutherland–Hodgman)
function espVoronoiCell(p, others, cell) {
  const R = cell * 2;
  let poly = [[p[0] - R, p[1] - R], [p[0] + R, p[1] - R], [p[0] + R, p[1] + R], [p[0] - R, p[1] + R]];
  for (const q of others) {
    const nx = q[0] - p[0], ny = q[1] - p[1], d2 = nx * nx + ny * ny;
    if (d2 < 1e-6 || d2 > R * R * 4) continue;
    const c = (nx * (p[0] + q[0]) + ny * (p[1] + q[1])) / 2, out = [];
    for (let i = 0; i < poly.length; i++) {
      const a = poly[i], b = poly[(i + 1) % poly.length], da = nx * a[0] + ny * a[1] - c, db = nx * b[0] + ny * b[1] - c;
      if (da <= 0) out.push(a);
      if ((da <= 0) !== (db <= 0)) { const t = da / (da - db); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
    }
    poly = out;
    if (poly.length < 3) break;
  }
  return poly;
}

// campo de manchas (0 a 1), periódico em x com período W: onde a luz junta e onde some
function espCausticField(x, z, W, ph) {
  const u = (x / W) * Math.PI * 2;
  const a = Math.sin(u * 2 + ph) * Math.cos(z * 0.012 + ph * 1.7), b = Math.sin(u * 3 - z * 0.009 + ph * 0.6), c = Math.sin(u * 5 + z * 0.02 + ph * 2.3);
  return Math.min(1, Math.max(0, 0.5 + 0.38 * a + 0.24 * b + 0.12 * c));
}

// pinta uma rede: seed e cell mudam a rede (as duas camadas não são a mesma rede deslocada)
function espCausticsPaint(seed, cell, ph) {
  return c => {
    const rr = espRng(seed), [, , W, H] = ESP_CAUS, base = espCausticPoints(rr, W, cell);
    const all = [];
    for (const off of [-W, 0, W]) for (const p of base) all.push([p[0] + off, p[1]]);
    const proj = (x, z) => [x, 3 + (H - 6) * Math.pow(Math.min(1, Math.max(0, z / ESP_CAUS_DEPTH)), 1.55)];
    const seen = new Set(), edges = [], knots = [];
    for (const p of base) {
      if (p[1] < -cell || p[1] > ESP_CAUS_DEPTH + cell) continue;
      const near = all.filter(q => Math.abs(q[0] - p[0]) < cell * 3 && Math.abs(q[1] - p[1]) < cell * 3);
      const poly = espVoronoiCell(p, near, cell);
      for (let i = 0; i < poly.length; i++) {
        const A = poly[i], B = poly[(i + 1) % poly.length];
        const mx = ((A[0] + B[0]) / 2 % W + W) % W, mz = (A[1] + B[1]) / 2, key = `${Math.round(mx)}:${Math.round(mz)}`;
        if (seen.has(key)) continue;
        seen.add(key);
        edges.push([A, B]);
        knots.push(A);
      }
    }
    // cada fio: força pelo campo, curva própria; fio fraco às vezes some (a rede fica quebrada, não um ladrilho)
    const fios = edges.map(([A, B]) => {
      const mx = (A[0] + B[0]) / 2, mz = (A[1] + B[1]) / 2, f = espCausticField(mx, mz, W, ph), roll = rr();
      return { A, B, mx, mz, f, roll, skip: f < 0.3 && roll < 0.75 };
    });
    c.lineCap = 'round';
    for (const pass of [0, 1]) {
      for (const { A, B, mx, mz, f, roll, skip } of fios) {
        if (skip) continue;
        const v = Math.min(1, Math.max(0, mz / ESP_CAUS_DEPTH)), len = Math.hypot(B[0] - A[0], B[1] - A[1]);
        const nx = -(B[1] - A[1]) / (len || 1), nz = (B[0] - A[0]) / (len || 1), bow = (roll - 0.5) * len * 0.45;
        const w = (0.45 + 1.7 * v) * (0.55 + 0.9 * f);
        for (const off of [-W, 0, W]) {
          const a = proj(A[0] + off, A[1]), b = proj(B[0] + off, B[1]), m = proj(mx + off + nx * bow, mz + nz * bow);
          if (Math.max(a[0], b[0]) < -4 || Math.min(a[0], b[0]) > W + 4) continue;
          c.beginPath(); c.moveTo(a[0], a[1]); c.quadraticCurveTo(m[0], m[1], b[0], b[1]);
          if (pass === 0) { c.strokeStyle = `rgba(255,255,255,${(0.05 + 0.12 * f).toFixed(3)})`; c.lineWidth = w * 3.2; }
          else { c.strokeStyle = `rgba(255,255,255,${(0.08 + 0.82 * f * f).toFixed(3)})`; c.lineWidth = w; }
          c.stroke();
        }
      }
    }
    // nós: onde os fios se cruzam a luz junta
    for (const K of knots) {
      const f = espCausticField(K[0], K[1], W, ph);
      if (f < 0.45) continue;
      const v = Math.min(1, Math.max(0, K[1] / ESP_CAUS_DEPTH)), r = (0.7 + 1.8 * v) * f;
      c.fillStyle = `rgba(255,255,255,${(0.5 * f).toFixed(3)})`;
      for (const off of [-W, 0, W]) {
        const q = proj(K[0] + off, K[1]);
        if (q[0] < -4 || q[0] > W + 4) continue;
        c.beginPath(); c.ellipse(q[0], q[1], r * 1.4, r * (0.5 + 0.5 * v), 0, 0, Math.PI * 2); c.fill();
      }
    }
  };
}
const espPaintCaustics = espCausticsPaint(ESP_SEED + 7, ESP_CAUS_CELL, 0.4);
const espPaintCaustics2 = espCausticsPaint(ESP_SEED + 19, ESP_CAUS_CELL * 1.45, 2.1);

// raios: faixas inclinadas e macias, mais fortes perto da linha d'água
function espPaintRays(c) {
  const rr = espRng(ESP_SEED + 11), [, , W, H] = ESP_RAYS;
  for (let i = 0; i < 9; i++) {
    const x = (i / 9) * W + rr() * 60, w = 24 + rr() * 70, lean = 140 + rr() * 80, a = 0.18 + rr() * 0.3;
    const g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, `rgba(255,255,255,${a})`); g.addColorStop(0.55, `rgba(255,255,255,${a * 0.35})`); g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g;
    for (const off of [-W, 0, W]) {
      c.beginPath(); c.moveTo(x + off, 0); c.lineTo(x + off + w, 0); c.lineTo(x + off + w * 1.6 + lean, H); c.lineTo(x + off + lean, H); c.closePath(); c.fill();
    }
  }
}

// ---------- a superfície ----------
class EspSurface {
  constructor(o = {}) {
    this.x0 = o.x0 !== undefined ? o.x0 : -1400;
    this.x1 = o.x1 !== undefined ? o.x1 : 1400;
    this.n = Math.max(8, Math.min(ESP_MAX_CELLS, (o.cells | 0) || ESP_MAX_CELLS));
    this.dx = (this.x1 - this.x0) / (this.n - 1);
    this.y = o.y || 0;
    this.tension = o.tension !== undefined ? o.tension : 0.03;
    this.damp = o.damp !== undefined ? o.damp : 0.985;
    this.spread = o.spread !== undefined ? o.spread : ESP_SPREAD;
    this.deep = Math.min(o.deep !== undefined ? o.deep : 30, ESP_DEEP_MAX);
    this.near = o.near !== undefined ? o.near : 420;
    this.level = o.level !== undefined ? o.level : 0.4;
    this.depthAt = typeof o.depthAt === 'function' ? o.depthAt : null;
    this.film = o.film || 0;
    this.reflect = o.reflect !== undefined ? o.reflect : 1;
    this.caustics = o.caustics !== undefined ? o.caustics : 1;
    this.rays = o.rays !== undefined ? o.rays : 0.6;
    this.alpha = o.alpha || ESP_ALPHA;
    this.palette = o.palette || ESP_PALETTE;
    this.track = o.track !== false;
    this.soak = o.soak !== false;
    this.onSplash = typeof o.onSplash === 'function' ? o.onSplash : null;
    this.key = o.key || 'esp';
    this.adopt = o.tide !== false; // a água do chão da Iara vira um monte deste mar (sem a tinta escura)
    this.seed = o.seed || ESP_SEED;
    this.k = 1; this.light = [255, 244, 228]; this.sunX = null; this.glint = 0;
    const F = () => new Float32Array(this.n);
    this.h = F(); this.v = F(); this.lt = F(); this.rt = F();
    this.top = F(); this.bot = F(); this.dn = F(); this.xs = F();
    for (let i = 0; i < this.n; i++) this.xs[i] = this.x0 + i * this.dx;
    this.drops = Array.from({ length: ESP_MAX_DROPS }, () => ({ x: 0, y: 0, vx: 0, vy: 0, s: 1, age: 0, front: false, streak: false }));
    this.foam = Array.from({ length: ESP_MAX_FOAM }, () => ({ x: 0, off: 0, voff: 0, r: 0, vx: 0, age: 0, life: 1 }));
    this.rings = Array.from({ length: ESP_MAX_RINGS }, () => ({ x: 0, r: 0, vr: 0, age: 0, life: 1, a: 1 }));
    this.crowns = Array.from({ length: ESP_MAX_CROWNS }, () => ({ x: 0, w: 0, h: 0, age: 0, life: 1, dir: 0, seed: 0 }));
    this.mirror = ESP_REFL_JOINTS.map(() => [0, 0]);
    this.trk = { ready: false, px: new Float32Array(4), py: new Float32Array(4), spray: [0, 0], foamT: [0, 0], wading: [0, 0], wake: [0, 0], wdir: [1, 1], wx: [0, 0],
      trailT: [0, 0], tn: [0, 0], tx: [new Float32Array(ESP_TRAIL_N), new Float32Array(ESP_TRAIL_N)],
      ta: [new Float32Array(ESP_TRAIL_N), new Float32Array(ESP_TRAIL_N)], tw: [new Float32Array(ESP_TRAIL_N), new Float32Array(ESP_TRAIL_N)] };
    this.i0 = 0; this.i1 = 0;
    this.reset();
  }

  // estado dinâmico de volta ao repouso (partida nova); a configuração fica
  reset() {
    this.h.fill(0); this.v.fill(0);
    this.nd = 0; this.nf = 0; this.nr = 0; this.nc = 0;
    this.t = 0; this.acc = 0;
    this.rr = espRng(this.seed);
    const T = this.trk;
    T.ready = false; T.spray.fill(0); T.foamT.fill(0); T.wading.fill(0); T.wake.fill(0); T.wdir.fill(1); T.trailT.fill(0); T.tn.fill(0);
    this.sk = null; this.skKey = '';
    this.splashes = 0;
    this.M = null;
  }

  // ---------- consultas ----------
  depth(x) {
    if (x < this.x0 || x > this.x1) return 0;
    const d = this.depthAt ? this.depthAt(x, this.level) : this.level;
    return d > 0 ? (d < 1 ? d : 1) : 0;
  }
  hAt(x) {
    const u = (x - this.x0) / this.dx, i = Math.floor(u);
    if (i < 0) return this.h[0];
    if (i >= this.n - 1) return this.h[this.n - 1];
    return this.h[i] + (this.h[i + 1] - this.h[i]) * (u - i);
  }
  // y da linha d'água desenhada em x (y cresce para baixo; o chão da luta é this.y)
  surfaceY(x) { return this.surfaceYd(x, this.depth(x)); }
  surfaceYd(x, d) {
    if (d <= 0) return this.y;
    const y = this.y - this.deep * d - this.hAt(x) * Math.min(1, d / ESP_WET_K);
    return Math.max(this.y - ESP_KNEE + 2, y);
  }
  count() { return { drops: this.nd, foam: this.nf, rings: this.nr, crowns: this.nc }; }
  energy() { let e = 0; for (let i = 0; i < this.n; i++) e += this.h[i] * this.h[i] + this.v[i] * this.v[i]; return e; }

  // ---------- respingo ----------
  // forca: 0,1 passo, 0,3 pouso, 0,6 a 1 corpo jogado; o: { kind, slot, dir (−1|1 joga para um lado), wide, force }
  splash(x, forca, o = {}) {
    const d = this.depth(x);
    if (d <= 0.01 && !o.force) return 0;
    const f = Math.min(1.5, Math.max(0, forca || 0));
    if (f <= 0) return 0;
    this.kick(x, f * ESP_KICK * (0.5 + 0.5 * Math.min(1, d * 3)), o.wide || 1);
    const sy = this.surfaceYd(x, d);
    this.burst(x, sy, f, o.dir || 0, o.wide || 1);
    this.addRing(x, 18 + 30 * f, 90 + 220 * f, 0.6 + 0.5 * f);
    if (f > 0.5) this.addRing(x, 8, 60 + 120 * f, 0.9);
    if (f > 0.25) this.addCrown(x, (22 + 46 * f) * Math.sqrt(o.wide || 1), 50 + 170 * f, 0.32 + 0.3 * f, o.dir || 0);
    else if (o.kind === 'step') this.addCrown(x, 14 + 26 * f, 26 + 70 * f, 0.28, o.dir || 0, 2); // passo: copinho d'água em volta do pé
    for (let i = 0, n = Math.round(2 + 5 * f); i < n; i++) this.addFoam(x + (this.rr() - 0.5) * 60 * (o.wide || 1) * (0.5 + f), this.rr() * (0.3 + f * 0.7), 6 + this.rr() * 10 * (0.6 + f), (this.rr() - 0.5) * 40, 1.2 + f * 1.6);
    this.splashes++;
    if (this.soak && o.slot !== undefined && f >= 0.5 && typeof Molhado !== 'undefined') Molhado.wet(o.slot, Math.min(1, f * 0.9));
    if (this.onSplash) this.onSplash(x, f, o.kind || 'splash', o.slot);
    return f;
  }

  // empurra a superfície para baixo em volta de x (sino de ±2 células, mais largo com wide)
  kick(x, amt, wide = 1) {
    const u = (x - this.x0) / this.dx, c = Math.round(u), R = Math.max(1, Math.round(2 * wide));
    for (let i = c - R; i <= c + R; i++) {
      if (i < 0 || i >= this.n) continue;
      const w = Math.exp(-((i - u) * (i - u)) / (R * R * 0.5));
      this.v[i] -= amt * w;
    }
  }

  burst(x, sy, f, dir, wide) {
    const rr = this.rr, n = Math.round(4 + 20 * f), crown = f > 0.55 ? Math.round(6 + 8 * f) : 0;
    for (let i = 0; i < n; i++) {
      const a = (rr() - 0.5) * (0.5 + 0.8 * rr()) + dir * 0.35, sp = (240 + 900 * f) * (0.35 + 0.65 * rr());
      this.addDrop(x + (rr() - 0.5) * 24 * wide, sy - 1, Math.sin(a) * sp, -Math.cos(a) * sp, 1.4 + rr() * 2.4 * (0.5 + f), rr() < 0.45, false);
    }
    for (let i = 0; i < crown; i++) {
      const side = i % 2 ? 1 : -1, a = side * (0.15 + rr() * 0.45) + dir * 0.25, sp = (700 + 700 * f) * (0.6 + 0.4 * rr());
      this.addDrop(x + side * (10 + rr() * 26) * wide, sy - 2, Math.sin(a) * sp, -Math.cos(a) * sp, 2.2 + rr() * 2, false, true);
    }
  }

  addDrop(x, y, vx, vy, s, front, streak) {
    if (this.nd >= ESP_MAX_DROPS) return;
    const p = this.drops[this.nd++];
    p.x = x; p.y = y; p.vx = vx; p.vy = vy; p.s = s; p.age = 0; p.front = front; p.streak = streak;
  }
  // off = quanto abaixo da linha d'água (×26, para a frente da tela); voff = quanto desce por segundo (braço da esteira)
  addFoam(x, off, r, vx, life, voff = 0) {
    if (this.nf >= ESP_MAX_FOAM) { this.foam.push(this.foam.shift()); this.nf--; } // a mais velha some
    const q = this.foam[this.nf++];
    q.x = x; q.off = off; q.voff = voff; q.r = r; q.vx = vx; q.age = 0; q.life = life;
  }
  // fat > 1: lâminas mais grossas e menos abertas (o copinho d'água de um passo, em vez de espinhos)
  addCrown(x, w, h, life, dir, fat = 1) {
    if (this.nc >= ESP_MAX_CROWNS) { this.crowns.push(this.crowns.shift()); this.nc--; }
    const c = this.crowns[this.nc++];
    c.x = x; c.w = w; c.h = h; c.age = 0; c.life = life; c.dir = dir; c.seed = this.rr() * 100; c.fat = fat;
  }
  addRing(x, r, vr, life) {
    if (this.nr >= ESP_MAX_RINGS) { this.rings.push(this.rings.shift()); this.nr--; }
    const g = this.rings[this.nr++];
    g.x = x; g.r = r; g.vr = vr; g.age = 0; g.life = life; g.a = 1;
  }

  // ---------- passo ----------
  step(dt, G) {
    if (G && G.M && G.M !== this.M) { if (this.M) this.reset(); this.M = G.M; }
    if (G) { this.views = G.views || null; this.G = G; }
    if (G && G.M && G.M.hitstop > 0) return; // congela junto com os lutadores
    this.acc = Math.min(this.acc + (dt || 0), ESP_DT * 4);
    let n = 0;
    while (this.acc >= ESP_DT - 1e-9) { this.acc -= ESP_DT; this.sub(ESP_DT); n++; }
    if (n && this.track && this.views) this.trackViews(ESP_DT * n);
  }

  sub(dt) {
    this.t += dt;
    this.springs();
    this.stepDrops(dt);
    this.stepFoam(dt);
  }

  springs() {
    const { h, v, lt, rt, n } = this, k = this.tension, damp = this.damp, sp = this.spread;
    for (let i = 0; i < n; i++) { v[i] = (v[i] - k * h[i]) * damp; h[i] += v[i]; }
    for (let p = 0; p < ESP_PASSES; p++) {
      for (let i = 0; i < n; i++) {
        lt[i] = i > 0 ? sp * (h[i] - h[i - 1]) : 0;
        rt[i] = i < n - 1 ? sp * (h[i] - h[i + 1]) : 0;
      }
      for (let i = 0; i < n; i++) {
        if (i > 0) { v[i - 1] += lt[i] * 0.5; h[i - 1] += lt[i] * 0.5; }
        if (i < n - 1) { v[i + 1] += rt[i] * 0.5; h[i + 1] += rt[i] * 0.5; }
      }
    }
    for (let i = 0; i < n; i++) {
      if (h[i] > ESP_H_MAX) { h[i] = ESP_H_MAX; if (v[i] > 0) v[i] = 0; }
      else if (h[i] < -ESP_H_MAX) { h[i] = -ESP_H_MAX; if (v[i] < 0) v[i] = 0; }
    }
  }

  stepDrops(dt) {
    for (let i = this.nd - 1; i >= 0; i--) {
      const p = this.drops[i];
      p.vy += ESP_GRAV * dt; p.vx *= 1 - 0.6 * dt;
      p.x += p.vx * dt; p.y += p.vy * dt; p.age += dt;
      const d = this.depth(p.x), floor = d > 0 ? this.surfaceYd(p.x, d) : this.y;
      if ((p.vy > 0 && p.y >= floor) || p.age > 3) {
        if (d > 0.02 && p.age <= 3) { this.kick(p.x, p.s * 0.06, 0.6); if (p.s > 2.6 && this.rr() < 0.35) this.addRing(p.x, 3, 40 + p.s * 10, 0.4); }
        this.drops[i] = this.drops[this.nd - 1]; this.drops[this.nd - 1] = p; this.nd--;
      }
    }
  }

  stepFoam(dt) {
    for (let i = this.nf - 1; i >= 0; i--) {
      const q = this.foam[i];
      q.age += dt; q.x += q.vx * dt; q.vx *= 1 - 0.9 * dt; q.r += 4 * dt; q.off += q.voff * dt;
      if (q.age >= q.life) { this.foam.splice(i, 1); this.foam.push(q); this.nf--; }
    }
    for (let i = this.nc - 1; i >= 0; i--) {
      const c = this.crowns[i];
      c.age += dt;
      if (c.age >= c.life) { this.crowns.splice(i, 1); this.crowns.push(c); this.nc--; }
    }
    for (let i = this.nr - 1; i >= 0; i--) {
      const g = this.rings[i];
      g.age += dt; g.r += g.vr * dt; g.vr *= 1 - 1.4 * dt;
      if (g.age >= g.life) { this.rings.splice(i, 1); this.rings.push(g); this.nr--; }
    }
  }

  // pés na água: entrar de cima é um passo que respinga; andar com o pé dentro abre esteira, borrifo e espuma
  trackViews(dt) {
    const T = this.trk;
    for (let slot = 0; slot < 2; slot++) {
      const v = this.views[slot], S = v && v.S;
      T.wading[slot] = 0;
      if (!S) continue;
      ESP_FEET.forEach((j, k) => {
        const p = S[j], id = slot * 2 + k;
        if (!p) return;
        if (T.ready) this.trackFoot(p[0], p[1], T.px[id], T.py[id], slot, dt);
        T.px[id] = p[0]; T.py[id] = p[1];
      });
      // o rastro sai do meio dos dois pés (os pés se alternam; o rastro não deve ziguezaguear)
      if (S.fF && S.fB) T.wx[slot] = (S.fF[0] + S.fB[0]) / 2;
      // força da onda de proa na canela: sobe rápido ao andar, morre em ~0,4 s parado
      const w = T.wake[slot], to = T.wading[slot], r = to > w ? 0.3 : 0.1;
      T.wake[slot] = w + (to - w) * (1 - Math.pow(1 - r, dt * 60));
      if (T.wake[slot] < 0.01) T.wake[slot] = 0;
      this.stepTrail(slot, dt);
    }
    T.ready = true;
  }

  // rastro da esteira: um ponto a cada 1/20 s enquanto anda na água; o mais novo na frente (índice 0)
  stepTrail(slot, dt) {
    const T = this.trk, X = T.tx[slot], A = T.ta[slot], W = T.tw[slot];
    let n = T.tn[slot];
    for (let i = 0; i < n; i++) A[i] += dt;
    while (n > 0 && A[n - 1] >= ESP_TRAIL_LIFE) n--;
    T.trailT[slot] += dt;
    if (T.wading[slot] > 0.12 && T.trailT[slot] >= ESP_TRAIL_DT) {
      T.trailT[slot] = 0;
      n = Math.min(n + 1, ESP_TRAIL_N);
      X.copyWithin(1, 0, n - 1); A.copyWithin(1, 0, n - 1); W.copyWithin(1, 0, n - 1);
      X[0] = T.wx[slot]; A[0] = 0; W[0] = T.wading[slot];
    }
    T.tn[slot] = n;
  }

  trackFoot(x, y, px, py, slot, dt) {
    if (Math.abs(x - px) > 120) return; // teletransporte (Homem ao Mar, troca de lado): não respinga
    const d = this.depth(x);
    if (d <= 0.02) return;
    const sy = this.surfaceYd(x, d), vy = (y - py) / dt, vx = (x - px) / dt;
    if (py < sy - 1 && y >= sy - 0.5 && vy > 50) this.splash(x, Math.min(0.4, 0.12 + vy / 2400), { kind: 'step', slot, dir: Math.sign(vx) * 0.6 });
    else if (y >= sy - 1 && Math.abs(vx) > 130) this.wade(x, vx, d, slot, dt);
  }

  // andar com o pé dentro d'água: a superfície sobe na frente da canela e afunda atrás (a onda larga que corre junto),
  // borrifo jogado para a frente, e a esteira em V: um braço de espuma na linha d'água, outro descendo para a frente da
  // tela. A onda de proa em volta da canela é desenhada na frente (drawMeniscus) com a força T.wake
  wade(x, vx, d, slot, dt) {
    const T = this.trk, sp = Math.abs(vx), dir = Math.sign(vx), deepK = Math.min(1, d / 0.3);
    const inten = Math.min(1, (sp - 90) / 190) * (0.45 + 0.55 * deepK);
    if (inten > T.wading[slot]) { T.wading[slot] = inten; T.wdir[slot] = dir; }
    const amt = sp * 0.0028 * (0.3 + d);
    this.kick(x + dir * 30, -amt, 1);     // negativo sobe
    this.kick(x - dir * 30, amt * 0.7, 1);
    const rr = this.rr, sy = this.surfaceYd(x, d);
    T.spray[slot] += dt * (sp / 400) * 16 * (0.35 + d);
    while (T.spray[slot] >= 1) {
      T.spray[slot]--;
      this.addDrop(x + dir * (8 + rr() * 14), sy - 2, vx * (0.35 + rr() * 0.45), -(160 + rr() * 260) * (0.5 + d), 1.6 + rr() * 2, rr() < 0.55, false);
    }
    T.foamT[slot] += dt * (5 + 7 * inten);
    if (T.foamT[slot] >= 1) {
      T.foamT[slot] = 0;
      const life = 1.1 + 0.6 * inten;
      this.addFoam(x - dir * 10, rr() * 0.12, 7 + rr() * 6 * (0.5 + inten), -vx * 0.06, life);                       // braço na linha
      this.addFoam(x - dir * 6, 0.25 + rr() * 0.15, 6 + rr() * 5 * (0.5 + inten), -vx * 0.04, life, 1.3 + 1.1 * inten); // braço para a frente
    }
  }

  // eventos da luta que pedem água: o cenário repassa o onEvent dele
  onEvent(e, G) {
    if (!e || e.x === undefined) return 0;
    const v = e.v || 0, s = e.slot;
    switch (e.type) {
      case 'land': return this.splash(e.x, Math.min(0.6, Math.max(0.15, v / 2600)), { kind: 'land', slot: s });
      case 'jump': return this.splash(e.x, 0.16, { kind: 'jump', slot: s });
      case 'knockdown': case 'groundBounce': return this.splash(e.x, Math.min(1, 0.55 + v / 4000), { kind: 'body', slot: s, wide: 2 });
      case 'koLand': return this.splash(e.x, 1, { kind: 'body', slot: s, wide: 2.5 });
      case 'dash': return this.splash(e.x, 0.22, { kind: 'dash', slot: s, dir: -(e.dir || 1) * (e.face || 1) });
      case 'brake': return this.splash(e.x + (e.face || 1) * 20, 0.2, { kind: 'brake', slot: s, dir: e.face || 1 });
      default: return 0;
    }
  }

  // ---------- desenho ----------
  // esqueletos como o render desenha (v.skel(alpha)), um par por quadro
  skels(time, alpha) {
    const V = this.views;
    if (!V) { this.sk = null; return; }
    const a = Number.isFinite(alpha) ? Math.min(1, Math.max(0, alpha)) : espAlpha(this.G);
    const key = `${time}|${a}|${this.t}`;
    if (this.sk && key === this.skKey) return;
    this.skKey = key;
    this.sk = V.map(v => (v && v.S ? (typeof v.skel === 'function' ? v.skel(a) : v.S) : null));
  }

  // colunas visíveis, fundura e linhas de cima (superfície) e de baixo (até onde a água cobre o chão na frente)
  prep(cam, V) {
    const half = (V.w / 2) / (cam.s || 1) * 1.3 + 80, xl = cam.x - half, xr = cam.x + half;
    this.i0 = Math.max(0, Math.floor((xl - this.x0) / this.dx));
    this.i1 = Math.min(this.n - 1, Math.ceil((xr - this.x0) / this.dx));
    if (this.i1 <= this.i0) return false;
    let any = false;
    for (let i = this.i0; i <= this.i1; i++) {
      const x = this.xs[i], d = this.depth(x);
      this.dn[i] = d;
      this.top[i] = this.surfaceYd(x, d);
      this.bot[i] = this.y + this.near * espSstep(0, ESP_SHORE, d);
      if (d > 0.004) any = true;
    }
    return any || this.film > 0;
  }

  pal() {
    const P = this.palette, t = Math.max(0, Math.min(1, this.k)), out = {};
    for (const key in P.day) out[key] = espMix(P.night[key], P.day[key], t);
    out.line = espMix(out.line, this.light, 0.35);
    return out;
  }

  tracePoly(ctx, top, bot) {
    const { xs, i0, i1 } = this;
    ctx.beginPath();
    ctx.moveTo(xs[i0], top[i0]);
    for (let i = i0 + 1; i <= i1; i++) ctx.lineTo(xs[i], top[i]);
    for (let i = i1; i >= i0; i--) ctx.lineTo(xs[i], bot[i]);
    ctx.closePath();
  }

  // alpha (opcional) = a fração entre dois passos da simulação, a mesma do render (v.skel(alpha)): o reflexo e a espuma
  // das canelas seguem o corpo desenhado, também na câmera lenta do KO e em telas de mais de 60 Hz
  drawBack(ctx, cam, V, time, alpha) {
    if (!this.prep(cam, V)) return;
    this.skels(time, alpha);
    ESP_LIVE.s = this; ESP_LIVE.time = time;
    if (this.adopt) espAdoptTide();
    const P = this.pal(), lightK = 0.45 + 0.55 * Math.max(0, Math.min(1, this.k));
    if (this.film > 0 && this.reflect > 0) this.drawFilm(ctx, P);
    ctx.save();
    this.tracePoly(ctx, this.top, this.bot);
    ctx.clip();
    if (this.reflect > 0) this.drawReflections(ctx, P, this.reflect);
    this.drawBody(ctx, P);
    if (this.caustics > 0) this.drawSheets(ctx, cam, lightK);
    this.drawSheen(ctx, P, lightK);
    if (this.glint > 0 && this.sunX !== null) this.drawGlitter(ctx, P);
    ctx.restore();
    this.eachShin((x, ys, s, w, dir) => { if (w > 0.04) this.drawBowBack(ctx, P, x, ys, w, dir); });
    this.drawCrowns(ctx, P, false);
    this.drawDrops(ctx, P, false);
    void time;
  }

  // chão molhado sem água (film): só o reflexo, fraco, no chão da frente inteiro
  drawFilm(ctx, P) {
    const { xs, i0, i1 } = this;
    ctx.save();
    ctx.beginPath(); ctx.rect(xs[i0], this.y, xs[i1] - xs[i0], this.near); ctx.clip();
    this.drawReflections(ctx, P, this.reflect * this.film * 0.6);
    ctx.restore();
  }

  drawBody(ctx, P) {
    const A = this.alpha, y0 = this.y - this.deep, y1 = this.y + this.near;
    const g = ctx.createLinearGradient(0, y0, 0, y1);
    g.addColorStop(0, espRgba(P.top, A[0]));
    g.addColorStop(Math.min(0.9, (this.deep + 50) / (this.deep + this.near)), espRgba(P.mid, A[1]));
    g.addColorStop(1, espRgba(P.deep, A[2]));
    ctx.fillStyle = g;
    ctx.fillRect(this.xs[this.i0], y0 - 2, this.xs[this.i1] - this.xs[this.i0], y1 - y0 + 2);
  }

  // folhas coladas deslizando: duas camadas de cáusticas em sentidos opostos e os raios de luz
  drawSheets(ctx, cam, lightK) {
    if (typeof Biombo === 'undefined') return;
    const xl = this.xs[this.i0], xr = this.xs[this.i1], sc = cam.s || 1, t = this.t;
    const tile = (key, box, paint, drift, y, a, op) => {
      const W = box[2];
      for (let x = Math.floor((xl - drift) / W) * W + drift; x < xr; x += W) Biombo.sprite(ctx, key, box, sc, paint, x, y, 1, { alpha: a, op });
    };
    // duas redes diferentes (uma de malha maior), em sentidos opostos: onde se cruzam a luz junta e muda o tempo todo
    const a = 0.24 * this.caustics * lightK;
    tile(`${this.key}:caus`, ESP_CAUS, espPaintCaustics, (t * 16) % ESP_CAUS[2], this.y + 2, a, 'lighter');
    tile(`${this.key}:caus2`, ESP_CAUS, espPaintCaustics2, (330 - t * 11) % ESP_CAUS[2], this.y + 14, a * 0.55, 'lighter');
    if (this.rays > 0) tile(`${this.key}:raios`, ESP_RAYS, espPaintRays, (t * 9) % ESP_RAYS[2], this.y - this.deep, 0.2 * this.rays * lightK, 'lighter');
  }

  // brilho do céu na água: três fios que seguem a onda, cada vez mais longe da linha e mais fracos
  drawSheen(ctx, P, lightK) {
    const { xs, top, i0, i1 } = this, t = this.t;
    ctx.lineCap = 'round';
    [[4, 0.5, 1.8], [13, 0.28, 1.4], [30, 0.15, 1.1]].forEach(([off, a, w], j) => {
      ctx.strokeStyle = espRgba(P.line, a * lightK);
      ctx.lineWidth = w;
      ctx.beginPath();
      for (let i = i0; i <= i1; i++) {
        const y = top[i] + off * (1 + 0.2 * Math.sin(xs[i] * 0.013 + t * (1.1 + j * 0.4) + j));
        if (i === i0) ctx.moveTo(xs[i], y); else ctx.lineTo(xs[i], y);
      }
      ctx.stroke();
    });
  }

  // trilha do sol: traços que piscam embaixo do sol, abrindo para a frente
  drawGlitter(ctx, P) {
    const t = this.t, c = espMix(P.line, this.light, 0.6), sy = this.surfaceY(this.sunX);
    ctx.fillStyle = espRgba(c, 1);
    for (let g = 0; g < 28; g++) {
      const row = g % 14, h1 = Math.sin(g * 12.9898) * 43758.5453, u = h1 - Math.floor(h1);
      const flick = Math.sin(t * (5 + u * 4) + g * 2.3);
      if (flick < 0.15) continue;
      const y = sy + 5 + row * row * 1.6, spread = 14 + row * 9, w = 6 + row * 1.6;
      ctx.globalAlpha = this.glint * flick * (1 - row / 16);
      ctx.fillRect(this.sunX + (u - 0.5) * 2 * spread - w / 2, y, w, 1.2 + row * 0.12);
    }
    ctx.globalAlpha = 1;
  }

  // reflexo: só a silhueta do esqueleto já pronto de cada vista, espelhada na linha d'água logo abaixo de cada junta
  drawReflections(ctx, P, k) {
    const V = this.sk;
    if (!V) return;
    for (let i = 0; i < V.length; i++) {
      const S = V[i];
      if (!S || !S.R || (S.hideK || 0) >= 0.99) continue;
      this.mirrorSkel(S);
      this.drawMirror(ctx, S, P, k * 0.42 * (1 - (S.hideK || 0)));
    }
  }

  mirrorSkel(S) {
    const t = this.t;
    ESP_REFL_JOINTS.forEach((j, n) => {
      const p = S[j], m = this.mirror[n];
      if (!p) { m[0] = NaN; return; }
      const ys = this.surfaceY(p[0]), y = ys + Math.max(0, ys - p[1]) * 0.92, dist = y - ys;
      m[0] = p[0] + Math.sin(dist * 0.085 - t * 5.2 + p[0] * 0.013) * (1 + dist * 0.03);
      m[1] = y;
    });
  }

  drawMirror(ctx, S, P, a) {
    const R = S.R, J = this.mirror, at = j => J[ESP_JI[j]];
    ctx.strokeStyle = ctx.fillStyle = espRgba(P.refl, a);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (const [a0, b0, w] of ESP_BONES) {
      const A = at(a0), B = at(b0);
      if (Number.isNaN(A[0]) || Number.isNaN(B[0])) continue;
      ctx.lineWidth = R[w] || 14;
      ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(B[0], B[1]); ctx.stroke();
    }
    const H = at('head'), tip = at('tip'), butt = at('butt');
    if (!Number.isNaN(H[0])) { ctx.beginPath(); ctx.ellipse(H[0], H[1], R.hr || 20, (R.hr || 20) * 0.92, 0, 0, Math.PI * 2); ctx.fill(); }
    if (!Number.isNaN(tip[0]) && !Number.isNaN(butt[0])) { ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(butt[0], butt[1]); ctx.lineTo(tip[0], tip[1]); ctx.stroke(); }
  }

  // ---------- frente ----------
  drawFront(ctx, cam, V, time, alpha) {
    if (!this.prep(cam, V)) return;
    this.skels(time, alpha);
    const P = this.pal();
    this.drawSkin(ctx, P);
    this.drawLine(ctx, P);
    this.drawRings(ctx, P);
    this.drawTrails(ctx, P);
    this.drawFoam(ctx, P);
    this.drawMeniscus(ctx, P);
    this.drawCrowns(ctx, P, true);
    this.drawDrops(ctx, P, true);
    void time;
  }

  // a água por cima das canelas: da linha d'água até o chão, translúcida
  drawSkin(ctx, P) {
    const { bot, top, i0, i1 } = this;
    for (let i = i0; i <= i1; i++) bot[i] = this.y + 3 * Math.min(1, this.dn[i] / 0.02);
    ctx.fillStyle = espRgba(espMix(P.top, P.mid, 0.3), 0.5);
    this.tracePoly(ctx, top, bot);
    ctx.fill();
  }

  drawLine(ctx, P) {
    const { xs, top, dn, i0, i1 } = this;
    const path = () => {
      ctx.beginPath();
      let on = false;
      for (let i = i0; i <= i1; i++) {
        if (dn[i] <= 0.004) { on = false; continue; }
        if (!on) ctx.moveTo(xs[i], top[i]); else ctx.lineTo(xs[i], top[i]);
        on = true;
      }
    };
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    path(); ctx.strokeStyle = espRgba(P.deep, 0.35); ctx.lineWidth = 5; ctx.stroke();
    path(); ctx.strokeStyle = espRgba(P.line, 0.9); ctx.lineWidth = 2.2; ctx.stroke();
  }

  // anéis e espuma ficam abaixo do joelho mesmo com a crista no teto (o centro desce o que o raio passaria)
  drawRings(ctx, P) {
    const lim = this.y - ESP_KNEE + 2;
    ctx.lineWidth = 1.6;
    for (let i = 0; i < this.nr; i++) {
      const g = this.rings[i], u = g.age / g.life, d = this.depth(g.x);
      if (d <= 0.01) continue;
      const ry = Math.min(g.r * 0.2, 10), cy = Math.max(this.surfaceYd(g.x, d) + ry * 0.6, lim + ry);
      ctx.strokeStyle = espRgba(P.line, 0.55 * (1 - u) * Math.min(1, d * 6));
      ctx.beginPath(); ctx.ellipse(g.x, cy, g.r, ry, 0, 0, Math.PI * 2); ctx.stroke();
    }
  }

  drawFoam(ctx, P) {
    const lim = this.y - ESP_KNEE + 2;
    ctx.fillStyle = espRgba(P.foam, 1);
    for (let i = 0; i < this.nf; i++) {
      const q = this.foam[i], u = q.age / q.life, d = this.depth(q.x);
      if (d <= 0.01) continue;
      const near = 1 + Math.min(4, q.off) * 0.18, rx = q.r * near, ry = Math.max(1, q.r * 0.22 * near);
      const cy = Math.max(this.surfaceYd(q.x, d) + q.off * 26 + 1, lim + ry);
      ctx.globalAlpha = 0.75 * (1 - u * u) * Math.min(1, d * 5);
      ctx.beginPath(); ctx.ellipse(q.x, cy, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  // espuma onde as pernas cortam a linha d'água; andando dentro d'água (T.wake), a onda de proa: um monte d'água que
  // sobe na frente da canela com crista de espuma, e a cava logo atrás
  drawMeniscus(ctx, P) {
    const lim = this.y - ESP_KNEE + 2;
    this.eachShin((x, ys, s, w, dir) => {
      if (w > 0.04) this.drawBow(ctx, P, x, ys, w, dir, lim);
      const cw = 7 + 6 * w + 4 * Math.sin(this.t * 9 + x * 0.1), cry = 2.4 + 0.8 * w;
      ctx.fillStyle = espRgba(P.foam, 0.75 + 0.2 * w);
      ctx.beginPath(); ctx.ellipse(x + dir * 3 * w, Math.max(ys + 1, lim + cry), cw, cry, 0, 0, Math.PI * 2); ctx.fill();
    });
  }

  // cada canela que corta a linha d'água (esqueleto interpolado): cb(x, yLinha, slot, força da onda, sentido)
  eachShin(cb) {
    const V = this.sk;
    if (!V) return;
    const T = this.trk;
    for (let s = 0; s < V.length; s++) {
      const S = V[s];
      if (!S) continue;
      for (const [a, b] of [['kF', 'fF'], ['kB', 'fB'], ['hip', 'kF'], ['hip', 'kB']]) {
        const A = S[a], B = S[b];
        if (!A || !B) continue;
        const ys = this.surfaceY((A[0] + B[0]) / 2), d = this.depth((A[0] + B[0]) / 2);
        if (d <= 0.02 || (A[1] - ys) * (B[1] - ys) > 0) continue;
        const u = (ys - A[1]) / ((B[1] - A[1]) || 1e-6);
        cb(A[0] + (B[0] - A[0]) * u, ys, s, T.wake[s] || 0, T.wdir[s] || 1);
      }
    }
  }

  // a onda de proa de trás (atrás da perna, sem o limite do joelho): o monte d'água que a canela empurra
  drawBowBack(ctx, P, x, ys, w, dir) {
    const wob = 0.85 + 0.15 * Math.sin(this.t * 13 + x * 0.17), H = (6 + 15 * w) * wob, L = 22 + 34 * w, px = x + dir * 5;
    const a = Math.min(1, w * 2);
    ctx.beginPath();
    ctx.moveTo(x - dir * 12, ys + 1);
    ctx.quadraticCurveTo(x - dir * 3, ys - H * 1.2, px, ys - H);
    ctx.quadraticCurveTo(px + dir * L * 0.4, ys - H * 0.8, px + dir * L, ys + 1);
    ctx.closePath();
    ctx.fillStyle = espRgba(espMix(P.top, P.foam, 0.25), 0.9 * a); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x - dir * 8, ys - H * 0.6);
    ctx.quadraticCurveTo(x - dir * 3, ys - H * 1.2, px, ys - H);
    ctx.quadraticCurveTo(px + dir * L * 0.4, ys - H * 0.8, px + dir * L * 0.8, ys - 1);
    ctx.strokeStyle = espRgba(P.foam, 0.95 * a); ctx.lineWidth = 2 + 1.4 * w; ctx.lineCap = 'round'; ctx.stroke();
    ctx.strokeStyle = espRgba(P.drop, 0.35 * a); ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(px + dir * L * 0.15, ys - H * 0.55); ctx.quadraticCurveTo(px + dir * L * 0.45, ys - H * 0.5, px + dir * L * 0.7, ys - 1); ctx.stroke();
  }

  // a esteira em V: dois braços de espuma que saem de onde o pé passou; um corre na linha d'água, o outro desce para a
  // frente da tela (a onda abrindo no chão d'água); grossos e fortes perto do pé, finos e apagados no fim
  drawTrails(ctx, P) {
    const T = this.trk, yMax = this.y + this.near - 4;
    ctx.lineCap = 'round';
    for (let s = 0; s < 2; s++) {
      const n = T.tn[s], X = T.tx[s], A = T.ta[s], W = T.tw[s];
      if (n < 2) continue;
      for (const arm of [1, 0]) {
        // o braço que desce segue a água em repouso (a onda das molas faria o braço ziguezaguear)
        const yOf = i => (arm ? Math.min(yMax, Math.max(this.y - ESP_KNEE + 2, this.y - this.deep * this.depth(X[i])) + 2 + A[i] * (40 + 52 * W[i]))
          : this.surfaceY(X[i]) + 1.5 + Math.sin(X[i] * 0.09 + this.t * 3) * 0.8);
        for (const pass of arm ? [0, 1] : [1]) {   // braço da frente: a cava escura embaixo, depois a espuma
          let y0 = yOf(0);
          for (let i = 0; i < n - 1; i++) {
            const y1 = yOf(i + 1), u = A[i] / ESP_TRAIL_LIFE, w = W[i];
            const a = (1 - u) * (1 - u) * Math.min(1, w * 1.6) * (arm ? 0.7 : 0.85), lw = (1.2 + 4 * (1 - u)) * (0.6 + 0.5 * w);
            if (a > 0.02 && this.depth(X[i]) > 0.02) {
              if (pass) { ctx.strokeStyle = espRgba(P.foam, a); ctx.lineWidth = lw; } else { ctx.strokeStyle = espRgba(P.drop, a * 0.5); ctx.lineWidth = lw + 3; }
              const o = pass ? 0 : 1.5;
              ctx.beginPath(); ctx.moveTo(X[i], y0 + o); ctx.lineTo(X[i + 1], y1 + o); ctx.stroke();
            }
            y0 = y1;
          }
        }
      }
    }
  }

  drawBow(ctx, P, x, ys, w, dir, lim) {
    const wob = 0.85 + 0.15 * Math.sin(this.t * 14 + x * 0.21), H = Math.max(0, Math.min((3 + 9 * w) * wob, (ys - lim) / 1.3));
    const L = 14 + 28 * w, px = x + dir * 7;
    // a cava atrás da canela
    ctx.strokeStyle = espRgba(P.deep, 0.32 * w); ctx.lineWidth = 2.4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x - dir * 5, ys + 2); ctx.quadraticCurveTo(x - dir * (10 + 10 * w), ys + 3.5, x - dir * (16 + 24 * w), ys + 1.5); ctx.stroke();
    if (H < 1) return;
    ctx.beginPath();
    ctx.moveTo(x - dir * 6, ys + 1);
    ctx.quadraticCurveTo(x, ys - H * 1.25, px, ys - H);
    ctx.quadraticCurveTo(px + dir * L * 0.45, ys - H * 0.85, px + dir * L, ys + 1);
    ctx.closePath();
    ctx.fillStyle = espRgba(espMix(P.top, P.foam, 0.3), 0.92 * Math.min(1, w * 2)); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x - dir * 4, ys - H * 0.5);
    ctx.quadraticCurveTo(x, ys - H * 1.25, px, ys - H);
    ctx.quadraticCurveTo(px + dir * L * 0.45, ys - H * 0.85, px + dir * L * 0.85, ys - 0.5);
    ctx.strokeStyle = espRgba(P.foam, 0.95 * Math.min(1, w * 2)); ctx.lineWidth = 1.6 + 1.2 * w; ctx.stroke();
  }

  // coroa de respingo: duas lâminas que sobem abrindo para fora e caem. Atrás dos lutadores, inteira; na frente, baixa
  // (nunca acima do joelho), para o corpo parecer estar dentro do respingo
  drawCrowns(ctx, P, front) {
    const lim = this.y - ESP_KNEE + 2;
    for (let i = 0; i < this.nc; i++) {
      const c = this.crowns[i], u = c.age / c.life, d = this.depth(c.x);
      if (d <= 0.01) continue;
      const sy = this.surfaceYd(c.x, d), rise = Math.sin(Math.PI * Math.min(1, u * 1.1));
      const H = front ? Math.min(c.h * 0.24, sy - lim) * rise : c.h * rise;
      if (H < 2) continue;
      ctx.fillStyle = espRgba(espMix(P.foam, P.top, front ? 0.3 : 0.12), (front ? 0.62 : 0.78) * (1 - u * 0.5));
      ctx.strokeStyle = espRgba(P.drop, 0.85 * (1 - u * 0.7));
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      for (let k = 0; k < 8; k++) this.petal(ctx, c, k, sy, H, u, front);
      ctx.fill(); ctx.stroke();
    }
  }

  // uma pétala da coroa: lâmina fina que sai da base e abre para fora; as de fora mais baixas e mais abertas
  petal(ctx, c, k, sy, H, u, front) {
    const s = k < 4 ? -1 : 1, j = k % 4, h1 = Math.sin(c.seed + k * 7.31) * 0.5 + 0.5;
    const fat = c.fat || 1, lean = (0.25 + j * 0.28) * (1 + 0.35 * s * c.dir) / fat, h = H * (1 - j * 0.17) * (0.7 + 0.3 * h1);
    const bx = c.x + s * c.w * (0.1 + j * 0.16), bw = c.w * (0.15 - j * 0.025) * (front ? 1.3 : 1) * fat;
    const tx = bx + s * c.w * lean * (0.6 + 0.7 * u), ty = sy - h;
    ctx.moveTo(bx - bw, sy + 1);
    ctx.quadraticCurveTo(bx - bw * 0.4 + s * h * 0.05, sy - h * 0.6, tx, ty);
    ctx.quadraticCurveTo(bx + bw * 0.6 + s * h * 0.12, sy - h * 0.45, bx + bw, sy + 1);
    ctx.closePath();
  }

  // gotas: fundo (atrás dos lutadores, sem limite de altura) ou frente (só abaixo do joelho; acima, passam para trás).
  // Gota é bolinha com aro escuro e miolo claro; as da coroa esticam na direção do voo
  drawDrops(ctx, P, front) {
    const lim = this.y - ESP_KNEE + 2, core = espMix(P.line, [255, 255, 255], 0.5);
    ctx.lineCap = 'round';
    for (const pass of [0, 1]) {
      ctx.fillStyle = ctx.strokeStyle = pass ? espRgba(core, 0.95) : espRgba(P.drop, 0.85);
      ctx.beginPath();
      for (let i = 0; i < this.nd; i++) {
        const p = this.drops[i];
        if ((p.front && p.y - p.s >= lim) !== front || p.streak) continue;
        const r = p.s * (pass ? 0.62 : 1);
        ctx.moveTo(p.x + r, p.y); ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
      }
      ctx.fill();
      if (front) continue;
      for (let i = 0; i < this.nd; i++) {
        const p = this.drops[i];
        if (!p.streak) continue;
        ctx.lineWidth = p.s * (pass ? 1.1 : 2);
        ctx.beginPath(); ctx.moveTo(p.x - p.vx * 0.012, p.y - p.vy * 0.012); ctx.lineTo(p.x, p.y); ctx.stroke();
      }
    }
  }
}

// ---------- a água do chão da Iara num cenário com Espelho ----------
// A Iara desenha a água dela (F.tdeFloor, da simulação) opaca, azul-petróleo e com contorno de tinta, porque os
// cenários antigos são secos e claros. Em cima do Espelho isso vira fusos escuros boiando na linha d'água. Quando um
// Espelho desenhou neste quadro (ESP_LIVE), o efeito tdeSurface dela é desenhado no estilo deste mar: um monte d'água
// clara com a crista de espuma, um pouco mais verde que o mar em volta (a jogadora ainda vê onde está a água dela).
// Mesmos dados, mesmas marcas de jogo (anel de quem pisa, seta de água pouca). Sem Espelho, o desenho dela, intacto
const ESP_LIVE = { s: null, time: NaN };
const ESP_TIDE_RGB = [57, 191, 208];

function espAdoptTide() {
  if (typeof FXD === 'undefined' || !FXD.tdeSurface || FXD.tdeSurface.espOrig) return;
  const def = FXD.tdeSurface, orig = def.draw;
  def.espOrig = orig;
  def.draw = function (ctx, e, age, env) {
    const s = ESP_LIVE.s, F = env && env.M && env.M.fighters && env.M.fighters[e.slot];
    const ok = s && s.adopt && env.time === ESP_LIVE.time && F && F.tdeFloor && F.char === 'tide' &&
      typeof tdeRuns === 'function' && typeof tdeContour === 'function' && typeof tdeCellX === 'function' && typeof TDE_PX !== 'undefined';
    if (!ok) return orig.call(this, ctx, e, age, env);
    if (e.front) espTideFront(ctx, F, env, s); else espTideBack(ctx, F, env, s);
  };
}

function espTracePts(ctx, pts) { ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); }

function espTideBack(ctx, F, env, s) {
  const P = s.pal(), h = F.tdeFloor, q = F.tdeFlux || [], t = env.time, teal = espMix(P.top, ESP_TIDE_RGB, 0.45);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const [a, b] of tdeRuns(h)) {
    const top = tdeContour(h, a, b, t), x0 = top[0][0], x1 = top[top.length - 1][0];
    let peak = 0;
    for (let i = a; i <= b; i++) peak = Math.max(peak, h[i]);
    const Hp = Math.max(6, peak * TDE_PX), g = ctx.createLinearGradient(0, -Hp, 0, 6);
    g.addColorStop(0, espRgba(espMix(teal, P.line, 0.4), 0.9)); g.addColorStop(0.45, espRgba(teal, 0.82)); g.addColorStop(1, espRgba(espMix(teal, P.mid, 0.5), 0.55));
    ctx.beginPath(); espTracePts(ctx, top); ctx.lineTo(x1, 5); ctx.lineTo(x0, 5); ctx.closePath();
    ctx.fillStyle = g; ctx.fill();
    // brilho de céu logo abaixo da crista e a crista clara (em vez da tinta)
    ctx.beginPath(); espTracePts(ctx, top.map(p => [p[0], p[1] + 4]));
    ctx.strokeStyle = espRgba(P.line, 0.35); ctx.lineWidth = 2; ctx.stroke();
    ctx.beginPath(); espTracePts(ctx, top);
    ctx.strokeStyle = espRgba(P.deep, 0.3); ctx.lineWidth = 3.6; ctx.stroke();
    ctx.strokeStyle = espRgba(P.line, 0.95); ctx.lineWidth = 2; ctx.stroke();
    // espuma onde a água corre ou a inclinação é forte (a mesma leitura da Iara)
    ctx.strokeStyle = espRgba(P.foam, 0.9);
    for (let i = a; i < b; i++) {
      const foam = Math.min(1, Math.abs(q[i] || 0) * 1.9 + Math.abs(h[i + 1] - h[i]) * 0.7);
      if (foam < 0.16) continue;
      const xa = tdeCellX(i), xb = tdeCellX(i + 1);
      ctx.lineWidth = 1.4 + foam * 3;
      ctx.beginPath(); ctx.moveTo(xa, -h[i] * TDE_PX - 2); ctx.lineTo(xb, -h[i + 1] * TDE_PX - 2); ctx.stroke();
    }
  }
}

function espTideFront(ctx, F, env, s) {
  const P = s.pal(), h = F.tdeFloor, t = env.time;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const [a, b] of tdeRuns(h)) {
    const top = tdeContour(h, a, b, t), x0 = top[0][0], x1 = top[top.length - 1][0];
    ctx.beginPath(); espTracePts(ctx, top); ctx.lineTo(x1, 6); ctx.lineTo(x0, 6); ctx.closePath();
    ctx.fillStyle = espRgba(espMix(P.top, ESP_TIDE_RGB, 0.35), 0.4); ctx.fill();
    ctx.beginPath(); espTracePts(ctx, top);
    ctx.strokeStyle = espRgba(P.line, 0.9); ctx.lineWidth = 1.8; ctx.stroke();
  }
  // anel de quem pisa na água dela
  for (const G of env.M.fighters) {
    const d = typeof tdeDepthAt === 'function' ? tdeDepthAt(F, G.x) : 0;
    if (d < 0.25 || G.y < -6) continue;
    const r = 25 + Math.sin(t * 7 + G.slot) * 3;
    ctx.strokeStyle = espRgba(P.foam, 0.85); ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.ellipse(G.x, -d * TDE_PX - 1, r, r * 0.24, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = espRgba(P.deep, 0.4); ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.ellipse(G.x, -d * TDE_PX - 1, r + 6, (r + 6) * 0.24, 0, 0, Math.PI * 2); ctx.stroke();
  }
  // seca: a seta da Iara sobre a poça mais funda (marca de jogo; a mesma dela)
  if (F.tdeHeld !== undefined && typeof tdeAvail === 'function' && typeof TDE_LOW !== 'undefined' && typeof tdeInkFill === 'function' && tdeAvail(F) < TDE_LOW) {
    let best = -1, bh = 0.5;
    for (let i = 0; i < h.length; i++) if (h[i] > bh) { bh = h[i]; best = i; }
    if (best >= 0) {
      const x = tdeCellX(best), y = -bh * TDE_PX - 46 + Math.sin(t * 6) * 6;
      tdeInkFill(ctx, [[x - 16, y - 14], [x + 16, y - 14], [x, y + 8]], '#ffb36a', 3.4);
    }
  }
}

const Espelho = {
  make(o) { return new EspSurface(o); },
  KNEE: ESP_KNEE,
  MAX: { cells: ESP_MAX_CELLS, drops: ESP_MAX_DROPS, foam: ESP_MAX_FOAM, rings: ESP_MAX_RINGS, crowns: ESP_MAX_CROWNS, deep: ESP_DEEP_MAX },
  PALETTE: ESP_PALETTE,
};
