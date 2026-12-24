// Tiamara: aparelho físico do corpo (só apresentação; a simulação nunca lê nada daqui).
//  - O VESTIDO, aberto dos dois lados: um pano na frente (LvtCloth 4 × 5) e a CAUDA DE BARBATANA atrás (5 × 7), comprida, que
//    arrasta no chão e abre em leque na ponta. Cada pano segue a sua coxa, tem peso de pano molhado e limite de esticamento.
//  - O CABELO DE ALGAS: seis mechas grossas e molhadas, cada uma uma corda verlet com chão, que atrasam e batem nas costas.
//  - A PRESENÇA: ela não balança, assenta. Um peso por mola (ex.sink) que afunda no pouso e no golpe pesado.
//  - A HIDRA (LvtHydra, em draw-levi-extra.js) mora aqui em ex.hydra; quem a move é o corpo 3D, ou este arquivo sem WebGL.
'use strict';

const LVT_TELE = 150;
function lvtFrame(S) {
  const f = Math.sign(S.face) || 1, fa = Math.max(0.66, Math.abs(S.face));
  let ux = S.neck[0] - S.hip[0], uy = S.neck[1] - S.hip[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  return { f, fa, ux, uy, nx: -uy * f, ny: ux * f, T: d };
}
const lvtPt = (S, fr, a, b) => [S.hip[0] + fr.ux * a + fr.nx * b * fr.fa, S.hip[1] + fr.uy * a + fr.ny * b * fr.fa];
// cabeça: x para a frente do rosto, y para baixo, em raios da cabeça
function lvtHeadPt(S, x, y) {
  const f = Math.sign(S.face) || 1, fa = Math.max(0.7, Math.abs(S.face)), hr = S.R.hr;
  let ux = S.head[0] - S.neck[0], uy = S.head[1] - S.neck[1]; const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  return [S.head[0] + (-uy * f * fa * x - ux * y) * hr, S.head[1] + (ux * f * fa * x - uy * y) * hr];
}

// ---------- pano: colunas × linhas, com repouso dado por uma função ----------
class LvtCloth {
  constructor(o) { Object.assign(this, { soft: 0.12, slack: 7, grav: 0.8 }, o); this.p = []; for (let i = 0; i < this.C * this.R; i++) this.p.push([0, 0, 0, 0]); this.ready = false; this.max = 1; }
  at(r, c) { return this.p[r * this.C + c]; }
  step(S, fr, live, vx, floor) {
    const P = this.p, { C, R } = this;
    if (this.ready && Math.hypot(P[0][0] - S.hip[0], P[0][1] - S.hip[1]) > LVT_TELE) this.ready = false;
    if (this.ready && this.f !== fr.f) { for (const p of P) { p[0] = 2 * S.hip[0] - p[0]; p[2] = 2 * S.hip[0] - p[2]; } }   // virou: o pano vira junto
    this.f = fr.f;
    this.aim(S, fr);
    for (let r = 0; r < (this.ready ? 1 : R); r++) for (let c = 0; c < C; c++) { const q = this.rest(S, fr, c, r), p = P[r * C + c]; p[0] = p[2] = q[0]; p[1] = p[3] = Math.min(q[1], floor); }
    this.ready = true;
    if (!live) return;
    for (let r = 1; r < R; r++) for (let c = 0; c < C; c++) {
      const p = P[r * C + c], q = this.rest(S, fr, c, r), x = p[0], y = p[1], k = this.soft * (1.5 - r / R);
      p[0] += clamp((x - p[2]) * 0.88, -24, 24) + (q[0] - x) * k - clamp(vx * 0.03, -1.4, 1.4) * r / R;
      p[1] += clamp((y - p[3]) * 0.88, -24, 24) + (q[1] - y) * k + this.grav;
      const ex = p[0] - q[0], ey = p[1] - q[1], e = Math.hypot(ex, ey), m = 5 + r * this.slack;
      if (e > m) { p[0] = q[0] + ex / e * m; p[1] = q[1] + ey / e * m; }
      if (p[1] > floor) { p[1] = floor; p[0] = lerp(p[0], x, 0.3); }
      p[2] = x; p[3] = y;
    }
    for (let it = 0; it < 5; it++) for (let r = 1; r < R; r++) for (let c = 0; c < C; c++) {
      this.link(P[(r - 1) * C + c], P[r * C + c], this.seg(r), 1.05, r === 1);
      if (c) this.link(P[r * C + c - 1], P[r * C + c], this.wide(S, r) / (C - 1), 1.25, false);
    }
    this.max = 1;
    for (let r = 1; r < R; r++) for (let c = 0; c < C; c++) {
      const a = P[(r - 1) * C + c], b = P[r * C + c], d = Math.hypot(b[0] - a[0], b[1] - a[1]), lim = this.seg(r) * 1.12;
      if (d > lim) { b[0] = a[0] + (b[0] - a[0]) * lim / d; b[1] = a[1] + (b[1] - a[1]) * lim / d; }
      this.max = Math.max(this.max, Math.min(d, lim) / this.seg(r));
    }
  }
  link(a, b, len, k, pin) {
    const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1e-6, m = len * k;
    if (d <= m) return;
    const q = (d - m) / d * (pin ? 1 : 0.5);
    b[0] -= dx * q; b[1] -= dy * q;
    if (!pin) { a[0] += dx * q; a[1] += dy * q; }
  }
  row(r) { return Array.from({ length: this.C }, (_, c) => this.at(r, c)); }
  col(c) { return Array.from({ length: this.R }, (_, r) => this.at(r, c)); }
}
const lvtThighA = (S, fr, k) => clamp(Math.atan2((k[0] - S.hip[0]) * fr.f, k[1] - S.hip[1]), -1.4, 1.7);

// pano da frente: estreito, cai entre as pernas e segue a coxa da frente
const lvtFrontCloth = () => new LvtCloth({
  C: 4, R: 5, slack: 5, seg: r => 15, wide: (S, r) => S.R.tw * (0.62 + r * 0.1),
  aim(S, fr) { this.a = lvtThighA(S, fr, S.kF) * 0.72 + 0.06; },
  rest(S, fr, c, r) {
    const u = c / 3, w = S.R.tw * lerp(-0.02, 0.62, u), a = this.a + (u - 0.4) * 0.3, l = r * 15;
    return [S.hip[0] + (fr.nx * w * fr.fa + Math.sin(a) * fr.f * l) + fr.ux * 3, S.hip[1] + fr.ny * w * fr.fa + Math.cos(a) * l + fr.uy * 3];
  },
});
// a cauda: cai pelas costas, encosta no chão e abre em barbatana
const lvtTailCloth = () => new LvtCloth({
  C: 5, R: 7, slack: 8, soft: 0.09, grav: 1.05, seg: r => 17.5, wide: (S, r) => S.R.tw * (0.72 + r * 0.16 + (r > 4 ? (r - 4) * 0.36 : 0)),
  aim(S, fr) { this.a = Math.min(-0.16, lvtThighA(S, fr, S.kB) * 0.62 - 0.16); },
  rest(S, fr, c, r) {
    const u = c / 4, w = S.R.tw * lerp(-0.66, 0.1, u), l = r * 17.5, a = this.a - r * 0.07 + (u - 0.5) * (0.2 + r * 0.05);
    return [S.hip[0] + fr.nx * w * fr.fa + Math.sin(a) * fr.f * l + fr.ux * 5, S.hip[1] + fr.ny * w * fr.fa + Math.cos(a) * l + fr.uy * 5];
  },
});

// ---------- cabelo de algas ----------
// raiz na cabeça (em raios), comprimento, grossura e para onde cai
const LVT_LOCKS = [
  { x: -0.72, y: -0.42, len: 132, w: 21, lean: -0.5 }, { x: -0.9, y: -0.02, len: 118, w: 22, lean: -0.34 }, { x: -0.62, y: 0.36, len: 126, w: 19, lean: -0.18 },
  { x: -0.34, y: 0.6, len: 104, w: 16, lean: -0.06 }, { x: -0.86, y: 0.2, len: 146, w: 17, lean: -0.62 },
  { x: 0.02, y: 0.34, len: 92, w: 14, lean: 0.16, front: true },
];
const LVT_LOCK_N = 7;
class LvtHair {
  constructor() { this.L = LVT_LOCKS.map(() => null); }
  step(S, fr, live, floor) {
    LVT_LOCKS.forEach((d, i) => {
      const o = lvtHeadPt(S, d.x, d.y), seg = d.len / LVT_LOCK_N;
      let P = this.L[i];
      if (P && Math.hypot(P[0][0] - o[0], P[0][1] - o[1]) > LVT_TELE) P = null;
      if (!P) P = this.L[i] = Array.from({ length: LVT_LOCK_N + 1 }, (_, k) => { const x = o[0] + Math.sin(d.lean) * fr.f * seg * k, y = o[1] + Math.cos(d.lean) * seg * k; return [x, y, x, y]; });
      P[0][0] = P[0][2] = o[0]; P[0][1] = P[0][3] = o[1];
      if (!live) return;
      for (let k = 1; k <= LVT_LOCK_N; k++) {
        const p = P[k], x = p[0], y = p[1];
        p[0] += clamp((x - p[2]) * 0.9, -26, 26) + Math.sin(d.lean) * fr.f * 0.5 * (1 - k / LVT_LOCK_N * 0.6); p[1] += clamp((y - p[3]) * 0.9, -26, 26) + 1.15;
        p[2] = x; p[3] = y;
      }
      for (let it = 0; it < 6; it++) for (let k = 1; k <= LVT_LOCK_N; k++) {
        const a = P[k - 1], b = P[k], dx = b[0] - a[0], dy = b[1] - a[1], q = Math.hypot(dx, dy) || 1e-6, m = (q - seg) / q;
        if (k === 1) { b[0] -= dx * m; b[1] -= dy * m; } else { a[0] += dx * m * 0.5; a[1] += dy * m * 0.5; b[0] -= dx * m * 0.5; b[1] -= dy * m * 0.5; }
        // não atravessa as costas: empurra para trás do tronco
        const s = (b[0] - S.neck[0]) * fr.f; if (!d.front && b[1] > S.neck[1] && b[1] < S.hip[1] && s > -4) b[0] -= (s + 4) * fr.f * 0.5;
        if (b[1] > floor) b[1] = floor;
      }
      for (let k = 1; k <= LVT_LOCK_N; k++) { const a = P[k - 1], b = P[k], dx = b[0] - a[0], dy = b[1] - a[1], q = Math.hypot(dx, dy) || 1e-6; if (q > seg * 1.1) { b[0] = a[0] + dx * seg * 1.1 / q; b[1] = a[1] + dy * seg * 1.1 / q; } }
    });
  }
}

function lvtLookAttach(view) {
  const ex = { F: null, S: null, front: lvtFrontCloth(), tail: lvtTailCloth(), hair: new LvtHair(), hydra: new LvtHydra(), sink: 0, sinkV: 0, crown: 0, crownV: 0, vx: 0, hx: null, t: 0, gill: 0, view };
  ex.step = (F, T, S, live) => {
    const fr = lvtFrame(S), floor = pisoY(F) - 1;
    ex.F = F; ex.S = S;
    const vx = ex.hx === null || Math.abs(S.hip[0] - ex.hx) > LVT_TELE ? 0 : S.hip[0] - ex.hx, acc = clamp(vx - ex.vx, -9, 9);
    ex.hx = S.hip[0]; ex.vx = vx;
    ex.front.step(S, fr, live, vx, floor); ex.tail.step(S, fr, live, vx, floor); ex.hair.step(S, fr, live, floor);
    if (!live) return;
    ex.t++;
    ex.sinkV = (ex.sinkV - ex.sink * 0.22) * 0.72; ex.sink += ex.sinkV;
    ex.crownV = (ex.crownV - acc * 0.012 * fr.f - ex.crown * 0.3) * 0.8; ex.crown = clamp(ex.crown + ex.crownV, -0.16, 0.16);
    ex.gill += ((F.st === 'attack' || F.st === 'dash' || F.st === 'run' ? 1 : 0.3) - ex.gill) * 0.08;
  };
  ex.hit = (e, dmg) => {
    const d = e.dir || 1, k = Math.min(1, dmg / 90);
    ex.hydra.hurt(dmg); ex.crownV -= d * 0.05 * k; ex.sinkV += 1 + 2 * k;
    for (const c of [ex.front, ex.tail]) for (const p of c.p) p[2] -= d * 4 * k;
    for (const L of ex.hair.L) if (L) for (const p of L) { p[2] -= d * 5 * k; p[3] += 3 * k; }
  };
  ex.recoil = () => { ex.sinkV += 0.6; };
  ex.land = v => { ex.sinkV += clamp(v / 300, 1, 5); for (const L of ex.hair.L) if (L) for (const p of L) p[3] += 4; };
  ex.offset = S => {
    if (Math.abs(ex.sink) < 0.05) return;
    const y = clamp(ex.sink, -3, 9);
    for (const j of ['hip', 'neck', 'head', 'eF', 'eB', 'hF', 'hB']) if (S[j]) S[j][1] += y;
    if (S.sh && S.sh !== S.neck) S.sh[1] += y;
  };
  return ex;
}
