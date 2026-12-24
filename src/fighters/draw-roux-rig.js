// Roux: aparelho físico (só apresentação; nada aqui toca a simulação).
//  - A CASACA: duas abas de pano verlet presas na cintura (a de cá e a de lá), 4 × 6 pontos cada, com limite de esticamento,
//    roda que abre com as coxas e voo que segue o corpo. A de lá mostra o forro de gavetas e ganchos.
//  - O RABO DE CABELO: corrente curta presa na nuca, e a FITA dourada que balança com ele.
//  - Traços de desenho comuns (ruxShape, ruxSoft, ruxLine, ruxBand...) usados por draw-roux.js e draw-roux-extra.js.
'use strict';

const RUX_PAL = RUX_DEF.look.rux;
const RUX_COAT_C = 4, RUX_COAT_R = 6, RUX_COAT_SEG = 14.5, RUX_TELE = 150, RUX_TAIL_N = 6;

// ---------- traço ----------
function ruxShape(ctx, pts, fill, edge, w = 2) {
  poly(ctx, pts); ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = w; ctx.lineJoin = 'round'; ctx.stroke(); }
}
// contorno fechado e macio (passa pelos meios dos lados)
function ruxSoft(ctx, pts, fill, edge, w = 2) {
  const n = pts.length, m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], s = m(pts[n - 1], pts[0]);
  ctx.beginPath(); ctx.moveTo(s[0], s[1]);
  for (let i = 0; i < n; i++) { const q = m(pts[i], pts[(i + 1) % n]); ctx.quadraticCurveTo(pts[i][0], pts[i][1], q[0], q[1]); }
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = w; ctx.lineJoin = 'round'; ctx.stroke(); }
}
function ruxLine(ctx, pts, color, w) { ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; poly(ctx, pts); ctx.stroke(); }
const ruxMix = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
function ruxBand(pts, ws) {
  const n = pts.length, L = [], R = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, w = ws[i] / 2;
    L.push([pts[i][0] - dy / d * w, pts[i][1] + dx / d * w]); R.push([pts[i][0] + dy / d * w, pts[i][1] - dx / d * w]);
  }
  return { L, R, out: L.concat(R.slice().reverse()) };
}
// referencial do tronco: u ao longo da coluna, n para a frente dele
function ruxFrame(S) {
  const f = Math.sign(S.face) || 1, fa = Math.max(0.66, Math.abs(S.face));
  let ux = S.neck[0] - S.hip[0], uy = S.neck[1] - S.hip[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  return { f, fa, ux, uy, nx: -uy * f, ny: ux * f, T: d };
}
const ruxPt = (S, fr, a, b) => [S.hip[0] + fr.ux * a + fr.nx * b * fr.fa, S.hip[1] + fr.uy * a + fr.ny * b * fr.fa];

// só encurta (pano não empurra): acima de `len`
function ruxLink(a, b, len, pin) {
  const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1e-6;
  if (d <= len) return;
  const q = (d - len) / d * (pin ? 1 : 0.5);
  b[0] -= dx * q; b[1] -= dy * q;
  if (!pin) { a[0] += dx * q; a[1] += dy * q; }
}

// ---------- uma aba da casaca ----------
// near: a de cá (cobre da coxa da frente até as costas); a de lá fica um pouco adiante e mais curta
class RuxFlap {
  constructor(near) { this.near = near; this.p = []; for (let i = 0; i < RUX_COAT_C * RUX_COAT_R; i++) this.p.push([0, 0, 0, 0]); this.ready = false; this.max = 1; }
  at(r, c) { return this.p[r * RUX_COAT_C + c]; }

  // para onde o pano quer cair: da frente (v = 0) às costas (v = 1); a coxa de trás empurra a barra
  aim(S, fr) {
    const g = k => clamp(Math.atan2((k[0] - S.hip[0]) * fr.f, k[1] - S.hip[1]), -1.4, 1.5), a = g(S.kF), b = g(S.kB), lo = Math.min(a, b);
    this.a0 = this.near ? clamp(lerp(lo, Math.max(a, b), 0.42), -0.9, 0.5) : clamp(Math.max(a, b) * 0.5, -0.4, 0.6);
    this.a1 = Math.min(this.a0 - 0.5, lo - 0.3);
  }
  rest(S, fr, r, c) {
    const v = c / (RUX_COAT_C - 1), w = S.R.tw * (this.near ? lerp(0.34, -0.66, v) : lerp(0.52, -0.5, v)), a = lerp(this.a0, this.a1, v), l = r * RUX_COAT_SEG * (this.near ? 1 : 0.94);
    return [S.hip[0] + fr.nx * w * fr.fa + fr.ux * 5 + Math.sin(a) * fr.f * l, S.hip[1] + fr.ny * w * fr.fa * 0.6 + fr.uy * 5 + Math.cos(a) * l];
  }

  step(S, fr, live, vx, floor) {
    const P = this.p;
    this.aim(S, fr);
    if (this.ready && Math.hypot(P[1][0] - S.hip[0], P[1][1] - S.hip[1]) > RUX_TELE) this.ready = false;
    for (let r = 0; r < (this.ready ? 1 : RUX_COAT_R); r++) for (let c = 0; c < RUX_COAT_C; c++) { const q = this.rest(S, fr, r, c), p = this.at(r, c); p[0] = p[2] = q[0]; p[1] = p[3] = q[1]; }
    this.ready = true;
    if (!live) return;
    for (let r = 1; r < RUX_COAT_R; r++) for (let c = 0; c < RUX_COAT_C; c++) {
      const p = this.at(r, c), q = this.rest(S, fr, r, c), x = p[0], y = p[1];
      p[0] += clamp((x - p[2]) * 0.88, -26, 26) + (q[0] - x) * 0.12 - clamp(vx * 0.0018, -1.5, 1.5) * r * 0.8;
      p[1] += clamp((y - p[3]) * 0.88, -26, 26) + (q[1] - y) * 0.1 + 0.55;
      const ex = p[0] - q[0], ey = p[1] - q[1], e = Math.hypot(ex, ey), m = 4 + r * 9;
      if (e > m) { p[0] = q[0] + ex / e * m; p[1] = q[1] + ey / e * m; }
      p[2] = x; p[3] = y;
    }
    for (let it = 0; it < 5; it++) for (let r = 1; r < RUX_COAT_R; r++) for (let c = 0; c < RUX_COAT_C; c++) {
      ruxLink(this.at(r - 1, c), this.at(r, c), RUX_COAT_SEG * 1.05, r === 1);
      if (c) ruxLink(this.at(r, c - 1), this.at(r, c), S.R.tw * (0.36 + r * 0.13), false);
    }
    this.max = 1;
    for (let r = 1; r < RUX_COAT_R; r++) for (let c = 0; c < RUX_COAT_C; c++) {
      const a = this.at(r - 1, c), b = this.at(r, c), d = Math.hypot(b[0] - a[0], b[1] - a[1]), lim = RUX_COAT_SEG * 1.12;
      if (d > lim) { b[0] = a[0] + (b[0] - a[0]) * lim / d; b[1] = a[1] + (b[1] - a[1]) * lim / d; }
      if (b[1] > floor - 2) b[1] = floor - 2;
      this.max = Math.max(this.max, Math.min(d, lim) / RUX_COAT_SEG);
    }
  }
}

// ---------- o rabo de cabelo ----------
class RuxTail {
  constructor() { this.p = Array.from({ length: RUX_TAIL_N }, () => [0, 0, 0, 0]); this.ready = false; }
  step(a, f, live) {
    const P = this.p, seg = 8;
    if (!this.ready || Math.hypot(P[0][0] - a[0], P[0][1] - a[1]) > RUX_TELE) { P.forEach((p, i) => { p[0] = p[2] = a[0] - f * i * 3; p[1] = p[3] = a[1] + i * seg; }); this.ready = true; }
    P[0][0] = P[0][2] = a[0]; P[0][1] = P[0][3] = a[1];
    if (!live) return;
    for (let i = 1; i < P.length; i++) {
      const p = P[i], x = p[0], y = p[1], rx = P[i - 1][0] - f * 4.4, ry = P[i - 1][1] + 6.6;
      p[0] += (x - p[2]) * 0.86 + (rx - x) * 0.12; p[1] += (y - p[3]) * 0.86 + (ry - y) * 0.12 + 0.3; p[2] = x; p[3] = y;
    }
    for (let it = 0; it < 4; it++) for (let i = 1; i < P.length; i++) ruxLink(P[i - 1], P[i], seg, i === 1);
    for (let i = 1; i < P.length; i++) { const p = P[i], q = P[i - 1], d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (d > seg * 1.1) { p[0] = q[0] + (p[0] - q[0]) * seg / d; p[1] = q[1] + (p[1] - q[1]) * seg / d; } }
  }
}

function ruxLookAttach(view) {
  const ex = { F: null, S: null, near: new RuxFlap(true), far: new RuxFlap(false), tail: new RuxTail(), hipX: null, vx: 0, t: 0, eye: 0, crown: 0, crownV: 0, steal: 0 };
  ex.step = (F, T, S, live) => {
    const fr = ruxFrame(S), dx = ex.hipX === null || Math.abs(S.hip[0] - ex.hipX) > RUX_TELE ? 0 : S.hip[0] - ex.hipX, acc = clamp(dx - ex.vx, -9, 9);
    ex.F = F; ex.S = S; ex.hipX = S.hip[0]; ex.vx = dx;
    const floor = F && F.y !== undefined && typeof pisoY === 'function' ? Math.max(pisoY(F), S.fF[1], S.fB[1]) : 0;
    ex.near.step(S, fr, live, dx * 60, floor); ex.far.step(S, fr, live, dx * 60, floor);
    const u = ruxHeadFrame(S);
    ex.tail.step(u.at(-0.98, -0.02), fr.f, live);
    if (!live) return;
    ex.t++;
    // os olhos acendem quando rouba e no Panteão; o diadema treme no baque
    const M = typeof G !== 'undefined' && G && G.M && F.ruxM ? G.M : null, on = M && (F.ruxPan > 0 || (F.ruxEye > 0 && M.frame - F.ruxEye < 40));
    ex.eye += ((on ? 1 : clamp(S.P[PX.glow] || 0, 0, 1)) - ex.eye) * 0.25;
    ex.crownV = (ex.crownV - acc * 0.012 * fr.f - ex.crown * 0.3) * 0.8; ex.crown = clamp(ex.crown + ex.crownV, -0.2, 0.2);
  };
  ex.hit = (e, dmg) => {
    const d = e.dir || 1, k = Math.min(1, dmg / 90);
    ex.crownV += 0.12 * k; for (const fl of [ex.near, ex.far]) for (const p of fl.p) p[2] -= d * 4 * k;
    for (const p of ex.tail.p) p[2] -= d * 5 * k;
  };
  ex.recoil = () => { ex.crownV += 0.02; };
  ex.land = v => { for (const fl of [ex.near, ex.far]) fl.p.forEach((p, i) => { p[3] += clamp(v / 400, 0, 4) * Math.floor(i / RUX_COAT_C) * 0.3; }); };
  void view;
  return ex;
}
// referencial da cabeça em raios: x para a frente do rosto, y para baixo
function ruxHeadFrame(S) {
  const f = Math.sign(S.face) || 1, fa = Math.max(0.7, Math.abs(S.face)), hr = S.R.hr;
  let ux = S.head[0] - S.neck[0], uy = S.head[1] - S.neck[1]; const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  const nx = -uy * f, ny = ux * f;
  return { f, fa, hr, ux, uy, nx, ny, at: (x, y) => [S.head[0] + (nx * fa * x - ux * y) * hr, S.head[1] + (ny * fa * x - uy * y) * hr] };
}
