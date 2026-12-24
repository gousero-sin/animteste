// Vívia: aparelho físico (só apresentação): seis vinhas de cabelo PhysRope que caem pelas costas, coroa de brotos numa
// mola, três SEMENTES DE MUNDO em OrbitSwarm, o xale de seiva preso nos antebraços (corda de duas pontas) e o VESTIDO DAS
// ESTAÇÕES em duas abas VivFlap (a da frente abre para a passada). A Gênese não sangra (feridas vazias).
'use strict';

const VIV_INK = '#0f140c', VIV_GLOW_RGB = '200,255,122';
const VIV_KO_ST = new Set(['ko', 'koDown']);
const VIV_DEG = Math.PI / 180, VIV_CLOTH_DRAG = 1.0;
// as vinhas do cabelo: âncora na cabeça (a ao longo do "para cima" da cabeça, b para a frente do rosto, em raios) e
// comprimento; a última é a mecha da têmpora, que cai rente à face, atrás do olho, até a frente do ombro
const VIV_HAIR = [[0.86, -0.32, 74], [0.58, -0.72, 96], [0.22, -0.96, 108], [-0.16, -0.94, 100], [-0.5, -0.72, 84], [0.56, 0.04, 58]];
const VIV_HAIR_N = 7, VIV_HAIR_MAX = 1.08, VIV_HAIR_CONE = 70 * VIV_DEG;
// a mecha da têmpora nasce atrás do olho e, na altura do rosto, não passa à frente deste plano (raios de cabeça, no
// referencial da cabeça): o olho fica em M(0,64; 0,24), então a mecha passa a ≥ 0,48 r dele em qualquer pose
const VIV_LOCK = 5, VIV_LOCK_FWD = 0.16, VIV_LOCK_LOW = 1.25;
const VIV_SHAWL_MAX = 1.08, VIV_SHAWL_JUMP = 40;
// estados em que as folhas descansam meio abertas; no golpe abrem, na defesa fecham
const VIV_CALM_ST = new Set(['idle', 'walk', 'run', 'jump', 'fall', 'crouch', 'dash', 'land', 'prejump', 'brake', 'intro', 'victory', 'airdash', 'wall']);
const VIV_GUARD_ST = new Set(['block', 'blockstun', 'parry']);

// referencial do tronco: u (do quadril ao pescoço), n (para a frente do rosto)
function vivDFrame(S) {
  const f = Math.sign(S.face) || 1, fa = Math.max(0.35, Math.abs(S.face));
  let ux = S.neck[0] - S.hip[0], uy = S.neck[1] - S.hip[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  return { f, fa, ux, uy, nx: -uy * f, ny: ux * f, T: d };
}
// referencial da cabeça: centro, u (do pescoço para o alto da cabeça), n (para a frente do rosto)
function vivDHeadFrame(S) {
  const f = Math.sign(S.face) || 1;
  let ux = S.head[0] - S.neck[0], uy = S.head[1] - S.neck[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  return { c: S.head, ux, uy, nx: -uy * f, ny: ux * f, f, hr: S.R.hr };
}
const vivDMix = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
const vivDBack = S => { const t = ((S.P[PX.turn] % 2) + 2) % 2; return t > 0.5 && t < 1.5; };

function vivLookAttach(view) {
  const ex = {
    F: null, S: null, t: 0, glow: 0, ko: 0, aux: 0, leaf: 0.5, season: 0, sap: 0, guard: 0,
    hair: VIV_HAIR.map(([, , len]) => new PhysRope(VIV_HAIR_N, len, { grav: 1300, damp: 0.9, floor: -1 })),
    hairAt: VIV_HAIR.map(() => [0, 0]), hairResets: 0,
    crown: { a: 0, v: 0, prev: null },
    worlds: new OrbitSwarm(3, { radius: 36, flat: 0.26, speed: 0.75, hz: 1.6, zeta: 0.6 }),
    shawl: new PhysRope(9, 118, { grav: 1100, damp: 0.93, floor: -2 }), shawlA: [0, 0], shawlB: [0, 0], shawlP: [NaN, NaN],
    dress: [new VivFlap(VIV_DRESS_F), new VivFlap(VIV_DRESS_B)], clothResets: 0,
    hand: [[0.08, 1], [0.3, 0.5]],
  };
  ex.step = (F, T, S, live) => {
    ex.F = F; ex.S = S;
    if (view.wounds) view.wounds.length = 0;
    if (live) ex.t++;
    ex.glow += (clamp(S.P[PX.glow], 0, 1) - ex.glow) * 0.25;
    ex.aux += (clamp(S.P[PX.aux], 0, 1) - ex.aux) * 0.3;
    const M = typeof G !== 'undefined' && G ? G.M : null;
    const dead = VIV_KO_ST.has(F.st) && F.hp <= 0 && (!M || M.phase !== 'fight');
    ex.ko += ((dead ? 1 : 0) - ex.ko) * (live ? 0.03 : 0);
    const atk = F.st === 'attack', grd = VIV_GUARD_ST.has(F.st);
    ex.guard += ((grd ? 1 : 0) - ex.guard) * (live ? 0.2 : 0);
    // as folhas: abrem no golpe, fecham na defesa, descansam meio abertas
    const leafT = grd ? 0.05 : atk ? 1 : Math.max(0.45, ex.aux);
    ex.leaf += (leafT - ex.leaf) * (live ? 0.18 : 0);
    // a seiva das veias: acende com o golpe e com a pose
    ex.sap += ((atk ? 1 : ex.glow) - ex.sap) * (live ? 0.2 : 0);
    // as estações do vestido: giram na Dança das Estações e no supremo, voltam devagar
    if (live) ex.season = (F.mv === 'KC' || F.mv === 'X') && atk ? ex.season + 0.035 : ex.season * 0.97;
    vivStepHands(ex, F, live);
    vivStepHair(ex, S, live);
    vivStepCrown(ex, S, live);
    vivStepWorlds(ex, F, S, live);
    vivStepShawl(ex, S, live);
    const fr = vivDFrame(S);
    for (const fl of ex.dress) {
      fl.step(S, fr, live, ex.aux);
      if (!fl.sane()) { fl.ready = false; ex.clothResets++; }
    }
    if (typeof vivFxGardenKeep === 'function') vivFxGardenKeep(F);
  };
  ex.hit = (e, dmg) => {
    const d = e.dir || 1, m = 220 + Math.min(dmg, 140) * 5;
    for (let i = 0; i < ex.hair.length; i++) if (ex.hair[i].ready) ex.hair[i].kick(ex.hairAt[i][0], ex.hairAt[i][1], d * m, -m * 0.3, 160);
    ex.crown.v += d * (0.12 + dmg / 700);
    ex.worlds.kick(ex.S ? ex.S.head[0] : 0, ex.S ? ex.S.head[1] : 0, 40 + dmg);
    if (ex.shawl.ready) ex.shawl.kick(ex.shawl.pts[4][0], ex.shawl.pts[4][1], d * m * 0.6, -m * 0.2, 120);
    for (const sk of ex.dress) sk.kick(d * m * 0.6, -m * 0.3);
  };
  ex.recoil = () => { ex.crown.v += 0.04; };
  ex.land = v => { ex.crown.v += v / 9000; for (const sk of ex.dress) sk.flare(Math.min(0.12, v / 8000)); };
  return ex;
}

// ---------- as mãos: [dobra, abertura] de cada uma, puxadas para a forma do momento ----------
// O aberta (a palma que oferece), B lâmina (dedos juntos e retos), F punho, R solta, C garra de raiz (dedos curvos e abertos)
const VIV_HAND_K = { O: [0.06, 1], B: [0, 0], F: [1, 0.12], R: [0.36, 0.42], C: [0.62, 0.9] };
// [mão da frente, mão de trás] por golpe; os outros abrem as palmas, os chutes soltam
const VIV_HAND_MV = { L1: 'OR', L2: 'RO', LF: 'BR', LF2: 'BR', LD: 'OR', LD2: 'RO', SD: 'CR', HB: 'CR', JLD: 'BB', JH: 'FF', HF: 'BR', X: 'CO', SU: 'OO', SB: 'FF' };
const VIV_HAND_ST = { block: 'OO', parry: 'OO', blockstun: 'OO', ko: 'RR', koDown: 'RR', down: 'RR', knockdown: 'RR', getup: 'RO' };
function vivStepHands(ex, F, live) {
  let k = VIV_HAND_ST[F.st];
  if (F.st === 'attack') k = VIV_HAND_MV[F.mv] || (/K/.test(F.mv || '') ? 'RR' : 'OO');
  else if (!k) k = 'OR';
  const a = live ? 0.3 : 0;
  for (let i = 0; i < 2; i++) { const H = ex.hand[i], T = VIV_HAND_K[k[i]]; H[0] += (T[0] - H[0]) * a; H[1] += (T[1] - H[1]) * a; }
}

// ---------- o cabelo-trepadeira ----------
function vivHairAnchor(S, i, out) {
  const h = vivDHeadFrame(S), [a, b] = VIV_HAIR[i], r = h.hr * 1.0;
  out[0] = h.c[0] + h.ux * a * r + h.nx * b * r; out[1] = h.c[1] + h.uy * a * r + h.ny * b * r;
  return out;
}
function vivStepHair(ex, S, live) {
  const h = vivDHeadFrame(S), f = h.f, sway = ex.t * 0.045;
  for (let i = 0; i < ex.hair.length; i++) {
    const R = ex.hair[i], A = vivHairAnchor(S, i, ex.hairAt[i]), seg = R.seg, lock = i === VIV_LOCK;
    if (!R.ready) {
      // nasce caída: para baixo e um pouco para trás da cabeça
      const dx = -h.nx * (lock ? 0.12 : 0.35), dy = 0.94, d = Math.hypot(dx, dy) || 1;
      for (let k = 0; k < R.n; k++) { R.pts[k][0] = R.old[k][0] = A[0] + dx / d * seg * k; R.pts[k][1] = R.old[k][1] = A[1] + dy / d * seg * k; }
      R.ready = true;
    }
    R.step(A, null, live);
    const P = R.pts;
    // a brisa: as pontas ondulam devagar, para trás de quem anda (espelhada pelo lado do rosto)
    if (live) for (let k = 2; k < R.n; k++) {
      const u = k / (R.n - 1);
      P[k][0] += (Math.sin(sway + i * 1.3 + k * 0.7) * 0.35 - 0.12) * f * u;
    }
    // cada elo num cone em volta do "para baixo e para trás"; a mecha da têmpora cai quase a prumo
    let ax = (lock ? -0.1 : -0.32) * f, ay = 0.95;
    const al = Math.hypot(ax, ay); ax /= al; ay /= al;
    const cone = VIV_HAIR_CONE + (Math.PI * 0.5 - VIV_HAIR_CONE) * ex.ko, cc = Math.cos(cone), sc = Math.sin(cone);
    const mx = seg * VIV_HAIR_MAX;
    for (let k = 1; k < R.n; k++) {
      const q = P[k - 1];
      let dx = P[k][0] - q[0], dy = P[k][1] - q[1], d = Math.hypot(dx, dy);
      if (d > mx) { dx *= mx / d; dy *= mx / d; d = mx; }
      if (d > 1e-6 && (dx * ax + dy * ay) / d < cc) {
        const s2 = ax * dy - ay * dx >= 0 ? 1 : -1;
        dx = (ax * cc - ay * sc * s2) * d; dy = (ay * cc + ax * sc * s2) * d;
      }
      let px = q[0] + dx, py = q[1] + dy;
      if (lock) {
        // na altura do rosto, a mecha fica rente à face, atrás do olho
        const rx = px - h.c[0], ry = py - h.c[1], b = rx * h.nx + ry * h.ny - VIV_LOCK_FWD * h.hr;
        if (b > 0 && rx * h.ux + ry * h.uy > -VIV_LOCK_LOW * h.hr) { px -= h.nx * b; py -= h.ny * b; }
        const e = Math.hypot(px - q[0], py - q[1]);
        if (e > mx) { px = q[0] + (px - q[0]) * mx / e; py = q[1] + (py - q[1]) * mx / e; }
      }
      // o chão: nunca abaixo de y = -1, mas também nunca puxando o elo para cima de um ponto já enterrado (no down a
      // cabeça encosta no chão, e subir o elo esticava a vinha)
      P[k][0] = px; P[k][1] = Math.min(py, Math.max(-1, q[1]));
    }
    if (!vivRopeSane(R, A)) { R.ready = false; ex.hairResets++; }
  }
}
function vivRopeSane(R, a) {
  const L = R.seg * (R.n - 1);
  for (const p of R.pts) if (!Number.isFinite(p[0]) || !Number.isFinite(p[1]) || Math.hypot(p[0] - a[0], p[1] - a[1]) > L * 1.6) return false;
  return true;
}

// ---------- a coroa de brotos: mola de ângulo puxada pelo giro da cabeça ----------
function vivStepCrown(ex, S, live) {
  const h = vivDHeadFrame(S), ang = Math.atan2(h.uy, h.ux), C = ex.crown;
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

// ---------- as sementes de mundo: orbitam atrás da cabeça; no golpe vêm para a mão que lança, na defesa recolhem ----------
function vivStepWorlds(ex, F, S, live) {
  const h = vivDHeadFrame(S), r = h.hr, W = ex.worlds;
  // um halo acima e atrás da cabeça (nunca na frente do rosto); no golpe de mão elas vão um pouco para a mão
  let cx = h.c[0] - h.nx * 0.55 * r + h.ux * 1.7 * r, cy = h.c[1] - h.ny * 0.55 * r + h.uy * 1.7 * r;
  let rad = 36 * S.R.s;
  if (F.st === 'attack' && !/K/.test(F.mv || '')) { const q = vivDMix([cx, cy], S.hF, 0.3); cx = q[0]; cy = q[1]; rad *= 0.8; }
  rad *= 1 - 0.42 * ex.guard;
  if (ex.ko > 0.05) { cy = lerp(cy, -12, ex.ko); rad *= 1 + ex.ko; }
  W.radius = rad;
  W.step(cx, cy, ex.t / 60, live);
}

// ---------- o xale de seiva: corda de duas pontas presa nos antebraços, que cai em U atrás das costas ----------
function vivStepShawl(ex, S, live) {
  const a = vivDMix(S.eB, S.hB, 0.3), b = vivDMix(S.eF, S.hF, 0.3);
  ex.shawlA[0] = a[0]; ex.shawlA[1] = a[1]; ex.shawlB[0] = b[0]; ex.shawlB[1] = b[1];
  const R = ex.shawl;
  if (!R.ready) {
    for (let k = 0; k < R.n; k++) { const u = k / (R.n - 1), p = vivDMix(a, b, u); R.pts[k][0] = R.old[k][0] = p[0]; R.pts[k][1] = R.old[k][1] = p[1] + Math.sin(Math.PI * u) * 40; }
    R.ready = true;
  } else vivShawlCarry(R, a, ex.shawlP);
  ex.shawlP[0] = a[0]; ex.shawlP[1] = a[1];
  R.step(ex.shawlA, ex.shawlB, live);
  vivShawlTaut(R, b);
  if (!vivRopeSane(R, a)) R.ready = false;
}
// o braço saltou de lugar num quadro (começo de round, recolocação): o xale vem inteiro junto, sem esticar atrás dele
function vivShawlCarry(R, a, prev) {
  const dx = a[0] - prev[0], dy = a[1] - prev[1];
  if (!(dx * dx + dy * dy > VIV_SHAWL_JUMP * VIV_SHAWL_JUMP)) return;
  for (let k = 0; k < R.n; k++) { R.pts[k][0] += dx; R.pts[k][1] += dy; R.old[k][0] += dx; R.old[k][1] += dy; }
}
// seda não estica: nenhum elo passa de VIV_SHAWL_MAX do natural (passadas a partir das duas mãos, a última da mão de trás)
function vivShawlLink(P, from, k, mx) {
  const dx = P[k][0] - P[from][0], dy = P[k][1] - P[from][1], d = Math.hypot(dx, dy);
  if (d > mx) { P[k][0] = P[from][0] + dx * mx / d; P[k][1] = P[from][1] + dy * mx / d; }
}
function vivShawlTaut(R, b) {
  const P = R.pts, n = R.n, mx = R.seg * VIV_SHAWL_MAX;
  P[n - 1][0] = b[0]; P[n - 1][1] = b[1];
  for (let pass = 0; pass < 8; pass++) {
    for (let k = n - 2; k >= 1; k--) vivShawlLink(P, k + 1, k, mx);
    for (let k = 1; k < n - 1; k++) vivShawlLink(P, k - 1, k, mx);
  }
  for (let k = 1; k < n - 1; k++) if (P[k][1] > R.floor) P[k][1] = R.floor;
}

// ---------- abas de pano (o vestido) ----------
// Cada aba: `cols` colunas de `rows` nós (o primeiro é o pino); cada segmento é um ângulo em volta do "para baixo",
// preso no cone [lo, hi] (não estica). Molas: gravidade efetiva, descanso, dobra e vizinha (as fileiras não cruzam).
class VivFlap {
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
  restOf(c) { return this.o.rest + (this.o.restCol || 0) * c / Math.max(1, this.cols - 1); }
  reset() {
    for (let r = 1; r < this.rows; r++) for (let c = 0; c < this.cols; c++) this.rel[this.seg(c, r)] = this.restOf(c);
    this.om.fill(0); this.pv[0] = this.pv[1] = this.acc[0] = this.acc[1] = 0; this.ready = true;
  }
  kick(vx, vy) { if (this.ready) { this.kx += vx; this.ky += vy; } }
  flare(k) { if (this.ready) this.fl += k; }
  step(S, fr, live, aux) {
    const o = this.o, ox = fr.nx * this.side, oy = fr.ny * this.side, dx = -fr.ux, dy = -fr.uy;
    const base = o.base(S, fr, S.R.s), bx = base[0], by = base[1];
    this.segLen = o.seg * S.R.s;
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
    const gx = -this.acc[0] / (DT * DT) - this.pv[0] / DT * VIV_CLOTH_DRAG;
    const gy = Math.max(o.grav * 0.35, o.grav - this.acc[1] / (DT * DT) - this.pv[1] / DT * VIV_CLOTH_DRAG);
    const gEq = Math.atan2(gx * ox + gy * oy, gx * dx + gy * dy), kG = Math.min(4200, Math.hypot(gx, gy)) / 40 * DT * DT;
    const kick = (this.kx * ox + this.ky * oy) * DT / 90, fl = this.fl;
    this.kx = this.ky = this.fl = 0;
    this.obstacles(S, fr, ox, oy, dx, dy);
    // o "para baixo" do mundo no referencial da aba: nenhuma fileira passa de worldMax (menos droop por fileira) dele
    const beta = Math.atan2(oy, dy);
    for (let r = 1; r < this.rows; r++) for (let c = 0; c < this.cols; c++) {
      const i = this.seg(c, r);
      let a = this.rel[i] + turn, w = this.om[i];
      w += kG * Math.sin(gEq - a) + (this.restOf(c) - a) * o.tie + (kick + fl) * (0.4 + 0.3 * r);
      if (r > 1) w += (this.rel[this.seg(c, r - 1)] - a) * o.bend;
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
  obstacles(S, fr, ox, oy, dx, dy) {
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

// o vestido: preso na cintura, até o tornozelo; a coluna 0 é a costura do meio (não é empurrada), as de fora abrem em
// leque. A aba da frente se afasta da perna que avança: é a abertura da frente que deixa a passada larga.
function vivDressCfg(side) {
  return {
    cols: 3, rows: 6, seg: 15.4, side, lo: -40 * VIV_DEG, hi: 44 * VIV_DEG, neigh: 6 * VIV_DEG, nLo: 0.5 * VIV_DEG, fan: 16 * VIV_DEG, obstFrom: 1,
    rest: 2 * VIV_DEG, restCol: 12 * VIV_DEG, tie: 0.02, bend: 0.22, damp: 0.86, grav: 1500, worldMax: 58 * VIV_DEG, droop: 2 * VIV_DEG,
    base: (S, fr, s) => [S.hip[0] + fr.ux * 9 * s, S.hip[1] + fr.uy * 9 * s],
    pin(S, fr, c, n, bx, by, ox, oy) { const k = lerp(0.04, 1.02, c / (n - 1)) * S.R.tw * 1.02 * fr.fa; return [bx + ox * k, by + oy * k]; },
    obst(S) {
      const s = S.R.s;
      return [vivDMix(S.hip, S.kF, 0.55).concat(10 * s), S.kF.concat(9 * s), vivDMix(S.kF, S.fF, 0.5).concat(8 * s), vivDMix(S.hip, S.kB, 0.55).concat(10 * s), S.kB.concat(9 * s), vivDMix(S.kB, S.fB, 0.5).concat(8 * s)];
    },
  };
}
const VIV_DRESS_F = vivDressCfg(1), VIV_DRESS_B = vivDressCfg(-1);
