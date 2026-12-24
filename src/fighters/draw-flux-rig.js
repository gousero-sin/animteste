// Flux: aparelho físico (só apresentação): cinco mechas PhysRope de gravidade negativa, MANTO (4 × 7, de −6° a +75°) e
// SAIA (duas abas 3 × 6, ±40°) em FlxFlap, coroa numa mola, halo, aros e o Sol da palma. Luz não sangra (feridas vazias).
'use strict';

const FLX_INK = '#18110c', FLX_GLOW_RGB = '255,196,92', FLX_HOT_RGB = '255,120,40';
const FLX_KO_ST = new Set(['ko', 'koDown']);
// estados em que o Sol em miniatura paira na palma (fora de golpe e de pancada)
const FLX_CALM_ST = new Set(['idle', 'walk', 'run', 'jump', 'fall', 'crouch', 'dash', 'land', 'prejump', 'brake', 'block', 'intro', 'victory', 'airdash', 'wall']);
// as mechas: âncora na cabeça (a ao longo do "para cima" da cabeça, b para a frente do rosto, em raios) e comprimento
const FLX_HAIR = [[0.98, 0.2, 44], [0.9, -0.2, 70], [0.72, -0.56, 90], [0.44, -0.82, 80], [0.1, -0.94, 60]];
const FLX_HAIR_N = 7, FLX_HAIR_MAX = 1.08, FLX_HAIR_CONE = 62 * Math.PI / 180;

// referencial do tronco: u (do quadril ao pescoço), n (para a frente do rosto)
function flxDFrame(S) {
  const f = Math.sign(S.face) || 1, fa = Math.max(0.35, Math.abs(S.face));
  let ux = S.neck[0] - S.hip[0], uy = S.neck[1] - S.hip[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  return { f, fa, ux, uy, nx: -uy * f, ny: ux * f, T: d };
}
// referencial da cabeça: centro, u (do pescoço para o alto da cabeça), n (para a frente do rosto)
function flxDHeadFrame(S) {
  const f = Math.sign(S.face) || 1;
  let ux = S.head[0] - S.neck[0], uy = S.head[1] - S.neck[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  return { c: S.head, ux, uy, nx: -uy * f, ny: ux * f, f, hr: S.R.hr };
}
const flxDMix = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
const flxDBack = S => { const t = ((S.P[PX.turn] % 2) + 2) % 2; return t > 0.5 && t < 1.5; };

function flxLookAttach(view) {
  const ex = {
    F: null, S: null, t: 0, glow: 0, ko: 0, aux: 0, suns: 0, mini: 1, sunGone: 0, spawned: -1, heat: 0,
    hair: FLX_HAIR.map(([, , len]) => new PhysRope(FLX_HAIR_N, len * 1.03, { grav: -1150, damp: 0.9, floor: -1 })),
    hairAt: FLX_HAIR.map(() => [0, 0]), hairResets: 0,
    crown: { a: 0, v: 0, prev: null }, halo: { a: 0, v: 0, px: null },
    cape: new FlxFlap(FLX_CAPE), skirt: [new FlxFlap(FLX_SKIRT_F), new FlxFlap(FLX_SKIRT_B)], clothResets: 0,
    hand: [[0.08, 1], [0.42, 0.36]],
  };
  ex.step = (F, T, S, live) => {
    ex.F = F; ex.S = S;
    // luz não sangra
    if (view.wounds) view.wounds.length = 0;
    if (live) ex.t++;
    ex.glow += (clamp(S.P[PX.glow], 0, 1) - ex.glow) * 0.25;
    ex.aux += (clamp(S.P[PX.aux], 0, 1) - ex.aux) * 0.3;
    const M = typeof G !== 'undefined' && G ? G.M : null;
    const dead = FLX_KO_ST.has(F.st) && F.hp <= 0 && (!M || M.phase !== 'fight');
    ex.ko += ((dead ? 1 : 0) - ex.ko) * (live ? 0.03 : 0);
    let n = 0;
    if (F.flxOn) for (let b = 0; b < F.flxOn.length; b++) n += F.flxOn[b] ? 1 : 0;
    ex.suns += (n - ex.suns) * 0.15;
    ex.heat = clamp(0.45 + ex.glow * 0.55 + ex.suns * 0.08, 0, 1.2) * (1 - ex.ko * 0.75);
    // o Sol em miniatura: some quando ela lança um Sol e volta a crescer
    const sp = F.flxSpawned | 0;
    if (ex.spawned >= 0 && sp > ex.spawned) ex.sunGone = 42;
    ex.spawned = sp;
    if (live && ex.sunGone > 0) ex.sunGone--;
    const calm = FLX_CALM_ST.has(F.st) && !dead;
    ex.mini += ((calm && ex.sunGone <= 0 ? 1 : 0) - ex.mini) * (live ? 0.12 : 0);
    flxStepHands(ex, F, live);
    flxStepHair(ex, S, live);
    flxStepCrown(ex, S, live);
    flxStepHalo(ex, S, live);
    const fr = flxDFrame(S);
    for (const fl of [ex.cape, ex.skirt[0], ex.skirt[1]]) {
      fl.step(S, fr, live, ex.aux);
      if (!fl.sane()) { fl.ready = false; ex.clothResets++; }
    }
  };
  ex.hit = (e, dmg) => {
    const d = e.dir || 1, m = 220 + Math.min(dmg, 140) * 5;
    for (let i = 0; i < ex.hair.length; i++) if (ex.hair[i].ready) ex.hair[i].kick(ex.hairAt[i][0], ex.hairAt[i][1], d * m, -m * 0.4, 140);
    ex.crown.v += d * (0.12 + dmg / 700);
    ex.cape.kick(d * m * 0.7, -m * 0.25);
    for (const sk of ex.skirt) sk.kick(d * m * 0.6, -m * 0.3);
  };
  ex.recoil = () => { ex.crown.v += 0.04; };
  ex.land = v => { ex.crown.v += v / 9000; ex.cape.flare(Math.min(0.16, v / 7000)); for (const sk of ex.skirt) sk.flare(Math.min(0.12, v / 8000)); };
  return ex;
}

// ---------- as mãos: [dobra, abertura] de cada uma, puxadas para a forma do momento ----------
// O aberta (o Sol pousa na palma), B lâmina (dedos juntos e retos), F punho, R solta
const FLX_HAND_K = { O: [0.08, 1], B: [0, 0], F: [1, 0.12], R: [0.42, 0.36] };
// [mão da frente, mão de trás] por golpe; os outros abrem as palmas, os chutes soltam
const FLX_HAND_MV = { L1: 'BR', HF: 'BO', LF: 'BR', LF2: 'BR', LCF: 'BO', L2: 'RF', LB: 'RF', LB2: 'RF', LCB: 'OF', JL: 'BR', JLD: 'BB' };
const FLX_HAND_ST = { block: 'BB', parry: 'BB', blockstun: 'BB', ko: 'RR', koDown: 'RR', down: 'RR', knockdown: 'RR', getup: 'RO' };
function flxStepHands(ex, F, live) {
  let k = FLX_HAND_ST[F.st];
  if (F.st === 'attack') k = FLX_HAND_MV[F.mv] || (/K/.test(F.mv || '') ? 'RR' : 'OO');
  else if (!k) k = ex.mini > 0.5 ? 'OR' : 'OO';
  const a = live ? 0.3 : 0;
  for (let i = 0; i < 2; i++) { const H = ex.hand[i], T = FLX_HAND_K[k[i]]; H[0] += (T[0] - H[0]) * a; H[1] += (T[1] - H[1]) * a; }
}

// ---------- a cabeleira de chama ----------
function flxHairAnchor(S, i, out) {
  const h = flxDHeadFrame(S), [a, b] = FLX_HAIR[i], r = h.hr * 1.02;
  out[0] = h.c[0] + h.ux * a * r + h.nx * b * r; out[1] = h.c[1] + h.uy * a * r + h.ny * b * r;
  return out;
}
function flxStepHair(ex, S, live) {
  const h = flxDHeadFrame(S), f = h.f, flick = ex.t * 0.21;
  for (let i = 0; i < ex.hair.length; i++) {
    const R = ex.hair[i], A = flxHairAnchor(S, i, ex.hairAt[i]), seg = R.seg;
    if (!R.ready) {
      // nasce já levantada: para cima e para trás da cabeça
      const dx = -h.nx * 0.8 + h.ux * 0.6, dy = -h.ny * 0.8 + h.uy * 0.6, d = Math.hypot(dx, dy) || 1;
      for (let k = 0; k < R.n; k++) { R.pts[k][0] = R.old[k][0] = A[0] + dx / d * seg * k; R.pts[k][1] = R.old[k][1] = A[1] + dy / d * seg * k; }
      R.ready = true;
    }
    // a chama baixa no nocaute (a gravidade volta a puxar)
    R.grav = lerp(-1150, 700, ex.ko);
    R.step(A, null, live);
    const P = R.pts;
    // o vento para trás e o tremor da chama (as pontas tremem mais)
    if (live) for (let k = 1; k < R.n; k++) {
      const u = k / (R.n - 1);
      P[k][0] += -f * (0.3 + 0.2 * i / FLX_HAIR.length) * u * (1 - ex.ko) + Math.sin(flick + i * 1.7 + k * 0.9) * 0.7 * u;
      P[k][1] += Math.cos(flick * 1.3 + i + k) * 0.35 * u;
    }
    // a chama sobe: cada elo num cone em volta do "para cima" (puxado pelo da cabeça); no nocaute o cone abre
    let ax = h.ux * 0.35, ay = -0.65 + h.uy * 0.35;
    const al = Math.hypot(ax, ay);
    if (al < 0.3) { ax = 0; ay = -1; } else { ax /= al; ay /= al; }
    const cone = FLX_HAIR_CONE + (Math.PI - FLX_HAIR_CONE) * ex.ko, cc = Math.cos(cone), sc = Math.sin(cone);
    for (let k = 1; k < R.n; k++) {
      let dx = P[k][0] - P[k - 1][0], dy = P[k][1] - P[k - 1][1], d = Math.hypot(dx, dy);
      if (d > seg * FLX_HAIR_MAX) { dx *= seg * FLX_HAIR_MAX / d; dy *= seg * FLX_HAIR_MAX / d; d = seg * FLX_HAIR_MAX; }
      if (d > 1e-6 && (dx * ax + dy * ay) / d < cc) {
        const s2 = ax * dy - ay * dx >= 0 ? 1 : -1;
        dx = (ax * cc - ay * sc * s2) * d; dy = (ay * cc + ax * sc * s2) * d;
      }
      P[k][0] = P[k - 1][0] + dx; P[k][1] = P[k - 1][1] + dy;
    }
    if (!flxRopeSane(R, A)) { R.ready = false; ex.hairResets++; }
  }
}
function flxRopeSane(R, a) {
  const L = R.seg * (R.n - 1);
  for (const p of R.pts) if (!Number.isFinite(p[0]) || !Number.isFinite(p[1]) || Math.hypot(p[0] - a[0], p[1] - a[1]) > L * 1.6) return false;
  return true;
}

// ---------- a coroa: mola de ângulo puxada pelo giro da cabeça ----------
function flxStepCrown(ex, S, live) {
  const h = flxDHeadFrame(S), ang = Math.atan2(h.uy, h.ux), C = ex.crown;
  if (!live) return;
  if (C.prev !== null) {
    let dA = ang - C.prev;
    if (dA > Math.PI) dA -= TAU; else if (dA < -Math.PI) dA += TAU;
    C.v -= clamp(dA, -0.4, 0.4) * 0.5;
  }
  C.prev = ang;
  C.v += -C.a * 0.16 - C.v * 0.18;
  C.a = clamp(C.a + C.v, -0.5, 0.5);
}

// ---------- a língua de plasma do halo: mola de ângulo que fica para trás no arranque ----------
function flxStepHalo(ex, S, live) {
  const H = ex.halo, x = S.neck[0];
  if (!live) return;
  if (H.px !== null) {
    const vx = clamp(x - H.px, -30, 30);
    H.v += (clamp(-vx * 0.06, -0.8, 0.8) - H.a) * 0.07;
  }
  H.px = x;
  H.v *= 0.86;
  H.a = clamp(H.a + H.v, -0.9, 0.9);
}

// ---------- abas de pano (manto e saia) ----------
// Cada aba: `cols` colunas de `rows` nós (o primeiro é o pino); cada segmento é um ângulo em volta do "para baixo",
// preso no cone [lo, hi] (não estica). Molas: gravidade efetiva, descanso, dobra e vizinha (as fileiras não cruzam).
class FlxFlap {
  constructor(o) {
    this.o = o; this.side = o.side; this.cols = o.cols; this.rows = o.rows;
    this.n = o.cols * o.rows;
    this.x = new Float32Array(this.n); this.y = new Float32Array(this.n);
    const m = o.cols * (o.rows - 1);
    this.rel = new Float32Array(m); this.om = new Float32Array(m); this.push = new Float32Array(o.cols);
    this.ready = false; this.f = 0; this.du = [0, 1]; this.pp = [0, 0]; this.pv = [0, 0]; this.acc = [0, 0];
    this.kx = 0; this.ky = 0; this.fl = 0; this.segLen = 0;
    this.cx = new Float32Array(o.cols); this.cy = new Float32Array(o.cols); this.cf = new Float32Array(o.cols);
  }
  idx(c, r) { return r * this.cols + c; }
  seg(c, r) { return (r - 1) * this.cols + c; }
  at(c, r, out) { const i = this.idx(c, r); out[0] = this.x[i]; out[1] = this.y[i]; return out; }
  restOf(c) { return this.o.rest + (this.o.restCol || 0) * c / Math.max(1, this.cols - 1); }
  reset() {
    for (let r = 1; r < this.rows; r++) for (let c = 0; c < this.cols; c++) this.rel[this.seg(c, r)] = this.restOf(c);
    this.om.fill(0); this.pv[0] = this.pv[1] = this.acc[0] = this.acc[1] = 0; this.ready = true;
  }
  kick(vx, vy) { if (this.ready) { this.kx += vx; this.ky += vy; } }
  flare(k) { if (this.ready) this.fl += k; }
  step(S, fr, live, aux) {
    const o = this.o, s = S.R.s, ox = fr.nx * this.side, oy = fr.ny * this.side, dx = -fr.ux, dy = -fr.uy;
    const base = o.base(S, fr, s), bx = base[0], by = base[1];
    this.segLen = o.seg * s;
    if (!this.ready || Math.hypot(bx - this.pp[0], by - this.pp[1]) > 140) this.reset();
    else if (live) {
      // inércia: o segmento fica parado no mundo enquanto o corpo gira; na virada (o rosto troca de lado) a aba espelha
      const turn = this.f === fr.f ? Math.atan2(this.du[0] * ox + this.du[1] * oy, this.du[0] * dx + this.du[1] * dy) : 0;
      const vx = bx - this.pp[0], vy = by - this.pp[1];
      this.acc[0] = lerp(this.acc[0], vx - this.pv[0], 0.5); this.acc[1] = lerp(this.acc[1], vy - this.pv[1], 0.5);
      this.pv[0] = vx; this.pv[1] = vy;
      this.dyn(S, fr, aux, turn, ox, oy, dx, dy, bx, by);
    }
    this.f = fr.f; this.du[0] = dx; this.du[1] = dy; this.pp[0] = bx; this.pp[1] = by;
    this.place(S, fr, bx, by, ox, oy, dx, dy);
  }
  dyn(S, fr, aux, turn, ox, oy, dx, dy, bx, by) {
    const o = this.o;
    // gravidade efetiva (menos a aceleração do pino, mais o arrasto); o piso de 35% não a deixa virar prancha na queda
    const gx = -this.acc[0] / (DT * DT) - this.pv[0] / DT * FLX_CLOTH_DRAG;
    const gy = Math.max(o.grav * 0.35, o.grav - this.acc[1] / (DT * DT) - this.pv[1] / DT * FLX_CLOTH_DRAG);
    const gEq = Math.atan2(gx * ox + gy * oy, gx * dx + gy * dy), kG = Math.min(4200, Math.hypot(gx, gy)) / 40 * DT * DT;
    const kick = (this.kx * ox + this.ky * oy) * DT / 90, fl = this.fl;
    this.kx = this.ky = this.fl = 0;
    this.obstacles(S, fr, ox, oy, dx, dy, bx, by);
    // o "para baixo" do mundo no referencial da aba: nenhuma fileira passa de worldMax (menos droop por fileira) dele
    const beta = Math.atan2(oy, dy);
    for (let r = 1; r < this.rows; r++) for (let c = 0; c < this.cols; c++) {
      const i = this.seg(c, r);
      let a = this.rel[i] + turn, w = this.om[i];
      w += kG * Math.sin(gEq - a) + (this.restOf(c) - a) * o.tie + (kick + fl) * (0.4 + 0.3 * r);
      if (r > 1) w += (this.rel[this.seg(c, r - 1)] - a) * o.bend;
      if (o.open && aux > 0.02) w += (o.open(c, r) * aux - a) * 0.1 * aux;
      w *= o.damp; a += w;
      let lo = o.lo, hi = o.hi;
      if (o.worldMax) hi = Math.max(lo, Math.min(hi, beta + o.worldMax - r * (o.droop || 0)));
      if (c > 0) { const nb = this.rel[this.seg(c - 1, r)]; lo = Math.max(lo, nb - o.nLo); hi = Math.min(hi, nb + o.neigh + (o.fan || 0)); }
      lo = Math.max(lo, Math.min(this.push[c], hi));
      if (a < lo) { a = lo; if (w < 0) w *= -0.2; } else if (a > hi) { a = hi; if (w > 0) w *= -0.2; }
      this.rel[i] = a; this.om[i] = w;
    }
  }
  // o ângulo mínimo de cada coluna para passar por fora dos obstáculos que estão do lado da aba (só giram a coluna)
  obstacles(S, fr, ox, oy, dx, dy, bx, by) {
    const P = this.push, L = this.segLen * (this.rows - 1) + 10, c0 = this.o.obstFrom || 0;
    P.fill(this.o.lo);
    for (const J of this.o.obst(S, fr)) {
      for (let c = c0; c < this.cols; c++) {
        const i = this.idx(c, 0), tx = J[0] - this.x[i], ty = J[1] - this.y[i];
        const dist = Math.hypot(tx, ty);
        if (dist < 2 || dist > L + J[2]) continue;
        const al = Math.atan2(tx * ox + ty * oy, tx * dx + ty * dy);
        if (!(al > -0.2)) continue;
        const need = al + Math.asin(clamp(J[2] / dist, 0, 0.9));
        if (need > P[c]) P[c] = need;
      }
    }
  }
  // os nós, fileira a fileira, acima do chão: no chão a fileira gira para o lado do cone que sobe (ou encurta junta)
  place(S, fr, bx, by, ox, oy, dx, dy) {
    const X = this.cx, Y = this.cy, FL = this.cf, SEG = this.segLen, o = this.o;
    for (let c = 0; c < this.cols; c++) {
      const p = o.pin(S, fr, c, this.cols, bx, by, ox, oy), i = this.idx(c, 0);
      X[c] = this.x[i] = p[0]; Y[c] = this.y[i] = p[1]; FL[c] = Math.max(-1, Y[c]);
    }
    const syAt = a => (dy * Math.cos(a) + oy * Math.sin(a)) * SEG;
    // o alvo do giro: a fileira deitada (horizontal) se couber no cone; senão o lado do cone que sobe
    let flat = Math.atan2(-dy, oy);
    if (flat > Math.PI / 2) flat -= Math.PI; else if (flat < -Math.PI / 2) flat += Math.PI;
    const up = flat > Math.min(o.lo, o.hi) && flat < Math.max(o.lo, o.hi) ? flat : syAt(o.lo) < syAt(o.hi) ? o.lo : o.hi;
    for (let r = 1; r < this.rows; r++) {
      let k = 0;
      for (; k < 8; k++) {
        let fits = true;
        for (let c = 0; c < this.cols && fits; c++) fits = Y[c] + syAt(lerp(this.rel[this.seg(c, r)], up, k / 8)) <= FL[c];
        if (fits) break;
      }
      if (k) for (let c = 0; c < this.cols; c++) { const j = this.seg(c, r); this.rel[j] = lerp(this.rel[j], up, k / 8); this.om[j] = 0; }
      let t = 1;
      for (let c = 0; c < this.cols; c++) { const sy = syAt(this.rel[this.seg(c, r)]); if (sy > 0 && Y[c] + sy > FL[c]) t = Math.min(t, Math.max(0.2, (FL[c] - Y[c]) / sy)); }
      for (let c = 0; c < this.cols; c++) {
        const a = this.rel[this.seg(c, r)], i = this.idx(c, r);
        X[c] += (dx * Math.cos(a) + ox * Math.sin(a)) * SEG * t; Y[c] += syAt(a) * t;
        this.x[i] = X[c]; this.y[i] = Y[c];
      }
    }
  }
  // maior razão entre um elo vertical e o comprimento natural (o teste do pano que não estica)
  stretch() {
    let m = 0;
    for (let c = 0; c < this.cols; c++) for (let r = 1; r < this.rows; r++) {
      const a = this.idx(c, r - 1), b = this.idx(c, r);
      m = Math.max(m, Math.hypot(this.x[b] - this.x[a], this.y[b] - this.y[a]) / (this.segLen || 1));
    }
    return m;
  }
  // o ângulo de cada segmento em relação ao "para baixo" do mundo (o teste do caimento: nada aponta para cima)
  worldAngles(out) {
    out.length = 0;
    for (let c = 0; c < this.cols; c++) for (let r = 1; r < this.rows; r++) {
      const a = this.idx(c, r - 1), b = this.idx(c, r);
      out.push(Math.atan2(this.x[b] - this.x[a], this.y[b] - this.y[a]));
    }
    return out;
  }
  sane() {
    for (let i = 0; i < this.n; i++) if (!Number.isFinite(this.x[i]) || !Number.isFinite(this.y[i])) return false;
    for (let i = 0; i < this.rel.length; i++) if (!Number.isFinite(this.rel[i]) || !Number.isFinite(this.om[i])) return false;
    return this.stretch() < 1.6;
  }
}

// o manto: preso na linha dos ombros; as colunas de fora pendem mais para trás (caimento em A)
const FLX_DEG = Math.PI / 180, FLX_CLOTH_DRAG = 1.0;
const FLX_CAPE = {
  cols: 4, rows: 7, seg: 18.5, side: -1, lo: -6 * FLX_DEG, hi: 75 * FLX_DEG, neigh: 5 * FLX_DEG, nLo: 0.5 * FLX_DEG, fan: 4 * FLX_DEG,
  rest: 5 * FLX_DEG, restCol: 16 * FLX_DEG, tie: 0.018, bend: 0.2, damp: 0.87, grav: 1500, worldMax: 80 * FLX_DEG, droop: 5 * FLX_DEG,
  open: (c, r) => (38 + c * 12 + r * 2) * FLX_DEG,
  base: (S, fr, s) => [S.sh[0] - fr.ux * 3 * s, S.sh[1] - fr.uy * 3 * s],
  pin(S, fr, c, n, bx, by, ox, oy) {
    const k = lerp(-0.25, 1.25, c / (n - 1)) * S.R.tw * 1.05 * fr.fa, lift = (1 - Math.abs(c / (n - 1) - 0.35)) * 3 * S.R.s;
    return [bx + ox * k + fr.ux * lift, by + oy * k + fr.uy * lift];
  },
  // as coxas, os joelhos e os pés que passam para trás do corpo (o tronco fica na frente do manto: não precisa)
  obst(S) {
    const s = S.R.s;
    return [flxDMix(S.hip, S.kB, 0.6).concat(10 * s), S.kB.concat(9 * s), S.fB.concat(8 * s), flxDMix(S.hip, S.kF, 0.6).concat(10 * s), S.kF.concat(9 * s), S.fF.concat(8 * s)];
  },
};
// a saia: presa um pouco acima do quadril; a coluna 0 é a costura do meio (não é empurrada), as de fora abrem em leque
function flxSkirtCfg(side) {
  return {
    cols: 3, rows: 6, seg: 16.6, side, lo: -40 * FLX_DEG, hi: 40 * FLX_DEG, neigh: 6 * FLX_DEG, nLo: 0.5 * FLX_DEG, fan: 16 * FLX_DEG, obstFrom: 1,
    rest: 2 * FLX_DEG, restCol: 14 * FLX_DEG, tie: 0.02, bend: 0.22, damp: 0.86, grav: 1500, worldMax: 56 * FLX_DEG, droop: 2 * FLX_DEG,
    base: (S, fr, s) => [S.hip[0] + fr.ux * 5 * s, S.hip[1] + fr.uy * 5 * s],
    pin(S, fr, c, n, bx, by, ox, oy) { const k = lerp(0.05, 1.04, c / (n - 1)) * S.R.tw * 1.06 * fr.fa; return [bx + ox * k, by + oy * k]; },
    obst(S) {
      const s = S.R.s;
      return [flxDMix(S.hip, S.kF, 0.55).concat(10 * s), S.kF.concat(9 * s), flxDMix(S.kF, S.fF, 0.5).concat(8 * s), flxDMix(S.hip, S.kB, 0.55).concat(10 * s), S.kB.concat(9 * s), flxDMix(S.kB, S.fB, 0.5).concat(8 * s)];
    },
  };
}
const FLX_SKIRT_F = flxSkirtCfg(1), FLX_SKIRT_B = flxSkirtCfg(-1);
