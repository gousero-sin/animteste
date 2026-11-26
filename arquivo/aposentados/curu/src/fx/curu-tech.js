// Curupira — caixa de técnicas da apresentação (nada aqui entra na simulação). Cada bloco é uma técnica clássica de jogos,
// pequena e sem dependências, usada pelo desenho (draw-curu*.js) e pelos efeitos (fx/curu*.js):
//   noise2 / fbm ............ ruído de valor com interpolação suave e soma de oitavas (vento, tremor das folhas)
//   FireField ............... autômato celular de fogo (o "fogo do Doom") + marching squares com contornos fechados:
//                             o cabelo de fogo é um campo de calor que vira silhueta de tinta
//   fabrik .................. cinemática inversa FABRIK numa cadeia (os cipós que alcançam e agarram)
//   Boids ................... bando de Reynolds (separação, alinhamento, coesão, busca) com grade espacial (hash)
//   growTree / drawTree ..... colonização do espaço (Runions): a árvore cresce em direção a pontos de atração
//   poisson ................. amostragem de disco de Poisson (Bridson): folhas e flores sem amontoar
//   Pool .................... reserva de objetos (partículas sem lixo para o coletor)
//   vinePath / leafPath ..... fita de largura variável sobre Catmull-Rom (cipó) e a folha
'use strict';

const CurTech = (() => {
  // ---------- ruído de valor ----------
  const hash2 = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const smooth = t => t * t * (3 - 2 * t);
  function noise2(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), u = smooth(x - xi), v = smooth(y - yi);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;   // 0..1
  }
  function fbm(x, y, oct = 3) {
    let s = 0, amp = 0.5, n = 0;
    for (let i = 0; i < oct; i++) { s += noise2(x, y) * amp; n += amp; x = x * 2.03 + 17.1; y = y * 2.03 + 9.7; amp *= 0.5; }
    return s / n;
  }

  // ---------- fogo: autômato celular + marching squares ----------
  // Cada célula copia a de baixo (com um desvio lateral ao acaso e o vento) e esfria um pouco: o calor sobe e some.
  class FireField {
    constructor(w, h, seed = 1) {
      this.w = w; this.h = h;
      this.cells = new Float32Array(w * h);
      this.s = (seed * 2654435761) >>> 0;
    }
    rnd() { this.s = (Math.imul(this.s, 1664525) + 1013904223) >>> 0; return this.s / 4294967296; }
    clear() { this.cells.fill(0); }
    // src: calor de cada coluna na linha de baixo (0..1); wind: células por passo (negativo = para trás); cool: o quanto esfria
    step(src, wind = 0, cool = 0.11) {
      const { w, h, cells } = this;
      for (let x = 0; x < w; x++) cells[(h - 1) * w + x] = src[x] || 0;
      for (let y = 0; y < h - 1; y++) {
        for (let x = 0; x < w; x++) {
          const r = this.rnd();
          const sx = clamp(Math.round(x + (r * 3 - 1.5) * 0.9 - wind), 0, w - 1);
          const v = cells[(y + 1) * w + sx] - cool * (0.35 + r);
          cells[y * w + x] = v > 0 ? v : 0;
        }
      }
    }
    // empurra o campo inteiro (o corpo andou): dx, dy em células
    shift(dx, dy) {
      dx = Math.round(dx); dy = Math.round(dy);
      if (!dx && !dy) return;
      const { w, h, cells } = this, out = new Float32Array(w * h);
      for (let y = 0; y < h; y++) {
        const sy = y - dy;
        if (sy < 0 || sy >= h) continue;
        for (let x = 0; x < w; x++) { const sx = x - dx; if (sx >= 0 && sx < w) out[y * w + x] = cells[sy * w + sx]; }
      }
      this.cells = out;
    }
    // contornos fechados do nível `level`, em coordenadas da grade (marching squares com interpolação nas arestas)
    contours(level) {
      const { w, h, cells } = this;
      const at = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? 0 : cells[y * w + x]);
      const W2 = w + 2;
      const hKey = (x, y) => ((y + 1) * W2 + (x + 1)) * 2, vKey = (x, y) => ((y + 1) * W2 + (x + 1)) * 2 + 1;
      const hPt = (x, y) => { const a = at(x, y), b = at(x + 1, y); return [x + clamp((level - a) / ((b - a) || 1e-6), 0, 1), y]; };
      const vPt = (x, y) => { const a = at(x, y), b = at(x, y + 1); return [x, y + clamp((level - a) / ((b - a) || 1e-6), 0, 1)]; };
      const segs = [], byKey = new Map();
      const add = (ka, pa, kb, pb) => {
        const i = segs.length;
        segs.push({ ka, pa, kb, pb, used: false });
        for (const k of [ka, kb]) { const l = byKey.get(k); if (l) l.push(i); else byKey.set(k, [i]); }
      };
      for (let y = -1; y < h; y++) {
        for (let x = -1; x < w; x++) {
          const idx = (at(x, y) >= level ? 8 : 0) | (at(x + 1, y) >= level ? 4 : 0) | (at(x + 1, y + 1) >= level ? 2 : 0) | (at(x, y + 1) >= level ? 1 : 0);
          if (idx === 0 || idx === 15) continue;
          const T = () => [hKey(x, y), hPt(x, y)], B = () => [hKey(x, y + 1), hPt(x, y + 1)];
          const L = () => [vKey(x, y), vPt(x, y)], R = () => [vKey(x + 1, y), vPt(x + 1, y)];
          const seg = (a, b) => add(a[0], a[1], b[0], b[1]);
          switch (idx) {
            case 1: case 14: seg(L(), B()); break;
            case 2: case 13: seg(B(), R()); break;
            case 3: case 12: seg(L(), R()); break;
            case 4: case 11: seg(T(), R()); break;
            case 6: case 9: seg(T(), B()); break;
            case 7: case 8: seg(T(), L()); break;
            case 5: seg(T(), L()); seg(B(), R()); break;
            default: seg(T(), R()); seg(L(), B());   // 10
          }
        }
      }
      // costura os segmentos em laços
      const loops = [];
      for (const s0 of segs) {
        if (s0.used) continue;
        s0.used = true;
        const loop = [s0.pa, s0.pb];
        let key = s0.kb;
        for (let guard = 0; guard < segs.length; guard++) {
          const next = (byKey.get(key) || []).map(i => segs[i]).find(s => !s.used);
          if (!next) break;
          next.used = true;
          if (next.ka === key) { loop.push(next.pb); key = next.kb; } else { loop.push(next.pa); key = next.ka; }
          if (key === s0.ka) break;
        }
        if (loop.length >= 4) loops.push(loop);
      }
      return loops;
    }
  }

  // ---------- FABRIK ----------
  // pts: [[x, y], ...] (pts[0] é a raiz, fica presa); lens[i] = comprimento do osso i → i+1. Mexe em pts e devolve se alcançou
  function fabrik(pts, lens, tx, ty, iters = 4) {
    const n = pts.length, rx = pts[0][0], ry = pts[0][1];
    let total = 0;
    for (const l of lens) total += l;
    const dRoot = Math.hypot(tx - rx, ty - ry);
    if (dRoot >= total) {   // longe demais: estica reto na direção do alvo
      const ux = (tx - rx) / dRoot, uy = (ty - ry) / dRoot;
      for (let i = 1; i < n; i++) { pts[i][0] = pts[i - 1][0] + ux * lens[i - 1]; pts[i][1] = pts[i - 1][1] + uy * lens[i - 1]; }
      return false;
    }
    for (let it = 0; it < iters; it++) {
      pts[n - 1][0] = tx; pts[n - 1][1] = ty;
      for (let i = n - 2; i >= 0; i--) {
        const dx = pts[i][0] - pts[i + 1][0], dy = pts[i][1] - pts[i + 1][1], d = Math.hypot(dx, dy) || 1e-6, k = lens[i] / d;
        pts[i][0] = pts[i + 1][0] + dx * k; pts[i][1] = pts[i + 1][1] + dy * k;
      }
      pts[0][0] = rx; pts[0][1] = ry;
      for (let i = 1; i < n; i++) {
        const dx = pts[i][0] - pts[i - 1][0], dy = pts[i][1] - pts[i - 1][1], d = Math.hypot(dx, dy) || 1e-6, k = lens[i - 1] / d;
        pts[i][0] = pts[i - 1][0] + dx * k; pts[i][1] = pts[i - 1][1] + dy * k;
      }
    }
    return true;
  }

  // ---------- boids com grade espacial ----------
  class Boids {
    // o: { radius, sep, ali, coh, seek, maxSpeed, maxForce, wander, seed }
    constructor(n, o = {}) {
      this.o = Object.assign({ radius: 46, sep: 1.6, ali: 0.9, coh: 0.7, seek: 1, maxSpeed: 260, maxForce: 520, wander: 90, seed: 7 }, o);
      this.items = [];
      this.grid = new Map();
      const R = rng(this.o.seed);
      for (let i = 0; i < n; i++) this.items.push({ x: 0, y: 0, vx: (R() - 0.5) * 80, vy: (R() - 0.5) * 80, ph: R() * TAU, k: 0.7 + R() * 0.6, i });
    }
    place(x, y, spread, seed = 3) {
      const R = rng(seed);
      for (const b of this.items) { const a = R() * TAU, r = Math.sqrt(R()) * spread; b.x = x + Math.cos(a) * r; b.y = y + Math.sin(a) * r; }
    }
    scatter(x, y, force, radius = 160) {
      for (const b of this.items) {
        const dx = b.x - x, dy = b.y - y, d = Math.hypot(dx, dy) || 1;
        if (d < radius) { const k = force * (1 - d / radius) / d; b.vx += dx * k; b.vy += dy * k; }
      }
    }
    // target: { x, y } ou função (boid) → { x, y } (cada um pode ter o seu alvo); bounds: [x0, y0, x1, y1] opcional
    step(dt, target, time = 0, bounds = null) {
      const { radius: r, sep, ali, coh, seek, maxSpeed, maxForce, wander } = this.o, items = this.items, grid = this.grid;
      grid.clear();
      for (const b of items) {
        const key = (Math.floor(b.x / r) * 73856093) ^ (Math.floor(b.y / r) * 19349663);
        const cell = grid.get(key);
        if (cell) cell.push(b); else grid.set(key, [b]);
      }
      for (const b of items) {
        let sx = 0, sy = 0, ax = 0, ay = 0, cx = 0, cy = 0, n = 0;
        const gx = Math.floor(b.x / r), gy = Math.floor(b.y / r);
        for (let j = -1; j <= 1; j++) {
          for (let i = -1; i <= 1; i++) {
            const cell = grid.get(((gx + i) * 73856093) ^ ((gy + j) * 19349663));
            if (!cell) continue;
            for (const q of cell) {
              if (q === b) continue;
              const dx = b.x - q.x, dy = b.y - q.y, d2 = dx * dx + dy * dy;
              if (d2 > r * r || d2 < 1e-6) continue;
              const d = Math.sqrt(d2);
              sx += dx / d * (1 - d / r); sy += dy / d * (1 - d / r);
              ax += q.vx; ay += q.vy; cx += q.x; cy += q.y; n++;
            }
          }
        }
        let fx = sx * sep * maxForce, fy = sy * sep * maxForce;
        if (n) {
          fx += (ax / n - b.vx) * ali; fy += (ay / n - b.vy) * ali;
          fx += (cx / n - b.x) * coh; fy += (cy / n - b.y) * coh;
        }
        const t = typeof target === 'function' ? target(b) : target;
        if (t) {
          const dx = t.x - b.x, dy = t.y - b.y, d = Math.hypot(dx, dy) || 1, sp = maxSpeed * Math.min(1, d / 90);   // chegar: freia perto
          fx += (dx / d * sp - b.vx) * seek * 2; fy += (dy / d * sp - b.vy) * seek * 2;
        }
        fx += Math.cos(time * 2.3 * b.k + b.ph) * wander; fy += Math.sin(time * 1.9 * b.k + b.ph * 1.7) * wander;
        const fm = Math.hypot(fx, fy);
        if (fm > maxForce) { fx *= maxForce / fm; fy *= maxForce / fm; }
        b.vx += fx * dt; b.vy += fy * dt;
        const v = Math.hypot(b.vx, b.vy), vmax = maxSpeed * b.k;
        if (v > vmax) { b.vx *= vmax / v; b.vy *= vmax / v; }
      }
      for (const b of items) {
        b.x += b.vx * dt; b.y += b.vy * dt;
        if (bounds) {
          if (b.x < bounds[0]) b.vx += 30; else if (b.x > bounds[2]) b.vx -= 30;
          if (b.y < bounds[1]) b.vy += 30; else if (b.y > bounds[3]) b.vy -= 30;
        }
      }
    }
  }

  // ---------- colonização do espaço ----------
  // Pontos de atração espalhados na copa; cada nó cresce na direção média dos pontos que estão mais perto dele do que de
  // qualquer outro nó; ponto alcançado some. O resultado é uma árvore que nunca se repete e não cruza galhos.
  // o: { h (altura da copa), w (largura), trunk (altura sem galho), n (pontos), step, reach, kill, lean, crown: 'tree' | 'vine' }
  const treeCache = new Map();
  function growTree(seed, o = {}) {
    const P = Object.assign({ h: 300, w: 260, trunk: 90, n: 110, step: 13, reach: 110, kill: 20, lean: 0, crown: 'tree' }, o);
    const key = seed + '|' + JSON.stringify(P);
    if (treeCache.has(key)) return treeCache.get(key);
    const R = rng(seed + 11);
    const att = [];
    for (let i = 0; i < P.n; i++) {
      const a = R() * TAU, r = Math.sqrt(R());
      if (P.crown === 'vine') att.push({ x: (R() * 2 - 1) * P.w * 0.5, y: -R() * P.h, on: true });   // moita: retângulo baixo e largo
      else att.push({ x: P.lean * P.h * 0.3 + Math.cos(a) * r * P.w * 0.5, y: -P.trunk - P.h * 0.5 + Math.sin(a) * r * P.h * 0.5, on: true });
    }
    const nodes = [{ x: 0, y: 0, parent: -1, it: 0, kids: 0 }];
    // tronco: sobe reto (com a inclinação) até a copa
    const trunkN = Math.max(1, Math.round(P.trunk / P.step));
    for (let i = 1; i <= trunkN; i++) nodes.push({ x: P.lean * i * P.step * 0.3 + (R() - 0.5) * 3, y: -i * P.step, parent: i - 1, it: i, kids: 0 });
    let it = trunkN;
    for (let guard = 0; guard < 90 && nodes.length < 420; guard++) {
      it++;
      const pull = new Map();
      let any = false;
      for (const a of att) {
        if (!a.on) continue;
        let best = -1, bd = P.reach * P.reach;
        for (let i = 0; i < nodes.length; i++) {
          const dx = a.x - nodes[i].x, dy = a.y - nodes[i].y, d2 = dx * dx + dy * dy;
          if (d2 < bd) { bd = d2; best = i; }
        }
        if (best < 0) continue;
        if (bd < P.kill * P.kill) { a.on = false; continue; }
        const d = Math.sqrt(bd), e = pull.get(best) || [0, 0];
        e[0] += (a.x - nodes[best].x) / d; e[1] += (a.y - nodes[best].y) / d;
        pull.set(best, e);
        any = true;
      }
      if (!any) break;
      for (const [i, e] of pull) {
        const m = Math.hypot(e[0], e[1]);
        if (m < 0.05) continue;
        const nx = nodes[i].x + e[0] / m * P.step, ny = nodes[i].y + e[1] / m * P.step;
        if (ny > -2) continue;
        nodes.push({ x: nx, y: ny, parent: i, it, kids: 0 });
      }
    }
    // modelo do cano: a grossura de um galho é a soma (em área) dos que saem dele
    for (const n of nodes) n.w = 0;
    for (let i = nodes.length - 1; i >= 0; i--) {
      const n = nodes[i];
      if (n.w === 0) n.w = 1;
      if (n.parent >= 0) { const p = nodes[n.parent]; p.w = Math.sqrt(p.w * p.w + n.w * n.w); p.kids++; }
    }
    const wMax = nodes[0].w || 1, itMax = it || 1;
    const segs = [], leaves = [];
    for (let i = 1; i < nodes.length; i++) {
      const n = nodes[i], p = nodes[n.parent];
      segs.push({ x0: p.x, y0: p.y, x1: n.x, y1: n.y, w0: p.w / wMax, w1: n.w / wMax, t: n.it / itMax });
      if (!n.kids) leaves.push({ x: n.x, y: n.y, a: Math.atan2(n.y - p.y, n.x - p.x), t: n.it / itMax, r: R() });
    }
    let top = 0;
    for (const n of nodes) if (n.y < top) top = n.y;
    const tree = { segs, leaves, h: -top, seed };
    treeCache.set(key, tree);
    return tree;
  }
  // desenha a árvore crescida até g (0..1). o: { x, y, scale, time, sway, bark, ink, leaf, leafHi, leafSize, flower, trunkW, flip }
  function drawTree(ctx, tree, g, o) {
    const s = o.scale || 1, fx = o.flip ? -1 : 1, time = o.time || 0, sway = o.sway === undefined ? 6 : o.sway, tw = o.trunkW || 14;
    const bend = y => Math.sin(time * 1.3 + (tree.seed % 7)) * sway * (y / (tree.h || 1)) * (y / (tree.h || 1));
    const X = (x, y) => o.x + (x * fx + bend(-y)) * s, Y = y => o.y + y * s;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (let pass = 0; pass < 2; pass++) {
      ctx.strokeStyle = pass ? (o.bark || '#3a2a18') : (o.ink || '#120c08');
      for (const q of tree.segs) {
        if (q.t > g) continue;
        const age = Math.min(1, (g - q.t) * 3 + 0.25), k = Math.min(1, (g - q.t) * 14);   // o galho novo sai fino e curto
        const w = Math.max(1.2, tw * (q.w0 + q.w1) * 0.5 * age) * s;
        ctx.lineWidth = pass ? w : w + 3.2 * s;
        ctx.beginPath();
        ctx.moveTo(X(q.x0, q.y0), Y(q.y0));
        ctx.lineTo(X(lerp(q.x0, q.x1, k), lerp(q.y0, q.y1, k)), Y(lerp(q.y0, q.y1, k)));
        ctx.stroke();
      }
    }
    if (o.leaf === null) return;
    const ls = (o.leafSize || 15) * s;
    for (const l of tree.leaves) {
      if (l.t > g) continue;
      const k = Math.min(1, (g - l.t) * 5 + 0.2), x = X(l.x, l.y), y = Y(l.y);
      const flut = Math.sin(time * 3 + l.r * 40) * 0.25;
      for (let j = 0; j < 3; j++) {
        const a = l.a * fx + (fx < 0 ? Math.PI : 0) + (j - 1) * 0.9 + flut;
        ctx.beginPath(); leafPath(ctx, x, y, a, ls * k * (0.75 + l.r * 0.5), ls * k * 0.42);
        ctx.fillStyle = j === 1 ? (o.leafHi || '#8fc24a') : (o.leaf || '#3f7a2c'); ctx.fill();
        ctx.lineWidth = 1.2 * s; ctx.strokeStyle = o.ink || '#120c08'; ctx.stroke();
      }
      if (o.flower && g >= 1 && l.r > 0.45) {
        ctx.beginPath(); ctx.arc(x, y, ls * 0.34, 0, TAU); ctx.fillStyle = o.flower; ctx.fill();
        ctx.lineWidth = 1.2 * s; ctx.strokeStyle = o.ink || '#120c08'; ctx.stroke();
      }
    }
  }

  // ---------- disco de Poisson (Bridson) ----------
  function poisson(w, h, r, seed = 1, max = 400) {
    const R = rng(seed), cell = r / Math.SQRT2, gw = Math.ceil(w / cell), gh = Math.ceil(h / cell);
    const grid = new Int32Array(gw * gh).fill(-1), pts = [], active = [];
    const put = (x, y) => { grid[Math.floor(y / cell) * gw + Math.floor(x / cell)] = pts.length; pts.push([x, y]); active.push(pts.length - 1); };
    put(R() * w, R() * h);
    while (active.length && pts.length < max) {
      const ai = Math.floor(R() * active.length), p = pts[active[ai]];
      let ok = false;
      for (let k = 0; k < 14 && !ok; k++) {
        const a = R() * TAU, d = r * (1 + R()), x = p[0] + Math.cos(a) * d, y = p[1] + Math.sin(a) * d;
        if (x < 0 || y < 0 || x >= w || y >= h) continue;
        const gx = Math.floor(x / cell), gy = Math.floor(y / cell);
        let far = true;
        for (let j = Math.max(0, gy - 2); j <= Math.min(gh - 1, gy + 2) && far; j++) {
          for (let i = Math.max(0, gx - 2); i <= Math.min(gw - 1, gx + 2); i++) {
            const q = grid[j * gw + i];
            if (q >= 0 && Math.hypot(pts[q][0] - x, pts[q][1] - y) < r) { far = false; break; }
          }
        }
        if (far) { put(x, y); ok = true; }
      }
      if (!ok) active.splice(ai, 1);
    }
    return pts;
  }

  // ---------- reserva de objetos ----------
  class Pool {
    constructor(make) { this.make = make; this.free = []; this.live = []; }
    get() { const o = this.free.pop() || this.make(); this.live.push(o); return o; }
    // percorre os vivos; fn devolve false para devolver o objeto à reserva
    each(fn) {
      const live = this.live;
      let n = 0;
      for (let i = 0; i < live.length; i++) { const o = live[i]; if (fn(o) === false) this.free.push(o); else live[n++] = o; }
      live.length = n;
    }
    clear() { for (const o of this.live) this.free.push(o); this.live.length = 0; }
  }

  // ---------- cipó e folha ----------
  // fita de largura variável (w0 na raiz, w1 na ponta) sobre a curva suave que passa pelos pontos; deixa o caminho pronto
  function vinePath(ctx, pts, w0, w1, sub = 4) {
    const c = pts.length > 2 ? catmullPts(pts, sub) : pts, n = c.length;
    if (n < 2) return false;
    const L = [], Rr = [];
    for (let i = 0; i < n; i++) {
      const a = c[Math.max(0, i - 1)], b = c[Math.min(n - 1, i + 1)];
      const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, w = lerp(w0, w1, i / (n - 1)) * 0.5;
      L.push([c[i][0] - dy / d * w, c[i][1] + dx / d * w]); Rr.push([c[i][0] + dy / d * w, c[i][1] - dx / d * w]);
    }
    ctx.beginPath();
    ctx.moveTo(L[0][0], L[0][1]);
    for (let i = 1; i < n; i++) ctx.lineTo(L[i][0], L[i][1]);
    for (let i = n - 1; i >= 0; i--) ctx.lineTo(Rr[i][0], Rr[i][1]);
    ctx.closePath();
    return true;
  }
  // folha pontuda saindo de (x, y) na direção a; não chama beginPath
  function leafPath(ctx, x, y, a, len, wid) {
    const ca = Math.cos(a), sa = Math.sin(a), mx = x + ca * len * 0.5, my = y + sa * len * 0.5, tx = x + ca * len, ty = y + sa * len;
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(mx - sa * wid, my + ca * wid, tx, ty);
    ctx.quadraticCurveTo(mx + sa * wid, my - ca * wid, x, y);
  }

  return { noise2, fbm, FireField, fabrik, Boids, growTree, drawTree, poisson, Pool, vinePath, leafPath };
})();
