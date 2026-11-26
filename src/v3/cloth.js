// Tecido com física (motor 3.0, só visual): uma malha de partículas (verlet) presa ao corpo —
// capa nos ombros, saia/hakama na cintura ou uma faixa num osso. Tem gravidade, vento contrário ao
// deslocamento, esvoaça com a aceleração do ponto de fixação, não atravessa o tronco (fica atrás
// do corpo) nem o chão, e rasga na barra (franjas). Desenhado como uma peça só, com dobras.
'use strict';

const CLOTH_SUB = 2;
const CLOTH_ITERS = 5;
const CLOTH_GRAV = 1500;
const CLOTH_DAMP = 0.975;
const CLOTH_FLOOR = -2;

class Cloth {
  // cfg: { type: 'cape'|'waist'|'strip', cols, rows, w (largura no topo), len, color, edge, line,
  //        tatter (0..1, franjas da barra), wind (força), lift (sobe com a corrida), bone (strip: [a, b]) }
  constructor(cfg, R) {
    const s = R.s;
    this.cfg = cfg; this.R = R;
    this.cols = cfg.cols || (cfg.type === 'strip' ? 2 : 4);
    this.rows = cfg.rows || 8;
    this.w = (cfg.w || 36) * s; this.len = (cfg.len || 110) * s;
    const n = this.cols * this.rows;
    this.x = new Float32Array(n); this.y = new Float32Array(n);
    this.px = new Float32Array(n); this.py = new Float32Array(n);
    this.ready = false;
    this.ax = 0; this.ay = 0; this.avx = 0; this.avy = 0;
    // franjas: cada coluna da barra tem um comprimento ligeiramente diferente
    const rr = rng((cfg.seed || 11) + this.cols);
    this.frill = [];
    for (let c = 0; c < this.cols; c++) this.frill.push(1 - (cfg.tatter || 0) * (0.15 + rr() * 0.5));
    this.segH = this.len / (this.rows - 1);
    this.segW = this.cols > 1 ? this.w / (this.cols - 1) : 0;
    this.k = 1; // tamanho de quem veste (S.k, gancho genérico de tamanho): o pano cresce junto com o corpo
  }

  idx(c, r) { return r * this.cols + c; }

  // pontos de fixação da fileira de cima, a partir do esqueleto físico
  pins(S) {
    const f = Math.sign(S.face) || 1, cfg = this.cfg, R = this.R, out = [], sk = this.k;
    const half = this.w / 2 * sk;
    if (cfg.type === 'strip') {
      const A = S[cfg.bone[0]], B = S[cfg.bone[1]];
      const u = cfg.at !== undefined ? cfg.at : 0.5;
      const x = lerp(A[0], B[0], u), y = lerp(A[1], B[1], u);
      let dx = B[0] - A[0], dy = B[1] - A[1];
      const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d;
      for (let c = 0; c < this.cols; c++) {
        const k = this.cols > 1 ? c / (this.cols - 1) - 0.5 : 0;
        out.push([x - dy * k * this.w * sk * 0.6, y + dx * k * this.w * sk * 0.6]);
      }
      return out;
    }
    // capa: na linha dos ombros, um pouco atrás; saia: na cintura
    const top = cfg.type === 'waist' ? [lerp(S.hip[0], S.neck[0], 0.08), lerp(S.hip[1], S.neck[1], 0.08)] : [lerp(S.neck[0], S.hip[0], 0.06), lerp(S.neck[1], S.hip[1], 0.06)];
    let ux = S.neck[0] - S.hip[0], uy = S.neck[1] - S.hip[1];
    const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
    const nx = -uy, ny = ux; // perpendicular ao tronco (linha dos ombros)
    const back = cfg.type === 'waist' ? 0 : -f * (cfg.back !== undefined ? cfg.back : 6) * R.s * sk;
    for (let c = 0; c < this.cols; c++) {
      const k = this.cols > 1 ? c / (this.cols - 1) - 0.5 : 0;
      // de frente o pano abre na largura; de lado (|face| 1) fecha um pouco atrás das costas
      const spread = this.cols > 1 ? half * 2 * k * lerp(1, 0.55, Math.abs(S.face)) : 0;
      out.push([top[0] + nx * spread + ux * back * 0, top[1] + ny * spread]);
    }
    // a capa pende de trás dos ombros
    if (cfg.type === 'cape') for (const p of out) p[0] += back;
    return out;
  }

  reset(pins) {
    for (let c = 0; c < this.cols; c++) {
      for (let r = 0; r < this.rows; r++) {
        const i = this.idx(c, r);
        this.x[i] = this.px[i] = pins[c][0];
        this.y[i] = this.py[i] = Math.min(CLOTH_FLOOR, pins[c][1] + r * this.segH * this.k);
      }
    }
    this.ax = pins[0][0]; this.ay = pins[0][1]; this.avx = this.avy = 0;
    this.ready = true;
  }

  // S: esqueleto físico; F: lutador (velocidade); live: falso na pausa de impacto
  step(S, F, live, t) {
    this.k = S.k || 1;
    const pins = this.pins(S);
    if (!this.ready || Math.hypot(pins[0][0] - this.ax, pins[0][1] - this.ay) > V2_TELEPORT) this.reset(pins);
    if (!live) { this.pin(pins); return; }
    const cfg = this.cfg, f = Math.sign(S.face) || 1;
    const vx = (pins[0][0] - this.ax) / DT, vy = (pins[0][1] - this.ay) / DT;
    const accx = (vx - this.avx) / DT, accy = (vy - this.avy) / DT;
    this.ax = pins[0][0]; this.ay = pins[0][1]; this.avx = vx; this.avy = vy;
    const spd = Math.hypot(F.vx, F.vy);
    // vento: contra o deslocamento, mais um sopro de trás para a capa abrir quando corre
    const windX = -F.vx * 1.6 - f * ((cfg.wind !== undefined ? cfg.wind : 420) + spd * 0.5) + Math.sin(t * 7) * 90 + Math.sin(t * 2.3) * 70;
    const windY = -(cfg.lift !== undefined ? cfg.lift : 0.9) * Math.abs(F.vx) * 1.4 - Math.max(0, -F.vy) * 0.6 + Math.sin(t * 5.3) * 60;
    const h = DT / CLOTH_SUB, h2 = h * h;
    const n = this.cols * this.rows;
    for (let s = 0; s < CLOTH_SUB; s++) {
      for (let i = 0; i < n; i++) {
        const r = Math.floor(i / this.cols), k = r / (this.rows - 1);
        if (r === 0) continue;
        const dx = (this.x[i] - this.px[i]) * CLOTH_DAMP, dy = (this.y[i] - this.py[i]) * CLOTH_DAMP;
        this.px[i] = this.x[i]; this.py[i] = this.y[i];
        // o tecido sente a aceleração de quem o veste (chicoteia ao parar)
        this.x[i] += dx + (windX * k - accx * 0.35 * k) * h2;
        this.y[i] += dy + ((cfg.grav !== undefined ? cfg.grav : CLOTH_GRAV) + windY * k - accy * 0.25 * k) * h2;
      }
      for (let it = 0; it < CLOTH_ITERS; it++) {
        this.pin(pins);
        // estrutura: vertical (coluna) e horizontal (fileira); cisalhamento leve
        const sk = this.k;
        for (let c = 0; c < this.cols; c++) {
          for (let r = 1; r < this.rows; r++) this.link(this.idx(c, r - 1), this.idx(c, r), this.segH * this.frill[c] ** (r / (this.rows - 1)) * sk, r === 1 ? 0 : 0.5);
        }
        for (let r = 1; r < this.rows; r++) {
          for (let c = 1; c < this.cols; c++) this.link(this.idx(c - 1, r), this.idx(c, r), this.segW * (1 + (this.cfg.flare !== undefined ? this.cfg.flare : 0.6) * (r / (this.rows - 1))) * sk, 0.5);
          if (this.cols > 1 && r > 1) for (let c = 1; c < this.cols; c++) this.linkMax(this.idx(c - 1, r - 1), this.idx(c, r), Math.hypot(this.segW * 1.6, this.segH) * 1.15 * sk);
        }
        this.collide(S, f);
      }
    }
  }

  pin(pins) {
    for (let c = 0; c < this.cols; c++) { const i = this.idx(c, 0); this.x[i] = this.px[i] = pins[c][0]; this.y[i] = this.py[i] = pins[c][1]; }
  }

  link(a, b, L, wa) {
    const dx = this.x[b] - this.x[a], dy = this.y[b] - this.y[a], d = Math.hypot(dx, dy) || 1e-6;
    const k = (d - L) / d, wb = 1 - wa;
    this.x[a] += dx * k * wa; this.y[a] += dy * k * wa;
    this.x[b] -= dx * k * wb; this.y[b] -= dy * k * wb;
  }
  linkMax(a, b, L) {
    const dx = this.x[b] - this.x[a], dy = this.y[b] - this.y[a], d = Math.hypot(dx, dy);
    if (d <= L || d < 1e-6) return;
    const k = (d - L) / d * 0.5;
    this.x[a] += dx * k; this.y[a] += dy * k; this.x[b] -= dx * k; this.y[b] -= dy * k;
  }

  // o pano não entra no tronco (fica do lado das costas) nem no chão
  collide(S, f) {
    const cfg = this.cfg, R = this.R;
    const behind = cfg.type === 'cape' || cfg.type === 'waist';
    const ax = S.hip[0], ay = S.hip[1], bx = S.neck[0], by = S.neck[1];
    const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy || 1;
    const rad = R.tw * (cfg.type === 'waist' ? 0.9 : 0.75) * this.k;
    const n = this.cols * this.rows;
    for (let i = this.cols; i < n; i++) {
      if (this.y[i] > CLOTH_FLOOR) { this.y[i] = CLOTH_FLOOR; this.x[i] = lerp(this.x[i], this.px[i], 0.4); }
      if (!behind) continue;
      const u = clamp(((this.x[i] - ax) * dx + (this.y[i] - ay) * dy) / L2, -0.1, 1.05);
      const qx = ax + dx * u, qy = ay + dy * u;
      const ox = this.x[i] - qx, oy = this.y[i] - qy, d = Math.hypot(ox, oy);
      if (d >= rad) continue;
      // dentro do tronco: sai pelo lado das costas (o pano nunca aparece na frente do corpo)
      const side = ox * f;
      if (side > 0 && u > 0.05 && u < 1) { this.x[i] = qx - f * rad; this.y[i] = qy + oy * 0.5; }
      else { const k = rad / (d || 1); this.x[i] = qx + ox * k; this.y[i] = qy + oy * k; }
    }
  }

  // contorno (coluna 0 descendo, barra, última coluna subindo) e as dobras (colunas do meio)
  outline(shift = 0) {
    const pts = [];
    for (let r = 0; r < this.rows; r++) pts.push([this.x[this.idx(0, r)] + shift, this.y[this.idx(0, r)]]);
    for (let c = 1; c < this.cols; c++) pts.push([this.x[this.idx(c, this.rows - 1)] + shift, this.y[this.idx(c, this.rows - 1)]]);
    for (let r = this.rows - 2; r >= 0; r--) pts.push([this.x[this.idx(this.cols - 1, r)] + shift, this.y[this.idx(this.cols - 1, r)]]);
    return pts;
  }
  column(c, shift = 0) {
    const pts = [];
    for (let r = 0; r < this.rows; r++) pts.push([this.x[this.idx(c, r)] + shift, this.y[this.idx(c, r)]]);
    return pts;
  }
}

// desenho: peça preenchida com sombra na dobra, fio da barra e as dobras internas
function drawCloth(ctx, cloth, shift = 0, alpha = 1) {
  if (!cloth.ready) return;
  const cfg = cloth.cfg;
  const out = catmullPts(cloth.outline(shift), 2);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ctx.fillStyle = cfg.color || '#2a0f12';
  poly(ctx, out); ctx.closePath(); ctx.fill();
  if (cfg.edge) { ctx.strokeStyle = cfg.edge; ctx.lineWidth = 1.6; ctx.stroke(); }
  // dobras: as colunas internas, mais escuras
  ctx.strokeStyle = cfg.line || 'rgba(0,0,0,0.28)';
  ctx.lineWidth = 2.2;
  for (let c = 1; c < cloth.cols - 1; c++) { poly(ctx, catmullPts(cloth.column(c, shift), 2)); ctx.stroke(); }
  // brilho do lado de fora (pano que pega luz)
  if (cfg.sheen) {
    ctx.strokeStyle = cfg.sheen; ctx.lineWidth = 3;
    poly(ctx, catmullPts(cloth.column(0, shift), 2)); ctx.stroke();
  }
  ctx.restore();
}
