// Delírio: aparelho físico (só apresentação). CAMISOLA de duas abas de 4 × 6 (DlrGownFlap: cada segmento um ângulo de
// comprimento fixo, cone e vizinha); três MECHAS (DlrChain, 6 elos); a FITA (4 elos); as MANGAS (3 elos); a mola das
// ASAS; e correntes de reserva do TENTÁCULO e da CAUDA para quando a simulação não anda (seleção, cinemática): com ela
// valendo, os dois saem de F.dlrW. A transição de forma (12 quadros) também mora aqui.
'use strict';

const DLR_INK = '#140a14', DLR_VIOLET_RGB = '155,92,255', DLR_FEVER_RGB = '255,77,109', DLR_SMOKE_RGB = '210,102,216';
const DLR_LILAC_RGB = '199,155,224', DLR_AMBER_RGB = '255,176,46', DLR_CYAN_RGB = '63,224,255';
const DLR_KO_ST = new Set(['ko', 'koDown']);
const DLR_V_GROW = 12, DLR_V_MELT = 8;
const dlrVAng = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));

// referencial do tronco: u (do quadril ao pescoço), n (para a frente do rosto)
function dlrDFrame(S) {
  const f = Math.sign(S.face) || 1, fa = Math.max(0.35, Math.abs(S.face));
  let ux = S.neck[0] - S.hip[0], uy = S.neck[1] - S.hip[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  return { f, fa, ux, uy, nx: -uy * f, ny: ux * f, T: d };
}
const dlrDMix = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
const dlrDBack = S => { const t = ((S.P[PX.turn] % 2) + 2) % 2; return t > 0.5 && t < 1.5; };
const dlrDAt = (S, fr, u, n) => [S.hip[0] + fr.ux * fr.T * u + fr.nx * n, S.hip[1] + fr.uy * fr.T * u + fr.ny * n];

// ---------- cadeia de ângulos (mechas, fita, mangas, tentáculo e cauda de reserva) ----------
class DlrChain {
  // o: { grav, tie, bend, damp, cone, joint, floor }
  constructor(n, seg, o) {
    this.n = n; this.seg = seg; this.o = o;
    this.a = new Float32Array(n); this.w = new Float32Array(n);
    this.x = new Float32Array(n + 1); this.y = new Float32Array(n + 1);
    this.ready = false; this.pp = [0, 0]; this.pv = [0, 0]; this.acc = [0, 0];
  }
  restAt(rest, i) { return typeof rest === 'function' ? rest(i) : rest; }
  reset(rest) { for (let i = 0; i < this.n; i++) this.a[i] = this.restAt(rest, i); this.w.fill(0); this.pv[0] = this.pv[1] = this.acc[0] = this.acc[1] = 0; this.ready = true; }
  // assume a forma de uma polilinha (a corrente da simulação que deixou de valer): sem salto na troca
  seed(pts, px, py) {
    if (!pts || pts.length < 2) return;
    for (let i = 0; i < this.n; i++) {
      const a = pts[Math.min(i, pts.length - 2)], b = pts[Math.min(i + 1, pts.length - 1)];
      this.a[i] = Math.atan2(b[1] - a[1], b[0] - a[0]);
    }
    this.w.fill(0); this.ready = true; this.pp[0] = px; this.pp[1] = py;
  }
  kick(vx, vy) {
    if (!this.ready) return;
    for (let i = 0; i < this.n; i++) {
      const s = Math.sin(this.a[i]), c = Math.cos(this.a[i]);
      this.w[i] += (-s * vx + c * vy) * DT / this.seg * 0.12 * (0.5 + i / this.n);
    }
  }
  step(px, py, rest, live) {
    py = Math.min(py, this.o.floor);
    if (!this.ready || Math.hypot(px - this.pp[0], py - this.pp[1]) > 160 || !Number.isFinite(this.restAt(rest, 0))) this.reset(rest);
    else if (live) {
      const vx = px - this.pp[0], vy = py - this.pp[1];
      this.acc[0] = lerp(this.acc[0], vx - this.pv[0], 0.5); this.acc[1] = lerp(this.acc[1], vy - this.pv[1], 0.5);
      this.pv[0] = vx; this.pv[1] = vy;
      this.dyn(rest);
    }
    this.pp[0] = px; this.pp[1] = py;
    this.place(px, py);
  }
  dyn(rest) {
    const o = this.o, gx = -this.acc[0] / (DT * DT), gy = o.grav - this.acc[1] / (DT * DT);
    const gEq = Math.atan2(gy, gx), kG = Math.min(5000, Math.hypot(gx, gy)) / 40 * DT * DT;
    for (let i = 0; i < this.n; i++) {
      let a = this.a[i], w = this.w[i];
      const ri = this.restAt(rest, i), rp = i ? this.restAt(rest, i - 1) : ri;
      const prev = i ? this.a[i - 1] + dlrVAng(ri, rp) : ri;
      w += kG * Math.sin(gEq - a) + dlrVAng(ri, a) * o.tie;
      w *= o.damp; a += w;
      a += dlrVAng(prev, a) * o.bend;
      const dr = dlrVAng(a, ri);
      if (dr > o.cone) { a = ri + o.cone; if (w > 0) w *= -0.2; } else if (dr < -o.cone) { a = ri - o.cone; if (w < 0) w *= -0.2; }
      const dp = dlrVAng(a, prev);
      if (dp > o.joint) { a = prev + o.joint; w *= 0.5; } else if (dp < -o.joint) { a = prev - o.joint; w *= 0.5; }
      this.a[i] = a; this.w[i] = w;
    }
  }
  // o elo que passaria do chão gira até caber (o comprimento é sempre `seg`)
  place(px, py) {
    const fl = this.o.floor, S = this.seg;
    this.x[0] = px; this.y[0] = py;
    for (let i = 0; i < this.n; i++) {
      let a = this.a[i];
      const y0 = this.y[i];
      if (y0 + Math.sin(a) * S > fl) {
        const room = clamp((fl - y0) / S, -1, 1), as = Math.asin(room);
        a = Math.cos(a) >= 0 ? as : Math.PI - as;
        this.a[i] = a; this.w[i] *= 0.3;
      }
      this.x[i + 1] = this.x[i] + Math.cos(a) * S; this.y[i + 1] = y0 + Math.sin(a) * S;
    }
  }
  pts() { const out = []; for (let i = 0; i <= this.n; i++) out.push([this.x[i], this.y[i]]); return out; }
  stretch() {
    let m = 0;
    for (let i = 0; i < this.n; i++) m = Math.max(m, Math.hypot(this.x[i + 1] - this.x[i], this.y[i + 1] - this.y[i]) / this.seg);
    return m;
  }
  sane() {
    for (let i = 0; i <= this.n; i++) if (!Number.isFinite(this.x[i]) || !Number.isFinite(this.y[i])) return false;
    return this.stretch() < 1.08;
  }
}

// ---------- a camisola ----------
// Cada aba: 4 colunas × 5 segmentos da cintura à canela, cada um um ângulo a partir do "para baixo" do corpo; repouso em
// leque solto (camisola larga), cone de ±40° e a vizinha a até 5° da forma de repouso. As coxas empurram o pano no chute.
const DLR_SK_COLS = 4, DLR_SK_ROWS = 6, DLR_SK_SEG = 12.6, DLR_SK_GRAV = 1500, DLR_SK_FLOOR = -1.5;
const DLR_SK_CONE = 40 * Math.PI / 180, DLR_SK_NEIGH = 5 * Math.PI / 180;
const DLR_SK_TIE = 0.05, DLR_SK_BEND = 0.22, DLR_SK_DAMP = 0.84;
const DLR_SK_PROF = [0.5, 0.32, 0.18, 0.2, 0.3];
const DLR_SK_WAIST = 10;
class DlrGownFlap {
  constructor(side) {
    this.side = side; this.n = DLR_SK_COLS * DLR_SK_ROWS;
    this.x = new Float32Array(this.n); this.y = new Float32Array(this.n);
    const m = DLR_SK_COLS * (DLR_SK_ROWS - 1);
    this.rel = new Float32Array(m); this.om = new Float32Array(m); this.push = new Float32Array(DLR_SK_COLS);
    this.rest = new Float32Array(m);
    for (let r = 1; r < DLR_SK_ROWS; r++) for (let c = 0; c < DLR_SK_COLS; c++) this.rest[this.seg(c, r)] = DLR_SK_PROF[r - 1] * c / (DLR_SK_COLS - 1);
    this.ready = false; this.f = 0; this.du = [0, 1]; this.pp = [0, 0]; this.pv = [0, 0]; this.acc = [0, 0];
    this.kx = 0; this.ky = 0; this.fl = 0; this.al = 0; this.kn = null;
    this.cx = new Float32Array(DLR_SK_COLS); this.cy = new Float32Array(DLR_SK_COLS);
    this.qx = new Float32Array(DLR_SK_COLS); this.qy = new Float32Array(DLR_SK_COLS); this.lay = new Int8Array(DLR_SK_ROWS + 1);
  }
  idx(c, r) { return r * DLR_SK_COLS + c; }
  seg(c, r) { return (r - 1) * DLR_SK_COLS + c; }
  pinOff(S, fr, c) { return c / (DLR_SK_COLS - 1) * DLR_SK_WAIST * S.R.s * fr.fa; }
  reset() { this.rel.set(this.rest); this.om.fill(0); this.lay.fill(0); this.pv[0] = this.pv[1] = this.acc[0] = this.acc[1] = 0; this.ready = true; }
  kick(vx, vy) { if (this.ready) { this.kx += vx; this.ky += vy; } }
  flare(k) { if (this.ready) this.fl += k; }
  step(S, fr, live) {
    const s = S.R.s, ox = fr.nx * this.side, oy = fr.ny * this.side, dx = -fr.ux, dy = -fr.uy;
    const bx = S.hip[0] - fr.ux * 2 * s, by = S.hip[1] - fr.uy * 2 * s;
    if (!this.ready || Math.hypot(bx - this.pp[0], by - this.pp[1]) > 140) this.reset();
    else if (live) {
      const turn = this.f === fr.f ? Math.atan2(this.du[0] * ox + this.du[1] * oy, this.du[0] * dx + this.du[1] * dy) : 0;
      const vx = bx - this.pp[0], vy = by - this.pp[1];
      this.acc[0] = lerp(this.acc[0], vx - this.pv[0], 0.5); this.acc[1] = lerp(this.acc[1], vy - this.pv[1], 0.5);
      this.pv[0] = vx; this.pv[1] = vy;
      this.dyn(S, fr, turn, ox, oy, dx, dy);
    }
    this.f = fr.f; this.du[0] = dx; this.du[1] = dy; this.pp[0] = bx; this.pp[1] = by;
    this.place(S, fr, bx, by, ox, oy, dx, dy);
  }
  dyn(S, fr, turn, ox, oy, dx, dy) {
    const gx = -this.acc[0] / (DT * DT), gy = DLR_SK_GRAV - this.acc[1] / (DT * DT);
    const gEq = Math.atan2(gx * ox + gy * oy, gx * dx + gy * dy), kG = Math.min(4000, Math.hypot(gx, gy)) / 40 * DT * DT;
    const kick = (this.kx * ox + this.ky * oy) * DT / 90, fl = this.fl;
    this.kx = this.ky = this.fl = 0;
    this.thighPush(S, fr, ox, oy, dx, dy);
    const R = this.rest;
    for (let r = 1; r < DLR_SK_ROWS; r++) for (let c = 0; c < DLR_SK_COLS; c++) {
      const i = this.seg(c, r);
      let a = this.rel[i] + turn, w = this.om[i];
      w += kG * Math.sin(gEq - a) + (R[i] - a) * DLR_SK_TIE + (kick + fl) * (0.4 + 0.25 * r);
      if (r > 1) { const j = this.seg(c, r - 1); w += ((this.rel[j] - R[j]) - (a - R[i])) * DLR_SK_BEND; }
      w *= DLR_SK_DAMP; a += w;
      let lo = -DLR_SK_CONE, hi = DLR_SK_CONE;
      if (c > 0) { const j = this.seg(c - 1, r), nb = this.rel[j] - R[j] + R[i]; lo = Math.max(lo, nb - DLR_SK_NEIGH); hi = Math.min(hi, nb + DLR_SK_NEIGH); }
      lo = Math.min(lo, DLR_SK_CONE); hi = Math.max(hi, -DLR_SK_CONE);
      lo = Math.max(lo, Math.min(this.push[c], hi));
      if (a < lo) { a = lo; if (w < 0) w *= -0.2; } else if (a > hi) { a = hi; if (w > 0) w *= -0.2; }
      this.rel[i] = a; this.om[i] = w;
    }
  }
  thighPush(S, fr, ox, oy, dx, dy) {
    const P = this.push, rad = 8 * S.R.s, L = DLR_SK_SEG * 2.2;
    P.fill(-DLR_SK_CONE); this.al = 0;
    for (const K of [S.kF, S.kB]) {
      const tx = K[0] - S.hip[0], ty = K[1] - S.hip[1], al = Math.atan2(tx * ox + ty * oy, tx * dx + ty * dy);
      if (!(al > 0)) continue;
      if (al > this.al) { this.al = al; this.kn = K; }
      for (let c = 0; c < DLR_SK_COLS; c++) {
        const need = al + Math.asin(clamp((rad - this.pinOff(S, fr, c)) * Math.cos(al) / L, -0.6, 0.6));
        if (need > P[c]) P[c] = need;
      }
    }
  }
  // os nós, da cintura para a barra: o segmento que passaria do chão gira até caber (mesma corda) e a barra assenta; o
  // lado em que a fileira deitou fica guardado (lay): pano no chão não atravessa o pé
  place(S, fr, bx, by, ox, oy, dx, dy) {
    const X = this.cx, Y = this.cy, QX = this.qx, QY = this.qy, SEG = DLR_SK_SEG, FL = DLR_SK_FLOOR, LY = this.lay;
    for (let c = 0; c < DLR_SK_COLS; c++) {
      const b = this.pinOff(S, fr, c), i = this.idx(c, 0);
      X[c] = this.x[i] = bx + ox * b; Y[c] = this.y[i] = Math.min(FL, by + oy * b);
    }
    for (let r = 1; r < DLR_SK_ROWS; r++) {
      const m = LY[r];
      let side = 0;
      for (let c = 0; c < DLR_SK_COLS; c++) {
        const a = this.rel[this.seg(c, r)];
        let sx = (dx * Math.cos(a) + ox * Math.sin(a)) * SEG, sy = (dy * Math.cos(a) + oy * Math.sin(a)) * SEG, lay = 0;
        QX[c] = X[c]; QY[c] = Y[c];
        if (Y[c] + sy > FL) lay = side || (side = Math.sign(m) || Math.sign(LY[r + 1]) || Math.sign(sx) || Math.sign(ox) || 1);
        else if (m && Math.sign(sx) !== Math.sign(m)) {
          const f = Math.atan2(sx, sy) * (1 - Math.abs(m) / 4);
          sx = Math.sin(f) * SEG; sy = Math.cos(f) * SEG;
          if (Y[c] + sy > FL) lay = Math.sign(m);
        }
        if (lay) [sx, sy] = this.pool(Y[c], lay);
        X[c] += sx; Y[c] += sy;
      }
      LY[r] = side ? side * 8 : m - Math.sign(m);
      for (let c = 1; c < DLR_SK_COLS; c++) {
        if (!((X[c] - X[c - 1]) * ox + (Y[c] - Y[c - 1]) * oy < 0)) continue;
        const u = clamp(((X[c - 1] - QX[c]) * ox + (Y[c - 1] - QY[c]) * oy) / SEG, -1, 1), tx = -oy, ty = ox;
        const v = Math.sqrt(1 - u * u) * (Math.sign((X[c] - QX[c]) * tx + (Y[c] - QY[c]) * ty) || 1);
        X[c] = QX[c] + (u * ox + v * tx) * SEG; Y[c] = QY[c] + (u * oy + v * ty) * SEG;
        if (Y[c] > FL) for (let t = 0, sd = Math.sign(LY[r]) || 1; t < 2; t++, sd = -sd) {
          const [px, py] = this.pool(QY[c], sd);
          X[c] = QX[c] + px; Y[c] = QY[c] + py;
          if ((X[c] - X[c - 1]) * ox + (Y[c] - Y[c - 1]) * oy > -1.5) break;
        }
      }
      for (let c = 0; c < DLR_SK_COLS; c++) { const i = this.idx(c, r); this.x[i] = X[c]; this.y[i] = Y[c]; }
    }
  }
  pool(y, side) {
    const room = clamp((DLR_SK_FLOOR - y) / DLR_SK_SEG, 0, 1);
    return [side * Math.sqrt(1 - room * room) * DLR_SK_SEG, room * DLR_SK_SEG];
  }
  at(c, r) { const i = this.idx(c, r); return [this.x[i], this.y[i]]; }
  stretch() {
    let m = 0;
    for (let c = 0; c < DLR_SK_COLS; c++) for (let r = 1; r < DLR_SK_ROWS; r++) {
      const a = this.idx(c, r - 1), b = this.idx(c, r);
      m = Math.max(m, Math.hypot(this.x[b] - this.x[a], this.y[b] - this.y[a]) / DLR_SK_SEG);
    }
    return m;
  }
  maxAngle() { let m = 0; for (let i = 0; i < this.rel.length; i++) m = Math.max(m, Math.abs(this.rel[i])); return m * 180 / Math.PI; }
  crossed(S) {
    const fr = dlrDFrame(S), ox = fr.nx * this.side, oy = fr.ny * this.side;
    for (let r = 1; r < DLR_SK_ROWS; r++) for (let c = 1; c < DLR_SK_COLS; c++) {
      const a = this.idx(c - 1, r), b = this.idx(c, r);
      if ((this.x[b] - this.x[a]) * ox + (this.y[b] - this.y[a]) * oy < -2) return true;
    }
    return false;
  }
  sane() {
    for (let i = 0; i < this.n; i++) if (!Number.isFinite(this.x[i]) || !Number.isFinite(this.y[i])) return false;
    for (let i = 0; i < this.rel.length; i++) if (!Number.isFinite(this.rel[i]) || !Number.isFinite(this.om[i])) return false;
    return this.stretch() < 1.6;
  }
}

// ---------- as formas na vista ----------
// a forma que cada lugar MOSTRA agora: a do corpo, a do combo por cima, a da coreografia do supremo
function dlrVForms(F, M) {
  let arm = F.dlrArm || 0, back = F.dlrBack || 0;
  const c = F.dlrQ && typeof dlrCmbOf === 'function' ? dlrCmbOf(F) : 0;
  if (c) { if (dlrIsArm(c)) arm = c; else back = c; }
  if (M && M.cine && M.cine.id === 'dlrPesadelo' && M.cine.a === F.slot && typeof dlrXFormAt === 'function') {
    const x = dlrXFormAt(M.cine.f);
    arm = dlrIsArm(x) ? x : 0; back = x && !dlrIsArm(x) ? x : 0;
  }
  return [arm, back];
}
// um lugar: a forma de agora crescendo (g de 0 a 1) e a velha derretendo (m de 1 a 0)
function dlrVSlot() { return { form: 0, g: 1, old: 0, m: 0, seed: 0 }; }
function dlrVSlotStep(sl, want, live, t) {
  if (want !== sl.form) {
    sl.old = sl.form; sl.m = sl.form ? 1 : 0;
    sl.form = want; sl.g = want ? 0 : 1; sl.seed = (t * 7919 + want * 131) >>> 0;
  }
  if (!live) return;
  if (sl.g < 1) sl.g = Math.min(1, sl.g + 1 / DLR_V_GROW);
  if (sl.m > 0) sl.m = Math.max(0, sl.m - 1 / DLR_V_MELT);
}
// a corrente da simulação (o tentáculo, ch 0, ou a cauda, ch 1), lida direto do Float64Array, com o desvio da vista
// (o cotovelo ou o sacro do desenho contra o da pose da simulação) somado em rampa da base para a ponta
function dlrVSimChain(F, ch, base) {
  const st = F.dlrW;
  if (!st || !F.dlrChainOn || !F.dlrChainOn[ch]) return null;
  const bs = ch ? [7, 8, 9, 10, 11] : [0, 1, 2, 3, 4, 5, 6], pts = [];
  for (let i = 0; i < bs.length; i++) {
    const k = MG_H_SIZE + bs[i] * MG_BS, x = st[k + MG_B_X], y = st[k + MG_B_Y], c = st[k + MG_B_C], s = st[k + MG_B_S], h = st[k + MG_B_HALF];
    if (!i) pts.push([x - c * h, y - s * h]);
    pts.push([x + c * h, y + s * h]);
  }
  for (const p of pts) if (!Number.isFinite(p[0]) || !Number.isFinite(p[1])) return null;
  const dx = base[0] - pts[0][0], dy = base[1] - pts[0][1];
  if (Math.hypot(dx, dy) > 90) return null;
  const n = pts.length - 1;
  return pts.map((p, i) => { const w = 1 - 0.55 * i / n; return [p[0] + dx * w, Math.min(-1, p[1] + dy * w)]; });
}

// ---------- o aparelho ----------
function dlrLookAttach(view) {
  const hairO = { grav: 900, tie: 0.06, bend: 0.32, damp: 0.86, cone: 1.0, joint: 0.5, floor: -2 };
  const ribO = { grav: 1500, tie: 0.03, bend: 0.4, damp: 0.84, cone: 0.9, joint: 0.45, floor: -2 };
  const slvO = { grav: 1300, tie: 0.03, bend: 0.3, damp: 0.84, cone: 1.2, joint: 0.5, floor: -2 };
  const tentO = { grav: 1200, tie: 0.08, bend: 0.3, damp: 0.84, cone: 1.4, joint: 0.6, floor: -3 };
  const tailO = { grav: 1800, tie: 0.08, bend: 0.3, damp: 0.84, cone: 1.2, joint: 0.6, floor: -3 };
  const s = (view.C && view.C.R && view.C.R.s) || 1.02;
  const ex = {
    F: null, S: null, t: 0, glow: 0, fever: 0, del: 0, ko: 0, shake: 0, blink: 0, resets: 0,
    hair: [0, 1, 2].map(() => new DlrChain(6, 9, hairO)),
    ribbon: new DlrChain(3, 6, ribO),
    sleeve: [new DlrChain(3, 7, slvO), new DlrChain(3, 7, slvO)],
    gown: [new DlrGownFlap(1), new DlrGownFlap(-1)],
    tent: new DlrChain(7, 18 * s, tentO), tail: new DlrChain(5, 28 * s, tailO),
    arm: dlrVSlot(), back: dlrVSlot(), tentPts: null, tailPts: null, tentSim: 0, tailSim: 0,
    wing: 0.4, wingV: 0, flap: 0, armE: null, armH: null, nape: [0, 0], wobble: 0,
  };
  ex.step = (F, T, S, live) => {
    ex.F = F; ex.S = S;
    if (view.wounds) view.wounds.length = 0;
    if (live) { ex.t++; ex.shake *= 0.85; }
    const M = typeof G !== 'undefined' && G ? G.M : null;
    ex.glow += (clamp(S.P[PX.glow], 0, 1) - ex.glow) * 0.25;
    ex.fever += (clamp((F.dlrFv || 0) / 1000, 0, 1) - ex.fever) * 0.15;
    ex.del += ((F.dlrDel > 0 ? 1 : 0) - ex.del) * 0.12;
    const dead = DLR_KO_ST.has(F.st) && F.hp <= 0 && (!M || M.phase !== 'fight');
    ex.ko += ((dead ? 1 : 0) - ex.ko) * (live ? 0.03 : 0);
    ex.blink = (ex.t % 173) < 5 || (ex.t % 397) < 4 ? 1 : 0;
    ex.wobble = Math.sin(ex.t * 0.21) * (0.5 + ex.del);
    const fr = dlrDFrame(S), [aw, bw] = dlrVForms(F, M);
    dlrVSlotStep(ex.arm, aw, live, ex.t); dlrVSlotStep(ex.back, bw, live, ex.t);
    dlrStepHair(ex, S, fr, live);
    dlrStepRibbon(ex, S, fr, live);
    dlrStepSleeves(ex, S, fr, live);
    for (const g of ex.gown) { g.step(S, fr, live); if (!g.sane()) { g.ready = false; ex.resets++; } }
    dlrStepTent(ex, F, S, fr, live, M);
    dlrStepTail(ex, F, S, fr, live, M);
    dlrStepWings(ex, F, live);
  };
  ex.hit = (e, dmg) => {
    const d = e.dir || 1, m = 220 + Math.min(dmg, 140) * 5;
    ex.shake = Math.min(1.5, ex.shake + 0.4 + dmg / 90);
    for (const h of ex.hair) h.kick(d * m, -m * 0.5);
    ex.ribbon.kick(d * m * 0.7, -m * 0.4);
    for (const sl of ex.sleeve) sl.kick(d * m * 0.8, -m * 0.6);
    for (const g of ex.gown) g.kick(d * m * 0.6, -m * 0.3);
    ex.tent.kick(d * m, -m * 0.4); ex.tail.kick(d * m * 0.6, -m * 0.3);
    ex.wingV += 0.25;
  };
  ex.recoil = () => { ex.shake = Math.min(1.5, ex.shake + 0.2); };
  ex.land = v => { for (const g of ex.gown) g.flare(Math.min(0.1, v / 9000)); for (const h of ex.hair) h.kick(0, -v * 0.3); ex.ribbon.kick(0, -v * 0.4); ex.wingV -= 0.15; };
  // a medição dos panos e das cordas (o teste do pano que não estica)
  ex.stretch = () => Math.max(...ex.hair.map(h => h.stretch()), ex.ribbon.stretch(), ex.sleeve[0].stretch(), ex.sleeve[1].stretch(), ex.gown[0].stretch(), ex.gown[1].stretch());
  return ex;
}

// as mechas saem da nuca, para trás e para baixo, com o vento do sonho (um seno lento que nunca para)
function dlrStepHair(ex, S, fr, live) {
  const hr = S.R.hr, h = S.head, f = fr.f;
  let ux = h[0] - S.neck[0], uy = h[1] - S.neck[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  const nx = -uy * f, ny = ux * f;
  for (let k = 0; k < 3; k++) {
    const along = [0.55, 0.05, -0.45][k];
    const px = h[0] - nx * hr * 0.72 + ux * hr * along, py = h[1] - ny * hr * 0.72 + uy * hr * along;
    if (k === 1) ex.nape = [px, py];
    const tilt = 0.45 + k * 0.12 + 0.16 * Math.sin(ex.t * 0.045 + k * 1.7) + ex.del * 0.25 * Math.sin(ex.t * 0.13 + k);
    const ch = ex.hair[k];
    ch.step(px, py, i => Math.PI / 2 + f * (tilt + 0.1 * i), live);
    if (!ch.sane()) { ch.ready = false; ex.resets++; }
  }
}
// a fita do termômetro: do pé do pescoço, na frente, cai pelo peito
function dlrStepRibbon(ex, S, fr, live) {
  const s = S.R.s, p = dlrDAt(S, fr, 0.95, 6.5 * s * fr.fa), down = Math.atan2(-fr.uy, -fr.ux);
  ex.ribbon.step(p[0], p[1], i => down - fr.f * (0.22 - 0.05 * i), live);
  if (!ex.ribbon.sane()) { ex.ribbon.ready = false; ex.resets++; }
}
// as mangas largas: a boca do sino presa no meio do antebraço (no cotovelo, quando o braço da frente é forma)
function dlrStepSleeves(ex, S, fr, live) {
  const armForm = ex.arm.form && ex.arm.g > 0.2;
  const eF = ex.armE || S.eF, hF = ex.armH || S.hF;
  const pairs = [[eF, hF, armForm ? 0.12 : 0.42], [S.eB, S.hB, 0.42]];
  for (let i = 0; i < 2; i++) {
    const [e, h, u] = pairs[i], p = dlrDMix(e, h, u), ch = ex.sleeve[i];
    ch.step(p[0], p[1], Math.PI / 2 - fr.f * 0.2, live);
    if (!ch.sane()) { ch.ready = false; ex.resets++; }
  }
}
// o tentáculo: da simulação quando ela anda; senão a corrente de reserva (pende do cotovelo e enrola a ponta)
function dlrStepTent(ex, F, S, fr, live, M) {
  const e = ex.armE || S.eF, h = ex.armH || S.hF, f = fr.f;
  const sim = ex.arm.form === DLR_TENT || ex.arm.old === DLR_TENT ? (M && !M.cine ? dlrVSimChain(F, 0, e) : null) : null;
  if (sim) { ex.tentPts = sim; ex.tentSim = 1; return; }
  if (ex.tentSim && ex.tentPts) ex.tent.seed(ex.tentPts, e[0], e[1]);
  ex.tentSim = 0;
  const a0 = Math.atan2(h[1] - e[1], h[0] - e[0]);
  const coil = M && M.cine ? 0.12 : 0.24, sw = Math.sin(ex.t * 0.07) * 0.12;
  ex.tent.step(e[0], e[1], i => (i ? a0 + f * (coil * i + sw) : a0), live);
  if (!ex.tent.sane()) { ex.tent.ready = false; ex.resets++; }
  ex.tentPts = ex.tent.pts();
}
// a cauda: do sacro para trás e para baixo, a ponta sobe; arrasta no chão
function dlrStepTail(ex, F, S, fr, live, M) {
  const s = S.R.s, f = fr.f, base = [S.hip[0] + fr.ux * 6 * s - f * 8 * s, S.hip[1] + fr.uy * 6 * s];
  const sim = ex.back.form === DLR_CAUDA || ex.back.old === DLR_CAUDA ? (M && !M.cine ? dlrVSimChain(F, 1, base) : null) : null;
  if (sim) { ex.tailPts = sim; ex.tailSim = 1; return; }
  if (ex.tailSim && ex.tailPts) ex.tail.seed(ex.tailPts, base[0], base[1]);
  ex.tailSim = 0;
  const a0 = Math.atan2(Math.sin(Math.PI - 0.95), Math.cos(Math.PI - 0.95) * f), sw = Math.sin(ex.t * 0.06) * 0.1;
  ex.tail.step(base[0], base[1], i => a0 - f * (0.26 * i + sw), live);
  if (!ex.tail.sane()) { ex.tail.ready = false; ex.resets++; }
  ex.tailPts = ex.tail.pts();
}
// as asas: uma mola de abertura (0 fechada, 1 aberta). No chão respiram; no ar batem; planando ficam abertas e tremem
function dlrStepWings(ex, F, live) {
  if (!live) return;
  const air = F.y < -4 && (F.st === 'air' || F.st === 'attack' || F.st === 'juggle'), glide = F.anim === 'dlrGlide';
  const atk = F.st === 'attack' && /^(JS|SU)~A/.test(F.mv || '');
  let want = 0.38 + Math.sin(ex.t * 0.04) * 0.08;
  if (glide) want = 0.95 + Math.sin(ex.t * 0.6) * 0.05;
  else if (atk) want = 0.55 + Math.sin(ex.t * 0.55) * 0.45;
  else if (air) want = 0.6 + Math.sin(ex.t * 0.4) * 0.35;
  else if (F.st === 'walk' || F.st === 'run') want = 0.3;
  else if (F.st === 'hitstun' || F.st === 'juggle') want = 0.15;
  ex.wingV += (want - ex.wing) * 0.22; ex.wingV *= 0.72;
  ex.wing = clamp(ex.wing + ex.wingV, -0.1, 1.1);
}
